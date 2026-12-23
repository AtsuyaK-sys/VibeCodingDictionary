/* ---------- 輪ゴム ---------- 予定の杭から、本当の時刻の杭まで、輪ゴムがのびる。輪の長さ＝おくれの合計、中の白い所＝その場で増えた分 */
IT.band = { name:'二度寝の輪ゴム：4分のおくれが、教室で31分にのびる', en:'Stretched Morning', h:540, wide:true, tags:['時間', '予定と実際', 'おくれ', '架空の数字'],
  init:(el) => data(el, 'band', 6.6, `
    <h3><span>四分の二度寝が、</span><span>教室で三十一分。</span></h3>
    <p class="${P}-sr">予定とのずれは、起きた時に4分。家を出る時に2分増えて、合計6分。バスで12分増えて、合計18分。電車で9分増えて、合計27分。教室で4分増えて、合計31分。始業は8時25分なので、予定なら間に合い、本当は20分おくれました。架空の朝です。</p>
    <div class="ev" aria-hidden="true">${[['起きる', '二度寝した'], ['家を出る', 'くつ下がない'], ['バス', '目の前で出た'], ['電車', '次の電車を待つ'], ['教室', '遅刻の届け']].map(([a, b], i) => `<p class="n">${a}</p><p class="r"><b>＋${[4, 2, 12, 9, 4][i]}分</b><span>${b}</span></p><p class="s"><small>合計</small><b></b></p>`).join('')}</div>
    <p class="big" aria-hidden="true"><small>合計</small><b>31</b>分<small>おくれ</small></p>
    <p class="ky" aria-hidden="true"><i class="p"></i>予定<i class="q"></i>本当</p>
    <p class="ft"><span class="nb">輪ゴムの長さが、</span><span class="nb">おくれの合計。</span><span class="nb">中の白い所が、</span><span class="nb">その場で増えた分。</span><span class="nb">架空の朝です。</span></p>`, (S) => {
    const { g, w, h, nar, dpr, $, $$ } = S, hm = (a, b) => a * 60 + b, C = { bg:'#f4c5c6', ink:'#2c1518', gum:'#a80f2c' };
    const PL = [hm(6, 50), hm(7, 25), hm(7, 34), hm(7, 53), hm(8, 14)], RE = [hm(6, 54), hm(7, 31), hm(7, 52), hm(8, 20), hm(8, 45)], DL = RE.map((v, i) => v - PL[i]), T0 = hm(6, 45);
    const m0 = nar ? 44 : 44, k = nar ? min(3.15, (h - 262) / 124) : (w - 118) / 124, HH = nar ? 11 : 19, PT = nar ? 2.6 : 5, TH = nar ? 2 : 4, GX = nar ? 40 : 0, at = (m) => m0 + (m - T0) * k, row = (i) => nar ? GX + (w - GX - 4) * (i + .5) / 5 : 100 + i * 78;
    const XY = (m, i) => nar ? [row(i), at(m)] : [at(m), row(i)];
    S.chk = { '1分の画素':k, おくれ:DL, 輪の外から外まで:DL.map(d => d * k), 増えた分:DL.map((d, i) => d - (i ? DL[i - 1] : 0)), 輪のまん中:DL.map((_, i) => row(i)) };
    const nm = $$('.n'), re = $$('.r'), tt = $$('.s'), h3 = $$('h3 span'), big = $('.big'), num = $$('.s b');
    /* 板・時刻の目もり・始業の線は、動かないので先に描く */
    const bg = sheet(w, h, dpr, (c) => { c.fillStyle = C.bg; c.fillRect(0, 0, w, h); c.fillStyle = '#e99aa1'; { const p = at(hm(8, 25)); nar ? c.fillRect(0, p, w, h) : c.fillRect(p, 0, w, h); } c.font = `700 12px "JetBrains Mono", monospace`; c.textBaseline = 'middle';
      for (let m = hm(6, 45); m <= hm(8, 50); m += 5){ const big = m % 30 === 0, p = at(m); if (p > (nar ? h : w) - 6) break; c.fillStyle = big ? 'rgba(44,21,24,.28)' : 'rgba(44,21,24,.5)'; if (nar){ c.fillRect(0, p - .5, big ? w : 5, 1); } else c.fillRect(p - .5, 0, 1, big ? h : 7); if (big){ c.fillStyle = C.ink; const s = floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); if (nar){ c.textAlign = 'left'; c.fillText(s, 6, p + (m > hm(8, 25) ? 9 : -9)); } else { c.textAlign = 'left'; c.fillText(s, p + 6, 14); } } }
      const p = at(hm(8, 25)); c.fillStyle = C.ink; c.font = `900 ${nar ? 12 : 13}px "Noto Sans JP", sans-serif`; if (nar){ c.fillRect(0, p - 1.5, w, 3); c.textAlign = 'left'; c.fillText('8:25 始業', 8, p - 10); c.fillText('ここから遅刻', 48, p + 23); } else { c.fillRect(p - 1.5, 0, 3, h); c.textAlign = 'right'; c.fillText('8:25 始業', p - 10, 48); c.textAlign = 'left'; c.fillText('ここから遅刻', p + 11, 48); } });
    /* 板の杭：予定は中の空いた枠、本当は木。輪ゴムの内がわに立つので、輪の外のはし＝時刻になる。p は時刻の向きの位置（杭のまん中） */
    const box = (p, y, a, b) => nar ? [y - b, p - a, b * 2, a * 2] : [p - a, y - b, a * 2, b * 2], rr = (r, q) => { g.beginPath(); g.roundRect(...r, q); };
    const pegP = (p, y, s) => { const b = (HH - TH) * s, a = PT / 2 * s; rr(box(p, y, a, b), a); g.fillStyle = C.ink; g.fill(); const q = nar ? 1 : 2.2; rr(box(p, y, max(.1, a - q), max(.1, b - q)), a); g.fillStyle = '#fff6f2'; g.fill(); };
    const pegR = (p, y) => { const b = HH - TH, a = PT / 2; g.save(); g.translate(nar ? 1 : 2, nar ? 1 : 3); rr(box(p, y, a, b), a); g.fillStyle = 'rgba(90,20,30,.35)'; g.fill(); g.restore(); rr(box(p, y, a, b), a); g.fillStyle = '#8a5429'; g.fill(); rr(nar ? [y - b, p - a, b * 2, a * 1.5] : [p - a, y - b, a * 1.5, b * 2], a); g.fillStyle = '#e8b57a'; g.fill(); };
    /* 輪ゴム：外のはしから外のはしまでが、ちょうど L（＝分×1分の長さ）。のびるほど、ゴムは細くなる。Lb は前から受けつぐ分で、そこから先の中を白くぬる。vib は、はじかれたゆれ */
    const gum = (x0, y0, L, Lb, vib) => { const th = TH * lerp(1.15, .8, clamp(L / (31 * k))), e = th / 2, a = e, b = max(e + .1, L - e), H = HH - e, q = min(nar ? 4 : 9, (b - a) / 2), pin = min(nar ? 1.2 : 2.4, L * .02); g.save(); g.translate(x0, y0); if (nar) g.transform(0, 1, 1, 0, 0, 0);
      const path = () => { const m = (a + b) / 2; g.beginPath(); g.moveTo(a + q, -H); g.quadraticCurveTo(m, -H + pin * 2 + vib, b - q, -H); g.quadraticCurveTo(b, -H, b, -H + q); g.lineTo(b, H - q); g.quadraticCurveTo(b, H, b - q, H); g.quadraticCurveTo(m, H - pin * 2 + vib, a + q, H); g.quadraticCurveTo(a, H, a, H - q); g.lineTo(a, -H + q); g.quadraticCurveTo(a, -H, a + q, -H); g.closePath(); };
      g.save(); g.translate(nar ? 1 : 2, nar ? 2 : 5); path(); g.strokeStyle = 'rgba(90,20,30,.22)'; g.lineWidth = th; g.stroke(); g.restore();
      if (L > Lb + .5){ g.save(); path(); g.clip(); g.fillStyle = '#fff'; g.fillRect(Lb, -HH, L - Lb, HH * 2); g.restore(); }
      path(); g.strokeStyle = C.gum; g.lineWidth = th; g.stroke(); if (!nar){ path(); g.strokeStyle = 'rgba(255,190,190,.5)'; g.lineWidth = .8; g.stroke(); }
      if (Lb && L > Lb + .5){ g.fillStyle = C.gum; g.fillRect(Lb - (nar ? .6 : 1), HH, nar ? 1.2 : 2, nar ? 4 : 7); } g.restore(); };   // 境目の印
    const s0 = (i) => 1 + i * .95, late = (i, t) => { const a = i ? DL[i - 1] : 0; return a * pr(t, s0(i), .3, ease.inOutQuad) + (DL[i] - a) * pr(t, s0(i) + .36, .32, ease.inOutQuad); };   // まず前のおくれを受けつぎ、次に、その場のおくれを足す
    /* 名前は予定の杭の所。「＋◯分 理由」は輪の上、「合計◯分」は輪の中（短い2本は、すぐ右）。スマホは、「＋◯分」を右上の足し算にまとめ、合計は輪の左（はじめの2本は、すぐ下） */
    for (let i = 0; i < 5; i++){ const [x, y] = XY(PL[i], i), [x2, y2] = XY(RE[i], i), n = nm[i].style, r = re[i].style, s = tt[i].style;
      if (nar){ n.left = x + 'px'; n.top = y - 18 + 'px'; r.top = 12 + i * 20 + 'px'; if (i < 2){ s.left = x + 'px'; s.top = y2 + 4 + 'px'; s.transform = 'translateX(-50%)'; s.textAlign = 'center'; if (i) tt[i].firstElementChild.style.display = 'inline'; } else { s.right = w - x + HH + 3 + 'px'; s.top = y2 - 33 + 'px'; } }
      else { n.left = x - 12 + 'px'; n.top = y - 48 + 'px'; r.left = x - 12 + [58, 76, 42, 42, 96][i] + 'px'; r.top = y - 48 + 'px'; s.top = y - 17 + 'px'; if (i < 2) s.left = x2 + 10 + 'px'; else { s.left = (x + x2) / 2 + 'px'; s.transform = 'translateX(-50%)'; } } }
    S.draw = (t) => {
      g.drawImage(bg, 0, 0, w, h);
      for (let i = 0; i < 5; i++){ const [x, y] = XY(PL[i], i), a = pr(t, -.1 + i * .12, .25, ease.outBack), n = late(i, t), L = n * k, bf = i ? DL[i - 1] : 0, Lb = min(L, bf * k), te = t - s0(i) - .68, vib = te > 0 && t < S.end ? sin(te * 34) * exp(-te * 5.5) * min(9, L * .07) : 0; if (a <= 0) continue;
        const on = t > s0(i); const p = nar ? y : x, c = nar ? x : y, ins = TH + PT / 2; pegP(p + ins, c, a); if (on){ gum(x, y, L, Lb, vib); pegP(p + ins, c, a); pegR(max(p + ins, p + L - ins), c); }
        show(nm[i], clamp(a)); show(re[i], pr(t, s0(i) + .36, .2)); show(tt[i], i < 4 ? pr(t, s0(i) + .5, .2) : 0); say(num[i], `${DL[i]}分`); }
      show(h3[0], pr(t, 1.5, .4)); show(h3[1], pr(t, 5.6, .4)); show(big, pr(t, 5.6, .25)); };
  }) };
