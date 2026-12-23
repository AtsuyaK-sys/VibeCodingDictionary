exec(open('ed1.py',encoding='utf8').read().split('# ---------- ハエトリソウ')[0])
p='10-trap.js'; s=load(p)
s=R(s,"pale = S.mat(0xd2d983, .5)","pale = S.mat(0x7a1c30, .45)",
"new T.CylinderGeometry(.006, .036, 1, 6, 8)","new T.CylinderGeometry(.012, .046, 1, 7, 8)",
"for (let k = 0; k < 11; k++){ const a = k * 2.4, l = k < 6 ? .13 : .075, y = k < 6 ? -.035 : .05, w = .035,","for (let k = 0; k < 9; k++){ const a = k * 2.4, l = k < 5 ? .13 : .08, y = k < 5 ? -.03 : .06, w = .022,",
"n = 5200,","n = small ? 9000 : 13000,",
"q.scale.setScalar(.45 + r() * .65)","q.scale.setScalar(.3 + r() * .4)",
"c.set(0x5c6b45).lerp(c2.set(0x93624c), sm(-.1, .5, k))","c.set(0x43532f).lerp(c2.set(0x6b4433), sm(0, .5, k))",
"S.mat(0x4d5a3a, 1)","S.mat(0x2c3620, 1)",
", [.4, 0, -3.6, 1.6, .5, .9]]","]",
"    const swing = (t0) =>","""    // カメラ：閉じ終わりに、上のほうへ回りこんで、かみ合った歯とすき間を見せる。開き直す時に元へ戻る（ドラッグで回した分は、そのまま足される）
    const CLOSE = { th:-28 * D2R, ph:-33 * D2R, r:small ? .82 : .74, y:.5 }; let camK = 0; const off = new T.Vector3(), sph = new T.Spherical();
    const look = (k) => { if (abs(k - camK) < 1e-5) return; const f = (a) => lerp(1, CLOSE.r, a), tg = S.controls ? S.controls.target : S.target; off.copy(S.cam.position).sub(tg); sph.setFromVector3(off); sph.theta += CLOSE.th * (k - camK); sph.phi = clamp(sph.phi + CLOSE.ph * (k - camK), .26, 1.5); sph.radius *= f(k) / f(camK); tg.y += CLOSE.y * (k - camK); S.cam.position.copy(tg).add(off.setFromSpherical(sph)); S.cam.lookAt(tg); camK = k; };
    const swing = (t0) =>""",
"    S.frame = () => { const t2 = second(), c = clamp(x, -1.18, 1.1);","    S.frame = () => { const t2 = second(), c = clamp(x, -1.18, 1.1); look(st.gap ? 0 : ease.inOutSine(inv(t2 + .95, t2 + 2.2, u)) * (1 - ease.inOutSine(inv(9.8, 12, u))));")
save(p,s)
