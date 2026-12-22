/* 波・弦・信号の動き表現集 — UIに生かす
   ほかのタブで見た動き（広がる輪・1本の糸の足し算・弦の節・しまの重なり など）を、画面の用事に合わせて作り直した見本。
   どれも本物の button・input で操作でき（マウス・指・キーボード）、結果を読み上げにも伝える。触るまでは自動で実演する。
   動きは飾りではなく、画面の中の値（距離・合計・平均・強さ・回数・長さ・比・ずれ・日数）から計算する。 */
(function(){
const { clamp, lerp, inv, ease, TAU, rng } = MX;
const $ = (r, s) => r.querySelector(s), $$ = (r, s) => [...r.querySelectorAll(s)];
const P = 'mx-s-ui';
let frozen = false; { const f0 = MX._freeze; MX._freeze = (v) => { frozen = v; f0(v); }; }   // 点検の道具（sheet.js）が時計を止めたことを知る

/* ---- 製品画面の土台 ----（生き物の表現集の「UIに生かす」と同じ約束）
   時計は1つ（VD.loop の dt の合計）。見本の速さの切り替え・一時停止が効き、同じ時刻なら同じ絵になる。
   S.go(名前, ミリ秒, (0〜1)=>{}, {ease, delay, done}) … 同じ名前で呼び直すと、前の動きを捨てて今の位置から始める
   S.sim(dt) … 計算。まだ動いているなら true を返す　S.draw() … 描く　S.refont() … 書体が後から届いた時に、文字の絵を作り直す
   S.kick() … 操作のあとに呼ぶ。動きを減らす設定では、その場で終わりまで計算して結果だけを見せる
   S.auto = [[秒, 関数], …], S.period … 触るまでくり返す実演　S.tap(要素, 関数) … 丸い印が動いて押す */
function app(el, ...a){
  let stop = make(el, ...a); const F = document.fonts, again = () => requestAnimationFrame(() => { const S = stop.S; if (!el.isConnected) return; if (!S.touched && S.t < 3 && S.fit.some(([x, w, h]) => Math.abs(x.clientWidth - w) > 1 || Math.abs(x.clientHeight - h) > 1)){ stop(); el.textContent = ''; stop = make(el, ...a); } else if (S.refont){ S.refont(); S.paint(); } });
  if (F && F.addEventListener) F.addEventListener('loadingdone', again);
  return () => { if (F && F.removeEventListener) F.removeEventListener('loadingdone', again); stop(); };
}
function make(el, name, label, keys, html, build){
  const root = document.createElement('div'); root.className = `${P} ${P}-${name}`; root.setAttribute('role', 'group'); root.setAttribute('aria-label', label);
  root.innerHTML = `<div class="${P}-app">${html}<i class="${P}-ghost" aria-hidden="true"></i><p class="${P}-live" aria-live="polite"></p></div><div class="${P}-bar"><span></span><button type="button">実演をもう一度</button></div>`;
  el.append(root);
  const box = root.firstElementChild, bar = root.lastElementChild, ghost = $(box, `.${P}-ghost`), live = $(box, `.${P}-live`), rm = MX.still(), tw = new Map();
  const S = { box, t:0, rm, sim:null, draw:null, auto:null, period:12, byUser:rm, touched:false, fit:[], paint, size:(...x) => x.forEach(e => S.fit.push([e, e.clientWidth, e.clientHeight])),
    go(k, ms, fn, o = {}){ tw.set(k, { t:-(o.delay || 0) / 1000, d:Math.max(ms, 1) / 1000, fn, e:o.ease || ease.inOutCubic, done:o.done }); },
    stop(k){ tw.delete(k); }, busy:(k) => tw.has(k),
    say(s){ if (S.byUser) live.textContent = s; },
    kick(){ if (!rm) return; for (let i = 0; i < 1800; i++) if (!step(1 / 60) && !tw.size) break; paint(); },
    // 印が動いて押す。o.drag … 押したまま (0〜1)=>{} を o.ms ミリ秒つづける（つまみを動かす実演）
    tap(target, fn, o = {}){ const a = { x:ghost._x ?? box.clientWidth * .6, y:ghost._y ?? box.clientHeight * .9 }, el = () => typeof target === 'function' ? target() : target, at = () => { const q = el(); if (Array.isArray(q)) return q; const r = q.getBoundingClientRect(), b = box.getBoundingClientRect(); return [r.left - b.left + r.width * (o.x ?? .5), r.top - b.top + r.height * (o.y ?? .5)]; };
      const off = () => S.go('ghost', 500, (k) => place(ghost._x, ghost._y, 1 - k, 1), { delay:o.drag ? 200 : 400 });
      S.go('ghost', 420, (k) => { const [x, y] = at(); place(lerp(a.x, x, k), lerp(a.y, y, k), Math.min(1, k * 4), 1); }, { done(){ if (o.drag){ S.go('press', o.ms || 1500, (k) => { o.drag(k); const [x, y] = at(); place(x, y, 1, .74); }, { ease:o.ease || ease.inOutSine, done(){ if (fn) fn(); off(); } }); return; }
        S.go('press', o.hold || 200, (k) => { const [x, y] = at(); place(x, y, 1, 1 - .3 * Math.sin(Math.PI * Math.pow(k, .6))); }, { ease:ease.linear, done:off }); if (fn) fn(); } }); } };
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
  ['pointerdown', 'keydown', 'focusin'].forEach(t => box.addEventListener(t, take, { capture:true, passive:true }));
  $(bar, 'button').onclick = () => { S.byUser = false; at = 0; ai = 0; if (S.reset) S.reset(); msg(); };
  build(S); msg(); if (rm) S.kick(); paint();
  let seen = true; const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; }, { rootMargin:'80px' }); io.observe(root);
  let sec = 0; const stop = VD.loop(root, (dt) => { if (frozen || !seen) return; if (rm){ if (S.rmTick && (sec += dt) >= 1){ sec = 0; S.rmTick(); paint(); } return; } step(dt); paint(); });
  const me = { box:root, start(){}, ready:() => true, S:() => S, adv(sec){ if (rm) return; let n = Math.max(0, Math.round(sec * 60)); while (n-- > 0) step(1 / 60); paint(); } }; MX._live.add(me);
  const off = () => { stop(); io.disconnect(); MX._live.delete(me); if (S.free) S.free(); }; off.S = S; return off;
}
// 押しっぱなしの Enter・Space を1回と数える
const once = (...b) => b.forEach(x => x.addEventListener('keydown', (e) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); }));
const DPR = () => Math.min(2, devicePixelRatio || 1);
const canvas = (cv, w, h) => { const d = DPR(); cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; const g = cv.getContext('2d'); g.scale(d, d); return g; };
const layer = (w, h, f, d = DPR()) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); f(g, w, h); return c; };   // 先に描いておく絵
const SANS = '"Noto Sans JP","Yu Gothic UI",sans-serif', MONO = '"JetBrains Mono",Consolas,monospace', MIN = '"Yu Mincho","Hiragino Mincho ProN",serif';
const IT = {}, NOTE = {}, CK = '2026年12月23日';   // 項目の文章（部品のすぐ下に書き、最後にまとめて登録する）

/* ================= 1. 広がる輪 → 雷までの距離 =================
   光った瞬間から、音の輪を 1秒に340m で地図の上に広げる。まだ鳴らないなら、輪の内側では落ちていない。鳴った瞬間の輪が、落ちた所までの距離 */
const THUNDER = `
<canvas aria-hidden="true"></canvas>
<div class="side">
  <p class="cap"></p><p class="num"></p><p class="msg"></p>
  <button type="button" class="go"></button>
  <button type="button" class="no"></button>
</div>`;
function thunder(el){ return app(el, 'thunder', '雷までの距離を測る画面', '光ったら押し、鳴ったらもう一度押します。輪は本当の音の速さで広がります。', THUNDER, (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, MH = small ? H - 270 : H, g = canvas(cv, W, H), go = $(S.box, '.go'), no = $(S.box, '.no'), cap = $(S.box, '.cap'), num = $(S.box, '.num'), msg = $(S.box, '.msg'); S.size(S.box);
  const cx = small ? W / 2 : 326 + (W - 326) / 2, cy = MH / 2, V = .34, MAXT = 30, GAP = .3, K0 = small ? Math.min(W, MH) * .5 / 2.95 : 64, lim = Math.min(small ? W / 2 : (W - 326) / 2, MH / 2) - 16;
  const st = { mode:'idle', t:0, t0:0, user:false, R:0, k:K0, ring:0, ph:0, hist:[] }, seed = () => [{ at:'14:02', d:3.5 }, { at:'14:06', d:2.7 }]; st.hist = seed();
  // 地図（1=1km）。架空の川べりの町
  const road = new Path2D('M-12 1.4C-7 .6-4.6 2.2-2.4 1.5S2 .6 4.4 1.6 9 3 12 2.2M-1.2-9C-.8-5-1.9-2.4-1-.4S1.8 2.6 1.4 5 2 8 2.4 9M-9-3.4C-6-2.6-3.6-3.2-1.5-2.4S3-1.3 5-2.4 9-3.4 12-3M4.4 1.6C4-0 5.4-1 5-2.4S6-6 5.6-9M-5.6 9C-5-5 -4.8 5-5.2 1.9S-6.4-1-5.6-2.9-6-7-6.4-9'), lane = new Path2D('M-1 -.4L.9-.5M.9-.5L2.2.95M-2.4 1.5L-2.8 .2L-1.4-.9M2.2.95L2.9-.3L1.6-1.75M-3.6 1.85L-3.4 3.2L.9 3.1M2.9-.3L4.55-.2M-2.8.2L-5.3.4M3 3.4L3.2 1.2M-1.2-4.4L2.1-4.1L2.3-1.65');
  const river = new Path2D('M-12-1.6C-8-.9-7.2.6-4.4-.4S-1.4-4.2 1.4-5 6-6.4 7.6-9'), rail = new Path2D('M-12 4.4C-6 3.6-3 2.7.2 2.2S7 .4 12-1.4'), lake = new Path2D('M2.6 3.9C3.4 3.4 5 3.6 5.5 4.3S5.2 5.9 4 5.7 1.9 4.5 2.6 3.9Z'), hill = [1, .72, .44].map(s => { const p = new Path2D(), n = 40; for (let i = 0; i <= n; i++){ const a = i / n * TAU, r = s * (1.5 + .22 * Math.sin(a * 3 + 1) + .12 * Math.sin(a * 5)); p[i ? 'lineTo' : 'moveTo'](7.4 + r * 1.25 * Math.cos(a), -5.2 + r * Math.sin(a) + 4.7); } return p; });
  const PL = [['駅', .25, 2.18, 1], ['学校', -2.8, .2, 1], ['球場', 2.95, -.32, 1], ['川原', -4.4, -.42, 0], ['丘', 7.4, -.5, 0]];
  const r = rng(9), blocks = Array.from({ length:420 }, () => { const a = r() * TAU, d = .22 + 4.6 * Math.pow(r(), .62); return [Math.cos(a) * d * 1.25, Math.sin(a) * d, .06 + r() * .15, .05 + r() * .1, -.12 + (r() < .3 ? .5 : 0)]; });
  const rain = Array.from({ length:small ? 70 : 150 }, () => [r(), r(), .6 + r() * .8]);
  function map(c){
    g.save(); g.translate(cx, cy); g.scale(st.k, st.k); g.lineCap = 'round'; g.lineJoin = 'round'; const px = 1 / st.k;
    g.fillStyle = c.block; for (const [x, y, w, h, a] of blocks){ g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-w / 2, -h / 2, w, h); g.restore(); }
    g.strokeStyle = c.water; g.lineWidth = Math.max(.26, 5 * px); g.stroke(river); g.fillStyle = c.water; g.fill(lake); g.strokeStyle = c.hill; g.lineWidth = px; hill.forEach(p => g.stroke(p));
    g.strokeStyle = c.bg; g.lineWidth = 7 * px; g.stroke(lane); g.stroke(road); g.strokeStyle = c.road; g.lineWidth = 1.6 * px; g.stroke(lane); g.lineWidth = 3.4 * px; g.stroke(road); g.strokeStyle = c.rail; g.lineWidth = 2.4 * px; g.stroke(rail); g.setLineDash([4 * px, 4 * px]); g.strokeStyle = c.bg; g.lineCap = 'butt'; g.lineWidth = 1.2 * px; g.stroke(rail); g.setLineDash([]); g.restore();
    g.font = `700 12px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [n, x, y, dot] of PL){ const X = cx + x * st.k, Y = cy + y * st.k; if (X < (small ? 20 : 340) || X > W - 20) continue; if (dot){ g.fillStyle = c.ink; g.fillRect(X - 3, Y - 3, 6, 6); } g.lineWidth = 3; g.strokeStyle = c.bg; g.strokeText(n, X, Y + (dot ? 14 : 0)); g.fillStyle = c.ink; g.fillText(n, X, Y + (dot ? 14 : 0)); }
  }
  const DARK = { bg:'#232834', block:'#2e3442', water:'#1a1e28', hill:'#39404f', road:'#414959', rail:'#525b6d', ink:'#a9b0bf' }, LITE = { bg:'#f1ecdf', block:'#cdc3ac', water:'#8fb4bd', hill:'#b8ad95', road:'#c98b4a', rail:'#4d4b48', ink:'#3a3a3c' };
  const chip = (txt, a, R, bg, fg, sz = 13) => { const x = clamp(cx + Math.cos(a) * R, small ? 56 : 388, W - 56), y = clamp(cy + Math.sin(a) * R, 14, MH - 14); g.font = `700 ${sz}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(txt).width + 14, h = sz + 9; g.fillStyle = bg; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); g.fillStyle = fg; g.fillText(txt, x, y + .5); };
  const km = (d) => d.toFixed(1), last = () => st.hist[st.hist.length - 1];
  let shown = '';
  function say(){ const m = st.mode, d = st.R, lock = m === 'count' && st.t < GAP, key = m + (m === 'count' ? lock + km(d) : st.hist.length + (st.lost ? 'x' : '')); if (key === shown) return; shown = key;
    const p = st.hist[st.hist.length - 2], q = last();
    cap.textContent = m === 'count' ? 'まだ鳴らない。輪より遠い' : m === 'done' ? st.lost ? '聞こえませんでした' : '雷までの距離' : '雷までの距離を測る';
    num.innerHTML = m === 'idle' ? '光ったら' : st.lost ? '10<small>kmより遠い</small>' : `${km(d)}<small>km${m === 'count' ? '以上' : ''}</small>`;
    msg.textContent = m === 'idle' ? 'ボタンを押すと、音の輪が本当の速さで広がります。鳴ったら、もう一度押してください。' : m === 'count' ? '明るくなった所には落ちていません。落ちていたら、もう音が届いています。' : st.lost ? '30秒待っても鳴らないので止めました。鳴らなくても、雷が無いとは限りません。' : (p && Math.abs(p.d - q.d) >= .05 ? `前より${km(Math.abs(p.d - q.d))}km${p.d > q.d ? '近づきました' : '遠ざかりました'}。` : '') + '黄色い線の上のどこかに落ちました。建物か車の中へ入り、やんでから20分待ちます。';
    go.textContent = m === 'count' ? '鳴った' : m === 'done' ? 'また光った' : '光った'; go.dataset.s = m; if (lock) go.setAttribute('aria-disabled', 'true'); else go.removeAttribute('aria-disabled'); no.textContent = m === 'count' ? '測るのをやめる' : '記録を消す'; }
  function flash(user){ Object.assign(st, { mode:'count', t:0, t0:Date.now(), user, R:0, lost:false, ring:0, bolt:1 }); S.go('zoom', 300, ((a) => (k) => { st.k = lerp(a, K0, k); })(st.k)); S.go('bolt', 700, (k) => { st.bolt = 1 - k; }); say(); S.say('測り始めました。鳴ったら、もう一度押してください。'); if (S.rm) S.paint(); }
  function boom(){ if (st.t < GAP) return; st.mode = 'done'; st.R = st.t * V; const n = 14 * 60 + 6 + 4 * (st.hist.length - 1); st.hist.push({ at:`${n / 60 | 0}:${String(n % 60).padStart(2, '0')}`, d:st.R }); if (st.hist.length > 4) st.hist.shift(); S.go('ring', 1100, (k, u) => { st.ring = Math.exp(-u * 4.5) * (1 - u); st.ph = u * 1.1; }, { ease:ease.linear }); say(); S.say(`約${km(st.R)}キロメートル先です。${msg.textContent}`); S.kick(); }
  function press(user){ if (st.mode === 'count'){ if (user) st.t = (Date.now() - st.t0) / 1000; boom(); } else flash(user); }
  go.onclick = () => press(true); once(go);
  no.onclick = () => { if (st.mode === 'count') st.mode = 'idle', st.R = 0; else { st.hist = []; st.mode = 'idle'; st.R = 0; st.lost = false; S.go('zoom', 300, ((a) => (k) => { st.k = lerp(a, K0, k); })(st.k)); } shown = ''; say(); S.say(st.hist.length ? '測るのをやめました。' : '記録を消しました。'); S.kick(); };
  function tick(dt){ if (st.mode !== 'count') return; st.t = st.user ? (Date.now() - st.t0) / 1000 : st.t + dt; if (st.t >= MAXT){ st.t = MAXT; st.R = MAXT * V; st.mode = 'done'; st.lost = true; S.say('30秒たったので止めました。'); } st.R = st.t * V; if (st.R * K0 > lim) st.k = Math.min(st.k, lim / st.R); say(); }
  S.rmTick = () => tick(1); S.sim = (dt) => { if (!S.rm) for (const q of rain){ q[1] += dt * q[2] * 1.3; if (q[1] > 1){ q[1] -= 1; q[0] = (q[0] + .37) % 1; } } if (!S.rm) tick(dt); return false; };
  S.draw = () => { const R = st.R * st.k; g.fillStyle = DARK.bg; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(0, 0, W, MH); g.clip(); map(DARK);
    g.strokeStyle = 'rgba(176,186,206,.3)'; g.lineWidth = 1; g.beginPath(); for (const [x, y, s] of rain){ const X = x * (W + 60) - 30, Y = y * (MH + 40) - 20; g.moveTo(X, Y); g.lineTo(X - 5 * s, Y + 17 * s); } g.stroke();
    if (R > .5){ g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); g.fillStyle = LITE.bg; g.fillRect(cx - R, cy - R, R * 2, R * 2); map(LITE);
      if (st.mode === 'count') for (let i = 1; i < 7; i++){ const q = R - i * 8; if (q > 0){ g.strokeStyle = `rgba(35,40,52,${.5 * Math.exp(-i * .5)})`; g.lineWidth = 3.4 - i * .4; g.beginPath(); g.arc(cx, cy, q, 0, TAU); g.stroke(); } } g.restore(); }
    // 前に測った輪
    const tags = [];
    st.hist.forEach((q, i) => { if (st.mode === 'done' && !st.lost && i === st.hist.length - 1) return; const a = (small ? [-2.2, -1, .75, 2.4] : [-2.6, -.5, .7, 2.5])[i % 4], rr = q.d * st.k; g.setLineDash([2, 6]); g.lineCap = 'round'; g.lineWidth = 2; g.strokeStyle = rr < R ? '#6b675d' : '#c9cfdb'; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke(); g.setLineDash([]); tags.push([`${q.at}　${km(q.d)}km`, a, rr, rr < R ? '#ece7da' : '#3a4252', rr < R ? '#3a3a3c' : '#f1ede2', 12]); });
    // 輪のふち：測っている間は音の先頭。鳴ったら、弦のようにふるえて止まる
    if (R > .5){ g.beginPath(); if (st.ring > .004) for (let i = 0; i <= 240; i++){ const a = i / 240 * TAU, q = R + 9 * st.ring * Math.cos(a * 20) * Math.cos(st.ph * TAU * 7); g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q); } else g.arc(cx, cy, R, 0, TAU); const done = st.mode === 'done' && !st.lost; g.lineJoin = 'round'; g.strokeStyle = done ? '#1b1f29' : '#fffdf6'; g.lineWidth = done ? 10 : 4; g.stroke(); if (done){ g.strokeStyle = '#ffd21f'; g.lineWidth = 6; g.stroke(); chip(`いま　${km(st.R)}km`, 1.57, R, '#ffd21f', '#1b1f29', 14); } }
    tags.forEach(q => chip(...q));
    // 自分の場所
    g.fillStyle = '#d6402b'; g.strokeStyle = '#fffdf6'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 7, 0, TAU); g.stroke(); g.fill();
    if (st.mode === 'count' && st.bolt > 0){ g.save(); g.globalAlpha = st.bolt; g.translate(cx, cy - 46); g.scale(1.5, 1.5); g.fillStyle = '#ffd21f'; g.strokeStyle = '#1b1f29'; g.lineWidth = 2; const b = new Path2D('M4-20L-11 3H-2L-6 20L11-5H1L8-20Z'); g.stroke(b); g.fill(b); g.restore(); }
    g.restore(); };
  say(); S.reset = () => { Object.assign(st, { mode:'idle', R:0, t:0, k:K0, hist:seed(), lost:false, ring:0 }); shown = ''; say(); }; S.taken = () => { if (st.mode === 'count'){ st.mode = 'idle'; st.R = 0; shown = ''; say(); } };
  S.auto = [[.15, () => S.tap(go, () => flash(false))], [6, () => S.tap(go, boom)], [11.4, S.reset]]; S.period = 11.8;
}); }
IT.thunder = { name:'音の輪で測る、雷までの距離', en:'Thunder range ring', wide:true, h:430, init:thunder, tags:['距離', '地図', '記録', '広がる輪'],
  desc:'「光った」を押すと、自分の場所から音の輪が、本当の音の速さ（1秒に340m）で地図の上に広がります。まだ鳴らないなら、輪の内側には落ちていません。だから輪が通った所から、地図が明るくなります。「鳴った」を押すと、輪は弦のようにふるえて止まり、その線の上のどこかに落ちたと分かります。前に測った輪と比べれば、近づいているかも見えます。もとは広がる波の輪です。待っている時間がそのまま距離になる場面（音・返事・配達の範囲など）に合います。',
  recipe:[['輪の速さ', '1秒に340m。画面では1kmが64px（せまい画面は小さめ）なので、1秒に約22px'], ['明るくする所', '輪の内側だけ、同じ地図を紙の色 #f1ecdf で描き直す。外は雨雲の色 #232834'], ['鳴った時', '輪が20こぶでふるえ、1.1秒で止まる。線は3倍太い黄 #ffd21f'], ['はみ出す時', '輪が枠に近づいたら、地図のほうを縮めて、輪を枠の中に残す'], ['押しまちがい', '「光った」から0.3秒は「鳴った」を受け付けない。Enter の押しっぱなしも1回'], ['止める時間', '30秒（約10km）で自動で止まる']],
  reduce:'輪は1秒ごとに置き直します。鳴った時のふるえは見せず、止まった輪だけを出します。',
  prompt:'雷までの距離を測るスマホ対応の画面を作ってください。全面を、自分の場所がまん中にある架空の町の地図にします（川・道・線路・建物。1km＝64px）。はじめの地図は雨雲の色 #232834 で、細い斜めの雨を降らせます。黄色 #ffd21f の大きな丸いボタン「光った」を押すと、自分の場所から輪を、半径＝経過秒×0.34km で広げます。輪の内側だけ、同じ地図を明るい紙の色 #f1ecdf で描き直し、「明るくなった所には落ちていません」と書きます。ふちの内側に、音の波として細い輪を6本、うすくしながら続けます。数字は「1.4km以上」と増やします。輪が枠に近づいたら、地図のほうを縮めます。ボタンは「鳴った」に替わり、押すと輪が止まって太い黄色の線になり、20こぶの波で1.1秒だけふるえて静まります。線の上に「いま 2.0km」の札を付け、前に測った輪は点線と時刻で残し、「前より0.7km近づきました」と知らせます。続けて2度押しても測り終わらないよう、押した後0.3秒は受け付けません。30秒で自動で止めます。時間は、画面のコマ数ではなく時計（Date.now）で測ってください。',
  code:`const SPEED = .34;                       // 音の速さ（km/秒）
let t0, state = 'idle';
button.onclick = () => {
  const sec = (Date.now() - t0) / 1000;  // コマ数ではなく、時計で測る
  if (state !== 'count'){ t0 = Date.now(); state = 'count'; }
  else if (sec > .3){ state = 'done'; result = sec * SPEED; }   // 続けて2度押しは受け付けない
};
function draw(){
  if (state === 'count') radius = (Date.now() - t0) / 1000 * SPEED;
  drawMap(DARK);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, radius * scale, 0, Math.PI * 2);
  ctx.clip();                            // 輪の内側＝落ちていないと分かった所
  drawMap(LIGHT);
  ctx.restore();
}` };
NOTE.thunder = { source:[['気象庁：雷から身を守るには', 'https://www.jma.go.jp/jma/kishou/know/toppuu/thunder4-3.html'], ['米国気象局：雷の音のしくみ（英語）', 'https://www.weather.gov/safety/lightning-science-thunder']], checked:CK, verify:'音がおよそ5秒で1マイル（約1.6km）進むこと、雷鳴が聞こえたらすぐ安全な場所へ入ること、やんでから20分以上待つことは資料で読みました。340m は気温15度ほどの時の値で、気温や風で変わります。測った距離は目安で、安全かどうかの判断には使えません。町は架空です。' };

/* ================= 2. 潮の予測機（1本の糸が足す） → 家電の合計 =================
   ひもは左の端で止めてあり、固定の滑車と動く滑車を交互にぬう。滑車が d 下がると、ひもは 2d 引きこまれ、右の端の赤い重りが 2d 上がる。だから重りの高さは、いつも合計 */
const LOADS = [['冷蔵庫', 2.5], ['エアコン', 6.6], ['テレビ', 2.1], ['炊飯器', 13], ['ドライヤー', 12], ['電子レンジ', 15]];   // 平均的な目安（A）
const BREAKER = `
<canvas aria-hidden="true"></canvas>
${LOADS.map(([n, a], i) => i ? `<button type="button" class="tag" role="switch"><b>${n}</b><i>${a}<small>A</small></i></button>` : `<div class="tag" data-on><b>${n}</b><i>${a}<small>A</small></i></div>`).join('')}
<div class="side">
  <p class="cap">同時に使う合計</p><p class="num"></p><p class="msg"></p>
  <p class="pl" id="PID">契約の大きさ</p>
  <div class="seg" role="group" aria-label="契約の大きさ"><button type="button">20A</button><button type="button">30A</button><button type="button">40A</button></div>
</div>`;
function breaker(el){ return app(el, 'breaker', '同時に使える家電を確かめる画面', '札を押すと、その家電を使うことになります。契約の大きさも変えられます。', BREAKER.replace(' id="PID"', ''), (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, CH = small ? H - 226 : H, g = canvas(cv, W, CH), tags = $$(S.box, '.tag'), segs = $$(S.box, '.seg button'), num = $(S.box, '.num'), msg = $(S.box, '.msg'); S.size(S.box);
  const n = LOADS.length, X0 = small ? 6 : 26, XE = small ? W - 66 : 560, r = (XE - X0) / (n * 4 + 1), px = (i) => X0 + r * (2 + i * 4), fx = (i) => X0 + r * (4 + i * 4), TOP = small ? 34 : 58, SC = small ? 4.7 : 6, D = SC / 2, Y0 = CH - (small ? 24 : 26), base = TOP + r + (small ? 26 : 38), BH = small ? 22 : 30, seat = Math.max(r, small ? 9 : 12), WW = small ? W : XE + 110;
  const st = { on:[1, 1, 1, 0, 0, 0], cap:30, lim:30, y:[], v:[], lev:0, lv:0, dark:0 };
  const want = () => LOADS.reduce((s, [, a], i) => s + (st.on[i] ? a : 0), 0), over = (t = want()) => t > st.cap + 1e-6, A = (v) => (Math.round(v * 10) / 10).toFixed(1);
  LOADS.forEach(([, a], i) => { st.y[i] = st.on[i] ? a : 0; st.v[i] = 0; });
  const now = () => st.y.reduce((a, b) => a + b, 0);
  function advice(t){   // 1つ止めれば足りる物のうち、いちばん小さい物をすすめる。冷蔵庫は止めない
    const c = LOADS.map(([m, a], i) => [m, a, i]).filter(([, a, i]) => i && st.on[i] && t - a <= st.cap + 1e-6).sort((a, b) => a[1] - b[1])[0]; return c ? `${c[0]}を止めると${A(t - c[1])}Aになります。` : '1つ止めるだけでは足りません。'; }
  function say(){ const t = want(), o = over(t); num.innerHTML = `${A(t)}<small>A</small>`; num.toggleAttribute('data-over', o); msg.toggleAttribute('data-over', o); msg.textContent = o ? `${A(t - st.cap)}Aこえて、ブレーカーが切れます。${advice(t)}` : `切れません。あと${A(st.cap - t)}A使えます。`; tags.forEach((b, i) => { b.toggleAttribute('data-on', !!st.on[i]); if (i){ b.setAttribute('aria-checked', !!st.on[i]); b.setAttribute('aria-label', `${LOADS[i][0]} ${LOADS[i][1]}アンペア`); } }); segs.forEach((b, i) => b.setAttribute('aria-pressed', st.cap === 20 + i * 10)); }
  const talk = () => { say(); S.say(`合計${A(want())}アンペア。${msg.textContent}`); S.kick(); };
  const flip = (i) => { st.on[i] = st.on[i] ? 0 : 1; talk(); }, plan = (c) => { const a = st.lim; st.cap = c; S.go('lim', 600, (k) => { st.lim = lerp(a, c, k); }); talk(); };
  tags.forEach((b, i) => { if (i) b.onclick = () => flip(i); }); once(...tags.slice(1), ...segs); segs.forEach((b, i) => { b.onclick = () => plan(20 + i * 10); });
  // 滑車は、行き過ぎない動き（臨界減衰）で下がる。行き過ぎると、まだ入るのに切れたように見えるため
  S.sim = (dt) => { let mv = 0; for (let i = 0; i < n; i++){ const w = 7.4, to = st.on[i] ? LOADS[i][1] : 0; st.v[i] += (w * w * (to - st.y[i]) - 2 * w * st.v[i]) * dt; st.y[i] += st.v[i] * dt; mv += Math.abs(to - st.y[i]) + Math.abs(st.v[i]) * .1; }
    const off = now() > st.lim + .05 ? 1 : 0; st.lv += (900 * (off - st.lev) - 34 * st.lv) * dt; st.lev += st.lv * dt; st.dark += (off - st.dark) * Math.min(1, dt * 9); return mv > .02 || Math.abs(off - st.lev) > .01; };
  const wall = layer(WW, CH, (q) => { q.fillStyle = '#e9f0ee'; q.fillRect(0, 0, W, CH); const s = small ? 34 : 50, k = rng(4); for (let y = -8, j = 0; y < CH; y += s, j++) for (let x = -(j % 2) * s; x < W; x += s * 2){ q.fillStyle = `rgba(${k() < .5 ? '255,255,255' : '160,190,190'},${.1 + k() * .22})`; q.beginPath(); q.roundRect(x + 1.5, y + 1.5, s * 2 - 3, s - 3, 3); q.fill(); q.strokeStyle = 'rgba(150,175,176,.42)'; q.lineWidth = 1; q.stroke(); }
    // 上のはりと、右の目もり
    const bh = small ? 14 : 18; q.fillStyle = '#16264d'; q.fillRect(0, TOP - r - bh - 4, XE + (small ? 24 : 40), bh); q.fillStyle = '#c4d2d1'; if (!small) q.fillRect(WW - 1, 0, 1, CH); const gx = XE + (small ? 13 : 24); q.fillStyle = '#fffefa'; q.beginPath(); q.roundRect(XE - (small ? 13 : 18), Y0 - 52 * SC - 6, gx - XE + (small ? 40 : 60), 52 * SC + 20, 6); q.fill(); q.strokeStyle = '#16264d'; q.lineWidth = 2; q.stroke(); q.fillStyle = '#16264d'; q.font = `700 ${small ? 12 : 14}px ${SANS}`; q.textBaseline = 'middle';
    for (let a = 0; a <= 50; a += 2){ const y = Y0 - a * SC, L = a % 10 ? 5 : 10; q.fillRect(gx, y - .75, L, 1.5); if (a % 10 === 0) q.fillText(a, gx + (small ? 9 : 13), y - (small ? 8 : 9)); } });
  const drum = (R, big) => layer(R * 2 + 4, R * 2 + 4, (q) => { q.translate(R + 2, R + 2); const G = q.createLinearGradient(-R, -R, R, R); G.addColorStop(0, '#f6d98a'); G.addColorStop(.5, '#d2a03c'); G.addColorStop(1, '#8f6417'); q.fillStyle = G; q.beginPath(); q.arc(0, 0, R, 0, TAU); q.fill(); q.fillStyle = '#7b5612'; for (let i = 0; i < 5; i++){ const a = i / 5 * TAU; q.beginPath(); q.arc(Math.cos(a) * R * .55, Math.sin(a) * R * .55, R * .16, 0, TAU); q.fill(); } q.fillStyle = '#16264d'; q.beginPath(); q.arc(0, 0, R * .2, 0, TAU); q.fill(); });
  const PUL = drum(r - 1.2);
  const wheel = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); const s = r + .8; g.drawImage(PUL, -s, -s, s * 2, s * 2); g.restore(); };
  S.draw = () => { g.clearRect(0, 0, W, CH); g.drawImage(wall, 0, 0, WW, CH); const tot = now(), hy = (i) => base + st.y[i] * D, by = Y0 - tot * SC, ly = Y0 - st.lim * SC, gx = XE + (small ? 13 : 24);
    // 切れたら、壁だけを暗くする（ひもと重りは、はっきり見せたまま）
    if (st.dark > .01){ g.fillStyle = `rgba(14,22,48,${.62 * st.dark})`; g.beginPath(); g.rect(0, 0, WW, CH); g.roundRect(XE - (small ? 13 : 18), Y0 - 52 * SC - 6, gx - XE + (small ? 40 : 60), 52 * SC + 20, 6); g.fill('evenodd'); }
    // ブレーカーが切れる所：重りがレバーを押し上げる
    g.fillStyle = 'rgba(216,50,31,.16)'; g.fillRect(XE - (small ? 12 : 17), Y0 - 52 * SC - 5, gx - XE + (small ? 38 : 58), ly - (Y0 - 52 * SC - 5)); g.fillStyle = '#d8321f'; g.fillRect(XE - (small ? 12 : 17), ly - 1.5, gx - XE + (small ? 38 : 58), 3);
    // 固定の滑車を先に、動く滑車のつり金具
    for (let i = 0; i < n; i++){ g.strokeStyle = '#16264d'; g.lineWidth = small ? 2 : 3; g.beginPath(); g.moveTo(fx(i), TOP - r - 4); g.lineTo(fx(i), TOP); g.moveTo(px(i), hy(i)); g.lineTo(px(i), hy(i) + seat + 8); g.stroke(); }
    let pull = 0; for (let i = 0; i < n; i++){ const d = st.y[i] * D; wheel(px(i), hy(i), -(pull + d) / r); pull += 2 * d; wheel(fx(i), TOP, pull / r); }
    // ひも：左の端から順にたどる。しまは左の端からの長さで決まるので、引かれた分だけ流れて見える
    const p = new Path2D(); p.moveTo(X0 + r, TOP - r - 4); for (let i = 0; i < n; i++){ p.lineTo(px(i) - r, hy(i)); p.arc(px(i), hy(i), r, Math.PI, 0, true); p.lineTo(px(i) + r, TOP); p.arc(fx(i), TOP, r, Math.PI, 0, false); } p.lineTo(XE, by - BH);
    g.lineJoin = 'round'; g.lineWidth = small ? 3.4 : 5; g.strokeStyle = '#c42a18'; g.stroke(p); g.lineWidth = small ? 3.4 : 5; g.strokeStyle = '#fff1df'; g.setLineDash(small ? [2, 6] : [3, 9]); g.stroke(p); g.setLineDash([]);
    // 赤い重り。上の面が、いまの合計
    const bw = small ? 20 : 28; g.fillStyle = '#d8321f'; g.beginPath(); g.roundRect(XE - bw / 2, by, bw, BH, 4); g.fill(); g.fillStyle = '#8f1a0d'; g.fillRect(XE - bw / 2, by + BH - 6, bw, 4); g.fillStyle = '#d8321f'; g.beginPath(); g.moveTo(XE + bw / 2 - 1, by); g.lineTo(gx + (small ? 1 : 3), by); g.lineTo(XE + bw / 2 - 1, by + 9); g.fill(); g.fillRect(XE - 2, by - BH, 4, BH + 2);
    // レバー
    const a = lerp(.5, -.75, clamp(st.lev, -.1, 1.15)), Ln = small ? 26 : 42, hx = small ? 9 : 13; g.save(); g.translate(gx + (small ? 39 : 66), ly - (small ? 12 : 18)); g.fillStyle = '#16264d'; g.beginPath(); g.roundRect(-hx, -(small ? 16 : 24), hx * 2, small ? 36 : 52, 5); g.fill(); g.save(); g.rotate(-a); g.fillStyle = st.lev > .5 ? '#d8321f' : '#fffefa'; g.strokeStyle = '#16264d'; g.lineWidth = 2; g.beginPath(); g.roundRect(-Ln, -(small ? 4 : 6), Ln + 4, small ? 8 : 12, small ? 4 : 6); g.fill(); g.stroke(); g.restore(); g.fillStyle = '#fffefa'; g.font = `900 ${small ? 12 : 16}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(st.lev > .5 ? '切' : '入', 0, small ? 7 : 11); g.restore();
    tags.forEach((b, i) => { b.style.transform = `translate(${px(i) - b.offsetWidth / 2}px, ${hy(i) + seat + 6}px)`; }); };
  const init = () => { st.on = [1, 1, 1, 0, 0, 0]; st.cap = 30; }; say(); S.reset = () => { init(); plan(30); };
  S.auto = [[.3, () => S.tap(tags[3], () => flip(3))], [2.1, () => S.tap(tags[4], () => flip(4))], [6.2, () => S.tap(tags[3], () => flip(3))], [8.6, () => S.tap(segs[2], () => plan(40))], [10.2, () => S.tap(tags[5], () => flip(5))], [13.4, S.reset]]; S.period = 14.4;
}); }
IT.breaker = { name:'1本のひもが足す、家電の合計', en:'One-string load adder', wide:true, h:430, init:breaker, tags:['合計', '上限', '切り替え', '滑車'],
  desc:'使う家電の札を押すと、札の重さでひもが引きこまれ、右の赤い重りが、増えた分だけ上がります。重りが契約の線に届くと、ブレーカーのレバーが押し上げられて「切」になります。どの札がどれだけ場所を取るかが、下がった長さでそのまま見えます。もとは潮の予測機で、たくさんの輪の上下を1本の糸が足していました。電気・荷物の重さ・予算のように、「合計が上限をこえないか」を組み合わせて試す画面に合います。',
  recipe:[['足し算', '札が d 下がると、ひもは 2d 引かれる。重りの高さ＝2×（下がった長さの合計）。1Aで6px'], ['動き方', '行き過ぎない動き（臨界減衰・約0.6秒）。行き過ぎると、まだ入るのに切れたように見えるため'], ['ひものしま', '左の端からの長さで決まる。引かれた分だけ、滑車の上を流れる'], ['こえた時', 'レバーが上へはね、壁が暗くなる。止めれば足りる物のうち、いちばん小さい物を文で知らせる'], ['家電', '冷蔵庫2.5・エアコン6.6・テレビ2.1・炊飯器13・ドライヤー12・電子レンジ15（A）'], ['色', 'タイル #e9f0ee・紺 #16264d・赤 #d8321f・真ちゅう']],
  reduce:'札と重りは、途中を見せずに、下がった所・上がった所へすぐ移ります。',
  prompt:'同時に使う家電の合計を確かめる画面を作ってください。背景は台所の白いタイル（#e9f0ee）、部品は紺 #16264d、ひもは赤と白のしま。上のはりに固定の滑車を6個、その間に動く滑車を6個置き、1本のひもを左の端から「動く滑車の下 → 固定の滑車の上」と交互にぬわせ、右の端に赤い重り #d8321f をつるします。動く滑車の下には、家電の名前（たて書き）とアンペア数を書いた札を付け、札を本物のボタン（role="switch"）にします。冷蔵庫2.5・エアコン6.6・テレビ2.1・炊飯器13・ドライヤー12・電子レンジ15。押すと、札がアンペア数×3px 下がり、赤い重りはその2倍上がります。重りの横に0〜50Aの目もりを置くと、重りの上の面がいつも合計を指します。動きは約0.6秒で、行き過ぎない（臨界減衰の）ばねにしてください。契約の大きさは20・30・40Aから選び、その高さに赤い線とブレーカーのレバーを置きます。重りが線をこえたらレバーが上へはねて「切」になり、壁だけを暗くし、「6.2Aこえて、ブレーカーが切れます。エアコンを止めると…」のように、1つ止めれば足りる物を知らせます。合計の数字は大きく、文の場所の高さは決めておいて、文の長さで下がずれないようにします。',
  code:`// 札は、行き過ぎない動きで下がる（w = 7.4）
for (const p of pulleys){
  p.v += (w * w * (p.target - p.a) - 2 * w * p.v) * dt;
  p.a += p.v * dt;                       // いま下がっている分（A）
}
const total = pulleys.reduce((s, p) => s + p.a, 0);
const weightY = zeroY - total * PX;      // ひもは2倍引かれる。札は PX/2 ずつ下がる
// ひも：左の端から順にぬう
path.moveTo(left, top);
pulleys.forEach(p => {
  const y = base + p.a * PX / 2;
  path.lineTo(p.x - r, y);   path.arc(p.x, y, r, Math.PI, 0, true);
  path.lineTo(p.x + r, top); path.arc(p.x + 2 * r, top, r, Math.PI, 0);
});
path.lineTo(endX, weightY);
const tripped = total > contract;` };
NOTE.breaker = { source:[['環境省 デコ活：家電の消費電力とアンペア数の目安', 'https://ondankataisaku.env.go.jp/decokatsu/kaiteki/topics/20201222_01.html'], ['米国海洋大気庁：潮の予測機（英語）', 'https://tidesandcurrents.noaa.gov/predmach.html']], checked:CK, verify:'6つの家電のアンペア数は、環境省のページにある平均的な目安です。製品や使い方で変わるので、本当の値は取扱説明書で確かめてください。本物のブレーカーは、少しこえただけではすぐに切れないことがあり、部屋ごとの小さなブレーカーが先に切れることもあります。見本は合計だけを比べています。' };

/* ---- 登録 ---- */
const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'ui', label:'UIに生かす', icon:'▣', intro:'ほかのタブで見た動きを、測る・確かめる・合わせる・選ぶなどの<b>画面の用事</b>に合わせて作り直しました。動きは飾りではなく、距離・合計・平均・強さなどの<b>実際の値</b>から計算しています。それぞれの説明に、もとの波や弦と、なぜその場面に合うかを書いています。触ると自動の実演が止まり、マウス・指・キーボードで操作できます。店・施設の名前や数値は、すべて架空です。', sections:[
{ title:'測る・足す・確かめる', note:'目に見えない距離・合計・届きぐあいを、動きで見えるようにします。', layout:'cards lg', items:pick('thunder', 'breaker', 'wifi') },
{ title:'合わせる・詰める', note:'細かいずれや、むだな間を、大きく見せて直します。', layout:'cards lg', items:pick('split', 'subs', 'pleat') },
{ title:'決める・選ぶ', note:'鳴らす強さ、行く時間、当番の日を、結果を見ながら決めます。', layout:'cards lg', items:pick('chart', 'gate', 'chores') },
].filter(s => s.items.length) });
const notes = {}; for (const k in NOTE) if (IT[k]) notes[IT[k].name] = NOTE[k];
VD.annotate(TABS, notes);
})();
