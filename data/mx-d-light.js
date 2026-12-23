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

/* ---------- 部屋を渡る日ざし ---------- 冬至のころの太陽の向きを式で出し、窓を抜けた光の四角を床・壁に落とす。はね返りは、その四角を「面の光」として計算する */
items.push({ id:'room', name:'窓の日ざしが、いすを日時計にする', en:'A Day Crosses the Room', h:480, wide:true, tags:['3D', '日ざし', '照り返し', '建築'],
  desc:'だれもいない部屋を、窓の光だけが昼から夕方へと通りすぎます。床に落ちたいすの影は、日がかたむくにつれて、時計の針のように右へ回りながらのびていきます。夕方は赤くなって正面の壁をのぼり、<b>壁に、いすとつぼの影絵</b>が立ちます。物は1つも動きません。光が落ちた床は、まわりの壁もほんのり照らし返します。宿・住まい・家具の紹介や、1日の終わりを伝える画面の背景に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T } = S, X = 3.2, Z = 2.6, H = 3.1, W0 = -3.0, W1 = 3.1, Y0 = .3, Y1 = 2.95, CH = nar ? [.55, .10] : [.75, .15], VS = nar ? [-.62, -.35] : [-.95, -.15]; lab(S, { ao:.25 }); S.exposure = 1.12; const say = caption(S, '#fff7ea');
    envOf(S, '#8f9db0', '#6a5645', [[[0, .3, 1], [6, 4], '#dbe8f5', 2]]); S.scene.environmentIntensity = .22;
    // 光の四角（多角形）からのはね返り。頂点は毎コマ JavaScript で出す
    const MAXV = 7, V = Array.from({ length:5 * MAXV }, () => new T.Vector3()), U = { uV:{ value:V }, uL:{ value:[0, 1, 2, 3, 4].map(() => new T.Vector3()) }, uBack:{ value:new T.Vector3() }, uDir:{ value:new T.Vector3(0, 1, 1) }, uLift:{ value:1 } };
    const pars = `uniform vec3 uV[${5 * MAXV}]; uniform vec3 uL[5]; uniform vec3 uBack, uDir; uniform float uLift;
      float winIn(vec3 p){ if (p.z > 2.58) return 0.; vec3 q = p + uDir * (2.62 - p.z) / uDir.z; return step(${W0 - .1}, q.x) * step(q.x, ${W1 + .1}) * step(${Y0 - .1}, q.y) * step(q.y, ${Y1 + .1}); }
      float edge(vec3 a, vec3 b, vec3 n){ float x = dot(a, b), y = abs(x), v = (.8543985 + (.4965155 + .0145206 * y) * y) / (3.4175940 + (4.1616724 + y) * y); return dot(cross(a, b), n) * (x > 0. ? v : .5 * inversesqrt(max(1. - x * x, 1e-7)) - v); }
      vec3 patchLight(vec3 p, vec3 n){ vec3 sum = vec3(0.); for (int k = 0; k < 5; k++){ vec3 f = normalize(uV[k * ${MAXV}] - p), a = f; float e = 0.; for (int i = 1; i < ${MAXV}; i++){ vec3 b = normalize(uV[k * ${MAXV} + i] - p); e += edge(a, b, n); a = b; } e += edge(a, f, n); sum += uL[k] * max(0., -e); } return sum; }`;
    const rot = -.75, feet = [[-.225, .225], [.225, .225], [-.205, -.27], [.205, -.27]].map(([x, z]) => [CH[0] + x * Math.cos(rot) + z * Math.sin(rot), CH[1] - x * Math.sin(rot) + z * Math.cos(rot)]);
    // 物が床に触れる所の、せまくて濃い暗がり
    const touch = `float touch(vec2 p){ float k = 1.; ${feet.map(f => `k *= 1. - .62 * exp(-length(p - vec2(${f.map(v => v.toFixed(3))})) * 17.);`).join(' ')} float d = length(p - vec2(${CH.map(v => v.toFixed(3))})), e = length(p - vec2(${VS.map(v => v.toFixed(3))})); return k * (1. - .30 * exp(-d * d * 9.)) * (1. - .78 * exp(-max(0., e - .15) * 9.)); }`;
    const sky = (occ) => `(patchLight(vWp, normalize(vWn)) + uBack) * max(vec3(step(vWn.y, -.5)), min(vec3(1.), lxS * (2. - max(0., vWn.y)))) * ${occ}`;
    const corner = `(.45 + .55 * smoothstep(0., .9, min(vWp.y, ${H} - vWp.y) + .1)) * (.55 + .45 * smoothstep(0., .9, min(${X} - abs(vWp.x), vWp.z + ${Z}) + .1))`;
    const wall = S.lit({ color:'#e9dccb', roughness:.94 }, { pars, u:U, gate:'winIn(vWp) < .5', cookie:'vec3(winIn(vWp))', sky:sky(corner), col:'diffuseColor.rgb *= .92 + .12 * vn(vWp * 1.4) + .05 * vn(vWp * 5.);', bump:'return (vn(p * 4.) * .6 + vn(p * 17.) * .2) * (p.x < -3.15 ? .12 : 1.);', amp:.018, eps:.01 });
    const oak = S.lit({ color:'#b98a5c', roughness:.42, clearcoat:.25, clearcoatRoughness:.35 }, { pars:pars + touch, u:U, gate:'winIn(vWp) < .5', cookie:'vec3(winIn(vWp))', sky:sky(corner + ' * touch(vWp.xz)'), col:`{ float w = .19, k = floor(vWp.x / w), z = vWp.z + h1(vec3(k, 3., 1.)) * 3.; float b = floor(z / 1.9), r = h1(vec3(k, b, 5.)); float gx = abs(fract(vWp.x / w) - .5), gz = abs(fract(z / 1.9) - .5); float gap = smoothstep(.492, .480, gx) * smoothstep(.4992, .4965, gz); float gr = vn(vec3(vWp.x * 46. + r * 40., vWp.z * 2.2, r * 9.)) * .6 + vn(vec3(vWp.x * 120., vWp.z * 5., r * 3.)) * .4; diffuseColor.rgb *= (.76 + .34 * r) * (.78 + .38 * gr) * mix(.35, 1., gap); }`, rough:'roughnessFactor = .36 + .22 * vn(vWp * vec3(30., 1., 3.));' });
    const pl = (w, h, m, x, y, z, rx, ry) => { const o = S.add(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0, 'YXZ'); o.castShadow = false; return o; };   // 外へ続く壁が、窓に入る前の日ざしをさえぎらないように
    pl(2 * X, 2 * Z + 3, oak, 0, 0, 1.5, -PI / 2, 0); pl(2 * X, H, wall, 0, H / 2, -Z, 0, 0); pl(2 * Z, H, wall, -X, H / 2, 0, 0, PI / 2); pl(2 * Z + 3, H, wall, X, H / 2, 1.5, 0, -PI / 2); pl(2 * X, 2 * Z, wall, 0, H, 0, PI / 2, 0);
    { const sk = S.lit({ color:'#f3ebdf', roughness:.6 }, { pars, u:U, gate:'winIn(vWp) < .5', cookie:'vec3(winIn(vWp))', sky:sky('.8') }); for (const [x, y, z, a, b] of [[0, .06, -Z + .012, 2 * X, .024], [-X + .012, .06, 0, .024, 2 * Z], [X - .012, .06, 0, .024, 2 * Z]]) S.box3(a, .12, b, sk, .006).position.set(x, y, z); }
    const win0 = [[W0, Y1, Z], [W1, Y1, Z], [W1, Y0, Z], [W0, Y0, Z]];
    // 手前の壁と窓。内側からだけ見える面にして、影だけは落とす（カメラは壁の外から、壁を通して見る）
    const front = new T.MeshStandardMaterial({ color:'#e9dccb', shadowSide:T.DoubleSide }); { const sh = new T.Shape([[-X - 3, -1], [X + 3, -1], [X + 3, H + 2.5], [-X - 3, H + 2.5]].map(p => new T.Vector2(...p))), ho = new T.Path([[W0, Y0], [W0, Y1], [W1, Y1], [W1, Y0]].map(p => new T.Vector2(-p[0], p[1]))); sh.holes.push(ho); const g = new T.ShapeGeometry(sh); const m = S.add(g, front); m.position.z = Z + .02; m.rotation.y = PI; }
    const bar = (w, h, x, y) => { const g = new T.PlaneGeometry(w, h), m = S.add(g, front); m.position.set(x, y, Z + .05); m.rotation.y = PI; }; const mx = 4; for (let i = 1; i < mx; i++) bar(.045, Y1 - Y0, lerp(W0, W1, i / mx), (Y0 + Y1) / 2); for (const k of [.52]) bar(W1 - W0, .045, (W0 + W1) / 2, lerp(Y0, Y1, k)); for (const s of [-1, 1]) bar(.07, Y1 - Y0, s > 0 ? W1 - .03 : W0 + .03, (Y0 + Y1) / 2);
    for (const s of [-1, 1]){ const o = S.add(new T.BoxGeometry(.6, H + 2, 2 * Z + .1), front); o.position.set(s * (X + .32), H / 2, 0); } { const o = S.add(new T.BoxGeometry(2 * X + 2, H + 2, .6), front); o.position.set(0, H / 2, -Z - .32); }
    const cap = S.add(new T.PlaneGeometry(14, 9.4), front); cap.rotation.x = -PI / 2; cap.position.set(0, H + .05, -2); cap.rotation.x = PI / 2;
    // いす
    const ink = S.lit({ color:'#2c3b31', roughness:.5, specularIntensity:.6, clearcoat:.15, clearcoatRoughness:.35 }, { pars, u:U, gate:'winIn(vWp) < .5', cookie:'vec3(winIn(vWp))', sky:sky('(uLift * 1.3)') }), ch = S.group(); { const B = [], leg = (a, b, r0, r1) => B.push({ p:[0, .25, .5, .75, 1].map(k => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]), r:[r0, lerp(r0, r1, .3), lerp(r0, r1, .5), lerp(r0, r1, .8), r1] });
      for (const s of [-1, 1]){ leg([s * .19, .46, .19], [s * .225, 0, .225], .019, .012); B.push({ p:[[s * .205, 0, -.27], [s * .19, .25, -.215], [s * .185, .46, -.2], [s * .188, .72, -.235], [s * .195, .98, -.3], [s * .196, 1.03, -.315]], r:[.012, .017, .019, .017, .013, .008] }); leg([s * .205, .2, .205], [s * .2, .2, -.225], .009, .009); leg([s * .2, .31, .2], [s * .195, .31, -.21], .009, .009); }
      leg([-.205, .24, .207], [.205, .24, .207], .01, .01); leg([-.2, .16, -.236], [.2, .16, -.236], .01, .01); S.add(tubes(T, B, 12), ink, ch);
      for (const [y, z, h] of [[.6, -.217, .055], [.76, -.246, .06], [.92, -.284, .075]]){ const g = new T.BoxGeometry(.375, h, .013, 20, 6, 1); each(g, (x, yy, zz) => [x, y + yy * (1 - .5 * (x / .19) ** 2) + (yy > 0 ? .012 * (1 - (x / .19) ** 2) : 0), z + zz - .03 * (1 - (x / .19) ** 2)]); S.add(g, ink, ch); }
      const seat = S.add(each(new S.G.RBox(.44, .035, .42, 5, .014), (x, y, z) => [x * (1 - .06 * (z < 0 ? 1 : 0)), y - .012 * Math.exp(-(x * x + z * z) * 18), z]), S.lit({ color:'#caa872', roughness:.85 }, { pars, u:U, gate:'winIn(vWp) < .5', cookie:'vec3(winIn(vWp))', sky:sky('.8'), col:'{ vec2 q = vOp.xz; float d = step(abs(q.x), abs(q.y)), s = d > .5 ? q.y : q.x; diffuseColor.rgb *= .62 + .5 * abs(sin(s * 260.)); }' }), ch); seat.position.y = .468; ch.position.set(CH[0], 0, CH[1]); ch.rotation.y = rot; }
    // つぼと、はだかの枝
    const vs = S.group(); vs.position.set(VS[0], 0, VS[1]); S.add(lathe(T, [[0, .01], [.13, .0], [.17, .03], [.25, .2], [.275, .38], [.22, .56], [.11, .67], [.085, .73], [.105, .775], [.09, .775], [.07, .72], [.07, .6]], 72), S.lit({ color:'#1b3157', roughness:.55, specularIntensity:.45, clearcoat:.12, clearcoatRoughness:.4 }, { pars, u:U, gate:'winIn(vWp) < .5', cookie:'vec3(winIn(vWp))', sky:sky('(uLift * 1.5)'), col:'diffuseColor.rgb *= .8 + .4 * fb(vWp * 7.);' }), vs);
    { const R = rng(23), L = []; for (const d of [[-.35, 1, .05], [.3, 1, .12], [.02, 1, -.1]]) branch(R, [0, .66, 0], d.map(v => v / Math.hypot(...d)), .95, .013, 2, L, [], { wild:.3, spread:.62, fork:.42, taper:.45 }); S.add(tubes(T, L, 6), S.lit({ color:'#4a3527', roughness:.8 }, { pars, u:U, gate:'winIn(vWp) < .5', cookie:'vec3(winIn(vWp))', sky:sky('.8') }), vs); }
    { const big = []; S.scene.traverse(x => { if (x.isMesh && (x.material === wall || x.material === front || x.material.color.getHexString() === 'f3ebdf')) big.push(x); }); bakeSky(S, { n:72, R:3.4, at:[0, .9, 0], front:true, nb:.02, low:.05, noCast:big }); }
    for (let i = 0; i < MAXV; i++) V[4 * MAXV + i].set(...win0[Math.min(3, i)]);
    { const c = S.sun.shadow.camera; c.near = 4; c.far = 21; c.updateProjectionMatrix(); S.sun.shadow.normalBias = .012; } S.lx.uPen.value.set(.0105, .006, .001, .6); finish(S, { vig:'rgba(18,10,12,.45)' });
    // 冬至のころ、北緯35度の太陽。h は太陽時（太陽がまっすぐ南に来る時が12時。日の入りは16時49分ごろ）
    const FACE = 42 * PI / 180, lat = 35 * PI / 180, dec = -23.4 * PI / 180, D = new T.Vector3(), c0 = new T.Color(), warm = new T.Color('#ff6a1e'), mid = new T.Color('#ffd9a0'), noon = new T.Color('#fff0d8');
    const sunAt = (h) => { const w = (h - 12) * 15 * PI / 180, sinE = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(w), E = Math.asin(sinE), sx = Math.cos(dec) * Math.sin(w), sz = (sinE * Math.sin(lat) - Math.sin(dec)) / Math.cos(lat); const a = Math.atan2(sx, sz) - FACE, c = Math.cos(E); return { E, d:[-c * Math.sin(a), sinE, Math.max(.02, c * Math.cos(a))] }; };    // 窓は南から西へ42度ふれた向き。夕方の光が、奥の壁の正面に当たる
    const clip = (poly, f) => { const o = []; for (let i = 0; i < poly.length; i++){ const a = poly[i], b = poly[(i + 1) % poly.length], fa = f(a), fb2 = f(b); if (fa >= 0) o.push(a); if (fa * fb2 < 0){ const k = fa / (fa - fb2); o.push(a.map((v, j) => lerp(v, b[j], k))); } } return o; };
    const win = [[W0, Y0, Z], [W1, Y0, Z], [W1, Y1, Z], [W0, Y1, Z]], faces = [[p => p[1], [p => X - Math.abs(p[0]), p => p[2] + Z, p => Z - p[2]], [.54, .30, .15]], [p => p[2] + Z, [p => p[1], p => H - p[1], p => X - p[0], p => X + p[0]], [.8, .68, .55]], [p => p[0] + X, [p => p[1], p => H - p[1], p => p[2] + Z], [.8, .68, .55]], [p => X - p[0], [p => p[1], p => H - p[1], p => p[2] + Z], [.8, .68, .55]]], ax = [[0, 1, 0], [0, 0, 1], [1, 0, 0], [-1, 0, 0]];
    S.frame = (dt, t0) => { const t = t0 % 16, h = track([[0, 12.7], [6, 14.95, ease.linear], [9.8, 16.2, ease.outQuad], [14, 16.45, ease.linear], [16, 16.78, ease.inQuad]], t), { E, d } = sunAt(h), sinE = d[1];
      D.set(...d).normalize(); S.sun.position.set(D.x * 11, 1.2 + D.y * 11, .6 + D.z * 11); S.sun.target.position.set(0, 1.2, .6); const lo = sm(.06, .40, E); c0.copy(warm).lerp(mid, sm(0, .55, lo)).lerp(noon, sm(.5, 1, lo)); const up = sm(-.03, .06, E) * (t0 < 16 ? 1 : sm(0, 1.1, t)) * (1 - sm(14.7, 15.7, t)), I = lerp(2.9, 7.6, Math.pow(lo, .8)) * up; S.sun.color.copy(c0); S.sun.intensity = I;
      let flux = 0; faces.forEach(([dist, lim, alb], k) => { const n = ax[k], nd = n[0] * D.x + n[1] * D.y + n[2] * D.z; let poly = []; if (nd > .001 && I > 0){ poly = win.map(p => { const s = dist(p) / nd; return [p[0] - D.x * s, p[1] - D.y * s, p[2] - D.z * s]; }); for (const f of lim) if (poly.length) poly = clip(poly, f); } const m = Math.min(MAXV, poly.length); U.uDir.value.copy(D); for (let i = 0; i < MAXV; i++) m > 2 ? V[k * MAXV + i].set(...poly[Math.min(i, m - 1)]) : V[k * MAXV + i].set(0, 9, 0); let ar = 0; for (let i = 1; i < m - 1; i++){ const a = poly[0], b = poly[i], c = poly[i + 1], u = b.map((v, j) => v - a[j]), w = c.map((v, j) => v - a[j]); ar += Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2; } const e = I * Math.max(0, nd) / PI * .72; U.uL.value[k].set(c0.r * alb[0] * e, c0.g * alb[1] * e, c0.b * alb[2] * e); flux += ar * e; });
      const day = lerp(.25, 1, lo) * lerp(.35, 1, up); U.uBack.value.set(c0.r * .5, c0.g * .4, c0.b * .3).multiplyScalar(flux * .024).add(new T.Vector3(.016, .022, .036)); U.uL.value[4].set(lerp(.8, 1.7, lo) * (.6 + .4 * day), lerp(.95, 1.95, lo) * (.6 + .4 * day), lerp(1.6, 2.3, lo) * (.6 + .4 * day)); S.exposure = lerp(1.7, 1.30, lo); U.uLift.value = lerp(2.3, .9, lo);
      const hh = Math.floor(h); say(t > 14.9 || up < .4 ? '日がしずむ' : h < 13.3 ? '昼すぎ。いすの影は、まだ短い' : lo > .14 ? '日がかたむく。いすの影が、右へ回りながらのびる' : '夕方。赤い光が壁をのぼり、いすの影絵が立つ'); };
  }, { orbit:false, sun:8, shadow:5.2, cam:nar ? [2.3, 2.65, 5.7] : [2.95, 2.75, 4.9], target:nar ? [.34, .80, -.9] : [.10, .77, -.9], fov:nar ? 35 : 26.5, fit:nar ? .72 : 1.6, env:.3, still:11.9, bg:'#3a2c26', cls:'mx-d-light-room', label:'だれもいない部屋。窓の日ざしが昼から夕方へと床を渡り、床のいすの影が日時計のように右へ回って、赤い光の中に影絵が立つ' }); },
  recipe:[['時間', '1周16秒で、午後0時42分から、日の入り直前の4時47分ごろまで（太陽がまっすぐ南に来る時を正午とした時刻）。0〜6秒 床のいすの影が回る、〜9.8秒 夕方へ、9.8〜14秒 ほとんど止めて影絵を見せる、14.7〜15.7秒 光が消える'], ['太陽', '北緯35度・冬至のころ。1時間に15度ずつ回す式で、向きと高さを出す。いすの影は、6秒で約31度、夕方までに約46度回る。窓は南から西へ42度向ける（夕方の光が、奥の壁の正面に当たる）'], ['光の色', '低い時 #ff6a1e、中ほど #ffd9a0、高い時 #fff0d8。強さは2.9から7.6'], ['照り返し', '床と壁に落ちた四角そのものを、面の光として計算する。明るさは、光が当たった面の色で決まる'], ['部屋', '幅6.4m・奥行き5.2m・高さ3.1m。窓は幅6.1m・高さ2.65mで、たて4列・よこ2段。桟を少なくして、いすの影を読みやすくする'], ['素材', 'しっくいの壁 #e9dccb 粗さ0.94、かしの床 #b98a5c 粗さ0.36〜0.58、いす #2c3b31 粗さ0.5、つぼ #1b3157 粗さ0.55。夕方は、物に当たるはね返りの光を昼の約2.5倍にして、黒くつぶさない'], ['カメラ', '右よりの手前、高さ2.75m（スマホの幅では2.65m）から見下ろし、画角26.5度（同35度）。床に落ちたいすの影が、いすのうしろに隠れない高さ']],
  reduce:'赤い光の中に、いすとつぼの影絵が立つ、11.9秒の1枚で止めます。',
  prompt:`three.js で、だれもいない部屋を窓の日ざしが昼から夕方へと横切る場面を作ってください。1周16秒。カメラも物も動かさず、太陽だけを動かします。
・部屋：幅6.4m・奥行き5.2m・高さ3.1m。壁と天井は生成り色のしっくい（#e9dccb、粗さ0.94、ごく浅いむら）、床は幅19cmのかしの板（#b98a5c、粗さ0.36〜0.58、板ごとに色を変え、すき間は濃く）。窓はカメラの背中側の壁にあり、画面には出さない。幅6.1m・高さ2.65m、たて4列・よこ2段の細い桟（桟が多いと、いすの影とからんで読めなくなる）。窓の向きは、南から西へ42度。
・物は2つだけ：右に、背もたれが横板3枚の木のいす（#2c3b31、編んだ座面 #caa872）。左に、はだかの枝をさした高さ78cmの紺のつぼ（#1b3157、粗さ0.55、つやは弱く）。どちらも奥の壁から約2.5m手前、窓から約2.5mの所に置き、始めから全体に日が当たるようにする。床に触れる所に、せまくて濃い暗がりを付ける。
・太陽：北緯35度・冬至のころの式で、時刻から高さと向きを出す（1時間に15度）。0〜6秒は午後0時42分から2時57分、〜9.8秒で4時12分、14秒までほとんど止め、日の入り（4時49分ごろ）の前に消す。色は低いほど赤く（#ff6a1e → #ffd9a0 → #fff0d8）、強さは低いほど弱くする。
・前半の見せ場：床に落ちたいすの影（背もたれの横板3枚まで読める）が、時計の針のように右へ回りながらのびる。
・後半の見せ場：夕方の赤い四角が奥の壁をのぼり、その中に、いすとつぼと枝の影絵が立つ。太陽の高さは5度ほどなので、いすの影は脚まで壁に届く。
・影：太陽の見かけの大きさ（約0.5度）でぼかす。いすの足もとはくっきり、遠い桟の影はやわらかく。
・照り返し（いちばん大事）：床や壁に落ちた光の四角を毎コマ計算し、それを大きな面の光として、壁・天井・物をもう一度照らす。窓そのものも、青白い面の光にする。まっ黒な所を作らない。夕方は、いすとつぼに当たるはね返りを昼の約2.5倍に強める。
・カメラ：右よりの手前、高さ2.75mから少し見下ろし、画角26.5度で左を向く。床の影が、いすのうしろに隠れない高さにする。
・スマホ：いすとつぼを近づけて置き、画角35度で、2つの影まで画面に入れる。
・動きを減らす設定：夕方の1枚で止める。`,
  code:`// 太陽の向き（h は太陽時、lat は緯度、dec は季節で決まる角度、face は窓が南から西へ向く角度）
const w = (h - 12) * 15 * Math.PI / 180;
const up = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(w);
const west = Math.cos(dec) * Math.sin(w);
const south = (up * Math.sin(lat) - Math.sin(dec)) / Math.cos(lat);
const a = Math.atan2(west, south) - face, flat = Math.sqrt(1 - up * up);   // 部屋から見た向き
// 窓の四すみを、光の向きへ床まで進めると「光の四角」になる
const patch = windowCorners.map(p => { const s = p.y / up; return [p.x + flat * Math.sin(a) * s, 0, p.z - flat * Math.cos(a) * s]; });
// その四角を、面の光としてもう一度使う（明るさ＝太陽の強さ × 床の色）`,
});

/* ---------- 日食の木もれ日 ---------- 葉のすき間1つ＝太陽の像1つ。像を512枚、光の側の画面に描き、机と床へ映写する */
items.push({ id:'eclipse', name:'日食の木もれ日：丸い光が、いっせいに三日月になる', en:'Eclipse Through the Leaves', h:460, wide:true, tags:['3D', '木もれ日', '日食', '映写'],
  desc:'葉のすき間からこぼれる光は、じつは<b>1つ1つが太陽の像</b>です。ふだんは丸いので気づきません。日食で月が太陽を隠すと、机の上の何百もの丸が、同じ瞬間に三日月になり、輪になり、向きを変えてもどります。光は減るのに、残った形は明るいままです。季節の知らせ、イベントの始まり、静かな見出しの背景に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T, G } = S; lab(S); S.exposure = 1; S.tone = T.ACESFilmicToneMapping; const say = caption(S, '#fffaf0');
    envOf(S, '#9fb4c8', '#6d6a5e', [[[-3, 5, -4], [7, 5], '#fff6e4', 5], [[5, 3, 3], [4, 6], '#dfe9f4', 1.4]]); S.scene.environmentIntensity = .5;
    // 太陽の像の画面（光の側から見た面）
    const SZ = 1024, rt = new T.WebGLRenderTarget(SZ, SZ, { type:T.HalfFloatType, format:T.RGBAFormat, depthBuffer:false, generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter, wrapS:T.MirroredRepeatWrapping, wrapT:T.MirroredRepeatWrapping }); S.trash.push(rt);
    const N = 760, R = rng(11), geo = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(2, 2); geo.index = q.index; geo.attributes.position = q.attributes.position; geo.instanceCount = N; const A = new Float32Array(N * 4), B = new Float32Array(N * 4);
    for (let i = 0, n = 0; i < N && n < 60000; n++){ const x = R() * 2 - 1, y = R() * 2 - 1, d = noise(x * 2.1 + 3, y * 2.1 + 1); if (R() > sm(-.42, .12, d) * .9 + .1) continue; const s = .021 + R() * R() * .032; let hit = 0; for (let k = 0; k < i; k++) if (Math.hypot(A[k * 4] - x, A[k * 4 + 1] - y) < (A[k * 4 + 2] + s) * .62) hit++; if (hit > (R() < .35 ? 1 : 0)) continue; A.set([x, y, s, .28 + 1.0 * Math.pow(R(), 1.4)], i * 4); B.set([R() * TAU, .5 + R() * .8, .08 + .34 * Math.pow(R(), 2.2), 0], i * 4); /* 明るさと、ふちのぼけは、すき間ごとに違う */ i++; }
    geo.setAttribute('a', new T.InstancedBufferAttribute(A, 4)); geo.setAttribute('b', new T.InstancedBufferAttribute(B, 4));
    const U = { uMoon:{ value:new T.Vector2(3, 0) }, uTm:{ value:0 }, uWind:{ value:1 }, uK:{ value:nar ? 1.05 : 1 } };
    const m = new T.ShaderMaterial({ uniforms:U, transparent:true, depthTest:false, depthWrite:false, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneFactor,
      vertexShader:'attribute vec4 a, b; uniform float uTm, uWind, uK; varying vec2 v; varying float vG, vB; void main(){ v = position.xy * 1.15; vG = a.w; vB = b.z; vec2 o = vec2(sin(uTm * b.y + b.x), cos(uTm * b.y * .8 + b.x * 1.7)) * .009 * uWind + vec2(sin(uTm * .9 + a.x * 3.) * .012, 0.) * uWind; gl_Position = vec4(a.xy + o + v * a.z * uK, 0., 1.); }',
      fragmentShader:'uniform vec2 uMoon; varying vec2 v; varying float vG, vB; void main(){ float r = length(v), s = smoothstep(.84 + vB * .5, .84 - vB * .5, r) * (1. - .22 * r * r) * smoothstep(.70 - vB * .5, .70 + vB * .5, length(v - uMoon)); gl_FragColor = vec4(vec3(s * vG), 1.); }' });
    const ms = new T.Mesh(geo, m); ms.frustumCulled = false; const sc = new T.Scene(); sc.add(ms); const cc = new T.Camera(); S.trash.push(geo, q, m);
    const cook = { pars:'uniform sampler2D uSun; uniform float uGain;', u:{ uSun:{ value:rt.texture }, uGain:{ value:1 } }, gate:'texture2D(uSun, c.xy).r < .004', cookie:'vec3(min(1.5, texture2D(uSun, vDirectionalShadowCoord[0].xy / vDirectionalShadowCoord[0].w).r) + .012)' };
    // 太陽（木は画面の外、左の奥）
    S.lx.uPen.value.set(.075, .012, .0022, 1.2); aim(S, [-4.6, 9.4, -3.4], 14.5, 3.5); S.sun.shadow.camera.near = 6.5; S.sun.shadow.camera.updateProjectionMatrix(); S.sun.shadow.normalBias = .012; S.sun.target.position.set(0, .9, .1); S.sun.color.set('#ffe3b4'); S.sun.intensity = 11.5;
    // 物が布に触れる所の濃い影と、日ざしと反対（右の手前）へ落ちるやわらかい影。[x, z, 底の半径, 上の半径, 高さ]
    const O = .60, QB = nar ? [-.30, -.12] : [-.42, -.16], QC = nar ? [.42, -.34] : [.60, -.30], QL = nar ? [.36, .34] : [.44, .38], QH = nar ? [.02, .56] : [.06, .64]; const put0 = [[...QB, .25, .50, .26], [...QC, .21, .34, .10], [...QL, .07, .16, .16], [...QH, .10, .20, .19]].map(q => [q[0], q[1], q[2] * O, q[3] * O, q[4] * O]), touch = `float touch(vec2 p){ float k = 1.; ${put0.map(([x, z, a, b, h]) => `{ float d = length(p - vec2(${x.toFixed(3)}, ${z.toFixed(3)})), e = length(p - vec2(${(x + h * .55).toFixed(3)}, ${(z + h * .42).toFixed(3)})); k *= 1. - .90 * exp(-max(0., d - ${a.toFixed(3)}) * 14.); k *= 1. - .74 * (1. - smoothstep(${(b * .7).toFixed(3)}, ${(b * 1.35).toFixed(3)}, e)); }`).join(' ')} return k; }`;
    // 白い麻の布をかけた丸い机
    const RT = 1.62, folds = 15, cl = []; const NR = 150, NA = 300, P = [], I = [], ph = Array.from({ length:folds }, () => R() - .5);
    for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++){ const a = i / NA * TAU, s = j / NR * 2.5; let r, y; const f = Math.cos(a * folds + 1.3 * Math.sin(a * 3) + .7 * Math.sin(a * 5 + 1)); if (s < RT){ r = s; y = 0; } else { const d = s - RT, k = sm(0, .7, d); const rr = .07, b = Math.min(1, d / (rr * 1.57)); r = RT + rr * Math.sin(b * PI / 2) + k * (.12 + .2 * f); y = -(d < rr * 1.57 ? rr * (1 - Math.cos(b * PI / 2)) : rr + d - rr * 1.57) ; }
      const x = Math.cos(a) * r, z = Math.sin(a) * r; y += .007 * fbm(x * 1.6, z * 1.6, 3, 3) * (s < RT ? 1 : 0); P.push(x, y, z); }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++){ const a = j * (NA + 1) + i, b = a + NA + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); cg.setIndex(I); cg.computeVertexNormals();
    const cloth = S.add(cg, S.lit({ color:'#efeae0', roughness:.92, sheen:.4, sheenRoughness:.6, sheenColor:'#ffffff', side:T.DoubleSide }, { ...cook, cookie:cook.cookie + ' * smoothstep(.10, .42, dot(normalize(vWn), vec3(-.447, .826, -.340)))', pars:cook.pars + touch, col:'if (vWp.y > .85) diffuseColor.rgb *= touch(vWp.xz);', bump:`vec2 q = p.xz * mat2(.96, -.28, .28, .96); float c1 = abs(q.x - .1), c2 = abs(q.y + .16), top = smoothstep(.6, .9, p.y); return top * (.55 * exp(-c1 * 34.) + .55 * exp(-c2 * 34.)) + 2.2 * vn(vec3(p.xz * 2.6, 4.)) + vn(vec3(q * vec2(190., 40.), p.y * 40.)) * .10 + vn(vec3(q * vec2(40., 190.), p.y * 40. + 5.)) * .10;`, amp:.014, eps:.006 })); cloth.position.y = .9;
    // 石畳
    const gr = S.add(new T.PlaneGeometry(16, 16), S.lit({ color:'#8d8478', roughness:.95 }, { ...cook, col:`{ vec2 g = vWp.xz * .95 + vec2(.2, .1); g.x += .5 * mod(floor(g.y), 2.); vec2 c = abs(fract(g) - .5); float j = smoothstep(.488, .474, max(c.x, c.y)); diffuseColor.rgb *= (.72 + .5 * fb(vec3(vWp.xz * 3., 1.)) + .16 * h1(vec3(floor(g), 2.))) * mix(.42, 1., j); }`, bump:'return vn(vec3(p.xz * 9., 2.)) * .5 + vn(vec3(p.xz * 23., 2.)) * .24;', amp:.05 })); gr.rotation.x = -PI / 2; gr.position.y = -.75;
    const onT = ([x, z]) => { const g = S.group(); g.position.set(x, .905, z); g.scale.setScalar(O); return g; };
    // 青磁の鉢とレモン・紅茶。場面の1は約40cm。物は、机（半径約65cm）に合わせて縮める
    const gB = onT(QB), gL = onT(QL), put = (geo, mat, g, x, y, z) => { const o = S.add(geo, mat, g); o.position.set(x, y, z); return o; };
    const glaze = S.lit({ color:'#6f9a94', roughness:.32, clearcoat:.8, clearcoatRoughness:.08 }, { ...cook, col:'diffuseColor.rgb *= .84 + .34 * fb(vWp * 9.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .30, .2), smoothstep(.012, .0, abs(vOp.y - .262)) * .7);' });
    put(lathe(T, [[0, .035], [.2, .035], [.22, 0], [.26, 0], [.27, .04], [.40, .12], [.50, .22], [.525, .27], [.51, .272], [.47, .21], [.36, .12], [.2, .075], [0, .07]], 96), glaze, gB, 0, 0, 0);
    const lem = S.lit({ color:'#ffc400', roughness:.42, clearcoat:.25, clearcoatRoughness:.4 }, { ...cook, bump:'return smoothstep(.35, .8, vn(p * 75.));', amp:.0011, eps:.003, col:'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .55, .08), smoothstep(.17, .24, abs(vOp.y)) * .5);' }), lg = lathe(T, [[0, -.232], [.03, -.222], [.045, -.2], [.10, -.165], [.152, -.08], [.163, 0], [.15, .08], [.095, .165], [.04, .2], [.022, .215], [0, .22]], 48);
    for (const [g, x, y, z, a, b] of [[gB, -.14, .195, -.08, 1.35, .3], [gB, .14, .205, -.14, 1.5, 1.7], [gB, .06, .215, .17, 1.3, 2.7], [gB, -.01, .405, -.02, 1.45, .9], [gL, 0, .15, 0, 1.52, .5]]){ const o = put(lg, lem, g, x, y, z); o.rotation.set(a, b, 0, 'YXZ'); }
    // 半分に切ったレモン：切り口を上に向ける
    { const h = S.group(); h.position.set(QH[0], .905 + .195 * O, QH[1]); h.rotation.set(-.24, .2, .14); h.scale.set(1.12 * O, 1.48 * O, 1.12 * O); S.add(lathe(T, [[0, -.13], [.03, -.125], [.045, -.11], [.10, -.075], [.15, -.03], [.163, 0]], 48), lem, h); const f = S.add(new T.CircleGeometry(.163, 64), S.lit({ color:'#ffffff', roughness:.3, clearcoat:.4, clearcoatRoughness:.2 }, { ...cook, col:`{ float r = length(vOp.xy) / .163, a = atan(vOp.y, vOp.x) / 6.2832 * 9., w = abs(fract(a) - .5) * 2.; float seg = smoothstep(.86, .80, r) * smoothstep(.10, .16, r) * smoothstep(1. - .05 / max(r, .1), .92 - .05 / max(r, .1), w); diffuseColor.rgb = mix(vec3(.93, .88, .68), vec3(1., .66, .035) * (.70 + .5 * vn(vec3(a * 3., r * 4., 1.))), seg); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95, .62, .02), smoothstep(.94, .98, r)); }` }), h); f.rotation.x = -PI / 2; f.position.y = .001; }
    const pw = S.lit({ color:'#f4f1ea', roughness:.25, clearcoat:.6, clearcoatRoughness:.06, side:T.DoubleSide }, cook), cup = onT(QC);
    const pt = (g, mt) => { const o = S.add(g, mt, cup); return o; }; pt(lathe(T, [[0, .012], [.18, .012], [.2, 0], [.22, .012], [.34, .045], [.35, .055], [.33, .058], [.2, .03], [0, .03]], 80), pw);
    pt(lathe(T, [[0, .05], [.09, .05], [.1, .035], [.115, .05], [.17, .12], [.205, .22], [.222, .285], [.212, .288], [.19, .22], [.15, .13], [.08, .08], [0, .075]], 80), pw); const hd = pt(new T.TorusGeometry(.075, .014, 12, 40, 4.1), pw); hd.position.set(.232, .19, 0); hd.rotation.z = -2.05; hd.scale.set(1, 1.05, 1); cup.rotation.y = -.7;
    const tea = pt(new T.CircleGeometry(.205, 64), S.lit({ color:'#7c2c0a', roughness:.04, clearcoat:1, clearcoatRoughness:.02 }, cook)); tea.rotation.x = -PI / 2; tea.position.y = .235;
    bakeSky(S, { n:56, R:3.6, at:[0, .8, 0], low:.04, col:(d) => { const k = .7 + .6 * d[1]; return [.80 * k, .93 * k, 1.12 * k]; } });
    S.sun.shadow.autoUpdate = false; S.sun.shadow.needsUpdate = true;
    finish(S, { vig:'rgba(12,18,30,.42)' });
    // 月の通り道：0〜1.6秒 丸 → 5.2〜7.4秒 輪 → 11.4秒 丸
    const mv = (t) => track([[0, -1.62], [1.4, -1.62], [5.4, -.012, ease.inOutSine], [7.2, .012, ease.linear], [11.4, 1.62, ease.inOutSine], [14, 1.62]], t);
    S.frame = (dt, t0) => { const t = t0 % 14, x = mv(t), ax = Math.abs(x); U.uMoon.value.set(x * .93, x * .36); U.uTm.value = t0; U.uWind.value = sm(.25, 1.3, ax) * .9 + .1;
      const r = G.r; r.setRenderTarget(rt); const sci = r.getScissorTest(); r.setScissorTest(false); const c0 = r.getClearColor(new T.Color()), a0 = r.getClearAlpha(); r.setClearColor(0, 1); r.toneMapping = T.NoToneMapping; r.clear(); r.render(sc, cc); r.setRenderTarget(null); r.setClearColor(c0, a0); r.setScissorTest(sci);
      const dim = lerp(.42, 1, sm(0, 1.5, ax)); S.lx.uSkyCol.value.setRGB(.23 * dim, .32 * dim, .48 * dim); S.lx.uFill.value.setRGB(.035 * dim, .034 * dim, .03 * dim); S.scene.environmentIntensity = .5 * dim;
      say(ax > 1.5 ? 'すき間の1つ1つが、丸い太陽を映す' : ax < .1 ? '輪になった。月が、太陽のまん中にいる' : x > 0 && ax < .42 ? '月が、まん中からずれる。輪の片側が細くなる' : ax < 1.25 ? (x < 0 ? '月が太陽を隠す。光が、三日月になる' : '月がぬける。三日月の向きが、逆になる') : x < 0 ? '月が、かかりはじめる' : '丸い光に、もどる'); };
  }, { orbit:false, cam:nar ? [.55, 4.7, 3.7] : [.25, 4.15, 4.3], target:nar ? [.06, .86, .1] : [.06, .86, .14], fov:nar ? 25 : 24, fit:nar ? .62 : 1.2, env:.5, still:6.2, bg:'#4c4a46', cls:'mx-d-light-ecl', label:'白い布の丸い机に落ちる木もれ日。何百もの丸い光が、いっせいに三日月へ、そして輪へ変わる' }); },
  recipe:[['時間', '1周14秒。0〜1.4秒 丸／1.4〜5.4秒 三日月へ／5.4〜7.2秒 輪のまま、ほぼ止まる／7.2〜11.4秒 逆向きの三日月から丸へ'], ['光の数', '最大760個の像。半径は約3〜7cm（机の半径は約65cm）。明るさは4倍あまり、ふちのぼけは5倍の幅でばらつかせる。重なりすぎる物は、はじめに外す'], ['太陽と月', '像の半径0.84に対し、月の半径0.70。輪が見えるよう、本物より小さい月にした'], ['太陽の光', '左の奥から、高さ約60度。色 #ffe3b4、強さ11.5。影の中は青い空の光（0.23, 0.32, 0.48）'], ['風', '像が左右に最大約3cmゆれる。輪になる時は、ゆれを10分の1にする'], ['素材', '麻布 #efeae0 粗さ0.92、レモン #ffc400 粗さ0.42（切り口は、白いわたと9つの房）、鉢 #6f9a94 粗さ0.32＋透明な上塗り0.8'], ['カメラ', '画角24度。机を約45度見下ろす。スマホの幅では机に寄り、鉢・紅茶・レモンを全部、画面の中へ寄せて置く']],
  reduce:'いちばん細い輪がならぶ、6.2秒の1枚で止めます。',
  prompt:`three.js で、日食の木もれ日が白い机に落ちる場面を作ってください。1周14秒。カメラと物は動かさず、光の形だけが変わります。
・主役：白い麻布（#efeae0、粗さ0.92）をかけた、半径約65cm・高さ約65cmの丸い机。上に、青緑の浅い鉢（直径約25cm、#6f9a94、粗さ0.32、透明な上塗り0.8）に入ったレモン4個（長さ約10cm）、切ったレモン、白い器の紅茶（カップの直径 約10cm）。物は机に対して小さく、本物の大きさの割合にする。布のふちは15本のひだで垂らす。床は濃い灰色の石畳。
・光のしくみ（いちばん大事）：木は画面に出さない。「葉のすき間1つ＝太陽の像1つ」として、丸い光を約700個、別の1024×1024の画面へ足し算で描く。太陽から見た向きで、その画面を机・床・物すべてへ映写する（スポットの型紙と同じ）。像の半径は3〜7cm。明るさ（0.28〜1.28）と、ふちのぼけを1つずつ大きく変えて、水玉もように見せない。重なりすぎないように置く。
・像1つの形：半径0.84の円から、半径0.70の月の円を引いた形。月の中心は、全部の像で同じ位置を使う。だから何百個が同時に三日月になる。
・順番：0〜1.4秒は丸い光が風で左右に少しゆれる → 1.4〜5.4秒で月が横切って三日月が細くなる → 5.4〜7.2秒は輪。ほとんど止めて、風も静める → 7.2〜11.4秒で逆向きの三日月になり、丸へもどる。動きは、始めと終わりをゆっくりにする。
・光：太陽は左の奥、高さ60度、少し黄色い白（#ffe3b4）。影の中は青い空の光。輪の時は空の光だけを約4割に落とし、像の明るさは変えない。鉢・受け皿・レモンが布に触れる所は、布の色を最大9割ほど暗くし、日ざしと反対の右手前へ、布を7割ほど暗くするやわらかい落ち影も足す。
・カメラ：画角24度で、斜め上の約45度から見下ろす。机が画面の幅の大部分を占める。床は石畳だけで、空は見せない。
・スマホ：横幅600px未満では机に寄り、カップの取っ手まで、物を全部、画面の中に入れる。
・動きを減らす設定：輪がならんだ1枚で止める。「動かす」ボタンを押した時だけ動かす。`,
  code:`// 像1つの形（全部の像が、同じ月の位置 uMoon を使う）
float r   = length(v);                                  // v は像の中の位置（-1〜1）
float sun = smoothstep(.84 + b, .84 - b, r);            // b は、すき間の大きさで決まるぼけ
float cut = smoothstep(.70 - b, .70 + b, length(v - uMoon));
gl_FragColor = vec4(vec3(sun * cut * gain), 1.);        // 足し算で重ねる
// 机や床の側：太陽から見た座標で、その画面を読む
directLight.color *= texture2D(uSun, shadowCoord.xy).r;`,
});

/* ---------- 雲の影が丘を渡る ---------- 雲は画面に出さない。雲のすき間の形を1枚の絵にして、空から地面へ映写し、風の速さで流す */
items.push({ id:'hill', name:'雲の影が、丘を渡っていく', en:'Cloud Shadows Cross the Hills', h:480, wide:true, tags:['3D', '風景', '雲の影', '空気'],
  desc:'畑の続く丘を、雲の影がゆっくり渡ります。雲そのものは近くに見えません。影のふちが坂で曲がるので、<b>平らに見えた地面に、丘の高低がうかび上がります</b>。やがて雲のすき間が来て、暗かった白い家に日が当たり、並木が長い影を引きます。旅・農業・不動産の最初の画面や、地図の上で1か所ずつ注目させる見せ方に使えます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T } = S; lab(S, { ao:.35 }); S.exposure = 1.12; const say = caption(S, '#13212a');
    envOf(S, '#b9cbd8', '#5d6b45'); S.scene.environmentIntensity = .25;
    const W = 46, D = 58, Z0 = -39, hx = nar ? .5 : 2.3, hz = -1.2, R = rng(31);
    const H0 = (x, z) => 1.55 * noise(x * .085 + 3.1, z * .10 + 7.7) + .62 * noise(x * .19 + 1.7, z * .23 + 2.2) + .12 * noise(x * .5, z * .5 + 4) + 1.35 * sm(3, -22, z) + .5 * Math.sin(z * .52 + .9 + x * .07) * sm(8, 2, z) - .5 * sm(-6, -18, z) * Math.cos(z * .35);
    const top = H0(hx, hz), H = (x, z) => { const d = Math.hypot((x - hx) / 4.6, (z - hz) / 2.7); return lerp(top + 1.05, H0(x, z), sm(.18, 1.25, d)) ; };
    // 畑の地図：種の点にいちばん近い所を1枚の畑にする。r＝畑の番号、g＝さかいめまでの近さ、b＝道
    const N = 640, seeds = []; for (let j = 0; j < 11; j++) for (let i = 0; i < 9; i++) seeds.push([(i + .5 + (R() - .5) * .9) / 9 * W - W / 2, Z0 + (j + .5 + (R() - .5) * .9) / 11 * D, R()]); const px = new Uint8Array(N * N * 4), edge = (x, z) => { const wx = x + 1.1 * noise(x * .16, z * .16, 3), wz = z + 1.1 * noise(x * .16 + 9, z * .16, 5); let a = 1e9, b = 1e9, k = 0; for (let i = 0; i < seeds.length; i++){ const dx = wx - seeds[i][0], dz = (wz - seeds[i][1]) * 1.25, d = dx * dx + dz * dz; if (d < a){ b = a; a = d; k = i; } else if (d < b) b = d; } return [k, Math.sqrt(b) - Math.sqrt(a)]; }, road = (z) => hx - .9 + (z - hz) * .16 + 1.5 * Math.sin((z - hz) * .38) * sm(.3, 5, Math.abs(z - hz));
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const x = (i + .5) / N * W - W / 2, z = Z0 + (j + .5) / N * D, [k, e] = edge(x, z), o = (j * N + i) * 4; px[o] = Math.floor(seeds[k][2] * 254); px[o + 1] = Math.min(255, e * 160); px[o + 2] = clamp(1 - (Math.abs(x - road(z)) - .07) / .08) * 255; px[o + 3] = 255; }
    const mk = (f) => { const t = new T.DataTexture(px, N, N, T.RGBAFormat); t.minFilter = f; t.magFilter = f; t.needsUpdate = true; S.trash.push(t); return t; };
    // 雲のすき間の絵。左右がつながるので、流し続けても切れ目が出ない。家の上を通るすき間を1つ、必ず入れる
    const CN = 256, cl = new Uint8Array(CN * CN * 4), CW = 46, CD = 58, gx = .5, gz = (hz - Z0) / CD; for (let j = 0; j < CN; j++) for (let i = 0; i < CN; i++){ const u = i / CN, v = j / CN, a = u * TAU, q = fbm(Math.cos(a) * 1.05 + 5, Math.sin(a) * 1.05 + 2, v * 4.6, 5); let c = sm(-.10, .13, q + .035); const dx = (u - gx) * CW, dz = (v - gz) * CD, r = Math.hypot(dx / 4.3, dz / 2.6) + .28 * noise(u * 26, v * 26, 8), ring = Math.hypot(dx / 12, dz / 9); c = lerp(c * sm(.75, 1.15, ring), 1, 1 - sm(.62, 1.12, r)) * sm(.8, 1.25, Math.hypot((u - .725) * CW / 3.6, dz / 3.4)); cl.fill(clamp(c) * 255, (j * CN + i) * 4, (j * CN + i) * 4 + 4); }
    const ct = new T.DataTexture(cl, CN, CN, T.RGBAFormat); ct.wrapS = T.RepeatWrapping; ct.minFilter = ct.magFilter = T.LinearFilter; ct.needsUpdate = true; S.trash.push(ct);
    const U = { uFld:{ value:mk(T.NearestFilter) }, uFl2:{ value:mk(T.LinearFilter) }, uCl:{ value:ct }, uOff:{ value:0 }, uHz:{ value:new T.Color('#c3d3dc') } };
    const pars = `uniform sampler2D uFld, uFl2, uCl; uniform float uOff; uniform vec3 uHz; float sunIn(vec3 p){ vec2 q = vec2((p.x + p.y * .55) / ${CW.toFixed(1)} + .5 - ${(hx / CW).toFixed(4)} - ${(top * .55 / CW).toFixed(4)} - uOff, (p.z - ${Z0.toFixed(1)}) / ${CD.toFixed(1)}); return texture2D(uCl, q).r; }`;
    const haze = 'float hd = length(vWp - cameraPosition); float hf = 1. - exp(-pow(max(0., hd - 13.) * .024, 1.45)); outgoingLight = mix(outgoingLight, uHz * (.56 + .44 * sunIn(vWp)), hf * .92);';
    const base = { pars, u:U, cookie:'vec3(sunIn(vWp))', gate:'sunIn(vWp) < .01', end:haze };
    const g = new T.PlaneGeometry(1, 1, 180, 160); each(g, (x, y) => { const X = x * W, k = .5 - y, Z = Z0 + D * k; return [X, H(X, Z), Z]; });
    const land = S.add(g, S.lit({ color:'#ffffff', roughness:.96, sheen:.35, sheenRoughness:.7, sheenColor:'#dfe6a0' }, { ...base, col:`{ vec2 q = vec2(vWp.x / ${W.toFixed(1)} + .5, (vWp.z - ${Z0.toFixed(1)}) / ${D.toFixed(1)}); vec4 m = texture2D(uFld, q), l = texture2D(uFl2, q); float id = m.r * 255.; float a = h1(vec3(id, 1., 2.)), b = h1(vec3(id, 5., 3.)), an = h1(vec3(id, 9., 4.)) * 1.2 - .6;
        vec3 c = a < .22 ? vec3(.70, .44, .10) : a < .38 ? vec3(.74, .56, .20) : a < .62 ? vec3(.17, .29, .07) : a < .78 ? vec3(.29, .40, .11) : a < .90 ? vec3(.23, .14, .085) : vec3(.42, .36, .56); c *= .85 + .3 * b;
        vec2 r = mat2(cos(an), -sin(an), sin(an), cos(an)) * vWp.xz; float s = r.x * (a > .78 ? 9. : a > .38 ? 7.5 : 11.), fw = fwidth(s); float st = mix(.5, smoothstep(.2, .8, abs(fract(s) - .5) * 2.), clamp(1.2 - fw * 1.7, 0., 1.)); float sa = b < .35 ? .10 : a > .78 ? .42 : .24; c *= 1. - sa * .5 + sa * st; c *= .82 + .36 * vn(vWp * vec3(1.3, 0., 1.3)) ; c *= .9 + .2 * vn(vWp * vec3(7., 0., 7.)); float ed = l.g * 255. / 160.; c = mix(vec3(.10, .16, .045), c, smoothstep(.05, .17, ed)); c = mix(c, vec3(.74, .66, .52), smoothstep(.35, .7, l.b)); diffuseColor.rgb = c; }` })); land.receiveShadow = true;
    // 木：さかいめに並べる
    const leaf = (c) => S.lit({ color:c, roughness:.9, sheen:.6, sheenColor:'#cfe07a', sheenRoughness:.5 }, { ...base, col:'{ float fr = abs(dot(normalize(vNormal), normalize(vViewPosition))), lf = vn(vWp * 30.); if (fr < .62 * lf) discard; diffuseColor.rgb *= .42 + .55 * vn(vWp * 7.) + .62 * lf; diffuseColor.rgb += vec3(.05, .06, 0.) * smoothstep(.6, .9, vn(vWp * 17.)); }', bump:'return vn(p * 16.);', amp:.026, eps:.012 }), blob = (sx, sy, n) => { const q = new T.SphereGeometry(1, sx > .9 ? 10 : 12, sx > .9 ? 7 : 16); each(q, (x, y, z) => { const k = 1 + .34 * noise(x * 1.7 + n, y * 1.7, z * 1.7) + .16 * noise(x * 3.9 + n, y * 3.9, z * 3.9), w = sx > .9 ? 1 : Math.pow(clamp(1 - y * y), .12) * (1 - .35 * sm(-.2, 1, y)); return [x * k * sx * w, (y * (sx > .9 ? k : 1) + .92) * sy, z * k * sx * w]; }); const a = q.attributes.normal, W1 = sx > .9 ? 11 : 13; for (let i = 0; i < a.count; i += W1){ const j = i + W1 - 1, u = [a.getX(i) + a.getX(j), a.getY(i) + a.getY(j), a.getZ(i) + a.getZ(j)], l = Math.hypot(...u) || 1; a.setXYZ(i, u[0] / l, u[1] / l, u[2] / l); a.setXYZ(j, u[0] / l, u[1] / l, u[2] / l); } return q; };
    const put = (geo, mat, L) => { const m = new T.InstancedMesh(geo, mat, L.length), M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); L.forEach(([x, z, s], i) => { M.compose(new T.Vector3(x, H(x, z) - .03, z), Q.setFromAxisAngle(up, i * 2.4), new T.Vector3(s, s * (.85 + .3 * ((i * 7) % 10) / 10), s)); m.setMatrixAt(i, M); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.scene.add(m); return m; };
    const A = [], B = [], free = (x, z) => Math.hypot(x - hx, (z - hz) * 1.2) > 2.1 && Math.abs(x - road(z)) > .3; for (let n = 0; n < 26000 && A.length < 820; n++){ const x = (R() - .5) * W, z = Z0 + 4 + R() * (D - 8); if (z > (nar ? 3.5 : 11) && Math.abs(x - .5) < 7 || z > 11 || !free(x, z)) continue; const [k, e] = edge(x, z), hedge = seeds[k][2]; if (e < .07 && hedge > .25 || (noise(x * .22, z * .22, 6) > .42)) A.push([x, z, (z < -12 ? .20 : .13) + R() * R() * .30]); }
    for (let i = 0; i < 9; i++) B.push([hx + 1.15 + i * .36, hz - .55 + i * .05 + (R() - .5) * .1, .20 + R() * .035]); for (let i = 0; i < 12; i++){ const z = 5.2 - i * .75; if (Math.abs(z - hz) > 1.7) B.push([road(z) + .42, z, .15 + R() * .05]); }
    put(blob(1, 1, 2), leaf('#38521f'), A); put(blob(.62, 3.3, 5), leaf('#5c7a30'), B); put(blob(1, .92, 8), leaf('#44601f'), [[hx - 1.35, hz - .25, .50], [hx - 1.9, hz + .1, .30]]);
    { const tk = S.add(new T.CylinderGeometry(.045, .075, .5, 10), S.lit({ color:'#4b3a2a', roughness:.9 }, base)); tk.position.set(hx - 1.35, H(hx - 1.35, hz - .25) + .12, hz - .20); }
    // 家と納屋
    const hs = S.group(); hs.position.set(hx, H(hx, hz) - .02, hz); hs.rotation.y = -.42; hs.scale.setScalar(1.25); const wh = S.lit({ color:'#f4efe4', roughness:.8 }, base), rf = S.lit({ color:'#b3432c', roughness:.7 }, { ...base, col:'diffuseColor.rgb *= .8 + .4 * step(.5, fract(vOp.y * 22.));' }), dk = S.lit({ color:'#2d3436', roughness:.4 }, base);
    const barn = (w, h, d, r, x, z, m) => { const s = new T.Shape([[-d / 2, 0], [d / 2, 0], [d / 2, h], [0, h + r], [-d / 2, h]].map(p => new T.Vector2(...p))), b = S.add(new T.ExtrudeGeometry(s, { depth:w, bevelEnabled:false }), m, hs); b.rotation.y = PI / 2; b.position.set(x - w / 2, 0, z); const L = Math.hypot(d / 2, r) + .05; for (const k of [-1, 1]){ const q = S.add(new T.BoxGeometry(w + .10, .025, L), rf, hs); q.position.set(x, h + r / 2 + .012, z + k * d / 4); q.rotation.x = k * Math.atan2(r, d / 2); q.position.y += .004; q.position.z += k * .012; } };
    barn(.86, .34, .50, .27, 0, 0, wh); barn(.40, .24, .36, .19, .70, .06, wh); S.box3(.07, .22, .07, wh, .005, hs).position.set(-.22, .66, -.05); for (const x of [-.27, -.02, .24]) S.box3(.075, .11, .012, dk, 0, hs).position.set(x, .19, .253); S.box3(.012, .12, .09, dk, 0, hs).position.set(-.432, .20, 0);
    // 太陽：左の奥、低め
    const Sx = -.62, Sy = .37, Sz = .36; Object.assign(S.sun.shadow.camera, { left:-17, right:17, top:17, bottom:-17, near:2, far:62 }); S.sun.shadow.camera.updateProjectionMatrix(); S.sun.position.set(Sx * 38, Sy * 38, -4 + Sz * 38); S.sun.target.position.set(0, 0, -4); S.sun.color.set('#ffdfa6'); S.sun.intensity = 12.5; S.sun.shadow.normalBias = .05; S.lx.uPen.value.set(.05, .006, .0016, 1);
    // 空
    const sk = new T.Mesh(new T.PlaneGeometry(150, 40), new T.ShaderMaterial({ depthWrite:false, uniforms:{ uTm:U.uOff }, vertexShader:'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:'varying vec2 v; uniform float uTm;' + NOISE + 'void main(){ float y = (v.y - .5) * 40.; vec3 c = mix(vec3(.80, .83, .82), vec3(.63, .73, .80), smoothstep(-1., 9., y)); float a = (v.x - uTm * .32) * 6.2832; float q = fb(vec3(v.x * 22. - uTm * 6., y * .75, 3.)); c = mix(c, vec3(.97, .955, .92), smoothstep(.40, .62, q) * .75); c = mix(c, vec3(.70, .755, .79), smoothstep(.55, .72, fb(vec3(v.x * 22. - uTm * 6., y * .75 + .5, 3.))) * .5); gl_FragColor = vec4(c, 1.); }' })); sk.position.set(0, 4, -60); sk.userData.noBake = true; S.scene.add(sk);
    bakeSky(S, { n:48, R:14, at:[0, 0, -3], nb:.12, col:(d) => { const k = .7 + .5 * d[1]; return [.80 * k, .95 * k, 1.12 * k]; } }); S.lx.uSkyCol.value.setRGB(.155, .205, .285); S.lx.uFill.value.setRGB(.02, .025, .01); S.sun.shadow.autoUpdate = false; S.sun.shadow.needsUpdate = true;
    finish(S, { vig:'rgba(14,26,34,.40)', grain:.028 });
    const at = (u, v) => { const i = mod(Math.floor(u * CN), CN), j = clamp(Math.floor(v * CN), 0, CN - 1); return cl[(j * CN + i) * 4] / 255; }; const LOOP = 20, T1 = 6.2;
    S.frame = (dt, t0) => { const t = t0 % LOOP; const off = mod((t0 - T1) / LOOP, 1); U.uOff.value = off; const k = at(.515 - off, gz); say(k > .6 ? '雲のすき間が来た。白い家に、日が当たる' : k > .2 ? '影のふちが、丘の形にそって曲がる' : t < T1 ? '家は、まだ雲の影の中。日なたが近づいてくる' : '日なたは丘をこえ、また影になる'); };
  }, { orbit:false, cam:nar ? [-.6, 4.7, 11.5] : [0, 5.0, 14.2], target:nar ? [.45, 1.55, -2] : [.3, 1.35, -3], fov:nar ? 30 : 23, fit:nar ? .72 : 1.9, env:.25, still:6.2, bg:'#c9d6da', cls:'mx-d-light-hill', label:'畑のもようが続く丘。雲の影がゆっくり渡り、すき間の日なたが白い家だけを照らして通りすぎる' }); },
  recipe:[['時間', '1周20秒。雲の模様が右へ1まわりして、切れ目なくつながる。6.2秒に、すき間が家の真上へ来る'], ['雲の影', '左右のつながる256×256の絵を1枚作り、空から地面へ映写する。ふちは、約0.2の幅でぼかす'], ['太陽', '左の手前から、高さ約27度。色 #ffdfa6、強さ12.5。木の影が、高さの約2倍の長さにのびる。影の中は青い空の光（0.155, 0.205, 0.285）だけ'], ['地形', '幅460m・奥行き580mに見立てた、なめらかな丘。畑は99枚で、6種類の色'], ['空気', '130mより遠くから、#c3d3dc のもやが少しずつ混ざる。日なたのもやは明るい'], ['家と木', '白い壁 #f4efe4、赤い屋根 #b3432c。木は最大820本を、畑のさかいめに置く'], ['カメラ', '高さ約50mに見立て、画角23度。動かさない。スマホの幅では家に寄る']],
  reduce:'すき間の日なたが白い家に来た、6.2秒の1枚で止めます。',
  prompt:`three.js で、雲の影が丘の畑をゆっくり渡っていく風景を作ってください。1周20秒。カメラは動かさず、動くのは光と影だけです。
・風景：ゆるやかな丘が奥へ4〜5重に重なる。畑は約100枚の、形のちがう区画に分け、小麦の金・黄土・濃い緑・黄緑・土の茶・うす紫の6色。畑ごとに向きのちがう細いうねを付け、遠くではうねを消す。さかいめは濃い緑の生けがき。白っぽい細い道を1本、曲げながら通す。
・主役：右寄りの丘の上に、赤い屋根（#b3432c）の白い家（#f4efe4）と小さな納屋。横に大きな木1本と、細長い並木9本。ほかの木は、さかいめに大小をまぜて約800本（同じ形をまとめて描く）。
・雲の影（いちばん大事）：雲は作らない。左右がつながる「雲のすき間」の白黒の絵を1枚作り、太陽の向きで地面・木・家へ映写する。その絵を、20秒で1まわりするよう右へ流す。家の上を通るすき間を1つ、必ず入れ、そのまわりは大きな雲にする。すき間は6.2秒に家へ来る。
・光：太陽は左の手前、高さ27度、あたたかい白（#ffdfa6）で強く。家の白い壁に、正面から日が当たる向きにする。影の中は、弱い青い空の光だけにして、明るさの差を大きくする。木と家は、日なたの時だけ、高さの2倍ほどの長い影を右の奥へ落とす。
・空気：遠いほど、うすい青灰（#c3d3dc）のもやを混ぜる。もやも、日なたでは明るく、雲の下では暗くする。
・カメラ：地面より少し高い所から見下ろし、画角は23度と狭くする（丘が重なって見える）。空は上の2割だけ。
・スマホ：家に寄り、家を画面の幅の半分にする。
・動きを減らす設定：家に日が当たった1枚で止める。`,
  code:`// 雲のすき間の絵 uCloud を、太陽の向きで地面へ映写する
float sunIn(vec3 p){
  vec2 q = (p.xz - sunDir.xz * p.y / sunDir.y) / cloudSize;  // 高い所ほど、ずれて当たる → 影が坂で曲がる
  q.x -= time / 20.0;                                        // 20秒で1まわり
  return texture2D(uCloud, q).r;
}
directLight.color *= sunIn(worldPos);                        // 直接の光だけに掛ける。空の光はそのまま`,
});

/* ---------- 影だけが鶴になる ---------- 影絵の輪郭を切り分け、1枚ずつ「灯りへ向かう線」にそって手前へ出す。灯りがその1点に来た時だけ、影がつながる */
items.push({ id:'crane', name:'ばらばらの銅板：灯りが1点に来ると、影が鶴になる', en:'Shards Cast a Crane', h:480, wide:true, tags:['3D', '影絵', '銅', '展示'],
  desc:'糸でつるした銅の板は、ばらばらの切れはしです。灯りがずれている間は、壁の影もばらばらで、何の形か分かりません。ところが電球が動いて<b>ある1点に来た時だけ</b>、影がいっせいにつながって、飛ぶ鶴になります。5秒ほど静かに見せたあと、電球が離れると、鶴はまた切れはしにほどけます。押したまま動かすと、自分で電球を動かして、ぴったりの1点を探せます。ばらばらの話がそろって1つの考えになる、という場面の導入に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T } = S; lab(S, { ao:.5 }); S.exposure = 1.05; const say = caption(S, '#22302c');
    envOf(S, '#8fa39c', '#3d4642', [[[-4, 1, 3], [3, 5], '#ffd2a0', 5], [[4, 4, 2], [5, 3], '#dfe8e6', 1.6], [[0, -3, 3], [8, 2], '#2a2f2d', 1]]); S.scene.environmentIntensity = .75;
    const C = nar ? [-.04, 3.02] : [2.28, 1.30], K = nar ? .60 : .82, L0 = new T.Vector3(...(nar ? [.70, .80, 2.9] : [-2.2, 2.26, 2.9]));
    // 灯り
    const lamp = new T.SpotLight('#ffcf98', 82, 0, 1.1, .35, 1.7); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.camera.near = .35; lamp.shadow.camera.far = 9; lamp.shadow.bias = 0; lamp.shadow.normalBias = 0; S.scene.add(lamp, lamp.target); lamp.target.position.set(nar ? .1 : -.5, nar ? 1.5 : 1.6, 0);
    const bulb = S.group(); bulb.userData.noBake = true; { const g = S.add(lathe(T, [[0, -.075], [.03, -.07], [.058, -.04], [.066, 0], [.052, .045], [.03, .08], [.027, .1], [0, .1]], 32), new T.MeshBasicMaterial({ color:'#fff1d6', toneMapped:false }), bulb), k = S.add(lathe(T, [[0, .165], [.02, .165], [.032, .15], [.034, .09], [.03, .085], [0, .085]], 24, 4), S.mat('#a8763e', .35, 1), bulb), c = S.add(new T.CylinderGeometry(.006, .006, 6, 6), S.mat('#22201e', .7), bulb); c.position.y = 3.15; for (const m of [g, k, c]) m.castShadow = m.receiveShadow = false; if (nar) bulb.rotation.z = PI; }
    // 壁と床
    const wall = S.add(new T.PlaneGeometry(16, 8), S.lit({ color:'#b9cbc3', roughness:.95 }, { col:'diffuseColor.rgb *= .93 + .10 * vn(vWp * .9) + .05 * vn(vWp * 4.);', bump:'return vn(p * vec3(3.4, 5.6, 1.)) * .7 + vn(p * vec3(15., 24., 1.)) * .22;', amp:.02, eps:.01 })); wall.position.set(0, 4, 0);
    const fl = S.add(new T.PlaneGeometry(16, 9), S.lit({ color:'#7d857f', roughness:.5, clearcoat:.2, clearcoatRoughness:.4 }, { col:'diffuseColor.rgb *= .82 + .32 * fb(vWp * vec3(1.6, 1., 1.6));', rough:'roughnessFactor = .42 + .2 * vn(vWp * 3.);' })); fl.rotation.x = -PI / 2; fl.position.set(0, 0, 4.5);
    { const b = S.add(new T.BoxGeometry(16, .07, .012), S.lit({ color:'#4f5c56', roughness:.6 })); b.position.set(0, .035, .006); }
    // 鶴の輪郭（1 = およそ1m）。後ろの2つの数は、板のかたむき。胴・首・脚も2つに切って、長い形を残さない
    const cr = (pts, n = 7, closed = true) => new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], 0)), closed, 'centripetal').getPoints(pts.length * n).slice(0, closed ? -1 : undefined).map(v => [v.x, v.y]);
    const half = (p, x0, side) => { const o = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], ia = (a[0] - x0) * side >= 0, ib = (b[0] - x0) * side >= 0; if (ia) o.push(a); if (ia !== ib){ const s = (x0 - a[0]) / (b[0] - a[0]); o.push([x0, lerp(a[1], b[1], s)]); } }); return o; }, two = (p, x, g) => [[half(p, x + .05, -1), g, -.3], [half(p, x - .05, 1), -g, .35]];
    const parts = [
      ...two(cr([[-.66, -.04], [-.4, .08], [-.05, .17], [.26, .15], [.42, .06], [.36, -.06], [.1, -.17], [-.25, -.15], [-.5, -.09]]), -.06, .5),
      ...two(cr([[.24, .14], [.5, .13], [.78, .2], [1.02, .335], [1.2, .40], [1.24, .335], [1.06, .245], [.82, .10], [.54, .0], [.3, -.03]]), .74, .6),
      [cr([[1.13, .37], [1.2, .435], [1.3, .44], [1.4, .398], [1.62, .356], [1.83, .310], [1.81, .280], [1.6, .294], [1.38, .32], [1.25, .305], [1.15, .32]]), .5, .3],
      ...two(cr([[-.5, .02], [-.85, -.02], [-1.25, -.095], [-1.62, -.18], [-1.67, -.232], [-1.25, -.172], [-.85, -.10], [-.5, -.085]]), -1.08, .4),
      ...two(cr([[-.62, -.0], [-1.0, -.09], [-1.4, -.212], [-1.74, -.32], [-1.77, -.374], [-1.4, -.284], [-1.0, -.155], [-.62, -.09]]), -1.2, -.4),
      [cr([[-.42, .06], [-.66, .10], [-.9, .04], [-1.04, -.02], [-.86, -.05], [-.62, -.09], [-.42, -.09]]), .5, -.2],
    ];
    const bz = (p, s) => { const u = 1 - s; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * s * p[1][k] + 3 * u * s * s * p[2][k] + s * s * s * p[3][k]); };
    const mid = (p) => p.reduce((a, b) => a + b[1], 0) / p.length, wing = (lead, trail, cuts, fing, tw) => { cuts.forEach(([a, b], i) => { const e = [], f = []; for (let j = 0; j <= 14; j++){ const s = lerp(a, b, j / 14), l = bz(lead, s), t = bz(trail, s), q = (j / 14 * 3) % 1, sc = .05 * Math.sin(q * PI); e.push(l); f.push([t[0] + (t[0] - l[0]) * sc, t[1] + (t[1] - l[1]) * sc]); } const p = [...e, ...f.reverse()]; parts.push([p, i % 2 ? -.35 : .4, (i % 2 ? -.45 : .5)]); });
      const s = cuts[cuts.length - 1][1] - .03, l = bz(lead, s), t = bz(trail, s), n = fing.length; fing.forEach((tip, i) => { const q = i / (n - .4), b0 = [lerp(l[0], t[0], q), lerp(l[1], t[1], q)], b1 = [lerp(l[0], t[0], q + .82 / n), lerp(l[1], t[1], q + .82 / n)], d = [tip[0] - b0[0], tip[1] - b0[1]], w = [(b1[0] - b0[0]), (b1[1] - b0[1])]; const at = (a, c) => [b0[0] + d[0] * a + w[0] * c + (tw > 0 ? 1 : 1) * d[1] * .05 * Math.sin(a * PI), b0[1] + d[1] * a + w[1] * c - d[0] * .05 * Math.sin(a * PI)]; const p = cr([at(-.12, 0), at(.4, -.12), at(.8, .06), at(.97, .22), at(1, .42), at(.8, .8), at(.4, .98), at(-.12, .95)], 5); parts.push([p, i % 2 ? .5 : -.4, (i % 3 - 1) * .7]); }); };
    wing([[.06, .06], [-.02, .62], [-.30, 1.02], [-.86, 1.44]], [[-.52, .02], [-.86, .42], [-1.12, .66], [-1.34, .98]], [[0, .40], [.27, .68], [.56, .85]], [[-1.12, 1.86], [-1.36, 1.72], [-1.55, 1.52], [-1.68, 1.28], [-1.72, 1.04]], 1);
    wing([[.34, .08], [.62, .58], [.74, .92], [.98, 1.30]], [[-.02, .12], [.12, .58], [.18, .92], [.40, 1.22]], [[0, .44], [.30, .74], [.61, .87]], [[1.30, 1.62], [1.12, 1.72], [.92, 1.76], [.72, 1.72]], -1);
    // 板ごとの q ＝ 灯りを1動かした時に影が動く量（壁の近くで小さく、灯りの近くで大きい）。となりどうしを大きく変えるほど、ずれた時にばらばらになる
    const Q = [1.25, .8, 1.9, 1.05, nar ? .5 : .75, 1.7, .8, .9, 2.0, .7, /* 奥の羽 */ .9, 1.9, 1.2, 2.1, 1.0, 1.8, .8, 1.5, /* 手前の羽 */ 1.5, .8, 2.0, 1.1, 2.1, .9, 1.7];
    // 1枚ずつ、灯りの方へ写しもどす。q が場所の一次式なら、点はちょうど1つの平らな板にのる
    const cop = S.lit({ color:'#d07a45', metalness:1, roughness:.34 }, { bump:'return vn(p * 34.) * .7 + vn(p * 90.) * .12;', amp:.012, eps:.004, col:'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .52, .45), smoothstep(.62, .82, fb(vWp * 5. + 3.)) * .35);', rough:'roughnessFactor = .30 + .25 * vn(vWp * 12.);' });
    const R = rng(9), th = []; parts.forEach(([poly, gy, gx], pi) => { const q0 = Q[pi], mx = poly.reduce((a, b) => a + b[0], 0) / poly.length, my = mid(poly), on = (x, y) => { const q = Math.max(.06, q0 + gy * (y - my) + gx * (x - mx)); return new T.Vector3(C[0] + x * K, C[1] + y * K, 0).lerp(L0, q / (1 + q)); }, out = poly.map(p => on(...p)), o0 = on(mx, my), n = on(mx + .05, my).sub(o0).cross(on(mx, my + .05).sub(o0)).normalize(); if (n.z < 0) n.negate();
      const tri = T.ShapeUtils.triangulateShape(poly.map(p => new T.Vector2(...p)), []), P = [], h = .010, a = out.map(p => p.clone().addScaledVector(n, h)), b = out.map(p => p.clone().addScaledVector(n, -h)), push = (...v) => v.forEach(q => P.push(q.x, q.y, q.z)); const ccw = T.ShapeUtils.area(poly.map(p => new T.Vector2(...p))) > 0;
      for (const [i, j, m] of tri){ ccw ? push(a[i], a[j], a[m], b[i], b[m], b[j]) : push(a[i], a[m], a[j], b[i], b[j], b[m]); } for (let i = 0; i < a.length; i++){ const j = (i + 1) % a.length; ccw ? push(a[i], b[i], b[j], a[i], b[j], a[j]) : push(a[i], b[j], b[i], a[i], a[j], b[j]); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); S.add(g, cop); const top = out.reduce((p, q) => q.y > p.y ? q : p); th.push({ p:[[top.x, top.y - .01, top.z], [top.x, top.y + 3, top.z], [top.x, 8, top.z]], r:nar ? [.0017, .0017, .0017] : [.0024, .0024, .0024] }); });
    { const t = S.add(tubes(T, th, 5), S.lit({ color:nar ? '#9aa69f' : '#6e7a74', roughness:.6 })); t.castShadow = false; }
    bakeSky(S, { n:64, R:5, at:[0, 1.8, 1.2], col:(d) => { const k = .55 + .7 * Math.max(0, d[2]); return [.92 * k, 1.0 * k, 1.02 * k]; } });
    S.lx.uSkyCol.value.setRGB(.215, .245, .25); S.lx.uNF.value.set(.35, 9); S.lx.uFill.value.setRGB(.012, .012, .010); const glow = document.createElement('canvas'); glow.width = glow.height = 256; { const g = glow.getContext('2d'), q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,238,205,.95)'); q.addColorStop(.14, 'rgba(255,222,170,.5)'); q.addColorStop(.4, 'rgba(255,196,130,.14)'); q.addColorStop(1, 'rgba(255,180,110,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }
    const v = new T.Vector3(); finish(S, { vig:'rgba(8,22,20,.40)', x:.55, after:(c, W, H) => { v.copy(bulb.position).project(S.cam); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, z = H * .62; c.globalCompositeOperation = 'screen'; c.drawImage(glow, x - z / 2, y - z / 2, z, z); c.globalCompositeOperation = 'source-over'; } });
    // 灯りの道すじ：ぴったりの1点からのずれ
    const P0 = nar ? [-.50, .75, .1] : [1.30, .38, .1], P1 = nar ? [-.10, .85, .25] : [1.15, -.45, -.3], off = (t) => track([[0, P0], [3.0, [0, 0, 0], ease.inOutSine], [8, [0, 0, 0]], [11, P1, ease.inOutSine], [14, P0, ease.inOutSine]], t);
    let dir = 0; const was = new T.Vector3(...P0), cur = new T.Vector3(...P0), want = new T.Vector3(); let hand = 0;
    S.sim = (dt, t0) => { const t = t0 % 14, o = off(t); if (S.ptr.down && S.ptr.over){ hand = 1; want.set(S.ptr.x * (nar ? .9 : .7), S.ptr.y * .9, 0); } else { hand = Math.max(0, hand - dt * .5); want.set(...o); } if (hand > 0) cur.lerp(want, 1 - Math.exp(-5 * dt)); else cur.set(...o); };
    S.frame = () => { lamp.position.copy(L0).add(cur); bulb.position.copy(lamp.position); const l = lamp.shadow.camera; S.lx.uPen.value.set(.02 / (2 * Math.tan(lamp.angle)), .012, .02, 3); const d = cur.length(); { was.subVectors(cur, was); const m = was.length(); if (m > 1e-5) dir = was.dot(cur) / (m * Math.max(d, 1e-5)); was.copy(cur); } /* dir：-1 ＝ まっすぐ1点へ向かう、1 ＝ まっすぐ離れる */ say(d < .06 ? '灯りが、ぴったりの1点に来た。影が鶴になる' : d < .75 && hand > 0 ? '灯りが1点に近い。影は、もう少しで鶴' : d < .75 && dir < -.85 ? '灯りが1点に近づくと、影がつながっていく' : d < .75 && dir > .9 ? '灯りが離れると、影がほどけていく' : '灯りが1点からずれている間は、影もばらばら'); };
  }, { orbit:false, sun:false, cam:nar ? [-.35, 1.75, 8.6] : [.15, .95, 9.5], target:nar ? [.05, 2.02, 0] : [.12, 1.80, 0], fov:nar ? 31 : 24.4, fit:nar ? .72 : 1.9, env:.6, still:4, bg:'#a9bbb3', cls:'mx-d-light-crane', label:'糸でつるした銅の板。灯りが動いて1点に来ると、ばらばらだった影がつながり、壁に飛ぶ鶴があらわれる' }); },
  recipe:[['時間', '1周14秒。0〜3秒 灯りが1点へ近づく／8秒まで、鶴のまま止まる／11秒 灯りが離れて、影がほどける／14秒 ばらばらのまま、はじめの場所へ'], ['ばらばらの作り方', '灯りを1動かした時、影は板ごとに0.7〜2.1動く（スマホの幅では0.5〜2.1）。となりの板とこの数を大きく変えるので、灯りがずれると、別々の方へ散る'], ['灯りのずれ', 'はじめは、ぴったりの1点から右へ1.3m・上へ0.38m。終わりは右へ1.15m・下へ0.45m。スマホの幅では、はじめが上へ0.75m・左へ0.5m、終わりが上へ0.85m'], ['板', '25枚。壁から灯りまでの道のりの約41〜68%の所に置く。胴・首・脚も2つずつに切る'], ['灯り', '半径2cmほどの電球1つ。色 #ffcf98。壁の影は、板が灯りに近いほどぼける'], ['素材', '銅 #d07a45、金属らしさ1、粗さ0.30〜0.55、つち目のでこぼこと、ごく薄い緑さび'], ['壁', 'うすい青緑のしっくい #b9cbc3 粗さ0.95。影の中は、緑がかった暗さが残る'], ['カメラ', '低い所（高さ0.95m）から少し見上げ、画角24.4度で動かさない。スマホの幅では、影・板・灯りを上から下へ並べ、電球は下からのびる細い棒の先に付ける']],
  reduce:'影が鶴になった、4秒の1枚で止めます。ボタンを押すと、灯りが動きます。',
  prompt:`three.js で「ばらばらの銅板が、灯りが1点に来た時だけ、壁に鶴の影を作る」展示室の場面を作ってください。1周14秒。動くのは電球だけです。鶴は羽ばたかせず、つながった姿を静かに見せます。
・影絵を先に作る：飛ぶ鶴の輪郭（横幅 約3m、両方の羽を上げた姿）を、25枚の形に分ける。胴・首・脚2本は2つずつに切り、頭・尾・羽の区切り・羽先の指のような羽を1枚ずつにする。となりとは少し重ねる。
・板の置き方（いちばん大事）：灯りの「ぴったりの1点」L を決める。輪郭の点 P（壁の上）を、P から L へ向かう線にそって手前へ動かす。灯りを1動かした時に影が動く量を q とすると、動かす割合は q÷(1+q)。q は板ごとに0.7〜2.1の間で変え、となりどうしは0.4以上、差をつける（例：胴1.25と0.8、首1.9と1.05）。q がそろっていると、灯りがずれても鳥の形のまま動いてしまうので、必ずばらつかせる。板の中では q を場所の一次式にすると、板はちょうど平らになる。厚みは2cmほど。
・素材：つち目のある銅（#d07a45、金属らしさ1、粗さ0.30〜0.55、ところどころ薄い緑さび）。上から細い糸でつるす。
・灯り：糸の先の小さな電球1つ（#ffcf98、半径2cmの大きさで影をぼかす）。電球も画面に見せ、まわりをやわらかく光らせる。
・壁と床：うすい青緑のしっくい（#b9cbc3、粗さ0.95、浅いこてむら）。まわりの光は弱い青緑で、影をまっ黒にしない。
・配置：左上に電球（壁から2.9m手前・高さ2.26m）、中央に銅板、右の壁に鶴の影。影の胴が、銅板のうしろに隠れない位置にする。カメラは高さ0.95mから少し見上げ、画角24.4度。電球は、どの時刻も画面の中に入れる。
・動き：0秒、電球は1点から右へ1.3m・上へ0.38mの所。影は散らばり、何の形か分からない → 3秒でまっすぐ1点へ来て、影がいっせいに集まり鶴になる → 8秒まで、何も動かさずに見せる → 11秒、右へ1.15m・下へ0.45m離れて、影がほどける → 14秒、ばらばらのまま、はじめの場所へもどる。
・押したまま動かすと、電球が指に付いてくる。
・スマホ：上に影、中ほどに銅板、下に電球と、縦に並べる。電球は、下からのびる細い棒の先に付ける（コードが影を横切らない）。灯りのずれは上へ0.75m・左へ0.5mと、縦を大きくする。頭は q を0.5にして、画面の外へ出さない。
・動きを減らす設定：鶴になった1枚で止める。`,
  code:`// 影の輪郭の点 P を、灯り L へ向かう線にそって手前へ出し、傾いた板の上に置く
// q：灯りを 1 動かした時に、影が動く量。板ごとに .7〜2.1 でばらつかせる
const q = P => plate.q + plate.gy * (P.y - plate.y) + plate.gx * (P.x - plate.x);   // 一次式なら、板は平ら
const k = q(P) / (1 + q(P));                    // 壁から灯りまでの、どこに置くか
const onPlate = P.clone().lerp(L, k);            // L から見ると、必ず P に重なる
// 灯りが L から d ずれると、影は -d * q ずれる → q が板ごとに違うので、別々の方へ散る`,
});

/* ---------- ろうそくが短くなると ---------- 光が低くなるほど、壁の影は高くなる。積み木の村が、壁の上で大きな街になる */
items.push({ id:'candle', name:'ろうそくが短くなると、積み木の村が大きな街になる', en:'A Candle Raises a City', h:480, wide:true, tags:['3D', 'ろうそく', '影', '積み木'],
  desc:'積み木の村の前で、1本のろうそくが燃えて短くなります。<b>灯りが低くなるほど、壁の影は高くなる</b>ので、さっきまで無かった街が、村のうしろに大きく立ち上がります。くり抜いた窓は、影の中では灯りのともった窓に見えます。燃えつきると、街も一度に消えます。物語の始まり、記念日や冬の行事のページ、「小さな物が大きくなる」話に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T } = S; lab(S, { ao:.4 }); S.exposure = 1.15; const say = caption(S, '#ffe9cf');
    envOf(S, '#1b2130', '#0b0908', [[[2, 3, 4], [3, 3], '#5a78a8', .5]]); S.scene.environmentIntensity = .35;
    const CX = nar ? 0 : -.16, CZ = 1.0, A = 1.24, PEN = .45, U = { uFp:{ value:new T.Vector3(CX, .6, CZ) }, uFd:{ value:new T.Vector3(0, 0, -1) }, uFc:{ value:new T.Color() }, uTop:{ value:.6 }, uOn:{ value:1 } };
    // 手前の半分は、影のない同じ明るさの光を式で足す（奥の半分＝影を落とす光と、境目なくつなぐ）
    const pars = `uniform vec3 uFp, uFd, uFc; uniform float uTop, uOn; vec3 near(vec3 p, vec3 n){ vec3 d = uFp - p; float r = length(d); d /= r; float m = 1. - smoothstep(${Math.cos(A).toFixed(4)}, ${Math.cos(A * (1 - PEN)).toFixed(4)}, dot(-d, uFd)); return uFc * max(0., dot(n, d)) * m * pow(max(r, .05), -1.7) * .31831; }`;
    const sky = 'lxS * uSkyCol + uFill * uOn * lxS + near(vWp, normalize(vWn)) * min(vec3(1.), lxS * 1.6)', base = { pars, u:U, sky };
    const L = new T.SpotLight('#ffb27a', 1, 0, A, PEN, 1.7); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.camera.near = .06; L.shadow.camera.far = 3.4; L.shadow.normalBias = 0; L.shadow.bias = 0; S.scene.add(L, L.target);
    const wall = S.add(new T.PlaneGeometry(9, 5), S.lit({ color:'#94705a', roughness:.93 }, { ...base, col:'diffuseColor.rgb *= .84 + .24 * vn(vWp * 1.7) + .10 * vn(vWp * 7.);', bump:'return vn(p * vec3(8., 11., 1.)) * .7 + vn(p * vec3(31., 41., 1.)) * .22;', amp:.007, eps:.005 })); wall.position.set(0, 1.6, 0);
    const tb = S.add(new S.G.RBox(7, .09, 1.72, 4, .018), S.lit({ color:'#83553a', roughness:.42, clearcoat:.35, clearcoatRoughness:.35 }, { ...base, col:`{ float k = floor(vWp.z / .43), r = h1(vec3(k, 2., 7.)); float g = vn(vec3(vWp.x * 1.6 + r * 9., vWp.z * 30. + 2.2 * vn(vec3(vWp.x * 1.3, vWp.z * 3., r * 5.)), r * 7.)) * .6 + vn(vec3(vWp.x * 4., vWp.z * 95., r)) * .4; diffuseColor.rgb *= (.8 + .3 * r) * (.62 + .72 * g) * mix(.35, 1., smoothstep(.494, .485, abs(fract(vWp.z / .43) - .5))); }`, rough:'roughnessFactor = .34 + .26 * vn(vec3(vWp.x * 3., 1., vWp.z * 40.));' })); tb.position.set(0, -.045, .87);
    // 積み木：前から見た形をくり抜いて、厚みを付ける。窓は奥まで抜けているので、影の中で灯りになる
    const wood = (c) => S.lit({ color:c, roughness:.62, clearcoat:.12, clearcoatRoughness:.5 }, { ...base, col:'{ float g = vn(vec3(vOp.x * 60. + 1.6 * vn(vOp * 9.), vOp.y * 5., vOp.z * 60.)); diffuseColor.rgb *= .72 + .46 * g; }' }), W = { a:wood('#d9a66c'), b:wood('#c48a55'), c:wood('#e4bf8a'), r:wood('#b5402a'), g:wood('#5f7350') };
    const ex = (outer, holes, d, m, x, z, ry) => { const s = new T.Shape(outer.map(p => new T.Vector2(...p))); for (const h of holes) s.holes.push(new T.Path(h.map(p => new T.Vector2(...p)))); const g = new T.ExtrudeGeometry(s, { depth:d, bevelEnabled:true, bevelSize:.0035, bevelThickness:.0035, bevelSegments:3, curveSegments:8 }); g.translate(0, .0035, -d / 2); const o = S.add(g, m); o.position.set(x, 0, z); o.rotation.y = ry || 0; return o; };
    const sq = (x, y, w0, h0, w = w0 * 1.22, h = h0 * 1.15) => [[x - w / 2, y], [x - w / 2, y + h], [x + w / 2, y + h], [x + w / 2, y]], arch = (x, y, w, h) => { const o = [[x - w / 2, y]]; for (let i = 0; i <= 10; i++){ const a = PI - i / 10 * PI; o.push([x + Math.cos(a) * w / 2, y + h - w / 2 + Math.sin(a) * w / 2]); } o.push([x + w / 2, y]); return o; };
    const house = (w, h, rh, holes, m, rm, x, z, ry, d = .036) => { const e = w * .57; ex([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]], holes, d, m, x, z, ry); const r = ex([[-e, h + .004], [e, h + .004], [0, h + rh]], [], d + .012, rm, x, z, ry); return r; };
    const V = [];   // 灯りを中心にした、奥向きの扇にならべる
    const at = (deg, rad) => { const a = deg * PI / 180; return [CX + Math.sin(a) * rad, CZ - Math.cos(a) * rad, -a * .55]; }, sp = nar ? .80 : 1;
    { let p = at(-60 * sp, .46); house(.15, .10, .07, [sq(-.035, .045, .026, .03), sq(.035, .045, .026, .03)], W.b, W.g, ...p); p = at(-41 * sp, .40); house(.095, .175, .075, [sq(0, .115, .03, .036), sq(0, .05, .03, .036)], W.c, W.r, ...p); p = at(-23 * sp, .47); house(.17, .115, .08, [arch(-.045, .02, .036, .07), sq(.042, .05, .03, .036)], W.a, W.b, ...p);
      p = at(nar ? 10.4 : 10, .42); ex([[-.052, 0], [.052, 0], [.052, .27], [-.052, .27]], [arch(0, .195, .046, .055), sq(0, .115, .018, .05), arch(0, .008, .034, .06)], .06, W.a, ...p); ex([[-.064, .274], [.064, .274], [0, .44]], [], .072, W.r, ...p); p = at((nar ? 26 : 24) * sp, .455); house(.16, .12, .07, [arch(-.045, .05, .024, .05), arch(0, .05, .024, .05), arch(.045, .05, .024, .05)], W.c, W.b, ...p);
      p = at(43 * sp, .40); house(.10, .145, .11, [sq(0, .085, .034, .036)], W.b, W.g, ...p); p = at(61 * sp, .46); house(.13, .085, .085, [sq(-.028, .035, .026, .032), sq(.03, .035, .026, .032)], W.a, W.r, ...p); }
    const tree = (deg, rad, k, round) => { const [x, z] = at(deg * sp, rad), g = S.group(); g.position.set(x, 0, z); g.scale.setScalar(k); S.add(new T.CylinderGeometry(.008, .01, .05, 12), W.b, g).position.y = .025; const c = S.add(round ? lathe(T, [[0, .045], [.03, .05], [.052, .085], [.05, .12], [.03, .15], [0, .158]], 28) : lathe(T, [[0, .04], [.045, .042], [.047, .05], [.004, .19], [0, .192]], 28, 5), W.g, g); return c; };
    tree(-50, .36, 1.05); tree(-33, .33, .7, 1); tree(-10, .40, 1.15); tree(33, .33, .8, 1); tree(52, .36, 1.1); tree(70, .40, .85);
    // 燭台とろうそく
    const brass = S.lit({ color:'#b98a45', metalness:.55, roughness:.36 }, base), ho = S.group(); ho.position.set(CX, 0, CZ); S.add(lathe(T, [[0, .004], [.10, .0], [.118, .012], [.122, .022], [.112, .018], [.09, .010], [.034, .012], [.028, .03], [.034, .045], [.031, .052], [.024, .052], [.022, .03], [0, .03]], 72, 5), brass, ho); { const h = S.add(new T.TorusGeometry(.028, .005, 10, 36), brass, ho); h.position.set(.142, .026, 0); }
    const wax = S.lit({ color:'#efe0c4', roughness:.38, clearcoat:.4, clearcoatRoughness:.3 }, { ...base, end:'{ float q = max(0., uTop - vWp.y); vec3 v = normalize(vViewPosition); float f = pow(1. - abs(dot(normal, v)), 1.5); outgoingLight += vec3(1., .42, .12) * uOn * (.045 + .95 * exp(-q * 22.) + .24 * exp(-q * 5.5)) * (.65 + .5 * f); }' });
    const cg = new T.CylinderGeometry(1, 1, 1, 40, 34, false), RR = .021, base0 = cg.attributes.position.array.slice(), stick = S.add(cg, wax), dr = Array.from({ length:7 }, (_, i) => [i / 7 * TAU + .3 * Math.sin(i * 5), .05 + .10 * ((i * 37) % 10) / 10, .004 + .003 * ((i * 13) % 7) / 7]); stick.frustumCulled = false; stick.castShadow = false;
    const shape = (top) => { const p = cg.attributes.position; for (let i = 0; i < p.count; i++){ const x = base0[i * 3], v = base0[i * 3 + 1] + .5, z = base0[i * 3 + 2], a = Math.atan2(z, x), rr = Math.hypot(x, z); let y = .03 + v * (top - .03), r = RR * (1 + .015 * Math.sin(y * 40 + a)); const q = top - y; r *= 1 - .16 * Math.exp(-q * 160); for (const [d, l, w] of dr){ let e = Math.atan2(Math.sin(a - d), Math.cos(a - d)); const L2 = l * (1 + .8 * (.62 - top)); if (q < L2) r += w * Math.exp(-e * e * 34) * sm(0, .012, q); else r += w * 1.5 * Math.exp(-e * e * 26) * Math.exp(-((q - L2) ** 2) * 9000); } const pool = Math.exp(-(y - .03) * 120) * (.62 - top) * .034; r += pool; if (rr < .5 && v > .5) y -= .004; p.setXYZ(i, CX + (rr < .01 ? 0 : x / rr) * r * Math.min(1, rr), y, CZ + (rr < .01 ? 0 : z / rr) * r * Math.min(1, rr)); } p.needsUpdate = true; cg.computeVertexNormals(); };
    const wick = S.add(tubes(T, [{ p:[[0, -.006, 0], [0, .006, 0], [.002, .012, 0], [.005, .016, 0]], r:[.0013, .0013, .0012, .0009] }], 6), S.mat('#1a1210', .9)); wick.castShadow = false; wick.userData.noBake = stick.userData.noBake = true;
    // 炎と、消えた後の煙（カメラを向いた1枚の板に描く）
    const FU = { uTm:{ value:0 }, uOn:{ value:1 }, uLean:{ value:0 }, uSmoke:{ value:0 } }, fl = new T.Mesh(new T.PlaneGeometry(.16, .52), new T.ShaderMaterial({ uniforms:FU, transparent:true, depthWrite:false, blending:T.AdditiveBlending, vertexShader:'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader:'uniform float uTm, uOn, uLean, uSmoke; varying vec2 v;' + NOISE + `void main(){ vec2 p = vec2((v.x - .5) * .16, v.y * .52 - .02); float h = p.y / .085; vec2 q = p; q.x -= uLean * .03 * h * h + .0016 * sin(uTm * 7. - h * 3.) * h; float s = clamp(h, 0., 1.); float w = .0125 * pow(max(0., sin(3.14159 * pow(s, .62))), .85) * (1. - .25 * s); float d = abs(q.x) / max(w, 1e-4); float in1 = smoothstep(1.05, .55, d) * step(0., h) * step(h, 1.); float core = smoothstep(.8, 0., d) * smoothstep(.12, .42, h);
        vec3 c = mix(vec3(1., .46, .10), vec3(1., .90, .62), core) * in1 * (.35 + 1.2 * smoothstep(.05, .35, h)); c += vec3(.10, .22, .9) * in1 * smoothstep(.34, .0, h) * .8; c *= 1. - .55 * exp(-pow(d * 1.4, 2.)) * exp(-pow((h - .12) * 7., 2.)); c *= uOn;
        float y = p.y / .5, sx = (.010 + .03 * y) * y * 2. * sin(y * 11. - uTm * 2.2) + .012 * y * (vn(vec3(y * 9. - uTm * 1.7, 1., 2.)) - .5) * 4.; float sw = .0022 + .010 * y; float sk = exp(-pow((p.x - sx) / sw, 2.)) * smoothstep(1., .35, y) * smoothstep(0., .04, y) * smoothstep(y - .08, y, uSmoke * 1.6) * (1. - smoothstep(.55, 1., uSmoke)); c += vec3(.34, .40, .52) * sk * .55; gl_FragColor = vec4(c, 1.); }` })); fl.userData.noBake = true; S.scene.add(fl);
    shape(.6); fuse(S, [stick]); bakeSky(S, { n:64, R:2.4, at:[0, .4, .6], nb:.006, col:(d) => { const k = .6 + .6 * d[1]; return [k, k, k]; } });
    S.lx.uNF.value.set(.06, 3.4);
    const glow = document.createElement('canvas'); glow.width = glow.height = 256; { const g = glow.getContext('2d'), q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,200,120,.62)'); q.addColorStop(.12, 'rgba(255,160,80,.26)'); q.addColorStop(.42, 'rgba(255,120,50,.07)'); q.addColorStop(1, 'rgba(255,100,40,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }
    let on = 1, made = 0, black = 0; const v = new T.Vector3(); finish(S, { vig:'rgba(6,3,4,.55)', x:nar ? .5 : .46, grain:.045, after:(c, w, h) => { if (black > 0){ c.fillStyle = `rgba(4,3,5,${black})`; c.fillRect(0, 0, w, h); } if (on < .02) return; v.copy(U.uFp.value).project(S.cam); const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h, z = h * .75; c.globalCompositeOperation = 'screen'; c.globalAlpha = on; c.drawImage(glow, x - z / 2, y - z / 2, z, z); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } });
    const H0 = .60, H1 = .085, DARK = 12.2, NEW = 14, LOOP = 15.4;
    S.frame = (dt, t0) => { const t = t0 % LOOP, first = t0 < LOOP, h = t > 13.8 ? H0 : track([[0, H0], [9.4, H1, (x) => x * x * (3 - 2 * x) * .55 + x * .45], [DARK, H1 - .008, ease.linear]], t);
      black = sm(13.2, 13.7, t) * (1 - sm(NEW, NEW + .5, t));   // まっ暗な間に、新しい1本と入れ替える
      on = t > NEW ? sm(NEW, NEW + .9, t) : 1 - sm(DARK, DARK + .16, t); const dr2 = noise(t0 * .7, 3) * .9 + noise(t0 * 1.9, 8) * .45, fk = 1 + .05 * noise(t0 * 2.3, 1) + .03 * noise(t0 * 4.1, 5);
      if (Math.abs(h - made) > .003) shape(made = h); wick.position.set(CX, h, CZ); fl.position.set(CX, h + .245, CZ + .004); FU.uTm.value = t0; FU.uOn.value = on; FU.uLean.value = dr2; FU.uSmoke.value = t > DARK ? clamp((t - DARK) / 1.75) * (t < NEW ? 1 : 0) : 0;
      const fy = h + .042; U.uFp.value.set(CX + dr2 * .010, fy, CZ + noise(t0 * .9, 6) * .006); L.position.copy(U.uFp.value); L.target.position.set(CX, fy + .02, 0); L.intensity = 2.5 * fk * on; U.uFc.value.set('#ffb27a').multiplyScalar(2.5 * fk * on); U.uFd.value.copy(L.target.position).sub(L.position).normalize(); U.uTop.value = h; U.uOn.value = on * fk;
      S.lx.uPen.value.set(.011 / (2 * Math.tan(A)), .02, .004, 3); S.lx.uSkyCol.value.setRGB(.012, .020, .042).multiplyScalar(lerp(9, 1, on)); S.lx.uFill.value.setRGB(.075, .036, .022);
      say(on < .5 ? (t < NEW ? '燃えつきた。街が、消える' : '新しい1本に、火をつける') : h > .49 ? '灯りが高い。影は低く、村のうしろにかくれている' : h > .16 ? 'ろうそくが短くなる。影が、壁をのぼる' : '灯りが低い。村の影が、大きな街になる'); };
  }, { orbit:false, sun:false, cam:nar ? [0, .62, 3.9] : [.12, .52, 3.55], target:nar ? [0, .555, 0] : [.02, .455, 0], fov:nar ? 30 : 23, fit:nar ? .64 : 1.95, env:.35, still:10.4, bg:'#140c0c', cls:'mx-d-light-candle', label:'暗い部屋の1本のろうそく。短くなるにつれて、積み木の村の影が壁をのぼり、窓に灯りのともる大きな街になる' }); },
  recipe:[['時間', '1周15.4秒。0〜9.4秒で燃えて短くなる／12.2秒まで低いまま見せる／0.16秒で消えて煙がのぼる／13.7秒 まっ暗になり、見えない間に新しい1本と入れ替える／14秒から火がつく'], ['ろうそく', '高さ60cmから8.5cmまで。太さ約4cm。上のふちが、すけて明るい'], ['灯り', '炎のまん中に1つ。色 #ffb27a、大きさ約1cm。明るさのゆれは±5%ほどで、ゆっくり'], ['村', '家7軒と木6本。灯りを中心に、半径33〜47cmの扇にならべる。いちばん高い塔は44cm'], ['影の大きさ', '壁までの1mを、灯りから家までの距離で割った倍率。塔の影は、約2.4倍'], ['素材', '木 #d9a66c・#c48a55・#e4bf8a、屋根 #b5402a・#5f7350 粗さ0.62。壁 #94705a 粗さ0.93'], ['カメラ', '机のすぐ上、高さ52cm、画角23度。スマホの幅では画角を広げ、塔の影の先まで入れる']],
  reduce:'影の街がいちばん大きい、10.4秒の1枚で止めます。',
  prompt:`three.js で「ろうそくが短くなるにつれて、積み木の村の影が壁で大きな街になる」場面を作ってください。暗い部屋、1周15.4秒、カメラは動かしません。
・配置：手前から順に、ろうそく → 積み木の村 → 壁。ろうそくと壁の間は1m。村は、ろうそくを中心にした半径33〜47cmの扇形にならべる。
・村：前から見た形を切り抜いて、3.6cmの厚みとまるい角を付けた木の家7軒と、丸い木・とがった木を6本。まん中に高さ44cmの塔。窓は奥まで抜く（影の中で、灯りのともった窓に見える）。色は木地3色（#d9a66c・#c48a55・#e4bf8a）と、屋根の赤 #b5402a、緑 #5f7350。木目を付け、粗さは0.62。
・ろうそく：太さ約4cm、たれた跡を7本付ける。上のふちは、中から光がすけるように、上から約4cmまでを橙色に明るくする。皿は真ちゅう。
・光は炎の所に1つだけ（#ffb27a）。大きさ約1cmの光として影をぼかす。村の影は壁に落とす。まわりの光は、ごく弱い橙にして、影をまっ黒にしない。
・動き（いちばん大事）：0〜9.4秒で、炎の高さを60cmから8.5cmへ下げる。光が下がるので、影は計算どおりに上へのびる。影を別の絵で描かない。12.2秒まで、低いまま見せる → 0.16秒で消え、細い煙が1本のぼり、青い月明かりだけになる → 13.7秒までに画面をまっ暗にし、見えない間に長いろうそくと入れ替える（短いろうそくが一瞬で伸びて見えないように） → 14秒に新しい1本へ火をつける。
・炎：高さ約8cmのしずく形。根元は青、中は明るい黄、外は橙。すき間風で、1秒に2回より遅く、少しかたむく。光の場所も一緒に1cmほど動かし、影をゆらす。明るさのゆれは±5%まで（点滅させない）。
・壁は赤茶のしっくい（#94705a）。画角23度、机のすぐ上の高さから、正面を見る。
・スマホ：村を画面の幅いっぱいにし、上に塔の影の先まで入れる。
・動きを減らす設定：影の街がいちばん大きい1枚で止める。`,
  code:`// 壁の影の高さは、灯りの高さで決まる（計算するのは灯りの場所だけでよい）
const flameY = candleHeight + 0.042;
const scale = lampToWall / lampToHouse;                    // 1m ÷ 0.42m ＝ 約2.4倍
const shadowTop = flameY + (houseTop - flameY) * scale;    // 灯りが下がるほど、高くなる
light.position.set(x + draft * 0.010, flameY, z);          // すき間風で、影もゆれる`,
});

/* ---------- 白い部屋の三色の影 ---------- 赤・緑・青の灯りを足すと白。1つをさえぎった所だけ、残りの2色が見える */
items.push({ id:'rgb', name:'白い部屋の黒い影が、3色に割れる', en:'One Shadow Splits into Three', h:480, wide:true, tags:['3D', '色の光', '白', '切り紙'],
  desc:'部屋も、葉も、つぼも、全部まっ白です。赤・緑・青の3つの灯りが1か所に重なっている間は、ふつうの白い光と黒い影にしか見えません。<b>灯りを離すと、黒い影が水色・赤紫・黄の3枚に割れ</b>、影どうしが重なった所には赤・緑・青が生まれます。色を塗らずに画面をはなやかにできるので、化粧品・デザイン・音楽の最初の画面に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T } = S; lab(S, { ao:.3 }); S.tone = T.NoToneMapping; S.exposure = 1; const say = caption(S, '#1c1c20');
    envOf(S, '#dcdde0', '#cfcfd2'); S.scene.environmentIntensity = .10;
    // 壁と床がまるくつながる、白い背景
    const pr = [[0, 6], [0, .7]]; for (let i = 1; i <= 14; i++){ const a = i / 14 * PI / 2; pr.push([.7 - .7 * Math.cos(a), .7 - .7 * Math.sin(a)]); } pr.push([9, 0]); const P = [], I = []; pr.forEach(([z, y]) => P.push(-9, y, z, 9, y, z)); for (let i = 0; i < pr.length - 1; i++) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); const cy = new T.BufferGeometry(); cy.setAttribute('position', new T.Float32BufferAttribute(P, 3)); cy.setIndex(I); cy.computeVertexNormals();
    S.add(cy, S.lit({ color:'#e4e2dd', roughness:.95 }, { col:'diffuseColor.rgb *= .965 + .05 * vn(vWp * 1.3) + .02 * vn(vWp * 60.);' })).castShadow = false;
    // 白い切り紙の葉。形は、たて（u）とよこ（v）の格子を曲げて作る
    // 紙の表情：根元ほど暗く、折り目の左右で明るさを変え、葉脈のひだ・切り口のふち・紙の細かい目を付ける。vLf = (根元からの割合, 中央から左右, 種類)
    const paper = S.lit({ color:'#fbf9f5', roughness:.9, side:T.DoubleSide }, { pars:'varying vec3 vLf;', vpars:'attribute vec3 aLf; varying vec3 vLf;\n', vert:'vLf = aLf;', col:`{ float u = vLf.x, v = vLf.y, a = abs(v); diffuseColor.rgb *= .95 + .06 * vn(vWp * 95.); if (vLf.z > .5){ float t = smoothstep(0., .5, u), cr = 1. - smoothstep(.0, .11, a), ed = smoothstep(.86, .97, a); diffuseColor.rgb *= mix(vLf.z > 1.5 ? .74 : .80, 1., t) * (v > 0. ? 1. : .86) * (1. - .26 * cr) * (1. - .16 * ed); if (vLf.z < 1.5){ float s = fract(u * 10. - a * 1.7); diffuseColor.rgb *= .84 + .20 * smoothstep(0., .22, s) * (1. - .35 * s) - .06 * (1. - smoothstep(0., .08, s)); } } else diffuseColor.rgb *= .86; }` }), G = []; const sheet = (nu, nv, f) => { const p = [], id = [], lf = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++){ p.push(...f(i / nu, j / nv * 2 - 1)); lf.push(i / nu, j / nv * 2 - 1, nv > 2 ? 1 : 2); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++){ const a = i * (nv + 1) + j, b = a + nv + 1; id.push(a, b, a + 1, a + 1, b, b + 1); } G.push([p, id, lf]); };
    const v3 = (a) => new T.Vector3(...a), stems = [], O = [0, .50, 1.55];
    // 葉の軸：つぼの口から、向き a・傾き b に、長さ L でしなる
    const spine = (a, b, L, droop) => { const d = new T.Vector3(Math.sin(a) * Math.sin(b), Math.cos(b), Math.cos(a) * Math.sin(b)), pt = (s) => new T.Vector3(O[0], O[1], O[2]).addScaledVector(d, L * s).add(new T.Vector3(d.x * L * .35 * s * s, -droop * L * s * s, d.z * L * .35 * s * s)); return { pt, dir:(s) => pt(s + .01).sub(pt(s - .01)).normalize() }; };
    const frame = (dir, roll) => { const side = new T.Vector3().crossVectors(dir, new T.Vector3(0, 0, 1)).normalize(), nor = new T.Vector3().crossVectors(side, dir).normalize(); return [side.clone().multiplyScalar(Math.cos(roll)).addScaledVector(nor, Math.sin(roll)), nor.clone().multiplyScalar(Math.cos(roll)).addScaledVector(side, -Math.sin(roll))]; };
    const stem = (sp, s1, r = .011) => { const p = []; for (let i = 0; i <= 14; i++){ const q = sp.pt(i / 14 * s1); p.push([q.x, q.y, q.z]); } stems.push({ p, r:p.map((_, i) => r * (1 - .4 * i / 14)) }); };
    const oval = (a, b, L, W, droop, roll, s0 = .42) => { const sp = spine(a, b, L, droop); stem(sp, .96); sheet(22, 8, (u, v) => { const s = s0 + (1 - s0) * u, c = sp.pt(s), [sd, nr] = frame(sp.dir(s), roll), w = W * Math.pow(Math.sin(PI * Math.pow(u, .72)), .8) + .0004; const q = c.addScaledVector(sd, v * w).addScaledVector(nr, Math.abs(v) * w * .34 + .012 * Math.sin(u * 19) * Math.abs(v)); return [q.x, q.y, q.z]; }); };
    const frond = (a, b, L, W, droop, roll, n = 13) => { const sp = spine(a, b, L, droop); stem(sp, 1); for (let i = 0; i < n; i++) for (const k of [-1, 1]){ const s = .34 + .64 * (i + (k > 0 ? .5 : 0)) / n, c = sp.pt(s), d = sp.dir(s), [sd, nr] = frame(d, roll), l = W * Math.pow(Math.sin(PI * Math.pow((i + .8) / (n + .8), .7)), .7), dr = d.clone().multiplyScalar(.75).addScaledVector(sd, k).normalize(), ac = new T.Vector3().crossVectors(dr, nr).normalize(); sheet(7, 2, (u, v) => { const w = .021 * Math.pow(Math.sin(PI * Math.pow(u * .98 + .01, .6)), .8), q = c.clone().addScaledVector(dr, l * u).addScaledVector(ac, v * w).addScaledVector(nr, -.18 * l * u * u + Math.abs(v) * w * .5); return [q.x, q.y, q.z]; }); } };
    const fan = (a, b, L, W, droop, roll, n = 13) => { const sp = spine(a, b, L, droop); stem(sp, 1); const c = sp.pt(1), d = sp.dir(1), [sd, nr] = frame(d, roll); for (let i = 0; i < n; i++){ const q = lerp(-1.95, 1.95, i / (n - 1)), dr = d.clone().multiplyScalar(Math.cos(q)).addScaledVector(sd, Math.sin(q)), ac = new T.Vector3().crossVectors(dr, nr).normalize(), l = W * (1 - .28 * Math.abs(q) / 1.95); sheet(9, 2, (u, v) => { const w = l * .125 * Math.pow(Math.max(0, u < .55 ? u / .55 : (1 - u) / .45), .8), p = c.clone().addScaledVector(dr, l * u).addScaledVector(ac, v * w).addScaledVector(nr, Math.abs(v) * w * .6 - .16 * l * u * u); return [p.x, p.y, p.z]; }); } };
    frond(-1.35, .62, 1.30, .30, .22, .25); frond(1.45, .40, 1.34, .29, .12, -.2); fan(1.25, .92, .78, .40, .12, .2); fan(-.9, .22, 1.02, .37, .02, -.15); oval(-1.7, 1.02, .98, .125, .20, .5); oval(1.7, .66, 1.02, .12, .06, -.45); oval(-1.1, .42, .86, .115, .05, -.5); oval(.6, .30, .78, .105, .0, .5);
    { const p = [], id = [], lf = []; let o = 0; for (const [a, b, c] of G){ for (const x of a) p.push(x); for (const x of c) lf.push(x); for (const x of b) id.push(x + o); o += a.length / 3; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aLf', new T.Float32BufferAttribute(lf, 3)); g.setIndex(id); g.computeVertexNormals(); S.add(g, paper); S.add(tubes(T, stems, 7), paper); }
    // つやのある白いつぼ：3つの灯りが、色の点になって映る
    const vs = S.add(lathe(T, [[0, .0], [.10, .0], [.13, .02], [.205, .13], [.215, .23], [.17, .34], [.085, .42], [.066, .47], [.082, .515], [.07, .512], [.056, .47], [.06, .40]], 80), S.lit({ color:'#f4f3f0', roughness:.12, clearcoat:1, clearcoatRoughness:.04 })); vs.position.set(O[0], 0, O[2]);
    // 赤・緑・青の3つの灯り。足すと白になるように、色を分けてある
    const C = [[.90, .115, .05], [.03, .73, .13], [.02, .105, .77]], base = new T.Vector3(nar ? -.1 : -.75, 1.75, 5.6), Ls = C.map((c, i) => { const l = new T.SpotLight(new T.Color(...c), 2.95, 0, nar ? .98 : .74, .3, 0); l.castShadow = true; l.shadow.mapSize.set(nar ? 2048 : 1024, nar ? 2048 : 1024); l.shadow.camera.near = 1.6; l.shadow.camera.far = 10; l.shadow.bias = 0; l.shadow.normalBias = 0; S.scene.add(l, l.target); l.target.position.set(nar ? 0 : .35, nar ? .8 : 1.2, 0); return l; });
    bakeSky(S, { n:48, R:3.2, at:[0, 1, 1.4], nb:.008, col:(d) => { const k = .75 + .5 * Math.max(0, d[2]); return [k, k, k * 1.02]; } }); S.lx.uSkyCol.value.setRGB(.062, .062, .072); S.lx.uFill.value.setRGB(.012, .012, .014); S.lx.uNF.value.set(1.6, 10); S.lx.uPen.value.set(.05 / (2 * Math.tan(nar ? .98 : .74)), .012, .02, 2.5);
    finish(S, { vig:'rgba(40,40,60,.07)', grain:.03 });
    // ひらき具合 r（0 で3つが重なり、影は1つの黒になる）と、回る角度
    const LOOP = 14, rad = (t) => track([[0, 0], [.8, 0], [3.6, 1.15, ease.inOutCubic], [9.6, 1.35, ease.inOutSine], [12.2, 0, ease.inOutCubic], [14, 0, ease.linear]], t);
    S.frame = (dt, t0) => { const t = t0 % LOOP, r = Math.max(0, rad(t)), a = -PI / 2 + TAU / 3 * sm(3.2, 10.6, t); Ls.forEach((l, i) => { const q = a + i * TAU / 3 + PI; l.position.set(base.x + Math.cos(q) * r * 1.15, base.y + Math.sin(q) * r * .62, base.z); });
      say(r < .10 ? '3色の灯りが1か所に重なる。影は、1つの黒' : t < 3.4 ? '灯りが離れる。黒い影が、3色に割れる' : t < 9.8 ? '灯りが回ると、3つの影も入れ替わる' : '灯りが集まり、影が1つにもどっていく'); };
  }, { orbit:false, sun:false, cam:nar ? [.25, 1.0, 7.4] : [.35, 1.25, 7.2], target:nar ? [.08, 1.24, 0] : [.28, 1.05, 0], fov:nar ? 34 : 24.5, fit:nar ? .72 : 1.9, env:.1, still:3.3, bg:'#ecebe8', cls:'mx-d-light-rgb', label:'まっ白な部屋の、白い切り紙の葉。重なっていた黒い影が、水色・赤紫・黄の3つに分かれ、重なった所に別の色が生まれる' }); },
  recipe:[['時間', '1周14秒。0.8秒まで重なり、3.6秒までに離れ、3.2〜10.6秒に3分の1周だけ回り、12.2秒に1つへもどる'], ['3つの灯り', '赤 (.90, .115, .05)、緑 (.03, .73, .13)、青 (.02, .105, .77)。足すと、ほぼ同じ量の赤・緑・青＝白になる'], ['灯りの位置', '葉の手前約4、壁から5.6。中心から横に最大1.55、たてに最大0.84まで離す'], ['影の色', '赤い灯りだけをさえぎると水色、緑だけなら赤紫、青だけなら黄。2つさえぎると残りの1色、3つで黒'], ['素材', '壁と床 #e4e2dd（葉より少し暗くして、白い葉をうかせる）、紙の葉 #fbf9f5（つやなし。根元は約2割暗く、折り目の片側は14%暗く、葉脈にそって浅いひだ）、つぼ #f4f3f0（つやあり。3つの色の点が映る）'], ['葉', '8枚。ぎざぎざの丸い葉2、羽のような葉2、だ円の葉4。軸をしならせ、まん中で軽く折る'], ['影のふち', '灯りを直径約5cmの丸として、離れた物の影ほどぼかす。影の地図は1024、スマホの幅では2048'], ['カメラ', '目の高さ1.25、画角24.5度。動かさない']],
  reduce:'影が3色に割れた、3.3秒の1枚で止めます。',
  prompt:`three.js で、まっ白な部屋の黒い影が3色に割れる場面を作ってください。1周14秒、カメラは固定。色は光だけで作り、物には色を塗りません。
・部屋：白い壁（#e4e2dd。葉より少しだけ暗い白）と床を、角を丸くつないで境目をなくす。
・主役：右向きに広がる、白い切り紙の葉8枚を、つやのある白い小さなつぼに生ける。ぎざぎざの丸い葉2枚、羽のように細い葉が並ぶもの2枚、だ円の葉4枚。軸はゆるくしならせ、葉はまん中で浅く折る。紙らしく見せるため、根元を2割ほど暗く、折り目の片側を14%暗く、葉脈にそった浅いひだ、切り口の細いふち、紙の細かい目を付ける（紙の色は #fbf9f5）。壁から1.5ほど手前に置く。
・光（いちばん大事）：手前に赤・緑・青のスポットライトを1つずつ、3つとも影を落とす。3色を足すとちょうど白になる強さにする。距離で暗くならない設定にして、壁を均一に白くする。ほかの光はごく弱い灰色だけ（影は濃い黒に見え、つぶれない程度）。灯りは直径5cmほどの丸として、影のふちをやわらかくする。
・動き：0〜0.8秒は3つの灯りを同じ点に重ね、影を1つの黒にする → 3.6秒までに三角形の形に離し、黒い影を水色・赤紫・黄に割る → 10.6秒まで、三角形をゆっくり120度回して影の色の場所を入れ替える → 12.2秒に同じ点へもどす。はじめと終わりは、ゆっくり動かす。
・画面の明るさを直す処理（トーンマッピング）は切る。入れると色がくすむ。
・カメラ：目の高さから、画角24.5度。つぼを中央より少し左に置き、右に影の場所を空ける。
・スマホ：画角を34度にして、葉の左右が少し切れるくらいまで寄る。
・動きを減らす設定：3色に分かれた1枚で止める。`,
  code:`// 3つを足すと白になる、赤・緑・青の灯り
const colors = [[.90,.115,.05], [.03,.73,.13], [.02,.105,.77]];
const lights = colors.map((c) => {
  const l = new THREE.SpotLight(new THREE.Color(...c), 2.95, 0, nar ? .98 : .74, .3, 0); // 最後の0＝距離で暗くしない
  l.castShadow = true; scene.add(l, l.target); return l;
});
function place(r, angle){             // r=0 で重なる（影は黒1つ）。r を広げると3色に割れる
  lights.forEach((l, i) => {
    const q = angle + i * Math.PI * 2 / 3;
    l.position.set(-.75 + Math.cos(q) * r * 1.15, 1.75 + Math.sin(q) * r * .62, 5.6);
  });
}`,
});

/* ---------- かすめる光のレリーフ ---------- 彫りの深さは、横はばの約1/100。正面の光では見えず、横からの低い光だけが絵を出す */
items.push({ id:'relief', name:'白い壁に、低い光が船と波をうかび上がらせる', en:'Raking Light Wakes the Relief', h:480, wide:true, tags:['3D', '石こう', '彫り', '低い光'],
  desc:'壁の彫りは、1つも動きません。変わるのは、光の当て方（向き・高さ・色）だけです。正面から照らすと、彫りはほとんど見えません。光を壁すれすれまでたおすと、<b>浅い彫りが長い影を引き、帆を張った船と大波がうかび上がります</b>。絵の表面の傷を調べる時にも使われる照らし方です。美術館・紙・建材・高級品の、静かで質感を見せたい画面に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T } = S; lab(S, {}); S.exposure = 1; S.tone = T.NoToneMapping; const say = caption(S, '#171615');
    // 高さの絵を先に作る。r＝高さ。明るさは、毎回この絵から計算する
    const W = nar ? 760 : 1400, H = nar ? 1000 : 760, asp = W / H, hgt = new Float32Array(W * H);
    const X0 = nar ? -.80 : -1.72, X1 = nar ? .80 : 1.72, sx = (X1 - X0) / W, sy = sx, Y1 = H * sy / 2 + (nar ? .10 : 0);
    const Z = nar ? .8 : 1;   // スマホの幅では、船の首と尾まで入るように、絵を8割に縮める
    const seg = (px, py, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], k = clamp(((px - a[0]) * vx + (py - a[1]) * vy) / (vx * vx + vy * vy + 1e-12)); return Math.hypot(px - a[0] - vx * k, py - a[1] - vy * k); };
    const poly = (px, py, P) => { let d = 1e9, c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++){ d = Math.min(d, seg(px, py, P[j], P[i])); if ((P[i][1] > py) !== (P[j][1] > py) && px < (P[j][0] - P[i][0]) * (py - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; } return c ? d : -d; };
    const curve = (P, n = 14) => { const c = new T.CatmullRomCurve3(P.map(p => new T.Vector3(p[0], p[1], 0)), false, 'centripetal'); return c.getPoints(n * P.length).map(v => [v.x, v.y]); };
    const pill = (d, w, h) => d <= 0 ? 0 : h * Math.sqrt(1 - Math.pow(1 - Math.min(1, d / w), 2));
    // 船（弁才船のように、大きな帆が1枚）
    const cx = nar ? .02 : .38, sail = [...curve([[cx - .30, .52], [cx, .555], [cx + .30, .52]], 6), ...curve([[cx + .30, .52], [cx + .37, .28], [cx + .335, .02]], 6), ...curve([[cx + .335, .02], [cx, .045], [cx - .335, .02]], 6), ...curve([[cx - .335, .02], [cx - .29, .28], [cx - .30, .52]], 6)];
    const hull = [...curve([[cx - .56, .06], [cx - .47, -.12], [cx - .32, -.27], [cx, -.31], [cx + .30, -.27], [cx + .46, -.13], [cx + .60, .10]], 6), ...curve([[cx + .60, .10], [cx + .40, -.05], [cx, -.10], [cx - .34, -.07], [cx - .56, .06]], 6)];
    const waves = (x, y) => { let h = 0; for (let k = 0; k < 6; k++){ const L = .40 + k * .11, amp = .045 + k * .022, base = -.20 - k * .135 - k * k * .012, u = (x + k * .37 + 9) / L, f = u - Math.floor(u), c = base + amp * (1.9 * Math.pow(Math.sin(PI * f), 1.6) * (1 - .35 * f) - .4), d = c - y; if (d > 0){ const ln = Math.abs(((d * (26 - k * 2.4)) % 1) - .5) * 2, fade = 1 - sm(.0, .16 + k * .03, d); h = .012 + k * .0042 + pill(d, .035 + k * .008, .010 + k * .0012) + .0035 * sm(.25, .8, ln) * (.35 + .65 * fade); } } return h; };
    const R = rng(8); const birds = nar ? [[-.52, .50, .13], [-.30, .66, .10], [.50, .74, .085]] : [[-1.20, .42, .17], [-.86, .56, .13], [-.58, .36, .10], [1.32, .60, .12]];
    const bird = birds.map(([x, y, s]) => [curve([[x - s, y + s * .22], [x - s * .52, y + s * .44], [x, y]], 6), curve([[x, y], [x + s * .5, y + s * .50], [x + s * 1.05, y + s * .34]], 6), s]);
    const cl = nar ? [[-.42, .30, .16], [.50, .47, .17]] : [[-1.24, .10, .30], [1.28, .27, .27], [-.42, .62, .20]];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++){ const x = (X0 + (i + .5) * sx) / Z, y = (Y1 - (j + .5) * sy) / Z; let h = 0;
      for (const [a, b, s] of cl){ const dx = x - a, dy = y - b; for (let q = 0; q < 3; q++){ const ox = (q - 1) * s * .85, oy = -Math.abs(q - 1) * s * .22, r = Math.hypot(dx - ox, dy - oy) , rr = s * (q === 1 ? .52 : .40), d = Math.min(rr - r, dy + s * .30); if (d > 0) h = Math.max(h, .003 + pill(d, .03, .0065) + .0028 * sm(.35, .7, Math.abs(((r / s * 7.5) % 1) - .5) * 2)); } }
      for (const [a, b, s] of bird) for (const c of [a, b]) for (let k = 0; k < c.length - 1; k++){ const t = k / c.length, w = s * .10 * (c === a ? .25 + .75 * t : 1 - .75 * t) + .002, d = w - seg(x, y, c[k], c[k + 1]); if (d > 0) h = Math.max(h, pill(d, w, .012)); }
      if (x > cx - .75 && x < cx + .78 && y > -.40 && y < .72){ const m = .016 - seg(x, y, [cx, -.05], [cx, .66]); if (m > 0) h = Math.max(h, pill(m, .016, .012)); const yd = .013 - seg(x, y, [cx - .36, .535], [cx + .36, .535]); if (yd > 0) h = Math.max(h, .012 + pill(yd, .013, .012)); for (const e of [[cx + .57, .08], [cx - .53, .05]]){ const ro = .0045 - seg(x, y, [cx, .65], e); if (ro > 0) h = Math.max(h, pill(ro, .0045, .006)); }
        const a = poly(x, y, sail); if (a > 0){ const v = ((x - cx) / (.30 + .04 * Math.sin((y) * 5)) * 3.5 + 20) % 1, ed = Math.abs(v - .5) * 2; h = Math.max(h, .010 + pill(a, .05, .011) + .0055 * Math.sqrt(Math.max(0, 1 - Math.pow(ed, 2.6)))); }
        const b = poly(x, y, hull); if (b > 0) h = Math.max(h, .014 + pill(b, .06, .022) + .004 * sm(.2, .5, Math.abs(((b * 24) % 1) - .5) * 2)); }
      h = Math.max(h, waves(x, y)); const n = .0011 * noise(x * 7, y * 7) + .0007 * noise(x * 24, y * 30) + .00035 * noise(x * 90, y * 90); hgt[j * W + i] = h + n; }
    // 少しだけならす（手でみがいた石こうの角）
    const tmp = new Float32Array(W * H); for (let p = 0; p < 2; p++){ for (let j = 0; j < H; j++) for (let i = 0; i < W; i++){ const a = j * W; tmp[a + i] = (hgt[a + Math.max(0, i - 1)] + hgt[a + i] * 2 + hgt[a + Math.min(W - 1, i + 1)]) / 4; } for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) hgt[j * W + i] = (tmp[Math.max(0, j - 1) * W + i] + tmp[j * W + i] * 2 + tmp[Math.min(H - 1, j + 1) * W + i]) / 4; }
    const tx = new T.DataTexture(hgt, W, H, T.RedFormat, T.FloatType); tx.minFilter = tx.magFilter = T.LinearFilter; tx.flipY = false; tx.needsUpdate = true; S.trash.push(tx); S.cv.dataset.max = Math.max(...Array.from({ length:2000 }, (_, i) => hgt[Math.floor(i / 2000 * W * H)])).toFixed(3);
    const hs = new T.Vector2((X1 - X0) / 2, H * sy / 2), U = { uH:{ value:tx }, uS:{ value:new T.Vector2(X1 - X0, H * sy) }, uPx:{ value:sx }, uL:{ value:new T.Vector3() }, uF:{ value:0 }, uK:{ value:0 } };
    const m = new T.ShaderMaterial({ uniforms:U, vertexShader:'varying vec2 vU; varying vec3 vP; void main(){ vU = vec2(uv.x, 1. - uv.y); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader:`precision highp float; varying vec2 vU; varying vec3 vP; uniform sampler2D uH; uniform vec2 uS; uniform float uPx, uF, uK; uniform vec3 uL; ${NOISE}
        float ht(vec2 u){ return texture2D(uH, u).r; }
        void main(){ vec2 e = vec2(uPx) / uS; float h = ht(vU), hx = (ht(vU + vec2(e.x, 0.)) - ht(vU - vec2(e.x, 0.))) / (2. * uPx), hy = (ht(vU - vec2(0., e.y)) - ht(vU + vec2(0., e.y))) / (2. * uPx);
          vec3 p = vec3(vP.xy, h), n = normalize(vec3(-hx, -hy, 1.)), d = uL - p; float D = length(d); vec3 l = d / D;
          // 光のほうへ、高さの絵の上を歩いて、さえぎる山がないか調べる
          float sh = 1., mx = (.05 - h) / max(l.z, .02) , len = min(mx, .62), j = h1(floor(gl_FragCoord.xyz)); for (int i = 0; i < 46; i++){ float s = len * pow((float(i) + .25 + .5 * j) / 46., 1.35) + uPx * 1.2; vec3 q = p + l * s; float o = ht(vU + vec2(q.x - p.x, -(q.y - p.y)) / uS) - q.z; sh = min(sh, 1. - smoothstep(-.012 * s, .020 * s + .0006, o)); }
          float ao = 0.; for (int i = 0; i < 8; i++){ float a = float(i) * .785 + .3; vec2 o = vec2(cos(a), sin(a)); ao += max(0., ht(vU + o * .018 / uS) - h) + .6 * max(0., ht(vU + o * .05 / uS) - h); } ao = exp(-ao * 5.);
          float lam = max(0., dot(n, l)), fall = 1. / (.35 + D * D * .30);
          vec3 alb = vec3(.86, .85, .825) * (.97 + .05 * vn(vec3(vP.xy * 9., 1.)));
          vec3 warm = vec3(1., .80, .56), c = alb * warm * lam * sh * fall * uK;          // 横からの低い光
          c += alb * uF * (.88 + .12 * n.z) * mix(1., ao, .25) * vec3(.98, .99, 1.);        // 正面の光。どこも同じ明るさにする
          c += alb * vec3(.105, .135, .185) * ao * (.8 + .2 * n.y) * (1. - uF * .9) + alb * warm * .07 * uK * fall * ao * max(0., dot(n, normalize(vec3(-l.x, .3, .8))));
          c = 1. - exp(-c * 1.35); c += (h1(gl_FragCoord.xyz) - .5) * .012; gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>
        }`.replace('gl_FragColor = vec4(c, 1.); #include', 'gl_FragColor = vec4(c, 1.);\n #include') });
    const wall = new T.Mesh(new T.PlaneGeometry(X1 - X0, H * sy), m); if (nar) wall.position.y = 0; S.scene.add(wall);
    finish(S, { vig:'rgba(20,16,12,.22)', grain:.02 });
    // 光の道：左の低い所 → 正面（絵が消える）→ 左の低い所（絵が出る）→ 上を回って右 → 左へもどる
    const LOOP = 15;
    S.frame = (dt, t0) => { const t = t0 % LOOP, f = track([[0, 0], [.9, 0], [2.3, 1, ease.inOutSine], [3.2, 1], [4.9, 0, ease.inOutSine], [15, 0]], t), a = track([[0, 2.86], [4.9, 2.86], [6.6, 2.76, ease.inOutSine], [9.9, .40, ease.inOutCubic], [11.6, .34, ease.inOutSine], [15, 2.86, ease.inOutCubic]], t), el2 = track([[0, 9], [6.6, 10, ease.inOutSine], [8.2, 20, ease.inOutSine], [9.9, 10, ease.inOutSine], [11.6, 10], [13.3, 20, ease.inOutSine], [15, 9, ease.inOutSine]], t) * PI / 180, r = nar ? 1.9 : 2.5; U.uF.value = f * .93; U.uK.value = (1 - f) * (nar ? 5.4 : 6.8) * (1 - .3 * Math.sin(a)); U.uL.value.set(Math.cos(a) * r * Math.cos(el2) + (nar ? 0 : .1), Math.sin(a) * r * Math.cos(el2), Math.sin(el2) * r);
      say(f > (t < 2.8 ? .93 : .80) ? '正面からの光。彫りが、ほとんど見えない' : f > .02 ? (t < 2.8 ? '光を正面へ回すと、絵がうすれていく' : '光を横へたおす。彫りの影がのびる') : a > 2.2 ? '左からの低い光。船と波がうかぶ' : a < .9 ? '光は右から。山と谷の明暗が入れ替わる' : '光が上を回り、影の向きも回る'); };
  }, { orbit:false, sun:false, cam:[0, 0, 6], target:[0, 0, 0], fov:nar ? 19 : 16.2, fit:nar ? .5 : 1.9, still:5.6, bg:'#d9d6cf', cls:'mx-d-light-relief', label:'白い石こうの壁。正面の光では平らに見え、横からの低い光で、帆を張った船と大波の彫りが影になってうかび上がる' }); },
  recipe:[['時間', '1周15秒。0.9〜2.3秒で正面の光へ、3.2〜4.9秒で低い光へもどす。9.9秒までに上を回って右へ'], ['光の高さ', '低い光は壁から約9〜11度。上を回る時だけ20度まで上げる'], ['彫りの深さ', '画面の横はば約3に対して、いちばん高い所でも約0.05（およそ60分の1）'], ['影', '光のほうへ46歩たどり、途中に高い所があれば影にする。遠い影ほど、ふちをぼかす'], ['色', '石こう (.86, .85, .825)、低い光は (1, .80, .56) のあたたかい色、影の中は弱い青'], ['表面', '3つの細かさのむらを足し、最後に角を2回ならす。手でみがいた感じになる'], ['カメラ', '真正面、画角16.2度。動かさない']],
  reduce:'左からの低い光で船がうかんだ、5.6秒の1枚で止めます。',
  prompt:`three.js（WebGL）で、白い石こうの壁に浅く彫った絵が、光の向きだけで現れたり消えたりする場面を作ってください。1周15秒、カメラは真正面で固定。
・絵：帆を張った木の船が右寄り、下の4割は重なる大波（波ごとに6本ほどの筋）、上に渦の雲3つと鳥4羽。色は塗らず、全部同じ白い石こうにする。
・作り方：はじめに「高さの絵」を1枚作る（横1400×たて760、浮動小数）。船・波・雲・鳥を、ふちが丸い盛り上がりとして高さで描く。いちばん高い所でも、画面の横はばの60分の1。重なる物は、手前ほど高くする。細かいざらつきを足し、最後に全体を少しならして角を丸める。
・明るさ：板1枚のシェーダーで、高さの絵から面の向きを計算する。光のほうへ46歩たどり、途中に高い所があれば影にする。影は遠いほど、ふちをぼかす。へこみは少し暗くする。
・光（いちばん大事）：あたたかい白（1, .80, .56）の灯り1つ。壁から約10度の低い所に置き、近い側が明るく遠い側が暗くなるようにする。影の中は弱い青い光だけ。正面の光の時は、どこも同じ明るさにする。
・動き：0秒は左からの低い光で絵が見えている → 2.3秒までに正面の光へ変え、絵を消す → 3.2秒まで止める → 4.9秒までに左の低い光へもどし、絵をうかび上がらせて約1.5秒見せる → 9.9秒までに光が上を回って右へ行き、影の向きが逆になる → 15秒までに左へもどる。
・背景は壁そのもの（うすい灰色 #d9d6cf）。ほかに物を置かない。
・スマホ：たて長の高さの絵を別に作り、船を中央に置く。絵を8割に縮め、船の首と尾まで画面に入れる。
・動きを減らす設定：左からの低い光で、船が見える1枚で止める。`,
  code:`// 高さの絵 uH だけで、面の向きと影を作る（形は板1枚）
vec3 n = normalize(vec3(-dhdx, -dhdy, 1.0));
vec3 p = vec3(pos.xy, height(uv)), l = normalize(lightPos - p);
float shadow = 1.0;
for (int i = 0; i < 46; i++){                       // 光のほうへ少しずつ進む
  float s = len * pow((float(i) + .5) / 46.0, 1.35);
  float over = height(uvAt(p + l * s)) - (p + l * s).z;   // 途中の彫りが、光の道より高いか
  shadow = min(shadow, 1.0 - smoothstep(-.012 * s, .020 * s + .0006, over));
}
color = plaster * warm * max(0.0, dot(n, l)) * shadow; // l が低いほど、浅い彫りでも長い影になる`,
});

/* ---------- 切り子の玉が、部屋に虹をまく ---------- 日ざしの束を、面から面へ1本ずつ屈折させて壁まで追う。虹の場所・形・色は、全部その計算の結果 */
items.push({ id:'crystal', name:'ねじれた糸がもどり、ガラスの虹が部屋を走る', en:'Rainbows from a Hanging Crystal', h:480, wide:true, tags:['3D', 'ガラス', '虹', '屈折'],
  desc:'日の当たる窓辺で、ガラスの玉が糸のねじれで回っています。切り子の面が日ざしを1本ずつ曲げ、壁に小さな虹をまきます。<b>糸がねじれきると虹もいっせいに止まり、次の瞬間、逆へ流れだします</b>。虹は絵ではなく、光の道を壁まで計算した結果です。宝石・香水・ガラス器や、朝の部屋を見せたい画面に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T, G } = S; lab(S, {}); S.tone = T.NoToneMapping; S.exposure = 1; const say = caption(S, '#f4f1ea');
    // 玉の形：切り落とす平面（向きと距離）を並べ、のこった所を面にする
    const V = (a, e) => [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], PLN = [], RAD = .215, JT = rng(17), ring = (n, e, d, o) => { for (let i = 0; i < n; i++) PLN.push([...V((i + o + (JT() - .5) * .30) / n * TAU, e + (JT() - .5) * .16), d * RAD]); };   // 手で切ったように、向きを少しずつずらす（虹の並びが45度ごとにくり返さない）
    ring(8, 1.08, .95, 0); ring(8, .66, .91, .5); ring(8, .20, .90, 0); ring(8, -.28, .93, .5); ring(8, -.72, 1.02, 0); ring(8, -1.08, 1.17, .5);
    const N = PLN.length, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const clip = (P, f) => { const o = []; for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], x = f(a), y = f(b); if (x <= 0) o.push(a); if ((x < 0 && y > 0) || (x > 0 && y < 0)){ const k = x / (x - y); o.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]); } } return o; };
    const FACE = PLN.map((p, i) => { const n = p, u = Math.abs(n[1]) > .9 ? [1, 0, 0] : [0, 1, 0], c = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]], l = Math.hypot(...c), a = c.map(x => x / l), b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]; let P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => [0, 1, 2].map(k => n[k] * p[3] + a[k] * s + b[k] * t)); PLN.forEach((q, j) => { if (j !== i) P = clip(P, (v) => dot(q, v) - q[3]); }); return P; });
    // 場所：玉は壁から 1.25。日ざしは、右上の手前から
    const Q = new T.Vector3(nar ? .40 : .66, nar ? .46 : .22, 1.25), sd = [-.47, -.27, -.84], sl = Math.hypot(...sd); sd.forEach((x, i) => { sd[i] = x / sl; }); const sh = [Q.x + sd[0] / -sd[2] * Q.z, Q.y + sd[1] / -sd[2] * Q.z];
    const BX = nar ? 1.25 : 2.1, BY = nar ? 1.95 : 1.15, rt = new T.WebGLRenderTarget(nar ? 760 : 1160, nar ? 1186 : 636, { type:T.HalfFloatType, depthBuffer:false, samples:4 }); S.trash.push(rt);
    const MAXV = 150000, pos = new Float32Array(MAXV * 3), col = new Float32Array(MAXV * 4), bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); bg.setAttribute('aC', new T.BufferAttribute(col, 4).setUsage(T.DynamicDrawUsage));
    const bm = new T.Mesh(bg, new T.ShaderMaterial({ side:T.DoubleSide, depthTest:false, depthWrite:false, transparent:true, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneFactor, blendSrcAlpha:T.OneFactor, blendDstAlpha:T.OneFactor, vertexShader:`attribute vec4 aC; varying vec4 vC; void main(){ vC = aC; gl_Position = vec4(position.x / ${BX.toFixed(3)}, position.y / ${BY.toFixed(3)}, 0., 1.); }`, fragmentShader:'varying vec4 vC; void main(){ gl_FragColor = vC; }' })); bm.frustumCulled = false; const bs = new T.Scene(), bc = new T.Camera(); bs.add(bm);
    // 光の色を14に分ける。足すと白
    const NL = 14, LAM = Array.from({ length:NL }, (_, i) => { const x = (i + .5) / NL, g = (m, w) => Math.exp(-Math.pow((x - m) / w, 2)); return { n:1.565 + .072 * Math.pow(x, 1.25), c:[g(.14, .20) + .16 * g(.98, .10), g(.42, .165), g(.76, .17)] }; }), sum = [0, 1, 2].map(k => LAM.reduce((s, l) => s + l.c[k], 0)); LAM.forEach(l => { l.c = l.c.map((x, k) => x / sum[k]); });
    const refr = (d, n, e) => { const c = -dot(d, n), k = 1 - e * e * (1 - c * c); if (k < 0) return null; const m = e * c - Math.sqrt(k); return [d[0] * e + n[0] * m, d[1] * e + n[1] * m, d[2] * e + n[2] * m]; }, fres = (c, n) => { const r0 = Math.pow((n - 1) / (n + 1), 2); return r0 + (1 - r0) * Math.pow(1 - c, 5); }, area = (P) => { let a = 0; for (let i = 1; i < P.length - 1; i++) a += (P[i][0] - P[0][0]) * (P[i + 1][1] - P[0][1]) - (P[i + 1][0] - P[0][0]) * (P[i][1] - P[0][1]); return Math.abs(a) / 2; }, area3 = (P) => { let x = 0, y = 0, z = 0; for (let i = 1; i < P.length - 1; i++){ const a = P[i], b = P[i + 1], o = P[0], u = a[0] - o[0], v = a[1] - o[1], w = a[2] - o[2], p = b[0] - o[0], q = b[1] - o[1], r = b[2] - o[2]; x += v * r - w * q; y += w * p - u * r; z += u * q - v * p; } return Math.hypot(x, y, z) / 2; };
    // clip と同じ。平面 x·a + y·b + z·c + k > 0 の側を切る（面がかからなければ、作り直さない）
    const DV = new Float64Array(64), cutBy = (P, a, b, c, k) => { const n = P.length; let any = false; for (let i = 0; i < n; i++){ const v = P[i]; if ((DV[i] = v[0] * a + v[1] * b + v[2] * c + k) > 0) any = true; } if (!any) return P; const o = []; for (let i = 0; i < n; i++){ const j = i + 1 < n ? i + 1 : 0, x = DV[i], y = DV[j], u = P[i], v = P[j]; if (x <= 0) o.push(u); if ((x < 0 && y > 0) || (x > 0 && y < 0)){ const q = x / (x - y); o.push([u[0] + (v[0] - u[0]) * q, u[1] + (v[1] - u[1]) * q, u[2] + (v[2] - u[2]) * q]); } } return o; };
    let nv = 0; const tri = (P, c, a) => { for (let i = 1; i < P.length - 1; i++) for (const v of [P[0], P[i], P[i + 1]]){ if (nv >= MAXV) return; const j = nv++; pos[j * 3] = v[0]; pos[j * 3 + 1] = v[1]; col[j * 4] = c[0]; col[j * 4 + 1] = c[1]; col[j * 4 + 2] = c[2]; col[j * 4 + 3] = a; } };
     const beams = (ang) => { nv = 0; const ca = Math.cos(ang), sa = Math.sin(ang), s = [sd[0] * ca - sd[2] * sa, sd[1], sd[0] * sa + sd[2] * ca], W = (v) => [v[0] * ca + v[2] * sa, v[1], -v[0] * sa + v[2] * ca], mid = LAM[7].n;
      const emit = (P, path, flux) => { let prev = null; for (const L of LAM){ let d = refr(s, PLN[path[0]], 1 / L.n), R = P; if (!d) return; for (let i = 1; i < path.length; i++){ const q = PLN[path[i]], nd = dot(q, d); if (nd <= .01) return; R = R.map(p => { const t = (q[3] - dot(q, p)) / nd; return [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t]; }); if (i < path.length - 1) d = [d[0] - 2 * nd * q[0], d[1] - 2 * nd * q[1], d[2] - 2 * nd * q[2]]; else d = refr(d, [-q[0], -q[1], -q[2]], L.n); } if (!d) continue; const w = W(d); if (w[2] > -.12) continue; const X = R.map(p => { const z = W(p), t = (Q.z + z[2]) / -w[2]; return [Q.x + z[0] + w[0] * t, Q.y + z[1] + w[1] * t]; }); if (!X.some(p => Math.abs(p[0]) < BX && Math.abs(p[1]) < BY)) continue; const a = area(X); if (a < 1e-6) continue; const k = Math.min(flux / a, 5); // 色が大きく広がる束は、となりの色との間も埋める（すじに分かれて見えないように）
        const m = prev ? clamp(Math.ceil(Math.hypot(X[0][0] - prev[0][0], X[0][1] - prev[0][1]) / Math.max(.012, Math.sqrt(a) * .16)), 1, 9) : 1; for (let q = 0; q < m; q++){ const u = q / m; tri(q ? X.map((p, i) => [lerp(p[0], prev[i][0], u), lerp(p[1], prev[i][1], u)]) : X, [L.c[0] * k / m, L.c[1] * k / m, L.c[2] * k / m], 0); } prev = X; } };
      const go = (P, d, path, flux0, dep) => { const from = path[path.length - 1], A0 = area3(P) * Math.abs(dot(PLN[from], d)); if (A0 < 2e-6) return; const T1 = []; for (let b = 0; b < N; b++) if (b !== from){ const nd = dot(PLN[b], d); if (nd > 1e-3) { const q = PLN[b], a = new Array(P.length); for (let v = 0; v < P.length; v++) a[v] = (q[3] - q[0] * P[v][0] - q[1] * P[v][1] - q[2] * P[v][2]) / nd; T1.push([b, nd, a]); } }
        for (let v = 0, k = 0; v < P.length; v++){ let m = k; for (let i = k; i < T1.length; i++) if (T1[i][2][v] < T1[m][2][v]) m = i; let done = false; for (let i = 0; i < k; i++) if (T1[i][2][v] <= T1[m][2][v]) done = true; if (!done && m < T1.length){ const x = T1[k]; T1[k] = T1[m]; T1[m] = x; k++; } }
        for (const [b, nd, tb] of T1){ const qb = PLN[b]; let C = P; const cut = []; let out = false; for (const o of T1){ if (o[0] === b) continue; let lo = 0, hi = 0; for (let i = 0; i < tb.length; i++) if (tb[i] >= o[2][i]) hi++; else lo++; if (!lo){ out = true; break; } if (hi) cut.push(o); } if (out) continue; for (const [c, nc] of cut){ const qc = PLN[c]; C = cutBy(C, qc[0] / nc - qb[0] / nd, qc[1] / nc - qb[1] / nd, qc[2] / nc - qb[2] / nd, qb[3] / nd - qc[3] / nc); if (C.length < 3) break; } if (C.length < 3) continue; const f = flux0 * area3(C) * Math.abs(dot(PLN[from], d)) / A0; if (f < 6e-5) continue; const k = 1 - mid * mid * (1 - nd * nd), F = k <= 0 ? 1 : fres(Math.sqrt(k), mid); const E = C.map(p => { const t = (qb[3] - dot(qb, p)) / nd; return [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t]; });
          if (F < .97) OUT.push([path, b, C, f * (1 - F), E, d]); if (dep < 2 && F > .3 && f * F > 1.2e-4) go2(E, [d[0] - 2 * nd * qb[0], d[1] - 2 * nd * qb[1], d[2] - 2 * nd * qb[2]], [...path, b], f * F, dep + 1); } };
      const go2 = go, OUT = []; for (let a = 0; a < N; a++){ const c = -dot(PLN[a], s); if (c <= .02 || FACE[a].length < 3) continue; const d = refr(s, PLN[a], 1 / mid); tri(FACE[a].map(p => { const w = W(p), t = (Q.z + w[2]) / -sd[2]; return [Q.x + w[0] + sd[0] * t, Q.y + w[1] + sd[1] * t]; }), [0, 0, 0], 1); go(FACE[a], d, [a], area3(FACE[a]) * c * (1 - fres(c, mid)) / -sd[2], 0); }
      // 中で反射した束は、入った面の上の形にもどしてから、色ごとに追い直す
      for (const [path, b, C, f, E, d] of OUT){ const q = PLN[b], o = refr(d, [-q[0], -q[1], -q[2]], mid); if (!o) continue; const w = W(o); if (w[2] > -.10) continue; const z = W(E[0]), t = (Q.z + z[2]) / -w[2]; if (Math.abs(Q.x + z[0] + w[0] * t) > BX * 1.5 || Math.abs(Q.y + z[1] + w[1] * t) > BY * 1.6) continue;  let P = C; for (let i = path.length - 1; i > 0; i--){ let d = refr(s, PLN[path[0]], 1 / mid); for (let k = 1; k < i; k++){ const q = PLN[path[k]], nd = dot(q, d); d = [d[0] - 2 * nd * q[0], d[1] - 2 * nd * q[1], d[2] - 2 * nd * q[2]]; } const q = PLN[path[i - 1]], nd = dot(q, d); P = P.map(p => { const t = (q[3] - dot(q, p)) / nd; return [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t]; }); } emit(P, [...path, b], f); }
      bg.setDrawRange(0, nv); bg.attributes.position.clearUpdateRanges(); bg.attributes.position.addUpdateRange(0, nv * 3); bg.attributes.aC.clearUpdateRanges(); bg.attributes.aC.addUpdateRange(0, nv * 4); bg.attributes.position.needsUpdate = bg.attributes.aC.needsUpdate = true; };
    // 壁の見え方：ガラスの中に映る壁も、同じ式を使う
    // 日なた：大きな格子窓を通った日ざし。上と右は画面の外へ続く。窓は遠いので、ふちも、外の木の葉の影も、やわらかい。はじめに1枚だけ計算しておく
    const MW = 512, MH = 384, SX = 2.6, SY = 2.0, md = new Uint8Array(MW * MH), LV = [], RL = rng(31), PL = nar ? .27 : .36, PB = nar ? .40 : .50, PA = nar ? .50 : .66, PC = nar ? .56 : .60;
    for (const [x, y, a, n] of nar ? [[.95, .95, 3.5, 9], [.9, .30, 3.0, 7]] : [[1.7, .95, 3.55, 11], [1.75, .35, 3.05, 10], [.75, 1.05, 3.9, 6]]) for (let i = 0; i < n; i++){ const k = i * .105, b = a + .25 * Math.sin(i * .9), q = b + (i % 2 ? 1 : -1) * (.75 + .3 * RL()); LV.push([x + Math.cos(b) * k + Math.cos(q) * .07, y + Math.sin(b) * k + Math.sin(q) * .07, Math.cos(q), Math.sin(q), .085 + .03 * RL(), .030 + .010 * RL()]); }
    for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++){ const x = ((i + .5) / MW * 2 - 1) * SX, y = ((j + .5) / MH * 2 - 1) * SY, u = x - sh[0] + PL, v = y - sh[1] - (x - sh[0]) * .16 + PB, bar = (q, w) => { const k = Math.round(q / w); return k < 1 ? 1 : sm(-.018, .018, Math.abs(q - k * w) - .024); }; let m = sm(-.02, .02, u) * sm(-.02, .02, v) * (nar ? sm(-.02, .02, PC * 2 - v) : 1) * bar(u, PA) * bar(v, PC); if (m > .004) for (const [a, b, c, s, l, w] of LV){ const dx = x - a, dy = y - b, p = (dx * c + dy * s) / l, q = (dy * c - dx * s) / w, r = p * p + q * q; if (r < 5) m *= 1 - .62 * sm(2.4, .2, r); } md[j * MW + i] = m * 255; }
    const mt0 = new T.DataTexture(md, MW, MH, T.RedFormat); mt0.minFilter = mt0.magFilter = T.LinearFilter; mt0.unpackAlignment = 1; mt0.needsUpdate = true; S.trash.push(mt0);
    let y0 = 9, y1 = -9; FACE.forEach(P => P.forEach(v => { y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]); })); const cE = Math.sqrt(1 - sd[1] * sd[1]), SU = [-sd[0] * sd[1] / cE, cE, -sd[2] * sd[1] / cE], SW = [RAD * .93, (y0 + y1) / 2 * cE, (y1 - y0) / 2 * cE];   // 日ざしから見た玉の、幅・中心・高さ
    const WALL = `uniform sampler2D uB, uDay; vec3 wall(vec2 p){ vec2 q = p / vec2(${(BX * 2).toFixed(3)}, ${(BY * 2).toFixed(3)}) + .5; vec4 b = vec4(0.); vec2 e = vec2(.0042) / vec2(${(BX * 2).toFixed(3)}, ${(BY * 2).toFixed(3)}); for (int i = 0; i < 9; i++){ vec2 o = vec2(float(i - (i / 3) * 3) - 1., float(i / 3) - 1.); b += texture2D(uB, q + o * e) * (o.x == 0. ? 2. : 1.) * (o.y == 0. ? 2. : 1.); } b /= 16.;/*9*/ if (abs(q.x - .5) > .5 || abs(q.y - .5) > .5) b = vec4(0.);
      vec2 w = p - vec2(${sh[0].toFixed(3)}, ${sh[1].toFixed(3)}); float m = texture2D(uDay, p / vec2(${(SX * 2).toFixed(2)}, ${(SY * 2).toFixed(2)}) + .5).r; vec3 o = vec3(p, 0.) - vec3(${Q.toArray().map(v => v.toFixed(3))}); float al = dot(o, vec3(${sd.map(v => v.toFixed(4))})), ry = dot(o - vec3(${sd.map(v => v.toFixed(4))}) * al, vec3(${SU.map(v => v.toFixed(4))})), rx = sqrt(max(0., dot(o, o) - al * al - ry * ry)), yy = (ry - ${SW[1].toFixed(3)}) / ${SW[2].toFixed(3)}, rr = length(vec2(rx / (${SW[0].toFixed(3)} * (1. - .20 * smoothstep(.1, -1.1, yy))), yy)); // 玉の影：日ざしの線からの近さを、玉のたて長の形ではかる。ふちはやわらかく、まん中は、すけた光で少し明るい
      m *= 1. - smoothstep(1.13, .82, rr) * (.78 + .16 * smoothstep(.3, .9, rr)); m *= 1. - .55 * smoothstep(.016, .002, abs(w.x)) * smoothstep(.20, .26, w.y); 
      float g = exp(-dot(w, w) * .55); vec3 alb = vec3(.60, .69, .60) * (.93 + .10 * vn(vec3(p * 5., 2.)) + .06 * vn(vec3(p * 26., 7.)));
      vec3 amb = vec3(.150, .180, .205) * (.62 + .30 * smoothstep(-1.3, 1.2, p.x)) + vec3(.10, .085, .06) * g; return alb * (amb + vec3(1., .84, .62) * 1.32 * m + vec3(1.06, 1., .98) * 6.4 * b.rgb); }`;
    const WALL1 = WALL.replace(/vec4 b = vec4\(0\.\);[\s\S]*?\/\*9\*\//, 'vec4 b = texture2D(uB, q);');   // ガラスの中に映る方は、ぼかしを省いて軽くする
    const vs = 'varying vec3 vP; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }', end = 'c = 1. - exp(-c * 1.55); c += (h1(gl_FragCoord.xyz) - .5) * .012; gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n';
    const wl = new T.Mesh(new T.PlaneGeometry(9, 7), new T.ShaderMaterial({ uniforms:{ uB:{ value:rt.texture }, uDay:{ value:mt0 } }, vertexShader:vs, fragmentShader:'varying vec3 vP; varying vec3 vN;' + NOISE + WALL + 'void main(){ vec3 c = wall(vP.xy); ' + end + '}' })); S.scene.add(wl);
    // ガラス：見る向きの線を、中で4回まで折り返しながら追う（赤・緑・青を別々に）
    const gp = [], gn = []; FACE.forEach((P, i) => { for (let k = 1; k < P.length - 1; k++) for (const v of [P[0], P[k], P[k + 1]]){ gp.push(...v); gn.push(PLN[i][0], PLN[i][1], PLN[i][2]); } }); const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(gp, 3)); gg.setAttribute('normal', new T.Float32BufferAttribute(gn, 3));
    const gm = new T.ShaderMaterial({ side:T.DoubleSide, uniforms:{ uB:{ value:rt.texture }, uDay:{ value:mt0 }, uP:{ value:PLN.map(p => new T.Vector4(...p)) }, uM:{ value:new T.Matrix3() }, uQ:{ value:Q } }, vertexShader:vs, fragmentShader:'varying vec3 vP; varying vec3 vN; uniform vec4 uP[' + N + ']; uniform mat3 uM; uniform vec3 uQ;' + NOISE + WALL1 + `
      vec3 room(vec3 o, vec3 d){ if (d.z < -.02){ vec2 p = o.xy + d.xy * (-o.z / d.z); return wall(clamp(p, vec2(-3.), vec2(3.))) * exp(-.02 * dot(p, p)); }
        vec3 c = mix(vec3(.20, .215, .22), vec3(.46, .46, .43), smoothstep(-.6, .7, d.y)); vec3 s = vec3(${(-sd[0]).toFixed(4)}, ${(-sd[1]).toFixed(4)}, ${(-sd[2]).toFixed(4)}); vec2 w = d.xy / max(d.z, .05) - s.xy / s.z; float k = smoothstep(.02, 0., abs(w.x) - .62) * smoothstep(.02, 0., abs(w.y) - .80) * (1. - smoothstep(.016, .01, abs(w.y - .17))); c += k * vec3(1.7, 1.9, 2.1); vec2 w2 = d.xy / max(d.z, .05) - vec2(-1.3, .25); c += smoothstep(.04, 0., abs(w2.x) - .26) * smoothstep(.04, 0., abs(w2.y) - .5) * vec3(1.0, 1.15, 1.3); c += vec3(1., .88, .70) * 26. * smoothstep(.9975, .9995, dot(d, s)); return c; }
      float fr(float c, float n){ float r = (n - 1.) / (n + 1.); r *= r; return r + (1. - r) * pow(1. - c, 5.); }
      vec3 path(vec3 o, vec3 d, float n){ vec3 acc = vec3(0.); float w = 1.; for (int b = 0; b < 4; b++){ float t = 9.; vec3 m = vec3(0.); for (int i = 0; i < ${N}; i++){ float k = dot(uP[i].xyz, d); if (k > 1e-4){ float q = (uP[i].w - dot(uP[i].xyz, o)) / k; if (q < t){ t = q; m = uP[i].xyz; } } } o += d * t; w *= exp(-t * .35); vec3 r = refract(d, -m, n); if (dot(r, r) > .1){ float f = fr(dot(r, m), n); vec3 wo = o * uM + uQ, wd = r * uM; acc += w * (1. - f) * room(wo, wd); w *= f; } d = reflect(d, m); if (w < .03) break; } return acc + w * vec3(.34, .37, .36); }   // 追いきれなかった光も、部屋の明るさとして足す（まっ黒な面を作らない）
      // 面と面の境までの近さ（ふちの、すけた厚みと、細い光る線に使う）
      vec4 rim(vec3 o, vec3 n){ vec4 m = vec4(0., 0., 0., 9.); for (int i = 0; i < ${N}; i++){ float c = dot(uP[i].xyz, n); if (c < .999){ float q = (uP[i].w - dot(uP[i].xyz, o)) / sqrt(1. - c * c); if (q < m.w) m = vec4(uP[i].xyz, q); } } return m; }
      void main(){ vec3 v = normalize(vP - cameraPosition), nn = normalize(vN); float ci = max(0., -dot(v, nn)); vec3 lo = uM * (vP - uQ), ld = uM * v, ln = uM * nn; vec3 c; c.r = path(lo, refract(ld, ln, 1. / 1.580), 1.580).r; c.g = path(lo, refract(ld, ln, 1. / 1.598), 1.598).g; c.b = path(lo, refract(ld, ln, 1. / 1.616), 1.616).b; float f = fr(ci, 1.59); c = c * (1. - f) + room(vP, reflect(v, nn)) * f; vec4 e = rim(lo, ln); vec3 bv = normalize(nn + e.xyz * uM), rb = reflect(v, bv); float gl = max(0., dot(rb, vec3(${(-sd[0]).toFixed(4)}, ${(-sd[1]).toFixed(4)}, ${(-sd[2]).toFixed(4)}))); c = mix(c, vec3(.58, .66, .64), .26 * smoothstep(.016, .002, e.w)); c = mix(c, room(vP, rb) * 1.05 + vec3(1., .96, .88) * (.9 * pow(gl, 5.) + 3. * pow(gl, 40.)), .80 * smoothstep(.0034, .0010, e.w)); /* 角の細い面は、となりの面との中間の向きで部屋と日ざしを映す */ ` + end + '}' });
    const gl = new T.Mesh(gg, gm), hang = new T.Group(); gl.position.copy(Q); S.scene.add(gl, hang); hang.position.copy(Q);
    // 金具と糸
    let topY = 0; FACE.forEach(P => P.forEach(v => { topY = Math.max(topY, v[1]); })); const mt = (c) => new T.ShaderMaterial({ vertexShader:vs, fragmentShader:'varying vec3 vP; varying vec3 vN;' + NOISE + `void main(){ vec3 n = normalize(vN), v = normalize(vP - cameraPosition), r = reflect(v, n), s = vec3(${(-sd[0]).toFixed(4)}, ${(-sd[1]).toFixed(4)}, ${(-sd[2]).toFixed(4)}); vec3 c = vec3(${c}) * (.10 + 1.3 * max(0., dot(n, s)) + 5. * pow(max(0., dot(r, s)), 24.) + .35 * smoothstep(-.2, .8, r.y)); ` + end + '}' }), brass = mt('.80, .55, .24');
    const cap = new T.Mesh(new T.CylinderGeometry(.014, .034, .030, 24), brass); cap.position.y = topY - .004; const rg = new T.Mesh(new T.TorusGeometry(.017, .0038, 10, 28), brass); rg.position.y = topY + .028; hang.add(cap, rg); const th = new T.Mesh(new T.CylinderGeometry(.0026, .0026, 2.2, 8), mt('.75, .72, .66')); th.position.y = topY + .044 + 1.1; hang.add(th);
    S.sun && (S.sun.visible = false);
    finish(S, { vig:'rgba(8,14,20,.40)', grain:.022 });
    // ねじれた糸：角度は ±A をサインで往復する。両はしで一瞬止まり、逆へ回りだす
    const LOOP = 16, A = 1.55, w = TAU / LOOP;
    S.frame = (dt, t0) => { const t = t0 % LOOP, an = .42 + A * Math.sin(w * t + .5), sp = Math.abs(Math.cos(w * t + .5)), slow = Math.sin(w * t + .5) * Math.cos(w * t + .5) > 0; beams(an); gl.rotation.y = hang.rotation.y = an; gm.uniforms.uM.value.setFromMatrix4(new T.Matrix4().makeRotationY(-an));
      const r = G.r; r.setRenderTarget(rt); const sci = r.getScissorTest(); r.setScissorTest(false); const c0 = r.getClearColor(new T.Color()), a0 = r.getClearAlpha(); r.setClearColor(0, 0); r.clear(); r.render(bs, bc); r.setRenderTarget(null); r.setClearColor(c0, a0); r.setScissorTest(sci);
      say(sp < .30 ? '糸がねじれきって、止まる。虹も止まる' : sp > .8 ? 'ガラスが回ると、壁の虹がいっせいに走る' : slow ? '回るのが、ゆっくりになっていく' : '糸がもどりはじめ、虹が逆へ流れる'); };   // slow：角度の速さが、いま小さくなっているか（回る向きとは別）
  }, { orbit:false, sun:false, cam:nar ? [.02, .10, 4.6] : [.06, .04, 4.3], target:nar ? [-.02, -.02, 0] : [.05, -.02, 0], fov:nar ? 34 : 23.5, fit:nar ? .69 : 1.9, still:2.9, bg:'#5f6c6e', cls:'mx-d-light-cry', label:'格子窓の日なたの前につるした多面体のガラス。糸のねじれで回り、灰緑の壁に散らばる虹の光がいっせいに走っては止まる' }); },
  recipe:[['時間', '1周16秒。角度は、まん中から±約89度を行ったり来たり。2.8秒と10.8秒で止まり、逆へ回る'], ['玉の形', '高さをかえた8枚ずつの面を6段、合わせて48枚。半径は約0.21。平面で切り落として作る。手で切ったように、面の向きを最大5度ほどずらす（虹の並びがくり返さない）'], ['ガラス', '光の曲がりやすさ（屈折率）は、赤 1.565 〜 紫 約1.63。色の分かれ方は、本物の鉛ガラスより大きくした。玉の中に見える色は、すき通って見えるよう、その半分ほどにおさえる'], ['虹', '日ざしの束を14色に分け、面から面へ追う。中での反射は2回まで。束が広がるほど、暗くする'], ['日ざし', '右上の手前から（-.47, -.27, -.84）。壁には、画面の外まで続く大きな格子窓の日なた（1ます 0.66×0.60、色 (1, .84, .62)）と、葉の影、玉と同じたて長の影、糸の影が落ちる'], ['壁', '玉の1.25うしろ。灰みの緑 (.60, .69, .60) の塗り壁。日かげは暗めにして、虹を目立たせる'], ['カメラ', 'ほぼ正面、画角23.5度。動かさない']],
  reduce:'糸がねじれきって虹が止まる、2.9秒の1枚で止めます。',
  prompt:`three.js で、窓辺につるした切り子のガラス玉が回り、壁に虹をまく場面を作ってください。1周16秒、カメラはほぼ正面で固定。
・主役：細い糸と真ちゅうの小さな金具でつるした、たて長のガラス玉。球を、高さのちがう6段×8枚＝48枚の平面で切り落とした形にする（1段ごとに半分ずらし、さらに面の向きを最大5度ほど不ぞろいにする）。画面の右寄り、壁から1.25手前に置く。玉の半径は約0.21。
・虹（いちばん大事）：絵や粒で描かず、光の道を計算する。面ごとに日ざしの束を作り、赤〜紫の14色に分けて屈折させる（屈折率は赤1.565〜紫1.63）。中を通って次の面に当たる形を切り出し、外へ出る向きを求め、壁に当たった所へ、その形を足し算で描く。明るさ＝束の光の量÷壁での広さ。中で反射してから出る束も2回まで追う。色と色の間は、形をなめらかにつないで埋める。
・ガラスの見え方：カメラからの線を玉の中で4回まで反射させながら追い、赤・緑・青を少しずつ違う屈折率（1.580・1.598・1.616）で計算する。追いきれずに残った光は、部屋の明るさとして足し、まっ黒な面を作らない。面と面の境は、うすい灰緑の厚みをぼかして付け、細い角だけが日ざしと窓を映して光るようにする（全部の境を同じ白い線にしない）。壁の虹・明るい窓・暗い部屋が、面ごとに細かく映るようにする。
・光：日ざしは右上の手前から1つ、あたたかい白。壁には、大きな格子窓の日なたを落とす。右と上は画面の外まで続け、日なたの形は少しななめにゆがめる。その中に、外の木の葉のぼけた影と、玉と糸の影を入れる。日なたと影のふちは、すべてやわらかくぼかす。玉の影は、玉と同じ、下がすぼまったたて長の形にし、まん中を少しだけ明るくする。日の当たらない所は、弱い青みの光だけ。
・壁：灰みの緑の塗り壁（.60, .69, .60）。細かいむらを付け、日の当たらない左と下は暗めにして、虹を目立たせる。ほかに物を置かない。
・動き：角度＝まん中±89度×サイン。糸のねじれのように、両はしでゆっくり止まり、逆へ回る。虹もいっせいに走り、止まり、逆へ流れる。
・カメラ：画角23.5度。スマホは画角34度で玉を右上に置き、日なたは上の半分に入れて、下の暗い壁に虹を見せる。
・動きを減らす設定：虹が止まった1枚で止める。`,
  code:`// 1つの面に入った日ざしの束を、色ごとに壁まで追う
for (const L of colors){                               // 赤〜紫の14色。L.n は屈折率
  const inside = refract(sun, faceA.normal, 1 / L.n);  // 入る時に曲がる
  const onB = polygon.map((p) => hitPlane(p, inside, faceB));   // 次の面に当たる形
  const out = refract(inside, negate(faceB.normal), L.n);        // 出る時に、もう一度曲がる
  if (!out) continue;                                  // 曲がりきれない光は、中で反射する
  const onWall = onB.map((p) => hitWall(p, out));
  drawAdd(onWall, L.color, flux / area(onWall));       // 広がるほど、うすくなる
}`,
});

/* ---------- 水鉢の一滴 ---------- 水面で折り返した日ざしが、土壁に丸い光を作る。水面の高さを計算し、その傾きで光を曲げて壁へ集める */
items.push({ id:'water', name:'水鉢に落ちた一滴が、壁の光をゆらす', en:'One Drop Shakes the Light on the Wall', h:480, wide:true, tags:['3D', '水', '反射', '土壁'],
  desc:'うす暗い部屋の水鉢に、日ざしが当たっています。水面で折り返した光が、土壁に丸く映ります。笹の葉の先で小さなしずくがふくらみ、<b>1つ落ちると、水ではかすかな波が、壁でははっきりした光の輪になって広がります</b>。カメラは、しずくがふくらんで落ちる間だけ葉先に寄り、輪が広がるのに合わせて引きます。うかんだ葉の影もいっしょにゆれ、やがて静かにもどります。宿・お茶・美容など、静かな時間を見せたい画面に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T, G } = S; lab(S, { ao:.4 }); S.tone = T.NoToneMapping; S.exposure = 1; const say = caption(S, '#f6ead6');
    envOf(S, '#54443a', '#2a1d14', [[[.5, .5, .75], [2.4, 3.2], '#ffe6c0', 3.2]]); S.scene.environmentIntensity = .30;
    const R = .42, WY = .235, Bx = nar ? .30 : .46, Bz = .92, s = [-.26, -.52, -.80], sl = Math.hypot(...s); s.forEach((x, i) => { s[i] = x / sl; }); const f3 = (a) => `vec3(${a.map(x => x.toFixed(4)).join(',')})`;
    // 水面：128×128 の波の計算。丸い鉢のふちで、はね返る
    const N = 128, dx = 2 * R / (N - 4), H = [new Float32Array(N * N), new Float32Array(N * N)], inside = new Uint8Array(N * N), tex = new Float32Array(N * N); for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) inside[j * N + i] = Math.hypot(i - N / 2 + .5, j - N / 2 + .5) * dx < R ? 1 : 0;
    let cur = 0; const C2 = Math.pow(.36 / 120 / dx, 2), wave = (k) => { const a = H[cur], b = H[1 - cur]; for (let j = 1; j < N - 1; j++) for (let i = 1, o = j * N + 1; i < N - 1; i++, o++) if (inside[o]){ const c = a[o], l = (inside[o - 1] ? a[o - 1] : c) + (inside[o + 1] ? a[o + 1] : c) + (inside[o - N] ? a[o - N] : c) + (inside[o + N] ? a[o + N] : c) - 4 * c; b[o] = c + (c - b[o]) * k + l * C2; } cur = 1 - cur; };
    const plop = (x, z, r, amp) => { for (const h of H) for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) if (inside[j * N + i]){ const q = Math.pow(Math.hypot((i - N / 2 + .5) * dx - x, (j - N / 2 + .5) * dx - z) / r, 2); h[j * N + i] += amp * (q - 1) * Math.exp(-q); } };
    const ht = new T.DataTexture(tex, N, N, T.RedFormat, T.FloatType); ht.minFilter = ht.magFilter = T.LinearFilter; S.trash.push(ht);
    // 水面 → 壁。水面の細かい網を、光が当たる場所へ動かして描く。網が縮んだ所ほど明るい
    const BX = nar ? 1.1 : 2.0, BY0 = .1, BY1 = 1.7, rt = new T.WebGLRenderTarget(nar ? 700 : 1100, nar ? 510 : 440, { type:T.HalfFloatType, depthBuffer:false, samples:4 }); S.trash.push(rt);
    const LX = -.13, LZ = .10, leafF = `float leaf(vec2 p){ p -= vec2(${LX}, ${LZ}); float c = cos(.7), k = sin(.7); p = mat2(c, k, -k, c) * p; p.y += .046; float r = length(p), a = atan(p.x, p.y); float R = .090 * (1. + .05 * sin(a * 9.) + .03 * sin(a * 23.)) * (1. - .30 * exp(-a * a * 160.)) * (1. - .16 * a * a); float d = min(R - r, (1.12 - abs(a)) * r * .8); d = max(d, min(.0042 - abs(p.x + p.y * p.y * 2.), min(p.y + .078, .02 - p.y))); return d; }`;
    const grid = new T.PlaneGeometry(2 * R, 2 * R, 190, 190), U = { uH:{ value:ht }, uB:{ value:rt.texture }, uTm:{ value:0 }, uTw:{ value:Array.from({ length:12 }, () => new T.Vector3()) } };
    const HT = `uniform sampler2D uH; uniform float uTm; float hgt(vec2 p){ return texture2D(uH, p / ${(N * dx).toFixed(5)} + .5).r; } vec2 slope(vec2 p){ float e = ${(dx * 1.1).toFixed(5)}; vec2 g = vec2(hgt(p + vec2(e, 0.)) - hgt(p - vec2(e, 0.)), hgt(p + vec2(0., e)) - hgt(p - vec2(0., e))) / (2. * e); return g + .0026 * vec2(cos(p.x * 9. + p.y * 5. + uTm * .9) + .6 * cos(p.x * 17. - p.y * 11. - uTm * 1.3), sin(p.y * 11. - p.x * 4. + uTm * .8) + .6 * cos(p.y * 19. + p.x * 8. + uTm * 1.1)); }`;
    const cm = new T.Mesh(grid, new T.ShaderMaterial({ uniforms:U, side:T.DoubleSide, depthTest:false, depthWrite:false, transparent:true, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneFactor, vertexShader:HT + `varying vec2 vO, vW; void main(){ vec2 p = vec2(position.x, -position.y); vO = p; vec2 g = slope(p); vec3 n = normalize(vec3(-g.x, 1., -g.y)), d = reflect(${f3(s)}, n); float t = -(${Bz.toFixed(3)} + p.y) / d.z; vW = vec2(${Bx.toFixed(3)} + p.x + d.x * t, ${WY.toFixed(3)} + d.y * t); gl_Position = vec4(vW.x / ${BX.toFixed(3)}, (vW.y - ${BY0.toFixed(2)}) / ${(BY1 - BY0).toFixed(2)} * 2. - 1., 0., 1.); }`,
      fragmentShader:leafF + `varying vec2 vO, vW; void main(){ float r = length(vO); float a0 = abs(dFdx(vO.x) * dFdy(vO.y) - dFdx(vO.y) * dFdy(vO.x)), a1 = abs(dFdx(vW.x) * dFdy(vW.y) - dFdx(vW.y) * dFdy(vW.x)); float k = min(a0 / max(a1, 1e-9), 7.) * smoothstep(${R.toFixed(3)}, ${(R - .022).toFixed(3)}, r + .014) * (1. - smoothstep(-.002, .002, leaf(vO))); gl_FragColor = vec4(vec3(k), 1.); }` })); cm.frustumCulled = false; const cs = new T.Scene(), cc = new T.Camera(); cs.add(cm);
    // 壁：わらを混ぜた土。水や床に映る時も、この式を使う
    const WALL = `uniform sampler2D uB; float straw(vec2 p){ float v = 0.; for (int k = 0; k < 2; k++){ vec2 c = floor(p), f = fract(p) - .5; float a = h1(vec3(c, 3.)) * 6.28, on = step(.62, h1(vec3(c, 8.))); vec2 o = vec2(h1(vec3(c, 1.)), h1(vec3(c, 2.))) * .4 - .2; f -= o; f = mat2(cos(a), -sin(a), sin(a), cos(a)) * f; v = max(v, on * smoothstep(.030, .012, abs(f.y + f.x * f.x * .3)) * smoothstep(.28, .22, abs(f.x))); p = p * 1.37 + 5.3; } return v; }
      vec3 wall(vec2 p, float blur){ vec2 e = vec2(.004 + blur) / vec2(${(BX * 2).toFixed(2)}, ${(BY1 - BY0).toFixed(2)}), q = vec2(p.x / ${(BX * 2).toFixed(2)} + .5, (p.y - ${BY0.toFixed(2)}) / ${(BY1 - BY0).toFixed(2)}); float b = 0.; for (int i = 0; i < 9; i++){ vec2 o = vec2(float(i - (i / 3) * 3) - 1., float(i / 3) - 1.); b += texture2D(uB, q + o * e).r * (o.x == 0. ? 2. : 1.) * (o.y == 0. ? 2. : 1.); } b /= 16.; b *= step(abs(q.x - .5), .5) * step(abs(q.y - .5), .5);
        float g = fb(vec3(p * 6., 1.)), g2 = vn(vec3(p * 60., 4.)); vec3 alb = vec3(.60, .375, .19) * (.80 + .30 * g + .16 * g2); alb = mix(alb, vec3(.80, .60, .34), straw(p * 7.) * .55);
        float up = smoothstep(-.2, 1.9, p.y), ao = (1. - .55 * exp(-p.y * 5.)) * (1. - .38 * exp(-length((p - vec2(${(Bx - .05).toFixed(2)}, .12)) * vec2(1.3, 2.2)) * 2.4)); vec3 amb = mix(vec3(.21, .19, .18), vec3(.095, .095, .115), up) * ao * (.75 + .35 * smoothstep(-2., 1.6, p.x)); amb += vec3(.16, .085, .035) * exp(-length(p - vec2(${(Bx + .1).toFixed(2)}, .1)) * 1.7) * ao;
        return alb * (amb + vec3(1., .80, .53) * 1.55 * b); }`;
    const vs = 'varying vec3 vP; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }', end = 'c = 1. - exp(-c * 1.7); c += (h1(gl_FragCoord.xyz) - .5) * .010; gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n', litEnd = 'outgoingLight = 1. - exp(-outgoingLight * 1.7);';
    const wl = new T.Mesh(new T.PlaneGeometry(12, 8), new T.ShaderMaterial({ uniforms:U, vertexShader:vs, fragmentShader:'varying vec3 vP; varying vec3 vN;' + NOISE + WALL + 'void main(){ vec3 c = wall(vP.xy, 0.); ' + end + '}' })); wl.position.y = 4; wl.userData.noBake = true; S.scene.add(wl);
    // 日ざしは、窓を通った分だけ。鉢のまわりの床に四角く落ちる
    const win = `vec3(smoothstep(.02, -.02, abs(lq.x) - .66) * smoothstep(.02, -.02, abs(lq.y) - .56) * smoothstep(.012, .03, abs(lq.x + .30)))`, sun = { pars:`vec2 lqOf(vec3 p){ return p.xz - ${`vec2(${(s[0] / s[1]).toFixed(4)}, ${(s[2] / s[1]).toFixed(4)})`} * (p.y - ${WY.toFixed(3)}) - vec2(${Bx.toFixed(3)}, ${Bz.toFixed(3)}); } vec3 winIn(vec3 p){ vec2 lq = lqOf(p); return ${win}; }`, cookie:'winIn(vWp)' };
    const fl = new T.PlaneGeometry(9, 4.2); fl.rotateX(-PI / 2); fl.translate(0, 0, 2.1); const floor = S.add(fl, S.lit({ color:'#5a3520', roughness:.42 }, { ...sun, col:`{ float b = floor((vWp.z + .06) / .23), e = abs(fract((vWp.z + .06) / .23) - .5) * 2.; float g = fb(vec3(vWp.x * 1.4 + b * 3.1, vWp.z * 24., b)); diffuseColor.rgb *= .62 + .75 * g + .14 * h1(vec3(b, 2., 5.)); diffuseColor.rgb *= 1. - .75 * smoothstep(.965, .99, e); }`, end:`{ vec3 v = normalize(vWp - cameraPosition), r = vec3(v.x, -v.y, v.z); if (r.z < -.05){ vec2 q = vWp.xy + r.xy * (-vWp.z / r.z) - vec2(${(Bx - s[0] / s[2] * Bz).toFixed(3)}, ${(WY + s[1] / s[2] * Bz).toFixed(3)}); outgoingLight += vec3(.60, .375, .19) * (.12 + .85 * exp(-dot(q, q) * 3.2)) * (.030 + .45 * pow(1. - abs(v.y), 4.)); } }` + litEnd })); floor.castShadow = false;
    // 鉢：ざらっとした黒い焼き物。ふちだけ、つやのある釉薬
    const pf = [[0, .012], [.20, .012], [.235, .0], [.262, .0], [.272, .02], [.36, .075], [.440, .165], [.462, .232], [.462, .258], [.448, .270], [.430, .262], [.424, .236], [.40, .15], [.30, .085], [0, .065]], ck = S.lit({ color:'#2b2522', roughness:.55, clearcoat:.35, clearcoatRoughness:.35 }, { ...sun, bump:'return fb(p * vec3(26., 60., 26.)) + .5 * vn(p * 160.);', amp:.0045, eps:.002, col:'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.22, .115, .055), smoothstep(.45, .75, fb(vWp * vec3(7., 12., 7.))) * .7 * smoothstep(.27, .12, vWp.y));', rough:'roughnessFactor = mix(.18, .7, smoothstep(.255, .20, vWp.y));', end:litEnd }), bowl = S.add(lathe(T, pf, 120), ck); bowl.position.set(Bx, 0, Bz);
    // 水面：上は壁と明るい窓を映し、下に鉢の底が見える
    const DRP = [[2.2, .07, -.05], [6.2, .20, .10]];   // 落ちる所（鉢のまん中から）
    const wg = new T.CircleGeometry(.427, 96); wg.rotateX(-PI / 2); const wt = new T.Mesh(wg, new T.ShaderMaterial({ uniforms:U, vertexShader:vs, fragmentShader:'varying vec3 vP; varying vec3 vN;' + NOISE + WALL + HT + leafF + `uniform vec3 uTw[12];
      float dep(vec2 p){ float r = dot(p, p) / .1806; return .172 * (1. - r * r); }   // 水の深さ
      vec3 bed(vec2 q){ float r = length(q); vec3 alb = mix(vec3(.155, .098, .055), vec3(.085, .066, .048), smoothstep(.12, .40, r)) * (.55 + .95 * fb(vec3(q * 9., 3.))); alb += vec3(.105, .075, .045) * smoothstep(.79, .90, vn(vec3(q * 95., 5.))) * (.4 + .6 * vn(vec3(q * 11., 8.)));   // 黒い釉薬に、砂つぶのような明るい点
        vec2 o = q - vec2(${(s[0] / Math.hypot(s[0], s[2])).toFixed(4)}, ${(s[2] / Math.hypot(s[0], s[2])).toFixed(4)}) * .833 * dep(q); float e = .013, l = (hgt(o + vec2(e, 0.)) + hgt(o - vec2(e, 0.)) + hgt(o + vec2(0., e)) + hgt(o - vec2(0., e)) - 4. * hgt(o)) / (e * e);   // その底に届く光が、水面のどこを通ったか
        float sun = smoothstep(.425, .405, length(o)) * smoothstep(.014, .034, abs(o.x + .30)) * smoothstep(.004, -.004, leaf(o)) * clamp(1. - l * .9, .25, 3.2);
        return alb * (vec3(.20, .19, .17) + vec3(1., .80, .53) * 1.35 * sun) * exp(-dep(q) * vec3(1.3, 1.1, 1.9)); }
      void main(){ vec2 p = vP.xz - vec2(${Bx.toFixed(3)}, ${Bz.toFixed(3)}); vec2 g = slope(p) * 3.2; vec3 n = normalize(vec3(-g.x, 1., -g.y)), v = normalize(vP - cameraPosition), r = reflect(v, n), d = refract(v, n, .752); float rr = length(p), f = .02 + .98 * pow(1. - max(0., -dot(v, n)), 5.); f = min(1., f * 1.5 + .02);
      float t = dep(p) / -d.y; vec2 q = p + d.xz * t; t = max(0., dep(q)) / -d.y; q = p + d.xz * t; float lq = length(q); if (lq > .42) q *= .42 / lq; vec3 c = bed(q);
      vec3 w = vec3(.04); if (r.z < -.03){ float t = -vP.z / r.z; vec2 h = vP.xy + r.xy * t; w = wall(h, .006) * (1. + 1.6 * clamp(dot(g, vec2(.6, .8)), -.3, .5)); w *= 1. - .82 * smoothstep(.095, .080, abs(h.x - ${(nar ? .92 : 1.50).toFixed(2)})); }
      for (int i = 0; i < 6; i++){ vec3 a = uTw[i * 2], u = uTw[i * 2 + 1] - a, o = vP - a; float b = dot(u, r), uu = dot(u, u), k = clamp((uu * dot(r, o) * -1. + b * dot(u, o)) / max(uu - b * b, 1e-5), 0., 9.), m = clamp((dot(u, o) + b * k) / uu, 0., 1.); float ds = length(o + r * k - u * m), wd = .019 * pow(max(0., sin(3.1416 * pow(m, .62))), .85) + .001; w = mix(w, vec3(.115, .15, .055), smoothstep(wd + .002, wd - .002, ds)); }
      c = mix(c, w, f); vec3 L = ${f3(s.map(x => -x))}; c += vec3(1., .86, .62) * 9. * smoothstep(.985, .999, dot(r, L)); c += vec3(1., .82, .55) * .5 * smoothstep(.424, .419, rr) * smoothstep(.410, .418, rr) * smoothstep(-.2, .9, dot(normalize(p), vec2(-.4, -.9))); c *= .70 + .30 * smoothstep(.427, .40, rr); ` + end + '}' })); wt.position.set(Bx, WY, Bz); wt.userData.noBake = true; S.scene.add(wt);
    // いちょうの葉が1枚、浮いている
    const lg = new T.PlaneGeometry(.26, .26, 26, 26); lg.rotateX(-PI / 2); const lf = S.add(lg, S.lit({ color:'#f0a81c', roughness:.55, side:T.DoubleSide, transparent:true }, { ...sun, pars:sun.pars + leafF, col:`{ vec2 q = vOp.xz + vec2(${LX}, ${LZ}); float ld = leaf(q); diffuseColor.a = clamp(ld / fwidth(ld) + .5, 0., 1.); if (diffuseColor.a < .02) discard; vec2 p = vOp.xz; float c = cos(.7), k = sin(.7); p = mat2(c, k, -k, c) * p; p.y += .046; float a = atan(p.x, p.y); diffuseColor.rgb *= .80 + .26 * smoothstep(-.4, .6, sin(a * 74.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.45, .42, .05), smoothstep(.05, .0, length(p)) * .6); }`, end:litEnd })); lf.castShadow = false; lf.userData.noBake = true;
    // 柱
    const pl = S.add(new T.BoxGeometry(.17, 5, .16), S.lit({ color:'#3a2417', roughness:.6 }, { ...sun, col:'diffuseColor.rgb *= .6 + .8 * fb(vec3(vWp.x * 30., vWp.y * 1.6, vWp.z * 30.));', end:litEnd })); pl.position.set(nar ? .92 : 1.50, 2.5, .03);
    // しずくと、その落ちる元：上から差し出した笹の枝。場面の1は約45cmなので、しずくの太さは約7mm
    const wm = new T.ShaderMaterial({ vertexShader:vs, fragmentShader:'varying vec3 vP; varying vec3 vN; void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float f = pow(1. - max(0., dot(n, v)), 2.5), k = smoothstep(.90, .97, dot(n, normalize(vec3(.45, .55, .70)))); vec3 c = mix(vec3(.05, .036, .024), vec3(.62, .45, .26), smoothstep(.35, -.55, n.y)) + vec3(.70, .56, .38) * f + vec3(1.1, 1., .85) * k; /* 水の玉は景色を上下逆に映すので、下ほど明るい */ gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}' }), DRr = .0078, dg = each(new T.SphereGeometry(DRr, 20, 16), (x, y, z) => { const k = 1 - .55 * sm(-DRr * .1, DRr, y); return [x * k, y * (y > 0 ? 1.6 : 1), z * k]; }), one = (g) => { const o = new T.Mesh(g, wm); o.userData.noBake = true; o.visible = false; S.scene.add(o); return o; }, dm = one(dg), hop = one(dg), jet = one(lathe(T, [[.020, 0], [.009, .012], [.0052, .035], [.0050, .055], [0, .064]], 20));
    const FH = .50, sasa = S.lit({ color:'#5f7a35', roughness:.45, side:T.DoubleSide }, { col:'diffuseColor.rgb *= .62 + .30 * vn(vOp * vec3(9., 260., 9.)) + .45 * smoothstep(.0035, .0, abs(vOp.y));', end:'outgoingLight += diffuseColor.rgb * vec3(.34, .28, .16) * (.4 + .6 * smoothstep(-.2, .9, abs(vWn.y)));' + litEnd }), stem = S.lit({ color:'#6b6a35', roughness:.6 }, { end:'outgoingLight += diffuseColor.rgb * .12;' + litEnd });
    // 葉1枚：付け根が原点、先が +x。先へ行くほど細く、少したれる
    const blade = (len, wd, sag) => { const g = new T.PlaneGeometry(1, 1, 26, 6); return each(g, (x, y) => { const u = x + .5, k = wd * Math.pow(Math.sin(PI * Math.pow(u, .62)), .85) * (1 - u * .25) + .0012 * (1 - u), v = y * 2; return [u * len, v * k + 0, -(1 - v * v) * k * .35 - sag * u * u * len]; }); };
    const TIP = DRP.map(([, x, z]) => new T.Vector3(Bx + x, WY + FH + .004, Bz + z)), root = new T.Vector3(Bx + (nar ? .30 : .52), WY + FH + .235, Bz - .06), twig = [];
    let nLf = 0; const leafTo = (from, tip, wd, sag, moves) => { const p = S.group(), d = tip.clone().sub(from), len = d.length(); d.normalize(); p.position.copy(from); const up = new T.Vector3(0, 1, .35).addScaledVector(d, -d.y - .35 * d.z).normalize(), sd = new T.Vector3().crossVectors(up, d); p.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(d, sd, up)); const m = S.add(blade(len, wd, sag), sasa, p); m.castShadow = false; m.userData.noBake = true; const q0 = p.quaternion.clone(); U.uTw.value[nLf * 2].copy(from); U.uTw.value[nLf * 2 + 1].copy(tip); nLf++; if (moves) twig.push({ p, q0, len, end:tip }); return p; };
    { const j0 = root.clone(), j1 = root.clone().add(new T.Vector3(.16, .10, -.02)), out = root.clone().add(new T.Vector3(nar ? .60 : 1.25, nar ? .55 : .62, .02)), t0 = S.add(tubes(T, [{ p:[out.toArray(), j1.toArray(), j0.toArray()], r:[.0085, .006, .0035] }], 8), stem); t0.castShadow = false; t0.userData.noBake = true;
      leafTo(j0, TIP[0], .021, 0, 1); leafTo(j1, TIP[1], .020, 0, 1); const o = (a, x, y, z) => a.clone().add(new T.Vector3(x, y, z)); leafTo(j0, o(j0, -.30, .015, .02), .020, .10); leafTo(j1, o(j1, -.24, .13, -.05), .019, .10); leafTo(j1, o(j1, .16, -.24, .08), .018, .06); leafTo(o(j1, .16, .07, 0), o(j1, .02, .30, 0), .018, .05); }
    Object.assign(S.sun.shadow.camera, { left:-1.1, right:1.1, top:1.1, bottom:-1.1, near:.5, far:6 }); S.sun.shadow.camera.updateProjectionMatrix(); S.sun.position.set(Bx - s[0] * 3, .2 - s[1] * 3, Bz - s[2] * 3); S.sun.target.position.set(Bx, .2, Bz); S.sun.color.set('#ffd9a0'); S.sun.intensity = 5.2; S.sun.shadow.normalBias = .004; S.lx.uPen.value.set(.05, .02, .0022, 1);
    bakeSky(S, { n:48, R:2.6, at:[.3, .3, 1], nb:.006, col:(d) => { const k = .25 + 1.2 * Math.max(0, d[0] * .4 + d[2] * .8) + .2 * d[1]; return [k, k * .98, k * 1.02]; } }); S.lx.uSkyCol.value.setRGB(.20, .185, .18); S.lx.uFill.value.setRGB(.012, .009, .006); S.sun.shadow.autoUpdate = false; S.sun.shadow.needsUpdate = true;
    finish(S, { vig:'rgba(10,6,3,.42)', grain:.022 });
    const LOOP = 12, DR = [[2.2, ...DRP[0].slice(1), 1, 0], [6.2, ...DRP[1].slice(1), .55, 1], [6.85, ...DRP[0].slice(1), .5, 0]], GR = 21.8, FT = Math.sqrt(2 * FH / GR); let prev = 0, en = 0;
    const V3 = (a) => new T.Vector3(...a), tipV = new T.Vector3(), CF = V3(nar ? [.18, 2.05, 5.0] : [.12, 1.95, 4.5]), TF = V3(nar ? [.18, .55, .35] : [.16, .485, .35]), CN = V3(nar ? [.31, 2.98, 2.68] : [.52, 1.86, 2.62]), TN = V3(nar ? [.31, .20, .92] : [.52, .43, .88]);
    S.sim = (dt, t0) => { const t = t0 % LOOP; for (const [at, x, z, a] of DR) if (prev < at && t >= at) plop(x, z, .030, .0027 * a); prev = t; for (let i = 0; i < 2; i++) wave(.9925); for (const h of H) for (let j = 1; j < N - 1; j++) for (let i = 1, o = j * N + 1; i < N - 1; i++, o++) if (inside[o]) h[o] += (.02) * ((inside[o - 1] ? h[o - 1] : h[o]) + (inside[o + 1] ? h[o + 1] : h[o]) + (inside[o - N] ? h[o - N] : h[o]) + (inside[o + N] ? h[o + N] : h[o]) - 4 * h[o]); };
    S.frame = (dt, t0) => { const t = t0 % LOOP; tex.set(H[cur]); en = 0; for (let j = 8; j < N - 8; j += 4) for (let i = 8; i < N - 8; i += 4) en += Math.abs(tex[j * N + i]); en /= 700; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const o = j * N + i; if (!inside[o]){ const a = i - N / 2 + .5, b = j - N / 2 + .5, k = (R / dx - 1.2) / Math.hypot(a, b); tex[o] = tex[Math.round(b * k + N / 2 - .5) * N + Math.round(a * k + N / 2 - .5)]; } } ht.needsUpdate = true; U.uTm.value = t0 % LOOP * TAU / LOOP * 2;
      // しずく：葉先でふくらみ、重くなって離れ、重力で落ちる。離れた葉は、はね上がってゆれる
      let d = null; dm.visible = hop.visible = jet.visible = false; const bend = [0, 0]; for (const q of DR){ const u = t - (q[0] - FT), sw = q === DR[2] ? .45 : 1.9; if (u > -sw && u < 0) bend[q[4]] += sm(-sw, 0, u); else if (u >= 0 && u < 2) bend[q[4]] += -.9 * Math.exp(-u * 3.2) * Math.sin(u * 17) + Math.exp(-u * 22); if (u > -sw && u < FT) d = [q, u, sw]; const a = t - q[0]; if (a >= 0 && a < .26){ const x = Bx + q[1], z = Bz + q[2], y = .13 * q[3] ; jet.visible = a < .15; jet.position.set(x, WY, z); jet.scale.set(1.1 - a * 3, Math.max(.05, Math.sin(a / .15 * PI)) * q[3], 1.1 - a * 3); const hy = 2.36 * Math.sqrt(q[3]) * (a - .02) - .5 * GR * (a - .02) * (a - .02); hop.visible = hy > 0 && a > .02; hop.position.set(x + .05 * a, WY + hy, z + .06 * a); hop.scale.setScalar(.62); } }
      twig.forEach((w, i) => { w.p.quaternion.copy(w.q0); w.p.rotateY((bend[i] - 1) * .045); });
      if (d){ const [q, u, sw] = d, w = twig[q[4]]; dm.visible = true; if (u < 0){ const g = .42 + .58 * sm(-sw, -.15, u); tipV.set(w.len, 0, 0).applyQuaternion(w.p.quaternion).add(w.p.position); dm.position.copy(tipV); dm.position.y -= DRr * g; dm.scale.set(g, g * (1 + .25 * sm(-.3, 0, u)), g); } else { const v = GR * u; dm.position.set(Bx + q[1], WY + FH - .5 * GR * u * u, Bz + q[2]); dm.scale.set(.92, 1 + v * 1.1, .92); } }
      // カメラ：ふだんは、壁の光と鉢が全部入る所。しずくがふくらんで落ちる間だけ、葉先と水面に寄る
      const near = track([[0, 0], [.45, 0], [1.45, 1, ease.inOutSine], [2.28, 1], [3.10, 0, ease.inOutSine], [12, 0]], t); { const k = near; S.cam.position.lerpVectors(CF, CN, k); S.cam.lookAt(tipV.lerpVectors(TF, TN, k)); }
      const hc = H[cur][Math.round(LZ / dx + N / 2) * N + Math.round(LX / dx + N / 2)]; lf.position.set(Bx + LX, WY + .003 + hc * 3, Bz + LZ); lf.rotation.set(hc * 14, 0, hc * 10);
      const r = G.r; r.setRenderTarget(rt); const sci = r.getScissorTest(); r.setScissorTest(false); const c0 = r.getClearColor(new T.Color()), a0 = r.getClearAlpha(); r.setClearColor(0, 0); r.clear(); r.render(cs, cc); r.setRenderTarget(null); r.setClearColor(c0, a0); r.setScissorTest(sci);
      let age = 99; for (const q of DR) if (t >= q[0]) age = t - q[0]; say(d && d[0] !== DR[2] && d[1] > -1.75 ? (d[1] < 0 ? '葉の先で、しずくがふくらむ' : '一滴が落ちる') : age < .25 ? '一滴が落ちる' : near > .45 ? '水面に、波の輪が広がる' : age * .36 < R - .05 ? '波の輪が、壁では光の輪になって広がる' : en > 4.5e-6 ? 'ふちではね返った波が、光をかきまぜる' : '水がしずまり、壁に葉の影と丸い光が残る'); };
  }, { orbit:false, cam:nar ? [.18, 2.05, 5.0] : [.12, 1.95, 4.5], target:nar ? [.18, .55, .35] : [.16, .485, .35], fov:nar ? 27 : 22.4, fit:nar ? .62 : 1.9, env:.3, still:3.45, bg:'#2c1f16', cls:'mx-d-light-wat', label:'暗い土壁の前の水鉢。日ざしが水面で折り返して壁に丸い光を作り、笹の葉先からしずくが落ちると光の輪が広がってゆれる' }); },
  recipe:[['時間', '1周12秒。2.0秒に葉先を離れ、2.2秒に水面へ。6.2秒と6.85秒に、弱い2滴。9.5秒ごろには、ほぼ静まる'], ['大きさ', '場面の1を約45cmとする。鉢は直径約40cm・高さ約12cm、いちょうの葉は約8cm、しずくは太さ約7mm'], ['しずく', '葉先でふくらみ、約22cmを0.21秒で落ちる。落ちる間は、たてに伸びた光の筋に見せる。当たると、高さ約3cmの水の柱と、はね返りの小さい粒が1つ'], ['水の計算', '128×128のます目で、波を1秒に120回進める。波の速さは毎秒0.36（約16cm）。鉢のふちで、はね返る。見えやすいよう、波は本物より大きくした'], ['壁の光', '水面を190×190の網に分け、光が折り返して当たる場所へ動かす。網が縮んだ所ほど明るい'], ['日ざし', '右手前の上から（-.26, -.52, -.80）。色 #ffd9a0、強さ5.2。桟の影が1本入る'], ['素材', '土壁 (.60, .375, .19) にわらを散らす。鉢 #2b2522 粗さ0.55、ふちだけ0.18。床板 #5a3520、いちょう #f0a81c、笹 #5f7a35'], ['水の見え方', '水の深さは、まん中で約8cm。光を水面で曲げて（屈折率1.33）、砂つぶ模様の底を透かし、底には葉の影と、波が集めた光も落とす。水面には、壁の光・柱・笹の葉を映す。真上から見るほど底が、ななめから見るほど映りが強い'], ['床の映り', '床には、形のない弱い明るさだけを映し、ゆらさない'], ['カメラ', '画角22.4度、高さ1.95から見下ろし、壁の光と鉢を全部入れる。0.45〜1.45秒で葉先と水面に寄り、2.28〜3.1秒で引いてもどる']],
  reduce:'光の輪が広がった、3.45秒の1枚で止めます。',
  prompt:`three.js で、水鉢に落ちた一滴が、土壁に映る光をゆらす場面を作ってください。1周12秒。
・場面：うす暗い和室のすみ。奥は、わらを混ぜた黄土色の土壁（.60, .375, .19）、下はこげ茶の床板（#5a3520）、右のはしに暗い柱を1本。
・大きさ：場面の1を約45cmとし、物は本物の大きさにそろえる。
・主役：黒くざらついた焼き物の浅い鉢（#2b2522、直径 約40cm、高さ 約12cm、ふちだけつやあり）を右寄りに置き、水を張る。黄色いいちょうの葉（#f0a81c、約8cm）を1枚うかべる。右上から、細い笹の枝（#5f7a35、葉6枚）を差し出し、葉先を水面の約22cm上に置く。
・光：右手前の上から日ざし（#ffd9a0）を1つ。窓を通った形に切り、鉢とまわりの床だけに四角く当てる。壁にはじかに当てない。ほかは弱い光だけ。
・壁の光（いちばん大事）：水面の高さを128×128のます目で計算する（波の式。丸いふちで、はね返る）。水面を細かい網に分け、点ごとに傾きから光の折り返す向きを求め、壁に当たる場所へ動かして足し算で描く。明るさ＝もとの網の面積÷動いた後の面積。波の山の所に光が集まり、細く明るい輪になる。葉に当たる光は止め、壁にも葉の形の影を出す。
・水の見え方：水面をつや消しの板に見せない。見る線を水面で曲げて（屈折率1.33）、深さ約8cmの底（黒い釉薬に、砂つぶのような明るい点）を透かす。底には、いちょうの影と、波が集めた光も落とす。水面には、壁の丸い光・柱・笹の葉をくっきり映し、ななめから見るほど映りを強くする。
・床の映り：床板はつやを弱くし、映りはゆらさず、ぼんやりした明るさだけにする。
・動き：0秒は静かな丸い光と葉の影。笹の葉先で、太さ7mmほどのしずくがふくらみ、葉が少したれる → 2.0秒に離れ、重力で落ちて2.2秒に水面へ。落ちる間は、たてに伸びた光の筋。葉ははね上がって細かくゆれる → 当たった所に、細い水の柱と小さなはね返りの粒を1つ → 光の輪が1秒ほどで端まで広がり、ふちではね返る → 6.2秒と6.85秒に、弱い2滴。輪が重なる → 9.5秒ごろに静まる。葉は波でわずかに上下する。
・カメラ：画角22.4度。ふだんは高さ1.95から見下ろし、壁の光（上）と鉢（下）が、切れずに全部入る所に置く。しずくは小さいので、ふくらんで落ちる間だけ葉先と水面に寄る（0.45〜1.45秒で寄り、2.28〜3.1秒で引く）。
・スマホ：画角27度。たてに、壁の光・鉢の順で並べる。
・動きを減らす設定：光の輪が広がった1枚で止める。`,
  code:`// 水面の点 p の傾きで日ざしを折り返し、壁のどこに当たるかを求める（頂点シェーダー）
vec2 g = slope(p);                                 // 波の計算の結果から
vec3 d = reflect(sun, normalize(vec3(-g.x, 1.0, -g.y)));
float t = -(bowl.z + p.y) / d.z;                   // 壁（z = 0）までの距離
vec2 onWall = vec2(bowl.x + p.x, waterY) + d.xy * t;

// 網が縮んだ所ほど、光が集まって明るい（フラグメントシェーダー）
float before = abs(dFdx(p.x) * dFdy(p.y) - dFdx(p.y) * dFdy(p.x));
float after  = abs(dFdx(onWall.x) * dFdy(onWall.y) - dFdx(onWall.y) * dFdy(onWall.x));
light = min(before / after, 7.0);                  // 足し算で重ねて描く`,
});

const nm = Object.fromEntries(items.map(x => [x.id, x.name]));
const pick = (...k) => k.map(n => items.find(x => x.id === n)).filter(Boolean).map(x => { delete x.id; return x; });
TABS.push({ id:'light', label:'光と影', icon:'◐',
  intro:'物はほとんど動かさず、光だけを動かす見本です。光の<b>向き・大きさ・色・距離</b>を変えると、同じ場所がまるで別の場面になります。頼むときは「どこから・どんな広さの光が・何秒かけて・どこへ動くか」を言葉にします。',
  sections:[
    { title:'外の光が、場面を変える', layout:'cards lg', items:pick('room', 'eclipse', 'hill') },
    { title:'影が、もう1つの絵になる', layout:'cards lg', items:pick('crane', 'candle', 'rgb') },
    { title:'光が、形と素材を教える', layout:'cards lg', items:pick('relief', 'crystal', 'water') },
  ] });
VD.annotate(TABS, {
  [nm.eclipse]:{ source:[['ESA：木がうつした三日月の太陽', 'https://www.esa.int/ESA_Multimedia/Images/2026/08/Solar_crescents_cast_by_a_tree']], checked:'2026年12月23日', verify:'木もれ日が三日月になることは、出典で確かめました。輪は見えやすいよう本物より太く、時間も短くしています。' },
  [nm.room]:{ source:[['PVEducation：太陽の時刻と位置', 'https://pveducation.org/node/51']], checked:'2026年12月23日', verify:'太陽が1時間に15度進むことは、出典で確かめました。この見本は、半日ほどの動きを16秒に縮めた目安です。' },
  [nm.hill]:{ source:[['AMT：雲の影の速さを測る研究', 'https://amt.copernicus.org/articles/7/1693/2014/']], checked:'2026年12月23日', verify:'出典は要旨だけを読みました。雲の影が地面を動く速さを測る研究です。見本の速さ・雲の形・色は、見やすさで決めた値です。' },
  [nm.crane]:{ source:[['Shadow Art（影の彫刻の研究）', 'https://graphics.stanford.edu/~niloy/research/shadowArt/shadowArt_sigA_09.html']], checked:'2026年12月23日', verify:'決めた影になる立体を計算で作る研究があることを、出典で確かめました。鶴の形・板の並べ方・羽ばたきは、この辞典で作った物です。' },
  [nm.candle]:{ source:[['Alloprof：本影と半影', 'https://www.alloprof.qc.ca/en/students/vl/physics/umbras-and-penumbras-p1065']], checked:'2026年12月23日', verify:'物が灯りに近いほど影が大きいことは、出典で確かめました。影の高さは、相似の計算で出しています。ろうそくの減り方は、本物よりずっと速くしています。' },
  [nm.rgb]:{ source:[['Exploratorium：色つきの影', 'https://annex.exploratorium.edu/xref/exhibits/colored_shadows.html']], checked:'2026年12月23日', verify:'赤・緑・青の灯りで、水色・赤紫・黄の影ができることは、出典で確かめました。灯りの強さと動きは、この見本の値です。' },
  [nm.relief]:{ source:[['カナダ保存研究所：絵の調べ方', 'https://www.canada.ca/en/conservation-institute/services/conservation-preservation-publications/canadian-conservation-institute-notes/condition-reporting-paintings-examination-techniques.html']], checked:'2026年12月23日', verify:'低い光で表面のでこぼこを調べることは、出典で確かめました。約9〜11度という角度は、この見本の値です。' },
  [nm.crystal]:{ source:[['Wikipedia：光を分けるプリズム', 'https://en.wikipedia.org/wiki/Dispersive_prism']], checked:'2026年12月23日', verify:'色ごとに曲がる角度がちがい、青が赤より大きく曲がることは、出典で確かめました。色の広がりは、本物のガラスより大きくしています。' },
  [nm.water]:{ source:[['Wikipedia：コースティクス（光の集まり）', 'https://en.wikipedia.org/wiki/Caustic_(optics)']], checked:'2026年12月23日', verify:'波のある水面で光が集まり、明るい線ができることは、出典で確かめました。波の速さ・高さと光の強さは、見やすさで決めた値です。' },
});
})();
