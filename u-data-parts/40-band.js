/* ---------- 輪ゴム ---------- 予定の杭から、本当の時刻の杭まで、輪ゴムがのびる。のびた長さが、おくれた分 */
IT.band = { name:'二度寝の輪ゴム：4分のおくれが、教室で31分にのびる', en:'Stretched Morning', h:540, wide:true, tags:['時間', '予定と実際', 'おくれ', '架空の数字'],
  init:(el) => data(el, 'band', 6.6, `
    <h3><span>四分の二度寝が、</span><span>教室で三十一分。</span></h3>
    <p class="${P}-sr">予定とのずれは、起きた時に4分、家を出た時に6分、バスに乗った時に18分、電車に乗った時に27分、教室に着いた時に31分。始業は8時25分なので、予定なら間に合い、本当は20分おくれました。架空の朝です。</p>
    <div class="ev" aria-hidden="true">${[['起きる', '二度寝した'], ['家を出る', 'くつ下がない'], ['バス', '目の前で出た'], ['電車', 'これも次を待つ'], ['教室', '遅刻の届け']].map(([a, b]) => `<p class="n">${a}</p><p class="r"><b></b><span>${b}</span></p>`).join('')}</div>
    <p class="big" aria-hidden="true"><b>31</b>分<small>おくれ</small></p>
    <p class="ky" aria-hidden="true"><i class="p"></i>予定<i class="q"></i>本当</p>
    <p class="ft">長さが、おくれた分。<span class="nb">架空の朝です。</span></p>`, (S) => {
    const { g, w, h, nar, dpr, $, $$ } = S, hm = (a, b) => a * 60 + b, C = { bg:'#f4c5c6', ink:'#2c1518', gum:'#a80f2c' };
    const PL = [hm(6, 50), hm(7, 25), hm(7, 34), hm(7, 53), hm(8, 14)], RE = [hm(6, 54), hm(7, 31), hm(7, 52), hm(8, 20), hm(8, 45)], DL = RE.map((v, i) => v - PL[i]), T0 = hm(6, 45);
    const m0 = nar ? 44 : 44, k = nar ? min(3.15, (h - 262) / 124) : (w - 118) / 124, R = nar ? 7 : 14, at = (m) => m0 + (m - T0) * k, row = (i) => nar ? 14 + (w - 28) * (i + .5) / 5 : 100 + i * 78;
    const XY = (m, i) => nar ? [row(i), at(m)] : [at(m), row(i)];
    S.chk = { '1分の画素':k, おくれ:DL, のびた長さ:DL.map(d => d * k) };
    const ev = $$('.ev p'), h3 = $$('h3 span'), big = $('.big'), num = $$('.r b');
    /* 板・時刻の目もり・始業の線は、動かないので先に描く */
    const bg = sheet(w, h, dpr, (c) => { c.fillStyle = C.bg; c.fillRect(0, 0, w, h); c.fillStyle = '#e99aa1'; { const p = at(hm(8, 25)); nar ? c.fillRect(0, p, w, h) : c.fillRect(p, 0, w, h); } c.font = `700 12px "JetBrains Mono", monospace`; c.textBaseline = 'middle';
      for (let m = hm(6, 45); m <= hm(8, 50); m += 5){ const big = m % 30 === 0, p = at(m); if (p > (nar ? h : w) - 6) break; c.fillStyle = big ? 'rgba(44,21,24,.28)' : 'rgba(44,21,24,.5)'; if (nar){ c.fillRect(0, p - .5, big ? w : 5, 1); } else c.fillRect(p - .5, 0, 1, big ? h : 7); if (big){ c.fillStyle = C.ink; const s = floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); if (nar){ c.textAlign = 'left'; if (m < hm(8, 25)) c.fillText(s, m === hm(7, 0) ? 58 : 8, p - 9); } else { c.textAlign = 'left'; c.fillText(s, p + 6, 14); } } }
      const p = at(hm(8, 25)); c.fillStyle = C.ink; c.font = `900 ${nar ? 12 : 13}px "Noto Sans JP", sans-serif`; if (nar){ c.fillRect(0, p - 1.5, w, 3); c.textAlign = 'left'; c.fillText('8:25 始業', 8, p + 13); } else { c.fillRect(p - 1.5, 0, 3, h); c.textAlign = 'right'; c.fillText('8:25 始業のチャイム', p - 10, 48); c.textAlign = 'left'; c.fillText('ここから、遅刻', p + 11, 48); } });
    const sh = (x, y, r, a) => { g.fillStyle = `rgba(90,20,30,${a})`; g.beginPath(); g.ellipse(x + r * .5, y + r * .62, r * 1.05, r, .5, 0, TAU); g.fill(); };
    const pegP = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = R * .34; g.strokeStyle = C.ink; g.fillStyle = C.bg; g.beginPath(); g.arc(0, 0, R * .8, 0, TAU); g.fill(); g.stroke(); g.restore(); };   // 予定：中の空いた輪
    const pegR = (x, y) => { sh(x, y, R, .3); g.fillStyle = '#8a5429'; g.beginPath(); g.arc(x + R * .16, y + R * .2, R, 0, TAU); g.fill(); g.fillStyle = '#e2ad71'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.strokeStyle = 'rgba(138,84,41,.6)'; g.lineWidth = 1; for (const q of [.34, .66]){ g.beginPath(); g.arc(x, y, R * q, 0, TAU); g.stroke(); } };   // 本当：木の杭
    /* 輪ゴム：2つの杭に回した輪。のびるほど細い（太さ×長さが変わらない）。vib は、はじかれたゆれ */
    const gum = (x0, y0, L, vib) => { const th = clamp((nar ? 3.9 : 8) * sqrt(TAU * R * 1.6 / (2 * L + TAU * R)), 2, 9), q = R + th * .3; g.save(); g.translate(x0, y0); if (nar) g.rotate(PI / 2); const path = () => { g.beginPath(); g.arc(0, 0, q, PI / 2, PI * 1.5); if (L > 2){ g.quadraticCurveTo(L / 2, -q + vib, L, -q); g.arc(L, 0, q, -PI / 2, PI / 2); g.quadraticCurveTo(L / 2, q + vib * .8, 0, q); } g.closePath(); };
      g.save(); g.translate(nar ? 4 : 2, nar ? -2 : 5); path(); g.strokeStyle = 'rgba(90,20,30,.22)'; g.lineWidth = th; g.stroke(); g.restore(); path(); g.strokeStyle = C.gum; g.lineWidth = th; g.stroke(); path(); g.strokeStyle = 'rgba(255,190,190,.5)'; g.lineWidth = max(.7, th * .16); g.stroke(); g.restore(); };
    const s0 = (i) => 1 + i * .95, late = (i, t) => { const a = i ? DL[i - 1] : 0; return a * pr(t, s0(i), .3, ease.inOutQuad) + (DL[i] - a) * pr(t, s0(i) + .36, .32, ease.inOutQuad); };   // まず前のおくれを受けつぎ、次に、その場のおくれを足す
    if (!nar) for (let i = 0; i < 5; i++){ const [x, y] = XY(PL[i], i), [x2] = XY(RE[i], i); ev[i * 2].style.left = x - 12 + 'px'; ev[i * 2].style.top = y - 48 + 'px'; ev[i * 2 + 1].style.left = (i === 3 ? max(x2 + 25, at(hm(8, 25)) + 14) : x2 + 25) + 'px'; ev[i * 2 + 1].style.top = y - 17 + 'px'; }
    else for (let i = 0; i < 5; i++){ const [x, y] = XY(PL[i], i); ev[i * 2].style.left = x + 'px'; ev[i * 2].style.top = y - 31 + 'px'; ev[i * 2 + 1].style.top = 19 + i * 21.5 + 'px'; }
    S.draw = (t) => {
      g.drawImage(bg, 0, 0, w, h);
      for (let i = 0; i < 5; i++){ const [x, y] = XY(PL[i], i), a = pr(t, -.1 + i * .12, .25, ease.outBack), n = late(i, t), L = n * k, te = t - s0(i) - .68, vib = te > 0 && t < S.end ? sin(te * 34) * exp(-te * 5.5) * min(9, L * .07) : 0; if (a <= 0) continue;
        const on = t > s0(i); if (on) gum(x, y, L, vib); pegP(x, y, a); if (on) nar ? pegR(x, y + L) : pegR(x + L, y);
        show(ev[i * 2], clamp(a)); const r = ev[i * 2 + 1]; show(r, pr(t, s0(i) + .4, .2)); say(num[i], nar ? `＋${DL[i] - (i ? DL[i - 1] : 0)}分` : `${round(n)}分`); }
      show(h3[0], pr(t, 1.5, .4)); show(h3[1], pr(t, 5.6, .4)); show(big, pr(t, 5.6, .25)); };
  }) };
