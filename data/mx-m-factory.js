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
      fing.forEach(f => f.position.z = f.userData.s * (.082 + open * .055)); lamp.material.emissive.set(moving ? 0x1f9d55 : 0xe08a00); lamp.material.color.set(moving ? 0x2fbf6b : 0xffa928);
    }, hose(){ root.updateMatrixWorld(true); const w = (g, a, b, c) => g.localToWorld(new T.Vector3(a, b, c)); hose.geometry.dispose(); hose.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([w(g1, -.32, .3, .1), w(g1, -.42, .55, .13), w(g2, .35, .3, .16), w(g2, .8, .3, .16), w(g3, -.36, .16, .08), w(g3, -.4, .02, .02)]), 36, .026, 8); } };
}
I.push({ sec:0, name:'2台のロボットの受け渡し', en:'Robot-to-robot handoff',
  desc:'片方が差し出して<b>待ち</b>、もう片方が直前で減速して近づき、<b>2台が同じ速さで並んで動く間に</b>持ち手が入れ替わります。閉じてから開くので、部品は一瞬も宙に浮きません。担当の引き継ぎ・決済の受け渡し・データの同期など、「確かに渡った」を見せたい場面に向きます。',
  tags:['3D', 'WebGL', '逆運動学', '同期'], wide:true, h:380,
  init:(el) => MX.view3(el, (S) => {
    const { T } = S, X = 7.2, brass = S.mat(0xd9a441, .24, .95), belt = S.mat(0x3a4245, .85), fr = S.mat(0xd7dbd6, .5, .1), V = (x, y, z) => new T.Vector3(x, y, z);
    const A = arm6(S, -1.6, -.15, 0xd2452a), B = arm6(S, 1.6, -.15, 0xf0ebdf), QA = [new T.Quaternion().setFromAxisAngle(V(0, 0, 1), -PI / 2), new T.Quaternion()], half = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), PI), QB = [new T.Quaternion().setFromAxisAngle(V(0, 0, 1), PI / 2).multiply(half), half];
    const partG = lathe(S, [[0, -.31], [.125, -.31], [.135, -.3], [.135, -.262], [.125, -.25], [.088, -.24], [.082, -.2], [.082, -.13], [.1, -.1], [.118, -.05], [.122, 0], [.118, .05], [.1, .1], [.082, .13], [.082, .2], [.088, .24], [.125, .25], [.135, .262], [.135, .3], [.125, .31], [.05, .31], [.05, .2]], 48);
    // コンベヤ2本と受け台
    const BZ = 1.12, TOP = .6, cr = []; for (const s of [-1, 1]){ S.box3(3, .1, .52, belt, .05).position.set(s * 2.42, TOP - .05, BZ); for (const z of [-.29, .29]) S.box3(3.04, .14, .05, fr, .02).position.set(s * 2.42, TOP - .06, BZ + z); for (const x of [1.15, 2.4]) for (const z of [-.24, .24]) S.box3(.07, TOP - .1, .07, fr, .015).position.set(s * x, (TOP - .1) / 2, BZ + z); }
    { const z = S.mat(0xa9bab1, .9); for (const s of [-1, 1]){ const d = S.add(new T.CylinderGeometry(1.02, 1.02, .012, 64), z); d.position.set(s * 1.6, .006, -.15); const r = S.add(new T.TorusGeometry(1.02, .018, 6, 80), S.mat(0xe8b33a, .8)); r.rotation.x = PI / 2; r.position.set(s * 1.6, .008, -.15); r.scale.z = .3; } }
    const cradle = (x) => { const g = S.group(); for (const d of [-.17, .17]) for (const z of [-1, 1]){ const b = S.box3(.05, .12, .05, belt, .008, g); b.position.set(d, .05, z * .075); b.rotation.x = z * .6; } cr.push(g); return g; };
    const inP = [0, 1, 2].map(i => ({ c:cradle(), m:S.add(partG, brass) })), outP = [0, 1, 2].map(i => ({ c:cradle(), m:S.add(partG, brass) })); [...inP, ...outP].forEach(o => o.m.rotation.z = PI / 2); const part = S.add(partG, brass);
    // 動き＝短い移動の足し算。時間を少し重ねると、角が丸くつながる（止まらずに向きを変える）
    const pk = V(-1.45, TOP + .13, BZ), M0 = V(-.02, 1.52, .12), W = V(0, .3, -.28), g = .17, sum = (mv, t) => { const p = V(0, 0, 0); for (const [a, b, d] of mv) p.addScaledVector(d, go(t, a, b) + (b > X ? go(t + X, a, b) - 1 : 0)); return p; };
    const home = (from, mv, a, b) => { const p = V(0, 0, 0); mv.forEach(m => p.add(m[2])); mv.push([a, b, p.negate()]); return mv; };
    const a0 = pk.clone().add(V(-g, .4, 0)), a1 = M0.clone().add(V(0, -g, 0)), mA = home(a0, [[.35, .95, V(0, -.4, 0)], [1.2, 1.9, V(0, .4, 0)], [1.6, 2.9, a1.clone().sub(a0)], [1.35, 2.1, V(.1, .05, .22)], [2, 2.85, V(-.1, -.05, -.22)], [3.45, 5.0, W], [4.45, 5.15, V(-.45, 0, 0)]], 4.85, 6.35);
    const pl = V(1.45, TOP + .13, BZ), b0 = M0.clone().add(V(.62, g, 0)), b1 = M0.clone().add(V(0, g, 0)), bp = pl.clone().add(V(-g, .4, 0)), mB = home(b0, [[2.3, 3.4, V(-.62, 0, 0)], [3.45, 5.0, W], [4.75, 6.1, bp.clone().sub(b1).sub(W)], [4.75, 5.5, V(-.12, .1, .34)], [5.3, 6.15, V(.12, -.1, -.34)], [5.85, 6.5, V(0, -.4, 0)], [6.75, 7.35, V(0, .4, 0)]], 7.1, 8.3);
    const qa = new T.Quaternion(), qb = new T.Quaternion(), rot = new T.Quaternion(), P = {}; let pa = V(0, 9, 0), pb = V(0, 9, 0);
    const pose = (t) => { P.a = a0.clone().add(sum(mA, t)); P.b = b0.clone().add(sum(mB, t)); qa.slerpQuaternions(QA[0], QA[1], go(t, 1.6, 2.8) - go(t, 4.95, 6.2)); qb.slerpQuaternions(QB[0], QB[1], t < 1.2 ? go(t + X, 7.1, 8.2) : 1 - go(t, 4.8, 6) + go(t, 7.1, 8.2)); P.oa = 1 - go(t, .95, 1.15) + go(t, 4.1, 4.35); P.ob = 1 - go(t, 3.7, 3.95) + go(t, 6.5, 6.7); };
    S.sim = (dt, t) => { pose(t % X); const ma = pa.distanceTo(P.a) > .0012, mb = pb.distanceTo(P.b) > .0012; pa = P.a; pb = P.b; A.set(P.a, qa, P.oa, ma); B.set(P.b, qb, P.ob, mb); };
    S.sim(0, 0); if (S.w < 520){ S.cam.position.set(1.2, 3.4, 7.4); }
    S.frame = (dt, t) => {
      const u = t % X, v = V(0, 1, 0); A.hose(); B.hose();
      if (u < 1.1){ part.position.copy(pk); part.rotation.set(0, 0, PI / 2); part.quaternion.setFromAxisAngle(V(0, 0, 1), -PI / 2); }
      else if (u < 4.0){ part.quaternion.copy(qa); part.position.copy(P.a).addScaledVector(v.applyQuaternion(qa), g); }
      else if (u < 6.6){ part.quaternion.copy(qb); part.position.copy(P.b).addScaledVector(v.applyQuaternion(qb), -g); }
      else { part.position.copy(pl); part.quaternion.setFromAxisAngle(V(0, 0, 1), PI / 2); }
      const fi = go(u, 2.2, 3.6), fo = go(u, .3, 1.7), PT = .84;
      inP.forEach((o, i) => { const x = pk.x - (i + (i === 0 ? 0 : 0)) * PT + fi * PT; o.c.position.set(x, TOP, BZ); o.c.visible = x < -1.12; o.m.position.set(x, pk.y, BZ); o.m.visible = i > 0; });
      outP.forEach((o, i) => { const x = pl.x + i * PT + fo * PT - (i === 0 ? PT : PT); o.c.position.set(x, TOP, BZ); o.c.visible = x > 1.12; o.m.position.set(x, pl.y, BZ); o.m.visible = i > 0 && x > 1.4; });
    };
    // 左上の2段の表：待つ時間（うすい）と動く時間（こい）
    S.after = (c, pw) => { const d = S.dpr2 = pw / S.w, w = Math.min(250, S.w * .62), x = 14, u = S.t % X / X; c.save(); c.scale(d, d); c.font = '700 12px "Noto Sans JP", sans-serif'; c.textBaseline = 'middle';
      [['A', '#b5371f', [[.35, 2.9], [3.45, 6.35]]], ['B', '#5b5647', [[0, 1.1], [2.3, 6.5], [6.75, 7.2]]]].forEach(([n, col, r], i) => { const y = 20 + i * 18; c.fillStyle = col; c.fillText(n, x, y); c.globalAlpha = .22; c.fillRect(x + 16, y - 5, w, 10); c.globalAlpha = 1; r.forEach(([a, b]) => c.fillRect(x + 16 + a / X * w, y - 5, (b - a) / X * w, 10)); });
      c.fillStyle = '#20302c'; c.fillRect(x + 16 + 3.45 / X * w, 49, 1.55 / X * w, 2); c.fillText('同じ速さで動く', x + 16 + 3.45 / X * w, 62); c.fillRect(x + 15 + u * w, 11, 2, 36); c.restore(); };
  }, { cam:[.7, 2.3, 6.4], target:[0, 1.02, .25], fov:25, floor:.26, shadow:5, sunAt:[-3, 7, 5], bg:'linear-gradient(#c3d0ca, #e7ebe2 58%, #cfd6cb)', still:4.1, label:'赤いロボットが金色の部品を差し出し、白いロボットと並んで動きながら受け渡す' }),
  recipe:[['時間','1回 7.2秒。A が中央で待つ 0.55秒・並んで動く 1.55秒'], ['順番','並んで動く間に B が閉じ、0.15秒あけて A が開く'], ['加減速','どの移動も S字（0.6〜1.7秒）。前の移動が終わる 0.15〜0.7秒前に次を重ね、角を丸くする'], ['持つ位置','部品の中心から上下に 17cm ずつ']],
  reduce:'2台が同じ部品を持っている、受け渡しの瞬間の1枚で止めます。',
  prompt:'three.js で、2台の6軸ロボットが部品を受け渡す3D見本を作ってください。\n・左は朱色（#d2452a）、右は生成り色（#f0ebdf）。関節は黒に近い灰、部品は真ちゅう色（#d9a441・金属）。背景は明るい灰緑で、床にやわらかい影。\n・逆運動学は2段で解く。①手先の位置から手首の中心を求め、腰の回転＋2本の骨の余弦定理で腕の3軸、②残りの向きを手首の3軸（ひねり・曲げ・ひねり）に分ける。手首の答えは2つあるので、前の姿勢に近い方を選ぶ。\n・1回 7.2秒。①Aが上からつかむ → 部品を縦に起こしながら中央へ → 0.55秒待つ。②Bが横から近づき、直前で減速して止まる。③2台がまったく同じ速さで、上・奥へ 1.55秒並んで動く。その間にBの指が閉じ、0.15秒後にAの指が開く。④Aはまっすぐ後ろへ抜けてから戻る。Bは右の台に寝かせて置く。\n・どの移動もS字の加減速（加速度も急に変えない）。1つの移動が終わる 0.15〜0.3秒前に次の移動を足し合わせて始め、角を丸くつなぐ。待っている間は完全に止める。\n・左上に、2台の「動く・待つ」を2段の帯で見せ、今の時刻に縦線を出す。動きを減らす設定では、2台とも部品を持っている瞬間で止める。',
  code:'// 移動の足し算：時間が重なった所が、丸い角になる\nconst pos = (t) => moves.reduce((p, [t0, t1, d]) => p.add(d.clone().multiplyScalar(sCurve((t - t0) / (t1 - t0)))), start.clone());\n\n// 手首の中心 = 手先 − 手先の向き × 手の長さ\nconst wc = tcp.clone().addScaledVector(toolDir, -D6);\nconst q1 = Math.atan2(-wc.z, wc.x);                 // 腰\nconst { a, b } = ik2(0, 0, r - A1, wc.y - H, L1, L2);  // 肩・ひじ\nconst R = quat(q1, b).invert().multiply(toolQuat);     // 残り → 手首の3軸' });

/* ---- 2. デルタロボット ---- */
// 腕 i（向き φ）の角度。台の半径 R、手先の半径 r、上の腕 a、下の棒 b。手先が (x, y（下向きが負）, z) のとき、腕の面に回して「円と球の交わり」を解く
function deltaAngle(x, y, z, phi, R, r, a, b){ const u = x * Math.cos(phi) + z * Math.sin(phi) + r - R, w = -x * Math.sin(phi) + z * Math.cos(phi), d = -y, K = (u * u + w * w + d * d + a * a - b * b) / (2 * a); return Math.atan2(d, u) - Math.acos(clamp(K / Math.hypot(u, d), -1, 1)); }
I.push({ sec:1, name:'デルタロボットの高速仕分け', en:'Delta robot pick & place',
  desc:'3本の腕が同時に働き、流れてくる菓子を<b>追いかけながらつかんで</b>、色ごとの箱へ入れます。上がり切る前に横へ動き始める「角の丸い門形」の道なので、速いのにガクガクしません。並べ替え・自動の分類・次々に片づく気持ちよさを見せるときに。',
  tags:['3D', 'WebGL', '逆運動学', 'くり返し'], h:320,
  init:(el) => MX.view3(el, (S) => {
    const { T } = S, R = .3, r = .085, La = .52, Lb = 1.16, Y0 = 2.32, BY = .72, CY = .92, V = .42, W = S.mat(0xf6f3ec, .32, .05), K = S.mat(0x27303a, .6, .2), M = S.mat(0xc4c9cc, .22, .95), BL = S.mat(0x1f6f78, .72), FR = S.mat(0xe9e4da, .5), PINK = S.mat(0xe0607e, .55), GRN = S.mat(0x9fb65a, .55), CRM = S.mat(0xfff3dc, .7), BOX = S.mat(0xfdfbf6, .8);
    // 門形の台
    for (const x of [-1.42, 1.42]) for (const z of [-1.05, .0]) if (z < 0) S.box3(.13, 2.62, .13, FR, .02).position.set(x, 1.31, z); S.box3(3.0, .16, .16, FR, .03).position.set(0, 2.55, -1.05); S.box3(.5, .14, 1.35, FR, .03).position.set(0, 2.56, -.5);
    const top = S.group(); top.position.y = Y0; S.cyl(.34, .1, W, 6, top).position.y = .1; S.cyl(.2, .2, W, 48, top, .15).position.y = .22;
    // ベルト：中央が流れてくる菓子、左右が箱
    const lanes = [[0, .62, BL], [-.62, .4, K], [.62, .4, K]]; for (const [z, w, m] of lanes){ S.box3(8, .08, w, m, .035).position.set(0, BY - .04, z); for (const s of [-1, 1]) S.box3(8, .13, .035, FR, .01).position.set(0, BY - .055, z + s * (w / 2 + .02)); } for (const x of [-1.9, -.2, 1.5]) S.box3(.1, BY - .1, 1.6, FR, .02).position.set(x, (BY - .1) / 2, 0);
    const seam = many(S, new T.BoxGeometry(.012, .002, .6), S.mat(0x3b8d95, .7), 18), dots = many(S, new T.CylinderGeometry(.009, .009, 1, 8), S.mat(0xffffff, .5, 0, { emissive:0xffffff, emissiveIntensity:.5 }), 16); dots.castShadow = false;
    // 腕
    const arms = [PI / 2, PI / 2 + TAU / 3, PI / 2 + 2 * TAU / 3].map(phi => { const g = S.group(top); g.rotation.y = -phi; const m = S.cyl(.085, .3, K, 28, g); m.rotation.x = PI / 2; m.position.x = R - .03; const h = S.cyl(.055, .22, W, 24, g); h.rotation.x = PI / 2; h.position.x = R; const u = S.group(g); u.position.x = R; const bar = S.cyl(.03, La, W, 20, u, .042); bar.rotation.z = -PI / 2; bar.rotation.z = PI / 2; bar.position.x = La / 2; const c = S.cyl(.018, .2, M, 14, u); c.rotation.x = PI / 2; c.position.x = La; return { phi, u }; });
    const rods = many(S, new T.CylinderGeometry(.0105, .0105, 1, 10), S.mat(0x20262c, .35, .1), 6), balls = many(S, new T.SphereGeometry(.022, 16, 12), M, 12), eff = S.group(); S.cyl(.075, .03, W, 6, eff).position.y = .0; S.cyl(.03, .1, M, 20, eff).position.y = -.06; const cup = S.cyl(.055, .035, S.mat(0x2a3138, .8), 24, eff, .03); cup.position.y = -.125; for (let i = 0; i < 3; i++){ const c = S.cyl(.013, .19, M, 12, eff), a = PI / 2 + i * TAU / 3; c.rotation.set(PI / 2, 0, a, 'YXZ'); c.rotation.set(PI / 2, -a, 0, 'YXZ'); c.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); }
    const shaft = many(S, new T.CylinderGeometry(.014, .014, 1, 14), M, 2);
    // 菓子（マカロン）
    const N = 44, sh = lathe(S, [[0, -.012], [.09, -.012], [.1, -.007], [.094, 0], [.099, .008], [.09, .028], [.06, .044], [.03, .05], [0, .051]], 32), fl = new T.CylinderGeometry(.086, .086, .024, 28); fl.translate(0, 0, 0);
    const mk = () => [PINK, GRN].map(m => ({ a:many(S, sh, m, N), b:many(S, sh, m, N), c:many(S, fl, CRM, N) })), cakes = mk(), rnd = MX.rng(12), info = [...Array(64)].map((_, i) => ({ z:(rnd() - .5) * .4, a:rnd() * TAU, k:i % 2 }));
    // 箱：4つ入り。中心の間隔 1.2、箱の中の間隔 .235
    const trays = []; for (let i = 0; i < 14; i++){ const g = S.group(); S.box3(1.0, .02, .28, BOX, .008, g).position.y = .01; for (const z of [-.14, .14]) S.box3(1.0, .07, .014, BOX, .005, g).position.set(0, .035, z); for (const x of [-.5, -.25, 0, .25, .5]) S.box3(.012, .07, .28, BOX, .004, g).position.set(x, .035, 0); trays.push(g); }
    const C = .84, PX = -.42, PY = CY - .105, HZ = CY - .085, TP = 1.2, TV = TP / (8 * C), slot = (j) => (j % 4 - 1.5) * .25;
    // i 番目の菓子は、時刻 i*C に x=PX へ来る。箱の列は、4個ごとに1箱進む
    const cakeX = (i, t) => PX + V * (t - i * C), trayX = (j, t) => .12 - TV * (t - j * 2 * C) * 0 + TV * (t - (Math.floor(j / 4) * 4 + 1.5) * 2 * C), placeX = (i, t) => { const j = Math.floor(i / 2); return trayX(j, t) + slot(3 - j % 4); };
    const zl = (k) => k ? .62 : -.62, LIFT = .2, up = BY + .1;
    const hand = (t) => { const i = Math.floor(t / C), u = t - i * C, a = info[i % 64], tp = .05, t1 = .4, t2 = .46;      // つかむ .05秒 → 運ぶ → 放す .06秒 → 戻る
      const A = (tt) => [cakeX(i, tt), up, a.z], B = (tt) => [placeX(i, tt), up + .012, zl(a.k)], nx = (tt) => [cakeX(i + 1, tt), up, info[(i + 1) % 64].z]; let p, q, s, l;
      if (u < tp){ p = A(t); return { p, hold:i }; } if (u < t1){ s = (u - tp) / (t1 - tp); p = A(t); q = B(t); } else if (u < t2) return { p:B(t), hold:u < t1 + .02 ? i : -1 }; else { s = (u - t2) / (C - t2); p = B(t); q = nx(t); }
      const h = go(s, .14, .86, .5, .4); l = LIFT * Math.min(go(s, 0, .42, .5, .4), go(1 - s, 0, .42, .5, .4)); return { p:p.map((v, k) => lerp(v, q[k], h) + (k === 1 ? l : 0)), hold:u < t1 ? i : -1, s:u < t1 ? h : -1 }; };
    const t00 = 24 * C;     // 箱がもう並んでいる所から始める
    S.frame = (dt, tt) => {
      const t = tt + t00, H = hand(t), [x, y, z] = H.p, ey = y + .175; eff.position.set(x, ey, z); eff.rotation.y = 0;
      arms.forEach((o, i) => { const th = deltaAngle(x, ey - Y0, z, o.phi, R, r, La, Lb); o.u.rotation.z = -th; const c = Math.cos(o.phi), s = Math.sin(o.phi), kx = R + La * Math.cos(th), ky = Y0 - La * Math.sin(th); for (const [j, d] of [[0, -.085], [1, .085]]){ const a = [kx * c - d * s, ky, kx * s + d * c], b = [x + r * c - d * s, ey, z + r * s + d * c]; rods.rod(i * 2 + j, a, b); balls.put(i * 4 + j * 2, ...a); balls.put(i * 4 + j * 2 + 1, ...b); } });
      { const a = [0, Y0 + .1, 0], b = [x, ey, z], m = [lerp(0, x, .55), lerp(a[1], ey, .55), lerp(0, z, .55)]; shaft.rod(0, a, m, 1.5); shaft.rod(1, [0, 0, 0].map((_, k) => lerp(a[k], b[k], .3)), b); }
      for (let i = 0; i < 16; i++){ const q = hand(t - i * .018).p, q2 = hand(t - (i + 1) * .018).p; q[1] += .06; q2[1] += .06; dots.rod(i, q, q2, 1.1 - i / 16); }
      for (let i = 0; i < 18; i++) seam.put(i, mod(i * .46 + V * t, 8.28) - 4.14, BY + .001, 0);
      const n = Math.floor(t / C), cnt = [0, 0]; for (let i = Math.max(0, n - 26); i < n + 10; i++){ const o = info[i % 64], done = i < n || (i === n && H.hold !== n && t - n * C > .2); let p, a = o.a; if (i === H.hold){ p = [x, y, z]; a = lerp(o.a, 0, H.s > 0 ? H.s : 0); } else if (done){ p = [placeX(i, t), up + .012, zl(o.k)]; a = 0; } else p = [cakeX(i, t), up, o.z]; if (Math.abs(p[0]) > 3.4) continue;
        const c = cakes[o.k], j = cnt[o.k]++; if (j < N){ c.a.put(j, p[0], p[1] - .02, p[2], 0, a); c.b.put(j, p[0], p[1] - .044, p[2], PI, a); c.c.put(j, p[0], p[1] - .032, p[2]); } }
      cakes.forEach((c, k) => { c.a.count = c.b.count = c.c.count = cnt[k]; });
      const b0 = Math.floor(n / 8); trays.forEach((g, i) => { const k = i % 2, q = b0 - 3 + (i >> 1), x = trayX(q * 4, t); g.position.set(x, BY, zl(k)); g.visible = q >= 0 && Math.abs(x) < 3.4; });
    };
  }, { cam:[2.5, 2.75, 3.9], target:[0, 1.32, -.02], fov:33, fit:1.25, floor:.2, shadow:4, sunAt:[3, 8, 4], bg:'linear-gradient(#f0c9a4, #f8e3cc 55%, #eccfb1)', still:.24, label:'白いデルタロボットが、流れてくる桃色と緑色の菓子を色ごとの箱に入れていく' }),
  recipe:[['時間','1個 0.84秒（つかむ .05・運ぶ .35・放す .06・戻る .38）。1分に約71個'], ['道筋','上へ 20cm の門形。上がる途中 14% で横移動を始め、角を丸くする'], ['追いかけ','菓子のベルト 毎秒 42cm。手先はつかむ間、同じ速さで一緒に動く'], ['腕','上の腕 52cm・下の棒 116cm・台の半径 30cm']],
  reduce:'菓子を1つ運んでいる途中の1枚で止めます。',
  prompt:'three.js で、天井づりのデルタロボットが菓子を仕分ける3D見本を作ってください。\n・背景は淡いあんず色、機械は白、中央のベルトは青緑（#1f6f78）、菓子は桃色（#e0607e）と抹茶色（#9fb65a）のマカロン。色はこれだけにする。\n・ロボットは120度ずつ3本の腕。上の腕 0.52、下は平行な2本の細い棒 1.16、台の半径 0.3、手先の半径 0.085。手先の位置を腕ごとの面に回し、「上の腕の先は円の上、そこから手先までは棒の長さ」の式で3つの角度を解く。手先の板は傾けない。\n・菓子は中央のベルトを毎秒 0.42 で流れ、横の位置はばらばら。左右のゆっくり動くベルトに4つ入りの白い箱が並ぶ。桃色は奥、抹茶色は手前の箱へ。\n・1個 0.84秒：つかむ0.05秒（菓子と同じ速さで動きながら）→ 運ぶ0.35秒 → 放す0.06秒（箱と同じ速さで動きながら）→ 戻る0.38秒。運ぶ道は高さ0.2の門形で、上がり切る前に横移動を始めて角を丸くする。上下も横もS字の加減速。\n・つかむ・放す相手は動いているので、毎フレーム「その時刻の菓子の位置」と「その時刻の箱のマスの位置」を求め、その2点の間を補間する。\n・動きを減らす設定では、菓子を運んでいる途中の1枚で止める。',
  code:'// 腕1本の角度（φ は腕の向き）\nconst u = x*cos(φ) + z*sin(φ) + r - R, w = -x*sin(φ) + z*cos(φ), d = -y;\nconst K = (u*u + w*w + d*d + a*a - b*b) / (2*a);\nconst θ = Math.atan2(d, u) - Math.acos(K / Math.hypot(u, d));\n\n// 動いている相手から、動いている相手へ\nconst from = cakeAt(t), to = trayAt(t);          // どちらも「今」の位置\nconst s = sCurve((k - .14) / .72);               // 横は少し遅れて始まる\nconst lift = .2 * Math.min(sCurve(k/.42), sCurve((1-k)/.42));' });

/* ---- 3. コンベヤの合流 ---- */
I.push({ sec:0, name:'コンベヤの合流と間隔の調整', en:'Conveyor merge & gapping',
  desc:'3本の支線から来る荷物が、本線を流れる<b>「予約した枠」にぴたりと入ります</b>。早く来た荷物は少し遅らせ、遅れた荷物は少し速め、本線は一度も止めません。順番待ちの処理・複数のデータの統合・列の割り込みを、ぶつからずに見せたいときに。',
  tags:['2D', 'SVG', '同期', '間隔'], h:300,
  init:(el) => MX.view2(el, (S) => {
    const { w, h, box } = S, k = clamp(w / 480, .66, 1.25), V = 92 * k, GAP = 26 * k, TH = 42 * k, ang = 52 * PI / 180, tan = Math.tan(ang), my = h * .74, N = 18, lanes = [.3, .56, .82].map(x => x * w), top = -60, COL = ['#d39b5c', '#fbf5e6', '#6f9c8b'], TAPE = ['#a8713a', '#d8553a', '#3f6a5b'];
    const NS = 'http://www.w3.org/2000/svg', mk = (n, a, p) => { const e = document.createElementNS(NS, n); for (const i in a) e.setAttribute(i, a[i]); p.append(e); return e; };
    const svg = mk('svg', { viewBox:`0 0 ${w} ${h}`, width:w, height:h, style:'position:absolute;inset:0;display:block', 'aria-hidden':'true' }, box), R = MX.rng(21);
    // 予定表：枠 i は時刻 tau[i] に x=0 を通る。どの支線から来るか・荷物の長さ・生まれつきのずれ
    let at = 0; const L = [], tau = [], lane = [], off = []; for (let i = 0; i < N; i++){ L[i] = (38 + Math.floor(R() * 4) * 13) * k; lane[i] = (i * 2 + (i % 6 > 2 ? 1 : 0)) % 3; off[i] = ((i * 7 % 5) - 2) / 2 * 31 * k; }
    for (let i = 0; i < N; i++){ tau[i] = at; at += ((L[i] + L[(i + 1) % N]) / 2 + GAP) / V; } const LOOP = at;
    // 支線の道：本線の近くでなめらかに向きを変える。横の速さは支線でも本線でも同じ V
    const rr = 15 * k, soft = (q) => q > 20 ? q : q < -20 ? 0 : Math.log(1 + Math.exp(q)), yOf = (x, m) => my - tan * rr * soft((m - x) / rr), aOf = (x, m) => Math.atan(tan / (1 + Math.exp(-(m - x) / rr))) * 180 / PI;
    const run = (my - top) / tan, z0 = run * .74, z1 = run * .24;        // 速さを変える区間（合流点から左へ z0〜z1）
    const belt = '#2f363a', rail = '#c9bfa8', g0 = mk('g', {}, svg);
    // 支線（斜め）と本線
    const zones = lanes.map((m) => { const x0 = m - run, bw = TH + 14 * k, g = mk('g', { transform:`translate(${m} ${my}) rotate(${ang * 180 / PI})` }, g0), len = run / Math.cos(ang); mk('rect', { x:-len - 20, y:-bw / 2 - 5 * k + 7, width:len + 20, height:bw + 10 * k, fill:'#000', opacity:.12 }, g); mk('rect', { x:-len - 20, y:-bw / 2 - 5 * k, width:len + 20, height:bw + 10 * k, fill:rail }, g); mk('rect', { x:-len - 20, y:-bw / 2, width:len + 20, height:bw, fill:belt }, g); const z = mk('rect', { x:-z0 / Math.cos(ang), y:-bw / 2, width:(z0 - z1) / Math.cos(ang), height:bw, fill:belt }, g), ch = mk('path', { fill:'none', stroke:'#fff', 'stroke-opacity':.42, 'stroke-width':2.4 * k }, g); for (const q of [z0, z1]) mk('rect', { x:-q / Math.cos(ang) - 2, y:-bw / 2, width:4, height:bw, fill:rail }, g); return { z, ch, a:-z0 / Math.cos(ang), b:-z1 / Math.cos(ang), bw }; });
    const mb = TH + 18 * k; mk('rect', { x:0, y:my - mb / 2 - 6 * k + 8, width:w, height:mb + 12 * k, fill:'#000', opacity:.12 }, svg); mk('rect', { x:0, y:my - mb / 2 - 6 * k, width:w, height:mb + 12 * k, fill:rail }, svg); mk('rect', { x:0, y:my - mb / 2, width:w, height:mb, fill:belt }, svg); const mch = mk('path', { fill:'none', stroke:'#fff', 'stroke-opacity':.16, 'stroke-width':2.4 * k }, svg);
    const slots = L.map(l => mk('rect', { x:-l / 2 - 4, y:-TH / 2 - 4, width:l + 8, height:TH + 8, rx:3, fill:'none', stroke:'#ffd98a', 'stroke-width':2, 'stroke-dasharray':'7 5' }, svg));
    const cargo = L.map((l, i) => { const g = mk('g', {}, svg), c = lane[i]; mk('rect', { x:-l / 2 + 4, y:-TH / 2 + 6, width:l, height:TH, fill:'#000', opacity:.28 }, g); mk('rect', { x:-l / 2, y:-TH / 2, width:l, height:TH, rx:2, fill:COL[c] }, g); mk('rect', { x:-l / 2, y:-4.5 * k, width:l, height:9 * k, fill:TAPE[c], opacity:.85 }, g); mk('rect', { x:l / 2 - 17 * k, y:-TH / 2 + 4 * k, width:12 * k, height:9 * k, fill:'#fff', opacity:.9 }, g); mk('path', { d:`M${-l / 2} ${TH / 2 - 1.5}H${l / 2}`, stroke:'#000', 'stroke-opacity':.18, 'stroke-width':3 }, g); return g; });
    // 凡例
    const lg = mk('g', { 'font-size':12.5, 'font-weight':700, 'font-family':'"Noto Sans JP", sans-serif', fill:'#3a3227' }, svg), ly = h - 12; [['#c8472d', '速める'], ['#2f6690', '遅らせる']].forEach(([c, s], i) => { mk('rect', { x:12 + i * 72, y:ly - 11, width:13, height:13, fill:c }, lg); mk('text', { x:30 + i * 72, y:ly }, lg).textContent = s; }); mk('rect', { x:166, y:ly - 11, width:18, height:12, rx:2, fill:'none', stroke:'#8a5a00', 'stroke-width':2, 'stroke-dasharray':'4 3' }, lg); mk('text', { x:190, y:ly }, lg).textContent = '予約した枠';
    const chev = (x0, x1, sp, ph, s) => { let d = ''; for (let x = x0 + mod(ph, sp) - sp; x < x1; x += sp) if (x > x0 + 2 && x < x1 - s) d += `M${x.toFixed(1)} ${-s}l${s} ${s}l${-s} ${s}`; return d; };
    const mix = (v) => { const c = v > 0 ? [200, 71, 45] : [47, 102, 144], q = clamp((Math.abs(v) - .1) * 3), b = [47, 54, 58]; return `rgb(${b.map((n, i) => Math.round(lerp(n, c[i], q)))})`; };
    const T0 = LOOP * 1; 
    S.frame = (dt, tt) => {
      const t = tt + T0, sp = [0, 0, 0], ph = [0, 0, 0];
      for (let i = 0; i < N; i++){
        const m = lanes[lane[i]], tu = mod(t - tau[i] + LOOP * .55, LOOP) - LOOP * .55, X = V * tu;    // 枠の中心
        const a = (m - z0) / V, b = (m - z1) / V, s = go(tu, a, b), x = X + off[i] * (1 - s), dv = tu > a && tu < b ? -off[i] * (go(tu + .01, a, b) - go(tu - .01, a, b)) / .02 / V : 0;   // 区間の中で、ずれを 0 にする
        if (tu > a && tu < b) sp[lane[i]] = dv; ph[lane[i]] += -off[i] * s; const y = yOf(x, m), vis = x < w + 60 * k && y > top - 40;
        cargo[i].style.display = vis ? '' : 'none'; if (vis) cargo[i].setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${aOf(x, m).toFixed(2)})`);
        const e = inv(m - 34 * k, m + 16 * k, X), sv = X > -60 * k && X < w + 60 * k && e < 1; slots[i].style.display = sv ? '' : 'none'; if (sv){ slots[i].setAttribute('transform', `translate(${X.toFixed(2)} ${my})`); slots[i].setAttribute('opacity', (1 - e).toFixed(2)); }
      }
      zones.forEach((z, j) => { z.z.setAttribute('fill', mix(sp[j])); z.ch.setAttribute('d', chev(z.a, z.b, 26 * k, (V * t + ph[j]) / Math.cos(ang), 8 * k)); });
      mch.setAttribute('d', chev(0, w, 60 * k, V * t, 10 * k)); mch.setAttribute('transform', `translate(0 ${my})`);
    };
  }, { bg:'#ece1c8', still:2.2, label:'3本の支線から来た荷物が、本線の空いた枠に1つずつ入っていく様子を上から見た図' }),
  recipe:[['速さ','本線は一定（幅480pxのとき 毎秒 92px）。支線も横向きの速さは同じ'], ['角度','支線は 52度。合流点の前後でなめらかに 0度へ'], ['間隔','荷物の長さが違っても、すき間は必ず 26px'], ['調整','支線の途中の1区間だけで、ずれ（最大 ±31px）を S字で 0 にする。1.4秒ほど']],
  reduce:'荷物が枠に入る途中の1枚で止めます。枠と荷物の対応は止まった絵でも分かります。',
  prompt:'SVG で、3本のコンベヤが1本に合流する様子を真上から見た見本を作ってください。\n・切り絵のような平らな絵。背景は生成り（#ece1c8）、ベルトは炭色（#2f363a）、荷物は支線ごとに茶・白・灰緑の3色。右下に少しずれた影を付ける。\n・本線は横向きで一定の速さ（毎秒 92px）で動き、絶対に止めない。荷物が入る前の「予約した枠」を、黄色い点線の四角で先に流す。枠の長さは荷物に合わせ、枠と枠のすき間は必ず 26px。\n・支線は 52度の斜め。支線の荷物は、横向きの速さを本線と同じにしておくと、合流の瞬間に速さの差が出ない。合流点の近くで向きをなめらかに 0度へ回す。\n・荷物は少し早すぎたり遅すぎたりして来る（±31px）。支線の途中の1区間だけでベルトの速さを変え、合流までにずれを S字で 0 にする。速めている間はその区間を朱色、遅らせている間は藍色にし、ベルトの矢印模様も同じ速さで流す。\n・18個で1周して、つなぎ目が分からないようにくり返す。左下に色の意味を書く。',
  code:'// 枠の位置は時刻だけで決まる。荷物は「枠 ＋ 残っているずれ」\nconst slotX = V * (t - slot.time);\nconst u = (t - zoneStart) / (zoneEnd - zoneStart);\nconst x = slotX + offset * (1 - sCurve(u));   // 区間の終わりでずれが 0\n\n// 斜めの支線と本線を、1つのなめらかな式でつなぐ\nconst y = mainY - tan(52°) * r * Math.log(1 + Math.exp((mergeX - x) / r));' });

/* ---- 4. 立体自動倉庫 ---- */
I.push({ sec:1, name:'立体自動倉庫のクレーン', en:'Storage & retrieval crane',
  desc:'走行と昇降を同時に始めて同時に着き、止まってから腕を伸ばします。<b>「急加速」に切り替えると、背の高い柱が揺れ残り、揺れが収まるまで腕を出せません</b>。速い動きより、静かに止まる動きの方が早く終わることが、その場で比べられます。',
  tags:['2D', 'Canvas', 'S字の加減速', '比べる'], wide:true, h:380,
  init:(el) => { let st = null; const stop = MX.view2(el, (S) => {
    const { g, w, h } = S, nar = w < 520, CW = nar ? 36 : 50, rows = nar ? 6 : 6, x0 = nar ? 46 : 92, foot = 34, topY = 30, CH = (h - foot - topY - 12) / rows, cols = Math.floor((w - x0 - 14) / CW), RH = CH * rows, by = h - foot, R = MX.rng(5);
    const NAVY = '#1d3140', COL = ['#e3a535', '#c84f2c', '#f4ecd9', '#5e938c'], DK = ['#b98426', '#9c3b1f', '#cfc5ae', '#44716b'];
    const cx = (c) => x0 + (c + .5) * CW, cy = (r) => by - (r + .5) * CH, bw = CW * .8, bh = CH * .7;
    const cell = [...Array(cols * rows)].map((_, i) => R() < .66 ? Math.floor(R() * 4) : -1), at = (c, r) => c + r * cols;
    const IO = { x:x0 - CW * .72, y:by - CH * .5 };       // 入口（左下の台）
    const q = { x:IO.x, y:IO.y, ax:0, e:0, ve:0, load:-1, d:0, ph:0, t:0, T:0, from:null, to:null, n:0, lap:0, best:[0, 0], start:0, wait:0, hold:false }; let job = null, inbox = 1;
    // 揺れ：柱を、根元の加速で振られる1つのばねとして解く（周期 .62秒）
    const PER = .62, om = TAU / PER, zt = .055;
    const plan = (x, y) => { const s = st.k === 0, ta = s ? PER * 2 : PER * 1.5, vx = w * .42 * (s ? 1 : 1.12), vy = h * .55, tm = (D, v) => { D = Math.abs(D); return D < 1 ? 0 : Math.max(2 * ta, D / v + ta); }; q.from = [q.x, q.y]; q.to = [x, y]; q.T = Math.max(tm(x - q.x, vx), tm(y - q.y, vy), .01); q.a = Math.min(.5, ta / q.T); q.q = s ? .5 : .002; q.t = 0; };
    const pick = (full) => { const l = []; for (let i = 0; i < cell.length; i++) if ((cell[i] >= 0) === full){ const c = i % cols, r = Math.floor(i / cols); if (c >= cols * .35 || r > 2) l.push([c, r]); } return l[Math.floor(R() * l.length)]; };
    const STEP = ['take', 'goA', 'calm', 'putA', 'goB', 'calm', 'getB', 'home', 'calm', 'drop'];
    const enter = () => { const s = STEP[q.ph]; q.t = 0; if (s === 'take'){ q.start = S.t; job = [pick(false), pick(true)]; if (!job[0] || !job[1]) job = [[cols - 1, 0], [cols - 2, 0]]; } else if (s === 'goA') plan(cx(job[0][0]), cy(job[0][1])); else if (s === 'goB') plan(cx(job[1][0]), cy(job[1][1])); else if (s === 'home') plan(IO.x, IO.y); else if (s === 'calm') q.wait = 0; };
    const next = () => { q.ph = (q.ph + 1) % STEP.length; if (q.ph === 0){ q.lap = S.t - q.start; q.n++; } enter(); };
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
      g.fillStyle = '#b9ab8b'; g.fillRect(0, by + 8, w, 3); g.fillStyle = '#5a5140'; g.fillRect(0, by + 11, w, 3); g.fillStyle = '#7b6f57'; g.fillRect(0, by - CH * .5 + bh / 2 + 3, IO.x + bw * .62, 5); g.fillRect(4, by - CH * .5 + bh / 2 + 8, 4, CH * .5 - bh / 2); if (S.t > 0) box(IO.x - (s === 'take' ? 0 : lerp(CW * 1.4, 0, go(S.t % 100 - q.start % 100, 1.2, 3.4))), IO.y, inbox, 1, false);
      // クレーン：柱は根元が台車に固定され、上ほど大きくしなる
      const X = q.x, Yt = topY - 16, Yb = by + 2, H = Yb - Yt, bend = (y) => { const z = clamp((Yb - y) / H); return q.e * 1.0 * (3 * z * z - z * z * z) / 2; }, mw = nar ? 7 : 11, off = CW * .7;
      const mast = (dx) => { g.beginPath(); for (let i = 0; i <= 16; i++){ const y = lerp(Yb, Yt, i / 16); g.lineTo(X + dx - mw / 2 + bend(y), y); } for (let i = 16; i >= 0; i--){ const y = lerp(Yb, Yt, i / 16); g.lineTo(X + dx + mw / 2 + bend(y), y); } g.closePath(); };
      g.fillStyle = 'rgba(14,26,34,.55)'; g.beginPath(); for (let i = 0; i <= 16; i++){ const y = lerp(by - 3, by - RH - 5, i / 16); g.lineTo(X - off + bend(y), y); } for (let i = 16; i >= 0; i--){ const y = lerp(by - 3, by - RH - 5, i / 16); g.lineTo(X + off + bend(y), y); } g.fill();
      if (isR && q.d <= .5 && s === 'getB'){ const c = cell[at(...J)]; if (c >= 0) box(cx(J[0]), cy(J[1]) + CH * .06, c, .92, false); }
      g.fillStyle = '#0004'; g.save(); g.translate(7, 5); mast(-off); g.fill(); mast(off); g.fill(); g.restore();
      for (const d of [-off, off]){ mast(d); g.fillStyle = '#f7f0df'; g.fill(); mast(d); g.save(); g.clip(); g.fillStyle = '#d9ceb5'; for (let i = 0; i <= 16; i++){ const y = lerp(Yb, Yt, i / 16); g.fillRect(X + d + bend(y) + mw * .12, y - H / 16 - 1, mw * .5, H / 16 + 2); } g.restore(); }
      const bt = bend(Yt); g.fillStyle = '#c84f2c'; g.fillRect(X - off - mw / 2 + bt - 3, Yt - 6, off * 2 + mw + 6, 9); g.fillRect(X - off - 18, by - 7, off * 2 + 36, 15); g.fillStyle = NAVY; for (const d of [-off, off]){ g.beginPath(); g.arc(X + d, by + 4, 7, 0, TAU); g.fill(); }
      const Y = q.y, b = bend(Y), py = Y + bh / 2 + 2; g.strokeStyle = '#3a3a3a'; g.lineWidth = 1.2; g.beginPath(); for (const d of [-off * .6, off * .6]){ g.moveTo(X + d + bt, Yt); g.lineTo(X + d + b, py - bh - 8); } g.stroke();
      g.strokeStyle = '#c84f2c'; g.lineWidth = nar ? 3 : 4; g.strokeRect(X - off + mw / 2 + b, py - bh - 9, off * 2 - mw, bh + 12); g.fillStyle = '#c84f2c'; g.fillRect(X - off + b - 4, py, off * 2 + 8, nar ? 6 : 9);
      const inRack = isR && q.d > .5; if (q.d > 0 && !(s === 'take' || s === 'drop')){ g.fillStyle = '#efe6d0'; g.fillRect(X + b - bw * .4 * lerp(1, .85, q.d), py - 3 - q.d * 1, bw * .8 * lerp(1, .85, q.d), 4); }
      if (q.load >= 0 && !inRack) box(X + b, Y + (isR ? q.d * CH * .06 : 0), q.load, lerp(1, .95, q.d), false);
      if (q.hold){ const tx = clamp(X + bt + (X > w * .6 ? -off - 100 : off + 16), 6, w - 100); g.fillStyle = '#fff8e6'; g.fillRect(tx, Yt + 8, 90, 24); g.fillStyle = '#a3371a'; g.font = '700 13px "Noto Sans JP", sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('揺れ待ち', tx + 45, Yt + 20); }
      g.fillStyle = '#3b3223'; g.font = '700 13px "Noto Sans JP", sans-serif'; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.fillText(q.lap ? `前の1往復 ${q.lap.toFixed(1)}秒` : '入庫 → 出庫 を1往復で', w - 12, h - 5);
    };
    S.reset = () => {};
  }, { bg:'#e9dfc6', still:2.6, label:'棚の前を走るクレーンが、箱を棚に入れ、別の箱を取り出して戻る' }); st = MX.panel(el, [['k', '加減速', ['S字でなめらかに', '急に加速・急に停止'], 0]]); return stop; },
  recipe:[['加減速','S字：加速 1.24秒のうち、立ち上がり .62秒＝柱の揺れの周期と同じ。急：加速 .93秒・いきなり最大'], ['柱の揺れ','周期 .62秒・減衰比 .055。しなりは根元 0、上ほど大きい'], ['腕','伸ばす .4秒 → 受け渡し → 縮める .4秒。揺れが 1.1px 未満になってから出す'], ['道筋','走行と昇降は同時に始め、長くかかる方に合わせて同時に着く']],
  reduce:'箱を持って移動している途中の1枚で止めます。加減速の比較は「▶ 動かす」で見られます。',
  prompt:'Canvas 2D で、立体自動倉庫のクレーンを正面から見た見本を作ってください。\n・昔のポスターのような平らな絵。背景は砂色（#e9dfc6）、棚は紺（#1d3140）、箱は からし・れんが・生成り・青緑の4色。クレーンは白い2本の柱と、れんが色の台車・昇降台。\n・1往復で2つの仕事をする：左下の入口で箱を受け取る → 空いている棚へ入れる → 別の棚の箱を取る → 入口へ戻る。行き先のマスは白い枠で先に示す。\n・走行と昇降は同時に始め、時間のかかる方に合わせて同時に着く（道が斜めの1本の線になる）。止まってから腕を 0.4秒で伸ばし、0.4秒で縮める。箱は奥へ入るほど少し小さく・暗くする。\n・柱は「根元の加速で振られるばね」として計算する（周期 0.62秒、減衰比 0.055）。しなりは根元で 0、上ほど大きい。昇降台も柱と一緒に揺れる。\n・ボタンで加減速を切り替える。①S字：加速の立ち上がりを柱の周期と同じ 0.62秒にして、揺れを残さない。②急：いきなり最大の加速。揺れが 1px ほどに収まるまで腕を出さず、「揺れ待ち」と出す。\n・右下に前の1往復の秒数を出し、2つを比べられるようにする。',
  code:'// 柱の先の揺れ。acc は台車の加速度\nve += (-w*w*e - 2*z*w*ve - acc) * dt;   // w = 2π / 0.62\ne  += ve * dt;\nconst bend = (y) => e * (3*y*y - y*y*y) / 2;   // y：0=根元, 1=先\n\n// 走行と昇降を同時に着かせる\nconst T = Math.max(time(dx, vx), time(dy, vy));\nx = lerp(x0, x1, sCurve(t / T)); y = lerp(y0, y1, sCurve(t / T));' });

/* ---- 5. レーザー切断 ---- */
I.push({ sec:1, name:'レーザーで切り抜く', en:'Laser cutting path',
  desc:'光の点が線をなぞり、<b>角では遅く、まっすぐでは速く</b>。先に内側の穴、最後に外形を切ると、切れた形がコトンと少し沈んで、すき間から下の明かりが見えます。次の場所へは頭を持ち上げて跳びます。線が形になる瞬間・ロゴの登場・手順の見せ方に向きます。',
  tags:['2D', 'Canvas', '線をなぞる', '火花'], h:320,
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr:d } = S, nar = w < 400, k = nar ? w / 330 : Math.min(w / 480, h / 300), circ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;
    const scale = (x) => `M${x} -23C${x + 13} -9 ${x + 13} 11 ${x} 25C${x + 27} 14 ${x + 27} -13 ${x} -23Z`, vein = (a, r0, r1) => { const c = Math.cos(a), s = Math.sin(a), n = 4.4, m = (r0 + r1) / 2 + 4, p = (r, o) => `${(c * r - s * o).toFixed(1)} ${(16 + s * r + c * o).toFixed(1)}`; return `M${p(r0, 0)}C${p(m, n * .5)} ${p(m, n * 1.6)} ${p(r1, 0)}C${p(m, -n * 1.6)} ${p(m, -n * .5)} ${p(r0, 0)}Z`; };
    const parts = [
      { at:nar ? [150, 66] : [132, 86], holes:[circ(-64, -9, 6.5), scale(-32), scale(-4), scale(24)], out:'M-97 -1C-72 -44 -22 -54 24 -41C48 -34 62 -20 73 -8C82 -18 92 -28 105 -36C97 -13 97 12 105 35C92 28 82 18 73 7C60 22 44 37 20 43C-24 53 -70 42 -97 -1Z' },
      { at:nar ? [238, 206] : [346, 112], holes:[vein(-PI / 2, 26, 50), vein(-PI / 2 - .62, 26, 58), vein(-PI / 2 + .62, 26, 58), vein(-PI / 2 - 1.12, 26, 60), vein(-PI / 2 + 1.12, 26, 60)], out:'M-3 84C0 62 -3 46 -14 32C-42 34 -70 14 -80 -12C-66 -22 -56 -38 -50 -56C-32 -66 -12 -62 0 -42C12 -62 32 -66 50 -56C56 -38 66 -22 80 -12C70 14 42 34 14 32C6 46 7 62 10 82C6 86 1 86 -3 84Z' },
      { at:nar ? [92, 214] : [176, 218], holes:[circ(-45, -13, 4.5), 'M-14 2C8 10 28 2 46 -14C40 12 18 25 -6 18C-16 14 -20 4 -14 2Z'], out:'M-78 -5C-64 -28 -42 -36 -22 -28C-4 -20 12 -8 36 -16C58 -24 74 -46 100 -54C90 -24 70 6 42 23C16 39 -14 40 -32 26C-46 15 -58 2 -78 -5Z' } ];
    // 線を細かい点に分け、曲がりのきつさから速さの上限を決め、前と後ろから加速の限りでならす
    const pe = document.createElementNS('http://www.w3.org/2000/svg', 'path'), VM = 165 * k, AC = 620 * k, STEP = 1.6; let clock = .5, pen = [w * .5, -30]; const cs = [];
    const add = (part, dstr, outer) => {
      pe.setAttribute('d', dstr); const L = pe.getTotalLength(), n = Math.ceil(L * k / STEP), pts = []; for (let i = 0; i <= n; i++){ const p = pe.getPointAtLength(L * i / n); pts.push([(p.x + part.at[0]) * k, (p.y + part.at[1]) * k]); }
      let ar = 0; for (let i = 0; i < n; i++) ar += pts[i][0] * pts[i + 1][1] - pts[i + 1][0] * pts[i][1]; const t0 = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]], tl = Math.hypot(...t0), sg = (ar > 0 ? 1 : -1) * (outer ? 1 : -1), nx = t0[1] / tl * sg, ny = -t0[0] / tl * sg, ld = (outer ? 11 : 4) * k, lead = []; for (let i = 0; i < 6; i++) lead.push([pts[0][0] + nx * ld * (1 - i / 6), pts[0][1] + ny * ld * (1 - i / 6)]);   // 切り込みは、捨てる側から入る
      const all = [...lead, ...pts], m = all.length, ds = all.map((p, i) => i ? Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) : 0), v = all.map((p, i) => { const a = all[Math.max(0, i - 3)], b = all[Math.min(m - 1, i + 3)], x1 = p[0] - a[0], y1 = p[1] - a[1], x2 = b[0] - p[0], y2 = b[1] - p[1], tn = Math.abs(Math.atan2(x1 * y2 - y1 * x2, x1 * x2 + y1 * y2)), r = (Math.hypot(x1, y1) + Math.hypot(x2, y2)) / 2 / Math.max(tn, 1e-4); return i < 3 || i > m - 4 ? 26 * k : Math.max(24 * k, Math.min(VM, Math.sqrt(AC * r) * .62)); });
      for (let i = 1; i < m; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] ** 2 + 2 * AC * ds[i])); for (let i = m - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * AC * ds[i + 1]));
      const dist = Math.hypot(all[0][0] - pen[0], all[0][1] - pen[1]), jump = .16 + dist / (900 * k), c = { part, outer, path:new Path2D(), from:pen, j0:clock, j1:clock + jump, t0:clock + jump + .14, pts:all, tm:[], v }; pts.forEach((p, i) => i ? c.path.lineTo(...p) : c.path.moveTo(...p)); c.path.closePath(); let q = c.t0; for (let i = 0; i < m; i++){ q += i ? ds[i] / ((v[i] + v[i - 1]) / 2) : 0; c.tm.push(q); } c.t1 = q; clock = q + .06; pen = all[m - 1]; cs.push(c); };
    parts.forEach(p => { p.c = [p.at[0] * k, p.at[1] * k]; p.holes.forEach(s => add(p, s, false)); add(p, p.out, true); });
    const END = clock, HOLD = 1.7, DUR = END + HOLD + 1.1;
    // 鋼板の絵（はけ目）。ここから切り抜いていく
    const mkc = () => { const c = document.createElement('canvas'); c.width = Math.round(w * d); c.height = Math.round(h * d); const x = c.getContext('2d'); x.scale(d, d); return [c, x]; }, [base, bx] = mkc(), [plate, px] = mkc(), R = MX.rng(3), M = 12;
    { const gr = bx.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#46525a'); gr.addColorStop(.45, '#2c353b'); gr.addColorStop(.62, '#3b474e'); gr.addColorStop(1, '#232b30'); bx.fillStyle = gr; bx.fillRect(M, M, w - 2 * M, h - 2 * M); for (let i = 0; i < 620; i++){ bx.fillStyle = R() < .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.07)'; bx.fillRect(M + (R() * 1.3 - .3) * w, M + R() * (h - 2 * M), w * (.1 + R() * .5), .7); } bx.globalCompositeOperation = 'destination-in'; bx.fillRect(M, M, w - 2 * M, h - 2 * M); }
    const reset = () => { px.save(); px.setTransform(1, 0, 0, 1, 0, 0); px.globalCompositeOperation = 'copy'; px.drawImage(base, 0, 0); px.restore(); cs.forEach(c => { c.i = 0; c.done = 0; c.img = null; }); }; reset();
    const idx = (c, u) => { let a = 0, b = c.tm.length - 1; while (a < b){ const m = (a + b + 1) >> 1; c.tm[m] <= u ? a = m : b = m - 1; } return a; }, at = (c, u) => { const i = Math.min(idx(c, u), c.pts.length - 2), f = inv(c.tm[i], c.tm[i + 1], u); return [lerp(c.pts[i][0], c.pts[i + 1][0], f), lerp(c.pts[i][1], c.pts[i + 1][1], f), i]; };
    const head = (u) => { for (const c of cs){ if (u < c.j1){ const s = go(u, c.j0, c.j1, .5, .4), q = clamp((u - c.j0) / (c.j1 - c.j0)); return { x:lerp(c.from[0], c.pts[0][0], s), y:lerp(c.from[1], c.pts[0][1], s), z:Math.sin(PI * q), on:0 }; } if (u < c.t0) return { x:c.pts[0][0], y:c.pts[0][1], z:0, on:2, c }; if (u < c.t1 + .06){ const p = at(c, u); return { x:p[0], y:p[1], z:0, on:u < c.t1 ? 1 : 0, c, i:p[2] }; } } const s = go(u, END, END + .7); return { x:lerp(pen[0], w * .5, s), y:lerp(pen[1], -40, s), z:s, on:0 }; };
    const sp = [], rs = MX.rng(9); let cyc = 0;
    S.sim = (dt, t) => { const u = t % DUR, H = head(u); for (let i = sp.length - 1; i >= 0; i--){ const s = sp[i]; s.a += dt; if (s.a > s.l){ sp.splice(i, 1); continue; } const f = Math.exp(-3.2 * dt); s.vx *= f; s.vy = s.vy * f; s.x += s.vx * dt; s.y += s.vy * dt; }
      if (H.on){ let dx = 0, dy = 0; if (H.on === 1){ const a = H.c.pts[Math.max(0, H.i - 2)], b = H.c.pts[Math.min(H.c.pts.length - 1, H.i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; dx = -(b[0] - a[0]) / l; dy = -(b[1] - a[1]) / l; } const n = H.on === 2 ? 5 : 3; for (let i = 0; i < n; i++){ const a = H.on === 2 ? rs() * TAU : Math.atan2(dy, dx) + (rs() - .5) * 1.5, v = (90 + rs() * 260) * k; sp.push({ x:H.x, y:H.y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, a:0, l:.12 + rs() * .32 }); } } };
    S.frame = (dt, t) => {
      const u = t % DUR, cc = Math.floor(t / DUR); if (cc !== cyc){ cyc = cc; reset(); }
      // 切り進めた分だけ鋼板を抜く
      for (const c of cs){ if (u < c.t0) break; const i = u >= c.t1 ? c.pts.length - 1 : idx(c, u); if (i > c.i){ px.globalCompositeOperation = 'destination-out'; px.lineWidth = 1.7 * Math.max(k, .8); px.lineCap = 'round'; px.beginPath(); for (let j = c.i; j <= i; j++) px.lineTo(...c.pts[j]); px.stroke(); c.i = i; } if (u >= c.t1 && !c.done){ c.done = 1; const [im, ix] = mkc(); ix.save(); ix.clip(c.path); ix.setTransform(1, 0, 0, 1, 0, 0); ix.drawImage(plate, 0, 0); ix.restore(); c.img = im; px.globalCompositeOperation = 'destination-out'; px.fill(c.path); } }
      const out = go(u, DUR - 1.1, DUR), sl = -out * (w + 20);
      // 下の明かりと受けの桟
      g.fillStyle = '#ffe3b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3c988'; for (let x = 10; x < w; x += 26 * k) g.fillRect(x, 0, 4, h);
      const drop = (c, q) => { const p = c.outer ? c.part.c : c.pts[0], e = c.outer ? 1 : 0; g.save(); g.translate(p[0], p[1] + q * 3); if (c.outer){ g.scale(1 - .045 * q, 1 - .045 * q); g.rotate(q * .02); } else { g.globalAlpha = 1 - q; g.scale(1 - .3 * q, 1 - .3 * q); } g.translate(-p[0], -p[1]); if (e){ g.save(); g.shadowColor = 'rgba(92,48,8,.55)'; g.shadowBlur = 9 * d; g.shadowOffsetY = 3 * d; g.drawImage(c.img, 0, 0, w, h); g.restore(); } else g.drawImage(c.img, 0, 0, w, h); g.restore(); };
      g.save(); g.translate(sl, 0); for (const c of cs) if (c.img){ const q = c.outer ? ease.outBack(inv(c.t1 + .05, c.t1 + .34, u), 2.2) : ease.inQuad(inv(c.t1, c.t1 + .3, u)); if (c.outer || q < 1) drop(c, q); }
      g.save(); g.shadowColor = 'rgba(80,40,0,.45)'; g.shadowBlur = 6 * d; g.shadowOffsetY = 2 * d; g.drawImage(plate, 0, 0, w, h); g.restore(); g.restore(); if (out > 0) g.drawImage(base, sl + w + 20, 0, w, h);
      // 切り口の熱：白 → 橙 → 赤 と冷める
      g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const c of cs) if (u > c.t0 && u < c.t1 + 1.5){ const b = Math.min(idx(c, u), c.pts.length - 1); for (let j = b; j > 0; j -= 2){ const a = u - c.tm[j]; if (a > 1.4) break; const q = a / 1.4, l = Math.pow(1 - q, 2); g.strokeStyle = `rgba(${Math.round(255 * Math.min(1, l * 2.2))},${Math.round(190 * l * l)},${Math.round(110 * l * l * l)},1)`; g.lineWidth = (1.6 + 2.6 * l * l) * k; g.beginPath(); g.moveTo(...c.pts[j]); g.lineTo(...c.pts[Math.max(0, j - 2)]); g.stroke(); } }
      const H = head(u); for (const s of sp){ const q = 1 - s.a / s.l; g.strokeStyle = `rgba(255,${Math.round(120 + 120 * q)},${Math.round(30 + 120 * q * q)},${q})`; g.lineWidth = 1.5 * k; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * .028, s.y - s.vy * .028); g.stroke(); }
      if (H.on){ const r = (H.on === 2 ? 44 : 30) * k, gr = g.createRadialGradient(H.x, H.y, 0, H.x, H.y, r); gr.addColorStop(0, 'rgba(255,244,214,1)'); gr.addColorStop(.12, 'rgba(255,196,96,.75)'); gr.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = gr; g.fillRect(H.x - r, H.y - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over';
      // 頭と横げた。持ち上がるほど大きく、影は遠くなる
      const z = H.z, hx = H.x + 25 * k, hy = H.y - 25 * k - z * 7 * k, sc2 = 1 + z * .1; g.save(); g.fillStyle = 'rgba(0,0,0,.26)'; g.fillRect(hx + 15 * k + 9, 0, 21 * k, h); g.fillStyle = '#f2efe8'; g.fillRect(hx + 15 * k, 0, 21 * k, h); g.fillStyle = '#d3cec2'; g.fillRect(hx + 30 * k, 0, 6 * k, h); g.fillStyle = '#c23b22'; g.fillRect(hx + 15 * k, 0, 3 * k, h);
      g.save(); g.translate(5 + z * 10, 7 + z * 14); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(hx, hy, 13 * k * sc2, 0, TAU); g.fill(); g.beginPath(); g.moveTo(H.x, H.y - z * 7 * k); g.lineTo(hx - 8 * k, hy - 5 * k); g.lineTo(hx + 5 * k, hy + 8 * k); g.fill(); g.restore();
      g.fillStyle = '#c98a4a'; g.beginPath(); g.moveTo(H.x + 2, H.y - 2 - z * 7 * k); g.lineTo(hx - 9 * k, hy - 4 * k); g.lineTo(hx + 4 * k, hy + 9 * k); g.fill(); g.fillStyle = '#f2efe8'; g.fillRect(hx, hy - 9 * k, 22 * k, 18 * k); g.beginPath(); g.arc(hx, hy, 13 * k * sc2, 0, TAU); g.fill(); g.fillStyle = '#c23b22'; g.beginPath(); g.arc(hx, hy, 8 * k * sc2, 0, TAU); g.fill(); g.fillStyle = '#f2efe8'; g.beginPath(); g.arc(hx, hy, 4.4 * k * sc2, 0, TAU); g.fill(); g.restore();
    };
  }, { bg:'#ffe3b0', still:9.4, label:'レーザーの頭が鋼板をなぞり、魚・いちょう・鳥の形を順に切り抜いていく' }),
  recipe:[['速さ','まっすぐで最大 毎秒 165px、角では 24px まで落とす。加速は 毎秒毎秒 620px'], ['順番','内側の穴 → 外形。切り込みは捨てる側から入る（穴は内側 4px・外形は外側 11px）'], ['冷める色','1.4秒で 白 → 橙 → 赤 → 消える'], ['次の場所へ','頭を持ち上げて跳ぶ（.16秒 ＋ 距離 ÷ 毎秒 900px）。着いてから .14秒で穴をあける'], ['切れたとき','.29秒で 4.5% 小さく沈み、少し行き過ぎて戻る']],
  reduce:'2つ目の形を切っている途中の1枚で止めます。',
  prompt:'Canvas 2D で、レーザーが鋼板から形を切り抜く様子を真上から見た見本を作ってください。\n・鋼板は暗い青灰（#46525a → #232b30）で、横に細かいはけ目。その下に、あんず色の明かり（#ffe3b0）がある。切れた線と穴から、この明かりが見える。\n・切る形は、うろこの穴がある魚、葉脈の穴があるいちょう、羽の穴がある鳥の3つ。どの形も、内側の穴を全部切ってから外形を切る。切り込みは、捨てる側の少し離れた点から入る。\n・速さは一定にしない。線を1.6pxごとの点に分け、曲がりのきつい所ほど上限を下げ（最大 毎秒 165px、角 24px）、前からと後ろからの2回、加速の限り（620px/秒²）でならす。\n・切り口は 1.4秒かけて 白 → 橙 → 赤 と冷める。火花は進む向きの反対へ、0.1〜0.4秒で消える短い線で出す。\n・外形が切れた瞬間、その形だけ 0.29秒で 4.5% 小さく沈み、影が付く。穴のくずは下へ落ちて消える。\n・次の場所へは、頭を持ち上げて弧で跳ぶ（影が離れる）。頭は白と朱色、細い横げたが一緒に動く。\n・全部切れたら 1.7秒見せ、鋼板が左へすべって次の板に替わる。',
  code:'// 角で遅くなる速さ：曲がりの半径 r から上限を決め、前後からならす\nv[i] = Math.min(vMax, Math.sqrt(accel * r[i]) * .62);\nfor (let i = 1; i < n; i++)      v[i] = Math.min(v[i], Math.sqrt(v[i-1]**2 + 2*accel*ds));\nfor (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i+1]**2 + 2*accel*ds));\n\n// 通った線だけ鋼板を消す（下の明かりが見える）\nplate.globalCompositeOperation = "destination-out";\nplate.stroke(newSegment);' });

const head = [
  ['待つ・合わせる・受け渡す', '1台だけが速くても、工場は速くなりません。<b>相手の時刻に合わせて、待つか、少し速さを変える</b>。その「間」が見える見本です。'],
  ['速くて、ぴたりと止まる', '急に動いて急に止まると、先端が揺れ残ります。<b>加速そのものをなだらかに変える「S字」</b>にすると、速いのに静かに止まります。'],
  ['重ねて作る・踏みとどまる', '同じ動作を少しずつずらして重ねると、布や絵になります。最後は、くずれた動きを元に戻すロボットです。'],
];
TABS.push({ id:'factory', label:'工場とロボット', icon:'🦾', intro:'<b>正確さ・くり返し・同期</b>の動きを集めました。どの見本も、逆運動学やベルトの速さから計算しています。「待つ → 合わせる → 渡す」の順番と、S字の加減速を見てください。',
  sections:head.map(([title, desc], k) => ({ title, note:desc, layout:'cards lg', items:I.filter(x => x.sec === k).map(({ sec, ...x }) => x) })).filter(s => s.items.length) });
})();
