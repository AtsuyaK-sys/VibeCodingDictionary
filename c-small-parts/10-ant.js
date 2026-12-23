/* ---- アリ：3本ずつの足 ---- */
function ant(S, C){
  const { g, w, h } = S, nar = w < 600, PH = nar ? 112 : 100, AH = h - PH, K = nar ? Math.min(w * .335, AH * .235) : Math.min(w * .19, AH * .385), RED = '#d5402a', TEAL = '#12706f', INK = '#2a201b', PAPER = '#ecdcba', f = nar ? 13 : 15;
  // 足の並び：0〜2 が左の前・中・後ろ、3〜5 が右。1組目（朱）＝左前・右中・左後
  const BS = .8, HIP = [[.3, .17], [.05, .15], [-.2, .13]].map(p => p.map(v => v * BS)), REST = [[1.3, .78], [-.04, 1.16], [-1.36, .88]], LEN = [[.72, .92], [.52, .67], [.76, .96]], legs = [0, 1, 2, 3, 4, 5].map(i => { const k = i % 3, s = i < 3 ? -1 : 1, red = (k + (i < 3 ? 0 : 1)) % 2 === 0; return { i, k, s, red, off:(red ? 0 : .5) + [.03, 0, -.03][k], on:true, x:0, y:0, u:0 }; });
  const MODE = [{ L:.62, b:.68 }, { L:.92, b:.57 }, { L:1.3, b:.45 }], SW = .62; let L = MODE[1].L, b = MODE[1].b, ph = .2, X = 0, hist = [], gA = 0, last = 0, clk = 0;
  const rest = (l) => [REST[l.k][0], REST[l.k][1] * l.s];
  legs.forEach(l => { const p = mod(ph + l.off, 1), [x, y] = rest(l); l.on = p < b; l.x = X + x + (l.on ? b * L / 2 - p * L : 0); l.y = y; l.x0 = l.x - L * b; });
  S.sim = (dt) => {
    const m = MODE[C.st ? C.st.v : 1]; L = MX.damp(L, m.L, 3, dt); b = MX.damp(b, m.b, 3, dt); const T = SW / (1 - b), v = L / T; ph += dt / T; X += v * dt;
    for (const l of legs){ const p = mod(ph + l.off, 1), on = p < b, [x, y] = rest(l), ty = y + noise(Math.floor(ph + l.off) * 3.1 + l.i * 7.7) * .05;
      if (on && !l.on){ l.x = l.x1; l.y = l.y1; }
      if (!on && l.on){ l.x0 = l.x; l.y0 = l.y; }
      if (!on){ const u = (p - b) / (1 - b); l.x1 = X + (1 - p) * L + x + b * L / 2; l.y1 = ty; const e = ease.inOutSine(u); l.x = lerp(l.x0 ?? l.x1 - L, l.x1, e); l.y = lerp(l.y0 ?? ty, ty, e) - l.s * Math.sin(PI * u) * .1; l.u = Math.sin(PI * u); } else l.u = 0;
      l.on = on; }
    if ((clk += dt) - last > .03){ last = clk; hist.push(legs.map(l => l.on)); if (hist.length > 400) hist.shift(); }
  };
  // 紙の地面（3K の幅でくり返す）と、切り絵の草・石
  const TW = 5.2, RAND = rng(12), paper = sheet(w, h, S.dpr, c => { c.fillStyle = PAPER; c.fillRect(0, 0, w, h); grain(c, w, h, .07); });
  const leaf = (c, x, y, a, len, wd, col) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * .3, -wd, len * .75, -wd * .8, len, 0); c.bezierCurveTo(len * .7, wd * .5, len * .3, wd * .9, 0, 0); c.fillStyle = 'rgba(70,45,15,.2)'; c.translate(4, 6); c.fill(); c.translate(-4, -6); c.fillStyle = col; c.fill(); c.strokeStyle = PAPER; c.lineWidth = 1.6; c.beginPath(); c.moveTo(len * .08, 0); c.quadraticCurveTo(len * .5, -wd * .12, len * .86, 0); for (let i = 2; i < 8; i++){ const q = len * i / 9; c.moveTo(q, -wd * .05); c.lineTo(q + wd * .4, -wd * .46 * Math.sin(PI * i / 9)); c.moveTo(q, -wd * .05); c.lineTo(q + wd * .4, wd * .4 * Math.sin(PI * i / 9)); } c.stroke(); c.restore(); };
  const HH = AH / K / (nar ? 1 : 1), side = (nar ? w : AH) / K / 2, tile = sheet(TW * K, side * 2 * K, S.dpr, c => {
    for (let i = 0; i < 26; i++){ const x = .15 + RAND() * (TW - .3), y = RAND() * side * 2, r = (.02 + RAND() * .045) * K; c.beginPath(); for (let j = 0; j < 7; j++){ const a = j / 7 * TAU, q = r * (.75 + RAND() * .4); c.lineTo(x * K + Math.cos(a) * q * 1.3, y * K + Math.sin(a) * q); } c.closePath(); c.save(); c.translate(1.5, 2.5); c.fillStyle = 'rgba(70,45,15,.18)'; c.fill(); c.restore(); c.fillStyle = ['#d9bf8c', '#c9a970', '#f7ecd2'][i % 3]; c.fill(); }
    const E = nar ? .5 : .62; for (const [x, y, a, l, d, q] of [[.4, 0, .5, 1.05, .2, '#5b7a3a'], [1.5, 0, .22, 1.2, .17, '#7d9146'], [3.4, 0, .75, .8, .16, '#46662f'], [.9, 1, -.35, 1.1, .2, '#46662f'], [2.6, 1, -.62, .85, .17, '#7d9146'], [3.7, 1, -.25, 1.1, .2, '#5b7a3a']]) leaf(c, x * K, (y ? side * 2 + .06 : -.06) * K, a, l * E * 1.4 * K, d * K, q); });
  const pt = (x, y) => [(x - X) * K, y * K];
  const shape = (c, P) => { c.beginPath(); band(c, P.map(p => [p[0] * K, p[1] * K, p[2] * K]), 8); };
  function leg(c, l, sh){
    const [hx, hy] = HIP[l.k], fx = l.x - X, fy = l.y, [a0, a1] = LEN[l.k], q = MX.ik2(hx, hy * l.s, fx, fy, a0, a1, (l.k === 0 ? -1 : 1) * -l.s * (l.k === 1 ? -1 : 1)), tx = l.x - X, ty = fy, up = sh ? .05 + l.u * .15 : 0, ox = up * .7, oy = up;
    const A = [hx + ox * .3, hy * l.s + oy * .3], B = [q.ax + ox, q.ay + oy], D = [tx + (sh ? ox * l.u : 0), ty + (sh ? oy * l.u : 0)], m = (p, q, t, n) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); return [lerp(p[0], q[0], t) - dy / L * n, lerp(p[1], q[1], t) + dx / L * n]; }, bow = (l.k === 0 ? -1 : 1) * -l.s * (l.k === 1 ? -1 : 1);
    c.beginPath(); band(c, [[...A, .034], [...m(A, B, .35, .02 * bow), .07], [...m(A, B, .72, .02 * bow), .055], [...B, .038]].map(p => p.map(v => v * K)), 7);
    band(c, [[...B, .042], [...m(B, D, .3, .035 * bow), .046], [...m(B, D, .62, .03 * bow), .03], [...m(B, D, .8, .0), .02], [...D, .016]].map(p => p.map(v => v * K)), 7);
    c.fill();
  }
  function body(c, sh){
    const o = sh ? .07 : 0, yw = Math.sin(ph * TAU) * .035, G = gA; c.save(); c.translate(o * .7 * K, o * K); c.scale(BS, BS);
    const D = sh ? null : 1, at = (x, y, a, d) => [x + Math.cos(a) * d, y + Math.sin(a) * d];
    // 触角：左右が別々に、前の地面をさぐる
    for (const s of [-1, 1]){ const a = s * (.62 + noise(S.t * 1.1 + s * 9) * .24), e = at(.78, s * .13, a, .42), a2 = a - s * (.42 + noise(S.t * 1.7 + s * 4) * .42), e2 = at(e[0], e[1], a2, .34), t = at(e2[0], e2[1], a2 - s * .16, .36); c.beginPath(); band(c, [[.76, s * .12, .02], [e[0], e[1], .02], [e2[0], e2[1], .022], [t[0], t[1], .026]].map(p => p.map(v => v * K)), 7); c.fill(); }
    // 腹・くびれ・胸・頭を、少しずつ重ねた紙で
    const g1 = at(-.5, 0, PI + G * .5, .12), g0 = at(-.5, 0, PI + G, .55), g2 = at(-.5, 0, PI + G * 1.2, 1.12);
    shape(c, [[-.42, 0, .05], [...g1, .11], [...at(-.5, 0, PI + G * .8, .32), .27], [...g0, .335], [...at(-.5, 0, PI + G * 1.1, .85), .24], [...g2, .05]]); c.fill();
    shape(c, [[-.5, 0, .055], [-.4, 0, .1], [-.31, 0, .05]]); c.fill();
    shape(c, [[-.34, 0, .06], [-.2, 0, .145], [-.02, 0, .15], [.1, 0, .16], [.28, 0, .205], [.4, 0, .14], [.46, 0, .07]]); c.fill();
    c.save(); c.translate(.45 * K, 0); c.rotate(yw * 1.6 + noise(S.t * .7, 5) * .1); c.translate(-.45 * K, 0);
    for (const s of [-1, 1]){ c.beginPath(); c.moveTo(.93 * K, s * .15 * K); c.bezierCurveTo(1.06 * K, s * .2 * K, 1.16 * K, s * .12 * K, 1.13 * K, s * .005 * K); c.bezierCurveTo(1.08 * K, s * .06 * K, 1.02 * K, s * .06 * K, .93 * K, s * .03 * K); c.closePath(); c.fill(); }
    c.beginPath(); c.moveTo(.45 * K, 0); c.bezierCurveTo(.42 * K, -.2 * K, .56 * K, -.29 * K, .7 * K, -.27 * K); c.bezierCurveTo(.88 * K, -.24 * K, 1 * K, -.17 * K, .99 * K, 0); c.bezierCurveTo(1 * K, .17 * K, .88 * K, .24 * K, .7 * K, .27 * K); c.bezierCurveTo(.56 * K, .29 * K, .42 * K, .2 * K, .45 * K, 0); c.fill();
    if (D){ c.fillStyle = PAPER; for (const s of [-1, 1]){ c.beginPath(); c.ellipse(.74 * K, s * .205 * K, .055 * K, .024 * K, s * -.2, 0, TAU); c.fill(); } c.strokeStyle = PAPER; c.lineWidth = Math.max(1.4, K * .013); c.beginPath(); c.moveTo(.86 * K, 0); c.lineTo(.66 * K, 0); c.stroke(); } c.restore();
    if (D){ c.strokeStyle = PAPER; c.lineCap = 'round'; c.lineWidth = Math.max(1.4, K * .014); for (const d of [.4, .6, .79]){ const q = at(-.5, 0, PI + G, d), hw = [.29, .31, .235][[.4, .6, .79].indexOf(d)] * .86; c.beginPath(); for (let i = -8; i <= 8; i++){ const v = i / 8 * hw, bx = (1 - (i / 8) ** 2) * .07; c.lineTo((q[0] - bx) * K, (q[1] + v) * K); } c.stroke(); } c.beginPath(); c.moveTo(.13 * K, -.12 * K); c.quadraticCurveTo(.09 * K, 0, .13 * K, .12 * K); c.stroke(); }
    c.restore();
  }
  S.frame = () => {
    g.drawImage(paper, 0, 0, w, h); gA = Math.sin((ph - .14) * TAU) * .075; const cx = nar ? w / 2 : w * .5, cy = nar ? AH * .5 : AH / 2;
    g.save(); g.beginPath(); g.rect(0, 0, w, AH); g.clip(); g.translate(cx, cy); if (nar) g.rotate(-PI / 2); g.translate(-.02 * K, 0); const half = (nar ? AH : w) / 2 / K + .3;
    for (let x = Math.floor((X - half) / TW) * TW; x < X + half; x += TW) g.drawImage(tile, (x - X) * K, -side * K, TW * K, side * 2 * K);
    // 支えている3本の三角（紙に止まったまま、体が上を通りぬける）
    for (const red of [false, true]){ const T = legs.filter(l => l.red === red), n = T.filter(l => l.on).length; g.beginPath(); T.sort((a, c) => a.k - c.k).forEach(l => g.lineTo(...pt(l.x, l.y))); g.closePath(); if (n === 3){ g.fillStyle = red ? 'rgba(213,64,42,.3)' : 'rgba(18,112,111,.28)'; g.fill(); g.strokeStyle = red ? RED : TEAL; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); T.keep = 1; } }
    trail.forEach(q => { const a = 1 - (X - q.X) / 1.25; if (a <= 0) return; g.globalAlpha = a * a * .5; g.fillStyle = q.red ? RED : TEAL; q.p.forEach(p => { g.beginPath(); g.arc(...pt(...p), K * .035, 0, TAU); g.fill(); }); g.strokeStyle = g.fillStyle; g.lineWidth = 1.5; g.setLineDash([5, 5]); g.beginPath(); q.p.forEach(p => g.lineTo(...pt(...p))); g.closePath(); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; });
    const sw = Math.sin(ph * TAU) * .03; g.save(); g.translate(0, sw * K);
    g.fillStyle = 'rgba(70,45,15,.24)'; legs.forEach(l => leg(g, l, 1)); body(g, 1); g.restore();
    legs.forEach(l => { g.fillStyle = l.red ? RED : TEAL; leg(g, l, 0); if (l.on){ g.beginPath(); g.arc(...pt(l.x, l.y), K * .042, 0, TAU); g.fill(); } });
    g.fillStyle = INK; body(g, 0); g.restore();
    // 足が着いている間だけ色の付く記録
    const x0 = nar ? 84 : 150, y0 = AH + 14, rh = (PH - 26) / 6, ww = w - x0 - 14; g.fillStyle = '#f8f0dc'; g.fillRect(0, AH, w, PH); g.fillStyle = 'rgba(42,32,27,.85)'; g.fillRect(0, AH, w, 2);
    g.font = `700 ${f}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = RED; g.fillText(nar ? '朱の組' : '左前・右中・左後', 12, y0 + rh * 1.5); g.fillStyle = TEAL; g.fillText(nar ? '青緑の組' : '右前・左中・右後', 12, y0 + rh * 4.5);
    const ord = [0, 4, 2, 3, 1, 5], N = hist.length, dx = 3; for (let r = 0; r < 6; r++){ const l = ord[r]; g.fillStyle = r < 3 ? RED : TEAL; let st = -1; for (let i = Math.max(0, N - Math.floor(ww / dx)); i <= N; i++){ const on = i < N && hist[i][l]; if (on && st < 0) st = i; if (!on && st >= 0){ const a = w - 14 - (N - st) * dx, e = w - 14 - (N - i) * dx; g.fillRect(a, y0 + r * rh + 1.5, e - a, rh - 3); st = -1; } } }
    const a = legs.filter(l => l.red && l.on).length, c = legs.filter(l => !l.red && l.on).length; say(g, a === 0 && c === 0 ? '6本とも浮いた' : a === 3 && c < 3 ? '朱の3本が、紙に止まって支える' : c === 3 && a < 3 ? '青緑の3本が、紙に止まって支える' : '次の3本へ、受けわたす', '#fbf4e2', INK, 12, 12, f);
  };
  // 三角が役目を終えたら、足あととして残す
  const trail = [], sim = S.sim; let was = [0, 0]; S.sim = (dt) => { sim(dt); [true, false].forEach((red, i) => { const T = legs.filter(l => l.red === red).sort((a, c) => a.k - c.k), n = T.every(l => l.on); if (was[i] && !n) trail.push({ red, X, p:was[i] }); was[i] = n ? T.map(l => [l.x, l.y]) : 0; }); while (trail.length > 8) trail.shift(); };
  for (let i = 0; i < 560; i++) S.sim(1 / 60);
}
items.ant = (el) => { const C = {}, off = MX.view2(el, S => ant(S, C), { cls:'mx-c-small-ant', bg:'#ecdcba', still:2.35, label:'上から見た切り絵のアリ。朱の3本の足が三角形になって紙に止まり、その間に青緑の3本が前へ出る' }); C.st = MX.panel(el, [['v', '歩き方', ['ゆっくり', 'ふつう', 'いそぎ足'], 1]]); return off; };

