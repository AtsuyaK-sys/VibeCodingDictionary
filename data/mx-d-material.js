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
/* ---------- シンバル（溝の向きと光の扇） ---------- 単位は、シンバルの半径を1とする */
items.push({ name:'シンバル：ゆれる円盤の上を、光の扇が走る', en:'Anisotropic Cymbal', h:460, wide:true, tags:['3D', '金属', '筋のある反射', 'ゆれて止まる'],
  desc:'灯りは動いていません。<b>光の扇を走らせているのは、円盤のかたむきだけ</b>です。シンバルの表面には、輪の形の細い溝がびっしり並んでいます。光は溝と直角の向きにだけ広がるので、丸い点にはならず、中心からふちへのびる扇になります。下のボタンで溝をまっすぐにすると光もまっすぐな帯に、溝をなくすと灯りの四角い形がそのまま映ります。円盤を押すと、その場所をたたけます。金属のつまみ・時計・調理器具を、本物の金属に見せたいときの手本です。',
  init:(el) => { let st = null; const off = MX.view3(el, (S) => {
    const { T, w } = S, nar = w < 600, say = caption(S, '#fffefa'), cam = S.cam; if (nar){ cam.fov = 2 * Math.atan(Math.tan(16 * PI / 180) * 1.32 / S.asp) * 180 / PI; cam.updateProjectionMatrix(); }
    // 奥の壁：暗い緑青。左上だけ、灯りがにじむ
    const wall = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest:false, depthWrite:false, uniforms:{ uA:{ value:S.asp } }, vertexShader:'varying vec2 u; void main(){ u = position.xy; gl_Position = vec4(position.xy, .999, 1.); }', fragmentShader:NOISE + TONE + `varying vec2 u; uniform float uA; void main(){ vec2 p = vec2(u.x * uA, u.y); float g = exp(-dot(p - vec2(-.9, .75), p - vec2(-.9, .75)) * .55); vec3 c = mix(vec3(.006, .022, .022), vec3(.026, .10, .092), g); c += (h2(gl_FragCoord.xy) - .5) * .003; gl_FragColor = vec4(tone(c * 1.5), 1.); }` })); wall.frustumCulled = false; wall.renderOrder = -10; S.scene.add(wall);
    // まわりの部屋（映りこみ）：上に大きな四角い灯り、右奥に細い灯り、床の照り返し
    const ROOM = '#ifndef EDGE\n#define EDGE .4\n#endif\n' + NOISE + TONE + SOFTBOX + `
      vec3 room(vec3 p, vec3 d){ vec3 c = mix(vec3(.05, .045, .035), vec3(.10, .085, .06), smoothstep(-.3, .9, d.y)); c += vec3(.16, .09, .04) * smoothstep(0., -.8, d.y); c += vec3(1., .8, .55) * .16 * exp(-dot(d - vec3(.1, .62, -.78), d - vec3(.1, .62, -.78)) * 5.); c += vec3(1., .86, .64) * 2.5 * softbox(p, d, vec3(.25, 3.3, -2.3), normalize(vec3(-.06, -.82, .57)), vec3(1., 0., 0.), vec2(1.0, .72), EDGE);
        c += vec3(1., .93, .8) * 9. * softbox(p, d, vec3(-1.6, 4.2, .6), normalize(vec3(.35, -1., -.12)), normalize(vec3(1., .35, 0.)), vec2(1.0, .8), .5);
        c += vec3(.62, .85, 1.) * 5. * softbox(p, d, vec3(4.2, 1.7, -2.6), normalize(vec3(-1., -.3, .55)), vec3(0., 1., 0.), vec2(1.7, .3), .3);
        c += vec3(1., .55, .25) * 1.6 * softbox(p, d, vec3(-4., .6, -3.), normalize(vec3(1., 0., .8)), vec3(0., 1., 0.), vec2(.9, .5), .3); return c; }`;
    const U = { uMode:{ value:new T.Vector3(1, 0, 0) }, uRing:{ value:new T.Vector4() }, uHit:{ value:new T.Vector2() } };
    // 断面：カップ（中央のふくらみ）→ ゆるい反り → うすいふち
    const pr = []; const hgt = (r) => { const b = .27; return (r < b ? .115 * Math.pow(Math.cos(r / b * PI / 2), .8) : 0) + .085 * (1 - Math.pow(r, 1.9)); };
    for (let i = 0; i <= 90; i++){ const r = .028 + (1 - .028) * i / 90; pr.push(new T.Vector2(r, hgt(r))); } pr.push(new T.Vector2(1.003, -.004), new T.Vector2(.998, -.011)); for (let i = 40; i >= 0; i--){ const r = .028 + (.99 - .028) * i / 40; pr.push(new T.Vector2(r, hgt(r) - .013)); }
    const geo = new T.LatheGeometry(pr, 160);
    const mat = new T.ShaderMaterial({ uniforms:U, side:T.DoubleSide, vertexShader:`varying vec3 vO, vP, vN; varying mat3 vM; uniform vec4 uRing;
      void main(){ vO = position; vec3 q = position; float r = length(q.xz), a = atan(q.z, q.x); q.y += r * r * r * (uRing.x * cos(2. * a + uRing.w) + uRing.y * cos(3. * a - uRing.w) + uRing.z * cos(5. * a)); vec4 wp = modelMatrix * vec4(q, 1.); vP = wp.xyz; vM = mat3(modelMatrix); vN = normalize(vM * normal); gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader:'uniform vec3 uMode;\n#define EDGE (uMode.z > .5 ? .05 : .4)\n' + ROOM + `varying vec3 vO, vP, vN; varying mat3 vM; uniform vec4 uRing;
      // 溝1本ずつの傾き。細かい溝は光の広がりに、太い溝は模様に使う
      float groove(float r){ float f = r * 150.; return (n2(vec2(f, 1.)) - .5) * .15 + (n2(vec2(f * .31, 5.)) - .5) * .12; }
      void main(){ vec3 V = normalize(vP - cameraPosition), N = normalize(vN); if (dot(N, V) > 0.) N = -N; float r = length(vO.xz), a = atan(vO.z, vO.x), up = step(0., (transpose(vM) * N).y);
        vec3 R3 = normalize(vM * vec3(vO.x / max(r, 1e-3), 0., vO.z / max(r, 1e-3))); vec3 B = normalize(R3 - N * dot(R3, N)), Tn = cross(N, B);      // B：溝と直角（半径の向き）
        // たたいて作った浅いくぼみ
        vec2 q = vO.xz * 9.; float e = .05, d0 = n2(q), dx = n2(q + vec2(e, 0.)) - d0, dz = n2(q + vec2(0., e)) - d0; vec3 dent = vM * vec3(dx, 0., dz) / e * .035 * (1. - .94 * uMode.z);
        // ふちの波（たたいた直後の細かいふるえ）
        float rr = r * r; float wv = rr * 1.6; vec3 rip = B * wv * (uRing.x * cos(2. * a + uRing.w) + uRing.y * cos(3. * a - uRing.w) + uRing.z * cos(5. * a)) - Tn * rr * (2. * uRing.x * sin(2. * a + uRing.w) + 3. * uRing.y * sin(3. * a - uRing.w) + 5. * uRing.z * sin(5. * a));
        float bell = smoothstep(.265, .255, r), gr = groove(r) * (1. - bell * .7);
        vec3 lin = normalize(vM * vec3(1., 0., 0.)); lin = normalize(lin - N * dot(lin, N)); vec3 lb = cross(N, lin); float lg = (n2(vec2(vO.z * 170., vO.x * 3.)) - .5) * .16;
        vec3 Nb = normalize(N + dent + rip + uMode.x * B * gr + uMode.y * lb * lg);
        vec3 ax = uMode.y > .5 ? lb : B, ay = uMode.y > .5 ? lin : Tn; float sx = uMode.z > .5 ? .012 : mix(.30, .16, bell), sy = uMode.z > .5 ? .012 : .022;
        // 溝と直角の向きにだけ大きく散らして、部屋の光を集める
        vec3 c = vec3(0.); float W = 0., j = h2(gl_FragCoord.xy) - .5; for (int i = 0; i < 22; i++){ float k = (float(i) + .5 + j * .9) / 22. * 2. - 1.; float g = exp(-k * k * 2.6); vec3 n = normalize(Nb + ax * k * sx * 1.7 + ay * sy * sin(float(i) * 2.4 + j * 6.)); vec3 L = reflect(V, n); float z = max(dot(L, N), 0.); c += room(vP, L) * g * z; W += g; } c /= W;
        vec3 br = mix(vec3(.95, .62, .24), vec3(.86, .50, .17), n2(vO.xz * 3.)); float fr = pow(1. - max(dot(-V, N), 0.), 5.); br = mix(br, vec3(1., .9, .7), fr);
        // 手の油とくもり：少し暗く、少し赤い
        float old = smoothstep(.45, .8, fb2(vO.xz * 3.1 + 4.)) * .35 + bell * .12; br *= mix(vec3(1.), vec3(.66, .52, .42), old);
        br *= 1. - .35 * smoothstep(.02, 0., abs(r - .262)); c *= br; if (up < .5) c *= .45; c *= smoothstep(.03, .11, r) * .5 + .5;
        gl_FragColor = vec4(tone(c * 1.25), 1.); }` });
    // つり下げの軸：傾きは軸のまわりのふりこ
    const piv = S.group(), cy = new T.Mesh(geo, mat); cy.position.y = -.10; piv.add(cy);
    const std = (base, x) => new T.ShaderMaterial({ side:T.DoubleSide, uniforms:{ uC:{ value:new T.Color(base) }, uR:{ value:x } }, vertexShader:'varying vec3 vP, vN; void main(){ vec4 q = modelMatrix * vec4(position, 1.); vP = q.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * q; }', fragmentShader:ROOM + `varying vec3 vP, vN; uniform vec3 uC; uniform float uR; void main(){ vec3 V = normalize(vP - cameraPosition), N = normalize(vN), c = vec3(0.); if (dot(N, V) > 0.) N = -N; for (int i = 0; i < 8; i++){ float a = float(i) * 2.4 + h2(gl_FragCoord.xy) * 6.28; vec3 n = normalize(N + vec3(cos(a), sin(a * 1.7), sin(a)) * uR * sqrt(float(i) / 8.)); c += room(vP, reflect(V, n)); } c /= 8.; float d = max(dot(N, normalize(vec3(-.4, 1., .2))), 0.); vec3 o = uR > .5 ? uC * (.05 + 1.1 * d) + c * .02 : c * uC; gl_FragColor = vec4(tone(o * 1.25), 1.); }` });
    const steel = std('#c9ced2', .12), felt = std('#7a1f22', 1), wood = std('#c98f55', 1);
    const lathe = (p, m, y) => { const o = new T.Mesh(new T.LatheGeometry(p.map(([a, b]) => new T.Vector2(a, b)), 40), m); o.position.y = y; S.scene.add(o); return o; };
    const rod = lathe([[0, .3], [.020, .3], [.024, .29], [.024, -9], [.0, -9]], steel, 0), f1 = lathe([[.026, .05], [.07, .05], [.082, .038], [.082, .012], [.07, 0], [.026, 0]], felt, .105);
    lathe([[.026, .07], [.034, .07], [.036, .06], [.036, .01], [.03, 0]], steel, .157); { const wg = new T.Mesh(new T.CapsuleGeometry(.016, .13, 6, 16), steel); wg.rotation.z = PI / 2; wg.position.y = .20; S.scene.add(wg); }
    lathe([[.03, 0], [.09, -.004], [.095, -.02], [.05, -.03], [.05, -.16], [.04, -.17]], steel, -.03);
    { const J = [[.0, .10], [.045, .10], [.055, .085], [.055, -.085], [.045, -.10], [0, -.10]]; lathe(J, steel, -.62); const k = new T.Mesh(new T.CapsuleGeometry(.022, .16, 6, 16), steel); k.rotation.z = PI / 2; k.position.set(.12, -.62, .02); S.scene.add(k); }
    // ばち
    const stick = S.group(), sg = new T.Mesh(new T.LatheGeometry([[0, 0], [.018, .004], [.032, .03], [.034, .06], [.022, .11], [.020, .14], [.036, .5], [.046, 1], [.048, 2.6], [0, 2.62]].map(([a, b]) => new T.Vector2(a, b)), 28), wood); stick.add(sg); sg.rotation.x = PI / 2;
    // 傾き（x・z の向き）。軸で支えたふりことして、2つの向きに少しちがう速さでゆれる
    let ax = 0, az = 0, vx = 0, vz = 0, ring = 0, ph = 0, since = 9, near = 0, swing = 0; const HZ = .62, LOOP = 9.5, HITS = [[.9, 1], [6.1, .85]], REST = [.0, .0];
    const hit = (x, z, f) => { const L = Math.hypot(x, z) || 1; vx += z / L * -f * 0 + (-z) * 0; vx += z * f * 2.2; vz -= x * f * 2.2; ring = Math.min(1.2, ring + f); since = 0; };
    let done = -1, tm = 0, man = -9; const SP = [.62, .74];      // ばちが当たる所（手前の右）
    const run = (dt) => { const w1 = TAU * HZ, z = .050; const n = 3, h = dt / n; for (let i = 0; i < n; i++){ vx += (-w1 * w1 * ax - 2 * z * w1 * vx) * h; vz += (-w1 * w1 * 1.13 * az - 2 * z * w1 * vz) * h; ax += vx * h; az += vz * h; } ring *= Math.exp(-dt * 1.15); ph += dt * 9; since += dt; };
    S.sim = (dt) => { tm += dt; const u = mod(tm, LOOP), k = Math.floor(tm / LOOP); HITS.forEach(([t, f], i) => { const id = k * 10 + i; if (u >= t && u < t + .1 && done < id){ done = id; if (tm - man > 5) hit(SP[0], SP[1], f); } }); run(dt); };
    const ray = new T.Raycaster(); S.box.style.cursor = 'pointer'; S.box.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; const b = S.box.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const q = ray.intersectObject(cy)[0]; if (q){ const p = cy.worldToLocal(q.point.clone()); hit(p.x, p.z, .9); man = tm; } });
    S.frame = () => { const m = st ? st.g : 0; U.uMode.value.set(m === 0 ? 1 : 0, m === 1 ? 1 : 0, m === 2 ? 1 : 0); piv.rotation.set(ax + .16, 0, az - .07); const R = ring * .016; U.uRing.value.set(R * Math.cos(ph), R * .8 * Math.cos(ph * 1.37), R * .6 * Math.cos(ph * 1.9), ph * .15);
      const u = mod(tm, LOOP); let sx = 9; for (const [t] of HITS) if (Math.abs(u - t) < Math.abs(sx)) sx = u - t; const lift = sx < 0 ? ease.inQuad(clamp(-sx / .5)) * .9 + 0 : ease.outQuad(clamp(sx / .55)) * .9; const show = tm - man > 5 && Math.abs(sx) < .62; stick.visible = show;
      if (show){ const y = hgt(.96) - .10 + SP[1] * 0; stick.position.set(SP[0] * 1.0, y + .02 + lift * .5, SP[1] * 1.0 + lift * .1); stick.rotation.set(-.12 + lift * .75, .55, 0, 'YXZ'); }
      const tilt = Math.hypot(ax, az), v = Math.hypot(vx, vz); swing = Math.max(tilt, v / (TAU * HZ)); say(m === 1 ? '筋がまっすぐだと、光もまっすぐな帯になる' : m === 2 ? '筋をなくすと、灯りの形がそのまま映る' : since < .5 ? 'ふちを打つ' : swing > .05 ? '円盤がかたむくと、光の扇が走る' : '溝が輪なので、光は中心から扇に開く'); };
  }, { cam:[0, 2.05, 2.75], target:[0, -.13, 0], fov:32, fit:1.62, still:2.2, sun:false, orbit:false, cls:'mx-d-material-cymbal', bg:'#0b2422', label:'暗い緑の部屋で、真ちゅう色のシンバルがゆれ、中心から開く扇形の光が表面を走る' });
    st = MX.panel(el, [['g', '筋の向き', ['輪の筋', 'まっすぐな筋', '筋なし'], 0]]); return off; },
  recipe:[['形', '半径を1として、中央のカップが半径.27・高さ.115、全体の反りが.085、厚みは約.012'], ['光の広がり', '溝と直角の向きに .30、溝の向きに .022。細長く散らすことが、扇の正体'], ['溝', '半径の中に太さのちがう溝を2種類。光の扇の中に細い輪のしまを出す'], ['灯り', '左上に大きな白い四角（少し黄色）、奥の上にも四角い灯り、右奥に細長い青白い灯り、左奥に弱い橙。どれも動かさない'], ['ゆれ', '1秒に0.62往復。直角の向きは6%だけ速くして、同じ道を通らせない。打った直後は約30度まで傾き、5秒で3分の1ほどに小さくなる弱い減衰'], ['1周', '9.5秒。0.9秒に強く、6.1秒に少し弱く打つ'], ['色', '真ちゅう（明るい所 #fff3c4、暗い所 #8a5a1c 前後）、壁 #2c7b74 から #12302f、フェルト #7a1f22']],
  reduce:'円盤がかたむき、光の扇が開いた1枚で止めます。',
  prompt:`three.js で、スタンドにのったシンバルが打たれてゆれ、表面を「光の扇」が走る場面を作ってください。いちばん大事なのは、光の返り方です。
・構図：カメラは正面の少し上（円盤の中心から見て、上へ約35度）、画角32度。円盤が画面の高さの約7割。背景は深い緑青（#12302f）で、左上だけ灯りがにじんで明るい（#2c7b74）。物は円盤・細い鉄の軸・赤いフェルト・ちょうねじ・木のばちだけ。
・形：断面の線を回して作る（LatheGeometry）。中央に半径27%のカップ、外はゆるい反り、ふちはうすい。平らな円柱は使わない。
・素材：真ちゅう。表面に輪の形の細い溝がある金属として、筋のある反射（異方性）を計算する。面の向きを「溝と直角＝中心からふちへの向き」にだけ大きく（0.30）、溝の向きにはほとんど（0.022）散らした22本の線で、まわりの灯りを調べて平均する。すると光は丸い点にならず、中心から開く扇になる。
・溝は半径に沿った細かいノイズで面の向きをゆらし、扇の中に細い輪のしまを出す。たたいて作った浅いくぼみと、うすい手のくもりも足す。
・灯り：左上に大きな白い四角い面、奥の上（円盤が正面に映す所）にも四角い面、右奥に細長い青白い面、左奥に弱い橙の面。どれも動かさない。
・動き：0.9秒に、ばちが手前右のふちを打つ。円盤は、軸で支えたふりことして2つの向きにゆれる（1秒に0.62往復、直角の向きは6%速く、減衰は弱い）。打った直後は約30度まで大きく傾き、だんだん小さくなる。打った直後だけ、ふちが細かく波打つ。6.1秒に少し弱くもう一度。1周9.5秒。
・動くのは円盤だけ。光の扇は、かたむきに合わせてひとりでに走る（光に動きを付けない）。
・下に「輪の筋／まっすぐな筋／筋なし」のボタン。散らす向きを変えて、光が扇・帯・灯りの形そのままに変わることを見せる（筋なしの時は、打ってできたくぼみもほとんど消し、四角い灯りがはっきり映るようにする）。円盤を押すと、その場所を打つ。
・スマホでは円盤が画面の幅いっぱいに入るまで画角を広げる。動きを減らす設定では、扇が開いた1枚で止める。`,
  code:`// 溝と直角の向き(across)にだけ大きく散らして、まわりの光を集める（フラグメントシェーダー）
vec3 radial = normalize(vec3(p.x, 0., p.z));              // 中心から外へ
vec3 across = normalize(radial - N * dot(radial, N));     // 輪の溝と直角
vec3 along  = cross(N, across);                           // 溝の向き
vec3 sum = vec3(0.); float w = 0.;
for (int i = 0; i < 22; i++){
  float k = (float(i) + .5) / 22. * 2. - 1.;              // -1〜1
  float g = exp(-k * k * 2.6);
  vec3 n = normalize(N + across * k * .30 + along * .022 * sin(float(i) * 2.4));
  sum += room(reflect(view, n)) * g;  w += g;             // room() は灯りのある部屋の色
}
vec3 color = brass * sum / w;` });
/* ---------- はちみつ（折り重なる糸） ---------- 光を後ろから通し、厚さで色を決める */
items.push({ name:'はちみつ：細い糸が、輪になって積み上がる', en:'Honey Coil', h:460, wide:true, tags:['3D', '液体', '透ける色', '積もる'],
  desc:'細く落ちたはちみつは、まっすぐには積もりません。下がつかえると糸が曲がり、<b>くるくると輪を描きながら積み重なって</b>、高くなりすぎると横へくずれ、また巻きはじめます。甘そうに見えるのは、光を後ろから通しているからです。糸のように薄い所は淡い黄色、輪が重なった厚い所は濃いこはく色。この色の差は、おもに光が通ってきた厚さから出ています。食品・化粧品・飲み物の見せ場や、「たまっていく」進み具合の絵に使えます。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, cam } = S, nar = w < 600, say = caption(S, '#5a2f08'); if (nar){ cam.position.multiplyScalar(1.1); cam.lookAt(0, .40, 0); cam.updateMatrixWorld(); }
    const L = [-.22, .60, -.77];
    // 朝の窓。はちみつの真後ろに置く
    const SKY = NOISE + TONE + SOFTBOX + `
      vec3 sky(vec3 p, vec3 d){ vec3 c = mix(vec3(.46, .27, .12), vec3(.86, .66, .38), smoothstep(-.25, .55, d.y - .35 * d.z)); vec3 W = vec3(1., .90, .70) * 1.75, C = vec3(-.35, 1.15, -4.6), N = vec3(0., 0., 1.), X = vec3(1., 0., 0.);
        float a = softbox(p, d, C + vec3(-.98, 0., 0.), N, X, vec2(.86, 1.75), .28) + softbox(p, d, C + vec3(.98, 0., 0.), N, X, vec2(.86, 1.75), .28); c = mix(c, W, clamp(a, 0., 1.));
        c += vec3(1., .97, .92) * 4. * softbox(p, d, vec3(-3.4, 2.4, 1.8), normalize(vec3(1., -.6, -.45)), normalize(vec3(.45, 0., 1.)), vec2(.42, 1.3), .05); return c * mix(.42, 1., smoothstep(.9, -.3, d.z)); }
      const vec3 SG = vec3(1.1, 7.2, 23.); const vec3 LD = vec3(${L.map(v => v.toFixed(3)).join(',')}); uniform vec4 uPile; uniform vec2 uLean;      // uPile: 上の高さ, 下の高さ, たまりのふくらみ
      float chord(vec3 p, vec3 d, vec3 c, vec3 e){ vec3 o = (p - c) / e, q = d / e; float A = dot(q, q), b = dot(o, q), k = dot(o, o) - 1., D = b * b - A * k; if (D < 0.) return 0.; D = sqrt(D); return max(0., (-b + D) / A) - max(0., (-b - D) / A); }
      float tower(vec3 p){ vec2 o = uLean * .4 - p.xz; float t = dot(o, LD.xz) / dot(LD.xz, LD.xz), y = p.y + LD.y * t; vec2 q = p.xz + LD.xz * t - uLean * .4; return .34 * exp(-dot(q, q) * 26.) * smoothstep(uPile.x + .16, uPile.x - .22, y) * smoothstep(-.05, .20, t); }
      float toLight(vec3 p){ return chord(p, LD, vec3(0., -.02, 0.), vec3(.86, .20 + uPile.z, .78)) + tower(p); }`;
    const V = 'varying vec3 vP, vN; void main(){ vec4 q = modelMatrix * vec4(position, 1.); vP = q.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * q; }';
    const U = { uPile:{ value:new T.Vector4(.5, .2, 0, 0) }, uLean:{ value:new T.Vector2() } }, back = { value:1 };      // back=1：下絵用（明るさのまま）
    const cdir = 'uniform vec3 uX, uY, uZ;', cu = { uX:{ value:new T.Vector3() }, uY:{ value:new T.Vector3() }, uZ:{ value:new T.Vector3() } }; cam.updateMatrixWorld(); { const k = Math.tan(cam.fov * PI / 360); cu.uX.value.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(k * S.asp); cu.uY.value.setFromMatrixColumn(cam.matrixWorld, 1).multiplyScalar(k); cu.uZ.value.setFromMatrixColumn(cam.matrixWorld, 2).multiplyScalar(-1); }
    backdrop(S, cdir + 'uniform float uRaw;' + SKY + 'void main(){ vec3 d = normalize(uZ + uX * u.x + uY * u.y), c = sky(cameraPosition, d); c *= 1. - .16 * dot(u, u); gl_FragColor = vec4(uRaw > .5 ? c : tone(c), 1.); }', { ...U, ...cu, uRaw:back });
    // 皿と机
    const plP = [[0, 0], [1.0, 0], [1.12, .008], [1.3, .055], [1.5, .13], [1.6, .155], [1.635, .152], [1.63, .135], [1.5, .10], [1.3, .02], [1.0, -.05], [0, -.05]].map(([a, b]) => new T.Vector2(a, b)), curve = [...Array(61)].map((_, i) => { const r = i / 60 * 1.6; return new T.Vector2(r, .155 * sm(1.0, 1.62, r)); }).concat(plP.slice(5));
    const gm = new T.ShaderMaterial({ side:T.DoubleSide, uniforms:{ ...U, uRaw:back, uTab:{ value:0 } }, vertexShader:V, fragmentShader:'varying vec3 vP, vN; uniform float uRaw;' + SKY + `void main(){ vec3 p = vP, n = normalize(vN), v = normalize(p - cameraPosition); if (dot(n, v) > 0.) n = -n; float r = length(p.xz); bool tab = p.y < -.045;
      vec3 al = tab ? mix(vec3(.55, .33, .17), vec3(.66, .42, .23), fb2(vec2(p.x * 2., p.z * 26.))) : vec3(.95, .93, .89); if (!tab) al = mix(al, vec3(.07, .19, .40), .9 * (smoothstep(.016, .010, abs(r - 1.47)) + smoothstep(.007, .003, abs(r - 1.415))));
      float s = tab ? 0. : toLight(p); vec3 tr = exp(-SG * s * .75); float k = max(dot(n, LD), 0.);
      vec3 c = al * (vec3(.34, .27, .20) + vec3(1., .93, .80) * 1.25 * k * tr); c += al * vec3(1., .47, .03) * .55 * smoothstep(.02, .2, s) * exp(-s * 1.4);      // 透けた光が、こはく色になって手前の皿へ落ちる
      if (tab) c *= mix(.25, 1., smoothstep(1.55, 2.15, length(p.xz - vec2(.06, .28)))); else { c *= mix(.55, 1., smoothstep(.0, .10, length(p.xz / vec2(.86, .78)) - 1. + .02)); vec3 R = reflect(v, n); c += sky(p, R) * (.03 + .4 * pow(1. - max(dot(-v, n), 0.), 5.)); }
      c = mix(c, sky(cameraPosition, v), smoothstep(5., 11., length(p - cameraPosition)) * .8); gl_FragColor = vec4(uRaw > .5 ? c : tone(c), 1.); }` });
    const pl = new T.Mesh(new T.LatheGeometry(curve, 128), gm); S.scene.add(pl); const tb = new T.Mesh(new T.CircleGeometry(12, 40), gm); tb.rotation.x = -PI / 2; tb.position.y = -.055; S.scene.add(tb);
    // たまり（下に広がった分）
    const MR = 40, MS = 96, mg = new T.LatheGeometry([...Array(MR + 1)].map((_, i) => new T.Vector2(.9 * i / MR, 0)), MS); { const a = mg.index.array; for (let i = 0; i < a.length; i += 3){ const q = a[i]; a[i] = a[i + 1]; a[i + 1] = q; } } const mound = new T.Mesh(mg);
    const bg = new T.CircleGeometry(.9, 96); bg.rotateX(PI / 2); { const a = bg.attributes.position; for (let i = 0; i < a.count; i++){ const x = a.getX(i), z = a.getZ(i), s = Math.atan2(x, z), q = 1 + .035 * Math.sin(s * 3 + 1) + .02 * Math.sin(s * 5); a.setXYZ(i, x * q, -.003, z * .92 * q); } } const under = new T.Mesh(bg);
    // 糸：下の古い輪から、落ちてくる所まで1本でつなぐ
    const N = 560, RS = 14, tg = new T.BufferGeometry(), tp = new Float32Array((N + 1) * (RS + 1) * 3), tn = new Float32Array(tp.length), ix = []; for (let i = 0; i < N; i++) for (let j = 0; j < RS; j++){ const a = i * (RS + 1) + j, b = a + RS + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } tg.setIndex(ix); tg.setAttribute('position', new T.BufferAttribute(tp, 3).setUsage(T.DynamicDrawUsage)); tg.setAttribute('normal', new T.BufferAttribute(tn, 3).setUsage(T.DynamicDrawUsage)); const rope = new T.Mesh(tg); rope.frustumCulled = mound.frustumCulled = false; S.scene.add(mound, rope, under);
    const Q = seeThrough(S, [mound, rope, under], 3.4);
    under.material = rope.material = mound.material = new T.ShaderMaterial({ uniforms:{ ...U, uB:{ value:Q.B.texture }, uK:{ value:Q.K.texture }, uRes:{ value:Q.res } }, vertexShader:V, fragmentShader:'varying vec3 vP, vN; uniform sampler2D uB, uK; uniform vec2 uRes;' + SKY + `void main(){ vec3 n = normalize(vN), v = normalize(vP - cameraPosition); vec2 uv = gl_FragCoord.xy / uRes; float K = max(texture2D(uK, uv).r, 0.), nv = max(dot(-v, n), 0.), F = .035 + .965 * pow(1. - nv, 5.);
      // 曲がって見える背景。ふちほど大きくずらす
      vec3 vn = mat3(viewMatrix) * n; vec2 off = -vn.xy * (.05 + .22 * (1. - nv)) * clamp(K * 3., .25, 1.); off.x *= uRes.y / uRes.x; vec3 bg = textureLod(uB, uv + off, 1.5 + 3. * smoothstep(.1, .6, K)).rgb;
      float s = toLight(vP - n * .02); vec3 c = bg * exp(-SG * K) * 1.15;
      vec3 glow = vec3(1., .36, .025) * exp(-vec3(.6, 2.4, 6.) * s) * (1. - exp(-K * 6.)) * .95; float rim = pow(1. - nv, 2.); c += glow * (.55 + .7 * rim) + vec3(1., .5, .05) * .10 * smoothstep(0., .4, K); c *= mix(1., .55, smoothstep(.45, 1., 1. - nv) * smoothstep(.02, .12, K));
      vec3 R = reflect(v, n); c = mix(c, sky(vP, R), F * .9); c += vec3(1.) * smoothstep(.985, .999, dot(R, normalize(vec3(-.55, .62, .55)))) * 1.2; gl_FragColor = vec4(tone(c), 1.); }` });
    const mp = mg.attributes.position, mn = mg.attributes.normal, RC = .135, RT = .046, BASE = .20, LOW = .30, HIGH = .70, RATE = 1.0, PIT = .080; let turn = 3.2, top = .46, fall = 0, ld = .6, lean = 0, state = 0, n = 0, skirt = 0, ct = 0, hitM = 0; const FT = 1.7; const bulge = new Spring(0, 1.0, .4);
    const mh = (r) => { const q = clamp(1 - Math.pow(r / .9, 2)); return Math.pow(q, .62) * (.145 + bulge.x) + (.11 + skirt * .06) * Math.exp(-r * r / (.045 + skirt * .03)) + .010 * Math.sin(r * 40 - turn * .8) * Math.exp(-Math.pow((r - .33) / .16, 2)) - .004; };
    S.sim = (dt) => { turn += RATE * dt; if (state === 0){ top += dt * .072; skirt = damp(skirt, 0, .8, dt); lean = damp(lean, inv(.5, HIGH, top) * .03, 3, dt); if (top > HIGH){ state = 1; fall = 0; ct = 0; hitM = 0; n++; ld = [.35, 2.7, -.3, 3.5][n % 4]; } } else { fall += dt / FT; ct += RATE * dt; top = lerp(HIGH, LOW, sm(0, .55, fall)); lean = .03 * (1 - sm(0, .3, fall)); skirt = sm(.25, .9, fall); if (fall >= .45 && !hitM){ hitM = 1; bulge.v += .22; } if (fall >= 1){ state = 0; lean = 0; } } bulge.step(dt); };
    const mr = new Float32Array(MR + 1), my = new Float32Array(MR + 1), md = new Float32Array(MR + 1), CJ = [...Array(RS + 1)].map((_, j) => Math.cos(j / RS * TAU)), SJ = [...Array(RS + 1)].map((_, j) => Math.sin(j / RS * TAU)), cx = new Float32Array(N + 1), cy = new Float32Array(N + 1), cz = new Float32Array(N + 1), cr = new Float32Array(N + 1), cf = new Float32Array(N + 1), H = 3.0, A = new T.Vector3(), B1 = new T.Vector3(), C1 = new T.Vector3(), UPV = new T.Vector3(0, 1, 0), Lx = () => Math.cos(ld) * lean, Lz = () => Math.sin(ld) * lean;
    S.frame = () => { const th = turn * TAU, lx = Lx(), lz = Lz(), KT = 8.6, NS = 440, dx = Math.cos(ld), dz = Math.sin(ld);
      for (let i = 0; i <= N; i++){ let x, y, z, r = RT, fl = 1; if (i <= NS){ const age = KT * (1 - i / NS), a = th - age * TAU, R = RC + .0016 * age * age, k = clamp(1 - age / 6.5), kk = k * k; y = top - PIT * age + .0016 * age * age; x = Math.cos(a) * R + lx * kk * 2.2; z = Math.sin(a) * R + lz * kk * 2.2; y += (Math.cos(a) * Math.cos(ld) + Math.sin(a) * Math.sin(ld)) * -lean * .55 * k; r = RT * (1 + .022 * age) * sm(.05, .19, y); y = Math.max(y, .03); fl = 1;
          // くずれる輪：上の輪から順に、横へ寝て広がり、つぶれて、たまりに沈む
          if (state && age > ct - .3){ const b = sm(ct - .3, ct + .25, age), a0 = Math.max(0, age - ct), g = clamp((fall - .055 * a0) / .36), q = Math.pow(g, 1.5) * (1.5 - .5 * g), up = clamp(1 - a0 / 5.2), of = (.36 * up + .02) * sm(0, 1, g), R1 = RC + .0016 * a0 * a0 + (.05 + .07 * up) * q, x1 = Math.cos(a) * R1 + dx * (of + .06 * up * up), z1 = Math.sin(a) * R1 + dz * (of + .06 * up * up), sk = sm(.52, .86, fall - .02 * a0), y0 = HIGH - PIT * a0 + .0016 * a0 * a0, yt = mh(Math.hypot(x1, z1 / .92)) + RT * (.35 - 1.3 * sk); let y1 = lerp(Math.max(y0, .03), yt, q) - (Math.cos(a) * dx + Math.sin(a) * dz) * .13 * up * Math.sin(PI * Math.min(1, g * 1.05)); const m = sm(.86, 1, fall), bb = b * (1 - m), r1 = RT * (1 + .25 * q) * (1 - sk) * (g < 1 ? Math.max(sm(.05, .19, y0), q * up) : 1); x = lerp(x, x1, bb); y = lerp(y, y1, bb); z = lerp(z, z1, bb); r = lerp(r, r1, bb); fl = lerp(1, lerp(1, .5, q), bb); } }
        else { const s = (i - NS) / (N - NS), q = s * 1.0, dy = (H - top) * (.02 * s + .98 * Math.pow(s, 2.1)), a = th + 1.5 * (1 - Math.exp(-s * 9)), k = Math.exp(-dy / .17); y = top + dy; x = Math.cos(a) * RC * k + lx * 2.2 * k; z = Math.sin(a) * RC * k + lz * 2.2 * k; y += (Math.cos(a) * Math.cos(ld) + Math.sin(a) * Math.sin(ld)) * -lean * .55 * k; r = RT * lerp(1, .92, sm(0, .25, s)) * (1 + .22 * s * s); } cx[i] = x; cy[i] = y; cz[i] = z; cr[i] = r; cf[i] = fl; }
      for (let i = 0; i <= N; i++){ const a = Math.max(0, i - 1), b = Math.min(N, i + 1); A.set(cx[b] - cx[a], cy[b] - cy[a], cz[b] - cz[a]).normalize(); const ba = i <= NS ? th - KT * (1 - i / NS) * TAU : th + 1.5 * (1 - Math.exp(-(i - NS) / (N - NS) * 9)); B1.set(Math.cos(ba), 0, Math.sin(ba)); B1.addScaledVector(A, -B1.dot(A)).normalize(); C1.crossVectors(A, B1); const rr = i === 0 || i === N ? 0 : cr[i];
        for (let j = 0; j <= RS; j++){ const c = CJ[j], s = SJ[j], o = (i * (RS + 1) + j) * 3, X = B1.x * c + C1.x * s, Y = B1.y * c + C1.y * s, Z = B1.z * c + C1.z * s; tn[o] = X; tn[o + 1] = Y / cf[i]; tn[o + 2] = Z; tp[o] = cx[i] + X * rr; tp[o + 1] = cy[i] + Y * rr * cf[i]; tp[o + 2] = cz[i] + Z * rr; } }
      tg.attributes.position.needsUpdate = tg.attributes.normal.needsUpdate = true;
      for (let i = 0; i <= MR; i++){ const r = .9 * Math.pow(i / MR, .9), e = .008; mr[i] = r; my[i] = mh(r); md[i] = (mh(r + e) - mh(Math.max(0, r - e))) / (r < e ? r + e : 2 * e); } { const P3 = mp.array, N3 = mn.array; for (let j = 0, o = 0; j <= MS; j++){ const s = j / MS * TAU, c1 = Math.sin(s), s1 = Math.cos(s), wob = 1 + .035 * Math.sin(s * 3 + 1) + .02 * Math.sin(s * 5); for (let i = 0; i <= MR; i++, o += 3){ const d = md[i], l = 1 / Math.sqrt(d * d + 1), r = mr[i] * wob; P3[o] = c1 * r; P3[o + 1] = my[i]; P3[o + 2] = s1 * r * .92; N3[o] = -d * c1 * l; N3[o + 1] = l; N3[o + 2] = -d * s1 * l; } } } mp.needsUpdate = mn.needsUpdate = true;
      U.uPile.value.set(top, BASE, bulge.x, 0); U.uLean.value.set(lx * 2, lz * 2); back.value = 1; Q.pass(); back.value = 0;
      say(state ? '高くなりすぎて、輪がくずれる' : top < LOW + .12 && n ? 'くずれた所から、また巻きはじめる' : '糸が輪を描き、1周ごとに積み重なる'); };
  }, { cam:[0, 1.12, 3.35], target:[0, .345, 0], fov:23.5, fit:.95, still:3.2, sun:false, orbit:false, cls:'mx-d-material-honey', bg:'#f0ddb0', label:'白い皿の上へ、透けるこはく色のはちみつが細い糸で落ち、輪になって積み重なる' }),
  recipe:[['糸', '太さ（半径）.046、輪の半径 .135。1秒に1周'], ['積み重なり', '1周ごとに .080 下がる。古い輪ほど少しふくらみ、広がり、すき間がつまる'], ['くずれる高さ', '皿から .70。1.7秒かけて、上の輪から順に横へ寝て、広がり、つぶれて、たまりに沈む。次にくずれるまで約5.6秒'], ['厚さの色', '厚さ1あたりの吸う強さを、赤1.1・緑7.2・青23にする。赤は通り、青はすぐ消えるので、薄いと黄、厚いとこはく色'], ['光', '真後ろに朝の大きな窓（2枚に分かれた四角、少し黄色い白）、手前左に細長い灯り。輪の1本ずつに、短い白い映りこみを1つ付ける'], ['レンズ', '画角23.5度。皿から見て、上へ約13度の低い位置'], ['色', '皿 #f2ede4、皿の線 #7e93ad、机 #d8b57c、窓 #f3efe6']],
  reduce:'輪が6段ほど積み重なった1枚で止めます。',
  prompt:`three.js で、白い皿に細いはちみつの糸が落ち、輪になって積み重なる場面を作ってください。主役は「光が通った厚さで変わる色」です。
・構図：皿のすぐ上の低い位置（見下ろす角度は約13度）、画角23.5度の近い写真。画面のまん中に輪の塔、下に平たく広がったたまり。皿は白い磁器で、ふちに青灰色の細い線を2本。机は明るい木。
・光：真後ろに朝の大きな窓を置く（ぼけた白い四角を2枚、少し黄色）。手前左の上に細長い灯りを1つ置き、はちみつの表面に短い白い映りこみを出す。皿には、はちみつを通ったこはく色の光が落ちる。
・糸の形：落ちてくる糸と積もった輪を、1本の長い管で作る。糸の先は半径0.135の輪を1秒に1周で回り、管の半径は0.046。1周前の輪は0.080下、2周前はさらに下…と続き、古い輪ほど少し太く、広がり、すき間がつまる。落ちてくる部分は上ではまん中にまっすぐ、下に近づくほど輪の先へ寝て、なめらかにつながる。
・色の出し方：1回目に背景だけを絵に描く。2回目に、はちみつの形だけを「裏面までの距離 − 表面までの距離」を足し合わせる描き方で描き、光が通る厚さ K を求める。最後に「背景の色 × exp(−吸う強さ × K)」。吸う強さは赤1.1・緑7.2・青23。背景を読む場所は、面の向きに合わせてずらし、曲がって見せる。ふちにだけ、まわりの映りこみを強くのせる。
・中で散った光として、後ろからの光が届く所にこはく色（赤1・緑.36・青.03）を少し足す。
・動き：塔が0.70の高さになったら、上の輪から順に横へ寝て、広がりながらつぶれ、たまりの上に重なってから沈む（全部で1.7秒）。新しい糸は、低くなった0.30の高さから巻きはじめる。下のたまりが1回ふくらんで静まり、糸は止めない。塔の影はぼかし、板のような四角い影を出さない。くずれる向きは毎回変える。
・スマホではカメラを1割下げ、塔と糸を画面のまん中に置く。動きを減らす設定では、6段ほど積み重なった1枚で止める。`,
  code:`// 光が通る厚さを、形をけずらずに求める（表も裏も描いて、足し合わせる）
const thickness = new THREE.ShaderMaterial({
  side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false,
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  vertexShader: \`varying vec3 v;
    void main(){ vec4 q = modelViewMatrix * vec4(position, 1.); v = q.xyz; gl_Position = projectionMatrix * q; }\`,
  fragmentShader: \`varying vec3 v;      // 裏面は +、表面は −。合計が「中を通った長さ」になる
    void main(){ gl_FragColor = vec4(gl_FrontFacing ? -length(v) : length(v), 0., 0., 1.); }\`
});
// 本番の素材（フラグメントシェーダー）
// float K = texture2D(thicknessMap, uv).r;
// vec3 color = texture2D(backMap, uv + bend).rgb * exp(-vec3(1.1, 7.2, 23.) * K);` });
/* ---------- 金箔（うすさ） ---------- 1辺を1とする。左は暗い壁、右は明るい障子 */
items.push({ name:'金箔：息でふるえ、光に透かすと青緑になる', en:'Gold Leaf', h:460, wide:true, tags:['3D', '金属', 'うすい膜', 'ゆれる'],
  desc:'金箔の厚さは、およそ1万分の1ミリ。<b>暗い壁の前では金色に光りますが、明るい障子の前へ動かすと、同じ箔が青緑に透けます</b>。うすい金は、黄色い光をはね返し、緑のあたりの光を少しだけ通すからです。障子の桟まで透けて見えます。息をかけると、重さのない膜らしく、しわの1つずつがちがう向きに光ります。画面を押すと息をかけられます。高級な箱・賞状・招待状の見せ場や、「うすさ」「軽さ」を伝えたい場面の手本です。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, cam } = S, nar = w < 600, EX = nar ? 0 : .02, say = caption(S, '#f0dfb6');
    const cu = { uX:{ value:new T.Vector3() }, uY:{ value:new T.Vector3() }, uZ:{ value:new T.Vector3() } }; cam.updateMatrixWorld(); { const k = Math.tan(cam.fov * PI / 360); cu.uX.value.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(k * S.asp); cu.uY.value.setFromMatrixColumn(cam.matrixWorld, 1).multiplyScalar(k); cu.uZ.value.setFromMatrixColumn(cam.matrixWorld, 2).multiplyScalar(-1); }
    // 奥（z=-1.6）：左は暗い土壁、右は障子。ピントは箔にあるので、少しぼける
    const ROOM = NOISE + TONE + SOFTBOX + `
      vec3 behind(vec3 ro, vec3 d){ float t = (-1.6 - ro.z) / min(d.z, -1e-3); vec2 q = (ro + d * t).xy - vec2(${EX.toFixed(2)}, 0.); vec3 wall = vec3(.040, .021, .016) * (.75 + .5 * fb2(q * 5.)) * (1. + 1.3 * exp(-q.x * q.x * 6.));
        float bar = max(smoothstep(.052, .026, abs(q.x - .74)), smoothstep(.052, .026, abs(q.x - 1.44))); bar = max(bar, max(smoothstep(.050, .024, abs(q.y - .30)), smoothstep(.050, .024, abs(q.y + .46)))); float g = exp(-dot(q - vec2(.7, .35), q - vec2(.7, .35)) * .42);
        vec3 pap = mix(vec3(.62, .44, .26), vec3(1.7, 1.52, 1.16), g) * (.93 + .14 * fb2(vec2(q.x * 9., q.y * 3.))); pap = mix(pap, vec3(.16, .085, .045), bar); vec3 post = vec3(.055, .030, .020); vec3 c = mix(wall, post, smoothstep(-.115, -.075, q.x)); return mix(c, pap, smoothstep(-.012, .028, q.x)); }
      vec3 room(vec3 p, vec3 d){ float s = smoothstep(${(EX + .22).toFixed(2)}, ${(EX - .12).toFixed(2)}, p.x); vec3 c = vec3(.055, .040, .030) + s * (vec3(.17, .13, .09) + vec3(.62, .54, .44) * smoothstep(-.35, .95, d.y - d.x * .7));
        c += vec3(1., .93, .82) * 4.6 * s * softbox(p, d, vec3(-1.5, 1.5, 2.8), normalize(vec3(.45, -.42, -1.)), normalize(vec3(1., 0., .45)), vec2(1.0, .75), .6); c += vec3(1., .72, .42) * 2.2 * s * softbox(p, d, vec3(1.6, -.9, 2.6), normalize(vec3(-.5, .3, -1.)), normalize(vec3(1., 0., -.5)), vec2(.5, 1.1), .4); c += vec3(1., .96, .88) * 2.2 * s * softbox(p, d, vec3(-3., .1, .4), vec3(1., 0., 0.), vec3(0., 0., 1.), vec2(.8, 1.6), .5); return c; }`;
    const bk = backdrop(S, 'uniform vec3 uX, uY, uZ;' + ROOM + 'void main(){ vec3 c = behind(cameraPosition, normalize(uZ + uX * u.x + uY * u.y)); gl_FragColor = vec4(tone(c * (1. - .12 * dot(u, u)) + (h2(gl_FragCoord.xy) - .5) * .004), 1.); }', cu);
    // 箔：とても軽く、風だけで動く
    const NN = 27, cl = new Cloth(T, NN, NN, 1, 1, (u, v, p, o) => { p[o] = u - .5; p[o + 1] = .5 - v; p[o + 2] = .02 * Math.sin(u * 9 + v * 5); }).link(.9, .5, .03); const GR = []; for (let i = 0; i < NN; i++) GR.push(i); GR.forEach(i => cl.m[i] = 0);
    const geo = new T.PlaneGeometry(1, 1, 72, 72), U = { uC:{ value:cl.tex }, uG:{ value:new T.Vector2(NN, NN) } };
    const leaf = new T.Mesh(geo, new T.ShaderMaterial({ uniforms:U, side:T.DoubleSide, alphaToCoverage:true, vertexShader:SPLINE + 'varying vec3 vP, vU, vV; varying vec2 q; void main(){ q = vec2(uv.x, 1. - uv.y); vec3 P; spline(q, P, vU, vV); vP = P; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }', fragmentShader:ROOM + `varying vec3 vP, vU, vV; varying vec2 q;
      // 折りじわ：いろいろな向きのまっすぐな折り目を、所々で消しながら重ねる。x＝高さ、y＝折り目の線
      vec2 fold(vec2 p, vec2 pw, float a, float f, float o){ vec2 d = vec2(cos(a), sin(a)); float s0 = (dot(pw, d) + .030 * sin(dot(p, vec2(-d.y, d.x)) * 5.3 + o * 40.)) * f + o, t = fract(s0 + .30 * sin(s0 * 2.3 + o * 9.) + .22 * sin(s0 * 3.9 + dot(p, vec2(-d.y, d.x)) * 4.)), w = abs(t - .5); w = sqrt(w * w + .0014); w = .5 - sqrt((.5 - w) * (.5 - w) + .0014); float m = smoothstep(.36, .72, n2(p * vec2(3.1, 2.7) + o * 7.)); return vec2(w / f * m, m * m * smoothstep(.024, .002, min(abs(t - .5), .5 - abs(t - .5)) / f * 2.6)); }
      vec2 crease(vec2 p){ vec2 pw = p + .075 * vec2(n2(p * 3.1 + 2.), n2(p * 3.1 + 9.)) + .016 * vec2(n2(p * 11.), n2(p * 11. + 5.)); return fold(p, pw, .35, 2.3, .13) * vec2(.95, 1.) + fold(p, pw, 1.9, 3.1, .47) * vec2(.8, .8) + fold(p, pw, 2.6, 4.7, .71) * vec2(.8, .5) + fold(p, pw, 1.1, 7.3, .29) * vec2(.8, .35) + fold(p, pw, .6, 11., .83) * vec2(.45, .16) + fold(p, pw, 2.9, 17., .57) * vec2(.32, .10); }
      void main(){ vec2 g = abs(q - .5); float ed = .5 - .008 * n2(q * 50.) - .012 * n2(q * 17.) - max(g.x, g.y), al = clamp(ed / fwidth(ed) + .5, 0., 1.); if (al < .02) discard; vec3 V = normalize(vP - cameraPosition), N = normalize(cross(vV, vU)); float sd = 1.; if (dot(N, V) > 0.){ N = -N; sd = -1.; }
        vec3 X = normalize(vU), Y = normalize(vV); float e = .0035; vec2 kk = crease(q); float k = kk.y * .55, kx = (crease(q + vec2(e, 0.)).x - kk.x) / e, ky = (crease(q + vec2(0., e)).x - kk.x) / e, m = fb2(q * 26.), m0 = n2(q * 22.) + n2(q * 61.) * .38, mx = (n2((q + vec2(e, 0.)) * 22.) + n2((q + vec2(e, 0.)) * 61.) * .38 - m0) / e, my = (n2((q + vec2(0., e)) * 22.) + n2((q + vec2(0., e)) * 61.) * .38 - m0) / e;
        vec3 Nb = normalize(N - sd * (X * (kx * .16 + mx * .0075) + Y * (ky * .16 + my * .0075)));
        vec3 c = vec3(0.); for (int i = 0; i < 9; i++){ float a = float(i) * 2.4 + h2(gl_FragCoord.xy) * 6.28; vec3 n = normalize(Nb + (X * cos(a) + Y * sin(a)) * .13 * sqrt(float(i) / 9.)); c += room(vP, reflect(V, n)); } c /= 9.; float f = pow(1. - max(dot(-V, Nb), 0.), 5.); c *= mix(vec3(1.06, .64, .17), vec3(1., .92, .75), f);
        // 透ける光：金は赤と青を止め、緑のあたりだけを少し通す。重なったしわは暗く、うすい所は明るい
        float nv = max(dot(-V, N), .15), th = (.80 + .75 * m + 1.1 * clamp(k, 0., 1.4)) / nv; vec3 tr = exp(-vec3(3.3, 1.18, 1.30) * th); vec3 b = behind(cameraPosition, V); c += b * tr * 1.35;
        float pin = step(.9965, h2(floor(q * 150.))) * smoothstep(.5, .1, length(fract(q * 150.) - .5)); c = mix(c, b, pin * .9);      // 小さな穴
        gl_FragColor = vec4(tone(c), al); }` })); leaf.frustumCulled = false; S.scene.add(leaf);
    // 竹の箔ばし
    const bm = new T.ShaderMaterial({ vertexShader:'varying vec3 vP, vN, vO; void main(){ vO = position; vec4 a = modelMatrix * vec4(position, 1.); vP = a.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * a; }', fragmentShader:ROOM + `varying vec3 vP, vN, vO; void main(){ vec3 N = normalize(vN), V = normalize(vP - cameraPosition); float s = smoothstep(${(EX + .7).toFixed(2)}, ${(EX - .3).toFixed(2)}, vP.x); vec3 al = mix(vec3(.36, .20, .07), vec3(.56, .35, .14), fb2(vec2(vO.x * 60., vO.y * 2.5))) * (1. - .5 * smoothstep(.02, .0, abs(vO.y - 1.32))); float kd = max(dot(N, normalize(vec3(-.45, .5, .8))), 0.); vec3 c = al * (.10 + 1.2 * kd * mix(.28, 1., s)); vec3 R = reflect(V, N); c += room(vP, R) * .05; float rim = pow(1. - max(dot(-V, N), 0.), 3.); c += vec3(1., .85, .6) * rim * .25 * smoothstep(-.3, .3, vP.x); gl_FragColor = vec4(tone(c), 1.); }` });
    const tw = S.group(); for (const sd of [-1, 1]){ const L = 3, g = new T.BoxGeometry(.060, L, .016, 6, 80, 2), a = g.attributes.position; for (let i = 0; i < a.count; i++){ const x = a.getX(i), y = a.getY(i) + L / 2, z = a.getZ(i), t = y / L; a.setXYZ(i, x * lerp(.72, 1.15, sm(0, .7, t)) + .02 * Math.sin(t * 2.4) , y, (z * (1 + t) + sd * (.007 + .10 * sm(.36, .9, t))) - (x * x) * sd * 3); } g.computeVertexNormals(); const m = new T.Mesh(g, bm); tw.add(m); }
    tw.rotation.set(0, 0, -PI / 2 + .035);
    // 動き：場所の台本と、息
    const XS = nar ? .34 : .50, POS = [[0, 0], [3.4, 0], [5.6, -XS], [8.0, -XS], [11.2, XS * 1.12], [14.0, XS * 1.12], [16.4, 0], [17, 0]], LOOP = 17, PUFF = [[1.1, .9, 1], [6.1, 1.0, 1.15], [12.0, .9, .8]]; let hx = 0, hy = 0, puff = 0, u = 0, man = 0, tm = 0; const BASE = GR.map(i => [(i % NN) / (NN - 1) - .5, .5 - Math.floor(i / NN) / (NN - 1)]);
    const drive = (dt) => { hx = track(POS, u, ease.inOutSine); hy = -.035; puff = 0; for (const [a, d, f] of PUFF) if (u > a && u < a + d) puff = f * Math.sin((u - a) / d * PI); if (man > 0){ man -= dt; puff = Math.max(puff, Math.min(1, man * 2)); }
      GR.forEach((i, k) => { cl.p[i * 3] = hx + BASE[k][0] * .97; cl.p[i * 3 + 1] = hy + BASE[k][1]; cl.p[i * 3 + 2] = .012 * Math.sin(k * .9); cl.p[i * 3 + 1] += (BASE[k][0] + .56) * .035; }); const pf = puff; let ac = 2; const h = dt / ac; for (let s = 0; s < ac; s++) cl.step(h, { g:5.5, tg:.012, ad:15, it:5, damp:.992, air:(x, y, z, o) => { const n = tm * 2.2, r = x - hx; const e = Math.exp(-((r + .12) * (r + .12) + (y + .2) * (y + .2)) * 3.) * pf * (1 + 1.3 * clamp(.1 - y) * (.4 + Math.abs(r))); o[0] = 0; o[1] = 0; o[2] = 0; if (e > .01){ o[0] = e * .8; o[1] = e * .5 * noise(x * 3 - n, y * 3, n); o[2] = -e * (.9 + 2.2 * noise(x * 2.6 - n * 1.3, y * 3.4 + n * 1.6, n * 1.2)); } o[2] += .16 * noise(x * 1.8 + 3, y * 1.8, n * .3); } }); };
    u = LOOP - 1.4; for (let i = 0; i < 84; i++){ u += 1 / 60; drive(1 / 60); } u = 0;
    S.box.style.cursor = 'pointer'; S.box.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) man = .8; });
    S.sim = (dt) => { tm += dt; u = mod(u + dt, LOOP); drive(dt); };
    S.frame = () => { cl.push(); tw.position.set(hx - .56, hy + .485, 0); const r = (hx - EX) / .5; say(puff > .25 ? '息をかけると、ふるえて光る' : r < -.4 * (nar ? .6 : 1) ? '後ろが暗い時は、金色' : r > .4 * (nar ? .6 : 1) ? '後ろが明るいと、青緑に透ける' : '1枚の箔が、半分は金色、半分は青緑'); };
  }, { cam:[0, 0, 3.6], target:[0, .02, 0], fov:21.5, fit:1.3, still:.4, sun:false, orbit:false, cls:'mx-d-material-gold', bg:'#2a1610', label:'竹のはしでつまんだ金箔が、暗い壁の前では金色に、明るい障子の前では青緑に透けて見える' }),
  recipe:[['箔', '1辺1の四角。27×27の点を、縦・横・ななめの長さで保つ布の計算。重さはふつうの布の半分ほど、風を受ける力は強く'], ['はね返る色', '金色（赤1.06・緑.64・青.17）。散らばりは .13 で、小さな面の1つずつが鏡に近い'], ['透ける色', '奥の明るさ × exp(−赤3.3・緑1.18・青1.30 × 厚さ)。しわの折り目は厚さが増えるので暗い線になる'], ['しわ', 'ゆるく曲がった折り目を、向きと間かくを変えて6種類重ね、所々で消す。面の境は少し丸め、もっと細かいちりめんじわを足す'], ['背景', '左は暗い土壁 #2f1d18、右は明るい障子 #f0ece4 と桟 #7d5333。境目が画面のほぼまん中'], ['動き', '1周17秒。0〜3.4秒 境目で止まる、5.6秒 暗い側、11.2秒 明るい側、16.4秒 境目に戻る。息は1.1・6.1・12秒に約1秒ずつ'], ['レンズ', '画角21.5度、正面。箔は画面の高さの約7割']],
  reduce:'箔が境目にあり、半分が金色、半分が青緑に見える1枚で止めます。',
  prompt:`three.js で、竹のはしでつままれた1枚の金箔が、暗い壁の前から明るい障子の前へ動き、金色から青緑へ変わって見える場面を作ってください。
・構図：正面から、画角21.5度。画面のまん中に縦の境目があり、左は暗いこげ茶の土壁（#2f1d18）、右は朝の光が当たる障子（紙 #f0ece4、桟 #7d5333）。ピントは箔にあり、奥は少しぼける。箔は画面の高さの約7割の四角。上のふちを、右から入る細長い竹のはしが横一直線にはさむ。
・いちばん大事な所：箔が境目にまたがると、1枚の箔が「左半分は金色、右半分は青緑」に見える。最初の1枚をこの絵にする。
・素材の計算は2つを足す。(1) はね返る光：まわりの灯りの映りこみ × 金色（赤1.06・緑0.64・青0.17）。左手前に大きな白い灯り、右下に橙の弱い灯り。明るい障子の前では弱める。(2) 透ける光：箔の真後ろの背景の色 × exp(−(3.3, 1.18, 1.30) × 厚さ)。緑だけがよく残るので青緑になる。桟も暗く透ける。
・厚さは、箔のむら（細かいノイズ）と折り目で変える。折り目は暗い線、ごく小さな穴は白い点になる。
・しわ：丸い模様にしない。ゆるく曲がった折り目を6つの向きで重ね、間かくを不ぞろいにして、所々で消す。面の境は少し丸め、面の中にも細かいしわを足す（平らな三角の面にしない）。ふちはわずかに波打つ。
・動き：箔は27×27の点の布として計算する。とても軽く、風を強く受ける。1周17秒で、境目 → 暗い側（5.6秒）→ 明るい側（11.2秒）→ 境目。動く時、下のふちが少し遅れてついてくる。止まるたびに約1秒の息を下寄りの1か所へかけ、そこから波を走らせる。下の角ほど大きくめくれる。画面を押した時も息をかける。
・スマホでは箔が画面の幅の約8割。左右に動く幅を小さくする。文字は暗い下じきの上に置く。動きを減らす設定では、金色と青緑が半分ずつの1枚で止める。`,
  code:`// 金箔の色（フラグメントシェーダー）：はね返る光 ＋ 透ける光
float facing = max(dot(-view, normal), .15);
float thick  = (.80 + .75 * mottled + 1.1 * creaseLine) / facing;   // ななめに見るほど、厚く通る
vec3 gold  = room(reflect(view, wrinkledNormal)) * vec3(1.06, .64, .17);
vec3 green = behind(view) * exp(-vec3(3.3, 1.18, 1.30) * thick);    // 赤と青は止まり、緑が残る
vec3 color = gold + green * 1.35;                                   // 奥が暗ければ金色だけが見える` });
/* ---------- 絹（すべり落ちる布） ---------- 単位：台の半径 .5 */
items.push({ name:'絹：自分の重さで、すべり落ちる', en:'Slipping Silk', h:480, wide:true, tags:['3D', '布', 'つや', 'ためて放す'],
  desc:'青銅の梨にかけた絹が、重いほうへずれはじめ、だんだん速くなって、床でひだになります。<b>布の形は1つも描いていません</b>。約1700個の点を糸の長さで結び、重さ・風・すべりやすさから計算しています。絹らしく見えるのは、光の返り方が横糸と縦糸の向きでちがうためです。山の頂上に細く強い光が走り、谷は深い赤に沈みます。商品の発表・作品の除幕・画面の切り替えなど、「かくしていた物を見せる」場面に使えます。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h, cam, scene } = S, nar = w < 600, say = caption(S, w < 600 ? '#fff3e6' : '#140805'); if (nar){ cam.position.set(.07, 1.15, 5.4); cam.lookAt(-.27, .56, 0); }
    lampRoom(S, '#4a4038', [[-5, 3.4, 2.4, 3.4, 4.6, '#fff6ea', 11], [5.5, 2.6, -2.5, 1.0, 5, '#ffe2c8', 5], [0, 7, -1, 5, 3, '#fff4e8', .35], [2, 1, 7, 6, 2, '#e8d8cc', .5]]);
    // 部屋：床と壁がつながった、桃みの灰色の紙
    const cyc = []; for (let i = 0; i <= 40; i++){ const a = i / 40; cyc.push(a < .5 ? [lerp(5, -1.6, a * 2), 0] : [-1.6 - 1.4 * Math.sin(Math.min(1, (a - .5) * 5) * PI / 2) , a < .7 ? 1.4 * (1 - Math.cos((a - .5) * 5 * PI / 2)) : 1.4 + (a - .7) * 14]); }
    const cg = new T.BufferGeometry(), cv = [], ci = []; cyc.forEach(([z, y], i) => { cv.push(-9, y, z, 9, y, z); if (i) ci.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }); cg.setAttribute('position', new T.Float32BufferAttribute(cv, 3)); cg.setIndex(ci); cg.computeVertexNormals(); const cy = S.add(cg, S.mat('#a8988c', .95, 0, { envMapIntensity:.55, side:T.DoubleSide })); cy.castShadow = false;
    // 台（石）と、青銅の梨
    const PH = .46, PR = .50, st = new T.MeshStandardMaterial({ color:'#cfc4b6', roughness:.78 }); st.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;'); s.fragmentShader = 'varying vec3 vO;\n' + NOISE + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= .86 + .22 * n3(vO * vec3(9., 26., 9.)) + .10 * n3(vO * 60.) - .16 * smoothstep(.60, .85, n3(vO * vec3(34., 80., 34.) + 5.));'); };
    S.add(new T.LatheGeometry([[0, 0], [PR - .02, 0], [PR, .02], [PR, PH - .03], [PR - .008, PH - .009], [PR - .03, PH], [0, PH]].map(([a, b]) => new T.Vector2(a, b)), 96), st);
    const Y0 = PH + .285, R1 = .30, R2 = .125, HH = .42, B = (R1 - R2) / HH, A = Math.sqrt(1 - B * B);
    const pear = []; for (let i = 0; i <= 70; i++){ const a = i / 70, y = lerp(Y0 - .27, Y0 + HH + R2 - .012, a), k1 = R1 * R1 - (y - Y0) ** 2, r = (() => { const yc = y - Y0; if (yc < R1 * B) return Math.sqrt(Math.max(0, k1)); if (yc > HH + R2 * B) return Math.sqrt(Math.max(0, R2 * R2 - (yc - HH) ** 2)); return (R1 - (yc) * B) / A; })(); pear.push(new T.Vector2(Math.max(0, r - .012), y)); } pear[0].x = 0; pear.push(new T.Vector2(0, Y0 + HH + R2 - .04));
    const br = new T.MeshPhysicalMaterial({ color:'#7a4a24', roughness:.30, metalness:1, clearcoat:.5, clearcoatRoughness:.12 }); br.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;'); s.fragmentShader = 'varying vec3 vO;\n' + NOISE + s.fragmentShader.replace('#include <map_fragment>', 'float pt = smoothstep(.42, .75, n3(vO * vec3(7., 5., 7.)) * .6 + n3(vO * 22.) * .4); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.10, .055, .03), pt * .65);').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor += pt * .2 + (n3(vO * 90.) - .5) * .08;'); };
    S.add(new T.LatheGeometry(pear, 96), br); { const c = new T.CatmullRomCurve3([[0, Y0 + HH + .09, 0], [.012, Y0 + HH + .17, 0], [.045, Y0 + HH + .235, .01]].map(p => new T.Vector3(...p))); S.add(new T.TubeGeometry(c, 16, .014, 10), br); }
    // 布
    const N = 41, SZ = 1.84, ANG = .62, cl = new Cloth(T, N, N, SZ, SZ, (u, v, p, o) => { const x = (u - .5) * SZ, z = (v - .5) * SZ; p[o] = x * Math.cos(ANG) - z * Math.sin(ANG) + .10; p[o + 1] = 1.62 + .03 * Math.sin(u * 7 + v * 4); p[o + 2] = x * Math.sin(ANG) + z * Math.cos(ANG) + .05; }).link(1, .45, .05), n = cl.n, GAP = SZ / (N - 1) * .82;
    let fr = .5, FL = .5, touch = 0, odd = false;
    const hit = (p, q, o) => { let x = p[o], y = p[o + 1], z = p[o + 2], r = Math.sqrt(x * x + z * z), nx = 0, ny = 0, d = 1, F = fr; const E = .012;
      if (y < E){ d = y - E; p[o + 1] = E; q[o] += (p[o] - q[o]) * FL; q[o + 2] += (p[o + 2] - q[o + 2]) * FL; return; }
      if (y < PH + E && r < PR + E){ const a = PH + E - y, b = PR + E - r; if (a < b){ p[o + 1] = PH + E; q[o] += (p[o] - q[o]) * F * .7; q[o + 2] += (p[o + 2] - q[o + 2]) * F * .7; } else { const k = (PR + E) / (r || 1); p[o] = x * k; p[o + 2] = z * k; q[o + 1] += (p[o + 1] - q[o + 1]) * F * .25; } return; }
      const yc = y - Y0; if (r > .34 || yc > HH + .16 || yc < -.32) return; const k = -B * r + A * yc; if (k < 0){ const l = Math.sqrt(r * r + yc * yc) || 1e-5; d = l - R1; nx = r / l; ny = yc / l; } else if (k > A * HH){ const l = Math.sqrt(r * r + (yc - HH) * (yc - HH)) || 1e-5; d = l - R2; nx = r / l; ny = (yc - HH) / l; } else { d = r * A + yc * B - R1; nx = A; ny = B; }
      if (d < E){ const m = E - d, cx = r ? x / r : 1, cz = r ? z / r : 0; p[o] += nx * cx * m; p[o + 1] += ny * m; p[o + 2] += nx * cz * m; q[o] += (p[o] - q[o]) * F; q[o + 1] += (p[o + 1] - q[o + 1]) * F; q[o + 2] += (p[o + 2] - q[o + 2]) * F; touch++; } };
    // 布どうしがすり抜けないように、近すぎる点を離す
    const HS = 4096, head = new Int32Array(HS), next = new Int32Array(n), apart = () => { const p = cl.p, G2 = GAP * GAP; head.fill(-1); const key = (a, b, c) => (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & (HS - 1); for (let i = 0; i < n; i++){ const o = i * 3, a = Math.floor(p[o] / GAP), b = Math.floor(p[o + 1] / GAP), c = Math.floor(p[o + 2] / GAP), iu = i % N, iv = (i / N) | 0; for (let da = -1; da < 2; da++) for (let db = -1; db < 2; db++) for (let dc = -1; dc < 2; dc++) for (let j = head[key(a + da, b + db, c + dc)]; j >= 0; j = next[j]){ const e = j * 3, x = p[o] - p[e], y = p[o + 1] - p[e + 1], z = p[o + 2] - p[e + 2], l2 = x * x + y * y + z * z; if (l2 < G2 && l2 > 1e-9){ if (Math.abs(j % N - iu) < 3 && Math.abs(((j / N) | 0) - iv) < 3) continue; const l = Math.sqrt(l2), f = (GAP - l) / l * .4; p[o] += x * f; p[o + 1] += y * f; p[o + 2] += z * f; p[e] -= x * f; p[e + 1] -= y * f; p[e + 2] -= z * f; } } const k = key(a, b, c); next[i] = head[k]; head[k] = i; } };
    // 段取り：止まっている → すべる → 床にたまる → まん中をつまんで持ち上げる → 上から広げて落とす
    const T1 = 1.6, T2 = 6.0, T3 = 7.9, LOOP = 10.7, MID = ((N * N) >> 1), PO = [], PIN = [], from = [0, 0, 0]; let u = 0, tm = 0; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) if (Math.abs(i) + Math.abs(j) < 3){ PO.push([i, j]); PIN.push(MID + i + j * N); }
    // 画面の上のふちの高さ（奥行き z ごと）。布が全部その上へ出たら、すぐ上から広げて落とす
    cam.updateMatrixWorld(); const TD = new T.Vector3(0, nar ? .80 : 1, .5).unproject(cam).sub(cam.position), YT = (z) => cam.position.y + (z - cam.position.z) * TD.y / TD.z, out = () => { for (let i = 0; i < n; i++) if (cl.p[i * 3 + 1] < YT(cl.p[i * 3 + 2]) + .01) return false; return true; };
    const reset = () => { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const o = (j * N + i) * 3, x = (i / (N - 1) - .5) * SZ, z = (j / (N - 1) - .5) * SZ; cl.p[o] = x * Math.cos(ANG) - z * Math.sin(ANG) - .11; cl.p[o + 2] = x * Math.sin(ANG) + z * Math.cos(ANG) + .05; cl.p[o + 1] = YT(cl.p[o + 2]) + .05 + .24 * (1 - (x * x + z * z) / (SZ * SZ * .5)) + .05 * (1 + Math.sin(x * 5.2 + z * 3.1)); } cl.q.set(cl.p); for (let i = 1; i < n * 3; i += 3) cl.q[i] += 1.5 / 120; };
    const phase = (dt) => { if (nar && u >= T3 && u < T3 + .8 && !touch){ let a = 0, b = 0; for (let i = 0; i < n * 3; i += 3){ a += cl.p[i] - cl.q[i]; b += cl.p[i + 2] - cl.q[i + 2]; } a /= n; b /= n; for (let i = 0; i < n * 3; i += 3){ cl.q[i] += a; cl.q[i + 2] += b; } }      // 落ちる間に、横へ流れないように
      touch = 0; const sl = u > T1 && u < T2, gone = u >= T2 && u < T3; fr = sl ? .02 : gone ? .02 : .75; FL = sl ? lerp(.05, .96, sm(2.7, 3.3, u)) : .4; const k = sm(T1, T1 + .9, u), side = sl ? 1.7 * k : 0; const S2 = 2, h2 = dt / S2; for (let s = 0; s < S2; s++) cl.step(h2, { g:sl ? 3.7 : 6.5, ad:sl ? 4.2 : 3.2, tg:.05, it:5, damp:sl ? lerp(.9985, .90, sm(3.1, 3.7, u)) : .9985, hit, air:(x, y, z, o) => { o[0] = .10 * Math.sin(y * 5.1 + z * 3.3 + tm * 1.7); o[2] = .10 * Math.sin(x * 4.7 + y * 3.9 + tm * 1.3 + 2); } });
      if (sl) for (let i = 0; i < n; i++){ const o = i * 3; if (cl.p[o + 1] > .1){ cl.p[o] -= side * dt * dt * .75; cl.p[o + 2] += side * dt * dt * .42; } } if (odd = !odd) apart(); };
    const pinch = () => { const on = u >= T2 && u < T3, o = MID * 3; if (on && cl.m[MID]){ from[0] = cl.p[o]; from[1] = cl.p[o + 1]; from[2] = cl.p[o + 2]; } PIN.forEach(i => cl.m[i] = on ? 0 : 1); if (!on) return; const a = ease.inOutQuad(inv(T2, T3, u)), x = lerp(from[0], from[0] * .8, a), z = lerp(from[2], Math.max(.62, from[2]), sm(0, .4, a)), y = lerp(from[1], YT(0) + 1.8, a); PIN.forEach((i, k) => { const q = i * 3, [a1, b1] = PO[k], s = .020; cl.p[q] = x + a1 * s; cl.p[q + 1] = y - (a1 * a1 + b1 * b1) * .012; cl.p[q + 2] = z + b1 * s; }); };
    { const u0 = u; u = T3; reset(); reset(); while (u < LOOP){ tm += 1 / 60; pinch(); phase(1 / 60); u += 1 / 60; } u = u0; }
    const U = { uC:{ value:cl.tex }, uG:{ value:new T.Vector2(N, N) } }, geo = new T.PlaneGeometry(1, 1, 112, 112); { const a = geo.attributes.uv; geo.setAttribute('tangent', new T.Float32BufferAttribute(new Float32Array(a.count * 4).fill(1), 4)); }
    const silk = new T.MeshPhysicalMaterial({ color:'#b01225', roughness:.36, metalness:.42, side:T.DoubleSide, anisotropy:.8, anisotropyRotation:0, sheen:.10, sheenRoughness:.4, sheenColor:'#ff8a78', specularIntensity:1, ior:1.7, envMapIntensity:1 });
    const head0 = SPLINE, posi = 'vec3 P0, dU, dV; spline(vec2(uv.x, 1. - uv.y), P0, dU, dV);';
    silk.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = head0 + 'varying float vAo; varying vec2 vUvs;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', posi + ` vUvs = uv; vec3 objectNormal = normalize(cross(dV, dU)); vec3 objectTangent = normalize(dU); { vec3 a, b, c, d, t1, t2; float e = .035; vec2 q = vec2(uv.x, 1. - uv.y); spline(clamp(q + vec2(e, 0.), 0., 1.), a, t1, t2); spline(clamp(q - vec2(e, 0.), 0., 1.), b, t1, t2); spline(clamp(q + vec2(0., e), 0., 1.), c, t1, t2); spline(clamp(q - vec2(0., e), 0., 1.), d, t1, t2); vAo = dot((a + b + c + d) * .25 - P0, objectNormal) / .05; }`).replace('#include <begin_vertex>', 'vec3 transformed = P0;');
      s.fragmentShader = NOISE + 'varying float vAo; varying vec2 vUvs;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfloat cav = clamp(vAo * (gl_FrontFacing ? 1. : -1.), -1., 1.); diffuseColor.rgb *= gl_FrontFacing ? vec3(1.) : vec3(.86, .80, .78); diffuseColor.rgb *= mix(vec3(1.), vec3(.42, .26, .30), max(cav, 0.));').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n { vec2 q = vUvs * vec2(9., 7.); float e = .02, a = fb2(q + 2.), bx = (fb2(q + vec2(e, 0.) + 2.) - a) / e, by = (fb2(q + vec2(0., e) + 2.) - a) / e; vec3 dx = normalize(dFdx(-vViewPosition)), dy = normalize(dFdy(-vViewPosition)); normal = normalize(normal + (dx * bx + dy * by) * .07); }`).replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= 1. - .55 * max(cav, 0.); reflectedLight.indirectSpecular *= 1. - .6 * max(cav, 0.);'); };
    const dep = new T.MeshDepthMaterial({ depthPacking:T.RGBADepthPacking, side:T.DoubleSide }); dep.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = head0 + s.vertexShader.replace('#include <begin_vertex>', posi + ' vec3 transformed = P0;'); };
    silk.defines = { ...silk.defines, USE_UV:'' }; dep.defines = { ...dep.defines, USE_UV:'' };
    const m = S.add(geo, silk); m.customDepthMaterial = dep; m.frustumCulled = false;
    S.sim = (dt) => { tm += dt; const u1 = u + dt; if (u < T3 && (u1 >= T3 || (u1 > T2 + .6 && out()))){ PIN.forEach(i => cl.m[i] = 1); reset(); u = T3; } else u = mod(u1, LOOP); pinch(); phase(dt); };
    S.frame = () => { cl.push(); let top = 0; for (let i = 1; i < n * 3; i += 3) top = Math.max(top, cl.p[i]); say(u >= T3 ? '広げて落とすと、下の形にそう' : u >= T2 ? 'つまんで、持ち上げる' : u < T1 ? 'つるりとした形に、かろうじて乗っている' : top > .62 ? '重いほうへ、すべりはじめる' : '床にたまって、ひだになる'); };
  }, { cam:[.35, 1.25, 5.0], target:[-.02, .545, 0], fov:23, fit:1.05, still:.5, sun:2.3, sunColor:0xfff0df, sunAt:[-4.2, 5.2, 3.4], shadow:2.2, env:.75, orbit:false, cls:'mx-d-material-silk', bg:'#a8988c', label:'青銅の梨にかかった赤い絹が、自分の重さですべり落ち、床にひだを作ってたまる' }),
  recipe:[['布', '1辺1.84の四角。41×41の点を、縦横は強く（1）、ななめは中くらい（.45）、曲げはごく弱く（.05）結ぶ。点が布どうしで近づきすぎたら離す'], ['すべり', '止まっている時のすべりにくさ .75、すべる時 .02。1.6秒から0.9秒かけて、左手前へ少しだけ押す'], ['絹のつや', '色 #b01225、ざらつき .36、金属らしさ .42（本物の絹は金属ではない。つやを強く見せるための調整の数）、筋の向きのつや（anisotropy）.8。谷は暗い赤にする'], ['光', '左上から大きなやわらかい灯り（窓の大きさ）、右奥にふちを出す細い灯り。影を落とす光は1つ'], ['1周', '約10秒。1.6秒まで静止、3.1秒までにすべり落ち、6.0秒まで床のひだを見せ、つまんで持ち上げる。すそが画面の上へ出きったら、すぐ広げて落とす'], ['レンズ', '画角23度、台と同じくらいの高さから少し見下ろす（約8度）'], ['色', '布 #b01225、梨 #7a4a24（青銅）、石 #cfc4b6、部屋 #a8988c']],
  reduce:'絹が梨にかかり、形がうっすら分かる1枚で止めます。',
  prompt:`three.js で、台の上の青銅の梨にかかった赤い絹が、自分の重さですべり落ちる場面を作ってください。布の動きは、決めた形を並べず、計算で出します。
・構図：正面やや上（約8度見下ろす）、画角23度。まん中に背の低い丸い石の台（半径0.5・高さ0.46、角は少し丸い）、その上に高さ約0.85の青銅の梨。床と壁は継ぎ目なくつながった、桃みの灰色（#a8988c）。ほかに物は置かない。
・光：左上に、窓くらい大きいやわらかい灯り（少し黄色い白）。右奥に細い灯りを1つ置いて、梨と布のふちを光らせる。影は右へ1つだけ。
・絹の素材：MeshPhysicalMaterial で、色 #b01225、ざらつき0.36、金属らしさ0.42（見た目の調整）、anisotropy 0.8（布の横糸の向き）。山には細く強い光、へこんだ所は暗い赤。裏は少しくすませる。平らな所にも、ごく細かいしわを付ける。
・布の計算：1辺1.84、41×41の点。となりどうし・ななめ・1つ飛ばしを長さで結び、1コマに2回×5周ならす。曲げは弱く（0.05）して、細かいひだを出す。梨・台・床にぶつかり、布どうしも近づきすぎたら離す。描く時は、点をなめらかな曲面でつないで（112×112に分けて）角を見せない。
・動き（1周約10秒）：0〜1.6秒 止まっている。1.6秒から急にすべりやすくし、左手前へわずかに押す。はじめはゆっくり、重い側が下がるほど速くなり、3秒ごろ全部落ちる。床ではすべりにくくして、ひだのまま6秒まで止める。6秒から、布のまん中をつまんで画面の外まで持ち上げる。すそが見えなくなったら、すぐ画面の上のふちから広げて落とし（まん中を高く、角を低くして、波を付ける）、梨の形にそわせて、はじめに戻る。
・スマホでは台を画面のまん中に置き、上に文字の場所をあける。動きを減らす設定では、布が梨にかかった1枚で止める。`,
  code:`// 布の計算の中心：点を動かし、糸の長さに戻し、ぶつかった分を押し出す
for (const p of points){                       // 前の場所との差が、そのまま速さ
  const vx = (p.x - p.px) * .9985, vy = (p.y - p.py) * .9985, vz = (p.z - p.pz) * .9985;
  p.px = p.x; p.py = p.y; p.pz = p.z;
  p.x += vx; p.y += vy - gravity * dt * dt; p.z += vz;
}
for (let k = 0; k < 5; k++){
  for (const [a, b, len, stiff] of threads) keepLength(a, b, len, stiff);  // 縦横 1、ななめ .45、曲げ .05
  for (const p of points) pushOut(p, pear, slip);   // slip：止まっている時 .75、すべる時 .02
}` });
/* ---------- ベルベット（毛の向き） ---------- 毛の倒れた向きを絵（uNp）に書きこみ、色は「毛の先を見るか、横腹を見るか」だけで決める */
items.push({ name:'ベルベット：なでた所だけ、色が変わる', en:'Velvet Nap', h:460, wide:true, tags:['シェーダー', '布', '毛の向き', '重い'],
  desc:'無地のベルベットの上を鉄の玉がころがると、通った所だけ色が変わり、明るい帯と暗い帯が残ります。<b>色はぬっていません</b>。短い毛が倒れた向きだけがちがいます。毛の横腹が見える向きだと光を返して明るく、毛の先をのぞきこむ向きだと暗く沈みます。最後にブラシで毛をそろえると、帯は消えて、もとの1色にもどります。指やマウスでなでても、あとが残ります。高級な箱の中・宝石・劇場の幕のような、しっとりした場面に向いています。',
  init:(el) => { const texs = []; const off = MX.shade(el, `uniform sampler2D uH, uNp; uniform mat3 uQ;` + NOISE + TONE + SOFTBOX + `
    const vec2 C0 = vec2(-2.4, -2.6), SZ = vec2(4.8, 4.2); vec2 tu(vec2 q){ return (q - C0) / SZ; } float H(vec2 q){ return texture2D(uH, tu(q)).r; } float hem(vec2 q){ return q.y - (.62 + .28 * q.x + .035 * sin(q.x * 4. + 1.)); }
    const vec3 L = normalize(vec3(-.62, .62, -.50));
    vec3 room(vec3 p, vec3 d){ vec3 c = mix(vec3(.30, .27, .24), vec3(.035, .034, .04), smoothstep(0., .75, d.y)) * (.45 + .55 * smoothstep(-.8, .8, -d.x)); c = mix(c, vec3(.012, .017, .075), smoothstep(.34, .10, d.y)); vec3 N = normalize(vec3(.62, -.62, .50)), X = normalize(vec3(.5, 0., -.62)); for (int i = 0; i < 2; i++) c += vec3(1., .95, .86) * 5.5 * softbox(p, d, vec3(-3.2, 3., -2.4) + X * (float(i) * 2.2 - 1.1), N, X, vec2(.98, 1.7), .16); c += vec3(.80, .88, 1.) * 1.2 * softbox(p, d, vec3(4., 2., 1.5), normalize(vec3(-4., -2., -1.5)), normalize(vec3(-1.5, 0., 4.)), vec2(.5, 2.4), .1); return c; }
    // 布の色：毛の向き f を決め、見る向き・光の向きとの角度で明るさを出す
    float brush(vec3 p){ if (uBr.z < .5) return 1.; float t = (uBr.y - p.y) / L.y; if (t < 0.) return 1.; vec2 s = abs((p + L * t).xz - vec2(uBr.x, -.06)) - vec2(.10, .87); return 1. - .78 * smoothstep(.10 + .1 * t, -.05, max(s.x, s.y)); }
    vec3 table(vec3 p){ vec2 q = p.xz; float g = fb2(vec2(q.x * 1.6 + q.y * .5, q.y * 13.)), g2 = n2(vec2(q.x * 6., q.y * 120.)); vec3 c = mix(vec3(.050, .022, .011), vec3(.135, .064, .030), g) * (.80 + .3 * g2); float e = hem(q); c *= mix(.22, 1., smoothstep(.0, .16, e)); vec3 to = uB - p; float al = dot(to, L), dd = length(to - L * al); c *= 1. - .8 * smoothstep(uR * 1.25, uR * .55, dd) * step(0., al); c *= mix(.2, 1., smoothstep(uR * .15, uR * 1.5, length(to.xz))); return c * 1.15 * brush(p) + vec3(.018, .017, .016) * g2; }
    vec3 pile(vec3 p, vec3 v, float dist){ vec2 q = p.xz; float he = hem(q); if (he > .012) return table(p); float e = .012; float h = H(q); vec3 n = normalize(vec3(H(q - vec2(e, 0.)) - H(q + vec2(e, 0.)), 2. * e, H(q - vec2(0., e)) - H(q + vec2(0., e)))); vec4 a = texture2D(uNp, tu(q)); vec2 dr = a.xy * 2. - 1.; 
      float g1 = n2(q * 330.) - .5, g2 = n2(q * 330. + 40.) - .5, c1 = fb2(q * 13.) - .5, c2 = fb2(q * 13. + 20.) - .5; dr += vec2(g1, g2) * .34 + vec2(c1, c2) * .42; vec3 f = normalize(n + vec3(dr.x, 0., dr.y) * 1.05 - n * dot(n, vec3(dr.x, 0., dr.y)));
      float fv = max(dot(f, v), 0.), fl = dot(f, L), sv = 1. - fv * fv, sl = sqrt(max(0., 1. - fl * fl)); float df = max(dot(n, L), 0.), wrap = clamp(df * .8 + .25, 0., 1.);
      float side = pow(sv, 1.6); float toward = clamp(.5 + .5 * dot(normalize(f.xz + 1e-4), -normalize(L.xz)), 0., 1.); float rim = pow(1. - max(dot(n, v), 0.), 3.);
      vec3 hue = vec3(.040, .082, .420), deep = hue * .065, mid = hue * .33, tip = hue * 1.18; vec3 c = deep * (.5 + wrap) + mid * wrap * (.25 + 1.5 * side) * (.6 + .6 * sl) + tip * wrap * pow(side, 2.4) * (.25 + .9 * (1. - toward)) * 1.15 + tip * rim * .42 * (.4 + wrap); c *= (.84 + .32 * (g1 + .5)) * (.80 + .40 * n2(vec2(q.x * .8 + q.y * .6, q.y * .8 - q.x * .6) * vec2(95., 70.))); 
      vec3 bp = uB; float r = uR; vec3 to = bp - p; float al = dot(to, L), dd = length(to - L * al); c *= 1. - .82 * smoothstep(r * 1.25, r * .55, dd) * step(0., al); float od = length(to.xz); c *= mix(.16, 1., smoothstep(r * .15, r * 1.5, od)); float l2 = H(q + L.xz * .22) - h - .22 * L.y, l3 = H(q + L.xz * .5) - h - .5 * L.y; c *= 1. - .6 * smoothstep(-.10, .06, max(l2, l3)); c *= brush(p); c *= 1. - .55 * smoothstep(-.050, -.036, he) * smoothstep(-.022, -.034, he); c *= mix(1., .45, smoothstep(-.012, .012, he)); return c; }
    bool march(vec3 ro, vec3 rd, out vec3 p){ float t = (.62 - ro.y) / rd.y, dt = (0.92 / -rd.y) / 44., lt = t; for (int i = 0; i < 46; i++){ p = ro + rd * t; if (p.y < H(p.xz)){ float a = lt, b = t; for (int k = 0; k < 6; k++){ float m = (a + b) * .5; p = ro + rd * m; if (p.y < H(p.xz)) b = m; else a = m; } p = ro + rd * b; return true; } lt = t; t += dt; } return true; }
    void mainImage(out vec4 o, in vec2 px){ vec2 u = (px - .5 * uRes) / uRes.y; vec3 ro = uNar > .5 ? vec3(-.05, 2.75, 2.35) : vec3(-.35, 1.85, 2.05), ta = uNar > .5 ? vec3(-.02, 0., -.10) : vec3(-.02, 0., -.16), w = normalize(ta - ro), U = normalize(cross(w, vec3(0., 1., 0.))), V = cross(U, w); vec3 d = normalize(w * (uNar > .5 ? 2.0 : 1.75) + U * u.x + V * u.y), col, p;
      march(ro, d, p); float tc = length(p - ro); vec3 oc = ro - uB; float b = dot(oc, d), h = b * b - dot(oc, oc) + uR * uR, tb = -b - sqrt(max(h, 0.)); float cv = smoothstep(0., .012, h) * step(tb, tc);
      col = pile(p, -d, tc);
      if (cv > 0.){ vec3 q = ro + d * tb, n = normalize(q - uB); vec3 lo = uQ * n; float sc = n3(lo * vec3(60., 9., 60.)) - .5; n = normalize(n + (vec3(n3(lo * 38.), n3(lo * 38. + 9.), n3(lo * 38. + 21.)) - .5) * .010); vec3 r = reflect(d, n), c = vec3(0.); if (r.y < -.02){ vec3 g = q + r * min((q.y - H(q.xz)) / -r.y, 3.); g.y = H(g.xz); c = pile(g, -r, 4.); } else c = room(q, r); c = mix(c, room(q, vec3(r.x, abs(r.y), r.z)), smoothstep(-.12, .02, r.y) * step(r.y, 0.)); float F = .62 + .38 * pow(1. - max(dot(-d, n), 0.), 5.); c *= mix(vec3(.80, .80, .82), vec3(1.), F) * (1. + sc * .10); col = mix(col, c, cv); }
      if (uBr.z > .5){ vec3 cb = vec3(uBr.x, uBr.y, -.06), hb = vec3(.115, .105, .89), m = 1. / d, k = abs(m) * hb, o1 = -m * (ro - cb) - k, o2 = -m * (ro - cb) + k; float tn = max(max(o1.x, o1.y), o1.z), tf = min(min(o2.x, o2.y), o2.z); if (tn < tf && tn > 0. && tn < tc){ vec3 q = ro + d * tn - cb, a = q / hb, n = normalize(sign(a) * pow(abs(a), vec3(14., 10., 40.))); float wd = step(-.02, q.y); vec3 r = reflect(d, n); float g = fb2(vec2(q.x * 26. + q.y * 20., q.z * 2.2)), nl = max(dot(n, L), 0.); vec3 wood = mix(vec3(.20, .075, .028), vec3(.42, .19, .075), g) * (.35 + 1.5 * nl) + room(q + cb, r) * (.03 + .25 * pow(1. - max(dot(-d, n), 0.), 5.)); float br = n2(vec2((q.x + q.z) * 260., q.y * 14.)); vec3 bri = vec3(.10, .075, .050) * (.25 + 1.3 * br) * (.35 + nl) * smoothstep(-.115, .0, q.y); vec3 c = mix(bri, wood, wd); c *= 1. - .6 * smoothstep(.02, .0, abs(q.y + .02)); col = c; } }
      col *= 1. - .28 * dot(u * vec2(.8, 1.), u); o = vec4(tone(col * 1.35), 1.); }`,
    { cls:'mx-d-material-velvet', bg:'#101a4a', still:7.3, label:'紺色のベルベットの上を、鉄の玉が行ったり来たりしてころがる。無地だった布に、通った所だけ毛が倒れて、明るい帯と暗い帯が残る', uniforms:{ uB:[0, .2, 0], uBr:[0, 9, 0], uR:.17, uNar:0 },
      setup:(S) => { const { T, U } = S, say = caption(S, '#eef2ff'), nar = S.box.clientWidth < 600; U.uNar.value = nar ? 1 : 0; const X0 = -2.4, Z0 = -2.6, SX = 4.8, SZ = 4.2, R = .17;
        // 布の形：まん中はなだらか、まわりに大きなひだ
        const hem = (x, z) => z - (.62 + .28 * x + .035 * Math.sin(x * 4 + 1)), hf = (x, z) => { const g = (d, w) => Math.exp(-d * d / (w * w)); const wv = .12 * Math.sin(x * 1.3 + 1) + .05 * Math.sin(x * 3.1); let h = .34 * g(z + 1.25 + wv - x * .18, .20) + .22 * g(z + 1.72 + wv * .6 + x * .1, .17) + .30 * g(x - 1.42 - .22 * Math.sin(z * 1.6), .19) * sm(.9, -.6, z * .6) + .20 * g(x - 1.86 - .16 * Math.sin(z * 1.9 + 1), .16) + .26 * g(x + 1.62 + .20 * Math.sin(z * 1.8 + .5), .20) + .16 * g(x + 2.05, .15); h += .035 * noise(x * 1.1, z * 1.1, 3) + .012 * noise(x * 3, z * 3, 8); const e = hem(x, z), ed = Math.exp(-Math.abs(e) * 7); h = Math.max(h + (.030 + .040 * Math.sin(x * 5.2 + 1)) * ed, .004); return lerp(h, -.055, sm(-.022, .016, e)); };
        const HN = 256, hd = new Uint16Array(HN * HN * 4), th = T.DataUtils.toHalfFloat; for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) hd[(j * HN + i) * 4] = th(hf(X0 + (i + .5) / HN * SX, Z0 + (j + .5) / HN * SZ)); const ht = new T.DataTexture(hd, HN, HN, T.RGBAFormat, T.HalfFloatType); ht.minFilter = ht.magFilter = T.LinearFilter; ht.needsUpdate = true;
        const NX = 384, NZ = 336, nd = new Uint8Array(NX * NZ * 4), nt = new T.DataTexture(nd, NX, NZ); nt.minFilter = nt.magFilter = T.LinearFilter; const D = new Float32Array(NX * NZ * 2); U.uH = { value:ht }; U.uNp = { value:nt }; texs.push(ht, nt); U.uQ = { value:new T.Matrix3() };
        const base = (k) => { const i = k % NX, j = (k / NX) | 0; D[k * 2] = .84; D[k * 2 + 1] = .10 + .30 * noise(j * .11, i * .012, 5) + .16 * noise(j * .42, i * .03, 9); }; for (let k = 0; k < NX * NZ; k++){ base(k); nd[k * 4] = (D[k * 2] * .5 + .5) * 255; nd[k * 4 + 1] = (D[k * 2 + 1] * .5 + .5) * 255; nd[k * 4 + 3] = 255; } nt.needsUpdate = true;
        // 1点を、速さの向きへなでる。ふちの毛は外へ逃げる
        const comb = (x, z, dx, dz, r, k) => { const l = Math.hypot(dx, dz); if (l < 1e-6) return; dx /= l; dz /= l; const ci = (x - X0) / SX * NX, cj = (z - Z0) / SZ * NZ, ri = Math.ceil(r * 1.15 / SX * NX); for (let j = Math.max(0, Math.floor(cj - ri)); j <= Math.min(NZ - 1, cj + ri); j++) for (let i = Math.max(0, Math.floor(ci - ri)); i <= Math.min(NX - 1, ci + ri); i++){ const ux = (i + .5 - ci) / NX * SX, uz = (j + .5 - cj) / NZ * SZ, q = Math.hypot(ux, uz) / r * (1 + .10 * noise(i * .23, j * .23, 4)); if (q > 1) continue; const a = k * sm(1, .70, q), sd = (ux * -dz + uz * dx) / r, o = j * NX + i, tx = dx * .90 - dz * sd * .35 - dz * .20 * noise(sd * 11, (ux * dx + uz * dz) * 2 + (x + z) * 1.2, 7), fr = .20 * noise(sd * 11, (ux * dx + uz * dz) * 2 + (x + z) * 1.2, 7), tz0 = dz * .90 + dx * sd * .35, tz = tz0 + dx * fr; D[o * 2] += (tx - D[o * 2]) * a; D[o * 2 + 1] += (tz - D[o * 2 + 1]) * a; nd[o * 4] = clamp(D[o * 2] * .5 + .5) * 255; nd[o * 4 + 1] = clamp(D[o * 2 + 1] * .5 + .5) * 255; } nt.needsUpdate = true; };
        // 玉の道：机から布へのり、奥と手前を行き来する帯を4本かいて、机へもどる
        const LN = 4, GP = nar ? .195 : .25, RB = nar ? .112 : .134, ZN = .34, ZF = -.84, pts = [[nar ? -.34 : -.60, 1.45], [nar ? -.38 : -.52, .85]], bx = (a, z) => (a - 1.5) * GP + (nar ? .02 : .02) + (nar ? .07 : .14) * Math.sin((z + .2) * 2.4) + .08 * z; for (let a = 0; a < LN; a++) for (let i = 0; i <= 10; i++){ const z = lerp(ZF, ZN, a % 2 ? i / 10 : 1 - i / 10); pts.push([bx(a, z), z]); } pts.push([bx(3, .7) + .06, .80], [bx(3, .9) + .16, 1.5]);
        const crv = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'); crv.arcLengthDivisions = 600; const T0 = .1, T1 = 8.6, T2 = 9.9, T3 = 12.5, LOOP = 13.4, P = new T.Vector3(), Q = new T.Quaternion(), dq = new T.Quaternion(), ax = new T.Vector3(), M4 = new T.Matrix4(), XB = nar ? .72 : 1.05;
        let u = 0, lx = 0, lz = 0, vx = 0, vz = 0, bz = 0, drag = -9, tm = 0; const put = (dt) => { crv.getPointAt(inv(T0, T1, u), P); const dx = P.x - lx, dz = P.z - lz, l = Math.hypot(dx, dz); if (l > 1e-5 && l < .3){ const n = Math.ceil(l / .02); for (let i = 1; i <= n; i++) comb(lx + dx * i / n, lz + dz * i / n, dx, dz, RB, .5); ax.set(dz / l, 0, -dx / l); dq.setFromAxisAngle(ax, l / R); Q.premultiply(dq); } if (dt){ vx = dx / dt; vz = dz / dt; } lx = P.x; lz = P.z; };
        // ブラシ：左から右へならし、毛の向きをもとの1方向へもどす
        const sweep = () => { const k = inv(T2 + .35, T3 - .35, u), on = u > T2 && u < T3, x = lerp(-XB, XB, ease.inOutSine(k)), up = Math.max(sm(T2 + .40, T2, u), sm(T3 - .40, T3, u)); U.uBr.value.set(x + up * .25 * (u > T2 + 1 ? 1 : -1), .145 + 1.9 * up * up, on ? 1 : 0); if (!on || k <= 0){ bz = -XB; return; } const i0 = Math.max(0, Math.floor((bz - .05 - X0) / SX * NX)), i1 = Math.min(NX - 1, Math.ceil((x + .05 - X0) / SX * NX)), j0 = Math.floor((-.95 - Z0) / SZ * NZ), j1 = Math.ceil((.85 - Z0) / SZ * NZ); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++){ const c = j * NX + i, a = D[c * 2], b = D[c * 2 + 1]; base(c); const f = .35 * Math.min(1, Math.min(j - j0, j1 - j) / 5 + .2); D[c * 2] = lerp(a, D[c * 2], f); D[c * 2 + 1] = lerp(b, D[c * 2 + 1], f); nd[c * 4] = clamp(D[c * 2] * .5 + .5) * 255; nd[c * 4 + 1] = clamp(D[c * 2 + 1] * .5 + .5) * 255; } bz = x - .03; nt.needsUpdate = true; };
        crv.getPointAt(0, P); lx = P.x; lz = P.z;
        // 指でなでる
        { let px = null; const f = nar ? 2.0 : 1.75, ro = nar ? [-.05, 2.75, 2.35] : [-.35, 1.85, 2.05], ta = nar ? [-.02, 0, -.10] : [-.02, 0, -.16], W = new T.Vector3(ta[0] - ro[0], ta[1] - ro[1], ta[2] - ro[2]).normalize(), UU = new T.Vector3().crossVectors(W, new T.Vector3(0, 1, 0)).normalize(), VV = new T.Vector3().crossVectors(UU, W); const at = (e) => { const b = S.box.getBoundingClientRect(), a = (e.clientX - b.left - b.width / 2) / b.height, c = -(e.clientY - b.top - b.height / 2) / b.height, d = W.clone().multiplyScalar(f).addScaledVector(UU, a).addScaledVector(VV, c); if (d.y > -.05) return null; let y = .06, x = 0, z = 0; for (let i = 0; i < 5; i++){ const t = (y - ro[1]) / d.y; x = ro[0] + d.x * t; z = ro[2] + d.z * t; y = hf(x, z); } return [x, z]; };
          S.box.style.touchAction = 'pan-y'; S.box.style.cursor = 'grab'; S.box.addEventListener('pointerdown', (e) => { px = at(e); }); S.box.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' && !px) return; const q = at(e); if (!q) return; if (px){ const dx = q[0] - px[0], dz = q[1] - px[1], l = Math.hypot(dx, dz), n = Math.min(60, Math.ceil(l / .03)); if (l > .004){ for (let i = 1; i <= n; i++) comb(px[0] + dx * i / n, px[1] + dz * i / n, dx, dz, .17, .45); drag = tm; px = q; } } else px = q; }); S.box.addEventListener('pointerleave', () => { px = null; }); S.box.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') px = null; }); }
        S.sim = (dt) => { tm += dt; u = mod(u + dt, LOOP); put(dt); sweep(); const v = Math.hypot(vx, vz), by = (hf(P.x, P.z) * 2 + hf(P.x, P.z - .07) + hf(P.x, P.z + .07) + hf(P.x - .06, P.z) + hf(P.x + .06, P.z)) / 6; U.uB.value.set(P.x, by + R - .022, P.z); U.uQ.value.setFromMatrix4(M4.makeRotationFromQuaternion(Q)).transpose(); const on = hem(P.x, P.z) < 0; say(tm - drag < 1.5 ? 'なでた向きに、毛が倒れる' : u > T2 && u < T3 - .3 ? 'ブラシでならすと、もとの1色' : u >= T3 - .3 || u < .9 || (u < 2 && !on) ? '毛がそろった、無地の布' : !on ? '色は同じで、毛の向きがちがう' : vz < 0 ? '奥へころがると、明るい帯' : '手前へもどると、暗い帯'); }; S.sim(0); } }); return () => { texs.forEach(t => t.dispose()); off(); }; },
  recipe:[['毛の向き', '384×336の絵に、1点ごとに「毛の倒れた向き」だけを書く。色は書かない'], ['なでる', '玉が進むと、幅 .27 の中の毛を進む向きへ倒す。ふちは毛の束ごとに乱して、線でぬった形に見せない'], ['明るさ', '毛と視線の角度で決める。横腹が見えるほど明るい（1.6〜4乗でかたく）。もとの青は1色だけで、暗い所は .065倍、明るい所は1.18倍。色合いは変えない'], ['ざらつき', '毛先のむらを2段（細かい粒と、手のひら大のまだら）で入れ、向きも少しばらつかせる'], ['玉', '半径 .17 の鉄。布に .02 だけ沈め、接する所を暗くする'], ['布の形', '手前に、厚みのあるふちを見せて木の机に置く。奥と左右は大きなひだ'], ['1周', '13.4秒。無地から始め、玉が8.6秒までに帯を4本かく。9.9〜12.5秒に、木のブラシが左から右へ毛をそろえて無地にもどす'], ['光', '左の奥、高さ約38度の窓ひとつ。玉には、2枚に分かれた窓と、机と布が映る']],
  reduce:'明るい帯と暗い帯がならんで残った1枚で止めます。',
  prompt:`three.js の1枚の面とシェーダー（点ごとに色を計算する小さなプログラム）で、無地の青いベルベットの上を鉄の玉がころがり、通った所だけ色が変わる場面を作ってください。色はぬらず、毛の倒れた向きだけで明るさを変えます。
・構図：木の机に広げた布。手前には、ゆるく波打つ布のふちと机が見える（布だと分かるように）。まん中はなだらかで、奥と左右に大きなやわらかいひだ。カメラは手前の上から約40度見下ろす（縦の画角約32度）。
・毛の向き：布の上の絵（384×336）に、1点ごとの倒れた向きを保存する。はじめは全部を同じ横向きにそろえ、無地に見せる。玉が通った所（幅0.27）は、玉の進む向きに変える。帯のふちは、毛の束ごとに少し乱す。
・布の色：点ごとに、毛の向き f と視線 v の角度を調べる。1−(f・v)² が大きい（毛の横腹が見える）ほど明るく、小さい（毛の先が見える）ほど暗くする。もとの青は1色だけにして、明るさだけを変える（水色や別の色を混ぜない）。ひだの曲がり角はふちが明るく光る。毛先の細かい粒と、うすいまだらを足す。
・玉：半径0.17の、みがいた鉄。ごく細かいすり傷を付け、玉と一緒に回す。下半分には布の帯が、上半分には暗い部屋と左の窓が映る。玉の下は暗い影。
・光：左の奥、高さ約38度の大きな窓を1つ。影は右手前へ、やわらかく。
・動き（1周13.4秒）：はじめは無地。手前の机から玉がころがりこみ、奥へ行くと明るい帯、手前へもどると暗い帯を残す。となりへ少しずつずれて、8.6秒までに4本。玉は手前へ出ていく。約1秒見せてから、9.9〜12.5秒に木のブラシが左から右へ通り、毛をそろえて無地にもどす。
・指やマウスでなでると、その向きに毛が倒れる。
・スマホでは帯の間かくをつめて、4本とも画面に入れる。動きを減らす設定では、帯が残った1枚で止める。`,
  code:`// 色は、毛の倒れた向きだけで決まる
vec2 lean = texture2D(nap, uv).xy * 2. - 1.;           // 保存しておいた、毛の向き
vec3 f = normalize(normal + vec3(lean.x, 0., lean.y));  // 毛が立っている向き
float side = 1. - pow(dot(f, view), 2.);                // 1＝横腹が見える、0＝毛先をのぞく
vec3 color = blue * (.065 + .33 * side * light + 1.18 * pow(side, 4.) * light);   // 青は1色だけ

// 玉が通った所の毛を、進む向きへ倒す（JavaScript）
for (const p of pointsUnder(ball, .134)){
  p.lean.x += (dir.x - p.lean.x) * .5;
  p.lean.z += (dir.z - p.lean.z) * .5;
}` });
/* ---------- 湖の氷（中を走るひび） ---------- 目の高さ .42。氷の中を、浅い所から深い所へ層に分けて調べる */
items.push({ name:'湖の氷：ひびが、奥からこちらへ走る', en:'Cracking Lake Ice', h:460, wide:true, tags:['シェーダー', '氷', '透ける奥行き', 'ためて放す'],
  desc:'透きとおった湖の氷に、奥から3回、ひびが走ってきます。1回ごとに<b>足もとへ近づく</b>ので、音がなくても身がまえます。ひびは表面の線ではなく、氷の中へななめに入る、白いうすい面です。面の下のほうほど青緑に沈むので、氷の厚さが伝わります。氷を押すと、そこから星の形に割れます。冬の旅や自然の案内、緊張が高まる場面の切り替えに向いています。',
  init:(el) => { let tex = null; const off = MX.shade(el, `uniform sampler2D uTx;` + NOISE + TONE + `
    vec2 toUv(vec2 q){ float d = max(-q.y, .05); return vec2(q.x / (1.1 + d * .95) * .5 + .5, log(d / .30) / log(16. / .30)); }
    float ridgeM(float x, float s){ return n2(vec2(x * 2.1 + s, s)) * .55 + n2(vec2(x * 5.3 + s, s * 2.)) * .28 + n2(vec2(x * 13. + s, 3.)) * .12; }
    const vec3 SUN = normalize(vec3(.34, .085, -1.));
    vec3 sky(vec3 d, float bl){ float h = max(d.y, 0.); vec3 c = mix(vec3(.92, .50, .28), vec3(.44, .50, .55), smoothstep(0., .16, h)); c = mix(c, vec3(.12, .25, .40), smoothstep(.10, .55, h)); float s = max(dot(normalize(vec3(d.x, h, d.z)), SUN), 0.); c += vec3(1., .72, .40) * (pow(s, 900.) * 9. + pow(s, 60.) * .5 + pow(s, 9.) * .13);
      float a = atan(d.x, -d.z), m1 = .018 + .072 * ridgeM(a * 1.6, 3.), m2 = .006 + .040 * ridgeM(a * 2.8, 8.); vec3 far = mix(vec3(.42, .44, .55), vec3(.95, .74, .62), n2(vec2(a * 30., h * 160.)) * .5), near = vec3(.17, .21, .29); c = mix(c, mix(far, c, .35), smoothstep(.002 + bl, -.002 - bl, h - m1)); c = mix(c, near, smoothstep(.0015 + bl, -.0015 - bl, h - m2)); return c; }
    void mainImage(out vec4 o, in vec2 px){
      vec2 u = (px - .5 * uRes) / uRes.y; float pt = uNar > .5 ? -.30 : -.27; vec3 ro = vec3(0., .42 + uJolt, 0.), w = normalize(vec3(0., pt, -1.)), U = vec3(1., 0., 0.), V = cross(U, w); vec3 d = normalize(w * (uNar > .5 ? 1.25 : 1.12) + U * u.x + V * u.y); vec3 col;
      if (d.y > -.004) col = sky(d, 0.);
      else { float t = -ro.y / d.y; vec3 p = ro + d * t; vec2 q = p.xz; float dist = t, px1 = dist * 1.2 / uRes.y;
        // 表面：ごく弱いうねりと、こまかい傷
        float e = .02 + px1; float hw = fb2(q * vec2(1.1, .5)), hx = fb2((q + vec2(e, 0.)) * vec2(1.1, .5)) - hw, hz = fb2((q + vec2(0., e)) * vec2(1.1, .5)) - hw; vec3 n = normalize(vec3(-hx / e * .030, 1. + dist * .22, -hz / e * .030));
        float scr = smoothstep(.80, .97, n2(vec2(dot(q, vec2(.94, .34)) * 90., dot(q, vec2(-.34, .94)) * 2.2))) * smoothstep(.45, .8, n2(q * 1.3)) + smoothstep(.84, .98, n2(vec2(dot(q, vec2(.5, -.87)) * 70., dot(q, vec2(.87, .5)) * 1.6))) * .7 * smoothstep(.5, .85, n2(q * 1.1 + 9.)); scr *= smoothstep(9., 1., dist);
        float F = .02 + .98 * pow(1. - max(dot(-d, n), 0.), 5.); vec3 r = refract(d, n, 1. / 1.31); vec2 sl = r.xz / -r.y; float len = 1. / -r.y;
        // 氷の中：層ごとに、ひびの面と泡があるかを調べて、手前から重ねる
        vec3 A = vec3(1.7, .34, .30), acc = vec3(0.); float T = 1.; float jit = .5 + .55 * (h2(floor(gl_FragCoord.xy)) - .5), top = 0.; const float ZM = .62; vec2 tilt = vec2(.75, .10) + (vec2(n2(q * .55 + 4.), n2(q * .55 + 17.)) - .5) * 1.9;
        for (int i = 0; i < 34; i++){ float k = (float(i) + jit) / 34., z = ZM * k * k + .003, dz = ZM * (2. * k) / 34.; vec2 s = q + sl * z; vec2 wob = (vec2(n2(vec2(s.y * 1.4, z * 3.)), n2(vec2(s.x * 1.4 + 7., z * 3.))) - .5) * z * .42; vec2 tq = toUv(s + wob + tilt * z + (vec2(n2(s * 5.), n2(s * 5. + 31.)) - .5) * .11 + (vec2(n2(s * 23.), n2(s * 23. + 11.)) - .5) * .016); vec4 c = texture2D(uTx, tq); float a = 0., hot = 0., hwd = .004 + px1 + dz * length(sl + tilt) * .62;
          if (c.r * .16 < max(hwd, .0020 + px1 * .8)){ float D = c.r * .16 + .0035 * n2(s * 60.), at = c.g * 12., dp = c.b * .62; float on = mix(uFd, 1., step(at, .13)) * smoothstep(0., .05, uCr - at) * step(.004, c.g) * step(tq.y, .985) * step(abs(tq.x - .5), .49);
          float al = s.x * .8 + s.y * .6, fib = n2(vec2(al * 34., z * 7. + 3.)), fl2 = fb2(vec2(al * 6., z * 9.)); float sheet = smoothstep(hwd, hwd * .35, D) * on * smoothstep(dp, dp * .35, z + dp * .75 * (fl2 - .35)); float tex = .04 + 2.2 * pow(fl2 * 1.25, 3.) * (.45 + fib); hot = exp(-max(uCr - at, 0.) * 5.) * on;
          a = clamp(sheet * (.05 + .62 * tex) * smoothstep(dp * 1.1, 0., z) * (.16 + .84 * smoothstep(.004, .085, z)), 0., .92); float ln = smoothstep(.0020 + px1 * .8, 0., D) * on * step(float(i), .5) * (.55 + .45 * n2(s * 7.)); a += ln * .8; top += ln; }      // 表面に見える、細い線
          vec3 lit = vec3(.90, .99, 1.) * (1.05 + 1.5 * hot) * mix(vec3(1.), vec3(1., .84, .66), .35);
          // 泡：深さのちがう平たい白い円
          { float ly = floor(k * 6.), lk = (ly + .5) / 6.; if (abs(k - lk) < .5 / 34.){ float zz = ZM * lk * lk; vec2 b = q + sl * zz; for (int j = 0; j < 2; j++){ float sc = j == 0 ? 1.9 : 5.6, ss = float(j) * 40.; vec2 g = floor(b * sc), f = fract(b * sc) - .5; float h0 = h2(g + 3.7 + ss), hl = h2(g + ly * 11.3 + ss), has = step(j == 0 ? .52 : .70, h0) * step(hl, j == 0 ? .58 : .34) * smoothstep(8., 3., dist); if (has < .01) continue;
            float an = h2(g + ly * 3.1 + ss) * 6.28, rr = h2(g + ly * 7.7 + 5. + ss), R = mix(.035, .27, rr * rr) * (j == 0 ? 1. : 1.15), sq = mix(.42, 1., h2(g + ly * 5.3 + 2. + ss)); vec2 ce = (vec2(h2(g + 1.1 + ss), h2(g + 8.2 + ss)) - .5) * .40 + (vec2(h2(g + ly * 2.3 + ss), h2(g + ly * 2.9 + 4. + ss)) - .5) * .24, v = f - ce; v = mat2(cos(an), sin(an), -sin(an), cos(an)) * v; v.y /= sq; float l = length(v) + (n2(b * sc * 5. + ly * 3.) - .5) * .11 * R / .2 + (n2(b * sc * 14.) - .5) * .02, w = .012 + px1 * sc; float inn = smoothstep(R + w, R - w, l), rim = smoothstep(R - .10 * R - .035, R, l); a += has * inn * (.10 + .20 * n2(b * 26.) + .50 * rim) * (1. - a); } } }
          a = clamp(a, 0., 1.); acc += T * a * lit * exp(-A * z * (len + 1.6)); T *= 1. - a; if (T < .02) break; }
        vec3 deep = mix(vec3(.002, .020, .030), vec3(.006, .085, .098), smoothstep(.2, .8, fb2(q * .8 + sl * .5))); acc += T * deep;
        vec3 R = reflect(d, n); R.y = abs(R.y); vec3 rf = sky(R, .012 + .05 * smoothstep(1., 12., dist)); float sp = pow(max(dot(normalize(R + vec3((n2(q * vec2(60., 24.)) - .5) * .10 * smoothstep(8., 2., dist), 0., 0.)), SUN), 0.), 300.); rf += vec3(1., .70, .38) * sp * 3.; col = mix(acc, rf, clamp(F * 1.05, 0., 1.)); col = mix(col, vec3(1.15, 1.08, 1.0), clamp(top, 0., 1.) * .8); col += vec3(1., .93, .85) * scr * .07;
        // ところどころの雪と、吹いてくる地ふぶき
        float sn = smoothstep(.60, .74, fb2(q * vec2(.55, .9) + 20.) + .05 * n2(q * 14.)) * smoothstep(1.2, 3., dist); vec2 wq = vec2(q.x * .55 - uT * 1.9, q.y * 1.7 + .3 * sin(q.x * .7 + uT * .5)); float fl = fb2(wq * 1.5) * .60 + fb2(wq * vec2(1.7, 6.) + vec2(-uT * 1.6, 0.)) * .52; float cov = smoothstep(1.02 - uSnow * .72, 1.22 - uSnow * .46, fl) * smoothstep(0., .12, uSnow); float gr = n2(vec2(q.x * 16. - uT * 40., q.y * 70.)) * .6 + n2(vec2(q.x * 46. - uT * 70., q.y * 160.)) * .4; float sun = exp(-pow((q.x / max(-q.y, .2) - .34) * 2.2, 2.)); cov *= .80 + .32 * (gr - .5) * smoothstep(9., 1., dist); vec3 sc = mix(vec3(.42, .53, .68), vec3(.98, .84, .74), smoothstep(.45, .95, fl + .25 * (gr - .5))) + vec3(.38, .24, .10) * sun * smoothstep(.5, .9, fl); col = mix(col, sc, clamp(max(sn * .85, cov), 0., .97));
        col = mix(col, vec3(.98, .74, .56), smoothstep(5., 40., dist) * .55); }
      col *= 1. - .20 * dot(u, u); o = vec4(tone(col * 1.02), 1.); }`,
    { cls:'mx-d-material-ice', bg:'#17555c', still:5.4, label:'夕方の凍った湖。透きとおった青緑の氷の中を、白いひびが奥からこちらへ走り、枝分かれする', uniforms:{ uCr:0, uFd:1, uSnow:0, uJolt:0, uNar:0 },
      setup:(S) => { const { T, U } = S, say = caption(S, '#12303a'); U.uNar.value = S.box.clientWidth < 600 ? 1 : 0; const N = 1024, far = 16, near = .30, LG = Math.log(far / near), base = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) base[i * 4] = 255;
        const uv = (x, y) => { const d = Math.max(-y, .05); return [(x / (1.1 + d * .95) * .5 + .5) * N, Math.log(d / near) / LG * N]; };
        // 1本の線分を書きこむ：r＝線までの距離、g＝届く時刻、b＝深さ
        const seg = (buf, x0, y0, x1, y1, t0, t1, dep) => { const RAD = .16, a = uv(x0, y0), b = uv(x1, y1), dm = Math.max(.12, Math.min(-y0, -y1)), pu = RAD / (1.1 + dm * .95) * .5 * N + 1, pv = RAD / dm / LG * N + 1; const i0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - pu)), i1 = Math.min(N - 1, Math.ceil(Math.max(a[0], b[0]) + pu)), j0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - pv)), j1 = Math.min(N - 1, Math.ceil(Math.max(a[1], b[1]) + pv)), ex = x1 - x0, ey = y1 - y0, L2 = ex * ex + ey * ey || 1e-9;
          for (let j = j0; j <= j1; j++){ const d = near * Math.exp((j + .5) / N * LG), sc = 1.1 + d * .95; for (let i = i0; i <= i1; i++){ const x = ((i + .5) / N * 2 - 1) * sc, px = x - x0, py = -d - y0, k = clamp((px * ex + py * ey) / L2), qx = px - ex * k, qy = py - ey * k, ds = Math.sqrt(qx * qx + qy * qy) / RAD * 255; const o = (j * N + i) * 4; if (ds < buf[o]){ const g = clamp((t0 + (t1 - t0) * k) / 12 * 255, 2, 255); buf[o + 1] = buf[o] < 50 ? Math.min(buf[o + 1], g) : g; buf[o] = ds; buf[o + 2] = dep * 255; buf[o + 3] = 255; } } } };
        // ひび：少しずつ向きを変えて進み、所々で枝を出す。t は一気に走る時間
        const run = (buf, R, x, y, a, len, t, sp, dep, lv, bend = 0, to = null) => { const st = .16; let n = Math.ceil(len / st), w = 0; for (let i = 0; i < n; i++){ w = w * .72 + (R() - .5) * .34; if (to){ const g = Math.atan2(to[1] - y, to[0] - x); a += Math.atan2(Math.sin(g - a), Math.cos(g - a)) * .3; if (Math.hypot(to[0] - x, to[1] - y) < .2) break; } const aa = a + w + bend * i / n, x1 = x + Math.cos(aa) * st, y1 = y + Math.sin(aa) * st, t1 = t + st / sp; if (y1 > -.12) break; seg(buf, x, y, x1, y1, t, t1, dep * (1 - .5 * (i / n) * (lv > 0 ? 1 : 0))); if (lv < 3 && i > 2 && R() < [.20, .16, .10][lv]) run(buf, R, x1, y1, aa + (R() < .5 ? -1 : 1) * (.55 + R() * .6), len * (.16 + R() * .26), t1 + .02 + R() * .12, sp * .8, dep * (.5 + R() * .35), lv + 1); x = x1; y = y1; t = t1; } return [x, y, t]; };
        { const R = rng(37); run(base, R, -5.2, -5.6, -.10, 11, .02, 1e4, .42, 2, .25);      // 前からある、古いひび
          // 主役：右の奥から、3回に分けて手前の左へ
          let p = run(base, R, 2.7, -9, 2.0, 9, 1.0, 22, .95, 0, 0, [.95, -3.5]); p = run(base, R, p[0], p[1], 2.1, 5, 2.3, 16, 1, 0, 0, [-.42, -2.05]); const q = p; p = run(base, R, p[0], p[1], 1.3, 5, 3.5, 11, 1, 1, 0, [.28, -.95]); run(base, R, p[0], p[1], 1.8, 3, 3.66, 9, 1, 2, 0, [-.25, -.1]); run(base, R, q[0], q[1], .1, 5, 4.2, 11, .85, 1, 0, [2.6, -1.5]); run(base, R, p[0], p[1], 2.9, 5, 4.6, 10, .9, 1, 0, [-2.2, -1.25]); }
        const buf = base.slice(); tex = new T.DataTexture(buf, N, N); tex.minFilter = tex.magFilter = T.LinearFilter; tex.needsUpdate = true; U.uTx = { value:tex };
        const LOOP = 12, BURST = [1.0, 2.3, 3.5, 4.2, 4.6]; let u = 0, tm = 0, dirty = false, jolt = 0, jv = 0, hit = -9, seed = 5;
        S.box.style.cursor = 'pointer'; S.box.addEventListener('pointerdown', (e) => { if (e.target.closest('button') || u > 8.6) return; const b = S.box.getBoundingClientRect(), H = b.height, ux = (e.clientX - b.left - b.width / 2) / H, uy = -(e.clientY - b.top - H / 2) / H, f = U.uNar.value ? 1.25 : 1.12, pt = U.uNar.value ? -.30 : -.27, l = Math.hypot(pt, 1), wy = pt / l, wz = -1 / l, dy = wy * f + -wz * uy, dz = wz * f + wy * uy, dx = ux; if (dy > -.03) return; const t = -.42 / dy, x = dx * t, z = dz * t; if (z < -9) return; const R = rng(seed++), a0 = R() * TAU, n = 7; for (let i = 0; i < n; i++) run(buf, R, x, z, a0 + i / n * TAU + (R() - .5) * .5, (.5 + R() * .9) * Math.min(2.2, .5 - z * .4), u + .02, 9, .7, 1); tex.needsUpdate = true; dirty = true; hit = tm; jv -= .10; });
        S.sim = (dt) => { tm += dt; const u1 = u + dt; for (const b of BURST) if (u < b && u1 >= b) jv -= b < 3 ? .10 : .16; if (u < 10.3 && u1 >= 10.3 && dirty){ buf.set(base); tex.needsUpdate = true; dirty = false; } u = mod(u1, LOOP); jv += (-jolt * 900 - jv * 16) * dt; jolt += jv * dt; U.uJolt.value = jolt; U.uCr.value = u < 10.3 ? Math.max(u, .15) : .15; U.uFd.value = u < 10.3 ? 1 - sm(8.9, 10.2, u) : 1; U.uSnow.value = sm(8.0, 9.3, u) * (1 - sm(10.0, 11.6, u));
          say(U.uSnow.value > .3 ? '地ふぶきのあとに、新しい氷' : tm - hit < 2 ? '押した所から、星の形に割れる' : u < 1 || u > 10.5 ? '静かな湖。氷は透けている' : u < 5 ? '奥から、ひびが一気に走る' : 'ひびは、深くまで続く白い面'); }; S.sim(0); } }); return () => { if (tex) tex.dispose(); off(); }; },
  recipe:[['走り方', '1.0秒・2.3秒・3.5秒に、毎秒22・16・11の速さで一気に進んで止まる。4.2秒と4.6秒に横へ枝分かれ。間の1秒は何も動かさない'], ['氷の中', '1つの点につき、浅い所から深い所（.62）まで34段を調べる。視線は表面で曲げる（屈折率1.31）。調べる深さを点ごとに少しずらし、段のしまを消す'], ['泡', '平たい泡を6つの深さに置く。大きさ・つぶれ方・傾き・間かくを全部ばらばらにし、ふちだけを明るくする'], ['色の沈み方', '深さで赤 1.7・緑 .34・青 .30 の割合で光を減らす。白い面が、深い所では青緑になる'], ['ひびの面', '白（少し水色）。にごりはすじ状のむらで変え、下のほうほどうすくする。表面の線は細くし、ななめ下へ沈む面を主役にする'], ['光', '正面右奥の低い太陽（高さ約5度）。空は橙から青へ。氷に映る量は、遠くほど多い'], ['ゆれ', '割れるたびに、目の高さ .42 を .003〜.005 だけ沈めて、すぐ戻す'], ['1周', '12秒。5秒から8秒まで見せ、切れ目のある地ふぶきが流れる間に、ひびをうすくして、割れていない氷に戻す']],
  reduce:'ひびが足もとまで届いて、面の奥行きが見える1枚で止めます。',
  prompt:`three.js の1枚の面とシェーダー（点ごとに色を計算する小さなプログラム）で、凍った湖にひびが走る場面を作ってください。写真のような夕方の光にします。
・カメラ：氷の上0.42の低い位置から、15度ほど下を見る広い画角（縦約48度）。地平線は画面の上から5分の1。遠くに低い山を2重に置く。
・光と空：太陽は正面の右奥、高さ約5度。空は地平線が淡い橙、上がくすんだ青。氷には空と太陽を映し、足もとほど映りこみを減らして中が見えるようにする。
・氷：透きとおった濃い青緑（#02141e〜#06555f）。視線を屈折率1.31で曲げ、深さ0.62まで34段に分けて調べる。深いほど赤い光から先に消す。中に、平たい白い泡を6つの深さにまばらに置く。大きさ・つぶれ方・傾き・間かくは不ぞろいにし、ふちだけを明るくする。表面にはごく細い傷。
・ひび：先に、ひびの道すじを折れ線で作る（少しずつ向きを変え、10〜20％の割合で枝を出す）。1024×1024の絵に「線までの距離・届く時刻・深さ」を書きこむ。シェーダーでは、その線からななめ下へ入っていく、白いうすい面として描く（傾きは場所ごとに変える）。面はすじ状にむらのある白で、下へ行くほどうすく青緑になる。ふちはまっすぐにせず、細かくゆらす。
・動き（1周12秒）：1秒まで静か。1.0秒に奥から手前へ走って止まる、2.3秒に続きがさらに近くまで、3.5秒に足もとを通りぬける。4.2秒に右、4.6秒に左へ枝分かれ。走る時間は毎回0.4秒以下、間は動かさない。割れた瞬間だけカメラを小さく沈める。8秒から右へ流れる地ふぶきを出す（粒・濃淡・切れ目を付け、画面を1色でうめない）。その間、8.9〜10.2秒でひびをうすくし、11.6秒に割れていない氷へ戻す。
・押した所から、7本のひびが星の形に広がるようにする。
・スマホでは手前のひびがまん中に来るようにする。動きを減らす設定では、ひびが全部入った1枚で止める。`,
  code:`// 氷の中を、浅い所から深い所へ調べて、ひびの面を重ねる
vec3 r = refract(ray, normal, 1. / 1.31);        // 氷に入ると、視線が曲がる
for (int i = 0; i < 34; i++){
  float k = (float(i) + .5) / 34., z = .62 * k * k;   // 浅い所ほど細かく
  vec2 s = q + (r.xz / -r.y + slant) * z;        // その深さで見ている場所。slant＝面のかたむき
  vec4 c = texture2D(cracks, toUv(s));           // 距離・届く時刻・深さ
  float on = smoothstep(0., .05, time - c.g * 12.);   // ひびが届いた所だけ
  float a = sheet(c.r) * on * streaks(s, z) * fade(z, c.b);
  color += left * a * white * exp(-vec3(1.7, .34, .30) * z * 2.8);  // 深いほど青緑
  left *= 1. - a;
}` });
/* ---------- 吹きガラス ---------- 竿は x 軸。ガラスは竿の先から −x へ。断面（位置と半径）を毎コマ作り、頂点シェーダーで回す */
items.push({ name:'吹きガラス：ひと息ずつふくらみ、冷えて透きとおる', en:'Glassblowing', h:480, wide:true, tags:['3D', 'ガラス', '熱', 'なめらか'],
  desc:'竿の先のあついガラスに息を入れると、ひと息ごとにふくらみます。回しているあいだは丸く、<b>手を止めると重さでたれ</b>、また回すとまん中へもどります。はじめは自分で光るので黄色く見え、冷えるにつれて赤くなり、最後は光らなくなって、うしろのレンガや窓がゆがんで透けて見えます。形・やわらかさ・色が、温度ひとつにつながっているのが見どころです。工房や手仕事の紹介、「だんだん完成する」場面に向いています。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, cam, scene } = S, nar = w < 600, say = caption(S, '#ffe9d2'); if (nar){ cam.position.set(-.30, .42, 4.1); cam.lookAt(-.30, .20, 0); }
    lampRoom(S, '#0c0a0a', [[-5, 1.2, -4, 2.4, 2.4, '#ff8a38', 9], [-3.6, 4, 4, 1.3, 4.4, '#dfe9ff', 5], [5, 3, 2, .8, 4, '#cfdcff', 5], [0, 5, 0, 6, 2, '#b9c8e0', 1.4]]);
    const HO = nar ? 'vec2(-.40, .98)' : 'vec2(-1.36, .20)', WN = nar ? 'vec2(.56, 1.02)' : 'vec2(1.42, .46)', SC = nar ? 1.75 : 1;
    // 工房の奥：炉の口と、レンガの壁の照り返し
    const ROOM = SOFTBOX + `vec3 wall(vec2 q, float t){ float r = length((q - ${HO}) * vec2(1., 1.)); vec2 b = q * vec2(5.2, 11.); b.x += .5 * mod(floor(b.y), 2.); vec2 f = abs(fract(b) - .5); float jt = max(smoothstep(.36, .52, f.x) * .8, smoothstep(.22, .55, f.y)); vec3 c = vec3(.011, .0075, .006) * (.8 + .4 * n2(b + 3.)) * (1. - .35 * jt) + vec3(.34, .080, .016) * exp(-r * 2.3) * (.66 + .6 * n2(b * vec2(1., 1.) + 9.)) * (1. - .45 * jt); { vec2 w = (q - ${WN}) / vec2(.30, .44); float wd = smoothstep(1.12, .88, abs(w.x)) * smoothstep(1.10, .90, abs(w.y)) * (1. - .8 * smoothstep(.10, .03, abs(abs(w.x) - .33)) ) * (1. - .8 * smoothstep(.07, .02, abs(w.y))); c += vec3(.055, .085, .13) * wd + vec3(.009, .014, .021) * exp(-length(w) * .9); } float fl = .94 + .06 * sin(t * 7.) * sin(t * 4.3); float o = smoothstep(.40, .33, r); c = mix(c, vec3(.045, .017, .010), smoothstep(.50, .47, r)); vec3 fire = mix(vec3(.85, .16, .02), vec3(2.2, .95, .26), smoothstep(.36, .04, r + .05 * n2(q * 9. + vec2(0., -t * 1.4)))); return mix(c, fire * fl, o); }
      vec3 room(vec3 p, vec3 d){ vec3 c = vec3(.018, .014, .013) + vec3(.05, .016, .006) * smoothstep(.2, -1., d.z); c += vec3(3.0, 1.15, .32) * softbox(p, d, vec3(-3.2, .1, -3.2), normalize(vec3(.7, 0., .7)), normalize(vec3(.7, 0., -.7)), vec2(.75, .75), .10); vec2 q = vec2(0.); vec3 wn = normalize(vec3(.68, -.10, -.73)), wu = normalize(vec3(.73, 0., .68)); float win = 0.; for (int i = 0; i < 2; i++){ float a = float(i) - .5; win += softbox(p, d, vec3(-3.2, 1.0, 3.4) + wu * a * .98, wn, wu, vec2(.42, 3.1), .10); } { float k = dot(d, wn), t = dot(vec3(-3.2, 1.0, 3.4) - p, wn) / k; float y = (p + d * t).y; win *= smoothstep(.05, .16, abs(fract(y * .62 + .2) - .5)); } c += vec3(.80, .90, 1.) * 3.6 * win; c += vec3(.62, .74, .90) * .9 * softbox(p, d, vec3(.5, 4.2, -.6), vec3(0., -1., 0.), vec3(1., 0., 0.), vec2(3., 1.1), .3); c += vec3(.75, .85, 1.) * 2.4 * softbox(p, d, vec3(4., 1.6, 1.6), normalize(vec3(-4., -1.6, -1.6)), normalize(vec3(-1.6, 0., 4.)), vec2(.18, 1.5), .04); return c; }`;
    const UT = { value:0 }, URAW = { value:0 }, UG = { value:new T.Vector3() }, tmp = new T.Vector3(); backdrop(S, `uniform float uT, uRaw; uniform vec3 uG;` + NOISE + TONE + ROOM + `void main(){ vec2 q = vec2(u.x * uA, u.y); vec3 c = wall(q * ${SC.toFixed(2)}, uT); vec2 gq = q - uG.xy; c += vec3(1., .30, .07) * uG.z * (.30 * exp(-dot(gq, gq) * 5.) + .10 * exp(-length(gq) * 1.5)); gl_FragColor = vec4(uRaw > .5 ? c : tone(c), 1.); }`, { uT:UT, uRaw:URAW, uG:UG });
    // 竿と、竿をのせる台
    const steel = S.mat('#8d8f94', .28, 1), dark = S.mat('#1d1c1e', .55, .7), NP = 40, SEG = 72;
    const mk = () => { const g = new T.Group(); scene.add(g); const pipe = new T.Group(); g.add(pipe); const L = 5, p = new T.Mesh(new T.CylinderGeometry(.036, .036, L, 28), steel); p.rotation.z = PI / 2; p.position.x = L / 2; pipe.add(p); for (const [x, r, l] of [[.42, .044, .05], [1.55, .040, .02], [1.62, .040, .02], [2.1, .050, .6]]){ const m = new T.Mesh(new T.CylinderGeometry(r, r, l, 28), x > 2 ? dark : steel); m.rotation.z = PI / 2; m.position.x = x; pipe.add(m); } { const m = new T.Mesh(new T.BoxGeometry(.5, .012, .012), S.mat('#c9ccd2', .3, 1)); m.position.set(1.0, .038, 0); pipe.add(m); }
      const U = { uP:{ value:Array.from({ length:NP }, () => new T.Vector2()) }, uSg:{ value:new T.Vector2() }, uHt:{ value:1 }, uHl:{ value:0 }, uRt:{ value:0 }, uB:{ value:null }, uRs:{ value:new T.Vector2(S.cv.width, S.cv.height) }, uT:UT };
      const pg = new T.PlaneGeometry(1, 1, SEG, NP * 2 - 2), m = new T.ShaderMaterial({ uniforms:U, transparent:true, vertexShader:`uniform vec2 uP[${NP}], uSg; uniform float uRt; varying vec3 vN, vW; varying float vS; varying vec2 vC; vec2 pf(float s){ float k = clamp(s, 0., 1.) * ${(NP - 1).toFixed(1)}; int i = int(min(floor(k), ${(NP - 2).toFixed(1)})); float f = k - float(i); vec2 a = uP[max(i - 1, 0)], b = uP[i], c = uP[i + 1], d = uP[min(i + 2, ${NP - 1})]; return .5 * ((2. * b) + (c - a) * f + (2. * a - 5. * b + 4. * c - d) * f * f + (3. * b - a - 3. * c + d) * f * f * f); }
        void main(){ float s = uv.y, a = uv.x * 6.28318; vec2 p = pf(s), q = pf(s + .004), o = pf(s - .004), t = normalize(q - o + vec2(-1e-6, 0.)); float e = sin(s * 1.5708); e *= e; vec3 P = vec3(p.x, cos(a) * p.y, sin(a) * p.y), n = vec3(t.y, -t.x * cos(a), -t.x * sin(a)); P.yz += uSg * e; n = normalize(n); if (s > .995) n = normalize(vec3(-1., 0., 0.)); vS = s; vC = vec2(a + uRt, s); vN = mat3(modelMatrix) * n; vec4 W = modelMatrix * vec4(P, 1.); vW = W.xyz; gl_Position = projectionMatrix * viewMatrix * W; }`,
        fragmentShader:NOISE + TONE + ROOM + `uniform sampler2D uB; uniform vec2 uRs; uniform float uHt, uHl, uT; varying vec3 vN, vW; varying float vS; varying vec2 vC;
        void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; float nv = clamp(dot(n, v), 0., 1.); vec2 sc = gl_FragCoord.xy / uRs; vec3 vn = (viewMatrix * vec4(n, 0.)).xyz; float edge = pow(1. - nv, 3.);
          // 壁の厚み：底と口もとは厚い。b＝見ている線が、中心からどれだけ外れているか。中の空気に当たらない所は、ガラスのかたまり
          float th = .055 + .10 * (1. - uHl) + .20 * smoothstep(.70, 1., vS) + .30 * smoothstep(.26, .02, vS), b = sqrt(max(0., 1. - nv * nv)), ri = 1. - th, solid = smoothstep(ri - .012, ri + .012, b), line = exp(-pow((b - ri) / .016, 2.));
          float bl = clamp(b / max(ri, .01), 0., 1.), chord = mix(sqrt(max(0., 1. - b * b)) - sqrt(max(0., ri * ri - b * b)), sqrt(max(0., 1. - b * b)), solid) * 1.6;
          vec2 of = mix(-vn.xy * (.030 + .10 * th + .10 * pow(bl, 6.)), -vn.xy * .42 * smoothstep(1.02, ri, b) - vn.xy * .10, solid); vec3 bg = texture2D(uB, clamp(sc + of * vec2(uRs.y / uRs.x, 1.), .002, .998), mix(1.8, .3, uHl)).rgb;
          float cool = .20 * smoothstep(.75, 0., vS); float T = clamp(uHt * (1. + .14 * (n2(vec2(vC.x * 1.5, vS * 5.)) - .5)) + uHt * .12 * smoothstep(.35, 1., vS) - cool * uHt, 0., 1.);
          vec3 hot = mix(vec3(.62, .030, .002), vec3(1.25, .25, .018), smoothstep(.15, .55, T)); hot = mix(hot, vec3(1.75, .62, .10), smoothstep(.55, 1., T)); float op = smoothstep(.05, .62, T);
          vec3 c = bg * mix(exp(-vec3(.34, .10, .14) * chord * 1.6), vec3(1., .55, .25), op) * (1. - .55 * op); c *= 1. - .55 * line * uHl; c += hot * pow(T, 1.2) * (.34 + 1.15 * chord + .55 * edge); c += vec3(1., .55, .2) * line * .10 * op;
          vec3 r = reflect(-v, n); float F = .04 + .96 * pow(1. - nv, 5.); c += room(vW, r) * F * 2.4 * (1. - .35 * op);
          // 中がわの面の映りこみ（逆さで小さく、壁の厚みだけ内へずれる）
          if (b < ri){ vec3 ni = normalize(n - v * (nv - sqrt(max(0., 1. - bl * bl)))), fr = normalize(vec3(-ni.x, -ni.y, ni.z)); c += room(vW, reflect(-v, fr)) * (.050 + .30 * pow(bl, 7.)) * mix(.45, 1., uHl) * (1. - op * .6); }
          float st = smoothstep(.62, .80, n2(vec2(vC.x * 2. + vS * 7., vS * 3.))) * uHl; c += vec3(.55, .68, .72) * st * .014 * (1. - op); c += vec3(.20, .42, .40) * solid * (.10 + .55 * edge) * uHl * (1. - op);
          { vec2 bq = vec2(vC.x * 2.2, vS * 9.); vec2 bi = floor(bq), bf = fract(bq) - .5; float hs = h2(bi + 3.); vec2 bo = bf - (vec2(h2(bi), h2(bi + 9.)) - .5) * .6; float bd = length(bo * vec2(1., .45)); c += vec3(.8, .9, .9) * step(.86, hs) * smoothstep(.055, .035, bd) * smoothstep(.018, .034, bd) * .16 * (1. - op) * uHl; }
          gl_FragColor = vec4(tone(c), 1.); }` }); const gl = new T.Mesh(pg, m); gl.frustumCulled = false; g.add(gl); return { g, pipe, gl, U, sg:[0, 0], rot:0 }; };
    const A = mk(), Bt = mk(), st = new T.Group(); scene.add(st); for (const x of [nar ? .74 : 1.18]){ const p = new T.Mesh(new T.BoxGeometry(.05, 5, .05), dark); p.position.set(x, -2.62, 0); st.add(p); for (const s of [-1, 1]){ const r = new T.Mesh(new T.CylinderGeometry(.07, .07, .05, 28), steel); r.rotation.z = PI / 2; r.position.set(x, -.088, s * .072); st.add(r); } const b = new T.Mesh(new T.BoxGeometry(.07, .05, .30), dark); b.position.set(x, -.15, 0); st.add(b); }
    const bg = new T.WebGLRenderTarget(S.cv.width >> 1, S.cv.height >> 1, { type:T.HalfFloatType, generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter }); S.offs.push(() => bg.dispose()); for (const a of [A, Bt]) a.U.uB.value = bg.texture;
    const lamp = new T.PointLight(0xff7a2a, 0, 6, 1.6); scene.add(lamp);
    // 形：竿の先のくびれ → いちばん太い所 → 先の丸み。k＝ふくらみ（0〜1）
    const shape = (o, k, sag) => { const R = lerp(.235, .56, k), L = lerp(.60, 1.24, k), nk = lerp(.050, .058, k), c = lerp(.60, .56, k); for (let i = 0; i < NP; i++){ const a = i / (NP - 1), s = a < .5 ? a * 2 * c : c + (1 - c) * Math.sin((a - .5) * PI), r = s < c ? nk + (R - nk) * lerp(Math.pow(sm(0, 1, s / c), .8), Math.pow(1 - Math.pow(1 - s / c, 2.1), .72), .25 + .6 * k) : R * Math.sqrt(Math.max(0, 1 - ((s - c) / (1 - c)) ** 2)), col = .010 * Math.exp(-((s / .05) ** 2)) - .016 * Math.exp(-(((s - .115) / .035) ** 2)) * k; o.U.uP.value[i].set(.10 - (L + .10) * s, i === NP - 1 ? 0 : r + col); } };
    const LOOP = 14, PUFF = [[2.2, 3.1, .30], [3.9, 4.8, .34], [7.2, 8.2, .36]], STOP = [4.95, 6.1], X0 = nar ? .22 : .40; let u = 0, tm = 0, heat = 1, blow = 0;
    // 1本の竿の状態。age：竿が来てからの秒
    const act = (o, age, dt) => { let k = 0, bl = 0; for (const [a, b, d] of PUFF){ const q = ease.inOutSine(inv(a, b, age)); k += d * q; if (age > a && age < b) bl = Math.sin(PI * inv(a, b, age)); } const ht = lerp(1, .0, sm(3.0, 11.2, age)) ** 1.0, soft = Math.pow(ht, 1.6), slow = sm(STOP[0] - .25, STOP[0], age) * (1 - sm(STOP[1], STOP[1] + .5, age)), sp = 4.2 * (1 - slow) * (1 - .55 * sm(10, 12, age)); o.rot += sp * dt;
      // たれ：止まっている間は下へ。回っている間は、回りながらまん中へもどる
      const cs = Math.cos(sp * dt), sn = Math.sin(sp * dt), [y, z] = o.sg; o.sg[0] = y * cs - z * sn; o.sg[1] = y * sn + z * cs; o.sg[0] -= .74 * soft * dt * (slow * 1.0 + .06); const back = Math.exp(-dt * (slow > .5 ? .1 : 1.5)); o.sg[0] *= back; o.sg[1] *= back;
      shape(o, k); o.U.uSg.value.set(o.sg[0], o.sg[1]); o.U.uHt.value = ht; o.U.uHl.value = sm(0, .35, k); o.U.uRt.value = o.rot; o.pipe.rotation.x = o.rot; o.slow = slow; o.bl = bl; o.k = k; return ht; };
    S.sim = (dt) => { tm += dt; u += dt; if (u >= LOOP){ u -= LOOP; const s = A.sg.slice(), r = A.rot; A.sg = Bt.sg; A.rot = Bt.rot; Bt.sg = s; Bt.rot = r; } const LV = 12.2; heat = act(A, u, dt); const nx = u - LOOP; act(Bt, nx, dt); const go = ease.inOutCubic(inv(LV, LOOP, u)); A.g.position.set(X0 + go * 3.4, .02 + go * .9, go * .9); A.g.rotation.z = go * .10; const inn = ease.outCubic(inv(LV - .1, LOOP - .05, u)); Bt.g.visible = u > LV - .1; Bt.g.position.set(X0 - (1 - inn) * .9, .02 - (1 - inn) * 1.7, -(1 - inn) * .6); Bt.g.rotation.z = -(1 - inn) * .22; };
    S.sim(0); const col = new T.Color(); S.frame = () => { UT.value = tm; const h = Bt.g.visible ? Math.max(heat, inv(12.4, 13.4, u)) : heat; const src = Bt.g.visible ? Bt : A; lamp.position.set(src.g.position.x - .5, src.g.position.y + .05, .75); lamp.intensity = 16 * h * h + 1.2; tmp.set(src.g.position.x - .5, src.g.position.y, src.g.position.z).project(cam); UG.value.set(tmp.x * S.asp, tmp.y, h * h); const r = S.G.r, tmm = r.toneMapping; r.toneMapping = T.NoToneMapping; const v = [A.gl.visible, Bt.gl.visible]; A.gl.visible = Bt.gl.visible = false; r.setScissorTest(false); r.setRenderTarget(bg); r.clear(); URAW.value = 1; r.render(scene, cam); URAW.value = 0; r.setRenderTarget(null); r.toneMapping = tmm; A.gl.visible = Bt.gl.visible = true;
      say(u > 12.5 ? '入れかわりに、つぎのあつい玉' : A.slow > .5 && A.sg[0] < -.07 ? '手を止めると、重さでたれる' : A.bl > .02 ? 'ひと息で、ふくらむ' : u < 2.2 ? '回しつづけて、丸さをたもつ' : heat < .22 ? '冷えると、透きとおる' : Math.hypot(...A.sg) > .06 ? '回すと、まん中へもどる' : '赤くなるほど、かたくなっていく'); };
  }, { cam:[-.30, .34, 5.2], target:[-.05, .04, 0], fov:25, still:11.6, sun:2.2, sunColor:0xcfdcff, sunAt:[-3, 4, 4], shadow:0, env:.9, orbit:false, cls:'mx-d-material-glass', bg:'#120c0a', label:'暗い工房で、竿の先の赤いガラスが、息でふくらみ、回りながら冷えて、透明な玉になる' }),
  recipe:[['形', '竿の先からの断面を40点で作り、毎コマ回して立体にする。半径 .24 → .56、長さ .60 → 1.24'], ['息', '2.2秒・3.9秒・7.2秒から、約1秒ずつ3回。ふくらむ量は 30・34・36％'], ['たれ', '4.95〜6.1秒だけ回転を止める。やわらかいほど早くたれる。回しはじめると、1秒で約5分の1までもどる'], ['温度', '1 から 0 へ、3.0〜11.2秒で下げる。光・色・やわらかさ・透け方を、全部この1つの数から決める'], ['あつい時の色', '黄 → だいだい → 赤。ふくらんだ後は、ふちほど厚く見えるので明るい'], ['あつい時の見え方', 'あついガラスも、透きとおったまま。自分の光が強いので、奥が見えにくいだけ'], ['冷えた時', '厚い所（口もとと先）だけ青緑をおび、うしろの景色を大きくゆがめる。桟のある窓の映りこみを、表と裏の2回入れる'], ['1周', '14秒。12.2秒から、できた玉が右へ出ていき、次のあつい玉が下から入る']],
  reduce:'冷えて透きとおった玉と、うしろの炉が見える1枚で止めます。',
  prompt:`three.js で、暗い工房で竿の先のガラスを吹く場面を作ってください。
・構図：横長の画面。左の奥に、丸い炉の口（だいだい色に光る）。右の奥に、夕方の青い窓。壁はピントの外れたレンガで、炉のまわりだけ赤く照らされる。右から鉄の竿が水平に入り、先のガラスが画面のまん中に来る。竿は細い台で支える。画角25度、ほぼ真横から。
・ガラスの形：竿の先からの断面（位置と半径の40点）を毎コマ作り、頂点シェーダーで1周回して立体にする。竿をつつむ口もと → 細いくびれ → いちばん太い所 → 丸い先。壁の厚みは、口もとと先を厚く、まん中をうすくする。
・温度を1から0へ下げる1つの数を作り、次を全部そこから決める。
　光：1で黄、0.5でだいだい、0.2で暗い赤、0で光らない。
　透け方：あついほど自分の光で明るく見え、奥が見えにくい。冷えて光が消えると、うしろの絵がゆがんで見える。厚い所ほど大きくゆがみ、青緑をおびる。
　やわらかさ：あついほど、早くたれる。
・映りこみ：左手前の窓（桟で分かれた、たてに長い四角）と、上の広いやわらかい灯り、右の細い灯り。表の面と裏の面で2回映す。
・あつい間は、ガラスのまわりの壁と竿も、だいだい色に照らす。
・動き（1周14秒）：竿は1.5秒で1回転しつづける。2.2秒と3.9秒に、約1秒かけて息を入れてふくらませる。4.95〜6.1秒は回転を止め、下へたれさせる。また回すと、ゆれながらまん中へもどる。7.2秒に3回目の息で大きくする。11.2秒までに冷えて透明になり、1秒見せる。12.2秒から右上へ出ていき、同時に次のあつい玉が左下から入る。
・スマホでは、奥の壁の炉を左上、窓を右上に小さく置き、手前のガラスと竿の台を画面に残す。動きを減らす設定では、冷えて透明になった1枚で止める。`,
  code:`// 光・色・透け方・やわらかさを、全部「温度」から決める
const heat = 1 - smoothstep(3.0, 11.2, time);          // 1＝あつい、0＝冷えた
const soft = Math.pow(heat, 1.6);

// たれ：竿と一緒に回しながら、下へ引かれ、まん中へもどる（JavaScript）
[sag.y, sag.z] = rotate(sag.y, sag.z, spin * dt);
sag.y -= .74 * soft * dt * (stopped ? 1 : .06);
const back = Math.exp(-dt * (stopped ? .1 : 1.5));
sag.y *= back; sag.z *= back;

// 断面をまわして立体にする（頂点シェーダー）
vec2 p = profile(uv.y);                                // x＝竿からの位置、y＝半径
vec3 pos = vec3(p.x, cos(a) * p.y, sin(a) * p.y);
pos.yz += sag * uv.y * uv.y;                           // 先のほうほど、大きくたれる` });
/* ---------- うわぐすり（溶けて流れる） ---------- うつわの高さ 1.2。流れの形は、うつわの表面を広げた平面の上の「すじ」の集まりとして式で作る */
items.push({ name:'うわぐすり：溶けて流れ、しずくのまま固まる', en:'Runny Glaze', h:480, wide:true, tags:['3D', 'やきもの', 'つや', '重い'],
  desc:'つぼにかけた白い粉が、熱で溶けてつやを持ち、すじになって流れ落ちます。先のしずくは高台（下の、土が見える所）の手前で止まり、<b>そのままの形で固まります</b>。さらさら・どろり・つるつると、1つの素材の手ざわりが3回変わるのが見どころです。左に焼けた物、右に焼く前の物が並ぶので、見くらべられます。食器や工芸の紹介、「できるまで」の説明に向いています。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, cam, scene } = S, nar = w < 600, say = caption(S, '#1d1003'); if (nar){ cam.position.set(0, 2.75, 3.75); cam.lookAt(0, .50, -.30); }
    lampRoom(S, '#6d5a3c', [[-4.6, 3.2, 3.0, 2.2, 4.2, '#fff8ec', 13], [4.8, 2.2, 1.0, .7, 4.6, '#ffffff', 9], [0, 6, 1, 6, 3, '#fff2d8', 1.6], [1, 1.2, 7, 5, 1.6, '#f3dcb0', .7]], .008);
    const cyc = []; for (let i = 0; i <= 40; i++){ const a = i / 40; cyc.push(a < .5 ? [lerp(6, -2, a * 2), -.07] : [-2 - 1.6 * Math.sin(Math.min(1, (a - .5) * 5) * PI / 2), a < .7 ? 1.6 * (1 - Math.cos((a - .5) * 5 * PI / 2)) - .07 : 1.53 + (a - .7) * 16]); }
    const cg = new T.BufferGeometry(), cv = [], ci = []; cyc.forEach(([z, y], i) => { cv.push(-12, y, z, 12, y, z); if (i) ci.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }); cg.setAttribute('position', new T.Float32BufferAttribute(cv, 3)); cg.setIndex(ci); cg.computeVertexNormals(); S.add(cg, S.mat('#d39a2c', .96, 0, { envMapIntensity:.6, side:T.DoubleSide })).castShadow = false;
    // うつわの形（肩の張ったつぼ）。外側 → 口 → 内側
    const prof = new T.CatmullRomCurve3([[.205, 0], [.212, .03], [.225, .10], [.285, .28], [.375, .52], [.425, .72], [.405, .88], [.30, .995], [.185, 1.055], [.158, 1.10], [.172, 1.155], [.196, 1.185]].map(([a, b]) => new T.Vector3(a, b, 0)), false, 'centripetal').getPoints(92).map(p => new T.Vector2(p.x, p.y)); prof.unshift(new T.Vector2(0, 0)); prof.push(new T.Vector2(.190, 1.198), new T.Vector2(.176, 1.196), new T.Vector2(.155, 1.165), new T.Vector2(.138, 1.10), new T.Vector2(.15, 1.05), new T.Vector2(.25, .97));
    const geo = new T.LatheGeometry(prof, 88), ND = 13, SP = nar ? .78 : 1.40, board = new T.CylinderGeometry(nar ? .50 : .56, nar ? .50 : .56, .07, 72), bm = S.mat('#b9a98f', .95, 0), lights = scene.children.filter(o => o.isLight).map(l => [l, l.intensity]); bm.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;'); s.fragmentShader = 'varying vec3 vO;\n' + NOISE + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= (.80 + .28 * n3(vO * 7.) + .16 * n3(vO * 60.)) * (1. - .35 * smoothstep(.72, .86, n3(vO * vec3(30., 9., 30.)))); { float r = length(vO.xz); diffuseColor.rgb *= mix(.45, 1., smoothstep(.17, .30, r)); { float ring = smoothstep(.07, .0, abs(r - .37)) * smoothstep(.50, .62, n3(vO * 6. + 2.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.20, .11, .05), ring * .55); } }'); };
    const FN = NOISE + `uniform vec4 uD[${ND}]; uniform float uM, uHot, uSd; varying vec3 vO, vNo; float smx(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return max(a, b) + h * h * k * .25; }
      float field(vec2 q){ float yb = .80 + .030 * sin(q.x * 5. + uSd) + .018 * sin(q.x * 12.5 + uSd * 2.) + (1. - uM) * .012 * (n2(q * 42.) - .5); float a = q.y - yb; for (int i = 0; i < ${ND}; i++){ vec4 d = uD[i]; float x = q.x - d.x; x -= 2.5133 * floor(x / 2.5133 + .5); float top = .84, len = max(top - d.y, 1e-3), k = clamp((top - q.y) / len, 0., 1.); x -= .018 * sin(q.y * 9. + d.w * 6.) * k; float r = d.z * mix(1.05, .74, smoothstep(0., .55, k)); r *= .84 + .32 * n2(vec2(q.y * 8. + d.w * 9., d.w * 31.)); r = mix(r, d.z * 1.24, smoothstep(.09, .0, abs(q.y - d.y)) * step(.02, len)); vec2 v = vec2(x, q.y - clamp(q.y, d.y, top)); a = smx(a, r - length(v), .055); } return a; }
      float thick(vec2 q){ float d = field(q), t = clamp(d / mix(.012, .052, uM), 0., 1.); float h = sqrt(max(0., 1. - (1. - t) * (1. - t))); return h * mix(.010, .024, uM); }
      float pool(vec2 q){ float d = field(q), s = smoothstep(1.06, .30, q.y), t = clamp(d / mix(.085, .030, smoothstep(.92, .62, q.y)), 0., 1.); float w = n2(vec2(q.x * 7. + uSd, q.y * 2.2)) * .6 + n2(vec2(q.x * 19., q.y * 3. + uSd)) * .4; return t * (.24 + .86 * s + .62 * (w - .5)); }
      vec2 flat2(vec3 p){ return vec2(atan(p.z, p.x) * .40, p.y); }\n`;
    const glow = new T.PointLight(0xff6a1c, 0, 5, 1.5); glow.position.set(0, .42, 0); scene.add(glow); const pots = []; const mk = () => { const U = { uD:{ value:Array.from({ length:ND }, () => new T.Vector4()) }, uM:{ value:0 }, uHot:{ value:0 }, uSd:{ value:0 } }, m = new T.MeshPhysicalMaterial({ color:'#ffffff', roughness:.9, clearcoat:0, clearcoatRoughness:.06, side:T.DoubleSide });
      m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = FN + s.vertexShader.replace('#include <begin_vertex>', 'vO = position; vNo = normal; vec3 transformed = position; if (position.y > .02 && normal.y > -.9) transformed += normal * thick(flat2(position)) * step(.1562, length(position.xz));');
        s.fragmentShader = FN + 'uniform mat3 normalMatrix;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec2 q = flat2(vO); float th = thick(q), tk = th / .024, inn = step(length(vO.xz), .1562) * step(1.02, vO.y); tk = max(tk, inn); vec3 vo = normalize(vViewPosition) * normalMatrix, tw = normalize(vec3(-vO.z, 0., vO.x)); vec2 qd = q - vec2(dot(vo, tw), vo.y) * .030 * uM; float st = n2(vec2(qd.x * 46., qd.y * 5. + uSd)) * .6 + n2(vec2(qd.x * 110., qd.y * 9.)) * .4, cl = n2(qd * 30. + uSd) * .55 + n2(qd * 78.) * .45, pl = pool(q);
          float lip = smoothstep(1.160, 1.192, vO.y); vec3 clayD = vec3(.20, .098, .052) * (.82 + .36 * n3(vO * 70.)), clayW = mix(vec3(.016, .0085, .005), vec3(.115, .034, .010), smoothstep(.52, .85, n3(vO * vec3(16., 9., 16.) + uSd) * .7 + st * .3)); vec3 body = mix(clayD, clayW, uM); float fy = vO.y + .030 * n2(vec2(q.x * 6., uSd)) + .006 * n3(vO * 30.), foot = smoothstep(.112, .106, fy); body *= 1. + 1.6 * uM * smoothstep(.030, .0, abs(fy - .125)); body = mix(body, vec3(.36, .20, .115) * (.8 + .4 * n3(vO * 90.)), foot);
          vec3 dry = vec3(.70, .53, .42) * (.90 + .20 * n3(vO * 48.)), thin = vec3(.200, .062, .014), mid = vec3(.085, .150, .215), pale = vec3(.36, .47, .50), fat = vec3(.74, .73, .63); float k = pl + .46 * (st - .5) * (1. - .5 * pl) + .20 * (cl - .5) - smoothstep(1.115, 1.175, vO.y) * .55; vec3 wet = mix(thin, mid, smoothstep(.06, .34, k)); wet = mix(wet, pale, smoothstep(.28, .60, k)); wet = mix(wet, fat, smoothstep(.56, .98, k)); wet *= .86 + .26 * cl; wet = mix(wet, vec3(.30, .11, .03), .75 * smoothstep(.34, .06, tk)); float cover = smoothstep(.02, .16, tk); vec3 glz = mix(dry, wet, uM); diffuseColor.rgb = mix(body, glz, cover * (1. - foot));`)
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.95, mix(.16, .10, cover), uM); roughnessFactor = mix(roughnessFactor, .92, foot); roughnessFactor += .05 * (n3(vO * 120.) - .5);')
          .replace('#include <normal_fragment_maps>', `{ float e = .0035; vec2 g = vec2(thick(q + vec2(e, 0.)) - thick(q - vec2(e, 0.)), thick(q + vec2(0., e)) - thick(q - vec2(0., e))) / (2. * e); float gr = (1. - uM) * .5; g += gr * (vec2(n2(q * 300.), n2(q * 300. + 50.)) - .5); g += uM * (1. - uM) * 2.6 * (vec2(n2(q * 70.), n2(q * 70. + 31.)) - .5); g += uM * .035 * (vec2(n2(q * 16. + 3.), n2(q * 16. + 60.)) - .5); vec3 N0 = normalize(vNo), tx = normalize(vec3(-vO.z, 0., vO.x)), ty = normalize(cross(tx, N0)); if (ty.y < 0.) ty = -ty; vec3 nn = normalize(N0 - (tx * g.x + ty * g.y) * (1. - inn)); normal = normalize(normalMatrix * nn) * (dot(normal, normalize(normalMatrix * N0)) < 0. ? -1. : 1.); { vec3 V = normalize(vViewPosition); float nv = dot(normal, V); if (nv < .12) normal = normalize(normal + V * (.12 - nv)); } }`)
          .replace('#include <emissivemap_fragment>', 'float he = uHot * (.75 + .5 * smoothstep(1.1, .1, vO.y)); { float fc = pow(clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), .5), hh = clamp(he * 1.7, 0., 1.); diffuseColor.rgb *= 1. - .93 * hh; float up = smoothstep(.0, .9, vO.y); totalEmissiveRadiance += mix(vec3(.86, .115, .008) * (.62 + .55 * up), vec3(1.55, .50, .075) * (.62 + .42 * smoothstep(.0, .8, pl)), cover) * hh * (.34 + .66 * fc) * (.86 + .22 * st); }')
          .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>'); };
      const mesh = S.add(geo, m), b = S.add(board, bm); b.receiveShadow = true; return { mesh, b, U, m, id:null }; };
    for (let i = 0; i < 4; i++) pots.push(mk());
    // うつわごとに、すじの場所・太さ・流れる長さを決める
    const plan = (id) => { const R = rng(91 + id * 13), D = []; for (let i = 0; i < ND; i++){ const r = .026 + .026 * R(); D.push({ x:(i + .5 + (R() - .5) * .62) / ND * 2.5133, y:.15 + .46 * Math.pow(R(), .8), r, s:R(), d:R() * 1.1, k:.7 + R() * .7 }); } return D; };
    const E0 = scene.environmentIntensity, LOOP = 9.4, MV = 7.7; let u = 0, n = 0, melt = 0, flow = 0, mv = 0, hot = 0;
    const set = (p, id, age) => { if (p.id !== id){ p.id = id; p.D = plan(((id % 7) + 7) % 7); p.U.uSd.value = (((id % 7) + 7) % 7) * 1.7; } // age：まん中に来てからの秒（先は負）
      const m = sm(.9, 2.3, age), h = sm(.5, 1.7, age) * (1 - sm(4.6, 7.2, age)); p.U.uM.value = m; p.U.uHot.value = h * .62; p.m.clearcoat = m * (1 - .8 * Math.min(1, h * 1.2)); p.D.forEach((d, i) => { const t = Math.max(0, age - 1.7 - d.d), e = 1 - Math.exp(-t * d.k * .85), len = (.84 - d.y) * (1 - Math.pow(1 - e, 1.6)); p.U.uD.value[i].set(d.x, .84 - .02 - len, d.r * (.7 + .3 * sm(0, .15, len)), d.s); }); return m; };
    S.sim = (dt) => { u += dt; if (u >= LOOP){ u -= LOOP; n++; } mv = ease.inOutCubic(inv(MV, LOOP, u)); };
    S.frame = (dt, t) => { pots.forEach((p, i) => { const k = i - 1, id = n + k, s = k - mv, x = s * SP, z = -(nar ? 1.50 : .34) * (Math.sqrt(s * s + .12) - .346); p.mesh.position.set(x, 0, z); p.b.position.set(x, -.035, z); p.mesh.rotation.y = id * 1.3 + .10 * (u + (0 - k) * LOOP); set(p, id, k < 0 ? 99 : k > 0 ? -1 : u); }); const c = pots[1]; hot = c.U.uHot.value; glow.intensity = 9 * hot * hot; { const k = 1 - .58 * hot; lights.forEach(([l, i]) => { l.intensity = i * k; }); scene.environmentIntensity = E0 * k; } let v = 0; c.D.forEach((d) => { const tt = u - 1.7 - d.d; if (tt > 0) v = Math.max(v, Math.exp(-tt * d.k * .85)); }); say(mv > .02 ? 'となりは、まだ焼く前のうつわ' : c.U.uM.value < .08 ? 'はじめ、うわぐすりは白い粉' : c.U.uM.value < .9 ? '熱でとけて、つやが出る' : v > .10 ? '厚い所から、すじになって流れる' : hot > .12 ? '流れが、ゆっくり止まる' : '冷えると、しずくの形のまま固まる'); };
  }, { cam:[0, 1.12, 5.6], target:[0, .575, 0], fov:20.5, still:7.4, sun:2.2, sunColor:0xfff2dc, sunAt:[-3.6, 5.0, 4.2], shadow:3.2, env:.8, orbit:false, cls:'mx-d-material-glaze', bg:'#d39a2c', label:'丸い棚板に並んだ黒茶のつぼ。白いうわぐすりが熱で溶け、すじになって流れ、しずくの形で止まる' }),
  recipe:[['すじの形', '1つのつぼに13本。太さ .026〜.052、長さはばらばら。となりどうしが溶け合うように、角を丸めてつなぐ（丸みの幅 .055）'], ['厚み', 'ふちからの深さで決める。いちばん厚い所で .024。ふちは円の形に丸く盛り上げる'], ['流れ方', '1.7〜2.8秒に1本ずつ動きだす。はじめ速く、だんだんゆっくり（残りの長さが、1秒でおよそ半分になる）'], ['手ざわり', 'ざらつきを .95（粉）から .10（溶けたガラス）へ、0.9〜2.3秒で変える。上に透明なつやの層を足す'], ['色', '厚さで変える。うすい口のふちは茶、そこから青、淡い青、いちばん厚いしずくは乳白。土は #7c5a40 から、溶けて黒茶へ'], ['濁り', 'つやの面より少し奥（.030）に、すじとまだらの絵を置く。見る向きで少しずれるので、ガラスの中に見える'], ['熱', '0.5〜1.7秒で赤く光り、4.6〜7.2秒で冷める。光っている間は、まわりの光を約4割に落とし、つぼの光が棚板ととなりを照らす'], ['1周', '9.4秒。7.7秒から、つぼの列を1つ分（1.40）左へ送る']],
  reduce:'流れたしずくが固まったつぼと、焼く前のつぼが並んだ1枚で止めます。',
  prompt:`three.js で、つぼにかけたうわぐすりが、熱で溶けて流れ、しずくの形で固まる場面を作ってください。
・構図：からし色（#d39a2c）の、床と壁がつながった背景。それぞれ丸い棚板にのせた、高さ1.2の肩の張ったつぼを1.40の間かくで並べる。両どなりは少し奥へ下げる。正面、少し上から見て、画角20.5度。左は焼けたつぼ、まん中が主役、右は焼く前のつぼ。
・つぼの形：足もと半径0.21、肩0.43、首0.16、口0.20。断面の線を回して作る。
・光：左の前に、窓くらいのやわらかい灯り。右に細く強い灯り。つやのある所に、この2つがはっきり映るようにする。影は右の奥へ1つ。
・うわぐすりの形：つぼの表面を広げた平面で考える。肩より上は全部おおい、そこから13本のすじを下へのばす。すじは途中が細く、先が丸いしずく。となりとは、なめらかにつながる。厚さは最大0.024で、ふちを丸く盛り上げ、面の向きもその形に合わせて変える。
・素材の変化：焼く前は、土が赤茶でざらざら、うわぐすりは白っぽい粉（ざらつき0.95）。溶けると、土は黒茶のつや、うわぐすりは厚さで色が変わり、うすい所から茶→青→淡い青→乳白になる（ざらつき0.10、透明なつやの層を重ねる）。口のふちはうすくなって茶色が出る。足もとは土のまま残す。つやの面の少し奥に、すじとまだらの濁りを置き、白い砂糖がけに見せない。
・動き（1周9.4秒）：0.5秒からまん中のつぼがだいだい色に光りはじめ、まわりは暗くなり、つぼの光が両どなりを照らす。0.9〜2.3秒で粉が溶けてつやが出る。1.7秒から、すじが1本ずつ時間をずらして流れだす。はじめ速く、だんだんゆっくりになり、足もとの手前で止まる。4.6〜7.2秒で冷めて、色がはっきりする。7.7秒からつぼの列を左へ1つ分送り、次のつぼをまん中へ。
・スマホでは、となりのつぼを大きく奥へ下げ、少し上から見て、3つとも画面に入れる。動きを減らす設定では、固まったつぼと焼く前のつぼが並んだ1枚で止める。`,
  code:`// うわぐすりの厚さ：ふちからどれだけ内側か、で決める
float field(vec2 q){                       // q：つぼの表面を広げた平面（横、高さ）
  float a = q.y - edge(q.x);               // 肩より上は、全部おおう
  for (int i = 0; i < 13; i++){            // すじ：上から、先の高さ drip[i].y まで
    vec4 d = drip[i];
    float dist = length(vec2(q.x - d.x, q.y - clamp(q.y, d.y, top)));
    a = smoothMax(a, d.z - dist, .055);    // となりと、なめらかにつなぐ
  }
  return a;
}
float t = clamp(field(q) / .052, 0., 1.);
float thick = .024 * sqrt(1. - (1. - t) * (1. - t));   // ふちを丸く盛り上げる

// すじの先：はじめ速く、だんだんゆっくり（JavaScript）
drip.y = top - length * (1 - Math.exp(-1.36 * time * speed));` });
/* ---------- 厚い絵の具（ペインティングナイフ） ---------- 画面の布＝xy 平面。色と厚みを、ナイフの刃の幅だけ1列ずつ置いていく */
items.push({ name:'厚い絵の具：ナイフが、色のすじを引きのばす', en:'Palette Knife Impasto', h:460, wide:true, tags:['シェーダー', '絵の具', '厚み', 'なめらか'],
  desc:'麻の布の上を、木の柄の付いた金属のナイフが、しなりながらすべります。のせた色は刃の幅で引きのばされ、<b>すじと、ふちの盛り上がりがそのまま残ります</b>。ぬれた絵の具どうしが重なると、下の色を少しひろって、にごっていきます。1本の線の中で、たっぷり→かすれ、と変わるのも見どころです。作り手の手つきを感じさせたい画面、絵や音楽の紹介、にぎやかな見出しの下じきに向いています。',
  init:(el) => { const texs = []; const off = MX.shade(el, `uniform sampler2D uC, uHt; uniform vec3 uKa, uKe, uKb, uKn;` + NOISE + TONE + SOFTBOX + `
    const float GW = 6.8, GH = 2.6, HM = .115; const vec3 L = normalize(vec3(-.78, .44, .40)); vec2 tu(vec2 p){ return vec2((p.x + uPan) / GW, p.y / GH + .5); }
    float weave(vec2 p){ p.x += uPan; vec2 a = p * 40. * 3.14159; a += .5 * (vec2(n2(p * vec2(3., 30.)), n2(p * vec2(30., 3.))) - .5); float s = smoothstep(-.35, .35, sin(a.x) * sin(a.y)); return mix(abs(sin(a.x)) * .8 + .2 * abs(cos(a.y)), abs(sin(a.y)) * .8 + .2 * abs(cos(a.x)), s) * .0030 * (.8 + .4 * n2(p * 9.)); }
    float paint(vec2 p){ return texture2D(uHt, tu(p)).r; } float H(vec2 p){ float h = paint(p); return h + weave(p) * smoothstep(.016, .0, h); }
    vec3 room(vec3 p, vec3 d, float bl){ vec3 c = mix(vec3(.20, .19, .18), vec3(.42, .42, .42), smoothstep(-.6, .9, d.y)); c += vec3(1., .97, .92) * 13. * softbox(p, d, vec3(-4.2, 2.5, 2.6), normalize(vec3(.78, -.44, -.40)), normalize(vec3(.44, .78, 0.)), vec2(1.3, 1.6), bl); c += vec3(.85, .92, 1.) * 2.2 * softbox(p, d, vec3(3.6, 1.6, 3.), normalize(vec3(-3.6, -1.6, -3.)), normalize(vec3(-3., 0., 3.6)), vec2(.35, 2.2), bl); return c; }
    // ナイフ：刃先の線 uKa（まん中）・uKe（刃の向き）・uKb（柄のほう）・uKn（下向き）。uBd＝しなり
    float seg(vec3 p, vec3 a, vec3 b){ vec3 e = b - a; return length(p - a - e * clamp(dot(p - a, e) / dot(e, e), 0., 1.)); }
    vec3 loc(vec3 q){ vec3 r = q - uKa; return vec3(dot(r, uKe), dot(r, uKb), -dot(r, uKn)); }
    float bow(float y){ return uBd * (y * y - .62 * y) + (y - .5) * (y - .5) * step(.5, y) * .5; }
    float halfW(float y){ float s = clamp(y / .56, 0., 1.); return mix(uKw, .042, s * s * (3. - 2. * s) * .55 + .45 * s); }
    // x＝遠さ、y＝何でできているか（0 刃、1 首と口金、2 柄、3 刃についた絵の具）
    vec2 knife(vec3 k){ float yy = clamp(k.y, 0., .6), z = k.z - bow(yy), th = mix(.0035, .011, smoothstep(0., .5, yy)); vec2 w = vec2(max(abs(k.x) - halfW(yy), max(-k.y, k.y - .58)), abs(z) - th); float d = (min(max(w.x * .8, w.y), 0.) + length(max(w * vec2(.8, 1.), 0.))) * .8; vec2 r = vec2(d, 0.);
      vec3 a = vec3(0., .56, bow(.56)), b = vec3(0., .70, a.z + .13), c = vec3(0., .90, a.z + .15); d = min(seg(k, a, b), seg(k, b, c)) - .021; float h = k.y - .88; vec2 cy = vec2(k.x, k.z - a.z - .15 - .04 * h); d = min(d, max(length(cy) - .040, abs(h - .045) - .055)); if (d < r.x) r = vec2(d, 1.);
      float hh = clamp((h - .09) / .95, 0., 1.), rd = .044 + .026 * sin(hh * 2.7 + .25) * smoothstep(0., .12, hh); d = max(length(cy * vec2(.88, 1.)) - rd * sqrt(clamp((1. - hh) * 9., 0., 1.)), .09 - h) * .85; d = max(d, h - 1.04); if (d < r.x) r = vec2(d, 2.);
      if (abs(k.x) < uKw + .02 && k.y < .12){ float b1 = n2(vec2(k.x * 13. + 5., uSd)), bl = .001 + .026 * b1 * b1 + .009 * n2(vec2(k.x * 60., uSd + 3.)); d = (length(vec2((k.y - .010) * .7, z - .001)) - bl * uKp * smoothstep(uKw + .012, uKw - .03, abs(k.x))) * .7; if (d < r.x) r = vec2(d, 3.); } return r; }
    // 線が、ナイフの近くを通るか（通らない点は、計算をとばす）
    bool nearK(vec3 ro, vec3 rd, float m){ vec3 a = uKa, e = uKb * 1.95 - uKn * .16, w = ro - a; float b = dot(rd, e), ee = dot(e, e), D = dot(rd, w), E = dot(e, w), s = clamp((E - b * D) / max(ee - b * b, 1e-4), 0., 1.); vec3 c = a + e * s; float t = max(dot(c - ro, rd), 0.); return length(ro + rd * t - c) < mix(uKw + .05, .13, smoothstep(0., .34, s)) + m; }
    float shadeK(vec3 p){ if (!nearK(p, L, .20)) return 1.; float t = .012, s = 1.; for (int i = 0; i < 20; i++){ float d = knife(loc(p + L * t)).x; s = min(s, .5 + .5 * d / (.012 + .13 * t)); if (s < 0. || t > 3.) break; t += clamp(d, .018, .30); } s = max(s, 0.); return s * s * (3. - 2. * s); }
    // 鉄に映る部屋：暗い壁、桟のある窓、右の細い灯り、手前の布
    vec3 steel(vec3 p, vec3 d){ vec3 c = mix(vec3(.055, .058, .066), vec3(.20, .21, .23), smoothstep(.1, 1., d.z)); vec3 n = normalize(vec3(.70, -.62, -.36)), u = normalize(vec3(.62, .70, 0.)); float w = softbox(p, d, vec3(-3.4, 3.0, 2.6), n, u, vec2(.62, 1.5), .10) + softbox(p, d, vec3(-2.4, 4.13, 2.6), n, u, vec2(.62, 1.5), .10); c += vec3(1., .98, .94) * 3.0 * w; c += vec3(.80, .88, 1.) * .9 * softbox(p, d, vec3(3.2, -.5, 2.2), normalize(vec3(-3., .4, -1.6)), normalize(vec3(-.4, -3., 0.)), vec2(.30, 2.4), .15); return c; }
    vec3 shadeKnife(vec3 q, vec3 d, float id){ vec3 k = loc(q), n; { vec2 e = vec2(1., -1.) * .0012; n = e.xyy * knife(k + e.xyy).x + e.yyx * knife(k + e.yyx).x + e.yxy * knife(k + e.yxy).x + e.xxx * knife(k + e.xxx).x; n = normalize(n); n = normalize(uKe * n.x + uKb * n.y - uKn * n.z); }
      vec3 pc = texture2D(uC, tu(uKa.xy + uKe.xy * k.x - uKb.xy * .03)).rgb; pc *= pc; float nl = max(dot(n, L), 0.), up = .5 + .5 * n.z;
      if (id > 2.5){ vec3 r = reflect(d, n); return pc * (1.9 * nl + .36 * up) + min(room(q, r, .5), 5.) * .05; }
      if (id > 1.5){ float g = n2(vec2(k.x * 46. + k.z * 30., k.y * 2.6)), g2 = n2(vec2(k.x * 190. + k.z * 120., k.y * 9.)); vec3 al = mix(vec3(.30, .105, .038), vec3(.50, .215, .085), g) * (.82 + .30 * g2); vec3 r = reflect(d, n); return al * (1.8 * nl + vec3(.30, .32, .36) * up) + min(room(q, r, .25), 6.) * (.045 + .30 * pow(1. - max(dot(-d, n), 0.), 5.)); }
      float gr = n2(vec2(k.x * 420., k.y * 5.)) - .5; if (id < .5) n = normalize(n + uKe * gr * .035 + uKb * (n2(vec2(k.x * 9., k.y * 7.)) - .5) * .05); vec3 r = reflect(d, n), c; if (r.z < 0.){ vec3 g = q + r * (max(q.z, .02) / max(-r.z, .05)); vec3 a = texture2D(uC, tu(g.xy)).rgb; c = mix(vec3(.40, .335, .25), a * a, smoothstep(.002, .01, paint(g.xy))) * .85; c = mix(c, steel(q, vec3(r.xy, 0.)), smoothstep(-.25, .0, r.z)); } else c = steel(q, r);
      c *= vec3(.80, .82, .85) * (1. + gr * .16); if (id < .5){ float sm1 = smoothstep(.17, .03, k.y + .13 * n2(vec2(k.x * 26., uSd)) - .02 - .05 * n2(vec2(k.x * 90., k.y * 4.))) * uKp; c = mix(c, pc * (1.7 * nl + .34) + min(room(q, r, .5), 5.) * .035, sm1 * .95); } return c; }
    vec3 shadeP(vec3 p, vec3 v){ vec2 q = p.xy; float e = .0052, h = paint(q); vec3 n = normalize(vec3(H(q - vec2(e, 0.)) - H(q + vec2(e, 0.)), H(q - vec2(0., e)) - H(q + vec2(0., e)), 2. * e)); vec4 cc = texture2D(uC, tu(q)); vec3 lin = vec3(.40, .335, .25) * (.90 + .14 * n2((q + vec2(uPan, 0.)) * vec2(9., 130.)) + .10 * n2((q + vec2(uPan, 0.)) * vec2(130., 9.))); float cov = smoothstep(.0015, .0075, h + .0022 * (weave(q) / .0034 - .4)); vec3 base = mix(lin, cc.rgb * cc.rgb, cov);
      float nl = dot(n, L), sh = 1.; float jt = h2(gl_FragCoord.xy) * .35; for (int i = 0; i < 10; i++){ float s = (float(i) + .5 + jt) * .019; float z = p.z + s * L.z / length(L.xy) + .002; sh = min(sh, 1. - smoothstep(.0, .020, paint(q + normalize(L.xy) * s) - z)); }
      sh *= mix(.06, 1., shadeK(p));
      float ao = 0.; for (int i = 0; i < 6; i++){ float a = float(i) * 1.047; ao += max(0., paint(q + vec2(cos(a), sin(a)) * .035) - p.z) ; } ao = exp(-ao * 9.); { vec3 r = p - uKa; float kx = abs(dot(r, uKe)), ky = dot(r, normalize(vec3(uKb.xy, 0.) + 1e-4)); float g = max(uKa.z, 0.); ao *= 1. - .62 * exp(-g * 9.) * smoothstep(uKw + .10, uKw - .05, kx) * smoothstep(.42, .0, abs(ky - .10)); }
      vec3 c = base * (vec3(1.45, 1.38, 1.26) * max(nl, 0.) * 1.45 * sh + vec3(.34, .37, .42) * ao * (.75 + .25 * n.y));
      float g = .0125; vec3 ns = normalize(n * .35 + normalize(vec3(paint(q - vec2(g, 0.)) - paint(q + vec2(g, 0.)), paint(q - vec2(0., g)) - paint(q + vec2(0., g)), 2. * g)) * .65); vec3 r = reflect(-v, ns); float F = .05 + .5 * pow(1. - max(dot(n, v), 0.), 5.); vec3 sp = min(room(p, r, .80), vec3(6.5)); sp = mix(sp, vec3(.3), 0.); float gl = cov * smoothstep(.001, .012, h); c += sp * F * gl * 1.35 * mix(.35, 1., sh) * ao; c += vec3(1., .96, .9) * pow(max(dot(normalize(L + v), n), 0.), 190.) * 1.5 * sh * gl; return c; }
    void mainImage(out vec4 o, in vec2 px){ vec2 u = (px - .5 * uRes) / uRes.y; float N = uNar; vec3 ro = mix(vec3(.50, -1.55, 3.05), vec3(.25, -1.5, 3.9), N), ta = mix(vec3(.02, -.02, 0.), vec3(0., .12, 0.), N), w = normalize(ta - ro), U = normalize(cross(w, vec3(0., 1., 0.))), V = cross(U, w); vec3 d = normalize(w * mix(2.18, 2.45, N) + U * u.x + V * u.y), col;
      float t0 = (HM - ro.z) / d.z, t1 = -ro.z / d.z, dt = (t1 - t0) / 20., t = t0, lt = t0; vec3 p = ro + d * t; for (int i = 0; i < 22; i++){ p = ro + d * t; if (p.z < paint(p.xy)){ float a = lt, b = t; for (int k = 0; k < 5; k++){ float m = (a + b) * .5; p = ro + d * m; if (p.z < paint(p.xy)) b = m; else a = m; } t = b; break; } lt = t; t += dt; } p = ro + d * t;
      col = shadeP(p, -d);
      if (nearK(ro, d, .02)){ float tk = max(dot(uKa - ro, d) - 2.4, .3); vec3 bs = vec3(1., 0., 0.); vec2 h; float px1 = 1. / (mix(2.18, 2.45, N) * uRes.y); for (int i = 0; i < 48; i++){ h = knife(loc(ro + d * tk)); if (tk > t + .01) break; if (h.x / tk < bs.x) bs = vec3(h.x / tk, tk, h.y); if (h.x < .0008) break; tk += h.x; } float cv = 1. - smoothstep(.35, 1.5, bs.x / px1); if (cv > 0. && bs.y < t + .006) col = mix(col, shadeKnife(ro + d * bs.y, d, bs.z), cv); }
      col *= 1. - .16 * dot(u, u); o = vec4(tone(col * .92), 1.); }`,
    { cls:'mx-d-material-paint', bg:'#b9a88e', still:6.1, label:'麻の画布の上を金属のナイフがすべり、紺・朱・白の厚い絵の具が、筋と盛り上がったふちを残してのびていく', uniforms:{ uPan:0, uNar:0, uKw:.3, uKp:1, uBd:.4, uSd:0 },
      setup:(S) => { const { T, U } = S, say = caption(S, '#0e0a07'), nar = S.box.clientWidth < 600; U.uNar.value = nar ? 1 : 0; const GW = 6.8, GH = 2.6, NX = 1292, NY = 494, PX = NX / GW; ['uKa', 'uKe', 'uKb', 'uKn'].forEach(k => { U[k] = { value:new T.Vector3(0, 0, 9) }; });
        const C = new Uint8Array(NX * NY * 4), Hh = new Uint16Array(NX * NY), hF = new Float32Array(NX * NY), th = T.DataUtils.toHalfFloat, ct = new T.DataTexture(C, NX, NY), ht = new T.DataTexture(Hh, NX, NY, T.RedFormat, T.HalfFloatType); for (const x of [ct, ht]){ x.wrapS = T.RepeatWrapping; x.minFilter = x.magFilter = T.LinearFilter; x.unpackAlignment = 2; x.needsUpdate = true; texs.push(x); } U.uC = { value:ct }; U.uHt = { value:ht }; let dirty = false;
        const clear = (x0, x1) => { const a = Math.floor(x0 * PX), b = Math.ceil(x1 * PX); for (let i = a; i < b; i++){ const k = mod(i, NX); for (let j = 0; j < NY; j++){ const o = j * NX + k; hF[o] = 0; Hh[o] = 0; C[o * 4] = C[o * 4 + 1] = C[o * 4 + 2] = 225; } } dirty = true; };
        // 色は、平方根をとった明るさで持つ（シェーダーで2乗する）
        const hex = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b].map(v => Math.sqrt(v) * 255); }, INK = hex('#12253f'), RED = hex('#e0401c'), WHT = hex('#f6efe0'), PNK = hex('#f0a48c'), OCH = hex('#e6a531');
        const NC = 150, col = new Float32Array(NC * 3), gap = new Float32Array(NC), amt = new Float32Array(NC); let sid = 0, run = 0, mixing = false, pdx = 1, pdy = 0;
        // 刃の上に、色を帯に分けてのせる
        const load = (bands, g, seed) => { sid = seed; run = 0; for (let c = 0; c < NC; c++){ const v = c / (NC - 1), x = v + .045 * noise(v * 9, seed, 1) + .030 * noise(v * 34, seed, 2); let k = 0; while (k < bands.length - 1 && x > bands[k][0]) k++; const b = bands[k][1], n = 1 + .10 * noise(v * 50, seed, 5); for (let q = 0; q < 3; q++) col[c * 3 + q] = Math.min(255, b[q] * n); gap[c] = g * (.62 + .42 * noise(v * 16, seed, 3) + .26 * noise(v * 46, seed, 4)); amt[c] = 1; } };
        // 刃の線から見た場所（すすむ向き s、刃にそう向き a）で、通った点を1つずつ塗る
        const sweep = (x, y, dx, dy, s0, s1, R, f) => { const ex = -dy, ey = dx, xs = [], ys = []; for (const s of [s0, s1]) for (const a of [-R, R]){ xs.push(x + dx * s + ex * a); ys.push(y + dy * s + ey * a); } const i0 = Math.floor(Math.min(...xs) * PX), i1 = Math.ceil(Math.max(...xs) * PX), j0 = Math.max(0, Math.floor((Math.min(...ys) / GH + .5) * NY)), j1 = Math.min(NY - 1, Math.ceil((Math.max(...ys) / GH + .5) * NY)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++){ const rx = (i + .5) / PX - x, ry = ((j + .5) / NY - .5) * GH - y, s = rx * dx + ry * dy, a = rx * ex + ry * ey; if (s < s0 || s > s1 || a < -R || a > R) continue; f(j * NX + mod(i, NX), s, a); } dirty = true; };
        const lay = (o, h, v) => { const c = clamp(v) * (NC - 1), a = Math.min(NC - 2, Math.floor(c)), f = c - a, k = a * 3, q = o * 4; hF[o] = h; Hh[o] = th(h); for (let z = 0; z < 3; z++) C[q + z] = lerp(col[k + z], col[k + 3 + z], f); };
        const at1 = (A, v) => { const c = clamp(v) * (NC - 1), a = Math.min(NC - 2, Math.floor(c)); return lerp(A[a], A[a + 1], c - a); };
        // 刃を1歩すすめる：前にある絵の具をひろい、すきまの高さまでならして置く。あふれた分は両ふちに盛る
        const stepK = (x, y, dx, dy, W, press, len) => { let mx = 0; for (let c = 0; c < NC; c++){ const a = (c / (NC - 1) - .5) * W, i = mod(Math.floor((x - dy * a + dx * (len + 3 / PX)) * PX), NX), j = Math.floor(((y + dx * a + dy * (len + 3 / PX)) / GH + .5) * NY); if (j < 0 || j >= NY) continue; const o = j * NX + i, old = hF[o]; if (old > .004){ mx++; const m = 1 - Math.exp(-len * 1.9 * Math.min(1, old / .02)); for (let z = 0; z < 3; z++) col[c * 3 + z] += (C[o * 4 + z] - col[c * 3 + z]) * m; amt[c] = Math.min(1, amt[c] + old * len * 22); } else amt[c] = Math.max(0, amt[c] - len * .34); }
          mixing = mx > NC * .2; const r0 = run, B = W / 2, e0 = -.7 / PX, tn = run ? Math.atan2(pdx * dy - pdy * dx, pdx * dx + pdy * dy) : 0; pdx = dx; pdy = dy; run += len; sweep(x, y, dx, dy, e0 - Math.min(.2, Math.abs(tn) * (B + .045)), len + .5 / PX, B + .045, (o, s, a) => { if (s < e0 - Math.max(0, -a * tn) * 1.1) return; const r = r0 + Math.max(s, 0), old = hF[o], aa = Math.abs(a), v = a / W + .5; const ragged = .020 + .020 * noise(v * 13, sid, 6); if (r < ragged) return;
            const m = .5 + .5 * noise(r * 4.2, a > 0 ? 3 : 1, sid + 9), m2 = .5 + .5 * noise(r * 13, a > 0 ? 5 : 2, sid + 9), wd = .008 + .010 * m, eg = (.014 + .050 * m * (.55 + .45 * m2)) * press * Math.exp(-(((aa - B - .004 * m) / wd) ** 2)); if (aa > B){ if (eg > Math.max(old, .003)) lay(o, eg, v); return; }
            const vv = v + .010 * noise(r * 3.1, v * 7, sid) + .004 * noise(r * 9, v * 22, sid), dry = sm(.42, .02, at1(amt, vv) + .24 * noise(r * 7, v * 26, sid + 3)); if (dry > .80 && old < .004) return; const ch = 1 + .16 * noise(r * 4.5, v * 2, sid + 8) + .10 * noise(r * 17, v * 3, sid + 7); let h = at1(gap, vv) * ch * press * (1 - .9 * dry); h += .020 * Math.exp(-(((r - ragged) / .018) ** 2)); h = Math.max(h, eg, .003); if (aa > B - .03 && old > h) h = lerp(h, old, sm(B - .03, B - .012, aa)); lay(o, h, vv); }); };
        // 離すとき：刃の線にそって、絵の具がめくれて立つ
        const lip = (x, y, dx, dy, W, sd) => sweep(x, y, dx, dy, -.05, .05, W / 2, (o, s, a) => { const v = a / W + .5, m = .5 + .5 * noise(v * 7, sd, 12), c = .012 * noise(v * 9, sd, 14), h = (.018 + .070 * m * m) * Math.exp(-(((s - c) / .014) ** 2)) * sm(0, .08, Math.min(v, 1 - v)) * (.4 + .6 * at1(amt, v)); if (h > hF[o]) lay(o, h, v); });
        const M = nar ? .47 : 1, LOOP = 11.2, SPAN = nar ? GW / 5 : GW / 2, ST = [
          { a:.05, b:2.25, p:[[nar ? -1.02 : -1.34, nar ? -.50 : -.52], [-.55, -.36], [.35, .02], [1.12, .50]], W:.62, g:.030, bands:[[.10, INK], [.13, WHT], [.36, INK], [.47, RED], [.50, WHT], [.78, INK], [.84, OCH], [1, INK]] },
          { a:3.2, b:4.9, p:[[1.28, -.50], [.72, -.42], [.05, -.52], [-.62, -.36]], W:.46, g:.036, bands:[[.16, RED], [.20, WHT], [.38, RED], [.50, PNK], [.72, RED], [.76, OCH], [1, RED]] },
          { a:5.9, b:7.4, p:[[-.86, .60], [-.42, .28], [.05, .02], [.52, -.34]], W:.40, g:.046, bands:[[.40, WHT], [.44, PNK], [.70, WHT], [.76, OCH], [1, WHT]] } ].map((s, i) => { const c = new T.CatmullRomCurve3(s.p.map(([x, y]) => new T.Vector3(x * M, y * (nar ? .95 : 1), 0))); return { ...s, W:s.W * (nar ? .82 : 1), c, i, n:0, on:false }; });
        const P = new T.Vector3(), D = new T.Vector3(), K = { x:2.4, y:1.6, z:1.4, a:.5, W:.31 }, bend = new Spring(.4, 3.2, .16), bv = new T.Vector3(), UP = new T.Vector3(0, 0, 1); let u = 0, pan = 0, base = 0, cur = null, lx = 0, ly = 0, seed = 1, spd = 0;
        const pose = (s, k) => { s.c.getPointAt(clamp(k), P); s.c.getTangentAt(clamp(k), D); };
        const adv = (dt) => { const u1 = u + dt; cur = null; for (const s of ST){ if (u1 >= s.a && u < s.b){ cur = s; const k = ease.inOutSine(inv(s.a, s.b, u1)); if (!s.on){ s.on = true; load(s.bands, s.g, seed++ * 1.7); pose(s, 0); lx = P.x; ly = P.y; } pose(s, k); const dx = P.x - lx, dy = P.y - ly, l = Math.hypot(dx, dy); spd = l / dt; if (l > 0){ const n = Math.ceil(l * PX / 4), pr = .55 + .45 * sm(0, .12, k); for (let i = 1; i <= n; i++) stepK(base + lx + dx * (i - 1) / n, ly + dy * (i - 1) / n, dx / l, dy / l, s.W, pr, l / n); } lx = P.x; ly = P.y; if (u1 >= s.b){ s.on = false; lip(base + P.x, P.y, D.x, D.y, s.W, seed); } } }
          u = u1; let nx, ny, nz, na, nw; if (cur){ nx = P.x; ny = P.y; nz = 0; na = Math.atan2(D.y, D.x); nw = cur.W / 2; K.x = nx; K.y = ny; K.z = nz; K.a = na; K.W = nw; }
          else { // 次の線のはじめへ、持ち上げて運ぶ
            const nx1 = ST.find(s => s.a > u), pv = [...ST].reverse().find(s => s.b <= u); if (nx1 && pv){ const k = ease.inOutCubic(inv(pv.b + .08, nx1.a, u)); pose(pv, 1); const x0 = P.x, y0 = P.y, a0 = Math.atan2(D.y, D.x); pose(nx1, 0); let a1 = Math.atan2(D.y, D.x); while (a1 - a0 > PI) a1 -= TAU; while (a1 - a0 < -PI) a1 += TAU; K.x = lerp(x0, P.x, k); K.y = lerp(y0, P.y, k); K.z = .55 * Math.sin(PI * clamp(inv(pv.b, nx1.a, u))) + .0; K.a = lerp(a0, a1, k); K.W = lerp(pv.W, nx1.W, k) / 2; }
            else if (nx1 || u > 10){ const n0 = ST[0], k = ease.outCubic(inv(10, LOOP + n0.a, nx1 ? u + LOOP : u)); pose(n0, 0); K.x = lerp(P.x - .7, P.x, k); K.y = lerp(P.y - 1.0, P.y, k); K.z = lerp(1.7, 0, k); K.a = Math.atan2(D.y, D.x); K.W = n0.W / 2; } else { const k = ease.inOutSine(inv(pv.b, pv.b + 1.1, u)); pose(pv, 1); K.x = P.x + .9 * k; K.y = P.y - .8 * k; K.z = 2.2 * k; K.a = Math.atan2(D.y, D.x); K.W = pv.W / 2; } }
          if (u >= LOOP){ u -= LOOP; base = mod(base + SPAN, GW); clear(base + SPAN / 2 + .02, base + GW - SPAN / 2 - .02); }
          pan = base + SPAN * ease.inOutCubic(inv(8.9, LOOP - .1, u)); };
        clear(0, GW); while (u < 2.45) adv(1 / 60);
        S.sim = (dt) => { adv(dt); U.uPan.value = pan; if (dirty){ ct.needsUpdate = ht.needsUpdate = true; dirty = false; } const ca = Math.cos(K.a), sa = Math.sin(K.a), tl = .62; U.uKa.value.set(K.x, K.y, K.z + .012); U.uKe.value.set(-sa, ca, 0); bv.set(ca * Math.cos(tl), sa * Math.cos(tl), Math.sin(tl)); U.uKb.value.copy(bv); U.uKn.value.crossVectors(U.uKe.value, bv).normalize(); U.uKw.value = K.W; U.uKp.value = 1; bend.to = cur ? .62 : .08; bend.step(dt); U.uBd.value = bend.x; U.uSd.value = seed * 3.7;
          say(u > 9.25 || u < .15 ? 'となりの、まだぬっていない布へ' : u > 7.6 ? 'ふちの盛り上がりと、すじが残る' : !cur ? 'ナイフを持ち上げて、つぎの色' : !mixing ? '刃の幅だけ、色がのびる' : '下の色を、少しひろっていく'); }; } }); return () => { texs.forEach(t => t.dispose()); off(); }; },
  recipe:[['刃', '幅 .62・.46・.40 の3本。刃を150列に分け、列ごとに色・厚さ・残りの量を持つ'], ['しなり', '押している間は刃を .62 曲げ、離すと .08 へもどす。もどる時に、少しふるえる（1秒に3.2回）'], ['厚さ', '刃と布のすきま .030〜.046 を、列ごとに 0.4〜1.3倍にばらつかせる。これがすじになる'], ['ふち', '刃の両はしに、あふれた分を .014〜.064 の高さで盛る。高さはゆっくり変える'], ['ひろう', '下にぬれた絵の具があると、進んだ長さ1あたり約85％の割合で、刃の色が下の色へ近づく'], ['かすれ', '乾いた布の上では、長さ1あたり .34 ずつ減る。残りが .4 を切った列から、布の目が見えてくる'], ['光', '左上の低い窓（高さ約24度）。絵の具どうしの影と、ぬれたつやを出す'], ['動き', '1周11.2秒。線は2.1秒・1.7秒・1.5秒。間に約1秒、持ち上げて運ぶ。1.5秒見せてから、右のぬっていない布へ移る']],
  reduce:'3本の線が重なり、盛り上がりとすじが見える1枚で止めます。',
  prompt:`three.js の1枚の面とシェーダー（点ごとに色を計算する小さなプログラム）で、金属のナイフが厚い油絵の具を引きのばす場面を作ってください。写真のように、絵の具の厚みと影を見せます。
・構図：麻色（#b9a88e）の織り目のある布が画面いっぱい。手前の下から、少しななめに見上げる角度で写す（縦の画角約26度）。
・絵の具の持ち方：布の上の「色の絵」と「厚さの絵」（横1292×縦494）を、JavaScript で書きかえる。
・ナイフ：厚みのある立体で作る。先が平たい金属の刃（刃先の幅は0.4〜0.62、柄へ向かって細くなる）、曲がった首、口金、木の柄。刃は進む向きへ約35度に寝かせ、布に押している間は弓なりにしなり、離すともどる。刃には窓の光とぬれた絵の具が映り、上に絵の具がたまる。影は、刃先で濃く、布から離れるほどぼかす（べた塗りの三角にしない）。
・置き方：刃を150列に分け、列ごとに色・厚さ・残りの量を持つ。通った所を、列の色と厚さでぬる。厚さは列ごとにばらつかせて、進む向きのすじを作る。両はしには、あふれた絵の具を細く高く盛る。離す所では、刃の線にそって絵の具がめくれて立つ。下にぬれた色があると、少しずつひろってにごる。量が減った列は、かすれて布の目が見える。
・色：1本目は紺 #12253f に、黄土・朱・白の細いすじ。2本目は朱 #e0401c に、桃色・白・黄土のすじ。3本目は白 #f6efe0 に、黄土のすじ。
・光：左上の低い窓を1つ（高さ約24度）。厚い所が、となりに影を落とす。ぬれたつやは、窓の形が細くのびて映る。
・動き（1周11.2秒）：0.05〜2.25秒 左下から右上へ1本目。3.2〜4.9秒 右から左へ2本目。5.9〜7.4秒 左上から右下へ、2本をまたいで3本目。始めと終わりはゆっくり。間はナイフを持ち上げて運ぶ。8.9秒まで見せて、カメラを右のぬっていない布へ動かし、動ききる前にナイフが入ってくる。
・スマホでは線を短くして、重なる所をまん中に置く。動きを減らす設定では、3本が重なった1枚で止める。`,
  code:`// 刃を1歩すすめる：列ごとに、ひろって、ならして、置く（JavaScript）
for (const c of columns){                       // 刃を150列に分けてある
  const under = heightAt(c.x, c.y);
  if (under > .004) c.color.lerp(colorAt(c.x, c.y), 1 - Math.exp(-step * 1.9));  // 下の色をひろう
  else c.amount -= step * .34;                  // 乾いた布の上では、減っていく
}
for (const p of pixelsPassed){                  // 刃が通った点
  const c = columnAt(p.across);
  const dry = c.amount < .4 ? 1 - c.amount / .4 : 0;
  p.height = c.gap * (1 - .9 * dry);            // 列ごとの厚さ → すじ
  p.color = c.color;
  if (p.nearEdge) p.height += ridge(p.along);   // あふれた分を、ふちに盛る
}` });
const pick = (...a) => a.map(k => items.find(i => i.name.startsWith(k)));
TABS.push({ id:'material', label:'素材', icon:'◍',
  intro:'布・金属・ガラス・液体。素材の手ざわりが主役の動きです。「光がどう返るか」を先に決め、それがいちばんよく見える動きを付けています。名前を変えるだけでも、別の素材をたのむ手本になります。',
  sections:[ { title:'光の返り方が変わる', layout:'cards lg', items:pick('シンバル', '絹', 'ベルベット', '金箔') }, { title:'溶ける・流れる・割れる', layout:'cards lg', items:pick('はちみつ', 'うわぐすり', '吹きガラス', '湖の氷', '厚い絵の具') } ] });
const D = '2026年12月23日';
VD.annotate(TABS, {
  '絹：自分の重さで、すべり落ちる': { source:[['サテン（しゅす織り）（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Satin']], checked:D, verify:'長く浮いた糸が光を散らさず強く返すこと、しなやかで体や物によくそうことを、資料の本文で確かめました。布の重さ・すべりやすさ・時間は、見やすさで決めた見本用の値です。' },
  '湖の氷：ひびが、奥からこちらへ走る': { source:[['ちぢんでできる氷のひび（Lake Ice、英語）', 'https://lakeice.squarespace.com/contraction-cracks/']], checked:D, verify:'冷えた氷がちぢんで割れること、すきまに水がしみて凍ることは、検索結果の要約で確認しました（資料の本文は開けませんでした）。走る速さ・割れる順番・ひびの深さは、見やすさで決めた見本用の値です。' },
  'ベルベット：なでた所だけ、色が変わる': { source:[['じゅうたんの毛の向きと色の見え方（Cleanfax、英語）', 'https://cleanfax.com/?p=70420']], checked:D, verify:'毛の倒れた向きが変わると、染めた色は同じでも明るく見えたり暗く見えたりすることを、じゅうたんについての記事の本文で確かめました。ベルベットにも同じ考えを使っています。明るさの差・帯の幅・玉の速さは、見やすさで決めた見本用の値です。' },
  'うわぐすり：溶けて流れ、しずくのまま固まる': { source:[['流れやすいうわぐすり（Digitalfire、英語）', 'https://digitalfire.com/trouble/runny%20ceramic%20glazes']], checked:D, verify:'溶けやすいうわぐすりや、厚くかけたうわぐすりが、焼いている間に下へ流れることを、資料の本文で確かめました。溶けて固まるまでの時間は、実際の焼き物よりずっと短くした見本用の値です。色とすじの形は、この見本のために決めました。' },
  '厚い絵の具：ナイフが、色のすじを引きのばす': { source:[['油絵の具の流れ方と厚ぬりの研究（HAL、英語）', 'https://hal.sorbonne-universite.fr/hal-01516143']], checked:D, verify:'白い油絵の具に、ある強さまでは流れず形を保つ性質があることは、検索結果の要約で確認しました（資料の本文は開けませんでした）。すじ・ふちの盛り上がり・色のひろい方は、その性質らしく見えるように作った見本用の計算で、実際の絵の具を測った値ではありません。' },
  '吹きガラス：ひと息ずつふくらみ、冷えて透きとおる': { source:[['吹きガラス（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Glassblowing']], checked:D, verify:'炉の中で約1,090度のガラスがだいだい色に光ること、短い息でふくらませること、竿を回しながら作業することを、資料の本文で確かめました。冷えて透明になるまでの時間は、実際よりずっと短くした見本用の値です。' },
  '金箔：息でふるえ、光に透かすと青緑になる': { source:[['金箔の歴史（Craftsmanship Magazine、英語）', 'https://craftsmanship.net/?p=33030'], ['金沢の金箔（政府広報オンライン）', 'https://www.gov-online.go.jp/eng/publicity/book/hlj/html/202210/202210_06_jp.html']], checked:D, verify:'約0.1マイクロメートル（1万分の1ミリ）の箔が、緑がかった光を通すことを記事の本文で確かめました。金沢の箔の厚さは検索結果の要約で確認。透ける強さは箔の厚さと金の割合で変わり、厚い箔ではほとんど透けません。見本では分かりやすいように明るくしています。' },
  'はちみつ：細い糸が、輪になって積み上がる': { source:[['台所で見られる糸の巻き（arXiv、英語）', 'https://arxiv.org/html/2501.08307v1']], checked:D, verify:'ねばる液が落ちると輪を描いて巻くことと、落ちる高さ・ねばりで輪の大きさと速さが変わることを、資料の本文で確かめました。1秒に1周という速さ、くずれる高さと時間は、見やすさで決めた見本用の値です。' },
  'シンバル：ゆれる円盤の上を、光の扇が走る': { source:[['シンバルの作り方（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Cymbal_making'], ['みがいた金属の筋の光（Wikibooks、英語）', 'https://en.wikibooks.org/wiki/GLSL_Programming/Unity/Brushed_Metal']], checked:D, verify:'ろくろで表面をけずって溝を付けること、筋のある金属では光が丸くならないことを資料で確かめました。扇の形は、その2つから見本の計算で出した物です。ゆれの速さ・灯りの置き方は見本用の値です。' },
});
})();
