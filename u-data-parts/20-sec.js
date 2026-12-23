/* ---------- 1秒 ---------- 4つの帯が、本当の1秒で、本当の距離の割合だけのびる */
IT.sec = { name:'ほんとうの1秒：歩く人・走る人・新幹線・音が、同時に走り出す', en:'One Real Second', h:540, wide:true, tags:['長さ', '速さ', '実際の時間', '本当の数字'],
  init:(el) => data(el, 'sec', 3.4, `
    <h3><b>1</b>秒<span class="${P}-sr">で進む距離くらべ</span></h3>
    <p class="tt" aria-hidden="true">1秒で進む距離</p>
    <p class="${P}-sr">同じ縮尺でくらべると、1秒で、歩く人は1.3メートル、100メートル走の世界記録は平均で10.4メートル、新幹線は89メートル、音は340メートル進みます。</p>
    <ul>${[['歩く人<small>1分80m</small>', '1.3'], ['走る人<small><i>100m</i><i>世界記録</i><i>平均の速さ</i></small>', '10.4'], ['新幹線<small><i>時速</i><i>320キロ</i></small>', '89'], ['音<small>気温15℃</small>', '340']].map(([n, v]) => `<li><b>${v}<em>m</em></b><span>${n}</span></li>`).join('')}</ul>
    <p class="lt">光は、もう画面の外。<span class="nb">音の帯を約88万本</span><span class="nb">つないだ先にいます。</span></p>
    <div class="bt"><button type="button">もう1秒</button><button type="button">10倍ゆっくり</button><output aria-hidden="true">0.00秒</output></div>`, (S) => {
    const { g, w, h, nar, $, $$ } = S, C = { bg:'#ff6d1f', ink:'#17120f', w:'#fffaf0' };
    /* 1秒で進むメートル。歩く：1分80m、走る：100m÷9.58秒、新幹線：時速320km、音：気温15℃の空気の中 */
    const M = [80 / 60, 100 / 9.58, 320 / 3.6, 340], x0 = nar ? 0 : 84, k = (nar ? h * .675 : w - x0 - 16) / 340, gap = nar ? 9 : 14, LH = nar ? (w - 26 - gap * 3) / 4 : 88, base = nar ? h - 186 : 0, back = nar ? 36 : x0, px = nar ? (w - LH * 4 - gap * 3) / 2 : 0, py = 34;
    const li = $$('li'), lt = $('.lt'), out = $('output'), one = $('h3'), btn = $$('button');
    li.forEach((e, i) => { if (nar){ e.style.left = px + i * (LH + gap) - 4 + 'px'; e.style.width = LH + 8 + 'px'; e.style.top = base + 41 + 'px'; } else { e.style.top = py + i * (LH + gap) + 'px'; e.style.height = LH + 'px'; e.style.left = x0 + 10 + 'px'; } }); const num = li.map(e => e.querySelector('b').firstChild);
    S.chk = { '1mの画素':k, 長さ:M.map(m => m * k), 比:M.map(m => m / M[0]), 光は音の:299792458 / M[3] };
    let t0 = .7, rate = 1; const start = (r) => { if (S.rm) return; t0 = S.T + .35; rate = r; S.redraw(); }; btn[0].onclick = () => start(1); btn[1].onclick = () => start(.1); S.reset = () => { t0 = .7; rate = 1; }; if (S.rm) btn.forEach(b => b.style.display = 'none');
    /* くつの底（上から見た足あと）。つま先が x。歩く人は幅が広くて横のみぞ、走る人は細くてスパイクの点 */
    const sole = (x, y, l, b, spike) => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x, y - b * .62, x - l * .34, y - b * .62, x - l * .5, y - b * .36); g.bezierCurveTo(x - l * .62, y - b * .22, x - l * .74, y - b * .46, x - l * .88, y - b * .42); g.bezierCurveTo(x - l * 1.04, y - b * .36, x - l * 1.04, y + b * .36, x - l * .88, y + b * .42); g.bezierCurveTo(x - l * .74, y + b * .46, x - l * .62, y + b * .3, x - l * .5, y + b * .4); g.bezierCurveTo(x - l * .34, y + b * .6, x, y + b * .56, x, y); g.strokeStyle = C.bg; g.lineWidth = nar ? 2.4 : 4; g.stroke(); g.fillStyle = C.ink; g.fill(); g.fillStyle = C.bg; g.strokeStyle = C.bg;
      if (spike) for (const [a, c] of [[.12, 0], [.24, -.26], [.24, .26], [.4, -.2], [.4, .2]]){ g.beginPath(); g.arc(x - l * a, y + b * c, nar ? 1.1 : 1.9, 0, TAU); g.fill(); } else for (const a of [.14, .25, .36, .78, .88]) g.fillRect(x - l * a, y - b * .27, nar ? 1.1 : 2, b * .54); };
    /* 長さ L の帯。走り出しの線から出て、先のはしが、進んだ距離。人のくつと新幹線の車体は、線の後ろへも続く */
    const lane = (i, L) => {
      g.save(); if (nar){ g.translate(px + i * (LH + gap), base); g.rotate(-PI / 2); } else g.translate(x0, py + i * (LH + gap)); g.beginPath(); g.rect(-back, 0, L + back, LH); g.clip();
      if (i === 2){   // 新幹線：鼻の先が、進んだ所。車両の継ぎ目は25mごと
        const n = 19 * k, car = 25 * k; g.fillStyle = C.ink; g.beginPath(); g.moveTo(-back, LH * .06); g.lineTo(L - n * 1.7, LH * .06); g.bezierCurveTo(L - n * .9, LH * .1, L - n * .5, LH * .52, L, LH * .8); g.quadraticCurveTo(L + 1, LH * .94, L - n * .3, LH * .94); g.lineTo(-back, LH * .94); g.fill(); g.fillStyle = C.bg; g.fillRect(-back, LH * .72, L - n * .62 + back, 2);
        for (let c = 0; c < 7; c++){ const x1 = L - n * 1.75 - c * car; g.fillStyle = C.w; for (let q = 0; q < 7; q++) g.fillRect(x1 - (q + .8) * car / 8.4, LH * .3, car / 14, LH * .17); g.fillStyle = C.bg; g.fillRect(x1 - car * .985, 0, 1.5, LH * .94); } }
      else { g.fillStyle = i === 3 ? C.w : C.ink; g.fillRect(0, 0, L, LH); if (i === 3){ g.fillStyle = C.bg; for (let x = L - 7, n = 0; x > 0 && x > L - (nar ? 100 : 190); x -= 8 + n * .9, n++) g.fillRect(x, 0, max(.4, 5 - n * .32), LH); } else { const l = nar ? 25 : 48, b = nar ? LH * (i ? .27 : .33) : i ? 21 : 26, st = i ? (nar ? 10 : 35) : (nar ? 8 : 24); sole(L - st, LH * .75, l, b, i); sole(L, LH * .27, l, b, i); } }   // 音の先には、空気のしま
      g.restore(); };
    S.draw = (t) => {
      const u = S.rm && t >= S.end ? 1 : clamp((t - t0) * rate), te = t0 + 1 / rate;
      g.fillStyle = C.bg; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) lane(i, M[i] * k * u);
      const ln = (c, a, b) => { g.fillStyle = c; nar ? g.fillRect(a, base, b - a, 2) : g.fillRect(x0 - 2, a, 2, b - a); }, y2 = (i) => (nar ? px : py) + i * (LH + gap); ln(C.ink, (nar ? px : py) - 8, y2(4) - gap + 8); ln(C.w, y2(2) + LH * .06, y2(2) + LH * .94);   // 4本に通した、走り出しの線
      say(out, u.toFixed(2) + '秒'); one.style.setProperty('--u', (100 - u * 100).toFixed(1) + '%');
      li.forEach((e, i) => { const s = (M[i] * u).toFixed(i < 2 ? 1 : 0); if (num[i].data !== s) num[i].data = s; if (!nar) e.style.transform = `translateX(${i === 3 ? 0 : M[i] * k * u}px)`; }); show(lt, u >= 1 ? pr(t, te + 1, .3) : 0);
    };
  }) };
