/* 動きの表現集（機械・生き物と自然・波と映像信号・3D・画面演出・実践例）で共通に使う部品（MX）
   - MX.view3  … three.js の舞台。全部の見本で1つのレンダラーを使い回し、2Dキャンバスに写す（WebGLの画面は同時に16個前後までのため）
   - MX.view2  … 2Dキャンバスの舞台
   - MX.shade  … フラグメントシェーダー1枚の舞台（レンダラーは view3 と共用）
   どれも、画面に近づいたら組み立て、画面の外では止まる。動きを減らす設定では1枚の絵で止め、「▶ 動かす」を押したときだけ動く。
   時間は VD.loop の dt を足した S.t を使う（見本の速さの切り替えと一時停止が効く）。 */
window.MX = (function(){
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, v) => clamp((v - a) / (b - a));
const map = (v, a, b, c, d) => lerp(c, d, inv(a, b, v));
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));      // フレームの速さが変わっても同じ速さで近づく
const mod = (a, n) => ((a % n) + n) % n;
const ease = {
  linear:t => t, inQuad:t => t * t, outQuad:t => 1 - (1 - t) * (1 - t), inOutQuad:t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t),
  inCubic:t => t * t * t, outCubic:t => 1 - Math.pow(1 - t, 3), inOutCubic:t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  outQuint:t => 1 - Math.pow(1 - t, 5), outExpo:t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t), inOutSine:t => .5 - Math.cos(Math.PI * t) / 2,
  outBack:(t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
};
// 時刻と値の表から、その時刻の値を出す。keys:[[秒, 値, その値へ向かうイージング], …]。値は数か、同じ長さの配列
function track(keys, t, e0 = ease.inOutCubic){
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]){
    const a = keys[i - 1], b = keys[i], k = (b[2] || e0)(inv(a[0], b[0], t));
    return Array.isArray(a[1]) ? a[1].map((v, j) => lerp(v, b[1][j], k)) : lerp(a[1], b[1], k);
  }
  return keys[keys.length - 1][1];
}
// ばね。hz は1秒に揺れる回数、z は減衰の比（1で行き過ぎない）。細かく刻んで解くので、遅いフレームでも暴れない
class Spring {
  constructor(x = 0, hz = 2, z = .5){ this.x = x; this.v = 0; this.to = x; this.hz = hz; this.z = z; }
  step(dt){ const w = TAU * this.hz, n = Math.max(1, Math.ceil(dt / .004)), h = dt / n; for (let i = 0; i < n; i++){ this.v += (w * w * (this.to - this.x) - 2 * this.z * w * this.v) * h; this.x += this.v * h; } return this.x; }
}
// 種を決めた乱数。見本は毎回同じ絵から始める
function rng(seed = 1){ let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// なめらかなノイズ（-1〜1）。1〜3次元
const hash3 = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 2147483647.5 - 1; };
function noise(x, y = 0, z = 0){
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * t * (t * (t * 6 - 15) + 10), u = f(x - X), v = f(y - Y), w = f(z - Z);
  const L = (dz) => lerp(lerp(hash3(X, Y, Z + dz), hash3(X + 1, Y, Z + dz), u), lerp(hash3(X, Y + 1, Z + dz), hash3(X + 1, Y + 1, Z + dz), u), v);
  return w ? lerp(L(0), L(1), w) : L(0);
}
const fbm = (x, y = 0, z = 0, o = 4) => { let s = 0, a = .5, k = 1; for (let i = 0; i < o; i++){ s += a * noise(x * k, y * k, z * k); a *= .5; k *= 2.03; } return s; };
// 2本の骨の逆運動学。根元 (x0,y0) から目標 (x1,y1) へ。返り値は {ax, ay（関節）, x, y（先端）, a, b（骨の角度）}
function ik2(x0, y0, x1, y1, l1, l2, bend = 1){
  let dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1e-6; const D = clamp(d, Math.abs(l1 - l2) + 1e-4, l1 + l2 - 1e-4); dx *= D / d; dy *= D / d;
  const base = Math.atan2(dy, dx), a = base + bend * Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1)), ax = x0 + Math.cos(a) * l1, ay = y0 + Math.sin(a) * l1;
  return { ax, ay, x:x0 + dx, y:y0 + dy, a, b:Math.atan2(y0 + dy - ay, x0 + dx - ax) };
}
// ひも・布・ケーブル（ベルレ法）。p:[{x,y,z,fix}], links:[[i,j,長さ]]
class Verlet {
  constructor(p, links, o = {}){ this.p = p.map(q => ({ z:0, ...q, px:q.x, py:q.y, pz:q.z || 0 })); this.links = links; this.g = o.g ?? [0, 9.8, 0]; this.drag = o.drag ?? .995; this.it = o.it ?? 12; this.acc = 0; }
  step(dt, force){ this.acc += Math.min(dt, .05); const h = 1 / 120; while (this.acc >= h){ this.acc -= h;
    for (const q of this.p){ if (q.fix) { q.px = q.x; q.py = q.y; q.pz = q.z; continue; } const f = force ? force(q) : [0, 0, 0]; for (const [k, pk, i] of [['x', 'px', 0], ['y', 'py', 1], ['z', 'pz', 2]]){ const v = (q[k] - q[pk]) * this.drag; q[pk] = q[k]; q[k] += v + (this.g[i] + (f[i] || 0)) * h * h; } }
    for (let n = 0; n < this.it; n++) for (const [i, j, L] of this.links){ const a = this.p[i], b = this.p[j], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-6, k = (d - L) / d / ((a.fix ? 0 : 1) + (b.fix ? 0 : 1) || 1); if (!a.fix){ a.x += dx * k; a.y += dy * k; a.z += dz * k; } if (!b.fix){ b.x -= dx * k; b.y -= dy * k; b.z -= dz * k; } } } }
}

/* ---- 舞台の共通部分：近づいたら組み立て・画面の外で止める・動きを減らす設定 ---- */
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const live = new Set();        // 点検の道具（tools/sheet.js）が、同じ時刻の絵を撮るために使う
let frozen = false;
function stage(el, o, build){
  const box = document.createElement('div'); box.className = 'mx-box' + (o.cls ? ' ' + o.cls : ''); if (o.bg) box.style.background = o.bg;
  if (o.label){ box.setAttribute('role', 'img'); box.setAttribute('aria-label', o.label); }
  el.append(box);
  let dead = false, skip = 0, every = 1, cost = 0, stop = null, R = null, vis = false, playing = !still(), btn = null; const offs = [];
  const seen = () => { const b = box.getBoundingClientRect(); return b.bottom > -60 && b.top < innerHeight + 60 && b.width > 0; };
  const adv = (sec) => { if (!R) return; const h = 1 / 60; let n = Math.max(0, Math.round(sec / h)); while (n-- > 0){ R.S.t += h; R.step(h); } R.draw(); };
  const start = () => {
    if (R || dead) return;
    Promise.resolve(build(box, offs)).then(r => {
      if (dead || !r) return; R = r; R.S.t = 0; box.dataset.ready = '1';
      if (!playing){ adv(o.still ?? 1.5); btn = document.createElement('button'); btn.type = 'button'; btn.className = 'mx-play'; btn.textContent = '▶ 動かす'; btn.onclick = () => { playing = !playing; btn.textContent = playing ? '❚❚ 止める' : '▶ 動かす'; }; box.append(btn); }
      else R.draw();
      stop = VD.loop(box, (dt) => { if (frozen || !playing || !seen()) return; R.S.t += dt; const a = performance.now(); R.step(dt); if (++skip < every) return; skip = 0; R.draw();
        // 描くのに時間がかかる端末では、計算はそのまま、描く回数だけを 2回に1回・3回に1回へ減らす
        cost += (performance.now() - a - cost) * .08; every = cost > 26 ? 3 : cost > 13 ? 2 : cost < 9 ? 1 : every; });
    }).catch(e => { console.error(e); box.insertAdjacentHTML('beforeend', '<p class="mx-err">見本を読み込めませんでした。ネット接続を確かめて、見本の ↻ を押してください。</p>'); });
  };
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)){ io.disconnect(); start(); } }, { rootMargin:'400px' }); io.observe(box);
  const me = { box, start, adv, ready:() => !!R, S:() => R && R.S }; live.add(me);
  return () => { dead = true; live.delete(me); io.disconnect(); if (stop) stop(); offs.forEach(f => { try{ f(); }catch(e){} }); if (R && R.free) R.free(); };
}
// 指・マウスの位置。S.ptr = { x, y（-1〜1。上が+）, px, py（画素）, down, over, hit（押した回数） }
function pointer(box, offs){
  const p = { x:0, y:0, px:0, py:0, down:false, over:false, hit:0 };
  const mv = (e) => { const b = box.getBoundingClientRect(); p.px = e.clientX - b.left; p.py = e.clientY - b.top; p.x = p.px / b.width * 2 - 1; p.y = 1 - p.py / b.height * 2; };
  const L = { pointermove:e => { mv(e); p.over = true; }, pointerdown:e => { mv(e); p.down = true; p.over = true; p.hit++; }, pointerleave:() => { p.over = false; p.down = false; } }, up = () => { p.down = false; };
  for (const k in L) box.addEventListener(k, L[k]); addEventListener('pointerup', up); offs.push(() => removeEventListener('pointerup', up));
  return p;
}
const dprOf = () => Math.min(2, devicePixelRatio || 1);

/* ---- 2D ---- setup(S) で準備して、S.frame = (dt, t) => {} を書く。描く前に S.clear() が呼ばれる（S.keep = true で残像） */
function view2(el, setup, o = {}){
  return stage(el, o, (box, offs) => {
    const w = box.clientWidth || 300, h = box.clientHeight || 220, d = dprOf(), cv = document.createElement('canvas'); cv.width = Math.round(w * d); cv.height = Math.round(h * d); box.prepend(cv);
    const g = cv.getContext('2d'); g.scale(d, d);
    const S = { g, cv, box, w, h, t:0, dpr:d, offs, ptr:pointer(box, offs), frame:null, keep:false, clear(){ g.clearRect(0, 0, w, h); } };
    setup(S); let last = 0;
    return { S, step:(dt) => { last = Math.min(.1, last + dt); if (S.sim) S.sim(dt, S.t); }, draw:() => { if (!S.keep) S.clear(); g.save(); if (S.frame) S.frame(last || 1 / 60, S.t); last = 0; g.restore(); } };
  });
}
/* 注意：S.sim(dt, t) は計算だけ（1/60秒ごと）、S.frame(dt, t) は描くだけ。物理は sim に書く（遅い端末や点検でも同じ動きになる） */

/* ---- 3D ---- */
let P3 = null;
function load3(){
  return P3 || (P3 = Promise.all([import('three'), import('three/addons/controls/OrbitControls.js'), import('three/addons/environments/RoomEnvironment.js'), import('three/addons/geometries/RoundedBoxGeometry.js')]).then(([T, O, E, B]) => {
    const r = new T.WebGLRenderer({ antialias:true, alpha:true, powerPreference:'high-performance' }); r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const pm = new T.PMREMGenerator(r), env = pm.fromScene(new E.RoomEnvironment(), .04).texture; pm.dispose();
    return { T, r, env, Orbit:O.OrbitControls, RBox:B.RoundedBoxGeometry };
  }).catch(e => { P3 = null; throw e; }));
}
function blit(G, scene, cam, ctx, pw, ph, tone, exp, bg){
  const r = G.r; if (r.domElement.width < pw || r.domElement.height < ph) r.setSize(Math.max(pw, r.domElement.width), Math.max(ph, r.domElement.height), false);
  r.toneMapping = tone; r.toneMappingExposure = exp; r.setViewport(0, 0, pw, ph); r.setScissor(0, 0, pw, ph); r.setScissorTest(true);
  if (bg != null) r.setClearColor(bg, 1); else r.setClearColor(0, 0);
  r.render(scene, cam); ctx.clearRect(0, 0, pw, ph); ctx.drawImage(r.domElement, 0, r.domElement.height - ph, pw, ph, 0, 0, pw, ph);
}
/* setup(S) で組み立て、S.frame = (dt, t) => {} に動きを書く。o: cam, target, fov, orbit（ドラッグで回す。初期は有効）, bg（CSSの色）, env（まわりの光の強さ）, floor, sun, still
   S.mat(色, ざらつき, 金属) … 同じ設定は使い回す　S.box(幅, 高さ, 奥, 素材, 角の丸み)　S.cyl(半径, 長さ, 素材, 分割)　S.add(形, 素材, 親)　S.group(親) */
function view3(el, setup, o = {}){
  return stage(el, o, (box, offs) => load3().then(G => {
    if (!box.isConnected) return null;
    const T = G.T, w = box.clientWidth || 300, h = box.clientHeight || 240, d = dprOf(), pw = Math.round(w * d), ph = Math.round(h * d), cv = document.createElement('canvas'); cv.width = pw; cv.height = ph; box.prepend(cv); const ctx = cv.getContext('2d');
    const scene = new T.Scene(); scene.environment = G.env; scene.environmentIntensity = o.env ?? .45;
    // 横に細い画面でも、横に広い物が切れないよう、画角を広げる（o.fit：この縦横比より細いときに広げる）
    const fov = o.fov || 32, fit = o.fit || 1.35, asp = w / h, cam = new T.PerspectiveCamera(asp < fit ? 2 * Math.atan(Math.tan(fov * Math.PI / 360) * fit / asp) * 180 / Math.PI : fov, asp, .05, 400);
    cam.position.set(...(o.cam || [5, 3.4, 6.5])); const tgt = new T.Vector3(...(o.target || [0, .8, 0])); cam.lookAt(tgt);
    const mats = new Map();
    const S = { T, G, scene, cam, cv, box, w, h, asp, t:0, offs, ptr:pointer(box, offs), frame:null, sim:null, tone:T.ACESFilmicToneMapping, exposure:o.exposure ?? 1, bg:null, target:tgt,
      mat(c, rough = .6, metal = 0, x){ const k = [c, rough, metal, JSON.stringify(x || 0)].join('|'); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color:c, roughness:rough, metalness:metal, ...x })); return mats.get(k); },
      add(geo, mat, parent){ const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; (parent || scene).add(m); return m; },
      box3(a, b, c, mat, r = .04, parent){ return S.add(r ? new G.RBox(a, b, c, 3, Math.min(r, a / 2, b / 2, c / 2)) : new T.BoxGeometry(a, b, c), mat, parent); },
      cyl(r, len, mat, seg = 32, parent, r2){ return S.add(new T.CylinderGeometry(r2 ?? r, r, len, seg), mat, parent); },
      group(parent){ const g = new T.Group(); (parent || scene).add(g); return g; } };
    if (o.sun !== false){
      const s = S.sun = new T.DirectionalLight(o.sunColor || 0xfff4e2, o.sun ?? 2.6), R = o.shadow || 5; s.position.set(...(o.sunAt || [4, 8, 5])); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left:-R, right:R, top:R, bottom:-R, near:.5, far:40 }); s.shadow.bias = -.0004; s.shadow.normalBias = .02; s.shadow.radius = 5; scene.add(s, s.target);
    }
    if (o.floor){ const f = S.floor = new T.Mesh(new T.CircleGeometry(60, 48), new T.ShadowMaterial({ opacity:o.floor === true ? .22 : o.floor })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f); }
    if (o.orbit !== false){ const c = S.controls = new G.Orbit(cam, cv); c.target.copy(tgt); c.enableDamping = true; c.enablePan = false; c.enableZoom = false; c.minPolarAngle = .25; c.maxPolarAngle = Math.PI / 2 - .03; cv.style.touchAction = 'pan-y'; c.update(); offs.push(() => c.dispose()); }
    setup(S); let last = 0;
    return { S, step:(dt) => { last = Math.min(.1, last + dt); if (S.sim) S.sim(dt, S.t); }, draw:() => { if (S.frame) S.frame(last || 1 / 60, S.t); last = 0; if (S.controls && S.controls.enabled) S.controls.update(); blit(G, scene, cam, ctx, pw, ph, S.tone, S.exposure, S.bg); if (S.after) S.after(ctx, pw, ph); },
      free(){ scene.traverse(x => { if (x.geometry) x.geometry.dispose(); [].concat(x.material || []).forEach(m => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }); if (x.isLight && x.dispose) x.dispose(); }); } };
  }));
}
/* ---- シェーダー1枚 ---- frag には void mainImage(out vec4 o, in vec2 p) を書く。使える値：uRes（画素）, uT（秒）, uPtr（-1〜1）, uDown、ほかは uniforms:{ 名前:数か配列 } */
function shade(el, frag, o = {}){
  return stage(el, o, (box, offs) => load3().then(G => {
    if (!box.isConnected) return null;
    const T = G.T, d = Math.min(o.dpr || 1.5, dprOf()), pw = Math.round((box.clientWidth || 300) * d), ph = Math.round((box.clientHeight || 220) * d), cv = document.createElement('canvas'); cv.width = pw; cv.height = ph; box.prepend(cv); const ctx = cv.getContext('2d');
    const U = { uRes:{ value:new T.Vector2(pw, ph) }, uT:{ value:0 }, uPtr:{ value:new T.Vector2() }, uDown:{ value:0 } }; let decl = 'uniform vec2 uRes;uniform float uT;uniform vec2 uPtr;uniform float uDown;';
    for (const k in o.uniforms || {}){ const v = o.uniforms[k]; U[k] = { value:Array.isArray(v) ? new T['Vector' + v.length](...v) : v }; decl += `uniform ${Array.isArray(v) ? 'vec' + v.length : 'float'} ${k};`; }
    const m = new T.ShaderMaterial({ uniforms:U, depthTest:false, vertexShader:'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader:'precision highp float;' + decl + frag + '\nvoid main(){ vec4 c = vec4(0.,0.,0.,1.); mainImage(c, gl_FragCoord.xy); gl_FragColor = c; }' });
    const q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; const scene = new T.Scene(); scene.add(q); const cam = new T.Camera(), S = { T, U, box, cv, t:0, ptr:pointer(box, offs) }; if (o.setup) o.setup(S);
    return { S, step:(dt) => { if (S.sim) S.sim(dt, S.t); }, draw:() => { U.uT.value = S.t; U.uPtr.value.set(S.ptr.x, S.ptr.y); U.uDown.value = S.ptr.down ? 1 : 0; blit(G, scene, cam, ctx, pw, ph, T.NoToneMapping, 1, null); }, free(){ q.geometry.dispose(); m.dispose(); } };
  }));
}
// 舞台の下に置く操作。defs:[[キー, 見出し, 最小, 最大, 刻み, 初期値, 表示]] または [[キー, 見出し, ['選択肢', …], 初期の番号]]。返り値は今の値の入れ物
let uid = 0;
function panel(el, defs, on){
  const st = {}, box = document.createElement('div'); box.className = 'mx-ctl';
  for (const f of defs){ const [k, label] = f, id = 'mx-' + (++uid);
    if (Array.isArray(f[2])){ st[k] = f[3] || 0; const r = document.createElement('div'); r.className = 'mx-seg'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', label); f[2].forEach((x, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.setAttribute('aria-pressed', i === st[k]); b.onclick = () => { st[k] = i; [...r.children].forEach((c, j) => c.setAttribute('aria-pressed', j === i)); if (on) on(st, k); }; r.append(b); }); box.append(r); }
    else { const [, , a, b, s, v, fmt] = f; st[k] = v; const r = document.createElement('div'); r.className = 'mx-sl'; r.innerHTML = `<label for="${id}">${label}</label><input type="range" id="${id}" min="${a}" max="${b}" step="${s}" value="${v}"><output for="${id}"></output>`; const i = r.children[1], u = r.children[2], show = () => { u.textContent = fmt ? fmt(st[k]) : st[k]; }; i.oninput = () => { st[k] = +i.value; show(); if (on) on(st, k); }; show(); box.append(r); } }
  el.append(box); return st;
}
return { TAU, clamp, lerp, inv, map, damp, mod, ease, track, Spring, rng, noise, fbm, ik2, Verlet, view2, view3, shade, panel, still,
  _live:live, _freeze:(v) => { frozen = v; } };
})();
