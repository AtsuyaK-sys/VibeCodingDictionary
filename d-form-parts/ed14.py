exec(open('ed.py',encoding='utf-8').read())
E('00-head.js',[("c.slice(0, i) + SOFT.replace(/TAPS/g, taps) +","c.slice(0, i) + (o.touch ? SOFT.replace('1.2 / shadowMapSize.x', '3.5 / shadowMapSize.x').replace('/ float(TAPS), shadowIntensity)', '/ float(TAPS), shadowIntensity * min(1., n / 5.))') : SOFT).replace(/TAPS/g, taps) +"),
("// 素材に手を入れる。o:","// 素材に手を入れる。o.touch は、物どうしがふれ合う所の影の点々をおさえる時に使う。o:")])
E('80-knot.js',[
("{ U, vert, move, taps:14, frag","{ U, vert, move, taps:20, touch:true, frag"),
("${(R - .012).toFixed(3)} + .02 * braid(vC)","${(R - .021).toFixed(3)} + .02 * braid(vC)"),
(".3 + Math.sin(b) * 1.2",".3 + Math.sin(b) * 1.5"),("lerp(.25, .8,","lerp(.25, 1,"),("-s * .8 * Math.cos(b)","-s * Math.cos(b)"),
("LAST = 83,","LAST = 111,"),
("    const X0 = 3.4,","    if (nar) S.cam.setViewOffset(w, h, 0, -h * clamp((h / w - 1.2) * .2, .03, .09), w, h);\n    const X0 = 3.4,"),
])
s=open('80-knot.js',encoding='utf-8',newline='').read(); assert s.count('97個')==2; s=s.replace('97個','105個'); open('80-knot.js','w',encoding='utf-8',newline='').write(s)
