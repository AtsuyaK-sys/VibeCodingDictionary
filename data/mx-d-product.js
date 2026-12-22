/* 3Dの動き表現集 — 物を見せる
   商品の写真を撮るつもりで作る：大きな面の灯り、ふちの光、接する所の濃い影、ピントの合う所を先に決め、動きは「その物の良い所」を見せるために付ける。
   商品は全部、この辞典のために作った架空の物。studio() が、撮影台・灯り・カメラ（ピントのぼけ・すき間の影・色の調整）をまとめて用意する。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI, D2R = PI / 180, { sin, cos, abs, sqrt, min, max, pow, exp, floor, hypot, atan2 } = Math;
const items = [];
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
// 左上の一言。時刻ではなく、計算した状態から決めて出す
const caption = (S, color) => { const p = document.createElement('p'); p.className = 'mx-d-product-cap'; p.style.color = color; p.setAttribute('aria-hidden', 'true'); S.box.append(p); let was = null; return (s) => { if (s !== was){ was = s; p.textContent = s; } }; };
const NOISE = `
float h1(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb2(vec2 p){ return n2(p) * .5 + n2(p * 2.03 + 7.1) * .27 + n2(p * 4.1 + 3.7) * .15 + n2(p * 8.3 + 1.3) * .08; }
float fb3(vec3 p){ return n3(p) * .5 + n3(p * 2.03 + 7.1) * .27 + n3(p * 4.1 + 3.7) * .15 + n3(p * 8.3 + 1.3) * .08; }
`;
const IGN = 'float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }';
// 面の灯りの影：物から離れるほど、影のふちがやわらかくなる（さえぎる物までの深さを調べ、その分だけぼかす）
const SOFT = `
#ifdef USE_SHADOWMAP
${IGN}
float getShadow(sampler2D m, vec2 ms, float inten, float bias, float rad, vec4 c){ c.xyz /= c.w; if (c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1.) return 1.;
  vec3 dx = dFdx(c.xyz), dy = dFdy(c.xyz); float det = dx.x * dy.y - dx.y * dy.x; vec2 g = abs(det) < 1e-12 ? vec2(0.) : vec2(dy.y * dx.z - dx.y * dy.z, dx.x * dy.z - dy.x * dx.z) / det; g = clamp(g, -3., 3.);
  float a = ign(gl_FragCoord.xy) * 6.2832, zs = 0., n = 0., R = clamp(rad * .55, 2. / ms.x, .09), tx = 1.2 / ms.x;
  for (int i = 0; i < 14; i++){ float r = sqrt((float(i) + .5) / 14.), t = float(i) * 2.39996 + a; vec2 o = vec2(cos(t), sin(t)) * r * R; float z = unpackRGBAToDepth(texture2D(m, c.xy + o)); if (z < c.z + bias + min(0., dot(g, o)) - abs(dot(g, o)) * .15){ zs += z; n += 1.; } }
  if (n < .5) return 1.; if (n > 13.5) return 1. - inten; float w = clamp(rad * (c.z - zs / n) / max(zs / n, .05) * 1.0, tx, R), s = 0.;
  for (int i = 0; i < 20; i++){ float r = sqrt((float(i) + .5) / 20.), t = float(i) * 2.39996 + a; vec2 o = vec2(cos(t), sin(t)) * r * w; s += step(c.z + bias + min(0., dot(g, o)) - abs(dot(g, o)) * .1, unpackRGBAToDepth(texture2D(m, c.xy + o))); }
  return mix(1., s / 20., inten); }
#endif
`;
const BUMP = 'vec3 bumpN(vec3 n, float h){ vec3 p = -vViewPosition, sx = dFdx(p), sy = dFdy(p), r1 = cross(sy, n), r2 = cross(n, sx); float d = dot(sx, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * n - g); }';
let uidM = 0;
// 素材。o：three.js の MeshPhysicalMaterial の値。x：{ pars, color, rough, normal, coat, glow, vpars, vpos } に GLSL を書くと、模様・傷・縫い目を式で足せる（vO＝物の中の場所、vU＝uv、vW＝世界の場所）
const skin = (S, o, x = {}) => { const { T } = S, phys = ['clearcoat', 'sheen', 'iridescence', 'anisotropy', 'specularIntensity', 'ior'].some(k => k in o), m = new T[phys ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial'](o), id = 'mxdp' + (++uidM); m.customProgramCacheKey = () => id;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, x.uniforms || {}); const un = Object.entries(x.uniforms || {}).map(([k, u]) => `uniform ${u.value && u.value.isTexture ? 'sampler2D' : u.value && u.value.isVector4 ? 'vec4' : u.value && u.value.isColor || u.value && u.value.isVector3 ? 'vec3' : u.value && u.value.isVector2 ? 'vec2' : u.value && u.value.isMatrix4 ? 'mat4' : 'float'} ${k};`).join('\n');
    s.vertexShader = 'varying vec3 vO, vW, vON; varying vec2 vU;\n' + un + '\n' + (x.vpars || '') + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position; vON = normal; vU = uv;' + (x.vpos || '')).replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nq = instanceMatrix * q;\n#endif\nvW = (modelMatrix * q).xyz; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO, vW, vON; varying vec2 vU;\n' + un + '\n').replace('#include <shadowmap_pars_fragment>', T.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow( sampler2D', 'float getShadowStd( sampler2D') + SOFT + BUMP + NOISE + (x.pars || ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (x.color ? `{ ${x.color} }` : '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (x.rough ? `{ ${x.rough} }` : '')).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (x.normal ? `{ ${x.normal} }` : ''))
      .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\n' + (x.coat ? `{ ${x.coat} }` : '')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (x.glow ? `{ ${x.glow} }` : '')).replace('#include <opaque_fragment>', (x.last ? `{ ${x.last} }\n` : '') + '#include <opaque_fragment>'); };
  return m; };
// 映りこみ用の部屋：面の灯りを並べる。lamps:[[x,y,z, 幅,高さ, 色, 強さ, ふちのぼけ 0〜1], …]。灯りは中心が明るく、ふちへ向かって弱くなる
const room = (S, top, low, lamps) => { const { T, G } = S, es = new T.Scene(), pm = new T.PMREMGenerator(G.r);
  const dome = new T.Mesh(new T.SphereGeometry(50, 32, 24), new T.ShaderMaterial({ side:T.BackSide, uniforms:{ a:{ value:new T.Color(top) }, b:{ value:new T.Color(low) } }, vertexShader:'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:'varying vec3 p; uniform vec3 a, b; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-.35, .6, normalize(p).y)), 1.); }' })); es.add(dome);
  for (const [x, y, z, w, h, c, k, f = .5] of lamps){ const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ side:T.DoubleSide, transparent:true, depthWrite:false, uniforms:{ c:{ value:new T.Color(c).multiplyScalar(k) }, f:{ value:f } }, vertexShader:'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:'varying vec2 u; uniform vec3 c; uniform float f; void main(){ vec2 e = smoothstep(vec2(1.), vec2(1. - f - .01), abs(u)); float g = 1. - .35 * dot(u, u) * f; gl_FragColor = vec4(c * g, e.x * e.y); }' })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); }
  const rt = pm.fromScene(es, 0, .1, 100); pm.dispose(); es.traverse(o => { if (o.geometry){ o.geometry.dispose(); o.material.dispose(); } }); S.offs.push(() => rt.dispose()); return rt.texture; };
/* 撮影台。o：fov・pos・tgt（カメラ）、nar（スマホの時の fov・pos・tgt）、key（いちばん強い灯り：at・color・k・soft（大きさ）・box（影を計算する広さ））、
   env（room で作った部屋）・envK、ap（ぼけの強さ）・maxB（ぼけの最大の画素）、ao（すき間の影の半径と強さ）、exp（明るさ）、vig（すみの暗さ）、drag（指で回せる角度） */
const studio = (S, o) => { const { T, G } = S, r = G.r, W = new T.Scene(), nar = S.w < 600, C = { ...o, ...(nar ? o.nar : 0) }, cam = new T.PerspectiveCamera(C.fov, S.asp, C.near || .1, C.far || 60), pw = S.cv.width, ph = S.cv.height, pos = new T.Vector3(...C.pos), tgt = new T.Vector3(...C.tgt);
  W.environment = o.env; W.environmentIntensity = o.envK ?? 1; const k = o.key, L = new T.DirectionalLight(k.color, k.k), b = k.box || 3; L.position.set(...k.at); if (k.to) L.target.position.set(...k.to); L.castShadow = true; L.shadow.mapSize.set(k.map || 2048, k.map || 2048); const D = L.position.distanceTo(L.target.position); Object.assign(L.shadow.camera, { left:-b, right:b, top:b, bottom:-b, near:max(.1, D - b * 2.2), far:D + b * 2.2 }); L.shadow.bias = -(k.bias ?? .0012); L.shadow.normalBias = k.nb ?? .012; L.shadow.radius = (k.soft ?? .5) * 1.0; W.add(L, L.target);
  const rt = new T.WebGLRenderTarget(pw, ph, { type:T.HalfFloatType, samples:4, generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter, magFilter:T.LinearFilter, depthTexture:new T.DepthTexture(pw, ph, T.FloatType) }), at = new T.WebGLRenderTarget(pw, ph, { depthBuffer:false });
  const Q = new T.PlaneGeometry(2, 2), VS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', ao = C.ao || [.12, 1], U = { tC:{ value:rt.texture }, tD:{ value:rt.depthTexture }, tA:{ value:at.texture }, px:{ value:new T.Vector2(1 / pw, 1 / ph) }, cam:{ value:new T.Vector4() }, foc:{ value:5 }, ap:{ value:C.ap ?? 0 }, mb:{ value:(C.maxB || 10) * ph / 460 }, ex:{ value:C.exp ?? 1 }, vig:{ value:C.vig ?? .25 }, gl:{ value:C.glow ?? .04 }, sat:{ value:C.sat ?? 1 }, aoR:{ value:ao[0] }, aoK:{ value:ao[1] } };
  const LIN = 'uniform sampler2D tD; uniform vec4 cam; uniform vec2 px; float lin(vec2 u){ float z = texture2D(tD, u).x; return cam.x * cam.y / (cam.y - z * (cam.y - cam.x)); }';
  const aoS = new T.Scene(), aoM = new T.ShaderMaterial({ uniforms:U, depthTest:false, depthWrite:false, vertexShader:VS, fragmentShader:`varying vec2 v; uniform float aoR, aoK; ${LIN}
    vec3 vp(vec2 u){ return vec3((u * 2. - 1.) * cam.zw, 1.) * lin(u); }
    void main(){ vec3 P = vp(v); vec2 e = px; vec3 a = vp(v + vec2(e.x, 0.)) - P, a2 = P - vp(v - vec2(e.x, 0.)), b = vp(v + vec2(0., e.y)) - P, b2 = P - vp(v - vec2(0., e.y)); if (abs(a2.z) < abs(a.z)) a = a2; if (abs(b2.z) < abs(b.z)) b = b2; vec3 n = normalize(cross(b, a)); if (dot(n, P) > 0.) n = -n;
      vec2 q = mod(floor(gl_FragCoord.xy), 4.); float j = (q.x * 4. + q.y + .5) / 16., an = fract(j * 7.13) * 6.2832, s = 0.; float R = aoR / (P.z * cam.w) * .5; vec2 as = vec2(px.x / px.y, 1.);
      for (int i = 0; i < 12; i++){ float t = (float(i) + fract(j * 3.7)) / 12.; float th = float(i) * 2.39996 + an; vec2 u = v + vec2(cos(th), sin(th)) * R * t * as; vec3 d = vp(u) - P; float dd = dot(d, d); s += max(0., dot(d, n) - P.z * .0016) / (dd + aoR * aoR * .07) * smoothstep(aoR * aoR * 1.6, 0., dd); }
      gl_FragColor = vec4(pow(clamp(1. - s * aoR * aoK * .27, 0., 1.), 1.5)); }` }); const aq = new T.Mesh(Q, aoM); aq.frustumCulled = false; aoS.add(aq);
  const M = new T.ShaderMaterial({ uniforms:U, depthTest:false, depthWrite:false, vertexShader:VS, fragmentShader:`varying vec2 v; uniform sampler2D tC, tA; uniform float foc, ap, mb, ex, vig, gl, sat; ${LIN} ${IGN}
    float coc(float z){ return clamp(ap * (z - foc) / z / px.y * .01, -mb, mb); }
    vec3 smp(vec2 u){ return min(texture2D(tC, u).rgb, vec3(24.)); }
    vec3 neutral(vec3 c){ float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float d = .24, np = 1. - d * d / (p + d - .76); c *= np / p; float g = 1. - 1. / (.15 * (p - np) + 1.); return mix(c, vec3(np), g); }
    void main(){ float z0 = lin(v), c0 = abs(coc(z0)); vec3 c = smp(v); float tot = 1.;
      if (ap > 0.){ float rad = 1., an = ign(gl_FragCoord.xy) * 6.2832, st = max(.8, mb * mb / 100.); for (int i = 0; i < 80; i++){ if (rad > mb) break; vec2 u = v + vec2(cos(an), sin(an)) * rad * px; float z = lin(u), k = abs(coc(z)); if (z > z0) k = min(k, c0 * 2.); float w = smoothstep(rad - .5 - st * .3, rad + .5 + st * .2, k); c += mix(c / tot, smp(u), w); tot += 1.; an += 2.39996; rad += st / rad; } c /= tot; }
      float a = 0.; vec2 e = px * 2.; for (int i = -1; i < 3; i++) for (int j = -1; j < 3; j++) a += texture2D(tA, v + (vec2(i, j) - .5) * e + px * .5).x; a /= 16.; a = mix(a, 1., smoothstep(1.5, 4., max(c.r, max(c.g, c.b))) * .7 + min(.6, c0 / mb * .6)); c *= a;
      vec3 g = vec3(0.); for (int i = 0; i < 6; i++){ float t = float(i) * 1.0472; vec2 d = vec2(cos(t), sin(t)); g += max(textureLod(tC, v + d * px * 9., 3.).rgb - .9, 0.) * .6 + max(textureLod(tC, v + d * px * 26., 4.5).rgb - .9, 0.) * .4; } c += g / 6. * gl * 4.;
      vec2 q = v - .5; c *= ex * (1. - vig * smoothstep(.15, .95, dot(q, q) * 2.4)); c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, sat); c = neutral(max(c, 0.));
      c = mix(12.92 * c, 1.055 * pow(max(c, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (ign(gl_FragCoord.xy + 17.) - .5) / 255.; gl_FragColor = vec4(c, 1.); }` }), q = new T.Mesh(Q, M); q.frustumCulled = false; S.scene.add(q); S.tone = T.NoToneMapping;
  S.offs.push(() => { rt.dispose(); rt.depthTexture.dispose(); at.dispose(); aoM.dispose(); L.dispose(); W.traverse(x => { if (x.isInstancedMesh) x.dispose(); if (x.geometry) x.geometry.dispose(); [].concat(x.material || []).forEach(m => m.dispose()); }); });
  // 指・マウスで横に引くと回り、放すと元の向きへもどる
  const dr = { yaw:0, pit:0, vy:0, on:false }, DR = C.drag ?? 40; if (DR){ S.box.classList.add('mx-d-product-grab'); let lx = 0, ly = 0; S.box.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; dr.on = true; lx = e.clientX; ly = e.clientY; }); S.box.addEventListener('pointermove', e => { if (!dr.on) return; dr.yaw = clamp(dr.yaw + (e.clientX - lx) * .4, -DR, DR); dr.pit = clamp(dr.pit + (e.clientY - ly) * .15, -8, 14); lx = e.clientX; ly = e.clientY; }); const up = () => { dr.on = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up); S.offs.push(() => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); }); }
  const v0 = new T.Vector3(), sp = new T.Spherical();
  const R = { W, L, cam, pos, tgt, U, nar, dr, C, fov:C.fov, focus:null, roll:0,
    add(g, m, p, sh = true){ const x = new T.Mesh(g, m); x.castShadow = sh; x.receiveShadow = true; (p || W).add(x); return x; }, group(p){ const g = new T.Group(); (p || W).add(g); return g; },
    render(dt){ if (!dr.on){ dr.yaw = damp(dr.yaw, 0, 2.2, dt); dr.pit = damp(dr.pit, 0, 2.2, dt); } cam.fov = R.fov; cam.updateProjectionMatrix(); v0.copy(pos).sub(tgt); sp.setFromVector3(v0); sp.theta -= dr.yaw * D2R; sp.phi = clamp(sp.phi - dr.pit * D2R, .05, PI / 2 + (C.low ?? -.02)); cam.position.copy(tgt).add(v0.setFromSpherical(sp)); cam.up.set(sin(R.roll), cos(R.roll), 0); cam.lookAt(tgt); cam.updateMatrixWorld();
      const tn = Math.tan(cam.fov * D2R / 2); U.cam.value.set(cam.near, cam.far, tn * cam.aspect, tn); v0.copy(R.focus || tgt).applyMatrix4(cam.matrixWorldInverse); U.foc.value = -v0.z;
      const tm = r.toneMapping; r.toneMapping = T.NoToneMapping; r.setScissorTest(false); r.setClearColor(o.clear ?? 0, 1); r.setRenderTarget(rt); r.clear(); r.render(W, cam); r.setRenderTarget(at); r.render(aoS, cam); r.setRenderTarget(null); r.toneMapping = tm; } };
  return R; };
// 形の道具：断面 [[半径, 高さ], …] を回す。角は、r を3つ目に書くと丸める
const lathe = (T, p, seg = 96) => { const P = []; p.forEach(([x, y, r], i) => { const a = p[i - 1], b = p[i + 1]; if (!r || !a || !b){ P.push(new T.Vector2(x, y)); return; } const d1 = hypot(a[0] - x, a[1] - y), d2 = hypot(b[0] - x, b[1] - y), q = min(r, d1 * .4, d2 * .4), x0 = x + (a[0] - x) / d1 * q, y0 = y + (a[1] - y) / d1 * q, x1 = x + (b[0] - x) / d2 * q, y1 = y + (b[1] - y) / d2 * q; const e = .22; P.push(new T.Vector2(x0 + (a[0] - x) / d1 * q * e, y0 + (a[1] - y) / d1 * q * e)); for (let k = 0; k <= 5; k++){ const t = k / 5, u = 1 - t; P.push(new T.Vector2(u * u * x0 + 2 * u * t * x + t * t * x1, u * u * y0 + 2 * u * t * y + t * t * y1)); } P.push(new T.Vector2(x1 + (b[0] - x) / d2 * q * e, y1 + (b[1] - y) / d2 * q * e)); });
  // 平らな面と曲がった面の境目がにじまないよう、点ごとの向きを断面から作る
  const g = new T.LatheGeometry(P, seg); return g; };
const shape = (T, pts, holes = []) => { const s = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))); holes.forEach(h => s.holes.push(h.isPath ? h : new T.Path(h.map(([x, y]) => new T.Vector2(x, y))))); return s; };
const plate = (T, s, d, bev = .01, seg = 2, cs = 24) => { const g = new T.ExtrudeGeometry(s, { depth:max(.0001, d - bev * 2), bevelEnabled:bev > 0, bevelThickness:bev, bevelSize:bev, bevelOffset:-bev, bevelSegments:seg, curveSegments:cs }); g.translate(0, 0, bev); return g; };
const circ = (T, x, y, r) => { const p = new T.Path(); p.absarc(x, y, r, 0, TAU, true); p.isPath = true; return p; };
const ring = (n, r, a0 = 0) => Array.from({ length:n }, (_, i) => [cos(a0 + TAU * i / n) * r, sin(a0 + TAU * i / n) * r]);
// 動かない部品を1つの形にまとめる（描く回数を減らす）。list:[[形, Matrix4 か null], …]
const merge = (T, list) => { const P = [], N = [], U = [], I = []; let b = 0; for (const [g, m] of list){ if (m) g.applyMatrix4(m); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++){ P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); } if (g.index) for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + b); else for (let i = 0; i < p.count; i++) I.push(i + b); b += p.count; g.dispose(); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); return G; };
const mtx = (T, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(...(Array.isArray(s) ? s : [s, s, s])));
// 断面（輪）を並べて皮を張る。f(u, v, out)：u は長さの向き 0〜1、v は輪の向き 0〜1
const loft = (T, nu, nv, f, closed = true) => { const P = new Float32Array((nu + 1) * (nv + 1) * 3), U = new Float32Array((nu + 1) * (nv + 1) * 2), I = [], o = [0, 0, 0]; for (let i = 0, k = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, k++){ f(i / nu, j / nv, o); P.set(o, k * 3); U[k * 2] = i / nu; U[k * 2 + 1] = j / nv; if (i < nu && j < nv){ const a = k, b = k + nv + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); if (closed){ const n = g.attributes.normal; for (let i = 0; i <= nu; i++){ const a = i * (nv + 1), b = a + nv, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } } return g; };
const tube = (T, pts, r, n = 40, m = 10, closed = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed), n, r, m, closed);
/* ---------- 1. 口紅（同じ色だけの舞台） ---------- 単位は cm */
const LIPS = [['#d8432f', '#ef8d76', '#fbd9cb'], ['#8c2b25', '#b9604c', '#e6b9a4'], ['#b5656a', '#dfb0aa', '#f5e2dc']];   // 棒とふた・舞台・まわりの照り返し
items.push({ name:'口紅：底を回すと、同じ色の舞台にせり上がる', en:'Tone-on-Tone Lipstick', h:470, wide:true, tags:['3D', '商品', '同じ色でそろえる', 'なめらか'],
  desc:'舞台も商品も、わざと同じ珊瑚色でそろえています。色で目立たせられないので、<b>つやの差と金の線だけで主役を見せる</b>撮り方です。底に付けた金のすじが回ると、ななめに切った口紅も同じだけ回りながら上がります。上がるほどカメラが引き、全身が入った所で、灯りだけを横へ流して切り口をひと光りさせます。化粧品・小さな雑貨の紹介の1枚目に使えます。',
  init:(el) => { let st = { c:0 }; const off = MX.view3(el, (S) => {
    const { T } = S, envs = [], envOf = (i) => envs[i] || (envs[i] = room(S, LIPS[i][2], LIPS[i][1], [[-7.5, 2.5, 5, 3.6, 17, '#fff3ea', 7, .55], [-3.2, 0, 9, .7, 16, '#3a0d08', 1, .3], [7.5, 2, 4.5, 1.1, 17, '#ffffff', 9, .4], [9, 1, -1.5, 5, 16, '#4a140d', 1, .6], [7.4, 8.6, -4.4, 1.5, 9, '#ffffff', 16, .5], [2, 6, -9, 9, 4, LIPS[i][2], 3, .7], [0, 11, 0, 7, 7, '#fff1e6', 2.6, .8]]));
    const R = studio(S, { fov:25, pos:[1.2, 6.2, 19.5], tgt:[.7, 3.45, 0], nar:{ fov:27, pos:[1.6, 6.6, 23], tgt:[.6, 3.7, 0] }, env:envOf(0), envK:.62, key:{ at:[-9, 11, 7.5], to:[0, 1.5, 0], color:'#fff0e4', k:2.5, soft:.9, box:8, bias:.0016 }, ap:9, maxB:9, ao:[.75, 1.05], exp:.92, vig:.3, glow:.05, drag:35 });
    const cSet = { value:new T.Color() }, cWax = { value:new T.Color() }, cLac = { value:new T.Color() }, U = { cSet, cWax, cLac }; const cTo = LIPS.map(l => l.map(c => new T.Color(c)));
    const paper = skin(S, { color:'#fff', roughness:.86 }, { uniforms:{ cSet }, color:'diffuseColor.rgb = cSet * (.97 + .06 * n2(vW.xy * 60. + vW.z * 47.));' });
    const lacquer = skin(S, { color:'#fff', roughness:.34, clearcoat:1, clearcoatRoughness:.05 }, { uniforms:{ cLac }, color:'diffuseColor.rgb = cLac;' });
    const gold = skin(S, { color:'#f0c08a', roughness:.16, metalness:1 }, { rough:'roughnessFactor = .13 + .10 * n2(vec2(vU.x * 6., vO.y * 90.));' }), goldS = skin(S, { color:'#e9b47c', roughness:.34, metalness:1 });
    const wax = skin(S, { color:'#fff', roughness:.36, clearcoat:.8, clearcoatRoughness:.16, sheen:.3, sheenRoughness:.4, sheenColor:'#ffb09a' }, { uniforms:{ cWax }, color:'diffuseColor.rgb = cWax;' });
    // 舞台：床から壁へ、角なくつながる紙。奥に丸い門の形
    { const pr = []; for (let i = 0; i <= 24; i++){ const a = i / 24 * PI / 2; pr.push([-5.5 - sin(a) * 4, 4 - cos(a) * 4]); } const z = [[14, 0], ...pr, [-9.5, 22]]; const g = loft(T, z.length - 1, 1, (u, v, o) => { const q = z[Math.round(u * (z.length - 1))]; o[0] = lerp(-30, 30, v); o[1] = q[1]; o[2] = q[0]; }, false); R.add(g, paper).castShadow = false; }
    const arch = (x, z, w, h, d) => { const s = new T.Shape(); s.moveTo(-w, 0); s.lineTo(-w, h); s.absarc(0, h, w, PI, 0, true); s.lineTo(w, 0); s.closePath(); const m = R.add(plate(T, s, d, .06, 4, 48), paper); m.position.set(x, 0, z); return m; };
    arch(-1.9, -4.6, 2.7, 4.3, .8); arch(2.1, -3.2, 1.75, 2.1, .7);
    const disc = (x, z, r, h, y = 0) => { const m = R.add(lathe(T, [[0, 0], [r, 0, .05], [r, h, .09], [0, h]], 120), paper); m.position.set(x, y, z); return m; }; disc(.35, 0, 2.35, .42); disc(.35, 0, 1.55, .36, .42);
    // 本体：縦のみぞの入った底（回る）、金の帯、内筒（回らない）
    const Y0 = .78, body = R.group(); body.position.set(.35, Y0, 0); const base = R.group(body), NF = 30;
    const flute = (h, r0) => loft(T, 26, NF * 10, (u, v, o) => { const e = .1, y = u * h, k = min(1, sqrt(max(0, 1 - pow(1 - min(1, y / e), 2)))) * min(1, sqrt(max(0, 1 - pow(1 - min(1, (h - y) / e), 2)))), a = v * TAU, w = abs(sin(a * NF / 2)), r = r0 - .1 * (1 - k) - .055 * (1 - pow(w, .7)) * sm(.05, .22, y) * sm(.05, .22, h - y); o[0] = cos(a) * r; o[1] = y; o[2] = -sin(a) * r; });
    R.add(flute(2.15, 1.0), lacquer, base); R.add(lathe(T, [[0, 0], [.92, 0, .03], [.92, .03], [0, .03]], 64), gold, base).position.y = -.02;
    const band = R.add(lathe(T, [[.9, 0], [1.03, 0, .03], [1.03, .22, .03], [.8, .22]], 96), gold, base); band.position.y = 2.15;
    const inner = R.add(lathe(T, [[.7, .1], [.79, .12], [.79, 1.35, .04], [.735, 1.35, .02], [.735, .3], [0, .3]], 96), gold, body); inner.position.y = 2.25; { const rib = R.add(lathe(T, [[.78, 0], [.815, .02], [.815, .07], [.78, .09]], 96), goldS, body); rib.position.y = 2.43; }
    // 棒：ななめに切った先。底といっしょに回りながら上がる
    const bul = R.group(body), RB = .6, SL = 1.02; { const g = loft(T, 44, 96, (u, v, o) => { const a = v * TAU, c = cos(a), s = sin(a); let r = RB, y; if (u < .45){ y = u / .45 * (2.0 + SL * RB * c * .98); } else { const f = (u - .45) / .55 * PI / 2; r = RB * pow(max(0, cos(f)), .32); y = 2.0 + SL * r * c + .17 * pow(sin(f), .5) - .06 * (1 - r * r / RB / RB); } o[0] = c * r; o[1] = y; o[2] = -s * r; }); R.add(g, wax, bul); const cup = R.add(lathe(T, [[0, -.3], [.66, -.3, .03], [.66, .16, .03], [.6, .16]], 72), gold, bul); cup.position.y = -.02; }
    // 外したふた：手前に寝かせる
    const cap = R.group(); { R.add(flute(3.4, 1.0), lacquer, cap); R.add(lathe(T, [[1.03, 3.26, .03], [1.03, 3.52, .03], [.84, 3.52, .02], [.84, 3.2]], 96), gold, cap); R.add(lathe(T, [[.84, 3.5], [.84, .4, .2], [0, .4]], 64), skin(S, { color:'#8a5230', roughness:.75, metalness:.6, side:T.DoubleSide }), cap); }
    cap.rotation.set(0, 0, 0); { const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(R.nar ? -.42 : -.86, 0, R.nar ? .9 : .5).normalize()); cap.quaternion.copy(q); cap.position.set(R.nar ? 3.75 : 6.0, R.nar ? .93 : 1.03, R.nar ? -.6 : 1.2); } if (R.nar) cap.scale.setScalar(.9);
    // 底の1か所だけ金のすじ：回った角度が目で分かる
    { const z = R.add(plate(T, shape(T, [[-.055, .16], [.055, .16], [.055, 1.98], [0, 2.04], [-.055, 1.98]]), .06, .02), gold, base); z.position.z = .95; }
    const FO = new T.Vector3(.35, 3.6, .9), LOOP = 10, TURN = 1.25, RISE = 1.95, say = caption(S, '#5a1009'); let u = 0, cur = -1;
    // 回した角度だけ、棒が上がる（みぞの傾きは一定）
    const turn = () => track([[.3, 0], [3.7, 1, ease.inOutSine], [6.5, 1], [9.4, 0, ease.inOutSine]], u);
    S.sim = (dt) => { u = mod(u + dt, LOOP); };
    S.frame = (dt) => { const k = turn(), a = k * TURN * TAU, i = st.c; if (cur !== i){ if (cur < 0) [cSet, cLac, cWax].forEach((c, j) => c.value.copy(cTo[i][[1, 0, 0][j]])); cur = i; R.W.environment = envOf(i); } cSet.value.lerp(cTo[i][1], 1 - exp(-6 * dt)); cLac.value.lerp(cTo[i][0], 1 - exp(-6 * dt)); cWax.value.lerp(cTo[i][0], 1 - exp(-6 * dt));
      base.rotation.y = a - 1.25; bul.rotation.y = a - TURN * TAU + 2.35; bul.position.y = 1.42 + RISE * k; const sweep = ease.inOutSine(inv(3.4, 6.4, u)) * (1 - ease.inOutSine(inv(8, 10, u))); R.W.environmentRotation.y = -.35 + .9 * sweep;
      const z = ease.inOutSine(k); R.fov = R.C.fov * (.72 + .28 * z); R.tgt.set(lerp(.9, R.C.tgt[0], z), lerp(2.75, R.C.tgt[1], z), 0); R.focus = FO; R.render(dt); say(k > .985 ? '高さが出たら、光だけを横へ流す' : u < 5 ? (k > .01 ? '底が回った分だけ、上がる' : '舞台も商品も、同じ色だけ') : '回しもどすと、しまわれる'); };
  }, { sun:false, orbit:false, still:5, bg:'#e8604a', label:'珊瑚色だけでそろえた舞台で、口紅の底が回り、ななめに切った先が金の筒からせり上がる' });
    st = MX.panel(el, [['c', '色', ['珊瑚', 'れんが', '灰桜'], 0]]); return off; },
  recipe:[['底の回転と高さ', '1.25回転で 1.95cm 上がる。角度と高さは、いつも同じ割合'], ['時間', '0.3〜3.7秒で上がる → 3.4〜6.4秒に灯りを横へ流す → 6.5〜9.4秒でもどる。1周10秒'], ['口紅の形', '半径0.6cm。先は約45度に切り、角を少し丸める。つや：粗さ .36 の上に、うすい透明の膜（粗さ .16）'], ['本体', '高さ2.15cm、縦みぞ30本。粗さ .34 の塗りの上に、つるつるの透明な膜（.05）'], ['金', '#f0c08a、金属 1、粗さ .13〜.23（横のヘアラインで変える）'], ['灯り', '左前に大きな縦長の面、右前に細い縦長の面。細い面が、金と塗りの縦の線になる'], ['カメラ', '画角 18度 → 25度。上がるにつれて引く。ぼけは奥の門と、手前のふただけ'], ['色', '舞台 #ef8d76、本体と口紅 #d8432f、まわりの照り返し #fbd9cb']],
  reduce:'口紅が上がりきり、切り口がこちらを向いた1枚で止めます。',
  prompt:`three.js で、化粧品の広告のような「同じ色だけの口紅の場面」を作ってください。商品は架空の物で、名前やロゴは入れません。
・色：舞台は珊瑚色 #ef8d76、本体と口紅は少しこい #d8432f、金具だけ金 #f0c08a。背景と商品の色相をそろえ、ほかの色は使わない。
・舞台：床から壁へ、角なくつながる紙（つやなし、粗さ .86）。奥に丸い門の形の板を大小2枚。中央に、ふちを丸めた低い円の台を2段。
・商品：高さ2.15cm・半径1cmの筒に、縦のみぞを30本（深さ .055）。塗りの上に透明な膜を重ねる（MeshPhysicalMaterial、clearcoat 1、clearcoatRoughness .05）。上に金の帯、その上に細い金の筒（metalness 1、roughness .13〜.23 の細かい横すじ）。みぞの1本だけ金の線にして、回転が目で分かるようにする。口紅は半径 .6 の棒で、先を約45度に切り、角を丸める。外したふたは、右手前に寝かせて口をこちらへ向ける。
・灯り：映りこみ用の部屋を自分で作る（PMREMGenerator）。左前に幅3.6×高さ17の暖かい白い面（強さ7）、右前に幅1.1×高さ17の細い白い面（強さ9）。立った筒に縦の光の線を出すため、どちらも床より下まで長くする。右上の奥にも細い面を1枚置き、口紅の切り口に映す。影を作る光は左上から1つ、#fff0e4、ふちのやわらかい影。
・動き（1周10秒）：0.3〜3.7秒で底が1.25回転し、口紅は同じ割合で回りながら1.95cm上がる（inOutSine）。カメラは画角18度の寄りから25度へ引く。3.4〜6.4秒は物を止め、映りこみの部屋だけを約50度回して、切り口と金に光を流す。6.5〜9.4秒で回しもどす。
・仕上げ：ピントは本体に合わせ、奥の門と手前のふたを少しぼかす。接する所に濃い影を足す。
・スマホ：ふたを奥へ向けて寝かせ、横幅に収める。横へドラッグすると35度まで回り、放すともどる。
・動きを減らす設定：口紅が上がりきった1枚で止め、「動かす」ボタンを出す。`,
  code:`// 底の角度と高さを、1つの値 k から作る（ずれない）
const k = turn(t);                       // 0〜1
base.rotation.y = k * 1.25 * Math.PI * 2;
stick.rotation.y = base.rotation.y;      // 棒もいっしょに回る
stick.position.y = 1.42 + 1.95 * k;
// 物は止めて、映りこみの部屋だけを回す
scene.environmentRotation.y = -.35 + .9 * sweep(t);` });
/* ---------- 2. 腕時計（軸にそって、ほどけて、組み上がる） ---------- 軸は z。手前が +z。単位は文字盤の半径がだいたい 1.7 */
items.push({ name:'腕時計：1本の軸にそって、ほどけて組み上がる', en:'Exploded Watch', h:480, wide:true, tags:['3D', '商品', '分解して見せる', '連なる'],
  desc:'ガラス・針・文字盤・歯車・橋・ねじ・裏ぶた。重なっていた物が、<b>1本の軸の上だけ</b>を動いて、前と後ろへほどけます。ばらばらに散らさないので、どの順に重なっていたかが一目で分かります。ほどけたらカメラが歯車へ寄り、中では金色の輪（てんぷ）が左右に振れ、青いひげぜんまいがのび縮みしています。家電・道具・建物の「中身のよさ」を見せる場面の手本です。',
  init:(el) => MX.view3(el, (S) => {
    const { T } = S, env = room(S, '#a9b6b8', '#38464b', [[-7, 3, 6, 5, 9, '#ffffff', 5, .6], [7.5, 1, 4, 1.3, 12, '#eaf4ff', 8, .4], [0, 9, 1, 9, 4, '#ffffff', 4, .7], [3, -7, 5, 8, 3, '#26343a', 1, .4], [-2.4, 0, 10, 1.2, 14, '#1c282d', 1, .3], [0, 2, -10, 5, 9, '#fff2dd', 5, .6], [9.5, 2, -4.6, 7, 9, '#ffe6c4', 2.6, .8]]);
    const R = studio(S, { fov:22, pos:[0, .5, 21], tgt:[0, 0, 0], nar:{ fov:25, pos:[0, .4, 27], tgt:[0, .2, 0] }, env, envK:1, key:{ at:[-7, 9, 10], color:'#fff8ee', k:2.4, soft:.45, box:6.5, bias:.0012, nb:.01 }, ap:7, maxB:9, ao:[.32, 1.1], exp:.95, vig:.32, glow:.05, drag:32 });
    // 背景：うすい青灰の紙。うしろに、やわらかい光の円
    { const m = new T.Mesh(new T.PlaneGeometry(70, 40), new T.ShaderMaterial({ vertexShader:'varying vec2 u; void main(){ u = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:NOISE + 'varying vec2 u; void main(){ float g = exp(-dot(u - vec2(1.5, 1.), u - vec2(1.5, 1.)) * .012); vec3 c = mix(vec3(.20, .255, .27), vec3(.66, .73, .73), g); gl_FragColor = vec4(c * (.985 + .03 * n2(u * 26.)), 1.); }' })); m.position.z = -16; R.W.add(m); }
    // 素材
    const steel = skin(S, { color:'#d5d8da', roughness:.12, metalness:1 }), brushed = skin(S, { color:'#c6cacc', roughness:.34, metalness:1 }, { rough:'roughnessFactor = .28 + .16 * n2(vec2(vO.z * 140., atan(vO.y, vO.x) * 3.));', color:'diffuseColor.rgb *= .92 + .14 * n2(vec2(vO.z * 160., atan(vO.y, vO.x) * 2.));' });
    const rose = skin(S, { color:'#e7b98e', roughness:.16, metalness:1 }), brass = skin(S, { color:'#f0c878', roughness:.24, metalness:1 }, { rough:'roughnessFactor = .20 + .14 * n2(vec2(length(vO.xy) * 90., 2.));' }), ruby = skin(S, { color:'#c0163a', roughness:.06, clearcoat:1, clearcoatRoughness:.02, emissive:'#5a0012', emissiveIntensity:.7 }), blue = skin(S, { color:'#23479c', roughness:.16, metalness:1 });
    // 橋：細い波のしま（コート・ド・ジュネーブ）。みがいた帯ごとに、光を返す向きが変わる
    const stripe = skin(S, { color:'#cfd1cd', roughness:.24, metalness:1 }, { normal:'float s = fract((vO.x * .86 + vO.y * .5) * 4.2) - .5; vec3 d = normalize((viewMatrix * vec4(.86, .5, 0., 0.)).xyz); if (abs(vON.z) > .9) normal = normalize(normal + d * s * .42);', rough:'float s = fract((vO.x * .86 + vO.y * .5) * 4.2); roughnessFactor = .17 + .12 * smoothstep(.0, 1., s);' });
    // 地板：小さな丸いみがき跡を、うろこのように重ねる
    const perl = skin(S, { color:'#d2c6a6', roughness:.26, metalness:1 }, { normal:'if (abs(vON.z) > .9){ vec2 q = vO.xy * 7.; q.x += .5 * floor(q.y); vec2 f = fract(q) - vec2(.5, .42); float r = length(f); vec3 d = (viewMatrix * vec4(f.y, -f.x, 0., 0.)).xyz; normal = normalize(normal + d * .55 * smoothstep(.7, .1, r) + (viewMatrix * vec4(f, 0., 0.)).xyz * .25); }' });
    // 文字盤：中心から放射にみがいた緑。光の向きに、明るい扇が2つできる
    const dialM = skin(S, { color:'#0a3d30', roughness:.55, metalness:.1, clearcoat:.3, clearcoatRoughness:.1, envMapIntensity:.55 }, { vpars:'varying vec3 vR;', vpos:'vR = mat3(modelMatrix) * vec3(position.xy, 0.);', pars:'varying vec3 vR;', color:`float r = length(vO.xy), a = atan(vO.y, vO.x); float sub = length(vO.xy - vec2(0., -.86)); float mn = abs(fract(a / 6.2832 * 60. + .5) - .5) / 60. * 6.2832 * r; float tick = smoothstep(.013, .006, mn) * step(1.545, r) * step(r, 1.62); vec2 sv = vO.xy - vec2(0., -.86); float sa = abs(fract(atan(sv.y, sv.x) / 6.2832 * 12. + .5) - .5) / 12. * 6.2832 * sub; tick += smoothstep(.013, .006, sa) * step(.34, sub) * step(sub, .41); diffuseColor.rgb = mix(diffuseColor.rgb * (sub < .45 ? .62 : 1.), vec3(.86, .83, .74), min(1., tick));`,
      last:`float r = length(vO.xy); float sub = length(vO.xy - vec2(0., -.86)); if (sub > .45 && abs(vON.z) > .9){ vec3 Tn = normalize(vR + 1e-5), V = normalize(cameraPosition - vW); float g = 0.; vec3 L1 = normalize(vec3(-.35, .75, .7)), L2 = normalize(vec3(.8, .1, .7)); vec3 H = normalize(L1 + V); float d = dot(Tn, H); g += pow(max(0., 1. - d * d), 26.); H = normalize(L2 + V); d = dot(Tn, H); g += .5 * pow(max(0., 1. - d * d), 40.); float fine = .75 + .5 * n2(vec2(atan(vO.y, vO.x) * 90., r * 1.5)); outgoingLight += vec3(.05, .30, .20) * g * fine * smoothstep(.04, .5, r); }` });
    const strapM = skin(S, { color:'#5b3a26', roughness:.58, clearcoat:.12, clearcoatRoughness:.5 }, { normal:'normal = bumpN(normal, (fb2(vO.xy * 16.) + fb2(vO.xy * 44.) * .4) * .035);', color:'diffuseColor.rgb *= .78 + .4 * fb2(vO.xy * 5.);' }), thread = skin(S, { color:'#e6d3b0', roughness:.8 });
    const root = R.group(), parts = [], part = (z, order) => { const g = R.group(root); parts.push({ g, z, order }); return g; }, rot = (g) => { g.rotateX(PI / 2); return g; };       // 旋盤の軸を z にそろえる
    const L = (p, m, par, seg = 128) => R.add(rot(lathe(T, p, seg)), m, par);
    /* --- 胴（動かない中心） --- */
    const mid = R.group(root); { L([[1.74, -.34], [2.0, -.34, .05], [2.06, -.2, .03], [2.06, .2, .03], [2.0, .34, .05], [1.74, .34], [1.74, -.34]], brushed, mid);
      const lug = [], lp = shape(T, [[1.55, .2], [1.95, .24], [2.3, .16], [2.6, -.08], [2.78, -.42], [2.74, -.52], [2.56, -.5], [2.3, -.36], [1.55, -.3]]); for (const sx of [-1, 1]) for (const sy of [-1, 1]) lug.push([plate(T, lp, .34, .055, 4), new T.Matrix4().makeBasis(new T.Vector3(0, sy, 0), new T.Vector3(0, 0, 1), new T.Vector3(sy, 0, 0)).setPosition(sx * 1.1 - sy * .17, 0, 0)]); R.add(merge(T, lug), steel, mid);
      const cr = shape(T, Array.from({ length:72 }, (_, i) => { const a = i / 72 * TAU, r = .25 + (i % 3 === 0 ? -.022 : .008); return [cos(a) * r, sin(a) * r]; })); const c = R.add(plate(T, cr, .3, .03, 2), steel, mid); c.rotation.y = PI / 2; c.position.x = 2.1; const c2 = R.add(new T.CylinderGeometry(.12, .12, .2, 24), steel, mid); c2.rotation.z = PI / 2; c2.position.x = 2.06;
      // 革のバンド：上下へ。ふちに縫い目
      for (const s of [1, -1]){ const n = 26, f = (t) => [1.95 + 4.6 * t, -.12 - 1.9 * t * t]; const g = loft(T, n, 28, (u, v, o) => { const [y, z] = f(u), w = lerp(.86, .74, u), a = v * TAU, ca = cos(a), sa = sin(a), e = .22; o[0] = Math.sign(ca) * pow(abs(ca), e) * w; o[1] = s * y; o[2] = z + Math.sign(sa) * pow(abs(sa), .55) * (.12 + .05 * (1 - pow(abs(o[0] / w), 4))); if (s < 0){ o[0] = -o[0]; } }); R.add(g, strapM, mid);
        const st = []; for (let i = 0; i < 26; i++) for (const q of [-1, 1]){ const u = (i + .8) / 27, [y, z] = f(u), w = lerp(.86, .74, u) - .1; st.push([new T.CapsuleGeometry(.018, .085, 3, 6), mtx(T, q * w, s * y, z + .137, -s * atan2(3.8 * u, 4.6) * 1, 0, .16 * q * s)]); } R.add(merge(T, st), thread, mid); } }
    /* --- 前へ出る物 --- */
    const gl = part(3.7, 0); L([[1.70, 0], [2.02, 0, .03], [2.02, .12, .05], [1.86, .27, .05], [1.70, .22, .02], [1.70, 0]], steel, gl).position.z = .33;
    { const m = new T.MeshPhysicalMaterial({ color:'#04100e', roughness:.02, metalness:0, transparent:true, opacity:.12, clearcoat:1, clearcoatRoughness:.01, depthWrite:false, envMapIntensity:5 }), g = R.add(rot(lathe(T, [[1.7, 0], [1.7, .1, .04], [1.2, .17], [.6, .2], [0, .21]], 96)), m, gl, false); g.position.z = .44; g.renderOrder = 5; }
    const hd = part(2.75, 1), hand = (len, w, z, m, tail = .3) => { const P = [0, len, 0, w, 0, 0, 0, -tail, 0, -w, 0, 0], t = .05, v = [[0, len, 0], [w, 0, 0], [0, -tail, 0], [-w, 0, 0]], pos = []; const top = [0, len * .02, t]; const rid = [[0, len, .012], [0, -tail, .012]]; const tri = (a, b, c) => pos.push(...a, ...b, ...c); tri([w, 0, 0], [0, len, .01], [0, 0, t]); tri([-w, 0, 0], [0, 0, t], [0, len, .01]); tri([w, 0, 0], [0, 0, t], [0, -tail, .01]); tri([-w, 0, 0], [0, -tail, .01], [0, 0, t]); tri([w, 0, 0], [0, -tail, 0], [0, len, 0]); tri([-w, 0, 0], [0, len, 0], [0, -tail, 0]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); const h = R.group(hd); h.position.z = z; R.add(g, m, h); return h; };
    const hH = hand(1.0, .085, .17, rose), hM = hand(1.48, .07, .23, rose), hS = hand(.36, .02, .155, rose, .12); hS.position.y = -.86; for (const [x, y, r, z] of [[0, 0, .085, .3], [0, -.86, .04, .2]]){ const c = R.add(new T.SphereGeometry(r, 20, 12, 0, TAU, 0, PI / 2), rose, hd); c.rotation.x = PI / 2; c.scale.y = .5; c.position.set(x, y, z - .02); }
    const dl = part(1.75, 2); { L([[0, -.06], [1.7, -.06, .01], [1.7, .06, .015], [0, .06]], dialM, dl, 160); const ix = []; for (let i = 0; i < 12; i++){ if (i === 6) continue; const a = PI / 2 - i / 12 * TAU, l = i % 3 ? .3 : .4, w = i % 3 ? .06 : .085, r = 1.49 - l / 2; ix.push([new S.G.RBox(l, w, .07, 2, .018), mtx(T, cos(a) * r, sin(a) * r, .09, 0, 0, a)]); if (!i) for (const q of [-.06, .06]) { ix.pop(); ix.push([new S.G.RBox(l, .075, .07, 2, .018), mtx(T, q, r, .09, 0, 0, a)]); if (q < 0) ix.push([new S.G.RBox(l, .075, .07, 2, .018), mtx(T, .06, r, .09, 0, 0, a)]); } } R.add(merge(T, ix), rose, dl); const s = L([[.43, 0], [.47, 0, .008], [.47, .035, .01], [.43, .035, .01], [.43, 0]], rose, dl, 64); s.position.set(0, -.86, .05); }
    /* --- 後ろへ出る物 --- */
    const GEAR = (r, n, m, par, x, y, z, o = {}) => { const g = R.group(par); g.position.set(x, y, z); const d = o.d || .07, dep = o.dep || TAU * r / n * .42, P = []; for (let i = 0; i < n; i++){ const a = i / n * TAU, w = TAU / n; if (o.esc) P.push([a, r - dep], [a + w * .62, r - dep * .8], [a + w * .78, r + dep * .5], [a + w * .86, r + dep * .5]); else P.push([a, r - dep], [a + w * .3, r - dep], [a + w * .42, r + dep * .6], [a + w * .5, r + dep], [a + w * .68, r + dep], [a + w * .78, r + dep * .6]); } const s = shape(T, P.map(([a, q]) => [cos(a) * q, sin(a) * q])); const sp = o.sp ?? 4, ri = r - dep - (o.rim || .09), hub = o.hub || .13; if (sp) for (let k = 0; k < sp; k++){ const a0 = k / sp * TAU, da = TAU / sp, wo = .045 / ri, wi = .045 / hub, h = []; for (let i = 0; i <= 10; i++){ const a = a0 + wo + (da - 2 * wo) * i / 10; h.push([cos(a) * ri, sin(a) * ri]); } for (let i = 6; i >= 0; i--){ const a = a0 + wi + (da - 2 * wi) * i / 6; h.push([cos(a) * hub, sin(a) * hub]); } s.holes.push(new T.Path(h.map(([X, Y]) => new T.Vector2(X, Y)))); }
      R.add(plate(T, s, d, .008, 1, 4), m, g); const ax = R.add(new T.CylinderGeometry(.035, .035, .34, 12), steel, g); ax.rotation.x = PI / 2; ax.position.z = -.14; if (o.pin){ const q = shape(T, Array.from({ length:24 }, (_, i) => { const a = i / 24 * TAU, rr = o.pin * (i % 3 ? 1.12 : .72); return [cos(a) * rr, sin(a) * rr]; })); R.add(plate(T, q, .16, .006, 1, 2), steel, g).position.z = o.pz ?? -.12; } return g; };
    const mp = part(-1.35, 3); { const s = shape(T, ring(96, 1.66), [circ(T, -.95, -.1, .56), circ(T, .25, .82, .16)]); R.add(plate(T, s, .13, .02, 2, 32), perl, mp).position.z = -.22; }
    const jewel = [], chat = [], jw = (x, y, z, r = .07) => { jewel.push([rot(lathe(T, [[.018, .03], [r, .03, .02], [r, -.02], [.018, -.02]], 24)), mtx(T, x, y, z)]); chat.push([rot(lathe(T, [[r, .02], [r + .012, .035, .008], [r + .04, .035, .01], [r + .045, 0]], 24)), mtx(T, x, y, z)]); };
    const tr = part(-3.3, 4), G1 = [.25, .82], C2 = [0, 0], G3 = [.55, -.62], G4 = [0, -.85], G5 = [-.47, -.68], BL = [-.95, -.1];
    const barrel = GEAR(.66, 72, brass, tr, ...G1, -.2, { sp:0, d:.09, dep:.022 }); L([[0, -.02], [.56, -.02], [.58, -.16, .02], [0, -.16]], brass, barrel, 72); L([[0, -.16], [.12, -.16], [.12, -.2, .01], [0, -.2]], steel, barrel, 32);
    { const P = []; for (let i = 0; i <= 220; i++){ const a = i / 220 * TAU * 6.5, r = .15 + .37 * i / 220; P.push([cos(a) * r, sin(a) * r, -.175]); } R.add(tube(T, P, .012, 320, 4), blue, barrel); }
    const w2 = GEAR(.70, 80, brass, tr, ...C2, -.16, { pin:.17, sp:5, pz:-.14 }), w3 = GEAR(.5, 64, brass, tr, ...G3, -.27, { pin:.12, sp:5, pz:-.14 }), w4 = GEAR(.42, 56, brass, tr, ...G4, -.16, { pin:.1, sp:4, pz:-.14 }), w5 = GEAR(.24, 15, steel, tr, ...G5, -.26, { esc:1, dep:.055, sp:3, rim:.035, hub:.06, d:.05, pin:.075, pz:-.14 });
    // てんぷ：重い輪とひげぜんまい。アンクル：左右に倒れて、1歯ずつ通す
    const bal = R.group(tr); bal.position.set(...BL, -.3); L([[.46, -.03], [.54, -.03, .012], [.54, .03, .012], [.46, .03, .012], [.46, -.03]], rose, bal, 96); { const sp = []; for (let k = 0; k < 3; k++) sp.push([new T.BoxGeometry(.48, .05, .03), mtx(T, cos(k * TAU / 3) * .23, sin(k * TAU / 3) * .23, 0, 0, 0, k * TAU / 3)]); for (let k = 0; k < 12; k++) sp.push([new T.CylinderGeometry(.026, .026, .05, 10), mtx(T, cos(k * TAU / 12) * .56, sin(k * TAU / 12) * .56, 0, 0, 0, k * TAU / 12 + PI / 2)]); R.add(merge(T, sp), rose, bal); const ax = R.add(new T.CylinderGeometry(.03, .03, .5, 12), steel, bal); ax.rotation.x = PI / 2; }
    const hs = R.group(bal), hsG = (() => { const P = []; for (let i = 0; i <= 200; i++){ const a = i / 200 * TAU * 7, r = .06 + .2 * i / 200; P.push([cos(a) * r, sin(a) * r, 0]); } return tube(T, P, .006, 300, 4); })(); R.add(hsG, blue, hs).position.z = -.1;
    const pal = R.group(tr); { const m = [(G5[0] * .52 + BL[0] * .48), (G5[1] * .52 + BL[1] * .48)]; pal.position.set(m[0], m[1], -.27); const a = atan2(BL[1] - G5[1], BL[0] - G5[0]); pal.userData.a = a; R.add(plate(T, shape(T, [[-.05, -.03], [-.12, -.2], [-.2, -.2], [-.13, .0], [-.2, .2], [-.12, .2], [-.05, .03], [.22, .018], [.27, .05], [.27, -.05], [.22, -.018]]), .05, .006, 1), steel, pal); for (const q of [-1, 1]){ const j = R.add(new T.BoxGeometry(.09, .035, .05), ruby, pal); j.position.set(-.19, q * .19, .03); j.rotation.z = q * .5; } }
    const br = part(-5.0, 5); { const arc = (cx, cy, r, a0, a1, n) => Array.from({ length:n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + cos(a) * r, cy + sin(a) * r]; });
      const s1 = shape(T, [...arc(0, 0, 1.62, -1.02, 2.35, 60), ...arc(-.62, .62, .5, 2.2, -.6, 16), ...arc(.05, -.2, .42, 1.2, -1.2, 14)], [circ(T, ...G1, .2), circ(T, 0, 0, .1), circ(T, ...G3, .1)]); R.add(plate(T, s1, .14, .035, 3, 32), stripe, br).position.z = -.42;
      const s2 = shape(T, [...arc(...G4, .22, .3, PI - .2, 12), ...arc(...G5, .2, 1.6, 3.4, 10), ...arc(0, 0, 1.62, -2.42, -1.2, 24)], [circ(T, ...G4, .09), circ(T, ...G5, .09)]); R.add(plate(T, s2, .14, .035, 3, 24), stripe, br).position.z = -.42;
      const s3 = shape(T, [...arc(...BL, .2, -1.2, 1.2, 14), ...arc(0, 0, 1.62, 2.62, 3.5, 20)], [circ(T, ...BL, .09)]); R.add(plate(T, s3, .13, .035, 3, 24), stripe, br).position.z = -.43;
      for (const p of [G1, C2, G3, G4, G5, BL]) jw(p[0], p[1], -.42); jewel.forEach(j => { j[1].multiply(mtx(T, 0, 0, 0, PI)); }); chat.forEach(j => { j[1].multiply(mtx(T, 0, 0, 0, PI)); }); R.add(merge(T, jewel), ruby, br); R.add(merge(T, chat), rose, br); }
    const sc = part(-5.75, 6); { const h = []; for (const [x, y] of [[1.25, .72], [.95, 1.1], [-.2, 1.42], [1.22, -.62], [.55, -1.32], [-.45, -1.32], [-1.38, .1], [-1.36, -.42]]){ const s = shape(T, ring(28, .1)); s.holes.length = 0; const a = noise(x * 9, y * 9) * 3; const c = cos(a), q = sin(a); h.push([rot(lathe(T, [[0, 0], [.1, 0, .012], [.1, .07], [.045, .07], [.045, .3], [0, .3]], 28)), mtx(T, x, y, -.46)]); h.push([new T.BoxGeometry(.21, .02, .012), mtx(T, x, y, -.467, 0, 0, a)]); } R.add(merge(T, h), blue, sc); }
    const cb = part(-6.6, 7); L([[1.45, -.44], [1.75, -.44, .03], [2.0, -.36, .03], [2.0, -.32], [1.45, -.32], [1.45, -.44]], brushed, cb); { const m = new T.MeshPhysicalMaterial({ color:'#e8f4f4', roughness:.02, transparent:true, opacity:.08, clearcoat:1, clearcoatRoughness:.02, depthWrite:false }), g = R.add(new T.CircleGeometry(1.46, 64), m, cb, false); g.rotation.y = PI; g.position.z = -.4; }
    // 動き
    const LOOP = 13, say = caption(S, '#13262b'), v3 = new T.Vector3(); let u = 0, beat = 0, esc = 0, bph = 0, seat = 0, was = 0; const small = R.nar, SP = small ? .78 : 1;
    const openOf = (i, t) => { const a = .5 + i * .16, b = 8.2 + (7 - i) * .2; return t < 6 ? ease.inOutCubic(inv(a, a + 1.7, t)) : 1 - ease.inOutCubic(inv(b, b + 1.35, t)); };
    S.sim = (dt) => { u = mod(u + dt, LOOP); bph += dt; const n = floor(bph * 5); if (n !== beat) beat = n; const f = bph * 5 - n; esc = (n + min(1, f / .28)) * PI / 15; seat *= exp(-7 * dt); const o = openOf(0, u); if (was > .004 && o <= .004 && u > 8) seat = 1; was = o; };
    S.frame = (dt) => { let all = 0; for (const p of parts){ const k = openOf(p.order, u); all = max(all, k); p.g.position.z = p.z * SP * k; }
      const k = track([[.35, 0], [3.1, 1, ease.inOutSine], [7.9, 1], [10.9, 0, ease.inOutSine]], u), slow = sin(u / LOOP * TAU) * .04; if (small) root.rotation.set(lerp(-.12, -1.12, k), lerp(.3, .30, k), lerp(0, PI / 2, k)); else root.rotation.set(lerp(-.1, -.2, k) , lerp(.38, 1.0, k) + slow, lerp(.06, .1, k)); root.position.set(small ? 0 : lerp(.9, .95, k), lerp(small ? -.3 : 0, small ? -.55 : 0, k), 0); root.scale.setScalar(1 - .012 * seat);
      // ほどけたら、時計の心臓（てんぷと歯車）へ寄る。橋にかくれない、斜め前から
      const z = ease.inOutSine(inv(4, 5.4, u)) * (1 - ease.inOutSine(inv(7.2, 8.4, u))); tr.getWorldPosition(v3); R.tgt.set(v3.x * z, v3.y * z, v3.z * z * .5); R.fov = R.C.fov * (small ? lerp(.86, 1.08, k) : lerp(.72, 1, k)) * lerp(1, small ? .55 : .42, z); R.U.ap.value = R.C.ap * lerp(1, .55, k) * (1 + z * 1.2);
      const G = esc; w5.rotation.z = -G; const w4r = G * .1 / .42; w4.rotation.z = w4r; w3.rotation.z = -w4r * .12 / .5; w2.rotation.z = w4r * .12 / .5 * .17 / .7 + 0; barrel.rotation.z = -w2.rotation.z * .2 / .66; hS.rotation.z = -w4r; hM.rotation.z = -(9.4 / 60) * TAU; hH.rotation.z = -(10 + 9.4 / 60) / 12 * TAU + TAU;
      const ph = bph * 5 * PI, B = sin(ph + .0) * 2.3; bal.rotation.z = B; hs.rotation.z = 0; hs.scale.setScalar(1 - .07 * sin(ph)); pal.rotation.z = pal.userData.a + (Math.sign(cos(ph)) || 1) * .13;
      R.W.environmentRotation.y = -.25 + k * .35 + .5 * sm(10.6, 12.4, u) * (1 - sm(12.4, 13, u)) ; R.focus = z > .02 ? v3.lerp(new T.Vector3(root.position.x, 0, 0), 1 - z) : v3.set(root.position.x, 0, lerp(.5, 0, k)); R.render(dt);
      say(all < .003 ? '閉じている時は、1つのかたまり' : u < 3.4 ? '前の物は前へ、後ろの物は後ろへ' : u < 8 ? '中の歯車は、止めずに動かしておく' : '奥から順に、元の場所へもどる'); };
  }, { sun:false, orbit:false, still:5, bg:'#9fb0b3', cls:'mx-d-product-strip', label:'緑の文字盤の腕時計が、ガラス・針・文字盤・歯車・橋・ねじ・裏ぶたの順に1本の軸にそって分かれ、また組み上がる' }),
  recipe:[['動く向き', '全部の部品が、文字盤に直角な1本の軸の上だけ。横へは散らさない'], ['すき間', '胴を0として、前へ 1.75（文字盤）・2.75（針）・3.7（ガラス）、後ろへ 1.35・3.3・5.0・5.75・6.6'], ['順番', '前から 0.16秒ずつ遅らせて、1つ1.7秒で開く。もどりは奥から 0.2秒ずつ、1つ1.35秒'], ['歯車', '1秒に5回きざむ。1回ごとに、がんぎ車が12度進む。ほかの歯車は、かみ合う大きさの比で回す'], ['カメラ', '画角16度 → 22度で全体 → 9度まで寄って歯車 → もどる。4.0〜8.4秒'], ['文字盤', '深い緑 #0a3d30。中心から放射にみがいた筋で、光の扇が2つ出る'], ['金属', '胴 粗さ.28〜.44のヘアライン、ふち .12の鏡面、橋は細い波のしま、ねじは青 #23479c'], ['1周', '13秒']],
  reduce:'全部の部品が軸にそって並んだ1枚で止めます。',
  prompt:`three.js で、架空の腕時計が1本の軸にそって分解し、また組み上がる場面を作ってください。ブランド名やロゴ、実在の時計の形は使いません。
・いちばん大事な決まり：部品は、文字盤に直角な1本の軸の上だけを動かす。回したり横へ散らしたりしない。
・部品（前から）：①ふちの金属とガラス ②針 ③文字盤 ④胴とバンド（動かさない） ⑤地板 ⑥歯車とてんぷ ⑦橋（ふたの役の板）と赤い石 ⑧青いねじ ⑨裏ぶた。
・形：胴は半径2の輪で、断面を旋盤（LatheGeometry）で作り、角を全部丸める。スマホでは全体を90度回し、バンドを左右へ逃がす。バンドを付ける足は、横から見て下へ曲がる形を押し出す。りゅうずに細かいみぞ。針は中央が高い三角の屋根の形。歯車は歯数を決めて歯を1枚ずつ作り、内側を抜いて4〜5本の腕を残す。橋は、曲線で切った板に0.035の面取りを付ける。革のバンドのふちに、短い縫い目を並べる。
・素材：胴はヘアライン（粗さ .28〜.44）、ふちは鏡面（.12）、歯車は真ちゅう #f0c878、橋は平行な細い帯ごとに法線を少し傾けたしま、地板は小さな丸いみがき跡を重ねる、石は赤 #c0163a、ねじは青 #23479c。文字盤は深い緑 #0a3d30 で、中心から放射の筋に光の扇を2つ出す。
・灯り：映りこみ用の部屋を自分で作る。左前に大きな白い面、右前に細長い白い面、右奥に暖かい大きな面、手前に黒い板。黒い板が金属に濃い線を作り、形が締まる。背景は青灰の紙で、中央だけ明るい。
・動き（1周13秒）：0〜0.5秒は閉じた姿。0.5秒から、前の部品から順に0.16秒ずつ遅らせて、1つ1.7秒（inOutCubic）で開く。同時に全体を約22度 → 57度へ回し、横から見える向きにする。4〜5.4秒で歯車へ寄り、7.2秒まで見せる。8.2秒から、奥の部品から順に0.2秒ずつ遅らせて閉じ、最後のガラスが付いた時に全体を1.2%だけ縮めてもどす。
・歯車はずっと動かす：1秒に5回、がんぎ車を12度ずつ止めながら進め、てんぷは左右に約130度ずつ振る。ほかの歯車の速さは、かみ合う半径の比で決める。
・スマホ：軸を縦に近い向きへ倒し、部品を上下に並べる。
・動きを減らす設定：全部開いた1枚で止める。`,
  code:`// 部品ごとに「どこまで離れるか」と「何番目か」だけを持たせる
const open = (i, t) => t < 6 ? inOutCubic(inv(.5 + i * .16, 2.2 + i * .16, t))
                             : 1 - inOutCubic(inv(8.2 + (7 - i) * .2, 9.55 + (7 - i) * .2, t));
parts.forEach(p => { p.group.position.z = p.distance * open(p.order, t); });  // 軸の上だけ
// 1秒に5回きざむ。1回の動きは0.28拍で終わり、あとは止まる
const n = Math.floor(t * 5), f = t * 5 - n;
escape.rotation.z = -(n + Math.min(1, f / .28)) * Math.PI / 15;` });
TABS.push({ id:'product', label:'物を見せる', icon:'◈',
  intro:'時計・靴・びん・茶器。商品を美しく見せるための、光と動きです。出てくる商品は、全部この辞典のための架空の物です。',
  sections:[ { title:'物を見せる', layout:'cards lg', items } ] });
const D = '2026年12月23日';
VD.annotate(TABS, {
});
})();
