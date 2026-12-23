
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
