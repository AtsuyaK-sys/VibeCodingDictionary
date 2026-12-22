/* 機械の動き表現集 — 乗り物。荷重の移動・ばね・慣性の遅れを、しくみから計算して見せる */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, Spring, rng, noise, ik2, Verlet } = MX;
const items = {};
// 2D の下ごしらえ
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const line = (g, pts, close) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); };
const FONT = '"Noto Sans JP", system-ui, sans-serif';
// 3D の下ごしらえ：板（押し出し）・2点の間の棒・湯気や煙のやわらかい絵
const slab = (S, pts, d, mat, p, bev = .02, holes = []) => { const { T } = S, mk = (a, C) => { const s = new C(); a.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; }, s = mk(pts, T.Shape); holes.forEach(q => s.holes.push(mk(q, T.Path))); const g = new T.ExtrudeGeometry(s, { depth:d, bevelEnabled:bev > 0, bevelSize:bev, bevelThickness:bev, bevelSegments:2, curveSegments:20 }); g.translate(0, 0, -d / 2); return S.add(g, mat, p); };
const rod = (S, len, wa, wb, d, mat, r1, r2, p) => { // 両端に軸の輪が付いた、中ほどのへこんだ棒。原点から +x へ
  const g = S.group(p); slab(S, [[0, -wa / 2], [len, -wb / 2], [len, wb / 2], [0, wa / 2]], d, mat, g, .012); for (const [x, r] of [[0, r1], [len, r2]]){ const c = S.cyl(r, d * 1.55, mat, 28, g); c.rotation.x = Math.PI / 2; c.position.x = x; const e = S.cyl(r * .5, d * 2.1, S.mat('#caa24c', .3, .9), 20, g); e.rotation.x = Math.PI / 2; e.position.x = x; } return g; };
const puffTex = (T, seed = 1) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = rng(seed); for (let i = 0; i < 46; i++){ const a = r() * TAU, d = Math.sqrt(r()) * 34, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, R = 13 + r() * 15, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(255,255,255,.2)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); } g.globalCompositeOperation = 'source-atop'; const l = g.createLinearGradient(20, 10, 100, 120); l.addColorStop(0, 'rgba(255,255,255,1)'); l.addColorStop(.55, 'rgba(236,232,228,1)'); l.addColorStop(1, 'rgba(150,160,172,1)'); g.fillStyle = l; g.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };

/* ---------- 1. でこぼこ道のサスペンション ---------- */
const ROAD = 27, roadRaw = (x) => { x = mod(x, ROAD);
  let y = 0; const hump = (c, w, a) => { const d = (x - c) / w; if (Math.abs(d) < 1) y += a * (.5 + .5 * Math.cos(Math.PI * d)); };
  hump(4.5, .75, .2); hump(9.2, .5, .13); hump(18.6, .55, -.15); hump(22.6, .32, .1); hump(23.7, .32, .1);
  if (x > 12 && x < 15.6) y += .045 * (1 - Math.cos((x - 12) / 3.6 * 5 * TAU)) * .8; return y; };
items.bump = (el) => {
  const R = .37, a = 1.24, V = 4.1, w1 = TAU * 1.2, ks = w1 * w1, mu = .1, kt = mu * (TAU * 11.5) ** 2 - ks, Z = [.08, .3, .85];
  // タイヤは円なので、路面のとがりを丸めて受ける
  const contact = (x) => { let m = -9; for (let d = -.3; d <= .301; d += .06) m = Math.max(m, roadRaw(x + d) + Math.sqrt(R * R - d * d) - R); return m; };
  let st; const stop = MX.view2(el, (S) => {
    const { g, w, h } = S, k = Math.min(h / 2.98, w / 4.75), gy = h * .84, cx = w > 600 ? w * .64 : w * .53;
    let X = 0, z = 0, vz = 0, th = 0, vth = 0; const u = [{ z:0, v:0 }, { z:0, v:0 }], tr = [], ant = new Spring(0, 1.7, .12), head = new Spring(0, 1.6, .3), bag = new Spring(0, 2.6, .22);
    S.sim = (dt) => {
      const n = 20, H = dt / n, c = 2 * Z[st.d] * w1; X += V * dt;
      const hs = [contact(X + a), contact(X - a)]; let az = 0;
      for (let i = 0; i < n; i++){ const F = [0, 1].map(j => { const s = j ? -a : a, q = u[j], bz = z + s * th, bv = vz + s * vth, f = ks * (q.z - bz) + c * (q.v - bv), t = Math.max(-(1 + mu) * 9.8, kt * (hs[j] - q.z)); q.v += (t - f) / mu * H - q.v * .8 * H; return f; });
        az = (F[0] + F[1]) / 2; vz += az * H; vth += (F[0] - F[1]) * a / (2 * 1.35) * H; z += vz * H; th += vth * H; u.forEach(q => q.z += q.v * H); }
      ant.to = -vth * .22 - .1; ant.step(dt); head.to = -az * .006; head.step(dt); bag.to = -az * .004; bag.step(dt);
      tr.push([X, u[1].z, z - a * th]); if (tr.length > 260) tr.shift();
    };
    const hill = (p, base, amp, f, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= w + 12; i += 12){ const q = (i + X * k * p) / k * f; g.lineTo(i, h * base - amp * h * (.5 + .5 * noise(q, f * 9)) - amp * h * .35 * Math.abs(noise(q * 2.7, f * 5))); } g.lineTo(w, h); g.fill(); };
    const wheel = (x, y) => { g.save(); g.translate(x, y); g.fillStyle = '#23211f'; g.beginPath(); g.arc(0, 0, R * k, 0, TAU); g.fill(); g.rotate(X / R);
      g.strokeStyle = '#4a4540'; g.lineWidth = k * .035; g.setLineDash([k * .05, k * .055]); g.beginPath(); g.arc(0, 0, R * k * .94, 0, TAU); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#efe4cc'; g.beginPath(); g.arc(0, 0, R * k * .6, 0, TAU); g.fill(); g.fillStyle = '#23211f'; for (let i = 0; i < 6; i++){ const A = i / 6 * TAU; g.beginPath(); g.arc(Math.cos(A) * R * k * .4, Math.sin(A) * R * k * .4, R * k * .1, 0, TAU); g.fill(); } g.fillStyle = '#e2502b'; g.beginPath(); g.arc(0, 0, R * k * .17, 0, TAU); g.fill(); g.restore(); };
    S.frame = (dt) => {
      const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#f2d9ae'); sky.addColorStop(.75, '#f8ecd2'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fbf6e6'; g.beginPath(); g.arc(w * .2, h * .3, h * .15, 0, TAU); g.fill();
      hill(.05, .72, .34, .35, '#e9c391'); hill(.14, .8, .3, .5, '#dba36d'); hill(.3, .87, .26, .8, '#c07a4c');
      const wx = (x) => cx + (x - X) * k, wy = (y) => gy - y * k;
      // 路面の断面
      g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= w + 4; i += 4) g.lineTo(i, wy(roadRaw(X + (i - cx) / k))); g.lineTo(w, h); g.closePath(); g.fillStyle = '#5b3a2c'; g.fill(); g.save(); g.clip();
      g.fillStyle = '#7a4f39'; for (let i = Math.floor((X - cx / k) / .45); i < (X + (w - cx) / k) / .45 + 1; i++){ const a1 = noise(i * 7.3), b1 = noise(i * 3.1, 4); g.beginPath(); g.ellipse(wx(i * .45 + a1 * .15), gy + (.3 + .16 * b1) * k, (.09 + .05 * a1) * k, (.05 + .02 * b1) * k, a1, 0, TAU); g.fill(); } g.restore();
      g.strokeStyle = '#2f2420'; g.lineWidth = Math.max(4, k * .06); g.lineJoin = 'round'; g.beginPath(); for (let i = -4; i <= w + 4; i += 4) g.lineTo(i, wy(roadRaw(X + (i - cx) / k)) + g.lineWidth / 2 - 1); g.stroke();
      // 車輪と車体が通った跡
      const trace = (j, y0, col) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = Math.max(2.5, k * .034); g.strokeStyle = col; g.beginPath(); for (let i = 0; i < tr.length; i += 2){ const p = tr[i]; g.lineTo(wx(p[0] - a), wy(y0 + p[j])); } g.stroke(); };
      trace(1, R, '#e2502b'); trace(2, 1.36, '#1f4a52');
      if (w > 600 && tr.length > 60){ g.font = `700 13px ${FONT}`; const q = tr[Math.max(0, tr.length - 52)], tx = wx(q[0] - a); [[1.36 + q[2], '車体が通った跡', '#17383e', -1], [R + q[1], '車輪が通った跡', '#8f2a10', -1]].forEach(([y, s, c]) => { const W = g.measureText(s).width; g.fillStyle = 'rgba(251,246,230,.92)'; rr(g, tx - 7, wy(y) - 34, W + 14, 21, 4); g.fill(); g.fillStyle = c; g.fillText(s, tx, wy(y) - 19); }); }
      // 影
      g.fillStyle = 'rgba(40,22,14,.3)'; for (const s of [a, -a]){ g.beginPath(); g.ellipse(wx(X + s), wy(roadRaw(X + s)) + 3, R * k * clamp(1 - (u[s > 0 ? 0 : 1].z - contact(X + s)) * 3, .3, 1), k * .035, 0, 0, TAU); g.fill(); }
      const hub = u.map((q, j) => [cx + (j ? -a : a) * k, wy(R + q.z)]);
      // 車体（重心を原点に、沈みと傾き）
      g.save(); g.translate(cx, wy(.88 + z)); g.rotate(-th); const m = (v) => v * k;
      const B = () => { g.beginPath(); g.moveTo(m(-1.86), m(.42)); g.lineTo(m(-1.9), m(-.2)); g.quadraticCurveTo(m(-1.9), m(-.98), m(-1.62), m(-.98)); g.lineTo(m(.95), m(-.98)); g.quadraticCurveTo(m(1.2), m(-.98), m(1.34), m(-.7)); g.lineTo(m(1.62), m(-.14)); g.quadraticCurveTo(m(1.9), m(-.08), m(1.92), m(.14)); g.lineTo(m(1.92), m(.42)); for (const s of [a, -a]){ g.lineTo(m(s + .56), m(.42)); g.arc(m(s), m(.36), m(.56), .1, Math.PI - .1, true); g.lineTo(m(s - .56), m(.42)); } g.closePath(); };
      // 屋根の荷物とアンテナ
      g.save(); g.translate(m(-.55), m(-1.0)); g.rotate(bag.x * 2); g.translate(0, m(-bag.x)); g.fillStyle = '#8c3f22'; rr(g, m(-.75), m(-.3), m(.62), m(.28), m(.05)); g.fill(); g.fillStyle = '#e7b34c'; rr(g, m(-.1), m(-.24), m(.5), m(.22), m(.1)); g.fill(); g.fillStyle = '#1f4a52'; rr(g, m(.42), m(-.34), m(.36), m(.32), m(.04)); g.fill(); g.fillStyle = 'rgba(251,246,230,.8)'; g.fillRect(m(-.62), m(-.3), m(.05), m(.28)); g.fillRect(m(-.3), m(-.3), m(.05), m(.28)); g.restore();
      g.strokeStyle = '#2f2420'; g.lineWidth = m(.028); line(g, [[m(-1.5), m(-1.02)], [m(.85), m(-1.02)]]); g.stroke();
      g.lineWidth = m(.018); g.beginPath(); g.moveTo(m(1.12), m(-.86)); g.quadraticCurveTo(m(1.02), m(-1.2), m(.9) + m(ant.x) * 1.6, m(-1.5) + Math.abs(m(ant.x)) * .4); g.stroke(); g.fillStyle = '#e2502b'; g.beginPath(); g.arc(m(.9) + m(ant.x) * 1.6, m(-1.5) + Math.abs(m(ant.x)) * .4, m(.035), 0, TAU); g.fill();
      B(); g.fillStyle = '#2d7274'; g.fill(); g.save(); g.clip(); g.fillStyle = '#f3e8cd'; g.fillRect(m(-2), m(-1.1), m(4), m(.98)); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(m(-2), m(-.99), m(4), m(.05)); g.fillStyle = 'rgba(12,40,42,.28)'; g.fillRect(m(-2), m(.24), m(4), m(.3)); g.fillStyle = '#e2502b'; g.fillRect(m(-2), m(-.14), m(4), m(.05)); g.restore();
      // 窓と乗っている人
      const win = (x, W, p) => { g.save(); g.beginPath(); if (p){ g.moveTo(m(x), m(-.8)); g.lineTo(m(x + W * .52), m(-.8)); g.quadraticCurveTo(m(x + W * .68), m(-.78), m(x + W * .76), m(-.62)); g.lineTo(m(x + W), m(-.22)); g.lineTo(m(x), m(-.22)); g.closePath(); } else g.roundRect(m(x), m(-.8), m(W), m(.58), m(.09)); g.fillStyle = '#16383d'; g.fill(); g.clip(); return () => { g.fillStyle = 'rgba(255,255,255,.13)'; line(g, [[m(x + W * .1), m(-.2)], [m(x + W * .45), m(-.82)], [m(x + W * .7), m(-.82)], [m(x + W * .35), m(-.2)]], 1); g.fill(); g.restore(); }; };
      let e = win(-1.7, .72); g.fillStyle = '#5f8d6a'; for (let i = -2; i < 3; i++){ g.save(); g.translate(m(-1.32), m(-.2)); g.rotate(i * .42 + head.x * 6); g.beginPath(); g.ellipse(0, m(-.24), m(.06), m(.2), 0, 0, TAU); g.fill(); g.restore(); } g.fillStyle = '#e2502b'; g.fillRect(m(-1.45), m(-.32), m(.26), m(.12)); e(); e = win(-.86, .72); e();
      e = win(-.02, 1.52, 1); g.save(); g.translate(m(.5), m(-.2)); g.rotate(-head.x * 1.5); g.translate(0, m(-head.x)); g.fillStyle = '#e7b34c'; rr(g, m(-.22), m(-.2), m(.42), m(.5), m(.12)); g.fill(); g.fillStyle = '#c98a63'; g.beginPath(); g.arc(m(.04), m(-.36), m(.14), 0, TAU); g.fill(); g.fillStyle = '#2f2420'; g.beginPath(); g.arc(m(.01), m(-.4), m(.15), Math.PI * .75, TAU * .98); g.fill(); g.restore(); g.strokeStyle = '#2f2420'; g.lineWidth = m(.035); line(g, [[m(.86), m(-.42)], [m(.98), m(-.16)]]); g.stroke(); e();
      g.strokeStyle = 'rgba(16,48,50,.55)'; g.lineWidth = m(.014); line(g, [[m(-.04), m(-.82)], [m(-.04), m(.36)]]); g.stroke(); line(g, [[m(.72), m(-.1)], [m(.72), m(.05)]]); g.stroke(); g.fillStyle = '#f3e8cd'; rr(g, m(.04), m(.02), m(.17), m(.04), m(.02)); g.fill();
      g.fillStyle = '#fff3c4'; g.beginPath(); g.ellipse(m(1.82), m(.1), m(.07), m(.11), 0, 0, TAU); g.fill(); g.fillStyle = '#c33d1c'; rr(g, m(-1.92), m(-.02), m(.07), m(.24), m(.03)); g.fill(); g.fillStyle = '#efe4cc'; rr(g, m(1.83), m(.28), m(.16), m(.11), m(.04)); g.fill(); rr(g, m(-1.99), m(.28), m(.16), m(.11), m(.04)); g.fill();
      // 奥のタイヤハウス
      for (const s of [a, -a]){ g.fillStyle = '#122e31'; g.beginPath(); g.arc(m(s), m(.36), m(.56), Math.PI, TAU); g.lineTo(m(s + .56), m(.42)); g.lineTo(m(s - .56), m(.42)); g.closePath(); g.fill(); }
      const T2 = g.getTransform(), I = S.dpr, top = [a, -a].map(s => { const p = T2.transformPoint(new DOMPoint(m(s), m(-.16))); return [p.x / I, p.y / I]; }); g.restore();
      hub.forEach(p => wheel(p[0], p[1]));
      // ばねと筒：車軸と車体を結ぶ（この伸び縮みが主役）
      hub.forEach((p, j) => { const q = top[j], dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy); g.save(); g.translate(q[0], q[1]); g.rotate(Math.atan2(dy, dx) - Math.PI / 2); const r = k * .115;
        g.fillStyle = '#d6c9ae'; rr(g, -k * .035, 0, k * .07, L, 3); g.fill(); g.fillStyle = '#2f2420'; rr(g, -k * .06, L * .5, k * .12, L * .46, 3); g.fill();
        const N = 6; g.lineCap = 'round'; for (const [c, W] of [['#5d1705', .075], ['#ff6a3d', .046]]){ g.strokeStyle = c; g.lineWidth = k * W; g.beginPath(); for (let i = 0; i <= N * 2; i++){ const y = L * .05 + (L * .78) * i / (N * 2); g.lineTo((i % 2 ? r : -r), y); } g.stroke(); }
        g.fillStyle = '#efe4cc'; rr(g, -k * .15, -k * .04, k * .3, k * .07, 3); g.fill(); g.beginPath(); g.arc(0, L, k * .05, 0, TAU); g.fill(); g.restore(); });
    };
  }, { still:1.32, label:'でこぼこ道を走る箱形の車。車輪は路面のとおりに跳ね、車体は遅れてゆっくり揺れる' });
  st = MX.panel(el, [['d', '揺れを止める強さ', ['弱い', 'ちょうどよい', '強い'], 1]]);
  return stop;
};

/* ---------- 2. バスの急ブレーキ：つり革・人・みかんが、それぞれの遅れ方をする（SVG） ---------- */
const BUS_A = [[0, 0], [.8, 0], [1.1, 1.7], [3.4, 1.7], [3.7, 0], [6.5, 0], [6.75, -4.4], [7.6, -4.4], [7.66, 0], [11.5, 0]], BUS_T = 11.5;
items.bus = (el) => MX.view2(el, (S) => {
  const { w, h } = S, VW = w > 600 ? 1000 : 500, VH = VW * h / w, vx = w > 600 ? 0 : 478, fl = 286, r0 = rng(7);
  const city = (n, W, lo, hi, col, lit) => { let s = '', x = 0; while (x < W){ const b = 46 + r0() * 80, t = lo + r0() * (hi - lo); s += `<rect x="${x}" y="${340 - t}" width="${b + 1}" height="${t}" fill="${col}"/>`; if (r0() > .6) s += `<rect x="${x + b * .4}" y="${340 - t - 16}" width="4" height="18" fill="${col}"/>`; if (lit) for (let j = 14; j < t - 40; j += 19) for (let i = 10; i < b - 14; i += 17) if (r0() > .7) s += `<rect x="${x + i}" y="${340 - t + j}" width="7" height="10" fill="${lit}"/>`; x += b; } return `<g data-c="${n}"><g>${s}</g><g transform="translate(${W} 0)">${s}</g></g>`; };
  const pane = [150, 262, 374, 486, 598].map(x => `<rect x="${x}" y="104" width="100" height="92" rx="9"/>`).join('');
  const P = [ { x:258, c:'#c8472f', l:'#2b3a4a', s:'#e8b08c', k:'#2a211d', H:1, hz:.8, z:.34, st:2 }, { x:372, c:'#2f6d62', l:'#4c3b32', s:'#b97a55', k:'#1d1815', H:.93, hz:.92, z:.3, st:4, bag:'#e3a32b' }, { x:486, c:'#36567a', l:'#23272e', s:'#f0c3a0', k:'#6b4527', H:1.05, hz:.74, z:.36, st:6 }, { x:600, c:'#d98a2b', l:'#3d4a3b', s:'#8c5a3c', k:'#15110f', H:.97, hz:.86, z:.3, st:8, bag:'#f4ead2' } ];
  P.forEach(p => { p.a = new Spring(0, p.hz, p.z); p.b = new Spring(0, p.hz * 1.9, .3); p.g = 0; p.gv = 0; });
  const ST = [...Array(10)].map((_, i) => ({ x:176 + i * 57, a:0, v:0, L:.42 * (1 + (r0() - .5) * .12), held:P.find(p => p.st === i + 0) }));
  S.box.insertAdjacentHTML('beforeend', `<svg class="mx-m-vehicle-bus" viewBox="${vx} ${352 - VH} ${VW} ${VH}" aria-hidden="true"><defs>
    <linearGradient id="mvb-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#20344b"/><stop offset=".62" stop-color="#4d6f86"/><stop offset="1" stop-color="#e2a98a"/></linearGradient><linearGradient id="mvb-i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c6"/><stop offset="1" stop-color="#f3cf8e"/></linearGradient>
    <linearGradient id="mvb-h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffeeb0" stop-opacity=".75"/><stop offset="1" stop-color="#ffeeb0" stop-opacity="0"/></linearGradient><clipPath id="mvb-p">${pane}<path d="M716 104h84q20 0 26 18l22 74H716z"/></clipPath><clipPath id="mvb-r"><path d="M126 76q0-8 8-8H812q22 0 28 20l30 118v94H126z"/></clipPath></defs>
    <rect x="-20" y="-700" width="1060" height="1060" fill="url(#mvb-s)"/><circle cx="884" cy="-96" r="34" fill="#f6e3b4"/><g fill="#7d98a8" opacity=".5"><rect x="560" y="-40" width="210" height="13" rx="6.5"/><rect x="620" y="-58" width="120" height="13" rx="6.5"/><rect x="800" y="-150" width="150" height="11" rx="5.5"/><rect x="500" y="-130" width="110" height="11" rx="5.5"/></g>${city('a', 1500, 90, 210, '#36566d')}${city('b', 1500, 50, 160, '#263f55', '#f2c877')}
    <g data-c="l">${[0, 1, 2, 3].map(i => `<g transform="translate(${i * 620} 0)"><path d="M0 340V60q0-22 22-22h26" fill="none" stroke="#152636" stroke-width="7"/><rect x="40" y="33" width="42" height="10" rx="5" fill="#ffe9ad"/><path d="M44 43h34l70 300H-30z" fill="#ffe9ad" opacity=".07"/></g>`).join('')}</g>
    <rect x="-20" y="334" width="1060" height="30" fill="#17222d"/><g data-c="r">${[...Array(12)].map((_, i) => `<rect x="${i * 180}" y="345" width="96" height="4" fill="#d8cbaa" opacity=".6"/>`).join('')}</g><ellipse cx="495" cy="338" rx="452" ry="8" fill="#0b1219" opacity=".7"/>
    <g data-b><path d="M936 276L1200 246V352H1000Z" fill="url(#mvb-h)"/>
      <path d="M62 78q0-34 34-34H822q44 0 56 42l44 150q6 18 6 40v24q0 14-14 14H76q-14 0-14-14z" fill="#e3a32b"/><path d="M62 78q0-34 34-34H822q44 0 56 42l2 8H62z" fill="#f4ead2"/><g stroke="#b97c14" stroke-width="4" stroke-linecap="round">${[0, 1, 2, 3].map(i => `<path d="M84 ${206 + i * 11}h26"/>`).join('')}</g><path d="M76 96h34v66H76z" fill="#2d4a61" stroke="#f4ead2" stroke-width="4" stroke-linejoin="round"/><g data-tail><rect x="58" y="226" width="13" height="42" rx="4"/></g>
      <g clip-path="url(#mvb-r)"><rect x="120" y="60" width="760" height="246" fill="url(#mvb-i)"/><g clip-path="url(#mvb-p)"><rect x="140" y="100" width="720" height="100" fill="#3c5b72"/><g data-c="w">${[0, 1, 2, 3].map(i => `<g transform="translate(${i * 620} 0)"><rect x="0" y="60" width="9" height="200" fill="#152636"/><circle cx="60" cy="122" r="11" fill="#ffe9ad"/><rect x="190" y="128" width="130" height="90" fill="#263f55"/><rect x="210" y="142" width="12" height="17" fill="#f2c877"/><rect x="250" y="142" width="12" height="17" fill="#f2c877"/><rect x="380" y="112" width="96" height="100" fill="#2d4a61"/></g>`).join('')}</g></g>
        <g fill="none" stroke="#c9974e" stroke-width="4">${pane}</g><rect x="120" y="212" width="760" height="${fl - 212}" fill="#dba95f"/><rect x="120" y="${fl}" width="760" height="20" fill="#7c5a36"/><rect x="126" y="74" width="700" height="5" rx="2.5" fill="#a86f2a"/>
        ${[306, 540, 706].map(x => `<rect x="${x}" y="60" width="6" height="${fl - 60}" fill="#c33d22"/>`).join('')}
        <g data-seat><path d="M128 ${fl}v-62q0-40 14-40t16 40v26h44q8 0 8 10v26z" fill="#2f6d62"/><path d="M760 ${fl}v-26h42v-58q2-14 12-14t12 14v84z" fill="#2b3a4a" transform="translate(1590 0) scale(-1 1)"/></g><g data-dr></g><g data-ps></g>
        <g data-org><circle r="12" fill="#ef7d22"/><path d="M-7-6a9 9 0 0 1 8-3" stroke="#ffc07a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M0-12l5-5" stroke="#4d7a3a" stroke-width="4" stroke-linecap="round"/></g></g>
      <path d="M62 ${fl + 8}H924v2q2 24-10 24H76q-14 0-14-14z" fill="#c98717"/><rect x="62" y="${fl + 4}" width="864" height="6" fill="#f4ead2"/><rect x="908" y="256" width="20" height="18" rx="7" fill="#fff6d2"/>
      ${[216, 736].map(x => `<path d="M${x - 50} 322a50 46 0 0 1 100 0z" fill="#23190d"/>`).join('')}</g>
    ${[216, 736].map(x => `<g transform="translate(${x} 307)"><circle r="33" fill="#14181c"/><g data-w><circle r="19" fill="#d9d3c3"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${12 * Math.cos(i * TAU / 5)}" cy="${12 * Math.sin(i * TAU / 5)}" r="3.2" fill="#14181c"/>`).join('')}<circle r="5" fill="#c33d22"/></g></g>`).join('')}</svg>`);
  const q = (s) => S.box.querySelector(s), qa = (s) => [...S.box.querySelectorAll(s)], bg = Object.fromEntries('ablrw'.split('').map(c => [c, q(`[data-c=${c}]`)]));
  const NS = 'http://www.w3.org/2000/svg', mk = (p, t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; }, ps = q('[data-ps]'), limb = (c, W) => ({ fill:'none', stroke:c, 'stroke-width':W, 'stroke-linecap':'round', 'stroke-linejoin':'round' });
  ST.forEach(s => { s.b = mk(ps, 'path', limb('#fffaf0', 6)); s.r = mk(ps, 'circle', { r:10, fill:'none', stroke:'#c33d22', 'stroke-width':5.5 }); });
  P.forEach(p => { if (p.bag) p.gb = mk(ps, 'g', {}); if (p.gb) p.gb.innerHTML = `<path d="M-9 26Q-9 0 0 0T9 26" fill="none" stroke="#5a4630" stroke-width="3"/><path d="M-19 24h38l4 38h-46z" fill="${p.bag}"/>`; p.e = { l1:mk(ps, 'path', limb(p.l, 17)), l2:mk(ps, 'path', limb(p.l, 17)), a2:mk(ps, 'path', limb(p.c, 12)), t:mk(ps, 'path', limb(p.c, 38)), n:mk(ps, 'path', limb(p.s, 11)), h:mk(ps, 'g', {}), a1:mk(ps, 'path', limb('#0002', 15)), a:mk(ps, 'path', limb(p.c, 12)), d:mk(ps, 'circle', { r:7, fill:p.s }) }; p.e.h.innerHTML = `<circle r="17" fill="${p.s}"/><path d="M-18 3a18 18 0 0 1 33-13q-8 5-17 4-3 12-9 13-6 0-7-4z" fill="${p.k}"/>`; });
  const dr = q('[data-dr]'); dr.innerHTML = `<g data-drv><path d="M790 252v-34" stroke="#36567a" stroke-width="34" stroke-linecap="round"/><path d="M796 218l38 14" stroke="#36567a" stroke-width="11" stroke-linecap="round"/><circle cx="794" cy="172" r="17" fill="#e8b08c"/><path d="M775 168q2-18 22-18 14 0 17 11l9 3-1 4z" fill="#23272e"/></g><path d="M786 262h34l12 24" fill="none" stroke="#23272e" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M828 214l18 40" stroke="#23272e" stroke-width="6" stroke-linecap="round"/>`;
  const drv = q('[data-drv]'), seated = mk(q('[data-seat]'), 'g', {}); seated.innerHTML = `<path d="M174 246h38l4 36" ${'fill="none" stroke="#5a4630" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"'}/><g data-sit><path d="M172 240v-34" stroke="#8a5a7a" stroke-width="36" stroke-linecap="round"/><circle cx="177" cy="164" r="17" fill="#f0c3a0"/><path d="M160 168q-4-24 18-24 18 0 18 14-16 4-20 2-2 14-16 8z" fill="#e9e3d8"/></g>`;
  const sit = q('[data-sit]'), pit = new Spring(0, 1.15, .24), dv = new Spring(0, 1.3, .4), sv = new Spring(0, 1.1, .4); let X = 0, V = 0, A = 0, ox = 430, ov = 0, oa = 0;
  S.sim = (dt, t) => {
    const u = t % BUS_T; A = track(BUS_A, u, ease.linear); V = Math.max(0, V + A * dt); if (u < .5 || u > 7.8) V = 0; X += V * dt;
    pit.to = A * .0085; pit.step(dt); dv.to = -A * .03; dv.step(dt); sv.to = -A * .03; sv.step(dt);
    for (const s of ST){ for (let i = 0; i < 4; i++){ const H = dt / 4; s.v += (-(9.8 * Math.sin(s.a) + A * Math.cos(s.a)) / s.L - .75 * s.v) * H; s.a += s.v * H; } }
    for (const p of P){ p.a.to = -A * .058; p.a.step(dt); p.b.to = -A * .035 - p.a.v * .05; p.b.step(dt); const L = .5; p.gv += (-(9.8 * Math.sin(p.g) + (A + p.a.v * .2) * Math.cos(p.g)) / L - 1.1 * p.gv) * dt; p.g += p.gv * dt; }
    // みかん：床の上で取り残される。転がりの抵抗と、端での小さなはね返り
    ov += -A * 100 * .72 * dt; const f = 26 * dt; ov = Math.abs(ov) < f ? 0 : ov - Math.sign(ov) * f; ox += ov * dt; if (ox < 222){ ox = 222; ov *= -.35; } if (ox > 748){ ox = 748; ov *= -.35; } oa = ox / 12 * 180 / Math.PI;
  };
  const f1 = (v) => v.toFixed(1), M = (...p) => 'M' + p.map(a => f1(a[0]) + ' ' + f1(a[1])).join('L');
  S.frame = () => {
    const sh = X * 100; bg.a.setAttribute('transform', `translate(${f1(-mod(sh * .12, 1500))} 0)`); bg.b.setAttribute('transform', `translate(${f1(-mod(sh * .3, 1500))} 0)`); bg.l.setAttribute('transform', `translate(${f1(-mod(sh, 620) - 100)} 0)`); bg.w.setAttribute('transform', `translate(${f1(-mod(sh, 620))} 0)`); bg.r.setAttribute('transform', `translate(${f1(-mod(sh, 180) - 100)} 0)`);
    q('[data-b]').setAttribute('transform', `rotate(${(-pit.x * 180 / Math.PI).toFixed(2)} 476 316) translate(0 ${f1(Math.abs(pit.x) * 60)})`); q('[data-tail]').setAttribute('fill', A < -.5 ? '#ff3b20' : '#8c2a18'); qa('[data-w]').forEach(e => e.setAttribute('transform', `rotate(${f1(mod(sh / 33 * 180 / Math.PI, 360))})`));
    drv.setAttribute('transform', `rotate(${(dv.x * 57).toFixed(1)} 790 262)`); sit.setAttribute('transform', `rotate(${(sv.x * 57).toFixed(1)} 172 250)`);
    q('[data-org]').setAttribute('transform', `translate(${f1(ox)} ${fl - 12}) rotate(${f1(oa)})`);
    for (const p of P){ const a = p.a.x, b = a + p.b.x, HH = p.H, lift = Math.max(0, a - .16) * 60, hip = [p.x + Math.sin(a) * 68 * HH, fl - 6 - Math.cos(a) * 68 * HH], ch = [hip[0] + Math.sin(b) * 38 * HH, hip[1] - Math.cos(b) * 38 * HH], hd = [ch[0] + Math.sin(b * 1.25) * 36, ch[1] - Math.cos(b * 1.25) * 36], sho = [ch[0] + 5, ch[1] - 2], s = ST[p.st];
      // つり革を持つ手：腕は届く範囲で伸び、つり革のほうが引かれる
      let rx = s.x + Math.sin(s.a) * 42, ry = 79 + Math.cos(s.a) * 42; const dx = clamp((sho[0] + 24 - s.x) * .85, -30, 36); rx = s.x + dx; ry = 79 + Math.sqrt(42 * 42 - dx * dx); s.hx = rx; s.hy = ry; const k = ik2(sho[0], sho[1], rx - 3, ry + 13, 33, 33, 1), e = p.e;
      e.l1.setAttribute('d', M(hip, [(hip[0] + p.x - 15) / 2 + 4 + a * 14, (hip[1] + fl - 6) / 2], [p.x - 15, fl - 8 - lift])); e.l2.setAttribute('d', M(hip, [(hip[0] + p.x + 14) / 2 + 5, (hip[1] + fl - 6) / 2], [p.x + 14, fl - 8])); e.t.setAttribute('d', M([hip[0], hip[1] - 8], ch)); e.n.setAttribute('d', M(ch, hd)); e.h.setAttribute('transform', `translate(${f1(hd[0])} ${f1(hd[1])}) rotate(${f1(b * 38)})`);
      const hand = [sho[0] - 10 + Math.sin(p.g) * 30, sho[1] + 58]; e.a2.setAttribute('d', M([sho[0] - 6, sho[1]], [sho[0] - 14, sho[1] + 30], hand)); if (p.gb) p.gb.setAttribute('transform', `translate(${f1(hand[0])} ${f1(hand[1])}) rotate(${f1(-p.g * 57)})`);
      const arm = M(sho, [k.ax, k.ay], [k.x, k.y]); e.a1.setAttribute('d', arm); e.a.setAttribute('d', arm); e.d.setAttribute('cx', f1(k.x)); e.d.setAttribute('cy', f1(k.y)); }
    for (const s of ST){ const x = s.hx ?? s.x + Math.sin(s.a) * 42, y = s.hy ?? 79 + Math.cos(s.a) * 42; s.b.setAttribute('d', M([s.x, 76], [x, y])); const L = Math.hypot(x - s.x, y - 76); s.r.setAttribute('cx', f1(x + (x - s.x) / L * 10)); s.r.setAttribute('cy', f1(y + (y - 76) / L * 10)); }
  };
}, { still:7.45, label:'走るバスの車内。急ブレーキで、つり革・立っている人・床のみかんが前へ振られ、止まると揺り戻す' });

/* ---------- 3. トレーラーの内輪差（真上から。引かれる軸は、連結点を追うだけ） ---------- */
const YARD = (() => { // 角を半径12mで丸めた試験コース。長さ s から、位置と向きを返す
  const V = [[0, 0], [62, 0], [62, 32], [31, 32], [31, 64], [0, 64]], R = 12, seg = []; let L = 0;
  V.forEach((p, i) => { const q = V[(i + 1) % 6], r = V[(i + 2) % 6], a = Math.atan2(q[1] - p[1], q[0] - p[0]), b = Math.atan2(r[1] - q[1], r[0] - q[0]), n = Math.hypot(q[0] - p[0], q[1] - p[1]) - 2 * R, s = Math.sign(Math.sin(b - a)), x = p[0] + Math.cos(a) * R, y = p[1] + Math.sin(a) * R; seg.push({ L, n, x, y, a }); L += n; const x1 = x + Math.cos(a) * n, y1 = y + Math.sin(a) * n; seg.push({ L, n:R * Math.PI / 2, a, s, cx:x1 - Math.sin(a) * s * R, cy:y1 + Math.cos(a) * s * R }); L += R * Math.PI / 2; });
  const at = (s) => { s = mod(s, L); const g = seg.find(g => s < g.L + g.n) || seg[11], d = s - g.L; if (!g.s) return { x:g.x + Math.cos(g.a) * d, y:g.y + Math.sin(g.a) * d, a:g.a, k:0 }; const a = g.a + g.s * d / R; return { x:g.cx + Math.sin(a) * g.s * R, y:g.cy - Math.cos(a) * g.s * R, a, k:g.s }; };
  return { L, R, seg, at }; })();
items.trailer = (el) => MX.view2(el, (S) => {
  const { g, w, h } = S, narrow = w < 600, k = Math.min(h / 12.6, w / (narrow ? 19.5 : 27)), L1 = 3.8, L2 = 9.6, TW = 1.05, SH = [-.55, .36], r = rng(3);
  let s = 8, v = 6; const p0 = YARD.at(s), f = { x:p0.x, y:p0.y }, tr = { fi:[], fo:[], ri:[], ro:[] }; let a1 = p0.a, a2 = p0.a, cam = p0.a, cd = 0, gap = 0, gp = null, side = 1, tilt = 0; const cc = { x:p0.x - 6, y:p0.y };
  // アスファルトの粒と、濡れた色むら
  const tile = document.createElement('canvas'); tile.width = tile.height = 320; { const q = tile.getContext('2d'); q.fillStyle = '#595a57'; q.fillRect(0, 0, 320, 320); for (let i = 0; i < 9000; i++){ q.fillStyle = r() > .5 ? `rgba(255,250,235,${r() * .13})` : `rgba(15,18,22,${r() * .2})`; const z = 1 + r() * 1.7; q.fillRect(r() * 320, r() * 320, z, z); } }
  const pat = g.createPattern(tile, 'repeat'); pat.setTransform(new DOMMatrix().scale(1 / 26));
  const cones = []; YARD.seg.forEach((q, i) => { if (q.s) for (const u of [.4, .62, .84, 1.06]){ const a = q.a + q.s * u * Math.PI / 2, R = YARD.R - 2.95; cones.push({ x:q.cx + Math.sin(a) * q.s * R, y:q.cy - Math.cos(a) * q.s * R, ox:q.cx + Math.sin(a) * q.s * R, oy:q.cy - Math.cos(a) * q.s * R, vx:0, vy:0, w:0, a:0, f:0 }); } });
  const at = (x, y, a, fx, sy) => [x + Math.cos(a) * fx - Math.sin(a) * sy, y + Math.sin(a) * fx + Math.cos(a) * sy];
  let R1, R2;
  S.sim = (dt) => {
    const near = YARD.at(s + 3).k || YARD.at(s - 9).k; v = damp(v, near ? 4.6 : 7.6, 1.6, dt); s += v * dt; const q = YARD.at(s); f.x = q.x; f.y = q.y; cd = Math.atan2(Math.sin(q.a - a1), Math.cos(q.a - a1));
    a1 += v * Math.sin(cd) / L1 * dt; const v1 = v * Math.cos(cd); a2 += v1 * Math.sin(a1 - a2) / L2 * dt; R1 = at(f.x, f.y, a1, -L1, 0); R2 = at(R1[0], R1[1], a2, -L2, 0);
    if (Math.abs(a1 - a2) > .06) side = Math.sign(a1 - a2);
    const push = (n, p) => { tr[n].push(p); if (tr[n].length > 560) tr[n].shift(); }; push('fi', at(f.x, f.y, a1, 0, TW)); push('fo', at(f.x, f.y, a1, 0, -TW)); push('ri', at(R2[0], R2[1], a2, 0, TW)); push('ro', at(R2[0], R2[1], a2, 0, -TW));
    // 前輪の跡から、荷台の車輪がどれだけ内側か
    const T = side > 0 ? tr.fi : tr.fo, W = side > 0 ? tr.ri : tr.ro, me = W[W.length - 1]; let b = 1e9, bp = null; for (let i = 0; i < T.length; i += 2){ const d = Math.hypot(T[i][0] - me[0], T[i][1] - me[1]); if (d < b){ b = d; bp = T[i]; } } gap = damp(gap, b, 14, dt); gp = [me, bp];
    const ta = a2 + (a1 - a2) * .45; cam += Math.atan2(Math.sin(ta - cam), Math.cos(ta - cam)) * (1 - Math.exp(-2.6 * dt)); const m = at(R1[0], R1[1], a2, narrow ? -2.7 : -2.6, side * Math.min(1, gap) * .7); cc.x = damp(cc.x, m[0], 6, dt); cc.y = damp(cc.y, m[1], 6, dt);
    for (const c of cones){ const d = Math.hypot(c.x - R2[0], c.y - R2[1]); if (d > 48){ Object.assign(c, { x:c.ox, y:c.oy, vx:0, vy:0, w:0, a:0, f:0 }); continue; }
      { const e = R2, lx = (c.x - e[0]) * Math.cos(a2) + (c.y - e[1]) * Math.sin(a2), ly = -(c.x - e[0]) * Math.sin(a2) + (c.y - e[1]) * Math.cos(a2); if (lx > -2.2 && lx < 8.6 && Math.abs(ly) < 1.5){ const sg = Math.sign(ly) || 1; c.f = 1; const n = at(0, 0, a2, 1.5, sg * 3.6); c.vx = n[0]; c.vy = n[1]; c.w = sg * 7; } }
      c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.w * dt; const dr = Math.exp(-2.6 * dt); c.vx *= dr; c.vy *= dr; c.w *= dr; }
  };
  for (let i = 0; i < 150; i++) S.sim(1 / 60);
  const tire = (x, y, a, c = '#17181a') => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; rr(g, -.5, -.17, 1, .34, .08); g.fill(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = .03; for (let i = -.36; i <= .4; i += .12){ g.beginPath(); g.moveTo(i, -.15); g.lineTo(i, .15); g.stroke(); } g.restore(); };
  const path = (T) => { g.beginPath(); for (let i = 0; i < T.length; i += 2) g.lineTo(T[i][0], T[i][1]); g.lineTo(...T[T.length - 1]); };
  S.frame = () => {
    g.save(); g.translate(w / 2, h / 2); g.scale(k, k); g.rotate(-cam); g.translate(-cc.x, -cc.y);
    g.fillStyle = pat; g.fillRect(cc.x - 34, cc.y - 34, 68, 68);
    // 白線：コースの両わきと、中心の破線
    const lane = (o, st, en) => { g.beginPath(); for (let q = st; q <= en; q += .6){ const p = YARD.at(q); g.lineTo(p.x - Math.sin(p.a) * o, p.y + Math.cos(p.a) * o); } }; g.lineJoin = 'round'; g.strokeStyle = 'rgba(243,238,224,.82)'; g.lineWidth = .16; for (const o of [-2.5, 2.5]){ lane(o, 0, YARD.L); g.closePath(); g.stroke(); }
    g.setLineDash([1.6, 2.4]); g.lineWidth = .1; g.strokeStyle = 'rgba(243,238,224,.4)'; lane(0, 0, YARD.L); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(243,238,224,.75)'; YARD.seg.forEach(q => { if (q.s) return; const p = YARD.at(q.L + q.n - 1.4); g.save(); g.translate(p.x, p.y); g.rotate(p.a); line(g, [[-2, -.13], [-.5, -.13], [-.5, -.45], [.5, 0], [-.5, .45], [-.5, .13], [-2, .13]], 1); g.fill(); g.restore(); });
    // 通った跡と、そのすき間（内輪差）
    const n = Math.min(tr.fi.length, 520), T = side > 0 ? tr.fi : tr.fo, W = side > 0 ? tr.ri : tr.ro; if (T.length > 4){ g.beginPath(); const me = W[W.length - 1]; let e = T.length - 1, b = 1e9; T.forEach((p, i) => { const d = Math.hypot(p[0] - me[0], p[1] - me[1]); if (d < b){ b = d; e = i; } }); for (let i = 0; i <= e; i += 2) g.lineTo(...T[i]); g.lineTo(...T[e]); let st = 0; b = 1e9; W.forEach((p, i) => { const d = Math.hypot(p[0] - T[0][0], p[1] - T[0][1]); if (d < b){ b = d; st = i; } }); for (let i = W.length - 1; i >= st; i -= 2) g.lineTo(...W[i]); g.closePath(); g.fillStyle = 'rgba(255,206,74,.55)'; g.fill(); }
    g.lineCap = 'round'; for (const [q, c, o] of [['fo', '#ff8a3c', .9], ['fi', '#ff8a3c', .9], ['ro', '#a9e0f2', .85], ['ri', '#a9e0f2', .85]]){ g.strokeStyle = c; g.globalAlpha = o; g.lineWidth = .2; path(tr[q]); g.stroke(); } g.globalAlpha = 1; g.lineCap = 'butt';
    // 影
    S.cl = S.cl || document.createElement('canvas');
    // 影は重なっても濃くならないよう、別の紙に描いてから薄く重ねる
    const cl = S.cl; if (cl.width !== S.cv.width){ cl.width = S.cv.width; cl.height = S.cv.height; } const G = cl.getContext('2d'); G.setTransform(1, 0, 0, 1, 0, 0); G.clearRect(0, 0, cl.width, cl.height); G.setTransform(g.getTransform()); G.fillStyle = '#0d1118';
    const sh2 = (x, y, a, x0, y0, x1, y1, H) => { const c = Math.cos(a), sn = Math.sin(a), P = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([X, Y]) => [x + X * c - Y * sn, y + X * sn + Y * c]); for (let i = 0; i < 4; i++){ const p = P[i], q = P[(i + 1) % 4]; line(G, [p, q, [q[0] + SH[0] * H, q[1] + SH[1] * H], [p[0] + SH[0] * H, p[1] + SH[1] * H]], 1); G.fill(); line(G, P.map(p => [p[0] + SH[0] * H, p[1] + SH[1] * H]), 1); G.fill(); } };
    sh2(R1[0], R1[1], a2, -L2 - 2.1, -1.25, 1.1, 1.25, 3.6); sh2(f.x, f.y, a1, -1.35, -1.2, 1.35, 1.2, 3); for (const c of cones) if (!c.f) line(G, [[c.x - .15, c.y - .22], [c.x + .15, c.y + .22], [c.x + SH[0] * .8, c.y + SH[1] * .8]], 1), G.fill();
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .4; g.drawImage(cl, 0, 0); g.restore();
    // 円すい
    for (const c of cones){ g.save(); g.translate(c.x, c.y); g.rotate(c.a); if (c.f){ g.fillStyle = '#c5421a'; rr(g, -.62, -.3, .1, .6, .04); g.fill(); line(g, [[-.54, -.22], [.36, -.05], [.36, .05], [-.54, .22]], 1); g.fillStyle = '#ff6a2b'; g.fill(); line(g, [[-.3, -.175], [-.05, -.13], [-.05, .13], [-.3, .175]], 1); g.fillStyle = '#fff4e2'; g.fill(); } else { g.fillStyle = '#c5421a'; rr(g, -.3, -.3, .6, .6, .07); g.fill(); for (const [q, e] of [[.23, '#ff6a2b'], [.16, '#fff4e2'], [.1, '#ff6a2b'], [.045, '#8a2a0c']]){ g.fillStyle = e; g.beginPath(); g.arc(0, 0, q, 0, TAU); g.fill(); } } g.restore(); }
    // 引く車の台と車輪
    for (const sy of [-1, 1]){ tire(...at(f.x, f.y, a1, 0, sy * TW), a1 + cd); for (const o of [.95, 1.27]) tire(...at(R1[0], R1[1], a1, 0, sy * (o - .1)), a1); }
    g.save(); g.translate(f.x, f.y); g.rotate(a1); g.fillStyle = '#2a2d30'; rr(g, -L1 - .9, -.45, L1 + 1, .9, .1); g.fill(); g.fillStyle = '#8d9296'; g.beginPath(); g.arc(-L1, 0, .5, 0, TAU); g.fill(); for (const y of [-.95, .68]){ g.fillStyle = '#b6babd'; rr(g, -2.5, y, .95, .3, .12); g.fill(); } g.restore();
    // 荷台
    g.save(); g.translate(R1[0], R1[1]); g.rotate(a2); for (const fx of [.65, -.65]) for (const sy of [-1, 1]){ g.fillStyle = '#17181a'; rr(g, -L2 + fx - .5, sy * 1.12 - .22, 1, .44, .08); g.fill(); }
    const gr = g.createLinearGradient(0, -1.25, 0, 1.25); gr.addColorStop(0, '#fffaf0'); gr.addColorStop(1, '#ddd4c2'); g.fillStyle = gr; rr(g, -L2 - 2.1, -1.24, L2 + 3.2, 2.48, .12); g.fill(); g.strokeStyle = 'rgba(80,70,55,.2)'; g.lineWidth = .05; for (let x = -L2 - 1.5; x < 1; x += .62){ g.beginPath(); g.moveTo(x, -1.16); g.lineTo(x, 1.16); g.stroke(); } g.strokeStyle = 'rgba(80,70,55,.35)'; rr(g, -L2 - 2.03, -1.17, L2 + 3.06, 2.34, .08); g.stroke();
    g.setLineDash([.16, .12]); g.lineWidth = .07; g.strokeStyle = '#1d7fa3'; for (const fx of [.65, -.65]) for (const sy of [-1, 1]){ rr(g, -L2 + fx - .5, sy * .98 - .17, 1, .34, .08); g.stroke(); } g.beginPath(); g.moveTo(-L2, 0); g.lineTo(0, 0); g.stroke(); g.setLineDash([]); g.fillStyle = '#1d7fa3'; for (const x of [-L2, 0]){ g.beginPath(); g.arc(x, 0, .16, 0, TAU); g.fill(); } g.restore();
    // 運転台
    g.save(); g.translate(f.x, f.y); g.rotate(a1); for (const sy of [-1, 1]){ g.fillStyle = '#2a2d30'; rr(g, .78, sy * 1.42 - .1, .18, .2, .04); g.fill(); }
    const cg = g.createLinearGradient(-1.3, -1.2, 1, 1.2); cg.addColorStop(0, '#ff9a4d'); cg.addColorStop(1, '#df5a18'); g.fillStyle = cg; rr(g, -1.3, -1.2, 2.66, 2.4, .26); g.fill(); g.fillStyle = '#22333d'; line(g, [[.74, -1.02], [1.14, -.92], [1.14, .92], [.74, 1.02]], 1); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; line(g, [[.76, -.6], [1.12, -.5], [1.12, -.15], [.76, -.2]], 1); g.fill(); g.fillStyle = '#ffb27a'; rr(g, -1.1, -.82, 1.5, 1.64, .3); g.fill(); g.fillStyle = 'rgba(160,50,5,.35)'; rr(g, -1.1, -.82, .3, 1.64, .12); g.fill(); g.fillStyle = '#fff4cf'; for (const sy of [-1, 1]){ rr(g, 1.24, sy * .88 - .18, .12, .36, .05); g.fill(); } g.restore();
    const M = g.getTransform(); g.restore();
    // 寸法：荷台の車輪と、前輪の跡との間
    if (gap > .35 && gp && gp[1]){ const I = 1 / S.dpr, A = M.transformPoint(new DOMPoint(...gp[0])), B = M.transformPoint(new DOMPoint(...gp[1])), ax = A.x * I, ay = A.y * I, bx = B.x * I, by = B.y * I, t = `${gap.toFixed(1)} m`; g.globalAlpha = inv(.35, .8, gap); g.strokeStyle = '#fff'; g.lineWidth = 2.5; line(g, [[ax, ay], [bx, by]]); g.stroke(); for (const [x, y] of [[ax, ay], [bx, by]]){ g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4.5, 0, TAU); g.fill(); }
      const F = narrow ? 17 : 24; g.font = `700 ${F}px ${FONT}`; const W = g.measureText(t).width + 22, up = ay > by ? 1 : -1, X = clamp(ax - W / 2, 8, w - W - 8), Y = clamp(ay + (up > 0 ? 14 : -F - 26), 8, h - F - 22); g.fillStyle = '#ffce4a'; rr(g, X, Y, W, F + 14, 6); g.fill(); g.fillStyle = '#2a1c02'; g.textBaseline = 'middle'; g.fillText(t, X + 11, Y + F / 2 + 8); g.globalAlpha = 1; }
  };
}, { still:6.2, label:'トレーラーが角を曲がる様子を真上から見た絵。荷台の車輪が前輪より内側を通り、円すいを倒す' });

/* ---------- 4. 貨物列車：連結の遊びが1両ずつ詰まり、動き出しが後ろへ走る（斜め上からの2D） ---------- */
items.train = (el) => MX.view2(el, (S) => {
  const { g, w, h } = S, narrow = w < 600, N = narrow ? 14 : 21, P = 62, OM = 1.86, LEN = 3.9, GAP = 1.05, SL = .3, k = narrow ? 13.5 : Math.min(18, h / 20), KY = .6, KZ = .86, T = 11, r = rng(11);
  // 線路：向きが正弦で変わる、川の曲がりのような道。長さ s → 位置と向き
  const tab = [], DS = .25; { let x = 0, y = 0; for (let i = 0; i <= P / DS; i++){ const a = OM * Math.sin(i * DS / P * TAU); tab.push([x, y, a]); x += Math.cos(a) * DS; y += Math.sin(a) * DS; } } const PX = tab[tab.length - 1][0], ym = (Math.min(...tab.map(t => t[1])) + Math.max(...tab.map(t => t[1]))) / 2;
  const at = (s) => { const n = Math.floor(s / P), q = (s - n * P) / DS, i = Math.floor(q), f = q - i, a = tab[i], b = tab[i + 1] || a; return [lerp(a[0], b[0], f) + n * PX, lerp(a[1], b[1], f) - ym, lerp(a[2], b[2], f)]; };
  const car = [...Array(N)].map((_, i) => ({ s:P * 4 + 8 - i * (LEN + GAP - SL * .5), v:0, lit:0, hop:0, hv:0, type:i ? [1, 2, 3, 1, 1, 3, 2][i % 7] : 0, F:0, hit:0, tone:r() })), cam = { x:0 };
  const V = [[0, 0], [.7, 0], [1.3, 3.1], [5.3, 3.1], [5.75, 0], [T, 0]], midX = () => at(car[0].s)[0] * .5 + at(car[N - 1].s)[0] * .5; cam.x = midX();
  S.sim = (dt, t) => {
    const n = 14, H = dt / n; for (let q = 0; q < n; q++){ car[0].v = track(V, mod(t, T), ease.linear);
      for (let i = 0; i < N - 1; i++){ const a = car[i], b = car[i + 1], d = a.s - b.s - LEN - GAP, e = d > SL ? d - SL : d < -SL ? d + SL : 0; let F = 0; if (e) F = clamp(e * 900 + (a.v - b.v) * 26, -400, 400); if (e > 0 && F < 0 || e < 0 && F > 0) F = 0; b.F = F; b.d = d; }
      for (let i = 1; i < N; i++){ const c = car[i], nx = car[i + 1]; const f = c.F - (nx ? nx.F : 0); const v0 = c.v; c.v += f * H; c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), .55 * H); if (Math.abs(c.v - v0) > .32){ c.hv += Math.min(.9, Math.abs(c.v - v0)) * .5; } }
      for (const c of car) c.s += c.v * H; }
    car.forEach((c, i) => { const m = Math.abs(c.v) > .7 ? 1 : 0; if (m !== c.m){ c.m = m; if (i) { c.hit = 1; c.hv += 2.2; } } c.lit = damp(c.lit, m, m ? 16 : 7, dt); c.hit = Math.max(0, c.hit - dt * 2.6); c.hv += (-420 * c.hop - 12 * c.hv) * dt; c.hop += c.hv * dt; });
    cam.x = damp(cam.x, midX() + (narrow ? 2.5 : 0), 2, dt);
  };
  const X0 = w * .5, Y0 = h * .52, sx = (x) => X0 + (x - cam.x) * k, sy = (y, z = 0) => Y0 + (y * KY - z * KZ) * k;
  const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, q) => a.map((v, i) => lerp(v, b[i], q)), css = (c, l = 1) => `rgb(${c.map(v => Math.round(clamp(v * l, 0, 255))).join(' ')})`;
  const quad = (p, c) => { line(g, p, 1); g.fillStyle = c; g.fill(); g.strokeStyle = c; g.lineWidth = .7; g.stroke(); };
  // 向きのある箱：見える面だけを、光の向きで明るさを変えて描く
  const box = (x, y, a, L, W, z0, z1, c, topc, fx = 0) => { const C = Math.cos(a), D = Math.sin(a), q = [[L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2], [-L / 2, -W / 2]].map(([u, v]) => [x + C * (u + fx) - D * v, y + D * (u + fx) + C * v]); [[0, 1, C, D], [1, 2, -D, C], [2, 3, -C, -D], [3, 0, D, -C]].forEach(([i, j, nx, ny]) => { if (ny <= 0) return; const l = .62 + .2 * ny - .24 * nx; quad([[sx(q[i][0]), sy(q[i][1], z0)], [sx(q[j][0]), sy(q[j][1], z0)], [sx(q[j][0]), sy(q[j][1], z1)], [sx(q[i][0]), sy(q[i][1], z1)]], css(c, l)); }); quad(q.map(p => [sx(p[0]), sy(p[1], z1)]), css(topc || c, 1.06)); return q; };
  const COLD = hex('#93a5b1'), HOT = [hex('#e0452b'), hex('#ec6a33'), hex('#c93526')], DARK = hex('#31404b'), LOG = hex('#d9b27c'), LOGC = hex('#aab6bc');
  const strip = (pts, z = 0) => { g.beginPath(); pts.forEach(p => g.lineTo(sx(p[0]), sy(p[1], z))); };
  // 木：線路から離れた場所だけに置く
  const near = (x, y) => { let m = 1e9; const n = Math.floor(x / PX); for (const o of [-1, 0, 1]) for (let i = 0; i < tab.length; i += 5){ const dx = tab[i][0] + (n + o) * PX - x, dy = tab[i][1] - ym - y; m = Math.min(m, dx * dx + dy * dy); } return Math.sqrt(m); }, trees = []; for (let i = 0; i < 260 && trees.length < 64; i++){ const x = r() * PX, y = (r() - .5) * 34, s = .75 + r() * .75; if (near(x, y) > 2.9 && trees.every(t => Math.hypot(t.x - x, t.y - y) > 1.5)) trees.push({ x, y, s, c:r() }); }
  S.frame = () => {
    const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#f3f5f2'); bg.addColorStop(1, '#d9e4e8'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.lineWidth = 1.5; g.strokeStyle = 'rgba(120,150,165,.2)'; for (let j = -9; j < 10; j++){ g.beginPath(); for (let x = -20; x <= w + 20; x += 20){ const wx = (x - X0) / k + cam.x; g.lineTo(x, sy(j * 2.4 + 2.2 * noise(wx * .07, j * .23) + noise(wx * .2, j) * .5)); } g.stroke(); }
    // 線路：砂利の帯、まくら木、2本のレール
    const s0 = car[N - 1].s - 90, s1 = car[0].s + 90, pt = []; for (let s = s0; s <= s1; s += .8) pt.push(at(s)); g.lineJoin = 'round'; g.lineCap = 'butt';
    g.save(); g.translate(0, k * .16); strip(pt); g.lineWidth = k * 1.75; g.strokeStyle = '#a9b9c1'; g.stroke(); g.restore(); strip(pt); g.lineWidth = k * 1.72; g.strokeStyle = '#c9d4d8'; g.stroke();
    g.beginPath(); for (let s = Math.floor(s0 / .72) * .72; s <= s1; s += .72){ const [x, y, a] = at(s), c = Math.cos(a) * .78, d = Math.sin(a) * .78; g.moveTo(sx(x - d), sy(y + c)); g.lineTo(sx(x + d), sy(y - c)); } g.lineWidth = k * .17; g.strokeStyle = '#7f8f98'; g.stroke();
    for (const o of [-.42, .42]){ strip(pt.map(([x, y, a]) => [x - Math.sin(a) * o, y + Math.cos(a) * o]), .08); g.lineWidth = Math.max(1.6, k * .11); g.strokeStyle = '#4b5a64'; g.stroke(); }
    // 影（左上からの光）
    const pos = car.map(c => at(c.s)); g.fillStyle = 'rgba(60,88,108,.3)'; g.beginPath(); pos.forEach(([x, y, a]) => { const C = Math.cos(a), D = Math.sin(a), q = [[1.95, -.7], [1.95, .7], [-1.95, .7], [-1.95, -.7]].map(([u, v]) => [x + C * u - D * v, y + D * u + C * v]); q.forEach((p, i) => i ? g.lineTo(sx(p[0] + 1.15), sy(p[1] + .75)) : g.moveTo(sx(p[0] + 1.15), sy(p[1] + .75))); g.closePath(); }); g.fill();
    const ob = []; const n0 = Math.floor((cam.x - w / 2 / k) / PX) - 1, n1 = Math.floor((cam.x + w / 2 / k) / PX) + 1; for (let n = n0; n <= n1; n++) for (const t of trees){ const x = t.x + n * PX, X = sx(x); if (X < -60 || X > w + 60) continue; g.save(); g.translate(X, sy(t.y)); g.transform(1, 0, .9, .45, 0, 0); line(g, [[-.6 * t.s * k, 0], [.6 * t.s * k, 0], [0, 2.6 * t.s * k]], 1); g.fill(); g.restore(); ob.push({ y:t.y, d:() => { const y = sy(t.y), q = t.s * k, A = t.c > .8 ? ['#4f7d78', '#3a625f'] : ['#2f5c5d', '#234748']; g.fillStyle = '#51433a'; g.fillRect(X - q * .09, y - q * .5, q * .18, q * .5); for (let j = 0; j < 3; j++){ const b = y - q * (.35 + j * .62), W = q * (.72 - j * .16), H = q * 1.05; line(g, [[X - W, b], [X, b - H], [X, b + q * .1]], 1); g.fillStyle = A[0]; g.fill(); line(g, [[X, b + q * .1], [X, b - H], [X + W, b]], 1); g.fillStyle = A[1]; g.fill(); } } }); }
    car.forEach((c, i) => { const [x, y, a] = pos[i], z = c.hop * .8, m = mix(COLD, HOT[Math.floor(c.tone * 3)], c.lit);
      ob.push({ y, d:() => {
        const b = (L, W, z0, z1, col, tc, fx) => box(x, y, a, L, W, z0 + z, z1 + z, col, tc, fx);
        for (const u of [-1.2, 1.2]) box(x + Math.cos(a) * u, y + Math.sin(a) * u, a, 1, 1, .1, .5, DARK); b(LEN, 1.24, .46, .66, DARK);
        if (!i){ b(3.8, 1.3, .66, 1.15, hex('#1f3c50')); b(2.5, 1.0, 1.15, 1.95, hex('#1f3c50'), hex('#2c5169'), -.6); b(1.0, 1.32, 1.15, 2.4, hex('#f3f0e6'), hex('#ffffff'), 1.05); b(.3, 1.0, 1.15, 1.7, hex('#e0452b'), null, 1.72); for (const u of [-1.4, -.7, 0]) box(x + Math.cos(a) * u, y + Math.sin(a) * u, a, .4, .5, 1.95 + z, 2.1 + z, DARK); }
        else if (c.type === 1){ b(3.7, 1.34, .66, 2.15, m); const q = mix(m, [255, 255, 255], .25); for (const u of [-1.1, 0, 1.1]) b(.1, 1.36, 2.15, 2.2, m, q, u); }
        else if (c.type === 2){ b(3.7, 1.34, .66, 1.42, m, mix(m, DARK, .5)); for (const [v, zz] of [[-.36, 1.38], [.02, 1.38], [.38, 1.38], [-.18, 1.72], [.2, 1.72]]) box(x - Math.sin(a) * v, y + Math.cos(a) * v, a, 3.3, .32, zz + z, zz + .34 + z, mix(LOGC, LOG, c.lit)); }
        else { b(3.7, 1.3, .66, .8, m); b(1.7, 1.24, .8, 2.0, m, mix(m, [255, 255, 255], .18), -.92); b(1.7, 1.24, .8, 2.0, mix(COLD, hex('#f3e7cf'), c.lit), null, .92); }
      } });
      if (i){ const p = at(car[i - 1].s - LEN / 2), q = at(c.s + LEN / 2), my = (p[1] + q[1]) / 2; ob.push({ y:my + .05, d:() => { const A = [sx(p[0]), sy(p[1], .56)], B = [sx(q[0]), sy(q[1], .56)]; g.lineCap = 'round'; g.lineWidth = k * .26; g.strokeStyle = '#31404b'; line(g, [A, B]); g.stroke(); const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; g.fillStyle = '#31404b'; g.beginPath(); g.arc(...M, k * .24, 0, TAU); g.fill(); g.lineCap = 'butt'; } }); if (c.hit > 0) ob.push({ y:my + 40, d:() => { const X = sx((p[0] + q[0]) / 2), Y = sy(my, .9), e = 1 - c.hit; g.strokeStyle = c.m ? '#e0452b' : '#31404b'; g.lineWidth = Math.max(2, k * .15); g.lineCap = 'round'; g.globalAlpha = Math.min(1, c.hit * 1.8); for (let j = 0; j < 7; j++){ const A = -Math.PI / 2 + (j - 3) * .52, r0 = k * (1.35 + ease.outCubic(e) * .9), r1 = r0 + k * .62 * c.hit; g.beginPath(); g.moveTo(X + Math.cos(A) * r0, Y + Math.sin(A) * r0); g.lineTo(X + Math.cos(A) * r1, Y + Math.sin(A) * r1); g.stroke(); } g.globalAlpha = 1; g.lineCap = 'butt'; } }); } });
    ob.sort((a, b) => a.y - b.y).forEach(o => o.d());
  };
}, { still:3.1, label:'貨物列車が動き出す様子。機関車の動きが、連結のすき間を1両ずつ詰めながら後ろへ伝わり、動き出した車両から赤く色づく' });

/* ---------- 5. 蒸気機関車：ピストン → 主連棒 → 動輪 → 連結棒（3D） ---------- */
items.loco = (el) => MX.view3(el, (S) => {
  const { T } = S, B = S.mat('#25493a', .3, .3), K = S.mat('#17191a', .55, .3), RED = S.mat('#b5281a', .42, .1), ST = S.mat('#dfe3e6', .16, 1), IR = S.mat('#6a7074', .35, .9), BR = S.mat('#c99a3c', .24, 1), GL = S.mat('#1a2428', .1, .4), RC = 'rotation';
  const Rw = .82, Rc = .34, AX = [1.86, 0, -1.86], ZW = .74, loco = S.group(), body = S.group(loco), cz = (m) => { m[RC].x = Math.PI / 2; return m; }, cx = (m) => { m[RC].z = Math.PI / 2; return m; };
  // 動輪：輪・輻（や）・つり合いおもりを1枚で抜く
  const circ = (R, n = 56, a0 = 0, a1 = TAU) => [...Array(n + 1)].map((_, i) => { const a = lerp(a0, a1, i / n); return [Math.cos(a) * R, Math.sin(a) * R]; });
  const wheel = (R, n, crank) => { const g = S.group(loco), ri = R * .8, rh = R * .24, hs = []; for (let i = 0; i < n; i++){ const a = i / n * TAU, w = TAU / n, q = .045 / ri * 1.1, v = .05 / rh; if (crank && Math.abs(mod(a + w / 2 - Math.PI + Math.PI, TAU) - Math.PI) < .62) continue; hs.push([...circ(ri, 5, a + q, a + w - q), ...circ(rh, 3, a + w - v, a + v)]); } slab(S, circ(R * .93), .09, RED, g, .012, hs);
    const tire = S.add(new T.LatheGeometry([[R * .9, -.09], [R, -.09], [R, .05], [R * 1.07, .06], [R * 1.07, .1], [R * .9, .1], [R * .9, -.09]].map(p => new T.Vector2(...p)), 64), IR, g); tire[RC].x = -Math.PI / 2; const hub = cz(S.cyl(R * .2, .24, RED, 28, g)); hub.position.z = .03; cz(S.cyl(R * .1, .3, ST, 20, g)).position.z = .03; if (crank){ slab(S, [[0, -.2], [Rc, -.13], [Rc + .1, -.06], [Rc + .1, .06], [Rc, .13], [0, .2]], .08, RED, g).position.z = .08; } return g; };
  const drv = []; for (const side of [1, -1]) for (const x of AX){ const g = wheel(Rw, 14, true); g.position.set(x, Rw, side * ZW); if (side < 0) g.scale.z = -1; drv.push({ g, side }); }
  const small = []; for (const side of [1, -1]) for (const [x, R] of [[3.35, .42], [4.55, .42], [-3.35, .5]]){ const g = wheel(R, 10); g.position.set(x, R, side * ZW); if (side < 0) g.scale.z = -1; small.push([g, R]); }
  AX.concat(3.35, 4.55, -3.35).forEach((x, i) => { cz(S.cyl(.09, 1.4, IR, 16, loco)).position.set(x, i < 3 ? Rw : i < 5 ? .42 : .5, 0); });
  // 台枠・ボイラー・運転室
  S.box3(9.2, .34, .9, K, .04, body).position.set(.5, 1.18, 0); S.box3(1.9, .2, 1.0, K, .04, body).position.set(3.95, .78, 0);
  const by = 2.52; cx(S.cyl(.84, 5.2, B, 56, body)).position.set(.85, by, 0); cx(S.cyl(.87, 1.35, K, 56, body)).position.set(4.05, by, 0); S.box3(1.7, 1.5, 1.72, B, .22, body).position.set(-1.7, 2.3, 0);
  const face = S.add(new T.SphereGeometry(.8, 40, 16, 0, TAU, 0, Math.PI / 2), K, body); face.scale.set(1, .2, 1); face[RC].z = -Math.PI / 2; face.position.set(4.73, by, 0); const ring = S.add(new T.TorusGeometry(.62, .025, 10, 48), IR, body); ring[RC].y = Math.PI / 2; ring.position.set(4.83, by, 0); cx(S.cyl(.07, .12, BR, 20, body)).position.set(4.93, by, 0); for (const s of [-1, 1]) S.box3(.04, .05, .7, IR, .01, body).position.set(4.86, by + s * .22, .28);
  for (const x of [-.75, .35, 1.45, 2.5, 3.36]) cx(S.cyl(.857, .055, BR, 56, body)).position.set(x, by, 0);
  const lathe = (pts, m, x, y) => { const q = S.add(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 40), m, body); q.position.set(x, y, 0); return q; };
  lathe([[.3, 0], [.22, .1], [.19, .22], [.2, .62], [.27, .72], [.27, .8], [.2, .8], [.17, .3]], K, 4.05, by + .8); lathe([[.44, 0], [.36, .1], [.34, .3], [.26, .44], [.1, .5], [0, .51]], BR, 1.0, by + .74); lathe([[.4, 0], [.33, .08], [.32, .26], [.24, .36], [0, .4]], B, 2.55, by + .76); lathe([[.09, 0], [.09, .3], [.13, .32], [.06, .42], [0, .43]], BR, -.35, by + .78);
  S.box3(1.6, 1.55, 2.1, B, .06, body).position.set(-3.2, 2.25, 0); S.box3(2.0, .1, 2.4, K, .05, body).position.set(-3.25, 3.5, 0); for (const z of [-1.0, 1.0]) for (const x of [-3.95, -2.45]) S.box3(.1, .55, .08, B, .02, body).position.set(x, 3.2, z); for (const z of [1.0, -1.0]) S.box3(.08, .55, .08, B, .02, body).position.set(-3.2, 3.2, z); S.box3(1.5, .5, 1.92, GL, .02, body).position.set(-3.2, 3.2, 0); S.box3(1.3, .035, .02, BR, 0, body).position.set(-3.2, 2.86, 1.06); S.box3(1.3, .035, .02, BR, 0, body).position.set(-3.2, 1.7, 1.06);
  for (const s of [-1, 1]){ S.box3(7.4, .07, .5, K, .02, body).position.set(1.2, 1.86, s * 1.02); S.box3(7.4, .09, .03, RED, .01, body).position.set(1.2, 1.83, s * 1.28); const hr = cx(S.cyl(.022, 6.4, ST, 10, body)); hr.position.set(1.4, by + .42, s * .8); }
  S.box3(.2, .42, 2.3, RED, .04, body).position.set(5.25, 1.2, 0); for (const z of [-.75, .75]){ cx(S.cyl(.08, .3, IR, 16, body)).position.set(5.45, 1.2, z); cx(S.cyl(.2, .06, IR, 28, body)).position.set(5.62, 1.2, z); } S.box3(.9, .07, 1.9, K, .02, body).position.set(4.85, 1.48, 0);
  const lamp = cx(S.cyl(.17, .24, BR, 28, body)); lamp.position.set(5.12, 1.78, 0); const lens = cx(S.cyl(.14, .02, new T.MeshBasicMaterial({ color:'#fff0c0' }), 28, body)); lens.position.set(5.25, 1.78, 0);
  // 炭水車
  const tend = S.group(); S.box3(3.4, 1.4, 2.1, B, .08, tend).position.set(-6.0, 1.95, 0); S.box3(3.4, .2, 1.9, K, .03, tend).position.set(-6.0, 1.1, 0); const coal = S.add(new T.IcosahedronGeometry(1, 3), S.mat('#101112', .8, .1), tend); { const p = coal.geometry.attributes.position; for (let i = 0; i < p.count; i++){ const q = 1 + noise(p.getX(i) * 5, p.getY(i) * 5, p.getZ(i) * 5) * .16; p.setXYZ(i, p.getX(i) * q, p.getY(i) * q, p.getZ(i) * q); } coal.geometry.computeVertexNormals(); } coal.scale.set(1.45, .5, .85); coal.position.set(-6.0, 2.6, 0); for (const s of [1, -1]) for (const x of [-4.9, -5.9, -6.9]){ const g = wheel(.46, 10); tend.add(g); g.position.set(x, .46, s * ZW); if (s < 0) g.scale.z = -1; small.push([g, .46]); }
  // 走り装置（左右。奥は90度ずらす）
  const LM = 2.62, side = [1, -1].map(s => { const g = S.group(loco); g.scale.z = s; const cyl = cx(S.cyl(.4, 1.25, B, 40, g)); cyl.position.set(4.0, .92, 1.06); for (const x of [3.36, 4.64]) cx(S.cyl(.42, .07, IR, 40, g)).position.set(x, .92, 1.06); const vc = cx(S.cyl(.22, 1.35, B, 32, g)); vc.position.set(4.0, 1.5, 1.06); for (const x of [3.3, 4.7]) cx(S.cyl(.23, .06, IR, 32, g)).position.set(x, 1.5, 1.06); S.box3(.9, .4, .3, B, .06, g).position.set(4.0, 1.25, .98);
    for (const y of [.72, 1.12]) S.box3(1.3, .07, .14, IR, .01, g).position.set(2.72, y, 1.06); S.box3(.08, 1.2, .2, IR, .02, g).position.set(2.06, 1.25, 1.02);
    const o = { s, side:rod(S, 3.72, .13, .13, .07, ST, .13, .13, g), main:rod(S, LM, .2, .15, .08, ST, .18, .12, g), xh:S.box3(.36, .3, .2, IR, .03, g), pr:cx(S.cyl(.045, 1.5, ST, 16, g)), mid:cz(S.cyl(.14, .1, ST, 28, g)), ret:rod(S, 1, .1, .08, .05, ST, .09, .07, g), ecc:rod(S, 1.62, .08, .07, .045, ST, .07, .07, g), link:S.group(g), rad:rod(S, 1, .07, .07, .045, ST, .055, .055, g), comb:rod(S, 1, .08, .06, .045, ST, .055, .05, g), vs:cx(S.cyl(.03, .9, ST, 12, g)) };
    slab(S, [...circ(1.42, 14, -.25, .25), ...circ(1.26, 14, .25, -.25)].map(([x, y]) => [x - 1.34, y]), .1, IR, o.link, .01); const pv = cz(S.cyl(.08, .2, BR, 20, o.link)); return o; });
  const span = (r, x0, y0, x1, y1, z) => { r.position.set(x0, y0, z); r[RC].z = Math.atan2(y1 - y0, x1 - x0); };
  // 線路：流れるまくら木、砂利、柱
  const bal = S.add(new T.BoxGeometry(60, .3, 4), S.mat('#8c8070', 1)); bal.position.y = -.42; const gr = S.add(new T.PlaneGeometry(90, 60), S.mat('#9aa184', 1)); gr[RC].x = -Math.PI / 2; gr.position.y = -.5; for (const z of [-.76, .76]){ S.box3(60, .13, .09, IR, .02).position.set(0, -.07, z); S.box3(60, .03, .2, IR, 0).position.set(0, -.13, z); }
  const slp = new T.InstancedMesh(new G3(S, 2.5), S.mat('#5b4a3c', .95), 60); slp.receiveShadow = true; S.scene.add(slp); const stone = new T.InstancedMesh(new T.DodecahedronGeometry(.06), S.mat('#8f8474', 1), 900), rr2 = rng(5), sp = [...Array(900)].map(() => [rr2() * 24, -.27 + rr2() * .03, (rr2() - .5) * 3.8, rr2() * 6, .6 + rr2()]); stone.receiveShadow = true; S.scene.add(stone);
  const poles = [...Array(4)].map((_, i) => { const p = S.group(); S.cyl(.09, 6.5, S.mat('#6d5b4c', .9), 12, p).position.y = 2.8; for (const y of [5.5, 4.9]) { S.box3(1.5, .1, .1, S.mat('#6d5b4c', .9), .02, p).position.y = y; for (const x of [-.62, -.3, .3, .62]) S.cyl(.045, .16, S.mat('#f1efe8', .3), 10, p).position.set(x, y + .13, 0); } p.position.z = -7; return p; });
  const bush = [...Array(14)].map((_, i) => { const m = S.add(new T.IcosahedronGeometry(1, 3), S.mat(i % 3 ? '#6f8462' : '#8a9466', 1)); const q = m.geometry.attributes.position; for (let j = 0; j < q.count; j++){ const f = 1 + noise(q.getX(j) * 2 + i * 9, q.getY(j) * 2, q.getZ(j) * 2) * .35; q.setXYZ(j, q.getX(j) * f, q.getY(j) * f, q.getZ(j) * f); } m.geometry.computeVertexNormals(); m.scale.set(1.2 + (i % 4) * .4, .8 + (i % 3) * .45, 1); m.userData = { x:i * 3.1, z:-9 - (i * 7 % 5) * 1.6 }; return m; });
  // 煙と湯気
  const tex = puffTex(T, 4), PN = 190, puffs = [...Array(PN)].map(() => { const m = new T.Sprite(new T.SpriteMaterial({ map:tex, transparent:true, depthWrite:false, opacity:0, fog:true })); m.visible = false; S.scene.add(m); return { m, a:9, L:1, p:new T.Vector3(), v:new T.Vector3(), r0:.2, r1:1, o:.6, w:0 }; }), rp = rng(21); let pi = 0;
  const emit = (x, y, z, vx, vy, vz, L, r0, r1, o, c) => { const q = puffs[pi = (pi + 1) % PN]; q.a = 0; q.L = L * (.8 + rp() * .4); q.p.set(x, y, z); q.v.set(vx, vy, vz); q.r0 = r0; q.r1 = r1 * (.8 + rp() * .4); q.o = o; q.w = (rp() - .5) * 1.2; q.m.material.color.set(c); q.m.material.rotation = rp() * TAU; };
  const V = [[0, 0], [1.2, 0], [7.6, 1, ease.inOutSine], [10.6, 1.06], [15, 0, ease.inOutSine], [16, 0]], TT = 16; let v = 0, dist = 1.15, qn = 0, beat = 0; const sur = new Spring(0, 1.6, .22), slack = new Spring(0, 2.2, .3), M4 = new T.Matrix4(), Q = new T.Quaternion(), P0 = new T.Vector3(), S1 = new T.Vector3(), E = new T.Euler();
  S.sim = (dt, t) => {
    const u = t % TT, th = -dist / Rw, pow = u > 1.2 && u < 10.4, tq = Math.abs(Math.sin(th)) + Math.abs(Math.cos(th)), goal = track(V, u) * 4.7; // 力は1回転に4つの山
    const a = (goal - v) * 6 + (pow ? (tq - 1.27) * 5.5 * (1 - goal / 7) : 0), nv = Math.max(0, v + a * dt); sur.to = -(nv - v) / dt * .012; v = u > 15 || u < 1.2 ? 0 : nv; dist += v * dt; sur.step(dt); slack.to = -sur.x * 1.5; slack.step(dt);
    const q = Math.floor((dist / Rw + .4) / (Math.PI / 2)); if (q !== qn){ qn = q; if (pow){ beat = 1; const f = clamp(1.25 - v * .1, .6, 1.2); for (let i = 0; i < 10; i++) emit(4.05 + (rp() - .5) * .14, 4.05 + i * .1, (rp() - .5) * .14, .3 + (rp() - .5) * .5, (2.2 + rp() * 1.7) * f, (rp() - .5) * .5, 2.8, .26, 1.25, 1, i % 3 ? '#ffffff' : '#c9c6c6'); } }
    beat = Math.max(0, beat - dt * 4); if (u > .8 && u < 4.6 && rp() < .5) for (const s of [1, -1]) if (rp() < .6) emit(3.4 + (rp() < .5 ? 0 : 1.25), .5, s * 1.25, (rp() - .3) * .8, -.1 + rp() * .3, s * (1.4 + rp() * 1.6), 1.5, .1, .85, .5, '#ffffff'); if (rp() < .05) emit(-.35, 3.75, 0, .1, 1.4, 0, 1.2, .05, .35, .5, '#ffffff');
    for (const p of puffs){ if (p.a >= p.L) continue; p.a += dt; const k = Math.exp(-1.7 * dt); p.v.x = p.v.x * k - (1 - k) * v * 1.05; p.v.y = p.v.y * k + (1 - k) * .5; p.v.z *= k; p.p.addScaledVector(p.v, dt); if (p.p.y < .1) p.p.y = .1; }
  };
  S.frame = () => {
    const th = -dist / Rw; body.position.x = sur.x; body[RC].z = sur.x * .05; loco.position.x = sur.x * .3; tend.position.x = slack.x;
    drv.forEach(({ g, side }) => { g[RC].z = th + (side < 0 ? -Math.PI / 2 : 0); }); small.forEach(([g, R]) => { g[RC].z = -dist / R; });
    for (const o of side){ const a = th + (o.s < 0 ? -Math.PI / 2 : 0), px = Math.cos(a) * Rc, py = Rw + Math.sin(a) * Rc, hy = .92, xh = px + Math.sqrt(LM * LM - (py - hy) ** 2);
      o.side.position.set(-1.86 + px, py, .93); o.mid.position.set(px, py, .93); span(o.main, px, py, xh, hy, 1.06); o.xh.position.set(xh, hy, 1.06); o.pr.position.set(xh + .75, hy, 1.06);
      // 弁を動かす腕：返りクランク → 偏心棒 → 揺れるリンク → 弁
      const ex = Math.cos(a + 1.75) * .19, ey = Rw + Math.sin(a + 1.75) * .19, d = Math.hypot(ex - px, ey - py); span(o.ret, px, py, ex, ey, 1.2); o.ret.scale.x = d; const LX = 1.5, LY = 1.47, k = ik2(LX, LY, ex, ey, .5, 1.62, 1), la = k.a + Math.PI / 2; span(o.ecc, ex, ey, k.ax, k.ay, 1.26); o.ecc.scale.x = Math.hypot(k.ax - ex, k.ay - ey) / 1.62; o.link.position.set(LX, LY, 1.2); o.link[RC].z = la;
      const bx = LX + Math.cos(la + Math.PI / 2) * -.22, byy = LY + Math.sin(la + Math.PI / 2) * -.22, vx = 2.95 + (bx - LX) * .8 + (xh - 2.62) * .12; span(o.rad, bx, byy, vx, 1.62, 1.2); o.rad.scale.x = Math.hypot(vx - bx, 1.62 - byy); span(o.comb, vx, 1.62, xh + .06, .66, 1.2); o.comb.scale.x = Math.hypot(xh + .06 - vx, .96); o.vs.position.set(vx + .42, 1.5, 1.06); }
    for (let i = 0; i < 60; i++){ M4.makeTranslation(mod(i * .62 - dist, 37.2) - 20, -.24, 0); slp.setMatrixAt(i, M4); } slp.instanceMatrix.needsUpdate = true; sp.forEach((p, i) => { E.set(p[3], p[3] * 2, 0); Q.setFromEuler(E); M4.compose(P0.set(mod(p[0] - dist, 24) - 11, p[1], p[2]), Q, S1.setScalar(p[4])); stone.setMatrixAt(i, M4); }); stone.instanceMatrix.needsUpdate = true;
    poles.forEach((p, i) => { p.position.x = mod(i * 9 - dist, 36) - 20; }); bush.forEach(m => { m.position.set(mod(m.userData.x - dist, 43) - 24, -.2, m.userData.z); });
    for (const p of puffs){ const k = p.a / p.L; p.m.visible = k < 1; if (k >= 1) continue; p.m.position.copy(p.p); p.m.scale.setScalar(2 * lerp(p.r0, p.r1, ease.outCubic(k))); p.m.material.opacity = p.o * Math.min(1, k * 9) * (1 - k); p.m.material.rotation += p.w * .006; }
  };
  S.scene.fog = new T.Fog('#e3d6c8', 11, 34);
}, { cam:[7.6, 1.7, 10.4], target:[.75, 2.5, 0], fov:31, fit:1.7, sun:3.4, sunColor:0xffdcb0, sunAt:[7, 6, 8], shadow:8, env:.55, exposure:1.05, bg:'linear-gradient(#7f9db3, #d9cfc4 66%, #cfc6b0)', still:4.9, label:'蒸気機関車が止まった所から動き出す。ピストンの往復が棒を通って動輪の回転になり、1回転に4回煙をはく' });
function G3(S, w){ return new S.G.RBox(.26, .16, w, 2, .02); }

/* ---------- 6. 旅客機の脚：とびら → 支えの折れ → 脚 → とびら の順番（3D・下から見上げる） ---------- */
items.gear = (el) => MX.view3(el, (S) => {
  const { T } = S, W = S.mat('#eef1f2', .38, .15), G = S.mat('#a9ab5a', .62, .1), GD = S.mat('#6f7440', .75, .1), ST = S.mat('#e8ecef', .12, 1), GR = S.mat('#8d969c', .4, .7), LG = S.mat('#cfd5d8', .35, .4), BK = S.mat('#1b1c1e', .8), HUB = S.mat('#c4cacd', .3, .8), RD = S.mat('#e4542c', .45), HOSE = S.mat('#2a2b2d', .6), LN = new T.MeshBasicMaterial({ color:'#a3adb3' });
  const PY = .85, air = S.group();
  const flat = (pts, y, d, mat, holes = [], p = air) => { const f = (a, C) => { const s = new C(); a.forEach(([x, z], i) => i ? s.lineTo(x, z) : s.moveTo(x, z)); s.closePath(); return s; }, s = f(pts, T.Shape); holes.forEach(q => s.holes.push(f(q, T.Path))); const g = new T.ExtrudeGeometry(s, { depth:d, bevelEnabled:false }); g.rotateX(Math.PI / 2); g.translate(0, y + d, 0); return S.add(g, mat, p); };
  // 翼の付け根の下面。車輪が入る四角と、脚が入る細い溝をつないだ穴
  const HO = [[-1.42, -4.15], [1.42, -4.15], [1.42, -2.5], [.52, -2.5], [.52, .5], [-.52, .5], [-.52, -2.5], [-1.42, -2.5]];
  flat([[4.6, -4.9], [3.6, -1], [.9, 9], [-1.9, 9], [-3.4, -1], [-4.4, -4.9]], 0, .07, W, [HO]); flat([[4.5, -4.9], [3.5, -1], [.85, 9], [-1.85, 9], [-3.3, -1], [-4.3, -4.9]], .5, .06, W, [HO]);
  { const lead = [[3.6, -1], [.9, 9]], c = S.cyl(.3, 10.4, W, 24, air); c.scale.set(1, 1, 1); c.position.set(2.3, .3, 4); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-2.7, 0, 10).normalize()); }
  // 胴体
  const bel = S.add(new T.CylinderGeometry(3.4, 3.4, 52, 96, 52, true), W, air); bel.rotation.z = Math.PI / 2; bel.position.set(-6, 3.0, -7.4); { const p = bel.geometry.attributes.position; for (let i = 0; i < p.count; i++){ const f = inv(8, 26, p.getY(i)) ** 1.6; p.setXYZ(i, p.getX(i) * (1 - .88 * f) + 3.2 * f, p.getY(i), p.getZ(i) * (1 - .9 * f)); } bel.geometry.computeVertexNormals(); } bel.material = S.mat('#eef1f2', .3, .2); S.box3(30, .13, .02, RD, 0, air).position.set(1, .85, -4.72);
  // 穴の内側（下塗りの黄緑）
  const wall = (x, y, z, a, b, c, m = G) => S.box3(a, b, c, m, 0, air).position.set(x, y, z); wall(0, 2.3, -1.9, 3.1, .06, 5, GD); wall(1.46, 1.15, -3.32, .06, 2.3, 1.75); wall(-1.46, 1.15, -3.32, .06, 2.3, 1.75); wall(0, 1.15, -4.19, 3, 2.3, .06); wall(.99, 1.15, -2.46, .95, 2.3, .06); wall(-.99, 1.15, -2.46, .95, 2.3, .06); wall(.56, 1.15, -1, .06, 2.3, 3); wall(-.56, 1.15, -1, .06, 2.3, 3); wall(0, 1.15, .54, 1.2, 2.3, .06);
  for (let i = 0; i < 4; i++) wall(-1.42 + i * .02, 1.15, -4 + i * .42, .1, 2.1, .06, GD); for (const [y, z] of [[1.7, -4.12], [1.5, -4.12]]){ const c = S.cyl(.035, 2.8, HOSE, 10, air); c.rotation.z = Math.PI / 2; c.position.set(0, y, z); }
  // 板の継ぎ目とびょう
  for (const [a, b] of [[[-3, -2.0], [-.6, -2.0]], [[.6, -2.0], [3.6, -2.0]], [[-3.1, 1.2], [2.8, 1.2]], [[-2.5, 3.4], [2.2, 3.4]], [[-2.2, 5.6], [1.6, 5.6]], [[1.7, -4.8], [1.7, 1.2]], [[-1.7, -4.8], [-1.7, 1.2]], [[0, 1.2], [0, 9]]]){ const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), m = S.add(new T.BoxGeometry(L, .004, .014), LN, air); m.castShadow = false; m.position.set((a[0] + b[0]) / 2, -.002, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(dz, dx); }
  { const n = 340, r = rng(2), im = new T.InstancedMesh(new T.CylinderGeometry(.012, .012, .008, 8), LN, n), m = new T.Matrix4(); let i = 0; for (const z of [-2.1, -1.9, 1.1, 1.3, 3.3, 3.5]) for (let x = -3; x < 3 && i < n; x += .12){ if (Math.abs(x) < .6 && z < .6) continue; m.makeTranslation(x, -.003, z); im.setMatrixAt(i++, m); } im.count = i; air.add(im); }
  for (const [x, z, a, b] of [[2.3, -.4, .7, .5], [2.35, -3.4, .5, .9], [-2.4, .2, .6, .8], [1.2, 2.2, .5, .5], [-1.0, 2.3, .8, .5], [.8, 4.5, .4, .7]]) for (const s of [-1, 1]){ for (const [w1, d1, X, Z] of [[a, .014, 0, s * b / 2], [.014, b, s * a / 2, 0]]){ const m = S.add(new T.BoxGeometry(w1, .004, d1), LN, air); m.castShadow = false; m.position.set(x + X, -.002, z + Z); } }
  const bea = S.add(new T.SphereGeometry(.13, 20, 12), new T.MeshStandardMaterial({ color:'#7a1408', emissive:'#ff3418', emissiveIntensity:0, roughness:.2 }), air); bea.position.set(2.5, -.02, 1.7); bea.scale.y = .9;
  // 大きいとびら（胴体側のちょうつがいで開く）
  const door = S.group(air); door.position.set(0, .03, -4.13); { const d = S.box3(2.8, .06, 1.6, W, .02, door); d.position.set(0, 0, .82); S.box3(2.66, .05, 1.46, G, .02, door).position.set(0, .05, .82); for (const x of [-1.0, -.35, .35, 1.0]) S.box3(.07, .1, 1.4, GD, .01, door).position.set(x, .1, .82); S.box3(2.4, .1, .07, GD, .01, door).position.set(0, .1, .82); for (const x of [-1.1, 1.1]) S.box3(.12, .16, .2, GR, .03, door).position.set(x, .08, .06); }
  const doorRod = [-.85, .85].map(x => { const a = S.cyl(.045, 1, GR, 14, air), b = S.cyl(.027, 1, ST, 14, air); return { x, a, b }; });
  // 脚
  const leg = S.group(air); leg.position.set(0, PY, 0); const ax = S.cyl(.13, 1.0, GR, 28, leg); ax.rotation.z = Math.PI / 2; const LEN = 3.2, up = S.cyl(.2, 1.85, LG, 36, leg); up.position.y = -.92; S.cyl(.235, .12, GR, 36, leg).position.y = -1.86; S.cyl(.235, .1, GR, 36, leg).position.y = -.55; const pist = S.cyl(.135, 1.5, ST, 32, leg); pist.position.y = -2.3; S.box3(.5, .34, .4, LG, .08, leg).position.y = -.06;
  const lug = S.box3(.3, .2, .34, GR, .05, leg); lug.position.set(0, -1.5, -.18); const lug2 = S.box3(.14, .2, .3, GR, .04, leg); lug2.position.set(.3, -.62, -.08);
  // ねじれ止めのはさみ
  const tq = [S.group(leg), S.group(leg)]; tq.forEach(g => slab(S, [[0, -.11], [.62, -.05], [.62, .05], [0, .11]], .06, GR, g, .012)); for (const s of [-1, 1]){ const h = S.add(new T.TubeGeometry(new T.CatmullRomCurve3([[.16 * s, -.2, .16], [.23 * s, -1.0, .17], [.22 * s, -1.9, .2], [.3 * s, -2.4, .24], [.16 * s, -3.0, .16]].map(p => new T.Vector3(...p))), 30, .022, 8), HOSE, leg); }
  // 台車と4つの車輪
  const bog = S.group(leg); S.box3(1.7, .22, .26, LG, .08, bog); S.cyl(.19, .36, GR, 28, bog).position.y = .1; const wh = []; const prof = [[.2, -.17], [.33, -.18], [.36, -.16], [.47, -.175], [.525, -.14], [.545, -.07], [.545, .07], [.525, .14], [.47, .175], [.36, .16], [.33, .18], [.2, .17]].map(p => new T.Vector2(...p));
  for (const x of [-.72, .72]){ const a = S.cyl(.09, 1.1, GR, 20, bog); a.rotation.x = Math.PI / 2; a.position.x = x; for (const z of [-.42, .42]){ const g = S.group(bog); g.position.set(x, 0, z); const t = S.add(new T.LatheGeometry(prof, 56), BK, g); t.rotation.x = Math.PI / 2; for (const q of [-.05, .05]){ const r = S.add(new T.TorusGeometry(.545, .008, 6, 56), S.mat('#0c0c0d', .9), g); r.position.z = q; } for (const s of [-1, 1]){ const d = S.cyl(.31, .03, HUB, 40, g); d.rotation.x = Math.PI / 2; d.position.z = s * .15; const c = S.cyl(.1, .08, GR, 24, g); c.rotation.x = Math.PI / 2; c.position.z = s * .18; for (let i = 0; i < 9; i++){ const h = S.cyl(.042, .035, BK, 14, g); h.rotation.x = Math.PI / 2; h.position.set(Math.cos(i / 9 * TAU) * .215, Math.sin(i / 9 * TAU) * .215, s * .152); } } wh.push(g); } }
  // 脚に付いた細いとびら
  const ld = S.group(leg); S.box3(1.0, 2.94, .05, W, .02, ld).position.set(0, -.98, PY - .03); S.box3(.9, 2.8, .04, G, .02, ld).position.set(0, -.98, PY - .07); for (const y of [-.35, -1.6]) S.box3(.1, .08, .62, GR, .02, ld).position.set(0, y, .5);
  // 折れる支え・引き込みの筒
  const R0 = [.95, -1.8], b1 = S.group(air), b2 = S.group(air), LB = 1.205; for (const g of [b1, b2]){ slab(S, [[0, -.1], [LB, -.075], [LB, .075], [0, .1]], .13, LG, g, .02); for (const x of [0, LB]){ const c = S.cyl(.1, .26, GR, 24, g); c.rotation.x = Math.PI / 2; c.position.x = x; } } const kn = S.cyl(.125, .1, RD, 24, air); kn.rotation.z = Math.PI / 2;
  const ram = S.cyl(.1, 1, GR, 24, air), rmr = S.cyl(.055, 1, ST, 20, air), band = S.cyl(.108, .06, RD, 24, air);
  const Y = new T.Vector3(0, 1, 0), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), bar = (m, a, b, f0, f1) => { v3.copy(b).sub(a); const L = v3.length(); v3.normalize(); m.quaternion.setFromUnitVectors(Y, v3); m.scale.y = f1 - f0; m.position.copy(a).addScaledVector(v3, (f0 + f1) / 2); return L; };
  // 雲
  const tex = puffTex(T, 9), rc = rng(8), cl = [...Array(26)].map((_, i) => { const m = new T.Sprite(new T.SpriteMaterial({ map:tex, transparent:true, opacity:.6, depthWrite:false, fog:false })); const far = i % 3; m.position.set((rc() - .5) * 90, -14 + rc() * 34, -34 - far * 9); const s = 9 + rc() * 15; m.scale.set(s * 1.9, s * .8, 1); m.userData = { v:6 - far * 1.4 }; S.scene.add(m); return m; });
  S.controls.minPolarAngle = Math.PI * .52; S.controls.maxPolarAngle = Math.PI * .86; const CAM = S.asp < 1.4 ? [6.8, -4.4, 2.7] : [6.6, -3.5, 2.5]; S.cam.position.set(...CAM); S.controls.update();
  const TT = 13, DO = [[0, 0], [.7, 0], [1.9, 1], [4.75, 1], [5.95, 0, ease.inOutSine], [7.3, 0], [8.4, 1], [10.6, 1], [11.8, 0, ease.inOutSine], [TT, 0]], TI = [[0, 1], [1.2, 1], [2.1, 0], [10.7, 0], [11.7, 1], [TT, 1]], LE = [[0, 0], [2.15, 0], [4.7, 1, ease.inOutSine], [8.45, 1], [10.45, 0, t => t * t * (1.9 - .9 * t)], [TT, 0]];
  const lock = new Spring(0, 7, .28), shake = new Spring(0, 9, .2); let sp = 0, on = 0;
  S.sim = (dt, t) => { const u = t % TT, L = track(LE, u); lock.to = u > 1.95 && u < 10.4 ? 1 : 0; lock.step(dt); const e = L > .999 ? 1 : L < .001 ? 0 : .5; if (e !== on){ if (e !== .5) shake.v += e ? 1.3 : -1.6; on = e; } shake.step(dt); sp += (L < .05 ? .9 : 0) * dt; };
  S.frame = (dt, t) => {
    const u = t % TT, d = track(DO, u, ease.inOutCubic), L = track(LE, u), ti = track(TI, u, ease.inOutSine), a = L * Math.PI / 2, k = L > 0 && L < 1 ? 0 : lock.x;
    air.position.y = shake.x * .02 + Math.sin(t * .9) * .025; air.rotation.x = Math.sin(t * .55) * .008; door.rotation.x = d * 1.5; leg.rotation.x = a;
    bea.material.emissiveIntensity = 3.2 * Math.max(0, 1 - Math.abs(mod(t, 1.4) - .3) / .16);
    const oy = -LEN + .0; bog.position.y = oy; pist.position.y = oy + .85; bog.rotation.z = ti * .36; wh.forEach(w => { w.rotation.z = -sp * TAU * .5; });
    { const p0 = [.2, -1.86], p1 = [.2, oy + .22], q = ik2(p0[1], p0[0], p1[1], p1[0], .62, .62, -1); tq[0].position.set(p0[0], p0[1], 0); tq[0].rotation.z = Math.atan2(q.ax - p0[1], q.ay - p0[0]); tq[1].position.set(p1[0], p1[1], 0); tq[1].rotation.z = Math.atan2(q.ax - p1[1], q.ay - p1[0]); }
    // 支え：両端の間がまっすぐなら支え、ひざが上へ折れると脚が上がる
    const at = [PY - 1.5 * Math.cos(a) + .34 * -Math.sin(-a) * 0 + .3 * Math.sin(a), -1.5 * Math.sin(a) - .3 * Math.cos(a)], K = ik2(R0[1], R0[0], at[1], at[0], LB, LB, 1), set = (g, z0, y0, z1, y1) => { g.position.set(0, y0, z0); g.rotation.set(0, -Math.PI / 2, 0); g.rotateZ(Math.atan2(y1 - y0, z1 - z0)); };
    const ky = K.ay + (L === 0 ? (1 - k) * -.02 : 0); set(b1, R0[1], R0[0], K.ax, ky); set(b2, K.ax, ky, at[1], at[0]); kn.position.set(0, ky, K.ax);
    v1.set(.42, 1.95, -.95); v2.set(.42, PY - .62 * Math.cos(a) + .1 * Math.sin(a), -.62 * Math.sin(a) - .1 * Math.cos(a)); const RL = v1.distanceTo(v2); bar(ram, v1, v2, 0, .92); bar(rmr, v1, v2, .5, RL); bar(band, v1, v2, .84, 1.84); band.scale.y = 1; band.position.copy(v1).addScaledVector(v3, .9);
    doorRod.forEach(o => { v1.set(o.x, 1.5, -3.9); v2.set(o.x, .11, .85).applyAxisAngle(new T.Vector3(1, 0, 0), door.rotation.x).add(door.position); const l = v1.distanceTo(v2); bar(o.a, v1, v2, 0, Math.min(1.1, l * .8)); bar(o.b, v1, v2, .4, l); });
    cl.forEach(c => { c.position.x -= c.userData.v * dt * (S.T0 === t ? 0 : 1); if (c.position.x < -48) c.position.x += 96; }); S.T0 = t;
  };
}, { cam:[5.3, 1, 5.0], target:[0, -.8, -1.75], fov:33, fit:1.5, sun:3.6, sunColor:0xffe8cf, sunAt:[7, -3.6, 7], shadow:6.5, env:.55, exposure:1.0, bg:'linear-gradient(#2f6a9c, #86afc9 55%, #f0d3b0)', still:3.3, label:'飛び立った旅客機の車輪が、とびらが開いてから内側へたたまれ、とびらが閉じるまで。下から見上げた立体' });

/* ---------- 7. ヘリコプターのつり荷：回転面 → 機体 → 荷物の順に傾く（3D） ---------- */
items.heli = (el) => MX.view3(el, (S) => {
  const { T } = S, Yl = S.mat('#f0b21a', .32, .1), Wh = S.mat('#f7f3e8', .4, .05), Dk = S.mat('#23282b', .5, .3), Mt = S.mat('#aeb6ba', .3, .85), Gl = S.mat('#17303a', .06, .5), Rd = S.mat('#c23a22', .7), Wd = S.mat('#a9774a', .85), Wd2 = S.mat('#7d5432', .9), warm = new T.MeshStandardMaterial({ color:'#ffdf9a', emissive:'#ffb84a', emissiveIntensity:.5, roughness:.4 });
  // 機体の丸い形：前後の位置ごとの太さをなめらかにつなぐ。窓は同じ形の一部を、色を変えて重ねる
  const prof = new T.CatmullRomCurve3([[2.02, .02], [1.93, .3], [1.62, .64], [1.1, .88], [.45, .99], [-.3, .98], [-1.0, .82], [-1.6, .55], [-2.3, .35], [-3.4, .25], [-5.0, .16], [-5.12, .02]].map(p => new T.Vector3(p[0], p[1], 0))), NU = 96, NA = 60, PR = prof.getPoints(NU);
  const patch = (mat, x0, x1, a0, a1, o, p) => { const v = [], ix = [], us = PR.filter(q => q.x >= x0 && q.x <= x1), n = Math.max(6, Math.round((a1 - a0) / TAU * NA)); us.forEach(q => { const yc = .5 * ease.inOutSine(inv(-.4, -3, q.x)); for (let j = 0; j <= n; j++){ const a = lerp(a0, a1, j / n), r = q.y + o; v.push(q.x + (o ? o * .3 : 0), yc + Math.sin(a) * r * (Math.sin(a) < 0 ? .86 : 1.02), Math.cos(a) * r * .92); } }); for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < n; j++){ const a = i * (n + 1) + j, b = a + n + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = mat.clone(); m.side = T.DoubleSide; return S.add(g, m, p); };
  const heli = S.group(), tilt = S.group(heli), yaw = S.group(tilt), D = Math.PI / 180;
  patch(Yl, -5.2, 2.1, 0, TAU, 0, yaw); patch(Wh, -5.2, 2.1, -140 * D, -40 * D, .006, yaw); patch(Gl, .72, 1.96, -14 * D, 78 * D, .01, yaw); patch(Gl, .72, 1.96, 102 * D, 194 * D, .01, yaw); for (const [x0, x1] of [[-.2, .55], [-1.0, -.35]]) for (const [a, b] of [[2, 46], [134, 178]]) patch(Gl, x0, x1, a * D, b * D, .01, yaw);
  S.box3(1.7, .42, .8, Yl, .18, yaw).position.set(-.35, 1.12, 0); S.box3(.5, .3, .84, Dk, .06, yaw).position.set(.42, 1.12, 0); for (const z of [-.3, .3]){ const e = S.cyl(.12, .5, Dk, 20, yaw); e.rotation.z = Math.PI / 2; e.position.set(-1.3, 1.14, z); }
  S.cyl(.09, .62, Mt, 20, yaw).position.set(-.1, 1.55, 0); slab(S, [[-4.5, .55], [-5.15, 1.75], [-5.5, 1.75], [-5.2, .5], [-5.35, -.15], [-5.05, -.15]], .07, Yl, yaw, .015); S.box3(.45, .05, 1.9, Yl, .02, yaw).position.set(-4.2, .52, 0); for (const z of [-.95, .95]) S.box3(.5, .42, .05, Wh, .02, yaw).position.set(-4.24, .52, z); S.box3(.5, .16, .09, Rd, .02, yaw).position.set(-5.3, 1.66, 0);
  const tr = S.group(yaw); tr.position.set(-5.22, 1.05, .16); for (let i = 0; i < 3; i++){ const b = S.box3(.72, .1, .02, Dk, .01, tr); const a = i / 3 * TAU; b.position.set(Math.cos(a) * .38, Math.sin(a) * .38, 0); b.rotation.z = a; } const td = S.add(new T.CircleGeometry(.76, 40), new T.MeshBasicMaterial({ color:'#30383c', transparent:true, opacity:.13, side:T.DoubleSide, depthWrite:false }), tr); td.castShadow = false;
  // そり
  const tube = (pts, r, m, p) => S.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), 40, r, 10), m, p); for (const z of [-1, 1]){ tube([[1.75, -1.18, z], [1.5, -1.38, z], [.9, -1.42, z], [-1.6, -1.42, z]], .055, Dk, yaw); for (const x of [.75, -1.0]) tube([[x, -.7, z * .3], [x, -.98, z * .72], [x, -1.4, z]], .045, Dk, yaw); }
  S.cyl(.08, .3, Mt, 14, yaw).position.set(-.1, -.98, 0);
  // 回転翼：4枚。遠心力で少し上へ反る
  const rot = S.group(tilt), hub = S.group(rot); rot.position.set(-.1, 1.88, 0); S.cyl(.2, .16, Dk, 28, hub); S.cyl(.32, .05, Mt, 28, rot).position.y = -.2; for (let i = 0; i < 4; i++){ const b = S.group(hub); b.rotation.y = i * Math.PI / 2; const q = S.group(b); q.rotation.z = .055; S.box3(.7, .06, .12, Mt, .02, q).position.x = .42; S.box3(3.7, .035, .26, Dk, .012, q).position.x = 2.55; S.box3(.34, .038, .264, Yl, .012, q).position.x = 4.2; }
  const blur = S.add(new T.RingGeometry(.5, 4.38, 96), new T.MeshBasicMaterial({ color:'#2c3438', transparent:true, opacity:.1, side:T.DoubleSide, depthWrite:false }), rot); blur.rotation.x = -Math.PI / 2; blur.position.y = .13; blur.castShadow = false; const rim = S.add(new T.RingGeometry(4.2, 4.38, 96), new T.MeshBasicMaterial({ color:'#f0b21a', transparent:true, opacity:.42, side:T.DoubleSide, depthWrite:false }), rot); rim.rotation.x = -Math.PI / 2; rim.position.y = .235; rim.castShadow = false;
  // 山小屋（原点は屋根のつり点の高さ）
  const hut = S.group(), HB = [1.05, .75]; S.box3(2.1, 1.15, 1.5, Wd, .03, hut).position.y = -1.35; for (let i = 0; i < 6; i++) S.box3(2.14, .03, 1.54, Wd2, 0, hut).position.y = -.9 - i * .19; const gab = slab(S, [[-.75, 0], [.75, 0], [0, .72]], 2.08, Wd, hut, 0); gab.rotation.y = Math.PI / 2; gab.position.y = -.78; for (const s of [-1, 1]){ const r = S.box3(2.5, .08, 1.14, Rd, .02, hut); r.position.set(0, -.44, s * .47); r.rotation.x = s * .765; for (let i = 0; i < 7; i++){ const b = S.box3(.05, .1, 1.14, S.mat('#9c2c18', .8), .01, hut); b.position.set(-1.1 + i * .367, -.43, s * .47); b.rotation.x = s * .765; } }
  S.box3(.24, .6, .24, S.mat('#8c8580', .9), .02, hut).position.set(-.65, -.1, -.3); S.box3(.5, .85, .05, Wd2, .02, hut).position.set(-.45, -1.5, .77); for (const x of [.45]){ S.box3(.62, .5, .04, Wh, .02, hut).position.set(x, -1.28, .765); S.box3(.5, .38, .05, warm, .01, hut).position.set(x, -1.28, .77); S.box3(.03, .4, .07, Wh, 0, hut).position.set(x, -1.28, .77); S.box3(.5, .03, .07, Wh, 0, hut).position.set(x, -1.28, .77); } { const s = S.box3(.04, .38, .5, warm, .01, hut); s.position.set(1.06, -1.28, 0); } S.box3(2.4, .12, 1.75, Wd2, .03, hut).position.y = -1.97;
  const cab = [...Array(5)].map((_, i) => S.cyl(i ? .022 : .035, 1, Dk, 10)), ringM = S.add(new T.TorusGeometry(.12, .035, 10, 24), Mt);
  // 地面・木・遠い山
  const H = (x, z) => -2.1 + fb(x * .06, z * .06) * 3.2 + Math.max(0, -z - 9) * .16, gg = new T.PlaneGeometry(120, 70, 120, 70); gg.rotateX(-Math.PI / 2); gg.translate(0, 0, -20); { const p = gg.attributes.position, c = new Float32Array(p.count * 3), A = new T.Color('#8fa36b'), B = new T.Color('#c6b978'), C = new T.Color(); for (let i = 0; i < p.count; i++){ const x = p.getX(i), z = p.getZ(i); p.setY(i, H(x, z)); C.copy(A).lerp(B, clamp(.5 + noise(x * .13, z * .13) * .9)); c.set([C.r, C.g, C.b], i * 3); } gg.setAttribute('color', new T.BufferAttribute(c, 3)); gg.computeVertexNormals(); } S.add(gg, new T.MeshStandardMaterial({ vertexColors:true, roughness:1 })).castShadow = false;
  const r = rng(12), TN = 210, trees = []; while (trees.length < TN){ const x = (r() - .5) * 78, z = 4 - r() * 34; if (z > -3.4) continue; trees.push({ x, z, y:H(x, z), s:.55 + r() * .75, sw:0 }); } const crown = new T.InstancedMesh(new T.ConeGeometry(.62, 2.3, 9), new T.MeshStandardMaterial({ roughness:.95 }), TN), trunk = new T.InstancedMesh(new T.CylinderGeometry(.08, .11, .7, 7), Wd2, TN); crown.castShadow = trunk.castShadow = crown.receiveShadow = true; S.scene.add(crown, trunk); { const c = new T.Color(); trees.forEach((q, i) => crown.setColorAt(i, c.set(['#3f6b4f', '#4e7a52', '#5f8650', '#d08a35'][r() < .1 ? 3 : Math.floor(r() * 3)]))); }
  for (let i = 0; i < 11; i++){ const m = S.add(new T.ConeGeometry(9 + r() * 7, 10 + r() * 10, 7, 5), S.mat(i % 2 ? '#7d93a0' : '#8b9ea6', 1)); { const p = m.geometry.attributes.position; for (let j = 0; j < p.count; j++){ const k = noise(p.getX(j) * .4 + i, p.getY(j) * .4, p.getZ(j) * .4); p.setX(j, p.getX(j) * (1 + k * .35)); p.setZ(j, p.getZ(j) * (1 + k * .35)); } m.geometry.computeVertexNormals(); } m.position.set(-62 + i * 12.5 + r() * 5, 1, -52 - r() * 12); m.castShadow = false; }
  S.scene.fog = new T.Fog('#dfe7e2', 17, 78);
  // 動き：行きたい位置 → 必要な加速度 → 回転面の傾き → 機体 → 荷物（ひもの計算）
  const TT = 18, RUN = 15, xr = (t) => { const u = mod(t, TT); return -RUN / 2 + RUN * (ease.inOutSine(inv(1, 6.2, u)) - ease.inOutSine(inv(10, 15.2, u))); }, acc = (t) => (xr(t + .08) - 2 * xr(t) + xr(t - .08)) / .0064, YW = [[0, 0], [7.7, 0], [9.9, Math.PI], [16.7, Math.PI], [18, TAU]];
  let hx = xr(0), dk = 0; const body = new Spring(0, .62, .42), roll = new Spring(0, .7, .4), ALT = 6.3, hook = new T.Vector3(); const rl = 1.75, sl = Math.hypot(1.05, .75, 1.15), P0 = [{ x:0, y:0, z:0, fix:true }, { x:0, y:-rl, z:0 }]; for (const [a, b] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) P0.push({ x:a * HB[0], y:-rl - 1.15, z:b * HB[1] });
  P0.forEach(p => { p.x += hx; p.y += ALT - 1.12; }); const V = new Verlet(P0, [[0, 1, rl], ...[2, 3, 4, 5].map(i => [1, i, sl]), [2, 3, 2.1], [4, 5, 2.1], [3, 4, 1.5], [2, 5, 1.5], [2, 4, Math.hypot(2.1, 1.5)], [3, 5, Math.hypot(2.1, 1.5)]], { g:[0, -9.8, 0], drag:.9972, it:26 }), cy = { x:hx, y:4.0 };
  S.sim = (dt, t) => { hx = xr(t); dk = damp(dk, Math.atan(acc(t + .3) / 9.8), 9, dt); body.to = dk; body.step(dt); roll.to = Math.sin(t * .8) * .02; roll.step(dt); heli.position.set(hx, ALT + Math.sin(t * 1.1) * .09 - Math.abs(body.x) * .8, 0); tilt.rotation.z = -body.x; tilt.rotation.x = roll.x; heli.updateMatrixWorld(true); hook.set(-.0, -1.12, 0); tilt.localToWorld(hook); const h = V.p[0]; h.x = hook.x; h.y = hook.y; h.z = hook.z; V.step(dt); cy.x = damp(cy.x, hx * .9 + V.p[1].x * .1, 2.4, dt); };
  S.sim(1 / 60, 0);
  const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion(), A = new T.Vector3(), B = new T.Vector3(), UP = new T.Vector3(0, 1, 0), E = new T.Euler(), one = new T.Vector3(), base = new T.Vector3(...(S.asp < 1.2 ? [4.6, .9, 17.5] : [4.6, .5, 14.8]));
  if (S.controls) S.controls.enabled = true; let last = null;
  S.frame = (dt, t) => {
    rot.rotation.z = -(dk - body.x); hub.rotation.y = -t * 5.3 * TAU; tr.rotation.z = -t * 9.1 * TAU; yaw.rotation.y = track(YW, mod(t, TT), ease.inOutCubic);
    const c = V.p.slice(2); X.set(c[0].x + c[3].x - c[1].x - c[2].x, c[0].y + c[3].y - c[1].y - c[2].y, c[0].z + c[3].z - c[1].z - c[2].z).normalize(); Z.set(c[0].x + c[1].x - c[2].x - c[3].x, c[0].y + c[1].y - c[2].y - c[3].y, c[0].z + c[1].z - c[2].z - c[3].z).normalize(); Y.crossVectors(Z, X).normalize(); Z.crossVectors(X, Y); M.makeBasis(X, Y, Z); hut.quaternion.setFromRotationMatrix(M); hut.position.set((c[0].x + c[1].x + c[2].x + c[3].x) / 4, (c[0].y + c[1].y + c[2].y + c[3].y) / 4, (c[0].z + c[1].z + c[2].z + c[3].z) / 4).addScaledVector(Y, .78);
    cab.forEach((m, i) => { const a = V.p[i ? 1 : 0], b = V.p[i ? i + 1 : 1]; A.set(a.x, a.y, a.z); B.set(b.x, b.y, b.z); const L = A.distanceTo(B); m.position.copy(A).add(B).multiplyScalar(.5); m.scale.y = L; m.quaternion.setFromUnitVectors(UP, B.sub(A).normalize()); }); ringM.position.set(V.p[1].x, V.p[1].y, V.p[1].z);
    trees.forEach((q, i) => { const dx = q.x - hx, dz = q.z, d = Math.hypot(dx, dz), w = Math.max(0, 1 - Math.abs(d - 4) / 6) * .16 * (1 + .5 * Math.sin(t * 9 + i * 2.3)); E.set(dz / (d + .1) * w, 0, -dx / (d + .1) * w); Q.setFromEuler(E); one.setScalar(q.s); A.set(0, 1.55 * q.s, 0).applyQuaternion(Q); M.compose(B.set(q.x + A.x, q.y + A.y, q.z + A.z), Q, one); crown.setMatrixAt(i, M); M.compose(B.set(q.x, q.y + .3 * q.s, q.z), Q, one); trunk.setMatrixAt(i, M); }); crown.instanceMatrix.needsUpdate = trunk.instanceMatrix.needsUpdate = true;
    // カメラは横へ追いかける（ドラッグで回した向きは保つ）
    const cx = cy.x; if (last === null){ S.controls.target.set(cx, 5.05, 0); S.cam.position.set(cx + base.x, 5.05 + base.y, base.z); } else { S.controls.target.x += cx - last; S.cam.position.x += cx - last; } last = cx; S.sun.position.set(cx + 6, 15, 8); S.sun.target.position.set(cx, 1, 0);
  };
}, { cam:[4.6, 6.2, 14.6], target:[0, 5.05, 0], fov:35.5, fit:1.25, sun:3.2, sunColor:0xffefd2, shadow:11, env:.5, bg:'linear-gradient(#a9c6d3, #dfe7e2 62%, #dfe7e2)', still:5.3, label:'ヘリコプターが小さな山小屋をつり下げて運ぶ。回転面が先に傾き、機体が付いて傾き、荷物は遅れて振れる' });
function fb(x, y){ return MX.fbm(x, y, 0, 3); }

/* ---------- 8. 船の横揺れと復元力（版画風の2D。沈んだ形から浮力を計算する） ---------- */
items.ship = (el) => { let st; const stop = MX.view2(el, (S) => {
  const { g, w, h } = S, k = Math.min(h / 15.6, w / 15), y0 = h * .7, r = rng(6), PAPER = '#f3ead6', INK = '#1d3148', SEA = '#2b5a70', SKY = '#a9c3c4', RED = '#d5472b';
  const HULL = [[0, -3.1], [1.5, -3.0], [2.9, -2.3], [3.75, -.9], [4.25, .9], [4.7, 2.5], [-4.7, 2.5], [-4.25, .9], [-3.75, -.9], [-2.9, -2.3], [-1.5, -3.0]], YG = [-1, -.2, .5], gust = (t) => .045 * Math.max(0, Math.sin(TAU * t / 13 - 1.2)) ** 2;
  const W = [{ a:.85, T:6.4 }, { a:.3, T:4.1, p:1.3 }, { a:.1, T:2.2, p:4 }].map(q => ({ ...q, w:TAU / q.T, k:(TAU / q.T) ** 2 / 9.8, p:q.p || 0 }));
  const eta = (x, t) => W.reduce((s, q) => s + q.a * Math.cos(q.k * x - q.w * t + q.p), 0), slope = (x, t) => W.reduce((s, q) => s - q.a * q.k * Math.sin(q.k * x - q.w * t + q.p), 0);
  const area = (P) => { let A = 0, X = 0, Y = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; A += c; X += (p[0] + q[0]) * c; Y += (p[1] + q[1]) * c; }); A /= 2; return A ? { A:Math.abs(A), x:X / 6 / A, y:Y / 6 / A } : { A:0, x:0, y:0 }; };
  const cut = (P, x, y, s) => { const f = (p) => p[1] - (y + s * (p[0] - x)), o = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = f(p), b = f(q); if (a <= 0) o.push(p); if (a * b < 0){ const u = a / (a - b); o.push([lerp(p[0], q[0], u), lerp(p[1], q[1], u)]); } }); return o; };
  const A0 = area(cut(HULL, 0, 0, 0)).A, K2 = 14.7; let yg = YG[1], z = yg, vz = 0, f = .1, vf = 0, sub = [], B = { x:0, y:-1, A:A0 }, F = [0, 1];
  const loc = (x, y) => [Math.cos(f) * x - Math.sin(f) * (y - yg), z + Math.sin(f) * x + Math.cos(f) * (y - yg)];
  const lamp = { a:0, v:0 }, fen = [-1, 1].flatMap(s => [.35, 1.3].map(u => ({ s, u, a:0, v:0 }))), drops = []; let vf0 = 0;
  S.sim = (dt, t) => {
    const ng = YG[st.g]; if (ng !== yg){ const d = (ng - yg) * Math.min(1, dt * 3); z += d * Math.cos(f); yg += d; }
    for (let i = 0; i < 4; i++){ const H = dt / 4, s = slope(0, t), e = eta(0, t), ev = (eta(0, t + .02) - e) / .02, P = HULL.map(p => loc(...p)); sub = cut(P, 0, e, s); B = area(sub); const n = Math.hypot(1, s), nx = -s / n, ny = 1 / n, q = B.A / A0 * 9.8; F = [nx, ny]; // 浮力は水面に直角
      vz += (q * ny - 9.8 - 2.4 * (vz - ev)) * H; const M = (B.x * ny - (B.y - z) * nx) * q; vf += (M / K2 - gust(t) - .09 * vf - .3 * vf * Math.abs(vf)) * H; z += vz * H; f += vf * H; }
    const al = (vf - vf0) / dt; vf0 = vf; const pend = (o, L, ax, c) => { o.v += (-(9.8 * Math.sin(o.a) + ax * Math.cos(o.a)) / L - c * o.v) * dt; o.a += o.v * dt; }; pend(lamp, .75, -al * 8.4, .35); fen.forEach(o => { pend(o, .8, -al * 2, .9); const wall = f + o.s * -.2; if (o.s > 0 ? o.a < wall : o.a > wall){ o.a = wall; o.v *= -.25; } });
    // しぶき：船べりが水をたたいたとき
    for (const s of [-1, 1]){ const p = loc(4.35 * s, 1.2), v = -vf * 4.35 * s - vz * -0, d = eta(p[0], t) - p[1]; if (d > -.7 && -s * vf > .13 && r() < .5) drops.push({ x:p[0] + s * .2, y:eta(p[0], t), vx:s * (1 + r() * 2.6), vy:2.2 + r() * 3.2, a:0, z:.07 + r() * .13 }); } for (let i = drops.length - 1; i >= 0; i--){ const d = drops[i]; d.vy -= 9.8 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.a += dt; if (d.a > .3 && d.y < eta(d.x, t)) drops.splice(i, 1); }
  };
  // 彫り跡：両端がとがった短い線
  const nick = (x, y, a, L, T) => { const c = Math.cos(a), s = Math.sin(a); g.moveTo(x - c * L, y - s * L); g.quadraticCurveTo(x - s * T, y + c * T, x + c * L, y + s * L); g.quadraticCurveTo(x + s * T, y - c * T, x - c * L, y - s * L); };
  const X = (x) => w / 2 + x * k, Y = (y) => y0 - y * k, span = w / k / 2 + 3, marks = []; for (let j = 0; j < 12; j++){ const d = .32 + j * .5 + j * j * .03; for (let x = -span - r() * 2; x < span; x += 1.7 + r() * 1.5 + j * .12) marks.push({ x, d:d + (r() - .5) * .2, L:.35 + r() * .75, T:.1 + r() * .1 }); }
  const skyM = []; for (let i = 0; i < 120; i++) skyM.push({ x:r() * w, y:r() * (y0 - k * 1.2), L:(.5 + r() * 1.9) * k, T:(.03 + r() * .06) * k }); const grain = [...Array(260)].map(() => [r() * w, r() * h, r() * 1.4]);
  const gull = [...Array(5)].map((_, i) => ({ x:r(), y:.1 + r() * .22, p:r() * 6, s:.6 + r() * .5 }));
  const P2 = (pts) => { g.beginPath(); pts.forEach((p, i) => { const q = loc(...p); i ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1])); }); g.closePath(); }, fill = (pts, c) => { P2(pts); g.fillStyle = c; g.fill(); }, rc = (x, y, W1, H1) => [[x, y], [x + W1, y], [x + W1, y + H1], [x, y + H1]], ln = (a, b, W1, c) => { const p = loc(...a), q = loc(...b); g.strokeStyle = c; g.lineWidth = W1 * k; line(g, [[X(p[0]), Y(p[1])], [X(q[0]), Y(q[1])]]); g.stroke(); };
  S.frame = (dt, t) => {
    g.fillStyle = SKY; g.fillRect(0, 0, w, h); const mx = w * (w > 600 ? .2 : .2), my = h * .27; g.fillStyle = PAPER; g.beginPath(); g.arc(mx, my, 1.9 * k, 0, TAU); g.fill();
    g.beginPath(); skyM.forEach(m => { const x = mod(m.x + t * 3, w + 80) - 40, d = Math.hypot(x - mx, m.y - my); if (d > 2.4 * k) nick(x, m.y, 0, m.L, m.T); }); g.fill(); g.beginPath(); for (let i = 0; i < 30; i++){ const a = i / 30 * TAU; nick(mx + Math.cos(a) * 2.55 * k, my + Math.sin(a) * 2.55 * k, a, k * (i % 2 ? .3 : .16), k * .05); } g.fill();
    g.strokeStyle = INK; g.lineCap = 'round'; gull.forEach(q => { const x = mod(q.x * w - t * 14 * q.s, w + 60) - 30, y = q.y * h, f1 = Math.sin(t * 4.2 * q.s + q.p) * .22, s = k * .62 * q.s; g.lineWidth = k * .09; g.beginPath(); g.moveTo(x - s, y - s * f1 * 1.6); g.quadraticCurveTo(x - s * .4, y - s * (.35 + f1), x, y); g.quadraticCurveTo(x + s * .4, y - s * (.35 + f1), x + s, y - s * f1 * 1.6); g.stroke(); });
    // 遠い波
    for (const [o, c, q] of [[1.15, '#6f98a3', .5], [.55, '#467787', .75]]){ g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= w + 8; i += 8) g.lineTo(i, Y(o + eta((i - w / 2) / k * 1.5 + o * 23, t * .9 + o * 4) * q * .5)); g.lineTo(w, h); g.fill(); }
    // 手前の海
    const surf = []; for (let i = -8; i <= w + 8; i += 6){ const x = (i - w / 2) / k; surf.push([i, Y(eta(x, t))]); } g.fillStyle = SEA; g.beginPath(); g.moveTo(-8, h); surf.forEach(p => g.lineTo(...p)); g.lineTo(w + 8, h); g.fill();
    // 水の粒はその場で円を描き、深いほど小さく動く。彫り跡をその動きに乗せる
    g.fillStyle = 'rgba(243,234,214,.86)'; g.beginPath(); marks.forEach(m => { let x = m.x, y = -m.d, s = 0; for (const q of W){ const e = Math.exp(-q.k * m.d) * q.a, a = q.k * m.x - q.w * t + q.p; x -= e * Math.sin(a); y += e * Math.cos(a); s -= e * q.k * Math.sin(a); } const fx = 1 - inv(2, 8, m.d) * .55; nick(X(x), Y(y), -Math.atan(s), m.L * k * fx, m.T * k * fx); }); g.fill();
    // 船：帆柱・綱・操だ室・船体
    g.lineCap = 'round'; ln([0, 2.4], [0, 9.6], .2, INK); ln([-1.7, 8.2], [1.7, 8.2], .13, INK); ln([-4.4, 2.6], [0, 9.3], .045, INK); ln([4.4, 2.6], [0, 9.3], .045, INK); ln([-1.65, 8.2], [0, 9.3], .045, INK); ln([1.65, 8.2], [0, 9.3], .045, INK);
    { const p = loc(1.5, 8.2), L = .75, q = [p[0] + Math.sin(lamp.a) * L, p[1] - Math.cos(lamp.a) * L]; g.strokeStyle = INK; g.lineWidth = k * .06; line(g, [[X(p[0]), Y(p[1])], [X(q[0]), Y(q[1])]]); g.stroke(); g.save(); g.translate(X(q[0]), Y(q[1])); g.rotate(-lamp.a); g.fillStyle = 'rgba(255,214,120,.35)'; g.beginPath(); g.arc(0, k * .3, k * .95, 0, TAU); g.fill(); g.fillStyle = INK; g.fillRect(-k * .28, -k * .06, k * .56, k * .14); g.fillStyle = '#ffd36a'; g.fillRect(-k * .21, k * .08, k * .42, k * .46); g.fillStyle = INK; g.fillRect(-k * .28, k * .52, k * .56, k * .12); g.fillRect(-k * .03, k * .06, k * .06, k * .5); g.restore(); }
    { const q = loc(0, 10.4), p = loc(0, 9.6), d = Math.sin(t * 5) * .15, u = gust(t) / .045; if (u > .02){ g.fillStyle = PAPER; g.beginPath(); for (let i = 0; i < 9; i++){ const x = mod(i * 5.3 + t * 15, 34) - 17; nick(X(x), Y(5.2 + (i * 2.7 % 6)), 0, k * 2.1 * u, k * .08 * u); } g.fill(); } g.fillStyle = RED; line(g, [[X(p[0]), Y(p[1])], [X(p[0] + .1), Y(p[1] - .75)], [X(p[0] + 1.5), Y(p[1] - .5 + d)]], 1); g.fill(); }
    fill(rc(-2.7, 2.3, 5.4, 3.0), PAPER); fill([[-3.0, 5.2], [3.0, 5.2], [2.7, 5.75], [-2.7, 5.75]], INK); for (const x of [-2.2, -.65, .9]) fill(rc(x, 3.75, 1.3, 1.0), INK); g.fillStyle = PAPER; for (const x of [-2.2, -.65, .9]){ fill([[x + .15, 3.75], [x + .45, 3.75], [x + .85, 4.75], [x + .55, 4.75]], 'rgba(243,234,214,.55)'); } for (let i = 0; i < 5; i++) ln([-2.6, 2.7 + i * .2], [2.6, 2.7 + i * .2], .035, 'rgba(29,49,72,.5)'); for (const x of [-1.2, 1.2]){ const p = loc(x, 6.1); fill(rc(x - .22, 5.7, .44, .55), PAPER); g.fillStyle = x < 0 ? '#2c7a5b' : RED; g.beginPath(); g.arc(X(p[0]), Y(p[1]), k * .14, 0, TAU); g.fill(); }
    fill(HULL, INK); g.save(); P2(HULL); g.clip(); fill(rc(-5, 1.95, 10, .3), PAPER); g.fillStyle = PAPER; g.beginPath(); for (let j = 0; j < 9; j++){ const y = 1.55 - j * .52; for (let i = -7; i < 8; i++){ const x = i * .78 + (j % 2) * .39 + Math.sin(i * 7 + j * 3) * .1, p = loc(x, y - Math.abs(x) * -.05); nick(X(p[0]), Y(p[1]), -f - x * .012, k * (.3 - j * .015), k * .045); } } g.fill(); g.restore(); ln([-4.75, 2.5], [4.75, 2.5], .22, INK); ln([0, 1.9], [0, -3.1], .14, PAPER); ln([0, 1.9], [0, -3.1], .05, INK);
    fen.forEach(o => { const p = loc(o.s * (4.62 - (1.5 - o.u) * .05), 2.45), L = .55 + o.u * .6, q = [p[0] + Math.sin(o.a) * L, p[1] - Math.cos(o.a) * L]; if (o.u > 1) return; g.strokeStyle = PAPER; g.lineWidth = k * .07; line(g, [[X(p[0]), Y(p[1])], [X(q[0]), Y(q[1])]]); g.stroke(); g.lineWidth = k * .24; g.strokeStyle = INK; g.beginPath(); g.arc(X(q[0]), Y(q[1] - .4), k * .42, 0, TAU); g.stroke(); g.lineWidth = k * .05; g.strokeStyle = PAPER; g.beginPath(); g.arc(X(q[0]), Y(q[1] - .4), k * .42, 0, TAU); g.stroke(); });
    // 沈んでいる部分（押しのけた水）を朱色の斜線で
    if (sub.length > 2){ g.save(); line(g, sub.map(p => [X(p[0]), Y(p[1])]), 1); g.clip(); g.fillStyle = 'rgba(213,71,43,.42)'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,206,178,.8)'; g.lineWidth = Math.max(1.2, k * .07); g.beginPath(); for (let i = -30; i < 30; i++){ g.moveTo(X(i * .55 - 6), Y(-7)); g.lineTo(X(i * .55 + 6), Y(5)); } g.stroke(); g.restore(); }
    // 水ぎわの白い線としぶき
    g.fillStyle = PAPER; g.beginPath(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++){ const x = s * (4.7 + i * .85 + Math.sin(t * 2 + i) * .12), y = eta(x, t) + .06; nick(X(x), Y(y), -Math.atan(slope(x, t)), k * (.5 - i * .07), k * .13); } g.fill(); drops.forEach(d => { g.beginPath(); g.ellipse(X(d.x), Y(d.y), k * d.z, k * d.z * 1.5, Math.atan2(d.vx, d.vy), 0, TAU); g.fill(); });
    // 力の矢印
    const arrow = (x, y, dx, dy, c) => { const a = Math.atan2(-dy, dx), L = Math.hypot(dx, dy) * k, H = k * .62; g.save(); g.translate(X(x), Y(y)); g.rotate(a); for (const [cc, o] of [[PAPER, k * .13], [c, 0]]){ g.fillStyle = cc; line(g, [[0, -k * .15 - o], [L - H, -k * .15 - o], [L - H, -k * .42 - o], [L + o * 1.8, 0], [L - H, k * .42 + o], [L - H, k * .15 + o], [0, k * .15 + o]], 1); g.fill(); } g.restore(); }, dot = (x, y, c) => { for (const [cc, q] of [[PAPER, .42], [c, .29]]){ g.fillStyle = cc; g.beginPath(); g.arc(X(x), Y(y), k * q, 0, TAU); g.fill(); } };
    const G = loc(0, yg), up = 2.5 * clamp(B.A / A0, .3, 1.5); arrow(G[0], G[1] + 2.9, 0, -2.45, '#ffd36a'); arrow(B.x - F[0] * (up + .45), B.y - F[1] * (up + .45), F[0] * up, F[1] * up, RED); dot(G[0], G[1], '#ffd36a'); dot(B.x, B.y, RED);
    const lab = (s, x, y, al, c) => { g.font = `700 ${w > 600 ? 13.5 : 12}px ${FONT}`; const L = g.measureText(s).width + 14; const X0 = al > 0 ? X(x) + k * .7 : X(x) - k * .7 - L; g.fillStyle = PAPER; rr(g, X0, Y(y) - 11, L, 22, 3); g.fill(); g.fillStyle = c; g.textBaseline = 'middle'; g.fillText(s, X0 + 7, Y(y) + 1); }, sd = 1; if (w > 600){ lab('重心', G[0] - sd * 5.4, G[1] - .7, -sd, INK); g.strokeStyle = PAPER; g.lineWidth = 2; line(g, [[X(G[0]), Y(G[1])], [X(G[0] - sd * 6), Y(G[1] - .7)]]); g.stroke(); line(g, [[X(B.x), Y(B.y)], [X(B.x + sd * 5.8), Y(B.y - .6)]]); g.stroke(); lab('浮力の中心', B.x + sd * 5.2, B.y - .6, sd, '#9c2a12'); dot(G[0], G[1], '#ffd36a'); dot(B.x, B.y, RED); }
    g.fillStyle = 'rgba(243,234,214,.5)'; grain.forEach(q => g.fillRect(q[0], q[1], q[2], q[2])); g.lineCap = 'butt';
  };
}, { still:8.2, label:'波を横から受けて揺れる漁船を、正面から見た版画風の絵。沈んだ側へ浮力の中心が動き、船を起こす' });
  st = MX.panel(el, [['g', '重心の高さ', ['重心が低い', 'ふつう', '高い'], 1]]); return stop; };

TABS.push({ id:'vehicle', label:'乗り物', icon:'▷',
  intro:'走る・引く・飛ぶ・浮かぶ乗り物を、<b>重さ・ばね・慣性の遅れ</b>から計算して動かします。どの見本も「力の元が先に動き、つながった物があとから付いてくる」順番が主役です。画面の部品に重さを感じさせたいときの手本にもなります。',
  sections:[
{ title:'地面の上：ばねと重さ', layout:'cards lg', items:[
{ name:'でこぼこ道のサスペンション', en:'Suspension Travel', wide:true, h:390, init:items.bump, tags:['2D', 'ばね', '荷重'],
  desc:'車輪は路面のとおりに跳ね、車体は<b>ばねの分だけ遅れて</b>、大きくゆっくり揺れます。後ろに残る2本の線が、同じ道を通った車輪と車体のちがいです。乗り物のゲーム、重さのある画面部品、しくみの解説に使えます。',
  recipe:[['車体の揺れ', '1.2Hz・減衰の比 0.3（弱い 0.08／強い 0.85）'], ['車輪の揺れ', '11.5Hz（車体の約10倍の細かさ）'], ['車輪の重さ', '車体の 1/10'], ['速さ', '4.1m/秒・こぶの高さ 10〜20cm'], ['計算の刻み', '1/1200秒']],
  reduce:'後ろの車輪がこぶに乗り上げた瞬間の1枚で止まります。',
  prompt:'横から見た箱形の小さな車が、でこぼこ道を左から右へ走り続ける見本を Canvas 2D で作ってください。車は画面の少し右に固定し、道のほうを 4.1m/秒 で左へ流します。\n・動きは絵合わせでなく計算で：車体（重さ1）と前後の車輪（重さ0.1）を、ばねと減衰でつなぎます。車体の揺れは 1.2Hz・減衰の比 0.3、タイヤのばねは車輪だけで 11.5Hz。1/1200秒刻みで解き、タイヤは路面を押すだけ（引っ張らない）にして、こぶの後で一瞬浮くようにします。車体は前後の力の差で傾きます。\n・道：高さ20cmと13cmのこぶ、細かい波が5つ、深さ15cmの穴、小さな段が2つ。27mで一周。タイヤは円なので、角を丸めて受けます。\n・ばねは車輪の手前に太い朱色のコイルで描き、縮むと詰まって見えるようにします。\n・車の後ろに、車輪の中心が通った朱色の線と、車体が通った深緑の線を残します。\n・遅れて動く物：屋根の荷物（2.6Hz）、細いアンテナ（1.7Hz・よく揺れる）、運転する人の頭。\n・色：砂色の空 #f2d9ae、土色の丘3枚（奥ほど遅く流す）、車は深緑 #2d7274 と生成り #f3e8cd、強い色は朱 #e2502b だけ。\n・「揺れを止める強さ」を弱い・ちょうどよい・強いで切り替えられるようにします。',
  code:'// f：ばねと減衰が車体を押す力、t：タイヤが路面から受ける力（引っ張らない）\nconst f = ks * (wheel.z - body) + c * (wheel.v - bodyV);\nconst t = Math.max(-load, kt * (road - wheel.z));\nwheel.v += (t - f) / 0.1 * h;   // 軽い車輪はすぐ動く\nbodyV   += f * h;               // 重い車体は遅れて動く' },
{ name:'急ブレーキのバスと、つり革', en:'Braking Inertia', wide:true, h:390, init:items.bus, tags:['SVG', '慣性', '振り子'],
  desc:'発進では後ろへ取り残され、急ブレーキでは前へ投げ出され、<b>止まった瞬間に反対へ揺り戻し</b>ます。つり革・立っている人・手さげ・床のみかんは、同じ力を受けても重さと長さがちがうので、遅れ方がそろいません。場面の急な切り替えに説得力を出す手本です。',
  recipe:[['発進', '1.7m/秒² を 2.6秒'], ['急ブレーキ', '−4.4m/秒² を 0.9秒、最後の 0.06秒でぱっと抜ける'], ['つり革', '長さ 42cm の振り子（約0.77Hz）'], ['人', '0.74〜0.92Hz の逆さ振り子・1人ずつちがう値'], ['一周', '11.5秒']],
  reduce:'急ブレーキの終わり、つり革がいちばん前へ振れた1枚で止まります。',
  prompt:'バスを真横から見た切り絵風の SVG アニメーションを作ってください。車体は画面の横幅いっぱいで、横の壁を外して明るい車内が見えます。11.5秒で一周します。\n・もとになるのは加速度 a だけ：0.8秒待つ → 1.7m/秒² で約2.6秒 発進 → 約2.8秒 そのままの速さ → −4.4m/秒² で約0.9秒の急ブレーキ → 最後の 0.06秒でブレーキが抜けて止まる → 約3.8秒 静か。\n・つり革（10本）は長さ約42cmの振り子。θ″ = −(g/L)sinθ − (a/L)cosθ − 弱い減衰。長さを1本ずつ数％変えて、動きをそろえません。\n・立っている人（4人）は足が床に付いた逆さ振り子。ばね 0.74〜0.92Hz・減衰の比 0.3 前後で、発進は後ろ、ブレーキは前へ傾けます。腰より上はさらに遅れて曲がり、片手はつり革につながったままにします（腕は2本の骨の逆運動学）。後ろの足は少し浮かせます。\n・床に転がるみかんを1つ。発進で後ろへ、ブレーキで前へ転がり、端で小さくはね返ります。\n・車体も傾けます：発進で前が上がり、ブレーキで前が約2度沈み、1.15Hz で揺り戻します。ブレーキの間だけ後ろの赤い灯を明るくします。\n・色：夕方の青 #20344b〜桃色の地平線、バスは辛子色 #e3a32b と生成り、車内は電球色、つり革の輪だけ朱色。外の街は奥と手前の2枚で、速さを変えて流します。',
  code:'// a は車の加速度。つり革は支えが動く振り子\ns.v += (-(9.8 * Math.sin(s.a) + a * Math.cos(s.a)) / s.L - 0.75 * s.v) * h;\ns.a += s.v * h;\nperson.to = -a * 0.058;   // 人は加速度と反対へ傾く\nperson.step(dt);          // ばねなので、行き過ぎてから戻る' },
] },
{ title:'引く・連なる：遅れが後ろへ伝わる', layout:'cards lg', items:[
{ name:'トレーラーの内輪差', en:'Trailer Off-tracking', wide:true, h:390, init:items.trailer, tags:['2D', '真上から', '追いかける'],
  desc:'引く車が先に曲がり、荷台は<b>連結点を追いかけるだけ</b>なので、後ろの車輪は必ず内側を通ります。朱色が前輪、水色が荷台の車輪の跡、黄色がその差です。前輪がよけた円すいを、荷台が倒していきます。安全の説明や、物が列になって付いてくる動きに使えます。',
  recipe:[['引く車の軸の間', '3.8m'], ['連結点から後ろの軸', '9.6m'], ['曲がる半径', '12m（前輪の中心）'], ['速さ', '直線 7.6m/秒・角 4.6m/秒'], ['見える差', '見本では最大 約3.7m']],
  reduce:'角の途中、内輪差が大きく開いた1枚で止まります。',
  prompt:'トレーラーが角を曲がる様子を、真上から追いかける見本を Canvas 2D で作ってください。\n・しくみ：引く車の前の軸だけを、半径12mの角がある道の上で動かします。引く車の向き a1 は a1′ = v·sin(進む向き−a1)/3.8、荷台の向き a2 は a2′ = v1·sin(a1−a2)/9.6（v1 = v·cos(進む向き−a1)）。荷台の動きを手で付けず、この式だけで付いてこさせます。直線 7.6m/秒、角の手前で 4.6m/秒 に落とします。\n・4本の跡を地面に残します：前輪は朱色 #ff8a3c、荷台の車輪は水色 #a9e0f2、幅20cm。前輪と荷台の内側の跡の間を、半透明の黄色で塗ります。\n・荷台の車輪から前輪の跡までの距離を毎回測り、白い線と黄色い札で「2.8 m」のように出します。0.35m より小さいときは出しません。\n・角の内側、白線の外に円すいを4つ。荷台の横腹や車輪が触れたら、外へすべりながら倒れます。\n・カメラは荷台と引く車の向きの中ほどを、1/2.6秒くらい遅れて追いかけて回ります。車はいつも横長に見え、道のほうが曲がります。\n・見た目：粒のあるアスファルト #595a57、白線、朱色の運転台、筋の入った生成りの荷台。夕方の長い影を1方向に落とし、重なっても濃くしません。荷台の屋根に、下の車輪と連結点を青い破線で透かして描きます。',
  code:'const cd = Math.atan2(Math.sin(path.a - a1), Math.cos(path.a - a1)); // 前輪の切れ角\na1 += v * Math.sin(cd) / 3.8 * dt;                    // 引く車\na2 += v * Math.cos(cd) * Math.sin(a1 - a2) / 9.6 * dt; // 荷台は連結点を追う' },
{ name:'貨物列車の連結の遊び', wide:true, h:390, init:items.train },
{ name:'蒸気機関車のロッドと動輪', wide:true, h:400, init:items.loco },
] },
{ title:'空と海：支える力が傾く', layout:'cards lg', items:[
{ name:'旅客機の脚の引き込み', h:400, wide:true, init:items.gear },
{ name:'ヘリコプターのつり荷', h:400, wide:true, init:items.heli },
{ name:'船の横揺れと復元力', h:420, wide:true, init:items.ship },
] },
] });

VD.annotate(TABS, {
  'でこぼこ道のサスペンション': { source:[['車両の乗り心地の講義ノート（B. Mason、英語）', 'https://bamason2.github.io/ttc066-module/notes/Section_5.html']], checked:'2026年12月23日', verify:'減衰の比 0.2〜0.4、車輪の揺れ 11〜13Hz という目安に合わせました。道の形と車の寸法は見本用です。' },
  '急ブレーキのバスと、つり革': { source:[['関東運輸局：乗合バスの車内事故の事例（PDF）', 'https://wwwtb.mlit.go.jp/kanto/content/000290485.pdf']], checked:'2026年12月23日', verify:'制動のときに立っている人が前へ振られる、という事例を参考にしました。加速度と揺れの値は見本用に決めた物です。' },
  'トレーラーの内輪差': { source:[['米国運輸省 FHWA：トラックの大きさと重さの調査 第6章（英語）', 'https://www.fhwa.dot.gov/policy/otps/truck/wusr/chap06.cfm']], checked:'2026年12月23日', verify:'タイヤが横すべりしない低速の式です。寸法は見本用で、実際の車とは差が出ます。' },
});
})();
