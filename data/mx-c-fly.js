/* 生き物と自然の動き表現集 — 飛ぶ。翼の向き・膜の張り・風の濃さを、しくみから計算して見せる */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, Spring, rng, noise, fbm } = MX, PI = Math.PI, D2R = PI / 180;
const items = {}, FONT = '"Noto Sans JP", system-ui, sans-serif';
const N = (el) => (el.clientWidth ?? el.w) < 600;
const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
const lin = (c) => hex(c).map(v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));   // 頂点の色は、光の計算用の値で渡す
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const smooth = (a, b, v) => { const t = inv(a, b, v); return t * t * (3 - 2 * t); };
// 等間隔でない点を通る、なめらかな曲線（どの列も同じ割合で補間する）。keys:[[位置, 値, 値, …], …]
function curve(keys){
  return (x) => { let i = 0; while (i < keys.length - 2 && x > keys[i + 1][0]) i++;
    const a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1], d = keys[Math.min(keys.length - 1, i + 2)], h = c[0] - b[0], t = clamp((x - b[0]) / h), t2 = t * t, t3 = t2 * t, out = [];
    for (let k = 1; k < b.length; k++){ const m0 = c[0] === a[0] ? 0 : (c[k] - a[k]) / (c[0] - a[0]) * h, m1 = d[0] === b[0] ? 0 : (d[k] - b[k]) / (d[0] - b[0]) * h; out.push((2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c[k] + (t3 - t2) * m1); }
    return out; };
}
// 左上に出す1行だけの言葉
const caption = (S, color) => { const d = document.createElement('div'); d.className = 'mx-c-fly-cap'; d.style.color = color; S.box.append(d); let last = ''; return (s, sub = '') => { const k = s + sub; if (k === last) return; last = k; d.textContent = s; if (sub){ const m = document.createElement('small'); m.textContent = sub; d.append(m); } }; };

/* ---- 3D の下ごしらえ ---- */
// 背骨の線にそって太さを変えた、1枚の皮。rings:[[位置0〜1, x, y, 高さの半径, 幅の半径], …]。paint(u, 角度) → 色
function loft(S, rings, nu, nv, paint, mat, parent){
  const { T } = S, at = curve(rings), P = [], C = [], U = [], I = [];
  for (let i = 0; i <= nu; i++){ const u = i / nu, [x, y, ry, rz] = at(u), a = at(Math.max(0, u - .01)), b = at(Math.min(1, u + .01)), tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1, nx = -ty / L, ny = tx / L;
    for (let j = 0; j <= nv; j++){ const q = j / nv * TAU, c = Math.cos(q), s = Math.sin(q); P.push(x + nx * c * Math.max(.001, ry), y + ny * c * Math.max(.001, ry), s * Math.max(.001, rz)); C.push(...paint(u, c, s)); U.push(u, j / nv); } }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++){ const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  // 輪の継ぎ目の法線をそろえる
  const n = g.attributes.normal; for (let i = 0; i <= nu; i++){ const a = i * (nv + 1), b = a + nv, v = new T.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return S.add(g, mat, parent);
}
// 毎コマ形を変える板（翼・膜）。表と裏で素材を変える。put(fn) で fn(u, v, out) の位置に並べ直す
function sheet(S, nu, nv, front, back, parent){
  const { T } = S, g = new T.BufferGeometry(), N = (nu + 1) * (nv + 1), pos = new T.BufferAttribute(new Float32Array(N * 3), 3), U = [], I = []; pos.setUsage(T.DynamicDrawUsage);
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) U.push(i / nu, 1 - j / nv);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++){ const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  g.setAttribute('position', pos); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const ms = [front, back].filter(Boolean).map(m => { const o = S.add(g, m, parent); o.frustumCulled = false; return o; }), o3 = [0, 0, 0];
  return { g, ms, put(fn){ let k = 0; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++){ fn(i / nu, j / nv, o3); pos.array[k++] = o3[0]; pos.array[k++] = o3[1]; pos.array[k++] = o3[2]; } pos.needsUpdate = true; g.computeVertexNormals(); } };
}
const tex = (T, w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
// うろこのように重なった羽毛（体の模様）
const plumage = (T, nx, ny, deep = .3) => { const t = tex(T, 512, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); const a = w / nx, b = h / ny, r = rng(5); for (let i = nx + 1; i >= -1; i--) for (let j = -1; j <= ny; j++){ const x = i * a, y = (j + (i & 1 ? .5 : 0)) * b, q = g.createRadialGradient(x, y + b / 2, 0, x, y + b / 2, a * 1.5); q.addColorStop(0, '#fff'); q.addColorStop(.72, `rgba(255,255,255,1)`); q.addColorStop(1, `rgba(${200 - r() * 30 | 0},${205 - r() * 30 | 0},${205 - r() * 30 | 0},1)`); g.fillStyle = q; g.beginPath(); g.ellipse(x, y + b / 2, a * 1.45, b * .62, 0, 0, TAU); g.fill(); g.strokeStyle = `rgba(0,0,0,${deep})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y + b / 2, a * 1.45, b * .62, 0, -PI / 2, PI / 2); g.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };

/* ---------- 1. ハチドリ：翼が端で裏返り、8の字を描く（3D） ---------- */
const HUM_T = 2.4, HUM_A = 111 / 2 * D2R;
// 翼の先の動き。p：0〜1で1往復（0〜.5 が前へ、.5〜1 が後ろへ）
const humStroke = (p) => { const a = p * TAU; return { sw:-Math.cos(a) * HUM_A, el:(-Math.sin(2 * a) * 13 + 4) * D2R }; };
// 翼の面の傾き。端の前後で 35度 → 145度 へ裏返る（先ほど少し遅れる）
const humPitch = (p) => { const q = mod(p, 1), w = .13; const k = q < w ? smooth(-w, w, q) : q > 1 - w ? smooth(-w, w, q - 1) : 1 - smooth(.5 - w, .5 + w, q); return lerp(146, 34, k) * D2R; };
items.hummer = (S) => {
  const { T, scene } = S, narrow = S.w < 600, say = caption(S, '#4a1f1c'), bird = S.group(), green = lin('#1c7a4e'), dark = lin('#143f36'), gold = lin('#b9b43c'), pale = lin('#efe4d2'), throat = lin('#d3155f'), bill = lin('#1d1a1c');
  const pl = plumage(T, 64, 40, .12);
  // 体：くちばしの先から尾の付け根まで、1つながりの皮
  const body = loft(S, [[0, 1.9, .885, .008, .008], [.12, 1.45, .825, .02, .022], [.24, 1.0, .74, .032, .036], [.275, .9, .74, .1, .1], [.33, .72, .76, .215, .2], [.4, .5, .72, .25, .235], [.48, .28, .54, .235, .235], [.58, .1, .24, .32, .32], [.7, -.1, -.14, .34, .32], [.84, -.34, -.56, .22, .2], [1, -.6, -.92, .06, .08]], 96, 40, (u, cc, s) => { const c = -cc;
    if (u < .262) return bill; const back = smooth(-.25, .35, c + noise(u * 40, s * 6) * .12), th = smooth(.3, .325, u) * (1 - smooth(.46, .5, u)) * smooth(.35, -.05, c), ring = smooth(.47, .5, u) * (1 - smooth(.54, .6, u));
    let col = mix(pale, mix(green, gold, smooth(.1, .9, c) * .55 * (.5 + .5 * noise(u * 14, s * 3))), back); col = mix(col, dark, smooth(.8, 1, u) * .6); col = mix(col, throat, th); return mix(col, pale, ring * (1 - back) * .6); },
    new T.MeshPhysicalMaterial({ vertexColors:true, map:pl, roughness:.42, metalness:.28, iridescence:.7, iridescenceIOR:1.5, sheen:.4, sheenRoughness:.5 }), bird);
  // 目
  for (const z of [1, -1]){ const e = S.add(new T.SphereGeometry(.046, 20, 14), S.mat('#0b0908', .08, 0), bird); e.position.set(.77, .82, z * .163); const w = S.add(new T.SphereGeometry(.026, 12, 8), S.mat('#f6efe2', .7), bird); w.scale.set(1, .7, .5); w.position.set(.69, .845, z * .176); }
  // 尾羽：扇
  const tail = S.group(bird); tail.position.set(-.5, -.82, 0); tail.rotation.z = -2.12; const tf = [], ts = new T.Shape(); ts.moveTo(0, -.03); ts.quadraticCurveTo(.5, -.13, .74, -.06); ts.quadraticCurveTo(.82, 0, .74, .07); ts.quadraticCurveTo(.5, .12, 0, .03); const tg = new T.ShapeGeometry(ts, 10); tg.rotateX(-PI / 2);
  for (let i = -4; i <= 4; i++){ const f = S.add(tg, S.mat(i % 2 ? '#1b5a45' : '#123c34', .5, .25, { side:T.DoubleSide }), tail); f.position.y = -Math.abs(i) * .006; f.userData.i = i; tf.push(f); }
  // 足は腹にたたむ
  for (const z of [.1, -.1]){ const f = S.cyl(.012, .14, S.mat('#2a2024', .6), 8, bird); f.position.set(.16, -.36, z); f.rotation.z = 1.1; }
  // 翼の模様：10枚の初列風切と短い次列風切
  const wingTex = (a, b, line) => tex(T, 768, 256, (g, w, h) => { const Q = (i, n) => i / n; g.lineJoin = 'round';
    for (let i = 0; i < 16; i++){ const k = i / 15, x0 = w * lerp(.02, .3, Math.min(1, k * 1.4)), x1 = w * (.1 + .9 * Math.pow(k, .82)), y1 = h * lerp(.93, .3, Math.pow(k, 2.4)), wd = lerp(h * .17, h * .13, k); g.beginPath(); g.moveTo(x0, h * .06); g.bezierCurveTo(lerp(x0, x1, .4), h * .1 - wd * .2, lerp(x0, x1, .9), y1 - wd * 1.3, x1, y1); g.bezierCurveTo(x1 - w * .02, y1 + wd * .4, lerp(x0, x1, .6), y1 * .9 + wd * .2, x0 - w * .02, h * .2); g.closePath(); const q = g.createLinearGradient(x0, 0, x1, y1); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fill(); g.strokeStyle = line; g.lineWidth = 2.2; g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(x0, h * .08); g.quadraticCurveTo(lerp(x0, x1, .65), h * .14, x1 - w * .012, y1 - h * .01); g.stroke(); }
    g.fillStyle = a; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * .93, 0); g.quadraticCurveTo(w * .5, h * .2, w * .22, h * .34); g.quadraticCurveTo(w * .08, h * .42, 0, h * .3); g.fill(); });
  const top = wingTex('#2b6a58', '#5d4a55', 'rgba(20,20,26,.55)'), under = wingTex('#e4481a', '#ff9a4e', 'rgba(110,28,10,.6)');
  const mk = (m, side) => new T.MeshStandardMaterial({ map:m, transparent:true, alphaTest:.08, side, roughness:.55, metalness:.08 });
  const lead = (u) => -.1 * u * u * u, chord = curve([[0, .2], [.12, .36], [.35, .4], [.65, .36], [.88, .24], [1, .1]]), L = 1.62;
  const wings = [1, -1].map(z => ({ z, m:sheet(S, 26, 8, mk(top, z > 0 ? T.FrontSide : T.BackSide), mk(under, z > 0 ? T.BackSide : T.FrontSide), scene), arm:S.add(new T.SphereGeometry(.1, 16, 12), S.mat('#2b7a5a', .6, .1), bird) }));
  wings.forEach(w => { w.arm.scale.set(1.5, .9, .8); w.arm.position.set(.12, .36, w.z * .19); });
  const st = 11 * D2R, base = new T.Vector3(), v3 = new T.Vector3();
  const wingPoint = (z, u, v, p, o) => { // p は往復の位置。先ほど遅れる
    const r = u * L, k = humStroke(p - u * .012), a = humPitch(p - .02 - u * .045 - v * .02), sw = k.sw - .05 * u * u * Math.sin(p * TAU) * 1.4, el = k.el;
    const sx = Math.sin(sw) * Math.cos(el), sy = Math.sin(el), sz = Math.cos(sw) * Math.cos(el), fx = Math.cos(sw), fz = -Math.sin(sw), c = chord(u)[0], d = lead(u) + (v - .22) * c, camber = Math.sin(v * PI) * c * .1;
    const dx = -Math.cos(a) * d * fx, dy = -Math.sin(a) * d + camber * Math.abs(Math.cos(a)), dz = -Math.cos(a) * d * fz, X = sx * r + dx, Y = sy * r + dy;
    o[0] = X * Math.cos(st) - Y * Math.sin(st) * -1; o[1] = Y * Math.cos(st) - X * Math.sin(st); o[2] = z * (sz * r + dz); return o; };
  // 翼の先が通った帯（前へ：太い朱、後ろへ：細い茶）
  const RN = 120, rib = wings.map(w => { const g = new T.BufferGeometry(), P = new Float32Array((RN + 1) * 6), C = new Float32Array((RN + 1) * 8), I = []; for (let i = 0; i < RN; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 4)); g.setIndex(I); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors:true, transparent:true, side:T.DoubleSide, depthWrite:false, toneMapped:false })); m.frustumCulled = false; scene.add(m); return { g, P, C, z:w.z }; });
  // 花：筒の先が5つに開く
  const flower = S.group(); flower.position.set(1.62, .82, 0); flower.rotation.set(0, .62, .16); flower.scale.set(.72, .82, .82);
  { const g = new T.BufferGeometry(), P = [], C = [], I = [], NU = 40, NV = 60, prof = curve([[0, 0, .2], [.12, .1, .25], [.3, .5, .235], [.6, 1.15, .15], [1, 1.75, .1]]), c0 = lin('#ffb15a'), c1 = lin('#d8301f'), c2 = lin('#8f1420'); for (let i = 0; i <= NU; i++){ const u = i / NU, [x, r] = prof(u); for (let j = 0; j <= NV; j++){ const a = j / NV * TAU, lobe = Math.pow(Math.abs(Math.cos(a * 2.5)), .55), op = Math.pow(1 - inv(0, .2, u), 2), R = r + op * .34 * lobe, X = x - op * .06 + op * lobe * .16; P.push(X, Math.cos(a) * R, Math.sin(a) * R); C.push(...mix(mix(c0, c1, smooth(0, .3, op * lobe + u * .8)), c2, smooth(.6, 1, u) * .7)); } } for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++){ const a = i * (NV + 1) + j, b = a + NV + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); S.add(g, new T.MeshPhysicalMaterial({ vertexColors:true, roughness:.55, side:T.DoubleSide, sheen:.6 }), flower); }
  const leafM = S.mat('#4f6b35', .6, 0, { side:T.DoubleSide }), stem = S.add(new T.TubeGeometry(new T.CatmullRomCurve3([[1.7, 0, 0], [2.2, .06, 0], [2.6, .5, -.2], [2.9, 1.6, -.5]].map(p => new T.Vector3(...p))), 30, .055, 10), leafM, flower);
  const leaf = (x, y, z, rx, ry, rz, s) => { const g = new T.PlaneGeometry(1, 1, 14, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++){ const u = p.getX(i) + .5, v = p.getY(i) * 2, w = Math.sin(Math.pow(u, .75) * PI) * .26; p.setXYZ(i, u, v * w, -Math.abs(v) * w * .35 - u * u * .25); } g.computeVertexNormals(); const m = S.add(g, leafM, flower); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.setScalar(s); return m; }; leaf(2.3, .1, 0, -1.2, .3, -.5, 1.1); leaf(2.55, .5, -.2, -.9, -.4, .5, 1.2); leaf(2.8, 1.2, -.4, -1.3, 0, 2.5, 1.2);
  for (const [x, y, z, r] of [[2.2, -.2, .3, .9], [2.35, -.35, -.2, .6]]){ const b = S.add(new T.SphereGeometry(.12, 16, 12), S.mat('#d8301f', .55), flower); b.scale.set(2.2, 1, 1); b.position.set(x, y, z); b.rotation.z = -r; }
  if (S.controls) S.controls.maxPolarAngle = 2.2;
  const o = [0, 0, 0], sh = [.13, .36, .2], nod = new Spring(0, 1.1, .25), red = lin('#c92c12'), br = lin('#6b4038'); let bob = 0, vb = 0, first = true;
  const at = (t) => mod(t / HUM_T + .06, 1);
  S.sim = (dt, t) => { const p = at(t); // 打ち下ろしは体重の75%、打ち上げは25%：差の分だけ体が上下する
    const f = p < .5 ? Math.sin(p * TAU) * 1.5 : -Math.sin(p * TAU) * .5; bob += (f - bob) * dt * 3; nod.to = bob; nod.step(dt); };
  S.frame = (dt, t) => {
    const p = at(t), y = (bob - .6) * .07; bird.position.y = y; bird.rotation.z = Math.sin(p * TAU - .6) * .014; flower.rotation.z = .16 + nod.x * .012; flower.position.y = .82 + y * .5;
    tail.rotation.z = -2.12 + Math.sin(p * TAU - 1.2) * .1; tf.forEach(f => { f.rotation.y = f.userData.i * (.1 + .02 * Math.sin(p * TAU - 1.4)); });
    for (const w of wings) w.m.put((u, v, q) => { wingPoint(w.z, u, v, p, q); q[0] += sh[0]; q[1] += sh[1] + y; q[2] += w.z * sh[2]; });
    for (const r of rib){ for (let i = 0; i <= RN; i++){ const q = p - i / RN * .97, d = mod(q, 1), fw = d < .5, wd = (fw ? .058 : .022) * (.35 + .65 * Math.abs(Math.sin(d * TAU))), a = Math.pow(1 - i / RN, .8) * (fw ? .95 : .8); wingPoint(r.z, 1, .2, q, o); const X = o[0] + sh[0], Y = o[1] + sh[1] + y * .3, Z = o[2] + r.z * sh[2], c = fw ? red : br; r.P.set([X, Y + wd, Z, X, Y - wd, Z], i * 6); r.C.set([...c, a, ...c, a], i * 8); } r.g.attributes.position.needsUpdate = r.g.attributes.color.needsUpdate = true; }
    const near = Math.min(Math.abs(p - .5), p, 1 - p); if (near < .075) say('端で、翼がくるりと裏返る'); else if (p < .5) say('前へ打つ：体重の約75%を支える'); else say('後ろへ打つ：裏返した翼で約25%');
  };
};
/* ---------- 2. モルフォ蝶：お椀の形で合わさり、開くと青が閃く（3D） ---------- */
const MOR_T = 1.5;
// 羽ばたきの角度。1（閉じる）で始まり、すばやく打ち下ろし、ゆっくり打ち上げる
const morFlap = (p) => { const q = mod(p, 1); return q < .4 ? lerp(88.5, -26, ease.inOutSine(q / .4)) : q < .92 ? lerp(-26, 88.5, ease.inOutSine((q - .4) / .52)) : 88.5; };
items.morpho = (S) => {
  const { T, scene } = S, say = caption(S, '#f3f0d8'), fly = S.group();
  // 羽の模様。x：付け根→先、y：前→後ろ
  const outline = (g, w, h) => { const P = (x, y) => [x * w, y * h]; g.beginPath(); g.moveTo(...P(0, .3)); g.bezierCurveTo(...P(.3, .2), ...P(.62, .0), ...P(.93, .03)); g.bezierCurveTo(...P(1.0, .05), ...P(.985, .12), ...P(.95, .2)); g.bezierCurveTo(...P(.86, .32), ...P(.84, .4), ...P(.86, .47)); g.bezierCurveTo(...P(.87, .55), ...P(.8, .55), ...P(.78, .6));
    let y0 = .6, x0 = .78; for (const [x, y] of [[.76, .7], [.69, .8], [.59, .89], [.47, .96], [.33, .985]]){ g.quadraticCurveTo(...P((x0 + x) / 2 + .035, (y0 + y) / 2 + .02), ...P(x, y)); x0 = x; y0 = y; } g.bezierCurveTo(...P(.18, .94), ...P(.08, .7), ...P(0, .46)); g.closePath(); };
  const veins = (g, w, h, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; const L = (a) => { g.beginPath(); g.moveTo(a[0] * w, a[1] * h); g.quadraticCurveTo(a[2] * w, a[3] * h, a[4] * w, a[5] * h); g.stroke(); }; [[0, .34, .4, .16, .93, .08], [.42, .2, .7, .14, .93, .2], [.42, .22, .66, .24, .87, .32], [.4, .28, .6, .34, .84, .42], [.3, .32, .55, .42, .84, .52], [0, .38, .35, .38, .46, .24], [0, .42, .4, .5, .77, .58], [.3, .52, .55, .62, .75, .7], [.28, .56, .5, .7, .68, .8], [.24, .58, .42, .76, .58, .89], [.2, .58, .32, .78, .46, .96], [.02, .46, .16, .72, .33, .97], [.04, .45, .2, .54, .32, .53]].forEach(L); };
  const topDraw = (glow) => (g, w, h) => { outline(g, w, h); g.fillStyle = glow ? '#000' : '#100d14'; g.fill(); g.save(); g.clip(); const q = g.createRadialGradient(w * .1, h * .42, 0, w * .2, h * .45, w * .72); q.addColorStop(0, '#04308a'); q.addColorStop(.35, '#0750d2'); q.addColorStop(.72, '#0f7cf5'); q.addColorStop(.86, '#0b46a8'); q.addColorStop(.97, glow ? '#000' : '#100d14'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      const r = rng(3); for (let i = 0; i < 900; i++){ const x = r() * w, y = r() * h; g.strokeStyle = `rgba(${r() > .5 ? '190,235,255' : '5,30,110'},${r() * .16})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14 + r() * 24, y - 4 + r() * 8); g.stroke(); } veins(g, w, h, glow ? 'rgba(0,10,40,.7)' : 'rgba(6,16,50,.75)', 3); g.restore();
      if (!glow){ g.fillStyle = '#f4f1e6'; for (const [x, y, s] of [[.88, .1, 7], [.9, .17, 5], [.84, .27, 6], [.82, .36, 5], [.83, .45, 5], [.74, .69, 5], [.67, .78, 5], [.57, .87, 5], [.45, .93, 4]]){ g.beginPath(); g.ellipse(x * w, y * h, s * 1.3, s, 0, 0, TAU); g.fill(); } } };
  const underDraw = (g, w, h) => { outline(g, w, h); const q = g.createLinearGradient(0, 0, w, h * .6); q.addColorStop(0, '#6d4a30'); q.addColorStop(.6, '#8d6a45'); q.addColorStop(1, '#573a28'); g.fillStyle = q; g.fill(); g.save(); g.clip(); g.lineCap = 'round'; for (const [c, W, k] of [['#c7a877', 12, .93], ['#4a2f22', 8, .86], ['#d6bd8e', 4, .8]]){ g.strokeStyle = c; g.lineWidth = W; g.save(); g.translate(w * .1 * (1 - k), h * .46 * (1 - k)); g.scale(k, k); outline(g, w, h); g.stroke(); g.restore(); } veins(g, w, h, 'rgba(58,34,22,.55)', 3);
      for (const [x, y, s] of [[.62, .2, 26], [.68, .31, 20], [.66, .42, 17], [.5, .68, 27], [.4, .78, 23], [.27, .82, 19]]){ for (const [c, k] of [['#d8bd83', 1.35], ['#1c1210', 1.08], ['#a8692c', .72], ['#191010', .5], ['#f6eedb', .17]]){ g.fillStyle = c; g.beginPath(); g.ellipse(x * w, y * h, s * k * 1.05, s * k, 0, 0, TAU); g.fill(); } } g.restore(); };
  const mTop = tex(T, 1024, 1024, topDraw(false)), mGlow = tex(T, 1024, 1024, topDraw(true)), mUnd = tex(T, 1024, 1024, underDraw);
  const wings = [1, -1].map(z => { const a = new T.MeshPhysicalMaterial({ map:mTop, emissiveMap:mGlow, emissive:0xffffff, emissiveIntensity:.2, transparent:true, alphaTest:.1, roughness:.38, metalness:.15, side:z > 0 ? T.FrontSide : T.BackSide }), b = new T.MeshStandardMaterial({ map:mUnd, transparent:true, alphaTest:.1, roughness:.85, side:z > 0 ? T.BackSide : T.FrontSide }); return { z, a, m:sheet(S, 22, 22, a, b, fly) }; });
  // 体・触角
  const dk = lin('#241a18'), lt = lin('#6b4d38'); loft(S, [[0, .62, .05, .02, .02], [.12, .54, .05, .075, .075], [.2, .44, .03, .05, .05], [.3, .3, .03, .12, .1], [.48, .02, 0, .125, .1], [.56, -.1, -.01, .06, .055], [.7, -.38, -.05, .075, .065], [1, -.86, -.16, .012, .012]], 50, 20, (u, c, s) => mix(dk, lt, smooth(-.3, .9, c * -1) * .8 + .2 * noise(u * 60, s * 4)), new T.MeshStandardMaterial({ vertexColors:true, roughness:.9 }), fly);
  for (const z of [1, -1]){ S.add(new T.TubeGeometry(new T.CatmullRomCurve3([[.58, .08, z * .03], [.85, .3, z * .16], [1.12, .44, z * .34]].map(p => new T.Vector3(...p))), 16, .011, 6), S.mat('#1c1412', .7), fly); const k = S.add(new T.SphereGeometry(.026, 10, 8), S.mat('#1c1412', .7), fly); k.scale.set(1.8, .8, .8); k.position.set(1.14, .45, z * .352); k.rotation.y = -z * .6; const e = S.add(new T.SphereGeometry(.045, 14, 10), S.mat('#1b0f0c', .2), fly); e.position.set(.55, .07, z * .062); }
  // 林の奥：ぼけた葉の重なり。3枚を別々の速さで流す
  const wood = (seed, cols, n, s0, blur, a) => { const t = tex(T, 1024, 512, (G, w, h) => { const c0 = document.createElement('canvas'), M = 128; c0.width = w + M * 2; c0.height = h; const g = c0.getContext('2d'), r = rng(seed); g.translate(M, 0); g.filter = `blur(${blur}px)`; for (let i = 0; i < n; i++){ const x = r() * w, y = r() * h, s = s0 * (.5 + r()), A = r() * TAU, c = cols[r() * cols.length | 0]; for (const X of [x - w, x, x + w]){ if (X < -s * 2 - M || X > w + s * 2 + M) continue; g.save(); g.translate(X, y); g.rotate(A); g.globalAlpha = a * (.5 + .5 * r()); g.fillStyle = c; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .55, s, 0); g.quadraticCurveTo(0, s * .55, -s, 0); g.fill(); g.restore(); } } G.drawImage(c0, -M, 0); }); t.wrapS = T.RepeatWrapping; return t; };
  const cam = S.cam, layers = [[-9, 1, ['#2e5a34', '#3f7340', '#1f452c', '#5b8a45'], 60, 90, 14, .9, .05], [-6, 2, ['#6f9a4a', '#2c5a33', '#a9b858'], 16, 120, 18, .5, .1]].map(([d, sd, c, n, s, b, a, v]) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map:wood(sd, c, n, s, b, a), transparent:true, depthWrite:false, toneMapped:false, fog:false })), H = 2 * Math.tan(cam.fov * D2R / 2) * (cam.position.distanceTo(S.target) - d) * 1.08; m.scale.set(H * Math.max(2, S.asp * 1.02), H, 1); m.material.map.repeat.x = Math.max(1, S.asp / 2); const dir = new T.Vector3().subVectors(S.target, cam.position).normalize(); m.position.copy(S.target).addScaledVector(dir, -d); m.quaternion.copy(cam.quaternion); m.renderOrder = -10 - d; scene.add(m); return { m, v }; });
  // 合わさった翼に押し出される空気（細かい鱗粉で見せる）と、通ってきた所に残る青の閃き
  const PN = 420, puff = new Float32Array(PN * 3), pc = new Float32Array(PN * 4), ps = [...Array(PN)].map(() => ({ life:9 })), pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(puff, 3)); pg.setAttribute('color', new T.BufferAttribute(pc, 4));
  const dot = tex(T, 32, 32, (g) => { const q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(.5, 'rgba(255,255,255,.8)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); });
  const pts = new T.Points(pg, new T.PointsMaterial({ size:.1, map:dot, vertexColors:true, transparent:true, depthWrite:false, toneMapped:false })); pts.frustumCulled = false; scene.add(pts);
  const r = rng(11); let pi = 0, vx = 0, vy = 0, px = 0, py = 0, pit = 0, shot = false; const at = (t) => t / MOR_T + .62;
  const e = [0, 0, 0], loc = new T.Vector3();
  const pt = (z, u, v, p, o) => { // 前のふち（v=0）が先に動き、後ろのふちが遅れる。先へ行くほど遅れる
    const x = .34 + (.36 - v) * 1.62, R = u * 1.62, q = mod(p, 1), close = smooth(.5, .78, q) * (1 - smooth(.86, .97, q));
    // 付け根から先へ、少しずつ曲がる板。小さな角度を足し合わせて、しなりを作る
    let y = 0, w = 0; const n = 5; for (let i = 0; i < n; i++){ const s = (i + .5) / n * u, a = Math.min(88.5, morFlap(p - .012 - s * .055 - v * .075)) * D2R, cup = close * (.52 - s) * .62 * (1 - Math.pow(Math.abs(v - .55) * 1.6, 2) * .5); const A = Math.min(PI / 2 - .01, a) - cup * 2.3; y += Math.sin(A) * R / n; w += Math.cos(A) * R / n; }
    o[0] = x - .1 * u; o[1] = y + .06; o[2] = z * Math.max(.012 + .006 * u, w + .06 * (1 - close)); return o; };
  S.sim = (dt, t) => { const p = mod(at(t), 1), down = p < .4 ? Math.sin(p / .4 * PI) : 0, clap = p > .87 && p < .99 ? 1 : 0;
    vy += (down * 7.4 - 2.25 - vy * 1.6 - py * 3.4) * dt; py += vy * dt; vx += (clap * 7 - .9 - vx * 1.6 - px * 3.4) * dt; px += vx * dt; pit += ((down ? -.05 : .28) - pit) * dt * 3.2;
    if (clap && !shot){ shot = true; for (let i = 0; i < 170; i++){ const o = ps[pi++ % PN], a = r() * TAU, k = r(); Object.assign(o, { life:0, max:.9 + r() * .8, x:px - .55 - r() * .3, y:py + .35 + r() * 1.15, z:(r() - .5) * .2, vx:-1.6 - k * 3.4, vy:Math.cos(a) * .7 * r(), vz:Math.sin(a) * .55 * r() }); } } if (!clap && p < .5) shot = false;
    for (const o of ps){ if (o.life > 5) continue; o.life += dt; const k = Math.exp(-2.4 * dt); o.vx *= k; o.vy *= k; o.vz *= k; o.x += (o.vx - .7) * dt; o.y += o.vy * dt; o.z += o.vz * dt; } };
  S.frame = (dt, t) => { const p = at(t), q = mod(p, 1); fly.position.set(px, py, 0); fly.rotation.set(0, Math.sin(t * .8) * .12, pit);
    for (const w of wings){ w.m.put((u, v, o) => pt(w.z, u, v, p, o)); const a = morFlap(p - .06) * D2R; w.a.emissiveIntensity = .06 + .62 * Math.pow(Math.max(0, Math.cos(a - .5 * w.z * .4)), 2.2); }
    layers.forEach(l => { l.m.material.map.offset.x = t * l.v + px * l.v * .3; });
    S.air = Math.max(0, 1 - Math.abs(q - .93) / .08); ps.forEach((o, i) => { const f = o.life > 5 ? 0 : clamp(1 - o.life / o.max) * .95; puff[i * 3] = o.x || 0; puff[i * 3 + 1] = o.y || 0; puff[i * 3 + 2] = o.z || 0; pc[i * 4] = .95; pc[i * 4 + 1] = .9; pc[i * 4 + 2] = .62; pc[i * 4 + 3] = f; }); pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = true;
    if (q < .42) say('打ち下ろし：青が閃き、体が浮く'); else if (q < .74) say('打ち上げ：翼がたわみ、お椀の形になる'); else say('合わさる：はさんだ空気が後ろへ飛び出す'); };
  // 丸い窓：前から見た翼の断面。同じ計算の点を、横と高さだけで描く
  S.after = (c, pw, ph) => { const k = pw / S.w, R = (N(S) ? 62 : 74) * k, cx = N(S) ? pw / 2 : pw - R - 26 * k, cy = N(S) ? ph - R - 14 * k : ph / 2 + 6 * k, p = at(S.t); c.save(); c.translate(cx, cy); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fillStyle = '#f1ecd6'; c.fill(); c.save(); c.clip(); const s = R / 2.05, P = [1, -1].map(z => [...Array(15)].map((_, i) => { pt(z, i / 14, .6, p, e); return [e[2] * s, (.78 - e[1]) * s]; }));
    c.fillStyle = `rgba(226,170,60,${.16 + .75 * S.air})`; if (mod(p, 1) > .55){ c.beginPath(); P[0].forEach(([x, y]) => c.lineTo(x, y)); [...P[1]].reverse().forEach(([x, y]) => c.lineTo(x, y)); c.fill(); }
    c.lineCap = c.lineJoin = 'round'; P.forEach((L, j) => { for (const [col, W, off] of [['#70492c', 5.5, 0], ['#1170ee', 3.2, (j ? 1 : -1) * 2.6]]){ c.strokeStyle = col; c.lineWidth = W * k; c.beginPath(); L.forEach(([x, y], i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(14, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = j ? -1 : 1; c.lineTo(x + (b[1] - a[1]) / l * Math.abs(off) * k * m, y - (b[0] - a[0]) / l * Math.abs(off) * k * m); }); c.stroke(); } }); c.fillStyle = '#3a2820'; c.beginPath(); c.ellipse(0, .74 * s, .13 * s, .15 * s, 0, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = '#f1ecd6'; c.lineWidth = 3 * k; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.fillStyle = '#3a2820'; c.font = `700 ${12 * k}px ${FONT}`; c.textAlign = 'center'; c.fillText('前から見た翼', 0, R * .8); c.restore(); };
};
/* ---------- 3. コウモリ：指を畳むと膜がゆるみ、広げるとぱんと張る（3D） ---------- */
const BAT_T = 1.9;
items.bat = (S) => {
  const { T, scene } = S, narrow = N(S), say = caption(S, '#f6ead0', narrow), bat = S.group(), V = (x, y, z) => new T.Vector3(x, y, z);
  // 関節の角度を、広げた形（打ち下ろし）と畳んだ形（打ち上げ）の間で動かす。x：前、y：上、z：外
  // 肩→ひじ→手首→指。平面の中の向き（度。0＝外、正＝前）と長さ
  const OPEN = { hum:-24, fore:30, d2:14, d3:-4, d4:-44, d5:-80 }, FOLD = { hum:-66, fore:50, d2:-42, d3:-52, d4:-64, d5:-80 };
  const LEN = { hum:.62, fore:1.02, d3:1.5, d4:1.24, d5:1.0 };
  // 広がり具合：打ち下ろしの間は1、打ち上げの前半で畳み、終わりでぱっと広がる
  const open = (p) => { const q = mod(p, 1); return q < .5 ? 1 : q < .72 ? 1 - smooth(.5, .72, q) : smooth(.8, 1, q); };
  const flap = (p) => { const q = mod(p, 1); return (q < .52 ? lerp(46, -38, ease.inOutSine(q / .52)) : lerp(-38, 46, ease.inOutSine((q - .52) / .48))) * D2R; };
  const ray = (n) => [...Array(n)].map(() => V(0, 0, 0)), NJ = 7;
  const mkWing = (z) => ({ z, sh:V(.22, .16, z * .2), el:V(0, 0, 0), wr:V(0, 0, 0), rays:[ray(NJ), ray(NJ), ray(NJ), ray(NJ)], arm:ray(9), leg:V(0, 0, 0) });
  const dir = V(0, 0, 0), tmp = V(0, 0, 0);
  // 平面の向き a と上下の角度 e から、向きを作る
  const aim = (z, a, e, o) => o.set(Math.sin(a), Math.sin(e) * Math.cos(a), z * Math.cos(e) * Math.cos(a));
  const pose = (w, p) => { const z = w.z, k = open(p), kd = open(p - .035), kt = open(p - .06), D = (n, q) => lerp(FOLD[n], OPEN[n], q) * D2R;
    const e0 = flap(p), e1 = flap(p - .045) - (1 - k) * .5, e2 = flap(p - .09) - (1 - kd) * .75, load = Math.max(0, Math.sin(mod(p, 1) / .52 * PI)) * (mod(p, 1) < .52 ? 1 : 0);
    w.el.copy(w.sh).addScaledVector(aim(z, D('hum', k), e0, dir), LEN.hum); w.wr.copy(w.el).addScaledVector(aim(z, D('fore', k), e1, dir), LEN.fore * lerp(.94, 1, k));
    [['d3', kd, 0], ['d4', kd, .02], ['d5', kt, .04]].forEach(([n, q, lag], i) => { const R = w.rays[i], a0 = D(n, q), L = LEN[n] / (NJ - 1); R[0].copy(w.wr); for (let j = 1; j < NJ; j++){ const s = j / (NJ - 1), a = a0 - (i < 2 ? .34 : .1) * s * s * (i ? .6 : 1) - (1 - q) * s * .25, e = e2 + load * .62 * s * s - (1 - q) * .3 * s + Math.sin((p - lag) * TAU) * -.06 * s; R[j].copy(R[j - 1]).addScaledVector(aim(z, a, e, dir), L); } });
    // 体のわき〜足首
    w.leg.set(-1.22, -.16 + .06 * Math.sin(p * TAU + 1), z * lerp(.26, .4, k)); const B = w.rays[3]; for (let j = 0; j < NJ; j++){ const s = j / (NJ - 1); B[j].copy(w.sh).lerp(w.leg, s); B[j].z += z * .02; }
    // 腕の線（手首→ひじ→肩）を等しい間隔に
    for (let j = 0; j < 9; j++){ const s = j / 8; if (s < .6) w.arm[j].copy(w.wr).lerp(w.el, s / .6); else w.arm[j].copy(w.el).lerp(w.sh, (s - .6) / .4); }
    w.load = load; w.k = k; w.kd = kd; };
  // 膜：指と指のあいだ・小指とわきのあいだ・腕の前。後ろのふちは、張るほど深くえぐれる
  const skin = tex(T, 512, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 70; i++){ let x = r() * w, y = 0, a = 1.2 + r() * .8; g.strokeStyle = `rgba(110,50,25,${.1 + r() * .22})`; g.lineWidth = .8 + r() * 2.4; g.beginPath(); g.moveTo(x, y); while (y < h){ a += (r() - .5) * .7; a = clamp(a, .7, 2.4); x += Math.cos(a) * 16; y += Math.sin(a) * 16; g.lineTo(x, y); } g.stroke(); } g.strokeStyle = 'rgba(120,60,30,.16)'; g.lineWidth = 1; for (let i = 0; i < 40; i++){ g.beginPath(); g.moveTo(0, i * 13); g.bezierCurveTo(w * .3, i * 13 + 6, w * .6, i * 13 - 6, w, i * 13 + 3); g.stroke(); } });
  const mat = new T.MeshBasicMaterial({ map:skin, vertexColors:true, side:T.DoubleSide, transparent:true, opacity:.97 });
  const warm = lin('#f7962a'), deep = lin('#a03a18'), dim = lin('#431a14'), hot = lin('#ffcb70'), light = V(-.35, .25, -1).normalize(), eye = V(0, 0, 0);
  const NU = 14, NV = 14, patches = [], wings = [1, -1].map(mkWing), nn = V(0, 0, 0), a3 = V(0, 0, 0), b3 = V(0, 0, 0);
  for (const w of wings) for (let q = 0; q < 4; q++){ const s = sheet(S, NU, NV, mat, null, bat); s.g.setAttribute('color', new T.BufferAttribute(new Float32Array((NU + 1) * (NV + 1) * 3), 3)); s.ms[0].castShadow = false; patches.push({ w, q, s }); }
  const poly = (R, s, o) => { const x = s * (R.length - 1), i = Math.min(R.length - 2, Math.floor(x)); return o.copy(R[i]).lerp(R[i + 1], x - i); };
  const patch = ({ w, q, s }, p) => { const slack = 1 - w.kd, bulge = w.load * .2 - slack * .1, z = w.z;
    // 膜の面の向き（ふくらむ向き）
    nn.crossVectors(tmp.subVectors(w.rays[0][NJ - 1], w.wr), dir.subVectors(w.rays[2][NJ - 1], w.wr)).normalize(); if (nn.y < 0) nn.negate();
    s.put((u, v, o) => { let scal = 0, bow = Math.sin(u * PI) * Math.sin(Math.min(1, v * 1.05) * PI * .62) ;
      if (q < 2){ const A = w.rays[q], B = w.rays[q + 1], c = (q ? .17 : .2) * lerp(.35, 1, w.kd) * Math.sin(u * PI) * v; poly(A, v * (1 - c), a3); poly(B, v * (1 - c), b3); a3.lerp(b3, u); }
      else if (q === 2){ const B = w.rays[2], L = w.rays[3], c = .24 * lerp(.4, 1, w.kd) * Math.sin(u * PI) * v; poly(w.arm, u, a3); tmp.copy(B[NJ - 1]).lerp(L[NJ - 1], u); if (u < .001) poly(B, v, a3); else if (u > .999) poly(L, v, a3); else { // 腕の線から、後ろのふちへ
          const e = clamp(v * (1 - c)); b3.copy(tmp); a3.lerp(b3, e); poly(B, e, tmp); a3.lerp(tmp, Math.pow(1 - u, 5)); poly(L, e, tmp); a3.lerp(tmp, Math.pow(u, 5)); } bow *= 1.25; }
      else { poly(w.arm, u, a3); tmp.copy(w.sh).add(b3.set(.3, .02, w.z * .05)); b3.copy(w.wr).lerp(tmp, u); b3.x += Math.sin(u * PI) * .06; a3.lerp(b3, v); bow *= .5; }
      const wr = slack * .055 * Math.sin(v * 17 + u * 9 + p * 14) * Math.sin(u * PI); a3.addScaledVector(nn, bow * bulge * (q === 2 ? 1.5 : 1) + wr); o[0] = a3.x; o[1] = a3.y; o[2] = a3.z; });
    // 後ろの光が膜を通る：張って薄い所ほど明るい琥珀色、ゆるむと暗い赤茶
    const n = s.g.attributes.normal, c = s.g.attributes.color, P = s.g.attributes.position; let i = 0; const st = w.kd;
    for (let a = 0; a <= NU; a++) for (let b = 0; b <= NV; b++, i++){ const f = Math.abs(n.getX(i) * light.x + n.getY(i) * light.y + n.getZ(i) * light.z), u = a / NU, v = b / NV, edge = Math.pow(Math.abs(u * 2 - 1), 6) * .5 + Math.pow(v, 8) * .25, thin = (.35 + .65 * st) * (1 - edge * .6) * (.45 + .75 * f), y = clamp(P.getY(i) * .12 + .5);
      let R = mix(dim, deep, clamp(thin * 2)); R = mix(R, warm, smooth(.38, .95, thin)); R = mix(R, hot, smooth(.9, 1.2, thin) * .7); c.setXYZ(i, R[0] * (.8 + .3 * y), R[1] * (.8 + .3 * y), R[2] * (.8 + .3 * y)); } c.needsUpdate = true; };
  // 骨：細い棒
  const boneM = S.mat('#5a2a1c', .55, .05), up = V(0, 1, 0), bones = []; const bone = (r1, r2) => { const m = S.add(new T.CylinderGeometry(r2, r1, 1, 10), boneM, bat); m.castShadow = false; const b = (a, c) => { m.position.copy(a).lerp(c, .5); dir.subVectors(c, a); const L = dir.length(); m.scale.set(1, L * 1.02, 1); m.quaternion.setFromUnitVectors(up, dir.multiplyScalar(1 / L)); }; return b; };
  for (const w of wings){ const f = []; const h = bone(.075, .055), a = bone(.055, .036); f.push(() => h(w.sh, w.el), () => a(w.el, w.wr)); for (let d = 0; d < 3; d++) for (let j = 0; j < NJ - 1; j++){ const b = bone(lerp(.03, .01, j / 6), lerp(.03, .01, (j + 1) / 6)); f.push(() => b(w.rays[d][j], w.rays[d][j + 1])); }
    const t = bone(.022, .012), t1 = V(0, 0, 0); f.push(() => { t1.copy(w.wr); t1.x += .2; t1.y += .1; t1.z += w.z * .04; t(w.wr, t1); }); const l = bone(.06, .028), hip = V(-.72, -.06, w.z * .1); f.push(() => l(hip, w.leg)); const ft = bone(.026, .012), f1 = V(0, 0, 0); f.push(() => { f1.copy(w.leg); f1.x -= .2; f1.y -= .05; ft(w.leg, f1); });
    for (const [r, at] of [[.062, w.el], [.05, w.wr]]){ const m = S.add(new T.SphereGeometry(r, 14, 10), boneM, bat); f.push(() => m.position.copy(at)); } bones.push(f); }
  // 体と頭：毛並みのある1枚の皮
  const fur = tex(T, 512, 512, (g, w, h) => { g.fillStyle = '#c9b6a6'; g.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < 5200; i++){ const x = r() * w, y = r() * h, l = 8 + r() * 18; g.strokeStyle = r() > .5 ? `rgba(255,240,220,${r() * .5})` : `rgba(40,20,12,${r() * .45})`; g.lineWidth = .8 + r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5, y + (r() - .5) * 4, x + l, y + (r() - .5) * 8); g.stroke(); } }); fur.wrapS = fur.wrapT = T.RepeatWrapping; fur.repeat.set(2, 2);
  const rust = lin('#c4682a'), umb = lin('#4a2a1c'), dkb = lin('#1f1412'); const head = S.group(bat); head.position.set(.62, .16, 0);
  const furM = new T.MeshStandardMaterial({ map:fur, bumpMap:fur, bumpScale:1.2, vertexColors:true, roughness:.95 });
  loft(S, [[0, .74, .16, .1, .1], [.1, .6, .16, .2, .21], [.28, .3, .08, .29, .3], [.5, -.1, .02, .28, .27], [.75, -.55, -.04, .2, .18], [.92, -.82, -.06, .11, .11], [1, -.92, -.07, .02, .02]], 60, 32, (u, c, s) => mix(mix(umb, rust, smooth(.5, .12, u + noise(u * 9, s * 3) * .05)), dkb, smooth(.6, 1, u) * .5), furM, bat);
  loft(S, [[0, .56, -.1, .012, .02], [.05, .545, -.095, .05, .06], [.25, .4, -.05, .075, .08], [.45, .24, .015, .12, .12], [.68, .06, .05, .19, .19], [.88, -.1, .03, .16, .17], [1, -.24, 0, .02, .02]], 60, 32, (u, c, s) => mix(mix(dkb, umb, smooth(.05, .4, u)), rust, smooth(.62, .92, u) * .8), furM, head);
  for (const z of [1, -1]){ const e = S.add(new T.SphereGeometry(.043, 18, 12), S.mat('#160b06', .05), head); e.position.set(.24, .075, z * .103); const g = new T.SphereGeometry(.1, 20, 14, 0, TAU, 0, PI * .55); const ear = S.add(g, S.mat('#4a2419', .8, 0, { side:T.DoubleSide }), head); ear.scale.set(.42, 1.75, .8); ear.position.set(-.02, .2, z * .13); ear.rotation.set(z * .38, 0, .1); ear.userData.z = z; S['ear' + z] = ear; }
  const nose = S.add(new T.SphereGeometry(.036, 14, 10), S.mat('#120a08', .35), head); nose.position.set(.56, -.085, 0); nose.scale.set(.8, .8, 1.1);
  const at = (t) => t / BAT_T + .03; let by = 0, bv = 0;
  S.sim = (dt, t) => { const q = mod(at(t), 1), lift = q < .52 ? Math.sin(q / .52 * PI) * 9.3 : .3; bv += (lift - 3.2 - bv * 1.6 - by * 5) * dt; by += bv * dt; };
  S.frame = (dt, t) => { const p = at(t), q = mod(p, 1); bat.position.set(0, by * .55, Math.sin(t * .5) * .06); bat.rotation.set(Math.sin(t * .66) * .05, 0, .2 + Math.sin(p * TAU - 1) * .035); head.rotation.z = -.2 - bat.rotation.z * .6 - by * .12;
    wings.forEach((w, i) => { pose(w, p - i * .008); }); patches.forEach(o => patch(o, p)); bones.forEach(f => f.forEach(x => x())); for (const z of [1, -1]) S['ear' + z].rotation.x = z * (.38 + .05 * Math.sin(p * TAU + 1));
    if (q < .5) say('打ち下ろし：指を広げ、膜がぱんと張る'); else if (q < .8) say('打ち上げ：ひじと指を畳み、膜がゆるむ'); else say('ぱっと広げて、次の一打ちへ'); };
};
/*ITEMS*/
TABS.push({ id:'fly', label:'飛ぶ', icon:'≺',
  intro:'鳥・虫・コウモリの飛び方を、<b>翼の向き・膜の張り・風の濃さ・仲間との間合い</b>から計算して動かします。羽ばたきは「上下にぱたぱた」ではありません。どこで裏返り、どこで畳み、どこが遅れて付いてくるかを見てください。',
  sections:[
{ title:'翼のしくみを、ゆっくり見る', layout:'cards lg', items:[
{ name:'ハチドリの翼が端で裏返る', en:'Hovering Hummingbird', wide:true, h:420, tags:['3D', '羽ばたき', 'スロー'],
  init:(el) => MX.view3(el, items.hummer, { cls:'mx-c-fly-tall', cam:N(el) ? [3.2, 4.6, 5.2] : [2.95, 4.2, 4.8], target:N(el) ? [.42, .22, 0] : [.55, .3, 0], fov:28, fit:N(el) ? 1.05 : 1.3, sun:2.8, sunAt:[2, 7, 5], env:.6, exposure:1.05, still:1.35, bg:'radial-gradient(60% 70% at 70% 25%, #fff6df 0, transparent 70%), radial-gradient(45% 70% at 8% 85%, #c9cf9f 0, transparent 70%), radial-gradient(40% 50% at 96% 90%, #e9c78f 0, transparent 70%), linear-gradient(160deg, #f1e6c8, #dcd3aa)', label:'赤い花の前で止まって飛ぶハチドリ。翼が前後に振れ、端で裏返り、先が平たい8の字を描く' }),
  desc:'', recipe:[], reduce:'', prompt:'', code:'' },
{ name:'モルフォ蝶の青い閃き', en:'Morpho Clap and Flash', wide:true, h:420, tags:['3D', '羽ばたき', 'しなり'],
  init:(el) => MX.view3(el, items.morpho, { cls:'mx-c-fly-tall', cam:N(el) ? [-1.5, 3, 6.7] : [-1.4, 2.5, 5.5], target:N(el) ? [0, -.25, 0] : [.35, .42, 0], fov:30, fit:N(el) ? .95 : 1.3, orbit:false, sun:2.6, sunAt:[-2, 8, 5], env:.55, still:2.15, bg:'linear-gradient(170deg, #35603a, #173526)', label:'深い林を飛ぶ青い蝶。翼が上でお椀の形に合わさり、開くと青く光る' }),
  desc:'', recipe:[], reduce:'', prompt:'', code:'' },
{ name:'コウモリの膜が張る・ゆるむ', en:'Bat Wing Membrane', wide:true, h:430, tags:['3D', '膜', '骨組み'],
  init:(el) => MX.view3(el, items.bat, { cls:'mx-c-fly-tall', cam:N(el) ? [6.4, -1.6, 5.4] : [6.6, -1.5, 4.5], target:N(el) ? [-.1, .55, 0] : [-.1, .36, 0], fov:30, fit:N(el) ? 1.2 : 1.5, orbit:false, sun:2.4, sunColor:0xfff0d0, sunAt:[5, 5, 2], env:.5, still:.45, bg:'radial-gradient(circle at 60% 38%, #fbeecb 0, #f7e2b4 21%, rgba(247,226,180,.25) 21.6%, rgba(247,226,180,0) 46%), linear-gradient(180deg, #17474c, #2e6d6a 60%, #6f9a86)', label:'月を背に飛ぶオオコウモリ。打ち下ろしで膜が張って明るく透け、打ち上げで指を畳む' }),
  desc:'', recipe:[], reduce:'', prompt:'', code:'' },
] },
] });
})();
