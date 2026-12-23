/* ---- バッタ：脚のばね（方眼紙の図） ---- */
function hopper(S, C){
  const { g, w, h } = S, nar = w < 600, D = PI / 180, INK = '#1d3340', SPR = '#d93a1e', EXT = '#2f6b8c', FLX = '#b27a1f', PAPER = '#f1f0e2', FS = nar ? 12 : 13, LR = nar ? Math.min(w * .42, h * .235) : Math.min(h * .43, w * .235), LX = nar ? w / 2 : LR + w * .045, LY = nar ? LR + 48 : h * .535, U = LR / 190, GY = nar ? h - 26 : h * .88, FX = nar ? w * .33 : w * .63, Z = nar ? .84 : clamp(w / 700, .9, 1.32), LF = 66 * Z, LT = 62 * Z, UP = nar ? 54 * D : 47 * D;
  const paper = sheet(w, h, S.dpr, c => { c.fillStyle = PAPER; c.fillRect(0, 0, w, h); for (let i = 0; i * 9 < Math.max(w, h); i++){ c.fillStyle = i % 5 ? 'rgba(86,142,158,.17)' : 'rgba(86,142,158,.38)'; c.fillRect(i * 9, 0, 1, h); c.fillRect(0, i * 9, w, 1); } grain(c, w, h, .03); });
  const dist = (th) => Math.sqrt(LF * LF + LT * LT - 2 * LF * LT * Math.cos(th * D)), ang = (d) => Math.acos(clamp((LF * LF + LT * LT - d * d) / (2 * LF * LT), -1, 1)) / D, T = { land:.45, fold:1.1, lock:1.75, pull:1.85, rel:4.3, go:4.6, off:5.05, fast:5.4, end:6.7 }, D0 = dist(25), D1 = dist(146), kx = 1.9, body = (th) => lerp(25, 146, inv(12, 146, th));   // 全身の絵では、いちばんたたんだ角度を25度にする
  let t = 1.0, P = .8, ghosts = [], gk = -1; C.go = () => { if (t > T.lock) { t = T.lock; ghosts = []; gk = -1; } };
  // その時刻の姿：ひざの角度 th、ばねの曲がり s、曲げる筋肉の力 fl、伸ばす筋肉の縮み ex、引っかかり hook、体の位置
  function state(t){
    let th, s = 0, fl = 0, ex = 0, hook = 0, x = 0, y = 0, pit = 8, air = false, d; P = C.st ? C.st.p / 100 : .8;
    if (t < T.land){ const k = t / T.land; air = true; th = 104; d = dist(th); x = -Math.cos(.9) * 0; const u = 1 - k; x = -300 * Z * u; y = -(250 * Z * u + 60 * Z * u * (1 - u)); pit = lerp(-26, 2, k); }
    else if (t < T.fold){ const k = inv(T.land, T.fold, t); th = lerp(104, 46, ease.outCubic(k)) - Math.sin(k * PI) * 10; pit = 2 + Math.sin(k * PI) * 7; }
    else if (t < T.lock){ const k = ease.inOutCubic(inv(T.fold, T.lock, t)); th = lerp(46, 12, k); fl = k * .4; pit = lerp(2, 10, k); }
    else if (t < T.go){ th = 12; hook = 1; const k = inv(T.pull, T.rel - .1, t); s = P * (1 - (1 - k) ** 2.2); s += s > .5 ? noise(t * 30) * .012 : 0; ex = s; fl = .4 + .6 * k; pit = lerp(10, 15, k); const r = smooth(T.rel, T.go, t); if (r > 0){ fl *= 1 - r; hook = 1 - r; } }
    else { const k = Math.min(1, inv(T.go, T.off, t)); d = lerp(D0, D1, k ** kx); th = lerp(12, 146, inv(25, 146, ang(d))); s = P * (1 - smooth(55, 128, th)); if (k >= 1) s = -Math.sin((t - T.off) * 26) * Math.exp(-(t - T.off) * 7) * .16 * P; ex = P * (1 - .6 * k); pit = lerp(15, 30, k); if (k >= 1){ air = true; let q = t - T.off; if (t > T.fast) q += (t - T.fast) * 3; const v = (D1 - D0) * kx / (T.off - T.go) * lerp(.65, 1.15, P); x = Math.cos(UP) * v * q; y = -Math.sin(UP) * v * q + 13 * Z * q * q; th = 146 - Math.min(26, q * 30); pit = 30 - q * 7; } }
    return { th, s, fl, ex, hook, x, y, pit, air };
  }
  const hip = (q) => { const d = dist(q.air && t >= T.off ? 146 : body(q.th)); return [FX + Math.cos(UP) * d + q.x, GY - 6 * Z - Math.sin(UP) * d + q.y]; };
  // バッタの全身（線画）。原点は後ろ足の付け根
  function insect(q, ghost){
    const [hx, hy] = hip(q), foot = q.air ? null : [FX, GY - 3 * Z]; g.save(); g.lineCap = g.lineJoin = 'round'; const main = ghost ? 'rgba(29,51,64,.42)' : INK, lw = ghost ? 1.1 : 1.8;
    // 後ろ足：付け根・ひざ・すね
    let fx, fy; if (foot){ [fx, fy] = foot; } else { const d = dist(body(q.th)), a = UP + (t < T.land ? 0 : 4 * D); fx = hx - Math.cos(a) * d; fy = hy + Math.sin(a) * d; }
    const k = MX.ik2(hx, hy, fx, fy, LF, LT, 1), leg = () => { const fa = Math.atan2(k.ay - hy, k.ax - hx); g.beginPath(); band(g, [[hx, hy, 6.5 * Z], [lerp(hx, k.ax, .25), lerp(hy, k.ay, .25), 11 * Z], [lerp(hx, k.ax, .55), lerp(hy, k.ay, .55), 7.6 * Z], [lerp(hx, k.ax, .85), lerp(hy, k.ay, .85), 3.4 * Z], [k.ax, k.ay, 4.4 * Z]], 8); g.fillStyle = ghost ? 'rgba(241,240,226,.6)' : '#cfdcc0'; g.fill(); g.strokeStyle = main; g.lineWidth = lw; g.stroke(); if (!ghost){ g.lineWidth = 1; for (let i = 1; i < 8; i++){ const m = .1 + i * .09, x = lerp(hx, k.ax, m), y = lerp(hy, k.ay, m), r = 5.4 * Z * (1 - i * .08); g.beginPath(); g.moveTo(x - Math.sin(fa) * r - Math.cos(fa) * 5 * Z, y + Math.cos(fa) * r - Math.sin(fa) * 5 * Z); g.lineTo(x, y); g.lineTo(x + Math.sin(fa) * r - Math.cos(fa) * 5 * Z, y - Math.cos(fa) * r - Math.sin(fa) * 5 * Z); g.stroke(); } }
      g.lineWidth = ghost ? 2 : 3.4 * Z; g.beginPath(); g.moveTo(k.ax, k.ay); g.lineTo(k.x, k.y); g.stroke(); g.lineWidth = lw; const tx = q.air ? [k.x - 5 * Z, k.y + 11 * Z] : [k.x + 13 * Z, GY - 1.5]; g.beginPath(); g.moveTo(k.x, k.y); g.lineTo(...tx); g.stroke(); if (!ghost){ g.fillStyle = SPR; g.globalAlpha = .25 + .75 * clamp(q.s); g.beginPath(); g.arc(k.ax, k.ay, 5 * Z, 0, TAU); g.fill(); g.globalAlpha = 1; } };
    g.translate(hx, hy); g.rotate(-q.pit * D); g.scale(Z, Z);
    const reach = (GY - 2 - hy) / Z; if (!ghost && !q.air && reach < 50){ const c = Math.cos(q.pit * D), s = Math.sin(q.pit * D); g.lineWidth = 2; g.strokeStyle = main; for (const [x, dx, o] of [[34, 12, 0], [52, 22, 0]]){ const y = 8, wx = x * c + y * s, wy = -x * s + y * c, gy = (GY - 2 - hy) / Z, fx2 = wx + dx, lx = (X, Y) => [X * c - Y * s, X * s + Y * c], kn = MX.ik2(wx, wy, fx2, gy, 17, Math.max(12, Math.hypot(dx, gy - wy) - 9), -1); g.beginPath(); g.moveTo(...lx(wx, wy)); g.lineTo(...lx(kn.ax, kn.ay)); g.lineTo(...lx(kn.x, kn.y)); g.lineTo(...lx(kn.x + 7, kn.y)); g.stroke(); } }
    else if (!ghost){ g.lineWidth = 2; g.strokeStyle = main; for (const x of [34, 52]){ g.beginPath(); g.moveTo(x, 8); g.lineTo(x + 2, 19); g.lineTo(x - 13, 25); g.stroke(); } }
    const bf = ghost ? 'rgba(241,240,226,.55)' : '#e4e8cf';
    g.beginPath(); g.moveTo(68, -8); g.bezierCurveTo(50, 13, 22, 12, 0, 10); g.bezierCurveTo(-30, 10, -52, 5, -62, -1); g.bezierCurveTo(-52, -9, -20, -13, 24, -14); g.closePath(); g.fillStyle = bf; g.fill(); g.strokeStyle = main; g.lineWidth = lw; g.stroke();
    if (!ghost){ g.lineWidth = 1; for (let i = 0; i < 7; i++){ const x = -50 + i * 9.5; g.beginPath(); g.moveTo(x, 6 + i * .5); g.quadraticCurveTo(x + 3, 1, x + 1, -5); g.stroke(); } }
    g.beginPath(); g.moveTo(36, -15); g.bezierCurveTo(10, -22, -45, -17, -80, -5); g.bezierCurveTo(-50, -3, -5, -3, 30, -4); g.closePath(); g.fillStyle = ghost ? bf : '#c6d6bf'; g.fill(); g.lineWidth = lw; g.stroke(); if (!ghost){ g.lineWidth = .9; g.beginPath(); for (let i = 0; i < 4; i++){ g.moveTo(32, -13 + i * 2.6); g.quadraticCurveTo(-20, -16 + i * 3.6, -72 + i * 5, -6.4 + i * .7); } g.stroke(); }
    g.beginPath(); g.moveTo(28, -17); g.quadraticCurveTo(46, -23, 60, -17); g.quadraticCurveTo(62, -4, 53, 5); g.quadraticCurveTo(42, 4, 34, -2); g.closePath(); g.fillStyle = ghost ? bf : '#d5dfc0'; g.fill(); g.lineWidth = lw; g.stroke();
    g.beginPath(); g.moveTo(59, -17); g.bezierCurveTo(70, -22, 80, -16, 79, -8); g.bezierCurveTo(77, 4, 72, 10, 64, 10); g.quadraticCurveTo(57, 4, 59, -17); g.fillStyle = bf; g.fill(); g.stroke(); g.beginPath(); g.ellipse(70, -10, 3.4, 4.8, .3, 0, TAU); g.fillStyle = main; g.fill(); if (!ghost){ g.lineWidth = 1.4; g.beginPath(); g.moveTo(76, -16); g.quadraticCurveTo(92, -32, 108, -33 + noise(t * 2) * 4); g.stroke(); }
    g.restore(); g.save(); g.lineCap = g.lineJoin = 'round'; leg(); g.restore(); return k;
  }
  // 拡大窓：ひざの断面。ももを止めて見る
  function knee(q){
    g.save(); g.beginPath(); g.arc(LX, LY, LR, 0, TAU); g.fillStyle = '#fbfaf0'; g.fill(); g.clip(); g.translate(LX + 62 * U, LY - 22 * U); g.scale(U, U); g.lineCap = g.lineJoin = 'round'; const s = q.s, px = -20 * s, py = 11 * s, th = (q.th + 12 * (1 - smooth(12, 70, q.th))) * D, dx = -Math.cos(th), dy = Math.sin(th), nx = dy, ny = -dx, L = (a, b) => [px + dx * a + nx * b, py + dy * a + ny * b];
    // もも：外の殻
    g.beginPath(); g.moveTo(-330, -98); g.bezierCurveTo(-210, -108, -130, -74, -62, -52); g.lineTo(-34, -46); g.lineTo(-30, 34); g.bezierCurveTo(-60, 40, -120, 58, -330, 92); g.closePath(); g.fillStyle = '#e9ecd8'; g.fill();
    // 筋肉：斜めの筋。縮むと太く、濃くなる
    const mus = (y0, y1, ya, sh, n, col, f, xe) => { g.strokeStyle = col; g.lineWidth = 3 + 3.4 * f; g.globalAlpha = .42 + .58 * f; for (let i = 0; i < n; i++){ const x = -322 + i * ((xe + 322) / n), k = inv(-322, xe, x); g.beginPath(); g.moveTo(x, lerp(y0, y1, k)); g.quadraticCurveTo(x + 18, lerp(lerp(y0, y1, k), ya, .5) - Math.sign(ya - y0) * 5 * f, x + 34 - sh, ya + 1); g.stroke(); } g.globalAlpha = 1; };
    const eA = L(-10, -20), fA = L(30, 20), eS = 20 * q.ex, ey = -30;
    mus(-94, -50, ey, eS, 17, EXT, clamp(q.ex + .12), -78); mus(18, ey + 40, ey, eS, 15, EXT, clamp(q.ex + .12), -96);
    g.strokeStyle = EXT; g.lineWidth = 6; g.beginPath(); g.moveTo(-330, ey); g.lineTo(-70 - eS * .3, ey); g.quadraticCurveTo(-30, ey, ...eA); g.stroke();
    // すね
    g.beginPath(); const Q = (a, b, a2, b2) => g.quadraticCurveTo(...L(a, b), ...L(a2, b2)); g.moveTo(...L(-26, -12)); Q(-30, -32, -8, -30); Q(20, -30, 46, -15); g.lineTo(...L(420, -13)); g.lineTo(...L(420, 13)); g.lineTo(...L(56, 14)); Q(40, 30, 26, 28); Q(-14, 26, -26, -12); g.closePath(); g.fillStyle = '#c9d6b8'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.lineWidth = 2.4; for (let i = 0; i < 7; i++){ g.beginPath(); g.moveTo(...L(96 + i * 38, -13)); g.lineTo(...L(106 + i * 38, -27)); g.lineTo(...L(110 + i * 38, -13)); g.fillStyle = '#c9d6b8'; g.fill(); g.stroke(); }
    // 曲げる筋肉の腱と、床のこぶ
    const lx = -66, ly = 30, slack = (1 - q.fl), over = q.hook; mus(82, 52, 47, 12 * q.fl, 13, FLX, clamp(q.fl), -120); g.strokeStyle = FLX; g.lineWidth = 6; g.beginPath(); g.moveTo(-330, 52); g.lineTo(-122, 46); if (q.th < 40){ const top = ly - 5 - (1 - over) * (t > T.lock ? 17 * Math.sin(PI * clamp(1 - over)) + 3 : 0); g.quadraticCurveTo(-92, 40 - slack * 4, lx, top); g.quadraticCurveTo(lx + 22, top + 2 + over * 5, ...fA); } else g.quadraticCurveTo(-60, 34 - slack * 10 * Math.sin(th), ...fA); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.moveTo(lx - 24, 48); g.quadraticCurveTo(lx - 12, ly - 4, lx, ly); g.quadraticCurveTo(lx + 13, ly + 3, lx + 22, 42); g.closePath(); g.fill(); if (q.hook > .5 && t > T.lock){ g.strokeStyle = SPR; g.lineWidth = 2.5; g.beginPath(); g.arc(lx, ly + 2, 24, 0, TAU); g.stroke(); }
    // もものふち
    const shell = (w1, c) => { g.strokeStyle = c; g.lineWidth = w1; g.beginPath(); g.moveTo(-330, -98); g.bezierCurveTo(-210, -108, -130, -74, -62, -52); g.stroke(); g.beginPath(); g.moveTo(-30, 38); g.bezierCurveTo(-60, 42, -120, 58, -330, 92); g.stroke(); }; shell(11, INK); shell(6, '#c9d6b8');
    // 半月形のばね：ももの上のふちから、軸までを支える
    const A = [-74, -52], col = `rgb(${Math.round(lerp(232, 217, clamp(s)))},${Math.round(lerp(176, 58, clamp(s)))},${Math.round(lerp(150, 30, clamp(s)))})`, cres = (o, inner) => { g.moveTo(A[0], A[1] - o); g.bezierCurveTo(-40 - 10 * s, -84 - 34 * s - o, 20 - 6 * s, -76 - 24 * s - o, px + 13 + o * .5, py + 2); g.quadraticCurveTo(px, py + 15, px - 13, py + 2); g.bezierCurveTo(-6 - 12 * s, -40 - 20 * s, -34 - 8 * s, -52 - 22 * s, A[0] - 2, A[1] + 15); g.closePath(); }; g.beginPath(); cres(3); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.strokeStyle = 'rgba(29,51,64,.45)'; g.lineWidth = 1.4; for (const m of [.35, .65]){ g.beginPath(); g.moveTo(A[0] + 6, A[1] + 13 * m); g.bezierCurveTo(-38 - 9 * s, -78 - 30 * s + 26 * m, 10 - 9 * s, -70 - 22 * s + 26 * m, lerp(px + 10, px - 9, m), py - 4); g.stroke(); }
    // 曲がる前の形を、点線で
    if (s > .12){ g.setLineDash([5, 6]); g.strokeStyle = 'rgba(29,51,64,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(A[0], A[1] - 3); g.bezierCurveTo(-40, -87, 20, -79, 14, 2); g.stroke(); g.setLineDash([]); }
    g.fillStyle = PAPER; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(px, py, 7, 0, TAU); g.fill(); g.stroke(); g.restore();
    // 窓のふちの目もり：ためた力
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(LX, LY, LR, 0, TAU); g.stroke(); g.strokeStyle = '#d5d8c6'; g.lineWidth = 9; g.beginPath(); g.arc(LX, LY, LR + 6, 0, TAU); g.stroke(); if (s > .01){ g.strokeStyle = SPR; g.beginPath(); g.arc(LX, LY, LR + 6, -PI / 2, -PI / 2 + TAU * clamp(s) * .999); g.stroke(); } g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.arc(LX, LY, LR + 11, 0, TAU); g.stroke();
  }
  const word = (tx, x, y, col, to) => { g.font = `700 ${FS}px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'left'; const W = g.measureText(tx).width; g.strokeStyle = col; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x + W / 2, y); g.lineTo(...to); g.stroke(); g.fillStyle = 'rgba(251,250,240,.93)'; g.beginPath(); g.roundRect(x - 5, y - 10, W + 10, 20, 3); g.fill(); g.fillStyle = col; g.fillText(tx, x, y + .5); };
  S.sim = (dt) => { t += dt; if (t > T.end){ t = 0; ghosts = []; gk = -1; } const n = Math.floor((t - T.go) / .09); if (t > T.go && t < T.fast && n > gk){ gk = n; const q = state(t); q.tt = t; ghosts.push(q); } };
  S.frame = () => {
    g.drawImage(paper, 0, 0, w, h); const q = state(t); g.save(); g.beginPath(); g.rect(nar ? 0 : LX + LR * .2, nar ? LY + LR + 14 : 0, w, h); g.clip();
    // 地面と、葉
    g.strokeStyle = INK; g.lineWidth = 2; const gx = nar ? 10 : LX + LR + 34; g.beginPath(); g.moveTo(gx, GY); g.lineTo(w - 12, GY); g.stroke(); g.lineWidth = 1.2; for (let x = gx + 6; x < w - 14; x += 11){ g.beginPath(); g.moveTo(x, GY); g.lineTo(x - 7, GY + 9); g.stroke(); }
    const keep = t; ghosts.forEach(p => { t = p.tt; insect(p, true); }); t = keep; const k = insect(q, false); g.restore();
    const an = Math.atan2(LY - k.ay, LX - k.ax), r = 13 * Z; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(k.ax, k.ay, r, 0, TAU); g.stroke(); if (k.ax < w + 20 && k.ay > (nar ? LY + LR + 20 : -10)){ g.setLineDash([4, 4]); g.beginPath(); g.moveTo(k.ax + Math.cos(an) * r, k.ay + Math.sin(an) * r); g.lineTo(LX - Math.cos(an) * (LR + 11), LY - Math.sin(an) * (LR + 11)); g.stroke(); g.setLineDash([]); }
    knee(q);
    const at = (x, y) => [LX + (62 + x) * U, LY + (y - 22) * U]; if (t > T.lock && t < T.go + .25){ word(nar ? '半月のばね' : '半月形のばね', LX + 2 * U, LY - 146 * U, SPR, at(-28, -84 - 18 * q.s)); }
    if (t > T.pull && t < T.go){ word('伸ばす筋肉', LX - 150 * U, LY - 112 * U, EXT, at(-190, -62)); word('曲げる筋肉', LX - 146 * U, LY + 82 * U, '#855808', at(-170, 56)); }
    const tx = t < T.fold ? '着地する' : t < T.pull ? 'すねを折りたたみ、腱を引っかける' : t < T.rel ? '筋肉どうしが引き合い、ばねが曲がる' : t < T.go ? '引っかかりが外れる' : t < T.fast ? (nar ? 'はじける（約20分の1の速さ）' : 'はじける：すねが伸び切るまで、本物は0.02〜0.03秒') : 'ふつうの速さでは、目に見えない'; say(g, tx, '#fbfaf0', INK, 12, 12, FS);
  };
}
items.hopper = (el) => { const C = {}, off = MX.view2(el, S => hopper(S, C), { cls:'mx-c-small-hopper', bg:'#f1f0e2', still:3.2, label:'方眼紙に描いたバッタの脚の図。丸い窓の中で赤い半月形のばねが曲がり、引っかかりが外れると、すねが伸びて飛び出す' }); C.st = MX.panel(el, [['p', 'ためる力', 30, 100, 5, 85, v => v + '%']], () => { if (C.go) C.go(); }); return off; };

