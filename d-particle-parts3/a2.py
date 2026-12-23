from ed import F
f=F('91-arch.js'); R=f.R
R("per = 330,","per = 620,")
R("for (let i = 0; i < 5; i++){ const a = i / 5 * TAU, b = (i + 1) / 5 * TAU; s.tri([0, 0, .15], [Math.cos(a), Math.sin(a), 0], [Math.cos(b), Math.sin(b), 0]); }","for (let i = 0; i < 10; i++){ const a = i / 10 * TAU, b = (i + 1) / 10 * TAU, p = i % 2 ? .48 : 1.1, q = i % 2 ? 1.1 : .48; s.tri([0, 0, .15], [Math.cos(a) * p, Math.sin(a) * p, 0], [Math.cos(b) * q, Math.sin(b) * q, 0]); }")
R("o.scale.setScalar(h * (.018 + .020 * r()))","o.scale.setScalar(h * (.014 + .016 * r()))")
f.save()
