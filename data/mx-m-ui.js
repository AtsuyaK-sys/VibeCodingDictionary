/* 機械の動き表現集 — UIに生かす
   機械の「性格」（つり合い・刻み・油圧・はずみ・掛け金・間欠）を、実際に使える小さな製品画面へ移した見本。
   どれも本物の部品として操作でき（マウス・指・キーボード）、触るまでは自動で実演する。 */
(function(){
const { clamp, lerp, inv, ease, TAU, rng, fbm, noise } = MX;
const $ = (r, s) => r.querySelector(s), $$ = (r, s) => [...r.querySelectorAll(s)];
const P = 'mx-m-ui';
let frozen = false; { const f0 = MX._freeze; MX._freeze = (v) => { frozen = v; f0(v); }; }   // 点検の道具（sheet.js）が時計を止めたことを知る

/* ---- 製品画面の土台 ----
   時計は1つ（VD.loop の dt の合計）。見本の速さの切り替え・一時停止が効き、同じ時刻なら同じ絵になる。
   S.go(名前, ミリ秒, (0〜1)=>{}, {ease, delay, done}) … 同じ名前で呼び直すと、前の動きは捨てて今の位置から始める
   S.sim(dt) … ばねや摩擦の計算。まだ動いているなら true を返す　S.draw() … 描く
   S.kick() … 操作のあとに呼ぶ。動きを減らす設定では、その場で終わりまで計算して結果だけを見せる
   S.auto = [[秒, 関数], …], S.period … 触るまでくり返す実演　S.tap(要素, 関数) … 丸い印が動いて押す */
// 書体が後から届くと、文字の折り返しで部品の大きさが変わる。測った場所（S.fit）の大きさが変わっていたら、組み立て直す
function app(el, ...a){
  let stop = make(el, ...a); const F = document.fonts, again = () => requestAnimationFrame(() => { const S = stop.S; if (!el.isConnected || S.touched || !S.fit.some(([x, w, h]) => Math.abs(x.clientWidth - w) > 1 || Math.abs(x.clientHeight - h) > 1)) return; stop(); el.textContent = ''; stop = make(el, ...a); });
  if (F && F.addEventListener) F.addEventListener('loadingdone', again);
  return () => { if (F && F.removeEventListener) F.removeEventListener('loadingdone', again); stop(); };
}
function make(el, name, label, keys, html, build){
  const root = document.createElement('div'); root.className = `${P} ${P}-${name}`; root.setAttribute('role', 'group'); root.setAttribute('aria-label', label);
  root.innerHTML = `<div class="${P}-app">${html}<i class="${P}-ghost" aria-hidden="true"></i><p class="${P}-live" aria-live="polite"></p></div><div class="${P}-bar"><span></span><button type="button">実演をもう一度</button></div>`;
  el.append(root);
  const box = root.firstElementChild, bar = root.lastElementChild, ghost = $(box, `.${P}-ghost`), live = $(box, `.${P}-live`), rm = MX.still(), tw = new Map();
  const S = { box, t:0, rm, sim:null, draw:null, auto:null, period:12, byUser:rm, touched:false, fit:[], size:(...x) => x.forEach(e => S.fit.push([e, e.clientWidth, e.clientHeight])),
    go(k, ms, fn, o = {}){ tw.set(k, { t:-(o.delay || 0) / 1000, d:Math.max(ms, 1) / 1000, fn, e:o.ease || ease.inOutCubic, done:o.done }); },
    after(k, ms, fn){ S.go(k, 1, () => {}, { delay:ms, done:fn }); }, stop(k){ tw.delete(k); }, busy:(k) => tw.has(k),
    say(s){ if (S.byUser) live.textContent = s; },
    kick(){ if (!rm) return; for (let i = 0; i < 1200; i++) if (!step(1 / 60) && !tw.size) break; paint(); },
    tap(target, fn, o = {}){ const a = { x:ghost._x ?? box.clientWidth * .6, y:ghost._y ?? box.clientHeight * .9 }, at = () => { const r = target.getBoundingClientRect(), b = box.getBoundingClientRect(); return [r.left - b.left + r.width * (o.x ?? .5), r.top - b.top + r.height * (o.y ?? .5)]; };
      S.go('ghost', 420, (k) => { const [x, y] = at(); place(lerp(a.x, x, k), lerp(a.y, y, k), Math.min(1, k * 4), 1); }, { done(){ S.go('press', o.hold || 200, (k) => { const [x, y] = at(); place(x, y, 1, 1 - .3 * Math.sin(Math.PI * Math.pow(k, .6))); }, { ease:ease.linear, done(){ S.go('ghost', 500, (k) => place(ghost._x, ghost._y, 1 - k, 1), { delay:500 }); } }); if (fn) fn(); } }); },
    ghost:place };
  function place(x, y, o, s){ ghost._x = x; ghost._y = y; ghost.style.opacity = o; ghost.style.transform = `translate(${x}px, ${y}px) scale(${s})`; }
  let at = 0, ai = 0;
  function step(dt){
    S.t += dt;
    if (S.auto && !S.byUser){ at += dt; while (ai < S.auto.length && at >= S.auto[ai][0]) S.auto[ai++][1](); if (at >= S.period){ at = 0; ai = 0; } }
    for (const [k, w] of [...tw]){ w.t += dt; if (w.t < 0) continue; const u = Math.min(1, w.t / w.d); w.fn(w.e(u), u); if (u >= 1 && tw.get(k) === w){ tw.delete(k); if (w.done) w.done(); } }
    return S.sim ? S.sim(dt) : false;
  }
  function paint(){ if (S.draw) S.draw(); }
  const msg = () => { $(bar, 'span').textContent = rm ? '動きを減らす設定です。操作すると、結果だけがすぐ変わります。' + keys : S.byUser ? keys : '自動で実演中。触ると止まり、自分で動かせます。'; $(bar, 'button').hidden = rm || !S.byUser; };
  const take = (e) => { if (e.type !== 'keydown' || e.key !== 'Tab') S.touched = true; if (S.byUser || (e.type === 'keydown' && e.key === 'Tab')) return; S.byUser = true; ['ghost', 'press'].forEach(k => tw.delete(k)); ghost.style.opacity = 0; if (S.taken) S.taken(); msg(); };
  ['pointerdown', 'keydown', 'focusin', 'wheel'].forEach(t => box.addEventListener(t, take, { capture:true, passive:true }));
  $(bar, 'button').onclick = () => { S.byUser = false; at = 0; ai = 0; msg(); };
  build(S); msg(); if (rm) S.kick(); else paint();
  let seen = true; const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; }, { rootMargin:'80px' }); io.observe(root);
  let sec = 0; const stop = VD.loop(root, (dt) => { if (frozen || !seen) return; if (rm){ if (S.rmTick && (sec += dt) >= 1){ sec = 0; S.rmTick(); paint(); } return; } step(dt); paint(); });   // 進み具合のように止められない物は、動きを減らす設定では1秒ごとに置き直す（S.rmTick）
  const me = { box:root, start(){}, ready:() => true, S:() => S, adv(sec){ if (rm) return; let n = Math.max(0, Math.round(sec * 60)); while (n-- > 0) step(1 / 60); paint(); } }; MX._live.add(me);
  const off = () => { stop(); io.disconnect(); MX._live.delete(me); }; off.S = S; return off;
}
// 矢印キーで選ぶ並び（ラジオ・タブ）。選ばれた1つだけが Tab キーで止まる
function rove(btns, attr, on){
  const mark = (i) => btns.forEach((b, j) => { b.setAttribute(attr, j === i); b.tabIndex = j === i ? 0 : -1; });
  btns.forEach((b, i) => { b.onclick = () => on(i); b.onkeydown = (e) => { const d = { ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1 }[e.key], j = e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : d ? (i + d + btns.length) % btns.length : -1; if (j < 0) return; e.preventDefault(); btns[j].focus(); on(j); }; });
  return mark;
}
const canvas = (cv, w, h) => { const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; const g = cv.getContext('2d'); g.scale(d, d); return g; };
const cyc = (u) => u - Math.sin(TAU * u) / TAU;   // サイクロイド曲線：出だしも止まり際も、加速度が0から始まって0で終わる

/* ================= 1. 絞り羽根 ================= */
const SKY = {};
function sky(k){   // 望遠鏡の像を計算で描く（360×360）
  if (SKY[k]) return SKY[k];
  const N = 360, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), D = im.data, R = rng(7 + k), put = (i, r, gg, b) => { D[i] = r; D[i + 1] = gg; D[i + 2] = b; D[i + 3] = 255; };
  if (k === 0){   // 月：高さの地図を作り、横からの光で陰を付ける
    const H = new Float32Array(N * N), rad = N * .425;
    for (let n = 0; n < 900; n++){ const r = 1.2 + Math.pow(R(), 9) * 21, a = R() * TAU, q = Math.sqrt(R()) * rad * .98, cx = N / 2 + Math.cos(a) * q, cy = N / 2 + Math.sin(a) * q, f = Math.sqrt(Math.max(.08, 1 - q * q / rad / rad)), ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(r * 1.6);
      for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++){ const X = Math.round(cx + x), Y = Math.round(cy + y); if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const u = (x * ca + y * sa) / f, v = -x * sa + y * ca, d = Math.hypot(u, v) / r; if (d < 1.5) H[Y * N + X] += r * .12 * (d < 1 ? (d * d * 1.5 - 1.1) : .4 * Math.pow((1.5 - d) * 2, 2)); } }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){ const i = y * N + x, X = (x - N / 2) / rad, Y = (y - N / 2) / rad, r2 = X * X + Y * Y; if (r2 > 1){ const gl = 14 * Math.exp(-(Math.sqrt(r2) - 1) * 16) * clamp(X + .6); put(i * 4, 6 + gl, 8 + gl, 13 + gl); continue; }
      const Z = Math.sqrt(1 - r2), hx = H[i + 1] - H[i - 1] || 0, hy = H[i + N] - H[i - N] || 0; let nx = X - hx * .55, ny = Y - hy * .55, nz = Z; const L = Math.hypot(nx, ny, nz), sun = (nx * .93 + ny * -.12 + nz * .22) / L, mare = clamp(.5 + fbm(X * 1.5 + 5.3, Y * 1.5 + 2.4, Z, 4) * 2.1), al = lerp(.4, 1, mare) + fbm(X * 9, Y * 9, 4, 3) * .16, v = Math.pow(clamp(sun * 1.25), .72) * al * 235; put(i * 4, 7 + v, 8 + v * .975, 12 + v * .92); }
  } else if (k === 1){   // 土星
    const ca = Math.cos(-.36), sa = Math.sin(-.36), rp = 62, tilt = .2;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){ const i = (y * N + x) * 4, X = (x - N / 2) * ca + (y - N / 2) * sa, Y = -(x - N / 2) * sa + (y - N / 2) * ca, rr = Math.hypot(X, Y / tilt) / rp, pl = Math.hypot(X, Y / .91) / rp; let r = 7, gg = 9, b = 14;
      let ring = 0; if (rr > 1.24 && rr < 2.27){ ring = rr < 1.52 ? .3 + (rr - 1.24) * .9 : rr < 1.95 ? .95 - .1 * Math.sin(rr * 90) : rr < 2.03 ? .06 : .66 - .06 * Math.sin(rr * 130); ring *= clamp((rr - 1.24) * 22) * clamp((2.27 - rr) * 30); }
      if (pl < 1){ const z = Math.sqrt(1 - pl * pl), lat = Y / rp + z * tilt, band = .86 + .09 * Math.sin(lat * 15) + .05 * Math.sin(lat * 34 + 1), sh = Math.pow(z, .5) * band * clamp(1.05 + X / rp * .22), e = clamp((1 - pl) * 26); const rs = Math.abs(lat - .33) < .05 ? .62 : 1; r = lerp(r, 236 * sh * rs, e); gg = lerp(gg, 208 * sh * rs, e); b = lerp(b, 158 * sh * rs, e); }
      if (ring && (pl > 1 || Y > 0)){ const shade = pl > 1 && Y < 0 && X < -rp * .3 && X > -rp * 1.35 && rr < 1.9 ? .16 : 1, a = ring > .1 ? .97 : ring * 6; r = lerp(r, 226 * ring * shade, a); gg = lerp(gg, 205 * ring * shade, a); b = lerp(b, 172 * ring * shade, a); }
      put(i, r, gg, b); }
  } else { const m = k === 3; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){ const i = (y * N + x) * 4, X = (x - N / 2) / N, Y = (y - N / 2) / N; let r = 6, gg = 8, b = 14;
      if (!m){ const d = Math.hypot(X, Y), q = 92 * Math.exp(-d * 13) + 20 * Math.exp(-d * 5); r += q; gg += q * .93; b += q * .84; }
      else { const c1 = Math.cos(.62), s1 = Math.sin(.62), u = X * c1 - Y * s1, v = (X * s1 + Y * c1) / .27, d = Math.hypot(u, v), an = Math.atan2(v, u), arm = Math.sin(an * 2 + Math.log(d + .02) * 7.2), dust = 1 - .62 * clamp(arm * 1.6 - .2) * clamp((d - .07) * 9) * (v > 0 ? 1 : .55), mot = 1 + fbm(X * 16, Y * 16, 2, 4) * .55, disk = 128 * Math.exp(-d * 5.4) * dust * mot, core = 215 * Math.exp(-Math.hypot(u, v * .55) * 26); r += disk * .98 + core; gg += disk * .93 + core * .9; b += disk * 1.02 + core * .7; for (const [px, py, s] of [[.09, .1, 70], [-.2, .13, 46]]){ const q = 170 * Math.exp(-Math.hypot(X - px, Y - py) * s); r += q; gg += q * .93; b += q * .8; } }
      put(i, r, gg, b); } }
  g.putImageData(im, 0, 0);
  const star = (x, y, r, a, col) => { const q = g.createRadialGradient(x, y, 0, x, y, r * 3); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(.25, `rgba(${col},${a * .75})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); };
  g.globalCompositeOperation = 'lighter'; const cols = ['255,214,170', '200,218,255', '255,240,222'];
  if (k === 2) for (let i = 0; i < 1500; i++){ const q = 6 + Math.pow(R(), 2.6) * 170, a = R() * TAU; star(N / 2 + Math.cos(a) * q * .98, N / 2 + Math.sin(a) * q, .5 + Math.pow(R(), 9) * 1.7, .3 + R() * .6, cols[i % 3]); }
  if (k > 0) for (let i = 0; i < (k === 1 ? 14 : 90); i++) star(R() * N, R() * N, .4 + Math.pow(R(), 8) * 1.6, .25 + R() * .6, cols[i % 3]);
  return SKY[k] = c;
}
const IRIS = `
<div class="scope"><canvas aria-hidden="true"></canvas></div>
<div class="side">
  <p class="org">霧ヶ原天文台　土曜の観望会</p>
  <p class="ttl">接眼鏡をのぞく</p>
  <div class="list" role="radiogroup" aria-label="見る天体">${[['月', '月齢 6.6', '19:00'], ['土星', '環の傾き 小', '19:40'], ['球状星団 M15', 'ペガスス座', '20:20'], ['アンドロメダ銀河', '約250万光年', '21:00']].map(([a, b, c]) => `<button type="button" role="radio"><b>${a}</b><small>${b}</small><time>${c}</time></button>`).join('')}</div>
  <label class="stop"><span>絞り</span><input type="range" min="0" max="100" value="0"><output></output></label>
  <button type="button" class="book" aria-pressed="false"></button>
</div>`;
function iris(el){ return app(el, 'iris', '天文台の観望会の予約画面', '天体は矢印キー、絞りは左右キーで変えられます。', IRIS, (S) => {
  const sc = $(S.box, '.scope'), cv = $(sc, 'canvas'), W = Math.min(sc.clientWidth, sc.clientHeight), g = canvas(cv, W, W), Ro = W / 2 - 2, Rv = Ro * .8, radios = $$(S.box, '[role=radio]'), rg = $(S.box, 'input'), out = $(S.box, 'output'), book = $(S.box, '.book');
  // 羽根：支点は半径 Rp の輪の上。支点を中心に θ 回すと、羽根の円い縁の中心が 2·Rp·sin(θ/2) だけ中心から離れ、穴が縮む
  const n = 9, Rp = Rv * 1.08, thMax = 2 * Math.asin(Rv / (2 * Rp)) , st = { th:.5 * thMax, cur:0, show:0, foc:1, rest:[.34, .06, .1, .06], booked:-1 };
  const hole = (th) => Rv - 2 * Rp * Math.sin(th / 2), thOf = (k) => 2 * Math.asin(clamp(1 - k) * Rv / (2 * Rp)), fno = (th) => 10 * Rv / Math.max(hole(th), Rv * .16);
  const mark = rove(radios, 'aria-checked', (i) => pick(i));
  const times = ['19:00', '19:40', '20:20', '21:00'], label = () => { const on = st.booked === st.cur; book.textContent = on ? `${times[st.cur]} の回を予約しました` : `${times[st.cur]} の回を予約する`; book.setAttribute('aria-pressed', on); };
  const sync = () => { rg.value = Math.round(st.th / thMax * 125); const f = 'f/' + fno(st.th).toFixed(0); out.textContent = f; rg.setAttribute('aria-valuetext', f); };
  function pick(i){ if (i === st.cur && S.t > 0) return; st.cur = i; mark(i); label(); S.say(radios[i].querySelector('b').textContent + ' に切り替えました');
    const a = st.th; S.go('th', 460, (k) => { st.th = lerp(a, thMax, k); }, { ease:ease.inQuad, done(){ st.show = i; st.foc = 0; const to = thMax * st.rest[i];
      S.go('th', 980, (k) => { st.th = lerp(thMax, to, k); }, { delay:110, ease:(t) => ease.outBack(ease.inOutSine(t), .9), done:sync }); S.go('foc', 900, (k) => { st.foc = k; }, { delay:420, ease:ease.outCubic }); } }); S.kick(); }
  rg.max = 100; rg.oninput = () => { S.stop('th'); st.th = rg.value / 125 * thMax; out.textContent = 'f/' + fno(st.th).toFixed(0); rg.setAttribute('aria-valuetext', out.textContent); if (S.rm) S.kick(); };
  book.onclick = () => { st.booked = st.booked === st.cur ? -1 : st.cur; label(); S.say(book.textContent); };
  st.th = thMax * st.rest[0]; mark(0); label(); sync();
  const c0 = W / 2;
  S.draw = () => {
    if (S.busy('th')) sync(); const th = st.th, d = 2 * Rp * Math.sin(clamp(th, 0, thMax * .9995) / 2); g.clearRect(0, 0, W, W); g.save(); g.translate(c0, c0);
    // 鏡筒と、絞りの角度に合わせて回る目盛りの輪
    let q = g.createLinearGradient(-Ro, -Ro, Ro, Ro); q.addColorStop(0, '#3a4152'); q.addColorStop(.45, '#1c2230'); q.addColorStop(1, '#0f131c'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, Ro, 0, TAU); g.fill();
    g.save(); g.rotate(-.62 + th * 1.35); for (let i = 0; i < 120; i++){ g.rotate(TAU / 120); g.fillStyle = i % 5 ? 'rgba(236,230,216,.38)' : 'rgba(236,230,216,.8)'; g.fillRect(-.5, -Ro * .985, 1, i % 5 ? Ro * .035 : Ro * .06); } g.fillStyle = '#ece6d8'; g.font = `700 ${Math.max(11, W * .033)}px "JetBrains Mono",monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; ['10', '14', '18', '25', '40'].forEach((s) => { const t = thOf(10 / +s); g.save(); g.rotate(.62 - t * 1.35); g.fillText(s, 0, -Ro * .885); g.restore(); }); g.restore();
    // 像
    g.beginPath(); g.arc(0, 0, Rv, 0, TAU); g.fillStyle = '#05070b'; g.fill(); g.save(); g.clip(); const z = Rv * 2 * (1.09 - .06 * st.foc); if (st.foc < .98 && 'filter' in g) g.filter = `blur(${(1 - st.foc) * 7}px)`; g.globalAlpha = .55 + .45 * st.foc; g.drawImage(sky(st.show), -z / 2, -z / 2, z, z); g.filter = 'none'; g.globalAlpha = 1;
    // 羽根：となりどうしの縁の交点から外へ、となりの縁に沿って区切ると、互い違いに重なって見える
    if (d > .4){ const C = []; for (let i = 0; i < n; i++){ const a = i / n * TAU + th / 2 - Math.PI / 2; C.push([Math.cos(a) * d, Math.sin(a) * d, a]); }
      const E = C.map(([x, y, a]) => { const w = Math.acos(clamp(d / (2 * Rv), -1, 1)), t = a + w; return [Math.cos(t) * Rv, Math.sin(t) * Rv, t]; });   // 縁が鏡筒とぶつかる点
      const V = C.map((c, i) => { const e = C[(i + 1) % n], mx = (c[0] + e[0]) / 2, my = (c[1] + e[1]) / 2, dx = e[0] - c[0], dy = e[1] - c[1], L = Math.hypot(dx, dy), h = Math.sqrt(Math.max(0, Rv * Rv - L * L / 4)), am = Math.atan2(my, mx); return [mx - Math.cos(am) * h, my - Math.sin(am) * h]; });   // となりの縁との交点（穴の角）
      const an = (c, p) => Math.atan2(p[1] - c[1], p[0] - c[0]);
      for (let i = 0; i < n; i++){ const j = (i + 1) % n, c = C[i], e = C[j], path = (w) => { w.moveTo(...E[i]); w.arc(c[0], c[1], Rv, an(c, E[i]), an(c, V[i]), false); w.arc(e[0], e[1], Rv, an(e, V[i]), an(e, E[j]), true); w.arc(0, 0, Rv + 1, E[j][2], E[i][2], true); };
        const p = new Path2D(); path(p); const li = .5 + .5 * Math.cos(c[2] - 2.3), m = [(E[i][0] + V[i][0]) / 2, (E[i][1] + V[i][1]) / 2], q = g.createLinearGradient(E[i][0], E[i][1], V[i][0], V[i][1]); const s = (v) => `rgb(${v * .95 | 0},${v | 0},${v * 1.13 | 0})`; q.addColorStop(0, s(30 + li * 34)); q.addColorStop(.55, s(42 + li * 52)); q.addColorStop(1, s(28 + li * 26));
        g.fillStyle = q; g.fill(p); g.save(); g.clip(p);
        for (const [w, a] of [[22, .1], [13, .14], [6, .2]]){ g.strokeStyle = `rgba(0,0,0,${a})`; g.lineWidth = w; g.beginPath(); g.arc(e[0], e[1], Rv, an(e, V[i]), an(e, E[j]), true); g.stroke(); }
        g.strokeStyle = `rgba(226,232,246,${.18 + li * .42})`; g.lineWidth = 1.6; g.beginPath(); g.arc(c[0], c[1], Rv, an(c, E[i]), an(c, V[i]), false); g.stroke(); g.restore(); } }
    q = g.createRadialGradient(0, 0, Rv * .7, 0, 0, Rv); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = q; g.fillRect(-Rv, -Rv, Rv * 2, Rv * 2); g.restore();
    g.strokeStyle = '#090c12'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, Rv, 0, TAU); g.stroke();
    g.fillStyle = '#d2543f'; g.beginPath(); g.moveTo(0, -Ro * .82); g.lineTo(-Ro * .028, -Ro * .765); g.lineTo(Ro * .028, -Ro * .765); g.fill(); g.restore();
  };
  S.size(sc); S.sim = () => false; S.period = 13.2; S.auto = [[.35, () => S.tap(radios[1], () => pick(1), { x:.42 })], [3.6, () => S.tap(radios[2], () => pick(2), { x:.42 })], [6.8, () => S.tap(radios[3], () => pick(3), { x:.42 })], [10, () => S.tap(radios[0], () => pick(0), { x:.42 })]];
}); }

/* ================= 2. つり合いおもり ================= */
const CARD = (k, dir, to, rows, next) => `<div class="car" data-k="${k}" role="tabpanel" id="${P}-cb-${k}" aria-label="${dir}の時刻"><i class="hook"></i><div class="in"><p class="to"><b>${dir}</b>${to}</p><ul>${rows.map(([t, s]) => `<li><time>${t}</time><span>${s}</span></li>`).join('')}</ul></div><div class="wt"><b>${dir}</b><span>次は <time>${next}</time></span></div></div>`;
const CABLE = `
<div class="info"><p class="org">白樺高原ケーブル</p><p class="ttl">10時台の<br>のりば案内</p>
  <div class="seg" role="tablist" aria-label="向き"><button type="button" role="tab" aria-controls="${P}-cb-0">上り</button><button type="button" role="tab" aria-controls="${P}-cb-1">下り</button></div>
  <svg class="slope" viewBox="0 0 220 104" aria-hidden="true"><path class="mt" d="M0 104 L14 95 L88 63 L130 44 L204 11 L220 5 V104Z"/><path class="rail" d="M14 90 L88 57 M130 38 L204 5"/><path class="rail" d="M88 57 C98 46 112 40 130 38 M88 57 C106 55 120 49 130 38"/><circle class="c a" r="6"/><circle class="c b" r="6"/></svg></div>
<div class="rig"><svg class="whl" aria-hidden="true"></svg><i class="rope"></i><i class="rope"></i>
${CARD(0, '上り', '山頂ゆき', [['10:05', '乗車中'], ['10:20', '空席 18'], ['10:35', '空席 42'], ['10:50', '空席 60']], '10:20')}${CARD(1, '下り', 'ふもとゆき', [['10:05', '乗車中'], ['10:20', '空席 7'], ['10:35', '空席 31'], ['10:50', '空席 55']], '10:20')}</div>`;
function cable(el){ return app(el, 'cable', 'ケーブルカーの時刻案内', '左右キーで上り・下りを入れ替えられます。', CABLE, (S) => {
  const rig = $(S.box, '.rig'), cars = $$(rig, '.car'), ropes = $$(rig, '.rope'), whl = $(rig, '.whl'), tabs = $$(S.box, '[role=tab]'), dots = $$(S.box, '.c');
  const W = rig.clientWidth, H = rig.clientHeight, R = W / 4 - (W > 400 ? 6 : 0), cy = -R * .16, cx = W / 2 - (W > 400 ? 16 : 0), cw = Math.min(W / 2 - (W > 400 ? 30 : 14), 300), pk = 62, ch = cars[0].offsetHeight, lo = H - ch - 18, hi = pk - ch, mid = (lo + hi) / 2, half = (lo - hi) / 2;
  whl.setAttribute('viewBox', `${-R - 14} ${-R - 14} ${2 * R + 28} ${2 * R + 28}`); Object.assign(whl.style, { width:2 * R + 28 + 'px', height:2 * R + 28 + 'px', left:cx - R - 14 + 'px', top:cy - R - 14 + 'px' });
  whl.innerHTML = `<g><circle r="${R}" class="r1"/><circle r="${R - 9}" class="r2"/><circle r="${R * .2}" class="hub"/>${[...Array(8)].map((_, i) => `<path class="sp" transform="rotate(${i * 45})" d="M${-R * .035} ${-R * .18} L${-R * .055} ${-R + 9} H${R * .055} L${R * .035} ${-R * .18}Z"/>`).join('')}<circle r="${R * .07}" class="pin"/><circle cy="${-R * .84}" r="4" class="mk"/></g>`;
  const G = whl.firstChild; cars.forEach((c, i) => { c.style.width = cw + 'px'; c.style.left = cx + (i ? R : -R) - cw / 2 + 'px'; ropes[i].style.left = cx + (i ? R : -R) - 2 + 'px'; });
  const st = { p:-1, cur:0, bob:0, bv:0, last:-1 };   // p：-1 は上りが下（読む位置）、+1 は下りが下
  const mark = rove(tabs, 'aria-selected', (i) => call(i));
  const aria = () => cars.forEach((c, i) => { c.inert = i !== st.cur; c.classList.toggle('on', i === st.cur); });
  function call(i){ if (i === st.cur) return; st.cur = i; mark(i); aria(); S.say((i ? '下り' : '上り') + 'の時刻を表示しています'); const a = st.p, b = i ? 1 : -1, d = Math.abs(b - a) / 2;
    S.go('p', 520 + 1080 * d, (k) => { st.p = lerp(a, b, k); }, { ease:cyc, delay:110, done(){ st.bv += (b > a ? 1 : -1) * 34; } }); S.kick(); }
  cars.forEach((c, i) => c.onclick = () => call(i));
  S.sim = (dt) => { const w = TAU * 2.6; for (let i = 0; i < 4; i++){ st.bv += (-w * w * st.bob - 2 * .16 * w * st.bv) * dt / 4; st.bob += st.bv * dt / 4; } return Math.abs(st.bv) > .3 || Math.abs(st.bob) > .05; };
  const along = (u, side) => { const A = [14, 90], B = [88, 57], C = [130, 38], D = [204, 5]; if (u < .39){ const k = u / .39; return [lerp(A[0], B[0], k), lerp(A[1], B[1], k)]; } if (u > .61){ const k = (u - .61) / .39; return [lerp(C[0], D[0], k), lerp(C[1], D[1], k)]; } const k = (u - .39) / .22, b = Math.sin(Math.PI * k) * 6 * side; return [lerp(B[0], C[0], k) - b * .45, lerp(B[1], C[1], k) - b]; };
  S.draw = () => { const y0 = mid - half * st.p, y1 = mid + half * st.p, ys = [y0 + st.bob, y1 - st.bob * .6]; cars.forEach((c, i) => { c.style.transform = `translateY(${ys[i]}px)`; ropes[i].style.height = Math.max(0, ys[i] + 4) + 'px'; });
    G.setAttribute('transform', `rotate(${(half * st.p + st.bob) / R * 180 / Math.PI})`); const u = (1 - st.p) / 2; dots.forEach((d, i) => { const [x, y] = along(clamp(i ? u : 1 - u), i ? -1 : 1); d.setAttribute('cx', x); d.setAttribute('cy', y); }); };
  S.size(rig); mark(0); aria(); S.period = 7.6; S.auto = [[.5, () => S.tap(tabs[1], () => call(1), { x:.88, y:.8 })], [4.3, () => S.tap(tabs[0], () => call(0), { x:.88, y:.8 })]];
}); }

/* ================= 3. はずみ車つきの選局つまみ ================= */
const ST = [[78.4, 'みなとFM', '港の朝市'], [81.6, '高原FM', '山の天気'], [84.2, 'ラジオえんぴつ', '朗読の時間'], [87.9, '夜の電波室', '弦楽四重奏'], [91.5, '川辺FM', '通勤ジャズ']], F0 = 76, F1 = 95;
const TUNER = `
<div class="top"><div class="read"><p class="mhz"><b></b><span>MHz</span></p><p class="nm"></p></div><canvas class="wave" aria-hidden="true"></canvas></div>
<canvas class="scale" aria-hidden="true"></canvas>
<div class="keys" role="group" aria-label="登録した放送局">${ST.map((s, i) => `<button type="button" aria-pressed="false"><small>${i + 1}</small>${s[1]}</button>`).join('')}</div>
<div class="well"><div class="knob" role="slider" tabindex="0" aria-label="周波数" aria-valuemin="${F0}" aria-valuemax="${F1}"><i class="grip"></i><i class="cap"></i><i class="dim"></i></div></div>`;
function tuner(el){ return app(el, 'tuner', 'ラジオの選局画面', 'つまみを回す・はじく。矢印キーで0.1、PageUp / PageDown で1.0ずつ。', TUNER, (S) => {
  const knob = $(S.box, '.knob'), grip = $(S.box, '.grip'), dim = $(S.box, '.dim'), num = $(S.box, '.mhz b'), nm = $(S.box, '.nm'), keys = $$(S.box, '.keys button'), sc = $(S.box, '.scale'), wv = $(S.box, '.wave');
  const W = sc.clientWidth, H = sc.clientHeight, g = canvas(sc, W, H), w = wv.clientWidth, h = wv.clientHeight, q = canvas(wv, w, h), PX = Math.max(44, W / 7.5), PER = 2;   // つまみ1回転で 2MHz
  const st = { f:78.4, v:0, to:null, drag:false, last:'', ph:0 }, R = rng(5), nz = new Float32Array(220); let nt = 0;
  const near = () => ST.reduce((a, s, i) => Math.abs(s[0] - st.f) < Math.abs(ST[a][0] - st.f) ? i : a, 0);
  const seek = (f) => { st.to = clamp(Math.round(f * 10) / 10, F0, F1); S.kick(); };
  S.sim = (dt) => {
    if (S.t - nt > .05){ nt = S.t; for (let i = 0; i < nz.length; i++) nz[i] = R() * 2 - 1; } if (!S.rm) st.ph += dt;
    if (st.drag) return true;
    const n = 4, k = dt / n; for (let i = 0; i < n; i++){ let a;
      if (st.to != null){ a = 90 * (st.to - st.f) - 17 * st.v; if (Math.abs(st.to - st.f) < .002 && Math.abs(st.v) < .02){ st.f = st.to; st.v = 0; st.to = null; st.set = true; break; } }
      else if (st.set){ st.v = 0; break; }   // キーで決めた所からは、くぼみに引き戻さない
      else { const s = ST[near()][0], u = (st.f - s) / .26, e = Math.exp(-u * u); a = -(.85 + 13 * e) * st.v - 95 * .26 * u * e;   // 軸の摩擦＋放送局のくぼみ（近いと引き込まれ、ばねで少し揺れて止まる）
        if (Math.abs(st.v) < .3 && e < .02){ const r = Math.round(st.f * 10) / 10; a += (r - st.f) * 240 - 18 * st.v; } if (Math.abs(st.v) < .01 && Math.abs(a) < .05) st.v = 0; }
      st.v = clamp(st.v + a * k, -13, 13); st.f += st.v * k; if (st.f < F0 || st.f > F1){ st.f = clamp(st.f, F0, F1); st.v *= -.25; } }
    return Math.abs(st.v) > .004 || st.to != null;
  };
  S.draw = () => {
    const i = near(), sig = Math.exp(-Math.pow((st.f - ST[i][0]) / .13, 2)), f = st.f.toFixed(1), ang = (st.f - F0) / PER * 360; grip.style.transform = dim.style.transform = `rotate(${ang}deg)`;
    num.textContent = f; nm.textContent = sig > .5 ? ST[i][1] + '　' + ST[i][2] : '放送なし'; nm.classList.toggle('off', sig <= .5); keys.forEach((b, j) => b.setAttribute('aria-pressed', j === i && sig > .5));
    const tx = f + 'メガヘルツ ' + (sig > .5 ? ST[i][1] : '放送なし'); if (tx !== st.last){ st.last = tx; knob.setAttribute('aria-valuenow', f); knob.setAttribute('aria-valuetext', tx); }
    // 目盛り：針は固定で、帯が流れる。両端は円筒の胴を回り込むように縮む
    g.clearRect(0, 0, W, H); const c = W / 2, rad = W * .56, at = (m) => { const a = (m - st.f) * PX / rad; return Math.abs(a) < 1.5 ? [c + Math.sin(a) * rad, Math.cos(a)] : null; }; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    for (let m = Math.floor((st.f - 9) * 10); m <= (st.f + 9) * 10; m++){ const mh = m / 10; if (mh < F0 || mh > F1) continue; const p = at(mh); if (!p || p[0] < -20 || p[0] > W + 20) continue; const L = m % 10 === 0 ? 30 : m % 5 === 0 ? 20 : 11; g.globalAlpha = .25 + .75 * p[1]; g.fillStyle = '#2a251c'; g.fillRect(p[0] - .75 * p[1], H - 14 - L, (m % 10 ? 1.2 : 2) * p[1], L); if (m % 10 === 0){ g.font = `600 ${17}px Bahnschrift,"DIN Alternate","Noto Sans JP",sans-serif`; g.fillText(mh, p[0], H - 52); } }
    ST.forEach((s, j) => { const p = at(s[0]); if (!p) return; g.globalAlpha = .25 + .75 * p[1]; g.fillStyle = '#2a251c'; g.beginPath(); g.arc(p[0], H - 8, 3.2, 0, TAU); g.fill(); g.font = `700 13px "Noto Sans JP",sans-serif`; g.fillText(s[1], p[0], 24); g.fillRect(p[0] - .5, 30, 1, H - 100); }); g.globalAlpha = 1;
    g.fillStyle = 'rgba(80,40,10,.16)'; g.fillRect(c + 2, 32, 3, H); g.fillStyle = '#d8401b'; g.fillRect(c - 1.25, 32, 2.5, H);
    // 受信の波形：局に合うほど雑音が消えて、番組の波になる
    q.clearRect(0, 0, w, h); q.strokeStyle = '#2a251c'; q.lineWidth = 1.6; q.lineJoin = 'round'; q.beginPath(); for (let x = 0; x <= w; x += 2){ const u = x / w, e = Math.sin(Math.PI * u), t = st.ph, pr = Math.sin(u * 30 + t * 5) * (.55 + .45 * Math.sin(u * 7 - t * 2.1 + i)) * .8 + Math.sin(u * 61 - t * 3) * .16, no = nz[(x / 2 | 0) % nz.length] * .62, y = h / 2 + lerp(no, pr, sig) * e * h * .42; x ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke();
  };
  // 回す：中心から見た指の角度の差だけ進める。速さはならして覚え、離したら車のはずみにする
  let a0 = 0, tm = 0; const ang = (e) => { const r = knob.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  knob.onpointerdown = (e) => { knob.setPointerCapture(e.pointerId); st.drag = true; st.to = null; st.set = false; st.v = 0; a0 = ang(e); tm = performance.now(); };
  knob.onpointermove = (e) => { if (!st.drag) return; const a = ang(e); let d = a - a0; d -= TAU * Math.round(d / TAU); a0 = a; const n = performance.now(), df = d / TAU * PER, dt = Math.max(.004, (n - tm) / 1000); tm = n; st.f = clamp(st.f + df, F0, F1); st.v = lerp(st.v, df / dt, .35); if (S.rm) S.draw(); };
  const up = () => { if (!st.drag) return; st.drag = false; if (performance.now() - tm > 90) st.v = 0; S.kick(); }; knob.onpointerup = knob.onpointercancel = up;
  knob.addEventListener('wheel', (e) => { if (document.activeElement !== knob) return; e.preventDefault(); st.to = null; st.set = false; st.v += Math.sign(e.deltaY) * -1.1; S.kick(); }, { passive:false });
  knob.onkeydown = (e) => { const b = st.to ?? st.f, k = { ArrowRight:b + .1, ArrowUp:b + .1, ArrowLeft:b - .1, ArrowDown:b - .1, PageUp:b + 1, PageDown:b - 1, Home:F0, End:F1 }[e.key]; if (k == null) return; e.preventDefault(); seek(k); };
  keys.forEach((b, i) => b.onclick = () => { seek(ST[i][0]); S.say(ST[i][1] + ' ' + ST[i][0] + 'メガヘルツ'); });
  S.size(sc, wv); S.period = 9; S.auto = [[.3, () => S.tap(knob, () => { st.to = null; st.set = false; const x = st.f; S.go('fl', 260, (k) => { st.drag = true; st.f = x + .55 * k; }, { ease:ease.inQuad, done(){ st.drag = false; st.v = 5.6; } }); }, { x:.78, y:.3 })], [5.2, () => S.tap(keys[0], () => seek(78.4), { x:.86, y:.75 })]];
  S.taken = () => { if (S.busy('fl')){ S.stop('fl'); st.drag = false; } };
}); }

/* ================= 4. つめ車の点検手順 ================= */
const CHK = [['係船索のすり切れ', '目視'], ['消火ホースの圧', '0.7 MPa'], ['救命胴衣の数', '48 着'], ['船底弁を閉じる', '2 か所'], ['無線の送受信', '3 回'], ['かじを左右いっぱいに', '各 35°'], ['主機の油圧', '0.4 MPa'], ['乗船人数の照合', '名簿']];
const RATCHET = `
<div class="desk"><p class="org">定期船 ちどり丸</p><p class="ttl">出航前の点検</p><p class="cnt"><b>0</b><span>／ ${CHK.length} 済み</span></p>
  <button type="button" class="go"><span>確認した</span></button><button type="button" class="undo"><i></i><span>長押しで1つ戻す</span></button></div>
<svg class="mech" aria-hidden="true"></svg>
<div class="view"><ol>${CHK.map(([a, b], i) => `<li><i>${i + 1}</i><b>${a}</b><span>${b}</span></li>`).join('')}<li class="end"><b>出航できます</b></li></ol></div>`;
function ratchet(el){ return app(el, 'ratchet', '船の出航前点検の画面', '「確認した」は Enter、戻すときは Space を長押し。', RATCHET, (S) => {
  const ol = $(S.box, 'ol'), li = $$(ol, 'li'), cnt = $(S.box, '.cnt b'), go = $(S.box, '.go'), un = $(S.box, '.undo'), bar = $(un, 'i'), sv = $(S.box, '.mech'), H = sv.clientHeight, W = sv.clientWidth, p = li[0].offsetHeight, L = Math.round(H * .42), N = CHK.length, D = 17, X = W - 26;
  // s：棚（ラック）が上がった段数　a：止め爪が押しのけられた量　r：送り棒の高さ　b：送り爪の押しのけ
  const st = { n:2, s:2, a:0, va:0, r:0, b:0, vb:0, hold:0, lift:0, thud:0, tv:0 }, fr = (x) => x - Math.floor(x + 1e-6);
  let teeth = `M${X + 26} ${-3 * p} H${X}`; for (let k = -3; k < N + 9; k++) teeth += ` L${X - D} ${(k + 1) * p - 3} L${X - D + 2} ${(k + 1) * p} H${X}`; teeth += ` H${X + 26}Z`;
  sv.setAttribute('viewBox', `0 0 ${W} ${H}`); const b0 = L + 2 * p;
  sv.innerHTML = `<g class="rack"><path d="${teeth}"/>${[...Array(N + 11)].map((_, k) => `<circle cx="${X + 12}" cy="${(k - 2.5) * p}" r="3.5"/>`).join('')}</g><rect class="body" x="${X - 74}" y="${L + 8}" width="34" height="${p * 2.35}" rx="4"/><rect class="rod" x="${X - 64}" width="14" rx="3"/><path class="arm"/><g class="pw push"><path d="M0 -9 A9 9 0 1 0 6 7 L53 -26 L54 -36 L48 -36Z"/><circle r="3.4"/></g><g class="pw keep"><path d="M0 -9 A9 9 0 1 0 6 7 L53 -26 L54 -36 L48 -36Z"/><circle r="3.4"/></g>`;
  const rack = $(sv, '.rack'), rod = $(sv, '.rod'), push = $(sv, '.push'), keep = $(sv, '.keep'), arm = $(sv, '.arm');
  const refresh = () => { cnt.textContent = st.n; li.forEach((x, i) => { x.classList.toggle('done', i < st.n); if (i === st.n) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); }); go.disabled = st.n >= N; un.disabled = st.n <= 0; };
  const next = () => { if (st.n >= N || S.busy('up') || st.hold) return; const a = st.n; st.n++; S.say(CHK[a][0] + 'を確認しました。' + (st.n < N ? '次は' + CHK[st.n][0] : '出航できます'));
    S.go('up', 300, (k) => { st.r = 1.1 * k; st.s = Math.max(st.s, a + Math.max(0, st.r - .02)); }, { ease:ease.inOutQuad, done(){ refresh();
      S.go('back', 90, (k) => { st.s = a + 1 + .08 * (1 - k); }, { ease:ease.inQuad, done(){ st.s = a + 1; st.tv = 46; } }); S.go('up', 260, (k) => { st.r = 1.1 * (1 - k); }, { delay:60, ease:ease.inOutQuad }); } }); S.kick(); };
  let wait = 0; const press = () => { if (st.n <= 0 || S.busy('up') || S.busy('fall') || st.hold) return; st.hold = 1; const a = st.lift; S.go('lift', 650 * (1 - a), (k) => { st.lift = lerp(a, 1, k); }, { ease:ease.linear, done(){ const n = st.n; st.n--; S.say(CHK[st.n][0] + 'まで戻しました'); refresh(); S.go('fall', 230, (k) => { st.s = n - k; if (k > .45) st.lift = 0; }, { ease:ease.inQuad, done(){ st.tv = 90; st.hold = 0; } }); } }); if (S.rm) wait = setTimeout(() => S.kick(), 650); };
  const rel = () => { clearTimeout(wait); if (S.busy('lift')){ S.stop('lift'); st.hold = 0; const a = st.lift; S.go('drop', 120, (k) => { st.lift = a * (1 - k); }, { ease:ease.inQuad }); S.kick(); } };
  go.onclick = next; un.onpointerdown = (e) => { un.setPointerCapture(e.pointerId); press(); }; un.onpointerup = un.onpointercancel = rel; un.oncontextmenu = (e) => e.preventDefault();
  un.onkeydown = (e) => { if ((e.key === ' ' || e.key === 'Enter')){ e.preventDefault(); if (!e.repeat) press(); } }; un.onkeyup = (e) => { if (e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); rel(); } }; un.onblur = rel;
  const claw = (x, v, min, dt) => { if (x < min) return [min, Math.max(v, 0)]; v -= 900 * dt; x += v * dt; return x <= min ? [min, v < -40 ? -v * .3 : 0] : [x, v]; };   // 爪はばねで歯に押し付けられ、歯を越えると落ちて小さく跳ねる
  S.sim = (dt) => { const c = Math.max(fr(st.s) * D, st.lift * (D + 5)); [st.a, st.va] = claw(st.a, st.va, c, dt); [st.b, st.vb] = claw(st.b, st.vb, fr(st.s - st.r + .0005 + (st.r > .02 && S.busy('up') && st.s < st.n ? .02 : 0)) * D * (st.r > .01 ? 1 : 0), dt); const w = TAU * 9; st.tv += (-w * w * st.thud - 2 * .28 * w * st.tv) * dt; st.thud += st.tv * dt; return Math.abs(st.tv) > .5 || st.a > c + .05 || st.vb !== 0; };
  S.draw = () => { const y = st.s * p - st.thud; ol.style.transform = `translateY(${L - p * .5 - y}px)`; rack.setAttribute('transform', `translate(0 ${L - y})`);
    const set = (g, yy, o) => { const len = Math.hypot(51, 36); g.setAttribute('transform', `translate(${X - 51} ${yy + 36}) rotate(${-Math.atan2(o, 36) * 57.3 * .82})`); }; set(keep, L, st.a); const ry = st.r * p; set(push, b0 - ry, st.b); rod.setAttribute('y', b0 + 24 - ry); rod.setAttribute('height', H + p * 1.4);
    const k = clamp(st.r / 1.1), by = go.offsetTop + go.offsetHeight / 2; go.style.transform = `translateY(${k * 5}px)`; const ey = b0 + 78 - ry; arm.setAttribute('d', W > 100 ? `M0 ${by + k * 5} L${X - 57} ${ey}` : '');
    bar.style.transform = `scaleX(${st.lift})`; };
  S.size($(S.box, '.view')); refresh(); S.period = 10.4; S.auto = [[.4, () => S.tap(go, next, { x:.85, y:.7 })], [2.5, () => S.tap(go, next, { x:.85, y:.7 })], [4.8, () => S.tap(un, press, { x:.85, y:.6, hold:760 })], [7.4, () => S.tap(un, press, { x:.85, y:.6, hold:760 })]];
}); }

/* ================= 5. 油圧で開くアコーディオン ================= */
const HMI = [['1号プレス', '加圧中', '', [['加圧力', 62, 45, 75, '620 kN'], ['型の温度', 48, 35, 60, '184 ℃'], ['1分あたり', 70, 55, 85, '14 回']]], ['2号プレス', '型を交換中', '', [['加圧力', 2, 45, 75, '0 kN'], ['型の温度', 21, 35, 60, '62 ℃'], ['1分あたり', 2, 55, 85, '0 回']]], ['油圧ユニット', '油温が高い', 'al', [['吐出圧', 58, 40, 70, '14.2 MPa'], ['油温', 84, 35, 65, '61 ℃'], ['油面', 64, 40, 90, '78 %']]]];
const HYD = `
<div class="acc"><p class="org">第2工場　プレス監視</p>${HMI.map(([a, b, c, r], i) => `<div class="unit"><button type="button" class="hd" id="${P}-hh-${i}" aria-expanded="false" aria-controls="${P}-hp-${i}"><i></i><b>${a}</b><span class="${c}">${b}</span></button><div class="gap" id="${P}-hp-${i}" role="region" aria-labelledby="${P}-hh-${i}"><i class="rod l"></i><i class="rod r"></i><dl>${r.map(([n, v, lo, hi, t]) => `<div class="${v > hi ? 'hi' : ''}"><dt>${n}</dt><dd><i class="band" style="left:${lo}%;width:${hi - lo}%"></i><i class="pt" style="left:${v}%"></i></dd><dd class="v">${t}</dd></div>`).join('')}</dl></div></div>`).join('')}<i class="base"></i></div>
<div class="tr"><p class="org">送り側の圧力</p><p class="p"><b></b><span>MPa</span></p><canvas aria-hidden="true"></canvas><p class="sq" aria-hidden="true"><span>圧が立つ</span><span>送る</span><span>絞る</span><span>保持</span></p></div>`;
function hydro(el){ return app(el, 'hydro', 'プレス工場の監視画面', '見出しは Tab で移り、Enter で開閉できます。', HYD, (S) => {
  const hd = $$(S.box, '.hd'), gap = $$(S.box, '.gap'), rods = gap.map(x => $$(x, '.rod')), cv = $(S.box, 'canvas'), pn = $(S.box, '.p b'), sq = $$(S.box, '.sq span'), HH = $(gap[0], 'dl').offsetHeight; gap[0].style.height = HH + 'px';
  { const a = $(S.box, '.acc'); a.style.minHeight = a.scrollHeight + 'px'; } const W = cv.clientWidth, H = cv.clientHeight, g = canvas(cv, W, H);
  const st = { h:[HH, 0, 0], u:[0, 0, 0], wait:[0, 0, 0], open:0, p:7.6, pv:0, log:[], ph:3, tl:0 };
  const aria = () => hd.forEach((b, i) => { b.setAttribute('aria-expanded', i === st.open); gap[i].inert = i !== st.open; });
  const set = (i) => { st.open = st.open === i ? -1 : i; hd.forEach((_, j) => { st.u[j] = 0; st.wait[j] = j === st.open ? .16 : .06; }); aria(); S.kick(); };
  hd.forEach((b, i) => b.onclick = () => set(i));
  const VM = HH * 2.7;   // 送りの速さ（1秒に進む画素）
  S.sim = (dt) => { let mv = false, load = 0, ph = 3; for (let i = 0; i < 3; i++){ const to = i === st.open ? HH : 0, d = Math.abs(to - st.h[i]); if (d < .15){ st.h[i] = to; st.u[i] = 0; continue; } mv = true; const up = to > 0; if (up && st.wait[i] > 0){ load = 13.5; ph = 0; } if ((st.wait[i] -= dt) > 0) continue;
      st.u[i] = Math.min(1, st.u[i] + dt / .26); const cu = lerp(.1, 1, ease.outQuad(clamp(d / (HH * .34)))), v = VM * ease.inOutSine(st.u[i]) * cu; st.h[i] += Math.sign(to - st.h[i]) * Math.min(d, v * dt); if (up){ ph = d < HH * .34 ? 2 : 1; load = ph === 2 ? 9.5 + (1 - cu) * 2.6 : 13; } else if (!load) load = 4.4; }
    const tp = load || (st.open < 0 ? 2.4 : 7.6), w = TAU * 2.4; st.pv += (w * w * (tp - st.p) - 2 * .62 * w * st.pv) * dt; st.p += st.pv * dt; st.ph = st.open < 0 && !mv ? -1 : ph; st.tl += dt; if (st.tl > 1 / 30){ st.tl = 0; st.log.push(st.p + noise(S.t * 7) * .09); if (st.log.length > 170) st.log.shift(); } return mv || Math.abs(st.pv) > .05; };
  for (let i = 0; i < 170; i++) st.log.push(7.6 + noise(i * .23) * .09);
  S.draw = () => { gap.forEach((x, i) => { x.style.height = st.h[i] + 'px'; x.style.visibility = st.h[i] < 1 ? 'hidden' : ''; }); pn.textContent = st.p.toFixed(1); sq.forEach((s, i) => s.classList.toggle('on', i === st.ph));
    g.clearRect(0, 0, W, H); const Y = (v) => H - 6 - (v / 16) * (H - 12); g.fillStyle = '#dcdfdf'; g.fillRect(0, Y(9), W - 34, Y(6) - Y(9)); g.font = '12px "JetBrains Mono",monospace'; g.textAlign = 'right'; g.textBaseline = 'middle'; [0, 5, 10, 15].forEach(v => { g.fillStyle = '#a5abac'; g.fillRect(0, Y(v), W - 34, 1); g.fillStyle = '#3f4748'; g.fillText(v, W, Y(v)); });
    g.strokeStyle = '#1b2022'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); st.log.forEach((v, i) => { const x = i / 169 * (W - 40); i ? g.lineTo(x, Y(v)) : g.moveTo(x, Y(v)); }); g.stroke(); g.fillStyle = '#1b2022'; g.beginPath(); g.arc(W - 40, Y(st.log[st.log.length - 1]), 4, 0, TAU); g.fill(); };
  S.size(cv); aria(); S.period = 9; S.auto = [[.4, () => S.tap(hd[2], () => set(2), { x:.6 })], [3.4, () => S.tap(hd[1], () => set(1), { x:.6 })], [6.4, () => S.tap(hd[0], () => set(0), { x:.6 })]];
}); }

/* ================= 6. 輪転機で送られる速報 ================= */
const NEWS = [['港の跳ね橋、40年ぶりに塗り替えへ', '地域'], ['市民オーケストラ、新しい本拠地で初の公演', '文化'], ['早場米の検査はじまる　一等米が9割', '農業'], ['灯台の一般公開、来月から夜も', '観光'], ['中学生が作った時刻表、駅に掲示', '学校'], ['冬の味覚市、朝6時から整理券', '催し'], ['路面電車の新型車両、試運転はじまる', '交通'], ['古い活版の活字、図書館に寄贈', '文化'], ['川の水位計を12か所に増設', '防災']];
const PRESS = `
<div class="web" aria-hidden="true"><i class="rl t"><b></b></i><i class="rl b"><b></b></i></div><div class="paper"><div class="bend" aria-hidden="true"></div><ul aria-label="速報の一覧"></ul></div>
<div class="desk"><p class="org">潮見日報　速報デスク</p><p class="ttl">第<b></b>刷</p>
<svg class="reg" viewBox="-70 -70 140 140" aria-hidden="true"><circle r="66" fill="#fff"/><g class="y"><path d="M-54 0H54M0 -54V54"/><circle r="28"/></g><g class="m"><path d="M-54 0H54M0 -54V54"/><circle r="28"/></g><g class="c"><path d="M-54 0H54M0 -54V54"/><circle r="28"/></g><g class="k"><path d="M-54 0H54M0 -54V54"/><circle r="28"/></g><circle r="66" class="rim"/></svg>
<p class="rs"><b></b></p><button type="button" class="run">新着3本を刷る</button></div>`;
function press(el){ return app(el, 'press', '新聞社の速報デスクの画面', '「新着3本を刷る」は Enter。記事は Tab で移れます。', PRESS, (S) => {
  const pp = $(S.box, '.paper'), ul = $(pp, 'ul'), bend = $(pp, '.bend'), W = pp.clientWidth, H = pp.clientHeight, R = 46, RH = 66, GH = 34, BH = RH * 3 + GH, SL = 8, reg = ['c', 'm', 'y'].map(k => $(S.box, '.reg .' + k)), no = $(S.box, '.ttl b'), rs = $(S.box, '.rs b'), marks = $$(S.box, '.rl b'), run = $(S.box, '.run');
  const st = { d:0, e:0, n:11, rows:[], top:0, next:0, v:0 };   // d：送った長さ　e：版のずれ（画素）
  // 紙に並ぶ物は、紙の上の位置 q（大きいほど新しい）で覚える
  const mk = (html, h, cls) => { const li = document.createElement('li'); li.className = cls; li.style.height = h + 'px'; li.innerHTML = html; ul.append(li); const r = { li, h, q:st.top, sl:null, cls }; st.top += h; st.rows.push(r); return r; };
  const gutter = (n) => mk(`<span class="bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>第${n}刷</span>`, GH, 'gut'), story = (i, fresh) => { const [a, b] = NEWS[i % NEWS.length]; return mk(`<a href="#ui"><small>${b}</small><b>${a}</b></a>`, RH, 'sto' + (fresh ? ' fresh' : '')); };
  ul.addEventListener('click', (e) => e.preventDefault());
  gutter(10); for (let i = 0; i < 3; i++) story(st.next++); gutter(11); for (let i = 0; i < 3; i++) story(st.next++); st.d = st.top; gutter(12);
  const prof = (() => { const N = 200, a = [0]; for (let i = 0; i < N; i++){ const u = (i + .5) / N, v = u < .3 ? ease.inOutSine(u / .3) : u < .5 ? 1 : 1 - ease.inOutSine((u - .5) / .5); a.push(a[i] + v); } return (u) => { const x = u * N, i = Math.min(N - 1, x | 0); return lerp(a[i], a[i + 1], x - i) / a[N]; }; })();   // 重い胴：回り出し0.3、止まり際0.5の割合で、なめらかに
  const go = () => { if (S.busy('feed')) return; st.rows.forEach(r => r.li.classList.remove('fresh')); const old = st.rows.length; for (let i = 0; i < 3; i++) story(st.next++, true); st.n++; gutter(st.n + 1); st.fresh = st.rows.slice(old, old + 3); const a = st.d; run.setAttribute('aria-disabled', 'true'); rs.textContent = '見当を合わせています';
    S.go('feed', 1900, (k, u) => { st.d = a + BH * prof(u); st.e = 6 * Math.pow(1 - ease.inOutSine(inv(.12, .92, u)), 1.3); }, { ease:ease.linear, done(){ st.e = 0; no.textContent = st.n; rs.textContent = '見当 ±0.00 mm'; run.removeAttribute('aria-disabled'); S.say('新着3本。' + st.fresh.map(r => $(r.li, 'b').textContent).reverse().join('。')); while (st.rows.length > 14){ const r = st.rows.shift(); r.li.remove(); if (r.sl) r.sl.forEach(x => x.remove()); } } }); S.kick(); };
  run.onclick = go;
  const slices = (r) => { const n = Math.ceil(r.h / SL), a = []; for (let i = 0; i < n; i++){ const s = document.createElement('div'); s.className = 'sl'; s.style.height = r.h / n + .6 + 'px'; const c = r.li.cloneNode(true); c.style.cssText = `height:${r.h}px;transform:translateY(${-i * r.h / n}px)`; c.querySelectorAll('a').forEach(x => x.removeAttribute('href')); s.append(c); bend.append(s); a.push(s); } return a; };
  S.draw = () => {
    pp.style.setProperty('--e', st.e.toFixed(2)); const bot = H - R;
    for (const r of st.rows){ const y = R + (st.d - r.q - r.h), flat = y >= R - .5 && y + r.h <= bot + .5, off = y + r.h < R - R * 1.6 || y > bot + R * 1.6; r.li.style.visibility = flat ? '' : 'hidden'; if (flat) r.li.style.transform = `translateY(${y}px)`;
      if (flat || off){ if (r.sl){ r.sl.forEach(s => s.remove()); r.sl = null; } continue; }
      if (!r.sl) r.sl = slices(r); const n = r.sl.length, h = r.h / n;
      r.sl.forEach((s, i) => { const m = y + (i + .5) * h; let th = m < R ? (R - m) / R : m > bot ? -(m - bot) / R : 0; if (Math.abs(th) > 1.62){ s.style.display = 'none'; return; } s.style.display = ''; const c = m < R ? R : m > bot ? bot : m; s.style.transform = `translateY(${c - h / 2}px) translateZ(${-R}px) rotateX(${th * 57.2958}deg) translateZ(${R}px)`; s.style.setProperty('--s', (th > 0 ? .5 * (1 - Math.cos(th)) : .92 * (1 - Math.cos(th))).toFixed(3)); }); }
    marks.forEach((b, i) => { b.style.backgroundPositionY = 0; const a = (st.d / R) % (TAU / 6); let bg = []; for (let k = -2; k < 4; k++){ const t = a + k * TAU / 6 - TAU / 4; if (Math.cos(t) > .05) bg.push(`linear-gradient(rgba(23,22,26,.6),rgba(23,22,26,.6)) 0 ${R + Math.sin(t) * R}px / 100% ${2.2 * Math.cos(t)}px no-repeat`); } b.style.background = bg.join(',') || 'none'; });
    const e = st.e * 3.2; reg[0].setAttribute('transform', `translate(${e} ${-e * .45})`); reg[1].setAttribute('transform', `translate(${-e * .8} ${e * .7})`); reg[2].setAttribute('transform', `translate(${e * .3} ${e})`);
  };
  S.size(pp); no.textContent = st.n; rs.textContent = '見当 ±0.00 mm'; S.period = 6.4; S.auto = [[.4, () => S.tap(run, go, { x:.88, y:.7 })], [3.6, () => S.tap(run, go, { x:.88, y:.7 })]];
}); }

/* ================= 7. 掛け金がはまる並べ替え ================= */
const DRW = [['ヤマボウシ', 'Cornus kousa', 60, 150], ['ホオノキ', 'Magnolia obovata', 210, 52], ['トチノキ', 'Aesculus turbinata', 96, 48], ['ブナ', 'Fagus crenata', 238, 150], ['イタヤカエデ', 'Acer pictum', 152, 104]];
const LATCH = `
<div class="cab"><div class="post" aria-hidden="true"></div><ul aria-label="標本の引き出し。並べ替えできます">${DRW.map(([a, b]) => `<li><button type="button" aria-pressed="false"><span class="card"><b>${a}</b><em lang="la">${b}</em></span><span class="no" aria-hidden="true"></span><span class="plate" aria-hidden="true"><i class="bolt"></i><i class="turn"></i></span></button></li>`).join('')}</ul></div>
<div class="map"><p class="org">北の森 標本館</p><p class="ttl">見てまわる順</p>
<svg viewBox="0 0 300 200" aria-hidden="true"><path class="wall" d="M14 180 V14 H286 V186 H70 M44 186 H14 V180"/><path class="way"/>${DRW.map((d) => `<g transform="translate(${d[2]} ${d[3]})"><rect x="-17" y="-12" width="34" height="24"/><text y="6"></text></g>`).join('')}</svg>
<p class="len">ひと回り <b>89</b> m</p></div>`;
function latch(el){ return app(el, 'latch', '標本館の展示順を決める画面', 'ドラッグか、押してつかんで入れたい段を押す。キーは Space・上下・Esc。', LATCH, (S) => {
  const lis = $$(S.box, '.cab li'), bts = lis.map(l => $(l, 'button')), ul = $(S.box, '.cab ul'), post = $(S.box, '.post'), way = $(S.box, '.way'), tx = $$(S.box, '.map text'), len = $(S.box, '.len b'), P0 = ul.clientHeight / 5, n = 5;
  post.innerHTML = [...Array(n)].map((_, i) => `<i style="top:${(i + .5) * P0}px"></i>`).join('');
  const st = { ord:[0, 1, 2, 3, 4], held:-1, from:null, drag:null, L:0, L1:0 }, it = lis.map((_, i) => ({ y:i * P0, v:0, z:0, b:1, bv:0, ins:true, kick:0, kv:0 }));
  const route = () => { const pts = [[57, 196], ...st.ord.map(i => [DRW[i][2], DRW[i][3]]), [57, 196]]; let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return [pts, L * .12]; };
  const mapUp = (first) => { const [pts, L] = route(); way.setAttribute('d', 'M' + pts.map(p => p.join(' ')).join('L')); const T = way.getTotalLength(), a = st.L; way.style.strokeDasharray = `${T} ${T}`; if (first){ st.L = L; len.textContent = L.toFixed(0); } else S.go('way', 620, (k) => { way.style.strokeDashoffset = T * (1 - k); st.L = lerp(a, L, k); len.textContent = st.L.toFixed(0); }, { ease:ease.inOutCubic }); };
  const names = () => st.ord.forEach((id, i) => { $(lis[id], '.no').textContent = i + 1; tx[id].textContent = i + 1; bts[id].setAttribute('aria-label', `${DRW[id][0]}、${i + 1}番目`); });
  const pick = (id) => { if (st.held >= 0) drop(); st.held = id; st.from = [...st.ord]; it[id].ins = false; bts[id].setAttribute('aria-pressed', 'true'); S.say(DRW[id][0] + 'をつかみました。上下キーで動かします'); S.kick(); };
  const move = (id, to) => { to = clamp(to, 0, n - 1); const a = st.ord.indexOf(id); if (a === to) return; st.ord.splice(a, 1); st.ord.splice(to, 0, id); names(); mapUp(); S.say(`${to + 1}番目`); };
  const drop = () => { const id = st.held; if (id < 0) return; st.held = -1; st.drag = null; it[id].ins = true; bts[id].setAttribute('aria-pressed', 'false'); S.say(`${DRW[id][0]}を${st.ord.indexOf(id) + 1}番目にはめました`); S.kick(); };
  S.sim = (dt) => { let mv = false; const m = 4, h = dt / m;
    it.forEach((o, id) => { const slot = st.ord.indexOf(id) * P0, held = st.held === id, open = o.b < .5;
      for (let q = 0; q < m; q++){
        let to = slot; if (held && st.drag != null){ const u = st.drag / P0, r = Math.round(u), f = u - r; to = (r + f * (.35 + 1.3 * Math.abs(f))) * P0; }   // 受け金の近くでは吸い寄せられ、離れるには少し力がいる
        const w = held && st.drag != null ? 60 : o.ins && !open ? 34 : 24, z = held && st.drag != null ? 1 : .82; o.v += (w * w * (to - o.y) - 2 * z * w * o.v) * h; o.y += o.v * h;
        const dep = held ? 1 : o.ins && Math.abs(o.y - slot) < 9 ? 0 : o.ins && open ? 1 : 0; o.z += (dep - o.z) * (1 - Math.exp(-h * (dep ? 22 : 15)));
        // ボルト：枠に当たっている間は半分引っ込んだまま。奥まで入った瞬間に、ばねで一気に飛び出す
        const go = held ? 0 : o.z > .14 ? Math.min(o.b, .3) : 1, k = go > o.b && !held ? 95 : 40; o.bv += (k * k * (go - o.b) - 2 * (go === 1 ? .34 : .9) * k * o.bv) * h; const was = o.b; o.b += o.bv * h; if (was < .97 && o.b >= .97 && go === 1 && o.wasOut !== 1){ o.wasOut = 1; it.forEach((e, j) => { const s = Math.abs(st.ord.indexOf(j) - st.ord.indexOf(id)); e.kv += (s ? 60 / s : 130); }); } if (o.b < .4) o.wasOut = 0;
        o.kv += (-90 * 90 * o.kick - 2 * .25 * 90 * o.kv) * h; o.kick += o.kv * h; }
      if (Math.abs(o.v) > 1 || Math.abs(o.kv) > 1 || Math.abs(o.bv) > .05 || (o.z > .01 && !held)) mv = true; }); return mv; };
  S.draw = () => it.forEach((o, id) => { const l = lis[id], z = o.z; l.style.transform = `translate(${-14 * z + o.kick}px, ${o.y}px) scale(${1 + .018 * z})`; l.style.zIndex = z > .03 ? 3 : 1; l.style.setProperty('--z', z.toFixed(3)); const b = l._b || (l._b = $(l, '.bolt')), t = l._t || (l._t = $(l, '.turn')); b.style.transform = `translateX(${(o.b - 1) * 20}px)`; t.style.transform = `rotate(${(1 - o.b) * 90}deg)`; });
  bts.forEach((b, id) => { let y0 = 0, s0 = 0, on = false;
    let y1 = 0; b.onpointerdown = (e) => { if (e.button) return; if (st.held >= 0){ if (st.held !== id) move(st.held, st.ord.indexOf(id)); drop(); return; } y1 = 0; b.setPointerCapture(e.pointerId); on = true; y0 = e.clientY; pick(id); s0 = it[id].y; st.drag = s0; };
    b.onpointermove = (e) => { if (!on) return; y1 = Math.max(y1, Math.abs(e.clientY - y0)); st.drag = clamp(s0 + e.clientY - y0, -P0 * .3, P0 * (n - .7)); move(id, Math.round(st.drag / P0)); if (S.rm){ S.kick(); } };
    b.onpointerup = b.onpointercancel = () => { if (on){ on = false; if (y1 < 5) st.drag = null; else drop(); } };   // 動かさずに離したら、つかんだまま（次に押した段へはめる）
    b.onkeydown = (e) => { const i = st.ord.indexOf(id), h = st.held === id; if (e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); if (!e.repeat) h ? drop() : pick(id); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); const d = e.key === 'ArrowDown' ? 1 : -1; if (h){ move(id, i + d); S.kick(); } else { const j = st.ord[clamp(i + d, 0, n - 1)]; bts[j].focus(); } } else if (e.key === 'Escape' && h){ st.ord = st.from; names(); mapUp(); drop(); } };
    b.onblur = () => { if (st.held === id && !on) drop(); }; });
  S.size(ul); names(); mapUp(true);
  const demo = (id, to) => () => S.tap($(lis[id], '.no'), () => { pick(id); const y = it[id].y, y1 = to * P0, gx = 0; st.drag = y; S.stop('press'); const r = $(lis[id], '.no').getBoundingClientRect(), b = S.box.getBoundingClientRect(), x = r.left - b.left + r.width / 2, yy = r.top - b.top + r.height / 2; S.go('drag', 1150, (k) => { st.drag = lerp(y, y1, k); S.ghost(x, yy + st.drag - y, 1, .8); move(id, Math.round(st.drag / P0)); }, { delay:260, ease:ease.inOutQuad, done(){ S.after('rel', 160, () => { drop(); S.go('ghost', 400, (k) => S.ghost(x, yy + y1 - y, 1 - k, 1)); }); } }); });
  S.taken = () => { ['drag', 'rel'].forEach(k => S.stop(k)); if (st.held >= 0) drop(); };
  S.period = 7.6; S.auto = [[.3, demo(1, 3)], [4.1, demo(1, 1)]];
}); }

/* ================= 8. 転てつ機で分かれる経路 ================= */
const WAY = [['鉄道便', '翌々日', '12月25日 9:00', '18,400円', '3.1 kg', ['汐見港', '中原操車場', '北口貨物駅']], ['トラック便', '翌日', '12月24日 14:00', '26,900円', '11.8 kg', ['汐見港', '中原の配送所', '北口3丁目']], ['内航船便', '5日後', '12月28日 11:00', '9,700円', '4.4 kg', ['汐見港', '岬の沖', '北浜ふ頭']]];
const POINTS = `
<div class="hd2"><p class="org">汐見港 貨物窓口</p><p class="ttl">北口まで、どの道で送りますか</p></div>
<div class="yard"><svg aria-hidden="true"></svg><div class="dest" role="tablist" aria-orientation="vertical" aria-label="送り方">${WAY.map((w, i) => `<button type="button" role="tab" id="${P}-pt-${i}" aria-controls="${P}-pp"><b>${w[0]}</b><span>${w[1]}</span></button>`).join('')}</div></div>
<div class="pan" role="tabpanel" id="${P}-pp"><div class="in"><dl><div><dt>届く日時</dt><dd class="v0"></dd></div><div><dt>運賃</dt><dd class="v1"></dd></div><div><dt>CO₂</dt><dd class="v2"></dd></div></dl><p class="via"></p></div><div class="ok"><p class="st"><i></i><span></span></p><button type="button" class="send"></button></div></div>`;
function points(el){ return app(el, 'points', '貨物の送り方を選ぶ画面', '送り方は上下キーで選べます。', POINTS, (S) => {
  const sv = $(S.box, '.yard svg'), W = sv.clientWidth, H = sv.clientHeight, tabs = $$(S.box, '[role=tab]'), pan = $(S.box, '.pan'), inn = $(pan, '.in'), v = [0, 1, 2].map(i => $(pan, '.v' + i)), via = $(pan, '.via'), stt = $(pan, '.st span'), lamp = $(pan, '.st i'), send = $(pan, '.send');
  const nar = W < 420, yy = [H / 6, H / 2, H * 5 / 6], dy = yy[1] - yy[0], x0 = nar ? 24 : 56, xA = W * (nar ? .4 : .27), xB = W * (nar ? .64 : .5), G = nar ? 28 : 60, sl = nar ? dy / (W * .3) : 1.05, dx = dy / sl, Lw = nar ? 11 : 17, xS = W * .8;
  // 分かれ道は2つ。[x, 向き（-1 上へ・+1 下へ）]。閉じている側にはすき間があり、動くレール（舌）が開いた側へ渡る
  const PT = [[xA, -1], [xB, 1]], al = Math.atan(sl), end = (i) => [PT[i][0] + G * Math.cos(al), yy[1] + PT[i][1] * G * Math.sin(al)];
  const route = (k) => k === 0 ? `M${x0} ${yy[1]}H${xA}L${xA + dx} ${yy[0]}H${W}` : k === 1 ? `M${x0} ${yy[1]}H${W}` : `M${x0} ${yy[1]}H${xB}L${xB + dx} ${yy[2]}H${W}`;
  const e0 = end(0), e1 = end(1), bed = `M${x0} ${yy[1]}H${xA} M${xA + G} ${yy[1]}H${xB} M${xB + G} ${yy[1]}H${W} M${e0} L${xA + dx} ${yy[0]}H${W} M${e1} L${xB + dx} ${yy[2]}H${W}`;
  sv.setAttribute('viewBox', `0 0 ${W} ${H}`);
  sv.innerHTML = `<g fill="none" stroke-width="${Lw}" stroke-linejoin="round"><path class="bed" d="${bed}"/><path class="lit"/></g>${PT.map(([x, s], i) => `<g class="pt" transform="translate(${x} ${yy[1]})"><path class="ghost" d="M0 0H${G - 6} M0 0L${(G - 6) * Math.cos(al)} ${s * (G - 6) * Math.sin(al)}"/><g class="tg"><rect x="0" y="${-Lw / 2}" width="${G - 5}" height="${Lw}"/><circle cx="${G - 14}" r="3"/></g><circle class="pv" r="${Lw * .82}"/><g transform="translate(0 ${-s * (nar ? 21 : 32)})"><rect class="box" x="-13" y="-9" width="26" height="18" rx="2"/><rect class="pin" x="-4" y="${s > 0 ? 5 : -13}" width="8" height="8"/><circle class="lp" r="4.4"/></g></g>`).join('')}${nar ? '' : WAY.map((w, i) => `<circle class="mid" cx="${xS}" cy="${yy[i]}" r="4.6"/><text class="mn" x="${xS}" y="${yy[i] + 27}">${w[5][1]}</text>`).join('')}<g class="wag"><rect x="-15" y="-7.5" width="30" height="15" rx="2"/><path d="M-5 -7.5V7.5M5 -7.5V7.5"/></g><rect class="sta" x="${x0 - (nar ? 20 : 46)}" y="${yy[1] - (nar ? 26 : 34)}" width="${nar ? 40 : 70}" height="${nar ? 52 : 68}"/><text x="${x0 - (nar ? 0 : 11)}" y="${yy[1] - 3}">汐見</text><text x="${x0 - (nar ? 0 : 11)}" y="${yy[1] + 15}">港</text>`;
  const wag = $(sv, '.wag'), lit = $(sv, '.lit'), tg = $$(sv, '.tg'), pin = $$(sv, '.pin'), lp = $$(sv, '.lp');
  const st = { cur:1, a:[0, 0], lock:[1, 1], flow:1, T:1, ok:true, sent:-1 }, want = (k) => [k === 0 ? 1 : 0, k === 2 ? 1 : st.a[1] > .5 && k === 0 ? 1 : 0];
  const mark = rove(tabs, 'aria-selected', (i) => pick(i)), D180 = 180 / Math.PI;
  const text = (k) => { const w = WAY[k]; v[0].textContent = w[2]; v[1].textContent = w[3]; v[2].textContent = w[4]; via.textContent = w[5].join(' → '); pan.setAttribute('aria-labelledby', `${P}-pt-${k}`); };
  const ready = (on, s) => { st.ok = on; stt.textContent = s; lamp.classList.toggle('on', on); send.setAttribute('aria-disabled', !on); send.textContent = st.sent === st.cur ? `${WAY[st.cur][0]}で受け付けました` : `${WAY[st.cur][0]}で送る`; send.classList.toggle('sent', st.sent === st.cur); };
  function pick(k){ if (k === st.cur) return; st.cur = k; mark(k); text(k); S.go('in', 260, (q) => { inn.style.transform = `translateX(${(1 - q) * -26}px)`; inn.style.opacity = .25 + .75 * q; }, { ease:ease.outCubic });
    const w = want(k), mv = [0, 1].filter(i => Math.abs(st.a[i] - w[i]) > .001), f0 = st.flow; ready(false, '道を開いています');
    ['mv0', 'mv1', 'lk', 'fl'].forEach(n => S.stop(n)); st.flow = 0;
    // ①照査が消える・鍵が抜ける → ②レールが動く → ③鍵がかかる → ④照査がつく → ⑤道に色が通る
    const l0 = [...st.lock]; S.go('lk', 150, (q) => mv.forEach(i => { st.lock[i] = l0[i] * (1 - q); }), { ease:ease.inQuad, done(){
      mv.forEach((i, n) => { const a = st.a[i]; S.go('mv' + i, 430, (q) => { st.a[i] = lerp(a, w[i], q); }, { delay:n * 120, ease:ease.inOutCubic }); });
      S.go('lk', 130, (q) => mv.forEach(i => { st.lock[i] = q; }), { delay:mv.length ? 440 + (mv.length - 1) * 120 : 0, ease:ease.inQuad, done(){ lit.setAttribute('d', route(k)); st.T = lit.getTotalLength(); lit.style.strokeDasharray = `${st.T} ${st.T}`;
        S.go('fl', 700, (q) => { st.flow = q; }, { delay:60, ease:ease.inOutQuad, done(){ ready(true, '道が開きました'); S.say(WAY[k][0] + '。' + WAY[k][2] + 'に届きます'); } }); } }); } });
    S.kick(); }
  send.onclick = () => { if (!st.ok) return; st.sent = st.sent === st.cur ? -1 : st.cur; ready(true, '道が開きました'); S.say(send.textContent); };
  lit.setAttribute('d', route(1)); st.T = lit.getTotalLength(); lit.style.strokeDasharray = `${st.T} ${st.T}`; mark(1); text(1); ready(true, '道が開きました');
  S.draw = () => { lit.style.strokeDashoffset = st.T * (1 - st.flow); lit.style.opacity = st.flow > .001 ? 1 : 0; const s = st.T * st.flow, p = lit.getPointAtLength(s), p0 = lit.getPointAtLength(Math.max(0, s - 12)); wag.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(p.y - p0.y, p.x - p0.x || 1e-3) * D180})`); wag.style.opacity = st.flow > .001 && st.flow < .999 ? 1 : 0; tg.forEach((g, i) => { const act = (i === 0 || st.cur !== 0) && st.flow > (i ? .5 : .28); g.setAttribute('transform', `rotate(${PT[i][1] * al * D180 * st.a[i]})`); g.classList.toggle('on', act); pin[i].setAttribute('transform', `translate(0 ${PT[i][1] * 8 * st.lock[i]})`); lp[i].classList.toggle('on', st.lock[i] > .98); }); tabs.forEach((t, i) => t.classList.toggle('lit', i === st.cur && st.flow > .97)); };
  S.size($(S.box, '.yard')); S.period = 9.6; S.auto = [[.3, () => S.tap(tabs[0], () => pick(0), { x:.86, y:.7 })], [3.4, () => S.tap(tabs[2], () => pick(2), { x:.86, y:.7 })], [6.6, () => S.tap(tabs[1], () => pick(1), { x:.86, y:.7 })]];
}); }

/* ================= 9. 計器の針で見る焙煎 ================= */
const ROAST = `
<div class="dial"><canvas aria-hidden="true"></canvas></div>
<div class="desk"><p class="org">丘の上焙煎所　3号釜</p><p class="now" ><b></b></p>
<div class="bar" role="progressbar" aria-label="焙煎の進み" aria-valuemin="0" aria-valuemax="100"><i></i><i></i><i></i><i></i></div>
<dl><div><dt>経過</dt><dd class="tm"></dd></div><div><dt>上がり方</dt><dd class="ror"></dd></div></dl>
<div class="fire" role="radiogroup" aria-label="火力">${['弱火', '中火', '強火'].map(x => `<button type="button" role="radio">${x}</button>`).join('')}</div>
<button type="button" class="act"></button></div>`;
function roast(el){ return app(el, 'roast', 'コーヒー焙煎の進み具合の画面', '火力は左右キー、豆の投入と排出は Enter。', ROAST, (S) => {
  const dl = $(S.box, '.dial'), cv = $(dl, 'canvas'), W = Math.min(dl.clientWidth, dl.clientHeight), g = canvas(cv, W, W), R = W / 2 - 4, now = $(S.box, '.now b'), seg = $$(S.box, '.bar i'), pb = $(S.box, '.bar'), tm = $(S.box, '.tm'), ror = $(S.box, '.ror'), fire = $$(S.box, '.fire button'), act = $(S.box, '.act');
  const TE = [262, 286, 316], K = .0021, SP = 45, st = { on:false, t:0, Tb:25, Tp:200, Te:TE[1], lv:1, x:200, v:0, dots:[], nd:0, ror:0, ck:0, ph:-1, drop:0 }, R0 = rng(11), mark = rove(fire, 'aria-checked', (i) => { st.lv = i; mark(i); S.say('火力 ' + fire[i].textContent); });
  const A = (T) => (-225 + clamp(T, -4, 256) / 250 * 270) * Math.PI / 180, STG = [['水分をとばす', 150], ['色づく', 196], ['1ハゼ', 206], ['仕上げ', 216]];
  const go = () => { if (!st.on){ Object.assign(st, { on:true, t:0, Tb:25, dots:[], nd:0, ph:-1 }); S.say('豆を投入しました'); } else { st.on = false; st.drop = 1; S.say(`${st.Tp.toFixed(0)}度で排出しました`); } label(); if (S.rm) S.draw(); };
  const label = () => { act.textContent = st.on ? '釜から出す' : '豆を入れる'; act.classList.toggle('hot', st.on && st.Tp > 206 && st.t > 200); };
  act.onclick = go;
  const model = (dt) => {   // 1秒で45秒ぶん進む。豆は釜の熱で温まり（差が小さいほど遅い）、温度計は豆の温度に遅れて付いていく
    if (st.on){ const n = 6, h = dt * SP / n; for (let i = 0; i < n; i++){ st.Te += (TE[st.lv] - st.Te) * h / 40; const d = K * (st.Te - st.Tb); st.Tb += d * h; const q = (st.Tb - st.Tp) / 26; st.Tp += q * h; st.ror = lerp(st.ror, q * 60, h / 30); st.t += h; } if (st.t > st.nd){ st.nd += 30; if (st.t > 75) st.dots.push(st.Tp); }
      const p = st.t < 75 ? 0 : st.Tp < 150 ? 0 : st.Tp < 196 ? 1 : st.Tp < 206 ? 2 : 3; if (p !== st.ph){ st.ph = p; S.say(STG[p][0] + 'に入りました'); } if (st.Tp > 226) go(); }
    else st.Tp += (200 - st.Tp) * dt * 1.6; };
  S.sim = (dt) => { model(dt); const w = TAU * 2.14, z = .81, n = 4, h = dt / n;   // 針：段の入力で0.30秒で99%、行き過ぎ1.3%
    if (st.on && st.ph === 2 && (st.ck -= dt) < 0){ st.ck = .1 + R0() * .32; st.v += (R0() - .4) * 46; }   // はぜる音ごとに、針が小さくふるえる
    for (let i = 0; i < n; i++){ st.v += (w * w * (st.Tp - st.x) - 2 * z * w * st.v) * h; st.x += st.v * h; } return false; };
  S.rmTick = () => { model(1); st.x = st.Tp; };
  const mmss = (s) => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  S.draw = () => {
    const t = st.t > 75 && st.on; now.textContent = !st.on ? 'あたため完了' : st.t < 75 ? '豆を投入' : STG[st.ph][0]; tm.textContent = mmss(st.on ? st.t : 0); ror.textContent = (st.on && t ? '+' + Math.max(0, st.ror).toFixed(1) : '--') + ' ℃/分'; label();
    const B = [[60, 150], [150, 196], [196, 206], [206, 216]]; let tot = 0; seg.forEach((s, i) => { const k = t ? inv(B[i][0], B[i][1], st.Tp) : 0; tot += k * 25; s.style.setProperty('--k', k.toFixed(3)); }); pb.setAttribute('aria-valuenow', Math.round(tot)); pb.setAttribute('aria-valuetext', now.textContent + ' ' + st.Tp.toFixed(0) + '度');
    g.clearRect(0, 0, W, W); g.save(); g.translate(W / 2, W / 2);
    let q = g.createLinearGradient(-R, -R, R, R); q.addColorStop(0, '#f0b98c'); q.addColorStop(.35, '#a85a30'); q.addColorStop(.6, '#6d3417'); q.addColorStop(1, '#d08c5c'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.fillStyle = '#3a1d10'; g.beginPath(); g.arc(0, 0, R * .925, 0, TAU); g.fill();
    q = g.createRadialGradient(-R * .2, -R * .3, R * .1, 0, 0, R * .9); q.addColorStop(0, '#fdf4e0'); q.addColorStop(1, '#ecd9b6'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R * .9, 0, TAU); g.fill();
    const r1 = R * .8, arc = (a, b, r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, A(a), A(b)); g.stroke(); }; arc(150, 196, r1 - R * .035, R * .07, '#d9a75c'); arc(196, 206, r1 - R * .035, R * .07, '#b4481f'); arc(206, 226, r1 - R * .035, R * .07, '#54291a');
    g.fillStyle = g.strokeStyle = '#2b1710'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let v = 0; v <= 250; v += 5){ const a = A(v), m = v % 50 === 0, h = v % 10 === 0, l = m ? .13 : h ? .08 : .045; g.lineWidth = m ? 2.6 : 1; g.beginPath(); g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a) * (r1 - R * l), Math.sin(a) * (r1 - R * l)); g.stroke(); if (m){ g.font = `400 ${R * .125}px "Palatino Linotype",Palatino,serif`; g.fillText(v, Math.cos(a) * r1 * .73, Math.sin(a) * r1 * .73); } }
    // 30秒ごとの点。間が広いほど速く上がっている
    st.dots.forEach((T, i) => { const a = A(T); g.globalAlpha = .35 + .65 * (i + 1) / st.dots.length; g.fillStyle = '#b4481f'; g.beginPath(); g.arc(Math.cos(a) * R * .845, Math.sin(a) * R * .845, R * .0135, 0, TAU); g.fill(); }); g.globalAlpha = 1;
    g.fillStyle = '#2b1710'; g.font = `700 ${Math.max(12, R * .07)}px "Noto Sans JP",sans-serif`; g.fillText('豆の温度 ℃', 0, R * .33); g.font = `400 ${R * .24}px "Palatino Linotype",Palatino,serif`; g.fillText(Math.round(st.x), 0, R * .57);
    const nd = (dx, dy, c) => { g.save(); g.translate(dx, dy); g.rotate(A(st.x)); g.fillStyle = c; g.beginPath(); g.moveTo(R * .765, 0); g.lineTo(R * .1, -R * .026); g.lineTo(-R * .1, -R * .02); g.arc(-R * .17, 0, R * .055, -.6, .6, true); g.lineTo(-R * .1, R * .02); g.lineTo(R * .1, R * .026); g.closePath(); g.fill(); g.restore(); }; nd(R * .018, R * .032, 'rgba(70,35,10,.28)'); nd(0, 0, '#1d0f0a');
    q = g.createRadialGradient(-R * .02, -R * .03, 0, 0, 0, R * .085); q.addColorStop(0, '#f3c39b'); q.addColorStop(1, '#8a4522'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R * .08, 0, TAU); g.fill();
    g.globalCompositeOperation = 'source-atop'; q = g.createLinearGradient(-R * .6, -R, R * .1, R * .2); q.addColorStop(0, 'rgba(255,255,255,.4)'); q.addColorStop(.5, 'rgba(255,255,255,.06)'); q.addColorStop(.51, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R * .9, 0, TAU); g.fill(); g.restore();
  };
  S.size(dl); mark(1); label(); S.period = 17.5; S.auto = [[.3, () => S.tap(act, () => { if (!st.on) go(); }, { x:.88, y:.7 })], [15.2, () => S.tap(act, () => { if (st.on) go(); }, { x:.88, y:.7 })]];
}); }

TABS.push({ id:'ui', label:'UIに生かす', icon:'▣', intro:'機械の<b>重さ・刻み・順番・手応え</b>だけを取り出して、本当に使える画面の部品に移しました。機械の絵は最小限です。どれも、触ると自動の実演が止まり、マウス・指・キーボードで操作できます。画面の会社名や数値は、すべて架空です。', sections:[
{ title:'切り替える・入れ替える', note:'前の画面がどこへ行ったかを、しくみのつながりで伝えます。', layout:'cards lg', items:[
{ name:'絞り羽根で開く接眼窓', en:'Iris viewer', wide:true, h:430, init:iris, tags:['切り替え', '画像', '絞り', 'ラジオボタン'],
  desc:'選んだ物を変えると、9枚の羽根が同時に倒れて窓を閉じ、裏で絵を替えてから開きます。絵が入れ替わる瞬間は見せません。写真の拡大表示・商品の切り替え・予約画面の見出しに向きます。',
  recipe:[['羽根', '9枚。支点は窓の半径×1.08 の輪の上。全部が同じ角度で倒れる'], ['閉じる', '0.46秒。だんだん速く（ease-in）'], ['閉じたまま', '0.11秒。ここで絵を替える'], ['開く', '0.98秒。わずかに開きすぎて戻る'], ['ピント', '開き始めて0.31秒後から0.9秒で、ぼかし 7px → 0']],
  reduce:'羽根の開け閉めをせず、選んだ絵にすぐ替わります。絞りのつまみは、そのまま使えます。',
  prompt:'天文台の予約画面を作ってください。左に直径340pxほどの円い接眼窓、右に天体4つの選択肢（ラジオボタン）・絞りのスライダー・予約ボタンを置きます。色は紙色 #ece6d8、墨 #1d2433、朱 #a63d2a、見出しは明朝。天体を選ぶと、カメラの絞りのように切り替えます。canvas に羽根を9枚描き、支点を窓の半径 R の1.08倍（Rp）の輪に等間隔で置きます。羽根の縁は半径 R の円弧で、全部を同じ角度 θ だけ支点のまわりに倒すと、縁の円の中心が 2·Rp·sin(θ/2) だけ中心からずれ、残った穴が絞りになります。となりの縁との交点を穴の角にし、その先は、となりの縁に沿って区切ると、互い違いに重なって見えます。羽根ごとに明るさを変え、重なりの下に影、縁に細い光を付けてください。順番は、0.46秒でだんだん速く閉じる → 0.11秒閉じたままの間に絵を替える → 0.98秒で開き、最後にわずかに開きすぎて戻る → ぼかし7pxから0.9秒でピントが合う。外の輪の f 値の目盛りも θ に合わせて回します。矢印キーで選べるようにし、動きを減らす設定では絵だけをすぐ替えてください。',
  code:`// θ だけ倒した羽根の縁（円）の中心
const d = 2 * Rp * Math.sin(th / 2);
const C = Array.from({ length:9 }, (_, i) => {
  const a = i / 9 * 2 * Math.PI + th / 2 - Math.PI / 2;
  return [Math.cos(a) * d, Math.sin(a) * d];
});
// 穴 = 9つの円（半径R）が全部重なった所。となりどうしの交点が穴の角
const corner = (c, e) => {
  const mx = (c[0] + e[0]) / 2, my = (c[1] + e[1]) / 2;
  const h = Math.sqrt(R * R - Math.hypot(e[0] - c[0], e[1] - c[1]) ** 2 / 4);
  const a = Math.atan2(my, mx);
  return [mx - Math.cos(a) * h, my - Math.sin(a) * h];
};` },
{ name:'つり合いおもりで入れ替わる時刻カード', en:'Counterweight cards', wide:true, h:430, init:cable, tags:['タブ', 'カード', 'つり合い', '時刻表'],
  desc:'2枚のカードが1本の綱でつながり、片方が下りると、同じ長さだけもう片方が上がります。選ばなかった方も下の帯だけ残るので、いつでも呼び戻せます。上り・下り、行き・帰り、昼・夜のような「対」の切り替えに向きます。',
  recipe:[['動く時間', '1.6秒。始まりの前に0.11秒のため（ブレーキがゆるむ間）'], ['速さの形', 'サイクロイド曲線 u − sin(2πu)/2π（出だしも止まり際も加速度が0）'], ['綱の長さ', '左右のカードの高さの合計はいつも同じ'], ['車輪', '回る角度 ＝ カードが動いた距離 ÷ 車輪の半径'], ['止まった後', '2.6Hz の小さな上下。だんだん消える']],
  reduce:'カードは動かず、選んだ方が下、もう片方が上の位置にすぐ替わります。',
  prompt:'高原のケーブルカーの時刻案内を作ってください。左に見出し・「上り／下り」の切り替え・小さな路線図、右に2枚の時刻カードを置きます。色は雪 #e6ebe8、もみの木 #12362c、鉄道の赤 #cb3524。右の上端に、半径がカード1枚の幅の半分ほどの大きな赤い滑車（輻8本）を半分だけ見せ、左右の端から綱でカードをつるします。選んだ方のカードは下の読む位置、もう片方は上に引き上がり、下の帯（向きと次の時刻、高さ62px）だけが見えています。切り替えると、左右の高さの合計を一定に保ったまま、1.6秒でサイクロイド曲線 u − sin(2πu)/2π に沿って入れ替え、真ん中ですれ違わせます。動き出す前に0.11秒待ち、滑車は「動いた距離 ÷ 半径」の角度だけ回します。止まったら、綱が伸びたように2.6Hzで数回だけ小さく上下。左の路線図の2つの点も、同じ進み具合で動かしてください。切り替えは role=tablist にして、左右キーでも動くようにします。',
  code:`const cycloid = (u) => u - Math.sin(2 * Math.PI * u) / (2 * Math.PI);
// p: -1（左が下）〜 +1（右が下）
function draw(p, bob){
  left.style.transform  = \`translateY(\${mid - half * p + bob}px)\`;
  right.style.transform = \`translateY(\${mid + half * p - bob}px)\`;
  wheel.style.transform = \`rotate(\${half * p / radius}rad)\`; // 綱がすべらない
}` },
{ name:'転てつ機のように道が開く送り方タブ', en:'Railway points tabs', wide:true, h:430, init:points, tags:['タブ', '経路', '順番', '確認'],
  desc:'選んだ送り方まで、線路の分かれ目が順に切り替わり、道に色が通ります。説明の文はすぐ替わりますが、送るボタンが押せるのは「鍵がかかった」と確かめた後です。確認の順番が大事な手続き（配送・承認・接続先の切り替え）に向きます。',
  recipe:[['① 鍵が抜ける', '0.15秒。表示灯が消える'], ['② レールが動く', '0.43秒。ゆっくり出てゆっくり止まる'], ['③ 鍵がかかる', '0.13秒。表示灯がつく'], ['④ 道に色が通る', '0.7秒。先頭を貨車が走り、着くとタブが塗られる'], ['内容の文', '選んだ瞬間に替わる（0.26秒で横から）'], ['動く分かれ目', '必要な所だけ。もう合っている所は動かさない']],
  reduce:'レールや色の流れを見せず、道が開いた状態にすぐ替わります。',
  prompt:'貨物の送り方を選ぶ画面を作ってください。白地に墨 #14171c、線は灰 #c4cad1、選んだ道は青 #1450e6、表示灯は黄 #ffd21f。左に「汐見港」の黒い四角、そこから太さ17pxの線が右へ伸び、2つの分かれ目で上（鉄道便）・まっすぐ（トラック便）・下（内航船便）に分かれ、それぞれの右端が大きなタブにつながります。分かれ目には、黒い丸を軸に回る短いレール（長さ55px）を置き、つながっていない側は60pxのすき間を空けて点線にします。タブを選ぶと、①表示灯が消えて鍵の四角が抜ける（0.15秒）→ ②必要な分かれ目だけレールが回る（0.43秒、ease-in-out）→ ③鍵が入って表示灯がつく（0.13秒）→ ④左端から青い色が0.7秒で道を通り、先頭を小さな黒い貨車が走る → 着いたらタブが青く塗られる、の順に動かします。届く日時・運賃の文は、選んだ瞬間に替えます。「この便で送る」ボタンは①〜④の間は aria-disabled にし、下に「道を開いています／道が開きました」と文字でも出してください。タブは上下キーで選べるようにします。',
  code:`async function openRoute(k){
  showText(k);                       // 読む内容は待たせない
  send.setAttribute('aria-disabled', true);
  await unlock(150);                 // ① 照査が消え、鍵が抜ける
  await throwPoints(needed(k), 430); // ② 必要な分かれ目だけ動かす
  await lock(130);                   // ③ 鍵がかかり、照査がつく
  path.setAttribute('d', route[k]);
  const L = path.getTotalLength();
  await path.animate([{ strokeDashoffset:L }, { strokeDashoffset:0 }],
    { duration:700, easing:'ease-in-out', fill:'both' }).finished; // ④
  send.setAttribute('aria-disabled', false);
}` },
] },
{ title:'選ぶ・並べる・1つずつ進める', note:'「合った」「はまった」「戻らない」を、動きの手応えで伝えます。', layout:'cards lg', items:[
{ name:'はずみ車つきの選局つまみ', en:'Flywheel tuner', wide:true, h:430, init:tuner, tags:['つまみ', 'スライダー', '慣性', '刻み'],
  desc:'つまみをはじくと重りの勢いで回り続け、放送局の近くに来ると、くぼみに落ちるように止まります。雑音の線が、局に合うほどきれいな波に変わります。広い範囲から「いい所」を選ぶ設定（周波数・日付・色温度）に向きます。',
  recipe:[['つまみ1回転', '2.0 MHz'], ['はずみ', '軸の摩擦は毎秒0.85（1秒ほうっておくと、速さは約43％になる）'], ['くぼみ', '局から±0.26 MHz あたりで引き込み、摩擦も増える'], ['局のない所', '0.1 MHz の目盛りで止まる'], ['キー', '矢印 0.1／PageUp・PageDown 1.0／Home・End で端']],
  reduce:'はずみをつけず、離した所か、いちばん近い目盛りにすぐ止まります。波形も動きません。',
  prompt:'ラジオの選局画面を作ってください。温かい灰 #dedad0 の本体に、象牙色の目盛り板（中央に朱 #d8401b の針を固定し、目盛りの帯が後ろを流れる。両端は円筒を回り込むように縮む）、大きな周波数の数字、黒い登録ボタン5つ、右に直径260pxのアルミのつまみを置きます。つまみは、放射状の光沢は動かさず、指のくぼみとふちの刻みだけを回します。動きは物理で計算してください：1回転で2MHz、離すと勢いで回り続け、毎秒0.85の割合の摩擦で遅くなる。放送局から0.26MHzより近づくと、−95×(ずれ)×exp(−(ずれ/0.26)²) ほどの力で引き込み、摩擦も13足して、小さく揺れて止める。局のない所では0.1MHzの目盛りに止める。放送局に合うほど、上の波形を雑音からなめらかな波へ混ぜ替え、局名を出します。role="slider" にして、矢印0.1・PageUp/Down 1.0・Home/End に対応し、aria-valuetext で周波数と局名を読ませてください。',
  code:`// 1コマの計算（f:周波数, v:速さ, s:いちばん近い局）
const u = (f - s) / 0.26, near = Math.exp(-u * u);
const a = -(0.85 + 13 * near) * v     // 軸の摩擦。くぼみの中では強い
          - 95 * (f - s) * near;      // くぼみへ引き込む力
v += a * dt;  f += v * dt;
knob.style.transform = \`rotate(\${(f - 76) / 2 * 360}deg)\`;` },
{ name:'掛け金がはまる並べ替え', en:'Latching reorder', wide:true, h:430, init:latch, tags:['並べ替え', 'ドラッグ', '掛け金', 'リスト'],
  desc:'つかむと掛け金が引っ込んで引き出しが手前に浮き、入れる段の近くで吸い寄せられ、離すとボルトが受け金に飛び出して「はまり」ます。はまった衝撃は、となりの段にも少し伝わります。順番を決める画面（展示・行程・曲順）に向きます。',
  recipe:[['つかむ', 'ボルトが20px引っ込み、つまみが90度回る。引き出しは14px左・1.018倍'], ['吸い寄せ', '段からのずれ f を f×(0.35＋1.3|f|) にして、段の近くで重くする'], ['ほかの段', 'ばね（角速度34・減衰0.82）で空いた所へ動く'], ['はまる', '奥に入るまでボルトは3割で待ち、入った瞬間に飛び出す（行き過ぎあり）'], ['衝撃', '自分130・となり60・その次30 の割合で横に揺れる']],
  reduce:'浮き上がりや揺れを見せず、順番と道のりがすぐ替わります。',
  prompt:'標本館の展示順を決める画面を作ってください。黄土 #d9a441 の壁に、青緑のほうろう #2f6673 の引き出しが5段。各段に、真ちゅうの枠に入った紙の札（和名は明朝、学名は斜体）、順番の数字、右端に真ちゅうの掛け金（回るつまみと、右の柱の受け金に刺さるボルト）を付けます。引き出しをつかむと、つまみが90度回ってボルトが20px引っ込み、引き出しは左へ14px・1.018倍に浮いて影が濃くなります。縦に動かす間は、段の近くで重くなるように、ずれ f（−0.5〜0.5段）を f×(0.35＋1.3×|f|) に直して表示し、半分を越えたらほかの段をばねで動かします。離すと段へ戻り、ボルトは3割だけ出て待ち、引き出しが奥に入った瞬間に、ばねで一気に飛び出して少し行き過ぎます。同時に、となりの段も横に小さく揺らしてください。右には館内の見取り図を置き、順番が変わるたびに、回る道の線を0.62秒で引き直し、道のりの数字を数え直します。キーは Space でつかむ・はめる、上下で移動、Esc で元に戻す。ドラッグの代わりに「押してつかみ、入れたい段を押す」操作も付け、結果は aria-live で知らせてください。',
  code:`// 段の近くでは吸い寄せ、離れるには少し力がいる
const u = dragY / rowH, slot = Math.round(u), f = u - slot;
const showY = (slot + f * (0.35 + 1.3 * Math.abs(f))) * rowH;

// ボルト：奥に入るまでは3割で待ち、入った瞬間にばねで飛び出す
const goal = held ? 0 : depth > 0.14 ? 0.3 : 1;
const w = goal > bolt ? 95 : 40, z = goal === 1 ? 0.34 : 0.9;
vel += (w * w * (goal - bolt) - 2 * z * w * vel) * dt;
bolt += vel * dt;` },
{ name:'つめ車で1段ずつ進む点検表', en:'Ratchet checklist', wide:true, h:430, init:ratchet, tags:['手順', '進み具合', '長押し', '点検'],
  desc:'「確認した」を押すと、つめが歯を1つ押し上げ、少し行き過ぎてから止め爪に「カチッ」と落ち着きます。進むのは1回押すだけ、戻すのは長押し。勝手に戻らないことが、動きだけで伝わります。点検・作業手順・本人確認に向きます。',
  recipe:[['進む', '0.3秒で1.08段まで押し上げ、0.09秒で1.00段に落ちる'], ['歯の形', '1段62px。なだらかな面と、つめが掛かる平らな面'], ['止め爪', '歯の面に押されて最大17px逃げ、越えると落ちて小さく跳ねる'], ['戻す', '0.65秒の長押しで爪が外れ、0.23秒で1段落ちる。途中で離すと戻らない']],
  reduce:'棚や爪は動かず、次の項目にすぐ替わります。戻すときの長押し（0.65秒）は残します。',
  prompt:'船の出航前点検の画面を作ってください。色は薄い青灰 #dde4e6、紺 #0f2a3f、救命具のだいだい #f0742a。左に見出し・大きな「済み」の数・「確認した」ボタン・「長押しで1つ戻す」ボタン、右に点検項目の一覧（1段62px）、その間に、一覧と一緒に動く紺色のぎざぎざの棚（1項目に歯1つ。なだらかな面と、下向きの平らな面）を置きます。だいだいの止め爪は、ばねで棚に押し付けられています。「確認した」を押すと、てこの先の白い爪が棚を0.3秒で1.08段押し上げ、止め爪は歯の面に押されて外へ逃げ、歯を越えた瞬間に落ちて小さく跳ね、棚は0.09秒で1.00段に落ちて止まります。いまの項目だけ、白地・大きな太字にします。戻すのは0.65秒の長押しだけ：ボタンが左から塗られ、終わると止め爪が外れて棚が0.23秒で1段落ちます。途中で離したら元のまま。キーボードは Enter で進み、Space の長押しで戻せるようにし、いまの項目に aria-current="step" を付けてください。',
  code:`// 棚の位置 s（段）から、止め爪が押しのけられる量を出す
const phase = s - Math.floor(s);       // 歯1つの中のどこか（0〜1）
const ramp  = phase * 17;              // なだらかな面の高さ（px）
if (pawl <= ramp){ pawl = ramp; vp = vp < -40 ? -vp * 0.3 : Math.max(vp, 0); }
else { vp -= 900 * dt; pawl += vp * dt; }   // 歯を越えると、ばねで落ちる

// 押したとき：1.08段まで上げてから、爪に落ち着く
await tween(300, k => s = n + 1.08 * k, 'inOutQuad');
await tween(90,  k => s = n + 1 + 0.08 * (1 - k), 'inQuad');` },
] },
{ title:'開く・届く・待つ', note:'待ち時間や量の多さを、重い機械の動きで納得できる物にします。', layout:'cards lg', items:[
{ name:'輪転機で刷り出される速報一覧', en:'Rotary press feed', wide:true, h:430, init:press, tags:['一覧', '更新', '3D', 'ニュース'],
  desc:'新着が、胴を回り込んだ紙に刷られて上から出てきます。はじめは青・赤・黄の版がずれ、紙が止まるのに合わせて、ぴったり重なります。ニュース・受注・投稿など、まとめて届く物の更新に向きます。',
  recipe:[['1回に送る長さ', '232px（記事66px×3＋区切り34px）'], ['時間', '1.9秒。3割で加速し、後ろ5割をかけて止まる'], ['胴', '半径46px。記事を8pxほどの帯に切り、曲面に沿わせて傾ける'], ['版のずれ', '最大6px から0へ。止まる前に合う'], ['古い記事', '下の胴に巻かれて消える']],
  reduce:'紙は流れず、新着3本が一番上に入った状態にすぐ替わります。',
  prompt:'新聞社の速報デスクの画面を作ってください。地は印刷インキの黄 #f7cf1d、文字は墨 #17161a、紙は #faf7ef、見出しは明朝の太字。左に上から下へ流れる長い紙、右に「第11刷」の数字・見当合わせの丸い印（青・赤・黄・黒の十字）・「新着3本を刷る」ボタンを置きます。紙の上下の端は、半径46pxの金属の胴に巻き付いています：端にかかった記事を高さ8pxほどの帯に切り、CSS 3D で translateY → translateZ(−46px) → rotateX(角度) → translateZ(46px) と置き、奥ほど暗くします。角度は「端からの距離 ÷ 46」ラジアン。ボタンを押すと、新しい記事3本と、4色の小さな四角が並ぶ区切りの分（232px）だけ、1.9秒で紙を送ります。速さは、初めの3割でなめらかに上がり、後ろの5割をかけて止まる形。新しい記事の文字は、青と赤の影が最大6pxずれて始まり、止まる前に0になって墨1色に見えます。右の見当の印も、同じずれで重なります。画面の中の平らな所にある記事だけを本物のリンクにし、曲がった部分の写しは aria-hidden にしてください。終わったら新着の見出しを aria-live で知らせます。',
  code:`// 紙の上の位置 m（px）を、胴の角度に直す
const th = m < R ? (R - m) / R : m > bottom ? -(m - bottom) / R : 0;
strip.style.transform =
  \`translateY(\${clamp(m, R, bottom)}px) translateZ(\${-R}px)
   rotateX(\${th}rad) translateZ(\${R}px)\`;
strip.style.setProperty('--shade', 1 - Math.cos(th));

/* 版のずれ（--e を 6 → 0 にする） */
.fresh{ text-shadow:
  calc(var(--e)*1px)   calc(var(--e)*-.45px) 0 rgb(0 160 214 / .8),
  calc(var(--e)*-.8px) calc(var(--e)*.7px)   0 rgb(222 0 112 / .7); }` },
{ name:'計器の針で追う焙煎の進み', en:'Needle gauge progress', wide:true, h:430, init:roast, tags:['進み具合', '計器', '温度', 'プログレスバー'],
  desc:'長い処理の進みを、ただの棒ではなく1本の針で見せます。豆を入れると針が大きく落ち、底を打ってから、だんだんゆっくり上がります。30秒ごとの赤い点の間隔で、速いか遅いかも分かります。焙煎・充電・書き出しなど、途中の様子に意味がある待ち時間に向きます。',
  recipe:[['針の動き', 'ばね（2.14Hz・減衰0.81）。段の変化に0.30秒で99％、行き過ぎ1.3％'], ['時間', '画面の1秒＝焙煎の45秒（中火で、216℃まで約15秒）'], ['豆の温まり方', '毎秒 0.0021 ×（釜の熱 − 豆）。差が小さいほど遅い'], ['温度計の遅れ', '26秒かけて豆の温度に近づく'], ['1ハゼ（196℃から）', '0.1〜0.42秒おきに針が小さくふるえる']],
  reduce:'針の行き過ぎやふるえをなくし、1秒ごとに今の値へ置き直します。',
  prompt:'コーヒー焙煎の進み具合の画面を作ってください。地は深いこげ茶 #2c1912、文字はクリーム #f6e7cd、差し色は銅 #c96a37。左に直径370pxの丸い温度計：銅のふち、クリーム色の文字盤、0〜250℃を270度に割り振った目盛り、150〜196・196〜206・206〜226℃の色帯、反対側に丸いおもりの付いた黒い針、針の少し右下にずれた影、ガラスの映り込み。右に段階の名前（水分をとばす→色づく→1ハゼ→仕上げ）、4つに分かれた進みの棒、経過時間、1分あたりの上がり方、火力の3択、「豆を入れる／釜から出す」ボタンを置きます。温度は計算します：豆は25℃から始まり、毎秒 0.0021×(釜の熱−豆の温度) で温まる（釜の熱は弱火262・中火286・強火316）。温度計は200℃から始まり、26秒の遅れで豆の温度に近づくので、投入直後に大きく落ちて、底を打ってから上がります。画面の1秒を45秒として進めてください。針は固有振動数2.14Hz・減衰比0.81のばねで追わせ（0.3秒で99%、行き過ぎ1.3%）、196℃を越えた間だけ、不規則な小さなふるえを足します。30秒ごとに、その温度の位置に赤い点を残します。role="progressbar" を付け、段階が変わった時だけ aria-live で知らせてください。',
  code:`// 段の変化に 0.30秒で99%・行き過ぎ1.3% の針
const w = 2 * Math.PI * 2.14, z = 0.81;
v += (w * w * (reading - needle) - 2 * z * w * v) * dt;
needle += v * dt;

// 豆と温度計（dt は焙煎の秒）
bean  += 0.0021 * (heat - bean) * dt;   // 差が小さいほど、ゆっくり
probe += (bean - probe) / 26 * dt;      // 温度計は遅れて付いていく` },
{ name:'油圧で押し開くアコーディオン', en:'Hydraulic accordion', wide:true, h:430, init:hydro, tags:['アコーディオン', '監視画面', '油圧', '灰色'],
  desc:'見出しを押すと、まず圧力が上がり、ひと呼吸おいて左右の棒が下の段を押し下げます。終わりは流れを絞って、そっと着きます。急がない重さが、扱う物の大きさを伝えます。設備の監視・業務の管理画面など、落ち着いた画面に向きます。',
  recipe:[['圧が立つ', '0.16秒。まだ動かない'], ['動き出し', '0.26秒かけて全速（1秒に405px）へ'], ['絞る', '残り34％から減速し、最後は全速の10％'], ['開き切るまで', '約0.8秒（高さ150px）'], ['閉じる段', '0.06秒後から同時に下がり、全体の高さはほぼ変わらない'], ['色', '地と部品は灰色だけ。だいだい #f0a81c は異常にだけ使う']],
  reduce:'段の高さがすぐ替わり、圧力の数字も落ち着いた値になります。',
  prompt:'プレス工場の監視画面を作ってください。地と部品は灰色（#c6cacb・#d9dcdc・#8d9597）だけ、文字は #1b2022、だいだい #f0a81c は異常の項目にだけ使います。左は3段のアコーディオン（同時に開くのは1段）、右は圧力の大きな数字・6秒ほどの折れ線・「圧が立つ／送る／絞る／保持」の段階表示。各段の中身は、正常な範囲を明るい帯で示した横の目盛りに、黒い印で今の値を置きます。見出しを押すと油圧のように開きます：①0.16秒は圧力だけが 7.6 から 13 MPa 台へ上がり、段は動かない → ②0.26秒かけて全速（1秒に高さの2.7倍）になる → ③残り34%から流れを絞り、最後は全速の10%の速さで着く。前に開いていた段は0.06秒後から同じ速さで閉じます。開いた段の左右には、見出しの下から次の段まで伸びる幅13pxの銀色の棒（上に太い口金、下に足）を付け、段の高さと一緒に伸ばしてください。見出しは button にして aria-expanded を切り替え、閉じた段の中は inert にします。',
  code:`// 1コマごとの高さ h。d は残りの距離、H は開いたときの高さ
if ((wait -= dt) > 0) return;             // 0.16秒：圧が立つだけ
valve = Math.min(1, valve + dt / 0.26);   // 弁をじわりと開く
const cushion = lerp(0.1, 1, easeOutQuad(clamp(d / (H * 0.34))));
h += Math.min(d, 2.7 * H * easeInOutSine(valve) * cushion * dt);` },
] },
] });
const CK = '2026年12月23日';
VD.annotate(TABS, {
  '絞り羽根で開く接眼窓': { source:[['US3055282A Iris diaphragm（Google Patents）', 'https://patents.google.com/patent/US3055282A/en']], checked:CK },
  'つり合いおもりで入れ替わる時刻カード': { source:[['Funicular（Wikipedia）', 'https://en.wikipedia.org/wiki/Funicular']], checked:CK },
  '転てつ機のように道が開く送り方タブ': { source:[['EN 13232-4 の解説（Railway News）', 'https://railwaynews.net/?p=253853']], checked:CK, verify:'動かす・鍵をかける・確かめる、の考え方を借りました。秒数は画面用に短くしています。' },
  'はずみ車つきの選局つまみ': { source:[['Slider Pattern（W3C ARIA APG）', 'https://www.w3.org/WAI/ARIA/apg/patterns/slider/']], checked:CK },
  'つめ車で1段ずつ進む点検表': { source:[['Ratchet (device)（Wikipedia）', 'https://en.wikipedia.org/wiki/Ratchet_(device)']], checked:CK },
  '計器の針で追う焙煎の進み': { source:[['VU meter（Wikipedia）：300ミリ秒で99％・行き過ぎ1〜1.5％', 'https://en.wikipedia.org/wiki/VU_meter'], ['How Coffee Is Roasted（Seattle Coffee Gear）：1ハゼは華氏385〜400度ごろ', 'https://www.seattlecoffeegear.com/blogs/learning-center/how-coffee-is-roasted']], checked:CK, verify:'温度の計算は、見本のための簡単なモデルです。実際の焙煎の目安には使わないでください。' },
  '油圧で押し開くアコーディオン': { source:[['Progressive cushioning for hydraulic cylinders（Power & Motion）：終わりは約10％の速さまで絞る', 'https://www.powermotiontech.com/cylinders-actuators/progressive-cushioning-hydraulic-cylinders'], ['Is Going Gray Good for HMIs?（Automation World）：灰色の地と、異常だけの色', 'https://www.automationworld.com/article/technologies/hmi-software/great-graphics-debate-going-gray-good-hmis']], checked:CK },
});
})();
