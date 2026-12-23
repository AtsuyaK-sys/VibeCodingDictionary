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
<button type="button" class="go">入口から運んでみる</button></div><svg class="ov" aria-hidden="true"></svg><div class="loupe" aria-hidden="true"><i>真上から見た角</i><svg viewBox="-60 -60 120 120"><polygon class="so"/><path class="wa" d="M0 0H90V90H0Z"/><path class="gap"/><text class="lw" x="25" y="31">壁</text><text class="ls">ソファ</text></svg><b></b></div>`;
function sofa(el){ return app(el, 'sofa', 'ソファが廊下の角を曲がれるか確かめる画面', '変えると、いちばん狭い所で止まります。', SOFA, (S) => {
  const { T } = S, q = (k) => $(S.box, `input[data-k=${k}]`), out = (k) => q(k).previousElementSibling, ups = $$(S.box, '[data-k=up] input'), num = $(S.box, '.num'), msg = $(S.box, '.msg'), go = $(S.box, '.go'), ov = $(S.box, '.ov'), lp = $(S.box, '.loupe'), lb = $(lp, 'b'), so = $(lp, '.so'), gp = $(lp, '.gap'), ls = $(lp, '.ls');
  const env = room(S, '#eaf0f6', '#cfc6b8', [[-7, 6, 4, 8, 7, '#fff4e4', 5, .6], [6, 5, -6, 7, 5, '#cfe0f5', 2.2, .6], [0, 10, 0, 9, 9, '#ffffff', 2, .8]]);
  const R = cine(S, { bg:'#8fa3b3', fov:18, pos:[3.3, 9.6, 9.9], tgt:[.42, .12, .2], shift:[.155, .01], nar:{ fov:20.5, pos:[3.1, 10.8, 9.6], tgt:[.42, 0, .1], shift:[0, 0], vig:.05 }, env, envK:.74, key:{ at:[-3.6, 6.4, 4.2], color:'#fff0da', k:2.5, soft:.2, box:4.2, bias:.0009 }, ao:[.3, .85], exp:1.04, vig:.14, near:1, far:40 });
  const uw = { value:1 }, XR = 2.35, ZR = 1.75, H = .58, TH = .11, HT = .8, CEIL = 2.4;
  const table = skin(S, { color:'#8fa3b3', roughness:.9 }, { color:'diffuseColor.rgb *= .97 + .05 * fb2(vW.xz * 3.);' }), plaster = skin(S, { color:'#f6f2ea', roughness:.88 }, { color:'diffuseColor.rgb *= .965 + .05 * fb2(vW.xz * 9. + vW.y * 7.);' }), cut = skin(S, { color:'#33445a', roughness:.7 });
  const fl = skin(S, { color:'#efe9de', roughness:.62 }, { uniforms:{ uw }, color:`vec2 p = vW.xz; bool a = p.y > -uw && p.y < 0. && p.x > -uw, b = p.x > -uw && p.x < 0. && p.y > -uw; if (a || b){ vec2 q = p.y < 0. ? p.yx : p; float k = floor(q.x / .13), o = h2(vec2(k, 3.)) * 1.3, j = floor((q.y + o) / 1.1); float g = h2(vec2(k, j)); vec3 c = mix(vec3(.62,.43,.27), vec3(.74,.55,.36), g); c *= .9 + .2 * n2(vec2(q.x * 70., q.y * 4. + g * 40.)); float e = min(fract(q.x / .13), 1. - fract(q.x / .13)) * .13; c *= mix(.62, 1., smoothstep(.0, .006, e)); diffuseColor.rgb = c; }` });
  { const g = new T.PlaneGeometry(60, 60); g.rotateX(-PI / 2); R.add(g, table).position.y = -.16; }
  const base = R.add(rbox(S, XR + 1.62, .15, ZR + 1.62, .02), fl); base.position.set((XR - 1.62) / 2, -.075, (ZR - 1.62) / 2);
  const land = R.add(rbox(S, 2.9, .15, 2.1, .02), fl); land.visible = false;   // 廊下の入口の外の床。入らない大きさの時だけ、ここに止める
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
  const st = { pan:0, L:1.8, d:.8, w:.9, up:0, u:1, phi:0, yaw:0, o:null }; const cm = (v) => floor(v * 100 + 1e-6), cmUp = (v) => ceil(v * 100 - 1e-6);
  const read = () => { for (const k of ['L', 'd', 'w']){ st[k] = +q(k).value / 100; text(out(k), q(k).value + 'cm'); } st.up = +ups.find(r => r.checked).value; const { L, d, w } = st, A = solve(L, d, w), B = solve(d, HT, w), diag = hypot(L, min(d, HT)), rise = diag <= CEIL + 1e-9, upOk = B.ok && rise, o = st.o = st.up ? B : A; st.rise = rise; fit(L, d); uw.value = w;
    outA.position.set((XR - w - TH) / 2, 0, -w - TH / 2); outA.children[0].children.forEach(m => m.scale.x = (XR + w + TH) / (XR + 1.4 + TH)); outB.position.set(-w - TH / 2, 0, (ZR - w) / 2); outB.children[0].children.forEach(m => m.scale.z = (ZR + w) / (ZR + 1.4));
    let n, a, b; const ok = st.ok = o.ok && (!st.up || rise); n = ok ? '曲がれます' : '曲がれません'; b = '';
    if (ok){ a = o.m < .01 ? 'あまりは1cmもありません。' : `いちばん狭い所で、${cm(o.m)}cmあまります。`; b = o.m < .1 ? '手の厚みを考えると、きびしい広さです。' : '手の厚みは入れていません。'; }
    else if (st.up && !rise && !o.ok){ n = '通せません'; a = `起こす途中で、天井に${cmUp(diag - CEIL)}cmつかえます。`; b = o.enter ? `起こせても、角で${cmUp(-o.m)}cm足りません。` : `立てても幅${cmUp(o.b)}cmで、${cmUp(o.b - w)}cm入りません。`; }   // 理由が2つある時は、両方書く
    else if (st.up && !rise){ n = '起こせません'; a = `起こす途中で、ななめの長さが${cmUp(diag)}cm。`; b = `天井の${CEIL * 100}cmにつかえます。`; }
    else { a = o.enter ? `いちばん狭い所で、${cmUp(-o.m)}cm足りません。` : `まっすぐの所でも、${cmUp(o.b - w)}cm足りません。`; if (!st.up) b = upOk ? '立てて運ぶと、曲がれます。' : '立てて運んでも、通せません。'; }
    text(num, n); num.dataset.s = ok ? 'ok' : 'ng'; html(msg, lines(a, b)); S.dirty = true; return n + '。' + a + b; };
  const outK = (o) => st.w + ZR - o.a - .04, inK = (o) => st.w + XR - o.a - .04;
  const probe = () => { const o = st.o; if (st.up && !st.rise) return .45; return !o.enter ? 0 : !o.ok ? 1 + o.ts / (PI / 2) : o.kind === 'turn' ? 1.5 : 2 + max(.02, st.w - o.b / 2) / outK(o); };   // いちばん狭い所
  const pose = () => { const o = st.o, u = st.u, t = o.kind === 'turn' || !o.ok ? clamp(u - 1) * PI / 2 : 0, ix = u < 1 ? (1 - u) * inK(o) : 0, oz = u > 2 ? (u - 2) * outK(o) : 0; if (!o.enter) return { x:XR + .02 + max(o.a / 2, st.L / 2 * cos(st.phi) + HT / 2 * sin(st.phi)) + u * .45, z:-st.w / 2, t:0 }; return { x:o.a * cos(t) / 2 + sin(t) * o.b / 2 + ix - st.w, z:o.a * sin(t) / 2 + cos(t) * o.b / 2 + oz - st.w, t }; };
  const to = (b, ms, e, done, o = {}) => { const a = st.u; S.go('run', ms, (k) => { st.u = lerp(a, b, k); }, { ease:e, done, ...o }); }, settle = (ms = 520) => { to(probe(), ms, ease.outCubic); S.set(); };
  const run = () => { S.say(read()); const o = st.o; if (S.rm){ st.u = probe(); S.set(); return; } if (st.up && !st.rise){ st.lift = 1; S.go('lift', 1600, (k) => { st.lift = 1 - .5 * sin(PI * k); }, { ease:ease.linear }); S.set(); return; }
    st.u = 0; if (!o.enter){ S.go('run', 1500, (k) => { st.u = k < .6 ? 1.4 * (1 - k / .6) ** 2 : .16 * sin(PI * (k - .6) / .4) * (1 - k); }, { ease:ease.linear }); S.set(); return; }
    const outro = () => to(3, 1500, ease.inOutQuad, () => S.go('run', 1, () => {}, { delay:700, done:() => settle(1300) }));
    to(1, 1400, ease.inOutQuad, () => { if (!o.ok){ const e = 1 + o.ts / (PI / 2); to(e, 700 + 2400 * (e - 1), ease.inOutQuad, () => S.go('run', 700, (k) => { st.u = 1 + (e - 1) * (1 - .3 * sin(PI * 2 * k) ** 2 * (1 - k)); }, { ease:ease.linear })); }
      else if (o.kind === 'turn') to(2, 3300, (x) => { const y = x * 2 - 1; return .5 + .5 * (y * .55 + y * y * y * .45); }, outro); else { st.u = 2; outro(); } }); S.set(); };
  ['L', 'd', 'w'].forEach(k => q(k).addEventListener('input', () => { const s = read(); settle(); S.say(s); })); ups.forEach(r => r.addEventListener('change', () => { const s = read(); settle(900); S.say(s); })); go.onclick = run; once(go);
  st.lift = 1; S.sim = (dt) => { const p = st.up ? (st.rise ? PI / 2 : asin(clamp(CEIL / hypot(st.L, min(st.d, HT)))) - atan2(min(st.d, HT), st.L)) * st.lift : 0, y = st.up && st.d > HT ? PI / 2 : 0, a = st.phi, b = st.yaw; st.phi = damp(a, p, 5, dt); st.yaw = damp(b, y, 7, dt); if (abs(st.phi - p) + abs(st.yaw - y) < .002){ st.phi = p; st.yaw = y; } const g = st.pan, h = st.o.enter ? 0 : 1; st.pan = abs(g - h) < .003 ? h : damp(g, h, 6, dt); return a !== st.phi || b !== st.yaw || g !== st.pan; };
  // 天井の高さを示す、細い棒
  const rod = R.add(merge(T, [[new T.BoxGeometry(.016, CEIL - H, .016), mtx(T, -.03, (CEIL + H) / 2, -.03)], [new T.BoxGeometry(1.6, .016, .016), mtx(T, .77, CEIL, -.03)], [new T.BoxGeometry(.016, .016, 1), mtx(T, -.03, CEIL, .47)], [new T.BoxGeometry(1.6, .016, .016), mtx(T, .77, CEIL, .97)], [new T.BoxGeometry(.016, .016, 1), mtx(T, 1.57, CEIL, .47)]]), cut, null, false), sheet = R.add(new T.PlaneGeometry(1.6, 1), new T.MeshBasicMaterial({ color:'#ffffff', transparent:true, opacity:.34, depthWrite:false, side:T.DoubleSide }), rod, false); sheet.rotation.x = -PI / 2; sheet.position.set(.77, CEIL, .47); sheet.receiveShadow = false; sheet.renderOrder = 3; const tip = new T.Vector3();
  const f0 = R.fov, y0 = R.tgt.y, x0 = R.tgt.x, p0 = R.pos.x;
  S.draw = () => { const { w, L } = st, o = st.o, { x, z, t } = pose(), c = cos(t), s = sin(t), rk = sin(st.phi); { const e = max(0, w - .9) * rk; R.fov = f0 * (1 + .17 * rk + .3 * e); R.tgt.y = y0 + .5 * rk + .45 * e; const g = st.pan; R.tgt.x = x0 + 1.45 * g; R.pos.x = p0 + 1.45 * g; R.fov *= 1 + (R.nar ? .38 : .34) * g; land.visible = !o.enter; land.position.set(XR + 1.45, -.0752, -w / 2); } R.look();   // 立てる時は、上まで入るように少し引く
    sg.position.set(x, 0, z); sg.rotation.y = t; const cy = L / 2 * sin(st.phi) + HT / 2 * cos(st.phi); gi.rotation.set(0, st.yaw, 0, 'YXZ'); gi.rotation.z = st.phi; const lx = -sin(st.phi) * HT / 2, ly = cos(st.phi) * HT / 2; gi.position.set(-lx * cos(st.yaw), cy - ly, lx * sin(st.yaw));
    // 内がわの角（原点）から、床の形までのいちばん近い点
    const K = clamp(17 / max(o.m, .01), 60, 180), W = S.gl.clientWidth, Hh = S.gl.clientHeight, ha = o.a / 2, hb = o.b / 2, px = -x * c + z * s, pz = -x * s - z * c, nx = clamp(px, -ha, ha), nz = clamp(pz, -hb, hb), wx = x + nx * c + nz * s, wz = z - nx * s + nz * c, gap = hypot(wx, wz), on = o.enter && (!st.up || st.rise) && gap * K < 44, stop = !o.enter && st.u < .02, here = abs(st.u - probe()) < .02, hot = !o.ok && on && here;
    const P2 = (a, b, h) => R.at(a, b, h).slice(0, 2).map(v => v.toFixed(1)); let v = ''; if (!o.enter){ const c = P2(XR, H, -w); v += `<text x="${(+c[0] - 6).toFixed(1)}" y="${(+c[1] - 14).toFixed(1)}">廊下 ${round(w * 100)}cm</text>`; } else { const a = P2(-w, .01, ZR + .09), b = P2(0, .01, ZR + .09); v += `<path d="M${a}L${b}"/><text x="${((+a[0] + +b[0]) / 2 - 4).toFixed(1)}" y="${((+a[1] + +b[1]) / 2 + 22).toFixed(1)}">廊下 ${round(w * 100)}cm</text>`; }
    rod.visible = rk > .3; if (rk > .3){ const rx = o.enter ? -w : XR + .7; rod.position.set(rx, 0, -w); const c = P2(rx + 1.62, CEIL, -w); if (+c[0] + 88 > W){ const g = P2(rx + .77, CEIL, -w); v += `<text style="text-anchor:end" x="${W - 8}" y="${(+g[1] - 16).toFixed(1)}">天井 ${CEIL * 100}cm</text>`; } else v += `<text class="r" x="${(+c[0] + 6).toFixed(1)}" y="${(+c[1] + 5).toFixed(1)}">天井 ${CEIL * 100}cm</text>`; if (st.up && !st.rise && abs(st.phi) > .5){ let m = null; gi.updateWorldMatrix(true, false); for (const e of [-1, 1]) for (const g of [-1, 1]){ tip.set(e * L / 2, HT, g * st.d / 2).applyMatrix4(gi.matrixWorld); if (!m || tip.y > m[1] + 1e-4) m = [tip.x, tip.y, tip.z]; else if (abs(tip.y - m[1]) <= 1e-4){ m[0] = (m[0] + tip.x) / 2; m[2] = (m[2] + tip.z) / 2; } } if (m[1] > CEIL - .12){ const q = P2(m[0], min(m[1], CEIL), m[2]); v += `<circle cx="${q[0]}" cy="${q[1]}" r="11"/>`; } } }
    if (hot) for (const [a, b] of [[o.a * cos(o.ts) - w, -w], [-w, o.a * sin(o.ts) - w], [0, 0]]){ const p = P2(a, .5, b); v += `<circle cx="${p[0]}" cy="${p[1]}" r="9"/>`; }
    if (stop) for (const c of [0, -w]){ const p = P2(XR, .4, c); v += `<circle cx="${p[0]}" cy="${p[1]}" r="9"/>`; }
    const C = R.at(0, H, 0), lx2 = S.small ? C[0] + 8 : W - 160, ly2 = S.small ? min(C[1] + 12, Hh - 145) : Hh - 204; if (on && !S.small) v += `<path class="ld" d="M${P2(0, H, 0)}L${lx2 + 24} ${ly2 + 44}"/>`;
    html(ov, v); ov.setAttribute('viewBox', `0 0 ${W} ${Hh}`); lp.style.transform = `translate(${lx2.toFixed(1)}px, ${ly2.toFixed(1)}px)`;
    // 拡大図：真上から見た角。すき間は両矢印、ソファと壁には名前を付ける
    so.setAttribute('points', [[-ha, -hb], [ha, -hb], [ha, hb], [-ha, hb]].map(([a, b]) => `${((x + a * c + b * s) * K).toFixed(1)},${((z - a * s + b * c) * K).toFixed(1)}`).join(' ')); const ux = gap > .012 ? wx / gap : -.7071, uz = gap > .012 ? wz / gap : -.7071, gl = gap * K; { const h = min(6, gl * .4), hd = (a, b, s) => `M${(a + s * ux * h - uz * h * .7).toFixed(1)} ${(b + s * uz * h + ux * h * .7).toFixed(1)}L${a.toFixed(1)} ${b.toFixed(1)}L${(a + s * ux * h + uz * h * .7).toFixed(1)} ${(b + s * uz * h - ux * h * .7).toFixed(1)}`; gp.setAttribute('d', gap > .012 ? `M0 0L${(wx * K).toFixed(1)} ${(wz * K).toFixed(1)}${hd(0, 0, 1)}${hd(wx * K, wz * K, -1)}` : ''); } { const e = (gl + 56) / 2, m = (x - wx) * uz - (z - wz) * ux, k = abs(m) > .06 && gap > .012 ? 18 * Math.sign(m) : ux > 0 ? 18 : -18; ls.setAttribute('x', clamp(ux * e + uz * k, -33, 33).toFixed(1)); ls.setAttribute('y', (uz * e - ux * k + 4).toFixed(1)); } lp.style.opacity = on ? 1 : 0; text(lb, hot ? `${cmUp(-o.m)}cm 足りない` : here && cm(gap) === cm(max(0, o.m)) ? (gap < .01 ? '1cm未満' : `すき間 ${cm(gap)}cm`) : `この場所は ${cm(gap)}cm`); lp.dataset.s = hot ? 'ng' : 'ok'; };
  S.reset = () => { ['run', 'lift'].forEach(S.stop); st.lift = 1; q('L').value = 180; q('d').value = 80; q('w').value = 90; ups[0].checked = true; read(); st.u = probe(); st.phi = st.yaw = 0; }; S.reset();
  S.auto = [[1.6, () => S.tap(ups[1].parentNode, () => { ups[1].checked = true; read(); settle(900); })], [4.6, () => S.tap(go, run)], [11.6, S.slide(q('L'), 235, 1500)], [16, () => S.tap(ups[0].parentNode, () => { S.reset(); })]]; S.period = 18;
}); }
IT.sofa = { name:'角を曲がれるか、運んでみるソファ', en:'Will the Sofa Turn the Corner', wide:true, h:510, init:sofa, tags:['買い物', '大きさの確認', '重い', '立体'],
  desc:'家具を買う前に、<b>廊下の角を通せるか</b>を確かめる画面です。長さ・奥行き・廊下の幅を変えると、ソファがいちばん狭い所まで進んで止まり、丸い拡大図に、壁の角とのすき間が実際の比で出ます。そのままではつかえる時も、「立てる」を選ぶと、起き上がって通り抜けます。家具・家電の通販や、引っ越しの見積もりの画面に合います。',
  recipe:[['決めの1枚', '石こうの間取り模型を、右ななめ上から望遠（画角18度）で見下ろす'], ['角の計算', '向きを変えない時のあまり＝廊下の幅−長い辺。回す時のあまり＝廊下の幅×1.414−長い辺÷2−短い辺。大きいほうを使う'], ['立てる時', '床の形は 奥行き×高さ80cm。起こす途中の対角線が、天井240cmより低いこと'], ['見本の結果', '長さ180・奥行き80・廊下90cm：そのままは43cm足りない、立てると10cmあまる'], ['動き', '入口から角まで1.4秒、回すのは3.3秒（45度の前後をゆっくり）、出るのに1.5秒。つかえる時は、角で小さくはね返る。廊下の幅より大きい時は、入口の手前で止まる'], ['素材', 'ソファ：からし色 #d99a1c・粗さ0.82・布の毛（sheen）1.0。壁：石こう #f6f2ea・粗さ0.88。床：幅13cmの板'], ['光', '左手前の上から1つ、色 #fff0da・強さ2.5。影は離れるほどぼける'], ['拡大図', '角を真上から見た図。「壁」「ソファ」の名前と、すき間の両矢印を入れる。倍率は、すき間が約17pxになる大きさ（1cm＝0.6〜1.8px）。ソファが遠い間は出さない'], ['つかえた所', '赤い丸。角では3か所、入口では壁の端2か所、天井では当たる角'], ['天井', '高さ240cmに、半分すけた白い板を置く']],
  reduce:'運ぶ動きは出さず、いちばん狭い所に置いたソファと、結果の文だけがすぐ変わります。',
  prompt:`家具の通販に置く「この廊下の角を曲がれるか」を確かめる画面を、three.js と HTML で作ってください。
【絵】L字の廊下がある間取り模型を、右ななめ上から画角18度の望遠で見下ろします。青灰色の台（#8fa3b3）、白い石こうの壁（#f6f2ea・粗さ0.88・高さ58cmで切り、切り口は紺 #33445a）、幅13cmの板の床。主役は、からし色（#d99a1c）のベルベットのソファで、MeshPhysicalMaterial の sheen を1にします。クッションは、角の丸い箱と玉の中間の形で、ふくらませます。光は左手前の上から1つ（#fff0da・強さ2.5）、影は物から離れるほどぼかします。
【操作】本物の radio で「そのまま／立てる」、range で長さ120〜240cm・奥行き65〜110cm・廊下の幅70〜130cm、ボタン「入口から運んでみる」。
【計算】床に落とした四角の長い辺を a、短い辺を b、廊下の幅を w とします。あまりは「w−a」と「w×1.414−a÷2−b」の大きいほう。0以上なら曲がれます。立てる時の四角は、奥行き×高さ80cm。ただし、起こす途中の対角線（長さと、奥行き・高さの小さいほう）が天井240cmをこえたら「起こせません」と出します。立てた形が廊下や角にも入らない時は、天井と幅の両方の理由を書きます。
【動き】ソファは外がわの2つの壁にそって回し、入口から角まで1.4秒、回すのに3.3秒（45度の前後をゆっくり）、出るのに1.5秒。足りない時は、内がわの角に当たる角度を計算してそこで止め、小さくはね返し、当たった3か所に赤い丸を付けます。短い辺が廊下の幅より大きい時は、中に入れず、入口の外の床で止めて、入口の両がわの壁の端に赤い丸を付けます（壁を突き抜けさせない）。
【文字】3Dには貼らず、HTMLで左に大きく「曲がれます／曲がれません」、その下に「いちばん狭い所で、あまりは10cm」。角を真上から見た丸い拡大図も、実際の比で出します。中に「壁」「ソファ」の名前を書き、すき間は両矢印にします。ソファが角から遠くて円に入らない間は、拡大図を消します。天井は、半分すけた白い板で見せ、当たる所に赤い丸を付けます。スマホでは模型を上300px、操作を下に置きます。動きを減らす設定では、いちばん狭い所の絵と文だけを変えます。`,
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
  const sky = new T.Mesh(new T.PlaneGeometry(34, 15), new T.ShaderMaterial({ vertexShader:'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:NOISE + `varying vec2 u; void main(){ vec2 p = (u - vec2(.5, .3)) * vec2(34., 15.); vec3 c = mix(vec3(.92, .47, .22), vec3(.03, .22, .25), smoothstep(-2.6, 2.4, p.y)); c = mix(c, vec3(.012, .085, .12), smoothstep(1.5, 5., p.y)); c *= .92 + .16 * fb2(p * vec2(.5, 2.)); float d = length(p - vec2(1.9, 1.1)); c = mix(c, vec3(1.35, 1.12, .78) * (.86 + .2 * fb2(p * 1.6)), smoothstep(1.52, 1.49, d)); c += vec3(.5, .33, .16) * exp(-max(0., d - 1.5) * 1.3) * .5; gl_FragColor = vec4(c * .95, 1.); }` })); sky.position.set(0, 7.62, -7.6); R.W.add(sky);
  const cutout = (z, col, f, y0 = .9) => { const p = [[-16.5, y0]]; for (let i = 0; i <= 165; i++){ const x = -16.5 + i * .2; p.push([x, f(x)]); } p.push([16.5, y0]); const m = R.add(new T.ExtrudeGeometry(shape(T, p), { depth:.05, bevelEnabled:false }), skin(S, { color:col, emissive:col, emissiveIntensity:.55, roughness:.9 }, { color:'diffuseColor.rgb *= .8 + .4 * fb2(vW.xy * vec2(.8, 3.));' })); m.position.z = z; };
  cutout(-7, '#3f7a70', x => 2.3 + .7 * sin(x * .62 + 1) + .3 * sin(x * 1.7)); cutout(-6.1, '#235650', x => 1.65 + .55 * sin(x * .5 + 3.4) + .16 * sin(x * 2.3));
  { const leaf = skin(S, { color:'#173f3a', emissive:'#12403b', emissiveIntensity:.5, roughness:.9 }), tr = (x, z, h) => { const g = R.group(); g.position.set(x, SY, z); R.add(new T.CylinderGeometry(.05, .09, h, 10), leaf, g).position.y = h / 2; for (let i = 0; i < 4; i++){ const r = .95 - i * .2, m = R.add(plate(T, shape(T, [[-r, 0], [r, 0], [r * .35, .95], [-r * .35, .95]]), .06, .01), leaf, g); m.position.set(0, h * .35 + i * .62, i * .02); } }; tr(-4.7, -4.9, 3); tr(4.9, -5.2, 3.4); tr(-3.4, -5.6, 2.4); }
  // 舞台の床・額縁・幕
  const boards = skin(S, { color:'#8a5a34', roughness:.42 }, { color:'float k = floor(vW.x / .28); diffuseColor.rgb *= (.72 + .4 * h2(vec2(k, 4.))) * (.85 + .3 * n2(vec2(vW.x * 40., vW.z * 2.5 + k * 9.))); float e = abs(fract(vW.x / .28) - .5); diffuseColor.rgb *= mix(1., .35, smoothstep(.482, .5, e));' });
  { const m = R.add(new T.BoxGeometry(15, 1, 8), boards); m.position.set(0, .5, -4); const lip = R.add(lathe(T, [[0, 0], [.09, 0, .02], [.09, 14, .02], [0, 14]], 20), gold); lip.rotation.z = PI / 2; lip.position.set(7, .97, .02); const fr = R.add(new T.BoxGeometry(15, .9, .06), wine); fr.position.set(0, .45, .04); }
  { const A = 5.35, HH = 6.2, out = [[-12, 0], [12, 0], [12, 12], [-12, 12]], hole = []; hole.push([-A, 0]); for (let i = 0; i <= 40; i++){ const a = PI - PI * i / 40; hole.push([cos(a) * A, HH - 1.1 + sin(a) * 1.1]); } hole.push([A, 0]); const w = R.add(new T.ExtrudeGeometry(shape(T, out, [hole]), { depth:.3, bevelEnabled:false }), wine); w.position.z = -.15;
    const pr = (k) => [[-A - k, .2], [-A - k, 2.6], ...hole.slice(1, -1).map(([x, y]) => [x * (1 + k / A), y + k * .9]), [A + k, 2.6], [A + k, .2]].map(([x, y]) => [x, y, .2]); R.add(tube(T, pr(.08), .1, 160, 8), gold); R.add(tube(T, pr(.42), .07, 160, 8), gold); { const n = 56, pts = new T.CatmullRomCurve3(pr(.25).map(p => new T.Vector3(...p))).getSpacedPoints(n), b = R.many(new T.SphereGeometry(.075, 9, 7), gold, n + 1); pts.forEach((p, i) => b.setMatrixAt(i, mtx(T, p.x, p.y, p.z))); }
    for (const s of [-1, 1]){ R.add(loft(T, 22, 120, (u, v, o) => { const y = 1 + (1 - u) * 6.2, g = sm(.3, .62, u) * (1 - sm(.62, 1, u) * .45), wd = lerp(1.75, .62, g), x = 5.75 - v * wd; o[0] = s * x; o[1] = y; o[2] = -.55 + sin(v * PI * 15) * lerp(.13, .055, g) + sin(v * 7) * .05; }, false), vel); const tie = R.add(new T.TorusGeometry(.36, .045, 10, 40), gold); tie.scale.set(.95, .5, .55); tie.rotation.x = PI / 2 - .1; tie.position.set(s * 5.43, 3.42, -.55); }
    R.add(loft(T, 10, 220, (u, v, o) => { const x = lerp(-5.6, 5.6, v), sw = abs(sin(v * PI * 5)); o[0] = x; o[1] = 6.45 - u * (.55 + .55 * sw); o[2] = -.4 + sin(v * PI * 44) * .07 * (.4 + u); }, false), vel); }
  // 役者5人：ろくろで引いたような人形。背は1.6m
  { const cs = ['#e9dcc4', '#d5b98a', '#e2512e', '#d5b98a', '#e9dcc4'], skinc = skin(S, { color:'#e8b88f', roughness:.6 }); AX.forEach((x, i) => { const g = R.group(); g.position.set(x, SY, AZ); const m = skin(S, { color:cs[i], roughness:.8, sheen:.5, sheenColor:'#fff2dd' }); const h = i % 2 ? 0 : .04; R.add(loft(T, 24, 45, (u, v, o) => { const a = v * TAU, y = u * 1.24, r = (u < .55 ? lerp(.36, .115, pow(u / .55, .75)) : lerp(.115, .15, sm(.55, .85, u)) * (1 - .62 * sm(.88, 1, u))) * (1 + .07 * cos(a * 9) * (1 - sm(.1, .55, u))); o[0] = cos(a) * r; o[1] = y; o[2] = -sin(a) * r * .85; }), m, g); R.add(new T.SphereGeometry(.105, 28, 20), skinc, g).position.y = 1.36 - h * .3; R.add(lathe(T, [[0, .3], [.03, .24], [.115, .02, .02], [.12, 0], [0, 0]], 40), skin(S, { color:i === 2 ? '#7d1220' : '#2a3f3f', roughness:.7 }), g).position.y = 1.41; for (const s of [-1, 1]){ const up = i === 2 ? .5 : -.05; R.add(tube(T, [[s * .12, 1.1, 0], [s * .32, 1.0 + up * .2, .05], [s * .46, 1.02 + up * .7, .1]], .032, 16, 8), m, g); R.add(new T.SphereGeometry(.04, 14, 10), skinc, g).position.set(s * .47, 1.03 + up * .72, .1); } }); }
  // 客席の床・いす・お客さん
  { const fl = skin(S, { color:'#3a0f14', roughness:.95 }); for (let r = 0; r < 8; r++){ const m = R.add(new T.BoxGeometry(14, FY[r] + .3, r === 7 ? 6 : 1.0), fl); m.position.set(0, FY[r] / 2 - .15, ZR[r] + (r === 7 ? 2.6 : .1)); } const f0 = R.add(new T.BoxGeometry(14, .3, 3), fl); f0.position.set(0, -.15, 1.4); for (const r of [8, 9]){ const m = R.add(new T.BoxGeometry(14, .3, 1.3), fl); m.position.set(0, FY[r] - .15, ZR[r] + .1); } const rl = R.add(new T.BoxGeometry(14, .78, .12), wine); rl.position.set(0, RAIL.y - .41, RAIL.z); const rg = R.add(new T.CylinderGeometry(.05, .05, 14, 14), gold); rg.rotation.z = PI / 2; rg.position.set(0, RAIL.y - .05, RAIL.z); }
  const n = 80, back = R.many(rbox(S, .52, .56, .1, .05, 2), vel, n), headG = merge(T, [[new T.SphereGeometry(1, 20, 13), mtx(T, 0, 0, 0, 0, 0, 0, HEAD.slice(3))], [new T.CylinderGeometry(.052, .062, .16, 10, 1, true), mtx(T, 0, -.16, .01)], ...[-1, 1].map(k => [new T.SphereGeometry(1, 6, 4), mtx(T, k * .094, -.02, -.005, 0, 0, 0, [.012, .03, .018])])]), top = R.many(headG, skin(S, { color:'#ffffff', roughness:.88, sheen:.35, sheenRoughness:.6, sheenColor:'#ffcf9a' }), n), bod = R.many(new T.SphereGeometry(1, 16, 10), skin(S, { color:'#ffffff', roughness:.9 }), n), rn = rng(5), CC = ['#20242e', '#3a2b2a', '#26332f', '#443322', '#2b2233'], HC = ['#1c1412', '#2a1a12', '#15110f', '#4a3018', '#6b6259'], c0 = new T.Color();
  const M0 = new T.Matrix4().makeScale(0, 0, 0), put = (i, on) => { const r = i >> 3, x = sx(i % 8), y = FY[r], z = ZR[r]; top.setMatrixAt(i, on ? mtx(T, x + HEAD[0], y + HEAD[1], z + HEAD[2]) : M0); bod.setMatrixAt(i, on ? mtx(T, x, y + BODY[1], z + BODY[2], 0, 0, 0, BODY.slice(3)) : M0); }; for (let i = 0; i < n; i++){ put(i, true); const r = i >> 3; back.setMatrixAt(i, mtx(T, sx(i % 8), FY[r] + .62, ZR[r] + .2, -.08)); top.setColorAt(i, c0.set(HC[floor(rn() * 5)])); bod.setColorAt(i, c0.set(CC[floor(rn() * 5)])); }
  // 役者5人の頭から足もとまでが画面に入る画角（縦）。遠い席は44度のまま、近い席だけ広げる
  const need = (e, ay) => { const f = new T.Vector3(-e.x, ay - e.y, AZ - e.z).normalize(), r = new T.Vector3(-f.z, 0, f.x).normalize(), u = new T.Vector3().crossVectors(r, f), d = new T.Vector3(); let k = 0; for (const x of [AX[0] - .62, AX[4] + .62]) for (const y of [SY, SY + 1.75]){ d.set(x - e.x, y - e.y, AZ - e.z); const w = d.dot(f); k = max(k, abs(d.dot(r)) / w / S.v.asp, abs(d.dot(u)) / w); } return 2 * atan(k * 1.04) / D2R; }, fv0 = R.fov;
  look.flat().forEach(o => { const a = AX.map(x => atan2(x - o.e[0], o.e[2] - AZ) / D2R); o.span = a[4] - a[0]; });   // 左はしの役者から右はしの役者までの角度
  const st = { i:35, k:0, k2:1 }, from = new T.Vector3(), to = new T.Vector3(), cam = R.pos, ty = (e) => 2.35 + sm(4, 5.4, e[1]) * .95; let gone = -1;
  R.L.shadow.autoUpdate = false;   // 動くのはカメラだけ。影は、すわる席を変えた時だけ描き直す
  const mine = (i) => { R.L.shadow.needsUpdate = true; if (gone >= 0) put(gone, true); put(gone = i, false); top.instanceMatrix.needsUpdate = bod.instanceMatrix.needsUpdate = true; };
  const nm = (i) => `${SROW[i >> 3]}列 ${i % 8 + 1}番`;
  const read = () => { const o = look[st.k][st.i], p = floor(o.see * 100 + 1e-6), [w, v] = Object.entries(o.why).sort((a, b) => b[1] - a[1])[0]; html(num, `${SROW[st.i >> 3]}<small>列</small>${st.i % 8 + 1}<small>番</small>`); const why = !v ? '5人とも、足もとまで見えます。' : w === 'head' ? (p >= 95 ? '前の人の頭が、少し重なります。' : '前の人の頭が、役者に重なります。') : w === 'rail' ? '手すりに、足がかくれます。' : '舞台のふちに、足がかくれます。'; const a = `役者の体の${p}%が見える。${o.dist.toFixed(1)}m先。`, tn = o.span > 60 ? '両はしは、顔を向けると見えます。' : ''; html(msg, st.fly ? lines('席へ移っています。') : lines(a, why, tn));
    look[st.k].forEach((q, i) => { const s = rs[i].nextElementSibling, g = q.see >= .95 ? 2 : q.see >= .8 ? 1 : 0; s.dataset.g = g; rs[i].setAttribute('aria-label', `${nm(i)}、役者は${floor(q.see * 100 + 1e-6)}%見えます`); }); return nm(st.i) + '。' + a + why + tn; };
  const move = (ms) => { const e = look[st.k][st.i].e; from.copy(cam); to.set(...e); mine(st.i); const d = from.distanceTo(to), up = d < .6 ? 0 : min(1.5, .5 + d * .16), y0 = R.tgt.y, y1 = ty(e); S.go('fly', ms ?? clamp(700 + d * 190, 700, 2000), (k) => { cam.lerpVectors(from, to, k); cam.y += up * sin(PI * k); R.tgt.y = lerp(y0, y1, k); }, { ease:ease.inOutSine, done:() => { st.fly = false; read(); } }); S.set(); };
  const choose = (i, ms) => { st.i = i; st.fly = true; rs[i].checked = true; S.say(read()); move(ms); };   // 「何%見える」は、絵がその席に着いてから出す
  rs.forEach((r, i) => { r.addEventListener('change', () => choose(i)); r.addEventListener('keydown', (e) => { const d = { ArrowUp:-8, ArrowDown:8, ArrowLeft:-1, ArrowRight:1 }[e.key]; if (!d) return; e.preventDefault(); const j = i + d; if (j < 0 || j > 79 || (abs(d) === 1 && j >> 3 !== i >> 3)) return; rs[j].focus(); choose(j); }); });
  ey.forEach(r => r.addEventListener('change', () => { st.k = +ey.find(x => x.checked).value; st.fly = true; S.say(read()); move(500); }));
  S.draw = () => { R.fov = min(98, max(fv0, need(cam, R.tgt.y))); R.look(); };
  S.reset = () => { S.stop('fly'); st.fly = false; st.i = 35; st.k = 0; ey[0].checked = true; rs[35].checked = true; read(); mine(35); cam.set(...look[0][35].e); R.tgt.y = ty(look[0][35].e); }; S.reset();
  const go = (i) => () => S.tap(rs[i].parentNode, () => choose(i)); S.auto = [[2.2, go(1)], [6, go(68)], [10.2, () => S.tap(ey[1].parentNode, () => { ey[1].checked = true; st.k = 1; st.fly = true; read(); move(500); })], [13.2, go(35)]]; S.period = 17;
}); }
IT.seat = { name:'すわる前に、その席から見る劇場', en:'Preview From Your Seat', wide:true, h:556, init:seat, tags:['席選び', '見え方', 'なめらか', '立体'],
  desc:'席を選ぶと、カメラが<b>その席の目の高さ</b>まで移り、そこからの舞台を見せる予約画面です。「役者の体の何%が見えるか」は、目から役者の体の135か所へ線を引いて、前の人の頭・2階の手すり・舞台のふちに当たらない数から出しています。おとなの時は、前のほうのB〜D列より、段の高いG・H列のほうが全体によく見えます。「子ども」に切り替えると、A列のほかは、どの列も前の人の頭や手すりにかくれやすくなります。どの席がその人に合うかが、選ぶ前に分かります。いちばん前のA列は全身が見えますが、両はしの役者は顔を左右に向けないと見えません。劇場・ホール・試合の席選びに合います。',
  recipe:[['決めの1枚', '暗い客席の頭ごしに、夕月の舞台。目の高さ1.22m・画角44度。5人が入らない近い席だけ、入るまで画角を広げる'], ['見える割合', '5人×27か所＝135本の線のうち、頭（半径9.5×12.5cm）・肩・手すり・舞台のふちに当たらない数'], ['座席表', '95%から＝ぬりつぶし、80%から＝下半分、80%より下＝わくだけ。色だけに頼らない'], ['席の移動', '近い席は0.7秒、2階へは2秒まで。遠いほど、弧をえがいて高く上がる。「何%見える」の文は、着いてから出す'], ['目の高さ', 'おとな1.22m、子ども（身長120cm）0.99m。前の人は全員おとな'], ['光', '舞台の奥の高い所から客席へ向ける逆光1つ（#ffe2b8・強さ3.6）で、頭のふちを光らせる。足もとに、だいだいの灯り'], ['色', 'ワイン #7d1220・金 #d9a350・夕空の青緑とだいだい']],
  reduce:'カメラは飛ばず、選んだ席からの絵と文に、すぐ切り替わります。',
  prompt:`劇場の予約画面で、席を選ぶとその席からの見え方を3Dで見せてください。three.js と、本物の radio で作ります。
【舞台】幅10.7mの金のふちどりの額縁、ワイン色（#7d1220）のビロードの幕を左右と上に。奥は、だいだいから青緑へ変わる夕空と大きな月、山と木は切り抜いた板。役者は、ろくろで引いたような人形を5人、1.8mおきに立てます。背は1.6m、真ん中だけ朱色。
【客席】1階8列（A〜H）と2階2列（I・J）、1列8席。列の間は95cmで、4列目から少しずつ段を高くします。全部の席に、頭と肩だけの人をすわらせます。自分の席の人は消します。
【光】舞台の奥の高い所から客席へ向けた逆光を1つだけ影付きで置き、前の人の頭のふちを光らせます。舞台の手前に、だいだいの足もとの灯り。客席は暗いままにします。
【カメラ】すわった人の目の高さ（おとな1.22m・子ども0.99m）に置き、画角は44度。5人の全身が画面に入らない近い席だけ、入るまで広げます。席を選ぶと、0.7〜2秒で弧をえがいて移ります。遠い席ほど長く、高く。移っている間は「席へ移っています。」とだけ出し、見える割合の文は着いてから出します（絵と数字をずらさない）。
【見える割合】目から、役者の体の135か所（5人×高さ9段×横3か所）へ線を引き、頭・肩・手すり・舞台のふちに当たらない割合を出します。描いた頭と同じ大きさ・場所で計算してください。
【画面】左に座席表。95%以上・80%以上・それより下を、ぬりつぶし・下半分・わくだけの3つの形で分けます。矢印キーで、となりと前後の席へ動けるようにします。上に「E列4番」「役者の体の93%が見える。9.2m先。前の人の頭が、役者に重なります。」と出します。左はしから右はしの役者までが60度をこえる席では、「両はしは、顔を向けると見えます。」も足します。スマホでは、上270pxに舞台、下に座席表。動きを減らす設定では、カメラを飛ばさずに切り替えます。`,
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
const TRAIN = `<div class="side"><p class="ttl">日の当たらない席をさがす</p><p class="num"></p><p class="msg"></p><div class="ax" aria-hidden="true"><i>黄色は日なた</i><b>いま</b></div><fieldset class="seats"><legend class="vh">席を選ぶ</legend>${TSEAT.map(([k, n]) => `<label><input type="radio" name="mxdutrain" value="${k}"><span><b>${k}</b><i class="nm">${n}</i><i class="strip"></i><i class="mi"></i></span></label>`).join('')}</fieldset>
${radios('dir', '列車の向き', [['0', '行き（南へ）'], ['1', '帰り（北へ）']], '0')}${slider('dep', '出発の時刻', 360, 1020, 30, 960)}${slider('now', '車内の時刻', 0, 89, 1, 30)}<p class="cond">8月10日、晴れ。南北にまっすぐな<wbr>架空の路線（北緯35度、東経137度）。</p></div><svg class="cmp" viewBox="-56 -56 112 112" aria-hidden="true"><circle r="30"/><g class="no"><path d="M-6 -30H6L0 -40Z"/></g><g class="tr"><path d="M-6 19V-9L0 -19L6 -9V19Z"/><path class="wn" d="M-3 -4H3M-3 3H3M-3 10H3"/></g><g class="su"><path d="M0 -30V-21"/><circle cy="-32" r="7"/></g><text class="tn">北</text><text class="ts">太陽</text></svg><div class="tg" aria-hidden="true">${TSEAT.map(([k]) => `<b>${k}</b>`).join('')}</div><b class="now" aria-hidden="true"></b><b class="way" aria-hidden="true"></b>`;
// NOAA の略算式。lat・lon は度、day は1月1日＝1、分は日本時間の0時から。高さと、北から時計回りの方角（度）を返す
const sunAt = (lat, lon, day, m) => { const g = TAU / 365 * (day - 1 + (m / 60 - 12) / 24), eq = 229.18 * (.000075 + .001868 * cos(g) - .032077 * sin(g) - .014615 * cos(2 * g) - .040849 * sin(2 * g)), de = .006918 - .399912 * cos(g) + .070257 * sin(g) - .006758 * cos(2 * g) + .000907 * sin(2 * g) - .002697 * cos(3 * g) + .00148 * sin(3 * g), h = ((m + eq + 4 * lon - 540) / 4 - 180) * D2R, p = lat * D2R, sz = sin(p) * sin(de) + cos(p) * cos(de) * cos(h); return { el:asin(clamp(sz, -1, 1)) / D2R, az:mod(atan2(sin(h), cos(h) * sin(p) - tan(de) * cos(p)) / D2R + 180, 360) }; };
function train(el){ return app(el, 'train', '列車の席ごとに、日が当たる時間をくらべる画面', '席・向き・時刻を変えて、くらべられます。', TRAIN.replaceAll('mxdutrain', P + '-tr' + (++uid)), (S) => {
  const { T } = S, q = (k) => $(S.box, `input[data-k=${k}]`), out = (k) => q(k).previousElementSibling, ss = $$(S.box, '.seats input'), ds = $$(S.box, '[data-k=dir] input'), num = $(S.box, '.num'), msg = $(S.box, '.msg'), cmp = $(S.box, '.cmp'), strips = $$(S.box, '.strip'), ima = $(S.box, '.ax b'), mis = $$(S.box, '.mi'), tgs = $$(S.box, '.tg b'), nowT = $(S.box, '.now'), way = $(S.box, '.way');
  // 車内の寸法（m）。x＝進む向き、z＋＝進行方向の右
  const PX = 1, HW = 1.42, WIN = { x:.37, y0:.88, y1:1.62 }, CE = 2.2, DUR = 90, HEAD0 = 180, LAT = 35, LON = 137, DAY = 222, hd = (d) => HEAD0 + d * 180;
  const dirOf = (m, d) => { const s = sunAt(LAT, LON, DAY, m), r = (s.az - hd(d)) * D2R, c = cos(s.el * D2R); return { ...s, v:[c * cos(r), sin(s.el * D2R), c * sin(r)] }; };
  const BOX = []; for (let i = -7; i <= 7; i++) for (const [, , z] of TSEAT){ const x = i * PX; BOX.push([x - .4, .42, z - .225, x - .25, 1.15, z + .225], [x - .42, .98, z - .17, x - .25, 1.18, z + .17]); }   // 背もたれ
  const BODY = [[-.1, 1.2], [-.1, .98], [-.08, .78]].flatMap(([x, y]) => [-.1, 0, .1].map(z => [x, y, z]));
  const pass = (p, v) => { if (v[1] <= 0) return false; const t = v[2] > 0 ? (HW - p[2]) / v[2] : v[2] < 0 ? (-HW - p[2]) / v[2] : 1e9, y = p[1] + v[1] * t, x = p[0] + v[0] * t; if (t > 1e6 || y < WIN.y0 || y > WIN.y1 || abs(mod(x + PX / 2, PX) - PX / 2) > WIN.x) return false;
    return !BOX.some(b => { let a = .001, c = t; for (let k = 0; k < 3; k++){ const i = 1 / (v[k] || 1e-9), u = (b[k] - p[k]) * i, w = (b[k + 3] - p[k]) * i; a = max(a, min(u, w)); c = min(c, max(u, w)); } return a < c; }); };
  const lit = (z, v) => BODY.reduce((n, b) => n + pass([b[0], b[1], z + b[2]], v), 0) >= 3;
  const env = room(S, '#f4f1ea', '#c9b99c', [[-6, 7, 6, 8, 8, '#ffffff', 2.4, .7], [7, 5, 4, 6, 6, '#dfeaf0', 1.8, .7], [0, 10, -3, 9, 9, '#ffffff', 1.4, .8]]);
  const R = cine(S, { bg:'#e7d3ad', fov:23, pos:[2.9, 6.3, 8.6], tgt:[0, .78, -.02], shift:[.185, 0], nar:{ fov:22 * max(1, 1.12 / S.v.asp), pos:[2.6, 7.6, 7.4], tgt:[-.02, .74, 0], shift:[.02, .02], vig:.06 }, env, envK:.62, key:{ at:[0, 8, 0], color:'#fff', k:3, soft:.02, box:4.4, bias:.0009, nb:.01 }, ao:[.16, .8], exp:1.08, vig:.16, near:1, far:40 });
  const cream = skin(S, { color:'#f0e4cd', roughness:.55 }), wood = skin(S, { color:'#8a5a38', roughness:.45 }, { color:'diffuseColor.rgb *= .8 + .35 * n2(vec2(vW.x * 3. + vW.y * 2., vW.y * 60. + vW.z * 50.));' }), brass = skin(S, { color:'#c99a4e', roughness:.3, metalness:1 }), cut = skin(S, { color:'#a5321a', roughness:.85 }), white = skin(S, { color:'#fbf7ee', roughness:.9 });
  { const g = new T.PlaneGeometry(60, 60); g.rotateX(-PI / 2); const m = R.add(g, new T.MeshBasicMaterial({ color:'#e7d3ad' }), null, false); m.position.y = -.5; m.receiveShadow = false; }
  // 進む向きの矢印：手前の外の板に付ける
  { const s = new T.Shape(); [[-.1, -.035], [.95, -.035], [.95, -.1], [1.25, 0], [.95, .1], [.95, .035], [-.1, .035]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); const m = R.add(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color:'#0b3b3a' }), null, false); m.position.set(R.nar ? .5 : .25, .15, HW + .075); if (R.nar) m.scale.set(.78, 1, 1); m.receiveShadow = false; }
  const NR = R.nar ? 1 : 2, ROWS = NR * 2 + 1, X0 = -NR - .55, X1 = -X0, LEN = X1 - X0;   // 見せる列の数。スマホでは3列だけにして、車内の全部と席の印を画面に入れる
  { const f = R.add(new T.BoxGeometry(LEN, .12, HW * 2 + .16), skin(S, { color:'#d9c7a5', roughness:.5 }, { color:'if (abs(vW.z) < .3 && vON.y > .5) diffuseColor.rgb = vec3(.62, .2, .1) * (.85 + .3 * n2(vW.xz * 90.)); else diffuseColor.rgb *= .94 + .1 * n2(vW.xz * 40.); if (abs(abs(vW.z) - .285) < .012) diffuseColor.rgb = vec3(.75, .5, .2);' })); f.position.y = -.06; const u = R.add(new T.BoxGeometry(LEN, .3, HW * 2 + .16), cut); u.position.y = -.27; }
  // 横の壁：窓を1列に1つ。手前の壁と屋根は、影だけを落とす
  const wallShape = (h) => { const s = new T.Shape(); s.moveTo(X0, 0); s.lineTo(X1, 0); s.lineTo(X1, h); s.lineTo(X0, h); s.closePath(); for (let i = -NR; i <= NR; i++) if (h > WIN.y1){ const p = new T.Path(), a = i * PX - WIN.x, b = i * PX + WIN.x, r = .07; p.moveTo(a + r, WIN.y0); p.lineTo(b - r, WIN.y0); p.absarc(b - r, WIN.y0 + r, r, -PI / 2, 0); p.absarc(b - r, WIN.y1 - r, r, 0, PI / 2); p.absarc(a + r, WIN.y1 - r, r, PI / 2, PI); p.absarc(a + r, WIN.y0 + r, r, PI, PI * 1.5); s.holes.push(p); } return s; };
  const ghost = new T.MeshBasicMaterial({ colorWrite:false, depthWrite:false }), longWall = (z) => { const s = new T.Shape(); s.moveTo(-9, 0); s.lineTo(9, 0); s.lineTo(9, CE); s.lineTo(-9, CE); s.closePath(); for (let i = -8; i <= 8; i++){ const p = new T.Path(), a = i * PX - WIN.x, b = i * PX + WIN.x; p.moveTo(a, WIN.y0); p.lineTo(b, WIN.y0); p.lineTo(b, WIN.y1); p.lineTo(a, WIN.y1); p.closePath(); s.holes.push(p); } const m = R.add(new T.ExtrudeGeometry(s, { depth:.004, bevelEnabled:false }), ghost); m.position.z = z; m.receiveShadow = false; };
  longWall(HW); longWall(-HW - .014); { const m = R.add(new T.BoxGeometry(18, .05, HW * 2 + .2), ghost); m.position.y = CE + .03; m.receiveShadow = false; }
  { const w = R.add(new T.ExtrudeGeometry(wallShape(CE - .12), { depth:.07, bevelEnabled:false }), cream, null, false); w.position.z = -HW - .07; const c = R.add(new T.BoxGeometry(LEN, .03, .075), cut, null, false); c.position.set(0, CE - .105, -HW - .035); const p = R.add(new T.BoxGeometry(LEN, .62, .02), wood, null, false); p.position.set(0, .31, -HW + .01); for (let i = -NR; i <= NR; i++){ const sh = rr(T, -WIN.x - .035, WIN.y0 - .035, WIN.x * 2 + .07, WIN.y1 - WIN.y0 + .07, .09); sh.holes.push(new T.Path(rr(T, -WIN.x, WIN.y0, WIN.x * 2, WIN.y1 - WIN.y0, .07).getPoints(8))); const f = R.add(plate(T, sh, .035, .006), wood, null, false); f.position.set(i * PX, 0, -HW + .0); }
    for (const z of [-1.32, -1.2, -1.08]){ const r = R.add(new T.CylinderGeometry(.011, .011, LEN, 10), brass, null, false); r.rotation.z = PI / 2; r.position.set(0, 1.82, z); } for (let i = -NR; i <= NR + 1; i++){ const a = R.add(tube(T, [[0, 1.94, -HW], [0, 1.86, -1.3], [0, 1.83, -1.06]], .013, 14, 8), brass, null, false); a.position.x = i * PX - .5; } const n = R.add(new T.BoxGeometry(LEN, .3, .07), cream); n.position.set(0, .15, HW + .035); const nc = R.add(new T.BoxGeometry(LEN, .02, .072), cut); nc.position.set(0, .31, HW + .035); }
  // 窓から入る光のすじ：窓の四角を、太陽の向きに床か向かいの壁までのばした筒。いまの太陽の向きは頂点の計算でわたす
  const sun = { value:new T.Vector3(0, 1, 0) }, bk = { value:0 }; { const p = [], e = [], ix = []; for (let i = -NR; i <= NR; i++){ const o = p.length / 3; for (let k = 0; k < 2; k++) for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]){ p.push(i * PX + x * WIN.x, y ? WIN.y1 : WIN.y0, 0); e.push(k); } for (let a = 0; a < 4; a++){ const b = (a + 1) % 4; ix.push(o + a, o + b, o + b + 4, o + a, o + b + 4, o + a + 4); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('e', new T.Float32BufferAttribute(e, 1)); g.setIndex(ix);
    const m = R.add(g, new T.ShaderMaterial({ transparent:true, depthWrite:false, side:T.DoubleSide, blending:T.AdditiveBlending, uniforms:{ sun, bk }, vertexShader:`attribute float e; uniform vec3 sun; varying float d, x; void main(){ vec3 p = position; p.z = sign(sun.z) * ${HW}; float t = min(p.y / max(sun.y, .02), ${(HW * 2).toFixed(2)} / max(abs(sun.z), .02)); p -= sun * t * e; d = e; x = p.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`, fragmentShader:'uniform float bk; varying float d, x; void main(){ if (abs(x) > ' + X1.toFixed(2) + ') discard; gl_FragColor = vec4(vec3(1., .72, .34) * bk * (1. - .55 * d), 1.); }' }), null, false); m.receiveShadow = false; m.frustumCulled = false; }
  // いす：モケットの色で答えを見せる。いま日が当たる列は黄、当たらない列は青緑
  const tone = [], moq = skin(S, { color:'#ffffff', roughness:.9, sheen:.5, sheenRoughness:.45, sheenColor:'#a8dccf' }, { glow:'totalEmissiveRadiance += diffuseColor.rgb * .34 * smoothstep(.15, .9, vColor.r);', color:'vec2 p = vec2(vW.z * 26., (vW.y + vW.x) * 26.); vec2 c = fract(p) - .5; float d = abs(c.x) + abs(c.y); diffuseColor.rgb *= .92 + .28 * smoothstep(.2, .12, d); diffuseColor.rgb *= .9 + .2 * n3(vW * 160.);' });
  { const mk = (g, mat, f) => { const m = R.many(g, mat, ROWS * 4); let k = 0; for (let i = -NR; i <= NR; i++) for (const [, , z] of TSEAT) m.setMatrixAt(k++, f(i * PX, z)); if (mat === moq){ for (let j = 0; j < ROWS * 4; j++) m.setColorAt(j, new T.Color('#0f6a66')); tone.push(m); } return m; }; mk(rbox(S, .15, .74, .45, .055, 4), moq, (x, z) => mtx(T, x - .31, .79, z, 0, 0, .06)); mk(rbox(S, .5, .16, .45, .06, 4), moq, (x, z) => mtx(T, x - .02, .41, z, 0, 0, .03)); mk(rbox(S, .165, .2, .34, .03, 3), white, (x, z) => mtx(T, x - .325, 1.075, z, 0, 0, .06)); mk(new T.BoxGeometry(.4, .3, .06), brass, (x, z) => mtx(T, x - .05, .17, z));
    const ar = R.many(rbox(S, .4, .05, .05, .02, 2), wood, ROWS * 6); let k = 0; for (let i = -NR; i <= NR; i++) for (const z of [-1.39, -.89, -.4, .4, .89, 1.39]) ar.setMatrixAt(k++, mtx(T, i * PX - .05, .62, z)); }
  // すわる人
  const man = R.group(); { const c = skin(S, { color:'#f7ecd9', roughness:.75 }), a = skin(S, { color:'#e8602c', roughness:.8 }); const h = R.add(new T.SphereGeometry(1, 30, 22), c, man); h.scale.set(.095, .12, .085); h.position.set(-.1, 1.2, 0); R.add(loft(T, 22, 36, (u, v, o) => { const t = v * TAU, r = u < .1 ? sqrt(u / .1) : u > .8 ? sqrt(max(0, 1 - ((u - .8) / .2) ** 2)) * .86 + .06 : 1; o[0] = -.13 + cos(t) * .095 * r + u * .02; o[1] = .5 + u * .59; o[2] = -sin(t) * lerp(.135, .185, sm(.2, .75, u)) * r; }), a, man); for (const s of [-1, 1]){ R.add(tube(T, [[-.1, .55, s * .08], [.18, .56, s * .09], [.3, .5, s * .09], [.31, .25, s * .09], [.31, .05, s * .09]], .058, 30, 14), c, man); R.add(tube(T, [[-.11, 1.0, s * .19], [-.05, .78, s * .215], [.12, .66, s * .13]], .038, 20, 12), a, man); const f = R.add(rbox(S, .2, .07, .09, .03), wood, man); f.position.set(.36, .035, s * .09); } }
  const cS = new T.Color('#0f6a66'), cL = new T.Color('#ffb01f'), cT = new T.Color(), paint = () => { for (const m of tone){ for (let j = 0; j < ROWS * 4; j++) m.setColorAt(j, cT.copy(cS).lerp(cL, st.c[j % 4])); m.instanceColor.needsUpdate = true; } };
  const st = { c:[0, 0, 0, 0], s:0, d:0, dep:930, now:40, z:TSEAT[0][2], L:null, sun:null }, clk = (m) => `${floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, c1 = new T.Color(), c2 = new T.Color('#ff8a3c'), c3 = new T.Color('#fff3dc');
  const calc = () => { st.L = TSEAT.map(([, , z]) => Array.from({ length:DUR }, (_, i) => lit(z, dirOf(st.dep + i, st.d).v))); };
  const read = (re = true) => { st.d = +ds.find(r => r.checked).value; st.dep = +q('dep').value; st.now = +q('now').value; st.s = ss.findIndex(r => r.checked); text(out('dep'), clk(st.dep)); text(out('now'), clk(st.dep + st.now)); if (re) calc(); const n = st.L.map(a => a.filter(Boolean).length), lo = min(...n), best = TSEAT.filter((_, i) => n[i] === lo).map(x => x[0]);
    strips.forEach((e, i) => { let s = '', a = 0; for (let k = 1; k <= DUR; k++) if (k === DUR || st.L[i][k] !== st.L[i][a]){ if (st.L[i][a]) s += `<i style="left:${(a / DUR * 100).toFixed(2)}%;width:${((k - a) / DUR * 100).toFixed(2)}%"></i>`; a = k; } if (!i) ima.style.left = ((st.now + .5) / DUR * 100).toFixed(2) + '%'; html(e, s + `<u style="left:${((st.now + .5) / DUR * 100).toFixed(2)}%"></u>`); text(mis[i], n[i] + '分'); ss[i].setAttribute('aria-label', `${TSEAT[i][0]}席、${TSEAT[i][1]}。日が当たるのは90分のうち${n[i]}分`); });
    html(num, `${TSEAT[st.s][0]}<small>席は</small>${n[st.s]}<small>分</small>`); const a = n[st.s] ? '90分のうち、日が当たる時間です。' : '90分のあいだ、体に日が当たりません。', b = best.length === 4 ? 'どの席も同じです。' : `いちばん少ないのは${best.join('・')}席（${lo}分）。`; html(msg, lines(a, b)); tgs.forEach((e, i) => { e.dataset.s = st.L[i][st.now] ? 'lit' : ''; }); const on = st.L[st.s][st.now]; text(nowT, on ? 'いま日なた' : 'いま日かげ'); nowT.dataset.s = on ? 'lit' : ''; text(way, st.d ? '北へ進む' : '南へ進む'); S.dirty = true; return `${TSEAT[st.s][0]}席は${n[st.s]}分。${a}${b}`; };
  const upd = (re) => { S.say(read(re)); S.set(); }; ss.forEach(r => r.addEventListener('change', () => upd(false))); ds.forEach(r => r.addEventListener('change', () => upd(true))); q('dep').addEventListener('input', () => upd(true)); q('now').addEventListener('input', () => upd(false));
  // 光は、つまみで飛ばしても、太陽が空を動くようにあとから追いつく
  st.m = 970; st.r = 0; S.sim = (dt) => { const z = TSEAT[st.s][2], m = st.dep + st.now, a = st.m, b = st.z, c = st.r; st.m = damp(a, m, 7, dt); st.z = damp(b, z, 7, dt); st.r = damp(c, st.d, 5, dt); let w = false; for (let i = 0; i < 4; i++){ const g = st.L[i][st.now] ? 1 : 0, p = st.c[i]; st.c[i] = abs(p - g) < .01 ? g : damp(p, g, 9, dt); if (st.c[i] !== p) w = true; } if (abs(st.m - m) + abs(st.z - z) + abs(st.r - st.d) < .003){ st.m = m; st.z = z; st.r = st.d; } return w || a !== st.m || b !== st.z || c !== st.r; };
  S.draw = () => { const s = dirOf(st.m, st.r), e = max(.5, s.el); R.L.position.set(s.v[0] * 11, max(.1, s.v[1]) * 11, s.v[2] * 11); const k = 1 - Math.exp(-e / 13); R.L.color.copy(c2).lerp(c1.copy(c3), pow(k, .8)); R.L.intensity = lerp(8.5, 9.5, k) * sm(-1, 3, s.el); R.W.environmentIntensity = lerp(.44, .36, k); paint(); sun.value.set(...s.v); bk.value = .035 * sm(-1, 3, s.el) * sm(.02, .2, abs(s.v[2])); man.position.set(0, 0, st.z); const j = max(0, sin(PI * inv(0, 1, abs(st.z - TSEAT[st.s][2])))) * .12; man.position.y = j;
    // 方位の丸は、画面の中の車内の向きに合わせて回す
    R.look(); const o = R.at(-1, 0, 0), q1 = R.at(1, 0, 0), up = atan2(q1[0] - o[0], o[1] - q1[1]) / D2R, tn = up - HEAD0 - st.r * 180, nr = tn * D2R; $(cmp, '.tr').setAttribute('transform', `rotate(${up.toFixed(1)})`); $(cmp, '.su').setAttribute('transform', `rotate(${(tn + s.az).toFixed(1)})`); $(cmp, '.no').setAttribute('transform', `rotate(${tn.toFixed(1)})`); const lab = (c, a, r) => $(cmp, c).setAttribute('transform', `translate(${(sin(a) * r).toFixed(1)} ${(-cos(a) * r * .94 + 4.5).toFixed(1)})`); lab('.tn', nr, 47); lab('.ts', (tn + s.az) * D2R, 50);
    const put = (e, x, y, z, dx = 0, dy = 0) => { const [a, b] = R.at(x, y, z); e.style.transform = `translate(${(a + dx).toFixed(1)}px, ${(b + dy).toFixed(1)}px) translate(-50%, -50%)`; }; tgs.forEach((e, i) => put(e, -NR * PX - .33, 1.2, TSEAT[i][2], i % 2 ? -4 : 3, -12)); put(nowT, -.1, 1.34 + j, st.z, 0, -13); put(way, S.small ? .2 : -.35, .15, HW + .08); };
  S.reset = () => { ss[0].checked = true; ds[0].checked = true; q('dep').value = 960; q('now').value = 30; read(); st.m = 990; st.z = TSEAT[0][2]; st.r = 0; st.c = st.L.map(a => a[st.now] ? 1 : 0); }; S.reset();
  S.auto = [[1, S.slide(q('now'), 80, 2600)], [5.2, () => S.tap(ss[3].parentNode, () => { ss[3].checked = true; upd(false); })], [7.6, () => S.tap(ds[1].parentNode, () => { ds[1].checked = true; upd(true); })], [10.4, S.slide(q('dep'), 540, 2400)], [14.6, () => S.tap(ds[0].parentNode, () => { S.reset(); st.m = 580; st.r = .99; })]]; S.period = 18;
}); }
IT.train = { name:'日の当たらない席をさがす列車', en:'Find the Shady Seat', wide:true, h:510, init:train, tags:['計算した日ざし', '断面の模型', '席選び'],
  desc:'屋根と手前の壁を外した車内に、窓の形の日ざしが落ち、時刻のつまみで床から席へ動く。太陽の高さと方角は、日付・時刻・場所から計算している。4つの席の帯の黄色が日の当たる時間。車内でも、いま日が当たる列のいすと A〜D の印が、黄色に変わる。乗る前に、まぶしい席をさけられる。',
  recipe:[['太陽の位置', 'NOAA の略算式。8月10日、北緯35度、東経137度'], ['日が当たるの決め方', '上半身の9か所のうち、窓ごしに太陽が見える所が3か所以上'], ['窓', '幅74cm・高さ74cm、床から88cm、1列に1つ'], ['いす', '1列の間は1m。頭をのせる所の高さ118cmまで光をさえぎる'], ['乗る時間', '90分。1分ごとに調べて、帯にする'], ['光', '太陽の光が1つ（強さ8.5〜9.5）、まわりの光は0.36〜0.44。低いほど、だいだい色に寄せる'], ['いすの色', 'いま日が当たる列は黄 #ffb01f、当たらない列は青緑 #0f6a66。約0.3秒で変わる'], ['帯の赤い線', '車内の時刻。上に「いま」の札'], ['スマホ', '見せる列を5列から3列にして、車内の全部を画面に入れる'], ['車内の印', '席の A〜D。その時刻に日が当たる席は黄色。人の上に「いま日なた」「いま日かげ」。手前の板に、進む向きの矢印'], ['方位の丸', '画面の中の車内の向きに合わせて回す。ふちの三角に「北」、点に「太陽」の札。中は列車の形'], ['カメラ', '画角23度、右前の上から'], ['描くとき', '値が変わったときだけ描き直す。影を落とす窓といすは、計算と同じ寸法にそろえる']],
  reduce:'光と人は途中を動かさず、選んだ時刻と席の形にすぐ切り替えます。',
  prompt:'列車の席を選ぶ画面を作ってください。左に操作、右に立体の車内を置きます。車内は、屋根と手前の壁を取った模型を、右前の上から画角23度で見ます。通路をはさんで2席ずつ、5列（スマホでは3列）。いすは布張りで、いま日が当たる列は黄、当たらない列は青緑に塗り、答えが立体だけで分かるようにします。壁は生成り、腰板は木、外側の下に朱色の帯を1本。背景は明るい麦わら色です。\n光は太陽の1つだけにします。日付・時刻・緯度・経度から太陽の高さと方角を計算し、列車の進む向きを引いて、車内での向きに直してください。見えない屋根と壁にも影を落とさせ、窓の形の光が床といすに落ちるようにします。太陽が低いほど、光をだいだい色に寄せます。朝夕の低い光でもいすの色が読めるように、まわりの光も少し残します。窓からの光のすじは、ごくうすく見せます。車内には A〜D の印を置き、その時刻に日が当たる席だけ黄色にします。人の上には「いま日なた」か「いま日かげ」、手前の板には進む向きの矢印と「南へ進む」を出します。方位の丸は、画面の中の車内の向きに合わせて回します。中は列車の形、ふちの北の所に三角と「北」、太陽の点に「太陽」と書きます。\n操作は、席 A〜D のラジオボタン、行きと帰りのラジオボタン、出発の時刻（30分きざみ）と車内の時刻（1分きざみ）のつまみです。席ごとに、すわった人の上半身の9か所から太陽へ線を引き、窓を通って背もたれにも当たらない所が3か所以上ある分を「日が当たる」と数え、90分の帯と分数で出してください。帯の上には、車内の時刻の線を引いて「いま」と書きます。いちばん少ない席を文でも伝えます。同じ分数の席は全部書きます。\n席を選ぶと、人の模型が約0.6秒でその席へ移ります。つまみを動かすと、光は約0.5秒で追いつきます。日付・場所・晴れの前提を、画面に必ず書いてください。\nスマホでは車内を上、操作を下に置き、横にはみ出さないようにします。キーボードだけで全部動かせるようにし、席ごとの分数は読み上げにも入れてください。動きを減らす設定では、途中を見せずに結果へ切り替えます。',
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
/* ================= 坂の上限で、道をえらび直す丘 =================
   丘の高さは式で決め、道は曲線で持つ。道を1mずつたどって20mごとの傾きを数え、上限より急な道を外してから、いちばん短い道を探す。
   積んだ板・道の焼き印・赤い糸・断面図・数字は、全部おなじ高さの式から作る */
// [HILL
const HU = 50, HX = 5.2, HZ = 3.5;   // 1＝50m。台は 520m × 350m
const hillH = (x, z) => 2 + 17 * Math.exp(-(((x + .3) / 2.15) ** 2 + ((z + .5) / 1.35) ** 2)) + 9 * Math.exp(-(((x - 3.9) / 1.9) ** 2 + ((z + 1.2) / 1.75) ** 2)) + 5 * Math.exp(-(((x + 3.6) / 1.3) ** 2 + ((z + 2.4) / 1.1) ** 2)) + .5 * (x + 2) * (x > -2 ? 1 : 0);
const HN = { S:[-4.3, 1.9], A:[-2.5, .75], B:[-.35, -.45], C:[1.75, -.6], H:[3.95, -.75], D:[-1.7, 2.35], E:[1.0, 2.1], F:[3.9, 2.2], G:[-3.0, -1.0], I:[-.7, -2.75], J:[2.0, -2.5] };
const HE = [['S', 'A', [[-3.4, 1.1]]], ['A', 'B', [[-1.5, .35]]], ['B', 'C', [[.7, -.75]]], ['C', 'H', [[2.8, -.45]]], ['S', 'D', [[-3, 2.5]]], ['D', 'E', [[-.4, 2.0]]], ['E', 'F', [[2.4, 2.55]]], ['F', 'H', [[4.75, 1.6], [4.55, .55]]], ['E', 'C', [[1.9, .9]]], ['A', 'D', [[-1.8, 1.5]]], ['S', 'G', [[-4.2, .3]]], ['G', 'I', [[-2.1, -2.3]]], ['I', 'J', [[.7, -2.95]]], ['J', 'H', [[3.2, -2.95], [4.6, -2.75], [4.75, -1.6]]], ['B', 'I', [[-.2, -1.7]]], ['A', 'G', [[-3, -.1]]]];
const crom = (P, n) => { const o = []; for (let i = 0; i < P.length - 1; i++){ const a = P[i - 1] || P[i], b = P[i], c = P[i + 1], d = P[i + 2] || c; for (let k = 0; k < n; k++){ const t = k / n, f = (j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); o.push([f(0), f(1)]); } } o.push(P[P.length - 1]); return o; };
// 1mおきの点の列にする
const even = (P, st) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const T = L[L.length - 1], n = Math.round(T / st), o = []; for (let k = 0, i = 0; k <= n; k++){ const d = T * k / n; while (i < L.length - 2 && L[i + 1] < d) i++; const t = (d - L[i]) / (L[i + 1] - L[i]); o.push([P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t]); } return o; };
const roads = () => HE.map(([a, b, m]) => { const p = even(crom([HN[a], ...m, HN[b]], 40), 1 / HU), h = p.map(q => hillH(q[0], q[1])), n = p.length - 1, g = []; for (let i = 0; i + 20 <= n; i++) g.push((h[i + 20] - h[i]) / 20 * 100); let up = 0, dn = 0; for (let i = 1; i <= n; i++){ const d = h[i] - h[i - 1]; if (d > 0) up += d; else dn -= d; } return { a, b, p, h, g, len:n, up, dn, max:Math.max(...g.map(Math.abs)) }; });
// 上限より急な所のある道を外して、いちばん短い道（ダイクストラ法）
const route = (E, lim, from, to) => { const D = { [from]:0 }, B = {}, done = {}; for (;;){ let u = null; for (const k in D) if (!done[k] && (u === null || D[k] < D[u])) u = k; if (u === null) return null; if (u === to) break; done[u] = 1; E.forEach((e, i) => { if (e.max > lim || (e.a !== u && e.b !== u)) return; const v = e.a === u ? e.b : e.a, d = D[u] + e.len; if (D[v] === undefined || d < D[v]){ D[v] = d; B[v] = [u, i]; } }); } const o = []; for (let v = to; v !== from; v = B[v][0]) o.unshift([B[v][1], E[B[v][1]].a === B[v][0]]); return o; };
// HILL]
const HILL = `<div class="side"><p class="ttl">坂をさけて、道をえらぶ</p><p class="num"></p><p class="msg"></p>${slider('lim', '通れる坂の上限', 3, 20, 1, 12)}<p class="lg"><i></i><span></span></p>${radios('way', '道の向き', [['0', '駅から家へ'], ['1', '家から駅へ']], '0')}<svg class="prof" viewBox="0 0 292 104" aria-hidden="true"><path class="gr" d="M0 58.500H292M0 31H292"/><path class="ar"/><path class="ln"/><path class="hot"/><path class="ax" d="M0 86H292"/><text class="p0" x="0" y="101"></text><text class="p1" x="292" y="101" text-anchor="end"></text><text class="pt" x="0" y="12">高さの変わり方</text><text class="gt" x="0" y="54">10m</text><text class="gt" x="0" y="27">20m</text></svg></div><b class="tag t0">駅</b><b class="tag t1">家</b><b class="tag t2"></b><b class="tag t3">いちばん近い道</b>`;
function hill(el){ return app(el, 'hill', '坂の上限を決めて、歩ける道をさがす地図', '坂の上限と向きで、道が変わります。', HILL, (S) => {
  const { T } = S, q = $(S.box, 'input[data-k=lim]'), out = q.previousElementSibling, ws = $$(S.box, '[data-k=way] input'), num = $(S.box, '.num'), msg = $(S.box, '.msg'), pf = $(S.box, '.prof'), tags = $$(S.box, '.tag'), lg = $(S.box, '.lg');
  const E = roads(), LH = .24, MS = 2, top = (h) => (floor(h / MS) + 1) * LH, over = (h) => (h / MS + 1) * LH;   // 板1枚＝高さ2m。高さは縦に6倍へ強調
  const env = room(S, '#dfe8ee', '#8d9aa4', [[-7, 7, 3, 8, 8, '#ffffff', 2.2, .7], [6, 9, 6, 9, 9, '#dbe6ee', 1.6, .8]]);
  const R = cine(S, { bg:'#8fa9ba', fov:21, pos:[2.2, 17.8, 16.2], tgt:[0, .1, .1], shift:[.165, 0], nar:{ fov:20.6 * max(1, 1.24 / S.v.asp), pos:[1.8, 18.6, 16], tgt:[.05, .15, .1], shift:[0, 0], vig:.05 }, env, envK:.55, key:{ at:[-9.4, 4.9, 3.2], color:'#ffdfae', k:5.4, soft:.012, box:6.6, bias:.0008, nb:.012 }, ao:[.3, 1], exp:1.02, vig:.12, near:4, far:60, ap:.5, maxB:3 });
  { const g = new T.PlaneGeometry(90, 90); g.rotateX(-PI / 2); const m = R.add(g, skin(S, { color:'#8fa9ba', roughness:.95 }), null, false); m.position.y = -.25; }
  // 道を焼き印で描いた1枚の絵（上から見た図）。通れない急な所は、黄と黒のしまの太い帯にする
  const cv = document.createElement('canvas'), K = 200; cv.width = HX * 2 * K; cv.height = HZ * 2 * K; const c = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.anisotropy = 8; tx.generateMipmaps = true; tx.minFilter = T.LinearMipmapLinearFilter; S.v.offs.push(() => tx.dispose());
  const X = (x) => (x + HX) * K, Z = (z) => (z + HZ) * K, line = (p) => { c.beginPath(); p.forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Z(z))); };
  const burn = (lim) => { c.clearRect(0, 0, cv.width, cv.height); c.lineJoin = c.lineCap = 'round'; for (const e of E){ line(e.p); c.strokeStyle = 'rgba(86,48,22,1)'; c.lineWidth = 48; c.stroke(); } for (const e of E){ line(e.p); c.strokeStyle = 'rgba(255,246,226,1)'; c.lineWidth = 34; c.stroke(); }
    c.lineCap = 'butt'; for (const e of E){ const n = e.p.length - 1, bad = new Uint8Array(n + 1); e.g.forEach((g, i) => { if (abs(g) > lim) bad.fill(1, i, i + 21); }); const sd = (i, w) => { i = clamp(i, 0, n); const a = e.p[max(0, i - 1)], b = e.p[min(n, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]); return [e.p[i][0] - (b[1] - a[1]) / l * w, e.p[i][1] + (b[0] - a[0]) / l * w]; };
      for (let i = 0; i <= n; i++) if (bad[i]){ let j = i; while (j < n && bad[j + 1]) j++; line(e.p.slice(i, j + 1)); c.strokeStyle = 'rgba(22,20,16,1)'; c.lineWidth = 76; c.stroke(); c.fillStyle = 'rgba(255,205,20,1)'; for (let k = i + 1; k + 10 <= j; k += 10){ line([sd(k + 4, .16), sd(k + 10, .16), sd(k + 6, -.16), sd(k, -.16)]); c.closePath(); c.fill(); } i = j; } } tx.needsUpdate = true; };
  const ply = skin(S, { color:'#f0cf9c', roughness:.62 }, { uniforms:{ tR:{ value:tx } }, color:`float sd = 1. - smoothstep(.3, .7, abs(vON.y)), ly = floor(vW.y / ${LH} + .001); vec2 p = vW.xz + ly * vec2(3.7, 1.9); float gr = fb2(vec2(p.x * 1.2, p.y * 16.)), rg = n2(vec2(p.x * .7 + gr, p.y * 5. + gr * 2.)); vec3 c = diffuseColor.rgb * (.86 + .2 * gr + .1 * rg) * (.97 + .06 * h2(vec2(ly, 3.)));
    if (sd > .5){ float f = fract(vW.y / ${LH}); float g = smoothstep(.34, .3, abs(f - .5)) ; c *= mix(.52, .92, g) * (.85 + .25 * n2(vec2((vW.x + vW.z) * 40., vW.y * 90.))); }
    else { vec4 t = texture2D(tR, vec2(vW.x / float(${HX * 2}) + .5, .5 - vW.z / float(${HZ * 2}))); vec3 tc = pow(t.rgb / max(t.a, .001), vec3(2.2)); c = mix(c, tc * (.9 + .14 * gr), t.a); } diffuseColor.rgb = c;` });
  // 等高線で板を切り出す（マーチングスクエア）
  { const st = .06, nx = round(HX * 2 / st), nz = round(HZ * 2 / st), H = new Float32Array((nx + 3) * (nz + 3)).fill(-9), id = (i, j) => (j + 1) * (nx + 3) + i + 1; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) H[id(i, j)] = hillH(-HX + i * st, -HZ + j * st);
    const cl = (v, m) => clamp(v, -m, m), list = []; for (let k = 0; k < 14; k++){ const lv = k * MS + 1e-4, seg = new Map(); let any = false;
      if (k === 0){ const g = plate(T, rr(T, -HX, -HZ, HX * 2, HZ * 2, .12), LH, .008, 2, 8); g.rotateX(PI / 2); g.translate(0, LH, 0); list.push([g]); continue; }
      const cut = (i0, j0, i1, j1) => { const a = H[id(i0, j0)], b = H[id(i1, j1)], t = a < -8 || b < -8 ? (a < -8 ? 1 : 0) : (lv - a) / (b - a); return [cl(-HX + (i0 + (i1 - i0) * t) * st, HX), cl(-HZ + (j0 + (j1 - j0) * t) * st, HZ)]; };
      for (let j = -1; j <= nz; j++) for (let i = -1; i <= nx; i++){ const a = H[id(i, j)] > lv, b = H[id(i + 1, j)] > lv, d = H[id(i + 1, j + 1)] > lv, e = H[id(i, j + 1)] > lv, m = a | b << 1 | d << 2 | e << 3; if (!m || m === 15) continue; any = true; const ed = { t:['h' + i + ',' + j, () => cut(i, j, i + 1, j)], r:['v' + (i + 1) + ',' + j, () => cut(i + 1, j, i + 1, j + 1)], b:['h' + i + ',' + (j + 1), () => cut(i, j + 1, i + 1, j + 1)], l:['v' + i + ',' + j, () => cut(i, j, i, j + 1)] };
        const tb = { 1:['lt'], 2:['tr'], 3:['lr'], 4:['rb'], 5:['lt', 'rb'], 6:['tb'], 7:['lb'], 8:['bl'], 9:['bt'], 10:['tr', 'bl'], 11:['br'], 12:['rl'], 13:['rt'], 14:['tl'] }[m]; for (const s of tb) seg.set(ed[s[0]][0], [ed[s[0]][1](), ed[s[1]][0]]); }
      if (!any) break;
      while (seg.size){ const s0 = seg.keys().next().value, P = []; let cur = s0; while (seg.has(cur)){ const [p, nx2] = seg.get(cur); seg.delete(cur); P.push(p); cur = nx2; } if (P.length < 8) continue; const Q = P.filter((p, i) => i % 2 === 0 || abs(abs(p[0]) - HX) < 1e-6 || abs(abs(p[1]) - HZ) < 1e-6); const g = new T.ExtrudeGeometry(shape(T, Q), { depth:LH, bevelEnabled:false }); g.rotateX(PI / 2); g.translate(0, (k + 1) * LH, 0); list.push([g]); } }
    R.add(merge(T, list), ply); const b = R.add(rbox(S, HX * 2 + .3, .25, HZ * 2 + .3, .04), skin(S, { color:'#27394a', roughness:.5 })); b.position.y = -.125; }
  // 家・駅・木。道の上には置かない
  const far = (x, z) => { let d = 9; for (const e of E) for (let i = 0; i < e.p.length; i += 5) d = min(d, hypot(e.p[i][0] - x, e.p[i][1] - z)); return d; }, white = skin(S, { color:'#fbf7ee', roughness:.8 }), red = skin(S, { color:'#c9281e', roughness:.55 });
  const houseG = (w, d, h, r) => { const s = shape(T, [[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + r], [-w / 2, h]]), g = new T.ExtrudeGeometry(s, { depth:d, bevelEnabled:false }); g.translate(0, 0, -d / 2); return g; }, roofG = (w, d, h, r) => { const s = shape(T, [[-w / 2 - .04, h - .03], [0, h + r], [w / 2 + .04, h - .03], [w / 2 + .04, h + .015], [0, h + r + .05], [-w / 2 - .04, h + .015]]), g = new T.ExtrudeGeometry(s, { depth:d + .06, bevelEnabled:false }); g.translate(0, 0, -d / 2 - .03); return g; };
  const pin = (x, z) => over(hillH(x, z)), hp = [HN.H[0] + .28, HN.H[1] - .3], sp = [HN.S[0] - .3, HN.S[1] + .45]; { const a = R.add(houseG(.42, .5, .3, .2), white), b = R.add(roofG(.42, .5, .3, .2), red); for (const m of [a, b]){ m.position.set(hp[0], top(hillH(...hp)) , hp[1]); m.rotation.y = .5; } const s = R.add(houseG(.44, 1.15, .26, .14), white), t = R.add(roofG(.44, 1.15, .26, .14), skin(S, { color:'#27394a', roughness:.6 })); for (const m of [s, t]){ m.position.set(sp[0] + .1, top(hillH(...sp)), sp[1]); m.rotation.y = PI / 2; } }
  { const r = rng(41), hs = [], ts = [], ok = (x, z, d) => { const h = hillH(x, z), f = (h % MS) / MS; return far(x, z) > d && hypot(x - hp[0], z - hp[1]) > .7 && hypot(x - sp[0], z - sp[1]) > 1 && f > .18 && f < .82; }; for (let i = 0; i < 4000 && hs.length < 22; i++){ const x = (r() * 2 - 1) * (HX - .4), z = (r() * 2 - 1) * (HZ - .4); if (ok(x, z, .34) && far(x, z) < .6 && !hs.some(p => hypot(p[0] - x, p[1] - z) < .5)) hs.push([x, z, r() * PI, .8 + r() * .35]); }
    for (let i = 0; i < 9000 && ts.length < 44; i++){ const x = (r() * 2 - 1) * (HX - .25), z = (r() * 2 - 1) * (HZ - .25), k = noise(x * .8 + 9, z * .8); if (ok(x, z, .42) && k > .0 && !hs.some(p => hypot(p[0] - x, p[1] - z) < .36) && !ts.some(p => hypot(p[0] - x, p[1] - z) < .25)) ts.push([x, z, 0.085 + r() * .06]); }
    const a = R.many(houseG(.22, .27, .15, .09), white, hs.length); hs.forEach(([x, z, y, s], i) => a.setMatrixAt(i, mtx(T, x, top(hillH(x, z)) - .005, z, 0, y, 0, s)));
    const f = R.many(new T.SphereGeometry(1, 18, 12), skin(S, { color:'#2f5a45', roughness:1 }, { color:'diffuseColor.rgb *= .75 + .5 * n3(vW * 30.);' }), ts.length); ts.forEach(([x, z, s], i) => f.setMatrixAt(i, mtx(T, x, top(hillH(x, z)) + s * 1.35, z, 0, 0, 0, [s, s * 1.25, s]))); const k = R.many(new T.CylinderGeometry(.016, .016, .2, 6), white, ts.length); ts.forEach(([x, z], i) => k.setMatrixAt(i, mtx(T, x, top(hillH(x, z)) + .07, z))); }
  // 赤い糸。向きをそろえた点の列から管を作り、描く長さだけを変える
  const thread = skin(S, { color:'#d8291c', roughness:.6 }, { normal:'normal = bumpN(normal, sin(vU.x * 900. + vU.y * 12.566) * .004);' }), mk = () => { const m = R.add(new T.BufferGeometry(), thread); m.visible = false; return m; }, cur = mk(), old = mk(), N = 260, M = 8;
  // くらべる相手：坂を気にしない時の、いちばん近い道。紺の糸で、いつも残しておく
  const near = route(E, 99, 'S', 'H'), nearLen = near.reduce((a, [i]) => a + E[i].len, 0), nearP = near.flatMap(([i, fw]) => fw ? E[i].p : [...E[i].p].reverse()), navy = R.add(tube(T, nearP.filter((p, i) => i % 9 === 0 && (!i || hypot(p[0] - nearP[i - 1][0], p[1] - nearP[i - 1][1]) > .001)).map(([x, z]) => [x, over(hillH(x, z)) + .05, z]), .048, 220, 8), skin(S, { color:'#1d4f9c', roughness:.6 }));
  const set = (m, a, b) => { const n = N * M * 6, i = floor(a * N) * M * 6, j = ceil(b * N) * M * 6; m.geometry.setDrawRange(i, max(0, j - i)); m.visible = j > i; };
  const pinG = R.many(new T.SphereGeometry(.12, 20, 14), skin(S, { color:'#d8291c', roughness:.3 }), 2); [HN.S, HN.H].forEach((p, i) => pinG.setMatrixAt(i, mtx(T, p[0], pin(...p) + .03, p[1])));
  const st = { key:null, k:1, hot:null }, need = (f, t) => { for (let l = 3; l <= 20; l++) if (route(E, l, f, t)) return l; };
  // 道の区間をつなぎ、1mおきの点と高さ、いちばん急な所をまとめる
  const join = (r) => { const P = [], H = []; for (const [i, fw] of r){ const e = E[i], p = fw ? e.p : [...e.p].reverse(), h = fw ? e.h : [...e.h].reverse(); if (P.length){ P.pop(); H.pop(); } P.push(...p); H.push(...h); } let hi = 0, at = 0; for (let i = 0; i + 20 < H.length; i++){ const g = abs(H[i + 20] - H[i]) / 20 * 100; if (g > hi){ hi = g; at = i + 10; } } return { P, H, at, hot:max(...r.map(([i]) => E[i].max)), len:r.reduce((a, [i]) => a + E[i].len, 0) }; };
  const read = () => { const lim = +q.value, w = ws.findIndex(r => r.checked), f = w ? 'H' : 'S', t = w ? 'S' : 'H', r = route(E, lim, f, t), key = w + ':' + (r ? r.map(x => x[0]).join() : '-'); html(out, `${lim}%`); q.setAttribute('aria-valuetext', `${lim}%。1m進むと${lim}cm上がる坂まで`); if (st.lim !== lim){ st.lim = lim; burn(lim); }
    if (key !== st.key){ st.key = key; const J = join(r || route(E, need(f, t), f, t)), { P, H } = J; let up = 0; for (let i = 1; i < H.length; i++) up += max(0, H[i] - H[i - 1]);   // 行ける道が無い時は、上限を最小限だけ広げた時の道を、断面図と札で見せる
      Object.assign(st, J, { r, up }); { const g = old.geometry; old.geometry = cur.geometry; cur.geometry = g; g.dispose(); } if (r){ const v = P.filter((_, i) => i % 8 === 0 || i === P.length - 1).map(([x, z]) => [x, over(hillH(x, z)) + .055, z]); cur.geometry = tube(T, v, .064, N, M); } else cur.geometry = new T.BufferGeometry(); const h = st.had; st.had = !!r; S.go('lay', r ? 1300 : 700, (k) => { st.k = k; set(cur, 0, r ? k : 0); set(old, h ? k : 1, 1); st.show = k; }, { ease:ease.inOutSine });
      const L = max(1, H.length - 1), x = (i) => (i / L * 292).toFixed(1), y = (v) => (84 - v * 2.75).toFixed(1); { const d = H.map((v, i) => i % 6 && i !== L ? '' : `${x(i)} ${y(v)}`).filter(Boolean).join('L'); $(pf, '.ln').setAttribute('d', 'M' + d); $(pf, '.ar').setAttribute('d', `M${d}L292 86L0 86Z`); $$(pf, '.gt').forEach(e => { e.setAttribute('x', w ? 292 : 0); e.setAttribute('text-anchor', w ? 'end' : 'start'); }); $(pf, '.hot').setAttribute('d', 'M' + H.slice(st.at - 10, st.at + 11).map((v, i) => `${x(st.at - 10 + i)} ${y(v)}`).join('L')); } text($(pf, '.pt'), r ? '高さの変わり方' : `${need(f, t)}%まで広げた時の道`); text($(pf, '.p0'), w ? '家' : '駅'); text($(pf, '.p1'), `${w ? '駅' : '家'}（${st.len}m先）`); }
    const s = st.r; html(num, s ? `${st.len}<small>m、歩いて約</small>${round(st.len / 80)}<small>分</small>` : '<em>行ける道がありません</em>'); const a = s ? `上りは合計${round(st.up)}m。` : `上限が${lim}%だと、どの道も通れません。`, b = s ? `いちばん急な所は${st.hot.toFixed(1)}%。` : `${need(f, t)}%まで広げると、行ける道があります。`; const c2 = !s ? '' : st.len > nearLen ? `近い道より${st.len - nearLen}m長い。` : 'いちばん近い道です。'; html(msg, lines(a, b, c2)); const more = s ? st.len - nearLen : 0; st.more = !s || more > 0; navy.visible = st.more; text(tags[3], S.small ? `近い道 ${nearLen}m` : `いちばん近い道 ${nearLen}m`); text(tags[2], s ? `${S.small ? '' : 'いちばん'}急 ${st.hot.toFixed(1)}%` : `${st.hot.toFixed(1)}%で通れない`); { const b = E.some(e => e.max > lim); lg.classList.toggle('no', !b); text(lg.lastChild, b ? 'しまは、上限より急な坂' : '上限より急な坂はありません'); } S.dirty = true; return `上限${lim}%。${s ? `${st.len}メートル、約${round(st.len / 80)}分。` : ''}${a}${b}${c2}`; };
  const upd = () => { S.say(read()); S.set(); }; q.addEventListener('input', upd); ws.forEach(r => r.addEventListener('change', upd));
  S.draw = () => { R.look(); const L = []; const pos = (e, x, y, z, o = 1) => { let [a, b] = R.at(x, y, z); const w = e.offsetWidth / 2 + 3; a = clamp(a, (S.small ? 3 : 319) + w, S.w - w - 3); const hitL = L.filter(p => abs(p[0] - a) < w + p[3] && b - p[1] < p[2] && p[1] - b < 26); if (hitL.length){ const l = min(...hitL.map(p => p[0] - p[3])) - w; if (l > (S.small ? w : 316 + w)) a = l; else b = min(...hitL.map(p => p[1])) - 25; } e.style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px) translate(-50%, -100%)`; e.style.opacity = o; L.push([a, b, 26, w]); }; pos(tags[0], HN.S[0] - .2, pin(...HN.S) + .75, HN.S[1] + .4); pos(tags[1], hp[0], pin(...hp) + .72, hp[1]); for (const l of L) l[2] = 58;   // 駅と家は、札の下の建物にもかぶせない
    if (st.more){ const p = nearP[floor(nearP.length * .3)]; pos(tags[3], p[0], pin(...p) + .1, p[1]); } else tags[3].style.opacity = 0; { const p = st.P[st.at]; pos(tags[2], p[0], pin(...p) + .18, p[1], sm(.85, 1, st.show)); } };
  S.reset = () => { q.value = 12; ws[0].checked = true; read(); }; S.reset(); S.stop('lay'); set(cur, 0, 1); set(old, 1, 1); st.show = 1;
  S.auto = [[1.4, S.slide(q, 7, 2200)], [6.6, S.slide(q, 4, 1000)], [9.8, S.slide(q, 20, 2600)], [15.4, S.slide(q, 12, 1500)]]; S.period = 19;
}); }
IT.hill = { name:'坂をさけて道をえらび直す丘', en:'Gentler Way Home', wide:true, h:510, init:hill, tags:['道さがし', '積んだ板', '糸をはり直す'],
  desc:'うすい板を積んだ丘の上に、駅と家をつなぐ赤い糸がかかる。坂の上限をせまくすると、上限より急な所が黄と黒のしまの帯になり、糸が別の道へはり直される。ベビーカーや自転車で、近い道とゆるい道のどちらを行くかを、長さ・上りの合計・いちばん急な所でくらべられる。',
  recipe:[['丘', '高さの式から等高線を取り、板を切り出して積む。1枚が高さ2m'], ['縦の強調', '急な所が見て分かるように、高さだけ6倍'], ['通れない所', '上限より急な区間を、道より太い黄と黒のしまの帯にする。幅は19m分'], ['道', '16本。1mおきの点を持ち、20mごとの平均で傾きを数える'], ['道のえらび方', '上限より急な所がある道を外し、残りでいちばん短い道（ダイクストラ法）'], ['歩く時間', '1分に80m'], ['糸', '半径3.2m分の管。1.3秒で始点からのび、前の糸は同じ向きにほどける'], ['くらべる糸', '坂を気にしない時の、いちばん近い道を、紺の糸で残す'], ['光', '左の低い所（高さの角度は約26度）から1つ。板の段に長い影を作る'], ['断面図', '糸と同じ高さの列を、そのまま線にする。10mと20mの線、終わりに長さを書く。行ける道が無い時は、上限を最小限だけ広げた時の道を出す']],
  reduce:'糸がのびる途中を見せず、選び直した道をすぐに出します。',
  prompt:'坂の上限を決めると、駅から家までの道をえらび直す地図を作ってください。左に操作、右に立体の丘を置きます。丘は、明るい木の合板を等高線の形に切って積んだ模型にします。1枚が高さ2m、高さは、急な所が見て分かるように6倍にします。台は濃い紺、背景は青ねずみ色、白い小さな家と深緑の丸い木は、道を隠さないように少なめにし、糸だけを赤にしてください。\n光は左の低い所から1つ、少し黄色い朝の光です。板の段に長い影ができるようにします。カメラは画角21度で、坂の急さが横からも分かるように、手前の上（見下ろす角度は約47度）から、丘を画面いっぱいに見ます。\n道は交わる点と曲線で持ち、1mおきに高さを調べて、20mごとの平均の傾きを計算してください。つまみ「通れる坂の上限」（3〜20%、1%きざみ）より急な所がある道は使わず、残りでいちばん短い道をダイクストラ法で探します。使えない急な所は、道より太い黄と黒のしまの帯にし、つまみの下に「しまは、上限より急な坂」と書きます。\n結果として、道の長さ、歩く時間（1分80m）、上りの合計、いちばん急な所の傾きと場所、高さの変わり方の断面図を出してください。上りの合計から下りを引いてはいけません。向きを逆にする札も付けます。行ける道がない時は、線を消して「何%まで広げると行けるか」を文で伝え、その道の断面図と、通れない坂の場所の札（「6.4%で通れない」）を出します。\nくらべられるように、坂を気にしない時のいちばん近い道を、紺の糸と「いちばん近い道 454m」の札で残し、「近い道より266m長い」と文でも出します。断面図には10mと20mの線を入れます。\n道が変わったら、赤い糸が1.3秒かけて始点からのび、前の糸は同じ向きに消えます。スマホでは丘を上、操作を下に置きます。キーボードだけで動かせるようにし、結果は読み上げにも入れてください。動きを減らす設定では、糸を途中なしで切り替えます。',
  code:`// 上限より急な道を外して、いちばん短い道を探す
function findRoute(roads, limit, from, to){
  const dist = { [from]: 0 }, prev = {}, done = new Set();
  while (true){
    const here = Object.keys(dist).filter(k => !done.has(k))
      .sort((a, b) => dist[a] - dist[b])[0];
    if (here === undefined) return null;          // 行ける道がない
    if (here === to) break;
    done.add(here);
    for (const r of roads){
      if (r.steepest > limit || (r.a !== here && r.b !== here)) continue;
      const next = r.a === here ? r.b : r.a, d = dist[here] + r.length;
      if (dist[next] === undefined || d < dist[next]){ dist[next] = d; prev[next] = r; }
    }
  }
  const path = [];                                 // 終点から、もどってたどる
  for (let p = to; p !== from; ){ const r = prev[p]; path.unshift(r); p = r.a === p ? r.b : r.a; }
  return path;
}

// 傾き（%）は、20m先との高さの差で数える。heights は1mおき
const steepest = (h) => Math.max(...h.slice(20).map((v, i) => Math.abs(v - h[i]) / 20 * 100));

// 上りの合計：上がった分だけを足す（下りは引かない）
const climb = (h) => h.reduce((sum, v, i) => sum + (i ? Math.max(0, v - h[i - 1]) : 0), 0);` };
NOTE.hill = { source:[['Wikipedia：Cumulative elevation gain（上りの合計の数え方）', 'https://en.wikipedia.org/wiki/Cumulative_elevation_gain'], ['大阪市：歩道の構造の基準（PDF）', 'https://www.city.osaka.lg.jp/kensetsu/cmsfiles/contents/0000521/521837/01R03031110080.pdf']], checked:CK, verify:'丘・道・建物は、見本のために作った架空の地図です。いちばん短い道は、全部の道順を数え上げた結果とも一致しました。参考に、大阪市の基準では、歩道と車道をつなぐ所の縦の傾きは5%以下、場所の都合でやむを得ない時は8%以下です。本物の地図では、傾きに加えて、階段・歩道の幅・横の傾き・路面も調べてください。' };
/* ================= 3辺がはがれて、ものさしに並ぶ箱 =================
   箱の横・奥行き・高さに色の帯をはり、はがしてものさしへ1本に並べる。帯の長さは箱の辺そのもの（1＝10cm）なので、並んだ先が3辺の合計になる */
const PCL = [60, 80, 100, 120, 140, 160, 170];
const pclass = (n) => PCL.find(c => n <= c) || 0;   // ちょうど同じ長さは、その区分に入る（以下）
const PARCEL = `<div class="side"><p class="ttl">箱の大きさの区分をしらべる</p><p class="num"></p><p class="msg"></p>${slider('w', '<i class="sw" style="background:#ffc93c"></i>横', 10, 80, 1, 45)}${slider('d', '<i class="sw" style="background:#fff"></i>奥行き', 10, 60, 1, 32)}${slider('h', '<i class="sw" style="background:#ff6a4d"></i>高さ', 3, 60, 1, 26)}</div>${[0, ...PCL].map(c => `<b class="mk" data-c="${c}">${c}</b>`).join('')}<b class="mk sum"></b>`;
function parcel(el){ return app(el, 'parcel', '箱の3辺から、送る時の大きさの区分をしらべる画面', '3つのつまみで、箱の大きさが変わります。', PARCEL, (S) => {
  const { T } = S, q = ['w', 'd', 'h'].map(k => $(S.box, `input[data-k=${k}]`)), num = $(S.box, '.num'), msg = $(S.box, '.msg'), mk = $$(S.box, '.mk:not(.sum)'), sum = $(S.box, '.sum'), nar = S.small;
  const X0 = -8.6, RZ = nar ? 6 : 4.9, BX = nar ? .4 : 3.7, BZ = nar ? -.2 : -.9;   // ものさしの0・手前の位置・箱の中心
  const env = room(S, '#dfe6ff', '#26347e', [[-6, 8, 5, 5, 5, '#ffffff', 5, .4], [8, 5, 3, 4, 8, '#cfdcff', 1.6, .7], [0, 9, -7, 9, 4, '#ffffff', 1.8, .7]]);
  const R = cine(S, { bg:'#2b44b8', fov:24, pos:[1.5, 13.4, 23], tgt:[.1, 1.25, .5], nar:{ fov:2 * atan(9.7 / 33 / S.v.asp) / D2R, pos:[1.2, 25, 28], tgt:[0, .8, 1.7], vig:.05 }, env, envK:.62, key:{ at:[-6.5, 11, 9.5], color:'#fff1d8', k:3.6, soft:.012, box:11, bias:.0008, nb:.02 }, ao:[.5, 1], exp:1.02, vig:.14, near:8, far:150 });
  { const g = new T.PlaneGeometry(300, 300); g.rotateX(-PI / 2); R.add(g, skin(S, { color:'#2440b0', roughness:.92 }, { color:'diffuseColor.rgb *= .93 + .12 * n2(vW.xz * 34.) * n2(vW.xz * 5.);' }), null, false); }
  // 段ボール箱。ふたの合わせ目とガムテープは、今の大きさに合わせて式で描く
  const dim = { value:new T.Vector3(4, 3, 3) }, card = skin(S, { color:'#c99a62', roughness:.88 }, { uniforms:{ dim }, color:`float n = fb3(vO * 9.), f = n3(vec3(vO.x * 6., vO.y * 70., vO.z * 6.)); diffuseColor.rgb *= .84 + .2 * n + .12 * f; float tp = step(.5, vON.y), sd = step(.5, abs(vON.x)), z = abs(vO.z), top = vO.y - dim.y * .5; float seam = tp * smoothstep(.028, .014, z); float tape = smoothstep(.26, .25, z) * max(tp, sd * step(-.7, top)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.27, .13, .045) * (.95 + .12 * n2(vO.xz * 30.)), tape * .82); diffuseColor.rgb *= 1. - seam * .45; diffuseColor.rgb *= 1. - .3 * smoothstep(.035, .0, abs(top + .02)) * (1. - tp) * (1. - tape); vec3 E = dim * .5 - vO * vec3(1., 1., 1.); float be = min(.24, dim.y * .3); if (E.y < be && E.z < be) diffuseColor.rgb = vec3(1., .58, .045); if (E.y < be && E.x < be) diffuseColor.rgb = vec3(.95); if (E.x < be && E.z < be) diffuseColor.rgb = vec3(1., .145, .075);`, rough:'if (abs(vO.z) < .25 && vON.y > .5) roughnessFactor = .32;' }), box = sbox(S, R, card, .045);
  // ものさし：1目もり1cm、10cmごとに長く。区分の境目は太い線
  const L = 17, rul = R.add(rbox(S, L + .5, .1, 1.5, .04), skin(S, { color:'#0f1a52', roughness:.5 }, { color:`if (vON.y > .5){ float x = (vW.x - (${X0.toFixed(2)})) * 10., z = vW.z - ${(RZ - .75).toFixed(3)}, w = max(fwidth(x), .12); float a = abs(fract(x + .5) - .5), b = abs(fract(x / 10. + .5) - .5) * 10., t = 0.; if (x > -.4 && x < 170.4) t = max(smoothstep(w, w * .2, a) * step(z, .3) * smoothstep(1.2, .5, w), smoothstep(w * 1.3, w * .4, b) * step(z, .55)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .9, .78), t);
    float c = 0.; ${PCL.map(v => `c = max(c, 1. - smoothstep(.3, w * .6 + .35, abs(x - ${v}.)));`).join(' ')} diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .9, .78), c * step(z, 1.42)); }` })); rul.position.set(X0 + L / 2, .05, RZ);
  // 帯：長さの向きに40に分けた、うすい板。箱の辺の上と、ものさしの上の2つの形の間を、先からめくれて移る
  const SEG = 40, WID = .6, bands = ['#ffc93c', '#ffffff', '#ff6a4d'].map((c) => { const g = loft(T, SEG, 4, (u, v, o) => { o[0] = o[1] = o[2] = 0; }, false), m = R.add(g, skin(S, { color:c, roughness:.55, side:T.DoubleSide })); m.frustumCulled = false; return m; });
  const v = [4.5, 3.2, 2.6], tg = [4.5, 3.2, 2.6], P = [1, 1, 1], A = new T.Vector3(), B = new T.Vector3(), Wa = new T.Vector3(), Na = new T.Vector3(), o = new T.Vector3();
  const lay = () => { const [w, d, h] = v; box.size(w, h, d); box.position.set(BX, h / 2 + .01, BZ); dim.value.set(w, h, d); const kd = 1 + max(0, h - 3) * .07 + max(0, d - 3.6) * .035; R.pos.set(R.tgt.x + (R.C.pos[0] - R.C.tgt[0]) * kd, R.C.tgt[1] + (kd - 1) * 3 + (R.C.pos[1] - R.C.tgt[1]) * kd, R.C.tgt[2] + (R.C.pos[2] - R.C.tgt[2]) * kd); R.tgt.y = R.C.tgt[1] + (kd - 1) * 3; let acc = 0;
    bands.forEach((m, i) => { const len = v[i], p = m.geometry.attributes.position, e = .02, x1 = BX + w / 2, z1 = BZ + d / 2;
      for (let k = 0; k <= SEG; k++){ const s = k / SEG, t = clamp(P[i] * 1.7 - (1 - s) * .7), c = t * t * (3 - 2 * t), y = sin(PI * c);
        if (i === 0){ A.set(BX - w / 2 + s * w, h + e, z1 - WID / 2 - .06); Wa.set(0, 0, 1); Na.set(0, 1, 0); } else if (i === 1){ A.set(x1 - WID / 2 - .06, h + e * 1.4, z1 - s * d); Wa.set(1, 0, 0); Na.set(0, 1, 0); } else { A.set(x1 - WID / 2 - .06, h - s * h, z1 + e); Wa.set(1, 0, 0); Na.set(0, 0, 1); }
        B.set(X0 + acc + s * len, .13, RZ + .42); A.lerp(B, c); A.y += y * (.35 + .55 * i); A.z += y * (i ? .5 : 1.7); Wa.lerp(o.set(0, 0, 1), c).normalize(); Na.lerp(o.set(0, 1, 0), c).normalize(); const hw = WID / 2, th = .003 + .011 * c;
        for (let j = 0; j <= 4; j++){ const a = [-1, 1, 1, -1, -1][j], b = [1, 1, -1, -1, 1][j]; p.setXYZ(k * 5 + j, A.x + Wa.x * hw * a + Na.x * th * b, A.y + Wa.y * hw * a + Na.y * th * b, A.z + Wa.z * hw * a + Na.z * th * b); } }
      p.needsUpdate = true; m.geometry.computeVertexNormals(); m.castShadow = P[i] > .01; acc += len; }); };
  const read = () => { const a = q.map(e => +e.value), n = a[0] + a[1] + a[2], c = pclass(n), i = PCL.indexOf(c), lo = i > 0 ? PCL[i - 1] : 0; q.forEach((e, k) => { text(e.previousElementSibling, a[k] + 'cm'); tg[k] = a[k] / 10; });
    html(num, c ? `${c}<small>サイズ</small>` : '<em>送れない大きさ</em>'); const s1 = `3辺の合計は${n}cm。`, s2 = !c ? `170cmまで、あと${n - 170}cm小さくします。` : lo ? `あと${n - lo}cm小さいと、${lo}サイズです。` : 'いちばん小さい区分です。'; html(msg, lines(s1, s2)); mk.forEach(e => e.classList.toggle('on', c > 0 && +e.dataset.c === c)); text(sum, `${n}cm`); S.n = n; S.dirty = true; return `${c ? c + 'サイズ。' : '送れない大きさ。'}${s1}${s2}`; };
  // つまみを動かしている間は、帯は箱にはりついたまま伸び縮みし、止まると順にはがれて並ぶ
  const peel = (d = 0) => [0, 1, 2].forEach(i => S.go('p' + i, 900, (k) => { P[i] = k; }, { delay:d + i * 260, ease:ease.inOutSine }));
  const upd = () => { S.say(read()); [0, 1, 2].forEach(i => S.stop('p' + i)); const a = [...P]; S.go('back', 220, (k) => { for (let i = 0; i < 3; i++) P[i] = a[i] * (1 - k); }, { ease:ease.outCubic, done:() => peel(260) }); S.set(); };
  q.forEach(e => e.addEventListener('input', upd)); S.sim = (dt) => { let on = false; for (let i = 0; i < 3; i++) if (v[i] !== tg[i]){ v[i] = damp(v[i], tg[i], 14, dt); if (abs(v[i] - tg[i]) < .002) v[i] = tg[i]; on = true; } return on; };
  S.draw = () => { lay(); R.look(); const put = (e, x, z, y = .1, dy = 0) => { let [a, b] = R.at(X0 + x / 10, y, z); a = clamp(a, e === sum ? 34 : 6, S.w - (e === sum ? 34 : 14)); e.style.transform = `translate(${a.toFixed(1)}px, ${(b + dy).toFixed(1)}px) translate(-50%, 0)`; }; const on = pclass(S.n); mk.forEach(e => { put(e, +e.dataset.c, RZ + .8); if (nar) e.style.opacity = +e.dataset.c === (on === 160 ? 170 : 160) ? 0 : 1; });   /* スマホでは160と170が重なるので、選ばれていないほうを隠す */ sum.style.opacity = clamp(P[2] * 1.5 - .5); put(sum, min(S.n, 174), RZ - .3, .1, -30); };
  S.reset = () => { q[0].value = 45; q[1].value = 32; q[2].value = 26; [0, 1, 2].forEach(i => S.stop('p' + i)); S.stop('back'); read(); tg.forEach((x, i) => { v[i] = x; }); P.fill(1); }; S.reset();
  S.auto = [[.6, () => { S.go('back', 500, (k) => P.fill(1 - k), { done:() => peel(350) }); }], [4.6, S.slide(q[2], 22, 1300)], [10, S.slide(q[0], 78, 1600)], [15.4, S.slide(q[0], 45, 1300)], [17.4, S.slide(q[2], 26, 700)]]; S.period = 22;
}); }
IT.parcel = { name:'3辺がはがれて並ぶ箱', en:'Unpeeled Parcel', wide:true, h:510, init:parcel, tags:['長さくらべ', 'めくれる帯', '同じ縮尺'],
  desc:'段ボール箱の横・奥行き・高さにはった3色の帯が、つまみを止めると順にはがれ、ものさしの上へ1本に並ぶ。帯の長さは箱の辺と同じなので、並んだ先がそのまま3辺の合計になる。荷物の区分と、あと何cm小さければ1つ下の区分になるかが、箱をしばる前に分かる。',
  recipe:[['長さの決まり', '立体の1が10cm。箱・帯・ものさしで同じ'], ['区分', '3辺の合計が60・80・100・120・140・160・170cm以下（日本郵便のゆうパックの例）'], ['境目', 'ちょうど100cmは100サイズに入る'], ['色の帯', '幅6cm。はがした後も、箱の辺には幅2.4cmの色を、となり合う2つの面に回して残す'], ['はがれる順', '横→奥行き→高さ。0.26秒ずつずらし、1本に0.9秒'], ['めくれ方', '帯を40に分け、先のほうから先に動かして、山なりに運ぶ'], ['動かしている間', '帯は0.22秒で箱へもどり、箱と一緒にのびる'], ['光', '左の手前から、かたい白い光を1つ']],
  reduce:'帯がめくれる途中を見せず、ものさしに並んだ形をすぐに出します。',
  prompt:'荷物の箱の大きさから、送る時の区分をしらべる画面を作ってください。背景は群青の紙、主役は段ボール箱です。光は左の手前からかたい白い光を1つ当て、右の奥へくっきりした影を落とします。カメラは画角24度で、少し上から見ます。\n箱の横・奥行き・高さの辺に、黄・白・朱色の太い帯（幅6cm）をはります。はがした後も、どの辺がどの色か分かるように、箱の辺には幅2.4cmの色を、となり合う2つの面に回して残します。画面の下には、0〜170cmの紺色のものさしを置き、1cmごとの目もりと、60・80・100・120・140・160・170の太い線を入れてください。箱・帯・ものさしは、必ず同じ縮尺にします。\n操作は「横」「奥行き」「高さ」の3つのつまみ（1cmきざみ）です。動かしている間は帯が箱にはりつき、一緒にのび縮みします。止めて約0.5秒たつと、横・奥行き・高さの順に0.26秒ずつずらして、1本0.9秒で先からめくれ、ものさしの0からすき間なく並びます。\n文字では、区分の数字、3辺の合計、「あと何cm小さいと1つ下の区分になるか」を出してください。区分は合計が○cm以下で決め、ちょうどの長さもその区分に入れます。170cmをこえたら「送れない大きさ」と、あと何cm小さくするかを出します。\n文字は立体にはらず、普通の文字を重ねます。スマホでは箱とものさしを上、つまみを下に置き、ものさしの両はしまで入れてください。キーボードで動かせるようにし、結果は読み上げにも入れます。動きを減らす設定では、並び終わった形だけを見せます。',
  code:`// 3辺の合計から区分を出す。ちょうどの長さも、その区分に入る
const SIZES = [60, 80, 100, 120, 140, 160, 170];

function parcelSize(w, d, h){
  const total = w + d + h;
  const i = SIZES.findIndex(s => total <= s);
  return { total,
    size: i < 0 ? null : SIZES[i],                    // null＝送れない大きさ
    toSmaller: i < 0 ? total - 170 : i > 0 ? total - SIZES[i - 1] : 0 };
}

// 帯の中の点（s は 0〜1）を、箱の辺からものさしの上へ運ぶ。p は全体の進み 0〜1
function bandPoint(s, p, onBox, onRuler){
  const t = Math.min(1, Math.max(0, p * 1.7 - (1 - s) * 0.7));   // 先のほうが早い
  const k = t * t * (3 - 2 * t);
  const at = onBox(s).lerp(onRuler(s), k);
  at.y += Math.sin(Math.PI * k) * 1.1;                           // 山なりに運ぶ
  return at;
}` };
NOTE.parcel = { source:[['日本郵便：ゆうパックの重さと大きさ', 'https://www.post.japanpost.jp/service/send/domestic/delivery/yu-pack/weight/']], checked:CK, verify:'区分の数字は、日本郵便のゆうパック（60〜170サイズ、重さ25kg以下）に合わせました。ほかの会社では区分も上限も違います。重さが25kgをこえると別のあつかいになるので、本物では重さの欄も足してください。箱のふくらみや角の出っぱりも長さに入るので、実際に測った長さを入れます。' };
/* ================= 人数で切ると、1切れが皿にのるケーキ =================
   号数（直径）と人数から、くさび形を1つ作り、人数分ならべる。1＝10cm。皿の1切れは、同じ形をそのまま運ぶ */
const CKS = [[4, 12, 2, 4], [5, 15, 4, 6], [6, 18, 6, 8]];   // 号、直径cm、目安の人数（いくつから・いくつまで）
const CAKE = `<div class="side"><p class="ttl">ケーキの大きさをえらぶ</p><p class="num"></p><p class="msg"></p>${radios('go', '大きさ', CKS.map(([g, d]) => [String(g), `${g}号<small>${d}cm</small>`]), '5')}${slider('n', '食べる人', 2, 10, 1, 6)}<button type="button" class="go">切って、皿へ運ぶ</button></div><svg class="ov" aria-hidden="true"><path/><path/></svg><b class="tag"></b>`;
function cake(el){ return app(el, 'cake', '人数とケーキの大きさから、1切れの大きさをたしかめる画面', '大きさと人数で、1切れが変わります。', CAKE, (S) => {
  const { T } = S, gs = $$(S.box, '[data-k=go] input'), q = $(S.box, 'input[data-k=n]'), out = q.previousElementSibling, num = $(S.box, '.num'), msg = $(S.box, '.msg'), tag = $(S.box, '.tag'), cy = $(S.box, '.go'), ov = $$(S.box, '.ov path');
  const env = room(S, '#fbf9f0', '#cdc7ae', [[-5, 5, -5, 5, 6, '#fffdf2', 5, .4], [6, 5, 5, 7, 7, '#ffffff', 1.9, .8], [0, 9, 2, 8, 8, '#ffffff', 1.2, .8]]);
  const R = cine(S, { bg:'#a3b27f', fov:25, pos:[.9, 3.7, 7.1], tgt:[.1, .53, .1], shift:[-.155, .015], nar:{ fov:28 * max(1, 1.22 / S.v.asp), pos:[.8, 4.6, 6.4], tgt:[.12, .45, .1], shift:[0, 0], vig:.05 }, env, envK:.62, key:{ at:[-6.8, 5.4, -1.5], color:'#fff0cf', k:4.4, soft:.03, box:3.4, bias:.0009, nb:.012 }, ao:[.16, 1], exp:1.12, vig:.12, near:1, far:40, ap:1.5, maxB:7 });
  // 布と、窓のさんの影（影だけを落とす、見えない棒）
  { const g = new T.PlaneGeometry(40, 40); g.rotateX(-PI / 2); R.add(g, skin(S, { color:'#a3b27f', roughness:.95 }, { color:'vec2 p = vW.xz * 46.; float w = sin(p.x * 3.14) * sin(p.y * 3.14); diffuseColor.rgb *= .95 + .06 * w + .05 * n2(p * .3);' }), null, false); const gh = new T.MeshBasicMaterial({ colorWrite:false, depthWrite:false }), bar = (w, h, x, y) => { const m = R.add(new T.BoxGeometry(w, h, .06), gh, G); m.position.set(x, y, 0); m.receiveShadow = false; }, G = R.group(); G.position.set(-4.1, 3.25, -.9); G.lookAt(0, 0, 0); for (const x of [-1.85, -.1, 1.85]) bar(.13, 5, x, 0); for (const y of [-1.5, .55, 2]) bar(5, .11, 0, y); }
  const por = skin(S, { color:'#fdfcf7', roughness:.18, clearcoat:.6, clearcoatRoughness:.2 });
  const CX = -.62, CZ = -.62, SH = .62, PX = 1.12, PZ = .98;   // ケーキの台と皿の位置
  { const s = R.add(lathe(T, [[0, 0], [.5, 0, .03], [.52, .03, .02], [.2, .1, .1], [.1, .3, .15], [.14, .5, .1], [.3, .56, .05], [1.12, .575, .04], [1.16, .63, .02], [1.12, .625, .02], [1.06, SH, .02], [0, SH]], 96), por); s.position.set(CX, 0, CZ); const p = R.add(lathe(T, [[0, 0], [.48, 0, .02], [.5, .03, .02], [.62, .05, .04], [.86, .115, .02], [.86, .135, .01], [.62, .075, .05], [.54, .05, .03], [0, .05]], 96), por); p.position.set(PX, 0, PZ); }
  // フォーク（長さ15cm）
  { const f = shape(T, [[-.022, -.62], [.022, -.62], [.028, -.5], [.018, .1], [.03, .24], [.07, .33], [.075, .62], [.052, .62], [.048, .42], [.03, .42], [.028, .62], [.008, .62], [.006, .42], [-.006, .42], [-.008, .62], [-.028, .62], [-.03, .42], [-.048, .42], [-.052, .62], [-.075, .62], [-.07, .33], [-.03, .24], [-.018, .1], [-.028, -.5]]), m = R.add(plate(T, f, .02, .006), skin(S, { color:'#e9e4d6', roughness:.16, metalness:1 })); m.rotation.set(-PI / 2, 0, -.12); m.position.set(PX + 1.06, .012, PZ + .1); }
  // ケーキの断面：下からスポンジ・クリームといちご・スポンジ・クリーム
  const HC = .68, creamM = skin(S, { color:'#fffaf0', roughness:.5 }, { normal:'normal = bumpN(normal, sin(vO.y * 95.) * .0012 + n3(vO * 26.) * .004);' });
  const cut = skin(S, { color:'#ffffff', roughness:.85, side:T.DoubleSide }, { color:`float r = length(vO.xz), y = vO.y + (n2(vec2(r * 9., 3.)) - .5) * .018, a = sign(vO.x) * 3.7; float R0 = vU.x; vec3 cr = vec3(1., .95, .86), sp = vec3(.98, .72, .33); float pr = n2(vec2(r, vO.y) * 95. + a), p2 = n2(vec2(r, vO.y) * 38. + a); sp *= .9 + .1 * smoothstep(.1, .5, pr) + .08 * p2; float s1 = step(.0, y) * step(y, .25), s2 = step(.37, y) * step(y, .61); vec3 c = mix(cr, sp, max(s1, s2)); sp = c; float e = min(abs(y - .25), min(abs(y - .37), abs(y - .61))); c *= 1. - .1 * smoothstep(.012, 0., e);
    float k = floor(r / .17 + a), f = (fract(r / .17 + a) - .5) * .17; float w = .052 + .012 * h2(vec2(k, 2.)); float d = length(vec2(f / 1.25, y - .31)) - w * .9; vec3 be = mix(vec3(.86, .05, .03), vec3(1., .5, .38), smoothstep(-.02, -.05, d)); c = mix(c, be, smoothstep(.004, -.004, d) * step(.06, r)); c = mix(c, cr, step(R0 - .035, r)); diffuseColor.rgb = c;`, normal:'normal = bumpN(normal, n2(vec2(length(vO.xz), vO.y) * 95.) * .006);' });
  const berryM = skin(S, { color:'#d41a12', roughness:.32, clearcoat:.5, clearcoatRoughness:.25 }, { color:'float a = atan(vO.z, vO.x) / 6.2832 * 13., v = vO.y * 46.; vec2 g = vec2(a + floor(v) * .5, v); vec2 f = fract(g) - .5; float s = smoothstep(.2, .12, length(f * vec2(1.7, .9))); diffuseColor.rgb = mix(diffuseColor.rgb * (.85 + .3 * n3(vO * 40.)), vec3(.95, .62, .18), s * .85); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .75, .55), smoothstep(.02, -.03, vO.y) * .5);' });
  const berry = lathe(T, [[0, -.02], [.09, -.01, .03], [.118, .05, .06], [.09, .16, .08], [.03, .235, .03], [0, .24]], 40), rose = loft(T, 46, 22, (u, v, o) => { const t = v * TAU, k = pow(1 - u, .62), r = .135 * k * (1 + .13 * cos(9 * t + u * 9)) + .001; o[0] = cos(t) * r; o[2] = -sin(t) * r; o[1] = u * .12; });
  // くさび形：外の皮（クリーム）と、切り口2枚
  const wedge = (rad, a) => { const r = .06, P = [[rad, 0], [rad, HC, r], [.0005, HC]], skinG = lathe(T, P, max(6, ceil(a / .06)), -a / 2, a / 2), s = new T.Shape(); s.moveTo(0, 0); s.lineTo(rad, 0); s.lineTo(rad, HC - r); s.absarc(rad - r, HC - r, r, 0, PI / 2); s.lineTo(0, HC); s.closePath(); const faces = [-1, 1].map(k => { const g = new T.ShapeGeometry(s, 8); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, rad, 0); g.rotateY(k * a / 2 - PI / 2); return [g]; }); return [skinG, merge(T, faces)]; };
  // 皿の1切れ（one）・残りの切れ（rest）・人数が変わる途中だけ出る、細い切れ（part）
  const M = 10, rest = [creamM, cut].map(m => R.many(new T.BufferGeometry(), m, M)), restB = R.many(berry, berryM, M), restR = R.many(rose, creamM, M), solo = () => { const g = R.group(); return { g, m:[creamM, cut].map(m => R.add(new T.BufferGeometry(), m, g)), b:R.add(berry, berryM, g), r:R.add(rose, creamM, g) }; }, I1 = solo(), I2 = solo(), one = I1.g, part = I2.g, serv = R.group(one);
  // 銀のへら：先が細く手もとが広い刃で、1切れを下からささえる。刃はふちから4cmほど出る。＋z が手もと
  { const f = shape(T, [[-.03, -.6], [.03, -.6], [.24, .04], [.25, .3], [.2, .4], [.05, .45], [.045, .6], [-.045, .6], [-.05, .45], [-.2, .4], [-.25, .3], [-.24, .04]]), steel = skin(S, { color:'#f4f6f6', roughness:.24, metalness:.85, emissive:'#5e6664', emissiveIntensity:.35 }), m = R.add(plate(T, f, .018, .005), steel, serv); m.rotation.x = PI / 2; R.add(tube(T, [[0, -.01, .55], [0, .03, .66], [0, .12, .8], [0, .17, .98]], .04, 24, 12), steel, serv); const grip = skin(S, { color:'#24361f', roughness:.45 }); R.add(tube(T, [[0, .165, .95], [0, .225, 1.2], [0, .285, 1.45]], .062, 16, 14), grip, serv); for (const [y, z] of [[.165, .95], [.285, 1.45]]) R.add(new T.SphereGeometry(.0625, 16, 12), grip, serv).position.set(0, y, z); }
  const st = { u:1, wn:6, wg:1, nn:6, rad:.75 }, mt = new T.Matrix4(), RAD = () => CKS[st.wg][1] / 20;
  const dress = (I, rad, a, k) => { wedge(rad, a).forEach((g, i) => { const o = I.m[i].geometry; I.m[i].geometry = g; o.dispose(); }); I.b.position.set(0, HC + .07 * k, st.br); I.b.rotation.set(.25, .4, 0); I.b.scale.setScalar(k); I.r.position.set(0, HC - .01, st.br); I.r.scale.setScalar(k); };
  // nn は、いまの切れの数（人数が変わる途中は 6.4 のような半端な数）。はしたの角度は、part が細い切れとして受け持つ
  const build = () => { const { nn, rad } = st, a = TAU / nn, n = floor(nn + 1e-6), p = TAU - n * a, gap = .042; st.a = a; st.br = min(rad * .7, rad - .16); dress(I1, rad, a, 1); rest.forEach((m, i) => { const o = m.geometry; m.geometry = I1.m[i].geometry.clone(); o.dispose(); m.count = n - 1; }); restB.count = restR.count = n - 1;
    const at = (f) => [CX + sin(f) * gap, CZ + cos(f) * gap]; for (let i = 1; i < n; i++){ const f = i * a, [x, z] = at(f); mt.copy(mtx(T, x, SH, z, 0, f, 0)); rest.forEach(m => m.setMatrixAt(i - 1, mt)); restB.setMatrixAt(i - 1, mtx(T, x + sin(f) * st.br, SH + HC + .07, z + cos(f) * st.br, .25, f + .4 + i * 1.7, 0)); restR.setMatrixAt(i - 1, mtx(T, x + sin(f) * st.br, SH + HC - .01, z + cos(f) * st.br, 0, f, 0)); } [...rest, restB, restR].forEach(m => { m.instanceMatrix.needsUpdate = true; });
    part.visible = p > .02; if (part.visible){ const f = (n - .5) * a + p / 2, [x, z] = at(f); dress(I2, rad, p, clamp(p / a)); part.position.set(x, SH, z); part.rotation.y = f; } };
  // 皿の1切れ：へらが下に入る → 持ち上げて手前へ引き出す → 皿の真上へ → まっすぐおろす → へらを抜く
  const place = () => { const { u, rad } = st, p1 = sm(.12, .42, u), p2 = sm(.34, .74, u), e = rad * .5, lift = SH + .5 * sm(.1, .36, u), ry = 1.02 * p2; one.position.set(CX + (PX - CX) * p2 - sin(ry) * e * p2, lerp(lift, .052, sm(.64, .88, u)), CZ + .042 + p1 * .75 + (PZ - CZ - .75) * p2 - cos(ry) * e * p2); one.rotation.y = ry; serv.visible = u > 0 && u < 1; serv.position.set(0, -.012, rad + 2.6 * (1 - sm(0, .13, u)) + 2.6 * sm(.88, 1, u)); };
  const read = () => { st.wg = gs.findIndex(r => r.checked); st.wn = +q.value; const n = st.wn, [g, d, lo, hi] = CKS[st.wg], w = PI * d / n, fit = CKS.filter(c => n >= c[2] && n <= c[3]).map(c => c[0] + '号'); text(out, n + '人'); q.setAttribute('aria-valuetext', n + '人'); html(num, `<small>1切れの、ふちの長さ</small>${w.toFixed(1)}<small>cm</small>`); const a = `${g}号の目安は${lo}〜${hi}人。`, b = n < lo ? `1人分は大きめ。${n}人なら${fit.join('か')}が目安です。` : n <= hi ? 'ちょうどよい人数です。' : fit.length ? `1人分は小さめ。${n}人なら${fit.join('か')}が目安です。` : `1人分は小さめ。${n}人だと、2台に分ける手もあります。`; html(msg, lines(a, b)); text(tag, `ふち ${w.toFixed(1)}cm`); S.dirty = true; return `${g}号を${n}人で切ると、1切れのふちの長さは${w.toFixed(1)}センチ。${a}${b}`; };
  const upd = () => { S.say(read()); S.set(); }; q.addEventListener('input', upd); gs.forEach(r => r.addEventListener('change', upd));
  // 人数や大きさを変えると、ケーキと皿の1切れが、数字といっしょに約0.3秒で変わる（皿は空にしない）
  S.sim = (dt) => { const n = st.nn, r = st.rad, R1 = RAD(); if (n === st.wn && r === R1) return false; st.nn = abs(n - st.wn) < .012 ? st.wn : damp(n, st.wn, 13, dt); st.rad = abs(r - R1) < .002 ? R1 : damp(r, R1, 13, dt); build(); return true; };
  // 運ぶ：皿の1切れをケーキへもどし、へらで持ち上げて、もう一度皿へ
  const carry = () => { const u = st.u; S.go('cut', 650 * u, (k) => { st.u = u * (1 - k); }, { ease:ease.inOutSine, done:() => S.go('cut', 1500, (k) => { st.u = k; }, { ease:ease.linear }) }); S.set(); }; cy.onclick = carry; once(cy); cy.hidden = S.rm;
  S.draw = () => { place(); R.look(); const o = one.position, y = .06, r = st.rad + .1, on = sm(.94, 1, st.u), pt = (t, k) => { const f = 1.02 + t; return R.at(o.x + sin(f) * k, y, o.z + cos(f) * k).slice(0, 2).map(v => v.toFixed(1)).join(' '); }, h = st.a / 2, L = []; for (let i = 0; i <= 24; i++) L.push(pt(lerp(-h, h, i / 24), r)); const d = `M${L.join('L')}M${pt(-h, r - .07)}L${pt(-h, r + .07)}M${pt(h, r - .07)}L${pt(h, r + .07)}`; ov.forEach(e => e.setAttribute('d', d)); ov[0].parentNode.style.opacity = tag.style.opacity = on;
    if (S.small){ const [c, d] = R.at(PX, .1, PZ + .88); tag.style.transform = `translate(${min(c, S.gl.clientWidth - tag.offsetWidth / 2 - 4).toFixed(1)}px, ${(d + 3).toFixed(1)}px) translate(-50%, 0)`; } else { const [a, b] = R.at(o.x + sin(1.02) * (r + .06), y, o.z + cos(1.02) * (r + .06)); tag.style.transform = `translate(${min(a, S.gl.clientWidth - tag.offsetWidth + 2).toFixed(1)}px, ${b.toFixed(1)}px) translate(-8px, 8px)`; } };
  S.reset = () => { gs[1].checked = true; q.value = 6; S.stop('cut'); read(); st.u = 1; st.nn = 6; st.rad = RAD(); build(); }; S.reset();
  S.auto = [[1.2, S.slide(q, 10, 1800)], [4.6, () => S.tap(gs[2].parentNode, () => { gs[2].checked = true; upd(); })], [6.8, S.slide(q, 7, 1300)], [9.6, () => S.tap(cy, carry)], [14.4, () => S.tap(gs[1].parentNode, () => { gs[1].checked = true; upd(); })], [16.4, S.slide(q, 6, 500)]]; S.period = 19;
}); }
IT.cake = { name:'人数で切ると皿にのるケーキ', en:'Slice for Everyone', wide:true, h:510, init:cake, tags:['切り分け', '断面が見える', '同じ縮尺'],
  desc:'人数を変えると、ケーキの切れ目が扇のように開き直し、皿の1切れも、数字といっしょに太く細く変わる。「切って、皿へ運ぶ」を押すと、銀のへらが1切れを持ち上げて皿へ置く。皿の1切れは、選んだ直径と人数で切ったそのままの大きさ。予約の前に、何号なら1人分が小さすぎないかを、数字と目で確かめられる。',
  recipe:[['大きさ', '4号12cm、5号15cm、6号18cm。高さは6.8cm'], ['1切れ', '360度を人数で割る。ふちの長さは 直径×円周率÷人数。皿の1切れにも、同じ長さの寸法線を引く'], ['目安の人数', '4号2〜4人、5号4〜6人、6号6〜8人'], ['いちご', '1切れに1つ。人数と同じ数'], ['切り直し', '約0.3秒。切れの数を 6.4 のような半端な数でも計算し、はしたの角度を細い切れにして、すべらかにつなぐ'], ['運ぶ', 'もどす0.65秒→皿へ1.5秒。へらが下に入り、持ち上げて引き出し、皿の真上からまっすぐおろして、へらを抜く'], ['へら', '銀の刃（幅5cm）が、1切れのふちから4cmほど出る'], ['断面', 'スポンジ2段と、クリームにはさんだいちごを、半径と高さから色で描く'], ['光', '左の窓から1つ。見えない棒でさんの影を落とす'], ['カメラ', '画角25度。手前と奥を少しぼかす']],
  reduce:'切り直しの途中を見せず、皿にのった形へすぐに切り替えます。「切って、皿へ運ぶ」のボタンは出しません。',
  prompt:'ホールケーキを予約する時に、大きさと人数から1切れの大きさを確かめる画面を作ってください。左に立体、右に操作を置きます。ピスタチオ色の布の上に、白い陶器のケーキ台と皿、銀のフォークを置き、いちごのショートケーキをのせます。光は左の窓からの暖かい朝の光を1つだけにし、布に窓のさんの影をやわらかく落としてください。カメラは画角25度で、少し上から見ます。奥と手前をほんの少しぼかします。\n操作は、大きさのラジオボタン（4号12cm、5号15cm、6号18cm）と、食べる人のつまみ（2〜10人）です。ケーキは人数で等分したくさび形で作り、断面にはスポンジ2段と、クリームにはさんだいちごが見えるようにします。飾りのいちごは1切れに1つです。\n値が変わったら、ケーキの切れ目と皿の1切れを、数字と同時に約0.3秒で新しい形へ変えます。切れの数を半端な数でも計算し、増える1切れは細い切れから太らせてください。皿を空にして待たせてはいけません。\n「切って、皿へ運ぶ」を押した時だけ、運ぶ場面を見せます。皿の1切れを0.65秒でケーキへもどし、1.5秒で皿へ運びます。空中をすべらせず、銀の幅広いへら（刃がふちから4cmほど出る）が下に入り、持ち上げて手前へ引き出し、皿の真上からまっすぐおろして、へらを抜きます。皿の1切れは、ケーキと必ず同じ縮尺にしてください。\n文字では、「1切れの、ふちの長さ」（直径×円周率÷人数）と、その号数の目安の人数、選んだ人数に合う別の号数を出します。皿の1切れのふちにそって、同じ長さの寸法線も引きます。\nスマホでは立体を上、操作を下に置きます。キーボードで動かせるようにし、結果は読み上げにも入れてください。動きを減らす設定では、皿にのった形へすぐに切り替え、運ぶボタンは出しません。',
  code:`// 直径と人数から、1切れの形を作る（1＝10cm）
const slice = (diameterCm, people) => ({
  angle: Math.PI * 2 / people,
  radius: diameterCm / 20,
  rimCm: Math.PI * diameterCm / people             // ふちの長さ
});

// ケーキは同じ形を回して並べる。0番は皿へ運ぶ分なので、1番から置く
function layCake(mesh, { angle }, people, gap){
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 1; i < people; i++){
    const a = i * angle;
    q.setFromAxisAngle(up, a);
    m.compose(new THREE.Vector3(Math.sin(a) * gap, 0, Math.cos(a) * gap), q, new THREE.Vector3(1, 1, 1));
    mesh.setMatrixAt(i - 1, m);
  }
  mesh.count = people - 1;
  mesh.instanceMatrix.needsUpdate = true;
}

// 目安の人数（いくつから・いくつまで）
const GUIDE = { 4: [2, 4], 5: [4, 6], 6: [6, 8] };
const fits = (people) => Object.keys(GUIDE).filter(g => people >= GUIDE[g][0] && people <= GUIDE[g][1]);` };
NOTE.cake = { source:[['デリッシュキッチン：ケーキの号数と人数の目安', 'https://delishkitchen.tv/articles/2472']], checked:CK, verify:'号数の直径と目安の人数は、上の記事の値です。店や国によって、同じ号数でも大きさや高さがちがうことがあるので、本物では店の寸法に入れ替えてください。高さ6.8cmと中の段は、見本のために決めました。' };
/* ================= 家族の水が、棚を埋めていく =================
   人数×日数×3L を、2Lのボトルの本数に直して、棚へ1本ずつ置く。棚は「横＝日、たて＝人数」。1日分を縦の1列にまとめるので、残った列の数が残りの日数になる。1＝10cm */
const WATER = `<div class="side"><p class="ttl">水のそなえを、棚で見る</p><p class="num"></p><p class="msg"></p>${slider('p', '人数', 1, 6, 1, 4)}${slider('d', 'そなえる日数', 3, 7, 1, 7)}${slider('u', '使った日数', 0, 7, 1, 0)}</div><div class="days" aria-hidden="true">${'<b></b>'.repeat(7)}</div><b class="half" aria-hidden="true">半分（1L）</b><b class="ht" aria-hidden="true">棚の高さ120cm</b>`;
// 1人1日3L。ボトルは2Lなので、足りない分は切り上げる
const wNeed = (p, d) => { const L = p * d * 3; return { L, n:ceil(L / 2) }; };
// k日目（0から）の列に置く本数。人数が奇数の時は、1本を次の日と半分ずつ使う
const wDay = (p, k) => wNeed(p, k + 1).n - wNeed(p, k).n;
function water(el){ return app(el, 'water', '家族の水のそなえが、棚をどれだけ使うかをたしかめる画面', '棚の縦1列が、1日分です。', WATER, (S) => {
  const { T } = S, qp = $(S.box, 'input[data-k=p]'), qd = $(S.box, 'input[data-k=d]'), qu = $(S.box, 'input[data-k=u]'), num = $(S.box, '.num'), msg = $(S.box, '.msg');
  const days = $$(S.box, '.days b'), half = $(S.box, '.half'), ht = $(S.box, '.ht');
  const NX = 7, NZ = 3, NY = 3, PX = 1.36, PZ = 1.06, SY = 4, W = NX * PX + .2, D = NZ * PZ + .3;   // 横に7日分、奥へ3本、3段。1日分の列に9本まで（6人分）
  const env = room(S, '#fff3df', '#8a6b52', [[0, 4, -8, 11, 9, '#fff6e2', 4.2, .5], [-8, 5, 4, 5, 8, '#ffffff', 1.6, .8], [8, 3, 5, 4, 8, '#ffe2c4', 1.1, .8]]);
  const R = cine(S, { bg:'#e2a27e', fov:24.5, pos:[-9.5, 9.5, 34], tgt:[1.7, 5.3, 0], shift:[.165, 0], nar:{ fov:26, pos:[-9, 9.5, 34], tgt:[.5, 5.2, 0], shift:[0, 0], vig:.05 }, env, envK:.6, key:{ at:[-9, 17, 15], color:'#ffeccb', k:3.3, soft:.02, box:11.5, bias:.0007, nb:.03 }, ao:[.5, 1], exp:1.03, vig:.16, near:10, far:90 });
  { const wall = R.add(new T.PlaneGeometry(120, 80), skin(S, { color:'#d98d68', roughness:.95 }, { color:'diffuseColor.rgb *= .95 + .07 * fb2(vW.xy * 1.3) + .03 * n2(vW.xy * 22.);' }), null, false); wall.position.set(0, 0, -D / 2 - .2); const g = new T.PlaneGeometry(120, 40); g.rotateX(-PI / 2); R.add(g, skin(S, { color:'#c98a5e', roughness:.8 }, { color:'diffuseColor.rgb *= .86 + .2 * n2(vec2(vW.x * .8, vW.z * 9.)); diffuseColor.rgb *= mix(.6, 1., smoothstep(.0, .05, abs(fract(vW.z / 2.4) - .5)));' }), null, false).position.set(0, -.35, 18); }
  // 棚：白木の板3枚と、鉄の細い脚
  const pine = skin(S, { color:'#f0dcb8', roughness:.6 }, { color:'float g = fb2(vec2(vO.x * .7, vO.z * 6. + vO.y * 9.)); diffuseColor.rgb *= .84 + .3 * g;' }), iron = skin(S, { color:'#26322f', roughness:.5, metalness:.4 });
  for (let k = 0; k <= NY; k++){ const b = R.add(rbox(S, W + .5, .22, D + .1, .05), pine); b.position.set(0, k * SY - .11, 0); } for (const x of [-1, 1]) for (const z of [-1, 1]){ const m = R.add(new T.CylinderGeometry(.09, .09, NY * SY + .45, 14), iron); m.position.set(x * (W / 2 + .12), NY * SY / 2 - .125, z * (D / 2 - .1)); }
  // ボトル：2Lの角ばった形（断面は角の丸い四角）。水は中の色、キャップは白
  const sq = (t, r, k) => { const c = cos(t), s = sin(t), e = 2 / k; return [Math.sign(c) * pow(abs(c), e) * r, Math.sign(s) * pow(abs(s), e) * r]; };
  const F1 = 2.42, F5 = 1.22, prof = [[0, .3, 4], [.02, .4, 5], [.1, .445, 6], [.5, .45, 6], [.56, .43, 6], [.62, .45, 6], [1.0, .45, 6], [1.06, .43, 6], [1.12, .45, 6], [1.55, .45, 6], [1.62, .425, 5.5], [1.7, .45, 5.5], [2.15, .445, 5], [2.4, .38, 3.4], [2.62, .24, 2.4], [2.76, .15, 2], [2.92, .14, 2]], bottle = loft(T, 16, 28, (u, v, o) => { const f = u * (prof.length - 1), i = min(prof.length - 2, floor(f)), t = f - i, a = prof[i], b = prof[i + 1], [x, z] = sq(v * TAU, lerp(a[1], b[1], t), lerp(a[2], b[2], t)); o[0] = x; o[1] = lerp(a[0], b[0], t); o[2] = -z; });
  const cap = lathe(T, [[0, 2.86], [.165, 2.86, .01], [.165, 3.06, .02], [0, 3.06]], 14), N = NX * NZ * NY, bm = skin(S, { color:'#9fd4d8', roughness:.1, clearcoat:1, clearcoatRoughness:.08 }, { vpars:'attribute float lv; varying float vL;', vpos:'vL = lv;', pars:'varying float vL;', color:`float y = vO.y; vec3 V = normalize(cameraPosition - vW), nn = normalize(vON); float fc = abs(dot(V, normalize(vec3(nn.x, nn.y * .3, nn.z)))), rim = pow(1. - fc, 1.3); vec3 wa = mix(vec3(.13, .5, .55), vec3(.01, .13, .2), rim); wa = mix(wa, vec3(.62, .9, .88), smoothstep(.06, 0., abs(vO.x - .2 + .02 * sin(y * 7.))) * .55); wa *= .72 + .5 * n2(vec2(vO.x * 9. + 2., y * 3.)); wa = mix(wa, vec3(.02, .2, .26), smoothstep(.09, .0, y)); float air = smoothstep(vL, vL + .02, y); vec3 c = mix(wa, mix(vec3(.5, .66, .64) * (.35 + .75 * fc), vec3(.93, .86, .76) * (.5 + .6 * fc), step(vL, 2.3)), air); c = mix(c, vec3(.75, .97, .95), (1. - smoothstep(.0, .035, abs(y - vL))) * step(vL, 2.3)); float lb = step(1.72, y) * step(y, 2.12); c = mix(c, vec3(.96, .95, .9), lb); c = mix(c, vec3(.06, .33, .42), lb * step(1.79, y) * step(y, 1.88)); diffuseColor.rgb = c;`, rough:'if (vO.y > 1.72 && vO.y < 2.12) roughnessFactor = .6;', glow:'if (vO.y < vL && (vO.y < 1.72 || vO.y > 2.12)) totalEmissiveRadiance += vec3(.01, .09, .1) * smoothstep(.2, .9, abs(normalize(vON).z));' });
  const bot = R.many(bottle, bm, N), caps = R.many(cap, skin(S, { color:'#fbfaf5', roughness:.45 }), N);
  const lvA = new T.InstancedBufferAttribute(new Float32Array(N).fill(F1), 1); bottle.setAttribute('lv', lvA);
  // 大きさの目安に、ふつうの高さのいす（座る所43cm・背82cm）を横に置く
  if (!R.nar){ const g = R.group(), m = skin(S, { color:'#7c4a2c', roughness:.55 }, { color:'diffuseColor.rgb *= .82 + .3 * n2(vec2(vO.x * 3. + vO.z * 3., vO.y * 14.));' }); g.position.set(W / 2 + 4.3, -.35, 1); g.rotation.y = -.42; R.add(merge(T, [[rbox(S, 4.2, .35, 4, .1), mtx(T, 0, 4.12, 0)], ...[-1, 1].flatMap(x => [[new T.CylinderGeometry(.17, .13, 4.1, 14), mtx(T, x * 1.8, 2.05, 1.7)], [new T.CylinderGeometry(.17, .13, 8.2, 14), mtx(T, x * 1.8, 4.1, -1.7)]]), ...[5.7, 7.4].map(y => [rbox(S, 3.8, .75, .22, .08), mtx(T, 0, y, -1.7)])]), m, g); }
  const st = { on:new Uint8Array(N), a:new Float32Array(N), w:new Float32Array(N), z:new Float32Array(N), zt:new Float32Array(N), l:new Float32Array(N).fill(1), lt:new Float32Array(N).fill(1), hs:-1, t:9 }, mt = new T.Matrix4(), q0 = new T.Quaternion(), p0 = new T.Vector3(), s1 = new T.Vector3(1, 1, 1), eu = new T.Euler();
  // i＝日×9＋その日の何本目。1つの段は手前にそろえ、奥から先に入れる
  const X = (k) => (k - (NX - 1) / 2) * PX, Z = (r) => (r - 1) * PZ;
  const read = () => { const p = +qp.value, d = +qd.value; if (+qu.max !== d){ if (+qu.value > d) qu.value = d; qu.max = d; } const u = +qu.value, { L, n } = wNeed(p, d), rest = n * 2 - p * u * 3, left = ceil(rest / 2); text(qp.previousElementSibling, p + '人'); text(qd.previousElementSibling, d + '日分'); text(qu.previousElementSibling, u + '日'); st.hs = -1; st.left = 0;
    for (let k = 0; k < NX; k++){ const m = k < d ? wDay(p, k) : 0, sh = 3 * floor((m - 1) / 3), open = k === u - 1 && p * u % 2 === 1; for (let j = 0; j < 9; j++){ const i = k * 9 + j, c = min(3, m - 3 * floor(j / 3)), half = open && j === sh; st.on[i] = (k >= u && j < m) || half ? 1 : 0; st.left += st.on[i]; if (j < m){ st.zt[i] = Z(3 - c + j % 3); st.lt[i] = half ? 0 : 1; } if (half) st.hs = i; } days[k].hidden = k >= d; days[k].dataset.s = k < u ? 'used' : ''; }
    html(num, u ? `<small>残り</small>${left}<small>本</small>` : `<small>2Lを</small>${n}<small>本</small>`); const a = !u ? `1人1日3Lで、合計${L}L。` : u < d ? `水は${rest}L。あと${d - u}日分です。` : `${d}日分を使いました。${rest ? `残りは${rest}Lだけです。` : ''}`, how = !u ? `6本入りで${ceil(n / 6)}箱、重さは約${n * 2}kg。` : u < d ? (rest % 2 ? '1本は、半分使った物です。' : '') : '次の分を買い足します。'; html(msg, u ? lines(a, how) : lines(a, how, '棚の耐荷重も確かめます。')); S.dirty = true; return `${p}人の${d}日分は${n}本。${u ? `${u}日使って、残り${left}本。` : ''}${a}${how}`; };
  // 出入りの順番：入れる時は1日目の奥から、使う時は1日目の手前から。とちゅうの物は待たせない
  const upd = () => { S.say(read()); st.t = 0; let c = 0; for (let i = 0; i < N; i++) if (st.on[i] !== st.a[i]) c++; const gap = min(.03, 1.2 / max(1, c)); c = 0; for (let k = 0; k < NX; k++) for (let j = 0; j < 9; j++){ const i = k * 9 + j, h = k * 9 + 8 - j; for (const e of [st.on[i] ? i : -1, st.on[h] ? -1 : h]) if (e >= 0 && st.on[e] !== st.a[e]){ st.w[e] = st.a[e] > 0 && st.a[e] < 1 ? 0 : c * gap; c++; } } S.set(); };
  [qp, qd, qu].forEach(e => e.addEventListener('input', () => { if (e !== qu) qu.value = 0; upd(); }));   // 人数や日数を変えたら、使う前にもどす
  // 1本に0.42秒。30ミリ秒ずつずらして、前から差し入れる。半分使う1本は、水面だけが下がる
  S.sim = (dt) => { let on = false; st.t += dt; for (let i = 0; i < N; i++){ if (st.a[i] <= 0){ st.z[i] = st.zt[i]; st.l[i] = st.on[i] ? st.lt[i] : 1; } else { for (const [v, t] of [['z', 'zt'], ['l', 'lt']]) if (st[v][i] !== st[t][i] && st.on[i]){ on = true; const x = damp(st[v][i], st[t][i], v === 'z' ? 9 : 5, dt); st[v][i] = abs(x - st[t][i]) < .004 ? st[t][i] : x; } } if (st.a[i] === st.on[i]) continue; on = true; if (st.t < st.w[i]) continue; st.a[i] = st.on[i] ? min(1, st.a[i] + dt / .42) : max(0, st.a[i] - dt / .34); } return on; };
  const put = (e, a, b, c, dx = 0, dy = 0) => { const [x, y] = R.at(a, b, c); e.style.transform = `translate(${(x + dx).toFixed(1)}px, ${(y + dy).toFixed(1)}px) translate(-50%, -50%)`; };
  S.draw = () => { let n = 0; for (let i = 0; i < N; i++){ const a = st.a[i]; if (a <= 0) continue; const e = st.on[i] ? 1 - pow(1 - a, 3) : a * a * (3 - 2 * a), o = 1 - e; p0.set(X(floor(i / 9)), floor(i % 9 / 3) * SY + .35 * sin(PI * min(1, o * 1.2)) + 1.5 * sm(.55, 1, o), st.z[i] + o * 5.2); q0.setFromEuler(eu.set(-.22 * sin(PI * o), 0, 0)); mt.compose(p0, q0, s1.setScalar(min(1, a * 5))); bot.setMatrixAt(n, mt); lvA.setX(n, lerp(F5, F1, st.l[i])); caps.setMatrixAt(n++, mt); } for (const m of [bot, caps]){ m.count = n; m.instanceMatrix.needsUpdate = true; } lvA.needsUpdate = true;
    R.look(); days.forEach((e, k) => { put(e, X(k), -.22, D / 2 + .1, S.small && !k ? -5 : 0, S.small ? 13 : 17); text(e, S.w < 700 && k ? k + 1 : k + 1 + '日目'); }); S.small ? put(ht, 0, NY * SY, D / 2, 0, -11) : put(ht, W / 2 + .3, NY * SY, D / 2, 60, 2); const h = st.hs; half.style.opacity = h >= 0 && st.l[h] < .05 ? 1 : 0; if (h >= 0) put(half, X(floor(h / 9)), floor(h % 9 / 3) * SY + 3.05, st.zt[h], 0, -11); };
  S.reset = () => { qp.value = 4; qd.value = 7; qu.max = 7; qu.value = 0; read(); st.a.set(st.on); st.z.set(st.zt); st.l.fill(1); st.t = 9; }; S.reset();
  S.auto = [[1, S.slide(qu, 4, 3000)], [6.4, S.slide(qp, 3, 700)], [9.4, S.slide(qu, 3, 2600)], [15, S.slide(qp, 6, 1500)], [19.4, S.slide(qp, 4, 800)]]; S.period = 23;
}); }
IT.water = { name:'家族の水が埋めていく棚', en:'Water on the Shelf', wide:true, h:510, init:water, tags:['置き場所', '1本ずつ置く', '同じ縮尺'],
  desc:'家族の人数と日数を決めると、必要な水が2Lボトルになって、棚へ1本ずつ入る。棚の縦1列が1日分なので、残った列を数えれば、あと何日もつかが分かる。1日ずつ使うと列が空き、半分だけ使った1本は水面が下がって残る。',
  recipe:[['水の量', '1人1日3L。人数×日数×3L'], ['本数', '2Lで割って、はんぱは切り上げ。27Lなら14本'], ['残り', '買った本数×2Lから、使った分を引く'], ['棚', '縦1列が1日分。1段に奥へ3本、3段で9本（6人分）まで。横に7日分'], ['半分の1本', '人数が奇数なら、1本を次の日と半分ずつ。水面を半分の高さにする'], ['大きさの目安', '棚の高さは120cm、ボトルは31cm。横のいすは座る所が43cm'], ['置く順', '1日目の列から、下の段の奥を先に。取る時は上の段の手前から'], ['入る動き', '1本0.42秒、30ミリ秒ずつずらす'], ['ボトルの色', '見る角度で、ふちを濃く、中を明るく。すける計算はしない'], ['光', '左手前から1つ。壁に棚の影を落とす']],
  reduce:'ボトルが出入りする途中を見せず、置き終わった棚をすぐに出します。',
  prompt:'災害にそなえる水の量を、棚の絵で確かめる画面を作ってください。左に操作、右に立体の棚を置きます。壁はれんが色のしっくい、棚は白木の板と黒い細い鉄の脚、ボトルは青緑の水が入った2Lの角形です。光は左手前から暖かい色を1つ当て、壁に棚の影をななめに落とします。カメラは画角24.5度で、少し左の上から見て、棚の全体を必ず入れます。大きさの目安に、ふつうのいすを横に置き、棚の高さ120cmも書きます。\n操作は「人数」（1〜6人）、「そなえる日数」（3〜7日）、「使った日数」（0〜そなえる日数）の3つのつまみです。水は1人1日3Lとし、2Lで割って、はんぱは切り上げて本数を出してください。残りの量は、買った本数×2Lから、使った分を引いて計算します。人数や日数を変えたら、使った日数は0へもどします。\n棚の縦1列を1日分にし、列の下に「1日目」〜「7日目」と書きます。1列は、1段に奥へ3本、3段で9本までです。人数が奇数の時は、1本を次の日と半分ずつ使うので、その日が終わったら、その1本だけを棚に残して水面を半分まで下げ、「半分（1L）」と札を付けます。\n増えたボトルは、手前の少し上から棚へ1本0.42秒、30ミリ秒ずつずらして入れます（全部で1.2秒をこえる時は間をつめる）。ボトルと棚は同じ縮尺にしてください。\n文字では、本数、合計のL、6本入りの箱の数、重さ（「棚の耐荷重も確かめます。」と添える）、残りで何日過ごせるかを出します。\nスマホでは棚を上、操作を下に置きます。キーボードで動かせるようにし、結果は読み上げにも入れてください。動きを減らす設定では、置き終わった形をすぐに出します。',
  code:`// 必要な水と、使ったあとの残り。1人1日3L、ボトルは2L
function water(people, days, used = 0){
  const liters = people * days * 3;
  const bottles = Math.ceil(liters / 2);           // はんぱは切り上げ
  const rest = bottles * 2 - people * used * 3;    // 買った量から引く
  return { liters, bottles, rest, left: Math.ceil(rest / 2),
    boxes: Math.ceil(bottles / 6), kg: bottles * 2 };
}

// 棚の縦1列＝1日分。k日目（0から）の列に置く本数
const total = (k) => Math.ceil(people * k * 3 / 2);
const inColumn = (k) => total(k + 1) - total(k);   // 奇数の人数なら 5本・4本・5本…

// u日使い終えた時、半分だけ残る1本があるか
const hasHalf = (people * u * 3) % 2 === 1;        // あれば、水面を半分に下げて残す

// 30ミリ秒ずつずらして差し入れる（t は秒）
const enter = (i, t) => {
  const p = Math.min(1, Math.max(0, (t - i * 0.03) / 0.42));
  return 1 - (1 - p) ** 3;                         // 0＝棚の外、1＝置いた
};` };
NOTE.water = { source:[['農林水産省：災害時にそなえた食品ストックガイド（水）', 'https://www.maff.go.jp/j/zyukyu/foodstock/imadoki/imadoki02_10.html']], checked:CK, verify:'1人1日3Lは、飲む水と調理に使う水の目安です（上の案内では最低3日分）。手洗いや洗い物に使う水は入っていません。赤ちゃん・お年寄り・ペットのいる家や、暑い時期は、もっと必要になることがあります。棚に置ける重さは、使う棚の説明で必ず確かめてください。' };
/* ================= ふたを上げないと送れないレバー =================
   取り返しのつかない操作（一斉送信）を、ふた→レバーの2つに分ける。ふたは放っておくと閉じ、閉じるとレバーも切れる。送る前に5秒だけ取り消せる。
   決まりは mkGuard() の中だけに書き、立体と文字とボタンは、その状態を写すだけにする */
// [GUARD
const mkGuard = () => { const g = { m:'shut', t:0, note:'', WAIT:7, HOLD:.5, UNDO:5,
  to(m, note = ''){ g.m = m; g.t = 0; g.note = note; },
  cover(){ if (g.m === 'shut') g.to('open'); else g.to('shut', g.m === 'count' ? 'cancel' : g.m === 'open' ? 'close' : ''); },   // 送る前なら、ふたを閉じても取り消しになる
  push(){ if (g.m !== 'open' || g.t < g.HOLD) return false; g.to('count'); return true; },
  cancel(){ if (g.m !== 'count') return false; g.to('shut', 'cancel'); return true; },
  tick(dt){ g.t += dt; if (g.m === 'open' && g.t >= g.WAIT) g.to('shut', 'late'); else if (g.m === 'count' && g.t >= g.UNDO) g.to('sent'); } }; return g; };
// GUARD]
const GUARD = `<div class="side"><div><p class="num"></p><p class="msg"></p></div><div class="bts"><button type="button" class="cv" aria-expanded="false">ふたを上げる</button><button type="button" class="go" disabled>レバーを入れる</button><button type="button" class="no" disabled>取り消す</button></div></div><b class="lb l0">一斉送信</b><b class="lb l1">待ち時間</b><b class="lb l2">取り消しは<br>下のボタン</b><b class="lb io">入</b><b class="lb io">切</b>`;
function guard(el){ return app(el, 'guard', '会員全員へメールを送る前に、まちがいを止めるスイッチ', '下のボタンを、ふた、レバーの順に押します。', GUARD, (S) => {
  const { T } = S, G = mkGuard(), num = $(S.box, '.num'), msg = $(S.box, '.msg'), cv = $(S.box, '.cv'), go = $(S.box, '.go'), no = $(S.box, '.no'), lb = $$(S.box, '.lb'), nar = S.small, TX = nar ? -2.7 : -4.3, LX = nar ? -.75 : -.3, LS = nar ? .68 : .95, NX = nar ? 3.7 : 6.1;
  const env = room(S, '#d9dde0', '#3c3e42', [[-5, 7, -7, 5, 3, '#fff6ea', 9, .5], [6, 7, -5, 7, 2.5, '#ffffff', 3.4, .4], [0, 5, 9, 12, 4, '#f3efe8', 1.2, .8]]);
  const R = cine(S, { bg:'#a9abad', fov:18.6, pos:[-3.4, 14.2, 19.4], tgt:[.75, 1.25, -.55], nar:{ fov:2 * atan(.267 / S.v.asp) / D2R, pos:[-2.4, 15, 18], tgt:[.45, 1.2, -.3], vig:.05 }, env, envK:.85, key:{ at:[-6, 10, 3.4], color:'#fff4e4', k:2.7, soft:.035, box:8, bias:.0009, nb:.016 }, ao:[.55, 1.1], exp:.98, vig:.3, near:5, far:60, ap:1.1, maxB:6 });
  // ヘアラインの銀の板。ふたの下には、すけた赤が落ちる
  const uo = { value:0 }, plateM = skin(S, { color:'#b6b8ba', roughness:.36, metalness:.86 }, { uniforms:{ uo }, color:`float h = n2(vec2(vW.x * .22, vW.z * 26.)) * .5 + n2(vec2(vW.x * .5 + 9., vW.z * 62.)) * .5; diffuseColor.rgb *= .74 + .5 * h; vec2 q = abs(vW.xz - vec2(${TX.toFixed(2)} + .3, -.15)) - vec2(.75, 1.45); float rd = (1. - uo) * smoothstep(1.15, .1, length(max(q, 0.))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .03, .02), rd * .24);`, rough:'roughnessFactor = .24 + .2 * n2(vec2(vW.x * .22, vW.z * 26.));', normal:'normal = normalize(normal + vec3(0., (n2(vec2(vW.x * .5 + 9., vW.z * 62.)) - .5) * .12, 0.));' });
  { const g = new T.PlaneGeometry(60, 60); g.rotateX(-PI / 2); R.add(g, plateM, null, false); }
  const steel = skin(S, { color:'#e4e5e6', roughness:.16, metalness:1 }), black = skin(S, { color:'#17181a', roughness:.42 }), satin = skin(S, { color:'#8e9194', roughness:.35, metalness:1 });
  // レバー：座金・六角・じゃばら・こん棒の形のにぎり
  const sw = R.group(); sw.position.set(TX, 0, 0); { const b = R.add(plate(T, rr(T, -1.25, -2.3, 2.5, 4.4, .22), .12, .03), black, sw); b.rotation.x = -PI / 2; const w = R.add(lathe(T, [[.55, .1], [.98, .1, .02], [.98, .2, .03], [.55, .2]], 60), satin, sw); const hx = shape(T, Array.from({ length:6 }, (_, i) => [cos(i * PI / 3 + .2) * .82, sin(i * PI / 3 + .2) * .82])), n = R.add(plate(T, hx, .34, .05), steel, sw); n.rotation.x = -PI / 2; n.position.y = .2; R.add(lathe(T, [[0, .5], [.46, .5, .02], [.46, .78, .04], [.36, .84, .04], [.36, .92, .04], [0, .92]], 48), satin, sw); }
  const lev = R.group(sw); lev.position.y = .74; R.add(lathe(T, [[0, 0], [.17, 0], [.15, .5, .2], [.2, 1.2, .5], [.3, 1.75, .3], [.27, 2.02, .16], [.12, 2.12, .1], [0, 2.13]], 48), steel, lev);
  // 赤いふた：横から見た輪郭を、厚みのある帯と2枚の側板にする。蝶番は奥
  const HZ = -1.95, HY = .42, cvG = R.group(sw), prof = [[.0, -.14], [-.08, .9], [.12, 1.9], [.6, 2.62], [1.35, 2.86], [2.7, 2.78], [3.35, 2.45], [3.75, 1.6], [3.9, .4], [3.92, -.12]]; cvG.position.set(0, HY, HZ); { const c = new T.CatmullRomCurve3(prof.map(([z, y]) => new T.Vector3(z, y, 0)), false, 'centripetal').getPoints(60).map(p => [p.x, p.y]), t = .11, inn = c.map((p, i) => { const a = c[max(0, i - 1)], b = c[min(c.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]); return [p[0] + (b[1] - a[1]) / l * t, p[1] - (b[0] - a[0]) / l * t]; }), w = 2.02;
    const skinG = plate(T, shape(T, [...c, ...[...inn].reverse()]), w, .03, 2), sideG = () => plate(T, shape(T, inn), .1, .01, 1), fix = (g, x) => { g.rotateY(-PI / 2); g.translate(x, 0, 0); return g; }, gg = merge(T, [[fix(skinG, w / 2)], [fix(sideG(), w / 2 - .01)], [fix(sideG(), -w / 2 + .11)]]);
    const red = (side) => skin(S, { color:'#e0140c', roughness:.08, clearcoat:1, clearcoatRoughness:.04, transparent:true, depthWrite:false, side }, { glow:'totalEmissiveRadiance += vec3(.16, .004, .0);', last:`float f = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.); diffuseColor.a = ${side === T.BackSide ? '.34' : 'mix(.42, .9, f)'}; float hl = max(outgoingLight.g, outgoingLight.b); diffuseColor.a = max(diffuseColor.a, min(1., hl * 1.2));` });
    const a = R.add(gg, red(T.BackSide), cvG, false), b = R.add(gg, red(T.FrontSide), cvG, false); a.receiveShadow = b.receiveShadow = false; a.renderOrder = 2; b.renderOrder = 3; const pin = R.add(new T.CylinderGeometry(.13, .13, 2.5, 20), steel, sw); pin.rotation.z = PI / 2; pin.position.set(0, HY, HZ); for (const s of [-1, 1]){ const e = R.add(rbox(S, .16, .62, .6, .06), black, sw); e.position.set(s * 1.17, .33, HZ); } }
  // 5つの灯り（1つ＝1秒）と、取り消しの押しボタン
  const lampU = Array.from({ length:5 }, () => ({ value:0 })); lampU.forEach((u, i) => { const x = LX + i * LS, z = -.2; const r = R.add(lathe(T, [[.2, 0], [.33, 0, .02], [.33, .14, .05], [.22, .16, .02], [.2, .05]], 40), steel); r.position.set(x, 0, z); const d = R.add(new T.SphereGeometry(.225, 30, 16, 0, TAU, 0, PI / 2), skin(S, { color:'#5a3a14', roughness:.18, clearcoat:1 }, { uniforms:{ u }, glow:'totalEmissiveRadiance += vec3(1.9, .62, .04) * u * (.45 + .5 * vO.y / .225);' })); d.position.set(x, .1, z); });
  const btn = R.group(); btn.position.set(NX, 0, -.1); R.add(lathe(T, [[.74, 0], [1.08, 0, .03], [1.08, .3, .08], [.86, .38, .05], [.78, .3, .03], [.74, .05]], 64), steel, btn); const cap = R.add(lathe(T, [[0, 0], [.76, 0, .02], [.76, .52, .09], [.6, .55, .1], [0, .5]], 64), skin(S, { color:'#f4f2ec', roughness:.3, clearcoat:.4 }), btn);
  for (const [x, z] of (nar ? [] : [[-7.4, -3.4], [8.6, -3.4], [-7.4, 3.6], [8.6, 3.6]])){ const s = R.add(lathe(T, [[0, .02], [.36, .02, .02], [.33, .13, .06], [.14, .16, .02], [.13, .08], [0, .08]], 6), satin); s.position.set(x, 0, z); }
  const spC = new Spring(0, 1.7, .62), spL = new Spring(0, 5, .6), spB = new Spring(0, 7, .8); st0();
  function st0(){ spC.x = spC.v = spL.x = spL.v = spB.x = spB.v = 0; }
  let last = '', press = 0; const N = '12,480人';
  const words = () => { const c = ceil(G.WAIT - G.t), u = ceil(G.UNDO - G.t); return { shut:['まだ送っていません', { cancel:'取り消しました。だれにも届いていません。', late:'時間が過ぎたので、ふたが閉じました。', close:'ふたを閉じました。' }[G.note] || `${N}への一斉送信です。ふたを上げると、レバーにさわれます。`], open:[`${N}へ送れます`, `レバーを入れなければ、あと${c}秒でふたが閉じます。`], count:[`あと${max(1, u)}秒で送ります`, `${N}への送信は、まだ取り消せます。`], sent:[`${N}へ送りました`, 'もう取り消せません。ふたを閉じると、はじめにもどります。'] }[G.m]; };
  const sync = () => { const [a, b] = words(), up = G.m !== 'shut', ready = G.m === 'open' && G.t >= G.HOLD, cn = G.m === 'count'; text(num, a); text(msg, b); text(cv, up ? 'ふたを閉じる' : 'ふたを上げる'); cv.setAttribute('aria-expanded', up); const f = document.activeElement; if (go.disabled === ready) go.disabled = !ready; if (no.disabled === cn) no.disabled = !cn;
    if (f === go && !ready && G.m !== 'open') (cn ? no : cv).focus({ preventScroll:true }); if (f === no && !cn) cv.focus({ preventScroll:true });
    if (G.m !== last){ last = G.m; if (S.byUser) S.say(`${a}。${G.m === 'open' ? `${G.WAIT}秒のうちにレバーを入れなければ、ふたが閉じます。` : G.m === 'count' ? `${G.UNDO}秒のあいだ、取り消せます。` : b}`); } };
  const act = (fn) => { fn(); sync(); S.set(); }, A = { cover:() => act(() => G.cover()), push:() => act(() => G.push()), cancel:() => act(() => { if (G.cancel()) press = .16; }) };
  cv.onclick = A.cover; go.onclick = A.push; no.onclick = A.cancel; once(cv, go, no);
  // 残り時間は、動きを減らす設定でも本当の時間で進める（結果へ早送りしない）
  let iv = 0; if (S.rm) iv = setInterval(() => { if (G.m === 'open' || G.m === 'count'){ G.tick(.1); sync(); S.set(); } }, 100); S.free = () => clearInterval(iv);
  S.sim = (dt) => { if (!S.rm && (G.m === 'open' || G.m === 'count')) G.tick(dt); press = max(0, press - dt); const o = G.m === 'shut' ? 0 : 1, l = G.m === 'count' || G.m === 'sent' ? 1 : 0; let on = G.m === 'open' || G.m === 'count' || press > 0; for (const [s, g] of [[spC, o], [spL, l], [spB, press > 0 ? 1 : 0]]){ if (S.rm){ s.x = g; s.v = 0; continue; } s.to = g; s.step(dt); if (abs(s.x - g) > .0006 || abs(s.v) > .004) on = true; else { s.x = g; s.v = 0; } } if (spC.x < 0){ spC.x = -spC.x * .3; spC.v = abs(spC.v) * .25; } return on; };
  S.draw = () => { sync(); const o = spC.x; cvG.rotation.x = -o * 1.8; uo.value = clamp(o * 1.4); lev.rotation.x = lerp(.4, -.4, min(spL.x, clamp(o * 1.5))); cap.position.y = .1 - spB.x * .2; lampU.forEach((u, i) => { u.value = G.m === 'count' ? clamp((G.UNDO - G.t - i) * 6) : 0; }); R.look(); const pt = (e, x, z) => { const [a, b] = R.at(x, 0, z); e.style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px) translate(-50%, 0)`; }; pt(lb[0], TX, 2.35); pt(lb[1], LX + LS * 2, .5); pt(lb[2], NX, 1.3); const on = spL.x > .5; const ox = TX + (nar ? -1.75 : 1.68); pt(lb[3], ox, -1.75); pt(lb[4], ox, .55); lb[3].classList.toggle('on', on); lb[4].classList.toggle('on', !on); };
  S.reset = () => { G.to('shut'); st0(); press = 0; sync(); }; S.reset();
  S.auto = [[.9, () => S.tap(cv, A.cover)], [3.4, () => S.tap(go, A.push)], [7, () => S.tap(no, A.cancel)], [10.2, () => S.tap(cv, A.cover)]]; S.period = 20;
}); }
IT.guard = { name:'ふたを上げないと送れないレバー', en:'Guarded Send Switch', wide:true, h:510, init:guard, tags:['2段階の操作', 'すける赤いふた', 'ばね'],
  desc:'会員12,480人への一斉送信を、赤いふたの下のレバーに置いた。ふたを上げてからレバーを入れると、5つの灯りが1秒に1つずつ消え、全部消えるまでは取り消せる。1か所を連打しても送られず、ふたを上げたまま放っておくと7秒で閉じるので、取り返しのつかない操作のまちがいを止められる。',
  recipe:[['ふた', '上げてから0.5秒は、レバーを受け付けない。7秒で自動で閉じる'], ['取り消せる時間', '5秒。ふたを閉じても取り消しになる'], ['ボタンの場所', '3つを別の場所に固定。状態が変わっても動かさない'], ['ふたの動き', '1秒に1.7回ゆれる強さのばね。蝶番は奥、開く角度は約100度'], ['ふたの材料', '赤いすける樹脂。ふちほど濃く、厚み1.1mm'], ['押す所', '立体は見るだけで、押すのは下の3つのボタン。立体を押せるようにすると、ふたとレバーが同じ場所になり、連打で送れてしまうため'], ['ふたの影', '足もとにだけ、すけた赤をうすく落とす'], ['板', '銀のヘアライン。横に長いノイズで、色とつやを変える'], ['レバー', 'ふたが開いている時だけ奥（入）へたおれ、閉じると手前（切）へもどる。横に「入」「切」の札']],
  reduce:'ふたとレバーは途中を見せずに切り替えます。残り時間は、本当の秒数のまま進みます。',
  prompt:'会員全員へのメール送信のような、取り返しのつかない操作のためのスイッチを作ってください。画面の上に立体の操作盤、下に黒い帯で文字とボタンを置きます。操作盤は横にヘアラインの入った銀の板で、左に赤いすける樹脂のふたが付いた金属のレバー、中央に小さな灯り5つ、右に白い押しボタンがあります。光は左奥の細長い照明で、板に横長の光の筋を出します。カメラは画角19度の接写で、手前の左から見下ろします。立体は状態を見せるだけにし、押すのは下の3つのボタンにします（ふたとレバーは同じ場所にあるので、立体を押せると連打で送れてしまいます）。\n決まりは次のとおりです。(1)「ふたを上げる」を押すと、ふたがばねで開く。(2)開いて0.5秒たつまで、レバーは受け付けない。(3)「レバーを入れる」を押すと5秒の待ち時間に入り、灯りが1秒に1つずつ消える。(4)その間は「取り消す」でもふたを閉じても取り消せる。(5)レバーを入れないまま7秒たつと、ふたは自動で閉じる。(6)送った後は取り消せないと、はっきり書く。\n3つのボタンは別々の場所に固定し、状態が変わっても位置と大きさを変えないでください。連打や、押しっぱなしのキーで送られないようにします。使えないボタンは本物の disabled にし、送る人数と残りの秒数をいつも文字で出します。\nスマホでは操作盤を上、文字とボタンを下に置き、ボタンの高さは50px以上にします。状態が変わった時だけ読み上げてください。動きを減らす設定では、ふたの途中を見せませんが、待ち時間は短くしないでください。',
  code:`// 決まりはここだけに書き、画面はこの状態を写すだけにする
const makeGuard = () => ({
  mode: 'shut', time: 0,                       // shut / open / count / sent
  go(mode){ this.mode = mode; this.time = 0; },
  cover(){ this.go(this.mode === 'shut' ? 'open' : 'shut'); },   // 途中で閉じれば取り消し
  lever(){ if (this.mode === 'open' && this.time >= 0.5) this.go('count'); },
  cancel(){ if (this.mode === 'count') this.go('shut'); },
  tick(dt){
    this.time += dt;
    if (this.mode === 'open' && this.time >= 7) this.go('shut'); // 上げたまま忘れた時
    if (this.mode === 'count' && this.time >= 5){ this.go('sent'); sendMail(); }
  }
});

function show(guard){
  leverButton.disabled = !(guard.mode === 'open' && guard.time >= 0.5);
  cancelButton.disabled = guard.mode !== 'count';
  coverButton.setAttribute('aria-expanded', guard.mode !== 'shut');
}

// キーの押しっぱなしを1回と数える
coverButton.addEventListener('keydown', e => { if (e.repeat) e.preventDefault(); });` };
NOTE.guard = { source:[['APEM：トグルスイッチ用のふた（スイッチガード）', 'https://www.apem.com/news/switch-guards-deliver-security-for-toggle-switches'], ['Nielsen Norman Group：確認の画面の使い方', 'https://www.nngroup.com/articles/confirmation-dialog/']], checked:CK, verify:'ふたを開け、レバーを動かし、ふたを閉じるとレバーがもどる形は、本物のスイッチガードと同じです。確認の手間は、めったに使わない重大な操作だけに付けます。よく使う操作に付けると、読まずに進むくせがつきます。人数と宛先は架空です。本物では、送る前の取り消しの時間を、サーバーの側でも守ってください。' };
/* ================= 本体とインクの代金を、おもりにのせる天びん =================
   おもり1枚＝2,000円。銀が本体、金がインク。はんぱな金額は、最後の1枚のうすさで見せる。かたむきは、2つの合計の差から決める */
// [SCALE
const PRN = [{ k:'A', body:9800, ink:12 }, { k:'B', body:29800, ink:3 }];
const cost = (p, n) => p.body + p.ink * n;
const crossN = floor((PRN[1].body - PRN[0].body) / (PRN[0].ink - PRN[1].ink)) + 1;   // Bのほうが安くなる、いちばん少ない枚数
// SCALE]
const SCALE = `<div class="side"><p class="ttl">プリンターの合計をくらべる</p><p class="num"></p><p class="msg"></p>${slider('p', '1か月に刷る枚数', 10, 150, 5, 60)}${slider('y', '使う年数', 1, 5, 1, 3)}<table><tr><th></th><th scope="col"><i class="cs"></i>本体（銀）</th><th scope="col"><i class="cg"></i>インク1枚（金）</th></tr>${PRN.map(p => `<tr><th scope="row">${p.k}</th><td>${yen(p.body)}円</td><td>${p.ink}円</td></tr>`).join('')}</table><p class="lg">おもり1枚＝2,000円。下がったほうが高い</p></div><b class="tag t0"></b><b class="tag t1"></b>`;
function scale(el){ return app(el, 'scale', '2つのプリンターの、本体とインクの合計をくらべる画面', '枚数と年数で、かたむきます。', SCALE, (S) => {
  const { T } = S, qp = $(S.box, 'input[data-k=p]'), qy = $(S.box, 'input[data-k=y]'), num = $(S.box, '.num'), msg = $(S.box, '.msg'), tags = $$(S.box, '.tag');
  const env = room(S, '#d8c7a0', '#4a3c28', [[-7, 6, 4, 4, 7, '#fff0d2', 10, .4], [7, 4, 5, 2.5, 8, '#ffe2b0', 5, .5], [0, 9, 1, 7, 3, '#ffffff', 2.2, .6], [2, 2, 9, 9, 3, '#fff4dc', 2.2, .8]]);
  const R = cine(S, { bg:'#2f6b52', fov:21, pos:[0, 6.0, 17.1], tgt:[0, 2.72, 0], shift:[.17, 0], nar:{ fov:2 * atan(.232 / S.v.asp) / D2R, pos:[0, 6.2, 17.1], tgt:[0, 2.72, 0], shift:[0, 0], vig:.05 }, env, envK:.8, key:{ at:[-6.5, 8, 7.5], color:'#ffe6bd', k:4.4, soft:.03, box:5.6, bias:.0008, nb:.014 }, ao:[.4, 1.05], exp:1.05, vig:.2, near:5, far:50 });
  { const w = R.add(new T.PlaneGeometry(60, 40), skin(S, { color:'#35725a', roughness:.92 }, { color:'diffuseColor.rgb *= .93 + .1 * fb2(vW.xy * 1.7) + .03 * n2(vW.xy * 40.);' }), null, false); w.position.z = -2.3; const g = new T.PlaneGeometry(60, 20); g.rotateX(-PI / 2); R.add(g, skin(S, { color:'#8a4a2c', roughness:.42 }, { color:'float a = fb2(vec2(vW.x * .8, vW.z * 9.)); diffuseColor.rgb *= .62 + .7 * a; diffuseColor.rgb *= .9 + .12 * n2(vec2(vW.x * 5., vW.z * 90.));', rough:'roughnessFactor = .3 + .25 * fb2(vec2(vW.x * .8, vW.z * 9.));' }), null, false); }
  const brass = skin(S, { color:'#cf9a3c', roughness:.24, metalness:1 }, { rough:'roughnessFactor = .18 + .2 * fb3(vO * 3.);', color:'diffuseColor.rgb *= .84 + .22 * fb3(vO * 2.2);' }), silver = skin(S, { color:'#d9dcdc', roughness:.28, metalness:1 }), gold = skin(S, { color:'#e6ab3a', roughness:.26, metalness:1 });
  // 台・柱・目もり・さお・皿
  const PY = 4.45, AR = 2.75, HL = 2.35;
  const still = [[lathe(T, [[0, 0], [1.25, 0, .04], [1.25, .16, .06], [1.0, .24, .06], [.95, .34, .05], [.5, .42, .12], [.2, .7, .3], [.15, 1.3, .3], [.24, 1.5, .06], [.24, 1.62, .06], [.13, 1.8, .2], [.11, 3.5, .5], [.2, 3.7, .08], [.2, 3.84, .06], [.11, 3.98, .1], [.1, PY - .02, .03], [0, PY - .02]], 72), null], [new T.TorusGeometry(.62, .035, 10, 60, PI * .56), mtx(T, 0, 3.0, .16, 0, 0, -PI / 2 - PI * .28)]];
  for (let i = -4; i <= 4; i++){ const a = -PI / 2 + i * .17, g = rbox(S, .02, i % 4 ? .07 : .13, .03, .006); still.push([g, mtx(T, cos(a) * .71, 3.0 + sin(a) * .71, .16, 0, 0, a + PI / 2)]); }
  R.add(merge(T, still), brass);
  const beam = R.group(); beam.position.set(0, PY, 0); { const up = [], dn = [], n = 40; for (let i = 0; i <= n; i++){ const x = lerp(-AR, AR, i / n), u = abs(x) / AR; up.push([x, .07 + .26 * pow(1 - u, 1.4)]); dn.push([x, -.06 - .1 * pow(1 - u, 2)]); } const holes = [-1, 1].map(s => { const h = []; for (let i = 0; i <= 14; i++) h.push([s * lerp(.42, 1.55, i / 14), .045 + .15 * pow(1 - lerp(.42, 1.55, i / 14) / AR, 1.4)]); for (let i = 14; i >= 0; i--) h.push([s * lerp(.42, 1.55, i / 14), -.045 - .02 * (1 - i / 14)]); return h; }); const g = plate(T, shape(T, [...up, ...dn.reverse()], holes), .16, .022, 3); g.translate(0, 0, -.08); const ball = (r, x, y) => [new T.SphereGeometry(r, 24, 18), mtx(T, x, y, 0)]; R.add(merge(T, [[g, null], ball(.13, 0, .42), ball(.12, -AR, 0), ball(.12, AR, 0)]), brass, beam); R.add(merge(T, [[new T.CylinderGeometry(.17, .17, .34, 32), mtx(T, 0, 0, 0, PI / 2)], [lathe(T, [[0, -2.12], [.018, -2.05], [.045, -.2], [0, -.1]], 12), mtx(T, 0, 0, .17)]]), silver, beam); }
  const PR = 1.12, dish = lathe(T, [[0, -.04], [.7, -.04, .1], [1.0, .0, .06], [PR, .15, .02], [PR + .05, .16, .02], [PR + .04, .19, .01], [1.0, .05, .06], [.9, .045, .05], [0, .045]], 80), rods = [0, 1, 2].map((i) => { const a = i * TAU / 3 + PI / 2 + .35; return [tube(T, [[cos(a) * PR, .17, sin(a) * PR], [cos(a) * .1, HL - .1, sin(a) * .1]], .014, 2, 6), null]; }), panG = merge(T, [[dish, null], ...rods, [new T.TorusGeometry(.1, .022, 8, 24), mtx(T, 0, HL, 0)]]), pans = [-1, 1].map(() => { const g = R.group(); R.add(panG, brass, g); return g; });
  // おもり：7つの山に分けて積む
  const CR = .305, CT = .17, coin = lathe(T, [[0, 0], [CR - .03, 0], [CR - .018, 0], [CR, .1], [CR, .2], [CR, .8], [CR, .9], [CR - .018, 1], [CR - .03, 1], [0, 1]], 28), YEN = 2000, MAXC = 70, spots = [[0, 0], ...Array.from({ length:6 }, (_, i) => [cos(i * PI / 3 + .3) * .62, sin(i * PI / 3 + .3) * .62])];
  const many = pans.map(g => [R.many(coin, silver, 20, g), R.many(coin, gold, MAXC, g)]);
  const st = { v:[0, 0], tg:[0, 0], tw:[0, 0] }, sp = new Spring(0, .62, .2), q0 = new T.Quaternion(), p0 = new T.Vector3(), s0 = new T.Vector3(), mt = new T.Matrix4(), rr2 = rng(7), wob = Array.from({ length:90 }, () => [(rr2() - .5) * .035, (rr2() - .5) * .035]);
  const pile = (i, ink) => { const mv = min(1, abs(st.v[i] - st.tg[i]) / 1500); const h = new Array(7).fill(.047); let k = 0; const put = (m, yen0) => { let c = 0; for (let r = yen0 / YEN; r > .002; r--){ const t = min(1, r), s = k % 7, [x, z] = spots[s], w = wob[k]; p0.set(x + w[0], h[s] + (1 - t) * .6 * mv * (m === many[i][1] ? 1 : 0), z + w[1]); s0.set(1, CT * t, 1); mt.compose(p0, q0, s0); m.setMatrixAt(c++, mt); h[s] += CT * t; k++; } m.count = c; m.instanceMatrix.needsUpdate = true; }; put(many[i][0], PRN[i].body); put(many[i][1], ink); return max(...h); };
  // かたむき：差が合計の4割になると、いちばんかたむく（12度）。小さな差でも向きが分かるように0.6乗する
  const tilt = (a, b) => { const k = (a - b) / (a + b) / .4; return 12 * D2R * Math.sign(k) * pow(min(1, abs(k)), .6); };
  const read = () => { const p = +qp.value, y = +qy.value, n = p * 12 * y, c = PRN.map(m => cost(m, n)), w = c[0] < c[1] ? 0 : 1, d = abs(c[0] - c[1]), mo = ceil(crossN / p); text(qp.previousElementSibling, p + '枚'); text(qy.previousElementSibling, y + '年'); PRN.forEach((m, i) => { st.tg[i] = m.ink * n; html(tags[i], `${m.k} ${yen(c[i])}円${i === w ? '' : '<i>高い</i>'}`); st.tw[i] = 0; }); html(num, `${PRN[w].k}<small>が</small>${yen(d)}<small>円安い</small>`); const a = `${y}年で${yen(n)}枚。`, b = w ? `${mo}か月目から、Bのほうが安くなります。` : mo <= 60 ? `このペースだと、${mo}か月目からBが安くなります。` : 'この枚数なら、5年使ってもAが安いままです。'; html(msg, lines(a, b)); S.dirty = true; return `${PRN[w].k}が${yen(d)}円安い。A ${yen(c[0])}円、B ${yen(c[1])}円。${a}${b}`; };
  const upd = () => { S.say(read()); S.set(); }; [qp, qy].forEach(e => e.addEventListener('input', upd));
  S.sim = (dt) => { let on = false; for (let i = 0; i < 2; i++) if (st.v[i] !== st.tg[i]){ st.v[i] = damp(st.v[i], st.tg[i], 6, dt); if (abs(st.v[i] - st.tg[i]) < 4) st.v[i] = st.tg[i]; on = true; } sp.to = tilt(PRN[0].body + st.v[0], PRN[1].body + st.v[1]); sp.step(dt); if (abs(sp.x - sp.to) > .0009 || abs(sp.v) > .003) on = true; else { sp.x = sp.to; sp.v = 0; } return on; };
  S.draw = () => { const a = sp.x; beam.rotation.z = a; const top = pans.map((g, i) => { const s = i ? 1 : -1, x = s * AR * cos(a), y = PY + s * AR * sin(a); const f = clamp(-sp.v * .22, -.09, .09); g.rotation.z = f; g.position.set(x + sin(f) * HL, y - cos(f) * HL, 0);   /* つり輪（皿の上 HL）を、いつもさおの端に重ねる */ return pile(i, st.v[i]); }); R.look(); pans.forEach((g, i) => { const [x, y] = R.at(g.position.x, g.position.y - .12, .9), w = (st.tw[i] ||= tags[i].offsetWidth) / 2 + 4; tags[i].style.transform = `translate(${clamp(x, w, S.w - w).toFixed(1)}px, ${(y + 6).toFixed(1)}px) translate(-50%, 0)`; }); st.top = top; };
  S.reset = () => { qp.value = 60; qy.value = 3; read(); st.v = [...st.tg]; sp.x = sp.to = tilt(PRN[0].body + st.v[0], PRN[1].body + st.v[1]); sp.v = 0; }; S.reset();
  S.auto = [[1, S.slide(qp, 150, 1700)], [6, S.slide(qy, 1, 1200)], [11, S.slide(qp, 20, 1500)], [15.6, S.slide(qy, 3, 700)], [17.6, S.slide(qp, 60, 1000)]]; S.period = 23;
}); }
IT.scale = { name:'本体とインクをのせる天びん', en:'Cheap Printer, Dear Ink', wide:true, h:510, init:scale, tags:['重さくらべ', '積み重なるおもり', 'ばね'],
  desc:'安い本体と高いインクのA、高い本体と安いインクのB。使う枚数と年数を増やすと、金色のおもりが積もり、合計の高いほうの皿が、ゆれながら下がる。たくさん刷るほどAが重くなり、とちゅうでBの皿より下がる。買う時の値段だけでは見えない、使い終わるまでの合計と、入れ替わる月が分かる。',
  recipe:[['おもり', '1枚が2,000円。銀が本体、金がインク。はんぱは最後の1枚のうすさで表す'], ['値段', 'A 9,800円と1枚12円、B 29,800円と1枚3円（架空）'], ['かたむき', '2つの合計の差÷足した額。4割の差で、いちばん大きい12度。小さな差も見えるように0.6乗する。カメラは真正面に置き、左右の高さを正しく見せる'], ['ゆれ', '1秒に0.62回のばね。3〜4回ゆれて止まる'], ['皿', '高くつくほうが下がる。つり輪はいつもさおの端に重ね、そこを中心に小さくゆらす'], ['入れ替わり', '本体の差20,000円÷1枚の差9円＝2,223枚目から'], ['光', '左の手前の上から暖かい光を1つ。緑の壁に影を落とす']],
  reduce:'ゆれと積もる途中を見せず、つりあった角度とおもりの数をすぐに出します。',
  prompt:'2つの商品の、買う時の値段と使う間の費用をくらべる天びんを作ってください。例はプリンターです。A は本体9,800円でインクが1枚12円、B は本体29,800円でインクが1枚3円の、架空の商品です。\n画面の右に真ちゅうの天びんを置きます。背景は深い緑の壁、台は赤茶の木の机です。光は左の手前の上から暖かい光を1つ当て、壁に天びんの影を落とします。カメラは画角21度で、左右の皿の高さを正しくくらべられるように、真正面の少し上から見ます。左は文字と操作です。\n皿には、1枚2,000円の丸いおもりを7つの山に分けて積みます。本体は銀、インクは金にし、2,000円に足りない分は最後の1枚を薄くして表してください。操作は「1か月に刷る枚数」（10〜150枚、5枚きざみ）と「使う年数」（1〜5年）のつまみです。\nかたむきは、2つの合計の差を足した額で割って決め、4割の差でいちばん大きい12度にします。小さな差でも向きが分かるように、0.6乗してからかけます。弱いばねで3〜4回ゆれてから止まるようにし、合計の高いほうの皿を下げてください。皿はさおの端のつり輪を中心に小さくゆれ、止まると水平になります。つり輪とさおの端を、動いている間もずらさないでください。画面に「おもり1枚＝2,000円」と書き、皿の下の金額の札は2つとも同じ色にして、高いほうにだけ「高い」と付けます。\n文字では、どちらがいくら安いか、2つの合計、刷る枚数の合計、何か月目で入れ替わるかを出します。5年たっても入れ替わらない時は、そう書いてください。\nスマホでは天びんを上、操作を下に置きます。キーボードで動かせるようにし、結果は読み上げにも入れます。動きを減らす設定では、ゆれを見せずに止まった形を出してください。',
  code:`// 使い終わるまでの合計と、入れ替わる月
const A = { body: 9800, ink: 12 }, B = { body: 29800, ink: 3 };
const total = (p, sheets) => p.body + p.ink * sheets;

// B のほうが安くなる、いちばん少ない枚数（ちょうど同じ枚数は入れない）
const cross = Math.floor((B.body - A.body) / (A.ink - B.ink)) + 1;   // 2,223枚
const crossMonth = (perMonth) => Math.ceil(cross / perMonth);

// かたむき：差÷足した額。0.4 でいちばん大きい12度。0.6乗して、小さな差も見せる
const tiltOf = (a, b) => {
  const k = (a - b) / (a + b) / 0.4;
  return Math.sign(k) * Math.min(1, Math.abs(k)) ** 0.6 * 12 * Math.PI / 180;
};

// 弱いばねで、ゆれながら止まる（dt は秒。大きい時は分けて計算する）
function swing(s, target, dt, hz = 0.62, damping = 0.2){
  const w = Math.PI * 2 * hz, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
  for (let i = 0; i < n; i++){
    s.speed += (w * w * (target - s.angle) - 2 * damping * w * s.speed) * h;
    s.angle += s.speed * h;
  }
}` };
NOTE.scale = { verify:'値段は、仕組みを見せるために決めた架空の数字です。本物では、メーカーが書いている1枚あたりのインク代と、実際の本体の値段を入れてください。紙の代金・修理・電気代・使わない間に減るインクは入れていません。1枚あたりのインク代は、刷る内容（白黒・カラー・写真）でも大きく変わります。' };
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
