from ed import F
f=F('93-sheep.js'); R=f.R
R("N = nar ? 32 : 58","N = nar ? 32 : 56")
i=f.t.index("    /* 扇の席："); j=f.t.index("    grazeAt(1).forEach",i)
f.t=f.t[:i]+"""    /* 扇の席：門をかなめにして、左右へ約56度ずつ開く。弧を6本ならべ、先に抜けた羊ほど外がわの弧へ */
    const ARC = nar ? [7, 7, 6, 5, 4, 3] : [13, 12, 11, 9, 7, 4], AMX = .98, seat = new Uint8Array(N), first = ARC.map((_, i) => ARC.slice(0, i).reduce((a, b) => a + b, 0)); let nth = 0, fullAt = -1;
    const sit = (i, side) => { let g = 0; while (g < 5 && nth >= first[g + 1]) g++; nth++; const n = ARC[g], want = clamp(P[i * 2] / 1.0, -1, 1) * .8; let b = 0, bd = 99; for (let q = 0; q < n; q++){ if (seat[first[g] + q]) continue; const d = Math.abs((q / (n - 1) * 2 - 1) - want) + r() * .25; if (d < bd){ bd = d; b = q; } } seat[first[g] + b] = 1; const a = (b / (n - 1) * 2 - 1) * AMX + (r() - .5) * .04, q = 1 - g * .158 + (r() - .5) * .025, x = Math.sin(a) * q * (nar ? 4.1 : 11.6), z = .7 + Math.cos(a) * q * (nar ? 8.6 : 8.3); HB[i * 2] = x; HB[i * 2 + 1] = side * z; HA[i] = Math.atan2(x, side * z); };
"""+f.t[j:]
R("FX = nar ? 3.7 : 11.6","FX = nar ? 3.5 : 11.6")
R("cam.position.set(5.5, 14.5, 17.5); cam.fov = 2 * Math.atan(Math.max(6.1, 12.6 / S.asp) / hy3(5.5, 14.5, 17.5)) * 180 / PI; cam.lookAt(0, 0, .3);","cam.position.set(4.2, 18.2, 14.6); cam.fov = 2 * Math.atan(Math.max(6.6, 12.8 / S.asp) / hy3(4.2, 18.2, 14.6)) * 180 / PI; cam.lookAt(0, 0, .1);")
R("RUN = nar ? 17 : 20;","RUN = nar ? 16 : 20;")
f.save()
