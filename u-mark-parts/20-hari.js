/* ---------- ブラシ店：はりねずみの毛が、小さくなるほど2本ずつまとまる ---------- 大きさが半分になるたびに毛も半分。小さい段は、鼻・背の山・毛の3つだけで読める形に描き分ける */
IT.hari = { name:'ブラシ店のはりねずみ：半分に縮むたび、毛も半分にへる', en:'Fewer Bristles When Small', h:540, wide:true, tags:['ロゴ', '小さく使う', '黒一色', '切り替え'],
  init:(el) => { const LB = [['看板', 32], ['箱', 16], ['値札', 8], ['シール', 4], ['タブ', 2]], B0 = '毛を32本のまま縮める', B1 = '毛をへらした形にもどす';
    return mark(el, 'hari', 5.6, `
    <h3 class="mx-u-mark-sr">縮めるなら、毛をへらす。</h3><p class="nm">ちくり刷子店<span>ほうき・たわし・洋服ブラシ</span></p>
    ${LB.map(([a]) => `<p class="lb"><b>${a}</b><em></em></p>`).join('')}
    <p class="zm">2倍に拡大</p><p class="zm">4倍に拡大</p>
    <button type="button" class="tg" aria-pressed="false">${B0}</button>`, (S) => {
    const { w, h, nar, $, $$ } = S, BK = '#17130a', BG = '#ffd21f', A0 = .03, SP = 2.52, lb = $$('.lb'), em = $$('.lb em'), btn = $('.tg'), zm = $$('.zm');
    /* 1ぴき。原点は体のまん中の地面、R は毛の先までの長さ。鼻は右を向く。n 本の毛を、m（0〜1）だけ2本ずつまとめる。
       v は作り分けの段（0＝看板 … 4＝タブ）。小さい段は、毛を太く、すき間を細くして背の山を1つに見せ、鼻を大きくする。耳、足の順に消し、目は大きくして残す */
    const V = (a, v) => { const i = min(3, floor(v)); return lerp(a[i], a[i + 1], v - i); };
    const hog = (g, x, y, R, n, m, v = 0, st = 0, jig = 0) => {
      const on = st ? 1 : 0, lift = V([.10, .10, .10, .06, 0], v) * R, bot = min(.055 * R, lift), b = V([.46, .46, .46, .48, .44], v) * R, cx = V([0, 0, 0, .06, .10], v) * R, hf = V([.29, .29, .30, .375, .41], v), leg = V([1, 1, 1, 0, 0], v), nr = V([.085, .09, .10, .13, .145], v) * R, ny = -V([.135, .135, .14, .15, .15], v) * R, k = sm(1.4, 3, v), ro = min(5, R * .09);
      g.save(); g.translate(x, y); g.scale(-1, 1);
      g.fillStyle = BG; g.beginPath(); g.arc(cx, -lift, R + ro, -SP - .1, 0); g.lineTo(cx + R + ro, -2); g.lineTo(-.95 * R - ro, -2); g.lineTo(-1.0 * R - ro, -.36 * R); g.closePath(); g.fill(); g.fillStyle = BK;
      if (leg > .02) for (const [fx, q] of [[-.33, 0], [.34, 1]]){ const up = on * max(0, sin(st + q * PI)) * .09 * R; g.beginPath(); g.ellipse(fx * R + on * cos(st + q * PI) * .05 * R, -.075 * R - up, .115 * R * leg, .075 * R, 0, 0, TAU); g.fill(); }
      g.translate(0, -lift - on * abs(sin(st)) * .025 * R); g.beginPath(); g.arc(cx, 0, b, PI, TAU); g.quadraticCurveTo(cx + b, bot, cx + b - .1 * R, bot); g.lineTo(-.7 * R, bot); g.closePath(); g.fill();
      const da = SP / n, hw = da * hf, b0 = b - .02 * R; const tl = sm(2.5, 3, v) * .16 * R; if (tl > 0) g.fillRect(cx, bot - tl, .985 * R, tl); g.beginPath();
      for (let i = 0; i < n; i++){ const s = i % 2 ? -1 : 1, a = -(A0 + (i + .5) * da) - s * da * .5 * m, H = hw * (1 + m), j = jig ? jig * sin(i * .55 - jig * 9) : 0, c0 = a - H, c1 = a + H; g.moveTo(cx + cos(c0) * b0, sin(c0) * b0); g.arc(cx, 0, R, c0 + j, c1 + j); g.lineTo(cx + cos(c1) * b0, sin(c1) * b0); g.closePath(); } g.fill();
      const L = (p, q) => lerp(p * R, q, k); g.beginPath(); g.moveTo(cx, bot); g.lineTo(L(-.2, cx - .05 * R), L(-.414, -.42 * R)); g.bezierCurveTo(L(-.46, -.42 * R), L(-.52, -.60 * R), L(-.62, -.66 * R), L(-.30, -.34 * R), -.93 * R, ny - nr * .86); g.lineTo(-.93 * R, ny + nr); g.quadraticCurveTo(-.80 * R, bot, -.62 * R, bot); g.closePath(); g.fill(); g.beginPath(); g.arc(-.93 * R, ny, nr, 0, TAU); g.fill();
      const ey = V([.04, .045, .065, .095, .12], v) * R; { g.fillStyle = BG; g.beginPath(); g.arc(-.60 * R, -V([.17, .17, .19, .25, .27], v) * R, ey, 0, TAU); g.fill(); }
      const er = 1 - sm(1.2, 1.9, v); if (er > .02){ g.lineWidth = .028 * R * er; g.strokeStyle = BG; g.lineCap = 'round'; g.beginPath(); g.arc(-.345 * R, -.255 * R, .095 * R, -PI * .9, PI * .3); g.stroke(); }
      g.restore(); };
    const HT = ['縮めるなら、', '毛をへらす。'], fs = nar ? (w - 28) / 5.72 : w * .084, hx = nar ? 14 : w - 34 - fs * 5.62, hy = nar ? 58 : 24;
    /* 置き場所。幅の広い画面は1列。スマホは2段で、上の段に親、下の段に子 */
    const R0 = nar ? w * .365 : w * .1805, RR = [1, .5, .25, .125, .0625].map(q => q * R0), G0 = hy + fs * 2.17 + R0 * 1.12 + 4, GY = nar ? [G0, h - 108] : [h - 112, h - 112], LR = R0 * .315;
    const wide = () => { const W = [2.09 * R0, 1.045 * R0, 92, 112, 112], gap = (w - 52 - W.reduce((a, b) => a + b)) / 4; let x = 26; return W.map((v) => { const c = x + v / 2; x += v + gap; return c; }); };
    const PX = nar ? [w * .47, w * .23, w * .565, w * .755, w * .915] : wide(), PY = [GY[0], GY[1], GY[1], GY[1], GY[1]];
    /* 虫めがね：実際の大きさ（1px を3つに割った細かさ。スマホの画面と同じくらい）で描いた絵を、点のまま大きくする。つぶれ方も、そのまま大きく見える */
    const LX = nar ? [w - 18 - LR * 3, w - 10 - LR] : [PX[3], PX[4]], LY = nar ? GY[0] + 66 + LR : GY[1] - 98, SM = [3, 4].map(i => sheet(ceil(RR[i] * 2.7), ceil(RR[i] * 1.5), 3, () => {}));
    const lens = (q, a, n, m, v) => { if (a < .02) return;
      const g = S.g, i = q + 3, c = SM[q], o = c.getContext('2d'), W = c.width / 3, H = c.height / 3, z = 2 << q, r = LR * a, X = PX[i], Y = PY[i] - RR[i] * 1.25 - 3, d = atan2(Y - LY, X - LX[q]);
      o.clearRect(0, 0, W, H); hog(o, W / 2, H - RR[i] * .16, RR[i], n, m, v);
      g.save(); g.strokeStyle = BK; g.lineWidth = nar ? 1.5 : 2; g.beginPath(); g.moveTo(LX[q] + cos(d) * r, LY + sin(d) * r); g.lineTo(X, Y); g.stroke(); g.beginPath(); g.arc(LX[q], LY, r, 0, TAU); g.fillStyle = BG; g.fill(); g.lineWidth = nar ? 2.5 : 3.5; g.stroke(); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(c, LX[q] - W * z / 2 * a, LY - H * z * .56 * a, W * z * a, H * z * a); g.restore(); };
    zm.forEach((e, q) => { e.style.left = LX[q] + 'px'; e.style.top = LY - LR - (nar ? 18 : 22) + 'px'; });
    const T = [0, .7, 1.65, 2.45, 3.1], D = [1, 1.05, .9, .75, .65], TE = Array.from({ length:32 }, (_, i) => rng(i + 5)());
    let keep = false, kt = -9; const show = () => { btn.setAttribute('aria-pressed', keep); btn.textContent = keep ? B1 : B0; };
    btn.onclick = () => { S.skip(); keep = !keep; kt = S.T; show(); S.redraw(); };
    S.reset = () => { keep = false; kt = -9; show(); };
    S.draw = (t) => { const g = S.g; g.fillStyle = BG; g.fillRect(0, 0, w, h);
      const kq = S.rm ? 1 : clamp((t - kt) / .7), K = keep ? kq : kt < 0 ? 0 : 1 - kq, idle = t > S.end ? mod(t - S.end, 5) : -1;
      for (let i = 4; i >= 0; i--){ const la = i > 2 ? t - T[i] - D[i] : 0; if (i > 2) zm[i - 3].style.opacity = S.rm ? 1 : sm(.3, .6, la); if (i && t < T[i]){ lb[i].style.opacity = 0; continue; }
        const up = nar && i === 1, u = i ? clamp((t - T[i]) / D[i]) : 1, e = ease.inOutCubic(u), j = max(0, i - 1), R = up ? RR[1] : lerp(RR[j], RR[i], e), x = up ? PX[1] : lerp(PX[j], PX[i], e), y = up ? PY[1] + (1 - ease.outCubic(clamp(u * 1.5))) * R * 1.2 : lerp(PY[j], PY[i], e), n = 32 >> j, m = i ? sm(.42, .95, u) : 0;
        const sh = i ? 0 : t > .15 && t < 1 ? (1 - (t - .15) / .85) * .10 : idle >= 0 && idle < .8 ? (1 - idle / .8) * .07 : 0;
        const lv = i * K, a = floor(lv + 1e-6), f = lv - a, big = K > 0 && i > 0, N = big ? min(32, (32 >> i) << (a + (f > 0 ? 1 : 0))) : n, M = big ? (f > 0 ? 1 - f : 0) : m, v = min(i, big ? i - lv : j + m);
        g.save(); if (up){ g.beginPath(); g.rect(0, 0, w, PY[1]); g.clip(); }   /* スマホの下の段：親をまたがず、下の線の裏から出る */
        hog(g, x, y, R, N, M, v, u < 1 && i && !up && !K ? u * 26 : 0, sh); g.restore();
        if (i > 2) lens(i - 3, S.rm ? 1 : ease.outBack(clamp(la / .45)), N, M, v);
        const o = i ? sm(.8, 1, u) : 1, s = `毛${K > .5 ? 32 : LB[i][1]}本`; if (em[i].textContent !== s) em[i].textContent = s; const W = lb[i].offsetWidth;
        if (!nar) put(lb[i], clamp(PX[i] - W / 2, 20, w - W - 14), PY[i] + 16, o); else put(lb[i], clamp(PX[i] - W / 2, 6, w - W - 6), PY[i] + 6, o); }
      g.fillStyle = BK; g.fillRect(0, GY[0], w, nar ? 2 : 3); if (nar) g.fillRect(0, GY[1], w, 2);
      /* 題字：左から、ふちが毛先のようにそろわない1なでで塗る */
      const p = clamp((t - 3.9) / .75);
      if (p > 0){ g.save(); if (p < 1){ const H = fs * 2.5 / 32, X = lerp(-.7 * fs, fs * 6.2, ease.inOutSine(p)); g.beginPath(); TE.forEach((q, i) => g.rect(hx - 6, hy + i * H, max(0, X + fs * .6 * q), H + .6)); g.clip(); }
        g.font = `900 ${fs}px ${GO}`; g.textBaseline = 'alphabetic'; HT.forEach((s, i) => { let x = hx; for (const c of s){ g.fillText(c, x, hy + fs * (.95 + i * 1.17)); x += fs * ('、。'.includes(c) ? .6 : .99); } }); g.restore(); }
      btn.style.opacity = sm(4.6, 5, t); btn.style.visibility = t > 4.6 ? 'visible' : 'hidden'; };
  }); } };
