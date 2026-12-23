from ed import ed
ed('50-packet.js',[
# 布は、織った1本を「できあがりの絵」に1回だけ書く
("    // 布：1本＝1画素の小さな絵に、輪の順で書きこむ\n    const cl = document.createElement('canvas'); cl.width = NC; cl.height = NR; const cg = cl.getContext('2d'), row = cg.createImageData(NC, 1); let","    // 布：織った1本を、織り目ごと「できあがりの絵」へ1回だけ書く。毎回はそれを下へずらして置くだけ\n    const cl = document.createElement('canvas'), rw = document.createElement('canvas'), DR = Math.round(RH * dpr); cl.width = Math.round(w * dpr); cl.height = NR * DR; rw.width = NC; rw.height = 1; const cg = cl.getContext('2d'), rg = rw.getContext('2d'), row = rg.createImageData(NC, 1); let"),
("cg.putImageData(row, 0, head); count++; };","rg.putImageData(row, 0, 0); cg.setTransform(1, 0, 0, 1, 0, 0); cg.imageSmoothingEnabled = false; cg.drawImage(rw, 0, 0, NC, 1, 0, head * DR, NC * CW * dpr, DR); cg.save(); cg.beginPath(); cg.rect(0, head * DR, cl.width, DR); cg.clip(); cg.setTransform(dpr, 0, 0, dpr, 0, head * DR - (count % 2) * RH * dpr); cg.fillStyle = pat; cg.fillRect(0, 0, w + CW, RH * 2); cg.restore(); cg.setTransform(1, 0, 0, 1, 0, 0); cg.fillStyle = side; cg.fillRect(0, head * DR, cl.width, DR); count++; };"),
("    const YN = 9; for (let i = NR; i > 0; i--) weave(-(i - 1 + YN) / RATE);\n",""),
("const pat = g.createPattern(wv, 'repeat'); ","const pat = cg.createPattern(wv, 'repeat'), side = cg.createLinearGradient(0, 0, cl.width, 0); pat.setTransform(new DOMMatrix([1 / dpr, 0, 0, 1 / dpr, 0, 0])); side.addColorStop(0, 'rgba(4,8,22,.2)'); side.addColorStop(.3, 'rgba(4,8,22,0)'); side.addColorStop(1, 'rgba(4,8,22,.16)');\n    const YN = 9; for (let i = NR; i > 0; i--) weave(-(i - 1 + YN) / RATE);"),
("q.addColorStop(.74, 'rgba(255,250,235,.04)');","q.addColorStop(.62, 'rgba(255,250,235,0)'); q.addColorStop(.74, 'rgba(255,250,235,.04)');"),
(" q = c.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(4,8,22,.2)'); q.addColorStop(.3, 'rgba(4,8,22,0)'); q.addColorStop(1, 'rgba(4,8,22,.16)'); c.fillStyle = q; c.fillRect(0, FELL, w, h - FELL); });"," });"),
("const y0 = FELL - RH + f * RH, a = NR - head; g.drawImage(cl, 0, head, NC, a, 0, y0, NC * CW, a * RH); if (head) g.drawImage(cl, 0, 0, NC, head, 0, y0 + a * RH, NC * CW, head * RH); g.imageSmoothingEnabled = true;","const y0 = Math.round((FELL - RH + f * RH) * dpr) / dpr, a = NR - head, u = DR / dpr; g.drawImage(cl, 0, head * DR, cl.width, a * DR, 0, y0, w, a * u); if (head) g.drawImage(cl, 0, 0, cl.width, head * DR, 0, y0 + a * u, w, head * u); g.imageSmoothingEnabled = true;"),
("g.save(); g.translate(0, y0 + (count % 2) * RH); g.fillStyle = pat; g.fillRect(0, -RH * 2, w, h - FELL + RH * 4); g.restore(); g.drawImage(light, 0, 0, w, h);","for (const [p, q] of [[FELL, FELL + (h - FELL) * .07], [FELL + (h - FELL) * .62, h]]){ const s = Math.floor(p), e = Math.ceil(q); g.drawImage(light, 0, s, w, e - s, 0, s, w, e - s); }"),
("for (let q = 0; q < 4; q++){ g.beginPath(); let any = false; for (let i = 0; i < N2 - 1; i++){ if (o.c[i] !== q) continue;","for (let q = 0; q < (a > 1.5 ? 4 : 1); q++){ g.beginPath(); let any = false; for (let i = 0; i < N2 - 1; i++){ if (a > 1.5 && o.c[i] !== q) continue;"),
("while (i < N2 - 1 && o.c[i] === q)","while (i < N2 - 1 && (a <= 1.5 || o.c[i] === q))"),
("line(o, y, a, wd * .45);","g.lineCap = 'butt'; g.lineJoin = 'bevel'; line(o, y, a, wd * .45); g.lineCap = g.lineJoin = 'round';"),
("g.lineWidth = wd * .28;","g.lineCap = 'butt'; g.lineJoin = 'bevel'; g.lineWidth = wd * .28;"),
])
ed('80-dead.js',[
("const wide = (path, col, sh = 1) =>","const wide = (path, col, sh = 1, end = h + 10) =>"),
("g.lineTo(w + 40, h + 10); g.lineTo(-20, h + 10);","g.lineTo(w + 40, end); g.lineTo(-20, end);"),
("'#cdd2cb', .8);","'#cdd2cb', .8, SY + 12);"),("'#a9b9b7', .9);","'#a9b9b7', .9, SY + 12);"),
("g.fillStyle = 'rgba(165,207,198,.42)'; g.fillRect(0, SY, w, h - SY);","g.fillStyle = 'rgba(165,207,198,.42)'; g.fillRect(SX - PX * 2.2, SY, PX * 4.4, PX);"),
])
