/* 生き物と自然の動き表現集 — 小さな生き物 */
(function(){
const { TAU, clamp, lerp, inv, mod, ease, Spring, rng, noise } = MX, PI = Math.PI, FONT = 'system-ui, sans-serif', items = {};
const smooth = (a, b, v) => { const k = inv(a, b, v); return k * k * (3 - 2 * k); };
// 1つながりの体や脚：点の列 [x, y, 太さの半分] を、なめらかな帯にする
function flow(P, n = 8){
  const o = []; for (let i = 0; i < P.length - 1; i++){ const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = i ? 1 : 0; k <= n; k++){ const t = k / n, q = [0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); q[2] = Math.max(.1, q[2]); o.push(q); } }
  for (let i = 0; i < o.length; i++){ const a = o[Math.max(0, i - 1)], b = o[Math.min(o.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; o[i][3] = -dy / L; o[i][4] = dx / L; } return o;
}
function band(g, P, n){ const o = flow(P, n), e = o.length - 1, a = Math.atan2(o[0][4], o[0][3]), b = Math.atan2(o[e][4], o[e][3]); g.moveTo(o[0][0] + o[0][3] * o[0][2], o[0][1] + o[0][4] * o[0][2]); for (let i = 1; i <= e; i++) g.lineTo(o[i][0] + o[i][3] * o[i][2], o[i][1] + o[i][4] * o[i][2]); g.arc(o[e][0], o[e][1], o[e][2], b, b - PI, true); for (let i = e; i >= 0; i--) g.lineTo(o[i][0] - o[i][3] * o[i][2], o[i][1] - o[i][4] * o[i][2]); g.arc(o[0][0], o[0][1], o[0][2], a - PI, a - TAU, true); g.closePath(); return o; }
const sheet = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.round(w * d); c.height = Math.round(h * d); const g = c.getContext('2d'); g.scale(d, d); draw(g); return c; };
// 紙の目：同じ色の濃淡を、細かい粒と短い繊維でのせる
function grain(g, w, h, amp, seed = 3){ const R = rng(seed); g.save(); for (let i = 0; i < w * h / 26; i++){ g.fillStyle = R() < .5 ? `rgba(255,255,255,${R() * amp})` : `rgba(40,25,10,${R() * amp})`; g.fillRect(R() * w, R() * h, .6 + R() * 1.3, .6 + R() * 1.3); } g.lineWidth = .7; for (let i = 0; i < w * h / 900; i++){ const x = R() * w, y = R() * h, a = R() * TAU; g.strokeStyle = R() < .5 ? `rgba(255,255,255,${amp * 1.4})` : `rgba(60,40,20,${amp})`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5, x + Math.cos(a + .6) * 10, y + Math.sin(a + .6) * 10); g.stroke(); } g.restore(); }
// 左上の短い言葉
function say(g, tx, fg, bg, x = 12, y = 12, fs = 13){ g.font = `700 ${fs}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; const W = g.measureText(tx).width + 20; g.fillStyle = bg; g.beginPath(); g.roundRect(x, y, W, fs + 13, 4); g.fill(); g.fillStyle = fg; g.fillText(tx, x + 10, y + (fs + 14) / 2); return W; }

/* ---- アリ：3本ずつの足 ---- */
function ant(S, C){
  const { g, w, h } = S, nar = w < 600, PH = nar ? 112 : 92, AH = h - PH, K = nar ? Math.min(w * .335, AH * .235) : Math.min(w * .19, AH * .385), RED = '#d5402a', TEAL = '#12706f', INK = '#2a201b', PAPER = '#ecdcba', f = nar ? 12 : 13;
  // 足の並び：0〜2 が左の前・中・後ろ、3〜5 が右。1組目（朱）＝左前・右中・左後
  const HIP = [[.3, .17], [.05, .15], [-.2, .13]], REST = [[.95, .8], [-.12, 1.14], [-1.1, .86]], LEN = [[.5, .72], [.6, .78], [.74, .92]], legs = [0, 1, 2, 3, 4, 5].map(i => { const k = i % 3, s = i < 3 ? -1 : 1, red = (k + (i < 3 ? 0 : 1)) % 2 === 0; return { i, k, s, red, off:(red ? 0 : .5) + [.03, 0, -.03][k], on:true, x:0, y:0, u:0 }; });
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
    const o = sh ? .07 : 0, yw = Math.sin(ph * TAU) * .035, G = gA; c.save(); c.translate(o * .7 * K, o * K);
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
    trail.forEach(q => { const a = 1 - (X - q.X) / 1.9; if (a <= 0) return; g.globalAlpha = a * .55; g.fillStyle = q.red ? RED : TEAL; q.p.forEach(p => { g.beginPath(); g.arc(...pt(...p), K * .035, 0, TAU); g.fill(); }); g.strokeStyle = g.fillStyle; g.lineWidth = 1.5; g.setLineDash([5, 5]); g.beginPath(); q.p.forEach(p => g.lineTo(...pt(...p))); g.closePath(); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; });
    const sw = Math.sin(ph * TAU) * .03; g.save(); g.translate(0, sw * K);
    g.fillStyle = 'rgba(70,45,15,.24)'; legs.forEach(l => leg(g, l, 1)); body(g, 1); g.restore();
    legs.forEach(l => { g.fillStyle = l.red ? RED : TEAL; leg(g, l, 0); if (l.on){ g.beginPath(); g.arc(...pt(l.x, l.y), K * .042, 0, TAU); g.fill(); } });
    g.fillStyle = INK; body(g, 0); g.restore();
    // 足が着いている間だけ色の付く記録
    const x0 = nar ? 74 : 112, y0 = AH + 14, rh = (PH - 26) / 6, ww = w - x0 - 14; g.fillStyle = '#f8f0dc'; g.fillRect(0, AH, w, PH); g.fillStyle = 'rgba(42,32,27,.85)'; g.fillRect(0, AH, w, 2);
    g.font = `700 ${f}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = RED; g.fillText(nar ? '朱の組' : '左前・右中・左後', 12, y0 + rh * 1.5); g.fillStyle = TEAL; g.fillText(nar ? '青緑の組' : '右前・左中・右後', 12, y0 + rh * 4.5);
    const ord = [0, 4, 2, 3, 1, 5], N = hist.length, dx = 3; for (let r = 0; r < 6; r++){ const l = ord[r]; g.fillStyle = r < 3 ? RED : TEAL; let st = -1; for (let i = Math.max(0, N - Math.floor(ww / dx)); i <= N; i++){ const on = i < N && hist[i][l]; if (on && st < 0) st = i; if (!on && st >= 0){ const a = w - 14 - (N - st) * dx, e = w - 14 - (N - i) * dx; g.fillRect(a, y0 + r * rh + 1.5, e - a, rh - 3); st = -1; } } }
    const a = legs.filter(l => l.red && l.on).length, c = legs.filter(l => !l.red && l.on).length; say(g, a === 0 && c === 0 ? '6本とも浮いた' : a === 3 && c < 3 ? '朱の3本が、紙に止まって支える' : c === 3 && a < 3 ? '青緑の3本が、紙に止まって支える' : '次の3本へ、受けわたす', '#fbf4e2', INK, 12, 12, f);
  };
  // 三角が役目を終えたら、足あととして残す
  const trail = [], sim = S.sim; let was = [0, 0]; S.sim = (dt) => { sim(dt); [true, false].forEach((red, i) => { const T = legs.filter(l => l.red === red).sort((a, c) => a.k - c.k), n = T.every(l => l.on); if (was[i] && !n) trail.push({ red, X, p:was[i] }); was[i] = n ? T.map(l => [l.x, l.y]) : 0; }); while (trail.length > 8) trail.shift(); };
  for (let i = 0; i < 560; i++) S.sim(1 / 60);
}
items.ant = (el) => { const C = {}, off = MX.view2(el, S => ant(S, C), { cls:'mx-c-small-ant', bg:'#ecdcba', still:2.35, label:'上から見た切り絵のアリ。朱の3本の足が三角形になって紙に止まり、その間に青緑の3本が前へ出る' }); C.st = MX.panel(el, [['v', '歩き方', ['ゆっくり', 'ふつう', 'いそぎ足'], 1]]); return off; };

/* ---- クモの巣張り：糸を張る順番（SVG） ---- */
function web(S){
  const { w, h } = S, nar = w < 600, CX = nar ? w / 2 : w * .335, CY = nar ? h * .315 : h * .475, U = nar ? w * .42 : Math.min(h * .455, w * .27), LR = nar ? Math.min(w * .36, h * .205) : Math.min(h * .37, w * .185), LX = nar ? w / 2 : w - LR - Math.max(26, w * .045), LY = nar ? h - LR - 18 : h * .53, THR = '#f6f0df', AUX = '#f0ae3c', SP = '#ee6a45', f1 = v => v.toFixed(1), f = nar ? 12 : 13;
  // 藍染めの布
  S.keep = true; { const g = S.g; g.fillStyle = '#23426c'; g.fillRect(0, 0, w, h); const R = rng(8); for (let i = 0; i < 60; i++){ const x = R() * w, y = R() * h, r = 40 + R() * 130, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, R() < .5 ? 'rgba(74,112,158,.16)' : 'rgba(18,36,66,.2)'); q.addColorStop(1, 'rgba(35,66,108,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 1; for (let y = 0; y < h; y += 3){ g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeStyle = 'rgba(8,18,40,.07)'; for (let x = 0; x < w; x += 3){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }
  // 枠：6つの角。中心（クモのいる所）は少し上
  const F = [[-1.05, -.8], [.86, -.92], [1.1, .02], [.72, .86], [-.34, .98], [-1.12, .3]].map(p => [CX + p[0] * U, CY + p[1] * U]), HUB = [CX, CY - U * .08];
  const edge = (a) => { const dx = Math.cos(a), dy = Math.sin(a); let best = 9e9; for (let i = 0; i < 6; i++){ const A = F[i], B = F[(i + 1) % 6], ex = B[0] - A[0], ey = B[1] - A[1], d = dx * ey - dy * ex, t = ((A[0] - HUB[0]) * ey - (A[1] - HUB[1]) * ex) / d, u = ((A[0] - HUB[0]) * dy - (A[1] - HUB[1]) * dx) / d; if (t > 0 && u >= -1e-6 && u <= 1.000001) best = Math.min(best, t); } return best; };
  const N = 28, RR = rng(5), ang = [...Array(N)].map((_, i) => (i + (RR() - .5) * .3) / N * TAU - PI / 2), I4 = (() => { const a = Math.atan2(F[4][1] - HUB[1], F[4][0] - HUB[0]); let b = 0; ang.forEach((q, i) => { if (Math.abs(Math.atan2(Math.sin(q - a), Math.cos(q - a))) < Math.abs(Math.atan2(Math.sin(ang[b] - a), Math.cos(ang[b] - a)))) b = i; }); ang[b] = a; ang[0] = -PI / 2; return b; })(), len = ang.map(edge), at = (i, u) => { const k = mod(i, N), q = len[k] * u; return [HUB[0] + Math.cos(ang[k]) * q, HUB[1] + Math.sin(ang[k]) * q]; };
  // 糸と、クモの歩く道を、時間の順に並べる
  const T = []; let now = 0; const go = (pts, dur, lay) => { let L = 0; const c = [0]; for (let i = 1; i < pts.length; i++) c.push(L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); T.push({ t0:now, t1:now += dur, pts, c, L, lay }); };
  const mid = [lerp(F[0][0], F[1][0], (HUB[0] - F[0][0]) / (F[1][0] - F[0][0])), 0]; mid[1] = lerp(F[0][1], F[1][1], (HUB[0] - F[0][0]) / (F[1][0] - F[0][0]));
  go([F[0], F[1]], .8, 'r'); go([F[1], mid], .3); go([mid, HUB, F[4]], .8, 'r'); go([F[4], F[5]], .35, 'r'); go([F[5], F[0]], .35, 'r'); go([F[0], F[1]], .3); go([F[1], F[2]], .35, 'r'); go([F[2], F[3]], .35, 'r'); go([F[3], F[4]], .35, 'r'); go([F[4], HUB], .3);
  const T_RAD = now, done = [0, I4], order = [7, 21, 4, 18, 11, 25]; for (let i = 0; i < N; i++) if (!order.includes(i) && !done.includes(i)) order.push(i); { const rest = order.splice(6), have = [0, I4, ...order]; while (rest.length){ let b = 0, bg = -1; rest.forEach((r, i) => { let gp = 99, gn = 99; have.forEach(q => { gp = Math.min(gp, mod(r - q, N)); gn = Math.min(gn, mod(q - r, N)); }); const s = Math.min(gp, gn) * 10 + gp + gn + (Math.sin(ang[r]) < 0 ? .5 : 0); if (s > bg){ bg = s; b = i; } }); have.push(rest[b]); order.push(rest.splice(b, 1)[0]); } }
  order.forEach((r, n) => { const d = n < 3 ? .8 : n < 7 ? .34 : .18; if (done.length){ let near = done[0]; done.forEach(q => { if (Math.min(mod(r - q, N), mod(q - r, N)) < Math.min(mod(r - near, N), mod(near - r, N))) near = q; }); go([HUB, at(near, 1), at(r, 1)], d * .55); } else go([HUB, at(r, 1)], d * .55); go([at(r, 1), HUB], d * .45, 'r'); done.push(r); });
  const spiral = (u0, u1, turns, dir, sag) => { const P = [], n = Math.round(turns * N); let s = 0; for (let i = 0; i <= n; i++){ const u = lerp(u0, u1, i / n), p = at(dir * i, u); if (i && sag){ const q = P[P.length - 1].p; for (let k = 1; k < 4; k++){ const m = k / 4, x = lerp(q[0], p[0], m), y = lerp(q[1], p[1], m), e = sag * .15 * 4 * m * (1 - m); P.push({ p:[x + (HUB[0] - x) * e, y + (HUB[1] - y) * e], u, i:i - 1 + m }); } } P.push({ p, u, i }); } P.forEach((q, i) => { if (i) s += Math.hypot(q.p[0] - P[i - 1].p[0], q.p[1] - P[i - 1].p[1]); q.s = s; }); let d = ''; P.forEach((q, i) => { d += (i ? 'L' : 'M') + f1(q.p[0]) + ' ' + f1(q.p[1]); q.o = d.length; }); return { P, d }; };
  const hubS = spiral(.025, .115, 4, 1, 0), aux = spiral(.13, .86, 5, 1, .35), TURN = 21, stk = spiral(.955, .27, TURN, -1, .5);
  const T_HUB = now, T_AUX = T_HUB + .6, T_STK = T_AUX + 3.2, T_END = T_STK + 12, LOOP = T_END + 2.6;
  // ねばる糸の進み方：早送り → 足場の糸に出会う所だけ、ゆっくり → 早送り
  const NS = stk.P.length - 1, met = stk.P.findIndex(q => q.u < aux.P[aux.P.length - 1].u + .03), kS = [[0, 0], [2.4, met - 3], [7.6, met + 38, 1], [12, NS]], stkAt = (t) => { for (let i = 1; i < 4; i++) if (t < kS[i][0]){ const a = kS[i - 1], b = kS[i], k = inv(a[0], b[0], t); return lerp(a[1], b[1], b[2] ? k : i === 1 ? 1 - (1 - k) ** 1.5 : k ** 1.5); } return NS; };
  S.box.insertAdjacentHTML('beforeend', `<svg class="mx-c-small-svg" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><clipPath id="mxcs-lens"><circle cx="${LX}" cy="${LY}" r="${LR}"/></clipPath>
    <g id="mxcs-web" fill="none" stroke-linecap="round" stroke-linejoin="round"><path data-k="r" stroke="${THR}" stroke-width="1.15"/><path data-k="h" stroke="${THR}" stroke-width="1"/><path data-k="a" stroke="${AUX}" stroke-width="1.4"/><path data-k="c" stroke="${AUX}" stroke-width="1.2"/><path data-k="s" stroke="${THR}" stroke-width=".85"/><path data-k="b" stroke="#fff" stroke-width="1.7" stroke-dasharray="0 4.6"/><path data-k="n" stroke="#fff" stroke-width="1.3"/></g>
    <g id="mxcs-sp"><path data-k="lg" fill="none" stroke="${SP}" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round"/><g data-k="bd"><path d="M-1 0C-1.4 -3.4 -4.4 -4.3 -6.6 -3C-8.2 -1.9 -8.8 -.7 -9 0C-8.8 .7 -8.2 1.9 -6.6 3C-4.4 4.3 -1.4 3.4 -1 0Z" fill="${SP}"/><path d="M-6.6 0H-3M-5 -1.7V1.7" stroke="#23426c" stroke-width=".7" stroke-linecap="round"/><ellipse cx="1.2" cy="0" rx="2.7" ry="1.9" fill="${SP}"/></g></g></defs>
    <g fill="#101f3a"><path d="M${F[0][0] - U * .12} -10C${F[0][0] - U * .02} ${CY - U * .6} ${F[5][0] - U * .14} ${CY - U * .1} ${F[5][0] - U * .03} ${F[5][1]}C${F[5][0] + U * .05} ${CY + U * .7} ${F[4][0] - U * .62} ${CY + U * 1.0} ${F[4][0] - U * .7} ${nar ? CY + U * 1.25 : h + 10}L${F[4][0] - U * .82} ${nar ? CY + U * 1.25 : h + 10}C${F[4][0] - U * .72} ${CY + U * .9} ${F[5][0] - U * .1} ${CY + U * .8} ${F[5][0] - U * .13} ${F[5][1]}C${F[5][0] - U * .22} ${CY - U * .1} ${F[0][0] - U * .1} ${CY - U * .5} ${F[0][0] - U * .22} -10Z"/><path d="M${F[1][0] - U * .1} -10C${F[1][0] + U * .06} ${CY - U * .7} ${F[2][0] + U * .12} ${CY - U * .4} ${F[2][0] + U * .02} ${F[2][1]}C${F[2][0] - U * .02} ${CY + U * .4} ${F[3][0] + U * .1} ${CY + U * .7} ${F[3][0] + U * .02} ${F[3][1]}L${F[4][0]} ${F[4][1]}C${F[4][0] + U * .5} ${F[4][1] + U * .1} ${F[3][0]} ${F[3][1] + U * .12} ${F[3][0] + U * .1} ${F[3][1]}C${F[3][0] + U * .24} ${CY + U * .6} ${F[2][0] + U * .08} ${CY + U * .3} ${F[2][0] + U * .12} ${F[2][1]}C${F[2][0] + U * .24} ${CY - U * .4} ${F[1][0] + U * .2} ${CY - U * .7} ${F[1][0] + U * .06} -10Z"/>
      ${[[F[0], -.9, .26], [F[5], 2.6, .3], [F[5], -2.7, .24], [F[1], -.35, .26], [F[2], -.5, .24], [F[2], .5, .22], [F[3], .5, .28]].map(([p, a, l]) => `<path transform="translate(${p[0]} ${p[1]}) rotate(${a * 57.3}) scale(${U * l})" d="M0 0C.3 -.32 .75 -.28 1 0C.7 .22 .3 .24 0 0Z"/>`).join('')}</g>
    <use href="#mxcs-web"/><use href="#mxcs-sp" data-k="sp"/>
    <g data-k="link" stroke="${THR}" stroke-width="1.4" fill="none"><circle data-k="lk"/><path data-k="lp" stroke-dasharray="3 5"/></g>
    <circle cx="${LX}" cy="${LY}" r="${LR}" fill="#1b355a"/><g clip-path="url(#mxcs-lens)"><g data-k="zoom"><use href="#mxcs-web"/><use href="#mxcs-sp" data-k="sp"/></g></g><circle cx="${LX}" cy="${LY}" r="${LR}" fill="none" stroke="${THR}" stroke-width="4"/>
    <g data-k="keys" font-family="${FONT}" font-size="${f}" font-weight="700"></g><rect x="12" y="12" height="${f + 13}" rx="4" fill="${THR}" data-k="cb"/><text x="22" y="${12 + f + 4}" font-family="${FONT}" font-size="${f}" font-weight="700" fill="#1b2f50" data-k="ct"></text></svg>`);
  const V = S.box.querySelector('svg'), q = (k) => V.querySelector(`[data-k="${k}"]`), E = {}; for (const k of ['r', 'h', 'a', 'c', 's', 'b', 'n', 'lg', 'bd', 'zoom', 'lk', 'lp', 'ct', 'cb']) E[k] = q(k); const sps = V.querySelectorAll('[data-k="sp"]');
  const put = (k, a, v) => { if (E[k]['_' + a] !== v){ E[k]['_' + a] = v; E[k].setAttribute(a, v); } }, cut = (sp, i) => { const j = Math.floor(i), P = sp.P; if (j < 0) return ''; if (j >= P.length - 1) return sp.d; const a = P[j].p, b = P[j + 1].p, k = i - j; return sp.d.slice(0, P[j].o) + `L${f1(lerp(a[0], b[0], k))} ${f1(lerp(a[1], b[1], k))}`; }, on = (sp, i) => { const j = clamp(Math.floor(i), 0, sp.P.length - 2), a = sp.P[j].p, b = sp.P[j + 1].p, k = clamp(i - j); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
  const along = (o, k) => { const s = k * o.L; let i = 1; while (i < o.c.length - 1 && o.c[i] < s) i++; const m = inv(o.c[i - 1], o.c[i], s); return { i, p:[lerp(o.pts[i - 1][0], o.pts[i][0], m), lerp(o.pts[i - 1][1], o.pts[i][1], m)] }; };
  // 足：止まっている糸をつかみ、離れすぎた足から順に持ちかえる
  const LEGS = [[11, 4], [6.5, 9], [-1.5, 9.4], [-8.5, 8], [11, -4], [6.5, -9], [-1.5, -9.4], [-8.5, -8]].map(r => ({ r, x:null, y:0, k:1 })); let pos = [0, 0], head = 0, zc = null, zz = 3.2, lift = [];
  const where = (t) => {
    if (t < T_HUB){ const o = T.find(o => t < o.t1) || T[T.length - 1], k = clamp((t - o.t0) / (o.t1 - o.t0)), a = along(o, k), p = o.pts[a.i - 1], n = o.pts[a.i]; return { p:a.p, a:Math.atan2(n[1] - p[1], n[0] - p[0]), o, k, i:a.i }; }
    if (t < T_AUX){ const i = (t - T_HUB) / (T_AUX - T_HUB) * (hubS.P.length - 1); return { p:on(hubS, i) }; }
    if (t < T_STK){ const i = (t - T_AUX) / (T_STK - T_AUX) * (aux.P.length - 1), p = on(aux, i), n = on(aux, i + .5); return { p, a:Math.atan2(n[1] - p[1], n[0] - p[0]) }; }
    if (t < T_END){ const i = stkAt(t - T_STK), p = on(stk, i); return { p, a:Math.atan2(HUB[1] - p[1], HUB[0] - p[0]) - .75 }; }
    const k = ease.inOutCubic(inv(T_END, T_END + .8, t)), p = stk.P[NS].p; return { p:[lerp(p[0], HUB[0], k), lerp(p[1], HUB[1], k)], a:PI / 2 };
  };
  let t = T_RAD + 1.4; const Z = 1.15;
  S.sim = (dt) => {
    t += dt; if (t > LOOP) t = 0; const W = where(t); if (t < T_END && t > .02){ W.p = [W.p[0] + Math.cos(head) * 8 * Z, W.p[1] + Math.sin(head) * 8 * Z]; } const v = Math.hypot(W.p[0] - pos[0], W.p[1] - pos[1]) / dt; pos = W.p; if (W.a !== undefined){ const d = Math.atan2(Math.sin(W.a - head), Math.cos(W.a - head)); head += d * (1 - Math.exp(-9 * dt)); }
    const c = Math.cos(head), s = Math.sin(head); LEGS.forEach((l, i) => { const x = pos[0] + (l.r[0] * c - l.r[1] * s) * Z, y = pos[1] + (l.r[0] * s + l.r[1] * c) * Z; if (l.x === null || v > 420){ l.x = x + Math.sin(t * 40 + i * 2) * 1.5; l.y = y + Math.cos(t * 37 + i) * 1.5; l.k = 1; return; }
      if (l.k < 1){ l.k = Math.min(1, l.k + dt / .11); l.x = lerp(l.fx, x + l.vx, ease.inOutSine(l.k)); l.y = lerp(l.fy, y + l.vy, ease.inOutSine(l.k)); } else if (Math.hypot(l.x - x, l.y - y) > 4.6 + (i % 4) * .6 && !LEGS.some((m, j) => m.k < .6 && (j % 4 === i % 4 || Math.abs(j - i) === 1))){ l.k = 0; l.fx = l.x; l.fy = l.y; const u = Math.hypot(x - l.x, y - l.y) || 1; l.vx = (x - l.x) / u * 2; l.vy = (y - l.y) / u * 2; } });
    // 拡大窓：ゆっくりの所はクモを追い、早送りの所は巣の一角に止まる
    const ts = t - T_STK, slow = ts > 1.9 && ts < 7.9, fast = t > T_RAD + 2.9 && !slow && t < T_END + .3, tg = t >= T_END + .3 ? HUB : fast ? (t < T_AUX ? HUB : at(7, .66)) : pos, zt = slow ? (nar ? 4.6 : 5) : fast ? (nar ? 2.3 : 2.5) : 3.4; if (!zc) zc = [...tg]; const k = 1 - Math.exp(-(slow ? 9 : 6) * dt); zc[0] += (tg[0] - zc[0]) * k; zc[1] += (tg[1] - zc[1]) * k; zz += (zt - zz) * (1 - Math.exp(-4 * dt));
  };
  for (let i = 0; i < 40; i++) S.sim(1 / 60);
  S.frame = () => {
    let d = '', nw = ''; for (const o of T) if (o.lay && t > o.t0){ const k = clamp((t - o.t0) / (o.t1 - o.t0)), a = along(o, k); let s = `M${f1(o.pts[0][0])} ${f1(o.pts[0][1])}`; for (let i = 1; i < a.i; i++) s += `L${f1(o.pts[i][0])} ${f1(o.pts[i][1])}`; s += `L${f1(a.p[0])} ${f1(a.p[1])}`; if (k < 1) nw = s; else d += s; } put('r', 'd', d); put('n', 'd', nw);
    put('h', 'd', t > T_HUB ? cut(hubS, inv(T_HUB, T_AUX, t) * (hubS.P.length - 1)) : '');
    const si = t > T_STK ? stkAt(t - T_STK) : -1, us = si >= 0 ? stk.P[Math.floor(si)].u : 9; let ai = t > T_AUX ? inv(T_AUX, T_STK, t) * (aux.P.length - 1) : -1, bits = '';
    if (si >= 0){ // 足場の糸は、ねばる糸が近づいた所まで、外側から外される
      const lim = us - .03; let j = aux.P.length - 1; while (j > 0 && aux.P[j].u > lim) j--; const thS = stk.P[Math.floor(si)].i; let jj = j; if (j < aux.P.length - 1){ // いまの回で、クモがまだ通っていない所は残す
        const span = aux.P.slice(j, aux.P.length); let e = j; for (let k = aux.P.length - 1; k > j; k--){ const need = TURN * N * (.955 - (aux.P[k].u + .03)) / (.955 - .27), pass = Math.ceil((need + aux.P[k].i) / N) * N - aux.P[k].i; if (thS < pass){ e = k; break; } } jj = e; }
      ai = Math.max(0, jj); if (us < .3 && t > T_END - .6) ai = -1; for (let k = Math.ceil(ai / 4) * 4; k < aux.P.length; k += 4){ const p = aux.P[k].p, u = Math.atan2(p[1] - HUB[1], p[0] - HUB[0]); bits += `M${f1(p[0] - Math.cos(u) * 1.1)} ${f1(p[1] - Math.sin(u) * 1.1)}l${f1(Math.cos(u) * 2.2)} ${f1(Math.sin(u) * 2.2)}`; } }
    put('a', 'd', ai >= 0 ? cut(aux, ai) : ''); put('c', 'd', bits); const sd = si >= 0 ? cut(stk, si) : ''; put('s', 'd', sd); put('b', 'd', sd);
    const c = Math.cos(head), s = Math.sin(head); let lg = ''; LEGS.forEach((l, i) => { const dx = l.x - pos[0], dy = l.y - pos[1], x = (dx * c + dy * s) / Z, y = (-dx * s + dy * c) / Z, sd = i < 4 ? 1 : -1, r = i % 4, hx = 2.6 - r * .95, hy = 1.3 * sd, up = l.k < 1 ? Math.sin(PI * l.k) * 1.6 : 0, k = MX.ik2(hx, hy, x, y - up * sd, 6.6, 7, (r < 2 ? 1 : -1) * sd); lg += `M${f1(hx)} ${f1(hy)}L${f1(k.ax)} ${f1(k.ay)}L${f1(k.x)} ${f1(k.y)}`; });
    E.lg.setAttribute('d', lg); const tr = `translate(${f1(pos[0])} ${f1(pos[1])}) rotate(${f1(head * 57.2958)}) scale(`; sps[0].setAttribute('transform', tr + (nar ? 1.35 : 1.7) + ')'); sps[1].setAttribute('transform', tr + Z + ')'); E.zoom.setAttribute('transform', `translate(${f1(LX - zc[0] * zz)} ${f1(LY - zc[1] * zz)}) scale(${zz.toFixed(3)})`);
    const rr = LR / zz, an = Math.atan2(LY - zc[1], LX - zc[0]); E.lk.setAttribute('cx', f1(zc[0])); E.lk.setAttribute('cy', f1(zc[1])); E.lk.setAttribute('r', f1(rr)); E.lp.setAttribute('d', `M${f1(zc[0] + Math.cos(an) * rr)} ${f1(zc[1] + Math.sin(an) * rr)}L${f1(LX - Math.cos(an) * LR)} ${f1(LY - Math.sin(an) * LR)}`);
    const ts = t - T_STK, tx = t < T_RAD ? '1　枠を張る' : t < T_HUB ? '2　縦糸：すき間の広い所へ足していく' : t < T_AUX ? '3　中心を固める' : t < T_STK ? '3　足場の糸：中から外へ、広い間で' : t > T_END ? 'できあがり。中心で待つ' : ts > 2.2 && ts < 7.6 ? '4　足場を外しながら、ねばる糸を張る' : '4　ねばる糸：外から中へ、細かく'; if (E.ct.textContent !== tx){ E.ct.textContent = tx; E.cb.setAttribute('width', Math.ceil(E.ct.getComputedTextLength() || tx.length * f) + 20); }
  };
}
items.web = (el) => MX.view2(el, web, { cls:'mx-c-small-web', bg:'#23426c', still:11.2, label:'クモが巣を張る順番。白い縦糸の上に黄色い足場の糸を張り、外側から白いねばる糸に張りかえていく。丸い窓が手もとを拡大する' });

/* ---- ヤスデ：足の波（木のおもちゃ） ---- */
// 2点を結ぶ棒を、まとめて描く（3D）。1本ずつ色を変えられる
function sticks(S, n, r0, r1, mat){
  const { T } = S, m = new T.InstancedMesh(new T.CylinderGeometry(r1, r0, 1, 10), mat, n), a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), s = new T.Vector3(), M = new T.Matrix4(); m.castShadow = true; m.frustumCulled = false; S.scene.add(m);
  return { m, set(i, A, B, k = 1){ a.set(...A); b.set(...B); d.subVectors(b, a); const L = d.length() || 1e-6; q.setFromUnitVectors(up, d.divideScalar(L)); a.add(b).multiplyScalar(.5); s.set(k, L, k); M.compose(a, q, s); m.setMatrixAt(i, M); }, color(i, c){ m.setColorAt(i, c); }, done(){ m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } };
}
function milli(S){
  const { T, w, h } = S, nar = w < 600, N = 31, GAP = .165, WAVE = 2.93, TT = 1.7, DUTY = .62, STR = .58, V = STR / TT, C0 = new T.Color(0xf0d9ab), C1 = new T.Color(0xe8412a), cc = new T.Color(), PER = 7.2;
  // 木目：細長い筋
  const wood = (base, dark, seed) => { const c = sheet(256, 128, 1, g => { g.fillStyle = base; g.fillRect(0, 0, 256, 128); const R = rng(seed); for (let i = 0; i < 90; i++){ g.strokeStyle = dark; g.globalAlpha = .05 + R() * .16; g.lineWidth = .6 + R() * 2.2; const y = R() * 128, k = R() * 6; g.beginPath(); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x / 256 * TAU + k) * 3); g.stroke(); } }), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const walnut = new T.MeshStandardMaterial({ map:wood('#6b4028', '#2c150a', 3), roughness:.42 }), cherry = new T.MeshStandardMaterial({ map:wood('#a5603a', '#5a2a14', 7), roughness:.42 }), maple = new T.MeshStandardMaterial({ color:0xffffff, roughness:.5 }), blue = new T.MeshStandardMaterial({ map:wood('#4d7380', '#1f3b45', 9), roughness:.6 });
  // 地面：しっくいの板に、ものさしの目盛り
  const gt = new T.CanvasTexture(sheet(1024, 512, 1, g => { g.fillStyle = '#c9c6ad'; g.fillRect(0, 0, 1024, 512); grain(g, 1024, 512, .06); g.strokeStyle = '#7f836a'; for (let i = 0; i < 40; i++){ const x = (i + .5) * 25.6, L = i % 10 === 0 ? 512 : i % 5 === 0 ? 46 : 26; g.lineWidth = i % 10 ? 2 : 1.6; g.globalAlpha = i % 10 ? 1 : .7; g.beginPath(); if (i % 10){ g.moveTo(x, 512); g.lineTo(x, 512 - L); } else { g.moveTo(x, 0); g.lineTo(x, 512); } g.stroke(); } })); gt.colorSpace = T.SRGBColorSpace; gt.wrapS = gt.wrapT = T.RepeatWrapping; gt.anisotropy = 8; gt.repeat.set(24 / 3.2, 12 / 3.2);
  const ground = new T.Mesh(new T.PlaneGeometry(24, 12), new T.MeshStandardMaterial({ map:gt, roughness:.95 })); ground.rotation.x = -PI / 2; ground.receiveShadow = true; S.scene.add(ground); S.scene.fog = new T.Fog(0xd3d4c2, nar ? 9 : 7.5, nar ? 18 : 14);
  // 乗りこえる木の丘：体も足も、同じ式の高さを使う
  const bump = (x) => { const d = mod(x, PER) - PER / 2, k = Math.abs(d) / .95; return k < 1 ? .46 * (Math.cos(k * PI) * .5 + .5) ** .8 : 0; }, side = (x) => .34 * Math.sin(x * .95);
  const hills = [0, 1, 2].map(() => { const s = new T.Shape(); s.moveTo(-.95, 0); for (let i = 0; i <= 40; i++){ const x = -.95 + 1.9 * i / 40; s.lineTo(x, bump(x + PER / 2)); } s.lineTo(.95, 0); const m = S.add(new T.ExtrudeGeometry(s, { depth:2.1, bevelEnabled:true, bevelSize:.02, bevelThickness:.02, bevelSegments:2, curveSegments:2 }), blue); m.geometry.translate(0, 0, -1.05); return m; });
  // 節：丸みのある輪。色を1つおきに変える
  const prof = [[0, -.082], [.13, -.082], [.172, -.062], [.186, -.02], [.186, .02], [.172, .062], [.13, .082], [0, .082]].map(p => new T.Vector2(...p)), ring = new T.LatheGeometry(prof, 36); ring.rotateX(PI / 2);
  const segs = [...Array(N)].map((_, i) => S.add(ring, i % 2 ? walnut : cherry)), head = S.group(), nose = S.add(new T.SphereGeometry(.17, 32, 20), walnut, head); nose.scale.set(1.02, .92, .82); { const e = new T.SphereGeometry(.026, 12, 10); for (const s of [-1, 1]) S.add(e, S.mat(0xf0d9ab, .3), head).position.set(s * .115, .07, .098); } const tail = S.add(new T.SphereGeometry(.13, 24, 16), walnut); tail.scale.set(1, .9, 1.25);
  const feel = [-1, 1].map(s => { const c = new T.CatmullRomCurve3([[.05, .02, .1], [.13, .06, .24], [.2, .0, .36], [.21, -.1, .44]].map(p => new T.Vector3(p[0] * s, p[1], p[2]))), m = S.add(new T.TubeGeometry(c, 20, .02, 8), S.mat(0xf0d9ab, .45), head); S.add(new T.SphereGeometry(.034, 12, 10), S.mat(0xf0d9ab, .45), head).position.set(.21 * s, -.1, .44); return m; });
  const up = sticks(S, N * 2, .022, .027, maple), low = sticks(S, N * 2, .02, .024, maple), balls = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), maple, N * 4); balls.castShadow = true; balls.frustumCulled = false; S.scene.add(balls); const M4 = new T.Matrix4();
  const spot = (x, o = 0) => { const e = .02, dz = (side(x + e) - side(x - e)) / 2 / e, L = Math.hypot(1, dz); return [x - dz / L * o, bump(x), side(x) + o / L]; }, lift = (x) => (bump(x - .16) + bump(x) * 2 + bump(x + .16)) / 4 + .285, sm = (a) => ease.inOutSine(clamp(a));
  let X0 = 0, tt = 2.35, raised = 0; S.sim = (dt) => { tt += dt; };
  const V3 = new T.Vector3(), V4 = new T.Vector3(), place = (o, x) => { const a = [x - X0, lift(x), side(x)], b = [x + .05 - X0, lift(x + .05), side(x + .05)]; o.position.set(...a); V3.set(...b); o.lookAt(V3); };
  S.frame = () => {
    const lead = V * tt; X0 = lead - (N - 1) * GAP / 2; gt.offset.x = mod(X0 / 3.2, 1); hills.forEach((m, i) => { m.position.x = (Math.floor(X0 / PER) + i - .5) * PER - X0; });
    for (let n = 0; n < N; n++){
      const x = lead - n * GAP; place(segs[n], x); segs[n].scale.setScalar(n === 0 ? .86 : n > N - 4 ? 1 - (n - N + 4) * .07 : 1);
      // 足：尾のほうが先に上がり、上がる番が頭へ伝わる。着いた足は、着いた点から動かない
      for (let s = 0; s < 2; s++){ const i = n * 2 + s, o = s ? 1 : -1, front = n < 3; let F, u = 0;
        const c = tt / TT + WAVE * n / (N - 4) + s * .02, k = Math.floor(c), p = c - k, land = (q) => V * ((q - WAVE * n / (N - 4) - s * .02) * TT) - n * GAP + DUTY * STR / 2;
        if (front){ const q = x + .16 + n * .02, g = spot(q, o * .3); F = [g[0], g[1] + .13 + Math.sin(tt * 2.2 + n * .7 + s) * .018, g[2]]; }
        else if (p < DUTY) F = spot(land(k), o * .43); else { const v = (p - DUTY) / (1 - DUTY), a = land(k), b = land(k + 1), e = sm(v); u = Math.sin(PI * v); F = spot(lerp(a, b, e), o * (.43 + .1 * u)); F[1] += .27 * u; }
        const y = lift(x), dz = side(x + .02) - side(x - .02), L = Math.hypot(.04, dz), nx = -dz / L * o, nz = .04 / L * o, H = [x - X0 + nx * .12, y - .09, side(x) + nz * .12]; F[0] -= X0; F[1] += .03;
        const K = [lerp(H[0], F[0], .5) + nx * .1, Math.max(H[1], F[1]) + .1 + u * .03, lerp(H[2], F[2], .5) + nz * .1]; up.set(i, H, K); low.set(i, K, F); cc.copy(C0).lerp(C1, smooth(.05, .4, u)); up.color(i, cc); low.color(i, cc);
        const r1 = .028, r2 = .036 + u * .012; M4.makeScale(r1, r1, r1).setPosition(...K); balls.setMatrixAt(i * 2, M4); M4.makeScale(r2, r2, r2).setPosition(...F); balls.setMatrixAt(i * 2 + 1, M4); balls.setColorAt(i * 2, cc); balls.setColorAt(i * 2 + 1, cc); } }
    up.done(); low.done(); balls.instanceMatrix.needsUpdate = true; balls.instanceColor.needsUpdate = true; place(head, lead + .17); head.rotateY(noise(tt * .5) * .3); feel.forEach((m, i) => { m.rotation.x = noise(tt * 1.4 + i * 7) * .18; }); place(tail, lead - (N - .4) * GAP);
  };
  S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); say(c, nar ? '赤い足の山が、尾から頭へ走る' : '赤い足の山が、尾から頭へ、体の約3倍の速さで走る', '#fbf8ee', '#3a2417', 12, 12, nar ? 12 : 13); c.restore(); };
}
items.milli = (el) => { const nar = el.clientWidth < 600; return MX.view3(el, milli, { cls:'mx-c-small-milli', bg:'#d3d4c2', cam:nar ? [5.5, 3.9, 1.75] : [2.5, 3.1, 4.15], target:nar ? [.1, -.05, .05] : [.12, .08, .05], fov:nar ? 36 : 30, fit:nar ? .7 : 1.9, env:.34, sun:3, sunAt:[-3.5, 6, 3.2], shadow:4.2, still:1.6, label:'木のおもちゃのヤスデが丘をこえて歩く。上がった足が赤くなり、その山が尾から頭へ次々と走る' }); };

/* ---- てんとう虫：たたんだ羽を開く・しまう ---- */
function lady(S){
  const { T, w, h } = S, nar = w < 600, G = S.group(), L = 2.75, NU = 44, NV = 12, FS = nar ? 12 : 13; G.rotation.y = nar ? -.86 : -.42;
  // さや羽：半分のドームを、厚みのある殻にする
  const EL = [.98, .92, 1.2], dome = (u, v, k) => { const a = u * PI, b = lerp(.012, 1.62, v), r = Math.sin(a) ** .82; return [Math.sin(b) * r * EL[0] * k, Math.cos(b) * r * EL[1] * k, -Math.cos(a) * EL[2] * (.98 + .02 * k)]; };
  const shellG = (() => { const P = [], UV = [], I = [], nu = 40, nv = 22, at = (s, i, j) => s * (nu + 1) * (nv + 1) + i * (nv + 1) + j; for (const k of [1, .955]) for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++){ P.push(...dome(lerp(.015, .985, i / nu), j / nv, k)); UV.push(i / nu, j / nv); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++){ I.push(at(0, i, j), at(0, i, j + 1), at(0, i + 1, j), at(0, i, j + 1), at(0, i + 1, j + 1), at(0, i + 1, j)); } const n0 = I.length; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) I.push(at(1, i, j), at(1, i + 1, j), at(1, i, j + 1), at(1, i, j + 1), at(1, i + 1, j), at(1, i + 1, j + 1)); const q = (a, b, c, d) => I.push(a, b, c, b, d, c); for (let i = 0; i < nu; i++){ q(at(0, i, nv), at(1, i, nv), at(0, i + 1, nv), at(1, i + 1, nv)); q(at(0, i, 0), at(0, i + 1, 0), at(1, i, 0), at(1, i + 1, 0)); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.addGroup(0, n0, 0); g.addGroup(n0, I.length - n0, 1); g.computeVertexNormals(); return g; })();
  const spot = new T.CanvasTexture(sheet(512, 256, 1, g => { g.fillStyle = '#c3200f'; g.fillRect(0, 0, 512, 256); const R = rng(4); for (let i = 0; i < 900; i++){ g.fillStyle = `rgba(90,8,0,${R() * .09})`; g.beginPath(); g.arc(R() * 512, R() * 256, 1 + R() * 3, 0, TAU); g.fill(); } g.fillStyle = '#17110f'; for (const [x, y, a, b] of [[62, 0, 34, 46], [178, 118, 40, 40], [308, 58, 40, 44], [352, 176, 34, 32]]){ g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); } })); spot.colorSpace = T.SRGBColorSpace; spot.anisotropy = 4;
  const red = new T.MeshPhysicalMaterial({ map:spot, roughness:.34, clearcoat:1, clearcoatRoughness:.12, side:T.DoubleSide }), clear = new T.MeshPhysicalMaterial({ color:0xdfeee9, roughness:.05, metalness:0, transparent:true, opacity:.2, clearcoat:1, clearcoatRoughness:.04, side:T.DoubleSide, forceSinglePass:true, depthWrite:false, specularIntensity:1 });
  const black = S.mat(0x1b1614, .38), black2 = S.mat(0x2a211d, .55), cream = S.mat(0xf1e6cc, .5);
  const HX = .3, HY = .42, HZ = -.86, elytra = [1, -1].map(s => { const p = S.group(G); p.scale.x = s; const q = S.group(p); q.position.set(HX, HY, HZ); const m = S.add(shellG, s > 0 ? [clear, clear] : [red, S.mat(0x5e1c12, .5, 0, { side:2 })], q); m.position.set(-HX, -HY, -HZ); if (s > 0){ m.castShadow = false; m.renderOrder = 5; } return q; });
  // 体：腹・胸・頭。腹は節があり、上下に動く
  const belly = S.group(G); belly.position.set(0, .24, -.6); { const pr = []; for (let i = 0; i <= 60; i++){ const t = i / 60, r = Math.sin(PI * clamp(.06 + t * .94)) ** .55 * (1 - .045 * Math.abs(Math.sin(t * PI * 6)) ** .5); pr.push(new T.Vector2(Math.max(.002, r * .8), t * 1.72)); } const g = new T.LatheGeometry(pr, 40); g.rotateX(PI / 2); g.scale(1, .3, 1); S.add(g, black2, belly); }
  const thorax = S.add(new T.SphereGeometry(.62, 40, 24), black, G); thorax.scale.set(1.12, .62, .55); thorax.position.set(0, .36, -1.02); for (const s of [-1, 1]){ const e = S.add(new T.SphereGeometry(.2, 20, 14), cream, G); e.scale.set(.75, .72, .8); e.position.set(s * .5, .43, -1.12); }
  const head = S.group(G); head.position.set(0, .27, -1.33); { const a = S.add(new T.SphereGeometry(.31, 30, 20), black, head); a.scale.set(1.1, .75, .8); for (const s of [-1, 1]){ const e = S.add(new T.SphereGeometry(.07, 16, 12), cream, head); e.position.set(s * .17, .13, -.15); const c = new T.CatmullRomCurve3([[.2, .02, -.18], [.36, .08, -.34], [.5, .06, -.4]].map(p => new T.Vector3(p[0] * s, p[1], p[2]))); S.add(new T.TubeGeometry(c, 12, .022, 8), black, head); S.add(new T.SphereGeometry(.045, 12, 10), black, head).position.set(.5 * s, .06, -.4); } }
  const legs = [[-.9, -.72, -1.1], [-.35, -.05, -.02], [.2, .62, .85]].flatMap(([z0, z1, z2]) => [-1, 1].map(s => { const g = S.group(G); g.position.set(s * .5, .16, z0); const c = new T.CatmullRomCurve3([[0, 0, 0], [.42 * s, .13, (z1 - z0) * .5], [.62 * s, -.02, (z1 - z0) * .85], [.74 * s, -.14, z2 - z0]].map(p => new T.Vector3(...p))); S.add(new T.TubeGeometry(c, 22, .042, 8), black, g); return { g, s }; }));
  // うすい羽：平らな1枚を、折り目の式で曲げる
  const film = new T.CanvasTexture(sheet(1024, 512, 1, g => { g.fillStyle = 'rgba(226,170,92,.42)'; g.fillRect(0, 0, 1024, 512); const v = (P, a, c = '#7a3b12') => { g.strokeStyle = c; g.lineCap = 'round'; for (let i = 0; i < P.length - 1; i++){ g.lineWidth = lerp(a, a * .35, i / P.length); const p = P[i], q = P[i + 1]; g.beginPath(); g.moveTo(p[0] * 1024, p[1] * 512); g.lineTo(q[0] * 1024, q[1] * 512); g.stroke(); } }, cv = (a, b, c, d) => [...Array(25)].map((_, i) => { const t = i / 24, u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]; });
    v(cv([0, .1], [.2, .02], [.6, .03], [.92, .05]), 26, '#c4511a'); v(cv([0, .22], [.2, .14], [.36, .14], [.56, .1]), 20, '#c4511a'); v(cv([0, .3], [.16, .34], [.34, .36], [.62, .5]), 12); v(cv([.02, .4], [.14, .5], [.28, .6], [.44, .86]), 10); v(cv([.02, .5], [.08, .66], [.14, .8], [.22, .95]), 8); v(cv([.5, .12], [.66, .2], [.8, .36], [.93, .62]), 9); v(cv([.6, .5], [.68, .6], [.74, .7], [.78, .86]), 6); v(cv([.34, .16], [.36, .24], [.35, .3], [.34, .37]), 7);
    g.strokeStyle = 'rgba(255,240,205,.85)'; g.lineWidth = 5; g.setLineDash([14, 12]); g.beginPath(); g.moveTo(.47 * 1024, 0); g.lineTo(.53 * 1024, 512); g.moveTo(.76 * 1024, 0); g.lineTo(.72 * 1024, 512); g.stroke(); })); film.colorSpace = T.SRGBColorSpace; film.anisotropy = 8;
  const wm = new T.MeshPhysicalMaterial({ map:film, transparent:true, forceSinglePass:true, side:T.DoubleSide, roughness:.22, clearcoat:.6, depthWrite:false, iridescence:.7, iridescenceIOR:1.5 });
  const flat = []; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++){ const u = i / NU, v = j / NV, W = .16 + .8 * Math.sin(PI * clamp(.04 + u * .9)) ** .7 * (u > .8 ? Math.sqrt(1 - ((u - .8) / .2) ** 2 * .96) : 1), ld = -.13 * Math.sin(PI * u) + (u > .8 ? .34 * ((u - .8) / .2) ** 2.4 : 0); flat.push([u * L * (1 - .03 * v * v * u), ld + v * W]); }
  const wings = [1, -1].map(s => { const p = S.group(G); p.scale.x = s; const q = S.group(p); q.position.set(.4, .5, -.56); q.rotation.order = 'YXZ'; const g = new T.BufferGeometry(), a = new Float32Array(flat.length * 3), uv = [], I = []; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) uv.push(i / NU, 1 - j / NV); for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++){ const k = i * (NV + 1) + j; I.push(k, k + 1, k + NV + 1, k + 1, k + NV + 2, k + NV + 1); } g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(I); const m = S.add(g, wm, q); m.frustumCulled = false; m.renderOrder = 3; m.castShadow = true; return { q, g, a, s }; });
  // 幅 b の帯で、角度 f だけ曲げる。d は折り目からの距離、y は面からの高さ
  const fold = (d, y, f, b) => { if (d <= 0 || Math.abs(f) < 1e-4) return [d, y]; const r = b / f, a = f * Math.min(1, d / b), e = Math.max(0, d - b); return [r * Math.sin(a) + e * Math.cos(a) - y * Math.sin(a), r * (1 - Math.cos(a)) + e * Math.sin(a) + y * Math.cos(a)]; };
  const n1 = [.994, -.11], n2 = [.997, .08], P1 = .45 * L, P2 = .74 * L;
  function bend(W, f1, f2, arch, tip, p1){
    const a = W.a; for (let i = 0; i < flat.length; i++){ let [x, z] = flat[i], y = arch * Math.sin(PI * clamp((z + .15) / 1.1)) * .5; { const d = (x - P2) * n2[0] + z * n2[1], q = fold(d, y, f2, .13); x += (q[0] - d) * n2[0]; z += (q[0] - d) * n2[1]; y = q[1]; } { const d = (x - p1) * n1[0] + z * n1[1], q = fold(d, y, f1, .2); x += (q[0] - d) * n1[0]; z += (q[0] - d) * n1[1]; y = q[1]; } y += tip * (x / L) * Math.abs(x / L); a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; }
    W.g.attributes.position.needsUpdate = true; W.g.computeVertexNormals();
  }
  const LOOP = 13, op = new Spring(0, 1.5, .42), s1 = new Spring(PI * .985, 2.1, .3), s2 = new Spring(PI * .97, 2.6, .28), yaw = new Spring(1, 1.4, .75), hop = new Spring(0, .9, .7); let t = 11.4, fl = 0, tipv = 0, prev = 0, tuck = 0, bel = 0, gap = 0;
  S.sim = (dt) => {
    t += dt; if (t > LOOP) t -= LOOP; const fly = t > 4.1 && t < 6.9;
    op.to = t > .8 && t < 7.7 ? 1 : 0; op.z = op.to ? .42 : .9; op.step(dt); op.x = Math.max(op.x, 0);
    yaw.to = t > 1.75 && t < 7.1 ? 0 : 1; yaw.step(dt); hop.to = fly ? 1 : 0; hop.step(dt);
    // しまう：さや羽を閉じてから、腹の4回の上げ下げで、少しずつ引きこむ
    const k = t > 8.3 && t < 11.7 ? (t - 8.3) / .8 : t < 8.3 ? 0 : 4, n = Math.min(4, Math.floor(k)), m = k >= 4 ? 0 : k - n, st = Math.min(1, (n + smooth(.3, .75, m)) / 4); bel = k > 0 && k < 4 ? Math.sin(PI * m) ** 1.4 : 0;
    gap = MX.damp(gap, t > 7.7 && t < 11.75 ? 1 : 0, 7, dt); if (t > 7.6 || t < 2.35){ const q = t < 2.35 ? 1 : st; s1.x = PI * .985; s1.v = 0; s2.x = PI * .97 * smooth(.76, 1, q); s2.v = 0; if (t > 7.6 && t < 8.3) s1.x = 0; if (t < 2.35 && t > 1.75){ s1.x -= smooth(1.75, 2.35, t) * .55; } tuck = q; } else { s1.to = 0; s1.step(dt); if (t > 2.5){ s2.to = 0; s2.step(dt); } tuck = 0; }
    const f0 = fl; fl = Math.sin((t - 4.1) * TAU * 2.1) * smooth(4.1, 4.5, t) * smooth(7.0, 6.6, t); tipv = MX.damp(tipv, -(fl - f0) / dt * .035, 14, dt);
  };
  const FOV = S.cam.fov; let zoom = .72;
  S.frame = (dt) => {
    const o = op.x, y = clamp(yaw.x, -.2, 1.15);
    elytra.forEach(q => { q.rotation.set(-.62 * o - fl * .06 - gap * .33, .98 * o + gap * .05, -.34 * o, 'YXZ'); });
    wings.forEach((W, i) => { const a = lerp(.1, 1, y); W.q.rotation.set(lerp(.04, .0, y), -a * PI / 2 * .985, lerp(.13 + fl * .62, 0, y), 'YXZ'); W.q.position.set(.42 + y * .1, .47 - y * .13 + bel * .05 + gap * .06, -.56 - tuck * .08); W.q.children[0].rotation.x = -y * .33; bend(W, Math.max(-.35, s1.x), Math.max(-.3, s2.x) * -1, .16 * (1 - y), tipv * (1 - y), tuck > 0 && tuck < 1 ? lerp(1.02 * L, P1, tuck) : P1); });
    belly.rotation.x = -.13 * bel - .1 * o; G.position.y = hop.x * .3 + (hop.x > .05 ? noise(t * 1.6) * .05 : 0); G.rotation.x = -hop.x * .16; legs.forEach((l, i) => { l.g.rotation.z = -l.s * hop.x * .5; }); head.rotation.x = noise(t * .8) * .08; zoom = MX.damp(zoom, t > .9 && t < 7.6 ? 1 : .72, 2.6, dt); S.cam.fov = FOV * zoom; S.cam.updateProjectionMatrix();
  };
  for (let i = 0; i < 30; i++) S.sim(1 / 60);
  S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); const tx = t < .8 || t > 11.6 ? '透明なさやの下に、羽がたたまれている' : t < 1.85 ? 'かたいさや羽が、先に開く' : t < 4.1 ? (nar ? 'すじのばねで開く（本物は0.1秒）' : '羽のすじがばねになり、いっきに開く（本物は0.1秒）') : t < 7 ? 'うすい羽だけで、羽ばたく' : t < 8.3 ? '先に、さや羽を閉じる' : '腹を上下させて、羽を引きこむ'; say(c, tx, '#fdf7e8', '#2b1a14', 12, 12, FS); c.restore(); };
}
items.lady = (el) => { const nar = el.clientWidth < 600; return MX.view3(el, lady, { cls:'mx-c-small-lady', bg:'#8dac98', cam:nar ? [0, 6.6, 6.2] : [.6, 4.1, 6.3], target:nar ? [.2, .5, .1] : [0, .6, .22], fov:nar ? 47 : 31.5, fit:nar ? .8 : 1.9, floor:.26, env:.55, sun:2.6, sunAt:[-3.5, 7, 2.5], shadow:4, still:4.25, label:'てんとう虫。片方のさや羽は透明で、下にたたまれた羽が見える。さや羽が開くと、うすい羽が折り目からばねで開く' }); };

/* ---- カタツムリ：ガラスごしに見た足の裏の波 ---- */
const SN = { lam:.17, f:.32, hop:.15, T:1.25, curve:.2 };   // 長さは、足の裏の全長を 1 とする
const snS = (q) => { const n = Math.floor(q), u = (q - n) / SN.f, a = .2, N = 1 / (1 - a); return n + (u >= 1 ? 1 : u < a ? .5 * u * u / a * N : u < 1 - a ? (u - a / 2) * N : 1 - .5 * (1 - u) * (1 - u) / a * N); };
const SNAIL = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return vn(p) * .5 + vn(p * 2.1 + 7.) * .3 + vn(p * 4.3 + 3.) * .2; }
float stair(float q){ float n = floor(q), u = (q - n) / FR, N = 1.25; return n + (u >= 1. ? 1. : u < .2 ? 2.5 * u * u * N : u < .8 ? (u - .1) * N : 1. - 2.5 * (1. - u) * (1. - u) * N); }
float halfW(float a){ float t = clamp(a, 0., 1.); return .128 * pow(smoothstep(-.02, .52, t), .75) * sqrt(max(0., 1. - pow(max(0., (t - .8) / .2), 2.3))); }
float cap(vec2 p, vec2 a, vec2 b, float r, float r2){ vec2 d = b - a; float k = clamp(dot(p - a, d) / dot(d, d), 0., 1.); return length(p - a - d * k) - mix(r, r2, k); }
void mainImage(out vec4 o, in vec2 p){
  vec2 q = NAR > .5 ? vec2(p.y - ORG.y, ORG.x - p.x) : p - ORG; q /= LEN; float a = q.x + .5, b = q.y, tm = uT + 3.;
  // ガラスの向こう：ぼけた葉と空
  vec3 c = texture2D(BG, vec2((a + tm * VEL) * .5, b * .9 + .5)).rgb;
  // からと体の、ぼけた影
  vec2 sq = (q - vec2(-.05, .035)) / .66 + .5; if (sq.x > 0. && sq.x < 1. && sq.y > 0. && sq.y < 1.){ vec4 sh = texture2D(SHELL, sq); c = mix(c, sh.rgb, sh.a); }
  float W = halfW(a) * (1. + .018 * sin(a * 70. + sin(tm * .7) * 2.) * smoothstep(.95, .6, a)), body = smoothstep(.055, -.012, abs(b) - W * 1.02 - .008) * smoothstep(-.03, .05, a) * smoothstep(1.06, .98, a); c = mix(c, vec3(.34, .29, .23), body * .85);
  // 頭の触角（上の2本は奥でぼける）
  float wv = sin(tm * .8) * .02; float t1 = cap(q, vec2(.46, .05), vec2(.60, .112 + wv), .017, .008), t2 = cap(q, vec2(.46, -.05), vec2(.61, -.106 + wv * .6), .017, .008), t3 = cap(q, vec2(.47, .025), vec2(.53, .05 - wv * .5), .013, .009), t4 = cap(q, vec2(.47, -.025), vec2(.535, -.047 - wv * .4), .013, .009);
  c = mix(c, vec3(.50, .41, .30), smoothstep(.009, -.007, min(t1, t2)) * .9); float ey = min(length(q - vec2(.60, .112 + wv)), length(q - vec2(.61, -.106 + wv * .6))); c = mix(c, vec3(.10, .08, .07), smoothstep(.012, .004, ey) * .85); c = mix(c, vec3(.55, .47, .37), smoothstep(.006, -.003, min(t3, t4)));
  // 通ったあとの、ねばり気のあるぬれた道
  float g = a + tm * VEL, tr = smoothstep(.10, .085, abs(b + .006 * sin(g * 14.))) * smoothstep(.30, .1, a); float st = vn(vec2(g * 26., b * 170.)); c = mix(c, mix(c, vec3(.78, .83, .74), .28) + .12 * smoothstep(.62, .95, st), tr * .75); c += tr * smoothstep(.012, .0, abs(abs(b) - .088)) * .16;
  // 足の裏
  float e = abs(b) - W, foot = smoothstep(.004, -.002, e) * step(0., a) * step(a, 1.);
  if (foot > 0.){
    float K = HOP / LAM, x = a, lo = (x - HOP * 1.2) / (1. - K), hi = (x + HOP * 1.2) / (1. - K), cb = CURVE * b * b / .0164;
    for (int i = 0; i < 13; i++){ float m = .5 * (lo + hi), Q = tm / PER - m / LAM - cb, F = m + HOP * (stair(Q) - tm / PER); if (F < x) lo = m; else hi = m; }
    float X = .5 * (lo + hi), ph = fract(tm / PER - X / LAM - cb), mv = smoothstep(0., .07, ph) * smoothstep(FR, FR - .07, ph), v = b / max(W, .01), rim = smoothstep(.74, .95, abs(v)); mv *= (1. - rim) * smoothstep(.0, .1, a) * smoothstep(1., .93, a);
    vec2 m = vec2(X, b); float cell = vn(m * vec2(95., 80.)), fine = vn(m * vec2(330., 290.)), big = fb(m * vec2(11., 14.) + 2.);
    vec3 sk = mix(vec3(.80, .70, .55), vec3(.93, .86, .73), big); sk *= .86 + .2 * cell; sk -= .10 * smoothstep(.62, .9, fine); sk = mix(sk, vec3(.62, .54, .43) * (.8 + .4 * vn(m * vec2(60., 200.))), rim * .75);
    float line = smoothstep(.0035, .0, abs(b + .004 * sin(X * 30.))); sk *= 1. - .14 * line;
    vec3 up = vec3(.33, .25, .20) * (.75 + .5 * cell); c = mix(sk, up, mv * .88);
    float hl = smoothstep(.06, .0, abs(ph - FR - .045)) * (1. - rim) * smoothstep(.02, .1, a); c += hl * .17 * (.5 + fine); c *= 1. - .22 * smoothstep(.10, .0, abs(ph - .985)) * (1. - rim);
    float wet = smoothstep(.55, .9, fb(vec2(a * 9., b * 22.) + 30.)) * (1. - mv); c += wet * .14; c *= .82 + .22 * smoothstep(-1., .6, v); c = mix(c, c * .55, smoothstep(-.012, .0, e)); }
  c += smoothstep(.0045, .0, abs(e - .002)) * step(.01, a) * step(a, .995) * .2;
  // ガラスの面の映りこみ
  float gl = smoothstep(.02, .0, abs(fract((p.x * .6 + p.y) / LEN * .55 + .2) - .5) - .035); c += gl * .035; c *= 1.02 - .22 * dot((p / uRes - .5), (p / uRes - .5));
  o = vec4(pow(clamp(c, 0., 1.), vec3(.96)), 1.);
}`;
function snail(S, w, h){
  const nar = w < 600, GH = nar ? 128 : 124, VH = h - GH, LEN = nar ? VH * .78 : w * .74, ox = nar ? w * .5 : w * .47, oy = VH * (nar ? .56 : .53), d = Math.min(2, devicePixelRatio || 1), cv = document.createElement('canvas'), g = cv.getContext('2d'), H = SN.hop * SN.lam, FS = nar ? 12 : 13, INK = '#26352a', RED = '#d8371f'; cv.width = w * d; cv.height = h * d; cv.style.zIndex = 1; S.box.append(cv);
  // 足の裏の点（X, b）が、いま画面のどこにあるか。シェーダーと同じ式
  const pos = (X, b, tm) => { const q = tm / SN.T - X / SN.lam - SN.curve * b * b / .0164; return [X + H * (snS(q) - tm / SN.T), mod(q, 1) < SN.f]; }, scr = (a, b) => nar ? [ox + b * LEN, oy - (a - .5) * LEN] : [ox + (a - .5) * LEN, oy - b * LEN];
  const R = rng(6), dots = [...Array(26)].map(() => [.12 + R() * 1.02, (R() - .5) * .17]), ME = [.78, -.03], V = H / SN.T; let last = -1;
  const draw = (t) => {
    const tm = t + 3; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    // ガラスに刻んだ目盛り：動かない地面のしるし
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.fillStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.6; const sh = tm * V, st = .034; g.beginPath(); for (let i = Math.floor((sh - .3) / st); i * st < sh + 1.4; i++){ const a = i * st - sh, big = mod(i, 5) === 0, s0 = scr(a, nar ? .235 : -.185), l = big ? 13 : 7; if (nar){ if (s0[1] > VH) continue; g.moveTo(s0[0], s0[1]); g.lineTo(s0[0] + l, s0[1]); } else { g.moveTo(s0[0], s0[1]); g.lineTo(s0[0], s0[1] + l); } } g.stroke();
    // 白い粉の粒と、目で追う赤い1点
    for (const [X, b] of dots){ const [a] = pos(X, b, tm); if (a < .05 || a > .95 || Math.abs(b) > .108 * smooth(-.02, .52, a) ** .75) continue; const s = scr(a, b); g.fillStyle = 'rgba(255,253,244,.95)'; g.strokeStyle = 'rgba(60,40,25,.55)'; g.lineWidth = 1; g.beginPath(); g.arc(s[0], s[1], nar ? 2.6 : 3.4, 0, TAU); g.fill(); g.stroke(); }
    const [a, mv] = pos(ME[0], ME[1], tm), s = scr(a, ME[1]); g.strokeStyle = RED; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); if (nar){ g.moveTo(s[0] + 12, s[1]); g.lineTo(scr(a, .235)[0] - 2, s[1]); } else { g.moveTo(s[0], s[1] + 12); g.lineTo(s[0], scr(a, -.185)[1] - 2); } g.stroke(); g.setLineDash([]); g.fillStyle = RED; g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(s[0], s[1], nar ? 7 : 9, 0, TAU); g.fill(); g.stroke();
    if (mv){ g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; const k = nar ? [0, -1] : [1, 0], x = s[0] + k[0] * 17, y = s[1] + k[1] * 17; g.beginPath(); if (nar){ g.moveTo(x - 7, y); g.lineTo(x, y - 8); g.lineTo(x + 7, y); } else { g.moveTo(x, y - 7); g.lineTo(x + 8, y); g.lineTo(x, y + 7); } g.stroke(); }
    // 下の図：赤い点の場所を、時間の順に。止まる・進むの階段になる
    g.fillStyle = '#f5f1e3'; g.fillRect(0, VH, w, GH); g.fillStyle = INK; g.fillRect(0, VH, w, 2); const gx0 = nar ? 14 : 176, gx1 = w - (nar ? 78 : 118), y1 = h - 20, y0 = VH + (nar ? 40 : 18), sec = nar ? 5.2 : 6.6, now = pos(ME[0], ME[1], tm)[0] + sh, py = (v) => y0 + (nar ? 4 : 4) + (now0 - v) / (V * sec) * (y1 - y0) * .92, now0 = sh + pos(ME[0], ME[1], 0)[0] + H * .6, px = (u) => gx1 - u / sec * (gx1 - gx0);
    g.strokeStyle = 'rgba(38,53,42,.5)'; g.lineWidth = 1.5; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(px(sec), py(now0 - H * .6 - V * sec)); g.lineTo(px(0), py(now0 - H * .6)); g.stroke(); g.setLineDash([]);
    let was = null; for (let i = 0; i <= 240; i++){ const u = sec * (1 - i / 240), [q, m] = pos(ME[0], ME[1], tm - u), y = py(q + (tm - u) * V), x = px(u); if (m !== was){ if (was !== null){ g.lineTo(x, y); g.stroke(); } g.beginPath(); g.moveTo(x, y); g.strokeStyle = m ? RED : INK; g.lineWidth = m ? 4 : 3; g.lineCap = 'round'; was = m; } g.lineTo(x, y); } g.stroke(); g.fillStyle = RED; g.beginPath(); g.arc(px(0), py(now), 6, 0, TAU); g.fill();
    g.font = `700 ${FS}px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = INK; g.fillText(nar ? '赤い点だけを追うと、階段になる' : '赤い点だけを追うと', 14, VH + 20); if (!nar){ g.fillText('階段になる', 14, VH + 40); g.fillStyle = 'rgba(38,53,42,.8)'; g.fillText('点線：体の動き', 14, VH + 72); } g.fillStyle = mv ? RED : INK; g.fillText(mv ? '進む' : '止まる', px(0) + 14, py(now));
    say(g, nar ? '暗い帯が通った所だけ、進む' : '暗い帯が通った所だけが、ひょいと進む', '#fbf7e9', '#26352a', 12, 12, FS);
  };
  S.sim = (dt, t) => { if (t - last > .03 || t < last){ last = t; draw(t); } }; draw(0);
}
items.snail = (el) => { const w = el.clientWidth || 300, nar = w < 600; const made = [], fx = (v) => v.toFixed(5);
  // 舞台の画素に合わせた配置は、組み立てる時に決める
  const off = MX.shade(el, 'uniform vec2 ORG;uniform float LEN;uniform float NAR;uniform sampler2D BG;uniform sampler2D SHELL;\n#define LAM ' + fx(SN.lam) + '\n#define FR ' + fx(SN.f) + '\n#define HOP ' + fx(SN.hop * SN.lam) + '\n#define PER ' + fx(SN.T) + '\n#define CURVE ' + fx(SN.curve) + '\n#define VEL ' + fx(SN.hop * SN.lam / SN.T) + '\n' + SNAIL, { cls:'mx-c-small-snail', bg:'#6f8a66', still:1.7, dpr:1.25, label:'ガラスの下から見たカタツムリの足の裏。暗い帯が尾から頭へ進み、赤い点は帯が通るときだけ動く', setup(S){ const W = S.box.clientWidth, H = S.box.clientHeight, k = S.cv.width / W, GH = nar ? 128 : 124, VH = H - GH; S.U.ORG = { value:new S.T.Vector2((nar ? W * .5 : W * .47) * k, (H - VH * (nar ? .56 : .53)) * k) }; S.U.LEN = { value:(nar ? VH * .78 : W * .74) * k }; S.U.NAR = { value:nar ? 1 : 0 };
    const tex = (c, rep) => { const t = new S.T.CanvasTexture(c); if (rep) t.wrapS = S.T.RepeatWrapping; t.minFilter = S.T.LinearFilter; t.generateMipmaps = false; made.push(t); return { value:t }; }, R = rng(21);
    S.U.BG = tex(sheet(1024, 512, 1, g => { g.fillStyle = '#7d9a68'; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 90; i++){ const x = R() * 1024, y = R() * 512, r = 40 + R() * 110, k = R(), col = k < .4 ? '58,92,58' : k < .75 ? '150,178,112' : '226,232,196'; for (const o of [-1024, 0, 1024]){ const q = g.createRadialGradient(x + o, y, r * .55, x + o, y, r); q.addColorStop(0, `rgba(${col},.42)`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.beginPath(); g.arc(x + o, y, r, 0, TAU); g.fill(); } } }), 1);
    S.U.SHELL = tex(sheet(512, 512, 1, g => { g.filter = 'blur(9px)'; g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(256, 256, 206, 0, TAU); g.fill(); g.lineCap = 'round'; const sp = (k, w0, c) => { for (let i = 0; i < 150; i++){ const a = i / 150 * TAU * 2.7, r = 12 + 178 * Math.pow(i / 150, 1.25), a2 = (i + 1.4) / 150 * TAU * 2.7, r2 = 12 + 178 * Math.pow((i + 1.4) / 150, 1.25); g.strokeStyle = c; g.lineWidth = w0 * (.18 + i / 150); g.beginPath(); g.moveTo(256 + Math.cos(a) * r * k, 256 + Math.sin(a) * r * k); g.lineTo(256 + Math.cos(a2) * r2 * k, 256 + Math.sin(a2) * r2 * k); g.stroke(); } }; sp(1, 62, '#a9753f'); sp(1.03, 24, '#d3a566'); sp(.9, 9, '#4a2c18'); sp(1.12, 7, '#4a2c18'); })); snail(S, W, H); } });
  return () => { off(); made.forEach(t => t.dispose()); }; };

/* ---- ホタル：ばらばらの光がそろう ---- */
function fire(S, C){
  const { g, w, h } = S, nar = w < 600, SH = nar ? 128 : 118, VH = h - SH, N = 54, R = rng(31), FS = nar ? 12 : 13, HZ = VH * .5;
  // 夜の川。lit=true のときは、ホタルに照らされた葉だけを描く
  const scene = (lit) => sheet(w, h, Math.min(1.5, S.dpr), c => {
    const Q = rng(77), L = (a, b) => lit ? b : a, blade = (x, y, a, l, wd, col) => { c.fillStyle = col; c.beginPath(); const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l, mx = x + Math.cos(a - .12) * l * .55, my = y + Math.sin(a - .12) * l * .55; c.moveTo(x - wd, y); c.quadraticCurveTo(mx - wd, my, X, Y); c.quadraticCurveTo(mx + wd, my, x + wd, y); c.fill(); };
    if (!lit){ let q = c.createLinearGradient(0, 0, 0, HZ); q.addColorStop(0, '#16303a'); q.addColorStop(1, '#4b7377'); c.fillStyle = q; c.fillRect(0, 0, w, HZ + 2); q = c.createLinearGradient(0, HZ, 0, VH); q.addColorStop(0, '#456b70'); q.addColorStop(1, '#12262d'); c.fillStyle = q; c.fillRect(0, HZ, w, VH - HZ); q = c.createRadialGradient(w * .56, HZ, 0, w * .56, HZ, w * .4); q.addColorStop(0, 'rgba(176,205,190,.42)'); q.addColorStop(1, 'rgba(120,160,155,0)'); c.fillStyle = q; c.fillRect(0, 0, w, VH); }
    const leaves = (n, fx, fy, r, a, b) => { for (let i = 0; i < n; i++){ const x = fx(Q()), y = fy(x, Q(), Q()), s = r * (.5 + Q()), an = Q() * PI, k = Q(); if (lit && k < .45) continue; c.fillStyle = L(a[k * a.length | 0], b[k * b.length | 0]); c.globalAlpha = lit ? .25 + Q() * .6 : 1; c.beginPath(); c.ellipse(x, y, s, s * .42, an, 0, TAU); c.fill(); } c.globalAlpha = 1; };
    // 遠い木立・水の筋
    const bank = (x) => { const u = x / w; return u < .56 ? lerp(VH * .66, HZ + 2, smooth(-.05, .5, u) ** .8) : lerp(HZ + 2, VH * .74, smooth(.6, 1.05, u)); };
    leaves(1300, r => r * w, (x, a, b) => { const d = Math.abs(x / w - .56), top = HZ - VH * (.05 + .3 * smooth(.04, .5, d)) + fbm1(x) * 12; return lerp(top, Math.max(HZ + 3, bank(x) + 5), a); }, w * .009 + 2, ['#27474c', '#2e5254', '#213f45'], ['#5f7f3e', '#6d8a44', '#547238']);
    if (!lit) for (let i = 0; i < 150; i++){ const v = Q() ** 1.6, y = HZ + 3 + v * (VH - HZ), x = w * .56 + (Q() - .5) * w * (.2 + v * 1.1), l = (8 + Q() * 60) * (.3 + v * 1.5); c.fillStyle = Q() < .5 ? `rgba(190,215,200,${.05 + Q() * .16})` : 'rgba(8,22,28,.22)'; c.fillRect(x - l / 2, y, l, .8 + v * 1.8); }
    // 両岸の茂みと草
    const low = (x) => { const u = x / w; return u < .42 ? lerp(VH * 1.15, HZ + VH * .1, (u / .42) ** .7) : u > .68 ? lerp(HZ + VH * .08, VH * 1.1, ((u - .68) / .32) ** .9) : 0; };
    if (!lit){ c.fillStyle = '#152a2c'; c.beginPath(); c.moveTo(0, VH); for (let x = 0; x <= w; x += 6) c.lineTo(x, bank(x)); for (let x = w; x >= 0; x -= 6) c.lineTo(x, Math.max(bank(x), Math.min(VH, low(x) || bank(x) + 3))); c.fill(); }
    leaves(2300, r => r < .5 ? r * 2 * w * .46 : w * (.66 + (r - .5) * 2 * .36), (x, a, b) => { const y0 = bank(x), y1 = low(x) || y0; return lerp(y0 - VH * .05 * (.4 + b), y1, a); }, w * .006 + 3, ['#17302f', '#1d3a36', '#122727', '#23443c'], ['#8ea63f', '#a9bd4c', '#76903a']);
    for (let i = 0; i < 260; i++){ const r = Q(), left = Q() < .55, x = left ? r * w * .4 : w * (.7 + r * .32), k = left ? 1 - r / 1 : r, y = (low(x) || VH) - 2 + Q() * 8, l = VH * (.07 + .2 * k * (.5 + Q() * .6)), kk = Q(); if (lit && kk < .4) continue; c.globalAlpha = lit ? .35 + Q() * .5 : 1; blade(x, Math.min(VH + 14, y), -PI / 2 + (Q() - .5) * .75, l, 1.2 + Q() * 1.8, L(['#0f2223', '#15302f', '#1b3a34'][kk * 3 | 0], ['#b3c653', '#8fa843', '#c9d86a'][kk * 3 | 0])); } c.globalAlpha = 1;
    // 上からかぶさる枝
    leaves(900, r => r < .5 ? r * w * .72 : w * (.72 + (r - .5) * .56), (x, a, b) => { const u = x / w, d = u < .5 ? smooth(.36, 0, u) : smooth(.7, 1, u); return -6 + a * VH * .3 * d + b * 9 * d; }, w * .007 + 4, ['#0d1f22', '#122a2b', '#0a191c'], ['#5d7434', '#70883c', '#4d652e']);
  });
  function fbm1(x){ return noise(x * .02, 4) + noise(x * .06, 9) * .5; }
  const base = scene(false), glow = scene(true), SP = 96, dot = sheet(SP, SP, 1, c => { const q = c.createRadialGradient(SP / 2, SP / 2, 0, SP / 2, SP / 2, SP / 2); q.addColorStop(0, 'rgba(255,255,226,1)'); q.addColorStop(.07, 'rgba(240,255,150,1)'); q.addColorStop(.16, 'rgba(206,238,84,.55)'); q.addColorStop(.42, 'rgba(160,205,60,.15)'); q.addColorStop(1, 'rgba(120,170,50,0)'); c.fillStyle = q; c.fillRect(0, 0, SP, SP); });
  const B = [...Array(N)].map((_, i) => { const u = R(), z = .45 + R() ** 1.5 * 1.05, y = lerp(HZ * .55, VH * .86, clamp((z - .45) / 1.05 * .55 + R() * .42)); return { x:(.04 + u * .92) * w, y, z, sit:R() < .3, s:R() * 99, th:R() * TAU, w:1 + (R() - .5) * .16, b:0, on:false }; }), near = B.map((a, i) => B.map((b, j) => [Math.hypot((a.x - b.x) / w, (a.y - b.y) / VH * .39), j]).filter(q => q[1] !== i).sort((p, q) => p[0] - q[0]).slice(0, 13).map(q => q[1]));
  let clk = 0, reset = 0, order = 0, ev = []; const BRIGHT = .15, SPAN = nar ? 9 : 15, scatter = () => { B.forEach(b => { b.th = R() * TAU; }); reset = clk; }; C.scatter = scatter;
  const spot = (b, t) => b.sit ? [b.x, b.y] : [b.x + (noise(t * .13, b.s) + noise(t * .4, b.s + 5) * .25) * 60 * b.z, b.y + (noise(t * .15, b.s + 50) + noise(t * .5, b.s + 9) * .2) * 34 * b.z];
  S.sim = (dt) => {
    clk += dt; if (clk - reset > 32) scatter(); const P = C.st && C.st.p === 1 ? 4 : 2, K = clk - reset < 2.2 ? 0 : (C.st ? C.st.k : 60) / 100 * .62 / P * 2, th = B.map(b => b.th); let cx = 0, cy = 0;
    B.forEach((b, i) => { let s = 0; for (const j of near[i]) s += Math.sin(th[j] - th[i]); b.th += (TAU / P * b.w + K * s / 13 + K * (.5 + Math.max(0, clk - reset - 9) * .12) * Math.sin(mean - th[i]) * order) * dt; const q = mod(b.th / TAU + .5, 1) - .5; b.b = Math.exp(-((q / BRIGHT) ** 2)) ** 1.1 * (Math.abs(q) < .42 ? 1 : 0); const on = b.b > .42; if (on && !b.on) ev.push({ i, a:clk, z:0 }), b.e = ev[ev.length - 1]; if (!on && b.on && b.e) b.e.z = clk; b.on = on; cx += Math.cos(b.th); cy += Math.sin(b.th); });
    order = Math.hypot(cx, cy) / N; mean = Math.atan2(cy, cx); while (ev.length && ev[0].z && ev[0].z < clk - SPAN - 1) ev.shift();
  };
  let mean = 0; reset = 1e6; for (let i = 0; i < 60 * 15; i++) S.sim(1 / 60); reset = clk - .9;
  const tag = [...Array(N).keys()].sort((a, b) => B[a].x - B[b].x), row = []; tag.forEach((k, r) => row[k] = r);
  S.frame = () => {
    g.drawImage(base, 0, 0, w, h); const all = B.reduce((s, b) => s + b.b, 0) / N; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(.62, all * .72); g.drawImage(glow, 0, 0, w, h);
    g.save(); g.beginPath(); g.rect(0, 0, w, VH); g.clip();
    for (const b of B){ if (b.b < .02) continue; const [x, y] = spot(b, clk), r = (nar ? 27 : 36) * b.z; const m = Math.min(1, b.b * 1.1); if (!b.sit) for (let k = 1; k < 4; k++){ const p = spot(b, clk - k * .07), q = B0(b, k * .07) * .5 / k; if (q < .03) continue; g.globalAlpha = q; g.drawImage(dot, p[0] - r * .7, p[1] - r * .7, r * 1.4, r * 1.4); } g.globalAlpha = m; g.drawImage(dot, x - r, y - r, r * 2, r * 2);
      const u = x / w, ry = HZ + (HZ - Math.min(y, HZ - 4)) * .5 + (b.z - .45) * VH * .28; if (u > .3 && u < .8 && ry < VH){ g.globalAlpha = m * .34; for (let k = 0; k < 3; k++) g.drawImage(dot, x - r * .5 + Math.sin(clk * 2.4 + k * 1.9 + b.s) * 3, ry + k * r * .34 - r * .16, r, r * .34); } }
    g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // 1行が1匹。光った時間を、右から左へ流れる帯に
    g.fillStyle = '#0f1f24'; g.fillRect(0, VH, w, SH); g.fillStyle = '#5b7f7c'; g.fillRect(0, VH, w, 1.5); const x1 = w - 16, x0 = nar ? 14 : 176, y0 = VH + (nar ? 32 : 10), rh = (h - 9 - y0) / N, px = (t) => x1 - (clk - t) / SPAN * (x1 - x0);
    g.fillStyle = '#d9ec62'; for (const e of ev){ const a = Math.max(x0, px(e.a)), z = px(e.z || clk); if (z > a) g.fillRect(a, y0 + row[e.i] * rh, z - a, Math.max(1.2, rh * .78)); }
    g.font = `700 ${FS}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#e6efd9'; if (nar) g.fillText('1行が1匹。縦にそろうと、同時に光る', 14, VH + 17); else { g.fillText('1行が1匹の記録', 14, VH + 22); g.fillStyle = '#b9ccc0'; g.fillText('縦の帯になると、', 14, VH + 50); g.fillText('同時に光っている', 14, VH + 70); }
    say(g, order < .45 ? 'まだ、ばらばら' : order < .85 ? 'となりにつられて、そろい始める' : '川ぜんたいが、1つの息になる', '#10222a', '#dfe9c8', 12, 12, FS);
  };
  const B0 = (b, d) => { const P = C.st && C.st.p === 1 ? 4 : 2, q = mod(b.th / TAU - d / P + .5, 1) - .5; return Math.exp(-((q / BRIGHT) ** 2)); };
}
items.fire = (el) => { const C = {}, off = MX.view2(el, S => fire(S, C), { cls:'mx-c-small-fire', bg:'#16303a', still:15.05, label:'夜の川のホタル。はじめはばらばらに光り、しだいにそろって、岸の草が同じ拍子で明るくなる。下に1匹ずつの光の記録が並ぶ' });
  C.st = MX.panel(el, [['p', '間隔', ['西日本 約2秒', '東日本 約4秒'], 0], ['k', 'つられやすさ', 0, 100, 5, 60, v => v + '%']]); const b = document.createElement('button'); b.type = 'button'; b.className = 'mx-c-small-btn'; b.textContent = 'ばらばらに戻す'; b.onclick = () => { const p = el.querySelector('.mx-play'); if (p && p.textContent[0] === '▶') p.click(); if (C.scatter) C.scatter(); }; el.querySelector('.mx-ctl').append(b); return off; };

/* ---- バッタ：脚のばね（方眼紙の図） ---- */
function hopper(S, C){
  const { g, w, h } = S, nar = w < 600, D = PI / 180, INK = '#1d3340', SPR = '#d93a1e', EXT = '#2f6b8c', FLX = '#b27a1f', PAPER = '#f1f0e2', FS = nar ? 12 : 13, LR = nar ? Math.min(w * .42, h * .235) : Math.min(h * .43, w * .235), LX = nar ? w / 2 : LR + w * .045, LY = nar ? LR + 48 : h * .535, U = LR / 190, GY = nar ? h - 26 : h * .88, FX = nar ? w * .33 : w * .63, Z = nar ? .84 : clamp(w / 700, .9, 1.32), LF = 66 * Z, LT = 62 * Z, UP = nar ? 54 * D : 47 * D;
  const paper = sheet(w, h, S.dpr, c => { c.fillStyle = PAPER; c.fillRect(0, 0, w, h); for (let i = 0; i * 9 < Math.max(w, h); i++){ c.fillStyle = i % 5 ? 'rgba(86,142,158,.17)' : 'rgba(86,142,158,.38)'; c.fillRect(i * 9, 0, 1, h); c.fillRect(0, i * 9, w, 1); } grain(c, w, h, .03); });
  const dist = (th) => Math.sqrt(LF * LF + LT * LT - 2 * LF * LT * Math.cos(th * D)), ang = (d) => Math.acos(clamp((LF * LF + LT * LT - d * d) / (2 * LF * LT), -1, 1)) / D, T = { land:.45, fold:1.1, lock:1.75, pull:1.85, rel:4.3, go:4.6, off:5.7, fast:6.75, end:7.5 }, D0 = dist(25), D1 = dist(146), kx = 1.9, body = (th) => lerp(25, 146, inv(12, 146, th));   // 全身の絵では、いちばんたたんだ角度を25度にする
  let t = 1.0, P = .8, ghosts = [], gk = -1; C.go = () => { if (t > T.lock) { t = T.lock; ghosts = []; gk = -1; } };
  // その時刻の姿：ひざの角度 th、ばねの曲がり s、曲げる筋肉の力 fl、伸ばす筋肉の縮み ex、引っかかり hook、体の位置
  function state(t){
    let th, s = 0, fl = 0, ex = 0, hook = 0, x = 0, y = 0, pit = 8, air = false, d; P = C.st ? C.st.p / 100 : .8;
    if (t < T.land){ const k = t / T.land; air = true; th = 104; d = dist(th); x = -Math.cos(.9) * 0; const u = 1 - k; x = -300 * Z * u; y = -(250 * Z * u + 60 * Z * u * (1 - u)); pit = lerp(-26, 2, k); }
    else if (t < T.fold){ const k = inv(T.land, T.fold, t); th = lerp(104, 46, ease.outCubic(k)) - Math.sin(k * PI) * 10; pit = 2 + Math.sin(k * PI) * 7; }
    else if (t < T.lock){ const k = ease.inOutCubic(inv(T.fold, T.lock, t)); th = lerp(46, 12, k); fl = k * .4; pit = lerp(2, 10, k); }
    else if (t < T.go){ th = 12; hook = 1; const k = inv(T.pull, T.rel - .1, t); s = P * (1 - (1 - k) ** 2.2); s += s > .5 ? noise(t * 30) * .012 : 0; ex = s; fl = .4 + .6 * k; pit = lerp(10, 15, k); const r = smooth(T.rel, T.go, t); if (r > 0){ fl *= 1 - r; hook = 1 - r; } }
    else { const k = Math.min(1, inv(T.go, T.off, t)); d = lerp(D0, D1, k ** kx); th = lerp(12, 146, inv(25, 146, ang(d))); s = P * (1 - smooth(55, 128, th)); if (k >= 1) s = -Math.sin((t - T.off) * 26) * Math.exp(-(t - T.off) * 7) * .16 * P; ex = P * (1 - .6 * k); pit = lerp(15, 30, k); if (k >= 1){ air = true; let q = t - T.off; if (t > T.fast) q += (t - T.fast) * 9; const v = (D1 - D0) * kx / (T.off - T.go) * lerp(.65, 1.15, P); x = Math.cos(UP) * v * q; y = -Math.sin(UP) * v * q + 13 * Z * q * q; th = 146 - Math.min(26, q * 30); pit = 30 - q * 7; } }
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
    const reach = (GY - 2 - hy) / Z; if (!ghost && !q.air && reach < 34){ const c = Math.cos(q.pit * D), s = Math.sin(q.pit * D); g.lineWidth = 2; g.strokeStyle = main; for (const [x, dx, o] of [[34, 12, 0], [52, 22, 0]]){ const y = 8, wx = x * c + y * s, wy = -x * s + y * c, gy = (GY - 2 - hy) / Z, fx2 = wx + dx, lx = (X, Y) => [X * c - Y * s, X * s + Y * c], kn = MX.ik2(wx, wy, fx2, gy, 17, Math.max(12, Math.hypot(dx, gy - wy) - 9), -1); g.beginPath(); g.moveTo(...lx(wx, wy)); g.lineTo(...lx(kn.ax, kn.ay)); g.lineTo(...lx(kn.x, kn.y)); g.lineTo(...lx(kn.x + 7, kn.y)); g.stroke(); } }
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
  S.sim = (dt) => { t += dt; if (t > T.end){ t = 0; ghosts = []; gk = -1; } const n = Math.floor((t - T.go) / .3); if (t > T.go && t < T.fast && n > gk){ gk = n; const q = state(t); q.tt = t; ghosts.push(q); } };
  S.frame = () => {
    g.drawImage(paper, 0, 0, w, h); const q = state(t); g.save(); g.beginPath(); g.rect(nar ? 0 : LX + LR * .2, nar ? LY + LR + 14 : 0, w, h); g.clip();
    // 地面と、葉
    g.strokeStyle = INK; g.lineWidth = 2; const gx = nar ? 10 : LX + LR + 34; g.beginPath(); g.moveTo(gx, GY); g.lineTo(w - 12, GY); g.stroke(); g.lineWidth = 1.2; for (let x = gx + 6; x < w - 14; x += 11){ g.beginPath(); g.moveTo(x, GY); g.lineTo(x - 7, GY + 9); g.stroke(); }
    const keep = t; ghosts.forEach(p => { t = p.tt; insect(p, true); }); t = keep; const k = insect(q, false); g.restore();
    const an = Math.atan2(LY - k.ay, LX - k.ax), r = 13 * Z; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(k.ax, k.ay, r, 0, TAU); g.stroke(); if (k.ax < w + 20 && k.ay > (nar ? LY + LR + 20 : -10)){ g.setLineDash([4, 4]); g.beginPath(); g.moveTo(k.ax + Math.cos(an) * r, k.ay + Math.sin(an) * r); g.lineTo(LX - Math.cos(an) * (LR + 11), LY - Math.sin(an) * (LR + 11)); g.stroke(); g.setLineDash([]); }
    knee(q);
    const at = (x, y) => [LX + (62 + x) * U, LY + (y - 22) * U]; if (t > T.lock && t < T.go + .25){ word(nar ? '半月のばね' : '半月形のばね', LX + 2 * U, LY - 146 * U, SPR, at(-28, -84 - 18 * q.s)); }
    if (t > T.pull && t < T.go){ word('伸ばす筋肉', LX - 150 * U, LY - 112 * U, EXT, at(-190, -62)); word('曲げる筋肉', LX - 146 * U, LY + 82 * U, '#855808', at(-170, 56)); }
    const tx = t < T.fold ? '着地する' : t < T.pull ? 'すねを折りたたみ、腱を引っかける' : t < T.rel ? '筋肉どうしが引き合い、ばねが曲がる' : t < T.go ? '引っかかりが外れる' : t < T.fast ? (nar ? 'はじける（約40分の1の速さ）' : 'はじける：すねが伸び切るまで、本物は0.02〜0.03秒') : 'ふつうの速さでは、目に見えない'; say(g, tx, '#fbfaf0', INK, 12, 12, FS);
  };
}
items.hopper = (el) => { const C = {}, off = MX.view2(el, S => hopper(S, C), { cls:'mx-c-small-hopper', bg:'#f1f0e2', still:3.2, label:'方眼紙に描いたバッタの脚の図。丸い窓の中で赤い半月形のばねが曲がり、引っかかりが外れると、すねが伸びて飛び出す' }); C.st = MX.panel(el, [['p', 'ためる力', 30, 100, 5, 85, v => v + '%']], () => { if (C.go) C.go(); }); return off; };

/* ---- ミツバチ：8の字ダンス ---- */
function bee(S, C){
  const { g, w, h } = S, nar = w < 600, FS = nar ? 12 : 13, D = PI / 180, PW = nar ? w : Math.round(w * .56), PH = nar ? Math.round(h * .55) : h, CX = PW * .5, CY = nar ? PH * .53 : PH * .53, B = nar ? .8 : 1.12, M = nar ? { x:0, y:PH, w, h:h - PH } : { x:PW, y:0, w:w - PW, h }, HX = M.x + M.w / 2, HY = M.y + M.h * (nar ? .55 : .54), KM = (Math.min(M.w, M.h) / 2 - (nar ? 26 : 40)) / 3.4, COR = '#d5305c', DK = '#3a2210', PAPER = '#fbeecb';
  const hexa = (c, x, y, r) => { c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(x + Math.cos(k * PI / 3 + PI / 6) * r, y + Math.sin(k * PI / 3 + PI / 6) * r); c.closePath(); };
  const bg = sheet(w, h, S.dpr, c => {
    // 巣板
    c.save(); c.beginPath(); c.rect(0, 0, PW, PH); c.clip(); c.fillStyle = '#c67d18'; c.fillRect(0, 0, PW, PH); const r = nar ? 15 : 21, R = rng(5); for (let j = -1; j * r * 1.5 < PH + r; j++) for (let i = -1; i * r * 1.732 < PW + r * 2; i++){ const x = (i + (j & 1) * .5) * r * 1.732, y = j * r * 1.5, k = noise(x * .008 + 3, y * .008) + R() * .35; hexa(c, x, y, r * .87); c.fillStyle = k > .3 ? '#f0b340' : k > .02 ? '#e8a22c' : k > -.22 ? '#d98f20' : '#a9650f'; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(70,35,5,.2)'; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y - r); c.lineTo(x + r, y - r * .4); c.quadraticCurveTo(x, y - r * .05, x - r, y - r * .4); c.fill(); if (k > .3){ c.fillStyle = 'rgba(255,240,190,.4)'; c.beginPath(); c.ellipse(x - r * .15, y + r * .32, r * .42, r * .13, -.2, 0, TAU); c.fill(); } c.restore(); } c.restore();
    // 野原の地図（真上から見た所。上が太陽の方向）
    c.save(); c.beginPath(); c.rect(M.x, M.y, M.w, M.h); c.clip(); c.fillStyle = '#b9c994'; c.fillRect(M.x, M.y, M.w, M.h); const Q = rng(14); c.save(); c.translate(HX, HY); c.rotate(-.35); for (let i = -7; i < 8; i++) for (let j = -6; j < 7; j++){ const a = Q(), s = nar ? 52 : 74; if (a < .45) continue; c.fillStyle = ['#a9bd83', '#c8d3a2', '#d6d6a4', '#9fb47b'][a * 4 | 0]; c.fillRect(i * s + 2, j * s * .72 + 2, s - 4, s * .72 - 4); if (a > .72){ c.strokeStyle = 'rgba(80,100,50,.22)'; c.lineWidth = 1; for (let k = 1; k < 8; k++){ c.beginPath(); c.moveTo(i * s + 2, j * s * .72 + k * s * .09); c.lineTo(i * s + s - 2, j * s * .72 + k * s * .09); c.stroke(); } } } c.restore();
    c.strokeStyle = '#8fb9bd'; c.lineWidth = nar ? 9 : 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(M.x - 10, HY + M.h * .3); c.bezierCurveTo(M.x + M.w * .3, HY + M.h * .1, M.x + M.w * .5, HY + M.h * .42, M.x + M.w + 10, HY + M.h * .2); c.stroke(); for (let i = 0; i < 46; i++){ const x = M.x + Q() * M.w, y = M.y + Q() * M.h, s = (nar ? 3 : 4.5) + Q() * 5; c.fillStyle = 'rgba(60,80,40,.25)'; c.beginPath(); c.arc(x + 2, y + 3, s, 0, TAU); c.fill(); c.fillStyle = Q() < .5 ? '#6f8d4c' : '#5c7b41'; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); }
    c.font = `700 12px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let k = 1; k <= 3; k++){ c.strokeStyle = 'rgba(58,34,16,.42)'; c.lineWidth = 1.3; c.setLineDash([3, 5]); c.beginPath(); c.arc(HX, HY, KM * k, 0, TAU); c.stroke(); c.setLineDash([]); const tx = k + 'km', x = HX - KM * k * Math.sin(2.45), y = HY - KM * k * Math.cos(2.45); c.fillStyle = 'rgba(251,238,203,.92)'; c.beginPath(); c.roundRect(x - 16, y - 9, 32, 18, 3); c.fill(); c.fillStyle = DK; c.fillText(tx, x, y + .5); } c.restore();
    c.fillStyle = DK; nar ? c.fillRect(0, PH - 2, w, 4) : c.fillRect(PW - 2, 0, 4, h);
  });
  // 真上から見たハチ。原点は胸、頭が +x
  const draw = (c, a) => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#2a170a'; c.lineWidth = 2.6; for (const s of [-1, 1]) for (const [x, x1, y1, x2, y2] of [[6, 16, 16, 25, 21], [0, 1, 20, -4, 29], [-6, -15, 18, -27, 25]]){ c.beginPath(); c.moveTo(x, s * 7); c.lineTo(x1, s * y1); c.lineTo(x2, s * y2); c.stroke(); } for (const s of [-1, 1]){ c.lineWidth = 2; c.beginPath(); c.moveTo(22, s * 4); c.quadraticCurveTo(29, s * 6, 31, s * 11); c.stroke(); }
    c.beginPath(); c.moveTo(-7, 0); c.bezierCurveTo(-10, -15, -30, -17, -44, -8); c.quadraticCurveTo(-52, -2, -54, 0); c.quadraticCurveTo(-52, 2, -44, 8); c.bezierCurveTo(-30, 17, -10, 15, -7, 0); c.fillStyle = a ? '#f3b32f' : '#d39a35'; c.fill(); c.save(); c.clip(); c.fillStyle = '#2a170a'; for (const [x, wd] of [[-17, 4.5], [-26, 5], [-35, 5.5], [-44, 6], [-54, 9]]){ c.beginPath(); c.ellipse(x - 5, 0, 9, 20, 0, -PI / 2, PI / 2); c.ellipse(x - 5 - wd, 0, 9, 20, 0, PI / 2, -PI / 2, true); c.fill(); } c.restore();
    c.fillStyle = '#7a4a1b'; c.beginPath(); c.arc(0, 0, 11.5, 0, TAU); c.fill(); c.strokeStyle = '#e0a64a'; c.lineWidth = 1.5; for (let i = 0; i < 22; i++){ const q = i / 22 * TAU; c.beginPath(); c.moveTo(Math.cos(q) * 8, Math.sin(q) * 8); c.lineTo(Math.cos(q + .15) * 13.2, Math.sin(q + .15) * 13.2); c.stroke(); } c.fillStyle = '#2a170a'; c.beginPath(); c.ellipse(16.5, 0, 6.5, 9.2, 0, 0, TAU); c.fill(); for (const s of [-1, 1]){ c.fillStyle = '#6e4a26'; c.beginPath(); c.ellipse(17.5, s * 6.4, 3.6, 2.2, s * .5, 0, TAU); c.fill(); }
    for (const s of [-1, 1]){ c.fillStyle = 'rgba(255,250,232,.62)'; c.strokeStyle = 'rgba(90,55,20,.7)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-1, s * 6); c.bezierCurveTo(-10, s * 21, -34, s * 23, -43, s * 13); c.bezierCurveTo(-40, s * 6, -18, s * 4, -1, s * 6); c.fill(); c.stroke(); } };
  const bs = 92, mk = (a) => sheet(bs, 66, S.dpr * 1.6, c => { c.translate(58, 33); draw(c, a); }), B1 = mk(1), B0 = mk(0), put = (im, x, y, a, k = 1, al = 1) => { g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(a); g.scale(B * k, B * k); g.drawImage(im, -58, -33, bs, 66); g.restore(); };
  const fol = [0, 1, 2, 4].map(i => ({ x:CX + Math.cos(i * 1.3) * 120, y:CY + Math.sin(i * 1.3) * 120, a:0, o:[1.9, 2.75, -2.6, -1.8, 3.3][i], r:[78, 92, 84, 96, 128][i] * B * .92, s:i * 9 }));
  let ang = 40, km = 1.6, mode = 0, u = 0, side = 1, runs = 0, trace = [], clk = 0, P = null, wag = 0, hd = 0, prog = 0, loop = null, loopKey = '';
  const RET = 1.7, geo = () => { const L = (nar ? 44 : 84) + km * (nar ? 28 : 46), a = ang * D, dx = Math.sin(a), dy = -Math.cos(a); return { L, a, dx, dy, x0:CX - dx * L / 2, y0:CY - dy * L / 2 }; };
  C.reset = () => { mode = 0; u = 0; trace = []; prog = 0; };
  const where = () => { const G = geo(); if (mode === 0){ const k = u / km; return { x:G.x0 + G.dx * G.L * k, y:G.y0 + G.dy * G.L * k, h:G.a - PI / 2 }; } // もどる道：片側へふくらむ輪
    const k = ease.inOutSine(u / RET), q = PI * k, W = (nar ? 50 : 78) + G.L * .12, m = G.L / 2 * Math.cos(q), n = side * Math.sin(q) * W, f = .5 + .5 * Math.sin(q); const X = (k) => { const q = PI * k, m = (G.L / 2 + 16 * Math.sin(q) ** 2 * (k < .5 ? 1 : -1) * 1) * Math.cos(q) , n = side * Math.sin(q) * W; return [CX + G.dx * m - G.dy * n, CY + G.dy * m + G.dx * n]; }, p = X(k), e = X(Math.min(1, k + .01)), b = X(Math.max(0, k - .01)); return { x:p[0], y:p[1], h:Math.atan2(e[1] - b[1], e[0] - b[0]) }; };
  S.sim = (dt) => {
    clk += dt; if (C.st){ if (ang !== C.st.a){ ang = C.st.a; trace = []; } if (km !== C.st.d){ km = C.st.d; u = Math.min(u, km); } }
    u += dt; if (mode === 0){ prog = Math.min(1, u / km); if (u >= km){ mode = 1; u = 0; runs++; } } else if (u >= RET){ mode = 0; u = 0; side = -side; trace = []; prog = 0; }
    P = where(); wag = MX.damp(wag, mode === 0 ? 1 : 0, 16, dt); const d = Math.atan2(Math.sin(P.h - hd), Math.cos(P.h - hd)); hd += d * (1 - Math.exp(-13 * dt)); const sw = Math.sin(clk * TAU * 13) * wag; P.s = sw; if (mode === 0 && u > .03) trace.push([P.x - Math.sin(P.h) * sw * 11 * B, P.y + Math.cos(P.h) * sw * 11 * B]);
    // まわりのハチ：踊り手の後ろと横に、少し遅れて付いていく
    fol.forEach((f, i) => { const G = geo(), a = G.a - PI / 2 + f.o + (mode ? side * Math.sin(PI * u / RET) * .35 : 0), cx = lerp(CX, P.x, .55), cy = lerp(CY, P.y, .55), tx = cx + Math.cos(a) * f.r * 1.12, ty = cy + Math.sin(a) * f.r * 1.12; f.x = MX.damp(f.x, tx, 2.2, dt); f.y = MX.damp(f.y, ty, 2.2, dt); let dx = f.x - P.x, dy = f.y - P.y, L = Math.hypot(dx, dy), mn = 62 * B; if (L < mn){ f.x += dx / L * (mn - L) * .2; f.y += dy / L * (mn - L) * .2; } const w2 = Math.atan2(P.y - f.y, P.x - f.x), e = Math.atan2(Math.sin(w2 - f.a), Math.cos(w2 - f.a)); f.a += e * (1 - Math.exp(-6 * dt)); });
  };
  for (let i = 0; i < 60 * 1.1; i++) S.sim(1 / 60);
  const sun = (x, y, r) => { g.save(); g.translate(x, y); g.fillStyle = '#f7d23c'; g.strokeStyle = DK; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 24; i++){ const a = i / 24 * TAU + clk * .08, q = i % 2 ? r * 1.18 : r * 1.55; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, r * .92, 0, TAU); g.fillStyle = '#fbe58a'; g.fill(); g.stroke(); g.restore(); };
  const chip = (tx, x, y, bg, fg, al = 'center') => { g.font = `700 ${FS}px ${FONT}`; const W = g.measureText(tx).width + 14, X = al === 'center' ? x - W / 2 : x; g.fillStyle = bg; g.beginPath(); g.roundRect(X, y - 11, W, 22, 4); g.fill(); g.fillStyle = fg; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(tx, X + 7, y + .5); };
  // 2つの絵に、同じ角度の扇を描く
  const fan = (x, y, r, up) => { const a = ang * D; g.fillStyle = 'rgba(213,48,92,.34)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, -PI / 2, -PI / 2 + a, a < 0); g.closePath(); g.fill(); g.strokeStyle = COR; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, -PI / 2, -PI / 2 + a, a < 0); g.stroke(); g.strokeStyle = DK; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - up); g.stroke(); g.setLineDash([]); };
  S.frame = () => {
    g.drawImage(bg, 0, 0, w, h); const G = geo(), Z = Math.round(ang / 5) * 5, name = Z === 0 ? '太陽と同じ向き' : `太陽から${Z > 0 ? '右' : '左'}へ ${Math.abs(Z)}°`;
    g.save(); g.beginPath(); g.rect(0, 0, PW, PH); g.clip();
    // 踊りの通り道（8の字）と、まっすぐの角度
    g.strokeStyle = 'rgba(58,34,16,.55)'; g.lineWidth = 2; g.setLineDash([2, 6]); g.lineCap = 'round'; { const key = ang.toFixed(2) + '/' + km; if (key !== loopKey){ loopKey = key; loop = new Path2D(); const m0 = mode, u0 = u, s0 = side; for (const s of [-1, 1]){ mode = 1; side = s; for (let i = 0; i <= 40; i++){ u = RET * i / 40; const p = where(); i ? loop.lineTo(p.x, p.y) : loop.moveTo(p.x, p.y); } } mode = m0; u = u0; side = s0; } g.stroke(loop); } g.setLineDash([]);
    const sy = nar ? 62 : 58; fan(G.x0, G.y0, nar ? 52 : 92, G.y0 - sy - 26); sun(G.x0, sy, nar ? 13 : 17);
    if (trace.length > 1){ g.globalAlpha = mode ? 1 - .7 * u / RET : 1; const e = mode ? 1 : prog; g.strokeStyle = 'rgba(255,246,220,.92)'; g.lineWidth = nar ? 24 : 32; g.lineCap = 'butt'; g.beginPath(); g.moveTo(G.x0, G.y0); g.lineTo(G.x0 + G.dx * G.L * e, G.y0 + G.dy * G.L * e); g.stroke(); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = COR; g.lineWidth = nar ? 1.6 : 2.2; g.beginPath(); trace.forEach(p => g.lineTo(...p)); g.stroke(); g.globalAlpha = 1; }
    fol.forEach(f => { g.fillStyle = 'rgba(70,35,5,.28)'; g.beginPath(); g.ellipse(f.x - Math.cos(f.a) * 14 * B + 4, f.y - Math.sin(f.a) * 14 * B + 6, 36 * B, 14 * B, f.a, 0, TAU); g.fill(); put(B0, f.x, f.y, f.a + noise(clk * .9 + f.s) * .16, .92); });
    // 踊り手：頭を軸に、おしりを大きく振る。残像で振れ幅を見せる
    g.fillStyle = 'rgba(70,35,5,.32)'; g.beginPath(); g.ellipse(P.x - Math.cos(hd) * 14 * B + 5, P.y - Math.sin(hd) * 14 * B + 8, 42 * B, 17 * B, hd, 0, TAU); g.fill(); const at = (s, al) => { const a = hd - s * .3, n = s * 5 * B; put(B1, P.x - Math.sin(hd) * n, P.y + Math.cos(hd) * n, a, 1.18, al); }; if (wag > .1){ at(-1, .3 * wag); at(1, .3 * wag); } at(P.s, 1); g.restore();
    { const tx = name.replace('太陽', '真上').replace('同じ向き', '同じ'); g.font = `700 ${FS}px ${FONT}`; const W = g.measureText(tx).width + 14; chip(tx, clamp(G.x0 - (ang >= 0 ? 1 : -1) * (W / 2 + 10), W / 2 + 6, PW - W / 2 - 6), Math.max(sy + (nar ? 34 : 44), G.y0 - (nar ? 74 : 118)), COR, '#fff'); }
    // 野原：踊りの「まっすぐ」と同時に、花までの線がのびる
    g.save(); g.beginPath(); g.rect(M.x, M.y, M.w, M.h); g.clip(); fan(HX, HY, nar ? 32 : 44, HY - M.y - (nar ? 34 : 50)); const a = ang * D, fx = HX + Math.sin(a) * KM * km, fy = HY - Math.cos(a) * KM * km, k = mode ? 1 : prog; g.strokeStyle = 'rgba(213,48,92,.45)'; g.lineWidth = 2; g.setLineDash([3, 6]); g.beginPath(); g.moveTo(HX, HY); g.lineTo(fx, fy); g.stroke(); g.setLineDash([]); g.strokeStyle = '#fff6dc'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(HX, HY); g.lineTo(lerp(HX, fx, k), lerp(HY, fy, k)); g.stroke(); g.strokeStyle = COR; g.lineWidth = 5; g.stroke();
    // 花
    const hit = mode ? 1 + .22 * Math.sin(Math.min(1, u / .4) * PI) : 1; for (const [x, y, s] of [[-13, -8, .8], [12, -11, .75], [-3, 13, .85], [15, 8, .7], [0, 0, 1.15]]){ g.save(); g.translate(fx + x * (nar ? .7 : 1), fy + y * (nar ? .7 : 1)); g.scale(s * hit * (nar ? .75 : 1), s * hit * (nar ? .75 : 1)); g.strokeStyle = '#fff6dc'; g.lineWidth = 1.5; for (let i = 0; i < 5; i++){ g.rotate(TAU / 5); g.beginPath(); g.ellipse(0, -7, 5, 6.8, 0, 0, TAU); g.fillStyle = COR; g.fill(); g.stroke(); } g.fillStyle = '#f7d23c'; g.beginPath(); g.arc(0, 0, 3.8, 0, TAU); g.fill(); g.restore(); }
    // 巣箱
    g.save(); g.translate(HX, HY); g.fillStyle = 'rgba(58,34,16,.3)'; g.fillRect(-11, -8, 28, 26); g.fillStyle = PAPER; g.strokeStyle = DK; g.lineWidth = 2; g.fillRect(-14, -13, 28, 26); g.strokeRect(-14, -13, 28, 26); g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.stroke(); g.restore(); sun(HX, M.y + (nar ? 24 : 34), nar ? 10 : 14); g.restore();
    if (!nar) chip(name + '、' + km.toFixed(1) + 'km', M.x + M.w / 2, h - 24, DK, PAPER); else chip(km.toFixed(1) + 'km 先', 8, M.y + 20, DK, PAPER, 'l');
    say(g, mode ? '輪をえがいて、もとの場所へもどる' : `おしりを振って、まっすぐ ${Math.min(u, km).toFixed(1)}秒`, PAPER, DK, 12, 12, FS);
  };
}
items.bee = (el) => { const C = {}, off = MX.view2(el, S => bee(S, C), { cls:'mx-c-small-bee', bg:'#c67d18', still:.45, label:'巣板の上で8の字に踊るミツバチと、野原の地図。まっすぐ進む角度と、太陽から花への角度が同じ色の扇で示される' }); C.st = MX.panel(el, [['a', '花の向き', -120, 120, 5, 40, v => v === 0 ? '太陽' : (v > 0 ? '右' : '左') + Math.abs(v) + '°'], ['d', '花までの距離', .4, 3, .2, 1.6, v => v.toFixed(1) + 'km']], () => { if (C.reset) C.reset(); }); return off; };

/* ---- 大腸菌：べん毛の束と、向き変え ---- */
function coli(S, C){
  const { T, w, h } = S, nar = w < 600, N = 5, NP = 68, NS = 7, LEN = 6, V0 = 3.2, PIT = 2.5, AMP = .26, TUM = 1.4, R = rng(21), VIO = new T.Color(0x3d3590), ORG = new T.Color(0xf4581c), GOLD = 0xe2a20c; S.sun.castShadow = false;
  const root = S.group(), glass = new T.MeshPhysicalMaterial({ color:0x37b3ac, roughness:.16, clearcoat:1, transparent:true, opacity:.5, depthWrite:false }), skin = new T.CapsuleGeometry(.42, 1.25, 16, 40); skin.rotateZ(-PI / 2); const cell = S.add(skin, glass, root); cell.renderOrder = 3;
  // 体の中：糸のかたまりと、小さな粒
  { const c = new T.CatmullRomCurve3([...Array(26)].map(() => new T.Vector3((R() - .5) * 1.15, (R() - .5) * .36, (R() - .5) * .36))); S.add(new T.TubeGeometry(c, 260, .024, 6), S.mat(0x0d5f66, .5), root); for (let i = 0; i < 34; i++){ const a = R() * TAU, r = .1 + R() * .2, m = S.add(new T.SphereGeometry(.022 + R() * .022, 10, 8), S.mat(0xf6fbf4, .4), root); m.position.set((R() - .5) * 1.5, Math.cos(a) * r, Math.sin(a) * r); } }
  // べん毛：毎コマ、らせんの点から管を作り直す
  const fil = [...Array(N)].map((_, i) => { const g = new T.BufferGeometry(), P = new Float32Array(NP * NS * 3), Q = new Float32Array(NP * NS * 3), ix = []; for (let a = 0; a < NP - 1; a++) for (let b = 0; b < NS; b++){ const c = (b + 1) % NS, p = a * NS + b, q = a * NS + c, r = p + NS, s = q + NS; ix.push(p, q, r, q, s, r); } g.setIndex(ix); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); const mat = new T.MeshStandardMaterial({ color:0x3d3590, roughness:.35, side:T.DoubleSide }), m = S.add(g, mat, root); m.castShadow = m.receiveShadow = false; m.frustumCulled = false; const hub = S.add(new T.SphereGeometry(.062, 14, 10), mat, root); return { g, P, Q, mat, hub, x:[.42, .1, -.2, -.46, .26][i], a:i / N * TAU + .3, ph:0, w:0, wt:0, rev:0 }; });
  // エサの粒と、通った道
  const FN = 420, food = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), S.mat(GOLD, .35), FN), TN = 260, path = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({ roughness:.5 }), TN); for (const m of [food, path]){ m.frustumCulled = false; S.scene.add(m); } const M4 = new T.Matrix4(), cT = new T.Color(0x8d86bd), hash = (a, b, k) => { const s = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  let pos = [0, 0, 0], hd = 2.5, hp = 0, fromH = 2.5, toH = 2.5, fromP = 0, toP = 0, st = 0, u = 0, run = 1.5, lag = 2.5, spd = V0, com = 0, body = 0, F = [21, 9], O = [0, 0], trail = [], turns = [], acc = 0, deg = 0, who = 0, first = true, T0 = 0;
  const good = () => { const dx = F[0] - pos[0], dy = F[1] - pos[1], L = Math.hypot(dx, dy); return (Math.cos(hd) * dx + Math.sin(hd) * dy) / L; };
  S.sim = (dt) => {
    T0 += dt; u += dt; const sense = (C.st ? C.st.s : 100) / 100;
    if (st === 0){ if (u >= run){ st = 1; u = 0; deg = first ? 84 : Math.round(clamp(70 + (R() + R() + R() - 1.5) * 52, 22, 130)); const sg = first ? -1 : R() < .5 ? -1 : 1; first = false; fromH = hd; toH = hd + sg * deg * PI / 180; fromP = hp; toP = clamp(-pos[2] * .25 + (R() - .5) * .5, -.45, .45); who = fil.reduce((m, f, i) => -sg * Math.cos(f.a + body) > -sg * Math.cos(fil[m].a + body) ? i : m, 0); turns.push([pos[0], pos[1]]); if (turns.length > 40) turns.shift(); } }
    else if (u >= TUM){ st = 0; u = 0; hd = toH; hp = toP; const g = good(); run = lerp(1.7, g > 0 ? 1.7 + 2.3 * g : 1.1, sense); }
    if (st === 1){ const k = ease.inOutCubic(inv(.22, 1, u / TUM)); hd = lerp(fromH, toH, k); hp = lerp(fromP, toP, k); }
    spd = MX.damp(spd, st ? 0 : V0, st ? 9 : 4, dt); lag += Math.atan2(Math.sin(hd - lag), Math.cos(hd - lag)) * (1 - Math.exp(-4.5 * dt));
    const c = Math.cos(hp), v = [Math.cos(hd) * c * spd, Math.sin(hd) * c * spd, Math.sin(hp) * spd]; pos = pos.map((x, i) => x + v[i] * dt); acc += spd * dt; if (acc > .42){ acc = 0; trail.push([...pos, 0]); if (trail.length > TN - 40) trail.shift(); }
    if (Math.hypot(F[0] - pos[0], F[1] - pos[1]) < 3.4){ const a = hd + (R() < .5 ? -1 : 1) * (1.6 + R()); F = [pos[0] + Math.cos(a) * 22, pos[1] + Math.sin(a) * 22]; }
    com += TAU * 1.15 * dt; body += TAU * .16 * dt;
    fil.forEach((f, i) => { const rv = st === 1 && i === who && u < TUM * .72; f.rev = MX.damp(f.rev, rv ? 1 : 0, 11, dt); f.wt = st === 1 && u < TUM * .72 ? (i === who ? 1 : .5 + .1 * ((i * 2) % 5)) : 0; f.w = MX.damp(f.w, f.wt, f.wt ? 7 : 3.4, dt); f.ph += TAU * (rv ? -1.15 : 1.15) * dt; if (!rv) f.ph += Math.atan2(Math.sin(com - f.ph), Math.cos(com - f.ph)) * (1 - Math.exp(-3 * dt)); });
    const lead = nar ? 1.2 : 1.6, tx = pos[0] - Math.cos(lag) * lead, ty = pos[1] - Math.sin(lag) * (nar ? 1.5 : .2); O[0] = MX.damp(O[0], tx, 3.2, dt); O[1] = MX.damp(O[1], ty, 3.2, dt);
  };
  O = [pos[0] - Math.cos(hd), pos[1] - Math.sin(hd)]; for (let i = 0; i < 60; i++) S.sim(1 / 60);
  const p = [0, 0, 0], ax = new T.Vector3(), ay = new T.Vector3(), az = new T.Vector3(), B = new T.Matrix4(), pts = new Float32Array(NP * 3);
  S.frame = () => {
    // 体の向き。体の長い軸を +x に合わせる
    ax.set(Math.cos(hd) * Math.cos(hp), Math.sin(hd) * Math.cos(hp), Math.sin(hp)); az.set(0, 0, 1); ay.crossVectors(az, ax).normalize(); az.crossVectors(ax, ay); B.makeBasis(ax, ay, az); root.quaternion.setFromRotationMatrix(B); root.position.set(pos[0] - O[0], pos[1] - O[1], pos[2]); cell.rotation.x = body;
    const bend = clamp(Math.atan2(Math.sin(lag - hd), Math.cos(lag - hd)), -1.3, 1.3);
    for (const f of fil){
      const an = f.a + body, ca = Math.cos(an), sa = Math.sin(an), k0 = TAU / lerp(PIT, 1.5, f.rev), A = lerp(AMP, .3, f.rev);
      for (let j = 0; j < NP; j++){
        const s = j / (NP - 1) * LEN, x = f.x - s, q = smooth(-.75, -2.5, x), r = lerp(.43 + .1 * smooth(0, .3, s), .055, q), am = A * smooth(.15, 2.1, s), g = f.ph + k0 * -s;
        // 束の中：体にそって後ろへ回り、1本の軸にまとまる
        let X = x, Y = ca * r, Z = sa * r; const b = bend * smooth(.6, 4.5, s), cb = Math.cos(b), sb = Math.sin(b), x0 = X + .8; X = x0 * cb - Y * sb - .8; Y = x0 * sb + Y * cb;
        // ほどけた時：付け根から外へ開く。付け根に近い所から先に開く
        const e = f.w * lerp(1, smooth(0, 1, f.w * 1.6 - s * .1), .6), o = s * .8, ux = f.x - o * .52 - .035 * s * s * .5, ur = .43 + o * .82 - .028 * s * s; X = lerp(X, ux, e); Y = lerp(Y, ca * ur, e); Z = lerp(Z, sa * ur, e);
        // らせんの回り（左巻き）。開いた時は、外向きの軸のまわりに回す
        const cy = Math.cos(g) * am, cz = -Math.sin(g) * am; X += cy * e * .78 * 1; Y += cy * lerp(1, ca * .5, e) - sa * cz * e; Z += cz * lerp(1, 0, e) + cy * sa * .5 * e + ca * cz * e; pts[j * 3] = X; pts[j * 3 + 1] = Y; pts[j * 3 + 2] = Z;
      }
      let nx = 0, ny = ca, nz = sa; for (let j = 0; j < NP; j++){ const a = Math.max(0, j - 1) * 3, b = Math.min(NP - 1, j + 1) * 3; let tx = pts[b] - pts[a], ty = pts[b + 1] - pts[a + 1], tz = pts[b + 2] - pts[a + 2], L = Math.hypot(tx, ty, tz) || 1; tx /= L; ty /= L; tz /= L; const d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L; const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx, rr = lerp(.046, .072, f.rev) * (1 - .4 * j / NP); for (let m = 0; m < NS; m++){ const c = Math.cos(m / NS * TAU), n = Math.sin(m / NS * TAU), vx = nx * c + bx * n, vy = ny * c + by * n, vz = nz * c + bz * n, i = (j * NS + m) * 3; f.Q[i] = vx; f.Q[i + 1] = vy; f.Q[i + 2] = vz; f.P[i] = pts[j * 3] + vx * rr; f.P[i + 1] = pts[j * 3 + 1] + vy * rr; f.P[i + 2] = pts[j * 3 + 2] + vz * rr; } }
      f.g.attributes.position.needsUpdate = f.g.attributes.normal.needsUpdate = true; f.mat.color.copy(VIO).lerp(ORG, f.rev); f.hub.position.set(f.x, ca * .43, sa * .43);
    }
    // エサ：濃い所ほど粒が多い
    let n = 0; const HX = nar ? 7 : 11, HY = nar ? 10 : 7, st2 = .8, x0 = Math.floor((O[0] - HX) / st2), y0 = Math.floor((O[1] - HY) / st2); for (let a = 0; a <= HX * 2 / st2; a++) for (let b = 0; b <= HY * 2 / st2; b++){ const i = x0 + a, j = y0 + b, X = (i + hash(i, j, 1)) * st2, Y = (j + hash(i, j, 2)) * st2, d = Math.hypot(X - F[0], Y - F[1]); if (n < FN && hash(i, j, 3) < .05 + .95 * Math.exp(-d * d / 150)){ const r = .035 + .06 * hash(i, j, 4); M4.makeScale(r, r, r).setPosition(X - O[0], Y - O[1], -1.6 - hash(i, j, 5) * 2.2); food.setMatrixAt(n++, M4); } } food.count = n; food.instanceMatrix.needsUpdate = true;
    n = 0; for (const q of trail){ const r = .045; M4.makeScale(r, r, r).setPosition(q[0] - O[0], q[1] - O[1], q[2] - .5); path.setMatrixAt(n, M4); path.setColorAt(n++, cT); } for (const q of turns){ const r = .12; M4.makeScale(r, r, r).setPosition(q[0] - O[0], q[1] - O[1], -.6); path.setMatrixAt(n, M4); path.setColorAt(n++, ORG); } path.count = n; path.instanceMatrix.needsUpdate = true; if (path.instanceColor) path.instanceColor.needsUpdate = true;
  };
  // 右下の小さな地図：全体の道すじ
  S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); const fs = nar ? 12 : 13, tum = st === 1; say(c, tum ? nar ? `1本が逆回り → ほどけて ${deg}° 曲がる` : `1本が逆に回る → 束がほどけて ${deg}° 向きが変わる` : nar ? '5本が束になり、まっすぐ進む' : '5本が同じ向きに回る → 1つの束になって、まっすぐ進む', '#fff', tum ? '#c03c08' : '#3d3590', 12, 12, fs);
    const ms = nar ? 104 : 132, mx = w - ms - 12, my = h - ms - 12, P = [...trail, [...pos], [F[0], F[1]]], a = P.reduce((m, q) => [Math.min(m[0], q[0]), Math.min(m[1], q[1]), Math.max(m[2], q[0]), Math.max(m[3], q[1])], [1e9, 1e9, -1e9, -1e9]), z = (ms - 30) / Math.max(24, a[2] - a[0], a[3] - a[1]), cx = (a[0] + a[2]) / 2, cy = (a[1] + a[3]) / 2, at = (x, y) => [mx + ms / 2 + (x - cx) * z, my + ms / 2 - (y - cy) * z];
    c.fillStyle = 'rgba(255,255,255,.86)'; c.beginPath(); c.roundRect(mx, my, ms, ms, 6); c.fill(); c.save(); c.clip(); const f = at(F[0], F[1]); for (const [r, al] of [[15, .16], [10, .28], [5, .55], [2, .95]]){ c.fillStyle = `rgba(226,162,12,${al})`; c.beginPath(); c.arc(f[0], f[1], r * z, 0, TAU); c.fill(); } c.strokeStyle = '#3d3590'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.beginPath(); trail.forEach(q => c.lineTo(...at(q[0], q[1]))); c.lineTo(...at(pos[0], pos[1])); c.stroke(); c.fillStyle = '#f4581c'; const t0 = trail[0]; turns.forEach(q => { const e = at(q[0], q[1]); c.beginPath(); c.arc(e[0], e[1], 2.6, 0, TAU); c.fill(); }); const e = at(pos[0], pos[1]); c.fillStyle = '#12827d'; c.beginPath(); c.arc(e[0], e[1], 4.2, 0, TAU); c.fill(); c.restore(); c.fillStyle = '#3d3590'; c.font = `700 12px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('通った道', mx + 7, my + 12); c.restore(); };
}
items.coli = (el) => { const nar = el.clientWidth < 600, C = {}, off = MX.view3(el, (S) => coli(S, C), { cls:'mx-c-small-coli', bg:'#ddd8ee', cam:nar ? [0, -4, 21] : [0, -2.8, 11.6], target:[0, 0, 0], fov:30, fit:nar ? .5 : 1.4, env:.75, sun:2.2, sunAt:[-4, 7, 8], orbit:false, still:1.05, label:'ガラスのような大腸菌。5本のらせんの毛が後ろで束になって進み、1本がオレンジ色になって逆に回ると束がほどけ、体の向きが変わる' }); C.st = MX.panel(el, [['s', 'エサのこさを感じる力', 0, 100, 10, 100, v => v + '%']]); return off; };

/* ---- 項目 ---- */
TABS.push({ id:'small', label:'小さな生き物', icon:'⁂', intro:'虫やカタツムリ、目に見えない菌の、<b>小さな体ならではの動き</b>を集めました。足の順番・体を走る波・ばねの引き金・まわりにつられるリズムなど、どれも決まりは単純です。切り紙・図面・木のおもちゃのような絵にしたので、虫が苦手な人も見やすくなっています。', sections:[
{ title:'足と波で進む', layout:'cards lg', items:[
{ name:'3本ずつで支えるアリの足', en:'Alternating tripod gait', wide:true, h:470, tags:['2D', '切り絵', '歩く', '選べる'], init:items.ant,
  desc:'6本の足を、3本ずつの2組に分けて歩きます。朱の3本が三角形になって紙に止まる間に、青緑の3本が前へ出て、次に役目を入れかえます。足は止まったまま、体だけが三角の上を通りぬける所を見てください。足の多いロボットやキャラクターを、すべらせずに歩かせる手本になります。',
  recipe:[['足の組', '朱＝左前・右中・左後　青緑＝右前・左中・右後（半周ずらす）'], ['組の中のずれ', '前足は0.03周早く、後ろ足は0.03周おそい'], ['足が空中にある時間', 'どの歩き方でも 0.62秒'], ['着いている割合', 'ゆっくり 68%・ふつう 57%・いそぎ足 45%'], ['1周で進む長さ', '体の単位で 0.62・0.92・1.3'], ['ひざ', '付け根と足先から逆運動学で決める'], ['足あと', '役目を終えた三角を点線で残し、うすくしていく']],
  reduce:'朱の3本が三角形に着いた1枚の絵で止まります。',
  prompt:'2Dキャンバスで、上から見たアリの歩き方を切り絵風に作ってください。紙の色は #ecdcba、体は #2a201b、足は2組に色分けし、左前・右中・左後を朱 #d5402a、右前・左中・右後を青緑 #12706f にします。1周の進み 0〜1 を全部の足で共有し、青緑の組だけ 0.5 ずらします。さらに前足を +0.03、後ろ足を −0.03 ずらして、機械のようにそろいすぎないようにします。1周の前半（ふつうの歩きで57%）は足が地面に着いている時間です。この間は足先の座標を地面に固定し、体だけを前へ動かします。残りの0.62秒は空中で、前の着地点から次の着地点へ、なめらかに加減速しながら外へ少しふくらんで運びます。ひざの位置は、付け根と足先から2本の骨の逆運動学で求めます。着いている3本を結んだ三角形をうすく塗り、役目を終えた三角は点線で紙に残します。下には6行の記録を置き、足が着いている間だけ色の帯をのばします。「ゆっくり（着地68%・歩幅0.62）」「ふつう（57%・0.92）」「いそぎ足（45%・1.3）」を選べるようにし、値はゆっくり移します。触角は左右別々のノイズでゆらします。動きを減らす設定では、三角が見える1枚で止めてください。',
  code:"// 1周の前半は地面に固定、後半だけ次の着地点へ運ぶ\nconst p = (phase + leg.off) % 1;             // off：朱 0、青緑 0.5\nif (p < duty) { /* 着地中：leg.x, leg.y を変えない */ }\nelse {\n  const u = (p - duty) / (1 - duty);\n  leg.x = lerp(leg.fromX, nextX, easeInOutSine(u));\n  leg.y = lerp(leg.fromY, nextY, easeInOutSine(u)) - side * Math.sin(Math.PI * u) * 0.1;\n}\nconst knee = ik2(hip.x, hip.y, leg.x, leg.y, thigh, shin);" },
{ name:'足の波が頭へ走るヤスデ', en:'Metachronal wave of legs', wide:true, h:400, tags:['3D', '木のおもちゃ', '波', 'ドラッグ'], init:items.milli,
  desc:'となりの足が、ほんの少しずつ遅れて同じ動きをすると、体の上に波が見えてきます。上がった足だけを赤くしたので、赤い山が尾から頭へ、体よりずっと速く走る様子を追えます。ドラッグで見る向きを変えられます。たくさんの部品を順番に動かす一覧やローディング、鎖のような体の動きに使えます。',
  recipe:[['足の数', '片側31本・左右で62本（前の3対は、歩かずに浮かせる）'], ['となりとのずれ', '体の長さの中に、波が2.93個入る'], ['1本の足の1周', '1.7秒（うち62%は地面に着いている）'], ['1歩の長さ', '0.58（節の間かくは 0.165）'], ['赤い山の速さ', '体が進む速さの約3倍'], ['左右の足', 'ほぼ同時（0.02周だけずらす）'], ['丘', '高さ0.46。足は面に着き、体の高さは前後をならして決める']],
  reduce:'赤い足の山がいくつも並んだ1枚の絵で止まります。',
  prompt:'three.js で、木のおもちゃのようなヤスデを作ってください。背景は #d3d4c2。くるみ色と桜色の輪を交互に31個、0.165ずつ離して並べ、丸い頭と触角、しっぽを付けます。足は1つの節に左右1本ずつの62本で、細い棒2本と丸いひざ・足先です。足の色は #f0d9ab、持ち上がるほど赤 #e8412a に近づけます。足ごとの進み具合は「時間÷1.7秒 ＋ 2.93×節の番号÷27」の小数部分です。0〜0.62 は地面に着いていて、着いた場所の世界座標を変えません。0.62〜1 は持ち上げて前へ運び、高さは sin の山で0.27です。節の番号にずれを付けることで、後ろの足が先に上がり、赤い山が尾から頭へ走って見えます。左右は0.02周だけずらし、前の3対は歩かせずに軽く浮かせます。道には高さ0.46の青い木の丘を7.2おきに置き、足は面の高さに着け、体の高さは前後3点の高さをならして決め、頭から順に乗りこえさせます。道は横へゆるく曲げます。棒と球は InstancedMesh でまとめて描き、1本ずつ色を変えてください。動きを減らす設定では1枚の絵で止めます。',
  code:"// 番号のぶんだけ進みをずらす → 波になる\nconst c = time / 1.7 + 2.93 * n / 27, step = Math.floor(c), p = c - step;\nif (p < 0.62) foot.copy(landing(step, n));       // 着いた点から動かない\nelse {\n  const u = (p - 0.62) / 0.38;\n  foot.lerpVectors(landing(step, n), landing(step + 1, n), easeInOutSine(u));\n  foot.y += 0.27 * Math.sin(Math.PI * u);\n}\ncolor.lerpColors(cream, red, smoothstep(0.05, 0.4, lift));" },
{ name:'カタツムリの足の裏を走る帯', en:'Pedal waves of a snail', wide:true, h:430, tags:['シェーダー', '波', '透ける', 'グラフ'], init:items.snail,
  desc:'ガラスの向こうを歩くカタツムリを、足の裏から見た絵です。暗い帯が尾から頭へ走り、帯が通った所だけがひょいと前へ進みます。赤い点を1つだけ追うと「止まる・進む」の階段なのに、体はなめらかに進みます。少しずつ順番に動かして全体をすべらせる、もようや文字の動きに使えます。',
  recipe:[['帯の間かく', '足の裏の長さの17%（1度に5〜6本見える）'], ['帯が次の帯の場所まで進む時間', '1.25秒'], ['動く時間と止まる時間', '1つの点は32%の時間だけ動き、68%は止まる'], ['1回に進む長さ', '帯の間かくの15%（足の裏の長さの約2.6%）'], ['帯の曲がり', '中央が前へ出た弓なり'], ['赤い点', '下のグラフに、進んだ長さを階段で記録する'], ['点線', '体の動き。止まらずに進む']],
  reduce:'赤い点を帯が通っている1枚の絵で止まります。',
  prompt:'WebGL のフラグメントシェーダーと、上に重ねた2Dキャンバスで、ガラスごしに見たカタツムリの足の裏を作ってください。背景はぼけた緑の庭、奥に茶色のうず巻きのからをぼかして置きます。足の裏は細長いしずく形で、色は明るいベージュ、細かいざらざらと中央の細いすじを付けます。足の裏の長さを1として、暗い茶色の帯を0.17おきに並べ、尾から頭へ1.25秒で1間かくぶん動かします。帯は中央が前へ出た弓なりにします。大事なのは、皮ふの点が帯の中にいる32%の時間だけ前へ進み、残りは地面に止まることです。1回に進む長さは間かくの15%で、体は平均の速さで止まらずに進みます。皮ふのもようも同じ計算でずらし、帯の所だけ縮んで見えるようにします。白い小さな点を散らし、1つだけ赤くして、横の目もりまで点線でつなぎます。下には赤い点の進んだ長さをグラフにし、動く間は赤、止まる間は黒の線で階段を描き、体の動きは点線で重ねます。後ろには白っぽいぬれた道を残します。動きを減らす設定では、赤い点が帯の中にいる1枚で止めてください。',
  code:"// 点 s が帯の中にいる間だけ進む（f = 0.32：動く割合、hop = 0.15）\nconst c = time / 1.25 - s / 0.17, n = Math.floor(c), p = c - n;\nconst move = smoothstep(0, 0.32, p);          // 0.32 を過ぎたら次の帯まで止まる\nconst ground = (n + move) * 0.17 * 0.15;      // 地面から見た位置：階段\nconst body = time / 1.25 * 0.17 * 0.15;       // 体の位置：まっすぐ" },
] },
{ title:'ためる・はじける・ほどける', layout:'cards lg', items:[
{ name:'てんとう虫の折りたたみ羽', en:'Ladybird wing folding', wide:true, h:420, tags:['3D', '折りたたみ', 'ばね', 'ドラッグ'], init:items.lady,
  desc:'背中のさや羽を片方だけ透明にして、下にたたまれたうすい羽を見えるようにしました。開く時は、羽のすじがばねになって一気に伸びます。しまう時は反対に、先にさや羽を閉じ、腹を上下させて少しずつ引きこみます。すばやく開いて、ていねいにしまう部品や、折りたたみの案内に使えます。',
  recipe:[['くり返し', '13秒'], ['さや羽を開く', '0.8秒から。ばね 1.5Hz・減衰比 0.42'], ['折り目', '羽の長さの45%と74%の2本'], ['羽を開く', '2.35秒と2.5秒から。ばね 2.1Hz・0.3 と 2.6Hz・0.28'], ['羽ばたき', '4.1〜7秒に、1秒あたり2.1回（本物よりずっとゆっくり）'], ['先にさや羽を閉じる', '7.7秒から'], ['引きこむ', '8.3〜11.7秒に、腹を4回上下させる']],
  reduce:'うすい羽が開き切った1枚の絵で止まります。',
  prompt:'three.js で、てんとう虫が羽を開いてしまう様子を作ってください。背景は #8dac98。黒い頭と胸、こげ茶の腹、足6本に、背中のさや羽を2枚付けます。左は赤い漆 #c3200f に黒い丸、右は透明な樹脂にして、下の羽が見えるようにします。うすい羽は琥珀色のすじが入った半透明の面で、長さの45%と74%に斜めの折り目を入れます。たたむ形は、折り目より先の点を、折り目の線を軸に回して計算します。折り目には小さな丸みを付けてください。13秒でくり返します。0.8秒にさや羽が、ばね（1.5Hz・減衰比0.42）で上へ開き、1.75秒から羽が横へ回り、2.35秒に1本目、2.5秒に2本目の折り目が、ばね（2.1Hz・0.3 と 2.6Hz・0.28）で行き過ぎながら開きます。4.1〜7秒は、うすい羽だけを1秒に2.1回ゆっくり羽ばたかせ、先を遅らせてしならせます。7.7秒からさや羽を先に閉じ、8.3〜11.7秒に腹を4回上下させ、そのたびに羽を少しずつ折って引きこみます。しまう間は、さや羽の後ろを少し持ち上げてすき間を作ります。動きを減らす設定では、開き切った絵で止めてください。',
  code:"// 折り目より先の点を、折り目を軸に回す（r は折り目の丸み）\nfunction fold(d, y, angle, r) {               // d：折り目からの距離\n  if (d <= 0) return [d, y];\n  const a = Math.min(angle, d / r);           // 丸みの上では少しずつ回る\n  const rest = Math.max(0, d - angle * r);\n  return [r * Math.sin(a) + rest * Math.cos(a) - y * Math.sin(a),\n          r * (1 - Math.cos(a)) + rest * Math.sin(a) + y * Math.cos(a)];\n}\nspring1.to = time > 2.35 ? 0 : Math.PI;       // 開く時は、目標を変えるだけ" },
{ name:'ばねの引き金で跳ぶバッタ', en:'Grasshopper leg catapult', wide:true, h:460, tags:['2D', '図面', 'ばね', 'つまみ'], init:items.hopper,
  desc:'バッタは、筋肉の力でじかに跳ぶのではありません。伸ばす筋肉と曲げる筋肉を同時に引き合わせ、ひざの半月形の板を曲げて力をため、引っかかりを外して一気に放ちます。丸い窓の赤いばねが限界まで曲がる所と、そのあとの速さの差が見どころです。長くためて一瞬で放つボタンや、ゲームのジャンプに使えます。',
  recipe:[['着地してたたむ', '1.75秒までに、すねを104度 → 12度へ'], ['ためる', '約2.4秒。はじめは速く、終わりほどゆっくり曲がる'], ['引っかかりが外れる', '0.3秒'], ['すねが伸びる', '12度 → 146度を 1.1秒（本物の約40分の1の速さ）'], ['ばねが戻る', 'すねが55度を過ぎたら戻り始め、128度で元の形'], ['飛んだあと', '1秒ほどで、ふつうの速さに切りかえて画面の外へ'], ['ためる力', 'つまみで30〜100%（初めは85%）。ばねの曲がりと、飛ぶ速さが変わる']],
  reduce:'ばねが曲がり切った1枚の絵で止まります。',
  prompt:'2Dキャンバスで、バッタの後ろ足のしくみを図面風に作ってください。地は方眼紙 #f1f0e2、線は紺 #1d3340 です。左に大きな丸い窓を置き、ひざの断面を拡大します。中には、伸ばす筋肉（青 #2f6b8c・太い羽のような筋）、曲げる筋肉（黄土 #b27a1f・細い）、もものふちからひざの軸までをつなぐ半月形のばね（うす紅 → 朱 #d93a1e）、腱が引っかかる小さなこぶを描きます。右には全身のバッタを線画で置き、ひざと窓を点線でつなぎます。順番は次の通りです。1）すねを1.75秒までに12度へ折りたたみ、腱をこぶに引っかける。2）2.4秒かけて両方の筋肉が縮み、ばねが曲がり、朱に変わる。曲がり方は 1−(1−k)^2.2 で、終わりほどゆっくりにする。元の形は点線で残し、窓のふちに、ためた量を朱の輪で示す。3）0.3秒で曲げる筋肉がゆるみ、腱がこぶから外れる。4）すねが146度まで1.1秒で伸びて体を前上へ押し出す。はじめ遅く、終わりほど速くし、足先は地面に固定したまま、ひざは逆運動学で求める。この部分は本物の約40分の1の速さだと画面に書く。途中の姿を0.3秒おきにうすい線で残す。5）最後はふつうの速さに戻し、一瞬で画面の外へ飛ばす。ためる力を30〜100%で変えられるつまみを付け、動きを減らす設定では、ばねが曲がり切った絵で止めてください。',
  code:"// ためる：すねは動かず、ばねだけが曲がる\nif (t < release) { knee = 12; bend = power * (1 - (1 - k) ** 2.2); }\nelse {\n  // 放す：足先は地面に固定。付け根までの距離が伸びて、体が押し出される\n  const d = lerp(distAt(25), distAt(146), k ** 1.9);\n  hip.x = foot.x + Math.cos(dir) * d;  hip.y = foot.y - Math.sin(dir) * d;\n  bend = power * (1 - smoothstep(55, 128, knee));\n}" },
{ name:'べん毛の束がほどける大腸菌', en:'Run and tumble', wide:true, h:450, tags:['3D', '追いかけるカメラ', '回転', 'つまみ'], init:items.coli,
  desc:'5本のらせんの毛がそろって回ると、後ろで1つの束になり、まっすぐ進みます。1本だけが逆に回ると束がほどけ、その間に体の向きが変わります。行き先は選べませんが、エサへ近づく時だけ長く進むので、右下の地図では少しずつ近づいていきます。「進む・迷う」の切りかえや、当てずっぽうから答えに近づく説明に使えます。',
  recipe:[['べん毛', '5本。長さ6・らせんの間かく2.5・太さ（半径）0.26'], ['束の時の回転', '1秒に1.15回（本物よりずっとゆっくり）'], ['ほどける時', 'オレンジの1本だけ逆回転し、らせんの間かくが1.5に縮む'], ['向きを変える時間', '1.4秒'], ['変わる角度', '22〜130度（平均70度くらい。左右どちらか）'], ['まっすぐ進む時間', 'エサへ向かう時 1.7〜4秒・離れる時 1.1秒（感じる力100%）'], ['感じる力0%', 'どの向きでも1.7秒。地図の道は、でたらめになる']],
  reduce:'オレンジの1本が逆に回り、束がほどけた1枚の絵で止まります。',
  prompt:'three.js で、大腸菌が泳ぐ様子を作ってください。背景はうすい藤色 #ddd8ee。体は、長さ約2・太さ0.84の両端が丸い筒で、半透明の青緑のガラスにし、中に細い糸のかたまりを入れます。体のまわりの5か所から、紺紫 #3d3590 の細い管を生やします。毎コマ、1本につき68個の点を計算して管を作り直してください。束の時は、付け根から体にそって後ろへ回り、体の後ろで1本の軸に集まり、間かく2.5・半径0.26の左巻きのらせんになります。5本の回る位相をそろえると束に見えます。体は1秒に3.2進みます。向きを変える時は、1本だけオレンジ #f4581c にして逆に回し、間かくを1.5に縮め、外へ開きます。ほかの4本も半分ほどゆるめ、その間に体は進むのをやめて、1.4秒で平均70度くらい（22〜130度）向きを変えます。そのあと位相をそろえ直して束に戻し、後ろの束は体の向きに少し遅れて付いてこさせます。金色の粒をエサとしてまき、ある1点に近いほど多くします。エサの方へ進んでいる時は1.7〜4秒、離れている時は1.1秒で次の向き変えにします。通った道を小さな点、曲がった場所をオレンジの球で残し、カメラはなめらかに追いかけます。右下に、エサの場所と通った道の小さな地図を置きます。エサを感じる力を0〜100%で変えられるようにし、動きを減らす設定では、束がほどけた絵で止めてください。',
  code:"// 良い向きの時だけ、長く進む。曲がる向きはでたらめ\nconst good = heading.dot(toFood);              // 1：まっすぐエサへ\nrunTime = lerp(1.7, good > 0 ? 1.7 + 2.3 * good : 1.1, sense);\n// 束：5本の回転の位相を、共通の位相へ寄せる\nf.phase += TAU * (reversed ? -1.15 : 1.15) * dt;\nif (!reversed) f.phase += angleDiff(common, f.phase) * (1 - Math.exp(-3 * dt));\n// らせんの点（左巻き）\ny = Math.cos(f.phase - k * s) * r;  z = -Math.sin(f.phase - k * s) * r;" },
] },
{ title:'順番と合図', layout:'cards lg', items:[
{ name:'足場を外しながら張るクモの巣', en:'Orb web construction', wide:true, h:440, tags:['SVG', '線を描く', '順番', '拡大'], init:items.web,
  desc:'クモは丸い巣を、枠 → 縦糸 → 足場の糸 → ねばる糸の順に張ります。中から外へ粗く張った黄色い足場を、こんどは外から中へ、細かい糸に置きかえながら外していきます。その入れかわりを、丸い窓で大きく映しました。線を順に描く登場や、下書きから清書へ変わる進み具合の表示に使えます。',
  recipe:[['縦糸', '28本。すき間のいちばん広い所へ、次の1本を足す'], ['足場の糸', '黄 #f0ae3c。中から外へ5周・3.2秒'], ['ねばる糸', '白。外から中へ21周・12秒'], ['見せ場', 'ねばる糸のうち5.2秒を、ゆっくり・約5倍の大きさで見せる'], ['足場を外す所', 'ねばる糸が追いついた所まで。切れはしは縦糸に残す'], ['クモの足', '8本。離れすぎた足から、0.11秒で糸を持ちかえる'], ['完成', '中心へもどって2.6秒待つ']],
  reduce:'足場の糸がねばる糸に置きかわる途中の1枚で止まります。',
  prompt:'SVG で、クモが丸い巣を張る順番を見せてください。地は藍染めの布 #23426c、糸は #f6f0df、クモは #ee6a45 の小さな切り絵風です。左に枝にかけた巣の全体、右に丸い拡大窓を置き、窓がどこを映しているかを細い円と点線で示します。順番は、1）六角形の枠を張る。2）中心から28本の縦糸を張る。次の1本は、いつもすき間がいちばん広い所へ足す。3）中心を0.6秒で固め、黄色 #f0ae3c の足場の糸を、中から外へ5周、3.2秒で張る。4）ねばる糸を、外から中へ21周、12秒で張る。ねばる糸が足場に出会うたびに、その足場を外側から消し、縦糸に短い切れはしだけを残す。はじめと終わりは早送りにし、足場に出会う所の5.2秒はゆっくり進め、窓を約5倍にしてクモを追う。らせんは、縦糸の番号と中心からの割合で点を作り、点と点の間は中心の方へ少したるませます。線は path の d を先頭から途中まで切って伸ばします。クモの足8本は、糸の上に止めておき、体から離れすぎた足から順に0.11秒で持ちかえ、ひざは逆運動学で求めます。左上に今の工程を短い言葉で出し、完成したら中心で2.6秒待ってくり返します。動きを減らす設定では、置きかえの途中で止めてください。',
  code:"// 次の縦糸：いちばん広いすき間へ\nnext = rest.reduce((a, b) => gap(b) > gap(a) ? b : a);\n// らせんの点：縦糸の番号 i と、中心からの割合 u\nconst u = lerp(0.955, 0.27, i / total);         // ねばる糸は外 → 中\nconst p = [hub.x + Math.cos(ang[i % 28]) * len[i % 28] * u,\n           hub.y + Math.sin(ang[i % 28]) * len[i % 28] * u];\n// 足場は、ねばる糸が近づいた所まで外す\nscaffold.setAttribute('d', points.filter(q => q.u < u - 0.03).join(''));" },
{ name:'角度で花を教えるミツバチのダンス', en:'Honeybee waggle dance', wide:true, h:460, tags:['2D', '図解', '8の字', 'つまみ'], init:items.bee,
  desc:'巣の中のハチは、おしりを振ってまっすぐ進み、輪を描いてもどる8の字の踊りで、花の場所を伝えます。真上から何度ずれて進むかが、太陽から何度ずれた方向に花があるかと同じです。左右の赤い扇が同じ角度になる所を見てください。2つの図を同じ色と角度で結ぶ説明や、向きと長さで情報を伝える表示に使えます。',
  recipe:[['角度', '巣板の真上からの角度 ＝ 太陽から花への角度（初めは右へ40度）'], ['距離', 'まっすぐの時間 1秒 ＝ 1km（初めは1.6km）'], ['おしりを振る', '1秒に13回・左右に約17度'], ['もどる輪', '1.7秒。右回りと左回りを交互に'], ['まわりのハチ', '4匹。踊るハチを見ながら、少し遅れて付いていく'], ['地図の線', '踊りのまっすぐと同じ進み具合で、巣箱から花へのびる'], ['つまみ', '花の向き 左右120度まで・距離 0.4〜3km']],
  reduce:'おしりを振って進む途中の、左右の扇がそろった1枚で止まります。',
  prompt:'2Dキャンバスで、ミツバチの8の字ダンスを図解してください。画面を左右に分け、左は六角形の巣板（はちみつ色 #f0b340〜#a9650f）、右は真上から見た野原の地図（#b9c994）です。せまい画面では上下に並べます。左の真ん中で1匹のハチが、太陽の印のある真上から決まった角度だけ傾いた線の上を、おしりを1秒に13回、左右に約17度振りながらまっすぐ進みます。まっすぐ進む時間は、花まで1kmにつき1秒です。終わったら1.7秒で輪を描いて初めの場所へもどり、輪は右回りと左回りを交互にします。ハチのふれた跡を、白い帯の上に赤 #d5305c のぎざぎざの線で残します。まわりの4匹は踊るハチの方を向き、少し遅れて付いていきます。右の地図では、真ん中に巣箱、真上に太陽、1・2・3kmの点線の円を置き、太陽から同じ角度の方向に花を置きます。左の「真上からの角度」と右の「太陽からの角度」を、同じ赤のうすい扇で描き、踊りのまっすぐと同じ進み具合で、巣箱から花へ赤い線をのばしてください。花の向き（左右120度）と距離（0.4〜3km）のつまみを付け、動かしたら踊りを初めからやり直します。動きを減らす設定では、まっすぐ進む途中の絵で止めてください。',
  code:"// 1つの角度から、踊りと地図の両方を描く\nconst dir = { x: Math.sin(angle), y: -Math.cos(angle) };   // 0度＝真上＝太陽\nif (run) {                                    // まっすぐ：1秒 = 1km\n  const k = time / km;\n  bee.x = start.x + dir.x * length * k;  bee.y = start.y + dir.y * length * k;\n  bee.turn = heading + Math.sin(time * 2 * Math.PI * 13) * 0.3;\n} else side = -side;                          // もどる輪は左右交互\nflower.x = hive.x + dir.x * km * pxPerKm;\nflower.y = hive.y + dir.y * km * pxPerKm;" },
{ name:'ばらばらの光がそろうホタル', en:'Synchronous fireflies', wide:true, h:480, tags:['2D', '夜の川', 'そろう', 'つまみ'], init:items.fire,
  desc:'指揮者はいないのに、川のホタルの光がだんだんそろっていきます。1匹ずつが、近くの光に合わせて自分の間かくを少し早めたり、遅らせたりしているだけです。下の記録で、ばらばらの線が縦の帯に変わる所を見てください。たくさんの粒や通知のリズムを、自然にそろえる演出に使えます。',
  recipe:[['ホタル', '54匹。30%は葉に止まり、残りはゆっくり飛ぶ'], ['光る間かく', '西日本 2秒・東日本 4秒を選べる'], ['1匹ずつの違い', '間かくに、前後8%までのばらつき'], ['つられ方', '近い13匹の光に合わせ、そろってきたら全体にも引かれる'], ['そろうまで', 'つられやすさ60%で、10〜15秒ほど'], ['まわりの明るさ', '葉と草を、みんなの光の平均に合わせて明るくする'], ['くり返し', '32秒たつと、ばらばらに戻る（ボタンでも戻せる）']],
  reduce:'全部のホタルがそろって光った1枚の絵で止まります。',
  prompt:'2Dキャンバスで、夜の川のホタルの光がそろっていく様子を作ってください。奥へ細くなる川、両岸の茂みと草、上からかぶさる枝を、青緑の暗い色（#16303a〜#4b7377）で描きます。背景は別のキャンバスに1度だけ描いておきます。同じ形で「照らされた葉」（#8ea63f〜#c9d86a）だけの絵も用意し、ホタル全体の明るさの平均に合わせて足し算で重ねます。ホタルは54匹で、それぞれ0〜1周の位相を持ちます。間かくは2秒（4秒にも切りかえ可）で、1匹ずつ前後8%までばらつかせます。毎コマ、近い13匹との位相の差の sin を平均して自分の進み方に足し、光がそろってきたら、全体の平均の位相にも少し引かれるようにします。光る強さは、位相が0の所で最大になるなめらかな山形にし、完全には点滅させません。光は中心が白っぽい黄緑のぼけた円で、飛ぶものには短い尾、水には細い映りこみを付けます。画面の下には、1行を1匹にした記録を置き、光った時間だけ黄緑の線を右から左へ流します。そろうと縦の帯に見えます。「つられやすさ」0〜100%のつまみと、「ばらばらに戻す」ボタンを付け、32秒たったら自動でも戻します。動きを減らす設定では、そろって光った絵で止めてください。',
  code:"// 近くの光に、少しだけつられる（K：つられやすさ）\nfor (const a of flies) {\n  let pull = 0;\n  for (const b of a.near) pull += Math.sin(b.phase - a.phase);\n  a.next = a.phase + (TAU / period * a.pace + K * pull / a.near.length) * dt;\n}\nfor (const a of flies) a.phase = a.next;\n// 明るさ：位相 0 の前後だけ光る\nconst q = ((a.phase / TAU + 0.5) % 1) - 0.5;\na.light = Math.exp(-((q / 0.15) ** 2));" },
] },
] });

const DAY = '2026年12月23日';
VD.annotate(TABS, {
  '3本ずつで支えるアリの足': { source:[['Wahl ほか 2015（サハラのアリの歩き方）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4439428']], checked:DAY, verify:'3本ずつで支えること、速く走るほど歩幅がのび、着いている時間の割合が半分を下回ること、組の3本が完全には同時でないことを、論文の要旨と抜き書きで確かめました。本物のサハラのアリは、1秒に30回ほども足を動かします。見本の時間と割合は、見やすいように決めた値です。' },
  '足の波が頭へ走るヤスデ': { source:[['キシャヤスデの足の波の研究（arXiv）', 'https://arxiv.org/pdf/2504.04173']], checked:DAY, verify:'波の数2.93・片側30〜31本・左右の足がほぼ同時・前の3対を歩くのに使わないことを、論文で確かめました。本物の1周は約0.76秒で、見本は1.7秒に遅くしています。着地の割合・歩幅・丘は見本用です。' },
  'カタツムリの足の裏を走る帯': { source:[['Lai ほか 2010（カタツムリの足の波）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6514465']], checked:DAY, verify:'帯が尾から頭へ、体より速く走ること、足の裏の一部だけが動き、残りは止まっていることを、論文の要旨と抜き書きで確かめました。動いているのは面積の約20%という報告がありますが、見本は見やすいように32%にしています。帯の数・速さ・1回に進む長さも見本用です。' },
  'てんとう虫の折りたたみ羽': { source:[['Saito ほか 2017（PNAS）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5465895'], ['東京大学の発表', 'https://www.u-tokyo.ac.jp/focus/en/press/p_20170908.html']], checked:DAY, verify:'羽が0.1秒以内に開くこと、しまう時は先にさや羽を閉じて腹を上下させること、研究で透明な樹脂のさや羽を付けて観察したことを、発表と論文の要旨・抜き書きで確かめました。本物の折り目はもっと複雑で、見本は2本に減らしています。時間・ばね・羽ばたきの速さは見本用です。' },
  'ばねの引き金で跳ぶバッタ': { source:[['Burrows と Morris 2001（バッタの蹴り）', 'https://cob.silverchair.com/jeb/article-pdf/204/20/3471/1239037/3471.pdf'], ['跳ぶ速さと時間を引用した論文', 'https://cob.silverchair.com/jeb/article-pdf/219/5/635/1917398/jeb134445.pdf']], checked:DAY, verify:'2つの筋肉を0.3〜1秒ほど同時に縮めること、半月形の板が曲がって力をためること、すねが0.02〜0.03秒で伸びることを確かめました。飛び出す速さは1秒に約3mです。ひざの中の形は、しくみが分かるように単純にした図で、角度・時間・飛ぶ向きは見本用です。' },
  'べん毛の束がほどける大腸菌': { source:[['Wikipedia（Run-and-tumble motion）', 'https://en.wikipedia.org/wiki/Run-and-tumble_motion'], ['べん毛の寸法の研究', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC101988/']], checked:DAY, verify:'まっすぐは約1秒、向き変えは約0.1秒、角度は平均約70度、良い方向では長く進むこと、べん毛の間かくが約2.5マイクロメートル・太さ約0.5マイクロメートルであることを、本文と検索結果の抜き書きで確かめました。見本は、どちらの時間も長くのばし、向き変えはとくにゆっくり見せています。進む速さ・毛の開き方・エサのまき方は見本用です。' },
  '足場を外しながら張るクモの巣': { source:[['Zschokke 1996（巣の張り始め）', 'https://conservation.unibas.ch/team/zschokke/pdf/zschokke1996rsz.pdf'], ['Wikipedia（Spider web）', 'https://en.wikipedia.org/wiki/Spider_web']], checked:DAY, verify:'枠と縦糸のあと、足場の糸を中から外へ張り、ねばる糸を外から中へ張りながら足場を外す、という順番を確かめました。糸の本数・周の数・時間は見本用で、クモの種類によっても違います。' },
  '角度で花を教えるミツバチのダンス': { source:[['ノースカロライナ州立大学（ミツバチの言葉）', 'https://content.ces.ncsu.edu/honey-bee-dance-language'], ['Wikipedia（Waggle dance）', 'https://en.wikipedia.org/wiki/Waggle_dance']], checked:DAY, verify:'真上が太陽の方向にあたること、まっすぐの長さが距離を表し、1秒が約1kmにあたること、左右の輪を交互に描くこと、体を1秒に約13回振ることを確かめました。1秒あたりの距離は、ハチの種類や場所で変わります。もどる輪の時間・振る角度・まわりのハチの数は見本用です。' },
  'ばらばらの光がそろうホタル': { source:[['ウェザーニュース（ゲンジボタルの間かく）', 'https://weathernews.jp/news/202605/270091/'], ['Quanta Magazine（そろうしくみ）', 'https://www.quantamagazine.org/how-do-fireflies-flash-in-sync-studies-suggest-a-new-answer-20220920/']], checked:DAY, verify:'ゲンジボタルの間かくが、西日本で約2秒、東日本で約4秒とされることを確かめました。東西の差がはっきりしなかったという調査の報告もあります。まわりにつられてそろう計算は、同期を説明する代表的な考え方を簡単にした物で、本物のホタルの決まりをそのまま写した物ではありません。匹数・つられ方・ばらつきは見本用です。' },
});
})();
