/* 3Dの動き表現集 — 素材
   素材の手ざわりが主役。どれも「光がその素材でどう返るか」を先に決め、動きはそれを見せるために付ける。
   映りこみは、大きな面の光を並べた部屋を式（GLSL の room）か小さな場面で作り、見本ごとに変える。画像ファイルは使わない。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, Spring } = MX, PI = Math.PI;
const items = [];
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
// 左上の一言。時刻ではなく、計算した状態から決めて出す
const caption = (S, color) => { const p = document.createElement('p'); p.className = 'mx-d-material-cap'; p.style.color = color; p.setAttribute('aria-hidden', 'true'); S.box.append(p); let was = null; return (s) => { if (s !== was){ was = s; p.textContent = s; } }; };
const NOISE = `
float h1(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb2(vec2 p){ return n2(p) * .5 + n2(p * 2.03 + 7.1) * .27 + n2(p * 4.1 + 3.7) * .15 + n2(p * 8.3 + 1.3) * .08; }
`;
// 明るさをまとめて、画面の色にする（ACES に近い式＋sRGB）
const TONE = `
vec3 tone(vec3 c){ c = max(c, 0.); c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
`;
// 四角い面の光に、向き d の線が当たるか。c＝中心、n＝面の向き、u＝横の向き、s＝半分の大きさ、f＝ふちのぼけ
const SOFTBOX = `
float softbox(vec3 p, vec3 d, vec3 c, vec3 n, vec3 u, vec2 s, float f){ float k = dot(d, n); if (k > -1e-3) return 0.; float t = dot(c - p, n) / k; if (t < 0.) return 0.; vec3 q = p + d * t - c, v = cross(n, u); vec2 a = abs(vec2(dot(q, u), dot(q, v))) - s; return smoothstep(f, -f, a.x) * smoothstep(f, -f, a.y); }
`;
// 画面いっぱいの1枚の絵（背景）。frag には varying vec2 u（-1〜1）が使える
const backdrop = (S, frag, U = {}) => { const { T } = S, m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest:false, depthWrite:false, uniforms:{ uA:{ value:S.asp }, ...U }, vertexShader:'varying vec2 u; void main(){ u = position.xy; gl_Position = vec4(position.xy, .999, 1.); }', fragmentShader:'varying vec2 u; uniform float uA;' + frag })); m.frustumCulled = false; m.renderOrder = -10; S.scene.add(m); return m; };
// 透ける物のための2枚の下絵：背景だけの絵（B）と、光が通る厚さ（K：裏面までの距離 − 表面までの距離 の合計）
const seeThrough = (S, meshes, mid) => { const { T, G, cam, cv } = S, w = cv.width, h = cv.height, B = new T.WebGLRenderTarget(w, h, { type:T.HalfFloatType, generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter, samples:0 }), K = new T.WebGLRenderTarget(w, h, { type:T.HalfFloatType, depthBuffer:false });
  const thick = new T.ShaderMaterial({ side:T.DoubleSide, transparent:true, depthTest:false, depthWrite:false, blending:T.CustomBlending, blendEquation:T.AddEquation, blendSrc:T.OneFactor, blendDst:T.OneFactor, vertexShader:'varying vec3 v; void main(){ vec4 q = modelViewMatrix * vec4(position, 1.); v = q.xyz; gl_Position = projectionMatrix * q; }', fragmentShader:`varying vec3 v; void main(){ float d = length(v) - ${mid.toFixed(3)}; gl_FragColor = vec4(gl_FrontFacing ? -d : d, 0., 0., 1.); }` });
  S.offs.push(() => { B.dispose(); K.dispose(); thick.dispose(); });
  const pass = () => { const r = G.r, hid = S.scene.children.filter(o => o.visible && !meshes.includes(o)), tm = r.toneMapping; r.toneMapping = T.NoToneMapping; r.setScissorTest(false); r.setClearColor(0, 0); meshes.forEach(m => m.visible = false); r.setRenderTarget(B); r.clear(); r.render(S.scene, cam); hid.forEach(o => o.visible = false); meshes.forEach(m => m.visible = true); S.scene.overrideMaterial = thick; r.setRenderTarget(K); r.clear(); r.render(S.scene, cam); S.scene.overrideMaterial = null; hid.forEach(o => o.visible = true); r.setRenderTarget(null); r.toneMapping = tm; };
  return { B, K, pass, res:new T.Vector2(w, h) }; };
// 映りこみ用の部屋：面の灯りを並べて、まわりの光にする。lamps:[[x,y,z, 幅,高さ, 色, 強さ], …]
const lampRoom = (S, bg, lamps, blur = .015) => { const { T, G } = S, es = new T.Scene(), pm = new T.PMREMGenerator(G.r); es.background = new T.Color(bg); for (const [x, y, z, a, b, c, k] of lamps){ const m = new T.Mesh(new T.PlaneGeometry(a, b), new T.MeshBasicMaterial({ color:new T.Color(c).multiplyScalar(k), side:T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); }
  const rt = pm.fromScene(es, blur); pm.dispose(); es.traverse(o => { if (o.geometry){ o.geometry.dispose(); o.material.dispose(); } }); S.scene.environment = rt.texture; S.offs.push(() => rt.dispose()); return rt.texture; };
