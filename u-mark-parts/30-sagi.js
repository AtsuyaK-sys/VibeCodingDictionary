/* ---------- クリーニング店：1本の針金が、サギの形のハンガーになる ---------- 長さは変えず、曲げるだけ。シャツを掛けると、鳥の体になる */
IT.sagi = { name:'クリーニング店のサギ：針金1本を曲げ、シャツを掛けて鳥になる', en:'One-Wire Heron', h:540, wide:true, tags:['ロゴ', '1本の線', '作られ方', '揺れて止まる'],
  init:(el) => mark(el, 'sagi', 6, `
    <div class="tx"><h3 class="nm"><span>さぎ沢</span><br><span>クリーニング</span></h3><p class="nf">朝8時までのお預かりは、<br>その日の夕方6時にお返しします。</p></div>`, (S) => {
    const { w, h, nar, $ } = S, WH = '#ffffff', BG = '#1746b8', RD = '#ff5a3c', nm = [...S.$$('.nm span')], nf = $('.nf'), D = PI / 180;
    /* 針金：まん中から右と左へ、[まっすぐの長さ] か [曲げる角度, 半径, はじまる秒, かかる秒] をつなぐ */
    const B = 116, RC = 20, SL = 24, HM = 176;
    const R = [[B], [-(180 - SL), RC, .6, .62], [0], [90 - SL, 16, 1.62, .4], [58], [-54, 58, 2.0, .4], [104, 52, 2.2, .45], [26], [-152, 37, 2.55, .6], [8], [-11, 60, 2.95, .3], [96], [-174, 2.5, 3.2, .4], [122], [34, 78, 3.4, .3], [34]];
    const L = [[B], [180 - SL, RC, .78, .62], [0], [-(90 - SL), 16, 1.75, .4], [30]];
    /* 曲げ終わりは、少し行き過ぎてから戻る（針金のはね返り） */
    const bend = (t, a, d) => { const u = clamp((t - a) / d); return u < .74 ? 1.05 * ease.inOutCubic(u / .74) : 1.05 - .05 * ease.inOutSine((u - .74) / .26); };
    const wire = (seg, head, t, tips) => { let x = 0, y = 0, a = head; const p = [[0, 0]]; seg.forEach((s) => { if (s.length === 1){ x += cos(a) * s[0]; y += sin(a) * s[0]; p.push([x, y]); } else { const T = s[0] * D, len = abs(T) * s[1], n = max(3, ceil(abs(s[0]) / 9)), da = T / n * bend(t, s[2], s[3]), ds = len / n; if (tips) tips.push([s[2], s[3], x, y]); for (let i = 0; i < n; i++){ a += da / 2; x += cos(a) * ds; y += sin(a) * ds; a += da / 2; p.push([x, y]); } } }); return p; };
    /* 肩の長さは、左右がまん中で出会うように決める */
    for (const [q, hd] of [[R, 0], [L, PI]]){ const e = wire(q.slice(0, 4), hd, 99).pop(); q[2][0] = abs(e[0]) / cos(SL * D); }
    const fin = wire(R, 0, 99), apex = wire(R.slice(0, 11), 0, 99).slice(20).reduce((a, b) => b[1] < a[1] ? b : a), neck = wire(R.slice(0, 4), 0, 99).pop(), ROW = -neck[1];
    const LW = 11, PEG = [apex[0] - 3, apex[1] + LW / 2 + 10], k = min(w / 410, (nar ? h * .70 - 44 : h - 76) / (HM + 14 - apex[1])), cx = nar ? w * .5 : w * .275, by = (nar ? 26 : 38) - apex[1] * k;                              // 底の棒の高さ by
    const px = cx + PEG[0] * k, py = by + PEG[1] * k;
    const stroke = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    /* 白いシャツ。原点は底の棒のまん中。q は、上から肩まで落ちてきた割合 */
    const shirt = (g, q, lag) => { const y0 = -ROW + 6, SX = B + RC + 12, TS = tan(SL * D), sy = (x) => y0 + 2 + (abs(x) - 26) * TS, u = min(1, q), Y = (y) => y0 + (y - y0) * max(1, q), bx = (y) => lag * (y - y0), side = (d, o) => { const P = [[30, y0 - 12], [27, sy(27)], [SX - 14, sy(SX - 14) - 3], [SX + 4, sy(SX) + 14], [SX + 34, 74], [SX - 20, 88], [SX - 32, 40], [SX - 36, HM]].map(([x, y], i) => [d * x + (i > 3 ? bx(y) : 0), i > 3 ? Y(y) : y]); (o ? P.reverse() : P).forEach((v, i) => o && i === 0 ? g.quadraticCurveTo(bx(HM) * 1.1, Y(HM + 14), ...v) : (!o && i === 0) ? g.moveTo(...v) : g.lineTo(...v)); }; g.save(); g.translate(0, (1 - u) * (apex[1] - HM - 60)); g.fillStyle = g.strokeStyle = WH; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); side(-1, false); side(1, true); g.closePath(); g.fill(); g.stroke();
      /* 中のハンガーが、うすい青で透ける。首から三角まで、1本の針金のまま見える */
      g.globalAlpha = sm(.86, 1, q); g.strokeStyle = '#bccdf6'; g.lineWidth = LW - 2; g.lineCap = 'round'; const hg = [...wire(L.slice(0, 3), PI, 99).reverse(), ...wire(R.slice(0, 3), 0, 99).slice(1)]; stroke(g, hg); g.globalAlpha = 1;
      { g.strokeStyle = BG; g.lineWidth = 3.2; g.lineCap = 'round'; g.lineJoin = 'round'; const m = (...p) => stroke(g, p.map(([x, y]) => [x + bx(y), Y(y)]));
        m([0, y0 + 40], [0, HM + 7]); g.fillStyle = WH; g.beginPath(); g.moveTo(-29, y0 - 14); g.lineTo(0, y0 + 14); g.lineTo(29, y0 - 14); g.lineTo(39, y0 + 16); g.lineTo(15, y0 + 40); g.lineTo(0, y0 + 15); g.lineTo(-15, y0 + 40); g.lineTo(-39, y0 + 16); g.closePath(); g.fill(); g.stroke();
        m([-SX + 32, 42], [-SX + 24, -12]); m([SX - 32, 42], [SX - 24, -12]); m([32, 14], [32, 52], [53, 63], [74, 52], [74, 14], [32, 14]); m([32, 26], [74, 26]); g.fillStyle = BG; for (const y of [54, 94, 134]){ g.beginPath(); g.arc(11 + bx(y), Y(y), 4, 0, TAU); g.fill(); } } g.restore(); };
    const line = (g, t, lw, plain) => { g.strokeStyle = WH; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; const a = wire(R, 0, t), b = wire(L, PI, t); stroke(g, [...b.slice().reverse(), ...a.slice(1)]); };
    const TS = 4.3, sw = new Spring(0, .62, .13), lg = new Spring(0, 1.1, .2); let kicked = false; S.reset = () => { sw.x = sw.v = lg.x = lg.v = 0; kicked = false; };
    S.tick = (dt, t0) => { const t = t0 + .3; if (t > TS + .3 && !kicked){ kicked = true; sw.v = .34; } sw.to = t > 9 ? .012 * sin((t - 9) * 1.15) : 0; sw.step(dt); lg.to = -sw.v * .5; lg.step(dt); };
    const NS = nar ? nm.forEach(e => { e.style.fontSize = min(31, w * .105) + 'px'; }) : 0, mk = [nar ? w - 20 - w * .1 : w * .57 + 58, nar ? h - 110 : h * .505, nar ? w * .00072 : .42];
    S.draw = (t0) => { const t = t0 + .3, g = S.g; g.fillStyle = BG; g.fillRect(0, 0, w, h);
      const q = clamp((t - TS) / .5), drop = t < TS ? 0 : q < 1 ? ease.inQuad(q) : 1 + .07 * exp(-(t - TS - .5) * 6) * sin((t - TS - .5) * 17);
      const na = pr(t, 3.6, .3); if (na > 0){ g.fillStyle = '#0c2a78'; g.beginPath(); g.arc(px, py, 10 * k * na, 0, TAU); g.fill(); }   // 掛け釘は、壁の青
      g.save(); g.translate(px, py); g.rotate(sw.x); g.translate(-PEG[0] * k, -PEG[1] * k); g.scale(k, k); line(g, t, LW); if (drop > 0) shirt(g, drop, clamp(lg.x, -.08, .08));
      /* えりから出る首は、シャツの手前 */
      g.restore();
      /* 赤い点は、いま曲げている所を指し、最後はシャツの一番上のボタンになる */
      const tips = []; wire(R, 0, t, tips); const tl = []; wire(L, PI, t, tl); const all = [...tips, ...tl].sort((a, b) => a[0] - b[0]); let c = null; for (const b of all) if (t >= b[0] - .12 && (!c || b[0] > c[0])) c = b;
      const pg = pr(t, 3.85, .75, ease.inOutCubic), rot = (x, y) => { const X = (x - PEG[0]) * k, Y = (y - PEG[1]) * k, C = cos(sw.x), N = sin(sw.x); return [px + X * C - Y * N, py + X * N + Y * C]; }, bt = rot(11 + clamp(lg.x, -.08, .08) * (14 + ROW), 14), c1 = c || all[0], Q = rot(c1[2], c ? c1[3] : 0);
      g.fillStyle = RD; g.beginPath(); g.arc(lerp(Q[0], bt[0], pg), lerp(Q[1], bt[1], pg), lerp(10, 5.5, pg) * k, 0, TAU); g.fill();
      /* 右の小さなしるし：線だけの形 */
      const a = pr(t, 4.9, .5); if (a > 0){ g.save(); g.globalAlpha = a; g.translate(mk[0], mk[1]); g.scale(mk[2], mk[2]); line(g, 99, 16, true); g.restore(); }
      nm.forEach((e, i) => { const u = pr(t, .95 + i * .16, .6); e.style.clipPath = `inset(-10% ${(1 - u) * 100}% -20% 0)`; e.style.display = 'inline-block'; }); nf.style.opacity = 1; };
  }, { still:14 }) };
