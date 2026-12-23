/* ---------- 点字 ---------- 白い紙の浮き出しは、点1つぶんの高さから、光と影を1画素ずつ計算した絵 */
IT.tenji = { name:'まっ白な紙の点字を、指が読んでいく', en:'Braille, Read by a Fingertip', h:540, wide:true, tags:['点字', '白', '浮き出し', '光と影'],
  desc:'何も書いていないように見える白い紙に、横から低い光が当たると、大きな点が浮かび上がります。指の輪が左から右へなぞると、ふれた点だけが温かい色になり、下に、かなが1つずつ出ます。「が」は、にごりの点が「か」より先に来るので、あとから来た「か」の上に点が飛び乗ります。つまみを動かすと、自分の指の速さで読めます。美術館・図書館の案内、さわって分かる展示の画面に。',
  init:(el) => type(el, 'tenji', 9.4, `
    <div class="top"><b>さわる手紙展</b><span>点字図書室ほたる　6月6日（日）まで</span></div>
    <p class="mx-u-type-sr">大きな点字で「てがみ」と書いてあります。て、にごりの点、か、み、の4ますです。</p>
    <div aria-hidden="true">${['て', '゛', 'か', 'み', 'が'].map(c => `<span class="kana">${c}</span>`).join('')}${['1・2・3・4・5の点', '5の点（にごる）', '1・6の点', '1・2・3・5・6の点'].map(c => `<span class="num">${c}</span>`).join('')}</div>
    <div class="sl"><label for="mx-u-type-finger">指の位置</label><input id="mx-u-type-finger" type="range" min="0" max="100" step="1" value="0"></div>`, (S) => {
    const { g, w, h, nar, dpr } = S, D = max(1, dpr), CELLS = [[1, 2, 3, 4, 5], [5], [1, 6], [1, 2, 3, 5, 6]], RED = [214, 74, 44];
    const p = nar ? w / 10.2 : min(w / 10.4, h * .168), CW = 2.45 * p, LW = CW * 3 + p, X0 = (w - LW) / 2, Y0 = nar ? h * .37 : h * .245, R = p * .335, KF = nar ? p * 1.8 : p * .95, KY = Y0 + 2 * p + (nar ? 74 : p * 1.12);
    const kana = S.$$('.kana'), num = S.$$('.num'), sl = S.$('input'), cx = (i) => X0 + CW * i + p / 2, dots = CELLS.flatMap((c, i) => c.map(n => ({ i, x:X0 + CW * i + (n > 3 ? p : 0), y:Y0 + (n - 1) % 3 * p })));
    /* 点1つの光と影。光は左上から。高さ e（度）が低いほど、影が長く、明るい側と暗い側の差が大きい */
    const Z = nar ? 2.1 : 1, SR = ceil(R * 4.6 * Z * D), HT = .34, hgt = (x, y) => { const d = hypot(x, y) / 1.22; return d >= 1 ? 0 : HT * (.5 + .5 * cos(PI * pow(d, 1.35))); };
    const shot = (e) => { const c = document.createElement('canvas'); c.width = c.height = SR; const k = c.getContext('2d'), im = k.createImageData(SR, SR), el = e * PI / 180, L = [-cos(el) * .82, -cos(el) * .57, sin(el)], tn = Math.tan(el);
      for (let j = 0; j < SR; j++) for (let i = 0; i < SR; i++){ const x = (i / SR - .5) * 4.6, y = (j / SR - .5) * 4.6, z = hgt(x, y), q = .03, nx = (hgt(x - q, y) - hgt(x + q, y)) / (2 * q), ny = (hgt(x, y - q) - hgt(x, y + q)) / (2 * q), nl = hypot(nx, ny, 1); let lit = max(0, (nx * L[0] + ny * L[1] + L[2]) / nl) / L[2], sh = 1;
        for (let s = .05; s < 2.6; s += .06){ const d = hgt(x + L[0] / cos(el) * s, y + L[1] / cos(el) * s) - z - s * tn; if (d > 0) sh = min(sh, clamp(1 - d / (.05 + s * .075))); }
        const v = lerp(1, min(lit, 2.2) * (.12 + .88 * sh), .7), o = (j * SR + i) * 4; if (v < 1){ im.data[o] = 58; im.data[o + 1] = 50; im.data[o + 2] = 44; im.data[o + 3] = 255 * (1 - v) * .92; } else { im.data[o] = 255; im.data[o + 1] = 253; im.data[o + 2] = 246; im.data[o + 3] = 255 * min(1, (v - 1) * 1.5); } }
      k.putImageData(im, 0, 0); return c; };
    const EL = [86, 70, 56, 45, 36, 29, 24, 20], sp = EL.map(shot);
    const fiber = sheet(w, h, D, (c) => { const r = rng(12); for (let i = 0; i < w * h / 60; i++){ const x = r() * w, y = r() * h, a = r() * TAU, l = 2 + r() * 7; c.strokeStyle = r() < .5 ? `rgba(120,110,95,${.09 * r()})` : `rgba(255,255,255,${.5 * r()})`; c.lineWidth = .7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a) * l * .5 + 1, y + sin(a) * l * .5, x + cos(a) * l, y + sin(a) * l); c.stroke(); } });
    kana.forEach(e => { e.style.fontSize = KF + 'px'; });
    let auto = true, fx = 0, reach = -1; sl.oninput = () => { auto = false; fx = sl.value / 100; reach = max(reach, fx); if (S.rm){ S.T = max(S.T, S.end); S.redraw(); } }; S.reset = () => { auto = true; fx = 0; reach = -1; };
    const FX = (k) => lerp(X0 - p * 1.5, X0 + LW + p * 1.5, k);
    S.tick = (dt, T) => { if (auto){ fx = pr(T, 2.5, 5.2, (v) => lerp(v, ease.inOutSine(v), .5)); reach = max(reach, T < 2.5 ? -1 : fx); if (round(fx * 100) !== +sl.value) sl.value = round(fx * 100); } };
    S.draw = (T) => {
      const li = pr(T, .3, 1.9, ease.inOutSine) * (EL.length - 1.001), a = floor(li), f = li - a, low = li / (EL.length - 1);
      g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w * .12, -h * .2, 10, w * .2, 0, w * 1.05); gr.addColorStop(0, `rgba(255,255,252,${.95 * low})`); gr.addColorStop(1, `rgba(150,138,120,${.17 * low})`); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.drawImage(fiber, 0, 0, w, h);
      const F = FX(fx), FY = Y0 + p, seen = FX(reach), on = auto ? pr(T, 2.3, .3) * (1 - pr(T, 7.7, .5)) : 1;
      // せまい画面：読んでいる間は寄って、指について紙が動く。読み終わると引く
      const z = nar && auto ? 1 + (Z - 1) * pr(T, .3, 1.4, ease.inOutCubic) * (1 - pr(T, 7.4, 1.1, ease.inOutCubic)) : 1, zx = (z - 1) / (Z - 1 || 1), fc = lerp(w / 2, clamp(F, X0 + p * .6, X0 + LW - p * .6), zx);
      g.save(); g.translate(w / 2, FY); g.scale(z, z); g.translate(-fc, -FY);
      const vis = lerp(.1, 1, sm(0, .4, low)), S0 = R * 4.6; for (const d of dots){ const near = on * clamp(1.25 - abs(d.x - F) / (p * .8)), was = d.x < seen ? .22 : 0, hot = max(near, was);
        g.globalAlpha = vis; g.drawImage(sp[a], d.x - S0 / 2, d.y - S0 / 2, S0, S0); if (f > .01){ g.globalAlpha = f * vis; g.drawImage(sp[a + 1], d.x - S0 / 2, d.y - S0 / 2, S0, S0); }
        if (hot > .01){ g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; const q = g.createRadialGradient(d.x, d.y, R * .2, d.x, d.y, R * 1.2); q.addColorStop(0, `rgba(${RED},${hot * .9})`); q.addColorStop(.62, `rgba(${RED},${hot * .78})`); q.addColorStop(1, `rgba(${RED},0)`); g.fillStyle = q; g.beginPath(); g.arc(d.x, d.y, R * 1.2, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; } }
      g.globalAlpha = on; g.strokeStyle = `rgb(${RED})`; g.lineWidth = 2.5 / z; g.beginPath(); g.ellipse(F, FY, p * .82, p * 1.5, 0, 0, TAU); g.stroke(); g.restore(); g.globalAlpha = 1;
      // かな：指がますのまん中を過ぎると出る。にごりは、「か」が出た時に、上へ飛び乗る
      const show = CELLS.map((_, i) => sm(cx(i) - p * .15, cx(i) + p * .75, seen)), j = sm(.25, 1, show[2]), kx = (i) => lerp(cx(i), w / 2 + (cx(i) - fc) * z, zx), ky = lerp(KY, FY + p * z * 1 + 74, zx);
      [0, 1, 2, 3].forEach(i => { const v = show[i]; if (i === 1){ put(kana[1], lerp(kx(1), kx(2) + KF * .02, j), ky + (KF * .12) * (1 - j) - 4 * j * (1 - j) * KF * .8, j >= 1 ? 0 : v); } else put(kana[i], kx(i), ky + (1 - v) * 12, i === 2 && j >= 1 ? 0 : v); });
      put(kana[4], kx(2), ky, j >= 1 ? 1 : 0); num.forEach((e, i) => { const y = ky + KF * .72; put(e, clamp(kx(i), 56, w - 56), y, show[i] * (nar ? sm(.7, 1, zx) * sm(w * .42, w * .3, abs(kx(i) - w / 2)) : 1)); });
    };
  }),
};
