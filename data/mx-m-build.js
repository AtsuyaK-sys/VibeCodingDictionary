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

/* 2D の小道具 */
// 幅 W・高さ H の絵を、下端と中心 cx を合わせて舞台に入れる。返り値は見えている範囲（左・右・上）
const SMALL = 'mx-m-build-wide';   // 横長の見本は、スマホの幅では高さを詰める（mx-m-build.css）
const fit2 = (S, W, H, cx, lift = 0, g = S.g) => { const k = Math.min(S.w / W, S.h / H), up = Math.max(0, S.h / k - H) * lift; g.translate(S.w / 2 - cx * k, S.h - (H + up) * k); g.scale(k, k); return { k, l:cx - S.w / 2 / k, r:cx + S.w / 2 / k, t:H + up - S.h / k, b:H + up }; };
const poly = (g, pts, close = true) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); };
const fillP = (g, c, pts) => { g.fillStyle = c; poly(g, pts); g.fill(); };
const line = (g, c, w, ...pts) => { g.strokeStyle = c; g.lineWidth = w; poly(g, pts, false); g.stroke(); };
const disc = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const rr = (g, c, x, y, w, h, r) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

/* 軽くする道具 */
// 動かない部品を、素材ごとに1つの形にまとめる（描く回数が減る）。userData.live を付けた物は残す。vc を渡すと、色を頂点に焼いて全部を1つにする
const bake = (S, root, vc) => { const { T } = S, by = new Map(), kill = []; root.updateMatrixWorld(true); const back = root.matrixWorld.clone().invert(), c = new T.Color();
  (function walk(o){ if (o !== root && o.userData.live) return; if (o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material)){ const k = vc ? 'v' : [o.material.uuid, o.castShadow, o.receiveShadow].join(); if (!by.has(k)) by.set(k, []); by.get(k).push(o); } o.children.forEach(walk); })(root);
  for (const list of by.values()){ if (list.length < 2 && !vc) continue; const gs = list.map(o => o.geometry.index ? o.geometry.toNonIndexed() : o.geometry), n = gs.reduce((s, g) => s + g.attributes.position.count, 0), p = new Float32Array(n * 3), q = new Float32Array(n * 3), col = vc ? new Float32Array(n * 3) : null, v = new T.Vector3(), nm = new T.Matrix3(), mx = new T.Matrix4(); let i = 0;
    list.forEach((o, j) => { mx.multiplyMatrices(back, o.matrixWorld); nm.getNormalMatrix(mx); const a = gs[j].attributes.position, b = gs[j].attributes.normal; c.copy(o.material.color); for (let k = 0; k < a.count; k++, i += 3){ v.fromBufferAttribute(a, k).applyMatrix4(mx).toArray(p, i); v.fromBufferAttribute(b, k).applyMatrix3(nm).normalize().toArray(q, i); if (col) c.toArray(col, i); } kill.push(o); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); if (col) g.setAttribute('color', new T.BufferAttribute(col, 3)); const m = new T.Mesh(g, vc ? S.mat(0xffffff, vc, 0, { vertexColors:true }) : list[0].material); m.castShadow = list[0].castShadow; m.receiveShadow = list[0].receiveShadow; root.add(m); }
  kill.forEach(o => { o.children.slice().forEach(k => root.attach(k)); o.removeFromParent(); }); };
// 動かない絵を1回だけ別の Canvas に描き、あとは写すだけにする
const layer = (S, draw) => { let c; return () => { if (!c){ c = document.createElement('canvas'); c.width = S.cv.width; c.height = S.cv.height; const k = c.getContext('2d'); k.scale(S.dpr, S.dpr); draw(k); } const g = S.g; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore(); }; };
// 同じ色の丸を、1回の塗りでまとめて描く
const dotsOf = () => { const m = new Map(); return { add(c, x, y, r){ let a = m.get(c); if (!a) m.set(c, a = []); a.push(x, y, r); }, paint(g){ for (const [c, a] of m){ if (!a.length) continue; g.fillStyle = c; g.beginPath(); for (let i = 0; i < a.length; i += 3){ g.moveTo(a[i] + a[i + 2], a[i + 1]); g.arc(a[i], a[i + 1], a[i + 2], 0, TAU); } g.fill(); a.length = 0; } } }; };
const NOISE = `float hh(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float nn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hh(i), hh(i + vec3(1,0,0)), f.x), mix(hh(i + vec3(0,1,0)), hh(i + vec3(1,1,0)), f.x), f.y), mix(mix(hh(i + vec3(0,0,1)), hh(i + vec3(1,0,1)), f.x), mix(hh(i + vec3(0,1,1)), hh(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
const narrow = (el) => (el.clientWidth || 900) < 600;

/* ------------------------------------------------ 1. 油圧ショベル */
function excavator(el){ return MX.view3(el, (S) => {
  const { T } = S, Y = S.mat(0xe2a01c, .38, .08), Y2 = S.mat(0xc98a12, .5, .08), D = S.mat(0x2d3033, .62, .25), K = S.mat(0x1b1c1e, .85), M = S.mat(0xc9ccd0, .18, 1), G = S.mat(0x22323b, .06, .4, { transparent:true, opacity:.8 }), red = S.mat(0xb2452b, .5);
  S.sun.shadow.mapSize.set(1024, 1024); const soilMat = (pit) => { const m = new T.MeshStandardMaterial({ color:0xffffff, roughness:.97 }); m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp;\n${NOISE}`).replace('#include <color_fragment>', `vec3 q = vWp + 20.; float n = (nn(q * vec3(5., 9., 5.)) - .5) + (nn(q * vec3(17., 21., 17.)) - .5), d = -vWp.y + (nn(q * vec3(1.6, 0., 1.6)) - .5) * .16;
vec3 c = d < .12 ? vec3(.101, .05, .023) : d < .5 ? vec3(.351, .176, .068) : vec3(.433, .318, .201); diffuseColor.rgb = c * (1. + n * .55)${pit ? ' * (1. - .62 * smoothstep(.04, .62, -vWp.y)) * mix(1., .72 + .56 * nn(vec3(q.x * 1.6, 3., q.z * 19.)), smoothstep(.03, .12, -vWp.y))' : ''};`); }; m.customProgramCacheKey = () => 'mxsoil' + pit; return m; }, SOIL = soilMat(0);
  const clodM = S.mat(0x69442a, 1);
  // ---- 地面：バケットの通り道で本当に削れる高さの表
  const X0 = 1.62, X1 = 4.75, NX = 84, NZ = 16, ZF = .36, ZB = -1.15, BOT = -.78, zc = -.12;
  const grid = (nu, nv) => { const g = new T.BufferGeometry(), p = new Float32Array((nu + 1) * (nv + 1) * 3), ix = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++){ const a = i * (nv + 1) + j; ix.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(ix); return { g, p, nv, nu }; };
  const top = grid(NX, NZ), face = grid(NX, 12), H = new Float32Array(NX + 1);
  S.add(top.g, soilMat(1)).castShadow = false; S.add(face.g, SOIL).castShadow = false; { const a = new Float32Array(face.p.length); for (let i = 2; i < a.length; i += 3) a[i] = 1; face.g.setAttribute('normal', new T.BufferAttribute(a, 3)); }
  const block = (x0, x1, z0, z1) => { const nx = Math.ceil((x1 - x0) * 9), nz = Math.ceil((z1 - z0) * 9), t = grid(nx, nz), c = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++){ const k = i * (nz + 1) + j, x = lerp(x0, x1, i / nx), z = lerp(z0, z1, j / nz), e = i && j && i < nx && j < nz; t.p.set([x, e ? noise(x * 3, z * 3) * .018 + noise(x * 9, z * 9) * .012 : 0, z], k * 3); } t.g.computeVertexNormals(); S.add(t.g, SOIL).castShadow = false; };
  const wall = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) * 10), t = grid(n, 14), c = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= 14; j++){ const k = i * 15 + j, x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n), y = lerp(0, BOT, j / 14); t.p.set([x, y, z], k * 3); } t.g.computeVertexNormals(); S.add(t.g, SOIL); };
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
  const ST = S.mat(0xaeb4b6, .5, .35), ST2 = S.mat(0x767d82, .48, .45); slab(S, sh, .74, ST, bk, .015); for (const z of [-.37, .37]) slab(S, [[-.1, .1], [.1, .16], [.34, .02], [.5, -.26], [.46, -.58], [.27, -.82], [0, -.9], [-.1, -.55], [-.13, -.2]], .03, ST2, bk, .012).position.z = z;
  for (let i = 0; i < 5; i++){ const t = S.box3(.075, .2, .07, M, .02, bk); t.position.set(.0, -.94, -.31 + i * .155); t.rotation.z = -.12; } for (const z of [-.13, .13]) slab(S, [[-.09, -.08], [-.02, .1], [.05, .36], [.16, .36], [.24, .02], [.1, -.02]], .04, D, bk, .01).position.z = z;
  const pin = (g, x, y, r = .07, w = .4) => { const p = S.cyl(r, w, M, 20, g); p.rotation.x = PI / 2; p.position.set(x, y, 0); }; pin(boom, 0, 0, .08, .5); pin(arm, 0, 0, .08, .36); pin(bk, 0, 0, .06, .36); pin(boom, 1.08, .4, .06, .52); pin(arm, -.36, .2, .05, .34);
  const heapG = new T.SphereGeometry(.5, 26, 16, 0, TAU, 0, PI / 2); { const p = heapG.attributes.position; for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + noise(x * 7, y * 7, z * 7) * .16; p.setXYZ(i, x * k, y * k, z * k); } heapG.computeVertexNormals(); }
  const heap = S.add(heapG, clodM, bk); heap.position.set(.1, -.42, 0); heap.rotation.z = PI / 2;
  // リンク（アームの中ほど→バケット）
  const link = (len) => { const o = S.group(); for (const z of [-.11, .11]) S.box3(len + .08, .07, .035, D, .02, o).position.set(len / 2, 0, z); return o; }, lk1 = link(.34), lk2 = link(.36);
  const V = (g, x, y, z = 0) => g.localToWorld(new T.Vector3(x, y, z)), r1 = ram(S, .075, 1.02, D, M), r2 = ram(S, .075, 1.02, D, M), r3 = ram(S, .072, .98, D, M), r4 = ram(S, .058, .74, D, M);
  // ホース：ブームの背中からアームへ
  const HS = 26, HR = 5, hoses = [-.05, .05].map(z => { const g = new T.BufferGeometry(), p = new Float32Array((HS + 1) * HR * 3), n = new Float32Array(p.length), ix = []; for (let i = 0; i < HS; i++) for (let j = 0; j < HR; j++){ const a = i * HR + j, b = i * HR + (j + 1) % HR; ix.push(a, b, a + HR, b, b + HR, a + HR); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setIndex(ix); const m = new T.Mesh(g, S.mat(0x1b1c1e, .85, 0, { side:T.DoubleSide })); m.castShadow = true; m.frustumCulled = false; up.add(m); m.userData.live = 1; return { g, p, n, z:z + zc }; });
  // ---- 積む山
  const PA = 1.22, PR = 3.2, pileG = new T.ConeGeometry(1.15, .82, 44, 12); { const p = pileG.attributes.position; for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = noise(x * 3, y * 3, z * 3) * .1 + noise(x * 9, y * 9, z * 9) * .05, k = 1 + n; p.setXYZ(i, x * k, y > .3 ? y - .1 + n * .4 : y + n * .4, z * k); } pileG.computeVertexNormals(); }
  const pile = S.add(pileG, clodM); pile.position.set(Math.cos(PA) * PR, .36, -Math.sin(PA) * PR);
  const NC = 190, cl = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), S.mat(0x563a24, 1, 0, { flatShading:true }), NC); cl.castShadow = true; cl.frustumCulled = false; S.scene.add(cl); const rnd = rng(4), cs = [...Array(NC)].map(() => ({ x:0, y:-9, z:0, vx:0, vy:0, vz:0, r:.02 + rnd() ** 3 * .075, on:0, a:rnd() * 6 })), dm = new T.Object3D(); let ci = 0;
  const drop = (p, v, sp) => { const c = cs[ci++ % NC]; Object.assign(c, { x:p.x + (rnd() - .5) * sp, y:p.y + (rnd() - .5) * .12, z:p.z + (rnd() - .5) * sp, vx:v[0] + (rnd() - .5) * .5, vy:v[1], vz:v[2] + (rnd() - .5) * .5, on:1, life:0 }); };
  // ---- 1周10秒：刃先の位置 x,y と、バケットの向き（0で刃が真下、マイナスで抱え込む）
  const DUR = 10, DEEP = [.62, .82, 1], HEAP = [.34, .62, .84, 1.04], cyc = (t) => Math.floor(t / DUR) % 3, path = [[0, 3.98, .5, .5], [1.05, 3.92, -.06, .42], [1.9, 3.45, -.5, .16], [2.7, 2.78, -.64, -.32], [3.4, 2.22, -.38, -.98], [4.05, 2.02, .42, -1.5], [4.9, 2.1, 1.05, -1.66], [6.0, 2.42, 1.16, -1.6], [6.75, 3.12, .82, .1], [7.3, 3.4, .95, .72], [8.2, 3.6, 1.0, .66], [9.2, 3.86, .86, .55]];
  const swing = [[0, 0], [4.3, 0], [6.25, PA, heavy], [7.35, PA], [9.35, 0, heavy], [10, 0]], fill = [[0, 0], [1.2, 0], [3.4, 1, ease.inOutSine], [6.25, 1], [7.0, 0, ease.inQuad], [10, 0]];
  const cut = (x) => { let y = 9; for (const [a, b, c, d] of [[3.98, .05, 3.45, -.5], [3.45, -.5, 2.78, -.64], [2.78, -.64, 2.22, -.38], [2.22, -.38, 1.95, .05]]) if (x <= a && x >= c) y = lerp(d, b, ease.inOutSine((x - c) / (a - c))); return y > 0 ? 0 : y; };
  const pitch = new Spring(0, 1.15, .22), yaw = new Spring(0, 1.7, .3); let sw = 0, sw0 = 0, sv0 = 0, tx = 4, ty = 0, cx = 0, last = null, hp = HEAP[0];
  S.sim = (dt, t) => {
    if (!(dt > 0)) return; const u = t % DUR; [tx, ty, cx] = loopPath(path, DUR, t); const cn = cyc(t); if (ty < 0) ty *= DEEP[cn]; hp = u < 6.4 ? HEAP[cn] : lerp(HEAP[cn], HEAP[cn + 1], ease.inOutSine(inv(6.4, 7.3, u))); if (cn === 2) hp = lerp(hp, HEAP[0], ease.inOutSine(inv(7.6, 9.9, u))); sw0 = sw; sw = track(swing, u); const sv = (sw - sw0) / dt, sa = clamp((sv - sv0) / dt, -4, 4); sv0 = sv;
    pitch.to = u > 1.05 && u < 3.5 ? -.03 * Math.sin((u - 1.05) / 2.45 * PI) : u > 3.5 && u < 6.4 ? -.016 : 0; pitch.step(dt); yaw.to = -sa * .012; yaw.step(dt);
    const e = u > 6.3 && u < 7.15 ? 3 : u > 3.7 && u < 4.7 && rnd() < .25 ? 1 : 0; if (e && last){ const p = last, fw = [Math.cos(sw), -Math.sin(sw)], f = e === 3 ? 1.1 : 0; for (let i = 0; i < e; i++) drop(p, [fw[0] * f, -.4, fw[1] * f], e === 3 ? .5 : .55); }
    for (const c of cs) if (c.on){ c.life += dt; c.vy -= 9.8 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; const dx = c.x - pile.position.x, dz = c.z - pile.position.z, r = Math.hypot(dx, dz), g = Math.max(0, .78 * hp - r * .7 * hp / (.62 + .4 * hp)), hole = c.x > X0 && Math.abs(c.z - zc) < .44 ? cut(c.x) * DEEP[cn] : 0, f = r < 1.2 ? g : hole; if (c.y < f + c.r){ c.y = f + c.r; if (c.vy < -.6) c.vy *= -.12; else c.vy = 0; if (r < 1.2 && r > .02){ c.vx = damp(c.vx, dx / r * .9, 6, dt); c.vz = damp(c.vz, dz / r * .9, 6, dt); } else { c.vx *= .86; c.vz *= .86; } } c.a += (Math.abs(c.vx) + Math.abs(c.vz)) * dt * 9; if (c.life > 2.4) c.on = 0; }
  };
  let soilKey = ''; const NN = [...Array((NX + 1) * (NZ + 1))].map((_, k) => { const i = Math.floor(k / (NZ + 1)), j = k % (NZ + 1), x = lerp(X0, X1, i / NX), z = lerp(ZB, ZF, j / NZ), side = z > zc ? 1 : inv(zc - .54, zc - .43, z); return [x, z, side, (j && j < NZ && i && i < NX ? noise(x * 9, z * 9) * .016 : 0) + (side < 1 && side > 0 ? noise(x * 6, z * 6) * .03 : 0)]; }), NH = [...Array(NX + 1)].map((_, i) => noise(lerp(X0, X1, i / NX) * 14, 2) * .016), CU = [...Array(NX + 1)].map((_, i) => cut(lerp(X0, X1, i / NX)));
  const soil = (u, cn) => {
    const dig = u > .9 && u < 3.9, tooth = dig ? tx : u >= 3.9 ? -9 : 9, back = cn === 2 ? ease.inOutSine(inv(5.2, 9.7, u)) : 0, key = dig || back > 0 && back < 1 ? u.toFixed(3) : cn + 'k' + (back > 0) + (u < 1); if (key === soilKey) return; soilKey = key;
    for (let i = 0; i <= NX; i++){ const x = lerp(X0, X1, i / NX), n = CU[i] * DEEP[cn], old = cn ? CU[i] * DEEP[cn - 1] : 0; let h = lerp(n, old, dig || u < 1 ? 1 - inv(-.05, .06, x - tooth) : 0) * (1 - back); if (dig){ const q = (tooth - x) / .5; if (q > 0 && q < 1 && u > 1.2) h += Math.sin(q * PI) * .16 * inv(1.2, 2, u); } H[i] = h + (h < -.02 ? NH[i] : 0); }
    for (let i = 0, k = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++, k++){ const n = NN[k]; top.p[k * 3] = n[0]; top.p[k * 3 + 1] = H[i] * n[2] + n[3]; top.p[k * 3 + 2] = n[1]; }
    for (let i = 0, k = 0; i <= NX; i++) for (let j = 0; j <= 12; j++, k += 3){ face.p[k] = lerp(X0, X1, i / NX); face.p[k + 1] = lerp(H[i], BOT, j / 12); face.p[k + 2] = ZF; }
    top.g.attributes.position.needsUpdate = face.g.attributes.position.needsUpdate = true; top.g.computeVertexNormals(); };
  flap.userData.live = 1; bake(S, base); bake(S, hull); bake(S, boom); bake(S, arm); heap.userData.live = 1; bake(S, bk);
  S.frame = (dt, t) => {
    const u = t % DUR; soil(u, cyc(t)); pile.scale.set(.62 + .4 * hp, hp, .62 + .4 * hp); pile.position.y = .41 * hp - .04;
    up.rotation.set(0, sw + yaw.x, 0); hull.rotation.z = pitch.x * .6; base.rotation.z = pitch.x * .35;
    const px = tx - Math.sin(cx) * teeth, py = ty + Math.cos(cx) * teeth - .94, k = ik2(BX, BY, px, py, L1, L2, 1); boom.position.set(BX, BY, zc); boom.rotation.z = k.a; arm.position.set(k.ax, k.ay, zc); arm.rotation.z = k.b; bk.position.set(k.x, k.y, zc); bk.rotation.z = cx;
    const f = track(fill, u); heap.visible = f > .02; heap.scale.set(.66 + f * .2, .3 + f * .95, .76); heap.scale.multiplyScalar(.35 + .65 * f);
    S.scene.updateMatrixWorld(true);
    for (const [r, z] of [[r1, .19], [r2, -.19]]) r(V(up, .78, .02, zc + z), V(boom, 1.08, .4, z));
    r3(V(boom, 1.12, .76), V(arm, -.36, .2));
    // バケットのリンク：アーム側の短いリンクと、バケットを押すリンクの交点を解く
    const A = V(arm, L2 - .36, .02), B = V(bk, .12, .3); up.worldToLocal(A); up.worldToLocal(B); const q = ik2(A.x, A.y, B.x, B.y, .34, .36, 1), J = up.localToWorld(new T.Vector3(q.ax, q.ay, zc)); r4(V(arm, .1, .3), J);
    for (const [o, x, y, a] of [[lk1, A.x, A.y, q.a], [lk2, q.ax, q.ay, q.b]]){ o.position.copy(up.localToWorld(new T.Vector3(x, y, zc))); o.quaternion.copy(up.quaternion).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), a)); }
    { const U = (g, x, y) => up.worldToLocal(V(g, x, y)), c = new T.CatmullRomCurve3([U(boom, .1, .2), U(boom, 1.0, .72), U(boom, 1.5, .67), U(boom, 2.2, .36), U(boom, 2.62, .46), U(arm, -.05, .34), U(arm, .2, .28)]), a = c.getPoints(HS); for (const h of hoses){ for (let i = 0; i <= HS; i++){ const q0 = a[Math.max(0, i - 1)], q1 = a[Math.min(HS, i + 1)], l = Math.hypot(q1.x - q0.x, q1.y - q0.y) || 1, nx = -(q1.y - q0.y) / l, ny = (q1.x - q0.x) / l; for (let j = 0; j < HR; j++){ const w = j / HR * TAU, C = Math.cos(w), D2 = Math.sin(w), k = (i * HR + j) * 3; h.n[k] = nx * C; h.n[k + 1] = ny * C; h.n[k + 2] = D2; h.p[k] = a[i].x + nx * C * .022; h.p[k + 1] = a[i].y + ny * C * .022; h.p[k + 2] = h.z + D2 * .022; } } h.g.attributes.position.needsUpdate = h.g.attributes.normal.needsUpdate = true; } }
    last = V(bk, .0, -.6, 0); const work = u > 1 && u < 5 ? 1 : .35; flap.rotation.z = .25 + work * .5 + Math.sin(t * 31) * .12 * work;
    cs.forEach((c, i) => { dm.position.set(c.x, c.y, c.z); dm.rotation.set(c.a, c.a * .7, 0); dm.scale.setScalar(c.on ? c.r * (1 - inv(2.0, 2.4, c.life)) + 1e-4 : 1e-4); dm.updateMatrix(); cl.setMatrixAt(i, dm.matrix); }); cl.instanceMatrix.needsUpdate = true;
  };
}, { cam:narrow(el) ? [6.9, 3.5, 6.9] : [7.0, 3.5, 7.4], target:narrow(el) ? [1.15, .9, -.35] : [1.2, 1.08, -.35], fov:narrow(el) ? 28 : 30, fit:narrow(el) ? 1.42 : 1.62, shadow:5.5, sunAt:[5, 8, 6], sun:3.1, env:.42, still:2.6, cls:SMALL, bg:'linear-gradient(#b9c9d1, #dfe3df 70%, #e9e2d3)', label:'油圧ショベルが土を掘り、旋回して、横の山に積む' }); }

/* ------------------------------------------------ 2. タワークレーンの荷振れ */
function crane(el){
  let st = { how:0, len:7 };
  const off = MX.view2(el, (S) => {
    const g = S.g, INK = '#14262e', RED = '#e2543a', W = 800, HH = 420, GY = 352, JY = 92, MX0 = 214, XA = 330, XB = narrow(el) ? 592 : 640, G = 24, PXM = 20;
    let trip = 0; const two = () => st.how === 2 || !st.how && trip % 2 === 1;
    let X = XA, V = 0, A = 0, th = 0, om = 0, clock = 0, dir = 1, tm = 0, jib = new Spring(0, .9, .16); const hist = [], ghosts = []; let hT = 0, gT = 0;
    const per = () => TAU * Math.sqrt(st.len / G), MOVE = 3, SEG = 9.6;
    // 台車の速さ：なめらかな台形。2回に分けるときは、同じ形の半分ずつを、荷の半周期だけずらして足す
    const bell = (t) => { const a = .42; return t < 0 || t > MOVE ? 0 : ease.inOutSine(Math.min(1, Math.min(t, MOVE - t) / a)) / (MOVE - a); }, vel = (t) => two() ? (bell(t) + bell(t - per() / 2)) / 2 : bell(t);
    S.sim = (dt) => {
      tm += dt; if (tm >= SEG){ tm = 0; dir = -dir; trip++; }
      const n = 4, h = dt / n; for (let i = 0; i < n; i++){ const v = dir * vel(tm - .7 + i * h) * (XB - XA) / PXM; A = (v - V) / h; V = v; X += V * h * PXM; om += (-G / st.len * th - A / st.len - (tm > 7.4 && !two() ? 3 : .05) * om) * h; th += om * h; }
      if (tm < .7 && Math.abs(V) < .001) X = damp(X, dir > 0 ? XA : XB, 6, dt);
      jib.to = (X - MX0) / 5200 + om * om * .0006 + th * th * .01; jib.step(dt);
      hT += dt; if (hT > 1 / 30){ hT = 0; hist.push([V, th]); if (hist.length > 252) hist.shift(); } gT += dt; if (gT > .13){ gT = 0; ghosts.push([X, th]); if (ghosts.length > 9) ghosts.shift(); }
    };
    const lattice = (x0, y0, x1, y1, w0, w1, n, c, lw = 2) => { const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, at = (k, s) => { const w = lerp(w0, w1, k) / 2 * s; return [lerp(x0, x1, k) + nx * w, lerp(y0, y1, k) + ny * w]; }; g.lineJoin = 'round'; line(g, c, lw * 1.7, at(0, 1), at(1, 1)); line(g, c, lw * 1.7, at(0, -1), at(1, -1)); const z = []; for (let i = 0; i <= n; i++) z.push(at(i / n, i % 2 ? 1 : -1)); line(g, c, lw, ...z); };
    const load = (x, th, a) => { const L = st.len * PXM; g.save(); g.globalAlpha = a; g.translate(x, JY + 16); g.rotate(-th); const y = L - 34; line(g, INK, 1.6, [-5, 0], [-5, y - 26]); line(g, INK, 1.6, [5, 0], [5, y - 26]); g.rotate(th * .12);
      rr(g, RED, -9, y - 30, 18, 17, 4); line(g, INK, 3, [0, y - 13], [0, y - 8]); line(g, INK, 1.4, [-46, y + 14], [0, y - 9], [46, y + 14]); rr(g, a < 1 ? '#f6e3c6' : '#fff6e4', -58, y + 14, 116, 46, 2); g.fillStyle = '#2f6b74'; for (let i = 0; i < 4; i++) g.fillRect(-51 + i * 26.5, y + 21, 22, 32); if (a === 1){ g.fillStyle = '#f3b76a'; g.fillRect(-51, y + 21, 22, 32); g.fillStyle = '#ffffff55'; for (let i = 0; i < 4; i++) fillP(g, '#ffffff3a', [[-51 + i * 26.5, y + 21], [-41 + i * 26.5, y + 21], [-51 + i * 26.5, y + 40]]); } g.restore(); };
    const person = (x, y, s, arm) => { disc(g, INK, x, y - 23 * s, 4 * s); rr(g, INK, x - 4.5 * s, y - 18 * s, 9 * s, 11 * s, 3 * s); line(g, INK, 3.4 * s, [x - 2 * s, y - 8 * s], [x - 3 * s, y]); line(g, INK, 3.4 * s, [x + 2 * s, y - 8 * s], [x + 3 * s, y]); line(g, INK, 2.6 * s, [x + 3 * s, y - 16 * s], [x + 9 * s, y - 16 * s - Math.sin(arm) * 5 * s], [x + 11 * s, y - 22 * s - Math.sin(arm) * 8 * s]); g.fillStyle = RED; g.beginPath(); g.arc(x, y - 24 * s, 4.6 * s, PI, 0); g.fill(); };
    const far = [...Array(26)].map((_, i) => { const r = rng(i + 3); return [i * 74 - 560, 60 + r() * 120, 44 + r() * 46]; });
    // 空・日・街・建てかけのビル（荷の届かない右の奥）は、最初に1回だけ描く
    const nr = S.w / 640 < .75, fr = (g) => nr ? fit2(S, 606, 500, 474, 0, g) : fit2(S, 640, HH, 452, 0, g), back = layer(S, (g) => { const sky = g.createLinearGradient(0, 0, 0, S.h); [[0, '#1f4a56'], [.38, '#6f9a94'], [.62, '#f0c48f'], [.84, '#f09a69']].forEach(([a, c]) => sky.addColorStop(a, c)); g.fillStyle = sky; g.fillRect(0, 0, S.w, S.h); fr(g); disc(g, '#ffe7bd', 560, 262, 46);
      g.fillStyle = '#c98566'; far.forEach(([x, h, w]) => g.fillRect(x, GY - h * .62, w, h)); g.fillStyle = '#8b6a62'; far.forEach(([x, h, w]) => g.fillRect(x + 40, GY - h * .36, w * .7, h));
      g.fillStyle = '#37505a'; for (let i = 0; i < 3; i++){ g.fillRect(782, 226 + i * 46, 520, 7); for (let j = 0; j < 9; j++) g.fillRect(790 + j * 56, 226 + i * 46, 6, 46); } for (let j = 0; j < 9; j++) g.fillRect(791 + j * 56, 206, 3, 22); });
    S.frame = (dt, t) => {
      back(); const F = fr(g), fs = Math.max(13, 12 / F.k), ya = nr ? 398 : 372, yb = nr ? 460 : 401;
      g.fillStyle = INK; g.fillRect(F.l - 2, GY, F.r - F.l + 4, 170);
      // 塔・運転席・腕。荷が先へ行くほど、腕の先がたわむ
      const b = jib.x; lattice(MX0, GY, MX0, JY + 4, 30, 30, 13, INK, 2.2); rr(g, INK, MX0 - 34, GY - 14, 68, 16, 2);
      g.save(); g.translate(MX0, JY); g.rotate(b * .5); lattice(-4, -4, -128, -4, 14, 12, 7, INK, 2); rr(g, INK, -132, -6, 44, 44, 2); g.fillStyle = '#31505a'; for (let i = 0; i < 3; i++) g.fillRect(-128 + i * 13, -2, 10, 36); lattice(0, 0, 0, -66, 24, 5, 5, INK, 2);
      line(g, INK, 1.7, [0, -64], [-104, -8]); line(g, INK, 1.7, [0, -64], [190, -6 + b * 40]); line(g, INK, 1.7, [0, -64], [378, -4 + b * 130]);
      const N = 20; for (let i = 0; i < N; i++){ const x0 = 14 + i * 23.4, x1 = x0 + 23.4, y = (x) => (x / 480) ** 2 * b * 210; line(g, INK, 3.4, [x0, 8 + y(x0)], [x1, 8 + y(x1)]); if (i < N - 1) line(g, INK, 2.6, [x0 + 11.7, -10 + y(x0)], [x1 + 11.7, -10 + y(x1)]); line(g, INK, 1.8, [x0, 8 + y(x0)], [x0 + 11.7, -10 + y(x0)], [x1, 8 + y(x1)]); }
      rr(g, INK, 10, 12, 30, 34, 3); fillP(g, '#ffd98f', [[18, 18], [36, 18], [36, 32], [18, 36]]); disc(g, RED, 0, -68, 3.4); g.restore();
      const jy = ((X - MX0) / 480) ** 2 * b * 210 + (X - MX0) * b * .5; g.save(); g.translate(0, jy);
      ghosts.forEach(([x, a], i) => { if (Math.abs(x - X) + Math.abs(a - th) * 300 > 16) load(x, a, .035 + i / ghosts.length * .11); });
      rr(g, RED, X - 17, JY + 8, 34, 9, 2); for (const d of [-11, 11]) disc(g, INK, X + d, JY + 7, 4.2); load(X, th, 1); g.restore();
      const f2 = Math.max(15, 12.5 / F.k), bw = f2 * 9.9, bh = f2 * 1.8; g.font = `700 ${f2}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; { const s = two() ? '2回に分けて動かす' : '一気に動かす'; const bx = clamp(X, MX0 + 20 + bw / 2, F.r - bw / 2 - 8); rr(g, INK, bx - bw / 2, 67 - bh, bw, bh, 4); fillP(g, INK, [[X - 6, 66], [X + 6, 66], [X, 74]]); g.fillStyle = '#ffe7bd'; g.fillText(s, bx, 67 - bh * .31); } g.textAlign = 'left';
      person(596, GY, 1.15, Math.sin(t * 5) * (Math.abs(V) > .1 ? 1 : 0)); person(668, GY, 1.15, .2);
      // 地面の帯に、台車の速さと荷のゆれの記録
      const x0 = Math.max(F.l + 16, 150), x1 = Math.min(F.r - 16, 754), wd = x1 - x0, gp = fs * 5 + 53, plot = (k, y, s, c, w) => line(g, c, w, ...hist.map((h, i) => [x0 + gp + (wd - gp) * (i + 252 - hist.length) / 252, y - clamp(h[k] * s, -yr, yr)]));
      const yr = nr ? 26 : 13, gs = nr ? 2 : 1; g.font = `700 ${fs}px system-ui, sans-serif`; g.textBaseline = 'middle'; g.fillStyle = '#ffb59f'; g.fillText('台車の速さ', x0, ya); g.fillStyle = '#ffe7bd'; g.fillText('荷のゆれ', x0, yb); g.fillStyle = '#ffffff30'; g.fillRect(x0 + gp, ya, wd - gp, 1); g.fillRect(x0 + gp, yb, wd - gp, 1); if (hist.length > 1){ plot(0, ya, 1.7 * gs, '#ff7d60', 2.4); plot(1, yb, 21 * gs, '#ffe7bd', 2.4); disc(g, '#ffe7bd', x1, yb - clamp(th * 21 * gs, -yr, yr), 3.4); }
    };
  }, { label:'タワークレーンの台車が荷を運び、止まったあとの揺れ方を比べる', still:2.1, cls:SMALL });
  Object.assign(st, {}); const p = MX.panel(el, [['how', '止め方', ['比べる', '一気に', '2回に'], 0], ['len', 'ロープ', 4, 9, .5, 7, v => v + ' m']]); st = p; return off;
}

/* ------------------------------------------------ 3. ダンプの荷台から土が滑る（粒どうしの押し合いと摩擦を計算） */
function dump(el){ return MX.view2(el, (S) => {
  const g = S.g, PAPER = '#f4ecd9', NAVY = '#21406b', RED = '#ea5440', SAND = '#e2a63a', HH = 420, GY = 320, HX = 420, HY = 268, BL = 212, BH = 66, DUR = 15;
  const R = rng(11), N = 226, P = [...Array(N)].map(() => ({ x:0, y:-99, px:0, py:0, r:3.2 + R() * 2.4, on:0, c:R() })), rearS = new Spring(0, 1.5, .2), frontS = new Spring(0, 1.7, .22);
  let ang = 0, ang0 = 0, pour = 0, gate = 0, inBed = 0, exitT = 0;
  const pressure = (u) => u < 5 ? 0 : u < 10.6 ? track([[5, 0], [6.4, .13, ease.inQuad], [9.4, .9, (t) => t], [10.2, .93, ease.outQuad]], u) : track([[10.6, .93], [11.2, .9, ease.inQuad], [13.4, .04, (t) => t], [13.8, 0, ease.outCubic]], u);
  const loc = (x, y, a, dy) => { const dx = HX - x, d = HY + dy - y, c = Math.cos(a), s = Math.sin(a); return [dx * c + d * s, -dx * s + d * c]; }, wld = (u, v, a, dy) => { const c = Math.cos(a), s = Math.sin(a); return [HX - (u * c - v * s), HY + dy - (u * s + v * c)]; };
  // 線の壁（地面と受け口）
  const segs = [[-400, GY, 446, GY], [446, GY, 478, 402], [592, GY, 520, 402], [592, GY, 1200, GY], [478, 402, 478, 440], [520, 402, 520, 440]];
  const fric = (p, nx, ny, d, mu, vx, vy) => { const tx = -ny, ty = nx, s = (p.x - p.px - vx) * tx + (p.y - p.py - vy) * ty, m = mu * d, k = Math.abs(s) < m ? s : Math.sign(s) * m * .8; p.x -= tx * k; p.y -= ty * k; };
  // 近い粒の組は、1刻みに1回だけ、升目で探して覚えておく（3回の押し戻しで使い回す）
  const CW = 12, GWX = 60, GHY = 48, GX0 = 40, GY0 = -40, headC = new Int16Array(GWX * GHY), nextC = new Int16Array(N), pairs = new Int16Array(N * 24), live = [];
  const sub = (h, dyB) => {
    live.length = 0; headC.fill(-1); const calm = ang < .12, ca = Math.cos(ang), sa = Math.sin(ang), ca0 = Math.cos(ang0), sa0 = Math.sin(ang0);
    for (let i = 0; i < N; i++){ const p = P[i]; if (!p.on) continue; let vx = (p.x - p.px) * .9992, vy = (p.y - p.py) * .9992; const l = Math.sqrt(vx * vx + vy * vy); if (l > 2.2){ vx *= 2.2 / l; vy *= 2.2 / l; } vy = Math.max(vy, calm ? -.02 : -.2); if (calm && p.y > 190) vx *= .9; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 480 * h * h; const c = clamp(Math.floor((p.x - GX0) / CW), 0, GWX - 1) + GWX * clamp(Math.floor((p.y - GY0) / CW), 0, GHY - 1); nextC[i] = headC[c]; headC[c] = i; p.g = c; live.push(i); }
    let np = 0; for (const i of live){ const p = P[i], c = p.g; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ const k = c + dx + dy * GWX; if (k < 0 || k >= headC.length) continue; for (let j = headC[k]; j >= 0; j = nextC[j]) if (j < i){ const q = P[j], ex = p.x - q.x, ey = p.y - q.y, rr = p.r + q.r + 1; if (ex * ex + ey * ey < rr * rr && np < pairs.length - 2){ pairs[np++] = i; pairs[np++] = j; } } } }
    for (let it = 0; it < 3; it++){
      for (let k = 0; k < np; k += 2){ const p = P[pairs[k]], q = P[pairs[k + 1]], dx = p.x - q.x, dy = p.y - q.y, rr = p.r + q.r, d2 = dx * dx + dy * dy; if (d2 < rr * rr && d2 > 1e-6){ const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, o = Math.min((rr - d) * .5, .55); p.x += nx * o; p.y += ny * o; q.x -= nx * o; q.y -= ny * o; const tx = -ny, ty = nx, sl = ((p.x - p.px) - (q.x - q.px)) * tx + ((p.y - p.py) - (q.y - q.py)) * ty, m = 1.1 * o, f = (Math.abs(sl) < m ? sl : Math.sign(sl) * m) * .5; p.x -= tx * f; p.y -= ty * f; q.x += tx * f; q.y += ty * f; } }
      for (const i of live){ const p = P[i];
        if (p.x > 150 && p.x < 480){ const dx = HX - p.x, dv = HY + dyB - p.y, a = dx * ca + dv * sa, b = -dx * sa + dv * ca;
          if (a > -20 && a < BL + 30 && b > -9 && b < BH + 60){ let na = a, nb = b, hit = 0; if (b < p.r && a < BL + 6){ hit = p.r - b; nb = p.r; } if (a > BL - p.r && b < BH + 60) na = BL - p.r; if (ang < .1 && a < p.r + 1 && a > -12 && b < BH + 60) na = p.r + 1; if (na !== a || nb !== b){ p.x = HX - (na * ca - nb * sa); p.y = HY + dyB - (na * sa + nb * ca); if (hit){ const ex = HX - p.px, ey = HY + dyB - p.py, oa = ex * ca0 + ey * sa0, ob = -ex * sa0 + ey * ca0; fric(p, -sa, -ca, hit, .62, HX - (oa * ca - ob * sa) - p.px, HY + dyB - (oa * sa + ob * ca) - p.py); } } } }
        if (p.y > GY - 8) for (const [x0, y0, x1, y1] of segs){ const ex = x1 - x0, ey = y1 - y0, L = ex * ex + ey * ey, k = clamp(((p.x - x0) * ex + (p.y - y0) * ey) / L), dx = p.x - x0 - ex * k, dy = p.y - y0 - ey * k, d2 = dx * dx + dy * dy; if (d2 < p.r * p.r && d2 > 1e-9){ const d = Math.sqrt(d2), nx = dx / d, ny = dy / d; p.x += nx * (p.r - d); p.y += ny * (p.r - d); fric(p, nx, ny, p.r - d, .5, 0, 0); } }
      }
    }
    // 押し戻しは位置だけを直す。はね返る速さにはしない（土は弾まない）
    if (calm) for (const i of live){ const p = P[i]; if (p.y < p.py) p.py = p.y; const v = p.x - p.px; if (Math.abs(v) > .7) p.px = p.x - Math.sign(v) * .7; }
  };
  let slot = 0, yR = 0, yF = 0;
  S.sim = (dt, t) => {
    const u = t % DUR; ang0 = ang; const target = pressure(u), n = 4;
    if (u < 3.6 && u > .3){ pour += dt * 71; while (pour > 1){ pour--; slot = (slot + 1) % 3; const p = P.find(p => !p.on); if (!p) break; const s = Math.sin(u * 1.9); p.on = 1; p.x = 306 + s * 14 + (slot - 1) * 11 + (R() - .5) * 13; p.y = 20 + R() * 13; p.py = p.y - 1.25 - R() * .75; p.px = p.x - s * .24; } }
    const a0 = ang; for (let i = 0; i < n; i++){ ang0 = ang; ang = lerp(a0, target, (i + 1) / n); sub(dt / n, yR); }
    // 受け口の出口は少しずつしか通さない → 山ができて、ゆっくり沈む
    exitT += dt * 62; for (const p of P) if (p.on && p.y > 408){ if (p.y > 446) p.on = 0; else if (exitT > 1){ exitT--; p.out = 1; } }
    exitT = Math.min(exitT, 3); if (u < 1) for (const p of P) if (p.on && p.y < GY + 2 && p.y > GY - 24) p.on = 0;
    let w = 0, m = 0; for (const p of P) if (p.on){ const [a, b] = loc(p.x, p.y, ang, yR); if (a > -10 && a < BL + 4 && b > 0 && b < 130){ const k = clamp(map(p.x, 168, 366, 0, 1), 0, 1.35); w += k; m += 1 - k; } }
    rearS.to = w / N * 13; frontS.to = m / N * 9 - Math.sin(ang) * 1.5; yR = rearS.step(dt); yF = frontS.step(dt); gate = damp(gate, ang > .1 ? ang + clamp(inBed * .02, 0, .42) : 0, 7, dt); inBed = P.reduce((s, p) => { if (!p.on) return s; const [a] = loc(p.x, p.y, ang, yR); return s + (a > -12 && a < 16 && ang > .1 ? 1 : 0); }, 0);
  };
  // 網点と、紙のざらつき
  const dots = (() => { const c = document.createElement('canvas'); c.width = c.height = 12; const k = c.getContext('2d'); k.fillStyle = NAVY; for (const [x, y] of [[3, 3], [9, 9]]){ k.beginPath(); k.arc(x, y, 1.25, 0, TAU); k.fill(); } return g.createPattern(c, 'repeat'); })();
  const speck = (() => { const c = document.createElement('canvas'); c.width = c.height = 260; const k = c.getContext('2d'), r = rng(8); for (let i = 0; i < 1500; i++){ k.fillStyle = `rgba(244,236,217,${.25 + r() * .6})`; k.fillRect(r() * 260, r() * 260, .6 + r() * 1.2, .6 + r() * 1.2); } return g.createPattern(c, 'repeat'); })();
  const wheel = (x, y, rot) => { disc(g, NAVY, x, y, 23); disc(g, PAPER, x, y, 12); disc(g, RED, x, y, 9.5); for (let i = 0; i < 6; i++) disc(g, PAPER, x + Math.cos(rot + i * TAU / 6) * 6.2, y + Math.sin(rot + i * TAU / 6) * 6.2, 1.5); };
  const back = layer(S, (g) => { g.fillStyle = PAPER; g.fillRect(0, 0, S.w, S.h); const F = fit2(S, 520, HH, 350, 0, g), L = F.l - 4, WW = F.r - F.l + 8;
    g.globalCompositeOperation = 'multiply';
    // 太陽・採石場の段々（赤と網点の重ね刷り）
    disc(g, '#f7b7a0', 176, 96, 62); g.fillStyle = dots; poly(g, [[L, 250], [L + 60, 204], [150, 204], [176, 172], [330, 172], [352, 138], [520, 138], [540, 112], [F.r + 6, 112], [F.r + 6, GY], [L, GY]]); g.fill(); fillP(g, '#f3d9a6', [[L, 286], [250, 286], [276, 262], [470, 262], [494, 232], [F.r + 6, 232], [F.r + 6, GY], [L, GY]]);
    // 地面の断面と受け口
    g.fillStyle = SAND; g.fillRect(L, GY, WW, 110); g.fillStyle = dots; g.fillRect(L, GY + 12, WW, 110); g.globalCompositeOperation = 'source-over'; fillP(g, PAPER, [[443, GY - 1], [475, 403], [475, 430], [523, 430], [523, 403], [595, GY - 1]]);
    line(g, NAVY, 5, [430, GY], [444, GY], [476, 403], [476, 430]); line(g, NAVY, 5, [608, GY], [594, GY], [522, 403], [522, 430]); line(g, NAVY, 3, [L, GY], [430, GY]); line(g, NAVY, 3, [608, GY], [F.r + 6, GY]);
  }), grain = layer(S, (g) => { g.globalAlpha = .55; g.fillStyle = speck; g.fillRect(0, 0, S.w, S.h); }), D2 = dotsOf();
  S.frame = (dt, t) => {
    const u = t % DUR; back(); const F = fit2(S, 520, HH, 350), L = F.l - 4, WW = F.r - F.l + 8;
    // 上の落とし口：首をふって、荷台にまんべんなく落とす
    const sw = u < 3.8 ? Math.sin(u * 1.9) : damp(0, 0, 1, dt); g.save(); g.translate(312, -6); g.fillStyle = NAVY; g.fillRect(-60, -900, 120, 900); g.rotate(-sw * .28); fillP(g, NAVY, [[-30, -4], [30, -4], [19, 28], [-19, 28]]); fillP(g, RED, [[-19, 22], [19, 22], [19, 28], [-19, 28]]); g.restore();
    // 粒
    for (const p of P) if (p.on) D2.add(p.c < .16 ? NAVY : p.c < .34 ? '#c9772b' : SAND, p.x, p.y, p.r + .25); D2.paint(g); for (const p of P) if (p.on && p.c > .8) D2.add('#f6d58d', p.x - p.r * .25, p.y - p.r * .25, p.r * .45); D2.paint(g);
    // 車体（後ろの板ばねと前のばねで、別々に沈む）
    const bodyA = Math.atan2(yR - yF, 200), yM = (x) => yF + (yR - yF) * (x - 168) / 200;
    // 荷台を押し上げる多段の筒：太い段から順に伸びる
    { const [bx, by] = wld(176, -6, ang, yR), ax = 268, ay = 286 + yM(268), len = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / len, dy = (by - ay) / len, s0 = 30, seg = [46, 46, 46, 46]; let r0 = 0; line(g, NAVY, 21, [ax, ay], [ax + dx * Math.min(s0, len), ay + dy * Math.min(s0, len)]); r0 = s0; seg.forEach((s, i) => { const e = Math.min(len, r0 + s); if (len > r0){ line(g, NAVY, 17 - i * 3.4, [ax + dx * r0, ay + dy * r0], [ax + dx * e, ay + dy * e]); line(g, PAPER, 11 - i * 2.9, [ax + dx * (r0 + 1), ay + dy * (r0 + 1)], [ax + dx * (e - 4), ay + dy * (e - 4)]); } r0 += s; }); }
    g.save(); g.translate(168, 282 + yF); g.rotate(bodyA); g.translate(-168, -282);
    g.fillStyle = NAVY; g.beginPath(); g.roundRect(150, 276, 286, 13, 3); g.fill();
    g.beginPath(); g.moveTo(118, 296); g.lineTo(118, 236); g.quadraticCurveTo(120, 226, 128, 222); g.lineTo(138, 176); g.quadraticCurveTo(141, 166, 152, 166); g.lineTo(190, 166); g.quadraticCurveTo(198, 166, 198, 174); g.lineTo(198, 296); g.closePath(); g.fillStyle = RED; g.fill(); rr(g, NAVY, 199, 176, 5, 100, 2); g.fillStyle = PAPER; g.beginPath(); g.moveTo(144, 180); g.lineTo(186, 180); g.lineTo(186, 220); g.lineTo(134, 220); g.closePath(); g.fill(); g.globalCompositeOperation = 'multiply'; fillP(g, '#a9c4d6', [[144, 180], [170, 180], [152, 220], [134, 220]]); g.globalCompositeOperation = 'source-over';
    disc(g, NAVY, 166, 205, 6.5); rr(g, NAVY, 158, 211, 17, 14, 5); g.fillStyle = NAVY; g.fillRect(114, 284, 90, 12); g.fillRect(122, 252, 22, 4); g.fillRect(122, 260, 22, 4); disc(g, '#f6d58d', 125, 243, 5); g.fillStyle = NAVY; g.fillRect(180, 232, 10, 3);
    line(g, NAVY, 3, [330, 292], [366, 303], [404, 292]); line(g, NAVY, 3, [336, 296], [366, 306], [398, 296]); g.restore();
    wheel(168, 297, 0); wheel(342, 297, .4); wheel(391, 297, .8);
    // 荷台とうしろの扉
    g.save(); g.translate(HX, HY + yR); g.rotate(ang); g.scale(-1, 1);
    g.save(); g.beginPath(); g.moveTo(-8, 0); g.lineTo(BL + 7, 0); g.lineTo(BL + 7, -BH - 16); g.lineTo(BL, -BH - 16); g.lineTo(BL - 5, -28); g.lineTo(-2, -20); g.closePath(); g.fillStyle = RED; g.fill(); g.globalCompositeOperation = 'multiply'; g.translate(1.6, 1.4); g.fillStyle = dots; g.globalAlpha = .55; g.fill(); g.restore();
    rr(g, NAVY, -10, -4, BL + 18, 9, 2); for (let i = 0; i < 6; i++) g.fillRect(16 + i * 40, -24, 5, 22); disc(g, PAPER, 0, 2, 3); line(g, NAVY, 3.4, [-3, 0], [-3, -BH - 2], [BL + 3, -BH - 2]); g.save(); g.translate(-2, -BH); g.rotate(gate); rr(g, NAVY, -3, 0, 6, BH - 2, 2); g.restore(); g.restore();
    grain();
  };
}, { label:'ダンプが荷台を上げると、ある角度で土がまとめて滑り落ちる', still:8.6, cls:'mx-m-build-h27' }); }

/* ------------------------------------------------ 4. 杭打ち：重りの一撃が地層を伝わる */
function pile(el){ return MX.view2(el, (S) => {
  const g = S.g, CREAM = '#f7ead3', INK = '#2a1b1a', HOT = '#ff5a2c', GY = 250, HH = 450, SP = 118, PL = 150, CX = 0, START = 26, END = 128, GR = 236;
  const strata = [[0, '#c9713f'], [46, '#b45a35'], [88, '#8f4531'], [118, '#4b3438']];
  let gx = 0, tip = START, h = 40, v = 0, mode = 'drive', mt = 0, blow = 0, flash = 0, stroke = 40, lift = 0, hop = 0, hv = 0, nb = 0; const pos = new Spring(START, 8, .42), waves = [], puffs = [], R = rng(5), chips = []; let lx, eP, eA, ox, oy, om;
  const layerY = (x, i) => i ? Math.sin((x / SP + i * .31) * TAU) * .9 + Math.sin((x / SP * 2 + i * .7) * TAU) * .5 : 0;
  S.sim = (dt) => {
    mt += dt; flash = damp(flash, 0, 11, dt);
    if (mode === 'drive'){
      v -= GR * dt; h += v * dt;
      if (h <= 0){ h = 0; const d = tip, set = d < 46 ? 15 : d < 88 ? 11 : d < 118 ? 7.5 : 3.2; tip = Math.min(END, tip + set); pos.to = tip; pos.v += 60; blow++; flash = 1; stroke = d < 88 ? 36 : d < 118 ? 42 : 50; v = Math.sqrt(2 * GR * stroke); waves.push({ x:gx, y:tip, t:0, a:d < 118 ? 17 : 24 }); if (waves.length > 2) waves.shift(); hv = 34 + stroke * .5; hop = Math.max(hop, .01);
        for (const s of [-1, 1]) for (let i = 0; i < 5; i++) puffs.push({ x:s * 22, y:0, vx:s * (40 + R() * 60), vy:-8 - R() * 26, r:3 + R() * 4, t:0 }); for (let i = 0; i < 9; i++) chips.push({ x:gx + (R() - .5) * 46, y:0, vx:(R() - .5) * 60, vy:-30 - R() * 60, r:1 + R() * 2 });
        if (tip >= END){ mode = 'up'; mt = 0; } }
    } else if (mode === 'up'){ v -= GR * dt; h = Math.max(0, h + v * dt); lift = track([[.4, 0], [1.9, 1, ease.inOutCubic]], mt); if (mt > 1.9){ mode = 'pan'; mt = 0; nb = gx; } }
    else if (mode === 'pan'){ gx = nb + SP * track([[0, 0], [2.1, 1, heavy]], mt); if (mt > 2.1){ gx = nb + SP; tip = -10; pos.x = pos.to = -10; pos.v = 0; mode = 'down'; mt = 0; } }
    else { tip = track([[0, -10], [1.1, START, ease.inOutCubic]], mt); pos.to = tip; pos.x = tip; lift = track([[.5, 1], [1.6, 0, heavy]], mt); h = track([[1.5, 0], [2.3, 40, ease.inOutSine]], mt); v = 0; if (mt > 2.35){ mode = 'drive'; mt = 0; } }
    pos.step(dt); if (hop > 0){ hv -= 330 * dt; hop += hv * dt; if (hop <= 0){ hop = 0; hv = 0; } }
    for (const w of waves) w.t += dt; for (const p of puffs){ p.t += dt; p.vx *= Math.exp(-3.4 * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.r += 9 * dt; } while (puffs.length && puffs[0].t > 1.1) puffs.shift(); for (const c of chips){ c.vy += 300 * dt; c.x += c.vx * dt; c.y += c.vy * dt; } while (chips.length && chips[0].y > 6) chips.shift();
  };
  // 地中の線がどれだけずれるかは、杭の先から広がる波（先頭が押され、後ろが戻る）と、杭が引きずる分の足し算。
  const newTip = () => track([[0, -290], [2.1, -10, ease.outCubic]], mt);
  S.frame = (dt, t) => {
    g.fillStyle = CREAM; g.fillRect(0, 0, S.w, S.h); const F = fit2(S, 330, HH, 26); g.save();
    const L = F.l - 6, RR = F.r + 6, X = (x) => x - gx, step = 6, x0 = L + gx - mod(L + gx, step), NCOL = Math.ceil((RR - L) / step) + 2;
    const tipY = mode === 'pan' ? -10 : mode === 'up' ? END : pos.x, set = []; for (let i = 0; i < 9; i++){ const x = Math.round((mode === 'pan' ? nb : gx) / SP) * SP - (i + (mode === 'pan' ? 0 : 1)) * SP; set.push(x); }
    // 列ごとに1回だけ計算しておく値：層の境目の形と、杭に引きずられる量
    if (!lx || lx.length < NCOL * 5){ lx = new Float32Array(NCOL * 5); eP = new Float32Array(NCOL); eA = new Float32Array(NCOL); ox = new Float32Array(NCOL); oy = new Float32Array(NCOL); om = new Float32Array(NCOL); }
    const pull = (x, px) => { const q = Math.abs(x - px); return q < 46 ? 9 * Math.exp(-Math.max(0, q - 9) / 9) : 0; };
    for (let c = 0; c < NCOL; c++){ const x = x0 + c * step; for (let i = 0; i < 5; i++) lx[c * 5 + i] = layerY(x, i); let d = 0; for (const p of set) d += pull(x, p); eP[c] = d; eA[c] = mode === 'pan' ? 0 : pull(x, gx); }
    const lay = [0, 46, 88, 118, 260], act = waves.filter(w => w.t < 1.5), edge = (y0) => { const li = y0 < 46 ? 0 : y0 < 88 ? 1 : y0 < 118 ? 2 : 3, f = (y0 - lay[li]) / (lay[li + 1] - lay[li]), kP = y0 > 0 ? clamp((END + 14 - y0) / 30) : 0, kA = y0 > 0 ? clamp((tipY + 14 - y0) / 30) : 0;
      for (let c = 0; c < NCOL; c++){ const x = x0 + c * step, y = y0 + lerp(lx[c * 5 + li], lx[c * 5 + li + 1], f); let dx = 0, dy = 0, m = 0; for (const w of act){ const fd = clamp((1.2 - w.t) / .55); const ax = x - w.x, ay = y - w.y, r = Math.sqrt(ax * ax + ay * ay) + 6, q = (r - w.t * 170) / 15; if (q > -3.4 && q < 3){ const e = Math.exp(-q * q * .5) * Math.exp(-r / 130), k = w.a * (1 - q * q) * e * fd; dx += ax / r * k; dy += ay / r * k; if (q > -1.1) m = Math.max(m, e * fd * w.a / 17); } } ox[c] = X(x) + dx; oy[c] = GY + y + dy + eP[c] * kP + eA[c] * kA; om[c] = m; } };
    const trace = () => { g.beginPath(); g.moveTo(ox[0], oy[0]); for (let c = 1; c < NCOL; c++) g.lineTo(ox[c], oy[c]); };
    strata.forEach(([y, c]) => { edge(y); trace(); g.lineTo(RR + 20, HH + 10); g.lineTo(L - 20, HH + 10); g.closePath(); g.fillStyle = c; g.fill(); });
    // 波の先頭は、明るく太い線にする。ふだんの線はほぼ水平なので、一撃の波だけが目立つ
    const glow = [[], [], []]; for (let y = 9; y < HH - GY + 14; y += y > 116 ? 6 : 9){ const deep = y >= 118; edge(y); trace(); g.strokeStyle = deep ? '#8d706c' : '#e9b688'; g.lineWidth = deep ? .9 : 1; g.stroke(); for (let c = 1; c < NCOL; c++){ const m = om[c]; if (m > .1) glow[m > .42 ? 2 : m > .22 ? 1 : 0].push(ox[c - 1], oy[c - 1], ox[c], oy[c]); } }
    glow.forEach((a, i) => { if (!a.length) return; g.strokeStyle = ['#ffd9a8', '#ffe9c4', '#fffaf0'][i]; g.lineWidth = [1.7, 2.6, 3.6][i]; g.lineCap = 'round'; g.beginPath(); for (let k = 0; k < a.length; k += 4){ g.moveTo(a[k], a[k + 1]); g.lineTo(a[k + 2], a[k + 3]); } g.stroke(); g.lineCap = 'butt'; });
    // 打ち終わった杭と、いま打つ杭
    const conc = (x, dep) => { const y1 = GY + dep; fillP(g, '#efe3cf', [[x - 8, y1 - PL], [x + 8, y1 - PL], [x + 8, y1 - 13], [x, y1], [x - 8, y1 - 13]]); fillP(g, '#cdb89d', [[x + 3, y1 - PL], [x + 8, y1 - PL], [x + 8, y1 - 13], [x + 3, y1 - 8]]); line(g, INK, 1.5, [x - 8, y1 - PL], [x + 8, y1 - PL], [x + 8, y1 - 13], [x, y1], [x - 8, y1 - 13], [x - 8, y1 - PL]); for (let i = 0; i < 8; i++){ g.fillStyle = INK; g.fillRect(x - 8, y1 - PL + 14 + i * 18, 4, 1.2); } };
    set.forEach(x => conc(X(x), END)); for (let i = 1; i < 5; i++){ const x = X(Math.round((mode === 'pan' ? nb + SP : gx) / SP) * SP + i * SP); line(g, INK, 1.5, [x, GY], [x, GY - 18]); fillP(g, HOT, [[x, GY - 18], [x + 11, GY - 14], [x, GY - 10]]); }
    const fq = mode === 'up' ? inv(.9, 1.85, mt) : 0, fly = Math.sin(fq * PI), bx = X(set[0]) + SP * ease.inOutSine(fq), by = GY + END - PL - hop - fly * 34; g.save(); g.translate(bx, by); g.fillStyle = INK; g.beginPath(); g.ellipse(0, -5.5, 7, 4.6, -.2, 0, TAU); g.fill(); disc(g, INK, 6, -10, 3.3); fillP(g, HOT, [[9, -10.6], [13.5, -9.4], [9, -8.6]]); fillP(g, INK, [[-5, -6], [-14, -3], [-5, -3]]); if (hop > 1.5 || fly > .02) fillP(g, INK, [[-3, -7], [-9, -7 - 11 * (fly > .02 ? Math.cos(t * 34) : 1)], [5, -7]]); g.restore();
    if (mode === 'pan'){ conc(CX, newTip()); } else conc(X(gx), tipY);
    // 三点支持の柱（右）と、すべり台になるレール
    g.fillStyle = INK; g.fillRect(34, F.t - 6, 7, GY - F.t + 6); g.fillRect(48, F.t - 6, 4, GY - F.t + 6); for (let y = F.t; y < GY - 8; y += 16) line(g, INK, 1.6, [37, y], [50, y + 8], [37, y + 16]); fillP(g, INK, [[28, GY], [28, GY - 10], [150, GY - 10], [150, GY]]); line(g, INK, 5, [52, GY - 150], [128, GY - 12]);
    rr(g, HOT, 92, GY - 62, 74, 44, 5); rr(g, CREAM, 100, GY - 55, 22, 20, 2); rr(g, INK, 84, GY - 20, 110, 20, 10); for (let i = 0; i < 6; i++) disc(g, '#8a6a5e', 95 + i * 17, GY - 10, 5);
    // ハンマー（中が見える断面）。筒は杭の頭に乗って一緒に下がる
    const top = GY + (mode === 'pan' ? newTip() : tipY) - PL - lift * (mode === 'up' ? END + 163 : 13), HT = 98; g.save(); g.translate(0, top);
    { const free = mode === 'pan' || mode === 'down' && mt < 1.6, dy = mode === 'up' ? 0 : lift * 13; line(g, INK, 1.8, [0, -108], [0, -700]); rr(g, INK, -7, -118, 14, 12, 3); if (free){ for (const s of [-1, 1]) line(g, INK, 2, [s * 15, -4], [s * 10, 30 + dy]); rr(g, HOT, -11, 27 + dy, 22, 7, 2); } }
    rr(g, INK, -17, -13, 34, 14, 2); for (const y of [-86, -34]) rr(g, INK, 14, y, 24, 7, 1);
    rr(g, INK, -19, -13 - HT, 38, HT, 4); g.fillStyle = '#f3dfc0'; g.fillRect(-13, -13 - HT + 6, 26, HT - 8); if (flash > .02){ g.globalAlpha = Math.min(1, flash * 1.6); g.fillStyle = HOT; g.fillRect(-13, -30 - h * .5, 26, 17 + h * .5); fillP(g, '#ffd9a0', [[-13, -13], [-7, -24 - flash * 8], [0, -15], [7, -26 - flash * 8], [13, -13]]); g.globalAlpha = 1; }
    const ry = -18 - h; rr(g, '#5b4542', -12, ry - 40, 24, 40, 2); g.fillStyle = '#8a6a5e'; g.fillRect(-12, ry - 40, 6, 40); g.fillStyle = INK; g.fillRect(-12, ry - 8, 24, 2); g.fillRect(-12, ry - 14, 24, 2); rr(g, INK, -12, -18, 24, 6, 1); for (const s of [-1, 1]) rr(g, INK, s * 19 - (s < 0 ? 6 : 0), -46, 6, 8, 1);
    for (const p of puffs){ g.globalAlpha = .5 * (1 - p.t / 1.1); disc(g, '#6b5049', p.x + Math.sign(p.x) * 2, p.y - 42, p.r); } g.globalAlpha = 1; g.restore();
    for (const c of chips) disc(g, '#8f4531', X(c.x), GY + Math.min(0, c.y), c.r); g.restore();
  };
}, { label:'重りが落ちるたびに杭が沈み、衝撃が地層の線を波打たせながら広がる', still:5.2, cls:'mx-m-build-h34' }); }

/* ------------------------------------------------ 5. ミキサー車のらせん羽根 */
function mixer(el){ return MX.view3(el, (S) => {
  const { T } = S; S.G.r.localClippingEnabled = true;
  const W = S.mat(0xf3f0ea, .45, .02), W2 = S.mat(0xd9d8d0, .55), D = S.mat(0x3a4442, .7, .1), K = S.mat(0x23292a, .85), M = S.mat(0xc6cbca, .22, .95), GL = S.mat(0x44605d, .08, .3), CO = 0xe8603c;
  const WALL = .1, WA = .5, WB = 2.7, INNER = 0x616d68;   // 胴の厚み・切り窓の始まりと終わり（軸の位置）
  // ドラムの輪郭：[軸の位置, 半径]
  const PR = [[0, .02], [.02, .62], [.3, .92], [.75, 1.1], [1.2, 1.12], [1.9, .96], [2.6, .68], [3.0, .54]], Rs = (s) => { for (let i = 2; i < PR.length; i++) if (s <= PR[i][0]){ const [a, r] = PR[i - 1], [b, q] = PR[i]; return lerp(r, q, ease.inOutSine(inv(a, b, s)) * .5 + inv(a, b, s) * .5); } return PR[7][1]; };
  const TL = .25, O = new T.Vector3(-1.02, 1.62, 0), ax = new T.Vector3(Math.cos(TL), Math.sin(TL), 0), up = new T.Vector3(-Math.sin(TL), Math.cos(TL), 0), at = (s, r, a) => new T.Vector3(O.x + ax.x * s - up.x * r * Math.cos(a), O.y + ax.y * s - up.y * r * Math.cos(a), r * Math.sin(a));   // a=0 が真下
  // 切り窓：手前半分の、WA〜WB の間だけを切り取る。両端は胴を残すので「器を切って中を見ている」と分かる。場所は世界の座標で決め、回っても動かない
  const aO = ax.dot(O), win = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(ax.clone().negate(), WA + aO), new T.Plane(ax.clone(), -(WB + aO))], cm = (c, r, side, m = 0) => new T.MeshStandardMaterial({ color:c, roughness:r, metalness:m, side, clippingPlanes:win, clipIntersection:true });
  const holder = S.group(); holder.position.copy(O); holder.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), ax); const drum = S.group(holder); holder.userData.live = 1;
  const lathe = (d, side, mat) => { const p = [new T.Vector2(.001, d ? .06 : 0)]; for (let i = 0; i <= 36; i++) p.push(new T.Vector2(Math.max(.02, Rs(i / 36 * 3) - d), i / 36 * 3 + (i ? 0 : d ? .06 : 0))); return S.add(new T.LatheGeometry(p, 56), mat, drum); };
  lathe(0, 0, cm(0xf3f0ea, .4, T.FrontSide)); lathe(WALL, 1, cm(INNER, .8, T.BackSide)).castShadow = false; { const r = new T.Mesh(new T.RingGeometry(Rs(3) - WALL, Rs(3), 56), S.mat(0xf3f0ea, .4, 0, { side:T.DoubleSide })); r.rotation.x = PI / 2; r.position.y = 3; drum.add(r); }
  for (const s of [.34, 2.86]){ const r = S.add(new T.TorusGeometry(Rs(s) + .01, .035, 8, 56), S.mat(0x8c9694, .3, .8), drum); r.rotation.x = PI / 2; r.position.y = s; } for (let i = 0; i < 9; i++){ const a = i / 9 * TAU, b = S.box3(.03, .12, .16, S.mat(CO, .42), .01, drum); b.position.set(Math.cos(a) * (Rs(2.77) + .005), 2.775, Math.sin(a) * (Rs(2.77) + .005)); b.rotation.y = -a; }
  // 2枚のらせん羽根。角度 = −KH × 軸の位置。マイナスに回すと、底の羽根が口のほうへ進む
  const KH = TAU / 1.18, PITCH = PI / KH, bladeH = (R) => .5 * Math.min(1, .35 + R * .6); { const blade = cm(CO, .45, T.DoubleSide); for (const st of [0, PI]){ const n = 150, v = [], ix = []; for (let i = 0; i <= n; i++){ const s = lerp(.1, 2.96, i / n), a = -KH * s + st, r1 = Rs(s) - WALL + .01, r0 = Math.max(.1, r1 - bladeH(Rs(s))); for (const r of [r0, r1]) v.push(Math.cos(a) * r, s, Math.sin(a) * r); if (i < n){ const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); S.add(g, blade, drum); } }
  // 切り口：胴の厚みを太く濃い面で見せる（上・下・両端の半分の輪）
  const EDGE = new T.MeshStandardMaterial({ color:0x1f2927, roughness:.7, side:T.DoubleSide }), flat = (pts, z, mat) => { const s = new T.Shape(); pts.forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](p.x, p.y)); const m = new T.Mesh(new T.ShapeGeometry(s), mat); m.position.z = z; S.scene.add(m); return m; };
  for (const a of [0, PI]){ const o = [], n = []; for (let i = 0; i <= 30; i++){ const s = lerp(WA, WB, i / 30); o.push(at(s, Rs(s) + .025, a)); n.push(at(s, Rs(s) - WALL, a)); } flat([...o, ...n.reverse()], .004, EDGE); }
  for (const s of [WA, WB]){ const m = new T.Mesh(new T.RingGeometry(Rs(s) - WALL, Rs(s) + .025, 32, 1, 0, PI), EDGE); m.rotation.x = PI / 2; m.position.y = s; holder.add(m); }
  // ---- 車
  const car = S.group(); S.box3(5.5, .16, .62, D, .03, car).position.set(-.15, .62, 0); S.box3(5.3, .05, 1.3, D, .02, car).position.set(-.1, .72, 0);
  slab(S, [[-3.12, .42], [-3.12, 1.15], [-2.92, 2.02], [-2.72, 2.14], [-1.78, 2.14], [-1.7, 2.04], [-1.7, .42]], 1.62, W, car, .06); slab(S, [[-3.02, 1.24], [-2.87, 1.92], [-2.75, 1.98], [-2.75, 1.24]], 1.44, GL, car, .055).position.x = -.03; for (const z of [-.86, .86]){ slab(S, [[-2.72, 1.24], [-2.68, 1.95], [-2.0, 1.95], [-2.0, 1.24]], .03, GL, car, .01).position.z = z; S.box3(.12, .03, .02, D, .008, car).position.set(-1.98, 1.1, z * 1.01); }
  S.box3(1.34, .1, 1.76, S.mat(CO, .42), .02, car).position.set(-2.38, .98, 0); S.box3(.16, .3, 1.6, D, .05, car).position.set(-3.1, .5, 0); S.box3(.03, .16, 1.0, W2, .01, car).position.set(-3.2, .92, 0); for (const z of [-.6, .6]){ const l = S.cyl(.085, .05, S.mat(0xfff2cf, .3, 0, { emissive:0xffe6ac, emissiveIntensity:.5 }), 20, car); l.rotation.z = PI / 2; l.position.set(-3.19, .66, z); }
  const wheels = []; for (const x of [-2.4, .75, 1.72]) for (const z of [-.72, .72]){ const w = S.group(car); w.position.set(x, .42, z); w.rotation.x = PI / 2; const t = S.add(new T.TorusGeometry(.29, .13, 16, 36), K, w); t.rotation.x = PI / 2; t.scale.z = 1.35; S.cyl(.24, .24, W2, 28, w); S.cyl(.1, .3, D, 18, w); for (let i = 0; i < 8; i++){ const b = S.cyl(.02, .27, M, 8, w); b.position.set(Math.cos(i * TAU / 8) * .165, 0, Math.sin(i * TAU / 8) * .165); } wheels.push(w); }
  for (const z of [-.76, .76]){ const f = S.add(new T.TorusGeometry(.5, .035, 8, 24, PI), W2, car); f.scale.z = 5; f.position.set(-2.4, .44, z); S.box3(1.75, .05, .36, W2, .02, car).position.set(1.23, .94, z); }
  slab(S, [[-1.45, .7], [-1.2, 1.5], [-1.0, 1.5], [-.7, .7]], .9, W2, car, .03); slab(S, [[1.02, .7], [1.16, 1.42], [1.4, 1.42], [1.75, .7]], .3, W2, car, .03).position.z = -.5; for (const z of [-.5]){ const r = S.cyl(.12, .16, M, 20, car); r.position.set(1.12, 1.46, z); r.rotation.z = PI / 2 + TL; } const tank = S.cyl(.2, .9, W2, 24, car); tank.rotation.x = PI / 2; tank.position.set(-1.62 + .2, .98, 0);
  // 投入口とシュート
  const mouth = at(3, 0, 0), hop = S.add(new T.CylinderGeometry(.46, .19, .5, 28, 1, true), new T.MeshStandardMaterial({ color:CO, roughness:.45, side:T.DoubleSide }), car); hop.position.set(mouth.x + .24, mouth.y + .46, 0); S.box3(.07, 1.98, .07, W2, .01, car).position.set(mouth.x + .3, 1.66, -.5); S.box3(.07, 1.98, .07, W2, .01, car).position.set(mouth.x + .3, 1.66, .5); for (const z of [-.5, .5]) S.box3(.07, .07, .26, W2, .01, car).position.set(mouth.x + .3, 2.62, z * .85);
  const TILT = -.75, C0 = new T.Vector3(mouth.x + .16, mouth.y - .74, 0), C1 = new T.Vector3(mouth.x + 1.3, .72, 0), chL = C0.distanceTo(C1), ch = new T.Mesh(new T.CylinderGeometry(.31, .36, chL, 24, 1, true, .12, PI - .24), new T.MeshStandardMaterial({ color:0xf7f5ef, roughness:.4, side:T.DoubleSide })); ch.castShadow = ch.receiveShadow = true; ch.position.copy(C0).lerp(C1, .5); { const y = C0.clone().sub(C1).normalize(), x0 = new T.Vector3().crossVectors(y, new T.Vector3(0, 0, 1)).normalize(); if (x0.y > 0) x0.negate(); const m = new T.Matrix4().makeBasis(x0, y, new T.Vector3().crossVectors(x0, y)); ch.quaternion.setFromRotationMatrix(m); ch.rotateY(TILT); } S.scene.add(ch);
  { const p = S.group(car); S.cyl(.17, 1.6, S.mat(0x44605d, .6, .2), 28, p).position.set(hop.position.x, 4.08, 0); S.cyl(.235, .12, S.mat(CO, .42), 28, p).position.set(hop.position.x, 3.32, 0); p.userData.live = 1; }
  // ---- 台と穴（出した生コンが落ちる所）
  const HXp = C1.x + .22, base = new T.Shape(); { const w = 4.3, w0 = -3.75, d = 1.55, r = .3; base.moveTo(w0 + r, -d); base.lineTo(w - r, -d); base.quadraticCurveTo(w, -d, w, -d + r); base.lineTo(w, d - r); base.quadraticCurveTo(w, d, w - r, d); base.lineTo(w0 + r, d); base.quadraticCurveTo(w0, d, w0, d - r); base.lineTo(w0, -d + r); base.quadraticCurveTo(w0, -d, w0 + r, -d); const h = new T.Path(); h.absarc(HXp, 0, .42, 0, TAU, true); base.holes.push(h); }
  const bg = new T.ExtrudeGeometry(base, { depth:.3, bevelEnabled:true, bevelSize:.03, bevelThickness:.03, curveSegments:32 }); const bm = S.add(bg, S.mat(0xe9e5da, .7)); bm.rotation.x = PI / 2; bm.position.y = -.035; const well = new T.Mesh(new T.CylinderGeometry(.42, .42, .3, 40, 1, true), new T.MeshStandardMaterial({ color:0x4a5552, side:T.BackSide, roughness:1 })); well.position.set(HXp, -.18, 0); S.scene.add(well); const pit = new T.Mesh(new T.CircleGeometry(.42, 40), new T.MeshStandardMaterial({ color:0x2f3836, roughness:1 })); pit.rotation.x = -PI / 2; pit.position.set(HXp, -.3, 0); S.scene.add(pit);
  { const f = new T.Mesh(new T.CircleGeometry(30, 40), new T.ShadowMaterial({ opacity:.16 })); f.rotation.x = -PI / 2; f.position.y = -.4; f.receiveShadow = true; S.scene.add(f); }
  // ---- 生コン：切り口の面（石の見える断面）と、奥へ広がる水平な表面
  const MC = 120, sAt = (i) => lerp(.1, 2.99, i / MC), rIn = (s) => Rs(s) - WALL + .012, yb = (s) => O.y + ax.y * s - up.y * rIn(s), NZ = 5;
  const mesh = (nv, col, rough, nrm) => { const g = new T.BufferGeometry(), p = new Float32Array((MC + 1) * nv * 3), n = new Float32Array(p.length), ix = []; for (let i = 0; i < n.length; i += 3) n.set(nrm, i); for (let i = 0; i < MC; i++) for (let j = 0; j < nv - 1; j++){ const a = i * nv + j; ix.push(a, a + nv, a + 1, a + 1, a + nv, a + nv + 1); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshStandardMaterial({ color:col, roughness:rough, side:T.DoubleSide })); m.frustumCulled = false; m.receiveShadow = nv > 2; S.scene.add(m); return { g, p }; };
  const face = mesh(2, 0x6d655b, .9, [0, 0, 1]), topM = mesh(NZ, 0x9c9283, .38, [0, .97, .24]);
  const DUR = 17, om = (u) => track([[0, 1.1], [4.4, 1.1], [5.8, 0, ease.inOutSine], [6.1, 0], [6.9, -3.4, ease.inOutSine], [11.2, -3.4], [12.2, 0, ease.inOutSine], [12.4, 0], [13.2, 3.0, ease.inOutSine], [16, 3.0], [17, 1.1, ease.inOutSine]], u, ease.linear);
  // 羽根と羽根の間の「小部屋」ごとに、どれだけ生コンが入っているかを持つ。部屋は羽根と一緒に動く
  const HIY = 1.72, LOY = 1.06, room = new Map(), sn = (n) => (n * PI - spin) / KH, tipY = (s) => O.y + ax.y * s - up.y * (rIn(s) - bladeH(Rs(s)) + .05); let spin = 0, yF = HIY, tilt = 0, flow = 0, feed = 0, head = 0, tail = 9, fh = 0, ft = 9, pool = 0, run = 0;
  // 軸の位置 s での表面の高さ。底にたまった分は1枚の水平な面、口へ上がる分は小部屋ごとの水平な面
  const surf = (s) => { let y = yF; const n = Math.floor((s * KH + spin) / PI), f = room.get(n) || 0; if (f > .02){ const a = clamp(sn(n), .05, 2.95), v = lerp(yb(a), tipY(a), f); if (v > y) y = v; } return y; }, dep = (s) => clamp((surf(s) - yb(s)) / up.y, 0, rIn(s) * 1.7);
  // 断面に見える石。底では羽根の向きへ、表面では逆へ回る流れに乗る
  const rnd = rng(21), NV = 170, NT = 26, TL6 = 7, st = [...Array(NV)].map(() => ({ x:rnd(), y:rnd(), r:.018 + rnd() ** 2 * .036, a:rnd() * 6, q:.6 + rnd() * .4 })), bt = [...Array(NT)].map(() => ({ x:rnd(), y:.03 + rnd() * .5, r:.018 + rnd() ** 2 * .03, a:rnd() * 6, q:.6 + rnd() * .4 })), NI = NV + NT * TL6;
  const im = new T.InstancedMesh(new T.CircleGeometry(1, 9), S.mat(0xffffff, .85), NI); im.frustumCulled = false; S.scene.add(im); { const c = new T.Color(), C = [0xd9d0bf, 0x4f463d, 0xe6d9bd, 0x9a8b76, 0xbdb3a4, 0x5f554a]; for (let i = 0; i < NI; i++) im.setColorAt(i, c.set(C[(i < NV ? i : (i - NV) % NT) % 6])); }
  // 断面に出る羽根（底と上）。横へ進むのが、生コンを送る動きそのもの
  const stubs = [...Array(12)].map(() => { const m = S.box3(1, 1, .02, S.mat(0xff7443, .5), 0); m.castShadow = false; return m; });
  // 流れ：口→とい→穴、上→じょうご→口。長い管の一部だけを描いて、先頭と終わりを走らせる
  // 流れの表面：濃い筋と明るい筋が、管に沿って走る（向きと速さが見える）
  const run1 = { value:0 }, flowM = (L, V) => { const m = new T.MeshStandardMaterial({ color:0xffffff, roughness:.38 }); m.onBeforeCompile = (s) => { s.uniforms.uRun = run1; const A = `float a = vFlow.x * ${L.toFixed(3)} - uRun * ${V.toFixed(2)};`;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uRun; varying vec2 vFlow;\n${NOISE}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvFlow = uv; ${A} transformed += normal * (nn(vec3(a * 6., position.y * 3. - position.x * 3., position.z * 9.)) - .5) * .11;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uRun; varying vec2 vFlow;\n${NOISE}`).replace('#include <color_fragment>', `${A} float b = abs(vFlow.y - .5) * 1.57, w = nn(vec3(a * 5., b * 9., 1.)), q = nn(vec3(a * 21., b * 21., 5.)); diffuseColor.rgb = mix(vec3(.1, .09, .078), vec3(.2, .18, .155), w); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5, .45, .37), smoothstep(.71, .77, q)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.055, .05, .044), smoothstep(.27, .22, q));`); }; m.customProgramCacheKey = () => 'mxflow' + L.toFixed(3) + V; return m; };
  const pipe = (pts, r, V) => { const c = new T.CatmullRomCurve3(pts, false, 'centripetal'), m = S.add(new T.TubeGeometry(c, 64, r, 8), flowM(c.getLength(), V)); m.frustumCulled = false; return { c, m, L:c.getLength(), show(a, b){ a = Math.round(clamp(a / this.L) * 64); b = Math.round(clamp(b / this.L) * 64); m.visible = b > a; m.geometry.setDrawRange(a * 48, (b - a) * 48); } }; };
  const e0 = at(2.96, rIn(3) - .08, 0), out = pipe([e0, at(3.1, .4, 0), new T.Vector3(C0.x + .12, C0.y - .06, 0), C0.clone().lerp(C1, .5).add(new T.Vector3(0, -.1, 0)), new T.Vector3(C1.x, C1.y - .1, 0), new T.Vector3(HXp - .04, C1.y - .32, 0), new T.Vector3(HXp + .02, -.3, 0)], .125, 3.6), inn = pipe([new T.Vector3(hop.position.x, 5, 0), new T.Vector3(hop.position.x, 3.2, 0), new T.Vector3(hop.position.x - .02, 2.62, 0), at(2.9, .2, 0), at(2.6, .34, 0)], .11, 4.6);
  const NB = 84, lump = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), S.mat(0xe3d6bb, .7), NB); lump.castShadow = true; lump.frustumCulled = false; S.scene.add(lump); const lb = [...Array(NB)].map(() => ({ k:rnd(), r:.05 + rnd() * .055, x:(rnd() - .5) * .12, z:(rnd() - .5) * .16 }));
  const pud = new T.Mesh(new T.CircleGeometry(.415, 40), S.mat(0x6d655b, .4)); pud.rotation.x = -PI / 2; pud.receiveShadow = true; pud.userData.live = 1; pud.position.set(HXp, -.3, 0); S.scene.add(pud);
  S.sim = (dt, t) => {
    const u = t % DUR, w = om(u); spin += w * dt; tilt = damp(tilt, clamp(w * .1, -.24, .24), 5, dt); yF = track([[0, HIY], [7.1, HIY], [11.6, LOY, ease.inOutSine], [13.4, LOY], [16.6, HIY, ease.inOutSine]], u);
    let edge = 0; for (let s = .5; s < 3; s += .05) if (yb(s) < yF) edge = s; const n0 = Math.floor((spin + .1 * KH) / PI) - 1; flow = 0; feed = u > 12.8 && u < 15.9 ? 1 : 0;
    for (let n = n0; n < n0 + 9; n++){ const s = sn(n); let f = room.get(n) || 0; if (s + .12 < edge) f = 1; else if (feed && s > 2.2 && s < 2.75) f = damp(f, .85, 9, dt); if (s > 2.62 && w < -.2 && !feed){ if (f > .15) flow = 1; f = damp(f, 0, 1.9, dt); } room.set(n, f); } for (const n of room.keys()) if (n < n0 - 2 || n > n0 + 11) room.delete(n);
    const VO = 3.6, VI = 4.6; if (flow){ if (tail > .1){ tail = 0; head = 0; } head = Math.min(out.L, head + VO * dt); } else if (head > 0){ head = Math.min(out.L, head + VO * dt); tail += VO * dt; if (tail > out.L){ head = 0; tail = 9; } }
    if (feed){ if (ft > .1){ ft = 0; fh = 0; } fh = Math.min(inn.L, fh + VI * dt); } else if (fh > 0){ ft += VI * dt; if (ft > inn.L){ fh = 0; ft = 9; } } run += dt; run1.value = run; pool = damp(pool, head >= out.L - .05 && tail < out.L * .9 ? 1 : 0, head >= out.L - .05 ? .5 : .35, dt);
    const v = -w / KH, len = Math.max(.8, edge - .1); for (const p of st){ const a = p.x * PI, b = p.y * PI; p.x = clamp(p.x + v / len * 1.3 * Math.sin(a) * Math.cos(b) * dt, .015, .985); p.y = clamp(p.y - v / len * 1.3 * Math.cos(a) * Math.sin(b) * dt, .03, .97); p.a += v * dt * 1.4; } room.edge = edge;
  };
  const dm = new T.Object3D(), q3 = new T.Vector3(), Z = .012;
  S.frame = (dt, t) => {
    const u = t % DUR, w = om(u), edge = room.edge || 2; drum.rotation.y = spin;
    for (let i = 0; i <= MC; i++){ const s = sAt(i), d = dep(s), r = rIn(s), b = at(s, r, 0), h = at(s, r - d, 0), hw = Math.sqrt(Math.max(0, r * r - (r - d) ** 2)); face.p.set([b.x, b.y, Z, h.x, h.y, Z], i * 6); for (let j = 0; j < NZ; j++){ const z = -hw * j / (NZ - 1); topM.p.set([h.x, h.y - z * tilt * (d > .3 ? 1 : .3), z + Z], (i * NZ + j) * 3); } }
    face.g.attributes.position.needsUpdate = topM.g.attributes.position.needsUpdate = true;
    const put = (i, s, d, p, k) => { q3.copy(at(s, rIn(s) - d, 0)); dm.position.set(q3.x, q3.y, Z + .004 + (i % 7) * .0004); dm.rotation.set(0, 0, p.a); dm.scale.set(p.r * k + 1e-5, p.r * p.q * k + 1e-5, 1); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); };
    st.forEach((p, i) => { const s = lerp(.12, edge, p.x), D = clamp((yF - yb(s)) / up.y, 0, rIn(s) * 1.7); put(i, s, D * p.y, p, clamp((Math.min(p.y, 1 - p.y) * D - .01) / .05)); });
    const nE = Math.floor((edge * KH + spin) / PI); for (let j = 0; j < TL6; j++) bt.forEach((p, i) => { const s = sn(nE + j - 1) + p.x * PITCH, ok = s > edge - .1 && s < 2.97; put(NV + j * NT + i, ok ? s : 1, p.y, p, ok ? clamp((dep(s) - p.y - .01) / .04) : 0); }); im.instanceMatrix.needsUpdate = true;
    // 羽根の断面
    let k = 0; for (const a of [0, PI]) for (let n = Math.ceil((spin + .16 * KH) / PI) - 1; k < 12 && n < 1e6; n++){ const s = (n * PI - spin + (a ? PI : 0)) / KH; if (s > 2.68) break; if (s < WA + .04) continue; const r1 = Rs(s) - WALL + .02, h = bladeH(Rs(s)), m = stubs[k++]; m.visible = true; m.position.copy(at(s, r1 - h / 2, a)); m.position.z = Z + .012; m.rotation.z = TL; m.scale.set(.075, h, 1); } for (; k < 12; k++) stubs[k].visible = false;
    out.show(Math.min(tail, out.L), head); inn.show(Math.min(ft, inn.L), fh); pud.position.y = -.3 + pool * .235;
    lb.forEach((b, i) => { const o = i % 3 ? out : inn, V = i % 3 ? 3.6 : 4.6, d = mod(b.k * o.L + run * V, o.L), on = i % 3 ? head > 0 && d < head - .05 && d > tail : fh > 0 && d < fh - .05 && d > ft; if (on){ o.c.getPointAt(d / o.L, q3); dm.position.set(q3.x + b.x * .6, q3.y + Math.abs(b.x) * .5, q3.z + b.z * .7); } dm.rotation.set(d * 9, b.k * 6, 0); dm.scale.setScalar(on ? b.r : 1e-5); dm.updateMatrix(); lump.setMatrixAt(i, dm.matrix); }); lump.instanceMatrix.needsUpdate = true;
    car.position.y = Math.sin(t * 26) * .003 * (Math.abs(w) > 2 ? 1 : .4);
  };
  bake(S, car);
}, { cam:narrow(el) ? [3.0, 3.3, 9.4] : [1.9, 3.2, 9.6], target:narrow(el) ? [1.28, 1.5, 0] : [.03, 1.43, 0], fov:22, fit:narrow(el) ? 1.3 : 1.98, shadow:5, sunAt:[-3, 8, 6], sun:2.7, env:.6, still:9.4, cls:'mx-m-build-h24', bg:'linear-gradient(#a9c0b4, #cfdacb 75%, #dde3d3)', label:'ミキサー車のドラムを切って中を見せる。正回転で奥へ送り、逆回転でらせんの羽根が生コンを後ろへ押し出す' }); }

/* ------------------------------------------------ 6. シールド掘進機 */
function shield(el){ return MX.view3(el, (S) => {
  const { T } = S; S.G.r.localClippingEnabled = true; S.sun.shadow.mapSize.set(1024, 1024);
  const cuts = [new T.Plane(new T.Vector3(0, 0, -1), 0)], cm = (c, r, m, x) => new T.MeshStandardMaterial({ color:c, roughness:r, metalness:m || 0, side:T.DoubleSide, clippingPlanes:cuts, clipIntersection:true, ...x });
  const NV = S.mat(0x24394a, .5, .3), WH = S.mat(0xeeeae0, .4, .1), OR = S.mat(0xf08a24, .42, .05), M = S.mat(0xc7cdd1, .2, .95), D = S.mat(0x2b3034, .7, .3), R = 1.5, W = .84, XJ = -.95, XR = -1.2;
  // ---- 地山：手前の半分を切り取った断面。面板の前には、まだ掘っていない土が残る。色は位置から決め、掘った分だけ流す
  const off = { value:0 }, soilM = new T.MeshStandardMaterial({ color:0xffffff, roughness:1 }); soilM.onBeforeCompile = (s) => { s.uniforms.uOff = off; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWp; uniform float uOff;
${NOISE}`).replace('#include <color_fragment>', `vec3 q = vWp + vec3(uOff + 40., 20., 20.); float y = vWp.y + (nn(q * vec3(.5, .8, .5)) - .5) * .8, n = nn(q * 7.) * .55 + nn(q * 19.) * .45;
vec3 c = y > 1.75 ? vec3(.105, .062, .035) : y > 1.05 ? vec3(.34, .185, .08) : y > .05 ? vec3(.22, .125, .075) : y > -.95 ? vec3(.17, .125, .11) : vec3(.105, .1, .11); float pe = smoothstep(.74, .8, nn(q * 8.5 + 7.)) * step(y, .9); c = mix(c * (.62 + n * .8), vec3(.34, .31, .27) * (.7 + n * .5), pe); diffuseColor.rgb = c;`); };
  const XF = 1.0, Z = 2.5, B = -1.85, U = 2.05; { const s = new T.Shape(), r = R + .07; s.moveTo(-Z, B); s.lineTo(0, B); for (let i = 0; i <= 48; i++){ const a = -PI / 2 - i / 48 * PI; s.lineTo(Math.cos(a) * r, Math.sin(a) * r); } s.lineTo(0, U); s.lineTo(-Z, U); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth:6.1, bevelEnabled:false }); g.rotateY(-PI / 2); g.translate(.05, 0, 0); S.add(g, soilM); const q = new T.BoxGeometry(XF - .05, U - B, Z); q.translate((XF + .05) / 2, (U + B) / 2, -Z / 2); S.add(q, soilM); }
  { const m = S.box3(XF + 6.05, .1, Z + 2.1, S.mat(0xd9d4c4, .8), .03); m.position.set((XF - 6.05) / 2, B - .055, (2.1 - Z) / 2); m.userData.live = 1; }
  // ---- 地上の街（掘った分だけ後ろへ流れる）
  const town = S.group(), tl = 7.2, r0 = rng(17), blocks = []; for (let i = 0; i < 24; i++){ const x = i % 12 * .6, z = i < 12 ? -.62 : -1.85, h = .22 + r0() * (i < 12 ? .24 : .4), w = .3 + r0() * .16, b = S.group(town); if (r0() < .2){ for (let j = 0; j < 2; j++){ S.cyl(.02, .16, D, 8, b).position.set(j * .22, .08, 0); const c = S.add(new T.IcosahedronGeometry(.12, 1), S.mat(0x5f7d4f, .9), b); c.position.set(j * .22, .23, 0); } } else { S.box3(w, h, .34, S.mat([0xefe6d6, 0xd98f6a, 0x9fb4b8, 0xf6f1e6][i * 7 % 4], .8), .012, b).position.y = h / 2; S.box3(w + .03, .025, .37, NV, .005, b).position.y = h; for (let k = 0; k < Math.floor(h / .14); k++) for (let j = -1; j < 2; j++) S.box3(.055, .06, .01, NV, 0, b).position.set(j * w * .3, .1 + k * .14, .172); } bake(S, b, .8); blocks.push({ b, x, z }); }
  const road = S.box3(7.05, .02, .42, S.mat(0x565c60, .9), 0); road.position.set(-2.52, U + .01, -1.24); const dash = [...Array(15)].map(() => S.box3(.24, .006, .03, WH, 0));
  // ---- 筒（外側の皮）と隔壁
  const skin = S.add(new T.CylinderGeometry(R, R, 2.5, 80, 1, true), cm(0x4d5f6b, .5, .2)); skin.rotation.z = PI / 2; skin.position.x = -1.42; for (const y of [-1, 1]) S.box3(2.5, .09, .05, NV, 0).position.set(-1.42, y * (R + .005), .0); for (const x of [-.18, -2.66]){ const o = S.add(new T.TorusGeometry(R - .015, .035, 8, 80), cm(0xf08a24, .5)); o.rotation.y = PI / 2; o.position.x = x; }
  const bulk = S.add(new T.CylinderGeometry(R - .03, R - .03, .1, 56), S.mat(0x31495b, .5, .3)); bulk.rotation.z = PI / 2; bulk.position.x = -.62; const mot = S.cyl(.62, .34, NV, 40); mot.rotation.z = PI / 2; mot.position.x = -.8; for (let i = 0; i < 8; i++){ const a = i / 8 * TAU, m = S.cyl(.1, .3, OR, 20); m.rotation.z = PI / 2; m.position.set(-.82, Math.cos(a) * .82, Math.sin(a) * .82); }
  // ---- 面板
  const head = S.group(); head.position.x = -.02; { const disk = S.cyl(R - .02, .16, NV, 80, head); disk.rotation.z = PI / 2; disk.position.x = -.1; const rim = S.add(new T.TorusGeometry(R - .05, .075, 14, 96), WH, head); rim.rotation.y = PI / 2; const mid = S.add(new T.TorusGeometry(.82, .05, 12, 72), WH, head); mid.rotation.y = PI / 2; mid.position.x = .02;
    const bits = [], tb = new T.BoxGeometry(.09, .07, .07); for (let i = 0; i < 8; i++){ const g = S.group(head); g.rotation.x = i / 8 * TAU; S.box3(.15, 1.28, i % 2 ? .2 : .3, i ? WH : OR, .03, g).position.set(.01, .78, 0); for (const s of [-1, 1]) for (let k = 0; k < (i % 2 ? 6 : 8); k++) bits.push([i / 8 * TAU, .34 + k * (i % 2 ? .19 : .15), s * (i % 2 ? .1 : .15)]); if (i % 2 === 0) for (let k = 0; k < 3; k++){ const d = S.cyl(.1, .05, M, 24, g); d.rotation.x = PI / 2; d.position.set(.1, .52 + k * .33, 0); } }
    for (let i = 0; i < 8; i++){ const g = S.group(head); g.rotation.x = (i + .5) / 8 * TAU; const p = slab(S, [[-.17, .9], [.17, .9], [.26, 1.36], [-.26, 1.36]], .05, S.mat(0x3d5a6e, .5, .3), g, .015); p.rotation.y = PI / 2; p.position.x = -.0; }
    const b = new T.InstancedMesh(tb, S.mat(0x59646c, .35, .8), bits.length), dm = new T.Object3D(); bits.forEach(([a, r, z], i) => { dm.position.set(.09, Math.cos(a) * r - Math.sin(a) * z, Math.sin(a) * r + Math.cos(a) * z); dm.rotation.set(a, 0, 0); dm.updateMatrix(); b.setMatrixAt(i, dm.matrix); }); b.castShadow = true; head.add(b); for (let i = 0; i < 16; i++){ const a = (i + .5) / 16 * TAU, c = S.box3(.13, .13, .1, OR, .015, head); c.position.set(.03, Math.cos(a) * (R - .05), Math.sin(a) * (R - .05)); c.rotation.x = a; } const nose = S.add(new T.ConeGeometry(.24, .3, 32), OR, head); nose.rotation.z = -PI / 2; nose.position.x = .16; const hub = S.cyl(.32, .14, WH, 40, head); hub.rotation.z = PI / 2; hub.position.x = .03; }
  // ---- セグメント：5枚＋最後のくさび形1枚
  const ro = R - .06, ri = ro - .17, KA = .34, big = (TAU - KA) / 5, parts = []; { let a = .62; parts.push({ a0:a, a1:a + KA, k:1 }); a += KA; for (let i = 0; i < 5; i++){ parts.push({ a0:a, a1:a + big, k:0 }); a += big; } parts.push(parts.shift()); }
  const order = [3, 2, 1, 0, 4, 5], segG = parts.map(({ a0, a1 }) => { const g = .012, s = new T.Shape(), n = 14; for (let i = 0; i <= n; i++){ const a = lerp(a0 + g, a1 - g, i / n); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * ro, Math.sin(a) * ro); } for (let i = n; i >= 0; i--){ const a = lerp(a0 + g, a1 - g, i / n); s.lineTo(Math.cos(a) * ri, Math.sin(a) * ri); } s.closePath(); const e = new T.ExtrudeGeometry(s, { depth:W - .05, bevelEnabled:true, bevelSize:.012, bevelThickness:.012, bevelSegments:1 }); e.translate(0, 0, .025); e.rotateY(-PI / 2); return e; });   // 角度 a は z→y の向き
  const pX = new T.Plane(new T.Vector3(1, 0, 0), -(XR - W - .02)), c3 = { clippingPlanes:[...cuts, pX] }, cA = cm(0xd3cdc0, .8, 0, c3), cB = cm(0xbfb8aa, .8, 0, c3), cK = cm(0xe58a4a, .7, 0, c3), rings = []; for (let j = 0; j < 6; j++){ const g = S.group(); segG.forEach((e, i) => { S.add(e, i === 5 ? cK : i % 2 ? cA : cB, g); }); for (let i = 0; i < 20; i++){ const a = i / 20 * TAU, b = S.box3(.07, .05, .05, D, .01, g); if (Math.cos(a) > .05){ b.removeFromParent(); continue; } b.position.set(-.06, Math.sin(a) * ri, Math.cos(a) * ri); } bake(S, g); rings.push(g); }
  const fresh = segG.map((e, i) => { const g = S.group(), m = S.add(e, i === 5 ? cK.clone() : (i % 2 ? cA : cB).clone(), g); m.material.clippingPlanes = null; m.material.side = T.FrontSide; return { g, m, c0:m.material.color.clone(), c1:new T.Color(i === 5 ? 0xf2622a : 0xffb021) }; });
  // 坑内の明かりとレール
  const lamps = [...Array(5)].map(() => { const l = S.group(); S.box3(.26, .045, .045, S.mat(0xfff0c8, .3, 0, { emissive:0xffdf9a, emissiveIntensity:2.2 }), .02, l); return l; }); const pl = new T.PointLight(0xffd79a, 5, 4.5, 1.6); pl.position.set(-2.4, .5, -.2); S.scene.add(pl); S.box3(4.0, .07, .74, D, .01).position.set(-4.1, -1.06, -.4); for (const z of [-.62, -.18]) S.box3(4.0, .05, .05, M, 0).position.set(-4.1, -1.0, z);
  // ---- ジャッキ（ぐるりと16本）と、セグメントを運ぶ腕
  const NJ = 16, jr = (ro + ri) / 2, jacks = [...Array(NJ)].map((_, i) => { const a = (i + .5) / NJ * TAU, o = S.group(); o.position.set(XJ, Math.sin(a) * jr, Math.cos(a) * jr); const b = S.cyl(.075, .5, OR, 20, o); b.rotation.z = PI / 2; b.position.x = .12; const q = S.cyl(.045, 1, M, 16, o); q.rotation.z = PI / 2; const f = S.cyl(.085, .05, D, 20, o); f.rotation.z = PI / 2; return { a, o, q, f, len:.25, z:[1, 0] }; });
  const er = S.group(), ring = S.add(new T.TorusGeometry(.62, .06, 14, 60), OR, er); ring.rotation.y = PI / 2; const arm = S.group(er), post = S.box3(.14, 1, .16, NV, .02, arm), pad = S.box3(.4, .06, .42, D, .02, arm); for (let i = 0; i < 6; i++){ const a = i / 6 * TAU, h = S.cyl(.03, .4, M, 10, er); h.rotation.z = PI / 2; h.position.set(.2, Math.sin(a) * .62, Math.cos(a) * .62); }
  // ---- こぼれる土
  const NC = 120, cl = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), S.mat(0x4d3221, 1, 0, { flatShading:true }), NC), rc = rng(9), cs = [...Array(NC)].map(() => ({ y:-9, r:.02 + rc() ** 2 * .055, a:rc() * 6 })), dm = new T.Object3D(); cl.castShadow = true; cl.frustumCulled = false; S.scene.add(cl); let ci = 0, spill = 0, spin = 0;
  bake(S, head); { const o = [...jacks.map(j => j.o), er, town, ...rings, ...fresh.map(f => f.g), ...lamps, ...dash, head]; o.forEach(x => { x.userData.live = 1; }); bake(S, er); bake(S, S.scene); }
  const DUR = 16, DIG = 7, adv = (u) => heavy(inv(.2, DIG, u)), P0 = DIG + .9, PD = 1.18, PK = P0 + 5 * PD, mids = parts.map(p => (p.a0 + p.a1) / 2);
  const wrapA = (a) => mod(a + PI, TAU) - PI; let ea = mids[3] - 2.2;
  const when = order.map((_, i) => P0 + i * PD), pieceAt = (i, u) => { const n = order.indexOf(i), t0 = when[n]; return i === 5 ? inv(t0, t0 + 1.35, u) : inv(t0, t0 + PD, u); };
  S.sim = (dt, t) => {
    const u = t % DUR, sp = u < DIG + .3 ? .95 * Math.min(1, ease.inOutSine(inv(0, 1.4, u)), 1 - ease.inOutSine(inv(DIG - 1.2, DIG + .3, u))) : 0; spin += sp * dt;
    // 運ぶ腕：次の1枚の角度へ、慣性のある速さで回る
    const n = order.findIndex((i, k) => u < when[k] + PD * .78), tgt = u > P0 - .8 && n >= 0 ? mids[order[n]] : mids[3] - 2.2; ea += wrapA(tgt - ea) * (1 - Math.exp(-5.2 * dt));
    jacks.forEach((j) => { const g = W * adv(u); let L = .25 + g; if (u > DIG){ const i = parts.findIndex(p => { const d = mod(j.a - p.a0, TAU); return d < p.a1 - p.a0; }), n = order.indexOf(i), t0 = when[n]; L = .25 + W; if (u > t0 - .7) L = .06; if (u > t0 + (i === 5 ? 1.4 : PD * .9)) L = .25; } j.len = damp(j.len, L, u > DIG ? 9 : 40, dt); });
    spill += dt * sp * 44; while (spill > 1){ spill--; const c = cs[ci++ % NC], a = rc() * TAU, r = Math.sqrt(rc()) * R * .95; Object.assign(c, { x:.12 + rc() * .1, y:(rc() * 1.9 - .95) * R, z:.02 + rc() * .3, vy:0, vx:-.05 + rc() * .3, vz:.15 + rc() * .5, on:1 }); }
    for (const c of cs) if (c.on){ c.vy -= 7 * dt; c.y += c.vy * dt; c.x += c.vx * dt; c.z += c.vz * dt; c.a += dt * 5; if (c.y < B + c.r){ c.y = B + c.r; c.vy = 0; c.vx = c.vz = 0; c.on -= dt * .35; if (c.on < 0) c.on = 0; } }
  };
  S.frame = (dt, t) => {
    const u = t % DUR, cyc = Math.floor(t / DUR), A = adv(u), go = (cyc + A) * W; off.value = go; head.rotation.x = spin; pX.constant = -(XR - W - .02 + (u < DIG + .4 ? (W + .1) * ease.inOutSine(inv(.3, 1.7, u)) : 0)); const sh = u < DIG ? Math.sin(t * 23) * .004 * Math.sin(PI * inv(0, DIG, u)) : 0; head.position.y = sh;
    blocks.forEach(({ b, x, z }) => { b.position.set(.8 - mod(x + go, tl), U, z); b.visible = b.position.x > -5.85; const e = inv(.8, .5, b.position.x) * inv(-5.85, -5.6, b.position.x); b.scale.set(1, Math.max(.001, e), 1); }); dash.forEach((d, i) => { d.position.set(1.0 - mod(i * .47 + go, 7.05), U + .022, -1.24); });
    rings.forEach((g, j) => { g.position.x = XR - A * W - j * W; }); lamps.forEach((l, i) => { l.position.set(XR - .4 - mod(A * W + i * 2 * W + cyc % 2 * W, 8 * W), .98, -.62); });
    fresh.forEach(({ g, m:M2, c0, c1 }, i) => { const k = pieceAt(i, u); g.visible = u > DIG && k > 0; if (!g.visible) return; M2.material.color.lerpColors(c1, c0, inv(14.7, 15.9, u)); const m = mids[i]; if (i === 5){ g.position.set(XR + (1 - ease.inOutCubic(k)) * .8, 0, 0); g.rotation.x = 0; } else { const q = inv(0, .62, k), p = inv(.62, 1, k), d = -.42 * (1 - (p < 1 ? ease.outBack(p, 1.1) : 1)), a = ea; g.rotation.x = q < 1 ? -wrapA(a - m) * 1 : 0; const dr = d; g.position.set(XR + .0, Math.sin(q < 1 ? a : m) * dr, Math.cos(q < 1 ? a : m) * dr); } });
    // 組み終わった輪は次の周で rings[0] になる
    const show = u > DIG; er.visible = true; er.position.x = XR - W * .5; arm.rotation.x = -(ea - PI / 2); let ext = .95; { const n = order.findIndex((i, k) => u > when[k] && u < when[k] + PD); if (n >= 0 && n < 5){ const k = pieceAt(order[n], u); ext = ri - .02 - .42 * (1 - ease.outBack(inv(.62, 1, k), 1.1)); } } arm.userData.e = damp(arm.userData.e ?? .95, ext, 14, dt); const e = arm.userData.e; post.scale.y = e - .62; post.position.y = (e + .62) / 2; pad.position.y = e - .02;
    jacks.forEach(j => { j.q.scale.y = Math.max(.02, j.len); j.q.position.x = -.1 - j.len / 2; j.f.position.x = -.0 - j.len; });
    cs.forEach((c, i) => { dm.position.set(c.x || 0, c.y, c.z || 0); dm.rotation.set(c.a, c.a, 0); dm.scale.setScalar(c.on ? c.r * Math.min(1, c.on * 3) + 1e-5 : 1e-5); dm.updateMatrix(); cl.setMatrixAt(i, dm.matrix); }); cl.instanceMatrix.needsUpdate = true;
  };
}, { cam:narrow(el) ? [3.0, 2.3, 9.2] : [3.0, 2.5, 9.3], target:narrow(el) ? [-1.6, .0, 0] : [-2.1, .16, 0], fov:narrow(el) ? 23 : 26.5, fit:1.5, shadow:7, sunAt:[5, 8, 7], sun:3, env:.5, still:11.2, cls:SMALL, bg:'linear-gradient(#d9e2dc, #f0e9da)', label:'シールド掘進機が面板を回して進み、後ろでセグメントを1枚ずつ組む' }); }

/* ------------------------------------------------ 7. 解体の圧砕機：かむ・ひびが走る・ぶら下がる */
function crusher(el){ return MX.view2(el, (S) => {
  const g = S.g, BG = '#efc3b4', INK = '#1d2733', STEEL = '#2f4256', EDGE = '#6a8398', RUST = '#a5341c', PALE = '#fbf4e8', HH = 440, PW = 118, Y0 = 214, H = 92, DUR = 6.4;
  // 割れ方：横にくり返すボロノイ分割。かけらの形・大きさは毎回ちがって見えるが、くり返しの継ぎ目は合う
  const R = rng(12), NS = 17, sites = [...Array(NS)].map((_, i) => [(i + .5) / NS * PW + (R() - .5) * 10, R() * H]); for (let k = 0; k < 6; k++) sites.forEach((s, i) => { let fx = 0, fy = 0; sites.forEach((q, j) => { for (const o of [-PW, 0, PW]){ if (i === j && !o) continue; const dx = s[0] - q[0] - o, dy = s[1] - q[1], d = Math.hypot(dx, dy); if (d < 30){ fx += dx / d * (30 - d) * .16; fy += dy / d * (30 - d) * .16; } } }); s[0] += fx; s[1] = clamp(s[1] + fy, 5, H - 5); });
  const clipHalf = (P, nx, ny, c) => { const o = []; for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], da = a[0] * nx + a[1] * ny - c, db = b[0] * nx + b[1] * ny - c; if (da <= 0) o.push(a); if (da < 0 !== db < 0){ const k = da / (da - db); o.push([lerp(a[0], b[0], k), lerp(a[1], b[1], k)]); } } return o; };
  const cells = sites.map(([x, y], i) => { let P = [[x - 60, 0], [x + 60, 0], [x + 60, H], [x - 60, H]]; sites.forEach(([a, b], j) => { for (const o of [-PW, 0, PW]){ if (i === j && !o) continue; const dx = a + o - x, dy = b - y; P = clipHalf(P, dx, dy, (dx * (x + a + o) + dy * (y + b)) / 2); } }); const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length, r = rng(i + 40); return { P:P.map(([a, b]) => [a - cx, b - cy]), cx, cy, rnd:r(), ag:[...Array(5)].map(() => [(r() - .5) * 22, (r() - .5) * 22, .8 + r() * 1.7, r()]) }; });
  const BITE = [54, H / 2], order = cells.map((c, i) => i); // 歯に近い所からひびが入る
  cells.forEach(c => { c.d = Math.min(Math.hypot(c.cx - BITE[0], c.cy), Math.hypot(c.cx - BITE[0], c.cy - H)); c.hang = c.cy > 18 && c.cy < H - 18 && c.rnd > .3; });
  const BARS = [20, H - 20]; let gone = [], n = 0, jaw = .1, shake = 0, crack = 0, open = .62, armX = -58, armY = 8, dust = []; const hit = new Spring(0, 6.5, .22), sag = new Spring(0, 1.3, .16); let bars = [], oldBars = [], oldPieces = [];
  const mkBars = (x0, k) => BARS.map((y, b) => { const p = [], l = []; for (let i = 0; i < 11; i++){ p.push({ x:x0 + PW - i * 11, y:Y0 + y, fix:i < 2 }); if (i) l.push([i - 1, i, 11]); } for (let i = 2; i < 11; i++) l.push([i - 2, i, 21]); return new Verlet(p, l, { g:[0, 420, 0], drag:.985, it:8 }); });
  let puffAt = 1e9, base = 0, fallen = [], snapped = false, hung = [];
  const u0 = { v:0 };
  S.sim = (dt, t) => {
    const c = Math.floor(t / DUR), u = t % DUR; if (c !== n){ n = c; snapped = false; crack = 0; base = c * PW; }
    // 空のときは速く閉じ、当たると遅く強く（1.3秒→1.9秒かけてつぶす）
    // 割った後は、口を開きながら少しだけ下がり、開いた口の間へ次の梁が入ってくる
    open = track([[0, .62], [1.0, .66, ease.inOutSine], [1.45, .66], [2.05, .3, ease.inQuad], [3.75, .13, (k) => k * .55 + ease.inQuad(k) * .45], [3.86, -.02, ease.outQuad], [4.45, 0], [5.35, .6, ease.inOutSine], [6.4, .62, ease.inOutSine]], u);
    armX = track([[0, -58], [1.5, 0, heavy], [4.1, 0], [5.1, -66, heavy], [6.4, -58, ease.inOutSine]], u); armY = track([[0, 8], [1.2, 0, ease.inOutSine], [3.7, 0], [3.95, 9, ease.outQuad], [5.2, 12, ease.inOutSine], [6.4, 8]], u);
    crack = u < 2.02 ? 0 : clamp((u - 2.02) / 1.65); shake = u > 2.05 && u < 3.8 ? 1 : 0;
    if (u > 5.75 && bars.length){ for (const b of bars) for (const p of b.p) p.fix = false; oldBars = bars; oldPieces = fallen.filter(f => f.hang); oldPieces.forEach(f => { f.bar = oldBars[f.hang[0]]; }); fallen = fallen.filter(f => !f.hang); bars = []; hit.v += 14; }
    if (u > 2.05 && u < 2.05 + dt * 1.5) hit.v += 26; if (!snapped && u > 3.8){ snapped = true; hit.v += 90; sag.v += 34; puffAt = t + .22;
      bars = mkBars(base, 0); hung = []; fallen = cells.map((k, i) => { const near = 1 - clamp(k.d / 70), o = { i, x:base + k.cx, y:Y0 + k.cy, a:0, vx:(k.cx - 70) * .55 + (k.rnd - .5) * 30, vy:-20 * k.rnd - near * 20, w:(k.rnd - .5) * 3.4, hang:null, del:k.rnd * .2 }; if (k.hang){ const b = k.cy < H / 2 ? 0 : 1, ix = clamp(Math.round((PW - k.cx) / 11), 2, 10); o.hang = [b, ix, k.cy - BARS[b]]; } return o; });
      for (let i = 0; i < 16; i++) dust.push({ x:base + BITE[0] + (R() - .4) * 80, y:Y0 + (R() < .5 ? 6 : H - 6), vx:(R() - .4) * 190, vy:(R() - .75) * 190, r:1.4 + R() * 2.6, t:0, l:.8, chip:1 }); }
    // 土ぼこりは、割れてから0.22秒あとに、梁の上と下へ薄く広がる（割れ目とあごは隠さない）
    if (t >= puffAt){ puffAt = 1e9; for (let i = 0; i < 14; i++){ const w = i % 2 ? 1 : -1; dust.push({ x:base + 20 + R() * 100, y:Y0 + (w < 0 ? -4 : H + 4), vx:(R() - .5) * 90, vy:w * (60 + R() * 90), r:4 + R() * 8, t:0, l:.7 + R() * .8 }); } }
    if (u > 2.1 && u < 3.8 && R() < .5) dust.push({ x:base + BITE[0] + (R() - .5) * 26, y:Y0 + (R() < .5 ? 0 : H), vx:(R() - .5) * 40, vy:R() * 40, r:1 + R() * 2.2, t:0, l:.6, chip:1 });
    for (const b of bars) b.step(dt); if (oldBars.length && oldBars[0].p[0].y < 700) for (const b of oldBars) b.step(dt); for (const f of [...oldPieces, ...fallen]){ if (f.hang){ const p = (f.bar || bars[f.hang[0]]).p, q = p[f.hang[1]], r = p[f.hang[1] - 1], a = Math.atan2(r.y - q.y, r.x - q.x); f.a = damp(f.a, a, 14, dt); f.x = q.x - Math.sin(f.a) * f.hang[2]; f.y = q.y + Math.cos(f.a) * f.hang[2]; } else if ((f.del -= dt) < 0){ f.vy += 620 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.w * dt; } }
    for (const d of dust){ d.t += dt; if (d.chip) d.vy += 500 * dt; else { d.vx *= Math.exp(-2.6 * dt); d.vy = d.vy * Math.exp(-2.6 * dt) - 3 * dt; d.r += 11 * dt; } d.x += d.vx * dt; d.y += d.vy * dt; } dust = dust.filter(d => d.t < d.l); hit.step(dt); sag.to = 0; sag.step(dt);
  };
  const SP2 = 100, sprite = (k, sol) => { const c = document.createElement('canvas'), q = Math.min(3, S.dpr * 1.5); c.width = c.height = SP2 * q; const g = c.getContext('2d'); g.scale(q, q); g.translate(SP2 / 2, SP2 / 2); const P = k.P;
    if (sol){ g.translate(0, -k.cy); const cg = g.createLinearGradient(0, 0, 0, H); [[0, '#d9dad2'], [.07, '#c4c7bf'], [.8, '#aeb3ad'], [.94, '#8f9693'], [1, '#7d8584']].forEach(([a, c]) => cg.addColorStop(a, c)); g.fillStyle = cg; poly(g, P.map(([a, b]) => [a * 1.03, b * 1.03 + k.cy])); g.fill(); for (const [a, b, r, q] of k.ag) disc(g, q < .5 ? '#949b98' : '#dcddd4', a * .7, b * .7 + k.cy, r); return c; }
    fillP(g, '#868e8c', P); poly(g, P); g.clip(); g.fillStyle = '#c0c4bc'; g.beginPath(); P.forEach(([a, b], i) => i ? g.lineTo(a - 3, b - 3.4) : g.moveTo(a - 3, b - 3.4)); g.fill(); for (const [a, b, r, q] of k.ag) disc(g, q < .5 ? '#8d958d' : '#dfe0d5', a, b, r); return c; };
  cells.forEach(k => { k.sol = sprite(k, 1); k.brk = sprite(k, 0); });
  const conc = (k, x, y, a, s = 1, sol = 0) => { if (sol){ g.drawImage(k.sol, x - SP2 / 2, y - SP2 / 2, SP2, SP2); return; } g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.drawImage(k.brk, -SP2 / 2, -SP2 / 2, SP2, SP2); g.restore(); };
  // 土ぼこり：ふちのぼけた、むらのある雲を1枚だけ作る
  const puff = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const k = c.getContext('2d'), r = rng(31); for (let i = 0; i < 26; i++){ const a = r() * TAU, d = r() ** .7 * 26, x = 48 + Math.cos(a) * d, y = 48 + Math.sin(a) * d, R2 = 9 + r() * 12, q = k.createRadialGradient(x, y, 0, x, y, R2); q.addColorStop(0, 'rgba(250,244,234,.34)'); q.addColorStop(1, 'rgba(250,244,234,0)'); k.fillStyle = q; k.fillRect(0, 0, 96, 96); } return c; })();
  // 圧砕機の上あごと下あご。どちらも同じ支点で回る
  const jawP = (s) => { const pts = [[-6, 8 * s], [28, 34 * s], [70, 52 * s], [128, 40 * s], [150, 14 * s], [142, 2 * s], [128, 12 * s], [112, 4 * s], [100, 14 * s], [84, 7 * s], [70, 16 * s], [44, 6 * s], [20, -4 * s], [-4, -8 * s]]; fillP(g, INK, pts.map(([x, y]) => [x + 3, y + 4])); fillP(g, STEEL, pts); fillP(g, EDGE, [[30, 30 * s], [70, 46 * s], [122, 36 * s], [118, 31 * s], [72, 40 * s], [34, 25 * s]]); for (const x of [128, 100, 70]) fillP(g, PALE, x === 128 ? [[150, 14 * s], [142, 2 * s], [133, 9 * s], [141, 18 * s]] : [[x - 11, 10 * s], [x + (x === 100 ? 12 : 0) - 0, 5 * s], [x + 5, 16 * s], [x - 5, 18 * s]]); for (const [x, y] of [[46, 22], [66, 30], [90, 30]]) disc(g, INK, x, y * s, 2.4); fillP(g, RUST, [[2, 0], [26, 4 * s], [44, 10 * s], [40, 15 * s], [20, 11 * s], [0, 6 * s]]); };
  S.frame = (dt, t) => {
    const u = t % DUR; g.fillStyle = BG; g.fillRect(0, 0, S.w, S.h); const F = fit2(S, 404, 330, -10), pan = PW * track([[4.5, 0], [6.35, 1, heavy]], u); g.save(); g.translate(0, -86);
    // 奥：半分こわれたビルの影（同じ幅でくり返す）
    g.save(); g.translate(-mod((n * PW + pan) * .5, 118), 0); for (let i = -4; i < 9; i++){ const x = i * 118; g.fillStyle = '#e3a898'; g.fillRect(x, 110, 118, 400); g.fillStyle = '#efc3b4'; for (let j = 0; j < 4; j++) for (const k of [12, 68]) g.fillRect(x + k, 40 + j * 92, 38, 54); g.fillStyle = '#d3917f'; for (let j = 0; j < 4; j++) g.fillRect(x, 102 + j * 92, 118, 5); } g.restore();
    const jig = shake * (Math.sin(t * 61) * .9 + Math.sin(t * 97) * .6) * (.3 + crack), X = -(base + pan), dy = hit.x * .55 + sag.x * .4;
    g.translate(0, dy); g.save(); g.translate(X, 0);
    for (const d of dust) if (!d.chip){ const q = d.t / d.l, R2 = d.r * 3.1; g.globalAlpha = Math.min(1, d.t * 6) * (1 - q) ** 1.4 * .5; g.drawImage(puff, d.x - R2, d.y - R2, R2 * 2, R2 * 2); } g.globalAlpha = 1;
    // 残っている梁：かみ砕く前の区間は、かけらに分かれて少しずつ開く
    const last = snapped ? 1 : 0, x1 = F.r - X + 40; for (let m = n + last; m * PW < x1 + PW; m++) cells.forEach((k) => { const q = m === n && !last ? crack : 0, op = q ? inv(k.d / 78, k.d / 78 + .35, q * 1.35) : 0, ox = (k.cx - BITE[0]) / 60 * op * 5 + (op ? Math.sin(t * 60 + k.rnd * 9) * .35 : 0), oy = (k.cy - H / 2) / 50 * op * -2.2; if (op){ g.save(); g.translate(m * PW + k.cx, Y0 + k.cy); fillP(g, INK, k.P); g.restore(); } conc(k, m * PW + k.cx + ox, Y0 + k.cy + oy, (k.rnd - .5) * op * .12, 1 - op * .06, op < .02); });
    // 梁の中の鉄筋（ひびが開くと見える）と、ちぎれた端から垂れる鉄筋
    const rb = (b, k = 1) => { for (const [c, w] of [[INK, 6], [RUST, 3.6]]){ g.strokeStyle = c; g.lineWidth = w * k; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); b.p.forEach((p, i) => { const q = b.p[i + 1]; if (!i) g.moveTo(p.x, p.y); else if (q) g.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2); else g.lineTo(p.x, p.y); }); g.stroke(); } };
    for (const b of oldBars) if (b.p[0].y < 640) rb(b); bars.forEach(b => rb(b)); if (!snapped && crack > .25) for (const y of BARS){ g.save(); g.globalAlpha = inv(.25, .8, crack); g.setLineDash([5, 7, 9, 6]); line(g, RUST, 2.4, [base + 12, Y0 + y], [base + 100, Y0 + y]); g.restore(); }
    for (const f of [...oldPieces, ...fallen]) if (f.y < 640 && (f.hang || cells[f.i].rnd >= .22)) conc(cells[f.i], f.x, f.y, f.a, .95);
    g.restore();
    // 圧砕機（画面に対して動く）。支点は左、口は右向き
    g.save(); g.translate(-114 + armX * 1.0 + BITE[0] + (u > 4.5 ? 0 : 0) + jig, Y0 + H / 2 + armY); const A = open;
    fillP(g, INK, [[-300, -46], [-60, -34], [-60, 40], [-300, 52]]); fillP(g, STEEL, [[-300, -50], [-58, -38], [-58, 32], [-300, 44]]); fillP(g, EDGE, [[-300, -50], [-58, -38], [-58, -32], [-300, -43]]); fillP(g, '#24384a', [[-300, 14], [-58, 8], [-58, 32], [-300, 44]]); for (const x of [-210, -120, -84]) for (const y of [-26, 20]) disc(g, INK, x, y, 3); for (const s of [-1, 1]) fillP(g, INK, [[-176, 30 * s], [-132, 30 * s], [-146, 62 * s], [-164, 62 * s]]);
    for (const s of [1, -1]){ g.save(); g.rotate(A * s); fillP(g, INK, [[-10, 10 * s], [4, 60 * s], [20, 62 * s], [44, 40 * s]]); jawP(s); g.restore(); } rr(g, INK, -84, -40, 34, 80, 8);
    for (const s of [-1, 1]){ const a = A * s, c = Math.cos(a), d = Math.sin(a), hx = 12 * c - 54 * s * d, hy = 12 * d + 54 * s * c, bx = -155, by = 54 * s, L = Math.hypot(hx - bx, hy - by), n = Math.atan2(hy - by, hx - bx); g.save(); g.translate(bx, by); g.rotate(n); rr(g, INK, 40, -5.5, L - 40, 11, 3); rr(g, PALE, 40, -3.8, L - 40, 7.6, 2); rr(g, INK, -8, -12, 100, 24, 5); rr(g, EDGE, -4, -8, 90, 6, 3); rr(g, INK, 86, -13.5, 9, 27, 3); g.restore(); for (const [x, y] of [[bx, by], [hx, hy]]){ disc(g, INK, x, y, 9); disc(g, EDGE, x, y, 4.6); } } disc(g, INK, 0, 0, 21); disc(g, EDGE, 0, 0, 14); disc(g, INK, 0, 0, 6); g.restore();
    g.save(); g.translate(X, 0); for (const f of fallen) if (!f.hang && cells[f.i].rnd < .22 && f.y < 640) conc(cells[f.i], f.x, f.y, f.a, .95); for (const d of dust) if (d.chip) disc(g, '#8d958d', d.x, d.y, d.r); g.restore(); g.restore();
  };
}, { label:'圧砕機が梁をかみ、ひびが走って割れ、かけらが鉄筋にぶら下がる', still:4.15, cls:'mx-m-build-h30' }); }

/* ------------------------------------------------ 8. コンクリートポンプ車：根元から順にほどける長い腕 */
function pump(el){ return MX.view2(el, (S) => {
  const g = S.g, SKY = '#2c74c9', DK = '#12305c', WH = '#ffffff', SH = '#c9d8ee', YE = '#ffc93a', GR = '#aeb7c2', HH = 400, GY = 352, BX = 168, BY = 292, LN = [138, 126, 114, 104, 72], WD = [19, 16.5, 14, 11.5, 9], DUR = 21, DY = 170, FH = 61, XA = 436, XB = 576;
  const FOLD = [.02, PI, PI, PI, PI], AIR = DY - 52;
  const chain = (q) => { let a = 0, x = BX, y = BY; const p = [[x, y]]; q.forEach((r, i) => { a += r; x += Math.cos(a) * LN[i]; y += Math.sin(a) * LN[i]; p.push([x, y]); }); return p; };
  // 先端を目標へ持っていく姿勢：最後の節は下向き55°に決め、残り4節は「同じ割合で曲がる弓」として、弦の長さが合う曲がり方を二分法で探す
  const bow = (c) => { let a = 0, x = 0, y = 0; const q = []; for (let i = 0; i < 4; i++){ if (i) a += c * [0, 1.1, 1, .9][i]; q.push(a); x += Math.cos(a) * LN[i]; y += Math.sin(a) * LN[i]; } return [Math.hypot(x, y), Math.atan2(y, x), q]; };
  const solve = (tx, ty) => { const e = .96, dx = tx - Math.cos(e) * LN[4] - BX, dy = ty - Math.sin(e) * LN[4] - BY, D = Math.hypot(dx, dy); let lo = 0, hi = 1.4; for (let k = 0; k < 40; k++){ const m = (lo + hi) / 2; if (bow(m)[0] > D) lo = m; else hi = m; } const [, b, q] = bow(lo), r = Math.atan2(dy, dx) - b; return [r, ...q.slice(1).map((v, i) => v - q[i]), e - (r + q[3])]; };
  const TAB = [...Array(33)].map((_, i) => solve(lerp(XA, XB, i / 32), AIR)), pose = (k) => { const f = clamp(k) * 32, i = Math.min(31, Math.floor(f)); return TAB[i].map((v, j) => lerp(v, TAB[i + 1][j], f - i)); };
  // 節ごとの始まりと終わりの時刻（根元が先。前の節が動き終わる前に、次の節が動き出す）
  const LEG = [[.1, .85], [.75, 1.3], [19.5, 19.95], [19.85, 20.7]], OUT = [[1.3, 3.5], [2.4, 4.3], [3.2, 5.0], [3.9, 5.6], [4.7, 6.2]], IN = [[16.8, 19.6], [15.7, 18.1], [14.9, 17.1], [14.2, 16.3], [13.6, 15.4]], POUR = [6.7, 12.5];
  const sp = LN.map((_, i) => new Spring(FOLD[i], [1.0, 1.25, 1.6, 2.0, 2.6][i], [.3, .26, .24, .22, .2][i])), kick = []; let stroke = 0, tip = [0, 0], hose = null, drops = [], slugs = [], fill = new Float32Array(60), emit = 0;
  const X0 = 404, X1 = 632, col = (x) => clamp(Math.round((x - X0) / (X1 - X0) * 59), 0, 59);
  S.sim = (dt, t) => {
    const u = t % DUR, along = track([[POUR[0], 0], [POUR[1], 1, ease.inOutSine], [12.9, 1], [14.8, 0, heavy]], u), P = pose(along);
    sp.forEach((s, i) => { const k = heavy(inv(...OUT[i], u)) * (1 - heavy(inv(...IN[i], u))); s.to = lerp(FOLD[i], P[i], k); });
    // ポンプの1往復ごとに、押し出しの反動が根元から先へ少しずつ遅れて伝わる
    stroke += dt; if (u > 6.2 && u < 12.3 && stroke > 1.15){ stroke = 0; slugs.push({ d:0 }); LN.forEach((_, i) => kick.push([t + i * .055, i])); } for (let k = kick.length - 1; k >= 0; k--) if (t >= kick[k][0]){ sp[kick[k][1]].v += [-.05, -.08, -.12, -.17, -.24][kick[k][1]]; kick.splice(k, 1); }
    sp.forEach(s => s.step(dt)); const p = chain(sp.map(s => s.x)); tip = p[5]; slugs.forEach(s => { s.d += dt * 330; }); slugs = slugs.filter(s => s.d < 480);
    if (!hose){ const n = 7, h = [], l = []; for (let i = 0; i < n; i++){ h.push({ x:tip[0], y:tip[1] + i * 7, fix:!i }); if (i) l.push([i - 1, i, 7]); } hose = new Verlet(h, l, { g:[0, 520, 0], drag:.94, it:14 }); }
    hose.p[0].x = tip[0]; hose.p[0].y = tip[1]; const work = u > POUR[0] - .5 && u < POUR[1] + .3; hose.step(dt, (q) => work && q === hose.p[6] ? [(tip[0] + 5 - q.x) * 40, 0, 0] : [0, 0, 0]);
    const e = hose.p[6]; if (u > POUR[0] && u < POUR[1]){ emit += dt * (34 + 46 * Math.max(0, Math.sin((stroke / 1.15) * PI))); while (emit > 1){ emit--; drops.push({ x:e.x + (Math.random() - .5) * 4, y:e.y, vy:90 + Math.random() * 40, r:1.8 + Math.random() * 2.2 }); } }
    for (const d of drops){ d.vy += 500 * dt; d.y += d.vy * dt; if (d.y > DY - fill[col(d.x)]){ d.dead = 1; const c = col(d.x); for (let i = -4; i <= 4; i++) if (fill[c + i] !== undefined) fill[c + i] = Math.min(15, fill[c + i] + .62 * Math.exp(-i * i / 6)); } } drops = drops.filter(d => !d.dead);
    // 山がならされて平らになる。片づけのあいだに1階ぶん沈み、上に新しい床の型枠が残る
    const f2 = fill.slice(); for (let i = 1; i < 59; i++) fill[i] += (f2[i - 1] + f2[i + 1] - 2 * f2[i]) * Math.min(.45, dt * 2.2) + (f2[i] > 1 ? (11 - f2[i]) * dt * .5 : 0); if (u > 20.2 || u < .1) fill.fill(0);
  };
  const seg = (a, b, w0, w1) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); g.save(); g.translate(a[0], a[1]); g.rotate(Math.atan2(dy, dx)); g.beginPath(); g.moveTo(0, -w0 / 2); g.lineTo(L * .28, -w0 * .62); g.lineTo(L, -w1 / 2); g.lineTo(L, w1 / 2); g.lineTo(L * .28, w0 * .5); g.lineTo(0, w0 / 2); g.closePath(); g.fillStyle = WH; g.fill(); fillP(g, SH, [[0, w0 * .12], [L, w1 * .12], [L, w1 / 2], [L * .28, w0 * .5], [0, w0 / 2]]); line(g, DK, w0 * .3, [L * .12, w0 * .55], [L * .4, w0 * .72]); line(g, WH, w0 * .15, [L * .4, w0 * .72], [L * .62, w0 * .35]); g.restore(); };
  const man = (x, y, act, t) => { const s = Math.sin(t * 6) * act; line(g, DK, 5, [x, y - 13], [x - 4 - s * 3, y]); line(g, DK, 5, [x, y - 13], [x + 4 + s * 3, y]); rr(g, YE, x - 5.5, y - 28, 11, 17, 4); disc(g, '#f0b58f', x, y - 32, 4.6); g.fillStyle = WH; g.beginPath(); g.arc(x, y - 33, 5.6, PI, 0); g.fill(); };
  // 狭い画面では、建物の右端を切って、機械を大きく見せる
  const fr = (g) => S.w < 600 ? fit2(S, 590, HH, 326, .36, g) : fit2(S, 690, HH, 350, .36, g);
  // 空・雲・奥の街は、最初に1回だけ描く
  const sky = layer(S, (g) => { g.fillStyle = SKY; g.fillRect(0, 0, S.w, S.h); const F = fr(g), r = rng(14);
    for (const [x, y, w] of [[90, 60, 210], [180, 78, 260], [620, 44, 240], [560, 62, 150], [-160, 120, 180], [860, 110, 200]]) rr(g, '#4287d6', x, y, w, 18, 9);
    for (const [c, h0, h1, st, wn] of [['#4a8edb', 70, 120, 64, 0], ['#235fae', 26, 74, 52, 1]]) for (let x = F.l - 30; x < F.r + 20;){ const w = st * (.6 + r() * .7), h = h0 + r() * (h1 - h0); g.fillStyle = c; g.fillRect(x, GY - h, w + 1, h); if (wn){ g.fillStyle = '#4a8edb'; for (let a = 8; a < w - 8; a += 11) for (let b = 9; b < h - 8; b += 13) if (r() < .6) g.fillRect(x + a, GY - h + b, 5, 6); } x += w; } });
  // 張り出しの脚：横へ伸びる腕の先から、筒が下りて地面を押す。far は車の向こう側の脚
  const leg = (x0, dx, k, j, far) => { const fy = far ? 351 : 376, y0 = 318, x = x0 + dx * k, y = y0 + (far ? 6 : 24) * k, foot = lerp(y + 12, fy, j), c = far ? '#c08f1d' : YE; line(g, c, far ? 8 : 12, [x0, y0], [x, y]); if (k < .03) return; g.fillStyle = c; g.fillRect(x - (far ? 5 : 7), y - 8, far ? 10 : 14, far ? 17 : 20); g.fillStyle = far ? SH : WH; g.fillRect(x - (far ? 2.5 : 3.5), y + 6, far ? 5 : 7, Math.max(0, foot - y - 8)); rr(g, far ? SH : WH, x - (far ? 11 : 16), foot - 5, far ? 22 : 32, far ? 4 : 6, 2); };
  S.frame = (dt, t) => {
    const u = t % DUR; sky(); const F = fr(g), P = chain(sp.map(s => s.x)), swing = heavy(inv(...LEG[0], u)) * (1 - heavy(inv(...LEG[3], u))), jack = heavy(inv(...LEG[1], u)) * (1 - heavy(inv(...LEG[2], u))), low = 4 * (1 - jack);
    // ビル：1周に1階ずつ沈み、いちばん上の型枠は動かない
    const k = heavy(inv(15.4, 18.9, u)), dy = FH * k; g.save(); g.beginPath(); g.rect(F.l, F.t, F.r - F.l, GY - F.t); g.clip();
    for (let i = 0; i < 5; i++){ const y = Math.max(DY + 10, DY + i * FH + dy); g.fillStyle = '#3f7fcb'; g.fillRect(X0, y, X1 - X0, DY + (i + 1) * FH + dy - y); g.fillStyle = '#2d66ad'; g.fillRect(X0, y, X1 - X0, 15); } for (let i = -1; i < 5; i++){ const y = DY + i * FH + dy; if (i >= 0 || k > 0){ if (i >= 0 || k > 0) for (let j = 0; j < 4; j++){ const x = X0 + 8 + j * 67; g.fillStyle = i < 0 ? '#dfe7f2' : SH; const y0 = Math.max(DY + 10, y + 8); if (y + FH > y0){ if (i >= 0){ g.fillStyle = '#7d9cc9'; if (j < 3) g.fillRect(x + 30, y0, 7, y + FH - y0); g.fillStyle = SH; } g.fillRect(x, y0, 11, y + FH - y0); g.fillStyle = '#a9bfdf'; g.fillRect(x + 8, y0, 3, y + FH - y0); } } if (i >= 0){ g.fillStyle = WH; g.fillRect(X0 - 8, y, X1 - X0 + 16, 10); g.fillStyle = SH; g.fillRect(X0 - 8, y + 10, X1 - X0 + 16, 3); } } }
    if (k > 0){ g.fillStyle = GR; g.fillRect(X0, DY + dy - 11, X1 - X0, 12); }
    g.restore();
    // 型枠と、流し込んだ生コン
    if (k === 0){ g.fillStyle = GR; g.beginPath(); g.moveTo(X0, DY + 1); fill.forEach((h, i) => g.lineTo(lerp(X0, X1, i / 59), DY + 1 - h)); g.lineTo(X1, DY + 1); g.fill(); }
    g.fillStyle = YE; g.fillRect(X0 - 8, DY - 15, 7, 25); g.fillRect(X1 + 1, DY - 15, 7, 25); g.fillStyle = DK; g.fillRect(X0 - 8, DY, X1 - X0 + 16, 4); for (let i = 0; i < 10; i++) g.fillRect(X0 + 10 + i * 23, DY - 9 , 2, 9);
    g.fillStyle = DK; g.fillRect(F.l - 2, GY, F.r - F.l + 4, 400);
    // 車：張り出した脚で地面に踏んばる
    const lean = clamp((P[5][0] - BX) / 600, 0, 1) * 1.6; g.save(); g.translate(0, lean * .5 + low); leg(150, -22, swing, jack, 1); leg(276, 46, swing, jack, 1);
    rr(g, WH, 52, 300, 250, 16, 3); g.fillStyle = SH; g.fillRect(52, 311, 250, 6); g.beginPath(); g.moveTo(38, 330); g.lineTo(38, 288); g.lineTo(50, 256); g.quadraticCurveTo(52, 250, 60, 250); g.lineTo(94, 250); g.quadraticCurveTo(100, 250, 100, 257); g.lineTo(100, 330); g.closePath(); g.fillStyle = WH; g.fill(); fillP(g, DK, [[54, 260], [80, 260], [80, 286], [45, 286]]); g.fillStyle = YE; g.fillRect(38, 300, 62, 5);
    g.translate(0, -low); for (const x of [72, 212, 252]){ disc(g, '#0b2145', x, 334, 17.5); disc(g, SH, x, 334, 8.5); disc(g, DK, x, 334, 3); } g.translate(0, low); fillP(g, YE, [[272, 296], [318, 288], [310, 322], [284, 322]]); rr(g, SH, 226, 296, 50, 7, 3); rr(g, SH, 226, 306, 50, 7, 3); const pk = inv(0, 1.15, stroke) ; g.fillStyle = DK; g.fillRect(230 + 34 * Math.abs(1 - 2 * pk), 296, 5, 7); g.fillRect(264 - 34 * Math.abs(1 - 2 * pk), 306, 5, 7);
    leg(150, -26, swing, jack, 0); leg(270, 34, swing, jack, 0);
    rr(g, WH, BX - 15, BY - 4, 30, 26, 3); g.fillStyle = SH; g.fillRect(BX + 4, BY - 4, 11, 26);
    // 腕：先の節から描き、根元を手前に
    for (let i = 4; i >= 0; i--) seg(P[i], P[i + 1], WD[i], WD[i] * .74);
    // 腕に沿う輸送管と、中を進む生コンのふくらみ
    const pipe = []; for (let i = 0; i < 5; i++){ const a = P[i], b = P[i + 1], n = Math.atan2(b[1] - a[1], b[0] - a[0]) - PI / 2, o = WD[i] * .5 + 3; pipe.push([a[0] + Math.cos(n) * o, a[1] + Math.sin(n) * o], [b[0] + Math.cos(n) * (WD[i] * .37 + 3), b[1] + Math.sin(n) * (WD[i] * .37 + 3)]); } pipe.push(P[5]); g.lineJoin = 'round'; line(g, YE, 4.2, ...pipe);
    for (const s of slugs){ let d = s.d; for (let i = 1; i < pipe.length; i++){ const [x0, y0] = pipe[i - 1], [x1, y1] = pipe[i], L = Math.hypot(x1 - x0, y1 - y0); if (d < L){ const q0 = Math.max(0, d - 13) / L, q1 = Math.min(1, (d + 13) / L); g.lineCap = 'round'; line(g, YE, 9, [lerp(x0, x1, q0), lerp(y0, y1, q0)], [lerp(x0, x1, q1), lerp(y0, y1, q1)]); g.lineCap = 'butt'; break; } d -= L; } }
    P.forEach(([x, y], i) => { if (i < 5){ disc(g, DK, x, y, WD[i] * .5); disc(g, YE, x, y, WD[i] * .24); } }); g.restore();
    if (hose){ g.lineCap = 'round'; g.strokeStyle = DK; if (low) g.translate(0, low); g.lineWidth = 7; g.beginPath(); hose.p.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); g.lineCap = 'butt'; if (low) g.translate(0, -low); } for (const d of drops) disc(g, GR, d.x, d.y, d.r);
    const w = u > POUR[0] - .4 && u < POUR[1] + .4, mx = w && hose ? hose.p[6].x + 17 : lerp(XA, XB, u < 7 ? 0 : 1) + 22; man(mx, DY - Math.min(6, fill[col(mx)] * .5), w ? .7 : 0, t); if (w && hose){ line(g, YE, 3.4, [mx - 3, DY - 24], [hose.p[5].x + 2, hose.p[5].y]); }
  };
}, { label:'ポンプ車の5つの節が根元から順にほどけ、脈打ちながら床にコンクリートを流す', still:9.6, cls:'mx-m-build-h24' }); }

/* ------------------------------------------------ 9. 跳ね橋（SVG と Web Animations） */
function bascule(el){
  const NS = 'http://www.w3.org/2000/svg', id = 'mxb' + Math.random().toString(36).slice(2, 7), box = document.createElement('div'); box.className = 'mx-box mx-m-build-night mx-m-build-h34'; box.setAttribute('role', 'img'); box.setAttribute('aria-label', '夜の跳ね橋。遮断機が下り、おもりが沈んで道が上がり、船が沖へ出ていく');
  const D = 22, RY = 214, HZ = 262, A = 74, all = [];
  const mk = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
  // 秒で書いた表を、1本の時間軸のキーフレームに直す
  const go = (e, prop, keys, o) => { if (o) e.style.transformOrigin = o; const k = keys.map(([s, v, z]) => ({ offset:s / D, [prop]:v, easing:z || 'linear' })); if (k[0].offset > 0) k.unshift({ ...k[0], offset:0, easing:'linear' }); if (k[k.length - 1].offset < 1) k.push({ ...k[k.length - 1], offset:1 }); all.push(e.animate(k, { duration:D * 1000, iterations:Infinity })); };
  const IO = 'cubic-bezier(.5,0,.2,1)', HV = 'cubic-bezier(.65,.02,.25,1)', nar = el.clientWidth && el.clientWidth < 600, svg = mk('svg', { viewBox:nar ? '116 -8 392 468' : '0 0 900 400', preserveAspectRatio:'xMidYMax slice', width:'100%', height:'100%' });
  const df = mk('defs', {}, svg); df.innerHTML = `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1a3a"/><stop offset=".62" stop-color="#27406f"/><stop offset="1" stop-color="#7a6a86"/></linearGradient><linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#56557a"/><stop offset=".3" stop-color="#1d3059"/><stop offset="1" stop-color="#0a1530"/></linearGradient><radialGradient id="${id}g"><stop offset="0" stop-color="#ffd998" stop-opacity=".62"/><stop offset="1" stop-color="#ffd998" stop-opacity="0"/></radialGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient><mask id="${id}m"><rect x="0" y="${HZ}" width="900" height="240" fill="url(#${id}f)"/><g class="rip" fill="#000"></g></mask><clipPath id="${id}c"><rect x="0" y="${HZ}" width="900" height="240"/></clipPath>`;
  const R = rng(6); mk('rect', { y:-300, width:900, height:310, fill:'#0d1a3a' }, svg); mk('rect', { width:900, height:HZ + 2, fill:`url(#${id}s)` }, svg);
  for (let i = 0; i < 60; i++) mk('circle', { cx:(R() * 900).toFixed(1), cy:(R() * 120).toFixed(1), r:(.4 + R() * .8).toFixed(2), fill:'#fff', opacity:(.3 + R() * .5).toFixed(2) }, svg);
  mk('circle', { cx:450, cy:84, r:26, fill:'#fbeccb' }, svg); mk('circle', { cx:450, cy:84, r:64, fill:`url(#${id}g)`, opacity:.5 }, svg);
  const shore = (p) => { const g = mk('g', {}, p), r = rng(9); let x = -10; while (x < 910){ const w = 18 + r() * 34, h = 10 + r() * 30 * (Math.abs(x - 450) < 90 ? .25 : 1); mk('rect', { x:x.toFixed(1), y:(HZ - h).toFixed(1), width:w.toFixed(1), height:(h + 1).toFixed(1), fill:'#1b2c52' }, g); for (let k = 0; k < 3; k++) if (r() < .6) mk('rect', { x:(x + 3 + r() * (w - 8)).toFixed(1), y:(HZ - 4 - r() * (h - 6)).toFixed(1), width:2.2, height:2.2, fill:'#ffcf87' }, g); x += w; } };
  shore(svg); mk('rect', { y:HZ, width:900, height:330, fill:`url(#${id}w)` }, svg);
  const rip = df.querySelector('.rip'); for (let i = 0; i < 26; i++){ const y = HZ + 4 + i * i * .21 + i * 1.3, r = mk('rect', { x:-60, y:y.toFixed(1), width:1020, height:(1 + i * .13).toFixed(2), rx:1, opacity:.75 }, rip); all.push(r.animate([{ transform:'translateY(0)' }, { transform:`translateY(${(1.5 + i * .16).toFixed(2)}px)` }, { transform:'translateY(0)' }], { duration:2200 + (i % 5) * 340, iterations:Infinity, easing:'ease-in-out', delay:-i * 170 })); }
  // ---- 時刻の表：警報 → 遮断機 → 止め金 → 橋が開く → 船 → 逆の順
  const T = { red:1.0, bar:1.9, lock:3.4, up:4.1, open:8.6, ship:6.2, cross:10.6, down:12.6, shut:17.2, free:18.8 };
  const leafK = (s) => [[T.up - .5, 'rotate(0deg)', 'ease-out'], [T.up, `rotate(${-1.6 * s}deg)`, 'cubic-bezier(.6,0,.3,1)'], [T.open, `rotate(${-A * s}deg)`, 'ease-out'], [T.open + .45, `rotate(${-(A - 1.2) * s}deg)`, 'ease-in-out'], [T.down, `rotate(${-(A - 1.2) * s}deg)`, 'cubic-bezier(.55,0,.35,1)'], [T.shut - .9, `rotate(${-3 * s}deg)`, 'cubic-bezier(.4,0,.8,.6)'], [T.shut, 'rotate(0deg)', 'ease-out'], [T.shut + .14, `rotate(${-.7 * s}deg)`, 'ease-in'], [T.shut + .3, 'rotate(0deg)']];
  const bridge = (root, sides = [1, -1]) => {
    for (const s of sides){ const px = s > 0 ? 284 : 616, side = mk('g', { transform:s > 0 ? `translate(${px} ${RY})` : `translate(${px} ${RY}) scale(-1 1)` }, root);   // 右側は鏡写し。中では、どちらも左の橋として描く
      // 陸の道と橋脚。橋脚の窓から、沈むおもりと歯車が見える
      mk('rect', { x:-300, y:-3, width:236, height:15, fill:'#c9bfa8' }, side); mk('rect', { x:-300, y:9, width:236, height:5, fill:'#7f7a80' }, side); for (let i = 0; i < 3; i++) mk('path', { d:`M${-290 + i * 76} 14 h64 q-32 -2 -32 40 q0 -42 -32 -40`, fill:'#3a4568' }, side);
      mk('path', { d:'M-88 -4 H26 V60 L32 66 V130 H-94 V66 L-88 60 Z', fill:'#4a5376' }, side); mk('path', { d:'M8 -4 H26 V60 L32 66 V130 H14 V66 L8 60 Z', fill:'#384163' }, side); mk('path', { d:'M-84 6 H23 V88 Q-34 96 -84 52 Z', fill:'#f0c27a' }, side); mk('path', { d:'M-84 6 H23 V88 Q-34 96 -84 52 Z', fill:'none', stroke:'#2a3254', 'stroke-width':4 }, side); for (let i = 0; i < 5; i++) mk('rect', { x:-88 + (i % 2) * 14, y:104 + i * 6, width:100, height:1.6, fill:'#3a4467' }, side);
      const lf = mk('g', {}, side); go(lf, 'transform', leafK(1), '0px 0px');
      // 動く橋：道・下の桁・骨組み・街灯、うしろ側に歯のついた弧とおもり
      mk('path', { d:'M-66 2 L-8 -4 L0 40 A40 40 0 0 1 -38 13 L-66 26 Z', fill:'#8c3b36' }, lf); mk('rect', { x:-76, y:0, width:34, height:32, rx:3, fill:'#1b2140' }, lf); mk('path', { d:'M-71 5 h24 v22 h-24 Z M-71 16 h24 M-59 5 v22', fill:'#4d5890', stroke:'#1b2140', 'stroke-width':2 }, lf);
      let teeth = ''; for (let i = 0; i <= 17; i++){ const a = (88 + i * 5.6) * PI / 180; teeth += `M${(Math.cos(a) * 38).toFixed(1)} ${(Math.sin(a) * 38).toFixed(1)}L${(Math.cos(a) * 43).toFixed(1)} ${(Math.sin(a) * 43).toFixed(1)}`; } mk('path', { d:teeth, stroke:'#8c3b36', 'stroke-width':2.4 }, lf);
      mk('path', { d:'M-8 -3 H166 V7 L40 24 L0 26 Z', fill:'#d84b3c' }, lf); mk('path', { d:'M-60 -4 H166 V2 H-60 Z', fill:'#f3e6c8' }, lf); let tr = 'M8 21'; for (let i = 1; i < 11; i++) tr += `L${8 + i * 15} ${i % 2 ? 5 : (23 - i * 1.35).toFixed(1)}`; mk('path', { d:tr, fill:'none', stroke:'#8c2f2a', 'stroke-width':2.2 }, lf);
      mk('path', { d:'M-4 -15 H164 M10 -15 V-3 M36 -15 V-3 M62 -15 V-3 M88 -15 V-3 M114 -15 V-3 M140 -15 V-3 M163 -15 V-3', stroke:'#f3e6c8', 'stroke-width':1.3, fill:'none' }, lf); for (const x of [36, 88, 140]){ mk('circle', { cx:x, cy:-30, r:19, fill:`url(#${id}g)` }, lf); mk('path', { d:`M${x} -4 V-28`, stroke:'#f3e6c8', 'stroke-width':1.8 }, lf); mk('circle', { cx:x, cy:-30, r:3.1, fill:'#ffe9b8' }, lf); }
      const pin = mk('rect', { x:s > 0 ? 156 : 170, y:1, width:s > 0 ? 18 : 1, height:4.5, rx:1, fill:'#ffe9b8' }, lf); if (s > 0) go(pin, 'transform', [[T.lock, 'translateX(0px)', IO], [T.lock + .6, 'translateX(-20px)'], [T.shut + .5, 'translateX(-20px)', IO], [T.shut + 1.1, 'translateX(0px)']]);
      mk('circle', { r:8.5, fill:'#262c49' }, side); mk('circle', { r:3.4, fill:'#f3e6c8' }, side);
      // 小歯車：弧の歯車との半径の比（40:9）だけ速く、逆に回る
      const wh = mk('g', { transform:'translate(-34.5 35.4)' }, side), gw = mk('g', {}, wh), ra = 40 / 9; mk('circle', { r:9, fill:'#262c49' }, gw); for (let i = 0; i < 9; i++) mk('rect', { x:-1.5, y:-11.5, width:3, height:5, fill:'#262c49', transform:`rotate(${i * 40})` }, gw); mk('circle', { r:3, fill:'#f0c27a' }, gw); mk('rect', { x:-1, y:-7, width:2, height:5, fill:'#f0c27a' }, gw); go(gw, 'transform', leafK(1).map(([a, v, z]) => [a, `rotate(${(-parseFloat(v.slice(7)) * ra).toFixed(1)}deg)`, z]), '0px 0px');
      // 塔・信号・遮断機
      mk('path', { d:'M-84 -4 V-86 L-74 -98 L-64 -86 V-4 Z', fill:'#5b658b' }, side); mk('path', { d:'M-70 -4 V-91 L-64 -86 V-4 Z', fill:'#454f75' }, side); mk('path', { d:'M-90 -84 H-58 L-74 -116 Z', fill:'#d84b3c' }, side); for (const y of [-72, -52]) mk('rect', { x:-79, y, width:7, height:11, rx:3.5, fill:'#ffd58a' }, side); const sg = mk('g', { transform:'translate(-112 -4)' }, side); mk('path', { d:'M0 0 V-34', stroke:'#f3e6c8', 'stroke-width':2.4 }, sg); mk('rect', { x:-7, y:-46, width:14, height:15, rx:4, fill:'#141c36' }, sg);
      const lamp = mk('circle', { cx:0, cy:-38.5, r:4.6, fill:'#64d2a0' }, sg), lampR = mk('circle', { cx:0, cy:-38.5, r:4.6, fill:'#ff4a3a' }, sg), hal = mk('circle', { cx:0, cy:-38.5, r:20, fill:'#ff4a3a' }, sg), bl = []; for (let i = 0; i < 40; i++){ const q = T.red + i * .5; if (q < T.bar + 2.2) bl.push([q, i % 2 ? .25 : 1, 'steps(1,end)']); } bl.push([T.bar + 2.4, 1], [T.free, 1, 'steps(1,end)'], [T.free + .01, 0]); go(lampR, 'opacity', [[0, 0, 'steps(1,end)'], ...bl]); go(hal, 'opacity', [[0, 0, 'steps(1,end)'], ...bl.map(([a, v, z]) => [a, v * .2, z])]);
      const bar = mk('g', { transform:'translate(-104 -8)' }, side), arm = mk('g', {}, bar); for (let i = 0; i < 5; i++) mk('rect', { x:i * 9, y:-2, width:9, height:4, fill:i % 2 ? '#f3e6c8' : '#d84b3c' }, arm); mk('rect', { x:-10, y:-4, width:10, height:8, fill:'#262c49' }, arm); mk('rect', { x:-3, y:-3, width:6, height:12, fill:'#262c49' }, bar);
      go(arm, 'transform', [[0, 'rotate(-82deg)'], [T.bar, 'rotate(-82deg)', 'cubic-bezier(.5,0,.6,1)'], [T.bar + 1.2, 'rotate(2deg)', 'ease-out'], [T.bar + 1.4, 'rotate(-3deg)', 'ease-in-out'], [T.bar + 1.65, 'rotate(0deg)'], [T.free - .9, 'rotate(0deg)', IO], [T.free + .3, 'rotate(-84deg)', 'ease-in-out'], [T.free + .6, 'rotate(-82deg)']], '0px 0px'); }
  };
  // 車のあかり：渡り切る→止まって待つ→渡る
  const cars = (p) => { for (const [dir, x0, c] of [[1, -20, '#e8d9b5'], [-1, 920, '#9fb6d8']]) for (let i = 0; i < 2; i++){ const g = mk('g', {}, p), s = dir, stop = dir > 0 ? 146 - i * 44 : 754 + i * 44, y = RY - 4; mk('path', { d:`M${-16 * s} 0 V-8 L${-10 * s} -9 L${-6 * s} -15 H${6 * s} L${11 * s} -9 L${16 * s} -7 V0 Z`, fill:c }, g); mk('path', { d:`M${-4 * s} -13 H${5 * s} L${8 * s} -9 H${-7 * s} Z`, fill:'#141c36' }, g); mk('path', { d:`M${16 * s} -6 L${58 * s} -11 V1 Z`, fill:'#ffe9b8', opacity:.3 }, g); mk('circle', { cx:-9, cy:0, r:3.6, fill:'#0b1226' }, g); mk('circle', { cx:9, cy:0, r:3.6, fill:'#0b1226' }, g); const br = mk('circle', { cx:-15 * s, cy:-5, r:2.6, fill:'#ff4a3a' }, g); go(br, 'opacity', [[0, .3], [1.6 + i * .3, 1], [T.free + .4 + i * .3, 1], [T.free + .5 + i * .3, .3]]); const X = (x) => `translate(${x}px,${y}px)`, far = dir > 0 ? 960 + i * 60 : -60 - i * 60; go(g, 'transform', [[0, X(x0 - i * 60 * s), 'cubic-bezier(.2,.6,.4,1)'], [2.5 + i * .4, X(stop)], [T.free + .5 + i * .35, X(stop), 'cubic-bezier(.45,0,.8,.8)'], [D - .05, X(far)]]); } };
  // 船（うしろ姿）。水平線の1点へ向かって小さくなる
  const ship = (p, front) => { const g = mk('g', {}, p), b = mk('g', {}, g); mk('path', { d:'M-56 4 Q-60 -22 -58 -36 H58 Q60 -22 56 4 Q30 14 0 14 Q-30 14 -56 4 Z', fill:'#e9eef2' }, b); mk('path', { d:'M-57.6 -10 Q-58 0 -56 4 Q-30 14 0 14 Q30 14 56 4 Q58 0 57.6 -10 Z', fill:'#c23b30' }, b); mk('path', { d:'M20 -36 H58 Q60 -22 56 4 Q40 11 20 13 Z', fill:'#0d1a3a', opacity:.18 }, b); mk('rect', { x:-40, y:-62, width:80, height:27, rx:3, fill:'#f7f1e2' }, b); mk('rect', { x:-27, y:-84, width:54, height:23, rx:3, fill:'#dfe4ea' }, b); mk('rect', { x:-13, y:-108, width:26, height:25, rx:3, fill:'#d84b3c' }, b); mk('rect', { x:-13, y:-98, width:26, height:5, fill:'#f7f1e2' }, b); for (let i = 0; i < 6; i++) mk('rect', { x:-35 + i * 12.2, y:-54, width:8, height:9, rx:1.5, fill:'#ffcf7d' }, b); for (let i = 0; i < 3; i++) mk('rect', { x:-20 + i * 14.6, y:-78, width:11, height:9, rx:1.5, fill:'#ffcf7d' }, b); mk('path', { d:'M0 -108 V-146 M-12 -128 H12', stroke:'#f3e6c8', 'stroke-width':2.4 }, b); mk('circle', { cx:0, cy:-147, r:3.4, fill:'#fff' }, b); mk('circle', { cx:0, cy:-147, r:17, fill:`url(#${id}g)` }, b); for (let i = 0; i < 7; i++) mk('circle', { cx:-42 + i * 14, cy:-24, r:2.7, fill:'#27406f' }, b); mk('path', { d:'M-70 13 Q-34 4 0 16 Q34 4 70 13 Q38 27 0 21 Q-38 27 -70 13 Z', fill:'#cfdbe8', opacity:.75 }, b);
    all.push(b.animate([{ transform:'rotate(-.9deg) translateY(0)' }, { transform:'rotate(.9deg) translateY(1.5px)' }, { transform:'rotate(-.9deg) translateY(0)' }], { duration:3600, iterations:Infinity, easing:'ease-in-out' }));
    const at = (k, y = 0) => `translate(450px,${(HZ + 62 * k + y).toFixed(1)}px) scale(${k.toFixed(3)})`, ks = [...[...Array(12)].map((_, i) => { const t = T.ship + i * .4; return [t, 1.06 * Math.exp((T.cross - t) * .17), 330 * (1 - inv(0, 1.9, t - T.ship)) ** 2]; }), [12, .8], [13.6, .56], [15.6, .35], [18.4, .18], [20.4, .12]]; go(g, 'transform', ks.map(([t, k, y]) => [t, at(k, y)])); g.style.transformOrigin = '0 0'; go(g, 'opacity', front ? [[0, 0, 'steps(1,end)'], [T.ship, 1, 'steps(1,end)'], [T.cross, 0]] : [[0, 0, 'steps(1,end)'], [T.cross, 1], [18.4, 1], [20.4, 0]]); };
  const refl = mk('g', { 'clip-path':`url(#${id}c)` }, svg), rm = mk('g', { mask:`url(#${id}m)` }, refl), rf = mk('g', { transform:`translate(0 ${HZ * 2 + 34}) scale(1 -1)` }, rm); bridge(rf); mk('path', { d:`M438 ${HZ} H462 L480 440 H420 Z`, fill:'#fbeccb', opacity:.7 }, rm);
  const wake = mk('path', { d:`M450 ${HZ + 2} L388 420 H512 Z`, fill:'#cfdbe8' }, svg); go(wake, 'opacity', [[8, 0], [11, .2], [16, .12], [20, 0]]);
  ship(svg, false); bridge(svg); cars(svg); ship(svg, true);
  // 拡大窓：橋脚の中の歯車とおもりを、同じ動きのまま大きく見せる
  { const [lx, ly, lr] = nar ? [222, 366, 80] : [112, 300, 92], z = lr / 60, cp = mk('clipPath', { id:id + 'l' }, df); mk('circle', { cx:lx, cy:ly, r:lr }, cp); mk('path', { d:nar ? 'M200 266 L150 332 M307 302 L302 358' : 'M200 222 L176 246 M250 304 L190 348', stroke:'#f3e6c8', 'stroke-width':1.6, opacity:.75 }, svg); mk('circle', { cx:lx, cy:ly, r:lr, fill:'#1d3059' }, svg); const w = mk('g', { 'clip-path':`url(#${id}l)` }, svg); bridge(mk('g', { transform:`translate(${lx} ${ly}) scale(${z.toFixed(3)}) translate(-256 ${-(RY + 42)})` }, w), [1]); mk('circle', { cx:lx, cy:ly, r:lr, fill:'none', stroke:'#f3e6c8', 'stroke-width':3 }, svg); }
  // 準備の順番：いま動いている物の名前が、左から順に光る
  { const fs = nar ? 17.5 : 13.5, names = [['信号', T.red, T.free], ['遮断機', T.bar, T.free - .9], ['止め金', T.lock, T.shut + .5], ['橋', T.up, T.shut]]; let x = nar ? 130 : 26; const y = nar ? 24 : 36; names.forEach(([n, a, b], i) => { if (i){ const s = mk('text', { x, y, 'font-size':fs, fill:'#8fa0cc' }, svg); s.textContent = '›'; x += fs * .85; } for (const [c, on] of [['#a9b7dc', 0], ['#ffd58a', 1]]){ const e = mk('text', { x, y, 'font-size':fs, 'font-weight':700, 'font-family':'system-ui, sans-serif', fill:c }, svg); e.textContent = n; if (on) go(e, 'opacity', [[0, 0], [a, 0], [a + .25, 1], [b, 1], [b + .4, 0]]); } x += fs * (n.length + .35); }); }
  box.append(svg); el.append(box);
  if (MX.still()){ let on = false; all.forEach(a => { a.pause(); a.currentTime = 11400; }); const b = document.createElement('button'); b.type = 'button'; b.className = 'mx-play'; b.textContent = '▶ 動かす'; b.onclick = () => { on = !on; all.forEach(a => on ? a.play() : a.pause()); b.textContent = on ? '❚❚ 止める' : '▶ 動かす'; }; box.append(b); }
  return () => all.forEach(a => a.cancel());
}

/* ------------------------------------------------ 10. 振動ローラー：点の集まりが、通るたびに締まる */
function roller(el){ return MX.view2(el, (S) => {
  const g = S.g, BG = '#e4e2d6', INK = '#1c1f1d', LIME = '#c8e23c', HH = 400, BOT = 330, LO = 92, HI = 66, R = 57, WB = 184, DUR = 17.2, X0 = -190, X1 = 610, NX = 100, r = rng(3);
  const K = new Float32Array(NX + 1), kx = (x) => clamp((x - X0) / (X1 - X0)) * NX, at = (x) => { const f = kx(x), i = Math.min(NX - 1, Math.floor(f)); return lerp(K[i], K[i + 1], f - i); }, hgt = (k) => lerp(LO, HI, k);
  // 点：横位置・層の中の高さ(0〜1)・ばらつき。締まると、ばらつきが減って整列に近づく
  const dots = []; for (let j = 0; j < 10; j++) for (let i = 0; i < 74; i++) dots.push({ x:X0 + (i + (j % 2) * .5) * 10.9, v:(j + .5) / 10, jx:(r() - .5) * 11, jy:(r() - .5) * 13, s:1.9 + r() * 1.9, d:r() });
  let x = -188, v = 0, spin = 0, ph = 0, amp = 0, yA = 0, yB = 0; const body = new Spring(0, 1.1, .3), sink = new Spring(0, 2.4, .5);
  // 4回通る：1回目は振動なし、2〜3回目は振動あり、4回目は仕上げ。その後、上に次の層をまく
  const path = [[0, -188], [3.4, 316, (k) => 1 - Math.pow(1 - k, 1.7)], [3.7, 316], [6.9, 104, ease.inOutSine], [7.2, 104], [10.4, 316, ease.inOutSine], [10.7, 316], [14.2, -230, ease.inOutSine], [DUR, -230]], vib = [[3.7, 0], [4.3, 1], [6.5, 1], [6.9, 0], [7.2, 0], [7.8, 1], [10, 1], [10.4, 0]];
  // 見本の始まりは、1回目の通りかけ（機械がもう画面の中にいる）。1.5秒ぶんを先に計算しておく
  const SKIP = 1.5; let warm = false;
  const step = (dt, u) => { if (u < dt * 1.5) K.fill(0); const x0 = x; x = track(path, u); v = clamp((x - x0) / dt, -400, 400); if (Math.abs(x - x0) > 25) v = 0; spin += v * dt / R; amp = track(vib, u, ease.linear); ph += dt * TAU * 11 * amp; body.to = clamp(-v * .006, -1.2, 1.2); body.step(dt);
    for (const c of [x - WB / 2, x + WB / 2]) for (let i = 0; i <= NX; i++){ const px = lerp(X0, X1, i / NX), d = Math.abs(px - c); if (d < 15) K[i] = Math.min(1, K[i] + dt * Math.abs(v) / 100 * (amp > .3 ? 1.15 : .5) * (1 - K[i] * .72)); }
    if (u > 14.4) for (let i = 0; i <= NX; i++) K[i] = damp(K[i], 1, 2.4, dt); };   // 上に次の層が乗ると、端まで落ち着く
  const pre = () => { if (warm) return; warm = true; for (let q = 0; q < SKIP - 1e-6; q += 1 / 60) step(1 / 60, q); };
  S.sim = (dt, t) => { if (!(dt > 0)) return; pre(); step(dt, (t + SKIP) % DUR); };
  // ころの高さ：真下のいちばん低い所に、いつも乗っている。震える分だけ、土に食い込む
  const drumY = (c) => { let h = 1e9; for (let d = -15; d <= 15; d += 3) h = Math.min(h, hgt(at(c + d))); return BOT - h - R; };
  const drum = (cx, cy, s) => { disc(g, INK, cx, cy, R); disc(g, '#6f756c', cx, cy, R - 5); disc(g, '#a9aea2', cx, cy, R - 9); g.save(); g.translate(cx, cy); g.save(); g.rotate(spin * s); for (let i = 0; i < 6; i++){ g.rotate(TAU / 6); rr(g, '#6f756c', -4, -R + 12, 8, 17, 2); } g.restore();
    disc(g, BG, 0, 0, 25); g.save(); g.rotate(ph); for (let i = 3; i > 0; i--){ g.save(); g.rotate(-i * .5 * amp); g.globalAlpha = .16; g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 21, -.95, .95); g.lineTo(0, 0); g.fill(); g.restore(); } g.fillStyle = amp > .3 ? LIME : INK; g.beginPath(); g.arc(0, 0, 21, -.95, .95); g.lineTo(0, 0); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(); g.restore(); disc(g, INK, 0, 0, 6); g.restore(); };
  // 空の点描と、締め終わった層は、最初に1回だけ描く
  const sky = layer(S, (g) => { g.fillStyle = BG; g.fillRect(0, 0, S.w, S.h); const F = fit2(S, 500, HH, 210, 0, g); for (let i = -18; i < 38; i++) for (let j = -6; j < 12; j++){ const X = i * 15 + (j % 2) * 7.5 + 20, Y = 30 + j * 15, d = Math.hypot(X - 300, Y - 112), q = clamp(1 - d / 92); if (X > F.l - 9 && X < F.r + 9) disc(g, q > 0 ? '#c9c7b8' : '#d6d4c7', X, Y, q > 0 ? 1.4 + q * 5.6 : 1.3); } });
  const OH = 214, old = (() => { const c = document.createElement('canvas'), q = Math.min(3, S.dpr * 1.2); c.width = (X1 - X0) * q; c.height = OH * q; const g = c.getContext('2d'); g.scale(q, q); g.translate(-X0, 0); g.fillStyle = INK; g.fillRect(X0, 0, X1 - X0, OH); for (let L = 0; L < 3; L++) for (const p of dots) disc(g, L ? '#474d47' : '#5d645c', p.x + p.jx * .3, 8 + L * HI + (1 - p.v) * (HI - 8) + p.jy * .16, p.s * 1.12); return c; })();
  const mixc = (a, b, k) => 'rgb(' + a.map((v, i) => Math.round(lerp(v, b[i], k))).join() + ')', gy = (a) => [lerp(150, 28, a), lerp(146, 31, a), lerp(128, 29, a)], GREY = [...Array(12)].map((_, i) => mixc(gy(i / 11), [0, 0, 0], 0)), GLOW = [0, 1, 2, 3].map(i => [...Array(8)].map((_, j) => mixc(gy(i / 3), [150, 196, 0], .35 + j / 7 * .65))), ink = dotsOf();
  S.frame = (dt, t) => {
    pre(); const u = (t + SKIP) % DUR; sky(); const F = fit2(S, 500, HH, 210), next = heavy(inv(14.4, 16.9, u)), down = HI * next, cs = [x - WB / 2, x + WB / 2], vibY = (1 + Math.cos(ph)) * 2.6 * amp, yc = cs.map(c => drumY(c) + vibY);
    // 締め終わった下の層（沈んでいく）
    g.save(); g.translate(0, down); g.drawImage(old, X0, BOT, X1 - X0, OH); g.restore();
    // いまの層。力の届いている点だけ、大きさは変えずに黄緑にする。深いほど薄い。振動中は届く範囲が深く広くなり、明るい帯が下へ走る
    const on = x > -229 ? 1 : 0, wide = 17 + 6 * amp, deep = 34 + 34 * amp, topY = yc.map(y => y + R);
    // 土の上の面：締まった高さ。ただし、ころの下では、ころの丸みに押されてへこむ（すき間ができない）
    const top = (X) => { let y = BOT - hgt(at(X)); if (on) for (let i = 0; i < 2; i++){ const d = X - cs[i]; if (d > -R && d < R) y = Math.max(y, yc[i] + Math.sqrt(R * R - d * d)); } return Math.min(y, BOT - 40); };
    const bed = (f) => { g.fillStyle = '#d2cebd'; g.beginPath(); g.moveTo(F.l - 4, BOT + down); for (let X = F.l - 4; X <= F.r + 4; X += 4) g.lineTo(X, f(X) + down); g.lineTo(F.r + 4, BOT + down); g.fill(); }; bed(top); if (u > 14.4){ g.globalAlpha = inv(15.6, 17, u); bed((X) => BOT - HI - LO); g.globalAlpha = 1; }
    for (const p of dots){ if (p.x < F.l - 12 || p.x > F.r + 12) continue; const k = at(p.x), X = p.x + p.jx * (1 - k * .72), tp = top(X), h = BOT - tp, y0 = Math.max(tp + p.s + .6, BOT - (p.v - .05) / .9 * (h - 7) - 3.5 + p.jy * (.62 - k * .46)); let pr = 0, dep = 0; if (on) for (let i = 0; i < 2; i++){ const d = Math.max(0, y0 - topY[i]), dx = (X - cs[i]) / (wide + d * .5); if (dx > -2.2 && dx < 2.2){ const q = Math.exp(-dx * dx) * Math.exp(-d / deep * .9); if (q > pr){ pr = q; dep = d; } } }
      const beat = amp * (.5 + .5 * Math.cos(ph - dep * .16)), lit = clamp(pr * 1.5 - .16) * (1 - .55 * amp + .75 * beat), wob = amp * pr * Math.sin(ph - dep * .1) * 1.2 * inv(0, 12, dep), a = lerp(.35, 1, k); ink.add(lit > .06 ? GLOW[Math.round(a * 3)][Math.min(7, Math.floor(clamp(lit) * 7.99))] : GREY[Math.round(a * 11)], X, y0 + wob + down, p.s); } ink.paint(g);
    // 次の層が左から右へまかれる
    if (u > 14.3){ const q = u - 14.4; for (const p of dots){ const d = q - (p.x - F.l) / (F.r - F.l) * 1.35 - (1 - p.v) * -.35 - .1; if (d <= 0 || p.x < F.l - 9 || p.x > F.r + 9) continue; const f = Math.min(1, d / .55); ink.add(GREY[4], p.x + p.jx, BOT + down - HI + Math.max(p.s + .6 - LO, -(p.v - .05) / .9 * (LO - 7) - 3.5 + p.jy * .62) - (1 - f * f) * 240, p.s); } ink.paint(g); }
    // ローラー本体。ころは細かくふるえ、ゴムで支えた車体はほとんどふるえない
    if (x < -229) return; const yb = cs.map(drumY), my = (yb[0] + yb[1]) / 2, tl = Math.atan2(yb[1] - yb[0], WB) + body.x * .012;
    for (const [i, c] of cs.entries()){ if (amp > .05){ g.strokeStyle = INK; g.lineWidth = 2; for (const s of [-1, 1]) for (let j = 0; j < 2; j++){ const q = .5 + .5 * Math.cos(ph - j * 1.6); g.globalAlpha = amp * q; const a = s < 0 ? PI : 0; g.beginPath(); g.arc(c, yc[i], R + 6 + j * 6, a - .3, a + .3); g.stroke(); } g.globalAlpha = 1; } drum(c, yc[i], 1); }
    g.save(); g.translate(x, my); g.rotate(tl); fillP(g, INK, [[-WB / 2 - 9, -5], [-WB / 2 + 9, -5], [-WB / 2 + 18, -62], [-WB / 2 - 14, -62]]); fillP(g, INK, [[WB / 2 - 9, -5], [WB / 2 + 9, -5], [WB / 2 + 14, -62], [WB / 2 - 18, -62]]);
    rr(g, INK, -WB / 2 - 40, -88, WB + 80, 32, 7); rr(g, LIME, -WB / 2 - 36, -84, WB + 72, 20, 4); g.fillStyle = INK; for (let i = 0; i < 5; i++) g.fillRect(WB / 2 - 22 + i * 9, -80, 4, 12); rr(g, INK, -28, -58, 56, 46, 5); rr(g, BG, -20, -50, 40, 7, 2); rr(g, BG, -20, -38, 40, 7, 2);
    g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-34, -148, 70, 62); rr(g, INK, -46, -154, 94, 10, 4); rr(g, INK, -14, -112, 30, 8, 3); rr(g, INK, -18, -128, 8, 24, 3); disc(g, INK, 0, -136, 7.5); rr(g, INK, -8, -128, 17, 22, 6); line(g, INK, 4.5, [4, -122], [18, -112], [24, -114]); line(g, INK, 3, [28, -88], [23, -118]); g.restore();
  };
}, { label:'ローラーが往復するたびに、ばらばらの点が締まって薄い層になる', still:7.5, cls:'mx-m-build-h30' }); }

TABS.push({ id:'build', label:'建設機械', icon:'⚙',
  intro:'重い物を動かす機械の動きです。どれも<b>ゆっくり動き出し、止まるときに反動が出て、土や荷があとから付いてきます</b>。「重みのある動きにして」と頼みたいときは、ここの機械の名前と数値をそのまま使ってください。',
  sections:[
{ title:'掘る', layout:'cards lg', note:'3Dの見本はドラッグで向きを変えられます。', items:[
{ name:'油圧ショベルの掘る・回す・落とす', en:'Excavator dig cycle', wide:true, h:400, init:excavator,
  desc:'刃先が地面を引っかき、すくった土を抱えて旋回し、横の山へ落とします。3回くり返すうちに、<b>穴はだんだん深く、山はだんだん高く</b>なります。<b>先に決めるのは刃先の通り道</b>で、太い腕・細い腕・油圧の筒の長さは、そこから逆算しています。段階のある操作や、「取る→運ぶ→置く」を見せる場面に向きます。',
  tags:['重さ', '油圧', '逆運動学', '3D', 'くり返し', '断面'],
  recipe:[['1周', '10秒（掘る 1〜3.9秒／持ち上げて旋回 4.3〜6.25秒／落とす 6.3〜7.15秒／戻る 7.35〜9.35秒）。3周で1組'], ['掘る深さ', '1回目 0.62倍 → 2回目 0.82倍 → 3回目 1倍。3回目のあと、土が戻って最初の形になる'], ['旋回', '約70度。動き出しと止まりは 6t⁵−15t⁴+10t³ で、どちらもゆっくり'], ['腕の長さの比', '太い腕 2.5：細い腕 1.45：バケット 0.95'], ['車体の反動', 'ばね（1秒に1.15回、減衰 0.22）。旋回の加速と逆向きに揺れる'], ['土', '落ちる土は190粒まで。重力 9.8 で落ち、山の斜面を転がる']],
  reduce:'刃先が土に入った瞬間（2.6秒）の1枚で止まります。',
  prompt:`three.js で、油圧ショベルが土を掘って横に積む、1回10秒、3回で1組の3D見本を作ってください。
【舞台】模型のように四角く切り取った地面（表面はこげ茶、下は黄土色、いちばん下は灰茶）。手前の面は断面にして、掘った穴が見えるようにする。背景は淡い青灰から生成り。車体は黄色 #e2a01c、足まわりは黒に近い灰、バケットは明るい鋼色、油圧の棒は磨いた銀色。土はバケットから山盛りにはみ出させる。
【動きの順】0〜1秒 バケットを下ろす → 1〜3.4秒 刃先を深さ0.6まで入れて手前へ引く → 3.4〜4.3秒 バケットを抱え込んで持ち上げる → 4.3〜6.25秒 約70度旋回 → 6.3〜7.2秒 バケットを開いて土を落とす → 7.4〜9.4秒 空で戻る。
【しくみ】刃先の通過点とバケットの角度を先に決め、点と点はなめらかな曲線でつなぐ（点ごとに止めない）。太い腕と細い腕の角度は2本の骨の逆運動学で求める。油圧シリンダーは両端の点を結んで長さを変える。地面は高さの表を持ち、刃先が通った所だけ低くする。掘った跡は次の回まで残し、深さを0.62倍・0.82倍・1倍と増やす。山も同じように3回で高くし、最後の戻りの間に、穴と山をゆっくり元へ戻す。
【重さ】旋回は 6t⁵−15t⁴+10t³ で動き出しも止まりもゆっくり。車体は旋回の加速と逆向きに、弱いばねで少し揺らす。土の粒は本物の重力で落とし、山の斜面を転がす。
【軽くする】動かない部品は1つの形にまとめる。土の色は、点ごとに計算せずシェーダーで付ける。
動きを減らす設定では、刃先が土に入った場面で止めてください。`,
  code:`// 刃先(tx,ty)とバケットの向き c を先に決め、腕の角度は逆算する
const [tx, ty, c] = loopPath(path, 10, t);
const px = tx - Math.sin(c) * 0.95, py = ty + Math.cos(c) * 0.95;   // バケットの付け根
const D = Math.hypot(px - bx, py - by), base = Math.atan2(py - by, px - bx);
const a = base + Math.acos((L1*L1 + D*D - L2*L2) / (2 * L1 * D));   // 太い腕の角度
const jx = bx + Math.cos(a) * L1, jy = by + Math.sin(a) * L1;       // ひじ
const b = Math.atan2(py - jy, px - jx);                             // 細い腕の角度
boom.rotation.z = a; arm.rotation.z = b; bucket.rotation.z = c;` },
{ name:'シールド掘進機の掘る・組む', en:'Tunnel boring shield', wide:true, h:440, init:shield,
  desc:'街の下で、大きな円い面板がゆっくり回って進みます。1輪ぶん進むと止まり、後ろで<b>黄色い壁の板を1枚ずつ回してはめ、最後に朱色の細い1枚を差し込んで輪を閉じます</b>。手前の半分を切り取っているので、機械の中と、組み上がる輪がそのまま見えます。「進む→組み立てる」を交互にくり返す処理や、長い作業の進み具合を見せる絵に向きます。',
  tags:['重さ', '断面', '3D', '組み立て', '順番', 'くり返し'],
  recipe:[['1周', '16秒（掘る 0.2〜7秒／組む 7.9〜15.2秒）'], ['面板', '毎秒 0.95 ラジアン（1周 約6.6秒）。1.4秒かけて回り始め、1.5秒かけて止まる'], ['1輪', '大きい板5枚＋くさび形1枚。1枚 1.18秒'], ['板のはめ方', '角度を合わせてから外へ押し付け、少しだけ行き過ぎて戻る'], ['板の色', '組んでいる間だけ黄 #ffb021（くさびは朱 #f2622a）。14.7〜15.9秒で、組み終わった輪と同じコンクリートの色に戻る'], ['ジャッキ', '16本。はめる所の分だけ先に縮める']],
  reduce:'壁の板を組んでいる途中（11.2秒）の1枚で止まります。',
  prompt:`three.js で、地下鉄のトンネルを掘るシールド掘進機の断面を、16秒でくり返す3D見本にしてください。
【舞台】四角く切り取った地面を斜め前から見る。手前の半分を縦に切り取り、機械・壁の輪・ジャッキの中を全部見せる。組み立て中の1輪だけは丸ごと残し、次に掘り始めたら、その輪の手前もすっと消す。面板の腕は1本だけオレンジにして、回っているのが分かるようにする。地面はこげ茶・黄土・赤茶・灰の層で、小石が混じる。上には小さな家が並ぶ。機械は濃い灰青と生成り、動く所だけオレンジ #f08a24。面板の前には、まだ掘っていない土を残す。
【掘る 0〜7秒】直径いっぱいの円い面板（8本の腕と、小さな刃）が1.4秒かけて回り始め、1周6.6秒で回る。機械は画面の同じ所に置き、地面・家・組み終わったトンネルのほうを後ろへ流す。ぐるりと並んだ16本のジャッキが、輪を後ろへ押して伸びる。
【組む 8〜15秒】面板が止まる。壁の板の所のジャッキだけを縮め、中の腕が板を1枚運んで角度を合わせ、外へ押し付ける。下から順に5枚、最後に朱色の細いくさび形を、奥行き方向に差し込んで輪を閉じる。1枚1.2秒。組んでいる板だけ明るい黄色 #ffb021 にして目立たせ、輪が閉じたらコンクリートの色へ戻す。
【重さ】進む速さは 6t⁵−15t⁴+10t³。はめる瞬間だけ、少し行き過ぎて戻す。掘った土の粒を面板の前からこぼし、台の上に積もらせる。
1周の終わりと始まりで、輪1つ分ずれた同じ絵になるようにして、つなぎ目を見せないでください。`,
  code:`const u = t % 16, A = heavy(inv(0.2, 7, u));      // 1輪ぶん進んだ割合
ground.offset = (Math.floor(t / 16) + A) * ringWidth;   // 機械ではなく地面を流す
rings.forEach((r, j) => r.position.x = x0 - A * ringWidth - j * ringWidth);
order.forEach((piece, n) => {                      // 下から順に、最後にくさび
  const k = inv(8 + n * 1.18, 8 + (n + 1) * 1.18, u);
  piece.angle  = k < 0.62 ? armAngle : piece.slot;       // まず角度を合わせて
  piece.radius = R - 0.42 * (1 - outBack(inv(0.62, 1, k)));  // 外へ押し付ける
});` },
] },
{ title:'落とす・打つ・砕く・締める', layout:'cards lg', note:'重さそのものを仕事に使う機械です。', items:[
{ name:'ダンプの荷台から土が滑る', en:'Dump truck avalanche', h:420, init:dump,
  desc:'荷台が上がっても、はじめ土は動きません。<b>ある角度をこえた所で、まとめて崩れ落ちます</b>。226個の粒が押し合い、こすれ合う力を計算しているので、崩れ方は毎回少し違います。軽くなった後ろのばねが戻る所まで見てください。',
  tags:['重さ', '粒', '物理', '雪崩', '2D', '版画風'],
  recipe:[['1周', '15秒（積む 0.3〜3.6秒／上げる 5〜10.2秒／下ろす 10.6〜13.8秒）'], ['荷台の角度', '最大 約53度（0.93ラジアン）。はじめの1.4秒は圧がたまるまで、ほとんど動かない'], ['粒', '226個、半径 3.2〜5.6。1秒に約70個ずつ積む'], ['摩擦', '粒どうし 1.1、荷台と粒 0.62'], ['車体のばね', '後ろ 1秒に1.5回・減衰 0.2。荷の重さの分だけ沈む'], ['色', '紙 #f4ecd9・藍 #21406b・朱 #ea5440・砂 #e2a63a の重ね刷り']],
  reduce:'土が滑り出したところ（8.6秒）の1枚で止まります。',
  prompt:`2Dキャンバスで、ダンプカーの荷台から土が滑り落ちる見本を作ってください。15秒でくり返します。
【絵】真横から見た断面。生成りの紙に、藍・朱・砂色の3色だけで刷った版画風。網点の丘と、朱の丸い太陽。
【動きの順】上の落とし口が首をふって土を積む（3秒）→ 荷台を0度から53度まで上げる。最初の1.4秒はほとんど動かず、そのあと一定の速さ → 後ろの扉が自分の重さで開き、土が受け口へ滑る → 空の荷台を下ろす。
【しくみ】土は半径3.2〜5.6の円を226個。毎コマ4回に分けて、重力→円どうしの重なりを押し戻す→荷台と地面から押し戻す→すべりを摩擦で止める、の順に計算する。摩擦は「押し戻した量×摩擦の強さ」まで。これで、浅い角度では動かず、急になると一度に崩れる。押し戻した分を「はね返る速さ」にしないこと（土は弾まないので、粒が荷台の外へ飛ばなくなる）。近い粒の組は、1刻みに1回だけ升目で探して使い回す。
【重さ】後ろと前のばねを別々に持ち、荷台に残っている粒の数だけ沈ませる。土が落ちると、後ろが持ち上がって1〜2回揺れる。荷台を押す筒は、太い段から順に伸ばす。
受け口の下は狭くして、山がゆっくり沈むようにしてください。`,
  code:`// 1つの接触：重なり o を押し戻し、すべりを摩擦で止める
p.x += nx * o; p.y += ny * o; q.x -= nx * o; q.y -= ny * o;
const slip = ((p.x - p.px) - (q.x - q.px)) * -ny + ((p.y - p.py) - (q.y - q.py)) * nx;
const max = 1.1 * o;                                  // 摩擦が耐えられる量
const k = Math.abs(slip) < max ? slip : Math.sign(slip) * max;
p.x += ny * k / 2; p.y -= nx * k / 2;                 // 耐えられる間は、びくともしない
q.x -= ny * k / 2; q.y += nx * k / 2;` },
{ name:'杭打ちの一撃と地層の波', en:'Pile driver', h:420, init:pile,
  desc:'重りが落ちて杭の頭に当たり、<b>静かだった地面の線が、明るく光る波になって広がります</b>。やわらかい層では大きく沈み、固い層に届くと少ししか沈まず、重りが高くはね返ります。通知・決定・節目など「1回の手ごたえ」を伝えたいときの手本です。',
  tags:['衝撃', '重さ', '波が広がる', 'リズム', '断面', '2D'],
  recipe:[['打つ間隔', '約1.1〜1.3秒（重りの落ちる高さから決まる）'], ['1回の沈み', '15 → 11 → 7.5 → 3.2（層が固くなるほど小さい）'], ['はね返る高さ', '36 → 42 → 50（固いほど高い）'], ['波', '毎秒170の速さで広がり、離れるほど弱くなり、1.2秒で消える。先頭の線だけ太さ 1.7〜3.6 の明るい色'], ['次の杭へ', '1.9秒で重りを上げ、2.1秒かけて右へ移る']],
  reduce:'打った直後、波が広がっている場面（5.2秒）で止まります。',
  prompt:`2Dキャンバスで、杭打ち機の見本を作ってください。画面の下半分を地面の断面にします。
【絵】空は生成り1色。地面は上から、だいだい・赤茶・こげ茶・紫がかった黒の4層で、それぞれに細い横線を9ピクセルおき（いちばん下の層は6ピクセルおき）に引く。機械は黒、車体と炎だけ朱色 #ff5a2c。打ち終わった杭の上に小鳥が1羽。
【打つ】重りは重力だけで落ちる（毎秒毎秒236）。当たった瞬間に：杭を1段沈める／筒の中を一瞬だけ朱色に光らせる／左右の穴から煙を出す／重りを上向きの速さではね上げる／小鳥を少し跳ばせる。沈みは浅い層で15、次が11、7.5、固い層で3.2。固い層ほど重りを高くはね返す。
【波】当たるたびに、杭の先から丸い波を出す。地面の横線の各点を、杭の先から遠ざかる向きに押して戻す。波の速さは毎秒170、離れるほど弱く、最大のずれは17〜24。ふだんの線はほぼ水平にしておき、波の先頭の線だけ明るく太くする（ほかが静かなほど、一撃が目立つ）。
【くり返し】決まった深さまで打ったら、重りを画面の上へ抜き、地面全体を杭の間隔ぶん左へ流して、次の杭を、ハンマーの下から帯と2本の綱でつって下ろし、同じように打つ。打ち終わった杭が左に並んでいく。`,
  code:`v -= g * dt; h += v * dt;                    // 重りはただ落ちるだけ
if (h <= 0) {                                // 当たった瞬間に、全部をここから起こす
  h = 0; depth += layer.set;                 // 固い層ほど小さい
  v = Math.sqrt(2 * g * layer.bounce);       // 固い層ほど高くはね返る
  waves.push({ x: pileX, y: depth, t: 0 });
}
// 地面の線の1点が、波でどれだけずれるか（r は杭の先からの距離）
const q = (r - wave.t * 170) / 15;
const push = 17 * (1 - q * q) * Math.exp(-q * q / 2) * Math.exp(-r / 130);
line.color = q > -1.1 ? bright : normal;     // 光らせるのは、波の先頭だけ` },
{ name:'圧砕機がかみ砕く', en:'Demolition crusher', h:420, init:crusher,
  desc:'大きなあごが、何もない間は速く閉じ、<b>当たった所から遅く、強くなります</b>。ひびが歯の近くから広がり、限界で一度に割れ、かけらが鉄筋にぶら下がって揺れます。削除や取り消しなど「壊す・片づける」場面の、こらえてから割れる間合いの手本です。',
  tags:['力をためる', '割れる', 'ひび', 'ひも', '2D', '平らな絵'],
  recipe:[['1周', '6.4秒'], ['閉じる速さ', '空の間 0.6秒 → 当たってから 1.7秒かけてつぶす → 0.11秒で割れる'], ['ひび', '歯に近いかけらから順に、1.65秒かけて開く'], ['かけら', '1回に17個。重力 620。約半分は鉄筋に残り、次の梁が開いた口へ入ってくるとき、下あごに払われて鉄筋ごと落ちる'], ['土ぼこり', '割れてから0.22秒あとに、梁の上と下へ14個だけ。濃さは最大 0.5で、割れ目より奥に描く'], ['ふるえ', 'つぶしている間だけ、最大1.5ピクセル']],
  reduce:'割れてかけらが落ち始めた場面（4.15秒）で止まります。',
  prompt:`2Dキャンバスで、解体用の圧砕機（大きなはさみ）がコンクリートの梁をかみ砕く見本を、6.4秒のくり返しで作ってください。
【絵】背景は桃色 #efc3b4 と、その濃い色で描いたビルの窓だけ。はさみは紺 #2f4256、歯は生成り。梁は明るい灰色で小石入り、割れ目の奥は黒に近い紺、鉄筋はさび色 #a5341c。
【間合い】0〜1.0秒 口を開いたまま構える → 1.45〜2.05秒 速く閉じる → 2.05秒 歯が当たり、画面が一度だけ小さく揺れる → 3.75秒まで、細かくふるえながらゆっくりつぶす → 3.86秒 一気に閉じて割れる → はさみは口を開きながら少し下がり、梁を1かみ分左へ流して、開いた口の間へ入れる。
【油圧】腕の上下に、太い筒を1本ずつ付ける。筒の根元は腕の外側、棒の先は、支点より外にあるあごの背中の耳につなぐ。棒が伸びると背中を押し、支点を中心にあごが閉じる。
【割れ方】梁を、横にくり返せるボロノイ図（不ぞろいな多角形）で分けておく。つぶす間、歯に近い多角形から順にすき間を開く。割れた瞬間、それぞれに少しずつ違う速さと回転を付けて落とす。
【残り】上下2本の鉄筋は、点をつないだひもとして計算し、かけらの半分をぶら下げて揺らす。次の区間へ進むとき、開いた下あごが当たる所で鉄筋の根元を放し、かけらと一緒に落とす（かけらだけを宙に残さない）。割れた瞬間は、割れ目とかけらをはっきり見せる。白い土ぼこりは0.22秒遅らせ、梁の上と下の外側へ、薄く（最大0.5）少しだけ。割れ目より奥に描いて、主役を隠さない。
動きを減らす設定では、割れた直後の1枚で止めてください。`,
  code:`// 空のときは速く、当たったら遅く強く、限界で一気に
const jaw = track([[0, .62], [1.0, .66], [1.45, .66],
  [2.05, .30, inQuad],                 // 0.6秒で閉じて、当たる
  [3.75, .13, slowPush],               // 1.7秒こらえる
  [3.86, -.02, outQuad]], u);          // 0.11秒で割れる
// ひびは、歯に近いかけらから順に開く
const open = inv(cell.dist / 78, cell.dist / 78 + 0.35, crack * 1.35);
cell.x += (cell.cx - bite.x) / 60 * open * 5;` },
{ name:'振動ローラーで締め固める', en:'Vibratory roller', h:420, init:roller,
  desc:'同じ所を4回通るたびに、ばらばらの点が詰まって、層が薄く濃くなります。<b>1回目と4回目は重さだけ、2回目と3回目は中の重りを回して震わせます</b>。黄緑の点が、いま力が届いている範囲です。震わせない回は浅い所だけ、<b>震わせる回は層の底まで届きます</b>。保存・圧縮・整理など「くり返すほど整う」ことを見せる絵に向きます。',
  tags:['締まる', '振動', '点描', 'くり返し', '密度', '2D'],
  recipe:[['1周', '17.2秒（4回通る 14.2秒＋次の層をまく 約2.5秒）。機械が画面に入った1.5秒の所から始まる'], ['土との接し方', 'ころの底は、左右15の範囲でいちばん低い所の高さ。ころの丸みより上に出る土は、押し下げて描く'], ['層の厚さ', '92 → いちばん締まって 66'], ['振動', '1秒に11回、上下 ±2.6ピクセル（本物より遅く、大きくしている）'], ['力の届く深さ', '振動なし 34、振動あり 68 で約4割まで弱まる'], ['締まり方', '通るたびに増えるが、締まるほど増えにくくなる'], ['車体', '別のばねで支え、ほとんど震えない']],
  reduce:'3回目に通っている場面（始めから7.5秒）で止まります。',
  prompt:`2Dキャンバスで、振動ローラーが土の層を締め固める見本を、点描だけで作ってください。17秒でくり返します。
【絵】地は明るい灰みの生成り #e4e2d6。土も太陽も、大きさの違う丸い点で描く。土の層には薄い灰茶の地を敷き、上の面をはっきりさせる。折り返しは画面の中で行う。機械は黒、車体の帯と「力が届いている点」だけ黄緑 #c8e23c。前後に同じ大きさの鉄のころが2つ付いた機械を真横から見る。
【動き】左から右へ、右から左へと4回通る。向きを変える前は、ゆっくり減速して止まる。1回目と4回目は振動なし、2回目と3回目は振動あり。
【しくみ】層を横100区間に分け、それぞれに締まり具合 0〜1 を持たせる。ころが真上を通る間だけ増やし、増え方は「1−今の締まり×0.72」倍にして、だんだん増えにくくする。締まるほど、点のばらつきを減らし、層を92から66まで薄くし、色を濃くする。
【振動】ころの中に扇形の重りを描いて回し、ころだけを1秒に11回、上下に2.6ピクセル震わせる。いちばん上に来ても土から離れないよう、その分だけ土に食い込ませる。ころの丸みと重なる土は、丸みに沿って押し下げ、すき間を作らない。車体は震わせない。ころの真下の点は、大きさを変えずに色だけ黄緑へ近づけ、深いほど薄くする。振動なしの回も黄緑にするが、届くのは浅い所だけ。振動ありの回は底まで届かせ、明るい帯が上から下へ走るように、深い点ほど遅らせて明るさと位置を震わせる。
【くり返し】最後に、新しい明るい点が左から順に降って次の層になり、締まった層は下へ沈む。`,
  code:`// ころの真下だけ締まる。締まるほど、増えにくくなる
if (Math.abs(x - drumX) < 15)
  k[i] += dt * speed / 100 * (vibrating ? 1.15 : 0.5) * (1 - k[i] * 0.72);
const height = lerp(92, 66, k[i]);                 // 層が薄くなり
dot.x = dot.home + dot.jitter * (1 - k[i] * 0.72); // ばらつきが減る
drumY = lowestSoilUnderDrum - R + (1 + Math.cos(phase)) * 2.6 * amp;              // 震えるのは、ころだけ
const reach = Math.exp(-depth / (34 + 34 * amp) * 0.9);   // 震わせると、深くまで届く
soilTop = Math.max(soilTop, drumY + Math.sqrt(R*R - (x - drumX) ** 2)); // ころの下は、丸みに沿ってへこむ
dot.color = mix(gray, lime, reach * (1 - 0.55 * amp + 0.75 * amp * (0.5 + 0.5 * Math.cos(phase - depth * 0.16))));` },
] },
{ title:'つる・伸ばす・渡す・混ぜる', layout:'cards lg', note:'長い物・ぶら下がった物・回る物は、先のほうが遅れて動きます。', items:[
{ name:'タワークレーンの荷振れと止め方', en:'Crane payload sway', wide:true, h:460, init:crane,
  desc:'台車を一気に動かすと、荷が遅れて揺れ、止まったあとも揺れ続けます。同じ距離でも、<b>力を半分ずつ、揺れの半分の時間だけずらして2回に分ける</b>と、2つの揺れが打ち消し合ってぴたりと止まります。下の線で、台車の速さと荷の揺れを見比べてください。',
  tags:['振り子', '遅れ', '打ち消す', '比べる', '2D', '切り絵風'],
  recipe:[['台車の動き', '3秒で横へ310（スマホの幅では 約260）。9.6秒ごとに向きを変える。一気に動かしたときは、次に動く前の約2秒だけ揺れを強く止めて、条件をそろえている'], ['荷の周期', '約3.4秒（ロープ7mのとき。見本では重力を 24 にして、本物の約1.6倍の速さで見せている）'], ['2回に分ける', '半分の強さ＋半周期（約1.7秒）あとに残り半分'], ['腕のたわみ', '荷が先へ行くほど大きい。ばね 1秒に0.9回・減衰 0.16'], ['残像', '0.13秒おきに9枚、濃さ 3〜15%']],
  reduce:'荷が遅れて傾いている場面（2.1秒）で止まります。',
  prompt:`2Dキャンバスで、タワークレーンの荷の揺れを見せる見本を作ってください。
【絵】夕方の空（深い青緑から、うすい橙へ）。クレーンは紺に近い黒の切り絵で、腕と塔は三角の骨組み。台車とフックだけ朱色 #e2543a。荷は窓の付いた大きな白いパネル。地面の黒い帯に「台車の速さ」「荷のゆれ」の2本の線を描き続ける。
【しくみ】荷は、動く台車からぶら下がる振り子として計算する：角加速度 = −(g/L)×角度 −(台車の加速度/L) − 0.05×角速度。荷の位置を時間の表で決めない。
【比べる】ボタンは「比べる（①と②を交互に）・一気に・2回に」の3つ：①一気に動かす（なめらかな台形の速さで3秒）。止まったあとも揺れが残る。②2回に分ける（同じ形の半分の強さと、荷の周期の半分だけ遅らせた残り半分を足す）。止まると揺れも消える。周期は 2π√(L/g)。重力 g は 24 にする（ロープ7mで約3.4秒。本物の 9.8 だと約5.3秒になり、次に動くまでの9.6秒に収まりにくい）。ロープの長さをつまみで4〜9mに変えられ、②の遅らせ方も一緒に変わる。
【重さ】荷が先へ行くほど、腕の先を下へたわませる。荷の残像を薄く9枚重ねる。`,
  code:`const g = 24;                                      // 本物は 9.8。見本は速めている
const T = 2 * Math.PI * Math.sqrt(L / g);          // 荷が1往復する時間
const speed = (t) => twoSteps
  ? (move(t) + move(t - T / 2)) / 2                // 半分ずつ、半周期ずらす
  : move(t);                                       // 一気に動かす
const acc = (speed(t) - v) / dt;  v = speed(t);  x += v * dt;
w += (-g / L * angle - acc / L - 0.05 * w) * dt;   // 荷は振り子
angle += w * dt;` },
{ name:'ポンプ車の腕が順にほどける', en:'Concrete pump boom', wide:true, h:420, init:pump,
  desc:'先に4本の脚を横へ張り出して、地面に踏んばります。それから5つに折りたたんだ腕が、<b>根元から1節ずつ、前の節が終わる前に次が動き出して</b>ほどけます。流している間は、1回押すたびに腕が根元から先へ脈打ちます。メニューや道具箱が開く動き、長い物が伸びていく動きの手本です。',
  tags:['順番', '多関節', '脈打つ', '遅れ', '2D', '平らな絵'],
  recipe:[['1周', '21秒（脚を出す 0.1〜1.3秒／ほどく 1.3〜6.2秒／流す 6.7〜12.5秒／たたむ 13.6〜19.6秒／脚をしまう 19.5〜20.7秒）'], ['脚', '横へ張り出すのに0.75秒 → 筒が下りて地面を押すのに0.55秒。車体が4だけ浮く'], ['節の始まり', '1.3／2.4／3.2／3.9／4.7秒。1節 1.5〜2.2秒、先ほど速い'], ['節のばね', '根元 1秒に1.0回 → 先 2.6回。減衰 0.3〜0.2'], ['建物とのすき間', '流している間、腕はいつも屋上の角より60以上高い所を通る'], ['押す間隔', '1.15秒。節ごとに 0.055秒ずつ遅れて伝わる'], ['色', '空 #2c74c9・紺 #12305c・白・黄 #ffc93a']],
  reduce:'腕を伸ばしてコンクリートを流している場面（9.6秒）で止まります。',
  prompt:`2Dキャンバスで、コンクリートポンプ車の見本を作ってください。21秒でくり返します。
【絵】空は青 #2c74c9 の1色、地面は紺、車と腕は白、管と安全の色は黄 #ffc93a。影は薄い水色だけ。左に車、右に建てかけのビル。奥に、空より少し濃い青と明るい青の街の影。
【脚】腕を動かす前に、車の前後・手前と奥の4本の黄色い脚を斜め横へ張り出し（0.1〜0.85秒）、先の筒を下ろして地面を押す（0.75〜1.3秒）。押した分だけ車体が少し浮く。長い腕を伸ばす機械は、脚がないと倒れる。腕をたたみ終わったら、逆の順でしまう。
【ほどく】5節の腕（長さの比 138:126:114:104:72）は、車の上でぴったり重なっている。根元の節から順に、1.3・2.4・3.2・3.9・4.7秒に動き出し、それぞれ1.5〜2.2秒かけて開く。前の節が止まる前に次を始める。動き出しと止まりは 6t⁵−15t⁴+10t³。
【流す】腕を大きな弓の形にして、先から垂れたホースを屋上に届かせる。人がホースを持って右へ歩く。先端の高さは変えず、腕の曲がり方を計算し直す。届く距離を、腕をいっぱいに伸ばしたときの9割ほどまでにして、いつも弓の形を保ち、屋上の角より60以上高い所を通す（腕が建物に当たらない）。1.15秒ごとに、管の中を黄色いふくらみが根元から先へ走り、各節が0.055秒ずつ遅れて小さく揺れる。先の節ほど大きく揺らす。コンクリートは落ちた所に盛り上がり、ゆっくり平らになる。
【たたむ】腕を高い弓に戻してから、先の節から順にたたむ。その間に、建物が1階ぶん下がり、上に新しい床が残る（くり返すたびに1階ずつ建つ）。`,
  code:`const legs = heavy(inv(0.1, 0.85, t)), jack = heavy(inv(0.75, 1.3, t));   // 先に踏んばる
const start = [1.3, 2.4, 3.2, 3.9, 4.7], end = [3.5, 4.3, 5.0, 5.6, 6.2];
joints.forEach((j, i) => {
  const k = heavy(inv(start[i], end[i], t));       // 前が終わる前に、次が動き出す
  j.target = lerp(foldAngle[i], reachAngle[i], k);
  j.v += (w2[i] * (j.target - j.x) - damp[i] * j.v) * dt;  // 節ごとのばね
  j.x += j.v * dt;
});
// 1回押すごとに、反動が根元から先へ遅れて伝わる
if (stroke) joints.forEach((j, i) => after(i * 0.055, () => j.v -= kick[i]));` },
{ name:'跳ね橋が開いて船が通る', en:'Bascule bridge', wide:true, h:420, init:bascule,
  desc:'信号が赤になり、遮断機が下り、止め金が抜けて、ようやく橋が動きます。橋脚の中で<b>短い側のおもりが沈むと、長い側の道が軽々と上がる</b>しくみを、丸い拡大窓で大きく見せています。切り替えの前に「準備の順番」を見せたいとき、画面の幕開けに使えます。SVG と Web Animations だけで作っています。',
  tags:['つり合い', '順番', '左右対称', 'SVG', '夜景', '幕開け'],
  recipe:[['1周', '22秒'], ['順番', '1.0秒 赤信号 → 1.9秒 遮断機 → 3.4秒 止め金 → 4.1〜8.6秒 開く → 船 → 12.6〜17.2秒 閉じる → 18.8秒 青信号'], ['開く角度', '74度。はじめに1.6度だけ動いてから、本番の動き'], ['小さい歯車', '橋の 40÷9 ＝ 約4.4倍の角度だけ回る'], ['拡大窓', '橋脚の中を約1.5倍（スマホの幅では約1.3倍）で、同じ時間軸のまま映す。沈みきったおもりも窓の中に残る'], ['順番の文字', '「信号 › 遮断機 › 止め金 › 橋」が、動き始めに0.25秒で光る'], ['船', '6.2秒に手前の下から入り、10.6秒に橋の間を通って、20.4秒に水平線で消える'], ['閉じる最後', '3度手前で遅くなり、着いたあと0.7度だけはねる']],
  reduce:'橋が開き、船が沖へ出ていく場面（11.4秒）で止まります。',
  prompt:`SVG と el.animate()（Web Animations）で、夜の跳ね橋の見本を作ってください。22秒でくり返します。左右対称のポスターのような正面の絵です。
【絵】空は濃紺から、水平線の近くだけ薄紫。真ん中に丸い月。橋の動く部分は朱色 #d84b3c、道と手すりは生成り、街灯は暖かい黄色。橋脚に窓を開け、中のおもりと歯車を見せる。左下の水面に丸い拡大窓を置き、同じ橋脚を約1.5倍で、同じ動きのまま映す。おもりが沈みきった所まで窓に入る広さにする。左上に「信号 › 遮断機 › 止め金 › 橋」と小さく書き、動く順に光らせる。水面に、橋をさかさにして薄く映し、横じまのマスクで揺らす。
【順番】1秒 信号が赤（点滅は1秒に1回） → 1.9秒 遮断機が下りて少しはねる → 車が並んで止まる → 3.4秒 中央の止め金が抜ける → 4.1〜8.6秒 左右の橋が74度まで上がる → 画面の下から船が入り（大きさは橋の間を通るときの約2倍まで。橋を隠さない）、開いた間を通って、水平線へ小さくなる → 12.6〜17.2秒 橋が閉じる → 止め金・遮断機・信号の順に戻る → 車が動き出す。
【重さ】橋は支点を中心に回し、反対側に重いおもりを付ける。先に1.6度だけ動かして間を置き、cubic-bezier(.6,0,.3,1) で開く。閉じるときは3度手前で遅くし、着いたら0.7度だけはねる。小さい歯車は、橋の角度の4.4倍だけ逆に回す。
【狭い画面】横幅600未満では、全体を縮めない。左の橋（車・信号・遮断機・塔・おもり・道の先まで）だけに寄り、拡大窓はその下に置く。船は右側を通る。
動きを減らす設定では、橋が開いた場面で止め、「動かす」ボタンを置いてください。`,
  code:`// 1本の時間軸（22秒）に、秒で書いた表を割り当てる
const go = (el, prop, keys) => el.animate(
  keys.map(([sec, value, easing]) => ({ offset: sec / 22, [prop]: value, easing })),
  { duration: 22000, iterations: Infinity });
go(leaf, 'transform', [[0, 'rotate(0deg)'], [3.6, 'rotate(0deg)', 'ease-out'],
  [4.1, 'rotate(-1.6deg)', 'cubic-bezier(.6,0,.3,1)'],   // まず少しだけ浮く
  [8.6, 'rotate(-74deg)'], [12.6, 'rotate(-72.8deg)', 'cubic-bezier(.55,0,.35,1)'],
  [16.3, 'rotate(-3deg)', 'cubic-bezier(.4,0,.8,.6)'],   // 着く手前で絞る
  [17.2, 'rotate(0deg)'], [22, 'rotate(0deg)']]);` },
{ name:'ミキサー車のらせん羽根', en:'Mixer drum spiral', wide:true, h:400, init:mixer,
  desc:'回るドラムを縦に切って、中を見せています。<b>同じらせんの羽根が、ある向きに回れば生コンを奥へ送り、逆に回れば後ろの口へ押し出します</b>。切り口に見える朱色の羽根が、横へ進む向きに注目してください。向きを変える前に必ず一度止まるのが、重さの出る所です。読み込みと書き出し、進むと戻るなど、逆向きの2つの動きを1つの形で見せられます。',
  tags:['らせん', '逆回転', '粒', '断面', '3D', '模型風'],
  recipe:[['1周', '17秒（混ぜる 0〜4.4秒／止まる／出す 6.9〜11.2秒／止まる／入れる 13.2〜16秒）'], ['回る速さ', '混ぜる 1.1、出す −3.4、入れる 3.0 ラジアン毎秒'], ['向きの切り替え', '1.4秒かけて止まり、0.3秒待ってから、0.8秒かけて逆へ'], ['羽根', '2枚。軸の方向 1.18 ごとに1回転、高さ 最大0.5'], ['生コン', '底は水平な1つの面。口へ上がる分は、羽根と羽根の間の「小部屋」ごとに水平な面。断面に石を散らす。色は暖かい灰 #6d655b で、白いとい・緑みの灰の壁と分ける'], ['流れ', '出すとき 毎秒3.6、入れるとき 毎秒4.6。表面のでこぼこと石の粒を同じ速さで走らせる'], ['切り窓', '手前半分のうち、軸の 0.5〜2.7 の間だけ。胴の厚み 0.1 を濃い色 #1f2927 で見せる']],
  reduce:'生コンを後ろから出している場面（9.4秒）で止まります。',
  prompt:`three.js で、コンクリートミキサー車のドラムの中が見える3D見本を、17秒のくり返しで作ってください。
【絵】白い模型のような車を、白い台に置く。背景は落ち着いた緑みの灰色。らせんの羽根と投入口だけ朱色 #e8603c。ドラムは手前半分に大きな窓を切り（回っても、窓の場所は動かさない）、両端は白い胴のまま残す。切り口は胴の厚みが分かる太く濃い縁、内側の壁は暗い灰にして、「器を切って中を見ている」と分かるようにする。生コンは粒の集まりではなく、水平な表面と、石の混じった灰色の断面で描く。ドラムの軸は、後ろが高くなるように約14度傾ける。
【動きの順】ゆっくり回って混ぜる（4秒）→ 1.4秒かけて止まる → 逆向きに回り、羽根が生コンを後ろの口まで階段のように持ち上げ、といを滑って台の穴へ落ちる（4秒）。といは白、生コンは暖かい灰色にして、石の粒と表面のでこぼこを下へ走らせ、流れの向きを見せる。といの溝は手前の上へ向ける→ 止まる → 正しい向きに速く回り、上のじょうごから入れた生コンが奥へ送られる（3秒）。
【しくみ】羽根の角度は「−軸の位置×一定の数」で、ドラムと一緒に回す。生コンは重さで底にとどまるので、回る向きだけで進む向きが決まる。マイナスに回すと、底の羽根は口のほうへ進む。羽根と羽根の間を小部屋と考え、部屋ごとに入っている量を持って、羽根と一緒に動かす。生コンの表面は、ドラムが傾いていても水平に保ち、量が減ると下がって奥に寄る。回っている間は、表面を回る向きに少し傾ける。
【重さ】向きを変えるときは必ず一度止め、0.3秒待つ。
【狭い画面】車全体を縮めず、運転席を画面の外へ出して、ドラム・とい・穴に寄る。`,
  code:`// 羽根の角度 = -軸の位置 * K。底にある生コンは、羽根に押されて軸方向へ進む
const K = 2 * Math.PI / 1.18;                 // 1.18 進むと羽根が1回転
const speed = track([[0, 1.1], [4.4, 1.1], [5.8, 0], [6.1, 0],   // 止まって
  [6.9, -3.4], [11.2, -3.4], [12.2, 0], [12.4, 0],                   // 逆回転で出す
  [13.2, 3], [16, 3], [17, 1.1]], t % 17);
drum.rotation.y += speed * dt;
rooms.forEach(r => r.s += -speed / K * dt);   // 正の回転で奥へ、負の回転で口へ
// 窓は世界の座標で切る（回っても動かない）。3枚の面が重なる所だけを消す
shell.material.clippingPlanes = [frontHalf, afterStart, beforeEnd];
shell.material.clipIntersection = true;` },
] },
] });

VD.annotate(TABS, {
  '油圧ショベルの掘る・回す・落とす':{ source:[['カールスルーエ工科大学の論文', 'https://publikationen.bibliothek.kit.edu/1000162647/151409180']], checked:'2026年12月23日', verify:'「掘る→積んで旋回→落とす→空で旋回」の4つに分ける考え方：カールスルーエ工科大学の論文。秒数と角度は、見本用に決めた値です。' },
  'シールド掘進機の掘る・組む':{ source:[['特許 JP2002201893A', 'https://patents.google.com/patent/JP2002201893A/ja'], ['日本建設機械施工協会の機関誌', 'https://jcmanet.or.jp/bunken/kikanshi/2014/09/054.pdf']], checked:'2026年12月23日', verify:'ジャッキで壁の輪を押して進むしくみ：特許 JP2002201893A。本物の面板はもっと遅く、外径10.8mの機械で毎分0.6回転の例があります（日本建設機械施工協会の機関誌）。' },
  'ダンプの荷台から土が滑る':{ source:[['Trailer/Body Builders', 'https://www.trailer-bodybuilders.com/trailers/hydraulic-systems-trucks-trailers'], ['Engineering ToolBox', 'https://www.engineeringtoolbox.com/dumping-angles-d_1531.html']], checked:'2026年12月23日', verify:'荷台の角度は50〜53度が目安：Trailer/Body Builders。乾いた砂が崩れずにいられる角度は約35度：Engineering ToolBox。' },
  '杭打ちの一撃と地層の波':{ source:[['特許 US3679005A', 'https://patents.google.com/patent/US3679005A/en'], ['vulcanhammer.info', 'https://vulcanhammer.info/diesel/']], checked:'2026年12月23日', verify:'落ちる→押し縮める→当たる→燃えてはね上がる→排気の順：特許 US3679005A。本物の例では毎分40〜60回くらい（vulcanhammer.info のディーゼルハンマーの資料）。' },
  '圧砕機がかみ砕く':{ source:[['メーカーの公式資料', 'https://www.cat.com/en_US/products/new/attachments/multi-processors/multi-processor-with-concrete-cutter-jaws/18564895.html']], checked:'2026年12月23日', verify:'空の間は速く、当たると強くなる弁のしくみと、閉じる時間（1.2秒の例）：メーカーの公式資料。' },
  '振動ローラーで締め固める':{ source:[['テキサス州交通局の手引き', 'https://www.txdot.gov/manuals/mnt/pdm/flexible_pavement_construction/compaction-i1023495/compaction_equipment-i1051687.html']], checked:'2026年12月23日', verify:'中の偏った重りが回って震えるしくみ：テキサス州交通局の手引き。本物の震えは幅が約0.25〜1mm、毎分1600〜3600回が目安で、目では見えない細かさです。' },
  'タワークレーンの荷振れと止め方':{ source:[['ニューヨーク州立大学バッファロー校の解説', 'https://code.eng.buffalo.edu/tdf/papers/acc_tut.pdf']], checked:'2026年12月23日', verify:'指令を半周期ずらして2回に分け、揺れを打ち消す方法（ZV入力整形）：ニューヨーク州立大学バッファロー校の解説。' },
  'ポンプ車の腕が順にほどける':{ source:[['ポンプ車の諸元表', 'https://www.conconow.com/services/concrete-pumping/pumps-belts/concos-putzmeister-56z-pump-specifications/']], checked:'2026年12月23日', verify:'押し出しの回数は最大で毎分21〜31回の例：ポンプ車の諸元表。見本は毎分約52回に速めています。' },
  '跳ね橋が開いて船が通る':{ source:[['タワーブリッジの公式解説', 'https://www.towerbridge.org.uk/stories/how-does-tower-bridge-work']], checked:'2026年12月23日', verify:'おもりとつり合わせ、歯車で動かすしくみ：タワーブリッジの公式解説。見本の橋は架空の形です。' },
  'ミキサー車のらせん羽根':{ source:[['乗りものニュース', 'https://trafficnews.jp/post/95202/2']], checked:'2026年12月23日', verify:'ふだんは毎分約1.5回転、速いときは毎分13回転。出すときは逆に回す：乗りものニュース。見本は速めて見せています。' },
});
})();
