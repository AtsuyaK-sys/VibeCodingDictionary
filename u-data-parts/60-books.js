/* ---------- 積ん読 ---------- 背のはば＝ページ数、色の高さ＝読んだ割合。だから、色の面積＝読んだページ数 */
IT.books = { name:'積ん読の棚：読んだ所まで、本の背に色がしみる', en:'How Much I Really Read', h:540, wide:true, tags:['面積', '割合', '本棚', '架空の数字'],
  init:(el) => data(el, 'books', 8.8, `
    <h3><span>買ったのは、十二冊。</span><span>読んだのは、三割七分。</span></h3>
    <p class="${P}-sr">去年買った本は12冊で4000ページ。読んだのは1480ページで、全体の37パーセントです。最後まで読んだのは、いちばん薄い1冊だけでした。架空の本棚です。</p>
    <div class="ti" aria-hidden="true"></div>
    <p class="lv" aria-hidden="true"><b>37</b>%</p>
    <p class="ft"><span class="nb x">背の厚さがページ数、</span><span class="nb y">色が読んだ所。</span><span class="nb">架空の本棚です。</span></p>
    <button type="button" aria-pressed="false">ならす</button>`, (S) => {
    const { g, w, h, nar, dpr, $, $$ } = S, C = { bg:'#e6e4ea', wood:'#b98a5e', paper:'#fffefb', ink:'#231f2b' };
    /* 題・ページ数・読んだページ・色 */
    const B = [['朝の市場を歩く', 300, 210, 0], ['石と水の庭', 420, 84, 1], ['はじめての統計', 380, 95, 2], ['猫は廊下で', 180, 180, 3], ['長い航海', 560, 112, 0], ['豆を煮る', 240, 192, 2], ['夜の気象台', 360, 90, 1], ['言葉の骨', 320, 64, 3], ['山小屋の帳面', 280, 238, 0], ['編み物の数学', 340, 51, 2], ['眠る都市', 390, 78, 1], ['手紙の書き方', 230, 86, 3]], INK = ['#23508f', '#1f6f5c', '#bb4630', '#7a3a5e'], TOT = sum(B.map(b => b[1])), RD = sum(B.map(b => b[2]));
    const gx = nar ? 14 : round(w * .045), L = nar ? h - 214 : w - gx * 2 - 78, k = L / TOT, Y = nar ? 122 : 176, H = nar ? w - gx * 2 : 294;   // k：1ページの厚さ。H：全部の本で同じ背の長さ
    S.chk = { '1ページの画素':k, 冊:B.length, 合計:[TOT, RD, RD / TOT], 棚の面積:L * H, 色の面積:sum(B.map(b => b[1] * k * H * b[2] / b[1])), ならした面積:L * H * RD / TOT };
    const X0 = nar ? H * RD / TOT + 9 : 0, fx = $('.ft .x'), fy = $('.ft .y');   // 題は、37%の高さに重ならない所へ
    const box = $('.ti'), T = B.map(([n]) => { const e = document.createElement('span'); e.textContent = n; box.append(e); return e; }), h3 = $$('h3 span'), lv = $('.lv'), btn = $('button'), pos = B.map((_, i) => sum(B.slice(0, i).map(b => b[1])) * k);
    B.forEach((b, i) => { const s = T[i].style, v = b[1] * k; if (nar){ s.left = gx + X0 + 'px'; s.top = Y + pos[i] + v / 2 + 'px'; } else { s.left = gx + pos[i] + v / 2 + 'px'; s.top = Y + 22 + 'px'; s.fontSize = clamp(v * .46, 15, min(24, (H * (1 - RD / TOT) - 34) / (b[0].length * 1.06))) + 'px'; } });
    let flat = 0, want = 0, hand = false; const lev = B.map(() => new Spring(0, .8, .42));
    btn.onclick = () => { S.skip(); hand = true; want = want ? 0 : 1; press(); if (S.rm){ flat = want; } S.redraw(); }; const press = () => { btn.setAttribute('aria-pressed', !!want); say(btn, want ? '1冊ずつに もどす' : 'ならす'); }; S.reset = () => { hand = false; want = flat = 0; press(); lev.forEach(l => l.x = l.v = 0); };
    const at = (i) => .6 + i * .22;
    S.tick = (dt, t) => { if (!hand && t > 6.3){ if (!want){ want = 1; press(); } } flat = damp(flat, want, 3.2, dt); if (abs(flat - want) < .002) flat = want; };
    /* 木の棚と、本の影 */
    const bg = sheet(w, h, dpr, (c) => { c.fillStyle = C.bg; c.fillRect(0, 0, w, h); if (!nar){ c.fillStyle = 'rgba(35,31,43,.10)'; c.fillRect(gx + 10, Y + 14, L + 6, H - 14); c.fillStyle = C.wood; c.fillRect(0, Y + H, w, 17); c.fillStyle = '#8f6540'; c.fillRect(0, Y + H + 17, w, 5); c.fillStyle = 'rgba(35,31,43,.10)'; c.fillRect(0, Y + H + 22, w, 9); c.fillStyle = 'rgba(80,45,15,.18)'; const q = rng(2); for (let i = 0; i < 34; i++) c.fillRect(q() * w, Y + H + 2 + q() * 13, 40 + q() * 150, 1); } else { c.fillStyle = 'rgba(35,31,43,.12)'; c.fillRect(gx + 5, Y + 8, H, L); c.fillStyle = C.wood; c.fillRect(0, Y + L, w, 9); c.fillStyle = '#8f6540'; c.fillRect(0, Y + L + 9, w, 3); } });
    const edge = (x, y, W2, H2, u, col, wob, t, i) => {   // 色の面。上のはしだけ、紙にしみるように、ほんの少しでこぼこ
      g.fillStyle = col; g.beginPath(); if (!nar){ const yy = y + H2 * (1 - u); g.moveTo(x, y + H2); for (let q = 0; q <= 10; q++) g.lineTo(x + W2 * q / 10, yy + sin(q * 2.1 + i * 3 + t * 3) * wob); g.lineTo(x + W2, y + H2); } else { const xx = x + H2 * u; g.moveTo(x, y); for (let q = 0; q <= 8; q++) g.lineTo(xx + sin(q * 2.1 + i * 3 + t * 3) * wob, y + W2 * q / 8); g.lineTo(x, y + W2); } g.fill(); };
    S.draw = (t) => {
      g.drawImage(bg, 0, 0, w, h); const e = ease.inOutCubic(clamp(flat)), mean = RD / TOT;
      B.forEach((b, i) => { const v = b[1] * k, u = pr(t, at(i), 1.1, ease.inOutQuad) * b[2] / b[1], uu = lerp(u, mean, e), x = nar ? gx : gx + pos[i], y = nar ? Y + pos[i] : Y, W2 = v, busy = (t > at(i) && t < at(i) + 1.1) || (flat > .01 && flat < .98 && !S.rm);
        g.fillStyle = C.paper; nar ? g.fillRect(x, y, H, W2) : g.fillRect(x, y, W2, H);
        edge(x, y, W2, H, uu, INK[b[3]], busy ? 2.2 : 0, t, i);
        /* 背の丸みと、本と本の境目 */
        const s = nar ? g.createLinearGradient(0, y, 0, y + W2) : g.createLinearGradient(x, 0, x + W2, 0); s.addColorStop(0, 'rgba(20,16,34,.34)'); s.addColorStop(.1, 'rgba(20,16,34,.05)'); s.addColorStop(.3, 'rgba(255,255,255,.20)'); s.addColorStop(.7, 'rgba(20,16,34,.02)'); s.addColorStop(1, 'rgba(20,16,34,.30)'); g.fillStyle = s; nar ? g.fillRect(x, y, H, W2) : g.fillRect(x, y, W2, H);
        g.fillStyle = 'rgba(35,31,43,.5)'; nar ? g.fillRect(x, y + W2 - .5, H, 1) : g.fillRect(x + W2 - .5, y, 1, H);
        /* 題は、色の上では白、紙の上では黒。1字の中で切りかわる */
        T[i].style.setProperty('--c', nar ? `${(uu * H - X0).toFixed(1)}px` : `${(H * (1 - uu) - 22).toFixed(1)}px`); });
      const a = e * sm(.9, 1, e); show(lv, a); if (a){ g.globalAlpha = a; g.fillStyle = C.ink; if (nar){ const x = gx + H * mean; g.fillRect(x - 1, Y - 13, 2, 13); } else { const y = Y + H * (1 - mean); g.fillRect(gx - 24, y - 1, 24, 2); g.fillRect(gx + L, y - 1, 13, 2); } g.globalAlpha = 1; }
      show(h3[0], 1); show(h3[1], hand ? 1 : pr(t, 7.4, .4)); say(fx, flat > .5 ? '色の広さはそのままで、' : '背の厚さがページ数、'); say(fy, flat > .5 ? '高さをそろえた。' : '色が読んだ所。'); show(btn, pr(t, 3.6, .3));
    };
    if (nar){ lv.style.left = gx + H * RD / TOT + 'px'; } else { lv.style.left = gx + L + 16 + 'px'; lv.style.top = Y + H * (1 - RD / TOT) + 'px'; btn.style.top = '52px'; }
  }) };
