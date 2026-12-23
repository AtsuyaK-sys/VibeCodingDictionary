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

