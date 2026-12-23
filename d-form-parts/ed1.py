exec(open('ed.py',encoding='utf-8').read())
E('30-letter.js',[("    const UF = { key:{ value:0 } }, wood","""    // 段と段の境目に、少し内側へ入れたうすい板をはさむ（斜めから見た時、境目のすき間から奥の暗い所が点になって見えるのを防ぐ）
    { const n = B.length, cross = (p, q, c, s) => { const a = Math.max(p[c] - p[s] / 2, q[c] - q[s] / 2) + .003, b = Math.min(p[c] + p[s] / 2, q[c] + q[s] / 2) - .003; return b - a > .01 ? [(a + b) / 2, b - a] : null; }; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++){ const p = B[i], q = B[j], gap = (H / N / p[6] + H / N / q[6]) / 2; if (q[1] - p[1] < 1e-6) continue; if (q[1] - p[1] > gap + 1e-6) break; const X = cross(p, q, 0, 3), Z = cross(p, q, 2, 4); if (X && Z) B.push([X[0], p[1] + H / N / p[6] / 2, Z[0], X[1], Z[1], p[5], H / N / .008]); } }
    const UF = { key:{ value:0 } }, wood""")])
p='10-evert.js'
s=open(p,encoding='utf-8',newline='').read(); L=s.split('\n'); k=[i for i,l in enumerate(L) if l.startswith('    const ink = new T.MeshBasicMaterial')]; assert len(k)==1; L.pop(k[0]); k=[i for i,l in enumerate(L) if '赤い面と青磁の面が交わる線：' in l]; assert len(k)==1; L.pop(k[0]); open(p,'w',encoding='utf-8',newline='').write('\n'.join(L))
E(p,[
("let line = null; [ink, m2].forEach((q, i) => { const c = S.add(g, q, mesh); line = line || c; c.frustumCulled = false; c.castShadow = false; c.renderOrder = i + 1; });","{ const c = S.add(g, m2, mesh); c.frustumCulled = false; c.castShadow = false; }"),
("ink.opacity = sm(1.88, 1.5, A); line.visible = A < 1.88; ",""),
(" m2.transparent = true; // 線のあとに描くため",""),
(", lw0:{ value:.0014 }",""),
(" ['交わる線', '赤と青磁の面がすりぬける所に、生成り #e9dcc4 の細い線を1本。面が重なって通りぬけていることが分かる'],"," ['交わる所', '赤と青磁の面がすりぬける所は、色の境目だけで見せる。線を足すと、2枚がほとんど重なる所で、ぎざぎざに見える'],"),
])
cut(p,"・面の交わる線：赤い面を描き","\n・網の目","・面の交わる所：表の面（赤）と裏の面（青磁）を、同じ形で2回描く。すりぬける所は、色の境目だけで見せる（線を足すと、2枚がほとんど重なる所で、ぎざぎざに見える）。2枚がふれそうに近い段階では、中になる面を polygonOffset で少し奥へ送る。")
E('40-dome.js',[("ふくらむ途中で約0.85倍の距離まで近より","ふくらむ途中で約0.85倍（スマホは約0.9倍）の距離まで近より")])
