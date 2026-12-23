/* ---------- 地球の水 ---------- 画面の広さ＝地球の水ぜんぶ。淡水も、川や湖も、その画素数の割合で描く */
IT.water = { name:'地球の水：画面いっぱいの海と、川や湖のひと粒', en:'All the Water on Earth', h:540, wide:true, tags:['面積', '割合', '拡大', '本当の数字'],
  init:(el) => data(el, 'water', 7.4, `
    <h3><span>この画面が、</span><span>地球の水 ぜんぶ。</span></h3>
    <p class="${P}-sr">地球の水のうち、97.47パーセントは塩水で、ほとんどが海です。淡水は2.53パーセント。その多くは氷で、川や湖などの水は、全体の約0.01パーセントしかありません。</p>
    <p class="l sea"><b>97.47</b>%<span>塩水（ほとんどが海）</span></p>
    <p class="l fr"><b>2.53</b>%<span>淡水</span></p>
    <p class="l ice"><b>1.76</b>%<span>氷河など</span></p>
    <p class="l gr"><b>0.76</b>%<span>地下水</span></p>
    <p class="l rv"><b>0.01</b>%<span>川や湖など</span></p>
    <p class="mg" aria-hidden="true"></p>
    <p class="ls"><span class="nb">川や湖は、</span><span class="nb">この点。</span></p>
    <p class="ft">形の広さが、水の量の割合。</p>`, (S) => {
    const { g, w, h, nar, dpr, $ } = S, C = { sea:'#00737a', line:'#3fa6a8', ice:'#f2fbfa', gr:'#a9dcd6', dot:'#ff5a36' }, Z = 14;
    const PC = { fr:2.53, ice:1.76, gr:.76, rv:.01 }, A = (p) => w * h * p / 100;   // 画面の画素数 × 割合 ＝ 描く広さ
    const area = (p) => abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;
    const unit = (p) => { const k = 1 / sqrt(area(p)), cx = sum(p.map(q => q[0])) / p.length, cy = sum(p.map(q => q[1])) / p.length; return p.map(([x, y]) => [(x - cx) * k, (y - cy) * k]); };   // 広さ1の形にそろえる
    const drop = unit(Array.from({ length:72 }, (_, i) => { const a = i / 72 * TAU; return [sin(a) * pow(sin(a / 2), 1.5), -cos(a)]; }));
    const berg = unit([[-52, 12], [-38, -20], [-22, -28], [-10, -58], [6, -66], [18, -40], [30, -34], [44, -6], [56, 10], [40, 40], [18, 58], [-8, 70], [-30, 44]]);
    const rock = unit([[-50, -40], [50, -40], [50, 40], [-50, 40]]);
    const path = (c, p, x, y, k) => { c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(x + a * k, y + b * k) : c.moveTo(x + a * k, y + b * k)); c.closePath(); };
    const pos = nar ? { fr:[w * .5, 306], ice:[w * .21, 306], gr:[w * .54, 312], rv:[w * .84, 316], lens:[w * .70, 478], R:w * .235 } : { fr:[520, 300], ice:[452, 306], gr:[612, 312], rv:[722, 318], lens:[806, 166], R:108 };
    S.chk = { 画面の画素:w * h, 割合:PC, 広さ:{ 淡水:area(drop) * A(PC.fr), 氷:area(berg) * A(PC.ice), 地下水:area(rock) * A(PC.gr), 川や湖:area(drop) * A(PC.rv) } };
    const L = (q) => $('.' + q), lab = (e, x, y) => { e.style.left = x + 'px'; e.style.top = y + 'px'; }, side = sqrt(A(PC.gr));
    const by = nar ? 212 : pos.ice[1] + 76; lab(L('ice'), pos.ice[0], by); lab(L('gr'), pos.gr[0], by); lab(L('rv'), pos.rv[0], by); lab(L('fr'), pos.fr[0], pos.fr[1] + (nar ? 52 : 82));
    say(L('mg'), `長さ${Z}倍`); lab(L('mg'), pos.lens[0], pos.lens[1] + (nar ? pos.R + 7 : pos.R * .70));
    /* 海：上から見た波の線 */
    const N = nar ? 26 : 24, wave = (c, t, ox, oy, z) => { c.strokeStyle = C.line; c.lineWidth = z > 1 ? 1.6 : 1; for (let i = -1; i <= N; i++){ const y0 = (i + .5) * h / N; c.globalAlpha = .22 + .2 * sin(i * 1.7 + 1); c.beginPath(); for (let x = -10; x <= w + 14; x += 14){ const y = y0 + sin(x * .013 + i * .8 + t * .5) * 5 + sin(x * .031 - i * 1.3 - t * .7) * 2.4; x < 0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1; };
    const ice = (x, y, k) => { path(g, berg, x, y, k); g.fillStyle = C.ice; g.fill(); const q = (...n) => { g.beginPath(); n.forEach((m, i) => { const [a, b] = m < 0 ? [0, .06] : berg[m]; i ? g.lineTo(x + a * k, y + b * k) : g.moveTo(x + a * k, y + b * k); }); g.closePath(); g.fill(); }; g.fillStyle = '#cfeaea'; q(4, 5, 6, 7, 8, -1); g.fillStyle = '#9fd0d3'; q(8, 9, 10, 11, -1); g.fillStyle = '#b9dfe0'; q(11, 12, 0, -1); };
    const soil = (x, y, k) => { path(g, rock, x, y, k); g.fillStyle = C.gr; g.fill(); g.save(); g.clip(); g.fillStyle = '#5fb0ac'; const r = rng(5); for (let i = 0; i < 26; i++){ g.beginPath(); g.ellipse(x + (r() - .5) * k * 1.1, y + (r() - .5) * k * .9, k * (.03 + r() * .05), k * (.02 + r() * .03), 0, 0, TAU); g.fill(); } g.restore(); };
    S.draw = (t) => {
      const up = pr(t, 0, 1.5, ease.inOutQuad), T = S.rm ? 0 : t; g.fillStyle = '#e9f3f1'; g.fillRect(0, 0, w, h);
      const top = lerp(h * .42, -14, up); g.save(); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 12; x += 12) g.lineTo(x, top + sin(x * .018 + T * 3) * 7 * (1 - up * .6)); g.lineTo(w, h); g.closePath(); g.fillStyle = C.sea; g.fill(); g.clip(); wave(g, T, 0, 0, 1); g.restore();
      /* 淡水の1しずくが、3つに分かれる。広さの合計は、いつも2.53% */
      const born = pr(t, 1.9, .7, ease.outBack), u = pr(t, 3.5, 1, ease.inOutCubic), left = A(PC.fr) * (1 - u);
      if (born > 0 && left > 1){ path(g, drop, pos.fr[0], pos.fr[1], sqrt(left) * max(0, born)); g.fillStyle = C.ice; g.fill(); }
      const at = (q) => [lerp(pos.fr[0], pos[q][0], u), lerp(pos.fr[1], pos[q][1], u)];
      if (u > 0){ soil(...at('gr'), sqrt(A(PC.gr) * u)); ice(...at('ice'), sqrt(A(PC.ice) * u)); }
      /* 拡大の丸窓 */
      const o = pr(t, 5, .7, ease.outCubic), [rx, ry] = at('rv'), R = pos.R * o, lx = lerp(rx, pos.lens[0], o), ly = lerp(ry, pos.lens[1], o);
      if (o > 0){ const a = atan2(ly - ry, lx - rx), d = hypot(ly - ry, lx - rx); if (d > R){ const b = acos(R / d); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.2; g.beginPath(); for (const s of [-1, 1]){ g.moveTo(rx, ry); g.lineTo(lx - cos(a + s * b) * R, ly - sin(a + s * b) * R); } g.stroke(); }
        g.save(); g.beginPath(); g.arc(lx, ly, R, 0, TAU); g.fillStyle = '#005f66'; g.fill(); g.clip(); const k = sqrt(A(PC.rv)) * Z * o; path(g, drop, lx, ly, k); g.fillStyle = C.dot; g.fill(); g.clip();
        g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i <= 48; i++){ const v = i <= 24 ? i / 24 : (48 - i) / 24, W = (.008 + v * v * .075) * (i <= 24 ? -1 : 1), X = lx + (sin(v * 8.4) * (.05 + v * .13) + W) * k, Y = ly + (-.56 + v * .84) * k; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.fill(); g.beginPath(); g.ellipse(lx + k * .10, ly + k * .32, k * .27, k * .085, 0, 0, TAU); g.fill(); g.restore();
        g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(lx, ly, R, 0, TAU); g.stroke(); }
      if (u > 0){ path(g, drop, rx, ry, sqrt(A(PC.rv) * u)); g.fillStyle = C.dot; g.fill(); }
      show(L('fr'), pr(t, 2.3, .3) * (1 - pr(t, 3.4, .2))); ['ice', 'gr', 'rv'].forEach((q, i) => show(L(q), pr(t, 4.2 + i * .15, .3))); show(L('mg'), pr(t, 5.6, .3)); show(L('ls'), pr(t, 6, .4)); show(L('sea'), pr(t, 1.1, .4)); const c = up > .8 ? '#fff' : '#00494e'; $('h3').style.color = c;
    };
  }) };
