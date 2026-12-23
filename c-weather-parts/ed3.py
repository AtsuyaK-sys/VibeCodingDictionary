def edit(p,L):
    s=open(p,encoding='utf8',newline='').read(); cr='\r\n' in s; s=s.replace('\r\n','\n')
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a); s=s.replace(a,b)
    if cr: s=s.replace('\n','\r\n')
    open(p,'w',encoding='utf8',newline='').write(s)
D='C:/Myapp/VCD-mx-c-weather/data/'
edit(D+'mx-c-walk.js',[
("if (sub){ g.font = `500 ${S.w < 600 ? 12 : 13}px ${FONT}`; put(sub, x, y + (S.w < 600 ? 19 : 22)); }","if (sub){ g.font = `500 ${S.w < 600 ? 12 : 13}px ${FONT}`; sub.split('\\n').forEach((a, i) => put(a, x, y + (S.w < 600 ? 19 : 22) + i * 17)); }"),
("narrow ? '肩が沈む → 遅れて、おなかと耳が下がる'","S.w < 300 ? '肩が沈む → 遅れて、\\nおなかと耳が下がる' : narrow ? '肩が沈む → 遅れて、おなかと耳が下がる'"),
("""font-size="${narrow ? 15 : 17}" font-weight="700" fill="#fff3dc">着地で""","""font-size="${w < 300 ? 13.5 : narrow ? 15 : 17}" font-weight="700" fill="#fff3dc">着地で"""),
])
edit(D+'mx-c-small.js',[("10, 100, v => v + '%']]); return off; };","10, 100, v => v + '%']]);\n  if (el.clientWidth < 300){ const l = el.querySelector('.mx-sl'); l.style.flexWrap = 'wrap'; l.children[0].style.flexBasis = '100%'; }          // せまい枠では、名前の下につまみを置く\n  return off; };")])
edit(D+'mx-c-plant.js',[("small ? min(l[0] + 8, w - 84) : l[0], l[1] + (small ? 4 : 0)","small ? min(l[0] + 8, w - 84) : l[0], l[1] + (w < 300 ? 19 : small ? 4 : 0)")])
edit('20.js',[("`900 ${nar ? 16 : 20}px ${FONT}`; g.textBaseline = 'middle'; const W","`900 ${w < 300 ? 14 : nar ? 16 : 20}px ${FONT}`; g.textBaseline = 'middle'; const W")])
edit('30.js',[("const mg = nar ? {","const mg = w < 300 ? { x:w - 74, y:130, r:64, z:2.6 } : nar ? {")])
edit('60.js',[
("    const lay = document.createElement('canvas');","""    // 1個の高さと大きさ（天井＝1）。天井より上へは行けない。勢いのある物だけ、少し突き抜けて戻る
    const rise = (p, a) => { const u = a / p.rise, r = p.r * (.55 + .45 * Math.min(1, u) + .16 * Math.min(1, a / 9)), y = lerp(K0 + .02, p.h1, 1 - Math.exp(-u * 2.1)); return p.foot ? [y, r] : [Math.min(y, .99 - r * 1.1) + (p.over ? .075 * Math.sin(Math.PI * clamp((a - p.rise * .75) / 2.8)) : 0), r]; };
    // 天井に届いた物と、届いた時刻。かなとこの広さは、時計ではなく「届いた分」の足し算で決める
    const hits = []; for (const p of ps) if (!p.foot) for (let a = .3; a < 5; a += .04){ const [y, r] = rise(p, a); if (y + r * 1.1 >= .985){ hits.push([p.born + a, r * r, p.x]); break; } } hits.sort((a, b) => a[0] - b[0]); const T0 = hits[0][0], X0 = hits[0][2], HT = hits.reduce((a, q) => a + q[1], 0), spread = (t) => hits.reduce((a, q) => a + (t > q[0] ? q[1] * (1 - Math.exp((q[0] - t) * .5)) : 0), 0) / HT;
    const lay = document.createElement('canvas');"""),
("swell = .55 + .45 * Math.min(1, u) + .16 * Math.min(1, a / 9); let y = lerp(K0 + .02, p.h1, e), x","[y, r] = rise(p, a); let x"),
(", r = p.r * swell, al =",", al ="),
("        if (!p.foot) y = Math.min(y, .975 - r * 1.35) + (p.over ? .075 * Math.sin(Math.PI * clamp((a - p.rise * .75) / 2.8)) : 0);          // 天井より上へは行けない。勢いのある物だけ、少し突き抜けて戻る\n",""),
("cast = sm(9.4, 12, t);","cast = sm(.12, .6, spread(t));"),
("const pa = sm(8.5, 9.8, t) * (1 - sm(20, 23.7, t)); if (pa > 0){ const s0 = nar ? .5 : .3, s = s0 + (1 - s0) * (1 - Math.exp(-Math.max(0, t - 8.7) * .27)), hs = PH * lerp(.5, 1, sm(8.6, 11.5, t)) *","const s = spread(t), pa = sm(0, .06, s) * (1 - sm(20, 23.7, t)); if (pa > 0){ const hs = PH * lerp(.3, 1, sm(0, .5, s)) *"),
("g.drawImage(anvil, cx - AL * s, top,","g.drawImage(anvil, cx + X0 * HW * (1 - sm(0, .3, s)) - AL * s, top,"),
("t < 8.2 ? 'かたまり","t < T0 ? 'かたまり"),
])
