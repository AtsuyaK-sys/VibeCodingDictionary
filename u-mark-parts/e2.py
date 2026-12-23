from ed import ed
import re
p='50-zoo.js'; s=open(p,encoding='utf8').read()
a=s.index("      /* ペンギン："); b=s.index("    const DIR = ")
s=s[:a]+"""      /* ペンギン：矢印と動物の輪かくを、同じ7つの区間に分けて点を対応させる。横顔（目は1つ、腹は片側） */
      (g, q, t, bg) => { const fl = q * 12 * sin(t * 4); g.beginPath(); PGA.forEach(([x, y], i) => { const [X, Y] = PGB[i], k = sm(44, 112, abs(X)); g.lineTo(lerp(x, X, q), lerp(y, Y, q) + fl * k); }); fin(g);
        if (q > .05){ g.fillStyle = bg; g.beginPath(); g.moveTo(-13, 66); g.bezierCurveTo(-13 - 20 * q, 40, -13 - 26 * q, -50, -15, -112); g.bezierCurveTo(-15 + 24 * q, -84, -15 + 42 * q, 20, -13, 66); g.closePath(); g.fill(); dot(g, -8, 106, 7 * q); } }];
"""+s[b:]
s=s.replace("    const DRAW = [","""    const NS = document.createElementNS('http://www.w3.org/2000/svg', 'path'), pts = (d, n = 26) => { NS.setAttribute('d', d); const l = NS.getTotalLength(), a = []; for (let i = 0; i < n; i++){ const p = NS.getPointAtLength(l * i / (n - 1)); a.push([p.x, p.y]); } return a; };
    const PGA = ['M0 170L95 20', 'M95 20L22 20', 'M22 20V-170', 'M22 -170H-22', 'M-22 -170V20', 'M-22 20H-95', 'M-95 20L0 170'].flatMap(d => pts(d));
    const PGB = ['M0 170L10 136C34 130 40 104 30 82C27 72 30 66 38 58C70 46 104 4 114 -54', 'M114 -54C96 -32 70 -12 48 -4', 'M48 -4C50 -50 40 -100 25 -126L33 -168', 'M33 -168L10 -140L4 -164L-8 -158L-20 -166L-22 -132', 'M-22 -132C-46 -100 -52 -50 -46 -4', 'M-46 -4C-66 -12 -88 -28 -106 -46', 'M-106 -46C-98 4 -66 44 -38 56C-28 66 -24 74 -27 86C-34 108 -28 130 -10 136L0 170'].flatMap(d => pts(d));
    const DRAW = [""")
s=s.replace("HH * (i % 3 ? (nar ? .72 : .80) : (nar ? .68 : .74)) / SZ[i][1])","(i % 3 ? HH * (nar ? .70 : .80) : nar ? HH - 98 : HH * .74) / SZ[i][1])").replace("W * (nar ? .92 : .88)","W * (nar && i % 3 === 0 ? .92 : .88)")
s=s.replace("const nx = i === 1 ? (nar ? 0 : 6)","const nx = i === 1 ? (nar ? 4 : 6)").replace("ny = i === 1 ? (nar ? 4 : 2) : i === 2 ? (nar ? 0 : -4) : i === 0 ? (nar ? 2 : 0) : (nar ? 4 : 6)","ny = i === 1 ? (nar ? -1 : 2) : i === 2 ? (nar ? 0 : -4) : nar ? -10 : i ? 2 : 0").replace("go * (nar ? 14 : 28)","go * (nar ? 12 : 28)")
s=s.replace("wv = 8 *","wv = 5 *")
open(p,'w',encoding='utf8',newline='\n').write(s)
