
/* ================= 5. 砂丘のなだれ → 積みすぎた予定が次の日へくずれる =================
   30分 = 1粒。1日は5列、1日の上限は8時間（16粒）。こえた分は、先に「どの日も8時間以内」になる行き先を計算してから、1粒ずつ右へころがす。
   計算は、画面の幅と関係のない決まった大きさの世界（1列 = 32）の中で、1/120 秒ずつ進める。幅で変わるのは写し方だけなので、どの画面でも同じ粒が同じ所へ行く */
const CAP = 16, DC = 5;
// h：いまの列ごとの粒の数。戻り値 to：行き先の列ごとの粒の数、flow[c]：列 c から c+1 へ動かす粒の数（負なら左へ。左へ動くのは、同じ日の中だけ）
function settle(h){
  const ND = h.length / DC, off = (c) => c % 2 ? .5 : 0, n = Array.from({ length:ND }, (_, d) => h.slice(d * DC, d * DC + DC).reduce((a, b) => a + b, 0)), hit = Array(ND).fill(false); hit[0] = true;
  for (let d = 0; d < ND - 1; d++){ const over = n[d] - CAP; if (over > 0){ n[d] = CAP; n[d + 1] += over; hit[d] = hit[d + 1] = true; } }   // こえた分は、次の日へ。次の日もこえたら、その次の日へ
  const x = h.map((v, c) => { const d = Math.floor(c / DC); return hit[d] ? n[d] / DC : v; });
  for (let k = 0; k < 300; k++){ const y = x.map((v, c) => v + off(c)); for (let d = 0; d < ND; d++) if (hit[d]){ const a = d * DC; for (let c = a; c < a + DC; c++) x[c] += .45 * (((y[c - 1] ?? y[c]) + (y[c + 1] ?? y[c])) / 2 - y[c]); for (let q = 0; q < 6; q++){ let m = 0; for (let c = a; c < a + DC; c++) m += x[c]; m = (n[d] - m) / DC; for (let c = a; c < a + DC; c++) x[c] = Math.max(0, x[c] + m); } } }   // 日ごとの合計を守ったまま、坂をなだらかにする
  const to = x.map(v => Math.floor(v + 1e-6)); for (let d = 0; d < ND; d++){ const a = d * DC, id = [0, 1, 2, 3, 4].map(i => a + i).sort((p, q) => (x[q] - to[q]) - (x[p] - to[p]) || p - q); let m = n[d] - id.reduce((s, c) => s + to[c], 0); for (let i = 0; m > 0; i = (i + 1) % DC){ to[id[i]]++; m--; } }
  let s = 0; const flow = h.map((v, c) => (s += v - to[c])); return { n, to, flow }; }
const DAYS = [['月', 12], ['火', 13], ['水', 14], ['木', 15], ['金', 16], ['土', 17]], JOB = [['原稿', '#c4532d'], ['打ち合わせ', '#2f6f73'], ['電話', '#5b4a72'], ['手入れ', '#d39a2c']];
const DUNE = `
<div class="top"><p class="ttl">今週の仕事</p><p class="msg"></p></div>
<div class="yard"><canvas aria-hidden="true"></canvas><ol class="days">${DAYS.map(([d, n]) => `<li><b>${d}</b><span>${n}日</span><em>1時間</em></li>`).join('')}</ol></div>
<div class="ctl"><div class="job" role="radiogroup" aria-label="入れる仕事">${JOB.map(j => `<button type="button" role="radio"><i style="background:${j[1]}"></i>${j[0]}</button>`).join('')}</div><button type="button" class="add">きょうに2時間入れる</button><button type="button" class="undo">元に戻す</button></div>`;
function dune(el){ return app(el, 'dune', '今週の仕事の量を見る画面', '「きょうに2時間入れる」で粒が落ちます。白い輪は、日をまたいだ粒です。', DUNE, (S) => {
  const yard = $(S.box, '.yard'), cv = $(yard, 'canvas'), W = yard.clientWidth, H = yard.clientHeight, g = canvas(cv, W, H), msg = $(S.box, '.msg'), li = $$(S.box, '.days li'), undo = $(S.box, '.undo'), addB = $(S.box, '.add'); S.size(yard);
  const PD = DC, NC = PD * 6, MIN = 30, D = 32, d0 = D * 2 / Math.sqrt(3), r = d0 / 2, STEEP = 1.6, POUR = 1, RT = .17, STEP = 1 / 120;   // 粒は、となりの列と半分ずらして、すき間なく積む
  // 写し方：広い画面は1段（6日）、せまい画面は2段（月火水／木金土）。同じ世界を、段ごとの窓からのぞく
  const rows = W < 500 ? 2 : 1, WW = NC * D / rows, EDGE = r - D / 2 + 1, sc = W / (WW + EDGE * 2), strip = Array.from({ length:rows }, (_, i) => { const a = li[i * 6 / rows], b = i ? li[(i - 1) * 6 / rows] : null; return { x:i * WW - EDGE, y0:b ? b.offsetTop + b.offsetHeight : 0, base:a.offsetTop }; });
  const HINT = '8時間をこえた分は、次の日へくずれます。';
  const cols = Array.from({ length:NC }, () => []), fly = [], hist = []; let job = 0, was = null, on = false, flow = null, pace = .05, gap = 0, acc = 0;
  const rp = r * sc, pad = Math.ceil(rp + 2), sp = JOB.map(([, c], k) => layer(pad * 2, pad * 2, (q) => { const r = rp; q.translate(pad, pad); q.fillStyle = c; q.beginPath(); q.arc(0, 0, r * 1.02, 0, TAU); q.fill(); q.save(); q.clip(); q.fillStyle = 'rgba(30,15,0,.16)'; q.fillRect(-r, -r, r * 2, r * 2); q.fillStyle = c; q.beginPath(); q.arc(-r * .16, -r * .2, r * .92, 0, TAU); q.fill(); const R = rng(k + 3); for (let i = 0; i < 16; i++){ q.fillStyle = R() < .5 ? 'rgba(255,245,220,.42)' : 'rgba(40,20,0,.2)'; q.beginPath(); q.arc((R() - .5) * r * 2, (R() - .5) * r * 2, .6 + R() * .7, 0, TAU); q.fill(); } q.restore(); }));
  const at = (c, k) => [D * (c + .5), -r - k * d0 - (c % 2 ? r : 0)], top = (c) => cols[c].length + (c % 2 ? .5 : 0) + fly.reduce((n, f) => n + (f.c === c && f.m === 'roll' ? 1 : 0), 0), day = (c) => Math.floor(c / PD);
  const put = (c, j) => { const [x, y] = at(c, cols[c].length); cols[c].push({ j, x, y, o:day(c), a:(c * 7 + cols[c].length * 3) % 6 }); };
  const mins = (d) => { let n = 0; for (let i = 0; i < PD; i++) n += cols[d * PD + i].length; return n * MIN; };
  const say = (m) => { const h = Math.floor(m / 60), q = m % 60; return ((h ? `${h}時間` : '') + (q ? (q === 30 && h ? '半' : `${q}分`) : '')) || 'なし'; };
  const snap = () => cols.map(c => c.map(p => p.j)), total = () => cols.reduce((n, c) => n + c.length, 0) + fly.length;
  function words(){ li.forEach((e, d) => { const m = mins(d), z = was && !on ? m - was[d] : 0; e.dataset.up = d && z > 0 ? 1 : ''; $(e, 'em').textContent = say(m); }); undo.setAttribute('aria-disabled', !hist.length); }
  const note = (t, s = '') => { msg.dataset.s = s; msg.textContent = t; };
  function seed(){
    const R = rng(8), F = [3, 3, 2, 2, 2, 2, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0];
    cols.forEach(c => { c.length = 0; }); fly.length = 0; hist.length = 0; on = false;
    was = null; F.forEach((n, c) => { for (let k = 0; k < n; k++) put(c, [0, 1, 2, 3, 0, 1][Math.floor(clamp(.5 + noise(c * .3 + 5, k * .6) * .9 + R() * .22, 0, .99) * 6)]); }); words(); }
  function add(){
    flush(); if (total() + 4 > CAP * 6){ note('今週は、どの日も8時間です。もう入りません。', 'mv'); S.say(msg.textContent); return; }
    hist.push(snap()); if (hist.length > 20) hist.shift(); was = DAYS.map((_, d) => mins(d)); cols.forEach((c, i) => c.forEach(p => { p.o = day(i); })); flow = null; on = true; gap = acc = 0; words();
    const n = 120 / MIN; for (let i = 0; i < n; i++) fly.push({ j:job, o:0, c:POUR, t:-i * .16, x:D * (POUR + .5) + (i % 3 - 1) * 3, y:-270, v:260, m:'fall', a:i });
    note(`きょうに「${JOB[job][0]}」を2時間入れています。`); S.kick(); if (S.rm) S.paint(); }
  function fin(){
    on = false; words(); const A = []; for (let d = 1; d < 6; d++){ const z = mins(d) - was[d]; if (z > 0) A.push(`${DAYS[d][0]}が${say(z)}`); }
    note(A.length ? `入りきらず、${A.join('、')}ふえました。` : 'きょうの中に入りました。', A.length ? 'mv' : ''); S.say(msg.textContent + `きょうは${say(mins(0))}です。`); }
  // 8時間までは、きょうの中で、急な坂（約60度）になるまでこらえる。こえたら、settle() で決めた行き先へ、段の差が大きい所から1粒ずつ動かす
  function topple(){
    let a = -1, b = -1, best = flow ? -1e9 : STEEP + .001; const T = cols.map((_, c) => top(c));
    for (let c = 0; c < NC - 1; c++) for (const [p, q, ok] of [[c, c + 1, flow ? flow[c] > 0 : c < PD - 1], [c + 1, c, flow ? flow[c] < 0 : c < PD - 1]]) if (ok && cols[p].length && T[p] - T[q] > best){ best = T[p] - T[q]; a = p; b = q; }
    if (a < 0) return false; if (flow) flow[Math.min(a, b)] -= Math.sign(b - a);
    const p = cols[a].pop(); fly.push({ j:p.j, o:p.o, c:b, t:0, x0:p.x, y0:p.y, x:p.x, y:p.y, a:p.a, m:'roll', v:0, d:b - a }); return true; }
  function tick(dt){
    for (let i = fly.length - 1; i >= 0; i--){ const f = fly[i]; f.t += dt; if (f.t < 0) continue; const [x1, y1] = at(f.c, cols[f.c].length);
      if (f.m === 'fall'){ f.v += 1700 * dt; f.y += f.v * dt; }
      else { const k = Math.min(1, f.t / RT); f.x = lerp(f.x0, x1, k); f.a += f.d * dt * D / r / RT * .8; if (k < 1){ f.y = lerp(f.y0, clamp(y1, f.y0 - d0, f.y0 + d0), k * k) - Math.sin(k * Math.PI) * r * .3; continue; } f.v += 2200 * dt; f.y += f.v * dt; }
      if (f.y >= y1){ cols[f.c].push({ j:f.j, o:f.o, x:x1, y:y1, a:f.a || 0 }); fly.splice(i, 1); } }
    gap -= dt; for (let n = 0; gap <= 0 && n < 4; n++){ if (!topple()) break; gap += flow ? pace : .075; } if (gap < 0) gap = 0;
    if (!fly.length && !topple()){ if (!flow && mins(0) > CAP * MIN){ flow = settle(cols.map(c => c.length)).flow; pace = Math.min(.05, 2.4 / flow.reduce((n, v) => n + Math.abs(v), 0)); gap = .22; } else fin(); } }
  S.sim = (dt) => { if (!on) return false; acc += dt; while (on && acc > STEP - 1e-6){ acc -= STEP; tick(STEP); } return on; };
  function flush(){ for (let i = 0; i < 12000 && on; i++) tick(STEP); }
  addB.onclick = add;
  undo.onclick = () => { if (!hist.length) return; const h = hist.pop(); fly.length = 0; on = false; was = null; cols.forEach((c, i) => { c.length = 0; h[i].forEach(j => put(i, j)); }); words(); note('ひとつ前に戻しました。'); S.say(msg.textContent); if (S.rm) S.paint(); };
  const rb = $$(S.box, '[role=radio]'), mark = rove(rb, 'aria-checked', (i) => { job = i; mark(i); });
  const back = layer(W, H, (q) => { for (let d = 0; d < 6; d++){ q.fillStyle = d === 0 ? '#fbe6b4' : d % 2 ? '#d7e8ec' : '#e4f0f2'; const k = Math.floor(d * rows / 6), w = W * rows / 6; q.fillRect(d * w - k * W, strip[k].y0, w + 1, strip[k].base - strip[k].y0); } });
  let sig = null; S.draw = () => { const s0 = on ? null : cols.map(c => c.map(p => p.j + (p.o === undefined ? '' : 'abcdef'[p.o])).join('')).join(); if (s0 !== null && s0 === sig) return; sig = s0; g.drawImage(back, 0, 0, W, H); const w = pad * 2;
    for (const s of strip){ g.save(); g.beginPath(); g.rect(0, s.y0, W, s.base - s.y0); g.clip();
      const one = (p, c) => { if (rows > 1 && (c >= 0 ? c : p.x / D | 0) * rows / NC >= 1 !== (s !== strip[0])) return; const x = (p.x - s.x) * sc, y = s.base + p.y * sc; if (x < -pad || x > W + pad) return; g.save(); g.translate(x, y); g.rotate(p.a); g.drawImage(sp[p.j], -pad, -pad, w, w); g.restore();
        if (!on && c >= 0 && p.o !== day(c)){ g.lineWidth = 2.6; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, rp - 3.2, 0, TAU); g.stroke(); } };   // 日をまたいで動いた粒に、白い輪
      cols.forEach((c, i) => c.forEach(p => one(p, i))); for (const f of fly) if (f.t >= 0) one(f, -1); g.restore(); } };
  mark(0); seed(); note(HINT);
  S.reset = () => { seed(); note(HINT); job = 0; mark(0); };
  S.auto = [[.01, S.reset], [.8, () => S.tap(addB, add)], [5, () => S.tap(rb[2], () => rb[2].onclick())], [6, () => S.tap(addB, add)], [10.6, () => S.tap(rb[3], () => rb[3].onclick())], [11.6, () => S.tap(addB, add)]]; S.period = 18;
}); }
IT.dune = { name:'積みすぎがくずれる1週間', en:'Avalanche workload planner', wide:true, h:430, init:dune, tags:['予定', '量の見える化', '超過の知らせ', '砂丘'],
  desc:'仕事30分を1粒にして、きょうの所へ落とします。8時間までは山の中に収まりますが、こえると坂がこらえきれずにくずれ、粒が火曜へころがって落ち着きます。火曜もいっぱいなら、押された分がその先の日へ順に送られ、どの日も8時間以内で落ち着きます。日をまたいで動いた粒には白い輪が付き、どの日が何時間ふえたかを文で伝えます。もとは砂丘のなだれで、砂は急な坂になるまでためてから、まとめて崩れ、少しゆるい坂で止まります。「入れすぎると、どこへしわ寄せが行くか」が目で分かるので、予定・予算・置き場所のような、上限のある物の割り当てに合います。',
  recipe:[['1粒', '30分。1日は5列で、となりの列と半分ずらして積む。せまい画面は、月火水と木金土の2段に分けて、粒を大きく見せる'], ['くずれる前', '高さの差 1.5粒まで（約60度）こらえる'], ['くずれ始め', 'きょうが8時間（16粒）をこえた時。0.22秒ためてから流れる'], ['行き先', '先に計算で決める。8時間をこえた分を、月曜から順に次の日へ送る。日ごとの合計を守ったまま、坂をなだらかにする'], ['くずれる速さ', '段の差が大きい所から、0.05秒おきに1粒ずつ。動く数が多い時は、全体が2.4秒で終わる速さ'], ['いっぱい', '月〜土の全部が8時間（合計48時間）になった時だけ、入れられない'], ['1粒の動き', '0.17秒で次の列へ、ころがってから落ちる。前の日へは戻らない'], ['結果', 'ふえた日は赤茶 #9a3412 の札。日をまたいだ粒に白い輪'], ['計算', '幅と関係のない決まった大きさの世界で、1/120秒ずつ進める。どの画面でも、同じ粒が同じ日へ行く']],
  reduce:'落ちる・くずれる途中は見せず、くずれた後の山と、ふえた日の札をすぐ出します。',
  prompt:'1週間の仕事の量を見る画面を作ってください。上に明朝の見出し「今週の仕事」と結果の1文、中央に月〜土の6つの縦の帯（きょうの月曜は淡い砂色 #fbe6b4、ほかは空色 #d7e8ec と #e4f0f2 を交互）、その下に曜日・日付・合計の時間、いちばん下に仕事の種類（原稿 #c4532d、打ち合わせ #2f6f73、電話 #5b4a72、手入れ #d39a2c。ラジオボタン）と「きょうに2時間入れる」「元に戻す」のボタンを置きます。仕事は30分を1つの丸い粒で表し、1日を5列に分け、となりの列と半粒ずつ高さをずらして、すき間なく積みます。ボタンを押すと、4粒が0.16秒おきに上から重力で落ちます。ふだんは、となりの列との高さの差が1.5粒までなら止まっています。きょうが8時間（16粒）をこえたら0.22秒ためて、くずします。くずす前に、行き先を計算で決めます。月曜から順に見て、16粒をこえた分を次の日へ足し、次の日もこえたら、その次の日へ送る（どの日も8時間以内になる）。日ごとの合計が決まったら、合計を守ったまま、となりの列との段の差が小さくなるように、5列へ分けます。それから、いまの山と行き先の差の分だけ、段の差が大きい所のいちばん上の粒を、となりの列へ1粒ずつ（0.05秒おき、1列を0.17秒で）ころがします。前の日へは戻しません。落ち着いたら、「入りきらず、火が2時間ふえました。」のように、前と比べてふえた日と時間を文で出し、ふえた日の合計を赤茶 #9a3412 の札にします。月〜土の全部が8時間になった時だけ、「今週は、どの日も8時間です。もう入りません。」と出して、入れません。日をまたいで動いた粒には、白い輪を付けます。大事な決まり：粒の計算は、画面の幅と関係のない決まった大きさ（1列＝32）の世界で、1/120秒ずつ進めます。幅で変えるのは、写す時の倍率だけです。せまい画面では、月火水と木金土の2段に分けて写し、粒を大きく見せます。どの画面でも、同じ操作なら同じ日へ同じ時間だけ動くようにしてください。文は aria-live でも読み上げます。「元に戻す」は1回ごとに前の並びへ戻します。動きを減らす設定では、途中を見せずに結果の山だけを出してください。',
  code:`const CAP = 16;                            // 1日8時間 = 30分の粒が16
// 先に、どの日も8時間以内になる行き先を決める
function plan(perDay){                       // 例：[20, 8, 5, 3, 2, 2]
  const n = [...perDay];
  for (let d = 0; d < n.length - 1; d++){
    const over = n[d] - CAP;
    if (over > 0){ n[d] -= over; n[d + 1] += over; }   // こえた分は次の日へ
  }
  return n;                                  // [16, 12, 5, 3, 2, 2]
}
const isFull = (n) => n.every(v => v >= CAP);          // 全部の日が8時間の時だけ「いっぱい」

// それから、列ごとの「いま」と「行き先」の差の分だけ、粒を右へ動かす
function flows(now, target){
  let sum = 0;
  return now.map((v, c) => sum += v - target[c]);      // 列 c から c+1 へ動かす数
}
const timer = setInterval(() => { if (!rollOne()) clearInterval(timer); }, 50);` };
NOTE.dune = { source:[['砂丘のなだれの角度（約34度で崩れ、約32度で落ち着く。Pelletier ほか 2015）', 'https://openaccess.city.ac.uk/id/eprint/12538/9/Pelletier_et_al-2015-Journal_of_Geophysical_Research-_Earth_Surface_(published)-2-25.pdf']], checked:CK, verify:'急な坂までためて、ゆるい坂で止まる、という性質を借りました。こらえる坂は、見分けやすいように本物より急（約60度）です。1日8時間で止めて次の日へ送るのは、予定のために決めた約束で、本物の砂の動きではありません。' };
