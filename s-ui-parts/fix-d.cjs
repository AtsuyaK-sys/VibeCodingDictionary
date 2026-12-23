// 再採点後の直し（1回だけ動かす）：雷・知らせ・用事・フォーカスの指定
const fs = require('fs'), D = __dirname + '/';
const patch = (file, list) => { if (process.argv[2] && file !== process.argv[2]) return; let s = fs.readFileSync(D + file, 'utf8'); const eol = s.includes('\r\n'); if (eol) s = s.replace(/\r\n/g, '\n'); let bad = 0; list.forEach(([a, b], i) => { const n = s.split(a).length - 1; if (n !== 1){ console.log(file, i, '見つかった数', n, a.slice(0, 60)); bad++; } else s = s.replace(a, () => b); }); if (!bad){ fs.writeFileSync(D + file, eol ? s.replace(/\n/g, '\r\n') : s); console.log(file, 'ok', list.length); } };
// 下の帯の「実演をもう一度」に当たらないように、画面の中だけにしぼる
for (const f of ['10-thunder', '20-breaker', '30-wifi', '60-pleat', '80-gate']) patch(f + '.css', [[`.mx-s-ui-${f.slice(3)} button:focus-visible`, `.mx-s-ui-${f.slice(3)} .mx-s-ui-app button:focus-visible`]]);
patch('10-thunder.js', [
  ['<span>鳴ったら、もう危ない。</span><span>建物か車の中へ</span>', '<span>光るか鳴るかしたら、もう危ない。</span><span>測るのは建物か車の中で</span>'],
  ['MH = small ? H - 270 : H', 'MH = small ? H - 290 : H'],
  ["cap.textContent = m === 'count' ? 'まだ鳴らない。輪より遠い' : m === 'done' ? st.lost ? '聞こえませんでした' : '雷までの距離'", "cap.textContent = m === 'count' ? 'まだ鳴らないなら、輪より遠い' : m === 'done' ? st.lost ? '30秒で止めました' : '雷までの距離'"],
  ["st.lost ? '10<small>kmより遠い</small>'", "st.lost ? '距離は不明'"],
  ["st.lost ? '30秒待っても鳴らないので止めました。鳴らなくても、雷が無いとは限りません。' : (p && Math.abs(p.d - q.d) >= .05 ? `前より${km(Math.abs(p.d - q.d))}km${small ? p.d > q.d ? '近い所です' : '遠い所です' : p.d > q.d ? '近づきました' : '遠ざかりました'}。` : '') + '黄色い線のあたりで光りました。鳴りやんで20分は、中にいます。'", "st.lost ? '「鳴った」が押されていません。距離は分かりません。音が聞こえたら、すぐ中へ。' : `黄色い線のあたりで光りました。${p && Math.abs(p.d - q.d) >= .05 ? p.d > q.d ? `前より${km(p.d - q.d)}km近い所です。` : '前より遠い所ですが、まだ外へ出ない。' : ''}鳴りやんでから20分以上たつまで、中で待つ。`"],
  ['鳴ったら、もう一度押してください。鳴ったら、もう危ない。建物か車の中へ。', '鳴ったら、もう一度押してください。光るか鳴るかしたら、もう危ない。測るのは建物か車の中で。'],
  ["st.t = MAXT; st.R = MAXT * V; st.mode = 'done'; st.lost = true; S.say('30秒たったので止めました。'); }", "st.t = MAXT; st.mode = 'done'; st.lost = true; st.R = 0; st.k = K0; say(); S.say(`30秒たったので止めました。${msg.textContent}`); return; }"],
  ['「建物か車の中へ」をいつも出しておきます。', '「測るのは建物か車の中で」をいつも出しておきます。30秒たっても「鳴った」が押されない時は、聞き逃しや押し忘れかもしれないので、「遠い」とは言わず、「距離は不明」と出します。'],
  ['「鳴ったら、もう危ない。建物か車の中へ」。測る前・測っている間・測った後の全部で出す', '「光るか鳴るかしたら、もう危ない。測るのは建物か車の中で」。測る前・測っている間・測った後の全部で出す'],
  ["'30秒（約10km）で自動で止まる'", "'30秒で自動で止まる。距離は出さず、「距離は不明」とする'"],
  ['「鳴ったら、もう危ない。建物か車の中へ」という文は、', '「光るか鳴るかしたら、もう危ない。測るのは建物か車の中で」という文は、'],
  ['「前より0.7km近づきました」と知らせます。', '近い時は「前より0.7km近い所です」、遠い時は「前より遠い所ですが、まだ外へ出ない」と書きます（嵐が去ったように読める「遠ざかりました」は使いません）。「鳴りやんでから20分以上たつまで、中で待つ」も書きます。'],
  ['30秒で自動で止めます。', '30秒で自動で止め、その時は距離を出さず、「『鳴った』が押されていません。距離は分かりません」と書きます（聞き逃しもあるので「遠い」とは書きません）。'],
  ['雷鳴が聞こえたらすぐ安全な場所へ入ること、やんでから20分以上待つことは資料で読みました。', '雷鳴が聞こえるなど雷雲が近づく様子があればすぐ避難すること、鉄筋の建物や車の中が比較的安全なこと、やんでから20分以上たつまで動かないことは資料で読みました（20分は、外で身を低くして避けた人が安全な場所へ移る時の目安として書かれています）。'],
]);
patch('10-thunder.css', [
  ['.mx-s-ui-thunder .msg{ height:70px;', '.mx-s-ui-thunder .msg{ height:92px;'],
  ['.safe{ height:34px;', '.safe{ height:52px;'],
  ['height:262px; justify-content:flex-start;', 'height:282px; justify-content:flex-start;'],
  ['.mx-s-ui-thunder .msg{ height:62px; font-size:13px; } .mx-s-ui-thunder .safe{ height:42px; font-size:13px; }', '.mx-s-ui-thunder .msg{ height:84px; font-size:13px; } .mx-s-ui-thunder .safe{ height:40px; font-size:12px; }'],
]);
patch('70-chart.js', [
  ['BX = small ? W - 40 : 462, BY = small ? 22 : 44, BS = small ? .72 : 1;', 'BX = small ? W - 34 : 462, BY = small ? 14 : 44, BS = small ? .62 : 1;'],
  ['`${A.length}<small>回鳴る</small>`', "`${A.length}<small>${small ? '回' : '回鳴る'}</small>`"],
  ['all.innerHTML = `鳴っている合計<b>${long}</b>`;', "all.innerHTML = `${small ? '合計' : '鳴っている合計'}<b>${long}</b>`;"],
  ["${small ? `鳴っている合計は${long}。` : ''}`", '`'],
  ["${small ? `鳴っている合計は${long}。` : '幅を広げるほど、鳴っている合計は延びます。'}`", '幅を広げるほど、鳴っている合計は延びます。`'],
  ['花屋の冷蔵庫の温度を書いた、', '冷蔵庫の温度を書いた、'],
  ['花屋と温度の記録は、', '温度の記録は、'],
]);
patch('70-chart.css', [
  ['.mx-s-ui-chart .all{ display:none; }', '.mx-s-ui-chart .all{ left:96px; bottom:7px; font-size:12px; line-height:20px; } .mx-s-ui-chart .all b{ display:inline; font-size:16px; line-height:20px; margin-left:3px; }'],
]);
patch('90-chores.js', [
  ["用事1つが振り子1つ。「3日ごと」なら、3日で1往復する。", "用事1つが振り子1つ。「4日ごと」なら、4日で1往復する。間かくは28の約数だけなので、28日で全部が元にそろい、その先も同じ並びがつづく。"],
  ["[['水やり', 2, '#2f86d6'], ['洗濯', 3, '#f0a81e'], ['掃除', 4, '#d8432f'], ['買い物', 5, '#2f9a5c'], ['寝具', 7, '#e86a9e'], ['肥料', 14, '#5a3fb0']]", "[['水やり', 2, '#2f86d6'], ['洗濯', 4, '#f0a81e'], ['掃除', 4, '#d8432f'], ['買い物', 7, '#2f9a5c'], ['寝具', 7, '#e86a9e'], ['肥料', 14, '#5a3fb0']]"],
  ['// 11760通りを', '// 21952通りを'],
  ['<p class="cap">この28日で、いちばん重なる日', '<p class="cap">いちばん重なる日'],
  ['<button type="button" class="mix"', '<button type="button" class="big mix"'],
  ['<button type="button" class="run">', '<button type="button" class="big run">'],
  ['CAL = { x:small ? 16 : 32, w:small ? W - 32 : W - 262, y:small ? 392 : 342,', 'CAL = { x:small ? 16 : 32, w:small ? W - 32 : W - 262, y:small ? 408 : 343,'],
  ['now = () => clamp(Math.round(st.t), 0, DAYS - 1),', 'now = () => Math.round(st.t) % DAYS,'],
  ["mixed = st.to.some(x => x), next = JOBS.filter((_, i) => due(i, DAYS)).length;", "mixed = st.to.some(x => x);"],
  ["mixed ? small ? `3件以上は${DAYS}日のうち${n}日。ただし29日目は${next}件です。` : `3件以上の日は、${DAYS}日のうち${n}日だけです。ただし、次の日（29日目）は${next}件重なります。` : small ? `全部1日目に始めて、3件以上が${DAYS}日のうち${n}日です。` : `全部を1日目に始めました。3件以上の日が、${DAYS}日のうち${n}日あります。`;", "mixed ? small ? `どの日も${m}件まで。28日で一回りするので、この先も同じです。` : `どの日も${m}件までになりました。28日で一回りするので、この先も同じです。` : small ? `全部1日目に始めると、3件以上の日が28日のうち${n}日。` : `全部を1日目に始めました。3件以上の日が、${DAYS}日のうち${n}日あります。`;"],
  ["S.say(`いちばん多い日は${num.textContent}。${msg.textContent}`);", "S.say(`いちばん多い日は${num.textContent}。${msg.textContent}始める日は、${JOBS.map((j, i) => `${j[0]}が${st.to[i] + 1}日目`).join('、')}。`);"],
  ["if (st.run && st.t > DAYS - 1.01) st.t = 0; if (S.rm){ st.run = false; st.t = Math.min(DAYS - 1, now() + 1); }", "if (S.rm){ st.run = false; st.t = (now() + 1) % DAYS; }"],
  ["const to = +inp.value - 1, a = st.t;", "const to = +inp.value - 1, a = st.t % DAYS;"],
  ["if (st.t >= DAYS - 1){ st.t = DAYS - 1; st.run = false; } }", "if (st.t >= DAYS) st.t -= DAYS; }   // 28日で一回り。1日目へ、そのままつながる"],
  ["Math.abs(st.t - now()) < .3", "Math.abs(st.t - Math.round(st.t)) < .3"],
  ["th = small ? 34 : 40;", "th = small ? 51 : 57;"],
  ["g.fillText(`${j[1]}日ごと`.replace(small ? 'ごと' : '\\0', ''), x, e0[1] + (small ? 25 : 30)); });", "g.fillText(small ? `${j[1]}日毎` : `${j[1]}日ごと`, x, e0[1] + (small ? 25 : 30));\n      // 始める日（白い札）。ずらすと、その場で新しい日に変わる\n      const w = small ? 33 : 74, y1 = e0[1] + (small ? 40 : 46); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - w / 2, y1 - (small ? 8 : 9), w, small ? 16 : 18, 4); g.fill(); g.fillStyle = '#231642'; g.font = `900 ${small ? 12 : 13}px ${SANS}`; g.fillText(`${st.to[i] + 1}日目${small ? '' : 'から'}`, x, y1 + .5); });"],
  ["g.stroke(); g.drawImage(ball[i], sx - d / 2, sy - d / 2, d, d); }", "g.stroke(); if (st.lit[i] > .02){ g.globalAlpha = st.lit[i]; g.fillStyle = '#fff'; g.beginPath(); g.arc(sx, sy, BR * k + 3.5, 0, TAU); g.fill(); g.globalAlpha = 1; } g.drawImage(ball[i], sx - d / 2, sy - d / 2, d, d); }"],
  ["const NX = CAL.x + CAL.w + 3, NW = Math.min(CW - 2, 17); g.strokeStyle", "g.strokeStyle"],
  ["\n    // 29日目は、28日の外。点線の枠に、うすく積む\n    g.lineWidth = 1; g.setLineDash([2, 2]); g.strokeRect(NX - .5, cy - CAL.c * 6 - 2.5, NW + 1, CAL.c * 6 + 3); g.setLineDash([]);", "\n    g.fillStyle = '#231642'; g.font = `700 12px ${SANS}`; g.textBaseline = 'middle'; for (const d of [0, 7, 14, 21, 27]){ g.textAlign = 'center'; g.fillText(d + 1, CAL.x + (d + .5) * CW, cy + 9); }"],
  ["for (let k = 0; k * j[1] < DAYS + 1; k++)", "for (let k = 0; k * j[1] < DAYS; k++)"],
  ["if (d > DAYS + .01) continue; const r =", "const r ="],
  ["const o = clamp(d - (DAYS - 1)); g.globalAlpha = 1 - .35 * o; g.fillRect(lerp(CAL.x + d * CW + 1, NX, o), cy - (r + 1) * CAL.c, lerp(CW - 2, NW, o), CAL.c - 1.5); } g.globalAlpha = 1; }); };", "g.fillRect(CAL.x + d * CW + 1, cy - (r + 1) * CAL.c, CW - 2, CAL.c - 1.5); } }); };"],
  ["inp.style.top = CAL.y + 'px';", "inp.style.top = CAL.y + (small ? 5 : 8) + 'px';"],
  ["[19.6, S.reset]]; S.period = 19.7;", "[22.4, S.reset]]; S.period = 22.5;"],
  ["(k) => { st.t = lerp(a, Math.round(a), k); })(st.t));", "(k) => { st.t = lerp(a, Math.round(a), k); if (k === 1) st.t %= DAYS; })(st.t));"],
  ["「3日ごと」の用事は、3日で1往復する振り子です。", "「4日ごと」の用事は、4日で1往復する振り子です。"],
  ["28日の間は、いちばん多い日でも3件になります。ただし、3・4・5・7日ごとの4つは、どうずらしても420日に1日は必ずそろいます。見本でも、表の右の点線の枠（29日目）は4件です。先まで守りたい時は、28日ごとに選び直します。", "いちばん多い日でも2件になります。それぞれを何日目に始めるかは、名前の下の白い札に出ます。間かくを2・4・7・14日のような28の約数にそろえてあるので、球は28日で全部元の足なみにもどり、「2件まで」はその先もずっとつづきます。"],
  ["始める日の11760通りを", "始める日の21952通りを"],
  ["['見本の結果', '28日の間は、6件→3件。3件以上の日は、28日のうち5日→1日'], ['29日目より後', 'そのまま続けると、29・74・134・239日目が4件（420日で同じ並びにもどる）。28日ごとに選び直す']", "['見本の結果', '6件→2件。3件以上の日は、28日のうち8日→0日'], ['始める日', '水やり1・洗濯2・掃除4・買い物1・寝具2・肥料3日目。名前の下の白い札に出す'], ['一回り', '間かくは28の約数だけ（1・2・4・7・14・28）。28日で同じ並びにもどるので、数えるのは28日ぶんでよい']"],
  ["用事は、水やり2日・洗濯3日・掃除4日・買い物5日・寝具7日・肥料14日ごと。", "用事は、水やり2日・洗濯4日・掃除4日・買い物7日・寝具7日・肥料14日ごと。間かくは28の約数だけにします（28日で全部が元にそろい、その先も同じ並びになります）。"],
  ["（2×3×4×5×7×14＝11760通り）", "（2×4×4×7×7×14＝21952通り）"],
  ["上に「6件」→「3件」と大きく書き、見出しは「この28日で、いちばん重なる日」、文は「3件以上の日は、28日のうち1日だけです。ただし、次の日（29日目）は4件重なります」とし、数えた日数をいつも書いてください。29日目の札も、表の右に点線の枠で見せます。先まで使う時は、28日ごとに、前の回からの間があきすぎない始め方だけの中から選び直します。", "上に「6件」→「2件」と大きく書き、「どの日も2件までになりました。28日で一回りするので、この先も同じです」と添えます。それぞれの名前の下に、「2日目から」のように始める日を白い札で出します。28日目の次は、止まらずに1日目へつなげます。"],
  ["6件と3件は、見本の6つの用事を28日ぶん数えた値です。420日ぶん数えると、4件の日が4日（29・74・134・239日目）あります。始め方を11760通り全部ためしても、420日の間ずっと3件までにする物はありませんでした。用事や日数が変わると、減らせる件数も変わります。", "6件と2件は、見本の6つの用事を28日ぶん数えた値で、2800日ぶん数えても同じでした。3日や5日のように28を割り切れない間かくを混ぜると、28日で一回りしないので、いつかは重なる日が増えます。"],
]);
patch('90-chores.css', [
  ['.mx-s-ui-chores button{ position:absolute; right:26px;', '.mx-s-ui-chores .big{ position:absolute; right:26px;'],
  ['.mx-s-ui-chores button:focus-visible{', '.mx-s-ui-chores .big:focus-visible{'],
  ['.mx-s-ui-chores button{ left:16px; right:16px; width:auto; }', '.mx-s-ui-chores .big{ left:16px; right:16px; width:auto; }'],
]);
