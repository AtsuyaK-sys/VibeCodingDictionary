/* motion-3d — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭
   ねらい：AIに頼む時に使う「名前」（カメラの動き・照明・質感の値・影の種類）を、同じ物のまま1つだけ変えて、くらべられるようにする。
   どの見本も、さわるまでは自動で順に見せ、操作したら、その値で止まる */
(function(){
const { TAU, clamp, lerp, ease, track, rng, noise, fbm, damp } = MX, PI = Math.PI, CK = '2026年12月29日';
const TJ = (n) => `https://threejs.org/docs/pages/${n}.html`;
let styled = false;
function css(){ if (styled || typeof document === 'undefined') return; styled = true; const s = document.createElement('style'); s.textContent = `
.nx-m3 ~ .mx-ctl{ gap:6px 18px; }
.nx-m3 ~ .mx-ctl .mx-seg button{ min-height:44px; padding:3px 12px; font-size:13px; }
.nx-m3 ~ .mx-ctl .mx-sl{ min-height:44px; }
.nx-m3 ~ .mx-ctl .mx-sl input{ min-height:44px; }
.nx-m3-cap{ position:absolute; left:16px; top:14px; margin:0; max-width:calc(100% - 120px); font:600 14px/1.6 var(--font); letter-spacing:.02em; pointer-events:none; }
.nx-m3-cap small{ display:block; font-size:12px; font-weight:500; }
@media (max-width:640px){ .stage:has(> .stage-inner > .nx-m3){ --stage-h:520px !important; } .stage:has(> .stage-inner > .nx-m3-cam){ --stage-h:570px !important; } .nx-m3-cap{ left:12px; top:10px; max-width:calc(100% - 76px); font-size:13px; } }`; document.head.append(s); }

/* 舞台と、その下の操作を1組にする。ui.auto は、さわるまで true。ui.set(キー, 値) で、自動の時もつまみとボタンの見た目をそろえる */
function bench(el, cls, defs, setup, o = {}){
  css(); let st = null, S0 = null, ctl = null; const ui = { auto:true, nar:el.clientWidth < 600 };
  const off = MX.view3(el, (S) => { S0 = S; S.cv.style.touchAction = 'pan-y'; setup(S, ui, st); }, { orbit:false, ...o, cls:'nx-m3 nx-m3-' + cls });
  st = MX.panel(el, defs, (s, k) => { ui.auto = false; if (ui.on) ui.on(k); if (MX.still() && S0) for (const m of MX._live) if (m.box === S0.box) m.adv(1); });   // 動きを減らす設定でも、操作した結果は1枚の絵で見せる
  ctl = el.lastElementChild;
  ui.set = (k, v) => { if (st[k] === v) return; st[k] = v; const i = defs.findIndex((d) => d[0] === k), c = ctl.children[i], d = defs[i]; if (Array.isArray(d[2])) [...c.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === v))); else { c.children[1].value = v; c.children[2].textContent = d[6] ? d[6](v) : v; } };
  return off;
}
// 左上の一言（見出しと、小さい1行）
const caption = (S, color) => { const p = document.createElement('p'); p.className = 'nx-m3-cap'; p.style.color = color; p.setAttribute('aria-hidden', 'true'); S.box.append(p); let was = null; return (a, b = '') => { if (a + b !== was){ was = a + b; p.textContent = a; if (b){ const s = document.createElement('small'); s.textContent = b; p.append(s); } } }; };
// まわりを写す絵。上下の地の色と、面の光 list = [[向き, [横, 縦], 色, 強さ], …]
function studio(S, top, bottom, list = []){
  const { T, G } = S, sc = new T.Scene(), dm = new T.ShaderMaterial({ side:T.BackSide, uniforms:{ a:{ value:new T.Color(top) }, b:{ value:new T.Color(bottom) } }, vertexShader:'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:'uniform vec3 a, b; varying vec3 p; void main(){ gl_FragColor = vec4(mix(b, a, smoothstep(-.3, .5, normalize(p).y)), 1.); }' });
  sc.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), dm));
  for (const [d, s, c, k] of list){ const m = new T.Mesh(new T.PlaneGeometry(s[0], s[1]), new T.MeshBasicMaterial({ color:new T.Color(c).multiplyScalar(k), side:T.DoubleSide })); m.position.set(...d).normalize().multiplyScalar(8); m.lookAt(0, 0, 0); sc.add(m); }
  const pm = new T.PMREMGenerator(G.r), rt = pm.fromScene(sc, .02); pm.dispose(); sc.traverse((x) => { if (x.geometry){ x.geometry.dispose(); x.material.dispose(); } }); S.offs.push(() => rt.dispose()); S.scene.environment = rt.texture;
}
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
// 接地の暗がり（物が床に触れる所の、せまくて濃い影）
function blob(S, x, z, rx, rz, k = .5, y = .003, rgb = '20,18,24'){
  const { T } = S, c = canvas(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [.45, .72], [.7, .3], [.88, .07], [1, 0]].forEach(([a, b]) => r.addColorStop(a, `rgba(${rgb},${b * k})`)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const m = new T.Mesh(new T.PlaneGeometry(rx * 2, rz * 2), new T.MeshBasicMaterial({ map:new T.CanvasTexture(c), transparent:true, depthWrite:false, toneMapped:false })); m.rotation.x = -PI / 2; m.position.set(x, y, z); S.scene.add(m); return m;
}
// 旋盤の形。pts = [[半径, 高さ], …]。sharp で、角を立てたまま回す
const lathe = (T, pts, seg = 72, sharp = false, div = 7) => { const v = pts.map((p) => new T.Vector2(Math.max(0, p[0]), p[1])); return new T.LatheGeometry(sharp ? v.flatMap((p, i) => i && i < v.length - 1 ? [p, p.clone()] : [p]) : new T.SplineCurve(v).getPoints(pts.length * div).map((p) => (p.x = Math.max(0, p.x), p)), seg); };
// 太さの変わる曲がった管（取っ手・注ぎ口・茎）。sq で断面をつぶす
function limb(T, pts, rads, n = 40, seg = 14, sq = 1){
  const cv = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), F = cv.computeFrenetFrames(n), P = [], I = [];
  for (let i = 0; i <= n; i++){ const c = cv.getPointAt(i / n), u = i / n * (rads.length - 1), k = Math.min(rads.length - 2, Math.floor(u)), r = lerp(rads[k], rads[k + 1], u - k), A = F.normals[i], B = F.binormals[i]; for (let j = 0; j < seg; j++){ const a = j / seg * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r * sq; P.push(c.x + A.x * x + B.x * y, c.y + A.y * x + B.y * y, c.z + A.z * x + B.z * y); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++){ const a = i * seg + j, b = i * seg + (j + 1) % seg; I.push(a, b, a + seg, b, b + seg, a + seg); }
  for (const e of [0, n]){ const c = cv.getPointAt(e / n), o = P.length / 3; P.push(c.x, c.y, c.z); for (let j = 0; j < seg; j++){ const a = e * seg + j, b = e * seg + (j + 1) % seg; e ? I.push(o, a, b) : I.push(o, b, a); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const inst = (S, geo, mat, list) => { const { T } = S, m = new T.InstancedMesh(geo, mat, list.length), M = new T.Matrix4(); list.forEach((p, i) => m.setMatrixAt(i, Array.isArray(p) ? M.makeTranslation(...p) : p)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.scene.add(m); S.offs.push(() => m.dispose()); return m; };
const range = (S, R, far = 40) => { const c = S.sun.shadow.camera; Object.assign(c, { left:-R, right:R, top:R, bottom:-R, far }); c.updateProjectionMatrix(); };

/* ---------- カメラの動きの名前 ---------- 夕方の海の柱廊。像は動かず、カメラだけが動く。右下の図は、上か横から見たカメラの道すじ */
const CAM = ['ドリー', 'トラック', 'パン', 'ティルト', 'クレーン', 'オービット'];
const CAMSAY = [['ドリー', 'カメラごと、まっすぐ近づく'], ['トラック', 'カメラごと、横へすべる。柱が速く、海はゆっくり動く'], ['パン', '場所はそのまま、首を左右にふる'], ['ティルト', '場所はそのまま、首を上下にふる'], ['クレーン', 'カメラごと持ち上がり、見下ろす'], ['オービット', '像を見たまま、まわりを円で回る']];
function pose(m, k){
  if (m === 0){ const p = [0, 1.55, lerp(8.6, 3.5, k)]; return { p, l:[0, 1.5, p[2] - 1] }; }
  if (m === 1){ const p = [lerp(-1.9, 1.9, k), 1.55, 6.4]; return { p, l:[p[0], 1.53, 5.4] }; }
  if (m === 2){ const a = lerp(-.55, .55, k); return { p:[0, 1.55, 6.4], l:[Math.sin(a), 1.53, 6.4 - Math.cos(a)] }; }
  if (m === 3){ const a = lerp(-.24, .5, k); return { p:[0, 1.15, 4.7], l:[0, 1.15 + Math.sin(a), 4.7 - Math.cos(a)] }; }
  if (m === 4) return { p:[0, lerp(.5, 5.3, k), lerp(6.4, 7.2, k)], l:[0, 1.55, 0] };
  const a = lerp(-1, 1, k); return { p:[Math.sin(a) * 6.2, 1.7, Math.cos(a) * 6.2], l:[0, 1.5, 0] };
}
const camera = { name:'カメラの動き6つ：同じ像のまま、動きの名前をくらべる', en:'Dolly, Truck, Pan, Tilt, Crane, Orbit', h:540, wide:true, tags:['3D', 'カメラ', '用語', 'くらべる'],
  desc:'夕方の柱廊に、像が1つ立っています。物は動かさず、カメラだけを6通りに動かします。<b>カメラごと動く</b>のがドリー（前後）・トラック（横）・クレーン（上下）・オービット（円）。<b>その場で首をふる</b>のがパン（左右）とティルト（上下）です。カメラごと動くと、近い柱と遠い海の進み方がずれて、奥行きが出ます。右下の図で、カメラの通り道も分かります。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'cam', [['m', 'カメラの動き', CAM, 0]], (S, ui, st) => {
    const { T } = S, say = caption(S, '#1f3338'); let t0 = 0; ui.on = () => { t0 = S.t; };
    studio(S, '#dfe9e8', '#8f857a', [[[-1, .5, .4], [6, 5], '#ffdcae', 5]]); S.scene.environmentIntensity = .55; S.scene.fog = new T.Fog('#dfe3da', 14, 90); range(S, 13, 60); S.sun.shadow.bias = -.0008;
    const sea = S.add(new T.PlaneGeometry(400, 400), S.mat('#4f7c82', .32, .1)); sea.rotation.x = -PI / 2; sea.position.y = -.9; sea.castShadow = false;
    const R = rng(4), tile = new T.CanvasTexture(canvas(512, 512, (g) => { g.fillStyle = '#cdbfae'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ g.fillStyle = `rgba(${R() < .5 ? '90,70,58' : '255,250,240'},${R() * .12})`; g.fillRect(i * 128, j * 128, 128, 128); } for (let i = 0; i < 2600; i++){ g.fillStyle = `rgba(70,58,50,${R() * .12})`; g.fillRect(R() * 512, R() * 512, 1 + R() * 2, 1 + R() * 2); } g.strokeStyle = 'rgba(84,70,62,.55)'; g.lineWidth = 2.5; for (let i = 0; i <= 4; i++){ g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); } })); tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.repeat.set(2.5, 6.5); tile.colorSpace = T.SRGBColorSpace; tile.anisotropy = 8;
    const stone = S.mat('#d3c6b6', .82), top = S.add(new T.PlaneGeometry(10, 26), new T.MeshStandardMaterial({ map:tile, roughness:.7 })); top.rotation.x = -PI / 2; top.position.set(0, 0, -2); S.box3(10, .7, 26, stone, .05).position.set(0, -.36, -2);
    // 柱：縦の溝を16本きざむ
    const Z = [4, 1.6, -.8, -3.2, -5.6, -8, -10.4], at = (y) => Z.flatMap((z) => [[-2.6, y, z], [2.6, y, z]]), sh = new T.CylinderGeometry(.215, .27, 3.3, 96, 10); { const p = sh.attributes.position; for (let i = 0; i < p.count; i++){ const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 - .07 * Math.pow(Math.abs(Math.cos(a * 8)), 3); p.setX(i, x * k); p.setZ(i, z * k); } sh.computeVertexNormals(); }
    inst(S, sh, stone, at(1.85)); inst(S, new S.G.RBox(.72, .14, .72, 3, .03), stone, at(.07)); inst(S, lathe(T, [[.27, -.06], [.34, -.03], [.34, .02], [.28, .06]], 40), stone, at(.2)); inst(S, lathe(T, [[.215, -.1], [.25, -.05], [.36, .06], [.36, .09]], 40), stone, at(3.56)); inst(S, new S.G.RBox(.8, .12, .8, 3, .02), stone, at(3.7)); for (const s of [-1, 1]) S.box3(.62, .46, 16.4, stone, .03).position.set(s * 2.6, 3.99, -3.2);
    // 像：ねじれながら閉じる、青銅の帯
    S.box3(1.05, .72, 1.05, S.mat('#4b5350', .55), .02).position.y = .36; { const n = 240, m = 36, P = [], I = []; for (let i = 0; i < n; i++){ const q = i / n * TAU, w = q + .5, cx = Math.cos(q), cy = Math.sin(q), wide = .25 + .08 * Math.sin(q * 2 + 1); for (let j = 0; j < m; j++){ const s = j / m * TAU, u = Math.cos(s) * wide, v = Math.sin(s) * .055, r = u * Math.cos(w) - v * Math.sin(w), z = u * Math.sin(w) + v * Math.cos(w); P.push(cx * (.5 + r), cy * (.86 + r), z + .16 * Math.sin(2 * q)); I.push(i * m + j, ((i + 1) % n) * m + j, i * m + (j + 1) % m, i * m + (j + 1) % m, ((i + 1) % n) * m + j, ((i + 1) % n) * m + (j + 1) % m); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); S.add(g, new T.MeshStandardMaterial({ color:'#a4683a', roughness:.34, metalness:1, side:T.DoubleSide })).position.y = 1.86; }
    // 右下の図：上から見た図（ティルトとクレーンだけは、横から見た図）
    let mode = 0, k = 0; const plan = (g, W, H) => { const side = mode === 3 || mode === 4, X = (p) => side ? (9.4 - p[2]) / 16 * W : W / 2 + p[0] * 8.2, Y = (p) => side ? H - 14 - p[1] * 13 : 34 + (p[2] + 1.6) * 8.2; g.fillStyle = 'rgba(247,248,244,.93)'; g.fillRect(0, 0, W, H); g.fillStyle = '#2b3d42'; g.font = '600 12px system-ui, sans-serif'; g.fillText(side ? '横から見た図' : '上から見た図', 9, 18);
      g.save(); g.beginPath(); g.rect(0, 24, W, H - 24); g.clip(); g.fillStyle = '#8d9a9b'; for (const z of Z) for (const s of [-1, 1]){ if (side) g.fillRect(X([0, 0, z]) - 1.5, Y([0, 3.7]), 3, 3.7 * 13); else { g.beginPath(); g.arc(X([s * 2.6]), Y([0, 0, z]), 2.6, 0, TAU); g.fill(); } } g.fillStyle = '#a4683a'; g.beginPath(); side ? g.ellipse(X([0, 0, 0]), Y([0, 1.8]), 4, 13, 0, 0, TAU) : g.arc(X([0]), Y([0, 0, 0]), 4.5, 0, TAU); g.fill();
      g.strokeStyle = '#c1441f'; g.lineWidth = 1.5; g.setLineDash([3, 3]); g.beginPath(); for (let i = 0; i <= 24; i++){ const q = pose(mode, i / 24).p; i ? g.lineTo(X(q), Y(q)) : g.moveTo(X(q), Y(q)); } g.stroke(); g.setLineDash([]); const c = pose(mode, k), x = X(c.p), y = Y(c.p), a = Math.atan2(Y(c.l) - y, X(c.l) - x); g.fillStyle = 'rgba(193,68,31,.2)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 34, a - .42, a + .42); g.closePath(); g.fill(); g.fillStyle = '#c1441f'; g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fill(); g.restore(); };
    S.after = (g) => { const d = S.cv.width / S.w, W = 150, H = 128; g.save(); g.scale(d, d); g.translate(S.w - W - 12, S.h - H - 12); plan(g, W, H); g.restore(); };
    S.frame = (dt, t) => { if (ui.auto) ui.set('m', Math.floor(t / 4.6) % 6); mode = st.m; k = track([[0, 0], [.5, 0], [2.8, 1], [3.4, 1], [4.6, 0]], (t - (ui.auto ? 0 : t0)) % 4.6); const c = pose(mode, k); S.cam.position.set(...c.p); S.cam.lookAt(...c.l); say(...CAMSAY[mode]); };
  }, { sun:4.2, sunColor:0xffd9a8, sunAt:[-9, 7, 5], fov:nar ? 46 : 40, fit:nar ? .8 : 1.7, cam:[0, 1.55, 8.6], target:[0, 1.5, 0], still:2.2, bg:'linear-gradient(#a9c3c9 0%, #dfe3da 52%, #dfe3da 100%)', label:'海の見える柱廊に、青銅の像が立っている。カメラが、前後・横・首ふり・上下・円の6通りに動き、右下の図に通り道が出る' }); },
  recipe:[['1つの動き', '4.6秒。0.5秒止まる → 2.3秒で動く → 0.6秒止まる → 1.2秒でもどる'], ['ドリー', '像まで8.6mから3.5mへ、まっすぐ'], ['トラック', '像から6.4mの所を、横へ3.8m。向きは変えない'], ['パン・ティルト', '場所はそのまま。左右に63度、上下に42度'], ['クレーン', '高さ0.5mから5.3mへ。目は像に向けたまま'], ['オービット', '半径6.2mの円を、約115度'], ['奥行き', '2.4mおきの柱。近い柱が速く動くので、動きの差が見える']],
  reduce:'選んだ動きの、行き着く手前の1枚で止めます。ボタンを押すと、その動きの1枚に替わります。',
  prompt:'three.js で、柱が2列に並ぶ海辺の柱廊（柱の間かくは横5.2m・奥へ2.4m）のまん中に、高さ2.5mの青銅の像を1つ置いてください。物は動かさず、カメラだけを、6つのボタンで切り替えます。\n1. ドリー：高さ1.55mのまま、像まで8.6mから3.5mへ、まっすぐ近づく\n2. トラック：像から6.4mの所を、向きを変えずに横へ3.8m\n3. パン：その場で、左右に63度ふる\n4. ティルト：その場で、下へ14度から上へ29度\n5. クレーン：像を見たまま、高さ0.5mから5.3mへ\n6. オービット：像を見たまま、半径6.2mの円を115度\nどれも0.5秒止まってから2.3秒で動き、0.6秒止まって、1.2秒でもどります（始めと終わりはゆっくり）。右下に、カメラの通り道と向きをかいた小さな図（上から見た図。ティルトとクレーンだけ横から）を出してください。動きを減らす設定では、途中の1枚で止めます。',
  code:`// カメラごと動く：position と lookAt を、同じだけずらす（ドリー・トラック）
camera.position.z = lerp(8.6, 3.5, k);            // ドリー（近づく）
camera.position.x = lerp(-1.9, 1.9, k);           // トラック（横へ）。向きは変えない
// その場で首をふる：position は動かさず、向きだけ変える
camera.rotation.y = lerp(.55, -.55, k);           // パン
camera.rotation.x = lerp(-.24, .5, k);            // ティルト
// 見る物を決めて回る
camera.position.set(Math.sin(a) * 6.2, 1.7, Math.cos(a) * 6.2); camera.lookAt(statue);  // オービット` };

/* ---------- 霧の橋 ---------- 遠いほど、色が空へ近づく。霧なし・直線・指数を切りかえる */
const fogs = { name:'霧の濃さ：遠い塔から順に、空の色へとけていく', en:'Depth Fog: Linear vs Exponential', h:480, wide:true, tags:['3D', '霧', '奥行き', 'くらべる'],
  desc:'長い橋を、岸の低い所から見ています。霧を入れると、遠い塔・ケーブル・山から順に空の色へ近づき、同じ形のままで<b>奥行き</b>が出ます。「直線」は始まりと終わりの距離を決める霧、「指数」は手前がすっきり見えて、奥で急に濃くなる霧です。背景の色と霧の色をそろえるのがこつで、ずれると遠くの物が切り抜きのように見えます。広い場所の場面や、遠くの作りこみを省きたい時に使います。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'fog', [['m', '霧の種類', ['霧なし', '直線', '指数'], 0], ['d', '濃さ', 0, 100, 1, 50, (v) => v + '%']], (S, ui, st) => {
    const { T } = S, SKY = '#cdd5d6', say = caption(S, '#22363f'); studio(S, '#e3e9ea', '#6f8085', [[[.6, .5, -1], [7, 4], '#fff1dc', 3]]); S.scene.environmentIntensity = .7; S.sun.castShadow = false;
    const lin = new T.Fog(SKY, 10, 120), ex = new T.FogExp2(SKY, .02), steel = S.mat('#3f5560', .6, .1), conc = S.mat('#8b9698', .9), rock = S.mat('#3c4f57', 1);
    const water = S.add(new T.PlaneGeometry(700, 700), new T.MeshStandardMaterial({ color:'#5d7780', roughness:.24, metalness:.15 })); water.rotation.x = -PI / 2; const Y = 5, HW = 1.7;
    S.box3(HW * 2 + .5, .34, 190, steel, .03).position.set(0, Y, -62); S.box3(HW * 2, .5, 190, conc, .02).position.set(0, Y - .4, -62);
    for (const z of [-9, -53, -97]){ for (const s of [-1, 1]){ const a = S.box3(.62, 18.4, .9, steel, .06); a.position.set(s * (HW + .55), 8.2, z); a.rotation.z = s * .018; } for (const y of [8.6, 12.6, 16.6]) S.box3(HW * 2 + 1.2, .5, .7, steel, .05).position.set(0, y, z); S.box3(7, 2.2, 3.6, conc, .15).position.set(0, .3, z); }
    // ケーブルは、塔と塔の間が放物線。つり材は2mおき
    const top = 17.1, low = Y + 1.1, cab = (z) => { const L = 44, c = Math.round((z + 31) / L) * L - 31, u = (z - c) / (L / 2); return low + (top - low) * u * u; }, pts = [], hang = []; for (let z = 31; z >= -139; z -= 1){ pts.push([z, cab(z)]); if (z % 2 === 0 && cab(z) - Y > .5) hang.push(z); }
    for (const s of [-1, 1]) S.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([z, y]) => new T.Vector3(s * (HW + .5), y, z))), 340, .1, 7), steel).castShadow = false; { const M = [], q = new T.Quaternion(); for (const z of hang) for (const s of [-1, 1]) M.push(new T.Matrix4().compose(new T.Vector3(s * (HW + .5), (cab(z) + Y) / 2, z), q, new T.Vector3(1, cab(z) - Y, 1))); inst(S, new T.CylinderGeometry(.028, .028, 1, 5), steel, M); }
    // 奥の山なみ3枚。輪かくは、はばの広いうねりと細かいうねりの足し算
    [[-150, 20, 3], [-210, 34, 8], [-290, 52, 21]].forEach(([z, h, sd]) => { const s = new T.Shape(), W = 420; s.moveTo(-W, -2); for (let x = -W; x <= W; x += 3) s.lineTo(x, h * (.45 + .5 * fbm(x * .009 + sd, sd, 0, 5))); s.lineTo(W, -2); const m = S.add(new T.ShapeGeometry(s), rock); m.position.z = z; m.castShadow = false; });
    // 橋の灯りと、渡っていく車の灯り
    const lamp = new T.MeshBasicMaterial({ color:'#ffc56b', toneMapped:false }), dot = new T.SphereGeometry(.13, 12, 8), L = []; for (let z = 22; z > -140; z -= 8) L.push([HW - .1, Y + 1.7, z]); inst(S, dot, lamp, L); inst(S, new T.CylinderGeometry(.03, .04, 1.6, 6), steel, L.map((p) => [p[0], Y + .9, p[2]])); const cars = [0, 1, 2, 3].map((i) => { const m = new T.Mesh(new T.SphereGeometry(.15, 10, 8), new T.MeshBasicMaterial({ color:i % 2 ? '#fff3d6' : '#ff6a4a', toneMapped:false })); S.scene.add(m); return m; });
    let d = .5; S.sim = (dt) => { d = damp(d, st.d / 100, 5, dt); };
    S.frame = (dt, t) => { if (ui.auto){ const u = t % 14; ui.set('m', u < 2.6 ? 0 : u < 8 ? 1 : 2); ui.set('d', Math.round(track([[0, 50], [2.6, 12], [6.4, 70], [8, 70], [8.01, 12], [12, 62], [14, 62]], u))); }
      S.scene.fog = st.m === 0 ? null : st.m === 1 ? lin : ex; lin.near = lerp(30, 4, d); lin.far = lerp(420, 46, d); ex.density = lerp(.0012, .034, d); cars.forEach((c, i) => { const u = (t * (i % 2 ? 9 : -9) + i * 47) % 160; c.position.set(i % 2 ? .8 : -.8, Y + .55, 22 - (u < 0 ? u + 160 : u)); });
      say(['霧なし', '直線の霧', '指数の霧'][st.m], ['遠い塔も、近い塔と同じ濃さに見える', `${Math.round(lin.near)}mから始まり、${Math.round(lin.far)}mで空の色になる`, '手前はすっきり、奥で急に濃くなる'][st.m]); };
  }, { sun:1.6, sunColor:0xfff0dc, sunAt:[14, 16, -20], cam:nar ? [-7.5, 1.5, 17] : [-9.5, 1.5, 13], target:nar ? [-1.6, 7.2, -20] : [2.2, 7, -20], fov:nar ? 44 : 34, fit:nar ? .75 : 1.7, still:6.6, bg:'linear-gradient(#b5c2c6 0%, #cdd5d6 48%, #cdd5d6 100%)', label:'岸の低い所から見た長い橋。霧を濃くすると、遠い塔と山から順に、空の色へとけていく' }); },
  recipe:[['霧の色', '#cdd5d6。背景の地平線の色と、同じにする'], ['直線', '始まり4〜30m、終わり46〜420m（つまみで動く）'], ['指数', '濃さ 0.0012〜0.034。距離の2乗できく式'], ['ならべ方', '塔は44mおきに3本、山は150・210・290mに3枚。同じ形をくり返すと、差が分かる'], ['灯り', '8mおきの灯り #ffc56b だけを、あたたかい色にする']],
  reduce:'直線の霧で、2本目の塔が半分とけた1枚で止めます。',
  prompt:'three.js で、長いつり橋を岸の低い所（水面から1.5m）から見上げる場面を作ってください。塔は44mおきに3本、ケーブルは放物線、つり材は2mおき、奥に山の輪かくを3枚重ねます。霧を「なし・直線（Fog）・指数（FogExp2）」のボタンと、濃さのつまみで変えられるようにします。直線は始まり30m・終わり420mから、始まり4m・終わり46mまで。指数は濃さ0.0012から0.034まで。霧の色と背景の地平線の色は、どちらも #cdd5d6 にそろえてください（ずれると、遠くの物の輪かくが浮きます）。橋の灯りだけを #ffc56b のあたたかい色にし、車の灯りを秒速9mで走らせます。左上に、いまの霧が何mから何mまでかを出してください。',
  code:`scene.background = new THREE.Color('#cdd5d6');
scene.fog = new THREE.Fog('#cdd5d6', 10, 120);       // 直線：10mから始まり、120mで空の色になる
scene.fog = new THREE.FogExp2('#cdd5d6', .02);       // 指数：手前はすっきり、奥で急に濃くなる
// 灯りや光る看板だけ霧を受けないようにする時
lampMaterial.fog = false;`,
  source:[['three.js：Fog', TJ('Fog')], ['three.js：FogExp2', TJ('FogExp2')]], checked:CK };

/* ---------- 3点照明 ---------- 黒い鉄びん。暗い背景の前では、うしろの光が無いと輪かくが消える */
const three = { name:'3点照明の鉄びん：うしろの1灯で、消えていた輪かくが出る', en:'Key, Fill and Rim Light', h:480, wide:true, tags:['3D', '照明', '用語', '商品'],
  desc:'黒い鉄びんを、暗い背景の前に置きました。<b>キー</b>（主役の光）は形と影を決め、<b>フィル</b>（おぎなう光）は影の側をうすく起こします。まだ右の輪かくは、背景にまぎれたままです。ここで<b>リム</b>（うしろからの光）を足すと、つるとふちに細い線が光り、形が背景から切りはなされます。黒い商品・人の髪・夜の場面など、暗い物を見せる時の名前として使えます。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'key', [['m', '点ける光', ['キーだけ', '＋フィル', '＋リム', 'リムだけ'], 0], ['a', 'キーの向き', -80, 80, 1, -42, (v) => (v < 0 ? '左' : v > 0 ? '右' : '正面') + (v ? Math.abs(v) + '度' : '')]], (S, ui, st) => {
    const { T } = S, say = caption(S, '#f0e6da'); studio(S, '#3a332f', '#15100e', [[[-1, .9, .7], [3, 3], '#ffd9ae', 2.4]]); S.scene.environmentIntensity = .16; S.sun.shadow.radius = 6; range(S, 4, 30);
    const fill = new T.DirectionalLight('#9fc0dd', 0), rim = new T.DirectionalLight('#ffffff', 0), rim2 = new T.DirectionalLight('#dfeaff', 0); fill.position.set(6, 2.4, 6); rim.position.set(3.4, 4.6, -6); rim2.position.set(-5, 2.6, -5.5); S.scene.add(fill, rim, rim2); [fill, rim, rim2].forEach((x) => x.position.applyAxisAngle(new T.Vector3(0, 1, 0), .42));   // 鉄びんを少し回して置く分、光の向きをもどしておく
    const iron = S.mat('#2a2828', .56, .55), bronze = S.mat('#6d4a2c', .42, .9), wood = S.add(new T.CircleGeometry(16, 64), S.mat('#2a1f1a', .62)); wood.rotation.x = -PI / 2; blob(S, 0, 0, 1.5, 1.35, .85, .004, '0,0,0');
    const R = (y) => { const k = clamp((y - .1) / 1.32); return .82 + .46 * Math.sin(Math.pow(k, .8) * PI) - .24 * k; }, prof = [[0, .05], [.62, .05], [.78, .1]]; for (let i = 1; i <= 16; i++) prof.push([R(.1 + 1.28 * i / 16), .1 + 1.28 * i / 16]); prof.push([.5, 1.45], [.46, 1.47]); S.add(lathe(T, prof, 96), iron);
    S.add(lathe(T, [[.5, 1.46], [.5, 1.5], [.36, 1.56], [.14, 1.6], [.1, 1.62], [.07, 1.66], [.13, 1.72], [.15, 1.78], [.09, 1.84], [0, 1.86]], 72), iron); S.add(new T.TorusGeometry(.49, .022, 10, 80), bronze).rotation.x = PI / 2; S.scene.children[S.scene.children.length - 1].position.y = 1.49;
    // 霰（あられ）：胴の上半分に、小さな突起を1段ずつずらして並べる
    { const M = [], up = new T.Vector3(0, 0, 1), n = new T.Vector3(), q = new T.Quaternion(); for (let r = 0; r < 9; r++){ const y = .62 + r * .083, c = 46; for (let i = 0; i < c; i++){ const a = (i + (r % 2) / 2) / c * TAU, rad = R(y), sl = (R(y + .01) - R(y - .01)) / .02; if (Math.cos(a) > .955 && r < 6) continue; n.set(Math.cos(a), -sl, Math.sin(a)).normalize(); q.setFromUnitVectors(up, n); const s = .034 - r * .0012; M.push(new T.Matrix4().compose(new T.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad), q, new T.Vector3(s, s, s * .8))); } } inst(S, new T.SphereGeometry(1, 10, 7), iron, M); }
    S.add(limb(T, [[1.08, .78, 0], [1.42, .92, 0], [1.6, 1.2, 0], [1.78, 1.34, 0]], [.2, .15, .1, .088], 30, 20), iron); S.add(limb(T, [[-.82, 1.24, 0], [-.98, 1.75, 0], [-.7, 2.42, 0], [0, 2.7, 0], [.7, 2.42, 0], [.98, 1.75, 0], [.82, 1.24, 0]], [.035, .05, .062, .068, .062, .05, .035], 80, 16), bronze); for (const s of [-1, 1]) S.box3(.16, .2, .1, iron, .03).position.set(s * .86, 1.24, 0);
    S.scene.rotation.y = -.42;
    let on = [1, 0, 0]; const want = () => [[1, 0, 0], [1, 1, 0], [1, 1, 1], [0, 0, 1]][st.m]; S.sim = (dt) => { on = on.map((v, i) => damp(v, want()[i], 7, dt)); };
    S.after = (g) => { const d = S.cv.width / S.w, W = 118, H = 104, cx = W / 2, cy = 62, lit = (k) => `rgba(255,214,150,${.18 + .82 * k})`; g.save(); g.scale(d, d); g.translate(S.w - W - 12, S.h - H - 12); g.strokeStyle = 'rgba(240,230,218,.42)'; g.lineWidth = 1; g.strokeRect(.5, .5, W - 1, H - 1); g.fillStyle = '#f0e6da'; g.font = '600 12px system-ui, sans-serif'; g.fillText('上から見た図', 9, 17); g.beginPath(); g.arc(cx, cy, 8, 0, TAU); g.stroke();
      const a = st.a * PI / 180; [[Math.sin(a), Math.cos(a), on[0]], [.72, .7, on[1]], [.5, -.86, on[2]], [-.68, -.72, on[2]]].forEach(([x, y, k]) => { g.strokeStyle = g.fillStyle = lit(k); g.beginPath(); g.arc(cx + x * 32, cy + y * 32, 4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(cx + x * 25, cy + y * 25); g.lineTo(cx + x * 13, cy + y * 13); g.stroke(); }); g.restore(); };
    S.frame = (dt, t) => { if (ui.auto){ const u = t % 13; ui.set('m', u < 3 ? 0 : u < 6 ? 1 : u < 10.4 ? 2 : 3); ui.set('a', Math.round(track([[0, -42], [6.6, -42], [8.4, -68], [10, -42]], u))); } const a = st.a * PI / 180 + .42; S.sun.position.set(Math.sin(a) * 7, 5.4, Math.cos(a) * 7); S.sun.intensity = 4.4 * on[0]; fill.intensity = 1.1 * on[1]; rim.intensity = 7.5 * on[2]; rim2.intensity = 3.6 * on[2];
      say(...[['キーだけ', '形は出る。影の側は、背景にまぎれる'], ['キー ＋ フィル', '影の側が、うすく見えてくる'], ['キー ＋ フィル ＋ リム', 'つるとふちに線が光り、背景からはなれる'], ['リムだけ', '輪かくの線だけが残る']][st.m]); };
  }, { sun:4.4, sunColor:0xffe2bd, shadow:4, cam:nar ? [0, 2.3, 8] : [.2, 2.1, 7.4], target:nar ? [0, 1.02, 0] : [.35, 1.2, 0], fov:nar ? 32 : 27, fit:nar ? .78 : 1.6, still:8, bg:'radial-gradient(ellipse at 40% 45%, #2d2522 0%, #1b1513 70%)', label:'暗い背景の前の、黒い鉄びん。キー・フィル・リムの光を順に足すと、最後に、つるとふちの輪かくが光って浮き出る' }); },
  recipe:[['キー', '左42度・上から。色 #ffe2bd、強さ4.4。影を落とすのは、この1灯だけ'], ['フィル', '右前から。色 #9fc0dd、強さ1.1（キーの4分の1）。影は付けない'], ['リム', 'うしろの右上から7.5、左うしろから3.6。白'], ['点く速さ', '約0.4秒で、ふわっと明るくする'], ['背景', '#2d2522 から #1b1513。物より少しだけ明るい所を、左に残す']],
  reduce:'3つの光が全部点いた1枚で止めます。ボタンとつまみで、光を替えられます。',
  prompt:'three.js で、小さな突起の並ぶ黒い鉄びん（色 #2a2828、粗さ0.56、金属0.55）を、こげ茶の暗い背景の前に置き、3点照明をくらべる見本を作ってください。\n・キー：左42度、上から。#ffe2bd、強さ4.4。影はこの1灯だけ\n・フィル：右前から。#9fc0dd、強さはキーの4分の1。影なし\n・リム：うしろの右上から白で7.5、左うしろから3.6\nボタンは「キーだけ・＋フィル・＋リム・リムだけ」。0.4秒でふわっと替えます。つまみで、キーの向きを左80度から右80度まで動かせるようにします。右下に、光の位置を上から見た小さな図を出し、点いている光だけを明るくしてください。リムを足した時に、つると胴のふちに細い線が出て、背景から切りはなされて見えることを確かめます。',
  code:`const key  = new THREE.DirectionalLight('#ffe2bd', 4.4); key.position.set(-4.7, 5.4, 5.2); key.castShadow = true;
const fill = new THREE.DirectionalLight('#9fc0dd', 1.1); fill.position.set(6, 2.4, 6);      // キーの4分の1。影は付けない
const rim  = new THREE.DirectionalLight('#ffffff', 7.5); rim.position.set(3.4, 4.6, -6);    // 物のうしろ（カメラと反対側）
scene.add(key, fill, rim);` };

/* ---------- 影の名前 ---------- 丸いすの影を、光の大きさの分だけ場所をずらして重ねる。光が大きいほど、足もとから離れた所がぼける */
const shadows = { name:'影の4つの名前：影が無いいすは、浮いて見える', en:'No Shadow, Contact, Hard and Soft Shadow', h:480, wide:true, tags:['3D', '影', '用語', 'くらべる'],
  desc:'同じ丸いすが、持ち上がっては下ります。影が無いと、浮いているのか大きくなったのか分かりません。<b>接地の影</b>は、足もとだけのせまい暗がりで、床に置いた感じが出ます。<b>かたい影</b>は輪かくがくっきり、晴れた日ざし。<b>やわらかい影</b>は、光が大きいほど広くぼけ、足もとだけがくっきり残ります。商品の写真や、画面の部品の影を頼む時にも、同じ名前が使えます。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'shadow', [['m', '影の種類', ['影なし', '接地の影', 'かたい影', 'やわらかい影'], 0], ['r', '光の大きさ', 0, 120, 5, 60, (v) => v + 'cm']], (S, ui, st) => {
    const { T } = S, say = caption(S, '#33302f'); ui.on = (k) => { if (k === 'r') ui.set('m', 3); }; studio(S, '#f4f1ee', '#b9b2ad', [[[-1, .8, .4], [5, 5], '#fff4e4', 3]]); S.scene.environmentIntensity = .75; range(S, 2.4, 24);
    const stool = S.group(), red = new T.MeshPhysicalMaterial({ color:'#a63622', roughness:.42, clearcoat:.5, clearcoatRoughness:.3 }), RS = .62, H = 1.5; S.add(lathe(T, [[0, H - .11], [.44, H - .11], [.58, H - .085], [.63, H - .03], [.615, H + .012], [.5, H + .012], [.28, H - .012], [0, H - .02]], 96), red, stool);
    const leg = [], ring = []; for (let i = 0; i < 4; i++){ const a = i * PI / 2 + .5; leg.push([[Math.cos(a) * .42, H - .1, Math.sin(a) * .42], [Math.cos(a) * .66, 0, Math.sin(a) * .66]]); } leg.forEach(([a, b]) => S.add(limb(T, [a, a.map((v, k) => lerp(v, b[k], .5)), b], [.05, .044, .03], 12, 16), red, stool));
    const at = (l, y) => { const k = (l[0][1] - y) / l[0][1]; return l[0].map((v, j) => lerp(v, l[1][j], k)); }; for (let i = 0; i < 4; i++){ const y = i % 2 ? .5 : .4, a = at(leg[i], y), b = at(leg[(i + 1) % 4], y); ring.push([a, b]); S.add(limb(T, [a, a.map((v, k) => (v + b[k]) / 2), b], [.024, .028, .024], 8, 12), red, stool); }
    // 床の影だけの板。いすを、光の1点ずつから床へ写して、うすく重ねる
    const N = 512, SZ = 7, one = canvas(N, N, () => {}), sum = canvas(N, N, () => {}), g1 = one.getContext('2d'), g = sum.getContext('2d'), tex = new T.CanvasTexture(sum), pl = new T.Mesh(new T.PlaneGeometry(SZ, SZ), new T.MeshBasicMaterial({ map:tex, transparent:true, depthWrite:false, toneMapped:false })); pl.rotation.x = -PI / 2; pl.position.y = .002; S.scene.add(pl);
    const U = (x) => (x / SZ + .5) * N, V = (z) => (z / SZ + .5) * N, K = N / SZ, seat = Array.from({ length:40 }, (_, i) => [Math.cos(i / 40 * TAU) * RS, H - .05, Math.sin(i / 40 * TAU) * RS]);
    let L = [-4, 6, 2.6], lift = 0; const cast = (p, l) => { const y = p[1] + lift, k = l[1] / (l[1] - y); return [U(l[0] + (p[0] - l[0]) * k), V(l[2] + (p[2] - l[2]) * k)]; };
    const paint = (size) => { g.clearRect(0, 0, N, N); const n = size > .02 ? 48 : 1; for (let i = 0; i < n; i++){ const r = Math.sqrt((i + .5) / n) * size / 2 * (n > 1), a = i * 2.39996, l = [L[0] + Math.cos(a) * r, L[1] + Math.sin(a) * r * .35, L[2] + Math.sin(a) * r]; g1.clearRect(0, 0, N, N); g1.fillStyle = g1.strokeStyle = '#2a2430'; g1.lineCap = 'round';
        g1.beginPath(); seat.forEach((p, j) => { const q = cast(p, l); j ? g1.lineTo(...q) : g1.moveTo(...q); }); g1.fill(); for (const [q, w] of [...leg.map((x) => [x, .078]), ...ring.map((x) => [x, .05])]){ g1.lineWidth = w * K; g1.beginPath(); g1.moveTo(...cast(q[0], l)); g1.lineTo(...cast(q[1], l)); g1.stroke(); }
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = .56 / n; g.drawImage(one, 0, 0); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
    const touch = (k) => { for (const [x, z, r, a] of [[0, 0, 1.15, .17], ...leg.map((l) => [l[1][0], l[1][2], .15, .62])]){ const w = r * (1 + lift * 3), c = g.createRadialGradient(U(x), V(z), 0, U(x), V(z), w * K); c.addColorStop(0, `rgba(42,36,48,${a * k / (1 + lift * 9)})`); c.addColorStop(1, 'rgba(42,36,48,0)'); g.fillStyle = c; g.fillRect(0, 0, N, N); } };
    S.frame = (dt, t) => { const u = t % 20; if (ui.auto){ ui.set('m', Math.min(3, Math.floor(u / 5))); ui.set('r', u < 15 ? 60 : Math.round(track([[15, 10], [18.4, 110], [20, 110]], u) / 5) * 5); }
      lift = track([[0, 0], [1.2, 0], [2.2, .34], [3, .34], [3.8, 0, ease.inQuad], [5, 0]], t % 5); stool.position.y = lift; const a = -.99 + .35 * Math.sin(t * .5); L = [Math.sin(a) * 4.8, 6, Math.cos(a) * 4.8]; S.sun.position.set(...L); S.sun.castShadow = st.m !== 0;
      if (st.m === 0) g.clearRect(0, 0, N, N); else if (st.m === 1){ g.clearRect(0, 0, N, N); touch(1); } else { paint(st.m === 2 ? 0 : st.r / 30); touch(.55); } tex.needsUpdate = true;
      const cm = Math.round(lift * 30); say(['影なし', '接地の影', 'かたい影', 'やわらかい影'][st.m], [cm ? '上がった？　大きくなった？' : '床が、どこにあるか分からない', cm ? `うすくなった。床から${cm}cm` : '足もとだけの、せまい暗がり', cm ? `影が、足からはなれた。床から${cm}cm` : '輪かくがくっきり。晴れた日ざし', cm ? `はなれるほど、ぼける。床から${cm}cm` : '足もとはくっきり、遠い所はぼける'][st.m]); };
  }, { sun:3.2, shadow:2.4, cam:nar ? [1.2, 3.1, 7] : [.6, 2.9, 6.6], target:nar ? [.35, .55, -.1] : [.45, .72, -.1], fov:nar ? 32 : 25, fit:nar ? .8 : 1.6, still:18, bg:'linear-gradient(#e3dedb, #d2cbc7)', label:'明るい灰色の床で、朱色の丸いすが上下する。影なし・接地の影・かたい影・やわらかい影を順に切りかえ、床からの高さの分かりやすさをくらべる' }); },
  recipe:[['光の大きさ', '0cmなら輪かくがくっきり、120cmで大きくぼける。光までは約2.3m'], ['ぼけの作り方', '光の面の上の48点から、いすを床へ写し、1枚48分の1の濃さで重ねる'], ['影の色', '#2a2430 を56%。まっ黒にしない'], ['接地の影', '足1本ごとに半径15cm・濃さ62%。座面の下に半径115cm・17%'], ['持ち上げ', '10cm（1秒で上がり、0.8秒止まり、0.8秒で下りる）']],
  reduce:'やわらかい影で、いすが床にある1枚で止めます。ボタンで、ほかの影に替えられます。',
  prompt:'three.js で、朱色のぬりの丸いす（脚4本、高さ45cmくらい）を、明るい灰色の床に置き、影の種類をくらべる見本を作ってください。ボタンは「影なし・接地の影・かたい影・やわらかい影」。\n・接地の影：足もとに半径15cmのせまい暗がり、座面の下にうすい暗がりだけ\n・かたい影：光を1点にして、輪かくをくっきり\n・やわらかい影：光を直径60cmの丸い面にし、面の上の48点からの影を重ねる。足もとはくっきり、遠い所ほどぼける。つまみで0〜120cm\n影の色は、まっ黒でなく、紫がかった暗い灰色 #2a2430 を56%。いすは5秒に1回、10cm持ち上がって下ります。持ち上がると、影が足からはなれ、うすくなること。左上に、床から何cmかを出してください。',
  code:`// 光の面（直径 size）の上の48点から、物の点 p を床へ写す
for (let i = 0; i < 48; i++) {
  const r = Math.sqrt((i + .5) / 48) * size / 2, a = i * 2.39996;      // 丸の中に、むらなく並べる
  const L = { x: light.x + Math.cos(a) * r, y: light.y, z: light.z + Math.sin(a) * r };
  const k = L.y / (L.y - p.y);                                         // 床（y=0）に届く所まで伸ばす
  drawAt(L.x + (p.x - L.x) * k, L.z + (p.z - L.z) * k, 1 / 48);        // 48分の1の濃さで重ねる
}` };

/* ---------- AO ---------- 白い皿の山。まん中の線の右だけ、すき間を暗くする */
const ao = { name:'環境光の遮へい（AO）：白い皿の重なりが、すき間の暗さで見えてくる', en:'Ambient Occlusion', h:480, wide:true, tags:['3D', '影', '白', 'くらべる'],
  desc:'白い皿と鉢を、明るいくもり空の下に積みました。線の左は<b>AOなし</b>で、皿どうしの境目が光にとけて、1つのかたまりに見えます。右は<b>AOあり</b>で、光がとどきにくいすき間・ふちの下・床との境が少し暗くなり、1枚ずつ数えられます。向きのある影とちがって、どこから照らしてもできる暗さです。白い商品・建物の模型・積み重ねた物を見せる時に頼みます。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'ao', [['x', '境目の線', 0, 100, 1, 50, (v) => v + '%'], ['k', 'AOの濃さ', 0, 100, 1, 100, (v) => v + '%']], (S, ui, st) => {
    const { T, G, scene, cam } = S; studio(S, '#ffffff', '#dfe2e0', [[[-1, 1, .6], [6, 6], '#ffffff', 1.4]]); scene.environmentIntensity = .92; S.sun.castShadow = false;
    const U = { uSky:{ value:null }, uRes:{ value:new T.Vector2(S.cv.width, S.cv.height) }, uX:{ value:.5 }, uK:{ value:1 } }, clay = (c, r) => { const m = new T.MeshStandardMaterial({ color:c, roughness:r }); m.customProgramCacheKey = () => 'nx-ao'; m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uSky; uniform vec2 uRes; uniform float uX, uK;').replace('#include <opaque_fragment>', 'vec2 aoU = gl_FragCoord.xy / uRes; float aoV = clamp(texture2D(uSky, aoU).r, 0., 1.); aoV = .12 + .88 * aoV; outgoingLight *= mix(vec3(1.), mix(vec3(.62, .66, .74), vec3(1.), aoV) * mix(aoV, 1., .15), uK * step(uX, aoU.x));\n#include <opaque_fragment>'); }; return m; };
    const pot = clay('#eef0ec', .38), table = clay('#dfe3e0', .8), fl = S.add(new T.CircleGeometry(30, 64), table); fl.rotation.x = -PI / 2;
    const plate = (r, h = .13) => lathe(T, [[0, .0], [r * .55, .0], [r * .6, .012], [r * .78, h * .5], [r, h], [r * 1.004, h + .016], [r * .985, h + .02], [r * .76, h * .5 + .034], [r * .56, .036], [0, .034]], 64, false, 3), bowl = (r, h) => lathe(T, [[0, .0], [r * .42, .0], [r * .43, .05], [r * .5, .075], [r * .8, h * .42], [r * .97, h * .8], [r, h], [r * .975, h + .012], [r * .93, h * .82], [r * .75, h * .46], [r * .4, .12], [0, .1]], 64, false, 3);
    const R = rng(12), put = (g, x, y, z, tx = 0, tz = 0) => { const m = S.add(g, pot); m.position.set(x, y, z); m.rotation.set(tx, 0, tz); return m; }, big = plate(1.25, .16), mid = plate(.92, .13), sm = plate(.68, .1), b1 = bowl(.62, .46), b2 = bowl(.44, .5);
    let y = 0; for (let i = 0; i < 9; i++){ put(big, (R() - .5) * .05, y, (R() - .5) * .05); y += .066; } y += .02; for (let i = 0; i < 6; i++){ put(mid, .04 + (R() - .5) * .06, y, (R() - .5) * .06); y += .058; } for (let i = 0; i < 3; i++){ put(b1, (R() - .5) * .05, y, (R() - .5) * .04, (R() - .5) * .03, (R() - .5) * .03); y += .15; }
    let y2 = 0; for (let i = 0; i < 7; i++){ put(sm, -2.05 + (R() - .5) * .05, y2, .35 + (R() - .5) * .05); y2 += .05; } put(b2, -2.05, y2 + .02, .35); put(b2, -2.03, y2 + .19, .36, .03, .02); y = 0; for (let i = 0; i < 4; i++){ put(b1, 2.05 + (R() - .5) * .04, y, .25, (R() - .5) * .04, (R() - .5) * .04); y += .16; } put(sm, 1.42, .2, 1.18, .0, .0).rotation.set(1.18, 0, .3); put(b2, .55, .0, 1.62); put(b2, -.75, .0, 1.55);
    // 下ごしらえ：空の48方向から影つきで照らし、足し合わせた明るさを1枚の絵にしておく（カメラと物が動かないので、使い回せる）
    { const r = G.r, W = S.cv.width, HH = S.cv.height, n = 48, l = new T.DirectionalLight('#ffffff', PI * 2 / n), half = { type:T.HalfFloatType, format:T.RGBAFormat }, one = new T.WebGLRenderTarget(W, HH, { ...half, samples:4 }), acc = new T.WebGLRenderTarget(W, HH, { ...half, depthBuffer:false }), env = scene.environment, white = new T.MeshLambertMaterial({ color:'#ffffff' });
      l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left:-3.6, right:3.6, top:3.6, bottom:-3.6, near:.1, far:24 }); l.shadow.bias = -.0012; l.shadow.normalBias = .012; scene.add(l, l.target); l.target.position.set(0, .4, .4);
      const qm = new T.ShaderMaterial({ uniforms:{ t:{ value:one.texture } }, depthTest:false, depthWrite:false, transparent:true, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneFactor, blendEquation:T.AddEquation, vertexShader:'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader:'uniform sampler2D t; varying vec2 v; void main(){ gl_FragColor = vec4(texture2D(t, v).rgb, 1.); }' }), q = new T.Mesh(new T.PlaneGeometry(2, 2), qm), qs = new T.Scene(), qc = new T.Camera(); q.frustumCulled = false; qs.add(q);
      const cc = r.getClearColor(new T.Color()), ca = r.getClearAlpha(), auto = r.autoClear, sc = r.getScissorTest(); S.sun.visible = false; scene.environment = null; scene.overrideMaterial = white; r.setScissorTest(false); r.setClearColor(0, 0); r.setRenderTarget(acc); r.clear(); cam.updateMatrixWorld();
      for (let i = 0; i < n; i++){ const yy = (i + .5) / n, a = i * 2.399963, k = Math.sqrt(1 - yy * yy); l.position.set(k * Math.cos(a) * 9, .4 + yy * 9, .4 + k * Math.sin(a) * 9); r.autoClear = true; r.setRenderTarget(one); r.render(scene, cam); r.autoClear = false; r.setRenderTarget(acc); r.render(qs, qc); }
      scene.overrideMaterial = null; scene.environment = env; S.sun.visible = true; r.setRenderTarget(null); r.autoClear = auto; r.setClearColor(cc, ca); r.setScissorTest(sc); scene.remove(l, l.target); l.dispose(); one.dispose(); white.dispose(); qm.dispose(); q.geometry.dispose(); U.uSky.value = acc.texture; S.offs.push(() => acc.dispose()); }
    S.after = (g, pw, ph) => { const d = pw / S.w, x = U.uX.value * pw; g.fillStyle = '#b4502a'; g.fillRect(x - d, 0, 2 * d, ph); g.font = `600 ${13 * d}px system-ui, sans-serif`; g.fillStyle = '#39423f'; g.textBaseline = 'top'; if (x > 92 * d){ g.textAlign = 'right'; g.fillText('AOなし', x - 12 * d, 16 * d); } if (pw - x > 92 * d){ g.textAlign = 'left'; g.fillText('AOあり', x + 12 * d, 16 * d); } };
    S.frame = (dt, t) => { if (ui.auto) ui.set('x', Math.round(track([[0, 88], [.8, 88], [4.2, 10], [5.6, 10], [8.4, 50], [10, 50], [11, 88]], t % 11))); U.uX.value = st.x / 100; U.uK.value = st.k / 100; };
  }, { sun:.35, sunAt:[-4, 6, 4], cam:nar ? [0, 3.5, 8.4] : [0, 2.9, 7.4], target:nar ? [0, .42, .3] : [0, .5, .3], fov:nar ? 34 : 24, fit:nar ? .84 : 1.7, exposure:.92, still:8.8, bg:'#dfe3e0', label:'白い皿と鉢の山。まん中の線の左は、すき間が光にとけて見えない。右はAOがあり、皿が1枚ずつ数えられる' }); },
  recipe:[['ならべ方', '大皿9枚・中皿6枚・鉢3つを、0〜3cmずらして積む。色は全部 #eef0ec'], ['AOの作り方', '空の48方向から影つきで照らした明るさを、はじめに1回だけ足し合わせる'], ['すき間の色', '黒でなく、青みのある灰色（光の62〜74%）へ寄せる'], ['境目の線', '#b4502a の2px。つまみで左右に動かす'], ['日ざし', '強さ0.35。ほとんど、まわりの光だけで見せる']],
  reduce:'線がまん中にある1枚で止めます。つまみで、線を動かせます。',
  prompt:'three.js で、白い皿9枚・中皿6枚・鉢3つを、少しずつずらして積んだ山を作り、AO（環境光の遮へい）のありなしを、1本のたての線でくらべられるようにしてください。線の左はAOなし、右はAOあり。つまみで線を0〜100%動かします。皿はどれも #eef0ec、粗さ0.38。日ざしは弱く（0.35）、影は落とさず、まわりの光だけで見せます。AOは、物とカメラが動かないので、はじめに空の48方向から影つきで照らした明るさを足し合わせて1枚の絵にし、使い回してください。暗くする色は黒でなく、青みのある灰色にします。右側では、皿を1枚ずつ数えられ、床との境に細い暗がりが出ることを確かめてください。',
  code:`// 自分で焼きこむ代わりに、画面全体へあとからかける方法もある（three.js の追加の部品）
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new GTAOPass(scene, camera, width, height));
// 3Dソフトで作った「AOの絵」がある時は、素材にはる。まわりの光だけが暗くなる
material.aoMap = aoTexture; material.aoMapIntensity = 1;`,
  source:[['three.js：MeshStandardMaterial（aoMap）', TJ('MeshStandardMaterial')]], checked:CK };

/* ---------- 粗さと金属 ---------- 引き出しの引き手を、値の順に並べた見本帳 */
const pbr = { name:'粗さと金属の見本帳：2つの値だけで、同じ形が陶器にも真ちゅうにもなる', en:'Roughness × Metalness Chart', h:500, wide:true, tags:['3D', '質感', '値', 'くらべる'],
  desc:'同じ形・同じ色の引き手を15個、深い緑の板に付けました。横は<b>粗さ</b>で、0に近いほど窓がくっきり映り、1に近いほど光が広がってくもります。たては<b>金属</b>で、0は色の上に白いつやがのり（陶器・樹脂）、1は映りこみ全体が金属の色になります。素材を頼む時は「つやのある金属」より「粗さ0.25・金属1」と書くほうが、同じ物が返りやすくなります。金属の値は、ふつう0か1を選びます。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'pbr', [['r', '粗さ', 0, 4, 1, 0, (v) => [.05, .25, .5, .75, 1][v].toFixed(2)], ['g', '金属', ['0　陶器・樹脂', '0.5', '1　金属'], 2], ['c', '色', ['真ちゅう', '銅', '白', '紺'], 0]], (S, ui, st) => {
    const { T } = S, say = caption(S, '#f1efe4'), RO = [.05, .25, .5, .75, 1], ME = [0, .5, 1], CO = ['#c99a4e', '#b8633f', '#e9e6dd', '#2c4574'];
    studio(S, '#5f6b6c', '#20201d', [[[-.75, .75, .8], [2.6, 3.4], '#fff3dd', 9], [[-.02, .8, 1], [1.5, 3.4], '#fff3dd', 9], [[1, .1, .5], [1.1, 6], '#bcd4e2', 3]]); S.scene.environmentIntensity = .9; range(S, 4.4, 26);
    const X = nar ? (r, g) => [(g - 1) * 1.34, (2 - r) * 1.18] : (r, g) => [(r - 2) * 1.28, (g - 1) * 1.16], bw = nar ? 4.5 : 7, bh = nar ? 6.5 : 4.1; const board = S.add(new S.G.RBox(bw, bh, .24, 4, .05), new T.MeshPhysicalMaterial({ color:'#16392f', roughness:.5, clearcoat:.35, clearcoatRoughness:.4 })); board.position.z = -.12;
    const geo = lathe(T, [[.2, 0], [.25, .0], [.255, .03], [.2, .055], [.115, .1], [.1, .17], [.13, .25], [.27, .3], [.36, .37], [.375, .43], [.34, .49], [.2, .525], [.0, .535]], 56, false, 4); geo.rotateX(PI / 2); const K = [];
    for (let g = 0; g < 3; g++) for (let r = 0; r < 5; r++){ const m = S.add(geo, new T.MeshStandardMaterial({ color:CO[0], roughness:RO[r], metalness:ME[g] })), [x, y] = X(r, g); m.position.set(x, y, 0); K.push({ m, r, g, x, y, k:0 }); }
    const c = new T.Color(CO[0]), v = new T.Vector3(); S.sim = (dt) => { for (const o of K) o.k = damp(o.k, o.r === st.r && o.g === st.g ? 1 : 0, 9, dt); };
    S.after = (g, pw) => { const d = pw / S.w, put = (s, x, y, al = 'center') => { v.set(x, y, 0).project(S.cam); g.textAlign = al; g.fillText(s, (v.x * .5 + .5) * S.w, (.5 - v.y * .5) * S.h); }; g.save(); g.scale(d, d); g.font = '600 12px system-ui, sans-serif'; g.fillStyle = '#dfe6da'; g.textBaseline = 'middle'; for (let r = 0; r < 5; r++) nar ? put('粗さ' + RO[r], -2.12, X(r, 0)[1] - .5, 'left') : put('粗さ ' + RO[r], X(r, 0)[0], -1.84); for (let q = 0; q < 3; q++) nar ? put('金属 ' + ME[q], X(0, q)[0], -3.08) : put('金属 ' + ME[q], -3.4, X(0, q)[1] - .5, 'left'); g.restore(); };
    S.frame = (dt, t) => { if (ui.auto){ const i = Math.floor(t / 1.1) % 15, g = 2 - Math.floor(i / 5); ui.set('g', g); ui.set('r', g === 1 ? 4 - i % 5 : i % 5); } c.lerp(new T.Color(CO[st.c]), MX.still() ? 1 : .12); for (const o of K){ o.m.material.color.copy(c); o.m.position.z = o.k * .3; o.m.scale.setScalar(1 + .22 * o.k); }
      const a = Math.sin(t * .45) * .2, D = nar ? 12 : 11.4; S.cam.position.set(Math.sin(a) * D, .5 + Math.sin(t * .31) * .4, Math.cos(a) * D); S.cam.lookAt(0, nar ? .35 : .12, 0); const r = RO[st.r], me = ME[st.g];
      say(`粗さ ${r}・金属 ${me}`, me === 1 ? ['鏡のようにみがいた金属', 'みがいた金属', 'つや消しの金属', '砂をふきつけた金属', '粉のような、くもった金属'][st.r] : me === 0 ? ['ぬれたような、つやつやの陶器', 'つやのある陶器', '半分つや消しの樹脂', 'つや消しの塗装', '素焼き・チョーク'][st.r] : '金属と、そうでない物の境目（さびの混ざった所など）'); };
  }, { sun:1.7, sunAt:[-4, 6, 8], fov:nar ? 34 : 24, fit:nar ? .72 : 1.75, cam:[0, .5, 11], target:[0, 0, 0], still:5.2, bg:'linear-gradient(120deg, #26483d, #132a23)', label:'深い緑の板に、同じ形の引き手が15個。横に粗さ、たてに金属の値が変わり、つやつやの陶器から、くもった金属までの差が見える' }); },
  recipe:[['粗さ', '0.05・0.25・0.5・0.75・1 の5段'], ['金属', '0・0.5・1 の3段'], ['映りこむ窓', 'たて長の明るい面を2枚と、右に青白い細い面を1枚。明るさの差が無いと、粗さの差は見えない'], ['選んだ1個', '板から0.3だけ手前に出し、1.22倍。約0.3秒で動く'], ['カメラ', '左右に約11度ゆれる。映りこみが動くと、つやが分かる']],
  reduce:'「粗さ0.05・金属1」の1個が前に出た1枚で止めます。つまみで、ほかの値を選べます。',
  prompt:'three.js の MeshStandardMaterial で、質感の見本帳を作ってください。深い緑の板（#16392f）に、同じ形の丸い引き手を15個、横5列（粗さ 0.05・0.25・0.5・0.75・1）、たて3段（金属 0・0.5・1）で並べます。色は全部 #c99a4e。まわりの光は、たて長の明るい窓2枚と、右の青白い細い面1枚だけにして、映りこみの形で粗さの差が分かるようにします。つまみで粗さと金属を選ぶと、その1個が手前に出て1.22倍になり、左上に「粗さ0.25・金属1 みがいた金属」のように、値と言葉を出してください。カメラは左右に約11度、ゆっくりゆらします。スマホでは、横3列・たて5段に並べかえます。',
  code:`const brass   = new THREE.MeshStandardMaterial({ color: '#c99a4e', roughness: .25, metalness: 1 });  // みがいた真ちゅう
const ceramic = new THREE.MeshStandardMaterial({ color: '#c99a4e', roughness: .25, metalness: 0 });  // つやのある陶器
scene.environment = windowsTexture;   // 金属は、映る物が無いとまっ黒になる。まわりの絵を必ず付ける`,
  source:[['three.js：MeshStandardMaterial（roughness・metalness）', TJ('MeshStandardMaterial')], ['glTF 2.0 の仕様：Metallic-Roughness', 'https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#metallic-roughness-material']], checked:CK };

/* ---------- フレネル ---------- くもり空の窓辺の、色ガラスのびん。ふちの濃さだけで描く */
const fresnel = { name:'フレネル：ふちを濃くするだけで、うすい膜がガラスになる', en:'Fresnel Effect', h:480, wide:true, tags:['3D', 'ガラス', '質感', '用語'],
  desc:'正面から見た面は向こうがすけ、<b>ななめに見える「ふち」ほど強く映って濃くなる</b>。この見え方をフレネルと呼びます。くもり空の窓辺のびん3本は、この濃さの差だけで描きました。切ると、同じ形がどこも同じ濃さになり、色つきの紙を重ねたように見えます。ガラス・しゃぼん玉・水面・車の塗装・画面のふちを光らせる表現まで、広く使う名前です。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'fresnel', [['m', 'フレネル', ['なし', 'あり'], 1], ['p', 'ふちの細さ', 1, 8, .5, 3, (v) => v.toFixed(1)]], (S, ui, st) => {
    const { T } = S, say = caption(S, '#26393d'); ui.on = (k) => { if (k === 'p') ui.set('m', 1); }; studio(S, '#f4f7f5', '#aebdbb'); S.sun.castShadow = false; const U = { uP:{ value:3 }, uOn:{ value:1 } }, wd = new T.Vector3(-.62, .42, .66).normalize();
    const glass = (tint, edge, side) => new T.ShaderMaterial({ side, transparent:true, depthWrite:false, uniforms:{ ...U, uTint:{ value:new T.Color(tint).convertLinearToSRGB() }, uEdge:{ value:new T.Color(edge).convertLinearToSRGB() }, uWin:{ value:wd }, uFront:{ value:side === T.FrontSide ? 1 : 0 } },
      vertexShader:'varying vec3 vN, vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader:`uniform vec3 uTint, uEdge, uWin; uniform float uP, uOn, uFront; varying vec3 vN, vW;
        void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vW); float c = min(1., abs(dot(n, v))), f = .04 + .96 * pow(1. - c, uP), a = mix(.30, min(.94, f * 1.15 + .03), uOn);
          vec3 col = mix(uTint, uEdge, mix(.35, smoothstep(0., .8, f), uOn)), r = reflect(-v, n), ax = normalize(cross(vec3(0., 1., 0.), uWin)), ay = cross(uWin, ax); vec2 q = vec2(dot(r, ax), dot(r, ay)); float w = step(0., dot(r, uWin)) * smoothstep(.20, .185, abs(q.x)) * smoothstep(.30, .285, abs(q.y)) * smoothstep(.008, .02, abs(q.x)) * smoothstep(.008, .02, abs(q.y + .04)) * uFront;
          gl_FragColor = vec4(mix(col, vec3(1.), w * .92), max(a, w * .85)); }` });
    const bottle = (pts, x, z, tint, edge) => { const inner = pts.slice(2).reverse().map(([r, y], i) => [Math.max(.02, r - .045), y - (i ? 0 : .01)]), g = lathe(T, [...pts, ...inner, [0, .1]], 80, false, 4), G = S.group(); G.position.set(x, 0, z); [T.BackSide, T.FrontSide].forEach((s, i) => { const m = new T.Mesh(g, glass(tint, edge, s)); m.renderOrder = 2 + i + (z > 0 ? 2 : 0); G.add(m); }); blob(S, x, z, pts[2][0] * 1.7, pts[2][0] * 1.4, .34, .004, '40,72,74'); return G; };
    const A = bottle([[0, .04], [.5, .0], [.62, .1], [.66, .5], [.62, 1.1], [.4, 1.5], [.17, 1.78], [.14, 2.3], [.2, 2.42], [.2, 2.48]], nar ? -.72 : -1.35, -.25, '#cfe3dd', '#1d5a55'); bottle([[0, .04], [.36, .0], [.42, .08], [.43, .8], [.42, 1.35], [.3, 1.56], [.13, 1.68], [.125, 1.95], [.17, 2.0], [.17, 2.05]], nar ? .62 : .35, -.5, '#efd9b4', '#8a4a12'); bottle([[0, .04], [.44, .0], [.58, .12], [.62, .36], [.52, .62], [.26, .8], [.2, .9], [.24, 1.0], [.25, 1.04]], nar ? .28 : 1.62, nar ? .75 : .3, '#d9dce6', '#39425f');
    // かれた枝。ガラスの奥にある物がすけて見える
    const stem = S.mat('#5d4a3a', .9), pod = S.mat('#8c6a45', .8), B = A.position; [[[.0, .1, .1], [.06, 1.5, .0], [-.02, 2.6, .02], [-.42, 3.5, .1]], [[-.1, .12, 0], [.02, 1.6, .03], [.05, 2.55, .0], [.38, 3.2, -.1]]].forEach((p, i) => { S.add(limb(T, p.map((q) => [q[0] + B.x, q[1], q[2] + B.z]), [.018, .016, .01], 40, 8), stem); const R = rng(8 + i); for (let k = 0; k < 9; k++){ const u = .45 + k * .06, m = S.add(new T.SphereGeometry(.045 + R() * .02, 12, 9), pod); const c = new T.CatmullRomCurve3(p.map((q) => new T.Vector3(q[0] + B.x, q[1], q[2] + B.z))).getPoint(Math.max(.74, .72 + k * .032)); m.position.copy(c).add(new T.Vector3((R() - .5) * .16, (R() - .3) * .1, (R() - .5) * .12)); m.scale.y = 1.5; } });
    let on = 1; S.sim = (dt) => { on = damp(on, st.m, 6, dt); };
    S.frame = (dt, t) => { if (ui.auto){ const u = t % 11; ui.set('m', u < 2.6 ? 0 : 1); ui.set('p', Math.round(track([[0, 3], [5.4, 3], [7, 1.5], [9, 6], [10.4, 3]], u) * 2) / 2); } U.uOn.value = on; U.uP.value = st.p; const a = Math.sin(t * .3) * .3 - .05, D = nar ? 9.4 : 8.6; S.cam.position.set(Math.sin(a) * D, 1.75, Math.cos(a) * D); S.cam.lookAt(nar ? 0 : .1, nar ? 1.5 : 1.38, 0);
      say(st.m ? 'フレネルあり' : 'フレネルなし', st.m ? (st.p < 2.5 ? '広くきく：あつい、くもったガラス' : st.p > 5 ? '細くきく：うすい膜。しゃぼん玉のよう' : '正面はすけて、ふちだけが濃い') : 'どこも同じ濃さ。色紙を重ねたように見える'); };
  }, { sun:1.4, sunAt:[-5, 6, 5], fov:nar ? 32 : 24, fit:nar ? .74 : 1.7, cam:[0, 1.75, 8.6], target:[0, 1.38, 0], still:4, bg:'linear-gradient(#e9eeea 0%, #dfe7e3 64%, #c3d0cd 64.2%, #d2dcd9 100%)', label:'くもり空の窓辺に、青緑・こはく色・灰青のガラスびん。フレネルを入れると、ふちだけが濃くなり、ガラスらしく見える' }); },
  recipe:[['式', '濃さ ＝ 0.04 ＋ 0.96 ×（1 − 向きの一致）の n乗。正面で4%、真横で100%'], ['n（ふちの細さ）', 'つまみで1〜8。見本の初めは3、本物に近い式では5'], ['色', '正面は淡い色（#cfe3dd）、ふちは濃い色（#1d5a55）へ'], ['重ね方', 'びんの奥の面 → 手前の面の順に、2回描く。奥行きの書きこみは切る'], ['窓の映り', '決めた向きに、桟のある白い四角を1つ']],
  reduce:'フレネルありの1枚で止めます。ボタンとつまみで、見くらべられます。',
  prompt:'three.js の ShaderMaterial で、色ガラスのびん3本（青緑・こはく色・灰青）を、くもり空の窓辺に並べてください。ガラスは屈折の計算をせず、フレネルだけで描きます。\n・濃さ＝0.04＋0.96×(1−|面の向き・視線|)^n。n は初め3、つまみで1〜8\n・正面は淡い色ですけ、ふちは同じ色みの濃い色（青緑なら #cfe3dd から #1d5a55）へ\n・奥の面、手前の面の順に描き、depthWrite は false\n・桟のある窓の白い映りこみを、左上に1つ\n・びんに枯れ枝を2本さし、ガラスごしにすけて見せる\n「フレネルなし・あり」のボタンで、なしの時はどこも30%の濃さにして、紙のように見えることをくらべられるようにします。',
  code:`// フラグメントシェーダー。n：面の向き　v：カメラへの向き
float c = abs(dot(normalize(n), normalize(v)));     // 正面 1、ふち 0
float f = 0.04 + 0.96 * pow(1.0 - c, uPower);       // ふちほど 1 に近い
gl_FragColor = vec4(mix(uTint, uEdge, f), f);       // 色も濃さも、f で決める`,
  source:[['glTF 2.0 の仕様：Schlick のフレネル近似', 'https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#fresnel']], checked:CK };

/* ---------- 法線マップ ---------- 波もようの陶板。真上からは同じに見え、低く見るとちがいが出る */
const normal = { name:'法線マップとディスプレイスメント：低い角度から見ると、うその凹凸がばれる', en:'Normal Map vs Displacement', h:480, wide:true, tags:['3D', '質感', '陶板', 'くらべる'],
  desc:'波もようの陶板を3通りで作りました。<b>法線マップ</b>は、板は平らなまま、光の当たり方だけを変えて彫ったように見せます。三角形は2枚で、とても軽い方法です。<b>ディスプレイスメント</b>は面を本当に動かすので、板のふちまで波うちますが、三角形が11万枚になります。上から見ると区別がつきません。低い角度で見る物、輪かくが見える物だけを本当に動かす、と頼み分けます。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'normal', [['m', '凹凸の作り方', ['平らな板', '法線マップ', 'ディスプレイスメント'], 0], ['e', '見る角度', 6, 80, 1, 58, (v) => v + '度']], (S, ui, st) => {
    const { T } = S, say = caption(S, '#2d2b36'); studio(S, '#dcdde6', '#6f6c78', [[[-.8, .8, -.5], [4, 3], '#fff4e2', 7], [[.9, .5, .4], [1.4, 5], '#dbe8ff', 3]]); S.scene.environmentIntensity = .7; range(S, 3.4, 24);
    // 青海波（せいがいは）の高さ。いちばん手前の円の、中心からの近さで決める
    const h = (x, y) => { const j0 = Math.floor((y - .5) / .25); for (let j = j0; j < j0 + 6; j++){ const off = ((j % 2) + 2) % 2 * .5, dx = x - off - Math.round(x - off), dy = y - j * .25, d = Math.hypot(dx, dy); if (d < .5) { const k = 1 - d / .5; return .5 + .5 * Math.cos(k * 3.5 * TAU) * (k < .9 ? 1 : 0); } } return 0; }, CELL = .88, D = .062, W = 4.6, L = 3;
    const N = 512, M = 256, px = new Uint8Array(N * M * 4); for (let j = 0; j < M; j++) for (let i = 0; i < N; i++){ const x = i / N, y = j / M / 2, e = 1 / N, gx = (h(x + e, y) - h(x - e, y)) / (2 * e * CELL) * D, gy = (h(x, y + e) - h(x, y - e)) / (2 * e * CELL) * D, l = Math.hypot(gx, gy, 1), o = (j * N + i) * 4; px[o] = (-gx / l * .5 + .5) * 255; px[o + 1] = (-gy / l * .5 + .5) * 255; px[o + 2] = (1 / l * .5 + .5) * 255; px[o + 3] = 255; }
    const nm = new T.DataTexture(px, N, M); nm.wrapS = nm.wrapT = T.RepeatWrapping; nm.magFilter = T.LinearFilter; nm.minFilter = T.LinearMipmapLinearFilter; nm.generateMipmaps = true; nm.anisotropy = 8; nm.needsUpdate = true;
    const glaze = { color:'#1c5a68', roughness:.24, clearcoat:.5, clearcoatRoughness:.12 }, flat = new T.PlaneGeometry(W, L); { const p = flat.attributes.position, u = flat.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / CELL, p.getY(i) / CELL * 2); }
    const deep = new T.PlaneGeometry(W, L, 300, 190); { const p = deep.attributes.position; for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), rim = Math.abs(x) > W / 2 - .001 || Math.abs(y) > L / 2 - .001; p.setZ(i, rim ? -.04 : h(x / CELL, y / CELL) * D); } deep.computeVertexNormals(); }
    const slab = S.group(), three = [[flat, {}], [flat, { normalMap:nm }], [deep, {}]].map(([g, x]) => { const m = S.add(g, new T.MeshPhysicalMaterial({ ...glaze, ...x }), slab); m.rotation.x = -PI / 2; m.position.y = .003; return m; }); S.box3(W, .22, L, S.mat('#174a56', .4), .02, slab).position.y = -.112; slab.position.y = .22; slab.rotation.y = .16; blob(S, 0, 0, 3, 2.1, .5);
    let e = 58; S.sim = (dt) => { e = ui.auto ? st.e : damp(e, st.e, 8, dt); };
    S.frame = (dt, t) => { if (ui.auto){ const u = t % 16; ui.set('m', u < 3 ? 0 : u < 9.5 ? 1 : 2); e = track([[0, 58], [5, 58], [7.4, 9], [11, 9], [13.4, 58], [16, 58]], u); ui.set('e', Math.round(e)); } three.forEach((m, i) => { m.visible = i === st.m; }); const a = e * PI / 180, R = nar ? 9.8 : 8.2; S.cam.position.set(0, .2 + Math.sin(a) * R, Math.cos(a) * R); S.cam.lookAt(0, .2, 0);
      const q = t * .6; S.sun.position.set(Math.cos(q) * 6, 3.2, -1.5 + Math.sin(q) * 4.5); say(['平らな板　三角形 2枚', '法線マップ　三角形 2枚', 'ディスプレイスメント　三角形 11万4000枚'][st.m], ['つやはあるが、彫りは無い', e < 22 ? 'ふちは、まっすぐのまま。板は平ら' : '光が動くと、彫ったように見える', e < 22 ? 'ふちまで、本当に波うっている' : '上からだと、法線マップとほとんど同じ'][st.m]); };
  }, { sun:3.6, sunColor:0xfff0d8, floor:.3, fov:nar ? 32 : 25, fit:nar ? .86 : 1.7, cam:[0, 6, 6], target:[0, .2, 0], still:7.6, bg:'linear-gradient(#d3d2da, #c2c0ca)', label:'青緑の陶板に、波もよう。法線マップは低い角度でふちがまっすぐのまま、ディスプレイスメントはふちまで波うつ' }); },
  recipe:[['もよう', '円を半分ずつずらして重ねた波。1つの波は、はば0.88、深さ0.062'], ['法線マップ', '512×256の絵をくり返す。となりとの高さの差を、赤（横のかたむき）と緑（たてのかたむき）に入れる'], ['ディスプレイスメント', '300×190に分けた面を動かす。三角形は11万4000枚'], ['光', '板のまわりを約10秒で1周。低い光ほど、彫りがはっきり出る'], ['見る角度', '58度 → 9度。ちがいが出るのは、約20度より低い時']],
  reduce:'法線マップの板を、低い角度から見た1枚で止めます。',
  prompt:'three.js で、青緑のうわぐすりの陶板（はば4.6・奥行き3、#1c5a68、粗さ0.24）に、半円を重ねた波もようを付け、「平らな板・法線マップ・ディスプレイスメント」をボタンで切り替えて、くらべる見本を作ってください。\n・法線マップ：512×256の絵を JavaScript で計算して作り、三角形2枚の板にくり返しはる\n・ディスプレイスメント：面を300×190に分け、同じ高さの分だけ本当に動かす（深さ0.062）\n・見る角度を、6〜80度のつまみで変える。光は板のまわりを10秒で1周\n左上に、いまの作り方と三角形の数を出します。真上に近い時は2つがほとんど同じに見え、20度より低い時に、ふちがまっすぐか波うつかで見分けられることを確かめてください。',
  code:`// 軽い：板は平らなまま、光の当たり方だけを変える
const fake = new THREE.MeshStandardMaterial({ normalMap: waves, normalScale: new THREE.Vector2(1, 1) });
// 重い：面を本当に動かす。先に、面を細かく分けておく
const plane = new THREE.PlaneGeometry(4.6, 3, 300, 190);
const real  = new THREE.MeshStandardMaterial({ displacementMap: heights, displacementScale: .062 });`,
  source:[['three.js：MeshStandardMaterial（normalMap・displacementMap）', TJ('MeshStandardMaterial')]], checked:CK };

/* ---------- ディゾルブ ---------- 黒いうるしの壺から、金ぱくがはがれて床に積もる */
const dissolve = { name:'ディゾルブ：金ぱくが、むらのとおりにはがれて、下の黒いうるしが出る', en:'Noise Dissolve', h:480, wide:true, tags:['3D', '消える', '切り替え', '商品'],
  desc:'ぱっと消すのでも、全体をうすくするのでもなく、<b>むらの絵（ノイズ）の濃い所から順に消す</b>方法です。金ぱくを巻いた壺で、消えるきわだけを細く赤く光らせ、はがれたはくは床に積もらせました。つまみは1本だけで、もどすと、はくが元の場所へ帰ります。むらの大きさや向きを変えると、焼ける・さびる・とけるなど、別の消え方になります。色ちがいの商品の切り替えにも使えます。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'dissolve', [['k', 'はがれた量', 0, 100, 1, 0, (v) => v + '%'], ['n', 'むらの形', ['大きなむら', '細かいむら', '下から上へ'], 0]], (S, ui, st) => {
    const { T } = S, say = caption(S, '#2f3832'); studio(S, '#dfe6df', '#5e685f', [[[-.9, .7, .7], [2.6, 4], '#fff1da', 7], [[1, .4, .2], [1.2, 5], '#e2efff', 4]]); S.scene.environmentIntensity = .95; range(S, 3, 24);
    const prof = [[0, .0], [.5, .0], [.6, .05], [.95, .42], [1.14, .95], [1.06, 1.5], [.72, 1.92], [.5, 2.06], [.47, 2.2], [.56, 2.32], [.54, 2.35], [.42, 2.2], [.42, 2.0]], base = lathe(T, prof, 96), skin = lathe(T, prof.slice(1, 11), 190, false, 20);
    S.add(base, new T.MeshPhysicalMaterial({ color:'#170d0e', roughness:.3, clearcoat:1, clearcoatRoughness:.06 })); blob(S, 0, 0, 1.25, 1.15, .7);
    // 点ごとに、3種類のむらの値（0〜1）を持たせる。はくの四角い継ぎ目は、色の差で
    const p = skin.attributes.position, nz = new Float32Array(p.count * 3), col = new Float32Array(p.count * 3), nrm = skin.attributes.normal, lo = [9, 9, 9], hi = [-9, -9, -9], R = rng(31), cell = Array.from({ length:120 }, () => .8 + R() * .2); for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), v = [fbm(x * 1.5 + 3, y * 1.5, z * 1.5, 5), fbm(x * 5 + 7, y * 5, z * 5 + 2, 3), y * .5 + fbm(x * 2.4, y * 2.4 + 5, z * 2.4, 4) * .5]; v.forEach((q, k) => { nz[i * 3 + k] = q; lo[k] = Math.min(lo[k], q); hi[k] = Math.max(hi[k], q); }); const a = Math.floor((Math.atan2(z, x) / TAU + .5) * 11.99), b = Math.floor(y * 3.2), c = cell[a * 9 + b] || .9; col.set([c, c, c * .97], i * 3); }
    for (let i = 0; i < p.count; i++){ for (let k = 0; k < 3; k++) nz[i * 3 + k] = (nz[i * 3 + k] - lo[k]) / (hi[k] - lo[k]); const w = .008 + .004 * noise(p.getX(i) * 16, p.getY(i) * 16, p.getZ(i) * 16); p.setXYZ(i, p.getX(i) + nrm.getX(i) * w, p.getY(i) + nrm.getY(i) * w, p.getZ(i) + nrm.getZ(i) * w); } skin.setAttribute('aN', new T.BufferAttribute(nz, 3)); skin.setAttribute('color', new T.BufferAttribute(col, 3)); skin.computeVertexNormals();
    const U = { uK:{ value:0 }, uSel:{ value:new T.Vector3(1, 0, 0) } }, gold = new T.MeshStandardMaterial({ color:'#e0ac4c', roughness:.27, metalness:1, vertexColors:true, side:T.DoubleSide }); gold.customProgramCacheKey = () => 'nx-dissolve'; gold.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = 'attribute vec3 aN; varying vec3 vNz;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvNz = aN;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNz; uniform float uK; uniform vec3 uSel;').replace('#include <clipping_planes_fragment>', 'float dz = dot(vNz, uSel) - uK; if (dz < 0.) discard;\n#include <clipping_planes_fragment>').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.9, .42, .10) * smoothstep(.022, 0., dz) * step(.004, uK) * step(uK, .995);'); };
    S.add(skin, gold).castShadow = false;
    // はがれたはく。自分の場所のむらの値を過ぎたら、落ちはじめる
    const FN = 220, fl = new T.InstancedMesh(new T.PlaneGeometry(1, 1, 2, 2), new T.MeshStandardMaterial({ color:'#e0ac4c', roughness:.34, metalness:1, side:T.DoubleSide }), FN); { const q = fl.geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, q.getX(i) * q.getX(i) * .5 + q.getY(i) * .12); fl.geometry.computeVertexNormals(); } fl.castShadow = true; fl.frustumCulled = false; S.scene.add(fl); S.offs.push(() => fl.dispose());
    const F = Array.from({ length:FN }, () => { const i = Math.floor(R() * p.count); return { p:[p.getX(i), p.getY(i), p.getZ(i)], v:[0, 1, 2].map((k) => nz[i * 3 + k]), n:[p.getX(i), p.getZ(i)], s:.05 + R() * .085, a:R() * TAU, b:R() * TAU, r:.25 + R() * 1.15, w:R() }; }), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), SC = new T.Vector3();
    let k = 0; S.sim = (dt) => { k = ui.auto ? k : damp(k, st.k / 100, 9, dt); };
    S.frame = (dt, t) => { if (ui.auto){ const u = t % 36; ui.set('n', Math.floor(u / 12)); k = track([[0, 0], [1.4, 0], [7.4, 1, ease.inOutSine], [9.4, 1], [11.6, 0], [12, 0]], u % 12); ui.set('k', Math.round(k * 100)); } U.uK.value = k * 1.004; U.uSel.value.set(+(st.n === 0), +(st.n === 1), +(st.n === 2));
      F.forEach((f, i) => { const l = Math.max(0, (k - f.v[st.n] * .98) * 5.2), d = Math.hypot(...f.n) || 1, out = f.r * (1 - Math.exp(-l * 1.3)), y0 = f.p[1], y = Math.max(.012 + f.w * .02, y0 - .9 * l * l * .55 - .1 * l), down = clamp(1 - (y - .03) / .25), sw = Math.sin(l * 5 + f.a) * .12 * (1 - down); V.set(f.p[0] + f.n[0] / d * out + sw, y, f.p[2] + f.n[1] / d * out + sw * .6); E.set(lerp(f.a + l * 4, -PI / 2 + (f.w - .5) * .3, down), f.b * (1 - down), lerp(f.b + l * 3, f.b, down)); SC.setScalar(l > 0 ? f.s : .0001); fl.setMatrixAt(i, M.compose(V, Q.setFromEuler(E), SC)); }); fl.instanceMatrix.needsUpdate = true;
      const a = .3 + Math.sin(t * .24) * .22, D = nar ? 9.4 : 8; S.cam.position.set(Math.sin(a) * D, 2.7, Math.cos(a) * D); S.cam.lookAt(0, nar ? 1.05 : 1.12, 0); say(['大きなむら', '細かいむら', '下から上へ'][st.n], k < .01 ? '金ぱくの壺' : k > .99 ? '黒いうるしの壺' : ['しみが広がるように消える', '砂がくずれるように消える', '水が上がるように消える'][st.n]); };
  }, { sun:2.6, sunAt:[-4, 7, 5], floor:.26, fov:nar ? 32 : 24, fit:nar ? .78 : 1.7, cam:[2, 2.7, 7.6], target:[0, 1.1, 0], still:4.6, bg:'linear-gradient(#c6d0c7, #aebaaf)', label:'金ぱくを巻いた壺。むらのとおりに金がはがれ、きわが赤く光り、下から黒いうるしの面が出て、はくは床に積もる' }); },
  recipe:[['しきい値', 'むらの値（0〜1）が、つまみの値より小さい所を描かない。6秒で0から100%へ'], ['きわ', 'しきい値から0.022の細い帯だけを、赤だいだいに光らせる'], ['むら', '大きい＝波の数1.5、細かい＝5、下から上へ＝高さとむらを半分ずつ'], ['はく', '220枚。自分の場所が消えた時に落ち、床で平らになる'], ['素材', '金 #e0ac4c・粗さ0.27・金属1。下は、うるし #170d0e']],
  reduce:'半分ほどはがれた1枚で止めます。つまみで、はがす量を変えられます。',
  prompt:'three.js で、黒いうるしの壺に巻いた金ぱくが、むらのとおりにはがれていくディゾルブを作ってください。\n・金の面の1点ごとに、ノイズの値（0〜1）を持たせ、つまみの値より小さい所は discard で描かない\n・消えるきわの、はば0.022の細い帯だけを赤だいだいに光らせる\n・はがれた所から、小さなはくを合計220枚落とし、床に平らに積もらせる。落ちる進み方は、時間でなくつまみの値から計算し、もどすと元へ帰るようにする\n・自動では6秒かけて0から100%、2秒止めて、2秒でもどす\n・むらは「大きなむら・細かいむら・下から上へ」をボタンで選ぶ\n背景は、くすんだ緑灰色。全体をうすくする消し方や、画面全体の光は使わないでください。',
  code:`// 素材のシェーダーに2行足す（vNoise は、点ごとに計算しておいた 0〜1 のむら）
float edge = vNoise - uProgress;
if (edge < 0.0) discard;                                              // しきい値より小さい所は、描かない
totalEmissiveRadiance += vec3(1.9, .42, .1) * smoothstep(.022, 0.0, edge);  // 消えるきわだけ光らせる` };

/* ---------- 断面 ---------- カメラのレンズを、手前から切っていく。切り口は「裏の面を1色でぬる」だけ */
const section = { name:'断面表示：レンズを手前から切ると、中のガラスの並びが出てくる', en:'Clipping Plane Cutaway', h:460, wide:true, tags:['3D', '断面', '説明図', '商品'],
  desc:'物を分解せずに、見えない平らな面で切って中を見せる方法です。<b>クリッピング平面</b>（切り取り面）と呼びます。面より手前を描かず、切り口は部品ごとに1色でぬると、中身のつまった物を切ったように見えます。ガラスは水色、金属の筒はだいだい、ゴムは灰色。つまみを動かすと、外から見えなかったガラスの形と順番が、組み立てたまま分かります。機械・住まい・食べ物の説明に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'section', [['k', '切る深さ', 0, 100, 1, 0, (v) => v + '%'], ['w', '切り方', ['手前から', '上から'], 0]], (S, ui, st) => {
    const { T } = S, say = caption(S, '#2b3439'); studio(S, '#eef1f2', '#7e888c', [[[-.7, .9, .6], [5, 2.4], '#ffffff', 6], [[.9, .3, .6], [1.2, 5], '#e6f0ff', 3]]); S.scene.environmentIntensity = .8; range(S, 3.4, 24); const U = { uC:{ value:9 }, uD:{ value:new T.Vector3(0, 0, 1) } }, all = S.group(); all.position.y = 1.28;
    const part = (c, rough, metal, cut, x = {}) => { const m = new T.MeshStandardMaterial({ color:c, roughness:rough, metalness:metal, side:T.DoubleSide, shadowSide:T.DoubleSide, ...x }); m.customProgramCacheKey = () => 'nx-cut'; m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U, { uCap:{ value:new T.Color(cut) } }); sh.vertexShader = 'varying vec3 vCw;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCw = (modelMatrix * vec4(transformed, 1.)).xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCw; uniform float uC; uniform vec3 uD, uCap;').replace('#include <clipping_planes_fragment>', 'if (dot(vCw, uD) > uC) discard;\n#include <clipping_planes_fragment>').replace('#include <opaque_fragment>', 'if (!gl_FrontFacing) outgoingLight = uCap;\n#include <opaque_fragment>'); }; return m; };
    const black = part('#23282b', .5, .5, '#d4622d'), inner = part('#4c565b', .45, .7, '#e89a5c'), rubber = part('#1a1d1f', .92, 0, '#59646a'), glass = part('#9fc6cb', .06, .1, '#79bcc4'), brass = part('#c7ccce', .3, 1, '#b9c1c4');
    const turn = (pts, m, seg = 128) => { const o = S.add(lathe(T, [...pts, pts[0]], seg, true), m, all); o.rotation.z = -PI / 2; return o; };   // pts：外側を上へ、内側を下へ、ひと回り
    turn([[.86, -1.9], [.86, -1.72], [1, -1.6], [1, 1.35], [1.14, 1.55], [1.14, 1.98], [1.06, 1.98], [1.03, 1.6], [.9, 1.42], [.9, -1.5], [.72, -1.62], [.72, -1.9]], black); turn([[.89, -1.3], [.89, .28], [.79, .28], [.79, -1.3]], inner); turn([[.89, .42], [.89, 1.36], [.8, 1.36], [.8, .42]], inner); turn([[.92, -2.02], [.92, -1.9], [.66, -1.9], [.66, -2.02]], brass);
    for (const [a, b] of [[-.98, -.1], [.42, 1.08]]){ turn([[1.002, a], [1.075, a + .01], [1.075, b - .01], [1.002, b]], rubber); const L = [], n = 64, M = new T.Matrix4(), q = new T.Quaternion(), ax = new T.Vector3(1, 0, 0); for (let i = 0; i < n; i++){ const t = i / n * TAU; q.setFromAxisAngle(ax, t); L.push(M.clone().compose(new T.Vector3((a + b) / 2, Math.cos(t) * 1.075, Math.sin(t) * 1.075), q, new T.Vector3(1, 1, 1))); }
      for (const m4 of L){ const o = S.add(ribGeo(T, b - a - .08), rubber, all); o.applyMatrix4(m4); } }
    // ガラス5枚：前後の面のふくらみ（＋は外へ）を変える
    const lens = (x, r, w, f, b) => { const n = 14, P = []; for (let i = n; i >= 0; i--){ const q = i / n; P.push([r * q, w / 2 + f * (1 - q * q)]); } P.push([0, w / 2 + f]); const F = P.slice(0, n + 1), B = []; for (let i = 0; i <= n; i++){ const q = i / n; B.push([r * q, -w / 2 - b * (1 - q * q)]); } const o = S.add(new T.LatheGeometry([...B, ...F].map((p) => new T.Vector2(p[0], p[1])), 96), glass, all); o.rotation.z = -PI / 2; o.position.x = x; return o; };
    lens(1.2, .88, .1, .24, .02); lens(.72, .78, .16, .14, .16); lens(.36, .78, .22, -.12, -.06); lens(-.42, .76, .14, .02, .17); lens(-.98, .77, .16, .16, .1);
    { const n = 7; for (let i = 0; i < n; i++){ const s = new T.Shape(); s.absarc(0, 0, .8, 0, TAU / n + .5); s.lineTo(Math.cos(.9) * .3, Math.sin(.9) * .3); s.closePath(); const o = S.add(new T.ExtrudeGeometry(s, { depth:.008, bevelEnabled:false }), inner, all); o.rotation.set(0, PI / 2, 0); o.rotateZ(i / n * TAU); o.position.x = -.02 + i * .009; } }
    all.rotation.y = -.42; blob(S, 0, 0, 2.5, 1.3, .55); let k = 0; S.sim = (dt) => { k = ui.auto ? k : damp(k, st.k / 100, 8, dt); };
    S.frame = (dt, t) => { if (ui.auto){ const u = t % 11; ui.set('w', Math.floor(t / 11) % 2); k = track([[0, 0], [1.2, 0], [5.2, 1, ease.inOutSine], [8, 1], [10, 0], [11, 0]], u); ui.set('k', Math.round(k * 100)); } if (st.w){ U.uD.value.set(0, 1, 0); U.uC.value = lerp(2.5, 1.28, k); } else { U.uD.value.set(Math.sin(-.42), 0, Math.cos(-.42)); U.uC.value = lerp(1.22, 0, k); }
      const a = .1 + Math.sin(t * .3) * .16, D = nar ? 10.4 : 8.6, h = st.w ? 5.2 : 2.7; S.cy = MX.still() ? h : damp(S.cy ?? h, h, 3, Math.min(.1, dt)); S.cam.position.set(Math.sin(a) * D, S.cy, Math.cos(a) * D * (S.cy > 4 ? .86 : 1)); S.cam.lookAt(0, 1.2, 0); say(k < .02 ? '切る前' : k > .98 ? 'まん中まで切った' : '切っている途中', k < .02 ? '外からは、前のガラスしか見えない' : k > .6 ? 'ガラス5枚と、しぼり。形がどれもちがう' : '筒の厚みが見えてくる'); };
  }, { sun:2.8, sunAt:[-3, 8, 5], floor:.24, fov:nar ? 32 : 23, fit:nar ? .92 : 1.75, cam:[0, 2.7, 8.6], target:[0, 1.2, 0], still:6.4, bg:'linear-gradient(#dfe5e7, #c6cfd2)', label:'横に置いたカメラのレンズ。手前から切っていくと、だいだいの切り口の筒の中に、水色のガラス5枚としぼりが並んで見える' }); },
  recipe:[['切り方', '面より手前の点を描かない。4秒で外側からまん中まで進める'], ['切り口', '裏向きの面を、部品ごとの1色でぬる。筒 #d4622d、内筒 #e89a5c、ガラス #79bcc4、ゴム #59646a'], ['形の条件', '部品は、内側にも面のある「閉じた形」にする。あながあると、切り口がぬけて見える'], ['レンズ', '直径約2.1・長さ約4。ガラス5枚、しぼりの羽根7枚（見本の形で、実在の製品ではない）']],
  reduce:'まん中まで切った1枚で止めます。つまみで、切る深さを変えられます。',
  prompt:'three.js で、横に置いたカメラのレンズ（架空の形）を、見えない平らな面で切って中を見せる断面表示を作ってください。部品は、外の筒・内筒・ゴムの輪・ガラス5枚・しぼりの羽根7枚で、どれも内側に面のある閉じた形にします。面より手前の点は描かず、裏向きの面（切り口）は影を付けずに1色でぬります。筒はだいだい #d4622d、ガラスは水色 #79bcc4、ゴムは灰色 #59646a。つまみ「切る深さ」は0%で切る前、100%でまん中まで。「手前から・上から」のボタンで切る向きを替えます。自動の時は4秒かけて切り、3秒止め、2秒でもどします。ガラスの形のちがい（ふくらみ・へこみ）が、切り口で読めるようにしてください。',
  code:`// three.js の機能だけで切る時
renderer.localClippingEnabled = true;
const plane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 1.2);     // 手前から切る。constant を 0 へ動かす
part.material.clippingPlanes = [plane]; part.material.side = THREE.DoubleSide;
// 切り口を1色でぬる：シェーダーで「裏向きの面」だけ、色を替える
if (!gl_FrontFacing) outgoingLight = vec3(.83, .38, .18);`,
  source:[['three.js：Material（clippingPlanes）', TJ('Material')]], checked:CK };
function ribGeo(T, len){ const g = new T.CylinderGeometry(.022, .022, len, 6); g.rotateZ(PI / 2); return g; }

/* ---------- LOD ---------- 同じ巻貝を4つの細かさで。はなして置くと差が見えず、手前に並べると分かる */
const lod = { name:'LOD：遠くの巻貝を粗くしても、はなれていれば気づかない', en:'Level of Detail', h:480, wide:true, tags:['3D', '軽くする', 'ポリゴン', 'くらべる'],
  desc:'同じ巻貝が4つ、だんだん遠くに置いてあります。どれもきれいに見えますが、<b>遠い物ほど三角形を減らして</b>あります。手前に並べ直すと、いちばん遠かった貝は、角ばった折り紙のような形だったと分かります。見る人との距離で細かさを切り替えるこの方法をLOD（エルオーディー）と呼びます。木・建物・人など、同じ物がたくさん出る場面を軽くしたい時に、「何mから何枚にする」と数で頼みます。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'lod', [['p', '置き方', ['はなして置く', '手前に並べる'], 0], ['w', '見せ方', ['面', '網目'], 0]], (S, ui, st) => {
    const { T } = S, say = caption(S, '#edf1ee'); studio(S, '#c8d6dc', '#33434c', [[[-.8, .8, .5], [4, 4], '#fff0dc', 6]]); S.scene.environmentIntensity = .7; range(S, 9, 60);
    const shell = (nu, nv) => { const P = [], C = [], I = [], TH = 5.6 * TAU, a = new T.Color('#f0d9c4'), b = new T.Color('#b0603f'), c = new T.Color(); for (let i = 0; i <= nu; i++){ const th = i / nu * TH, g = Math.exp((th - TH) * .098); for (let j = 0; j <= nv; j++){ const f = j / nv * TAU, spine = Math.pow(Math.max(0, Math.cos(th * 5)), 6) * Math.pow(Math.max(0, Math.cos(f - .95)), 4) * .34, r = .47 * g * (1 + .035 * Math.sin(th * 26) + spine), d = .5 * g + Math.cos(f) * r; P.push(Math.cos(th) * d, 1.72 * (1 - g) + Math.sin(f) * r * 1.22 - .02, Math.sin(th) * d); c.copy(a).lerp(b, .5 + .5 * Math.sin(f * 5 + noise(th * 1.5, f) * 1.6)).multiplyScalar(.85 + .15 * Math.sin(th * 26)); C.push(c.r, c.g, c.b); } } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++){ const k = i * (nv + 1) + j, m = k + nv + 1; I.push(k, m, k + 1, k + 1, m, m + 1); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setIndex(I); G.computeVertexNormals(); return G; };
    const LV = [[420, 40], [130, 16], [44, 8], [17, 5]], far = nar ? [[-1.05, 2.6], [.75, -1.5], [-1.9, -9], [2.9, -21]] : [[-2.6, 2.4], [.1, -2], [-3.1, -10.5], [7.2, -23]], near = nar ? [[-.98, 2.2], [1.02, 2.2], [-1.12, -1.1], [1.12, -1.1]] : [[-3.15, 1.4], [-1.05, 1.4], [1.05, 1.4], [3.15, 1.4]];
    const O = LV.map(([u, v], i) => { const g = S.group(), m = S.add(shell(u, v), new T.MeshStandardMaterial({ vertexColors:true, roughness:.42, side:T.DoubleSide, flatShading:i > 1 }), g); m.position.y = .56; m.rotation.set(.16, 0, -.2); return { g, m, n:u * v * 2, k:0 }; }), v = new T.Vector3(); let k = 0; S.sim = (dt) => { k = damp(k, st.p, 3.4, dt); };
    S.after = (g, pw) => { const d = pw / S.w; g.save(); g.scale(d, d); g.fillStyle = '#edf1ee'; g.textAlign = 'center'; O.forEach((o) => { v.set(o.g.position.x, -.16, o.g.position.z + .9).project(S.cam); const x = clamp((v.x * .5 + .5) * S.w, 52, S.w - 52), y = (.5 - v.y * .5) * S.h + 12; g.font = '700 13px system-ui, sans-serif'; g.fillText(o.n.toLocaleString('ja-JP') + '枚', x, y); g.font = '500 12px system-ui, sans-serif'; g.fillText(Math.round(S.cam.position.distanceTo(o.g.position)) + 'm先', x, y + 16); }); g.restore(); };
    S.frame = (dt, t) => { if (ui.auto){ const u = t % 15; ui.set('p', u < 4 ? 0 : u < 13 ? 1 : 0); ui.set('w', u > 8 && u < 12 ? 1 : 0); } const e = ease.inOutCubic(clamp(k)); O.forEach((o, i) => { o.g.position.set(lerp(far[i][0], near[i][0], e), 0, lerp(far[i][1], near[i][1], e)); o.g.rotation.y = .7 + t * .22; o.m.material.wireframe = st.w === 1; }); S.cam.position.set(0, nar ? 3.5 : 2.9, nar ? 11 : 9.6); S.cam.lookAt(0, nar ? .5 : .75, nar ? .4 : 0);
      say(k < .5 ? '遠い貝ほど、三角形が少ない' : st.w ? '網目で見ると、差がはっきりする' : '近くに並べると、右ほど角ばっている', '数字は、1つの貝に使った三角形の枚数'); };
  }, { sun:3, sunAt:[-5, 9, 6], floor:.42, fov:nar ? 32 : 24, fit:nar ? .8 : 1.7, cam:[0, 2.9, 9.6], target:[0, .75, 0], still:7.4, bg:'linear-gradient(#46616e 0%, #2f4855 45%, #263c48 100%)', label:'深い青の台に、同じ巻貝が4つ。はなして置くとどれもなめらかに見え、手前に並べると、三角形の少ない貝が角ばって見える' }); },
  recipe:[['三角形の枚数', '33,600 → 4,160 → 704 → 170枚。約6分の1ずつ減らす'], ['置く距離', '広い画面で、カメラから約8m・12m・21m・34m'], ['切り替えの目安', '画面での高さが、約300px → 120px → 60px → 30px になる所'], ['色と光', '4つとも同じ色・同じ光。ちがうのは三角形の数だけ']],
  reduce:'手前に並べた1枚で止めます。ボタンで、はなした置き方と網目に替えられます。',
  prompt:'three.js の LOD を使い、同じ巻貝を4つの細かさ（三角形 33,600・4,160・704・170枚）で作ってください。深い青の台に、カメラから約8m・12m・21m・34mの所へ1つずつ置き、遠い物ほど粗い形にします。「手前に並べる」を押すと、1.2秒くらいで4つが同じ距離に並び、粗い貝の角ばりが分かるようにします。「面・網目」のボタンも付け、それぞれの下に、三角形の枚数とカメラからの距離を出してください。最後に、同じ貝を200個ばらまいた場面で、LODありとなしの三角形の合計を表にしてください。',
  code:`const lod = new THREE.LOD();
lod.addLevel(shell(420, 40), 0);     // 0mから：33,600枚
lod.addLevel(shell(130, 16), 10);    // 10mより遠い時：4,160枚
lod.addLevel(shell(44, 8), 18);      // 18mより遠い時：704枚
lod.addLevel(shell(17, 5), 30);      // 30mより遠い時：170枚
scene.add(lod);                      // カメラとの距離で、自動で切り替わる`,
  source:[['three.js：LOD', TJ('LOD')]], checked:CK };

/* ---------- インスタンス ---------- 夕方の穂の原。1本の穂を、場所・高さ・ゆれをずらして8000本 */
const field = { name:'インスタンス：1本の穂を8000本にふやし、風を渡らせる', en:'Instanced Field in the Wind', h:480, wide:true, tags:['3D', '群れ', '風', '軽くする'],
  desc:'夕方の野原の穂は、形が1つしかありません。<b>1つの形を、場所・高さ・ゆれ始めだけ変えて、まとめて描く</b>のがインスタンス（インスタンシング）です。1本ずつ別の物として置くと、描く命令が8000回になりますが、この方法なら1回ですみます。風は、左から右へ進む大きな波で全部をゆらし、穂先ほど遅れて深くたおします。草・木・群衆・星・紙ふぶきなど、同じ物がたくさんある場面に使います。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'field', [['n', '本数', 100, 8000, 100, 8000, (v) => v.toLocaleString('ja-JP') + '本'], ['w', '風', 0, 10, 1, 5]], (S, ui, st) => {
    const { T } = S, say = caption(S, '#3d2c1f'), MAXN = 8000, U = { uT:{ value:0 }, uW:{ value:.5 }, uFog:{ value:new T.Color('#e9bf8f').convertLinearToSRGB() }, uPx:{ value:2 * Math.tan(S.cam.fov * PI / 360) / S.cv.height } };
    // 1本：くき4段＋穂6段の、細い帯。position は（横 -1〜1、根元からの高さ 0〜1、穂なら1）
    const P = [], I = []; const strip = (a, b, n, k) => { const o = P.length / 3; for (let i = 0; i <= n; i++) for (const s of [-1, 1]) P.push(s, lerp(a, b, i / n), k); for (let i = 0; i < n; i++){ const q = o + i * 2; I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } }; strip(0, .7, 4, 0); strip(.64, 1, 6, 1);
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const R = rng(77), A = new Float32Array(MAXN * 4); for (let i = 0; i < MAXN; i++){ const z = 2.2 - 46 * Math.pow(R(), 1.7), half = 2.2 + (6 - z) * .72; A.set([(R() * 2 - 1) * half, z, .95 + R() * .6 + .22 * noise(z * .3, i * .01), R()], i * 4); } g.setAttribute('aS', new T.InstancedBufferAttribute(A, 4));
    const mat = new T.ShaderMaterial({ side:T.DoubleSide, uniforms:U, vertexShader:`attribute vec4 aS; uniform float uT, uW, uPx; varying vec3 vU; varying float vG, vD, vR;
      void main(){ float y = position.y, h = aS.z, late = y * .55; float g1 = sin(aS.x * .34 + aS.y * .16 - uT * 1.7 + late * -1.) * .5 + .5, g2 = sin(aS.x * 1.3 - uT * 3.4 + aS.w * 6.28) * .5; float b = ((.12 + 1.05 * g1 * g1 + .16 * g2) * uW * 1.5 + (aS.w - .5) * .3) * y * y;
        float droop = smoothstep(.66, 1., y); vec3 p = vec3(aS.x + sin(b) * h * .72 + droop * droop * h * (.10 + .12 * uW), h * y * (1. - .16 * b * b) - droop * droop * h * .06, aS.y); vec4 mv = viewMatrix * vec4(p, 1.);
        float q = (y - .64) / .36, w = position.z > .5 ? .062 * h * (.25 + sin(clamp(q, 0., 1.) * 3.0 + .14) * .85) : .0075; mv.x += position.x * max(w, -mv.z * uPx * .55); vU = vec3(position.x, q, position.z); vG = g1 * uW; vD = -mv.z; vR = aS.w; gl_Position = projectionMatrix * mv; }`,
      fragmentShader:`uniform vec3 uFog; varying vec3 vU; varying float vG, vD, vR; void main(){ vec3 c = mix(vec3(.30, .22, .12), vec3(.58, .43, .22), clamp(vR + .1, 0., 1.)); if (vU.z > .5){ float e = abs(vU.x), n = fract(sin(floor(vU.y * 46. + e * 9.) * 12.9898 + vR * 91.) * 43758.5); if (vD < 16. && e > .30 + .72 * n) discard; c = mix(vec3(.74, .47, .24), vec3(1., .90, .72), clamp(.18 + .5 * e + .62 * vG + .2 * vR, 0., 1.)); } gl_FragColor = vec4(mix(c, uFog, smoothstep(6., 46., vD) * .86), 1.); }` });
    const m = new T.Mesh(g, mat); m.frustumCulled = false; S.scene.add(m); const flat = (c) => new T.MeshBasicMaterial({ color:c, toneMapped:false });
    const gr = new T.Mesh(new T.PlaneGeometry(400, 90), new T.ShaderMaterial({ uniforms:{ uFog:U.uFog }, vertexShader:'varying float d; void main(){ vec4 q = modelViewMatrix * vec4(position, 1.); d = -q.z; gl_Position = projectionMatrix * q; }', fragmentShader:'uniform vec3 uFog; varying float d; void main(){ gl_FragColor = vec4(mix(vec3(.36, .26, .15), uFog, smoothstep(5., 44., d) * .9), 1.); }' })); gr.rotation.x = -PI / 2; gr.position.z = -36; S.scene.add(gr);
    [[-78, 7.5, 2, '#c49a7e'], [-60, 4.4, 9, '#a97f63']].forEach(([z, h, sd, c]) => { const s = new T.Shape(); s.moveTo(-130, -3); for (let x = -130; x <= 130; x += 1) s.lineTo(x, h * (.5 + .55 * fbm(x * .028 + sd, sd, 0, 4))); s.lineTo(130, -3); const o = new T.Mesh(new T.ShapeGeometry(s), flat(c)); o.position.z = z; S.scene.add(o); }); const sun = new T.Mesh(new T.CircleGeometry(3.1, 64), flat('#fff3d4')); sun.position.set(nar ? 5 : 15, 9.4, -90); S.scene.add(sun);
    let n = MAXN, w = .5; S.sim = (dt) => { n = damp(n, st.n, 7, dt); w = damp(w, st.w / 10, 3, dt); };
    S.frame = (dt, t) => { if (ui.auto){ const u = t % 16; ui.set('n', Math.round(track([[0, 100], [1.4, 100], [6, 8000, ease.inQuad], [16, 8000]], u) / 100) * 100); ui.set('w', Math.round(track([[0, 3], [7, 3], [9.5, 9], [12.5, 9], [15, 3]], u))); } g.instanceCount = Math.max(1, Math.round(MX.still() || ui.auto ? st.n : n)); U.uT.value = t; U.uW.value = w; S.cam.position.set(Math.sin(t * .1) * .5, 1.95, 6); S.cam.lookAt(Math.sin(t * .1) * .3, nar ? 1.9 : 1.72, -10);
      say(`穂 ${g.instanceCount.toLocaleString('ja-JP')}本　描く命令 1回`, `三角形 ${(g.instanceCount * 20).toLocaleString('ja-JP')}枚`); };
  }, { sun:false, env:0, fov:nar ? 42 : 34, fit:nar ? .8 : 1.7, cam:[0, 1.95, 6], target:[0, 1.72, -10], still:11, bg:'linear-gradient(#8ea7b3 0%, #d9bd9c 34%, #f1cd9b 47%, #e9bf8f 60%)', label:'夕日の野原。穂が100本から8000本へふえ、左から右へ渡る風の波で、穂先が順にたおれて光る' }); },
  recipe:[['1本の形', '三角形20枚の細い帯。くき4段、穂6段。いつもカメラのほうを向く'], ['ならべ方', '手前2mから奥44mまで。手前ほど、こくなるように散らす。高さ0.95〜1.55m'], ['風', '左から右へ進む大きな波（1周3.7秒）＋細かいふるえ。穂先ほど遅れ、高さの2乗でたおれる'], ['色', 'くき #4d3820〜#946e38、穂 #bd783d から #ffe6b8。風にたおれた穂ほど明るい'], ['空気', '奥ほど #e9bf8f へ近づける。奥の山は2枚の平らな形']],
  reduce:'8000本が風にたおれている1枚で止めます。',
  prompt:'three.js で、夕日の野原いっぱいに穂が風でゆれる場面を作ってください。1本の穂は三角形20枚の細い帯（くき4段・穂6段）だけを作り、インスタンスで8000本にふやします。1本ごとに変えるのは、場所・高さ（0.95〜1.55m）・ゆれ始めの3つ。風はシェーダーで計算し、左から右へ進む大きな波（1周3.7秒）に、細かいふるえを足します。根元は動かさず、高さの2乗でたおし、穂先は少し遅らせてください。たおれた穂ほど、夕日で明るくします。奥は #e9bf8f の空気の色へ近づけ、奥の山を平らな形で2枚重ねます。本数を100〜8000本、風を0〜10のつまみで変えられるようにし、左上に本数・描く命令の回数・三角形の枚数を出してください。',
  code:`const grass = new THREE.InstancedMesh(oneStalk, material, 8000);     // 形も素材も1つ。描く命令は1回
const m = new THREE.Matrix4();
for (let i = 0; i < 8000; i++) {
  m.makeScale(1, .95 + Math.random() * .6, 1).setPosition(x(i), 0, z(i));   // 1本ずつの場所と高さ
  grass.setMatrixAt(i, m);
}
// 風は頂点シェーダーで：高さの2乗でたおすと、根元が動かない
// p.x += sin(wave(worldX - time)) * y * y;`,
  source:[['three.js：InstancedMesh', TJ('InstancedMesh')]], checked:CK };

/* ---------- ターンテーブル ---------- 横手の急須。回しっぱなしと、4つの面で止める回し方 */
const table = { name:'ターンテーブル：回しっぱなしより、4つの面で止めるほうが形が分かる', en:'Product Turntable', h:480, wide:true, tags:['3D', '商品', '回す', 'くらべる'],
  desc:'横に取っ手の付いた急須を、回る台にのせました。「回しっぱなし」は動きがなめらかですが、見たい面がすぐ通りすぎます。「面で止める」は、正面・注ぎ口・うしろ・取っ手の<b>4か所で止まり</b>、間は0.9秒で回ります。「指で回す」は、横へなぞった分だけ回り、はなすと少しすべって止まります。商品ページで頼む時は、1周の秒数と、止める面の名前を書きます。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'table', [['m', '回し方', ['回しっぱなし', '面で止める', '指で回す'], 0], ['s', '1周', 4, 24, 1, 12, (v) => v + '秒']], (S, ui, st) => {
    const { T } = S, say = caption(S, '#2a312a'); studio(S, '#e6ebe2', '#77806f', [[[-.8, .8, .5], [3, 4.4], '#fff4e0', 6], [[1, .4, .3], [1, 5], '#e6f0f5', 4]]); S.scene.environmentIntensity = .7; range(S, 3.2, 24);
    const G = S.group(), clay = new T.MeshPhysicalMaterial({ color:'#5a3226', roughness:.62, clearcoat:.12, clearcoatRoughness:.5 }), dark = S.mat('#33403a', .5);
    // 台：10度ごとの刻み。90度ごとに長い
    const base = S.cyl(2.05, .1, dark, 120); base.position.y = .05; const disc = S.add(new T.CylinderGeometry(1.92, 1.95, .1, 120), S.mat('#bfc6b8', .55), G); disc.position.y = .16; { const L = [], q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); for (let i = 0; i < 36; i++){ const a = i / 36 * TAU, big = i % 9 === 0, r = big ? 1.66 : 1.76; q.setFromAxisAngle(up, a); L.push(new T.Matrix4().compose(new T.Vector3(Math.sin(a) * r, .214, Math.cos(a) * r), q, new T.Vector3(1, 1, big ? 2.6 : 1))); } const m = new T.InstancedMesh(new T.BoxGeometry(.018, .008, .12), dark, 36); L.forEach((x, i) => m.setMatrixAt(i, x)); G.add(m); S.offs.push(() => m.dispose()); }
    const K = S.group(G); K.position.y = .21; const body = [[0, .02], [.5, .02], [.58, .0], [.62, .04], [.9, .28], [1.04, .6], [.98, .92], [.72, 1.14], [.5, 1.2], [.48, 1.21]]; S.add(lathe(T, body, 110), clay, K); S.add(lathe(T, [[.53, 1.18], [.55, 1.22], [.5, 1.27], [.3, 1.33], [.1, 1.36], [.07, 1.4], [.13, 1.47], [.12, 1.53], [0, 1.56]], 80), clay, K);
    // ろくろ目：胴に、細い筋を5本
    for (const [y, r] of [[.44, .995], [.54, 1.028], [.64, 1.036], [.74, 1.027], [.84, 1.0]]){ const o = S.add(new T.TorusGeometry(r, .006, 6, 120), clay, K); o.rotation.x = PI / 2; o.position.y = y; o.castShadow = false; }
    S.add(limb(T, [[.86, .52, 0], [1.16, .66, 0], [1.36, .9, 0], [1.5, 1.16, 0]], [.2, .15, .1, .085], 30, 20), clay, K); const lip = S.add(new T.TorusGeometry(.083, .016, 10, 32), clay, K); lip.position.set(1.5, 1.16, 0); lip.rotation.set(PI / 2, -.5, 0);
    S.add(limb(T, [[0, .74, -.9], [0, .86, -1.24], [0, .97, -1.62], [0, 1.02, -1.86]], [.12, .125, .15, .165], 30, 24), clay, K);   // 横手
    { const c = canvas(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.fillStyle = '#e8dcc6'; g.fillRect(14, 14, 100, 100); g.fillStyle = '#5a3226'; g.font = '700 66px "Shippori Mincho", "Yu Mincho", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('岬', 64, 68); }), x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; const o = S.add(new T.PlaneGeometry(.2, .2), new T.MeshStandardMaterial({ map:x, transparent:true, roughness:.7 }), K); o.castShadow = false; o.position.set(0, .4, .985); o.rotation.x = .42; }
    { const c = S.sun.shadow; c.radius = 6; } blob(S, 0, 0, 2.5, 2.4, .42); let a = .0, v = 0, was = null; const NAME = ['正面', '注ぎ口', 'うしろ（取っ手）', '反対側'], FACE = [0, -PI / 2, -PI, -PI * 1.5]; let clock = 0; ui.on = (k) => { if (k === 'm') clock = 0; };
    S.sim = (dt) => { const p = S.ptr; if (p.down){ if (was !== null){ const d = (p.px - was) * .011; a += d; v = d / Math.max(dt, .001); } was = p.px; if (st.m !== 2){ ui.auto = false; ui.set('m', 2); } return; } was = null; clock += dt;
      if (st.m === 0){ v = -TAU / st.s; a += v * dt; } else if (st.m === 1){ const q = st.s / 4, i = Math.floor(clock / q), u = clock - i * q, go = Math.min(.9, q * .8); a = -(i + ease.inOutCubic(clamp((u - (q - go)) / go))) * PI / 2; v = 0; } else { v = damp(v, 0, 2.4, dt); a += clamp(v, -9, 9) * dt; } };
    S.frame = (dt, t) => { if (ui.auto){ const m = t % 24 < 9 ? 0 : 1; if (m !== st.m){ clock = 0; ui.set('m', m); } } G.rotation.y = a; const deg = Math.round(((-a / TAU % 1) + 1) % 1 * 360) % 360, near = Math.round(deg / 90) % 4, on = Math.min(Math.abs(deg - near * 90), 360 - Math.abs(deg - near * 90)) < 9; say(on ? NAME[near] : ' ', deg + '度'); };
  }, { sun:2.7, sunAt:[-5, 7, 5], floor:.2, fov:nar ? 32 : 23, fit:nar ? .84 : 1.7, cam:nar ? [0, 3.3, 9.6] : [0, 3, 8.8], target:[0, .74, 0], still:3.1, bg:'linear-gradient(#c5ccbd, #aab39f)', label:'回る台にのった、横に取っ手のある急須。回しっぱなし、4つの面で止まる回し方、指で回す回し方をくらべる' }); },
  recipe:[['回しっぱなし', '1周12秒（毎秒30度）。つまみで4〜24秒'], ['面で止める', '1周12秒なら、2.1秒止まって0.9秒で90度回る。始めと終わりはゆっくり'], ['指で回す', '画面を100pxなぞると約63度。はなした後は、約1秒すべって止まる'], ['目印', '台に10度ごとの刻み。90度ごとに2.6倍の長さ'], ['カメラ', '約16度の見下ろし。望遠（画角23度）で、形のゆがみを減らす']],
  reduce:'注ぎ口の見える角度の1枚で止めます。ボタンで、止める面を替えられます。',
  prompt:'three.js で、横に取っ手のある急須（色 #5a3226、粗さ0.62のつや消し）を、回る台にのせてください。回し方を3つのボタンで選びます。\n1. 回しっぱなし：1周12秒、同じ速さ\n2. 面で止める：正面・注ぎ口・うしろ・反対側の4か所で2.1秒ずつ止まり、間の90度は0.9秒（始めと終わりはゆっくり）\n3. 指で回す：横へ100pxなぞると約63度。はなすと約1秒すべって止まる\n1周の秒数は、4〜24秒のつまみで変えます。なぞり始めたら、自動の回転は止めてください。台には10度ごとの刻みを付け、左上に、いま見えている面の名前と角度を出します。カメラは16度の見下ろし・画角23度。背景は、くすんだ若草色で、接地の影を付けます。',
  code:`// 面で止める回し方：1面の時間 q のうち、最後の 0.9秒だけ動かす
const q = seconds / 4, i = Math.floor(t / q), u = t - i * q;
const k = Math.min(1, Math.max(0, (u - (q - .9)) / .9));
const eased = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
teapot.rotation.y = -(i + eased) * Math.PI / 2;` };

/* ---------- 描き方の切りかえ ---------- 古い電話機を、5つの描き方で */
const LOOK = ['写実', 'クレイ', 'トゥーン', '線画', 'ワイヤー'];
const looks = { name:'描き方の5つの名前：同じ電話機を、写実からワイヤーまで切り替える', en:'Realistic, Clay, Toon, Line, Wireframe', h:480, wide:true, tags:['3D', '描き方', '用語', 'くらべる'],
  desc:'形も光もカメラも同じで、描き方だけを替えます。<b>写実</b>は素材の色とつやを出し、<b>クレイ</b>は全部を同じ土の色にして形だけを見せます。<b>トゥーン</b>は明るさを3段に分けて輪かく線を付け、<b>線画</b>は紙の色に線だけ、<b>ワイヤー</b>は三角形の組み方が見えます。「アニメ風に」「模型みたいに」と頼むより、この名前と、段の数・線の太さを書くほうが、思った絵に近づきます。',
  init:(el) => { const nar = el.clientWidth < 600; return bench(el, 'looks', [['m', '描き方', LOOK, 0], ['w', '線の太さ', 1, 6, .5, 2.5, (v) => v.toFixed(1)]], (S, ui, st) => {
    const { T } = S, say = caption(S, '#24323c'); studio(S, '#e3eaee', '#6d7f8a', [[[-.8, .9, .5], [3, 4], '#fff3dd', 8], [[1, .5, .2], [1.2, 5], '#dcebff', 4]]); S.scene.environmentIntensity = .75; range(S, 2.6, 24);
    const G = S.group(), P = []; const body = new T.MeshPhysicalMaterial({ color:'#d9a02c', roughness:.32, clearcoat:.7, clearcoatRoughness:.12 }), ink = S.mat('#23292d', .45), steel = S.mat('#cfd3d4', .24, 1), paper = S.mat('#f2ede0', .8); const add = (geo, m, tone, par = G) => { const o = S.add(geo, m, par); P.push({ o, real:m, tone }); return o; };
    // 本体：横から見た形を、はばの分だけ押し出す
    { const s = new T.Shape(); [[-.82, 0], [.98, 0], [1.0, .16], [.34, .82], [-.42, .92], [-.8, .74]].forEach(([z, y], i) => i ? s.lineTo(z, y) : s.moveTo(z, y)); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth:1.52, bevelEnabled:true, bevelSize:.07, bevelThickness:.07, bevelSegments:5 }); g.translate(0, .1, -.76); g.rotateY(-PI / 2); add(g, body, 0); } for (const x of [-.62, .62]) for (const z of [-.66, .8]) add(new T.CylinderGeometry(.09, .1, .08, 24), ink, 1).position.set(x, .03, z);
    // 文字盤（かたむいた面にのせる）
    const TH = Math.atan2(.66, .66), D = S.group(G); D.position.set(0, .62, .75); D.rotation.x = -TH; const ring = add(new T.CylinderGeometry(.56, .59, .05, 72), paper, 2, D); ring.rotation.x = PI / 2; ring.position.z = .015; const R0 = S.group(D); { const s = new T.Shape(); s.absarc(0, 0, .53, 0, TAU); for (let i = 0; i < 10; i++){ const a = 1.25 + i * .5, h = new T.Path(); h.absarc(Math.cos(a) * .385, Math.sin(a) * .385, .082, 0, TAU, true); s.holes.push(h); } const o = add(new T.ExtrudeGeometry(s, { depth:.022, bevelEnabled:true, bevelSize:.01, bevelThickness:.01, bevelSegments:2, curveSegments:28 }), steel, 3, R0); o.position.z = .062; } const mid = add(new T.CylinderGeometry(.23, .23, .03, 48), paper, 2, D); mid.rotation.x = PI / 2; mid.position.z = .1; const stop = add(new S.G.RBox(.05, .2, .03, 2, .012), steel, 3, D); stop.position.set(.4, -.36, .11); stop.rotation.z = .85;
    // 受話器と、らせんのコード
    for (const x of [-.5, .5]) for (const z of [-.2, .16]) add(new S.G.RBox(.16, .24, .09, 3, .03), body, 0).position.set(x, 1.08, z - .06); const H = S.group(G); H.position.set(0, 1.27, -.08); add(limb(T, [[-.78, .02, 0], [-.52, .17, 0], [0, .23, 0], [.52, .17, 0], [.78, .02, 0]], [.11, .12, .105, .12, .11], 50, 20), body, 0, H); for (const s of [-1, 1]){ const o = add(lathe(T, [[0, -.2], [.2, -.2], [.25, -.16], [.25, -.08], [.18, .02], [.12, .1], [0, .12]], 48), body, 0, H); o.position.set(s * .86, .0, 0); o.rotation.z = s * .24; const c = add(new T.CylinderGeometry(.19, .19, .02, 40), ink, 1, H); c.position.set(s * .908, -.2, 0); c.rotation.z = s * .24; }
    { const cv = new T.CatmullRomCurve3([[-.9, 1.12, .0], [-1.15, .7, .12], [-1.5, .12, .3], [-1.62, .1, -.3], [-1.2, .1, -.72], [-.78, .22, -.6]].map((q) => new T.Vector3(...q))), N = 520, F = cv.computeFrenetFrames(N), pts = []; for (let i = 0; i <= N; i++){ const c = cv.getPointAt(i / N), a = i / N * 46 * TAU, r = .055; pts.push(new T.Vector3(c.x + (F.normals[i].x * Math.cos(a) + F.binormals[i].x * Math.sin(a)) * r, Math.max(.02, c.y + (F.normals[i].y * Math.cos(a) + F.binormals[i].y * Math.sin(a)) * r), c.z + (F.normals[i].z * Math.cos(a) + F.binormals[i].z * Math.sin(a)) * r)); } add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 900, .018, 5), ink, 1); }
    // 描き方ごとの素材。輪かく線は、裏向きの面を少しふくらませて描く
    const grad = new T.DataTexture(new Uint8Array([96, 96, 96, 255, 178, 178, 178, 255, 255, 255, 255, 255]), 3, 1); grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true; S.offs.push(() => grad.dispose());
    const clay = S.mat('#c9bfb4', .92), white = new T.MeshBasicMaterial({ color:'#eef1ee', toneMapped:false, polygonOffset:true, polygonOffsetFactor:1, polygonOffsetUnits:1 }), wire = new T.MeshBasicMaterial({ color:'#274b63', wireframe:true, toneMapped:false }), toon = ['#e0a62f', '#3a464e', '#f4eedd', '#bcc6cb'].map((c) => new T.MeshToonMaterial({ color:c, gradientMap:grad }));
    const UW = { value:2.5 }, hull = new T.ShaderMaterial({ side:T.BackSide, uniforms:{ uW:UW, uR:{ value:new T.Vector2(S.w, S.h) } }, vertexShader:'uniform float uW; uniform vec2 uR; void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); vec2 n = normalize((projectionMatrix * vec4(normalMatrix * normal, 0.)).xy + 1e-5); p.xy += n * uW * 2. / uR * p.w; gl_Position = p; }', fragmentShader:'void main(){ gl_FragColor = vec4(.13, .17, .20, 1.); }' }), line = new T.LineBasicMaterial({ color:'#22303a', toneMapped:false });
    const hulls = P.map(({ o }) => { const m = new T.Mesh(o.geometry, hull); m.castShadow = m.receiveShadow = false; o.add(m); return m; }), edges = P.map(({ o }) => { const e = new T.LineSegments(new T.EdgesGeometry(o.geometry, 32), line); o.add(e); return e; });
    let now = -1; const dress = (m) => { now = m; P.forEach((p) => { p.o.material = m === 0 ? p.real : m === 1 ? clay : m === 2 ? toon[p.tone] : m === 3 ? white : wire; p.o.receiveShadow = m < 3; p.o.castShadow = m < 3; }); hulls.forEach((h) => { h.visible = m === 2 || m === 3; }); edges.forEach((e) => { e.visible = m === 3; }); S.floor.visible = m < 3; bl.visible = m < 2; };
    const bl = blob(S, 0, 0, 1.45, 1.35, .6); G.position.x = .12;
    S.frame = (dt, t) => { if (ui.auto) ui.set('m', Math.floor(t / 3) % 5); if (now !== st.m) dress(st.m); UW.value = st.w; R0.rotation.z = -track([[0, 0], [.4, 0], [1.3, 3.1], [1.45, 3.1], [3.2, 0, ease.linear], [4.2, 0]], t % 4.2); const a = -.55 + Math.sin(t * .28) * .32, Q = nar ? 8.8 : 7.2; S.cam.position.set(Math.sin(a) * Q, 3.1, Math.cos(a) * Q); S.cam.lookAt(-.05, .66, 0);
      say(LOOK[st.m], ['素材ごとの色・つや・映りこみ', '全部を同じ土の色に。形だけを見る', '明るさは3段、輪かくは線で', '紙の色と線だけ。説明書に向く', '三角形の組み方が見える'][st.m]); };
  }, { sun:2.9, sunAt:[-4, 7, 5], floor:.26, fov:nar ? 32 : 24, fit:nar ? .84 : 1.7, cam:[-3, 3.1, 6], target:[0, .66, 0], still:7.2, bg:'linear-gradient(#b7c7cf, #9db0ba)', label:'からし色の古い電話機。写実・クレイ・トゥーン・線画・ワイヤーの5つの描き方に、順に切り替わる' }); },
  recipe:[['写実', 'からし色 #d9a02c、粗さ0.32、上に透明なぬり0.7。文字盤の輪は金属'], ['クレイ', '全部 #c9bfb4・粗さ0.92'], ['トゥーン', '明るさ3段（96・178・255）。輪かく線は2.5px'], ['線画', '面は #eef1ee、線は #22303a。となりの面と32度より大きく折れる所に線を引く'], ['切り替え', '1つ3秒。形・光・カメラは同じまま']],
  reduce:'トゥーンの1枚で止めます。ボタンで、ほかの描き方に替えられます。',
  prompt:'three.js で、からし色の古いダイヤル式の電話機（架空の形。本体・文字盤・受話器・らせんのコード）を作り、描き方を5つのボタンで切り替えてください。形・光・カメラは同じままにします。\n1. 写実：#d9a02c、粗さ0.32、上に透明なぬり。文字盤の輪は金属\n2. クレイ：全部を #c9bfb4、粗さ0.92\n3. トゥーン：明るさを3段に分け、2.5pxの輪かく線\n4. 線画：面を紙の色 #eef1ee にし、#22303a の線だけ。32度より大きく折れる所にも線を引く\n5. ワイヤー：三角形の線だけ\n線の太さは1〜6pxのつまみで変えます。輪かく線は、裏向きの面を画面の上で線の太さだけふくらませて描き、近くでも遠くでも同じ太さにします。文字盤は、4秒に1回まわって、もどります。',
  code:`// トゥーン：明るさを3段に分ける小さな絵を渡す（ぼかさないので NearestFilter）
const steps = new THREE.DataTexture(new Uint8Array([96, 178, 255]), 3, 1, THREE.RedFormat);
steps.minFilter = steps.magFilter = THREE.NearestFilter; steps.needsUpdate = true;
const toon = new THREE.MeshToonMaterial({ color: '#e0a62f', gradientMap: steps });
// 輪かく線：同じ形を裏向きにして、頂点を画面の上で w ピクセルだけ外へ
// p.xy += normalize(screenNormal) * w * 2.0 / resolution * p.w;`,
  source:[['three.js：MeshToonMaterial', TJ('MeshToonMaterial')]], checked:CK };

NX.add('form', { title:'切る・減らす', note:'形そのものは同じまま、見せ方と細かさを変えます。', layout:'cards lg', items:[section, lod] });
NX.add('material', { title:'質感の名前と値で頼む', note:'「つやつや」「ガラスっぽく」を、AIに伝わる名前と数に言いかえます。', layout:'cards lg', items:[pbr, fresnel, normal, dissolve, looks] });
NX.add('light', { title:'照明と影の名前で頼む', note:'物は同じまま、光と影だけを1つずつ足したり引いたりします。', layout:'cards lg', items:[three, shadows, ao] });
NX.add('space', { title:'カメラと空気の名前で頼む', note:'カメラの動きと、霧の種類を、同じ場面でくらべます。', layout:'cards lg', items:[camera, fogs] });
NX.into('particle', '粒と群れ', [field]);
NX.into('product', '物を見せる', [table]);
})();
