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
  const NU = 11, NV = 11, patches = [], wings = [1, -1].map(mkWing), nn = V(0, 0, 0), a3 = V(0, 0, 0), b3 = V(0, 0, 0);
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
/* ---------- 4. アホウドリ：羽ばたかずに、風の濃さの差で飛び続ける（3D） ---------- */
const ALB_T = 9, ALB = { A:6.4, H:6.6, V:7.2 };
// 進む向き +x、風は奥から手前（+z）。位相0＝いちばん低く、いちばん風下（手前）
const albPath = (t, o = {}) => { const a = t / ALB_T * TAU, s = Math.sin(a), c = Math.cos(a); o.x = ALB.V * t - 2.1 * Math.sin(a * 2) * .5; o.z = ALB.A * c; o.y = .95 + ALB.H * Math.pow((1 - c) / 2, 1.15); return o; };
const wave = (x, z, t) => { let y = 0; for (const [kx, kz, w, a] of ALB_W) y += a * Math.sin(x * kx + z * kz - w * t); return y; };
const ALB_W = [[.1, .3, 1.05, .34], [-.12, .52, 1.5, .17], [.34, .62, 2.0, .09], [.9, 1.1, 2.9, .035]];
items.albatross = (S) => {
  const { T, scene, cam } = S, narrow = N(S), say = caption(S, '#1d3a3c'), bird = S.group();
  // 海：頂点を波の式で動かし、空の色をうつし、とがった所を白くする
  const U = { t:{ value:0 }, c:{ value:new T.Vector3() }, sd:{ value:new T.Vector4() }, sr:{ value:new T.Vector2(1, 0) } }, seaG = new T.PlaneGeometry(150, 120, 190, 150); seaG.rotateX(-PI / 2);
  const W = ALB_W.map(([kx, kz, w, a]) => `q = p.x*${kx.toFixed(3)} + p.z*${kz.toFixed(3)} - ${w.toFixed(3)}*t; h += ${a.toFixed(3)}*sin(q); g += vec2(${kx.toFixed(3)}, ${kz.toFixed(3)})*${a.toFixed(3)}*cos(q);`).join('\n');
  const seaM = new T.ShaderMaterial({ uniforms:U, vertexShader:`uniform float t; uniform vec3 c; varying vec3 vp; varying vec2 vg; varying float vh; void main(){ vec3 p = position + vec3(c.x, 0., 0.); float h = 0., q; vec2 g = vec2(0.); ${W} p.y = h; vp = p; vg = g; vh = h; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader:`uniform float t; uniform vec4 sd; uniform vec2 sr; varying vec3 vp; varying vec2 vg; varying float vh;
    float hs(vec2 p){ p = mod(floor(p + .5), 512.); vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); } float no(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }
    void main(){ vec2 r = vec2(0.), wp = vp.xz + vec2(no(vp.xz*.35), no(vp.xz*.35 + 9.))*2.6; float am = .10, fq = 1.5; for (int i = 0; i < 7; i++){ float an = 1.57 + sin(float(i)*2.4)*.95; vec2 k = vec2(cos(an), sin(an))*fq; r += k/fq*am*cos(dot(wp, k) - t*sqrt(fq)*2.1 + float(i)*1.7); fq *= 1.55; am *= .82; } r *= .55 + .9*no(vp.xz*vec2(.22,.4) + 3.);  r *= 1. - .75*smoothstep(8., 40., length(vp - cameraPosition)); vec3 n = normalize(vec3(-vg.x*1.5 - r.x, 1., -vg.y*1.5 - r.y)), v = normalize(cameraPosition - vp); float f = pow(1. - max(0., dot(n, v)), 4.); vec3 rf = reflect(-v, n);
      vec3 sky = mix(vec3(.93,.90,.78), vec3(.55,.70,.68), clamp(rf.y*1.7, 0., 1.)), deep = vec3(.055,.20,.20), mid = vec3(.17,.40,.37); vec3 col = mix(mix(deep, mid, clamp(vh*1.3 + .45, 0., 1.)), sky, .1 + .8*f); vec3 L = normalize(vec3(-.9, .34, -.75)); col += vec3(1.,.95,.78) * pow(max(0., dot(rf, L)), 60.) * .55;
      float cr = smoothstep(.26, .56, vh + (no(vp.xz*vec2(.5,1.6) + vec2(0., -t*.5)) - .5)*.55), fo = cr * smoothstep(.42, .75, no(vp.xz*vec2(1.6,4.) + vec2(t*.2, -t*.9))); col = mix(col, vec3(.95,.96,.92), fo*.85); vec2 sp = vp.xz - sd.xy; sp = vec2(dot(sp, sr), dot(sp, vec2(-sr.y, sr.x))); col *= 1. - sd.z*exp(-sp.x*sp.x*.55 - sp.y*sp.y*5.); float D = length(vp - cameraPosition); col = mix(col, vec3(.86,.86,.76), smoothstep(22., 62., D)); gl_FragColor = vec4(col, 1.); }` });
  const sea = new T.Mesh(seaG, seaM); sea.frustumCulled = false; scene.add(sea);
  // 体：太い紡錘形。大きなくちばし
  const wht = lin('#f7f5ee'), gry = lin('#aeb6b4'), pk = lin('#e8a878'), blk = lin('#1c2022');
  loft(S, [[0, .98, .05, .02, .02], [.05, .93, .1, .04, .035], [.13, .76, .13, .045, .04], [.17, .7, .13, .1, .085], [.24, .56, .13, .125, .11], [.34, .36, .08, .13, .13], [.52, 0, 0, .2, .2], [.7, -.36, .01, .16, .16], [.86, -.68, .05, .07, .1], [1, -.98, .06, .012, .13]], 60, 28, (u, c, s) => u < .165 ? mix(pk, lin('#f3cfa8'), noise(u * 40) * .3 + .3) : mix(wht, gry, smooth(.86, 1, u) * .6 + smooth(.2, 1, -c) * 0), new T.MeshStandardMaterial({ vertexColors:true, roughness:.7 }), bird);
  for (const z of [1, -1]){ const e = S.add(new T.SphereGeometry(.024, 14, 10), S.mat('#15100e', .1), bird); e.position.set(.63, .16, z * .098); const br = S.add(new T.SphereGeometry(.04, 14, 10), S.mat('#8d9694', .8), bird); br.scale.set(1.5, .5, .35); br.position.set(.645, .19, z * .094); }
  // 翼：細長い（翼幅は体の長さの約3倍）。ひじと手首で折れ、上から見ると浅いM。先は黒い
  const wt = (und) => tex(T, 1024, 128, (g, w, h) => { g.fillStyle = und ? '#f6f4ec' : '#f3f1e9'; g.fillRect(0, 0, w, h); const r = rng(7); for (let i = 0; i < 64; i++){ const x = i / 63 * w, pr = i > 44; g.save(); g.beginPath(); g.moveTo(x - (pr ? 60 : 16), h * .3); g.quadraticCurveTo(x - 8, h * .5, x + (pr ? 6 : 0), h * 1.02); g.lineTo(x + 16, h * 1.02); g.lineTo(x + 4, h * .3); g.closePath(); g.fillStyle = und ? (pr ? `rgba(70,72,72,${inv(44, 62, i) * .9})` : 'rgba(170,172,166,.2)') : (pr ? '#26292b' : `rgba(44,48,50,${.55 + r() * .3})`); g.fill(); g.strokeStyle = 'rgba(240,240,232,.35)'; g.lineWidth = 1.5; g.stroke(); g.restore(); }
    if (!und){ const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, 'rgba(40,44,46,0)'); q.addColorStop(.35, 'rgba(40,44,46,.55)'); q.addColorStop(1, 'rgba(24,27,29,1)'); g.fillStyle = q; g.fillRect(0, 0, w, h * .5); } else { g.fillStyle = '#26292b'; g.fillRect(w * .2, 0, w * .8, h * .07); const q = g.createLinearGradient(w * .84, 0, w, 0); q.addColorStop(0, 'rgba(30,33,35,0)'); q.addColorStop(.5, 'rgba(30,33,35,.95)'); g.fillStyle = q; g.fillRect(0, 0, w, h); } });
  const mT = wt(false), mB = wt(true), wings = [1, -1].map(z => ({ z, m:sheet(S, 40, 7, new T.MeshStandardMaterial({ map:mT, roughness:.75, side:z > 0 ? T.FrontSide : T.BackSide }), new T.MeshStandardMaterial({ map:mB, roughness:.75, side:z > 0 ? T.BackSide : T.FrontSide }), bird) }));
  const chord = curve([[0, .4], [.2, .37], [.45, .32], [.7, .25], [.9, .15], [1, .015]]), LW = 2.05;
  const wpt = (z, u, v, load, tuck, o) => { const r = u * LW, sweep = u < .42 ? u * .32 : .134 - (u - .42) * (.42 + tuck * .5), up = .05 + Math.sin(u * PI * .52) * (.16 + load * .1) + load * .34 * u * u * u - .1 * u, c = chord(u)[0]; o[0] = .2 + sweep * 1.1 - v * c; o[1] = .1 + up + Math.sin(v * PI) * c * .13 - v * c * .1; o[2] = z * (.1 + r * (1 - tuck * .06 * u) * (1 - load * .05 * u)); return o; };
  // 通った跡：高い所は明るい橙、低い所は濃い青緑
  const RN = 200, rg = new T.BufferGeometry(), RP = new Float32Array((RN + 1) * 6), RC = new Float32Array((RN + 1) * 8), RI = []; for (let i = 0; i < RN; i++) RI.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); rg.setAttribute('position', new T.BufferAttribute(RP, 3)); rg.setAttribute('color', new T.BufferAttribute(RC, 4)); rg.setIndex(RI); const rib = new T.Mesh(rg, new T.MeshBasicMaterial({ vertexColors:true, transparent:true, side:T.DoubleSide, depthWrite:false, toneMapped:false })); rib.frustumCulled = false; scene.add(rib);
  // 風：高いほど速く、長い線。海面の近くは短く遅い
  const WN = narrow ? 90 : 150, wm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color:'#fffdf4', transparent:true, opacity:.8, depthWrite:false, toneMapped:false }), WN), r = rng(21), ws = [...Array(WN)].map(() => ({ x:r() * 46, y:.5 + Math.pow(r(), .8) * 8.6, z:r() * 40 })), M = new T.Matrix4(); wm.frustumCulled = false; scene.add(wm);
  const windAt = (y) => 3 + 5.2 * Math.log(1 + y * 1.4);

  const P0 = {}, P1 = {}, P2 = {}, f = new T.Vector3(), upv = new T.Vector3(), rt = new T.Vector3(), acc = new T.Vector3(), Q = new T.Matrix4(), o3 = [0, 0, 0], hi = lin('#f08a2c'), lo = lin('#0f5e63');
  const at = (t) => t + ALB_T * .8, look = new T.Vector3();
  // 翼の先が水をかすめた所に残る、白い筋としぶき
  const FN = 420, fp = new Float32Array(FN * 3), fc = new Float32Array(FN * 4), fs = [...Array(FN)].map(() => ({ life:9, x:0, y:0, z:0 })), fg = new T.BufferGeometry(); let fi = 0; fg.setAttribute('position', new T.BufferAttribute(fp, 3)); fg.setAttribute('color', new T.BufferAttribute(fc, 4));
  const spray = new T.Points(fg, new T.PointsMaterial({ size:.17, vertexColors:true, transparent:true, depthWrite:false, toneMapped:false, map:tex(T, 32, 32, (g) => { const q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); }) })); spray.frustumCulled = false; scene.add(spray);
  let load = 0, y = 0;
  S.sim = (dt, t) => { pose(t); const s = Math.sign(-rt.y) || 1, tx = P0.x + rt.x * s * LW * .98, tz = P0.z + rt.z * s * LW * .98, ty = y - Math.abs(rt.y) * LW * .95, sea = wave(tx, tz, t);
    if (ty - sea < .32 && Math.abs(rt.y) > .3) for (let i = 0; i < 4; i++){ const o = fs[fi++ % FN]; Object.assign(o, { life:0, max:1 + r() * 1.1, x:tx + (r() - .5) * .12, y:sea + .05, z:tz + (r() - .5) * .08, vx:1.6 * r(), vy:i ? .9 + r() * 1.5 : 0, vz:(r() - .5) * .6 }); }
    for (const o of fs){ if (o.life > 5) continue; o.life += dt; o.vy -= 4.6 * dt; o.x += o.vx * dt; o.z += o.vz * dt; o.vx *= .97; o.y = Math.max(wave(o.x, o.z, t) + .05, o.y + o.vy * dt); } };
  const pose = (t) => { const tt = at(t), e = .12; albPath(tt, P0); albPath(tt - e, P1); albPath(tt + e, P2); const ph = mod(tt / ALB_T, 1);
    f.set(P2.x - P1.x, P2.y - P1.y, P2.z - P1.z).multiplyScalar(1 / (2 * e)); const sp = f.length(); acc.set(P2.x + P1.x - 2 * P0.x, P2.y + P1.y - 2 * P0.y, P2.z + P1.z - 2 * P0.z).multiplyScalar(1 / (e * e)); f.normalize();
    // 傾き：曲がる力と重さの合力の向きに、背中を向ける
    upv.set(acc.x, acc.y + 2.05, acc.z); upv.addScaledVector(f, -upv.dot(f)); load = clamp(upv.length() / 2.05 - .8, 0, 1.6); upv.normalize(); rt.crossVectors(f, upv).normalize(); Q.makeBasis(f, upv, rt); bird.quaternion.setFromRotationMatrix(Q);
    y = P0.y; const tipY = -Math.abs(rt.y) * LW * .96; const low = wave(P0.x + rt.x * Math.sign(-rt.y) * LW, P0.z + rt.z * Math.sign(-rt.y) * LW, t); y = Math.max(y, low - tipY + .1); return ph; };
  S.frame = (dt, t) => { const ph = pose(t), tt = at(t); bird.position.set(P0.x, y, P0.z);
    fs.forEach((o, i) => { fp[i * 3] = o.x; fp[i * 3 + 1] = o.y; fp[i * 3 + 2] = o.z; fc.set([1, 1, .96, o.life > 5 ? 0 : clamp(1 - o.life / o.max)], i * 4); }); fg.attributes.position.needsUpdate = fg.attributes.color.needsUpdate = true;
    const tuck = smooth(.62, .85, ph) * (1 - smooth(.93, 1, ph)); wings.forEach(w => w.m.put((u, v, o) => wpt(w.z, u, v, load + .04 * Math.sin(t * 7 + u * 4), tuck, o)));
    for (let i = 0; i <= RN; i++){ const q = tt - i / RN * ALB_T * 1.02 - .06; albPath(q, P1); const h = clamp((P1.y - .9) / ALB.H), c = mix(lo, hi, h), a = Math.pow(1 - i / RN, .7) * .85, wd = .05 + .05 * h; RP.set([P1.x - .3, P1.y + wd, P1.z, P1.x - .3, P1.y - wd, P1.z], i * 6); RC.set([...c, a, ...c, a], i * 8); } rg.attributes.position.needsUpdate = rg.attributes.color.needsUpdate = true;
    ws.forEach((k, i) => { const v = windAt(k.y), z = mod(k.z + v * t, 33) - 29, x = P0.x + mod(k.x - P0.x, 46) - 23, L = v * .16; near = Math.hypot(x - cam.position.x, k.y - cam.position.y, z - cam.position.z) > 7.5 ? 1 : 0; M.makeScale(.018 * near, .018 * near, L * near); M.setPosition(x, k.y, z); wm.setMatrixAt(i, M); }); wm.instanceMatrix.needsUpdate = true;
    U.t.value = t; U.c.value.set(Math.round(P0.x / 2) * 2, 0, 0); U.sd.value.set(P0.x, P0.z - .2, clamp(1 - (y - .8) / 3.5) * .62, 0); { const l = Math.hypot(rt.x, rt.z) || 1; U.sr.value.set(rt.x / l, rt.z / l); }
    // カメラ：手前の低い所から追う。低い切り返しは、いちばん近くを通る
    const cz = narrow ? 13.5 : 11.4; cam.position.set(P0.x + (narrow ? 6.6 : 5.8), 2.7 + y * .3, P0.z * .62 + cz * .46); look.set(P0.x - (narrow ? .3 : 1), lerp(1.3, y, .78), P0.z * .9 - .5); cam.lookAt(look);
    if (S.sun){ S.sun.position.set(P0.x - 5, 9, P0.z + 5); S.sun.target.position.set(P0.x, y, P0.z); }
    if (ph > .9 || ph < .14) say('海面すれすれ：弱い風の中で向きを変える'); else if (ph < .42) say('風上へ上がる：上ほど強い風を受け取る'); else if (ph < .62) say('てっぺんで、風下へ曲がる'); else say('風下へ下りる：高さを速さに変える'); };
};
/* ---------- 5. 雁のV字：前の鳥の翼が通った所を、翼の先でなぞる（2D・木版画） ---------- */
const layer = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.round(w * d); c.height = Math.round(h * d); const g = c.getContext('2d'); g.scale(d, d); draw(g, w, h); return c; };
const GEESE = { T:1.6, L:4.2, dx:1.42, b:1.12, w:.5 };
// 翼の動き。q：0＝いちばん上。返り値は 腕の角度・手の角度・手首の折れ（0〜1）
const gooseBeat = (q) => { const c = Math.cos(q * TAU), s2 = Math.cos((q - .1) * TAU), up = Math.max(0, Math.sin((q - .5) * TAU)); return [(.1 + .48 * c) - up * .05, .02 + .66 * s2 - up * .4, up]; };
items.geese = (el) => {
  let st; const stop = MX.view2(el, (S) => {
    const { g, w, h } = S, narrow = N(S), say = caption(S, '#f4ead0'), INK = '#1c2430';
    const Zc = 11, F = narrow ? 690 : 1000, Cx = narrow ? .75 : 1.1, Cy = narrow ? 4.1 : 1.95, hy = narrow ? -h * .3 : h * .02, cx = narrow ? w * .5 : w * .43;
    const P = (X, Y, Z) => { const d = F / (Zc - Z); return [cx + (X - Cx) * d, hy - (Y - Cy) * d, d]; };
    // 背景：和紙・ぼかし・山・湖
    const r = rng(12), bg = layer(w, h, S.dpr, (g) => {
      const q = g.createLinearGradient(0, 0, 0, h); [[0, '#17325a'], [.13, '#33587f'], [.3, '#b9c2b4'], [.42, '#efe2c2'], [.62, '#efd3a6'], [.76, '#dd8a5f'], [.8, '#c96a4a']].forEach(([a, c]) => q.addColorStop(a, c)); g.fillStyle = q; g.fillRect(0, 0, w, h);
      const ridge = (base, amp, f, seed, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 6; x += 6) g.lineTo(x, h * base - amp * h * Math.abs(noise(x / w * f, seed)) - amp * h * .25 * noise(x / w * f * 4, seed + 3)); g.lineTo(w, h); g.fill(); };
      ridge(.8, .16, 5, 3, '#54718a'); ridge(.83, .1, 8, 9, '#2c4a68'); g.fillStyle = '#e8c79a'; g.fillRect(0, h * .83, w, h); const l = g.createLinearGradient(0, h * .83, 0, h); l.addColorStop(0, '#f0dcb4'); l.addColorStop(.35, '#a9b7ae'); l.addColorStop(1, '#1f3f63'); g.fillStyle = l; g.fillRect(0, h * .83, w, h * .17);
      g.strokeStyle = 'rgba(244,234,208,.5)'; g.lineWidth = 1.2; for (let i = 0; i < 26; i++){ const y = h * (.845 + r() * .13), x = r() * w, L = 20 + r() * 80; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); g.stroke(); } });
    // 木目と紙のざらつき（最後に重ねる）
    const grain = layer(w, h, 1, (g) => { for (let y = 0; y < h; y += 2.2){ g.strokeStyle = `rgba(${r() > .5 ? '255,248,226' : '30,30,40'},${.02 + r() * .055})`; g.lineWidth = .6 + r(); g.beginPath(); for (let x = 0; x <= w; x += 24) g.lineTo(x, y + noise(x / 190, y / 26) * 7); g.stroke(); } for (let i = 0; i < w * h / 160; i++){ g.fillStyle = `rgba(255,250,232,${r() * .16})`; g.fillRect(r() * w, r() * h, 1.3, 1.3); } });
    const reed = layer(w * 2, h * .26, S.dpr, (g, W, H) => { for (const [c, n, a] of [['#2c4a68', 60, .7], ['#16273d', 70, 1]]) for (let i = 0; i < n; i++){ const x = r() * W, L = H * a * (.4 + r() * .55), b = (r() - .3) * 26; g.strokeStyle = g.fillStyle = c; g.lineWidth = 1.4 + r() * 1.6; for (const o of [0, -W, W]){ g.beginPath(); g.moveTo(x + o, H); g.quadraticCurveTo(x + o, H - L * .6, x + o + b, H - L); g.stroke(); if (r() > .35){ g.save(); g.translate(x + o + b, H - L); g.rotate(b * .03 + .2); g.beginPath(); g.ellipse(0, -6, 2.6, 11, 0, 0, TAU); g.fill(); g.restore(); } } } });
    const mist = layer(w * 2, 40, S.dpr, (g, W) => { g.fillStyle = '#f4ead0'; for (let i = 0; i < 7; i++){ const x = r() * W, L = 160 + r() * 240, y = r() * 20; for (const o of [0, -W]){ g.beginPath(); g.roundRect(x + o, y, L, 8, 4); g.roundRect(x + o + 50, y + 8, L * .7, 7, 3.5); g.fill(); } } });
    // 鳥の並び：0が先頭、+が手前の列、-が奥の列
    const ids = narrow ? [-1, 0, 1] : [-2, -1, 0, 1, 2], birds = ids.map(i => ({ i, X:Math.abs(i) * GEESE.dx, Z:i * GEESE.b * 1.93, Y:(noise(i * 3.3) * .06), off:0, rnd:[.62, .1, .4, 0, .78, .31, .55][i + 3], ph:0 }));
    const lag = (b) => Math.abs(b.i) * GEESE.dx / GEESE.L; birds.forEach(b => { b.off = lag(b); b.ph = .3 - b.off; });
    const vv = GEESE.L / GEESE.T;
    // 翼の面の上の点（s：付け根からの長さ、c：後ろ向きの長さ）を、折れた骨にそって空間へ
    const wing = (b, side, q) => { const [a1, a2, fl] = gooseBeat(q), W = GEESE.w, tw = .28 * Math.sin(q * TAU), bob = .05 * Math.cos((q + .25) * TAU); return (s, c) => { let y, z, x = c; if (s <= W){ y = Math.sin(a1) * s; z = Math.cos(a1) * s; x += -s * .22; } else { const k = s - W, e = lerp(a1, a2, Math.min(1, k * 5)); y = Math.sin(a1) * W + Math.sin(e) * k; z = Math.cos(a1) * W + Math.cos(e) * k * (1 - fl * .25); x += -W * .22 + k * (.16 + fl * .5); } return [b.X - .12 + x, b.Y + .1 + bob + y - c * tw * .5, b.Z + side * (.07 + z)]; }; };
    const poly = (pts, fill, line, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = fill; g.fill(); if (line){ g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
    const drawWing = (b, side, q) => { const f = wing(b, side, q), pr = (s, c) => { const p = f(s, c); return P(p[0], p[1], p[2]); }, k = P(b.X, 0, b.Z)[2], fl = gooseBeat(q)[2], near = side > 0, W = GEESE.w, B = GEESE.b, lw = Math.max(.6, k * .006), under = (gooseBeat(q)[0] > .12) === near ? 1 : 0;
      const c1 = under ? '#7d7166' : '#4a3c33', c2 = under ? '#a89a86' : '#8a725b', c3 = under ? '#c9bca2' : '#a58d70', ln = '#efe2c2';
      // 次列風切（後ろのふち）→ 初列風切（手から扇に開く）→ 雨おおい → 前のふち
      for (let i = 0; i < 9; i++){ const s = lerp(.02, W + .04, i / 8), L = lerp(.36, .4, i / 8), e = .038; poly([pr(s - e, .06), pr(s + e, .06), pr(s + e * 1.1, L * .86), pr(s, L), pr(s - e * 1.1, L * .88)], c1, ln, lw); }
      for (let i = 0; i < 9; i++){ const u = i / 8, a = lerp(.02, 1.18 - fl * .5, Math.pow(u, 1.1)), L = lerp(.4, B - W + .02, Math.pow(u, .7)), s0 = W + u * .12, sx = Math.sin(a), cx1 = Math.cos(a), e = .034 * (1 - u * .25), nx = cx1, nc = -sx; const pt = (d, o) => pr(s0 + sx * d + nx * o, .05 + cx1 * d + nc * o); poly([pt(0, -e), pt(L * .55, -e * 1.25), pt(L * .93, -e * .8), pt(L, 0), pt(L * .9, e), pt(0, e)], u > .4 ? '#2a2422' : c1, ln, lw); }
      const cov = (d0, d1, col, n) => { for (let i = 0; i < n; i++){ const s = lerp(.0, W + .1, i / (n - 1)), e = (W + .1) / n * .62; poly([pr(s - e, d0), pr(s + e, d0), pr(s + e, d1 * .85), pr(s, d1), pr(s - e, d1 * .85)], col, ln, lw * .8); } }; cov(.03, .2, c2, b.i < 0 ? 6 : 9); if (b.i >= 0) cov(.0, .1, c3, 8);
      poly([pr(0, -.02), pr(W * .5, -.035), pr(W, -.03), pr(W + .22, .0), pr(B - .06, .03), pr(W + .2, .05), pr(W, .05), pr(0, .06)], c2, null); };
    const body = (b, q) => { const [x, y, k] = P(b.X, b.Y + .05 * Math.cos((q + .25) * TAU), b.Z); g.save(); g.translate(x, y); g.scale(k, -k); g.lineWidth = .012; g.lineJoin = 'round';
      const out = () => { g.beginPath(); g.moveTo(-.79, .055); g.bezierCurveTo(-.74, .12, -.68, .135, -.62, .11); g.bezierCurveTo(-.5, .075, -.42, .085, -.3, .1); g.bezierCurveTo(-.12, .15, .12, .14, .3, .07); g.lineTo(.56, .045); g.lineTo(.56, .0); g.lineTo(.36, -.045); g.bezierCurveTo(.16, -.17, -.14, -.18, -.3, -.06); g.bezierCurveTo(-.42, .0, -.52, .0, -.62, .02); g.bezierCurveTo(-.68, .012, -.74, .015, -.79, .055); g.closePath(); };
      g.fillStyle = '#5d483a'; g.beginPath(); g.moveTo(.2, .02); g.lineTo(.62, .075); g.lineTo(.64, -.01); g.lineTo(.2, -.05); g.fill(); g.strokeStyle = '#efe2c2'; g.stroke(); out(); g.fillStyle = '#8b715a'; g.fill(); g.save(); g.clip(); g.fillStyle = '#cbb896'; g.beginPath(); g.ellipse(-.04, -.15, .34, .12, 0, 0, TAU); g.fill(); g.fillStyle = '#f4ead0'; g.beginPath(); g.ellipse(.4, -.06, .17, .07, -.2, 0, TAU); g.fill(); g.fillStyle = '#5d4637'; g.beginPath(); g.ellipse(-.62, .08, .3, .12, .06, 0, TAU); g.fill(); g.fillStyle = INK; for (const [X, a] of [[-.16, .05], [-.06, .07], [.05, .06], [.14, .05]]){ g.save(); g.translate(X, -.12); g.rotate(.3); g.fillRect(-.012, -a, .026, a * 1.6); g.restore(); } g.restore();
      g.fillStyle = '#f4ead0'; g.beginPath(); g.ellipse(-.735, .068, .022, .042, .2, 0, TAU); g.fill(); g.fillStyle = '#e2702f'; g.beginPath(); g.moveTo(-.745, .1); g.quadraticCurveTo(-.82, .075, -.865, .035); g.quadraticCurveTo(-.8, .015, -.745, .03); g.closePath(); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(-.69, .088, .013, 0, TAU); g.fill(); out(); g.strokeStyle = INK; g.lineWidth = .013; g.stroke(); g.restore(); };
    const tipAt = (b, side, q) => wing(b, side, q)(GEESE.b - .02, .06);
    // 翼の先が通った線。空気の中に残り、後ろへ流れていく
    const trail = (b, side, len, draw) => { const pts = []; for (let i = 0; i <= 36; i++){ const tau = i / 36 * len, p = tipAt(b, side, b.ph - tau / GEESE.T); pts.push(P(p[0] + vv * tau, p[1], lerp(p[2], b.Z + side * GEESE.b * .965, smooth(0, .22, tau)))); } draw(pts); };
    const stroke = (pts, col, lw, dy = 0, a = 1) => { g.strokeStyle = col; g.lineCap = 'butt'; g.lineJoin = 'round'; for (let j = 0; j < 9; j++){ const s = Math.floor(j * (pts.length - 1) / 9), e = Math.floor((j + 1) * (pts.length - 1) / 9); g.globalAlpha = a * (1 - j * .1); g.lineWidth = lw * (1 - j * .075) * pts[s][2] / 90; g.beginPath(); for (let i = s; i <= e; i++) g.lineTo(pts[i][0], pts[i][1] - dy * pts[i][2]); g.stroke(); } g.globalAlpha = 1; };
    let fit = 1;
    S.sim = (dt, t) => { const on = st.m === 0; birds.forEach(b => { const to = on ? lag(b) : b.rnd; b.off = damp(b.off, to, 1.6, dt); b.ph = t / GEESE.T - b.off + .3; }); fit = damp(fit, on ? 1 : 0, 1.6, dt); };
    S.frame = (dt, t) => {
      g.drawImage(bg, 0, 0, w, h); const mx = -mod(-t * 9, w * 2); g.globalAlpha = .55; for (const o of [0, w * 2]) g.drawImage(mist, mx + o, h * .69, w * 2, 40); g.globalAlpha = 1;
      const order = [...birds].sort((a, b) => a.Z - b.Z);
      // 奥から手前へ。前の鳥の線（白）→ 後ろの鳥が通った線（朱）の順に重ねる
      for (const b of order){ const has = birds.some(o => Math.abs(o.i) === Math.abs(b.i) + 1 && (o.i > 0) === (b.i >= 0 ? true : false)); const far = b.i > 0, q = b.ph;
        if (b.i !== 0) trail(b, -Math.sign(b.i), .95, (p) => stroke(p, '#e23f1e', 5, 0, far ? 1 : .75));
        drawWing(b, -1, q); body(b, q); drawWing(b, 1, q);
        for (const s of b.i === 0 ? [-1, 1] : [Math.sign(b.i)]) if (birds.some(o => o.i === b.i + s)) trail(b, s, .98, (p) => { const a = s < 0 ? .7 : 1; stroke(p, '#17325a', 11, 0, .5 * a); stroke(p, '#fff8e4', 8, 0, a); stroke(p, '#fff8e4', 1.5, .1, .85 * a); stroke(p, '#fff8e4', 1.1, .17, .6 * a); }); }
      // 翼の先が線に重なる所
      for (const b of birds){ if (b.i === 0) continue; const a = birds.find(o => o.i === b.i - Math.sign(b.i)), s = -Math.sign(b.i), p = tipAt(b, s, b.ph), y0 = tipAt(a, -s, a.ph - (b.X - a.X) / GEESE.L)[1], ok = Math.abs(p[1] - y0) < .13, [x, y, k] = P(...p); g.fillStyle = ok ? '#e23f1e' : '#17325a'; g.beginPath(); g.arc(x, y, k * .05, 0, TAU); g.fill(); g.strokeStyle = '#fff8e4'; g.lineWidth = k * .016; g.stroke(); if (ok){ g.strokeStyle = '#e23f1e'; g.lineWidth = k * .014; g.beginPath(); g.arc(x, y, k * .1, 0, TAU); g.stroke(); } }
      const rx = -mod(-t * 46, w * 2); for (const o of [0, w * 2]) if (rx + o < w) g.drawImage(reed, rx + o, h * .84, w * 2, h * .2);
      g.drawImage(grain, 0, 0, w, h);
      if (fit > .5) say('朱い点（翼の先）が、前の鳥の白い通り道をなぞる'); else say('ばらばら：通り道の上向きの風を受け取れない'); };
  }, { cls:'mx-c-fly-tall', still:1.2, bg:'#33587f', label:'夕暮れの湖の上をV字で飛ぶ雁の木版画。後ろの鳥の翼の先が、前の鳥の翼が通った白い線をなぞる' });
  st = MX.panel(el, [['m', '羽ばたきのそろえ方', ['通り道に合わせる', 'ばらばらに羽ばたく'], 0]]);
  return stop;
};
/* ---------- 6. ムクドリの群れ：近い7羽だけを見て、暗い帯が走る（2D・点描） ---------- */
items.murmur = (el) => MX.view2(el, (S) => {
  const { g, w, h } = S, narrow = N(S), say = caption(S, '#3c2230'), NB = narrow ? 1000 : 2000, K = 7, r = rng(31);
  // 位置・速度・体の傾き（0〜1）。x 横、y 縦、z 奥行き（m のつもり）
  const X = new Float32Array(NB), Y = new Float32Array(NB), Z = new Float32Array(NB), VX = new Float32Array(NB), VY = new Float32Array(NB), VZ = new Float32Array(NB), roll = new Float32Array(NB), rest = new Float32Array(NB), wait = new Float32Array(NB), sgn = new Float32Array(NB), nb = new Int16Array(NB * K).fill(-1), fl = new Float32Array(NB);
  const RX = narrow ? 15 : 25, RY = narrow ? 9.5 : 7.8, RZ = 9; for (let i = 0; i < NB; i++){ let a, b, c; do { a = r() * 2 - 1; b = r() * 2 - 1; c = r() * 2 - 1; } while (a * a + b * b + c * c > 1); X[i] = a * RX; Y[i] = b * RY; Z[i] = c * RZ; VX[i] = 8 + r(); VY[i] = r() - .5; VZ[i] = r() - .5; fl[i] = r(); }
  // 近くの鳥を探すための升目。升ごとに、入っている鳥を数珠つなぎにしておく
  const CS = 3.4, GX = 32, GY = 16, GZ = 16, head = new Int16Array(GX * GY * GZ), link = new Int16Array(NB), cell = (v, n) => { const c = Math.floor(v / CS) + (n >> 1); return c < 1 ? 1 : c > n - 2 ? n - 2 : c; }; let step = 0; const bd = new Float32Array(K), bi = new Int16Array(K);
  const regrid = () => { head.fill(-1); for (let i = 0; i < NB; i++){ const k = cell(X[i], GX) + GX * (cell(Y[i], GY) + GY * cell(Z[i], GZ)); link[i] = head[k]; head[k] = i; } };
  const find = (i) => { for (let m = 0; m < K; m++){ bd[m] = 1e9; bi[m] = -1; } const a = cell(X[i], GX), b = cell(Y[i], GY), c = cell(Z[i], GZ), x = X[i], y = Y[i], z = Z[i]; let far = 1e9;
    for (let s = c - 1; s <= c + 1; s++) for (let q = b - 1; q <= b + 1; q++) for (let p = a - 1; p <= a + 1; p++){ let n = 0; for (let j = head[p + GX * (q + GY * s)]; j >= 0 && n < 24; j = link[j], n++){ if (j === i) continue; const dx = X[j] - x, dy = Y[j] - y, dz = Z[j] - z, d = dx * dx + dy * dy + dz * dz; if (d >= far) continue; let m = K - 1; while (m > 0 && bd[m - 1] > d){ bd[m] = bd[m - 1]; bi[m] = bi[m - 1]; m--; } bd[m] = d; bi[m] = j; far = bd[K - 1]; } }
    for (let m = 0; m < K; m++) nb[i * K + m] = bi[m]; };
  // 群れが向かう先（ゆっくり動く1点）と、ハヤブサ
  const goal = (t) => [Math.sin(t * .42) * (narrow ? 6 : 12), Math.sin(t * .63 + 1) * 2.6, Math.cos(t * .42) * 8]; const F = { x:60, y:-14, z:0, vx:0, vy:0, t:-1, on:false }, CY = 6.5; let hit = 0, seen = -9, shake = 0;
  const attack = (t, sx, sy) => { let bestI = 0, bd2 = 1e9; for (let i = 0; i < NB; i++){ const d = (X[i] - sx) ** 2 + (Y[i] - sy) ** 2; if (d < bd2){ bd2 = d; bestI = i; } } F.on = true; F.t = 0; F.x = sx; F.y = sy; F.tx = X[bestI]; F.ty = Y[bestI]; F.to = bestI; };
  const cam = (t) => { let a = 0, b = 0; for (let i = 0; i < NB; i += 9){ a += X[i]; b += Y[i]; } const n = Math.ceil(NB / 9); return [a / n, b / n]; }; let C = [0, 0], next = 1.1;
  const H = 1 / 60; S.sim = (dt, t) => {
    step++; if (step % 3 === 1) regrid(); for (let i = step % 9; i < NB; i += 9) find(i); if (step === 1) for (let i = 0; i < NB; i++) find(i);
    const [gx, gy, gz] = goal(t), c = cam(t), yaw = Math.sin(t * .31) * .7, ca = Math.cos(yaw), sa = Math.sin(yaw), bend = narrow ? 2.2 : 3.4, gvx = (goal(t + .1)[0] - gx) * 1; C[0] = damp(C[0], c[0], 1.2, dt); C[1] = damp(C[1], c[1], 1.2, dt);
    if (S.ptr.hit !== hit){ hit = S.ptr.hit; const s = w / VW; attack(t, C[0] + (S.ptr.px - w * .5) / s, C[1] + (S.ptr.py - h * MY) / s); F.x += (F.x > C[0] ? 1 : -1) * 6; F.y -= 5; }
    if (t > next){ next = t + 5.4; const s = (Math.floor(t / 5.4) % 2) ? -1 : 1; attack(t, C[0] * .55 + s * VW * .5, C[1] * .55 - 13); }
    if (F.on){ F.t += dt; const j = F.to, q = clamp(F.t / .75); if (q < 1){ F.px = F.x; F.py = F.y; const k = dt / Math.max(.02, .75 - F.t + dt); F.vx = (X[j] - F.x) * k / dt; F.vy = (Y[j] - F.y) * k / dt; F.x += F.vx * dt; F.y += F.vy * dt; if (q > .72 && !roll[j] && rest[j] <= 0){ wait[j] = .001; seen = t; shake = 1; F.dx = F.vx; F.dy = F.vy; } } else { F.vy -= (F.vy > 0 ? 105 : 30) * dt; F.vx *= 1 - .5 * dt; F.x += F.vx * .8 * dt; F.y += F.vy * .8 * dt; if (F.t > 3) F.on = false; } }
    for (let i = 0; i < NB; i++){
      // 群れの入れ物：ゆっくり向きを変え、くねる楕円体。外へ出た鳥だけを、そっと引き戻す
      let dx0 = X[i] - gx, dz0 = Z[i] - gz; const lx = dx0 * ca + dz0 * sa, lz = -dx0 * sa + dz0 * ca, wy = Math.sin(lx * .13 - t * .9) * bend, ly = Y[i] - gy - wy, tp = 1 - .35 * lx / RX, ex = lx / RX, ey = ly / (RY * tp), ez = lz / (RZ * tp), er = Math.sqrt(ex * ex + ey * ey + ez * ez), pull = Math.max(0, er - .8) * 34, px = -ex / (er + .01) * pull, pz = -ez / (er + .01) * pull;
      let ax = px * ca - pz * sa + gvx * .5, ay = -ey / (er + .01) * pull + 0, az = px * sa + pz * ca, mx = 0, my = 0, mz = 0, n = 0, al = 0;
      for (let m = 0; m < K; m++){ const j = nb[i * K + m]; if (j < 0) continue; n++; const dx = X[j] - X[i], dy = Y[j] - Y[i], dz = Z[j] - Z[i], d2 = dx * dx + dy * dy + dz * dz + .02; mx += VX[j]; my += VY[j]; mz += VZ[j]; const s = 9 / (d2 * Math.sqrt(d2) + .5) - .07; ax -= dx * s; ay -= dy * s; az -= dz * s; if (roll[j] > .14 && roll[j] < .6) al++; }
      if (n){ ax += (mx / n - VX[i]) * 2; ay += (my / n - VY[i]) * 2; az += (mz / n - VZ[i]) * 2; }
      // となりが身をかわすのを見たら、少し遅れて自分もかわす（1度かわしたら、しばらく休む）
      if (rest[i] > 0) rest[i] -= dt; if (roll[i] === 0 && wait[i] === 0 && rest[i] <= 0 && al > 0) wait[i] = .03 + r() * .03;
      if (wait[i] > 0){ wait[i] -= dt; if (wait[i] <= 0){ wait[i] = 0; roll[i] = .01; sgn[i] = VZ[i] > 0 ? 1 : -1; } }
      if (roll[i] > 0){ roll[i] += dt / .4; const k = Math.cos(roll[i] * TAU) * 16 * sgn[i]; ay += k * .55; az += k * .6; if (roll[i] >= 1){ roll[i] = 0; rest[i] = 3; } }
      if (F.on && F.t > .4 && F.t < 1.4){ const dx = X[i] - F.x, dy = Y[i] - F.y, d2 = dx * dx + dy * dy; if (d2 < 20){ const k = 130 / (d2 + 2); ax += dx * k; ay += dy * k; } }
      VX[i] += ax * dt; VY[i] += ay * dt; VZ[i] += az * dt; const v = Math.sqrt(VX[i] * VX[i] + VY[i] * VY[i] + VZ[i] * VZ[i]) || 1, to = clamp(v, 5, 12), f = 1 + (to / v - 1) * .2; VX[i] *= f; VY[i] *= f; VZ[i] *= f; }
    for (let i = 0; i < NB; i++){ X[i] += VX[i] * dt; Y[i] += VY[i] * dt; Z[i] += VZ[i] * dt; } };
  const VW = narrow ? 36 : 62, MY = narrow ? .42 : .43, sc = w / VW;
  const bg = layer(w, h, S.dpr, (g) => { const q = g.createLinearGradient(0, 0, 0, h); [[0, '#b9a9b4'], [.4, '#e6b9ae'], [.72, '#f6cfa8'], [.9, '#f9e2b8']].forEach(([a, c]) => q.addColorStop(a, c)); g.fillStyle = q; g.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < w * h / 26; i++){ const x = r() * w, y = r() * h, n = noise(x / 170, y / 34, 2), up = n > .12; if (Math.abs(n) < .1) continue; g.fillStyle = up ? `rgba(255,236,214,${.18 + r() * .3})` : `rgba(140,96,122,${.05 + r() * .12})`; g.beginPath(); g.ellipse(x, y, 1.5 + r() * 3, .8 + r() * .9, 0, 0, TAU); g.fill(); }
    // 冬の木立と葦の岸
    const gy = h * .93; for (let i = 0; i < w * 1.4; i++){ const x = r() * w, y = gy + Math.pow(r(), 2) * h * .08; g.fillStyle = `rgba(${74 + r() * 30 | 0},${44 + r() * 20 | 0},${58 + r() * 20 | 0},.8)`; g.fillRect(x, y - 4 - r() * 9, 1.4, 14); } g.fillStyle = '#5a3a48'; g.fillRect(0, gy + 6, w, h); const br = (x, y, a, L, d) => { if (d > 6 || L < 2) return; const X1 = x + Math.cos(a) * L, Y1 = y + Math.sin(a) * L; g.strokeStyle = '#4c2f3e'; g.lineWidth = Math.max(.5, 5 * Math.pow(.62, d)); g.beginPath(); g.moveTo(x, y); g.lineTo(X1, Y1); g.stroke(); const n = d < 1 ? 3 : 2; for (let i = 0; i < n; i++) br(X1, Y1, a + (i - (n - 1) / 2) * (.55 + r() * .3) + (r() - .5) * .3, L * (.66 + r() * .16), d + 1); }; for (const x of narrow ? [.12, .9] : [.06, .11, .83, .9, .955]) br(w * x, gy + 8, -PI / 2 + (r() - .5) * .12, h * (.055 + r() * .035), 0); });
  const col = ['rgba(110,72,98,.6)', 'rgba(92,56,82,.8)', '#2c1526', '#1a0a16'], P = [[], [], [], []];
  S.frame = (dt, t) => { g.drawImage(bg, 0, 0, w, h); for (const L of P) L.length = 0; for (let i = 0; i < NB; i++){ const a = roll[i] > 0 ? Math.sin(roll[i] * PI) : 0, dep = clamp((Z[i] + 14) / 28), k = a > .55 ? 3 : a > .15 ? 2 : dep > .5 ? 1 : 0; P[k].push(i); }
    const cx = w * .5, cy = h * MY; P.forEach((L, k) => { g.fillStyle = col[k]; g.beginPath(); for (const i of L){ const x = cx + (X[i] - C[0] * .55) * sc, y = cy + (Y[i] - C[1] * .55) * sc, a = roll[i] > 0 ? Math.sin(roll[i] * PI) : 0, v = Math.sqrt(VX[i] * VX[i] + VY[i] * VY[i]) || 1, ux = VX[i] / v, uy = VY[i] / v, s = sc * (.92 + Z[i] * .016), L1 = s * .24, W1 = s * (.07 + .05 * Math.abs(Math.sin(t * 34 + fl[i] * 40)) + a * .23);
        // 1羽は、ひし形の翼と細い体
        g.moveTo(x + ux * L1, y + uy * L1); g.lineTo(x - uy * W1 - ux * L1 * .3, y + ux * W1 - uy * L1 * .3); g.lineTo(x - ux * L1, y - uy * L1); g.lineTo(x + uy * W1 - ux * L1 * .3, y - ux * W1 - uy * L1 * .3); g.closePath(); g.fill(); g.beginPath(); } });   // 1羽ずつ塗る（全部を1つの道にまとめると、かえって重い）
    if (F.on){ const x = cx + (F.x - C[0] * .55) * sc, y = cy + (F.y - C[1] * .55) * sc, a = Math.atan2(F.vy, F.vx), s = sc * (narrow ? 1.25 : 1.35), k = clamp(F.t / .75), o = lerp(1, .28, k) + smooth(.8, 1.5, F.t) * .6; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#c23a1c'; g.beginPath(); g.moveTo(s, 0); g.quadraticCurveTo(s * .5, -s * .28, s * .1, -s * .22); g.quadraticCurveTo(-s * .1, -s * 1.3 * o, -s * .75, -s * 1.25 * o); g.quadraticCurveTo(-s * .4, -s * .5 * o, -s * .45, -s * .14); g.lineTo(-s * 1.15, -s * .16); g.lineTo(-s * 1.15, s * .16); g.lineTo(-s * .45, s * .14); g.quadraticCurveTo(-s * .4, s * .5 * o, -s * .75, s * 1.25 * o); g.quadraticCurveTo(-s * .1, s * 1.3 * o, s * .1, s * .22); g.quadraticCurveTo(s * .5, s * .28, s, 0); g.fill(); g.restore(); }
    let on = 0; for (let i = 0; i < NB; i += 5) if (roll[i] > 0) on++; if (F.on && F.t < .6) say('ハヤブサが来る'); else if (on > NB / 260) say('身をかわす動きが、となりへ、となりへ：暗い帯が走る'); else say('1羽は、近い7羽だけに合わせている'); };
}, { cls:'mx-c-fly-tall', still:2.35, bg:'#e6b9ae', label:'夕空のムクドリの群れ。赤いハヤブサが近づくと、身をかわす動きが暗い帯になって群れの中を走る' });
/* ---------- 7. トンボの4枚：前と後ろのずれで、飛び方が変わる（SVG・図面） ---------- */
const DRA = { T:1.5, A:34.5 * D2R };
items.dragon = (el) => {
  let st; const stop = MX.view2(el, (S) => {
    const { w, h } = S, narrow = N(S), INK = '#22332f', RED = '#c23a1a', BLU = '#1c5f8f', say = caption(S, INK), NS = 'http://www.w3.org/2000/svg';
    const cx = narrow ? w * .375 : w * .345, cy = narrow ? h * .385 : h * .55, k = narrow ? w * .355 : Math.min(h * .52, w * .2);
    // 視点：ほぼ真横、少し前と上から
    const ya = 24 * D2R, pi = 14 * D2R, pr = (x, y, z) => { const X = x * Math.cos(ya) + z * Math.sin(ya) * .8, Z = -x * Math.sin(ya) + z * Math.cos(ya); return [X * k, -(y * Math.cos(pi) - Z * Math.sin(pi)) * k]; };
    const F = (v) => v.toFixed(1), P = (p) => F(p[0]) + ' ' + F(p[1]);
    // 右（スマホは下）の図の場所
    const D = narrow ? { x:62, y:h - 74, r:42 } : { x:w * .72, y:h * .32, r:Math.min(62, h * .185) }, G = narrow ? { x:122, y:h - 132, w:w - 136, h:116 } : { x:w * .655, y:h * .6, w:w * .315, h:h * .34 };
    const grid = (id, s, c, sw) => `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><path d="M${s} 0H0V${s}" fill="none" stroke="${c}" stroke-width="${sw}"/></pattern>`;
    S.box.insertAdjacentHTML('beforeend', `<svg class="mx-c-fly-svg" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs>${grid('cfd-a', 14, '#c9d3c0', .7)}${grid('cfd-b', 70, '#a7b8a2', 1.1)}<clipPath id="cfd-c"><rect x="${G.x}" y="${G.y}" width="${G.w}" height="${G.h}"/></clipPath><pattern id="cfd-h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M0 0V5" stroke="${INK}" stroke-width="1.1"/></pattern></defs>
      <rect width="${w}" height="${h}" fill="#eceede"/><g data-grid><rect x="-140" y="-140" width="${w + 280}" height="${h + 280}" fill="url(#cfd-a)"/><rect x="-140" y="-140" width="${w + 280}" height="${h + 280}" fill="url(#cfd-b)"/></g>
      <g data-fly><g data-w></g><g data-body></g><g data-w2></g></g>
      <g data-dial transform="translate(${D.x} ${D.y})"><circle r="${D.r}" fill="#f7f7ec" stroke="${INK}" stroke-width="1.6"/>${[...Array(24)].map((_, i) => { const a = i / 24 * TAU, L = i % 6 ? 5 : 10; return `<path d="M${F(Math.cos(a) * D.r)} ${F(Math.sin(a) * D.r)}L${F(Math.cos(a) * (D.r - L))} ${F(Math.sin(a) * (D.r - L))}" stroke="${INK}" stroke-width="1"/>`; }).join('')}<path data-arc fill="#e9b23c" fill-opacity=".55"/><path data-h1 stroke="${RED}" stroke-width="2.6"/><path data-h2 stroke="${BLU}" stroke-width="2.6"/><circle data-d1 r="6.5" fill="${RED}"/><circle data-d2 r="6.5" fill="${BLU}"/><circle r="3" fill="${INK}"/></g>
      <g font-family="${FONT.replace(/"/g, "'")}" font-weight="700" fill="${INK}"><text data-deg x="${narrow ? D.x : D.x + D.r + 20}" y="${narrow ? D.y - D.r - 12 : D.y + 2}" font-size="${narrow ? 20 : 34}" text-anchor="${narrow ? 'middle' : 'start'}"></text>${narrow ? '' : `<text x="${D.x + D.r + 21}" y="${D.y + 24}" font-size="12.5" font-weight="500">前後の羽ばたきのずれ</text>`}</g>
      <rect x="${G.x}" y="${G.y}" width="${G.w}" height="${G.h}" fill="#f7f7ec" stroke="${INK}" stroke-width="1.2"/><g clip-path="url(#cfd-c)"><path data-sum fill="url(#cfd-h)" stroke="${INK}" stroke-width="1.6"/><path data-g1 fill="none" stroke="${RED}" stroke-width="2.4"/><path data-g2 fill="none" stroke="${BLU}" stroke-width="2.4"/></g><path d="M${G.x} ${F(G.y + G.h * .56)}h${G.w}" stroke="${INK}" stroke-width=".8" stroke-dasharray="3 3"/>
      <g font-family="${FONT.replace(/"/g, "'")}" font-size="12" font-weight="700"><rect x="${G.x + 5}" y="${G.y + 4}" width="${narrow ? 88 : 116}" height="17" fill="#f7f7ec"/><text x="${G.x + 8}" y="${G.y + 17}"><tspan fill="${RED}">前の翼</tspan><tspan dx="8" fill="${BLU}">後ろの翼</tspan></text><rect x="${G.x + 5}" y="${F(G.y + G.h * .56 + 3)}" width="80" height="16" fill="#f7f7ec"/><text x="${G.x + 8}" y="${F(G.y + G.h * .56 + 16)}" fill="${INK}">支える力の合計</text></g></svg>`);
    const q = (s) => S.box.querySelector(s), mk = (p, a, t = 'path') => { const e = document.createElementNS(NS, t); for (const n in a) e.setAttribute(n, a[n]); p.append(e); return e; };
    // 翼の形と脈。u：付け根→先、v：前のふち→後ろのふち
    const shape = (hind) => { const L = hind ? 1.18 : 1.24, lead = (u) => .018 * Math.sin(u * PI) - .045 * Math.pow(u, 6), ch = curve(hind ? [[0, .1], [.08, .28], [.25, .4], [.5, .36], [.78, .28], [.93, .17], [1, .02]] : [[0, .05], [.12, .15], [.35, .24], [.62, .29], [.82, .25], [.94, .16], [1, .02]]), pt = (u, v) => [u * L, -lead(u) + v * ch(u)[0]]; const outline = [], veins = [], cells = [], r = rng(hind ? 5 : 3);
      for (let i = 0; i <= 22; i++) outline.push(pt(i / 22, 0)); for (let i = 21; i >= 0; i--) outline.push(pt(i / 22, 1));
      const long = [.07, .15, .3, .46, .62, .8]; long.forEach((v0, j) => { const e = j < 2 ? .98 : lerp(.96, .5, (j - 2) / 3), L2 = []; for (let i = 0; i <= 12; i++){ const t = i / 12, u = t * e; L2.push(pt(u, clamp(v0 * lerp(.9, 1, t) + Math.pow(t, 3) * (j < 2 ? 0 : (1 - v0) * .8)))); } veins.push(L2); });
      const at = (j, u) => { if (j < 0) return pt(u, 0); if (j > 5) return pt(u, 1); const L2 = veins[j], e = L2[12][0] / L, x = clamp(u / e) * 12, i = Math.min(11, Math.floor(x)), f = x - i; return [lerp(L2[i][0], L2[i + 1][0], f), lerp(L2[i][1], L2[i + 1][1], f)]; };
      for (let j = -1; j < 6; j++){ const e = j < 1 ? .96 : j < 5 ? lerp(.95, .55, (j - 1) / 4) : .5, n = j < 1 ? 20 : 15; for (let i = 1; i < n; i++){ const u = (i + (r() - .5) * .3) / n * e; const a = at(j, u), b = at(j + 1, u + .006); if (Math.abs(a[1] - b[1]) > .008) cells.push([a, b]); } }
      return { L, outline, veins, cells, pt, mark:[pt(.84, .005), pt(.92, .005), pt(.915, .1), pt(.835, .1)], tip:pt(.99, .3) }; };
    const SH = [shape(0), shape(1)], root = [[-.15, .1], [.12, .115]];
    // 羽ばたき：止まっている時の面は水平から約50度。上がると後ろへ、下がると前へ
    const sp = 52 * D2R, place = (i, z, ph, amp) => { const f = Math.cos(ph) * amp + .1, tw = -Math.sin(ph), a = .5 + tw * .62, cf = Math.cos(f), sf = Math.sin(f), [rx, ry] = root[i]; return (s, c) => pr(rx + s * sf * Math.cos(sp) + c * Math.cos(a) * 1, ry + s * sf * Math.sin(sp) - c * Math.sin(a) * .9, z * (.06 + s * cf)); };
    const wings = []; for (const z of [-1, 1]) for (const i of [1, 0]){ const p = q(z < 0 ? '[data-w]' : '[data-w2]'), c = i ? BLU : RED, tr = mk(p, { fill:'none', stroke:c, 'stroke-width':1.4, 'stroke-dasharray':'2 4', opacity:.8 }), e = { z, i, tr, f:mk(p, { fill:i ? '#7fb2d2' : '#ef9a78', 'fill-opacity':z < 0 ? .26 : .36 }), v:mk(p, { fill:'none', stroke:c, 'stroke-width':narrow ? .55 : .8, opacity:z < 0 ? .45 : .75 }), o:mk(p, { fill:'none', stroke:c, 'stroke-width':narrow ? 1.6 : 2.3, 'stroke-linejoin':'round', opacity:z < 0 ? .7 : 1 }), m:mk(p, { fill:c }), d:mk(p, { r:narrow ? 3.4 : 5, fill:c, stroke:'#eceede', 'stroke-width':1.5 }, 'circle') }; wings.push(e); }
    // 体：10の節がある細長い腹、胸、大きな目
    { const b = q('[data-body]'), tube = (pts) => { const a = [], c = []; pts.forEach(([x, y, r], i) => { const A = pts[Math.max(0, i - 1)], B = pts[Math.min(pts.length - 1, i + 1)], p0 = pr(A[0], A[1], 0), p1 = pr(B[0], B[1], 0), L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, nx = -(p1[1] - p0[1]) / L * r * k, ny = (p1[0] - p0[0]) / L * r * k, m = pr(x, y, 0); a.push([m[0] + nx, m[1] + ny]); c.push([m[0] - nx, m[1] - ny]); }); return [a, c]; };
      const ab = (s) => [.24 + s * 1.42, .02 - .05 * Math.sin(s * 2.6) - s * .05, s < .12 ? lerp(.085, .052, s / .12) : s > .86 ? lerp(.05, .036, (s - .86) / .14) : .052 + .01 * Math.sin((s - .12) * 4)], line = (L) => L.map((p, i) => (i ? 'L' : 'M') + P(p)).join('');
      const whole = [...Array(31)].map((_, i) => ab(i / 30)), [A, B] = tube(whole); mk(b, { d:line(A) + 'L' + [...B].reverse().map(P).join('L') + 'Z', fill:'#f7f7ec', stroke:INK, 'stroke-width':1.9, 'stroke-linejoin':'round' }); mk(b, { d:line(B) + 'L' + [...B].reverse().map((p, i) => { const a = A[30 - i]; return P([lerp(p[0], a[0], .42), lerp(p[1], a[1], .42)]); }).join('L') + 'Z', fill:'url(#cfd-h)', opacity:.75 });
      for (let i = 1; i < 10; i++){ const s = Math.pow(i / 10, .9), [U, V] = tube([ab(s - .01), ab(s), ab(s + .01)]); mk(b, { d:`M${P(U[1])}Q${F((U[1][0] + V[1][0]) / 2 + 4)} ${F((U[1][1] + V[1][1]) / 2)} ${P(V[1])}`, fill:'none', stroke:INK, 'stroke-width':1.5 }); } const e0 = pr(1.66, -.07, 0); mk(b, { d:`M${P(e0)}l${F(k * .07)} -4M${P(e0)}l${F(k * .065)} 5`, stroke:INK, 'stroke-width':2.2, 'stroke-linecap':'round' });
      // 足は胸の下にたたむ
      for (const [x, a] of [[-.24, -1], [-.14, -.4], [-.02, .2]]){ const p0 = pr(x, -.1, .05), p1 = pr(x + a * .1 - .05, -.27, .1), p2 = pr(x + a * .06 + .05, -.33, .1); mk(b, { d:`M${P(p0)}L${P(p1)}L${P(p2)}`, fill:'none', stroke:INK, 'stroke-width':narrow ? 1.4 : 2, 'stroke-linejoin':'round', 'stroke-linecap':'round' }); }
      const th = pr(.0, .01, 0), R = k; mk(b, { d:`M${F(th[0] - .33 * R)} ${F(th[1] + .01 * R)}C${F(th[0] - .3 * R)} ${F(th[1] - .17 * R)} ${F(th[0] - .1 * R)} ${F(th[1] - .2 * R)} ${F(th[0] + .08 * R)} ${F(th[1] - .16 * R)}S${F(th[0] + .3 * R)} ${F(th[1] - .06 * R)} ${F(th[0] + .27 * R)} ${F(th[1] + .03 * R)}S${F(th[0] + .06 * R)} ${F(th[1] + .15 * R)} ${F(th[0] - .1 * R)} ${F(th[1] + .15 * R)}S${F(th[0] - .33 * R)} ${F(th[1] + .1 * R)} ${F(th[0] - .33 * R)} ${F(th[1] + .01 * R)}Z`, fill:'#f7f7ec', stroke:INK, 'stroke-width':2 }); for (const o of [-.16, -.02, .11]) mk(b, { d:`M${F(th[0] + o * R)} ${F(th[1] - .165 * R)}q${F(-.05 * R)} ${F(.17 * R)} ${F(-.09 * R)} ${F(.29 * R)}`, fill:'none', stroke:INK, 'stroke-width':1.3 }); mk(b, { d:`M${F(th[0] - .26 * R)} ${F(th[1] + .06 * R)}q${F(.26 * R)} ${F(.12 * R)} ${F(.5 * R)} ${F(-.02 * R)}q${F(-.2 * R)} ${F(.13 * R)} ${F(-.36 * R)} ${F(.11 * R)}z`, fill:'url(#cfd-h)' });
      const hd = pr(-.42, .03, 0); mk(b, { d:`M${F(hd[0] - .05 * R)} ${F(hd[1] + .12 * R)}q${F(-.1 * R)} ${F(-.02 * R)} ${F(-.09 * R)} ${F(-.1 * R)}`, fill:'#f7f7ec', stroke:INK, 'stroke-width':1.8 }); mk(b, { cx:F(hd[0] - .045 * R), cy:F(hd[1] - .02 * R), rx:F(.095 * R), ry:F(.125 * R), fill:'#f7f7ec', stroke:INK, 'stroke-width':1.9, transform:`rotate(-14 ${F(hd[0])} ${F(hd[1])})` }, 'ellipse'); mk(b, { cx:F(hd[0] + .015 * R), cy:F(hd[1] - .02 * R), rx:F(.1 * R), ry:F(.14 * R), fill:'#cfd9c4', stroke:INK, 'stroke-width':2, transform:`rotate(-12 ${F(hd[0])} ${F(hd[1])})` }, 'ellipse');
      for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++){ const x = (i - 2) * .034, y = (j - 3) * .034 + (i % 2 ? .017 : 0); if ((x / .085) ** 2 + (y / .12) ** 2 < 1) mk(b, { cx:F(hd[0] + (.015 + x) * R), cy:F(hd[1] + (y - .02) * R), r:F(.0085 * R), fill:INK }, 'circle'); } }
    let ph = .2, del = PI, amp = 1, gx = 0, gy = 0, bob = 0, vb = 0, lean = 0, ox = 0, oy = 0; const push = (p) => .66 + .66 * Math.sin(p) + .1 * Math.sin(p * 2), hist = [...Array(260)].map((_, i) => { const p = ph - (260 - i) / 60 / DRA.T * TAU; return [Math.cos(p), Math.cos(p + PI), push(p) + push(p + PI)]; });
    const mode = (t) => st.m ? st.m - 1 : [0, 1, 2][Math.floor(mod(t, 14.4) / 4.8)], MODE = [[180, 0, 0, 0, 1], [90, 95, 0, -5, 1], [0, 250, 120, 13, 1.18]]; let mt = 0, last = 0, sum = 0;
    S.sim = (dt, t) => { const m = mode(t); if (m !== last){ last = m; mt = 0; } mt += dt; const M = MODE[m]; del = damp(del, M[0] * D2R, 2.6, dt); amp = damp(amp, M[4], 2.6, dt); ph += dt / DRA.T * TAU; sum = push(ph) + push(ph + del); const go = m === 2 ? .25 + .95 * sum / 3 : 1; gx = mod(gx + M[1] * go * dt, 70); gy = mod(gy + M[2] * go * dt, 70); lean = damp(lean, M[3], 2.4, dt);
      vb += (sum - 1.32 - vb * 1.5 - bob * 7) * dt * 1.6; bob += vb * dt * 3; ox = damp(ox, m === 2 ? -.06 : 0, 2, dt); oy = damp(oy, m === 2 ? .05 : 0, 2, dt); hist.push([Math.cos(ph), Math.cos(ph + del), sum]); if (hist.length > 260) hist.shift(); };
    const line = (L) => 'M' + L.map(P).join('L');
    S.frame = (dt, t) => { const A = DRA.A * amp, m = last; q('[data-grid]').setAttribute('transform', `translate(${F(gx)} ${F(gy)})`); q('[data-fly]').setAttribute('transform', `translate(${F(cx + ox * k)} ${F(cy - (bob * .5 + oy) * k)}) rotate(${F(lean)})`);
      for (const e of wings){ const s = SH[e.i], f = place(e.i, e.z, ph + (e.i ? del : 0) - (e.z < 0 ? .05 : 0), A), X = (L) => L.map(([a, b]) => f(a, b)); e.o.setAttribute('d', line(X(s.outline)) + 'Z'); e.f.setAttribute('d', line(X(s.outline)) + 'Z'); e.v.setAttribute('d', s.veins.map(L => line(X(L))).join('') + s.cells.map(L => line(X(L))).join('')); e.m.setAttribute('d', line(X(s.mark)) + 'Z'); const tp = f(...s.tip); e.d.setAttribute('cx', F(tp[0])); e.d.setAttribute('cy', F(tp[1])); const arc = []; for (let i = 0; i <= 24; i++) arc.push(place(e.i, e.z, i / 24 * TAU, A)(...s.tip)); e.tr.setAttribute('d', line(arc) + 'Z'); }
      const a1 = -PI / 2 + ph, a2 = a1 + del, R = D.r - 14, pt = (a, r) => [Math.cos(a) * r, Math.sin(a) * r]; q('[data-h1]').setAttribute('d', 'M0 0L' + P(pt(a1, R))); q('[data-h2]').setAttribute('d', 'M0 0L' + P(pt(a2, R))); [[1, a1], [2, a2]].forEach(([n, a]) => { const c = q(`[data-d${n}]`), p = pt(a, R); c.setAttribute('cx', F(p[0])); c.setAttribute('cy', F(p[1])); }); q('[data-arc]').setAttribute('d', del < .03 ? '' : `M0 0L${P(pt(a1, R * .72))}A${F(R * .72)} ${F(R * .72)} 0 ${del > PI ? 1 : 0} 1 ${P(pt(a2, R * .72))}Z`); q('[data-deg]').textContent = Math.round(del / D2R) + '°';
      const n = hist.length, xo = (i) => G.x + G.w - (n - 1 - i) / 259 * G.w, y1 = G.y + G.h * .32, y2 = G.y + G.h - 3; if (n > 2){ q('[data-g1]').setAttribute('d', line(hist.map((v, i) => [xo(i), y1 - v[0] * G.h * .17]))); q('[data-g2]').setAttribute('d', line(hist.map((v, i) => [xo(i), y1 - v[1] * G.h * .17]))); q('[data-sum]').setAttribute('d', `M${F(xo(0))} ${y2}L` + hist.map((v, i) => P([xo(i), y2 - v[2] * G.h * .115])).join('L') + `L${F(xo(n - 1))} ${y2}Z`); }
      say(['止まる：前と後ろが入れちがい。力がならされる', '進む：後ろの翼が少し先に動く', '急に逃げる：4枚そろえて、力を一度に出す'][m]); };
  }, { cls:'mx-c-fly-taller', still:2.45, bg:'#eceede', label:'トンボを横から見た図面。前の翼（朱）と後ろの翼（藍）が互いちがいに動き、右の円がずれの角度を示す' });
  st = MX.panel(el, [['m', '飛び方', ['おまかせ', '止まる', '進む', '急に逃げる'], 0]]);
  return stop;
};
/* ---------- 8. チョウゲンボウ：風の中で、頭だけが動かない（SVG・切り絵） ---------- */
items.kestrel = (el) => {
  let st; const stop = MX.view2(el, (S) => {
    const { w, h } = S, narrow = N(S), say = caption(S, '#3b2010'), NS = 'http://www.w3.org/2000/svg', k = narrow ? w / 640 : Math.min(w / 1000, h / 600), OX = narrow ? w * .335 : w * .39, OY = narrow ? h * .455 : h * .49, r = rng(17);
    const F = (v) => v.toFixed(1), rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)], pol = (p, a, L) => [p[0] + Math.cos(a * D2R) * L, p[1] + Math.sin(a * D2R) * L];
    // 風景：重ねた色紙。いちばん下に、記録の紙
    const SH = narrow ? 92 : 84, gy = h - SH, hill = (y0, a, f, s) => { let d = `M-10 ${h}`; for (let x = -10; x <= w + 10; x += 10) d += `L${x} ${F(y0 - a * (.5 + .5 * noise(x / w * f, s)))}`; return d + `L${w + 10} ${h}Z`; }, blades = (n, y0, L, s) => { let d = ''; const q = rng(s); for (let i = 0; i < n; i++){ const x = q() * (w + 20) - 10, l = L * (.5 + q() * .6), b = 8 + q() * 16; d += `M${F(x - 2.5)} ${y0}Q${F(x)} ${F(y0 - l * .6)} ${F(x + b)} ${F(y0 - l)}Q${F(x + 4)} ${F(y0 - l * .5)} ${F(x + 2.5)} ${y0}Z`; } return d; };
    S.box.insertAdjacentHTML('beforeend', `<svg class="mx-c-fly-svg" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><filter id="cfk-p" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .2  0 0 0 0 .05  0 0 0 .5 -.2"/></filter></defs>
      <rect width="${w}" height="${h}" fill="#e6ac33"/><circle cx="${F(w * (narrow ? .8 : .84))}" cy="${F(h * .24)}" r="${F(h * (narrow ? .11 : .15))}" fill="#f3cc6b"/><g data-wind fill="#f8e0a0"></g>
      <path d="${hill(gy - h * .03, h * .16, 3, 2)}" fill="#cf8a26"/><path d="${hill(gy + 6, h * .1, 5, 7)}" fill="#a9651f"/>
      <g transform="translate(${F(OX)} ${F(OY)}) scale(${k.toFixed(4)})"><g data-bird></g></g>
      <path data-look fill="none" stroke="#3b2010" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round"/><g data-g1 fill="#7c4316"><path d="${blades(narrow ? 46 : 110, gy + 10, 46, 3)}"/></g><g data-g2 fill="#4d2912"><path d="${blades(narrow ? 40 : 90, gy + 12, 34, 9)}"/></g>
      <g data-x stroke="#3b2010" stroke-width="1.4"><path d="M${F(OX)} ${narrow ? 60 : 44}V${gy - 6}M8 ${F(OY)}H${w - 8}" stroke-dasharray="7 5" opacity=".75"/><circle cx="${F(OX)}" cy="${F(OY)}" r="${narrow ? 27 : 34}" fill="none" stroke-width="2"/></g>
      <path d="M0 ${gy}H${w}V${h}H0Z" fill="#5a3010" opacity=".35" transform="translate(0 -4)"/><rect y="${gy}" width="${w}" height="${SH}" fill="#f6ecd2"/><path d="M0 ${gy + SH * .29}H${w}M0 ${gy + SH * .72}H${w}" stroke="#c9b48a" stroke-width="1"/><path data-t2 fill="none" stroke="#a83a1a" stroke-width="2.4" stroke-linejoin="round"/><path data-t1 fill="none" stroke="#1f2a2c" stroke-width="2.8" stroke-linejoin="round"/>
      <g font-family="${FONT.replace(/"/g, "'")}" font-size="12.5" font-weight="700"><rect x="6" y="${gy + 4}" width="66" height="17" fill="#f6ecd2"/><text x="10" y="${gy + 17}" fill="#1f2a2c">頭のずれ</text><rect x="6" y="${gy + SH * .44}" width="66" height="17" fill="#f6ecd2"/><text x="10" y="${gy + SH * .44 + 13}" fill="#a83a1a">体のゆれ</text></g>
      <rect width="${w}" height="${h}" filter="url(#cfk-p)" opacity=".32"/></svg>`);
    const q = (s) => S.box.querySelector(s), mk = (p, a, t = 'path') => { const e = document.createElementNS(NS, t); for (const n in a) e.setAttribute(n, a[n]); p.append(e); return e; }, B = q('[data-bird]');
    const SHD = { fill:'#6b3a0c', 'fill-opacity':.34, transform:'translate(5 8)' };
    // 羽1枚：根元から先へ、少し反った細長い形
    const feather = (p, a, L, wd, bend = 6) => { const u = [Math.cos(a * D2R), Math.sin(a * D2R)], n = [-u[1], u[0]], at = (s, o) => { const b = bend * s * s; return F(p[0] + u[0] * L * s + n[0] * (o * wd + b)) + ' ' + F(p[1] + u[1] * L * s + n[1] * (o * wd + b)); }; return `M${at(0, -.35)}C${at(.35, -.62)} ${at(.8, -.6)} ${at(1, 0)}C${at(.86, .55)} ${at(.4, .6)} ${at(0, .35)}Z`; };
    const bar = (p, a, L, wd, s, bend = 6, ww = .035) => { const u = [Math.cos(a * D2R), Math.sin(a * D2R)], n = [-u[1], u[0]], at = (t, o) => { const b = bend * t * t; return F(p[0] + u[0] * L * t + n[0] * (o * wd + b)) + ' ' + F(p[1] + u[1] * L * t + n[1] * (o * wd + b)); }; return `M${at(s - ww, -.5)}L${at(s + ww, -.5)}L${at(s + ww * .6, .46)}L${at(s - ww * .8, .46)}Z`; };
    const lay = () => ({ sh:mk(B, SHD), f:[] }), far = lay(); far.f = [...Array(17)].map((_, i) => mk(B, { fill:i < 8 ? (i % 2 ? '#b4501f' : '#a84718') : (i % 2 ? '#3b2a24' : '#4a352c'), stroke:'#e6ac33', 'stroke-width':1.1 })); far.c = mk(B, { fill:'#c8602a' }); far.d = mk(B, { fill:'#3b1d10' });
    const tail = lay(); tail.f = [...Array(9)].map((_, i) => mk(B, { fill:i % 2 ? '#c9c2ae' : '#b9b29f', stroke:'#8c8573', 'stroke-width':.9 })); tail.b = mk(B, { fill:'#2a2522' }); tail.w = mk(B, { fill:'#f6ecd2' });
    const body = { sh:mk(B, SHD), b:mk(B, { fill:'#edcf9b' }), back:mk(B, { fill:'#bf5a26' }), sp:mk(B, { fill:'#4a2413' }) }, leg = mk(B, { fill:'none', stroke:'#d98a1e', 'stroke-width':8, 'stroke-linecap':'round', 'stroke-linejoin':'round' });
    const near = lay(); near.f = [...Array(19)].map((_, i) => mk(B, { fill:i % 2 ? '#f2dfb6' : '#ead4a4', stroke:'#b88c4c', 'stroke-width':1 })); near.b = mk(B, { fill:'#6b4326' }); near.c = mk(B, { fill:'#f7e8c6' }); near.d = mk(B, { fill:'#7a4a28' });
    // 頭は1つの組にして、最後に置く
    const hd = mk(B, {}, 'g'); hd.innerHTML = `<path d="M38 -8C36 -34 12 -46 -10 -40C-32 -34 -40 -14 -37 4C-35 22 -18 34 2 34C24 34 40 16 38 -8Z" fill="#6b3a0c" fill-opacity=".3" transform="translate(4 7)"/><path d="M38 -8C36 -34 12 -46 -10 -40C-32 -34 -40 -14 -37 4C-35 22 -18 34 2 34C24 34 40 16 38 -8Z" fill="#8d969b"/><path d="M-36 0C-30 26 -14 36 4 34C20 32 26 20 18 12C6 2 -18 -8 -36 0Z" fill="#f4e6c6"/><path d="M-20 2C-24 16 -22 28 -14 36L-6 34C-12 24 -10 12 -8 4Z" fill="#33302e"/><path d="M-32 -10C-46 -10 -56 2 -52 20C-46 12 -40 10 -32 10Z" fill="#4b5258"/><path d="M-30 -13C-38 -13 -43 -8 -43 -2C-38 2 -34 2 -29 1Z" fill="#efb52c"/><circle cx="-9" cy="-9" r="11.5" fill="#efb52c"/><circle cx="-9.500" cy="-9" r="9" fill="#17100c"/><circle cx="-12.500" cy="-12.500" r="2.600" fill="#fff"/>`;
    // 体の動き：突風に押され、ばねで戻る。翼と尾は少し遅れて広さを変え、押し戻す
    const X = { x:0, y:0, a:0, vx:0, vy:0, va:0 }, HX = [0, 0]; let e = .7, tl = .5, u = 0, stiff = 0; const hist = [], wsp = [...Array(narrow ? 9 : 16)].map(() => ({ x:r() * w, y:h * (.1 + r() * .62), l:.5 + r() })), wp = mk(q('[data-wind]'), {});
    const gust = (t) => clamp(.5 + 1.5 * noise(t * .95, 3) + .6 * noise(t * 2.3, 9), 0, 1.25);
    const stepK = (dt, t) => { u = gust(t) - .5; const g2 = noise(t * 1.35, 21) * 1.2; X.vx += (u * 560 - 21 * X.x - 5 * X.vx) * dt; X.vy += (-u * 420 - g2 * 560 - 19 * X.y - 4.6 * X.vy) * dt; X.va += (u * 4.6 + g2 * 3 - 24 * X.a - 5.2 * X.va) * dt; X.x += X.vx * dt; X.y += X.vy * dt; X.a += X.va * dt; e = damp(e, clamp(.66 - u * .75 + X.y * .006, .1, 1), 7, dt); tl = damp(tl, clamp(.5 - u * .5 + X.y * .012, .06, 1), 6, dt);
      stiff = damp(stiff, st.m, 5, dt); const b = rot(-92, -58, X.a), rx = X.x + b[0] + 92, ry = X.y + b[1] + 58; HX[0] = lerp(noise(t * 1.7, 40) * 2.2, rx, stiff); HX[1] = lerp(noise(t * 1.9, 50) * 2.2, ry, stiff); hist.push([HX[1], X.y]); if (hist.length > 330) hist.shift(); };
    S.sim = stepK; let warm = false;
    const spine = (P, R) => { const n = P.length, U = [], V = []; for (let i = 0; i < n; i++){ const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L; U.push([P[i][0] + nx * R[i], P[i][1] + ny * R[i]]); V.push([P[i][0] - nx * R[i], P[i][1] - ny * R[i]]); } return [U, V]; };
    const L = (A) => A.map(p => F(p[0]) + ' ' + F(p[1])).join('L');
    const wing = (o, S0, D, ext, face) => { // D：[上腕, 前腕, 手]の向きと長さ。畳むほど手が後ろへ倒れる
      const fold = 1 - ext, el2 = pol(S0, D.a[0] + fold * D.f[0], D.l[0]), wr = pol(el2, D.a[1] + fold * D.f[1], D.l[1] * (1 - fold * .08)), ha = D.a[2] + fold * D.f[2]; let all = '', bars = ''; const nS = D.ns, nP = D.np;
      for (let i = 0; i < nS; i++){ const s = i / (nS - 1), p = s < .4 ? [lerp(S0[0], el2[0], s / .4), lerp(S0[1], el2[1], s / .4)] : [lerp(el2[0], wr[0], (s - .4) / .6), lerp(el2[1], wr[1], (s - .4) / .6)], a = lerp(D.s[0], D.s[1], s) + fold * lerp(4, D.f[2] * .6, s), ln = lerp(D.sl[0], D.sl[1], s), d = feather(p, a, ln, 30, D.b); o.f[i].setAttribute('d', d); all += d; if (o.b) for (const c of [.5, .68, .86]) bars += bar(p, a, ln, 26, c, D.b); }
      for (let i = 0; i < nP; i++){ const s = i / (nP - 1), p = pol(wr, ha, s * D.l[2] * .18), a = lerp(D.s[1] + fold * D.f[2] * .7, ha, Math.pow(s, .8)) + Math.sin(S.t * 17 + i) * (.5 + Math.max(0, u) * 1.6) * s, ln = lerp(D.sl[1] * 1.02, D.l[2], Math.pow(s, .75)), d = feather(p, a, ln, lerp(29, 21, s), D.b * (1 - s * .4)); const f = o.f[nS + i]; f.setAttribute('d', d); all += d; if (o.b) for (const c of [.42, .56, .7, .84]) bars += bar(p, a, ln, lerp(25, 18, s), c, D.b * (1 - s * .4), .028); }
      o.sh.setAttribute('d', all); if (o.b) o.b.setAttribute('d', bars); // 雨おおい：骨にそった、丸い鱗の帯
      let cov = '', dots = ''; for (let i = 0; i < 13; i++){ const s = i / 12, p = s < .35 ? [lerp(S0[0], el2[0], s / .35), lerp(S0[1], el2[1], s / .35)] : s < .75 ? [lerp(el2[0], wr[0], (s - .35) / .4), lerp(el2[1], wr[1], (s - .35) / .4)] : pol(wr, ha, (s - .75) / .25 * D.l[2] * .34), a = lerp(D.s[0], ha + (face ? 22 : -10), s), ln = lerp(62, 40, s); cov += feather(p, a, ln, 34, 3); const c = pol(p, a, ln * .62); dots += `M${F(c[0] - 4)} ${F(c[1])}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0`; const c2 = pol(p, a + 14, ln * .3); dots += `M${F(c2[0] - 3)} ${F(c2[1])}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0`; }
      o.c.setAttribute('d', cov); o.d.setAttribute('d', dots); };
    S.frame = (dt, t) => { if (!warm){ warm = true; if (!hist.length) for (let i = 0; i < 330; i++) hist.push([noise(i / 60 * 1.9, 50) * 2.2, noise(i / 60 * 1.1, 60) * 15]); }
      const at = (x, y) => { const p = rot(x - 92, y - 58, X.a); return [92 + X.x + p[0], 58 + X.y + p[1]]; }, H0 = [HX[0], HX[1]];
      // 背骨：頭（止まっている）→ 首 → 胸 → 腹 → 尾の付け根（風で動く）。首だけが伸び縮みする
      const c = curve([[0, H0[0] + 4, H0[1] + 2, 27], [.2, lerp(H0[0] + 34, at(40, 22)[0], .45), lerp(H0[1] + 22, at(40, 22)[1], .45), 32], [.45, ...at(96, 58), 50], [.72, ...at(174, 98), 40], [1, ...at(256, 134), 14]]), P = [], R = []; for (let i = 0; i <= 26; i++){ const v = c(i / 26); P.push([v[0], v[1]]); R.push(v[2]); } const [U, V] = spine(P, R), od = 'M' + L(U) + 'L' + L([...V].reverse()) + 'Z'; body.sh.setAttribute('d', od); body.b.setAttribute('d', od); body.back.setAttribute('d', 'M' + L(U) + 'L' + L(P.map((p, i) => [lerp(p[0], U[i][0], .1), lerp(p[1], U[i][1], .1)]).reverse()) + 'Z');
      let sp = ''; for (let i = 7; i < 21; i += 2) for (let j = 0; j < 3; j++){ const f = .22 + j * .25 + (i % 4 > 1 ? .1 : 0), a = [lerp(P[i][0], V[i][0], f), lerp(P[i][1], V[i][1], f)]; sp += feather(a, 38 + X.a / D2R, 15, 6, 0); } body.sp.setAttribute('d', sp);
      const lg = at(168, 134); leg.setAttribute('d', `M${F(lg[0])} ${F(lg[1])}q-4 14 8 20`);
      // 尾：扇
      const tr = at(244, 128), ta = 25 + X.a / D2R, sw = lerp(9, 62, tl); let td = '', bd = '', wd = ''; tail.f.forEach((f, i) => { const s = i / 8 - .5, a = ta + s * sw * 1.3, ln = 172 - Math.abs(s) * 34, d = feather(tr, a, ln, 27, s * 12); f.setAttribute('d', d); td += d; bd += bar(tr, a, ln, 26, .85, s * 12, .06); wd += bar(tr, a, ln, 17, .955, s * 12, .025); }); tail.sh.setAttribute('d', td); tail.b.setAttribute('d', bd); tail.w.setAttribute('d', wd);
      const ad = X.a / D2R, sF = at(66, 24), sN = at(112, 44);
      wing(far, sF, { a:[-132 + ad, -114 + ad, -148 + ad], l:[62, 88, 214], f:[0, -4, 8], s:[-30 + ad, -78 + ad], sl:[90, 118], ns:8, np:9, b:-10 }, e, 0); wing(near, sN, { a:[-36 + ad, -64 + ad, -26 + ad], l:[74, 112, 262], f:[12, -14, 30], s:[22 + ad, 8 + ad], sl:[104, 138], ns:9, np:10, b:9 }, e, 1);
      hd.setAttribute('transform', `translate(${F(H0[0])} ${F(H0[1])}) rotate(${F(stiff * ad)})`);
      const ex = OX + (H0[0] - 9) * k, ey = OY + (H0[1] - 9) * k; q('[data-look]').setAttribute('d', `M${F(ex - 46 * k)} ${F(ey + 34 * k)}L${F(OX * .3 + (stiff > .5 ? H0[0] * 3 : 0))} ${F(gy - 8)}`);
      const v = 260 + 620 * Math.max(0, u + .5); let wd2 = ''; for (const o of wsp){ o.x += v * o.l * dt; const l = (60 + v * .16) * o.l; if (o.x > w + 20){ o.x = -l - r() * 200; o.y = h * (.1 + r() * .62); } wd2 += `M${F(o.x)} ${F(o.y)}q${F(l * .5)} ${F(-3 - 3 * o.l)} ${F(l)} 0q${F(-l * .5)} ${F(1 - o.l)} ${F(-l)} 0Z`; } wp.setAttribute('d', wd2);
      q('[data-g1]').setAttribute('transform', `translate(0 ${gy + 10}) skewX(${F(-10 - 16 * (u + .5))}) translate(0 ${-gy - 10})`); q('[data-g2]').setAttribute('transform', `translate(0 ${gy + 12}) skewX(${F(-6 - 20 * (gust(t - .15)))}) translate(0 ${-gy - 12})`);
      const n = hist.length, xo = (i) => (i / (n - 1)) * (w - 14), Y1 = gy + SH * .29, Y2 = gy + SH * .72, g = narrow ? .5 : .52; q('[data-t1]').setAttribute('d', 'M' + hist.map((v, i) => F(xo(i)) + ' ' + F(Y1 + clamp(v[0], -46, 46) * g)).join('L')); q('[data-t2]').setAttribute('d', 'M' + hist.map((v, i) => F(xo(i)) + ' ' + F(Y2 + clamp(v[1], -46, 46) * g)).join('L'));
      say(st.m ? 'もし首が固まっていたら：見ている先もゆれる' : '体は風でゆれる。頭は、印の上から動かない'); };
  }, { cls:'mx-c-fly-taller', still:3, bg:'#e6ac33', label:'風の中で空中に止まるチョウゲンボウの切り絵。体と翼と尾は動くが、頭は十字の印の上に止まっている' });
  st = MX.panel(el, [['m', '首', ['首で吸収する（本物）', 'もし首が固まっていたら'], 0]]);
  return stop;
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
{ name:'トンボの4枚と、ずれの角度', en:'Dragonfly Wing Phase', wide:true, h:470, init:items.dragon, tags:['SVG', '図面', 'ずらす'],
  desc:'', recipe:[], reduce:'', prompt:'', code:'' },
{ name:'頭だけ動かないチョウゲンボウ', en:'Windhover Head Lock', wide:true, h:480, init:items.kestrel, tags:['SVG', '切り絵', '止まる'],
  desc:'', recipe:[], reduce:'', prompt:'', code:'' },
{ name:'アホウドリの風の乗り方', en:'Dynamic Soaring', wide:true, h:430, tags:['3D', '滑空', '風'],
  init:(el) => MX.view3(el, items.albatross, { cls:'mx-c-fly-tall', cam:[0, 3, 12], target:[0, 2, 0], fov:40, fit:N(el) ? .95 : 1.3, orbit:false, sun:2.7, sunColor:0xfff2d6, sunAt:[-5, 9, 5], shadow:3, env:.7, still:1.8, bg:'linear-gradient(180deg, #86a8a0 0, #b9c6b2 34%, #e2dbbb 54%, #dbdabf 100%)', label:'灰緑の海の上を、翼を広げたまま、上がっては下りるアホウドリ。通った跡がS字の帯で残る' }),
  desc:'', recipe:[], reduce:'', prompt:'', code:'' },
{ name:'雁のV字と翼の通り道', en:'V Formation', wide:true, h:450, init:items.geese, tags:['2D', '木版画', 'そろう'],
  desc:'', recipe:[], reduce:'', prompt:'', code:'' },
{ name:'ムクドリの群れを走る暗い帯', en:'Murmuration Wave', wide:true, h:430, init:items.murmur, tags:['2D', '群れ', '波', '触れる'],
  desc:'', recipe:[], reduce:'', prompt:'', code:'' },
] },
] });
})();
