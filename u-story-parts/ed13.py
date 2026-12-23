p='60-nuno.js';s=open(p,encoding='utf8').read()
def R(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b)
R("    const OM = even(","    const BD = even([[0, -194], [66, -194], [110, -190], [110, 0], [112, 206], [66, 208], [0, 210], [-66, 208], [-112, 206], [-110, 0], [-110, -190], [-66, -194]]), SO = [[0, -92], [66, -88], [70, 92], [0, 96], [-70, 92], [-66, -88]];\n    const OM = even(")
R("mixP(KI, OM, k1); const drop","k1 > 0 ? mixP(BD, OM, k1) : KI; const drop")
R("      /* 布 */\n","""      /* ほどいた両そで：外れて、落ちていく */
      if (k1 > 0 && T < 4){ const u = T - 2.3; for (const q of [-1, 1]){ g.save(); g.translate(q * (180 + 60 * u), -92 + 30 * u + 330 * u * u); g.rotate(q * (.1 + .5 * u)); g.beginPath(); curve2(g, SO); g.closePath(); g.clip(); g.drawImage(cl, -SW / 2, -SH / 2, SW, SH); g.restore(); } }
      /* 布 */
""")
R("const kk = 1 - sm(0, .5, k1); if (kk > 0){","const kk = 1 - sm(0, .3, k1); if (kk > 0){")
R("g.fillStyle = '#ffd270'; for (const [x, y, z, v] of ASH.slice(0, 34))","""const cr = sm(8, 9.7, T); if (cr < 1){ g.save(); g.translate(0, 112); g.rotate(-.12); g.scale(1.25, 1.25); const q = HI.map(([x, y], i) => [x * (1 - cr * .8) , y * (1 - cr * .6) + (y < 0 ? cr * 26 : 0) + 3 * sin(i * 1.9) * cr]); g.beginPath(); curve2(g, q); g.closePath(); g.fillStyle = AI; g.fill(); g.save(); g.clip(); g.drawImage(cl2, -SW / 2, -SH / 2, SW, SH); g.fillStyle = `rgba(24,12,8,${cr * .8})`; g.fillRect(-100, -60, 200, 120); g.restore(); g.strokeStyle = '#1c0d08'; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#ff9a34'; g.lineWidth = 2; g.stroke(); g.restore(); } g.fillStyle = '#ffd270'; for (const [x, y, z, v] of ASH.slice(0, 34))""")
R("W = lerp(118, 250, sp), H = lerp(62, 16, sp);","W = lerp(168, 250, sp), H = lerp(96, 16, sp);")
R("g.fillStyle = '#6b4f35'; g.beginPath(); g.moveTo(-290 * sp - 1, 190); g.quadraticCurveTo(0, 150, 290 * sp + 1, 190); g.quadraticCurveTo(0, 214, -290 * sp - 1, 190); g.fill();","if (sp > .02){ g.fillStyle = '#6b4f35'; g.beginPath(); g.moveTo(-290 * sp, 190); g.quadraticCurveTo(0, 150, 290 * sp, 190); g.quadraticCurveTo(0, 190 + 24 * sp, -290 * sp, 190); g.fill(); } if (sp < 1){ g.globalAlpha = ash * (1 - sp) * .7; L(g, [...Array(9)].map((_, i) => [(8 + i * 5) * sin(i * 1.05 - t * .9), 84 - i * 32]), 2.4, '#5d6f8c'); g.globalAlpha = ash; }")
R("if (pop > 0){ g.translate(0, -98);","if (T > 13){ g.translate(0, -98);")
R("if (pop > 0 && !nar){","if (T > 13 && !nar){")
R("L(g, [[-146, 40], [-60, 20], [0, 6]], 6, '#55652f');","L(g, [[-146, 40], [-60, 24], [-lerp(146, 0, clamp(pop)), 6 + 34 * (1 - clamp(pop))]], 6, '#55652f');")
open(p,'w',encoding='utf8').write(s)
