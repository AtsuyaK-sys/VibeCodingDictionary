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
