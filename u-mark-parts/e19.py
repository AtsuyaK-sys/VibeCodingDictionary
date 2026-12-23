from ed import ed
ed('90-yaki.js',[
("三秒で、魚になる。","3秒で、魚になる。"),
("TOP = nar ? 26 : 20","TOP = nar ? 54 : 27"),
("else { const d = OUT[i] * (.75 + .6 * gr); a = max(","else if (n === 2){ const d = OUT[i] / q / (.55 + 1.15 * noise(u * .045, v * .11, 61) + .5 * (noise(u * .02, v * .5, 7) - .5)), blk = 1 - sm(2.2, 6.2, d), br = 1 - sm(5.5, 10.5, d), tan = exp(-d / 7.5); a = max(blk, .80 * br, .62 * tan - .06); b = max(blk * .95, .34 * br); }\n        else { const d = OUT[i] * (.75 + .6 * gr); a = max("),
("[.12, .34, .62][n]","[.12, .34][n]"),
("b = n === 2 ? .85 * exp(-pow(d / sp, 2)) : .3 * exp(-d / sp);","b = .3 * exp(-d / sp);"),
("sp = [.55, 1.25, 6][n] * q, halo = [2, 5, 9][n] * q;","sp = [.55, 1.25, 1][n] * q, halo = [2, 5, 1][n] * q;"),
("外は時間の分だけにじむ */","外は時間の分だけにじむ。6秒は、黒 → こげ茶 → 茶の段で、ふちから不ぞろいに広がる */"),
("l.addColorStop(0, '#ff8a2e'); l.addColorStop(.45, '#f0481a'); l.addColorStop(1, '#a81c0c');","l.addColorStop(0, '#d9581c'); l.addColorStop(.45, '#b8340f'); l.addColorStop(1, '#6e1408');"),
("glow = blurred('#ff6a1c', 15, 2);","glow = blurred('#ff6a1c', 13, 1), hole = sheet(W, H, 1, (g) => { g.scale(q, q); g.translate(PAD, PAD); g.fillStyle = 'rgba(52,20,6,.86)'; g.fill(new Path2D(BODY)); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; g.drawImage(mask, 0, 0); });   // 鉄のすき間：かげになった板が見える"),
("oy = -li * (h * .95) - z * 9, X = x0 - dw * (sc - 1) / 2, Y = y0 - dh * (sc - 1) / 2 + oy;","oy = -li * (h * .95) - z * 3, X = x0 - dw * (sc - 1) / 2, Y = y0 - dh * (sc - 1) * lerp(.14, .5, li) + oy;"),
("g.drawImage(iron, X, Y, dw * sc, dh * sc); }","g.drawImage(hole, X, Y, dw * sc, dh * sc); g.drawImage(iron, X, Y, dw * sc, dh * sc); }"),
])
ed('90-yaki.css',[("bottom:72px; font-size:min(30px, 8.5vw);","bottom:98px; font-size:min(32px, 9vw);"),("right:auto; bottom:18px; font-size:13px;","right:auto; bottom:40px; font-size:13px;"),("right:14px; bottom:122px;","right:14px; bottom:150px;")])
ed('91-yaki-text.js',[
("三秒で、魚になる。","3秒で、魚になる。"),
("6秒は約6px外まで黒い。横の木目にそって、少しのびる","6秒は約2〜6px外まで黒く、その外にこげ茶、うすい茶の段が続く（約10〜15px）。広がり方は、場所ごとに変える"),
("焼けた鉄 #ff8a2e〜#a81c0c","焼けた鉄 #d9581c〜#6e1408"),
("赤く焼けた魚形の鉄が3つ、板の少し上に浮いて、かげを落としている。","赤く焼けた魚形の鉄が3つ、板の少し上に浮いて、かげを落としている。すき間には、かげになった板が見えていて、しるしの柄が読める。"),
("6秒＝ほぼ黒。外へ約6pxにじみ、波線がほとんどふさがる。「つぶれた」。","6秒＝ほぼ黒。ふちから外へ、黒、こげ茶、うすい茶の順に、場所ごとにちがう幅でにじみ、波線がほとんどふさがる。「つぶれた」。"),
("・焦げは木目にそって、横へ少しのばす。","・にじみは、ゆるいむらで不ぞろいにする。横一方向に細かくのばすと、写真のぶれに見えるので、しない。"),
("const spread = [0.55, 1.25, 6];               // 1秒・3秒・6秒で、にじむ広さ（px）","const spread = [0.55, 1.25, 4];               // 1秒・3秒・6秒で、にじむ広さ（px）"),
("  const grain = noise(p.x * .03, p.y * .75);  // 横に長い木目\n  const d = p.distance * (.75 + .6 * grain);  // 木目にそって、のびたり縮んだり","  const uneven = noise(p.x * .045, p.y * .11); // ゆるいむら。横に少し長い\n  const d = p.distance / (.55 + 1.15 * uneven); // 場所ごとに、広がり方を変える"),
("core[n] * (1 - .1 * grain)","core[n] * (1 - .1 * uneven)"),
("  setAlpha(p, a);","  setAlpha(p, a);                             // 6秒は、この外に茶色の段を2つ足す\n  // "),
])
