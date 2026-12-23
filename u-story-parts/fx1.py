import io, re
def ed(f, pairs):
    s = io.open(f, encoding='utf-8', newline='').read()
    for a, b in pairs:
        assert s.count(a) == 1, (f, s.count(a), a[:60])
        s = s.replace(a, b)
    io.open(f, 'w', encoding='utf-8', newline='').write(s)
def cut(f, a, b, new):   # a の始めから b の始めまでを new に
    s = io.open(f, encoding='utf-8', newline='').read()
    assert s.count(a) == 1, (f, a[:50], s.count(a)); i = s.index(a); j = s.index(b, i)
    io.open(f, 'w', encoding='utf-8', newline='').write(s[:i] + new + s[j:])

J = '50-sen.js'
cut(J, 'KZ = (T) => (nar ?', "C = { pap:", """/* 場面ごとに「画面に入れる範囲」を決めておく：[秒, 左はしの横位置, 入れる幅]。どの幅の画面でも、主役が切れない */
      SH = nar ? [[0, -6, 716], [1.75, -6, 716], [2.75, 886, 436], [3.7, 886, 436], [4.35, 1262, 440], [4.6, 1262, 440], [5.3, 1650, 620], [5.6, 1650, 620], [6.3, 2560, 440], [6.75, 2560, 440], [7.7, 3560, 700], [8.8, 3560, 700], [9.45, 4290, 420], [10, 4290, 420], [10.7, 4838, 520], [11.95, 4838, 520], [12.8, 5694, 418], [14, 5694, 418]]
        : [[0, 0, 950], [1.75, 0, 950], [2.9, 800, 700], [3.7, 800, 700], [4.35, 1200, 760], [4.6, 1200, 760], [5.3, 1560, 850], [5.6, 1560, 850], [6.3, 2430, 700], [6.75, 2430, 700], [7.7, 3440, 940], [8.8, 3440, 940], [9.45, 4185, 640], [10, 4185, 640], [10.7, 4690, 810], [11.95, 4690, 810], [12.8, 5530, 950], [14, 5530, 950]],
      SHX = SH.map(([t, x]) => [t, x]), SHW = SH.map(([t, , v]) => [t, v]), VWT = (T) => track(SHW, T, ease.inOutSine), KZ = (T) => w / VWT(T), GY = (T) => nar ? track([[0, 412], [11.95, 412], [12.8, 492]], T, ease.inOutSine) : track([[0, 428], [11.95, 428], [12.8, 446]], T, ease.inOutSine), """)
cut(J, "const Z = 5640; li([Z + 14, 410]", "li([Z + 300, 410]); const bx", """const Z = 5640, ZL = nar ? Z + 72 : Z + 14, ZR = nar ? Z + 454 : Z + 640, ZT = nar ? -104 : -24, ZB = nar ? 16 : 44, ZM = (ZL + ZR) / 2; li([ZL, 410], [ZL, ZT], [ZM, ZT], [ZM, ZB], [ZM, ZT], [ZR, ZT], [ZR, ZB], [ZL, ZB], [ZR, ZB], [ZR, 410], [ZL + 8, 410]);                    // 窓わくと、上の小窓のさん
    """)
ed(J, [
  (", ENDX = (vw) => Z + (nar ? 268 : 327) - vw * (nar ? .5 : .46);", ";"),
  ("cam = (T) => { let s = 0; for (let i = -6; i <= 6; i++) s += hx(T + i * .11); const VW = w / KZ(T); s = s / 13 - VW * (nar ? .66 : .6); s = lerp(0, max(0, s), sm(1.7, 3, T)); return lerp(s, ENDX(VW), sm(11.7, 12.8, T)); };",
   "cam = (T) => { let s = 0; for (let i = -4; i <= 4; i++) s += hx(T + i * .06); s /= 9; const V = VWT(T), x = track(SHX, T, ease.inOutSine); return T < 1.8 || T > 12.6 ? x : clamp(x, s - V * .9, s - V * .1); };   // 線の先は、いつも画面の中に置く"),
  ("g.fillRect(Z + 24, 50, 626, 368)", "g.fillRect(ZL + 10, ZT + 10, ZR - ZL, 410 - ZT)"),
  ("g.translate(0, GY); g.scale(K, K)", "g.translate(0, GY(T)); g.scale(K, K)"),
  ("VW = w / K; g.drawImage(paper", "VW = VWT(T); g.drawImage(paper"),
  ("g.lineWidth = nar && lw < 9 ? 5.4 : lw;", "g.lineWidth = nar && lw < 9 ? min(6, 2.9 / K) : lw;"),
  ("(1.1 + .6 * (1 - on)) * lerp(1, .8, fin)); }", "((nar ? 1.5 : 1.3) + .6 * (1 - on)) * lerp(1, .62, fin)); }"),
])
cut(J, "g.fillStyle = C.red; g.fillRect(-15, -19, 30, 38);", "g.restore(); };", """g.fillStyle = C.red; g.fillRect(-15, -19, 30, 38);
      /* 切手の絵：大小2本のつくし。頭のうろこと、茎のはかま（ギザギザのえり）で、つくしと分かる */
      const tk = (x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#fffdf6'; g.fillRect(-1.7, -22, 3.4, 22); for (const q of [-5, -14]){ g.beginPath(); g.moveTo(-2, q + 3); g.lineTo(-5, q - 4); g.lineTo(-2, q - 1.4); g.lineTo(0, q - 5); g.lineTo(2, q - 1.4); g.lineTo(5, q - 4); g.lineTo(2, q + 3); g.fill(); } g.beginPath(); g.moveTo(-5.4, -21); g.bezierCurveTo(-7.4, -28, -4, -36, 0, -37); g.bezierCurveTo(4, -36, 7.4, -28, 5.4, -21); g.closePath(); g.fill(); g.strokeStyle = C.red; g.lineWidth = 1.15; g.lineCap = 'butt'; g.beginPath(); for (const q of [-24.5, -28.5, -32.5]){ g.moveTo(-7, q - 1.5); g.lineTo(-3.5, q + 1.2); g.lineTo(0, q - 1.5); g.lineTo(3.5, q + 1.2); g.lineTo(7, q - 1.5); } g.stroke(); g.restore(); };
      tk(-4, 16, .88); tk(7.6, 16, .56); g.fillStyle = '#fffdf6'; g.fillRect(-12, 15, 24, 1.5); """)
cut(J, "const pen = (g, x, y) =>", "const nx0 =", """const pen = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(.62); g.fillStyle = '#ecd2a0'; shp(g, [[0, 0], [-9, -32], [9, -32]]); g.fillStyle = C.ink; shp(g, [[0, 0], [-3.4, -12], [3.4, -12]]); g.fillStyle = '#173a94'; g.beginPath(); g.moveTo(-9, -31); g.lineTo(-4.5, -35); g.lineTo(0, -31); g.lineTo(4.5, -35); g.lineTo(9, -31); g.lineTo(9, -206); g.lineTo(-9, -206); g.fill(); g.fillStyle = '#4f7fe0'; g.fillRect(-3, -206, 6, 171); g.fillStyle = C.ink; g.fillRect(-9, -212, 18, 7); g.restore(); };   // 青い鉛筆
    """)
X = '51-sen-text.js'
ed(X, [
  ('祖母が青いペンで「つくし」と書きます。', '祖母が青い鉛筆で「つくし」と書きます。'),
  ("['余白', '紙の色のままの所を画面の半分以上残す。線の先は、左から約60%の所']", "['画面に入れる範囲', '場面ごとに、主役の全体が入る左はしと幅を先に決める（ポストとバイク700px、もつれ940px、朝日640px、窓950px）。スマホは入れる幅だけを変える（436・700・420・418）']"),
  ("['寄り引き', '村と船は1.36倍に寄り、荒れた海は1.06倍まで引き、水平線で1.5倍に寄る']", "['寄り引き', '村と船は約1.36倍に寄り、荒れた海はほぼ1倍まで引き、水平線で約1.5倍に寄る。止まって見せる時間は0.3〜1.3秒']"),
  ("（スマホは文字以外を5.4pxで描き、縮めて使う）", "（スマホは縮めても約2.9pxに見える太さにする）"),
  ('赤いペンで「つくし」と続け字で書く', '線と同じ青の鉛筆で「つくし」と続け字で書く'),
  ('1.8秒で書き、ペンは右上へ離れる。', '1.8秒で書き、鉛筆は右上へ離れる。'),
  ('（白いギザギザのふち、つくしの絵）', '（白いギザギザのふち。絵は大小2本のつくしで、頭のうろこ模様と茎のギザギザのはかまを入れる。ただの丸と棒にしない）'),
  ('線がまん中でぐしゃぐしゃにもつれる。', '線が画面のまん中でぐしゃぐしゃにもつれる。もつれの全体が画面に入るまでカメラを引く。'),
  ('最後に窓わく、コップ、つくしを描いて線を止める。', '最後に窓わく（上に小窓のさん）、コップ、つくしを描いて線を止める。窓わくの四すみまで、画面に入れる。'),
  ('・画面は横へ進み、線の先がいつも左から約60%の所に来る。村と船では寄り、荒れた海では引く。', '・画面は横へ進む。場面ごとに「左はしと、入れる幅」を決め、主役（ポスト、家なみ、山、船、もつれ、朝日、ビル、窓）の全体が入ってから次へ動く。スマホでは幅の数字だけを変え、窓は縦長にする。'),
])
cut(X, "// カメラは線の先の", "` });", """// 場面ごとに [秒, 左はし, 入れる幅] を決める。同じ数が続く間は、カメラが止まる
const shots = phone
  ? [[7.7, 3560, 700], [8.8, 3560, 700], [9.45, 4290, 420], …]
  : [[7.7, 3440, 940], [8.8, 3440, 940], [9.45, 4185, 640], …];
const [left, span] = lookUp(shots, T);           // 間はなめらかにつなぐ
const zoom = canvasWidth / span;
const camX = clamp(left, headX - span * .9, headX - span * .1);   // 線の先は必ず画面の中`
""".rstrip('\n').rstrip('`'))
