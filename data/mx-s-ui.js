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
  // 別のタブに移って、かくれている間（幅0）は組み立て直さない。見えるようになった時に、もう一度確かめる
  const eye = new ResizeObserver(() => { if (el.clientWidth){ eye.disconnect(); again(); } });
  let stop = make(el, ...a); const F = document.fonts, again = () => requestAnimationFrame(() => { const S = stop.S; if (!el.isConnected) return; if (!el.clientWidth){ eye.observe(el); return; } if (!S.touched && S.t < 3 && S.fit.some(([x, w, h]) => Math.abs(x.clientWidth - w) > 1 || Math.abs(x.clientHeight - h) > 1)){ stop(); el.textContent = ''; stop = make(el, ...a); } else if (S.refont){ S.refont(); S.paint(); } });
  if (F && F.addEventListener) F.addEventListener('loadingdone', again);
  return () => { if (F && F.removeEventListener) F.removeEventListener('loadingdone', again); eye.disconnect(); stop(); };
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
   光った瞬間から、音の輪を 1秒に340m で地図の上に広げる。まだ鳴らないなら、いまの雷は輪より遠い。鳴った瞬間の輪が、光った所までのおよその距離。輪の中は「安全」ではないので、注意の茶だいだいでぬる */
const THUNDER = `
<canvas aria-hidden="true"></canvas>
<div class="side">
  <p class="cap"></p><p class="num"></p><p class="msg"></p><p class="safe"><span>光るか鳴るかしたら、もう危ない。</span><span>測るのは建物か車の中で</span></p>
  <button type="button" class="go"></button>
  <button type="button" class="no"></button>
</div>`;
function thunder(el){ return app(el, 'thunder', '雷までの距離を測る画面', '光ったら押し、鳴ったらもう一度押します。', THUNDER, (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, MH = small ? H - 290 : H, g = canvas(cv, W, H), go = $(S.box, '.go'), no = $(S.box, '.no'), cap = $(S.box, '.cap'), num = $(S.box, '.num'), msg = $(S.box, '.msg'); S.size(S.box);
  const cx = small ? W / 2 : 326 + (W - 326) / 2, cy = MH / 2, V = .34, MAXT = 30, GAP = .3, K0 = small ? Math.min(W, MH) * .5 / 2.95 : 64, lim = Math.min(small ? W / 2 : (W - 326) / 2, MH / 2) - 16;
  const st = { mode:'idle', t:0, t0:0, user:false, R:0, k:K0, ring:0, ph:0, hist:[] }, seed = () => [{ at:'14:02', d:3.5 }, { at:'14:06', d:2.7 }]; st.hist = seed();
  // 地図（1=1km）。架空の川べりの町
  const road = new Path2D('M-12 1.4C-7 .6-4.6 2.2-2.4 1.5S2 .6 4.4 1.6 9 3 12 2.2M-1.2-9C-.8-5-1.9-2.4-1-.4S1.8 2.6 1.4 5 2 8 2.4 9M-9-3.4C-6-2.6-3.6-3.2-1.5-2.4S3-1.3 5-2.4 9-3.4 12-3M4.4 1.6C4-0 5.4-1 5-2.4S6-6 5.6-9M-5.6 9C-5-5 -4.8 5-5.2 1.9S-6.4-1-5.6-2.9-6-7-6.4-9'), lane = new Path2D('M-1 -.4L.9-.5M.9-.5L2.2.95M-2.4 1.5L-2.8 .2L-1.4-.9M2.2.95L2.9-.3L1.6-1.75M-3.6 1.85L-3.4 3.2L.9 3.1M2.9-.3L4.55-.2M-2.8.2L-5.3.4M3 3.4L3.2 1.2M-1.2-4.4L2.1-4.1L2.3-1.65');
  const river = new Path2D('M-12-1.6C-8-.9-7.2.6-4.4-.4S-1.4-4.2 1.4-5 6-6.4 7.6-9'), rail = new Path2D('M-12 4.4C-6 3.6-3 2.7.2 2.2S7 .4 12-1.4'), lake = new Path2D('M2.6 3.9C3.4 3.4 5 3.6 5.5 4.3S5.2 5.9 4 5.7 1.9 4.5 2.6 3.9Z'), hill = [1, .72, .44].map(s => { const p = new Path2D(), n = 40; for (let i = 0; i <= n; i++){ const a = i / n * TAU, r = s * (1.5 + .22 * Math.sin(a * 3 + 1) + .12 * Math.sin(a * 5)); p[i ? 'lineTo' : 'moveTo'](7.4 + r * 1.25 * Math.cos(a), -5.2 + r * Math.sin(a) + 4.7); } return p; });
  const PL = [['駅', .25, 2.18, 1], ['学校', -2.8, .2, 1], ['球場', 2.95, -.32, 1], ['川原', -4.4, -.42, 0], ['丘', 7.4, -.5, 0]];
  const r = rng(9), blocks = Array.from({ length:420 }, () => { const a = r() * TAU, d = .22 + 4.6 * Math.pow(r(), .62); return [Math.cos(a) * d * 1.25, Math.sin(a) * d, .06 + r() * .15, .05 + r() * .1, -.12 + (r() < .3 ? .5 : 0)]; });
  const rain = Array.from({ length:small ? 70 : 150 }, () => [r(), r(), .6 + r() * .8]);
  function draw0(c, g){
    g.save(); g.translate(cx, cy); g.scale(st.k, st.k); g.lineCap = 'round'; g.lineJoin = 'round'; const px = 1 / st.k;
    g.fillStyle = c.block; for (const [x, y, w, h, a] of blocks){ g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-w / 2, -h / 2, w, h); g.restore(); }
    g.strokeStyle = c.water; g.lineWidth = Math.max(.26, 5 * px); g.stroke(river); g.fillStyle = c.water; g.fill(lake); g.strokeStyle = c.hill; g.lineWidth = px; hill.forEach(p => g.stroke(p));
    g.strokeStyle = c.bg; g.lineWidth = 7 * px; g.stroke(lane); g.stroke(road); g.strokeStyle = c.road; g.lineWidth = 1.6 * px; g.stroke(lane); g.lineWidth = 3.4 * px; g.stroke(road); g.strokeStyle = c.rail; g.lineWidth = 2.4 * px; g.stroke(rail); g.setLineDash([4 * px, 4 * px]); g.strokeStyle = c.bg; g.lineCap = 'butt'; g.lineWidth = 1.2 * px; g.stroke(rail); g.setLineDash([]); g.restore();
    g.font = `700 12px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (!small || st.k > K0 * .7) for (const [n, x, y, dot] of PL){ const X = cx + x * st.k, Y = cy + y * st.k; if (X < (small ? 20 : 340) || X > W - 20) continue; if (dot){ g.fillStyle = c.ink; g.fillRect(X - 3, Y - 3, 6, 6); } g.lineWidth = 3; g.strokeStyle = c.bg; g.strokeText(n, X, Y + (dot ? 14 : 0)); g.fillStyle = c.ink; g.fillText(n, X, Y + (dot ? 14 : 0)); }
  }
  // 大きさが変わらない間は、描いておいた地図を置くだけにする
  const pic = new Map(); let lastK = 0; function map(c){ const q = pic.get(c); if (q && q.k === st.k) return g.drawImage(q.c, 0, 0, W, MH); if (st.k !== lastK) return draw0(c, g); const n = { k:st.k, c:layer(W, MH, (b) => { b.fillStyle = c.bg; b.fillRect(0, 0, W, MH); draw0(c, b); }) }; pic.set(c, n); g.drawImage(n.c, 0, 0, W, MH); }
  const DARK = { bg:'#232834', block:'#2e3442', water:'#1a1e28', hill:'#39404f', road:'#414959', rail:'#525b6d', ink:'#a9b0bf' }, WARN = { bg:'#7d4314', block:'#935725', water:'#4c4a4c', hill:'#a3672f', road:'#d99a4e', rail:'#34200f', ink:'#fff3dc' };
  // 札：置いた所を used に覚えて、次の札が重ならないようにする
  let used = []; const FAR = Math.hypot(small ? W / 2 : (W - 326) / 2, MH / 2) - 14, X0 = small ? 4 : 330, wide = (txt, sz) => { g.font = `700 ${sz}px ${SANS}`; return g.measureText(txt).width + 14; };
  const plate = (txt, x, y, bg, fg, sz) => { const w = wide(txt, sz), h = sz + 9; x = clamp(x, X0 + w / 2, W - 4 - w / 2); y = clamp(y, 4 + h / 2, MH - 4 - h / 2); used.push([x - w / 2, y - h / 2, w, h]); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = bg; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); g.fillStyle = fg; g.fillText(txt, x, y + .5); };
  // 前の記録の札：輪の上の好きな角度から始めて、枠に入り、ほかの札と重ならない所をさがす。無ければ輪から離して、線で結ぶ
  const PREF = small ? [-2.2, -1, .75, 2.4] : [-2.6, -.5, .7, 2.5], hits = (x, y, w, h) => used.some(u => x < u[0] + u[2] + 3 && x + w + 3 > u[0] && y < u[1] + u[3] + 3 && y + h + 3 > u[1]);
  function record(q, i, rr, bg, fg){ const out = rr > FAR, txt = `${q.at}　${km(q.d)}km${out ? '（枠の外）' : ''}`, w = wide(txt, 12), h = 21, ok = (a, e) => { const x = cx + Math.cos(a) * (rr + e), y = cy + Math.sin(a) * (rr + e); return rr + e > 0 && x - w / 2 >= X0 && x + w / 2 <= W - 4 && y - h / 2 >= 4 && y + h / 2 <= MH - 4 && !hits(x - w / 2, y - h / 2, w, h); };
    if (!q.p || !ok(...q.p)){ q.p = null; find: for (let e = 0; e <= 320; e += 8) for (let k = 0; k < 48; k++) for (const v of e ? [e, -e] : [0]){ const a = PREF[i % 4] + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * TAU / 48; if (ok(a, v)){ q.p = [a, v]; break find; } } }
    const [a, e] = q.p || [PREF[i % 4], 0], x = cx + Math.cos(a) * (rr + e), y = cy + Math.sin(a) * (rr + e); used.push([x - w / 2, y - h / 2, w, h]); if (e && !out){ g.strokeStyle = fg; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); g.lineTo(x, y); g.stroke(); } return () => plate(txt, x, y, bg, fg, 12); }
  const km = (d) => d.toFixed(1), last = () => st.hist[st.hist.length - 1];
  let shown = '';
  function say(){ const m = st.mode, d = st.R, lock = m === 'count' && st.t < GAP, key = m + (m === 'count' ? lock + km(d) : st.hist.length + (st.lost ? 'x' : '')); if (key === shown) return; shown = key;
    const p = st.hist[st.hist.length - 2], q = last();
    cap.textContent = m === 'count' ? 'まだ鳴らないなら、輪より遠い' : m === 'done' ? st.lost ? '30秒で止めました' : '雷までの距離' : '雷までの距離を測る';
    num.innerHTML = m === 'idle' ? '光ったら' : st.lost ? '距離不明' : `${km(d)}<small>km${m === 'count' ? '以上' : ''}</small>`;
    msg.textContent = m === 'idle' ? 'ボタンを押すと、音の輪が本当の速さで広がります。鳴ったら、もう一度押してください。' : m === 'count' ? '色の変わった所は、音が通った所です。次の雷は、輪の中に落ちることもあります。' : st.lost ? '「鳴った」が押されていません。距離は分かりません。光が見えたら、音がしなくても中へ。' : `黄色い線のあたりで光りました。${p && Math.abs(p.d - q.d) >= .05 ? p.d > q.d ? `前より${km(p.d - q.d)}km近い所です。` : '前より遠い所ですが、まだ外へ出ない。' : ''}鳴りやんでから30分以上たつまで、中で待つ。`;
    go.textContent = m === 'count' ? '鳴った' : m === 'done' ? 'また光った' : '光った'; go.dataset.s = m; if (lock) go.setAttribute('aria-disabled', 'true'); else go.removeAttribute('aria-disabled'); no.textContent = m === 'count' ? '測るのをやめる' : '記録を消す'; }
  function flash(user){ Object.assign(st, { mode:'count', t:0, t0:Date.now(), user, R:0, lost:false, ring:0, bolt:1 }); st.hist.forEach(q => { q.p = null; }); S.go('zoom', 300, ((a) => (k) => { st.k = lerp(a, K0, k); })(st.k)); S.go('bolt', 700, (k) => { st.bolt = 1 - k; }); say(); S.say('測り始めました。鳴ったら、もう一度押してください。光るか鳴るかしたら、もう危ない。測るのは建物か車の中で。'); if (S.rm) S.paint(); }
  function boom(){ if (st.t < GAP) return; st.mode = 'done'; st.R = st.t * V; const n = 14 * 60 + 6 + 4 * (st.hist.length - 1); st.hist.push({ at:`${n / 60 | 0}:${String(n % 60).padStart(2, '0')}`, d:st.R }); if (st.hist.length > 4) st.hist.shift(); S.go('ring', 1100, (k, u) => { st.ring = Math.exp(-u * 4.5) * (1 - u); st.ph = u * 1.1; }, { ease:ease.linear }); say(); S.say(`約${km(st.R)}キロメートル先です。${msg.textContent}`); S.kick(); }
  function press(user){ if (st.mode === 'count'){ if (user) st.t = (Date.now() - st.t0) / 1000; boom(); } else flash(user); }
  go.onclick = () => press(true); once(go);
  no.onclick = () => { if (st.mode === 'count') st.mode = 'idle', st.R = 0; else { st.hist = []; st.mode = 'idle'; st.R = 0; st.lost = false; S.go('zoom', 300, ((a) => (k) => { st.k = lerp(a, K0, k); })(st.k)); } shown = ''; say(); S.say(st.hist.length ? '測るのをやめました。' : '記録を消しました。'); S.kick(); };
  function tick(dt){ if (st.mode !== 'count') return; st.t = st.user ? (Date.now() - st.t0) / 1000 : st.t + dt; if (st.t >= MAXT){ st.t = MAXT; st.mode = 'done'; st.lost = true; st.R = 0; st.k = K0; say(); S.say(`30秒たったので止めました。${msg.textContent}`); return; } st.R = st.t * V; if (st.R * K0 > lim) st.k = Math.min(st.k, lim / st.R); say(); }
  S.rmTick = () => tick(1); S.sim = (dt) => { if (!S.rm) for (const q of rain){ q[1] += dt * q[2] * 1.3; if (q[1] > 1){ q[1] -= 1; q[0] = (q[0] + .37) % 1; } } if (!S.rm) tick(dt); return false; };
  S.draw = () => { const R = st.R * st.k; g.fillStyle = DARK.bg; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(0, 0, W, MH); g.clip(); map(DARK);
    g.strokeStyle = 'rgba(176,186,206,.3)'; g.lineWidth = 1; g.beginPath(); for (const [x, y, s] of rain){ const X = x * (W + 60) - 30, Y = y * (MH + 40) - 20; g.moveTo(X, Y); g.lineTo(X - 5 * s, Y + 17 * s); } g.stroke();
    if (R > .5){ g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); g.fillStyle = WARN.bg; g.fillRect(cx - R, cy - R, R * 2, R * 2); map(WARN);
      if (st.mode === 'count') for (let i = 1; i < 7; i++){ const q = R - i * 8; if (q > 0){ g.strokeStyle = `rgba(255,232,190,${.5 * Math.exp(-i * .5)})`; g.lineWidth = 3.4 - i * .4; g.beginPath(); g.arc(cx, cy, q, 0, TAU); g.stroke(); } } g.restore(); }
    // 前に測った輪
    const tags = []; let now = false; used = [[cx - 9, cy - 9, 18, 18]]; if (!small) used.push([W - 48, 0, 48, 48]);
    st.hist.forEach((q, i) => { if (st.mode === 'done' && !st.lost && i === st.hist.length - 1) return; const rr = q.d * st.k; if (rr <= FAR){ g.setLineDash([2, 6]); g.lineCap = 'round'; g.lineWidth = 2; g.strokeStyle = rr < R ? '#ffe2b4' : '#c9cfdb'; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke(); g.setLineDash([]); } tags.push([q, i, rr, rr < R ? '#4a2609' : '#3a4252', rr < R ? '#fff3dc' : '#f1ede2']); });
    // 輪のふち：測っている間は音の先頭。鳴ったら、弦のようにふるえて止まる
    if (R > .5){ g.beginPath(); if (st.ring > .004) for (let i = 0; i <= 240; i++){ const a = i / 240 * TAU, q = R + 9 * st.ring * Math.cos(a * 20) * Math.cos(st.ph * TAU * 7); g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q); } else g.arc(cx, cy, R, 0, TAU); const done = st.mode === 'done' && !st.lost; g.lineJoin = 'round'; g.strokeStyle = done ? '#1b1f29' : '#fffdf6'; g.lineWidth = done ? 10 : 4; g.stroke(); if (done){ g.strokeStyle = '#ffd21f'; g.lineWidth = 6; g.stroke(); now = true; } }
    // 輪の中の名札：安全な場所に見えないように、輪の大きさにかかわらず、いつも書く（光った絵が消えてから出る）
    if (now) plate(`いま　${km(st.R)}km`, cx, cy + Math.max(R, 24), '#ffd21f', '#1b1f29', 14);
    if (R > .5 && !st.lost){ g.globalAlpha = st.mode === 'count' && !S.rm ? clamp(1 - st.bolt * 1.6, 0, 1) : 1; plate('音が通った所（安全ではない）', cx, cy - clamp(R * .5, 28, small ? 32 : 70), '#fff3dc', '#5a2c06', small ? 12 : 13); g.globalAlpha = 1; }
    tags.map(q => record(...q)).forEach(f => f());   // 先に線、上に札
    // 自分の場所
    g.fillStyle = '#d6402b'; g.strokeStyle = '#fffdf6'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 7, 0, TAU); g.stroke(); g.fill();
    if (st.mode === 'count' && st.bolt > 0){ g.save(); g.globalAlpha = st.bolt; g.translate(cx, cy - 46); g.scale(1.5, 1.5); g.fillStyle = '#ffd21f'; g.strokeStyle = '#1b1f29'; g.lineWidth = 2; const b = new Path2D('M4-20L-11 3H-2L-6 20L11-5H1L8-20Z'); g.stroke(b); g.fill(b); g.restore(); }
    g.restore(); lastK = st.k; };
  S.refont = () => pic.clear();
  say(); S.reset = () => { Object.assign(st, { mode:'idle', R:0, t:0, k:K0, hist:seed(), lost:false, ring:0 }); shown = ''; say(); }; S.taken = () => { if (st.mode === 'count'){ st.mode = 'idle'; st.R = 0; shown = ''; say(); } };
  S.auto = [[.15, () => S.tap(go, () => flash(false))], [6, () => S.tap(go, boom)], [11.4, S.reset]]; S.period = 11.8;
}); }
IT.thunder = { name:'音の輪で測る、雷までの距離', en:'Thunder range ring', wide:true, h:430, init:thunder, tags:['距離', '地図', '記録', '広がる輪'],
  desc:'「光った」を押すと、自分の場所から音の輪が、本当の音の速さ（1秒に340m）で地図の上に広がります。まだ鳴らないなら、いまの雷は輪より遠くで光っています。「鳴った」を押すと、輪は弦のようにふるえて止まり、その線のあたりで光ったと分かります。輪の中は「音が通った所」というだけで、安全な場所ではありません。次の雷は中に落ちることもあるので、注意の色でぬり、「測るのは建物か車の中で」をいつも出しておきます。30秒たっても「鳴った」が押されない時は、聞き逃しや押し忘れかもしれないので、「遠い」とは言わず、「距離不明」と出します。前に測った輪と比べれば、近づいているかも見えます。もとは広がる波の輪です。待っている時間がそのまま距離になる場面（音・返事・配達の範囲など）に合います。',
  recipe:[['輪の速さ', '1秒に340m。画面では1kmが64px（せまい画面は小さめ）なので、1秒に約22px'], ['輪の中の色', '同じ地図を、注意の茶だいだい #7d4314 で描き直す。明るい色や緑は、安全に見えるので使わない。外は雨雲の色 #232834'], ['いつも出す文', '「光るか鳴るかしたら、もう危ない。測るのは建物か車の中で」。測る前・測っている間・測った後の全部で出す'], ['鳴った時', '輪が20こぶでふるえ、1.1秒で止まる。線は3倍太い黄 #ffd21f'], ['はみ出す時', '輪が枠に近づいたら、地図のほうを縮めて、輪を枠の中に残す'], ['押しまちがい', '「光った」から0.3秒は「鳴った」を受け付けない。Enter の押しっぱなしも1回'], ['止める時間', '30秒で自動で止まる。距離は出さず、「距離不明」とする']],
  reduce:'輪は1秒ごとに置き直します。鳴った時のふるえは見せず、止まった輪だけを出します。',
  prompt:'雷までの距離を測るスマホ対応の画面を作ってください。全面を、自分の場所がまん中にある架空の町の地図にします（川・道・線路・建物。1km＝64px）。はじめの地図は雨雲の色 #232834 で、細い斜めの雨を降らせます。黄色 #ffd21f の大きな丸いボタン「光った」を押すと、自分の場所から輪を、半径＝経過秒×0.34km で広げます。輪の内側だけ、同じ地図を注意の茶だいだい #7d4314 で描き直し、「音が通った所（安全ではない）」と名札を、輪がどんなに小さくても、大きくても付けます。前の記録の札とは重ならないように置きます。安全な場所に見える明るい色や緑は使いません。「光るか鳴るかしたら、もう危ない。測るのは建物か車の中で」という文は、測る前も、測っている間も、測った後も、いつも出しておきます。ふちの内側に、音の波として細い輪を6本、うすくしながら続けます。数字は「1.4km以上」と増やします。輪が枠に近づいたら、地図のほうを縮めます。ボタンは「鳴った」に替わり、押すと輪が止まって太い黄色の線になり、20こぶの波で1.1秒だけふるえて静まります。線の上に「いま 2.0km」の札を付け、「黄色い線のあたりで光りました」と書き（雲の中の雷もあるので「落ちた」とは書きません）、前に測った輪は点線と時刻で残し、近い時は「前より0.7km近い所です」、遠い時は「前より遠い所ですが、まだ外へ出ない」と書きます（嵐が去ったように読める「遠ざかりました」は使いません）。「鳴りやんでから30分以上たつまで、中で待つ」も書きます（米国気象局の目安）。続けて2度押しても測り終わらないよう、押した後0.3秒は受け付けません。30秒で自動で止め、その時は距離を出さず、「『鳴った』が押されていません。距離は分かりません。光が見えたら、音がしなくても中へ」と書きます（聞き逃しもあるので「遠い」とは書きません）。時間は、画面のコマ数ではなく時計（Date.now）で測ってください。',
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
  ctx.clip();                            // 輪の内側＝音が通った所（安全という意味ではない）
  drawMap(WARNING);
  ctx.restore();
}` };
NOTE.thunder = { source:[['気象庁：雷から身を守るには', 'https://www.jma.go.jp/jma/kishou/know/toppuu/thunder4-3.html'], ['米国気象局：雷の安全の目安（英語）', 'https://www.weather.gov/safety/lightning-tips'], ['米国気象局：雷の音のしくみ（英語）', 'https://www.weather.gov/safety/lightning-science-thunder']], checked:CK, verify:'音がおよそ5秒で1マイル（約1.6km）進むこと、雷鳴が聞こえるなど雷雲が近づく様子があればすぐ避難すること、鉄筋の建物や車の中が比較的安全なことは資料で読みました。「30分以上」は、米国気象局の「最後の雷鳴を聞いてから少なくとも30分は、安全な建物や車の中にいる」という目安です。気象庁のページにある「20分以上」は、近くに建物がなく外で避けている人が、安全な所へ移る前に待つ時間なので、ここでは使っていません。340m は気温15度ほどの時の値で、気温や風で変わります。測った距離は、稲妻のいちばん近い所までの目安です。雲の中だけの雷もあり、落ちた場所は分かりません。安全かどうかの判断には使えません。町は架空です。' };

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
function breaker(el){ return app(el, 'breaker', '同時に使える家電を確かめる画面', '使う家電の札を押します。契約も変えられます。', BREAKER.replace(' id="PID"', ''), (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, CH = small ? H - 226 : H, g = canvas(cv, W, CH), tags = $$(S.box, '.tag'), segs = $$(S.box, '.seg button'), num = $(S.box, '.num'), msg = $(S.box, '.msg'); S.size(S.box);
  const n = LOADS.length, X0 = small ? 6 : 26, XE = small ? W - 66 : 560, r = (XE - X0) / (n * 4 + 1), px = (i) => X0 + r * (2 + i * 4), fx = (i) => X0 + r * (4 + i * 4), TOP = small ? 34 : 58, SC = small ? 4.7 : 6, D = SC / 2, Y0 = CH - (small ? 24 : 26), base = TOP + r + (small ? 26 : 38), BH = small ? 22 : 30, seat = Math.max(r, small ? 9 : 12), WW = small ? W : XE + 110;
  const st = { on:[1, 1, 1, 0, 0, 0], cap:30, lim:30, y:[], v:[], lev:0, lv:0, dark:0 };
  const want = () => LOADS.reduce((s, [, a], i) => s + (st.on[i] ? a : 0), 0), over = (t = want()) => t > st.cap + 1e-6, A = (v) => (Math.round(v * 10) / 10).toFixed(1);
  LOADS.forEach(([, a], i) => { st.y[i] = st.on[i] ? a : 0; st.v[i] = 0; });
  const now = () => st.y.reduce((a, b) => a + b, 0);
  function advice(t){   // 1つ止めれば足りる物のうち、いちばん小さい物をすすめる。冷蔵庫は止めない
    const c = LOADS.map(([m, a], i) => [m, a, i]).filter(([, a, i]) => i && st.on[i] && t - a <= st.cap + 1e-6).sort((a, b) => a[1] - b[1])[0]; return c ? `${c[0]}を止めると${A(t - c[1])}Aになります。` : '1つ止めるだけでは足りません。'; }
  // 文：レバーがまだ「切」の間は、もどる途中だと書く
  const line = (t, o) => o ? `${A(t - st.cap)}Aこえて、ブレーカーが切れます。${advice(t)}` : `切れません。あと${A(st.cap - t)}A使えます。`;
  function say(){ const t = want(), o = over(t); num.innerHTML = `${A(t)}<small>A</small>`; num.toggleAttribute('data-over', o); msg.toggleAttribute('data-over', o); msg.textContent = !o && st.lev > .5 ? '線より下がりました。レバーが「入」にもどります。' : line(t, o); tags.forEach((b, i) => { b.toggleAttribute('data-on', !!st.on[i]); if (i){ b.setAttribute('aria-checked', !!st.on[i]); b.setAttribute('aria-label', `${LOADS[i][0]} ${LOADS[i][1]}アンペア`); } }); segs.forEach((b, i) => b.setAttribute('aria-pressed', st.cap === 20 + i * 10)); }
  const talk = () => { say(); S.say(`合計${A(want())}アンペア。${line(want(), over())}`); S.kick(); };
  const flip = (i) => { st.on[i] = st.on[i] ? 0 : 1; talk(); }, plan = (c) => { const a = st.lim; st.cap = c; S.go('lim', 600, (k) => { st.lim = lerp(a, c, k); }); talk(); };
  tags.forEach((b, i) => { if (i) b.onclick = () => flip(i); }); once(...tags.slice(1), ...segs); segs.forEach((b, i) => { b.onclick = () => plan(20 + i * 10); });
  // 滑車は、行き過ぎない動き（臨界減衰）で下がる。行き過ぎると、まだ入るのに切れたように見えるため
  S.sim = (dt) => { let mv = 0; for (let i = 0; i < n; i++){ const w = 7.4, to = st.on[i] ? LOADS[i][1] : 0; st.v[i] += (w * w * (to - st.y[i]) - 2 * w * st.v[i]) * dt; st.y[i] += st.v[i] * dt; mv += Math.abs(to - st.y[i]) + Math.abs(st.v[i]) * .1; }
    const off = now() > st.lim + .05 ? 1 : 0; st.lv += (900 * (off - st.lev) - 34 * st.lv) * dt; st.lev += st.lv * dt; st.dark += (off - st.dark) * Math.min(1, dt * 9); const up = st.lev > .5; if (up !== st.up){ st.up = up; say(); } return mv > .02 || Math.abs(off - st.lev) > .01; };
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
    // 使っていない札は、ななめに休む
    tags.forEach((b, i) => { b.style.transform = `translate(${px(i) - b.offsetWidth / 2}px, ${hy(i) + seat + 6}px) rotate(${(small ? 2.5 : 7) * (1 - clamp(st.y[i] / LOADS[i][1]))}deg)`; }); };
  const init = () => { st.on = [1, 1, 1, 0, 0, 0]; st.cap = 30; }; say(); S.reset = () => { init(); plan(30); };
  S.auto = [[.3, () => S.tap(tags[3], () => flip(3))], [2.1, () => S.tap(tags[4], () => flip(4))], [6.2, () => S.tap(tags[3], () => flip(3))], [8.6, () => S.tap(segs[2], () => plan(40))], [10.2, () => S.tap(tags[5], () => flip(5))], [13.4, S.reset]]; S.period = 14.4;
}); }
IT.breaker = { name:'1本のひもが足す、家電の合計', en:'One-string load adder', wide:true, h:430, init:breaker, tags:['合計', '上限', '切り替え', '滑車'],
  desc:'使う家電の札を押すと、ななめに休んでいた札がまっすぐ下がり、その重さでひもが引きこまれて、右の赤い重りが、増えた分だけ上がります。重りが契約の線に届くと、ブレーカーのレバーが押し上げられて「切」になります。どの札がどれだけ場所を取るかが、下がった長さでそのまま見えます。もとは潮の予測機で、たくさんの輪の上下を1本の糸が足していました。電気・荷物の重さ・予算のように、「合計が上限をこえないか」を組み合わせて試す画面に合います。',
  recipe:[['足し算', '札が d 下がると、ひもは 2d 引かれる。重りの高さ＝2×（下がった長さの合計）。1Aで6px'], ['動き方', '行き過ぎない動き（臨界減衰・約0.6秒）。行き過ぎると、まだ入るのに切れたように見えるため'], ['入り切りの形', '使っていない札は7度（せまい画面は2.5度）かたむけて休ませ、使う札はまっすぐ下げる。色が分からなくても見分けられる'], ['ひものしま', '左の端からの長さで決まる。引かれた分だけ、滑車の上を流れる'], ['こえた時', 'レバーが上へはね、壁が暗くなる。止めれば足りる物のうち、いちばん小さい物を文で知らせる'], ['家電', '冷蔵庫2.5・エアコン6.6・テレビ2.1・炊飯器13・ドライヤー12・電子レンジ15（A）'], ['色', 'タイル #e9f0ee・紺 #16264d・赤 #d8321f・真ちゅう']],
  reduce:'札と重りは、途中を見せずに、下がった所・上がった所へすぐ移ります。',
  prompt:'同時に使う家電の合計を確かめる画面を作ってください。背景は台所の白いタイル（#e9f0ee）、部品は紺 #16264d、ひもは赤と白のしま。上のはりに固定の滑車を6個、その間に動く滑車を6個置き、1本のひもを左の端から「動く滑車の下 → 固定の滑車の上」と交互にぬわせ、右の端に赤い重り #d8321f をつるします。動く滑車の下には、家電の名前（たて書き）とアンペア数を書いた札を付け、札を本物のボタン（role="switch"）にします。冷蔵庫2.5・エアコン6.6・テレビ2.1・炊飯器13・ドライヤー12・電子レンジ15。使っていない札は7度かたむけておき、押すと、まっすぐになってアンペア数×3px 下がり、赤い重りはその2倍上がります。重りの横に0〜50Aの目もりを置くと、重りの上の面がいつも合計を指します。動きは約0.6秒で、行き過ぎない（臨界減衰の）ばねにしてください。契約の大きさは20・30・40Aから選び、その高さに赤い線とブレーカーのレバーを置きます。重りが線をこえたらレバーが上へはねて「切」になり、壁だけを暗くし、「6.2Aこえて、ブレーカーが切れます。エアコンを止めると…」のように、1つ止めれば足りる物を知らせます。合計の数字は大きく、文の場所の高さは決めておいて、文の長さで下がずれないようにします。',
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

/* ================= 3. すき間の波（回折） → 無線の置き場所 =================
   間取りを 108×84 のますに分け、波の式をそのまま解く。戸を抜けた波は半円に広がり、壁を抜けた波は弱くなる。機器のまわりの波の強さが、電波の本数になる */
const ROOM = { W:108, H:84,
  // 壁 [x, y, 幅, 高さ, 種類]（1ます＝約8cm。w＝うすい壁、c＝外とふろの厚い壁）
  walls:[[0, 0, 108, 3, 'c'], [0, 81, 108, 3, 'c'], [0, 0, 3, 84, 'c'], [105, 0, 3, 84, 'c'], [48, 3, 3, 6, 'w'], [48, 21, 3, 29, 'w'], [48, 62, 3, 19, 'w'], [3, 29, 12, 3, 'w'], [36, 29, 12, 3, 'w'], [66, 3, 3, 17, 'w'], [66, 30, 3, 9, 'w'], [66, 36, 39, 4, 'c'], [66, 50, 39, 4, 'c'], [66, 36, 4, 18, 'c'], [66, 54, 3, 8, 'w'], [66, 72, 3, 9, 'w']],
  door:[48, 50, 3, 12, 'w'],
  spots:[['居間のすみ', 9, 74], ['廊下', 55, 50], ['寝室の窓', 99, 9], ['台所', 10, 9]],
  devs:[['居間', 'テレビ', 27, 62], ['台所', 'レシピ', 33, 15], ['寝室', '電話', 86, 21], ['書斎', 'パソコン', 88, 68]],
  // 部屋の名前を書く所
  names:[['居間', 25, 41], ['台所', 10.5, 22], ['廊下', 58.5, 34], ['寝室', 77, 7.6], ['ふろ', 87.5, 45], ['書斎', 77, 57.7]] };
function field(){   // 波の計算
  const { W, H } = ROOM, N = W * H, rms = new Float32Array(N), keep = new Float32Array(N); let t = 0, u = new Float32Array(N), p = new Float32Array(N);
  return { get u(){ return u; }, rms, clear(){ u.fill(0); p.fill(0); rms.fill(0); },
    plan(open){ keep.fill(.9992); for (const [x, y, w, h, k] of [...ROOM.walls, ...(open ? [] : [ROOM.door])]) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) keep[j * W + i] = k === 'c' ? .7 : .8; for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) if (i < 2 || j < 2 || i > W - 3 || j > H - 3) keep[j * W + i] = .5; },
    step(s, n){ const [, sx, sy] = ROOM.spots[s]; for (let r = 0; r < n; r++){ t++;
      for (let j = 1; j < H - 1; j++){ const o = j * W; for (let i = o + 1; i < o + W - 1; i++) { const k = keep[i], v = k * (u[i] - k * p[i] + .25 * (u[i - 1] + u[i + 1] + u[i - W] + u[i + W])); p[i] = v; rms[i] += (v * v - rms[i]) * .012; } }
      const q = u; u = p; p = q;
      u[sy * W + sx] += .55 * Math.sin(t * TAU / 20); } },
    level(x, y){ let s = 0; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) s += rms[(y + j) * W + x + i]; return 10 * Math.log10(s / 81 + 1e-9); } };
}
const WIFI = `
<canvas aria-hidden="true"></canvas>
<div class="side">
  <p class="cap">無線の親機を、どこに置く？</p><p class="num"></p><p class="msg"></p>
  <div class="seg" role="group" aria-label="親機の置き場所">${ROOM.spots.map(([n]) => `<button type="button">${n}</button>`).join('')}</div>
  <button type="button" class="door" role="switch" aria-checked="true"><i></i><span></span></button>
</div>`;
function wifi(el){ return app(el, 'wifi', '無線の親機の置き場所を選ぶ画面', '丸い印で場所を選びます。戸も動かせます。', WIFI, (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, g = canvas(cv, W, H), segs = $$(S.box, '.seg button'), door = $(S.box, '.door'), num = $(S.box, '.num'), msg = $(S.box, '.msg'); S.size(S.box);
  const sc = small ? (W - 20) / ROOM.W : Math.min((H - 28) / ROOM.H, 4.6), ox = small ? 10 : 26, oy = small ? 12 : (H - ROOM.H * sc) / 2, F = field(), st = { s:0, open:1, ang:1, wait:0, lag:0, lv:[0, 0, 0, 0], x:0, y:0, hop:0, vis:1 }, sp = (i) => [ox + ROOM.spots[i][1] * sc, oy + ROOM.spots[i][2] * sc]; [st.x, st.y] = sp(0); F.plan(1);
  const bars = (d) => d > -24 ? 4 : d > -34 ? 3 : d > -42 ? 2 : d > -56 ? 1 : 0, off = document.createElement('canvas'); off.width = ROOM.W; off.height = ROOM.H; const oc = off.getContext('2d'), im = oc.createImageData(ROOM.W, ROOM.H);
  function result(){ const bad = ROOM.devs.filter((_, i) => st.lv[i] < 3), wait = st.wait > 0; num.textContent = wait ? '波が届くまで…' : bad.length ? `弱い所が${bad.length}つ` : 'どこも3本以上'; num.toggleAttribute('data-bad', !wait && bad.length > 0); msg.textContent = wait ? `${ROOM.spots[st.s][0]}から出た波が、戸や壁を抜けていきます。` : bad.length ? `${bad.map(d => `${d[0]}の${d[1]}`).join('と')}に、あまり届いていません。` : '4つの機器ぜんぶに、3本以上の強さで届いています。'; segs.forEach((b, i) => b.setAttribute('aria-pressed', i === st.s)); door.setAttribute('aria-checked', !!st.open); $(door, 'span').textContent = st.open ? '居間の戸は開いている' : '居間の戸は閉まっている'; }
  const go = () => { st.wait = 4.8; result(); S.say('波が届くのを待っています。'); S.kick(); };
  function put(i){ if (i === st.s) return; st.s = i; const x0 = st.x, y0 = st.y, [x1, y1] = sp(i); S.go('move', 420, (k, u) => { st.x = lerp(x0, x1, k); st.y = lerp(y0, y1, k); st.hop = Math.sin(Math.PI * u); }); F.clear(); st.lag = .42; go(); }
  function swing(){ st.open = st.open ? 0 : 1; const a = st.ang; S.go('door', 450, (k) => { st.ang = lerp(a, st.open, k); }, { done(){ F.plan(st.open); } }); go(); }
  segs.forEach((b, i) => { b.onclick = () => put(i); }); door.onclick = swing; once(...segs, door);
  cv.addEventListener('click', (e) => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, d = ROOM.spots.map((_, j) => Math.hypot(sp(j)[0] - x, sp(j)[1] - y)), i = d.indexOf(Math.min(...d)); if (d[i] < 30) put(i); });
  S.sim = (dt) => { st.lag = Math.max(0, st.lag - dt); if (S.rm) st.vis = .4; else st.vis += ((st.wait > 0 ? 1 : .4) - st.vis) * Math.min(1, dt * (st.wait > 0 ? 8 : 1.6)); if (!st.lag) F.step(st.s, st.wait > 2.9 ? 1 : 2);  ROOM.devs.forEach((d, i) => { st.lv[i] = bars(F.level(d[2], d[3])); }); if (st.wait > 0){ st.wait -= dt; if (st.wait <= 0){ st.wait = 0; result(); S.say(num.textContent + '。' + msg.textContent); } } else { const q = st.lv.join(); if (q !== st.q){ st.q = q; result(); } } return st.wait > 0; };
  const P0 = [16, 40, 86], P1 = [38, 110, 168], P2 = [142, 212, 222];
  // 強さ（dB）は、数の並びのビットから log2 を読む近道で求める（ずれは0.3dBより小さい。本数の計算には使わない）
  const N = ROOM.W * ROOM.H, bits = new Int32Array(F.rms.buffer), C = new Float32Array(256 * 3); for (let q = 0; q < 256; q++){ const L = q / 255; for (let k = 0; k < 3; k++) C[q * 3 + k] = L < .5 ? lerp(P0[k], P1[k], L * 2) : lerp(P1[k], P2[k], L * 2 - 1); } im.data.fill(255);
  function paint(){ const d = im.data, u = F.u, r2 = F.rms, vis = st.vis; for (let i = 0, e = 0; i < N; i++, e += 4){ let L = ((bits[i] / 8388608 - 126.957) * 3.0103 + 48) / 34; L = L < 0 ? 0 : L > 1 ? 1 : L; const o = (L * 255 | 0) * 3, c = u[i] === 0 ? 0 : vis * u[i] * (.22 + .5 * L) / (Math.sqrt(2 * r2[i]) + .003);
    if (c > 0){ const m = c > .85 ? .85 : c, n = 1 - m, w = 255 * m; d[e] = C[o] * n + w; d[e + 1] = C[o + 1] * n + w; d[e + 2] = C[o + 2] * n + w; } else { const m = c < -.6875 ? .45 : 1 + c * .8; d[e] = C[o] * m; d[e + 1] = C[o + 1] * m; d[e + 2] = C[o + 2] * m; } } oc.putImageData(im, 0, 0); }
  const mkWall = () => layer(W, H, (g) => { g.translate(ox, oy); g.scale(sc, sc); for (const [x, y, w, h, k] of ROOM.walls){ if (k === 'w'){ g.fillStyle = '#f4f1e4'; g.fillRect(x, y, w, h); continue; } g.fillStyle = '#0d2348'; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = 'rgba(244,241,228,.75)'; g.lineWidth = .45; g.beginPath(); for (let q = -h; q < w; q += 2.6){ g.moveTo(x + q, y + h); g.lineTo(x + q + h, y); } g.stroke(); g.restore(); g.strokeStyle = '#f4f1e4'; g.lineWidth = .6; g.strokeRect(x, y, w, h); }
    g.setTransform(DPR(), 0, 0, DPR(), 0, 0); g.font = `900 ${small ? 12 : 15}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; for (const [n, x, y] of ROOM.names){ g.lineWidth = 4; g.strokeStyle = '#0d2348'; g.strokeText(n, ox + x * sc, oy + y * sc); g.fillStyle = '#f4f1e4'; g.fillText(n, ox + x * sc, oy + y * sc); } });
  let wall = mkWall(); S.refont = () => { wall = mkWall(); };
  S.draw = () => { paint(); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.save(); g.translate(ox, oy); g.scale(sc, sc); g.drawImage(off, 0, 0); g.restore(); g.drawImage(wall, 0, 0, W, H); g.save(); g.translate(ox, oy); g.scale(sc, sc);
    const [dx, dy, , dh] = ROOM.door; g.save(); g.translate(dx + 1.5, dy); g.strokeStyle = 'rgba(244,241,228,.8)'; g.lineWidth = .5; g.setLineDash([1.6, 1.4]); g.beginPath(); g.arc(0, 0, dh, Math.PI / 2, Math.PI); g.stroke(); g.setLineDash([]); g.rotate(st.ang * Math.PI / 2); g.fillStyle = '#ffcf3f'; g.fillRect(-1.1, 0, 2.2, dh); g.restore(); g.restore();
    // 置ける場所の印と、親機
    ROOM.spots.forEach((_, i) => { if (i === st.s) return; const [x, y] = sp(i); g.strokeStyle = '#fff'; g.fillStyle = 'rgba(13,35,72,.6)'; g.lineWidth = 2; g.setLineDash([3, 3]); g.beginPath(); g.arc(x, y, small ? 8 : 12, 0, TAU); g.fill(); g.stroke(); g.setLineDash([]); });
    const k = (small ? .72 : 1) * (1 + .25 * st.hop); g.save(); g.translate(st.x, st.y - st.hop * 16); g.scale(k, k); g.fillStyle = '#ffcf3f'; g.lineCap = 'round'; for (const [c, w] of [['#0d2348', 6.5], ['#ffcf3f', 3]]){ g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-9, -4); g.lineTo(-12, -21); g.moveTo(9, -4); g.lineTo(12, -21); g.stroke(); } g.strokeStyle = '#0d2348'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(-16, -8, 32, 18, 5); g.fill(); g.stroke(); g.fillStyle = '#0d2348'; for (const q of [-7, 0, 7]) g.fillRect(q - 1.5, 0, 3, 3); g.restore();
    // 機器と、届いた本数
    ROOM.devs.forEach((d, i) => { const x = ox + d[2] * sc, y = oy + (d[3] + (small && i === 3 ? 2.6 : 0)) * sc, n = st.lv[i], low = n < 3 && !st.wait, w = small ? 58 : 92, h = small ? 36 : 48; g.fillStyle = low ? '#c93a1b' : '#fffdf4'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 6); g.fill(); g.fillStyle = low ? '#fff' : '#0d2348'; g.font = `700 ${small ? 12 : 14}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d[1], x, y - h * .25); const bw = small ? 7 : 10, gp = small ? 3 : 4, t = bw * 4 + gp * 3; for (let q = 0; q < 4; q++){ const bh = (small ? 5 : 6) + q * (small ? 3 : 4); g.globalAlpha = q < n ? 1 : .22; g.fillRect(x - t / 2 + q * (bw + gp), y + h / 2 - (small ? 4 : 6) - bh, bw, bh); } g.globalAlpha = 1; }); };
  st.wait = 4.8; F.step(0, 34); result(); S.reset = () => { st.open = 1; st.ang = 1; F.plan(1); if (st.s === 0){ F.clear(); go(); } else put(0); };
  S.auto = [[6, () => S.tap(segs[1], () => put(1))], [13, () => S.tap(door, swing)], [19.6, S.reset]]; S.period = 19.7;
}); }
IT.wifi = { name:'波が戸を抜ける、無線の置き場所', en:'Doorway-wave router planner', wide:true, h:440, init:wifi, tags:['通信の強さ', '間取り', '置き場所', '波'],
  desc:'親機を置く場所を選ぶと、そこから波が広がり、戸を抜けて部屋へ回りこみます。うすい壁を抜けると弱まり、ふろの厚い壁のかげは暗いまま残ります。機器の札の電波の本数は、その場所に着いた波の強さなので、波が届いた所から立っていきます。明るい所はよく届く所、紺のままの所は届きにくい所です。もとは、すき間を抜けて広がる波です。無線・スピーカー・感知器のように、「どこに置けば全体に届くか」を選ぶ画面に合います。',
  recipe:[['計算', '間取りを108×84のますに分け、波の式を1秒に120回解く（はじめの2秒は、見やすいように60回）。どの画面の幅でも同じ計算'], ['壁', '1ます進むごとに、うすい壁は0.8倍、厚い壁は0.7倍に弱める。壁の厚さは3〜4ます'], ['本数', '機器のまわり9×9ますの強さの平均。4本＝−24dBより上、3本＝−34、2本＝−42、1本＝−56'], ['色', '届く強さで、紺 #102856 → 青 #266ea8 → 水色 #8ed4de。波の山は白く、谷は暗く。行きわたった後は波を4割までうすくし、強さの色を見せる'], ['結果の文', '波が行きわたる4.8秒後に出す。3本より弱い札は赤 #c93a1b'], ['居間の戸', '廊下に置いて閉めると、台所が3本から2本に減る']],
  reduce:'波の広がりは見せず、行きわたった後の絵と本数だけを出します。',
  prompt:'家の間取りの上で、無線の親機の置き場所を選ぶ画面を作ってください。青焼きの図面のような見た目にします。間取り（居間・台所・廊下・寝室・ふろ・書斎）を108×84のますに分け、Canvas で波の式を解きます。新しい高さ＝2×今−前＋0.25×（上下左右の合計−4×今）。壁のますでは、うすい壁なら0.8倍、ふろの厚い壁なら0.7倍に弱め、いちばん外は0.5倍にして波を返しません。親機のますに、20回で1周の正弦波を足します。1コマに2回計算します。各ますで「高さの2乗」をならして届いた強さにし、弱い紺 #102856 → 青 #266ea8 → 水色 #8ed4de で塗り、波の山を白く重ねます。壁は生成り #f4f1e4、厚い壁は斜め線、戸は黄色 #ffcf3f で、開くと4分の1の弧を描きます。6つの部屋の名前を間取りの中に書き、テレビ・レシピの画面・電話・パソコンの白い札を、名前と重ならない所に置き、まわり9×9ますの強さから電波を0〜4本で立てます。置き場所は「居間のすみ・廊下・寝室の窓・台所」のボタンと、間取りの丸い印の両方で選べます。居間の戸も開け閉めできます。波が行きわたってから、3本より弱い札を赤 #c93a1b にして「弱い所が2つ。寝室の電話と書斎のパソコンに…」と書いてください。計算のますの数は、画面の幅が変わっても同じにします。',
  code:`// u＝今の高さ、prev＝1つ前。keep＝壁で弱める割合（空気は1）
function step(){
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++){
    const i = y * W + x;
    prev[i] = 2 * u[i] - prev[i]
      + .25 * (u[i - 1] + u[i + 1] + u[i - W] + u[i + W] - 4 * u[i]);
  }
  for (let i = 0; i < u.length; i++){
    const old = u[i];
    u[i] = prev[i] * keep[i];
    prev[i] = old * keep[i];
    power[i] += (u[i] * u[i] - power[i]) * .012;   // 届いた強さ
  }
  u[router] += .55 * Math.sin(++t * Math.PI * 2 / 20);
}
const dB = 10 * Math.log10(averageAround(power, device));
const bars = dB > -24 ? 4 : dB > -34 ? 3 : dB > -42 ? 2 : dB > -56 ? 1 : 0;` };
NOTE.wifi = { source:[['Ripple tank（Wikipedia。すき間を抜けた波の広がり方。英語）', 'https://en.wikipedia.org/wiki/Ripple_tank'], ['eero：壁の材料と無線（メーカーの解説・英語）', 'https://eero.com/blog/articles/how-to-boost-wifi-signals-through-walls']], checked:CK, verify:'板や石こうボードの壁は影響が小さく、コンクリート・石・金属・水は大きいという順番は、メーカーの解説で読みました。波の長さは、見えるように本物（2.4GHzで約12cm）の約6倍にしています。壁で弱まる割合と本数の境目も見本用で、実際の家の電波は測れません。間取りは架空です。' };

/* ================= 4. 弦の節 → 紙面を分ける割合 =================
   弦のゆれを、1〜24この山をもつゆれの足し算で計算する。指が p にそっとふれると、p が動くゆれだけが早く消える。
   p＝2/5 なら、5の倍数の山だけが残る。だから、左に2つ・右に3つの山が見えたら、ちょうど 2：3 */
const SPLIT = `
<canvas aria-hidden="true"></canvas>
<p class="cap">写真と文章の割合</p><p class="num"></p><p class="msg"></p>
<input type="range" min="200" max="667" step="1" aria-label="写真の幅">
<div class="page"><div class="pic"><canvas aria-hidden="true"></canvas></div><div class="tx"><p class="hd">湖の朝は、音から始まる</p><p>舟をこぐ音が三つ、向こう岸へ遠ざかる。先に見えるのは、いつも水の輪のほうだ。わたしたちは桟橋で湯をわかし、輪が岸にとどくのを待つ。</p></div></div>`;
function split(el){ return app(el, 'split', '写真と文章の割合を決める画面', '矢印キーは、左右で次の割合、上下で1%。', SPLIT, (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, g = canvas(cv, W, H), inp = $(S.box, 'input'), num = $(S.box, '.num'), msg = $(S.box, '.msg'), page = $(S.box, '.page'), pic = $(S.box, '.pic'), pc = $(pic, 'canvas'), hd = $(S.box, '.hd'), body = $(S.box, '.hd + p'); S.size(S.box);
  // 文章は、紙面に入る行数までにして、続きを「…」で示す（字が途中で切れない）
  const LH = parseFloat(getComputedStyle(body).lineHeight), ROOM_H = page.clientHeight - (small ? 24 : 32) - 6, fit = () => { if (st.lp === st.p) return; st.lp = st.p; const n = Math.max(1, Math.floor((ROOM_H - hd.offsetHeight) / LH)); if (n !== st.ln) body.style.webkitLineClamp = st.ln = n; }; S.refont = () => { st.lp = -1; };
  const X0 = small ? 16 : 40, L = W - X0 * 2, SY = small ? 218 : 150, AMP = small ? 34 : 42, NM = 24, CL = []; for (let b = 2; b <= 5; b++) for (let a = 1; a < b; a++) if (a / b < .67 && !(a === 2 && b === 4)) CL.push([a / b, a, b]); CL.sort((x, y) => x[0] - y[0]);
  const st = { p:.5, a:Array(NM + 1).fill(0), t:0, last:-9 }, hit = (p) => CL.find(c => Math.abs(c[0] - p) < 1e-6), PULL = [0, 0, .024, .019, .014, .011];   // きれいな割合ほど、つまみを引き寄せる幅が広い
  const snap = (v) => { const c = CL.find(c => Math.abs(c[0] - v) < PULL[c[2]]); return c ? c[0] : Math.round(v * 1000) / 1000; };
  // はじく：割り切れる所では、残したい山のてっぺん（端から 1÷(2×山の数)）をはじく。すると、山がその2倍のゆれは起きない
  function pluck(){ const c = hit(st.p), x0 = c ? .5 / c[2] : .13, b = c ? c[2] : 5; for (let n = 1; n <= NM; n++) st.a[n] = AMP * 1.02 * Math.pow(n, -.18) * Math.sin(n * Math.PI * x0) * Math.exp(-Math.max(0, n / b - 1.5) * 1.6); st.t = 0; if (S.rm) for (let n = 1; n <= NM; n++) st.a[n] *= Math.exp(-gam(n) * 2.5); talk(); }
  const gam = (n) => .1 + .004 * n * n + (n > 5 ? 2 : 0) + 30 * Math.pow(Math.sin(n * Math.PI * st.p), 2);   // ふれた所が動くゆれほど、早く消える
  // 文は、いまのゆれの様子から決める。ほかのゆれが消えて、残る山がはっきりしたら clear
  const look = () => { const c = hit(st.p); let all = 0, oth = 0; for (let n = 1; n <= NM; n++){ const v = Math.abs(st.a[n]); all += v; if (!c || n !== c[2]) oth += v; } return { c, clear:!!c && (S.rm || (all - oth > 1.2 && oth < (all - oth) * .3)), dead:!c && (S.rm || all < 4) }; };
  let told = ''; function talk(){ const { c, clear, dead } = look(), t = c ? clear || st.t > 1 ? `左に${c[1]}つ、右に${c[2] - c[1]}つの山が残りました。` : '指がじゃまするゆれから、消えていきます。' : dead ? '山が1つも残りません。きれいな割合から、ずれています。' : '指がどのゆれもじゃまして、消えていきます。'; if (t !== told){ told = t; msg.textContent = t; } }
  function say(){ const c = hit(st.p), l = Math.round(st.p * 100); num.textContent = c ? `${c[1]} : ${c[2] - c[1]}` : `${l} : ${100 - l}`; num.toggleAttribute('data-off', !c); talk(); inp.value = Math.round(st.p * 1000); inp.setAttribute('aria-valuetext', c ? `${c[1]}対${c[2] - c[1]}` : `${l}対${100 - l}`); }
  function set(v, ring = true){ const p = clamp(v, .2, 2 / 3), was = st.p; st.p = p; if (ring && Math.abs(p - was) > 1e-6 && (hit(p) || S.t - st.last > .22)){ pluck(); st.last = S.t; } say(); }
  inp.oninput = () => { set(snap(+inp.value / 1000)); S.kick(); }; inp.onchange = () => { pluck(); S.kick(); };
  inp.onkeydown = (e) => { const d = { ArrowRight:1, ArrowLeft:-1 }[e.key], u = { ArrowUp:.01, ArrowDown:-.01 }[e.key]; if (!d && !u) return; e.preventDefault(); if (u) set(Math.round((st.p + u) * 100) / 100); else { const c = d > 0 ? CL.find(c => c[0] > st.p + 1e-6) : [...CL].reverse().find(c => c[0] < st.p - 1e-6); if (c) set(c[0]); } S.say(num.textContent + '。' + msg.textContent); S.kick(); };
  inp.onfocus = inp.onblur = () => S.paint();
  inp.style.left = X0 - 22 + L * .2 + 'px'; inp.style.width = L * .467 + 44 + 'px'; inp.style.top = SY - 50 + 'px'; page.style.left = X0 + 'px'; page.style.width = L + 'px';
  S.sim = (dt) => { st.t += dt; let e = 0; for (let n = 1; n <= NM; n++){ st.a[n] *= Math.exp(-gam(n) * dt); e += Math.abs(st.a[n]); } talk(); return !S.rm && e > .3; };
  const wood = layer(W, H, (q) => { q.fillStyle = '#4a2a18'; q.fillRect(0, 0, W, H); const r = rng(12); for (let i = 0; i < 150; i++){ const y = r() * H, a = 3 + r() * 9, f = .004 + r() * .006, k = r() * 9; q.strokeStyle = r() < .55 ? `rgba(28,12,5,${.08 + r() * .22})` : `rgba(190,120,70,${.04 + r() * .1})`; q.lineWidth = .6 + r() * 2.2; q.beginPath(); for (let x = 0; x <= W; x += 12) q.lineTo(x, y + a * Math.sin(x * f + k) + 2.5 * Math.sin(x * .021 + k * 2)); q.stroke(); }
    const G = q.createLinearGradient(0, SY - 70, 0, SY + 70); G.addColorStop(0, 'rgba(20,8,3,0)'); G.addColorStop(.5, 'rgba(20,8,3,.55)'); G.addColorStop(1, 'rgba(20,8,3,0)'); q.fillStyle = G; q.fillRect(0, SY - 70, W, 140);
    for (const [p, , b] of CL){ const R = [0, 0, 6, 5, 4, 3.2][b]; q.fillStyle = '#efe2c4'; q.beginPath(); q.arc(X0 + p * L, SY + AMP + (small ? 12 : 15), R, 0, TAU); q.fill(); }
    for (const x of [X0, X0 + L]){ q.fillStyle = '#efe2c4'; q.beginPath(); q.roundRect(x - 4, SY - 24, 8, 48, 3); q.fill(); q.fillStyle = 'rgba(60,30,10,.35)'; q.fillRect(x + 1, SY - 22, 2, 44); } });
  // 写真：霧の湖。窓の広さに合わせて切り取る
  const PW = Math.ceil(L * .667) + 2, PH = page.clientHeight || 150, photo = layer(PW, PH, (q) => { const G = q.createLinearGradient(0, 0, 0, PH); G.addColorStop(0, '#f2c9a0'); G.addColorStop(.42, '#f7e3c6'); G.addColorStop(.52, '#cfd9d4'); G.addColorStop(1, '#4e7a80'); q.fillStyle = G; q.fillRect(0, 0, PW, PH); const r = rng(5), ridge = (y, h, c, s) => { q.fillStyle = c; q.beginPath(); q.moveTo(0, PH * .54); for (let x = 0; x <= PW; x += 4) q.lineTo(x, y - h * (.5 + .3 * Math.sin(x * .011 * s + s) + .2 * Math.sin(x * .031 * s + 2 * s))); q.lineTo(PW, PH * .54); q.fill(); }; ridge(PH * .42, PH * .3, '#c9a894', 1); ridge(PH * .48, PH * .22, '#9a8f8c', 1.7); ridge(PH * .53, PH * .14, '#5f6f72', 2.6);
    q.fillStyle = 'rgba(255,250,240,.5)'; q.fillRect(0, PH * .5, PW, PH * .07); for (let i = 0; i < 90; i++){ const y = PH * (.56 + .44 * Math.pow(r(), 1.3)); q.strokeStyle = `rgba(255,245,225,${.1 + r() * .22})`; q.lineWidth = 1; q.beginPath(); const x = r() * PW; q.moveTo(x, y); q.lineTo(x + 14 + r() * 50, y); q.stroke(); }
    for (const [x, y, k] of [[.18, .72, 1], [.4, .64, .62], [.62, .8, 1.25], [.86, .68, .75]]){ q.save(); q.translate(PW * x, PH * y); const z = k * Math.min(PH / 170, PW / 380); q.scale(z, z); q.strokeStyle = 'rgba(255,250,238,.6)'; for (let i = 1; i < 4; i++){ q.beginPath(); q.ellipse(0, 9, 22 + i * 13, 3 + i * 2.2, 0, 0, TAU); q.stroke(); } q.fillStyle = '#2c2420'; q.beginPath(); q.moveTo(-26, 0); q.quadraticCurveTo(0, 14, 28, -3); q.lineTo(20, 8); q.lineTo(-18, 8); q.fill(); q.fillRect(-4, -15, 6, 14); q.beginPath(); q.arc(-1, -19, 4, 0, TAU); q.fill(); q.strokeStyle = '#2c2420'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(-2, -9); q.lineTo(20, 12); q.stroke(); q.restore(); } });
  pc.width = photo.width; pc.height = photo.height; pc.getContext('2d').drawImage(photo, 0, 0); pc.style.width = PW + 'px'; pc.style.height = PH + 'px';
  S.draw = () => { const p = st.p, px = X0 + p * L, c = hit(p), M = small ? 120 : 220; g.drawImage(wood, 0, 0, W, H); pic.style.width = p * 100 + '%'; pc.style.transform = `translateX(${(p * L - PW) * .5}px)`; fit();
    const y = new Float32Array(M + 1), e = new Float32Array(M + 1), ph = []; for (let n = 1; n <= NM; n++) ph[n] = Math.cos(TAU * .85 * n * st.t); for (let i = 0; i <= M; i++) for (let n = 1; n <= NM; n++){ if (Math.abs(st.a[n]) < .05) continue; const s = st.a[n] * Math.sin(n * Math.PI * i / M); y[i] += s * (S.rm ? 1 : ph[n]); e[i] += s * s; }
    const X = (i) => X0 + i / M * L, soft = (v) => AMP * Math.tanh(v / AMP), E = (i) => soft(Math.sqrt(e[i]) * 1.15);
    // ゆれの幅（残像）。左右で色を分ける
    for (const [f, col] of [[0, '233,150,58'], [1, '246,232,200']]){ g.save(); g.beginPath(); g.rect(f ? px : 0, 0, f ? W : px, H); g.clip(); g.fillStyle = `rgba(${col},.3)`; g.strokeStyle = `rgba(${col},.75)`; g.lineWidth = 1.2; for (const s of [1, -1]){ g.beginPath(); g.moveTo(X0, SY); for (let i = 0; i <= M; i++) g.lineTo(X(i), SY + s * E(i)); g.lineTo(X0 + L, SY); g.fill(); g.stroke(); } g.strokeStyle = `rgb(${col})`; g.lineWidth = small ? 2.6 : 3.4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= M; i++) g.lineTo(X(i), SY + soft(y[i])); g.stroke(); g.restore(); }
    // 山の数。残った山がはっきりしてから数を出す
    if (c && look().clear){ g.font = `900 ${small ? 14 : 16}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let k = 0; k < c[2]; k++){ const x = X0 + (k + .5) / c[2] * L, lf = k < c[1]; g.fillStyle = lf ? '#e9963a' : '#f6e8c8'; g.beginPath(); g.arc(x, SY - AMP - (small ? 11 : 11), small ? 10 : 12, 0, TAU); g.fill(); g.fillStyle = '#2d170b'; g.fillText(lf ? k + 1 : k - c[1] + 1, x, SY - AMP - 10.5); } }
    // つまみ：弦にそっとふれる指。下の紙面の境目まで線を引く
    const bot = page.offsetTop; g.strokeStyle = '#fff8e6'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, SY); g.lineTo(px, bot); g.stroke(); g.fillStyle = c ? '#fff8e6' : '#c9b48e'; g.strokeStyle = '#2d170b'; g.lineWidth = 2; g.beginPath(); g.arc(px, SY + AMP + (small ? 12 : 15), small ? 12 : 14, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(px - 5, SY + 8); g.lineTo(px + 5, SY + 8); g.lineTo(px + 7, SY + AMP); g.lineTo(px - 7, SY + AMP); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(px, SY + 5, 6, 6, 0, 0, TAU); g.fill(); g.stroke(); if (document.activeElement === inp && inp.matches(':focus-visible')){ g.strokeStyle = '#ffd98a'; g.lineWidth = 3; g.beginPath(); g.arc(px, SY + AMP + (small ? 12 : 15), 19, 0, TAU); g.stroke(); } };
  pluck(); say(); S.reset = () => { st.p = .5; pluck(); say(); };
  const slide = (to) => { const from = { v:0 }; let f = null; return { ms:1100, drag:(k) => { if (f === null) f = st.p; from.v = lerp(f, to, k); set(k > .995 ? to : snap(from.v)); } }; }, knob = () => [X0 + st.p * L, SY + AMP + 12];
  S.auto = [[1.7, () => S.tap(knob, pluck, slide(.44))], [5, () => S.tap(knob, pluck, slide(.4))], [9.6, () => S.tap(knob, pluck, slide(.25))], [14, S.reset]]; S.period = 14.1;
}); }
IT.split = { name:'弦の節で、きれいな割合を見つける', en:'String-node ratio divider', wide:true, h:440, init:split, tags:['割合', '区切り', 'つまみ', '弦'],
  desc:'写真と文章の境目を動かすつまみが、弦にそっとふれる指になっています。2：3 のようなきれいな割合に来ると、弦に山が残り、左に2つ・右に3つと、割合がそのまま山の数で見えます。ずれた所では、どのゆれも指にじゃまされて、山が残らずに止まります。もとは、弦の節（動かない点）です。つまみも、きれいな割合ほど強く引き寄せられます。画面の分割・写真の切り取り・配分のように、「だいたい」ではなく「ちょうど」に合わせたい場面に合います。',
  recipe:[['ゆれの計算', '1〜24この山をもつゆれの足し算。指が p にふれると、sin²(山の数×π×p) が大きいゆれほど早く消える'], ['残る山', '2：3（p＝2/5）なら、5の倍数の山だけが残り、4秒たっても半分より大きくゆれている。6つ以上の細かい山は、指の太さで早く消える'], ['引き寄せる幅', '1：1 は±2.4%、3つに分けると±1.9%、4つ±1.4%、5つ±1.1%'], ['山の番号', 'ほかのゆれが十分に消えて、山がはっきりしてから出す'], ['キー', '左右の矢印は次のきれいな割合へ、上下の矢印は1%ずつ'], ['色', 'くるみの木 #4a2a18・左の山 #e9963a・右の山 #f6e8c8']],
  reduce:'弦はゆれず、残る山の形を止まった線で見せます。',
  prompt:'紙面の写真と文章の割合を決める画面を作ってください。背景は、くるみの木目（#4a2a18）。上に1本の弦を左右いっぱいに張り、その真下に、弦と同じ幅の紙面（左が霧の湖の写真、右が明朝の文章）を置きます。境目のつまみは本物の range の input で、弦にそっとふれる指の形にし、つまみから紙面の境目まで細い線を引きます。弦のゆれは、山が1〜24このゆれの足し算で計算します。つまみを動かすたびに、残したい山のてっぺんをはじき、山が n このゆれを、毎秒 0.1＋30×sin²(nπp) の速さで弱めます（6つ以上の細かい山には、さらに毎秒2を足します）（p はつまみの位置）。すると 2：3 では5この山だけが残り、割り切れない所ではすぐに止まります。ゆれの幅を半透明で残し、左の山をだいだい #e9963a、右の山を生成り #f6e8c8 に分け、山の上に「1 2｜1 2 3」と番号を付けます。割合は「2 : 3」と大きく書き、「左に2つ、右に3つの山が残りました」と、ゆれの様子を見て書きます。2〜5つに分ける割合の所には丸い目印を付け、近づくとつまみが吸い付くようにします（単純な割合ほど広く）。左右の矢印キーで次のきれいな割合へ、上下の矢印キーで1%ずつ動くようにしてください。',
  code:`// n＝山の数。指（p）の所が動くゆれほど、早く消える
const damping = (n) => .1 + .004 * n * n + 30 * Math.sin(n * Math.PI * p) ** 2;
function step(dt){
  time += dt;
  for (let n = 1; n <= 24; n++) amp[n] *= Math.exp(-damping(n) * dt);
}
const stringY = (x) => {                 // x は 0〜1
  let y = 0;
  for (let n = 1; n <= 24; n++)
    y += amp[n] * Math.sin(n * Math.PI * x) * Math.cos(2 * Math.PI * .85 * n * time);
  return y;
};
// p = 2/5 なら sin(5π・2/5) = 0。5この山のゆれは、じゃまされずに残る
slider.oninput = () => { p = snap(slider.value / 1000); pluck(); };` };
NOTE.split = { source:[['String harmonic（Wikipedia。弦を何等分かした所の節と、軽くふれて出す音。英語）', 'https://en.wikipedia.org/wiki/String_harmonic']], checked:CK, verify:'n等分の所に節があること、軽くふれると、その節をもつ音だけが取り出せることは資料のとおりです。弱まる速さの式は、「ふれた所が動くゆれほど止まる」という考えを簡単にした自作の式です。本物の弦は、1秒に何百回もゆれます。見本は、見えるようにとても遅くしています。' };

/* ================= 5. しまのずれ → 字幕のずれを合わせる =================
   上に声の波形、下に字幕の札。1つの話ごとに、「話し始め」と「字幕の出始め」を太い線で結び、話している長さを帯にする。
   帯のならびが、しまになる。合っていれば縦にまっすぐ、おそければ右へかたむく。進む速さがちがうと、かたむきが場所で変わる。
   使う目印は、波形から分かる話し始めと、字幕に書いてある時刻だけ。話し始めの間かくはふぞろいなので、「1秒ずれて、たまたま合う」ことも起きない */
const BAD = { off:1.2, rate:.042 }, SEC = 60;   // もとの字幕：1.2秒おそく始まり、進み方も4.2%おそい
// 話した所 [話し始め, 話し終わり]（秒）。間かくは、ふぞろい
const SPOKE = [[.6, 2.1], [2.9, 3.8], [5.6, 7.9], [8.8, 9.9], [12.3, 14.6], [15.2, 16.1], [18.4, 19.9], [20.6, 22.9], [24.9, 25.9], [26.7, 28.8], [31.2, 32.4], [33.1, 35.2], [36.9, 37.8], [39.9, 42.1], [42.9, 43.9], [45.7, 47.8], [48.6, 49.4], [51.6, 53.7], [54.4, 55.4], [57.1, 58.9]];
const SUBS = `
<canvas aria-hidden="true"></canvas>
<p class="cap">いちばん大きいずれ</p><p class="num"></p><p class="msg"></p>
<div class="ctl"><label for="IDb">字幕の伸び縮み</label><output for="IDb"></output><input id="IDb" type="range" min="-60" max="60" step="1"></div>
<div class="ctl two"><label for="IDa">字幕を前後にずらす</label><output for="IDa"></output><input id="IDa" type="range" min="-30" max="30" step="1"></div>
<button type="button" class="fit">声に合わせる</button>`;
let subsId = 0;
function subs(el){ return app(el, 'subs', '字幕を声に合わせる画面', '2つのつまみを動かすか、「声に合わせる」を押します。', SUBS.replace(/ID/g, P + '-sub' + (++subsId)), (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, g = canvas(cv, W, H), num = $(S.box, '.num'), msg = $(S.box, '.msg'), [ib, ia] = $$(S.box, 'input'), [ob, oa] = $$(S.box, 'output'), fit = $(S.box, '.fit'); S.size(S.box);
  // X0〜X0+L：60秒の帯（せまい画面は30秒ずつ2段）。右に2.9秒ぶん空けて、はみ出した字幕も最後まで見せる。WH：波形の高さ　BH：しまの高さ　TH：字幕の札の高さ
  const X0 = small ? 36 : 64, L = W - X0 - (small ? 10 : 32), ROWS = small ? 2 : 1, PS = L / (SEC / ROWS + 2.9), SY = small ? 131 : 112, WH = small ? 14 : 24, BH = small ? 36 : 60, TH = small ? 9 : 16, RG = 83, PAPER = '#f6f0e1', BLUE = '#173f96', PINK = '#fb8ba2', INK = '#1c2440';
  const st = { a:0, b:0 }, off = () => BAD.off + st.a, rate = () => BAD.rate + st.b, gap = (t) => off() + t * rate(), side = (d) => Math.abs(d) < .05 ? 'ぴったり' : d > 0 ? 'おそい' : 'はやい';
  function say(){ const m = Math.max(Math.abs(gap(SPOKE[0][0])), Math.abs(gap(SPOKE[19][0]))), n = Math.abs(rate()) * SEC; num.innerHTML = `${m.toFixed(1)}<small>秒</small>`; ob.textContent = `${st.b > .0004 ? '＋' : st.b < -.0004 ? '−' : ''}${Math.abs(st.b * 100).toFixed(1)}%`; oa.textContent = `${st.a > .04 ? '＋' : st.a < -.04 ? '−' : ''}${Math.abs(st.a).toFixed(1)}秒`; ib.value = Math.round(st.b * 1000); ia.value = Math.round(st.a * 10); ib.setAttribute('aria-valuetext', ob.textContent + `。1分で${n.toFixed(1)}秒ずれる`); ia.setAttribute('aria-valuetext', oa.textContent + `。始めの字幕は${Math.abs(gap(0)).toFixed(1)}秒${side(gap(0))}`);
    msg.textContent = m < .05 ? 'しまが、どこもまっすぐです。合いました。' : n < .05 ? `しまのかたむきが、そろいました。全体が${m.toFixed(1)}秒${side(off())}だけです。` : small ? `かたむきが場所でちがいます。ずれは60秒で${n.toFixed(1)}秒変わります。` : `しまのかたむきが、場所でちがいます。ずれは60秒で${n.toFixed(1)}秒変わります。`; }
  ib.oninput = () => { S.stop('b'); S.stop('a'); st.b = +ib.value / 1000; say(); S.kick(); }; ia.oninput = () => { S.stop('b'); S.stop('a'); st.a = +ia.value / 10; say(); S.kick(); };
  // 先に伸び縮みを直して、かたむきをそろえてから、全体をずらす
  function align(){ const b0 = st.b, a0 = st.a, tb = Math.abs(b0 + BAD.rate) < 5e-4 ? 1 : 2400; S.go('b', tb, (k) => { st.b = lerp(b0, -BAD.rate, k); say(); }, { ease:ease.inOutSine }); S.go('a', Math.abs(a0 + BAD.off) < .05 ? 1 : 1500, (k) => { st.a = lerp(a0, -BAD.off, k); say(); }, { delay:tb + (tb > 1 ? 500 : 0), ease:ease.inOutSine, done(){ S.say('声に合いました。ずれは0秒です。'); } }); S.kick(); }
  fit.onclick = () => { if (!S.busy('a')) align(); }; once(fit);
  // 波形：話している所だけ大きい。話し始めは、静かな所から急に大きくなる
  const r = rng(8), dt = small ? .3 : .2, wave = []; for (let t = 0; t < SEC; t += dt){ const s = SPOKE.find(q => t + dt / 2 >= q[0] && t + dt / 2 < q[1]); wave.push([t, s ? .45 + .55 * Math.abs(Math.sin((t - s[0]) * 6.1 + 1.1)) * (.7 + r() * .3) : .06 + r() * .05]); }
  // 3つの場面：始め・まん中・終わりのせりふ。字幕の字は、絵の下に出す
  const SX = small ? 16 : 32, FW = small ? (W - 48) / 3 : 172, FH = small ? 46 : 84, FY = small ? 292 : 228, FG = small ? 8 : 12, AT = [[SPOKE[0][0], '始め', 'おはよう'], [SPOKE[10][0], 'まん中', 'いい風だね'], [SPOKE[19][0], '終わり', 'また明日']];
  const mk = () => AT.map(([, name, line], i) => layer(FW, FH, (q) => { q.fillStyle = i === 2 ? BLUE : i ? '#cfe0f2' : '#fbd3cf'; q.fillRect(0, 0, FW, FH); q.fillStyle = i === 2 ? '#f6f0e1' : PINK; q.beginPath(); q.arc(FW * (i === 0 ? .84 : i === 1 ? .74 : .85), FH * (i === 0 ? .5 : .24), FH * (i === 2 ? .11 : .15), 0, TAU); q.fill(); const back = i === 2 ? '#0e2b6b' : '#7ea6d8'; q.fillStyle = back; q.beginPath(); q.moveTo(0, FH); q.lineTo(0, FH * .78); for (let x = 0; x <= FW; x += 4) q.lineTo(x, FH * (.76 - .08 * Math.sin(x / FW * 5 + i * 2))); q.lineTo(FW, FH); q.fill();
    q.save(); q.translate(FW * (small ? .5 : .42), FH * .42); const k = FH / 84; q.scale(i === 1 ? -k : k, k); q.fillStyle = INK; q.beginPath(); q.moveTo(-30, 50); q.quadraticCurveTo(-26, 14, -6, 12); q.lineTo(8, 12); q.quadraticCurveTo(24, 16, 27, 50); q.fill(); q.beginPath(); q.ellipse(0, -6, 14, 17, 0, 0, TAU); q.fill(); q.beginPath(); q.moveTo(10, -10); q.lineTo(18, -3); q.lineTo(12, -1); q.lineTo(16, 3); q.lineTo(10, 4); q.lineTo(14, 9); q.lineTo(4, 12); q.fill(); q.beginPath(); q.ellipse(-9, -12, 12, 13, .5, 0, TAU); q.fill(); q.strokeStyle = i === 2 ? '#f6f0e1' : INK; q.lineWidth = 2; for (const a of [9, 15]){ q.beginPath(); q.arc(18, 4, a, -.55, .55); q.stroke(); } q.restore();
    // 字幕の字
    q.font = `700 ${small ? 12 : 15}px ${SANS}`; q.textAlign = 'center'; q.textBaseline = 'middle'; const h = small ? 16 : 22; q.fillStyle = 'rgba(20,26,48,.86)'; q.fillRect(0, FH - h, FW, h); q.fillStyle = '#fff'; q.fillText(line, FW / 2, FH - h / 2 + .5); if (!small){ q.textAlign = 'left'; q.font = `700 13px ${SANS}`; q.fillStyle = i === 2 ? '#fff' : INK; q.fillText(name, 8, 14); } }));
  let scenes = mk(); S.refont = () => { scenes = mk(); };
  S.draw = () => { g.fillStyle = PAPER; g.fillRect(0, 0, W, H); const k = 1 + rate(), at = (t) => off() + t * k;
    for (let row = 0; row < ROWS; row++){ const t0 = row * SEC / ROWS, t1 = t0 + SEC / ROWS, y0 = SY + row * RG, y1 = y0 + WH, y2 = y1 + BH, X = (t) => X0 + (t - t0) * PS;
      // 時刻（声の時刻。10秒ごと）
      g.font = `700 12px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = BLUE; for (let n = t0; n <= t1; n += 10){ g.fillRect(X(n) - .5, y0 - 4, 1, 4); g.fillText(small ? n : `${n}秒`, clamp(X(n), 0, W - (small ? 9 : 16)), y0 - 11); }
      g.textAlign = 'right'; g.font = `900 ${small ? 12 : 14}px ${SANS}`; g.fillStyle = BLUE; g.fillText('声', X0 - (small ? 9 : 14), y0 + WH - (small ? 6 : 9)); g.fillStyle = '#b51e45'; g.fillText('字幕', X0 - (small ? 6 : 14), y2 + TH / 2 - (small ? 1 : 0));
      g.save(); g.beginPath(); g.rect(X0 - 2, y0 - 2, L + 4, WH + BH + TH + 4); g.clip();
      // この段で話し始める物だけを、字幕まで丸ごと描く
      const HERE = SPOKE.filter(q => q[0] >= t0 && q[0] < t1);
      // 声の波形
      g.fillStyle = BLUE; g.beginPath(); for (const [t, a] of wave) if (t >= t0 && t < t1) g.rect(X(t) + .4, y1 - a * WH, dt * PS - .8, a * WH); g.fill();
      // しま：話している長さを、字幕の札までつなぐ。上は声の青、下は字幕の桃
      const G = g.createLinearGradient(0, y1, 0, y2); G.addColorStop(0, BLUE); G.addColorStop(.42, BLUE); G.addColorStop(.58, PINK); G.addColorStop(1, PINK); g.fillStyle = G; g.beginPath(); for (const [a, b] of HERE){ g.moveTo(X(a), y1); g.lineTo(X(b), y1); g.lineTo(X(at(b)), y2); g.lineTo(X(at(a)), y2); g.closePath(); } g.fill();
      // 字幕の札
      g.fillStyle = PINK; g.beginPath(); for (const [a, b] of HERE) g.rect(X(at(a)), y2, X(at(b)) - X(at(a)), TH); g.fill();
      // 目印：話し始め → 字幕の出始め
      g.strokeStyle = INK; g.lineWidth = small ? 2 : 2.6; g.lineJoin = 'round'; g.beginPath(); for (const [a] of HERE){ g.moveTo(X(a), y0); g.lineTo(X(a), y1); g.lineTo(X(at(a)), y2); g.lineTo(X(at(a)), y2 + TH); } g.stroke();
      // つまみで大きくずらして枠の外へ出た時は、切り口を見せず、うすく消す
      const F = small ? 14 : 28, fade = (x, w) => { const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, 'rgba(246,240,225,0)'); q.addColorStop(1, PAPER); g.fillStyle = q; g.fillRect(Math.min(x, x + w), y1 + 1, F, BH + TH + 2); }; if (X(at(HERE[HERE.length - 1][1])) > X0 + L) fade(X0 + L - F + 2, F); if (X(at(HERE[0][0])) < X0 - 2) fade(X0 + F - 2, -F); g.restore(); }
    // 3つの場面：青＝話し始め、桃＝字幕が出る時刻
    AT.forEach(([t, name], i) => { const x = SX + i * (FW + FG), d = gap(t), cx = x + FW / 2, sc = (FW / 2 - (small ? 20 : 50)) / 4, by = FY + FH + (small ? 5 : 8); g.drawImage(scenes[i], x, FY, FW, FH); const over = Math.abs(d) > 4; if (over){ g.fillStyle = '#b51e45'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${small ? 12 : 13}px ${SANS}`; g.fillText(d > 0 ? '4秒より先→' : '←4秒より前', cx, by + (small ? 6 : 9)); } else { g.fillStyle = BLUE; g.fillRect(cx - 2, by - 3, 4, small ? 16 : 22); g.strokeStyle = PINK; g.lineWidth = 3; const px = cx + clamp(d, -4, 4) * sc, w = small ? 20 : 50; g.beginPath(); g.moveTo(cx, by + (small ? 5 : 8)); g.lineTo(px, by + (small ? 5 : 8)); g.stroke(); g.fillStyle = PINK; g.fillRect(px, by + (small ? 1 : 3), w, small ? 8 : 11); g.fillStyle = INK; g.fillRect(px - 1, by + (small ? 0 : 2), 2, small ? 10 : 13); } g.fillStyle = INK; g.textBaseline = 'middle'; const z = Math.abs(d) < .05; if (small){ g.textAlign = 'center'; g.font = `700 12px ${SANS}`; g.fillText(name, cx, by + 21); g.font = `900 12px ${SANS}`; g.fillText(z ? 'ぴったり' : `${Math.abs(d).toFixed(1)}秒${side(d)}`, cx, by + 36); } else { g.font = `900 18px ${SANS}`; g.textAlign = 'center'; g.fillText(z ? 'ぴったり' : `${Math.abs(d).toFixed(1)}秒${side(d)}`, cx, by + 35); } }); };
  say(); S.reset = () => { st.a = st.b = 0; S.stop('a'); S.stop('b'); say(); };
  const slide = (k, to, ms, q) => { let f = null; return { ms, drag:(u) => { if (f === null) f = st[k]; st[k] = Math.round(lerp(f, to, u) * q) / q; say(); } }; }, knob = (inp, lo, hi) => () => { const a = inp.getBoundingClientRect(), b = S.box.getBoundingClientRect(); return [a.left - b.left + 13 + (a.width - 26) * inv(lo, hi, +inp.value), a.top - b.top + a.height / 2]; };
  S.auto = [[2.2, () => S.tap(knob(ib, -60, 60), null, slide('b', -.042, 3600, 1e4))], [8, () => S.tap(knob(ia, -30, 30), null, slide('a', -1.2, 2200, 100))], [15.4, S.reset]]; S.period = 15.5;
}); }
IT.subs = { name:'字幕のずれを、しまで合わせる', en:'Stripe subtitle aligner', wide:true, h:440, init:subs, tags:['ずれ', '合わせる', 'つまみ', 'しま'],
  desc:'上は声の波形、下は字幕の札です。1つの話ごとに、話し始めと字幕の出始めを太い線で結ぶと、話の帯がしまになって並びます。字幕がおそいと、しまは右へかたむきます。字幕の進む速さもちがうと、右へ行くほど、かたむきが大きくなります。「伸び縮み」を直すと、かたむきがそろい、「前後にずらす」と、全部のしまがまっすぐ立って、3つの場面も「ぴったり」になります。もとは、2組の線を重ねると、小さなずれが大きなしまになって見える動き（モアレ）です。目印は、波形で分かる話し始めと、字幕の時刻だけです。字幕・音・写真・時刻表のように、長い物を端から端まで合わせる場面に合います。',
  recipe:[['もとのずれ', '1.2秒おそく始まり、進み方も4.2%おそい。60秒の所では3.7秒おそい'], ['目印', '話し始め（静かな所から急に大きくなる所）と、字幕の出始めの時刻。見本は20組'], ['しまの形', '上の辺＝話した時刻、下の辺＝字幕が出ている時刻。かたむき＝その場所のずれ。1秒は約14px（せまい画面は約6〜7px）'], ['読み方', 'かたむきが場所でちがう→伸び縮みを直す。同じ向き・同じかたむき→全体をずらす。まっすぐ→合った'], ['合わせる順', '伸び縮みを2.4秒で直す → 0.5秒待つ → 全体を1.5秒でずらす'], ['色', '紙 #f6f0e1・声 #173f96・字幕 #fb8ba2・線と文字 #1c2440']],
  reduce:'つまみを動かした分だけ、しまがすぐ変わります。ボタンは、合った形だけを見せます。',
  prompt:'字幕を声に合わせる画面を、2色刷りの印刷物のような見た目（紙 #f6f0e1・青 #173f96・桃 #fb8ba2・墨 #1c2440）で作ってください。横いっぱいに60秒分の帯を置きます。上に声の波形（青）、下に字幕の札（桃）、間に高さ60pxのしまを置きます。しまは、1つの話ごとの四角です。上の辺は、波形の話し始めから話し終わりまで、下の辺は、その話の字幕が出ている間にします。上半分は青、下半分は桃でぬり、話し始めと字幕の出始めを墨の太い線で結びます。字幕の時刻は「始めのずれ＋声の時刻×（1＋速さのちがい）」で、もとのずれは1.2秒、速さのちがいは4.2%にします。すると、しまは右へかたむき、右へ行くほどかたむきが大きくなります。その下に、始め・まん中・終わりの3つの場面を、字幕の字を入れた小さな絵で並べ、「3.6秒おそい」のように、おそい・はやいを言葉で書きます。つまみは「字幕の伸び縮み」（±6%）と「字幕を前後にずらす」（±3秒）の2つ。「声に合わせる」のボタンでは、先に伸び縮みを2.4秒かけて直してかたむきをそろえ、0.5秒待ってから、全体を1.5秒かけてずらして、しまを全部まっすぐにします。いちばん大きいずれを、上に大きく出します。スマホでは帯を30秒ずつ2段に分けてください。本物の音で使う時は、音の大きさから話し始めを見つけて候補として出し、どの字幕と組にするかを利用者が2組以上たしかめてから、差を計算してください。',
  code:`// pairs：[話し始め（秒）, その字幕の時刻（秒）] を2組以上
function solve(pairs){                     // ずれ＝off＋rate×声の時刻、になる off と rate
  const n = pairs.length;
  const mx = pairs.reduce((s, p) => s + p[0], 0) / n;
  const my = pairs.reduce((s, p) => s + p[1] - p[0], 0) / n;
  let a = 0, b = 0;
  for (const [voice, sub] of pairs){
    a += (voice - mx) * (sub - voice - my);
    b += (voice - mx) ** 2;
  }
  const rate = a / b;                      // 伸び縮み（0.042 なら 4.2%おそい）
  return { rate, off:my - rate * mx };     // 始めのずれ
}
// 直した時刻 ＝（字幕の時刻 − off）÷（1 ＋ rate）
// しま1本：上の辺は声、下の辺は字幕
ctx.moveTo(x(start), top); ctx.lineTo(x(end), top);
ctx.lineTo(x(subEnd), bottom); ctx.lineTo(x(subStart), bottom);` };
NOTE.subs = { source:[['Moiré pattern（Wikipedia。2つの細かいしまを重ねると出る、大きなしま。英語）', 'https://en.wikipedia.org/wiki/Moir%C3%A9_pattern'], ['576i（Wikipedia。1秒24コマの映画を25コマで流すと、約4%速くなること。英語）', 'https://en.wikipedia.org/wiki/576i']], checked:CK, verify:'4.2%というずれは、24コマと25コマの差（25÷24＝1.0417）から選びました。声と字幕は見本用に作った物で、1つの話に字幕が1つずつあります。本物では、1つの話が2枚の字幕に分かれたり、音楽を話し始めとまちがえたりするので、組にする所は人がたしかめてください。' };

/* ================= 6. 記録紙の帯 → 録音の、話していない間を折りたたむ =================
   録音を1本の紙の帯にする。残す間より長い所だけを、じゃばらに折る。折っても紙の長さは変わらず、机の上の長さ（＝聞く時間）だけが短くなる */
const TALK = [[.3, 3.4, 'あす集合は'], [5.2, 7.9, '駅の北口'], [8.5, 9.7, '8時に'], [12.5, 15.1, '雨なら地下'], [15.8, 17.8, '広場で待つ'], [21, 23.7, 'では、あす']], TAPE = 24;   // 話した所（秒）
const GAPS = [[0, TALK[0][0]], ...TALK.map((q, i) => [q[1], TALK[i + 1] ? TALK[i + 1][0] : TAPE])];
const cut = (keep) => GAPS.map(([a, b]) => Math.max(0, b - a - keep));
const PLEAT = `
<canvas aria-hidden="true"></canvas>
<p class="cap">連絡の録音</p><p class="num"></p><p class="msg"></p>
<div class="ctl"><label for="ID">残す間</label><input id="ID" type="range" min="3" max="34" step="1"><output for="ID"></output></div>
<button type="button" class="raw" aria-pressed="false">もとの長さを見る</button>`;
let pleatId = 0;
function pleat(el){ return app(el, 'pleat', '録音の、話していない間を縮める画面', '「残す間」より長い間が、折りたたまれます。', PLEAT.replace(/ID/g, P + '-tape' + (++pleatId)), (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, main = canvas(cv, W, H), inp = $(S.box, 'input'), out = $(S.box, 'output'), num = $(S.box, '.num'), msg = $(S.box, '.msg'), raw = $(S.box, '.raw'); S.size(S.box);
  // 帯の上の点（u＝時間の向き・v＝帯の幅・z＝机からの高さ）を画面へ。広い画面は横、せまい画面は縦に流す
  const PX = small ? (H - 276) / TAPE : (W - 96) / TAPE, D = small ? W - 92 : 118, OX = small ? 58 : 32, OY = small ? 138 : 268, SK = small ? .13 : .26, Q = small ? (u, v, z) => [OX + v - z * .8, OY + u - v * SK - z * .2] : (u, v, z) => [OX + u + v * SK, OY - v - z * 1.55];
  const n = GAPS.length, LIM = cut(.3), K = LIM.map(e => Math.max(1, Math.round(e * PX / (small ? 34 : 50)))), st = { keep:3.4, e:Array(n).fill(0), f:Array(n).fill(1), open:0 };
  const r = rng(21), wave = []; for (let t = 0; t < TAPE; t += small ? .16 : .085){ const s = TALK.find(q => t >= q[0] && t < q[1]); let a = .015 + r() * .02; if (s){ const k = (t - s[0]) / (s[1] - s[0]), syl = Math.abs(Math.sin((t - s[0]) * 9.5 + s[0])); a = (.22 + .78 * Math.pow(syl, .8)) * Math.min(1, k * 9, (1 - k) * 7) * (.62 + r() * .38); } wave.push([t, a]); }
  const total = (k = st.keep) => TAPE - cut(k).reduce((a, b) => a + b, 0), kept = TALK.reduce((s, q) => s + q[1] - q[0], 0);
  // 画面に出す秒は、1か所ずつ0.1秒にまるめてから足す。札の合計と、全体の差が、いつも合う
  const sec = (i) => Math.round(st.e[i] * st.f[i] * 10) / 10, gone = () => st.e.reduce((q, _, i) => q + sec(i), 0);
  let told = '';
  function say(){ const now = TAPE - gone(), c = cut(st.keep).filter(e => e > 1e-6).length, busy = st.f.some((_, i) => S.busy('f' + i)), t = now.toFixed(1), k = [t, c, busy, st.open, st.keep].join(); if (k === told) return; told = k;   // 数字は、いま折れている分（札と同じ数）から出す
    num.innerHTML = t === '24.0' ? '24.0<small>秒</small>' : `<s>24.0</s><b>${t}</b><small>秒</small>`; msg.textContent = !c ? '残す間より長い所が無いので、どこも折っていません。' : busy ? st.open ? '折り目を、右から順に開いています。' : '左から順に、折りたたんでいます。' : st.open ? '折る前の録音です。話していない間も、そのまま残っています。' : `${c}か所の間を${st.keep.toFixed(1)}秒に折りました。話した${kept.toFixed(1)}秒はそのまま。`;
    out.textContent = `${st.keep.toFixed(1)}秒`; inp.value = Math.round(st.keep * 10); inp.setAttribute('aria-valuetext', `${st.keep.toFixed(1)}秒まで残す。全部で${total().toFixed(1)}秒`); raw.setAttribute('aria-pressed', !!st.open); raw.disabled = !c && !st.open; raw.textContent = st.open ? 'また折りたたむ' : 'もとの長さを見る'; }
  function fold(open){ st.open = open; st.f.forEach((a, i) => S.go('f' + i, 620, (k) => { st.f[i] = lerp(a, open ? 0 : 1, k); }, { delay:(open ? n - 1 - i : i) * 130 })); say(); S.say(open ? 'もとの長さ、24秒に戻しました。' : `折りたたんで、${total().toFixed(1)}秒になりました。`); S.kick(); }
  function keep(v){ st.keep = Math.round(v * 10) / 10; if (st.open) fold(0); else { say(); S.kick(); } }
  inp.oninput = () => keep(+inp.value / 10); raw.onclick = (e) => e.detail < 2 && fold(st.open ? 0 : 1); once(raw);
  S.sim = (dt) => { const c = cut(st.keep); let mv = 0; for (let i = 0; i < n; i++){ st.e[i] += (c[i] - st.e[i]) * (1 - Math.exp(-11 * dt)); mv += Math.abs(c[i] - st.e[i]); } return mv > .01; };
  let g = main;
  const quad = (a, b, c, d) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); };
  const desk = layer(W, H, (q) => { q.fillStyle = '#bd3a24'; q.fillRect(0, 0, W, H); const k = rng(2); for (let i = 0; i < 1400; i++){ q.fillStyle = k() < .5 ? 'rgba(90,14,4,.09)' : 'rgba(255,190,150,.06)'; q.fillRect(k() * W, k() * H, 1 + k() * 2, 1 + k() * 2); } });
  const flat = (u0, u1, t0) => { if (u1 - u0 < .05) return; g.fillStyle = '#fdf7ea'; quad(Q(u0, 0, 0), Q(u1 + .4, 0, 0), Q(u1 + .4, D, 0), Q(u0, D, 0)); g.fill(); g.strokeStyle = 'rgba(120,100,80,.25)'; g.lineWidth = 1; g.beginPath(); const m = D * (small ? .75 : .6); g.moveTo(...Q(u0, m, 0)); g.lineTo(...Q(u1, m, 0)); g.stroke(); void t0; };
  const ink = (u0, t0, t1) => { g.strokeStyle = '#1d1816'; g.lineWidth = small ? 1.5 : 2.1; g.lineCap = 'butt'; g.beginPath(); const m = D * (small ? .75 : .6), h = D * (small ? .23 : .36); for (const [t, a] of wave) if (t >= t0 && t < t1){ const u = u0 + (t - t0) * PX; g.moveTo(...Q(u, m - a * h, 0)); g.lineTo(...Q(u, m + a * h, 0)); } g.stroke(); };
  const mkSegs = () => TALK.map((s) => { const u = 0, w = (s[1] - s[0]) * PX, C = [Q(0, 0, 0), Q(w, 0, 0), Q(w, D, 0), Q(0, D, 0)], O = Q(0, 0, 0), lo = [0, 1].map(k => Math.min(...C.map(c => c[k])) - 3), hi = [0, 1].map(k => Math.max(...C.map(c => c[k])) + 3), sw = hi[0] - lo[0], sh = hi[1] - lo[1];
    return { x:lo[0] - O[0], y:lo[1] - O[1], w:Math.ceil(sw * DPR()) / DPR(), h:Math.ceil(sh * DPR()) / DPR(), c:layer(sw, sh, (q) => { g = q; g.translate(-lo[0], -lo[1]); flat(u, u + w, s[0]); ink(u, s[0], s[1]); g.fillStyle = '#1d1816'; g.font = `700 ${small ? 12 : 13}px ${SANS}`; g.textBaseline = 'middle'; if (small){ g.textAlign = 'left'; const [x, y] = Q(u + w / 2, 7, 0); g.save(); g.translate(x, y); g.transform(1, -SK, 0, 1, 0, 0); g.fillText(s[2], 0, 0); g.restore(); } else { g.textAlign = 'center'; const [x, y] = Q(u + w / 2, 13, 0); g.fillText(s[2], x, y); } g = main; }) }; });
  let segs = mkSegs(); S.refont = () => { segs = mkSegs(); };
  S.draw = () => { say(); g.drawImage(desk, 0, 0, W, H); const base = st.e.map((e, i) => e * PX * (1 - st.f[i])), len = TAPE * PX - st.e.reduce((s, e, i) => s + e * PX * st.f[i], 0), full = TAPE * PX;
    // 折る前の長さの跡
    g.setLineDash([5, 5]); g.strokeStyle = 'rgba(255,226,205,.75)'; g.lineWidth = 1.5; quad(Q(0, 0, 0), Q(full, 0, 0), Q(full, D, 0), Q(0, D, 0)); g.stroke(); g.setLineDash([]);
    // 影と紙
    g.save(); g.translate(small ? 5 : 3, small ? 6 : 8); g.fillStyle = 'rgba(70,8,0,.34)'; quad(Q(0, 0, 0), Q(len, 0, 0), Q(len, D, 0), Q(0, D, 0)); g.fill(); g.restore();
    let u = 0; const stack = [];
    for (let i = 0; i < n; i++){ const [a, b] = GAPS[i], e = st.e[i], half = (b - a - e) / 2; flat(u, u + half * PX, a); ink(u, a, a + half); u += half * PX; if (e > .004) stack.push([u, i, base[i]]); u += base[i]; flat(u, u + half * PX, b - half); ink(u, b - half, b); u += half * PX;
      const s = TALK[i]; if (s){ const w = (s[1] - s[0]) * PX, [mx, my] = Q(u, 0, 0); g.drawImage(segs[i].c, mx + segs[i].x, my + segs[i].y, segs[i].w, segs[i].h); u += w; } }
    // じゃばら：紙の長さ E を 2K 枚の面に分ける。面の長さ hp は変えず、机の上の幅だけを縮める。折り終えた面は、残した間の紙の上に立つ
    for (const [u0, i, bw] of stack){ const E = st.e[i] * PX, k = K[i], hp = E / (2 * k), half = bw / (2 * k), f = st.f[i], rise = Math.sqrt(Math.max(0, hp * hp - half * half)), w = lerp(half, Math.min(hp * .5, Math.min(st.keep, 1) * PX * .5 / k), f), x = u0 + bw / 2 - w * k;
      const tilt = clamp(rise / (hp * .8 + .01), 0, 1), mix = (a, b, q) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], q)))})`;
      // 立った面が、となりの紙に落とす影（せまい画面は、面が細く見えるので強めに）
      for (const [d, al] of small ? [[4, .3], [8, .2], [12, .12]] : [[4, .14], [8, .08]]){ const xe = x + 2 * w * k; g.fillStyle = `rgba(80,36,10,${al * tilt})`; quad(Q(xe - 1, 0, 0), Q(xe + d, 0, 0), Q(xe + d, D, 0), Q(xe - 1, D, 0)); g.fill(); }
      for (let j = k - 1; j >= 0; j--){ const x0 = x + j * 2 * w, xm = x0 + w + (j - (k - 1) / 2) * 5 * f, x1 = x0 + 2 * w;
        g.fillStyle = mix([253, 247, 234], small ? [166, 130, 90] : [196, 171, 138], tilt); quad(Q(x1, 0, 0), Q(xm, 0, rise), Q(xm, D, rise), Q(x1, D, 0)); g.fill(); g.fillStyle = '#fffdf7'; quad(Q(x0, 0, 0), Q(xm, 0, rise), Q(xm, D, rise), Q(x0, D, 0)); g.fill(); g.fillStyle = '#8c6a48'; g.beginPath(); g.moveTo(...Q(x0, 0, 0)); g.lineTo(...Q(xm, 0, rise)); g.lineTo(...Q(x1, 0, 0)); g.fill(); g.strokeStyle = `rgba(96,60,36,${.22 + .58 * tilt})`; g.lineWidth = 1.1; g.beginPath(); g.moveTo(...Q(x0, 0, 0)); g.lineTo(...Q(xm, 0, rise)); g.lineTo(...Q(xm, D, rise)); g.lineTo(...Q(x0, D, 0)); g.moveTo(...Q(xm, 0, rise)); g.lineTo(...Q(x1, 0, 0)); g.stroke(); }
      if (sec(i) > .05){ const [X, Y] = Q(u0, small ? 0 : D, rise), tx = `−${sec(i).toFixed(1)}秒`; g.font = `900 ${small ? 12 : 15}px ${SANS}`; g.textBaseline = 'middle'; g.textAlign = small ? 'right' : 'center'; g.fillStyle = '#ffe3cf'; if (small) g.fillText(tx, OX - 6, Q(u0, 0, 0)[1] - 12); else g.fillText(tx, X, Y - 13); } }
    // 短くなった長さ
    if (full - len > (small ? 44 : 130)){ const m = small ? D / 2 : D * .5, p = Q(len + 6, m, 0), q = Q(full - 2, m, 0), c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], a = Math.atan2(q[1] - p[1], q[0] - p[0]); g.strokeStyle = g.fillStyle = '#ffe3cf'; g.lineWidth = 2; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); for (const [x, y, s] of [[...p, 1], [...q, -1]]){ g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.lineTo(9 * s, -5); g.lineTo(9 * s, 5); g.fill(); g.restore(); } const t = `${gone().toFixed(1)}秒 短い`; g.font = `900 ${small ? 15 : 20}px ${SANS}`; const w = g.measureText(t).width + 16; g.fillStyle = '#bd3a24'; g.fillRect(c[0] - w / 2, c[1] - 14, w, 28); g.fillStyle = '#fff4e8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, c[0], c[1]); } };
  if (S.rm) st.keep = .7;
  say(); S.reset = () => { st.keep = 3.4; st.open = 0; st.f.fill(1); say(); };
  const slide = (to, ms) => { let f = null; return { ms, drag:(k) => { if (f === null) f = st.keep; keep(lerp(f, to, k)); } }; }, knob = () => { const a = inp.getBoundingClientRect(), b = S.box.getBoundingClientRect(); return [a.left - b.left + 11 + (a.width - 22) * inv(3, 34, +inp.value), a.top - b.top + a.height / 2]; };
  S.auto = [[.35, () => S.tap(knob, null, slide(.7, 2300))], [6.4, () => S.tap(raw, () => fold(1))], [9.6, () => S.tap(raw, () => fold(0))], [13.2, () => S.tap(knob, null, slide(3.4, 900))]]; S.period = 15.4;
}); }
IT.pleat = { name:'話していない間を折りたたむ録音', en:'Pleated silence trimmer', wide:true, h:440, init:pleat, tags:['録音', '長さ', 'つまみ', '記録紙'],
  desc:'録音が、声の波を書いた1本の紙の帯になっています。「残す間」を短くすると、それより長い、話していない所だけが、じゃばらに折れて立ち上がります。紙は切らずに折るだけなので、話した所は1秒も減りません。右に空いた長さが、短くなった時間です。「もとの長さを見る」で、いつでも開けます。もとは、計器のペンが紙の帯に残す記録です。録音・動画・ログのように、「何も無い所を詰めたいが、消したくはない」画面に合います。',
  recipe:[['折る所', '話していない間のうち、「残す間」をこえた分だけ。折り目は間のまん中'], ['紙の計算', '面の長さは変えない。机の上の幅を縮めた分だけ、面が立ち上がる（高さ²＝面²−幅²）。高さは1.55倍に強めて描く'], ['開く・たたむ', '1か所0.62秒。0.13秒ずつずらし、開く時は右から、たたむ時は左から'], ['つまみ', '0.3〜3.4秒。動かすと、長い間から順に折れ始める'], ['数字のまるめ', '1か所ずつ0.1秒にまるめてから足す。札「−0.8秒」「−1.2秒」の合計と、「2.0秒 短い」がいつも合う'], ['見本の録音', '24.0秒。話した所は6か所・合計14.3秒'], ['色', '朱の机 #bd3a24・紙 #fdf7ea・墨 #1d1816']],
  reduce:'折れる途中は見せず、折った形・開いた形にすぐ替わります。',
  prompt:'録音の、話していない間を縮める画面を作ってください。背景は朱色の机 #bd3a24 で、その上に、声の波を墨で書いた白い紙の帯（#fdf7ea）を、少し斜め上から見た形で置きます。帯の長さが録音の長さです（24秒を画面の幅いっぱい）。スマホでは、帯を上から下へ流します。「残す間」のつまみ（0.3〜3.4秒）より長い、話していない所は、こえた分の紙を、間のまん中でじゃばらに折って立ち上げてください。計算：こえた長さ E を 2K 枚の面に分け、面の長さ E÷2K は変えません。机の上の幅を0へ縮めると、面の高さは √(面²−(幅÷2K)²) になります。左を向いた面は明るく、右を向いた面は暗くします。折った所の上に「−2.5秒」と縮めた秒数を書き、帯の右の空いた所に、もとの長さを点線で残して「5.7秒 短い」と両矢印で示します。話した所の波は、1つも消さないでください。「もとの長さを見る」のボタンで、右の折り目から順に0.13秒ずつずらして開き、もう一度押すと左から順にたたみます。上に「24.0 → 18.3秒」のように大きく書きます。秒数は1か所ずつ0.1秒にまるめてから足し、札の合計と全体の差を、動いている途中でも合わせてください。',
  code:`// keep：残す間（秒）。gap：話していない所
const extra = Math.max(0, gap.end - gap.start - keep);   // 折る分だけ
const paper = extra * PX;                                // 紙の長さは変わらない
const face = paper / (2 * K);                            // じゃばらの面1枚
const half = face * (1 - fold);                          // 机の上の幅（fold 0→1）
const rise = Math.sqrt(face * face - half * half);       // 立ち上がる高さ
for (let j = 0; j < K; j++){
  const x = foldX + j * 2 * half;
  drawFace(x, 0, x + half, rise, '#fffcf4');             // 上り
  drawFace(x + half, rise, x + 2 * half, 0, '#d9c9b0');  // 下り
}
// 聞く長さ ＝ もとの長さ − 折った分の合計
const total = 24 - gaps.reduce((s, g) => s + Math.max(0, g.end - g.start - keep), 0);` };
NOTE.pleat = { source:[['Audacity マニュアル：Truncate Silence（静かな所を決めた長さまで縮める機能。英語）', 'https://manual.audacityteam.org/man/truncate_silence.html']], checked:CK, verify:'静かな所を見つけて、まん中を取りのぞき、決めた長さまで縮める、という考え方は資料のとおりです。本物の道具は、音の大きさの境目で「静か」を決めます。見本は、話した所を先に決めた架空の録音で、音は出ません。' };

/* ================= 7. 丸い記録紙 → 鳴りすぎない知らせの幅決め =================
   きのうの温度（1分ごと・1440個）に、いまの決まりを当てはめて、何回鳴るかを数える。
   鳴らす温度に届いたら鳴り、静まる温度を下回るまでを1回とする。紙の赤い印は、鳴っている時間そのもの */
const COOL = (() => { const r = rng(31), bump = (h, a, b, k) => k * Math.min(1, Math.max(0, (h - a) / .7)) * Math.min(1, Math.max(0, (b - h) / .9)), out = []; let n = 0; for (let m = 0; m < 1440; m++){ const h = m / 60; n += (r() - .5) * .16 - n * .06; out.push(4.6 + .35 * Math.sin(h * 5.1) + bump(h, 6.2, 9.9, 3.5) + bump(h, 11.8, 14.2, 3.2) + bump(h, 16.3, 20, 3.9) + (h > 6.5 && h < 19.6 ? .62 : .25) * Math.sin(h * 14.6 + 1) + n); } return out; })();
// 鳴っている時間の並び [始まり, 終わり]（分）
const alarms = (hi, gap, T = COOL) => { const out = []; let on = -1; for (let m = 0; m < T.length; m++){ if (on < 0 && T[m] >= hi) on = m; else if (on >= 0 && T[m] < hi - gap){ out.push([on, m]); on = -1; } } if (on >= 0) out.push([on, T.length]); return out; };
const CHART = `
<canvas aria-hidden="true"></canvas>
<div class="top"><p class="cap">冷蔵庫の温度（きのう）</p><p class="num"></p><p class="all"></p></div><p class="msg"></p>
<div class="ctl"><label for="IDa"><i></i>鳴らす温度</label><output for="IDa"></output><input id="IDa" class="a" type="range" min="60" max="90" step="1"></div>
<div class="ctl two"><label for="IDb"><i></i>静まる温度までの幅</label><output for="IDb"></output><input id="IDb" class="b" type="range" min="0" max="30" step="1"></div>`;
let chartId = 0;
function chart(el){ return app(el, 'chart', '冷蔵庫の知らせが鳴る回数を、記録紙で決める画面', '「幅」を広げると、鳴り直しが減ります。', CHART.replace(/ID/g, P + '-temp' + (++chartId)), (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, g = canvas(cv, W, H), num = $(S.box, '.num'), msg = $(S.box, '.msg'), all = $(S.box, '.all'), [ia, ib] = $$(S.box, 'input'), [oa, ob] = $$(S.box, 'output'); S.size(S.box);
  const R = small ? Math.min(W / 2 - 12, 128) : 182, CX = small ? W / 2 : 206, CY = small ? 92 + R : H / 2, rad = (t) => R * lerp(.23, .77, inv(2, 11, t)), ang = (m) => m / 1440 * TAU - Math.PI / 2, BX = small ? W - 34 : 462, BY = small ? 14 : 44, BS = small ? .62 : 1;
  const st = { hi:8, gap:0, hs:8, gs:0, now:6 * 60, amp:0, ph:0 };
  function say(){ const A = alarms(st.hi, st.gap), len = A.reduce((s, a) => s + a[1] - a[0], 0), lo = (st.hi - st.gap).toFixed(1), long = `${len >= 60 ? Math.floor(len / 60) + '時間' : ''}${len % 60}分`; num.innerHTML = `${A.length}<small>${small ? '回' : '回鳴る'}</small>`; all.innerHTML = `${small ? '合計' : '鳴っている合計'}<b>${long}</b>`; oa.textContent = `${st.hi.toFixed(1)}℃`; ob.textContent = `${st.gap.toFixed(1)}℃`; ia.value = Math.round(st.hi * 10); ib.value = Math.round(st.gap * 10); ia.setAttribute('aria-valuetext', `${st.hi.toFixed(1)}度`); ib.setAttribute('aria-valuetext', `幅${st.gap.toFixed(1)}度。${A.length}回鳴る`);
    msg.textContent = !A.length ? `きのうは、${st.hi.toFixed(1)}℃まで上がりませんでした。` : st.gap < .05 ? `${st.hi.toFixed(1)}℃の線をまたぐたびに、鳴り直します。` : `${lo}℃を下回るまで、鳴りつづけて1回です。幅を広げるほど、鳴っている合計は延びます。`; }
  ia.oninput = () => { st.hi = +ia.value / 10; say(); S.kick(); }; ib.oninput = () => { st.gap = +ib.value / 10; say(); S.kick(); };
  // 鳴っている時間の印は、決まりが変わった時だけ作り直す
  let key = '', kept = [], rim, red; const cur = () => { const k = st.hs + '|' + st.gs; if (k !== key){ key = k; kept = alarms(st.hs, st.gs); rim = new Path2D(); red = new Path2D(); for (const [a, b] of kept){ const p = new Path2D(); p.arc(0, 0, R * .82, ang(a), ang(Math.max(b, a + 5))); rim.addPath(p); for (let m = a; m <= b && m < 1440; m++) red[m === a ? 'moveTo' : 'lineTo'](XY[m][0], XY[m][1]); } } return kept; }, XY = COOL.map((t, m) => [rad(t) * Math.cos(ang(m)), rad(t) * Math.sin(ang(m))]);
  const ringing = () => { const m = Math.floor(st.now) % 1440; return cur().some(a => m >= a[0] && m < a[1]); };
  S.sim = (dt) => { if (!S.rm) st.now = (st.now + dt * 1440 / 20) % 1440; const k = 1 - Math.exp(-7 * dt); st.hs += (st.hi - st.hs) * k; st.gs += (st.gap - st.gs) * k; if (Math.abs(st.gs - st.gap) < .004) st.gs = st.gap; if (Math.abs(st.hs - st.hi) < .004) st.hs = st.hi; const on = !S.rm && ringing(); st.amp += ((on ? 1 : 0) - st.amp) * (1 - Math.exp(-(on ? 14 : 5) * dt)); st.ph += dt * TAU * 2.6; return st.gs !== st.gap || st.hs !== st.hi; };
  // 記録紙：目もり・時刻・温度の線。字が逆さにならないように紙は止めて、針を回す
  const mk = () => layer(R * 2, R * 2, (q) => { q.translate(R, R); q.fillStyle = '#eef3df'; q.beginPath(); q.arc(0, 0, R, 0, TAU); q.fill(); for (let t = 2; t <= 11; t++){ q.strokeStyle = t % 2 ? 'rgba(62,120,92,.2)' : 'rgba(62,120,92,.55)'; q.lineWidth = 1; q.beginPath(); q.arc(0, 0, rad(t), 0, TAU); q.stroke(); }
    for (let h = 0; h < 24; h++){ q.strokeStyle = h % 3 ? 'rgba(62,120,92,.22)' : 'rgba(62,120,92,.55)'; q.beginPath(); for (let t = 2; t <= 11; t += .5){ const a = ang(h * 60), x = rad(t); q.lineTo(x * Math.cos(a), x * Math.sin(a)); } q.stroke(); if (h % 3 === 0){ const a = ang(h * 60), z = R * (small ? .92 : .925); q.fillStyle = '#2a4a3a'; q.font = `700 12px ${SANS}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(small && h ? h : `${h}時`, z * Math.cos(a), z * Math.sin(a) + .5); } }
    q.strokeStyle = '#1f3f6e'; q.lineWidth = small ? 1.5 : 2; q.lineJoin = 'round'; q.beginPath(); COOL.forEach((t, m) => { const a = ang(m), x = rad(t); q.lineTo(x * Math.cos(a), x * Math.sin(a)); }); q.stroke(); q.fillStyle = '#4b6a5a'; q.beginPath(); q.arc(0, 0, R * .08, 0, TAU); q.fill(); });
  let paper = mk(); S.refont = () => { paper = mk(); };
  S.draw = () => { g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(12,30,20,.35)'; g.beginPath(); g.arc(CX + 4, CY + 7, R, 0, TAU); g.fill(); cur(); g.save(); g.translate(CX, CY); g.drawImage(paper, -R, -R, R * 2, R * 2);
    // 2つの線の間（ここにいる間は、鳴っていれば鳴ったまま・静かなら静かなまま）
    const r1 = rad(st.hs), r0 = rad(st.hs - st.gs); g.fillStyle = 'rgba(232,150,60,.28)'; g.beginPath(); g.arc(0, 0, r1, 0, TAU); g.arc(0, 0, r0, 0, TAU, true); g.fill(); g.lineWidth = 2; g.strokeStyle = '#1d7a86'; g.setLineDash([6, 4]); g.beginPath(); g.arc(0, 0, r0, 0, TAU); g.stroke(); g.setLineDash([]); g.strokeStyle = '#c8281e'; g.beginPath(); g.arc(0, 0, r1, 0, TAU); g.stroke();
    // 鳴っている時間：外がわの太い印と、赤い温度の線
    g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = '#d42a1f'; g.lineWidth = small ? 7 : 10; g.stroke(rim); g.lineWidth = small ? 2 : 2.8; g.stroke(red);
    // 温度の目もり：0時の線の上に、いつも正立で
    g.font = `700 12px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const t of [6, 8, 10]){ const y = -rad(t), w = g.measureText(`${t}℃`).width + 4; g.fillStyle = '#eef3df'; g.fillRect(-w / 2, y - 6, w, 12); g.fillStyle = '#1f3f6e'; g.fillText(`${t}℃`, 0, y + .5); }
    // 針：向きは、いまの時刻。白い丸は、その時の温度
    const T = COOL[Math.floor(st.now) % 1440]; g.rotate(ang(st.now)); g.lineCap = 'round'; g.strokeStyle = '#20342a'; g.lineWidth = small ? 3 : 4; g.beginPath(); g.moveTo(-R * .12, 0); g.lineTo(R * .85, 0); g.stroke(); g.fillStyle = '#20342a'; g.beginPath(); g.arc(0, 0, small ? 6 : 9, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(rad(T), 0, small ? 4.5 : 6, 0, TAU); g.fill(); g.stroke(); g.restore();
    // ベル：針の時刻が、鳴っている時間の中ならゆれる
    const sw = Math.sin(st.ph) * st.amp * .42; g.save(); g.translate(BX, BY); g.scale(BS, BS); g.strokeStyle = '#20342a'; g.lineWidth = 5; g.beginPath(); g.moveTo(-26, 0); g.lineTo(26, 0); g.stroke(); g.save(); g.rotate(sw); g.fillStyle = '#20342a'; g.beginPath(); g.arc(-Math.sin(st.ph - 1) * st.amp * 12, 57, 6, 0, TAU); g.fill(); g.fillStyle = '#e8b44a'; g.beginPath(); g.moveTo(-6, 4); g.lineTo(6, 4); g.quadraticCurveTo(20, 12, 21, 36); g.lineTo(28, 50); g.lineTo(-28, 50); g.lineTo(-21, 36); g.quadraticCurveTo(-20, 12, -6, 4); g.fill(); g.fillStyle = 'rgba(255,245,210,.55)'; g.beginPath(); g.moveTo(-9, 12); g.quadraticCurveTo(-15, 22, -15, 40); g.lineTo(-9, 40); g.quadraticCurveTo(-10, 24, -5, 12); g.fill(); g.restore(); if (st.amp > .05){ g.globalAlpha = st.amp; g.strokeStyle = '#ffd98a'; g.lineWidth = 3; for (const s of [0, Math.PI]) for (const d of small ? [36] : [38, 48]){ g.beginPath(); g.arc(0, 34, d, s - .42, s + .42); g.stroke(); } g.globalAlpha = 1; } g.restore(); };
  say(); S.reset = () => { st.hi = st.hs = 8; st.gap = st.gs = 0; st.now = 360; say(); };
  const slide = (to, ms) => { let f = null; return { ms, drag:(k) => { if (f === null) f = st.gap; st.gap = Math.round(lerp(f, to, k) * 10) / 10; say(); } }; }, knob = () => { const a = ib.getBoundingClientRect(), b = S.box.getBoundingClientRect(); return [a.left - b.left + 13 + (a.width - 26) * st.gap / 3, a.top - b.top + a.height / 2]; };
  S.auto = [[3.4, () => S.tap(knob, null, slide(1.6, 3000))], [16.4, () => S.tap(knob, null, slide(0, 900))], [19.9, S.reset]]; S.period = 20;
}); }
IT.chart = { name:'鳴りすぎない知らせの、幅決め', en:'Alarm band on a circular chart', wide:true, h:440, init:chart, tags:['知らせ', '設定', '記録紙', 'つまみ'],
  desc:'冷蔵庫の温度を書いた、丸い記録紙です。「静まる温度までの幅」を広げると、ちぎれていた赤い印がつながり、鳴る回数がその場で減ります。針が赤い印の上を通る間だけ、ベルがゆれます。ただし、幅を広げると、1回が長くなり、鳴っている合計の時間は延びます。だから、回数の近くに合計の時間も出します。もとは、紙が1日で1周する温度の記録計です。見本では、時刻の字が逆さにならないように、紙を止めて針を回しています。同じ記録のまま決まりだけを変えられるので、「この設定なら、きのうは何回鳴ったか」を、実際に鳴らす前に確かめられます。温度・残量・混みぐあいの知らせの設定に合います。',
  recipe:[['鳴る決まり', '鳴らす温度に届いたら鳴る。「鳴らす温度−幅」を下回るまで、1回と数える'], ['見本の回数', '鳴らす温度8.0℃で、幅0なら11回（合計3時間30分）、幅1.6℃なら3回（合計6時間18分）'], ['記録紙', '1周＝24時間。0時が上。温度は1分ごと・1440個。外ほど高く、6・8・10℃の目もりを0時の線の上に書く'], ['針', '20秒で1周。向きが時刻、白い丸がその時の温度'], ['つまみの反応', '線の位置が約0.4秒で追いつき、その間も赤い印を毎コマ数え直す'], ['ベル', '針が赤い印の上にある間だけ、1秒に2.6往復'], ['色', '台 #35503f・紙 #eef3df・赤 #d42a1f・静まる線 #1d7a86']],
  reduce:'針は6時で止まり、ベルもゆれません。赤い印と回数だけが、つまみに合わせて変わります。',
  prompt:'冷蔵庫の温度の知らせを決める画面を作ってください。左に、丸い記録紙（うすい緑 #eef3df）を置きます。1周が24時間で、外へ行くほど温度が高く、1分ごと1440個の温度を紺の線で描きます。0時を上にし、時刻の字は逆さにせず、いつも正立で書きます。0時の線の上に「6℃・8℃・10℃」の目もりを置きます。紙は止めておき、針を20秒で1周させ、針の上の白い丸で、その時刻の温度を指します。題は「冷蔵庫の温度（きのう）」とします。右に「鳴らす温度」（6〜9℃）と「静まる温度までの幅」（0〜3℃）のつまみを置きます。決まりは、温度が「鳴らす温度」に届いたら鳴り、「鳴らす温度−幅」を下回るまで鳴りつづけて1回、です。鳴らす温度は赤い円、静まる温度は青緑の点線の円で紙に重ね、間をうすいだいだい色でぬります。鳴っている時間は、紙の外がわに太い赤い印で描き、温度の線も赤くします。つまみを動かしている間も、1440個を毎回数え直して、赤い印と「11回」のような大きい数字を変えてください。幅を広げると、ちぎれた印がつながって回数が減ります。鳴っている長さの合計も回数の近くに書き、幅を広げると長くなることが分かるようにします。針が赤い印の上にある間だけ、真ちゅうのベルをゆらします。画面を光らせて点滅させないでください。',
  code:`// temps：1分ごとの温度。hi：鳴らす温度　gap：静まる温度までの幅
function alarms(hi, gap){
  const out = [];
  let on = -1;                                  // -1＝静か
  temps.forEach((t, minute) => {
    if (on < 0 && t >= hi) on = minute;         // 届いたら鳴り始める
    else if (on >= 0 && t < hi - gap){          // 幅の分だけ下がるまで、鳴りやまない
      out.push([on, minute]);
      on = -1;
    }
  });
  if (on >= 0) out.push([on, temps.length]);
  return out;                                   // out.length が、鳴る回数
}
slider.oninput = () => { gap = +slider.value; drawMarks(alarms(hi, gap)); };` };
NOTE.chart = { source:[['Hysteresis（Wikipedia。オンとオフの境目をずらして、何度も切り替わるのを防ぐ考え方。英語）', 'https://en.wikipedia.org/wiki/Hysteresis']], checked:CK, verify:'オンの温度とオフの温度をずらすと、切り替えのくり返しを防げることは資料のとおりです。温度の記録は、見本用に作った架空の値です。本当に使う時は、鳴らす温度を下げすぎない・幅を広げすぎない範囲を、扱う品物に合わせて決めてください。' };

/* ================= 8. 船の波・水面の波 → 選んだ時間の平均 =================
   待ち時間のグラフを、仕切りのある水そうにする。選んだ時間の仕切りを上げると水が行き来し、静まった水面の高さが、そのまま平均になる（水の量は変わらない） */
const WAITS = [15, 30, 45, 60, 50, 25, 15, 10, 20, 40, 55, 60, 45, 35, 25, 20];   // 10時から30分ごと（分）
const GATE = `
<canvas aria-hidden="true"></canvas>
<p class="cap">くじら池　待ち時間の見こみ</p><p class="num"></p>
<input type="range" min="0" max="16" step="1" class="a" aria-label="行く時間のはじめ"><input type="range" min="0" max="16" step="1" class="b" aria-label="行く時間の終わり">
<p class="msg"></p><button type="button" class="best">すいている時間をさがす</button>`;
function gate(el){ return app(el, 'gate', '行く時間を選んで、平均の待ち時間を見る画面', '水門を左右に動かします。矢印キーは30分ずつ。', GATE, (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, g = canvas(cv, W, H), A = $(S.box, '.a'), B = $(S.box, '.b'), num = $(S.box, '.num'), msg = $(S.box, '.msg'), best = $(S.box, '.best'); S.size(S.box);
  const n = WAITS.length, m = 12, N = n * m, X0 = small ? 26 : 60, X1 = W - (small ? 22 : 50), T0 = small ? 158 : 124, FL = H - (small ? 172 : 68), PX = (FL - T0) / 66, u = (X1 - X0) / N, dx = small ? 7 : 16, dy = small ? -5 : -10, TH = 32;
  const h = Float64Array.from({ length:N }, (_, i) => WAITS[i / m | 0]), q = new Float64Array(N + 1), lift = new Float64Array(n + 1).fill(-1.4), st = { a:2 * m, b:10 * m, ga:2 * m, gb:10 * m, calm:99 };
  const mean = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += WAITS[i]; return s / (b - a); }, hm = (i) => `${10 + (i >> 1)}:${i % 2 ? '30' : '00'}`, a0 = () => st.a / m, b0 = () => st.b / m;
  [A, B].forEach(x => { x.style.left = X0 - TH / 2 + 'px'; x.style.width = X1 - X0 + TH + 'px'; x.style.top = T0 - 34 + 'px'; x.style.height = FL - T0 + 50 + 'px'; });
  function say(){ const a = a0(), b = b0(), v = Math.round(mean(a, b)); let k = a; for (let i = a; i < b; i++) if (WAITS[i] > WAITS[k]) k = i; num.innerHTML = `<span>${hm(a)} 〜 ${hm(b)}</span>平均 ${v}<small> 分</small>`; msg.textContent = `選んだ中でいちばん待つのは、${hm(k)}ごろの${WAITS[k]}分です。`; A.value = a; B.value = b; A.setAttribute('aria-valuetext', `${hm(a)}から`); B.setAttribute('aria-valuetext', `${hm(b)}まで`); S.byUser && S.say(`${hm(a)}から${hm(b)}まで、平均${v}分`); }
  function to(a, b, ms = 260){ st.a = a * m; st.b = b * m; const x = st.ga, y = st.gb; S.go('gate', ms, (k) => { st.ga = lerp(x, a * m, k); st.gb = lerp(y, b * m, k); }, { ease:ease.inOutQuad }); say(); S.kick(); }
  A.oninput = () => to(Math.min(+A.value, b0() - 2), b0()); B.oninput = () => to(a0(), Math.max(+B.value, a0() + 2)); [A, B].forEach(x => { x.onfocus = x.onblur = () => S.paint(); });
  function find(){ const L = b0() - a0(); let k = 0; for (let i = 0; i + L <= n; i++) if (mean(i, i + L) < mean(k, k + L) - 1e-9) k = i; to(k, k + L, 1100); }   // いまの長さのまま、平均がいちばん小さい所
  best.onclick = find; once(best);
  // 水：となりとの高さの差が流れを作り、流れが高さを変える（1秒を240に刻む）
  S.sim = (dt) => { const s = 4, d = dt / s, a = Math.round(st.ga), b = Math.round(st.gb); let mv = 0;
    for (let r = 0; r < s; r++){ for (let i = a + 1; i < b; i++) q[i] = (q[i] + d * 62 * (h[i - 1] - h[i]) + d * 46 * (q[i - 1] - 2 * q[i] + q[i + 1])) * (1 - 1.1 * d); for (let j = Math.ceil(a / m); j * m < b; j++) if (lift[j] < .5) q[j * m] = 0; q[a] = q[b] = 0; for (let i = a; i < b; i++) h[i] += d * 62 * (q[i] - q[i + 1]); }
    let sum = 0, want = 0; for (let i = a; i < b; i++){ sum += h[i]; want += WAITS[i / m | 0]; } const fix = (want - sum) / (b - a) * Math.min(1, dt * 7); for (let i = a; i < b; i++){ h[i] += fix; mv = Math.max(mv, Math.abs(h[i] - want / (b - a))); }   // 水門が動いた分の水を足し引きして、合計を合わせる
    for (let i = 0; i < N; i++) if (i < a || i >= b){ q[i] = 0; const w = WAITS[i / m | 0]; h[i] += (w - h[i]) * Math.min(1, dt * 9); mv = Math.max(mv, Math.abs(w - h[i]) * .5); }
    for (let j = 0; j <= n; j++){ const o = j * m > a && j * m < b ? 1 : 0; lift[j] += (o - lift[j]) * Math.min(1, dt * 3.6); } st.calm = mv; return mv > .15; };
  const X = (i) => X0 + i * u, Y = (v) => FL - v * PX, C = ['#177a7c', '#8ed6cb', '#a9cfc8', '#d3e6e0'];
  const back = layer(W, H, (c) => { c.fillStyle = '#f7f4ec'; c.beginPath(); c.moveTo(X0 + dx, T0 + dy); c.lineTo(X1 + dx, T0 + dy); c.lineTo(X1 + dx, FL + dy); c.lineTo(X0 + dx, FL + dy); c.fill(); c.fillStyle = '#d6cfbf'; c.beginPath(); c.moveTo(X0, FL); c.lineTo(X0 + dx, FL + dy); c.lineTo(X1 + dx, FL + dy); c.lineTo(X1, FL); c.fill(); c.fillStyle = '#e4deCF'; c.beginPath(); c.moveTo(X0, T0); c.lineTo(X0 + dx, T0 + dy); c.lineTo(X0 + dx, FL + dy); c.lineTo(X0, FL); c.fill();
    c.font = `700 ${small ? 12 : 13}px ${SANS}`; c.textBaseline = 'middle'; c.textAlign = 'right'; for (const v of [20, 40, 60]){ c.fillStyle = 'rgba(23,48,47,.2)'; c.fillRect(X0 + dx, Y(v) + dy, X1 - X0, 1); c.fillStyle = '#4c605e'; c.fillText(v, X0 - (small ? 4 : 8), Y(v)); } c.fillText('分', X0 - (small ? 7 : 8), small ? Y(50) : Y(66) - 4);
    c.textAlign = 'center'; c.fillStyle = '#17302f'; for (let i = 0; i <= n; i += small ? 4 : 2) c.fillText(small ? 10 + i / 2 + '時' : hm(i), X(i * m), FL + 18); });
  const poly = (i0, i1, front, top) => { if (i1 <= i0) return; g.fillStyle = top; g.beginPath(); g.moveTo(X(i0), Y(h[i0])); for (let i = i0; i < i1; i++) g.lineTo(X(i + .5), Y(h[i])); g.lineTo(X(i1), Y(h[i1 - 1])); for (let i = i1 - 1; i >= i0; i--) g.lineTo(X(i + .5) + dx, Y(h[i]) + dy); g.lineTo(X(i0) + dx, Y(h[i0]) + dy); g.fill(); g.fillStyle = front; g.beginPath(); g.moveTo(X(i0), FL); g.lineTo(X(i0), Y(h[i0])); for (let i = i0; i < i1; i++) g.lineTo(X(i + .5), Y(h[i])); g.lineTo(X(i1), Y(h[i1 - 1])); g.lineTo(X(i1), FL); g.fill(); };
  S.draw = () => { const a = Math.round(st.ga), b = Math.round(st.gb); g.clearRect(0, 0, W, H); g.drawImage(back, 0, 0, W, H);
    for (let j = 0; j < n; j++){ const x = Math.max(j * m, 0), y = (j + 1) * m; if (x < a) poly(x, Math.min(y, a), C[2], C[3]); if (y > b) poly(Math.max(x, b), y, C[2], C[3]); }
    poly(a, b, C[0], C[1]); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.5; g.beginPath(); for (let i = a; i < b; i++) g.lineTo(X(i + .5), Y(h[i])); g.stroke();
    // もとの待ち時間（選んだ所は点線で残す）
    g.setLineDash([3, 4]); g.lineWidth = 1.5; for (const [col, clip] of [['rgba(23,48,47,.55)', 0], ['rgba(255,255,255,.6)', 1]]){ g.save(); if (clip){ g.beginPath(); g.moveTo(X(a), FL); for (let i = a; i < b; i++) g.lineTo(X(i + .5), Y(h[i])); g.lineTo(X(b), FL); g.clip(); } g.strokeStyle = col; g.beginPath(); for (let i = a; i < b; i++){ const w = Y(WAITS[i / m | 0]); g.lineTo(X(i), w); g.lineTo(X(i + 1), w); } g.stroke(); g.restore(); } g.setLineDash([]);
    // ガラスの仕切り。選んだ所は上へ抜ける
    for (let j = 1; j < n; j++){ const k = clamp(lift[j]); if (k > .98) continue; const x = X(j * m), y = T0 - k * (FL - T0), al = 1 - k; g.fillStyle = `rgba(255,255,255,${.6 * al})`; g.strokeStyle = `rgba(80,110,106,${.5 * al})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.lineTo(x + dx, y + dy + FL - T0); g.lineTo(x, y + FL - T0); g.closePath(); g.fill(); g.stroke(); }
    g.strokeStyle = '#7b8f8b'; g.lineWidth = 1.5; g.strokeRect(X0, T0, X1 - X0, FL - T0); g.beginPath(); g.moveTo(X0, T0); g.lineTo(X0 + dx, T0 + dy); g.lineTo(X1 + dx, T0 + dy); g.lineTo(X1 + dx, FL + dy); g.lineTo(X1, FL); g.moveTo(X1, T0); g.lineTo(X1 + dx, T0 + dy); g.stroke();
    // 水門
    [[a, A], [b, B]].forEach(([i, inp], k) => { const x = X(i), w = small ? 7 : 10; g.fillStyle = '#a83a12'; g.beginPath(); g.moveTo(x + w / 2, T0 - 14); g.lineTo(x + w / 2 + dx, T0 - 14 + dy); g.lineTo(x + w / 2 + dx, FL + dy); g.lineTo(x + w / 2, FL); g.fill(); g.fillStyle = '#e4602c'; g.fillRect(x - w / 2, T0 - 14, w, FL - T0 + 14); const y = T0 - 18, R = small ? 12 : 14; g.fillStyle = '#e4602c'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 3, y - 5); g.lineTo(x - 7, y); g.lineTo(x - 3, y + 5); g.moveTo(x + 3, y - 5); g.lineTo(x + 7, y); g.lineTo(x + 3, y + 5); g.stroke(); if (document.activeElement === inp && inp.matches(':focus-visible')){ g.strokeStyle = '#17302f'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R + 4, 0, TAU); g.stroke(); } });
    // 浮き：ゆれている間は数字を出さない（途中の高さは、どの時刻の待ち時間でもない）。静まったら、軸まで横線を引いて平均を出す
    const c = (a + b) / 2 | 0, w0 = Math.min(m, (b - a) / 3 | 0), hh = (h[c - 1] + h[c]) / 2, sl = Math.atan2((h[Math.max(a, c - w0)] - h[Math.min(b - 1, c + w0)]) * PX, 2 * w0 * u), x = X(c), y = Y(hh), ok = st.calm < 1.2; if (ok){ const ym = Y(mean(a0(), b0())); g.strokeStyle = '#17302f'; g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(X0, ym); g.lineTo(x, ym); g.stroke(); g.setLineDash([]); g.fillStyle = '#17302f'; g.beginPath(); g.moveTo(X0 + 8, ym); g.lineTo(X0 - 1, ym - 5); g.lineTo(X0 - 1, ym + 5); g.fill(); } g.save(); g.translate(x + dx / 2, y + dy / 2); g.rotate(clamp(sl, -.6, .6)); g.fillStyle = '#17302f'; if (ok) g.fillRect(-1.5, -30, 3, 30); g.fillStyle = '#e4602c'; g.beginPath(); g.ellipse(0, 0, small ? 11 : 14, small ? 7 : 9, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(-(small ? 11 : 14), -1.5, small ? 22 : 28, 3); g.restore();
    if (!ok) return; const tx = `平均 ${Math.round(mean(a0(), b0()))}分`; g.font = `900 ${small ? 14 : 17}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const tw = g.measureText(tx).width + 18, tx0 = clamp(x + dx / 2 + Math.sin(sl) * 30, X0 + tw / 2, X1 - tw / 2), ty = Math.max(T0 + 14, y + dy / 2 - 42); g.fillStyle = '#17302f'; g.beginPath(); g.roundRect(tx0 - tw / 2, ty - 14, tw, 28, 14); g.fill(); g.fillStyle = '#fff'; g.fillText(tx, tx0, ty + .5); };
  say(); S.reset = () => { for (let i = 0; i < N; i++){ h[i] = WAITS[i / m | 0]; q[i] = 0; } lift.fill(-1.4); st.calm = 99; to(2, 10, 1); };
  S.auto = [[4.6, () => S.tap(() => [X(st.gb), T0 - 18], null, { ms:900, drag:(k) => { const b = Math.round(lerp(10, 6, k)); if (b !== b0()) to(a0(), b, 200); } })], [9, () => S.tap(best, find)], [15, S.reset]]; S.period = 15.1;
}); }
IT.gate = { name:'水門で切り取る、待ち時間の平均', en:'Water-gate range picker', wide:true, h:430, init:gate, tags:['範囲を選ぶ', '平均', '時間', '水面'],
  desc:'待ち時間のグラフが、ガラスで仕切られた水そうになっています。2つの水門で行く時間を選ぶと、間の仕切りが上がり、水が左右に行き来して、やがて平らになります。水の量は変わらないので、静まった水面の高さが、ちょうど平均の待ち時間です。静まると、点線が左の目もりまで伸び、札に平均が出ます。ゆれている途中の高さは待ち時間ではないので、数字は出しません。もとのグラフは点線で残るので、「平均より長く待つ時間」も一緒に見えます。もとは水面の波です。時間・日付・価格の範囲を選んで、その中の平均を知りたい画面に合います。',
  recipe:[['水の計算', '30分を12に分け、となりとの高さの差で流れを作る。流れは1秒に約67%弱まり、細かい波は先に消える'], ['静まるまで', '4時間の幅で約4秒。仕切りが半分より上がった所から、水が流れ出す'], ['平均', '選んだ30分ごとの値の平均。水の合計を、いつもこれに合わせる'], ['浮きの札', 'ゆれている間は出さない（途中の高さは、どの時刻の待ち時間でもない）。静まると「平均 ○分」の札と、目もりまでの点線を出す'], ['さがす', '選んだ長さのまま1つずつずらして全部くらべ、平均がいちばん小さい所へ水門が動く'], ['いちばん短い幅', '1時間']],
  reduce:'水のゆれは見せず、平らになった水面へすぐ替わります。',
  prompt:'水の遊び場に行く時間を選び、平均の待ち時間が分かる画面を作ってください。10時から18時まで30分ごとの待ち時間（15,30,45,60,50,25,15,10,20,40,55,60,45,35,25,20分）を、少し斜め上から見たガラスの水そうに、水の柱として並べます。色は、石の白 #ece7dc、水は青緑 #177a7c（上の面は #8ed6cb）、選んでいない所はうすい #a9cfc8、水門はだいだい #e4602c。水門は本物の range の input を2つ重ねて作り、30分ずつ、最短1時間まで動きます。2つの水門の間では、ガラスの仕切りを上へ抜き、水を波のように行き来させてから静めます。計算：30分を12列に分け、列の間の流れ＝前の流れ＋（左の高さ−右の高さ）×係数、高さ＝高さ＋（入る流れ−出る流れ）×係数。流れを少しずつ弱めます。水の合計は、もとの値の合計にいつも合わせてください。すると、静まった高さが平均になります。まん中に浮きをうかべ、水面のかたむきに合わせて傾け、ゆれている間は数字を出さず、静まったら「平均 33分」の札を付けて、水面から左の目もりまで点線を引きます。もとのグラフは、選んだ所に点線で残します。「すいている時間をさがす」を押すと、いまの長さのまま全部の場所をくらべ、平均がいちばん小さい所へ水門が1.1秒で動きます。上に、時間の範囲と平均を大きな字で書きます。',
  code:`// 水門の間の列 a〜b だけを動かす（1コマを4回に分ける）
for (let i = a + 1; i < b; i++)
  flow[i] = (flow[i] + d * 62 * (h[i - 1] - h[i])
    + d * 46 * (flow[i - 1] - 2 * flow[i] + flow[i + 1])) * (1 - 1.1 * d);   // となりとならして、細かい波を消す
flow[a] = flow[b] = 0;                         // 水門は水を通さない
for (let i = a; i < b; i++)
  h[i] += d * 62 * (flow[i] - flow[i + 1]);   // 出た分は、となりに入る
// 水門が動いて水が増減した分を、少しずつ合わせる
const want = average(data, a, b), now = average(h, a, b);
for (let i = a; i < b; i++) h[i] += (want - now) * Math.min(1, dt * 7);
// 静まった高さ ＝ 平均` };
NOTE.gate = { checked:CK, verify:'仕切りを外した水が平らになった時の高さは、幅が同じ柱なら平均と同じになる、という関係を計算に使っています。水の動きは、浅い水の波を簡単にした式で、しぶきや渦は入れていません。弱まり方は見やすさのために決めました。待ち時間と施設は架空です。' };

/* ================= 9. 振り子の列 → くり返しの用事が重なる日を分ける =================
   用事1つが振り子1つ。「4日ごと」なら、4日で1往復する。間かくは28の約数だけなので、28日で全部が元にそろい、その先も同じ並びがつづく。球がいちばん手前に来た日が、その用事の日。
   始める日をずらすと、球の足なみがずれて、同じ日に手前へ来る球が減る。分け方は、始める日の全部の組み合わせから選ぶ */
const JOBS = [['水やり', 2, '#2f86d6'], ['洗濯', 4, '#f0a81e'], ['掃除', 4, '#d8432f'], ['買い物', 7, '#2f9a5c'], ['寝具', 7, '#e86a9e'], ['肥料', 14, '#5a3fb0']], DAYS = 28;
const perDay = (s) => { const c = Array(DAYS).fill(0); JOBS.forEach((j, i) => { for (let d = s[i]; d < DAYS; d += j[1]) c[d]++; }); return c; };
// 21952通りを全部数えて、いちばん多い日が最も少ない始め方を選ぶ（同じなら、その多い日が少ない方・用事の無い日が少ない方）
let bestStart = null;
function spread(){ if (bestStart) return bestStart; let top = Infinity; const s = [], c = Array(DAYS).fill(0); (function rec(i){ if (i === JOBS.length){ const m = Math.max(...c), k = m * 1e4 + c.filter(x => x === m).length * 100 + c.filter(x => !x).length; if (k < top){ top = k; bestStart = [...s]; } return; } const p = JOBS[i][1]; for (let v = 0; v < p; v++){ s[i] = v; for (let d = v; d < DAYS; d += p) c[d]++; rec(i + 1); for (let d = v; d < DAYS; d += p) c[d]--; } })(0); return bestStart; }
const CHORES = `
<canvas aria-hidden="true"></canvas>
<p class="cap">いちばん重なる日</p><p class="num"></p><p class="msg"></p><p class="day"></p>
<input type="range" min="1" max="28" step="1" aria-label="見る日">
<button type="button" class="big mix" aria-pressed="false">ずらして分ける</button><button type="button" class="big run">日を進める</button>`;
function chores(el){ return app(el, 'chores', 'くり返しの用事が重なる日を分ける画面', '「ずらして分ける」で、始める日が変わります。', CHORES, (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, g = canvas(cv, W, H), num = $(S.box, '.num'), msg = $(S.box, '.msg'), day = $(S.box, '.day'), inp = $(S.box, 'input'), mix = $(S.box, '.mix'), run = $(S.box, '.run'); S.size(S.box);
  const N = JOBS.length, zero = Array(N).fill(0), st = { t:0, run:false, s:[...zero], from:[...zero], to:[...zero], k:1, lit:Array(N).fill(1) };
  // 舞台：手前（z＋）ほど下に・大きく映る、斜め上からの見え方
  const PX = small ? 8 : 262, PW = W - PX - (small ? 8 : 26), CX = PX + PW / 2, FY = small ? 250 : 162, LEN = small ? 116 : 134, SW = .62, A = LEN * Math.sin(SW), GAP = PW / (N + .25), BR = small ? 12 : 19, SP = .57, CP = .82, TOP = LEN + BR + 4, per = (z) => 1 + z * .0011, at = (x, y, z) => [CX + x * per(z), FY + z * SP - y * CP * per(z)];
  const X = JOBS.map((_, i) => (i - (N - 1) / 2) * GAP / per(A));
  const CAL = { x:small ? 16 : 32, w:small ? W - 32 : W - 262, y:small ? 408 : 343, c:small ? 9 : 10 }, CW = CAL.w / DAYS, now = () => Math.round(st.t) % DAYS, due = (i, d) => d >= st.to[i] && (d - st.to[i]) % JOBS[i][1] === 0;
  let told = ''; function say(){ const d = now(), key = d + '|' + st.to + st.run; if (key === told) return; told = key; const c = perDay(st.to), m = Math.max(...c), n = c.filter(x => x >= 3).length, names = JOBS.filter((_, i) => due(i, d)).map(j => j[0]), mixed = st.to.some(x => x); num.innerHTML = `${m}<small>件</small>`; msg.textContent = mixed ? small ? `28日で一回り。この先も${m}件まで。\n白い札が、始める日です。` : `どの日も${m}件までになりました。28日で一回りするので、この先も同じです。` : small ? `全部1日目に始めると、3件以上の日が28日のうち${n}日。` : `全部を1日目に始めました。3件以上の日が、${DAYS}日のうち${n}日あります。`; day.innerHTML = `<b>${d + 1}日目</b>${names.length === N ? '6つ全部' : small && names.length > 2 ? `${names[0]}・ほか${names.length - 1}件` : names.length ? names.join('・') : '用事なし'}`; inp.value = d + 1; inp.setAttribute('aria-valuetext', `${d + 1}日目。${names.length ? names.join('、') : '用事なし'}`); mix.setAttribute('aria-pressed', mixed); mix.textContent = mixed ? '同じ日に始める' : 'ずらして分ける'; run.textContent = S.rm ? '次の日へ' : st.run ? '日を止める' : '日を進める'; }
  function shift(to){ st.from = [...st.s]; st.old = [...st.to]; st.to = [...to]; st.k = 0; S.go('mix', 1500, (k) => { st.k = k; st.s = st.from.map((a, i) => lerp(a, st.to[i], k)); }, { ease:ease.inOutCubic }); say(); S.say(`いちばん多い日は${num.textContent}。${msg.textContent}始める日は、${JOBS.map((j, i) => `${j[0]}が${st.to[i] + 1}日目`).join('、')}。`); S.kick(); }
  mix.onclick = (e) => e.detail < 2 && shift(st.to.some(x => x) ? zero : spread()); run.onclick = () => { st.run = !st.run; if (S.rm){ st.run = false; st.t = (now() + 1) % DAYS; } say(); S.kick(); }; once(mix, run);
  inp.oninput = () => { st.run = false; const to = +inp.value - 1, a = st.t % DAYS; S.go('day', 260, (k) => { st.t = lerp(a, to, k); }, { ease:ease.outCubic }); S.kick(); say(); };
  // 28日の次は、そのまま1日目へつながる
  S.sim = (dt) => { if (st.run && !S.rm){ st.t += dt / .52; if (st.t >= DAYS) st.t -= DAYS; } JOBS.forEach((j, i) => { const on = due(i, now()) && Math.abs(st.t - Math.round(st.t)) < .3 && st.k > .98 ? 1 : 0; st.lit[i] += (on - st.lit[i]) * (S.rm ? 1 : 1 - Math.exp(-(on ? 26 : 7) * dt)); }); say(); return st.run && !S.rm; };
  const ball = JOBS.map(j => layer(BR * 3, BR * 3, (q) => { const c = BR * 1.5, G = q.createRadialGradient(c - BR * .38, c - BR * .45, BR * .08, c, c, BR); G.addColorStop(0, '#fff'); G.addColorStop(.16, j[2]); G.addColorStop(.62, j[2]); G.addColorStop(1, '#1d1036'); q.fillStyle = j[2]; q.beginPath(); q.arc(c, c, BR, 0, TAU); q.fill(); q.fillStyle = G; q.globalAlpha = .85; q.fill(); }, DPR() * 1.3));
  const shade = layer(BR * 4, BR * 4, (q) => { const c = BR * 2, G = q.createRadialGradient(c, c, 0, c, c, c); G.addColorStop(0, 'rgba(52,30,96,.5)'); G.addColorStop(.45, 'rgba(52,30,96,.26)'); G.addColorStop(1, 'rgba(52,30,96,0)'); q.fillStyle = G; q.fillRect(0, 0, c * 2, c * 2); });
  const poly = (...p) => { g.beginPath(); p.forEach(q => g.lineTo(...q)); g.closePath(); };
  S.draw = () => { g.fillStyle = '#c9bce6'; g.fillRect(0, 0, W, H); const hx = GAP * N / 2 / per(A), zb = -A - BR, zf = A + BR * 1.35;
    g.fillStyle = '#dcd2f1'; poly(at(-hx, 0, zb), at(hx, 0, zb), at(hx, 0, zf), at(-hx, 0, zf)); g.fill(); g.fillStyle = '#a694cd'; const e0 = at(-hx, 0, zf), e1 = at(hx, 0, zf), th = small ? 51 : 57; g.fillRect(e0[0], e0[1], e1[0] - e0[0], th);
    // 手前の受け皿：やる日だけ、用事の色でぬる
    JOBS.forEach((j, i) => { const [x, y] = at(X[i], 0, A), r = BR * 1.25; g.fillStyle = '#b8a8dc'; g.beginPath(); g.ellipse(x, y, r, r * SP, 0, 0, TAU); g.fill(); g.fillStyle = '#231642'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${small ? 12 : 15}px ${SANS}`; g.fillText(j[0], x, e0[1] + (small ? 11 : 13)); g.font = `700 12px ${SANS}`; g.fillText(small ? `${j[1]}日毎` : `${j[1]}日ごと`, x, e0[1] + (small ? 25 : 30));
      // 始める日（白い札）。ずらすと、その場で新しい日に変わる
      const w = small ? 33 : 74, y1 = e0[1] + (small ? 40 : 46); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - w / 2, y1 - (small ? 8 : 9), w, small ? 16 : 18, 4); g.fill(); g.fillStyle = '#231642'; g.font = `900 ${small ? 12 : 13}px ${SANS}`; g.fillText(`${st.to[i] + 1}日目${small ? '' : 'から'}`, x, y1 + .5); });
    // 柱と横木
    g.lineCap = 'round'; g.strokeStyle = '#4a3480'; g.lineWidth = small ? 4 : 6; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(...at(s * hx * .985, 0, 0)); g.lineTo(...at(s * hx * .985, TOP, 0)); g.stroke(); } g.beginPath(); g.moveTo(...at(-hx * .985, TOP, 0)); g.lineTo(...at(hx * .985, TOP, 0)); g.stroke();
    // 用事の日の球だけ、大きく・こく・白いふちにする。ほかの球は、小さく・うすくする（手前の近くに来ただけの日と見分けるため）
    const B = JOBS.map((j, i) => { const a = SW * Math.cos(TAU * (st.t - st.s[i]) / j[1]); return [X[i], TOP - LEN * Math.cos(a), LEN * Math.sin(a), i]; }); for (const [x, , z, i] of B){ const [sx, sy] = at(x, 0, z), k = per(z); g.save(); g.translate(sx, sy); const v = lerp(.6, 1.1, st.lit[i]); g.scale(k * v, k * v * SP); g.drawImage(shade, -BR * 2, -BR * 2, BR * 4, BR * 4); g.restore(); }
    JOBS.forEach((j, i) => { if (st.lit[i] < .01) return; const [x, y] = at(X[i], 0, A), r = BR * 1.4; g.globalAlpha = st.lit[i]; g.fillStyle = j[2]; g.beginPath(); g.ellipse(x, y, r, r * SP, 0, 0, TAU); g.fill(); g.globalAlpha = 1; });
    for (const [x, y, z, i] of B){ const [sx, sy] = at(x, y, z), on = st.lit[i], k = per(z) * lerp(.58, 1.12, on), d = BR * 3 * k; g.strokeStyle = 'rgba(42,24,84,.75)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(...at(x, TOP, 0)); g.lineTo(sx, sy - BR * k * .9); g.stroke(); if (st.lit[i] > .02){ g.globalAlpha = st.lit[i]; g.fillStyle = '#fff'; g.beginPath(); g.arc(sx, sy, BR * k + 3.5, 0, TAU); g.fill(); g.globalAlpha = 1; } g.drawImage(ball[i], sx - d / 2, sy - d / 2, d, d); if (on < .98){ g.globalAlpha = .5 * (1 - on); g.fillStyle = '#c9bce6'; g.beginPath(); g.arc(sx, sy, BR * k + .5, 0, TAU); g.fill(); g.globalAlpha = 1; } }
    // 28日の表：用事の日に、色の札を積む。ずらすと、札が新しい日へ動く
    const cy = CAL.y, d0 = now(); g.fillStyle = 'rgba(255,255,255,.34)'; for (let d = 0; d < DAYS; d++) if (d % 2) g.fillRect(CAL.x + d * CW, cy - CAL.c * 6 - 3, CW, CAL.c * 6 + 3); g.fillStyle = '#fff'; g.fillRect(CAL.x + d0 * CW, cy - CAL.c * 6 - 3, CW, CAL.c * 6 + 3); g.strokeStyle = '#4a3480'; g.lineWidth = 2; g.beginPath(); g.moveTo(CAL.x, cy); g.lineTo(CAL.x + CAL.w, cy); g.stroke();
    g.fillStyle = '#231642'; g.font = `700 12px ${SANS}`; g.textBaseline = 'middle'; for (const d of [0, 7, 14, 21, 27]){ g.textAlign = 'center'; g.fillText(d + 1, CAL.x + (d + .5) * CW, cy + 9); }
    const row = (s, i, d) => { let n = 0; for (let q = 0; q < i; q++) if (d >= s[q] && (d - s[q]) % JOBS[q][1] === 0) n++; return n; }, old = st.old || st.to; JOBS.forEach((j, i) => { g.fillStyle = j[2]; for (let k = 0; k * j[1] < DAYS; k++){ const a = old[i] + k * j[1], b = st.to[i] + k * j[1], d = lerp(a, b, st.k); const r = lerp(row(old, i, a), row(st.to, i, b), st.k); g.fillRect(CAL.x + d * CW + 1, cy - (r + 1) * CAL.c, CW - 2, CAL.c - 1.5); } }); };
  inp.style.left = CAL.x + CW / 2 - 13 + 'px'; inp.style.width = CAL.w - CW + 26 + 'px'; inp.style.top = CAL.y + (small ? 5 : 8) + 'px';
  say(); S.reset = () => { S.stop('mix'); S.stop('day'); Object.assign(st, { t:0, lit:Array(N).fill(1), run:false, s:[...zero], from:[...zero], to:[...zero], old:null, k:1 }); say(); };
  S.auto = [[1.6, () => { st.run = true; }], [7.84, () => { st.run = false; st.t = Math.round(st.t); S.tap(mix, () => shift(spread())); }], [11, () => { st.t = Math.round(st.t); st.run = true; }], [22.4, S.reset]]; S.period = 22.5; S.taken = () => { if (st.run) st.run = false; S.go('day', 200, ((a) => (k) => { st.t = lerp(a, Math.round(a), k); if (k === 1) st.t %= DAYS; })(st.t)); say(); };
}); }
IT.chores = { name:'用事が重なる日を、振り子で分ける', en:'Pendulum chore spreader', wide:true, h:440, init:chores, tags:['くり返し', '予定', '振り子', '分ける'],
  desc:'「4日ごと」の用事は、4日で1往復する振り子です。球が手前の受け皿まで来た日が用事の日で、その球だけが大きく、白いふちになります。皿もその色になり、下の表にも札が積まれています。全部を同じ日に始めると、1日目に6つの球がそろって手前に来ます。「ずらして分ける」を押すと、球の足なみがずれ、札が空いた日へ動いて、いちばん多い日でも2件になります。それぞれを何日目に始めるかは、名前の下の白い札に出ます。間かくを2・4・7・14日のような28の約数にそろえてあるので、球は28日で全部元の足なみにもどり、「2件まで」はその先もずっとつづきます。もとは、1往復の時間がちがう振り子の列です。家事・当番・点検・自動の処理のように、くり返す間かくがちがう物の重なりを減らしたい場面に合います。',
  recipe:[['球の位置', '振れる角度＝0.62×cos(2π×(日−始める日)÷間かく)。1で手前、−1で奥'], ['用事の日の球', '大きさ1.12倍・こい色・白いふち。ほかの日は0.58倍でうすい色。大きさでも分かるので、色だけに頼らない'], ['日の速さ', '1日を0.52秒で進める。つまみで選ぶ時は0.26秒でその日へ'], ['分け方', '始める日の21952通りを全部数え、いちばん多い日が最も少ない物を選ぶ'], ['見本の結果', '6件→2件。3件以上の日は、28日のうち8日→0日'], ['始める日', '水やり1・洗濯2・掃除4・買い物1・寝具2・肥料3日目。名前の下の白い札に出す'], ['一回り', '間かくは28の約数だけ（1・2・4・7・14・28）。28日で同じ並びにもどるので、数えるのは28日ぶんでよい'], ['札の動き', '1.5秒で新しい日・新しい段へ、まっすぐ動く'], ['色', '部屋 #c9bce6・床 #dcd2f1・文字 #231642。用事は6色']],
  reduce:'球はゆれず、選んだ日の位置に止まって見えます。札も、分けた後の形にすぐ替わります。',
  prompt:'くり返しの用事が重なる日を減らす画面を作ってください。うす紫の部屋（#c9bce6）に、横木からつるした6つの振り子を、斜め上から見た形で並べます。用事は、水やり2日・洗濯4日・掃除4日・買い物7日・寝具7日・肥料14日ごと。間かくは28の約数だけにします（28日で全部が元にそろい、その先も同じ並びになります）。球の角度は 0.62×cos(2π×(日−始める日)÷間かく) で、手前と奥にふります。球がいちばん手前に来た日が、その用事の日です。手前の床に丸い受け皿を置き、その日だけ用事の色にします。用事の日の球は1.12倍の大きさで白いふちを付け、ほかの日の球は0.58倍で色をうすくして、大きさでも見分けられるようにします。床に落ちる影も、球といっしょに動かしてください。下に28日の表を置き、用事の日に色の札を積みます。表の真下に、日を選ぶつまみを、表の列と同じ位置にそろえて置きます。「ずらして分ける」を押すと、始める日の組み合わせ（2×4×4×7×7×14＝21952通り）を全部数え、いちばん多い日の件数が最も少ない物を選び、1.5秒で球の足なみと札を動かします。上に「6件」→「2件」と大きく書き、「どの日も2件までになりました。28日で一回りするので、この先も同じです」と添えます。それぞれの名前の下に、「2日目から」のように始める日を白い札で出します。28日目の次は、止まらずに1日目へつなげます。日は1日0.52秒で進め、止めることもできるようにします。',
  code:`// jobs：[名前, 何日ごと]。start：始める日（0＝1日目）
const angle = (i, day) => .62 * Math.cos(2 * Math.PI * (day - start[i]) / jobs[i][1]);
const count = Array(28).fill(0);
let best = null, bestMax = Infinity;
(function tryStart(i, s){                       // 始める日を全部ためす
  if (i === jobs.length){
    const max = Math.max(...count);
    if (max < bestMax){ bestMax = max; best = [...s]; }
    return;
  }
  const every = jobs[i][1];
  for (let v = 0; v < every; v++){
    for (let d = v; d < 28; d += every) count[d]++;
    tryStart(i + 1, [...s, v]);
    for (let d = v; d < 28; d += every) count[d]--;
  }
})(0, []);` };
NOTE.chores = { source:[], checked:CK, verify:'振り子の列は、1往復の時間がちがう物を並べる、よく知られた実演をもとにしています。本物の振り子は、ひもが長いほどゆっくりですが、見本では見やすいように長さをそろえ、日数に合わせて動かしています。6件と2件は、見本の6つの用事を28日ぶん数えた値で、2800日ぶん数えても同じでした。3日や5日のように28を割り切れない間かくを混ぜると、28日で一回りしないので、重なる日が増えることがあります。' };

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
