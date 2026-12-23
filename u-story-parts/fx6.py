exec(open('fx2.py', encoding='utf-8').read().split("J = '80-hitotsubu.js'")[0])
ed('30-teiden.js', [
 ("rim = li ? '#f0b673' : '#a9c1f2'", "rim = lt ? '#ffc27a' : li ? '#f0b673' : '#a9c1f2'"),
 ("g.globalAlpha = k * (lt ? .3 : .9); g.beginPath();", "g.globalAlpha = k * .9; g.beginPath(); if (lt){ /* 部屋の灯りは後ろから。右のふちにも当たる */ g.moveTo(17, -6); g.quadraticCurveTo(18, -20, 15, -40); g.quadraticCurveTo(13, -49, 6, -51.5); }"),
])
ed('31-teiden-text.js', [
 ('画面はほとんど真っ黒になります', '画面には建物の輪かくだけが残ります'),
 ("消えてから1.2秒は真っ黒のまま待ち", "消えてから1.2秒は、屋上と窓のふちだけがかすかに見える暗さで待ち"),
 ("真っ黒で待つ所にも", "暗いまま待つ所にも"),
 ("ほぼ真っ黒。文は", "残るのは、屋上の線と窓のふちのかすかな線だけ。文は"),
])
