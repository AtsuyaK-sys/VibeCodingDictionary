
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
