/* ---------- ブラシ店：はりねずみの毛が、小さくなるほど2本ずつまとまる ---------- 大きさが半分になるたびに毛も半分。画面の上の毛の太さは、いつも同じ */
IT.hari = { name:'ブラシ店のはりねずみ：半分に縮むたび、毛も半分にへる', en:'Fewer Bristles When Small', h:540, wide:true, tags:['ロゴ', '小さく使う', '黒一色', '切り替え'],
  init:(el) => { const LB = [['看板', 32], ['箱', 16], ['値札', 8], ['封のシール', 4], ['ブラウザのタブ', 2]], B0 = '毛を32本のまま縮める', B1 = '毛をへらした形にもどす';
    return mark(el, 'hari', 5.6, `
    <h3 class="mx-u-mark-sr">小さい時は、毛をへらす。</h3><p class="nm">ちくり刷子店</p>
    ${LB.map(([a]) => `<p class="lb"><b>${a}</b><em></em></p>`).join('')}
    <button type="button" class="tg" aria-pressed="false">${B0}</button>`, (S) => {
    const { w, h, nar, $, $$ } = S, BK = '#17130a', BG = '#ffd21f', A0 = .03, SP = 2.52, lb = $$('.lb'), em = $$('.lb em'), btn = $('.tg');
    /* 1ぴき。原点は体のまん中の地面、R は毛の先までの長さ。n 本の毛を、m（0〜1）だけ2本ずつまとめる */
    const hog = (g, x, y, R, n, m, st = 0, jig = 0) => { g.save(); g.translate(x, y); const lift = .10 * R, ro = min(5, R * .09); g.fillStyle = BG; g.beginPath(); g.arc(0, -lift, R + ro, -SP - .1, 0); g.lineTo(R + ro, -2); g.lineTo(-.95 * R - ro, -2); g.lineTo(-1.0 * R - ro, -.36 * R); g.closePath(); g.fill(); g.fillStyle = BK; const on = st ? 1 : 0;
      for (const [fx, q] of [[-.33, 0], [.34, 1]]){ const up = on * max(0, sin(st + q * PI)) * .09 * R; g.beginPath(); g.ellipse(fx * R + on * cos(st + q * PI) * .05 * R, -.075 * R - up, .115 * R, .075 * R, 0, 0, TAU); g.fill(); }
      g.translate(0, -lift - on * abs(sin(st)) * .025 * R); g.beginPath(); g.arc(0, 0, .46 * R, PI, TAU); g.quadraticCurveTo(.46 * R, .055 * R, .36 * R, .055 * R); g.lineTo(-.7 * R, .055 * R); g.closePath(); g.fill();
      const da = SP / n, hw = da * .29; g.beginPath(); for (let i = 0; i < n; i++){ const s = i % 2 ? -1 : 1, a = -(A0 + (i + .5) * da) - s * da * .5 * m, H = hw * (1 + m), j = jig ? jig * sin(i * .55 - jig * 9) : 0, c0 = a - H, c1 = a + H; g.moveTo(cos(c0) * .44 * R, sin(c0) * .44 * R); g.arc(0, 0, R, c0 + j, c1 + j); g.lineTo(cos(c1) * .44 * R, sin(c1) * .44 * R); g.closePath(); } g.fill();
      g.beginPath(); g.moveTo(-.2 * R, .055 * R); g.lineTo(-.2 * R, -.414 * R); g.bezierCurveTo(-.46 * R, -.52 * R, -.62 * R, -.30 * R, -.90 * R, -.20 * R); g.lineTo(-.90 * R, -.04 * R); g.quadraticCurveTo(-.80 * R, .055 * R, -.62 * R, .055 * R); g.closePath(); g.fill(); g.beginPath(); g.arc(-.93 * R, -.135 * R, .085 * R, 0, TAU); g.fill();
      if (R > 16){ g.fillStyle = BG; g.beginPath(); g.arc(-.60 * R, -.17 * R, max(.040 * R, 1.6), 0, TAU); g.fill(); }
      if (R > 34){ g.lineWidth = max(.028 * R, 2); g.strokeStyle = BG; g.lineCap = 'round'; g.beginPath(); g.arc(-.345 * R, -.255 * R, .095 * R, -PI * .9, PI * .3); g.stroke(); } g.restore(); };
    /* 置き場所。幅の広い画面は1列、スマホは2段 */
    const R0 = nar ? w * .40 : w * .188, RR = [1, .5, .25, .125, .0625].map(q => q * R0), GY = nar ? [h * .565, h * .765] : [h - 112, h - 112];
    const wide = () => { const W = [2.09 * R0, 1.045 * R0, 92, 92, 104], gap = (w - 56 - W.reduce((a, b) => a + b)) / 4; let x = 28; return W.map((v, i) => { const c = x + (i < 2 ? RR[i] * 1.07 : v / 2); x += v + gap; return c; }); };
    const PX = nar ? [w * .485, w * .30, w * .635, w * .80, w * .925] : wide(), PY = [GY[0], GY[1], GY[1], GY[1], GY[1]];
    const T = [0, .7, 1.65, 2.45, 3.1], D = [1, 1.05, .9, .75, .65], HT = ['小さい時は、', '毛をへらす。'], fs = nar ? (w - 28) / 5.72 : w * .094, hx = nar ? 14 : w - 34 - fs * 5.62, hy = nar ? 48 : 34;
    let keep = false, kt = -9; const show = () => { btn.setAttribute('aria-pressed', keep); btn.textContent = keep ? B1 : B0; };
    btn.onclick = () => { S.skip(); keep = !keep; kt = S.T; show(); S.redraw(); };
    S.reset = () => { keep = false; kt = -9; show(); };
    S.draw = (t) => { const g = S.g; g.fillStyle = BG; g.fillRect(0, 0, w, h);
      const kq = S.rm ? 1 : clamp((t - kt) / .7), K = keep ? kq : kt < 0 ? 0 : 1 - kq, idle = t > S.end ? mod(t - S.end, 5) : -1;
      for (let i = 4; i >= 0; i--){ if (i && t < T[i]){ lb[i].style.opacity = 0; continue; }
        const u = i ? clamp((t - T[i]) / D[i]) : 1, e = ease.inOutCubic(u), j = max(0, i - 1), x = lerp(PX[j], PX[i], e), y = lerp(PY[j], PY[i], e), R = lerp(RR[j], RR[i], e), n = 32 >> j, m = i ? sm(.42, .95, u) : 0;
        const sh = i ? 0 : t > .15 && t < 1 ? (1 - (t - .15) / .85) * .10 : idle >= 0 && idle < .8 ? (1 - idle / .8) * .07 : 0;
        if (K > 0 && i){ const lv = i * K, a = floor(lv + 1e-6), f = lv - a, nn = min(32, (32 >> i) << (a + (f > 0 ? 1 : 0))); hog(g, x, y, R, nn, f > 0 ? 1 - f : 0); } else hog(g, x, y, R, n, m, u < 1 && i ? u * 26 : 0, sh);
        const o = i ? sm(.8, 1, u) : 1, s = `${round(RR[i] * 2.1)}px・毛${K > .5 ? 32 : LB[i][1]}本`; if (em[i].textContent !== s) em[i].textContent = s; const W = lb[i].offsetWidth;
        if (!nar) put(lb[i], clamp(PX[i] - W / 2, 20, w - W - 14), PY[i] + 16, o); else if (i < 3) put(lb[i], [14, 14, w * .47][i], PY[i] + 6, o); else put(lb[i], 0, 0, 0); }
      g.fillStyle = BK; g.fillRect(0, GY[0], w, nar ? 2 : 3); if (nar) g.fillRect(0, GY[1], w, 2);
      /* 題字：32本の毛先でなでた跡で、左から塗られる */
      const p = clamp((t - 3.7) / 1.15);
      if (p > 0){ g.save(); if (p < 1){ g.beginPath(); const H = fs * 2.5 / 32; for (let i = 0; i < 32; i++){ const q = clamp(p * 1.7 - (i > 15 ? .42 : 0) - .22 * (.5 + .5 * sin(i * 2.4))), W = fs * 6 * ease.inOutSine(q); if (W > 0) g.rect(hx - 6, hy + i * H, W, H * (q < 1 ? .72 : 1.02)); } g.clip(); }
        g.font = `900 ${fs}px ${GO}`; g.textBaseline = 'alphabetic'; HT.forEach((s, i) => { let x = hx; for (const c of s){ g.fillText(c, x, hy + fs * (.95 + i * 1.17)); x += fs * ('、。'.includes(c) ? .6 : .99); } }); g.restore(); }
      btn.style.opacity = sm(4.6, 5, t); btn.style.visibility = t > 4.6 ? 'visible' : 'hidden'; };
  }); } };
