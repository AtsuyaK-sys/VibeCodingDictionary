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
  const { T } = S, N = 8, M = 20, K = 10, L = 2.15, sJ = .98, cS = 1.02, HA = PI / N;
  const cloth = new T.MeshStandardMaterial({ color:0xf0a62c, roughness:.8, side:T.DoubleSide, vertexColors:true, emissive:0x9a5c10, emissiveIntensity:.14 }), capM = S.mat(0xdb9526, .8), red = S.mat(0xc23a28, .4), steel = S.mat(0xc9ccd0, .25, .95), dark = S.mat(0x3a332d, .5, .3), wood = S.mat(0x7a4a2a, .48);
  const wall = new T.Mesh(new T.PlaneGeometry(40, 24), S.mat(0xe6ddd0, .95)); wall.position.set(0, 0, -2.6); S.scene.add(wall);
  // 壁の影：ぼかした丸を1枚。開くと広がる（ふちが画面で切れない大きさにする）
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; { const q = sc.getContext('2d'), R = q.createRadialGradient(64, 64, 0, 64, 64, 64); R.addColorStop(0, 'rgba(92,70,48,1)'); R.addColorStop(.45, 'rgba(92,70,48,.62)'); R.addColorStop(1, 'rgba(92,70,48,0)'); q.fillStyle = R; q.fillRect(0, 0, 128, 128); }
  const shade = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map:new T.CanvasTexture(sc), transparent:true, opacity:.3, depthWrite:false })); shade.position.z = -2.55; S.scene.add(shade);
  const tilt = S.group(); tilt.position.set(-.62, .98, 0); tilt.rotation.set(-.6, 0, .52, 'ZXY'); const G = S.group(tilt);
  const cy = (r, y0, y1, m, r2) => { const c = S.cyl(r, y1 - y0, m, 24, G, r2); c.position.y = (y0 + y1) / 2; return c; };
  cy(.035, -2.5, .06, steel); cy(.045, .06, .34, dark, .02); cy(.13, .03, .075, capM, .06); cy(.075, -.06, .02, dark); cy(.06, -2.85, -2.15, wood);
  class Hook extends T.Curve { getPoint(t, v = new T.Vector3()){ const a = -t * PI * 1.12; return v.set(-.27 + Math.cos(a) * .27, -2.84 + Math.sin(a) * .27, 0); } } S.add(new T.TubeGeometry(new Hook(), 40, .062, 14), wood, G); { const e = S.add(new T.SphereGeometry(.062, 14, 10), wood, G), p = new Hook().getPoint(1); e.position.copy(p); }
  const run = S.group(G); { const a = S.cyl(.085, .34, red, 24, run); a.position.y = -.18; const b = S.cyl(.12, .07, red, 24, run); b.position.y = 0; const c = S.cyl(.125, .07, red, 24, run); c.position.y = -.35; }
  const ribs = rods(S, N * M, .013, steel, G, 6), stays = rods(S, N, .013, steel, G, 6), tips = [...Array(N)].map(() => S.add(new T.SphereGeometry(.028, 10, 8), dark, G)), joints = [...Array(N)].map(() => S.add(new T.SphereGeometry(.026, 8, 6), dark, G));
  // はじき（留め金）：輪が上を通りすぎると飛び出し、下から輪を支える
  const latch = S.box3(.085, .24, .16, S.mat(0x176a73, .35, .2), .025, G); latch.rotation.x = -.16;
  // 布：8枚の三角。各枚の点を毎フレーム、親骨の形と布のあまりから決める
  const geo = new T.BufferGeometry(), pos = new Float32Array(N * (M + 1) * (K + 1) * 3), idx = []; geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  for (let i = 0; i < N; i++) for (let u = 0; u < M; u++) for (let v = 0; v < K; v++){ const a = i * (M + 1) * (K + 1) + u * (K + 1) + v, b = a + K + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } geo.setIndex(idx); { const col = new Float32Array(pos.length); let n = 0; for (let i = 0; i < N; i++) for (let u = 0; u <= M; u++) for (let v = 0; v <= K; v++){ const t = (i % 2 ? .8 : 1) * (.62 + .38 * Math.pow(Math.sin(PI * v / K), .7)) * (.86 + .14 * u / M) * (u > M - 1.5 ? .78 : 1); col[n++] = t; col[n++] = t * .97; col[n++] = t * .92; } geo.setAttribute('color', new T.BufferAttribute(col, 3)); } const top = S.add(geo, cloth, G); top.frustumCulled = false;
  // 親骨の形：根元の角度と、布に引かれたしなり。o＝0 閉じ・1 開き
  const rib = (o) => { const t0 = lerp(.045, 1.5, o), b = 1.12 * smooth(.62, 1, o) * (o > 1 ? 1 + (o - 1) * 3 : 1), P = [[.06, 0]]; for (let i = 0; i < M; i++){ const th = t0 - b * Math.pow((i + .5) / M, 1.7), q = P[i]; P.push([q[0] + Math.sin(th) * L / M, q[1] - Math.cos(th) * L / M]); } return P; };
  const at = (P, u) => { const f = clamp(u) * M, i = Math.min(M - 1, Math.floor(f)); return [lerp(P[i][0], P[i + 1][0], f - i), lerp(P[i][1], P[i + 1][1], f - i)]; }, full = rib(1), rise = (P) => { const J = at(P, sJ / L); return J[1] - Math.sqrt(Math.max(.0004, cS * cS - (J[0] - .08) ** 2)); }, yL = rise(rib(.985)) - .385 - .12;
  // 布の上の点。i：何枚目、w：その中の横の位置、uu：根元からの長さの割合
  const skin = (P, i, uu, w, wr, fl) => { const bow = Math.sin(PI * w), q = at(P, uu * (1 - .055 * bow * uu)), r0 = q[0], half = at(full, uu)[0] * Math.sin(HA), d = r0 * Math.sin(HA), h = Math.sqrt(Math.max(0, half * half - d * d)) * (1 - Math.abs(2 * w - 1) ** 1.6), loc = (w - .5) * 2 * HA, chord = r0 * Math.cos(HA) / Math.cos(loc), ang = i / N * TAU + HA + loc + h * wr / (r0 + .2), r = chord + h * (1 - wr) * .62 + wr * (.03 + .035 * (h / (half + .01)) + .012 * Math.sin(uu * 7 + i)); return [Math.cos(ang) * r, q[1] - h * (1 - wr) * .34 + fl * bow * uu * Math.sin(uu * 5 + i) + .008, Math.sin(ang) * r]; };
  // 雨のしずく：閉じた布に付いていて、開き切った反動で飛ぶ
  const ND = 44, R = rng(4), drops = [...Array(ND)].map((_, i) => ({ p:new T.Vector3(0, -99, 0), v:new T.Vector3(), i:i % N, w:.12 + R() * .76, u:i < 26 ? .8 + R() * .2 : .25 + R() * .55, s:.4 + R() * .6, st:1 })), dm = new T.InstancedMesh(new T.SphereGeometry(.036, 12, 8), S.mat(0x8fbcd4, .05, .1), ND); dm.frustumCulled = false; dm.castShadow = true; S.scene.add(dm); const m4 = new T.Matrix4();
  const sp = new Spring(0, 2.9, .2), kick = new Spring(0, 3.2, .3), punch = new Spring(0, 3.4, .3), fov0 = S.cam.fov; let open = false, tt = 0, from = 0, o = 0, user = 0, flung = false, kicked = true, out = 1;
  const flip = () => { open = !open; tt = 0; from = o; flung = false; }; btn(S, '開く・閉じる', () => { user = 6; flip(); });
  S.sim = (dt) => {
    tt += dt; user = Math.max(0, user - dt); if (!user && tt > (open ? 3.7 : 2.3)) flip(); if (S.t < .02) tt = 2.1;
    kick.to = open && tt < 1.25 ? -.13 * smooth(0, .28, tt) : 0; kick.step(dt); punch.step(dt);
    if (open){ if (tt < 1.25){ o = Math.max(from * (1 - tt), track([[0, from], [.28, Math.max(0, from - .03)], [.8, .64, ease.inOutQuad], [1.25, .8, ease.outQuad]], tt)); sp.x = o; sp.v = 2.2; sp.to = 1; kicked = false; } else { if (!kicked){ kicked = true; kick.v = 4.6; } o = sp.step(dt);
      if (!flung && o > .985){ flung = true; punch.v = 26; S.scene.updateMatrixWorld(true); drops.forEach(d => { if (d.st !== 1 || d.u < .8) return; const a = (d.i + d.w) / N * TAU, q = at(full, d.u); d.p.set(Math.cos(a) * q[0], q[1], Math.sin(a) * q[0]).applyMatrix4(G.matrixWorld); d.v.set(Math.cos(a) * (1.4 + R() * 1.6), .5 + R() * 1.4, Math.sin(a) * (1.4 + R() * 1.6)).transformDirection(G.matrixWorld).multiplyScalar(1.6 + R() * 1.7); d.st = 2; }); }
      if (flung && sp.x < .985){ sp.x = o = .985; sp.v = Math.abs(sp.v) * .3; } } }          // 戻ろうとする輪を、はじきが受け止める
    else { o = tt < .22 ? from - .012 * ease.outQuad(tt / .22) : lerp(from - .012, 0, ease.inOutCubic(inv(.22, 1.5, tt))); sp.x = o; sp.v = 0; }
    const yb = rise(rib(o)) - .385, hid = yb < yL + .12 && yb + .42 > yL - .12, want = hid || o < .3 || (!open && tt < 1.5 && from > .5) ? 0 : 1; out += (want - out) * Math.min(1, dt * (want ? 40 : 22));
    drops.forEach(d => { if (d.st === 2){ d.v.y -= 7.5 * dt; d.p.addScaledVector(d.v, dt); if (d.p.y < -5) d.st = 0; } else if (d.st < 1 && !open && o < .08) d.st = Math.min(1, d.st + dt * 1.6); });
  };
  S.frame = () => {
    const P = rib(o), J = at(P, sJ / L), yR = rise(P); run.position.y = yR; G.position.y = kick.x; latch.position.set(0, yL, lerp(-.05, .075, out)); latch.visible = o > .3;
    const wr = smooth(.3, .04, o), fl = sp.v * (open && tt > 1.25 ? .045 : 0), k = smooth(.05, .9, o); S.cam.fov = fov0 * (1 - punch.x * .05); S.cam.updateProjectionMatrix();
    shade.position.x = lerp(.62, .5, k); shade.position.y = lerp(-.35, -.42, k); shade.rotation.z = lerp(.52, .2, k); shade.scale.set(lerp(1.1, 4.7, k), lerp(4.3, 3.7, k), 1);
    for (let i = 0; i < N; i++){ const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a); for (let k = 0; k < M; k++) ribs.set(i * M + k, c * P[k][0], P[k][1] - .012, s * P[k][0], c * P[k + 1][0], P[k + 1][1] - .012, s * P[k + 1][0]);
      stays.set(i, c * .08, yR, s * .08, c * J[0], J[1] - .02, s * J[0]); tips[i].position.set(c * P[M][0], P[M][1], s * P[M][0]); joints[i].position.set(c * J[0], J[1] - .02, s * J[0]); }
    ribs.done(); stays.done(); let n = 0;
    for (let i = 0; i < N; i++) for (let u = 0; u <= M; u++) for (let v = 0; v <= K; v++){ const q = skin(P, i, u / M, v / K, wr, fl); pos[n++] = q[0]; pos[n++] = q[1]; pos[n++] = q[2]; }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); G.updateWorldMatrix(true, false);
    drops.forEach((d, i) => { const z = d.s * (d.st === 2 ? 1 : d.st * (d.u < .8 ? 1 - smooth(.5, .85, o) : 1)); m4.makeScale(z, z * 1.25, z); if (d.st === 2) m4.setPosition(d.p); else { const q = skin(P, d.i, d.u, d.w, wr, fl), l = Math.hypot(q[0], q[2]) || 1, e = 1 + .022 / l; V.set(q[0] * e, q[1] + .02, q[2] * e).applyMatrix4(G.matrixWorld); m4.setPosition(V); } dm.setMatrixAt(i, m4); }); dm.instanceMatrix.needsUpdate = true;
  };
  // はじきが輪を止めている間だけ、名前を出す
  const V = new T.Vector3();
  S.after = (c, pw) => { const al = open && flung ? smooth(1.5, 1.7, tt) : 0; if (al <= 0) return; const k = pw / S.w, nar = S.w < 560, fs = nar ? 12 : 15; V.set(0, yL, .1).applyMatrix4(G.matrixWorld).project(S.cam); const x = (V.x + 1) / 2 * S.w, y = (1 - V.y) / 2 * S.h, tx = x + (nar ? 66 : 94), ty = y + (nar ? 76 : 96); c.save(); c.scale(k, k); c.globalAlpha = al; c.font = `700 ${fs}px system-ui, sans-serif`; const t = nar ? 'はじき' : 'はじきが輪を止める', tw = c.measureText(t).width; c.strokeStyle = '#fffaf0'; c.lineWidth = 4; c.lineCap = 'round'; const ln = () => { c.beginPath(); c.moveTo(x + 6, y + 4); c.lineTo(tx + 14, ty - 10); c.stroke(); }; ln(); c.strokeStyle = '#176a73'; c.lineWidth = 2; ln(); c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(tx, ty - fs * .95, tw + 18, fs * 1.9, 6); c.fill(); c.stroke(); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#0f4b52'; c.fillText(t, tx + 9, ty + .5); c.restore(); };
}

/* ---- ノック式ボールペン ---- */
function pen(S){
  const { T, w, h } = S, D = PI / 180, X0 = -.9, narrow = S.asp < 1.3, F = -.55;
  // 左に本物の形、右に「筒を平らに開いた図」。狭い画面ではペンを立てて、どちらも切らずに並べる
  const PN = narrow ? { x:118, y:10, w:w - 126, h:h - 64 } : { x:w - 330, y:16, w:314, h:h - 74 };
  const G = S.group(); if (narrow){ G.rotation.z = -PI / 2; G.scale.setScalar(1.2); G.position.set(.38, .22, 0); S.cam.setViewOffset(w, h, w / 2 - 52, 0, w, h); } else { G.rotation.z = -.4; G.scale.setScalar(clamp((w - 340) / 860, .4, .64)); G.position.set(.2, .22, 0); S.cam.setViewOffset(w, h, 158, 0, w, h); } S.cam.updateProjectionMatrix();
  const saw = (a) => { const m = mod(a, 60); return 1 - (m === 0 ? 1 : m / 60); };
  const E = (a) => mod(a, 120) < 1e-6 ? 0 : .6 + .3 * saw(a), Tm = (a) => .3 * saw(a + 30);           // 外の筒のふち・ノック棒の歯（角度→前後の位置）
  const rim = (d) => mod(d - 13, 120) > 94 ? 0 : .6 + .3 * saw(d - 13);                               // つめの幅（±13度）を考えた、筒のふちの形
  const ivory = S.mat(0xf6efe2, .5, 0, { emissive:0xf6efe2, emissiveIntensity:.28 }), coral = S.mat(0xe2573f, .38), navy = S.mat(0x24405e, .36), steel = S.mat(0xd2d5d8, .2, .95), gold = S.mat(0xffc21f, .35, 0, { emissive:0xffb000, emissiveIntensity:.25 }), pale = S.mat(0xc3ccd2, .45), clear = new T.MeshStandardMaterial({ color:0x4fa79c, roughness:.12, metalness:0, transparent:true, opacity:.3, side:T.DoubleSide, depthWrite:false });
  const fix = (x) => () => x;
  S.add(shell(T, .55, .68, fix(-1.75), fix(2.9 + F), { a0:125 * D, a1:318 * D, seg:90 }), ivory, G); S.add(shell(T, .5, .7, fix(-1.95), fix(-1.75)), steel, G); S.add(shell(T, .3, .69, fix(2.9 + F), fix(3.02 + F)), steel, G);
  { const c = S.add(new T.CylinderGeometry(.13, .66, 1.05, 48, 1, true), steel, G); c.rotation.z = -PI / 2; c.position.x = 3.545 + F; c.material = new T.MeshStandardMaterial({ color:0xd2d5d8, roughness:.22, metalness:.95, side:T.DoubleSide }); }
  // クリップは、後ろの環から伸ばす
  { const j = S.box3(.2, .34, .26, steel, .04, G); j.position.set(-1.85, .8, -.12); const k = S.box3(2.2, .07, .26, steel, .03, G); k.position.set(-.85, .94, -.12); const e = S.add(new T.SphereGeometry(.09, 18, 12), steel, G); e.position.set(.2, .89, -.12); }
  const sleeve = S.add(shell(T, .43, .5, fix(-1.8), (a) => X0 + rim(a / D), { seg:360 }), clear, G); sleeve.castShadow = false; sleeve.renderOrder = 2;
  { const p = []; for (let i = 0; i < 720; i++) p.push(new T.Vector3(X0 + rim(i / 2 + .001), Math.cos(i / 2 * D) * .5, Math.sin(i / 2 * D) * .5)); class Edge extends T.Curve { getPoint(t, v = new T.Vector3()){ const f = mod(t, 1) * 720, i = Math.floor(f) % 720; return v.lerpVectors(p[i], p[(i + 1) % 720], f % 1); } } S.add(new T.TubeGeometry(new Edge(), 480, .018, 5, true), S.mat(0x1f5f58, .5), G); }
  const knock = S.group(G); S.add(shell(T, .16, .4, fix(-3.04), (a) => X0 + Tm(a / D), { seg:240 }), coral, knock); { const b = S.add(new T.SphereGeometry(.4, 32, 16, 0, TAU, 0, PI / 2), coral, knock); b.rotation.z = PI / 2; b.scale.y = .45; b.position.x = -3.04; }
  const rot = S.group(G); S.add(shell(T, .16, .4, (a) => X0 + .3 * saw(a / D), fix(.42), { seg:240 }), navy, rot);
  const claw = (a) => (13 - a) * .005; for (let i = 0; i < 3; i++) S.add(shell(T, .39, .505, (a) => X0 + claw(a / D - i * 120), fix(.3), { a0:(i * 120 - 13) * D, a1:(i * 120 + 13) * D, seg:14 }), i ? pale : gold, rot);
  const ref = S.group(G); { const a = S.cyl(.2, 2.4, S.mat(0xe9f0ef, .3), 28, ref); a.rotation.z = PI / 2; a.position.x = 1.475; const f = S.cyl(.42, .09, steel, 32, ref); f.rotation.z = PI / 2; f.position.x = .47; const b = S.cyl(.19, .7, steel, 28, ref, .1); b.rotation.z = -PI / 2; b.position.x = 3.5 + F; const c = S.cyl(.1, .3, steel, 20, ref, .035); c.rotation.z = -PI / 2; c.position.x = 3.98 + F; const k = S.cyl(.205, 1.3, navy, 28, ref); k.rotation.z = PI / 2; k.position.x = 1.85; }
  const spring = S.add(helix(T, .34, 7, .026), steel, G); spring.rotation.z = -PI / 2; if (S.floor){ S.floor.visible = !narrow; S.floor.position.y = -1.7; }
  let ps = 0, d = 0, pl = -.15, tt = .9, user = 0, from = 0; const press = () => { tt = 0; from = Math.round(ps / 60) * 60; }; btn(S, 'カチッと押す', () => { user = 5; press(); });
  S.sim = (dt) => {
    tt += dt; user = Math.max(0, user - dt); if (!user && tt > 3) press();
    pl = track([[0, -.15], [.7, .95, ease.inOutQuad], [1.15, .95], [1.85, -.15, ease.inOutCubic]], tt);
    // しくみ：回転子は、筒のふちとノック棒の歯のうち高い方に押し返される。斜面の下り側が空いていれば、すべって回る
    const sup = (a) => Math.max(E(a), pl + Tm(a)); for (let i = 0; i < 8; i++){ const n = ps + 150 * dt / 8; const lim = Math.ceil((ps + 1e-4) / 30) * 30; const q = Math.min(n, lim); if (sup(ps + .01) <= Math.max(d, sup(ps)) + 1e-3) ps = q; else break; if (Math.abs(ps - Math.round(ps / 30) * 30) < 1e-5) ps = Math.round(ps / 30) * 30; }
    d = Math.max(sup(ps), d - 9 * dt);
  };
  S.frame = () => { knock.position.x = pl; rot.position.x = d; rot.rotation.x = ps * D; ref.position.x = d; const x0 = .52 + d; spring.position.x = x0; spring.scale.y = 2.9 + F - x0; };
  // 平らに開いた図：横＝角度（1周）、縦＝前後の位置。上の3Dと同じ式を、そのまま線にする
  S.after = (c, pw) => {
    const k = pw / w, P = PN, fs = narrow ? 12 : 14; c.save(); c.scale(k, k); c.beginPath(); c.roundRect(P.x, P.y, P.w, P.h, 10); c.fillStyle = '#fbf7ec'; c.fill(); c.strokeStyle = '#8fa79d'; c.lineWidth = 1; c.stroke();
    c.font = `700 ${fs}px system-ui, sans-serif`; c.fillStyle = '#24312c'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(narrow ? '筒を平らに開いた図' : '筒を切って、平らに開いた図（横が1周）', P.x + 10, P.y + 17);
    const px = P.x + 8, W = P.w - 16, y0 = P.y + (narrow ? 66 : 56), y1 = P.y + P.h - 44, ax = (a) => px + (a + 30) / 360 * W, ky = (y1 - y0) / 2.15, ay = (v) => y0 + (v + .32) * ky;
    // 色と名前の対応。左の立体と同じ色にする
    { let x = P.x + 10, y = P.y + (narrow ? 36 : 41); for (const [col, nm] of [['#ffc21f', '回るつめ'], ['#a5cdc4', '筒の溝'], ['#e2573f', 'ノックの歯']]){ const tw = 17 + c.measureText(nm).width; if (x + tw > P.x + P.w - 6){ x = P.x + 10; y += 18; } c.fillStyle = col; c.strokeStyle = '#24312c'; c.lineWidth = 1.2; c.beginPath(); c.rect(x, y - 6, 12, 12); c.fill(); c.stroke(); c.fillStyle = '#24312c'; c.fillText(nm, x + 16, y + .5); x += tw + (narrow ? 8 : 14); } }
    c.save(); c.beginPath(); c.rect(px, y0, W, y1 - y0); c.clip();
    const edge = (f, a0, a1, st = 1) => { for (let a = a0; a <= a1 + .001; a += st) c.lineTo(ax(a), ay(f(a))); };
    // 回転子（紺）とノックの歯（赤）
    c.beginPath(); edge((a) => d + .3 * saw(a - ps), -30, 330); c.lineTo(ax(330), y1 + 9); c.lineTo(ax(-30), y1 + 9); c.closePath(); c.fillStyle = '#24405e'; c.fill();
    c.beginPath(); edge((a) => pl + Tm(a), -30, 330); c.lineTo(ax(330), y0 - 9); c.lineTo(ax(-30), y0 - 9); c.closePath(); c.fillStyle = '#e2573f'; c.fill();
    // 筒（緑・動かない）
    c.beginPath(); edge(rim, -30, 330, .5); c.lineTo(ax(330), y0 - 9); c.lineTo(ax(-30), y0 - 9); c.closePath(); c.fillStyle = '#a5cdc4'; c.fill(); c.strokeStyle = '#174f49'; c.lineWidth = 2.2; c.stroke();
    // ノックは筒の内側にいるので、筒に隠れた所も薄く重ねて、いつも見えるようにする
    c.beginPath(); edge((a) => pl + Tm(a), -30, 330); c.strokeStyle = '#b23a26'; c.lineWidth = 2; c.stroke(); c.lineTo(ax(330), y0 - 9); c.lineTo(ax(-30), y0 - 9); c.closePath(); c.fillStyle = 'rgba(226,87,63,.34)'; c.fill();
    // つめ3つ。黄色の1つを目で追う
    for (let i = 2; i >= 0; i--) for (const o of [-360, 0, 360]){ const m = mod(ps + i * 120 + 30, 360) - 30 + o; if (m < -50 || m > 350) continue; c.beginPath(); c.moveTo(ax(m - 13), ay(d + claw(-13))); c.lineTo(ax(m + 13), ay(d + claw(13))); c.lineTo(ax(m + 13), ay(d + .62)); c.lineTo(ax(m - 13), ay(d + .62)); c.closePath(); c.fillStyle = i ? '#c3ccd2' : '#ffc21f'; c.fill(); c.strokeStyle = '#1c2a33'; c.lineWidth = i ? 1.2 : 2.2; c.stroke(); }
    c.restore();
    // 下の目盛り：押す前の場所から、いま何度回ったか
    const yb = y1 + 12, f0 = mod(from + 30, 360) - 30, dg = ps - from; c.strokeStyle = '#6d7f77'; c.lineWidth = 1.5; c.beginPath(); for (let a = 0; a <= 300; a += 60){ c.moveTo(ax(a), yb - 5); c.lineTo(ax(a), yb + 5); } c.stroke(); if (dg > .5){ const x0 = ax(f0), x1 = ax(Math.min(330, f0 + dg)); c.strokeStyle = '#c98700'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, yb); c.lineTo(x1 - 3, yb); c.stroke(); c.fillStyle = '#c98700'; c.beginPath(); c.moveTo(x1 + 4, yb); c.lineTo(x1 - 6, yb - 7); c.lineTo(x1 - 6, yb + 7); c.fill(); }
    c.fillStyle = '#24312c'; c.font = `700 ${fs}px system-ui, sans-serif`; const st = tt > 1.6 || dg < .5 ? (narrow || dg < .5 ? '' : '60度 回って、') + (d > .45 ? 'ペン先が出た' : 'ペン先が戻った') : `${Math.round(dg)}度 回った`; c.fillText(st, P.x + 10, y1 + 31); c.restore();
  };
}

/* ---- 錠前 ---- */
function lock(S, ctl){
  const { T } = S, brass = S.mat(0xb98a3e, .32, .85), cut = S.mat(0xc8402e, .62), plugM = S.mat(0xd9b25f, .28, .8), pinK = S.mat(0xf0c56a, .25, .9), pinD = S.mat(0xeef1f3, .25, .5), nickel = S.mat(0xe3e6e6, .34, .55), bad = S.mat(0x3d74a8, .4, .25), steel = S.mat(0xd9dee2, .35, .5), nar = S.asp < 1.3;
  const X = [-.86, -.43, 0, .43, .86], C = [-.02, -.14, .06, -.1, .02], BAD = [-.02, .06, .06, -.26, .02], Ls = C.map(c => .5 - c), A = -1.3, B = 1.3, G = S.group(); G.position.set(.55, .95, 0);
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
  const mkKey = (cs, mt, sq) => { const g = S.group(plug), s = new T.Shape(), f = prof(cs); s.moveTo(0, -.3); for (let k = 0; k <= LEN; k += .02) s.lineTo(-k, f(k)); s.lineTo(-LEN, .3); s.lineTo(-LEN - .12, .3); s.lineTo(-LEN - .12, -.34); s.lineTo(-LEN, -.34); s.lineTo(-LEN, -.3); const o = { depth:.1, bevelEnabled:true, bevelSize:.008, bevelThickness:.012, bevelSegments:1 }, a = new T.ExtrudeGeometry(s, o); a.translate(0, 0, -.05); S.add(a, mt, g);
    const h = new T.Shape(); if (sq){ const x0 = -LEN - 1.26, x1 = -LEN - .06, y = .55, r = .16; h.moveTo(x0 + r, -y); h.lineTo(x1 - r, -y); h.quadraticCurveTo(x1, -y, x1, -y + r); h.lineTo(x1, y - r); h.quadraticCurveTo(x1, y, x1 - r, y); h.lineTo(x0 + r, y); h.quadraticCurveTo(x0, y, x0, y - r); h.lineTo(x0, -y + r); h.quadraticCurveTo(x0, -y, x0 + r, -y); } else h.absellipse(-LEN - .68, 0, .64, .58, 0, TAU); const q = new T.Path(); q.absellipse(-LEN - 1.02, 0, .13, .13, 0, TAU, true); h.holes.push(q); const b = new T.ExtrudeGeometry(h, { depth:.12, bevelEnabled:true, bevelSize:.03, bevelThickness:.03, bevelSegments:3, curveSegments:40 }); b.translate(0, 0, -.06); S.add(b, mt, g); return { g, f }; };
  const keys = [mkKey(C, nickel), mkKey(BAD, bad, true)];
  const kp = X.map((x, i) => { const g = S.group(plug), a = S.cyl(.095, Ls[i] - .07, pinK, 24, g); a.position.y = .07 + (Ls[i] - .07) / 2; const b = S.cyl(.03, .07, pinK, 24, g, .095); b.position.y = .035; g.position.x = x; return g; });
  const dp = X.map(x => { const g = S.group(G), a = S.cyl(.095, .46, pinD, 24, g); a.position.y = .23; g.position.x = x; return g; }), sg = helix(T, .078, 7, .014, 110), sps = X.map(x => { const m = S.add(sg, steel, G); m.position.x = x; return m; });
  const DUR = 7.4; let wrong = 0, tt = 0, ins = 1, ang = 0, user = 0, px0 = 0, i0 = 1, held = false; dragX(S); S.box.addEventListener('pointerdown', () => { px0 = S.ptr.px; i0 = ins; held = true; });
  S.reset = () => { tt = 0; user = 0; };
  S.sim = (dt) => {
    const mode = ctl ? ctl().k : 0;
    if (S.ptr.down && held && Math.abs(S.ptr.px - px0) > 4) user = 2.5;
    if (user > 0){ if (!S.ptr.down){ user -= dt; held = false; if (user <= 0) tt = ins > .9 ? 4.6 : 0; } const w = i0 - (S.ptr.px - px0) / (S.w * .36); if (S.ptr.down){ const over = clamp(-w * 1.6); if (ang < .02){ ins = clamp(w); if (ins < .008) ins = 0; } const lim = wrong ? .06 : .8; if (ins < .01) ang += (Math.min(lim, over * .8) - ang) * Math.min(1, dt * 16); } else ang += (0 - ang) * Math.min(1, dt * 8); return; }
    tt += dt; if (tt > DUR){ tt = 0; if (mode === 0) wrong = 1 - wrong; } if (mode) wrong = mode - 1;
    ins = track([[0, 1], [.35, 1], [2.2, 0, ease.inOutSine], [5.35, 0], [6.9, 1, ease.inOutSine]], tt);
    ang = wrong ? track([[0, 0], [2.6, 0], [2.75, .065], [3.05, .02], [3.2, .07], [3.5, .02], [3.65, .07], [4.1, 0]], tt, ease.outQuad) : track([[0, 0], [2.55, 0], [3.35, .8, ease.inOutCubic], [4.2, .8], [4.85, 0, ease.inOutCubic]], tt);
  };
  S.frame = () => {
    const slide = ins * 2.55, tip = 1.14 - slide, K = keys[wrong]; keys.forEach((k, i) => { k.g.visible = i === wrong; k.g.position.x = tip; }); plug.rotation.x = ang;
    X.forEach((x, i) => { let y = -.2; for (let e = -.09; e <= .0901; e += .015) y = Math.max(y, K.f(tip - x + e) - Math.max(0, Math.abs(e) - .03) * 1.0); kp[i].position.y = y; const t = ang > .1 ? .5 : y + Ls[i]; dp[i].position.y = t; sps[i].position.y = t + .46; sps[i].scale.y = 1.71 - t - .46; off[i] = t - .5; });
    // 狭い画面では、かぎが入るにつれてカメラが寄る（かぎの頭から奥の金具まで、いつも切らない）
    if (nar){ const L = tip - 3.95, W = 1.75 - L + .4, d = S.cam.position.distanceTo(S.target); G.position.x = S.target.x - (L + 1.75) / 2; S.cam.fov = 2 * Math.atan(S.h / S.w * W / 2 / d) * 180 / PI; S.cam.updateProjectionMatrix(); }
  };
  // 境目の線と、またいでいるピンの印
  const off = [0, 0, 0, 0, 0], V = new T.Vector3(), scr = (x, y) => { V.set(x, y, .06).applyMatrix4(G.matrixWorld).project(S.cam); return [(V.x + 1) / 2 * S.w, (1 - V.y) / 2 * S.h]; };
  S.after = (c, pw) => {
    const k = pw / S.w, on = ins < .002, bads = off.filter(v => Math.abs(v) > .03).length, ok = on && !bads, a = scr(A - .12, .5), b = scr(B + .1, .5), u = Math.hypot(...scr(1, .5).map((v, i) => v - scr(0, .5)[i])); c.save(); c.scale(k, k); c.lineCap = 'round';
    for (const [lw, st] of [[5, 'rgba(20,28,24,.55)'], [2.4, ok ? '#ffe45c' : '#ffffff']]){ c.lineWidth = lw; c.strokeStyle = st; c.setLineDash(ok ? [] : [7, 6]); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } c.setLineDash([]);
    if (on && bads) off.forEach((v, i) => { if (Math.abs(v) < .03) return; const [x, y] = scr(X[i], .5 + v / 2); for (const [lw, st] of [[7, '#1c2521'], [3.6, '#ffffff']]){ c.lineWidth = lw; c.strokeStyle = st; c.beginPath(); c.ellipse(x, y, u * .19, u * (.19 + Math.abs(v) / 2), 0, 0, TAU); c.stroke(); }
      // 回そうとして引っかかった瞬間：輪のまわりに短い線
      const hit = smooth(.045, .066, ang); if (hit > 0){ c.globalAlpha = hit; c.strokeStyle = '#ffd24a'; c.lineWidth = 3; c.beginPath(); for (const a of [-2.7, -2.2, -.95, -.45]){ const r0 = u * .27, r1 = u * (.33 + .07 * hit); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 1.15); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 1.15); } c.stroke(); c.globalAlpha = 1; } });
    const s = on ? (ok ? (ang > .05 ? 'そろったので、筒が回る' : '5本の切れ目が、境目にそろった') : `${bads}本が境目をまたいで、回らない`) : (wrong ? 'ちがうかぎ（青）' : '合うかぎ（銀）'); c.font = `700 ${nar ? 14 : 15}px system-ui, sans-serif`; c.fillStyle = ok ? '#ffe45c' : '#fdf8ea'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(s, nar ? 14 : 24, nar ? 24 : 30); c.restore();
  };
}


/* ---- 絞り羽根 ---- */
const STOPS = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16'];
function iris(S, ctl, setSlider){
  const { g, w, h, dpr } = S, nar = w < 560, N = 9, ri = .8, ww = .42, RP = 1.0, SPAN = 2.75;
  // 主役は画面いっぱいの写真。羽根は左下の小さな窓で見せる
  const R = nar ? w * .118 : Math.min(h * .235, w * .1), lx = R * 1.36 + (nar ? 12 : 24), ly = h - R * 1.36 - (nar ? 12 : 22);
  // 開きの半径 a（0.8 が開放）から、羽根の回る角度を求める。穴は「9つの円の重なり」
  const angOf = (a) => 2 * Math.asin(clamp((ri - a) / (2 * RP), 0, 1)), ctr = (i, al) => { const p = i / N * TAU, px = Math.cos(p), py = Math.sin(p), c = Math.cos(al), s = Math.sin(al); return [px - (px * c - py * s), py - (px * s + py * c)]; };
  const hole = (al, n = 72) => { const C = [...Array(N)].map((_, i) => ctr(i, al)), P = new Path2D(); for (let k = 0; k < n; k++){ const f = k / n * TAU, dx = Math.cos(f), dy = Math.sin(f); let m = 9; for (const [cx, cy] of C){ const b = dx * cx + dy * cy; m = Math.min(m, b + Math.sqrt(Math.max(0, b * b - (cx * cx + cy * cy) + ri * ri))); } m = Math.max(.004, m); k ? P.lineTo(dx * m, dy * m) : P.moveTo(dx * m, dy * m); } P.closePath(); return P; };
  const mk = (a, b, s = 1) => { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(a * s)); c.height = Math.max(2, Math.round(b * s)); const q = c.getContext('2d'); q.scale(s, s); return [c, q]; };
  // 写真：夜の川辺。先に1枚描き、ぼけは縮めた絵を重ねて作る
  const rd = rng(21), [base, q] = mk(w, h), HZ = h * .6;
  { const G = q.createLinearGradient(0, 0, 0, h); G.addColorStop(0, '#18202d'); G.addColorStop(.5, '#4a3a3a'); G.addColorStop(.59, '#7a4d38'); G.addColorStop(.605, '#1d2024'); G.addColorStop(1, '#14171b'); q.fillStyle = G; q.fillRect(0, 0, w, h);
    for (let i = 0, x = -10; x < w + 20; i++){ const bw = h * (.1 + rd() * .16), bh = h * (.1 + rd() * .28); q.fillStyle = ['#20232b', '#292731', '#181c24'][i % 3]; q.fillRect(x, HZ - bh, bw, bh); q.beginPath(); q.moveTo(x - 4, HZ - bh); q.lineTo(x + bw / 2, HZ - bh - h * .05); q.lineTo(x + bw + 4, HZ - bh); q.fill(); for (let a = x + 5; a < x + bw - 5; a += h * .042) for (let b = HZ - bh + 6; b < h * .58; b += h * .06) if (rd() < .42){ q.fillStyle = rd() < .7 ? '#e8a95c' : '#f3d59a'; q.fillRect(a, b, h * .017, h * .026); } x += bw + 3; }
    q.globalAlpha = .3; q.save(); q.translate(0, HZ * 2); q.scale(1, -1); q.drawImage(base, 0, HZ * .55, w, HZ * .45, 0, HZ * .55, w, HZ * .45); q.restore(); q.globalAlpha = 1; }
  const lv = [base]; for (let i = 1; i < 6; i++){ const [c, k] = mk(w / 2 ** i, h / 2 ** i); k.imageSmoothingQuality = 'high'; k.drawImage(lv[i - 1], 0, 0, w / 2 ** i, h / 2 ** i); lv.push(c); }
  for (let i = 2; i < 6; i++){ const [c, k] = mk(w / 2, h / 2); k.imageSmoothingQuality = 'high'; k.drawImage(lv[i], 0, 0, w / 2, h / 2); lv[i] = c; }     // 拡大のなめらかさは、ここで1回だけ計算しておく
  const tints = ['255,190,96', '255,132,66', '255,214,150', '188,222,216', '236,88,62'], ball = tints.map(() => mk(1, 1, 132 * dpr));
  const lamps = [], nl = nar ? 7 : 13; for (let i = 0; i < nl; i++){ const u = (i + .5) / nl; lamps.push({ x:u * w, y:h * (.17 + .15 * Math.sin(PI * mod(u * 2, 1))), c:0, s:1, star:1 }); } const n2 = nar ? 6 : 17; for (let i = 0; i < n2; i++) lamps.push({ x:(i + .15 + rd() * .7) / n2 * w, y:h * (.41 + rd() * .19), c:1 + i % 4, s:.62 + rd() * .5, star:i % 3 === 0 });
  const RB = nar ? w * .19 : Math.min(h * .15, w * .15);                                    // 開放のときのボケの半径
  // 手前のガラスのびん（いつもピントが合っている）。1枚だけ描いて重ねる
  const [front, f] = mk(w, h, dpr);
  { const c = w * (nar ? .8 : .7), b = h * .955, s = h * (nar ? .56 : 1); f.fillStyle = '#1b1412'; f.fillRect(0, b - s * .035, w, h); f.fillStyle = '#5a3b2c'; f.fillRect(0, b - s * .035, w, 2);
    f.beginPath(); f.moveTo(c - s * .035, b - s * .56); f.lineTo(c - s * .035, b - s * .42); f.bezierCurveTo(c - s * .04, b - s * .35, c - s * .115, b - s * .34, c - s * .115, b - s * .26); f.lineTo(c - s * .115, b - s * .03); f.quadraticCurveTo(c - s * .115, b, c - s * .09, b); f.lineTo(c + s * .09, b); f.quadraticCurveTo(c + s * .115, b, c + s * .115, b - s * .03); f.lineTo(c + s * .115, b - s * .26); f.bezierCurveTo(c + s * .115, b - s * .34, c + s * .04, b - s * .35, c + s * .035, b - s * .42); f.lineTo(c + s * .035, b - s * .56); f.closePath();
    const J = f.createLinearGradient(c - s * .115, 0, c + s * .115, 0); J.addColorStop(0, 'rgba(20,42,38,.92)'); J.addColorStop(.2, 'rgba(96,142,122,.62)'); J.addColorStop(.55, 'rgba(52,92,78,.55)'); J.addColorStop(1, 'rgba(12,28,26,.95)'); f.fillStyle = J; f.fill(); f.strokeStyle = 'rgba(190,220,204,.5)'; f.lineWidth = 1.2; f.stroke();
    f.strokeStyle = 'rgba(236,246,238,.8)'; f.lineWidth = Math.max(1.6, s * .011); f.lineCap = 'round'; f.beginPath(); f.moveTo(c - s * .085, b - s * .25); f.lineTo(c - s * .085, b - s * .06); f.moveTo(c - s * .018, b - s * .54); f.lineTo(c - s * .018, b - s * .43); f.stroke();
    f.strokeStyle = '#7d8c4a'; f.lineWidth = Math.max(1.6, s * .009); f.beginPath(); f.moveTo(c + s * .01, b - s * .1); f.quadraticCurveTo(c + s * .02, b - s * .55, c - s * .05, b - s * .74); f.stroke(); for (let i = 0; i < 7; i++){ const u = i / 6, x = c - s * .05 + s * .062 * u, y = b - s * (.76 - .2 * u), sd = i % 2 ? 1 : -1, r = s * (.05 + u * .02); f.fillStyle = i ? '#93a558' : '#efe2c4'; f.beginPath(); f.ellipse(x + sd * r * .85, y, r, r * .36, sd * -.55, 0, TAU); f.fill(); } }
  // 羽根の窓：明かりの台・羽根9枚・真ちゅうの環を、それぞれ1枚ずつ先に描く
  const Q = R * dpr, spr = (r, fn) => { const [c, k] = mk(r * 2, r * 2, Q); k.translate(r, r); fn(k); return c; };
  const dish = spr(1.6, k => { k.shadowColor = 'rgba(0,0,0,.65)'; k.shadowBlur = 14 * dpr; k.fillStyle = '#141414'; k.beginPath(); k.arc(0, 0, 1.33, 0, TAU); k.fill(); k.shadowColor = 'transparent'; const C = k.createRadialGradient(-.2, -.25, .05, 0, 0, .95); C.addColorStop(0, '#fff3d6'); C.addColorStop(.55, '#f7c877'); C.addColorStop(1, '#c97d34'); k.fillStyle = C; k.beginPath(); k.arc(0, 0, .95, 0, TAU); k.fill(); });
  const blades = [...Array(N)].map((_, i) => spr(1.32, k => { k.beginPath(); k.arc(0, 0, ri + ww, -.16, SPAN - .25); k.quadraticCurveTo(Math.cos(SPAN) * (ri + ww * .9), Math.sin(SPAN) * (ri + ww * .9), Math.cos(SPAN) * (ri + .04), Math.sin(SPAN) * (ri + .04)); k.arc(0, 0, ri, SPAN, -.1, true); k.closePath(); k.strokeStyle = 'rgba(0,0,0,.42)'; k.lineWidth = .06; k.stroke(); const l = .5 + .5 * Math.cos(i / N * TAU + 3.6), F = k.createLinearGradient(ri, 0, Math.cos(2.4) * ri, Math.sin(2.4) * ri), col = (t) => { const c = 34 + 66 * clamp(l * .75 + t); return `rgb(${c | 0},${c * 1.03 | 0},${c * 1.08 | 0})`; }; F.addColorStop(0, col(.02)); F.addColorStop(.45, col(.34)); F.addColorStop(1, col(-.05)); k.fillStyle = F; k.fill(); k.strokeStyle = 'rgba(214,224,232,.6)'; k.lineWidth = .014; k.stroke(); }));
  const ring = spr(1.66, k => { const B = k.createLinearGradient(-1.3, -1.3, 1.3, 1.3); B.addColorStop(0, '#f0cf86'); B.addColorStop(.35, '#a9772c'); B.addColorStop(.6, '#e0b662'); B.addColorStop(1, '#6d4918'); k.beginPath(); k.arc(0, 0, 1.36, 0, TAU); k.arc(0, 0, 1.2, 0, TAU, true); k.fillStyle = B; k.fill(); k.lineWidth = .012; k.strokeStyle = 'rgba(50,30,8,.7)'; k.stroke(); for (let i = 0; i < N; i++){ k.fillStyle = B; k.beginPath(); k.roundRect(1.0, -.075, .24, .15, .05); k.fill(); k.stroke(); k.fillStyle = '#1b1712'; k.beginPath(); k.roundRect(1.04, -.034, .17, .068, .034); k.fill(); k.rotate(TAU / N); } k.fillStyle = '#ffd98a'; k.beginPath(); k.moveTo(1.36, -.09); k.lineTo(1.36, .09); k.lineTo(1.62, .05); k.lineTo(1.62, -.05); k.closePath(); k.fill(); k.stroke(); });
  let sp = new Spring(0, 7, .42), idx = 0, tt = .3, dir = 1, user = 0, last = -1; S.keep = true;
  S.set = (v) => { user = 4; sp.to = v; idx = Math.round(v); };
  S.box.style.touchAction = 'pan-y'; let d0 = null; S.box.addEventListener('pointerdown', () => { d0 = [S.ptr.px, sp.to]; });
  S.sim = (dt) => {
    if (S.ptr.down && d0 && Math.abs(S.ptr.px - d0[0]) > 5){ user = 3; const v = clamp(d0[1] + (S.ptr.px - d0[0]) / (S.w * .07), 0, 7); sp.to = Math.round(v); idx = sp.to; setSlider(sp.to); }
    if (user > 0){ user -= dt; tt = 0; } else { tt += dt; if (dir > 0 && tt > .62){ tt = 0; idx++; if (idx >= 7){ idx = 7; dir = -1; tt = -1.3; } sp.to = idx; setSlider(idx); } else if (dir < 0 && tt > .3){ idx = 0; dir = 1; sp.to = 0; tt = -1.7; setSlider(0); } }
    if (sp.to < sp.x - 1.5){ sp.hz = 1.5; sp.z = .95; } else { sp.hz = 7; sp.z = .42; } sp.step(dt);
  };
  S.frame = () => {
    const v = clamp(sp.x, -.05, 7.2), a = Math.min(.8, .8 * Math.pow(Math.SQRT1_2, v)), al = angOf(a); if (Math.abs(a - last) < last * .002) return; last = a;     // 羽根が止まっている間は描き直さない
    const H = hole(al), k = a / .8;
    // 奥の景色：ぼけの強さに近い2枚を重ねる
    const bl = clamp(Math.log2(Math.max(1, k * h * .1)), 0, 4.99), k0 = Math.floor(bl); g.drawImage(lv[k0], 0, 0, w, h); g.globalAlpha = bl - k0; if (g.globalAlpha > .01) g.drawImage(lv[k0 + 1], 0, 0, w, h); g.globalAlpha = 1;
    // 明かりのボケ：絞りの穴と同じ形・同じ割合の大きさ
    g.globalCompositeOperation = 'lighter'; const A = clamp(.3 + (1 - k) * .75), star = smooth(4.2, 6.6, v);
    ball.forEach(([c, q], i) => { q.clearRect(0, 0, 1, 1); q.save(); q.translate(.5, .5); q.scale(.48 / a, .48 / a); q.fillStyle = `rgba(${tints[i]},${A})`; q.fill(H); q.strokeStyle = `rgba(${tints[i]},${A * .7})`; q.lineWidth = a * .05; q.stroke(H); q.restore(); });     // 色ごとに1個だけ描き、あとは大きさを変えて貼る
    for (const L of lamps){ const r = Math.max(h * .0075, k * RB * L.s) / .48, b = ball[L.c][0]; g.drawImage(b, L.x - r / 2, L.y - r / 2, r, r); g.globalAlpha = .28; g.drawImage(b, L.x - r / 2, HZ * 2 - L.y + h * .02 - r * .75, r, r * 1.5); g.globalAlpha = 1;
      if (star && L.star){ g.strokeStyle = `rgba(${tints[L.c]},${star * .75})`; g.lineWidth = 1.1; g.beginPath(); for (let i = 0; i < N * 2; i++){ const f = (i + .5) / (N * 2) * TAU, q = h * .055 * star * (i % 2 ? .75 : 1); g.moveTo(L.x, L.y); g.lineTo(L.x + Math.cos(f) * q, L.y + Math.sin(f) * q); } g.stroke(); } }
    g.globalCompositeOperation = 'source-over'; g.drawImage(front, 0, 0, w, h);
    // 羽根の窓
    g.save(); g.translate(lx, ly); g.scale(R, R); g.drawImage(dish, -1.6, -1.6, 3.2, 3.2);
    // 羽根は輪になって重なる。3つに分け、重なりの切れ目が反対側に来る順番で描く
    for (const [c0, st] of [[0, 4], [TAU / 3, 7], [TAU * 2 / 3, 1]]){ g.save(); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1.235, c0 - .01, c0 + TAU / 3 + .01); g.closePath(); g.clip(); for (let j = 0; j < N; j++){ const i = (st + j) % N, [cx, cy] = ctr(i, al); g.save(); g.translate(cx, cy); g.rotate(i / N * TAU + al); g.drawImage(blades[i], -1.32, -1.32, 2.64, 2.64); g.restore(); } g.restore(); }
    const pin = (i) => { const [cx, cy] = ctr(i, al), b = i / N * TAU + al - .13; return [cx + Math.cos(b) * 1.13, cy + Math.sin(b) * 1.13]; }, p0 = pin(0); g.save(); g.rotate(Math.atan2(p0[1], p0[0])); g.drawImage(ring, -1.66, -1.66, 3.32, 3.32); g.restore();
    g.fillStyle = '#fff0c8'; for (let i = 0; i < N; i++){ const [x, y] = pin(i); g.beginPath(); g.arc(x, y, .04, 0, TAU); g.fill(); } g.restore();
  };
}

/* ---- エスカレーター（SVG） ---- */
function escalator(S){
  const { w, h, box } = S, NS = 'http://www.w3.org/2000/svg', nar = w < 560, K = nar ? w / 3.75 : Math.min(h / 4.02, w / 7.4), svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.setAttribute('class', 'mx-m-everyday-svg'); svg.setAttribute('aria-hidden', 'true'); S.cv.remove(); box.prepend(svg);
  const E = (n, a = {}, p = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; }, ID = 'mxe' + Math.random().toString(36).slice(2, 8), root = E('g', { id:ID });
  const INK = '#17484a', PAPER = '#f4ead6', OR = '#ee6c3a', PALE = '#cfdccb', MID = '#7fa79b';
  // 前輪の道：下の平ら→30度→上の平ら→折り返し→裏側（単位は m。上が＋）
  const A30 = PI / 6, r = .78, W = w / K, Hm = h / K, rise = nar ? .66 : 1.1, run = rise / Math.tan(A30), flat = (W - run) / 2 - (nar ? .52 : .75), x0 = nar ? .52 : .75, pts = [], arc = (cx, cy, rr, a, b, n) => { for (let i = 0; i <= n; i++){ const t = lerp(a, b, i / n); pts.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr]); } };
  const tn = r * Math.tan(A30 / 2), xa = x0 + flat, xb = xa + run, RT = .34, gap = RT * 2;
  pts.push([x0, 0]); arc(xa - tn, r, r, -PI / 2, -PI / 2 + A30, 14); arc(xb + tn, rise - r, r, PI / 2 + A30, PI / 2, 14); arc(xb + flat, rise - RT, RT, PI / 2, -PI / 2, 22); { const g2 = r * .8; arc(xb + tn * .9 + .12, rise - gap - g2, g2, PI / 2, PI / 2 + A30, 12); arc(xa - tn * .9 + .12, g2 - gap, g2, -PI / 2 + A30, -PI / 2, 12); } arc(x0, -RT, RT, -PI / 2, -PI * 1.5, 22);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const LEN = cum[cum.length - 1];
  const at = (s) => { s = mod(s, LEN); let a = 0, b = cum.length - 1; while (b - a > 1){ const m = (a + b) >> 1; cum[m] <= s ? a = m : b = m; } const k = inv(cum[a], cum[b], s); return [lerp(pts[a][0], pts[b][0], k), lerp(pts[a][1], pts[b][1], k), Math.atan2(pts[b][1] - pts[a][1], pts[b][0] - pts[a][0])]; };
  const n = Math.round(LEN / .404), P = LEN / n, sTop = cum[31], sBot = cum[80];
  // 段の向き：表では水平のまま。折り返しで逆さになり、裏では道にそって寝る
  const tilt = (s) => { s = mod(s, LEN); const d = at(s)[2]; if (s < sTop) return 0; if (s < sBot) return s < sTop + PI * RT ? lerp(0, -PI, smooth(0, 1, (s - sTop) / (PI * RT))) : mod(d, TAU) - TAU; const u2 = inv(sBot, LEN, s); return lerp(-PI, -TAU, smooth(0, 1, u2)); };
  const OY = h - (nar ? .3 : .34) * K, X = (x) => x * K, Y = (y) => OY - (y + gap - .1) * K, path = (a) => 'M' + a.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('L');
  const bz = [.33, -.19], trail = (s) => { const [x, y] = at(s), t = tilt(s), c = Math.cos(t), k = Math.sin(t); return [x - bz[0] * c - bz[1] * k, y - bz[0] * k + bz[1] * c]; };
  // 背景：版画のように、面と線だけで
  E('rect', { width:w, height:h, fill:PAPER }, root);
  const floor = (a, b, y) => E('path', { d:`M${X(a)} ${Y(y)}H${X(b)}V${h}H${X(a)}Z`, fill:PALE }, root); const body = [...pts.slice(0, 32)].map(p => [p[0], p[1] - .02]);
  E('path', { d:`M0 ${Y(0)}L` + body.map(p => X(p[0]) + ' ' + Y(p[1])).join('L') + `L${w} ${Y(rise)}V${h}H0Z`, fill:PALE }, root);
  E('path', { d:`M${X(x0 - RT - .16)} ${Y(-.02)}` + 'L' + body.map(p => X(p[0]) + ' ' + Y(p[1])).join('L') + `L${X(xb + flat + RT + .16)} ${Y(rise - .02)}V${Y(rise - gap - .3)}H${X(xb + tn + .1)}L${X(xa - tn + .25)} ${Y(-gap - .3)}H${X(x0 - RT - .16)}Z`, fill:'#e6ead8' }, root);
  { const g1 = E('g', { stroke:MID, 'stroke-width':1, opacity:.5 }, root); for (let x = 0; x < W * 1.3; x += .17) E('path', { d:`M${X(x)} ${h}L${X(x - Hm * .5)} ${h - Hm * K}` , 'clip-path':'url(#' + ID + 'c)' }, g1); const d = E('defs'), c = E('clipPath', { id:ID + 'c' }, d); E('path', { d:`M0 ${Y(-.05)}H${X(x0 - RT - .16)}V${Y(-gap - .3)}H${X(xa - tn + .25)}L${X(xb + tn + .1)} ${Y(rise - gap - .3)}H${X(xb + flat + RT + .16)}V${Y(rise - .05)}H${w}V${h}H0Z` }, c); }
  const A = [], Bk = []; for (let i = 0; i <= 260; i++){ A.push(at(i / 260 * LEN)); Bk.push(trail(i / 260 * LEN)); }
  E('path', { d:path(Bk) + 'Z', fill:'none', stroke:'#8fb3a7', 'stroke-width':K * .03, 'stroke-linejoin':'round' }, root); E('path', { d:path(A) + 'Z', fill:'none', stroke:'#5f8a83', 'stroke-width':K * .03, 'stroke-linejoin':'round' }, root);
  for (const [cx, cy] of [[xb + flat, rise - RT], [x0, -RT]]) E('circle', { cx:X(cx), cy:Y(cy), r:K * (RT - .06), fill:PAPER, stroke:'#8fb3a7', 'stroke-width':K * .03 }, root); const spk = [[xb + flat, rise - RT], [x0, -RT]].map(([cx, cy]) => { const q = E('g', {}, root); for (let i = 0; i < 6; i++) E('path', { d:`M0 0L${Math.cos(i * PI / 3) * K * .24} ${Math.sin(i * PI / 3) * K * .24}`, stroke:'#8fb3a7', 'stroke-width':K * .028 }, q); E('circle', { r:K * .06, fill:'#5f8a83' }, q); return { q, cx, cy }; });
  // 段：踏み面・けあげ・前輪・後輪
  const half = Math.round(n / 2), steps = [...Array(n)].map((_, i) => { const q = E('g', {}, root), hot = i === 0 || i === half, k = K; E('path', { d:`M${-.385 * k} ${-.11 * k}H${.015 * k}V${-.03 * k}L${-.02 * k} ${.04 * k}L${-.29 * k} ${.21 * k}H${-.375 * k}Z`, fill:hot ? OR : '#bcd1c5', stroke:hot ? '#a8401a' : 'none', 'stroke-width':k * .018 }, q); if (!hot) E('path', { d:`M${.015 * k} ${-.09 * k}H${-.355 * k}V${.21 * k}`, fill:'none', stroke:INK, 'stroke-width':k * .055 }, q); E('circle', { cx:0, cy:0, r:k * .058, fill:PAPER, stroke:INK, 'stroke-width':k * .026 }, q); E('circle', { cx:-bz[0] * k, cy:-bz[1] * k, r:k * .048, fill:PAPER, stroke:'#5f8a83', 'stroke-width':k * .026 }, q); return q; });
  // 手すりと人
  const rail = pts.slice(0, 32).map(p => [p[0], p[1] + .98]); for (let i = 1; i <= 10; i++){ const a = i / 10 * PI * .92; rail.unshift([x0 - .12 - Math.sin(a) * .3, .68 + Math.cos(a) * .3]); rail.push([xb + flat + .12 + Math.sin(a) * .3, rise + .68 + Math.cos(a) * .3]); } const RD = path(rail), glass = path([[x0 - .1, .1], ...pts.slice(0, 32).map(p => [p[0], p[1] + .12]), [xb + flat + .1, rise + .12]]) + 'L' + [...rail].reverse().map(p => X(p[0]) + ' ' + Y(p[1])).join('L') + 'Z';
  const E0 = (n, a) => { const e = E(n, a, root); root.insertBefore(e, steps[0]); return e; }; E0('path', { d:glass, fill:'#ffffff', opacity:.34 }); E0('path', { d:RD, fill:'none', stroke:INK, 'stroke-width':K * .085, 'stroke-linecap':'round' }); const dash = E0('path', { d:RD, fill:'none', stroke:MID, 'stroke-width':K * .022, 'stroke-dasharray':`${K * .1} ${K * .5}` });
  for (const [a, b, y] of [[-.1, x0 + .1, 0], [xb + flat - .22, W + .1, rise]]) E('rect', { x:X(a), y:Y(y + .125), width:(b - a) * K, height:K * .05, fill:INK }, root); const folk = E('g', {}, root);
  const man = (o) => { const q = E('g', {}, folk), s = K * o.h, leg = () => E('path', { fill:'none', stroke:o.leg, 'stroke-width':s * .085, 'stroke-linecap':'round', 'stroke-linejoin':'round' }, q), l2 = leg(), l1 = leg(), t = E('g', {}, q); if (o.bag) E('path', { d:`M${s * .16} ${-s * .52}h${s * .17}v${s * .2}h${-s * .17}z`, fill:'#d9a441' }, t); E('path', { d:o.coat ? `M${-s * .1} ${-s * .8}Q${s * .02} ${-s * .86} ${s * .1} ${-s * .8}L${s * .16} ${-s * .34}H${-s * .16}Z` : `M${-s * .11} ${-s * .8}Q0 ${-s * .85} ${s * .1} ${-s * .8}L${s * .1} ${-s * .44}H${-s * .11}Z`, fill:o.c }, t); E('circle', { cx:s * .015, cy:-s * .92, r:s * .075, fill:'#e9b48c' }, t); E('path', { d:`M${-s * .075} ${-s * .9}A${s * .085} ${s * .085} 0 0 1 ${s * .08} ${-s * .965}Q${s * .02} ${-s * .94} ${-s * .02} ${-s * .9}Q${-s * .05} ${-s * .86} ${-s * .075} ${-s * .9}`, fill:o.hair }, t); E('path', { d:`M${-s * .01} ${-s * .75}L${s * .05} ${-s * .6}L${s * .17} ${-s * .57}`, fill:'none', stroke:o.arm, 'stroke-width':s * .065, 'stroke-linecap':'round', 'stroke-linejoin':'round' }, t); let bl; if (o.bal){ bl = { l:E('path', { fill:'none', stroke:INK, 'stroke-width':1 }, t), b:E('ellipse', { rx:s * .14, ry:s * .17, fill:'#c9573a' }, t) }; } return { q, l1, l2, t, s, o, bl, sw:0 }; };
  const V = .5, people = [{ k:3, h:1.72, c:INK, arm:'#2c6365', leg:'#33302e', hair:'#33302e', coat:true, bag:true }, { k:Math.round(n * .27) + 1, h:1.18, c:'#e9b44c', arm:'#d79c2f', leg:INK, hair:'#6b3d22', bal:true }, { k:Math.round(n * .8), h:1.6, c:'#7fa79b', arm:'#6a9387', leg:'#6b3d22', hair:'#33302e', coat:true }, { k:Math.round(n * .9), h:1.7, c:'#8a5a3c', arm:'#74492f', leg:INK, hair:'#d8b06a', bag:true }, { k:Math.round(n * .55), h:1.74, c:'#9a5a3c', arm:'#83482e', leg:'#33302e', hair:'#55504a', coat:false }].map(o => man(o));
  const S1 = sTop - .28;
  // 追いかける丸い窓：だいだいの段を、いつも真ん中に大きく映す（同じ絵を <use> で使い回す）
  const LR = nar ? 52 : Math.min(h * .14, 62), LX = LR + (nar ? 12 : 40), LY = LR + (nar ? 10 : 8), ZM = nar ? 1.6 : 1.7; E('circle', { cx:LX, cy:LY }, E('clipPath', { id:ID + 'l' }, E('defs'))).setAttribute('r', LR);
  const lens = E('g', { 'clip-path':`url(#${ID}l)` }), use = E('use', { href:'#' + ID }, lens); E('circle', { cx:LX, cy:LY, r:LR, fill:'none', stroke:OR, 'stroke-width':3 }); const spot = E('circle', { r:K * .42, fill:'none', stroke:OR, 'stroke-width':1.6, 'stroke-dasharray':'5 4' });
  const say = E('text', { x:nar ? LX + LR + 10 : LX + LR + 18, y:LY - 2, fill:INK, 'font-size':nar ? 14 : 17, 'font-weight':700, 'font-family':'system-ui, sans-serif' }), say2 = E('text', { x:nar ? LX + LR + 10 : LX + LR + 18, y:LY + (nar ? 18 : 22), fill:INK, 'font-size':nar ? 12 : 14, 'font-family':'system-ui, sans-serif' }); let fx = null, fy = 0, jump = false, now = ['平らな床', '段がそろう'], txt = '';
  S.sim = (dt, t) => {
    const go = t * V + LEN * .1, s0 = mod(go, LEN), s1 = mod(half * P + go, LEN), end = sTop + PI * RT * .5, s = s0 < end && !(s1 < end && s1 > s0) ? s0 : s1 < end ? s1 : Math.min(s0, s1), [x, y] = at(s), tx = X(x) - .17 * K, ty = Y(y) + .05 * K; if (fx === null){ fx = tx; fy = ty; }
    const dd = Math.hypot(tx - fx, ty - fy); if (dd > K * .5) jump = true; if (jump){ const e = 1 - Math.exp(-dt * 6); fx += (tx - fx) * e; fy += (ty - fy) * e; if (dd < 1.5) jump = false; } if (!jump){ fx = tx; fy = ty; }     // 追う段が替わるときだけ、すべるように移る
    const df = at(s + P)[1] - y; now = s > sTop ? ['裏側へ', '逆さになって戻る'] : df < .012 && (s < P || at(s - P)[1] > y - .012) ? ['平らな床', '段がそろう'] : df > .19 ? ['階段', '段差は約20cm'] : ['変わる所', '段差がずれていく'];
  }; S.sim(1 / 60, 0);
  S.frame = (dt, t) => {
    const go = t * V + LEN * .1; steps.forEach((q, i) => { const s = i * P + go, [x, y] = at(s), a = tilt(s); q.setAttribute('transform', `translate(${X(x).toFixed(2)} ${Y(y).toFixed(2)}) rotate(${(-a * 180 / PI).toFixed(2)})`); });
    if (fx !== null){ use.setAttribute('transform', `translate(${LX} ${LY}) scale(${ZM}) translate(${-fx} ${-fy})`); spot.setAttribute('cx', fx); spot.setAttribute('cy', fy); if (now[0] !== txt){ txt = now[0]; say.textContent = now[0]; say2.textContent = now[1]; } }
    spk.forEach(({ q, cx, cy }) => q.setAttribute('transform', `translate(${X(cx)} ${Y(cy)}) rotate(${(go / RT * 180 / PI) % 360})`)); dash.setAttribute('stroke-dashoffset', -(go * K % (K * .6)));
    people.forEach(m => { const u = mod(m.o.k * P + go, LEN), wk = 1.0, on = .35; let x, y, walk = 0;
      if (u > S1 && u < LEN - 2.2 / wk * V){ const e = (u - S1) / V * wk; x = at(S1)[0] - .17 + e; y = rise + .11; walk = 1; } else if (u >= LEN - 2.2 / wk * V){ const e = (u - LEN) / V * wk; x = at(on)[0] - .17 - on / V * wk + e + on / V * wk - (on) + .0 + on * 0; x = (at(on)[0] - .17) + (u - LEN - on) / V * wk; y = .11; walk = 1; } else if (u < on){ x = (at(on)[0] - .17) + (u - on) / V * wk; y = .11; walk = 1; } else { const [px, py] = at(u); x = px - .17; y = py + .11; }
      const ph = x * 5.2 / m.o.h, sw = walk ? .34 : 0; m.sw = lerp(m.sw, sw, .14); const L = m.s * .46, leg = (p, q0) => { const sn = Math.sin(p) * m.sw, lift = Math.max(0, Math.cos(p)) * m.sw * .28, fx = sn * L * 1.05 + (walk ? 0 : q0 * m.s), fy = -lift * L, k = MX.ik2(0, -L, fx, fy - m.s * .035, L * .465, L * .47, -1); return `M0 ${-L}L${k.ax} ${k.ay}L${k.x} ${k.y}l${m.s * .06} 0`; };
      m.l1.setAttribute('d', leg(ph, .035)); m.l2.setAttribute('d', leg(ph + PI, -.045)); m.q.setAttribute('transform', `translate(${X(x).toFixed(2)} ${Y(y).toFixed(2)})`); m.t.setAttribute('transform', `translate(0 ${(-Math.abs(Math.cos(ph)) * m.sw * m.s * .03).toFixed(2)}) rotate(${(m.sw * 8).toFixed(2)} 0 ${-m.s * .45})`);
      if (m.bl){ const lg = walk ? -.3 : -.05, sway = Math.sin(t * 1.7) * .05, hx = m.s * .17, hy = -m.s * .57, bx = hx + (lg + sway) * m.s * .6, by = -m.s * 1.27; m.bl.lg = lerp(m.bl.lg ?? bx, bx, .06); m.bl.b.setAttribute('cx', m.bl.lg); m.bl.b.setAttribute('cy', by); m.bl.l.setAttribute('d', `M${hx} ${hy}Q${hx} ${(hy + by) / 2} ${m.bl.lg} ${by + m.s * .17}`); } });
  };
}

/* ---- ファスナー ---- */
function zipper(S){
  const { g, w, h } = S, k = clamp(h / 300, .8, 1.3) * (w < 560 ? 1.2 : 1.72), P = 17 * k, cy = h * .52, SL = 78 * k, n = Math.ceil(w / P) + 14, R = rng(8);
  // 布の織り目は先に描いておく
  const tile = (a, b, c) => { const t = document.createElement('canvas'); t.width = t.height = 64; const q = t.getContext('2d'); q.fillStyle = a; q.fillRect(0, 0, 64, 64); for (let y = 0; y < 64; y += 2) for (let x = 0; x < 64; x += 2){ q.fillStyle = (x + y) / 2 % 2 ? b : c; q.globalAlpha = .35 + R() * .4; q.fillRect(x, y, 2, 2); } return g.createPattern(t, 'repeat'); };
  const canvasP = tile('#e0705a', '#cf5f4a', '#ec8570'), tapeP = tile('#28405a', '#1f344b', '#34506c');
  let x = w * .3, v = 0, open = 0, tab = 1, tv = 0, tt = 0, user = 0, gx = 0; const op = new Spring(1, 1.7, .5); dragX(S); S.box.addEventListener('pointerdown', () => { gx = S.ptr.px - x; });
  const PL = (w < 560 ? 44 : 84), RL = 41, lo = Math.max((PL + RL + 6) * k, w * .12), hi = w - (PL + RL + 6) * k;      // 端でも、スライダーと引き手が画面からはみ出さない
  S.sim = (dt) => {
    if (!(dt > 0)) return;                                  // 最初のこまは dt が 0 のことがある（0 で割らない）
    let to; if (S.ptr.down){ user = 1.6; to = clamp(S.ptr.px - gx, lo, hi); } else { user -= dt; if (user > 0) to = x; else { tt += dt; } }
    const px = x; if (user > 0){ x += (to - x) * Math.min(1, dt * 18); tt = -1; } else { const T = 6.4, u = mod(tt, T); const go = track([[0, .2], [.3, .2], [1.0, .52, ease.inOutQuad], [1.35, .5, ease.linear], [2.1, 1, ease.inOutQuad], [3.1, 1], [3.9, .62, ease.inOutQuad], [4.2, .63, ease.linear], [5.2, 0, ease.inOutCubic], [5.7, 0], [6.4, .2, ease.inOutQuad]], u); const goal = lerp(lo, hi, go); x += (goal - x) * Math.min(1, dt * 14); }
    v = lerp(v, (x - px) / dt, .3); op.to = clamp(v / (900 * k), -.5, .5); op.step(dt); const want = clamp(v / (260 * k), -1, 1); tv += ((Math.abs(v) > 14 * k ? Math.sign(v) - tab : Math.sign(tab || 1) - tab) * 130 - tv * 15) * dt; tab = clamp(tab + tv * dt, -1.05, 1.05);
  };
  // 歯は、上の列用と下の列用を1個ずつ先に描いておく。右にこぶ、左にくぼみ。となりの歯のくぼみに、こぶがぴったり入る
  const TS = [-1, 1].map(s => { const c = document.createElement('canvas'), m = k * S.dpr * 1.5; c.width = Math.ceil(20 * m); c.height = Math.ceil(30 * m); const q = c.getContext('2d'); q.scale(c.width / 20, c.height / 30); q.translate(10, 14); const nub = 2.7, my = -4.6, hw = 4.1;
    const body = () => { q.beginPath(); q.moveTo(-hw, 11); q.lineTo(-hw, my + nub); q.arc(-hw, my, nub, PI / 2, -PI / 2, true); q.lineTo(-hw, -8); q.quadraticCurveTo(-hw, -9.6, -hw + 1.6, -9.6); q.lineTo(hw - 1.6, -9.6); q.quadraticCurveTo(hw, -9.6, hw, -8); q.lineTo(hw, my - nub); q.arc(hw, my, nub, -PI / 2, PI / 2); q.lineTo(hw, 11); q.quadraticCurveTo(0, 13, -hw, 11); q.closePath(); };
    q.save(); q.translate(.8, 2.4 * s); body(); q.fillStyle = 'rgba(12,18,28,.4)'; q.fill(); q.restore(); const G = q.createLinearGradient(-5, 0, 7, 0); (s < 0 ? ['#a9b1b7', '#fbfcfc', '#cdd3d7', '#838b92'] : ['#b39a63', '#fbf0cf', '#e0c88f', '#92793f']).forEach((v, i) => G.addColorStop([0, .35, .7, 1][i], v)); body(); q.fillStyle = G; q.fill(); q.strokeStyle = 'rgba(28,34,42,.85)'; q.lineWidth = .9; q.stroke(); q.fillStyle = 'rgba(255,255,255,.75)'; q.fillRect(-1.6, 1, 1.4, 8); return c; });
  // 歯の列の開き。スライダーの前（右）では離れ、通り道の中で寄って、後ろ（左）ではかみ合う
  const half0 = 4.6 * k, sep = (q) => { const u = (q - (x - SL * .42)) / SL; if (u <= 0) return 0; const a = smooth(0, 1, Math.min(1, u)) * 19 * k; const e = Math.max(0, q - (x + SL * .58)), mx = h * .2 * (1 + op.x * .35); return a + mx * (1 - Math.exp(-e / (h * .5))) * (1 + .05 * Math.sin(e / (70 * k) + op.x * 4)); };
  S.frame = () => {
    // 裏地（しま）
    g.fillStyle = '#f3ead8'; g.fillRect(0, 0, w, h); g.fillStyle = '#9db7b0'; for (let i = -h; i < w + h; i += 26 * k){ g.beginPath(); g.moveTo(i, h); g.lineTo(i + 11 * k, h); g.lineTo(i + 11 * k + h * .6, 0); g.lineTo(i + h * .6, 0); g.fill(); }
    const side = (s) => { // s=-1 上、+1 下
      const edge = (off) => { const a = []; for (let q = -10; q <= w + 12; q += 6) a.push([q, cy + s * (sep(q) + off)]); return a; }, line = (a) => a.forEach(([X, Y], i) => i ? g.lineTo(X, Y) : g.moveTo(X, Y)), far = s < 0 ? -20 : h + 20;
      const fill = (off, st) => { g.save(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(30,16,12,.13)'; for (const lw of [20, 13, 7]){ g.lineWidth = lw * k; g.beginPath(); line(edge(off).map(([a, b]) => [a, b + 5 * k])); g.stroke(); } g.beginPath(); line(edge(off)); g.lineTo(w + 20, far); g.lineTo(-20, far); g.closePath(); g.fillStyle = st; g.fill(); g.restore(); };
      fill(2.5 * k, tapeP); fill(24 * k, canvasP);
      g.lineWidth = 3 * k; g.strokeStyle = 'rgba(255,214,196,.4)'; g.beginPath(); line(edge(25.5 * k)); g.stroke();
      // 布のふくらみの陰と、2本の縫い目
      const F = g.createLinearGradient(0, cy + s * 24 * k, 0, cy + s * h * .5); F.addColorStop(0, 'rgba(90,20,10,.0)'); F.addColorStop(.35, 'rgba(255,210,190,.16)'); F.addColorStop(1, 'rgba(90,24,14,.3)'); g.fillStyle = F; g.fillRect(0, s < 0 ? 0 : cy + 20 * k, w, h / 2);
      for (const o of [34, 41]){ g.setLineDash([8 * k, 5 * k]); g.lineCap = 'round'; g.lineWidth = 2.4 * k; g.strokeStyle = 'rgba(80,20,12,.45)'; g.beginPath(); line(edge(o * k + 1.4)); g.stroke(); g.strokeStyle = '#fbe6cf'; g.beginPath(); line(edge(o * k)); g.stroke(); g.setLineDash([]); }
    }; side(-1); side(1);
    // スライダーの外形。まず下の板と、2本の通り道（青緑）と、くさび（黄）を置き、その上に歯を通す
    const plate = () => { g.beginPath(); g.moveTo(-36, -17); g.quadraticCurveTo(-38, -20, -32, -21); g.bezierCurveTo(-8, -23, 6, -33, 26, -34); g.quadraticCurveTo(42, -34, 42, -18); g.lineTo(42, 18); g.quadraticCurveTo(42, 34, 26, 34); g.bezierCurveTo(6, 33, -8, 23, -32, 21); g.quadraticCurveTo(-38, 20, -36, 17); g.closePath(); };
    g.save(); g.translate(x, cy); g.scale(k, k); g.lineJoin = 'round'; g.translate(0, 5); g.strokeStyle = 'rgba(20,14,14,.16)'; for (const lw of [16, 10, 5]){ plate(); g.lineWidth = lw; g.stroke(); } g.translate(0, -5); plate(); g.fillStyle = '#eef3ef'; g.fill(); g.save(); plate(); g.clip();
    for (const s of [-1, 1]){ g.beginPath(); for (let q = -40; q <= 46; q += 3) g.lineTo(q, s * (sep(x + q * k) / k + 5.5)); g.strokeStyle = '#1f9a92'; g.lineWidth = 22; g.lineCap = 'butt'; g.stroke(); }
    { const W = []; for (let q = -4; q <= 44; q += 2){ const y = sep(x + q * k) / k + 4.6 - 9.6 - 1.4; if (y > 0) W.push([q, y]); } g.beginPath(); g.moveTo(W[0][0] - 2.5, 0); W.forEach(([a, y]) => g.lineTo(a, -y)); W.reverse().forEach(([a, y]) => g.lineTo(a, y)); g.closePath(); g.fillStyle = '#ffc531'; g.fill(); g.strokeStyle = '#5a3c08'; g.lineWidth = 1.8; g.stroke(); } g.restore(); g.restore();
    // 歯：1つずつ半分ずれて並び、頭のでっぱりが相手のくぼみにはまる
    const tooth = (X, Y, a, s) => { g.save(); g.translate(X, Y); g.rotate(a); g.scale(k, k * s); g.drawImage(TS[s > 0 ? 1 : 0], -10, -14, 20, 30); g.restore(); };
    for (const s of [-1, 1]) for (let i = 0; i < n; i++){ const q = (i + (s > 0 ? .5 : 0)) * P - 4, e = sep(q), sl = (sep(q + 2) - sep(q - 2)) / 4; tooth(q, cy + s * (e + half0), s * Math.atan(sl), s); }
    // スライダーの上の板は、ふちだけ残して透かす
    g.save(); g.translate(x, cy); g.scale(k, k); g.lineJoin = 'round';
    const B = g.createLinearGradient(0, -34, 0, 34); B.addColorStop(0, '#fbfbfa'); B.addColorStop(.2, '#c5cacd'); B.addColorStop(.52, '#eef0f0'); B.addColorStop(.8, '#9aa1a6'); B.addColorStop(1, '#656c72');
    plate(); g.fillStyle = 'rgba(236,246,250,.1)'; g.fill(); g.strokeStyle = 'rgba(40,46,52,.95)'; g.lineWidth = 7.5; g.stroke(); g.strokeStyle = B; g.lineWidth = 5.2; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-28, -21); g.quadraticCurveTo(0, -24, 20, -32); g.stroke();
    // 引き手：輪は、スライダーの上の細い橋をすべって、引く側の端へ移る。だから中がいつも見える
    const px = RL * clamp(tab * 1.15, -1, 1); for (const [c, lw] of [['rgba(30,36,42,.5)', 2.6], ['rgba(255,255,255,.85)', 1.2]]){ g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(2 - RL, 0); g.lineTo(RL, 0); g.stroke(); } g.fillStyle = B; g.strokeStyle = 'rgba(40,46,52,.9)'; g.lineWidth = 1; for (const q of [4 - RL, RL]){ g.beginPath(); g.roundRect(q - 3.5, -7, 7, 14, 3); g.fill(); g.stroke(); }
    const ln = PL * Math.sin(tab * PI / 2), lift = Math.cos(tab * PI / 2), dr = ln < 0 ? -1 : 1, L = Math.max(14, Math.abs(ln)), T = g.createLinearGradient(0, -12, 0, 12); T.addColorStop(0, '#fffaf0'); T.addColorStop(.55, '#f4e6cb'); T.addColorStop(1, '#c9b48e'); g.translate(px, 0); g.scale(dr, 1); g.globalAlpha = 1 - .5 * lift;
    const e = Math.min(w < 560 ? 18 : 30, L * .42), loop = () => { g.beginPath(); g.roundRect(-3, -9 - lift * 2, e + 9, 18 + lift * 4, 8); }; loop(); g.strokeStyle = 'rgba(40,46,52,.95)'; g.lineWidth = 5; g.stroke(); loop(); g.strokeStyle = '#eef1f1'; g.lineWidth = 2.8; g.stroke();
    const tag = () => { g.beginPath(); g.roundRect(e, -11 - lift * 2, L - e, 22 + lift * 4, 8); }; g.translate(0, 5 + 8 * lift); tag(); g.fillStyle = 'rgba(20,14,14,.28)'; g.fill(); g.translate(0, -5 - 8 * lift); tag(); g.fillStyle = T; g.fill(); g.strokeStyle = 'rgba(96,70,30,.7)'; g.lineWidth = 1; g.stroke(); if (L - e > 22){ g.strokeStyle = 'rgba(150,112,52,.7)'; g.lineWidth = 1.4; g.setLineDash([5, 3.5]); g.beginPath(); g.roundRect(e + 5, -6.5, L - e - 10, 13, 5); g.stroke(); g.setLineDash([]); g.fillStyle = '#7c2f22'; g.beginPath(); g.arc(L - 11, 0, 3.4, 0, TAU); g.fill(); } g.restore();
  };
}

/* ---- ミシン ---- */
function sewing(S){
  const { g, w, h } = S, u = h / 372, cx = Math.max(w * .52, 172 * u), yF = 128 * u, TH = 40 * u, SL = 62 * u, HX = cx, HY = 260 * u, RH = 64 * u, yP = yF + TH, RED = ['#7d1f1a', '#d8412f', '#ff9a80'], YEL = ['#6e5310', '#e9bd3e', '#fff0ae'];
  const frac = (x) => x - Math.floor(x), feed = (F) => { const q = F - .87; return Math.floor(q) + 1 + smooth(0, .26, frac(q)); }, tipY = (F) => (165 - 63 * Math.cos(TAU * F)) * u, take = (F) => { const p = frac(F); return p < .08 ? lerp(.08, 0, ease.outQuad(p / .08)) : p < .8 ? smooth(.08, .8, p) : p < .84 ? 1 : lerp(1, .08, ease.inOutQuad((p - .84) / .16)); };
  let F = .3, rate = .32, bob = 0, slow = true;
  // ゆっくり2針を見せてから、ふつうの速さで6針
  S.sim = (dt) => { const c = mod(F - .3, 9), to = c < 1.96 ? .32 : c < 8.4 ? 1.7 : .32; rate = MX.damp(rate, to, 3.2, dt); slow = rate < .7; F += rate * dt; const p = frac(F); if (p > .87 || p < .1) bob += rate * dt * 1.4; };
  const poly = (a) => { g.beginPath(); a.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); }, thread = (a, C, wd = 5.4) => { g.lineCap = g.lineJoin = 'round'; poly(a); g.strokeStyle = C[0]; g.lineWidth = (wd + 1.8) * u; g.stroke(); g.strokeStyle = C[1]; g.lineWidth = wd * u; g.stroke(); g.save(); g.lineCap = 'butt'; g.setLineDash([3.2 * u, 3.6 * u]); g.strokeStyle = C[2]; g.globalAlpha = .75; g.lineWidth = wd * .42 * u; g.stroke(); g.setLineDash([1.1 * u, 5.7 * u]); g.lineDashOffset = -3.6 * u; g.strokeStyle = C[0]; g.globalAlpha = .55; g.lineWidth = wd * u; g.stroke(); g.restore(); };
  const bez = (a, b, c, n = 22) => [...Array(n + 1)].map((_, i) => { const t = i / n, q = 1 - t; return [q * q * a[0] + 2 * q * t * b[0] + t * t * c[0], q * q * a[1] + 2 * q * t * b[1] + t * t * c[1]]; });
  const steel = (x0, x1, v) => { const G = v ? g.createLinearGradient(0, x0, 0, x1) : g.createLinearGradient(x0, 0, x1, 0); G.addColorStop(0, '#7f888d'); G.addColorStop(.28, '#f4f6f6'); G.addColorStop(.6, '#b3babd'); G.addColorStop(1, '#5d666b'); return G; };
  const on = (th, r = RH) => [HX + Math.sin(th) * r, HY - Math.cos(th) * r];
  // 輪：かまの先（角度 th）に引かれた2本の糸。後ろの1本は円にそい、前の1本は下糸のケースの前を横切る
  const loop = (th) => { const H0 = [cx, yP + 6 * u], P = on(th), B = [H0]; const n = 22; for (let i = 0; i <= n; i++){ const a = lerp(Math.min(.32, th), th, i / n); B.push(on(a, RH + 1 * u)); } const k = th / PI, C = [HX + lerp(RH * .75, -RH * 1.35, clamp(k * .8)), HY - RH * lerp(1.1, .15, clamp(k))], f = bez(H0, C, P, n + 1); return [B, f]; };
  // 変わらない絵（背景・布の織り目・糸巻き・かま）は、先に1枚ずつ描いておく
  const pre = (W, H, fn) => { const c = document.createElement('canvas'); c.width = Math.ceil(W * S.dpr); c.height = Math.ceil(H * S.dpr); const q = c.getContext('2d'); q.scale(S.dpr, S.dpr); fn(q); return c; }, PW = 26 * u;
  const weave = (t, a, b, sh) => pre(w + PW, t, q => { const W = w + PW; q.fillStyle = b; q.fillRect(0, 0, W, t); const p = 13 * u, m = t / 2; q.lineCap = 'round';
    for (const s of [1, -1]){ q.beginPath(); for (let x = -6; x <= W + 6; x += 3) q.lineTo(x, m + s * Math.cos(x / p * PI) * t * .24); q.strokeStyle = sh; q.lineWidth = t * .36; q.stroke(); q.strokeStyle = a; q.lineWidth = t * .27; q.stroke(); }
    for (let x = -p; x < W + p; x += p){ q.fillStyle = sh; q.beginPath(); q.ellipse(x, m, p * .36, t * .3, 0, 0, TAU); q.fill(); q.fillStyle = a; q.beginPath(); q.ellipse(x - .6 * u, m - 1 * u, p * .29, t * .235, 0, 0, TAU); q.fill(); } });
  const cl1 = weave(TH / 2, '#efe3cb', '#b9a683', '#a08d6b'), cl2 = weave(TH / 2, '#a9c3cc', '#6d8d99', '#567682'), back = pre(w, h, q => { let G = q.createLinearGradient(0, 0, 0, yF); G.addColorStop(0, '#e7dac5'); G.addColorStop(1, '#f6eee0'); q.fillStyle = G; q.fillRect(0, 0, w, yP + 2); G = q.createRadialGradient(HX, HY, 10, HX, HY, w * .6); G.addColorStop(0, '#3d5552'); G.addColorStop(1, '#1e2d2c'); q.fillStyle = G; q.fillRect(0, yP, w, h - yP); });
  const CB = 72 * u, bobbin = pre(CB * 2, CB * 2, q => { q.translate(CB, CB); q.shadowColor = 'rgba(0,0,0,.5)'; q.shadowBlur = 14 * u * S.dpr; q.shadowOffsetY = 5 * u; q.fillStyle = steel(-50 * u, 50 * u); q.beginPath(); q.arc(0, 0, 50 * u, 0, TAU); q.fill(); q.shadowColor = 'transparent'; q.fillStyle = '#6e5310'; q.beginPath(); q.arc(0, 0, 41 * u, 0, TAU); q.fill(); for (let r = 14; r < 40; r += 4.4){ q.strokeStyle = '#e9bd3e'; q.lineWidth = 3.6 * u; q.beginPath(); q.arc(0, 0, r * u, 0, TAU); q.stroke(); q.strokeStyle = 'rgba(255,240,174,.7)'; q.lineWidth = 1.1 * u; q.beginPath(); q.arc(0, 0, (r - .8) * u, 3.6, 5.2); q.stroke(); } });
  const hook = pre(CB * 2.4, CB * 2.4, q => { q.translate(CB * 1.2, CB * 1.2); q.beginPath(); q.arc(0, 0, RH + 8 * u, -PI / 2 - 3.7, -PI / 2 - .5); q.quadraticCurveTo(-12 * u, -RH - 7 * u, 5 * u, -RH + 1 * u); q.quadraticCurveTo(-12 * u, -RH + 4 * u, -26 * u, -RH + 14 * u); q.arc(0, 0, RH - 7 * u, -PI / 2 - .5, -PI / 2 - 3.7, true); q.closePath(); q.fillStyle = steel(-RH, RH); q.shadowColor = 'rgba(0,0,0,.45)'; q.shadowBlur = 9 * u * S.dpr; q.fill(); q.shadowColor = 'transparent'; q.strokeStyle = 'rgba(30,38,40,.6)'; q.lineWidth = 1; q.stroke(); });
  const REAR = ['#350d0b', '#8a2a1f', '#b9604c'];                          // 輪の後ろ側の糸は暗くして、前後を見分けやすく
  S.frame = () => {
    const fd = feed(F), m = Math.floor(F - .15), p = F - m, tip = tipY(F), eye = tip - 17 * u, off = fd * SL, X = (j) => cx - (fd - j - 1) * SL, mid = yF + TH * .5, th = TAU * 2 * (F - .56 - m), th1 = TAU * 2 * .28;
    g.drawImage(back, 0, 0, w, h);
    // 送り歯：上がる→左へ→下がる→戻る
    { const q = frac(F - .8), dx = -SL * smooth(.07, .33, q) + SL * smooth(.45, .95, q), dy = 9 * u * (1 - smooth(0, .06, q) + smooth(.34, .42, q)); g.fillStyle = '#c9a24a'; for (const s of [-1, 1]){ const x0 = cx + s * 66 * u - 34 * u + dx * .5 + SL * .25, y0 = yP + 1 * u + dy; g.beginPath(); g.moveTo(x0, y0 + 24 * u); for (let i = 0; i < 6; i++){ g.lineTo(x0 + i * 11 * u, y0 + 5 * u); g.lineTo(x0 + (i * 11 + 3) * u, y0 - 3 * u); } g.lineTo(x0 + 66 * u, y0 + 5 * u); g.lineTo(x0 + 66 * u, y0 + 24 * u); g.fill(); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x0, y0 + 14 * u, 66 * u, 10 * u); g.fillStyle = '#c9a24a'; } }
    g.fillStyle = steel(yP, yP + 13 * u, 1); for (const [a, b] of [[-5, cx - 112 * u], [cx - 18 * u, cx - 9 * u], [cx + 9 * u, cx + 18 * u], [cx + 112 * u, w + 5]]) g.fillRect(a, yP + 1 * u, b - a, 12 * u);
    const pull = clamp((p - .84) / .17), k = ease.inOutQuad(pull), lock = [X(m), mid];
    let lp = null, ends = null; if (p > .56 && p < .84) ends = loop(th); else if (p >= .84 && p < 1.01){ const L = loop(th1), y = lerp(on(th1)[1], mid, k); ends = L.map(a => a.map(([x, yy], i) => { const t = i / (a.length - 1); return [X(m) + (x - cx) * (1 - Math.min(1, k * 1.2)), lerp(yy, lerp(yP, y, t), k)]; })); lp = [X(m) + (on(th1)[0] - cx) * (1 - Math.min(1, k * 1.2)), y]; }
    if (ends) thread(ends[0], REAR);
    // 下糸の入れもの（ボビン）
    g.save(); g.translate(HX, HY); g.drawImage(bobbin, -CB, -CB, CB * 2, CB * 2); g.rotate(-bob); g.fillStyle = steel(-14 * u, 14 * u); g.beginPath(); g.arc(0, 0, 13 * u, 0, TAU); g.fill(); g.fillStyle = '#24312f'; for (let i = 0; i < 3; i++){ g.beginPath(); g.arc(Math.cos(i * TAU / 3) * 8 * u, Math.sin(i * TAU / 3) * 8 * u, 2 * u, 0, TAU); g.fill(); } g.restore();
    // 下糸：入れものから布の裏へ。引き上げられる輪に持ち上げられて、布の中で結ばれる
    { const last = p >= 1.01 ? m : m - 1, a = []; for (let j = last - 9; j <= last; j++){ const x = X(j); if (j > last - 9) a.push([x - SL * .5, yP + 1.5 * u]); a.push([x - 5 * u, yP - 2 * u], [x, mid + 2.5 * u], [x + 5 * u, yP - 2 * u]); } const bx = [HX - 30 * u, HY - 27 * u]; if (lp && lp[1] < HY - RH * .6) a.push([lp[0] - 3 * u, Math.min(lp[1] + 4 * u, yP + 8 * u)], [lp[0], lp[1] + 3 * u]); a.push([cx - 5 * u, yP + 8 * u], bx); thread(a, YEL, 4.6); g.fillStyle = '#5d666b'; g.beginPath(); g.arc(bx[0], bx[1], 4.5 * u, 0, TAU); g.fill(); }
    // 布2枚の断面
    g.drawImage(cl1, -mod(off, PW), yF, w + PW, TH / 2); g.drawImage(cl2, -mod(off + 6 * u, PW), yF + TH / 2, w + PW, TH / 2); g.fillStyle = 'rgba(40,30,20,.35)'; g.fillRect(0, yF + TH / 2 - .7 * u, w, 1.4 * u);
    { const last = p >= 1.01 ? m : m - 1; for (let j = last - 9; j <= last; j++){ const x = X(j); thread([[x - 6 * u, yP - 1 * u], [x - 2.5 * u, mid + 4 * u], [x + 2.5 * u, mid + 4 * u], [x + 6 * u, yP - 1 * u]], YEL, 4.6); } }
    // 縫い終わった上糸
    { const done = p >= 1.01 ? m : m - 1, a = []; for (let j = done - 9; j <= done; j++){ const x = X(j), x1 = X(j + 1), q = j === done; a.push([x - 4 * u, yF - 1 * u], [x - 1 * u, mid - 3 * u], [x + 1 * u, mid - 3 * u], [x + 4 * u, yF - 1 * u]); if (!q) a.push([x + SL * .3, yF - 5 * u], [x + SL * .7, yF - 5 * u]); }
      const last = a[a.length - 1]; if (p < 1.01) a.push([X(m) - 6 * u, yF - 3 * u], [X(m) - 3 * u, yF + 4 * u]); thread(a, RED);
      // 針のあなの中と、針から天びんまで
      const tk = [cx - 46 * u, (16 + 50 * take(F)) * u], needleIn = eye > yF, ex = cx + .5 * u;
      if (p < .56){ const b = smooth(.5, .56, p); if (needleIn) thread([[X(m) - 4 * u, yF], ...bez([cx - 6 * u, yF + 6 * u], [cx - (7 + 34 * b) * u, lerp((yF + eye) / 2, eye - 6 * u, b)], [ex, eye], 14)], RED); }
      S._up = { tk, ex, needleIn }; if (p >= .56 && p < 1.01 && ends){ thread([[X(m) - 4 * u, yF], [X(m) - 3 * u, yP], ends[1][0]], RED); if (needleIn) thread([[cx, yP + 6 * u], [ex, eye]], RED, 4.8); else thread([[X(m) + 3 * u, yP], [X(m) + 4 * u, yF - 1 * u], [ex, eye]], RED); } else if (p >= 1.01 || !needleIn){ const x = X(m); if (p >= 1.01 || p < .15) thread([[x + 4 * u, yF - 1 * u], [ex, eye]], RED); } }
    // 針
    const n0 = tip - 250 * u, nw = 6 * u; { g.fillStyle = 'rgba(20,26,26,.4)'; g.fillRect(cx - nw - 2 * u, yF, nw * 2 + 4 * u, clamp(tip - yF, 0, TH)); g.fillStyle = steel(cx - nw, cx + nw); g.beginPath(); g.moveTo(cx - nw, n0); g.lineTo(cx - nw, tip - 26 * u); g.quadraticCurveTo(cx - nw, tip - 9 * u, cx, tip); g.quadraticCurveTo(cx + nw, tip - 9 * u, cx + nw, tip - 26 * u); g.lineTo(cx + nw, n0); g.fill(); g.strokeStyle = 'rgba(50,58,62,.7)'; g.lineWidth = 1; g.stroke(); g.fillStyle = 'rgba(60,68,72,.45)'; g.fillRect(cx - 1.3 * u, n0, 2.6 * u, 250 * u - 32 * u); g.fillStyle = '#243230'; g.beginPath(); g.ellipse(cx, eye, 2.9 * u, 6.4 * u, 0, 0, TAU); g.fill(); g.strokeStyle = RED[1]; g.lineWidth = 4.4 * u; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 1.5 * u, eye + 1 * u); g.lineTo(cx + 1.5 * u, eye - 1.5 * u); g.stroke(); const c = tip - 112 * u; g.fillStyle = steel(cx - 17 * u, cx + 17 * u); g.beginPath(); g.roundRect(cx - 15 * u, c - 90 * u, 30 * u, 96 * u, 4 * u); g.fill(); g.fillStyle = '#5d666b'; g.beginPath(); g.roundRect(cx + 13 * u, c - 14 * u, 15 * u, 10 * u, 3 * u); g.fill(); }
    if (ends) thread(ends[1], RED);
    // かま：先のとがった環が、針の2倍の速さで回る
    g.save(); g.translate(HX, HY); g.rotate(th); g.drawImage(hook, -CB * 1.2, -CB * 1.2, CB * 2.4, CB * 2.4); g.restore();
    // 押さえ金と天びん
    { g.fillStyle = steel(yF - 30 * u, yF - 1 * u, 1); g.beginPath(); g.moveTo(cx - 64 * u, yF - 9 * u); g.quadraticCurveTo(cx - 62 * u, yF - 1 * u, cx - 50 * u, yF - 1 * u); g.lineTo(cx - 13 * u, yF - 1 * u); g.lineTo(cx - 13 * u, yF - 13 * u); g.lineTo(cx - 48 * u, yF - 13 * u); g.closePath(); g.fill(); g.beginPath(); g.moveTo(cx + 13 * u, yF - 1 * u); g.lineTo(cx + 60 * u, yF - 1 * u); g.lineTo(cx + 78 * u, yF - 14 * u); g.lineTo(cx + 44 * u, yF - 13 * u); g.lineTo(cx + 44 * u, -5); g.lineTo(cx + 30 * u, -5); g.lineTo(cx + 30 * u, yF - 13 * u); g.lineTo(cx + 13 * u, yF - 13 * u); g.closePath(); g.fill();
      const { tk, ex } = S._up, pv = [cx - 150 * u, 40 * u], A = Math.atan2(tk[1] - pv[1], tk[0] - pv[0]), L = Math.hypot(tk[0] - pv[0], tk[1] - pv[1]); g.save(); g.translate(...pv); g.rotate(A); g.fillStyle = steel(-8 * u, 8 * u, 1); g.beginPath(); g.roundRect(-10 * u, -7 * u, L + 18 * u, 14 * u, 7 * u); g.fill(); g.fillStyle = '#46504f'; g.beginPath(); g.arc(0, 0, 4 * u, 0, TAU); g.arc(L, 0, 3.6 * u, 0, TAU); g.fill(); g.restore(); const td = [cx - 96 * u, 88 * u]; thread([[-6, 74 * u], td, tk], RED, 4.6); const gy = Math.max(26 * u, Math.min(tip - 104 * u, yF - 24 * u)); thread([tk, [cx - 9 * u, gy]], RED, 4.6); thread([[cx - 9 * u, gy], [cx - 3 * u, Math.min(eye - 12 * u, yF - 3 * u)], ...(eye < yF ? [[ex, eye]] : [])], RED, 4.6); for (const r of [13, 6]){ g.fillStyle = r > 8 ? steel(td[0] - 13 * u, td[0] + 13 * u) : '#c9a24a'; g.beginPath(); g.arc(td[0], td[1], r * u, 0, TAU); g.fill(); } }
    // いま、どの段階か（速く動いている間は、ちらつかないように全部同じ濃さ）
    { const st = !slow ? -1 : p < .54 ? -1 : p < .64 ? 0 : p < .84 ? 1 : p < 1.06 ? 2 : -1, fs = 14, nm = ['すくう', 'くぐる', '結ぶ']; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `700 ${fs}px system-ui, sans-serif`; let x = w - 12 - fs * 8 - 72; nm.forEach((t, i) => { const W = g.measureText(t).width, on = i === st; if (on){ g.fillStyle = '#ffd76a'; g.beginPath(); g.roundRect(x - 6, h - 30, W + 12, 22, 11); g.fill(); } g.fillStyle = on ? '#1c2a29' : '#dfe9e4'; g.fillText(t, x, h - 18.5); x += W + 12; if (i < 2){ g.fillStyle = '#9fb5ad'; g.fillText('→', x - 1, h - 18.5); x += 24; } }); }
  };
}

/* ---- ピアノ ---- */
function piano(S, ctl){
  const { g, w, h } = S, nar = w < 560, FX = nar ? -2.15 : -2.7, RX = 3.95;
  // 置き場所：広い画面は 左に全体・右に拡大窓。狭い画面は 上に拡大窓・下に全体（どちらも切らない）
  const LW = nar ? { x:12, y:38, w:w - 24, h:h - 72 - (w - 16) / 6.1 * 3.3 } : { x:w - 24 - Math.min(276, w * .31), y:24, w:Math.min(276, w * .31), h:h - 48 };
  const mw = nar ? w - 16 : LW.x - 40, K = Math.min(mw / (RX - FX), nar ? 99 : (h - 66) / 3.32), ox = (nar ? 8 : 22) + (mw - K * (RX - FX)) / 2 - FX * K, oy = h - 20 - .55 * K;
  const Z = nar ? LW.h / 1.06 : LW.w / 1.3, zx = .72, zy = nar ? 1.17 : 1.3;             // 拡大窓の倍率と中心
  // 寸法（1 = 約5cm）。鍵盤の支点が原点
  const DIP = .085, WP = [1.95, .6], JP = [-1.23, .06], JL = .56, TOE = .24, PH = [.42, 1.405], KN = .3, SH = 1.55, TOP = .5;
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  // 鍵盤の沈み u（0〜1）から、横木・突き上げ棒・ハンマーの位置を順に求める
  const wip = (u) => Math.asin(Math.sin(u * DIP) * 1.25 / .7), jp = (u) => { const p = rot(...JP, -wip(u)); return [WP[0] + p[0], WP[1] + p[1]]; };
  const BY = jp(.74)[1] + .1, jt = (u) => Math.asin(clamp((jp(u)[1] + .1 - BY) / TOE, 0, 1));        // 足先が調整ボタンに当たると、棒が倒れる
  const lift = (u) => { const p = jp(u), y = p[1] + JL * Math.cos(jt(u)), r = y - (PH[1] - .185); let a = 0, b = 1.2; for (let i = 0; i < 24; i++){ const m = (a + b) / 2; KN * Math.sin(m) + .1 * (1 - Math.cos(m)) < r ? a = m : b = m; } return (a + b) / 2; };
  let UL = 1; for (let u = .74; u < 1; u += .002) if (jt(u) > .062){ UL = u; break; }
  const BL = lift(UL), BS = BL + .062, BC = .27, YS = PH[1] + SH * Math.sin(BS) + TOP * Math.cos(BS), HXS = PH[0] + SH * Math.cos(BS) - TOP * Math.sin(BS);
  const tail = (() => { const p = rot(SH + .12, -.24, BC), q = [PH[0] + p[0] + .035, PH[1] + p[1]]; return rot(q[0], q[1], -DIP); })();   // 受け止める板は、ここに合わせる
  let u = 0, v = 0, be = 0, vb = 0, free = false, arm = true, chk = false, amp = 0, ph = 0, hold = 0, slow = 1, ts = .2, tt = 0, user = 0, j = 0, say = 0, Lp = 0, hitT = 9, dmp = 0, held = false;
  S.sim = (dt) => {
    if (!(dt > 0)) return;                                  // 最初のこまは dt が 0 のことがある
    user = Math.max(0, user - dt); const on = S.ptr.down; if (on && !held){ held = true; user = 2.6; hold = 9; slow = 0; tt = 6; } if (!on && held){ held = false; hold = .05; }
    const md = ctl ? ctl().k : 0; if (md === 2 && tt < 5.7 && !free && u < .02) tt = 5.9; const a = tt; if (!on) tt += dt; if (tt > (md === 1 ? 5.4 : 9.2)) tt = 0; if (!user) for (const [s, l, sl] of [[.12, .68, 1], [6, .27, 0], [6.6, .27, 0], [7.2, .27, 0], [7.8, .7, 0]]) if (a <= s && s < tt){ hold = l; slow = sl; }
    // 1打目はゆっくり。手を放す前後だけ、さらに遅くする
    const near = !chk && be > BL * .9 && u > .3; ts = MX.damp(ts, slow && (hold > 0 || free || be > .02) ? (near ? .035 : .2) : 1, near ? 30 : 9, dt); const q = dt * ts; hold -= slow ? q : dt; hitT += dt;
    const n = 4, d = q / n; for (let i = 0; i < n; i++){
      if (hold > 0) v = Math.min(v + 60 * d, 5.4); else v += (-60 - v * 6) * d; u += v * d; if (u > 1){ u = 1; v = 0; } if (u < 0){ u = 0; v = 0; }
      const L = lift(Math.min(u, UL)); if (u < .42) arm = true;
      if (!free){ if (arm && u >= UL){ free = true; arm = false; chk = false; vb = clamp(vb, 2.4, 5); } else if (arm){ if (L >= be){ be = Math.min(L, be + 6 * d); vb = clamp((L - Lp) / d, 0, 5); } else { vb -= 30 * d; be = Math.max(L, be + vb * d); if (be === L) vb = 0; } } else { vb -= 30 * d; be = Math.max(Math.min(L, BC * .8), be + vb * d); } }
      else if (chk){ if (u < .8){ free = false; vb = 0; } }
      else { vb -= 9 * d; be += vb * d; if (be >= BS){ be = BS; if (vb > 0){ amp = .085; hitT = 0; ph = 0; } vb = -3.4; } if (vb < 0 && be <= BC){ if (u > .8){ be = BC; chk = true; vb = 0; } else free = false; } }
      Lp = L; }
    j = arm ? jt(u) : Math.max(jt(u), Math.min(j, .2)); dmp = Math.max(0, 2.72 * Math.sin(u * DIP) - .06) * .72; ph += dt; amp *= Math.exp(-dt * (dmp > .02 ? .55 : 11));
    say = !free && u < .02 && be < .02 ? 0 : !free && arm && hold > 0 ? (jt(u) > 0 ? 2 : 1) : free && !chk && vb > 0 ? 3 : free && !chk ? 4 : chk ? 5 : 6;
  };
  // 素材：木目は先に1枚描いて使い回す
  const wood = (a, b, seed) => { const c = document.createElement('canvas'); c.width = 512; c.height = 64; const q = c.getContext('2d'), r = rng(seed); q.fillStyle = a; q.fillRect(0, 0, 512, 64); for (let i = 0; i < 46; i++){ const y = r() * 64, k = r() * 5; q.strokeStyle = b; q.globalAlpha = .12 + r() * .34; q.lineWidth = .5 + r() * 1.3; q.beginPath(); for (let x = 0; x <= 512; x += 32) q.lineTo(x, y + Math.sin(x / 512 * TAU + k) * 2.4); q.stroke(); } const p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(1 / 128, 1 / 128)); return p; };
  const spr = wood('#e3bd83', '#9a6a34', 3), map = wood('#ecd6ac', '#b08a55', 5), wal = wood('#6b3f28', '#2f1810', 7), INK = '#23180f';
  const path = (a) => { g.beginPath(); a.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }, fill = (c, lw = .016, st = INK) => { g.fillStyle = c; g.fill(); if (lw){ g.strokeStyle = st; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } };
  const rr = (x, y, a, b, r, c, lw) => { g.beginPath(); g.roundRect(x, y, a, b, r); fill(c, lw); }, ln = (x0, y0, x1, y1, lw, c, cap = 'round') => { g.lineCap = cap; g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }, disc = (x, y, r, c, lw) => { g.beginPath(); g.arc(x, y, r, 0, TAU); fill(c, lw); };
  const at = (x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); f(); g.restore(); };
  const RED = '#b8322f', GRN = '#4d7d63', BRS = '#dca83f', ORG = '#f0643c', STL = '#dfe5e6';
  // 動かない台と骨組み／動く部品。全体と拡大窓で、同じ絵を2回使う
  const fixed = () => {
    rr(FX - .12, -.55, RX - FX + .2, .2, .03, wal); rr(FX + .16, -.35, .34, .14, .03, RED, .01); rr(-.17, -.35, .34, .14, .03, GRN, .01); rr(2.2, -.35, .36, .14, .03, GRN, .01); rr(2.2, -.21, .36, .05, .02, GRN, .01);
    rr(1.86, .3, .34, .22, .04, wal); rr(-.02, 1.27, .4, .3, .05, wal); ln(.5, 1.27, .5, BY + .1, .045, STL); rr(.3, 1.2, .26, .1, .03, wal);
    { const x = jp(.74)[0] - TOE + .03; rr(x - .09, BY, .18, .07, .02, GRN, .01); rr(x - .07, BY + .07, .14, .07, .02, map); }
    rr(3.55, .04, .3, .2, .03, wal);
  };
  const moving = () => {
    const w0 = wip(u), p = jp(u), hot = !free && arm && hold > 0;
    // 弦と消音具
    const f = (x) => { const e = inv(.12, RX, x); return Math.sin(PI * e) + .3 * Math.sin(TAU * e); }, X = (i) => lerp(.12, RX, i / 40), sw = Math.sin(ph * TAU * 9) * amp; g.lineCap = 'butt'; if (amp > .004){ g.fillStyle = 'rgba(240,246,246,.2)'; g.beginPath(); for (let i = 0; i <= 40; i++) g.lineTo(X(i), YS + f(X(i)) * amp); for (let i = 40; i >= 0; i--) g.lineTo(X(i), YS - f(X(i)) * amp); g.fill(); }
    g.beginPath(); for (let i = 0; i <= 40; i++) g.lineTo(X(i), YS + f(X(i)) * sw); g.strokeStyle = '#f5f8f7'; g.lineWidth = .036; g.stroke(); rr(-.12, YS - .1, .26, .2, .05, BRS); disc(.02, YS, .035, INK, 0);
    const D = 2.98; ln(D, YS + .2 + dmp, D, .36 + dmp, .036, STL); at(3.7, .3, -dmp / .72, () => { rr(-1.05, -.055, 1.12, .11, .03, map); }); disc(3.7, .3, .045, STL, .012); rr(D - .07, .26 + dmp, .14, .12, .02, map); path([[D - .19, YS + .13 + dmp], [D + .19, YS + .13 + dmp], [D + .13, YS + .015 + dmp], [D - .13, YS + .015 + dmp]]); fill('#f4eee0', .012); rr(D - .21, YS + .13 + dmp, .42, .2, .05, '#8d5a3b');
    // 鍵盤（支点のまわりで傾く）
    at(0, 0, u * DIP, () => { rr(FX, -.13, 2.75 - FX, .23, .03, spr); rr(FX - .03, .1, 1.66, .06, .02, '#fffaf0'); rr(FX - .03, -.03, .03, .16, .01, '#fffaf0', .01); rr(1.22, .1, .06, .24, .01, STL, .01); disc(1.25, .37, .07, BRS); ln(tail[0] + .2, .08, tail[0] + .08, tail[1] - .18, .036, STL); at(tail[0] + .075, tail[1] + .02, .08, () => { rr(0, -.24, .09, .46, .03, map); rr(-.065, -.22, .07, .42, .03, RED, .01); }); });
    path([[-.1, -.21], [.1, -.21], [.02, -.1], [-.02, -.1]]); fill(BRS, .012);
    // 横木と突き上げ棒
    at(...WP, -w0, () => { rr(-1.36, -.06, 1.42, .13, .04, map); rr(-.86, -.14, .3, .08, .03, RED, .01); }); disc(...WP, .04, STL, .012);
    at(p[0], p[1], j, () => { path([[-.05, -.04], [.05, -.04], [.042, JL], [-.036, JL], [-.045, .13], [-TOE - .03, .1], [-TOE - .03, .02], [-.05, 0]]); fill(free && !chk ? '#ffd23f' : BRS); }); disc(p[0], p[1], .034, STL, .012);
    // ハンマー
    at(...PH, be, () => { ln(0, 0, SH, 0, .1, INK); ln(0, 0, SH, 0, .068, '#ecd6ac'); disc(KN, -.1, .085, RED, .014); path([[SH - .09, -.2], [SH + .13, -.3], [SH + .1, .2], [SH - .07, .2]]); fill(map);
      g.beginPath(); g.moveTo(SH - .15, .06); g.bezierCurveTo(SH - .29, .24, SH - .16, TOP, SH, TOP); g.bezierCurveTo(SH + .16, TOP, SH + .29, .24, SH + .15, .06); g.closePath(); fill('#fbf5e6'); g.beginPath(); g.moveTo(SH - .09, .07); g.quadraticCurveTo(SH - .13, .25, SH, .33); g.quadraticCurveTo(SH + .13, .25, SH + .09, .07); g.closePath(); fill(RED, .01); }); disc(...PH, .045, STL, .012);
    // 力が伝わっている所の印
    if (hot && u > .02){ const c = rot(1.25, .44, u * DIP), k = rot(KN, -.185, be); for (const [x, y] of [c, [PH[0] + k[0], PH[1] + k[1]]]){ g.fillStyle = ORG; g.beginPath(); g.arc(x, y, .05, 0, TAU); g.fill(); g.strokeStyle = 'rgba(240,100,60,.5)'; g.lineWidth = .025; g.beginPath(); g.arc(x, y, .1 + .02 * Math.sin(ph * 14), 0, TAU); g.stroke(); } }
    if (hitT < .5){ const e = hitT / .5; g.strokeStyle = `rgba(255,210,63,${1 - e})`; g.lineCap = 'round'; g.lineWidth = .045 * (1 - e * .5); for (const a of [-.95, -.5, 0, .5, .95]){ const r0 = .12 + .2 * ease.outCubic(e), r1 = r0 + .15; ln(HXS + Math.sin(a) * r0, YS + .06 + Math.cos(a) * r0, HXS + Math.sin(a) * r1, YS + .06 + Math.cos(a) * r1, g.lineWidth, g.strokeStyle); } }
  };
  const SAY = ['鍵盤を押すと…', '棒が、ハンマーを押し上げる', '足先がボタンに当たり、棒が倒れ始める', '棒が外れた。あとは勢いだけで飛ぶ', '弦を打って、はね返る', '下の板が、ハンマーを受け止める', '指を離すと、全部が元に戻る'];
  const bg = document.createElement('canvas'); bg.width = S.cv.width; bg.height = S.cv.height; { const q = bg.getContext('2d'); q.scale(S.dpr, S.dpr); const G = q.createLinearGradient(0, 0, 0, h); G.addColorStop(0, '#2c4247'); G.addColorStop(1, '#1a2a2e'); q.fillStyle = G; q.fillRect(0, 0, w, h); q.shadowColor = 'rgba(0,0,0,.45)'; q.shadowBlur = 18; q.shadowOffsetY = 6; q.fillStyle = '#41626a'; q.beginPath(); q.roundRect(LW.x, LW.y, LW.w, LW.h, 12); q.fill(); }
  const view = (cx, cy, k, sx, sy) => { g.translate(cx, cy); g.scale(k, -k); g.translate(-sx, -sy); };
  S.frame = () => {
    g.drawImage(bg, 0, 0, w, h);
    g.save(); view(ox, oy, K, 0, 0); fixed(); moving(); g.strokeStyle = '#f5e7c8'; g.lineWidth = 1.4 / K; g.setLineDash([5 / K, 4 / K]); g.beginPath(); g.roundRect(zx - LW.w / Z / 2, zy - LW.h / Z / 2, LW.w / Z, LW.h / Z, .06); g.stroke(); g.setLineDash([]); g.restore();
    g.save(); g.beginPath(); g.roundRect(LW.x, LW.y, LW.w, LW.h, 12); g.clip(); view(LW.x + LW.w / 2, LW.y + LW.h / 2, Z, zx, zy); fixed(); moving(); g.restore(); g.strokeStyle = '#f5e7c8'; g.lineWidth = 2; g.beginPath(); g.roundRect(LW.x, LW.y, LW.w, LW.h, 12); g.stroke();
    g.font = `700 ${nar ? 13 : 15}px system-ui, sans-serif`; g.textBaseline = 'middle'; g.fillStyle = say === 3 ? '#ffd23f' : '#fdf6e6'; g.textAlign = nar ? 'center' : 'left'; g.fillText(SAY[say], nar ? w / 2 : 24, nar ? 20 : 30);
  };
}

/* ---- 洗濯機 ---- */
function washer(S, ctl){
  const { g, w, h } = S, Q = Math.min(w, h) * .378, cx0 = w / 2, cy0 = h / 2 - 2, R = Q * .66, GAP = Q * .105, rd = rng(12), F0 = 1.35, Z0 = .085;
  // 服8枚：形（シャツ・くつ下・タオル）、色、しまの色
  const TEE = [[-.2, -.82], [0, -.7], [.2, -.82], [.55, -.8], [1, -.3], [.74, -.06], [.5, -.3], [.46, .3], [.56, .86], [.1, .92], [-.5, .84], [-.44, .2], [-.5, -.3], [-.76, -.08], [-.98, -.36], [-.56, -.8]], SOCK = [[-.42, -.95], [.16, -.95], [.2, -.2], [.3, .18], [.8, .5], [.72, .92], [.2, .96], [-.32, .6], [-.4, 0]], TOWEL = [[-.8, -.7], [-.3, -.84], [.3, -.66], [.86, -.82], [.72, -.2], [.9, .3], [.7, .86], [.1, .7], [-.4, .9], [-.88, .72], [-.7, .1]];
  const cols = [[TEE, '#d9563f', '#f5e9d8'], [TOWEL, '#2f4f6f', '#dfe8ea'], [TEE, '#e8b13f', null], [TEE, '#f6f1e6', '#7fa8b4'], [TOWEL, '#5f8f7b', null], [SOCK, '#d9563f', null], [TEE, '#f6f1e6', null], [SOCK, '#2f4f6f', null]];
  const pre = (r, fn) => { const c = document.createElement('canvas'), d = S.dpr; c.width = c.height = Math.ceil(r * 2 * d); const q = c.getContext('2d'); q.scale(d, d); q.translate(r, r); fn(q); return { c, r }; }, put = (p, al = 1) => { g.globalAlpha = al; g.drawImage(p.c, -p.r, -p.r, p.r * 2, p.r * 2); g.globalAlpha = 1; };
  const items = cols.map(([shape, c, st], i) => { const sz = .92 + rd() * .22, s = R * .37 * sz * (shape === SOCK ? .78 : 1), P = []; shape.forEach(([px, py], j) => { const [nx, ny] = shape[(j + 1) % shape.length]; P.push([(px + (rd() - .5) * .16) * s, (py + (rd() - .5) * .16) * s], [((px + nx) / 2 + (rd() - .5) * .14) * s, ((py + ny) / 2 + (rd() - .5) * .14) * s]); });
    // しわの寄った布を1枚ずつ先に描く。折り目は、つまんだ1点から広がる暗い線と明るい線の組
    const pic = pre(s * 1.35, q => { const sh = () => { q.beginPath(); P.forEach((p, i) => { const n = P[(i + 1) % P.length], m = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]; i ? q.quadraticCurveTo(p[0], p[1], m[0], m[1]) : q.moveTo(m[0], m[1]); }); q.quadraticCurveTo(P[0][0], P[0][1], (P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2); q.closePath(); };
      sh(); q.shadowColor = 'rgba(18,34,44,.55)'; q.shadowBlur = s * .16 * S.dpr; q.fillStyle = c; q.fill(); q.shadowColor = 'transparent'; q.save(); sh(); q.clip(); const k0 = rd() * TAU;
      if (st){ q.strokeStyle = st; q.lineWidth = s * .13; for (let i = -4; i < 5; i++){ q.beginPath(); for (let a = -1.2; a <= 1.21; a += .1) q.lineTo(a * s, (i * .3 + .09 * Math.sin(a * 5 + k0 + i) + .05 * Math.sin(a * 11 + i * 2)) * s); q.stroke(); } }
      q.lineCap = q.lineJoin = 'round'; const px = (rd() - .5) * .5 * s, py = (rd() - .5) * .5 * s; for (let i = 0; i < 9; i++){ const f = k0 + i / 9 * TAU + (rd() - .5) * .5, L = s * (.45 + rd() * .55), bend = (rd() - .5) * .7, line = (o) => { q.beginPath(); q.moveTo(px + Math.cos(f) * s * .1 + o, py + Math.sin(f) * s * .1 + o); q.quadraticCurveTo(px + Math.cos(f + bend) * L * .6 + o, py + Math.sin(f + bend) * L * .6 + o, px + Math.cos(f + bend * .3) * L + o, py + Math.sin(f + bend * .3) * L + o); q.stroke(); }; for (const [lw, col] of [[.17, 'rgba(16,22,40,.13)'], [.08, 'rgba(16,22,40,.2)']]){ q.lineWidth = s * lw; q.strokeStyle = col; line(0); } q.lineWidth = s * .05; q.strokeStyle = 'rgba(255,255,255,.42)'; line(-s * .06); }
      sh(); q.strokeStyle = 'rgba(16,22,40,.28)'; q.lineWidth = s * .09; q.stroke(); q.restore(); });
    return { pic, m:sz * sz, home:i / 8 * TAU + (rd() - .5) * .3, clump:.35 + (i - 3.5) * .27, a:.35 + (i - 3.5) * .27, r:.5 + .1 * Math.sin(i * 2.4), rot:rd() * TAU }; });
  let ang = 0, om = 0, x = 0, y = 0, vx = 0, vy = 0, tt = 0, ph = 'load', con = 0, spread = 0, shake = 0, sv = 0, stir = 0, dry = 0, pmode = 0, hit = { t:9, a:0 }; const drops = [...Array(90)].map(() => ({ on:false }));
  const go = (p) => { ph = p; tt = 0; con = 0; };
  S.sim = (dt) => {
    tt += dt; const mode = ctl().k; if (mode !== pmode){ pmode = mode; go('load'); } let to = 0, rate = 1.6;
    // 進み方：そのまま回す → 大きく振れて箱に当たる → 止めてほぐす → もう一度回す
    if (ph === 'load'){ spread = MX.damp(spread, mode === 2 ? 1 : 0, 6, dt); dry = 0; if (tt > .55) go('spin'); }
    else if (ph === 'spin'){ to = TAU * 3.3; rate = 1.35; if (con > 1.1 && mode !== 1) go('stop'); if (tt > (mode === 1 ? 6.5 : 7.4)) go('end'); if (om > TAU * 1.6) dry = Math.min(1, dry + dt * .25); }
    else if (ph === 'stop'){ rate = 3.4; if (tt > 1.35) go('stir'); }
    else if (ph === 'stir'){ stir = Math.sin(tt * TAU / 1.05) * 5.2 * Math.sin(PI * clamp(tt / 2.3)); spread = Math.max(spread, smooth(.2, 2.1, tt)); if (tt > 2.3){ stir = 0; go('spin'); } }
    else if (ph === 'end'){ rate = 2.2; if (tt > 2.6) go('load'); }
    om += clamp(to - om, -rate * 6 * dt, rate * 2.1 * dt * (to ? smooth(0, .5, tt) : 1)); const o = om + stir; ang += o * dt;
    let mx = 0, my = 0, M = 0; const hold = smooth(2, 9, om); items.forEach((q, i) => { q.a = lerp(q.clump, q.home, clamp(spread * 1.25 - (i % 4) * .08)); q.r = lerp(q.r, lerp(.5 + .1 * Math.sin(i * 2.4), .69, hold), 1 - Math.exp(-dt * 5)); q.rot += stir * dt * (.5 + i * .09) * -1; mx += Math.cos(q.a + ang) * q.m * q.r; my += Math.sin(q.a + ang) * q.m * q.r; M += q.m; });
    // しくみ：つり下げた槽（ばね・減衰）を、片寄りの重さが回りながら引っぱる
    const wn = TAU * F0, E = R * .105, n = 4, d = dt / n; for (let i = 0; i < n; i++){ vx += (-wn * wn * x - 2 * Z0 * wn * vx + E * om * om * mx / M) * d; vy += (-wn * wn * y - 2 * Z0 * wn * vy + E * om * om * my / M) * d; x += vx * d; y += vy * d; const L = Math.hypot(x, y); if (L > GAP){ if (hit.t > .42){ hit = { t:0, a:Math.atan2(y, x) }; S._nx = x / L; S._ny = y / L; sv += 34; } con += d * 3; const nx = x / L, ny = y / L, vn = vx * nx + vy * ny; x = nx * GAP; y = ny * GAP; if (vn > 0){ vx -= nx * vn * 1.45; vy -= ny * vn * 1.45;  } } }
    sv += (-900 * shake - 11 * sv) * dt; shake += sv * dt; hit.t += dt;
    const want = om > TAU * 1.0 ? (1 - dry * .85) * 60 * dt * Math.min(1, om / (TAU * 2.4)) : 0; let c = want + rd(); for (const q of drops){ if (!q.on && c >= 1){ c--; q.on = true; const a = rd() * TAU; q.a = a; q.r = 1.0; q.va = om * .55; q.vr = .75 + rd() * .5; q.l = 0; } if (q.on){ q.a += q.va * dt; q.va *= 1 - 2.5 * dt; q.r += q.vr * dt; q.l += dt; if (q.r > 1.155) q.on = false; } }
  };
  const cloth = (q, al) => { g.save(); g.translate(Math.cos(q.a) * q.r * R, Math.sin(q.a) * q.r * R); g.rotate(q.a + q.rot * .12); g.scale(.86, 1.12); put(q.pic, al); g.restore(); };
  // 動かない絵は、部品ごとに1枚ずつ先に描いておく
  const rr = Q * .2, IN = Q * .915, tiles = pre(Math.max(w, h) / 2 + 2, q => { const W = Math.max(w, h) / 2 + 2, tl = Q * .36; q.fillStyle = '#c3d4d3'; q.fillRect(-W, -W, W * 2, W * 2); q.strokeStyle = '#dfe9e6'; q.lineWidth = 2.5; q.beginPath(); for (let i = -9; i < 9; i++){ q.moveTo((i + .5) * tl, -W); q.lineTo((i + .5) * tl, W); q.moveTo(-W, (i + .5) * tl); q.lineTo(W, (i + .5) * tl); } q.stroke(); });
  const box = pre(Q * 1.25, q => { q.shadowColor = 'rgba(30,54,60,.5)'; q.shadowBlur = 22 * S.dpr; q.shadowOffsetX = 9 * S.dpr; q.shadowOffsetY = 12 * S.dpr; let G = q.createLinearGradient(-Q, -Q, Q, Q); G.addColorStop(0, '#ffffff'); G.addColorStop(.5, '#f3f1ea'); G.addColorStop(1, '#d6d7d0'); q.fillStyle = G; q.beginPath(); q.roundRect(-Q, -Q, 2 * Q, 2 * Q, rr); q.fill(); q.shadowColor = 'transparent'; q.fillStyle = '#33454b'; q.beginPath(); q.roundRect(-IN, -IN, IN * 2, IN * 2, rr * .72); q.fill(); q.strokeStyle = 'rgba(255,255,255,.9)'; q.lineWidth = 2; q.stroke(); G = q.createLinearGradient(0, -Q, 0, Q); G.addColorStop(0, 'rgba(0,0,0,.42)'); G.addColorStop(.25, 'rgba(0,0,0,0)'); q.fillStyle = G; q.fill(); });
  const tub = pre(R * 1.42, q => { q.shadowColor = 'rgba(0,0,0,.55)'; q.shadowBlur = 14 * S.dpr; q.shadowOffsetX = 4 * S.dpr; q.shadowOffsetY = 7 * S.dpr; const G = q.createLinearGradient(-R, -R, R, R); G.addColorStop(0, '#e4eeec'); G.addColorStop(1, '#9fb9b8'); q.fillStyle = G; q.beginPath(); q.arc(0, 0, R * 1.2, 0, TAU); q.fill(); q.shadowColor = 'transparent'; q.fillStyle = '#54707a'; q.beginPath(); q.arc(0, 0, R * 1.155, 0, TAU); q.fill(); });
  const drum = pre(R * 1.01, q => { const G = q.createRadialGradient(0, 0, R * .2, 0, 0, R); G.addColorStop(0, '#8b9da3'); G.addColorStop(.72, '#a9b8bc'); G.addColorStop(.86, '#6d8088'); G.addColorStop(1, '#495c64'); q.fillStyle = G; q.beginPath(); q.arc(0, 0, R, 0, TAU); q.fill(); });
  const holes = pre(R * 1.01, q => { q.fillStyle = '#2d3d44'; for (let k = 0; k < 3; k++) for (let i = 0; i < 40; i++){ const f = (i + k * .5) / 40 * TAU, r = R * (.955 - k * .055); q.beginPath(); q.arc(Math.cos(f) * r, Math.sin(f) * r, R * (.0135 - k * .001), 0, TAU); q.fill(); } });
  const fan = pre(R * .54, q => { const G = q.createRadialGradient(-R * .1, -R * .1, 0, 0, 0, R * .52); G.addColorStop(0, '#f2f6f4'); G.addColorStop(1, '#a5bbbb'); q.fillStyle = G; q.beginPath(); for (let i = 0; i <= 90; i++){ const f = i / 90 * TAU, r = R * (.46 + .055 * Math.cos(f * 4)); q.lineTo(Math.cos(f) * r, Math.sin(f) * r); } q.fill(); for (let i = 0; i < 4; i++){ const f = i * PI / 2; q.strokeStyle = 'rgba(90,116,120,.55)'; q.lineWidth = R * .035; q.lineCap = 'round'; q.beginPath(); q.moveTo(Math.cos(f) * R * .12, Math.sin(f) * R * .12); q.quadraticCurveTo(Math.cos(f + .3) * R * .3, Math.sin(f + .3) * R * .3, Math.cos(f) * R * .46, Math.sin(f) * R * .46); q.stroke(); } q.fillStyle = '#d9563f'; q.beginPath(); q.arc(0, 0, R * .075, 0, TAU); q.fill(); });
  const rim = pre(R * 1.06, q => { q.strokeStyle = '#eef3f0'; q.lineWidth = R * .055; q.beginPath(); q.arc(0, 0, R, 0, TAU); q.stroke(); q.strokeStyle = 'rgba(70,94,100,.5)'; q.lineWidth = 1; q.beginPath(); q.arc(0, 0, R * 1.028, 0, TAU); q.stroke(); q.beginPath(); q.arc(0, 0, R * .972, 0, TAU); q.stroke(); q.strokeStyle = 'rgba(255,255,255,.95)'; q.lineWidth = R * .02; q.lineCap = 'round'; q.beginPath(); q.arc(0, 0, R, 3.5, 4.5); q.stroke(); });
  S.frame = () => {
    g.translate(cx0, cy0); put(tiles); g.save(); g.translate(shake * 9 * (S._nx || 0), shake * 9 * (S._ny || 0)); g.rotate(shake * .022); put(box);
    // 箱に当たった所に、短い線を出す
    if (hit.t < .3){ const e = hit.t / .3, c = Math.cos(hit.a), n = Math.sin(hit.a), d = Math.min(Q / Math.max(Math.abs(c), .001), Q / Math.max(Math.abs(n), .001), Q * 1.32), bx = c * d, by = n * d; g.strokeStyle = `rgba(200,58,34,${1 - e * e})`; g.lineCap = 'round'; g.lineWidth = Q * .026; for (const o of [-.75, -.38, 0, .38, .75]){ const a = hit.a + o, r0 = Q * (.05 + .05 * e), r1 = Q * (.13 + .07 * e), ox = -n * o * Q * .22, oy = c * o * Q * .22; g.beginPath(); g.moveTo(bx + ox + Math.cos(a) * r0, by + oy + Math.sin(a) * r0); g.lineTo(bx + ox + Math.cos(a) * r1, by + oy + Math.sin(a) * r1); g.stroke(); } }
    // 槽をつるす4本のばね
    for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]){ const ax = sx * Q * .84, ay = sy * Q * .84, bx = x + sx * R * .85, by = y + sy * R * .85, dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, am = Q * .052; for (const [c, lw] of [['#1c2a2f', Q * .036], ['#e2b64f', Q * .022]]){ g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); g.moveTo(ax, ay); for (let i = 1; i < 12; i++){ const t = .06 + i / 12 * .88, s = i % 2 ? 1 : -1; g.lineTo(ax + dx * t + nx * am * s, ay + dy * t + ny * am * s); } g.lineTo(bx, by); g.stroke(); } g.fillStyle = '#e9ece8'; g.beginPath(); g.arc(ax, ay, Q * .045, 0, TAU); g.fill(); g.fillStyle = '#7e8d90'; g.beginPath(); g.arc(ax, ay, Q * .018, 0, TAU); g.fill(); }
    g.beginPath(); g.roundRect(-IN, -IN, IN * 2, IN * 2, rr * .72); g.clip(); g.translate(x, y); put(tub); if (hit.t < .22){ g.strokeStyle = `rgba(255,214,92,${1 - hit.t / .22})`; g.lineWidth = R * .05; g.beginPath(); g.arc(0, 0, R * 1.175, hit.a - .42, hit.a + .42); g.stroke(); }
    g.lineCap = 'round'; g.strokeStyle = 'rgba(222,242,246,.95)'; g.lineWidth = Math.max(1.5, R * .017); g.beginPath(); for (const q of drops) if (q.on){ const L = clamp(q.va * .016, .01, .16); g.moveTo(Math.cos(q.a - L) * q.r * R, Math.sin(q.a - L) * q.r * R); g.arc(0, 0, q.r * R, q.a - L, q.a); } g.stroke();
    // 中の槽（穴のあいたステンレス）・底の羽根・服。速いときは、少しずつずらして重ね、回る向きにぶらす
    put(drum); const o = Math.abs(om + stir), gn = Math.round(1 + Math.min(5, o * .3)), st = Math.min(.36, o * .024); g.save(); g.rotate(ang); for (let e = 0; e < gn; e++){ g.save(); g.rotate(-st * e / gn); put(holes, Math.min(1, 1.25 / gn)); g.restore(); } put(fan);
    for (let e = gn - 1; e >= 0; e--){ g.save(); g.rotate(-st * e / gn); items.forEach(q => cloth(q, e ? .24 : gn > 3 ? .74 : 1)); g.restore(); } g.restore(); put(rim); g.restore();
    // いまの段階（左上）と、回転の速さ（右下）。だいだいの印が、槽の揺れやすい速さ
    g.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); const sp = om / TAU, fr = Math.min(1, sp / 3.3), say = ph === 'load' ? (ctl().k === 2 ? '広げて入れる' : '片寄ったまま入れる') : ph === 'stop' ? '止める' : ph === 'stir' ? '左右に回して、ほぐす' : ph === 'end' ? '止まる' : con > 0 ? '箱に当たる' : sp < .95 ? '回し始める' : sp < 1.95 ? (spread > .5 ? '静かに通りすぎる' : '大きく揺れ始める') : '水を飛ばす', card = (x, y, W, H) => { g.fillStyle = 'rgba(252,253,250,.94)'; g.beginPath(); g.roundRect(x, y, W, H, 8); g.fill(); };
    g.font = '700 14px system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; card(8, 7, g.measureText(say).width + 20, 25); g.fillStyle = con > 0 && ph === 'spin' ? '#a8321a' : '#1f3238'; g.fillText(say, 18, 20);
    const GW = 172, gx = w - GW - 8, gy = h - 37; card(gx, gy, GW, 31); g.font = '700 12px system-ui, sans-serif'; g.fillStyle = '#1f3238'; g.fillText('速さ', gx + 9, gy + 16); const bx = gx + 40, bw = GW - 50, mk = bx + bw * F0 / 3.3; g.fillStyle = '#d5dedc'; g.fillRect(bx, gy + 19, bw, 6); g.fillStyle = '#2f5f73'; g.fillRect(bx, gy + 19, bw * fr, 6); g.fillStyle = '#d2562a'; g.fillRect(mk - 1.5, gy + 15, 3, 13); g.fillStyle = '#a8321a'; g.textAlign = 'center'; g.fillText('揺れやすい', mk + 8, gy + 9);
  };
}

TABS.push({ id:'everyday', label:'身近な機械', icon:'☂', intro:'毎日さわっているのに、中を見たことがない道具の動きです。どれも、しくみを計算して動かしています。押す・引く・回すと、手ごたえの変わる所が分かります。', sections:[
{ title:'手で押す・引く道具', layout:'cards lg', items:[
{ name:'傘がぱんと開く骨組み', en:'Umbrella opening', wide:true, h:470, tags:['3D', '布', '張る', '触れる'],
  desc:'柄にそって輪を押し上げると、支えの棒が8本の骨を外へ押し広げます。はじめに少し沈んで力をため、布が張る所で重くなり、最後に「ぱん」と開き切って、骨の先が大きくしなります。赤い輪が上まで来ると、柄から「はじき」（青緑の留め金）が飛び出し、下から輪を支えます。布に付いていた雨のしずくは、その瞬間に飛びます。力をためてから一気に広がる登場や、メニューを開く動きの手本になります。',
  init:(el) => MX.view3(el, umbrella, { cam:[.3, -.6, 11.5], target:[-.17, .15, 0], fov:19.5, fit:1.15, orbit:false, sun:2.7, sunAt:[-3.5, 5.5, 8], shadow:5, env:.5, still:3, bg:'#e6ddd0', label:'からし色の傘を下から見上げた図。柄の輪が上がると骨と布が広がり、留め金が輪を止める' }),
  recipe:[['ためる', '0.28秒・柄の向きに少し沈む'], ['押し上げる', '0.8秒で64%まで、そこから重くなり 1.25秒で8割'], ['開き切る', 'ばね 2.9Hz・減衰比 0.2（少し行き過ぎて、留め金に受け止められる）'], ['留め金', '輪が通りすぎると、約0.07秒で飛び出す。閉じるときは先に引っこむ'], ['骨のしなり', '開きの62%から始まり、先端で約64度（先ほど強い）'], ['閉じる', '0.22秒の引っかかり → 1.28秒で下ろす'], ['反動', '開いた瞬間、傘全体が前へ動き（3.2Hz）、カメラも約4%寄って戻る（3.4Hz）'], ['しずく', '閉じた布に44個。開き切った瞬間に、ふちの26個が外へ飛ぶ']],
  reduce:'開き切った1枚の絵で止まります。',
  prompt:'three.js で、傘が開く動きを作ってください。生成り（#e6ddd0）の壁の前に、からし色の布・銀の骨8本・赤い輪（#c23a28）・木の持ち手の傘を、下から見上げる角度で置きます。柄の上の輪が上がると、長さの決まった支えの棒が骨を外へ押す、というつながりを計算し、輪の位置は骨の角度から逆算してください。骨はほぼ真下（3度）から水平近く（86度）まで開き、開きの62%を過ぎたら布に引かれて先ほど強く下へしなります（先端で約64度）。布は8枚に分け、1枚おきに明るさを変え、骨に近い所を暗くして、張りとふくらみを見せます。骨の間が狭いときは余った布が外へたるみ、閉じると柄に巻きつくようにします。時間は、0.28秒ためて（傘全体が柄の向きに少し沈む）、0.8秒で64%、重くなって1.25秒で8割。残りはばね（2.9Hz・減衰比0.2）で「ぱん」と行き過ぎます。輪が通りすぎた所で、柄から青緑の小さな留め金（はじき）が飛び出し、戻ってくる輪を下から受け止めます。閉じるときは、先に留め金が引っこみ、そのあと輪が下がります。開き切った瞬間は、傘全体が少し前へ動き、カメラも4%ほど寄ってから戻ります。水のしずくは、閉じた布に44粒付けておき、この瞬間に、ふちの粒だけを外へ飛ばします。壁の影は、ぼかした薄い丸1枚で、画面の端で切れない大きさにします。3秒ほど開いたあと、1.5秒で閉じて繰り返します。ボタンでも開閉でき、動きを減らす設定では開いた絵で止めてください。',
  code:"// 骨の角度から、柄の輪の高さを逆算する（棒の長さ c は変わらない）\nconst J = pointOnRib(open, 0.98);            // 骨と支え棒のつなぎ目 [外へ, 高さ]\nrunner.y = J.y - Math.sqrt(c*c - (J.x - 0.08)**2);\n// 8割までは手で押す。残りは布の張りでひとりでに開く\nif (t < 1.25) open = keys([[0, 0], [0.28, 0], [0.8, 0.64], [1.25, 0.8]], t);\nelse open = spring.step(dt);                 // 目標 1・2.9Hz・減衰比 0.2\nif (latched && open < 0.985){                // 留め金が輪を受け止める\n  open = 0.985;\n  spring.v = Math.abs(spring.v) * 0.3;\n}" },
{ name:'端から順にかみ合うファスナー', en:'Zipper meshing', wide:true, h:320, tags:['2D', 'ドラッグ', '布', '順番'],
  desc:'スライダーの中のY字の通り道が、左右の歯を寄せて1つずつ半分ずらしてはめていきます。戻すと、中のくさびが同じ道で歯を分けます。上の板を透かしたので、青緑の2本の道と、黄色のくさびが見えます。歯は右がこぶ、左がくぼみで、はまると1本の鎖になります。左右にドラッグして動かせます。端から順につながる進み具合の表示や、画面を左右に開く場面転換に使えます。',
  init:(el) => MX.view2(el, zipper, { still:1.2, bg:'#e0705a', label:'サーモン色の布のファスナー。透けたスライダーの中で、2本の道を通った歯が端から順にかみ合う' }),
  recipe:[['往復', '6.4秒で1回・途中で1度止まって持ち直す'], ['歯の間かく', '約31px・左右で半分ずれる。右にこぶ、左にくぼみ'], ['スライダー', '長さ約140px・上の板はふちだけ残して透かす'], ['寄せる道', 'スライダーの長さの中で、歯の列を片側 約35 → 0px へ smoothstep'], ['くさび', '歯先の線から少し離した、すき間の形そのまま'], ['引き手', '動く向きへ倒れる・ばね（ばね定数130・減衰15）'], ['布の開き', 'スライダーの速さに合わせて、1.7Hz のばねで少し遅れて揺れる']],
  reduce:'半分ほど閉じた1枚の絵で止まります。',
  prompt:'Canvas 2D で、横向きのファスナーを大きく描いてください。サーモン色（#e0705a）の帆布に生成りのステッチ2本、紺のテープ、銀の歯、開いた所からは生成りとくすんだ緑のしま模様の裏地が見えます。歯は左右とも同じ間かく（約31px）で、下の列だけ半分ずらします。歯の1つ1つは、右の横に丸いこぶ、左の横に同じ大きさのくぼみを持つ形にし、閉じたとき、こぶがとなりの歯のくぼみにぴったり入るようにします。上の列は銀、下の列は薄い金にして見分けます。スライダーの位置 x から、歯1つごとの開きを計算してください。x より左は開き0、スライダーの中（長さ約140px）では smoothstep で開き、右では指数でゆるく広がります。歯は列の傾きに合わせて回します。スライダーは右が広い形で、銀のふちだけを残して上の板を透かします。中には、歯の列が通る2本の道を青緑（#1f9a92）、歯を分けるくさびを黄色（#ffc531）で描き、その上に歯を通します。引き手は、針金の輪の先に生成りの革。輪はスライダーの上の細い橋をすべり、引く側の端へ移ってから外へ倒れるので、くさびと道を隠しません。左右の端で折り返すとき、スライダーと引き手が画面からはみ出さないようにします。自動で6.4秒に1往復し、途中で1度止まってから持ち直します。左右のドラッグでも動かせて、離して1.6秒たつと自動に戻ります。布は速さに引かれて少し遅れて揺れます。',
  code:"// 歯ごとの開き。スライダーの通り道の中でだけ、左右が寄る\nconst gap = (q) => {\n  const u = (q - (x - L * 0.42)) / L;\n  if (u <= 0) return 0;                                  // 後ろ：かみ合っている\n  const inside = smoothstep(Math.min(1, u)) * 19;        // 中：Y字の道で寄せる\n  const after = Math.max(0, q - (x + L * 0.58));         // 前：布が自然に開く\n  return inside + maxOpen * (1 - Math.exp(-after / soft));\n};" },
{ name:'押すたびに一段回るノック式ペン', en:'Click pen cam', wide:true, h:390, tags:['3D', '断面', 'カチッ', '触れる'],
  desc:'同じボタンを押しているのに、1回目は出て、2回目は戻る。その中身です。黄色のつめが溝の端を抜けた瞬間、斜面をすべって回り、浅い段に止まるか深い溝に落ちるかが入れ替わります。横に、筒を平らに開いた図を並べました。黄色が回るつめ、緑が筒の溝、赤がノックの歯です。1回で60度進む様子を目で追えます。オンとオフを1つのボタンで切り替える、手ごたえのある動きに使えます。',
  init:(el) => MX.view3(el, pen, { cam:[-1.6, 3.4, 11], target:[.38, .02, 0], fov:15.5, fit:2.25, orbit:false, floor:.16, sunAt:[-3, 8, 5], env:.6, still:2.95, bg:'linear-gradient(#dfe6df,#cfd9d2)', label:'ペンの断面と、筒を平らに開いた図。赤いノックを押すと、黄色のつめが60度ずつ進み、ペン先が出たり戻ったりする' }),
  recipe:[['押す', '0.7秒・ease-in-out（ゆっくり見せるための速さ）'], ['押したまま', '0.45秒。ここで30度回る'], ['離す', '0.7秒で戻り、残りの30度を回る'], ['溝', '深い溝3つと浅い段3つが交互（つめは3つ・120度おき）'], ['すべる速さ', '1秒に150度まで'], ['くり返し', '3秒ごとに1回押す'], ['ノックの歯', '筒に隠れる所も34%の濃さで重ね、いつも見せる']],
  reduce:'つめが斜面をすべっている途中の1枚の絵で止まります。',
  prompt:'three.js で、ノック式ボールペンの中身を断面で見せ、その横に「筒を平らに開いた図」を Canvas 2D で並べてください。背景は淡い灰緑（#dfe6df）。部品は、赤いノック（#e2573f）、半透明の緑の筒、紺の回転子とつめ3つ、銀のばねと先端です。つめは1つだけ黄色、残り2つは灰色にして、黄色を目で追えるようにします。筒の端には、深い溝3つと浅い段3つを60度おきに交互に作り、間は斜面でつなぎます。ノックの先は、30度ずれた6つの斜めの歯。回転子は、筒の端とノックの歯の「高い方」に押し返され、下り坂が空いていれば1秒150度までの速さで回る、という決まりで動かします。角度のアニメーションを直接書かないでください。平らな図は横が1周360度、縦が前後の位置で、3Dと同じ式から線を引き、図の上に、色の四角と「回るつめ・筒の溝・ノックの歯」の名前を並べ、色は3Dと同じにします。ノックの歯は、筒に隠れる所も薄い赤（34%）と線で重ねて、離れている時も見せます。図の下に「何度回ったか」を矢印と文字で出します。0.7秒で押し（押し切っても、ボタンの頭は少し外に残す）、0.45秒そのまま、0.7秒で離すと60度回り、ペン先の「出る・戻る」が交互に起こります。3秒ごとに自動で押し、「カチッと押す」ボタンも付けます。幅が狭いときは、ペンを縦に立てて左に細く置き、右に平らな図を置いてください。',
  code:"// a = 回転子の角度（度）。筒のふち edge と、ノックの歯 teeth の高い方に乗る\nconst saw   = a => 1 - (a % 60) / 60;\nconst edge  = a => a % 120 === 0 ? 0 : 0.6 + 0.3 * saw(a); // 0 = 深い溝\nconst teeth = a => press + 0.3 * saw(a + 30);\nconst sit   = a => Math.max(edge(a), teeth(a));\nif (sit(a + 0.01) <= sit(a)) a += 150 * dt;                // 下り坂ならすべって回る\nz = Math.max(sit(a), z - 9 * dt);                          // ばねが押し戻す\n// 平らな図も同じ式：横 = 角度、縦 = edge(角度)\nfor (let d = 0; d <= 360; d++) line(d * W / 360, edge(d) * H);" },
{ name:'かぎで一直線にそろうピン錠', en:'Pin tumbler lock', wide:true, h:350, tags:['3D', '断面', 'ドラッグ', '判定'],
  desc:'かぎの山と谷に乗って、5本のピンがばらばらに上下します。合うかぎ（銀）なら、切れ目が境目の線に一直線にそろい、内側の筒が回ります。ちがうかぎ（青）では2本が線をまたぎ、数度で「がたっ」と止まります。またいだピンは白い輪で囲み、引っかかった瞬間に黄色の短い線を出します。右へドラッグすると、入れて回せます。条件が全部そろったときだけ進む、という場面を伝えるのに向いています。',
  init:(el) => { let c = { k:0 }; const off = MX.view3(el, (S) => lock(S, () => c), { cam:[-1.9, 2.6, 8.8], target:[-.5, 1.3, 0], fov:20, fit:2.3, orbit:false, sunAt:[-3, 6, 6], env:.6, floor:.3, still:3.6, bg:'linear-gradient(#3f5a4b,#2f463a)', label:'真ちゅうの錠前の断面。銀のかぎでは5本のピンの切れ目がそろって筒が回り、青いかぎでは2本がまたいで回らない' }); c = MX.panel(el, [['k', 'かぎ', ['交互に', '合うかぎ', 'ちがうかぎ'], 0]]); return off; },
  recipe:[['入れる', '1.85秒・sin の ease-in-out'], ['回す', '0.8秒で約46度・ease-in-out（3乗）。浅めに回し、山と谷を見せる'], ['ちがうかぎ', '約4度で止まり、3回押し直す'], ['抜く', '戻してから 1.55秒'], ['ピン', '5本・下のピンの長さ＝境目の高さ − かぎの谷の高さ'], ['狭い画面', 'かぎが入るにつれて、カメラが約1.5倍まで寄る']],
  reduce:'かぎが回り、ピンの切れ目がそろった1枚の絵で止まります。',
  prompt:'three.js で、かぎと錠前の断面模型を作ってください。背景は深い緑（#3f5a4b）、本体は真ちゅうで奥の半分だけ残し、切った面を朱色（#c8402e）に塗ります。5本の穴に、下から金色のピン・銀のピン・ばねを入れます。かぎの上の線を「谷の位置と深さ」の関数で作り、毎フレーム、ピンの下端をかぎの線の高さに乗せてください。下のピンの長さは「境目の高さ − その谷の高さ」にすると、合うかぎのときだけ5本の切れ目が一直線にそろいます。合うかぎは銀で丸い頭、ちがうかぎは青（#3d74a8）で四角い頭にし、谷を2つだけ変えます。境目には線を引き、ふだんは白い点線、そろったら黄色の実線に。またいでいるピンは白い輪で囲み、「2本が境目をまたいで、回らない」のように短い文を出します。文と輪は、かぎが入り切ってから出してください。かぎは1.85秒で入れ、ひと呼吸（0.35秒）おいて、内側の筒・かぎ・下のピンだけを0.8秒で約46度回します。ちがうかぎでは4度で止まり、止まるたびに輪のまわりへ黄色の短い線を出し、3回だけ押し直してから抜きます。下のボタンでかぎを選べ、右へのドラッグでも入れて回せます。幅が狭いときは、かぎが入るにつれてカメラを寄せ、かぎの頭から奥の金具までいつも切らずに見せてください。',
  code:"// ピンは、かぎの上の線に乗って上下するだけ\npins.forEach((p, i) => {\n  const y = Math.max(rest, keyTop(tip - p.x));   // keyTop：先端からの距離 → 高さ\n  p.low.y  = y;\n  p.high.y = y + p.length;                       // 下のピンの頭＝切れ目\n});\nconst crossing = pins.filter(p => Math.abs(p.high.y - SHEAR) > 0.03);\ncrossing.forEach(drawRing);                      // またいでいるピンを輪で囲む\nplug.rotation.x = crossing.length ? Math.min(turn, 0.07) : turn;" },
] },
{ title:'中で起きていること', layout:'cards lg', items:[
{ name:'絞り羽根とボケの大きさ', en:'Bokeh and iris', wide:true, h:400, tags:['2D', '光', 'カメラ', '触れる'],
  desc:'主役は、夜の街の光のボケです。左下の羽根が穴を縮めると、同じ形のボケが1段ずつ小さくなり、奥の街が見えてきて、最後は光の先に筋が出ます。手前のびんは、ずっとはっきりしたままです。つまみか横のドラッグで動かせます。背景をぼかして、見せたい物を引き立てる切り替えの手本です。',
  init:(el) => { let c = { v:0 }, st; const off = MX.view2(el, (S) => { st = S; iris(S, () => c, (v) => { const i = el.querySelector('.mx-ctl input'); i.value = v; c.v = v; el.querySelector('.mx-ctl output').textContent = 'f/' + STOPS[v]; }); }, { still:1.6, bg:'#1d2024', label:'夜の街の写真。左下の絞り羽根が穴を縮めると、光の丸いボケが小さくなり、奥の建物が見えてくる' }); c = MX.panel(el, [['v', 'しぼり', 0, 7, 1, 0, v => 'f/' + STOPS[v]]], (x) => st && st.set(x.v)); return off; },
  recipe:[['1段', '0.62秒ごと・ばね 7Hz・減衰比 0.42'], ['段の数', 'f/1.4 から f/16 まで8つ'], ['1段の変化', '穴とボケの直径 1/√2・面積は半分'], ['開く', 'ばね 1.5Hz・減衰比 0.95 で一気に戻す'], ['ボケの大きさ', '開放で、半径が画面の高さの約15%'], ['光の筋', '羽根9枚なら18本。f/6 くらいから出始める']],
  reduce:'f/4 くらいまで絞った1枚の絵で止まります。',
  prompt:'Canvas 2D で、光のボケが主役の夜景を画面いっぱいに描いてください。奥に川辺の街と、電球のひも・街灯などの明かり、手前の右にピントの合ったガラスびんと枝。左下に、小さなカメラの絞り（真ちゅうの環と黒い羽根9枚）を置きます。明かりのボケは、絞りの穴と同じ形・同じ割合の大きさで、色を足し合わせる重ね方（lighter）で描きます。開放では半径が画面の高さの約15%。f値を f/1.4 から f/16 まで8段にし、1段で直径を1/√2にします。0.62秒ごとに、ばね（7Hz・減衰比0.42）でカチッと1段ずつ絞り、最後は一気に開きます。絞るほど奥の街もはっきりさせ、終わりの2段では、明かりから18本の細い筋を出してください。びんはいつもはっきり見せます。羽根は、開放の穴と同じ半径の円弧を持つ三日月形で、支点のまわりに「2×asin((開放の半径−今の半径)÷(2×支点の半径))」だけ回します。軽くするため、ぼかした街・びん・羽根・環は最初に1枚ずつ描いておき、羽根が止まっている間は描き直さないでください。幅が狭いときは、絞りとびんを小さくして下の角に寄せ、ボケは半径を画面の幅の約19%にして主役のままにします。つまみでも動かせます。',
  code:"const D = stop => 0.8 * Math.pow(Math.SQRT1_2, stop);      // 1段で面積が半分\n// 穴の形＝9つの円の重なり。ボケにも同じ形を使う\nconst r = dir => Math.min(...blades.map(c => {\n  const b = dot(dir, c);\n  return b + Math.sqrt(b*b - dot(c, c) + 0.8*0.8);\n}));\nif (D(stop) === last) return;                 // 止まっている間は描き直さない\ng.globalCompositeOperation = 'lighter';\nlamps.forEach(L => fillAt(holePath, L.x, L.y, L.size * D(stop)));" },
{ name:'鍵盤が投げるピアノのハンマー', en:'Piano hammer let-off', wide:true, h:430, tags:['2D', '断面', '勢い', '触れる'],
  desc:'鍵盤1つ分を真横から切った図です。突き上げ棒がハンマーを持ち上げ、弦に触れる直前で外れます。残りのわずかな距離は勢いだけで飛び、弦を打って、下の板に受け止められます。外れる所は拡大窓で大きく見せます。押すと1打鳴らす動きになります（音は出ません）。押した力が、別の物の勢いに変わる動きの見本です。',
  init:(el) => { let c = { k:0 }; const off = MX.view2(el, (S) => piano(S, () => c), { still:1.9, bg:'#22363b', label:'ピアノの鍵盤1つ分の横断面。鍵盤を押すと突き上げ棒がハンマーを押し上げ、弦の手前で外れて、ハンマーだけが飛んで弦を打つ' }); c = MX.panel(el, [['k', '速さ', ['おまかせ', 'ゆっくり', 'ふつう'], 0]]); return off; },
  recipe:[['見せ方', '1打目はゆっくり、そのあと、ふつうの速さで4打'], ['ゆっくり', '5分の1の速さ。外れる前後だけ約30分の1'], ['外れる所', '鍵盤を約8割沈めた所・弦まで残り約3.5度'], ['速さの比', 'ハンマーの先は、鍵盤の手前の約4倍動く'], ['受け止め', '打ったあと、振り上げの約半分の高さ'], ['弦', '1秒に9回のふるえ・指を離すとすぐ止まる']],
  reduce:'棒が外れ、ハンマーが弦に当たった1枚の絵で止まります。',
  prompt:'Canvas 2D で、グランドピアノの鍵盤1つ分を真横から切った断面図を大きく描いてください。背景は暗い青緑（#2c4247 → #1a2a2e）、木は木目つきの明るい色、フェルトは赤と白、突き上げ棒は真ちゅう色です。部品は、鍵盤・横木・突き上げ棒（L字）・調整ボタン・ハンマー・受け止める板・弦・消音具。動きは角度を直接書かず、鍵盤の沈みから順に計算します。鍵盤の奥が上がる → 横木が上がる → 棒の先がハンマーの根元の玉を押す。棒の横に出た足先が調整ボタンに当たると、棒が倒れて玉から外れ、そこからハンマーは速さと重力だけで飛びます。弦に当たったら跳ね返り、鍵盤を押している間は途中の高さで板が受け止めます。右に拡大窓を置き、棒が玉から外れる所を大きく見せてください。1打目は5分の1の速さ、外れる前後はさらに約30分の1まで遅くし、2打目からはふつうの速さにします。つながっている間は接点にだいだいの印、外れたら棒を黄色にし、今の段階を短い文で出します。幅が狭いときは、拡大窓を上、全体の図を下に並べ替え、どちらも切らないでください。',
  code:"if (!flying) {\n  speed = (lift(key) - hammer) / dt;            // 鍵盤とつながっている間\n  hammer = lift(key);\n  if (jackTilt(key) > 0.06) flying = true;      // 足先がボタンに当たり、棒が外れた\n} else {\n  speed -= 9 * dt;  hammer += speed * dt;       // あとは勢いだけ\n  if (hammer >= string) { ring(); speed = -3.4; }\n  if (speed < 0 && hammer <= check && key > .8) hold();   // 受け止める\n}\n// 外れる前後だけ、時間そのものを遅くする\ndt = realDt * (nearLetOff ? 0.035 : slow ? 0.2 : 1);" },
{ name:'平らから階段に変わるエスカレーター', en:'Escalator in section', wide:true, h:440, tags:['SVG', '断面', '一周', '人'],
  desc:'段には前と後ろに車輪があり、別々のレールを走ります。乗り口では段がそろって平らになり、斜面では階段になり、裏側では逆さになって戻ってきます。だいだい色の段を丸い窓が追いかけ、段差が生まれる所を大きく見せます。並んだ物の形を変えながら流す、手順やタイムラインの見せ方に使えます。',
  init:(el) => MX.view2(el, escalator, { still:3, bg:'#f4ead6', label:'エスカレーターの断面図。段が平ら、階段、裏返しと形を変えながら一周し、丸い窓がだいだい色の段を追って大きく映す' }),
  recipe:[['速さ', '1秒に0.5m（見本の縮尺で）'], ['角度', '30度'], ['段の間かく', '約0.4m・道のりの上で同じ長さ'], ['曲がり', '平らから斜面へ、半径 0.78m の円弧'], ['追いかける窓', '約1.7倍に拡大。だいだいの段は2つ、一周の反対側に置く'], ['乗る人', '大人は段の縮尺で 1.6〜1.74m・子どもは 1.18m。立つと足が止まり、0.35m 進むあいだだけ歩く']],
  reduce:'だいだいの段が斜面にかかった1枚の絵で止まります。',
  prompt:'SVG で、エスカレーターの断面図を版画風に描いてください。色は生成り（#f4ead6）・深い青緑（#17484a）・淡い緑（#cfdccb）が中心で、だいだい（#ee6c3a）は追いかける段と丸い窓だけに使います。左が下の乗り口、右が上で、勾配30度です。前の車輪の道を「平ら → 円弧 → 30度 → 円弧 → 平ら → 半円の折り返し → 裏側」の一周の線にし、段を同じ道のり（約0.4m）おきに並べて、毎秒0.5mで動かします。段は表側ではいつも水平のまま。だから、平らな所では1枚の床に、斜面では自然に階段になります。折り返しで180度回り、裏側では道にそって寝かせます。レールと裏側の部品は細く淡くし、段の上と側面だけ太い線にします。一周の反対側にある2段を、だいだいで塗りつぶします。左上に丸い窓を置き、表側にいるだいだいの段を約1.7倍で追いかけ、横に「平らな床」「変わる所」「階段」と今の状態を出してください（同じ絵を use 要素で使い回す）。人を5人（大人は段と同じ縮尺で1.6〜1.7m、子どもは約1.2m）、段に乗せて運び、乗るまでと降りてからは歩かせます。幅が狭いときは、上りを低くして、両端の平らな所と斜面を全部画面に入れてください。',
  code:"steps.forEach((el, i) => {\n  const s = (i * PITCH + t * 0.5) % LENGTH;      // 道のり上の位置\n  const { x, y, dir } = pointOnPath(s);\n  const a = s < topEnd ? 0                       // 表側：いつも水平\n          : s < turnEnd ? -Math.PI * ease((s - topEnd) / (turnEnd - topEnd))\n          : dir - 2 * Math.PI;                   // 裏側：道にそって寝る\n  place(el, x, y, a);\n});\n// 丸い窓：同じ絵 <use href=\"#scene\"> を、追いかける段が真ん中に来るよう動かす\nuse.setAttribute('transform', `translate(${cx} ${cy}) scale(2.1) translate(${-x} ${-y})`);" },
{ name:'糸の輪がくぐるミシンの縫い目', en:'Lockstitch', h:400, tags:['2D', '糸', '断面', '順番'],
  desc:'針が下がり切って少し上がると、赤い糸がゆるんで輪になります。回るかまの先がその輪をすくい、黄色い下糸のまわりをくぐらせ、引き上げると布の中で結ばれます。右下の「すくう → くぐる → 結ぶ」で、今の段階が分かります。ゆっくり2針、そのあとふつうの速さで6針ほど動きます。複雑な手順を、1周の中の順番で見せる手本です。',
  init:(el) => MX.view2(el, sewing, { still:1.7, bg:'#efe6d6', label:'ミシンの断面。赤い上糸の輪が、下糸の入れもののまわりを回って縫い目になる' }),
  recipe:[['ゆっくり', '1針 約3.1秒を2針'], ['ふつう', '1秒に1.7針を6針ほど'], ['段階の表示', 'すくう 54〜64%・くぐる 64〜84%・結ぶ 84〜106%。速い間は光らせない'], ['かま', '針1往復で2回転'], ['輪をすくう', '1周の56%（針がいちばん下のすぐ後）'], ['布送り', '87%から次の13%まで・針が抜けている間だけ']],
  reduce:'輪が下糸を回り込んでいる1枚の絵で止まります。',
  prompt:'Canvas 2D で、ミシンの縫い目ができる断面を大きく描いてください。上半分は生成り、布は生成りと水色の2枚で織り目の断面を描き、下半分は深い緑です。上糸は赤、下糸は黄色で、太いより糸に見せます。針の1往復を0〜1とし、次の順で動かします。0.15 針が布に入る。0.5 いちばん下。0.50〜0.56 少し上がって糸がふくらむ。0.56 かまの先が輪をすくう。かまは針の2倍の速さで回り、輪の片方は下糸の入れものの後ろ（糸を暗い赤にする）、もう片方は前（明るい赤）を通る。0.84〜1.0 糸を引く腕が上がり、輪が縮んで布の真ん中で下糸と結ばれる。0.87〜1.13 針が抜けている間に、送り歯が布を1目ぶん左へ送る。できた縫い目は左へ流れて残ります。右下に「すくう → くぐる → 結ぶ」と並べ、今の段階だけ黄色の地にします（速く動く間は、ちらつくので全部同じ色）。糸を引く腕の支点まで、狭い画面でも切らずに入れてください。ゆっくり2針（1針3.1秒）見せてから、1秒に1.7針の速さで6針動かし、またゆっくりに戻してください。',
  code:"const needle = 165 - 63 * Math.cos(2 * Math.PI * p);       // p：1針の中の進み 0〜1\nconst hook   = 4 * Math.PI * (p - 0.56);                    // 針の2倍の速さ\nif (p > 0.56 && p < 0.84) loop = aroundBobbin(hook);        // 輪が入れものを回り込む\nelse if (p >= 0.84) loop = shrinkTo(holeInCloth, easeInOut((p - 0.84) / 0.17));\nfeed = smoothstep(0.87, 1.13, p) * STITCH;                  // 針が抜けている間だけ" },
{ name:'片寄って暴れる洗濯機の脱水', en:'Spin-cycle imbalance', h:400, tags:['2D', '揺れ', '共振', '選べる'],
  desc:'服が片側に固まったまま回すと、ある速さで槽が大きく振れて箱に当たります。止めてほぐし、もう一度回すと、同じ速さを静かに通りすぎます。右下の棒が回転の速さ、朱色の印が「揺れやすい速さ」です。揺れは絵で付けたのではなく、服の重さの片寄りとばねから計算しています。うまくいかない → 直す → うまくいく、という流れを見せるのに使えます。',
  init:(el) => { let c = { k:0 }; const off = MX.view2(el, (S) => washer(S, () => c), { still:3.4, bg:'#c3d4d3', label:'上から見た洗濯機。服が片寄ると槽が大きく揺れ、ほぐすと静かに回る' }); c = MX.panel(el, [['k', '洗濯物の入れ方', ['おまかせ', '片寄ったまま', '広げて入れる'], 0]]); return off; },
  recipe:[['揺れやすい速さ', '1秒に1.35回転（槽とばねの固有の速さ）'], ['減衰比', '0.085'], ['最高の速さ', '1秒に3.3回転'], ['止まる条件', '箱に当たっている時間の合計が約0.4秒'], ['ほぐす', '2.3秒・左右に交互に回しながら広げる'], ['表示', '左上に今の段階、右下に速さの棒（右端が1秒に3.3回転）']],
  reduce:'片寄って揺れ始めた1枚の絵で止まります。',
  prompt:'Canvas 2D で、真上から見た洗濯機の脱水を作ってください。水色のタイルの床に、白いほうろうの四角い箱。中に、4本の黄色いばねでつるした丸い槽と、穴のあいたステンレスの内槽、底の白い羽根があります。赤・紺・からし・緑・しま模様の服8枚（シャツ・くつ下・タオルの形で、しわを付ける）を入れます。軽くするため、箱・槽・穴・羽根・服は最初に1枚ずつ描いておき、毎回は回して貼るだけにします。槽の位置は「固有の速さ1.35回転/秒・減衰比0.085のばね」とし、服の重さの中心のずれ × 回る速さの2乗の力で、回りながら引っぱって計算してください。はじめは服が片側に固まっていて、回転を上げると1.35回転/秒の近くで大きく振れ、箱に当たって箱ごとがたつき、当たった所に朱色の短い線が出ます。当たり続けたら止め、2.3秒かけて左右に回して服を均等に広げ、もう一度回すと、小さな揺れだけで3.3回転/秒まで上がります。速いときは服と穴を回転方向にぶらし、穴から水の筋を飛ばします。左上に「回し始める・箱に当たる・左右に回して、ほぐす・静かに通りすぎる」のように今の段階を短く出し、右下に回転の速さの棒を置いて、1.35回転/秒の所に「揺れやすい」の印を付けます。箱のまわりは、朱色の線が切れないよう広めに空けます。「おまかせ・片寄ったまま・広げて入れる」を選べるボタンも付けてください。',
  code:"// 片寄り：服の重さの中心\nconst cx = sum(c => Math.cos(c.a + drum) * c.m) / total;\nconst cy = sum(c => Math.sin(c.a + drum) * c.m) / total;\n// つるした槽を、回る片寄りが引っぱる（速さの2乗で強くなる）\nvx += (-w0*w0*x - 2*0.085*w0*vx + e * speed*speed * cx) * dt;\nvy += (-w0*w0*y - 2*0.085*w0*vy + e * speed*speed * cy) * dt;\nif (Math.hypot(x, y) > gap) bounce();                       // 箱に当たる" },
] }] });

const DAY = '2026年12月23日', G = (n) => 'https://patents.google.com/patent/' + n, WK = (n) => 'https://en.wikipedia.org/wiki/' + n;
VD.annotate(TABS, {
  '傘がぱんと開く骨組み': { source:[['傘の特許（特開2010-51607）', G('JP2010051607A/ja')], ['小宮商店（傘の部品の名前）', 'https://www.komiyakasa.jp/en/pages/encyclopedia-parts'], ['傘の特許（US 343,079）', G('US343079')]], checked:DAY, verify:'見本は、柄の「上はじき」が輪に引っかかって、開いた状態を止める型です。この働きと、閉じるときははじきを引っこめることを、特許の本文で確かめました。はじきを使わず、骨の弾力だけで開いたままにする型もあります（US 343,079）。長さ・角度・速さと、はじきの色・大きさは見本用です。' },
  '端から順にかみ合うファスナー': { source:[['Wikipedia（Zipper）', WK('Zipper')]], checked:DAY, verify:'スライダーの中のY字の道が、動かす向きによって歯を合わせたり分けたりすることを本文で確かめました。くさびの形・寸法・速さは見本用です。' },
  '押すたびに一段回るノック式ペン': { source:[['MONOist（ノック式ボールペンの仕組み）', 'https://monoist.itmedia.co.jp/mn/articles/2410/15/news013_2.html'], ['MONOist（外カムと回転子の動き）', 'https://monoist.itmedia.co.jp/mn/articles/2003/16/news007_2.html']], checked:DAY, verify:'つめが3つ・120度おきであること、回転子が外側の筒の「高さの違う溝」に交互に収まることを本文で確かめました。1回60度・斜面の形・速さは、その形から見本用に決めた値で、製品によって違います。' },
  'かぎで一直線にそろうピン錠': { source:[['Wikipedia（Pin tumbler lock）', WK('Pin_tumbler_lock')]], checked:DAY, verify:'合うかぎではピンの切れ目が境目にそろって筒が回り、ちがうかぎではピンが境目をまたいで回らないことを本文で確かめました。ピンの本数・長さは見本用です。' },
  '絞り羽根とボケの大きさ': { source:[['キヤノン（F値）', 'https://personal.canon.jp/articles/beginner/glossary/f-chi'], ['絞り装置の特許（US 6,867,932）', G('US6867932')], ['Wikipedia（Diffraction spike）', WK('Diffraction_spike')]], checked:DAY, verify:'F値が口径と焦点距離で決まること、回る環のピンで羽根が動くこと、羽根が奇数なら光の筋は2倍の本数になることを本文で確かめました。特許ではピンが環の側・溝が羽根の側にあり、見本とは逆です。写真は計算で描いた絵で、ぼけの量は見本用です。' },
  '鍵盤が投げるピアノのハンマー': { source:[['スウェーデン王立工科大学（ピアノの打鍵の講義）', 'https://www.speech.kth.se/music/5_lectures/askenflt/timing.html'], ['Mechanical Music Digest（調整の目安）', 'https://www.mmdigest.com/archives/Digests/201002/2010.02.15.07.html']], checked:DAY, verify:'本物は、ハンマーが動く距離が約45〜47mm、手を放すのが弦の手前1〜3mmです。鍵盤の沈みは約10mm（たて型ピアノの目安）。見本は、くり返し打つための部品を省き、手を放す距離とてこの比（本物は、上の数字から約5倍）を見やすく変えています。' },
  '平らから階段に変わるエスカレーター': { source:[['Designing Buildings（エスカレーターの部品）', 'https://www.designingbuildings.co.uk/wiki/Escalator_components'], ['南カリフォルニア大学 Illumin（エスカレーター）', 'https://illumin.usc.edu/?p=4426']], checked:DAY, verify:'前の車輪と後ろの車輪が別のレールを走ること、乗り口で段が平らになること、30度・毎秒0.5mの例を本文で確かめました。人の大きさや段の形は見本用です。' },
  '糸の輪がくぐるミシンの縫い目': { source:[['Wikipedia（Rotary hook）', WK('Rotary_hook')], ['Wikipedia（Lockstitch）', WK('Lockstitch')], ['ミシンの釜の特許（実開平7-37065）', G('JPH0737065U/ja')]], checked:DAY, verify:'かまの先が上糸の輪をすくい、下糸の入れもののまわりを1周させ、糸を引く腕が引き上げることと、かまの軸が下の軸の2倍で回ることを本文で確かめました。下の軸が針と同じ回数だけ回ることは、多くの機種での形として置いたものです。動き出しの割合（%）は見本用に決めた値です。' },
  '片寄って暴れる洗濯機の脱水': { source:[['洗濯機の制御の特許（US 5,325,677）', G('US5325677')], ['洗濯機の振動検知の特許（US 8,918,936）', G('US8918936')]], checked:DAY, verify:'片寄ったまま回すと、揺れやすい速さを越えられず内側の槽が外側の槽に当たることがあること、揺れやすい速さの例が1分に約120〜250回転であることを確かめました（特許は長いため一部だけ）。見本では外の槽が箱に当たる形にし、速さは見やすく決めた値です。' },
});
})();
