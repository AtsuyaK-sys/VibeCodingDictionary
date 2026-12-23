import re
p='10-neko.js';s=open(p,encoding='utf8').read()
def R(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:60]
    s=s.replace(a,b)
R("px = nar ? w * .5 - PW * k / 2 : w * .055","px = nar ? 11 : w * .055")
i=s.index("    /* 赤い字「いました！」");j=s.index("    const LEN =")
s=s[:i]+"""    /* 赤い字「した！」：1画ずつ、筆順どおりに書く */
    const ST = [[[[34, 8], [30, 50], [38, 82], [60, 88], [86, 62]]], [[[12, 31], [60, 26]], [[38, 8], [31, 50], [14, 90]], [[56, 50], [86, 46]], [[51, 64], [56, 84], [88, 85]]], [[[34, 4], [26, 60]], [[22, 86], [23.5, 89]]]].flatMap((c, i) => c.map(s => smooth(s.map(([x, y]) => [i * 90 + x, y]), 3)));
"""+s[j:]
R("g.fillStyle = `rgba(196,146,60,${.30 * old})`; g.fillRect(0, 0, PW, SY);","g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(222,178,104,${.62 * old})`; g.fillRect(0, 0, PW, SY); g.restore();")
R("g.fillStyle = `rgba(196,146,60,${.34 * old})`; g.fillRect(-SW / 2 + .7, 0, SW - 1.4, PH - SY); g.restore(); }","g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(222,178,104,${.62 * old})`; g.fillRect(-SW / 2 + .7, 0, SW - 1.4, PH - SY); g.restore(); }")
R("tape(g, 8, SY - 30, 58, .5,","tape(g, -2, SY - 12, 58, .5,");R("tape(g, PW - 8, SY - 30, 58, -.5,","tape(g, PW + 2, SY - 12, 58, -.5,")
R("g.translate(206, 330 - (1 - a) * 26)","g.translate(247, 268 - (1 - a) * 26)")
i=s.index("      if (T > 12.9){");j=s.index("      g.restore();\n      /* 雨・花びら */")
s=s[:i]+"""      if (T > 11.75){ g.save(); g.strokeStyle = C.red; g.lineCap = 'round'; g.lineWidth = 9; for (const [i, y] of [[0, 52], [1, 76]]){ const q = clamp((T - 11.75 - i * .2) / .22); if (q > 0){ g.beginPath(); g.moveTo(14, y + 8); g.quadraticCurveTo(200 * q, y - 6, lerp(14, 388, q), y - 3 + i * 4); g.stroke(); } } g.restore(); }   // 「さがして」を線で消す
      if (T > 12.2){ const a = pr(T, 12.2, .35), bw = nar ? 152 : 316, bh = nar ? 112 : 136; g.save(); g.translate(nar ? 286 : 282, (nar ? 98 : 88) - (1 - a) * 40); g.rotate(-.035 - (1 - a) * .12); g.globalAlpha = min(1, a * 2); g.shadowColor = 'rgba(2,24,24,.6)'; g.shadowBlur = lerp(34, 10, a) * D; g.shadowOffsetX = 4 * D; g.shadowOffsetY = lerp(34, 7, a) * D; g.fillStyle = '#fffdf6'; g.fillRect(0, 0, bw, bh); g.shadowColor = 'transparent'; tape(g, nar ? 20 : 26, 3, 52, -.5, 'rgba(236,222,170,.9)'); tape(g, bw - (nar ? 12 : 22), bh - 4, 52, -.5, 'rgba(236,222,170,.9)'); g.translate(nar ? 8 : 24, nar ? 13 : 14); g.scale(nar ? .60 : 1.14, nar ? .92 : 1.14); g.strokeStyle = C.red; write(g, clamp((T - 12.5) / .75), nar ? 19 : 17); g.restore(); }   // 「す」の上に紙をはり、「した！」に直す
      if (T > 13.3){ const a = pr(T, 13.3, .45); g.save(); g.translate(238, 370 - (1 - a) * 46); g.rotate(.07 + (1 - a) * .2); g.scale(.9, .9); g.globalAlpha = min(1, a * 2); g.shadowColor = 'rgba(2,24,24,.6)'; g.shadowBlur = lerp(34, 11, a) * D; g.shadowOffsetX = 4 * D; g.shadowOffsetY = lerp(34, 9, a) * D; g.drawImage(photo, 0, 0, 196, 214); g.shadowColor = 'transparent'; tape(g, 98, 2, 60, -.05, 'rgba(226,51,29,.78)'); g.restore(); }
"""+s[j:]
open(p,'w',encoding='utf8').write(s)
