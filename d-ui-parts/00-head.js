/* 3Dの動き表現集 — 画面の中の立体
   立体を飾りではなく、答えを確かめる道具として使う画面の部品。角を曲がれるか、日が当たるか、前の人の頭で隠れるか、どれだけ場所を取るかを、
   絵に描いた形そのものから計算して、同じ値を文字でも出す。操作は本物の button・input。触るまでは自動で実演する。
   app() … 画面の土台（時計・実演・読み上げ）　cine() … 立体を写すカメラ（やわらかい影・すき間の影・色の調整。変わった時だけ描き直す） */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, rng, noise, fbm, Spring } = MX, PI = Math.PI, D2R = PI / 180, { sin, cos, tan, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan, atan2, asin, acos } = Math;
const P = 'mx-d-ui', IT = {}, NOTE = {}, CK = '2026年12月23日';
const $ = (r, s) => r.querySelector(s), $$ = (r, s) => [...r.querySelectorAll(s)];
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lines = (...a) => a.filter(Boolean).map(x => `<span>${x}</span>`).join('');   // 文ごとに折り返す
const yen = (n) => round(n).toLocaleString('ja-JP');
// つまみの値（output）を変えたら、読み上げにも同じ言葉をわたす（「960」でなく「16:00」と読む）
const text = (e, s) => { if (e._t !== s){ e._t = s; e.textContent = s; if (e.localName === 'output') e.nextElementSibling.setAttribute('aria-valuetext', s); } }, html = (e, s) => { if (e._t !== s){ e._t = s; e.innerHTML = s; } };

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
  const k = o.key, L = new T.DirectionalLight(k.color, k.k), b = k.box || 3; L.position.set(...k.at); if (k.to) L.target.position.set(...k.to); L.castShadow = true; L.shadow.mapSize.set(k.map || 1536, k.map || 1536); const D = L.position.distanceTo(L.target.position); Object.assign(L.shadow.camera, { left:-b, right:b, top:b, bottom:-b, near:max(.1, D - b * 2.2), far:D + b * 2.2 }); L.shadow.bias = -(k.bias ?? .0012); L.shadow.normalBias = k.nb ?? .012; L.shadow.radius = k.soft ?? .5; W.add(L, L.target);
  const rt = new T.WebGLRenderTarget(pw, ph, { type:T.HalfFloatType, samples:4, generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter, magFilter:T.LinearFilter, depthTexture:new T.DepthTexture(pw, ph, T.FloatType) }), at = new T.WebGLRenderTarget(ceil(pw / 2), ceil(ph / 2), { depthBuffer:false }), out = new T.WebGLRenderTarget(pw, ph, { depthBuffer:false });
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
      float a = 0.; vec2 e = px * 2., h = v + (mod(floor(gl_FragCoord.xy), 2.) - .5) * px; for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) a += texture2D(tA, h + (vec2(i, j) * 2. - 1.) * e).x; a /= 4.; a = mix(a, 1., smoothstep(1.5, 4., max(c.r, max(c.g, c.b))) * .7 + min(.6, c0 / mb * .6)); c *= a;
      vec3 g = vec3(0.); for (int i = 0; i < 6; i++){ float t = float(i) * 1.0472; vec2 d = vec2(cos(t), sin(t)); g += max(textureLod(tC, v + d * px * 9., 3.).rgb - .9, 0.) * .6 + max(textureLod(tC, v + d * px * 26., 4.5).rgb - .9, 0.) * .4; } c += g / 6. * gl * 4.;
      vec2 q = v - .5; c *= ex * (1. - vig * smoothstep(.15, .95, dot(q, q) * 2.4)); c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, sat); c = neutral(max(c, 0.));
      c = mix(12.92 * c, 1.055 * pow(max(c, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (ign(gl_FragCoord.xy + 17.) - .5) / 255.; gl_FragColor = vec4(c, 1.); }` }), mS = full(M);
  const cp = new T.ShaderMaterial({ uniforms:{ t:{ value:out.texture } }, depthTest:false, depthWrite:false, vertexShader:VS, fragmentShader:'varying vec2 v; uniform sampler2D t; void main(){ gl_FragColor = texture2D(t, v); }' }), cq = new T.Mesh(Q, cp); cq.frustumCulled = false; V.scene.add(cq); V.tone = T.NoToneMapping;
  V.offs.push(() => { rt.dispose(); rt.depthTexture.dispose(); at.dispose(); out.dispose(); aoM.dispose(); M.dispose(); L.dispose(); W.traverse(x => { if (x.isInstancedMesh) x.dispose(); if (x.geometry) x.geometry.dispose(); [].concat(x.material || []).forEach(m => m.dispose()); }); });
  const v0 = new T.Vector3(), R = S.R = { W, L, cam, pos, tgt, U, nar, C, fov:C.fov, focus:null, shift:C.shift || [0, 0],
    add(g, m, p, sh = true){ const x = new T.Mesh(g, m); x.castShadow = sh; x.receiveShadow = true; (p || W).add(x); return x; }, group(p){ const g = new T.Group(); (p || W).add(g); return g; },
    many(g, m, n, p, sh = true){ const x = new T.InstancedMesh(g, m, n); x.castShadow = sh; x.receiveShadow = true; x.frustumCulled = false; (p || W).add(x); return x; },
    look(){ if (!R.gw){ R.gw = S.gl.clientWidth; R.gh = S.gl.clientHeight; } cam.fov = R.fov; const [sx, sy] = R.shift; if (sx || sy) cam.setViewOffset(pw, ph, -sx * pw, sy * ph, pw, ph); cam.updateProjectionMatrix(); cam.position.copy(pos); cam.lookAt(tgt); cam.updateMatrixWorld(); },
    // 立体の中の点が、画面（.app）の何 px に見えるか
    at(x, y, z){ v0.set(x, y, z).project(cam); return [(v0.x + 1) / 2 * R.gw, (1 - v0.y) / 2 * R.gh, v0.z]; },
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

