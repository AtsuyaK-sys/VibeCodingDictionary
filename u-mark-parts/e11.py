from ed import ed
ed('10-kagi.js',[
("坂の町の、合鍵。</h3>","町の形の、合鍵。</h3>"),
("['坂の町の、', '合鍵。'] : ['坂の町の、合鍵。']","['町の形の、', '合鍵。'] : ['町の形の、合鍵。']"),
("FT = nar ? 84 : 70;","FT = nar ? 116 : 70;"),
("gy = nar ? h - FT - 118 : h - FT - 62","gy = nar ? (h - FT + 28 + (w - 24) * .21 + (w - 20) * .36 + 24) / 2 + HM * k / 2 : h - FT - 62"),
("/* 題字：屋根の後ろから上がる */","/* 題字：屋根のすぐ上の、見えない線から上がる。同じ色の鍵とは重ねない */"),
("g.rect(0, 0, w, KY + 4); g.clip();","g.rect(0, 0, w, gy - HM * k - 10); g.clip(); const TB = nar ? 100 + FS[1] : 40 + FS[0], DY = (gy - HM * k - 10 - (nar ? 28 : 40)) * (1 - rise);"),
(", Y0 = KY + fs * (nar ? 1.5 : .9); g.font","; g.font"),
("g.fillText(c, x, lerp(Y0, Y1, rise));","g.fillText(c, x, Y1 + DY);"),
(" const TB = nar ? 100 + FS[1] : 40 + FS[0], DY ="," const DY ="),
("""    /* しるし1個。ox,oy は山のはじまりの地面 */
    const key = (g, ox, oy, s, fg, bg, q = 1) => { g.save(); g.translate(ox, oy); g.scale(s, s); g.fillStyle = fg; bow(g); body(g); g.fill(); g.fillStyle = bg; if (q > 0) holes(g, q); g.fillRect(8, BASE - 13, L - 70, 4.5); g.restore(); };
""","""    /* 小さく使う時のしるし：家を4軒にへらし、窓を大きくする。ox,oy は山のはじまりの地面 */
    const SB = [[128, [[0, 70], [.5, 122], [1, 70]]], [112, [[0, 92], [.22, 92], [.22, 124], [.5, 124], [.5, 92], [1, 92]]], [140, [[0, 78], [.5, 138], [1, 78]]], [112, [[0, 84], [1, 84]]]];
    const key = (g, ox, oy, s, fg, bg) => { const gp = (X - SB.reduce((a, b) => a + b[0], 0)) / 5; g.save(); g.translate(ox, oy); g.scale(s, s); g.fillStyle = fg; bow(g); g.beginPath(); g.moveTo(0, BASE); g.lineTo(0, -16); let x = 0; const ws = []; for (const [bw, r] of SB){ x += gp; g.lineTo(x, -16); for (const [a, y] of r) g.lineTo(x + a * bw, -y); g.lineTo(x + bw, -16); ws.push(x + bw / 2); x += bw; } g.lineTo(X + 4, -16); g.lineTo(L, BASE - 8); g.lineTo(L - 12, BASE); g.closePath(); g.fill(); g.fillStyle = bg; for (const c of ws) g.fillRect(c - 17, -62, 34, 34); g.restore(); };
"""),
("const s2 = (nar ? 92 : 142) / TOT; key(g, (nar ? 14 : 34) + (BOW * 2 + SH) * s2, h - (nar ? 57 : 26), s2, C.wh, C.dk, 0);","const s2 = (nar ? 96 : 142) / TOT; key(g, (nar ? 14 : 34) + (BOW * 2 + SH) * s2, h - (nar ? 78 : 26), s2, C.wh, C.dk);"),
])
ed('10-kagi.css',[
(".ft{ height:84px; padding:0 14px 0 14px; display:block; padding-top:42px; }",".ft{ height:116px; padding:66px 14px 0; display:block; }"),
("right:14px; top:8px; font-size:17px;","right:14px; top:22px; font-size:18px;"),
("font-size:min(12.5px, 4.4vw);","font-size:min(12.5px, 4.4vw);"),
(".mx-play{ top:226px; left:14px; }",".mx-play{ top:auto; bottom:128px; left:14px; }"),
])
ed('11-kagi-text.js',[
("最後に屋根の後ろから題字が上がり、","最後に、屋根のすぐ上から題字が上がり、"),
("下の帯の142pxのしるしは、窓を消し、色を逆にした物","下の帯の142pxのしるしは、描き分けた別の形。家を7軒から4軒にへらし、窓を約2.6倍の大きさにして、色を逆にする"),
("坂の多い町にある、小さな合鍵店の","小さな町にある合鍵店の"),
("下から約7割の所に、画面の幅の91%の鍵。","画面の下寄りに、幅の91%の鍵。"),
("白く逆にした小さなロゴ（142px。窓は消す）","白く逆にした小さなロゴ（142px。家を4軒にへらし、窓を大きくした別の形）"),
("題字「坂の町の、合鍵。」（太さ900のゴシック、画面の幅の13%）が、屋根の後ろから上がって、上の余白に止まる。","題字「町の形の、合鍵。」（太さ900のゴシック、画面の幅の13%）が、いちばん高い屋根のすぐ上の、見えない線から上がって、上の余白に止まる。題字と鍵は同じ色なので、通る間も重ねない。"),
("題字は「坂の町の、」と、","題字は「町の形の、」と、"),
])
