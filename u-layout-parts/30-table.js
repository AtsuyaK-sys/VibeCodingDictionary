/* ---------- 記録表が手紙になる ---------- 表のます目と、文の中の同じ言葉は、同じ1つの部品。2つの組み方で置き場所を測っておき、その間を運ぶ。罫線は、その言葉の下線になる */
const LOG = { head:['日付', '気温', '雪の深さ', '来たもの'],
  row:[['12月3日', '−4℃', '18cm', '郵便屋さん'], ['12月19日', '−11℃', '96cm', 'だれも来ない'], ['1月8日', '−17℃', '2m10cm', 'きつね'], ['2月2日', '−9℃', '1m74cm', 'あなた']],
  text:['[0]、朝の[h]は[1]。庭の雪はまだ[2]で、[3]が、今年さいごの手紙を届けてくれました。', '[0]は[1]。雪は[2]になり、[3]ので、窓の霜に字を書いて遊びました。', '[0]、いちばん寒い[1]。[2]まで積もった雪を登って、[3]が、二階の窓をのぞきました。', '[0]、[1]。雪が[2]に減った朝、ふもとの道に、[3]の姿が見えたのです。'] };
IT.table = { name:'記録表のます目がほどけて、冬の手紙になる', en:'A Table Turns into a Letter', h:580, wide:true, tags:['表と文章', '明朝とゴシック', '数字', '物語'],
  desc:'山小屋の冬番がつけた、4行4列の記録表。「手紙」にすると、日付・気温・雪の深さ・来たものが、表のます目から文の中へ1つずつ移り、間に言葉が書き足されます。罫線は、その言葉の下線になります。数字は1つも変わらないのに、だれも来なかった日や、うれしかった朝が伝わります。活動の報告、旅の記録、成績や健康の記録を、数字だけで終わらせたくない画面に。',
  init:(el) => lay(el, 'table', `
    <div class="mx-u-layout-sr"><table><caption>山小屋の冬番の記録</caption><tr>${LOG.head.map(t => `<th scope="col">${t}</th>`).join('')}</tr>${LOG.row.map(q => `<tr>${q.map(t => `<td>${t}</td>`).join('')}</tr>`).join('')}</table>${LOG.text.map((s, i) => `<p>${s.replace('[h]', '気温').replace(/\[(\d)\]/g, (_, k) => LOG.row[i][k])}</p>`).join('')}</div>
    <p class="mx-u-layout-sr" aria-live="polite"></p>
    <div aria-hidden="true"><p class="ttl"><b>山小屋の冬番</b><span>標高1,640m　ひと冬の記録</span></p>
      <div class="tb">${LOG.head.map(t => `<i class="hd">${t}</i>`).join('')}${LOG.row.flat().map(t => `<i>${t}</i>`).join('')}</div>
      <div class="tx">${LOG.text.map((s, i) => `<p>${s.split(/(\[.\])/).map(t => t === '[h]' ? '<em class="h">気温</em>' : /^\[/.test(t) ? `<em class="k${t[1]}">${LOG.row[i][+t[1]]}</em>` : [...t].map(c => `<i>${c}</i>`).join('')).join('')}</p>`).join('')}</div>
      <div class="fl">${LOG.row.map((q, i) => q.map((t, k) => `<b class="${i === 3 && k === 3 ? 'you' : ''}">${t}</b>`).join('')).join('')}</div></div>
    ${seg('見せ方', ['記録表', '手紙'])}`, (S) => {
    const { g, w, h, nar, dpr } = S, NV = '#17324a', RD = [193, 30, 56], IN = [23, 50, 74], sr = S.$('[aria-live]'), tb = S.$('.tb'), tx = S.$('.tx'), cells = S.$$('.tb > i:not(.hd)'), hd = S.$$('.tb > .hd'), ems = S.$$('.tx p').map(q => [0, 1, 2, 3].map(k => q.querySelector('.k' + k))).flat(), hw = S.$('.tx .h'), fly = S.$$('.fl b'), words = S.$$('.tx p').map(q => [...q.querySelectorAll('i')]), r = rng(14);
    let A = [], B = [], M = [], HA, HB;
    /* 2つの組み方で、同じ言葉の場所と大きさを測る。[左, 下, 字の大きさの比, 線の左, 線の幅, 線の高さ, 赤み] */
    const measure = () => { const o = S.ui.getBoundingClientRect(), q = o.width / S.ui.clientWidth || 1, R = (e) => { const b = e.getBoundingClientRect(); return [(b.left - o.left) / q, (b.top - o.top) / q, b.width / q, b.height / q]; }; const base = parseFloat(getComputedStyle(fly[0]).fontSize);
      A = cells.map((e) => { const s = document.createRange(); s.selectNodeContents(e); const a = R(e), t = R(s), f = parseFloat(getComputedStyle(e).fontSize); return [t[0], t[1] + t[3] / 2, f / base, a[0], a[2], a[1] + a[3], 0]; });
      B = ems.map((e) => { const t = R(e), f = parseFloat(getComputedStyle(e).fontSize); return [t[0], t[1] + t[3] / 2, f / base, t[0], t[2], t[1] + t[3] / 2 + f * .68, 1]; });
      hw.style.transform = 'none'; HA = R(hd[1]); HB = R(hw); { const s = document.createRange(); s.selectNodeContents(hd[1]); const a = R(s); HA[1] = a[1]; HA[3] = a[3]; } if (!M.length) M = A.map(a => new Mv(a)); else M.forEach((m, i) => { m.v = [...(S.cur ? B : A)[i]]; m.a = [...m.v]; m.b = [...m.v]; m.k = 1; }); };
    measure(); document.fonts.ready.then(() => { if (S.box.isConnected && M.every(m => m.k >= 1)){ measure(); S.redraw(); } });
    let p = 99, snow = 0; const from = { s:0 }; const TS = (i) => nar ? .35 + (3 - (i >> 2)) * .24 + (3 - (i & 3)) * .07 : .35 + (i >> 2) * .6 + (i & 3) * .1;   // スマホは手紙のほうが長いので、下の行から先に動かし、道をあける
    S.go = (i) => { p = 0; from.s = snow; M.forEach((m, k) => { const row = k >> 2, wait = i ? TS(k) : .35 + (3 - row) * .22 + (k & 3) * .06; m.go(i ? B[k] : A[k], wait, .95, ease.inOutCubic); }); };
    S.say = (i) => { sr.textContent = i ? '手紙の文章にしました。' : '記録の表にしました。'; };
    S.tick = (dt) => { p += dt; snow = lerp(from.s, S.cur, ease.inOutSine(clamp((p - .1) / 2.8))); M.forEach(m => m.step(dt)); };
    /* 小屋：丸太の壁、二階の窓、雪をのせた屋根 */
    const HS = nar ? .62 : 1, HWd = 232, HHt = 440, hut = sheet(HWd * HS, HHt * HS, max(1.25, dpr), (q) => { q.scale(HS, HS); q.fillStyle = '#17324a'; q.fillRect(150, 22, 26, 70); q.fillStyle = '#ffffff'; q.beginPath(); q.roundRect(145, 14, 36, 13, 6); q.fill(); q.fillStyle = '#1d3f5b'; q.beginPath(); q.moveTo(28, 150); q.lineTo(116, 52); q.lineTo(204, 150); q.lineTo(204, HHt); q.lineTo(28, HHt); q.fill(); for (let y = 158; y < HHt; y += 17){ q.fillStyle = 'rgba(150,196,220,.2)'; q.fillRect(28, y, 176, 2); q.fillStyle = '#17324a'; for (const x of [28, 204]){ q.beginPath(); q.arc(x, y + 9, 8, 0, TAU); q.fill(); } }
      const win = (x, y, a, b) => { q.fillStyle = '#ffc861'; q.fillRect(x, y, a, b); q.fillStyle = 'rgba(255,244,206,.8)'; q.fillRect(x, y + b * .55, a, b * .45); q.fillStyle = '#17324a'; q.fillRect(x + a / 2 - 2, y, 4, b); q.fillRect(x, y + b / 2 - 2, a, 4); q.strokeStyle = '#17324a'; q.lineWidth = 6; q.strokeRect(x, y, a, b); q.fillStyle = '#fff'; q.beginPath(); q.roundRect(x - 7, y + b, a + 14, 9, 4); q.fill(); }; win(88, 168, 56, 58); win(48, 296, 44, 54);
      q.fillStyle = '#7e2435'; q.fillRect(122, 292, 56, 148); q.fillStyle = 'rgba(255,255,255,.16)'; q.fillRect(130, 302, 40, 40); q.fillStyle = '#ffc861'; q.beginPath(); q.arc(168, 372, 4, 0, TAU); q.fill();
      q.fillStyle = '#ffffff'; q.beginPath(); q.moveTo(4, 164); q.quadraticCurveTo(-2, 150, 8, 138); q.lineTo(104, 32); q.quadraticCurveTo(116, 22, 128, 32); q.lineTo(224, 138); q.quadraticCurveTo(234, 150, 228, 164); q.quadraticCurveTo(216, 172, 204, 158); q.lineTo(116, 66); q.lineTo(28, 158); q.quadraticCurveTo(16, 172, 4, 164); q.fill(); });
    const HX = nar ? w - HWd * HS - 8 : w - HWd - 30, S0 = nar ? h - 34 : h - 40, S1 = nar ? 124 : 152, HT0 = S0 - (nar ? 285 * HS : HHt) + (nar ? 0 : 14), HT1 = nar ? S1 - 74 * HS : HT0;
    const FL = Array.from({ length:nar ? 34 : 70 }, () => [r() * w, r() * h, .9 + r() * 2.4, 14 + r() * 26, r() * TAU]);
    S.draw = (T) => {
      g.fillStyle = '#bfdbe8'; g.fillRect(0, 0, w, h);
      const top = lerp(S0, S1, snow), hy = lerp(HT0, HT1, snow), surf = (x) => top + 9 * sin(x * .009 + 1) + 5 * noise(x * .02, 3) - 10 * exp(-pow((x - HX - HWd * HS * .5) / (120 * HS), 2));
      // 煙と小屋
      g.fillStyle = '#f2f8fb'; for (let i = 0; i < 6; i++){ const a = mod(T * .22 + i / 6, 1); g.globalAlpha = .75 * sin(PI * min(1, a * 1.1)); g.beginPath(); g.arc(HX + 163 * HS + 16 * sin(a * 5 + T * .4) * a + a * 26, hy + 12 * HS - a * 74 * (nar ? .8 : 1), (5 + a * 13) * HS, 0, TAU); g.fill(); } g.globalAlpha = 1; g.drawImage(hut, HX, hy, HWd * HS, HHt * HS);
      // 雪：下から積もり、そのまま便箋になる
      g.fillStyle = '#a9cbdb'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, surf(x) - 3); g.lineTo(w, h); g.fill(); g.fillStyle = '#f8fbfc'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, surf(x)); g.lineTo(w, h); g.fill();
      g.fillStyle = '#ffffff'; for (const [x, y, s, v, a] of FL){ const Y = mod(y + T * v, h), X = mod(x + 14 * sin(T * .5 + a), w); if (Y > surf(X)) continue; g.beginPath(); g.arc(X, Y, s, 0, TAU); g.fill(); }
      // 見出しの行
      const hf = S.cur ? 1 - pr(p, .1, .35) : pr(p, 1.6, .5); hd.forEach((e, i) => { e.style.opacity = i === 1 ? 0 : p > 20 ? +!S.cur : hf; });
      // 罫線：言葉の下線になる
      const lit = nar ? 1.2 : 1.6; M.forEach((m) => { const v = m.v, c = v[6]; g.fillStyle = `rgb(${IN.map((a, i) => round(lerp(a, RD[i], c))).join()})`; g.globalAlpha = lerp(.55, 1, c); g.fillRect(v[3], v[5], v[4], lerp(lit, lit + .6, c)); }); g.globalAlpha = 1;
      M.forEach((m, i) => { const v = m.v, up = m.k > 0 && m.k < 1 ? sin(PI * m.k) : 0; fly[i].style.transform = `translate(${v[0].toFixed(2)}px, ${(v[1] - up * 16).toFixed(2)}px) scale(${(v[2] * (1 + up * .12)).toFixed(4)}) translate(0, -50%)`; fly[i].style.color = `rgb(${IN.map((a, k) => round(lerp(a, RD[k], v[6]))).join()})`; });
      // 「気温」は、見出しから最初の文へ
      { const k = S.cur ? pr(p, .35, .95, ease.inOutCubic) : 1 - pr(p, .5, .95, ease.inOutCubic), kk = p > 20 ? S.cur : k, s0 = nar ? .8 : 14 / 23; hw.style.transform = `translate(${((HA[0] - HB[0]) * (1 - kk)).toFixed(2)}px, ${((HA[1] + HA[3] / 2 - HB[1] - HB[3] / 2) * (1 - kk)).toFixed(2)}px) scale(${lerp(s0, 1, kk).toFixed(3)})`; }
      // つなぎの言葉：その行の言葉が着いたら、1字ずつ書かれる
      words.forEach((l, i) => { const t0 = nar ? 2.1 + i * .5 : .35 + i * .6 + 1.05; l.forEach((e, k) => { e.style.opacity = p > 20 ? S.cur : S.cur ? pr(p, t0 + k * .026, .22) : 1 - pr(p, 0, .3); }); });
    };
  }, { seq:[[3, 1]], still:12 }),
};
