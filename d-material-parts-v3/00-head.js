/* 3Dの動き表現集 — 素材
   素材の手ざわりが主役。どれも「光がその素材でどう返るか」を先に決め、動きはそれを見せるために付ける。
   映りこみは、大きな面の光を並べた部屋を式（GLSL の room）か小さな場面で作り、見本ごとに変える。画像ファイルは使わない。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI;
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
// 布の計算（ベルレ法）。W×H の点を、縦横・ななめ・1つ飛ばしの長さで保つ。描く側は、点の場所を絵に入れ、なめらかな曲面（B スプライン）として読む
class Cloth {
  constructor(T, W, H, sx, sy, at){ this.W = W; this.H = H; const n = W * H; this.n = n; this.p = new Float32Array(n * 3); this.q = new Float32Array(n * 3); this.m = new Float32Array(n).fill(1); this.nr = new Float32Array(n * 3); const dx = sx / (W - 1), dy = sy / (H - 1);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) at(i / (W - 1), j / (H - 1), this.p, (j * W + i) * 3); this.q.set(this.p);
    this.C = []; this.add = (di, dj, k) => this.C.push([di, dj, (di * dx) ** 2 + (dj * dy) ** 2, k]); this.tex = new T.DataTexture(new Float32Array(n * 4), W, H, T.RGBAFormat, T.FloatType); }
  link(st, sh, be){ this.add(1, 0, st); this.add(0, 1, st); this.add(1, 1, sh); this.add(-1, 1, sh); this.add(2, 0, be); this.add(0, 2, be); return this; }
  normals(){ const { W, H, p, nr } = this; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++){ const o = (j * W + i) * 3, a = (j * W + Math.min(W - 1, i + 1)) * 3, b = (j * W + Math.max(0, i - 1)) * 3, c = (Math.min(H - 1, j + 1) * W + i) * 3, d = (Math.max(0, j - 1) * W + i) * 3, ux = p[a] - p[b], uy = p[a + 1] - p[b + 1], uz = p[a + 2] - p[b + 2], vx = p[c] - p[d], vy = p[c + 1] - p[d + 1], vz = p[c + 2] - p[d + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.sqrt(x * x + y * y + z * z) || 1; nr[o] = x / l; nr[o + 1] = y / l; nr[o + 2] = z / l; } }
  // air(x,y,z,out)：その場所の風の速さ。ad：風を受ける強さ、g：重さ、hit(p,q,o)：ぶつかり
  step(h, { g = 9.8, ad = 4, it = 6, damp = .999, tg = .06, air, hit }){ const { p, q, n, m, nr, C, W, H } = this, w = [0, 0, 0], h2 = h * h; let free = true; for (let i = 0; i < n; i++) if (m[i] !== 1){ free = false; break; } this.normals();
    for (let i = 0, o = 0; i < n; i++, o += 3){ if (!m[i]) continue; let vx = (p[o] - q[o]) * damp, vy = (p[o + 1] - q[o + 1]) * damp, vz = (p[o + 2] - q[o + 2]) * damp; w[0] = w[1] = w[2] = 0; if (air) air(p[o], p[o + 1], p[o + 2], w); const rx = w[0] * h - vx, ry = w[1] * h - vy, rz = w[2] * h - vz, d = (rx * nr[o] + ry * nr[o + 1] + rz * nr[o + 2]) * Math.min(.9, ad * h), t = ad * h * tg; vx += nr[o] * d + rx * t; vy += nr[o + 1] * d + ry * t; vz += nr[o + 2] * d + rz * t; q[o] = p[o]; q[o + 1] = p[o + 1]; q[o + 2] = p[o + 2]; p[o] += vx; p[o + 1] += vy - g * h2; p[o + 2] += vz; }
    for (let k = 0; k < it; k++){ for (let c = 0; c < (k & 1 ? 2 : 6); c++){ const di = C[c][0], dj = C[c][1], L2 = C[c][2], ks = C[c][3], off = dj * W + di, i0 = di < 0 ? -di : 0, i1 = di > 0 ? W - di : W, kh = ks * .5; for (let j = 0; j + dj < H; j++) for (let i = i0; i < i1; i++){ const ia = j * W + i, a = ia * 3, b = a + off * 3, ax = p[a], ay = p[a + 1], az = p[a + 2], bx = p[b], by = p[b + 1], bz = p[b + 2], dx = bx - ax, dy = by - ay, dz = bz - az; let ma = 1, mb = 1, f = 1 - 2 * L2 / (dx * dx + dy * dy + dz * dz + L2); if (free) f *= kh; else { ma = m[ia]; mb = m[ia + off]; if (ma + mb === 0) continue; f *= ks / (ma + mb); } const fa = f * ma, fb = f * mb; p[a] = ax + dx * fa; p[a + 1] = ay + dy * fa; p[a + 2] = az + dz * fa; p[b] = bx - dx * fb; p[b + 1] = by - dy * fb; p[b + 2] = bz - dz * fb; } } if (hit && k % 2) for (let i = 0; i < n; i++) if (m[i]) hit(p, q, i * 3); } if (hit) for (let i = 0; i < n; i++) if (m[i]) hit(p, q, i * 3); }
  push(){ const d = this.tex.image.data, p = this.p; for (let i = 0; i < this.n; i++){ d[i * 4] = p[i * 3]; d[i * 4 + 1] = p[i * 3 + 1]; d[i * 4 + 2] = p[i * 3 + 2]; d[i * 4 + 3] = 1; } this.tex.needsUpdate = true; }
}
// 布の点の絵から、なめらかな場所 P と、横・縦の傾き dU・dV を読む（頂点シェーダー）
const SPLINE = `uniform sampler2D uC; uniform vec2 uG;
  vec4 bw(float t){ float a = 1. - t; return vec4(a * a * a, 3. * t * t * t - 6. * t * t + 4., 3. * a * a * a - 6. * a * a + 4., t * t * t) / 6.; } vec4 bd(float t){ float a = 1. - t; return vec4(-a * a, 3. * t * t - 4. * t, -3. * a * a + 4. * a, t * t) * .5; }
  vec3 pt(ivec2 i){ ivec2 m = ivec2(uG) - 1; ivec2 c = clamp(i, ivec2(0), m); vec3 a = texelFetch(uC, c, 0).xyz; if (c != i){ ivec2 r = 2 * c - i; a = 2. * a - texelFetch(uC, clamp(r, ivec2(0), m), 0).xyz; } return a; }
  void spline(vec2 uv, out vec3 P, out vec3 dU, out vec3 dV){ vec2 g = uv * (uG - 1.), i = min(floor(g), uG - 2.), f = g - i; vec4 a = bw(f.x), b = bw(f.y), da = bd(f.x), db = bd(f.y); P = dU = dV = vec3(0.); for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++){ vec3 q = pt(ivec2(i) + ivec2(x - 1, y - 1)); P += q * a[x] * b[y]; dU += q * da[x] * b[y]; dV += q * a[x] * db[y]; } }
`;
// 映りこみ用の部屋：面の灯りを並べて、まわりの光にする。lamps:[[x,y,z, 幅,高さ, 色, 強さ], …]
const lampRoom = (S, bg, lamps, blur = .015) => { const { T, G } = S, es = new T.Scene(), pm = new T.PMREMGenerator(G.r); es.background = new T.Color(bg); for (const [x, y, z, a, b, c, k] of lamps){ const m = new T.Mesh(new T.PlaneGeometry(a, b), new T.MeshBasicMaterial({ color:new T.Color(c).multiplyScalar(k), side:T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); }
  const rt = pm.fromScene(es, blur); pm.dispose(); es.traverse(o => { if (o.geometry){ o.geometry.dispose(); o.material.dispose(); } }); S.scene.environment = rt.texture; S.offs.push(() => rt.dispose()); return rt.texture; };
