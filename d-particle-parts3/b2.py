from ed import F
f=F('90-balloon.js'); R=f.R
R("o[2] = lerp(z, zl, sm(.1, .95, k));","o[2] = z;")
R("o[2] = zl; o[3] = Math.max","o[2] = lerp(z, zl, sm(0, 1.7, Math.min(t - a, b - t))); o[3] = Math.max")
f.save()
