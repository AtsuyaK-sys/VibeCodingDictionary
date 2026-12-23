/* ---------- 映画の題字：字の穴が、宿の窓になる ---------- はじめは窓の灯りだけ。客が窓から窓へ歩き、車の灯りが横切ると、窓のある壁が題字だと分かる */
IT.kyaku = { name:'映画の題字「四日目の客」：宿の窓の灯りが、字の穴だった', en:'Windows Inside the Letters', h:540, wide:true, tags:['題字', '映画', '自作の字', '影絵'],
  init:(el) => mark(el, 'kyaku', 7.4, `
    <h3 class="mx-u-mark-sr">四日目の客</h3><p class="cp"></p><p class="cr"><span>長編映画　98分</span><span>2月19日（金）から、海鳴り座で。</span></p>`, (S) => {
    const { w, h, nar, $, dpr } = S, BG = '#0a1110', RED = '#b8402a', LT = '#f0dc93', cp = $('.cp'), cr = $('.cr');
    /* 自作の題字。高さ250、線の太さ30〜32でそろえる。b：壁（字の画）、l：部屋の灯り（字の穴） */
    const rc = (p, ...r) => { for (const [x, y, a, b] of r) p.rect(x, y, a, b); return p; }, T = 32;
    const NO = 'M104 44 C99 112 84 176 56 200 C32 218 17 176 17 138 C17 66 58 17 100 17 C146 17 167 68 167 118 C167 184 134 222 92 233';
    const GL = [
      { w:190, b:(g) => { g.fill(rc(new Path2D(), [0, 0, 190, T], [0, 218, 190, T], [0, 0, T, 250], [158, 0, T, 250], [62, 20, 20, 118], [108, 20, 20, 118], [20, 118, 62, 20], [108, 118, 62, 20])); }, l:() => rc(new Path2D(), [20, 20, 150, 210]) },
      { w:134, b:(g) => { g.fill(rc(new Path2D(), [0, 0, 134, T], [0, 218, 134, T], [0, 0, T, 250], [102, 0, T, 250], [20, 104, 94, 30])); }, l:() => rc(new Path2D(), [20, 20, 94, 210]) },
      { w:134, b:(g) => { g.fill(rc(new Path2D(), [0, 0, 134, 30], [0, 220, 134, 30], [0, 0, T, 250], [102, 0, T, 250], [20, 76, 94, 24], [20, 146, 94, 24])); }, l:() => rc(new Path2D(), [20, 20, 94, 210]) },
      { w:184, b:(g) => { g.lineWidth = 34; g.lineCap = 'butt'; g.lineJoin = 'round'; g.stroke(new Path2D(NO)); }, l:() => new Path2D(NO + ' Z') },
      { w:192, b:(g) => { g.fill(rc(new Path2D(), [80, -14, 32, 30], [0, 12, 192, 30], [0, 12, 30, 72], [162, 12, 30, 72], [36, 138, 120, 27], [36, 138, 30, 112], [126, 138, 30, 112], [36, 223, 120, 27])); g.lineWidth = 24; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.stroke(new Path2D('M86 46 C78 70 60 88 36 99 M72 68 L134 68 C116 100 72 128 5 142 M74 82 C102 110 142 128 187 138')); }, l:() => rc(new Path2D(), [50, 150, 92, 86]) }];
    const GP = 15, rows = nar ? [[0, 1, 2], [3, 4]] : [[0, 1, 2, 3, 4]], RW = rows.map(r => r.reduce((a, i) => a + GL[i].w + GP, -GP)), M = nar ? 16 : 42, k = (w - M * 2) / max(...RW), LH = 250 * k, Y0 = nar ? h * .20 : h * .232, RG = nar ? 26 : 0, pos = [];
    rows.forEach((r, j) => { let x = M; for (const i of r){ pos[i] = [x, Y0 + j * (LH + RG), j]; x += (GL[i].w + GP) * k; } });
    const GY = Y0 + (rows.length - 1) * (LH + RG) + LH, each = (g, f) => GL.forEach((q, i) => { g.save(); g.translate(pos[i][0], pos[i][1]); g.scale(k, k); f(q, i, g); g.restore(); });
    const body = sheet(w, h, dpr, (g) => { g.fillStyle = g.strokeStyle = RED; each(g, (q) => q.b(g)); }), dark = sheet(w, h, dpr, (g) => { g.fillStyle = g.strokeStyle = BG; each(g, (q) => q.b(g)); });
    const scene = sheet(w, h, dpr, () => {}), sg = scene.getContext('2d'); sg.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pool = sheet(w, h, dpr, () => {}), pg = pool.getContext('2d'); pg.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* 客：帽子とコートと、かばん。原点は足もと。高さ約92 */
    const man = (g, ph, mv, face) => { const s = sin(ph) * mv; g.fillStyle = g.strokeStyle = '#0d0f0c'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, -36); g.lineTo(s * 13, -2); g.moveTo(0, -36); g.lineTo(-s * 13, -2); g.stroke(); g.beginPath(); g.moveTo(-9, -72); g.quadraticCurveTo(0, -79, 9, -72); g.lineTo(18, -22); g.lineTo(-18, -22); g.closePath(); g.fill(); g.lineWidth = 7; g.beginPath(); g.moveTo(-9, -66); g.lineTo(-17 + s * 3, -38); g.stroke(); g.fillRect(-32 + s * 4, -38, 26, 19); g.beginPath(); g.ellipse(face ? 0 : 2, -84, 8.5, 10, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(face ? 0 : 1, -90, 17, 3.2, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-10, -90); g.lineTo(-8, -103); g.quadraticCurveTo(0, -99, 8, -103); g.lineTo(11, -90); g.closePath(); g.fill(); };
    /* 客の歩み。窓の中はゆっくり、壁の裏は速く。[秒, 横の位置, 段] */
    const END = pos[4][0] + 96 * k, IN = [[2, 188], [6, 128], [6, 128], [6, 178]], WK = IN.flatMap(([a, b], i) => [[.35 + i * .95, pos[i][0] + a * k, pos[i][2]], [1.05 + i * .95, pos[i][0] + b * k, pos[i][2]]]).concat([[4.7, END, pos[4][2]]]), MS = .92;
    const drops = Array.from({ length:nar ? 34 : 80 }, (_, i) => { const r = rng(i * 13 + 5); r(); return [r(), r(), .7 + r() * .6]; }), CP = ['海ぎわの宿、午前二時。', '宿帳には、三人しかいない。'];
    S.draw = (t) => { const g = S.g; g.fillStyle = BG; g.fillRect(0, 0, w, h);
      /* 部屋の灯りと、歩く客。壁（字の画）で切り取る */
      let sx = WK[0][1], row = 0, way = 0; for (let i = 1; i < WK.length; i++){ const a = WK[i - 1], b = WK[i], q = clamp((t - a[0]) / (b[0] - a[0])), Q = i === WK.length - 1 ? ease.outQuad(q) : q; if (q <= 0) break; if (a[2] !== b[2]){ sx = q < 1 ? -99 : b[1]; row = q < 1 ? a[2] : b[2]; } else { sx = lerp(a[1], b[1], Q); row = b[2]; way += abs(b[1] - a[1]) * Q; } } if (t < WK[0][0]) sx = -99; const mv = 1 - sm(4.4, 4.7, t), ph = way / k / 24;
      sg.clearRect(0, 0, w, h); each(sg, (q, i) => { const near = 1 - .10 * sin(t * 1.7 + i * 2); sg.fillStyle = LT; sg.globalAlpha = i === 3 ? 1 : .93 + .07 * near; const P = q.l(); sg.fill(P); sg.globalAlpha = 1; if (pos[i][2] === row){ sg.save(); sg.clip(P); sg.translate((sx - pos[i][0]) / k, 252 - abs(sin(ph)) * 2.4 * mv); sg.scale(MS, MS); sg.translate(0, i === 4 ? 10 : i === 2 ? 13 : 0); man(sg, ph, mv, t > 4.65); sg.restore(); } });
      sg.drawImage(dark, 0, 0, w, h);
      /* 車の灯りが、壁を左から右へ照らす。通ったあとは、字の色が残る */
      const c = clamp((t - 5.0) / 1.5), cx = lerp(-w * .25, w * 1.35, ease.inOutSine(c)); if (c > 0){ pg.globalCompositeOperation = 'source-over'; pg.clearRect(0, 0, w, h); pg.drawImage(body, 0, 0, w, h); if (c < 1){ pg.globalCompositeOperation = 'destination-in'; const a = pg.createLinearGradient(cx - w * .30, 0, cx + w * .16, 0); a.addColorStop(0, 'rgba(0,0,0,1)'); a.addColorStop(1, 'rgba(0,0,0,0)'); pg.fillStyle = a; pg.fillRect(0, 0, w, h); pg.globalCompositeOperation = 'source-atop'; const b = pg.createRadialGradient(cx - w * .06, GY - LH * .4, 10, cx - w * .06, GY - LH * .4, w * .26); b.addColorStop(0, 'rgba(255,214,150,.75)'); b.addColorStop(1, 'rgba(255,190,120,0)'); pg.fillStyle = b; pg.fillRect(0, 0, w, h); } sg.drawImage(pool, 0, 0, w, h); }
      g.drawImage(scene, 0, 0, w, h);
      /* ぬれた道に、うつる */
      const rh = nar ? 62 : 74; g.save(); g.beginPath(); g.rect(0, GY + 7, w, rh); g.clip(); g.globalAlpha = .30; g.translate(0, GY + 7); for (let y = 0; y < rh; y += 2){ const sy = GY - y * 2.1 - 6; if (sy < 0) break; g.globalAlpha = .34 * (1 - y / rh); g.drawImage(scene, 0, sy * dpr, w * dpr, 4 * dpr, 2.6 * sin(y * .5 + t * 2.2) * (y / rh + .2), y, w, 2.05); } g.restore();
      g.fillStyle = '#26332f'; g.fillRect(0, GY + 5, w, 2);
      g.strokeStyle = 'rgba(200,214,200,.20)'; g.lineWidth = 1; g.beginPath(); for (const [a, b, v] of drops){ const y = mod(b + t * v * 1.1, 1) * (h + 40) - 20, x = a * (w + 80) - y * .10; g.moveTo(x, y); g.lineTo(x - 2.2 * v, y + 22 * v); } g.stroke();
      const n = t < 5 ? 0 : 1; if (cp.textContent !== CP[n]) cp.textContent = CP[n]; cp.style.opacity = n ? pr(t, 6.1, .7) : 1 - sm(4.4, 5, t); cr.style.opacity = pr(t, 6.5, .7); };
  }) };
