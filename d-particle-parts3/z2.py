from ed import F
f=F('92-popcorn.js'); R=f.R
R("dome.position.set(sx, H * .8, 0); dome.scale.set(R1 * .96, Math.max(.01, dh - H * .8 + .04), R1 * .96);","dome.position.set(sx + .16, H * .8, -.13); dome.scale.set(R1 * 1.04, Math.max(.01, dh - H * .8 + .08), R1 * 1.04);")
R("pops[v].setMatrixAt(n[v]++, o.matrix); o.updateMatrix(); shd.setMatrixAt(i, o.matrix);","pops[v].setMatrixAt(n[v]++, o.matrix); /* 山の、日かげ側の粒の影は、山の中身の影にまとめる */ if (dh > H + .12 && P[k + 1] > H && Math.hypot(P[k], P[k + 2]) < R1 * 1.1 && P[k] * .77 - P[k + 2] * .64 > -.1) o.scale.setScalar(0); o.updateMatrix(); shd.setMatrixAt(i, o.matrix);")
f.save()
f=F('00-base.js'); R=f.R
R("top < 0 ? 1.9 + top : 1.9 * (1 - top / .75)","top < 0 ? 2.2 + top : 2.2 * (1 - top / .75)")
R("(nar ? .60 : .76) - (nar ? .32 : .48)","(nar ? .54 : .60) - (nar ? .26 : .32)")
f.save()
