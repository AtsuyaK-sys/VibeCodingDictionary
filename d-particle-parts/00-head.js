/* 3Dの動き表現集 — 粒と群れ
   たくさんの物が集まる・流れる。1つ1つが、紙・木・石・種・糸に見える大きさで見せる。
   数が多い物は1回の描画にまとめ（InstancedMesh）、動きは「式で決まる物」はシェーダー、「押し合う物」は計算（S.sim）で作る。
   lens() は、場面をいったん別の絵に描き、すき間の影・ピントのぼけ・周辺の落ちこみを付けてから見せる。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI;
const items = [];
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// 左上の一言。時刻ではなく、計算した状態から決めて出す
const caption = (S, color, cls = '') => { const p = document.createElement('p'); p.className = 'mx-d-particle-cap ' + cls; p.style.color = color; p.setAttribute('aria-hidden', 'true'); S.box.append(p); let was = null; return (s) => { if (s !== was){ was = s; p.textContent = s; } }; };
const NOISE = `
float h1(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fb2(vec2 p){ return n2(p) * .5 + n2(p * 2.03 + 7.1) * .27 + n2(p * 4.1 + 3.7) * .15 + n2(p * 8.3 + 1.3) * .08; }
`;
/* 面の光を並べた小さな部屋から、まわりの映りこみを作る。panels:[[x,y,z, 幅, 高さ, 色, 明るさ], …]（原点を向く）、sky/ground：上と下の色 */
const lightRoom = (S, sky, ground, panels) => { const { T, G } = S, sc = new T.Scene(), pm = new T.PMREMGenerator(G.r);
  const dome = new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.ShaderMaterial({ side:T.BackSide, uniforms:{ a:{ value:new T.Color(sky[0]).multiplyScalar(sky[1]) }, b:{ value:new T.Color(ground[0]).multiplyScalar(ground[1]) } }, vertexShader:'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:'varying vec3 v; uniform vec3 a, b; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-.25, .5, normalize(v).y)), 1.); }' })); sc.add(dome);
  for (const [x, y, z, w, h, c, k] of panels){ const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color:new T.Color(c).multiplyScalar(k), side:T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); }
  const rt = pm.fromScene(sc, .02); pm.dispose(); sc.traverse(o => { if (o.geometry){ o.geometry.dispose(); o.material.dispose(); } }); S.offs.push(() => rt.dispose()); return rt.texture; };
/* 場面 W を別の絵に描き、レンズを通して見せる。f：ピントの距離、ap：ぼけの強さ（0で全体にピント）、ao：すき間の影、aoR：その広さ（場面の長さ）、vig：周辺の落ちこみ、clear：背景の色
   draw() を S.frame の最後で呼ぶ */
const lens = (S, o = {}) => { const { T, G, cam, cv } = S, w = cv.width, h = cv.height, W = new T.Scene(), rt = new T.WebGLRenderTarget(w, h, { type:T.HalfFloatType, samples:o.ms ?? 4 }); rt.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
  const U = { tC:{ value:rt.texture }, tD:{ value:rt.depthTexture }, uR:{ value:new T.Vector2(w, h) }, uN:{ value:new T.Vector2(cam.near, cam.far) }, uF:{ value:o.f ?? 10 }, uA:{ value:(o.ap ?? 0) * h }, uMax:{ value:(o.max ?? .022) * h }, uAO:{ value:o.ao ?? 1 }, uAR:{ value:o.aoR ?? .3 }, uP:{ value:new T.Vector2() }, uV:{ value:o.vig ?? .25 }, uTint:{ value:new T.Color(o.tint || '#ffffff') } };
  const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest:false, depthWrite:false, uniforms:U, defines:{ TAPS:o.taps ?? 34 }, vertexShader:'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader:`varying vec2 u; uniform sampler2D tC, tD; uniform vec2 uR, uN, uP; uniform float uF, uA, uMax, uAO, uAR, uV; uniform vec3 uTint;
    float lz(vec2 p){ float d = texture2D(tD, p).x; return uN.x * uN.y / (uN.y - d * (uN.y - uN.x)); }
    float coc(float z){ return clamp(uA * abs(z - uF) / z, 0., uMax); }
    vec3 vp(vec2 p, float z){ return vec3((p * 2. - 1.) * uP * z, -z); }
    void main(){ float z = lz(u), ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); vec3 c = texture2D(tC, u).rgb; float occ = 0.;
      if (uAO > 0. && z < uN.y * .9){ vec2 e = 1. / uR; vec3 P = vp(u, z); float zr = lz(u + vec2(e.x, 0.)), zl = lz(u - vec2(e.x, 0.)), zu = lz(u + vec2(0., e.y)), zd = lz(u - vec2(0., e.y));
        vec3 dx = abs(zr - z) < abs(zl - z) ? vp(u + vec2(e.x, 0.), zr) - P : P - vp(u - vec2(e.x, 0.), zl), dy = abs(zu - z) < abs(zd - z) ? vp(u + vec2(0., e.y), zu) - P : P - vp(u - vec2(0., e.y), zd); vec3 N = normalize(cross(dx, dy)); vec2 rr = min(vec2(uAR) / (uP * z) * .5, vec2(.09));
        for (int i = 0; i < 12; i++){ float a = (float(i) + ign) * 2.39996, r = (float(i) + .5 + ign * .5) / 12.5; vec2 s = u + vec2(cos(a), sin(a)) * rr * r; vec3 d = vp(s, lz(s)) - P; float l = length(d); occ += max(dot(N, d) / (l + 1e-5) - .08, 0.) * smoothstep(uAR * 1.6, uAR * .3, l); } occ = clamp(occ / 12. * 2.2 * uAO, 0., .92); }
      float c0 = coc(z); if (uA > 0.){ vec3 s = c; float n = 1., r = .6, a = ign * 6.283; for (int i = 0; i < TAPS; i++){ a += 2.39996; r = sqrt((float(i) + 1.) / float(TAPS)) * uMax; vec2 p = u + vec2(cos(a), sin(a)) * r / uR; float zz = lz(p), k = coc(zz); if (zz > z) k = min(k, c0 * 2.); float m = smoothstep(r - .7, r + .7, k); s += mix(s / n, texture2D(tC, p).rgb, m); n += 1.; } c = s / n; }
      c *= 1. - occ * smoothstep(uMax * .6 + 1., 0., c0); vec2 v = (u - .5) * 2.; c *= uTint * (1. - uV * smoothstep(.35, 1.9, dot(v, v))); gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb += (ign - .5) * .008; }` })); q.frustumCulled = false; S.scene.add(q);
  S.offs.push(() => { rt.depthTexture.dispose(); rt.dispose(); W.traverse(x => { if (x.geometry) x.geometry.dispose(); [].concat(x.material || []).forEach(m => { for (const k in m) if (m[k] && m[k].isTexture && m[k] !== W.environment) m[k].dispose(); m.dispose(); }); if (x.isInstancedMesh || (x.isLight && x.dispose)) x.dispose(); }); });
  const bg = new T.Color(o.clear || '#000');
  return { W, U, rt, draw(){ const r = G.r; cam.updateMatrixWorld(); const k = Math.tan(cam.fov * PI / 360); U.uP.value.set(k * cam.aspect, k); r.setScissorTest(false); r.setRenderTarget(rt); r.setClearColor(bg, 1); r.clear(); r.render(W, cam); r.setRenderTarget(null); } }; };
const sunOf = (S, W, at, color, k, R, size = 2048, tgt = [0, 0, 0]) => { const { T } = S, s = new T.DirectionalLight(color, k); s.position.set(at[0] + tgt[0], at[1] + tgt[1], at[2] + tgt[2]); s.target.position.set(...tgt); s.castShadow = true; s.shadow.mapSize.set(size, size); Object.assign(s.shadow.camera, { left:-R, right:R, top:R, bottom:-R, near:.1, far:60 }); s.shadow.bias = -.0004; s.shadow.normalBias = .02; W.add(s, s.target); return s; };
const hy2 = (a, b) => Math.sqrt(a * a + b * b), hy3 = (a, b, c) => Math.sqrt(a * a + b * b + c * c);   // Math.hypot より速い
const inst = (S, W, geo, mat, n, shadow = true) => { const m = new S.T.InstancedMesh(geo, mat, n); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(S.T.DynamicDrawUsage); W.add(m); return m; };
// 物の材質の一部を、自分の式で書きかえる。v：頂点の前に足す宣言、f：断片の前に足す宣言、rep：[[場所, 置きかえ], …]
const tweak = (m, U, v, f, repV = [], repF = []) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = v + '\n' + s.vertexShader; s.fragmentShader = f + '\n' + s.fragmentShader; for (const [a, b] of repV) s.vertexShader = s.vertexShader.replace(a, b); for (const [a, b] of repF) s.fragmentShader = s.fragmentShader.replace(a, b); }; m.customProgramCacheKey = () => v + f + JSON.stringify(repV) + JSON.stringify(repF); return m; };
// 小さな面を集めて1つの形にする
const soup = () => { const P = [], N = [], UV = [], C = []; return { P, N, UV, C, tri(a, b, c, col, na, nb, nc){ if (!na){ const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; na = nb = nc = [n[0] / l, n[1] / l, n[2] / l]; } P.push(...a, ...b, ...c); N.push(...na, ...nb, ...nc); if (col) C.push(...col, ...col, ...col); }, quad(a, b, c, d, col){ this.tri(a, b, c, col); this.tri(a, c, d, col); }, geo(T){ const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); if (UV.length) g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); if (C.length) g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; } }; };

