/* 機械の動き表現集 — 建設機械（油圧ショベル・クレーン・ダンプ・杭打ち・ミキサー車・シールド・解体・ポンプ車・跳ね橋） */
(function(){
const { TAU, track, ease, ik2, lerp, damp, clamp, inv, map, mod, noise, fbm, rng, Spring, Verlet } = MX, PI = Math.PI;
// くり返しの通過点を、止まらずになめらかにつなぐ。keys:[[秒, 値, 値, …], …]、per:1周の秒数
function loopPath(keys, per, t){
  const n = keys.length, u = mod(t, per); let i = n - 1; for (let k = 0; k < n; k++) if (keys[k][0] <= u) i = k;
  const at = (j) => { const q = keys[mod(j, n)], c = Math.floor(j / n); return [q[0] + c * per, q]; };
  const [ta, a] = at(i - 1), [tb, b] = at(i), [tc, c] = at(i + 1), [td, d] = at(i + 2), h = tc - tb, s = (u - tb) / h, s2 = s * s, s3 = s2 * s;
  return b.slice(1).map((v, j) => { const p = v, q = c[j + 1], m0 = (q - a[j + 1]) / (tc - ta) * h, m1 = (d[j + 1] - p) / (td - tb) * h; return (2 * s3 - 3 * s2 + 1) * p + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * q + (s3 - s2) * m1; });
}
// 重い物の動き出し：油圧の圧がたまるまで待ち、ゆっくり動き、止まる手前で絞る
const heavy = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
/* 3D の小道具 */
const slab = (S, pts, d, mat, parent, bev = .025) => { const { T } = S, s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new T.ExtrudeGeometry(s, { depth:d, bevelEnabled:bev > 0, bevelSize:bev, bevelThickness:bev, bevelSegments:2, curveSegments:8 }); g.translate(0, 0, -d / 2); return S.add(g, mat, parent); };
// 油圧シリンダー：両端の点を渡すと、筒と棒が伸び縮みする
const ram = (S, r, len, tube, rod, parent) => { const { T } = S, o = S.group(parent), a = S.cyl(r, len, tube, 20, o), c = S.cyl(r * 1.16, r * .7, tube, 20, o), b = S.cyl(r * .56, len, rod, 16, o), e = S.cyl(r * .9, r * 2, rod, 16, o), up = new T.Vector3(0, 1, 0), d = new T.Vector3(); e.rotation.x = PI / 2; a.position.y = len / 2; c.position.y = len - r * .3;
  return (p, q) => { d.subVectors(q, p); const L = d.length(); o.position.copy(p); o.quaternion.setFromUnitVectors(up, d.divideScalar(L || 1)); b.scale.y = Math.max(.05, (L - len * .5) / len); b.position.y = L - b.scale.y * len / 2; e.position.y = L; }; };

/* ------------------------------------------------ 1. 油圧ショベル */
function excavator(el){ return MX.view3(el, (S) => {
  const { T } = S, Y = S.mat(0xe2a01c, .38, .08), Y2 = S.mat(0xc98a12, .5, .08), D = S.mat(0x2d3033, .62, .25), K = S.mat(0x1b1c1e, .85), M = S.mat(0xc9ccd0, .18, 1), G = S.mat(0x22323b, .06, .4, { transparent:true, opacity:.8 }), red = S.mat(0xb2452b, .5);
  const SOIL = S.mat(0xffffff, .97, 0, { vertexColors:true }), clodM = S.mat(0x5f4028, 1);
  // ---- 地面：バケットの通り道で本当に削れる高さの表
  const X0 = 1.62, X1 = 4.75, NX = 104, NZ = 22, ZF = .36, ZB = -1.15, BOT = -.78, zc = -.12;
  const tone = (y, x, z, c) => { const n = noise(x * 5, y * 9, z * 5) * .5 + noise(x * 17, y * 21, z * 17) * .5, d = -y + noise(x * 1.6, z * 1.6, 3) * .07; const a = d < .12 ? [.27, .18, .115] : d < .5 ? [.55, .37, .215] : [.62, .52, .4], k = 1 + n * .3; for (let i = 0; i < 3; i++) c[i] = Math.pow(a[i] * k, 1.75); return c; };
  const grid = (nu, nv) => { const g = new T.BufferGeometry(), p = new Float32Array((nu + 1) * (nv + 1) * 3), c = new Float32Array(p.length), ix = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++){ const a = i * (nv + 1) + j; ix.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setIndex(ix); return { g, p, c, nv, nu }; };
  const top = grid(NX, NZ), face = grid(NX, 12), H = new Float32Array(NX + 1);
  S.add(top.g, SOIL).castShadow = false; S.add(face.g, SOIL).castShadow = false;
  const block = (x0, x1, z0, z1) => { const nx = Math.ceil((x1 - x0) * 9), nz = Math.ceil((z1 - z0) * 9), t = grid(nx, nz), c = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++){ const k = i * (nz + 1) + j, x = lerp(x0, x1, i / nx), z = lerp(z0, z1, j / nz), e = i && j && i < nx && j < nz; t.p.set([x, e ? noise(x * 3, z * 3) * .018 + noise(x * 9, z * 9) * .012 : 0, z], k * 3); t.c.set(tone(-.02, x, z, c), k * 3); } t.g.computeVertexNormals(); S.add(t.g, SOIL).castShadow = false; };
  const wall = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) * 10), t = grid(n, 14), c = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= 14; j++){ const k = i * 15 + j, x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n), y = lerp(0, BOT, j / 14); t.p.set([x, y, z], k * 3); t.c.set(tone(y, x, z, c), k * 3); } t.g.computeVertexNormals(); S.add(t.g, SOIL); };
  { const f = new T.Mesh(new T.CircleGeometry(30, 40), new T.ShadowMaterial({ opacity:.2 })); f.rotation.x = -PI / 2; f.position.y = BOT; f.receiveShadow = true; S.scene.add(f); }
  const XL = -2.15, ZZ = 1.32, ZN = -3.85;
  block(XL, X0, ZN, ZZ); block(X0, X1, ZN, ZB); wall(XL, ZZ, X0, ZZ); wall(X0, ZZ, X0, ZF); wall(X1, ZF, X1, ZN); wall(XL, ZN, XL, ZZ);
  // ---- 履帯
  const base = S.group(), shoes = [], R = .34, st = 2.1, per = 2 * st + TAU * R, N = 40;
  for (const z of [-.8, .8]){
    S.box3(1.95, .34, .3, D, .06, base).position.set(0, .4, z); S.box3(1.3, .1, .36, Y2, .03, base).position.set(0, .5, z);
    for (const x of [-1.05, 1.05]){ const w = S.cyl(.29, .3, D, 28, base); w.rotation.x = PI / 2; w.position.set(x, .38, z); const h = S.cyl(.13, .42, Y, 20, base); h.rotation.x = PI / 2; h.position.set(x, .38, z); }
    for (let i = 0; i < 7; i++){ const w = S.cyl(.105, .4, D, 18, base); w.rotation.x = PI / 2; w.position.set(-.78 + i * .26, .16, z); const h = S.cyl(.045, .43, M, 12, base); h.rotation.x = PI / 2; h.position.copy(w.position); }
    for (let i = 0; i < N; i++){ const s = S.box3(per / N * .9, .05, .5, K, .012, base), g = S.box3(.03, .05, .5, K, 0, s); g.position.y = .035; let d = i / N * per, x, y, r; if (d < st){ x = -1.05 + d; y = .38 + R; r = 0; } else if ((d -= st) < PI * R){ const a = d / R; x = 1.05 + Math.sin(a) * R; y = .38 + Math.cos(a) * R; r = -a; } else if ((d -= PI * R) < st){ x = 1.05 - d; y = .38 - R; r = PI; } else { const a = (d - st) / R; x = -1.05 - Math.sin(a) * R; y = .38 - Math.cos(a) * R; r = PI - a; } s.position.set(x, y, z); s.rotation.z = r; }
  }
  S.box3(1.25, .3, 1.25, D, .06, base).position.y = .6; S.cyl(.56, .2, M, 48, base).position.y = .83;
  // ---- 上部旋回体
  const up = S.group(), hull = S.group(up); up.position.y = .94;
  S.box3(2.35, .16, 1.78, D, .05, hull).position.set(-.32, .07, 0);
  slab(S, [[-1.62, .12], [-1.72, .3], [-1.72, .78], [-1.5, .95], [-1.18, .95], [-1.18, .12]], 1.68, Y2, hull, .05);         // おもり
  S.box3(1.0, .72, .86, Y, .07, hull).position.set(-.64, .5, -.42); S.box3(.62, .72, .72, Y, .07, hull).position.set(-.84, .5, .48); S.box3(.5, .05, .66, D, .02, hull).position.set(-.7, .88, -.42);
  for (let i = 0; i < 7; i++) S.box3(.42, .024, .02, D, 0, hull).position.set(-.86, .3 + i * .066, .85);
  const pipe = S.cyl(.05, .34, D, 16, hull); pipe.position.set(-.95, 1.05, -.6); const flap = S.group(hull); flap.position.set(-1.0, 1.225, -.6); S.cyl(.056, .014, M, 16, flap).position.x = .05;
  // 運転席：柱・ガラス・屋根
  const cab = S.group(hull); cab.position.set(.3, .16, .5);
  S.box3(1.0, .42, .7, Y, .05, cab).position.y = .2; S.box3(.96, .1, .72, Y, .045, cab).position.set(-.02, 1.2, 0); S.box3(.9, .74, .62, G, .03, cab).position.set(0, .8, 0);
  for (const [x, z] of [[-.46, .33], [-.46, -.33], [.44, .33], [.44, -.33], [-.05, .335]]) S.box3(.055, .78, .05, D, .015, cab).position.set(x, .8, z);
  S.box3(.2, .32, .3, K, .05, cab).position.set(-.15, .72, 0); S.box3(.1, .07, .05, red, .01, cab).position.set(-.35, 1.29, .2);
  for (const z of [.2, -.2]){ const l = S.cyl(.05, .05, S.mat(0xfff3d0, .3, 0, { emissive:0xffe9b0, emissiveIntensity:.5 }), 16, cab); l.rotation.z = PI / 2; l.position.set(.49, 1.2, z); }
  for (const z of [.02, -.26]) slab(S, [[.36, .1], [.44, .5], [.72, .46], [.86, .1]], .05, Y2, hull, .01).position.z = z + .0;
  // ---- ブーム・アーム・バケット
  const L1 = 2.5, L2 = 1.45, BX = .64, BY = .3, boom = S.group(up), arm = S.group(up), bk = S.group(up);
  slab(S, [[-.13, -.05], [0, -.15], [1.05, .26], [1.4, .24], [2.44, -.12], [2.58, 0], [2.52, .11], [1.42, .66], [1.02, .68], [-.04, .15], [-.13, .06]], .24, Y, boom); for (const z of [-.15, .15]) slab(S, [[.95, .28], [1.2, .28], [1.18, .5], [1.0, .5]], .02, Y2, boom, .012).position.z = z;
  slab(S, [[-.46, .1], [-.4, .3], [-.24, .32], [.34, .2], [1.42, .1], [1.55, 0], [1.42, -.1], [.3, -.14], [0, -.15], [-.2, -.05]], .19, Y, arm);
  const teeth = .95, sh = [[-.1, .1], [.1, .16], [.34, .02], [.5, -.26], [.46, -.58], [.27, -.82], [.0, -.9], [-.02, -.85], [.24, -.76], [.4, -.55], [.43, -.27], [.29, -.03], [.08, .08], [-.08, .04]];
  const ST = S.mat(0x565c61, .42, .55), ST2 = S.mat(0x3f4448, .5, .5); slab(S, sh, .74, ST, bk, .015); for (const z of [-.37, .37]) slab(S, [[-.1, .1], [.1, .16], [.34, .02], [.5, -.26], [.46, -.58], [.27, -.82], [0, -.9], [-.1, -.55], [-.13, -.2]], .03, ST2, bk, .012).position.z = z;
  for (let i = 0; i < 5; i++){ const t = S.box3(.075, .2, .07, M, .02, bk); t.position.set(.0, -.94, -.31 + i * .155); t.rotation.z = -.12; } for (const z of [-.13, .13]) slab(S, [[-.09, -.08], [-.02, .1], [.05, .36], [.16, .36], [.24, .02], [.1, -.02]], .04, D, bk, .01).position.z = z;
  const pin = (g, x, y, r = .07, w = .4) => { const p = S.cyl(r, w, M, 20, g); p.rotation.x = PI / 2; p.position.set(x, y, 0); }; pin(boom, 0, 0, .08, .5); pin(arm, 0, 0, .08, .36); pin(bk, 0, 0, .06, .36); pin(boom, 1.08, .4, .06, .52); pin(arm, -.36, .2, .05, .34);
  const heapG = new T.SphereGeometry(.5, 26, 16, 0, TAU, 0, PI / 2); { const p = heapG.attributes.position; for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + noise(x * 7, y * 7, z * 7) * .16; p.setXYZ(i, x * k, y * k, z * k); } heapG.computeVertexNormals(); }
  const heap = S.add(heapG, clodM, bk); heap.position.set(.1, -.42, 0); heap.rotation.z = PI / 2;
  // リンク（アームの中ほど→バケット）
  const link = (len) => { const o = S.group(); for (const z of [-.11, .11]) S.box3(len + .08, .07, .035, D, .02, o).position.set(len / 2, 0, z); return o; }, lk1 = link(.34), lk2 = link(.36);
  const V = (g, x, y, z = 0) => g.localToWorld(new T.Vector3(x, y, z)), r1 = ram(S, .075, 1.02, D, M), r2 = ram(S, .075, 1.02, D, M), r3 = ram(S, .072, .98, D, M), r4 = ram(S, .058, .74, D, M);
  // ホース：ブームの背中からアームへ
  const hoseM = K, hoses = [-.05, .05].map(z => { const m = new T.Mesh(new T.BufferGeometry(), hoseM); m.castShadow = true; S.scene.add(m); return { m, z }; });
  // ---- 積む山
  const PA = 1.22, PR = 3.2, pileG = new T.ConeGeometry(1.15, .82, 44, 12); { const p = pileG.attributes.position; for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = noise(x * 3, y * 3, z * 3) * .1 + noise(x * 9, y * 9, z * 9) * .05, k = 1 + n; p.setXYZ(i, x * k, y > .3 ? y - .1 + n * .4 : y + n * .4, z * k); } pileG.computeVertexNormals(); }
  const pile = S.add(pileG, clodM); pile.position.set(Math.cos(PA) * PR, .36, -Math.sin(PA) * PR);
  const NC = 190, cl = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), S.mat(0x563a24, 1, 0, { flatShading:true }), NC); cl.castShadow = true; cl.frustumCulled = false; S.scene.add(cl); const rnd = rng(4), cs = [...Array(NC)].map(() => ({ x:0, y:-9, z:0, vx:0, vy:0, vz:0, r:.02 + rnd() ** 3 * .075, on:0, a:rnd() * 6 })), dm = new T.Object3D(); let ci = 0;
  const drop = (p, v, sp) => { const c = cs[ci++ % NC]; Object.assign(c, { x:p.x + (rnd() - .5) * sp, y:p.y + (rnd() - .5) * .12, z:p.z + (rnd() - .5) * sp, vx:v[0] + (rnd() - .5) * .5, vy:v[1], vz:v[2] + (rnd() - .5) * .5, on:1, life:0 }); };
  // ---- 1周10秒：刃先の位置 x,y と、バケットの向き（0で刃が真下、マイナスで抱え込む）
  const DUR = 10, path = [[0, 3.98, .5, .5], [1.05, 3.92, -.06, .42], [1.9, 3.45, -.5, .16], [2.7, 2.78, -.64, -.32], [3.4, 2.22, -.38, -.98], [4.05, 2.02, .42, -1.5], [4.9, 2.1, 1.05, -1.66], [6.0, 2.42, 1.16, -1.6], [6.75, 3.12, .82, .1], [7.3, 3.4, .95, .72], [8.2, 3.6, 1.0, .66], [9.2, 3.86, .86, .55]];
  const swing = [[0, 0], [4.3, 0], [6.25, PA, heavy], [7.35, PA], [9.35, 0, heavy], [10, 0]], fill = [[0, 0], [1.2, 0], [3.4, 1, ease.inOutSine], [6.25, 1], [7.0, 0, ease.inQuad], [10, 0]];
  const cut = (x) => { let y = 9; for (const [a, b, c, d] of [[3.98, .05, 3.45, -.5], [3.45, -.5, 2.78, -.64], [2.78, -.64, 2.22, -.38], [2.22, -.38, 1.95, .05]]) if (x <= a && x >= c) y = lerp(d, b, ease.inOutSine((x - c) / (a - c))); return y > 0 ? 0 : y; };
  const pitch = new Spring(0, 1.15, .22), yaw = new Spring(0, 1.7, .3); let sw = 0, sw0 = 0, sv0 = 0, tx = 4, ty = 0, cx = 0, last = null;
  S.sim = (dt, t) => {
    const u = t % DUR; [tx, ty, cx] = loopPath(path, DUR, t); sw0 = sw; sw = track(swing, u); const sv = (sw - sw0) / dt, sa = clamp((sv - sv0) / dt, -4, 4); sv0 = sv;
    pitch.to = u > 1.05 && u < 3.5 ? -.03 * Math.sin((u - 1.05) / 2.45 * PI) : u > 3.5 && u < 6.4 ? -.016 : 0; pitch.step(dt); yaw.to = -sa * .012; yaw.step(dt);
    const e = u > 6.3 && u < 7.15 ? 3 : u > 3.7 && u < 4.7 && rnd() < .25 ? 1 : 0; if (e && last){ const p = last, fw = [Math.cos(sw), -Math.sin(sw)], f = e === 3 ? 1.1 : 0; for (let i = 0; i < e; i++) drop(p, [fw[0] * f, -.4, fw[1] * f], e === 3 ? .5 : .55); }
    for (const c of cs) if (c.on){ c.life += dt; c.vy -= 9.8 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; const dx = c.x - pile.position.x, dz = c.z - pile.position.z, r = Math.hypot(dx, dz), g = Math.max(0, .72 - r * .68), hole = c.x > X0 && Math.abs(c.z - zc) < .44 ? cut(c.x) : 0, f = r < 1.2 ? g : hole; if (c.y < f + c.r){ c.y = f + c.r; if (c.vy < -.6) c.vy *= -.12; else c.vy = 0; if (r < 1.2 && r > .02){ c.vx = damp(c.vx, dx / r * .9, 6, dt); c.vz = damp(c.vz, dz / r * .9, 6, dt); } else { c.vx *= .86; c.vz *= .86; } } c.a += (Math.abs(c.vx) + Math.abs(c.vz)) * dt * 9; if (c.life > 2.4) c.on = 0; }
  };
  let soilKey = '';
  const soil = (u) => {
    const dig = u > .9 && u < 3.9, tooth = dig ? tx : u >= 3.9 ? -9 : 9, back = ease.inOutSine(inv(5.2, 9.6, u)), key = dig || back > 0 && back < 1 ? u.toFixed(3) : 'k' + (back > 0) + (u < 1); if (key === soilKey) return; soilKey = key; const c = [];
    for (let i = 0; i <= NX; i++){ const x = lerp(X0, X1, i / NX), n = cut(x), old = Math.min(0, n + .24 * inv(0, -.25, n)); let h = lerp(n, old, dig || u < 1 ? 1 - inv(-.05, .06, x - tooth) : back); if (dig){ const q = (tooth - x) / .5; if (q > 0 && q < 1 && u > 1.2) h += Math.sin(q * PI) * .13 * inv(1.2, 2, u); } H[i] = h + (h < -.02 ? noise(x * 14, 2) * .016 : 0); }
    for (let i = 0; i <= NX; i++){ const x = lerp(X0, X1, i / NX); for (let j = 0; j <= NZ; j++){ const k = i * (NZ + 1) + j, z = lerp(ZB, ZF, j / NZ), side = z > zc ? 1 : inv(zc - .54, zc - .43, z), y = H[i] * side + (j && j < NZ && i && i < NX ? noise(x * 9, z * 9) * .016 : 0) + (side < 1 && side > 0 ? noise(x * 6, z * 6) * .03 : 0); top.p.set([x, y, z], k * 3); top.c.set(tone(Math.min(-.02, y), x, z, c), k * 3); }
      for (let j = 0; j <= 12; j++){ const k = i * 13 + j, y = lerp(H[i], BOT, j / 12); face.p.set([x, y, ZF], k * 3); face.c.set(tone(Math.min(-.005, y), x, ZF, c), k * 3); } }
    for (const m of [top, face]){ m.g.attributes.position.needsUpdate = m.g.attributes.color.needsUpdate = true; m.g.computeVertexNormals(); }
  };
  const right = new T.Vector3();
  S.frame = (dt, t) => {
    const u = t % DUR; soil(u);
    up.rotation.set(0, sw + yaw.x, 0); hull.rotation.z = pitch.x * .6; base.rotation.z = pitch.x * .35;
    const px = tx - Math.sin(cx) * teeth, py = ty + Math.cos(cx) * teeth - .94, k = ik2(BX, BY, px, py, L1, L2, 1); boom.position.set(BX, BY, zc); boom.rotation.z = k.a; arm.position.set(k.ax, k.ay, zc); arm.rotation.z = k.b; bk.position.set(k.x, k.y, zc); bk.rotation.z = cx;
    const f = track(fill, u); heap.visible = f > .02; heap.scale.set(.62 + f * .16, .3 + f * .6, .72); heap.scale.multiplyScalar(.35 + .65 * f);
    S.scene.updateMatrixWorld(true);
    for (const [r, z] of [[r1, .19], [r2, -.19]]) r(V(up, .78, .02, zc + z), V(boom, 1.08, .4, z));
    r3(V(boom, 1.12, .76), V(arm, -.36, .2));
    // バケットのリンク：アーム側の短いリンクと、バケットを押すリンクの交点を解く
    const A = V(arm, L2 - .36, .02), B = V(bk, .12, .3); up.worldToLocal(A); up.worldToLocal(B); const q = ik2(A.x, A.y, B.x, B.y, .34, .36, 1), J = up.localToWorld(new T.Vector3(q.ax, q.ay, zc)); r4(V(arm, .1, .3), J);
    for (const [o, x, y, a] of [[lk1, A.x, A.y, q.a], [lk2, q.ax, q.ay, q.b]]){ o.position.copy(up.localToWorld(new T.Vector3(x, y, zc))); o.quaternion.copy(up.quaternion).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), a)); }
    for (const h of hoses){ const c = new T.CatmullRomCurve3([V(boom, .1, .2, h.z), V(boom, 1.0, .72, h.z), V(boom, 1.5, .67, h.z), V(boom, 2.2, .36, h.z), V(boom, 2.62, .46, h.z), V(arm, -.05, .34, h.z), V(arm, .2, .28, h.z)]); h.m.geometry.dispose(); h.m.geometry = new T.TubeGeometry(c, 34, .022, 6); }
    last = V(bk, .0, -.6, 0); const work = u > 1 && u < 5 ? 1 : .35; flap.rotation.z = .25 + work * .5 + Math.sin(t * 31) * .12 * work;
    cs.forEach((c, i) => { dm.position.set(c.x, c.y, c.z); dm.rotation.set(c.a, c.a * .7, 0); dm.scale.setScalar(c.on ? c.r * (1 - inv(2.0, 2.4, c.life)) + 1e-4 : 1e-4); dm.updateMatrix(); cl.setMatrixAt(i, dm.matrix); }); cl.instanceMatrix.needsUpdate = true;
  };
}, { cam:[4.9, 3.1, 8.4], target:[1.2, 1.08, -.35], fov:30, fit:1.62, shadow:5.5, sunAt:[5, 8, 6], sun:3.1, env:.42, still:2.6, bg:'linear-gradient(#b9c9d1, #dfe3df 70%, #e9e2d3)', label:'油圧ショベルが土を掘り、旋回して、横の山に積む' }); }

TABS.push({ id:'build', label:'建設機械', icon:'⚙', intro:'試作', sections:[{ title:'試作', layout:'cards lg', items:[
{ name:'油圧ショベルの掘る動き', en:'Excavator', desc:'試作', wide:true, h:400, init:excavator },
] }] });
})();
