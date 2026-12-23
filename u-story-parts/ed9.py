import re
p='50-sen.js';s=open(p,encoding='utf8').read()
def R(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b)
# wash fill
s=re.sub(r"g => blob\(g, (\[\[.*?\]\])\)\]", r"g => fb(g, \1)]", s)
R("const shp = (g, p) =>","const fb = (g, p) => { blob(g, p); g.fill(); }, shp = (g, p) =>")
# sea continuous
R("for (let x = 2420; x <= 3240; x += 20) g.lineTo(x, 384 + 9 * sin(x * .05)); g.lineTo(3240, 700); g.lineTo(2420, 700); g.fill(); }]","for (let x = 2420; x <= 4840; x += 20) g.lineTo(x, 384 + 9 * sin(x * .05) * (1 - sm(4100, 4300, x))); g.lineTo(4840, 700); g.lineTo(2420, 700); g.fill(); }]")
R("[4080, C.sea, g => { g.fillRect(4130, 382, 700, 330); }], ","")
R("clamp((d1 - WI[i]) / 260 * (i > 11 ? 3 : 1)); if (a <= 0","clamp((d1 - WI[i]) / 200 * (i > 10 ? 3 : 1)); if (a <= 0")
R("|| x < cx - 900 ||","|| x < cx - 2600 ||")
R("g.globalAlpha = a * (a0 || 1); g.fillStyle = col; f(g); });","g.save(); g.beginPath(); g.rect(-900, -900, MXX[i1] + 940, 2200); g.clip(); g.globalAlpha = a * (a0 || 1); g.fillStyle = col; f(g); g.restore(); });")
R("const N = PT.length; let dist = [0];","const N = PT.length, MXX = []; PT.forEach((q, i) => MXX.push(max(q[0], i ? MXX[i - 1] : 0))); let dist = [0];")
# buildings bottom
R("li([x + 5, y - 8], [x + a, y - 8], [x + a, y]); };","li([last()[0], y - 7], [x + 5, y - 7], [x + a, y - 7], [x + a, y]); };")
# window & tsukushi
R("li([Z + 14, 410], [Z + 14, 96], [Z + 640, 96], [Z + 640, 410], [Z + 22, 410]);","li([Z + 14, 410], [Z + 14, 40], [Z + 640, 40], [Z + 640, 410], [Z + 22, 410]);")
R("g.fillRect(Z + 24, 106, 626, 312)","g.fillRect(Z + 24, 50, 626, 368)")
i=s.index("    const stem = ");j=s.index("    const N = PT.length")
s=s[:i]+"""    { /* つくし：左の輪かくを上がり、頭のうろこ模様をぬって、右の輪かくを下りる */
      const ax = (y) => bx + 40 + 16 * sin((by - y) / 250 * 1.5), hw2 = 7, top = 168, col = (y, s) => { const X = ax(y) + s * hw2; li([X, y]); li([X + s * 9, y - 20], [X + s * 3, y - 6], [X, y - 22]); };
      go([ax(by - 40) - hw2, by - 40]); for (const y of [348, 290, 232]) col(y, -1); li([ax(top) - hw2, top]); const hx0 = ax(top); go([hx0 - 25, top - 8], [hx0 - 29, top - 44], [hx0 - 17, top - 84], [hx0, top - 98], [hx0 + 17, top - 84], [hx0 + 29, top - 44], [hx0 + 25, top - 8], [hx0 + 6, top - 1]);
      for (let i = 0; i < 6; i++){ const y = top - 8 - i * 14, d = 27 - abs(i - 1.8) * 3; li([hx0 + (i % 2 ? -d : d), y]); for (let q = 1; q <= 5; q++) li([hx0 + (i % 2 ? -1 : 1) * d * (1 - q * .4), y - (q % 2 ? 8 : 0)]); } li([hx0 - 14, top - 84], [hx0 + 16, top - 84]); go([hx0 + 32, top - 50], [hx0 + 28, top - 6], [ax(top) + hw2, top]); for (const y of [232, 290, 348]){ const X = ax(y) + hw2; li([X, y - 22], [X + 3, y - 6], [X + 9, y - 20], [X, y]); } li([ax(by - 40) + hw2, by - 40]); } mk('end');
"""+s[j:]
R("[bx + 21, C.yel, g => fb(g, [[bx + 10, 170], [bx + 9, 138], [bx + 28, 116], [bx + 48, 138], [bx + 46, 172], [bx + 28, 184]])]","[bx + 21, C.yel, g => { fb(g, [[bx + 36, 172], [bx + 33, 126], [bx + 48, 84], [bx + 66, 78], [bx + 84, 96], [bx + 94, 140], [bx + 86, 174], [bx + 64, 178]]); g.fillStyle = C.gr; g.fillRect(bx + 50, 176, 17, 200); }]")
# zoom camera
R("OY = nar ? 84 : 0, C =","GY = nar ? 330 : 428, C =")
R("const { w, h, dpr:D, nar, $$ } = S, K = nar ? .56 : 1, VW = w / K,","const { w, h, dpr:D, nar, $$ } = S, KZ = (T) => (nar ? .56 : 1) * track([[0, 1], [2.1, 1], [3.1, 1.36], [4.4, 1.36], [5.3, 1.12], [6.2, 1.36], [7.4, 1.06], [8.7, 1.06], [9.6, 1.5], [10.5, 1.12], [12, 1.12], [13.2, nar ? 1.05 : 1.14]], T, ease.inOutSine),")
R("ENDX = Z + 330 + 40 - VW * (nar ? .5 : .455);","ENDX = (vw) => Z + (nar ? 268 : 327) - vw * (nar ? .5 : .46);")
R("s = s / 13 - VW * (nar ? .56 : .62);","const VW = w / KZ(T); s = s / 13 - VW * (nar ? .56 : .6);")
R("return lerp(s, ENDX, sm(11.7, 12.8, T)); };","return lerp(s, ENDX(VW), sm(11.7, 12.8, T)); };")
R("d1 = dist[i1], cx = cam(T);","d1 = dist[i1], cx = cam(T), K = KZ(T), VW = w / K;")
R("g.translate(0, OY); g.scale(K, K); g.translate(-cx, 0);","g.translate(0, GY); g.scale(K, K); g.translate(-cx, -400);")
R("g.moveTo(-40, y); g.lineTo(nar ? 735 : 742, y);","g.moveTo(-40, y); g.lineTo(742, y);")
R("fin = sm(12.1, 13, T), X = lerp(hx(T), Z + 212, fin), Y = lerp(y - 33, 352, fin);","fin = sm(12.1, 13, T), X = lerp(hx(T), Z + 246, fin), Y = lerp(y - 33, 354, fin);")
R("g.translate(Z + 158, 366); g.rotate(-.05);","g.translate(Z + 190, 364); g.rotate(-.05); g.fillStyle = '#fffdf6'; g.strokeStyle = C.ink; g.lineWidth = 2.4; g.save(); g.translate(-70, -150 + 40 * (1 - sm(.6, 1, fin))); g.rotate(-.06); g.fillRect(0, 0, 150, 130); g.strokeRect(0, 0, 150, 130); g.scale(.19, .19); g.translate(-nx0 + 60, -40); g.lineCap = g.lineJoin = 'round'; for (let j = 0; j < MK.shi; j++){ g.lineWidth = PT[j + 1][2] * 1.5; g.beginPath(); g.moveTo(PT[j][0], PT[j][1]); g.lineTo(PT[j + 1][0], PT[j + 1][1]); g.stroke(); } g.restore();")
R("const ps = $$('.ln p'), W0 = [[-1, 2.6], [2.9, 4.3], [4.6, 5.9], [7, 9],","const nx0 = nar ? 34 : 62, ps = $$('.ln p'), W0 = [[-1, 2.6], [2.9, 4.3], [4.6, 6.3], [6.9, 9],")
R("<p>しずかになって、</p>","<p>海がしずまって、</p>")
open(p,'w',encoding='utf8').write(s)
