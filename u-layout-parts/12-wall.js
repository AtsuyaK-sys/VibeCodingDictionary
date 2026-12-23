/* ---------- 絵の壁 ---------- 8枚の絵は、もとは1つの海の景色の切りぬき。そろえる線を「額の中心」から「絵の中の水平線」へ変えると、つながって見える */
IT.wall = { name:'そろえる線を変えると、8枚の別の絵が、1つの海になる', en:'Hang by the Horizon', h:570, wide:true, tags:['展示の壁', '油絵', 'そろえる線', '余白'],
  desc:'美術館の壁に、額の中心をそろえて8枚の絵が掛かっています。左右の順番を入れかえ、壁に赤い光の線を引き、絵の中の水平線をその高さへ1枚ずつ合わせると、別々に見えた絵が1つの海の景色につながります。白い帆の舟が、額から額へ渡っていきます。写真や作品の一覧、展覧会の案内、連作や旅の記録を見せる画面に。',
  init:(el) => lay(el, 'wall', `
    <div class="cap"><b>海のつづき</b><p class="two"><span>中心でそろえると、8枚の別々の絵。</span><span>水平線でそろえると、1枚の海。</span><span class="m">もとの景色の順に、並べかえる。</span></p></div>
    ${seg('絵の掛け方', ['額の中心でそろえる', '水平線でそろえる'])}
    <p class="date">入江の小さな美術館　<span>4月3日〜6月27日　月曜休み</span></p>
    <p class="mx-u-layout-sr" aria-live="polite"></p>`, (S) => {
    const { g, w, h, nar, dpr } = S, D = max(1.25, dpr), PW = 902, PH = 420, H = 226, Z = nar ? .84 : (w - 66) / PW, ZF = (w - 26) / (PW + 18), WW = nar ? PW * Z + 40 : w, OX = nar ? 20 : (w - PW * Z) / 2, OY = nar ? 96 : 34, LY = OY + H * Z, sr = S.$('.mx-u-layout-sr'), two = S.$$('.two span:not(.m)'), midT = S.$('.two .m');
    /* 景色を、短い筆のあとで描く。色は場所から決め、筆ごとに少しずらす */
    const hex = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], k)), ramp = (l) => { const q = l.map(([t, c]) => [t, hex(c)]); return (t) => { for (let i = 1; i < q.length; i++) if (t <= q[i][0]) return mixc(q[i - 1][1], q[i][1], inv(q[i - 1][0], q[i][0], t)); return q[q.length - 1][1]; }; };
    const SX = 541, SY = H - 44, sky = ramp([[0, '#3f7d92'], [.35, '#86b3b8'], [.62, '#e9d3ac'], [.84, '#f7b984'], [1, '#ee9170']]), sea = ramp([[0, '#d9a184'], [.06, '#6f9c9e'], [.3, '#2f7486'], [.7, '#1c5468'], [1, '#123c50']]);
    const cliff = (x) => x > 276 ? -1 : 128 * pow(clamp(1 - x / 274), .62) * (1 + .1 * noise(x * .03)) + 9 * noise(x * .09, 4), isle = (x) => 46 * sm(655, 745, x) * (1 - .5 * sm(790, 902, x)) + 5 * noise(x * .07, 9);
    const col = (x, y, r) => {
      if (y < H){ const up = H - y, d = hypot(x - SX, y - SY); if (up < cliff(x)){ const k = clamp(up / 120 + .35 * noise(x * .05, y * .05)); return mixc(mixc(hex('#24453f'), hex('#6f8a4c'), k), hex('#e2a765'), sm(.25, .75, noise(x * .035 + 3, y * .09) * .8 + .35 * k)); } if (up < isle(x)) return mixc(hex('#4f7a8d'), hex('#c98f86'), up / 60 + .1 * r());
        let c = sky(y / H); const n = fbm(x * .008 + 2, y * .034, 0, 4), cl = sm(.02, .3, n) * sm(0, .2, y / H + .2); c = mixc(c, mixc(hex('#fff1d6'), hex('#d97f6d'), sm(-.02, .22, fbm(x * .008 + 2, (y - 9) * .034, 0, 4) - n + .1)), cl * .85); c = mixc(c, hex('#ffe2a4'), exp(-d / 62) * .8); return c; }
      const t = (y - H) / (PH - H); let c = sea(clamp(t)); const n = noise(x * .02, y * .16) + .5 * noise(x * .06, y * .4, 3); c = mixc(c, hex('#8fc3bd'), clamp(n * .55) * (1 - t * .4)); c = mixc(c, hex('#0d3347'), clamp(-n * .45)); const sp = 10 + (y - H) * .42, k = exp(-pow((x - SX) / sp, 2)); if (r() < k * .85) c = mixc(c, hex('#ffd896'), .5 + .5 * r()); if (y - H < 40 && x < 276) c = mixc(c, hex('#1d4a4c'), .55 * sm(276, 140, x) * (1 - (y - H) / 40)); return c; };
    const pan = sheet(PW, PH, D * Z, (c) => { const r = rng(12); c.lineCap = 'round'; for (let y = 0; y < PH; y += 4) for (let x = 0; x < PW; x += 8){ c.fillStyle = `rgb(${col(x + 4, y + 2, r).map(round).join()})`; c.fillRect(x, y, 8.5, 4.5); } for (const [n, len, wd] of [[2600, 30, 11], [7600, 17, 5.2], [6200, 10, 2.6]]) for (let i = 0; i < n; i++){ const x = r() * PW, y = r() * PH, q = col(x, y, r), j = (r() - .5) * 26, land = y < H && H - y < cliff(x), a = land ? -.9 + r() * .7 : y > H ? (r() - .5) * .16 : .5 * noise(x * .01, y * .02) + (r() - .5) * .3, l = len * (.6 + r() * .8) * (land ? .5 : 1); if (y < H && y + wd * .5 > H) continue; c.strokeStyle = `rgba(${q.map(v => round(clamp(v + j, 0, 255))).join()},.92)`; c.lineWidth = wd * (.7 + r() * .6); c.beginPath(); c.moveTo(x - cos(a) * l / 2, y - sin(a) * l / 2); c.lineTo(x + cos(a) * l / 2, y + sin(a) * l / 2); c.stroke(); }
      c.fillStyle = '#fff4cf'; c.beginPath(); c.arc(SX, SY, 21, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,214,140,.9)'; c.lineWidth = 3; for (let i = 0; i < 3; i++){ c.beginPath(); c.arc(SX, SY, 22 + i, i, i + 2.4); c.stroke(); }
      // 水平線は、はっきり1本
      c.fillStyle = 'rgba(38,92,106,.75)'; c.fillRect(250, H - 1, PW, 2.2);
      // 町の家：白い壁と、朱と灰の屋根
      for (let i = 0; i < 30; i++){ const x = 8 + r() * 176, top = cliff(x), y = H - 4 - r() * min(62, top * .6), s = 9 + r() * 8; c.fillStyle = ['#f7ead2', '#efd7b6', '#dfc6a8'][i % 3]; c.fillRect(x, y - s * .8, s, s * .8); c.fillStyle = ['#c9543b', '#a8432f', '#5e6f73'][i % 3]; c.beginPath(); c.moveTo(x - 1.5, y - s * .8); c.lineTo(x + s * .5, y - s * 1.35); c.lineTo(x + s + 1.5, y - s * .8); c.fill(); c.fillStyle = 'rgba(40,50,52,.8)'; c.fillRect(x + s * .35, y - s * .5, 2, 3); }
      // 前の松
      c.save(); c.translate(-20, 0); c.strokeStyle = '#2b2a24'; c.lineWidth = 7; c.beginPath(); c.moveTo(212, PH); c.quadraticCurveTo(196, 300, 222, 210); c.quadraticCurveTo(238, 150, 216, 96); c.stroke(); c.lineWidth = 4; for (const [a, b, e, f] of [[222, 208, 262, 172], [226, 178, 180, 150], [224, 132, 254, 104]]){ c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + e) / 2, b, e, f); c.stroke(); } for (const [x, y, s] of [[262, 166, 26], [240, 158, 18], [178, 144, 26], [200, 134, 17], [254, 98, 22], [218, 84, 28], [196, 92, 16]]) for (let i = 0; i < 46; i++){ const a = r() * TAU, q = sqrt(r()) * s; c.strokeStyle = ['#1f3d33', '#2f5a42', '#4d7a4c', '#88a058'][floor(r() * 3.3)]; c.lineWidth = 2.2; const X = x + cos(a) * q, Y = y + sin(a) * q * .5; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + (r() - .5) * 11, Y - 4 - r() * 6); c.stroke(); } c.restore();
      // かもめと、赤い浮き
      c.strokeStyle = '#fffaf0'; c.lineWidth = 3.4; for (const [x, y, s] of [[311, 78, 16], [328, 52, 11], [299, 112, 9]]){ c.beginPath(); c.moveTo(x - s, y - s * .3); c.quadraticCurveTo(x - s * .4, y - s * .75, x, y); c.quadraticCurveTo(x + s * .5, y - s * .8, x + s, y - s * .42); c.stroke(); }
      c.save(); c.translate(869, 316); c.rotate(.16); c.fillStyle = '#d2412c'; c.beginPath(); c.moveTo(-15, 8); c.lineTo(-6, -26); c.lineTo(6, -26); c.lineTo(15, 8); c.fill(); c.fillStyle = '#f8ead2'; c.fillRect(-10, -13, 20, 7); c.fillStyle = '#7c2418'; c.fillRect(-2, -36, 4, 10); c.fillStyle = 'rgba(12,45,60,.85)'; c.fillRect(-24, 8, 48, 4); c.fillStyle = 'rgba(210,65,44,.45)'; c.fillRect(-13, 14, 24, 3); c.fillRect(-8, 20, 18, 3); c.restore(); });
    /* 額：[切りぬく場所 x, y, 幅, 高さ, ふちの種類, はじめの列の順, はじめの中心の高さのずれ] */
    const FR = [[0, 104, 104, 172, 0], [134, 44, 116, 304, 1], [280, 22, 66, 232, 2], [376, 172, 62, 118, 0], [468, 84, 146, 268, 3], [644, 136, 64, 206, 1], [738, 116, 68, 134, 2], [836, 192, 66, 162, 0]], M = 9;   // どの切りぬきも、水平線（H）をまたぐ
    // はじめの掛け方：左右の順番を入れかえ、額の中心を H の高さにそろえる。LANE は、横に動く途中の上下のよけ方（小さい額だけがよける）
    const COLS = [[2], [0], [1], [4], [5], [3], [7], [6]], LANE = [0, 0, -64, 92, 0, 0, -76, 70], CWID = COLS.map(c => max(...c.map(i => FR[i][2]))), tot = CWID.reduce((a, b) => a + b), gap = (PW - tot) / (COLS.length - 1), home = [];
    { let x = 0; COLS.forEach((c, j) => { const hs = c.map(i => FR[i][3]), T = hs.reduce((a, b) => a + b) + (c.length - 1) * 40; let y = H - 8 - T / 2; c.forEach((i) => { home[i] = [x + (CWID[j] - FR[i][2]) / 2, y]; y += FR[i][3] + 40; }); x += CWID[j] + gap; }); }
    const KIND = [['#d8b98a', '#b8935f', '#ecd6ad'], ['#5a3a28', '#3d2518', '#7b5439'], ['#f3efe6', '#d3cbbd', '#ffffff'], ['#c79a4b', '#94692a', '#ecca82']];
    const F = FR.map(([x, y, fw, fh, k], i) => { const W = fw + M * 2, HH = fh + M * 2, [c0, c1, c2] = KIND[k];
      const rim = sheet(W * Z, HH * Z, D, (c) => { c.scale(Z, Z); const tr = (p, f) => { c.fillStyle = f; c.beginPath(); p.forEach(([a, b], n) => n ? c.lineTo(a, b) : c.moveTo(a, b)); c.fill(); }; tr([[0, 0], [W, 0], [W - M, M], [M, M]], c2); tr([[0, 0], [M, M], [M, HH - M], [0, HH]], c0); tr([[W, 0], [W, HH], [W - M, HH - M], [W - M, M]], c0); tr([[0, HH], [M, HH - M], [W - M, HH - M], [W, HH]], c1); c.strokeStyle = 'rgba(30,12,6,.45)'; c.lineWidth = 1; c.strokeRect(M - .5, M - .5, fw + 1, fh + 1); c.strokeStyle = 'rgba(255,255,255,.35)'; c.strokeRect(3.5, 3.5, W - 7, HH - 7); const q = c.createLinearGradient(0, M, 0, M + 13); q.addColorStop(0, 'rgba(20,10,8,.5)'); q.addColorStop(1, 'rgba(20,10,8,0)'); c.fillStyle = q; c.fillRect(M, M, fw, 13); const q2 = c.createLinearGradient(M, 0, M + 8, 0); q2.addColorStop(0, 'rgba(20,10,8,.32)'); q2.addColorStop(1, 'rgba(20,10,8,0)'); c.fillStyle = q2; c.fillRect(M, M, 8, fh); });
      const sh = sheet((W + 60) * Z, (HH + 70) * Z, 1, (c) => { c.scale(Z, Z); c.shadowColor = 'rgba(48,12,6,.62)'; c.shadowBlur = 17 * Z; c.shadowOffsetX = 4000; c.shadowOffsetY = 15 * Z; c.fillStyle = '#000'; c.fillRect(30 - 4000 / Z, 26, W, HH); });
      return { i, x, y, fw, fh, W, HH, rim, sh, X:new Mv([home[i][0]]), Y:new Mv([home[i][1]]) }; });
    const wall = sheet(w, h, 1, (c) => { c.fillStyle = '#a65545'; c.fillRect(0, 0, w, h); const r = rng(4); for (let i = 0; i < w * h / 26; i++){ c.fillStyle = r() < .5 ? `rgba(255,220,190,${r() * .06})` : `rgba(60,10,0,${r() * .07})`; c.fillRect(r() * w, r() * h, 2 + r() * 5, 1 + r() * 2); } for (let i = 0; i < (nar ? 2 : 4); i++){ const x = w * (i + .5) / (nar ? 2 : 4), q = nar ? c.createRadialGradient(x, h * .5, 20, x, h * .5, h * .36) : c.createRadialGradient(x, -40, 20, x, 60, h * .78); q.addColorStop(0, 'rgba(255,222,180,.3)'); q.addColorStop(1, 'rgba(255,222,180,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); } const q = c.createLinearGradient(0, h * .55, 0, h); q.addColorStop(0, 'rgba(60,14,10,0)'); q.addColorStop(1, 'rgba(60,14,10,.38)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    // スマホの中間の大きさ：高さをそろえる間、赤い線の先を追って近づく
    const ZM = nar ? .5 : 1, txM = (x) => clamp(w / 2 - x * ZM, w - 13 - (PW + 9) * ZM, 13 + 9 * ZM);
    let p = 9, boat = -40, bt = 0, cam = 0, near = 0, laser = 0, hold = 0, dragX = null;
    const T1 = 1.35, YS = (i) => 2.35 + (F[i].x / PW) * 1.2;
    S.go = (i) => { p = 0; F.forEach((f) => { if (i){ f.X.go([f.x], .1 + (f.x / PW) * .8, T1, ease.inOutCubic); f.Y.go([f.y], YS(f.i), .6, (t) => ease.outBack(t, 1.1)); } else { f.X.go([home[f.i][0]], .5 + (home[f.i][0] / PW) * .8, T1, ease.inOutCubic); f.Y.go([home[f.i][1]], .1, .6, ease.inOutCubic); } }); if (i && boat > 500){ boat = -40; bt = 0; } };
    S.say = (i) => { sr.textContent = two[i].textContent; };
    S.tick = (dt, T) => { p += dt; F.forEach(f => { f.X.step(dt); f.Y.step(dt); });
      if (S.cur && p > 4.5){ bt += dt; boat = -40 + (SX - 34 + 40) * ease.inOutSine(clamp(bt / 9)); }
      // スマホ：はじめと終わりは8枚の全景、間は近づいて舟を追う
      if (nar){ const a = S.ptr; near = clamp(near + dt / 1.1 * (hold > 0 || (S.cur && p > 4.9 && bt < 10) ? 1 : -1)); if (a.down && a.over){ if (dragX != null) cam -= (a.px - dragX); dragX = a.px; hold = 4; } else { dragX = null; hold -= dt; if (hold < 0) cam = damp(cam, OX + max(boat, 0) * Z - w * .34, near > 0 ? 2.6 : 99, dt); } cam = clamp(cam, 0, WW - w); } };
    if (nar) S.box.style.touchAction = 'pan-y';
    const drawBoat = (t) => { const x = boat, y = H + 46, s = .92 + .02 * sin(t); g.save(); g.translate(x, y + 1.6 * sin(t * 1.7)); g.rotate(-.05 + .025 * sin(t * 1.3)); g.scale(s, s); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(3, -92); g.quadraticCurveTo(44, -46, 38, -13); g.lineTo(3, -11); g.fill(); g.fillStyle = '#f3c79a'; g.beginPath(); g.moveTo(-2, -82); g.quadraticCurveTo(-24, -36, -28, -13); g.lineTo(-2, -11); g.fill(); g.fillStyle = '#4a2a1c'; g.fillRect(-1, -96, 3, 92); g.beginPath(); g.moveTo(-34, -8); g.lineTo(44, -8); g.quadraticCurveTo(34, 9, 18, 9); g.lineTo(-20, 9); g.quadraticCurveTo(-30, 5, -34, -8); g.fill(); g.fillStyle = '#d2412c'; g.fillRect(-32, -8, 74, 3.4); g.restore(); g.fillStyle = 'rgba(255,248,232,.5)'; for (let i = 0; i < 6; i++){ const l = 46 - i * 6 + 5 * sin(t * 2 + i * 2); g.fillRect(x - l * .4 + 3 * sin(t * 1.6 + i), y + 13 + i * 6, l, 2); } g.fillStyle = 'rgba(255,250,238,.75)'; g.fillRect(x - 78, y + 7, 44, 1.8); g.fillRect(x - 100, y + 12, 50, 1.4); };
    S.draw = (T) => {
      const e = nar ? ease.inOutCubic(near) : 1, zm = nar && S.cur && p < 9 ? ease.inOutSine(clamp((p - 1.5) / .75)) * (1 - sm(6.5, 7.5, p)) : 0, zz = lerp(lerp(ZF, ZM, zm), Z, e), tx = nar ? lerp(lerp(13 + 9 * ZF, txM(PW * ease.inOutSine(clamp((p - 2.3) / 1.7))), zm), OX - cam, e) : OX, ty = OY + H * (Z - zz);
      g.drawImage(wall, 0, 0, w, h); g.save(); g.translate(tx, ty); g.scale(zz, zz);
      const L = F.map(f => { const k = f.X.k, up = k > 0 && k < 1 ? sin(PI * k) : 0; return [f, up]; }).sort((a, b) => a[1] - b[1]);
      for (const [f, up] of L){ const x = f.X.v[0], y = f.Y.v[0] + LANE[f.i] * up; g.globalAlpha = 1 - up * .35; g.drawImage(f.sh, x - M - 30 + up * 8, y - M - 26 + up * 13, f.W + 60, f.HH + 70); g.globalAlpha = 1; const s = 1 + up * .035; g.save(); g.translate(x + f.fw / 2, y + f.fh / 2); g.scale(s, s); g.translate(-f.fw / 2, -f.fh / 2);
        const q = D * Z; g.drawImage(pan, f.x * q, f.y * q, f.fw * q, f.fh * q, 0, 0, f.fw, f.fh);
        if (boat > f.x - 90 && boat < f.x + f.fw + 110){ g.save(); g.beginPath(); g.rect(0, 0, f.fw, f.fh); g.clip(); g.translate(-f.x, -f.y); drawBoat(T); g.restore(); }
        g.drawImage(f.rim, -M, -M, f.W, f.HH); g.restore(); }
      // 赤い光の線：左から右へ引かれ、全部そろうと消える
      const a = S.cur ? pr(p, 1.95, .5, ease.inOutCubic) : 0, o = S.cur ? 1 - sm(4.25, 4.8, p) : 0; if (a > 0 && o > 0){ const x0 = -tx / zz, x1 = x0 + (w / zz) * a; g.globalAlpha = o * .35; g.fillStyle = '#ff2a12'; g.fillRect(x0, H - 4, x1 - x0, 8); g.globalAlpha = o; g.fillStyle = '#ff5a3c'; g.fillRect(x0, H - 1.1, x1 - x0, 2.4); g.fillStyle = '#fff'; if (a < 1) g.fillRect(x1 - 5, H - 2, 6, 4); }
      g.restore(); g.globalAlpha = 1;
      midT.style.opacity = S.cur && p < 8 ? sm(.35, .7, p) * (1 - sm(3.8, 4.1, p)) : 0; const f = pr(p, S.cur ? 4.2 : .7, .5), old = p < 8 ? clamp(1 - p / .4) : 0; two.forEach((e, i) => { e.style.opacity = i === S.cur ? (p > 8 ? 1 : f) : S.n || S.user ? old : 0; });
    };
  }, { seq:[[1.8, 1]], still:18 }),
};
Object.assign(IT.wall, {
  recipe:[['画面', '上の7割が絵の壁、下の3割に題（54px）と説明、右下に切りかえと会期。左右の余白は36px'], ['絵', '幅902・高さ420の夕方の海を、約16,000本の短い筆のあとで1枚だけ描く。水平線は上から54%の高さ。その絵を8か所切りぬいて額に入れる'], ['額', '大きさのちがう8枚。どれも、切りぬきの中に水平線を入れる。白木・こげ茶・白・金の4種類で、ふちの幅9px、額どうしのすき間12px。すき間の分の景色は、見えないまま残す'], ['色', '壁の赤茶 #a65545、文字の生成り #fff1e2、海の青緑、夕日の橙。壁を海の反対の色にして、絵を浮き立たせる'], ['順番をかえる', '1.8秒から、1枚1.35秒で左右に動く。左の絵ほど先に着く。入れかえは近くの2〜3枚の中だけにし、小さい額は上か下へ64〜92pxよけて通るので、中央に積み重ならない。この間の説明は「もとの景色の順に、並べかえる。」'], ['高さをそろえる', '赤い光の線が0.5秒で壁を横切り、左の絵から順に0.6秒で、絵の中の水平線を線に合わせる。少しだけ行き過ぎてもどる'], ['つながりを見せる', 'そろったら線を消し、9秒かけて舟が左の端から夕日の前まで進む。額のすき間では見えず、次の額に現れる'], ['スマホ', '並べかえている間は、8枚の全景を見せる。高さをそろえる間は0.5倍に近づき、赤い線の先を追う。そろったら0.84倍まで近づいて舟を追い、舟が夕日に着いたら、また全景へ引く。指で左右に動かすと近づく']],
  reduce:'水平線がそろい、舟が夕日の前にいる1枚で止めます。ボタンを押すと、動きなしで掛けかわります。',
  prompt:`小さな美術館の展覧会「海のつづき」の案内画面を作ってください。壁に掛かった8枚の絵の、そろえる線を変えると、別々の絵が1つの海の景色につながります。HTML・CSS・Canvas だけで作り、画像ファイルは使いません。
・元の絵：幅902px・高さ420pxの夕方の海を1枚描く。左に家の並ぶ岬と松、右に島、中央より右に低い太陽、上にかもめ、右下に赤い浮き。油絵のように、長さ10〜30pxの短い筆のあとを約16,000本重ねる。水平線は、はっきり1本にする。
・8枚の絵：この1枚から、大きさのちがう8か所を、左から右へ1列に切りぬき、幅9pxの額（白木・こげ茶・白・金）に入れる。8枚とも、切りぬきの中に必ず水平線が入るようにする（高さは、額ごとに上・中・下とばらばら）。額のすき間の景色は捨てずに「見えないだけ」にする。内側の上と左に細い影、壁に落ちる影を付ける。
・画面の組み方：上の7割が壁、下の3割に題と案内。題は細い明朝で54px、字間を広く。説明は16px、会期は13px。右下に「額の中心でそろえる／水平線でそろえる」の2つのボタン。
・色：壁は赤茶 #a65545（上から照らして少し明るく）、文字は生成り #fff1e2。壁の色は、海の青緑の反対の色にする。
・はじめの並び：近くの2〜3枚の中で左右の順番を入れかえ、額の中心を同じ高さにそろえる。説明は「中心でそろえると、8枚の別々の絵。」
・動き1（1.8秒から）：絵が左右にすべって、元の景色の順番になる。1枚1.35秒、左の絵から先に着く。動く間は影を離して、少し大きくする。小さい額は上か下へよけて通り、額が中央に積み重ならないようにする。この間の説明は「もとの景色の順に、並べかえる。」
・動き2：赤い細い光の線が、水平線の高さを左から右へ0.5秒で横切る。左の絵から順に、絵の中の水平線が線に重なるまで上下に動く。1枚0.6秒で、ほんの少し行き過ぎてもどる。
・動き3：線が消え、説明が「水平線でそろえると、1枚の海。」に変わる。白い帆の舟が、9秒かけて左の額から夕日の額へ進む。額のすき間では見えなくなり、次の額に続きが現れる。
・スマホ：並べかえの間は、壁を引いて8枚の全景を見せる。高さを合わせる間は約0.5倍まで近づき、赤い線の先を左から右へ追う。そろったら、もっと近づいて舟を追い、最後はまた全景へ引く。指で左右に動かせるようにする。題は上、ボタンは下に縦に2つ。
・ボタンは本物の button と aria-pressed。動きを減らす設定では、水平線がそろった1枚で止める。
・入れない物：同じ大きさの格子、角の丸いカード、絵を1枚ずつ送る矢印。`,
  code:`// 絵は1枚だけ。額は「元の絵のどこを見せるか」と「壁のどこに掛けるか」を別々に持つ
ctx.drawImage(元の絵, 額.x, 額.y, 額.w, 額.h, 壁.x, 壁.y, 額.w, 額.h);
// 中心でそろえる：壁.y = 中心線 - 額.h / 2
// 水平線でそろえる：壁.y = 額.y（元の絵と同じ高さ。だから景色がつながる）
// 舟は元の絵の座標で動かし、額ごとに切りぬいて描く
ctx.save(); ctx.rect(壁.x, 壁.y, 額.w, 額.h); ctx.clip();
ctx.translate(壁.x - 額.x, 壁.y - 額.y); 舟を描く(舟.x, 水平線 + 46); ctx.restore();`,
});
