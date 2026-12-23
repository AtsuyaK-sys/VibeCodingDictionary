from ed import F
import re
W="""...........rrr...........
..........####.........rr
........#######......##rr
.......#########....###r.
....#############..####..
...##oo##########.####...
..#o##o##############....
..#o##o#############.....
...##oo################rr
..#####################rr
..#####################r.
...######RRRR########....
....####RRRRR##..#####...
.....###########...###r..
.......#######......###r.
.......rrrr.rrr.......rrr""".split('\n')
Nn="""......rrrr............
.....######........rrr
...#########.....##rr.
..#oo########...####r.
.#o##o########.#####..
.#o##o##############..
..#oo###############..
..##################..
..#####RRR####.#####..
...##########...####r.
.....######......##rr.
......rrrr.........rrr""".split('\n')
assert all(len(x)==25 for x in W) and all(len(x)==22 for x in Nn),[len(x) for x in W+Nn]
f=F('70-noren.js')
f.span("const DM = (nar ? '","').split('/')","const DM = (nar ? '"+'/'.join(Nn)+"' : '"+'/'.join(W))
f.R("dx = nar ? 2 : 29, dy = nar ? 14 : 2;","dx = nar ? 1 : 28, dy = nar ? 14 : 2;")
f.R("const UB = { uS:{ value:SD },","const HEM = TOP - (NB - 3.4) * DY, UB = { uK:{ value:0 }, uS:{ value:SD },")
f.R("{ uS:UB.uS }, 'varying vec3 lp; varying vec3 wn;'","{ uS:UB.uS, uK:UB.uK }, 'varying vec3 lp, wn, wq;'")
f.R("NOISE + 'varying vec3 lp, wn; uniform vec3 uS;","NOISE + 'varying vec3 lp, wn, wq; uniform float uK; uniform vec3 uS;")
f.R("lp = position; wn = normalize(mat3(modelMatrix) * normal);","lp = position; wn = normalize(mat3(modelMatrix) * normal); wq = (modelMatrix * vec4(position, 1.)).xyz;")
f.R("gP = pc; diffuseColor.rgb = pc;","{ float yy = mix(cameraPosition.y, wq.y, cameraPosition.z / (cameraPosition.z - wq.z)); pc = mix(pc, vec3(.012, .022, .010), uK * smoothstep(${(HEM - .035).toFixed(3)}, ${(HEM + .03).toFixed(3)}, yy) * .94); } gP = pc; diffuseColor.rgb = pc;")
f.span("const KY = [[-1.2,","pt = (t, o) =>","""const KY = [[-.9, 2.6, .3, 2.9], [-.4, 1.6, .85, 2.2], [.3, .84, 1.18, 1.15], [1.0, .50, 1.19, .42], [1.7, .26, 1.08, .05], [2.3, .05, .80, -.22], [2.7, -.07, yf, -.34], [3.0, -.15, yf + .06, -.38], [3.35, -.24, yf, -.40], [4.3, -.62, yf, -.42], [5.6, -1.7, yf, -.42], [6.3, -2.7, .6, .6], [7.0, -2.0, 1.0, 2.5], [7.6, -1.16, 1.16, 1.25], [8.2, -.72, 1.12, .40], [8.8, -.50, 1.02, .04], [9.4, -.34, .78, -.22], [9.8, -.24, yf, -.34], [10.1, -.18, yf + .06, -.38], [10.45, -.08, yf, -.40], [11.3, .40, yf, -.42], [12.5, 1.7, yf, -.42], [12.9, 2.6, .3, 2.9], [13.4, 1.6, .85, 2.2]], """)
f.R("pt(tt > 12.6 ? tt - LOOP : tt, B);","pt(tt > 12.9 ? tt - LOOP : tt, B);")
f.R("sm(7.7, 8.2, tt) * (1 - sm(9.8, 11.4, tt))","sm(9.0, 9.6, tt) * (1 - sm(11.2, 12.6, tt))")
f.R("spin += (B0[2] - B[2]) / BR;","spin += (B0[2] - B[2] + B0[0] - B[0]) / BR;")
i=f.t.index("const ps = tm % LOOP; say("); j=f.t.index(";",f.t.index("say(",i)); 
f.t=f.t[:i]+"if (hit > 3) seen = tm; say(tm - seen < .25 ? '紙風船が、絵を押し分けて通る' : tm - seen < 3.2 ? '風が追いかけ、金魚が泳いで見える' : '木の玉をつないだ、金魚の絵'); UB.uK.value = sm(-.12, -.27, B[2]) * (Math.abs(B[2]) < 1 ? 1 : 0)"+f.t[j:]
f.R("let tm = 0, acc = 0, hit = 0,","let tm = 0, acc = 0, seen = -9, hit = 0,")
f.save()
