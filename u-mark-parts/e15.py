from ed import ed
ed('80-hako.js',[
(", [NC, NR] = nar ? [2, 4] : [4, 2], cw = w / NC, ch = h / NR, a = min(cw, ch) * (nar ? .35 : .37), HC = 4.4;",", a = nar ? w * .29 : h * .285, HC = 4.4;"),
("const CELL = nar ? [[0, 0], [1, 0], [0, 1], [1, 1], [0, 3], [1, 3]] : [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [3, 1]], HERO = 1, tx = S.$('.tx'); Object.assign(tx.style, nar ? { left:0, right:0, top:ch * 2 + 'px', height:ch + 'px' } : { left:cw + 'px', width:cw * 2 + 'px', top:ch + 'px', height:ch + 'px' });",
"""/* 置き方：主役を1つ大きく、ほかの5箱は小さく、机に置いたように少しずつ傾ける。[x, y, 大きさ, 傾き（度）, 色]。最後の1箱は、球根が見えるように開けたまま */
    const SM = nar ? .4 : .36, CELL = nar ? [[.5, .205, 1, 0, 1], [.19, .60, SM, -8, 0], [.5, .635, SM, 6, 2], [.82, .60, SM, -5, 1], [.21, .845, SM, 7, 2], [.65, .845, SM, -6, 0]] : [[.5, .335, 1, 0, 1], [.115, .20, SM, -9, 0], [.215, .545, SM, 7, 2], [.09, .835, SM, -5, 1], [.80, .20, SM, 8, 2], [.88, .655, SM, -7, 0]], HERO = 0, STAY = 5, Z0 = nar ? 1.25 : 1.32, tx = S.$('.tx'); Object.assign(tx.style, { left:0, right:0, top:(nar ? h * .385 : h * .655) + 'px' });"""),
("const box = CELL.map(([i, j], n) => ({ x:(i + .5) * cw, y:(j + .5) * ch, c:COL[[0, 1, 2, 0, 2, 1][n]], s:n === HERO ? .7 : 3.3 + .16 * n, v:n === HERO ? 1 : .62, open:false, pic:null }));",
 "const box = CELL.map(([x, y, k, r, c], n) => ({ x:x * w, y:y * h, k, r:r * PI / 180, c:COL[c], s:n === HERO ? .7 : n === STAY ? 1e9 : 3.1 + .16 * n, v:n === HERO ? 1 : .62, open:n === STAY, pic:null }));"),
("r = a * .185 * k;","r = a * .21 * k;"),
("{ left:b.x - a + 'px', top:b.y - a + 'px', width:a * 2 + 'px', height:a * 2 + 'px' }","{ left:b.x - a * b.k + 'px', top:b.y - a * b.k + 'px', width:a * b.k * 2 + 'px', height:a * b.k * 2 + 'px' }"),
("else { S.skip(); b.s = S.T + .35; b.v = 1; b.re = S.T; }","else { S.skip(); b.re = b.s < 1e9 ? S.T : 0; b.s = S.T + (b.re ? .35 : 0); b.v = 1; }"),
("b.open = false; b.re = 0;","b.open = i === STAY; b.re = 0;"),
("z = lerp(nar ? 2.35 : 2.2, 1, ease.inOutCubic(clamp((t - 3.35) / 1.35))), q = (z - 1) / ((nar ? 2.35 : 2.2) - 1)","z = lerp(Z0, 1, ease.inOutCubic(clamp((t - 3.35) / 1.35))), q = (z - 1) / (Z0 - 1)"),
("for (let j = 0; j < NR; j++) for (let k = 0; k < 9; k++) g.fillRect(-w, j * ch + (k + .5) * ch / 9, w * 3, 1.2);","for (let k = -4; k < 24; k++) g.fillRect(-w, (k + .5) * h / 18, w * 3, 1.2);"),
("if (abs(b.x - cx) * z > w / 2 + a * 1.6 * z || abs(b.y - cy) * z > h / 2 + a * 1.6 * z) continue; ",""),
("g.save(); g.translate(b.x, b.y);\n","g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.scale(b.k, b.k);\n"),
])
ed('80-hako.css',[
("text-align:center; display:flex; flex-direction:column; justify-content:center; align-items:center; word-break:keep-all;","text-align:center; word-break:keep-all; pointer-events:none;"),
("font-size:45px;","font-size:52px;"),
("margin-top:12px; font-size:17px; line-height:1.75;","margin-top:6px; font-size:17px; line-height:1.7;"),
("left:50%; right:auto; margin-left:-40px; top:284px; bottom:auto;","left:auto; right:30px; top:auto; bottom:22px;"),
("top:268px; margin-left:-34px; padding:2px 10px; min-height:0;","right:12px; bottom:12px; padding:2px 10px; min-height:0;"),
])
