/* motion-machines — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭
   位置は、歯の数の比・ひもの長さ・体積から計算する。見た目だけの数字を並べない */
(function(){
const { TAU, clamp, lerp, inv, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI, DAY = '2026年12月29日', C = 'nx-motion-machines-';
const F = (px, w = 500) => `${w} ${px}px "Noto Sans JP", system-ui, sans-serif`;
const layer = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const q = c.getContext('2d'); q.scale(d, d); draw(q); return c; };
const poly = (g, P, close) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); };
const line = (g, P, c, w = 1, close) => { poly(g, P, close); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const disc = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.fillStyle = c; g.fill(); };
const ring = (g, x, y, r, c, w = 1) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
const text = (g, t, x, y, px, c, w = 500, al = 'left') => { g.font = F(px, w); g.fillStyle = c; g.textAlign = al; g.fillText(t, x, y); };
// 左上の1行（せまい時は折り返す）。右上の「もう一度」のボタンの分をあける
const cap = (g, S, t, c, x = 16, px = S.w < 600 ? 13 : 15) => { const n = Math.floor((S.w - 58 - x) / px); let y = 27; g.letterSpacing = '0px'; g.font = F(px, 600); while (t){ let k = t.length; if (g.measureText(t).width > S.w - 58 - x){ k = Math.min(n, t.length); const c1 = Math.max(t.lastIndexOf('、', k), t.lastIndexOf('。', k)) + 1; if (c1 > 4) k = c1; } text(g, t.slice(0, k), x, y, px, c, 600); t = t.slice(k); y += px * 1.5; } return y; };
const lin = (g, a, b, ...st) => { const q = g.createLinearGradient(...a, ...b); st.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
const css = () => { if (document.querySelector('style[data-nx="motion-machines"]')) return; const s = document.createElement('style'); s.setAttribute('data-nx', 'motion-machines'); s.textContent = '@media (max-width:640px){' + [360, 400, 440, 480].map((n) => `.stage.${C}h${n}{ --stage-h:${n}px !important; }`).join('') + '}'; document.head.append(s); };
const it = (o) => ({ wide:true, checked:DAY, ...o, stage:o.nh ? `${C}h${o.nh}` : '', init:(el) => { css(); return o.init(el); } });
/* 輪に巻いた、閉じたひも。輪は { x, y, r, d }（d：1＝時計回り、-1＝反時計回り）。戻り値の at(s) は、始まりから s の所の [x, y, 向き] */
function loop(W){
  const n = W.length, T = W.map((a, i) => { const b = W[(i + 1) % n], dx = b.x - a.x, dy = b.y - a.y, D = Math.hypot(dx, dy), p = a.d * a.r, q = b.d * b.r, f = Math.atan2(dy, dx) - Math.asin(clamp((q - p) / D, -1, 1)), nx = Math.sin(f), ny = -Math.cos(f); return { f, a:[a.x + p * nx, a.y + p * ny], b:[b.x + q * nx, b.y + q * ny] }; });
  const seg = []; let L = 0;
  for (let i = 0; i < n; i++){ const c = W[i], i0 = T[(i + n - 1) % n].b, o0 = T[i].a, a0 = Math.atan2(i0[1] - c.y, i0[0] - c.x), a1 = Math.atan2(o0[1] - c.y, o0[0] - c.x), sw = c.d > 0 ? mod(a1 - a0, TAU) : -mod(a0 - a1, TAU), l1 = Math.abs(sw) * c.r, l2 = Math.hypot(T[i].b[0] - o0[0], T[i].b[1] - o0[1]); seg.push({ s:L, l:l1, c, a0, sw }); L += l1; seg.push({ s:L, l:l2, p:o0, f:T[i].f }); L += l2; }
  const at = (s) => { s = mod(s, L); let k = seg.length - 1; while (k > 0 && seg[k].s > s) k--; const q = seg[k], u = s - q.s; if (q.c){ const a = q.a0 + (q.l ? q.sw * u / q.l : 0); return [q.c.x + Math.cos(a) * q.c.r, q.c.y + Math.sin(a) * q.c.r, a + PI / 2 * q.c.d]; } return [q.p[0] + Math.cos(q.f) * u, q.p[1] + Math.sin(q.f) * u, q.f]; };
  return { L, seg, at };
}
const trace = (g, B) => { g.beginPath(); B.seg.forEach((q, i) => { if (q.c) g.arc(q.c.x, q.c.y, q.c.r, q.a0, q.a0 + q.sw, q.sw < 0); else g.lineTo(q.p[0] + Math.cos(q.f) * q.l, q.p[1] + Math.sin(q.f) * q.l); }); g.closePath(); };

/* ---------- ウォームギア ---------- 歯 24 枚。ねじが1回まわると、輪は条数ぶんの歯だけ進む */
function worm(el){ const P = MX.panel(el, [['z', 'ねじの山の本数', ['1本巻き', '2本巻き', '3本巻き'], 0]]); return MX.view2(el, (S) => {
  const { g, w, h, dpr } = S, nar = w < 600, INK = '#10222c', HOT = '#d9480f', N = 24, Rw = nar ? 108 : 190, r = Rw * .3, p = TAU * Rw / N, a = p * .3, cx = w * (nar ? .5 : .56), wy = h - r - a - (nar ? 16 : 22), cy = wy - r - Rw, x0 = nar ? 16 : cx - Rw * 1.28, x1 = nar ? w - 16 : cx + Rw * 1.28;
  const tooth = (q, j) => { const b = PI / 2 - (j + .5) * TAU / N, k = TAU / N; for (const [f, d] of [[-.3, -1], [-.23, -.2], [-.13, .9], [.13, .9], [.23, -.2], [.3, -1]]) q.lineTo(Math.cos(b + f * k) * (Rw + d * a) + Rw + 30, Math.sin(b + f * k) * (Rw + d * a) + Rw + 30); };
  // 輪は1回だけ描いて、回して貼る
  const wheel = layer(Rw * 2 + 60, Rw * 2 + 60, dpr, (q) => { const o = Rw + 30; q.beginPath(); for (let j = 0; j < N; j++) tooth(q, j); q.closePath(); q.fillStyle = '#cfdade'; q.fill(); q.strokeStyle = INK; q.lineWidth = 1.25; q.stroke();
    for (let i = 0; i < 46; i++){ const R = Rw * (.2 + .7 * i / 46); q.beginPath(); q.arc(o, o, R, i * .7, i * .7 + TAU * (.55 + .4 * Math.abs(noise(i * .9)))); q.strokeStyle = `rgba(16,34,44,${.1 + .32 * Math.pow(Math.abs(Math.sin(i * .23)), 2)})`; q.lineWidth = 1; q.stroke(); }
    q.beginPath(); for (let i = 0; i < 480; i++){ const b = i / 480 * TAU, l = .035 + .045 * Math.abs(Math.sin(b * 1.5 + .6)); q.moveTo(o + Math.cos(b) * Rw * .915, o + Math.sin(b) * Rw * .915); q.lineTo(o + Math.cos(b) * Rw * (.915 - l), o + Math.sin(b) * Rw * (.915 - l)); } q.strokeStyle = 'rgba(16,34,44,.6)'; q.stroke();
    q.beginPath(); tooth(q, 0); q.closePath(); q.fillStyle = HOT; q.fill(); disc(q, o, o, Rw * .17, '#dfe7e9'); ring(q, o, o, Rw * .17, INK, 1.25); });
  let rot = 0, spin = .5, push = 0, held = false;
  S.sim = (dt) => { const z = P.z + 1; held = S.ptr.down; const back = held && z === 1; push = damp(push, back ? 1 : 0, back ? 14 : 9, dt); spin = damp(spin, held ? (back ? 0 : -1.5) : .5, 5, dt); rot += spin * dt; };
  const H = (f) => a * (1 - 2 * clamp((Math.abs(f) - .16) / .18));
  const body = lin(g, [0, wy - r - a], [0, wy + r + a], [0, '#aebdc4'], [.28, '#f2f6f6'], [.62, '#b9c7cc'], [1, '#75898f']);
  S.frame = (dt, t) => { const z = P.z + 1, ph = mod(rot * z, 1), wa = -rot * z * TAU / N - push * (.012 + .004 * Math.sin(t * 60));
    g.fillStyle = '#dfe7e9'; g.fillRect(0, 0, w, h);
    g.save(); g.translate(cx, cy); g.rotate(wa); g.drawImage(wheel, -Rw - 30, -Rw - 30, Rw * 2 + 60, Rw * 2 + 60); g.restore();
    // ねじ：軸のまわりを回る線を、山の形に合わせて太らせる
    g.fillStyle = lin(g, [0, wy - r * .62], [0, wy + r * .62], [0, '#9fb0b7'], [.3, '#eef3f3'], [1, '#6d8188']); g.fillRect(0, wy - r * .55, w, r * 1.1); line(g, [[0, wy - r * .55], [w, wy - r * .55]], INK); line(g, [[0, wy + r * .55], [w, wy + r * .55]], INK);
    g.save(); g.beginPath(); g.rect(x0, wy - r - a - 2, x1 - x0, (r + a) * 2 + 4); g.clip();
    const K0 = Math.floor((x0 - cx) / p) - z - 2, K1 = Math.ceil((x1 - cx) / p) + 2, up = [], dn = []; for (let k = K0; k <= K1; k++) for (const f of [-.34, -.16, .16, .34]){ up.push([cx + (k + f + ph) * p, wy - r - H(f)]); dn.unshift([cx + (k + f + ph + z / 2) * p, wy + r + H(f)]); }
    poly(g, [...up, ...dn], 1); g.fillStyle = body; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.25; g.stroke();
    for (const [f0, f1, n, al] of [[-.34, -.16, 5, .3], [-.13, .13, 4, .13], [.16, .34, 9, .8], [.38, .62, 4, .42]]){ g.beginPath(); for (let k = K0; k <= K1; k++) for (let m = 0; m < n; m++){ const f = lerp(f0, f1, m / (n - 1)), R = r + H(f > .5 ? f - 1 : f); for (let i = 0; i <= 14; i++){ const q = i / 14 * PI, x = cx + (k + f + ph + z * q / TAU) * p, y = wy - R * Math.cos(q); i ? g.lineTo(x, y) : g.moveTo(x, y); } } g.strokeStyle = `rgba(16,34,44,${al})`; g.lineWidth = 1; g.stroke(); }
    g.restore(); for (const x of [x0, x1]) line(g, [[x, wy - r - a], [x, wy + r + a]], INK, 1.25);
    if (!nar){ text(g, `${N / z}`, 14, h * .47, 104, INK, 200); text(g, '回転で、輪が1回転', 20, h * .47 + 28, 14, INK); }
    cap(g, S, held ? (z === 1 ? '輪から回そうとしても、動かない' : '坂が急なので、輪からでも回ってしまう') : nar ? `ねじ${N / z}回転で、輪が1回転` : '押すと、輪のほうから回そうとする', INK); };
}, { still:2.2, label:'横に置いたねじが回り、かみ合った24枚歯の輪が少しずつ回る、銅版画ふうの絵' }); }

/* ---------- ねじは、巻いた坂 ---------- 半径 5mm の軸。絵の寸法は、mm にそろえた本当の比 */
function screw(el){ const P = MX.panel(el, [['l', '1回転で進む長さ', 1, 8, .5, 3, (v) => v.toFixed(1) + 'mm']]); return MX.view2(el, (S) => {
  const { g, w, h } = S, nar = w < 600, R = nar ? 29 : 60, mm = R / 5, r = R * .8, cx = nar ? 54 : w * .2, B = TAU * R, rx = nar ? 100 : Math.min(cx + R + 70, w - B - 24), ry = h * (nar ? .74 : .7), YE = '#f2b632', PALE = '#e4ebee';
  const lit = lin(g, [cx - R, 0], [cx + R, 0], [0, '#5d6c75'], [.24, '#f4f8f9'], [.5, '#a9b8c0'], [.86, '#4c5b64'], [1, '#7d8c95']), dark = lin(g, [cx - R, 0], [cx + R, 0], [0, '#26323a'], [.26, '#8d9ca5'], [.55, '#4a5962'], [1, '#1d272e']);
  const nutG = lin(g, [cx - R * 1.72, 0], [cx + R * 1.72, 0], [0, '#6d5a2a'], [.21, '#b78f35'], [.22, '#e9c35a'], [.45, '#fbe49a'], [.78, '#c99c3a'], [.79, '#7f642a'], [1, '#4d3d1b']);
  let u = 0, dir = 1, wait = .4, L = 3 * mm;
  S.sim = (dt) => { L = damp(L, P.l * mm, 8, dt); if ((wait -= dt) > 0) return; const top = (h * .5) / L; u += dir * dt / 2.6; if (u > top){ u = top; dir = -1; wait = .5; } if (u < 0){ u = 0; dir = 1; wait = .5; } };
  S.frame = () => { g.fillStyle = '#1c282f'; g.fillRect(0, 0, w, h); const y0 = h + L, n = Math.ceil(h / L) + 3, ph = mod(u, 1) * L, arc = (rad, y, rev) => { for (let i = 0; i <= 12; i++){ const q = (rev ? 1 - i / 12 : i / 12) * PI - PI / 2; g.lineTo(cx + rad * Math.sin(q), y - L * q / TAU); } };
    g.save(); g.beginPath(); g.rect(cx - R - 2, 0, R * 2 + 4, h); g.clip(); for (let k = n; k >= -1; k--){ const y = y0 - k * L - ph; g.beginPath(); arc(r, y - L / 2); arc(R, y, 1); g.closePath(); g.fillStyle = lit; g.fill(); g.beginPath(); arc(R, y); arc(r, y + L / 2, 1); g.closePath(); g.fillStyle = dark; g.fill(); g.beginPath(); arc(R, y); g.strokeStyle = 'rgba(240,248,250,.75)'; g.lineWidth = 1; g.stroke(); } g.restore();
    // ナット：回らないように押さえてあるので、山に押されて動く
    const ny = h * .8 - u * L, nh = nar ? 32 : 62, W = R * 1.72; g.fillStyle = nutG; g.beginPath(); g.moveTo(cx - W, ny - nh * .42); g.quadraticCurveTo(cx - W * .79, ny - nh * .56, cx - W * .58, ny - nh * .44); g.quadraticCurveTo(cx, ny - nh * .62, cx + W * .58, ny - nh * .44); g.quadraticCurveTo(cx + W * .79, ny - nh * .56, cx + W, ny - nh * .42); g.lineTo(cx + W, ny + nh * .42); g.quadraticCurveTo(cx + W * .79, ny + nh * .56, cx + W * .58, ny + nh * .44); g.quadraticCurveTo(cx, ny + nh * .62, cx - W * .58, ny + nh * .44); g.quadraticCurveTo(cx - W * .79, ny + nh * .56, cx - W, ny + nh * .42); g.closePath(); g.fill();
    // ほどいた坂：底辺は軸の1周、高さは1回転で進む長さ
    const f = mod(u, 1), bx = rx + f * B, by = ry - f * L; for (let k = 6; k >= 1; k--) line(g, [[rx, ry - k * L], [rx + B, ry - (k + 1) * L]], `rgba(242,182,50,${.34 - k * .05})`);
    poly(g, [[rx, ry], [rx + B, ry - L], [rx + B, ry]], 1); g.fillStyle = lin(g, [rx, 0], [rx + B, 0], [0, '#a87a17'], [1, YE]); g.fill(); line(g, [[rx, ry + 9], [rx + B, ry + 9]], PALE); for (const x of [rx, rx + B]) line(g, [[x, ry + 5], [x, ry + 13]], PALE);
    text(g, nar ? '軸の1周 31.4mm' : '軸の1周をまっすぐに伸ばした長さ 31.4mm', rx, ry + 29, 12, PALE); line(g, [[cx + R, by], [rx, ry - f * L]], 'rgba(242,182,50,0)'); disc(g, bx, by - 7, 7, PALE); g.setLineDash([2, 4]); line(g, [[cx + (nar ? 0 : W), ny], [bx, ny]], 'rgba(228,235,238,.4)'); line(g, [[bx, Math.min(ny, by - 14)], [bx, Math.max(ny, by - 14)]], 'rgba(228,235,238,.4)'); g.setLineDash([]);
    const deg = Math.atan(L / B) * 180 / PI; if (!nar) text(g, `${deg.toFixed(1)}°`, rx + B, h * .3, 76, YE, 200, 'right'); else text(g, `${deg.toFixed(1)}°`, w - 14, h * .34, 46, YE, 200, 'right'); text(g, '巻いてある坂の、かたむき', nar ? w - 14 : rx + B, (nar ? h * .34 : h * .3) + 22, 12, PALE, 500, 'right');
    cap(g, S, `1回転で ${P.l.toFixed(1)}mm。山は、巻きつけた坂`, PALE, nar ? 100 : rx); };
}, { still:4.2, label:'銀色のねじの上をナットが動き、右に、ねじの山をほどいた坂が並ぶ絵' }); }

/* ---------- 差動滑車 ---------- 大きい輪 R と小さい輪 r は、つながって回る。荷は (R − r)×角度÷2 だけ上がる */
function hoist(el){ const P = MX.panel(el, [['q', '小さい輪 ÷ 大きい輪', .6, .95, .05, .85, (v) => v.toFixed(2)]]); return MX.view2(el, (S) => {
  const { g, w, h, dpr } = S, nar = w < 600, INK = '#17191a', R = nar ? 46 : 62, cx = nar ? w * .36 : w * .46, cy = nar ? 122 : 74, pitch = R * .23, bw = nar ? 150 : 230, bh = nar ? 92 : 92, lift = h * (nar ? .2 : .2), low = h - bh - 34;
  const block = layer(bw, bh, dpr, (q) => { q.fillStyle = '#2a2d2e'; q.fillRect(0, 0, bw, bh); const rn = rng(5); for (let i = 0; i < 2600; i++){ q.fillStyle = rn() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.16)'; q.fillRect(rn() * bw, rn() * bh, 1 + rn() * 1.6, 1); } q.fillStyle = 'rgba(255,255,255,.12)'; q.fillRect(0, 0, bw, 2); text(q, '1000', 14, bh - 18, nar ? 46 : 70, '#e9eae6', 800); text(q, 'kg', bw - 16, bh - 18, 16, '#e9eae6', 600, 'right'); });
  let th = 0, q = .85, up = 0, dir = 1, wait = .3, pull = 0; const V = nar ? 120 : 160;
  S.sim = (dt) => { q = damp(q, P.q, 6, dt); if ((wait -= dt) > 0) return; const d = dir * dt * V / R * (dir < 0 ? 3 : 1); th += d; up += (1 - q) * R * d / 2; pull += R * d; if (up > lift){ dir = -1; wait = .8; } if (up < 0){ up = 0; pull = 0; dir = 1; wait = .5; } };
  const wheel = (r, c, n, a) => { disc(g, cx, cy, r + 5, c); ring(g, cx, cy, r, 'rgba(255,255,255,.35)'); g.beginPath(); for (let i = 0; i < n; i++){ const b = a + i * TAU / n; g.moveTo(cx + Math.cos(b) * r * .3, cy + Math.sin(b) * r * .3); g.lineTo(cx + Math.cos(b) * r * .82, cy + Math.sin(b) * r * .82); } g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1; g.stroke(); };
  S.frame = () => { g.fillStyle = '#c4cac7'; g.fillRect(0, 0, w, h); const r = R * q, lr = (R + r) / 2, lx = cx + (r - R) / 2, ly = low - 34 - up - lr * .2, bot = h - 42 - lr;
    // 1本の輪になった鎖の道：大きい輪 → 荷の輪 → 小さい輪 → たれた輪
    const seg = []; let L = 0; const add = (l, f) => { seg.push([L, f, l]); L += l; };
    add(PI * R, (u) => [cx + Math.cos(-u / R) * R, cy + Math.sin(-u / R) * R, -u / R - PI / 2]); add(ly - cy, (u) => [cx - R, cy + u, PI / 2]); add(PI * lr, (u) => [lx - Math.cos(u / lr) * lr, ly + Math.sin(u / lr) * lr, PI / 2 - u / lr]); add(ly - cy, (u) => [cx + r, ly - u, PI / 2]); const s0 = L; add(PI * r, (u) => [cx + Math.cos(-u / r) * r, cy + Math.sin(-u / r) * r, -u / r - PI / 2]); add(bot - cy, (u) => [cx - r, cy + u, PI / 2]); const s1 = L; add(PI * lr, (u) => [cx + (R - r) / 2 - Math.cos(u / lr) * lr, bot + Math.sin(u / lr) * lr, PI / 2 - u / lr]); add(bot - cy, (u) => [cx + R, bot - u, PI / 2]);
    if (nar) line(g, [[0, 60.5], [w, 60.5]], INK); line(g, [[cx, nar ? 60 : 0], [cx, cy]], INK, 5); disc(g, lx, ly, lr - 5, '#5c6462'); ring(g, lx, ly, lr * .5, 'rgba(255,255,255,.35)'); line(g, [[lx, ly], [lx, low - up]], INK, 6); disc(g, lx, ly, 6, '#d6dad7');
    const chain = (a, b) => { for (let s = Math.ceil(a / pitch) * pitch - mod(R * th, pitch * 2); s < b; s += pitch){ if (s < a) continue; let k = seg.length - 1; while (k && seg[k][0] > s) k--; const [x, y, f] = seg[k][1](s - seg[k][0]), odd = Math.round((s + mod(R * th, pitch * 2)) / pitch) % 2; g.save(); g.translate(x, y); g.rotate(f); g.beginPath(); if (odd){ g.moveTo(-pitch * .62, 0); g.lineTo(pitch * .62, 0); g.lineWidth = pitch * .28; } else { g.ellipse(0, 0, pitch * .7, pitch * .38, 0, 0, TAU); g.lineWidth = pitch * .2; } g.strokeStyle = INK; g.stroke(); g.restore(); } };
    wheel(R, '#3c4240', 9, th); wheel(r, '#6b7472', 9, th); disc(g, cx, cy, 7, '#d6dad7'); chain(0, s0); chain(s0, L);
    // 引く手の向き
    const hx = cx + R + 22, hy = cy + 40 + mod(pull * .5, 60); if (dir > 0 && wait <= 0){ line(g, [[hx, hy], [hx, hy + 46]], '#b3261e', 2); line(g, [[hx - 6, hy + 38], [hx, hy + 47], [hx + 6, hy + 38]], '#b3261e', 2); }
    g.drawImage(block, lx - bw / 2, low - up, bw, bh); line(g, [[0, h - 34 + .5], [w, h - 34 + .5]], INK); g.setLineDash([2, 4]); line(g, [[lx + bw / 2 + 8, low], [w - 16, low]], INK); g.setLineDash([]); if (up > 6) line(g, [[lx + bw / 2 + 16, low], [lx + bw / 2 + 16, low - up]], '#b3261e', 2);
    const MA = 2 / (1 - P.q), tx = nar ? w - 14 : w * .64; if (nar){ text(g, `${Math.round(MA)}分の1`, tx, 196, 28, INK, 300, 'right'); text(g, 'の力で上がる', tx, 216, 12, INK, 500, 'right'); } else { g.letterSpacing = '-3px'; text(g, `${Math.round(MA)}分の1`, tx, h * .42, 76, INK, 200); g.letterSpacing = '0px'; text(g, 'の力で持ち上がる（こすれを数えない時）', tx + 4, h * .42 + 28, 14, INK); }
    cap(g, S, `鎖を ${(pull / 100).toFixed(1)}m 引いて、荷は ${(up / 100).toFixed(2)}m 上がった`, INK); };
}, { still:7, label:'大きさが少しちがう2つの輪に1本の鎖をかけ、1000kgの荷をゆっくり持ち上げる絵' }); }

/* ---------- 油圧ジャッキ ---------- 同じ油の量が動く：細い筒の1回 × 細い面積 ＝ 太い筒の上がり × 太い面積 */
function jack(el){ const P = MX.panel(el, [['n', '太い筒の面積は、細い筒の', 8, 48, 4, 24, (v) => v + '倍']]); return MX.view2(el, (S) => {
  const { g, w, h, dpr } = S, nar = w < 600, OIL = '#e79a2b', PALE = '#dfe6e2', k = nar ? .84 : 1.2, D = 150 * k, st = 64 * k, base = h - (nar ? 40 : 34), chan = 20 * k, X = nar ? w * .665 : w * .5, px = X - D / 2 - 96 * k, cylH = nar ? 118 : 140, t0 = base - chan, maxUp = nar ? 40 : 52;
  const hatch = layer(12, 12, dpr, (q) => { q.fillStyle = '#26332f'; q.fillRect(0, 0, 12, 12); });
  let ph = 0, y = 0, up = 0, n = 24, rel = 0, moved = 0, cnt = 0;
  S.sim = (dt) => { n = damp(n, P.n, 7, dt); if (rel > 0){ up = Math.max(0, up - maxUp * dt / 1.8); if (up === 0){ rel = 0; ph = 0; cnt = 0; } return; } const o = ph; ph += dt / 1.25; const f = mod(ph, 1), q = f < .55 ? ease.inOutSine(f / .55) : 1 - ease.inOutSine((f - .55) / .45); if (f < .55 && q > y) { up += (q - y) * st / n; moved += (q - y) * 60; } y = q; if (Math.floor(ph) > Math.floor(o)) cnt++; if (up > maxUp) rel = 1; };
  const steel = (x, y0, a, b) => { g.save(); g.beginPath(); g.rect(x, y0, a, b); g.clip(); g.fillStyle = '#22302c'; g.fillRect(x, y0, a, b); g.beginPath(); for (let i = -b; i < a; i += 6){ g.moveTo(x + i, y0 + b); g.lineTo(x + i + b, y0); } g.strokeStyle = 'rgba(190,212,202,.42)'; g.lineWidth = 1; g.stroke(); g.restore(); g.strokeStyle = PALE; g.lineWidth = 1.25; g.strokeRect(x, y0, a, b); };
  S.frame = (dt, t) => { g.fillStyle = '#131c1a'; g.fillRect(0, 0, w, h); const d = D / Math.sqrt(n), wall = 9 * k, press = rel ? 0 : mod(ph, 1) < .55, py = t0 - st - 10 * k + y * st, oilG = lin(g, [0, t0 - cylH], [0, base], [0, '#f3b754'], [1, '#b86b12']);
    // 油：細い筒・通り道・太い筒
    g.fillStyle = oilG; g.fillRect(px - d / 2, py, d, t0 - py + 2); g.fillRect(px - d / 2, t0, X + D / 2 - px + d / 2, chan); const top = t0 - 22 * k - up; g.fillRect(X - D / 2, top, D, t0 - top + 2);
    // 流れの線
    g.beginPath(); for (let i = 0; i < 26; i++){ const x = px + mod(i * 37 + moved * k * 2.2, X + D * .4 - px), yy = t0 + 4 + (i * 7 % (chan - 8)); g.moveTo(x, yy); g.lineTo(x + 12 * k, yy); } g.strokeStyle = `rgba(60,28,0,${press ? .75 : .25})`; g.lineWidth = 1; g.stroke();
    // 筒の壁と底
    steel(px - d / 2 - wall, t0 - st - 30 * k, wall, st + 30 * k); steel(px + d / 2, t0 - st - 30 * k, wall, st + 30 * k); steel(X - D / 2 - wall * 1.4, t0 - cylH, wall * 1.4, cylH); steel(X + D / 2, t0 - cylH, wall * 1.4, cylH + chan); steel(px - d / 2 - wall, base, X + D / 2 + wall * 1.4 - px + d / 2 + wall, 14); steel(px + d / 2 + wall, t0 - 12 * k, X - D / 2 - wall * 1.4 - px - d / 2 - wall, 12 * k);
    // 逆もどりを止める玉
    const vx = lerp(px + d / 2, X - D / 2, .62), open = press ? 1 : 0; line(g, [[vx - 7 * k, t0], [vx, t0 + chan * .3], [vx, t0 + chan * .7], [vx - 7 * k, t0 + chan]], PALE, 1.25); disc(g, vx + (6 + 9 * open) * k, t0 + chan / 2, chan * .34, PALE);
    // 細いピストンと、うで
    g.fillStyle = lin(g, [px - d / 2, 0], [px + d / 2, 0], [0, '#6f837b'], [.35, '#f1f6f3'], [1, '#5b6e67']); g.fillRect(px - d / 2, py - 9, d, 9); g.fillRect(px - d * .22, py - 70 * k, d * .44, 64 * k); const jx = px + 40 * k, jy = t0 - st - 74 * k, ex = Math.max(18, px - (nar ? 60 : 200)), sl = (py - 70 * k - jy) / (px - jx); line(g, [[jx, jy], [ex, jy + sl * (ex - jx)]], PALE, 4 * k); disc(g, jx, jy, 4, OIL); line(g, [[jx, jy], [jx, t0 - st - 30 * k]], PALE, 1.25); disc(g, ex, jy + sl * (ex - jx), 7 * k, OIL);
    // 太いピストンと、のせた荷
    g.fillStyle = lin(g, [X - D / 2, 0], [X + D / 2, 0], [0, '#5b6e67'], [.3, '#f1f6f3'], [.7, '#9db0a8'], [1, '#4b5d56']); g.fillRect(X - D / 2, top - 14, D, 14); g.fillRect(X - D * .34, top - 14 - cylH * .72, D * .68, cylH * .74); const ly = top - 14 - cylH * .72, lw = nar ? 172 : 350, lh = nar ? 58 : 74; g.fillStyle = PALE; g.fillRect(X - lw / 2, ly - lh, lw, lh); text(g, `${P.n * 50}`, X - lw / 2 + 12, ly - 12, nar ? 38 : 58, '#131c1a', 800); text(g, 'kg', X + lw / 2 - 12, ly - 13, 14, '#131c1a', 600, 'right');
    if (!nar){ g.setLineDash([2, 4]); const y1 = t0 - 22 * k - 14 - cylH * .72; line(g, [[X + lw / 2 + 6, y1], [w - 24, y1]], 'rgba(223,230,226,.7)'); g.setLineDash([]); } if (!nar){ text(g, `${(32 / P.n).toFixed(1)}mm`, w - 24, h * .74, 64, OIL, 200, 'right'); text(g, '1回押して上がる高さ', w - 24, h * .74 + 26, 13, PALE, 500, 'right'); text(g, '50kg 分の力で押す', 18, h - 30, 13, PALE); } else { text(g, `1回で ${(32 / P.n).toFixed(1)}mm 上がる`, 16, h * .27, 22, OIL, 300); }
    cap(g, S, rel ? '弁をゆるめる。油が戻って、荷が下りる' : press ? `${cnt + 1}回目：押した油が、太い筒へ入る` : `${cnt + 1}回目：玉がふさいで、荷は下がらない`, PALE); };
}, { still:6.2, label:'細い筒を何度も押すと、同じ量の油が太い筒へ入り、重い荷が少しずつ上がる断面図' }); }

/* ---------- クラッチ ---------- 2枚の円板の速さを、こすれの力で近づける。差がある間だけ、すべる */
function clutch(el){ let touched = false; const P = MX.panel(el, [['p', 'ペダル（右ほど深く踏む）', 0, 100, 1, 100, (v) => v + '%']], () => { touched = true; }); return MX.view2(el, (S) => {
  const { g, w, h } = S, nar = w < 600, INK = '#1b1c20', BL = '#1f4fd1', RE = '#c8391b', R = nar ? 88 : Math.min(158, h * .41), sq = .4, cx = nar ? w * .46 : w * .27, cy = nar ? 160 : h * .54, N = 72;
  let a = 0, b = 0, we = 9, ww = 0, ped = 1, slip = true; const log = [];
  S.sim = (dt, t) => { const c = mod(t, 11), auto = track([[0, 1], [1.2, 1], [4.6, .38, ease.inOutSine], [5.6, 0], [8.6, 0], [9, 1], [11, 1]], c); ped = damp(ped, touched ? P.p / 100 : auto, 14, dt); if (!touched) P.p = Math.round(ped * 100);
    const grip = 15 * Math.pow(clamp((.82 - ped) / .82), 1.2), n = 4; for (let i = 0; i < n; i++){ const d = we - ww, tf = grip * Math.tanh(d * 6), k = dt / n; we += ((9 - we) * 2.2 - tf * .55) * k; ww += (tf * .42 - ww * (ped > .85 ? .9 : .06)) * k; } slip = Math.abs(we - ww) > .12; a += we * dt * .55; b += ww * dt * .55; log.push([we, ww]); if (log.length > 420) log.shift(); };
  const plate = (x, ang, col, R, face, ln) => { g.save(); g.translate(x, cy); g.scale(sq, 1); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fillStyle = face; g.fill(); g.restore();
    g.beginPath(); for (let i = 0; i < N; i++){ const q = ang + i * TAU / N; g.moveTo(x + Math.cos(q) * R * .34 * sq, cy + Math.sin(q) * R * .34); g.lineTo(x + Math.cos(q) * R * .97 * sq, cy + Math.sin(q) * R * .97); } g.strokeStyle = ln; g.lineWidth = 1; g.stroke();
    g.beginPath(); g.ellipse(x, cy, R * sq, R, 0, 0, TAU); g.strokeStyle = INK; g.lineWidth = 1.25; g.stroke(); g.beginPath(); for (const d of [-.09, .09]){ const q = ang + d; g.lineTo(x + Math.cos(q) * R * .34 * sq, cy + Math.sin(q) * R * .34); } for (const d of [.09, -.09]){ const q = ang + d; g.lineTo(x + Math.cos(q) * R * sq, cy + Math.sin(q) * R); } g.closePath(); g.fillStyle = col; g.fill(); };
  const rim = (x, d, col, r = R) => { g.beginPath(); g.ellipse(x, cy, r * sq, r, 0, PI / 2, PI * 1.5); g.ellipse(x + d, cy, r * sq, r, 0, PI * 1.5, PI / 2, true); g.closePath(); g.fillStyle = col; g.fill(); };
  const metal = lin(g, [0, cy - R], [0, cy + R], [0, '#8b8c90'], [.2, '#e6e6e4'], [.55, '#77787d'], [1, '#2e2f34']), rod = lin(g, [0, cy - 9], [0, cy + 9], [0, '#6c6d72'], [.35, '#f4f4f2'], [1, '#3a3b40']);
  S.frame = () => { g.fillStyle = '#d8d7d1'; g.fillRect(0, 0, w, h); const gap = (nar ? 44 : 78) * clamp((ped - .82) / .18) + 3, th = nar ? 15 : 26, x1 = cx - (nar ? 26 : 34), x2 = x1 + th + gap, s = clamp((we - ww) / 9) * clamp((.82 - ped) / .3);
    g.fillStyle = rod; g.fillRect(x1 - R * 1.5, cy - 9, R * 1.5, 18); rim(x1, th, metal); plate(x1 + th, a, BL, R, '#eceae5', 'rgba(27,28,32,.5)');
    g.fillStyle = rod; g.fillRect(x1 + th, cy - 6, gap + 4, 12);
    if (s > .02){ g.beginPath(); for (let i = 0; i < 60; i++){ const q = i * 2.4 + a * 2, l = R * (1.02 + .22 * s * Math.abs(noise(i * 3.1, a * 2))); g.moveTo(x2 + Math.cos(q) * R * sq, cy + Math.sin(q) * R); g.lineTo(x2 + Math.cos(q + .1) * l * sq * 1.3, cy + Math.sin(q + .1) * l); } g.strokeStyle = `rgba(200,57,27,${.25 + .6 * s})`; g.lineWidth = 1; g.stroke(); }
    rim(x2, th * .7, metal, R * .84); plate(x2 + th * .7, b, RE, R * .84, '#34363d', 'rgba(236,234,229,.42)'); g.fillStyle = rod; g.fillRect(x2 + th * .7, cy - 9, R * (nar ? .95 : 1.1), 18); disc(g, x2 + th * .7 + R * (nar ? .95 : 1.1), cy, 0, INK);
    // 速さの線：間の面積が、すべりで出る熱
    const gx = nar ? 16 : w * .56, gw = nar ? w - 32 : w * .39, gy = nar ? h - 34 : h * .8, gh = nar ? h - 34 - (cy + R + 34) : h * .48, X = (i) => gx + (i + 420 - log.length) / 420 * gw, Y = (v) => gy - v / 9.6 * gh;
    line(g, [[gx, gy], [gx + gw, gy]], INK); g.beginPath(); for (let i = 0; i < log.length; i += 5) if (log[i][0] - log[i][1] > .1){ g.moveTo(X(i), Y(log[i][0])); g.lineTo(X(i), Y(log[i][1])); } g.strokeStyle = 'rgba(27,28,32,.28)'; g.lineWidth = 1; g.stroke();
    if (log.length > 1){ line(g, log.map((v, i) => [X(i), Y(v[0])]), BL, 2); line(g, log.map((v, i) => [X(i), Y(v[1])]), RE, 2); const q = log[log.length - 1]; disc(g, gx + gw, Y(q[0]), 4, BL); disc(g, gx + gw, Y(q[1]), 4, RE); }
    text(g, 'エンジンの側', gx, gy + 20, 12, BL, 700); text(g, '車輪の側', gx + 88, gy + 20, 12, RE, 700);
    cap(g, S, ped > .82 ? 'はなれている。力は伝わらない' : slip ? 'すべりながら、速さが近づく' : 'くっついた。2枚は同じ速さ', INK); };
}, { still:3.9, label:'放射の線が入った2枚の円板が近づき、すべりながら同じ速さになる絵と、速さの線' }); }

/* ---------- 自転車の変速機 ---------- 鎖の長さは1つ。歯車が小さくなって余った分を、うでが後ろへ振れて吸う。寸法は mm */
function derail(el){ let touched = false; const TT = [11, 13, 15, 18, 21, 24, 28, 32], P = MX.panel(el, [['i', '後ろの歯車', 0, 7, 1, 2, (v) => TT[v] + '枚']], () => { touched = true; }); return MX.view2(el, (S) => {
  const { g, w, h, dpr } = S, nar = w < 600, k = Math.min((w - (nar ? 16 : 40)) / 715, nar ? (h - 150) / 262 : (h - 22) / 378), rad = (T) => T * 12.7 / TAU * k, ox = (w - 715 * k) / 2, A = { x:ox + 98 * k, y:nar ? h * .4 : 12 + 172 * k }, Q = { x:A.x + 415 * k, y:A.y + 6 * k }, PALE = '#cfe6de', GO = '#ffd45e', HOT = '#ff8a5c', pr = rad(11), cage = 86 * k;
  const guide = (T) => ({ x:A.x + 14 * k, y:A.y + 88 * k + (T - 21) * .5 * k }), wheels = (T, c) => { const G = guide(T); return [{ ...A, r:rad(T), d:1 }, { ...Q, r:rad(44), d:1 }, { x:G.x + Math.sin(c) * cage, y:G.y + Math.cos(c) * cage, r:pr, d:1 }, { ...G, r:pr, d:-1 }]; };
  const len = (T, c) => loop(wheels(T, c)).L, LC = len(32, 1.15), solve = (T) => { let a = -1.5, b = 1.4; for (let i = 0; i < 22; i++){ const m = (a + b) / 2; len(T, m) > LC ? a = m : b = m; } return (a + b) / 2; };
  const cog = (q, T, c, lw, fill) => { const r = rad(T); q.beginPath(); for (let i = 0; i < T * 2; i++){ const a = i * PI / T, R = r + (i % 2 ? 3.4 : -3) * k; q.lineTo(Math.cos(a - .3 * PI / T) * R, Math.sin(a - .3 * PI / T) * R); q.lineTo(Math.cos(a + .3 * PI / T) * R, Math.sin(a + .3 * PI / T) * R); } q.closePath(); if (fill){ q.fillStyle = fill; q.fill(); } q.strokeStyle = c; q.lineWidth = lw; q.stroke(); };
  const HR = Math.ceil(rad(44) + 10), big = layer(HR * 2, HR * 2, dpr, (q) => { q.translate(HR, HR); cog(q, 44, PALE, 1.25, '#17413f'); for (let i = 0; i < 26; i++) ring(q, 0, 0, rad(44) * (.62 + .3 * i / 26), 'rgba(207,230,222,.16)'); ring(q, 0, 0, rad(44) * .58, PALE); for (let i = 0; i < 5; i++){ const a = i * TAU / 5; line(q, [[Math.cos(a - .16) * rad(8), Math.sin(a - .16) * rad(8)], [Math.cos(a - .07) * rad(26), Math.sin(a - .07) * rad(26)]], PALE); line(q, [[Math.cos(a + .16) * rad(8), Math.sin(a + .16) * rad(8)], [Math.cos(a + .07) * rad(26), Math.sin(a + .07) * rad(26)]], PALE); } ring(q, 0, 0, rad(7), PALE); });
  let T = 15, idx = 2, s = 0, crank = 0; const PLAN = [2, 4, 7, 5, 1, 0];
  S.sim = (dt, t) => { idx = touched ? P.i : PLAN[Math.floor(t / 2.4) % 6]; if (!touched) P.i = idx; const to = TT[idx]; T += clamp((to - T) * 6, -14, 14) * dt; const v = 1.15 * TAU * rad(44) * dt / 1.5; s += v; crank += v / rad(44); };
  S.frame = () => { g.fillStyle = '#0f3331'; g.fillRect(0, 0, w, h); const c = solve(T), W = wheels(T, c), B = loop(W), G = W[3], E = W[2], wa = s / rad(T);
    // 後ろの車輪のスポーク
    g.beginPath(); for (let i = 0; i < 28; i++){ const a = wa + i * TAU / 28, f = i % 2 ? .22 : -.22; g.moveTo(A.x + Math.cos(a + f) * rad(9), A.y + Math.sin(a + f) * rad(9)); g.lineTo(A.x + Math.cos(a) * w, A.y + Math.sin(a) * w); } g.strokeStyle = 'rgba(207,230,222,.13)'; g.lineWidth = 1; g.stroke();
    line(g, [[A.x, A.y], [Q.x, Q.y]], 'rgba(207,230,222,.35)', 9 * k);
    for (const n of [...TT].reverse()){ g.save(); g.translate(A.x, A.y); g.rotate(wa); const on = n === TT[idx]; cog(g, n, on ? GO : 'rgba(207,230,222,.6)', on ? 1.8 : 1, n === 32 ? '#17413f' : null); g.restore(); } disc(g, A.x, A.y, 7 * k, PALE);
    g.save(); g.translate(Q.x, Q.y); g.rotate(crank); g.drawImage(big, -HR, -HR, HR * 2, HR * 2); line(g, [[0, 0], [165 * k, 0]], PALE, 8 * k); g.restore(); disc(g, Q.x, Q.y, 8 * k, '#0f3331'); { const x = Q.x + Math.cos(crank) * 165 * k, y = Q.y + Math.sin(crank) * 165 * k; line(g, [[x - 30 * k, y], [x + 30 * k, y]], PALE, 9 * k); }
    // うでと、2つの小さな輪
    line(g, [[A.x + 6 * k, A.y + 26 * k], [G.x, G.y]], HOT, 5 * k); line(g, [[G.x, G.y], [E.x, E.y]], HOT, 11 * k); for (const q of [G, E]){ g.save(); g.translate(q.x, q.y); g.rotate(q.d * s / pr); cog(g, 11, PALE, 1, '#0f3331'); g.restore(); disc(g, q.x, q.y, 3 * k, HOT); }
    g.lineJoin = 'round'; trace(g, B); g.strokeStyle = 'rgba(255,212,94,.42)'; g.lineWidth = Math.max(2, 5 * k); g.stroke(); const pt = 12.7 * k, n = Math.round(B.L / pt), sp = B.L / n; g.fillStyle = GO; g.beginPath(); for (let i = 0; i < n; i++){ const [x, y] = B.at(i * sp + s), r = Math.max(1.5, 3.1 * k); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill();
    const ratio = 44 / TT[idx]; if (nar){ text(g, ratio.toFixed(1), w - 18, h - 52, 60, GO, 200, 'right'); text(g, 'ペダル1回転で、車輪が回る数', w - 18, h - 28, 12, PALE, 500, 'right'); } else { const mx = (A.x + Q.x) / 2 + 8 * k; text(g, ratio.toFixed(1), mx, A.y + 66 * k, 68, GO, 200, 'center'); text(g, 'ペダル1回転で、車輪が回る数', mx, A.y + 84 * k, 12, PALE, 500, 'center'); }
    cap(g, S, Math.abs(T - TT[idx]) > .6 ? '鎖が、となりの歯車へ移る' : T < 17 ? '余った鎖を、うでが後ろへ引いて吸う' : T > 26 ? '鎖が足りない分、うでが前へのびる' : '鎖の長さは、いつも同じ', PALE); };
}, { still:6.6, label:'自転車の変速機。鎖が別の大きさの歯車へ移ると、2つの小さな輪が付いたうでが振れて、余った鎖を吸う図面' }); }

/* ---------- チェーンのがたつき ---------- 歯車は円でなく、多角形。鎖の速さは R·cos(角度) で変わる */
function chordal(el){ let touched = false; const P = MX.panel(el, [['n', '歯の数', 5, 30, 1, 6, (v) => v + '枚']], () => { touched = true; }); return MX.view2(el, (S) => {
  const { g, w, h } = S, nar = w < 600, INK = '#1a1a1a', RE = '#d8261c', R = nar ? 84 : Math.min(138, h * .35), cx = nar ? w * .42 : w * .27, cy = nar ? 178 : h * .56, om = .95; let a = 0, n = 6; const log = [];
  S.sim = (dt, t) => { if (!touched){ P.n = [6, 9, 14, 24][Math.floor(t / 6) % 4]; } if (P.n !== n){ n = P.n; a = 0; } a += om * dt; const q = mod(a + PI / n, TAU / n) - PI / n; log.push(Math.cos(q)); if (log.length > 300) log.shift(); };
  S.frame = () => { g.fillStyle = '#f4f5f6'; g.fillRect(0, 0, w, h); const st = TAU / n, q = mod(a + PI / n, st) - PI / n, y = cy - R * Math.cos(q), x = cx + R * Math.sin(q), p = 2 * R * Math.sin(PI / n), pin = (i) => [cx + R * Math.sin(q + i * st), cy - R * Math.cos(q + i * st)];
    // 回る多角形：歯の間に、鎖のピンがのる
    g.beginPath(); for (let i = 0; i < 90; i++){ const b = i / 90 * TAU + a; g.moveTo(cx + Math.cos(b) * R * .2, cy + Math.sin(b) * R * .2); g.lineTo(cx + Math.cos(b) * R * .72, cy + Math.sin(b) * R * .72); } g.strokeStyle = 'rgba(26,26,26,.16)'; g.lineWidth = 1; g.stroke();
    ring(g, cx, cy, R, 'rgba(216,38,28,.5)'); g.beginPath(); for (let i = 0; i < n; i++){ const b = q + i * st; for (const [f, r] of [[-.22, .93], [-.08, .9], [.08, .9], [.22, .93], [.38, 1.1], [.62, 1.1]]) g.lineTo(cx + Math.sin(b + f * st) * R * (r > 1 ? 1 + .1 * Math.min(1, 8 / n + .2) : r), cy - Math.cos(b + f * st) * R * (r > 1 ? 1 + .1 * Math.min(1, 8 / n + .2) : r)); } g.closePath(); g.strokeStyle = INK; g.lineWidth = 1.25; g.stroke(); ring(g, cx, cy, R * .2, INK, 1.25);
    // 鎖：左からまっすぐ来て、上のピンで輪に巻きつく
    const pts = []; for (let i = Math.floor(n / 2); i >= 1; i--) pts.push(pin(i)); pts.push([x, y]); const K = Math.ceil(x / p) + 1; for (let i = 1; i <= K; i++) pts.push([x - i * p, y]); const lw = nar ? 9 : 14; g.lineCap = 'round'; for (let i = 1; i < pts.length; i++) line(g, [pts[i - 1], pts[i]], i % 2 ? '#2b2b2b' : '#8d9094', i % 2 ? lw : lw * .72); g.lineCap = 'butt'; for (const q of pts){ disc(g, q[0], q[1], lw * .3, '#f4f5f6'); }
    // 真上の時の高さ（点線）と、いまの高さ
    g.setLineDash([3, 4]); line(g, [[0, cy - R], [cx + R * 1.5, cy - R]], RE); g.setLineDash([]); line(g, [[cx, cy], [x, y]], RE, 1.5); disc(g, x, y, lw * .42, RE);
    // 速さの線
    const gx = nar ? 16 : w * .54, gw = nar ? w - 32 : w * .42, gh = nar ? 62 : h * .4, gy = nar ? h - 100 : h * .3, Y = (v) => gy + (1 - v) / .2 * gh; line(g, [[gx, Y(1)], [gx + gw, Y(1)]], 'rgba(26,26,26,.35)'); if (log.length > 1){ g.beginPath(); log.forEach((v, i) => { const X = gx + (i + 300 - log.length) / 300 * gw; i ? g.lineTo(X, Y(v)) : g.moveTo(X, Y(v)); }); g.strokeStyle = RE; g.lineWidth = 2; g.stroke(); disc(g, gx + gw, Y(log[log.length - 1]), 4, RE); } text(g, '鎖の速さ', gx, gy - 9, 12, INK, 600);
    const rip = (1 - Math.cos(PI / n)) * 100; if (nar){ text(g, `${rip.toFixed(1)}%`, w - 14, h - 12, 34, INK, 200, 'right'); text(g, `${n}枚の時の、速さのむら`, 16, h - 16, 12, INK); } else { text(g, `${rip.toFixed(1)}%`, gx + gw, h * .86, 88, INK, 200, 'right'); text(g, `歯が${n}枚の時の、速さのむら`, gx + gw, h * .86 + 26, 13, INK, 500, 'right'); }
    cap(g, S, n < 9 ? '歯が少ないと、鎖が上下にゆれて進む' : n < 16 ? '歯をふやすと、ゆれが小さくなる' : 'ほとんど円。ゆれが見えなくなる', INK); };
}, { still:3.05, label:'歯の少ない歯車に鎖が巻きつき、上下にゆれながら速さが変わる図と、速さの線' }); }

/* ---------- 風車の羽根の角度 ---------- 決めた力をこえる風では、羽根をねじって受け流す */
function wind(el){ let touched = false; const P = MX.panel(el, [['v', '風の速さ', 2, 28, .5, 9, (v) => v.toFixed(1) + 'm/s']], () => { touched = true; }); return MX.view2(el, (S) => {
  const { g, w, h, dpr } = S, nar = w < 600, hx = nar ? w * .5 : w * .3, hy = nar ? 176 : h * .47, L = nar ? 138 : h * .5, WH = '#f3efe9', DK = '#21303f', RATE = 12;
  // 夕方の空：雲は、細かいノイズを一度だけ描く
  const sw = Math.ceil(w / 2), sh = Math.ceil(h / 2), sky = layer(sw, sh, 1, (q) => { const im = q.createImageData(sw, sh); for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++){ const v = y / sh, c = clamp(fbm(x * .009 + v * 1.4, y * .03, 3, 5) * 1.5 + .28 - Math.abs(v - .55) * .5), e = c * c * (3 - 2 * c), i = (y * sw + x) * 4, A = [lerp(74, 226, Math.pow(v, 1.3)), lerp(98, 178, Math.pow(v, 1.2)), lerp(128, 152, v)], B = [lerp(176, 250, v), lerp(160, 214, v), lerp(164, 184, v)]; for (let j = 0; j < 3; j++) im.data[i + j] = lerp(A[j], B[j], e * .75) + (noise(x * 1.7, y * 1.7) * 3); im.data[i + 3] = 255; } q.putImageData(im, 0, 0); });
  const pit = (v) => v < 3 ? 88 : v <= RATE ? 0 : v > 25 ? 88 : Math.pow((v - RATE) / 13, .72) * 24, pow = (v) => v < 3 || v > 25 ? 0 : Math.min(1, Math.pow(v / RATE, 3)), spd = (v) => v < 3 || v > 25 ? .02 : clamp(v / RATE, .4, 1);
  let v = 9, a = .4, om = .6, pc = 0; const st = Array.from({ length:nar ? 26 : 46 }, (_, i) => ({ x:(i * .618) % 1, y:(i * .377) % 1 }));
  S.sim = (dt, t) => { const auto = track([[0, 7], [3, 11], [6, 18], [9, 24], [11.5, 24], [13, 27], [16, 27], [18, 7], [20, 7]], mod(t, 20), ease.inOutSine); v = damp(v, touched ? P.v : auto + .5 * noise(t * .9, 5), 3, dt); if (!touched) P.v = v; pc = damp(pc, pit(v), 2.4, dt); om = damp(om, spd(v) * 1.27, pc > 60 ? .9 : .6, dt); a += om * dt; for (const q of st){ q.x += v * dt * .016; if (q.x > 1.1){ q.x -= 1.2; q.y = mod(q.y + .37, 1); } } };
  const blade = (ang) => { g.save(); g.translate(hx, hy); g.rotate(ang); const A = [], B = [], n = 14; for (let i = 0; i <= n; i++){ const u = i / n, c = u < .18 ? lerp(.026, .078, ease.inOutSine(u / .18)) : .078 * Math.pow(Math.max(0, 1 - (u - .18) / .82), .8) + .008, tw = (13 * (1 - u) * (1 - u) + pc) * PI / 180, ww = Math.max(.007, c * Math.abs(Math.cos(tw))) * L; A.push([ww * .32, -L * (.03 + .97 * u)]); B.unshift([-ww * .68, -L * (.03 + .97 * u)]); } poly(g, [...A, ...B], 1); const s = .5 + .5 * Math.cos(ang - 1); g.fillStyle = lin(g, [-L * .05, 0], [L * .03, 0], [0, s > .5 ? '#fffdf8' : '#b9b7b8'], [.55, s > .5 ? '#d9d4cf' : '#8b909a'], [1, '#6c7583']); g.fill(); g.restore(); };
  S.frame = () => { g.drawImage(sky, 0, 0, w, h); g.beginPath(); for (const q of st){ const x = q.x * w, y = 40 + q.y * (h - 60), l = 6 + v * 3.4; g.moveTo(x, y); g.lineTo(x - l, y - l * .05); } g.strokeStyle = 'rgba(255,252,244,.5)'; g.lineWidth = 1; g.stroke();
    g.beginPath(); g.moveTo(hx - 3.2, hy); g.lineTo(hx + 3.2, hy); g.lineTo(hx + 8.5, h); g.lineTo(hx - 8.5, h); g.closePath(); g.fillStyle = lin(g, [hx - 8, 0], [hx + 8, 0], [0, '#f6f1ea'], [.5, '#cfcac8'], [1, '#747d8a']); g.fill(); for (let i = 0; i < 3; i++) blade(a + i * TAU / 3); disc(g, hx, hy, nar ? 6 : 9, WH); disc(g, hx + 1, hy + 1, nar ? 3 : 4, '#9aa0a8');
    // 羽根を切った面：風と、角度
    const ux = nar ? w * .26 : w * .7, uy = nar ? h - 62 : h * .36, c = nar ? 74 : 150, ang = -(pc + 4) * PI / 180; g.fillStyle = 'rgba(33,48,63,.9)'; if (nar) g.fillRect(0, h - 122, w, 122); else g.fillRect(w * .54, 0, w * .46, h);
    g.save(); g.beginPath(); nar ? g.rect(0, h - 122, w * .52, 122) : g.rect(w * .54, 0, w * .46, h * .6); g.clip(); g.beginPath(); const sn = Math.sin(ang), T = c * (.34 + .34 * Math.cos(ang)); for (let i = -7; i <= 7; i++){ const x0 = ux + i * c * .115; for (let j = 0; j <= 26; j++){ const y = uy - c * .75 + j * c * 1.5 / 26, d = (y - uy) / (c * .3), b = Math.exp(-d * d) * Math.exp(-Math.pow((x0 - ux) / (c * .8), 2)) * T * .5 * Math.sign(i || 1) * (Math.cos(ang) * .8 + .1), x = x0 + b + Math.max(0, d) * sn * -c * .06; j ? g.lineTo(x, y) : g.moveTo(x, y); } } g.strokeStyle = 'rgba(243,239,233,.38)'; g.lineWidth = 1; g.stroke(); g.restore();
    g.save(); g.translate(ux, uy); g.rotate(-ang); g.beginPath(); for (let i = 0; i <= 40; i++){ const u = i / 20, q = u <= 1 ? 1 - u : u - 1, t = .62 * (.2969 * Math.sqrt(q) - .126 * q - .3516 * q * q + .2843 * q * q * q - .1015 * q * q * q * q) * 1.7; g.lineTo((q - .35) * c, (u <= 1 ? -t * 1.25 : t * .55) * c); } g.closePath(); g.fillStyle = lin(g, [0, -c * .12], [0, c * .08], [0, '#fffdf8'], [1, '#a4a9b2']); g.fill(); g.restore(); g.setLineDash([3, 4]); line(g, [[ux - c * .5, uy], [ux + c * .75, uy]], 'rgba(243,239,233,.6)'); g.setLineDash([]); text(g, `${Math.round(pc)}°`, nar ? w * .5 : w * .96, nar ? h - 94 : h * .24, nar ? 24 : 54, WH, 200, 'right'); if (!nar) text(g, 'ねじった角度', w * .96, h * .24 + 22, 12, WH, 500, 'right');
    const gx = nar ? w * .58 : w * .59, gw = nar ? w * .36 : w * .37, gy = h - (nar ? 30 : 40), gh = nar ? 62 : h * .22, X = (q) => gx + q / 28 * gw, Y = (q) => gy - q * gh; g.beginPath(); for (let q = 0; q <= 28; q += .25) g.lineTo(X(q), Y(pow(q))); g.strokeStyle = '#ffb066'; g.lineWidth = 2; g.stroke(); line(g, [[gx, gy], [gx + gw, gy]], 'rgba(243,239,233,.6)'); disc(g, X(v), Y(pow(v)), 5, WH); text(g, nar ? '電気の量' : '作る電気の量', gx, gy + 18, 12, WH); text(g, `${v.toFixed(0)}m/s`, gx + gw, gy + 18, 12, WH, 700, 'right');
    cap(g, S, v < 3 ? '風が弱い。羽根をねじって待つ' : v > 25 ? '強すぎる。羽根を風に沿わせて、止める' : v > RATE ? '余分な風を、羽根をねじって受け流す' : '羽根の面で受けて、風をとりきる', '#fffaf0'); };
}, { still:7.2, label:'夕方の空に立つ風車。風が強くなると羽根がねじれ、作る電気の量が一定に保たれる' }); }

/* ---------- スクロール圧縮機 ---------- 同じうずを2枚、180°ずらして重ねる。片方は回らずに、小さな円をえがいて動く */
function scroll(el){ const P = MX.panel(el, [['v', '動かす速さ', 0, 1.5, .05, .45, (v) => v.toFixed(2) + '周/秒']]); return MX.view2(el, (S) => {
  const { g, w, h } = S, nar = w < 600, H = nar ? h - 110 : h, cx = nar ? w / 2 : w * .36, cy = nar ? H / 2 + 26 : H / 2 + 4, f0 = 2.4, f1 = f0 + TAU * 2.55, al = .4, a = Math.min(cx - 10, H / 2 - (nar ? 28 : 14)) / (f1 + 3.4), ro = a * (PI - 2 * al), PALE = '#eadfd2', rn = rng(4), dust = Array.from({ length:90 }, () => [rn(), rn()]);
  let th = 0; S.sim = (dt) => { th -= P.v * TAU * dt; };
  const pt = (f, d) => [a * (Math.cos(f) + (f + d) * Math.sin(f)), a * (Math.sin(f) - (f + d) * Math.cos(f))];
  const wall = []; { const n = 150, A = [], B = []; for (let i = 0; i <= n; i++){ const f = lerp(f0, f1, i / n); A.push(pt(f, -al)); B.unshift(pt(f, al)); } wall.push(...A, ...B); }
  const col = (p) => { const k = clamp(Math.log(p) / Math.log(4.2)), S = [[44, 74, 84], [78, 128, 124], [226, 146, 72], [255, 214, 142]], i = Math.min(2, Math.floor(k * 3)), u = k * 3 - i; return `rgb(${[0, 1, 2].map((j) => Math.round(lerp(S[i][j], S[i + 1][j], u))).join(',')})`; };
  const area = (P) => { let s = 0; for (let i = 0; i < P.length; i++){ const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; };
  S.frame = () => { g.fillStyle = '#1d1512'; g.fillRect(0, 0, w, h); const ox = Math.cos(th) * ro, oy = Math.sin(th) * ro, now = []; g.save(); g.translate(cx, cy); disc(g, 0, 0, a * (f1 + 3.2), '#2a1f1a'); disc(g, 0, 0, a * (f0 + 4.6), col(4.2)); disc(g, 0, 0, a * 1.9, '#fff0cf');
    // 三日月の部屋：2枚の壁の間。壁どうしがふれる所で、となりと分かれる
    for (const side of [0, 1]){ const b = mod(th + (side ? -PI / 2 : PI / 2), TAU); for (let k = -1; k < 5; k++){ const s0 = b + k * TAU, e0 = s0 + TAU, lo = Math.max(s0, side ? f0 + TAU : f0 + PI), hi = Math.min(e0, side ? f1 + PI : f1); if (hi - lo < .15) continue; const A = [], B = [], n = Math.ceil((hi - lo) * 9), rows = [];
      for (let i = 0; i <= n; i++){ const f = lerp(lo, hi, i / n), p = side ? pt(f, -TAU + al) : pt(f, -al), q0 = side ? pt(f, -PI - al) : pt(f, -PI + al), q = [q0[0] + ox, q0[1] + oy]; A.push(p); B.unshift(q); rows.push([p, q]); }
      const V = area([...A, ...B]), full = area2(side), open = e0 > (side ? f1 + PI : f1), pr = open ? 1 : Math.pow(Math.max(1, full / V), 1.25); poly(g, [...A, ...B], 1); g.fillStyle = lo > s0 + .1 ? col(4.2) : col(Math.min(4.2, pr)); g.fill(); if (!open && lo <= s0 + .1) now.push([clamp((side ? f1 + PI : f1) - e0, 0, 99) / TAU, Math.min(4.2, pr)]);
      g.fillStyle = 'rgba(255,244,226,.75)'; g.beginPath(); for (const [u, v] of dust){ const m = u * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(m)), z = m - i, p = [0, 1].map((j) => lerp(lerp(rows[i][0][j], rows[i + 1][0][j], z), lerp(rows[i][1][j], rows[i + 1][1][j], z), .12 + v * .76)); g.rect(p[0] - .7, p[1] - .7, 1.5, 1.5); } g.fill(); } }
    poly(g, wall, 1); g.fillStyle = PALE; g.fill(); g.save(); g.translate(ox, oy); g.scale(-1, -1); poly(g, wall, 1); g.fillStyle = '#c9512b'; g.fill(); g.strokeStyle = '#ffb48e'; g.lineWidth = 1; g.stroke(); g.restore(); g.restore();
    // つぶれるほど、圧力が上がる線
    const gx = nar ? 16 : w * .74, gw = nar ? w - 32 : w * .22, gy = nar ? h - 28 : h * .76, gh = nar ? 62 : h * .42, X = (u) => gx + clamp(u / 1.7) * gw, Y = (p) => gy - (p - 1) / 3.2 * gh; line(g, [[gx, gy], [gx + gw, gy]], 'rgba(234,223,210,.5)'); g.beginPath(); for (let i = 0; i <= 40; i++){ const u = i / 40 * 1.7; g.lineTo(X(u), Y(curve(u))); } g.strokeStyle = PALE; g.lineWidth = 1.25; g.stroke(); for (const [u, p] of now) disc(g, X(u), Y(p), 5, '#ff9a4d'); text(g, '吸いこむ', gx, gy + 18, 12, PALE); text(g, '押し出す', gx + gw, gy + 18, 12, PALE, 500, 'right'); if (!nar) text(g, '部屋の中の圧力', gx, gy - gh - 16, 13, PALE);
    cap(g, S, 'うずは回らない。小さな円で動くと、部屋が中心へ寄る', PALE); };
  // 閉じた時の広さと、そこから中へ進んだ時の圧力（どちらも、上と同じ形の面積から求める）
  function room(side, e){ const A = [], B = [], t = e + (side ? PI / 2 : -PI / 2), ox = Math.cos(t) * ro, oy = Math.sin(t) * ro; for (let i = 0; i <= 56; i++){ const f = e - TAU + i / 56 * TAU, p = side ? pt(f, -TAU + al) : pt(f, -al), q = side ? pt(f, -PI - al) : pt(f, -PI + al); A.push(p); B.unshift([q[0] + ox, q[1] + oy]); } return area([...A, ...B]); }
  var F0, F1; function area2(s){ F0 ||= room(0, f1); F1 ||= room(1, f1 + PI); return s ? F1 : F0; } function curve(u){ return Math.min(4.2, Math.pow(area2(0) / Math.max(1, room(0, f1 - u * TAU)), 1.25)); }
}, { still:2.6, label:'白いうずと赤いうずの間の三日月形の部屋が、中心へ寄りながら小さくなり、青から黄色へ変わる絵' }); }

/* ---------- ロータリーエンジン ---------- 部屋の形は x = e·cos3α + R·cosα。中の三角は、軸が3回まわる間に1回まわる */
function rotary(el){ const P = MX.panel(el, [['v', '速さ', .1, 1.2, .05, .4, (v) => v.toFixed(2) + '周/秒']]); return MX.view2(el, (S) => {
  const { g, w, h, dpr } = S, nar = w < 600, INK = '#22242b', cx = nar ? w / 2 : w * .4, cy = nar ? 200 : h * .54, R = nar ? Math.min(112, w * .385) : Math.min(h * .41, w * .24), e = R / 7, hs = (b, r = R) => [e * Math.cos(3 * b) + r * Math.cos(b), e * Math.sin(3 * b) + r * Math.sin(b)];
  // 三角の1辺：2つの角と、まん中の高さ R−2e を通る円弧
  const top = R - 2 * e - 1.5, ch = R * Math.sqrt(3) / 2, sg = top - R / 2, Ra = (ch * ch + sg * sg) / (2 * sg), half = Math.asin(ch / Ra), rim = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 24; j++){ const q = lerp(-half, half, j / 24), b = i * TAU / 3 + PI / 3, d = top - Ra; rim.push([Math.cos(b) * d + Math.cos(b + q) * Ra, Math.sin(b) * d + Math.sin(b + q) * Ra]); }
  const Z = Math.ceil(R + 6), rot = layer(Z * 2, Z * 2, dpr, (q) => { q.translate(Z, Z); poly(q, rim, 1); q.save(); q.clip(); q.fillStyle = '#4a4e59'; q.fillRect(-Z, -Z, Z * 2, Z * 2); for (let i = 0; i < 90; i++){ ring(q, 0, 0, 3 * e + (R - 3 * e) * i / 90, `rgba(${i % 3 ? '255,255,255' : '10,12,18'},${.05 + .09 * Math.abs(noise(i * .7))})`); } const c = q.createConicGradient ? q.createConicGradient(.4, 0, 0) : null; if (c){ for (const [o, a] of [[0, .28], [.12, 0], [.25, .1], [.38, 0], [.5, .24], [.63, 0], [.75, .1], [.88, 0], [1, .28]]) c.addColorStop(o, `rgba(255,255,255,${a})`); q.fillStyle = c; q.fillRect(-Z, -Z, Z * 2, Z * 2); } q.restore(); poly(q, rim, 1); q.strokeStyle = INK; q.lineWidth = 1.25; q.stroke();
    q.beginPath(); const n = 36; for (let i = 0; i < n * 2; i++){ const a = i * PI / n, r = 3 * e + (i % 2 ? 1 : -1) * e * .16; q.lineTo(Math.cos(a - .3 * PI / n) * r, Math.sin(a - .3 * PI / n) * r); q.lineTo(Math.cos(a + .3 * PI / n) * r, Math.sin(a + .3 * PI / n) * r); } q.closePath(); q.fillStyle = '#d8d9d3'; q.fill(); q.stroke(); });
  const body = layer(w, h, dpr, (q) => { q.fillStyle = '#d8d9d3'; q.fillRect(0, 0, w, h); q.translate(cx, cy); const out = [], inn = []; for (let i = 0; i <= 200; i++){ const b = i / 200 * TAU, p = hs(b), n = Math.hypot(...p); out.push([p[0] * (1 + R * .17 / n), p[1] * (1 + R * .17 / n)]); inn.push(p); } poly(q, out, 1); q.save(); q.clip(); q.fillStyle = '#c3c4bf'; q.fillRect(-w, -h, w * 2, h * 2); q.beginPath(); for (let i = -R * 5; i < R * 3; i += 5){ q.moveTo(i, R * 1.6); q.lineTo(i + R * 3.2, -R * 1.6); } q.strokeStyle = 'rgba(34,36,43,.4)'; q.lineWidth = 1; q.stroke(); q.restore(); poly(q, out, 1); q.strokeStyle = INK; q.lineWidth = 1.25; q.stroke(); poly(q, inn, 1); q.fillStyle = '#eceae3'; q.fill(); q.stroke(); });
  let b = .6; S.sim = (dt) => { b += P.v * TAU * dt; };
  const NAME = ['吸う', '押しちぢめる', '燃えて押す', 'はき出す'], COL = ['#8fb3c4', '#3f7690', '#e2572b', '#a39c94'];
  S.frame = () => { g.drawImage(body, 0, 0, w, h); g.save(); g.translate(cx, cy); const ox = e * Math.cos(b), oy = e * Math.sin(b), r = b / 3; let hero = null;
    for (let i = 0; i < 3; i++){ const a0 = r + i * TAU / 3, mu = mod(a0 + PI / 3 + PI / 2, TAU), st = Math.floor(mu / (PI / 2)), u = mu / (PI / 2) - st, A = []; for (let j = 0; j <= 40; j++) A.push(hs(a0 + j / 40 * TAU / 3)); for (let j = 24; j >= 0; j--){ const p = rim[(i * 24 + j) % 72], c = Math.cos(r), s = Math.sin(r); A.push([ox + p[0] * c - p[1] * s, oy + p[0] * s + p[1] * c]); } poly(g, A, 1); g.fillStyle = COL[st]; g.fill(); if (st === 2){ g.fillStyle = `rgba(255,226,150,${.95 * Math.pow(1 - u, 1.4)})`; g.fill(); } const m = hs(a0 + PI / 3), mr = (Math.hypot(...m) + top) / 2 / Math.hypot(...m); hero ||= []; hero.push([st, u, m[0] * mr, m[1] * mr]); }
    // 入り口・出口・点火の場所
    for (const [ang, c, d] of [[-PI / 2 + .42, COL[0], -1], [-PI / 2 - .42, '#6f6861', 1]]){ const p = hs(ang), n = Math.hypot(...p), k0 = 1, k1 = 1 + R * .3 / n, q = .055; poly(g, [[p[0] * k0 - n * q, p[1] * k0], [p[0] * k1 - n * q, p[1] * k1], [p[0] * k1 + n * q, p[1] * k1], [p[0] * k0 + n * q, p[1] * k0]], 1); g.fillStyle = '#eceae3'; g.fill(); line(g, [[p[0] * 1.02, p[1] * (d < 0 ? 1.3 : 1.02)], [p[0] * 1.02, p[1] * (d < 0 ? 1.02 : 1.3)]], c, 3); } { const p = hs(PI / 2); line(g, [[0, p[1] + R * .2], [0, p[1] + 2]], '#e2572b', 4); }
    g.save(); g.translate(ox, oy); g.rotate(r); g.drawImage(rot, -Z, -Z, Z * 2, Z * 2); const m = [Math.cos(0) * R * .8, 0]; disc(g, m[0], m[1], 4.5, '#ffd9a0'); g.restore(); disc(g, ox, oy, 2 * e + e * .5, 'rgba(34,36,43,.0)');
    g.beginPath(); for (let i = 0; i < 48; i++){ const a = i * PI / 24, q = 2 * e + (i % 2 ? -1 : 1) * e * .15; g.lineTo(Math.cos(a - .04) * q, Math.sin(a - .04) * q); g.lineTo(Math.cos(a + .04) * q, Math.sin(a + .04) * q); } g.closePath(); g.fillStyle = '#9a9c9c'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); disc(g, 0, 0, e * 1.35, '#2c2f38'); disc(g, Math.cos(b) * e, Math.sin(b) * e, 4, '#ffd9a0'); g.restore();
    const f = hero.find((q) => q[0] === 2) || hero[0]; if (!nar){ const X = w * .97, n = Math.floor(b / TAU) % 3 + 1; text(g, '3 : 1', X, h * .4, 92, INK, 200, 'right'); text(g, '軸が3回まわる間に、三角は1回まわる', X, h * .4 + 28, 13, INK, 500, 'right'); NAME.forEach((s, i) => { const x = X - 190, y = h * .64 + i * 26, on = hero.some((q) => q[0] === i); g.fillStyle = COL[i]; g.fillRect(x, y - 10, 34, 12); text(g, s, x + 46, y + 1, 13, INK, on ? 700 : 500); }); } else NAME.forEach((s, i) => { const x = 16 + (i % 2) * (w / 2 - 6), y = h - 44 + Math.floor(i / 2) * 24; g.fillStyle = COL[i]; g.fillRect(x, y - 10, 22, 12); text(g, s, x + 30, y + 1, 12, INK, 500); });
    cap(g, S, '1つの三角が、3つの部屋で同時に働く', INK); };
}, { still:1.3, label:'まゆの形の部屋の中で、おむすび形の三角が回り、3つの部屋が吸う・ちぢめる・燃える・はき出すをくり返す断面図' }); }

/* ---------- エレベーターのつり合い ---------- おもり＝かご＋定員の半分。モーターは、差の分だけを受け持つ */
function lift(el){ let touched = false; const CAR = 1200, MAXP = 16, KG = 65, CW = CAR + MAXP * KG * .5, P = MX.panel(el, [['n', '乗る人', 0, MAXP, 1, 3, (v) => v + '人']], () => { touched = true; }); return MX.view2(el, (S) => {
  const { g, w, h, dpr } = S, nar = w < 600, FL = 9, sx = nar ? w * .33 : w * .4, y1 = h - 26, y0 = nar ? 84 : 62, fh = (y1 - y0) / FL, cw = nar ? 40 : 58, ch = fh * .86, gap = nar ? 10 : 16, bw = nar ? 16 : 22, WA = '#ffc877', PALE = '#d5dde6', rn = rng(12);
  // 夜の建物の断面：窓の明かりは最初に1回だけ描く
  const bg = layer(w, h, dpr, (q) => { q.fillStyle = '#121a26'; q.fillRect(0, 0, w, h); const x0 = nar ? 12 : w * .07, x1 = nar ? w * .74 : w * .68; q.fillStyle = '#1a2534'; q.fillRect(x0, y0 - 14, x1 - x0, y1 - y0 + 14); for (let i = 0; i < FL; i++){ const y = y1 - (i + 1) * fh; for (let x = x0 + 5; x < x1 - 8; x += nar ? 8 : 11){ if (x > sx - 12 && x < sx + cw + gap + bw + 14) continue; if (rn() < .74){ const a = rn(); q.fillStyle = a < .3 ? 'rgba(255,200,119,.9)' : a < .62 ? 'rgba(255,200,119,.38)' : 'rgba(150,176,204,.16)'; q.fillRect(x, y + fh * .28, nar ? 4 : 6, fh * .5); } } line(q, [[x0, y1 - i * fh + .5], [sx - 10, y1 - i * fh + .5]], 'rgba(213,221,230,.3)'); line(q, [[sx + cw + gap + bw + 12, y1 - i * fh + .5], [x1, y1 - i * fh + .5]], 'rgba(213,221,230,.3)'); } q.fillStyle = '#0a1019'; q.fillRect(sx - 9, y0 - 14, cw + gap + bw + 20, y1 - y0 + 14); line(q, [[sx - 9, y0 - 14], [sx - 9, y1]], 'rgba(213,221,230,.5)'); line(q, [[sx + cw + gap + bw + 11, y0 - 14], [sx + cw + gap + bw + 11, y1]], 'rgba(213,221,230,.5)'); line(q, [[0, y1 + .5], [w, y1 + .5]], PALE); });
  // 7次の式：速さも、加わる力も、始めと終わりが0になる
  const smooth = (t) => { t = clamp(t); return t * t * t * t * (35 - 84 * t + 70 * t * t - 20 * t * t * t); }, STOP = [0, 6, 2, 8, 4, 0], CROWD = [3, 14, 8, 1, 16, 5]; let leg = 0, tt = 0, f = 0, vel = 0, load = 3, n = 3;
  S.sim = (dt) => { tt += dt; const a = STOP[leg % 5], b = STOP[leg % 5 + 1] , T = 1 + Math.abs(b - a) * .34, u = tt / T, o = f; f = lerp(a, b, smooth(u)); vel = (f - o) / dt; if (u > 1 && tt < T + 1.1){ n = touched ? P.n : CROWD[(leg + 1) % 6]; if (!touched) P.n = n; } if (tt > T + 1.4){ tt = 0; leg = (leg + 1) % 5; } if (touched) n = P.n; load = damp(load, n, 5, dt); };
  S.frame = () => { g.drawImage(bg, 0, 0, w, h); const cy = y1 - f * fh - ch, wy = y0 + f * fh * .98 + 8, wh = fh * 1.25, r = (cw / 2 + gap + bw / 2) / 2, px = sx + cw / 2 + r, py = y0 - (nar ? 18 : 22), kg = CAR + load * KG, d = kg - CW;
    line(g, [[px - r, py], [px - r, cy]], PALE); line(g, [[px + r, py], [px + r, wy]], PALE); disc(g, px, py, r, '#223044'); ring(g, px, py, r, PALE, 1.25); g.beginPath(); for (let i = 0; i < 9; i++){ const a = i * TAU / 9 + f * fh / r; g.moveTo(px + Math.cos(a) * r * .3, py + Math.sin(a) * r * .3); g.lineTo(px + Math.cos(a) * r * .85, py + Math.sin(a) * r * .85); } g.strokeStyle = 'rgba(213,221,230,.6)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = WA; g.fillRect(sx, cy, cw, ch); g.fillStyle = 'rgba(18,26,38,.88)'; for (let i = 0; i < Math.round(load); i++){ const k = (cw - 8) / MAXP, q = .3 + .16 * Math.abs(noise(i * 7.7)); g.fillRect(sx + 4 + i * k, cy + ch * q, Math.max(1.5, k * .6), ch * (1 - q)); } g.fillStyle = '#121a26'; g.fillRect(sx, cy + ch - 2, cw, 2);
    g.fillStyle = '#8d9bad'; g.fillRect(sx + cw + gap, wy, bw, wh); g.beginPath(); for (let i = 1; i < 9; i++){ g.moveTo(sx + cw + gap, wy + i * wh / 9); g.lineTo(sx + cw + gap + bw, wy + i * wh / 9); } g.strokeStyle = '#121a26'; g.lineWidth = 1; g.stroke();
    // つり合いの棒：かご側とおもり側の重さの差
    const run = Math.abs(vel) > .08, up = vel > 0, help = d * (up ? 1 : -1) > 0, X = nar ? w - 14 : w * .96, Y = nar ? h * .5 : h * .47; g.letterSpacing = nar ? '0px' : '-2px'; text(g, `${d > 0 ? '+' : d < -1 ? '−' : ''}${Math.abs(Math.round(d / 5) * 5)}`, X, Y, nar ? 30 : 84, WA, 200, 'right'); g.letterSpacing = '0px'; text(g, nar ? 'kg の差' : 'kg　かごと、おもりの差', X, Y + (nar ? 20 : 26), 13, PALE, 500, 'right'); const bx = nar ? w - 72 : w * .74, bl = nar ? 58 : w * .22, by = Y + (nar ? 48 : 62); line(g, [[bx, by], [bx + bl, by]], 'rgba(213,221,230,.45)'); line(g, [[bx + bl / 2, by - 6], [bx + bl / 2, by + 6]], PALE); g.fillStyle = WA; const q = clamp(d / 560, -1, 1) * bl / 2; g.fillRect(bx + bl / 2 + Math.min(0, q), by - 4, Math.abs(q), 8); if (!nar) text(g, 'おもりが重い', bx, by + 26, 12, PALE); if (!nar) text(g, 'かごが重い', bx + bl, by + 26, 12, PALE, 500, 'right');
    cap(g, S, !run ? '止まる前と後は、ゆっくり。人が乗り降りする' : Math.abs(d) < 70 ? 'ほぼつり合い。小さな力で動く' : help ? 'モーターが、差の分だけを引く' : '重いほうが下がる。モーターはブレーキ役', PALE); };
}, { still:2.1, label:'夜の建物の断面。エレベーターのかごと、つり合いおもりが、逆向きに動く' }); }

/* ---------- オルゴール ---------- 円筒の針が、くしの歯の先を持ち上げて、はなす。音の高さは歯の長さ */
function musicbox(el){ return MX.view2(el, (S) => {
  const { g, w, h, dpr } = S, nar = w < 600, N = nar ? 18 : 40, m = nar ? 14 : 34, dx = (w - m * 2) / N, cy = h * .27, R = h * (nar ? .22 : .25), ty = cy + R * .72, STEP = 32, rn = rng(21), rowA = TAU / STEP, tipA = Math.asin(.72);
  // 曲は、5つの音の音階から種を決めて作る。低い音は1小節ごと、高い音は細かく
  const pins = []; for (let s = 0; s < STEP; s++){ const oct = Math.floor(N / 5); if (s % 8 === 0) pins.push([s, Math.floor(rn() * 3)]); if (s % 4 === 2) pins.push([s, 5 + Math.floor(rn() * 5)]); if (rn() < .72) pins.push([s, Math.min(N - 1, 9 + Math.floor((.5 + .5 * Math.sin(s * .55)) * (N - 13)) + Math.floor(rn() * 3))]); if (s % 8 > 5) pins.push([s, N - 2 - Math.floor(rn() * 4)]); }
  const spec = Array.from({ length:R > 90 ? 900 : 420 }, () => [rn(), rn() * TAU, rn()]), teeth = Array.from({ length:N }, () => ({ y:0, v:0, hit:-9, amp:0 })), len = (i) => h * lerp(.5, .26, Math.pow(i / N, .8)) - (nar ? 10 : 0);
  const back = layer(w, h, dpr, (q) => { q.fillStyle = '#2a1712'; q.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 1.5){ q.beginPath(); for (let x = 0; x <= w; x += 14) q.lineTo(x, y + 5 * noise(x * .004, y * .021) + 2 * noise(x * .02, y * .09)); q.strokeStyle = `rgba(${noise(1.3, y * .11) > 0 ? '118,66,42' : '14,6,4'},.34)`; q.lineWidth = 1.2; q.stroke(); } });
  const brass = layer(1, Math.ceil(R * 2), dpr, (q) => { q.fillStyle = lin(q, [0, 0], [0, R * 2], [0, '#3a2408'], [.12, '#94691f'], [.3, '#f0cf7c'], [.38, '#fff3c4'], [.5, '#d3a43f'], [.78, '#8a5d1b'], [1, '#2b1a07']); q.fillRect(0, 0, 1, R * 2); });
  let a = 0, spin = .42; S.sim = (dt, t) => { spin = damp(spin, S.ptr.down ? 0 : .42, 5, dt); const o = a; a += spin * dt; for (const [s, i] of pins){ const p0 = mod(s * rowA + o - tipA + .11, TAU), T = teeth[i]; if (p0 < .11) T.lift = p0 / .11; if (p0 < .11 && p0 + (a - o) >= .11){ T.hit = t; T.lift = 0; } } };
  S.frame = (dt, t) => { g.drawImage(back, 0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(m - 14, cy + R, w - m * 2 + 28, 12); g.drawImage(brass, m - 12, cy - R, w - m * 2 + 24, R * 2);
    // 表面の細かいきずと、針
    g.fillStyle = 'rgba(70,42,10,.35)'; for (const [x, q] of spec){ const b = mod(q + a + PI / 2, TAU) - PI / 2; if (b < PI / 2) g.fillRect(m + x * (w - m * 2), cy + Math.sin(b) * R, 2, 1); }
    for (const [s, i] of pins) for (const e of [0, 1]){ const b = mod(s * rowA + a + PI / 2, TAU) - PI / 2; if (b > PI / 2 || !e && b > 1.4) continue; const x = m + (i + .5) * dx, y = cy + Math.sin(b) * R, r = nar ? 1.8 : 2.3; if (!e){ g.fillStyle = 'rgba(40,22,4,.6)'; g.fillRect(x - r * .5, y, r * 1.6, r * 2.4); } else disc(g, x, y, r, '#fff6d6'); }
    // 鋼の歯：はなれた後は、ふるえの幅を重ねて見せる
    const by = h - (nar ? 26 : 30); g.fillStyle = lin(g, [0, by - 16], [0, h], [0, '#c9d0d4'], [1, '#6c767c']); g.fillRect(m - 12, by - 14, w - m * 2 + 24, h);
    teeth.forEach((T, i) => { const x = m + (i + .5) * dx, L = Math.min(len(i), by - ty - 14), y1 = by - 14, tip = ty, q = t - T.hit, amp = q >= 0 ? Math.exp(-q * lerp(1.1, 2.6, i / N)) : 0, W = dx * .74; const up = (T.lift || 0) * 7; T.lift = 0; const root = Math.min(y1, tip + L);
      g.fillStyle = '#7d878d'; g.fillRect(x - W / 2, root, W, y1 - root + 1); const grad = amp > .04 ? '#ffe9ae' : '#e4e9eb'; for (const k of amp > .04 ? [-1, 1, 0] : [0]){ g.globalAlpha = k ? .28 * Math.min(1, amp * 1.6) : 1; const o = k * amp * dx * .55; poly(g, [[x - W / 2, root], [x - W * .32 + o, tip - up], [x + W * .32 + o, tip - up], [x + W / 2, root]], 1); g.fillStyle = grad; g.fill(); } g.globalAlpha = 1; line(g, [[x - W / 2, root], [x - W * .32, tip - up]], 'rgba(40,46,50,.55)'); if (amp > .04){ g.beginPath(); for (let k = 1; k < 4; k++){ const r = (q * 46 + k * 9); g.moveTo(x + r, tip - 2); g.arc(x, tip - 2, r, 0, -PI, true); } g.strokeStyle = `rgba(255,233,174,${.5 * amp})`; g.lineWidth = 1; g.stroke(); } });
    g.fillStyle = 'rgba(30,14,9,.86)'; g.fillRect(0, 0, w, nar ? 38 : 40); cap(g, S, S.ptr.down ? '指で押さえると、止まる' : nar ? '針が歯をはじく。長い歯ほど低い' : '針が歯の先を持ち上げ、はなれた時に鳴る。長い歯ほど低い音', '#fff1cf'); };
}, { still:3.1, label:'しんちゅうの円筒にならぶ針が、鋼のくしの歯をはじき、歯がふるえる絵' }); }

/* ---------- 仕分け機 ---------- 荷は前へ進みながら横へ出る。だから、受け口より手前で放す */
function sorter(el){ const P = MX.panel(el, [['v', 'ラインの速さ', .6, 2.6, .1, 1.6, (v) => v.toFixed(1) + 'm/秒']]); return MX.view2(el, (S) => {
  const { g, w, h, dpr } = S, nar = w < 600, M = nar ? 62 : 92, pitch = .95 * M, cy = h * (nar ? .53 : .54), half = (nar ? .5 : .58) * M, cross = 1.25, gapC = nar ? w * .5 : w * .235, COL = ['#e4572e', '#f3c13a', '#2f6f73', '#f4f1ea'], ch = nar ? [[.3, -1, 0], [.62, 1, 1], [.9, -1, 2]] : [[.24, -1, 0], [.4, 1, 1], [.58, -1, 2], [.76, 1, 0], [.93, -1, 1]], bg = '#39424a';
  const n = Math.ceil(w / pitch) + 4, rn = rng(8), box = () => ({ l:(.46 + rn() * .26) * M, b:(.36 + rn() * .3) * M, to:Math.floor(rn() * ch.length), y:0, st:0, rot:(rn() - .5) * .1, tone:rn(), code:Array.from({ length:15 }, () => rn()) }); const cars = Array.from({ length:n }, (_, i) => ({ s:i * pitch, p:rn() < .86 ? box() : null })), out = []; let v = 1.6, run = 0, flash = 0; const lamp = ch.map(() => 0), marks = ch.map(() => 0);
  S.sim = (dt) => { v = damp(v, P.v, 3, dt); const Vp = v * M, T = half / (cross * M), lead = Vp * T; ch.forEach((c, i) => { marks[i] = c[0] * w - lead; lamp[i] = Math.max(0, lamp[i] - dt * 2); }); run += Vp * dt;
    for (const c of cars){ c.s += Vp * dt; if (c.s > (n - 2) * pitch){ c.s -= n * pitch; c.p = rn() < .86 ? box() : null; } const p = c.p; if (!p) continue; const q = ch[p.to]; if (!p.st && c.s >= marks[p.to] && c.s - Vp * dt < marks[p.to]){ p.st = 1; lamp[p.to] = 1; } if (p.st){ p.y += q[1] * cross * M * dt; if (Math.abs(p.y) > half){ out.push({ p, x:c.s, y:p.y, d:q[1], vx:Vp, t:0 }); c.p = null; } } }
    for (const o of out){ o.t += dt; o.vx = damp(o.vx, 0, 7, dt); o.x += o.vx * dt; o.y += o.d * cross * M * dt * 1.05; } while (out.length && Math.abs(out[0].y) > h) out.shift(); };
  const parcel = (p, x, y) => { g.save(); g.translate(x, y); g.rotate(p.rot); const c = COL[ch[p.to][2]]; g.fillStyle = 'rgba(12,16,20,.34)'; g.fillRect(-p.l / 2 + 4, -p.b / 2 + 5, p.l, p.b); g.fillStyle = p.tone < .55 ? '#c89f6d' : p.tone < .8 ? '#e9e6df' : '#b98a58'; g.fillRect(-p.l / 2, -p.b / 2, p.l, p.b); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-p.l / 2, -1.5, p.l, 3); g.fillStyle = c; g.fillRect(-p.l / 2, -p.b / 2, 5, p.b); g.fillStyle = '#fbfaf6'; const lw = p.l * .46, lh = p.b * .5; g.fillRect(p.l * .02, -p.b * .36, lw, lh); g.fillStyle = '#23292e'; p.code.forEach((q, i) => g.fillRect(p.l * .02 + 3 + i * (lw - 6) / 15, -p.b * .36 + 3, q > .5 ? 1.6 : .8, lh * .55)); g.restore(); };
  const floor = layer(w, h, dpr, (q) => { q.fillStyle = bg; q.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 3000; i++){ q.fillStyle = r() < .5 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.07)'; q.fillRect(r() * w, r() * h, 2, 1); } for (const c of ch){ const x = c[0] * w, W = M * .98, y0 = cy + c[1] * half, y1 = c[1] < 0 ? 0 : h; q.fillStyle = '#4c5760'; q.fillRect(x - W / 2, Math.min(y0, y1), W, Math.abs(y1 - y0)); q.beginPath(); for (let y = Math.min(y0, y1); y < Math.max(y0, y1); y += 7){ q.moveTo(x - W / 2, y); q.lineTo(x + W / 2, y); } q.strokeStyle = 'rgba(255,255,255,.1)'; q.lineWidth = 1; q.stroke(); q.fillStyle = COL[c[2]]; q.fillRect(x - W / 2, y0 + (c[1] < 0 ? -13 : 6), W, 7); } q.fillStyle = '#22292f'; q.fillRect(0, cy - half - 5, w, half * 2 + 10); });
  S.frame = () => { g.drawImage(floor, 0, 0, w, h); for (const c of cars){ const x = c.s - pitch / 2, W = pitch - 3, off = c.p && c.p.st ? c.p.y : 0; g.fillStyle = '#5a666f'; g.fillRect(x, cy - half, W, half * 2); g.beginPath(); for (let y = -half + mod(off, 8); y < half; y += 8){ g.moveTo(x, cy + y); g.lineTo(x + W, cy + y); } g.strokeStyle = c.p && c.p.st ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.13)'; g.lineWidth = 1; g.stroke(); }
    // 放す線から受け口まで、荷がたどる斜めの道
    ch.forEach((q, i) => { const c = COL[q[2]], x = marks[i], e = q[0] * w; g.globalAlpha = .5 + .5 * lamp[i]; g.setLineDash([5, 5]); line(g, [[x, cy], [e, cy + q[1] * half]], c, 2); g.setLineDash([]); line(g, [[x, cy - half - 5], [x, cy + half + 5]], c, 1.25); g.globalAlpha = 1; disc(g, x, cy + q[1] * (half + 5), 4, c); });
    for (const c of cars) if (c.p) parcel(c.p, c.s, cy + c.p.y); for (const o of out) parcel(o.p, o.x, cy + o.y);
    const lead = v * half / M / cross; g.fillStyle = 'rgba(34,41,47,.86)'; g.fillRect(0, 0, nar ? w : 372, nar ? 56 : 42); cap(g, S, `${lead.toFixed(2)}m 手前で放すと、受け口に入る`, '#f4f1ea'); };
}, { still:4.6, label:'上から見た仕分け機。荷が流れながら横へ動き、斜めの道を通って受け口に入る' }); }

NX.add('gear', { before:'刻む・ためて放す', title:'小さな力を、大きくする', note:'長く動かすかわりに、力を大きくするしくみです。どれも「動かした長さ × 力」が、入れる側と出る側で同じになります（こすれを数えない時）。', layout:'cards lg', items:[
  it({ name:'ウォームギア：逆からは回せない', en:'Worm drive', h:420, nh:440, init:worm, tags:['2D', '銅版画', '減速', '押してためす'],
    desc:'ねじの形をした軸が1回まわると、かみ合った輪は<b>歯1枚ぶん</b>だけ進みます。だいだい色の歯を目で追ってください。絵を押すと、輪のほうから回そうとします。1本巻きでは坂がゆるく、すべらないので動きません。2本巻き・3本巻きにすると速く進むかわりに、逆からも回ります。弦を張る糸巻きや、止めた所で支えたい台に使われます。',
    recipe:[['歯の数', '輪は24枚。ねじは1本巻き・2本巻き・3本巻き'], ['比', '24 ÷ 本数。1本巻きなら、24回転で輪が1回転'], ['時間', 'ねじの1回転が2秒'], ['坂の角度', 'tan ＝ 本数 ÷ (24 × 0.3)。1本巻きで約7.9°'], ['逆から', 'こすれの係数を0.15と決め、約8.5°より急なら回る']],
    reduce:'だいだい色の歯が、ねじのすぐ上に来る前の1枚で止めます。',
    prompt:'Canvasで、ウォームギアの銅版画ふうの見本を作ってください。地はうすい青灰（#dfe7e9）、線は濃紺（#10222c）の1px、だいだい色（#d9480f）は歯1枚だけに使います。24枚歯の大きな輪を上に置いて上端で切り、その下に、横向きのねじを画面の幅いっぱいに置きます。ねじの山は、軸のまわりを回る線を何本も重ね、右の斜面だけ線を濃くして立体に見せます。ねじは2秒で1回転、輪は「24÷山の本数」分の1の速さで回します。山と歯の位置は同じ式から出し、いつもかみ合わせます。山の本数を1・2・3本に替えるボタンを付けます。画面を押している間は輪のほうから回そうとし、1本巻きなら輪が少しふるえて止まり、2本以上なら逆に回り出すようにしてください。',
    code:'// 輪の角度は、ねじの回転 × 山の本数 ÷ 歯の数\nconst wheel = -turns * starts * TAU / 24;\n// ねじの山の線：軸のまわりを角度 q まわる間に、横へ進む\nx = cx + (k + offset + turns * starts + starts * q / TAU) * pitch;\ny = cy - radius * Math.cos(q);\n// 坂がこすれの角度よりゆるければ、逆からは回らない\nconst locked = Math.atan(starts * pitch / (TAU * r)) < Math.atan(0.15);',
    source:[['Worm drive（Wikipedia。1本巻きは1回転で歯1枚、逆から回せない条件。英語）', 'https://en.wikipedia.org/wiki/Worm_drive']], verify:'1本巻きが1回転すると輪が歯1枚ぶん進むこと、逆から回せるかどうかが坂の角度とこすれで決まることは資料のとおりです。こすれの係数0.15は、見本のために決めた数です。' }),
  it({ name:'ねじの山は、巻きつけた坂', en:'Screw as a wrapped ramp', h:400, nh:400, init:screw, tags:['2D', '金属の光', '坂をほどく', 'つまみ'],
    desc:'ねじの山を1周ぶんほどくと、<b>細長い坂</b>になります。底の長さは軸の1周、高さは1回転で進む長さです。ナットは、この坂を上がる玉と同じ高さで動きます。つまみで進む長さを小さくすると、坂がゆるくなって、軽い力で回せるかわりに、何回も回すことになります。「回す」と「進む」をつなぐ画面の部品や、調節つまみの細かさを決める時の手がかりになります。',
    recipe:[['軸', '半径5mm。1周は31.4mm'], ['進む長さ', '1〜8mm。はじめは3mm'], ['坂の角度', 'atan(進む長さ ÷ 31.4)。3mmで約5.5°'], ['時間', '1回転 2.6秒。端で0.5秒止まって、逆へ回る']],
    reduce:'ナットが坂の途中にある1枚で止めます。',
    prompt:'Canvasで、「ねじは巻きつけた坂」が分かる見本を作ってください。地は青みの黒（#1c282f）。左に、縦に立てた銀色のねじを上下が切れる長さで置きます。山の上の斜面は明るく、下の斜面は暗く、左から光が当たる横向きのグラデーションで塗ります。しんちゅう色の六角ナットを1つ通し、回転に合わせて上下させます。右には、軸の1周（31.4mm）を底、1回転で進む長さを高さにした、黄色（#f2b632）の細い三角の坂を、ねじと同じ縮尺で置きます。白い玉が、1回転の間に坂の下から上まで動きます。ナットと玉の高さを点線で結びます。進む長さは1〜8mmのつまみで変え、坂の角度を大きな細い数字で出してください。1回転は2.6秒、端で0.5秒休みます。',
    code:'// 前から見える山の線（q は -90°〜90°）\nx = cx + R * Math.sin(q);\ny = y0 - lead * q / TAU - turns * lead;\n// ほどいた坂の角度\nconst angle = Math.atan(lead / (TAU * R));\n// 坂の上の玉：1回転の中の割合だけ進む\nconst f = turns % 1;  ball = [rampX + f * TAU * R, rampY - f * lead];',
    source:[['Screw mechanism（Wikipedia。軸に巻いた斜面という説明、1回転で進む長さと力の関係。英語）', 'https://en.wikipedia.org/wiki/Screw_mechanism']] }),
  it({ name:'差動滑車：少しの差が、大きな力になる', en:'Differential pulley', h:420, nh:480, init:hoist, tags:['2D', '重さの字', '鎖', 'つまみ'],
    desc:'大きさが少しだけちがう2つの輪を、1つにつなげて回します。鎖は、大きい輪で巻き上げられ、小さい輪で少し戻されるので、荷は<b>その差の半分</b>しか上がりません。差が小さいほど、ゆっくりで、軽い力になります。つまみを右へ動かすと、同じだけ鎖を引いても、荷がほとんど動かなくなります。「たくさん動かして、少しだけ進む」重い操作の見本です。',
    recipe:[['力の比', '2 ÷ (1 − 小さい輪 ÷ 大きい輪)。0.85で約13分の1、0.95で40分の1'], ['時間', '鎖を毎秒1.6m（画面では160px）引く。下ろす時は3倍の速さ'], ['鎖', '1本の輪。長さは変えず、荷が上がった分だけ、たれた側へ回す'], ['イージング', '引く間は同じ速さ。上と下で0.5〜0.8秒休む']],
    reduce:'荷が床から離れて、上がっている途中の1枚で止めます。',
    prompt:'Canvasで、差動滑車（チェーンブロック）の見本を作ってください。地はコンクリートのような灰緑（#c4cac7）、鎖と字はほぼ黒、朱色は引く向きの矢印と上がった高さの線だけに使います。上に、半径62pxの大きい輪と、その0.85倍の小さい輪を同じ軸に重ねて置き、いっしょに回します。鎖は1本の輪にして、大きい輪→荷をつるす輪→小さい輪→下にたれた輪の順にかけ、細長い輪と横向きの輪を交互に並べます。荷は「(大きい半径−小さい半径)×回った角度÷2」だけ上げます。荷は、ざらついた黒い四角に「1000kg」を大きく書いた物にします。小さい輪の大きさを0.6〜0.95倍で変えるつまみを付け、「13分の1」のように、いる力を大きな細い字で出してください。',
    code:'// 2つの輪はいっしょに回る。荷の動きは、巻く量と戻す量の差の半分\nup += (R - r) * dAngle / 2;\n// 引いた長さと、上がった高さの比が、そのまま力の比\nconst ratio = R * dAngle / ((R - r) * dAngle / 2);   // = 2R / (R - r)',
    source:[['Differential pulley（Wikipedia。つながって回る2つの輪と、半径の差で決まる力の比。英語）', 'https://en.wikipedia.org/wiki/Differential_pulley']], verify:'半径の差が小さいほど力が小さくてすむこと、近ければ手をはなしても荷が落ちないことは資料のとおりです。力の比は、こすれを数えない理想の値です。' }),
  it({ name:'油圧ジャッキ：何度も押して、少し上がる', en:'Hydraulic jack', h:420, nh:440, init:jack, tags:['2D', '断面図', '油の流れ', 'つまみ'],
    desc:'細い筒で押した油が、太い筒へ入ります。<b>油の量は同じ</b>なので、太い筒の面積が24倍なら、上がる高さは24分の1、力は24倍です。押すたびに玉の弁が開き、戻す間は玉がふさいで荷を支えます。いちばん上まで行くと弁をゆるめて下ろします。小さな入力を何回もためて、大きな物を動かす進み方の表現に使えます。',
    recipe:[['時間', '1回の押し引きが1.25秒（押す55%・戻す45%）'], ['面積の比', '8〜48倍。はじめは24倍。筒の太さは、比の平方根で描く'], ['上がる高さ', '押した長さ32mm ÷ 面積の比（24倍なら1.3mm）'], ['下ろす', '弁をゆるめて、1.8秒で下まで']],
    reduce:'何回か押して、荷が少し上がった1枚で止めます。',
    prompt:'Canvasで、油圧ジャッキの断面図を作ってください。地は緑がかった黒（#131c1a）、鉄の部分は細い斜線、線は白緑の1.25px、油だけこはく色（#e79a2b）です。左に細い筒、右に太い筒を置き、下の通り道でつなぎます。細い筒の太さは、太い筒の「1÷面積の比の平方根」にします。うでを1.25秒で1回押し引きし、押す間だけ、細い筒から減った油の量を面積の比で割った分だけ太い筒の床を上げます。通り道には丸い玉の弁を置き、押す間は開き、戻す間は閉じます。太い筒の上には、重さを大きな太い字で書いた白い板をのせます。上がりきったら、油を戻して1.8秒で下ろします。面積の比は8〜48倍のつまみで変えられるようにしてください。',
    code:'// 押す間だけ：同じ量の油が、太い筒へ入る\nif (pushing) lift += (stroke - before) / ratio;   // ratio = 太い面積 ÷ 細い面積\n// 断面図の太さは、面積の比の平方根\nconst thin = thick / Math.sqrt(ratio);',
    source:[['Hydraulic jack（Wikipedia。縮まない液体を、小さなポンプで太い筒へ送るしくみ。英語）', 'https://en.wikipedia.org/wiki/Hydraulic_jack']], verify:'押した力50kg分は、見本のために決めた数です。荷の重さは「50kg × 面積の比」で、こすれは数えていません。' }),
] });

NX.add('vehicle', { before:'空と海：支える力が傾く', title:'力をつなぐ・回転を変える', note:'回っている物どうしをつなぐと、速さの差や、長さの余りが出ます。それを、すべりやうでの動きで受け止めるしくみです。', layout:'cards lg', items:[
  it({ name:'クラッチ：すべりながら、速さをそろえる', en:'Friction clutch', h:400, nh:440, init:clutch, tags:['2D', '速さの線', 'すべり', 'つまみ'],
    desc:'回っている円板と、止まっている円板を押し付けます。いきなり同じ速さにはならず、<b>すべる間に、速いほうは少し遅く、遅いほうは速く</b>なって、1本の線に合わさります。右の図の縦線の部分が、すべって熱に変わる分です。ペダルのつまみを少しだけもどすと、半分つながった状態が続きます。止まった画面から、速い流れにつなぐ時の「なじませる動き」の手本になります。',
    recipe:[['時間', '1.2秒はなれる → 3.4秒かけてつなぐ → 3秒いっしょに回る'], ['力', '押し付ける力は、ペダルが82%より浅くなってから強くなる'], ['速さ', '差がある間だけ、こすれの力が両方にはたらく'], ['見せ方', '速さの線は7秒分。すべっている所だけ縦線を引く']],
    reduce:'2枚がふれて、速さが近づいている途中の1枚で止めます。',
    prompt:'Canvasで、クラッチの見本を作ってください。地は明るい灰（#d8d7d1）、エンジン側は青（#1f4fd1）、車輪側は朱（#c8391b）です。左に、放射の細い線を72本ずつ入れた2枚の円板を、少し斜めから見た細長い円で並べ、それぞれ1か所だけ色の印を付けます。大きい白い円板は回り続け、小さい黒い円板は止まっています。1.2秒待ってから、3.4秒かけて押し付け、速さの差と押す力に応じて、速いほうを遅く、遅いほうを速くします。すべっている間は、ふちから朱色の細い線を出します。右には2つの速さの線をかき、間を縦線でうめます。ペダルの深さを0〜100%で変えるつまみを付けてください。',
    code:'// こすれの力：速さの差がある間だけ、両方にはたらく\nconst diff = engine - wheel, f = grip * Math.tanh(diff * 6);\nengine += ((target - engine) * 2.2 - f * .55) * dt;\nwheel  += (f * .42 - wheel * drag) * dt;',
    source:[['Clutch（Wikipedia。つながる・すべる・はなれるの3つの状態と、こすれで伝えるしくみ。英語）', 'https://en.wikipedia.org/wiki/Clutch']], verify:'つながる・すべる・はなれるの3つの状態は資料のとおりです。速さと時間は、見えるように決めた数です。' }),
  it({ name:'自転車の変速：余った鎖を、うでが吸う', en:'Rear derailleur', h:420, nh:400, init:derail, tags:['2D', '図面', '鎖の長さ', 'つまみ'],
    desc:'後ろの歯車を小さくすると、鎖が余ります。<b>鎖の長さは変わらない</b>ので、2つの小さな輪が付いたうでが後ろへ振れて、余った分を吸います。大きい歯車へ移ると、今度は前へのびます。つまみで8枚の歯車を選べます。全体の長さが決まっている物は、1か所を変えると、別の所が動いて合わせる。画面の幅の割りふりにも似た動きです。',
    recipe:[['歯の数', '前44枚。後ろは11・13・15・18・21・24・28・32枚'], ['鎖の長さ', '32枚の時に、うでが前へ約66°のびる長さに決め、ほかでは角度のほうを解く'], ['時間', '2.4秒ごとに変速。歯車の大きさは、1秒に14枚分までの速さで変わる'], ['比', '44 ÷ 後ろの歯の数']],
    reduce:'32枚に移って、うでが前へのびた1枚で止めます。',
    prompt:'Canvasで、自転車の変速機を横から見た動く図面を作ってください。地は深い緑（#0f3331）、線はうすい緑の1px、鎖は黄（#ffd45e）、うではだいだい（#ff8a5c）です。右に44枚歯の歯車とペダル、左に11〜32枚の歯車を8つ重ねて置き、いま使う歯車だけ黄色にします。左の歯車の下に、小さな輪を2つ付けたうでを置き、鎖をSの字に通します。鎖の道は、輪どうしにふれる直線と、輪に巻きつく円弧で計算し、全体の長さがいつも同じになるうでの角度を、2分探索で求めます。鎖の粒は12.7mmおきに並べ、道にそって流します。2.4秒ごとに別の歯車へ移り、「ペダル1回転で車輪が回る数」を大きく出します。歯車を選ぶつまみも付けてください。',
    code:'// 鎖の長さが決まった値になる、うでの角度を探す\nlet a = -1.5, b = 1.4;\nfor (let i = 0; i < 22; i++){\n  const m = (a + b) / 2;\n  chainLength(teeth, m) > L ? a = m : b = m;\n}',
    source:[['Derailleur gears（Wikipedia。後ろの変速機の2つの役目と、2つの輪を付けたうで。英語）', 'https://en.wikipedia.org/wiki/Derailleur_gears']], verify:'鎖をSの字に通すうでが、歯車を小さくした時のたるみを吸うことは資料のとおりです。歯の数や寸法は、見本のために決めた数です。' }),
  it({ name:'チェーンのがたつき：歯車は、多角形', en:'Chordal action', h:420, nh:440, init:chordal, tags:['2D', '図', '速さのむら', 'つまみ'],
    desc:'鎖は曲がらない短い板のつながりなので、歯車に巻くと、円ではなく<b>多角形</b>になります。そのため、歯車を同じ速さで回しても、鎖は上下にゆれ、速くなったり遅くなったりします。6枚で約13%、24枚では1%より小さくなります。つまみで歯の数を変えて、右の線を見くらべてください。細かさが足りないと、がたついて見える。コマの数や、曲線を直線でつなぐ数を決める時も同じです。',
    recipe:[['速さのむら', '1 − cos(180° ÷ 歯の数)。6枚で13.4%、24枚で0.9%'], ['時間', '歯車は1回転 約6.6秒で、同じ速さ'], ['線', '鎖の速さを5秒分。いちばん速い所を細い線で示す'], ['順番', 'さわるまでは、6→9→14→24枚を6秒ごとに見せる']],
    reduce:'6枚の歯車で、鎖が下がりはじめた1枚で止めます。',
    prompt:'Canvasで、歯車と鎖のがたつきが分かる見本を作ってください。地は白に近い灰、線は黒、赤（#d8261c）は「真上の高さの点線」「いまの半径」「速さの線」だけに使います。左に歯車を置き、鎖を左からまっすぐ引いて、上のピンから時計回りに巻きつけます。鎖の板の長さは「2×半径×sin(180°÷歯の数)」、まっすぐな部分の高さは「半径×cos(ずれの角度)」にします。右に、鎖の速さの線を流し、「1−cos(180°÷歯の数)」を大きな細い数字で出します。歯の数は5〜30枚のつまみで変えられ、さわるまでは6・9・14・24枚を6秒ごとに切り替えてください。',
    code:'const step = TAU / teeth;\n// いちばん上のピンの、真上からのずれ（-step/2 〜 step/2）\nconst q = ((angle + step/2) % step) - step/2;\nconst height = R * Math.cos(q), speed = omega * R * Math.cos(q);\nconst ripple = 1 - Math.cos(Math.PI / teeth);',
    source:[['The Complete Guide to Chain「2.2.1 Chordal Action」（歯の数と、速さのむらの式。英語）', 'http://chain-guide.com/basics/2-2-1-chordal-action.html']], verify:'速さのむらが 1−cos(180°/歯の数) になることは資料のとおりです。' }),
] });

NX.add('factory', { before:'重ねて作る・踏みとどまる', title:'流れと回転を、力にする', note:'空気や風を、形で受けとめて仕事に変える機械です。部屋の大きさや羽根の角度が、そのまま力の強さになります。', layout:'cards lg', items:[
  it({ name:'風車：強い風を、羽根をねじって受け流す', en:'Wind turbine pitch control', h:440, nh:480, init:wind, tags:['2D', '夕方の空', '上限を守る', 'つまみ'],
    desc:'風車は、風が強いほど回す、という機械ではありません。決めた風の速さまでは羽根の面で受け、<b>それをこえると羽根をねじって受け流し</b>、作る電気の量を同じに保ちます。強すぎる時は、羽根を風に沿わせて止まります。右の図の白い羽根が、羽根を切った面です。入ってくる量がふえても、出す量を一定に保つ「上限の守り方」の見本になります。',
    recipe:[['風の速さ', '3m/秒で回りはじめ、12m/秒で最大、25m/秒で止める'], ['ねじる角度', '12m/秒まで0°、25m/秒で24°、止める時は88°'], ['電気の量', '12m/秒までは風の速さの3乗。その先は一定'], ['時間', 'ねじる動きは約0.4秒遅れて追い、回転はさらにゆっくり変わる']],
    reduce:'強い風の中で、羽根を少しねじっている1枚で止めます。',
    prompt:'Canvasで、夕方の空に立つ3枚羽根の風車を作ってください。空は、上が青灰、下が桃色で、ノイズで作った雲を最初に1回だけ描きます。風車は白く、羽根は根もとが太く先が細い形で、片側を明るく、もう片側を青灰にします。風の速さを2〜28m/秒で変え、3m/秒までは羽根を88°ねじって待ち、12m/秒までは0°で受け、12〜25m/秒では0→24°へねじり、25m/秒をこえたら88°にして止めます。右（せまい画面では下）に紺色の面を置き、羽根を切った形をねじった角度で回し、まわりを流れる細い線をよけさせます。その下に、電気の量の線と、いまの位置の白い点を出します。風の速さのつまみも付けてください。',
    code:'const pitch = v < 3 ? 88 : v <= 12 ? 0 : v > 25 ? 88 : Math.pow((v - 12) / 13, .72) * 24;\nconst power = v < 3 || v > 25 ? 0 : Math.min(1, Math.pow(v / 12, 3));\n// 正面から見た羽根の幅は、ねじるほど細くなる\nconst width = chord * Math.abs(Math.cos(twist + pitch));',
    source:[['Wind turbine design（Wikipedia。回りはじめと止める風の速さ、決めた速さをこえた時の羽根の角度の調節。英語）', 'https://en.wikipedia.org/wiki/Wind_turbine_design']], verify:'3〜4m/秒ほどで回りはじめ25m/秒で止めること、決めた速さをこえると羽根の角度で調節することは資料のとおりです。最大になる12m/秒と、ねじる角度の表は、見本のために決めた数です。' }),
  it({ name:'スクロール圧縮機：うずが、空気を中心へ寄せる', en:'Scroll compressor', h:440, nh:480, init:scroll, tags:['2D', '断面図', '部屋が縮む', 'うず'],
    desc:'同じ形のうずを2枚、向きを逆にして重ねます。赤いうずは<b>回らずに、小さな円をえがいて動く</b>だけです。すると、壁がふれ合う場所が中へ進み、三日月の形の部屋が、小さくなりながら中心へ寄ります。中の粒の数は同じなので、だんだん混み合い、色が青から黄に変わります。エアコンなどに使われるしくみで、止まらない読み込みの表現にも向いています。',
    recipe:[['うずの形', '円の糸ほどきの線（インボリュート）。約2.5周'], ['動く半径', '壁の間のすき間とちょうど同じ：a × (π − 2 × 壁の厚みの角度)'], ['時間', '1周 約2.2秒。つまみで止まるまで遅くできる'], ['色', '部屋の面積から圧力を出し、青緑 → だいだい → うす黄']],
    reduce:'三日月の部屋が大・中・小と3段に並んだ1枚で止めます。',
    prompt:'Canvasで、スクロール圧縮機の断面を作ってください。地は焦げ茶（#1d1512）、固定のうずは生成り、動くうずは赤茶（#c9512b）です。うずは「x=a(cosφ+(φ±α)sinφ)、y=a(sinφ−(φ±α)cosφ)」の2本の線の間をぬった壁で、約2.5周にします。動くうずは180°回した同じ形で、向きは変えずに、半径 a(π−2α) の円の上を2.2秒で1周させます。2枚の壁の間の三日月の部屋を、ふれ合う所から1周分ずつに分けてぬり、面積が小さいほど青緑→だいだい→うす黄に変えます。部屋の中には、いつも同じ数の細かい粒を入れ、縮むほど混み合って見えるようにします。横に圧力の線と、いまの部屋の点を出してください。',
    code:'// 動くうずの中心は、小さな円の上。向きは変えない\nconst ro = a * (Math.PI - 2 * al), o = [ro * Math.cos(th), ro * Math.sin(th)];\n// 壁がふれる所：うずの法線が、動いた向きとそろう角度\nconst touch = th + Math.PI / 2 + k * TAU;   // k 番目の部屋は touch 〜 touch + TAU',
    source:[['Scroll compressor（Wikipedia。片方が回らずに円をえがき、部屋を中へ送るしくみ。英語）', 'https://en.wikipedia.org/wiki/Scroll_compressor']], verify:'うずの片方が自転せずに円運動し、間の部屋を送って圧縮することは資料のとおりです。圧力は、部屋の面積から見本用の式で出した目安です。' }),
  it({ name:'ロータリーエンジン：3つの部屋で同時に働く', en:'Wankel rotary engine', h:440, nh:480, init:rotary, tags:['2D', '断面図', '4つの仕事', '歯車'],
    desc:'まゆの形の部屋の中で、おむすび形の三角が回ります。3つの角はいつも壁にふれていて、できた3つの部屋が、<b>吸う・押しちぢめる・燃えて押す・はき出す</b>を、少しずつずれて同時に進めます。だいだいの点を見ると、まん中の軸が3回まわる間に、三角は1回しか回りません。4つの仕事が、とぎれずに受けつがれる流れの見本です。',
    recipe:[['部屋の形', 'x = e·cos3α + R·cosα、y = e·sin3α + R·sinα。R は e の7倍'], ['歯車', '真ん中の動かない歯車24枚と、三角の内側の36枚（2：3）'], ['比', '軸3回転で、三角が1回転'], ['時間', '軸1回転が2.5秒']],
    reduce:'右の部屋でちぢめ、左の部屋で燃えている1枚で止めます。',
    prompt:'Canvasで、ロータリーエンジンの断面図を作ってください。地は明るい灰緑（#d8d9d3）、線は濃紺の1.25pxです。外の壁は、式「x=e·cos3α+R·cosα、y=e·sin3α+R·sinα（R=7e）」のまゆの形で、厚みの部分に細い斜線を入れます。中に、3つの角が壁にふれる、ふくらんだ三角を置き、円くけずった金属の光を付けます。三角の中心を半径eで回し、向きはその3分の1の速さで回します。内側に36枚の歯車、真ん中に動かない24枚の歯車をかみ合わせます。3つの部屋を、吸う＝うす青、ちぢめる＝濃い青緑、燃える＝朱、はき出す＝灰茶でぬり、燃えはじめだけ明るくします。横に「3 : 1」を大きく出し、4つの仕事の名前を色の帯で並べてください。',
    code:'const b = turns * TAU;              // 軸の角度\nconst c = [e * Math.cos(b), e * Math.sin(b)];   // 三角の中心\nconst rot = b / 3;                  // 三角の向きは、3分の1の速さ\n// 3つの角は、いつも壁の上に来る\napex = [c[0] + R * Math.cos(rot + i * TAU/3), c[1] + R * Math.sin(rot + i * TAU/3)];',
    source:[['Wankel engine（Wikipedia。部屋の形、軸3回転で三角1回転、歯車の比2：3。英語）', 'https://en.wikipedia.org/wiki/Wankel_engine']], verify:'部屋の形が外トロコイドであること、軸3回転で三角が1回転すること、歯車の比が2：3であることは資料のとおりです。吸う口・はく口の位置と、4つの仕事の切りかわる時刻は、簡単にしています。' }),
] });

NX.into('everyday', '中で起きていること', [
  it({ name:'エレベーターのつり合い：差の分だけ引く', en:'Elevator counterweight', h:440, nh:440, init:lift, tags:['2D', '夜の断面', 'つり合い', 'つまみ'],
    desc:'かごの反対側には、おもりがつってあります。おもりは<b>「かご＋定員の半分」の重さ</b>なので、モーターが受け持つのは、その差だけです。人が少ないと、おもりのほうが重く、空のかごは上へ行きたがります。つまみで人数を変えて、差の数字を見てください。動きは、始めと終わりがなめらかで、止まる時にゆれない速さの付け方です。',
    recipe:[['重さ', 'かご1200kg、定員16人（1人65kg）、おもり1720kg'], ['時間', '「1秒＋階の数×0.34秒」。止まって1.4秒待つ'], ['イージング', '7次の式 t⁴(35−84t+70t²−20t³)。速さも、加わる力も、両端で0'], ['おもりの動き', 'かごと同じ長さだけ、逆へ動く']],
    reduce:'かごが上がり、おもりが下がっている途中の1枚で止めます。',
    prompt:'Canvasで、夜の建物の断面にエレベーターが動く見本を作ってください。地は濃い紺（#121a26）、かごと窓の明かりはあたたかい黄（#ffc877）、線はうすい灰青の1pxです。9階建ての各階に、小さな四角い窓を何十個も並べ、明かりの付いた窓と消えた窓を混ぜます。かごの反対側に、横線の入った灰色のおもりをつり、上の滑車でつないで、逆向きに同じ長さだけ動かします。動き方は、始めと終わりで速さと加わる力が0になる7次の式にし、時間は「1秒＋階の数×0.34秒」です。乗る人数を0〜16人で変えるつまみを付け、かご（1200kg＋人数×65kg）とおもり（1720kg）の差を大きな数字と左右にのびる棒で出してください。',
    code:'// 速さ・加わる力・その変わり方まで、両端で0になる\nconst smooth = t => t**4 * (35 - 84*t + 70*t*t - 20*t**3);\ncar = lerp(from, to, smooth(time / T));\ncounterweight = total - car;                 // 逆向きに、同じ長さ\nconst diff = (cab + people * 65) - (cab + capacity * .5);',
    source:[['Elevator（Wikipedia。おもりの重さは、かご＋定員の40〜50%。英語）', 'https://en.wikipedia.org/wiki/Elevator']], verify:'おもりの重さが「かご＋定員の40〜50%」であることは資料のとおりです。かごの重さ・定員・1人65kgは、見本のために決めた数です。' }),
  it({ name:'オルゴール：針が歯を持ち上げて、はなす', en:'Music box cylinder and comb', h:420, nh:400, init:musicbox, tags:['2D', 'しんちゅうの光', '順番の記録', '押して止める'],
    desc:'円筒に植えた針が、鋼のくしの歯の先を少し持ち上げます。音が鳴るのは、持ち上げた時ではなく<b>はなれた瞬間</b>です。長い歯ほどゆっくりふるえて、低い音になります。円筒の1周が、そのまま曲の長さです。絵を押している間は止まります。いつ・どれを鳴らすかを並べた表が、動きになる。予定表や、順番に光る演出の見本に使えます。音は出しません。',
    recipe:[['時間', '円筒の1周が約15秒。1周を32に分けて針を植える'], ['歯の数', '広い画面は40本、せまい画面は18本。左ほど長い'], ['ふるえ', 'はなれた瞬間から弱まる。低い歯は長く、高い歯は短く残る'], ['針', '低い音は8つごと、中の音は4つごと、高い音は細かく']],
    reduce:'何本かの歯が、鳴りはじめた1枚で止めます。',
    prompt:'Canvasで、オルゴールの円筒とくしの歯を、正面から見た見本を作ってください。まわりは木目の入った焦げ茶、円筒はしんちゅうの光（上から暗い・明るい・暗いの縦のグラデーション）、歯は銀色です。円筒には明るい小さな針を並べ、15秒で1周させ、針は奥から手前へ流します。下に、左ほど長い40本の鋼の歯を立て、先を円筒の下のほうに近づけます。針が歯の先に来たら先を少し持ち上げ、はなれた瞬間から、歯の幅の半分ほどのふるえを重ねた形で見せ、低い歯は約0.9秒、高い歯は約0.4秒で弱めます。鳴った歯は1秒ほど黄色がかった明るさにします。曲は、5つの音の音階から乱数で新しく作ってください。押している間は止めます。',
    code:'// 針が歯の先にふれてから、はなれるまで\nconst p = (pinAngle + turn - tipAngle + .11) % TAU;\nif (p < .11) lift = p / .11;            // 持ち上がる\nelse if (before < .11) hitTime = now;   // はなれた瞬間に鳴る\nconst swing = Math.exp(-(now - hitTime) * (low ? 1.1 : 2.6));',
    source:[['Music box（Wikipedia。回る円筒の針が、音の高さを合わせた鋼のくしの歯をはじくしくみ。英語）', 'https://en.wikipedia.org/wiki/Music_box']] }),
]);

NX.into('factory', '待つ・合わせる・受け渡す', [
  it({ name:'仕分け機：流れながら、横へ渡す', en:'Cross-belt sorter', h:420, nh:440, init:sorter, tags:['2D', '真上から', '先読み', 'つまみ'],
    desc:'荷をのせた短いベルトの列が、止まらずに流れます。受け口に来てから横へ動かすと、行き過ぎてしまいます。荷は<b>前へ進みながら横へ出る</b>ので、その分だけ手前で放します。点線が、荷がたどる斜めの道です。つまみでラインを速くすると、放す場所が受け口から遠ざかります。動く物に合わせて渡す時は、着く時間から逆算して、先に始めるのがこつです。',
    recipe:[['ラインの速さ', '毎秒0.6〜2.6m。はじめは1.6m'], ['横の速さ', '毎秒1.25m'], ['手前の長さ', 'ラインの速さ × (幅の半分 ÷ 横の速さ)。1.6m/秒なら約0.74m'], ['色', '荷の左はしの色と、受け口の色をそろえる']],
    reduce:'いくつかの荷が、斜めの道を通って受け口へ入る途中の1枚で止めます。',
    prompt:'Canvasで、荷物の仕分け機を真上から見た見本を作ってください。床は青みの灰（#39424a）、ラインは黒に近い帯、荷は段ボール色と白で、短い影と、細い縦線の並んだ白い札を付けます。短いベルトを1台ずつ並べ、毎秒1.6mで右へ流し、8割強に荷をのせます。ラインの上下に、朱・黄・青緑の受け口を5つ置き、荷の左はしに行き先の色を付けます。荷は、受け口より「ラインの速さ×(幅の半分÷1.25)」だけ手前で横へ動かしはじめ、斜めに進んで受け口に入れ、入ったあとは前向きの速さを弱めます。放す場所から受け口まで、色の点線を引きます。ラインの速さを0.6〜2.6m/秒で変えるつまみを付けてください。',
    code:'// 横へ出るのにかかる時間の間も、荷は前へ進む\nconst time = halfWidth / crossSpeed;\nconst lead = lineSpeed * time;\nif (!released && x >= chuteX - lead) released = true;',
    source:[['Cross-belt sorter（Wikipedia。流れの向きと直角に動く短いベルトで仕分けるしくみ。英語）', 'https://en.wikipedia.org/wiki/Cross-belt_sorter']] }),
]);
})();
