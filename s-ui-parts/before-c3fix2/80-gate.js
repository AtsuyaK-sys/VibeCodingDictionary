
/* ================= 8. 船の波・水面の波 → 選んだ時間の平均 =================
   待ち時間のグラフを、仕切りのある水そうにする。選んだ時間の仕切りを上げると水が行き来し、静まった水面の高さが、そのまま平均になる（水の量は変わらない） */
const WAITS = [15, 30, 45, 60, 50, 25, 15, 10, 20, 40, 55, 60, 45, 35, 25, 20];   // 10時から30分ごと（分）
const GATE = `
<canvas aria-hidden="true"></canvas>
<p class="cap">くじら池　待ち時間の見こみ</p><p class="num"></p>
<input type="range" min="0" max="16" step="1" class="a" aria-label="行く時間のはじめ"><input type="range" min="0" max="16" step="1" class="b" aria-label="行く時間の終わり">
<p class="msg"></p><button type="button" class="best">すいている時間をさがす</button>`;
function gate(el){ return app(el, 'gate', '行く時間を選んで、平均の待ち時間を見る画面', 'だいだい色の水門を左右に動かします。矢印キーでも30分ずつ動きます。', GATE, (S) => {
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
