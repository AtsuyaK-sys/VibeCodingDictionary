from ed import F
f=F('93-sheep.js'); R=f.R
R("return q.map(p => [p[0], p[1] * sd, r() * TAU]); };","/* 犬が待つ角は、あけておく */ const kx = (nar ? 3.75 : 10) * sd, kz = nar ? 9 : 7.4; for (const p of q){ const d = hy2(p[0] - kx, p[1] - kz); if (d < 1.9){ p[0] = clamp(kx - Math.sign(kx) * (1.7 + r()), -FX, FX); p[1] = Math.max(1.7, p[1] - 1.2 * r()); } } return q.map(p => [p[0], p[1] * sd, r() * TAU]); };")
R("D[0] = nar ? 3.6 : 9.6; D[2] = nar ? 8.6 : 6.6;","D[0] = nar ? 3.75 : 10; D[2] = nar ? 9 : 7.4;")
f.save()
