
/* ================= 5. しまの重なり → 字幕のずれを合わせる =================
   下に、声の1秒ごとの青い目もり。上に、字幕の1秒ごとに窓をあけた桃色の帯。窓から青が見えれば、その所は合っている。
   進む速さがちがうと、青い窓と白い窓が大きなしまになる。しまの本数 ＝ 60秒の間に変わるずれ（秒）
   1秒ちょうどのずれでも窓は青くなるので、となりの秒の目もりが見えている窓は、青をとぎれさせて見分ける */
const BAD = { off:1.2, rate:.042 }, SEC = 60;   // もとの字幕：1.2秒おそく始まり、進み方も4.2%おそい
const SUBS = `
<canvas aria-hidden="true"></canvas>
<p class="cap">いちばん大きいずれ</p><p class="num"></p><p class="msg"></p>
<div class="ctl"><label for="IDb">字幕の伸び縮み</label><output for="IDb"></output><input id="IDb" type="range" min="-60" max="60" step="1"></div>
<div class="ctl two"><label for="IDa">字幕を前後にずらす</label><output for="IDa"></output><input id="IDa" type="range" min="-30" max="30" step="1"></div>
<button type="button" class="fit">声に合わせる</button>`;
let subsId = 0;
function subs(el){ return app(el, 'subs', '字幕を声に合わせる画面', '2つのつまみを動かすか、「声に合わせる」を押します。', SUBS.replace(/ID/g, P + '-sub' + (++subsId)), (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, g = canvas(cv, W, H), num = $(S.box, '.num'), msg = $(S.box, '.msg'), [ib, ia] = $$(S.box, 'input'), [ob, oa] = $$(S.box, 'output'), fit = $(S.box, '.fit'); S.size(S.box);
  const X0 = small ? 16 : 32, L = W - X0 * 2, ROWS = small ? 2 : 1, PS = L / (SEC / ROWS), SY = small ? 144 : 120, SH = small ? 28 : 66, RG = 77, PAPER = '#f6f0e1', BLUE = '#173f96', PINK = '#fb8ba2', INK = '#1c2440';
  const st = { a:0, b:0 }, off = () => BAD.off + st.a, rate = () => BAD.rate + st.b, gap = (t) => off() + t * rate(), fmt = (v) => (Math.abs(v) < .05 ? '±0.0' : (v > 0 ? '＋' : '−') + Math.abs(v).toFixed(1));
  function say(){ const m = Math.max(Math.abs(gap(0)), Math.abs(gap(SEC))), n = Math.abs(rate()) * SEC; num.innerHTML = `${m.toFixed(1)}<small>秒</small>`; ob.textContent = `${st.b > .0004 ? '＋' : st.b < -.0004 ? '−' : ''}${Math.abs(st.b * 100).toFixed(1)}%`; oa.textContent = `${st.a > .04 ? '＋' : st.a < -.04 ? '−' : ''}${Math.abs(st.a).toFixed(1)}秒`; ib.value = Math.round(st.b * 1000); ia.value = Math.round(st.a * 10); ib.setAttribute('aria-valuetext', ob.textContent + `。1分で${n.toFixed(1)}秒ずれる`); ia.setAttribute('aria-valuetext', oa.textContent + `。始めのずれは${gap(0).toFixed(1)}秒`);
    msg.textContent = m < .1 ? 'どの窓も、とぎれない青です。合いました。' : n < .05 ? m > .5 ? `${small ? '' : 'しまは消えました。'}とぎれた青は、${Math.round(m)}秒となりの声。全体が${m.toFixed(1)}秒ずれています。` : `とぎれは消えました。全体のずれは、あと${m.toFixed(1)}秒です。` : `窓の青が、しまに見えます。ずれは60秒で${n.toFixed(1)}秒変わります。`; }
  ib.oninput = () => { S.stop('b'); S.stop('a'); st.b = +ib.value / 1000; say(); S.kick(); }; ia.oninput = () => { S.stop('b'); S.stop('a'); st.a = +ia.value / 10; say(); S.kick(); };
  // 先に伸び縮みを直して、しまを広げ、消えてから、全体をずらす
  function align(){ const b0 = st.b, a0 = st.a, tb = Math.abs(b0 + BAD.rate) < 5e-4 ? 1 : 2400; S.go('b', tb, (k) => { st.b = lerp(b0, -BAD.rate, k); say(); }, { ease:ease.inOutSine }); S.go('a', Math.abs(a0 + BAD.off) < .05 ? 1 : 1500, (k) => { st.a = lerp(a0, -BAD.off, k); say(); }, { delay:tb + (tb > 1 ? 500 : 0), ease:ease.inOutSine, done(){ S.say('声に合いました。ずれは0秒です。'); } }); S.kick(); }
  fit.onclick = () => { if (!S.busy('a')) align(); }; once(fit);
  // 3つの場面：同じ人が、朝・昼・夜に話している
  const FW = small ? (L - 16) / 3 : 172, FH = small ? 50 : 84, FY = small ? 274 : 228, FG = small ? 8 : 12, AT = [[0, '始め'], [30, 'まん中'], [60, '終わり']];
  const scenes = AT.map((_, i) => layer(FW, FH, (q) => { q.fillStyle = i === 2 ? BLUE : i ? '#cfe0f2' : '#fbd3cf'; q.fillRect(0, 0, FW, FH); q.fillStyle = i === 2 ? '#f6f0e1' : PINK; q.beginPath(); q.arc(FW * (i === 0 ? .8 : i === 1 ? .7 : .82), FH * (i === 0 ? .62 : .28), FH * (i === 2 ? .12 : .17), 0, TAU); q.fill(); const back = i === 2 ? '#0e2b6b' : '#7ea6d8'; q.fillStyle = back; q.beginPath(); q.moveTo(0, FH); q.lineTo(0, FH * .78); for (let x = 0; x <= FW; x += 4) q.lineTo(x, FH * (.76 - .08 * Math.sin(x / FW * 5 + i * 2))); q.lineTo(FW, FH); q.fill();
    q.translate(FW * .36, FH * .52); const k = FH / 74; q.scale(k, k); q.fillStyle = INK; q.beginPath(); q.moveTo(-30, 36); q.quadraticCurveTo(-26, 14, -6, 12); q.lineTo(8, 12); q.quadraticCurveTo(24, 16, 27, 36); q.fill(); q.beginPath(); q.ellipse(0, -6, 14, 17, 0, 0, TAU); q.fill(); q.beginPath(); q.moveTo(10, -10); q.lineTo(18, -3); q.lineTo(12, -1); q.lineTo(16, 3); q.lineTo(10, 4); q.lineTo(14, 9); q.lineTo(4, 12); q.fill(); q.beginPath(); q.ellipse(-9, -12, 12, 13, .5, 0, TAU); q.fill(); q.strokeStyle = i === 2 ? '#f6f0e1' : INK; q.lineWidth = 2; for (const r of [9, 15]){ q.beginPath(); q.arc(18, 4, r, -.55, .55); q.stroke(); } }));
  S.draw = () => { g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
    for (let row = 0; row < ROWS; row++){ const t0 = row * SEC / ROWS, t1 = t0 + SEC / ROWS, y = SY + row * RG, X = (t) => X0 + (t - t0) * PS; g.save(); g.beginPath(); g.rect(X0 - (small ? 4 : 6), y - 34, L + (small ? 8 : 12), SH + 60); g.clip();
      // 声の目もり（青）。帯の上へ、少しはみ出させる
      g.fillStyle = BLUE; for (let n = Math.floor(t0) - 1; n <= t1 + 1; n++) g.fillRect(X(n) - PS * .25, y - (n % 10 ? 7 : 14), PS * .5, SH + (n % 10 ? 7 : 14));
      // 字幕の帯（桃）。1秒ごとの窓をあける
      g.fillStyle = PINK; g.beginPath(); g.rect(X0 - 8, y, L + 16, SH); const k = 1 + rate(), n0 = Math.floor((t0 - off()) / k) - 1, n1 = Math.ceil((t1 - off()) / k) + 1; for (let n = n0; n <= n1; n++){ const x = X(off() + n * k), w = PS * .5, m = small ? 3 : 5; g.moveTo(x - w / 2, y + m); g.lineTo(x - w / 2, y + SH - m); g.lineTo(x + w / 2, y + SH - m); g.lineTo(x + w / 2, y + m); g.closePath(); } g.fill('evenodd');
      // ずれが0.5秒をこえた窓：見えているのは、となりの秒の目もり。横に切れ目を入れて、とぎれた青にする
      g.fillStyle = PAPER; g.beginPath(); for (let n = n0; n <= n1; n++) if (Math.abs(off() + n * rate()) > .5){ const x = X(off() + n * k), w = PS * .5, m = small ? 3 : 5, q = small ? 5 : 8; for (let v = y + m + q * .5; v < y + SH - m; v += q) g.rect(x - w / 2, v, w, q * .5); } g.fill(); g.fillStyle = PINK; for (let n = Math.max(0, Math.ceil(n0 / 10) * 10); n <= n1; n += 10) if (n <= SEC) g.fillRect(X(off() + n * k) - PS * .25, y + SH, PS * .5, 7); g.restore();
      // 10秒ごとの数字：上は声、下は字幕
      g.font = `700 ${small ? 12 : 13}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let n = Math.ceil(t0 / 10) * 10; n <= t1; n += 10){ const x = clamp(X(n), X0 + 6, X0 + L - 6); g.fillStyle = BLUE; g.fillText(n, x, y - (small ? 21 : 23)); } g.fillStyle = '#b51e45'; for (let n = 0; n <= SEC; n += 10){ const x = X(off() + n * k); if (x >= X0 - 2 && x <= X0 + L + 2) g.fillText(n, clamp(x, X0 + 6, X0 + L - 6), y + SH + (small ? 14 : 17)); } }
    // 3つの場面：青＝声の時刻、桃＝字幕が出る時刻
    AT.forEach(([t, name], i) => { const x = X0 + i * (FW + FG), d = gap(t), cx = x + FW / 2, sc = (FW / 2 - (small ? 14 : 30)) / 4, by = FY + FH + (small ? 7 : 8); g.drawImage(scenes[i], x, FY, FW, FH); g.fillStyle = BLUE; g.fillRect(cx - 2, by - 3, 4, small ? 20 : 22); g.strokeStyle = PINK; g.lineWidth = 3; const px = cx + clamp(d, -4, 4) * sc, w = small ? 22 : 50; g.beginPath(); g.moveTo(cx, by + 8); g.lineTo(px, by + 8); g.stroke(); g.fillStyle = PINK; g.fillRect(px - w / 2, by + 3, w, 11); g.fillStyle = INK; g.textBaseline = 'middle'; if (small){ g.font = `700 12px ${SANS}`; g.textAlign = 'center'; g.fillText(name, cx, by + 29); g.font = `900 14px ${SANS}`; g.fillText(`${fmt(d)}秒`, cx, by + 47); } else { g.font = `700 14px ${SANS}`; g.textAlign = 'left'; g.fillText(name, x, by + 34); g.font = `900 18px ${SANS}`; g.textAlign = 'right'; g.fillText(`${fmt(d)}秒`, x + FW, by + 34); } }); };
  say(); S.reset = () => { st.a = st.b = 0; S.stop('a'); S.stop('b'); say(); };
  const slide = (k, to, ms, q) => { let f = null; return { ms, drag:(u) => { if (f === null) f = st[k]; st[k] = Math.round(lerp(f, to, u) * q) / q; say(); } }; }, knob = (inp, lo, hi) => () => { const a = inp.getBoundingClientRect(), b = S.box.getBoundingClientRect(); return [a.left - b.left + 13 + (a.width - 26) * inv(lo, hi, +inp.value), a.top - b.top + a.height / 2]; };
  S.auto = [[2.2, () => S.tap(knob(ib, -60, 60), null, slide('b', -.042, 3600, 1e4))], [8, () => S.tap(knob(ia, -30, 30), null, slide('a', -1.2, 2200, 100))], [15.4, S.reset]]; S.period = 15.5;
}); }
IT.subs = { name:'字幕のずれを、しまで合わせる', en:'Moiré subtitle aligner', wide:true, h:440, init:subs, tags:['ずれ', '合わせる', 'つまみ', 'しま'],
  desc:'桃色の帯は字幕で、1秒ごとに窓があいています。窓の下に、声の青い目もりが見えます。ずれが0.5秒をこえると、窓から見えるのは、となりの秒の目もりです。その窓は、青が横にとぎれます。字幕の進む速さがちがうと、青い窓と白い窓が大きなしまになって並びます。「伸び縮み」を直すと、しまが広がって消え、「前後にずらす」と、全部の窓がとぎれない青になって、3つの場面のずれも0秒になります。本物の声には、1秒ごとの目もりがありません。実際に使う時は、話し始めと、その字幕が出る時刻の組を、始めと終わりの近くで1つずつ選び、2つの差からずれと伸び縮みを計算します。もとは、細かい目もりを2枚重ねると出る大きなしま（モアレ）です。小さなずれが大きなしまになるので、字幕・音・写真・時刻表のように、長い物を端から端まで合わせる場面に合います。',
  recipe:[['もとのずれ', '1.2秒おそく始まり、進み方も4.2%おそい。終わりでは3.7秒おそい'], ['しまの本数', '60秒 × 4.2% ＝ 約2.5本。1本は、ずれが1秒変わること'], ['窓と目もり', 'どちらも幅0.5秒。ずれが0なら窓は全部青、0.5秒なら全部白、1秒ならまた全部青'], ['合わせる順', '伸び縮みを2.4秒で直す → 0.5秒待つ → 全体を1.5秒でずらす'], ['1秒ずれの見分け', 'ずれが±0.5秒をこえた窓は、青を横に切ってとぎれさせる。10秒ごとの数字と、3つの場面の秒数にも出る'], ['実際に使う時', '話し始めの時刻と字幕の時刻の組を2つ、始めと終わりの近くで選ぶ。ずれが a秒・b秒、組の間が T秒なら、速さのちがいは (b−a)÷T'], ['色', '紙 #f6f0e1・声 #173f96・字幕 #fb8ba2・文字 #1c2440']],
  reduce:'つまみを動かした分だけ、しまがすぐ変わります。ボタンは、合った形だけを見せます。',
  prompt:'字幕を声に合わせる画面を、2色刷りの印刷物のような見た目（紙 #f6f0e1・青 #173f96・桃 #fb8ba2）で作ってください。横いっぱいに60秒分の帯を置きます。いちばん下に、声の1秒ごとの青い目もり（幅0.5秒）。その上に、桃色の帯を重ね、字幕の1秒ごとに幅0.5秒の窓をあけ、下の青が見えるようにします。字幕の n 秒目の位置は「始めのずれ＋n×（1＋速さのちがい）」で計算し、もとのずれは1.2秒、速さのちがいは4.2%にします。すると窓の青が約2.5本のしまになります。1秒ちょうどのずれでも窓は青くなるので、ずれが±0.5秒をこえた窓は、青に横の切れ目を入れて「とぎれた青」にし、合った窓と見分けられるようにします。本物の音に使う時は、1秒ごとの目もりの代わりに、話し始めの時刻と字幕の時刻の組を、始めと終わりの近くで1つずつ利用者に選んでもらい、2つの差からずれと速さのちがいを計算してください。青の目もりは帯の上に少しはみ出させ、10秒ごとに、上に声の数字、下に字幕の数字を書きます。その下に、始め・まん中・終わりの3つの場面を小さな絵で並べ、声の青い印と字幕の桃色の印の間を線でつなぎ、「＋3.7秒」とずれを書きます。つまみは「字幕の伸び縮み」（±6%）と「字幕を前後にずらす」（±3秒）の2つ。「声に合わせる」のボタンでは、先に伸び縮みを2.4秒かけて直してしまを消し、0.5秒待ってから、全体を1.5秒かけてずらして、窓を全部とぎれない青にします。いちばん大きいずれを、上に大きく出します。スマホでは帯を30秒ずつ2段に分けてください。',
  code:`// 字幕の n 秒目が、声の時刻で何秒に来るか
const subAt = (n) => offset + n * (1 + drift);      // 1.2 と 0.042 から始まる
for (let n = 0; n <= 60; n++) fill(x(n) - w / 2, w, BLUE);          // 声の目もり
ctx.beginPath();
ctx.rect(0, y, width, h);                                           // 字幕の帯
for (let n = 0; n <= 60; n++) ctx.rect(x(subAt(n)) - w / 2, y + 7, w, h - 14);   // 窓
ctx.fillStyle = PINK;
ctx.fill('evenodd');                                                // 窓の所だけ、下が見える
const neighbor = (n) => Math.abs(subAt(n) - n) > .5;                 // となりの秒が見えている窓は、青をとぎれさせる
const stripes = Math.abs(drift) * 60;                               // しまの本数
const worst = Math.max(Math.abs(offset), Math.abs(offset + 60 * drift));` };
NOTE.subs = { source:[['Moiré pattern（Wikipedia。2つの細かいしまを重ねると出る、大きなしま。英語）', 'https://en.wikipedia.org/wiki/Moir%C3%A9_pattern'], ['576i（Wikipedia。1秒24コマの映画を25コマで流すと、約4%速くなること。英語）', 'https://en.wikipedia.org/wiki/576i']], checked:CK, verify:'速さがわずかにちがう2つの目もりから大きなしまが出ることは、資料のとおりです。4.2%というずれは、24コマと25コマの差（25÷24＝1.0417）から選びました。字幕と声の時刻は、見本用に作った物です。声の側の1秒ごとの目もりも見本用で、本物の録音には、話し始めや手をたたいた音などの目印が2か所いります。' };
