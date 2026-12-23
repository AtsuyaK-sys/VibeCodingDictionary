from ed import F
f=F('92-popcorn.js'); R=f.R
R("popG(11 + k * 7, 5)","popG(11 + k * 7, 3)"); R("new T.SphereGeometry(1, 12, 9)","new T.SphereGeometry(1, 9, 6)")
R("RB = (y) =>","TX = nar ? 1.98 : 2.75, TZ = 1.78, RB = (y) =>")
R("    for (let k = 0; k < 2; k++){ const g = S.group(W);","""    /* ほうろうのお盆。こぼれた分を受けて、鍋ごと次と入れかわる */
    const rs = (x, z, q) => { const s = new T.Shape(); s.moveTo(-x + q, -z); s.lineTo(x - q, -z); s.absarc(x - q, -z + q, q, -PI / 2, 0); s.lineTo(x, z - q); s.absarc(x - q, z - q, q, 0, PI / 2); s.lineTo(-x + q, z); s.absarc(-x + q, z - q, q, PI / 2, PI); s.lineTo(-x, -z + q); s.absarc(-x + q, -z + q, q, PI, PI * 1.5); return s; }, gT = new T.ExtrudeGeometry(rs(TX + .10, TZ + .10, .34), { depth:.03, bevelEnabled:false, curveSegments:8 }).rotateX(-PI / 2).translate(0, -.128, 0), gE = (() => { const s = rs(TX + .14, TZ + .14, .38), h = rs(TX + .05, TZ + .05, .30); s.holes.push(h); return new T.ExtrudeGeometry(s, { depth:.12, bevelEnabled:true, bevelSize:.012, bevelThickness:.012, bevelSegments:2, curveSegments:8 }).rotateX(-PI / 2).translate(0, -.12, 0); })(), navy = new T.MeshPhysicalMaterial({ color:'#1c3350', roughness:.35, clearcoat:.7, clearcoatRoughness:.12 }), trayM = new T.MeshPhysicalMaterial({ color:'#b9c3c4', roughness:.42, clearcoat:.4, clearcoatRoughness:.2 });
    for (let k = 0; k < 2; k++){ const g = S.group(W); for (const [q, m] of [[gT, trayM], [gE, navy]]){ const x = new T.Mesh(q, m); x.castShadow = q === gE; x.receiveShadow = true; g.add(x); }""")
R("tab.position.set(0, -.14, 3.2)","tab.position.set(0, -.135, 3.2)"); R("FLOOR = -.14","FLOOR = -.098")
R("[0, -.09], [.96, -.09]","[0, -.092], [.96, -.092]")
R("if (P[a + 2] < -2.6 + rr) P[a + 2] = -2.6 + rr;","if (y < FLOOR + .5){ P[a] = clamp(P[a], -TX + rr, TX - rr); P[a + 2] = clamp(P[a + 2], -TZ + rr, TZ - rr); }")
R("vx += Math.cos(a) * q * .55; vz += Math.sin(a) * q * .55 + .25;","vx += Math.cos(a) * q * .42; vz += Math.sin(a) * q * .36 + .12;")
R("vec3(.98, .93, .80), cr)","vec3(.95, .87, .69), cr)"); R("vec3(.80, .56, .22)","vec3(.74, .47, .15)"); R("vec3(.10, .082, .05) * cr","vec3(.060, .046, .024) * cr")
i=f.t.index("    { const HY = nar"); j=f.t.index("\n",i)
f.t=f.t[:i]+"""    cam.near = 1; cam.far = 40; L.U.uN.value.set(1, 40); let zk = 0; /* カメラ：はじめは上から底の種に寄り、かさが増えるのに合わせて、引きながら低くなる */
    const shoot = () => { const s = clamp((u - (LOOP - SW)) / SW), k = s > 0 ? 1 - ease.inOutSine(s) : sm(POP0 + .9, POP0 + 5.4, u); zk = k; const el = lerp(nar ? 1.02 : .98, nar ? .56 : .47, k), di = 9.2, hy = lerp(.10, nar ? .78 : .74, k), hh = lerp(Math.max(.98, 1.05 / S.asp), Math.max(nar ? 1.6 : 1.62, (nar ? 1.72 : 2.6) / S.asp), k); cam.position.set(0, hy + Math.sin(el) * di, Math.cos(el) * di); cam.lookAt(0, hy, 0); cam.fov = 2 * Math.atan(hh / di) * 180 / PI; cam.updateProjectionMatrix(); L.U.uF.value = lerp(di - .1, di - .75, k); L.U.uA.value = lerp(.035, .010, k) * S.cv.height; };"""+f.t[j:]
R("S.frame = () => { const s = clamp(","S.frame = () => { shoot(); const s = clamp(")
f.save()
