from ed import F
f=F('00-base.js'); R=f.R
R("nar ? 1.05 : 1.55)) / dn","nar ? 1.3 : 1.55)) / dn"); R("パソコンの幅で約23度","パソコンの幅で約25度。押す棒の両はしも入る"); R("画角23度の望遠","画角25度の望遠")
f.save()
f=F('91-arch.js'); R=f.R
R("for (const x of [-1.05, 1.05]) for (const z of [-.5, .5])","for (const x of [-.95, .95]) for (const z of [-.5, .5])")
R("{ depth:.2, bevelEnabled:false }); g.translate(0, 0, -.1); const m = new T.Mesh(g, wood);","{ depth:e ? .2 : .30, bevelEnabled:false }); g.translate(0, 0, e ? -.1 : z > 0 ? -.08 : -.22); const m = new T.Mesh(g, e ? wood : red);")
R("const raft = S.group(W), WE = [];","const red = new T.MeshStandardMaterial({ color:'#c8331a', roughness:.55 });   // 抜くくさびだけ、朱にぬる\n    const raft = S.group(W), WE = [];")
R("(e ? 0 : Math.sign(x) * .54 * wk)","(e ? 0 : Math.sign(x) * (.54 * wk + .20 * (bk ? wk : sm(OFF, OFF + .35, u))))")
R("Math.max(3.36,","Math.max(3.66,")
i=f.t.index("const aim = () => {"); j=f.t.index("MV.multiplyMatrices",i)
f.t=f.t[:i]+"""const VW0 = [0, 0, HV], VW1 = nar ? [1.02, .72, 1.95] : [0, .78, 1.22], VW2 = nar ? [0, 1.45, HV * .74] : [0, 1.60, 2.10]; const aim = () => { /* まず、抜くくさびへ寄る。石が押し合う時に、アーチ全体まで引き、支えが沈む時にもとへ。水の中のカメラも同じだけ動かす */ const k1 = u > HOLD ? 0 : sm(SET - .4, SET + .5, u), k2 = sm(OFF - .55, OFF + .15, u), k3 = sm(AWAY - .1, AWAY + 1.5, u), [x, y, hv] = VW0.map((v, i) => lerp(lerp(lerp(v, VW1[i], k1), VW2[i], u > HOLD ? 0 : k2), v, k3)); for (const [c, s] of [[cam, 1], [c2, -1]]){ c.fov = 2 * Math.atan(hv / DI) * 180 / PI; c.position.set(x + (nar ? .55 : 1.1), s * (EY + .55), DI); c.lookAt(x, s * y, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); } """+f.t[j:]
R("NPF = 40, puff","NPF = 48, puff")
R("float t = (uP - aD.w) / 1.7;","float t = (uP - aD.w) / 1.25;")
R("vec4 v = viewMatrix * vec4(aD.xy - vec2(0., .10 * k + .75 * k * k), aD.z, 1.); v.xy += position.xy * (.16 + .95 * sqrt(k));","float s1 = fract(id * 3.7), s2 = fract(id * 7.9); vec4 v = viewMatrix * vec4(aD.xy + vec2((s2 - .5) * .42 * sqrt(k), -.06 * k - .62 * k * k), aD.z + .15 * k, 1.); v.xy += position.xy * (.10 + (.16 + .30 * s1) * sqrt(k));")
R("smoothstep(.28, .68, n) * (1. - k) * smoothstep(0., .08, k) * .75","smoothstep(.30, .56, n) * (1. - k) * smoothstep(0., .06, k) * .9")
i=f.t.index("for (let i = 0; i < NPF; i++){"); j=f.t.index("puff.geometry.setAttribute('aD'",i)
f.t=f.t[:i]+"/* 12か所のつぎ目から4つずつ。ならび方も、出る時刻もふぞろいに */ const js = [1, 3, 4, 7, 8, 10, 11, 13, 16, 17, 19, 20]; for (let i = 0; i < NPF; i++){ const g = i >> 2, a = (js[g] / NV - .5) * PI, rr = RI + TH * ((g * .618) % 1 * .75 + r() * .22); a4.push(Math.sin(a) * rr, SP + Math.cos(a) * rr, D / 2 + .06, (g * .37) % 1 * .42 + r() * .07); } "+f.t[j:]
f.save()
