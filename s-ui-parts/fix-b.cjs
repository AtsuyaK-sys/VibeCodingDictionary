// 採点後の直し（1回だけ動かす）：字幕の文・知らせ・水門・録音・無線
const fs = require('fs'), D = __dirname + '/';
const patch = (file, list) => { let s = fs.readFileSync(D + file, 'utf8'); const eol = s.includes('\r\n'); if (eol) s = s.replace(/\r\n/g, '\n'); let bad = 0; list.forEach(([a, b], i) => { const n = s.split(a).length - 1; if (n !== 1){ console.log(file, i, '見つかった数', n, a.slice(0, 50)); bad++; } else s = s.replace(a, () => b); }); if (!bad){ fs.writeFileSync(D + file, eol ? s.replace(/\n/g, '\r\n') : s); console.log(file, 'ok', list.length); } };
patch('50-subs.js', [
  ["`${small ? '' : 'しまは消えました。'}とぎれた青は、${Math.round(m)}秒となりの目もりです。全体が", "`${small ? '' : 'しまは消えました。'}とぎれた青は、${Math.round(m)}秒となりの声。全体が"],
]);
patch('70-chart.js', [
  ['<p class="cap">きのうの記録で鳴る回数</p><p class="num"></p></div>', '<p class="cap">冷蔵庫の温度（きのう）</p><p class="num"></p><p class="all"></p></div>'],
  ["msg = $(S.box, '.msg'), [ia, ib]", "msg = $(S.box, '.msg'), all = $(S.box, '.all'), [ia, ib]"],
  ["rad = (t) => R * lerp(.25, .8, inv(2, 11, t)), ang = (m) => m / 1440 * TAU,", "rad = (t) => R * lerp(.23, .77, inv(2, 11, t)), ang = (m) => m / 1440 * TAU - Math.PI / 2,"],
  ["num.innerHTML = `${A.length}<small>回</small>`;", "num.innerHTML = `${A.length}<small>回鳴る</small>`; all.innerHTML = `鳴っている合計<b>${long}</b>`;"],
  ["またぐたびに、鳴り直します。鳴っているのは合計${long}。`", "またぐたびに、鳴り直します。${small ? `鳴っているのは合計${long}。` : ''}`"],
  ["鳴りつづけて1回です。鳴っているのは合計${long}。`", "鳴りつづけて1回です。${small ? `合計${long}。` : '回数は減り、鳴っている時間は延びます。'}`"],
  ["let key = '', kept = []; const cur = () => { const k = st.hs + '|' + st.gs; if (k !== key){ key = k; kept = alarms(st.hs, st.gs); } return kept; }, XY =", "// 鳴っている時間の印は、決まりが変わった時だけ作り直す\n  let key = '', kept = [], rim, red; const cur = () => { const k = st.hs + '|' + st.gs; if (k !== key){ key = k; kept = alarms(st.hs, st.gs); rim = new Path2D(); red = new Path2D(); for (const [a, b] of kept){ const p = new Path2D(); p.arc(0, 0, R * .82, ang(a), ang(Math.max(b, a + 5))); rim.addPath(p); for (let m = a; m <= b && m < 1440; m++) red[m === a ? 'moveTo' : 'lineTo'](XY[m][0], XY[m][1]); } } return kept; }, XY ="],
  ["  // 記録紙：目もり・時刻・温度の線（紙といっしょに回る）", "  // 記録紙：目もり・時刻・温度の線。字が逆さにならないように紙は止めて、針を回す"],
  ["q.strokeStyle = t % 3 === 2 ? 'rgba(62,120,92,.55)' : 'rgba(62,120,92,.25)';", "q.strokeStyle = t % 2 ? 'rgba(62,120,92,.2)' : 'rgba(62,120,92,.55)';"],
  ["    // 時刻の線は、ペンの腕が動く道に合わせて曲げる\n", ""],
  ["if (h % 3 === 0){ q.save(); q.rotate(ang(h * 60)); q.translate(R * .925, 0); q.rotate(Math.PI / 2); q.fillStyle = '#2a4a3a'; q.font = `700 ${small ? 12 : 13}px ${SANS}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(`${h}時`, 0, 0); q.restore(); } }", "if (h % 3 === 0){ const a = ang(h * 60), z = R * (small ? .92 : .925); q.fillStyle = '#2a4a3a'; q.font = `700 12px ${SANS}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(small && h ? h : `${h}時`, z * Math.cos(a), z * Math.sin(a) + .5); } }"],
  ["q.arc(0, 0, R * .13, 0, TAU); q.fill(); q.fillStyle = '#c9d6b8'; q.beginPath(); q.arc(0, 0, R * .05, 0, TAU); q.fill(); });", "q.arc(0, 0, R * .08, 0, TAU); q.fill(); });"],
  ["g.save(); g.translate(CX, CY); const rot = -ang(st.now); g.save(); g.rotate(rot); g.drawImage(paper, -R, -R, R * 2, R * 2); g.restore();", "cur(); g.save(); g.translate(CX, CY); g.drawImage(paper, -R, -R, R * 2, R * 2);"],
  ["    g.rotate(rot); g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = '#d42a1f'; for (const [a, b] of cur()){ g.lineWidth = small ? 7 : 10; g.beginPath(); g.arc(0, 0, R * .845, ang(a), ang(Math.max(b, a + 5))); g.stroke(); g.lineWidth = small ? 2 : 2.8; g.beginPath(); for (let m = a; m <= b && m < 1440; m++) g.lineTo(XY[m][0], XY[m][1]); g.stroke(); } g.restore();", "    g.lineCap = 'butt'; g.lineJoin = 'round'; g.strokeStyle = '#d42a1f'; g.lineWidth = small ? 7 : 10; g.stroke(rim); g.lineWidth = small ? 2 : 2.8; g.stroke(red);\n    // 温度の目もり：0時の線の上に、いつも正立で\n    g.font = `700 12px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const t of [6, 8, 10]){ const y = -rad(t), w = g.measureText(`${t}℃`).width + 4; g.fillStyle = '#eef3df'; g.fillRect(-w / 2, y - 6, w, 12); g.fillStyle = '#1f3f6e'; g.fillText(`${t}℃`, 0, y + .5); }"],
  ["    // ペンの腕：先は、いまの時刻の温度\n    const T = COOL[Math.floor(st.now) % 1440], tx = CX + rad(T), px = small ? W - 14 : CX + R + 34, py = CY + R * (small ? .86 : .8); g.lineCap = 'round'; g.strokeStyle = '#20342a'; g.lineWidth = small ? 4 : 5; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px - 4, CY + R * .12, tx, CY); g.stroke(); g.fillStyle = '#20342a'; g.beginPath(); g.arc(px, py, small ? 8 : 12, 0, TAU); g.fill(); g.fillStyle = '#c9d6b8'; g.beginPath(); g.arc(px, py, small ? 3 : 4, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.strokeStyle = '#20342a'; g.lineWidth = 2; g.beginPath(); g.arc(tx, CY, small ? 4.5 : 6, 0, TAU); g.fill(); g.stroke();", "    // 針：向きは、いまの時刻。白い丸は、その時の温度\n    const T = COOL[Math.floor(st.now) % 1440]; g.rotate(ang(st.now)); g.lineCap = 'round'; g.strokeStyle = '#20342a'; g.lineWidth = small ? 3 : 4; g.beginPath(); g.moveTo(-R * .12, 0); g.lineTo(R * .85, 0); g.stroke(); g.fillStyle = '#20342a'; g.beginPath(); g.arc(0, 0, small ? 6 : 9, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(rad(T), 0, small ? 4.5 : 6, 0, TAU); g.fill(); g.stroke(); g.restore();"],
  ["// ベル：ペン先の時刻が、", "// ベル：針の時刻が、"],
  ["紙はゆっくり回り、赤い印がペン先を通る間だけ、ベルがゆれます。もとは、紙が1日で1周する温度の記録計です。", "針が赤い印の上を通る間だけ、ベルがゆれます。ただし、幅を広げると、1回が長くなり、鳴っている合計の時間は延びます。だから、回数の近くに合計の時間も出します。もとは、紙が1日で1周する温度の記録計です。見本では、時刻の字が逆さにならないように、紙を止めて針を回しています。"],
  ["['記録紙', '1周＝24時間（見本では20秒）。温度は1分ごと・1440個。外ほど高い']", "['記録紙', '1周＝24時間。0時が上。温度は1分ごと・1440個。外ほど高く、6・8・10℃の目もりを0時の線の上に書く'], ['針', '20秒で1周。向きが時刻、白い丸がその時の温度']"],
  ["'赤い印がペン先にある間だけ、1秒に2.6往復'", "'針が赤い印の上にある間だけ、1秒に2.6往復'"],
  ["reduce:'紙は回らず、", "reduce:'針は6時で止まり、"],
  ["1分ごと1440個の温度を紺の線で描きます。紙は20秒で1周し、右側のペンの先が、いまの時刻の温度を指します。右に", "1分ごと1440個の温度を紺の線で描きます。0時を上にし、時刻の字は逆さにせず、いつも正立で書きます。0時の線の上に「6℃・8℃・10℃」の目もりを置きます。紙は止めておき、針を20秒で1周させ、針の上の白い丸で、その時刻の温度を指します。題は「冷蔵庫の温度（きのう）」とします。右に"],
  ["鳴っている長さの合計も書き、幅を広げると長くなることが分かるようにします。赤い印がペン先に来ている間だけ、", "鳴っている長さの合計も回数の近くに書き、幅を広げると長くなることが分かるようにします。針が赤い印の上にある間だけ、"],
]);
patch('70-chart.css', [
  ['.mx-s-ui-chart .msg{', '.mx-s-ui-chart .all{ position:absolute; left:238px; bottom:9px; font-size:13px; font-weight:700; line-height:1.5; white-space:nowrap; } .mx-s-ui-chart .all b{ display:block; font-size:22px; font-weight:900; line-height:1.25; }\n.mx-s-ui-chart .msg{'],
  ['.mx-s-ui-chart .num{ font-size:52px; }', '.mx-s-ui-chart .all{ display:none; } .mx-s-ui-chart .num{ font-size:52px; }'],
]);
patch('80-gate.js', [
  ["msg.textContent = `いちばん待つのは${hm(k)}ごろで、${WAITS[k]}分です。`;", "msg.textContent = `選んだ中でいちばん待つのは、${hm(k)}ごろの${WAITS[k]}分です。`;"],
  ["if (!small){ c.fillText('分', X0 - 8, Y(66) - 4); }", "c.fillText('分', X0 - (small ? 7 : 8), small ? Y(50) : Y(66) - 4);"],
  ["    // 浮き：その場所の水面の高さ（分）を読む。静まると平均になる\n", "    // 浮き：ゆれている間は数字を出さない（途中の高さは、どの時刻の待ち時間でもない）。静まったら、軸まで横線を引いて平均を出す\n"],
  ["y = Y(hh); g.save();", "y = Y(hh), ok = st.calm < 1.2; if (ok){ const ym = Y(mean(a0(), b0())); g.strokeStyle = '#17302f'; g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(X0, ym); g.lineTo(x, ym); g.stroke(); g.setLineDash([]); g.fillStyle = '#17302f'; g.beginPath(); g.moveTo(X0 + 8, ym); g.lineTo(X0 - 1, ym - 5); g.lineTo(X0 - 1, ym + 5); g.fill(); } g.save();"],
  ["g.fillRect(-1.5, -30, 3, 30);", "if (ok) g.fillRect(-1.5, -30, 3, 30);"],
  ["    const ok = st.calm < 1.2, tx = `${ok ? '平均 ' : ''}${Math.round(ok ? mean(a0(), b0()) : hh)}分`; g.font", "    if (!ok) return; const tx = `平均 ${Math.round(mean(a0(), b0()))}分`; g.font"],
  ["g.fillStyle = ok ? '#17302f' : '#fff'; g.beginPath(); g.roundRect", "g.fillStyle = '#17302f'; g.beginPath(); g.roundRect"],
  ["g.fillStyle = ok ? '#fff' : '#17302f'; g.fillText(tx", "g.fillStyle = '#fff'; g.fillText(tx"],
  ["静まった水面の高さが、ちょうど平均の待ち時間です。", "静まった水面の高さが、ちょうど平均の待ち時間です。静まると、点線が左の目もりまで伸び、札に平均が出ます。ゆれている途中の高さは待ち時間ではないので、数字は出しません。"],
  ["'ゆれている間は、その場所の高さ（分）。静まると「平均 ○分」に替わる'", "'ゆれている間は出さない（途中の高さは、どの時刻の待ち時間でもない）。静まると「平均 ○分」の札と、目もりまでの点線を出す'"],
  ["札にその場所の高さを分で出し、静まったら「平均 33分」に替えます。", "ゆれている間は数字を出さず、静まったら「平均 33分」の札を付けて、水面から左の目もりまで点線を引きます。"],
]);
patch('60-pleat.js', [
  ["let told = '';\n  function say(){ const now = TAPE - st.e.reduce((q, e, i) => q + e * st.f[i], 0), c", "// 画面に出す秒は、1か所ずつ0.1秒にまるめてから足す。札の合計と、全体の差が、いつも合う\n  const sec = (i) => Math.round(st.e[i] * st.f[i] * 10) / 10, gone = () => st.e.reduce((q, _, i) => q + sec(i), 0);\n  let told = '';\n  function say(){ const now = TAPE - gone(), c"],
  ["// 数字は、いま折れている分から出す", "// 数字は、いま折れている分（札と同じ数）から出す"],
  ["if (f > .85 && st.e[i] > .25){ const", "if (sec(i) > .05){ const"],
  ["tx = `−${st.e[i].toFixed(1)}秒`;", "tx = `−${sec(i).toFixed(1)}秒`;"],
  ["const t = `${((full - len) / PX).toFixed(1)}秒 短い`;", "const t = `${gone().toFixed(1)}秒 短い`;"],
  ["['つまみ', '0.3〜3.4秒。動かすと、長い間から順に折れ始める']", "['つまみ', '0.3〜3.4秒。動かすと、長い間から順に折れ始める'], ['数字のまるめ', '1か所ずつ0.1秒にまるめてから足す。札「−0.8秒」「−1.2秒」の合計と、「2.0秒 短い」がいつも合う']"],
  ["上に「24.0 → 18.3秒」のように大きく書きます。", "上に「24.0 → 18.3秒」のように大きく書きます。秒数は1か所ずつ0.1秒にまるめてから足し、札の合計と全体の差を、動いている途中でも合わせてください。"],
]);
patch('30-wifi.js', [
  ["devs:[['居間', 'テレビ', 27, 62], ['台所', 'レシピ', 33, 15], ['寝室', '電話', 86, 21], ['書斎', 'パソコン', 88, 68]] };", "devs:[['居間', 'テレビ', 27, 62], ['台所', 'レシピ', 33, 15], ['寝室', '電話', 86, 21], ['書斎', 'パソコン', 88, 68]],\n  // 部屋の名前を書く所\n  names:[['居間', 25, 41], ['台所', 10.5, 22], ['廊下', 58.5, 34], ['寝室', 77, 7.6], ['ふろ', 87.5, 45], ['書斎', 77, 57.7]] };"],
  ["  const wall = layer(W, H, (g) => {", "  const mkWall = () => layer(W, H, (g) => {"],
  ["g.lineWidth = .6; g.strokeRect(x, y, w, h); } });", "g.lineWidth = .6; g.strokeRect(x, y, w, h); }\n    g.setTransform(DPR(), 0, 0, DPR(), 0, 0); g.font = `900 ${small ? 12 : 15}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; for (const [n, x, y] of ROOM.names){ g.lineWidth = 4; g.strokeStyle = '#0d2348'; g.strokeText(n, ox + x * sc, oy + y * sc); g.fillStyle = '#f4f1e4'; g.fillText(n, ox + x * sc, oy + y * sc); } });\n  let wall = mkWall(); S.refont = () => { wall = mkWall(); };"],
  ["x:0, y:0, hop:0 }", "x:0, y:0, hop:0, vis:1 }"],
  ["st.lag = Math.max(0, st.lag - dt); if", "st.lag = Math.max(0, st.lag - dt); st.vis += ((st.wait > 0 ? 1 : .4) - st.vis) * Math.min(1, dt * (st.wait > 0 ? 8 : 1.6)); if"],
  ["function paint(){ const d = im.data, u = F.u, r2 = F.rms;", "function paint(){ const d = im.data, u = F.u, r2 = F.rms, vis = st.vis;"],
  ["c = u[i] === 0 ? 0 : u[i] * (.22 + .5 * L)", "c = u[i] === 0 ? 0 : vis * u[i] * (.22 + .5 * L)"],
  ["const x = ox + d[2] * sc, y = oy + d[3] * sc, n =", "const x = ox + d[2] * sc, y = oy + (d[3] + (small && i === 3 ? 2.6 : 0)) * sc, n ="],
  ["'届く強さで、紺 #102856 → 青 #266ea8 → 水色 #8ed4de。波の山は白く、谷は暗く'", "'届く強さで、紺 #102856 → 青 #266ea8 → 水色 #8ed4de。波の山は白く、谷は暗く。行きわたった後は波を4割までうすくし、強さの色を見せる'"],
  ["テレビ・レシピの画面・電話・パソコンの白い札を置き、", "6つの部屋の名前を間取りの中に書き、テレビ・レシピの画面・電話・パソコンの白い札を、名前と重ならない所に置き、"],
]);
