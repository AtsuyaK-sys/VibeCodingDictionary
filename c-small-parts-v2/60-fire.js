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
  let mean = 0; reset = 1e6; for (let i = 0; i < 60 * 15; i++) S.sim(1 / 60); reset = clk - .9; for (let i = 0; i < 60 * 7; i++) S.sim(1 / 60);
  const tag = [...Array(N).keys()].sort((a, b) => B[a].x - B[b].x), row = []; tag.forEach((k, r) => row[k] = r);
  // 目で追う3匹：画面の左・中・右から、手前の物を選ぶ
  const MARK = ['#ff9e6b', '#7fd4ff', '#ffd9f0'], mark = [[.1, .34], [.32, .52], [.74, .92]].map(([a, b]) => B.map((q, i) => i).filter(i => B[i].x > a * w && B[i].x < b * w && B[i].y > VH * .3 && B[i].y < VH * .75).sort((p, q) => B[q].z - B[p].z)[0]);
  S.frame = () => {
    g.drawImage(base, 0, 0, w, h); const all = B.reduce((s, b) => s + b.b, 0) / N; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(.62, all * .72); g.drawImage(glow, 0, 0, w, h);
    g.save(); g.beginPath(); g.rect(0, 0, w, VH); g.clip();
    g.globalCompositeOperation = 'source-over'; for (const b of B){ if (b.b > .5) continue; const [x, y] = spot(b, clk), r = 2.3 * b.z + .6; g.globalAlpha = .5 * (1 - b.b * 2); g.fillStyle = '#c9d6b0'; g.beginPath(); g.ellipse(x, y, r * 1.5, r * .8, .3, 0, TAU); g.fill(); } g.globalCompositeOperation = 'lighter';
    for (const b of B){ if (b.b < .02) continue; const [x, y] = spot(b, clk), r = (nar ? 27 : 36) * b.z; const m = Math.min(1, b.b * 1.1); if (!b.sit) for (let k = 1; k < 4; k++){ const p = spot(b, clk - k * .07), q = B0(b, k * .07) * .5 / k; if (q < .03) continue; g.globalAlpha = q; g.drawImage(dot, p[0] - r * .7, p[1] - r * .7, r * 1.4, r * 1.4); } g.globalAlpha = m; g.drawImage(dot, x - r, y - r, r * 2, r * 2);
      const u = x / w, ry = HZ + (HZ - Math.min(y, HZ - 4)) * .5 + (b.z - .45) * VH * .28; if (u > .3 && u < .8 && ry < VH){ g.globalAlpha = m * .34; for (let k = 0; k < 3; k++) g.drawImage(dot, x - r * .5 + Math.sin(clk * 2.4 + k * 1.9 + b.s) * 3, ry + k * r * .34 - r * .16, r, r * .34); } }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.font = `700 12px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; mark.forEach((i, k) => { if (i === undefined) return; const [x, y] = spot(B[i], clk), r = nar ? 13 : 17; g.strokeStyle = MARK[k]; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.fillStyle = MARK[k]; g.beginPath(); g.arc(x + r * .8, y - r * .8, 8, 0, TAU); g.fill(); g.fillStyle = '#10222a'; g.fillText(k + 1, x + r * .8, y - r * .8 + .5); });
    g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // 1行が1匹。光った時間を、右から左へ流れる帯に
    g.fillStyle = '#0f1f24'; g.fillRect(0, VH, w, SH); g.fillStyle = '#5b7f7c'; g.fillRect(0, VH, w, 1.5); const x1 = w - 16, x0 = nar ? 32 : 200, y0 = VH + (nar ? 32 : 10), rh = (h - 9 - y0) / N, px = (t) => x1 - (clk - t) / SPAN * (x1 - x0);
    g.fillStyle = '#d9ec62'; for (const e of ev){ const a = Math.max(x0, px(e.a)), z = px(e.z || clk); if (z > a) g.fillRect(a, y0 + row[e.i] * rh, z - a, Math.max(1.2, rh * .78)); }
    mark.forEach((i, k) => { if (i === undefined) return; const y = y0 + (row[i] + .4) * rh; g.fillStyle = MARK[k]; for (const e of ev) if (e.i === i){ const a = Math.max(x0, px(e.a)), z = px(e.z || clk); if (z > a) g.fillRect(a, y - 2, z - a, 4); } g.beginPath(); g.arc(x0 - 14, y, 8, 0, TAU); g.fill(); g.fillStyle = '#10222a'; g.font = `700 12px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k + 1, x0 - 14, y + .5); });
    g.font = `700 ${FS}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#e6efd9'; if (nar) g.fillText('1行が1匹。縦にそろうと、同時に光る', 14, VH + 17); else { g.fillText('1行が1匹の記録', 14, VH + 22); g.fillStyle = '#b9ccc0'; g.fillText('縦の帯になると、', 14, VH + 50); g.fillText('同時に光っている', 14, VH + 70); }
    say(g, order < .45 ? 'まだ、ばらばら' : order < .85 ? 'となりにつられて、そろい始める' : '川ぜんたいが、1つの息になる', '#10222a', '#dfe9c8', 12, 12, FS);
  };
  const B0 = (b, d) => { const P = C.st && C.st.p === 1 ? 4 : 2, q = mod(b.th / TAU - d / P + .5, 1) - .5; return Math.exp(-((q / BRIGHT) ** 2)); };
}
items.fire = (el) => { const C = {}, off = MX.view2(el, S => fire(S, C), { cls:'mx-c-small-fire', bg:'#16303a', still:8.05, label:'夜の川のホタル。はじめはばらばらに光り、しだいにそろって、岸の草が同じ拍子で明るくなる。下に1匹ずつの光の記録が並ぶ' });
  C.st = MX.panel(el, [['p', '間隔', ['西日本 約2秒', '東日本 約4秒'], 0], ['k', 'つられやすさ', 0, 100, 5, 60, v => v + '%']]); const b = document.createElement('button'); b.type = 'button'; b.className = 'mx-c-small-btn'; b.textContent = 'ばらばらに戻す'; b.onclick = () => { const p = el.querySelector('.mx-play'); if (p && p.textContent[0] === '▶') p.click(); if (C.scatter) C.scatter(); }; el.querySelector('.mx-ctl').append(b); return off; };

