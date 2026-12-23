import re
p='50-zoo.js'; s=open(p,encoding='utf8').read()
a=s.index("    const PGB = "); b=s.index("    const DRAW = [")
s=s[:a]+"""    const PGB = ['M0 170L9 142C34 138 44 110 43 84C43 68 48 58 60 48C84 30 104 4 110 -22C113 -38 104 -42 96 -34', 'M96 -34C84 -18 70 -8 56 -2', 'M56 -2C60 -56 46 -108 24 -134L28 -164', 'M28 -164L8 -146L0 -160L-10 -152L-20 -160L-22 -136', 'M-22 -136C-50 -108 -66 -56 -60 -2', 'M-60 -2C-72 -8 -84 -16 -92 -28', 'M-92 -28C-100 -36 -108 -30 -105 -16C-98 8 -82 32 -60 48C-46 58 -42 68 -42 84C-42 110 -34 138 -9 142L0 170'].flatMap(d => pts(d));
"""+s[b:]
a=s.index("g.moveTo(-13, 66)"); b=s.index("g.closePath(); g.fill(); dot(g, -8, 106, 7 * q)")
s=s[:a]+"const B = (x, y) => [-14 + (x + 14) * q, y]; g.moveTo(...B(-27, 100)); g.bezierCurveTo(...B(-34, 66), ...B(-50, 40), ...B(-50, -10)); g.bezierCurveTo(...B(-52, -60), ...B(-40, -100), ...B(-20, -122)); g.bezierCurveTo(...B(8, -90), ...B(14, -10), ...B(4, 46)); g.bezierCurveTo(...B(0, 74), ...B(-10, 92), ...B(-27, 100)); "+s[b:]
s=s.replace("dot(g, -8, 106, 7 * q)","dot(g, 5, 112, 7 * q)")
open(p,'w',encoding='utf8',newline='\n').write(s)
