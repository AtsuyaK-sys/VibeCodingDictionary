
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
