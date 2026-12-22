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

TABS.push({ id:'small', label:'小さな生き物', icon:'·', intro:'', sections:[ { title:'仮', layout:'cards lg', items:[
{ name:'アリ', en:'Ant', wide:true, h:470, init:items.ant, tags:['2D'], desc:'', recipe:[], reduce:'', prompt:'', code:'' },
{ name:'クモ', en:'Web', wide:true, h:440, init:items.web, tags:['SVG'], desc:'', recipe:[], reduce:'', prompt:'', code:'' },
{ name:'ヤスデ', en:'Millipede', wide:true, h:400, init:items.milli, tags:['3D'], desc:'', recipe:[], reduce:'', prompt:'', code:'' },
] } ] });
})();
