/* 機械の動き表現集 — リンクとカム
   位置はすべて、棒の長さを変えない式（円と円の交点・カムの形の表）から求める。見た目だけの数字を並べない */
(function(){
const { TAU, ease, clamp, lerp, inv, mod, noise } = MX;
const rad = Math.PI / 180, F = (px, w = 700) => `${w} ${px}px "Noto Sans JP", sans-serif`;
// 2つの円の交点。a から長さ ra、b から長さ rb の点。s（1か-1）で、どちら側の交点かを選ぶ
const meet = (ax, ay, ra, bx, by, rb, s) => { const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1e-6, a = (ra * ra - rb * rb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, ra * ra - a * a)); return [ax + (a * dx - s * h * dy) / d, ay + (a * dy + s * h * dx) / d]; };
const dot = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); };
// 点を全部つつむ、いちばん小さい凸の形
const hull = (P) => { const p = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (q) => { const o = []; for (const c of q){ while (o.length > 1){ const [a, b] = o.slice(-2); if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) break; o.pop(); } o.push(c); } o.pop(); return o; }; return [...half(p), ...half(p.reverse())]; };
// 動かない絵を1回だけかいておく板。毎コマは、これを貼るだけにする
const layer = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); const q = c.getContext('2d'); q.scale(d, d); draw(q); return c; };
const line = (g, pts, c, w, close) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };

/* ---------- 浜辺を歩く小屋（ヤンセンの脚） ---------- */
function walker(el){ return MX.view2(el, (S) => {
  const { g, w, h } = S, INK = '#1d2a33', RED = '#dd4327', gy = h * .8, k = Math.min(h * .00385, w * .0038);
  g.lineCap = g.lineJoin = 'round';
  // 脚1本：軸の角度 a から、すべての節の位置（足もとの単位。y は上が正）
  const leg = (a) => { const P = [15 * Math.cos(a), 15 * Math.sin(a)], G = [-38, -7.8], U = meet(...P, 50, ...G, 41.5, -1), D = meet(...U, 55.8, ...G, 40.1, -1), L = meet(...P, 61.9, ...G, 39.3, 1), K = meet(...D, 39.4, ...L, 36.7, -1); return { P, G, U, D, L, K, T:meet(...K, 65.7, ...L, 49, -1) }; };
  // 近い側6本・遠い側6本。右向きの脚は鏡に映した形で、軸の角度も鏡に映す
  const legs = []; for (const far of [1, 0]) for (let i = 0; i < 3; i++) for (const m of [1, -1]) legs.push({ far, m, ph:i * TAU / 3 + far * TAU / 6 });
  const pose = (c) => legs.map(q => { const a = q.m > 0 ? c + q.ph : Math.PI - c - q.ph, o = leg(a), r = { far:q.far }; for (const j in o) r[j] = [o[j][0] * q.m, o[j][1]]; return r; });
  const loop = Array.from({ length:73 }, (_, i) => leg(i / 72 * TAU).T);
  let c = 0, bx = 0, by = 92, P = pose(0), v = 0, sway = 0, sv = 0; const prints = []; let was = legs.map(() => false);
  S.sim = (dt, t) => {
    const om = 2.5 + .55 * Math.sin(t * .9) + .25 * noise(t * .7, 3), Q = pose(c -= om * dt);
    // いちばん低い足を地面に着けたまま、すべらないように体を進める
    let lo = 0; Q.forEach((q, i) => { if (q.T[1] < Q[lo].T[1]) lo = i; });
    let n = 0, s = 0; Q.forEach((q, i) => { const e = clamp(1 - (q.T[1] - Q[lo].T[1]) / 1.2); n += e; s += e * (q.T[0] - P[i].T[0]); });
    const dx = -s / n, nv = dx / dt; bx += dx; by = -Q[lo].T[1];
    Q.forEach((q, i) => { const on = q.T[1] < Q[lo].T[1] + 1; if (on && !was[i]) prints.push([bx + q.T[0], q.far]); was[i] = on; });
    while (prints.length > 90) prints.shift();
    const acc = clamp((nv - v) / dt, -400, 400); v = MX.damp(v, nv, 12, dt); sv += (-sway * 38 - sv * 1.6 - acc * .012) * dt; sway += sv * dt; P = Q;
  };
  // 遠くの景色
  const sky = g.createLinearGradient(0, 0, 0, gy); sky.addColorStop(0, '#efd6bd'); sky.addColorStop(.62, '#f8ead6'); sky.addColorStop(1, '#fbf1e2');
  const wet = g.createLinearGradient(0, h * .7, 0, h); wet.addColorStop(0, '#e9d8c2'); wet.addColorStop(.35, '#d8c1a7'); wet.addColorStop(1, '#bfa48a');
  const ridge = (off, amp, base, col, seed) => { g.beginPath(); g.moveTo(0, h * .7); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, base - amp * Math.max(0, noise((x + off) * .004, seed) + .25)); g.lineTo(w, h * .7); g.fillStyle = col; g.fill(); };
  const bar = (a, b, t, col) => line(g, [a, b], col, t);
  const drawLegs = (far, X, Y, only) => {
    P.forEach((q, i) => { const hero = i === 6; if (q.far !== far || hero !== !!only) return; const col = far ? '#cdbcaa' : hero ? INK : '#7f8c90', t = (far ? 2 : hero ? 4.6 : 2.5) * k; const f = (p) => [X + p[0] * k, Y - p[1] * k], p = {}; for (const j of 'PGUDLKT') p[j] = f(q[j]);
      if (hero){ g.fillStyle = 'rgba(221,67,39,.3)'; for (const tri of [[p.U, p.D, p.G], [p.K, p.L, p.T]]){ g.beginPath(); tri.forEach((z, n) => n ? g.lineTo(...z) : g.moveTo(...z)); g.fill(); } }
      line(g, [p.U, p.D, p.G], col, t, 1); line(g, [p.K, p.L, p.T], col, t, 1); bar(p.P, p.U, t * .8, col); bar(p.P, p.L, t * .8, col); bar(p.D, p.K, t * .8, col); bar(p.L, p.G, t * .8, col);
      if (hero) for (const j of 'UDLKG') dot(g, ...p[j], 1.9 * k, '#f8ead6'); dot(g, p.T[0], p.T[1] - k, 2.6 * k, col); });
  };
  const hut = (X, Y, t) => { const u = k, r = (x, y, a, b, c) => { g.fillStyle = c; g.fillRect(X + x * u, Y - y * u, a * u, b * u); };
    r(-52, 6, 104, 7, INK); r(-50, 12, 100, 6, INK);                                   // 台
    r(-30, 56, 60, 46, INK); g.fillStyle = INK; g.beginPath(); g.moveTo(X - 40 * u, Y - 53 * u); g.lineTo(X + 2 * u, Y - 82 * u); g.lineTo(X + 40 * u, Y - 53 * u); g.fill(); r(16, 86, 7, 24, INK); r(14.5, 88, 10, 3, INK);
    for (let i = 0; i < 5; i++) r(-30, 50 - i * 8, 60, .7, '#3c4b54');
    r(-21, 45, 17, 17, '#ffd98a'); r(-13.1, 45, 1.2, 17, INK); r(-21, 37, 17, 1.2, INK); r(6, 44, 15, 32, RED); dot(g, X + 9 * u, Y - 28 * u, 1.1 * u, '#f8ead6');
    for (const s of [-48, 47]) r(s, 26, 1.4, 14, INK); r(-49, 26, 19, 1.4, INK); r(30, 26, 19, 1.4, INK); // 手すり
    // 後ろへ流れる旗と、ゆれるランプ
    const px = X - 34 * u, py = Y - 96 * u; r(-35, 97, 1.5, 45, INK); g.beginPath(); g.moveTo(px, py); const fl = (x) => Math.sin(x * .16 - t * 9) * x * .1 * u; for (let x = 0; x <= 34; x += 2) g.lineTo(px - x * u, py + (1 + x * .1) * u + fl(x)); for (let x = 34; x >= 0; x -= 2) g.lineTo(px - x * u, py + (13 - x * .12) * u + fl(x)); g.fillStyle = RED; g.fill();
    const lx = X + 42 * u, ly = Y - 52 * u, q = sway, ex = lx + Math.sin(q) * 15 * u, ey = ly + Math.cos(q) * 15 * u; bar([lx, ly], [ex, ey], u, INK); g.save(); g.translate(ex, ey); g.rotate(-q); g.fillStyle = INK; g.fillRect(-3.6 * u, -1 * u, 7.2 * u, 10 * u); g.fillStyle = '#ffd98a'; g.fillRect(-2.2 * u, 1 * u, 4.4 * u, 6 * u); g.restore();
  };
  S.frame = (dt, t) => {
    const cam = bx * k, X = w * (w < 500 ? .5 : .47), Y = gy - by * k;
    g.fillStyle = sky; g.fillRect(0, 0, w, h); dot(g, w * .8, h * .5, h * .105, '#fff7ea');
    ridge(cam * .06, h * .16, h * .7, '#dfc9b5', 2); ridge(cam * .12 + 900, h * .1, h * .7, '#c6b8ac', 7);
    g.fillStyle = '#a9bab9'; g.fillRect(0, h * .655, w, h * .07); g.fillStyle = 'rgba(255,250,240,.75)'; for (let i = 0; i < 46; i++){ const z = i / 46, y = h * (.66 + z * .062), x = mod(i * 197.3 - cam * (.14 + z * .16), w + 80) - 40; g.fillRect(x, y, (10 + 34 * z) * (.6 + .4 * Math.sin(t * 1.3 + i)), 1.4); }
    g.fillStyle = wet; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 10; x += 10) g.lineTo(x, h * .722 + 4 * noise((x + cam * .5) * .01, t * .15) + 3 * Math.sin(t * .8)); g.lineTo(w, h); g.fill();
    // ぬれた砂に映る影
    g.save(); g.globalAlpha = .16; g.translate(0, gy * 2 + 3); g.scale(1, -1); g.beginPath(); g.rect(0, gy - h * .5, w, h * .5); g.clip(); drawLegs(0, X, Y); drawLegs(0, X, Y, 1); g.restore();
    // 小石と足あと（地面といっしょに流れる）
    for (let i = 0; i < 60; i++){ const z = (i * .618) % 1, x = mod(i * 143.7 - cam * (.75 + z * .6), w + 40) - 20; g.fillStyle = i % 4 ? 'rgba(110,82,62,.32)' : 'rgba(255,246,230,.6)'; g.fillRect(x, h * (.75 + z * .24), 2 + z * 5, 1 + z * 1.6); }
    for (const [x, far] of prints){ g.beginPath(); g.ellipse(X + (x - bx) * k, gy + (far ? -5 : 5) * k * .6 + 1.5, 4 * k, 1.5 * k, 0, 0, TAU); g.fillStyle = 'rgba(92,66,48,.42)'; g.fill(); }
    drawLegs(1, X, Y - 3 * k); drawLegs(0, X, Y); hut(X, Y - 10 * k, t); dot(g, X, Y, 17.5 * k, INK); drawLegs(0, X, Y, 1); { const a = c; line(g, [[X, Y], [X + 15 * k * Math.cos(a), Y - 15 * k * Math.sin(a)]], '#f8ead6', 2 * k); } dot(g, X, Y, 2.6 * k, RED);
    // 足先の通り道（体から見た形）
    const q = P[6], f = (p) => [X + p[0] * k, Y - p[1] * k]; g.setLineDash([k * 1.2, k * 3]); line(g, loop.map(f), RED, 1.7 * k, 1); g.setLineDash([]); dot(g, ...f(q.T), 3.4 * k, RED);
  };
}, { still:2.2, label:'6組のリンクの脚で、小屋が朝の浜辺を歩く' }); }

/* ---------- 早戻り ---------- */
function quick(el){ return MX.view2(el, (S) => {
  const { g, w, h, dpr } = S, wide = w > 620, INK = '#23262b', BL = '#2a5f92', RED = '#c8341f', PAPER = '#f3ecda', WOOD = '#e3d9bf', NAVY = '#182c45', LB = '#a9d0f0', LR = '#ff8f74';
  // 広い画面：左に機械、右に残像の写真。せまい画面：上に写真、下に機械
  const s = wide ? Math.min(h / 306, w / 850) : (w - 6) / 480, D = 116 * s, R = D / 2, L = 222 * s, EX = 215 * s, ends = L * .5, cx = 342 * s + (wide ? 6 : 3), fl = h - 12 * s, ay = fl - 26 * s, oy = ay - D, ry = ay - L - 8 * s, W = Math.max(1.6, 2.4 * s), PER = 3.6;
  let a = 0; const T0 = -TAU / 3;
  // 軸の角度 a → ピン → 腕の角度 → 上の棒の位置
  const solve = (a) => { const p = [cx + R * Math.sin(a), oy - R * Math.cos(a)], q = Math.atan2(p[0] - cx, ay - p[1]); return { p, q, b:[cx + L * Math.sin(q), ay - L * Math.cos(q)], x:L * Math.sin(q) }; };
  S.sim = (dt) => { a += TAU / PER * dt; };
  const plate = (g, x, y, bw, bh, fill) => { g.fillStyle = fill; g.fillRect(x, y, bw, bh); g.strokeStyle = INK; g.lineWidth = W * .7; g.strokeRect(x, y, bw, bh); };
  const pin = (g, x, y, r) => { dot(g, x, y, r, PAPER); g.strokeStyle = INK; g.lineWidth = W * .75; g.stroke(); dot(g, x, y, r * .3, INK); };
  // 残像の写真：1周を24等分（0.15秒ごと）した時刻の刃の位置。行き16コマ・戻り8コマ
  const qx = wide ? cx + ends + 50 * s : 10, qy = wide ? 16 : 10, qw = w - qx - (wide ? 16 : 10), qh = (wide ? fl : ry - 30 * s) - qy, lane = qh / 2, zoom = (qw - (wide ? 64 : 44)) / 2 / ends, lab = wide ? 15 : 13, tw = wide ? 9.5 : 6.6, th = Math.min(lane - lab - (wide ? 46 : 32), tw * 8.5), base = (m) => qy + lane * (m + 1) - (wide ? 20 : 12);
  const shots = Array.from({ length:24 }, (_, i) => ({ X:qx + qw / 2 + solve(T0 + i / 24 * TAU + 1e-6).x * zoom, m:i < 16 ? 0 : 1 }));
  const knife = (g, X, m, c, al) => { const y = base(m) - (m ? 9 : 0); g.globalAlpha = al; g.fillStyle = c; g.beginPath(); g.moveTo(X - tw * .8, y - th); g.lineTo(X + tw * .55, y - th); g.lineTo(X + tw * .55, y - tw); g.lineTo(X, y); g.lineTo(X - tw * .8, y - tw); g.closePath(); g.fill(); g.globalAlpha = 1; g.strokeStyle = NAVY; g.lineWidth = 1.5; g.stroke(); };
  // 材料と台の大きさ
  const m0 = cx - EX - ends + 14 * s, m1 = cx - EX + ends - 2 * s, ty = ry + 62 * s, n = 6 * s, mh = 46 * s;
  const block = layer(m1 - m0, mh, dpr, (q) => { q.fillStyle = '#b9c4c9'; q.fillRect(0, 0, m1 - m0, mh); q.beginPath(); for (let x = -60 * s; x < m1 - m0; x += 9 * s){ q.moveTo(x, mh); q.lineTo(x + mh, 0); } q.strokeStyle = 'rgba(35,38,43,.34)'; q.lineWidth = 1; q.stroke(); q.strokeStyle = INK; q.lineWidth = W * 1.4; q.strokeRect(0, 0, m1 - m0, mh); });
  // 動かない所：方眼・角度の色分け・写真の台紙・台・床・上のレール
  const bg = layer(w, h, dpr, (g) => {
    g.fillStyle = PAPER; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(42,95,146,.12)'; g.lineWidth = 1; g.beginPath(); const gs = Math.max(13, 20 * s); for (let x = (w % gs) / 2; x < w; x += gs){ g.moveTo(x, 0); g.lineTo(x, h); } for (let y = gs / 2; y < h; y += gs){ g.moveTo(0, y); g.lineTo(w, y); } g.stroke();
    const b0 = -Math.PI / 2 + T0; for (const [f, e, c] of [[0, TAU * 2 / 3, 'rgba(42,95,146,.2)'], [TAU * 2 / 3, TAU, 'rgba(200,52,31,.26)']]){ g.beginPath(); g.moveTo(cx, oy); g.arc(cx, oy, R + 16 * s, b0 + f, b0 + e); g.fillStyle = c; g.fill(); }
    g.setLineDash([9 * s, 4 * s, 2 * s, 4 * s]); line(g, [[cx, ay], [cx, ry]], 'rgba(35,38,43,.45)', 1); for (const d of [-1, 1]) line(g, [[cx, ay], [cx + d * ends, ay - L * Math.cos(30 * rad)]], 'rgba(35,38,43,.35)', 1); g.setLineDash([]);
    plate(g, m0 - 12 * s, ty + n + mh, m1 - m0 + 24 * s, 9 * s, INK); for (const x of [m0 + 16 * s, m1 - 16 * s]) plate(g, x - 6 * s, ty + n + mh + 9 * s, 12 * s, fl - (ty + n + mh + 9 * s), '#cfc3a4');
    line(g, [[0, fl], [w, fl]], INK, W * .8); const r0 = m0 - 12 * s, r1 = cx + ends + 24 * s; g.beginPath(); for (let x = 4; x < w; x += 9 * s){ g.moveTo(x, fl); g.lineTo(x - 6 * s, fl + 8 * s); } for (let x = r0 + 6 * s; x < r1; x += 9 * s){ g.moveTo(x, ry - 17 * s); g.lineTo(x + 6 * s, ry - 25 * s); } g.strokeStyle = 'rgba(35,38,43,.45)'; g.lineWidth = 1; g.stroke(); g.fillStyle = INK; g.fillRect(r0, ry - 17 * s, r1 - r0, 8 * s);
    g.beginPath(); g.moveTo(cx - 17 * s, fl); g.lineTo(cx - 7 * s, ay); g.lineTo(cx + 7 * s, ay); g.lineTo(cx + 17 * s, fl); g.closePath(); g.fillStyle = '#cfc3a4'; g.fill(); g.strokeStyle = INK; g.lineWidth = W * .7; g.stroke();
    g.fillStyle = NAVY; g.fillRect(qx, qy, qw, qh); line(g, [[qx, qy + lane], [qx + qw, qy + lane]], 'rgba(255,255,255,.2)', 1);
    [['行き → 2.4秒・16コマ', LB], ['← 戻り 1.2秒・8コマ', LR]].forEach(([t, c], m) => { g.fillStyle = c; g.font = F(lab, 900); g.textAlign = 'left'; g.fillText(t, qx + 12, qy + lane * m + lab + 9); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(qx, base(m), qw, qy + lane * (m + 1) - base(m)); });
    shots.forEach(o => knife(g, o.X, o.m, o.m ? LR : LB, .2));
  });
  S.frame = () => {
    g.drawImage(bg, 0, 0, w, h); const k = solve(T0 + a), u = mod(a, TAU) / TAU, back = u >= 2 / 3, x0 = cx + k.x, X = qx + qw / 2 + k.x * zoom; g.lineCap = g.lineJoin = 'round';
    // 残像：写した時刻を過ぎた分だけ明るい。いまの刃は白
    shots.forEach((o, i) => { const age = (u - i / 24) * PER; if (age >= 0) knife(g, o.X, o.m, o.m ? LR : LB, .62 + .38 * Math.exp(-age * 5)); });
    if (!back){ g.fillStyle = '#e6ecee'; g.fillRect(X, base(0) - 4, qx + qw - X, 4); } knife(g, X, +back, '#fff', 1);
    for (let i = 0; i < 24; i++){ const b = T0 + i * TAU / 24, on = u >= i / 24; dot(g, cx + (R + 1 * s) * Math.sin(b), oy - (R + 1 * s) * Math.cos(b), (on ? 3 : 1.8) * s, i < 16 ? BL : RED); }
    // みぞ付きの腕・円板・ピン
    const v = [Math.sin(k.q), -Math.cos(k.q)], at = (d) => [cx + v[0] * d, ay + v[1] * d], arm = [at(0), k.b], slot = [at(D - R - 12 * s), at(D + R + 14 * s)]; line(g, arm, INK, 22 * s + W * 1.3); line(g, arm, WOOD, 22 * s); line(g, slot, INK, 10 * s + W); line(g, slot, '#fffaf0', 10 * s);
    g.beginPath(); g.arc(cx, oy, R + 9 * s, 0, TAU); g.strokeStyle = INK; g.lineWidth = W; g.stroke(); line(g, [[cx, oy], k.p], INK, 6 * s); pin(g, cx, oy, 6.5 * s); g.save(); g.translate(...k.p); g.rotate(k.q); plate(g, -5.5 * s, -10 * s, 11 * s, 20 * s, back ? RED : BL); g.restore(); pin(g, ...k.p, 3.8 * s); pin(g, cx, ay, 8 * s);
    // 上の棒（ラム）。レールの下を横にすべる
    const l0 = x0 - EX; plate(g, l0, ry - 8 * s, x0 + 22 * s - l0, 16 * s, back ? '#eec3b4' : '#bcd2e4'); plate(g, x0 - 13 * s, ry - 8 * s, 26 * s, 55 * s, '#cfc3a4'); line(g, [[x0, ry + 7 * s], [x0, ry + 38 * s]], INK, 9 * s); line(g, [[x0, ry + 7 * s], [x0, ry + 38 * s]], '#fffaf0', 6 * s); pin(g, ...k.b, 6 * s);
    // けずられる材料と刃。戻る間に、材料が次の一皮ぶん上がる
    const up = back ? ease.inOutSine(inv(.72, .94, u)) * n : 0, tx = l0 + 11 * s, cs = back ? m1 : Math.max(m0, tx); g.drawImage(block, m0, ty + n - up, m1 - m0, mh); if (!back && cs < m1) plate(g, cs, ty, m1 - cs, n, '#e6ecee');
    const lift = back ? 9 * s * Math.sin(Math.PI * inv(.667, 1, u)) : 0; g.fillStyle = back ? RED : BL; g.beginPath(); g.moveTo(tx - 13 * s, ry + 8 * s); g.lineTo(tx + 8 * s, ry + 8 * s); g.lineTo(tx + 8 * s, ty - 9 * s - lift); g.lineTo(tx + 1 * s, ty + n - lift); g.lineTo(tx - 13 * s, ty - 9 * s - lift); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = W * .7; g.stroke();
    const len = back ? 1 : clamp((tx - m0) / (m1 - m0)), fall = back ? inv(.667, .85, u) : 0; if (len > .02 && fall < 1){ g.save(); g.globalAlpha = 1 - fall * fall; g.translate((back ? m1 : tx) + 10 * s + fall * 14 * s, ty - 8 * s + fall * fall * 90 * s); g.rotate(-len * 5 + fall * 2); g.beginPath(); for (let i = 0; i <= 60 * len; i++){ const q = i * .21, r = (3 + i * .3) * s; g.lineTo(r * Math.cos(q), r * Math.sin(q)); } g.strokeStyle = '#6b7a82'; g.lineWidth = Math.max(2, 3.4 * s); g.stroke(); g.restore(); }
  };
}, { still:3.3, label:'みぞ付きの腕の早戻り機構。0.15秒ごとの刃の残像が、行きは16コマで細かく、戻りは8コマで粗く並ぶ' }); }

/* ---------- 板の上の点がえがく曲線 ---------- */
function curves(el){ return MX.view2(el, (S) => {
  const { g, w, h } = S, BG = '#0f3a34', CR = '#f1e6c8', RED = '#ff7a50', N = w < 500 ? 36 : 52, M = 144, HOT = Math.round((N - 1) * .31); g.lineCap = g.lineJoin = 'round';
  // 四節リンク：a=回る棒 b=つなぐ板 c=ゆれる棒 d=土台。いちばん短い棒といちばん長い棒の和が、残り2本の和より小さいので、a は1回転できる
  const pose = (th, q) => { const A = [q.a * Math.cos(th), q.a * Math.sin(th)], B = meet(...A, q.b, q.d, 0, q.c, 1), l = q.b; return { A, B, c:(B[0] - A[0]) / l, s:(B[1] - A[1]) / l }; };
  const on = (o, p) => [o.A[0] + p[0] * o.c - p[1] * o.s, o.A[1] + p[0] * o.s + p[1] * o.c];
  // 板の上に、ゆるい弓なりに並べた点（u, v は並びの中心、sp は長さ、bow は反り、ang は向き）。r は紙の上での向き
  const K = [['a', 'b', 'c', 'd', 'u', 'v', 'sp', 'bow', 'ang', 'r'], [.51, 1.15, 1.0, 1.24, 1.1, -.52, 1.65, .49, 2.73, -.41], [.47, 1.03, .89, 1.11, .59, -.51, 1.15, -.19, 2.44, -.16], [.39, 1.03, .61, 1.12, .42, -.21, 1.57, -.32, 3.09, -.44], [.44, 1.33, .73, 1.12, .88, .5, 1.61, .46, 2.95, -.30]], [names, ...Q] = K, HOLD = 6, MOVE = 4;
  const mix = (t) => { const n = t / (HOLD + MOVE), i = Math.floor(n), k = ease.inOutSine(inv(HOLD / (HOLD + MOVE), 1, n - i)), o = {}; names.forEach((j, m) => { o[j] = lerp(Q[i % 4][m], Q[(i + 1) % 4][m], k); }); return o; };
  let cx = 0, cy = 0, sc = 0, faint = null, held = -1, memo = null, net = null, done = 0;
  S.frame = (dt, t) => {
    g.fillStyle = BG; g.fillRect(0, 0, w, h); const n = t / (HOLD + MOVE), key = n % 1 < HOLD / (HOLD + MOVE) ? Math.floor(n) : -1, same = key >= 0 && key === held && memo, q = same ? memo.q : mix(t), TH = t < 2.4 ? t * 2.7 : 6.48 + (t - 2.4) * 1.5, now = pose(TH, q), j0 = Math.floor(TH / TAU * M), st = same ? memo.st : Array.from({ length:M }, (_, j) => pose(j / M * TAU, q)), ro = q.r + (h > w ? Math.PI / 2 : 0), cr = Math.cos(ro), sr = Math.sin(ro), ca = Math.cos(q.ang), sa = Math.sin(q.ang), rot = (p) => [p[0] * cr - p[1] * sr, p[0] * sr + p[1] * cr];
    const uv = Array.from({ length:N }, (_, i) => { const z = i / (N - 1) * 2 - 1, x = z * q.sp, y = q.bow * z * z; return [q.u + x * ca - y * sa, q.v + x * sa + y * ca]; });
    const C = same ? memo.C : uv.map(p => st.map(o => rot(on(o, p)))); if (!same){ memo = { q, st, C }; held = key; net = null; } let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const L of [...C, st.map(o => rot(o.A)), st.map(o => rot(o.B)), [rot([0, 0]), rot([q.d, 0])]]) for (const p of L){ if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    sc = Math.min((w - 36) / (x1 - x0), (h - 34) / (y1 - y0)); cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; const f = (p) => [w / 2 + (p[0] - cx) * sc, h / 2 + (p[1] - cy) * sc];
    const full = (L, g) => { g.beginPath(); L.forEach((p, j) => g[j ? 'lineTo' : 'moveTo'](...f(p))); g.closePath(); g.stroke(); }, grow = t < 5 ? Math.min(M, Math.max(0, TH / TAU * M)) : M, trail = (L, tip) => { g.beginPath(); g.moveTo(...tip); for (let j = 0; j < grow; j++) g.lineTo(...f(L[mod(j0 - j, M)])); if (grow >= M) g.closePath(); g.stroke(); }, tips = uv.map(p => f(rot(on(now, p))));
    g.strokeStyle = CR; g.lineWidth = w < 500 ? 1 : 1.1; if (grow < M){ faint = faint || layer(w, h, S.dpr, (q) => { q.strokeStyle = CR; q.lineWidth = 1; q.globalAlpha = .17; C.forEach((L, i) => i % 2 || full(L, q)); }); g.drawImage(faint, 0, 0, w, h); } const mesh = (g, one) => C.forEach((L, i) => { if (i === HOT) return; g.globalAlpha = .72 - Math.abs(i / (N - 1) * 2 - 1) * .3; one(L, i); });
    // 形が変わらない間は、のびた分だけを網の絵にかき足す
    if (key >= 0){ if (!net){ net = layer(w, h, S.dpr, () => {}); done = 0; } const to = Math.min(M, Math.floor(grow)), k = net.getContext('2d'); if (to > done){ k.strokeStyle = CR; k.lineJoin = 'round'; k.lineWidth = w < 500 ? 1 : 1.1; mesh(k, (L) => { k.beginPath(); for (let j = done; j <= to; j++) k.lineTo(...f(L[j % M])); k.stroke(); }); done = to; } g.drawImage(net, 0, 0, w, h); if (done < M) mesh(g, (L, i) => { g.beginPath(); g.moveTo(...f(L[done])); g.lineTo(...tips[i]); g.stroke(); }); }
    else mesh(g, (L, i) => trail(L, tips[i]));
    g.globalAlpha = 1; g.strokeStyle = BG; g.lineWidth = 6; trail(C[HOT], tips[HOT]); g.strokeStyle = RED; g.lineWidth = 2.8; trail(C[HOT], tips[HOT]);
    // 板そのもの（つなぐ棒と、並んだ点を結んだ面）
    g.fillStyle = 'rgba(241,230,200,.09)'; g.strokeStyle = 'rgba(241,230,200,.28)'; g.lineWidth = 1; g.beginPath(); hull([f(rot(now.A)), ...tips, f(rot(now.B))]).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.stroke();
    // 動かしている3本の棒と、板に並んだ点
    const [O, A, B, D] = [[0, 0], now.A, now.B, [q.d, 0]].map(p => f(rot(p))), bars = [[O, A], [D, B], [A, B]]; const z = w < 500 ? .6 : 1; for (const b of bars) line(g, b, BG, 11 * z); for (const b of bars) line(g, b, CR, 5 * z); line(g, tips, BG, 6); line(g, tips, CR, 1.4); tips.forEach((p, i) => i === HOT || dot(g, ...p, w < 500 ? 1.5 : 2.2, CR));
    for (const p of [A, B]){ dot(g, ...p, 5.5 * z, BG); g.strokeStyle = CR; g.lineWidth = 2.2 * z; g.stroke(); } for (const p of [O, D]){ dot(g, ...p, 9 * z, CR); dot(g, ...p, 3.4 * z, BG); } dot(g, ...tips[HOT], 8 * z, BG); dot(g, ...tips[HOT], 6 * z, RED);
  };
}, { still:5, label:'四節リンクの板の上に並べた点が、1つずつちがう輪をえがき、網のような模様になる' }); }

/* ---------- カムのレコード ---------- */
// 1周（0〜1）を高さ（0〜1）に変える表。cyc は、動き始めと止まりで加速度が0になる上がり方（サイクロイド）
const cyc = (t) => t - Math.sin(TAU * t) / TAU, CAMS = [
  ['休んで上がる', (u) => u < .16 ? 0 : u < .42 ? cyc((u - .16) / .26) : u < .6 ? 1 : u < .86 ? 1 - cyc((u - .6) / .26) : 0],
  ['ハート', (u) => 1 - Math.abs(2 * u - 1)],
  ['かたつむり', (u) => u < .94 ? Math.pow(u / .94, 1.15) : u < .975 ? 1 - ease.inQuad((u - .94) / .035) : 0],
  ['三つ葉', (u) => .5 - .5 * Math.cos(TAU * 3 * u)]];
function camrec(el){ let pick = 0, auto = true; const off = MX.view2(el, (S) => {
  const { g, w, h, dpr } = S, wide = w > 620, BG = '#e6ad2e', INK = '#201d1a', CR = '#fbf3df', RED = '#c9321d', s = wide ? Math.min(h / 330, w / 900) : Math.min((h - 8) / 424, w / 268), N = 360, PER = 3.4;
  // 広い画面：カムは右、紙は左で、横の腕にペン。せまい画面：紙を上に全幅で置き、押し棒の先がそのままペン
  const Rb = 64 * s, H = 64 * s, rr = 12 * s, cx = wide ? w - (200 * s + (w - 900 * s) * .3) : w - 128 * s - 6, cy = wide ? h - 146 * s : h - 132 * s, px = wide ? cx - 190 * s : cx, V = (wide ? 250 : 190) * s / PER, ph = H + 52 * s, UP = wide ? 0 : cy - Rb - rr - 26 * s - (h - 424 * s) * .5 - H - 4, zero = cy - Rb - rr - UP, top = zero - H - 24 * s, PL = Math.ceil(w / V * 60) + 30;
  const tabs = CAMS.map(([, f]) => Array.from({ length:N }, (_, i) => f(i / N)));
  // カムのふち＝押し棒のころが通る円を、すべてよけた形。1方向ずつ、いちばん内側で当たる所をさがす
  const edges = tabs.map(T => Array.from({ length:N }, (_, j) => { let m = 1e9; for (let d = -14; d <= 14; d++){ const r = Rb + rr + H * T[mod(j + d, N)], x = d / N * TAU, q = rr * rr - (r * Math.sin(x)) ** 2; if (q >= 0) m = Math.min(m, r * Math.cos(x) - Math.sqrt(q)); } return m; }));
  const RM = Rb + H + 6 * s, pt = (j, r) => { const q = -Math.PI / 2 - j / N * TAU; return [Math.cos(q) * r, Math.sin(q) * r]; }, ring = (g, E, f, st = 2) => { g.beginPath(); for (let j = 0; j < N; j += st) g[j ? 'lineTo' : 'moveTo'](...pt(j, lerp(30 * s, E[j], f))); g.closePath(); };
  // 盤（みぞと赤い坂）は1回だけかいて、回して貼る
  const disc = (E, T) => layer(RM * 2, RM * 2, dpr, (q) => { q.translate(RM, RM); ring(q, E, 1); q.fillStyle = INK; q.fill(); q.strokeStyle = 'rgba(255,240,210,.2)'; q.lineWidth = 1; for (let f = .1; f < .97; f += .068){ ring(q, E, f); q.stroke(); } q.beginPath(); let on = false; for (let j = 0; j <= N; j++){ if (T[(j + 1) % N] - T[mod(j - 1, N)] > .0012){ q[on ? 'lineTo' : 'moveTo'](...pt(j, E[j % N] - 2.5 * s)); on = true; } else on = false; } q.strokeStyle = RED; q.lineWidth = 6.5 * s; q.lineCap = 'round'; q.stroke(); });
  const discs = edges.map((E, i) => disc(E, tabs[i])), shine = layer(RM * 2, RM * 2, dpr, (q) => { const c = q.createConicGradient(-.5, RM, RM); for (const [z, o] of [[0, .28], [.1, 0], [.4, 0], [.5, .22], [.6, 0], [.9, 0], [1, .28]]) c.addColorStop(z, 'rgba(255,240,210,' + o + ')'); q.fillStyle = c; q.fillRect(0, 0, RM * 2, RM * 2); });
  let from = 0, to = 0, k = 1, a = 0, y = 0, vy = 0, next = 2.6, pen = true; const hist = [];
  const val = (T, u) => { const x = mod(u, 1) * N, i = Math.floor(x); return lerp(T[i % N], T[(i + 1) % N], x - i); }, now = (u) => lerp(val(tabs[from], u), val(tabs[to], u), ease.inOutCubic(k));
  S.sim = (dt) => {
    a += dt / PER; if (auto && a > next){ next += 2.6; pick = (pick + 1) % 4; if (st) sync(pick); } if (k >= 1 && pick !== to){ from = to; to = pick; k = 0; } k = Math.min(1, k + dt / .7);
    const c1 = now(a), c0 = now(a - dt / PER), up = (c1 - c0) / dt, n = 4; for (let i = 1; i <= n; i++){ const c = lerp(c0, c1, i / n); vy -= 34 * dt / n; y += vy * dt / n; if (y <= c){ y = c; const hit = up - vy; vy = up + (hit > 1.2 ? hit * .28 : 0); } }
    // 形を切り替えている間と、棒が新しい形に着くまでは、ペンを上げて何も記録しない
    if (k < 1) pen = false; else if (!pen && y - c1 < .003) pen = true;
    hist.push([y, up > .06, a, pen]); if (hist.length > PL) hist.shift();
  };
  auto = false; a = -PL / 60 / PER; for (let i = 0; i < PL; i++) S.sim(1 / 60); auto = true; next = 2.6;
  const put = (img, X, Y, turn, z) => { g.save(); g.translate(X, Y); g.rotate(turn * TAU); g.drawImage(img, -RM * z, -RM * z, RM * 2 * z, RM * 2 * z); g.restore(); dot(g, X, Y, 30 * s * z, CR); dot(g, X + Math.cos(turn * TAU - 1.57) * 21 * s * z, Y + Math.sin(turn * TAU - 1.57) * 21 * s * z, 3.4 * s * z, INK); dot(g, X, Y, 5 * s * z, INK); };
  S.frame = () => {
    g.fillStyle = BG; g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; const m = ease.inOutCubic(k), E = k < 1 ? edges[from].map((v, i) => lerp(v, edges[to][i], m)) : edges[to], ry = cy - Rb - rr - H * y, pe = wide ? px + 14 * s : w;
    // 記録紙
    g.fillStyle = 'rgba(80,48,0,.2)'; g.fillRect(0, top + 7 * s, pe + 4 * s, ph); g.fillStyle = CR; g.fillRect(0, top, pe, ph); line(g, [[0, zero], [pe, zero]], 'rgba(32,29,26,.28)', 1);
    const X = (i) => px - (hist.length - 1 - i) / 60 * V; g.setLineDash([3, 5]); for (let n = Math.floor(a); px - (a - n) * PER * V > -40; n--){ const x = px - (a - n) * PER * V; line(g, [[x, top + 6 * s], [x, top + ph - 6 * s]], 'rgba(32,29,26,.5)', 1.2); } g.setLineDash([]);
    const L = hist.length - 1, runs = []; for (let i = 0; i <= L; i++){ const r = runs[runs.length - 1]; if (r && r.on === hist[i][3]) r.b = i; else runs.push({ on:hist[i][3], a:i, b:i }); }
    // ペンを上げていた所は、色の帯にして区切る
    for (const r of runs) if (r.on){ g.beginPath(); g.moveTo(X(r.a), zero); for (let i = r.a; i < r.b; i += 2) g.lineTo(X(i), zero - H * hist[i][0]); g.lineTo(X(r.b), zero - H * hist[r.b][0]); g.lineTo(X(r.b), zero); g.fillStyle = 'rgba(32,29,26,.07)'; g.fill(); } else { g.fillStyle = 'rgba(230,173,46,.5)'; g.fillRect(X(r.a), top, X(r.b) - X(r.a), ph); }
    for (const up of [false, true]){ g.beginPath(); for (const r of runs) if (r.on){ let on = false; for (let i = r.a; i <= r.b; i++){ if (hist[i][1] !== up && !(i < r.b && hist[i + 1][1] === up)){ on = false; continue; } g[on ? 'lineTo' : 'moveTo'](X(i), zero - H * hist[i][0]); on = true; } } g.strokeStyle = up ? RED : INK; g.lineWidth = (wide ? 4 : 5) * s; g.stroke(); }
    // カム。上がる坂は赤
    const path = (dx, dy) => { g.beginPath(); for (let j = 0; j < N; j += 3){ const q = -Math.PI / 2 + (a - j / N) * TAU; g[j ? 'lineTo' : 'moveTo'](cx + dx + Math.cos(q) * E[j], cy + dy + Math.sin(q) * E[j]); } g.closePath(); };
    path(5 * s, 9 * s); g.fillStyle = 'rgba(80,48,0,.25)'; g.fill(); const img = k < 1 ? disc(E, tabs[to]) : discs[to]; put(img, cx, cy, a, 1); g.save(); path(0, 0); g.clip(); g.drawImage(shine, cx - RM, cy - RM, RM * 2, RM * 2); g.restore(); dot(g, cx, cy, 30 * s, CR); dot(g, cx + Math.cos(a * TAU - 1.57) * 21 * s, cy + Math.sin(a * TAU - 1.57) * 21 * s, 3.4 * s, INK); dot(g, cx, cy, 5 * s, INK);
    // 押し棒：ころ → 棒 → ペン
    const tipY = ry - UP, gy = wide ? 30 * s : top + ph + 5 * s; line(g, [[cx, ry], [cx, wide ? ry - 130 * s : tipY + 16 * s]], INK, 9 * s); g.fillStyle = INK; for (const d of [-24, 10]) g.fillRect(cx + d * s, wide ? Math.min(gy, top - 6 * s) : gy, 14 * s, (wide ? 18 : 13) * s);
    if (wide) line(g, [[cx, ry], [px + 10 * s, ry]], INK, 7 * s); g.fillStyle = INK; g.beginPath(); if (wide){ g.moveTo(px + 24 * s, ry - 9 * s); g.lineTo(px - 1.5 * s, ry); g.lineTo(px + 24 * s, ry + 9 * s); } else { g.moveTo(cx - 9 * s, tipY + 22 * s); g.lineTo(cx, tipY); g.lineTo(cx + 9 * s, tipY + 22 * s); } g.closePath(); if (pen) g.fill(); else { g.fillStyle = CR; g.fill(); g.strokeStyle = INK; g.lineWidth = 2 * s; g.stroke(); }
    dot(g, cx, ry, rr, CR); g.strokeStyle = INK; g.lineWidth = 3 * s; g.stroke(); dot(g, cx, ry, 3 * s, INK);
    if (wide){ const x0 = matchMedia('(prefers-reduced-motion: reduce)').matches ? 104 : 16 * s /* 左下の「動かす」ボタンをよける */, st = (px + 10 * s - x0) / 4; CAMS.forEach(([n], i) => { const X = x0 + st * (i + .5), sel = i === to; g.globalAlpha = sel ? 1 : .55; put(discs[i], X, h - 80 * s, sel ? a : 0, .36); g.globalAlpha = 1; g.fillStyle = INK; g.font = F(Math.max(12, 13 * s), sel ? 900 : 500); g.textAlign = 'center'; g.fillText(n, X, h - 14 * s); }); }
  };
}, { still:2.1, label:'カムの形が押し棒を上下させ、その高さを紙に記録する' });
  const st = MX.panel(el, [['i', 'カムの形', CAMS.map(c => c[0]), 0]], (v) => { auto = false; pick = v.i; }), sync = (i) => [...el.querySelectorAll('.mx-seg button')].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  return off; }

/* ---------- 紙のからくり舞台 ---------- */
function theatre(el){ return MX.view2(el, (S) => {
  const { g, w, h, dpr } = S, wide = w > 620, NIGHT = '#1b2b50', CR = '#f4e8cf', RED = '#d5402b', KR = '#c79b66', DK = '#4b3220', n = wide ? 25 : 13, m = wide ? 34 : 10, fl = h * .52, sh = h * .765, R = h * .11, e = h * .09, sq = wide ? .4 : .2, ew = wide ? 30 : 22, dx = (w - m * 2 - ew - (wide ? 52 : 30)) / (n - 1), x0 = m + (wide ? 26 : 15), step = TAU / (wide ? 12.5 : 11);
  const px = (v) => Math.round(v * dpr) / dpr;
  // 影の付いた紙を、先に1枚ずつ作っておく
  const paper = (W, H, draw, sh = 1, cutoff = 0) => { const p = 26, c = document.createElement('canvas'); c.width = Math.ceil((W + p * 2) * dpr); c.height = Math.ceil((H + p * 2 - cutoff) * dpr); const q = c.getContext('2d'); q.scale(dpr, dpr); q.translate(p, p); q.shadowColor = 'rgba(8,10,30,.5)'; q.shadowBlur = 9 * sh * dpr; q.shadowOffsetX = 2 * dpr * sh; q.shadowOffsetY = 4 * dpr * sh; draw(q, W, H); const im = c; return (x, y, r = 0, ax = 0, ay = 0) => { if (!r){ g.drawImage(im, px(x - p - ax), px(y - p - ay), im.width / dpr, im.height / dpr); return; } g.save(); g.translate(x, y); g.rotate(r); g.drawImage(im, -p - ax, -p - ay, im.width / dpr, im.height / dpr); g.restore(); }; };
  const cw = dx * (wide ? 2.9 : 3.8), ch = h * (wide ? .3 : .24), wave = (col, lite, keep) => paper(cw, ch, (q, W, H) => { const c = new Path2D(); c.moveTo(0, H); c.lineTo(0, H * .4); c.bezierCurveTo(W * .16, H * .36, W * .24, H * .02, W * .56, H * .02); c.bezierCurveTo(W * .84, H * .02, W * .95, H * .22, W * .8, H * .29); c.bezierCurveTo(W * .8, H * .18, W * .62, H * .17, W * .62, H * .3); c.bezierCurveTo(W * .62, H * .43, W * .84, H * .42, W, H * .4); c.lineTo(W, H); c.closePath(); q.fillStyle = col; q.fill(c); q.shadowColor = 'transparent'; q.strokeStyle = lite; q.lineWidth = 2; for (const k of [.12, .24]){ q.beginPath(); q.moveTo(W * .08, H * (.42 + k)); q.bezierCurveTo(W * .24, H * (.38 + k), W * .28, H * (.08 + k), W * .5, H * (.09 + k)); q.stroke(); } }, 1, ch + 26 - keep);
  const back = [wave('#2f5b86', '#7ba7bd', h * .17 + e + 8), wave('#38698f', '#7ba7bd', h * .17 + e + 8)], front = [wave('#86b4bd', '#f4e8cf', h * .085 + e + 8), wave('#a9cdcb', '#f4e8cf', h * .085 + e + 8)], u = Math.min(h / 352, w / 372) * .86;
  const boat = paper(150 * u, 150 * u, (q) => { q.scale(u, u); q.fillStyle = DK; q.fillRect(73, 8, 4, 104); q.fillStyle = CR; q.beginPath(); q.moveTo(80, 12); q.quadraticCurveTo(136, 52, 128, 96); q.lineTo(80, 96); q.fill(); q.beginPath(); q.moveTo(70, 26); q.quadraticCurveTo(40, 60, 34, 96); q.lineTo(70, 96); q.fill(); q.fillStyle = RED; q.beginPath(); q.moveTo(76, 8); q.lineTo(52, 15); q.lineTo(76, 22); q.fill(); q.beginPath(); q.moveTo(6, 104); q.lineTo(146, 104); q.quadraticCurveTo(136, 146, 104, 148); q.lineTo(46, 148); q.quadraticCurveTo(16, 146, 6, 104); q.fill(); q.shadowColor = 'transparent'; q.fillStyle = CR; for (const x of [50, 76, 102]){ q.beginPath(); q.arc(x, 124, 5.5, 0, TAU); q.fill(); } q.strokeStyle = 'rgba(75,50,32,.35)'; q.lineWidth = 1.5; for (const y of [44, 68]){ q.beginPath(); q.moveTo(82, y); q.lineTo(y > 60 ? 128 : 116, y + 2); q.stroke(); } });
  const tail = paper(110 * u, 130 * u, (q) => { q.scale(u, u); q.fillStyle = '#93abd0'; q.beginPath(); q.moveTo(34, 130); q.quadraticCurveTo(42, 70, 52, 42); q.quadraticCurveTo(30, 34, 4, 6); q.quadraticCurveTo(38, 4, 55, 26); q.quadraticCurveTo(72, 4, 106, 6); q.quadraticCurveTo(82, 34, 60, 42); q.quadraticCurveTo(68, 78, 82, 130); q.fill(); q.shadowColor = 'transparent'; q.strokeStyle = '#33507f'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(22, 14); q.quadraticCurveTo(40, 22, 52, 34); q.moveTo(88, 14); q.quadraticCurveTo(72, 22, 60, 34); q.stroke(); });
  const moon = paper(150 * u, 150 * u, (q) => { q.fillStyle = CR; q.beginPath(); q.arc(75 * u, 75 * u, 72 * u, 0, TAU); q.fill(); q.shadowColor = 'transparent'; q.fillStyle = '#e8d7b4'; for (const [x, y, r] of [[52, 50, 12], [94, 62, 7], [70, 98, 15], [104, 96, 5]]){ q.beginPath(); q.arc(x * u, y * u, r * u, 0, TAU); q.fill(); } });
  const cloud = paper(210 * u, 54 * u, (q) => { q.fillStyle = '#41598a'; q.beginPath(); q.moveTo(10 * u, 50 * u); for (const [x, y, r] of [[38, 34, 20], [82, 24, 26], [130, 28, 22], [172, 38, 15]]) q.arc(x * u, y * u, r * u, Math.PI, 0); q.lineTo(200 * u, 50 * u); q.closePath(); q.fill(); });
  const star = paper(20 * u, 20 * u, (q) => { q.fillStyle = CR; q.beginPath(); for (let i = 0; i < 10; i++){ const r = (i % 2 ? 4 : 9.5) * u, a = i * Math.PI / 5 - Math.PI / 2; q[i ? 'lineTo' : 'moveTo'](10 * u + Math.cos(a) * r, 10 * u + Math.sin(a) * r); } q.fill(); }, .5);
  const box = paper(w, h - fl + 14, (q, W, H) => { const c = new Path2D(); c.rect(-30, 0, W + 60, H + 40); c.roundRect(m, 24, W - m * 2 - ew, H - 40, 10); q.fillStyle = KR; q.fill(c, 'evenodd'); q.shadowColor = 'transparent'; q.fillStyle = 'rgba(255,240,210,.35)'; q.fillRect(-30, 0, W + 60, 2); q.beginPath(); q.roundRect(m, 24, W - m * 2 - ew, H - 40, 10); q.clip(); const v = q.createLinearGradient(0, 22, 0, 48); v.addColorStop(0, 'rgba(10,5,0,.6)'); v.addColorStop(1, 'rgba(10,5,0,0)'); q.fillStyle = v; q.fillRect(0, 20, W, 30); });
  // 夜空と円板も、1回だけかいて使い回す
  const night = layer(w, fl + 8, dpr, (q) => { q.fillStyle = NIGHT; q.fillRect(0, 0, w, fl + 8); const y = q.createLinearGradient(0, 0, 0, fl); y.addColorStop(0, 'rgba(10,16,38,.55)'); y.addColorStop(1, 'rgba(90,120,170,.28)'); q.fillStyle = y; q.fillRect(0, 0, w, fl + 8); });
  const RX = R * sq, disc = (c, edge) => layer(RX * 2 + 8, R * 2 + 4, dpr, (q) => { for (const [o, col] of [[-3.5, edge], [0, c]]){ q.beginPath(); q.ellipse(RX + 5.5 + o, R + 2, RX, R, 0, 0, TAU); q.fillStyle = col; q.fill(); } q.strokeStyle = 'rgba(44,28,18,.55)'; q.lineWidth = 1; q.stroke(); }), discs = [disc('#ecd2a4', '#7a5230'), disc('#b98a55', '#7a5230'), disc('#e8674f', '#9c2a1a')];
  let th = 0; const lift = (i) => e * Math.cos(th - i * step), wi = wide ? 4 : 2.5, bi = (n - 1) / 2 + (wide ? 2 : 1);
  // くじらのカム：1周のうち、少しの間だけふくらむ
  const bump = (q) => { const k = mod(q / TAU, 1); return k < .12 ? cyc(k / .12) : k < .3 ? 1 : k < .42 ? 1 - cyc((k - .3) / .12) : 0; };
  S.sim = (dt, t) => { th += dt * TAU / 3.6 * (1 + .22 * Math.sin(th - .6)); };
  S.frame = (dt, t) => {
    g.drawImage(night, 0, 0, night.width / dpr, night.height / dpr);
    for (let i = 0; i < (wide ? 9 : 5); i++){ const x = w * (.07 + i * (wide ? .113 : .2)), y = h * (.09 + .19 * ((i * .618) % 1)), a = .1 * Math.sin(th * .5 + i * 1.7); g.save(); g.translate(x, 0); g.rotate(a); g.fillStyle = 'rgba(244,232,207,.35)'; g.fillRect(-.5, 0, 1, y); star(-10 * u, y - 2); g.restore(); }
    moon(w * (wide ? .68 : .6), h * .05); const cs = Math.sin(th) * 16 * u; cloud(w * (wide ? .76 : .66) + cs, h * .27); cloud(w * .08 - cs * .7, h * .1);
    // 箱の中：軸・カム・棒
    g.fillStyle = '#2c1c12'; g.fillRect(0, fl, w, h); const top = fl + 6, x = (i) => x0 + i * dx; for (let i = 1; i < n; i += 2){ const y = sh - lift(i) - R; line(g, [[x(i), y], [x(i), top - 30]], '#8a6239', 4); }
    // 奥の波 → くじら → 舟 → 手前の波
    for (let i = 1; i < n; i += 2) back[(i >> 1) % 2](x(i) - cw * .5, fl - h * .17 - lift(i));
    const bk = bump(th - 1), wx = x(wi) + dx * .5; tail(wx, fl + 6 * u, lerp(-1.75, .06, bk) + .04 * Math.sin(th * 3) * bk, 57 * u, 126 * u);
    const a = lift(bi - 1), b = lift(bi + 1), bx = x(bi); boat(bx, fl - h * .05 - (a + b) / 2, Math.atan2(a - b, dx * 2) * .5, 76 * u, 140 * u);
    for (let i = 0; i < n; i += 2) front[(i >> 1) % 2](x(i) - cw * .5, fl - h * .085 - lift(i));
    g.fillStyle = '#2c1c12'; g.fillRect(0, fl + 4, w, h);
    const rod = (i, c, W) => { const y = sh - lift(i) - R; line(g, [[x(i), y - 3], [x(i), fl]], c, W); line(g, [[x(i) - RX * .85, y - 2], [x(i) + RX * .85, y - 2]], c, 4); };
    // 円板は、軸の向きに少しななめから見た形（横だけ 0.4 倍。せまい画面では 0.2 倍）。軸の中心からずれた円板が回ると、いちばん上の高さが sin で変わる
    const cam = (i, k) => { const q = th - i * step; g.drawImage(discs[k], px(x(i) + e * Math.sin(q) * sq - RX - 5.5), px(sh - e * Math.cos(q) - R - 2), discs[k].width / dpr, discs[k].height / dpr); dot(g, x(i), sh, 3, DK); };
    line(g, [[0, sh], [w, sh]], '#9a8f80', 7); for (let i = 0; i < n; i++){ rod(i, i % 2 ? '#8a6239' : '#e0bd8a', i % 2 ? 3.5 : 4.5); cam(i, i === bi - 1 || i === bi + 1 ? 2 : i % 2); }
    { const cx = wx, q0 = th - 1; g.beginPath(); for (let j = 0; j < 72; j++){ const k = j / 72 * TAU, r = R * .72 + h * .055 * bump(k); g[j ? 'lineTo' : 'moveTo'](cx + Math.sin(q0 - k) * r * sq, sh - Math.cos(q0 - k) * r); } g.closePath(); g.fillStyle = '#93abd0'; g.fill(); g.strokeStyle = '#33507f'; g.lineWidth = 2; g.stroke(); line(g, [[cx, sh - R * .72 - h * .055 * bk], [cx, fl]], '#93abd0', 4.5); dot(g, cx, sh, 3, DK); }
    box(0, fl - 2);
    // 手回しの取っ手
    const hx = w - (wide ? 34 : 20), ax = Math.sin(th) * h * .095 * .4, ay = -Math.cos(th) * h * .095; dot(g, hx, sh, 9, DK); line(g, [[hx, sh], [hx + ax, sh + ay]], DK, 8); g.fillStyle = RED; g.beginPath(); g.roundRect(hx + ax - 5, sh + ay - 7, wide ? 26 : 18, 14, 6); g.fill();
  };
}, { still:1.3, label:'1本の軸に並んだカムが、紙の波と舟とくじらを動かす' }); }

/* ---------- ジェネバ機構の映写機 ---------- */
function geneva(el){ return MX.view2(el, (S) => {
  const { g, w, h } = S, wide = w > 620, CR = '#efe5cd', RED = '#d63a22', INK = '#1d1a18', MID = '#cdbf9f', SKIN = '#f0c7a0', s = wide ? Math.min(h / 340, w / 960) : Math.min(w / 474, h / 420), C = 132 * s, a = C * Math.SQRT1_2, R = a, rs = 97 * s, pitch = rs * Math.PI / 2, fw = 132 * s, cy = wide ? h * .5 : h - 118 * s, dx = wide ? 118 * s + (w - 960 * s) * .3 : 112 * s, gx = dx + C, fx = gx + rs - 6 * s, lock = C * .54;
  const SW = wide ? Math.min(372 * s, w - fx - fw - 80 * s) : fx - 40 * s, SH = SW * .74, sx = wide ? w - SW - 34 * s : 18 * s, sy = wide ? h * .5 - SH / 2 : Math.max(18 * s, (cy - rs - SH) * .42);
  // なわとびの8枚の絵。n 枚目だけを見ると止まった絵、続けて見ると動く
  const pic = (x, y, W, H, n) => { g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.fillStyle = '#fbf5e4'; g.fillRect(x, y, W, H); g.translate(x + W / 2, y + H * .86); const k = H / 150; g.scale(k, k); const p = mod(n, 8) / 8, up = Math.max(0, Math.sin((p - .22) / .56 * Math.PI)) * (p > .22 && p < .78 ? 1 : 0), sq = p < .22 || p > .78 ? .5 + .5 * Math.cos((p < .5 ? p : 1 - p) / .22 * Math.PI) : 0, y0 = -24 * up, hip = y0 - 40 + sq * 6, q = p * TAU;
    g.fillStyle = MID; g.fillRect(-400, 0, 800, 60); g.fillStyle = 'rgba(29,26,24,.35)'; g.beginPath(); g.ellipse(0, 5, 20 - up * 7, 3, 0, 0, TAU); g.fill(); g.lineCap = g.lineJoin = 'round';
    const hy = hip - 20 + 3 * Math.sin(q), cq = Math.cos(q), my = hy + 10 - Math.sign(cq) * Math.abs(cq) ** .35 * 78 + 34 * (1 - Math.abs(cq)), rope = () => { g.beginPath(); g.moveTo(-31, hy); g.bezierCurveTo(-52, lerp(hy, my, 1.3), 52, lerp(hy, my, 1.3), 31, hy); g.strokeStyle = RED; g.lineWidth = 2.6; g.stroke(); }; if (p > .5) rope();
    for (const d of [-1, 1]){ line(g, [[d * 6, hip], [d * (9 + sq * 6), (hip + y0) / 2], [d * 7, y0 - 2], [d * 12, y0 - 1]], SKIN, 6); line(g, [[d * 7, y0 - 2.5], [d * 13, y0 - 1]], INK, 6); line(g, [[d * 8, hip - 33], [d * 20, hip - 20], [d * 31, hy]], SKIN, 5); }
    g.fillStyle = RED; g.beginPath(); g.moveTo(-9, hip - 37); g.lineTo(9, hip - 37); g.lineTo(17 + up * 5, hip + 6 - up * 3); g.lineTo(-17 - up * 5, hip + 6 - up * 3); g.fill(); dot(g, 0, hip - 47, 11, SKIN); g.fillStyle = INK; g.beginPath(); g.arc(0, hip - 49, 12, Math.PI * .96, Math.PI * 2.04); g.quadraticCurveTo(3, hip - 56, -12, hip - 48); g.fill(); dot(g, -4, hip - 45, 1.3, INK); dot(g, 4, hip - 45, 1.3, INK); line(g, [[-2.5, hip - 41], [0, hip - 40], [2.5, hip - 41]], INK, 1.2); for (const d of [-1, 1]) line(g, [[d * 9, hip - 52], [d * 17, hip - 50 - 12 * Math.sin(q - 1)], [d * 21, hip - 44 - 18 * Math.sin(q - 1.5)]], INK, 5); if (p <= .5) rope(); for (const d of [-1, 1]) line(g, [[d * 29, hy], [d * (35 + 3 * Math.sin(q)), hy + (Math.cos(q) > .3 ? -7 : 7)]], INK, 4); g.restore(); };
  let ang = Math.PI * .75, rate = 0; S.sim = (dt, t) => { rate = MX.track([[0, .5], [6.5, .5], [11, 8], [17, 8], [20, .5], [22, .5]], t % 22, ease.inOutQuad); ang += rate * TAU * dt; };
  // 駆動の角度 → 十字の車の進み（0〜1）。ピンがみぞの中にある90°だけ進む
  const state = (ang) => { const k = Math.floor((ang + Math.PI) / TAU), q = ang - k * TAU, px = a * Math.cos(q), py = -a * Math.sin(q); return { k, q, px, py, p:Math.abs(q) < Math.PI / 4 ? (Math.atan2(-py, C - px) + Math.PI / 4) / (Math.PI / 2) : q > 0 ? 1 : 0 }; };
  // 十字の車の形：4本のみぞと、円板に合うくぼみ
  const cross = document.createElement('canvas'), Z = Math.ceil(R * 2 + 8); cross.width = cross.height = Z * S.dpr; { const c = cross.getContext('2d'); c.scale(S.dpr, S.dpr); c.translate(Z / 2, Z / 2); dot(c, 0, 0, R, INK); c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; for (let i = 0; i < 4; i++){ c.save(); c.rotate(i * Math.PI / 2); line(c, [[C - a, 0], [C, 0]], '#000', 17 * s); c.restore(); c.save(); c.rotate(i * Math.PI / 2 + Math.PI / 4); dot(c, C, 0, lock + 2 * s, '#000'); c.restore(); } c.globalCompositeOperation = 'source-over'; dot(c, 0, 0, 13 * s, CR); dot(c, 0, 0, 6 * s, INK); c.strokeStyle = 'rgba(239,229,205,.3)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 24 * s, 0, TAU); c.stroke(); }
  S.frame = () => {
    const o = state(ang), n = o.k + o.p, slow = clamp((2.4 - rate) / 1.2), move = o.p > .02 && o.p < .98, dark = move ? slow : 0;
    g.fillStyle = CR; g.fillRect(0, 0, w, h);
    // 光の帯：コマが止まっている間だけ通る
    const fy = cy - pitch / 2, x1 = fx + fw * .82; g.globalAlpha = (1 - dark) * .95; g.fillStyle = '#f7c948'; g.beginPath(); (wide ? [[x1, fy + pitch * .1], [sx, sy], [sx, sy + SH], [x1, fy + pitch * .9]] : [[fx + 9 * s, fy + pitch * .1], [sx + SW, sy + SH], [sx, sy + SH], [fx + 9 * s, fy + pitch * .6]]).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.fill(); g.globalAlpha = 1;
    // 映写幕
    g.fillStyle = INK; g.fillRect(sx - 9 * s, sy - 9 * s, SW + 18 * s, SH + 18 * s); pic(sx, sy, SW, SH, o.p > .5 ? o.k + 1 : o.k); if (dark){ g.fillStyle = 'rgba(29,26,24,' + .88 * dark + ')'; g.fillRect(sx, sy, SW, SH); }
    // フィルム（上から下へ、1コマずつ）
    g.fillStyle = INK; g.fillRect(fx, 0, fw, h); const hole = pitch / 4; for (let y = mod(n * pitch, hole) - hole + mod(cy, hole); y < h + hole; y += hole) for (const x of [fx + 6 * s, fx + fw - 17 * s]){ g.fillStyle = CR; g.beginPath(); g.roundRect(x, y - 6 * s, 11 * s, 12 * s, 3 * s); g.fill(); }
    for (let i = -4; i <= 2; i++){ const y = fy + (n - Math.floor(n) + i) * pitch, id = Math.floor(n) - i; if (y > h || y < -pitch) continue; pic(fx + 24 * s, y + 5 * s, fw - 48 * s, pitch - 10 * s, id); }
    g.strokeStyle = RED; g.lineWidth = 5 * s; g.strokeRect(fx + 19 * s, fy, fw - 38 * s, pitch);
    // 歯の付いた車（フィルムの穴を送る）→ 赤い円板 → 十字 → 止めの円板 → ピン
    g.save(); g.translate(gx, cy); g.rotate(n * Math.PI / 2 + Math.PI / 16); for (let i = 0; i < 16; i++){ g.rotate(Math.PI / 8); g.fillStyle = INK; g.beginPath(); g.roundRect(rs - 8 * s, -4.5 * s, 14 * s, 9 * s, 3 * s); g.fill(); } dot(g, 0, 0, rs - 2 * s, INK); dot(g, 0, 0, rs - 7 * s, MID); g.restore();
    dot(g, dx, cy, a + 15 * s, RED); g.beginPath(); g.arc(dx, cy, a + 8 * s, 0, TAU); g.strokeStyle = 'rgba(29,26,24,.25)'; g.lineWidth = 1.5; g.stroke();
    g.save(); g.translate(gx, cy); g.rotate(n * Math.PI / 2 + Math.PI / 4 + Math.PI); g.drawImage(cross, -Z / 2, -Z / 2, Z, Z); g.restore();
    const blur = Math.max(1, Math.min(8, Math.round(rate * 1.2))); // 速いときは、1枚の間に通った所をうすく重ねる
    g.save(); g.translate(dx, cy); g.rotate(-o.q); g.beginPath(); { const cut = R + 5 * s, th = Math.acos((lock * lock + C * C - cut * cut) / (2 * lock * C)), ph = Math.acos((cut * cut + C * C - lock * lock) / (2 * cut * C)); g.arc(0, 0, lock, th, TAU - th); g.arc(C, 0, cut, Math.PI + ph, Math.PI - ph, true); g.closePath(); } g.fillStyle = CR; g.fill(); dot(g, 0, 0, 12 * s, RED); dot(g, 0, 0, 5 * s, INK); g.restore();
    for (let i = blur - 1; i >= 0; i--){ const q = o.q - i * rate * TAU / 60 / blur * .9; g.globalAlpha = i ? .28 : 1; dot(g, dx + a * Math.cos(q), cy - a * Math.sin(q), 8 * s, i ? CR : INK); if (!i) dot(g, dx + a * Math.cos(q), cy - a * Math.sin(q), 5 * s, CR); } g.globalAlpha = 1;
  };
}, { still:.98, label:'ジェネバ機構がフィルムを1コマずつ送り、なわとびの絵が動いて見える' }); }

/* ---------- 星型エンジン ---------- */
function radial(el){ return MX.view3(el, (S) => {
  const { T } = S, N = 7, r = .42, L = 1.56, rho = .29, l = L - rho, RED = S.mat(0xc8331f, .5, .05), AL = S.mat(0xb9bdbd, .42, .75), FIN = S.mat(0x8f9797, .55, .6, { side:T.DoubleSide }), ST = S.mat(0x5d666b, .32, .9), BR = S.mat(0xd9a441, .28, .9), DK = S.mat(0x2b3236, .5, .6);
  // 広い画面はエンジンを左・表を右に、せまい画面はエンジンを上・表を下に
  S.sun.shadow.mapSize.set(1024, 1024); S.sun.shadow.autoUpdate = false; let beatNo = 0; const all = S.group(), wide = S.asp > 1.3, ext = (shape, d, mat, p, b = .02) => { const g = new T.ExtrudeGeometry(shape, { depth:d - b * 2, bevelEnabled:true, bevelSize:b, bevelThickness:b, bevelSegments:3, curveSegments:40 }); g.translate(0, 0, -d / 2 + b); return S.add(g, mat, p); };
  // [形, 位置, 回転] をまとめて1つの形にする
  const weld = (list) => { const P = [], Nn = [], m = new T.Matrix4(), q = new T.Quaternion(), one = new T.Vector3(1, 1, 1); for (const [geo, p, r = [0, 0, 0]] of list){ const g = (geo.index ? geo.toNonIndexed() : geo.clone()).applyMatrix4(m.compose(new T.Vector3(...p), q.setFromEuler(new T.Euler(...r)), one)); P.push(...g.attributes.position.array); Nn.push(...g.attributes.normal.array); g.dispose(); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); return o; }, flat = (m) => { m.castShadow = false; return m; }, HP = Math.PI / 2;
  // 組の中の部品を、素材ごとに1つにまとめる
  const fuse = (g) => { const by = new Map(), p = new T.Vector3(), q = new T.Quaternion(), z = new T.Vector3(); [...g.children].forEach(c => { c.updateMatrix(); c.matrix.decompose(p, q, z); by.set(c.material, [...(by.get(c.material) || []), [c.geometry, p.toArray(), new T.Euler().setFromQuaternion(q).toArray().slice(0, 3)]]); g.remove(c); }); by.forEach((list, m) => S.add(weld(list), m, g)); };
  // 同じ形をまとめてかく。who の組の動きに付いていく
  const crowd = [], many = (geo, mat, who, cast) => { const m = new T.InstancedMesh(geo, mat, who.length); m.castShadow = !!cast; m.receiveShadow = true; m.frustumCulled = false; all.add(m); crowd.push([m, who]); };
  const ring = (R, holes = []) => { const s = new T.Shape(); s.absarc(0, 0, R, 0, TAU); holes.forEach(([x, y, q]) => { const p = new T.Path(); p.absarc(x, y, q, 0, TAU, true); s.holes.push(p); }); return s; };
  // クランク室の背板と、うしろの壁に落ちる影
  ext(ring(1.12, [[0, 0, .2]]), .1, DK, all).position.z = -.62; ext(ring(1.04), .06, S.mat(0x6f7f80, .6, .5), all).position.z = -.55; flat(S.add(weld(Array.from({ length:14 }, (_, i) => [new T.CylinderGeometry(.035, .035, .06, 6), [Math.cos((i + .5) / 14 * TAU) * .97, Math.sin((i + .5) / 14 * TAU) * .97, -.51], [HP, 0, 0]])), AL, all));
  const wall = S.add(new T.PlaneGeometry(40, 30), new T.ShadowMaterial({ opacity:.15 })); wall.position.z = -.78; wall.castShadow = false;
  // 気筒：半分に切って、切り口を赤くぬる。断面の形 [半径, 高さ]
  const inside = [[.37, .98], [.37, 2.2], [.3, 2.29], [.16, 2.34], [0, 2.35]], out = [[0, 2.5], [.2, 2.49], [.33, 2.44]]; for (let i = 0; i < 15; i++){ const y = 2.38 - i * .088, R = i < 3 ? .5 : .485; out.push([R - .06 * (i === 0), y], [R - .06 * (i === 0), y - .03], [.425, y - .034], [.425, y - .084]); } out.push([.5, 1.05], [.5, .98]);
  const prof = [...inside, ...out], half = new T.LatheGeometry([...prof, prof[0]].map(p => new T.Vector2(p[0], p[1])), 40, Math.PI / 2, Math.PI), cut = new T.Shape(prof.map(p => new T.Vector2(...p))), cutG = new T.ExtrudeGeometry(cut, { depth:.012, bevelEnabled:false }), cut2 = weld([[cutG, [0, 0, 0]], [cutG, [0, 0, .012], [0, Math.PI, 0]]]), grooves = weld([.13, .08, .03].map(y => [new T.CylinderGeometry(.357, .357, .02, 36), [0, y, 0]])), stem = weld([[new T.CylinderGeometry(.024, .024, .52, 12), [0, .24, 0]], [new T.CylinderGeometry(.115, .045, .05, 24), [0, 0, 0]]]), coil = weld([0, 1, 2, 3].map(k => [new T.TorusGeometry(.062, .013, 6, 16), [0, .33 + k * .042, 0], [HP, 0, 0]]));
  const cyls = Array.from({ length:N }, (_, i) => { const g = S.group(all), a = -i * TAU / N; g.rotation.z = a; 
    const gas = new T.Mesh(new T.CylinderGeometry(.362, .362, 1, 32, 1, false, Math.PI / 2, Math.PI), new T.MeshBasicMaterial({ transparent:true, depthWrite:false, toneMapped:false })), face = new T.Mesh(new T.PlaneGeometry(.724, 1), new T.MeshBasicMaterial({ transparent:true, depthWrite:false, toneMapped:false })); g.add(gas, face); face.position.z = -.02;
    const piston = S.group(g); 
    const valves = [-1, 1].map(d => { const v = S.group(g); v.position.set(d * .185, 2.27, .02); v.rotation.z = -d * .38; return v; });
    return { g, a:Math.PI / 2 + a, gas, face, piston, valves }; });
  { const G = cyls.map(c => c.g), P = cyls.map(c => c.piston), V = cyls.flatMap(c => c.valves); many(half, FIN, G, 1); many(cut2, RED, G); many(new T.CylinderGeometry(.352, .352, .4, 40), AL, P, 1); many(grooves, DK, P); many(weld([[new T.CylinderGeometry(.085, .085, .74, 24), [0, -.06, 0], [HP, 0, 0]]]), ST, P); many(stem, ST, V); many(coil, BR, V, 1); many(weld([[new T.CylinderGeometry(.075, .075, .03, 20), [0, .51, 0]]]), DK, V); }
  // 回る軸：うでと、つり合いのおもり
  const crank = S.group(all); { const s = new T.Shape(); s.moveTo(-.15, .1); s.quadraticCurveTo(-.17, r + .12, 0, r + .17); s.quadraticCurveTo(.17, r + .12, .15, .1); s.lineTo(.62, -.28); s.absarc(0, 0, .7, -.42, -Math.PI + .42, true); s.lineTo(-.15, .1); ext(s, .13, ST, crank).position.z = -.34; const p = S.cyl(.125, .62, ST, 32, crank); p.rotation.x = Math.PI / 2; p.position.set(0, r, -.02); const c = S.cyl(.13, .5, ST, 32, crank); c.rotation.x = Math.PI / 2; c.position.z = -.5; }
  // 親の棒（しんちゅう色）と、そのふちに付く6本の棒
  const rod = (len, mat, w) => { const g = S.group(all), s = new T.Shape(); s.moveTo(-w, 0); s.lineTo(-w * .72, len); s.lineTo(w * .72, len); s.lineTo(w, 0); ext(s, .075, mat, g, .016); for (const [y, R] of [[0, w * 1.5], [len, w * 1.55]]) ext(ring(R), .13, mat, g, .016).position.y = y; return g; };
  const big = S.group(all); ext(ring(.415), .1, BR, big).position.z = .02; { const s = new T.Shape(); s.moveTo(-.15, .3); s.lineTo(-.075, L); s.lineTo(.075, L); s.lineTo(.15, .3); ext(s, .1, BR, big, .02); ext(ring(.13), .15, BR, big).position.y = L; const c = S.cyl(.16, .2, DK, 32, big); c.rotation.x = Math.PI / 2; c.position.z = .05; const c2 = S.cyl(.115, .26, AL, 32, big); c2.rotation.x = Math.PI / 2; c2.position.z = .05; }
  const rods = Array.from({ length:N - 1 }, () => rod(l, ST, .062)), knobs = Array.from({ length:N - 1 }, (_, i) => { const a = Math.PI / 2 - (i + 1) * TAU / N, k = S.cyl(.055, .24, AL, 20, big); k.rotation.x = Math.PI / 2; k.position.set(Math.cos(a) * rho, Math.sin(a) * rho, .05); return k; }); [crank, big, ...rods].forEach(fuse); rods.forEach(q => q.position.z = .12);
  const fire = new T.PointLight(0xff8a3c, 0, 4, 1.6); all.add(fire);
  const order = Array.from({ length:N }, (_, i) => mod(i * 4, N)), C = { hot:new T.Color(0xffa01e), red:new T.Color(0xe04a1c), smoke:new T.Color(0x6a5a50), air:new T.Color(0x9ed3e6), tight:new T.Color(0x3f8fc0) }; // order[i]：i 番目の気筒が、何回目に火が付くか（1→3→5→7→2→4→6）
  let turn = -.35; S.sim = (dt) => { const beat = mod(turn * N / 2, 1); turn += dt / 2.7 * (1 + .34 * Math.exp(-beat * 4) - .08); }; const phase = (i) => mod(turn * 360 - order[i] * 720 / N, 720), tw = S.w, th0 = S.h, ex = wide ? Math.min(tw * .27, th0 * .6) : tw / 2, ey = wide ? th0 / 2 : Math.min(th0 * .33, tw / 2 + 4); S.cam.setViewOffset(tw, th0, tw / 2 - ex, th0 / 2 - ey, tw, th0);
  S.frame = () => {
    const th = Math.PI / 2 - turn * TAU, cx = r * Math.cos(th), cy = r * Math.sin(th); crank.rotation.z = th - Math.PI / 2;
    // 親の棒：気筒1の線の上に端がある → 棒の向きが決まる
    const s0 = cy + Math.sqrt(L * L - cx * cx), psi = Math.atan2(s0 - cy, -cx) - Math.PI / 2; big.position.set(cx, cy, .1); big.rotation.z = psi; let best = 0;
    cyls.forEach((c, i) => { let s = s0; if (i){ const a = c.a + psi, kx = cx + rho * Math.cos(a), ky = cy + rho * Math.sin(a), ux = Math.cos(c.a), uy = Math.sin(c.a), al = kx * ux + ky * uy, pe = kx * uy - ky * ux; s = al + Math.sqrt(l * l - pe * pe); const q = rods[i - 1]; q.position.set(kx, ky, .12); q.rotation.z = Math.atan2(uy * s - ky, ux * s - kx) - Math.PI / 2; }
      c.piston.position.y = s + .06; const top = s + .26, len = 2.3 - top, f = phase(i), m = c.gas.material, n = c.face.material; c.gas.scale.y = c.face.scale.y = len; c.gas.position.y = c.face.position.y = top + len / 2;
      if (f < 180){ const k = f / 180; m.color.copy(C.hot).lerp(C.red, clamp(k * 1.5)); m.opacity = lerp(1, .32, ease.outQuad(k)); } else if (f < 360){ m.color.copy(C.red).lerp(C.smoke, clamp((f - 180) / 60)); m.opacity = lerp(.32, .4, clamp((f - 180) / 60)); } else if (f < 540){ m.color.copy(C.air); m.opacity = lerp(.15, .5, clamp((f - 360) / 60)); } else { m.color.copy(C.air).lerp(C.tight, (f - 540) / 180); m.opacity = lerp(.5, .85, (f - 540) / 180); } n.color.copy(m.color); n.opacity = m.opacity * (f < 360 ? .8 : .5);
      const open = (a, b) => ease.inOutSine(clamp(Math.min(f - a, b - f) / 60)) * .1; [open(355, 565), open(150, 365)].forEach((o, j) => { const d = j ? 1 : -1, v = c.valves[j]; v.position.set(d * (.185 - Math.sin(.38) * o), 2.27 - Math.cos(.38) * o, .02); });
      if (f < 180 && f < phase(best) % 720 || i === 0) best = i; });
    S.sun.shadow.needsUpdate = beatNo++ % 3 === 0; // 影の大半は動かない筒の影なので、3コマに1回だけ計算する
    all.updateMatrixWorld(); crowd.forEach(([m, who]) => { who.forEach((o, i) => m.setMatrixAt(i, o.matrixWorld)); m.instanceMatrix.needsUpdate = true; });
    const f = phase(best), c = cyls[best]; fire.position.set(Math.cos(c.a) * 2.1, Math.sin(c.a) * 2.1, .35); fire.intensity = f < 180 ? 9 * Math.exp(-f / 55) : 0;
  };
  // 番号の札（火が付いた筒は、札も赤い）と、7本の気筒の4つの行程の表。表の縦線が「いま」
  const CO = ['#d8431f', '#6f7976', '#d6e8e6', '#3f7488'], V = new T.Vector3(), tag = (g, x, y, i, on) => { dot(g, x, y, wide ? 11 : 9.5, on ? CO[0] : '#1f2b2d'); g.fillStyle = '#fff'; g.font = F(wide ? 14 : 12, 900); g.textAlign = 'center'; g.fillText(i + 1, x, y + .5); };
  S.after = (g, pw) => { const d = pw / S.w; g.save(); g.scale(d, d); g.textBaseline = 'middle'; S.cam.updateMatrixWorld();
    const x0 = wide ? ex + S.h * .5 + 62 : 34, W = S.w - x0 - (wide ? 44 : 12), y0 = wide ? 66 : ey + S.w * .5 + 30, H = S.h - y0 - (wide ? 44 : 8), rh = H / N, bh = rh * (wide ? .62 : .74), sc = W / 720, now = x0 + 150 * sc;
    cyls.forEach((c, i) => { V.set(Math.cos(c.a) * 2.76, Math.sin(c.a) * 2.76, .1).project(S.cam); tag(g, (V.x + 1) / 2 * S.w, (1 - V.y) / 2 * S.h, i, phase(i) < 180); });
    ['燃焼', '排気', '吸気', '圧縮'].forEach((n, i) => { const lx = x0 + i * (wide ? 72 : 62), ly = y0 - (wide ? 36 : 16); g.fillStyle = CO[i]; g.fillRect(lx, ly - 7, 13, 13); g.fillStyle = '#1f2b2d'; g.font = F(wide ? 14 : 12, 700); g.textAlign = 'left'; g.fillText(n, lx + 18, ly); });
    for (let i = 0; i < N; i++){ const y = y0 + i * rh, f = phase(i); tag(g, x0 - (wide ? 22 : 18), y + bh / 2, i, f < 180); g.save(); g.beginPath(); g.rect(x0, y, W, bh); g.clip(); for (let k = -1; k < 5; k++){ const j = Math.floor(f / 180) + k; g.fillStyle = CO[mod(j, 4)]; g.fillRect(x0 + (j * 180 - f + 150) * sc, y, 180 * sc - 2, bh); } g.restore(); }
    g.fillStyle = '#1f2b2d'; g.fillRect(now - 1.5, y0 - 7, 3, H + (wide ? 8 : 5)); if (wide){ g.textAlign = 'center'; g.font = F(14, 700); g.fillText('いま', now, S.h - 26); } g.restore(); };
}, { cam:[1.2, .8, 9.8], target:[0, 0, 0], fov:34, fit:1.02, shadow:4.2, sunAt:[-3.5, 5, 8], sun:2.9, env:.55, bg:'linear-gradient(115deg, #b4c2bd, #8ea39f 60%, #7b918f)', still:1.1, label:'7気筒の星型エンジンの断面。1本の親の棒に6本の棒が付き、1つおきに火が付く' }); }

/* ---------- 円から直線をつくる、しんちゅうのリンク ---------- */
function straight(el){ return MX.view3(el, (S) => {
  const { T } = S, BR = S.mat(0xd8a446, .26, .95), BR2 = S.mat(0xb98232, .3, .95), ST = S.mat(0x2f3a44, .35, .8), RED = S.mat(0x9e2b20, .38, .2), INK = S.mat(0x23407a, .8), CR = S.mat(0xf2e7cd, .95), NOW = S.mat(0xe0361c, .7, 0, { emissive:0x7a1206, emissiveIntensity:.6 }), FELT = S.mat(0x27354d, 1);
  // 長い棒2本（LA）と、ひし形の4本（LB）。支点 O から B・D までの距離の積は、いつも LA²−LB²
  const LA = 2.6, LB = 1.12, K = LA * LA - LB * LB, e = .98, LX = K / (2 * e), PH = 37.5 * rad, root = S.group(), slim = S.asp < 1.2; S.sun.shadow.mapSize.set(1024, 1024);
  // せまい画面では、カメラを真上に寄せて、紙を下へ長くのばす
  if (slim){ S.cam.position.set(7.25, 9.2, .5); S.target.set(2.2, 0, 0); S.controls.target.copy(S.target); S.cam.fov = 2 * Math.atan(.275 / S.asp) / rad; S.cam.lookAt(S.target); S.cam.updateProjectionMatrix(); }
  const table = S.add(new T.PlaneGeometry(120, 120), FELT); table.rotation.x = -Math.PI / 2; table.position.y = -.24; table.castShadow = false;
  const wood = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#6b4127'; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 260; i++){ const y = i * 2; g.strokeStyle = 'rgba(' + (i % 7 < 3 ? '38,18,8' : '150,96,56') + ',' + (.08 + .16 * Math.abs(noise(i * .23))) + ')'; g.lineWidth = 1 + 2 * Math.abs(noise(i * .7)); g.beginPath(); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + 16 * noise(x * .0035, i * .02) + 5 * noise(x * .012, i * .05)); g.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(.17, .3); return S.mat(0xffffff, .42, 0, { map:t }); })();
  { const b = S.box3(2.6, .2, slim ? 4.9 : 6.2, wood, .06, root); b.position.set(.7, -.1, 0); }
  // 棒：両端が丸く、軸の穴のまわりに輪がある
  const bar = (len, y, mat, w = .115) => { const g = S.group(root), s = new T.Shape(); s.absarc(0, 0, w, Math.PI / 2, Math.PI * 1.5); s.absarc(len, 0, w, -Math.PI / 2, Math.PI / 2); const o = new T.ExtrudeGeometry(s, { depth:.045, bevelEnabled:true, bevelSize:.014, bevelThickness:.014, bevelSegments:3, curveSegments:20 }); o.rotateX(-Math.PI / 2); const m = S.add(o, mat, g); g.position.y = y; g.userData.y = y; if (len > 1.4){ const c = new T.Mesh(new T.PlaneGeometry(len - .7, .05), S.mat(0x7a531c, .5, .8)); c.rotation.x = -Math.PI / 2; c.position.set(len / 2, .061, 0); g.add(c); } return g; };
  const put = (g, p, q) => { g.position.set(p[0], g.userData.y, -p[1]); g.rotation.y = Math.atan2(q[1] - p[1], q[0] - p[0]); };
  const pin = (y0, y1, R = .062) => { const g = S.group(root), c = S.cyl(R, y1 - y0, BR2, 24, g); c.position.y = (y0 + y1) / 2; const k = S.cyl(R * 1.55, .05, BR, 28, g, R * 1.35); k.position.y = y1 + .02; const s = S.box3(R * 2.3, .012, .02, S.mat(0x5b3d12, .6, .7), 0, g); s.position.y = y1 + .046; return g; };
  const oa = bar(LA, .1, ST), oc = bar(LA, .18, ST), ab = bar(LB, .26, BR), cb = bar(LB, .34, BR), ad = bar(LB, .34, BR), cd = bar(LB, .26, BR), eb = bar(e, .46, RED, .125);
  const pO = pin(-.02, .26, .085), pE = pin(-.02, .54, .085), pA = pin(.06, .42), pC = pin(.14, .42), pB = pin(.2, .56, .07), pD = pin(-.02, .42, .07); const knob = S.group(root); { const a = S.cyl(.075, .3, BR, 24, knob, .06); a.position.y = .72; const b = S.add(new T.SphereGeometry(.13, 28, 18), RED, knob); b.position.y = .92; }
  // 台にうめた、B が通る円（しんちゅうの線）。O を通るのが、直線になる条件
  { const c = S.add(new T.TorusGeometry(e, .011, 8, 96), BR, root); c.rotation.x = Math.PI / 2; c.position.set(e, .004, 0); c.castShadow = false; }
  // 紙：1往復の終わりごとに少し送られる
  const PW = slim ? 2.6 : 1.02, px = 2.1 + PW, paper = S.add(new T.PlaneGeometry(PW * 2, 4.9), CR, root); paper.rotation.x = -Math.PI / 2; paper.position.set(px, -.012, 0); paper.castShadow = false; const under = S.box3(PW * 2 + .08, .16, 5.1, S.mat(0x4a2c19, .7), .02, root); under.position.set(px, -.105, 0); for (const [x, R0, y] of [[px - PW - .02, .05, -.005], [px + PW + .04, .1, .04]]){ const R = S.cyl(R0, 5.05, BR, 32, root); R.rotation.x = Math.PI / 2; R.position.set(x, y, 0); for (const z of [-2.62, 2.62]){ const n = S.cyl(R0 + .05, .14, ST, 24, root); n.rotation.x = Math.PI / 2; n.position.set(x, y, z); } }
  const lines = Array.from({ length:slim ? 25 : 12 }, (_, i) => { const m = S.add(new T.BoxGeometry(i ? .036 : .055, .006, 1), i ? INK : NOW, root); m.castShadow = false; m.visible = false; return m; }), GAP = slim ? .3 : .19, HP = 1.9, nib = S.add(new T.ConeGeometry(.05, .16, 20), ST, root); nib.rotation.x = Math.PI;
  // Bが通った円の道も、線と同じ赤で同時にのばす：円の動きと、まっすぐな線を見くらべるため
  const AN = 120, arc = S.add(new T.RingGeometry(e - .036, e + .036, AN, 1, -2 * PH, 4 * PH), NOW, root); arc.rotation.x = -Math.PI / 2; arc.position.set(e, .018, 0); arc.castShadow = false;
  const at = (t) => { const n = Math.floor(t / HP), u = t / HP - n, k = ease.inOutSine(clamp(u / .88)), d = n % 2 ? -1 : 1; return { n, k, d, f:PH * d * (k * 2 - 1), feed:n + ease.inOutCubic(clamp((u - .88) / .12)) }; };
  S.frame = (dt, t) => {
    const o = at(t + HP * .12), f = o.f, cnt = Math.round(o.k * AN); arc.geometry.setDrawRange((o.d > 0 ? 0 : AN - cnt) * 6, cnt * 6); const ob = 2 * e * Math.cos(f), B = [ob * Math.cos(f), ob * Math.sin(f)], D = [K / ob * Math.cos(f), K / ob * Math.sin(f)], A = meet(0, 0, LA, ...B, LB, 1), C = meet(0, 0, LA, ...B, LB, -1), E = [e, 0];
    put(oa, [0, 0], A); put(oc, [0, 0], C); put(ab, A, B); put(cb, C, B); put(ad, A, D); put(cd, C, D); put(eb, E, B); for (const [g, p] of [[pO, [0, 0]], [pE, E], [pA, A], [pB, B], [pC, C], [pD, D], [knob, B]]) g.position.set(p[0], 0, -p[1]); nib.position.set(D[0], .07, -D[1]);
    const yE = LX * Math.tan(PH); lines.forEach((m, i) => { const n = o.n - i, x = LX + (o.feed - n) * GAP; m.visible = n >= 0 && x < px + PW; if (!m.visible) return; const s0 = n % 2 ? yE : -yE, y1 = i ? -s0 : D[1], len = Math.max(.001, Math.abs(y1 - s0)); m.scale.z = len; m.position.set(x, -.008, -(s0 + y1) / 2); });
  };
}, { cam:[7.7, 6.0, .95], target:[2.05, 0, 0], fov:28.5, fit:1.9, shadow:5.5, sunAt:[-2.5, 6.5, -5.2], sunColor:0xffe2b8, sun:3.6, env:.42, still:8.3, bg:'#1c2638', label:'しんちゅうの棒のリンクが、円の動きを完全な直線に変えて紙に線をひく' }); }

/* ---------- ひらくランプ ---------- */
function lamp(el){ return MX.view3(el, (S) => {
  const { T } = S, V3 = T.Vector3, l = .285, half = 9 * rad, c = Math.cos(half), s = Math.sin(half), G = (1 + Math.sqrt(5)) / 2;
  S.exposure = 1.05; const WOOD = S.mat(0xf3d6a4, .5, 0, { emissive:0xa87840, emissiveIntensity:.75 }), REDW = S.mat(0xe5522f, .5, 0, { emissive:0xb03015, emissiveIntensity:.8 }), HUB = S.mat(0x3a2015, .4, .2), wallM = S.mat(0xb07f56, .95, 0, { emissive:0x6a4128, emissiveIntensity:.5, fog:false }), wall = S.add(new T.PlaneGeometry(26, 16), wallM); wall.position.set(0, 2, -2.9); wall.castShadow = false; const floor = S.add(new T.PlaneGeometry(26, 14), S.mat(0x8a5a3a, .8)); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -2.15, 3); floor.castShadow = false;
  const ball = S.group(), bulbM = new T.MeshBasicMaterial({ color:0xffe3b0 }), bulb = new T.Mesh(new T.SphereGeometry(.15, 28, 20), bulbM); ball.add(bulb); const cord = S.cyl(.014, 6, S.mat(0x2a1c14, .8), 10); cord.position.y = 3.15; const cap = S.cyl(.1, .2, S.mat(0x2a1c14, .6), 24, ball); cap.position.y = .2;
  const L = new T.PointLight(0xffc27a, 30, 0, 1.7); L.castShadow = true; L.shadow.mapSize.set(512, 512); L.shadow.camera.near = .2; L.shadow.camera.far = 16; L.shadow.bias = -.002; L.shadow.radius = 4; ball.add(L); const fill = new T.DirectionalLight(0xffe3c0, 1.1); fill.position.set(3, 4, 7); S.scene.add(fill);
  S.scene.fog = new T.Fog(0x7d5236, 7.2, 10.4); // 奥の棒を壁の色にとかして、手前のはさみを読みやすくする
  // 6つの大きな輪。それぞれを18°ごとに20に分け、「く」の字の棒を2本ずつ入れる
  const N6 = [[0, 1, G], [0, 1, -G], [1, G, 0], [1, -G, 0], [G, 0, 1], [-G, 0, 1]].map(v => new V3(...v).normalize()), verts = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++){ const v = new V3().crossVectors(N6[i], N6[j]).normalize(); verts.push(v, v.clone().negate()); }
  const units = [], nodes = [], key = new Set(); N6.forEach(n => { const u = verts.find(v => Math.abs(v.dot(n)) < 1e-6), w = new V3().crossVectors(n, u), dir = (a) => u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)); for (let i = 0; i < 20; i++){ units.push({ n, m:dir(i * 18 * rad + half), a:dir(i * 18 * rad), b:dir((i + 1) * 18 * rad) }); const d = dir(i * 18 * rad), k = d.toArray().map(x => Math.round(x * 100)).join(); if (!key.has(k)){ key.add(k); nodes.push({ d, big:i % 2 === 0 }); } } });
  const inst = (geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, n); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; ball.add(m); return m; }, RB = new S.G.RBox(1, .088, .026, 2, .01), rods = [WOOD, REDW].map(m => inst(RB, m, units.length * 2)), thin = inst(new T.BoxGeometry(1, .034, .02), new T.MeshBasicMaterial({ colorWrite:false, depthWrite:false }), units.length * 4), pins = inst(new T.CylinderGeometry(.026, .026, .09, 10), HUB, units.length), hubs = inst(new T.SphereGeometry(1, 14, 10), HUB, nodes.length * 2); hubs.castShadow = false; const caps = inst(new T.SphereGeometry(1, 10, 8), HUB, nodes.length);
  rods.forEach(m => m.castShadow = false); pins.castShadow = caps.castShadow = false; // 壁の影は細い棒（thin）だけで落とす
  const M = new T.Matrix4(), X = new V3(), Y = new V3(), Z = new V3(), P = new V3(), Q = new V3(), qq = new T.Quaternion(), UP = new V3(0, 1, 0);
  const seg = (i, p, q, n, off) => { X.subVectors(q, p); const len = X.length(); X.divideScalar(len); Y.crossVectors(n, X); M.makeBasis(X.clone().multiplyScalar(len + .03), Y, n); M.setPosition((p.x + q.x) / 2 + n.x * off, (p.y + q.y) / 2 + n.y * off, (p.z + q.z) / 2 + n.z * off); rods[(i >> 1) % 2].setMatrixAt((i >> 2) * 2 + i % 2, M); thin.setMatrixAt(i, M); };
  const sp = new MX.Spring(.02, .34, .66); let open = .02;
  S.sim = (dt, t) => { const u = (t + .6) % 8.6; sp.to = u > .7 && u < 5 ? 1 : .0; sp.hz = u > 5 || u < .7 ? .26 : .34; open = sp.step(dt); };
  S.frame = (dt, t) => {
    // くの字の折れ目の半径 p を決めると、外側・内側の端の半径は2次方程式の2つの解になる（どちらの端も、放射の線から外れない）
    const p = lerp(.545, l / s * .925, clamp(open, 0, 1.0)), k = Math.sqrt(Math.max(0, l * l - p * p * s * s)), Ro = p * c + k, Ri = p * c - k; let i = 0;
    units.forEach((e, j) => { P.copy(e.m).multiplyScalar(p); const ao = e.a.clone().multiplyScalar(Ro), ai = e.a.clone().multiplyScalar(Ri), bo = e.b.clone().multiplyScalar(Ro), bi = e.b.clone().multiplyScalar(Ri); seg(i++, ao, P, e.n, .013); seg(i++, P, bi, e.n, .013); seg(i++, bo, P, e.n, -.013); seg(i++, P, ai, e.n, -.013); qq.setFromUnitVectors(UP, e.n); M.compose(P, qq, Z.set(1, 1, 1)); pins.setMatrixAt(j, M); });
    nodes.forEach((e, j) => [Ro, Ri].forEach((r, m) => { const z = (e.big ? .052 : .038) * (m ? .62 : 1); M.compose(Q.copy(e.d).multiplyScalar(r), qq.identity(), Z.set(z, z, z)); hubs.setMatrixAt(j * 2 + m, M); if (!m) caps.setMatrixAt(j, M); }));
    rods[0].instanceMatrix.needsUpdate = rods[1].instanceMatrix.needsUpdate = thin.instanceMatrix.needsUpdate = pins.instanceMatrix.needsUpdate = hubs.instanceMatrix.needsUpdate = caps.instanceMatrix.needsUpdate = true;
    const o = clamp(open, 0, 1.1); L.intensity = lerp(6, 30, o); L.shadow.intensity = lerp(.22, .6, o); bulbM.color.setRGB(lerp(1.6, 3, o), lerp(.95, 2.3, o), lerp(.45, 1.35, o)); ball.rotation.y = .3 + t * .05 + open * .5; ball.rotation.z = .03 * Math.sin(t * .8); ball.rotation.x = .1;
  };
}, { cam:[0, .15, 7.6], target:[0, .12, 0], fov:31, sun:false, env:.05, still:3.4, bg:'#5b3a26', label:'くの字のはさみでできた球の形のランプが開き、壁に骨組みの影が広がる' }); }

TABS.push({ id:'linkage', label:'リンクとカム', icon:'⚯', intro:'棒と軸、そして形のある円板だけで、<b>ただの回転を、別の動きに変える</b>しくみを集めました。「ゆっくり行って、すばやく戻る」「しばらく止まって、一気に進む」「1か所を引くと全体が開く」のような動きは、棒の長さやカムの形で決まります。', sections:[
{ title:'棒と軸で、回る動きを別の動きに変える', intro:'どの見本も、棒の長さを変えないという約束から、節の位置を毎回計算しています。', layout:'cards lg', items:[
{ name:'星型エンジンの棒の動き', en:'Radial engine', wide:true, h:400, init:radial, stage:'mx-m-linkage-tall',
  desc:'放射状に並んだ7つのピストンが、1本の軸を順番に押す動きです。軸に直接つながるのは<b>しんちゅう色の親の棒1本だけ</b>で、ほかの6本は親の棒のふちに付いています。火が付くのは1つおき（1→3→5→7→2→4→6）なので、力がとぎれず、鼓動のようなリズムになります。番号の札は、右の表（せまい画面では下）の行と同じ筒です。くり返し順番に働く処理や、力強い読み込み中の表現の参考になります。',
  tags:['3D', '断面図', '順番に働く', '鼓動'],
  recipe:[['時間', '軸の1回転が約2.7秒（本物よりずっとゆっくり）'], ['順番', '軸が約103°（720÷7）進むごとに、1つおきの気筒に火が付く'], ['イージング', '火が付くたびに軸の速さが約1.3倍になり、すぐ元に戻る'], ['長さの比', '軸のうで .42・親の棒 1.56・ふちの半径 .29'], ['表', '7行 × 2回転分（720°）。縦線の「いま」は左から約21%。火が付いた筒は番号も赤い']],
  reduce:'1番の気筒に火が付いた直後の1枚で止めます。',
  prompt:'three.jsで、7気筒の星型エンジンの断面模型を作ってください。背景は青みがかった灰緑の壁、切り口だけ朱色、ピストンは銀色、親の棒だけしんちゅう色にします。気筒は51.4°ずつ放射状に並べ、手前半分を切って中を見せます。軸の先のピン（半径0.42）が1回転2.7秒で時計回りに回り、親の棒（長さ1.56）は1番の気筒の線の上に端があることから向きを計算します。残り6本の棒は、親の棒のふち（半径0.29）に付け、それぞれの気筒の線と、棒の長さの円の交点をピストンの位置にします。火が付く順番は1→3→5→7→2→4→6で、軸が102.9°進むごとです。火が付いた筒の中をオレンジに光らせて0.5秒で弱め、その瞬間だけ回転を1.3倍速くします。筒の中の色は、吸気＝うすい水色、圧縮＝濃い青、排気＝灰茶に変えてください。筒の先に1〜7の番号の丸い札を置き、燃焼の間だけ札を赤くします。右側（せまい画面では下）には、同じ番号の7行の表を置き、燃焼＝赤・排気＝灰・吸気＝うすい水色・圧縮＝青の帯を左へ流して、縦線で「いま」を示してください。背景に落ちる影はごくうすくします。',
  code:'// 親の棒：1番の気筒は真上。棒の長さ L から、端の高さと棒の向きが決まる\nconst cx = r * Math.cos(th), cy = r * Math.sin(th);\nconst s0 = cy + Math.sqrt(L*L - cx*cx), psi = Math.atan2(s0 - cy, -cx) - Math.PI/2;\n// i番目の棒：親の棒のふちの点 (kx, ky) から、気筒の線（向き a）の上の点を求める\nconst kx = cx + rho * Math.cos(a + psi), ky = cy + rho * Math.sin(a + psi);\nconst along = kx*Math.cos(a) + ky*Math.sin(a), side = kx*Math.sin(a) - ky*Math.cos(a);\nconst piston = along + Math.sqrt(l*l - side*side);' },
{ name:'リンクの脚で歩く小屋', en:'Walking linkage', wide:true, h:400, init:walker,
  desc:'11本の棒の組み合わせで、軸の回転が「足を着けて送り、持ち上げて前へ戻す」歩く動きに変わります。濃い1本の脚を目で追ってください。赤い点線がその足先の通り道で、<b>底がほぼ平ら</b>なので、体があまり上下しません。3つずつずらした脚が交代で地面を受けます。車輪とちがう、生き物のような進み方を見せたいときに使えます。',
  tags:['2D', 'シルエット', '歩く', '足がすべらない'],
  recipe:[['時間', '軸の1回転が約2.5秒（風のように少し速くなったり遅くなったりする）'], ['棒の長さ', '軸 15・50・61.9／上の三角 41.5・40.1・55.8／下 39.3・39.4／足の三角 36.7・49・65.7'], ['ずれ', '3組を120°ずつ、奥の脚はさらに60°ずらす。計12本の脚'], ['見せ方', '1本だけ濃い紺で太く、残りの手前5本は灰青、奥の6本はさらにうすい色'], ['進む量', 'いちばん低い足が地面の上で動かないように、体のほうを進める']],
  reduce:'足がそろって見える瞬間の1枚で止めます。',
  prompt:'Canvasで、12本のリンクの脚で朝の砂浜を右へ歩く、小さな小屋を作ってください。空はうすい桃色からクリーム色、砂はぬれたベージュ、小屋は濃い紺のシルエット、旗とドアだけ朱色です。脚はテオ・ヤンセンの比率（軸15、棒50・61.9、支点は軸から左38・下7.8、41.5・40.1・55.8の三角、39.3、39.4、36.7・49・65.7の三角）で、節の位置は2つの円の交点で求めます。手前6本（左右に3本ずつ、120°ずらす）と、奥に6本置きます。追いかける1本だけを濃い紺で太くかき、手前の残りは灰青の細い線、奥はもっとうすい色にします。毎フレーム、いちばん低い足が地面に着いて動かないように、体の高さと進む量を決めてください。着いた所に足あとを残し、小屋のランプは体の加速でゆらします。1本の足先の通り道を赤い点線で見せてください。',
  code:'// 2つの円の交点で、節を1つずつ決める（s は 1 か -1。どちら側に曲がるか）\nfunction meet(ax, ay, ra, bx, by, rb, s){\n  const dx = bx-ax, dy = by-ay, d = Math.hypot(dx, dy);\n  const a = (ra*ra - rb*rb + d*d) / (2*d), h = Math.sqrt(Math.max(0, ra*ra - a*a));\n  return [ax + (a*dx - s*h*dy)/d, ay + (a*dy + s*h*dx)/d];\n}\n// 足がすべらないように：着いている足が後ろへ動いた分だけ、体を前へ進める\nbodyX -= footNow.x - footBefore.x;' },
{ name:'早戻り（ゆっくり行って、すばやく戻る）', en:'Quick-return mechanism', wide:true, h:380, init:quick, stage:'mx-m-linkage-mid',
  desc:'軸は同じ速さで回っているのに、上の棒は<b>行きに240°、戻りに120°</b>を使います。金属をけずる機械で、仕事をする行きはゆっくり力強く、空で戻る時間は短くするためのしくみです。紺色の写真は、<b>同じ時間（0.15秒）ごとに写した刃の残像</b>です。行きは16コマで細かく、戻りは8コマで粗く並び、間が広いほど速いと分かります。「開くときはていねいに、閉じるときはさっと」という画面の動きの考え方にもなります。',
  tags:['2D', '図面', '行きと戻りの差', 'タメ'],
  recipe:[['時間', '1周 3.6秒（行き 2.4秒・戻り 1.2秒）'], ['長さの比', 'ピンの半径：軸と支点の間＝1：2。腕の振れは左右30°ずつ'], ['残像', '0.15秒ごとに24コマ（行き16・戻り8）。前の周の残像は濃さ20%で残す'], ['イージング', '付けていない。軸の等速の回転から、腕の角度を計算した結果だけ']],
  reduce:'戻りの途中で止め、行き16コマと戻りの残像を並べて見せます。',
  prompt:'Canvasで、早戻り機構の動く図面を作ってください。紙はアイボリーに薄い方眼、線は黒インク、行きは青、戻りは赤の3色です。下の支点から長い腕を立て、支点から116px上に円板の軸を置き、半径58pxのピンを3.6秒で1周、等速で時計回りに回します。ピンは腕のみぞの中をすべり、腕の角度は「支点からピンへの向き」です。腕の先（長さ222px）が、横にだけ動く棒を押します。円板には、行きに使う240°を青、戻りの120°を赤でうすく塗ります。機械の右（せまい画面では上）に紺色の写真の枠を置き、上下2段に分けます。1周を24等分した0.15秒ごとに、その時の刃の位置へ刃の形の残像を1つずつ残します。上の段は行きの16コマ（うすい青）、下の段は戻りの8コマ（朱色）で、いまの刃は白、前の周の残像は20%の濃さです。間の広さだけで速さのちがいが読めるようにします。機械の左端の刃は、行きの間だけ材料をけずって、くずを巻きます。戻る間は刃を少し持ち上げ、材料を一皮分せり上げてください。動かない方眼や台は、別のCanvasに1回だけかいて使い回します。',
  code:'// 等速の角度 a → 腕の角度 → 棒の位置。イージングは使わない\nconst pin = [cx + R*Math.sin(a), oy - R*Math.cos(a)];\nconst arm = Math.atan2(pin[0] - cx, pivotY - pin[1]);\nconst x = L * Math.sin(arm);\n// 行きに使う角度 = 360 - 2*acos(R/D)。R:D = 1:2 なら 240°' },
{ name:'円を直線に変えるリンク', en:'Straight-line linkage', wide:true, h:400, init:straight, stage:'mx-m-linkage-low',
  desc:'赤いうでの先は<b>赤い円の弧</b>の上を動いているだけなのに、ひし形の反対の角は<b>完全な直線</b>を行き来します。支点から2つの角までの距離をかけた数が、いつも同じになるためです。みぞもレールも使わずに、まっすぐな動きが生まれる驚きがあります。ていねいに作られた道具の質感を見せたいときの参考にもなります。',
  tags:['3D', 'しんちゅうの模型', '直線', '手仕事'],
  recipe:[['時間', '片道 1.9秒（動く 1.67秒＋紙を送る .23秒）'], ['長さの比', '長い棒 2.6・ひし形の辺 1.12・赤いうで .98'], ['決まり', '支点からの距離の積＝2.6² − 1.12² ≒ 5.51 で一定'], ['イージング', 'うでを左右75°ずつ、inOutSine で振る'], ['紙', '片道ごとに .19 送る（せまい画面は .3）。いまの線だけ赤']],
  reduce:'4本の線がたまり、5本目を引いている途中の1枚で止めます。',
  prompt:'three.jsで、しんちゅうと木でできた「直線をかくリンク」の模型を作ってください。濃紺の布の上に、赤茶の木の台、クリーム色の紙、しんちゅうの棒、かき終えた線は紺、いまかいている線と持ち手は赤です。支点Oから長さ2.6の黒い棒を2本出し、その先A・Cと、角B・Dを長さ1.12の棒4本でひし形につなぎます。Bは、Oから0.98はなれた軸Eのまわりを半径0.98で回し（円がOを通るのが条件）、左右75°ずつ、片道1.67秒で振ります。DはOとBの延長線上で、OB×OD＝2.6²−1.12²になる位置です。Dのペンで、白紙に線を1本ずつペン先からのばして引き、同じ長さの時間でBが通った円の弧も赤くのばします。片道ごとに紙を0.19だけ手前へ送り、かき終えた線を紺に変えて、平行な線をためます。ペンは紙の中ほどに来るようにします。棒は上下に重ねて段を付け、ねじの頭と影も入れてください。',
  code:'// f：支点から見た角度。B は O を通る円の上にある\nconst OB = 2 * e * Math.cos(f), k = LA*LA - LB*LB, OD = k / OB;\nconst B = [OB*Math.cos(f), OB*Math.sin(f)];\nconst D = [OD*Math.cos(f), OD*Math.sin(f)];   // D の横の位置は、いつも k / (2e)\nconst A = meet(0, 0, LA, ...B, LB, 1), C = meet(0, 0, LA, ...B, LB, -1);' },
{ name:'板の上の点がえがく曲線', en:'Coupler curves', wide:true, h:400, init:curves,
  desc:'2本の足に支えられた1枚の板に、点を52個並べました。同じ板の上の点なのに、場所が少しちがうだけで、しずく・豆・8の字と<b>別々の輪</b>をえがき、重なると織物のような模様になります。棒の長さをゆっくり変えると、模様全体がなめらかに変わります。背景の絵や、音楽に合わせた映像の下地に向いています。',
  tags:['2D', '線画', '模様', '背景'],
  recipe:[['時間', '最初の1周は 2.3秒、そのあと1周 約4.2秒。6秒ごとに、4秒かけて次の長さの組へ変わる'], ['線', '52本（せまい画面は36本）・太さ 1.1px（せまい画面は 1px）・1本だけ 2.8px のオレンジ'], ['決まり', 'いちばん短い棒＋いちばん長い棒＜残り2本の和（短い棒が1回転できる条件）']],
  reduce:'1周分をかき終えた模様で止めます。',
  prompt:'Canvasで、四節リンクの曲線の模様を全面にかいてください。背景は深い緑（#0f3a34）、線はクリーム色の細線、1本だけオレンジの太線です。回る棒0.47、つなぐ板1.03、ゆれる棒0.89、土台1.11の比で、短い棒を1周4.2秒で等速に回します。つなぐ板に、ゆるい弓なりに52個の点を並べ、それぞれの点の1周分の通り道を線でかきます。最初に模様全体をうすい下書き（濃さ17%）で見せ、1周目だけ2.3秒に速めて、点の後ろに線をのばします。そのあとは閉じた輪のまま残します。6秒たったら、4秒かけて棒の長さを別の組へ inOutSine で変え、模様全体を変形させます。いまの板とリンクも重ねて見せ、模様が画面いっぱいになるように毎回大きさを合わせてください。',
  code:'// 板の向きを1回計算すれば、板の上のどの点も同じ式で出せる\nconst A = [a*Math.cos(th), a*Math.sin(th)], B = meet(...A, b, d, 0, c, 1);\nconst cos = (B[0]-A[0])/b, sin = (B[1]-A[1])/b;\nconst point = (u, v) => [A[0] + u*cos - v*sin, A[1] + u*sin + v*cos];' } ] },
{ title:'形と休みで、動きの順番を決める', intro:'カムは「動きを形にして覚えておく」部品です。ふくらみで動き、丸い所で休みます。', layout:'cards lg', items:[
{ name:'カムの形が動きの楽譜になる', en:'Cam and follower', wide:true, h:420, init:camrec, stage:'mx-m-linkage-taller',
  desc:'回る円板のふちを、ころの付いた棒がなぞります。<b>ふくらむ坂では上がり、丸い所では止まる</b>ので、円板の形がそのまま時間のグラフになります。赤い坂と、紙の赤い線を見くらべてください。「かたつむり」は急に落ちて、重さで少しはねます。下のボタンで形を選べます。アニメーションのキーフレームを、手でさわれる形にした物とも言えます。',
  tags:['2D', '操作できる', '休みと動き', 'レコード'],
  recipe:[['時間', '1周 3.4秒。操作しないと2.6周ごとに次の形へ（形の変化は .7秒。その間はペンを上げ、紙に色の帯を残す）'], ['休んで上がる', '16%休む→26%上がる→18%休む→26%下がる→14%休む'], ['イージング', '上がり方はサイクロイド t − sin(2πt)/2π（動き始めと止まりで力が0になる）'], ['落ちたとき', '自由に落ちて、速さの28%ではね返る']],
  reduce:'坂を上がった所の1枚で止めます。形はボタンで選べます。',
  prompt:'Canvasで、カムと押し棒のしくみをレコードのような絵で作ってください。背景はからし色、カムは黒いレコード盤（細いみぞと光の筋）、紙はクリーム色、強調は赤です。1周分の高さの表から、カムの形を作ります。形は「ころの中心の道」から、ころの半径12pxだけ内側にした線です。カムを3.4秒で1周、時計回りに回し、真上のころが上下します。高さは「16%休む→26%で上がる→18%休む→26%で下がる→14%休む」、上がり方は t − sin(2πt)/2π です。棒から横に腕を出してペンを付け、左へ流れる紙に高さの線をかきます。せまい画面では紙を上に全幅で置き、押し棒の先をそのままペンにしてください。上がる坂は、カムのふちも紙の線も赤くします。形を切り替える0.7秒の間と、棒が新しい形に着くまではペンを上げ（白ぬきにする）、紙にはからし色の帯だけを残して、途中の動きを線に混ぜません。ハート・かたつむり・三つ葉の形もボタンで選べ、かたつむりは段で自由に落ちて1〜2回小さくはねるようにしてください。',
  code:'// 1周 u（0〜1）→ 高さ。休む・上がる・休む・下がる・休む\nconst cyc = t => t - Math.sin(2*Math.PI*t) / (2*Math.PI);\nconst lift = u => u < .16 ? 0 : u < .42 ? cyc((u-.16)/.26) : u < .6 ? 1\n                : u < .86 ? 1 - cyc((u-.6)/.26) : 0;\n// 押し棒は、カムより上なら自由に落ちる。着いたら少しはねる\nvy -= g*dt; y += vy*dt;\nif (y <= lift(u)){ y = lift(u); vy = Math.max(rise, -vy * .28); }' },
{ name:'1本の軸で動く紙の舞台', en:'Cam-driven paper theatre', wide:true, h:420, init:theatre, stage:'mx-m-linkage-tall',
  desc:'取っ手を回すと、軸に並んだ25枚の円板（せまい画面は13枚）が、紙の波を順番に持ち上げます。となりの円板を<b>少しずつずらして</b>付けてあるので、上下しているだけの紙が、横へ進む波に見えます。赤い2枚が舟を、水色の1枚がくじらの尾を動かします。たくさんの物を1つの時計で動かす、少しずつ遅らせる演出（ずらし）の元の形です。',
  tags:['2D', '切り絵', '少しずつ遅らせる', '物語'],
  recipe:[['時間', '1周 約3.6秒。手で回すように、速さが約±22%変わる'], ['ずれ', 'となりの円板と 28.8°（1周の12.5分の1）。せまい画面は 32.7°'], ['波の高さ', '円板の中心のずれ＝見本の高さの9%（上下の幅は18%）。波の紙の動きと同じ'], ['くじら', '1周のうち、12%で上がり、18%とどまり、12%でもぐる']],
  reduce:'舟がかたむき、くじらの尾が出た1枚で止めます。',
  prompt:'Canvasで、紙のからくり舞台を作ってください。上は紺色の夜空にクリーム色の満月、糸でつった星、青の切り紙の波を前後2列、赤い舟。下は茶色の厚紙の箱に窓を開け、軸に並んだ25枚の円板を見せます。円板は中心をずらして軸に付け、となりと28.8°ずつずらします。軸を1周3.6秒で回すと、円板のいちばん高い所に乗った棒が上下し、同じ高さだけ波の紙が動きます。中心のずれは画面の高さの9%と大きめにして、波の山が横へ進むのがはっきり見えるようにします。舟は2本の棒の高さの平均で上下し、2本の差でかたむきます。別の1枚だけふくらみのあるカムにして、1周に1回、くじらの尾を波の間から起こします。紙には1枚ずつ、ぼけた影を付けて重なりを見せてください（影付きの紙は先に1回だけ画像にして使い回す）。右端の赤い取っ手を手で回すように、速さを少しゆらします。',
  code:'// i 番目の円板の高さ。となりと step ずつ遅れるので、波が横へ進んで見える\nconst lift = i => e * Math.cos(turn - i * step);\nwaves.forEach((w, i) => w.y = base - lift(i));\n// 舟：2本の棒の平均で上下、差でかたむく\nconst a = lift(b - 1), c = lift(b + 1);\nboat.y = sea - (a + c) / 2;  boat.rotation = Math.atan2(a - c, dx * 2);' },
{ name:'ジェネバ機構の映写機（止まる・送る）', en:'Geneva drive', wide:true, h:380, init:geneva,
  desc:'赤い円板はずっと回っているのに、黒い十字の車は<b>4分の1周だけ動いて、4分の3は止まる</b>をくり返します。この休みの間だけ光を通すと、フィルムのコマが止まって見えます。初めはゆっくり、途中から速くなり、同じ動きのまま、なわとびの絵が動き出します。コマ送りの切り替えや、カチッと止まる目盛りの動きに向いています。',
  tags:['2D', 'ポスター調', '間欠', 'コマ送り'],
  recipe:[['動く・止まる', '円板の1周のうち 90°で送り、270°は止まる'], ['時間', '毎秒 .5コマ → 6.5秒から4.5秒かけて 8コマ → 17秒から遅くなる（22秒でくり返す）'], ['形', 'ピンの半径＝十字の半径＝軸の間 × 1/√2（みぞに、まっすぐ入る条件）'], ['点滅', 'ゆっくりのときだけ幕を暗くする。速いときは暗くしない']],
  reduce:'ピンがみぞに入る直前の、幕に絵がうつっている1枚で止めます。',
  prompt:'Canvasで、ジェネバ機構でフィルムを送る映写機を、赤・黒・クリーム・黄色のポスター調で作ってください。左に赤い円板、その右に4本みぞの黒い十字の車を置き、軸の間を132px、ピンの半径と十字の半径をどちらも93px（132÷√2）にします。円板は等速で回し、ピンがみぞにある90°の間だけ、十字の角度をピンの位置から atan2 で計算して90°進めます。残りの270°は止めます。十字の車と同じ軸に、フィルムの穴にかみ合う歯の車を付け、フィルムを1回に1コマ下へ送ります。フィルムが止まっている間だけ、黄色い光が右の幕に届きます。コマには、なわとびをする子どもの8枚の絵をかきます。初めは毎秒0.5コマ、そこから毎秒8コマまでゆっくり速くして、止まった絵が動いて見える変化を見せてください。速いときは画面を点滅させないでください。',
  code:'// q：円板の角度（-π〜π）。ピンがみぞにあるのは ±45° の間だけ\nconst R = C * Math.SQRT1_2, px = R*Math.cos(q), py = R*Math.sin(q);\nconst p = Math.abs(q) < Math.PI/4\n  ? (Math.atan2(py, C - px) + Math.PI/4) / (Math.PI/2)   // 0→1（送る）\n  : q > 0 ? 1 : 0;                                       // 止まる\ncross.rotation = (turns + p) * Math.PI/2;' } ] },
{ title:'つながりで、全体が同時に開く', layout:'cards lg', items:[
{ name:'くの字のはさみで開く球のランプ', en:'Expanding scissor sphere', wide:true, h:420, init:lamp,
  desc:'「く」の字に曲がった棒を2本ずつ、はさみのように止めて輪にし、6つの輪で球にしました。どの端も中心から放射状にしか動けないので、<b>1か所が開くと、全体が同じ形のまま大きく</b>なります。はさみの2本は、白い木と赤い木で色を分けました。中の明かりが壁にうすい影を落とし、開くほど部屋が明るくなります。メニューや写真の束が一気に開く場面の、手ざわりの参考になります。',
  tags:['3D', '光と影', '開く・たたむ', '展開'],
  recipe:[['時間', '8.6秒でひとめぐり。開く側は約1.5秒、開いたまま待ち、ゆっくりたたむ'], ['ばね', '開く：.34回/秒・減衰 .66／たたむ：.26回/秒・減衰 .66'], ['数', '6つの輪 × 20組 × 棒2本＝240本。曲がりは162°'], ['大きさ', '半径 .81 → 約1.8（約2.2倍）。開ききる手前の92%で止め、くの字を残す'], ['影', '開くほど濃く（22% → 60%）。影を落とすのは見た目より細い棒']],
  reduce:'開ききって、壁にうすい影が広がった1枚で止めます。',
  prompt:'three.jsで、開いたりたたまれたりする木の骨組みのランプを作ってください。夕方の土色の壁の前に、コードでつった電球があり、そのまわりを球の骨組みが囲みます。明かりは中の電球（暖かい色の点光源、影あり）と、手前からの弱い光だけです。球は6つの大円の輪でできていて、輪の向きは正二十面体の向かい合う頂点を結ぶ6本の軸（(0,1,±φ)・(1,±φ,0)・(±φ,0,1)、φ＝1.618）に垂直です。1つの輪は18°ずつ20組に分け、輪どうしが交わる30か所がちょうど組の境目に来るように始まりの角度をそろえ、そこは共通の玉でつなぎます。各組は、くの字に曲がった棒2本（1本は白い木、1本は赤い木）を中央の軸で止めた物です。軸の半径pを決めると、棒の端の半径は p·cos9° ± √(l² − p²·sin²9°)（l＝棒の半分の長さ 0.285）の2つになり、どちらの端も放射の線からずれません。pを0.55から1.68まで（最大の約92%。くの字が一直線にならない所）、ばね（1秒に0.34回・減衰0.66）で動かして開き、3秒ほど待ってからゆっくりたたみます。開くほど電球を明るくし、壁に落ちる骨組みの影は細く、うすくぼかして、主役より弱くしてください。棒の節には小さなこげ茶の玉を付け、奥の棒は霧で壁の色にとかします。',
  code:'// 曲がった棒の折れ目の半径 p から、外側と内側の端の半径を出す（half = 9°）\nconst k = Math.sqrt(l*l - (p*Math.sin(half))**2);\nconst outer = p*Math.cos(half) + k, inner = p*Math.cos(half) - k;\n// 1本目：左の外側 → 折れ目 → 右の内側　2本目：右の外側 → 折れ目 → 左の内側\n// 棒の長さも曲がりの角度も、p が変わっても一定のまま' } ] } ] });
VD.annotate(TABS, {
  '星型エンジンの棒の動き': { source:[['Radial engine（Wikipedia）', 'https://en.wikipedia.org/wiki/Radial_engine'], ['Firing order（Wikipedia）', 'https://en.wikipedia.org/wiki/Firing_order']], checked:'2026年12月23日', verify:'火が付く順番と、720°÷気筒の数の間かくを確かめました。大きさの比と弁の開く時期は、見本のために決めた値です。' },
  'リンクの脚で歩く小屋': { source:[["Jansen's linkage（Wikipedia）", 'https://en.wikipedia.org/wiki/Jansen%27s_linkage']], checked:'2026年12月23日', verify:'棒の長さの比を確かめ、足先の通り道は計算して底がほぼ平らになることを見ました。' },
  '早戻り（ゆっくり行って、すばやく戻る）': { source:[['Quick return mechanism（Wikipedia）', 'https://en.wikipedia.org/wiki/Quick_return_mechanism']], checked:'2026年12月23日', verify:'240°と120°は、見本の長さの比（1：2）から計算した値です。比を変えると変わります。' },
  '円を直線に変えるリンク': { source:[['Peaucellier–Lipkin linkage（Wikipedia）', 'https://en.wikipedia.org/wiki/Peaucellier%E2%80%93Lipkin_linkage']], checked:'2026年12月23日' },
  '板の上の点がえがく曲線': { source:[['Four-bar linkage（Wikipedia）', 'https://en.wikipedia.org/wiki/Four-bar_linkage'], ['四節リンクの曲線の図集（Cedarville University）', 'https://kinematics.cedarville.edu/']], checked:'2026年12月23日' },
  'カムの形が動きの楽譜になる': { source:[['Cams design（カルロス3世大学の講義資料）', 'https://ocw.uc3m.es/pluginfile.php/2605/mod_page/content/13/unit7_cams_design.pdf'], ['Cam Followers for Automata（Cabaret Mechanical Theatre）', 'https://cabaret.co.uk/cam-followers-for-automata-dugs-tips-16/']], checked:'2026年12月23日' },
  'ジェネバ機構の映写機（止まる・送る）': { source:[['Geneva drive（Wikipedia）', 'https://en.wikipedia.org/wiki/Geneva_drive'], ['映写機のジェネバ機構の特許 US6183087B1', 'https://patents.google.com/patent/US6183087B1/en']], checked:'2026年12月23日', verify:'4本みぞで「90°送り・270°停止」になること、映画の1コマは24分の1秒であることを確かめました。見本の速さは毎秒8コマまでです。' },
  'くの字のはさみで開く球のランプ': { source:[['Hoberman mechanism（Wikipedia）', 'https://en.wikipedia.org/wiki/Hoberman_mechanism']], checked:'2026年12月23日', verify:'端の半径の式は、棒の長さが変わらない条件から自分で計算し、曲がりの角度が一定になることを確かめました。' },
});
})();
