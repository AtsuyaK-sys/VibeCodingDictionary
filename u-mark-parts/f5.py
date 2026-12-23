from ed import ed
ed('40-shio.js',[
("translate(${x}px, ${up ? 17 : y}px)","translate(${x}px, ${y}px)"),
("名前を島の上の海に置く */","名前を島のすぐ上の海に置き、ふちに合わせて動かす */"),
("      g.drawImage(row, 0, h - FT, w, FT);","      if (nar){ const [bx, by] = at(B); il[1].style.transform = `translate(${bx}px, ${max(15, by - (B[2] - (lv - .95) / 13) * s - 12).toFixed(1)}px) translate(-50%, -50%)`; }\n      g.drawImage(row, 0, h - FT, w, FT);"),
])
