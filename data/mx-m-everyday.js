/* 機械の動き表現集 — 身近な機械（毎日使う道具の中のしくみ） */
(function(){
const { TAU, clamp, lerp, inv, mod, ease, track, Spring, rng, noise } = MX, PI = Math.PI;
const smooth = (a, b, v) => { const k = inv(a, b, v); return k * k * (3 - 2 * k); };
// 舞台の右下に置く、本物のボタン（キーボードでも押せる）。動きを減らす設定で止まっているときは、押すと動き出す
function btn(S, label, fn){
  const b = document.createElement('button'); b.type = 'button'; b.className = 'mx-m-everyday-btn'; b.textContent = label;
  b.addEventListener('pointerdown', e => e.stopPropagation());
  b.onclick = () => { const p = S.box.querySelector('.mx-play'); if (p && p.textContent[0] === '▶') p.click(); fn(); }; S.box.append(b); return b;
}
// 横にドラッグする見本：縦のスクロールは止めず、途中で指が取られたら離したことにする
function dragX(S){ S.box.style.touchAction = 'pan-y'; const up = () => { S.ptr.down = false; }; S.box.addEventListener('pointercancel', up); S.box.style.cursor = 'grab'; }
// 2点を結ぶ細い棒を、まとめて1回で描く（3D）
function rods(S, n, r, mat, parent, seg = 8){
  const { T } = S, m = new T.InstancedMesh(new T.CylinderGeometry(r, r, 1, seg), mat, n); m.castShadow = true; m.frustumCulled = false; (parent || S.scene).add(m);
  const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), s = new T.Vector3(), M = new T.Matrix4();
  return { m, set(i, ax, ay, az, bx, by, bz){ a.set(ax, ay, az); b.set(bx, by, bz); d.subVectors(b, a); const L = d.length() || 1e-6; q.setFromUnitVectors(up, d.divideScalar(L)); a.add(b).multiplyScalar(.5); s.set(1, L, 1); M.compose(a, q, s); m.setMatrixAt(i, M); }, done(){ m.instanceMatrix.needsUpdate = true; } };
}
// 筒の形（x 軸まわり）。両端の位置を角度の関数で決められるので、斜めの歯や溝がそのまま形になる。a0〜a1 で一部だけの筒（切断面つき）
function shell(T, ri, ro, xa, xb, o = {}){
  const seg = o.seg || 180, a0 = o.a0 ?? 0, a1 = o.a1 ?? TAU, p = [], tri = (A, B, C) => p.push(...A, ...B, ...C), quad = (A, B, C, D) => { tri(A, B, C); tri(A, C, D); }, V = (x, r, a) => [x, Math.cos(a) * r, Math.sin(a) * r];
  for (let i = 0; i < seg; i++){ const a = lerp(a0, a1, i / seg), b = lerp(a0, a1, (i + 1) / seg), e = 1e-4, l0 = xa(a + e), l1 = xa(b - e), h0 = xb(a + e), h1 = xb(b - e);
    quad(V(l0, ro, a), V(h0, ro, a), V(h1, ro, b), V(l1, ro, b)); quad(V(l0, ri, a), V(l1, ri, b), V(h1, ri, b), V(h0, ri, a)); quad(V(h0, ri, a), V(h1, ri, b), V(h1, ro, b), V(h0, ro, a)); quad(V(l0, ri, a), V(l0, ro, a), V(l1, ro, b), V(l1, ri, b));
    const n = xb(b + e), k = xa(b + e); if (Math.abs(n - h1) > .02) { quad(V(h1, ri, b), V(n, ri, b), V(n, ro, b), V(h1, ro, b)); quad(V(h1, ro, b), V(n, ro, b), V(n, ri, b), V(h1, ri, b)); } if (Math.abs(k - l1) > .02){ quad(V(l1, ri, b), V(k, ri, b), V(k, ro, b), V(l1, ro, b)); quad(V(l1, ro, b), V(k, ro, b), V(k, ri, b), V(l1, ri, b)); } }
  if (a1 - a0 < TAU - .01) for (const [a, f] of [[a0, 1], [a1, 0]]){ const A = V(xa(a), ri, a), B = V(xb(a), ri, a), C = V(xb(a), ro, a), D = V(xa(a), ro, a); f ? quad(A, B, C, D) : quad(D, C, B, A); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
const helix = (T, r, turns, wire, seg = 160) => { class H extends T.Curve { getPoint(t, v = new T.Vector3()){ const a = t * turns * TAU; return v.set(Math.cos(a) * r, t, Math.sin(a) * r); } } return new T.TubeGeometry(new H(), seg, wire, 7); };

/* ---- 傘 ---- */
function umbrella(S){
  const { T } = S, N = 8, M = 22, K = 12, L = 2.15, sJ = .98, cS = 1.02, HA = PI / N;
  const cloth = new T.MeshStandardMaterial({ color:0xdb9526, roughness:.82, side:T.DoubleSide, emissive:0xb8700c, emissiveIntensity:.1 }), steel = S.mat(0xc9ccd0, .25, .95), dark = S.mat(0x3a332d, .5, .3), wood = S.mat(0x7a4a2a, .48);
  const wall = new T.Mesh(new T.PlaneGeometry(40, 24), S.mat(0xe6ddd0, .95)); wall.position.set(0, 0, -2.6); wall.receiveShadow = true; S.scene.add(wall);
  const tilt = S.group(); tilt.position.set(-.15, 1.28, 0); tilt.rotation.set(-.62, 0, .3, 'ZXY'); const G = S.group(tilt);
  const cy = (r, y0, y1, m, r2) => { const c = S.cyl(r, y1 - y0, m, 24, G, r2); c.position.y = (y0 + y1) / 2; return c; };
  cy(.035, -3.05, .06, steel); cy(.045, .06, .34, dark, .02); cy(.13, .03, .075, cloth, .06); cy(.075, -.06, .02, dark); cy(.06, -3.35, -2.6, wood);
  class Hook extends T.Curve { getPoint(t, v = new T.Vector3()){ const a = -t * PI * 1.12; return v.set(-.27 + Math.cos(a) * .27, -3.34 + Math.sin(a) * .27, 0); } } S.add(new T.TubeGeometry(new Hook(), 40, .062, 14), wood, G); { const e = S.add(new T.SphereGeometry(.062, 14, 10), wood, G), p = new Hook().getPoint(1); e.position.copy(p); }
  const run = S.group(G); { const a = S.cyl(.075, .3, dark, 24, run); a.position.y = -.16; const b = S.cyl(.105, .06, dark, 24, run); b.position.y = 0; const c = S.cyl(.095, .05, dark, 24, run); c.position.y = -.31; }
  const ribs = rods(S, N * M, .013, steel, G, 6), stays = rods(S, N, .013, steel, G, 6), tips = [...Array(N)].map(() => S.add(new T.SphereGeometry(.028, 10, 8), dark, G)), joints = [...Array(N)].map(() => S.add(new T.SphereGeometry(.026, 8, 6), dark, G));
  // 布：8枚の三角。各枚の点を毎フレーム、親骨の形と布のあまりから決める
  const geo = new T.BufferGeometry(), pos = new Float32Array(N * (M + 1) * (K + 1) * 3), idx = []; geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  for (let i = 0; i < N; i++) for (let u = 0; u < M; u++) for (let v = 0; v < K; v++){ const a = i * (M + 1) * (K + 1) + u * (K + 1) + v, b = a + K + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } geo.setIndex(idx); const top = S.add(geo, cloth, G); top.frustumCulled = false;
  // 親骨の形：根元の角度と、布に引かれたしなり。o＝0 閉じ・1 開き
  const rib = (o) => { const t0 = lerp(.045, 1.5, o), b = .82 * smooth(.66, 1, o) * (o > 1 ? 1 + (o - 1) * 2.4 : 1), P = [[.06, 0]]; for (let i = 0; i < M; i++){ const th = t0 - b * Math.pow((i + .5) / M, 1.15), q = P[i]; P.push([q[0] + Math.sin(th) * L / M, q[1] - Math.cos(th) * L / M]); } return P; };
  const at = (P, u) => { const f = clamp(u) * M, i = Math.min(M - 1, Math.floor(f)); return [lerp(P[i][0], P[i + 1][0], f - i), lerp(P[i][1], P[i + 1][1], f - i)]; }, full = rib(1);
  // 雨のしずく：開き切った反動で飛ぶ
  const R = rng(4), drops = [...Array(30)].map(() => ({ p:new T.Vector3(0, -99, 0), v:new T.Vector3(), on:false })), dm = new T.InstancedMesh(new T.SphereGeometry(.036, 12, 8), S.mat(0x9fc3d6, .05, .1), 30); dm.frustumCulled = false; dm.castShadow = true; S.scene.add(dm); const m4 = new T.Matrix4();
  const sp = new Spring(0, 2.9, .24); let open = false, tt = 0, from = 0, o = 0, user = 0, flung = false;
  const flip = () => { open = !open; tt = 0; from = o; flung = false; }; btn(S, '開く・閉じる', () => { user = 6; flip(); });
  S.sim = (dt) => {
    tt += dt; user = Math.max(0, user - dt); if (!user && tt > (open ? 3.7 : 2.3)) flip(); if (S.t < .02) tt = 1.75;
    if (open){ if (tt < .95){ o = lerp(from, .8, ease.inOutQuad(tt / .95)); sp.x = o; sp.v = 1.1; sp.to = 1; } else { o = sp.step(dt); if (!flung && o > .985){ flung = true; S.scene.updateMatrixWorld(true); drops.forEach((d, i) => { const a = (Math.floor(R() * N) + .1 + R() * .8) / N * TAU, u = .8 + R() * .2, q = at(full, u); d.p.set(Math.cos(a) * q[0], q[1], Math.sin(a) * q[0]).applyMatrix4(G.matrixWorld); d.v.set(Math.cos(a) * (1.4 + R() * 1.6), .5 + R() * 1.4, Math.sin(a) * (1.4 + R() * 1.6)).transformDirection(G.matrixWorld).multiplyScalar(1.6 + R() * 1.7); d.on = true; d.s = .5 + R() * .9; }); } } }
    else { o = tt < .22 ? from - .05 * ease.outQuad(tt / .22) : lerp(from - .05, 0, ease.inOutCubic(inv(.22, 1.5, tt))); sp.x = o; sp.v = 0; }
    drops.forEach(d => { if (d.on){ d.v.y -= 7.5 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < -5) d.on = false; } });
  };
  S.frame = () => {
    const P = rib(o), J = at(P, sJ / L), yR = J[1] - Math.sqrt(Math.max(.0004, cS * cS - (J[0] - .08) ** 2)); run.position.y = yR;
    const wr = smooth(.3, .04, o), fl = sp.v * (open && tt > .95 ? .02 : 0);
    for (let i = 0; i < N; i++){ const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a); for (let k = 0; k < M; k++) ribs.set(i * M + k, c * P[k][0], P[k][1] - .012, s * P[k][0], c * P[k + 1][0], P[k + 1][1] - .012, s * P[k + 1][0]);
      stays.set(i, c * .08, yR, s * .08, c * J[0], J[1] - .02, s * J[0]); tips[i].position.set(c * P[M][0], P[M][1], s * P[M][0]); joints[i].position.set(c * J[0], J[1] - .02, s * J[0]); }
    ribs.done(); stays.done(); let n = 0;
    for (let i = 0; i < N; i++) for (let u = 0; u <= M; u++) for (let v = 0; v <= K; v++){
      const w = v / K, bow = Math.sin(PI * w), uu = u / M, q = at(P, uu * (1 - .055 * bow * uu)), r0 = q[0], full0 = at(full, uu)[0], half = full0 * Math.sin(HA), d = r0 * Math.sin(HA), h = Math.sqrt(Math.max(0, half * half - d * d)) * (1 - Math.abs(2 * w - 1) ** 1.6), loc = (w - .5) * 2 * HA;
      const chord = r0 * Math.cos(HA) / Math.cos(loc), ang = i / N * TAU + HA + loc + h * wr / (r0 + .2), r = chord + h * (1 - wr) * .62 + wr * (.03 + .035 * (h / (half + .01)) + .012 * Math.sin(uu * 7 + i)), y = q[1] - h * (1 - wr) * .34 + fl * bow * uu * Math.sin(uu * 5 + i) + .008;
      pos[n++] = Math.cos(ang) * r; pos[n++] = y; pos[n++] = Math.sin(ang) * r; }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    drops.forEach((d, i) => { m4.makeScale(d.s || 1, (d.s || 1) * 1.25, d.s || 1); if (d.on) m4.setPosition(d.p); else m4.setPosition(0, -99, 0); dm.setMatrixAt(i, m4); }); dm.instanceMatrix.needsUpdate = true;
  };
}

/* ---- ノック式ボールペン ---- */
function pen(S){
  const { T } = S, D = PI / 180, X0 = -.9, narrow = S.asp < 1.3;
  const G = S.group(); if (narrow) G.rotation.z = -.62; G.position.y = narrow ? .1 : 0;
  const saw = (a) => { const m = mod(a, 60); return 1 - (m === 0 ? 1 : m / 60); };
  const E = (a) => mod(a, 120) < 1e-6 ? 0 : .6 + .3 * saw(a), Tm = (a) => .3 * saw(a + 30);           // 外の筒のふち・ノック棒の歯（角度→前後の位置）
  const ivory = S.mat(0xf6efe2, .5, 0, { emissive:0xf6efe2, emissiveIntensity:.28 }), coral = S.mat(0xe2573f, .38), navy = S.mat(0x24405e, .36), steel = S.mat(0xd2d5d8, .2, .95), gold = S.mat(0xf2b632, .4), clear = new T.MeshStandardMaterial({ color:0x4fa79c, roughness:.12, metalness:0, transparent:true, opacity:.5, side:T.DoubleSide, depthWrite:false });
  const fix = (x) => () => x;
  S.add(shell(T, .55, .68, fix(-1.75), fix(2.9), { a0:125 * D, a1:318 * D, seg:90 }), ivory, G); S.add(shell(T, .5, .7, fix(-1.95), fix(-1.75)), steel, G); S.add(shell(T, .3, .69, fix(2.9), fix(3.02)), steel, G);
  { const c = S.add(new T.CylinderGeometry(.13, .66, 1.05, 48, 1, true), steel, G); c.rotation.z = -PI / 2; c.position.x = 3.545; c.material = new T.MeshStandardMaterial({ color:0xd2d5d8, roughness:.22, metalness:.95, side:T.DoubleSide }); }
  { const k = S.box3(2.3, .07, .26, steel, .03, G); k.position.set(-.45, .86, -.1); const j = S.box3(.16, .3, .26, steel, .03, G); j.position.set(-1.55, .76, -.1); }
  const sleeve = S.add(shell(T, .43, .5, fix(-1.8), (a) => { const d = a / D - 13; return X0 + (mod(d, 120) > 94 ? 0 : .6 + .3 * saw(d)); }, { seg:360 }), clear, G); sleeve.castShadow = false; sleeve.renderOrder = 2;
  { const p = []; for (let i = 0; i < 720; i++){ const d = i / 2 - 13 + .001, x = X0 + (mod(d, 120) > 94 ? 0 : .6 + .3 * saw(d)); p.push(new T.Vector3(x, Math.cos(i / 2 * D) * .5, Math.sin(i / 2 * D) * .5)); } class Edge extends T.Curve { getPoint(t, v = new T.Vector3()){ const f = mod(t, 1) * 720, i = Math.floor(f) % 720; return v.lerpVectors(p[i], p[(i + 1) % 720], f % 1); } } S.add(new T.TubeGeometry(new Edge(), 720, .016, 6, true), S.mat(0x1f5f58, .5), G); }
  const knock = S.group(G); S.add(shell(T, .16, .4, fix(-3.0), (a) => X0 + Tm(a / D), { seg:360 }), coral, knock); { const b = S.add(new T.SphereGeometry(.4, 32, 16, 0, TAU, 0, PI / 2), coral, knock); b.rotation.z = PI / 2; b.scale.y = .45; b.position.x = -3.0; }
  const rot = S.group(G); S.add(shell(T, .16, .4, (a) => X0 + .3 * saw(a / D), fix(.42), { seg:360 }), navy, rot);
  for (let i = 0; i < 3; i++) S.add(shell(T, .39, .495, (a) => X0 + (13 - (a / D - i * 120)) * .005, fix(.3), { a0:(i * 120 - 13) * D, a1:(i * 120 + 13) * D, seg:14 }), gold, rot);
  const ref = S.group(G); { const a = S.cyl(.2, 2.95, S.mat(0xe9f0ef, .3), 28, ref); a.rotation.z = PI / 2; a.position.x = 1.75; const f = S.cyl(.42, .09, steel, 32, ref); f.rotation.z = PI / 2; f.position.x = .47; const b = S.cyl(.19, .7, steel, 28, ref, .1); b.rotation.z = -PI / 2; b.position.x = 3.5; const c = S.cyl(.1, .3, steel, 20, ref, .035); c.rotation.z = -PI / 2; c.position.x = 3.98; const k = S.cyl(.205, 1.75, navy, 28, ref); k.rotation.z = PI / 2; k.position.x = 2.2; }
  const spring = S.add(helix(T, .34, 9, .026), steel, G); spring.rotation.z = -PI / 2;
  let ps = 0, d = 0, pl = -.15, tt = .9, user = 0; const press = () => { tt = 0; }; btn(S, 'カチッと押す', () => { user = 5; press(); });
  S.sim = (dt) => {
    tt += dt; user = Math.max(0, user - dt); if (!user && tt > 2.5) press();
    pl = track([[0, -.15], [.55, .95, ease.inOutQuad], [.78, .95], [1.2, -.15, ease.inOutCubic]], tt);
    // しくみ：回転子は、筒のふちとノック棒の歯のうち高い方に押し返される。斜面の下り側が空いていれば、すべって回る
    const sup = (a) => Math.max(E(a), pl + Tm(a)); for (let i = 0; i < 8; i++){ const n = ps + 430 * dt / 8; const lim = Math.ceil((ps + 1e-4) / 30) * 30; const q = Math.min(n, lim); if (sup(ps + .01) <= Math.max(d, sup(ps)) + 1e-3 && (q === lim ? true : true)) ps = q; else break; if (Math.abs(ps - Math.round(ps / 30) * 30) < 1e-5) ps = Math.round(ps / 30) * 30; }
    d = Math.max(sup(ps), d - 9 * dt);
  };
  S.frame = () => { knock.position.x = pl; rot.position.x = d; rot.rotation.x = ps * D; ref.position.x = d; const x0 = .52 + d; spring.position.x = x0; spring.scale.y = 2.9 - x0; };
}

/* ---- 錠前 ---- */
function lock(S, ctl){
  const { T } = S, brass = S.mat(0xb98a3e, .32, .85), cut = S.mat(0xc8402e, .62), plugM = S.mat(0xd9b25f, .28, .8), pinK = S.mat(0xf0c56a, .25, .9), pinD = S.mat(0xeef1f3, .25, .5), nickel = S.mat(0xe3e6e6, .34, .55), steel = S.mat(0xd9dee2, .35, .5);
  const X = [-.86, -.43, 0, .43, .86], C = [-.02, -.14, .06, -.1, .02], BAD = [.08, -.06, -.12, .1, -.15], Ls = C.map(c => .5 - c), A = -1.3, B = 1.3, G = S.group(); G.position.set(.55, .95, 0);
  // 外の筒：奥の半分だけ。切った面は赤く塗る（教材の切断模型と同じ）
  const half = (r0, r1, mat, p, x0 = A, x1 = B) => S.add(shell(T, r0, r1, () => x0, () => x1, { a0:PI, a1:TAU, seg:60 }), mat, p);
  half(.505, .78, brass, G); S.box3(B - A, 1.2, .3, brass, .03, G).position.set(0, 1.2, -.16 - .02);
  const face = (x0, x1, y0, y1, mat, p, z = .001) => { const m = S.add(new T.BoxGeometry(x1 - x0, y1 - y0, .02), mat, p); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); return m; };
  const chans = (y0, y1, mat, p) => { let x = A; for (const c of [...X, null]){ const e = c === null ? B : c - .115; face(x, e, y0, y1, mat, p); if (c !== null) x = c + .115; } };
  chans(.505, 1.72, cut, G); face(A, B, 1.72, 1.8, cut, G); face(A, B, -.78, -.505, cut, G);
  const inner = S.mat(0x5c3a1c, .7, .4); for (const x of X){ const c = S.add(new T.CylinderGeometry(.115, .115, 1.215, 20, 1, true, PI / 2, PI), new T.MeshStandardMaterial({ color:0x6d4a22, roughness:.6, metalness:.5, side:T.DoubleSide }), G); c.position.set(x, 1.112, 0); }
  const plug = S.group(G); S.add(shell(T, .002, .497, () => A, () => B, { a0:PI, a1:TAU, seg:60 }), plugM, plug); S.add(shell(T, .1, .62, () => A - .12, () => A, { a0:PI, a1:TAU, seg:40 }), plugM, plug);
  const pf = S.mat(0xe8cd8d, .5, .35); chans(.2, .495, pf, plug); face(A, B, -.495, -.32, pf, plug); face(A, B, -.32, .2, inner, plug, -.03);
  const cam = S.group(plug); { const a = S.cyl(.2, .16, steel, 24, cam); a.rotation.z = PI / 2; a.position.x = B + .09; const b = S.box3(.13, .95, .3, steel, .05, cam); b.position.set(B + .2, -.38, 0); }
  // かぎ：山の高さは、切れこみの位置と深さから決まる
  const LEN = 2.5, xi = X.map(x => 1.14 - x), prof = (cs) => (k) => { if (k < 0) return -9; let y = Math.min(.2, -.3 + k * .95); for (let i = 0; i < 5; i++) y = Math.min(y, cs[i] + Math.max(0, Math.abs(k - xi[i]) - .035) * 1.05); return y; };
  const mkKey = (cs) => { const g = S.group(plug), s = new T.Shape(), f = prof(cs); s.moveTo(0, -.3); for (let k = 0; k <= LEN; k += .02) s.lineTo(-k, f(k)); s.lineTo(-LEN, .3); s.lineTo(-LEN - .12, .3); s.lineTo(-LEN - .12, -.34); s.lineTo(-LEN, -.34); s.lineTo(-LEN, -.3); const o = { depth:.1, bevelEnabled:true, bevelSize:.008, bevelThickness:.012, bevelSegments:1 }, a = new T.ExtrudeGeometry(s, o); a.translate(0, 0, -.05); S.add(a, nickel, g);
    const h = new T.Shape(); h.absellipse(-LEN - .68, 0, .64, .58, 0, TAU); const q = new T.Path(); q.absellipse(-LEN - 1.02, 0, .13, .13, 0, TAU, true); h.holes.push(q); const b = new T.ExtrudeGeometry(h, { depth:.12, bevelEnabled:true, bevelSize:.03, bevelThickness:.03, bevelSegments:3, curveSegments:40 }); b.translate(0, 0, -.06); S.add(b, nickel, g); return { g, f }; };
  const keys = [mkKey(C), mkKey(BAD)];
  const kp = X.map((x, i) => { const g = S.group(plug), a = S.cyl(.095, Ls[i] - .07, pinK, 24, g); a.position.y = .07 + (Ls[i] - .07) / 2; const b = S.cyl(.03, .07, pinK, 24, g, .095); b.position.y = .035; g.position.x = x; return g; });
  const dp = X.map(x => { const g = S.group(G), a = S.cyl(.095, .46, pinD, 24, g); a.position.y = .23; g.position.x = x; return g; }), sg = helix(T, .078, 7, .014, 110), sps = X.map(x => { const m = S.add(sg, steel, G); m.position.x = x; return m; });
  const DUR = 7.4; let wrong = 0, tt = 0, ins = 1, ang = 0, user = 0, px0 = 0, i0 = 1, held = false; dragX(S); S.box.addEventListener('pointerdown', () => { px0 = S.ptr.px; i0 = ins; held = true; });
  S.reset = () => { tt = 0; user = 0; };
  S.sim = (dt) => {
    const mode = ctl ? ctl().k : 0;
    if (S.ptr.down && held && Math.abs(S.ptr.px - px0) > 4) user = 2.5;
    if (user > 0){ if (!S.ptr.down){ user -= dt; held = false; if (user <= 0) tt = ins > .9 ? 4.6 : 0; } const w = i0 - (S.ptr.px - px0) / (S.w * .36); if (S.ptr.down){ const over = clamp(-w * 1.6); if (ang < .02) ins = clamp(w); const lim = wrong ? .06 : 1.42; if (ins < .01) ang += (Math.min(lim, over * 1.42) - ang) * Math.min(1, dt * 16); } else ang += (0 - ang) * Math.min(1, dt * 8); return; }
    tt += dt; if (tt > DUR){ tt = 0; if (mode === 0) wrong = 1 - wrong; } if (mode) wrong = mode - 1;
    ins = track([[0, 1], [.35, 1], [2.2, 0, ease.inOutSine], [5.35, 0], [6.9, 1, ease.inOutSine]], tt);
    ang = wrong ? track([[0, 0], [2.6, 0], [2.75, .065], [3.05, .02], [3.2, .07], [3.5, .02], [3.65, .07], [4.1, 0]], tt, ease.outQuad) : track([[0, 0], [2.55, 0], [3.35, 1.42, ease.inOutCubic], [4.2, 1.42], [4.85, 0, ease.inOutCubic]], tt);
  };
  S.frame = () => {
    const slide = ins * 2.75, tip = 1.14 - slide, K = keys[wrong]; keys.forEach((k, i) => { k.g.visible = i === wrong; k.g.position.x = tip; }); plug.rotation.x = ang;
    X.forEach((x, i) => { let y = -.2; for (let e = -.09; e <= .0901; e += .015) y = Math.max(y, K.f(tip - x + e) - Math.max(0, Math.abs(e) - .03) * 1.0); kp[i].position.y = y; const t = ang > .1 ? .5 : y + Ls[i]; dp[i].position.y = t; sps[i].position.y = t + .46; sps[i].scale.y = 1.71 - t - .46; });
  };
}


/* ---- 絞り羽根 ---- */
const STOPS = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16'];
function iris(S, ctl, setSlider){
  const { g, w, h } = S, nar = w < 560, N = 9, ri = .8, ww = .42, RP = 1.0, SPAN = 2.75;
  const R = nar ? Math.min(w * .3, h * .235) : Math.min(h * .36, w * .19), lx = nar ? w * .5 : w * .235, ly = nar ? h * .725 : h * .5;
  const pr = nar ? { x:w * .06, y:h * .05, w:w * .88, h:h * .4 } : { x:w * .47, y:h * .085, w:w * .485, h:h * .83 };
  // 開きの半径 a（0.8 が開放）から、羽根の回る角度を求める。穴は「9つの円の重なり」
  const angOf = (a) => 2 * Math.asin(clamp((ri - a) / (2 * RP), 0, 1)), ctr = (i, al) => { const p = i / N * TAU, px = Math.cos(p), py = Math.sin(p), c = Math.cos(al), s = Math.sin(al); return [px - (px * c - py * s), py - (px * s + py * c)]; };
  const hole = (al, n = 90) => { const C = [...Array(N)].map((_, i) => ctr(i, al)), P = []; for (let k = 0; k < n; k++){ const f = k / n * TAU, dx = Math.cos(f), dy = Math.sin(f); let m = 9; for (const [cx, cy] of C){ const b = dx * cx + dy * cy; m = Math.min(m, b + Math.sqrt(Math.max(0, b * b - (cx * cx + cy * cy) + ri * ri))); } P.push([dx * Math.max(.004, m), dy * Math.max(.004, m)]); } return P; };
  // 写真：夜の川辺の明かり。先に1枚描き、ぼけは縮めた絵を重ねて作る
  const rd = rng(21), pw = Math.round(pr.w), ph = Math.round(pr.h), mk = (a, b) => { const c = document.createElement('canvas'); c.width = Math.max(2, a); c.height = Math.max(2, b); return c; }, base = mk(pw, ph), q = base.getContext('2d');
  { const G = q.createLinearGradient(0, 0, 0, ph); G.addColorStop(0, '#1b2330'); G.addColorStop(.52, '#4a3a3a'); G.addColorStop(.6, '#7a4d38'); G.addColorStop(.62, '#1d2024'); G.addColorStop(1, '#14171b'); q.fillStyle = G; q.fillRect(0, 0, pw, ph);
    for (let i = 0, x = -10; x < pw + 20; i++){ const bw = ph * (.1 + rd() * .16), bh = ph * (.1 + rd() * .3); q.fillStyle = ['#20232b', '#292731', '#181c24'][i % 3]; q.fillRect(x, ph * .61 - bh, bw, bh); q.beginPath(); q.moveTo(x - 4, ph * .61 - bh); q.lineTo(x + bw / 2, ph * .61 - bh - ph * .05); q.lineTo(x + bw + 4, ph * .61 - bh); q.fill(); for (let a = x + 5; a < x + bw - 5; a += ph * .042) for (let b = ph * .61 - bh + 6; b < ph * .59; b += ph * .06) if (rd() < .42){ q.fillStyle = rd() < .7 ? '#e8a95c' : '#f3d59a'; q.fillRect(a, b, ph * .017, ph * .026); } x += bw + 3; } }
  const lv = [base]; for (let i = 1; i < 6; i++){ const c = mk(pw >> i, ph >> i), k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(lv[i - 1], 0, 0, c.width, c.height); lv.push(c); }
  const lamps = []; for (let i = 0; i < 15; i++){ const u = i / 14; lamps.push({ x:u, y:.2 + .16 * Math.sin(PI * mod(u * 2, 1)), c:'255,196,104', d:.8, s:1.1 }); } for (let i = 0; i < 20; i++) lamps.push({ x:rd(), y:.42 + rd() * .2, c:['255,138,72', '255,214,150', '196,222,214', '232,92,66'][i % 4], d:1, s:.75 + rd() * .4 });
  const auto = [[0, 0], [1, 0]]; let sp = new Spring(0, 7, .42), idx = 0, tt = .3, dir = 1, user = 0; sp.x = 0;
  S.set = (v) => { user = 4; sp.to = v; idx = Math.round(v); };
  S.box.style.touchAction = 'pan-y'; let d0 = null; S.box.addEventListener('pointerdown', () => { d0 = [S.ptr.px, sp.to]; });
  S.sim = (dt) => {
    if (S.ptr.down && d0 && Math.abs(S.ptr.px - d0[0]) > 5){ user = 3; const v = clamp(d0[1] + (S.ptr.px - d0[0]) / (S.w * .07), 0, 7); sp.to = Math.round(v); idx = sp.to; setSlider(sp.to); }
    if (user > 0){ user -= dt; tt = 0; } else { tt += dt; if (dir > 0 && tt > .52){ tt = 0; idx++; if (idx >= 7){ idx = 7; dir = -1; tt = -1.1; } sp.to = idx; setSlider(idx); } else if (dir < 0 && tt > .3){ idx = 0; dir = 1; sp.to = 0; tt = -1.5; setSlider(0); } }
    if (sp.to < sp.x - 1.5){ sp.hz = 1.5; sp.z = .95; } else { sp.hz = 7; sp.z = .42; } sp.step(dt);
  };
  const blade = (al, i) => { const [cx, cy] = ctr(i, al), a0 = i / N * TAU + al, m = (ri + ww / 2); g.beginPath(); g.arc(cx, cy, ri + ww, a0 - .16, a0 + SPAN - .25); const e = a0 + SPAN; g.quadraticCurveTo(cx + Math.cos(e) * (ri + ww * .9), cy + Math.sin(e) * (ri + ww * .9), cx + Math.cos(e) * (ri + .04), cy + Math.sin(e) * (ri + .04)); g.arc(cx, cy, ri, e, a0 - .1, true); g.closePath(); return [cx, cy, a0, m]; };
  S.frame = () => {
    const v = clamp(sp.x, -.05, 7.2), a = Math.min(.8, .8 * Math.pow(Math.SQRT1_2, v)), al = angOf(a), H = hole(al);
    // 机と写真
    const B = g.createLinearGradient(0, 0, w, h); B.addColorStop(0, '#3a332d'); B.addColorStop(1, '#241f1c'); g.fillStyle = B; g.fillRect(0, 0, w, h);
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 26; g.shadowOffsetY = 12; g.fillStyle = '#f3ece0'; const m = nar ? 7 : 11; g.fillRect(pr.x - m, pr.y - m, pr.w + 2 * m, pr.h + 2 * m); g.restore();
    g.save(); g.beginPath(); g.rect(pr.x, pr.y, pr.w, pr.h); g.clip(); g.translate(pr.x, pr.y);
    const bl = clamp(Math.log2(Math.max(1, a / .8 * ph * .11)), 0, 4.99), k0 = Math.floor(bl); g.imageSmoothingQuality = 'high'; g.drawImage(lv[k0], 0, 0, pr.w, pr.h); g.globalAlpha = bl - k0; g.drawImage(lv[k0 + 1], 0, 0, pr.w, pr.h); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
    for (const L of lamps){ const r = Math.max(ph * .0065, a / .8 * ph * .083 * L.d), x = L.x * pr.w, y = L.y * pr.h, al2 = clamp(.34 + (1 - a / .8) * .7), z = r / a; for (const [yy, f] of [[y, 1], [pr.h * 1.24 - y, .28]]){ g.fillStyle = `rgba(${L.c},${al2 * f})`; g.beginPath(); H.forEach(([px, py], i) => i ? g.lineTo(x + px * z, yy + py * z * (f < 1 ? 1.35 : 1)) : g.moveTo(x + px * z, yy + py * z * (f < 1 ? 1.35 : 1))); g.fill(); if (f === 1){ g.strokeStyle = `rgba(${L.c},${al2 * .55})`; g.lineWidth = 1.2; g.stroke(); } } }
    g.globalCompositeOperation = 'source-over';
    // 手前のガラスのびん（いつもピントが合っている）
    { const c = pr.w * (nar ? .74 : .68), b = pr.h * .955, s = pr.h; g.fillStyle = '#1b1412'; g.fillRect(0, b - s * .035, pr.w, s); g.fillStyle = '#4a3024'; g.fillRect(0, b - s * .035, pr.w, 2);
      const body = () => { g.beginPath(); g.moveTo(c - s * .035, b - s * .56); g.lineTo(c - s * .035, b - s * .42); g.bezierCurveTo(c - s * .04, b - s * .35, c - s * .115, b - s * .34, c - s * .115, b - s * .26); g.lineTo(c - s * .115, b - s * .03); g.quadraticCurveTo(c - s * .115, b, c - s * .09, b); g.lineTo(c + s * .09, b); g.quadraticCurveTo(c + s * .115, b, c + s * .115, b - s * .03); g.lineTo(c + s * .115, b - s * .26); g.bezierCurveTo(c + s * .115, b - s * .34, c + s * .04, b - s * .35, c + s * .035, b - s * .42); g.lineTo(c + s * .035, b - s * .56); g.closePath(); };
      const J = g.createLinearGradient(c - s * .115, 0, c + s * .115, 0); J.addColorStop(0, 'rgba(20,42,38,.92)'); J.addColorStop(.2, 'rgba(96,142,122,.62)'); J.addColorStop(.55, 'rgba(52,92,78,.55)'); J.addColorStop(1, 'rgba(12,28,26,.95)'); body(); g.fillStyle = J; g.fill(); g.strokeStyle = 'rgba(190,220,204,.5)'; g.lineWidth = 1.2; g.stroke();
      g.strokeStyle = 'rgba(236,246,238,.8)'; g.lineWidth = Math.max(1.6, s * .011); g.lineCap = 'round'; g.beginPath(); g.moveTo(c - s * .085, b - s * .25); g.lineTo(c - s * .085, b - s * .06); g.stroke(); g.beginPath(); g.moveTo(c - s * .018, b - s * .54); g.lineTo(c - s * .018, b - s * .43); g.stroke();
      g.strokeStyle = '#7d8c4a'; g.lineWidth = Math.max(1.6, s * .009); g.beginPath(); g.moveTo(c + s * .01, b - s * .1); g.quadraticCurveTo(c + s * .02, b - s * .55, c - s * .05, b - s * .74); g.stroke(); for (let i = 0; i < 7; i++){ const u = i / 6, x = c - s * .05 + s * .062 * u + 0, y = b - s * (.76 - .2 * u), sd = i % 2 ? 1 : -1, r = s * (.05 + u * .02); g.fillStyle = i ? '#93a558' : '#efe2c4'; g.beginPath(); g.ellipse(x + sd * r * .85, y, r, r * .36, sd * -.55, 0, TAU); g.fill(); } }
    g.restore();
    // レンズ：中の明かり → 羽根 → 真ちゅうの環
    g.translate(lx, ly); g.scale(R, R);
    g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.shadowOffsetY = 14; g.fillStyle = '#141414'; g.beginPath(); g.arc(0, 0, 1.33, 0, TAU); g.fill(); g.restore();
    { const C = g.createRadialGradient(-.2, -.25, .05, 0, 0, .95); C.addColorStop(0, '#fff3d6'); C.addColorStop(.55, '#f7c877'); C.addColorStop(1, '#c97d34'); g.fillStyle = C; g.beginPath(); g.arc(0, 0, .95, 0, TAU); g.fill(); }
    g.save(); g.beginPath(); g.arc(0, 0, 1.235, 0, TAU); g.clip();
    const seg = TAU / N; for (let k = 0; k < N; k++){ g.save(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1.4, k * seg - .012, (k + 1) * seg + .012); g.closePath(); g.clip();
      for (let j = 1; j <= N; j++){ const i = mod(k + j, N); if (mod(k - i, N) > 4 && mod(i - k, N) > 1) continue; const [cx, cy, a0] = blade(al, i); g.strokeStyle = 'rgba(0,0,0,.42)'; g.lineWidth = .05; g.stroke(); const f = a0 + 1.2, F = g.createLinearGradient(cx + Math.cos(a0) * ri, cy + Math.sin(a0) * ri, cx + Math.cos(a0 + 2.4) * ri, cy + Math.sin(a0 + 2.4) * ri), l = .5 + .5 * Math.cos(f + 2.1); const col = (t) => { const c = 34 + 66 * clamp(l * .75 + t); return `rgb(${c | 0},${c * 1.03 | 0},${c * 1.08 | 0})`; }; F.addColorStop(0, col(.02)); F.addColorStop(.45, col(.34)); F.addColorStop(1, col(-.05)); g.fillStyle = F; g.fill(); g.strokeStyle = 'rgba(214,224,232,.5)'; g.lineWidth = .009; g.stroke(); }
      g.restore(); }
    g.restore();
    // 外の環：羽根のピンが、環の溝を押されて動く
    const pinA = -.13, pinR = 1.13, pin = (i) => { const [cx, cy, a0] = [...ctr(i, al), i / N * TAU + al]; return [cx + Math.cos(a0 + pinA) * pinR, cy + Math.sin(a0 + pinA) * pinR]; }, p0 = pin(0), ringA = Math.atan2(p0[1], p0[0]) - 0;
    const BR = g.createLinearGradient(-1.3, -1.3, 1.3, 1.3); BR.addColorStop(0, '#f0cf86'); BR.addColorStop(.35, '#a9772c'); BR.addColorStop(.6, '#e0b662'); BR.addColorStop(1, '#6d4918');
    g.save(); g.rotate(ringA); g.beginPath(); g.arc(0, 0, 1.36, 0, TAU); g.arc(0, 0, 1.2, 0, TAU, true); g.fillStyle = BR; g.fill(); g.lineWidth = .012; g.strokeStyle = 'rgba(50,30,8,.7)'; g.stroke(); for (let i = 0; i < 72; i++){ g.rotate(TAU / 72); g.beginPath(); g.moveTo(1.3, 0); g.lineTo(1.36, 0); g.lineWidth = .028; g.strokeStyle = 'rgba(60,36,10,.55)'; g.stroke(); }
    for (let i = 0; i < N; i++){ g.fillStyle = BR; g.beginPath(); g.roundRect(1.0, -.075, .24, .15, .05); g.fill(); g.strokeStyle = 'rgba(50,30,8,.7)'; g.lineWidth = .01; g.stroke(); g.fillStyle = '#1b1712'; g.beginPath(); g.roundRect(1.04, -.034, .17, .068, .034); g.fill(); g.rotate(TAU / N); } g.beginPath(); g.moveTo(1.38, -.05); g.lineTo(1.38, .05); g.lineTo(1.62, .04); g.lineTo(1.62, -.04); g.closePath(); g.fillStyle = '#d9b065'; g.fill(); g.restore();
    for (let i = 0; i < N; i++){ const [x, y] = pin(i); g.fillStyle = '#f7e2b0'; g.beginPath(); g.arc(x, y, .032, 0, TAU); g.fill(); const f = i / N * TAU; g.fillStyle = '#0d0d0d'; g.beginPath(); g.arc(Math.cos(f) * RP, Math.sin(f) * RP, .036, 0, TAU); g.fill(); g.fillStyle = '#9aa2a8'; g.beginPath(); g.arc(Math.cos(f) * RP - .008, Math.sin(f) * RP - .008, .02, 0, TAU); g.fill(); }
  };
}

/* ---- エスカレーター（SVG） ---- */
function escalator(S){
  const { w, h, box } = S, NS = 'http://www.w3.org/2000/svg', nar = w < 560, K = nar ? Math.min(w / 4.5, h / 4.6) : Math.min(h / 4.15, w / 8), svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('class', 'mx-m-everyday-svg'); svg.setAttribute('aria-hidden', 'true'); S.cv.remove(); box.prepend(svg);
  const E = (n, a = {}, p = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
  const INK = '#17484a', PAPER = '#f4ead6', OR = '#ee6c3a', PALE = '#cfdccb', MID = '#7fa79b';
  // 前輪の道：下の平ら→30度→上の平ら→折り返し→裏側（単位は m。上が＋）
  const A30 = PI / 6, r = .78, W = w / K, Hm = h / K, rise = nar ? 1.35 : 1.75, run = rise / Math.tan(A30), flat = (W - run) / 2 - .62, x0 = .62, pts = [], arc = (cx, cy, rr, a, b, n) => { for (let i = 0; i <= n; i++){ const t = lerp(a, b, i / n); pts.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]); } };
  const tn = r * Math.tan(A30 / 2), xa = x0 + flat, xb = xa + run, RT = .34, gap = RT * 2;
  pts.push([x0, 0]); arc(xa - tn, r, r, -PI / 2, -PI / 2 + A30, 14); arc(xb + tn, rise - r, r, PI / 2 + A30, PI / 2, 14); arc(xb + flat, rise - RT, RT, PI / 2, -PI / 2, 22); { const g2 = r * .8; arc(xb + tn * .9 + .12, rise - gap - g2, g2, PI / 2, PI / 2 + A30, 12); arc(xa - tn * .9 + .12, g2 - gap, g2, -PI / 2 + A30, -PI / 2, 12); } arc(x0, -RT, RT, -PI / 2, -PI * 1.5, 22);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const LEN = cum[cum.length - 1];
  const at = (s) => { s = mod(s, LEN); let a = 0, b = cum.length - 1; while (b - a > 1){ const m = (a + b) >> 1; cum[m] <= s ? a = m : b = m; } const k = inv(cum[a], cum[b], s); return [lerp(pts[a][0], pts[b][0], k), lerp(pts[a][1], pts[b][1], k), Math.atan2(pts[b][1] - pts[a][1], pts[b][0] - pts[a][0])]; };
  const n = Math.round(LEN / .404), P = LEN / n, sTop = cum[30], sBot = (() => { let i = 53; return cum[i + 26]; })();
  // 段の向き：表では水平のまま。折り返しで逆さになり、裏では道にそって寝る
  const tilt = (s) => { s = mod(s, LEN); const d = at(s)[2]; if (s < sTop + .0) return 0; const u1 = inv(sTop, sTop + PI * RT, s), back = mod(d, TAU) - TAU; if (s < sBot) return lerp(0, -PI, smooth(0, 1, u1)) + (u1 >= 1 ? mod(d + PI + PI, TAU) - PI + 0 : 0); const u2 = inv(sBot, LEN, s); return lerp(-PI, -TAU, smooth(0, 1, u2)); };
  const OY = nar ? h * .83 : h * .86, X = (x) => x * K, Y = (y) => OY - (y + gap - .1) * K, path = (a) => 'M' + a.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L');
  const bz = [.33, -.19], trail = (s) => { const [x, y] = at(s), t = tilt(s), c = Math.cos(t), k = Math.sin(t); return [x - bz[0] * c - bz[1] * k, y - bz[0] * k + bz[1] * c]; };
  // 背景：版画のように、面と線だけで
  E('rect', { width:w, height:h, fill:PAPER }); const sunX = nar ? w * .27 : w * .2; E('circle', { cx:sunX, cy:h * (nar ? .2 : .3), r:h * (nar ? .1 : .17), fill:'#f3c9a0' });
  const floor = (a, b, y) => E('path', { d:`M${X(a)} ${Y(y)}H${X(b)}V${h}H${X(a)}Z`, fill:PALE }); const body = [...pts.slice(0, 31)].map(p => [p[0], p[1] - .02]);
  E('path', { d:`M0 ${Y(0)}L` + body.map(p => X(p[0]) + ' ' + Y(p[1])).join('L') + `L${w} ${Y(rise)}V${h}H0Z`, fill:PALE });
  E('path', { d:`M${X(x0 - RT - .16)} ${Y(-.02)}` + 'L' + body.map(p => X(p[0]) + ' ' + Y(p[1])).join('L') + `L${X(xb + flat + RT + .16)} ${Y(rise - .02)}V${Y(rise - gap - .3)}H${X(xb + tn + .1)}L${X(xa - tn + .25)} ${Y(-gap - .3)}H${X(x0 - RT - .16)}Z`, fill:'#e2e6d2' });
  { const g1 = E('g', { stroke:MID, 'stroke-width':1, opacity:.5 }); for (let x = 0; x < W * 1.3; x += .17) E('path', { d:`M${X(x)} ${h}L${X(x - Hm * .5)} ${h - Hm * K}` , 'clip-path':'url(#mxeEsc)' }, g1); const d = E('defs'), c = E('clipPath', { id:'mxeEsc' }, d); E('path', { d:`M0 ${Y(-.05)}H${X(x0 - RT - .16)}V${Y(-gap - .3)}H${X(xa - tn + .25)}L${X(xb + tn + .1)} ${Y(rise - gap - .3)}H${X(xb + flat + RT + .16)}V${Y(rise - .05)}H${w}V${h}H0Z` }, c); }
  const A = [], Bk = []; for (let i = 0; i <= 260; i++){ A.push(at(i / 260 * LEN)); Bk.push(trail(i / 260 * LEN)); }
  E('path', { d:path(Bk) + 'Z', fill:'none', stroke:MID, 'stroke-width':K * .035, 'stroke-linejoin':'round' }); E('path', { d:path(A) + 'Z', fill:'none', stroke:OR, 'stroke-width':K * .035, 'stroke-linejoin':'round' });
  for (const [cx, cy] of [[xb + flat, rise - RT], [x0, -RT]]) E('circle', { cx:X(cx), cy:Y(cy), r:K * (RT - .06), fill:PAPER, stroke:INK, 'stroke-width':K * .03 }); const spk = [[xb + flat, rise - RT], [x0, -RT]].map(([cx, cy]) => { const q = E('g'); for (let i = 0; i < 6; i++) E('path', { d:`M0 0L${Math.cos(i * PI / 3) * K * .24} ${Math.sin(i * PI / 3) * K * .24}`, stroke:INK, 'stroke-width':K * .028 }, q); E('circle', { r:K * .06, fill:INK }, q); return { q, cx, cy }; });
  // 段：踏み面・けあげ・前輪・後輪
  const steps = [...Array(n)].map((_, i) => { const q = E('g'), c = i === 0 ? OR : INK, k = K; E('path', { d:`M${-.385 * k} ${-.11 * k}H${.02 * k}V${-.055 * k}H${.0 * k}Q${.012 * k} ${.03 * k} ${-.03 * k} ${.1 * k}L${-.06 * k} ${.1 * k}L${-.05 * k} ${-.04 * k}H${-.31 * k}L${-.3 * k} ${.2 * k}H${-.36 * k}Z`, fill:c }, q); E('path', { d:`M${-.05 * k} ${.02 * k}L${-.33 * k} ${.19 * k}`, stroke:c, 'stroke-width':k * .035 }, q); E('circle', { cx:0, cy:0, r:k * .058, fill:PAPER, stroke:OR, 'stroke-width':k * .03 }, q); E('circle', { cx:-bz[0] * k, cy:-bz[1] * k, r:k * .048, fill:PAPER, stroke:MID, 'stroke-width':k * .03 }, q); return q; });
  // 手すりと人
  const rail = pts.slice(0, 31).map(p => [p[0], p[1] + .98]); rail.unshift([x0 - .12, .98]); rail.push([xb + flat + .1, rise + .98]); const RD = path(rail), glass = path([[x0 - .1, .1], ...pts.slice(0, 31).map(p => [p[0], p[1] + .12]), [xb + flat + .1, rise + .12]]) + 'L' + [...rail].reverse().map(p => X(p[0]) + ' ' + Y(p[1])).join('L') + 'Z';
  const folk = E('g'); E('path', { d:glass, fill:'#ffffff', opacity:.3 }); E('path', { d:RD, fill:'none', stroke:INK, 'stroke-width':K * .085, 'stroke-linecap':'round' }); const dash = E('path', { d:RD, fill:'none', stroke:MID, 'stroke-width':K * .022, 'stroke-dasharray':`${K * .1} ${K * .5}` });
  const man = (o) => { const q = E('g', {}, folk), s = K * o.h, leg = () => E('path', { fill:'none', stroke:o.leg, 'stroke-width':s * .085, 'stroke-linecap':'round', 'stroke-linejoin':'round' }, q), l2 = leg(), l1 = leg(), t = E('g', {}, q); if (o.bag) E('path', { d:`M${s * .16} ${-s * .52}h${s * .17}v${s * .2}h${-s * .17}z`, fill:OR }, t); E('path', { d:o.coat ? `M${-s * .1} ${-s * .8}Q${s * .02} ${-s * .86} ${s * .1} ${-s * .8}L${s * .16} ${-s * .34}H${-s * .16}Z` : `M${-s * .11} ${-s * .8}Q0 ${-s * .85} ${s * .1} ${-s * .8}L${s * .1} ${-s * .44}H${-s * .11}Z`, fill:o.c }, t); E('circle', { cx:s * .015, cy:-s * .92, r:s * .075, fill:'#e9b48c' }, t); E('path', { d:`M${-s * .075} ${-s * .9}A${s * .085} ${s * .085} 0 0 1 ${s * .08} ${-s * .965}Q${s * .02} ${-s * .94} ${-s * .02} ${-s * .9}Q${-s * .05} ${-s * .86} ${-s * .075} ${-s * .9}`, fill:o.hair }, t); E('path', { d:`M${-s * .01} ${-s * .75}L${s * .05} ${-s * .6}L${s * .17} ${-s * .57}`, fill:'none', stroke:o.arm, 'stroke-width':s * .065, 'stroke-linecap':'round', 'stroke-linejoin':'round' }, t); let bl; if (o.bal){ bl = { l:E('path', { fill:'none', stroke:INK, 'stroke-width':1 }, t), b:E('ellipse', { rx:s * .14, ry:s * .17, fill:OR }, t) }; } return { q, l1, l2, t, s, o, bl, sw:0 }; };
  const V = .5, people = [{ k:3, h:1.12, c:INK, arm:'#2c6365', leg:'#33302e', hair:'#33302e', coat:true, bag:true }, { k:Math.round(n * .27) + 1, h:.86, c:'#e9b44c', arm:'#d79c2f', leg:INK, hair:'#6b3d22', bal:true }, { k:Math.round(n * .55), h:1.2, c:'#9a5a3c', arm:'#83482e', leg:'#33302e', hair:'#55504a', coat:false }].map(o => man(o));
  const onS = .55 / P, S1 = sTop - .28;
  S.frame = (dt, t) => {
    const go = t * V + LEN * .1; steps.forEach((q, i) => { const s = i * P + go, [x, y] = at(s), a = tilt(s); q.setAttribute('transform', `translate(${X(x).toFixed(2)} ${Y(y).toFixed(2)}) rotate(${(-a * 180 / PI).toFixed(2)})`); });
    spk.forEach(({ q, cx, cy }) => q.setAttribute('transform', `translate(${X(cx)} ${Y(cy)}) rotate(${(go / RT * 180 / PI) % 360})`)); dash.setAttribute('stroke-dashoffset', -(go * K % (K * .6)));
    people.forEach(m => { const u = mod(m.o.k * P + go, LEN), wk = 1.0, on = .35; let x, y, walk = 0;
      if (u > S1 && u < LEN - 2.2 / wk * V){ const e = (u - S1) / V * wk; x = at(S1)[0] - .17 + e; y = rise + .11; walk = 1; } else if (u >= LEN - 2.2 / wk * V){ const e = (u - LEN) / V * wk; x = at(on)[0] - .17 - on / V * wk + e + on / V * wk - (on) + .0 + on * 0; x = (at(on)[0] - .17) + (u - LEN - on) / V * wk; y = .11; walk = 1; } else if (u < on){ x = (at(on)[0] - .17) + (u - on) / V * wk; y = .11; walk = 1; } else { const [px, py] = at(u); x = px - .17; y = py + .11; }
      const ph = x * 5.2 / m.o.h, sw = walk ? .34 : 0; m.sw = lerp(m.sw, sw, .14); const L = m.s * .46, leg = (p, q0) => { const sn = Math.sin(p) * m.sw, lift = Math.max(0, Math.cos(p)) * m.sw * .28, fx = sn * L * 1.05 + (walk ? 0 : q0 * m.s), fy = -lift * L, k = MX.ik2(0, -L, fx, fy - m.s * .04, L * .52, L * .5, -1); return `M0 ${-L}L${k.ax} ${k.ay}L${k.x} ${k.y}l${m.s * .06} 0`; };
      m.l1.setAttribute('d', leg(ph, .035)); m.l2.setAttribute('d', leg(ph + PI, -.045)); m.q.setAttribute('transform', `translate(${X(x).toFixed(2)} ${Y(y).toFixed(2)})`); m.t.setAttribute('transform', `translate(0 ${(-Math.abs(Math.cos(ph)) * m.sw * m.s * .03).toFixed(2)}) rotate(${(m.sw * 8).toFixed(2)} 0 ${-m.s * .45})`);
      if (m.bl){ const lg = walk ? -.3 : -.05, sway = Math.sin(t * 1.7) * .05, hx = m.s * .17, hy = -m.s * .57, bx = hx + (lg + sway) * m.s * .6, by = -m.s * 1.5; m.bl.lg = lerp(m.bl.lg ?? bx, bx, .06); m.bl.b.setAttribute('cx', m.bl.lg); m.bl.b.setAttribute('cy', by); m.bl.l.setAttribute('d', `M${hx} ${hy}Q${hx} ${(hy + by) / 2} ${m.bl.lg} ${by + m.s * .17}`); } });
  };
}

/* ---- ファスナー ---- */
function zipper(S){
  const { g, w, h } = S, k = clamp(h / 300, .8, 1.3) * (w < 560 ? .86 : 1), P = 17 * k, cy = h * .52, SL = 78 * k, n = Math.ceil(w / P) + 14, R = rng(8);
  // 布の織り目は先に描いておく
  const tile = (a, b, c) => { const t = document.createElement('canvas'); t.width = t.height = 64; const q = t.getContext('2d'); q.fillStyle = a; q.fillRect(0, 0, 64, 64); for (let y = 0; y < 64; y += 2) for (let x = 0; x < 64; x += 2){ q.fillStyle = (x + y) / 2 % 2 ? b : c; q.globalAlpha = .35 + R() * .4; q.fillRect(x, y, 2, 2); } return g.createPattern(t, 'repeat'); };
  const canvasP = tile('#e0705a', '#cf5f4a', '#ec8570'), tapeP = tile('#28405a', '#1f344b', '#34506c');
  let x = w * .3, v = 0, open = 0, tab = 0, tv = 0, tt = 0, user = 0, gx = 0; const op = new Spring(1, 1.7, .5); dragX(S); S.box.addEventListener('pointerdown', () => { gx = S.ptr.px - x; });
  const lo = w * (w < 560 ? .2 : .12), hi = w * (w < 560 ? .84 : .9);
  S.sim = (dt) => {
    let to; if (S.ptr.down){ user = 1.6; to = clamp(S.ptr.px - gx, lo, hi); } else { user -= dt; if (user > 0) to = x; else { tt += dt; } }
    const px = x; if (user > 0){ x += (to - x) * Math.min(1, dt * 18); tt = -1; } else { if (tt < 0 && tt > -1.01 && S._r === undefined) S._r = 1; const T = 6.4, u = mod(tt, T); const go = track([[0, .2], [.3, .2], [1.0, .52, ease.inOutQuad], [1.35, .5, ease.linear], [2.1, 1, ease.inOutQuad], [3.1, 1], [3.9, .62, ease.inOutQuad], [4.2, .63, ease.linear], [5.2, 0, ease.inOutCubic], [5.7, 0], [6.4, .2, ease.inOutQuad]], u); const goal = lerp(lo, hi, go); x += (goal - x) * Math.min(1, dt * 14); }
    v = lerp(v, (x - px) / dt, .3); op.to = clamp(v / (900 * k), -.5, .5); op.step(dt); const want = clamp(v / (260 * k), -1, 1); tv += ((Math.abs(v) > 14 * k ? want - tab : -tab * .0) * 60 - tv * 9) * dt; tab = clamp(tab + tv * dt, -1.05, 1.05);
  };
  // 歯の列の開き。スライダーの前（右）では離れ、通り道の中で寄って、後ろ（左）ではかみ合う
  const half0 = 4.6 * k, sep = (q) => { const u = (q - (x - SL * .42)) / SL; if (u <= 0) return 0; const a = smooth(0, 1, Math.min(1, u)) * 15 * k; const e = Math.max(0, q - (x + SL * .58)), mx = h * .2 * (1 + op.x * .35); return a + mx * (1 - Math.exp(-e / (h * .5))) * (1 + .05 * Math.sin(e / (70 * k) + op.x * 4)); };
  S.frame = () => {
    // 裏地（しま）
    g.fillStyle = '#f3ead8'; g.fillRect(0, 0, w, h); g.fillStyle = '#9db7b0'; for (let i = -h; i < w + h; i += 26 * k){ g.beginPath(); g.moveTo(i, h); g.lineTo(i + 11 * k, h); g.lineTo(i + 11 * k + h * .6, 0); g.lineTo(i + h * .6, 0); g.fill(); }
    const side = (s) => { // s=-1 上、+1 下
      const edge = (off) => { const a = []; for (let q = -10; q <= w + 12; q += 6) a.push([q, cy + s * (sep(q) + off)]); return a; }, line = (a) => a.forEach(([X, Y], i) => i ? g.lineTo(X, Y) : g.moveTo(X, Y)), far = s < 0 ? -20 : h + 20;
      const fill = (off, st, sh) => { g.save(); if (sh){ g.shadowColor = 'rgba(30,16,12,.5)'; g.shadowBlur = 16 * k; g.shadowOffsetY = 6 * k; } g.beginPath(); line(edge(off)); g.lineTo(w + 20, far); g.lineTo(-20, far); g.closePath(); g.fillStyle = st; g.fill(); g.restore(); };
      fill(2.5 * k, tapeP, true); fill(24 * k, canvasP, true);
      g.lineWidth = 3 * k; g.strokeStyle = 'rgba(255,214,196,.4)'; g.beginPath(); line(edge(25.5 * k)); g.stroke();
      // 布のふくらみの陰と、2本の縫い目
      const F = g.createLinearGradient(0, cy + s * 24 * k, 0, cy + s * h * .5); F.addColorStop(0, 'rgba(90,20,10,.0)'); F.addColorStop(.35, 'rgba(255,210,190,.16)'); F.addColorStop(1, 'rgba(90,24,14,.3)'); g.fillStyle = F; g.fillRect(0, s < 0 ? 0 : cy + 20 * k, w, h / 2);
      for (const o of [34, 41]){ g.setLineDash([8 * k, 5 * k]); g.lineCap = 'round'; g.lineWidth = 2.4 * k; g.strokeStyle = 'rgba(80,20,12,.45)'; g.beginPath(); line(edge(o * k + 1.4)); g.stroke(); g.strokeStyle = '#fbe6cf'; g.beginPath(); line(edge(o * k)); g.stroke(); g.setLineDash([]); }
    }; side(-1); side(1);
    // 歯：1つずつ半分ずれて並び、頭のでっぱりが相手のくぼみにはまる
    const tooth = (X, Y, a, s) => { g.save(); g.translate(X, Y); g.rotate(a); g.scale(k, k * s); const G = g.createLinearGradient(-5, 0, 6, 0); G.addColorStop(0, '#8d949b'); G.addColorStop(.35, '#f6f8f9'); G.addColorStop(.7, '#c3c9ce'); G.addColorStop(1, '#6e757c'); g.fillStyle = 'rgba(12,18,28,.42)'; g.beginPath(); g.roundRect(-4.4, -8.2 + 2.4 * s, 9.4, 21, 3); g.fill(); g.fillStyle = G; g.beginPath(); g.moveTo(-4.6, 11); g.lineTo(-4.6, 0); g.quadraticCurveTo(-4.6, -3, -5.9, -5); g.quadraticCurveTo(-5.9, -9.4, 0, -9.4); g.quadraticCurveTo(5.9, -9.4, 5.9, -5); g.quadraticCurveTo(4.6, -3, 4.6, 0); g.lineTo(4.6, 11); g.quadraticCurveTo(0, 13, -4.6, 11); g.fill(); g.strokeStyle = 'rgba(52,58,66,.7)'; g.lineWidth = .8; g.stroke(); g.fillStyle = 'rgba(70,78,86,.55)'; g.beginPath(); g.ellipse(0, -5, 2.7, 1.8, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-2.9, 1, 1.4, 8); g.restore(); };
    for (const s of [-1, 1]) for (let i = 0; i < n; i++){ const q = (i + (s > 0 ? .5 : 0)) * P - 4, e = sep(q), sl = (sep(q + 2) - sep(q - 2)) / 4; tooth(q, cy + s * (e + half0), s * Math.atan(sl), s); }
    // スライダー
    g.save(); g.translate(x, cy); g.scale(k, k); g.shadowColor = 'rgba(20,14,14,.55)'; g.shadowBlur = 14; g.shadowOffsetY = 8; const B = g.createLinearGradient(0, -34, 0, 34); B.addColorStop(0, '#fbfbfa'); B.addColorStop(.2, '#c5cacd'); B.addColorStop(.52, '#eef0f0'); B.addColorStop(.8, '#9aa1a6'); B.addColorStop(1, '#656c72'); g.fillStyle = B; g.beginPath(); g.moveTo(-36, -17); g.quadraticCurveTo(-38, -20, -32, -21); g.bezierCurveTo(-8, -23, 6, -33, 26, -34); g.quadraticCurveTo(42, -34, 42, -18); g.lineTo(33, 0); g.lineTo(42, 18); g.quadraticCurveTo(42, 34, 26, 34); g.bezierCurveTo(6, 33, -8, 23, -32, 21); g.quadraticCurveTo(-38, 20, -36, 17); g.closePath(); g.fill(); g.restore();
    g.save(); g.translate(x, cy); g.scale(k, k); g.strokeStyle = 'rgba(60,66,72,.7)'; g.lineWidth = 1; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-31, -18.5); g.bezierCurveTo(-8, -20, 6, -30, 25, -31); g.stroke();
    // 引き手：動く向きに倒れて、少し遅れて付いてくる
    const ln = 74 * Math.sin(tab * PI / 2), lift = Math.cos(tab * PI / 2); g.shadowColor = 'rgba(20,14,14,.5)'; g.shadowBlur = 10 + 14 * lift; g.shadowOffsetY = 6 + 14 * lift; g.shadowOffsetX = 5 * lift; const L = Math.max(16, Math.abs(ln)), dr = ln < 0 ? -1 : 1, T = g.createLinearGradient(0, -12, 0, 12); T.addColorStop(0, '#f8f8f6'); T.addColorStop(.5, '#b4babe'); T.addColorStop(1, '#7b8288'); g.fillStyle = T; g.beginPath(); g.roundRect(dr > 0 ? -6 : -L + 6, -11 - lift * 2, L, 22 + lift * 4, 9); g.roundRect(dr > 0 ? L * .42 : -L * .84, -5.5, L * .36, 11, 5); g.fill('evenodd'); g.shadowColor = 'transparent'; g.fillStyle = B; g.beginPath(); g.roundRect(-17, -6, 30, 12, 6); g.fill(); g.strokeStyle = 'rgba(50,56,62,.65)'; g.lineWidth = 1; g.stroke(); g.restore();
  };
}

TABS.push({ id:'everyday', label:'身近な機械', icon:'☂', intro:'毎日さわっているのに、中を見たことがない道具の動き。', sections:[{ title:'手で動かす道具', layout:'cards lg', items:[
{ name:'傘', en:'Umbrella', desc:'x', wide:true, h:390, init:(el) => MX.view3(el, umbrella, { cam:[.3, -.6, 11.5], target:[-.05, .16, 0], fov:22.5, fit:1.05, orbit:false, sun:2.7, sunAt:[-3.5, 5.5, 8], shadow:5, env:.5, still:3, bg:'#e6ddd0', label:'傘' }) },
{ name:'ペン', en:'Pen', desc:'x', wide:true, h:340, init:(el) => MX.view3(el, pen, { cam:[-1.6, 3.4, 11], target:[.38, .02, 0], fov:15.5, fit:2.25, orbit:true, floor:.16, sunAt:[-3, 8, 5], env:.6, still:1.4, bg:'linear-gradient(#dfe6df,#cfd9d2)', label:'pen' }) },
{ name:'錠前', en:'Lock', desc:'x', wide:true, h:350, init:(el) => { let c; const off = MX.view3(el, (S) => lock(S, () => c), { cam:[-1.9, 2.6, 8.8], target:[-.5, 1.3, 0], fov:20, fit:1.9, orbit:false, sunAt:[-3, 6, 6], env:.6, floor:.3, still:3.6, bg:'linear-gradient(#3f5a4b,#2f463a)', label:'lock' }); c = MX.panel(el, [['k', 'かぎ', ['交互に', '合うかぎ', 'ちがうかぎ'], 0]]); return off; } },
{ name:'絞り羽根', en:'Iris', desc:'x', wide:true, h:400, init:(el) => { let c, st; const off = MX.view2(el, (S) => { st = S; iris(S, () => c, (v) => { const i = el.querySelector('.mx-ctl input'); i.value = v; c.v = v; el.querySelector('.mx-ctl output').textContent = 'f/' + STOPS[v]; }); }, { still:2.6, bg:'#2c2622', label:'絞り' }); c = MX.panel(el, [['v', 'しぼり', 0, 7, 1, 0, v => 'f/' + STOPS[v]]], (x) => st && st.set(x.v)); return off; } },
{ name:'エスカレーター', en:'Escalator', desc:'x', wide:true, h:400, init:(el) => MX.view2(el, escalator, { still:3, bg:'#f4ead6', label:'esc' }) },
{ name:'ファスナー', en:'Zipper', desc:'x', wide:true, h:300, init:(el) => MX.view2(el, zipper, { still:1.2, bg:'#e0705a', label:'zip' }) },
] }] });
})();
