from ed import F
f=F('91-arch.js'); R=f.R
R("GAP = .012","GAP = .006"); R("BACK = 3.0","BACK = 4.6")
R("const bk = u > HOLD ? ease.inOutSine((u - HOLD) / BACK) : 0, t = bk ? Math.max(0, 0) : u;","const bk = u > HOLD ? (u - HOLD) / BACK : 0;")
R("const bt = (1 - seq[v] / NV) * .62; const out = v < 0 ? 0 : clamp((bk - .18 - bt * .9) / .16);","const out = clamp((bk - .52 - (NV - 1 - seq[v]) / 13 * .36) / .12);")
R("1 - sm(.0, .16, bk) * 0","1 - sm(.40, .48, bk)"); R("1 - sm(.52, .62, bk)","1 - sm(.40, .50, bk)"); R("1 - sm(.0, .5, bk)","1 - ease.inOutSine(clamp(bk / .40))")
R("const set = bk ? 1 :","const set = bk ? 1 - sm(.42, .50, bk) :")
R("let p; if (bk){","let p; if (bk){ /* 支えがもどって持ち上がってから、かなめ石から順にはずす */")
R("'もう一度、石を1個ずつ'","bk < .5 ? '支えをもどして、もう一度' : 'かなめ石から、順にはずす'")
R("m.position.x = x + (e ? .34 : -.34) * k * 0 + (e ? 0 : (x < 0 ? -1 : 1) * .30 * k)","m.position.x = x + (e ? 0 : Math.sign(x) * .30 * k)")
R("{ const k = seq[v]; return v === KEY ? clamp((t - (SET - 1.35)) / 1.35) : clamp((t - k * ST) / .62 + 0); }","v === KEY ? clamp((t - (SET - 1.35)) / 1.35) : clamp((t - seq[v] * ST) / .62)")
R("p = prog(v, u); const e","p = prog(v, u); const e"); R("o.scale.setScalar(p <= 0 && v !== KEY ? 0 : p <= 0 && u < SET - 1.35 && !bk ? 0 : 1); if (p <= 0) o.scale.setScalar(0);","o.scale.setScalar(p > 0 ? 1 : 0);")
f.save()
