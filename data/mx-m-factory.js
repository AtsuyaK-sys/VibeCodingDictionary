/* 機械の動き表現集 — 工場とロボット
   ここの主役は「待つ・合わせる・受け渡す」のリズムと、S字の加減速。
   動きは、どれも1つの時計から決める。S字は sc(進み具合, 加減速の割合, なまし) で作る（加速度が台形になる7区間の形） */
(function(){
const { TAU, track, ease, ik2, lerp, clamp, inv, mod } = MX, PI = Math.PI;
// S字の加減速。a：全体の何割を加速に使うか（残りは一定の速さ）、q：加速の立ち上がりをどれだけなだらかにするか（0で台形、.5で最もなめらか）
const ramp = (s, q) => { if (s > .5) return s - .5 + ramp(1 - s, q); const h = 1 / (1 - q); return s < q ? h * s * s * s / (6 * q) : h * (q * q / 6 + q / 2 * (s - q) + (s - q) * (s - q) / 2); };
const sc = (u, a = .5, q = .5) => { u = clamp(u); if (u > .5) return 1 - sc(1 - u, a, q); const v = 1 / (1 - a); return u < a ? v * a * ramp(u / a, q) : v * (a / 2 + u - a); };
const go = (t, a, b, k = .5, q = .5) => sc((t - a) / (b - a), k, q);
const I = [];
// 帯（紙・布・ベルト）：xy の道筋に沿った幅のある面。uv の u は道のり
function ribbon(S, pts, width, mat, parent){
  const { T } = S, n = pts.length, pos = new Float32Array(n * 6), uv = new Float32Array(n * 4), idx = []; let s = 0; const len = [0];
  for (let i = 0; i < n; i++){ if (i) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len[i] = s; pos.set([pts[i][0], pts[i][1], -width / 2, pts[i][0], pts[i][1], width / 2], i * 6); uv.set([s, 1, s, 0], i * 4); if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = S.add(g, mat, parent); m.userData.len = s; return m;
}
// 同じ形をたくさん置く。set(i, x, y, z, 回転(Euler), 大きさ)
function many(S, geo, mat, n, parent){
  const { T } = S, m = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; (parent || S.scene).add(m);
  m.put = (i, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.instanceMatrix.needsUpdate = true; };
  // 2点をつなぐ棒（長さ1・y向きの形を伸ばす）
  const a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  m.rod = (i, p, q, w = 1) => { a.set(...p); b.set(...q).sub(a); const L = b.length() || 1e-6; o.position.copy(a).addScaledVector(b, .5); o.quaternion.setFromUnitVectors(up, b.divideScalar(L)); o.scale.set(w, L, w); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.instanceMatrix.needsUpdate = true; o.rotation.set(0, 0, 0); };
  return m;
}
const lathe = (S, pts, seg = 28) => new S.T.LatheGeometry(pts.map(p => new S.T.Vector2(p[0], p[1])), seg);

/* ---- 1. 2台の受け渡し ---- */
// 6軸の腕。手首の3軸が1点で交わるので、①手首の中心の位置 → 腕の3軸、②残りの向き → 手首の3軸、の2段で解ける
function arm6(S, bx, bz, paint){
  const { T } = S, L1 = .98, L2 = .92, A1 = .17, H = .82, D6 = .47, C = S.mat(paint, .38, .05), K = S.mat(0x23292c, .55, .25), M = S.mat(0xb7bdc0, .28, .9), R = S.mat(0x15181a, .75);
  const slab = (pts, d, m, p, bev = .03) => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new T.ExtrudeGeometry(s, { depth:d, bevelEnabled:true, bevelSize:bev, bevelThickness:bev, bevelSegments:3, curveSegments:24 }); g.translate(0, 0, -d / 2); return S.add(g, m, p); };
  const bone = (l, r0, r1, n = 14) => { const p = [], k = Math.asin((r0 - r1) / l); for (let i = 0; i <= n; i++){ const a = PI / 2 - k + (PI + 2 * k) * i / n; p.push([Math.cos(a) * r0, Math.sin(a) * r0]); } for (let i = 0; i <= n; i++){ const a = -PI / 2 - k + (PI + 2 * k) * i / n; p.push([l + Math.cos(a) * r1, Math.sin(a) * r1]); } return p; };
  const zc = (r, l, m, p, x = 0, y = 0, z = 0) => { const c = S.cyl(r, l, m, 40, p); c.rotation.x = PI / 2; c.position.set(x, y, z); return c; }, xc = (r, l, m, p, x = 0, r2) => { const c = S.cyl(r, l, m, 36, p, r2); c.rotation.z = -PI / 2; c.position.x = x; return c; };
  const root = S.group(); root.position.set(bx, 0, bz);
  S.box3(.86, .06, .86, K, .02, root).position.y = .03; S.cyl(.34, .26, C, 48, root, .29).position.y = .19; S.cyl(.31, .06, K, 48, root).position.y = .35;
  const g1 = S.group(root); g1.position.y = .38; S.cyl(.29, .14, C, 48, g1, .27).position.y = .07;
  slab([[-.3, .1], [.26, .1], [.38, .34], [.34, .6], [.02, .62], [-.3, .4]], .2, C, g1, .05); zc(.2, .5, K, g1, A1, H - .38); zc(.12, .56, M, g1, A1, H - .38); { const m = S.cyl(.105, .3, K, 28, g1); m.position.set(-.2, .55, 0); }
  const g2 = S.group(g1); g2.position.set(A1, H - .38, 0); slab(bone(L1, .185, .15), .17, C, g2, .035); slab([[.22, -.05], [.78, -.045], [.78, .045], [.22, .05]], .225, K, g2, .02); zc(.12, .3, M, g2);
  const g3 = S.group(g2); g3.position.x = L1; zc(.15, .42, K, g3); zc(.09, .48, M, g3); slab([[-.24, -.08], [.12, -.13], [.3, -.09], [.3, .1], [.1, .17], [-.24, .13]], .18, C, g3, .04); xc(.075, .2, K, g3, -.32);
  const g4 = S.group(g3); xc(.115, .06, K, g4, .33); xc(.105, .36, C, g4, .53, .085); for (const z of [-.085, .085]) slab(bone(.2, .05, .07), .025, C, g4, .012).position.set(L2 - .2, 0, z);
  const g5 = S.group(g4); g5.position.x = L2; zc(.062, .24, M, g5); xc(.066, .13, C, g5, .05);
  const g6 = S.group(g5); xc(.07, .03, M, g6, .13); xc(.05, .05, K, g6, .17); S.box3(.1, .13, .26, K, .02, g6).position.x = .24;
  const fing = [-1, 1].map(s => { const f = S.group(g6); S.box3(.07, .1, .05, M, .01, f).position.set(.31, 0, 0); S.box3(.2, .07, .03, M, .008, f).position.set(.41, 0, s * .012); S.box3(.1, .075, .016, R, .004, f).position.set(D6, 0, -s * .008); f.userData.s = s; return f; });
  // ホース：台の後ろから前腕の後ろへ、たるませる
  let hose = S.add(new T.BufferGeometry(), R);
  const lamp = S.cyl(.05, .05, new T.MeshStandardMaterial({ color:0x333333, emissive:0x000000, roughness:.4 }), 24, root); lamp.position.set(-.28 * Math.sign(-bx), .1, .34); lamp.rotation.x = PI / 2; lamp.position.z = .44;
  const m = new T.Matrix4(), r03 = new T.Quaternion(), q = new T.Quaternion(), ez = new T.Vector3(0, 0, 1), ey = new T.Vector3(0, 1, 0), v = new T.Vector3(); let q4 = 0;
  return { root, D6, set(P, Q, open, moving){
      v.set(1, 0, 0).applyQuaternion(Q); const x = P.x - v.x * D6 - bx, y = P.y - v.y * D6, z = P.z - v.z * D6 - bz, a1 = Math.atan2(-z, x), k = ik2(0, 0, Math.hypot(x, z) - A1, y - H, L1, L2, 1);
      g1.rotation.y = a1; g2.rotation.z = k.a; g3.rotation.z = k.b - k.a;
      r03.setFromAxisAngle(ey, a1).multiply(q.setFromAxisAngle(ez, k.b)); m.makeRotationFromQuaternion(q.copy(r03).invert().multiply(Q)); const e = m.elements, s5 = Math.hypot(e[1], e[2]);
      let c4 = s5 < 1e-3 ? q4 : Math.atan2(e[2], e[1]), a5 = Math.atan2(s5, e[0]); const near = (a) => Math.abs(mod(a - q4 + PI, TAU) - PI); if (near(c4 + PI) < near(c4)){ c4 += PI; a5 = -a5; }   // 手首の答えは2つ。前の姿勢に近い方を選ぶ
      q4 = q4 + mod(c4 - q4 + PI, TAU) - PI; g4.rotation.x = q4; g5.rotation.z = a5;
      m.makeRotationFromQuaternion(q.setFromAxisAngle(new T.Vector3(1, 0, 0), q4).multiply(new T.Quaternion().setFromAxisAngle(ez, a5)).invert().multiply(r03.clone().invert()).multiply(Q)); g6.rotation.x = Math.atan2(m.elements[6], m.elements[5]);
      fing.forEach(f => f.position.z = f.userData.s * (.082 + open * .1)); lamp.material.emissive.set(moving ? 0x1f9d55 : 0xe08a00); lamp.material.color.set(moving ? 0x2fbf6b : 0xffa928);
    }, hose(){ root.updateMatrixWorld(true); const w = (g, a, b, c) => g.localToWorld(new T.Vector3(a, b, c)); hose.geometry.dispose(); hose.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([w(g1, -.32, .3, .1), w(g1, -.42, .55, .13), w(g2, .35, .3, .16), w(g2, .8, .3, .16), w(g3, -.36, .16, .08), w(g3, -.4, .02, .02)]), 36, .026, 8); } };
}
I.push({ sec:0, name:'2台のロボットの受け渡し', en:'Robot-to-robot handoff',
  desc:'片方が差し出して<b>待ち</b>、もう片方が直前で減速して近づき、<b>2台が同じ速さで並んで動く間に</b>持ち手が入れ替わります。閉じてから開くので、部品は一瞬も宙に浮きません。担当の引き継ぎ・決済の受け渡し・データの同期など、「確かに渡った」を見せたい場面に向きます。',
  tags:['3D', 'WebGL', '逆運動学', '同期'], wide:true, h:420,
  init:(el) => MX.view3(el, (S) => {
    const { T } = S, nar = S.w < 520, BX = nar ? 1.36 : 1.6, PX = nar ? 1.2 : 1.45, X = 7.2, brass = S.mat(0xd9a441, .24, .95), belt = S.mat(0x3a4245, .85), fr = S.mat(0xd7dbd6, .5, .1), V = (x, y, z) => new T.Vector3(x, y, z);
    const A = arm6(S, -BX, -.15, 0xd2452a), B = arm6(S, BX, -.15, 0xf0ebdf), QA = [new T.Quaternion().setFromAxisAngle(V(0, 0, 1), -PI / 2), new T.Quaternion()], half = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), PI), QB = [new T.Quaternion().setFromAxisAngle(V(0, 0, 1), PI / 2).multiply(half), half];
    const partG = lathe(S, [[0, -.31], [.125, -.31], [.135, -.3], [.135, -.262], [.125, -.25], [.088, -.24], [.082, -.2], [.082, -.13], [.1, -.1], [.118, -.05], [.122, 0], [.118, .05], [.1, .1], [.082, .13], [.082, .2], [.088, .24], [.125, .25], [.135, .262], [.135, .3], [.125, .31], [.05, .31], [.05, .2]], 48);
    // コンベヤ2本と受け台
    const BZ = 1.12, TOP = .6, cr = []; const BE = PX - .53, BL = 3; for (const s of [-1, 1]){ S.box3(BL, .1, .52, belt, .05).position.set(s * (BE + BL / 2), TOP - .05, BZ); for (const z of [-.29, .29]) S.box3(BL + .04, .14, .05, fr, .02).position.set(s * (BE + BL / 2), TOP - .06, BZ + z); for (const x of [BE + .23, BE + 1.48]) for (const z of [-.24, .24]) S.box3(.07, TOP - .1, .07, fr, .015).position.set(s * x, (TOP - .1) / 2, BZ + z); }
    { const z = S.mat(0xa9bab1, .9); for (const s of [-1, 1]){ const d = S.add(new T.CylinderGeometry(1.02, 1.02, .012, 64), z); d.position.set(s * BX, .006, -.15); const r = S.add(new T.TorusGeometry(1.02, .018, 6, 80), S.mat(0xe8b33a, .8)); r.rotation.x = PI / 2; r.position.set(s * BX, .008, -.15); r.scale.z = .3; } }
    const cradle = (x) => { const g = S.group(); for (const d of [-.17, .17]) for (const z of [-1, 1]){ const b = S.box3(.05, .12, .05, belt, .008, g); b.position.set(d, .05, z * .075); b.rotation.x = z * .6; } cr.push(g); return g; };
    const inP = [0, 1, 2].map(i => ({ c:cradle(), m:S.add(partG, brass) })), outP = [0, 1, 2].map(i => ({ c:cradle(), m:S.add(partG, brass) })); [...inP, ...outP].forEach(o => o.m.rotation.z = PI / 2); const part = S.add(partG, brass);
    // 動き＝短い移動の足し算。時間を少し重ねると、角が丸くつながる（止まらずに向きを変える）
    const pk = V(-PX, TOP + .13, BZ), M0 = V(-.02, 1.52, .12), W = V(0, .3, -.28), g = .17, sum = (mv, t) => { const p = V(0, 0, 0); for (const [a, b, d] of mv) p.addScaledVector(d, go(t, a, b) + (b > X ? go(t + X, a, b) - 1 : 0)); return p; };
    const home = (from, mv, a, b) => { const p = V(0, 0, 0); mv.forEach(m => p.add(m[2])); mv.push([a, b, p.negate()]); return mv; };
    const a0 = pk.clone().add(V(-g, .4, 0)), a1 = M0.clone().add(V(0, -g, 0)), mA = home(a0, [[.35, .95, V(0, -.4, 0)], [1.2, 1.9, V(0, .4, 0)], [1.6, 2.9, a1.clone().sub(a0)], [1.35, 2.1, V(.1, .05, .22)], [2, 2.85, V(-.1, -.05, -.22)], [3.45, 5.0, W], [4.45, 5.15, V(-.45, 0, 0)]], 4.85, 6.35);
    const pl = V(PX, TOP + .13, BZ), b0 = M0.clone().add(V(.62, g, 0)), b1 = M0.clone().add(V(0, g, 0)), bp = pl.clone().add(V(-g, .4, 0)), mB = home(b0, [[2.3, 3.4, V(-.62, 0, 0)], [3.45, 5.0, W], [4.75, 6.1, bp.clone().sub(b1).sub(W)], [4.75, 5.5, V(-.12, .1, .34)], [5.3, 6.15, V(.12, -.1, -.34)], [5.85, 6.5, V(0, -.4, 0)], [6.75, 7.35, V(0, .4, 0)]], 7.1, 8.3);
    const qa = new T.Quaternion(), qb = new T.Quaternion(), rot = new T.Quaternion(), P = {}; let pa = V(0, 9, 0), pb = V(0, 9, 0);
    const pose = (t) => { P.a = a0.clone().add(sum(mA, t)); P.b = b0.clone().add(sum(mB, t)); qa.slerpQuaternions(QA[0], QA[1], go(t, 1.6, 2.8) - go(t, 4.95, 6.2)); qb.slerpQuaternions(QB[0], QB[1], t < 1.2 ? go(t + X, 7.1, 8.2) : 1 - go(t, 4.8, 6) + go(t, 7.1, 8.2)); P.oa = 1 - go(t, .95, 1.15) + go(t, 4.1, 4.35); P.ob = 1 - go(t, 3.7, 3.95) + go(t, 6.5, 6.7); };
    S.sim = (dt, t) => { pose(t % X); const ma = pa.distanceTo(P.a) > .0012, mb = pb.distanceTo(P.b) > .0012; pa = P.a; pb = P.b; A.set(P.a, qa, P.oa, ma); B.set(P.b, qb, P.ob, mb); };
    S.sim(0, 0); if (nar){ S.target.set(.03, .62, .3); S.cam.position.set(.5, 4.6, 6.9); S.cam.lookAt(S.target); if (S.controls){ S.controls.target.copy(S.target); S.controls.update(); } S.cam.fov = 41; S.cam.updateProjectionMatrix(); }
    S.frame = (dt, t) => {
      const u = t % X, v = V(0, 1, 0); A.hose(); B.hose();
      if (u < 1.1){ part.position.copy(pk); part.rotation.set(0, 0, PI / 2); part.quaternion.setFromAxisAngle(V(0, 0, 1), -PI / 2); }
      else if (u < 4.0){ part.quaternion.copy(qa); part.position.copy(P.a).addScaledVector(v.applyQuaternion(qa), g); }
      else if (u < 6.6){ part.quaternion.copy(qb); part.position.copy(P.b).addScaledVector(v.applyQuaternion(qb), -g); }
      else { part.position.copy(pl); part.quaternion.setFromAxisAngle(V(0, 0, 1), PI / 2); }
      const fi = go(u, 2.2, 3.6), fo = go(u, .3, 1.7), PT = .84;
      inP.forEach((o, i) => { const x = pk.x - (i + (i === 0 ? 0 : 0)) * PT + fi * PT; o.c.position.set(x, TOP, BZ); o.c.visible = x < -(PX - .33); o.m.position.set(x, pk.y, BZ); o.m.visible = i > 0; });
      outP.forEach((o, i) => { const x = pl.x + i * PT + fo * PT - (i === 0 ? PT : PT); o.c.position.set(x, TOP, BZ); o.c.visible = x > PX - .33; o.m.position.set(x, pl.y, BZ); o.m.visible = i > 0 && x > PX - .05; });
    };
    // 左上の2段の表：待つ時間（うすい）と動く時間（こい）
    S.after = (c, pw) => { const d = S.dpr2 = pw / S.w, w = Math.min(320, S.w - 92), x = 14, f1 = nar ? 12 : 14, u = S.t % X / X; c.save(); c.scale(d, d); c.font = '700 ' + f1 + 'px "Noto Sans JP", sans-serif'; c.textBaseline = 'middle';
      [['A', '#b5371f', [[.35, 2.9], [3.45, 6.35]]], ['B', '#5b5647', [[0, 1.1], [2.3, 6.5], [6.75, 7.2]]]].forEach(([n, col, r], i) => { const y = 22 + i * 19; c.fillStyle = col; c.fillText(n, x, y); c.globalAlpha = .22; c.fillRect(x + 16, y - 6, w, 12); c.globalAlpha = 1; r.forEach(([a, b]) => c.fillRect(x + 16 + a / X * w, y - 6, (b - a) / X * w, 12)); });
      c.fillStyle = c.strokeStyle = '#20302c'; c.lineWidth = 1.5; const sx = x + 16 + 3.45 / X * w; c.strokeRect(sx, 13, 1.55 / X * w, 37); if (nar) c.fillText('同じ速さで動く', sx - 16, 63); else { c.strokeRect(x + 30 + w, 25, 16, 13); c.fillText('同じ速さで動く', x + 53 + w, 32); } c.fillRect(x + 15 + u * w, 12, 2, 38); c.restore(); loupe(c, d); };
    // 丸窓：部品を追いかけるもう1台のカメラで、手もとを大きく写す。輪の色は、いま持っている方の色（左半分＝A、右半分＝B）
    const c2 = new T.PerspectiveCamera(17.5, 1, .1, 30), D = nar ? 148 : 188, lx = S.w / 2, ly = S.h - D / 2 - 14, pv = V(0, 0, 0), CA = '#d2452a', CB = '#fffaf0', INKL = '#1f2b29';
    const loupe = (c, d) => { const u = S.t % X, G = S.G.r, px = Math.round(D * d), m = part.position.clone().lerp(pk, go(u, 6.62, 7.2)); c2.position.set(m.x + .5, m.y + .35, m.z + 2.75); c2.lookAt(m); c2.updateMatrixWorld(); if (G.domElement.width < px || G.domElement.height < px) return; G.setViewport(0, 0, px, px); G.setScissor(0, 0, px, px); G.setClearColor(0xcfdad3, 1); G.shadowMap.autoUpdate = false; G.render(S.scene, c2); G.shadowMap.autoUpdate = true;
      const s = Math.min(1, S.w / 900); pv.copy(m).project(S.cam); const mx = (pv.x + 1) / 2 * S.w, my = (1 - pv.y) / 2 * S.h, r1 = nar ? 26 : 44;
      c.save(); c.scale(d, d); c.lineWidth = 1.5; c.strokeStyle = INKL; c.globalAlpha = .55; c.beginPath(); c.arc(mx, my, r1, 0, TAU); c.moveTo(mx - r1, my + 4); c.lineTo(lx - D / 2, ly - 6); c.moveTo(mx + r1, my + 4); c.lineTo(lx + D / 2, ly - 6); c.stroke(); c.globalAlpha = 1;
      c.save(); c.beginPath(); c.arc(lx, ly, D / 2, 0, TAU); c.clip(); c.drawImage(G.domElement, 0, G.domElement.height - px, px, px, lx - D / 2, ly - D / 2, D, D); c.restore();
      // 持ち主の輪：B が閉じると右半分が B の色に、A が開くと全部が B の色に
      const b = go(u, 3.7, 3.95), a = go(u, 4.1, 4.35), held = u > .95 && u < 6.6, kick = Math.exp(-Math.max(0, u - 3.95) * 7) * (u > 3.9 ? 1 : 0) + Math.exp(-Math.max(0, u - 4.35) * 7) * (u > 4.3 ? 1 : 0), lw = 9 + 6 * kick, ring = (col, a0, a1) => { if (a1 - a0 < .01) return; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(lx, ly, D / 2, a0, a1); c.stroke(); };
      c.strokeStyle = INKL; c.lineWidth = lw + 4; c.beginPath(); c.arc(lx, ly, D / 2, 0, TAU); c.stroke(); ring(!held ? '#9fb0a8' : u > 4.1 ? CB : CA, 0, TAU); if (held && u < 4.36){ ring(CA, PI / 2 + a * PI / 2, PI * 1.5 - a * PI / 2); ring(CB, -PI / 2 * b, PI / 2 * b); if (u < 4.1){ ring(CA, PI / 2 * b, PI / 2); ring(CA, -PI / 2, -PI / 2 * b); } }
      const tx = u < 1.0 ? '' : u < 3.95 ? 'A が持つ' : u < 4.1 ? '2台で持つ' : u < 6.6 ? 'B が持つ' : ''; if (tx){ c.font = `800 ${nar ? 13 : 15}px "Noto Sans JP", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const tw = c.measureText(tx).width + 20; c.fillStyle = INKL; c.beginPath(); c.roundRect(lx - tw / 2, ly + D / 2 - 15, tw, 25, 12); c.fill(); c.fillStyle = '#fff'; c.fillText(tx, lx, ly + D / 2 - 2); }
      c.restore(); };
  }, { cam:[.5, 2.5, 6.4], target:[0, 1.0, .25], fov:25, shadow:5, sunAt:[-1.4, 9, 2.2], bg:'linear-gradient(#c3d0ca, #e7ebe2 58%, #cfd6cb)', still:4.1, label:'赤いロボットが金色の部品を差し出し、白いロボットと並んで動きながら受け渡す' }),
  recipe:[['時間','1回 7.2秒。A が中央で待つ 0.55秒・並んで動く 1.55秒'], ['順番','並んで動く間に B が閉じ、0.15秒あけて A が開く'], ['加減速','どの移動も S字（0.6〜1.7秒）。前の移動が終わる 0.15〜0.55秒前に次を重ね、角を丸くする'], ['持つ位置','部品の中心から上下に 17cm ずつ。指は片側 10cm 開く'], ['丸窓','部品を追いかける拡大。輪の色＝持ち主。0.25秒で半分ずつ入れ替わる']],
  reduce:'2台が同じ部品を持っている、受け渡しの瞬間の1枚で止めます。',
  prompt:'three.js で、2台の6軸ロボットが部品を受け渡す3D見本を作ってください。\n・左は朱色（#d2452a）、右は生成り色（#f0ebdf）。関節は黒に近い灰、部品は真ちゅう色（#d9a441・金属）。背景は明るい灰緑で、床にやわらかい影。\n・逆運動学は2段で解く。①手先の位置から手首の中心を求め、腰の回転＋2本の骨の余弦定理で腕の3軸、②残りの向きを手首の3軸（ひねり・曲げ・ひねり）に分ける。手首の答えは2つあるので、前の姿勢に近い方を選ぶ。\n・1回 7.2秒。①Aが上からつかむ → 部品を縦に起こしながら中央へ → 0.55秒待つ。②Bが横から近づき、直前で減速して止まる。③2台がまったく同じ速さで、上・奥へ 1.55秒並んで動く。その間にBの指が閉じ、0.15秒後にAの指が開く。④Aはまっすぐ後ろへ抜けてから戻る。Bは右の台に寝かせて置く。\n・どの移動もS字の加減速（加速度も急に変えない）。1つの移動が終わる 0.15〜0.55秒前に次の移動を足し合わせて始め、角を丸くつなぐ。待っている間は完全に止める。\n・下の中央に丸窓を置き、部品を追いかける2台目のカメラで、指と部品を大きく写す。丸窓の輪は持ち主の色にする：Aが持つ間は朱色、Bの指が閉じると右半分が生成り色、Aの指が開くと全部が生成り色。変わる瞬間だけ輪を太くし、「A が持つ → 2台で持つ → B が持つ」と文字でも出す。\n・左上に、2台の「動く・待つ」を2段の帯で見せ、今の時刻に縦線を出す。\n・床の影は、足もとの丸い台の上だけに薄く出す（床全体に出すと腕の影が帯に見えて、じゃまになる）。細い画面では2台の間を少しつめ、少し高い所から見下ろして、縦に長い枠いっぱいに入れる。動きを減らす設定では、2台とも部品を持っている瞬間で止める。',
  code:'// 移動の足し算：時間が重なった所が、丸い角になる\nconst pos = (t) => moves.reduce((p, [t0, t1, d]) => p.add(d.clone().multiplyScalar(sCurve((t - t0) / (t1 - t0)))), start.clone());\n\n// 手首の中心 = 手先 − 手先の向き × 手の長さ\nconst wc = tcp.clone().addScaledVector(toolDir, -D6);\nconst q1 = Math.atan2(-wc.z, wc.x);                 // 腰\nconst { a, b } = ik2(0, 0, r - A1, wc.y - H, L1, L2);  // 肩・ひじ\nconst R = quat(q1, b).invert().multiply(toolQuat);     // 残り → 手首の3軸' });

/* ---- 2. デルタロボット ---- */
// 腕 i（向き φ）の角度。台の半径 R、手先の半径 r、上の腕 a、下の棒 b。手先が (x, y（下向きが負）, z) のとき、腕の面に回して「円と球の交わり」を解く
function deltaAngle(x, y, z, phi, R, r, a, b){ const u = x * Math.cos(phi) + z * Math.sin(phi) + r - R, w = -x * Math.sin(phi) + z * Math.cos(phi), d = -y, K = (u * u + w * w + d * d + a * a - b * b) / (2 * a); return Math.atan2(d, u) - Math.acos(clamp(K / Math.hypot(u, d), -1, 1)); }
I.push({ sec:1, name:'デルタロボットの高速仕分け', en:'Delta robot pick & place',
  desc:'3本の腕が同時に働き、流れてくる菓子を<b>追いかけながらつかんで</b>、色ごとの箱へ入れます。上がり切る前に横へ動き始める「角の丸い門形」の道なので、速いのにガクガクしません。箱に4つそろうと、小さく跳ねて帯がかかります。本物には1分に300回近くつかむ機種もあります。並べ替え・自動の分類・次々に片づく気持ちよさを見せるときに。',
  tags:['3D', 'WebGL', '逆運動学', 'くり返し'], wide:true, h:400,
  init:(el) => MX.view3(el, (S) => {
    const { T } = S, R = .3, r = .085, La = .46, Lb = 1.08, Y0 = 2.02, BY = .72, V = .42, W = S.mat(0xf6f3ec, .32, .05), K = S.mat(0x27303a, .6, .2), M = S.mat(0xc4c9cc, .22, .95), BL = S.mat(0x1f6f78, .72), FR = S.mat(0xe9e4da, .5), PINK = S.mat(0xe0607e, .55), GRN = S.mat(0x9fb65a, .55), CRM = S.mat(0xfff3dc, .7), BOX = S.mat(0xfdfbf6, .8);
    // 門形の台
    for (const x of [-1.42, 1.42]) for (const z of [-1.05, .0]) if (z < 0) S.box3(.13, 2.32, .13, FR, .02).position.set(x, 1.16, z); S.box3(3.0, .16, .16, FR, .03).position.set(0, 2.25, -1.05); S.box3(.5, .14, 1.35, FR, .03).position.set(0, 2.26, -.5);
    const top = S.group(); top.position.y = Y0; S.cyl(.34, .1, W, 6, top).position.y = .1; S.cyl(.2, .2, W, 48, top, .15).position.y = .22;
    // ベルト：中央が流れてくる菓子、左右が箱
    const lanes = [[0, .62, BL], [-.68, .5, K], [.68, .5, K]]; for (const [z, w, m] of lanes){ S.box3(8, .08, w, m, .035).position.set(0, BY - .04, z); for (const s of [-1, 1]) S.box3(8, .13, .035, FR, .01).position.set(0, BY - .055, z + s * (w / 2 + .02)); } for (const x of [-1.9, -.2, 1.5]) S.box3(.1, BY - .1, 1.8, FR, .02).position.set(x, (BY - .1) / 2, 0);
    const seam = many(S, new T.BoxGeometry(.012, .002, .6), S.mat(0x3b8d95, .7), 18), TR = [S.mat(0xe0607e, .6, 0, { emissive:0xe0607e, emissiveIntensity:.35 }), S.mat(0x8fae3e, .6, 0, { emissive:0x8fae3e, emissiveIntensity:.3 })], dots = many(S, new T.CylinderGeometry(.02, .02, 1, 10), TR[0], 16); dots.castShadow = false;
    // 腕
    const arms = [PI / 2, PI / 2 + TAU / 3, PI / 2 + 2 * TAU / 3].map(phi => { const g = S.group(top); g.rotation.y = -phi; const m = S.cyl(.085, .3, K, 28, g); m.rotation.x = PI / 2; m.position.x = R - .03; const h = S.cyl(.055, .22, W, 24, g); h.rotation.x = PI / 2; h.position.x = R; const u = S.group(g); u.position.x = R; const bar = S.cyl(.03, La, W, 20, u, .042); bar.rotation.z = -PI / 2; bar.rotation.z = PI / 2; bar.position.x = La / 2; const c = S.cyl(.018, .2, M, 14, u); c.rotation.x = PI / 2; c.position.x = La; return { phi, u }; });
    const rods = many(S, new T.CylinderGeometry(.0105, .0105, 1, 10), S.mat(0x20262c, .35, .1), 6), balls = many(S, new T.SphereGeometry(.022, 16, 12), M, 12), eff = S.group(); S.cyl(.075, .03, W, 6, eff).position.y = .0; S.cyl(.03, .1, M, 20, eff).position.y = -.06; const cup = S.cyl(.055, .035, S.mat(0x2a3138, .8), 24, eff, .03); cup.position.y = -.125; for (let i = 0; i < 3; i++){ const c = S.cyl(.013, .19, M, 12, eff), a = PI / 2 + i * TAU / 3; c.rotation.set(PI / 2, 0, a, 'YXZ'); c.rotation.set(PI / 2, -a, 0, 'YXZ'); c.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); }
    const shaft = many(S, new T.CylinderGeometry(.014, .014, 1, 14), M, 2);
    // 菓子（マカロン）
    const N = 44, sh = lathe(S, [[0, -.012], [.09, -.012], [.1, -.007], [.094, 0], [.099, .008], [.09, .028], [.06, .044], [.03, .05], [0, .051]].map(p => p.map(v => v * 1.5)), 40), fl = new T.CylinderGeometry(.129, .129, .036, 32); fl.translate(0, 0, 0);
    const mk = () => [PINK, GRN].map(m => ({ a:many(S, sh, m, N), b:many(S, sh, m, N), c:many(S, fl, CRM, N) })), cakes = mk(), rnd = MX.rng(12), info = [...Array(64)].map((_, i) => ({ z:(rnd() - .5) * .28, a:rnd() * TAU, k:i % 2 }));
    // 箱：4つ入り。箱どうしの間隔 1.72、中の間隔 .37。4つそろうと、ぴょんと跳ねて色の帯がかかる
    const trays = []; for (let i = 0; i < 14; i++){ const g = S.group(), rb = S.group(g), rm = [PINK, GRN][i % 2]; S.box3(1.52, .02, .38, BOX, .008, g).position.y = .01; for (const z of [-.19, .19]) S.box3(1.52, .08, .016, BOX, .005, g).position.set(0, .04, z); for (const x of [-.76, -.375, 0, .375, .76]) S.box3(.014, .08, .38, BOX, .004, g).position.set(x, .04, 0); S.box3(.09, .012, .42, rm, .004, rb).position.y = .2; for (const z of [-1, 1]){ S.box3(.09, .2, .012, rm, .004, rb).position.set(0, .1, z * .205); const b = S.add(new T.TorusGeometry(.062, .017, 10, 28), rm, rb); b.scale.set(1.25, .8, 1.6); b.position.set(z * .075, .235, 0); b.rotation.z = z * .35; } g.rb = rb; trays.push(g); }
    const C = .84, PX = -.42, TP = 1.72, TV = TP / (8 * C), slot = (j) => (j % 4 - 1.5) * .375;
    // i 番目の菓子は、時刻 i*C に x=PX へ来る。箱の列は、4個ごとに1箱進む
    const cakeX = (i, t) => PX + V * (t - i * C), trayX = (j, t) => .12 - TV * (t - j * 2 * C) * 0 + TV * (t - (Math.floor(j / 4) * 4 + 1.5) * 2 * C), placeX = (i, t) => { const j = Math.floor(i / 2); return trayX(j, t) + slot(3 - j % 4); };
    const zl = (k) => k ? .68 : -.68, LIFT = .24, up = BY + .134, full = (q, k, t) => t - (((q * 4 + 3) * 2 + k) * C + .47), hop = (a) => a > 0 && a < 1 ? .1 * Math.abs(Math.sin(a * 11)) * Math.exp(-a * 5.5) : 0;
    const hand = (t) => { const i = Math.floor(t / C), u = t - i * C, a = info[i % 64], tp = .05, t1 = .4, t2 = .46;      // つかむ .05秒 → 運ぶ → 放す .06秒 → 戻る
      const A = (tt) => [cakeX(i, tt), up, a.z], B = (tt) => [placeX(i, tt), up + .012, zl(a.k)], nx = (tt) => [cakeX(i + 1, tt), up, info[(i + 1) % 64].z]; let p, q, s, l;
      if (u < tp){ p = A(t); return { p, hold:i }; } if (u < t1){ s = (u - tp) / (t1 - tp); p = A(t); q = B(t); } else if (u < t2) return { p:B(t), hold:u < t1 + .02 ? i : -1 }; else { s = (u - t2) / (C - t2); p = B(t); q = nx(t); }
      const h = go(s, .14, .86, .5, .4); l = LIFT * Math.min(go(s, 0, .42, .5, .4), go(1 - s, 0, .42, .5, .4)); return { p:p.map((v, k) => lerp(v, q[k], h) + (k === 1 ? l : 0)), hold:u < t1 ? i : -1, s:u < t1 ? h : -1 }; };
    const t00 = 24 * C;     // 箱がもう並んでいる所から始める
    S.frame = (dt, tt) => {
      const t = tt + t00, H = hand(t), [x, y, z] = H.p, ey = y + .2; eff.position.set(x, ey, z); eff.rotation.y = 0;
      arms.forEach((o, i) => { const th = deltaAngle(x, ey - Y0, z, o.phi, R, r, La, Lb); o.u.rotation.z = -th; const c = Math.cos(o.phi), s = Math.sin(o.phi), kx = R + La * Math.cos(th), ky = Y0 - La * Math.sin(th); for (const [j, d] of [[0, -.085], [1, .085]]){ const a = [kx * c - d * s, ky, kx * s + d * c], b = [x + r * c - d * s, ey, z + r * s + d * c]; rods.rod(i * 2 + j, a, b); balls.put(i * 4 + j * 2, ...a); balls.put(i * 4 + j * 2 + 1, ...b); } });
      { const a = [0, Y0 + .1, 0], b = [x, ey, z], m = [lerp(0, x, .55), lerp(a[1], ey, .55), lerp(0, z, .55)]; shaft.rod(0, a, m, 1.5); shaft.rod(1, [0, 0, 0].map((_, k) => lerp(a[k], b[k], .3)), b); }
      { const k = Math.floor(t / C), a = k * C + .06, b = Math.min(t, k * C + .4), m = b - a, fd = 1 - clamp((t - k * C - .42) / .2); dots.material = TR[info[k % 64].k]; for (let i = 0; i < 16; i++){ if (m <= .01 || fd <= 0){ dots.put(i, 0, -9, 0); continue; } const q = hand(a + m * i / 16).p, q2 = hand(a + m * (i + 1) / 16).p; dots.rod(i, q, q2, fd * (.35 + .65 * (i + 1) / 16)); } }
      for (let i = 0; i < 18; i++) seam.put(i, mod(i * .46 + V * t, 8.28) - 4.14, BY + .001, 0);
      const n = Math.floor(t / C), cnt = [0, 0]; for (let i = Math.max(0, n - 34); i < n + 10; i++){ const o = info[i % 64], done = i < n || (i === n && H.hold !== n && t - n * C > .2); let p, a = o.a; if (i === H.hold){ p = [x, y, z]; a = lerp(o.a, 0, H.s > 0 ? H.s : 0); } else if (done){ p = [placeX(i, t), up + .012 + hop(full(Math.floor(i / 8), o.k, t)), zl(o.k)]; a = 0; } else p = [cakeX(i, t), up, o.z]; if (Math.abs(p[0]) > 3.4) continue;
        const c = cakes[o.k], j = cnt[o.k]++; if (j < N){ c.a.put(j, p[0], p[1] - .02, p[2], 0, a); c.b.put(j, p[0], p[1] - .056, p[2], PI, a); c.c.put(j, p[0], p[1] - .038, p[2]); } }
      cakes.forEach((c, k) => { c.a.count = c.b.count = c.c.count = cnt[k]; });
      const b0 = Math.floor(n / 8); trays.forEach((g, i) => { const k = i % 2, q = b0 - 3 + (i >> 1), x = trayX(q * 4, t); const fa = full(q, k, t), rs = fa > 0 ? 1 + .35 * Math.exp(-fa * 9) * Math.cos(fa * 20) - Math.exp(-fa * 26) * 1.3 : 0; g.position.set(x, BY + hop(fa), zl(k)); g.rb.visible = fa > 0; g.rb.scale.set(1, Math.max(.01, rs), 1); g.visible = q >= 0 && Math.abs(x) < 3.4; });
    };
  }, { cam:[1.35, 2.95, 3.75], target:[.06, 1.15, .06], fov:27.5, fit:1.3, floor:.2, shadow:4, sunAt:[3, 8, 4], bg:'linear-gradient(#f0c9a4, #f8e3cc 55%, #eccfb1)', still:.24, label:'白いデルタロボットが、流れてくる桃色と緑色の菓子を色ごとの箱に入れていく' }),
  recipe:[['時間','1個 0.84秒（つかむ .05・運ぶ .35・放す .06・戻る .38）。1分に約71個'], ['道筋','上へ 24cm の門形。上がる途中 14% で横移動を始め、角を丸くする'], ['追いかけ','菓子のベルト 毎秒 42cm。手先はつかむ間、同じ速さで一緒に動く'], ['腕','上の腕 46cm・下の棒 108cm・台の半径 30cm'], ['大きさ','菓子の直径 30cm・箱の中の間隔 37.5cm。4つそろうと 10cm 跳ね、0.5秒で静まる']],
  reduce:'菓子を1つ運んでいる途中の1枚で止めます。',
  prompt:'three.js で、天井づりのデルタロボットが菓子を仕分ける3D見本を作ってください。\n・背景は淡いあんず色、機械は白、中央のベルトは青緑（#1f6f78）、菓子は桃色（#e0607e）と抹茶色（#9fb65a）のマカロン。色はこれだけにする。\n・ロボットは120度ずつ3本の腕。上の腕 0.46、下は平行な2本の細い棒 1.08、台の半径 0.3、手先の半径 0.085。手先の位置を腕ごとの面に回し、「上の腕の先は円の上、そこから手先までは棒の長さ」の式で3つの角度を解く。手先の板は傾けない。\n・菓子は中央のベルトを毎秒 0.42 で流れ、横の位置はばらばら。菓子は直径 0.3 と大きめにし、画面の主役にする。左右のゆっくり動くベルトに4つ入りの白い箱が並ぶ。桃色は奥、抹茶色は手前の箱へ。\n・1個 0.84秒：つかむ0.05秒（菓子と同じ速さで動きながら）→ 運ぶ0.35秒 → 放す0.06秒（箱と同じ速さで動きながら）→ 戻る0.38秒。運ぶ道は高さ0.24の門形で、上がり切る前に横移動を始めて角を丸くする。上下も横もS字の加減速。運んだ道すじは、その菓子の色の太い線で残し、放したら0.2秒で消す。\n・箱に4つそろった瞬間に、箱ごと0.1だけ跳ね、菓子と同じ色の帯とリボンがかかる（少し行きすぎて戻る）。\n・つかむ・放す相手は動いているので、毎フレーム「その時刻の菓子の位置」と「その時刻の箱のマスの位置」を求め、その2点の間を補間する。\n・動きを減らす設定では、菓子を運んでいる途中の1枚で止める。',
  code:'// 腕1本の角度（φ は腕の向き）\nconst u = x*cos(φ) + z*sin(φ) + r - R, w = -x*sin(φ) + z*cos(φ), d = -y;\nconst K = (u*u + w*w + d*d + a*a - b*b) / (2*a);\nconst θ = Math.atan2(d, u) - Math.acos(K / Math.hypot(u, d));\n\n// 動いている相手から、動いている相手へ\nconst from = cakeAt(t), to = trayAt(t);          // どちらも「今」の位置\nconst s = sCurve((k - .14) / .72);               // 横は少し遅れて始まる\nconst lift = .24 * Math.min(sCurve(k/.42), sCurve((1-k)/.42));' });

/* ---- 3. コンベヤの合流 ---- */
I.push({ sec:0, name:'コンベヤの合流と間隔の調整', en:'Conveyor merge & gapping',
  desc:'3本の支線から来る荷物が、本線を先に流れる<b>「予約した枠」にぴたりと入ります</b>。荷物と枠は同じ色・同じ番号で、点線が2つを結びます。早く来た荷物は少し遅らせ、遅れた荷物は少し速め、本線は一度も止めません。順番待ちの処理・複数のデータの統合・列の割り込みを、ぶつからずに見せたいときに。',
  tags:['2D', 'SVG', '同期', '間隔'], wide:true, h:380,
  init:(el) => MX.view2(el, (S) => {
    const { w, h, box } = S, nar = w < 520, k = nar ? .78 : 1.42, V = 84 * k, GAP = 24 * k, TH = 46 * k, ang = 50 * PI / 180, tan = Math.tan(ang), my = h * (nar ? .71 : .7), N = 18, lanes = (nar ? [.2, .5, .8] : [.27, .5, .73]).map(x => x * w), top = -80, COL = ['#e2952f', '#fbf5e6', '#4aa58f'], TAPE = ['#b56a12', '#d9c9a3', '#256b5b'], EDGE = ['#ffb14a', '#ffffff', '#6fe0c4'];
    const NS = 'http://www.w3.org/2000/svg', mk = (n, a, p) => { const e = document.createElementNS(NS, n); for (const i in a) e.setAttribute(i, a[i]); p.append(e); return e; };
    const svg = mk('svg', { viewBox:`0 0 ${w} ${h}`, width:w, height:h, style:'position:absolute;inset:0;display:block', 'aria-hidden':'true' }, box), R = MX.rng(21);
    // 予定表：枠 i は時刻 tau[i] に x=0 を通る。どの支線から来るか・荷物の長さ・生まれつきのずれ
    let at = 0; const L = [], tau = [], lane = [], off = []; for (let i = 0; i < N; i++){ L[i] = (46 + Math.floor(R() * 3) * 14) * k; lane[i] = (i * 2 + (i % 6 > 2 ? 1 : 0)) % 3; off[i] = ((i * 7 % 5) - 2) / 2 * 30 * k; }
    for (let i = 0; i < N; i++){ tau[i] = at; at += ((L[i] + L[(i + 1) % N]) / 2 + GAP) / V; } const LOOP = at;
    // 支線の道：本線の近くでなめらかに向きを変える。横の速さは支線でも本線でも同じ V
    const rr = 15 * k, soft = (q) => q > 20 ? q : q < -20 ? 0 : Math.log(1 + Math.exp(q)), yOf = (x, m) => my - tan * rr * soft((m - x) / rr), aOf = (x, m) => Math.atan(tan / (1 + Math.exp(-(m - x) / rr))) * 180 / PI;
    const run = (my - top) / tan, z0 = run * .74, z1 = run * .24;        // 速さを変える区間（合流点から左へ z0〜z1）
    const belt = '#2f363a', rail = '#c9bfa8', g0 = mk('g', {}, svg);
    // 支線（斜め）と本線
    const zones = lanes.map((m) => { const x0 = m - run, bw = TH + 14 * k, g = mk('g', { transform:`translate(${m} ${my}) rotate(${ang * 180 / PI})` }, g0), len = run / Math.cos(ang); mk('rect', { x:-len - 20, y:-bw / 2 - 5 * k + 7, width:len + 20, height:bw + 10 * k, fill:'#000', opacity:.12 }, g); mk('rect', { x:-len - 20, y:-bw / 2 - 5 * k, width:len + 20, height:bw + 10 * k, fill:rail }, g); mk('rect', { x:-len - 20, y:-bw / 2, width:len + 20, height:bw, fill:belt }, g); const z = mk('rect', { x:-z0 / Math.cos(ang), y:-bw / 2, width:(z0 - z1) / Math.cos(ang), height:bw, fill:belt }, g), ch = mk('path', { fill:'none', stroke:'#fff', 'stroke-opacity':.42, 'stroke-width':2.4 * k }, g); for (const q of [z0, z1]) mk('rect', { x:-q / Math.cos(ang) - 2, y:-bw / 2, width:4, height:bw, fill:rail }, g); return { z, ch, a:-z0 / Math.cos(ang), b:-z1 / Math.cos(ang), bw }; });
    const mb = TH + 18 * k; mk('rect', { x:0, y:my - mb / 2 - 6 * k + 8, width:w, height:mb + 12 * k, fill:'#000', opacity:.12 }, svg); mk('rect', { x:0, y:my - mb / 2 - 6 * k, width:w, height:mb + 12 * k, fill:rail }, svg); mk('rect', { x:0, y:my - mb / 2, width:w, height:mb, fill:belt }, svg);
    // 合流口：本線のガイドを開け、支線のベルトを本線の中まで食い込ませる。下流側は、荷物が向きを変える分だけ丸く広げる
    lanes.forEach(m => { const y2 = my - mb / 2 + 1, y1 = y2 - 7 * k - 1, y0 = Math.max(y1 - 30 * k, my - z1 * tan + (TH + 14 * k) / 2 * Math.cos(ang) + 3), hw = (TH + 14 * k) / 2 / Math.sin(ang), X = (y) => m - (my - y) / tan, a = X(y0) + hw, b = X(y2) + hw + 40 * k, e = `Q${X(y1) + hw + 7 * k} ${y1 - 3 * k} ${b} ${y2}`; mk('path', { d:`M${X(y0) - hw} ${y0}L${X(y2) - hw} ${y2}H${b}Q${X(y1) + hw + 7 * k} ${y1 - 3 * k} ${a} ${y0}Z`, fill:belt }, svg); mk('path', { d:`M${a} ${y0}${e}`, fill:'none', stroke:rail, 'stroke-width':6 * k }, svg); });
    const mch = mk('path', { fill:'none', stroke:'#fff', 'stroke-opacity':.16, 'stroke-width':2.4 * k }, svg);
    // 予約した枠：荷物と同じ色・同じ番号。荷物が来るまで、本線を先に流れる。線は、荷物と枠を結ぶ
    const num = (g, i, size, fill, x = 0, y = 0) => { const t = mk('text', { x, y, 'font-size':size, 'font-weight':800, 'font-family':'"Noto Sans JP", sans-serif', 'text-anchor':'middle', 'dominant-baseline':'central', fill }, g); t.textContent = i % 9 + 1; return t; };
    const ties = L.map((_, i) => mk('path', { fill:'none', stroke:EDGE[lane[i]], 'stroke-width':3 * k, 'stroke-linecap':'round', 'stroke-dasharray':`.1 ${7 * k}` }, svg));
    const slots = L.map((l, i) => { const g = mk('g', {}, svg), c = EDGE[lane[i]]; mk('rect', { x:-l / 2 - 4, y:-TH / 2 - 4, width:l + 8, height:TH + 8, rx:4, fill:c, 'fill-opacity':.2, stroke:c, 'stroke-width':3 * Math.max(k, .85), 'stroke-dasharray':`${9 * k} ${5 * k}` }, g); num(g, i, 25 * k, c); return g; });
    const cargo = L.map((l, i) => { const g = mk('g', {}, svg), c = lane[i]; mk('rect', { x:-l / 2 + 4, y:-TH / 2 + 6, width:l, height:TH, fill:'#000', opacity:.28 }, g); mk('rect', { x:-l / 2, y:-TH / 2, width:l, height:TH, rx:2, fill:COL[c] }, g); mk('rect', { x:-l / 2, y:-TH / 2, width:7 * k, height:TH, fill:TAPE[c] }, g); mk('rect', { x:l / 2 - 7 * k, y:-TH / 2, width:7 * k, height:TH, fill:TAPE[c] }, g); g.txt = num(g, i, 27 * k, '#23292b'); mk('path', { d:`M${-l / 2} ${TH / 2 - 1.5}H${l / 2}`, stroke:'#000', 'stroke-opacity':.18, 'stroke-width':3 }, g); return g; });
    // 凡例
    const lg = mk('g', { 'font-size':12.5, 'font-weight':700, 'font-family':'"Noto Sans JP", sans-serif', fill:'#3a3227' }, svg), ly = h - 12, st = MX.still(), lx = st ? (w < 400 ? 122 : w - 268) : 12, up2 = st && w < 400; [['#e24826', '速める'], ['#2c7cc4', '遅らせる']].forEach(([c, s], i) => { mk('rect', { x:lx + i * 72, y:ly - 11 - (up2 ? 18 : 0), width:13, height:13, fill:c }, lg); mk('text', { x:lx + 18 + i * 72, y:ly - (up2 ? 18 : 0) }, lg).textContent = s; }); mk('rect', { x:lx + (up2 ? 0 : 154), y:ly - 11, width:18, height:12, rx:2, fill:'none', stroke:'#8a5a00', 'stroke-width':2, 'stroke-dasharray':'4 3' }, lg); mk('text', { x:lx + (up2 ? 24 : 178), y:ly }, lg).textContent = '予約した枠';
    const chev = (x0, x1, sp, ph, s) => { let d = ''; for (let x = x0 + mod(ph, sp) - sp; x < x1; x += sp) if (x > x0 + 2 && x < x1 - s) d += `M${x.toFixed(1)} ${-s}l${s} ${s}l${-s} ${s}`; return d; };
    const mix = (v) => { const c = v > 0 ? [226, 72, 38] : [44, 124, 196], q = clamp((Math.abs(v) - .015) * 9), b = [47, 54, 58]; return `rgb(${b.map((n, i) => Math.round(lerp(n, c[i], q)))})`; };
    const T0 = LOOP * 1; 
    S.frame = (dt, tt) => {
      const t = tt + T0, sp = [0, 0, 0], ph = [0, 0, 0];
      for (let i = 0; i < N; i++){
        const m = lanes[lane[i]], tu = mod(t - tau[i] + LOOP * .55, LOOP) - LOOP * .55, X = V * tu;    // 枠の中心
        const a = (m - z0) / V, b = (m - z1) / V, s = go(tu, a, b), x = X + off[i] * (1 - s), dv = tu > a && tu < b ? -off[i] * (go(tu + .01, a, b) - go(tu - .01, a, b)) / .02 / V : 0;   // 区間の中で、ずれを 0 にする
        if (tu > a && tu < b) sp[lane[i]] = dv; ph[lane[i]] += -off[i] * s; const y = yOf(x, m), vis = x < w + 60 * k && y > top - 40;
        cargo[i].style.display = vis ? '' : 'none'; if (vis) cargo[i].setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${aOf(x, m).toFixed(2)})`); if (vis) cargo[i].txt.setAttribute('transform', `rotate(${-aOf(x, m).toFixed(2)})`);
        const e = inv(m - 26 * k, m + 14 * k, X), sv = X > -70 * k && X < w + 60 * k && e < 1; slots[i].style.display = sv ? '' : 'none'; const ty = y + TH * .62, tq = vis && sv && y > -10 ? clamp((my - TH * .6 - ty) / (30 * k)) : 0; ties[i].style.display = tq > 0 ? '' : 'none'; if (tq > 0){ ties[i].setAttribute('d', `M${X.toFixed(1)} ${(my - TH / 2 - 8).toFixed(1)}L${lerp(X, x, 1).toFixed(1)} ${ty.toFixed(1)}`); ties[i].setAttribute('opacity', (tq * .95).toFixed(2)); } if (sv){ slots[i].setAttribute('transform', `translate(${X.toFixed(2)} ${my})`); slots[i].setAttribute('opacity', (1 - e).toFixed(2)); }
      }
      zones.forEach((z, j) => { z.z.setAttribute('fill', mix(sp[j])); z.ch.setAttribute('d', chev(z.a, z.b, 26 * k, (V * t + ph[j]) / Math.cos(ang), 8 * k)); });
      mch.setAttribute('d', chev(0, w, 60 * k, V * t, 10 * k)); mch.setAttribute('transform', `translate(0 ${my})`);
    };
  }, { bg:'#ece1c8', still:2.2, label:'3本の支線から来た荷物が、本線の空いた枠に1つずつ入っていく様子を上から見た図' }),
  recipe:[['速さ','本線は一定（幅950pxのとき 毎秒 119px）。支線も横向きの速さは同じ'], ['角度','支線は 50度。合流点の前後でなめらかに 0度へ'], ['間隔','荷物の長さが違っても、すき間は必ず 34px'], ['調整','支線の途中の1区間だけで、ずれ（最大 ±43px）を S字で 0 にする。1.4秒ほど']],
  reduce:'荷物が枠に入る途中の1枚で止めます。枠と荷物の対応は止まった絵でも分かります。',
  prompt:'SVG で、3本のコンベヤが1本に合流する様子を真上から見た見本を作ってください。\n・切り絵のような平らな絵。背景は生成り（#ece1c8）、ベルトは炭色（#2f363a）、荷物は支線ごとに橙・白・青緑の3色で、真ん中に大きな番号。右下に少しずれた影を付ける。本線は画面の下から3割の高さに置き、荷物が入った後も画面の右側をしばらく流れて見えるようにする。\n・本線は横向きで一定の速さ（毎秒 119px）で動き、絶対に止めない。荷物が入る前の「予約した枠」を、その荷物と同じ色・同じ番号の点線の四角で先に流す。支線の荷物と枠は、同じ色の点線で結び、近づくほど短くなって消える。枠の長さは荷物に合わせ、枠と枠のすき間は必ず 34px。\n・合流口では本線のガイドの縁を開け、支線のベルトを本線の中まで食い込ませる（荷物が縁を乗り越えて見えないように）。下流側の縁は、荷物が向きを変える分だけ丸く広げる。\n・支線は 50度の斜め。支線の荷物は、横向きの速さを本線と同じにしておくと、合流の瞬間に速さの差が出ない。合流点の近くで向きをなめらかに 0度へ回す。\n・荷物は少し早すぎたり遅すぎたりして来る（±43px）。支線の途中の1区間だけでベルトの速さを変え、合流までにずれを S字で 0 にする。速めている間はその区間を朱色、遅らせている間は藍色にし、ベルトの矢印模様も同じ速さで流す。\n・18個で1周して、つなぎ目が分からないようにくり返す。左下に色の意味を書く。',
  code:'// 枠の位置は時刻だけで決まる。荷物は「枠 ＋ 残っているずれ」\nconst slotX = V * (t - slot.time);\nconst u = (t - zoneStart) / (zoneEnd - zoneStart);\nconst x = slotX + offset * (1 - sCurve(u));   // 区間の終わりでずれが 0\n\n// 斜めの支線と本線を、1つのなめらかな式でつなぐ\nconst y = mainY - tan(50°) * r * Math.log(1 + Math.exp((mergeX - x) / r));' });

/* ---- 4. 立体自動倉庫 ---- */
I.push({ sec:1, name:'立体自動倉庫のクレーン', en:'Storage & retrieval crane',
  desc:'走行と昇降を同時に始めて同時に着き、止まってから腕を伸ばします。1往復目はS字、2往復目は同じ棚を急な加速で回ります。<b>急に動くと背の高い柱が揺れ残り、揺れが収まるまで腕を出せません</b>。速い動きより、静かに止まる動きの方が早く終わることが、その場で比べられます。',
  tags:['2D', 'Canvas', 'S字の加減速', '比べる'], wide:true, h:380,
  init:(el) => { let st = null; const stop = MX.view2(el, (S) => {
    const { g, w, h } = S, nar = w < 520, CW = nar ? 36 : 50, rows = nar ? 6 : 6, off = CW * .7, mw = nar ? 7 : 11, edge = off + mw / 2 + 24, x0 = nar ? 62 : Math.round(edge + CW * .98), foot = 34, topY = 34, CH = (h - foot - topY - 12) / rows, cols = Math.floor((w - x0 - 14) / CW), RH = CH * rows, by = h - foot, R = MX.rng(5);
    const NAVY = '#1d3140', COL = ['#e3a535', '#c84f2c', '#f4ecd9', '#5e938c'], DK = ['#b98426', '#9c3b1f', '#cfc5ae', '#44716b'];
    const cx = (c) => x0 + (c + .5) * CW, cy = (r) => by - (r + .5) * CH, bw = CW * .8, bh = CH * .7;
    const cell = [...Array(cols * rows)].map((_, i) => R() < .66 ? Math.floor(R() * 4) : -1), at = (c, r) => c + r * cols;
    const IO = { x:nar ? edge - 6 : x0 - CW * .98, y:by - CH * .5 };       // 入口（左下の台）
    const q = { x:IO.x, y:IO.y, ax:0, e:0, ve:0, load:-1, d:0, ph:0, t:0, T:0, from:null, to:null, n:0, m:0, laps:[0, 0], start:0, wait:0, hold:false }; let job = null, inbox = 1;
    // 揺れ：柱を、根元の加速で振られる1つのばねとして解く（周期 .62秒）
    const PER = .62, om = TAU / PER, zt = .055;
    const plan = (x, y) => { const s = q.m === 0, ta = s ? PER * 2 : PER * 1.5, vx = w * .42 * (s ? 1 : 1.12), vy = h * .55, tm = (D, v) => { D = Math.abs(D); return D < 1 ? 0 : Math.max(2 * ta, D / v + ta); }; q.from = [q.x, q.y]; q.to = [x, y]; q.T = Math.max(tm(x - q.x, vx), tm(y - q.y, vy), .01); q.a = Math.min(.5, ta / q.T); q.q = s ? .5 : .002; q.t = 0; };
    const pick = (full) => { const l = []; for (let i = 0; i < cell.length; i++) if ((cell[i] >= 0) === full){ const c = i % cols, r = Math.floor(i / cols); if (c >= cols * .35 || r > 2) l.push([c, r]); } return l[Math.floor(R() * l.length)]; };
    const STEP = ['take', 'goA', 'calm', 'putA', 'goB', 'calm', 'getB', 'home', 'calm', 'drop'];
    const enter = () => { const s = STEP[q.ph]; q.t = 0; if (s === 'take'){ q.start = S.t; const auto = st.k === 0, m = auto ? q.n % 2 : st.k - 1; if (auto && m && job) job = [job[1], job[0]]; else { job = [pick(false), pick(true)]; if (!job[0] || !job[1]) job = [[cols - 1, 0], [cols - 2, 0]]; } q.m = m; } else if (s === 'goA') plan(cx(job[0][0]), cy(job[0][1])); else if (s === 'goB') plan(cx(job[1][0]), cy(job[1][1])); else if (s === 'home') plan(IO.x, IO.y); else if (s === 'calm') q.wait = 0; };
    const next = () => { q.ph = (q.ph + 1) % STEP.length; if (q.ph === 0){ q.laps[q.m] = S.t - q.start; q.n++; } enter(); };
    S.sim = (dt) => { if (!job) enter(); const s = STEP[q.ph]; q.t += dt; let acc = 0; q.hold = false;
      if (s === 'goA' || s === 'goB' || s === 'home'){ const f = (t) => sc(clamp(t / q.T), q.a, q.q), hh = 1 / 60; acc = (f(q.t + hh) - 2 * f(q.t) + f(q.t - hh)) / (hh * hh) * (q.to[0] - q.from[0]); const k = f(q.t); q.x = lerp(q.from[0], q.to[0], k); q.y = lerp(q.from[1], q.to[1], k); if (q.t >= q.T) next(); }
      else if (s === 'calm'){ q.wait += dt; q.hold = q.wait > .12; const amp = Math.hypot(q.e, q.ve / om); if (amp < 1.1 || q.wait > 3) next(); }
      else { const D = 1.0, u = q.t / D, out = Math.min(go(u, 0, .4), 1 - go(u, .6, 1)); q.d = out; if (u >= .5 && !q.done){ q.done = true; if (s === 'take'){ q.load = inbox; inbox = Math.floor(R() * 4); } if (s === 'putA'){ cell[at(...job[0])] = q.load; q.load = -1; } if (s === 'getB'){ q.load = cell[at(...job[1])]; cell[at(...job[1])] = -1; } if (s === 'drop') q.load = -1; } if (u >= 1){ q.done = false; q.d = 0; next(); } }
      for (let i = 0; i < 4; i++){ const hh = dt / 4; q.ve += (-om * om * q.e - 2 * zt * om * q.ve - acc) * hh; q.e += q.ve * hh; } };
    const box = (x, y, c, s, dk) => { const a = bw * s, b = bh * s; g.fillStyle = dk ? DK[c] : COL[c]; g.fillRect(x - a / 2, y - b / 2, a, b); g.fillStyle = dk ? '#0003' : '#0000001f'; g.fillRect(x - a / 2, y - b / 2, a, b * .2); g.fillStyle = dk ? '#ffffff55' : '#fffd'; if (c !== 2) g.fillRect(x - a * .13, y + b * .02, a * .26, b * .2); else { g.fillStyle = dk ? '#8e8672' : '#c84f2c'; g.fillRect(x - a * .13, y + b * .02, a * .26, b * .2); } };
    S.frame = () => {
      // 棚
      g.fillStyle = NAVY; g.fillRect(x0 - 5, by - RH - 6, cols * CW + 10, RH + 6); g.fillStyle = '#16262f'; for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) g.fillRect(x0 + c * CW + 2, by - (r + 1) * CH + 2, CW - 4, CH - 5);
      const s = STEP[q.ph], isR = s === 'putA' || s === 'getB', J = s === 'putA' ? job[0] : job && job[1];
      cell.forEach((c, i) => { if (c >= 0) box(cx(i % cols), cy(Math.floor(i / cols)) + CH * .06, c, .92, true); });
      if (isR && q.d > .5 && q.load >= 0) box(cx(J[0]), cy(J[1]) + CH * .06, q.load, lerp(1, .92, q.d), q.d > .75);
      g.fillStyle = '#35566a'; for (let c = 0; c <= cols; c++) g.fillRect(x0 + c * CW - 1.5, by - RH - 6, 3, RH + 6); g.fillStyle = '#d98f2b'; for (let r = 0; r <= rows; r++) g.fillRect(x0 - 5, by - r * CH - 2, cols * CW + 10, r ? 3 : 2);
      // 行き先の枠
      if (job && (s === 'goA' || s === 'goB' || s === 'putA' || s === 'getB')){ const j = s === 'goA' || s === 'putA' ? job[0] : job[1]; g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(x0 + j[0] * CW + 3, by - (j[1] + 1) * CH + 3, CW - 6, CH - 7); }
      // 床とレール、入口の台
      g.fillStyle = '#b9ab8b'; g.fillRect(0, by + 8, w, 3); g.fillStyle = '#5a5140'; g.fillRect(0, by + 11, w, 3); g.fillStyle = '#7b6f57'; g.fillRect(0, by - CH * .5 + bh / 2 + 3, IO.x + bw * .62, 5); g.fillRect(4, by - CH * .5 + bh / 2 + 8, 4, CH * .5 - bh / 2); { const a = s === 'take' ? 1 : inv(.9, 1.3, S.t - q.start); if (a > 0){ g.save(); g.globalAlpha = Math.min(1, a * 2); g.translate(0, -10 * (1 - ease.outBack(a, 1.6))); box(IO.x, IO.y, inbox, 1, false); g.restore(); } }
      // クレーン：柱は根元が台車に固定され、上ほど大きくしなる
      const X = q.x, Yt = topY - 16, Yb = by + 2, H = Yb - Yt, bend = (y) => { const z = clamp((Yb - y) / H); return q.e * 1.0 * (3 * z * z - z * z * z) / 2; };
      const mast = (dx) => { g.beginPath(); for (let i = 0; i <= 16; i++){ const y = lerp(Yb, Yt, i / 16); g.lineTo(X + dx - mw / 2 + bend(y), y); } for (let i = 16; i >= 0; i--){ const y = lerp(Yb, Yt, i / 16); g.lineTo(X + dx + mw / 2 + bend(y), y); } g.closePath(); };
      g.save(); g.beginPath(); g.rect(x0 - 5, 0, cols * CW + 10, h); g.clip(); g.fillStyle = 'rgba(14,26,34,.14)'; g.beginPath(); for (let i = 0; i <= 16; i++){ const y = lerp(by - 3, by - RH - 5, i / 16); g.lineTo(X - off + bend(y), y); } for (let i = 16; i >= 0; i--){ const y = lerp(by - 3, by - RH - 5, i / 16); g.lineTo(X + off + bend(y), y); } g.fill(); g.restore();
      if (isR && q.d <= .5 && s === 'getB'){ const c = cell[at(...J)]; if (c >= 0) box(cx(J[0]), cy(J[1]) + CH * .06, c, .92, false); }
      g.fillStyle = '#0004'; g.save(); g.translate(7, 5); mast(-off); g.fill(); mast(off); g.fill(); g.restore();
      for (const d of [-off, off]){ mast(d); g.fillStyle = '#f7f0df'; g.fill(); mast(d); g.save(); g.clip(); g.fillStyle = '#d9ceb5'; for (let i = 0; i <= 16; i++){ const y = lerp(Yb, Yt, i / 16); g.fillRect(X + d + bend(y) + mw * .12, y - H / 16 - 1, mw * .5, H / 16 + 2); } g.restore(); }
      const bt = bend(Yt); g.fillStyle = '#c84f2c'; g.fillRect(X - off - mw / 2 + bt - 3, Yt - 6, off * 2 + mw + 6, 9); g.fillRect(X - off - 18, by - 7, off * 2 + 36, 15); g.fillStyle = NAVY; for (const d of [-off, off]){ g.beginPath(); g.arc(X + d, by + 4, 7, 0, TAU); g.fill(); }
      const Y = q.y, b = bend(Y), py = Y + bh / 2 + 2; g.strokeStyle = '#3a3a3a'; g.lineWidth = 1.2; g.beginPath(); for (const d of [-off * .6, off * .6]){ g.moveTo(X + d + bt, Yt); g.lineTo(X + d + b, py - bh - 8); } g.stroke();
      g.strokeStyle = '#c84f2c'; g.lineWidth = nar ? 3 : 4; g.strokeRect(X - off + mw / 2 + b, py - bh - 9, off * 2 - mw, bh + 12); g.fillStyle = '#c84f2c'; g.fillRect(X - off + b - 4, py, off * 2 + 8, nar ? 6 : 9);
      const inRack = isR && q.d > .5; if (q.d > 0 && !(s === 'take' || s === 'drop')){ g.fillStyle = '#efe6d0'; g.fillRect(X + b - bw * .4 * lerp(1, .85, q.d), py - 3 - q.d * 1, bw * .8 * lerp(1, .85, q.d), 4); }
      if (q.load >= 0 && !inRack) box(X + b, Y + (isR ? q.d * CH * .06 : 0), q.load, lerp(1, .95, q.d), false);
      if (q.hold){ const tx = clamp(X + bt + (X > w * .6 ? -off - 100 : off + 16), 6, w - 100); g.fillStyle = '#fff8e6'; g.fillRect(tx, Yt + 8, 90, 24); g.fillStyle = '#a3371a'; g.font = '700 13px "Noto Sans JP", sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('揺れ待ち', tx + 45, Yt + 20); }
      g.fillStyle = '#3b3223'; g.font = (nar ? '700 13px' : '800 17px') + ' "Noto Sans JP", sans-serif'; g.textBaseline = 'alphabetic';  g.textAlign = 'left'; g.fillStyle = q.m ? '#a3371a' : '#1f5a55'; const pb = MX.still(), tight = pb && nar; if (!tight) g.fillText(q.m ? '今：急に加速' : '今：S字', pb ? 96 : 12, h - (nar ? 5 : 3));     /* 左下に「動かす」ボタンが出るときは、よける */  g.textAlign = 'right'; g.fillStyle = '#3b3223'; const L = q.laps, f1 = (v) => v ? v.toFixed(1) + '秒' : '—'; g.fillText(tight ? `今：${q.m ? '急' : 'S字'}　S字${f1(L[0])}・急${f1(L[1])}` : `1往復　S字 ${f1(L[0])}・急 ${f1(L[1])}`, w - 12, h - (nar ? 5 : 3));
    };
      }, { bg:'#e9dfc6', still:2.6, label:'棚の前を走るクレーンが、箱を棚に入れ、別の箱を取り出して戻る' }); st = MX.panel(el, [['k', '加減速', ['交互に比べる', 'S字', '急'], 0]]); return stop; },
  recipe:[['加減速','S字：加速 1.24秒のうち、立ち上がり .62秒＝柱の揺れの周期と同じ。急：加速 .93秒・いきなり最大'], ['柱の揺れ','周期 .62秒・減衰比 .055。しなりは根元 0、上ほど大きい'], ['腕','伸ばす .4秒 → 受け渡し → 縮める .4秒。揺れが 1.1px 未満になってから出す'], ['道筋','走行と昇降は同時に始め、長くかかる方に合わせて同時に着く']],
  reduce:'箱を持って移動している途中の1枚で止めます。「▶ 動かす」で、2つの加減速の比較が見られます。',
  prompt:'Canvas 2D で、立体自動倉庫のクレーンを正面から見た見本を作ってください。\n・昔のポスターのような平らな絵。背景は砂色（#e9dfc6）、棚は紺（#1d3140）、箱は からし・れんが・生成り・青緑の4色。クレーンは白い2本の柱と、れんが色の台車・昇降台。\n・1往復で2つの仕事をする：左下の入口で箱を受け取る → 空いている棚へ入れる → 別の棚の箱を取る → 入口へ戻る。行き先のマスは白い枠で先に示す。\n・走行と昇降は同時に始め、時間のかかる方に合わせて同時に着く（道が斜めの1本の線になる）。止まってから腕を 0.4秒で伸ばし、0.4秒で縮める。箱は奥へ入るほど少し小さく・暗くする。\n・柱は「根元の加速で振られるばね」として計算する（周期 0.62秒、減衰比 0.055）。しなりは根元で 0、上ほど大きい。昇降台も柱と一緒に揺れる。\n・加減速は2種類。1往復目をS字、2往復目を急にして、自動で交互にくり返す（2往復目は、同じ2つの棚を逆の順で回るので、道のりが同じになる）。ボタンでどちらかに固定もできる。①S字：加速の立ち上がりを柱の周期と同じ 0.62秒にして、揺れを残さない。②急：いきなり最大の加速。揺れが 1px ほどに収まるまで腕を出さず、「揺れ待ち」と出す。\n・左下に今の加減速、右下に2つの1往復の秒数を並べて出す。入口の台は、クレーン全体が画面に収まる位置まで内側に寄せる。',
  code:'// 柱の先の揺れ。acc は台車の加速度\nve += (-w*w*e - 2*z*w*ve - acc) * dt;   // w = 2π / 0.62\ne  += ve * dt;\nconst bend = (y) => e * (3*y*y - y*y*y) / 2;   // y：0=根元, 1=先\n\n// 走行と昇降を同時に着かせる\nconst T = Math.max(time(dx, vx), time(dy, vy));\nx = lerp(x0, x1, sCurve(t / T)); y = lerp(y0, y1, sCurve(t / T));' });

/* ---- 5. レーザー切断 ---- */
I.push({ sec:1, name:'レーザーで切り抜く', en:'Laser cutting path',
  desc:'光の点が線をなぞり、<b>角では遅く、まっすぐでは速く</b>。先に内側の穴、最後に外形を切ると、切れた形がコトンと沈んで、まわりのすき間から下の明かりがこぼれます。次の場所へは頭を持ち上げて跳びます。線が形になる瞬間・ロゴの登場・手順の見せ方に向きます。',
  tags:['2D', 'Canvas', '線をなぞる', '火花'], h:320,
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr:d } = S, nar = w < 400, k = nar ? w / 360 : Math.min(w / 480, h / 300), circ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;
    const scale = (x) => `M${x} -23C${x + 13} -9 ${x + 13} 11 ${x} 25C${x + 27} 14 ${x + 27} -13 ${x} -23Z`, vein = (a, r0, r1) => { const c = Math.cos(a), s = Math.sin(a), n = 4.4, m = (r0 + r1) / 2 + 4, p = (r, o) => `${(c * r - s * o).toFixed(1)} ${(16 + s * r + c * o).toFixed(1)}`; return `M${p(r0, 0)}C${p(m, n * .5)} ${p(m, n * 1.6)} ${p(r1, 0)}C${p(m, -n * 1.6)} ${p(m, -n * .5)} ${p(r0, 0)}Z`; };
    const parts = [
      { at:nar ? [140, 74] : [132, 86], holes:[circ(-64, -9, 6.5), scale(-32), scale(-4), scale(24)], out:'M-97 -1C-72 -44 -22 -54 24 -41C48 -34 62 -20 73 -8C82 -18 92 -28 105 -36C97 -13 97 12 105 35C92 28 82 18 73 7C60 22 44 37 20 43C-24 53 -70 42 -97 -1Z' },
      { at:nar ? [262, 196] : [346, 112], holes:[vein(-PI / 2, 26, 50), vein(-PI / 2 - .62, 26, 58), vein(-PI / 2 + .62, 26, 58), vein(-PI / 2 - 1.12, 26, 60), vein(-PI / 2 + 1.12, 26, 60)], out:'M-3 84C0 62 -3 46 -14 32C-42 34 -70 14 -80 -12C-66 -22 -56 -38 -50 -56C-32 -66 -12 -62 0 -42C12 -62 32 -66 50 -56C56 -38 66 -22 80 -12C70 14 42 34 14 32C6 46 7 62 10 82C6 86 1 86 -3 84Z' },
      { at:nar ? [100, 288] : [176, 218], holes:[circ(-45, -13, 4.5), 'M-14 2C8 10 28 2 46 -14C40 12 18 25 -6 18C-16 14 -20 4 -14 2Z'], out:'M-78 -5C-64 -28 -42 -36 -22 -28C-4 -20 12 -8 36 -16C58 -24 74 -46 100 -54C90 -24 70 6 42 23C16 39 -14 40 -32 26C-46 15 -58 2 -78 -5Z' } ];
    // 線を細かい点に分け、曲がりのきつさから速さの上限を決め、前と後ろから加速の限りでならす
    const pe = document.createElementNS('http://www.w3.org/2000/svg', 'path'), VM = 430 * k, AC = 3600 * k, STEP = 1.6; let clock = .5, pen = [w * .5, -30]; const cs = [];
    const add = (part, dstr, outer) => {
      pe.setAttribute('d', dstr); const L = pe.getTotalLength(), n = Math.ceil(L * k / STEP), pts = []; for (let i = 0; i <= n; i++){ const p = pe.getPointAtLength(L * i / n); pts.push([(p.x + part.at[0]) * k, (p.y + part.at[1]) * k]); }
      if (!outer){ pts.pop(); const c = Math.round(n * .24); pts.push(...pts.splice(0, c)); pts.push(pts[0]); }
      let ar = 0; for (let i = 0; i < n; i++) ar += pts[i][0] * pts[i + 1][1] - pts[i + 1][0] * pts[i][1]; const t0 = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]], tl = Math.hypot(...t0), sg = (ar > 0 ? 1 : -1) * (outer ? 1 : -1), nx = t0[1] / tl * sg, ny = -t0[0] / tl * sg, ld = (outer ? 11 : 4) * k, lead = []; for (let i = 0; i < 6; i++) lead.push([pts[0][0] + nx * ld * (1 - i / 6), pts[0][1] + ny * ld * (1 - i / 6)]);   // 切り込みは、捨てる側から入る
      const all = [...lead, ...pts], m = all.length, ds = all.map((p, i) => i ? Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) : 0), v = all.map((p, i) => { const a = all[Math.max(0, i - 3)], b = all[Math.min(m - 1, i + 3)], x1 = p[0] - a[0], y1 = p[1] - a[1], x2 = b[0] - p[0], y2 = b[1] - p[1], tn = Math.abs(Math.atan2(x1 * y2 - y1 * x2, x1 * x2 + y1 * y2)), r = (Math.hypot(x1, y1) + Math.hypot(x2, y2)) / 2 / Math.max(tn, 1e-4); return i < 3 || i > m - 4 ? 90 * k : Math.max(85 * k, Math.min(VM, Math.sqrt(AC * r) * .62)); });
      for (let i = 1; i < m; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] ** 2 + 2 * AC * ds[i])); for (let i = m - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * AC * ds[i + 1]));
      const dist = Math.hypot(all[0][0] - pen[0], all[0][1] - pen[1]), jump = .15 + dist / (1300 * k), c = { part, outer, path:new Path2D(), from:pen, j0:clock, j1:clock + jump, t0:clock + jump + .1, pts:all, tm:[], v }; pts.forEach((p, i) => i ? c.path.lineTo(...p) : c.path.moveTo(...p)); c.path.closePath(); let q = c.t0; for (let i = 0; i < m; i++){ q += i ? ds[i] / ((v[i] + v[i - 1]) / 2) : 0; c.tm.push(q); } c.t1 = q; clock = q + (outer ? .5 : .06); pen = all[m - 1]; cs.push(c); };
    parts.forEach(p => { p.c = [p.at[0] * k, p.at[1] * k]; p.holes.forEach(s => add(p, s, false)); add(p, p.out, true); });
    const T0 = cs[4].j0 - .25, END = clock, HOLD = 1.7, DUR = END + HOLD + 1.1;
    // 鋼板の絵（はけ目）。ここから切り抜いていく
    const mkc = () => { const c = document.createElement('canvas'); c.width = Math.round(w * d); c.height = Math.round(h * d); const x = c.getContext('2d'); x.scale(d, d); return [c, x]; }, [base, bx] = mkc(), [plate, px] = mkc(), R = MX.rng(3), M = 12;
    { const gr = bx.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#46525a'); gr.addColorStop(.45, '#2c353b'); gr.addColorStop(.62, '#3b474e'); gr.addColorStop(1, '#232b30'); bx.fillStyle = gr; bx.fillRect(M, M, w - 2 * M, h - 2 * M); for (let i = 0; i < 620; i++){ bx.fillStyle = R() < .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.07)'; bx.fillRect(M + (R() * 1.3 - .3) * w, M + R() * (h - 2 * M), w * (.1 + R() * .5), .7); } bx.globalCompositeOperation = 'destination-in'; bx.fillStyle = '#000'; bx.fillRect(M, M, w - 2 * M, h - 2 * M); }
    const reset = () => { px.save(); px.setTransform(1, 0, 0, 1, 0, 0); px.globalCompositeOperation = 'copy'; px.drawImage(base, 0, 0); px.restore(); cs.forEach(c => { c.i = 0; c.done = 0; c.img = null; }); }; reset();
    const idx = (c, u) => { let a = 0, b = c.tm.length - 1; while (a < b){ const m = (a + b + 1) >> 1; c.tm[m] <= u ? a = m : b = m - 1; } return a; }, at = (c, u) => { const i = Math.min(idx(c, u), c.pts.length - 2), f = inv(c.tm[i], c.tm[i + 1], u); return [lerp(c.pts[i][0], c.pts[i + 1][0], f), lerp(c.pts[i][1], c.pts[i + 1][1], f), i]; };
    const head = (u) => { for (const c of cs){ if (u < c.j1){ const s = go(u, c.j0, c.j1, .5, .4), q = clamp((u - c.j0) / (c.j1 - c.j0)); return { x:lerp(c.from[0], c.pts[0][0], s), y:lerp(c.from[1], c.pts[0][1], s), z:Math.sin(PI * q), on:0 }; } if (u < c.t0) return { x:c.pts[0][0], y:c.pts[0][1], z:0, on:2, c }; if (u < c.t1 + .06){ const p = at(c, u); return { x:p[0], y:p[1], z:0, on:u < c.t1 ? 1 : 0, c, i:p[2] }; } } const s = go(u, END, END + .7); return { x:lerp(pen[0], w * .5, s), y:lerp(pen[1], -40, s), z:s, on:0 }; };
    const sp = [], rs = MX.rng(9); let cyc = 0;
    S.sim = (dt, t) => { const u = (t + T0) % DUR, H = head(u); for (let i = sp.length - 1; i >= 0; i--){ const s = sp[i]; s.a += dt; if (s.a > s.l){ sp.splice(i, 1); continue; } const f = Math.exp(-3.2 * dt); s.vx *= f; s.vy = s.vy * f; s.x += s.vx * dt; s.y += s.vy * dt; }
      if (H.on){ let dx = 0, dy = 0; if (H.on === 1){ const a = H.c.pts[Math.max(0, H.i - 2)], b = H.c.pts[Math.min(H.c.pts.length - 1, H.i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; dx = -(b[0] - a[0]) / l; dy = -(b[1] - a[1]) / l; } const n = H.on === 2 ? 5 : 3; for (let i = 0; i < n; i++){ const a = H.on === 2 ? rs() * TAU : Math.atan2(dy, dx) + (rs() - .5) * 1.5, v = (90 + rs() * 260) * k; sp.push({ x:H.x, y:H.y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, a:0, l:.12 + rs() * .32 }); } } };
    S.frame = (dt, t) => {
      const u = (t + T0) % DUR, cc = Math.floor((t + T0) / DUR); if (cc !== cyc){ cyc = cc; reset(); }
      // 切り進めた分だけ鋼板を抜く
      for (const c of cs){ if (u < c.t0) break; const i = u >= c.t1 ? c.pts.length - 1 : idx(c, u); if (i > c.i){ px.globalCompositeOperation = 'destination-out'; px.lineWidth = 1.7 * Math.max(k, .8); px.lineCap = 'round'; px.beginPath(); for (let j = c.i; j <= i; j++) px.lineTo(...c.pts[j]); px.stroke(); c.i = i; } if (u >= c.t1 && !c.done){ c.done = 1; const [im, ix] = mkc(); ix.save(); ix.clip(c.path); ix.setTransform(1, 0, 0, 1, 0, 0); ix.drawImage(plate, 0, 0); ix.restore(); c.img = im; if (c.outer){ const [dk, dx] = mkc(); dx.drawImage(im, 0, 0, w, h); dx.globalCompositeOperation = 'source-atop'; dx.fillStyle = 'rgba(8,12,16,.46)'; dx.fillRect(0, 0, w, h); c.dk = dk; } px.globalCompositeOperation = 'destination-out'; px.fill(c.path); } }
      const out = go(u, DUR - 1.1, DUR), sl = -out * (w + 20);
      // 下の明かりと受けの桟
      g.fillStyle = '#ffe3b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3c988'; for (let x = 10; x < w; x += 26 * k) g.fillRect(x, 0, 4, h);
      // 切れた形：5px 下がり、暗くなって沈む。すき間は、外形の線を内側へ同じ幅だけ太らせて描く（縮めると、くぼんだ所のすき間が消えてしまう）
      const drop = (c, q) => { g.save(); if (c.outer){ g.translate(0, q * 5 * k); g.drawImage(c.img, 0, 0, w, h); g.globalAlpha = clamp(q); g.drawImage(c.dk, 0, 0, w, h); } else { const p = c.pts[0]; g.translate(p[0], p[1] + q * 1.4); g.globalAlpha = 1 - q; g.scale(1 - .3 * q, 1 - .3 * q); g.translate(-p[0], -p[1]); g.drawImage(c.img, 0, 0, w, h); } g.restore(); };
      const gap = (c) => { const a = u - c.t1, q = clamp(ease.outBack(inv(.15, .42, a), 2.2), 0, 1.3), f = Math.exp(-a * 3.2); g.save(); g.clip(c.path); g.lineJoin = 'round'; g.strokeStyle = f > .02 ? `rgb(255,${Math.round(lerp(214, 246, f))},${Math.round(lerp(140, 214, f))})` : '#ffd68c'; g.lineWidth = 2 * (1 + 2 * q) * k; g.stroke(c.path); g.restore(); if (f > .03){ g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,170,70,${.5 * f})`; g.lineWidth = 9 * k; g.stroke(c.path); g.restore(); } };
      g.save(); g.translate(sl, 0); for (const c of cs) if (c.img){ const q = c.outer ? ease.outBack(inv(c.t1 + .15, c.t1 + .42, u), 2.2) : ease.inQuad(inv(c.t1, c.t1 + .3, u)); if (c.outer || q < 1) drop(c, q); }
      g.save(); g.shadowColor = 'rgba(24,10,0,.75)'; g.shadowBlur = 11 * d; g.shadowOffsetY = 7 * d; g.drawImage(plate, 0, 0, w, h); g.restore(); for (const c of cs) if (c.outer && c.img) gap(c); g.restore(); if (out > 0) g.drawImage(base, sl + w + 20, 0, w, h);
      // 切り口の熱：白 → 橙 → 赤 と冷める
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const c of cs) if (u > c.t0 && u < c.t1 + 1.5){ const b = Math.min(idx(c, u), c.pts.length - 1); for (let j = b; j > 0; j -= 2){ const a = u - c.tm[j]; if (a > 1.4) break; const q = a / 1.4, l = Math.pow(1 - q, 2); g.strokeStyle = `rgba(${Math.round(255 * Math.min(1, l * 2.2))},${Math.round(190 * l * l)},${Math.round(110 * l * l * l)},1)`; g.lineWidth = (1.6 + 2.6 * l * l) * k; g.beginPath(); g.moveTo(...c.pts[j]); g.lineTo(...c.pts[Math.max(0, j - 2)]); g.stroke(); } }
      const H = head(u); for (const s of sp){ const q = 1 - s.a / s.l; g.strokeStyle = `rgba(255,${Math.round(120 + 120 * q)},${Math.round(30 + 120 * q * q)},${q})`; g.lineWidth = 1.5 * k; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * .028, s.y - s.vy * .028); g.stroke(); }
      if (H.on){ const r = (H.on === 2 ? 44 : 30) * k, gr = g.createRadialGradient(H.x, H.y, 0, H.x, H.y, r); gr.addColorStop(0, 'rgba(255,244,214,1)'); gr.addColorStop(.12, 'rgba(255,196,96,.75)'); gr.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = gr; g.fillRect(H.x - r, H.y - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over';
      // 頭と横げた。持ち上がるほど大きく、影は遠くなる
      const z = H.z, hx = H.x + 25 * k, hy = H.y - 25 * k - z * 7 * k, sc2 = 1 + z * .1; g.save(); g.fillStyle = 'rgba(0,0,0,.26)'; g.fillRect(hx + 17 * k + 6, 0, 8 * k, h); g.fillStyle = '#f2efe8'; g.fillRect(hx + 17 * k, 0, 8 * k, h); g.fillStyle = '#c23b22'; g.fillRect(hx + 17 * k, 0, 2 * k, h);
      g.save(); g.translate(5 + z * 10, 7 + z * 14); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(hx, hy, 13 * k * sc2, 0, TAU); g.fill(); g.beginPath(); g.moveTo(H.x, H.y - z * 7 * k); g.lineTo(hx - 8 * k, hy - 5 * k); g.lineTo(hx + 5 * k, hy + 8 * k); g.fill(); g.restore();
      g.fillStyle = '#c98a4a'; g.beginPath(); g.moveTo(H.x + 2, H.y - 2 - z * 7 * k); g.lineTo(hx - 9 * k, hy - 4 * k); g.lineTo(hx + 4 * k, hy + 9 * k); g.fill(); g.fillStyle = '#f2efe8'; g.fillRect(hx, hy - 7 * k, 25 * k, 14 * k); g.beginPath(); g.arc(hx, hy, 13 * k * sc2, 0, TAU); g.fill(); g.fillStyle = '#c23b22'; g.beginPath(); g.arc(hx, hy, 8 * k * sc2, 0, TAU); g.fill(); g.fillStyle = '#f2efe8'; g.beginPath(); g.arc(hx, hy, 4.4 * k * sc2, 0, TAU); g.fill(); g.restore();
    };
  }, { bg:'#ffe3b0', still:9.6, label:'レーザーの頭が鋼板をなぞり、魚・いちょう・鳥の形を順に切り抜いていく' }),
  recipe:[['速さ','まっすぐで最大 毎秒 430px、角では 85px まで落とす。加速は 毎秒毎秒 3600px'], ['順番','内側の穴 → 外形。切り込みは捨てる側から入る（穴は内側 4px・外形は外側 11px）'], ['冷める色','1.4秒で 白 → 橙 → 赤 → 消える'], ['次の場所へ','頭を持ち上げて跳ぶ（.15秒 ＋ 距離 ÷ 毎秒 1300px）。着いてから .1秒で穴をあける'], ['切れたとき','.15秒ためてから .27秒で 5px 沈む（少し行き過ぎて戻る）。形は暗くなり、板の影が落ちる。頭は .5秒待ってから次へ跳ぶ。まわりに同じ幅 3px のすき間が開いて、下の明かりが一瞬強く光る']],
  reduce:'2つ目の形を切っている途中の1枚で止めます。',
  prompt:'Canvas 2D で、レーザーが鋼板から形を切り抜く様子を真上から見た見本を作ってください。\n・鋼板は暗い青灰（#46525a → #232b30）で、横に細かいはけ目。その下に、あんず色の明かり（#ffe3b0）がある。切れた線と穴から、この明かりが見える。\n・切る形は、うろこの穴がある魚、葉脈の穴があるいちょう、羽の穴がある鳥の3つ。どの形も、内側の穴を全部切ってから外形を切る。切り込みは、捨てる側の少し離れた点から入る。\n・速さは一定にしない。線を1.6pxごとの点に分け、曲がりのきつい所ほど上限を下げ（最大 毎秒 430px、角 85px）、前からと後ろからの2回、加速の限り（3600px/秒²）でならす。\n・切り口は 1.4秒かけて 白 → 橙 → 赤 と冷める。火花は進む向きの反対へ、0.1〜0.4秒で消える短い線で出す。\n・外形が切れた瞬間、0.15秒だけためて、その形だけ 0.27秒でコトンと沈む（5px 下がり、45%暗くなり、板のふちの濃い影が落ちる）。頭は 0.5秒動かずに待ち、沈むところを見せる。同時に、外形の線の内側に同じ幅（3px）のすき間が開き、下の明かりが見える。形を縮めて作ると、くぼんだ所のすき間が消えるので、線を内側へ太らせて描く。穴のくずは下へ落ちて消える。\n・次の場所へは、頭を持ち上げて弧で跳ぶ（影が離れる）。頭は白と朱色、幅8pxの細い横げたが一緒に動く（切っている形を隠さない）。\n・全部切れたら 1.7秒見せ、鋼板が左へすべって次の板に替わる。',
  code:'// 角で遅くなる速さ：曲がりの半径 r から上限を決め、前後からならす\nv[i] = Math.min(vMax, Math.sqrt(accel * r[i]) * .62);\nfor (let i = 1; i < n; i++)      v[i] = Math.min(v[i], Math.sqrt(v[i-1]**2 + 2*accel*ds));\nfor (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i+1]**2 + 2*accel*ds));\n\n// 通った線だけ鋼板を消す（下の明かりが見える）\nplate.globalCompositeOperation = "destination-out";\nplate.stroke(newSegment);' });

/* ---- 6. びんの充填とふた締め ---- */
I.push({ sec:0, name:'びんの充填とふた締めの回転台', en:'Rotary filler & capper',
  desc:'びんは一度も止まりません。<b>5つの回転台のふちの速さが全部同じ</b>なので、くぼみからくぼみへ、すれ違うように渡っていきます。手前を回る間に中身が増え、次の台でふたが降りて締まるまでが1つの流れです。本物は8〜100以上の口で、1分に20〜1000本以上を詰めます。止まらない処理・段階が進む様子・たくさんの物の行列に向きます。',
  tags:['3D', 'WebGL', '同期', 'くり返し'], wide:true, h:380,
  init:(el) => MX.view3(el, (S) => {
    const { T } = S, P = .34, nF = 12, nS = 6, nC = 6, RF = nF * P / TAU, RS = nS * P / TAU, RC = nC * P / TAU, V = .46, G = RF + RS, Q = RC + RS, D = PI / 180, TOP = .5;
    // 回転台の中心：となりどうしは、間隔の円が1点で接する。角度は奥まわりに測るので、充填とふた締めの円は手前側を回る（いちばん見せたい所を、いちばん近くに）
    const at = (c, r, a) => [c[0] + r * Math.cos(a * D), c[1] - r * Math.sin(a * D)], nar = S.w < 520, [A1, A2, A3, A4] = nar ? [128, 62, 30, 78] : [152, 28, -30, 30], F = nar ? [-.12, .6] : [-.72, .2], S1 = at(F, G, A1), S2 = at(F, G, A2), C = at(S2, Q, A3), S3 = at(C, Q, A4);      // 細い画面では、ふた締めを充填の奥へ回して、縦に積む
    const segs = [], line = (x0, z0, x1, z1) => segs.push({ L:Math.hypot(x1 - x0, z1 - z0), f:(u) => [lerp(x0, x1, u), lerp(z0, z1, u)] }), arc = (c, r, a0, a1) => segs.push({ L:Math.abs(a1 - a0) * D * r, a0, a1, f:(u) => at(c, r, lerp(a0, a1, u)) });
    line(-5.2, S1[1] - RS, S1[0], S1[1] - RS); arc(S1, RS, 90, A1 - 180); arc(F, RF, A1, A2 + 360); arc(S2, RS, A2 + 180, A3); arc(C, RC, A3 + 180, A4 + 360); arc(S3, RS, A4 + 180, 90); line(S3[0], S3[1] - RS, 6.2, S3[1] - RS);
    let acc = 0; segs.forEach(s => { s.s = acc; acc += s.L; }); const LEN = acc, N = Math.floor(LEN / P), pos = (s) => { for (let i = 0; i < segs.length; i++){ const g = segs[i]; if (s <= g.s + g.L || i === segs.length - 1) return [...g.f((s - g.s) / g.L), i, (s - g.s) / g.L]; } };
    const ST = S.mat(0xc9ced0, .26, .92), SD = S.mat(0x7f898d, .35, .85), WH = S.mat(0xf4f1ea, .4, .05), NV = S.mat(0x1f3b36, .55, .1), YL = S.mat(0xf0b429, .5, .02), GR = S.mat(0x2e5b52, .5, .1);
    // びん（ガラス）・中身・ふた
    const glass = new T.MeshStandardMaterial({ color:0xcfe9df, roughness:.12, transparent:true, side:T.FrontSide, depthWrite:false });
    // ガラスらしさ：正面はすき通り、ふちほど濃い緑になる。縦に1本、白い映り込みを入れる
    glass.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `vec3 vn = normalize(vNormal), vv = normalize(vViewPosition); float rim = pow(1. - abs(dot(vn, vv)), 1.6), hi = smoothstep(.13, .05, abs(vn.x + .52)) * step(abs(vn.y), .5); gl_FragColor = vec4(mix(vec3(.72, .9, .84), vec3(.03, .22, .17), rim), .1 + .85 * rim); gl_FragColor = mix(gl_FragColor, vec4(1.), hi * .8); #include <dithering_fragment>`.replace('; #include', ';\n#include')); };
    const juice = S.mat(0xe85208, .3, 0, { emissive:0xb03400, emissiveIntensity:.32 });
    const BR = .118, bot = many(S, lathe(S, [[0, 0], [.09, 0], [.112, .012], [BR, .035], [BR, .3], [.112, .335], [.085, .375], [.055, .41], [.046, .44], [.046, .49], [.053, .494], [.053, .508], [.046, .512]], 26), glass, N), liq = many(S, new T.CylinderGeometry(.106, .106, 1, 24), juice, N), neck = many(S, lathe(S, [[.106, 0], [.1, .025], [.076, .062], [.047, .095], [.038, .11], [0, .11]], 22), juice, N), jet = many(S, new T.CylinderGeometry(.017, .017, 1, 10), juice, N), band1 = many(S, new T.CylinderGeometry(BR + .003, BR + .003, .07, 26, 1, true), S.mat(0x2458c9, .5), N), cap = many(S, lathe(S, [[.058, 0], [.061, .004], [.061, .05], [.055, .058], [0, .058]], 24), YL, N + nC); bot.renderOrder = 2; bot.castShadow = jet.castShadow = false;
    // 台・床
    for (const [c, r] of [[F, RF + .2], [C, RC + .2], [S1, RS + .16], [S2, RS + .16], [S3, RS + .16]]){ const b = S.cyl(r, TOP - .08, WH, 72); b.position.set(c[0], (TOP - .08) / 2, c[1]); const e = S.cyl(r + .012, .07, GR, 72); e.position.set(c[0], .1, c[1]); const f = S.cyl(r + .012, .025, ST, 72); f.position.set(c[0], TOP - .085, c[1]); }
    const conv = (x0, x1, z) => { const b = S.box3(x1 - x0, .06, .3, SD, .02); b.position.set((x0 + x1) / 2, TOP - .03, z); for (const s of [-1, 1]){ const r = S.cyl(.012, x1 - x0, ST, 10); r.rotation.z = PI / 2; r.position.set((x0 + x1) / 2, TOP + .2, z + s * .165); } for (let x = x0 + .4; x < x1; x += 1.3) for (const s of [-1, 1]) S.cyl(.025, TOP - .06, ST, 12).position.set(x, (TOP - .06) / 2, z + s * .11); }; conv(-6, S1[0], S1[1] - RS); conv(S3[0], 7, S3[1] - RS);
    const spin = [], disc = (c, r, dir) => { const g = S.group(); g.position.set(c[0], 0, c[1]); spin.push({ g, r, dir }); return g; };
    // 星形の車：くぼみの数だけ、ふちをびんの丸みに合わせてえぐる
    const star = (c, n, r, dir, a0) => { const g = disc(c, r, dir), sh = new T.Shape(), pr = BR + .014, h = Math.asin(pr / r) * 1.0, st = 10; let first = true; const pt = (x, y) => { first ? sh.moveTo(x, y) : sh.lineTo(x, y); first = false; }; const ro = r + .035; for (let i = 0; i < n; i++){ const a = i / n * TAU, cx = Math.cos(a) * r, cy = Math.sin(a) * r; for (let k = 0; k <= st; k++){ const b = a + PI + (1 - 2 * k / st) * -1.5; pt(cx + Math.cos(b) * pr, cy + Math.sin(b) * pr); } const e = a + h * 1.12, f = (i + 1) / n * TAU - h * 1.12; for (let k = 0; k <= 4; k++) pt(Math.cos(lerp(e, f, k / 4)) * ro, Math.sin(lerp(e, f, k / 4)) * ro); }
      const ho = new T.Path(); ho.absarc(0, 0, r * .3, 0, TAU, true); sh.holes.push(ho); const ge = new T.ExtrudeGeometry(sh, { depth:.035, bevelEnabled:true, bevelSize:.006, bevelThickness:.006, bevelSegments:2 }); ge.rotateX(PI / 2); for (const y of [.12, .31]) S.add(ge, y > .2 ? GR : ST, g).position.y = TOP + y; S.cyl(r * .3, .34, ST, 32, g).position.y = TOP + .15; S.cyl(r * .34, .05, NV, 32, g).position.y = TOP + .33; S.cyl(r + .15, .03, ST, 48, g).position.y = TOP - .02; g.userData.a0 = a0; for (let i = 0; i < 3; i++){ const b = S.cyl(.022, .02, ST, 6, g); b.position.set(Math.cos(i * TAU / 3) * r * .2, TOP + .365, Math.sin(i * TAU / 3) * r * .2); } return g; };
    star(S1, nS, RS, -1); star(S2, nS, RS, -1); star(S3, nS, RS, -1);
    // 充填の円：台・柱・液の輪・管
    const gf = disc(F, RF, 1), DR = S.mat(0xe9efe6, .7), CY = 1.52; S.cyl(RF + .15, .05, ST, 72, gf).position.y = TOP - .035; S.cyl(RF - .2, CY - TOP, DR, 64, gf).position.y = (CY + TOP) / 2; for (let i = 0; i < nF; i++){ const a = (i + .5) / nF * TAU, b = S.box3(.02, .84, .05, GR, .006, gf); b.position.set(Math.cos(a) * (RF - .2), TOP + .5, Math.sin(a) * (RF - .2)); b.rotation.y = -a; } S.cyl(RF + .12, .17, WH, 72, gf).position.y = CY + .06; S.cyl(RF + .13, .045, YL, 72, gf).position.y = CY + .02; S.cyl(RF * .5, .1, NV, 40, gf).position.y = CY + .19;
    const M4 = many(S, new T.CylinderGeometry(1, 1, 1, 14), ST, nF * 2, gf), vb = many(S, new T.CylinderGeometry(.062, .046, .15, 18), NV, nF, gf);
    const lifts = many(S, new T.CylinderGeometry(.125, .125, .025, 24), SD, nF), stem = many(S, new T.CylinderGeometry(.03, .03, 1, 12), ST, nF);
    for (let i = 0; i < nF; i++){ const a = i / nF * TAU, c = Math.cos(a), s = Math.sin(a); M4.rod(i, [c * RF, CY, s * RF], [c * RF, 1.24, s * RF], .026); vb.put(i, c * RF, 1.19, s * RF); M4.rod(nF + i, [c * RF, 1.13, s * RF], [c * RF, 1.075, s * RF], .022); }
    // ふた締めの円
    const gc = disc(C, RC, 1); S.cyl(RC + .17, .05, ST, 56, gc).position.y = TOP - .035; S.cyl(.12, 1.1, DR, 32, gc).position.y = TOP + .5; S.cyl(RC + .12, .17, WH, 56, gc).position.y = 1.66; S.cyl(RC + .13, .045, YL, 56, gc).position.y = 1.62; S.cyl(RC * .55, .1, NV, 40, gc).position.y = 1.79;
    const hs = many(S, new T.CylinderGeometry(.03, .03, 1, 12), ST, nC), hh = many(S, new T.CylinderGeometry(.085, .075, .13, 8), NV, nC);
    for (const s of spin) s.g.traverse(o => { if (o.isInstancedMesh) o.frustumCulled = false; });
    const camF = (u) => Math.min(go(u, .02, .1), 1 - go(u, .9, .98)) * .068, camC = (u) => u < .5 ? 1 - go(u, .16, .4) : go(u, .66, .86);        // 持ち上げ台・締める頭の上下（回る角度で決まる）
    const dir0 = (c, a) => a; 
    S.frame = (dt, tt) => {
      const t = tt + 40, sh = mod(V * t, P); let nc = 0;
      // 各台の角度：その台のくぼみが、受け取る点でびんと重なるように合わせる
      const ph = (seg, r, dir) => { const g = segs[seg], k = Math.ceil((g.s - sh) / P), s = sh + k * P - g.s; return (g.a0 * D) + dir * s / r; };
      const set = (i, seg) => { const o = spin[i], a = ph(seg, o.r, o.dir); o.g.rotation.y = a; return a; }; set(0, 1); set(1, 3); set(2, 5); const aF = set(3, 2), aC = set(4, 4);
      for (let i = 0; i < N; i++){ const s = sh + i * P, [x, z, sg, u] = pos(Math.min(s, LEN)); let y = TOP, f = sg < 2 ? 0 : 1; if (sg === 2){ y += camF(u); f = go(u, .12, .84, .12, .5); }
        bot.put(i, x, y, z); band1.put(i, x, y + .1, z, 0, 0, 0, mod(i - Math.floor(V * t / P), 7) === 0 ? 1 : .0001); const lv = Math.min(1, f / .82), nk = clamp((f - .82) / .18); liq.put(i, x, y + .012 + .3 * lv / 2, z, 0, 0, 0, lv > .002 ? [1, .3 * lv, 1] : .0001); neck.put(i, x, y + .305, z, 0, 0, 0, nk > 0 ? [1, Math.max(.001, nk), 1] : .0001);
        const pour = f > .001 && f < .985, lvl = y + .012 + .3 * lv, topY = y + .5; jet.put(i, x, (lvl + topY) / 2, z, 0, 0, 0, pour ? [1, topY - lvl, 1] : .0001);
        const on = sg > 4 || (sg === 4 && u > .38); if (on) cap.put(nc++, x, y + .466, z, 0, sg === 4 && u < .7 ? -t * 13 : 0); }
      for (let i = 0; i < nF; i++){ const a = aF + i / nF * TAU, d = mod(a - A1 * D, TAU) / ((A2 + 360 - A1) * D), l = d < 1 ? camF(d) : 0, x = F[0] + Math.cos(a) * RF, z = F[1] - Math.sin(a) * RF; lifts.put(i, x, TOP - .013 + l, z); stem.rod(i, [x, .36, z], [x, TOP + l - .01, z]); }
      for (let i = 0; i < nC; i++){ const a = aC + i / nC * TAU, u = mod(a - (A3 + 180) * D, TAU) / ((A4 + 180 - A3) * D), k = u < 1 ? camC(u) : 1, x = C[0] + Math.cos(a) * RC, z = C[1] - Math.sin(a) * RC, y = TOP + .53 + .3 * k; hs.rod(i, [x, y + .05, z], [x, 1.58, z]); hh.put(i, x, y + .06, z, 0, u < .72 ? -t * 13 : 0); if (u < 1 ? u <= .38 : u > 1.2) cap.put(nc++, x, y - .064, z, 0, -t * 13); }
      cap.count = nc;
    };
    if (nar){ S.cam.position.set(.5, 3.7, 6.9); S.target.set(.12, .8, -.1); S.cam.lookAt(S.target); if (S.controls){ S.controls.target.copy(S.target); S.controls.update(); } S.cam.fov = 24; S.cam.updateProjectionMatrix(); }
  }, { cam:[.35, 2.45, 6.2], target:[.12, .93, 0], fov:15.4, fit:1.7, floor:.2, shadow:4, sunAt:[-4, 8, 3], env:.6, bg:'linear-gradient(#d7e5dc, #f2f4ea 60%, #dfe7d9)', still:1, label:'びんが星形の車と回転台を渡り歩き、回りながら中身が入り、ふたが締まる' }),
  recipe:[['速さ','びんの中心は、どこでも 毎秒 46cm。1分に約81本'], ['間隔','どの回転台も くぼみの間隔 34cm。直径 ＝ 間隔 × 数 ÷ 3.14（数は 充填12・ふた6・星形6）'], ['充填','回り始めて 12% から 84% の間に入る。前後でびんを 6.8cm 持ち上げて下ろす'], ['ふた','頭が 16〜40% で降り、回りながら締め、66〜86% で上がる'], ['見分け','ガラスは、ふちほど濃い緑にして縦に白い映り込みを1本。7本に1本だけ青い帯を巻き、目で追えるようにする']],
  reduce:'びんが各台に並び、中身の量が少しずつ違う1枚で止めます。',
  prompt:'three.js で、びんに中身を入れてふたを締める回転式の機械を、斜め上から見た3D見本を作ってください。主役は充填の台です。手前に大きく置き、入口と出口のベルトは短く見えるだけにします。\n・背景はうすい緑がかった白、機械は白とステンレスと深緑、中身はみかん色（#f06a1c）、ふたは黄色（#f0b429）。びんはガラスで、正面はすき通り、ふちほど濃い緑にして形をはっきり見せ、縦に白い映り込みを1本入れる。7本に1本だけ青い帯（#2458c9）を巻き、同じびんを目で追えるようにする。\n・道は「まっすぐ → 星形の車（くぼみ6）→ 充填の円（12）→ 星形（6）→ ふた締めの円（6）→ 星形（6）→ まっすぐ」。全部のくぼみの間隔を同じ 0.34 にし、円の直径＝間隔×数÷π で決める。となりの円は1点で接し、回る向きは交互に逆。星形とベルトは奥に、充填とふた締めの円は手前側を回るように置く（中身の増える所がいちばん近くに見える）。\n・びんの位置は、道のり s だけの関数にする（s = 速さ×時刻 ＋ 番号×0.34）。直線と円弧をつないだ道をたどるだけなので、受け渡しで絶対にずれない。各円の角度も、びんがくぼみに重なるように s から逆算する。\n・充填の円では、入ってすぐ台が 0.068 持ち上がって管に口が付き、円の 12〜84% を回る間に中身が増える。口から液面まで、みかん色の細い筋を落とす。管は上の丸い傘から真下へ下ろし、びんの前には何も置かない。下ろしてから次へ渡す。\n・ふた締めの円では、頭が回りながら降り、ふたを付けて上がる。\n・細い画面では、ふた締めの台を充填の台の奥へ回し、充填の台を画面いっぱいに見せる。ほかの台は、一部だけ見えればよい。\n・全部が止まらずに動き続け、つなぎ目が分からないようにくり返す。',
  code:'// びんは「道のり s」だけで決まる\nconst s = speed * t + i * PITCH;\nconst [x, z] = path(s);                 // 直線・円弧・円弧・…・直線\n\n// 回転台の大きさと角度も、同じ間隔から出す\nconst radius = PITCH * pockets / (2 * Math.PI);\nwheel.rotation.y = -(startAngle + dir * (s0 / radius));\n\n// 充填の量・ふたの高さは、円の中での進み具合 u（0〜1）の関数\nconst fill = sCurve((u - .12) / .72);' });

/* ---- 7. 織機 ---- */
I.push({ sec:2, name:'杼が走って布が織れる織機', en:'Shuttle loom',
  desc:'<b>口が開く → 杼（ひ）が走る → 筬（おさ）が打つ</b>。この3拍子だけで、1段ずつ模様が現れます。口が開き切るまで杼は横の箱で待ち、杼が抜けてから筬が打ちます。順番に意味がある動き・一段ずつ積み上がる進み具合の見せ方に向きます。',
  tags:['3D', 'WebGL', '順番', '模様'], wide:true, h:380,
  init:(el) => MX.view3(el, (S) => {
    const { T } = S, nar = S.w < 520, n = nar ? 18 : 30, SP = .07, WD = n * SP, ROW = .07, Y0 = 1.0, ZF = .5, ZB = -1.9, LIFT = .35, X = 2, BOXL = .66, WOOD = S.mat(0xb98a57, .6), WD2 = S.mat(0x8d6238, .65), WARP = S.mat(0xf6eedb, .8), WEFT = S.mat(0x27549a, .7), WEFT2 = S.mat(0xd08a1a, .7), wm = (r) => mod(r, 12) < 6 ? WEFT : WEFT2, ST = S.mat(0xc7c9c6, .3, .9), RED = S.mat(0xc8402a, .4), HED = S.mat(0x8a7354, .6, .2);
    const thr = [0, 1, 2, 3, 2, 1], tre = [[0, 1], [1, 2], [2, 3], [3, 0], [2, 3], [1, 2]], zh = (s) => -.66 - s * .15, xo = (i) => (i - (n - 1) / 2) * SP, up = (p, s) => tre[mod(p, 6)].includes(s) ? 1 : -1;
    // 布の絵：上に出ているのが、たて糸（生成り）か、よこ糸（藍）か。機械が上げた糸の組からそのまま決まる
    const cv = document.createElement('canvas'), q = 32; cv.width = q * 12; cv.height = q * 6; const g = cv.getContext('2d'); g.fillStyle = '#1b3153'; g.fillRect(0, 0, q * 12, q * 6);
    for (let r = 0; r < 12; r++) for (let i = 0; i < 6; i++){ const on = up(r, thr[i]) > 0, x = (11 - r) * q, y = (5 - i) * q, gr = on ? g.createLinearGradient(0, y, 0, y + q) : g.createLinearGradient(x, 0, x + q, 0); (on ? ['#a99c80', '#fff9ea', '#b3a587'] : r < 6 ? ['#15305c', '#4d86cf', '#183768'] : ['#7a4a08', '#efae3c', '#8a560c']).forEach((c, k) => gr.addColorStop(k / 2, c)); g.fillStyle = gr; on ? g.fillRect(x - 3, y + 2, q + 6, q - 4) : g.fillRect(x + 2, y, q - 4, q); }
    const tex = new T.CanvasTexture(cv); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; tex.repeat.set(1 / (12 * ROW), n / 6);
    const side = S.group(); side.rotation.y = -PI / 2; const ZE = 1.16, path = [[ZF - ROW * .4, Y0], [ZE, Y0]]; for (let i = 1; i <= 14; i++){ const a = PI / 2 - i / 14 * PI * .62; path.push([ZE + Math.cos(a) * .1, Y0 - .1 + Math.sin(a) * .1]); } path.push([ZE - .14, .34]); ribbon(S, path, WD, new T.MeshStandardMaterial({ map:tex, roughness:.85, side:T.DoubleSide }), side);
    const xc = (r, l, m, y, z, p) => { const c = S.cyl(r, l, m, 36, p); c.rotation.z = PI / 2; c.position.set(0, y, z); return c; };
    xc(.095, WD + .5, WOOD, Y0 - .1, ZE); const roll = xc(.2, WD + .02, new T.MeshStandardMaterial({ map:tex, roughness:.85 }), .3, ZE - .32); roll.material = S.mat(0x5d7596, .85); const rollC = xc(.06, WD + .6, WD2, .3, ZE - .32); xc(.1, WD + .5, WOOD, Y0 - .1, ZB); const wb = xc(.3, WD + .04, S.mat(0xa98d66, .9), .42, ZB + .16); for (const s of [-1, 1]){ const d = xc(.42, .05, WD2, .42, ZB + .16); d.position.x = s * (WD / 2 + .06); }
    // 木の枠
    for (const s of [-1, 1]){ const x = s * (WD / 2 + .3); for (const [z, h] of [[ZE, .98], [ZB, .98], [-1.0, 1.86]]) S.box3(.1, h, .11, WOOD, .015).position.set(x, h / 2, z); S.box3(.09, .12, 3.36, WOOD, .015).position.set(x, .22, -.42); } S.box3(WD + .7, .1, .1, WOOD, .015).position.set(0, 1.9, -1.0);
    // 綜絖（そうこう）4枚
    const shafts = [0, 1, 2, 3].map(s => { const o = S.group(); o.position.z = zh(s); for (const y of [-.42, .42]) S.box3(WD + .24, .055, .035, WD2, .01, o).position.y = y; const idx = [...Array(n).keys()].filter(i => thr[i % 6] === s), w = many(S, new T.CylinderGeometry(.005, .005, 1, 6), HED, idx.length, o), e = many(S, new T.TorusGeometry(.026, .007, 6, 14), ST, idx.length, o); idx.forEach((i, k) => { w.put(k, xo(i), 0, 0, 0, 0, 0, [1, .8, 1]); e.put(k, xo(i), 0, .001); }); const cord = many(S, new T.CylinderGeometry(.008, .008, 1, 6), WARP, 2, o); o.cord = cord; return o; });
    // 筬（おさ）と、杼の通り道・杼箱
    const sley = S.group(), PV = .12, HR = Y0 - .1; sley.position.set(0, .1, PV); for (const s of [-1, 1]) S.box3(.08, HR - .06, .08, WD2, .015, sley).position.set(s * (WD / 2 + .12), (HR - .06) / 2, 0); S.box3(WD + BOXL * 2 + .06, .1, .26, WOOD, .02, sley).position.set(0, HR - .24, .07); S.box3(WD + .3, .05, .07, WD2, .012, sley).position.set(0, HR + .33, 0); const dent = many(S, new T.BoxGeometry(.009, .5, .035), ST, n + 1, sley); for (let i = 0; i <= n; i++) dent.put(i, xo(i) - SP / 2, HR + .04, 0);
    for (const s of [-1, 1]){ S.box3(BOXL - .06, .06, .03, WD2, .01, sley).position.set(s * (WD / 2 + BOXL / 2 + .03), HR - .17, .19); S.box3(BOXL - .06, .2, .03, WD2, .01, sley).position.set(s * (WD / 2 + BOXL / 2 + .03), HR - .1, -.05); S.box3(.04, .2, .24, WD2, .01, sley).position.set(s * (WD / 2 + BOXL), HR - .1, .07); }
    const shut = S.group(sley); { const p = []; for (let i = 0; i <= 20; i++){ const k = i / 20 * 2 - 1; p.push(new T.Vector2(.075 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(k), 2.6)), .7), k * .27)); } const b = S.add(new T.LatheGeometry(p, 24), RED, shut); b.rotation.z = -PI / 2; b.scale.x = 1.12; const pn = S.cyl(.045, .24, WEFT, 20, shut); shut.userData.pn = pn; pn.rotation.z = PI / 2; pn.position.y = .045; for (const s of [-1, 1]){ const c = S.add(new T.ConeGeometry(.02, .06, 14), ST, shut); c.rotation.z = -s * PI / 2; c.position.x = s * .275; } }
    // たて糸は、上に上がった組を明るい生成り、下がった組を黄土色にして、口の開きを読みやすくする
    const c1 = new T.Color(0xfff9ea), c0 = new T.Color(0x6d3f1c), cc = new T.Color(), fresh = [0, 1, 2].map(() => { const m = S.box3(WD + .02, .04, ROW * .96, new T.MeshStandardMaterial({ roughness:.6, transparent:true, emissiveIntensity:.75 }), .016); m.castShadow = false; return m; });
    const TH = many(S, new T.CylinderGeometry(.0165, .0165, 1, 8), new T.MeshStandardMaterial({ color:0xffffff, roughness:.8 }), n * 2), wfs = [WEFT, WEFT2].map(m => many(S, new T.CylinderGeometry(.024, .024, 1, 10), m, 2)), v = new T.Vector3(), SX = WD / 2 + BOXL / 2 + .03;
    S.frame = (dt, tt) => {
      const t = tt + X * 6, p = Math.floor(t / X), u = t / X - p, dir = p % 2 ? -1 : 1;
      // 綜絖：打つころに入れ替わり、杼が走る間は開いたまま
      const pos = [0, 1, 2, 3].map(s => { const a = up(p - 1, s), b = up(p, s), c = up(p + 1, s), k = go(u + 1, .87, 1.27), j = go(u, .87, 1.27); return (u < .5 ? lerp(a, b, k) : lerp(b, c, j)) * LIFT; });
      shafts.forEach((o, s) => { o.position.y = Y0 + pos[s] * (1 + s * .13); const y0 = .44, l = Math.max(.01, 1.86 - o.position.y - y0); for (const k of [0, 1]) o.cord.put(k, (k ? 1 : -1) * WD * .36, y0 + l / 2, 0, 0, 0, 0, [1, l, 1]); });      // つりひもは、上の枠まで
      const beat = u < .3 ? 1 - go(u, .02, .26) : go(u, .76, 1, .5, .3), sway = lerp(-.4, .46, beat); sley.rotation.x = sway; sley.updateMatrixWorld();
      const f = go(u, .34, .7, .28, .3), x = dir * lerp(-SX, SX, f), bx = Math.max(0, Math.sin((u - .7) * 34)) * Math.exp(-(u - .7) * 22) * (u > .7 ? .03 : 0); shut.position.set(x - dir * bx, HR - .1, .075); 
      for (let i = 0; i < n; i++){ const s = thr[i % 6], a = xo(i), y = shafts[s].position.y; TH.rod(i, [a, Y0, ZF - ROW * .3], [a, y, zh(s)]); TH.rod(n + i, [a, y, zh(s)], [a, Y0, ZB]); cc.lerpColors(c0, c1, inv(-LIFT * .5, LIFT * .5, y - Y0)); TH.setColorAt(i, cc); TH.setColorAt(n + i, cc); } TH.instanceColor.needsUpdate = true;
      // よこ糸：織り端 → 杼。抜けたあとは筬に押されて織り端へ
      const ex = -dir * WD / 2, sw = v.set(0, HR - .1, .075).applyMatrix4(sley.matrixWorld).clone(), rz = v.set(0, HR, .03).applyMatrix4(sley.matrixWorld).z, zz = Math.max(Math.min(ZF - ROW * .4, Math.max(sw.z, rz)), sw.z * 0 - 9), yy = lerp(sw.y + .01, Y0, inv(.74, .97, u)); const on = u > .34 && u < 1, wf = wfs[wm(p) === WEFT ? 0 : 1], w0 = wfs[wf === wfs[0] ? 1 : 0]; w0.put(0, 0, -9, 0); w0.put(1, 0, -9, 0); shut.userData.pn.material = wm(u > .85 ? p + 1 : p); 
      if (on){ const xe = clamp(x, -WD / 2, WD / 2); wf.rod(0, [ex, Y0, ZF - ROW * .5], [ex + dir * .02, yy, zz]); if (Math.abs(xe - ex) > .02) wf.rod(1, [ex, yy, zz], [f < 1 ? x : -ex, yy, zz]); else wf.put(1, 0, -9, 0); } else { wf.put(0, 0, -9, 0); wf.put(1, 0, -9, 0); }
      const adv = p + (u < .5 ? go(u, .06, .34) : 1) - 1; tex.offset.x = -mod(adv / 12, 1); // 打ち込んだばかりの段：明るい藍で光り、2段ほど進む間に布の色へなじむ
      fresh.forEach((m, i) => { const born = p - i + (u >= .97 ? 1 : 0), age = (p + u) - (born - .03), row = adv - (born - 1); m.visible = age >= 0 && age < 1.6; const blue = wm(born - 1) === WEFT; m.material.color.set(blue ? 0x5aa2ff : 0xffc040); m.material.emissive.set(blue ? 0x2f78e0 : 0xd98a10); m.position.set(0, Y0 + .004, ZF - ROW * .4 + ROW * (row + .5 - (u >= .97 ? 0 : 0))); m.material.opacity = Math.pow(1 - clamp(age / 1.6), 1.2); }); const ra = adv * ROW / .2; rollC.rotation.x = ra; wb.rotation.x = ra * .66;
    };
    if (nar){ S.cam.position.set(.6, 3.2, 4.1); S.cam.fov = 46; S.cam.updateProjectionMatrix(); }
  }, { cam:[1.0, 3.35, 4.35], target:[.02, 1.0, -.02], fov:20, floor:.22, shadow:4, sunAt:[2.5, 7, 4], bg:'linear-gradient(#d5c6ad, #ede3d1 58%, #cfbfa5)', still:1.1, label:'たて糸が上下に開き、赤い杼が走り、筬が打って、藍と黄の布が織れていく' }),
  recipe:[['時間','1段 2秒'], ['順番','口が開く（〜0.54秒）→ 杼が走る 0.72秒 → 筬が 0.48秒で打つ → 打った瞬間のあたりで糸の上下が入れ替わる'], ['動く量','たて糸の上下 ±35・筬の傾き −23度 〜 26度・布は1段で 7 進む（織り幅を 210 としたとき）'], ['模様','綜絖4枚を 1-2-3-4-3-2 の順に通し、上げる2枚の組を6段でくり返す。よこ糸は6段ごとに藍と黄に替わる']],
  reduce:'杼が口の中を通っている途中の1枚で止めます。',
  prompt:'three.js で、手織り機の「口が開く → 杼（ひ）が走る → 筬（おさ）が打つ」が見える3D見本を作ってください。機械の全部ではなく、織り口のまわりを大きく写します。カメラは織る人の席から、約30度見下ろす位置。左右の杼の箱まで、必ず画面に入れます。\n・機械は木、杼は大きめの朱色（#c8402a）。背景は土壁のような黄土色。たて糸は太めに30本（細い画面では18本）。上がった糸は明るい生成り、下がった糸はこげ茶にして、口の開きを読みやすくする。\n・たて糸は、手前の織り端から、4枚の綜絖（そうこう：糸を上下させる枠）の輪を通って、奥の棒まで張る。綜絖の位置で折れ曲がる2本の線として毎フレーム引き直す。\n・1段 2秒の順番：①綜絖が2枚ずつ上下に分かれて口が開く。②開き切ってから、杼が 0.72秒で反対側の箱まで走る（後ろに、よこ糸を引く）。③杼が箱に入ってから、くしの形の筬が手前へ傾いて糸を織り端に打ち込む。④打つころに、次の組の糸へ上下が入れ替わる。布が1段分だけ手前へ進む。\n・よこ糸は6段ごとに藍（#27549a）と黄（#d08a1a）を替える。打ったばかりの1段は太く光らせ、3秒ほどで布の色へなじませる（1段増えたことが分かるように）。\n・糸を通す順番は 1-2-3-4-3-2 のくり返し、上げる組は {1,2}{2,3}{3,4}{4,1}{3,4}{2,3}。布の模様は、この表から「上に出るのが、たて糸か、よこ糸か」を1マスずつ描いて作る。\n・布は手前の丸い棒で折れて、下の巻き取り棒へ向かう。12段でぴったりくり返す。',
  code:'// 模様は、機械の動きの表からそのまま決まる\nconst threading = [0,1,2,3,2,1];                       // たて糸 → 何枚目の綜絖か\nconst lift = [[0,1],[1,2],[2,3],[3,0],[2,3],[1,2]];    // 何段目に、どの2枚を上げるか\nconst warpOnTop = (row, i) => lift[row % 6].includes(threading[i % 6]);\n\n// たて糸は、織り端 → 綜絖の穴 → 奥の棒 の折れ線\nthread(i).from(x, y0, zFell).via(x, shaft[threading[i % 6]].y, zShaft).to(x, y0, zBack);' });

/* ---- 8. 輪転印刷 ---- */
I.push({ sec:2, name:'4色が重なる輪転印刷', en:'Web press & colour register',
  desc:'上は機械の断面、下は同じ紙を真上から見た図です。<b>版の胴の絵がゴムの胴へ、ゴムの胴から紙へ移り</b>、藍・紅・黄・墨の順に色が重なります。胴の1周と絵1枚の長さが同じなので、回るだけで4色が合います。新聞用の大きな機械は、1時間に約16万部を刷ります。つまみで版をずらすと、合っていることの気持ちよさが分かります。仕上げの工程・少しずつ完成する様子に。',
  tags:['2D', 'Canvas', '同期', '重ねる'], wide:true, h:470,
  init:(el) => { let api = null; const stop = MX.view2(el, (S) => {
    const { w } = S, nar = w < 520, h = S.h - 46 /* つまみの段の高さ */, INK = ['#0097c9', '#d9246c', '#f7cf17', '#22201f'], NAME = ['藍', '紅', '黄', '墨'], PAPER = '#fffdf6', LINE = '#2b3436';
    // 絵を4枚の版に分けて描く（各版は、その色だけ。重ねると、海・夕日・畑・気球になる）
    const pw = 520, ph = 452, sep = INK.map(() => { const c = document.createElement('canvas'); c.width = pw; c.height = ph; return [c, c.getContext('2d')]; }), P4 = (k, a, f) => { const g = sep[k][1]; g.globalAlpha = a; g.fillStyle = INK[k]; g.strokeStyle = INK[k]; f(g); g.globalAlpha = 1; };
    const M = 26, IX = M, IY = 104, IW = pw - 2 * M, IH = ph - IY - 52, clip = (f) => (g) => { g.save(); g.beginPath(); g.rect(IX, IY, IW, IH); g.clip(); f(g); g.restore(); }, hill = (h0, a, f, ph0) => (g) => { g.beginPath(); g.moveTo(IX, ph); for (let x = IX; x <= IX + IW; x += 4) g.lineTo(x, IY + IH * h0 - Math.sin(x * f + ph0) * a - Math.sin(x * f * 2.3 + ph0 * 2) * a * .4); g.lineTo(IX + IW, ph); g.fill(); }, sun = (g) => { g.beginPath(); g.arc(IX + IW * .74, IY + IH * .5, IW * .19, 0, TAU); g.fill(); }, ball = (x, y, R0, sx = 1) => (g) => { g.beginPath(); g.ellipse(x, y, R0 * sx, R0 * 1.06, 0, 0, TAU); g.fill(); };
    const bx = IX + IW * .32, by = IY + IH * .3, br = IW * .23;
    P4(1, .32, clip(g => g.fillRect(IX, IY, IW, IH))); P4(2, .55, clip(g => g.fillRect(IX, IY, IW, IH))); P4(0, .16, clip(g => g.fillRect(IX, IY, IW, IH * .3)));
    for (const [k, a] of [[1, .95], [2, .9]]) P4(k, a, clip(sun));
    P4(0, .5, clip(hill(.7, 26, .016, 1))); P4(1, .38, clip(hill(.7, 26, .016, 1))); P4(0, .85, clip(hill(.84, 16, .021, 3))); P4(2, .85, clip(hill(.84, 16, .021, 3)));
    { const g = sep[0][1]; g.globalCompositeOperation = 'destination-out'; ball(bx, by, br)(g); g.globalCompositeOperation = 'source-over'; } for (const k of [1, 2]){ const g = sep[k][1]; g.globalCompositeOperation = 'destination-out'; ball(bx, by, br)(g); g.globalCompositeOperation = 'source-over'; } P4(0, .9, ball(bx, by, br)); { const g = sep[0][1]; g.globalCompositeOperation = 'destination-out'; ball(bx, by, br, .72)(g); g.globalCompositeOperation = 'source-over'; } P4(1, .95, ball(bx, by, br, .72)); { const g = sep[1][1]; g.globalCompositeOperation = 'destination-out'; ball(bx, by, br, .4)(g); g.globalCompositeOperation = 'source-over'; } P4(2, 1, ball(bx, by, br, .4)); 
    P4(3, 1, g => { g.lineWidth = 2.4; g.strokeRect(IX, IY, IW, IH); g.beginPath(); g.ellipse(bx, by, br, br * 1.06, 0, 0, TAU); for (const s of [.4, .72]){ g.moveTo(bx + br * s, by); g.ellipse(bx, by, br * s, br * 1.06, 0, 0, TAU); } g.stroke(); g.beginPath(); g.moveTo(bx - br * .4, by + br * .98); g.lineTo(bx - 9, by + br * 1.45); g.moveTo(bx + br * .4, by + br * .98); g.lineTo(bx + 9, by + br * 1.45); g.stroke(); g.fillRect(bx - 12, by + br * 1.45, 24, 17); g.font = '900 64px "Noto Sans JP", sans-serif'; g.textBaseline = 'middle'; g.fillText('朝の空だより', IX - 2, 58); g.fillRect(IX, 94, IW, 2.5); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.fillRect(IX + i * (IW / 3 + 4), IY + IH + 13 + j * 11, IW / 3 - 10 - (j === 2 ? 34 : 0), 3.6); });
    // 胴の断面のふちに出す色：版を縦に見て、インキの多い列ほど濃くする
    const NB = 60, cov = sep.map(([c]) => { const s = document.createElement('canvas'); s.width = NB; s.height = 1; const x = s.getContext('2d', { willReadFrequently:true }); x.drawImage(c, 0, 0, NB, 1); const d = x.getImageData(0, 0, NB, 1).data, a = [...Array(NB)].map((_, i) => d[i * 4 + 3]), hi = Math.max(...a), lo = Math.min(...a); return a.map(v => .12 + .88 * Math.pow((v - lo) / (hi - lo || 1), .8)); });
    // 刷り重ねの5段階：白い紙 → 藍 → 藍紅 → 藍紅黄 → 4色
    const OFF = [[0, 0], [1, .45], [-.7, -.8], [.35, -.2]], stage = [0, 1, 2, 3, 4].map(() => { const c = document.createElement('canvas'); c.width = pw; c.height = ph; return [c, c.getContext('2d')]; }); let miss = 0;
    api = (e) => { miss = e; stage.forEach(([, g], k) => { g.globalCompositeOperation = 'source-over'; g.fillStyle = PAPER; g.fillRect(0, 0, pw, ph); g.globalCompositeOperation = 'multiply'; for (let i = 0; i < k; i++) for (const m of [-pw, 0, pw]) g.drawImage(sep[i][0], OFF[i][0] * e + m, OFF[i][1] * e); }); }; api(0);
    // 胴の半径 ＝ 絵の長さ ÷ 2π。細い画面では、流れを2段に折り返す
    const r = nar ? Math.min(w / 17, (h / 2 - 39) / 12.4) : Math.min(w / 31, (h - 53) / 12.4), L = r * TAU, Wp = L * ph / pw, V = L / 1.7, sp = nar ? w * .42 : w / 4.7, rows = nar ? [[0, 1], [2, 3]] : [[0, 1, 2, 3]], RH = h / rows.length, cx = (i) => w * (nar ? .2 : .11) + i * sp;
    const top = nar ? 8 : 12, yPl = top + r * .95 + r, yBl = yPl + 2 * r, yPp = yBl + r + 3, yIm = yPp + r + 5, yPlan = yIm + r + (nar ? 9 : 22);
    const frac = (x) => mod(x, 1), bin = (k, u) => cov[k][Math.floor(frac(u) * NB) % NB];
    S.frame = (dt, tt) => { const g = S.g, d = V * (tt + 40);
      g.fillStyle = '#efe3cb'; g.fillRect(0, 0, w, h);
      rows.forEach((U, q) => { g.save(); g.translate(0, q * RH); const off = q * (sp * 2);        // 2段目は、1段目の右端の続き
        const X = U.map((_, i) => cx(i)), ud = (x, k) => (x + off - d - OFF[k][0] * miss / pw * L) / L;
        // 真上から見た紙：境目は、紙が胴にふれる線
        g.save(); g.beginPath(); g.rect(0, yPlan, w, Wp); g.clip(); const edge = [0, ...X, w]; for (let i = 0; i < edge.length - 1; i++){ const a = edge[i], b = edge[i + 1]; g.save(); g.beginPath(); g.rect(a, yPlan, b - a, Wp); g.clip(); for (let x = a - mod(a + off - d, L); x < b; x += L) g.drawImage(stage[U[0] + i][0], x, yPlan, L + .5, Wp); g.restore(); } g.restore();
        g.fillStyle = LINE; g.fillRect(0, yPlan - 1.5, w, 1.5); g.fillRect(0, yPlan + Wp, w, 1.5);
        // 断面の紙：上にのったインキの層
        g.fillStyle = LINE; g.fillRect(0, yPp - 4, w, 8); g.fillStyle = PAPER; g.fillRect(0, yPp - 2.5, w, 5);
        X.forEach((x, i) => { const k = U[i];
          // 境目の線と、紙に移る向き
          g.strokeStyle = INK[k]; g.lineWidth = nar ? 2.5 : 3.5; g.beginPath(); g.moveTo(x, yPp + 2); g.lineTo(x, yPlan + Wp + (nar ? 3 : 7)); g.globalAlpha = .9; g.stroke(); g.globalAlpha = 1;
          const cyl = (y, fill, dir, rot) => { g.fillStyle = LINE; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = fill; g.beginPath(); g.arc(x, y, r - (nar ? 5 : 8), 0, TAU); g.fill(); g.strokeStyle = LINE; g.lineWidth = 1.6; g.beginPath(); for (let j = 0; j < 3; j++){ const a = rot * dir + j * TAU / 3; g.moveTo(x + Math.cos(a) * r * .2, y + Math.sin(a) * r * .2); g.lineTo(x + Math.cos(a) * (r - (nar ? 6 : 10)), y + Math.sin(a) * (r - (nar ? 6 : 10))); } g.stroke(); g.fillStyle = LINE; g.beginPath(); g.arc(x, y, r * .16, 0, TAU); g.fill(); };
          const rim = (y, f, a0, a1, al) => { const n = Math.ceil((a1 - a0) / TAU * NB), st = (a1 - a0) / n; for (let j = 0; j < n; j++){ const a = a0 + (j + .5) * st, v = f(a); g.globalAlpha = 1; g.strokeStyle = PAPER; g.lineWidth = nar ? 4 : 6.4; g.beginPath(); g.arc(x, y, r - g.lineWidth / 2 - .8, a - st * .53, a + st * .53); g.stroke(); g.globalAlpha = v * al; g.strokeStyle = INK[k]; g.stroke(); } g.globalAlpha = 1; };
          const rot = d / r, u0 = ud(x, k);
          cyl(yIm, '#b9c2bf', -1, rot); cyl(yBl, '#e7c9a6', -1, rot); cyl(yPl, '#c3d0d2', 1, rot);
          // 版の胴：いつもインキが付いている。ゴムの胴：上（版）で受け取り、左を回って、下（紙）で渡す。渡した後はうすい跡だけ
          rim(yPl, (a) => bin(k, u0 - .5 - mod(PI / 2 - a, TAU) / TAU), -PI / 2, PI * 1.5, 1);
          rim(yBl, (a) => bin(k, u0 - mod(a - PI / 2, TAU) / TAU), PI / 2, PI * 1.5, 1); rim(yBl, (a) => bin(k, u0 - mod(a - PI / 2, TAU) / TAU), -PI / 2, PI / 2, .16);
          // インキのローラー
          for (const [dx, dy, R0] of [[-.42, -1.22, .28], [.42, -1.22, .28], [0, -1.62, .2]]){ g.fillStyle = LINE; g.beginPath(); g.arc(x + dx * r, yPl + dy * r, R0 * r + 1.4, 0, TAU); g.fill(); g.fillStyle = INK[k]; g.beginPath(); g.arc(x + dx * r, yPl + dy * r, R0 * r, 0, TAU); g.fill(); }
          // 紙の上の層：ここから右は、この色が足される
          const xe = i < X.length - 1 ? X[i + 1] : w; for (let c = 0; c <= k; c++) for (let z = x; z < xe; z += 3){ g.globalAlpha = bin(c, ud(z, c)); g.fillStyle = INK[c]; g.fillRect(z, yPp - 4.5 - (k - c >= 0 ? c * 2 : 0), 3.2, 2); } if (i === 0) for (let c = 0; c < k; c++) for (let z = 0; z < x; z += 3){ g.globalAlpha = bin(c, ud(z, c)); g.fillStyle = INK[c]; g.fillRect(z, yPp - 4.5 - c * 2, 3.2, 2); } g.globalAlpha = 1;
          // 色の札
          const lx = x + r * 1.28, ly = yPl - r * .25; g.fillStyle = INK[k]; g.beginPath(); g.arc(lx + 11, ly, 12, 0, TAU); g.fill(); g.fillStyle = k === 2 ? '#22201f' : '#fff'; g.font = '800 13px "Noto Sans JP", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(NAME[k], lx + 11, ly + .5);
          if (i === 0 && q === 0){ g.fillStyle = LINE; g.font = `700 ${nar ? 12 : 13}px "Noto Sans JP", sans-serif`; g.textAlign = 'right'; for (const [t, y] of [['版', yPl], ['ゴム', yBl], [nar ? '下の胴' : '下の胴', yIm]]) g.fillText(t, x - r - 7, y); } });
        if (nar && q === 0){ g.fillStyle = LINE; g.beginPath(); g.moveTo(w - 16, yPlan + Wp + 4); g.lineTo(w - 4, yPlan + Wp + 4); g.lineTo(w - 10, yPlan + Wp + 11); g.fill(); }
        g.restore(); }); };
  }, { bg:'#efe3cb', still:1.2, label:'4組の胴の断面と、その下の紙。版の絵がゴムの胴を通って紙へ移り、藍・紅・黄・墨の順に色が重なる' }); MX.panel(el, [['e', '見当のずれ', 0, 36, 3, 0, v => v ? v + ' 画素' : 'ぴったり']], (s) => { if (api) api(s.e); }); return stop; },
  recipe:[['速さ','絵1枚を 1.7秒で刷る。胴も 1.7秒で1周'], ['胴の大きさ','半径 ＝ 絵の長さ ÷ 6.28。版・ゴム・下の胴とも同じ'], ['移る道','版（下）→ ゴム（上で受け、左を半周）→ 紙（下で渡す）。渡した後のゴムは濃さ16%'], ['順番','藍 → 紅 → 黄 → 墨。印刷部の間は絵1枚より広く、色が増えた絵がまるごと見える']],
  reduce:'4色が左から右へ重なっていく1枚で止めます。ずれのつまみは使えます。',
  prompt:'Canvas 2D で、4色の輪転印刷のしくみを見せる見本を作ってください。画面の上半分は機械を横から見た断面、下半分は同じ紙を真上から見た図にし、左右の位置をそろえます。\n・背景は生成り色（#efe3cb）、線は墨色、胴は灰と薄い茶の平らな円。インキは 藍#0097c9・紅#d9246c・黄#f7cf17・墨#22201f。\n・印刷部は4つ。上から、小さなインキのローラー3個 → 版の胴 → ゴムの胴 → 紙 → 下の胴。となり合う胴は逆に回る。3本の腕を描いて、回転が見えるようにする。\n・胴の半径は「絵1枚の長さ ÷ 2π」。版の胴のふちには、その色の版の濃淡をぐるりと巻く。ゴムの胴は、上で版から受け取り、左側を半周する間だけ濃く、紙に渡した後はうすい跡（16%）にする。ふれ合う点で絵の位置が必ず合うように、角度は紙の進んだ距離から求める。\n・絵（気球・夕日・山・題字）は4色の版に分けて描き、「白」「藍」「藍＋紅」「藍＋紅＋黄」「4色」の5枚を乗算で作る。下の紙は、胴にふれる線を境に、1段ずつ次の絵へ替わる。境目に、その色の縦線を引く。\n・細い画面では、上の段に藍と紅、下の段に黄と墨の2段に折り返す。\n・つまみで、紅・黄・墨の版を 0〜36画素（絵の幅の約7%）ずらせるようにする。胴のふち・断面の層・紙の絵が一緒にずれる。',
  code:'// 1回転 ＝ 絵1枚\nconst radius = imageLength / (2 * Math.PI);\n// 紙が胴にふれる点の、絵の中での位置\nconst u0 = (nipX - distance) / imageLength;\n// ゴムの胴：下（紙）から左まわりに a だけ戻った所\nconst blanket = (a) => plate[(u0 - a / (2 * Math.PI)) % 1];\n// 版の胴：ゴムの胴の半周分だけ、さらに手前\nconst onPlate = (a) => plate[(u0 - .5 - a / (2 * Math.PI)) % 1];\n\n// 刷り重ね：紙の色に、版を1枚ずつ乗算する\nctx.globalCompositeOperation = "multiply";\nplates.slice(0, stage).forEach((p, i) => ctx.drawImage(p, shift[i].x * e, shift[i].y * e));' });

/* ---- 9. 四足ロボットの踏みとどまり ---- */
I.push({ sec:2, name:'四足ロボットが踏みとどまる', en:'Quadruped push recovery',
  desc:'横から玉がぶつかると（左右交互に来ます）、体が先に傾き、<b>このままでは止まれない場所（赤い輪）へ足を出し直して</b>、2〜4歩で踏みとどまります。落ち着いてから、元の場所へ小さな歩幅で戻ります。失敗からの立て直し・エラーのあとの復帰・キャラクターの「おっとっと」に。',
  tags:['3D', 'WebGL', '物理', '逆運動学', '押せる'], wide:true, h:380, hint:MX.still() ? null : '押すと、横へ軽く突く',
  init:(el) => MX.view3(el, (S) => {
    const { T } = S, HB = .55, G = 9.8, l0 = .075, l1 = .32, l2 = .33, HX = .34, HZ = .13, SHELL = S.mat(0x2c4a58, .42, .08), CR = S.mat(0xf1eadb, .5), DK = S.mat(0x1c2327, .6, .2), ST = S.mat(0xaeb6b9, .3, .9), RB = S.mat(0x14181a, .95), CO = S.mat(0xe4573d, .62), GL = S.mat(0x0c1418, .12, .3);
    // 床：元の位置の丸と、間隔の線
    { const ln = S.mat(0x9fabaa, .95); for (let i = -7; i <= 7; i++){ const a = S.add(new T.PlaneGeometry(.018, 14), ln); a.rotation.set(-PI / 2, 0, PI / 2); a.position.set(0, .002, i * .5); a.castShadow = false; } const c = S.add(new T.RingGeometry(.62, .655, 72), S.mat(0x2c4a58, .9)); c.rotation.x = -PI / 2; c.position.y = .004; c.castShadow = false; }
    const goal = S.add(new T.RingGeometry(.1, .138, 48), new T.MeshBasicMaterial({ color:0xd8402a, transparent:true })), mk = { x:0, z:0, o:0 }; { const f = S.add(new T.CircleGeometry(.1, 40), new T.MeshBasicMaterial({ color:0xd8402a, transparent:true, opacity:.22 }), goal); f.castShadow = f.receiveShadow = false; goal.userData.f = f; } goal.rotation.x = -PI / 2; goal.position.y = .008; goal.castShadow = goal.receiveShadow = false;
    // 体
    const body = S.group(), slab = (pts, d, m, p, bev) => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new T.ExtrudeGeometry(s, { depth:d, bevelEnabled:true, bevelSize:bev, bevelThickness:bev, bevelSegments:4 }); g.translate(0, 0, -d / 2); return S.add(g, m, p); };
    slab([[-.44, -.04], [-.38, -.085], [.36, -.085], [.46, -.03], [.46, .035], [.38, .075], [-.36, .085], [-.44, .05]], .2, SHELL, body, .025); S.box3(.5, .035, .15, CR, .015, body).position.set(-.05, .108, 0); for (let i = 0; i < 5; i++) S.box3(.012, .012, .1, DK, .003, body).position.set(-.2 + i * .035, .127, 0); S.box3(.07, .1, .17, GL, .02, body).position.set(.475, .004, 0); for (const z of [-.045, .045]){ const c = S.cyl(.02, .02, ST, 24, body); c.rotation.z = PI / 2; c.position.set(.512, .012, z); const d = S.cyl(.013, .022, GL, 24, body); d.rotation.z = PI / 2; d.position.set(.514, .012, z); } for (const x of [-.3, .3]) for (const z of [-1, 1]){ const b = S.box3(.13, .11, .03, CR, .012, body); b.position.set(x, 0, z * .13); }
    // 脚：付け根の横ひねり → もも → すね
    const bone = (l, r0, r1) => { const p = [], n = 10; for (let i = 0; i <= n; i++){ const a = PI / 2 + PI * i / n; p.push([Math.cos(a) * r0, Math.sin(a) * r0]); } for (let i = 0; i <= n; i++){ const a = -PI / 2 + PI * i / n; p.push([l + Math.cos(a) * r1, Math.sin(a) * r1]); } return p; };
    const zc = (r, l, m, p, x = 0, y = 0, z = 0) => { const c = S.cyl(r, l, m, 32, p); c.rotation.x = PI / 2; c.position.set(x, y, z); return c; };
    const legs = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz]) => { const a = S.group(body); a.position.set(sx * HX, 0, sz * HZ); const c = S.cyl(.058, .13, DK, 28, a); c.rotation.z = PI / 2; const hs = S.box3(.1, .1, l0 + .07, DK, .025, a); hs.position.z = sz * l0 * .5; { const g = S.cyl(.078, .05, SHELL, 32, body); g.rotation.z = PI / 2; g.position.set(sx * (HX - .075), 0, sz * HZ); } const t = S.group(a); t.position.z = sz * l0; zc(.068, .075, SHELL, t); zc(.04, .09, ST, t); slab(bone(l1, .048, .034), .03, CR, t, .012); const k = S.group(t); k.position.x = l1; zc(.036, .07, DK, k); slab(bone(l2 - .02, .024, .014), .016, DK, k, .008); const f = S.add(new T.SphereGeometry(.031, 20, 14), RB, k); f.position.x = l2 - .012; return { a, t, k, sx, sz, f:new T.Vector3(sx * HX, 0, sz * (HZ + l0)), from:new T.Vector3(), to:new T.Vector3(), lift:0 }; });
    // つり下げた玉
    const PL = 2.5, BR = .215, PY = .62 + PL, PZ = .155 + BR, rope = S.cyl(.013, PL + 3, DK, 10), ball = S.group(); S.add(new T.SphereGeometry(BR, 40, 28), CO, ball); for (const a of [0, PI / 2]){ const s = S.add(new T.TorusGeometry(BR + .001, .006, 6, 60), S.mat(0xb23a24, .7), ball); s.rotation.y = a; } S.cyl(.05, .06, DK, 20, ball).position.y = BR + .01;
    // 倒立振り子で解く。c:重心 v:速度 p:足で踏ん張る点
    rope.castShadow = false; ball.traverse(o => { o.castShadow = false; }); const w = Math.sqrt(G / HB), c = { x:0, z:0 }, v = { x:0, z:0 }, roll = { x:0, v:0 }, pitch = { x:0, v:0 }, hgt = { x:HB, v:0 }, yaw = { x:0, v:0 }, pend = { a:1.02, v:0 }, st = { mode:0, u:0, pair:0, wait:0, n:0, hit:false, xi:[0, 0], ret:false, seen:0 }, TH0 = 1.02, DUR = 5.8, PAIR = [[0, 3], [1, 2]];
    // 足を横へ出す範囲：付け根から外へ .19・内へ .13 まで。となりの足とは .2 以上あけて、交差させない
    const footZ = (l, z, cz) => { const hz = cz + l.sz * (HZ + l0), m = legs.find(o => o.sx === l.sx && o.sz !== l.sz); let q = hz + l.sz * clamp((z - hz) * l.sz, -.13, .19); if ((q - m.f.z) * l.sz < .2) q = m.f.z + l.sz * .2; return q; };
    const cen = () => { let x = 0, z = 0; legs.forEach(l => { x += l.f.x; z += l.f.z; }); return [x / 4, z / 4]; };
    const push = (vx, vz, k = 1) => { v.x += vx; v.z += vz; roll.v += vz * 2.1 * k; pitch.v += -vx * 1.4 * k; yaw.v += vz * .5; hgt.v -= .25 * k; if (st.mode === 0 || st.ret) st.wait = .05; st.ret = false; };
    const start = (ret) => { st.mode = 1; st.u = 0; st.ret = ret; st.n = 0; const xz = v.z < 0 ? 0 : 1; st.pair = xz; legs.forEach(l => l.from.copy(l.f)); if (ret){ st.c0 = [c.x, c.z]; st.N = Math.max(4, 2 * Math.ceil(Math.hypot(c.x, c.z) / .11)); st.k = 0; } };
    let sd = 1;      // 玉が来る側。1回ごとに左右を入れ替える
    const back = (k) => 1 - go(k, .5, st.N - 1.5, .4, .5);
    S.sim = (dt, t) => {
      const u = t % DUR; sd = Math.floor(t / DUR) % 2 ? -1 : 1;
      // 玉：持ち上げて待つ → 放す → 当たる → はね返って、そのまま画面の外へ引き上げる（主役の足もとを隠さない）
      if (u < .35){ pend.a = TH0; pend.v = 0; st.hit = false; } else if (!st.hit){ pend.v += -G / PL * Math.sin(pend.a) * dt; pend.a += pend.v * dt; if (pend.v < 0 && pend.a <= sd * c.z / PL){ st.hit = true; push(.12, sd * pend.v * PL * .25); pend.v *= -.4; } } else { pend.v += (22 * (TH0 - pend.a) - 9.4 * pend.v) * dt; pend.a += pend.v * dt; }
      if (S.ptr.hit > st.seen){ st.seen = S.ptr.hit; push(0, S.ptr.x > 0 ? .85 : -.85, .8); }
      { const m = Math.hypot(v.x, v.z); if (m > 1.7){ v.x *= 1.7 / m; v.z *= 1.7 / m; } }      // 続けて押されても、踏み直せる速さまで
      const xi = [c.x + v.x / w, c.z + v.z / w], fc = cen(); st.xi = xi; let P;
      if (st.mode === 0){
        const q = [xi[0] + .6 * (xi[0] - fc[0]), xi[1] + .6 * (xi[1] - fc[1])]; P = [clamp(q[0], fc[0] - HX, fc[0] + HX), clamp(q[1], fc[1] - .17, fc[1] + .17)];
        if (st.wait > 0) st.wait -= dt; else if (Math.abs(xi[1] - fc[1]) > .13 || Math.abs(xi[0] - fc[0]) > .28) start(false); else if (Math.hypot(...fc) > .03 && Math.hypot(v.x, v.z) < .05){ st.rest = (st.rest || 0) + dt; if (st.rest > .55){ st.rest = 0; start(true); } }
      } else {
        const Ts = st.ret ? .27 : .19, sw = PAIR[st.pair], sg = PAIR[1 - st.pair].map(i => legs[i].f), ax = sg[0].x, az = sg[0].z, bx = sg[1].x - ax, bz = sg[1].z - az, ref = [(sg[0].x + sg[1].x) / 2, (sg[0].z + sg[1].z) / 2], q = [xi[0] + .5 * (xi[0] - ref[0]), xi[1] + .5 * (xi[1] - ref[1])], k = clamp(((q[0] - ax) * bx + (q[1] - az) * bz) / (bx * bx + bz * bz)); P = [ax + bx * k, az + bz * k];
        st.u += dt / Ts; const rem = Math.max(0, 1 - st.u) * Ts, e = Math.exp(w * rem); let tx, tz;
        if (st.ret){ const b = back(st.n + 1.5); tx = st.c0[0] * b; tz = st.c0[1] * b; } else { tx = P[0] + (xi[0] - P[0]) * e; tz = P[1] + (xi[1] - P[1]) * e; tx += (tx - ref[0]) * .12; tz += (tz - ref[1]) * .12; }      // 足を下ろす時刻の「止まれる点」を先読みする
        const s = clamp(st.u), h = go(s, 0, .92, .5, .4); sw.forEach(i => { const l = legs[i]; if (st.u < .75) l.to.set(clamp(tx + l.sx * HX, c.x + l.sx * HX - .3, c.x + l.sx * HX + .3), 0, footZ(l, tz + l.sz * (HZ + l0), c.z + v.z * rem * .6)); l.f.lerpVectors(l.from, l.to, h); l.f.y = Math.pow(Math.sin(PI * Math.min(1, s / .96)), .8) * (st.ret ? .055 : .1); if (s >= 1) l.f.y = 0; });
        if (st.u >= 1){ hgt.v -= st.ret ? .05 : .16; st.n++; st.u = 0; st.pair = 1 - st.pair; legs.forEach(l => l.from.copy(l.f)); const f2 = cen(), dev = Math.max(...legs.map(l => Math.hypot(l.f.x - f2[0] - l.sx * HX, l.f.z - f2[1] - l.sz * (HZ + l0)))), x2 = Math.hypot(xi[0] - f2[0], xi[1] - f2[1]);
          if (st.ret){ if (st.n >= st.N) st.mode = 0; } else if (st.n >= 2 && x2 < .07 && dev < .035) st.mode = 0; }
      }
      if (st.mode && st.ret){ const b = back(st.n + st.u), x = st.c0[0] * b, z = st.c0[1] * b; v.x = (x - c.x) / dt; v.z = (z - c.z) / dt; c.x = x; c.z = z; }
      else for (const [k, i] of [['x', 0], ['z', 1]]){ v[k] += (w * w * (c[k] - P[i]) - (st.mode ? .6 : 2.2) * v[k]) * dt; c[k] += v[k] * dt; }
      const f3 = cen(), osc = (s, to, hz, z) => { const o = TAU * hz; s.v += (o * o * (to - s.x) - 2 * z * o * s.v) * dt; s.x += s.v * dt; }; osc(roll, clamp((c.z - f3[1]) * .75, -.3, .3), 1.9, .42); osc(pitch, clamp(-(c.x - f3[0]) * .4, -.2, .2), 1.9, .45); osc(yaw, 0, 1.2, .5); osc(hgt, HB - .5 * Math.abs(c.z - f3[1]), 2.6, .5);
      if (!st.ret && Math.hypot(st.xi[0] - f3[0], st.xi[1] - f3[1]) > .1){ mk.x = st.xi[0]; mk.z = st.xi[1]; mk.o = Math.min(1, mk.o + dt * 9); } else mk.o = Math.max(0, mk.o - dt * 1.1);
    };
    const q = new T.Vector3();
    S.frame = (dt, t) => {
      body.position.set(c.x, hgt.x, c.z); body.rotation.set(roll.x, yaw.x, pitch.x, 'YXZ'); body.updateMatrixWorld(true);
      for (const l of legs){ q.copy(l.f); q.y += .031; body.worldToLocal(q); const dx = q.x - l.sx * HX, dy = q.y, dz = q.z - l.sz * HZ, D = Math.hypot(dy, dz), L = Math.sqrt(Math.max(.01, D * D - l0 * l0)), al = Math.atan2(dz, dy) - Math.atan2(l.sz * l0, -L); l.a.rotation.x = al; const k = ik2(0, 0, dx, -L, l1, l2 - .012, -1); l.t.rotation.z = k.a; l.k.rotation.z = k.b - k.a; }
      const bz = PZ + Math.sin(pend.a) * PL, by = PY - Math.cos(pend.a) * PL; ball.position.set(.04, by, sd * bz); ball.rotation.x = -sd * pend.a; rope.position.set(.04, PY + 1.5 * Math.cos(pend.a) - Math.cos(pend.a) * PL / 2, sd * (PZ - 1.5 * Math.sin(pend.a) + Math.sin(pend.a) * PL / 2)); rope.rotation.x = -sd * pend.a; 
      goal.position.set(mk.x, .008, mk.z); goal.material.opacity = Math.min(1, mk.o * 1.4); goal.userData.f.material.opacity = .24 * mk.o; goal.scale.setScalar(1 + .35 * (1 - Math.min(1, mk.o * 1.4)));
    };
    if (S.w < 520){ S.target.set(0, .4, .02); S.cam.position.set(4.6, 2.2, .55); S.cam.lookAt(S.target); if (S.controls){ S.controls.target.copy(S.target); S.controls.update(); } S.cam.fov = 27.5; S.cam.updateProjectionMatrix(); }
  }, { cam:[4.5, 1.75, 1.55], target:[0, .38, .02], fov:15.2, fit:1.75, floor:.3, shadow:3, sunAt:[2.5, 6, 3.5], bg:'linear-gradient(#bfccd1, #e4e8e2 56%, #d3d8d1)', still:1.5, label:'四足のロボットが横から玉に押され、足を踏み替えて踏みとどまり、元の丸へ戻る' }),
  recipe:[['1回の流れ','5.8秒で、左右交互。玉が当たる → 0.05秒で気づく → 1歩 0.19秒で踏み替え → 0.55秒止まる → 1歩 0.27秒で戻る'], ['足を出す先','重心の位置 ＋ 速度 × √(重心の高さ .55 ÷ 重力 9.8)。足が着く時刻の分だけ先読み'], ['踏み替え','対角の2本ずつ。上げる高さ 10cm（戻るときは 5.5cm）。横へ出すのは付け根から外へ 19cm・内へ 13cm まで、左右の足は 20cm 以上あける'], ['体','傾きは 毎秒 1.9回・減衰比 .42 のばね。足が着くたびに少し沈む']],
  reduce:'押されて体が傾き、足を踏み出している1枚で止めます。',
  prompt:'three.js で、四足ロボットが横から押されても踏みとどまる3D見本を作ってください。\n・背景はうすい青灰、体は深い青緑（#2c4a58）と生成り色、脚は黒に近い灰、ぶつかる玉だけ朱色（#e4573d）。床に元の位置を示す丸と、平行な線を引く。カメラは低めで、横の動きがよく見える正面寄り。\n・ひもでつった玉（半径 0.215）が横から振れて体に当たる。5.8秒ごとに、左右を入れ替えて当てる。当たった瞬間に、体の横の速度と傾きの速さを足す。玉は当たったらはね返り、約0.6秒で画面の外へ引き上げる（足の踏み替えを隠さない）。\n・重心は倒立振り子として計算する：加速度 ＝ (重力÷高さ)×(重心 − 踏ん張る点)。「止まれる点」＝ 重心 ＋ 速度×√(高さ÷重力) が足の外へ出たら、踏み替えを始める。\n・踏み替えは対角の2本ずつ、1歩 0.19秒、上げる高さ 10cm。足を出す先は、足が着く時刻の「止まれる点」を先読みして決める。ただし横へは、付け根の真下から外へ 0.19・内へ 0.13 までにし、左右の足は 0.2 以上あける（開きすぎ・交差を防ぐ。足りない分は、もう1歩で追いつく）。股のモーターは、胴に付いた丸い台とつなげて、脚を開いても離れて見えないようにする。接地している足は床の上で絶対に滑らせない。\n・脚は逆運動学（付け根の横ひねり → もも → すね）で、体が傾いても足先が床に付いたままにする。体は先に傾き、ばねで戻る。足が着くたびに少し沈む。\n・「止まれる点」が足の外に出ている間、朱色の輪（半径 0.14）で床に出し、足が追いついたら1秒ほどかけて消す。落ち着いたら 0.55秒止まり、小さな歩幅で元の丸へ戻る。クリックしたら、その反対側へ軽く押す。',
  code:'// 倒立振り子：p は、接地している足の範囲で踏ん張る点\nconst w = Math.sqrt(9.8 / height);\nv += w * w * (c - p) * dt;  c += v * dt;\n\n// 止まれる点。足の外へ出たら、そこへ足を出す\nconst capture = c + v / w;\nif (Math.abs(capture - feetCenter) > .13) startStep();\n// 着地する時刻まで先読み\nconst foot = p + (capture - p) * Math.exp(w * timeLeft);' });

const head = [
  ['待つ・合わせる・受け渡す', '1台だけが速くても、工場は速くなりません。<b>相手の時刻に合わせて、待つか、少し速さを変える</b>。その「間」が見える見本です。'],
  ['速くて、ぴたりと止まる', '急に動いて急に止まると、先端が揺れ残ります。<b>加速そのものをなだらかに変える「S字」</b>にすると、速いのに静かに止まります。'],
  ['重ねて作る・踏みとどまる', '同じ動作を少しずつずらして重ねると、布や絵になります。最後は、くずれた動きを元に戻すロボットです。'],
];
TABS.push({ id:'factory', label:'工場とロボット', icon:'🦾', intro:'<b>正確さ・くり返し・同期</b>の動きを集めました。どの見本も、逆運動学やベルトの速さから計算しています。「待つ → 合わせる → 渡す」の順番と、S字の加減速を見てください。',
  sections:head.map(([title, desc], k) => ({ title, note:desc, layout:'cards lg', items:I.filter(x => x.sec === k).map(({ sec, ...x }) => x) })).filter(s => s.items.length) });

// 調べた事実の出典と確認日
const D0 = '2026年12月23日';
VD.annotate(TABS, {
  '2台のロボットの受け渡し':{ source:[['手首の3軸が1点で交わるロボットの解き方（NIST 技術報告 4928）', 'https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nistir4928.pdf']], checked:D0, verify:'手首の解き方は資料の要約で確認。時間と大きさは見本のための値' },
  'コンベヤの合流と間隔の調整':{ source:[['複数の列から間隔をそろえて送り込む方法（米国特許 5,038,911）', 'https://patents.google.com/patent/US5038911A/en']], checked:D0, verify:'しくみの考え方だけを確認。速さと間隔は見本のための値' },
  'びんの充填とふた締めの回転台':{ source:[['Beer Brewing：びんの充填（弁の数と1分の本数）', 'https://beer-brewing.com/beer_brewing/beer_brewing_bottling/bottle_filling.htm'], ['びんの充填機のくぼみの間隔 p＝πD/n（米国特許 12,269,726）', 'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12269726']], checked:D0, verify:'弁の数と速さはページで、間隔の式は検索結果の要約で確認' },
  'デルタロボットの高速仕分け':{ source:[['Wikipedia「Delta robot」', 'https://en.wikipedia.org/wiki/Delta_robot'], ['オハイオ大学：デルタロボットの運動学', 'https://people.ohio.edu/williams/html/PDF/DeltaKin.pdf']], checked:D0, verify:'速さと平行四辺形の役目は Wikipedia のページで確認（大学の資料は検索結果の要約まで）。角度の式は、手先までの棒の長さが変わらないことで確かめた' },
  '立体自動倉庫のクレーン':{ source:[['スタッカークレーンの速度制御方法（特開平8-324716）', 'https://patents.google.com/patent/JPH08324716A/ja'], ['S字の加減速と残る揺れの論文（Robotica）', 'https://www.cambridge.org/core/product/0963736A0B2738179735FFDE4E7D1EFB/core-reader']], checked:D0, verify:'検索結果の要約で確認。揺れの周期と減衰は見本のための値' },
  'レーザーで切り抜く':{ source:[['ファイバーレーザー切断の手順の解説（Bodor）', 'https://www.bodor.com/en/blogs/fiber-laser-cutting-machine-operation-guide-yq.html']], checked:D0, verify:'内側の穴を先に切ること・切り込みの役目を確認。速さは見本のための値' },
  '杼が走って布が織れる織機':{ source:[['米国国立公園局「How Does Weaving Work?」', 'https://www.nps.gov/articles/000/how-does-weaving-work.htm'], ['トヨタ産業技術記念館の展示資料（織機の動き）', 'https://www.tcmit.org/360virtual/archive-12/app/document/7.pdf']], checked:D0, verify:'開く → 通す → 打つ の順は国立公園局のページで確認（記念館の資料は検索結果の要約まで）。時間は見やすいように遅くした値' },
  '4色が重なる輪転印刷':{ source:[['三菱重工機械システム：新聞輪転機の解説', 'https://www.mhi.com/jp/group/mhims/research/site/innovators/column_0002.html'], ['imaging.org「How a Printing Press Works」', 'https://www.imaging.org/IST/IST/Resources/Tutorials/Printing_Press.aspx']], checked:D0, verify:'1時間の部数はページで、胴の並びは検索結果の要約で確認' },
  '四足ロボットが踏みとどまる':{ source:[['四足ロボットの踏みとどまり（arXiv 2201.11928）', 'https://arxiv.org/abs/2201.11928']], checked:D0, verify:'止まれる点の式を確認。重さや押す強さは見本のための値' },
});
})();
