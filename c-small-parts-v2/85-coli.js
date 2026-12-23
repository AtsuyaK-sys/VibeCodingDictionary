/* ---- 大腸菌：べん毛の束と、向き変え ---- */
function coli(S, C){
  const { T, w, h } = S, nar = w < 600, N = 5, NP = 68, NS = 7, LEN = 4.7, V0 = 3.2, PIT = 2.5, AMP = .26, TUM = 1.4, R = rng(21), VIO = new T.Color(0x3d3590), ORG = new T.Color(0xf4581c), GOLD = 0xe2a20c; S.sun.castShadow = false;
  const root = S.group(), glass = new T.MeshPhysicalMaterial({ color:0x37b3ac, roughness:.16, clearcoat:1, transparent:true, opacity:.5, depthWrite:false }), skin = new T.CapsuleGeometry(.42, 1.25, 16, 40); skin.rotateZ(-PI / 2); const cell = S.add(skin, glass, root); cell.renderOrder = 3;
  // 体の中：糸のかたまりと、小さな粒
  { const c = new T.CatmullRomCurve3([...Array(26)].map(() => new T.Vector3((R() - .5) * 1.15, (R() - .5) * .36, (R() - .5) * .36))); S.add(new T.TubeGeometry(c, 260, .024, 6), S.mat(0x0d5f66, .5), root); for (let i = 0; i < 34; i++){ const a = R() * TAU, r = .1 + R() * .2, m = S.add(new T.SphereGeometry(.022 + R() * .022, 10, 8), S.mat(0xf6fbf4, .4), root); m.position.set((R() - .5) * 1.5, Math.cos(a) * r, Math.sin(a) * r); } }
  // べん毛：毎コマ、らせんの点から管を作り直す
  const fil = [...Array(N)].map((_, i) => { const g = new T.BufferGeometry(), P = new Float32Array(NP * NS * 3), Q = new Float32Array(NP * NS * 3), ix = []; for (let a = 0; a < NP - 1; a++) for (let b = 0; b < NS; b++){ const c = (b + 1) % NS, p = a * NS + b, q = a * NS + c, r = p + NS, s = q + NS; ix.push(p, q, r, q, s, r); } g.setIndex(ix); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); const mat = new T.MeshStandardMaterial({ color:0x3d3590, roughness:.35, side:T.DoubleSide }), m = S.add(g, mat, root); m.castShadow = m.receiveShadow = false; m.frustumCulled = false; const hub = S.add(new T.SphereGeometry(.062, 14, 10), mat, root); return { g, P, Q, mat, hub, x:[.42, .1, -.2, -.46, .26][i], a:i / N * TAU + .3, ph:0, w:0, wt:0, rev:0 }; });
  // エサの粒と、通った道
  const FN = 420, food = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), S.mat(GOLD, .35), FN), TN = 260, path = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({ roughness:.5 }), TN); for (const m of [food, path]){ m.frustumCulled = false; S.scene.add(m); } const M4 = new T.Matrix4(), cT = new T.Color(0x8d86bd), hash = (a, b, k) => { const s = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  let pos = [0, 0, 0], hd = 2.5, hp = 0, fromH = 2.5, toH = 2.5, fromP = 0, toP = 0, st = 0, u = 0, run = 1.5, lag = 2.5, spd = V0, com = 0, body = 0, F = [21, 9], O = [0, 0], trail = [], turns = [], acc = 0, deg = 0, who = 0, first = true, T0 = 0;
  const good = () => { const dx = F[0] - pos[0], dy = F[1] - pos[1], L = Math.hypot(dx, dy); return (Math.cos(hd) * dx + Math.sin(hd) * dy) / L; };
  S.sim = (dt) => {
    T0 += dt; u += dt; const sense = (C.st ? C.st.s : 100) / 100;
    if (st === 0){ if (u >= run){ st = 1; u = 0; deg = first ? 84 : Math.round(clamp(70 + (R() + R() + R() - 1.5) * 52, 22, 130)); const sg = first ? -1 : R() < .5 ? -1 : 1; first = false; fromH = hd; toH = hd + sg * deg * PI / 180; fromP = hp; toP = (clamp(-pos[2] * .25 + (R() - .5) * .5, -.45, .45)) * .45; who = fil.reduce((m, f, i) => -sg * Math.cos(f.a + body) > -sg * Math.cos(fil[m].a + body) ? i : m, 0); turns.push([pos[0], pos[1]]); if (turns.length > 40) turns.shift(); } }
    else if (u >= TUM){ st = 0; u = 0; hd = toH; hp = toP; const g = good(); run = lerp(1.7, g > 0 ? 1.7 + 2.3 * g : 1.1, sense); }
    if (st === 1){ const k = ease.inOutCubic(inv(.22, 1, u / TUM)); hd = lerp(fromH, toH, k); hp = lerp(fromP, toP, k); }
    spd = MX.damp(spd, st ? 0 : V0, st ? 9 : 4, dt); lag += Math.atan2(Math.sin(hd - lag), Math.cos(hd - lag)) * (1 - Math.exp(-4.5 * dt));
    const c = Math.cos(hp), v = [Math.cos(hd) * c * spd, Math.sin(hd) * c * spd, Math.sin(hp) * spd]; pos = pos.map((x, i) => x + v[i] * dt); acc += spd * dt; if (acc > .42){ acc = 0; trail.push([...pos, 0]); if (trail.length > TN - 40) trail.shift(); }
    if (Math.hypot(F[0] - pos[0], F[1] - pos[1]) < 3.4){ const a = hd + (R() < .5 ? -1 : 1) * (1.6 + R()); F = [pos[0] + Math.cos(a) * 22, pos[1] + Math.sin(a) * 22]; }
    com += TAU * 1.15 * dt; body += TAU * .16 * dt;
    fil.forEach((f, i) => { const rv = st === 1 && i === who && u < TUM * .72; f.rev = MX.damp(f.rev, rv ? 1 : 0, 11, dt); f.wt = st === 1 && u < TUM * .72 ? (i === who ? 1 : .5 + .1 * ((i * 2) % 5)) : 0; f.w = MX.damp(f.w, f.wt, f.wt ? 7 : 3.4, dt); f.ph += TAU * (rv ? -1.15 : 1.15) * dt; if (!rv) f.ph += Math.atan2(Math.sin(com - f.ph), Math.cos(com - f.ph)) * (1 - Math.exp(-3 * dt)); });
    const lead = nar ? 1.7 : 2.3, tx = pos[0] - Math.cos(hd) * lead, ty = pos[1] - Math.sin(hd) * lead; O[0] = MX.damp(O[0], tx, 6, dt); O[1] = MX.damp(O[1], ty, 6, dt);
  };
  O = [pos[0] - Math.cos(hd), pos[1] - Math.sin(hd)]; for (let i = 0; i < 60; i++) S.sim(1 / 60);
  const p = [0, 0, 0], ax = new T.Vector3(), ay = new T.Vector3(), az = new T.Vector3(), B = new T.Matrix4(), pts = new Float32Array(NP * 3);
  S.frame = () => {
    // 体の向き。体の長い軸を +x に合わせる
    ax.set(Math.cos(hd) * Math.cos(hp), Math.sin(hd) * Math.cos(hp), Math.sin(hp)); az.set(0, 0, 1); ay.crossVectors(az, ax).normalize(); az.crossVectors(ax, ay); B.makeBasis(ax, ay, az); root.quaternion.setFromRotationMatrix(B); root.position.set(pos[0] - O[0], pos[1] - O[1], pos[2]); cell.rotation.x = body;
    const bend = clamp(Math.atan2(Math.sin(lag - hd), Math.cos(lag - hd)), -1.3, 1.3);
    for (const f of fil){
      const an = f.a + body, ca = Math.cos(an), sa = Math.sin(an), k0 = TAU / lerp(PIT, 1.5, f.rev), A = lerp(AMP, .3, f.rev);
      for (let j = 0; j < NP; j++){
        const s = j / (NP - 1) * LEN, x = f.x - s, q = smooth(-.75, -2.5, x), r = lerp(.43 + .1 * smooth(0, .3, s), .018, q), am = A * smooth(.15, 2.1, s), g = f.ph + k0 * x;
        // 束の中：体にそって後ろへ回り、1本の軸にまとまる
        let X = x, Y = ca * r, Z = sa * r; const b = bend * smooth(.6, 4.5, s), cb = Math.cos(b), sb = Math.sin(b), x0 = X + .8; X = x0 * cb - Y * sb - .8; Y = x0 * sb + Y * cb;
        // ほどけた時：付け根から外へ開く。付け根に近い所から先に開く
        const e = f.w * lerp(1, smooth(0, 1, f.w * 1.6 - s * .1), .6), o = s * .8, ux = f.x - o * .52 - .035 * s * s * .5, ur = .43 + o * .82 - .028 * s * s; X = lerp(X, ux, e); Y = lerp(Y, ca * ur, e); Z = lerp(Z, sa * ur, e);
        // らせんの回り（左巻き）。開いた時は、外向きの軸のまわりに回す
        const cy = Math.cos(g) * am, cz = -Math.sin(g) * am; X += cy * e * .78 * 1; Y += cy * lerp(1, ca * .5, e) - sa * cz * e; Z += cz * lerp(1, 0, e) + cy * sa * .5 * e + ca * cz * e; pts[j * 3] = X; pts[j * 3 + 1] = Y; pts[j * 3 + 2] = Z;
      }
      let nx = 0, ny = ca, nz = sa; for (let j = 0; j < NP; j++){ const a = Math.max(0, j - 1) * 3, b = Math.min(NP - 1, j + 1) * 3; let tx = pts[b] - pts[a], ty = pts[b + 1] - pts[a + 1], tz = pts[b + 2] - pts[a + 2], L = Math.hypot(tx, ty, tz) || 1; tx /= L; ty /= L; tz /= L; const d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L; const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx, rr = lerp(.05, .072, f.rev) * (1 - .4 * j / NP); for (let m = 0; m < NS; m++){ const c = Math.cos(m / NS * TAU), n = Math.sin(m / NS * TAU), vx = nx * c + bx * n, vy = ny * c + by * n, vz = nz * c + bz * n, i = (j * NS + m) * 3; f.Q[i] = vx; f.Q[i + 1] = vy; f.Q[i + 2] = vz; f.P[i] = pts[j * 3] + vx * rr; f.P[i + 1] = pts[j * 3 + 1] + vy * rr; f.P[i + 2] = pts[j * 3 + 2] + vz * rr; } }
      f.g.attributes.position.needsUpdate = f.g.attributes.normal.needsUpdate = true; f.mat.color.copy(VIO).lerp(ORG, f.rev); f.hub.position.set(f.x, ca * .43, sa * .43);
    }
    // エサ：濃い所ほど粒が多い
    let n = 0; const HX = nar ? 7 : 11, HY = nar ? 10 : 7, st2 = .8, x0 = Math.floor((O[0] - HX) / st2), y0 = Math.floor((O[1] - HY) / st2); for (let a = 0; a <= HX * 2 / st2; a++) for (let b = 0; b <= HY * 2 / st2; b++){ const i = x0 + a, j = y0 + b, X = (i + hash(i, j, 1)) * st2, Y = (j + hash(i, j, 2)) * st2, d = Math.hypot(X - F[0], Y - F[1]); if (n < FN && hash(i, j, 3) < .05 + .95 * Math.exp(-d * d / 150)){ const r = .035 + .06 * hash(i, j, 4); M4.makeScale(r, r, r).setPosition(X - O[0], Y - O[1], -1.6 - hash(i, j, 5) * 2.2); food.setMatrixAt(n++, M4); } } food.count = n; food.instanceMatrix.needsUpdate = true;
    n = 0; for (const q of trail){ const r = .045; M4.makeScale(r, r, r).setPosition(q[0] - O[0], q[1] - O[1], q[2] - .5); path.setMatrixAt(n, M4); path.setColorAt(n++, cT); } for (const q of turns){ const r = .12; M4.makeScale(r, r, r).setPosition(q[0] - O[0], q[1] - O[1], -.6); path.setMatrixAt(n, M4); path.setColorAt(n++, ORG); } path.count = n; path.instanceMatrix.needsUpdate = true; if (path.instanceColor) path.instanceColor.needsUpdate = true;
  };
  // 右下の小さな地図：全体の道すじ
  S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); const fs = nar ? 12 : 13, tum = st === 1; say(c, tum ? nar ? `1本が逆回り → ほどけて ${deg}° 曲がる` : `1本が逆に回る → 束がほどけて ${deg}° 向きが変わる` : nar ? '5本が束になり、まっすぐ進む' : '5本が同じ向きに回る → 1つの束になって、まっすぐ進む', '#fff', tum ? '#c03c08' : '#3d3590', 12, 12, fs);
    const ms = nar ? 108 : 150, mx = w - ms - 12, my = h - ms - 12, P = [...trail, [...pos], [F[0], F[1]]], a = P.reduce((m, q) => [Math.min(m[0], q[0]), Math.min(m[1], q[1]), Math.max(m[2], q[0]), Math.max(m[3], q[1])], [1e9, 1e9, -1e9, -1e9]), z = (ms - 30) / Math.max(24, a[2] - a[0], a[3] - a[1]), cx = (a[0] + a[2]) / 2, cy = (a[1] + a[3]) / 2, at = (x, y) => [mx + ms / 2 + (x - cx) * z, my + ms / 2 - (y - cy) * z];
    c.fillStyle = 'rgba(255,255,255,.86)'; c.beginPath(); c.roundRect(mx, my, ms, ms, 6); c.fill(); c.save(); c.clip(); const f = at(F[0], F[1]); for (const [r, al] of [[15, .16], [10, .28], [5, .55], [2, .95]]){ c.fillStyle = `rgba(226,162,12,${al})`; c.beginPath(); c.arc(f[0], f[1], r * z, 0, TAU); c.fill(); } c.strokeStyle = '#3d3590'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.beginPath(); trail.forEach(q => c.lineTo(...at(q[0], q[1]))); c.lineTo(...at(pos[0], pos[1])); c.stroke(); c.fillStyle = '#f4581c'; const t0 = trail[0]; turns.forEach(q => { const e = at(q[0], q[1]); c.beginPath(); c.arc(e[0], e[1], 2.6, 0, TAU); c.fill(); }); const e = at(pos[0], pos[1]); c.fillStyle = '#12827d'; c.beginPath(); c.arc(e[0], e[1], 4.2, 0, TAU); c.fill(); c.restore(); c.fillStyle = '#3d3590'; c.font = `700 ${nar ? 13 : 15}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('通った道', mx + 7, my + 12); c.restore(); };
}
items.coli = (el) => { const nar = el.clientWidth < 600, C = {}, off = MX.view3(el, (S) => coli(S, C), { cls:'mx-c-small-coli', bg:'#ddd8ee', cam:nar ? [0, -4, 20] : [0, -3.2, 14], target:[0, 0, 0], fov:30, fit:nar ? .5 : 1.4, env:.75, sun:2.2, sunAt:[-4, 7, 8], orbit:false, still:1.05, label:'ガラスのような大腸菌。5本のらせんの毛が後ろで束になって進み、1本がオレンジ色になって逆に回ると束がほどけ、体の向きが変わる' }); C.st = MX.panel(el, [['s', 'エサのこさを感じる力', 0, 100, 10, 100, v => v + '%']]); return off; };

