from ed import ed
ed('30-sagi.js',[
("[76], [-30, 64, 2.0, .4], [66, 62, 2.2, .45], [16], [-140, 45, 2.55, .6], [14], [-9, 60, 2.95, .3], [84], [-171, 2.5, 3.3, .4], [84]];","[58], [-54, 58, 2.0, .4], [104, 52, 2.2, .45], [26], [-152, 37, 2.55, .6], [8], [-11, 60, 2.95, .3], [96], [-174, 2.5, 3.2, .4], [128], [-16, 70, 3.4, .3], [58]];"),
("[4], [-62, 8, 2.05, .3], [124, 8, 2.15, .3], [-124, 8, 2.25, .3], [124, 8, 2.35, .3], [-124, 8, 2.45, .3], [70, 8, 2.55, .3]];","[30]];"),
("const y0 = -ROW + 6, SX = B + RC + 12, TS = tan(SL * D), sy = (x) => y0 + 2 + (abs(x) - 26) * TS, Y = (y) => y0 + (y - y0) * q,","const y0 = -ROW + 6, SX = B + RC + 12, TS = tan(SL * D), sy = (x) => y0 + 2 + (abs(x) - 26) * TS, u = min(1, q), Y = (y) => y0 + (y - y0) * max(1, q),"),
("bx = (y) => lag * (y - y0) * q,","bx = (y) => lag * (y - y0),"),
("i === 3 ? lerp(sy(SX - 14) + 4, y, q) : y]","y]"),
("}; g.save(); g.fillStyle = g.strokeStyle = WH;","}; g.save(); if (u < 1){ const yb = lerp(y0 - 20, HM + 24, u); g.beginPath(); g.moveTo(-SX - 60, y0 - 40); g.lineTo(SX + 60, y0 - 40); g.lineTo(SX + 60, yb); g.quadraticCurveTo(0, yb + 26, -SX - 60, yb); g.closePath(); g.clip(); } g.fillStyle = g.strokeStyle = WH;"),
("      if (q > .5){ g.globalAlpha = sm(.5, 1, q); g.strokeStyle = BG; g.lineWidth = 3.2;","      /* 中のハンガーが、うすい青で透ける。首から三角まで、1本の針金のまま見える */\n      g.strokeStyle = '#bccdf6'; g.lineWidth = LW - 2; g.lineCap = 'round'; const hg = [...wire(L.slice(0, 3), PI, 99).reverse(), ...wire(R.slice(0, 3), 0, 99).slice(1)]; stroke(g, hg);\n      { g.strokeStyle = BG; g.lineWidth = 3.2;"),
("for (const y of [14, 54, 94, 134]){","for (const y of [54, 94, 134]){"),
("g.globalAlpha = 1; } g.restore(); };\n    const line","} g.restore(); };\n    const line"),
("wire(plain ? L.slice(0, 5) : L, PI, t)","wire(L, PI, t)"),
("nar ? h - 80 : h * .44, nar ? w * .00064 : .40]","nar ? h - 78 : h * .505, nar ? w * .00076 : .42]"),
("nar ? w * .87 : w * .57 + 52","nar ? w - 14 - w * .105 : w * .57 + 58"),
])
s=open('30-sagi.js',encoding='utf8').read()
a=s.index("      /* 赤い点：いま曲げて"); b=s.index("      nm.forEach((e, i) => { const u = pr")
s=s[:a]+"""      /* 掛け釘は、壁の青。赤い点は、いま曲げている所を指し、最後はシャツの一番上のボタンになる */
      const na = pr(t, 3.6, .3); if (na > 0){ g.fillStyle = '#0c2a78'; g.beginPath(); g.arc(px, py, 10 * k * na, 0, TAU); g.fill(); }
      const tips = []; wire(R, 0, t, tips); const tl = []; wire(L, PI, t, tl); const all = [...tips, ...tl].sort((a, b) => a[0] - b[0]); let c = null; for (const b of all) if (t >= b[0] - .12 && (!c || b[0] > c[0])) c = b;
      const pg = pr(t, 3.85, .75, ease.inOutCubic), rot = (x, y) => { const X = (x - PEG[0]) * k, Y = (y - PEG[1]) * k, C = cos(sw.x), N = sin(sw.x); return [px + X * C - Y * N, py + X * N + Y * C]; }, bt = rot(11 + clamp(lg.x, -.08, .08) * (14 + ROW), 14), c1 = c || all[0], Q = rot(c1[2], c ? c1[3] : 0);
      g.fillStyle = RD; g.beginPath(); g.arc(lerp(Q[0], bt[0], pg), lerp(Q[1], bt[1], pg), lerp(10, 5.5, pg) * k, 0, TAU); g.fill();
      /* 右の小さなしるし：線だけの形 */
      const a = pr(t, 4.9, .5); if (a > 0){ g.save(); g.globalAlpha = a; g.translate(mk[0], mk[1]); g.scale(mk[2], mk[2]); line(g, 99, 16, true); g.restore(); }
"""+s[b:]
open('30-sagi.js','w',encoding='utf8',newline='\n').write(s)
