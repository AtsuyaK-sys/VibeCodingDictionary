p='90-scent.js';s=open(p,encoding='utf8').read()
def r(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('!!',c,a[:80]); return
    s=s.replace(a,b)
# 横へすべる：場所のずれ uX を、世界の計算に入れる
r("uRp:{ value:0 } };","uRp:{ value:0 }, uX:{ value:0 } };")
r("uniform float uLv, uT, uRp;","uniform float uLv, uT, uRp, uX;")
r("vec2 b = rot(p); float w = bx2","p.x -= uX; vec2 b = rot(p); float w = bx2")
r("vec3 outC(vec3 q, vec3 d){ q.xz = unrot(q.xz);","vec3 outC(vec3 q, vec3 d){ q.xz = unrot(q.xz); q.x += uX;")
r("vec3 refl(vec3 d, vec3 q){ q.xz = unrot(q.xz);","vec3 refl(vec3 d, vec3 q){ q.xz = unrot(q.xz); q.x += uX;")
# 首の穴：中の部屋からふたの下まで通す
r("float sC(vec3 q){ return rb(q - CC, CB, CR); }","float sC(vec3 q){ float a = rb(q - CC, CB, CR), b = max(length(q.xz) - .46, abs(q.y - 6.9) - .9), h = max(.22 - abs(a - b), 0.) / .22; return min(a, b) - h * h * .055; }   // 部屋と、口まで通る首の穴を、なめらかにつなぐ")
r("float tt = sf ? tp : t; if (m == 2) LQ += tt; q += d * tt;","float tt = sf ? tp : t; if (m == 2) LQ += tt; q += d * tt; if (q.y > 7.42){ col = mix(vec3(.10, .07, .035), vec3(.62, .47, .26), smoothstep(.46, .1, length(q.xz))); done = true; break; }   // 首の穴の上は、輪とふたの内がわ")
# 動き
i=s.index("const LOOP = 14.4"); j=s.index("S.frame = (dt)")
s=s[:i]+"""const LOOP = 14.4, ST = LOOP / 4, SX = nar ? 1.6 : 2, say = caption(S, '#1d2324'), v3 = new T.Vector3(); let u = 0, tx = 0, tz = 0, vx = 0, vz = 0, w0 = 0, rp = 0, w = 0; const go = (t) => t < .7 ? t * t / .7 : 1 - (1 - t) * (1 - t) / .3, ph = (t) => { const i = floor(t / ST); return [i, go(inv(.3, 1.6, t - i * ST))]; }, ang = (t) => { const [i, k] = ph(t); return (i + k) * PI / 2 - .32; }, xAt = (t) => { const [i, k] = ph(t); return (i % 2 ? 1 : -1) * SX * (1 - 2 * k); }; // ゆっくり動きだし、きゅっと止まる
    // 液のかたむき：横へ押される力（重力の何倍か）へ向かうばね。硬さは、器の幅と液の深さの式から。4倍ゆっくりなので、力は16倍、硬さは1/16
    S.sim = (dt) => { if (!dt) return; const a0 = ang(u), x0 = xAt(u); u += dt; const v = (xAt(u) - x0) / dt; w = (ang(u) - a0) / dt; if (u >= LOOP) u -= LOOP; const g = (v - w0) / dt * 16 / 981, a = ang(u), gx = g * cos(a), gz = g * sin(a); w0 = v;
      for (let i = 0; i < 2; i++){ const h = dt / 2; vx += (-(tx - gx) * 50 - vx * .8) * h; tx += vx * h; vz += (-(tz - gz) * 130 - vz * .8) * h; tz += vz * h; } rp = damp(rp, clamp(hypot(vx, vz) * .5), 2.4, dt); };
    """+s[j:]
r("turn.rotation.y = a; U.uR","turn.rotation.y = a; turn.position.x = U.uX.value = xAt(u); U.uR")
r("'びんが回る。ふちの黒い線が動く'","'横へすべりながら、90度回る'")
open(p,'w',encoding='utf8',newline='\n').write(s)
