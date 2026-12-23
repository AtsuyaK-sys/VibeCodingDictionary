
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
  const R = small ? Math.min(W / 2 - 12, 128) : 182, CX = small ? W / 2 : 206, CY = small ? 92 + R : H / 2, rad = (t) => R * lerp(.23, .77, inv(2, 11, t)), ang = (m) => m / 1440 * TAU - Math.PI / 2, BX = small ? W - 40 : 462, BY = small ? 22 : 44, BS = small ? .72 : 1;
  const st = { hi:8, gap:0, hs:8, gs:0, now:6 * 60, amp:0, ph:0 };
  function say(){ const A = alarms(st.hi, st.gap), len = A.reduce((s, a) => s + a[1] - a[0], 0), lo = (st.hi - st.gap).toFixed(1), long = `${len >= 60 ? Math.floor(len / 60) + '時間' : ''}${len % 60}分`; num.innerHTML = `${A.length}<small>回鳴る</small>`; all.innerHTML = `鳴っている合計<b>${long}</b>`; oa.textContent = `${st.hi.toFixed(1)}℃`; ob.textContent = `${st.gap.toFixed(1)}℃`; ia.value = Math.round(st.hi * 10); ib.value = Math.round(st.gap * 10); ia.setAttribute('aria-valuetext', `${st.hi.toFixed(1)}度`); ib.setAttribute('aria-valuetext', `幅${st.gap.toFixed(1)}度。${A.length}回鳴る`);
    msg.textContent = !A.length ? `きのうは、${st.hi.toFixed(1)}℃まで上がりませんでした。` : st.gap < .05 ? `${st.hi.toFixed(1)}℃の線をまたぐたびに、鳴り直します。${small ? `鳴っている合計は${long}。` : ''}` : `${lo}℃を下回るまで、鳴りつづけて1回です。${small ? `鳴っている合計は${long}。` : '幅を広げるほど、鳴っている合計は延びます。'}`; }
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
  desc:'花屋の冷蔵庫の温度を書いた、丸い記録紙です。「静まる温度までの幅」を広げると、ちぎれていた赤い印がつながり、鳴る回数がその場で減ります。針が赤い印の上を通る間だけ、ベルがゆれます。ただし、幅を広げると、1回が長くなり、鳴っている合計の時間は延びます。だから、回数の近くに合計の時間も出します。もとは、紙が1日で1周する温度の記録計です。見本では、時刻の字が逆さにならないように、紙を止めて針を回しています。同じ記録のまま決まりだけを変えられるので、「この設定なら、きのうは何回鳴ったか」を、実際に鳴らす前に確かめられます。温度・残量・混みぐあいの知らせの設定に合います。',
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
NOTE.chart = { source:[['Hysteresis（Wikipedia。オンとオフの境目をずらして、何度も切り替わるのを防ぐ考え方。英語）', 'https://en.wikipedia.org/wiki/Hysteresis']], checked:CK, verify:'オンの温度とオフの温度をずらすと、切り替えのくり返しを防げることは資料のとおりです。花屋と温度の記録は、見本用に作った架空の値です。本当に使う時は、鳴らす温度を下げすぎない・幅を広げすぎない範囲を、扱う品物に合わせて決めてください。' };
