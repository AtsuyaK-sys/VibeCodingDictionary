import sys
from ed import ed as _ed
def ed(p,L):
    if p[:2] in sys.argv[1:] : _ed(p,L)
# 動物園
PG = r"""      /* ペンギン：軸が、頭を上にした横向きの体に、先の三角が、右へ下りる階段になる。変わった後は、階段が1段ずつ左上へ流れ、体がはねて下りる */
      (g, q, t, bg, f, a) => { const mix = (A, B) => { g.beginPath(); A.forEach(([x, y], i) => g.lineTo(lerp(x, B[i][0], q), lerp(y, B[i][1], q))); fin(g); }, p = a > .9 ? clamp(mod(a - .9, 1.5) / .62) : 0, s = ease.inOutSine(p), hop = sin(PI * p);
        if (p > 0 && p < 1){ g.save(); g.beginPath(); g.rect(-112, -40, 224, 240); g.clip(); g.beginPath(); for (let i = -2; i < 4; i++){ const x = -35 + 70 * (i - s), y = 70 + 40 * (i - s); g.lineTo(x, y); g.lineTo(x + 70, y); } g.lineTo(245 - 70 * s, 252 - 40 * s); g.lineTo(-175 - 70 * s, 12 - 40 * s); fin(g); g.restore(); } else mix(STA, STB);
        g.save(); g.translate(-4, 66 - 15 * hop); g.rotate(q * (.05 * sin(PI * 2 * p) - .02)); g.translate(4, -66); mix(PGA, PGB);
        if (q > .05){ const B = (x, y) => [lerp(0, x, q), lerp(-60, y, q)], C = (...v) => g.bezierCurveTo(...B(v[0], v[1]), ...B(v[2], v[3]), ...B(v[4], v[5])); g.fillStyle = bg; g.beginPath(); g.moveTo(...B(26, -112)); C(44, -84, 54, -34, 44, 8); C(40, 30, 30, 42, 14, 48); C(2, 30, 4, -20, 8, -50); C(10, -76, 14, -98, 26, -112); g.closePath(); g.fill(); dot(g, 18, -143, 6.5 * q);
          const w1 = q * (.10 + .25 * hop); g.fillStyle = COL[3][1]; g.translate(-26, -92); g.rotate(w1); g.beginPath(); g.moveTo(-12, -4); g.bezierCurveTo(-40 * q, 22, -58 * q, 58, -60 * q, 88); g.bezierCurveTo(-46 * q, 88, -20 * q, 66, 2, 40); fin(g); } g.restore(); }];
"""
def zoo():
    p='50-zoo.js'; s=open(p,encoding='utf8').read()
    i=s.index("    const PGA = ["); j=s.index("    const DRAW = [")
    s=s[:i]+r"""    /* ペンギンの体：4つの角の矢印の軸（PGA）と、同じ区間に分けた横向きの体（PGB）。STA → STB は、先の三角 → 下り階段 */
    const PGA = ['M22 -150V-130', 'M22 -130V20', 'M22 20H-6', 'M-6 20H-22', 'M-22 20V-170', 'M-22 -170H22', 'M22 -170V-150'].flatMap(d => pts(d));
    const PGB = ['M70 -130C56 -126 42 -122 36 -112', 'M36 -112C54 -84 66 -30 56 12C52 36 40 50 26 56', 'M26 56L44 60C52 62 52 66 46 66H-6L-12 56', 'M-12 56C-26 54 -36 48 -42 42L-70 60', 'M-70 60C-68 40 -62 26 -58 10C-66 -40 -52 -92 -32 -112', 'M-32 -112C-36 -150 -12 -172 10 -170C30 -168 40 -158 44 -146', 'M44 -146L70 -130'].flatMap(d => pts(d));
    const STA = [[-95, 20], [-36, 20], [-34, 20], [34, 20], [36, 20], [95, 20], [0, 170], [-70, 59.5]], STB = [[-108, 30], [-35, 30], [-35, 70], [35, 70], [35, 110], [108, 110], [108, 174], [-108, 50]];
"""+s[j:]
    i=s.index("      /* ペンギン："); j=s.index("    const DIR = [[")
    s=s[:i]+PG+s[j:]
    open(p,'w',encoding='utf8',newline='\n').write(s)
if "50" in sys.argv: zoo()
ed('50-zoo.js',[
# ヘビの尾
("lerp(22, 3 + 19 * sm(0, .5, u), q)]); }","lerp(22, 2.5 + 19.5 * sm(0, .55, u) * sm(-.12, .3, u) - 2.5 * (1 - sm(0, .03, u)), q)]); } g.lineWidth = 8 - 5 * q;"),
("g.lineTo(x - nx, y - ny)); fin(g);\n        const L = (a, b) => a + (b - a) * q, hy","g.lineTo(x - nx, y - ny)); fin(g); g.lineWidth = 8;\n        const L = (a, b) => a + (b - a) * q, hy"),
# ワニの口の線
("dot(g, 190, -13, 3.4 * q); g.restore(); },","dot(g, 190, -13, 3.4 * q); g.restore(); const ln = 5.5 * q * (1 - sm(.12, .5, bite)); if (ln > .2){ g.strokeStyle = bg; g.lineWidth = ln; g.lineCap = 'round'; g.beginPath(); [[86, 2], [104, -5], [122, 3], [140, -4], [158, 3], [176, -3], [212, 0]].forEach(([x, y], i) => i ? g.lineTo(x, y - (x - 72) * op * .32) : g.moveTo(x, y - (x - 72) * op * .32)); g.stroke(); } },   /* 閉じても、口の線は残す */"),
# 口の動き
("again = hit[i] > 0 && u < 9;","again = hit[i] > 0;"),
("const go = !S.rm && a > 0 && a < 1.2 ?","const go = !S.rm && i < 3 && a > 0 && a < 1.2 ?"),
("bite = !S.rm && a > 0 && a < 1.3 ? sin(PI * clamp(a / .75)) ** 2 + (a > .8 ? .5 * sin(PI * (a - .8) / .5) ** 2 : 0) : S.rm ? .75 : mod(t - 5, 4) < .7 && t > 7 ? sin(PI * mod(t - 5, 4) / .7) ** 2 : .32 * sm(1.3, 1.9, a);",
 "bite = S.rm ? .75 : a < 0 ? (again ? .32 * (1 - sm(0, .3, u)) : 0) : a < .9 ? sin(PI * a / .9) ** 2 : .32 * sm(.9, 1.6, a) * (a > 4 ? 1 - sin(PI * clamp(mod(a - 4, 4) / 1.1)) ** 2 : 1);   // 大きく1回かみ、その後は4秒ごとに、なめらかに閉じて開く"),
("DRAW[i](g, q, S.rm ? 1.2 : t, bg, bite);","DRAW[i](g, q, S.rm ? 1.2 : t, bg, bite, S.rm ? 0 : a);"),
("どの動物も、もとの矢印の先と軸を残す","エイ・ワニ・ヘビは、もとの矢印の先と軸を残す。ペンギンは、軸が体、三角が下り階段になる"),
])
ed('51-zoo-text.js',[
("先の三角はあごやつばさに、軸は胴や尾になり、行き先が分かります。どの動物も、矢印の先と軸の向きを残しているので、変わったあとも矢印として読めます。変わった動物は、案内する向きへ少しだけ進みます。",
 "先の三角はひれや頭やあごに、軸は胴や尾になり、行き先が分かります。エイ・ワニ・ヘビは、矢印の先と軸の向きを残しているので、どちらを指すかが変わりません。ペンギンだけは、軸が体に、三角が下り階段になります。頭を下にすると何の動物か分からなくなるので、向きは階段で伝えます。変わった後は、3つは案内する向きへ少しだけ進み、ペンギンは階段を下り続けます。"),
("'矢印の先の位置と、軸の向き。ここを動かすと、矢印に見えなくなる'","'エイ・ワニ・ヘビは、矢印の先の位置と、軸の向き。ペンギンは「下へ」を、右へ下りる階段で残す'"),
("尾だけをくねらせる／ペンギン＝三角の角をつばさに、軸を太い胴に。目は1つ、腹は片側だけぬいて横顔に'","尾だけをくねらせて先をとがらせる／ペンギン＝軸を、頭を上にした横向きの体に、三角を3段の階段に。目は1つ、くちばしは右'"),
("進んで戻る。ワニは1回かむ'","進んで戻る（ペンギンは進まず、1.5秒に1段ずつ階段を下り続ける）。ワニは大きく1回かみ、その後は4秒ごとに、口を1.1秒かけて閉じて開く。閉じても口の線を残す'"),
("・動物の形：矢印の「先の位置」と「軸の向き」は動かさない。","・動物の形：エイ・ワニ・ヘビは、矢印の「先の位置」と「軸の向き」を動かさない。ペンギンは、軸を体に、三角を階段にする。"),
("背中のとげ、足2本、目。","背中のとげ、足2本、目。口を閉じた時も、地の色の細い線を口に残す。"),
("尾だけをくねらせて細くする。","尾だけをくねらせて、端は細くとがらせる。"),
("ペンギン＝真下へもぐる横顔。三角の先が細いくちばし、三角の両角が先の丸いつばさ、軸が太って胴に。目は1つ。腹は、体の片側だけを地の色でぬく（まん中に大きくぬくと、虫に見える）。足は短く。",
 "ペンギン＝頭を上にして、右下へ下りる階段に立つ横向きの姿。くちばしは右、目は1つ、つばさは体の後ろへ少し開く。腹は、右側だけを地の色でぬく。階段は3段で、足もとの段から右下へ続く。（頭を下にすると、虫や木の実に見える。）"),
("変わった動物は、案内する向きへ少し進んで戻る。","変わったエイ・ワニ・ヘビは、案内する向きへ少し進んで戻る。ペンギンはその場に立ち、1.5秒ごとに、階段を1段分だけ左上へ流し、体を小さくはねさせて、下り続けて見せる。ワニの口は、開き具合を必ず続けて変える（一瞬で飛ばさない）。"),
])
# オコジョ
ed('70-okojo.js',[
("['M232 206 C256 200 281 213 291 234 C297 249 294 263 286 264 C278 264 276 254 270 246 C262 237 250 233 238 233 Z', 118, 0]","['M200 158 C232 166 276 186 292 226 C299 244 296 262 287 264 C278 264 275 252 268 244 C256 234 242 238 226 246 L200 240 Z', 54, 0]"),
("""<label>光の向き<input type="range" min="0" max="360" step="1" value="196" aria-label="光の向き（度）"></label>""","""<label>光の向き<span class="tk"><input type="range" min="0" max="360" step="1" value="196" aria-label="光の向き（度。0が右、90が下、180が左、270が上）"><i aria-hidden="true"><b>右</b><b>下</b><b>左</b><b>上</b><b>右</b></i></span></label>"""),
("(h - 262) / 500","(h - 276) / 500"),
("PD = max(3.5, 3.1 / q)","PD = max(5, 3.5 / q)"),
("(hash(n, j) - .5) * .13","(hash(n, j) - .5) * .06"),
("const len = 25 + 6 * hash(n, 3), p = mod(uu / len + hash(n, 7), 1), d = min(p, 1 - p) * len,","const len = 36, p = mod(uu / len + .16 * hash(n, 7) + .5 * (floor(n / 6) % 2), 1), d = min(p, 1 - p) * len,   /* 6本ずつの束。束の中は針の終わりをそろえ、となりの束とは半分ずらす */\n       "),
("f * f * f * f * .8 + (d < 1.1 ? .75 : 0)","f * f * f * f * .95 + (d < 1.3 ? .7 : 0)"),
])
ed('70-okojo.css',[
("bottom:20px; display:flex;","bottom:30px; display:flex;"),
(".mx-u-mark-okojo input{ flex:1; min-width:0; height:28px;",".mx-u-mark-okojo .tk{ position:relative; flex:1; min-width:0; display:block; height:28px; }\n.mx-u-mark-okojo .tk i{ position:absolute; left:9px; right:9px; top:25px; height:14px; font-style:normal; pointer-events:none; }\n.mx-u-mark-okojo .tk b{ position:absolute; top:0; width:20px; margin-left:-10px; text-align:center; font-size:12px; line-height:14px; font-weight:700; }\n.mx-u-mark-okojo .tk b::before{ content:''; position:absolute; left:9px; top:-15px; width:2px; height:8px; background:#15181c; }\n.mx-u-mark-okojo .tk b:nth-child(2){ left:25%; } .mx-u-mark-okojo .tk b:nth-child(3){ left:50%; } .mx-u-mark-okojo .tk b:nth-child(4){ left:75%; } .mx-u-mark-okojo .tk b:nth-child(5){ left:100%; }\n.mx-u-mark-okojo input{ display:block; width:100%; height:28px;"),
("bottom:52px; gap:10px;","bottom:66px; gap:10px;"),
("bottom:10px; gap:12px; }","bottom:24px; gap:12px; }"),
])
ed('71-okojo-text.js',[
("太さ約3px、1針の長さ22〜27px。針の終わりとふちの長さは、糸ごとにずらす。糸の間に細いみぞ","太さ約4px、1針の長さ約30px。6本ずつの束にして、束の中は向きと針の終わりをそろえ、となりの束とは半分ずらす。糸の間に細いみぞ"),
("太さ約3px、1針22〜27px。糸の間に細いみぞを入れ、1本ずつ見えるようにする。針の終わりと、形のふちの長さを、糸ごとに少しずらす。","太さ約4px、1針約30px。糸の間に細いみぞを入れ、1本ずつ見えるようにする。6本ずつの束にして、束の中は向きと針の終わりをそろえ、となりの束とは半分ずらす。形のふちの長さだけ、糸ごとに少しずらす。"),
("下のつまみで、光を1周させられます。","下のつまみで、光を1周させられます（右・下・左・上の目印つき）。"),
("を、画面の下に幅いっぱいで置く。","を、画面の下に幅いっぱいで置く。つまみの線の下に「右・下・左・上・右」の目印を付ける。"),
])
