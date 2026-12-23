/* ---------- 点字 ---------- 白い紙の浮き出しは、点1つぶんの高さから、光と影を1画素ずつ計算した絵 */
IT.tenji = { name:'まっ白な紙の点字を、指が読んでいく', en:'Braille, Read by a Fingertip', h:570, wide:true, tags:['点字', '白', '浮き出し', '光と影'],
  desc:'何も書いていないように見える白い紙に、横から低い光が当たると、大きな点が浮かび上がります。指先の丸が左から右へなぞると、ふれた点だけが温かい色になり、下に、かなが1つずつ出ます。「が」は、にごりの点が「か」より先に来るので、あとから来た「か」の上に点が飛び乗ります。つまみを動かすと、自分の指の速さで読めます。美術館・図書館の案内、さわって分かる展示の画面に。',
  init:(el) => type(el, 'tenji', 9.4, `
    <div class="top"><b>さわる手紙展</b><span>点字図書室ほたる　6月6日（日）まで</span></div>
    <p class="mx-u-type-sr">大きな点字で「てがみ」と書いてあります。て、にごりの点、か、み、の4ますです。</p>
    <div aria-hidden="true">${['て', '゛', 'か', 'み', 'が'].map(c => `<span class="kana">${c}</span>`).join('')}${['1・2・3・4・5の点', '5の点（にごる）', '1・6の点', '1・2・3・5・6の点'].map(c => `<span class="num">${c}</span>`).join('')}</div>
    <div class="sl"><label for="mx-u-type-finger">指の位置</label><input id="mx-u-type-finger" type="range" min="0" max="100" step="1" value="0"></div>`, (S) => {
    const { g, w, h, nar, dpr } = S, D = max(1, dpr), CELLS = [[1, 2, 3, 4, 5], [5], [1, 6], [1, 2, 3, 5, 6]], RED = [214, 74, 44];
    const p = nar ? w / 10.2 : min(w / 10.4, h * .168), CW = 2.45 * p, LW = CW * 3 + p, X0 = (w - LW) / 2, Y0 = nar ? h * .33 : h * .235, R = p * .29, KF = nar ? p * 1.8 : p * .95, KY = Y0 + 2 * p + (nar ? 74 : p * 1.12);
    const kana = S.$$('.kana'), num = S.$$('.num'), sl = S.$('input'), cx = (i) => X0 + CW * i + p / 2, dots = CELLS.flatMap((c, i) => c.map(n => ({ i, x:X0 + CW * i + (n > 3 ? p : 0), y:Y0 + (n - 1) % 3 * p })));
    /* 点1つの光と影。光は左上から。高さ e（度）が低いほど、影が長く、明るい側と暗い側の差が大きい */
    const Z = nar ? 1.75 : 1, SR = ceil(R * 4.6 * Z * D), HT = .2, hgt = (x, y) => { const d = hypot(x, y); return d >= 1.1 ? 0 : d > .94 ? HT * .30 * pow((1.1 - d) / .16, 2) : HT * (.30 + .70 * pow(1 - pow(d / .94, 2.4), .62)); };
    const shot = (e) => { const c = document.createElement('canvas'); c.width = c.height = SR; const k = c.getContext('2d'), im = k.createImageData(SR, SR), el = e * PI / 180, L = [-cos(el) * .82, -cos(el) * .57, sin(el)], tn = Math.tan(el);
      for (let j = 0; j < SR; j++) for (let i = 0; i < SR; i++){ const x = (i / SR - .5) * 4.6, y = (j / SR - .5) * 4.6, z = hgt(x, y), q = .03, nx = (hgt(x - q, y) - hgt(x + q, y)) / (2 * q), ny = (hgt(x, y - q) - hgt(x, y + q)) / (2 * q), nl = hypot(nx, ny, 1); let lit = max(0, (nx * L[0] + ny * L[1] + L[2]) / nl) / L[2], sh = 1;
        for (let s = .05; s < 2.6; s += .06){ const d = hgt(x + L[0] / cos(el) * s, y + L[1] / cos(el) * s) - z - s * tn; if (d > 0) sh = min(sh, clamp(1 - d / (.03 + s * .04))); }
        const v = lerp(1, min(lit, 2.2) * (.12 + .88 * sh), .7), o = (j * SR + i) * 4; if (v < 1){ im.data[o] = 84; im.data[o + 1] = 74; im.data[o + 2] = 64; im.data[o + 3] = 255 * (1 - v) * .74; } else { im.data[o] = 255; im.data[o + 1] = 253; im.data[o + 2] = 246; im.data[o + 3] = 255 * min(1, (v - 1) * 1.5); } }
      k.putImageData(im, 0, 0); return c; };
    const EL = [86, 72, 60, 50, 42, 36, 31, 27], sp = EL.map(shot);
    const fiber = sheet(w, h, D, (c) => { const r = rng(12); for (let i = 0; i < w * h / 60; i++){ const x = r() * w, y = r() * h, a = r() * TAU, l = 2 + r() * 7; c.strokeStyle = r() < .5 ? `rgba(120,110,95,${.09 * r()})` : `rgba(255,255,255,${.5 * r()})`; c.lineWidth = .7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a) * l * .5 + 1, y + sin(a) * l * .5, x + cos(a) * l, y + sin(a) * l); c.stroke(); } });
    kana.forEach(e => { e.style.fontSize = KF + 'px'; });
    let auto = true, fx = 0, reach = -1; sl.oninput = () => { auto = false; fx = sl.value / 100; reach = max(reach, fx); if (S.rm){ S.T = max(S.T, S.end); S.redraw(); } }; S.reset = () => { auto = true; fx = 0; reach = -1; };
    let zk = 0; const seenK = (x) => lerp(1, clamp((min(x, w - x) - KF * .5) / 16), zk);                      // はしで切れるかなは、消しておく
    const FX = (k) => lerp(X0 - p * .2, X0 + LW + p * .2, k);
    S.tick = (dt, T) => { if (auto){ fx = pr(T, 2.5, 5.2, (v) => lerp(v, ease.inOutSine(v), .5)); reach = max(reach, T < 2.5 ? -1 : fx); if (round(fx * 100) !== +sl.value) sl.value = round(fx * 100); } };
    S.draw = (T) => {
      const li = pr(T, .3, 1.9, ease.inOutSine) * (EL.length - 1.001), a = floor(li), f = li - a, low = li / (EL.length - 1);
      g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w * .12, -h * .2, 10, w * .2, 0, w * 1.05); gr.addColorStop(0, `rgba(255,255,252,${.95 * low})`); gr.addColorStop(1, `rgba(150,138,120,${.07 * low})`); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.drawImage(fiber, 0, 0, w, h);
      const F = FX(fx), FY = Y0 + p, seen = FX(reach), on = auto ? pr(T, 2.3, .3) * (1 - pr(T, 7.7, .5)) : 1;
      // せまい画面：読んでいる間は寄って、指について紙が動く。読み終わると引く
      const z = nar && auto ? 1 + (Z - 1) * pr(T, .3, 1.4, ease.inOutCubic) * (1 - pr(T, 7.4, 1.1, ease.inOutCubic)) : 1, zx = zk = (z - 1) / (Z - 1 || 1), fc = lerp(w / 2, clamp(F, X0 + p * .6, X0 + LW - p * .6), zx);
      g.save(); g.translate(w / 2, FY); g.scale(z, z); g.translate(-fc, -FY);
      const vis = lerp(.1, 1, sm(0, .4, low)), S0 = R * 4.6; for (const d of dots){ const near = on * clamp(1.25 - abs(d.x - F) / (p * .8)), was = d.x < seen ? .22 : 0, hot = max(near, was);
        g.globalAlpha = vis; g.drawImage(sp[a], d.x - S0 / 2, d.y - S0 / 2, S0, S0); if (f > .01){ g.globalAlpha = f * vis; g.drawImage(sp[a + 1], d.x - S0 / 2, d.y - S0 / 2, S0, S0); }
        if (hot > .01){ g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; const q = g.createRadialGradient(d.x, d.y, R * .2, d.x, d.y, R * 1.1); q.addColorStop(0, `rgba(${RED},${hot * .9})`); q.addColorStop(.84, `rgba(${RED},${hot * .78})`); q.addColorStop(1, `rgba(${RED},0)`); g.fillStyle = q; g.beginPath(); g.arc(d.x, d.y, R * 1.2, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; } }
      g.globalAlpha = on; g.strokeStyle = `rgb(${RED})`; g.lineWidth = 2.5 / z; g.beginPath(); g.ellipse(F, FY, p * .82, p * 1.5, 0, 0, TAU); g.fillStyle = `rgba(${RED},.13)`; g.fill(); g.stroke(); g.restore(); g.globalAlpha = 1;
      // かな：指がますのまん中を過ぎると出る。にごりは、「か」が出た時に、上へ飛び乗る
      const show = CELLS.map((_, i) => sm(cx(i) - p * .15, cx(i) + p * .75, seen)), j = sm(.25, 1, show[2]), kx = (i) => lerp(cx(i), w / 2 + (cx(i) - fc) * z, zx), ky = lerp(KY, FY + p * z * 1 + 74, zx);
      [0, 1, 2, 3].forEach(i => { const v = show[i]; if (i === 1){ put(kana[1], lerp(kx(1), kx(2) + KF * .02, j), ky + (KF * .12) * (1 - j) - 4 * j * (1 - j) * KF * .8, j >= 1 ? 0 : v * seenK(lerp(kx(1), kx(2) + KF * .02, j))); } else put(kana[i], kx(i), ky + (1 - v) * 12, i === 2 && j >= 1 ? 0 : v * seenK(kx(i))); });
      put(kana[4], kx(2), ky, j >= 1 ? seenK(kx(2)) : 0); num.forEach((e, i) => { const y = ky + KF * .72; const near = sm(.7, 1, zx) * sm(w * .32, w * .2, abs(kx(i) - w / 2)); if (!nar) put(e, clamp(kx(i), 56, w - 56), y, show[i]); else { const o = 1 - zx; put(e, clamp(kx(i) - (i === 1 ? w * .058 * o : 0), 58, w - 58), y + (i % 2) * 20 * o, show[i] * (zx > .5 ? near : sm(.3, 0, zx))); } });      // せまい画面：引いた後は、番号を互いちがいの2段にして、4つとも出す
    };
  }),
  recipe:[['画面', '点字4ますを、画面の幅いっぱいに1行。点と点の間は91px（画面の幅の約10分の1）、ますの間はその2.45倍。下に87pxのかなと、13pxの点の番号。題名は26px、案内は14px'], ['書体', '主役は点字。かなはゴシックの細い方（400）にして、点のかげより目立たせない'], ['色', '白い紙 #fbfaf6、こげ茶の影 #544a40、字 #33322f。色が付くのは、指の朱 #d64a2c だけ。読み終わった点には22%だけ残す'], ['光', '0.3〜2.2秒で、光の高さを86度から27度へ下げる。左上から当てる。点の高さは、点の間の約6%。点は、上が平らに近く、ふちで急に落ちる形。光の当たる側・裏側・落ちる影を1画素ずつ計算し、8段階の絵を先に作って重ね替える'], ['指', '2.5〜7.7秒で、左から右へほぼ同じ速さ。指先の丸い面（朱を13%の薄さでぬる）にふれた点だけが朱になる'], ['かな', '指がますのまん中を過ぎると出る。「゛」はいったん1字ぶんの場所に出て、「か」が出た時に、弧をえがいて上へ乗る'], ['操作', '「指の位置」のつまみは、矢印キーでも動く。動かすと自動の動きをやめる'], ['スマホ', '読んでいる間は1.75倍に寄り、指を中心に紙の方が動く。読み終わると引いて、全体を見せる。点の番号は、読んでいるますの物だけを出し、引いた後は互いちがいの2段で4つとも出す']],
  reduce:'光が当たり、「てがみ」まで読み終わった、9.4秒の1枚で止めます。つまみは使えます。',
  prompt:`点字の展覧会の案内画面を作ってください。白い紙に浮き出た大きな点字「てがみ」を、指が左から右へ読んでいきます。Canvas と HTML で作り、点の光と影は計算して描きます。
・主役：点字4ますを、画面の幅いっぱいに1行。順番は「て」＝1・2・3・4・5の点、「にごり」＝5の点、「か」＝1・6の点、「み」＝1・2・3・5・6の点（点の番号は、左の上から下へ1・2・3、右の上から下へ4・5・6）。にごりは「か」の前のますに置く。左右を逆にしたり、点を足したりしない。
・大きさ：点と点の間は画面の幅の約10分の1。となりのますまでは、その2.45倍。点の直径は、点の間の約6割で、上は平らに近く、ふちで急に落ちる形にする。ぼけた玉に見せない。
・組み方：左上に26pxの題「さわる手紙展」、右上に14pxの案内。点字の下に、87pxの細いゴシックでかな、その下に13pxで点の番号。ほかは白い余白のまま。
・色：紙 #fbfaf6、影 #544a40、字 #33322f。色は指の朱 #d64a2c だけ。
・はじめ（0〜0.3秒）：正面からの光で、点はほとんど見えない。白い紙だけに見える。
・光（0.3〜2.2秒）：左上からの光を、高さ86度から27度へ下げる。点の左上が明るく、右下が暗くなり、ふちのはっきりした短い影が落ちて、紙が裏から打ち出されたように見える。
・指（2.5〜7.7秒）：指先を表す、うすい朱（13%）の丸い面と細いふちが、一定に近い速さで左から右へ動く。中に入った点だけが朱になり、過ぎた点には、うすく色が残る。
・かな：指がますのまん中を過ぎたら、そのますのかなを出す。にごりは「゛」だけ先に出し、「か」が出たら、弧をえがいて上に乗せ、「が」にする。
・操作：下に「指の位置」のつまみ（input の range）を置く。動かすと自動の動きをやめ、つまみの位置に指を置く。
・スマホ：点が小さくなりすぎないよう、読んでいる間は1.75倍に寄って紙を動かし、読み終わったら引いて全体を見せる。点の番号は、終わりに4つとも出す（横に並ばないので、互いちがいの2段にする）。
・読み上げ：何という言葉が点字で書いてあるかを、文で伝える。動きを減らす設定では、読み終わった画面で止める。
・入れない物：手や指の絵、点字の下の実線、色のグラデーション。`,
  code:`// 点の高さ（d は中心からの割合）
const 高さ = d => d >= 1.1 ? 0
  : d > 0.94 ? 0.06 * ((1.1 - d) / 0.16) ** 2                      // すそ：紙へつながる細い坂
  : 0.06 + 0.14 * (1 - (d / 0.94) ** 2.4) ** 0.62;               // 上は平ら、ふちで急に落ちる
// 明るさ＝面の向きと光の向きの近さ。平らな紙を1として比べる
const 明るさ = Math.max(0, (nx * Lx + ny * Ly + Lz) / Math.hypot(nx, ny, 1)) / Lz;
// 影：光の方へ少しずつたどり、点の方が高ければ暗くする
for (let s = 0.05; s < 2.6; s += 0.06){
  const 差 = 高さ(光の方へsだけ進んだ所) - z - s * Math.tan(光の高さ);
  if (差 > 0) 影 = Math.min(影, clamp(1 - 差 / (0.03 + s * 0.04)));   // 遠いほど、ぼける
}`,
};
NOTE.tenji = { source:[['日本の点字の一覧（点の番号つき）', 'https://www.asahi-net.or.jp/~AX2S-KMTN/ref/braille_jsyll.html'], ['Wikipedia：日本の点字のしくみ（英語）', 'https://en.wikipedia.org/wiki/Japanese_Braille']], checked:CK, verify:'「て・か・み・にごり」の点の番号と、にごりの点を前のますに置くことは、2つの出典で確かめました。点の大きさ・高さ・間かくの割合は、画面で見やすいように決めた値で、本物の点字の寸法ではありません。本物を作る時は、点字の決まりと、点字を使う人の確認が必要です。' };
