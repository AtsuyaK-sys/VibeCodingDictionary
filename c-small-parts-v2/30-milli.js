/* ---- ヤスデ：足の波（木のおもちゃ） ---- */
// 2点を結ぶ棒を、まとめて描く（3D）。1本ずつ色を変えられる
function sticks(S, n, r0, r1, mat){
  const { T } = S, m = new T.InstancedMesh(new T.CylinderGeometry(r1, r0, 1, 10), mat, n), a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), s = new T.Vector3(), M = new T.Matrix4(); m.castShadow = true; m.frustumCulled = false; S.scene.add(m);
  return { m, set(i, A, B, k = 1){ a.set(...A); b.set(...B); d.subVectors(b, a); const L = d.length() || 1e-6; q.setFromUnitVectors(up, d.divideScalar(L)); a.add(b).multiplyScalar(.5); s.set(k, L, k); M.compose(a, q, s); m.setMatrixAt(i, M); }, color(i, c){ m.setColorAt(i, c); }, done(){ m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } };
}
function milli(S){
  const { T, w, h } = S, nar = w < 600, N = 31, GAP = .165, WAVE = 2.93, TT = 1.7, DUTY = .62, STR = .58, V = STR / TT, C0 = new T.Color(0xf0d9ab), C1 = new T.Color(0xe8412a), cc = new T.Color(), PER = 7.2;
  // 木目：細長い筋
  const wood = (base, dark, seed) => { const c = sheet(256, 128, 1, g => { g.fillStyle = base; g.fillRect(0, 0, 256, 128); const R = rng(seed); for (let i = 0; i < 90; i++){ g.strokeStyle = dark; g.globalAlpha = .05 + R() * .16; g.lineWidth = .6 + R() * 2.2; const y = R() * 128, k = R() * 6; g.beginPath(); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x / 256 * TAU + k) * 3); g.stroke(); } }), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const walnut = new T.MeshStandardMaterial({ map:wood('#6b4028', '#2c150a', 3), roughness:.42 }), cherry = new T.MeshStandardMaterial({ map:wood('#a5603a', '#5a2a14', 7), roughness:.42 }), maple = new T.MeshStandardMaterial({ color:0xffffff, roughness:.5 }), blue = new T.MeshStandardMaterial({ map:wood('#4d7380', '#1f3b45', 9), roughness:.6 });
  // 地面：しっくいの板に、ものさしの目盛り
  const gt = new T.CanvasTexture(sheet(1024, 512, 1, g => { g.fillStyle = '#c9c6ad'; g.fillRect(0, 0, 1024, 512); grain(g, 1024, 512, .06); g.strokeStyle = '#7f836a'; for (let i = 0; i < 40; i++){ const x = (i + .5) * 25.6, L = i % 10 === 0 ? 512 : i % 5 === 0 ? 46 : 26; g.lineWidth = i % 10 ? 2 : 1.6; g.globalAlpha = i % 10 ? 1 : .7; g.beginPath(); if (i % 10){ g.moveTo(x, 512); g.lineTo(x, 512 - L); } else { g.moveTo(x, 0); g.lineTo(x, 512); } g.stroke(); } })); gt.colorSpace = T.SRGBColorSpace; gt.wrapS = gt.wrapT = T.RepeatWrapping; gt.anisotropy = 8; gt.repeat.set(24 / 3.2, 12 / 3.2);
  const ground = new T.Mesh(new T.PlaneGeometry(24, 12), new T.MeshStandardMaterial({ map:gt, roughness:.95 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; S.scene.add(ground); S.scene.fog = new T.Fog(0xd3d4c2, nar ? 9 : 7.5, nar ? 18 : 14);
  // 乗りこえる木の丘：体も足も、同じ式の高さを使う
  const bump = (x) => { const d = mod(x, PER) - PER / 2, k = Math.abs(d) / .95; return k < 1 ? .3 * (Math.cos(k * PI) * .5 + .5) ** .8 : 0; }, side = (x) => (nar ? .14 : .34) * Math.sin(x * .95);
  const hills = [0, 1, 2].map(() => { const s = new T.Shape(); s.moveTo(-.95, 0); for (let i = 0; i <= 40; i++){ const x = -.95 + 1.9 * i / 40; s.lineTo(x, bump(x + PER / 2)); } s.lineTo(.95, 0); const m = S.add(new T.ExtrudeGeometry(s, { depth:2.1, bevelEnabled:true, bevelSize:.02, bevelThickness:.02, bevelSegments:2, curveSegments:2 }), blue); m.geometry.translate(0, 0, -1.05); return m; });
  // 節：丸みのある輪。色を1つおきに変える
  const prof = [[0, -.082], [.13, -.082], [.172, -.062], [.186, -.02], [.186, .02], [.172, .062], [.13, .082], [0, .082]].map(p => new T.Vector2(...p)), ring = new T.LatheGeometry(prof, 36); ring.rotateX(PI / 2);
  const prof2 = [[0, -.162], [.13, -.162], [.172, -.142], [.188, -.095], [.19, 0], [.188, .095], [.172, .142], [.13, .162], [0, .162]].map(p => new T.Vector2(...p)), ring2 = new T.LatheGeometry(prof2, 36).rotateX(PI / 2), segs = [...Array(18)].map((_, i) => S.add(i < 4 ? ring : ring2, i % 2 ? walnut : cherry)), head = S.group(), nose = S.add(new T.SphereGeometry(.17, 32, 20), walnut, head); nose.scale.set(1.02, .92, .82); { const e = new T.SphereGeometry(.026, 12, 10); for (const s of [-1, 1]) S.add(e, S.mat(0xf0d9ab, .3), head).position.set(s * .115, .07, .098); } const tail = S.add(new T.SphereGeometry(.13, 24, 16), walnut); tail.scale.set(1, .9, 1.25);
  const feel = [-1, 1].map(s => { const c = new T.CatmullRomCurve3([[.05, .02, .1], [.13, .06, .24], [.2, .0, .36], [.21, -.1, .44]].map(p => new T.Vector3(p[0] * s, p[1], p[2]))), m = S.add(new T.TubeGeometry(c, 20, .02, 8), S.mat(0xf0d9ab, .45), head); S.add(new T.SphereGeometry(.034, 12, 10), S.mat(0xf0d9ab, .45), head).position.set(.21 * s, -.1, .44); return m; });
  const up = sticks(S, N * 2, .022, .027, maple), low = sticks(S, N * 2, .02, .024, maple), balls = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), maple, N * 4); balls.castShadow = true; balls.frustumCulled = false; S.scene.add(balls); const M4 = new T.Matrix4();
  const spot = (x, o = 0) => { const e = .02, dz = (side(x + e) - side(x - e)) / 2 / e, L = Math.hypot(1, dz); return [x - dz / L * o, bump(x), side(x) + o / L]; }, lift = (x) => (bump(x - .16) + bump(x) * 2 + bump(x + .16)) / 4 + .285, sm = (a) => ease.inOutSine(clamp(a));
  // 足のある場所。はじめの3つの輪は1対ずつ、そのあとの14の輪は2対ずつ
  const RINGS = [{ x:-GAP, w:1 }, ...[0, 1, 2].map(i => ({ x:i * GAP, w:1 })), ...[...Array(14)].map((_, k) => ({ x:(3.5 + 2 * k) * GAP, w:2 }))], OFF = [...Array(N)].map((_, n) => n < 3 ? n * GAP : (3.5 + 2 * Math.floor((n - 3) / 2)) * GAP + ((n - 3) % 2 ? .37 : -.37) * GAP);
  let X0 = 0, tt = 2.35, raised = 0; S.sim = (dt) => { tt += dt; };
  const V3 = new T.Vector3(), V4 = new T.Vector3(), place = (o, x) => { const a = [x - X0, lift(x), side(x)], b = [x + .05 - X0, lift(x + .05), side(x + .05)]; o.position.set(...a); V3.set(...b); o.lookAt(V3); };
  S.frame = () => {
    const lead = V * tt; X0 = lead - (N - 1) * GAP / 2; gt.offset.x = mod(X0 / 3.2, 1); hills.forEach((m, i) => { m.position.x = (Math.floor(X0 / PER) + i - .5) * PER - X0; });
    RINGS.forEach((r, i) => { place(segs[i], lead - r.x); segs[i].scale.setScalar(i < 2 ? .9 : i > 14 ? 1 - (i - 14) * .07 : 1); });
    for (let n = 0; n < N; n++){
      const x = lead - OFF[n];
      // 足：尾のほうが先に上がり、上がる番が頭へ伝わる。着いた足は、着いた点から動かない
      for (let s = 0; s < 2; s++){ const i = n * 2 + s, o = s ? 1 : -1, front = n < 3; let F, u = 0;
        const c = tt / TT + WAVE * n / (N - 4) + s * .02, k = Math.floor(c), p = c - k, land = (q) => V * ((q - WAVE * n / (N - 4) - s * .02) * TT) - OFF[n] + DUTY * STR / 2;
        if (front){ const q = x + .16 + n * .02, g = spot(q, o * .3); F = [g[0], g[1] + .13 + Math.sin(tt * 2.2 + n * .7 + s) * .018, g[2]]; }
        else if (p < DUTY) F = spot(land(k), o * .43); else { const v = (p - DUTY) / (1 - DUTY), a = land(k), b = land(k + 1), e = sm(v); u = Math.sin(PI * v); F = spot(lerp(a, b, e), o * (.43 + .1 * u)); F[1] += .27 * u; }
        const y = lift(x), dz = side(x + .02) - side(x - .02), L = Math.hypot(.04, dz), nx = -dz / L * o, nz = .04 / L * o, H = [x - X0 + nx * .12, y - .09, side(x) + nz * .12]; F[0] -= X0; F[1] += .03;
        const K = [lerp(H[0], F[0], .5) + nx * .1, Math.max(H[1], F[1]) + .1 + u * .03, lerp(H[2], F[2], .5) + nz * .1]; up.set(i, H, K); low.set(i, K, F); cc.copy(C0).lerp(C1, smooth(.05, .4, u)); up.color(i, cc); low.color(i, cc);
        const r1 = .028, r2 = .036 + u * .012; M4.makeScale(r1, r1, r1).setPosition(...K); balls.setMatrixAt(i * 2, M4); M4.makeScale(r2, r2, r2).setPosition(...F); balls.setMatrixAt(i * 2 + 1, M4); balls.setColorAt(i * 2, cc); balls.setColorAt(i * 2 + 1, cc); } }
    up.done(); low.done(); balls.instanceMatrix.needsUpdate = true; balls.instanceColor.needsUpdate = true; place(head, lead + .17 + GAP); head.rotateY(noise(tt * .5) * .3); feel.forEach((m, i) => { m.rotation.x = noise(tt * 1.4 + i * 7) * .18; }); place(tail, lead - (N - .4) * GAP);
  };
  S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); say(c, nar ? '赤い足の山が、尾から頭へ走る' : '赤い足の山が、尾から頭へ、体の約3倍の速さで走る', '#fbf8ee', '#3a2417', 12, 12, nar ? 12 : 13); c.restore(); };
}
items.milli = (el) => { const nar = el.clientWidth < 600; return MX.view3(el, milli, { cls:'mx-c-small-milli', bg:'#d3d4c2', cam:nar ? [6.05, 4.25, 1.72] : [2.85, 3.25, 4.35], target:nar ? [.42, -.05, -.02] : [.33, .08, .05], fov:nar ? 36 : 30, fit:nar ? .7 : 1.9, env:.34, sun:3, sunAt:[-3.5, 6, 3.2], shadow:4.2, still:1.6, label:'木のおもちゃのヤスデが丘をこえて歩く。上がった足が赤くなり、その山が尾から頭へ次々と走る' }); };

