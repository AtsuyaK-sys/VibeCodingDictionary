/* 3Dの動き表現集 — 光と影
   物はほとんど動かさず、光を動かす。美しさの元は3つ：
   (1) 影は「さえぎる物までの距離」でぼかし方を変える（接する所はくっきり、離れるほどやわらかい）
   (2) 空や壁からの回りこむ光は、はじめに48方向から照らして足し合わせておく（カメラと物が動かないので、使い回せる）
   (3) まわりを写す絵（環境）は、見本ごとに大きな面の光で作る */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI;
const items = [];
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
// 左上の一言。時刻ではなく、計算した状態から決めて出す
const caption = (S, color) => { const p = document.createElement('p'); p.className = 'mx-d-light-cap'; p.style.color = color; p.setAttribute('aria-hidden', 'true'); S.box.append(p); let was = null; return (s) => { if (s !== was){ was = s; p.textContent = s; } }; };
const NOISE = `
float h1(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn(vec3 p){ p = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6) * p; vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb(vec3 p){ return vn(p) * .5 + vn(p * 2.03 + 7.1) * .27 + vn(p * 4.1 + 3.7) * .15 + vn(p * 8.3 + 1.3) * .08; }
`;
// 影のぼかしを、さえぎる物までの距離で変える関数。uPen.x＝光の大きさ、uPen.y＝調べる広さの上限、uPen.z＝ずらし。SPOT のときは奥行きを距離に直す
const SOFT = `
uniform vec4 uPen; uniform vec2 uNF;
float lxIgn(){ return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); }
float lxD(float z){ return uNF.x > 0. ? 2. * uNF.x * uNF.y / (uNF.y + uNF.x - (2. * z - 1.) * (uNF.y - uNF.x)) : z; }
float lxShadow(sampler2D m, vec2 ms, float inten, float bias, float rad, vec4 c){
  c.xyz /= c.w; if (c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1.) return 1.; LXGATE
  float zr = lxD(c.z), a = lxIgn() * 6.2832, bl = 0., n = 0., R = uPen.y;
  for (int i = 0; i < 12; i++){ float r = sqrt((float(i) + .5) / 12.) * R, th = float(i) * 2.39996 + a; vec2 o = vec2(cos(th), sin(th)) * r; float d = lxD(unpackRGBAToDepth(texture2D(m, c.xy + o))); if (d < zr - uPen.z * (1. + r * uPen.w)){ bl += d; n++; } }
  if (n < .5) return 1.;
  bl /= n; float w = uNF.x > 0. ? (zr - bl) / bl / zr * uPen.x : (zr - bl) * uPen.x; w = clamp(w, .7 / ms.x, R);
  float s = 0.; for (int i = 0; i < 20; i++){ float r = sqrt((float(i) + .5) / 20.) * w, th = float(i) * 2.39996 + a * 1.7; vec2 o = vec2(cos(th), sin(th)) * r; s += step(zr - uPen.z * (1. + r * uPen.w), lxD(unpackRGBAToDepth(texture2D(m, c.xy + o)))); }
  return s / 20.;
}
`;
// 見本ごとの下準備。S.lx に、全部の素材で共通の値を入れる
function lab(S, o = {}){
  const { T } = S; S.lx = { uSky:{ value:null }, uSkyCol:{ value:new T.Color(1, 1, 1) }, uFill:{ value:new T.Color(0, 0, 0) }, uRes:{ value:new T.Vector2(S.cv.width, S.cv.height) }, uPen:{ value:new T.Vector4(.02, .03, .002, 0) }, uNF:{ value:new T.Vector2(0, 0) }, uAo:{ value:o.ao ?? .5 } };
  S.trash = []; S.offs.push(() => S.trash.forEach(x => x.dispose()));
  // 素材：p は MeshPhysicalMaterial の値。x: pars（関数と uniform の宣言）, u（uniform）, col（diffuseColor を変える式）, rough, bump（float bump(vec3 p) の本体）, amp, cookie（直接の光に掛ける vec3 の式）, end（最後に色を足す式）
  S.lit = (p, x = {}) => { const m = new T.MeshPhysicalMaterial(p), src = [x.pars, x.col, x.rough, x.bump, x.cookie, x.end, x.sky, x.vert, x.gate].join('¦');
    m.customProgramCacheKey = () => 'lx' + src; m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, S.lx, x.u || {});
      sh.vertexShader = 'varying vec3 vWp; varying vec3 vWn; varying vec3 vOp;\n' + (x.vpars || '') + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOp = position;' + (x.vert || '')).replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 q = vec4(transformed, 1.); vec3 nn = objectNormal;
        #ifdef USE_INSTANCING
          q = instanceMatrix * q; nn = mat3(instanceMatrix) * nn;
        #endif
        vWp = (modelMatrix * q).xyz; vWn = normalize(mat3(modelMatrix) * nn); }`);
      let f = sh.fragmentShader;
      f = f.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn; varying vec3 vOp; uniform sampler2D uSky; uniform vec3 uSkyCol, uFill; uniform vec2 uRes; uniform float uAo;' + NOISE + (x.pars || '') + (x.bump ? `\nfloat bump(vec3 p){ ${x.bump} }` : ''));
      f = f.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#ifdef USE_SHADOWMAP\n' + SOFT.replace('LXGATE', x.gate ? `if (${x.gate}) return 1.;` : '') + '\n#define getShadow lxShadow\n#endif');
      if (x.col) f = f.replace('#include <map_fragment>', '#include <map_fragment>\n' + x.col);
      if (x.rough) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + x.rough);
      if (x.bump) f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 bp = vWp; float e = ${(x.eps || .004).toFixed(5)}, b0 = bump(bp); vec3 gr = vec3(bump(bp + vec3(e,0,0)) - b0, bump(bp + vec3(0,e,0)) - b0, bump(bp + vec3(0,0,e)) - b0) / e; gr = (viewMatrix * vec4(gr, 0.)).xyz; normal = normalize(normal - (gr - dot(gr, normal) * normal) * ${(x.amp || .02).toFixed(5)}); }`);
      if (x.cookie) f = f.replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/RE_Direct\( directLight, geometryPosition/g, `directLight.color *= ${x.cookie}; RE_Direct( directLight, geometryPosition`));
      f = f.replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        vec2 lxU = gl_FragCoord.xy / uRes, lxE = 1. / uRes; vec3 lxS = max(max(texture2D(uSky, lxU).rgb, .94 * texture2D(uSky, lxU + vec2(lxE.x, lxE.y)).rgb), .94 * max(texture2D(uSky, lxU - lxE).rgb, max(texture2D(uSky, lxU + vec2(-lxE.x, lxE.y)).rgb, texture2D(uSky, lxU + vec2(lxE.x, -lxE.y)).rgb))); lxS *= pow(clamp(dot(lxS, vec3(.3333)), .02, 1.), uAo); vec3 lxA = ${x.sky || 'lxS * uSkyCol + uFill'}; irradiance += lxA * 3.14159; radiance *= clamp(dot(lxS, vec3(.6)) + .08, 0., 1.);`);
      if (x.end) f = f.replace('#include <opaque_fragment>', x.end + '\n#include <opaque_fragment>');
      sh.fragmentShader = f; if (x.on) x.on(sh); };
    return m; };
  return S.lx;
}
// 回りこむ光の下焼き：いろいろな向きから影つきで照らし、足し合わせる。col(向き) が、その向きの空の色（[r, g, b]）
function bakeSky(S, o){
  const { T, G, scene, cam } = S, r = G.r, W = S.cv.width, H = S.cv.height, n = o.n || 48, R = o.R || 5, C = new T.Vector3(...(o.at || [0, 0, 0]));
  const hid = [], nc = []; (o.noCast || []).forEach(x => { if (x.castShadow){ x.castShadow = false; nc.push(x); } }); scene.traverse(x => { if (x.isLight || x.userData.noBake){ if (x.visible){ hid.push(x); x.visible = false; } } });
  const env = scene.environment, bgd = scene.background, L = new T.DirectionalLight(0xffffff, 1); scene.environment = null; scene.background = null; L.castShadow = true; L.shadow.mapSize.set(1024, 1024); Object.assign(L.shadow.camera, { left:-R, right:R, top:R, bottom:-R, near:.1, far:R * 6 }); L.shadow.bias = -.001; L.shadow.normalBias = o.nb ?? .03; scene.add(L, L.target); L.target.position.copy(C);
  const half = { type:T.HalfFloatType, format:T.RGBAFormat }, one = new T.WebGLRenderTarget(W, H, { ...half, samples:4 }), acc = new T.WebGLRenderTarget(W, H, { ...half, depthBuffer:false });
  const qm = new T.ShaderMaterial({ uniforms:{ t:{ value:one.texture } }, depthTest:false, depthWrite:false, transparent:true, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneFactor, blendEquation:T.AddEquation, vertexShader:'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader:'uniform sampler2D t; varying vec2 v; void main(){ gl_FragColor = vec4(texture2D(t, v).rgb, 1.); }' }), q = new T.Mesh(new T.PlaneGeometry(2, 2), qm); q.frustumCulled = false; const qs = new T.Scene(), qc = new T.Camera(); qs.add(q);
  const white = new T.MeshLambertMaterial({ color:0xffffff, side:o.front ? T.FrontSide : T.DoubleSide }), cc = r.getClearColor(new T.Color()), ca = r.getClearAlpha(), auto = r.autoClear, vp = r.getScissorTest(); r.setScissorTest(false); r.setClearColor(0, 0); r.setRenderTarget(acc); r.clear(); scene.overrideMaterial = white; cam.updateMatrixWorld();
  for (let i = 0; i < n; i++){ const y = o.low != null ? lerp(o.low, 1, (i + .5) / n) : (i + .5) / n, a = i * 2.399963, k = Math.sqrt(1 - y * y), d = [k * Math.cos(a), y, k * Math.sin(a)], c = o.col ? o.col(d) : [1, 1, 1]; if (c[0] + c[1] + c[2] <= 0) continue;
    L.color.setRGB(...c); L.intensity = PI * 2 / n; L.position.set(C.x + d[0] * R * 2.5, C.y + d[1] * R * 2.5, C.z + d[2] * R * 2.5);
    r.autoClear = true; r.setRenderTarget(one); r.render(scene, cam); r.autoClear = false; r.setRenderTarget(acc); r.render(qs, qc); }
  scene.overrideMaterial = null; r.setRenderTarget(null); r.autoClear = auto; r.setClearColor(cc, ca); r.setScissorTest(vp); scene.remove(L, L.target); L.dispose(); one.dispose(); white.dispose(); qm.dispose(); q.geometry.dispose(); scene.environment = env; scene.background = bgd; hid.forEach(x => { x.visible = true; }); nc.forEach(x => { x.castShadow = true; });
  S.lx.uSky.value = acc.texture; S.trash.push(acc); return acc;
}
// まわりを写す絵：list = [[中心の向き [x,y,z], 広さ(横, 縦), 色, 強さ], …] の面の光と、上下の地の色
function envOf(S, top, bottom, list = []){
  const { T, G } = S, sc = new T.Scene(), dm = new T.ShaderMaterial({ side:T.BackSide, uniforms:{ a:{ value:new T.Color(top) }, b:{ value:new T.Color(bottom) } }, vertexShader:'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:'uniform vec3 a, b; varying vec3 p; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-.35, .6, normalize(p).y)), 1.); }' });
  sc.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), dm)); for (const [d, s, c, k] of list){ const m = new T.Mesh(new T.PlaneGeometry(s[0], s[1]), new T.MeshBasicMaterial({ color:new T.Color(c).multiplyScalar(k), side:T.DoubleSide })); m.position.set(...d).normalize().multiplyScalar(8); m.lookAt(0, 0, 0); sc.add(m); }
  const pm = new T.PMREMGenerator(G.r), rt = pm.fromScene(sc, .02); pm.dispose(); sc.traverse(x => { if (x.geometry){ x.geometry.dispose(); x.material.dispose(); } }); S.trash.push(rt); S.scene.environment = rt.texture; return rt.texture;
}
// 仕上げ：四すみを少し落とし、フィルムのような粒をごく薄くのせる（はじめに1枚だけ描いて使い回す）
function finish(S, o = {}){
  const W = S.cv.width, H = S.cv.height, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), R = rng(5), n = document.createElement('canvas'); n.width = n.height = 160; const ng = n.getContext('2d'), id = ng.createImageData(160, 160); for (let i = 0; i < id.data.length; i += 4){ const v = R() < .5 ? 0 : 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = R() * 255 * (o.grain ?? .035); } ng.putImageData(id, 0, 0);
  const v = g.createRadialGradient(W * (o.x ?? .5), H * (o.y ?? .48), Math.min(W, H) * .35, W * .5, H * .5, Math.hypot(W, H) * .56); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, o.vig || 'rgba(10,8,14,.34)'); g.fillStyle = v; g.fillRect(0, 0, W, H); g.fillStyle = g.createPattern(n, 'repeat'); g.fillRect(0, 0, W, H);
  S.after = (ctx) => { ctx.drawImage(c, 0, 0); if (o.after) o.after(ctx, W, H); };
}
// 旋盤の形。pts = [[半径, 高さ], …] をなめらかにつないで回す
const lathe = (T, pts, seg = 64, div = 6, sharp) => { const v = pts.map(p => new T.Vector2(p[0], p[1])); return new T.LatheGeometry(sharp ? v : new T.SplineCurve(v).getPoints(pts.length * div), seg); };
const each = (geo, f) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++){ const q = f(p.getX(i), p.getY(i), p.getZ(i), i); p.setXYZ(i, q[0], q[1], q[2]); } p.needsUpdate = true; geo.computeVertexNormals(); return geo; };
const aim = (S, at, pen, far, R) => { const s = S.sun; s.position.set(...at); if (R) Object.assign(s.shadow.camera, { left:-R, right:R, top:R, bottom:-R }); if (far) s.shadow.camera.far = far; s.shadow.camera.updateProjectionMatrix(); return s; };
// 太さの変わる枝・棒を1つの形にまとめる。list = [{ p:[[x, y, z], …], r:[半径, …] }, …]
function tubes(T, list, seg = 8){
  const P = [], N = [], I = [], a = new T.Vector3(), t = new T.Vector3(), u = new T.Vector3(), w = new T.Vector3();
  for (const { p, r } of list){ const b0 = P.length / 3, n = p.length; let pu = null;
    for (let i = 0; i < n; i++){ const A = p[Math.max(0, i - 1)], B = p[Math.min(n - 1, i + 1)]; t.set(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(); if (!pu){ u.set(Math.abs(t.y) > .9 ? 1 : 0, Math.abs(t.y) > .9 ? 0 : 1, 0); } else u.copy(pu); u.addScaledVector(t, -u.dot(t)).normalize(); pu = u.clone(); w.crossVectors(t, u);
      for (let k = 0; k <= seg; k++){ const q = k / seg * TAU, c = Math.cos(q), s = Math.sin(q); a.set(u.x * c + w.x * s, u.y * c + w.y * s, u.z * c + w.z * s); P.push(p[i][0] + a.x * r[i], p[i][1] + a.y * r[i], p[i][2] + a.z * r[i]); N.push(a.x, a.y, a.z); } }
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++){ const q = b0 + i * (seg + 1) + k, e = q + seg + 1; I.push(q, q + 1, e, e, q + 1, e + 1); }
    for (const i of [0, n - 1]){ const c = P.length / 3, A = p[i], B = p[i ? n - 2 : 1]; t.set(A[0] - B[0], A[1] - B[1], A[2] - B[2]).normalize(); P.push(...A); N.push(t.x, t.y, t.z); for (let k = 0; k <= seg; k++){ const o = (b0 + i * (seg + 1) + k) * 3; P.push(P[o], P[o + 1], P[o + 2]); N.push(t.x, t.y, t.z); } for (let k = 0; k < seg; k++) i ? I.push(c, c + 1 + k, c + 2 + k) : I.push(c, c + 2 + k, c + 1 + k); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
// 枝ぶり：根元から、曲がりながら分かれる。tips には枝先の場所と向きが入る
function branch(R, at, dir, len, rad, depth, out = [], tips = [], o = {}){
  const p = [at.slice()], r = [rad], n = 7; let d = dir.slice(); const kids = [];
  for (let i = 1; i <= n; i++){ d = d.map((v, k) => v + (R() - .5) * (o.wild ?? .42) + (k === 1 ? (o.up ?? .05) : 0)); const L = Math.hypot(...d); d = d.map(v => v / L); const q = p[i - 1]; p.push(q.map((v, k) => v + d[k] * len / n)); r.push(rad * (1 - i / n * (o.taper ?? .5))); if (depth > 0 && i > 1 && i < n && R() < (o.fork ?? .5)) kids.push([p[i], d.slice(), i / n]); if (o.nodes && depth <= 1) tips.push([p[i], d.slice(), depth]); }
  out.push({ p, r }); tips.push([p[n], d.slice(), depth]);
  if (depth > 0) for (const [q, e, k] of [...kids, [p[n], d, 1]]){ const s = (o.spread ?? .8), f = e.map(v => v + (R() - .5) * 2 * s), L = Math.hypot(...f); branch(R, q, f.map(v => v / L), len * (.5 + .25 * R()), rad * (1 - k * (o.taper ?? .5)) * .62, depth - 1, out, tips, o); }
  return { out, tips };
}
// 動かない部品を、素材ごとに1つの形へまとめる（描く回数を減らして軽くする）
function fuse(S, keep = []){
  const { T, scene } = S, by = new Map(); scene.updateMatrixWorld(true);
  scene.traverse(m => { if (m.isMesh && m.geometry.isBufferGeometry && !m.isInstancedMesh && !Array.isArray(m.material) && !m.userData.noBake && !keep.includes(m)){ const k = m.material.uuid + m.castShadow + m.receiveShadow; if (!by.has(k)) by.set(k, []); by.get(k).push(m); } });
  for (const L of by.values()){ if (L.length < 2) continue; const P = [], N = []; let n = 0; for (const m of L){ let g = m.geometry; g = g.index ? g.toNonIndexed() : g.clone(); g.applyMatrix4(m.matrixWorld); P.push(g.attributes.position.array); N.push(g.attributes.normal.array); n += g.attributes.position.array.length; g.dispose(); }
    const cat = (A) => { const o = new Float32Array(n); let i = 0; for (const a of A){ o.set(a, i); i += a.length; } return o; }, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(cat(P), 3)); g.setAttribute('normal', new T.BufferAttribute(cat(N), 3)); const o = new T.Mesh(g, L[0].material); o.castShadow = L[0].castShadow; o.receiveShadow = L[0].receiveShadow; for (const m of L){ m.removeFromParent(); } scene.add(o); }
}
