/* ---------- ファスナーのお知らせ ---------- 左の黄色いページと右の緑のページは、どちらも5つの帯。ファスナーが下りた所から、黄色の帯がやせて、できたすき間へ緑の帯が入る */
const ZP = [['<ruby>台風<rt>たいふう</rt></ruby>が <ruby>来<rt>き</rt></ruby>ます。', '大型の台風9号が接近しています。'],
  ['<ruby>今日<rt>きょう</rt></ruby>の <ruby>夜<rt>よる</rt></ruby>、<ruby>雨<rt>あめ</rt></ruby>と <ruby>風<rt>かぜ</rt></ruby>が <ruby>強<rt>つよ</rt></ruby>く なります。', '今夜半にかけて、暴風雨となるおそれがあります。'],
  ['<ruby>川<rt>かわ</rt></ruby>の <ruby>近<rt>ちか</rt></ruby>くは、とても <ruby>危<rt>あぶ</rt></ruby>ないです。', '河川の増水や氾濫に厳重に警戒してください。'],
  ['<ruby>高<rt>たか</rt></ruby>い ところへ <ruby>逃<rt>に</rt></ruby>げて ください。', '高台または上階へ、速やかに避難してください。'],
  ['<ruby>小学校<rt>しょうがっこう</rt></ruby>で <ruby>寝<rt>ね</rt></ruby>る ことが できます。', '市立小学校に避難所を開設しました。']];
IT.zip = { name:'2つのお知らせを、ファスナーで1文ずつかみ合わせる', en:'Zipping Two Notices Together', h:590, wide:true, tags:['対訳', 'やさしい日本語', '絵文字のような図', 'つまみで操作'],
  desc:'台風のお知らせを、やさしい日本語（黄）と、いつもの書き方（緑）で並べた画面。ファスナーを下ろすと、緑の文が、同じ意味の黄色の文のすぐ下へ1つずつ入ります。離れていた2ページが1文ごとの組になり、空いた右半分には、文を読まなくても分かる絵が現れます。市役所や学校のお知らせ、外国語とのならべ書き、専門の言葉と言いかえを見くらべるページに。',
  init:(el) => lay(el, 'zip', `
    <div class="bar"><b class="ttl">台風のお知らせ</b><p class="lg"><span class="y">やさしい日本語</span><span class="g">いつもの書き方</span></p><label><span>文をかみ合わせる</span><input type="range" min="0" max="100" value="0" step="1"></label></div>
    <div class="rows">${ZP.map(([a, b]) => `<p class="ya">${a}</p><p class="ga">${b}</p>`).join('')}</div>`, (S) => {
    const { g, w, h, nar } = S, ya = S.$$('.ya'), ga = S.$$('.ga'), inp = S.$('input'), bar = S.$('.bar'), Y0 = bar.offsetHeight, RH = (h - Y0) / 5, HW = round(w / 2), Q = nar ? .5 : .57, YE = '#ffd21f', GR = '#0f4c4a', BK = '#141414';
    let z = 0, from = 0, p = 99, dur = 4.6; const show = () => { const v = round(z * 100); if (+inp.value !== v) inp.value = v; inp.setAttribute('aria-valuetext', z < .02 ? '2ページに分かれている' : z > .98 ? '5つの文が、ぜんぶかみ合った' : `${ZP.filter((_, i) => K(i) > .9).length}つの文がかみ合った`); };
    const K = (i) => clamp((z * 6 - i) / 2);
    S.go = (i) => { from = z; p = 0; };
    inp.addEventListener('input', () => { S.user = true; z = +inp.value / 100; p = 99; show(); S.redraw(); });
    S.tick = (dt) => { if (S.user || p > dur) return; p += dt; z = lerp(from, S.cur, ease.inOutSine(clamp(p / dur))); show(); };
    const man = (x, y, s, o = {}) => { g.save(); g.translate(x, y); g.scale(s * (o.f || 1), s); if (o.r) g.rotate(o.r); g.strokeStyle = g.fillStyle = o.c || BK; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 11; const L = (...q) => { g.beginPath(); q.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); }, t = o.t || 0, a = sin(t) * 13; g.beginPath(); g.arc(5, -70, 9.5, 0, TAU); g.fill(); g.lineWidth = 15; L([2, -50], [-3, -29]); g.lineWidth = 9; L([-3, -26], [6 + a * .6, -14], [a * 1.2, 0]); L([-3, -26], [4 - a * .6, -14], [-a * 1.2 - 3, 0]); g.lineWidth = 7; L([2, -51], [10 - a * .7, -40], [19 - a * .5, -46]); L([2, -51], [-8 + a * .6, -40], [-4 + a * .8, -30]); g.restore(); };
    /* 右の絵：1文に1段。上の空から、下の学校まで1枚でつながる */
    const art = (T) => {
      const X = HW, W = w - HW, u = nar ? W / 190 : W / 475, cx = X + W / 2; g.save(); g.beginPath(); g.rect(X, Y0, W, h - Y0); g.clip(); g.fillStyle = '#fff'; g.fillRect(X, Y0, W, h - Y0);
      const y1 = Y0 + RH, y2 = y1 + RH, y3 = y2 + RH, y4 = y3 + RH;
      // 1 台風
      { const R = min(RH * .92, W * .42), sx = X + W * (nar ? .5 : .66), sy = Y0 + RH * (nar ? .55 : .74); g.save(); g.translate(sx, sy); g.rotate(-T * .5); g.fillStyle = GR; for (let k = 0; k < 2; k++){ g.rotate(PI); g.beginPath(); g.arc(0, 0, R * .5, PI, TAU); g.bezierCurveTo(R * .56, R * .5, R * .1, R * .92, -R * .55, R * .86); g.bezierCurveTo(-R * .1, R * .72, R * .02, R * .5, 0, R * .3); g.fill(); } g.beginPath(); g.arc(0, 0, R * .5, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, R * .17, 0, TAU); g.fill(); g.restore(); }
      // 2 雨と風
      g.strokeStyle = BK; g.lineWidth = nar ? 4 : 7; g.lineCap = 'round'; const gap = nar ? 26 : 44; for (let i = -2; i < W / gap + 4; i++) for (let j = 0; j < 2; j++){ const q = mod(T * 1.1 + i * .37 + j * .5, 1), yy = y1 + RH * .16 + q * RH * .98, xx = X + i * gap + j * gap * .5 - q * RH * .42 + RH * .2, l = RH * .2; if (yy > y2 + RH * .1) continue; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - l * .43, yy + l); g.stroke(); }
      // 3 川：高い波が、右から左へ
      { const wave = (yy, a, s, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(X, y3 + 2); for (let x = 0; x <= W + 6; x += 6) g.lineTo(X + x, yy + a * (abs(sin(x / (46 * max(u, .55)) + s)) - 1) * -1); g.lineTo(X + W, y3 + 2); g.fill(); }; wave(y2 + RH * .34, RH * .17, T * .8, GR); g.strokeStyle = '#fff'; g.lineWidth = nar ? 3 : 5; for (let k = 0; k < 2; k++){ g.beginPath(); for (let x = -6; x <= W + 6; x += 6){ const yy = y2 + RH * (.68 + k * .17) + RH * .05 * sin(x / (24 * max(u, .55)) + T * (1.4 + k * .3)); x < 0 ? g.moveTo(X + x, yy) : g.lineTo(X + x, yy); } g.stroke(); }
        const s = RH * (nar ? .3 : .42), tx = X + W * (nar ? .6 : .2), ty = y2 + RH * .46 + sin(T * 1.6) * 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(tx, ty - s); g.lineTo(tx + s * 1.1, ty + s * .85); g.lineTo(tx - s * 1.1, ty + s * .85); g.closePath(); g.fillStyle = YE; g.strokeStyle = BK; g.lineWidth = s * .2; g.stroke(); g.fill(); g.fillStyle = BK; g.beginPath(); g.roundRect(tx - s * .1, ty - s * .36, s * .2, s * .68, s * .1); g.fill(); g.beginPath(); g.arc(tx, ty + s * .56, s * .13, 0, TAU); g.fill(); }
      // 4 高い所へ
      { const hy = (x) => y4 - RH * (.06 + (nar ? .5 : .4) * sm(.08, .92, x)); g.fillStyle = YE; g.beginPath(); g.moveTo(X, y4 + 2); for (let i = 0; i <= 40; i++) g.lineTo(X + W * i / 40, hy(i / 40)); g.lineTo(X + W, y4 + 2); g.fill(); const s = RH / (nar ? 190 : 150); (nar ? [.2, .52, .82] : [.16, .37, .57, .78]).forEach((q, i) => { const k = q + .02 * sin(T * .7 + i); man(X + W * k, hy(k) + 2, s * [1, .72, 1, .9][i], { t:T * 6 + i * 1.7 }); }); }
      // 5 学校で寝る
      { g.fillStyle = BK; g.fillRect(X, y4, W, h - y4); const a = X + W * .06, b = X + W * .94, t = y4 + RH * .16; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(a - W * .03, t + RH * .16); g.lineTo(cx, t - RH * .12); g.lineTo(b + W * .03, t + RH * .16); g.lineTo(b, t + RH * .16); g.lineTo(b, h); g.lineTo(a, h); g.lineTo(a, t + RH * .16); g.fill(); g.fillStyle = GR; const n = nar ? 1 : 2, bw = (b - a) / n; for (let i = 0; i < n; i++){ const x = a + bw * i + bw * .1, y = h - RH * .16, L = bw * .8; g.strokeStyle = BK; g.lineWidth = nar ? 4 : 6; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + L, y + 4); g.stroke(); g.fillStyle = BK; g.beginPath(); g.arc(x + L * .12, y - RH * .13, RH * .095, 0, TAU); g.fill(); g.fillStyle = i ? GR : YE; const br = RH * .012 * sin(T * 1.8 + i); g.beginPath(); g.moveTo(x + L * .23, y); g.lineTo(x + L * .23, y - RH * .17 - br); g.quadraticCurveTo(x + L * .5, y - RH * .27 - br * 2, x + L, y - RH * .1); g.lineTo(x + L, y); g.closePath(); g.fill(); } }
      g.restore(); };
    S.draw = (T) => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); if (z > .001) art(T);
      ZP.forEach((_, i) => { const k = K(i), a = ease.inOutCubic(clamp(k / .42)), b = ease.inOutCubic(clamp((k - .34) / .66)), y = Y0 + RH * i, yh = lerp(RH, RH * Q, a), gh = lerp(RH, RH * (1 - Q), a), gy = y + lerp(0, RH * Q, a), gx = lerp(HW, 0, b);
        g.fillStyle = YE; g.fillRect(0, y - .4, HW, yh + .8); g.fillStyle = GR; g.fillRect(gx, gy - .4, lerp(w - HW, HW, b), gh + .8);
        ya[i].style.transform = `translate(0, ${(y - Y0 + yh / 2).toFixed(2)}px) translate(0, -50%)`; ga[i].style.transform = `translate(${(gx + (nar ? 5 : 16) * (1 - b)).toFixed(2)}px, ${(gy - Y0 + gh / 2).toFixed(2)}px) translate(0, -50%)`; if (k <= 0 || k >= 1){ g.fillStyle = 'rgba(0,0,0,.16)'; if (i) g.fillRect(0, y - .5, k >= 1 ? HW : w, 1); } });
      // ファスナーの歯と、つまみ
      const fy = Y0 + clamp(z * 6 / 5.4) * (h - Y0 + 78) - 20, th = nar ? 9 : 11; for (let y = max(Y0, fy) + 4, n = 0; y < h; y += th, n++){ g.fillStyle = BK; g.fillRect(n % 2 ? HW : HW - (nar ? 7 : 10), y, nar ? 7 : 10, th * .62); }
      if (fy < h + 60){ const s = nar ? .7 : 1; g.save(); g.beginPath(); g.rect(0, Y0, w, h); g.clip(); g.translate(HW, fy); g.scale(s, s); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-23, -26); g.lineTo(23, -26); g.lineTo(17, 26); g.lineTo(-17, 26); g.closePath(); g.fill(); g.fillStyle = BK; g.beginPath(); g.moveTo(-19, -22); g.lineTo(19, -22); g.lineTo(13, 22); g.lineTo(-13, 22); g.closePath(); g.fill(); g.rotate(.08 * sin(T * 2.4)); g.strokeStyle = '#fff'; g.lineWidth = 13; g.beginPath(); g.roundRect(-9, 2, 18, 46, 8); g.stroke(); g.strokeStyle = BK; g.lineWidth = 6; g.stroke(); g.restore(); }
    };
    show();
  }, { seq:[[2.4, 1]], still:9 }),
};
