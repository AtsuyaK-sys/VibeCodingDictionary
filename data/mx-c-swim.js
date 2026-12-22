/* 生き物と自然の動き表現集 — 泳ぐ。体の波・渦・水の重さを、しくみから計算して見せる */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, Spring, rng, noise, fbm } = MX;
const items = {}, PI = Math.PI;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
// 動かない絵は、最初に1回だけ別の Canvas に描いて使い回す
const layer = (W, H, d, f) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W * d)); c.height = Math.max(1, Math.round(H * d)); const q = c.getContext('2d'); q.scale(d, d); f(q, W, H); return c; };
const pixels = (W, H, f) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), im = q.createImageData(W, H); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4){ const p = f(x, y); im.data[i] = p[0]; im.data[i + 1] = p[1]; im.data[i + 2] = p[2]; im.data[i + 3] = p[3] ?? 255; } q.putImageData(im, 0, 0); return c; };
const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, q) => a.map((v, i) => lerp(v, b[i], q));
// 点の列を、角のない線でつなぐ
const smooth = (g, p, close, start = true) => { const n = p.length; if (start) g.beginPath(); if (close){ g.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); for (let i = 0; i < n; i++){ const a = p[i], b = p[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); } else { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(p[n - 1][0], p[n - 1][1]); } };
const say = (g, s, x, y, c, bg, size = 13) => { g.font = `700 ${size}px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'left'; const w = g.measureText(s).width; if (bg){ g.fillStyle = bg; g.beginPath(); g.roundRect(x - 8, y - size * .95, w + 16, size * 1.9, 4); g.fill(); } g.fillStyle = c; g.fillText(s, x, y + .5); return w; };

/* ---------- 1. 鯉：体の波が後ろへ走り、尾が折り返すたびに渦が1つ離れる（2D・墨流し） ---------- */
// 長さ1の魚。s は頭0〜尾1。横のふれ幅は、測定から作られた式（尾で片側0.1。見やすいよう1.25倍にした）
const AMP = (s) => .125 * (1 - .825 * (s - 1) + 1.625 * (s * s - 1));
const HW = (s) => .1 * Math.pow(Math.max(0, Math.sin(PI * Math.pow(clamp(s / .86), .62))), .82) + .005;   // 真上から見た、体の半分の幅
const spine = (ph, n = 64, amp = 1) => { const p = []; let x = 0; for (let i = 0; i <= n; i++){ const s = i / n, y = amp * AMP(s) * Math.sin(ph - TAU * s); if (i){ const dy = y - p[i - 1][1]; x -= Math.sqrt(Math.max(1e-6, 1 / n / n - dy * dy)); } p.push([x, y]); } return p; };
const koiSkin = () => { const W = 720, H = 220, r = rng(5); return layer(W, H, 1, (q) => {
  const base = pixels(W, H, (x, y) => { const s = x / W, v = (y - H / 2) / (H / 2), n = fbm(s * 5.2 + 3.1, v * 1.15 + 7, 0, 3), rim = Math.pow(Math.abs(v), 2.6);
    const red = clamp((n * 1.9 + .16 - Math.abs(s - .42) * .5 + (s > .05 && s < .17 ? .3 : 0) - (s < .05 ? 1 : 0) - (s > .8 ? .6 : 0)) * 14), ivory = [250, 245, 232], ver = mix([222, 62, 28], [186, 38, 20], clamp(rim + n * .4)); return mix(mix(ivory, ver, red), [70, 84, 100], rim * .5); });
  q.drawImage(base, 0, 0); q.lineWidth = 1.3; // うろこ
  for (let i = 0; i < 46; i++) for (let j = -7; j <= 7; j++){ const x = W * .2 + i * 9.6 + (j & 1 ? 4.8 : 0), y = H / 2 + j * 13.5; if (x > W * .82) continue; q.strokeStyle = `rgba(60,40,34,${.2 - Math.abs(j) * .012})`; q.beginPath(); q.arc(x, y, 8, -PI * .45, PI * .45); q.stroke(); }
  q.strokeStyle = 'rgba(50,40,40,.5)'; q.lineWidth = 2; for (const e of [-1, 1]){ q.beginPath(); q.moveTo(W * .185, H / 2 + e * 22); q.quadraticCurveTo(W * .2, H / 2 + e * 60, W * .17, H / 2 + e * 92); q.stroke(); q.beginPath(); q.ellipse(W * .035, H / 2 + e * 14, 4, 2, 0, 0, TAU); q.fillStyle = '#3a3030'; q.fill(); }
}); };
items.koi = (el) => MX.view2(el, (S) => {
  const { g, w, h } = S, narrow = w < 600, dpr = S.dpr, k = narrow ? Math.min(w * .66, h * .47) : Math.min(h * .92, w * .37), F = .8, ST = .3, U = .2 * F / ST, G = .052, CORE = .06, skin = koiSkin(), HX = narrow ? .1 : .52 * w / k * .72 + .12;
  const len = (narrow ? h : w) / k, lat = (narrow ? w : h) / k / 2 + .24, back = -(len * (narrow ? .9 : .72)), front = len + back, vort = [], lines = [], dye = [], NY = Math.round(lat * 2 / .03), GAP = .088; let nx = 0, side = 0, emit = 0;
  const paper = layer(w, h, dpr, (q) => { q.fillStyle = '#efe6d2'; q.fillRect(0, 0, w, h); const r = rng(3); q.lineWidth = .7; for (let i = 0; i < w * h / 520; i++){ const x = r() * w, y = r() * h, a = r() * TAU, l = 6 + r() * 26; q.strokeStyle = r() < .5 ? 'rgba(255,252,240,.7)' : 'rgba(150,126,92,.16)'; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(a) * l * .5 + 4, y + Math.sin(a) * l * .5, x + Math.cos(a + .6) * l, y + Math.sin(a + .6) * l); q.stroke(); } });
  const addLine = (x) => { const p = []; for (let i = 0; i <= NY; i++){ const y = lerp(-lat, lat, i / NY); p.push([x + .02 * noise(x * 2.2, y * 1.4) , y]); } lines.push({ p, i:nx++ }); };
  // 水の動き：渦＋魚の体が押しのける流れ（頭のわきき出し・尾の付け根の吸い込み）
  const tailAt = (t) => { const p = spine(TAU * F * t); return p[p.length - 1]; };
  const flow = (x, y, X, out) => { let a = 0, b = 0; for (const v of vort){ const dx = x - v.x, dy = y - v.y, q = v.g / (dx * dx + dy * dy + CORE * CORE); a -= q * dy; b += q * dx; } const m = .19 * U / TAU; for (const [sx, e] of [[X - .1, 1], [X - .66, -1]]){ const dx = x - sx, dy = y, q = e * m / (dx * dx + dy * dy + .0022); a += dx * q; b += dy * q; } out[0] = a; out[1] = b; };
  const o = [0, 0], adv = (p, X, dt) => { flow(p[0], p[1], X, o); const mx = p[0] + o[0] * dt / 2, my = p[1] + o[1] * dt / 2; flow(mx, my, X, o); p[0] += o[0] * dt; p[1] += o[1] * dt; };
  let X = 0, t0 = 0; const stepW = (dt) => { t0 += dt; X = U * t0; const T = tailAt(t0), tx = X + T[0], s = Math.floor(2 * (F * t0 - 1) - .5); // sin の折り返し
    if (s !== side){ side = s; const e = Math.sign(T[1]) || 1; vort.push({ x:tx - .015, y:T[1] * .92, g:0, to:-e * G, age:0 }); if (vort.length > 14) vort.shift(); }
    for (const v of vort){ v.age += dt; v.g = v.to * ease.outQuad(clamp(v.age / (.3 / F))) * Math.exp(-v.age * .06); flow(v.x, v.y, X, o); v.nx = v.x + o[0] * dt; v.ny = v.y + o[1] * dt; } for (const v of vort){ v.x = v.nx; v.y = v.ny; }
    for (const L of lines) if (L.p[0][0] - X < .5) for (const p of L.p){ flow(p[0], p[1], X, o); p[0] += o[0] * dt; p[1] += o[1] * dt; }
    for (const d of dye) for (const p of d) adv(p, X, dt);
    if (++emit % 2 === 0){ const a = .062; dye.unshift([-1, -.45, 0, .45, 1].map(q => [tx, T[1] + q * a])); } else if (dye[0]) dye[0].forEach((p, i) => { p[0] = tx; p[1] = T[1] + [-1, -.45, 0, .45, 1][i] * .062; });
    while (dye.length && dye[dye.length - 1][2][0] < X + back - .5) dye.pop(); while (lines.length && lines[0].p[0][0] < X + back - .35) lines.shift(); while (nx * GAP < X + front + .3) addLine(nx * GAP);
    if (emit % 6 === 0){ const lim = .034; for (const L of lines){ const p = L.p; if (p.length > 420) continue; for (let i = p.length - 1; i > 0; i--){ const a = p[i - 1], b = p[i]; if ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 > lim * lim) p.splice(i, 0, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); } } for (let i = dye.length - 1; i > 0; i--){ const a = dye[i - 1], b = dye[i]; if (dye.length < 700 && a.some((p, j) => (p[0] - b[j][0]) ** 2 + (p[1] - b[j][1]) ** 2 > .0004)) dye.splice(i, 0, a.map((p, j) => [(p[0] + b[j][0]) / 2, (p[1] + b[j][1]) / 2])); } }
  };
  nx = Math.floor((back - .4) / GAP); while (nx * GAP < front) addLine(nx * GAP); for (let i = 0; i < 60 * 5.2; i++) stepW(1 / 60);   // はじめから渦が並んだ所を見せる
  S.sim = (dt) => stepW(dt);
  const INK = '#24405a';
  S.frame = () => {
    g.drawImage(paper, 0, 0, w, h); g.save(); if (narrow) g.transform(0, -k, k, 0, w / 2, h * .1); else g.transform(k, 0, 0, k, w * .72 + k * .4, h / 2 + 4); g.translate(-X, 0); g.lineJoin = g.lineCap = 'round';
    // 尾から出た墨の帯。渦に巻き取られる
    for (const [i, c] of [[0, 'rgba(36,64,90,.82)'], [1, 'rgba(206,74,40,.8)'], [2, 'rgba(238,226,200,.9)'], [3, 'rgba(36,64,90,.82)']]){ const at = (j, m) => { const d = dye[j], q = j < 26 ? ease.inOutSine(j / 26) * .8 + .2 : 1; g.lineTo(lerp(d[2][0], d[m][0], q), lerp(d[2][1], d[m][1], q)); }; g.beginPath(); for (let j = 0; j < dye.length; j++) at(j, i); for (let j = dye.length - 1; j >= 0; j--) at(j, i + 1); g.fillStyle = c; g.fill('nonzero'); }
    g.strokeStyle = INK; for (const L of lines){ const big = mod(L.i, 4) === 0; g.lineWidth = (big ? 2.1 : .9) / k; g.globalAlpha = big ? .8 : .55; g.beginPath(); L.p.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); } g.globalAlpha = 1;
    drawKoi(g, TAU * F * t0, X, skin, k, t0); g.restore();
    say(g, narrow ? '尾が折り返すたび、渦が1つ' : '尾が折り返すたびに、渦が1つ離れる', 18, 24, '#24405a', 'rgba(239,230,210,.92)');
  };
}, { still:1.2, label:'真上から見た鯉が泳ぐ。体の波が尾へ走り、尾が折り返すたびに、墨の線が渦に巻かれて左右交互に残る' });
// 背骨に沿って、まっすぐに描いた魚の絵を薄く切って並べる
function drawKoi(g, ph, X, skin, k, t){
  const P = spine(ph), n = P.length - 1, W = skin.width, H = skin.height, N = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy); return [dx / d, dy / d]; };
  g.save(); g.translate(X, 0); const L = [], R = []; for (let i = 0; i <= n; i++){ const s = i / n, [c, d] = N(i), q = HW(s); L.push([P[i][0] - d * q, P[i][1] + c * q]); R.push([P[i][0] + d * q, P[i][1] - c * q]); } const [c0, d0] = N(0), body = [...L.slice(0, 54), ...R.slice(0, 54).reverse()];
  const fin = (i, e, len, wid, sweep, col) => { const [c, d] = N(i), q = HW(i / n) * .8, x = P[i][0] - d * q * e, y = P[i][1] + c * q * e, a = Math.atan2(d, c) + e * (PI - sweep); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -.012); g.bezierCurveTo(len * .4, -wid * .9, len, -wid * .7, len, 0); g.bezierCurveTo(len * .92, wid * .6, len * .35, wid * .6, 0, .014); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 1.1 / k; g.strokeStyle = 'rgba(36,50,70,.7)'; g.stroke(); g.lineWidth = .7 / k; g.beginPath(); for (let j = -3; j <= 3; j++){ g.moveTo(.01, 0); g.quadraticCurveTo(len * .5, j * wid * .15, len * (.96 - j * j * .012), j * wid * .17); } g.stroke(); g.restore(); };
  g.save(); g.translate(-.02, .035); smooth(g, body, true); g.fillStyle = 'rgba(36,50,70,.2)'; g.fill(); g.restore(); const beat = Math.sin(t * 2.2) * .12; for (const e of [-1, 1]){ fin(16, e, .15, .085, .95 + beat * e, 'rgba(252,246,232,.86)'); fin(35, e, .085, .05, .7, 'rgba(250,240,224,.86)'); }
  // 尾びれ：上から見ると薄い膜。根元より先が遅れてしなる
  const T = [...L.slice(50), ...R.slice(50).reverse()]; for (const e of [-1, 0, 1]){ const q = []; for (let i = 50; i <= n; i++){ const s = (i - 50) / (n - 50), [c, d] = N(i), v = e * .05 * Math.pow(s, .8) - Math.cos(ph - TAU * i / n) * .035 * s * s; q.push([P[i][0] - d * v, P[i][1] + c * v]); } const back = []; for (let i = n; i >= 50; i--){ const [c, d] = N(i); back.push([P[i][0] - d * .004, P[i][1] + c * .004]); } g.beginPath(); smooth(g, [...q, ...back], true); g.fillStyle = e ? 'rgba(250,238,220,.8)' : 'rgba(214,72,38,.75)'; g.fill(); g.lineWidth = 1 / k; g.strokeStyle = 'rgba(36,50,70,.65)'; g.stroke(); }
  g.save(); smooth(g, body, true); g.clip(); for (let i = 0; i < 54; i++){ const a = P[i], b = P[i + 1], an = Math.atan2(a[1] - b[1], a[0] - b[0]), l = Math.hypot(a[0] - b[0], a[1] - b[1]), q = HW((i + .5) / n); g.save(); g.translate(a[0], a[1]); g.rotate(an); g.scale(-1, 1); g.drawImage(skin, i / n * W, 0, W / n + 2, H, -.0015, -q * 1.02, l * 1.22, q * 2.04); g.restore(); } g.restore();
  smooth(g, body, true); g.lineWidth = 1.8 / k; g.strokeStyle = '#2a3444'; g.stroke();
  // 背びれと、ひげ
  const D = []; for (let i = 19; i <= 40; i++){ const s = (i - 19) / 21, [c, d] = N(i), v = Math.sin(PI * Math.pow(s, .6)) * .02 * -Math.cos(ph - TAU * i / n - .5); D.push([P[i][0] - d * v, P[i][1] + c * v]); } g.beginPath(); for (let i = 19; i <= 40; i++) i > 19 ? g.lineTo(P[i][0], P[i][1]) : g.moveTo(P[i][0], P[i][1]); D.reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fillStyle = 'rgba(250,240,224,.9)'; g.fill(); g.lineWidth = 1.2 / k; g.strokeStyle = '#2a3444'; g.stroke();
  for (const e of [-1, 1]){ g.beginPath(); g.moveTo(-.005, e * .018); g.quadraticCurveTo(.03, e * .05, .005, e * .075); g.lineWidth = 1.4 / k; g.stroke(); const x = P[5][0], y = P[5][1]; g.beginPath(); g.ellipse(x + .012, y + e * .055, .013, .0085, e * .3, 0, TAU); g.fillStyle = '#1b2230'; g.fill(); g.beginPath(); g.arc(x + .016, y + e * .054, .003, 0, TAU); g.fillStyle = '#fff'; g.fill(); }
  g.restore();
}
/* ---------- 2. マンタ：付け根が先、先端と後ろのふちが遅れる翼（3D） ---------- */
// 水ごしの光の網目を、材質に足す
const caustic = (mat, U, amt) => { mat.onBeforeCompile = (s) => { s.uniforms.uT = U.t; s.uniforms.uOff = U.off; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform float uT; uniform float uOff;\nfloat net(vec2 p, float t){ p += .55 * vec2(sin(p.y * 1.3 + t), sin(p.x * 1.1 - t * .8)); p += .35 * vec2(sin(p.y * 2.7 - t * 1.3), sin(p.x * 2.3 + t)); float a = abs(sin(p.x * 1.6 + sin(p.y * .9)) + sin(p.y * 1.7 - sin(p.x * .8))) * .5; return pow(1. - a, 7.); }')
    .replace('#include <opaque_fragment>', `vec2 cq = (vW.xz + vec2(uOff, vW.y * .5)) * 1.9; float cc = net(cq, uT) + .5 * net(cq * 1.7 + 4., uT * 1.2); outgoingLight *= 1. + ${amt.toFixed(2)} * (cc - .22) * smoothstep(-.1, .5, normalize(vNormal).y + .35);\n#include <opaque_fragment>`); }; };
items.manta = (el) => MX.view3(el, (S) => {
  const { T } = S, narrow = S.asp < 1.2, F = .42, SPD = 1.05, W0 = TAU * F, U = { t:{ value:0 }, off:{ value:0 } };
  // 砂：進む向きにくり返す波の模様
  const PX = 12, gx = 90, gz = 70, geo = new T.PlaneGeometry(PX * 3, 26, gx * 2, gz); geo.rotateX(-PI / 2); { const p = geo.attributes.position, c = new Float32Array(p.count * 3), A = hex('#dcc393').map(v => (v / 255) ** 2.2), B = hex('#b8955f').map(v => (v / 255) ** 2.2); for (let i = 0; i < p.count; i++){ const x = p.getX(i), z = p.getZ(i), a = x / PX * TAU, C = Math.cos(a) * 1.6, D = Math.sin(a) * 1.6, n = noise(C, D + z * .35, z * .2), r = Math.sin(a * 13 + n * 5 + z * 1.4) * .5 + .5, y = n * .32 + r * .045; p.setY(i, y); c.set(mix(B, A, clamp(.35 + r * .5 + n * .5)), i * 3); } geo.setAttribute('color', new T.BufferAttribute(c, 3)); geo.computeVertexNormals(); }
  const sandM = new T.MeshStandardMaterial({ vertexColors:true, roughness:1 }); caustic(sandM, U, .62); const sand = S.add(geo, sandM); sand.castShadow = false; sand.position.y = -.35;
  S.scene.fog = new T.Fog('#7fc4b8', 5, 13);
  // 体：左右に長い1枚の皮。横 NS × 前後をひと回り NC
  const NS = 84, NC = 44, n = (NS + 1) * NC, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [], SPAN = 1.2, rest = [];
  const LE = (s) => .47 - .1 * s * s - .8 * Math.pow(s, 2.7) + .07 * Math.exp(-(((s - .2) / .11) ** 2)), TE = (s) => -.5 + .24 * Math.pow(s, .8) - .26 * Math.pow(s, 2.4) - .02 * Math.exp(-((s / .1) ** 2)), THK = (s) => .15 * Math.exp(-((s / .3) ** 2)) + .036 * (1 - s) + .012 * (1 - .6 * s);
  for (let i = 0; i <= NS; i++){ const u = i / NS * 2 - 1, su = Math.sign(u) * (1 - Math.pow(1 - Math.abs(u), 1.25)), s = Math.abs(su), b = TE(s), a = lerp(LE(s), b + .012, Math.pow(inv(.72, 1, s), 1.8)); for (let j = 0; j < NC; j++){ const q = j / NC * TAU, c = .5 - .5 * Math.cos(q), up = Math.sin(q), th = THK(s) * Math.pow(Math.sin(PI * Math.pow(clamp(c), .62)), .85) * (up > 0 ? .62 : .42); rest.push({ su, s, c, x:lerp(a, b, c), h:Math.sign(up) * th, up });
      // 背は黒、肩に白い帯。腹は白く、ふちだけ灰色
      const k = (i * NC + j) * 3, top = up > .001, mk = clamp((.16 - Math.abs(c - .3 - s * .42 - .05 * noise(s * 6, 4))) * 7) * clamp((s - .16) * 14) * clamp((.62 - s) * 7), edge = clamp((s - .72) * 3 + Math.pow(c, 6) * .8), C = top ? mix([.012, .02, .026], [.78, .82, .8], mk * .9) : mix([.82, .84, .8], [.13, .16, .17], edge); col.set(C, k); } }
  for (let i = 0; i < NS; i++) for (let j = 0; j < NC; j++){ const a = i * NC + j, b = i * NC + (j + 1) % NC, c = a + NC, d = b + NC; idx.push(a, b, c, b, d, c); }
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(pos, 3)); bg.setAttribute('color', new T.BufferAttribute(col, 3)); bg.setIndex(idx); const skinM = new T.MeshStandardMaterial({ vertexColors:true, roughness:.42, side:T.DoubleSide }); caustic(skinM, U, .7); const me = S.group(), body = S.add(bg, skinM, me); body.frustumCulled = false; body.receiveShadow = false;
  // 翼の形：付け根から先へ、曲がる角度を足していく。先ほど、後ろのふちほど、同じ動きが遅れて来る
  const bend = (s, x, t) => { const n = 14, d = s * SPAN / n; let y = 0, z = 0; for (let i = 0; i < n; i++){ const q = (i + .5) / n * s, a = .1 + (.2 + .74 * q) * Math.sin(W0 * t - 1.5 * q - 1.5 * (.47 - x) * (.5 + .7 * q)) * inv(0, .12, q); y += Math.sin(a) * d; z += Math.cos(a) * d; } return [y, z]; };
  // 計算の回数を減らすため、前後5か所だけ計算して間をつなぐ
  const CC = [0, .25, .5, .75, 1], shape = (t) => { for (let i = 0; i <= NS; i++){ const r0 = rest[i * NC], g = Math.sign(r0.su) || 1, X = CC.map(c => lerp(rest[i * NC].x, rest[i * NC + NC / 2].x, c)), B = X.map(x => bend(r0.s, x, t)), E = X.map(x => bend(r0.s + .02, x, t)); for (let j = 0; j < NC; j++){ const r = rest[i * NC + j], q = r.c * 4, m = Math.min(3, Math.floor(q)), f = q - m, y = lerp(B[m][0], B[m + 1][0], f), z = lerp(B[m][1], B[m + 1][1], f), dy = lerp(E[m][0], E[m + 1][0], f) - y, dz = lerp(E[m][1], E[m + 1][1], f) - z, L = Math.hypot(dy, dz) || 1, k = (i * NC + j) * 3; pos[k] = r.x; pos[k + 1] = y + dz / L * r.h; pos[k + 2] = g * (z - dy / L * r.h); } } bg.attributes.position.needsUpdate = true; bg.computeVertexNormals(); };
  // 頭の前のひれ（2枚）・目・しっぽ
  const dark = new T.MeshStandardMaterial({ color:'#14191c', roughness:.45, side:T.DoubleSide }); for (const e of [-1, 1]){ const c = new T.CatmullRomCurve3([[.4, .005, .2], [.52, .0, .205], [.63, -.02, .185], [.7, -.05, .15]].map(p => new T.Vector3(p[0], p[1], p[2] * e))), g = new T.TubeGeometry(c, 20, .042, 10); { const p = g.attributes.position, R = c.getPointAt.bind(c); for (let i = 0; i <= 20; i++){ const o = R(i / 20), k = [1, 1.1][0] * (1 - .75 * (i / 20) ** 3); for (let j = 0; j <= 10; j++){ const m = i * 11 + j; p.setXYZ(m, o.x + (p.getX(m) - o.x) * k, o.y + (p.getY(m) - o.y) * k * 1.25, o.z + (p.getZ(m) - o.z) * k * .4); } } g.computeVertexNormals(); } S.add(g, dark, me); const y = S.add(new T.SphereGeometry(.024, 16, 12), S.mat('#07090a', .12), me); y.position.set(.37, .012, .245 * e); }
  const TN = 26, tl = [...Array(TN)].map((_, i) => new T.Vector3(-.48 - i * .042, 0, 0)), tg = new T.BufferGeometry(), tp = new Float32Array((TN) * 6 * 3), ti = []; for (let i = 0; i < TN - 1; i++) for (let j = 0; j < 6; j++){ const a = i * 6 + j, b = i * 6 + (j + 1) % 6; ti.push(a, b, a + 6, b, b + 6, a + 6); } tg.setAttribute('position', new T.BufferAttribute(tp, 3)); tg.setIndex(ti); const tail = S.add(tg, dark, me); tail.frustumCulled = false;
  // 翼の先が通った道（白い帯）
  const RN = 110, rib = [[1, 1, .016], [1, .68, .009], [1, .36, .006], [-1, 1, .016]].map(([e, at, rw]) => { const g = new T.BufferGeometry(), p = new Float32Array(RN * 6), a = new Float32Array(RN * 2), ix = []; for (let i = 0; i < RN; i++){ a[i * 2] = a[i * 2 + 1] = Math.pow(1 - i / RN, 1.4) * inv(0, 6, i); if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('a', new T.BufferAttribute(a, 1)); g.setIndex(ix); const m = new T.Mesh(g, new T.ShaderMaterial({ transparent:true, depthWrite:false, side:T.DoubleSide, vertexShader:'attribute float a; varying float v; void main(){ v = a; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:'varying float v; void main(){ gl_FragColor = vec4(.87, .25, .13, v * .9); }' })); m.frustumCulled = false; S.scene.add(m); return { e, p, g, at, rw }; });
  if (narrow){ S.cam.fov = 47; S.cam.updateProjectionMatrix(); S.cam.position.set(1.55, 3.6, 1.85); S.controls.target.set(-.42, .42, .16); S.controls.update(); }
  const heave = (t) => -.1 * Math.sin(W0 * t - .55), pitch = (t) => .07 * Math.sin(W0 * t + .7), Y = 1.05;
  S.frame = (dt, t) => {
    U.t.value = t * .9; U.off.value = -mod(t * SPD, 1e4); sand.position.x = -mod(t * SPD, PX) + PX * .5; shape(t); me.position.y = Y + heave(t); me.rotation.z = pitch(t);
    for (let i = 0; i < TN; i++){ const d = i / TN, y = .07 * d * Math.sin(W0 * t - 1.2 - d * 2.4) * 2 - .02, z = .05 * d * Math.sin(t * .9 - d * 2), r = .016 * (1 - d) + .0025; for (let j = 0; j < 6; j++){ const a = j / 6 * TAU; tp.set([-.47 - d * 1.05, y + Math.cos(a) * r, z + Math.sin(a) * r], (i * 6 + j) * 3); } } tg.attributes.position.needsUpdate = true; tg.computeVertexNormals();
    for (const { e, p, g, at, rw } of rib){ for (let i = 0; i < RN; i++){ const q = i / 60 * 1.15, [y, z] = bend(at, TE(at), t - q), x = TE(at) - q * SPD, Z = e * z, H = Y + heave(t - q) + y; p.set([x, H, Z - rw, x, H, Z + rw], i * 6); } g.attributes.position.needsUpdate = true; }
  };
}, { cam:[2.2, 2.9, 1.95], target:[-.3, .8, .05], fov:32, fit:1.55, sun:3.1, sunAt:[-1.4, 8, -.6], sunColor:0xfffbe8, shadow:3.2, env:.6, bg:'#7fc4b8', still:1.55, label:'マンタが砂の上を進む。左右のひれが、付け根から先へ、前から後ろへと遅れてしなりながら羽ばたく' });
/*NEXT*/

TABS.push({ id:'swim', label:'泳ぐ', title:'泳ぐ：水を後ろへ送る、体の使い方', lead:'x', sections:[
{ title:'a', layout:'cards lg', items:[
{ name:'鯉の体の波と、墨流しの渦', en:'Koi Body Wave & Vortex Street', wide:true, h:390, init:items.koi, tags:['2D'], desc:'x', recipe:[], reduce:'x', prompt:'x', code:'x' },
{ name:'マンタの、遅れてしなる翼', en:'Manta Wing', wide:true, h:400, init:items.manta, tags:['3D'], desc:'x', recipe:[], reduce:'x', prompt:'x', code:'x' },
] } ] });
})();
