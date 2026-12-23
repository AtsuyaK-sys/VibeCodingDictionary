/* 3Dの動き表現集 — 画面の中の立体
   立体を飾りではなく、答えを確かめる道具として使う画面の部品。角を曲がれるか、日が当たるか、前の人の頭で隠れるか、どれだけ場所を取るかを、
   絵に描いた形そのものから計算して、同じ値を文字でも出す。操作は本物の button・input。触るまでは自動で実演する。
   app() … 画面の土台（時計・実演・読み上げ）　cine() … 立体を写すカメラ（やわらかい影・すき間の影・色の調整。変わった時だけ描き直す） */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, rng, noise, fbm, Spring } = MX, PI = Math.PI, D2R = PI / 180, { sin, cos, tan, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, asin, acos } = Math;
const P = 'mx-d-ui', IT = {}, NOTE = {}, CK = '2026年12月23日';
const $ = (r, s) => r.querySelector(s), $$ = (r, s) => [...r.querySelectorAll(s)];
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lines = (...a) => a.filter(Boolean).map(x => `<span>${x}</span>`).join('');   // 文ごとに折り返す
const yen = (n) => round(n).toLocaleString('ja-JP');
const text = (e, s) => { if (e._t !== s){ e._t = s; e.textContent = s; } }, html = (e, s) => { if (e._t !== s){ e._t = s; e.innerHTML = s; } };

/* ---- 画面の土台 ----
   S.go(名前, ミリ秒, (0〜1)=>{}, {ease, delay, done}) … 同じ名前で呼び直すと、前の動きを捨てて今の位置から始める
   S.sim(dt) … 計算。まだ動いているなら true を返す　S.draw() … 立体と文字を今の値に合わせる
   S.set() … 値が変わった時に呼ぶ。動きを減らす設定では、その場で終わりまで計算して結果だけを見せる
   S.auto = [[秒, 関数], …], S.period … 触るまでくり返す実演　S.tap(要素, 関数, {drag}) … 丸い印が動いて押す */
function app(el, name, label, keys, body, build){
  const root = document.createElement('div'), rm = MX.still(), tw = new Map(); root.className = `${P} ${P}-${name}`; root.setAttribute('role', 'group'); root.setAttribute('aria-label', label);
  root.innerHTML = `<div class="${P}-app"><div class="${P}-gl" aria-hidden="true"></div>${body}<i class="${P}-ghost" aria-hidden="true"></i><p class="${P}-live" aria-live="polite"></p></div><div class="${P}-bar"><span></span><button type="button">実演をもう一度</button></div>`;
  el.append(root);
  const box = root.firstElementChild, bar = root.lastElementChild, gl = $(box, `.${P}-gl`), ghost = $(box, `.${P}-ghost`), live = $(box, `.${P}-live`); let me = null, at = 0, ai = 0, sayT = 0;
  const S = { box, gl, t:0, rm, sim:null, draw:null, auto:null, period:12, byUser:rm, small:box.clientWidth < 600, dirty:true,
    go(k, ms, fn, o = {}){ tw.set(k, { t:-(o.delay || 0) / 1000, d:max(ms, 1) / 1000, fn, e:o.ease || ease.inOutCubic, done:o.done }); }, stop(k){ tw.delete(k); }, busy:(k) => tw.has(k),
    say(s){ if (!S.byUser) return; clearTimeout(sayT); sayT = setTimeout(() => { live.textContent = s; }, 350); },   // つまみを動かしている間は読み上げず、止まってから1回だけ
    set(){ S.dirty = true; if (!rm) return; for (let i = 0; i < 2400; i++) if (!step(1 / 60) && !tw.size) break; if (me) me.adv(0); },
    tap(target, fn, o = {}){ const a = { x:ghost._x ?? box.clientWidth * .6, y:ghost._y ?? box.clientHeight * .9 }, el = () => typeof target === 'function' ? target() : target, at = () => { const r = el().getBoundingClientRect(), b = box.getBoundingClientRect(); let x = o.x ?? .5; if (el().type === 'range'){ const e = el(), k = (e.value - e.min) / (e.max - e.min); x = (12 + k * (r.width - 24)) / r.width; } return [r.left - b.left + r.width * x, r.top - b.top + r.height * (o.y ?? .5)]; };
      const off = () => S.go('ghost', 500, (k) => place(ghost._x, ghost._y, 1 - k, 1), { delay:o.drag ? 200 : 400 });
      S.go('ghost', 420, (k) => { const [x, y] = at(); place(lerp(a.x, x, k), lerp(a.y, y, k), min(1, k * 4), 1); }, { done(){ if (o.drag){ S.go('press', o.ms || 1500, (k) => { o.drag(k); const [x, y] = at(); place(x, y, 1, .74); }, { ease:o.ease || ease.inOutSine, done(){ if (fn) fn(); off(); } }); return; }
        S.go('press', 200, (k) => { const [x, y] = at(); place(x, y, 1, 1 - .3 * sin(PI * pow(k, .6))); }, { ease:ease.linear, done:off }); if (fn) fn(); } }); },
    slide(e, to, ms){ return () => { let a; S.tap(e, null, { ms, drag(k){ a ??= +e.value; put(e, lerp(a, to, k)); } }); }; } };   // 実演：つまみを今の値から to まで動かす
  const put = S.put = (e, v) => { const s = +e.step || 1; v = round((clamp(v, +e.min, +e.max) - e.min) / s) * s + +e.min; if (+e.value === v) return; e.value = v; e.dispatchEvent(new Event('input', { bubbles:true })); };
  function place(x, y, o, s){ ghost._x = x; ghost._y = y; ghost.style.opacity = o; ghost.style.transform = `translate(${x}px, ${y}px) scale(${s})`; }
  function step(dt){
    S.t += dt; let on = false;
    if (S.auto && !S.byUser){ at += dt; while (ai < S.auto.length && at >= S.auto[ai][0]) S.auto[ai++][1](); if (at >= S.period){ at = 0; ai = 0; } }
    for (const [k, w] of [...tw]){ if (k !== 'ghost') on = true; w.t += dt; if (w.t < 0) continue; const u = min(1, w.t / w.d); w.fn(w.e(u), u); if (u >= 1 && tw.get(k) === w){ tw.delete(k); if (w.done) w.done(); } }
    if (S.sim && S.sim(dt)) on = true; if (on) S.dirty = true; return on;
  }
  const msg = () => { $(bar, 'span').textContent = rm ? '動きを減らす設定です。操作すると、結果だけがすぐ変わります。' : S.byUser ? keys : '自動で実演中。触ると止まり、自分で動かせます。'; $(bar, 'button').hidden = rm || !S.byUser; };
  const take = (e) => { if (S.byUser || (e.type === 'keydown' && e.key === 'Tab')) return; S.byUser = true; ['ghost', 'press'].forEach(k => tw.delete(k)); ghost.style.opacity = 0; if (S.taken) S.taken(); msg(); };
  ['pointerdown', 'keydown', 'focusin'].forEach(t => box.addEventListener(t, take, { capture:true, passive:true }));
  $(bar, 'button').onclick = () => { S.byUser = false; at = 0; ai = 0; if (S.reset) S.reset(); S.dirty = true; msg(); };
  msg(); const ui = $$(box, 'button, input, fieldset'); ui.forEach(b => { b._d = b.disabled; b.disabled = true; });   // 立体ができるまでは押せない
  const stop = MX.view3(gl, (V) => { S.v = V; S.T = V.T; S.w = box.clientWidth; S.h = box.clientHeight; build(S); ui.forEach(b => { b.disabled = b._d; });
    V.sim = (dt) => step(dt); V.frame = () => { if (S.draw) S.draw(); if (S.R) S.R.render(S.dirty); S.dirty = false; }; if (rm) for (let i = 0; i < 2400; i++) if (!step(1 / 60) && !tw.size) break;
    me = [...MX._live].find(m => gl.contains(m.box)); }, { orbit:false, sun:false, floor:false, env:0, still:0 });
  return () => { clearTimeout(sayT); stop(); if (S.free) S.free(); };
}
// 押しっぱなしの Enter・Space を1回と数える
const once = (...b) => b.forEach(x => x.addEventListener('keydown', (e) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); }));
let uid = 0;
// つまみ1つの HTML。[名前, 見出し, 最小, 最大, 刻み, 初期値]
const slider = (k, l, a, b, s, v) => { const id = `${P}-${++uid}`; return `<div class="sl"><label for="${id}">${l}</label><output for="${id}"></output><input type="range" id="${id}" data-k="${k}" min="${a}" max="${b}" step="${s}" value="${v}"></div>`; };
// 1つだけ選ぶ札（本物の radio）。items:[[値, 見出し], …]
const radios = (k, l, items, v) => { const n = `${P}-r${++uid}`; return `<fieldset class="rd" data-k="${k}"><legend>${l}</legend><div>${items.map(([x, t]) => `<label><input type="radio" name="${n}" value="${x}"${x === v ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`; };

/* ---- 立体を写す部品 ---- */
const NOISE = `
float h1(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb2(vec2 p){ return n2(p) * .5 + n2(p * 2.03 + 7.1) * .27 + n2(p * 4.1 + 3.7) * .15 + n2(p * 8.3 + 1.3) * .08; }
float fb3(vec3 p){ return n3(p) * .5 + n3(p * 2.03 + 7.1) * .27 + n3(p * 4.1 + 3.7) * .15 + n3(p * 8.3 + 1.3) * .08; }
`;
const IGN = 'float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }';
// 面の灯りの影：さえぎる物から離れるほど、影のふちがやわらかくなる
const SOFT = `
#ifdef USE_SHADOWMAP
${IGN}
float getShadow(sampler2D m, vec2 ms, float inten, float bias, float rad, vec4 c){ c.xyz /= c.w; if (c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1. || c.z > 1.) return 1.;
  vec3 dx = dFdx(c.xyz), dy = dFdy(c.xyz); float det = dx.x * dy.y - dx.y * dy.x; vec2 g = abs(det) < 1e-12 ? vec2(0.) : vec2(dy.y * dx.z - dx.y * dy.z, dx.x * dy.z - dy.x * dx.z) / det; g = clamp(g, -3., 3.);
  float a = ign(gl_FragCoord.xy) * 6.2832, zs = 0., n = 0., R = clamp(rad * .55, 2. / ms.x, .09), tx = 1.2 / ms.x;
  for (int i = 0; i < 16; i++){ float r = sqrt((float(i) + .5) / 16.), t = float(i) * 2.39996 + a; vec2 o = vec2(cos(t), sin(t)) * r * R; float z = unpackRGBAToDepth(texture2D(m, c.xy + o)); if (z < c.z + bias + min(0., dot(g, o)) - abs(dot(g, o)) * .15){ zs += z; n += 1.; } }
  if (n < .5) return 1.; float w = clamp(rad * (c.z - zs / n) / max(zs / n, .05), tx, R), s = 0.;
  for (int i = 0; i < 26; i++){ float r = sqrt((float(i) + .5) / 26.), t = float(i) * 2.39996 + a; vec2 o = vec2(cos(t), sin(t)) * r * w; s += step(c.z + bias + min(0., dot(g, o)) - abs(dot(g, o)) * .1, unpackRGBAToDepth(texture2D(m, c.xy + o))); }
  return mix(1., s / 26., inten * smoothstep(0., 4., n)); }
#endif
`;
const BUMP = 'vec3 bumpN(vec3 n, float h){ vec3 p = -vViewPosition, sx = dFdx(p), sy = dFdy(p), r1 = cross(sy, n), r2 = cross(n, sx); float d = dot(sx, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * n - g); }';
let uidM = 0;
// 素材。o：MeshPhysicalMaterial の値。x：{ pars, color, rough, normal, glow, last, vpars, vpos } に GLSL を書くと、木目・傷・布目を式で足せる（vO＝物の中の場所、vU＝uv、vW＝世界の場所、vON＝物の中の向き）
const skin = (S, o, x = {}) => { const { T } = S, phys = ['clearcoat', 'sheen', 'iridescence', 'anisotropy', 'specularIntensity', 'ior'].some(k => k in o), m = new T[phys ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial'](o), id = 'mxdu' + (++uidM); m.customProgramCacheKey = () => id;
  const ty = (v) => v && v.isTexture ? 'sampler2D' : v && v.isVector4 ? 'vec4' : v && (v.isColor || v.isVector3) ? 'vec3' : v && v.isVector2 ? 'vec2' : 'float';
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, x.uniforms || {}); const un = Object.entries(x.uniforms || {}).map(([k, u]) => `uniform ${ty(u.value)} ${k};`).join('\n');
    s.vertexShader = 'varying vec3 vO, vW, vON; varying vec2 vU;\n' + un + '\n' + (x.vpars || '') + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position; vON = normal; vU = uv;' + (x.vpos || '')).replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 q = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nq = instanceMatrix * q;\n#endif\nvW = (modelMatrix * q).xyz; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vO, vW, vON; varying vec2 vU;\n' + un + '\n').replace('#include <shadowmap_pars_fragment>', T.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow( sampler2D', 'float getShadowStd( sampler2D') + SOFT + BUMP + NOISE + (x.pars || ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (x.color ? `{ ${x.color} }` : '')).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (x.rough ? `{ ${x.rough} }` : '')).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (x.normal ? `{ ${x.normal} }` : ''))
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (x.glow ? `{ ${x.glow} }` : '')).replace('#include <opaque_fragment>', (x.last ? `{ ${x.last} }\n` : '') + '#include <opaque_fragment>'); };
  return m; };
// 映りこみと、まわりの明るさのもとになる部屋。lamps:[[x,y,z, 幅,高さ, 色, 強さ, ふちのぼけ 0〜1], …]
const room = (S, top, low, lamps) => { const { T } = S, r = S.v.G.r, es = new T.Scene(), pm = new T.PMREMGenerator(r);
  es.add(new T.Mesh(new T.SphereGeometry(50, 32, 24), new T.ShaderMaterial({ side:T.BackSide, uniforms:{ a:{ value:new T.Color(top) }, b:{ value:new T.Color(low) } }, vertexShader:'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:'varying vec3 p; uniform vec3 a, b; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-.35, .6, normalize(p).y)), 1.); }' })));
  for (const [x, y, z, w, h, c, k, f = .5] of lamps){ const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ side:T.DoubleSide, transparent:true, depthWrite:false, uniforms:{ c:{ value:new T.Color(c).multiplyScalar(k) }, f:{ value:f } }, vertexShader:'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:'varying vec2 u; uniform vec3 c; uniform float f; void main(){ vec2 e = smoothstep(vec2(1.), vec2(1. - f - .01), abs(u)); gl_FragColor = vec4(c * (1. - .35 * dot(u, u) * f), e.x * e.y); }' })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); }
  const rt = pm.fromScene(es, 0, .1, 100); pm.dispose(); es.traverse(o => { if (o.geometry){ o.geometry.dispose(); o.material.dispose(); } }); S.v.offs.push(() => rt.dispose()); return rt.texture; };
/* カメラと灯り。o：fov・pos・tgt・shift（主役を画面のどこへ寄せるか。[.2, 0] で右へ2割）、nar（スマホの時のそれ）、
   key（強い灯り：at・to・color・k・soft（灯りの大きさ）・box（影を計算する広さ）・map）、env・envK、ap・maxB（ピントの外のぼけ）、ao（すき間の影の半径と強さ）、exp・vig・glow・sat・bg */
const cine = (S, o) => { const { T } = S, V = S.v, r = V.G.r, W = new T.Scene(), nar = S.small, C = { ...o, ...(nar ? o.nar : 0) }, cam = new T.PerspectiveCamera(C.fov, V.asp, C.near || .1, C.far || 60), q0 = min(1, sqrt(1.5e6 / (V.cv.width * V.cv.height))), pw = round(V.cv.width * q0), ph = round(V.cv.height * q0), pos = new T.Vector3(...C.pos), tgt = new T.Vector3(...C.tgt);
  W.environment = o.env; W.environmentIntensity = o.envK ?? 1; if (o.bg) W.background = new T.Color(o.bg);
  const k = o.key, L = new T.DirectionalLight(k.color, k.k), b = k.box || 3; L.position.set(...k.at); if (k.to) L.target.position.set(...k.to); L.castShadow = true; L.shadow.mapSize.set(k.map || 2048, k.map || 2048); const D = L.position.distanceTo(L.target.position); Object.assign(L.shadow.camera, { left:-b, right:b, top:b, bottom:-b, near:max(.1, D - b * 2.2), far:D + b * 2.2 }); L.shadow.bias = -(k.bias ?? .0012); L.shadow.normalBias = k.nb ?? .012; L.shadow.radius = k.soft ?? .5; W.add(L, L.target);
  const rt = new T.WebGLRenderTarget(pw, ph, { type:T.HalfFloatType, samples:4, generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter, magFilter:T.LinearFilter, depthTexture:new T.DepthTexture(pw, ph, T.FloatType) }), at = new T.WebGLRenderTarget(pw, ph, { depthBuffer:false }), out = new T.WebGLRenderTarget(pw, ph, { depthBuffer:false });
  const Q = new T.PlaneGeometry(2, 2), VS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', ao = C.ao || [.12, 1], U = { tC:{ value:rt.texture }, tD:{ value:rt.depthTexture }, tA:{ value:at.texture }, px:{ value:new T.Vector2(1 / pw, 1 / ph) }, cam:{ value:new T.Vector4() }, off:{ value:new T.Vector2() }, foc:{ value:5 }, ap:{ value:C.ap ?? 0 }, mb:{ value:(C.maxB || 8) * ph / 460 }, ex:{ value:C.exp ?? 1 }, vig:{ value:C.vig ?? .2 }, gl:{ value:C.glow ?? .04 }, sat:{ value:C.sat ?? 1 }, aoR:{ value:ao[0] }, aoK:{ value:ao[1] } };
  const LIN = 'uniform sampler2D tD; uniform vec4 cam; uniform vec2 px, off; float lin(vec2 u){ float z = texture2D(tD, u).x; return cam.x * cam.y / (cam.y - z * (cam.y - cam.x)); }', full = (m) => { const s = new T.Scene(), q = new T.Mesh(Q, m); q.frustumCulled = false; s.add(q); return s; };
  const aoM = new T.ShaderMaterial({ uniforms:U, depthTest:false, depthWrite:false, vertexShader:VS, fragmentShader:`varying vec2 v; uniform float aoR, aoK; ${LIN}
    vec3 vp(vec2 u){ return vec3((u * 2. - 1. + off) * cam.zw, 1.) * lin(u); }
    void main(){ vec3 P = vp(v); vec2 e = px; vec3 a = vp(v + vec2(e.x, 0.)) - P, a2 = P - vp(v - vec2(e.x, 0.)), b = vp(v + vec2(0., e.y)) - P, b2 = P - vp(v - vec2(0., e.y)); if (abs(a2.z) < abs(a.z)) a = a2; if (abs(b2.z) < abs(b.z)) b = b2; vec3 n = normalize(cross(b, a)); if (dot(n, P) > 0.) n = -n;
      vec2 q = mod(floor(gl_FragCoord.xy), 4.); float j = (q.x * 4. + q.y + .5) / 16., an = fract(j * 7.13) * 6.2832, s = 0.; float R = aoR / (P.z * cam.w) * .5; vec2 as = vec2(px.x / px.y, 1.);
      for (int i = 0; i < 12; i++){ float t = (float(i) + fract(j * 3.7)) / 12.; float th = float(i) * 2.39996 + an; vec2 u = v + vec2(cos(th), sin(th)) * R * t * as; vec3 d = vp(u) - P; float dd = dot(d, d); s += max(0., dot(d, n) - P.z * .0016) / (dd + aoR * aoR * .07) * smoothstep(aoR * aoR * 1.6, 0., dd); }
      gl_FragColor = vec4(pow(clamp(1. - s * aoR * aoK * .27, 0., 1.), 1.5)); }` }), aoS = full(aoM);
  const M = new T.ShaderMaterial({ uniforms:U, depthTest:false, depthWrite:false, vertexShader:VS, fragmentShader:`varying vec2 v; uniform sampler2D tC, tA; uniform float foc, ap, mb, ex, vig, gl, sat; ${LIN} ${IGN}
    float coc(float z){ return clamp(ap * (z - foc) / z / px.y * .01, -mb, mb); }
    vec3 smp(vec2 u){ return min(texture2D(tC, u).rgb, vec3(24.)); }
    vec3 neutral(vec3 c){ float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .76) return c; float d = .24, np = 1. - d * d / (p + d - .76); c *= np / p; float g = 1. - 1. / (.15 * (p - np) + 1.); return mix(c, vec3(np), g); }
    void main(){ float z0 = lin(v), c0 = abs(coc(z0)); vec3 c = smp(v); float tot = 1.;
      if (ap > 0.){ float rad = 1., an = ign(gl_FragCoord.xy) * 6.2832, st = max(.8, mb * mb / 70.); for (int i = 0; i < 60; i++){ if (rad > mb) break; vec2 u = v + vec2(cos(an), sin(an)) * rad * px; float z = lin(u), k = abs(coc(z)); if (z > z0) k = min(k, c0 * 2.); float w = smoothstep(rad - .5 - st * .3, rad + .5 + st * .2, k); c += mix(c / tot, smp(u), w); tot += 1.; an += 2.39996; rad += st / rad; } c /= tot; }
      float a = 0.; vec2 e = px * 2.; for (int i = -1; i < 3; i++) for (int j = -1; j < 3; j++) a += texture2D(tA, v + (vec2(i, j) - .5) * e + px * .5).x; a /= 16.; a = mix(a, 1., smoothstep(1.5, 4., max(c.r, max(c.g, c.b))) * .7 + min(.6, c0 / mb * .6)); c *= a;
      vec3 g = vec3(0.); for (int i = 0; i < 6; i++){ float t = float(i) * 1.0472; vec2 d = vec2(cos(t), sin(t)); g += max(textureLod(tC, v + d * px * 9., 3.).rgb - .9, 0.) * .6 + max(textureLod(tC, v + d * px * 26., 4.5).rgb - .9, 0.) * .4; } c += g / 6. * gl * 4.;
      vec2 q = v - .5; c *= ex * (1. - vig * smoothstep(.15, .95, dot(q, q) * 2.4)); c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, sat); c = neutral(max(c, 0.));
      c = mix(12.92 * c, 1.055 * pow(max(c, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (ign(gl_FragCoord.xy + 17.) - .5) / 255.; gl_FragColor = vec4(c, 1.); }` }), mS = full(M);
  const cp = new T.ShaderMaterial({ uniforms:{ t:{ value:out.texture } }, depthTest:false, depthWrite:false, vertexShader:VS, fragmentShader:'varying vec2 v; uniform sampler2D t; void main(){ gl_FragColor = texture2D(t, v); }' }), cq = new T.Mesh(Q, cp); cq.frustumCulled = false; V.scene.add(cq); V.tone = T.NoToneMapping;
  V.offs.push(() => { rt.dispose(); rt.depthTexture.dispose(); at.dispose(); out.dispose(); aoM.dispose(); M.dispose(); L.dispose(); W.traverse(x => { if (x.isInstancedMesh) x.dispose(); if (x.geometry) x.geometry.dispose(); [].concat(x.material || []).forEach(m => m.dispose()); }); });
  const v0 = new T.Vector3(), R = S.R = { W, L, cam, pos, tgt, U, nar, C, fov:C.fov, focus:null, shift:C.shift || [0, 0],
    add(g, m, p, sh = true){ const x = new T.Mesh(g, m); x.castShadow = sh; x.receiveShadow = true; (p || W).add(x); return x; }, group(p){ const g = new T.Group(); (p || W).add(g); return g; },
    many(g, m, n, p, sh = true){ const x = new T.InstancedMesh(g, m, n); x.castShadow = sh; x.receiveShadow = true; x.frustumCulled = false; (p || W).add(x); return x; },
    look(){ cam.fov = R.fov; const [sx, sy] = R.shift; if (sx || sy) cam.setViewOffset(pw, ph, -sx * pw, sy * ph, pw, ph); cam.updateProjectionMatrix(); cam.position.copy(pos); cam.lookAt(tgt); cam.updateMatrixWorld(); },
    // 立体の中の点が、画面（.app）の何 px に見えるか
    at(x, y, z){ v0.set(x, y, z).project(cam); return [(v0.x + 1) / 2 * S.gl.clientWidth, (1 - v0.y) / 2 * S.gl.clientHeight, v0.z]; },
    render(dirty){ if (!dirty) return; R.look(); const pe = cam.projectionMatrix.elements; U.cam.value.set(cam.near, cam.far, 1 / pe[0], 1 / pe[5]); U.off.value.set(pe[8], pe[9]); v0.copy(R.focus || tgt).applyMatrix4(cam.matrixWorldInverse); U.foc.value = -v0.z;
      const tm = r.toneMapping; r.toneMapping = T.NoToneMapping; r.setScissorTest(false); r.setClearColor(0, 1); r.setRenderTarget(rt); r.clear(); r.render(W, cam); r.setRenderTarget(at); r.render(aoS, cam); r.setRenderTarget(out); r.render(mS, cam); r.setRenderTarget(null); r.toneMapping = tm; } };
  R.look(); return R; };
// 形の道具：断面 [[半径, 高さ, 角の丸み], …] を回す
const lathe = (T, p, seg = 96, a0 = 0, a1 = TAU) => { const P = []; p.forEach(([x, y, r], i) => { const a = p[i - 1], b = p[i + 1]; if (!r || !a || !b){ P.push(new T.Vector2(x, y)); return; } const d1 = hypot(a[0] - x, a[1] - y), d2 = hypot(b[0] - x, b[1] - y), q = min(r, d1 * .4, d2 * .4), x0 = x + (a[0] - x) / d1 * q, y0 = y + (a[1] - y) / d1 * q, x1 = x + (b[0] - x) / d2 * q, y1 = y + (b[1] - y) / d2 * q, e = .22; P.push(new T.Vector2(x0 + (a[0] - x) / d1 * q * e, y0 + (a[1] - y) / d1 * q * e)); for (let k = 0; k <= 5; k++){ const t = k / 5, u = 1 - t; P.push(new T.Vector2(u * u * x0 + 2 * u * t * x + t * t * x1, u * u * y0 + 2 * u * t * y + t * t * y1)); } P.push(new T.Vector2(x1 + (b[0] - x) / d2 * q * e, y1 + (b[1] - y) / d2 * q * e)); }); return new T.LatheGeometry(P, seg, a0, a1 - a0); };
const shape = (T, pts, holes = []) => { const s = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))); holes.forEach(h => s.holes.push(new T.Path(h.map(([x, y]) => new T.Vector2(x, y))))); return s; };
const rr = (T, x, y, w, h, r) => { const s = new T.Shape(); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, PI / 2, PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, PI, PI * 1.5); return s; };   // 角の丸い四角
const plate = (T, s, d, bev = .01, seg = 2, cs = 24) => { const g = new T.ExtrudeGeometry(s, { depth:max(.0001, d - bev * 2), bevelEnabled:bev > 0, bevelThickness:bev, bevelSize:bev, bevelOffset:-bev, bevelSegments:seg, curveSegments:cs }); g.translate(0, 0, bev); return g; };
const rbox = (S, a, b, c, r = .02, seg = 3) => new S.v.G.RBox(a, b, c, seg, min(r, a / 2.01, b / 2.01, c / 2.01));
// 動かない部品を1つの形にまとめる。list:[[形, Matrix4 か null], …]
const merge = (T, list) => { const P = [], N = [], U = [], I = []; let b = 0; for (const [g, m] of list){ if (m) g.applyMatrix4(m); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++){ P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); } if (g.index) for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + b); else for (let i = 0; i < p.count; i++) I.push(i + b); b += p.count; g.dispose(); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); return G; };
const mtx = (T, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(...(Array.isArray(s) ? s : [s, s, s])));
// 断面（輪）を並べて皮を張る。f(u, v, out)：u は長さの向き 0〜1、v は輪の向き 0〜1
const loft = (T, nu, nv, f, closed = true) => { const P = new Float32Array((nu + 1) * (nv + 1) * 3), U = new Float32Array((nu + 1) * (nv + 1) * 2), I = [], o = [0, 0, 0]; for (let i = 0, k = 0; i <= nu; i++) for (let j = 0; j <= nv; j++, k++){ f(i / nu, j / nv, o); P.set(o, k * 3); U[k * 2] = i / nu; U[k * 2 + 1] = j / nv; if (i < nu && j < nv){ const a = k, b = k + nv + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); if (closed){ const n = g.attributes.normal; for (let i = 0; i <= nu; i++){ const a = i * (nv + 1), b = a + nv, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } } return g; };
const tube = (T, pts, r, n = 40, m = 10, closed = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed), n, r, m, closed);

/* ---- 形の道具（この下の見本で使い回す） ---- */
// 角の丸い箱。角の丸みを変えずに、幅・高さ・奥行きだけを伸び縮みさせる
const sbox = (S, R, mat, r, parent) => { const g = rbox(S, 1, 1, 1, r, 4), b = g.attributes.position.array.slice(), m = R.add(g, mat, parent); m.size = (a, h, d) => { const p = g.attributes.position.array, H = [a, h, d]; for (let i = 0; i < p.length; i++){ const v = b[i]; p[i] = Math.sign(v) * (H[i % 3] / 2 - (.5 - abs(v))); } g.attributes.position.needsUpdate = true; g.computeBoundingSphere(); return m; }; return m; };
// ふくらんだクッション（角の丸い箱と玉の中間の形）。e が小さいほど箱に近い
const puff = (T, e = .32, e2 = .42) => { const pw = (v, k) => Math.sign(v) * pow(abs(v), k); return loft(T, 26, 56, (u, v, o) => { const a = (u - .5) * PI, b = v * TAU, c = pw(cos(a), e2); o[0] = c * pw(cos(b), e) / 2; o[1] = pw(sin(a), e2) / 2; o[2] = -c * pw(sin(b), e) / 2; }); };

/* ================= 角を曲がれるか、運んでみるソファ =================
   床に落とした形（長い辺 a・短い辺 b の四角）が、幅 w の廊下の直角の角を通れるかを計算する。
   ・向きを変えずに横へずらす … 長い辺が廊下に入ればよい。あまりは w−a
   ・外がわの2つの壁にそわせて t 度回す … 内がわの角までの距離は w·sin t＋w·cos t−a·sin t·cos t。45度でいちばん狭く、あまりは w×1.414−a÷2−b
   立てる時は、床の形が「奥行き×高さ」になる。ただし、起こす途中の対角線が天井より低いこと */
const SOFA = `<div class="side"><p class="ttl">ソファは廊下の角を曲がれるか</p><p class="num"></p><p class="msg"></p>
${radios('up', '運び方', [['0', 'そのまま'], ['1', '立てる']], '0')}${slider('L', 'ソファの長さ', 120, 240, 5, 180)}${slider('d', 'ソファの奥行き', 65, 110, 5, 80)}${slider('w', '廊下の幅', 70, 130, 5, 90)}
<button type="button" class="go">入口から運んでみる</button></div><svg class="ov" aria-hidden="true"></svg><div class="loupe" aria-hidden="true"><svg viewBox="-60 -60 120 120"><polygon class="so"/><path class="wa" d="M0 0H90V90H0Z"/><path class="gap"/></svg><b></b></div>`;
function sofa(el){ return app(el, 'sofa', 'ソファが廊下の角を曲がれるか確かめる画面', '変えると、いちばん狭い所で止まります。', SOFA, (S) => {
  const { T } = S, q = (k) => $(S.box, `input[data-k=${k}]`), out = (k) => q(k).previousElementSibling, ups = $$(S.box, '[data-k=up] input'), num = $(S.box, '.num'), msg = $(S.box, '.msg'), go = $(S.box, '.go'), ov = $(S.box, '.ov'), lp = $(S.box, '.loupe'), lb = $(lp, 'b'), so = $(lp, '.so'), gp = $(lp, '.gap');
  const env = room(S, '#eaf0f6', '#cfc6b8', [[-7, 6, 4, 8, 7, '#fff4e4', 5, .6], [6, 5, -6, 7, 5, '#cfe0f5', 2.2, .6], [0, 10, 0, 9, 9, '#ffffff', 2, .8]]);
  const R = cine(S, { bg:'#8fa3b3', fov:18, pos:[3.3, 9.6, 9.9], tgt:[.42, .12, .2], shift:[.155, .01], nar:{ fov:20.5, pos:[3.1, 10.8, 9.6], tgt:[.42, 0, .1], shift:[0, 0], vig:.05 }, env, envK:.74, key:{ at:[-3.6, 6.4, 4.2], color:'#fff0da', k:2.5, soft:.2, box:4.2, bias:.0009 }, ao:[.3, .85], exp:1.04, vig:.14, near:1, far:40 });
  const uw = { value:1 }, XR = 2.35, ZR = 1.75, H = .58, TH = .11, HT = .8, CEIL = 2.4;
  const table = skin(S, { color:'#8fa3b3', roughness:.9 }, { color:'diffuseColor.rgb *= .97 + .05 * fb2(vW.xz * 3.);' }), plaster = skin(S, { color:'#f6f2ea', roughness:.88 }, { color:'diffuseColor.rgb *= .965 + .05 * fb2(vW.xz * 9. + vW.y * 7.);' }), cut = skin(S, { color:'#33445a', roughness:.7 });
  const fl = skin(S, { color:'#efe9de', roughness:.62 }, { uniforms:{ uw }, color:`vec2 p = vW.xz; bool a = p.y > -uw && p.y < 0. && p.x > -uw, b = p.x > -uw && p.x < 0. && p.y > -uw; if (a || b){ vec2 q = p.y < 0. ? p.yx : p; float k = floor(q.x / .13), o = h2(vec2(k, 3.)) * 1.3, j = floor((q.y + o) / 1.1); float g = h2(vec2(k, j)); vec3 c = mix(vec3(.62,.43,.27), vec3(.74,.55,.36), g); c *= .9 + .2 * n2(vec2(q.x * 70., q.y * 4. + g * 40.)); float e = min(fract(q.x / .13), 1. - fract(q.x / .13)) * .13; c *= mix(.62, 1., smoothstep(.0, .006, e)); diffuseColor.rgb = c; }` });
  { const g = new T.PlaneGeometry(60, 60); g.rotateX(-PI / 2); R.add(g, table).position.y = -.16; }
  const base = R.add(rbox(S, XR + 1.62, .15, ZR + 1.62, .02), fl); base.position.set((XR - 1.62) / 2, -.075, (ZR - 1.62) / 2);
  // 壁：白い石こうの体に、切り口だけ紺をのせる
  const wall = (p, len, along) => { const g = R.group(p), a = R.add(new T.BoxGeometry(along ? len : TH, H, along ? TH : len), plaster, g), b = R.add(new T.BoxGeometry((along ? len : TH) + .002, .012, (along ? TH : len) + .002), cut, g); a.position.y = H / 2; b.position.y = H + .005; return g; };
  const outA = R.group(), outB = R.group(); wall(outA, XR + 1.4 + TH, 1); wall(outB, ZR + 1.4, 0);
  const inA = wall(null, XR, 1); inA.position.set(XR / 2, 0, TH / 2); const inB = wall(null, ZR - TH, 0); inB.position.set(TH / 2, 0, TH + (ZR - TH) / 2);
  if (!R.nar){ const g = R.group(); g.position.set(1.12, 0, .95); const w = skin(S, { color:'#faf7f0', roughness:.85 }); R.add(lathe(T, [[0, 0], [.30, 0, .02], [.30, .03, .015], [.04, .04, .02], [.04, .40], [.36, .41, .012], [.36, .44, .012], [0, .44]], 64), w, g); for (let i = 0; i < 3; i++){ const a = i * TAU / 3 + .5, m = R.add(lathe(T, [[0, 0], [.15, 0, .02], [.17, .26, .03], [0, .27]], 40), w, g); m.position.set(cos(a) * .52, 0, sin(a) * .52); } R.add(lathe(T, [[0, 0], [.06, 0, .01], [.085, .1, .02], [.07, .13], [0, .11]], 40), skin(S, { color:'#33445a', roughness:.4 }), g).position.y = .44; }
  // ソファ：からし色のベルベット。sg＝床の形の置き場所、gi＝起こす角度
  const vel = skin(S, { color:'#d99a1c', roughness:.82, sheen:1, sheenRoughness:.42, sheenColor:'#ffd98a' }, { color:'float n = fb3(vO * 5. + 3.); diffuseColor.rgb *= .88 + .24 * smoothstep(.32, .66, n);', normal:'normal = bumpN(normal, n3(vO * 260.) * .0012);' }), leg = skin(S, { color:'#3a2417', roughness:.45 });
  const sg = R.group(), gi = R.group(sg), bs = sbox(S, R, vel, .05, gi), bk = sbox(S, R, vel, .075, gi), ar = [0, 1].map(() => sbox(S, R, vel, .07, gi)), pg = puff(T), cs = Array.from({ length:3 }, () => R.add(pg, vel, gi)), bc = Array.from({ length:3 }, () => R.add(pg, vel, gi)), lg = Array.from({ length:4 }, () => R.add(new T.CylinderGeometry(.022, .014, .13, 20), leg, gi));
  const fit = (L, d) => { bs.size(L - .04, .2, d - .02).position.set(0, .22, 0); bk.size(L, .66, .17).position.set(0, .47, -d / 2 + .085); ar.forEach((m, i) => m.size(.16, .42, d).position.set((i ? 1 : -1) * (L / 2 - .08), .35, 0)); const n = L < 1.65 ? 2 : 3, W = (L - .33) / n; for (let i = 0; i < 3; i++){ cs[i].visible = bc[i].visible = i < n; const x = (i - (n - 1) / 2) * W; cs[i].scale.set(W * 1.0, .19, d - .19); cs[i].position.set(x, .385, .075); bc[i].scale.set(W * .97, .36, .17); bc[i].position.set(x, .60, -d / 2 + .215); bc[i].rotation.x = -.16; } lg.forEach((m, i) => m.position.set((i % 2 ? 1 : -1) * (L / 2 - .1), .065, (i < 2 ? 1 : -1) * (d / 2 - .09))); };
  // 計算。長さの単位は m。a≧b の四角が、幅 w の角を通れるか
  const f = (w, a, t) => w * (sin(t) + cos(t)) - a * sin(t) * cos(t);
  const solve = (x, y, w) => { const a = max(x, y), b = min(x, y), mt = w - a, mr = min(w, f(w, a, PI / 4)) - b, m = max(mt, mr), o = { a, b, m, kind:mt >= mr ? 'move' : 'turn', ok:m > -1e-9, enter:w - b > -1e-9, ts:PI / 4 }; if (!o.ok && o.enter){ let p = 0, r = PI / 4; for (let i = 0; i <= 400; i++){ const t = i / 400 * PI / 4; if (f(w, a, t) < b){ r = t; break; } p = t; } for (let i = 0; i < 30; i++){ const c = (p + r) / 2; f(w, a, c) < b ? r = c : p = c; } o.ts = p; } return o; };
  const st = { L:1.8, d:.8, w:.9, up:0, u:1, phi:0, yaw:0, o:null }; const cm = (v) => floor(v * 100 + 1e-6), cmUp = (v) => ceil(v * 100 - 1e-6);
  const read = () => { for (const k of ['L', 'd', 'w']){ st[k] = +q(k).value / 100; text(out(k), q(k).value + 'cm'); } st.up = +ups.find(r => r.checked).value; const { L, d, w } = st, A = solve(L, d, w), B = solve(d, HT, w), diag = hypot(L, min(d, HT)), rise = diag <= CEIL + 1e-9, upOk = B.ok && rise, o = st.o = st.up ? B : A; st.rise = rise; fit(L, d); uw.value = w;
    outA.position.set((XR - w - TH) / 2, 0, -w - TH / 2); outA.children[0].children.forEach(m => m.scale.x = (XR + w + TH) / (XR + 1.4 + TH)); outB.position.set(-w - TH / 2, 0, (ZR - w) / 2); outB.children[0].children.forEach(m => m.scale.z = (ZR + w) / (ZR + 1.4));
    let n, a, b; const ok = st.ok = o.ok && (!st.up || rise); n = ok ? '曲がれます' : '曲がれません'; b = '';
    if (ok){ a = o.m < .01 ? 'ただし、いちばん狭い所のあまりは1cmもありません。' : `いちばん狭い所で、${cm(o.m)}cmあまります。`; b = o.m < .1 ? '手の厚みを考えると、きびしい広さです。' : '手の厚みは入れていません。'; }
    else if (st.up && !rise){ n = '起こせません'; a = `起こす途中で、ななめの長さが${cmUp(diag)}cm。`; b = `天井の${CEIL * 100}cmにつかえます。`; }
    else { a = o.enter ? `いちばん狭い所で、${cmUp(-o.m)}cm足りません。` : `まっすぐの所でも、${cmUp(o.b - w)}cm足りません。`; if (!st.up) b = upOk ? '立てて運ぶと、曲がれます。' : '立てて運んでも、通せません。'; }
    text(num, n); num.dataset.s = ok ? 'ok' : 'ng'; html(msg, lines(a, b)); S.dirty = true; return n + '。' + a + b; };
  const outK = (o) => st.w + ZR - o.a - .04, inK = (o) => st.w + XR - o.a - .04;
  const probe = () => { const o = st.o; if (st.up && !st.rise) return .45; return !o.enter ? 0 : !o.ok ? 1 + o.ts / (PI / 2) : o.kind === 'turn' ? 1.5 : 2 + max(.02, st.w - o.b / 2) / outK(o); };   // いちばん狭い所
  const pose = () => { const o = st.o, u = st.u, t = o.kind === 'turn' || !o.ok ? clamp(u - 1) * PI / 2 : 0, ix = u < 1 ? (1 - u) * inK(o) : 0, oz = u > 2 ? (u - 2) * outK(o) : 0; if (!o.enter) return { x:XR + .18 - o.a / 2 - u * .5, z:-st.w / 2, t:0 }; return { x:o.a * cos(t) / 2 + sin(t) * o.b / 2 + ix - st.w, z:o.a * sin(t) / 2 + cos(t) * o.b / 2 + oz - st.w, t }; };
  const to = (b, ms, e, done, o = {}) => { const a = st.u; S.go('run', ms, (k) => { st.u = lerp(a, b, k); }, { ease:e, done, ...o }); }, settle = (ms = 520) => { to(probe(), ms, ease.outCubic); S.set(); };
  const run = () => { S.say(read()); const o = st.o; if (S.rm){ st.u = probe(); S.set(); return; } if (st.up && !st.rise){ st.lift = 1; S.go('lift', 1600, (k) => { st.lift = 1 - .5 * sin(PI * k); }, { ease:ease.linear }); S.set(); return; }
    st.u = 0; if (!o.enter){ S.go('run', 900, (k) => { st.u = .22 * sin(PI * k) * (1 - k); }, { ease:ease.linear }); S.set(); return; }
    const outro = () => to(3, 1500, ease.inOutQuad, () => S.go('run', 1, () => {}, { delay:700, done:() => settle(1300) }));
    to(1, 1400, ease.inOutQuad, () => { if (!o.ok){ const e = 1 + o.ts / (PI / 2); to(e, 700 + 2400 * (e - 1), ease.inOutQuad, () => S.go('run', 700, (k) => { st.u = 1 + (e - 1) * (1 - .3 * sin(PI * 2 * k) ** 2 * (1 - k)); }, { ease:ease.linear })); }
      else if (o.kind === 'turn') to(2, 3300, (x) => { const y = x * 2 - 1; return .5 + .5 * (y * .55 + y * y * y * .45); }, outro); else { st.u = 2; outro(); } }); S.set(); };
  ['L', 'd', 'w'].forEach(k => q(k).addEventListener('input', () => { const s = read(); settle(); S.say(s); })); ups.forEach(r => r.addEventListener('change', () => { const s = read(); settle(900); S.say(s); })); go.onclick = run; once(go);
  st.lift = 1; S.sim = (dt) => { const p = st.up ? (st.rise ? PI / 2 : asin(clamp(CEIL / hypot(st.L, min(st.d, HT)))) - atan2(min(st.d, HT), st.L)) * st.lift : 0, y = st.up && st.d > HT ? PI / 2 : 0, a = st.phi, b = st.yaw; st.phi = damp(a, p, 5, dt); st.yaw = damp(b, y, 7, dt); if (abs(st.phi - p) + abs(st.yaw - y) < .002){ st.phi = p; st.yaw = y; } return a !== st.phi || b !== st.yaw; };
  // 天井の高さを示す、細い棒
  const rod = R.add(merge(T, [[new T.BoxGeometry(.016, CEIL - H, .016), mtx(T, -.03, (CEIL + H) / 2, -.03)], [new T.BoxGeometry(1.6, .016, .016), mtx(T, .77, CEIL, -.03)], [new T.BoxGeometry(.016, .016, 1), mtx(T, -.03, CEIL, .47)]]), cut, null, false);
  const f0 = R.fov, y0 = R.tgt.y;
  S.draw = () => { const { w, L } = st, o = st.o, { x, z, t } = pose(), c = cos(t), s = sin(t), rk = sin(st.phi); R.fov = f0 * (1 + .17 * rk); R.tgt.y = y0 + .5 * rk; R.look();   // 立てる時は、上まで入るように少し引く
    sg.position.set(x, 0, z); sg.rotation.y = t; const cy = L / 2 * sin(st.phi) + HT / 2 * cos(st.phi); gi.rotation.set(0, st.yaw, 0, 'YXZ'); gi.rotation.z = st.phi; const lx = -sin(st.phi) * HT / 2, ly = cos(st.phi) * HT / 2; gi.position.set(-lx * cos(st.yaw), cy - ly, lx * sin(st.yaw));
    // 内がわの角（原点）から、床の形までのいちばん近い点
    const W = S.gl.clientWidth, Hh = S.gl.clientHeight, ha = o.a / 2, hb = o.b / 2, px = -x * c + z * s, pz = -x * s - z * c, nx = clamp(px, -ha, ha), nz = clamp(pz, -hb, hb), wx = x + nx * c + nz * s, wz = z - nx * s + nz * c, gap = hypot(wx, wz), on = o.enter && (!st.up || st.rise) && gap < .62, hot = !o.ok && on && abs(st.u - probe()) < .02;
    const P2 = (a, b, h) => R.at(a, b, h).slice(0, 2).map(v => v.toFixed(1)); let v = ''; { const a = P2(-w, .01, ZR + .09), b = P2(0, .01, ZR + .09); v += `<path d="M${a}L${b}"/><text x="${((+a[0] + +b[0]) / 2 - 4).toFixed(1)}" y="${((+a[1] + +b[1]) / 2 + 22).toFixed(1)}">廊下 ${round(w * 100)}cm</text>`; }
    rod.visible = rk > .3; if (rk > .3){ rod.position.set(-w, 0, -w); const c = P2(.72 , CEIL, -w); v += `<text class="r" x="${(+c[0] + 6).toFixed(1)}" y="${(+c[1] + 5).toFixed(1)}">天井 ${CEIL * 100}cm</text>`; }
    if (hot) for (const [a, b] of [[o.a * cos(o.ts) - w, -w], [-w, o.a * sin(o.ts) - w], [0, 0]]){ const p = P2(a, .5, b); v += `<circle cx="${p[0]}" cy="${p[1]}" r="9"/>`; }
    const C = R.at(0, H, 0), lx2 = S.small ? C[0] + 8 : W - 156, ly2 = S.small ? C[1] + 26 : Hh - 172; if (on && !S.small) v += `<path class="ld" d="M${P2(0, H, 0)}L${lx2 + 24} ${ly2 + 26}"/>`;
    html(ov, v); ov.setAttribute('viewBox', `0 0 ${W} ${Hh}`); lp.style.transform = `translate(${lx2.toFixed(1)}px, ${ly2.toFixed(1)}px)`;
    // 拡大図：真上から見た角（1cm＝2.2）
    const K = 220; so.setAttribute('points', [[-ha, -hb], [ha, -hb], [ha, hb], [-ha, hb]].map(([a, b]) => `${((x + a * c + b * s) * K).toFixed(1)},${((z - a * s + b * c) * K).toFixed(1)}`).join(' ')); gp.setAttribute('d', gap > .012 ? `M0 0L${(wx * K).toFixed(1)} ${(wz * K).toFixed(1)}` : ''); lp.style.opacity = on ? 1 : 0; text(lb, hot ? `${cmUp(-o.m)}cm 足りない` : gap < .01 ? '1cm未満' : `すき間 ${cm(gap)}cm`); lp.dataset.s = hot ? 'ng' : 'ok'; };
  S.reset = () => { ['run', 'lift'].forEach(S.stop); st.lift = 1; q('L').value = 180; q('d').value = 80; q('w').value = 90; ups[0].checked = true; read(); st.u = probe(); st.phi = st.yaw = 0; }; S.reset();
  S.auto = [[1.6, () => S.tap(ups[1].parentNode, () => { ups[1].checked = true; read(); settle(900); })], [4.6, () => S.tap(go, run)], [11.6, S.slide(q('L'), 235, 1500)], [16, () => S.tap(ups[0].parentNode, () => { S.reset(); })]]; S.period = 18;
}); }
IT.sofa = { name:'角を曲がれるか、運んでみるソファ', en:'Will the Sofa Turn the Corner', wide:true, h:510, init:sofa, tags:['買い物', '大きさの確認', '重い', '立体'],
  desc:'家具を買う前に、<b>廊下の角を通せるか</b>を確かめる画面です。長さ・奥行き・廊下の幅を変えると、ソファがいちばん狭い所まで進んで止まり、丸い拡大図に、壁の角とのすき間が実際の比で出ます。そのままではつかえる時も、「立てる」を選ぶと、起き上がって通り抜けます。家具・家電の通販や、引っ越しの見積もりの画面に合います。',
  recipe:[['決めの1枚', '石こうの間取り模型を、右ななめ上から望遠（画角18度）で見下ろす'], ['角の計算', '向きを変えない時のあまり＝廊下の幅−長い辺。回す時のあまり＝廊下の幅×1.414−長い辺÷2−短い辺。大きいほうを使う'], ['立てる時', '床の形は 奥行き×高さ80cm。起こす途中の対角線が、天井240cmより低いこと'], ['見本の結果', '長さ180・奥行き80・廊下90cm：そのままは43cm足りない、立てると10cmあまる'], ['動き', '入口から角まで1.4秒、回すのは3.3秒（45度の前後をゆっくり）、出るのに1.5秒。つかえる時は、角で小さくはね返る'], ['素材', 'ソファ：からし色 #d99a1c・粗さ0.82・布の毛（sheen）1.0。壁：石こう #f6f2ea・粗さ0.88。床：幅13cmの板'], ['光', '左手前の上から1つ、色 #fff0da・強さ2.5。影は離れるほどぼける'], ['拡大図', '1cm＝2.2px。つかえた所は赤い丸3つ']],
  reduce:'運ぶ動きは出さず、いちばん狭い所に置いたソファと、結果の文だけがすぐ変わります。',
  prompt:`家具の通販に置く「この廊下の角を曲がれるか」を確かめる画面を、three.js と HTML で作ってください。
【絵】L字の廊下がある間取り模型を、右ななめ上から画角18度の望遠で見下ろします。青灰色の台（#8fa3b3）、白い石こうの壁（#f6f2ea・粗さ0.88・高さ58cmで切り、切り口は紺 #33445a）、幅13cmの板の床。主役は、からし色（#d99a1c）のベルベットのソファで、MeshPhysicalMaterial の sheen を1にします。クッションは、角の丸い箱と玉の中間の形で、ふくらませます。光は左手前の上から1つ（#fff0da・強さ2.5）、影は物から離れるほどぼかします。
【操作】本物の radio で「そのまま／立てる」、range で長さ120〜240cm・奥行き65〜110cm・廊下の幅70〜130cm、ボタン「入口から運んでみる」。
【計算】床に落とした四角の長い辺を a、短い辺を b、廊下の幅を w とします。あまりは「w−a」と「w×1.414−a÷2−b」の大きいほう。0以上なら曲がれます。立てる時の四角は、奥行き×高さ80cm。ただし、起こす途中の対角線（長さと、奥行き・高さの小さいほう）が天井240cmをこえたら「起こせません」と出します。
【動き】ソファは外がわの2つの壁にそって回し、入口から角まで1.4秒、回すのに3.3秒（45度の前後をゆっくり）、出るのに1.5秒。足りない時は、内がわの角に当たる角度を計算してそこで止め、小さくはね返し、当たった3か所に赤い丸を付けます。
【文字】3Dには貼らず、HTMLで左に大きく「曲がれます／曲がれません」、その下に「いちばん狭い所で、あまりは10cm」。角を真上から見た丸い拡大図も、実際の比で出します。スマホでは模型を上300px、操作を下に置きます。動きを減らす設定では、いちばん狭い所の絵と文だけを変えます。`,
  code:`// 床に落とした四角 x×y が、幅 w の廊下の直角の角を通れるか
function corner(x, y, w){
  const a = Math.max(x, y), b = Math.min(x, y);
  const slide = w - a;                              // 向きを変えずに横へずらす
  const turn  = Math.min(w, w * Math.SQRT2 - a / 2) - b;   // 回しながら曲がる（45度がいちばん狭い）
  return Math.max(slide, turn);                     // 0以上なら通れる
}
// 外がわの壁にそわせて t だけ回した時の、中心の位置と向き
const cx = a * Math.cos(t) / 2 + Math.sin(t) * b / 2;
const cz = a * Math.sin(t) / 2 + Math.cos(t) * b / 2;
sofa.position.set(cx - w, 0, cz - w);               // 内がわの角を原点にする
sofa.rotation.y = t;` };
NOTE.sofa = { source:[['Mushkarov・Nikolov「Moving rectangular sofas」（arXiv 2604.01174）', 'https://arxiv.org/html/2604.01174v1'], ['MathWorld：Moving Ladder Problem', 'https://mathworld.wolfram.com/MovingLadderProblem.html']], checked:CK, verify:'角の式は、上の論文が使う「線と角の距離の最小」と同じ考え方です。幅・長さ・奥行きの全部の組み合わせを、少しずつ動かす総当たりとも比べました。ソファは角のとれていない箱、廊下は直角で同じ幅、手すりやドアは無いものとしています。本物では、手の厚み・手すり・照明の分をさらに引いて、店の人にも確かめてください。' };

/* ================= すわる前に、その席から見る劇場 =================
   目の高さから、5人の役者の体の135か所へ線を引き、前の人の頭・肩・2階の手すり・舞台のふちに当たらない線の割合を「見える割合」とする。
   絵に描いた頭と、計算に使う頭は同じ大きさ・同じ場所なので、見えている絵と数字がずれない */
const SROW = 'ABCDEFGHIJ', SEATS = `<div class="side"><p class="ttl">その席に、すわって見る</p>
<p class="num"></p><p class="msg"></p><fieldset class="map"><legend class="vh">席を選ぶ。矢印キーで、となりと前後の席へ動きます</legend><i class="stg" aria-hidden="true">舞台</i>${[...SROW].map((r, i) => `<div class="row"${i === 8 ? ' data-up="2階"' : ''}><b aria-hidden="true">${r}</b>${Array.from({ length:8 }, (_, c) => `<label${c === 4 ? ' class="ai"' : ''}><input type="radio" name="mxduseat" value="${i * 8 + c}"><span></span></label>`).join('')}</div>`).join('')}</fieldset>
<p class="leg" aria-hidden="true"><i data-g="2"></i>95%から<i data-g="1"></i>80%から<i data-g="0"></i>80%より下</p>${radios('eye', '見る人（子どもは身長120cm）', [['0', 'おとな'], ['1', '子ども']], '0')}</div>`;
function seat(el){ return app(el, 'seat', '席を選んで、そこからの舞台の見え方を確かめる画面', '席を選ぶと、そこまで移って見ます。', SEATS.replaceAll('mxduseat', P + '-seat' + (++uid)), (S) => {
  const { T } = S, rs = $$(S.box, '.map input'), ey = $$(S.box, '[data-k=eye] input'), num = $(S.box, '.num'), msg = $(S.box, '.msg');
  // 客席。単位は m。z が大きいほど後ろ。舞台のふちは z=0・高さ1.0
  const ZR = [3, 3.95, 4.9, 5.85, 6.8, 7.75, 8.7, 9.65, 11.7, 12.65], FY = [0, 0, 0, .1, .22, .36, .52, .7, 4.4, 4.85], sx = (c) => (c - 3.5) * .6 + (c < 4 ? -.35 : .35), RAIL = { z:10.72, y:5.13 }, SY = 1, AX = [-3.6, -1.8, 0, 1.8, 3.6], AZ = -2.4, EYE = [1.22, .99];
  const HEAD = [0, 1.215, 0, .095, .125, .11], BODY = [0, .86, .02, .225, .235, .13];   // 中心と半径
  const hit = (e, d, c) => { const ox = (e[0] - c[0]) / c[3], oy = (e[1] - c[1]) / c[4], oz = (e[2] - c[2]) / c[5], dx = d[0] / c[3], dy = d[1] / c[4], dz = d[2] / c[5], a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, q = ox * ox + oy * oy + oz * oz - 1, D = b * b - a * q; if (D < 0) return false; const t = (-b - sqrt(D)) / a; return t > .05 && t < 1; };
  const PT = []; AX.forEach(x => { for (let h = 0; h < 9; h++) for (const w of [-.14, 0, .14]) PT.push([x + w * (1 - h / 14), SY + .04 + h * .19, AZ]); });
  const look = [0, 1].map(k => rs.map((_, i) => { const r = i >> 3, c = i % 8, e = [sx(c), FY[r] + EYE[k], ZR[r]], why = { head:0, rail:0, lip:0 }; let see = 0; const ob = []; for (let R = r >= 8 ? 8 : 0; R < r; R++) for (let C = 0; C < 8; C++) for (const b of [HEAD, BODY]) ob.push([sx(C) + b[0], FY[R] + b[1], ZR[R] + b[2], b[3], b[4], b[5]]);
    for (const p of PT){ const d = [p[0] - e[0], p[1] - e[1], p[2] - e[2]]; if (e[1] + d[1] * (-e[2] / d[2]) < SY){ why.lip++; continue; } if (r >= 8 && e[1] + d[1] * ((RAIL.z - e[2]) / d[2]) < RAIL.y){ why.rail++; continue; } if (ob.some(o => hit(e, d, o))){ why.head++; continue; } see++; }
    return { see:see / PT.length, why, e, dist:hypot(e[0], e[1] - SY - .8, e[2] - AZ) }; }));
  const env = room(S, '#3a2a2a', '#120a0c', [[0, 3, -9, 11, 6, '#ffdcae', 2.4, .6], [-8, 5, 4, 2, 2, '#ffb066', 2, .8], [8, 5, 4, 2, 2, '#ffb066', 2, .8]]);
  const R = cine(S, { bg:'#0d0607', fov:44, pos:[0, 1.2, 6], tgt:[0, 2.3, -2.4], nar:{ fov:50 }, env, envK:.32, key:{ at:[-3.2, 11.5, -9.5], to:[0, .5, 1], color:'#ffe2b8', k:3.6, soft:.12, box:9, bias:.0012, nb:.02 }, ap:0, ao:[.35, .9], exp:1.05, vig:.3, glow:.035, near:.08, far:60 });
  const foot = new T.PointLight('#ffcf95', 26, 9, 1.6); foot.position.set(0, 1.5, .7); R.W.add(foot); const f2 = [-1, 1].map(s => { const l = new T.PointLight('#ffb878', 20, 8, 1.7); l.position.set(s * 4.2, 3.4, 1.2); R.W.add(l); return l; });
  { const l = new T.PointLight('#ffb878', 9, 5, 1.5); l.position.set(0, 6.5, 12.3); R.W.add(l); }   // 2階のうす明かり
  const vel = skin(S, { color:'#7d1220', roughness:.85, sheen:1, sheenRoughness:.4, sheenColor:'#ff8a7a', side:T.DoubleSide }), gold = skin(S, { color:'#d9a350', roughness:.34, metalness:.9 }, { rough:'roughnessFactor = .26 + .3 * n3(vW * 9.);' }), wine = skin(S, { color:'#4a141a', roughness:.8 });
  // 背景の幕：深い青緑の夕空と、大きな月。山と木は切り抜いた板
  const sky = new T.Mesh(new T.PlaneGeometry(17, 9.4), new T.ShaderMaterial({ vertexShader:'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:NOISE + `varying vec2 u; void main(){ vec2 p = (u - vec2(.5, .47)) * vec2(17., 9.4); vec3 c = mix(vec3(.92, .47, .22), vec3(.03, .22, .25), smoothstep(-2.6, 2.4, p.y)); c = mix(c, vec3(.012, .085, .12), smoothstep(1.5, 5., p.y)); c *= .92 + .16 * fb2(p * vec2(.5, 2.)); float d = length(p - vec2(1.9, 1.1)); c = mix(c, vec3(1.35, 1.12, .78) * (.86 + .2 * fb2(p * 1.6)), smoothstep(1.52, 1.49, d)); c += vec3(.5, .33, .16) * exp(-max(0., d - 1.5) * 1.3) * .5; gl_FragColor = vec4(c * .95, 1.); }` })); sky.position.set(0, 4.9, -7.6); R.W.add(sky);
  const cutout = (z, col, f, y0 = .9) => { const p = [[-9, y0]]; for (let i = 0; i <= 120; i++){ const x = -9 + i * .15; p.push([x, f(x)]); } p.push([9, y0]); const m = R.add(new T.ExtrudeGeometry(shape(T, p), { depth:.05, bevelEnabled:false }), skin(S, { color:col, emissive:col, emissiveIntensity:.55, roughness:.9 }, { color:'diffuseColor.rgb *= .8 + .4 * fb2(vW.xy * vec2(.8, 3.));' })); m.position.z = z; };
  cutout(-7, '#3f7a70', x => 2.3 + .7 * sin(x * .62 + 1) + .3 * sin(x * 1.7)); cutout(-6.1, '#235650', x => 1.65 + .55 * sin(x * .5 + 3.4) + .16 * sin(x * 2.3));
  { const leaf = skin(S, { color:'#173f3a', emissive:'#12403b', emissiveIntensity:.5, roughness:.9 }), tr = (x, z, h) => { const g = R.group(); g.position.set(x, SY, z); R.add(new T.CylinderGeometry(.05, .09, h, 10), leaf, g).position.y = h / 2; for (let i = 0; i < 4; i++){ const r = .95 - i * .2, m = R.add(plate(T, shape(T, [[-r, 0], [r, 0], [r * .35, .95], [-r * .35, .95]]), .06, .01), leaf, g); m.position.set(0, h * .35 + i * .62, i * .02); } }; tr(-4.7, -4.9, 3); tr(4.9, -5.2, 3.4); tr(-3.4, -5.6, 2.4); }
  // 舞台の床・額縁・幕
  const boards = skin(S, { color:'#8a5a34', roughness:.42 }, { color:'float k = floor(vW.x / .28); diffuseColor.rgb *= (.72 + .4 * h2(vec2(k, 4.))) * (.85 + .3 * n2(vec2(vW.x * 40., vW.z * 2.5 + k * 9.))); float e = abs(fract(vW.x / .28) - .5); diffuseColor.rgb *= mix(1., .35, smoothstep(.482, .5, e));' });
  { const m = R.add(new T.BoxGeometry(15, 1, 8), boards); m.position.set(0, .5, -4); const lip = R.add(lathe(T, [[0, 0], [.09, 0, .02], [.09, 14, .02], [0, 14]], 20), gold); lip.rotation.z = PI / 2; lip.position.set(7, .97, .02); const fr = R.add(new T.BoxGeometry(15, .9, .06), wine); fr.position.set(0, .45, .04); }
  { const A = 5.35, HH = 6.2, out = [[-12, 0], [12, 0], [12, 12], [-12, 12]], hole = []; hole.push([-A, 0]); for (let i = 0; i <= 40; i++){ const a = PI - PI * i / 40; hole.push([cos(a) * A, HH - 1.1 + sin(a) * 1.1]); } hole.push([A, 0]); const w = R.add(new T.ExtrudeGeometry(shape(T, out, [hole]), { depth:.3, bevelEnabled:false }), wine); w.position.z = -.15;
    const pr = (k) => [[-A - k, .2], [-A - k, 2.6], ...hole.slice(1, -1).map(([x, y]) => [x * (1 + k / A), y + k * .9]), [A + k, 2.6], [A + k, .2]].map(([x, y]) => [x, y, .2]); R.add(tube(T, pr(.08), .1, 160, 8), gold); R.add(tube(T, pr(.42), .07, 160, 8), gold); { const n = 56, pts = new T.CatmullRomCurve3(pr(.25).map(p => new T.Vector3(...p))).getSpacedPoints(n), b = R.many(new T.SphereGeometry(.075, 14, 10), gold, n + 1); pts.forEach((p, i) => b.setMatrixAt(i, mtx(T, p.x, p.y, p.z))); }
    for (const s of [-1, 1]){ R.add(loft(T, 40, 130, (u, v, o) => { const y = 1 + (1 - u) * 6.2, g = sm(.3, .62, u) * (1 - sm(.62, 1, u) * .45), wd = lerp(1.75, .62, g), x = 5.75 - v * wd; o[0] = s * x; o[1] = y; o[2] = -.55 + sin(v * PI * 15) * lerp(.13, .055, g) + sin(v * 7) * .05; }, false), vel); const tie = R.add(new T.TorusGeometry(.36, .045, 10, 40), gold); tie.scale.set(.95, .5, .55); tie.rotation.x = PI / 2 - .1; tie.position.set(s * 5.43, 3.42, -.55); }
    R.add(loft(T, 24, 260, (u, v, o) => { const x = lerp(-5.6, 5.6, v), sw = abs(sin(v * PI * 5)); o[0] = x; o[1] = 6.45 - u * (.55 + .55 * sw); o[2] = -.4 + sin(v * PI * 44) * .07 * (.4 + u); }, false), vel); }
  // 役者5人：ろくろで引いたような人形。背は1.6m
  { const cs = ['#e9dcc4', '#d5b98a', '#e2512e', '#d5b98a', '#e9dcc4'], skinc = skin(S, { color:'#e8b88f', roughness:.6 }); AX.forEach((x, i) => { const g = R.group(); g.position.set(x, SY, AZ); const m = skin(S, { color:cs[i], roughness:.8, sheen:.5, sheenColor:'#fff2dd' }); const h = i % 2 ? 0 : .04; R.add(loft(T, 30, 60, (u, v, o) => { const a = v * TAU, y = u * 1.24, r = (u < .55 ? lerp(.36, .115, pow(u / .55, .75)) : lerp(.115, .15, sm(.55, .85, u)) * (1 - .62 * sm(.88, 1, u))) * (1 + .07 * cos(a * 9) * (1 - sm(.1, .55, u))); o[0] = cos(a) * r; o[1] = y; o[2] = -sin(a) * r * .85; }), m, g); R.add(new T.SphereGeometry(.105, 28, 20), skinc, g).position.y = 1.36 - h * .3; R.add(lathe(T, [[0, .3], [.03, .24], [.115, .02, .02], [.12, 0], [0, 0]], 40), skin(S, { color:i === 2 ? '#7d1220' : '#2a3f3f', roughness:.7 }), g).position.y = 1.41; for (const s of [-1, 1]){ const up = i === 2 ? .5 : -.05; R.add(tube(T, [[s * .12, 1.1, 0], [s * .32, 1.0 + up * .2, .05], [s * .46, 1.02 + up * .7, .1]], .032, 16, 8), m, g); R.add(new T.SphereGeometry(.04, 14, 10), skinc, g).position.set(s * .47, 1.03 + up * .72, .1); } }); }
  // 客席の床・いす・お客さん
  { const fl = skin(S, { color:'#3a0f14', roughness:.95 }); for (let r = 0; r < 8; r++){ const m = R.add(new T.BoxGeometry(14, FY[r] + .3, r === 7 ? 6 : 1.0), fl); m.position.set(0, FY[r] / 2 - .15, ZR[r] + (r === 7 ? 2.6 : .1)); } const f0 = R.add(new T.BoxGeometry(14, .3, 3), fl); f0.position.set(0, -.15, 1.4); for (const r of [8, 9]){ const m = R.add(new T.BoxGeometry(14, .3, 1.3), fl); m.position.set(0, FY[r] - .15, ZR[r] + .1); } const rl = R.add(new T.BoxGeometry(14, .78, .12), wine); rl.position.set(0, RAIL.y - .41, RAIL.z); const rg = R.add(new T.CylinderGeometry(.05, .05, 14, 14), gold); rg.rotation.z = PI / 2; rg.position.set(0, RAIL.y - .05, RAIL.z); }
  const n = 80, back = R.many(rbox(S, .52, .56, .1, .05), vel, n), headG = merge(T, [[new T.SphereGeometry(1, 30, 22), mtx(T, 0, 0, 0, 0, 0, 0, HEAD.slice(3))], [new T.CylinderGeometry(.052, .062, .16, 16), mtx(T, 0, -.16, .01)], ...[-1, 1].map(k => [new T.SphereGeometry(1, 12, 10), mtx(T, k * .094, -.02, -.005, 0, 0, 0, [.012, .03, .018])])]), top = R.many(headG, skin(S, { color:'#ffffff', roughness:.88, sheen:.35, sheenRoughness:.6, sheenColor:'#ffcf9a' }), n), bod = R.many(new T.SphereGeometry(1, 28, 20), skin(S, { color:'#ffffff', roughness:.9 }), n), rn = rng(5), CC = ['#20242e', '#3a2b2a', '#26332f', '#443322', '#2b2233'], HC = ['#1c1412', '#2a1a12', '#15110f', '#4a3018', '#6b6259'], c0 = new T.Color();
  const M0 = new T.Matrix4().makeScale(0, 0, 0), put = (i, on) => { const r = i >> 3, x = sx(i % 8), y = FY[r], z = ZR[r]; top.setMatrixAt(i, on ? mtx(T, x + HEAD[0], y + HEAD[1], z + HEAD[2]) : M0); bod.setMatrixAt(i, on ? mtx(T, x, y + BODY[1], z + BODY[2], 0, 0, 0, BODY.slice(3)) : M0); }; for (let i = 0; i < n; i++){ put(i, true); const r = i >> 3; back.setMatrixAt(i, mtx(T, sx(i % 8), FY[r] + .62, ZR[r] + .2, -.08)); top.setColorAt(i, c0.set(HC[floor(rn() * 5)])); bod.setColorAt(i, c0.set(CC[floor(rn() * 5)])); }
  const st = { i:35, k:0, k2:1 }, from = new T.Vector3(), to = new T.Vector3(), cam = R.pos, ty = (e) => 2.35 + sm(4, 5.4, e[1]) * .95; let gone = -1;
  const mine = (i) => { if (gone >= 0) put(gone, true); put(gone = i, false); top.instanceMatrix.needsUpdate = bod.instanceMatrix.needsUpdate = true; };
  const nm = (i) => `${SROW[i >> 3]}列 ${i % 8 + 1}番`;
  const read = () => { const o = look[st.k][st.i], p = floor(o.see * 100 + 1e-6), [w, v] = Object.entries(o.why).sort((a, b) => b[1] - a[1])[0]; html(num, `${SROW[st.i >> 3]}<small>列</small>${st.i % 8 + 1}<small>番</small>`); const why = !v ? '5人とも、足もとまで見えます。' : w === 'head' ? (p >= 95 ? '前の人の頭が、少しだけ重なります。' : '前の人の頭が、役者に重なります。') : w === 'rail' ? '2階の手すりが、足もとをかくします。' : '舞台のふちが、足もとをかくします。'; const a = `役者の${p}%が見えて、距離は${o.dist.toFixed(1)}m。`; html(msg, lines(a, why));
    look[st.k].forEach((q, i) => { const s = rs[i].nextElementSibling, g = q.see >= .95 ? 2 : q.see >= .8 ? 1 : 0; s.dataset.g = g; rs[i].setAttribute('aria-label', `${nm(i)}、役者は${floor(q.see * 100 + 1e-6)}%見えます`); }); return nm(st.i) + '。' + a + why; };
  const move = (ms) => { const e = look[st.k][st.i].e; from.copy(cam); to.set(...e); mine(st.i); const d = from.distanceTo(to), up = d < .6 ? 0 : min(1.5, .5 + d * .16), y0 = R.tgt.y, y1 = ty(e); S.go('fly', ms ?? clamp(700 + d * 190, 700, 2000), (k) => { cam.lerpVectors(from, to, k); cam.y += up * sin(PI * k); R.tgt.y = lerp(y0, y1, k); }, { ease:ease.inOutSine }); S.set(); };
  const choose = (i, ms) => { st.i = i; rs[i].checked = true; S.say(read()); move(ms); };
  rs.forEach((r, i) => { r.addEventListener('change', () => choose(i)); r.addEventListener('keydown', (e) => { const d = { ArrowUp:-8, ArrowDown:8, ArrowLeft:-1, ArrowRight:1 }[e.key]; if (!d) return; e.preventDefault(); const j = i + d; if (j < 0 || j > 79 || (abs(d) === 1 && j >> 3 !== i >> 3)) return; rs[j].focus(); choose(j); }); });
  ey.forEach(r => r.addEventListener('change', () => { st.k = +ey.find(x => x.checked).value; S.say(read()); move(500); }));
  S.draw = () => {};
  S.reset = () => { S.stop('fly'); st.i = 35; st.k = 0; ey[0].checked = true; rs[35].checked = true; read(); mine(35); cam.set(...look[0][35].e); R.tgt.y = ty(look[0][35].e); }; S.reset();
  const go = (i) => () => S.tap(rs[i].parentNode, () => choose(i)); S.auto = [[2.2, go(1)], [6, go(68)], [10.2, () => S.tap(ey[1].parentNode, () => { ey[1].checked = true; st.k = 1; read(); move(500); })], [13.2, go(35)]]; S.period = 17; S.look = look;
}); }
IT.seat = { name:'すわる前に、その席から見る劇場', en:'Preview From Your Seat', wide:true, h:510, init:seat, tags:['席選び', '見え方', 'なめらか', '立体'],
  desc:'席を選ぶと、カメラが<b>その席の目の高さ</b>まで移り、そこからの舞台を見せる予約画面です。「役者の何%が見えるか」は、目から役者の体の135か所へ線を引いて、前の人の頭・2階の手すり・舞台のふちに当たらない数から出しています。前のほうの真ん中より、段のある後ろの席のほうがよく見える、という事が選ぶ前に分かります。劇場・ホール・試合の席選びに合います。',
  recipe:[['決めの1枚', '暗い客席の頭ごしに、夕月の舞台。目の高さ1.22m・画角44度'], ['見える割合', '5人×27か所＝135本の線のうち、頭（半径9.5×12.5cm）・肩・手すり・舞台のふちに当たらない数'], ['座席表', '95%から＝ぬりつぶし、80%から＝下半分、80%より下＝わくだけ。色だけに頼らない'], ['席の移動', '近い席は0.7秒、2階へは2秒まで。遠いほど、弧をえがいて高く上がる'], ['目の高さ', 'おとな1.22m、子ども（身長120cm）0.99m。前の人は全員おとな'], ['光', '舞台の奥の高い所から客席へ向ける逆光1つ（#ffe2b8・強さ3.6）で、頭のふちを光らせる。足もとに、だいだいの灯り'], ['色', 'ワイン #7d1220・金 #d9a350・夕空の青緑とだいだい']],
  reduce:'カメラは飛ばず、選んだ席からの絵と文に、すぐ切り替わります。',
  prompt:`劇場の予約画面で、席を選ぶとその席からの見え方を3Dで見せてください。three.js と、本物の radio で作ります。
【舞台】幅10.7mの金のふちどりの額縁、ワイン色（#7d1220）のビロードの幕を左右と上に。奥は、だいだいから青緑へ変わる夕空と大きな月、山と木は切り抜いた板。役者は、ろくろで引いたような人形を5人、1.8mおきに立てます。背は1.6m、真ん中だけ朱色。
【客席】1階8列（A〜H）と2階2列（I・J）、1列8席。列の間は95cmで、4列目から少しずつ段を高くします。全部の席に、頭と肩だけの人をすわらせます。自分の席の人は消します。
【光】舞台の奥の高い所から客席へ向けた逆光を1つだけ影付きで置き、前の人の頭のふちを光らせます。舞台の手前に、だいだいの足もとの灯り。客席は暗いままにします。
【カメラ】すわった人の目の高さ（おとな1.22m・子ども0.99m）に置き、画角は44度で固定。席を選ぶと、0.7〜2秒で弧をえがいて移ります。遠い席ほど長く、高く。
【見える割合】目から、役者の体の135か所（5人×高さ9段×横3か所）へ線を引き、頭・肩・手すり・舞台のふちに当たらない割合を出します。描いた頭と同じ大きさ・場所で計算してください。
【画面】左に座席表。95%以上・80%以上・それより下を、ぬりつぶし・下半分・わくだけの3つの形で分けます。矢印キーで、となりと前後の席へ動けるようにします。上に「E列4番」「役者の93%が見えて、距離は9.2m。前の人の頭が、役者に重なります。」と出します。スマホでは、上270pxに舞台、下に座席表。動きを減らす設定では、カメラを飛ばさずに切り替えます。`,
  code:`// 目 e から点 p への線が、前の人の頭（中心 c・半径 r）に当たるか
const blocked = (e, p, c, r) => {
  const o = [0,1,2].map(i => (e[i] - c[i]) / r[i]);
  const d = [0,1,2].map(i => (p[i] - e[i]) / r[i]);
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const A = dot(d, d), B = dot(o, d), D = B*B - A * (dot(o, o) - 1);
  if (D < 0) return false;
  const t = (-B - Math.sqrt(D)) / A;
  return t > 0 && t < 1;
};
const seen = points.filter(p => !heads.some(h => blocked(eye, p, h.c, h.r))).length / points.length;` };
NOTE.seat = { source:[['Impress Watch：ホールの「見え方」を計算で確かめる取り組み', 'https://www.watch.impress.co.jp/docs/topic/1500146.html'], ['Wikipedia：Sightline (architecture)', 'https://en.wikipedia.org/wiki/Sightline_(architecture)']], checked:CK, verify:'前の人の頭ごしの見え方を席ごとに計算し、段差・手すりも調べる考え方は、上の記事を参考にしました。劇場の大きさと段の高さは、見本のために決めた架空の値です。前の席には、同じ背のおとなが全員すわっているものとして数えています。本物に使う時は、図面の寸法を入れてください。' };

/* ================= 日の当たらない席をさがす列車 =================
   太陽の高さと方角を、日付・時刻・場所から計算し、列車の向きを引く。すわった人の体の9か所から太陽へ線をのばし、
   窓を通りぬける所が3か所以上ある分を「日が当たる」と数える。絵の光も、同じ太陽・同じ窓・同じいすで落としている */
const TSEAT = [['A', '左の窓側', -1.13], ['B', '左の通路側', -.65], ['C', '右の通路側', .65], ['D', '右の窓側', 1.13]];
const TRAIN = `<div class="side"><p class="ttl">日の当たらない席をさがす</p><p class="num"></p><p class="msg"></p><fieldset class="seats"><legend class="vh">席を選ぶ</legend>${TSEAT.map(([k, n]) => `<label><input type="radio" name="mxdutrain" value="${k}"><span><b>${k}</b><i class="nm">${n}</i><i class="strip"></i><i class="mi"></i></span></label>`).join('')}</fieldset>
${radios('dir', '列車の向き', [['0', '行き（南へ）'], ['1', '帰り（北へ）']], '0')}${slider('dep', '出発の時刻', 360, 1020, 30, 960)}${slider('now', '車内の時刻', 0, 89, 1, 30)}<p class="cond">8月10日、晴れ。南北にまっすぐな<wbr>架空の路線（北緯35度、東経137度）。</p></div><svg class="cmp" viewBox="-44 -44 88 88" aria-hidden="true"><circle r="34"/><text y="-20">北</text><g class="tr"><path d="M0 -17L8 -6H4V16H-4V-6H-8Z"/></g><g class="su"><path d="M0 -36V-20"/><circle cy="-36" r="6.500"/></g></svg>`;
// NOAA の略算式。lat・lon は度、day は1月1日＝1、分は日本時間の0時から。高さと、北から時計回りの方角（度）を返す
const sunAt = (lat, lon, day, m) => { const g = TAU / 365 * (day - 1 + (m / 60 - 12) / 24), eq = 229.18 * (.000075 + .001868 * cos(g) - .032077 * sin(g) - .014615 * cos(2 * g) - .040849 * sin(2 * g)), de = .006918 - .399912 * cos(g) + .070257 * sin(g) - .006758 * cos(2 * g) + .000907 * sin(2 * g) - .002697 * cos(3 * g) + .00148 * sin(3 * g), h = ((m + eq + 4 * lon - 540) / 4 - 180) * D2R, p = lat * D2R, sz = sin(p) * sin(de) + cos(p) * cos(de) * cos(h); return { el:asin(clamp(sz, -1, 1)) / D2R, az:mod(atan2(sin(h), cos(h) * sin(p) - tan(de) * cos(p)) / D2R + 180, 360) }; };
function train(el){ return app(el, 'train', '列車の席ごとに、日が当たる時間をくらべる画面', '席・向き・時刻を変えて、くらべられます。', TRAIN.replaceAll('mxdutrain', P + '-tr' + (++uid)), (S) => {
  const { T } = S, q = (k) => $(S.box, `input[data-k=${k}]`), out = (k) => q(k).previousElementSibling, ss = $$(S.box, '.seats input'), ds = $$(S.box, '[data-k=dir] input'), num = $(S.box, '.num'), msg = $(S.box, '.msg'), cmp = $(S.box, '.cmp'), strips = $$(S.box, '.strip'), mis = $$(S.box, '.mi');
  // 車内の寸法（m）。x＝進む向き、z＋＝進行方向の右
  const PX = 1, HW = 1.42, WIN = { x:.37, y0:.88, y1:1.62 }, CE = 2.2, DUR = 90, HEAD0 = 180, LAT = 35, LON = 137, DAY = 222, hd = (d) => HEAD0 + d * 180;
  const dirOf = (m, d) => { const s = sunAt(LAT, LON, DAY, m), r = (s.az - hd(d)) * D2R, c = cos(s.el * D2R); return { ...s, v:[c * cos(r), sin(s.el * D2R), c * sin(r)] }; };
  const BOX = []; for (let i = -7; i <= 7; i++) for (const [, , z] of TSEAT){ const x = i * PX; BOX.push([x - .38, .42, z - .22, x - .24, 1.13, z + .22]); }   // 背もたれ
  const BODY = [[-.1, 1.2], [-.1, .98], [-.08, .78]].flatMap(([x, y]) => [-.1, 0, .1].map(z => [x, y, z]));
  const pass = (p, v) => { if (v[1] <= 0) return false; const t = v[2] > 0 ? (HW - p[2]) / v[2] : v[2] < 0 ? (-HW - p[2]) / v[2] : 1e9, y = p[1] + v[1] * t, x = p[0] + v[0] * t; if (t > 1e6 || y < WIN.y0 || y > WIN.y1 || abs(mod(x + PX / 2, PX) - PX / 2) > WIN.x) return false;
    return !BOX.some(b => { let a = .001, c = t; for (let k = 0; k < 3; k++){ const i = 1 / (v[k] || 1e-9), u = (b[k] - p[k]) * i, w = (b[k + 3] - p[k]) * i; a = max(a, min(u, w)); c = min(c, max(u, w)); } return a < c; }); };
  const lit = (z, v) => BODY.reduce((n, b) => n + pass([b[0], b[1], z + b[2]], v), 0) >= 3;
  const env = room(S, '#f4f1ea', '#c9b99c', [[-6, 7, 6, 8, 8, '#ffffff', 2.4, .7], [7, 5, 4, 6, 6, '#dfeaf0', 1.8, .7], [0, 10, -3, 9, 9, '#ffffff', 1.4, .8]]);
  const R = cine(S, { bg:'#e7d3ad', fov:23, pos:[2.9, 6.3, 8.6], tgt:[0, .78, -.02], shift:[.185, 0], nar:{ fov:27, pos:[2.6, 7.6, 7.4], tgt:[0, .55, 0], shift:[0, 0], vig:.06 }, env, envK:.62, key:{ at:[0, 8, 0], color:'#fff', k:3, soft:.035, box:4.4, bias:.0009, nb:.01 }, ao:[.24, .95], exp:1.0, vig:.16, near:1, far:40 });
  const cream = skin(S, { color:'#f0e4cd', roughness:.55 }), wood = skin(S, { color:'#8a5a38', roughness:.45 }, { color:'diffuseColor.rgb *= .8 + .35 * n2(vec2(vW.x * 3. + vW.y * 2., vW.y * 60. + vW.z * 50.));' }), brass = skin(S, { color:'#c99a4e', roughness:.3, metalness:1 }), cut = skin(S, { color:'#b8452b', roughness:.7 }), white = skin(S, { color:'#fbf7ee', roughness:.9 });
  { const g = new T.PlaneGeometry(60, 60); g.rotateX(-PI / 2); const m = R.add(g, skin(S, { color:'#e7d3ad', roughness:.95 }), null, false); m.position.y = -.5; m.receiveShadow = false; }
  const X0 = -2.55, X1 = 2.55, LEN = X1 - X0;
  { const f = R.add(new T.BoxGeometry(LEN, .12, HW * 2 + .16), skin(S, { color:'#d9c7a5', roughness:.5 }, { color:'if (abs(vW.z) < .3 && vON.y > .5) diffuseColor.rgb = vec3(.62, .2, .1) * (.85 + .3 * n2(vW.xz * 90.)); else diffuseColor.rgb *= .94 + .1 * n2(vW.xz * 40.); if (abs(abs(vW.z) - .285) < .012) diffuseColor.rgb = vec3(.75, .5, .2);' })); f.position.y = -.06; const u = R.add(new T.BoxGeometry(LEN, .3, HW * 2 + .16), cut); u.position.y = -.27; }
  // 横の壁：窓を1列に1つ。手前の壁と屋根は、影だけを落とす
  const wallShape = (h) => { const s = new T.Shape(); s.moveTo(X0, 0); s.lineTo(X1, 0); s.lineTo(X1, h); s.lineTo(X0, h); s.closePath(); for (let i = -2; i <= 2; i++) if (h > WIN.y1){ const p = new T.Path(), a = i * PX - WIN.x, b = i * PX + WIN.x, r = .07; p.moveTo(a + r, WIN.y0); p.lineTo(b - r, WIN.y0); p.absarc(b - r, WIN.y0 + r, r, -PI / 2, 0); p.absarc(b - r, WIN.y1 - r, r, 0, PI / 2); p.absarc(a + r, WIN.y1 - r, r, PI / 2, PI); p.absarc(a + r, WIN.y0 + r, r, PI, PI * 1.5); s.holes.push(p); } return s; };
  const ghost = new T.MeshBasicMaterial({ colorWrite:false, depthWrite:false }), longWall = (z) => { const s = new T.Shape(); s.moveTo(-9, 0); s.lineTo(9, 0); s.lineTo(9, CE); s.lineTo(-9, CE); s.closePath(); for (let i = -8; i <= 8; i++){ const p = new T.Path(), a = i * PX - WIN.x, b = i * PX + WIN.x; p.moveTo(a, WIN.y0); p.lineTo(b, WIN.y0); p.lineTo(b, WIN.y1); p.lineTo(a, WIN.y1); p.closePath(); s.holes.push(p); } const m = R.add(new T.ExtrudeGeometry(s, { depth:.02, bevelEnabled:false }), ghost); m.position.z = z; m.receiveShadow = false; };
  longWall(HW + .06); longWall(-HW - .08); { const m = R.add(new T.BoxGeometry(18, .05, HW * 2 + .2), ghost); m.position.y = CE + .03; m.receiveShadow = false; }
  { const w = R.add(new T.ExtrudeGeometry(wallShape(CE - .12), { depth:.07, bevelEnabled:false }), cream, null, false); w.position.z = -HW - .07; const c = R.add(new T.BoxGeometry(LEN, .03, .075), cut, null, false); c.position.set(0, CE - .105, -HW - .035); const p = R.add(new T.BoxGeometry(LEN, .62, .02), wood, null, false); p.position.set(0, .31, -HW + .01); for (let i = -2; i <= 2; i++){ const sh = rr(T, -WIN.x - .035, WIN.y0 - .035, WIN.x * 2 + .07, WIN.y1 - WIN.y0 + .07, .09); sh.holes.push(new T.Path(rr(T, -WIN.x, WIN.y0, WIN.x * 2, WIN.y1 - WIN.y0, .07).getPoints(8))); const f = R.add(plate(T, sh, .035, .006), wood, null, false); f.position.set(i * PX, 0, -HW + .0); }
    for (const z of [-1.32, -1.2, -1.08]){ const r = R.add(new T.CylinderGeometry(.011, .011, LEN, 10), brass, null, false); r.rotation.z = PI / 2; r.position.set(0, 1.82, z); } for (let i = -2; i <= 3; i++){ const a = R.add(tube(T, [[0, 1.94, -HW], [0, 1.86, -1.3], [0, 1.83, -1.06]], .013, 14, 8), brass, null, false); a.position.x = i * PX - .5; } const n = R.add(new T.BoxGeometry(LEN, .3, .07), cream); n.position.set(0, .15, HW + .035); const nc = R.add(new T.BoxGeometry(LEN, .02, .072), cut); nc.position.set(0, .31, HW + .035); }
  // いす：青緑のモケット
  const moq = skin(S, { color:'#0f6a66', roughness:.9, sheen:1, sheenRoughness:.45, sheenColor:'#7fe0cf' }, { color:'vec2 p = vec2(vW.z * 26., (vW.y + vW.x) * 26.); vec2 c = fract(p) - .5; float d = abs(c.x) + abs(c.y); diffuseColor.rgb *= .92 + .28 * smoothstep(.2, .12, d); diffuseColor.rgb *= .9 + .2 * n3(vW * 160.);' });
  { const mk = (g, mat, f) => { const m = R.many(g, mat, 20); let k = 0; for (let i = -2; i <= 2; i++) for (const [, , z] of TSEAT) m.setMatrixAt(k++, f(i * PX, z)); return m; }; mk(rbox(S, .15, .74, .45, .055, 4), moq, (x, z) => mtx(T, x - .31, .79, z, 0, 0, .06)); mk(rbox(S, .5, .16, .45, .06, 4), moq, (x, z) => mtx(T, x - .02, .41, z, 0, 0, .03)); mk(rbox(S, .165, .2, .34, .03, 3), white, (x, z) => mtx(T, x - .325, 1.075, z, 0, 0, .06)); mk(new T.BoxGeometry(.4, .3, .06), brass, (x, z) => mtx(T, x - .05, .17, z));
    const ar = R.many(rbox(S, .4, .05, .05, .02, 2), wood, 30); let k = 0; for (let i = -2; i <= 2; i++) for (const z of [-1.39, -.89, -.4, .4, .89, 1.39]) ar.setMatrixAt(k++, mtx(T, i * PX - .05, .62, z)); }
  // すわる人
  const man = R.group(); { const c = skin(S, { color:'#f7ecd9', roughness:.75 }), a = skin(S, { color:'#e8602c', roughness:.8 }); const h = R.add(new T.SphereGeometry(1, 30, 22), c, man); h.scale.set(.095, .12, .085); h.position.set(-.1, 1.2, 0); R.add(loft(T, 22, 36, (u, v, o) => { const t = v * TAU, r = u < .1 ? sqrt(u / .1) : u > .8 ? sqrt(max(0, 1 - ((u - .8) / .2) ** 2)) * .86 + .06 : 1; o[0] = -.13 + cos(t) * .095 * r + u * .02; o[1] = .5 + u * .59; o[2] = -sin(t) * lerp(.135, .185, sm(.2, .75, u)) * r; }), a, man); for (const s of [-1, 1]){ R.add(tube(T, [[-.1, .55, s * .08], [.18, .56, s * .09], [.3, .5, s * .09], [.31, .25, s * .09], [.31, .05, s * .09]], .058, 30, 14), c, man); R.add(tube(T, [[-.11, 1.0, s * .19], [-.05, .78, s * .215], [.12, .66, s * .13]], .038, 20, 12), a, man); const f = R.add(rbox(S, .2, .07, .09, .03), wood, man); f.position.set(.36, .035, s * .09); } }
  const st = { s:0, d:0, dep:930, now:40, z:TSEAT[0][2], L:null, sun:null }, clk = (m) => `${floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, c1 = new T.Color(), c2 = new T.Color('#ff8a3c'), c3 = new T.Color('#fff3dc');
  const calc = () => { st.L = TSEAT.map(([, , z]) => Array.from({ length:DUR }, (_, i) => lit(z, dirOf(st.dep + i, st.d).v))); };
  const read = (re = true) => { st.d = +ds.find(r => r.checked).value; st.dep = +q('dep').value; st.now = +q('now').value; st.s = ss.findIndex(r => r.checked); text(out('dep'), clk(st.dep)); text(out('now'), clk(st.dep + st.now)); if (re) calc(); const n = st.L.map(a => a.filter(Boolean).length), lo = min(...n), best = TSEAT.filter((_, i) => n[i] === lo).map(x => x[0]);
    strips.forEach((e, i) => { let s = '', a = 0; for (let k = 1; k <= DUR; k++) if (k === DUR || st.L[i][k] !== st.L[i][a]){ if (st.L[i][a]) s += `<i style="left:${(a / DUR * 100).toFixed(2)}%;width:${((k - a) / DUR * 100).toFixed(2)}%"></i>`; a = k; } html(e, s + `<u style="left:${((st.now + .5) / DUR * 100).toFixed(2)}%"></u>`); text(mis[i], n[i] + '分'); ss[i].setAttribute('aria-label', `${TSEAT[i][0]}席、${TSEAT[i][1]}。日が当たるのは90分のうち${n[i]}分`); });
    html(num, `${TSEAT[st.s][0]}<small>席は</small>${n[st.s]}<small>分</small>`); const a = n[st.s] ? '90分のうち、日が当たる時間です。' : '90分のあいだ、体に日が当たりません。', b = best.length === 4 ? 'どの席も同じです。' : `いちばん少ないのは${best.join('・')}席（${lo}分）。`; html(msg, lines(a, b)); S.dirty = true; return `${TSEAT[st.s][0]}席は${n[st.s]}分。${a}${b}`; };
  const upd = (re) => { S.say(read(re)); S.set(); }; ss.forEach(r => r.addEventListener('change', () => upd(false))); ds.forEach(r => r.addEventListener('change', () => upd(true))); q('dep').addEventListener('input', () => upd(true)); q('now').addEventListener('input', () => upd(false));
  // 光は、つまみで飛ばしても、太陽が空を動くようにあとから追いつく
  st.m = 970; st.r = 0; S.sim = (dt) => { const z = TSEAT[st.s][2], m = st.dep + st.now, a = st.m, b = st.z, c = st.r; st.m = damp(a, m, 7, dt); st.z = damp(b, z, 7, dt); st.r = damp(c, st.d, 5, dt); if (abs(st.m - m) + abs(st.z - z) + abs(st.r - st.d) < .003){ st.m = m; st.z = z; st.r = st.d; } return a !== st.m || b !== st.z || c !== st.r; };
  S.draw = () => { const s = dirOf(st.m, st.r), e = max(.5, s.el); R.L.position.set(s.v[0] * 11, max(.1, s.v[1]) * 11, s.v[2] * 11); const k = 1 - Math.exp(-e / 13); R.L.color.copy(c2).lerp(c1.copy(c3), pow(k, .8)); R.L.intensity = lerp(2.4, 7.2, k); R.W.environmentIntensity = lerp(.36, .5, k); man.position.set(0, 0, st.z); const j = max(0, sin(PI * inv(0, 1, abs(st.z - TSEAT[st.s][2])))) * .12; man.position.y = j;
    $(cmp, '.tr').setAttribute('transform', `rotate(${(HEAD0 + st.r * 180).toFixed(1)})`); $(cmp, '.su').setAttribute('transform', `rotate(${s.az.toFixed(1)})`); };
  S.reset = () => { ss[0].checked = true; ds[0].checked = true; q('dep').value = 960; q('now').value = 30; read(); st.m = 990; st.z = TSEAT[0][2]; st.r = 0; }; S.reset(); S.calc = { sunAt, TSEAT };
  S.auto = [[1, S.slide(q('now'), 80, 2600)], [5.2, () => S.tap(ss[3].parentNode, () => { ss[3].checked = true; upd(false); })], [7.6, () => S.tap(ds[1].parentNode, () => { ds[1].checked = true; upd(true); })], [10.4, S.slide(q('dep'), 540, 2400)], [14.6, () => S.tap(ds[0].parentNode, () => { S.reset(); st.m = 580; st.r = .99; })]]; S.period = 18;
}); }
IT.train = { name:'日の当たらない席をさがす列車', en:'Find the Shady Seat', wide:true, h:510, init:train, tags:['計算した日ざし', '断面の模型', '席選び'],
  desc:'屋根と手前の壁を外した車内に、窓の形の日ざしが落ち、時刻のつまみで床から席へ動く。太陽の高さと方角は、日付・時刻・場所から計算している。4つの席の帯の黄色が日の当たる時間で、乗る前に、まぶしい席をさけられる。',
  recipe:[['太陽の位置', 'NOAA の略算式。8月10日、北緯35度、東経137度'], ['日が当たるの決め方', '上半身の9か所のうち、窓ごしに太陽が見える所が3か所以上'], ['窓', '幅74cm・高さ74cm、床から88cm、1列に1つ'], ['いす', '1列の間は1m。背もたれの高さ113cmまで光をさえぎる'], ['乗る時間', '90分。1分ごとに調べて、帯にする'], ['光', '太陽の光が1つ。低いほど、だいだい色に寄せる'], ['カメラ', '画角23度、右前の上から'], ['描くとき', '値が変わったときだけ描き直す']],
  reduce:'光と人は途中を動かさず、選んだ時刻と席の形にすぐ切り替えます。',
  prompt:'列車の席を選ぶ画面を作ってください。左に操作、右に立体の車内を置きます。車内は、屋根と手前の壁を取った模型を、右前の上から画角23度で見ます。通路をはさんで2席ずつ、5列。いすは青緑の布、壁は生成り、腰板は木、外側の下に朱色の帯を1本。背景は明るい麦わら色です。\n光は太陽の1つだけにします。日付・時刻・緯度・経度から太陽の高さと方角を計算し、列車の進む向きを引いて、車内での向きに直してください。見えない屋根と壁にも影を落とさせ、窓の形の光が床といすに落ちるようにします。太陽が低いほど、光をだいだい色に寄せます。\n操作は、席 A〜D のラジオボタン、行きと帰りのラジオボタン、出発の時刻（30分きざみ）と車内の時刻（1分きざみ）のつまみです。席ごとに、すわった人の上半身の9か所から太陽へ線を引き、窓を通って背もたれにも当たらない所が3か所以上ある分を「日が当たる」と数え、90分の帯と分数で出してください。いちばん少ない席を文でも伝えます。同じ分数の席は全部書きます。\n席を選ぶと、人の模型が約0.6秒でその席へ移ります。つまみを動かすと、光は約0.5秒で追いつきます。日付・場所・晴れの前提を、画面に必ず書いてください。\nスマホでは車内を上、操作を下に置き、横にはみ出さないようにします。キーボードだけで全部動かせるようにし、席ごとの分数は読み上げにも入れてください。動きを減らす設定では、途中を見せずに結果へ切り替えます。',
  code:`// 席から太陽へ線を引き、窓を通るかを調べる（単位は m。z＋が進む向きの右）
const HALF = 1.42, WIN = { half:.37, low:.88, top:1.62 }, PITCH = 1;

function seesSun(p, sun, seatBacks){          // p＝体の1点、sun＝太陽への向き
  if (sun.y <= 0 || !sun.z) return false;     // 日の出前・日の入り後
  const t = ((sun.z > 0 ? HALF : -HALF) - p.z) / sun.z;   // 横の壁までの長さ
  const x = p.x + sun.x * t, y = p.y + sun.y * t;
  const fromCenter = Math.abs(x - Math.round(x / PITCH) * PITCH);
  if (y < WIN.low || y > WIN.top || fromCenter > WIN.half) return false;
  return !seatBacks.some(b => hitsBox(p, sun, t, b));     // 背もたれのかげ
}

// 90分を1分ずつ。体の9か所のうち3か所に当たる分を数える
const minutes = [...Array(90).keys()].filter(i => {
  const sun = toCar(sunAt(LAT, LON, DAY, depart + i), heading);
  return body.filter(p => seesSun(p, sun, seatBacks)).length >= 3;
}).length;` };
NOTE.train = { source:[['NOAA：General Solar Position Calculations（太陽の位置の略算式）', 'https://gml.noaa.gov/grad/solcalc/solareqns.PDF']], checked:CK, verify:'計算に入れているのは太陽の位置・窓・背もたれだけで、山・建物・雲・カーテン・となりの人のかげは入れていません。窓といすの寸法も、この見本で決めた架空の値です。本当の列車に使うときは、車両の寸法と、区間ごとの線路の向きに入れ替えてください。' };

/* ---- 登録 ---- */
const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'ui', label:'画面の中の立体', icon:'▣', intro:'立体を、<b>答えを確かめる道具</b>として使う画面の部品です。角を曲がれるか、日が当たるか、前の人の頭で隠れるかは、平らな表では分かりにくい物です。どの見本も、絵に描いた形そのものから計算し、<b>同じ値を文字でも</b>出しています。操作は本物のボタンとつまみなので、マウス・指・キーボードのどれでも動かせます。店・町・劇場・品物の値段は、すべて架空です。', sections:[
{ title:'行く前に、その場に立つ', note:'席や道のように、行ってみないと分からない事を、先に見せます。', layout:'cards lg', items:pick('seat', 'train', 'hill') },
{ title:'買う・送る前に、大きさをくらべる', note:'数字だけでは浮かばない大きさや量を、同じ縮尺の物どうしで見せます。', layout:'cards lg', items:pick('sofa', 'parcel', 'cake', 'water') },
{ title:'まちがいを減らす', note:'重さや、ふたのように、体で知っている決まりを借りて、決める助けにします。', layout:'cards lg', items:pick('scale', 'guard') },
].filter(s => s.items.length) });
const notes = {}; for (const k in NOTE) if (IT[k]) notes[IT[k].name] = NOTE[k];
VD.annotate(TABS, notes);
})();
