from ed import F
f=F('93-sheep.js'); R=f.R
i=f.t.index("    { const n = 60, g"); j=f.t.index("\n",i); f.t=f.t[:i]+f.t[j+1:]
R("if (nar) x = clamp(x, -4.6, 4.6);","if (nar) x = clamp(x, -4.6, 4.6); if (x * sd > 0) x *= .60; /* 犬が回りこむ道を、片側にあけておく */")
i=f.t.index("if (u > RUN - 2.6 || !c){"); j=f.t.index("return [gx, gz]; };",i)
f.t=f.t[:i]+"if (!c){ const lx = (nar ? 4.3 : 10) * dir; if (u < RUN - 3.4){ gx = .2; gz = 1.7 * sd; } else if (D[2] * dir < .3 || Math.abs(D[0]) < Math.abs(lx) - 1.4 && Math.abs(D[2]) < 2.4){ gx = lx; gz = 1.25 * dir; } else { gx = lx; gz = (nar ? 9.6 : 7.4) * dir; } } "+f.t[j:]
f.save()
