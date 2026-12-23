/* ---------- 食パン ---------- 360円の食パンを1本のパンに見立て、1円を同じ厚みにして、行き先ごとに切る */
IT.bread = { name:'360円の食パンを、お金の行き先で切り分ける', en:'Slicing the Price', h:540, wide:true, tags:['厚み', '内訳', 'お金', '架空の数字'],
  init:(el) => data(el, 'bread', 5.6, `
    <h3><span>360円の食パン。</span><span>店に残るのは、</span></h3>
    <p class="big"><b>43</b>円</p>
    <p class="${P}-sr">内訳は、材料104円、つくる人126円、家賃47円、光熱費31円、袋9円、店に残るお金43円。合わせて360円。架空の数字です。</p>
    <ul aria-hidden="true">${[['材料', 104], ['つくる人', 126], ['家賃', 47], ['光熱費', 31], ['袋', 9], ['店に残る', 43]].map(([n, v]) => `<li><b>${v}<em>円</em></b><span>${n}</span></li>`).join('')}</ul>
    <p class="ft">厚さは、金額と同じ割合。<span class="nb">パン屋も内訳も、架空です。</span></p>`, (S) => {
    const { g, w, h, nar, dpr, $, $$ } = S, V = [104, 126, 47, 31, 9, 43], N = V.length, r = rng(4);
    /* L：1円の厚み（画素）。A：切っていく向き、B：手前の面のもう1つの向き、D：奥の向き。スマホは、パンを立てて上から切る */
    const G = nar ? 15 : 36, G2 = nar ? 26 : 62, D = nar ? [w * .09, -14] : [34, -30], H = nar ? w * .3 : 172, L = nar ? (h - 268 - G * 4 - G2) / 360 : (w * .925 - D[0] - G * 4 - G2) / 360;
    const O = nar ? [w * .075, 186 - D[1]] : [w * .037, h - 128], T = 360 * L;
    S.chk = { '1円の画素':L, 厚み:V.map(v => v * L), 合計:[sum(V), T] };
    /* 皮（横）・皮（上）・切り口。長い1本ぶんを先に描いておき、切った所だけを写す */
    const crust = (W2, H2, side) => sheet(W2, H2, dpr, (c) => {
      const q = c.createLinearGradient(0, 0, 0, H2); (side ? [[0, '#b26a2b'], [.1, '#c98644'], [.45, '#e0a862'], [.82, '#cf8f4b'], [1, '#8f4f1e']] : [[0, '#6d3511'], [.25, '#8d4a1b'], [.7, '#a55c25'], [1, '#c27a36']]).forEach(([a, b]) => q.addColorStop(a, b)); c.fillStyle = q; c.fillRect(0, 0, W2, H2);
      for (let i = 0; i < W2 * H2 / 60; i++){ const x = r() * W2, y = H2 * (.07 + r() * .86), a = r(); c.fillStyle = a < .55 ? `rgba(110,52,14,${.05 + r() * .1})` : `rgba(255,224,160,${.04 + r() * .1})`; c.beginPath(); c.ellipse(x, y, .6 + r() * 2.6, .5 + r() * 1.1, 0, 0, TAU); c.fill(); } });
    const front = crust(T, H, true), top = crust(T, 100, false), crumb = sheet(H, H, dpr, (c) => { c.fillStyle = '#b06a2c'; c.fillRect(0, 0, H, H); c.fillStyle = '#e9bd7c'; c.fillRect(4, 4, H - 8, H - 8); c.fillStyle = '#fff3d6'; c.beginPath(); c.roundRect(6.5, 6.5, H - 13, H - 13, 9); c.fill(); for (let i = 0; i < 190; i++){ const x = 12 + r() * (H - 24), y = 12 + r() * (H - 24), s = .7 + r() * r() * 3.4; c.fillStyle = r() < .72 ? '#efd9ab' : '#fffbed'; c.beginPath(); c.ellipse(x, y, s * 1.3, s, r() * 3, 0, TAU); c.fill(); } });
    /* パンの端（耳）。はじめから見えている面だけに使う。切った所は、白い切り口になる */
    const heel = sheet(H, H, dpr, (c) => { const q = c.createRadialGradient(H * .5, H * .46, H * .1, H * .5, H * .5, H * .74); q.addColorStop(0, '#c07a38'); q.addColorStop(.6, '#a96128'); q.addColorStop(1, '#6f3813'); c.fillStyle = q; c.fillRect(0, 0, H, H); for (let i = 0; i < H * H / 70; i++){ const a = r(); c.fillStyle = a < .6 ? `rgba(80,34,8,${.06 + r() * .12})` : `rgba(255,214,150,${.05 + r() * .1})`; c.beginPath(); c.ellipse(r() * H, r() * H, .8 + r() * 2.6, .6 + r() * 1.6, r() * 3, 0, TAU); c.fill(); } });
    const face = (img, sx, sw, x, y, u, v) => { g.save(); g.transform(u[0], u[1], v[0], v[1], x, y); g.drawImage(img, sx * img.width, 0, max(1, sw * img.width), img.height, 0, 0, 1, 1); g.restore(); };
    const quad = (x, y, u, v, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.lineTo(x + u[0], y + u[1]); g.lineTo(x + u[0] + v[0], y + u[1] + v[1]); g.lineTo(x + v[0], y + v[1]); g.fill(); };
    const cum = V.map((_, i) => sum(V.slice(0, i))), cut = (i) => .7 + i * .62, open = (i, t) => pr(t, cut(i) + .3, .5, ease.outCubic) * (i === 4 ? G2 : G);
    const li = $$('li'), hs = $$('h3 span'), bg = $('.big');
    const piece = (i, j, off) => { const b = (cum[j] + V[j] - cum[i]) / 360, v = b * T, a = cum[i] / 360;   // i〜j は、まだ切れていない続き
      if (!nar){ const x = O[0] + cum[i] * L + off, y = O[1]; face(front, a, b, x, y - H, [v, 0], [0, H]); face(top, a, b, x + D[0], y - H + D[1], [v, 0], [-D[0], -D[1]]); face(j === N - 1 ? heel : crumb, 0, 1, x + v, y - H, D, [0, H]); quad(x + v, y - H, D, [0, H], 'rgba(120,70,20,.10)'); }
      else { const x = O[0], y = O[1] + cum[i] * L + off; g.save(); g.transform(0, 1, 1, 0, x, y); g.drawImage(front, a * front.width, 0, b * front.width, front.height, 0, 0, v, H); g.restore(); g.save(); g.transform(0, 1, D[0] / 100, D[1] / 100, x + H - .8, y); g.drawImage(top, a * top.width, 0, b * top.width, top.height, 0, 0, v, 100); g.restore(); face(i ? crumb : heel, 0, 1, x, y, [H, 0], D); } };
    /* 包丁：切る面にそって入り、そのまま抜ける */
    const knife = (i, off, t) => { const u = (t - cut(i)) / .52; if (u <= 0 || u >= 1) return; const d = u < .55 ? ease.inOutQuad(u / .55) : 1 - ease.inQuad((u - .55) / .45), saw = sin(u * 22) * 5 * (u < .55 ? 1 : 0), n = hypot(D[0], D[1]), e = [D[0] / n, D[1] / n], len = nar ? 58 : 150, bl = nar ? 22 : 40;
      g.save(); if (!nar){ const x = O[0] + cum[i + 1] * L + off, y = lerp(O[1] - H - 120, O[1] - 8, d); g.translate(x - e[0] * (26 + saw), y - e[1] * (26 + saw)); g.transform(e[0], e[1], 0, 1, 0, 0); }
      else { const y = O[1] + cum[i + 1] * L + off, x = lerp(w + 30, O[0] + 6, d); g.translate(x - e[0] * (18 + saw), y - e[1] * (18 + saw)); g.transform(e[0], e[1], 1, 0, 0, 0); }
      const q = g.createLinearGradient(0, -bl, 0, 0); q.addColorStop(0, '#8fa39b'); q.addColorStop(.5, '#dfe9e3'); q.addColorStop(1, '#f7fbf6'); if (nar) g.scale(1, -1); g.fillStyle = q; g.beginPath(); g.moveTo(0, -bl); g.lineTo(len, -bl); g.quadraticCurveTo(len + 12, -bl * .4, len - 4, 0); for (let x = len - 4, k = 0; x > 0; x -= 5, k++) g.lineTo(x, k % 2 ? 0 : -3); g.lineTo(0, 0); g.fill(); g.fillStyle = '#0f241b'; g.beginPath(); g.roundRect(-92, -bl - 1, 94, bl * .55, 6); g.fill(); g.restore(); };
    S.draw = (t) => {
      const off = []; let o = 0; for (let i = 0; i < N; i++){ off[i] = o; if (i < 5) o += open(i, t); }
      /* 切る前は画面のまん中。切れて広がった分だけ、左へ寄る */
      const mid = nar ? 0 : (G * 4 + G2 - o) / 2; for (let i = 0; i < N; i++) off[i] += mid;
      for (let i = 0; i < N; i++){ const v = V[i] * L; g.globalAlpha = .34; if (!nar) quad(O[0] + cum[i] * L + off[i] + 6, O[1], [v + 16, 0], [D[0] + 20, D[1] * .9], '#06180f'); else if (i === 5) quad(O[0] + 4, O[1] + T + off[i], [H, 0], [D[0] + 10, D[1]], '#06180f'); g.globalAlpha = 1; }
      const kn = [0, 1, 2, 3, 4].find(i => t > cut(i) && t < cut(i) + .52);
      const run = []; for (let i = 0; i < N; i++){ if (i && off[i] - off[i - 1] < .01) run[run.length - 1][1] = i; else run.push([i, i]); }
      if (!nar) for (const [a, b] of run){ piece(a, b, off[a]); if (kn >= a && kn <= b){ knife(kn, off[kn], t); if (kn < b) piece(kn + 1, b, off[a]); } }
      else for (const [a, b] of run.reverse()){ if (kn >= a && kn < b){ piece(kn + 1, b, off[a]); knife(kn, off[kn], t); piece(a, kn, off[a]); } else { if (kn !== undefined && kn === b) knife(kn, off[kn], t); piece(a, b, off[a]); } }
      li.forEach((e, i) => { const a = pr(t, i < 5 ? cut(i) + .45 : cut(4) + .75, .25), v = V[i] * L; show(e, a); if (nar){ e.style.top = O[1] + cum[i] * L + off[i] + v / 2 + 'px'; e.style.left = O[0] + H + D[0] + 10 + 'px'; } else e.style.left = O[0] + cum[i] * L + off[i] + v / 2 + 'px';
        if (a){ g.globalAlpha = a; g.fillStyle = i === 5 ? '#ffc93d' : '#fbf0d8'; const s = O[0] + cum[i] * L + off[i], y = O[1] + 13; if (!nar){ g.fillRect(s, y, v, 2); g.fillRect(s, y - 5, 1.5, 7); g.fillRect(s + v - 1.5, y - 5, 1.5, 7); } else { const y2 = O[1] + cum[i] * L + off[i], x2 = O[0] + H + D[0] + 3; g.fillRect(x2, y2, 2, v); } g.globalAlpha = 1; } });
      show(hs[0], 1); show(hs[1], pr(t, 4, .3)); show(bg, pr(t, 4.5, .3));
      if (!nar) bg.style.left = O[0] + cum[5] * L + off[5] - 92 + 'px';
    };
  }) };
