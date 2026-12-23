from ed import ed
P="const na = pr(t, 3.6, .3); if (na > 0){ g.fillStyle = '#0c2a78'; g.beginPath(); g.arc(px, py, 10 * k * na, 0, TAU); g.fill(); }"
ed('30-sagi.js',[("      "+P+"\n",""),("      g.save(); g.translate(px, py); g.rotate(sw.x);","      "+P+"   // 掛け釘は、壁の青\n      g.save(); g.translate(px, py); g.rotate(sw.x);"),("/* 掛け釘は、壁の青。赤い点は、","/* 赤い点は、")])
