from ed import ed
s=open('20-honey.js',encoding='utf8').read()
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
def rep(a,b):
    global s
    assert a in s,a[:80]; s=s.replace(a,b)
# 光：たまりの大きさ uPile.w に合わせる
rep("vec3(.86, .20 + uPile.z, .78)","vec3(.86 * uPile.w, .12 + .08 * uPile.w + uPile.z, .78 * uPile.w)")
rep("たまりのふくらみ\n","たまりのふくらみ, たまりの広さ\n")
rep("length(p.xz / vec2(.86, .78))","length(p.xz / vec2(.86, .78) / uPile.w)")
# 状態
cut("let turn = 3.2,","    const mh = ","""let turn = 3.2, top = .46, fall = 0, ld = .2, lean = 0, state = 0, n = 0, hitM = 0, clk = 0, first = true, bth = 0, rt = top, pool = .7, side = 0, seen = 1e9; const FT = 2.6, LOOP = 23.2, bulge = new Spring(0, 1.0, .4), veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;background:#f0ddb0;opacity:0;pointer-events:none'; S.box.insertBefore(veil, S.box.querySelector('.mx-d-material-cap'));
""")
cut("    const mh = ","    const mr = ","""    const hs = () => .55 + .45 * pool, mh = (r) => { const q = clamp(1 - Math.pow(r / (.9 * pool), 2)); return Math.pow(q, .50) * (.160 * hs() + bulge.x) + .11 * Math.exp(-r * r / .045) + .004 * Math.sin(r * 34 - turn * .8) * Math.exp(-Math.pow((r - .33) / .16, 2)) - .004; };
    // 注いだ量は、毎秒ほぼ同じ。塔に入っていない分が、たまりを広げる
    S.sim = (dt) => { clk += dt; if (clk >= LOOP){ clk -= LOOP; first = false; top = rt = .46; state = 0; fall = 0; n = 0; side = 0; lean = 0; } turn += RATE * dt; if (state === 0){ top += dt * .072; rt = top; lean = damp(lean, inv(.5, HIGH, top) * .03, 3, dt); if (top > HIGH){ state = 1; fall = 0; hitM = 0; bth = turn * TAU; n++; } } else { fall += dt / FT; if (fall >= .46 && !hitM){ hitM = 1; bulge.v += .16; } if (fall >= 1){ state = 0; top = rt = LOW; lean = 0; } }
      if (!state) ld = [.18, PI - .25, .30][n % 3]; side = state ? Math.max(side, sm(.40, .92, fall)) : damp(side, 0, .55, dt); const held = state ? .046 * (1 - sm(.35, .95, fall)) : .10 * Math.max(0, top - .25); pool = damp(pool, Math.pow((.118 + .0073 * clk - held) / .25, .4), clk < .05 ? 1e3 : 4, dt); bulge.step(dt); };
""")
# 糸：くずれる間は、倒れた塔の上に落ちる
rep("KT = 2.5, NS = 210, w1 = state ? sm(0, .45, fall) * (1 - sm(.62, 1, fall)) : 0, pit = PIT * (1 - .38 * w1), dx = Math.cos(ld), dz = Math.sin(ld);",
"""KT = state ? 2.5 - 2.0 * sm(0, .07, fall) * (1 - sm(.62, .98, fall)) : 2.5, NS = 210, pit = PIT, dx = Math.cos(ld), dz = Math.sin(ld), W = VC + 1;
      // 塔が横へたおれる形：曲がりは根もとほど大きい。bend＝先の向き、melt＝たまりへ溶けこむ度合い
      const bend = state ? 2.25 * Math.pow(sm(0, .56, fall), 1.15) : 0, melt = state ? sm(.40, .97, fall) : 0, hb = .20, LT = HIGH - hb, SPX = [], SPY = [], SPA = []; { let x = 0, y = hb; for (let i = 0; i <= 40; i++){ const u = i / 40, f = bend * (1 - (1 - u) * (1 - u)); SPX.push(x); SPY.push(y); SPA.push(f); x += Math.sin(f) * LT / 40 * (1 + .25 * bend / 2.25); y += Math.cos(f) * LT / 40; } }
      body0();""")
rep("y = top - pit * age;","y = rt - pit * age;")
rep("dy = (H - top) *","dy = (H - rt) *"); rep("y = top + dy;","y = rt + dy;")
rep("(1 + .022 * age + .35 * w1)","(1 + .022 * age)"); rep("y = Math.max(y, .03); fl = 1 - .35 * w1; }","y = Math.max(y, .03); }")
# 胴
i=s.index("      const y0 = top - pit * 1.05, W = VC + 1;"); j=s.index("      for (let i = 0; i <= MR; i++){ const r = .9 * Math.pow"); s=s[:i]+s[j:]
s=s.replace("body0();","""{ const c0 = state ? 1.05 - .95 * sm(0, .06, fall) : 1.05, y0 = top - pit * c0, bt = state ? bth : th, sq = 1 - .97 * melt; let hi = 0; for (let i = 0, o = 0; i <= VR; i++){ const v = i / VR, yy = lerp(y0, .03, v), age = (top - yy) / pit, r0 = RT * (1 + .03 * age), mg1 = (1 - .90 * sm(1.2, 4.4, age)) * (1 - .75 * melt), sf = Math.max(sm(1.2, 3.4, age), melt), cap = Math.sqrt(1 - Math.pow(1 - clamp((age - c0) / .75), 2)), k = clamp(1 - age / 6.5), kk = k * k, fr = yy > .15 ? .20 * Math.exp(-(yy - .15) / .055) : .20 + .24 * sm(.15, .105, yy), end = i === VR ? 0 : 1;
        const g = clamp((yy - hb) / LT) * 40, gi = Math.min(39, Math.floor(g)), gf = g - gi, up = yy > hb, px = up ? lerp(SPX[gi], SPX[gi + 1], gf) : 0, py = up ? lerp(SPY[gi], SPY[gi + 1], gf) : yy, an = up ? lerp(SPA[gi], SPA[gi + 1], gf) : 0, ca = Math.cos(an), sa = Math.sin(an), fat = 1 + melt * (.55 + .35 * clamp(g / 40)), ground = mh(px);
        for (let j = 0; j <= VC; j++, o += 3){ const c = CA[j], s = SA[j], cl = c * dx + s * dz, cp = s * dx - c * dz; let ph = age - (bt / TAU - j / VC); ph -= Math.floor(ph); const d = Math.min(ph, 1 - ph), q = d * pit / r0, b = lerp(Math.sqrt(Math.max(0, 1 - q * q)), .86 + .14 * Math.cos(TAU * ph), sf), R = (RC + .004 * age + r0 * (1 - (1 - b) * mg1) + fr) * cap * end;
          const al = px + (cl * R + lean * kk * 2.2) * ca * (up ? fat : 1) - cl * lean * .55 * k * sa; let Y = py - (cl * R + lean * kk * 2.2) * sa - cl * lean * .55 * k * ca; const pr = cp * R * (up ? fat : 1); if (state && up){ const gd = ground - .012; Y = gd + (Y - gd) * sq; if (Y < gd - .05) Y = gd - .05; if (melt) Y -= .03 * sm(.7, 1, melt); }
          vp[o] = al * dx - pr * dz; vp[o + 1] = Y; vp[o + 2] = al * dz + pr * dx; if (state && Math.abs(al) < .10 && Math.abs(pr) < .10 && Y > hi) hi = Y; } }
      if (state) rt = Math.max(LOW, Math.min(rt, hi + .02));
      for (let i = 0, o = 0; i <= VR; i++){ const u0 = i ? -W * 3 : 0, u1 = i < VR ? W * 3 : 0; for (let j = 0; j <= VC; j++, o += 3){ const l = o + (j ? -3 : (VC - 1) * 3), m = o + (j < VC ? 3 : -(VC - 1) * 3), ax = vp[m] - vp[l], ay = vp[m + 1] - vp[l + 1], az = vp[m + 2] - vp[l + 2], bx = vp[o + u1] - vp[o + u0], by = vp[o + u1 + 1] - vp[o + u0 + 1], bz = vp[o + u1 + 2] - vp[o + u0 + 2]; let X = ay * bz - az * by, Y = az * bx - ax * bz, Z = ax * by - ay * bx, q = Math.sqrt(X * X + Y * Y + Z * Z); if (q < 1e-9){ X = 0; Y = 1; Z = 0; q = 1; } vn[o] = X / q; vn[o + 1] = Y / q; vn[o + 2] = Z / q; } }
      vg.attributes.position.needsUpdate = vg.attributes.normal.needsUpdate = true; }""")
# たまり：広がり＋倒れた側のふくらみ
i=s.index("      for (let i = 0; i <= MR; i++){ const r = .9 * Math.pow"); j=s.index("      U.uPile.value.set(top"); s=s[:i]+"""      const mx = .34, la = .055 * side; for (let i = 0; i <= MR; i++){ const r = .9 * pool * Math.pow(i / MR, .9), e = .008; mr[i] = r; my[i] = mh(r); md[i] = (mh(r + e) - mh(Math.max(0, r - e))) / (r < e ? r + e : 2 * e); } { const P3 = mp.array, N3 = mn.array; for (let j = 0, o = 0; j <= MS; j++){ const s = j / MS * TAU, c1 = Math.sin(s), s1 = Math.cos(s), to = Math.max(0, c1 * dx + s1 * dz), wob = (1 + .035 * Math.sin(s * 3 + 1) + .02 * Math.sin(s * 5)) * (1 + .07 * side * to * to); for (let i = 0; i <= MR; i++, o += 3){ const r = mr[i] * wob, X = c1 * r, Z = s1 * r * .92; let gx = md[i] * c1, gz = md[i] * s1, Y = my[i]; if (la > .001){ const a = X * dx + Z * dz - mx, b = Z * dx - X * dz, f = la * Math.exp(-(a * a / .062 + b * b / .040)) * clamp((1 - i / MR) * 5); Y += f; const ga = -2 * a / .062 * f, gb = -2 * b / .040 * f; gx += ga * dx - gb * dz; gz += ga * dz + gb * dx; } const l = 1 / Math.sqrt(gx * gx + gz * gz + 1); P3[o] = X; P3[o + 1] = Y; P3[o + 2] = Z; N3[o] = -gx * l; N3[o + 1] = l; N3[o + 2] = -gz * l; } } } mp.needsUpdate = mn.needsUpdate = true; under.scale.set(pool, 1, pool); veil.style.opacity = Math.max(sm(LOOP - .7, LOOP - .05, clk), first ? 0 : sm(.55, 0, clk));
"""+s[j:]
rep("U.uPile.value.set(top, BASE, bulge.x, 0)","U.uPile.value.set(rt, BASE, bulge.x, pool)")
i=s.index("      say(state ?"); j=s.index("; };\n",i); s=s[:i]+"say(state && bend > .22 ? (melt > .35 ? 'たおれた塔が、たまりに溶けて広げる' : '高くなりすぎて、横へたおれる') : !state && top < LOW + .12 && n ? 'くずれた所から、また巻きはじめる' : '糸が輪を描き、1周ごとに積み重なる')"+s[j:]
open('20-honey.js','w',encoding='utf8',newline='\n').write(s)
