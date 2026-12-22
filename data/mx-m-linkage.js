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
const line = (g, pts, c, w, close) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };

/* ---------- 浜辺を歩く小屋（ヤンセンの脚） ---------- */
function walker(el){ return MX.view2(el, (S) => {
  const { g, w, h } = S, INK = '#1d2a33', RED = '#dd4327', gy = h * .8, k = Math.min(h * .00385, w * .003);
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
  const drawLegs = (far, X, Y) => {
    const col = far ? '#a99c92' : INK, t = (far ? 2.6 : 3.4) * k;
    P.forEach((q, i) => { if (q.far !== far) return; const f = (p) => [X + p[0] * k, Y - p[1] * k], p = {}; for (const j of 'PGUDLKT') p[j] = f(q[j]);
      if (!far){ g.fillStyle = 'rgba(29,42,51,.16)'; for (const tri of [[p.U, p.D, p.G], [p.K, p.L, p.T]]){ g.beginPath(); tri.forEach((z, n) => n ? g.lineTo(...z) : g.moveTo(...z)); g.fill(); } }
      line(g, [p.U, p.D, p.G], col, t, 1); line(g, [p.K, p.L, p.T], col, t, 1); bar(p.P, p.U, t * .8, col); bar(p.P, p.L, t * .8, col); bar(p.D, p.K, t * .8, col); bar(p.L, p.G, t * .8, col);
      if (!far) for (const j of 'UDLKG') dot(g, ...p[j], 1.5 * k, '#f8ead6'); dot(g, p.T[0], p.T[1] - k, 2.6 * k, col); });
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
    g.save(); g.globalAlpha = .2; g.translate(0, gy * 2 + 3); g.scale(1, -1); g.beginPath(); g.rect(0, gy - h * .5, w, h * .5); g.clip(); drawLegs(0, X, Y); g.restore();
    // 小石と足あと（地面といっしょに流れる）
    for (let i = 0; i < 60; i++){ const z = (i * .618) % 1, x = mod(i * 143.7 - cam * (.75 + z * .6), w + 40) - 20; g.fillStyle = i % 4 ? 'rgba(110,82,62,.32)' : 'rgba(255,246,230,.6)'; g.fillRect(x, h * (.75 + z * .24), 2 + z * 5, 1 + z * 1.6); }
    for (const [x, far] of prints){ g.beginPath(); g.ellipse(X + (x - bx) * k, gy + (far ? -5 : 5) * k * .6 + 1.5, 4 * k, 1.5 * k, 0, 0, TAU); g.fillStyle = 'rgba(92,66,48,.42)'; g.fill(); }
    drawLegs(1, X, Y - 3 * k); hut(X, Y - 10 * k, t); drawLegs(0, X, Y); dot(g, X, Y, 17.5 * k, INK); { const a = c; line(g, [[X, Y], [X + 15 * k * Math.cos(a), Y - 15 * k * Math.sin(a)]], '#f8ead6', 2 * k); } dot(g, X, Y, 2.6 * k, RED);
    // 足先の通り道（体から見た形）
    const q = P[6], f = (p) => [X + p[0] * k, Y - p[1] * k]; g.setLineDash([k * 1.2, k * 3]); line(g, loop.map(f), RED, 1.7 * k, 1); g.setLineDash([]); dot(g, ...f(q.T), 3.4 * k, RED);
  };
}, { still:2.2, label:'6組のリンクの脚で、小屋が朝の浜辺を歩く' }); }

/* ---------- 早戻り ---------- */
function quick(el){ return MX.view2(el, (S) => {
  const { g, w, h } = S, wide = w > 620, INK = '#23262b', BL = '#2a5f92', RED = '#c8341f', PAPER = '#f3ecda';
  const s = Math.min(h / 316, w / (wide ? 905 : 350)), D = 116 * s, R = D / 2, L = 214 * s, cx = wide ? w / 2 - 62 * s : 98 * s, ay = h - 32 * s, oy = ay - D, ry = ay - L - 8 * s, link = 46 * s, W = 2.4 * s;
  const px = wide ? cx + 262 * s : 196 * s, PER = 3.6, speed = (h - 20) / (PER * 2.1), hist = []; let a = 0, feed = 0, cut = 0; const T0 = -Math.PI * 2 / 3;
  // 軸の角度 a（下向きの直線から測る）→ 腕の角度 → 上の棒の位置
  const solve = (a) => { const p = [cx + R * Math.sin(a), oy - R * Math.cos(a)], q = Math.atan2(p[0] - cx, ay - p[1]), b = [cx + L * Math.sin(q), ay - L * Math.cos(q)]; return { p, q, b, x:b[0] - cx + link - link }; };
  const ends = L * .5; const beats = Array.from({ length:24 }, (_, i) => solve(T0 + i * TAU / 24 + 1e-6));
  S.sim = (dt) => { a = (a + TAU / PER * dt); const u = mod(a, TAU) / TAU, k = solve(T0 + a); hist.push([k.x, u < 2 / 3 ? 0 : 1]); if (hist.length > 60 * PER * 2.2) hist.shift(); cut = u; };
  a = -TAU * 2.2; for (let i = 0; i < 60 * PER * 2.2; i++) S.sim(1 / 60);
  const plate = (x, y, bw, bh, fill) => { g.fillStyle = fill; g.fillRect(x, y, bw, bh); g.strokeStyle = INK; g.lineWidth = 1.6; g.strokeRect(x, y, bw, bh); };
  const pin = (x, y, r) => { dot(g, x, y, r, PAPER); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke(); dot(g, x, y, r * .3, INK); };
  const slotBar = (a, b, r, col) => { g.lineCap = 'round'; line(g, [a, b], INK, r * 2 + 3); line(g, [a, b], col, r * 2); };
  S.frame = (dt, t) => {
    g.fillStyle = PAPER; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(42,95,146,.12)'; g.lineWidth = 1; g.beginPath(); const gs = 20 * s; for (let x = (w % gs) / 2; x < w; x += gs){ g.moveTo(x, 0); g.lineTo(x, h); } for (let y = gs / 2; y < h; y += gs){ g.moveTo(0, y); g.lineTo(w, y); } g.stroke();
    const k = solve(T0 + a), u = mod(a, TAU) / TAU, back = u >= 2 / 3, x0 = cx + k.x;
    // 行きに使う角度（青）と、戻りに使う角度（赤）
    const base = -Math.PI / 2 + T0; for (const [f, e, c] of [[0, TAU * 2 / 3, 'rgba(42,95,146,.17)'], [TAU * 2 / 3, TAU, 'rgba(200,52,31,.2)']]){ g.beginPath(); g.moveTo(cx, oy); g.arc(cx, oy, R + 15 * s, base + f, base + e); g.fillStyle = c; g.fill(); }
    g.setLineDash([9, 4, 2, 4]); line(g, [[cx, ay + 16 * s], [cx, ry - 22 * s]], 'rgba(35,38,43,.45)', 1); for (const d of [-1, 1]) line(g, [[cx, ay], [cx + d * ends, ay - L * Math.cos(30 * rad)]], 'rgba(35,38,43,.35)', 1); g.setLineDash([]);
    // 等しい時間ごとの、ピンの位置と、上の棒の位置
    beats.forEach((b, i) => { const c = i < 16 ? BL : RED; dot(g, ...b.p, 1.7 * s, c); const y = ry - 20 * s; line(g, [[cx + b.x, y - (i < 16 ? 11 : 0) * s], [cx + b.x, y + (i < 16 ? 0 : 11) * s]], c, 1.8); });
    if (wide){ g.fillStyle = INK; g.font = F(Math.max(12, 12.5 * s)); g.textAlign = 'center'; g.fillText('同じ時間ごとの位置', cx, ry - 38 * s); }
    // みぞ付きの腕
    const A = [cx, ay], B = k.b, dir = [Math.sin(k.q), -Math.cos(k.q)], at = (d) => [cx + dir[0] * d, ay + dir[1] * d]; slotBar(A, B, 11 * s, '#e3d9bf'); g.lineCap = 'round'; line(g, [at(D - R - 12 * s), at(D + R + 14 * s)], INK, 13 * s); line(g, [at(D - R - 12 * s), at(D + R + 14 * s)], '#fffaf0', 10 * s);
    // 軸の円板とピン
    g.beginPath(); g.arc(cx, oy, R + 9 * s, 0, TAU); g.strokeStyle = INK; g.lineWidth = W; g.stroke(); g.fillStyle = 'rgba(35,38,43,.06)'; g.fill(); line(g, [[cx, oy], k.p], INK, 5 * s); pin(cx, oy, 6.5 * s); g.save(); g.translate(...k.p); g.rotate(k.q); plate(-5 * s, -9 * s, 10 * s, 18 * s, back ? RED : BL); g.restore(); pin(...k.p, 3.6 * s); pin(...A, 8 * s);
    { g.beginPath(); for (let i = 0; i < 6; i++){ g.moveTo(cx - 22 * s + i * 8 * s, ay + 18 * s); g.lineTo(cx - 28 * s + i * 8 * s, ay + 26 * s); } g.moveTo(cx - 26 * s, ay + 18 * s); g.lineTo(cx + 26 * s, ay + 18 * s); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke(); line(g, [[cx - 14 * s, ay + 18 * s], [cx - 6 * s, ay + 4 * s]], INK, 1.6); line(g, [[cx + 14 * s, ay + 18 * s], [cx + 6 * s, ay + 4 * s]], INK, 1.6); }
    // 上の棒（ラム）
    const l0 = wide ? x0 - 250 * s : x0 - 26 * s, tip = px + k.x + ends + 12 * s; plate(l0, ry - 8 * s, tip - l0, 16 * s, '#e3d9bf'); plate(x0 - 13 * s, ry - 13 * s, 26 * s, 40 * s, '#cfc3a4'); g.lineCap = 'round'; line(g, [[x0, ry - 5 * s], [x0, ry + 21 * s]], INK, 9 * s); line(g, [[x0, ry - 5 * s], [x0, ry + 21 * s]], '#fffaf0', 6 * s); pin(...B, 6 * s);
    for (const x of wide ? [cx - 134 * s, cx + 150 * s] : [cx - ends - 14 * s]) if (wide) for (const d of [-1, 1]) plate(x - 13 * s, ry + d * 14 * s - 5 * s, 26 * s, 10 * s, INK);
    if (wide){ // 刃と、けずられる材料
      const tx = l0 + 10 * s, ty = ry + 62 * s, m0 = cx - 250 * s - ends + 16 * s, m1 = cx - 250 * s + ends + 2 * s, n = 5 * s, up = back ? ease.inOutSine(inv(.72, .94, u)) * n : 0;
      plate(m0, ty + n - up, m1 - m0, 44 * s, '#b9c4c9'); g.save(); g.beginPath(); g.rect(m0, ty + n - up, m1 - m0, 44 * s); g.clip(); g.beginPath(); for (let x = m0 - 60 * s; x < m1; x += 9 * s){ g.moveTo(x, ty + 60 * s - up); g.lineTo(x + 60 * s, ty - up); } g.strokeStyle = 'rgba(35,38,43,.32)'; g.lineWidth = 1; g.stroke(); g.restore();
      plate(m0 - 12 * s, ty + n + 44 * s, m1 - m0 + 24 * s, 9 * s, INK); for (const x of [m0 + 14 * s, m1 - 14 * s]) plate(x - 6 * s, ty + n + 53 * s, 12 * s, h, '#cfc3a4');
      const cs = back ? m1 : Math.max(m0, tx); if (back){ if (up > .2) plate(m0, ty + n - up, m1 - m0, up, '#dbe3e6'); } else if (cs < m1) plate(cs, ty, m1 - cs, n, '#dbe3e6');
      g.fillStyle = INK; g.beginPath(); const lift = back ? 6 * s * Math.sin(Math.PI * inv(.667, 1, u)) : 0; g.moveTo(tx - 11 * s, ry + 8 * s - lift); g.lineTo(tx + 7 * s, ry + 8 * s - lift); g.lineTo(tx + 7 * s, ty - 9 * s - lift); g.lineTo(tx + 1 * s, ty + n - lift); g.lineTo(tx - 11 * s, ty - 9 * s - lift); g.fill();
      // けずりくず：進んだ分だけ巻いてのびる
      const len = back ? 1 : clamp((tx - m0) / (m1 - m0)), fall = back ? inv(.667, .85, u) : 0; if (len > .02 && fall < 1){ g.save(); g.globalAlpha = 1 - fall * fall; g.translate((back ? m1 : tx) + 6 * s + fall * 14 * s, ty - 6 * s + fall * fall * 90 * s); g.rotate(-len * 5 + fall * 2); g.beginPath(); for (let i = 0; i <= 60 * len; i++){ const q = i * .21, r = (3 + i * .3) * s; g.lineTo(r * Math.cos(q), r * Math.sin(q)); } g.strokeStyle = '#6b7a82'; g.lineWidth = 3 * s; g.stroke(); g.restore(); }
    }
    // 記録紙：下へ送られる紙に、棒の先のペンがかく
    const y0 = ry, pw = ends + 26 * s; g.fillStyle = '#fffdf6'; g.fillRect(px + ends - pw, y0, pw * 2, h - y0); g.strokeStyle = 'rgba(35,38,43,.35)'; g.lineWidth = 1; g.strokeRect(px + ends - pw, y0, pw * 2, h); g.save(); g.beginPath(); g.rect(px + ends - pw, y0, pw * 2, h - y0); g.clip();
    for (let i = 0; i < 3; i++) for (const [f, e, c] of [[0, 2 / 3, 'rgba(42,95,146,.10)'], [2 / 3, 1, 'rgba(200,52,31,.12)']]){ const yy = (q) => y0 + ((u - q + i) * PER) * speed; g.fillStyle = c; g.fillRect(px + ends - pw, yy(e), pw * 2, yy(f) - yy(e)); if (yy(e) > y0 - 30 * s && yy(f) - yy(e) > 26){ g.fillStyle = f ? RED : BL; g.font = F(Math.max(12, 12.5 * s)); g.textAlign = f ? 'left' : 'right'; const ym = Math.max(y0 + 18, (yy(e) + yy(f)) / 2); if (yy(f) > y0 + 24) g.fillText(f ? '戻り 120°' : '行き 240°', px + ends + (f ? -pw + 6 : pw - 6), ym); } }
    for (const m of [0, 1]){ g.beginPath(); let on = false; hist.forEach(([x, b], i) => { const y = y0 + (hist.length - 1 - i) / 60 * speed; if (b !== m){ on = false; return; } on ? g.lineTo(px + ends + x, y) : g.moveTo(px + ends + x, y); on = true; }); g.strokeStyle = m ? RED : BL; g.lineWidth = 2.6; g.stroke(); }
    g.restore(); const pn = px + ends + k.x; g.fillStyle = INK; g.beginPath(); g.moveTo(pn - 6 * s, ry - 11 * s); g.lineTo(pn + 6 * s, ry - 11 * s); g.lineTo(pn, ry + 14 * s); g.fill();
  };
}, { still:2.0, label:'みぞ付きの腕の早戻り機構。行きは240°、戻りは120°を使う' }); }

/* ---------- 板の上の点がえがく曲線 ---------- */
function curves(el){ return MX.view2(el, (S) => {
  const { g, w, h } = S, BG = '#0f3a34', CR = '#f1e6c8', RED = '#ff7a50', N = w < 500 ? 36 : 52, M = 144, HOT = Math.round((N - 1) * .31); g.lineCap = g.lineJoin = 'round';
  // 四節リンク：a=回る棒 b=つなぐ板 c=ゆれる棒 d=土台。いちばん短い棒といちばん長い棒の和が、残り2本の和より小さいので、a は1回転できる
  const pose = (th, q) => { const A = [q.a * Math.cos(th), q.a * Math.sin(th)], B = meet(...A, q.b, q.d, 0, q.c, 1), l = q.b; return { A, B, c:(B[0] - A[0]) / l, s:(B[1] - A[1]) / l }; };
  const on = (o, p) => [o.A[0] + p[0] * o.c - p[1] * o.s, o.A[1] + p[0] * o.s + p[1] * o.c];
  // 板の上に、ゆるい弓なりに並べた点（u, v は並びの中心、sp は長さ、bow は反り、ang は向き）。r は紙の上での向き
  const K = [['a', 'b', 'c', 'd', 'u', 'v', 'sp', 'bow', 'ang', 'r'], [.51, 1.15, 1.0, 1.24, 1.1, -.52, 1.65, .49, 2.73, -.41], [.47, 1.03, .89, 1.11, .59, -.51, 1.15, -.19, 2.44, -.16], [.39, 1.03, .61, 1.12, .42, -.21, 1.57, -.32, 3.09, -.44], [.44, 1.33, .73, 1.12, .88, .5, 1.61, .46, 2.95, -.30]], [names, ...Q] = K, HOLD = 6, MOVE = 4;
  const mix = (t) => { const n = t / (HOLD + MOVE), i = Math.floor(n), k = ease.inOutSine(inv(HOLD / (HOLD + MOVE), 1, n - i)), o = {}; names.forEach((j, m) => { o[j] = lerp(Q[i % 4][m], Q[(i + 1) % 4][m], k); }); return o; };
  let cx = 0, cy = 0, sc = 0;
  S.frame = (dt, t) => {
    g.fillStyle = BG; g.fillRect(0, 0, w, h); const q = mix(t), TH = t * 1.5, now = pose(TH, q), j0 = Math.floor(TH / TAU * M), st = Array.from({ length:M }, (_, j) => pose(j / M * TAU, q)), cr = Math.cos(q.r), sr = Math.sin(q.r), ca = Math.cos(q.ang), sa = Math.sin(q.ang), rot = (p) => [p[0] * cr - p[1] * sr, p[0] * sr + p[1] * cr];
    const uv = Array.from({ length:N }, (_, i) => { const z = i / (N - 1) * 2 - 1, x = z * q.sp, y = q.bow * z * z; return [q.u + x * ca - y * sa, q.v + x * sa + y * ca]; });
    const C = uv.map(p => st.map(o => rot(on(o, p)))); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const L of [...C, st.map(o => rot(o.A)), st.map(o => rot(o.B)), [rot([0, 0]), rot([q.d, 0])]]) for (const p of L){ if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    sc = Math.min((w - 36) / (x1 - x0), (h - 34) / (y1 - y0)); cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; const f = (p) => [w / 2 + (p[0] - cx) * sc, h / 2 + (p[1] - cy) * sc];
    const grow = t < 5 ? Math.min(M, Math.max(0, TH / TAU * M)) : M, trail = (L, tip) => { g.beginPath(); g.moveTo(...tip); for (let j = 0; j < grow; j++) g.lineTo(...f(L[mod(j0 - j, M)])); if (grow >= M) g.closePath(); g.stroke(); }, tips = uv.map(p => f(rot(on(now, p))));
    g.strokeStyle = CR; g.lineWidth = w < 500 ? .7 : .95; C.forEach((L, i) => { if (i === HOT) return; g.globalAlpha = .72 - Math.abs(i / (N - 1) * 2 - 1) * .3; trail(L, tips[i]); });
    g.globalAlpha = 1; g.strokeStyle = BG; g.lineWidth = 6; trail(C[HOT], tips[HOT]); g.strokeStyle = RED; g.lineWidth = 2.8; trail(C[HOT], tips[HOT]);
    // 板そのもの（つなぐ棒と、並んだ点を結んだ面）
    g.fillStyle = 'rgba(241,230,200,.09)'; g.strokeStyle = 'rgba(241,230,200,.28)'; g.lineWidth = 1; g.beginPath(); hull([f(rot(now.A)), ...tips, f(rot(now.B))]).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); g.stroke();
    // 動かしている3本の棒と、板に並んだ点
    const [O, A, B, D] = [[0, 0], now.A, now.B, [q.d, 0]].map(p => f(rot(p))), bars = [[O, A], [D, B], [A, B]]; for (const b of bars) line(g, b, BG, 11); for (const b of bars) line(g, b, CR, 5); line(g, tips, BG, 6); line(g, tips, CR, 1.4); tips.forEach((p, i) => i === HOT || dot(g, ...p, w < 500 ? 1.5 : 2.2, CR));
    for (const p of [A, B]){ dot(g, ...p, 5.5, BG); g.strokeStyle = CR; g.lineWidth = 2.2; g.stroke(); } for (const p of [O, D]){ dot(g, ...p, 9, CR); dot(g, ...p, 3.4, BG); } dot(g, ...tips[HOT], 8, BG); dot(g, ...tips[HOT], 6, RED);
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
  const { g, w, h } = S, wide = w > 620, BG = '#e6ad2e', INK = '#201d1a', CR = '#fbf3df', RED = '#c9321d', s = wide ? Math.min(h / 330, w / 900) : Math.min(h / 330, w / 330), N = 360, PER = 3.4;
  const Rb = 64 * s, H = 64 * s, rr = 12 * s, cx = w - (wide ? 200 * s + (w - 900 * s) * .3 : 142 * s), cy = h - 146 * s, px = cx - (wide ? 190 : 120) * s, V = (wide ? 250 : 130) * s / PER;
  const tabs = CAMS.map(([, f]) => Array.from({ length:N }, (_, i) => f(i / N)));
  // カムのふち＝押し棒のころが通る円を、すべてよけた形。1方向ずつ、いちばん内側で当たる所をさがす
  const edge = (T, k = 1) => Array.from({ length:N }, (_, j) => { let m = 1e9; for (let d = -14; d <= 14; d++){ const r = (Rb + rr + H * T[mod(j + d, N)]) * k, x = d / N * TAU, q = rr * rr * k * k - (r * Math.sin(x)) ** 2; if (q >= 0) m = Math.min(m, r * Math.cos(x) - Math.sqrt(q)); } return m; });
  const edges = tabs.map(T => edge(T)); let from = 0, to = 0, k = 1, a = 0, y = 0, vy = 0, next = 2.6; const hist = [];
  const val = (T, u) => { const x = mod(u, 1) * N, i = Math.floor(x); return lerp(T[i % N], T[(i + 1) % N], x - i); }, now = (u) => lerp(val(tabs[from], u), val(tabs[to], u), ease.inOutCubic(k));
  S.sim = (dt) => {
    a += dt / PER; if (auto && a > next){ next += 2.6; pick = (pick + 1) % 4; if (st) sync(pick); } if (k >= 1 && pick !== to){ from = to; to = pick; k = 0; } k = Math.min(1, k + dt / .7);
    const c1 = now(a), c0 = now(a - dt / PER), up = (c1 - c0) / dt, n = 4; for (let i = 1; i <= n; i++){ const c = lerp(c0, c1, i / n); vy -= 34 * dt / n; y += vy * dt / n; if (y <= c){ y = c; vy = Math.max(up, vy < -1.2 ? -vy * .28 : up); } }
    hist.push([y, up > .06, a]); if (hist.length > 60 * PER * 4) hist.shift();
  };
  for (let i = 0; i < 60 * PER * 4; i++) S.sim(1 / 60); a = 0; next = 2.6; hist.forEach((q, i) => { q[2] = (i - hist.length) / 60 / PER; });
  const disc = (X, Y, E, turn, z, big) => {
    const P = (j, r) => { const q = -Math.PI / 2 + (turn - j / N) * TAU; return [X + Math.cos(q) * r * z, Y + Math.sin(q) * r * z]; }, ring = (f) => { g.beginPath(); for (let j = 0; j < N; j += big ? 2 : 6) g[j ? 'lineTo' : 'moveTo'](...P(j, lerp(30 * s, E[j], f))); g.closePath(); };
    ring(1); g.fillStyle = INK; g.fill(); g.save(); g.clip(); if (big){ const c = g.createConicGradient(-.5, X, Y); for (const [q, o] of [[0, .28], [.1, 0], [.4, 0], [.5, .22], [.6, 0], [.9, 0], [1, .28]]) c.addColorStop(q, 'rgba(255,240,210,' + o + ')'); g.fillStyle = c; g.fillRect(X - 200 * s, Y - 200 * s, 400 * s, 400 * s); }
    g.strokeStyle = 'rgba(255,240,210,.2)'; g.lineWidth = big ? 1 : .7; for (let f = .1; f < .97; f += big ? .068 : .3){ ring(f); g.stroke(); } g.restore();
    dot(g, X, Y, 30 * s * z, CR); dot(g, ...[X + Math.cos(turn * TAU - 1.57) * 21 * s * z, Y + Math.sin(turn * TAU - 1.57) * 21 * s * z], 3.4 * s * z, INK); dot(g, X, Y, 5 * s * z, INK); return P;
  };
  S.frame = () => {
    g.fillStyle = BG; g.fillRect(0, 0, w, h); g.lineCap = 'round'; g.lineJoin = 'round'; const m = ease.inOutCubic(k), E = edges[from].map((v, i) => lerp(v, edges[to][i], m)), ry = cy - Rb - rr - H * y;
    // 記録紙
    const top = cy - Rb - rr - H - 24 * s, ph = H + 52 * s, zero = cy - Rb - rr; g.fillStyle = 'rgba(80,48,0,.2)'; g.fillRect(0, top + 7 * s, px + 18 * s, ph); g.fillStyle = CR; g.fillRect(0, top, px + 14 * s, ph); line(g, [[0, zero], [px, zero]], 'rgba(32,29,26,.28)', 1);
    const X = (i) => px - (hist.length - 1 - i) / 60 * V; for (let n = Math.floor(a); px - (a - n) * PER * V > -40; n--){ const x = px - (a - n) * PER * V; g.setLineDash([3, 5]); line(g, [[x, top + 6 * s], [x, top + ph - 6 * s]], 'rgba(32,29,26,.5)', 1.2); g.setLineDash([]); }
    g.beginPath(); hist.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(i), zero - H * q[0])); g.lineTo(px, zero); g.lineTo(X(0), zero); g.fillStyle = 'rgba(32,29,26,.07)'; g.fill();
    for (const up of [false, true]){ g.beginPath(); let on = false; hist.forEach((q, i) => { if (q[1] !== up && !(hist[i + 1] && hist[i + 1][1] === up)){ on = false; return; } g[on ? 'lineTo' : 'moveTo'](X(i), zero - H * q[0]); on = true; }); g.strokeStyle = up ? RED : INK; g.lineWidth = 4 * s; g.stroke(); }
    // カム。上がる坂は赤
    g.save(); g.translate(5 * s, 9 * s); g.beginPath(); for (let j = 0; j < N; j += 3){ const q = -Math.PI / 2 + (a - j / N) * TAU; g[j ? 'lineTo' : 'moveTo'](cx + Math.cos(q) * E[j], cy + Math.sin(q) * E[j]); } g.fillStyle = 'rgba(80,48,0,.25)'; g.fill(); g.restore();
    const P = disc(cx, cy, E, a, 1, true); g.beginPath(); let on = false; for (let j = 0; j <= N; j++){ const T = tabs[to], up = T[(j + 1) % N] - T[mod(j - 1, N)] > .0012; if (up){ g[on ? 'lineTo' : 'moveTo'](...P(j, E[j % N] - 2 * s)); on = true; } else on = false; } g.strokeStyle = RED; g.lineWidth = 5.5 * s; g.stroke();
    // 押し棒：ころ → 棒 → 横の腕 → ペン
    const gy = 30 * s; line(g, [[cx, ry], [cx, Math.max(10 * s, ry - 74 * s)]], INK, 9 * s); g.fillStyle = INK; g.fillRect(cx - 24 * s, Math.min(gy, top - 6 * s), 14 * s, 18 * s); g.fillRect(cx + 10 * s, Math.min(gy, top - 6 * s), 14 * s, 18 * s);
    line(g, [[cx, ry], [px + 10 * s, ry]], INK, 7 * s); g.fillStyle = INK; g.beginPath(); g.moveTo(px + 24 * s, ry - 9 * s); g.lineTo(px - 1.5 * s, ry); g.lineTo(px + 24 * s, ry + 9 * s); g.fill(); dot(g, cx, ry, rr, CR); g.strokeStyle = INK; g.lineWidth = 3 * s; g.stroke(); dot(g, cx, ry, 3 * s, INK);
    if (wide){ const x0 = 16 * s, st = (px + 10 * s - x0) / 4; CAMS.forEach(([n], i) => { const X = x0 + st * (i + .5), Y = h - 80 * s, sel = i === to; g.globalAlpha = sel ? 1 : .55; disc(X, Y, edges[i], sel ? a : 0, .36, false); g.globalAlpha = 1; g.fillStyle = INK; g.font = F(Math.max(12, 13 * s), sel ? 900 : 500); g.textAlign = 'center'; g.fillText(n, X, h - 14 * s); }); }
  };
}, { still:2.1, label:'カムの形が押し棒を上下させ、その高さを紙に記録する' });
  const st = MX.panel(el, [['i', 'カムの形', CAMS.map(c => c[0]), 0]], (v) => { auto = false; pick = v.i; }), sync = (i) => [...el.querySelectorAll('.mx-seg button')].forEach((b, j) => b.setAttribute('aria-pressed', j === i));
  return off; }

/* ---------- 紙のからくり舞台 ---------- */
function theatre(el){ return MX.view2(el, (S) => {
  const { g, w, h, dpr } = S, wide = w > 620, NIGHT = '#1b2b50', CR = '#f4e8cf', RED = '#d5402b', KR = '#c79b66', DK = '#4b3220', n = wide ? 25 : 13, m = wide ? 34 : 14, fl = h * .615, sh = h * .83, R = h * .083, e = h * .046, ew = wide ? 30 : 22, dx = (w - m * 2 - ew - (wide ? 52 : 34)) / (n - 1), x0 = m + (wide ? 26 : 17), step = TAU / (wide ? 12.5 : 9);
  // 影の付いた紙を、先に1枚ずつ作っておく
  const paper = (W, H, draw, sh = 1) => { const p = 26, c = document.createElement('canvas'); c.width = (W + p * 2) * dpr; c.height = (H + p * 2) * dpr; const q = c.getContext('2d'); q.scale(dpr, dpr); q.translate(p, p); q.shadowColor = 'rgba(8,10,30,.5)'; q.shadowBlur = 9 * sh * dpr; q.shadowOffsetX = 2 * dpr * sh; q.shadowOffsetY = 4 * dpr * sh; draw(q, W, H); return (x, y, r = 0, ax = 0, ay = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.drawImage(c, -p - ax, -p - ay, W + p * 2, H + p * 2); g.restore(); }; };
  const cw = dx * 2.9, ch = h * .36, wave = (col, lite) => paper(cw, ch, (q, W, H) => { const c = new Path2D(); c.moveTo(0, H); c.lineTo(0, H * .4); c.bezierCurveTo(W * .16, H * .36, W * .24, H * .02, W * .56, H * .02); c.bezierCurveTo(W * .84, H * .02, W * .95, H * .22, W * .8, H * .29); c.bezierCurveTo(W * .8, H * .18, W * .62, H * .17, W * .62, H * .3); c.bezierCurveTo(W * .62, H * .43, W * .84, H * .42, W, H * .4); c.lineTo(W, H); c.closePath(); q.fillStyle = col; q.fill(c); q.shadowColor = 'transparent'; q.strokeStyle = lite; q.lineWidth = 2; for (const k of [.12, .24]){ q.beginPath(); q.moveTo(W * .08, H * (.42 + k)); q.bezierCurveTo(W * .24, H * (.38 + k), W * .28, H * (.08 + k), W * .5, H * (.09 + k)); q.stroke(); } });
  const back = [wave('#2f5b86', '#7ba7bd'), wave('#38698f', '#7ba7bd')], front = [wave('#86b4bd', '#f4e8cf'), wave('#a9cdcb', '#f4e8cf')], u = h / 352;
  const boat = paper(150 * u, 150 * u, (q) => { q.scale(u, u); q.fillStyle = DK; q.fillRect(73, 8, 4, 104); q.fillStyle = CR; q.beginPath(); q.moveTo(80, 12); q.quadraticCurveTo(136, 52, 128, 96); q.lineTo(80, 96); q.fill(); q.beginPath(); q.moveTo(70, 26); q.quadraticCurveTo(40, 60, 34, 96); q.lineTo(70, 96); q.fill(); q.fillStyle = RED; q.beginPath(); q.moveTo(76, 8); q.lineTo(52, 15); q.lineTo(76, 22); q.fill(); q.beginPath(); q.moveTo(6, 104); q.lineTo(146, 104); q.quadraticCurveTo(136, 146, 104, 148); q.lineTo(46, 148); q.quadraticCurveTo(16, 146, 6, 104); q.fill(); q.shadowColor = 'transparent'; q.fillStyle = CR; for (const x of [50, 76, 102]){ q.beginPath(); q.arc(x, 124, 5.5, 0, TAU); q.fill(); } q.strokeStyle = 'rgba(75,50,32,.35)'; q.lineWidth = 1.5; for (const y of [44, 68]){ q.beginPath(); q.moveTo(82, y); q.lineTo(y > 60 ? 128 : 116, y + 2); q.stroke(); } });
  const tail = paper(110 * u, 130 * u, (q) => { q.scale(u, u); q.fillStyle = '#93abd0'; q.beginPath(); q.moveTo(34, 130); q.quadraticCurveTo(42, 70, 52, 42); q.quadraticCurveTo(30, 34, 4, 6); q.quadraticCurveTo(38, 4, 55, 26); q.quadraticCurveTo(72, 4, 106, 6); q.quadraticCurveTo(82, 34, 60, 42); q.quadraticCurveTo(68, 78, 82, 130); q.fill(); q.shadowColor = 'transparent'; q.strokeStyle = '#33507f'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(22, 14); q.quadraticCurveTo(40, 22, 52, 34); q.moveTo(88, 14); q.quadraticCurveTo(72, 22, 60, 34); q.stroke(); });
  const moon = paper(150 * u, 150 * u, (q) => { q.fillStyle = CR; q.beginPath(); q.arc(75 * u, 75 * u, 72 * u, 0, TAU); q.fill(); q.shadowColor = 'transparent'; q.fillStyle = '#e8d7b4'; for (const [x, y, r] of [[52, 50, 12], [94, 62, 7], [70, 98, 15], [104, 96, 5]]){ q.beginPath(); q.arc(x * u, y * u, r * u, 0, TAU); q.fill(); } });
  const cloud = paper(210 * u, 54 * u, (q) => { q.fillStyle = '#41598a'; q.beginPath(); q.moveTo(10 * u, 50 * u); for (const [x, y, r] of [[38, 34, 20], [82, 24, 26], [130, 28, 22], [172, 38, 15]]) q.arc(x * u, y * u, r * u, Math.PI, 0); q.lineTo(200 * u, 50 * u); q.closePath(); q.fill(); });
  const star = paper(20 * u, 20 * u, (q) => { q.fillStyle = CR; q.beginPath(); for (let i = 0; i < 10; i++){ const r = (i % 2 ? 4 : 9.5) * u, a = i * Math.PI / 5 - Math.PI / 2; q[i ? 'lineTo' : 'moveTo'](10 * u + Math.cos(a) * r, 10 * u + Math.sin(a) * r); } q.fill(); }, .5);
  const box = paper(w, h - fl + 14, (q, W, H) => { const c = new Path2D(); c.rect(-30, 0, W + 60, H + 40); c.roundRect(m, 24, W - m * 2 - ew, H - 40, 10); q.fillStyle = KR; q.fill(c, 'evenodd'); q.shadowColor = 'transparent'; q.fillStyle = 'rgba(255,240,210,.35)'; q.fillRect(-30, 0, W + 60, 2); });
  let th = 0; const lift = (i) => e * Math.cos(th - i * step), wi = wide ? 4 : 2, bi = (n - 1) / 2 + (wide ? 2 : 1);
  // くじらのカム：1周のうち、少しの間だけふくらむ
  const bump = (q) => { const k = mod(q / TAU, 1); return k < .12 ? cyc(k / .12) : k < .3 ? 1 : k < .42 ? 1 - cyc((k - .3) / .12) : 0; };
  S.sim = (dt, t) => { th += dt * TAU / 3.6 * (1 + .22 * Math.sin(th - .6)); };
  S.frame = (dt, t) => {
    g.fillStyle = NIGHT; g.fillRect(0, 0, w, h); const sy = g.createLinearGradient(0, 0, 0, fl); sy.addColorStop(0, 'rgba(10,16,38,.55)'); sy.addColorStop(1, 'rgba(90,120,170,.28)'); g.fillStyle = sy; g.fillRect(0, 0, w, fl);
    for (let i = 0; i < (wide ? 9 : 5); i++){ const x = w * (.07 + i * (wide ? .113 : .2)), y = h * (.09 + .19 * ((i * .618) % 1)), a = .1 * Math.sin(th * .5 + i * 1.7); g.save(); g.translate(x, 0); g.rotate(a); g.fillStyle = 'rgba(244,232,207,.35)'; g.fillRect(-.5, 0, 1, y); star(-10 * u, y - 2); g.restore(); }
    moon(w * (wide ? .68 : .6), h * .05); const cs = Math.sin(th) * 16 * u; cloud(w * (wide ? .76 : .66) + cs, h * .27); cloud(w * .08 - cs * .7, h * .1);
    // 箱の中：軸・カム・棒
    g.fillStyle = '#2c1c12'; g.fillRect(0, fl, w, h); const top = fl + 6, x = (i) => x0 + i * dx; for (let i = 1; i < n; i += 2){ const y = sh - lift(i) - R; line(g, [[x(i), y], [x(i), top - 30]], '#8a6239', 4); }
    // 奥の波 → くじら → 舟 → 手前の波
    for (let i = 1; i < n; i += 2) back[(i >> 1) % 2](x(i) - cw * .5, fl - h * .17 - lift(i));
    const bk = bump(th - 1), wx = x(wi) + dx * .5; tail(wx, fl + 26 * u, lerp(-1.75, .06, bk) + .04 * Math.sin(th * 3) * bk, 57 * u, 126 * u);
    const a = lift(bi - 1), b = lift(bi + 1), bx = x(bi); boat(bx, fl - h * .05 - (a + b) / 2, Math.atan2(a - b, dx * 2) * .8, 76 * u, 140 * u);
    for (let i = 0; i < n; i += 2) front[(i >> 1) % 2](x(i) - cw * .5, fl - h * .085 - lift(i));
    box(0, fl - 2); g.save(); g.beginPath(); g.roundRect(m, fl + 22, w - m * 2 - ew, h - fl - 28, 10); g.clip(); g.fillStyle = '#2c1c12'; g.fillRect(0, fl, w, h);
    const rod = (i, c, W) => { const y = sh - lift(i) - R; line(g, [[x(i), y - 3], [x(i), fl]], c, W); line(g, [[x(i) - R * .34, y - 2], [x(i) + R * .34, y - 2]], c, 4); };
    // 円板は、軸の向きに少しななめから見た形（横だけ 0.4 倍）。軸の中心からずれた円板が回ると、いちばん上の高さが sin で変わる
    const cam = (i, c, edge) => { const q = th - i * step, cx = x(i) + e * Math.sin(q) * .4, cy = sh - e * Math.cos(q); for (const [o, col] of [[-3.5, edge], [0, c]]){ g.beginPath(); g.ellipse(cx + o, cy, R * .4, R, 0, 0, TAU); g.fillStyle = col; g.fill(); } g.strokeStyle = 'rgba(44,28,18,.55)'; g.lineWidth = 1; g.stroke(); dot(g, x(i), sh, 3, DK); };
    line(g, [[0, sh], [w, sh]], '#9a8f80', 7); for (let i = 0; i < n; i++){ rod(i, i % 2 ? '#8a6239' : '#e0bd8a', i % 2 ? 3.5 : 4.5); cam(i, i === bi - 1 || i === bi + 1 ? '#e8674f' : i % 2 ? '#b98a55' : '#ecd2a4', i === bi - 1 || i === bi + 1 ? '#9c2a1a' : '#7a5230'); }
    { const cx = wx, q0 = th - 1; g.beginPath(); for (let j = 0; j < 72; j++){ const k = j / 72 * TAU, r = R * .72 + h * .055 * bump(k); g[j ? 'lineTo' : 'moveTo'](cx + Math.sin(q0 - k) * r * .4, sh - Math.cos(q0 - k) * r); } g.closePath(); g.fillStyle = '#93abd0'; g.fill(); g.strokeStyle = '#33507f'; g.lineWidth = 2; g.stroke(); line(g, [[cx, sh - R * .72 - h * .055 * bk], [cx, fl]], '#93abd0', 4.5); dot(g, cx, sh, 3, DK); }
    const vg = g.createLinearGradient(0, fl + 20, 0, fl + 44); vg.addColorStop(0, 'rgba(10,5,0,.6)'); vg.addColorStop(1, 'rgba(10,5,0,0)'); g.fillStyle = vg; g.fillRect(0, fl + 20, w, 26); g.restore();
    // 手回しの取っ手
    const hx = w - (wide ? 34 : 20), ax = Math.sin(th) * h * .095 * .4, ay = -Math.cos(th) * h * .095; dot(g, hx, sh, 9, DK); line(g, [[hx, sh], [hx + ax, sh + ay]], DK, 8); g.fillStyle = RED; g.beginPath(); g.roundRect(hx + ax - 5, sh + ay - 7, wide ? 26 : 18, 14, 6); g.fill();
  };
}, { still:3.05, label:'1本の軸に並んだカムが、紙の波と舟とくじらを動かす' }); }

/* ---------- ジェネバ機構の映写機 ---------- */
function geneva(el){ return MX.view2(el, (S) => {
  const { g, w, h } = S, wide = w > 620, CR = '#efe5cd', RED = '#d63a22', INK = '#1d1a18', MID = '#cdbf9f', SKIN = '#f0c7a0', s = wide ? Math.min(h / 340, w / 960) : w / 440, C = 132 * s, a = C * Math.SQRT1_2, R = a, rs = 97 * s, pitch = rs * Math.PI / 2, fw = 132 * s, cy = wide ? h * .5 : h - 118 * s, dx = wide ? 118 * s + (w - 960 * s) * .3 : 100 * s, gx = dx + C, fx = gx + rs - 6 * s, lock = C * .54;
  const SW = wide ? Math.min(372 * s, w - fx - fw - 80 * s) : w * .56, SH = SW * .74, sx = wide ? w - SW - 34 * s : w - SW - 16, sy = wide ? h * .5 - SH / 2 : 16;
  // なわとびの8枚の絵。n 枚目だけを見ると止まった絵、続けて見ると動く
  const pic = (x, y, W, H, n) => { g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip(); g.fillStyle = '#fbf5e4'; g.fillRect(x, y, W, H); g.translate(x + W / 2, y + H * .86); const k = H / 150; g.scale(k, k); const p = mod(n, 8) / 8, up = Math.max(0, Math.sin((p - .22) / .56 * Math.PI)) * (p > .22 && p < .78 ? 1 : 0), sq = p < .22 || p > .78 ? .5 + .5 * Math.cos((p < .5 ? p : 1 - p) / .22 * Math.PI) : 0, y0 = -24 * up, hip = y0 - 40 + sq * 6, q = p * TAU;
    g.fillStyle = MID; g.fillRect(-400, 0, 800, 60); g.fillStyle = 'rgba(29,26,24,.35)'; g.beginPath(); g.ellipse(0, 5, 20 - up * 7, 3, 0, 0, TAU); g.fill(); g.lineCap = g.lineJoin = 'round';
    const hy = hip - 20 + 3 * Math.sin(q), my = hy + 10 - Math.cos(q) * 78, rope = () => { g.beginPath(); g.moveTo(-31, hy); g.bezierCurveTo(-52, lerp(hy, my, 1.3), 52, lerp(hy, my, 1.3), 31, hy); g.strokeStyle = RED; g.lineWidth = 2.6; g.stroke(); }; if (p > .5) rope();
    for (const d of [-1, 1]){ line(g, [[d * 6, hip], [d * (9 + sq * 6), (hip + y0) / 2], [d * 7, y0 - 2], [d * 12, y0 - 1]], SKIN, 6); line(g, [[d * 7, y0 - 2.5], [d * 13, y0 - 1]], INK, 6); line(g, [[d * 8, hip - 33], [d * 20, hip - 20], [d * 31, hy]], SKIN, 5); }
    g.fillStyle = RED; g.beginPath(); g.moveTo(-9, hip - 37); g.lineTo(9, hip - 37); g.lineTo(17 + up * 5, hip + 6 - up * 3); g.lineTo(-17 - up * 5, hip + 6 - up * 3); g.fill(); dot(g, 0, hip - 47, 11, SKIN); g.fillStyle = INK; g.beginPath(); g.arc(0, hip - 49, 12, Math.PI * .96, Math.PI * 2.04); g.quadraticCurveTo(3, hip - 56, -12, hip - 48); g.fill(); dot(g, -4, hip - 45, 1.3, INK); dot(g, 4, hip - 45, 1.3, INK); line(g, [[-2.5, hip - 41], [0, hip - 40], [2.5, hip - 41]], INK, 1.2); for (const d of [-1, 1]) line(g, [[d * 9, hip - 52], [d * 17, hip - 50 - 12 * Math.sin(q - 1)], [d * 21, hip - 44 - 18 * Math.sin(q - 1.5)]], INK, 5); if (p <= .5) rope(); g.restore(); };
  let ang = Math.PI * .75, rate = 0; S.sim = (dt, t) => { rate = MX.track([[0, .5], [6.5, .5], [11, 8], [17, 8], [20, .5], [22, .5]], t % 22, ease.inOutQuad); ang += rate * TAU * dt; };
  // 駆動の角度 → 十字の車の進み（0〜1）。ピンがみぞの中にある90°だけ進む
  const state = (ang) => { const k = Math.floor((ang + Math.PI) / TAU), q = ang - k * TAU, px = a * Math.cos(q), py = -a * Math.sin(q); return { k, q, px, py, p:Math.abs(q) < Math.PI / 4 ? (Math.atan2(-py, C - px) + Math.PI / 4) / (Math.PI / 2) : q > 0 ? 1 : 0 }; };
  // 十字の車の形：4本のみぞと、円板に合うくぼみ
  const cross = document.createElement('canvas'), Z = Math.ceil(R * 2 + 8); cross.width = cross.height = Z * S.dpr; { const c = cross.getContext('2d'); c.scale(S.dpr, S.dpr); c.translate(Z / 2, Z / 2); dot(c, 0, 0, R, INK); c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; for (let i = 0; i < 4; i++){ c.save(); c.rotate(i * Math.PI / 2); line(c, [[C - a, 0], [C, 0]], '#000', 17 * s); c.restore(); c.save(); c.rotate(i * Math.PI / 2 + Math.PI / 4); dot(c, C, 0, lock + 2 * s, '#000'); c.restore(); } c.globalCompositeOperation = 'source-over'; dot(c, 0, 0, 13 * s, CR); dot(c, 0, 0, 6 * s, INK); c.strokeStyle = 'rgba(239,229,205,.3)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 24 * s, 0, TAU); c.stroke(); }
  S.frame = () => {
    const o = state(ang), n = o.k + o.p, slow = clamp((2.4 - rate) / 1.2), move = o.p > .02 && o.p < .98, dark = move ? slow : 0;
    g.fillStyle = CR; g.fillRect(0, 0, w, h);
    // 光の帯：コマが止まっている間だけ通る
    const fy = cy - pitch / 2, x1 = fx + fw * .82; g.globalAlpha = (1 - dark) * .95; g.fillStyle = '#f7c948'; g.beginPath(); g.moveTo(x1, fy + pitch * .1); g.lineTo(sx, sy); g.lineTo(sx, sy + SH); g.lineTo(x1, fy + pitch * .9); g.fill(); g.globalAlpha = 1;
    // 映写幕
    g.fillStyle = INK; g.fillRect(sx - 9 * s, sy - 9 * s, SW + 18 * s, SH + 18 * s); pic(sx, sy, SW, SH, o.p > .5 ? o.k + 1 : o.k); if (dark){ g.fillStyle = 'rgba(29,26,24,' + .78 * dark + ')'; g.fillRect(sx, sy, SW, SH); }
    // フィルム（上から下へ、1コマずつ）
    g.fillStyle = INK; g.fillRect(fx, 0, fw, h); const hole = pitch / 4; for (let y = mod(n * pitch, hole) - hole + mod(cy, hole); y < h + hole; y += hole) for (const x of [fx + 6 * s, fx + fw - 17 * s]){ g.fillStyle = CR; g.beginPath(); g.roundRect(x, y - 6 * s, 11 * s, 12 * s, 3 * s); g.fill(); }
    for (let i = -2; i <= 2; i++){ const y = fy + (n - Math.floor(n) + i) * pitch, id = Math.floor(n) - i; if (y > h || y < -pitch) continue; pic(fx + 24 * s, y + 5 * s, fw - 48 * s, pitch - 10 * s, id); }
    g.strokeStyle = RED; g.lineWidth = 5 * s; g.strokeRect(fx + 19 * s, fy, fw - 38 * s, pitch);
    // 歯の付いた車（フィルムの穴を送る）→ 赤い円板 → 十字 → 止めの円板 → ピン
    g.save(); g.translate(gx, cy); g.rotate(n * Math.PI / 2 + Math.PI / 16); for (let i = 0; i < 16; i++){ g.rotate(Math.PI / 8); g.fillStyle = INK; g.beginPath(); g.roundRect(rs - 8 * s, -4.5 * s, 14 * s, 9 * s, 3 * s); g.fill(); } dot(g, 0, 0, rs - 2 * s, INK); dot(g, 0, 0, rs - 7 * s, MID); g.restore();
    dot(g, dx, cy, a + 15 * s, RED); g.beginPath(); g.arc(dx, cy, a + 8 * s, 0, TAU); g.strokeStyle = 'rgba(29,26,24,.25)'; g.lineWidth = 1.5; g.stroke();
    g.save(); g.translate(gx, cy); g.rotate(n * Math.PI / 2 + Math.PI / 4 + Math.PI); g.drawImage(cross, -Z / 2, -Z / 2, Z, Z); g.restore();
    const blur = Math.max(1, Math.min(8, Math.round(rate * 1.2))); // 速いときは、1枚の間に通った所をうすく重ねる
    g.save(); g.translate(dx, cy); g.rotate(-o.q); g.beginPath(); { const cut = R + 5 * s, th = Math.acos((lock * lock + C * C - cut * cut) / (2 * lock * C)), ph = Math.acos((cut * cut + C * C - lock * lock) / (2 * cut * C)); g.arc(0, 0, lock, th, TAU - th); g.arc(C, 0, cut, Math.PI + ph, Math.PI - ph, true); g.closePath(); } g.fillStyle = CR; g.fill(); dot(g, 0, 0, 12 * s, RED); dot(g, 0, 0, 5 * s, INK); g.restore();
    for (let i = blur - 1; i >= 0; i--){ const q = o.q - i * rate * TAU / 60 / blur * .9; g.globalAlpha = i ? .28 : 1; dot(g, dx + a * Math.cos(q), cy - a * Math.sin(q), 8 * s, i ? CR : INK); if (!i) dot(g, dx + a * Math.cos(q), cy - a * Math.sin(q), 5 * s, CR); } g.globalAlpha = 1;
  };
}, { still:1.2, label:'ジェネバ機構がフィルムを1コマずつ送り、なわとびの絵が動いて見える' }); }

const X = { walker, quick, curves, camrec, theatre, geneva };
TABS.push({ id:'linkage', label:'リンクとカム', icon:'⚯', intro:'', sections:[{ title:'試作', layout:'cards lg', items:Object.keys(X).map(k => ({ name:k, desc:'', wide:true, h:380, init:X[k] })) }] });
})();
