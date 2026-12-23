import sys
from ed import ed as _ed
def ed(p,L):
    if p[:2] in sys.argv[1:] : _ed(p,L)
# はりねずみ
ed('20-hari.js',[
("lift = V([.10, .10, .10, .06, 0], v) * R","lift = V([.145, .145, .14, .06, 0], v) * R"),
("nr = V([.085, .09, .10, .13, .145], v) * R, ny = -V([.135, .135, .14, .15, .15], v) * R, k = sm(1.4, 3, v), ro = min(5, R * .09);","nr = V([.085, .09, .10, .13, .145], v) * R, ny = -V([.135, .135, .14, .15, .15], v) * R, k = sm(1.4, 3, v);"),
("      g.fillStyle = BG; g.beginPath(); g.arc(cx, -lift, R + ro, -SP - .1, 0); g.lineTo(cx + R + ro, -2); g.lineTo(-.95 * R - ro, -2); g.lineTo(-1.0 * R - ro, -.36 * R); g.closePath(); g.fill(); g.fillStyle = BK;\n","      g.fillStyle = BK;   /* 足：平らな足の裏から、つま先を前（鼻の方）へ出す。後ろ足は大きく、前足は細い */\n"),
("for (const [fx, q] of [[-.33, 0], [.34, 1]]){ const up = on * max(0, sin(st + q * PI)) * .09 * R; g.beginPath(); g.ellipse(fx * R + on * cos(st + q * PI) * .05 * R, -.075 * R - up, .115 * R * leg, .075 * R, 0, 0, TAU); g.fill(); }",
 "for (const [fx, z] of [[-.36, .8], [.27, 1.15]]){ const F = (x, y) => [(fx + x * z * leg) * R, y * R]; g.beginPath(); g.moveTo(...F(.075, -.17)); g.lineTo(...F(.06, -.02)); g.quadraticCurveTo(...F(.055, 0), ...F(.03, 0)); g.lineTo(...F(-.15, 0)); g.quadraticCurveTo(...F(-.20, -.005), ...F(-.17, -.04)); g.quadraticCurveTo(...F(-.10, -.055), ...F(-.055, -.09)); g.lineTo(...F(-.055, -.17)); g.closePath(); g.fill(); }"),
("（1px を3つに割った細かさ。スマホの画面と同じくらい）","（1px を縦横2つに分けた細かさ）"),
("ceil(RR[i] * 1.5), 3, () => {})","ceil(RR[i] * 1.5), 2, () => {})"),
("W = c.width / 3, H = c.height / 3","W = c.width / 2, H = c.height / 2"),
("R0 * 1.12 + 4, GY","R0 * 1.16 + 4, GY"),
("const up = nar && i === 1, u = i ? clamp((t - T[i]) / D[i]) : 1, e = ease.inOutCubic(u), j = max(0, i - 1), R = up ? RR[1] : lerp(RR[j], RR[i], e), x = up ? PX[1] : lerp(PX[j], PX[i], e), y = up ? PY[1] + (1 - ease.outCubic(clamp(u * 1.5))) * R * 1.2 : lerp(PY[j], PY[i], e), n = 32 >> j, m = i ? sm(.42, .95, u) : 0;",
 "const u = i ? clamp((t - T[i]) / D[i]) : 1, j = max(0, i - 1), R = RR[i], x = PX[i], y = PY[i] + (1 - ease.outCubic(clamp(u * 2))) * R * 1.25, n = 32 >> j, m = i ? sm(.5, 1, u) : 0;   /* 子は、できあがった大きさのまま地面の線の下から出て、出きってから毛をまとめる */"),
("g.save(); if (up){ g.beginPath(); g.rect(0, 0, w, PY[1]); g.clip(); }   /* スマホの下の段：親をまたがず、下の線の裏から出る */","g.save(); if (u < 1){ g.beginPath(); g.rect(0, 0, w, PY[i]); g.clip(); }"),
("hog(g, x, y, R, N, M, v, u < 1 && i && !up && !K ? u * 26 : 0, sh);","hog(g, x, y, R, N, M, v, sh);"),
("const hog = (g, x, y, R, n, m, v = 0, st = 0, jig = 0) => {\n      const on = st ? 1 : 0, lift","const hog = (g, x, y, R, n, m, v = 0, jig = 0) => {\n      const lift"),
("g.translate(0, -lift - on * abs(sin(st)) * .025 * R);","g.translate(0, -lift);"),
])
ed('21-hari-text.js',[
("いちばん大きい看板の形から1ぴきずつ生まれ、大きさが半分になるたびに毛が2本ずつまとまって、","いちばん大きい看板の親の右に、半分ずつ小さい子が地面の下から1ぴきずつ出て、出るたびに毛が2本ずつまとまり、"),
("いちばん小さい2つは、とがった鼻と背の山がすぐ読めるように描き分け、丸い窓に拡大して見せます。","いちばん小さい2つは、毛よりも鼻と背の山を残すように描き分け、丸い窓に拡大して見せます。"),
("実際の大きさで描いた絵を、点のまま大きくする'","実際の大きさで、1pxを縦横2つに分けた細かさ（細かい画面と同じくらい）で描き、その点のまま大きくする'"),
("0.7〜3.75秒に4ひき。1ぴき1.05秒から0.65秒へ、だんだん短く。","0.7〜3.75秒に4ひき。1ぴき1.05秒から0.65秒へ、だんだん短く。前半で出て、後半で毛をまとめる。"),
("最後は「とがった鼻・目・背の山・2本の毛」だけで読める形にする。","最後は「鼻・目・背の山・2本の毛」だけの形にする。足は、平らな足の裏からつま先を前へ出し、前足を細く、後ろ足を大きくする（半円にすると車輪に見える）。"),
("中には、実際の大きさで描いた絵を、点のまま2倍・4倍にして見せる。","中には、実際の大きさで（1pxを縦横2つに分けた細かさで）描いた絵を、点のまま2倍・4倍にして見せる。"),
("0.7秒から、親の後ろから子が鼻を先にして歩いて出て、右へ進みながら半分に縮む。縮む後半で、となり合う毛が2本ずつ寄って1本になる。次の子は、その子の後ろから出る。1ぴきの時間は1.05秒から0.65秒へ短くしていく。手前の1ぴきのまわりには、地の色のふちを付けて、重なりを見分けられるようにする。","0.7秒から、親の右どなりで、半分の大きさの子が地面の線の下からせり上がる。大きさは変えず、線より下は見せない。出きってから、となり合う毛が2本ずつ寄って1本になる。続けて次の子が、その右に出る。親や、となりの子には重ねない。1ぴきの時間は1.05秒から0.65秒へ短くしていく。"),
("下の段の1ぴき目は、親をまたがず、下の線の裏から出す。",""),
])
# 渡し場
ed('40-shio.js',[
("OY = nar ? 46 : 16","OY = nar ? 54 : 16"),
("bottom:FT - 32 + 'px'","bottom:FT - 41 + 'px'"),
("il[i].style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;","const up = nar && i; il[i].style.transform = `translate(${x}px, ${up ? 17 : y}px) translate(-50%, -50%)`; if (up) il[i].style.color = C.wh;   /* スマホの小さい島は、名前を島の上の海に置く */"),
("h - FT - (nar ? 12 : 13));","h - FT - 14);"),
])
# 球根
ed('81-hako-text.js',[("引いた後も約5〜6割。","引いた後も約5〜6割（スマホは約3割）。")])
# 四日目の客
ed('60-kyaku.js',[
("MS = [1.9, 1.9, 1.9, 1.9, 1.45], FY = [248, 248, 280, 248, 320]","MS = [1.75, 1.75, 1.75, 1.75, 1.1], FY = [217, 217, 204, 217, 285]"),
("g.lineTo(s * 13, -2); g.moveTo(0, -36); g.lineTo(-s * 13, -2); g.stroke(); g.beginPath(); g.moveTo(-9, -72); g.quadraticCurveTo(0, -79, 9, -72); g.lineTo(18, -22); g.lineTo(-18, -22); g.closePath(); g.fill();",
 "g.lineTo(s * 17 + 1, -4); g.lineTo(s * 17 + 6, -4); g.moveTo(0, -36); g.lineTo(-s * 17 + 1, -4); g.lineTo(-s * 17 + 6, -4); g.stroke(); g.beginPath(); g.moveTo(-5, -80); g.lineTo(5, -80); g.lineTo(5, -73); g.quadraticCurveTo(17, -71, 17, -60); g.lineTo(16, -30); g.lineTo(-17, -30); g.lineTo(-17, -60); g.quadraticCurveTo(-17, -71, -5, -73); g.closePath(); g.fill();"),
("g.lineCap = 'round'; g.lineWidth = 9;","g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 7.5;"),
("g.moveTo(-9, -66); g.lineTo(-17 + s * 3, -38);","g.moveTo(-13, -64); g.lineTo(-22 + s * 3, -40);"),
])
ed('61-kyaku-text.js',[
("身長は字の高さの約8割。","身長は字の高さの約7割。頭と肩、開いた足が、窓の中に入る高さにする。"),
("身長は字の高さの約8割と大きくし、窓をまたいで見えるようにする。","身長は字の高さの約7割と大きくし、帽子・頭・肩と、交互に開く足が窓の中に見える高さで歩かせる。"),
("ここでは胸から上だけを見せる。","ここでは肩から上だけを見せる。"),
])
