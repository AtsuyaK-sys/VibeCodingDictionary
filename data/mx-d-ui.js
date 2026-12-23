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
