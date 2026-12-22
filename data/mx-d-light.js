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
float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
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
  const hid = []; scene.traverse(x => { if (x.isLight || x.userData.noBake){ if (x.visible){ hid.push(x); x.visible = false; } } });
  const env = scene.environment, bgd = scene.background, L = new T.DirectionalLight(0xffffff, 1); scene.environment = null; scene.background = null; L.castShadow = true; L.shadow.mapSize.set(1024, 1024); Object.assign(L.shadow.camera, { left:-R, right:R, top:R, bottom:-R, near:.1, far:R * 6 }); L.shadow.bias = -.001; L.shadow.normalBias = o.nb ?? .03; scene.add(L, L.target); L.target.position.copy(C);
  const half = { type:T.HalfFloatType, format:T.RGBAFormat }, one = new T.WebGLRenderTarget(W, H, { ...half, samples:4 }), acc = new T.WebGLRenderTarget(W, H, { ...half, depthBuffer:false });
  const qm = new T.ShaderMaterial({ uniforms:{ t:{ value:one.texture } }, depthTest:false, depthWrite:false, transparent:true, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneFactor, blendEquation:T.AddEquation, vertexShader:'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader:'uniform sampler2D t; varying vec2 v; void main(){ gl_FragColor = vec4(texture2D(t, v).rgb, 1.); }' }), q = new T.Mesh(new T.PlaneGeometry(2, 2), qm); q.frustumCulled = false; const qs = new T.Scene(), qc = new T.Camera(); qs.add(q);
  const white = new T.MeshLambertMaterial({ color:0xffffff, side:T.DoubleSide }), cc = r.getClearColor(new T.Color()), ca = r.getClearAlpha(), auto = r.autoClear, vp = r.getScissorTest(); r.setScissorTest(false); r.setClearColor(0, 0); r.setRenderTarget(acc); r.clear(); scene.overrideMaterial = white; cam.updateMatrixWorld();
  for (let i = 0; i < n; i++){ const y = o.low != null ? lerp(o.low, 1, (i + .5) / n) : (i + .5) / n, a = i * 2.399963, k = Math.sqrt(1 - y * y), d = [k * Math.cos(a), y, k * Math.sin(a)], c = o.col ? o.col(d) : [1, 1, 1]; if (c[0] + c[1] + c[2] <= 0) continue;
    L.color.setRGB(...c); L.intensity = PI * 2 / n; L.position.set(C.x + d[0] * R * 2.5, C.y + d[1] * R * 2.5, C.z + d[2] * R * 2.5);
    r.autoClear = true; r.setRenderTarget(one); r.render(scene, cam); r.autoClear = false; r.setRenderTarget(acc); r.render(qs, qc); }
  scene.overrideMaterial = null; r.setRenderTarget(null); r.autoClear = auto; r.setClearColor(cc, ca); r.setScissorTest(vp); scene.remove(L, L.target); L.dispose(); one.dispose(); white.dispose(); qm.dispose(); q.geometry.dispose(); scene.environment = env; scene.background = bgd; hid.forEach(x => { x.visible = true; });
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

/* ---------- 日食の木もれ日 ---------- 葉のすき間1つ＝太陽の像1つ。像を512枚、光の側の画面に描き、机と床へ映写する */
items.push({ id:'eclipse', name:'日食の木もれ日：丸い光が、いっせいに三日月になる', en:'Eclipse Through the Leaves', h:460, wide:true, tags:['3D', '木もれ日', '日食', '映写'],
  desc:'葉のすき間からこぼれる光は、じつは<b>1つ1つが太陽の像</b>です。ふだんは丸いので気づきません。日食で月が太陽を隠すと、机の上の何百もの丸が、同じ瞬間に三日月になり、輪になり、向きを変えてもどります。光は減るのに、残った形は明るいままです。季節の知らせ、イベントの始まり、静かな見出しの背景に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T, G } = S; lab(S); S.exposure = 1; S.tone = T.ACESFilmicToneMapping; const say = caption(S, '#fffaf0');
    envOf(S, '#9fb4c8', '#6d6a5e', [[[-3, 5, -4], [7, 5], '#fff6e4', 5], [[5, 3, 3], [4, 6], '#dfe9f4', 1.4]]); S.scene.environmentIntensity = .5;
    // 太陽の像の画面（光の側から見た面）
    const SZ = 1024, rt = new T.WebGLRenderTarget(SZ, SZ, { type:T.HalfFloatType, format:T.RGBAFormat, depthBuffer:false, generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter, wrapS:T.MirroredRepeatWrapping, wrapT:T.MirroredRepeatWrapping }); S.trash.push(rt);
    const N = 760, R = rng(11), geo = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(2, 2); geo.index = q.index; geo.attributes.position = q.attributes.position; geo.instanceCount = N; const A = new Float32Array(N * 4), B = new Float32Array(N * 4);
    for (let i = 0, n = 0; i < N && n < 60000; n++){ const x = R() * 2 - 1, y = R() * 2 - 1, d = noise(x * 2.1 + 3, y * 2.1 + 1); if (R() > sm(-.42, .12, d) * .9 + .1) continue; const s = .023 + R() * R() * .026; let hit = 0; for (let k = 0; k < i; k++) if (Math.hypot(A[k * 4] - x, A[k * 4 + 1] - y) < (A[k * 4 + 2] + s) * .62) hit++; if (hit > (R() < .35 ? 1 : 0)) continue; A.set([x, y, s, .55 + .6 * R()], i * 4); B.set([R() * TAU, .5 + R() * .8, .1 + .14 * R(), 0], i * 4); i++; }
    geo.setAttribute('a', new T.InstancedBufferAttribute(A, 4)); geo.setAttribute('b', new T.InstancedBufferAttribute(B, 4));
    const U = { uMoon:{ value:new T.Vector2(3, 0) }, uTm:{ value:0 }, uWind:{ value:1 }, uK:{ value:nar ? 1.05 : 1 } };
    const m = new T.ShaderMaterial({ uniforms:U, transparent:true, depthTest:false, depthWrite:false, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneFactor,
      vertexShader:'attribute vec4 a, b; uniform float uTm, uWind, uK; varying vec2 v; varying float vG, vB; void main(){ v = position.xy; vG = a.w; vB = b.z; vec2 o = vec2(sin(uTm * b.y + b.x), cos(uTm * b.y * .8 + b.x * 1.7)) * .009 * uWind + vec2(sin(uTm * .9 + a.x * 3.) * .012, 0.) * uWind; gl_Position = vec4(a.xy + o + position.xy * a.z * uK, 0., 1.); }',
      fragmentShader:'uniform vec2 uMoon; varying vec2 v; varying float vG, vB; void main(){ float r = length(v), s = smoothstep(.84 + vB * .5, .84 - vB * .5, r) * (1. - .22 * r * r) * smoothstep(.70 - vB * .5, .70 + vB * .5, length(v - uMoon)); gl_FragColor = vec4(vec3(s * vG), 1.); }' });
    const ms = new T.Mesh(geo, m); ms.frustumCulled = false; const sc = new T.Scene(); sc.add(ms); const cc = new T.Camera(); S.trash.push(geo, q, m);
    const cook = { pars:'uniform sampler2D uSun; uniform float uGain;', u:{ uSun:{ value:rt.texture }, uGain:{ value:1 } }, gate:'texture2D(uSun, c.xy).r < .004', cookie:'vec3(min(1.5, texture2D(uSun, vDirectionalShadowCoord[0].xy / vDirectionalShadowCoord[0].w).r) + .012)' };
    // 太陽（木は画面の外、左の奥）
    S.lx.uPen.value.set(.075, .012, .0022, 1.2); aim(S, [-4.6, 9.4, -3.4], 14.5, 3.5); S.sun.shadow.camera.near = 6.5; S.sun.shadow.camera.updateProjectionMatrix(); S.sun.shadow.normalBias = .012; S.sun.target.position.set(0, .9, .1); S.sun.color.set('#ffe3b4'); S.sun.intensity = 11.5;
    // 白い麻の布をかけた丸い机
    const RT = 1.62, folds = 15, cl = []; const NR = 150, NA = 300, P = [], I = [], ph = Array.from({ length:folds }, () => R() - .5);
    for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++){ const a = i / NA * TAU, s = j / NR * 2.5; let r, y; const f = Math.cos(a * folds + 1.3 * Math.sin(a * 3) + .7 * Math.sin(a * 5 + 1)); if (s < RT){ r = s; y = 0; } else { const d = s - RT, k = sm(0, .7, d); const rr = .07, b = Math.min(1, d / (rr * 1.57)); r = RT + rr * Math.sin(b * PI / 2) + k * (.12 + .2 * f); y = -(d < rr * 1.57 ? rr * (1 - Math.cos(b * PI / 2)) : rr + d - rr * 1.57) ; }
      const x = Math.cos(a) * r, z = Math.sin(a) * r; y += .007 * fbm(x * 1.6, z * 1.6, 3, 3) * (s < RT ? 1 : 0); P.push(x, y, z); }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++){ const a = j * (NA + 1) + i, b = a + NA + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); cg.setIndex(I); cg.computeVertexNormals();
    const cloth = S.add(cg, S.lit({ color:'#efeae0', roughness:.92, sheen:.4, sheenRoughness:.6, sheenColor:'#ffffff', side:T.DoubleSide }, { ...cook, bump:`vec2 q = p.xz * mat2(.96, -.28, .28, .96); float c1 = abs(q.x - .1), c2 = abs(q.y + .16), top = smoothstep(.6, .9, p.y); return top * (.55 * exp(-c1 * 34.) + .55 * exp(-c2 * 34.)) + 2.2 * vn(vec3(p.xz * 2.6, 4.)) + vn(vec3(q * vec2(190., 40.), p.y * 40.)) * .10 + vn(vec3(q * vec2(40., 190.), p.y * 40. + 5.)) * .10;`, amp:.014, eps:.006 })); cloth.position.y = .9;
    // 石畳
    const gr = S.add(new T.PlaneGeometry(16, 16), S.lit({ color:'#8d8478', roughness:.95 }, { ...cook, col:`{ vec2 g = vWp.xz * .95 + vec2(.2, .1); g.x += .5 * mod(floor(g.y), 2.); vec2 c = abs(fract(g) - .5); float j = smoothstep(.488, .474, max(c.x, c.y)); diffuseColor.rgb *= (.72 + .5 * fb(vec3(vWp.xz * 3., 1.)) + .16 * h1(vec3(floor(g), 2.))) * mix(.42, 1., j); }`, bump:'return vn(vec3(p.xz * 9., 2.)) * .5 + vn(vec3(p.xz * 23., 2.)) * .24;', amp:.05 })); gr.rotation.x = -PI / 2;
    const put = (geo, mat, x, y, z, ry) => { const o = S.add(geo, mat); o.position.set(x, y, z); if (ry) o.rotation.y = ry; return o; };
    // 青磁の鉢とレモン・紅茶
    const glaze = S.lit({ color:'#6f9a94', roughness:.32, clearcoat:.8, clearcoatRoughness:.08 }, { ...cook, col:'diffuseColor.rgb *= .84 + .34 * fb(vWp * 9.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .30, .2), smoothstep(.012, .0, abs(vOp.y - .262)) * .7);' });
    put(lathe(T, [[0, .035], [.2, .035], [.22, 0], [.26, 0], [.27, .04], [.40, .12], [.50, .22], [.525, .27], [.51, .272], [.47, .21], [.36, .12], [.2, .075], [0, .07]], 96), glaze, -.36, .905, -.22);
    const lem = S.lit({ color:'#ffc400', roughness:.42, clearcoat:.25, clearcoatRoughness:.4 }, { ...cook, bump:'return smoothstep(.35, .8, vn(p * 75.));', amp:.0022, eps:.003, col:'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .55, .08), smoothstep(.17, .24, abs(vOp.y)) * .5);' }), lg = lathe(T, [[0, -.232], [.03, -.222], [.045, -.2], [.10, -.165], [.152, -.08], [.163, 0], [.15, .08], [.095, .165], [.04, .2], [.022, .215], [0, .22]], 48);
    for (const [x, y, z, a, b] of [[-.5, 1.1, -.3, 1.35, .3], [-.22, 1.11, -.36, 1.5, 1.7], [-.3, 1.12, -.05, 1.3, 2.7], [-.37, 1.31, -.24, 1.45, .9], [.66, 1.055, .5, 1.52, .5]]){ const o = put(lg, lem, x, y, z); o.rotation.set(a, b, 0, 'YXZ'); }
    // 半分に切ったレモン：切り口を上に向ける
    { const h = S.group(); h.position.set(.2, .985, .8); h.rotation.set(.5, .2, -.12); S.add(lathe(T, [[0, -.13], [.03, -.125], [.045, -.11], [.10, -.075], [.15, -.03], [.163, 0]], 48), lem, h); const f = S.add(new T.CircleGeometry(.163, 64), S.lit({ color:'#ffffff', roughness:.3, clearcoat:.4, clearcoatRoughness:.2 }, { ...cook, col:`{ float r = length(vOp.xy) / .163, a = atan(vOp.y, vOp.x) / 6.2832 * 9., w = abs(fract(a) - .5) * 2.; float seg = smoothstep(.86, .80, r) * smoothstep(.10, .16, r) * smoothstep(1. - .05 / max(r, .1), .92 - .05 / max(r, .1), w); diffuseColor.rgb = mix(vec3(.93, .88, .68), vec3(.95, .72, .10) * (.75 + .5 * vn(vec3(a * 3., r * 4., 1.))), seg); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95, .62, .02), smoothstep(.94, .98, r)); }` }), h); f.rotation.x = -PI / 2; f.position.y = .001; }
    const pw = S.lit({ color:'#f4f1ea', roughness:.25, clearcoat:.6, clearcoatRoughness:.06, side:T.DoubleSide }, cook), cup = S.group(); cup.position.set(.68, .905, -.3);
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
      say(ax > 1.5 ? 'すき間の1つ1つが、丸い太陽を映す' : ax < .1 ? '輪になった。月が、太陽のまん中にいる' : ax < 1.25 ? (x < 0 ? '月が太陽を隠す。光が、三日月になる' : '月がぬける。三日月の向きが、逆になる') : x < 0 ? '月が、かかりはじめる' : '丸い光に、もどる'); };
  }, { orbit:false, cam:nar ? [.55, 4.7, 3.7] : [.25, 4.15, 4.3], target:nar ? [.08, .86, .1] : [.06, .86, .12], fov:nar ? 30 : 27, fit:nar ? .62 : 1.2, env:.5, still:6.2, bg:'#4c4a46', cls:'mx-d-light-ecl', label:'白い布の丸い机に落ちる木もれ日。何百もの丸い光が、いっせいに三日月へ、そして輪へ変わる' }); },
  recipe:[['時間', '1周14秒。0〜1.4秒 丸／1.4〜5.4秒 三日月へ／5.4〜7.2秒 輪のまま、ほぼ止まる／7.2〜11.4秒 逆向きの三日月から丸へ'], ['光の数', '最大760個の像。半径は約8〜17cm（机の半径は1.62m）。重なりすぎる物は、はじめに外す'], ['太陽と月', '像の半径0.84に対し、月の半径0.70。輪が見えるよう、本物より小さい月にした'], ['太陽の光', '左の奥から、高さ約60度。色 #ffe3b4、強さ11.5。影の中は青い空の光（0.23, 0.32, 0.48）'], ['風', '像が左右に最大約4cmゆれる。輪になる時は、ゆれを10分の1にする'], ['素材', '麻布 #efeae0 粗さ0.92、レモン #ffc400 粗さ0.42、鉢 #6f9a94 粗さ0.32＋透明な上塗り0.8'], ['カメラ', '画角27度。机を約45度見下ろす。スマホの幅では机に寄り、レモンの鉢を画面の幅の半分にする']],
  reduce:'いちばん細い輪がならぶ、6.2秒の1枚で止めます。',
  prompt:`three.js で、日食の木もれ日が白い机に落ちる場面を作ってください。1周14秒。カメラと物は動かさず、光の形だけが変わります。
・主役：白い麻布（#efeae0、粗さ0.92）をかけた、半径1.62mの丸い机。上に、青緑の浅い鉢（#6f9a94、粗さ0.32、透明な上塗り0.8）に入ったレモン4個、切ったレモン、白い器の紅茶。布のふちは15本のひだで垂らす。床は濃い灰色の石畳。
・光のしくみ（いちばん大事）：木は画面に出さない。「葉のすき間1つ＝太陽の像1つ」として、丸い光を約700個、別の1024×1024の画面へ足し算で描く。太陽から見た向きで、その画面を机・床・物すべてへ映写する（スポットの型紙と同じ）。像の半径は8〜17cmでばらつかせ、ふちのぼけも変え、重なりすぎないように置く。
・像1つの形：半径0.84の円から、半径0.70の月の円を引いた形。月の中心は、全部の像で同じ位置を使う。だから何百個が同時に三日月になる。
・順番：0〜1.4秒は丸い光が風で左右に少しゆれる → 1.4〜5.4秒で月が横切って三日月が細くなる → 5.4〜7.2秒は輪。ほとんど止めて、風も静める → 7.2〜11.4秒で逆向きの三日月になり、丸へもどる。動きは、始めと終わりをゆっくりにする。
・光：太陽は左の奥、高さ60度、少し黄色い白（#ffe3b4）。影の中は青い空の光。輪の時は空の光だけを約4割に落とし、像の明るさは変えない。物が接する所には濃い影を入れる。
・カメラ：画角27度で、斜め上の約45度から見下ろす。机を画面の幅の7割にする。床は石畳だけで、空は見せない。
・スマホ：横幅600px未満では机に寄り、像1つを30px以上に見せる。
・動きを減らす設定：輪がならんだ1枚で止める。「動かす」ボタンを押した時だけ動かす。`,
  code:`// 像1つの形（全部の像が、同じ月の位置 uMoon を使う）
float r   = length(v);                                  // v は像の中の位置（-1〜1）
float sun = smoothstep(.84 + b, .84 - b, r);            // b は、すき間の大きさで決まるぼけ
float cut = smoothstep(.70 - b, .70 + b, length(v - uMoon));
gl_FragColor = vec4(vec3(sun * cut * gain), 1.);        // 足し算で重ねる
// 机や床の側：太陽から見た座標で、その画面を読む
directLight.color *= texture2D(uSun, shadowCoord.xy).r;`,
});

const pick = (...k) => k.map(n => items.find(x => x.id === n)).filter(Boolean).map(x => { delete x.id; return x; });
TABS.push({ id:'light', label:'光と影', icon:'◐',
  intro:'物はほとんど動かさず、光だけを動かす見本です。光の<b>向き・大きさ・色・距離</b>を変えると、同じ場所がまるで別の場面になります。頼むときは「どこから・どんな広さの光が・何秒かけて・どこへ動くか」を言葉にします。',
  sections:[
    { title:'外の光が、場面を変える', layout:'cards lg', items:pick('room', 'eclipse', 'hill') },
    { title:'影が、もう1つの絵になる', layout:'cards lg', items:pick('crane', 'candle', 'rgb') },
    { title:'光が、形と素材を教える', layout:'cards lg', items:pick('relief', 'crystal', 'water', 'blind') },
  ] });
})();
