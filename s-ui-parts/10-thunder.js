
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
