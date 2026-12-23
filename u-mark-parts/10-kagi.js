/* ---------- 合鍵店：町の屋根をなぞる針と、鍵を削る刃 ---------- 針と刃が1本の棒でつながり、屋根の並びがそのまま鍵の山になる */
IT.kagi = { name:'合鍵店のしるし：町の屋根をなぞると、鍵の山になる', en:'Rooftop Key', h:540, wide:true, tags:['ロゴ', '作られ方', '切り絵', '重ね合わせ'],
  init:(el) => mark(el, 'kagi', 7.5, `
    <h3 class="mx-u-mark-sr">町の形の、合鍵。</h3><p class="mx-u-mark-sr">鍵の山が、家の屋根の並びになっているしるしです。</p>
    <div class="ft"><b>坂上合鍵店</b><p>1本 10分　／　10時〜19時・水曜休み</p></div>`, (S) => {
    const { w, h, nar } = S, C = { bg:'#f3aaa0', dk:'#4d1127', wh:'#fff1e8', md:'#e08579' };
    /* 町の屋根。[はば, 屋根の点（はばに対する割合, 高さ）, 窓（x, y）]。すき間はどこも12、窓は一辺13 */
    const G = 12, B = [
      [88, [[0, 62], [.5, 100], [1, 62]], [[37.5, 34]]], [66, [[0, 90], [.2, 90], [.2, 112], [.4, 112], [.4, 90], [1, 90]], [[13, 60], [40, 60], [13, 34], [40, 34]]], [96, [[0, 74], [.5, 124], [1, 74]], [[41.5, 62], [41.5, 34]]],
      [99, [[0, 92], [1 / 3, 62], [1 / 3, 92], [2 / 3, 62], [2 / 3, 92], [1, 62]], [[10, 34], [43, 34], [76, 34]]],
      [26, [[0, 108], [-.2, 108], [.5, 134], [1.2, 108], [1, 108]], [[6.5, 82]]], [90, [[0, 58], [.5, 98], [1, 58]], [[22, 34], [55, 34]]], [50, [[0, 82], [1, 82]], [[18.5, 44]]]], HM = 140, BASE = 30, LOW = 30;
    const pf = [[0, LOW]], win = []; let X = 0; for (const [bw, r, ws] of B){ X += G; pf.push([X, LOW]); for (const [a, y] of r) pf.push([X + a * bw, y]); pf.push([X + bw, LOW]); for (const [a, y] of ws) win.push([X + a, y]); X += bw; } X += G; pf.push([X, LOW]); const L = X + 62;
    const at = (x) => { let m = 0; for (let d = -4; d <= 4; d += 2){ const u = x + d; for (let i = 1; i < pf.length; i++){ const a = pf[i - 1], b = pf[i]; if (u >= min(a[0], b[0]) && u <= max(a[0], b[0])) m = max(m, a[0] === b[0] ? max(a[1], b[1]) : lerp(a[1], b[1], (u - a[0]) / (b[0] - a[0]))); } } return u0(x, m); }, u0 = (x, m) => x > X ? LOW : m;
    const BOW = 96, SH = 26, TOT = BOW * 2 + SH + L, M = nar ? 14 : 44, k = (w - M * 2) / TOT, FT = nar ? 116 : 70;
    const gy = nar ? (h - FT + 28 + (w - 24) * .21 + (w - 20) * .36 + 24) / 2 + HM * k / 2 : h - FT - 62, kx = M + (BOW * 2 + SH) * k, ty = nar ? h * .34 : 40 + HM * k;              // 鍵の地面の高さ、山のはじまりのx、町の地面の高さ
    const body = (g, full) => { g.beginPath(); const y1 = BASE; g.moveTo(0, y1); if (full){ g.lineTo(0, -HM); g.lineTo(X, -HM); } else for (const [x, y] of pf) g.lineTo(x, -y); g.lineTo(X + 4, -LOW); g.lineTo(L - 6, y1 - 24); g.quadraticCurveTo(L + 4, y1 - 12, L - 12, y1); g.closePath(); };
    const bow = (g) => { const cx = -SH - BOW, cy = -HM / 2 + BASE / 2 + 2; g.beginPath(); g.arc(cx, cy, BOW, 0, TAU); g.moveTo(cx - BOW * .42 + 27, cy); g.arc(cx - BOW * .42, cy, 27, 0, TAU, true); g.fill('evenodd'); g.fillRect(-SH - 30, -44, SH + 31, 44 + BASE); g.fillRect(-16, -72, 17, 72 + BASE); };
    const holes = (g, q = 1, n = win.length) => { for (let i = 0; i < n; i++){ const [x, y] = win[i], s = 13 * q; g.fillRect(x + 6.5 - s / 2, -y - 6.5 - s / 2, s, s); } };
    /* 小さく使う時のしるし：家を4軒にへらし、窓を大きくする。ox,oy は山のはじまりの地面 */
    const SB = [[128, [[0, 70], [.5, 122], [1, 70]]], [112, [[0, 92], [.22, 92], [.22, 124], [.5, 124], [.5, 92], [1, 92]]], [140, [[0, 78], [.5, 138], [1, 78]]], [112, [[0, 84], [1, 84]]]];
    const key = (g, ox, oy, s, fg, bg) => { const gp = (X - SB.reduce((a, b) => a + b[0], 0)) / 5; g.save(); g.translate(ox, oy); g.scale(s, s); g.fillStyle = fg; bow(g); g.beginPath(); g.moveTo(0, BASE); g.lineTo(0, -16); let x = 0; const ws = []; for (const [bw, r] of SB){ x += gp; g.lineTo(x, -16); for (const [a, y] of r) g.lineTo(x + a * bw, -y); g.lineTo(x + bw, -16); ws.push(x + bw / 2); x += bw; } g.lineTo(X + 4, -16); g.lineTo(L, BASE - 8); g.lineTo(L - 12, BASE); g.closePath(); g.fill(); g.fillStyle = bg; for (const c of ws) g.fillRect(c - 17, -62, 34, 34); g.restore(); };
    const T0 = .5, T1 = 3.7, chips = Array.from({ length:70 }, (_, i) => { const r = rng(i * 7 + 3); r(); return [T0 + (i + r()) / 70 * (T1 - T0), (r() - .72) * 190, -90 - r() * 190, 3 + r() * 6, r() * 9]; });
    const HL = nar ? ['町の形の、', '合鍵。'] : ['町の形の、合鍵。'], FS = nar ? [(w - 24) / 4.75, (w - 20) / 2.75] : [w * .131];
    S.draw = (t) => { const g = S.g; g.fillStyle = C.bg; g.fillRect(0, 0, w, h);
      const u = clamp((t - T0) / (T1 - T0)), cx = lerp(-16, X + 30, u), hy = at(cx), drop = ease.inQuad(clamp((t - 4.35) / .36)), hit = t - 4.71, bump = hit > 0 ? 9 * exp(-hit * 7) * cos(hit * 26) : 0, fade = sm(5.15, 5.6, t), KY = gy + bump;
      /* 題字：屋根のすぐ上の、見えない線から上がる。同じ色の鍵とは重ねない */
      const rise = pr(t, 5.35, 1.0, ease.outCubic); if (rise > 0){ g.save(); g.beginPath(); g.rect(0, 0, w, gy - HM * k - 10); g.clip(); const DY = (gy - HM * k - 10 - (nar ? 28 : 40)) * (1 - rise); g.fillStyle = C.dk; g.textBaseline = 'alphabetic'; HL.forEach((s, i) => { const fs = FS[i], Y1 = (nar ? [28, 100][i] : 40) + fs * .84; g.font = `900 ${fs}px ${GO}`; let x = nar ? 12 : M - 6; for (const c of s){ g.fillText(c, x, Y1 + DY); x += fs * ('、'.includes(c) ? .62 : .985); } }); g.restore(); }
      /* 鍵。刃が通った所だけ、町の形に下がる */
      g.save(); g.translate(kx, KY); g.scale(k, k); g.fillStyle = C.dk; bow(g); g.save(); g.beginPath(); g.rect(-5, -400, u < 1 ? cx + 5 : 3000, 800); g.clip(); body(g); g.fill(); g.restore(); if (u < 1){ g.save(); g.beginPath(); g.rect(cx - .8, -400, 2000, 800); g.clip(); body(g, true); g.fill(); g.restore(); }
      g.fillStyle = C.bg; g.fillRect(8, BASE - 13, L - 70, 4.5); if (hit > 0) holes(g); const lit = floor(win.length * clamp((t - 6.3) / 1.1)); if (lit){ g.fillStyle = C.wh; holes(g, 1, lit); } g.restore();
      /* 町。なぞり終わると、鍵の上へ落ちて、ぴったり重なる */
      if (fade < 1){ const y = lerp(ty, KY, drop); if (hit < 0){ g.globalAlpha = 1 - sm(3.9, 4.35, t); g.fillStyle = C.wh; g.fillRect(0, ty - 1, w, 3); g.globalAlpha = 1; } g.save(); g.globalAlpha = 1 - fade; g.translate(kx, y); g.scale(k, k); g.beginPath(); pf.forEach(([x, Y], i) => i ? g.lineTo(x, -Y) : g.moveTo(x, -Y)); g.lineTo(X, 0); g.lineTo(0, 0); g.closePath(); g.fillStyle = C.wh; g.fill(); g.fillStyle = C.dk; holes(g); g.restore(); }
      /* 針と刃。1本の棒でつながって、同じだけ上下する */
      const up = pr(t, T1, .55, ease.inCubic); if (up < 1){ const tip = ty - hy * k, cut = KY - hy * k, X1 = kx + cx * k, oy = -up * (h + 60), bx = X1 + 26 * k; g.save(); g.translate(0, oy); g.strokeStyle = g.fillStyle = C.md; g.lineWidth = 7 * max(k, .55); g.lineJoin = 'round'; const a = tip - 46 * k, b = cut - 58 * k; g.beginPath(); g.moveTo(X1, a); g.lineTo(bx, a); g.lineTo(bx, b); g.lineTo(X1, b); g.stroke(); g.fillStyle = C.dk; poly(g, [[X1 - 5 * k, a - 8 * k], [X1 + 5 * k, a - 8 * k], [X1 + 5 * k, tip - 12 * k], [X1, tip], [X1 - 5 * k, tip - 12 * k]]); g.fill(); g.fillStyle = C.wh; poly(g, [[X1 - 8 * k, b - 14 * k], [X1 + 8 * k, b - 14 * k], [X1 + 8 * k, cut - 12 * k], [X1, cut], [X1 - 8 * k, cut - 12 * k]]); g.fill(); g.strokeStyle = C.dk; g.lineWidth = 2 * k; for (let y = b - 8 * k + mod(t * 60, 9) * k; y < cut - 14 * k; y += 9 * k){ g.beginPath(); g.moveTo(X1 - 8 * k, y + 4 * k); g.lineTo(X1 + 8 * k, y - 3 * k); g.stroke(); } g.restore(); }
      g.fillStyle = C.dk; for (const [a, vx, vy, s, r] of chips){ const q = t - a; if (q < 0 || q > .75) continue; const c0 = lerp(-16, X + 30, (a - T0) / (T1 - T0)); if (c0 < 0 || c0 > X) continue; g.save(); g.translate(kx + (c0 * 1 + vx * q) * k, KY + (-at(c0) + vy * q + 420 * q * q) * k); g.rotate(r + q * 9); g.globalAlpha = 1 - q / .75; g.fillRect(-s / 2, -s / 4, s, s / 2); g.restore(); } g.globalAlpha = 1;
      /* 下の帯：小さくして、色を逆にした、しるし */
      g.fillStyle = C.dk; g.fillRect(0, h - FT, w, FT); const s2 = (nar ? 96 : 142) / TOT; key(g, (nar ? 14 : 34) + (BOW * 2 + SH) * s2, h - (nar ? 78 : 26), s2, C.wh, C.dk); };
  }) };
