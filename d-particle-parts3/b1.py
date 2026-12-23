from ed import F
f=F('90-balloon.js'); R=f.R
f.span("const N = nar ? 48 : 72, CO","\n    /* 景色","const N = nar ? 40 : 72, ROWS = nar ? 8 : 6, LN = ROWS / 2, PW = nar ? 4.5 : 13.6, PZ = nar ? 1.9 : 1.95, Z0 = nar ? 4.4 : 3.6, A = nar ? 4.35 : 13.2, B = nar ? 6.0 : 4.5, YC = nar ? 9.0 : 7.4, UP = 2.6, RT = 12.5, WAIT = .5;")
i=f.t.index("const pads = [], gx"); j=f.t.index("\n",i)
f.t=f.t[:i]+"""const pads = []; for (let i = 0; i < N; i++){ const q = i % ROWS, row = q < LN ? q * 2 : (q - LN) * 2 + 1; pads.push([lerp(-PW, PW, i / (N - 1)) + (r() - .5) * .10, Z0 - row * PZ + (r() - .5) * .14, row >> 1]); }"""+f.t[j:]
i=f.t.index("    /* 道：場所から"); j=f.t.index("    if (nar){ cam.position",i)
f.t=f.t[:i]+"""    /* 道：輪の上を、どこでも同じ間かくで1列に進む（長さの表 AL から場所を引く）。自分の場所の真上の近くで列に入り、1周して、また真上からおりる */
    const AN = 720, AL = new Float32Array(AN + 1); for (let i = 1; i <= AN; i++){ const p = (i - .5) / AN * TAU; AL[i] = AL[i - 1] + hy2(A * Math.cos(p), B * Math.sin(p)) * TAU / AN; } const LEN = AL[AN], VR = LEN / RT, ringS = (p) => { const n = Math.floor(p / TAU), q = (p / TAU - n) * AN, i = Math.min(AN - 1, q | 0); return n + lerp(AL[i], AL[i + 1], q - i) / LEN; }, ringP = (s) => { const n = Math.floor(s), g = (s - n) * LEN; let a = 0, b = AN; while (b - a > 1){ const m = (a + b) >> 1; AL[m] <= g ? a = m : b = m; } return (n + (a + (g - AL[a]) / (AL[b] - AL[a])) / AN) * TAU; };
    const ZL = (k) => (nar ? 1.7 : .9) - k * 1.8, OFF = nar ? .5 : 1.6, sIn = [], sOut = [], tIn = [], tOut = []; for (let i = 0; i < N; i++){ const x = pads[i][0] * (nar ? .82 : .83); sIn.push(ringS(Math.asin(clamp(-(x - OFF) / A, -.97, .97)))); sOut.push(ringS(Math.asin(clamp(-(x + OFF) / A, -.97, .97)))); } const T0 = UP + WAIT - RT * sIn[0]; for (let i = 0; i < N; i++){ tIn.push(T0 + RT * (sIn[i] + i / N)); tOut.push(T0 + RT * (1 + sOut[i] + i / N)); } const LOOP = tOut[N - 1] + UP + .6, bz = (a, b, c, d, t) => { const q = 1 - t; return a * q * q * q + 3 * b * q * q * t + 3 * c * q * t * t + d * t * t * t; };
    const fly = (i, t, o) => { const [x, z, ln] = pads[i], a = tIn[i], b = tOut[i], zl = ZL(ln); o[3] = 0; if (t <= a - UP || t >= b + UP){ o[0] = x; o[1] = 0; o[2] = z; o[3] = t <= a ? sm(a - UP - 1.1, a - UP - .2, t) : 0; return 0; } if (t < a || t > b){ const back = t > b, k = back ? (b + UP - t) / UP : (t - a + UP) / UP, p = ringP(back ? sOut[i] : sIn[i]), dx = -A * Math.cos(p), dy = B * Math.sin(p), m = VR * UP / 3 / hy2(dx, dy) * (back ? 1 : -1) * .8, jx = -A * Math.sin(p), jy = YC - B * Math.cos(p); o[0] = bz(x, x, jx + dx * m, jx, k); o[1] = bz(0, 0, jy + dy * m, jy, k); o[2] = lerp(z, zl, sm(.1, .95, k)); o[3] = back ? .15 : 1; return k; } const p = ringP((t - T0) / RT - i / N); o[0] = -A * Math.sin(p); o[1] = YC - B * Math.cos(p); o[2] = zl; o[3] = Math.max(0, Math.sin(p)) * .8; return 1; };
"""+f.t[j:]
R("const t = u - WAIT - i * DT, k","const t = u, k"); R(".10 * Math.sin(tm * 1.1 + i) * k",".04 * Math.sin(tm * 1.1 + i) * k")
i=f.t.index("if (k > 0) air++;"); j=f.t.index("  }, { cam:[0, 4, 38]",i)
f.t=f.t[:i]+"""if (k >= 1) low++; }
      aP.needsUpdate = aS.needsUpdate = true; UT.value = tm; say(low === N ? '2つの風で、空に大きな輪ができた' : u < tIn[0] - UP * .6 || u > tOut[N - 1] + UP ? '夜明け。気球が、野原にならぶ' : u >= tOut[0] ? 'おりた気球が、もとの野原にもどる' : u < T0 + RT * .36 ? '上がった気球を、低い風が左へ運ぶ' : '高い風は、逆向き。右へ運ぶ'); };
"""+f.t[j:]
R("let air = 0, low = 0;","let low = 0;")
R("u = 1.7, tm","u = .9, tm")
f.save()
