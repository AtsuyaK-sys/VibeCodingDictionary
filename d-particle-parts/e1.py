from ed import F
f=F('10-bridge.js')
f.R("r = rng(91);","r = rng(91), AW = nar ? [-.866, -.5] : [.45, -.893];   // AW：カメラと反対の向き。雨はこちらから吹き、傘もこちらへかしげる")
f.R("sunOf(S, W, [-5, 12, -4], '#fff3e0', 1.5, 11);","sunOf(S, W, [-1.4, 12, -1.6], '#fff3e0', 1.5, 11);")
f.span("    const N = 36, R0 = .46","    // 傘の形：","""    const N = 26, R0 = .46, V = 1.25, LOOP = 13, HP = 10.5, SEED = [49, 19, 42], A = [], COL = ['#8f1717', '#a3231b', '#7c1420'], IV = ['#e6d9bd', '#dccdab', '#ece2cc'];
    for (let i = 0; i < N; i++){ const d = i % 2 ? -1 : 1; A.push({ d, ph:r() * TAU, h:1.80 + r() * .26, sc:.94 + r() * .12, tz:0, hero:i === 10, col:(d > 0 ? COL : IV)[Math.floor(r() * 3)], kim:['#4d6a8c', '#74698a', '#74865f', '#96665a', '#5f7d92'][Math.floor(r() * 5)] }); }
    /* はじめは、橋のどこにも赤と白がばらばらにいる。見えない両はし（±10.5m）はつながっていて、人の流れは途切れない */
    const start = (seed) => { const q = rng(seed); A.forEach((a, i) => { a.x = ((i + .5) / N * 2 - 1) * HP + (q() - .5) * 1.2; a.z = (q() * 2 - 1) * (HW - .6); a.v = V * (1 + (q() - .5) * .16); a.vx = a.d * V; a.vz = 0; a.near = 0; }); for (let k = 0; k < 80; k++) for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++){ const a = A[i], b = A[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.sqrt(dx * dx + dz * dz) || .01; if (d < 1.15){ const f = (1.15 - d) / d * .3; a.x -= dx * f; b.x += dx * f; a.z = clamp(a.z - dz * f, -HW + .5, HW - .5); b.z = clamp(b.z + dz * f, -HW + .5, HW - .5); } } };
""")
f.span("    const kg2 = new T.LatheGeometry(","    A.forEach((a, i) => { cc.set(a.hero","""    /* 着物の人：肩とそで・帯・えり・結った髪。右手で傘の柄を持つ */
    const join = (...gs) => { const g = new T.BufferGeometry(); for (const k of ['position', 'normal']) g.setAttribute(k, new T.Float32BufferAttribute(gs.flatMap(x => Array.from((x.index ? x.toNonIndexed() : x).attributes[k].array)), 3)); return g; };
    const kg2 = new T.LatheGeometry([[.0, 1.5], [.06, 1.49], [.10, 1.44], [.165, 1.38], [.175, 1.2], [.155, 1.0], [.18, .8], [.19, .45], [.165, .12], [.15, .1]].map(p => new T.Vector2(...p)), 10); kg2.scale(1, 1, 1.3); const slv = (z, rx, rz, x) => { const g = new T.BoxGeometry(.15, .46, .10); g.translate(0, -.20, 0); g.rotateX(rx); g.rotateZ(rz); g.translate(x, 1.40, z); return g; };
    const body = inst(S, W, join(kg2, slv(-.22, .30, .5, .02), slv(.20, -.12, 1.15, .02)), new T.MeshStandardMaterial({ color:'#fff', roughness:.9 }), N), hd = new T.SphereGeometry(.112, 10, 8); hd.translate(.02, 1.60, 0); const bun = new T.SphereGeometry(.055, 8, 6); bun.translate(-.09, 1.66, 0);
    const head = inst(S, W, join(hd, bun), new T.MeshStandardMaterial({ color:'#1b1512', roughness:.5 }), N, false), obi = inst(S, W, join(new T.CylinderGeometry(.172, .172, .20, 12, 1, true).scale(1, 1, 1.3).translate(0, 1.04, 0), new T.BoxGeometry(.10, .26, .26).translate(-.19, 1.08, 0), new T.CylinderGeometry(.075, .12, .05, 10).scale(1, 1, 1.2).translate(0, 1.47, 0)), new T.MeshStandardMaterial({ color:'#d9c79c', roughness:.8 }), N, false);
    const stick = inst(S, W, new T.CylinderGeometry(.018, .018, 1.0, 6).translate(0, -.52, 0), new T.MeshStandardMaterial({ color:'#d8b06a', roughness:.45 }), N), cap = inst(S, W, new T.CylinderGeometry(.012, .04, .07, 10).translate(0, .02, 0), new T.MeshStandardMaterial({ color:'#120f0e', roughness:.4 }), N);
    const fg = new T.BoxGeometry(.21, .05, .09), feet = inst(S, W, fg, new T.MeshStandardMaterial({ color:'#d6cdb6', roughness:.8 }), N * 2), cc = new T.Color();
    /* 足もとの、濃い影 */
    const sb = inst(S, W, new T.PlaneGeometry(1, 1).rotateX(-PI / 2), new T.ShaderMaterial({ transparent:true, depthWrite:false, vertexShader:'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader:'varying vec2 q; void main(){ gl_FragColor = vec4(.012, .010, .010, .80 * smoothstep(1., .15, length(q))); }' }), N, false); sb.renderOrder = 6;
""")
f.R("vec3 b = vec3(aR.x - (y - 3.) * .16, y, aR.y + (y - 3.) * .05);","vec3 b = vec3(aR.x + (y - 3.) * WX, y, aR.y + (y - 3.) * WZ);")
f.R("vec4(b + vec3(-.16, 1., .05) * (.55 + .5 * aR.w), 1.)","vec4(b + vec3(WX, 1., WZ) * (.55 + .5 * aR.w), 1.)")
f.R("vertexShader:'attribute vec4 aR; uniform float uT; varying float k, ed;","vertexShader:`const float WX = ${(AW[0] * .17).toFixed(3)}, WZ = ${(AW[1] * .17).toFixed(3)};` + 'attribute vec4 aR; uniform float uT; varying float k, ed, al;")
f.R("k = position.y; ed = position.x; gl_Position = projectionMatrix * p; }', fragmentShader:'varying float k, ed;","k = position.y; ed = position.x; al = .30 + .70 * fract(aR.z * 17.); gl_Position = projectionMatrix * p; }', fragmentShader:'varying float k, ed, al;")
f.R(".72 * smoothstep(0., .25, k)",".72 * al * smoothstep(0., .25, k)")
f.R("s * (1. - t) * .8);","s * (1. - t) * (.18 + .62 * sd * sd));")
f.span("    /* すれ違いの計算：","    if (nar){ cam.fov = 47;","""    /* すれ違いの計算：反対向きの人とは横に1.45mあけようとし、同じ向きの人とは前後の列へ寄る。1秒60回の決まった刻みで進めるので、どの端末でも同じ列になる */
    const step = (h) => { for (const a of A){ a.fx = (a.d * a.v - a.vx) / .5; a.fz = -a.vz / .5; a.near = 0; }
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++){ const a = A[i], b = A[j], dz = b.z - a.z; let dx = b.x - a.x; if (dx > HP) dx -= 2 * HP; else if (dx < -HP) dx += 2 * HP; const lx = Math.abs(dx), lz = Math.abs(dz); if (lx > 6.5) continue; const d = Math.sqrt(dx * dx + dz * dz) || .01;
        if (d < 1.4){ const f = Math.min(5.2 * Math.exp((.82 - d) / .16), 16), nx = dx / d, nz = dz / d; a.fx -= nx * f * .6; a.fz -= nz * f; b.fx += nx * f * .6; b.fz += nz * f; }
        if (a.d !== b.d){ const s = lz > .02 ? Math.sign(dz) : (i + j) % 2 ? 1 : -1, t = dx * a.d / (2 * V); if (t > -.4 && t < 2.6 && lz < 1.45){ const f = (1.45 - lz) / 1.45 * 7 / (Math.max(t, 0) + .6); a.fz -= s * f; b.fz += s * f; } if (lx < .9 && lz < 1.35){ const e = Math.sign(dz) * (1 - lx / .9); a.near += e; b.near -= e; } }
        else if (lx > .5 && lx < 5 && lz < 2){ const k = clamp(dz, -.6, .6) * 3 * (1 - lx / 5), q = dx * a.d > 0 ? a : b, o = q === a ? b : a, g = q === a ? 1 : -1; q.fz += g * k; o.fz -= g * k * .6; } }      // 同じ向きの、前の人の後ろへ寄る
      for (const a of A){ const e = HW - .5; a.fz += 6 * Math.exp((-e - a.z) / .16) - 6 * Math.exp((a.z - e) / .16); a.vx += a.fx * h; a.vz += clamp(a.fz, -9, 9) * h; const sp = Math.hypot(a.vx, a.vz), mx = a.v * 1.3; if (sp > mx){ a.vx *= mx / sp; a.vz *= mx / sp; } a.x += a.vx * h; a.z = clamp(a.z + a.vz * h, -HW + .3, HW - .3); a.ph += Math.abs(a.vx) * h * 4.9; if (a.x > HP) a.x -= 2 * HP; if (a.x < -HP) a.x += 2 * HP; a.tz = damp(a.tz, clamp(a.near, -1, 1) * .34, 7, h); } };
    /* 列の数：手すりから手すりへ人を順に見て、向きが変わる回数＋1。となりの列との間が1mより広い時だけ「列」と数える */
    const count = () => { const q = [...A].sort((a, b) => a.z - b.z); let c = 1, g = 9; for (let i = 1; i < N; i++) if (q[i].d !== q[i - 1].d){ c++; g = Math.min(g, q[i].z - q[i - 1].z); } return g > 1 && c < 5 ? c : 0; };
    let tm = 0, u = 0, acc = 0, turn = 0, lanes = 0, kept = 0, made = 0; start(SEED[0]);
    S.sim = (dt) => { tm += dt; u += dt; if (u > LOOP){ u -= LOOP; acc = 0; made = kept = 0; start(SEED[++turn % 3]); } acc += dt; while (acc > 1 / 60 - 1e-6){ acc -= 1 / 60; step(1 / 60); lanes = count(); kept = lanes ? kept + 1 / 60 : 0; if (kept > .25) made = lanes; } };
""")
f.R("cam.position.set(5.2, 15, 3); } else cam.position.set(-2.6, 15.4, 5.2);","cam.position.set(4.6, 15.2, 2.65); } else cam.position.set(-2.3, 15.8, 4.6);")
f.R("head.instanceMatrix = body.instanceMatrix;","head.instanceMatrix = obi.instanceMatrix = body.instanceMatrix;")
f.span("    S.frame = (dt) => { uT.value = tm;","  }, { cam:[0, 14, 8]","""    const tq = new T.Quaternion().setFromAxisAngle(new T.Vector3(AW[1], 0, -AW[0]), .24);   // 雨の来る方へ約14度かしげる
    S.frame = (dt) => { uT.value = tm;
      A.forEach((a, i) => { const s = Math.sin(a.ph), bob = Math.abs(Math.cos(a.ph)) * .03, yaw = Math.atan2(-a.vz, a.vx); O.position.set(a.x + a.d * .06 + AW[0] * .30, a.h + .24 + bob, a.z + AW[1] * .30); O.rotation.set(-a.tz, a.ph * .02 + i, -a.d * .05 + s * .02, 'XZY'); O.quaternion.premultiply(tq); O.scale.setScalar(a.sc); O.updateMatrix(); um.setMatrixAt(i, O.matrix); M.makeScale(1, -1, 1).multiply(O.matrix); rf.setMatrixAt(i, M);
        O.position.set(a.x, bob * .6, a.z); O.rotation.set(0, yaw, -.05, 'XYZ'); O.scale.set(1, a.h / 2.0, 1); O.updateMatrix(); body.setMatrixAt(i, O.matrix); M.makeScale(.95, 1, .85).setPosition(a.x, .012, a.z); sb.setMatrixAt(i, M);
        for (const k of [0, 1]){ const p = a.ph + k * PI, c = Math.cos(yaw), q = Math.sin(yaw), f = Math.sin(p) * .27, z = k ? .085 : -.085; O.position.set(a.x + f * c + z * q, Math.max(0, Math.cos(p)) * .07 + .01, a.z - f * q + z * c); O.rotation.set(0, yaw, 0); O.scale.setScalar(1); O.updateMatrix(); feet.setMatrixAt(i * 2 + k, O.matrix); } });
      for (const m of [um, rf, body, feet, sb]) m.instanceMatrix.needsUpdate = true;
      L.U.uTint.value.setScalar(Math.min(1, (LOOP - u) / .4, turn ? u / .4 : 1));   // くり返す時だけ、0.4秒ずつ暗くしてつなぐ
      say(made ? u > made0(u) + 3.5 ? `${made}本の列のまま、すれ違う` : `前の人の後ろへ。${made}本の列ができた` : u < 1 ? '赤と白が、ばらばらに歩く' : '傘をかしげて、よける'); L.draw(); };
""")
f.R("let tm = 0, u = 0, acc = 0, turn = 0, lanes = 0, kept = 0, made = 0;","let tm = 0, u = 0, acc = 0, turn = 0, lanes = 0, kept = 0, made = 0, mt = 0;")
f.R("if (kept > .25) made = lanes;","if (kept > .25){ if (!made) mt = u; made = lanes; }")
f.R("u > made0(u) + 3.5","u > mt + 3.5")
f.R("still:6.4","still:5")
f.save()
