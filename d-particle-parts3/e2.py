from ed import F
f=F('90-balloon.js'); R=f.R
R("UP = 2.7, RING = 9.6, DT = (RING + 1.7) / N, WAIT = .6, LOOP = WAIT + N * DT + RING + UP * 2 + 1.0","UP = 2.4, RING = 8.8, DT = (RING + 4.1) / N, WAIT = .6, LOOP = WAIT + N * DT + RING + UP * 2 + .7")
R("o[2] = lerp(z, lz, sm(0, 1, k))","o[2] = lerp(z, lz + (back ? 2.8 : 0), sm(0, 1, k))")
R("o[1] = j[1]; o[2] = lz;","o[1] = j[1]; o[2] = lz + 2.8 * (t - UP) / RING;")
R("low >= N * .80","low >= N * .655 && lead > UP + RING * .92")
R("tg = new T.IcosahedronGeometry(1, 1)","tg = (() => { const g = new T.IcosahedronGeometry(1, 3), a = g.attributes.position; for (let i = 0; i < a.count; i++){ const k = 1 + .30 * noise(a.getX(i) * 2.2 + 5, a.getY(i) * 2.2, 4) + .12 * noise(a.getX(i) * 6 + a.getZ(i) * 4, a.getY(i) * 6, 9); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, a.getZ(i) * k); } g.computeVertexNormals(); return g; })()")
R("tn = nar ? 46 : 120","tn = nar ? 26 : 62"); R("still:12.4","still:11.8")
f.save()
