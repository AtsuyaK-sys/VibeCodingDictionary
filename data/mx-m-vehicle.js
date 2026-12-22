/* 機械の動き表現集 — 乗り物。荷重の移動・ばね・慣性の遅れを、しくみから計算して見せる */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, Spring, rng, noise, ik2, Verlet } = MX;
const items = {};
// 2D の下ごしらえ
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const line = (g, pts, close) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); };
const FONT = '"Noto Sans JP", system-ui, sans-serif';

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
] },
] });

VD.annotate(TABS, {
  'でこぼこ道のサスペンション': { source:[['車両の乗り心地の講義ノート（B. Mason、英語）', 'https://bamason2.github.io/ttc066-module/notes/Section_5.html']], checked:'2026年12月23日', verify:'減衰の比 0.2〜0.4、車輪の揺れ 11〜13Hz という目安に合わせました。道の形と車の寸法は見本用です。' },
  '急ブレーキのバスと、つり革': { source:[['関東運輸局：乗合バスの車内事故の事例（PDF）', 'https://wwwtb.mlit.go.jp/kanto/content/000290485.pdf']], checked:'2026年12月23日', verify:'制動のときに立っている人が前へ振られる、という事例を参考にしました。加速度と揺れの値は見本用に決めた物です。' },
  'トレーラーの内輪差': { source:[['米国運輸省 FHWA：トラックの大きさと重さの調査 第6章（英語）', 'https://www.fhwa.dot.gov/policy/otps/truck/wusr/chap06.cfm']], checked:'2026年12月23日', verify:'タイヤが横すべりしない低速の式です。寸法は見本用で、実際の車とは差が出ます。' },
});
})();
