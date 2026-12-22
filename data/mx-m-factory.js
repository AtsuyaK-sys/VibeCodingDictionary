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
    const lanes = [[0, .62, BL], [-.62, .4, K], [.62, .4, K]]; for (const [z, w, m] of lanes){ S.box3(4.6, .08, w, m, .035).position.set(0, BY - .04, z); for (const s of [-1, 1]) S.box3(4.62, .13, .035, FR, .01).position.set(0, BY - .055, z + s * (w / 2 + .02)); } for (const x of [-1.7, -.2, 1.3]) S.box3(.1, BY - .1, 1.6, FR, .02).position.set(x, (BY - .1) / 2, 0);
    const seam = many(S, new T.BoxGeometry(.012, .002, .6), S.mat(0x3b8d95, .7), 10);
    // 腕
    const arms = [PI / 2, PI / 2 + TAU / 3, PI / 2 + 2 * TAU / 3].map(phi => { const g = S.group(top); g.rotation.y = -phi; const m = S.cyl(.085, .3, K, 28, g); m.rotation.x = PI / 2; m.position.x = R - .03; const h = S.cyl(.055, .22, W, 24, g); h.rotation.x = PI / 2; h.position.x = R; const u = S.group(g); u.position.x = R; const bar = S.cyl(.03, La, W, 20, u, .042); bar.rotation.z = -PI / 2; bar.rotation.z = PI / 2; bar.position.x = La / 2; const c = S.cyl(.018, .2, M, 14, u); c.rotation.x = PI / 2; c.position.x = La; return { phi, u }; });
    const rods = many(S, new T.CylinderGeometry(.0105, .0105, 1, 10), S.mat(0x20262c, .35, .1), 6), balls = many(S, new T.SphereGeometry(.022, 16, 12), M, 12), eff = S.group(); S.cyl(.075, .03, W, 6, eff).position.y = .0; S.cyl(.03, .1, M, 20, eff).position.y = -.06; const cup = S.cyl(.055, .035, S.mat(0x2a3138, .8), 24, eff, .03); cup.position.y = -.125; for (let i = 0; i < 3; i++){ const c = S.cyl(.013, .19, M, 12, eff), a = PI / 2 + i * TAU / 3; c.rotation.set(PI / 2, 0, a, 'YXZ'); c.rotation.set(PI / 2, -a, 0, 'YXZ'); c.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); }
    const shaft = many(S, new T.CylinderGeometry(.014, .014, 1, 14), M, 2);
    // 菓子（マカロン）
    const N = 26, sh = lathe(S, [[0, .036], [.05, .034], [.078, .022], [.088, .006], [.085, 0], [.09, -.006], [.08, -.01], [0, -.01]], 32), fl = new T.CylinderGeometry(.076, .076, .022, 28); fl.translate(0, 0, 0);
    const mk = () => [PINK, GRN].map(m => ({ a:many(S, sh, m, N), b:many(S, sh, m, N), c:many(S, fl, CRM, N) })), cakes = mk(), rnd = MX.rng(12), info = [...Array(64)].map((_, i) => ({ z:(rnd() - .5) * .4, a:rnd() * TAU, k:i % 2 }));
    // 箱：4つ入り。中心の間隔 1.2、箱の中の間隔 .235
    const trays = []; for (let i = 0; i < 10; i++){ const g = S.group(); S.box3(1.0, .02, .28, BOX, .008, g).position.y = .01; for (const z of [-.14, .14]) S.box3(1.0, .07, .014, BOX, .005, g).position.set(0, .035, z); for (const x of [-.5, -.25, 0, .25, .5]) S.box3(.012, .07, .28, BOX, .004, g).position.set(x, .035, 0); trays.push(g); }
    const C = .84, PX = -.42, PY = CY - .105, HZ = CY - .085, TP = 1.2, TV = TP / (8 * C), slot = (j) => (j % 4 - 1.5) * .25;
    // i 番目の菓子は、時刻 i*C に x=PX へ来る。箱の列は、4個ごとに1箱進む
    const cakeX = (i, t) => PX + V * (t - i * C), trayX = (j, t) => .12 - TV * (t - j * 2 * C) * 0 + TV * (t - (Math.floor(j / 4) * 4 + 1.5) * 2 * C), placeX = (i, t) => { const j = Math.floor(i / 2); return trayX(j, t) + slot(3 - j % 4); };
    const zl = (k) => k ? .62 : -.62, LIFT = .2, up = BY + .042;
    const hand = (t) => { const i = Math.floor(t / C), u = t - i * C, a = info[i % 64], tp = .05, t1 = .4, t2 = .46;      // つかむ .05秒 → 運ぶ → 放す .06秒 → 戻る
      const A = (tt) => [cakeX(i, tt), up, a.z], B = (tt) => [placeX(i, tt), up + .02, zl(a.k)], nx = (tt) => [cakeX(i + 1, tt), up, info[(i + 1) % 64].z]; let p, q, s, l;
      if (u < tp){ p = A(t); return { p, hold:i }; } if (u < t1){ s = (u - tp) / (t1 - tp); p = A(t); q = B(t); } else if (u < t2) return { p:B(t), hold:u < t1 + .02 ? i : -1 }; else { s = (u - t2) / (C - t2); p = B(t); q = nx(t); }
      const h = go(s, .14, .86, .5, .4); l = LIFT * Math.min(go(s, 0, .42, .5, .4), go(1 - s, 0, .42, .5, .4)); return { p:p.map((v, k) => lerp(v, q[k], h) + (k === 1 ? l : 0)), hold:u < t1 ? i : -1, s:u < t1 ? h : -1 }; };
    const t00 = 24 * C;     // 箱がもう並んでいる所から始める
    S.frame = (dt, tt) => {
      const t = tt + t00, H = hand(t), [x, y, z] = H.p, ey = y + .1645; eff.position.set(x, ey, z); eff.rotation.y = 0;
      arms.forEach((o, i) => { const th = deltaAngle(x, ey - Y0, z, o.phi, R, r, La, Lb); o.u.rotation.z = -th; const c = Math.cos(o.phi), s = Math.sin(o.phi), kx = R + La * Math.cos(th), ky = Y0 - La * Math.sin(th); for (const [j, d] of [[0, -.085], [1, .085]]){ const a = [kx * c - d * s, ky, kx * s + d * c], b = [x + r * c - d * s, ey, z + r * s + d * c]; rods.rod(i * 2 + j, a, b); balls.put(i * 4 + j * 2, ...a); balls.put(i * 4 + j * 2 + 1, ...b); } });
      { const a = [0, Y0 + .1, 0], b = [x, ey, z], m = [lerp(0, x, .55), lerp(a[1], ey, .55), lerp(0, z, .55)]; shaft.rod(0, a, m, 1.5); shaft.rod(1, [0, 0, 0].map((_, k) => lerp(a[k], b[k], .3)), b); }
      for (let i = 0; i < 10; i++) seam.put(i, mod(i * .46 + V * t, 4.6) - 2.3, BY + .001, 0);
      const n = Math.floor(t / C), cnt = [0, 0]; for (let i = Math.max(0, n - 24); i < n + 7; i++){ const o = info[i % 64], done = i < n || (i === n && H.hold !== n && t - n * C > .2); let p, a = o.a; if (i === H.hold){ p = [x, y, z]; a = lerp(o.a, 0, H.s > 0 ? H.s : 0); } else if (done){ p = [placeX(i, t), up + .02, zl(o.k)]; a = 0; } else p = [cakeX(i, t), up, o.z]; if (Math.abs(p[0]) > 2.24) continue;
        const c = cakes[o.k], j = cnt[o.k]++; if (j < N){ c.a.put(j, p[0], p[1] - .012, p[2], 0, a); c.b.put(j, p[0], p[1] - .032, p[2], PI, a); c.c.put(j, p[0], p[1] - .022, p[2]); } }
      cakes.forEach((c, k) => { c.a.count = c.b.count = c.c.count = cnt[k]; });
      const b0 = Math.floor(n / 8); trays.forEach((g, i) => { const k = i % 2, q = b0 - 2 + (i >> 1), x = trayX(q * 4, t); g.position.set(x, BY, zl(k)); g.visible = q >= 0 && Math.abs(x) < 1.85; });
    };
  }, { cam:[2.5, 2.75, 3.9], target:[0, 1.32, -.02], fov:33, fit:1.25, floor:.2, shadow:4, sunAt:[3, 8, 4], bg:'linear-gradient(#f7e9dc, #fbf4ea 60%, #efe0d0)', still:.24, label:'白いデルタロボットが、流れてくる桃色と緑色の菓子を色ごとの箱に入れていく' }),
  recipe:[['時間','1個 0.84秒（つかむ .05・運ぶ .35・放す .06・戻る .38）。1分に約71個'], ['道筋','上へ 20cm の門形。上がる途中 14% で横移動を始め、角を丸くする'], ['追いかけ','菓子のベルト 毎秒 42cm。手先はつかむ間、同じ速さで一緒に動く'], ['腕','上の腕 52cm・下の棒 116cm・台の半径 30cm']],
  reduce:'菓子を1つ運んでいる途中の1枚で止めます。',
  prompt:'three.js で、天井づりのデルタロボットが菓子を仕分ける3D見本を作ってください。\n・背景は淡いあんず色、機械は白、中央のベルトは青緑（#1f6f78）、菓子は桃色（#e0607e）と抹茶色（#9fb65a）のマカロン。色はこれだけにする。\n・ロボットは120度ずつ3本の腕。上の腕 0.52、下は平行な2本の細い棒 1.16、台の半径 0.3、手先の半径 0.085。手先の位置を腕ごとの面に回し、「上の腕の先は円の上、そこから手先までは棒の長さ」の式で3つの角度を解く。手先の板は傾けない。\n・菓子は中央のベルトを毎秒 0.42 で流れ、横の位置はばらばら。左右のゆっくり動くベルトに4つ入りの白い箱が並ぶ。桃色は奥、抹茶色は手前の箱へ。\n・1個 0.84秒：つかむ0.05秒（菓子と同じ速さで動きながら）→ 運ぶ0.35秒 → 放す0.06秒（箱と同じ速さで動きながら）→ 戻る0.38秒。運ぶ道は高さ0.2の門形で、上がり切る前に横移動を始めて角を丸くする。上下も横もS字の加減速。\n・つかむ・放す相手は動いているので、毎フレーム「その時刻の菓子の位置」と「その時刻の箱のマスの位置」を求め、その2点の間を補間する。\n・動きを減らす設定では、菓子を運んでいる途中の1枚で止める。',
  code:'// 腕1本の角度（φ は腕の向き）\nconst u = x*cos(φ) + z*sin(φ) + r - R, w = -x*sin(φ) + z*cos(φ), d = -y;\nconst K = (u*u + w*w + d*d + a*a - b*b) / (2*a);\nconst θ = Math.atan2(d, u) - Math.acos(K / Math.hypot(u, d));\n\n// 動いている相手から、動いている相手へ\nconst from = cakeAt(t), to = trayAt(t);          // どちらも「今」の位置\nconst s = sCurve((k - .14) / .72);               // 横は少し遅れて始まる\nconst lift = .2 * Math.min(sCurve(k/.42), sCurve((1-k)/.42));' });

const head = [
  ['待つ・合わせる・受け渡す', '1台だけが速くても、工場は速くなりません。<b>相手の時刻に合わせて、待つか、少し速さを変える</b>。その「間」が見える見本です。'],
  ['速くて、ぴたりと止まる', '急に動いて急に止まると、先端が揺れ残ります。<b>加速そのものをなだらかに変える「S字」</b>にすると、速いのに静かに止まります。'],
  ['重ねて作る・踏みとどまる', '同じ動作を少しずつずらして重ねると、布や絵になります。最後は、くずれた動きを元に戻すロボットです。'],
];
TABS.push({ id:'factory', label:'工場とロボット', icon:'🦾', intro:'<b>正確さ・くり返し・同期</b>の動きを集めました。どの見本も、逆運動学やベルトの速さから計算しています。「待つ → 合わせる → 渡す」の順番と、S字の加減速を見てください。',
  sections:head.map(([title, desc], k) => ({ title, note:desc, layout:'cards lg', items:I.filter(x => x.sec === k).map(({ sec, ...x }) => x) })).filter(s => s.items.length) });
})();
