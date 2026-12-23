p='20-hashira.js';s=open(p,encoding='utf8').read()
def R(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b)
R("if (L.k !== 'romper') limb(g, s * hx, -H * .10, s * hx, -H * .06, s * hx, -3, lw * 2 * .98, 0, ft);","if (L.k !== 'romper'){ g.fillStyle = ft; g.beginPath(); g.roundRect(s * hx - lw * 1.08, -H * .105, lw * 2.16, H * .105 - 1.6, [.9, .9, 0, 0]); g.fill(); }")
R("el(1); if (!o.hand) el(-1);","if (!o.hand) el(1); el(-1);")
i=s.index("      g.save(); g.fillStyle = `rgba(255,246,214");j=s.index("      const cx = -160;")
s=s[:i]+s[j:]
i=s.index("      g.fillStyle = C.dark; g.beginPath(); g.arc(-118, -182, 14");j=s.index("      /* 柱と、鉛筆の線 */")
s=s[:i]+s[j:]
R("g.fillRect(L, -46, R - L, 46); g.fillStyle = '#c98f63'; g.fillRect(L, -48, R - L, 2.6);","g.fillRect(L, -46, -L, 46); g.fillStyle = '#c98f63'; g.fillRect(L, -48, -L, 2.6);")
R("g.fillRect(L, -214, R - L, 5);","g.fillRect(L, -214, R - L, 5);\n      const pane = (ox, col) => { g.save(); g.translate(ox, 0); g.fillStyle = col; for (const [a, b] of [[0, .46], [.54, 1]]) for (const [c, e] of [[0, .46], [.54, 1]]){ g.beginPath(); [[a, c], [b, c], [b, e], [a, e]].forEach(([u, v], i) => { const X = u * 92 + v * 24, Y = -196 - u * 18 + v * 126; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.fill(); } g.restore(); };   // 窓の形の光\n      pane(-136 + T * 2, `rgba(255,248,216,${.8 * (1 - em)})`);")
R("mk(MOM, 1, '母', '#ffe08a');","mk(MOM, 1, '母', '#ffd84f');")
R("g.font = `700 3.1px ${GO}`; g.textAlign = 'right'; g.fillText(txt, 14, -y - 1); g.restore(); };","g.font = `700 4.2px ${GO}`; const l = txt === '母'; g.textAlign = l ? 'left' : 'right'; g.fillText(txt, l ? -14 : 14, -y - 1); g.restore(); };")
R("g.font = `700 3.1px ${GO}`; g.textAlign = 'right'; g.fillText('はる', 14, -69.4);","g.font = `700 4.2px ${GO}`; g.textAlign = 'right'; g.fillText('はる', 14, -68.4);")
R("g.lineWidth = .55;","g.lineWidth = .7;")
R("""      g.restore();
      if (em > 0){ g.fillStyle = `rgba(39,40,80,${.36 * em})`; g.fillRect(0, 0, w, h); }""","""      if (em > 0){ g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(58,74,122,${.82 * em})`; g.fillRect(L, TP, R - L, 400); g.restore(); g.save(); g.globalCompositeOperation = 'soft-light'; pane(-58, `rgba(214,232,255,${.95 * em})`); g.globalCompositeOperation = 'source-over'; pane(-58, `rgba(190,214,250,${.2 * em})`); g.restore(); mk(MOM, em, '母', '#ffd84f'); for (const [a, y] of MARKS) mk(y, em, a + '才', '#fff3dc'); }   // 夜：月の光が、線の所だけを照らす
      g.restore();""")
R("say(ps, T, W0, .3); };","say(ps, T, W0, .3); ps[6].parentNode.style.color = em > .4 ? '#e8edf7' : ''; };")
open(p,'w',encoding='utf8').write(s)
