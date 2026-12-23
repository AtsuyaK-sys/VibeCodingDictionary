/* ---------- 雨 ---------- 365本の雨が上から下がる。雨の多い12本をつなぐと、残りの106本をつないだ物と同じ長さになる */
IT.rain = { name:'雨の365本：雨の多い12日をつなぐと、残り全部と同じ長さになる', en:'Half a Year of Rain', h:540, wide:true, tags:['長さ', '1年', '半分', '架空の数字'],
  init:(el) => data(el, 'rain', 8, `
    <h3 aria-label="一年の雨の半分は、十二日で降った。"><span>一年の雨の半分は、</span><span>十二日で降った。</span></h3>
    <p class="${P}-sr">ある町の1年の雨は912ミリ。雨の日は118日。そのうち雨の多い12日だけで456ミリ、残りの106日を足しても、同じ456ミリです。架空の数字です。</p>
    <p class="cnt" aria-hidden="true"><b>0</b><small>ミリ</small></p>
    <div class="mo" aria-hidden="true"></div>
    <p class="a" aria-hidden="true"><b>雨の多い12日</b>　456ミリ</p><p class="b" aria-hidden="true"><b>残りの106日</b>　456ミリ</p>
    <p class="ft"><span class="nb">架空の町の、1年の雨。</span><span class="nb">線1本が1日で、長さが降った量。</span><span class="nb">雨の日118日、</span><span class="nb">降らない日247日。</span></p>`, (S) => {
    const { g, w, h, nar, $, $$ } = S, C = { rain:'#cfdcda', big:'#ffd21f', bg:'#38434a' };
    /* 1年分の雨（ミリ）。多い12日の合計456と、ほかの106日の合計456を、乱数の種を決めて作る */
    const BIG = [[162, 34], [176, 58], [181, 22], [188, 121], [194, 39], [203, 18], [239, 27], [252, 46], [259, 30], [272, 25], [284, 20], [98, 16]], D = new Array(365).fill(0); BIG.forEach(([d, v]) => D[d] = v);
    { const r = rng(12), wet = [5, 6, 8, 9, 9, 15, 13, 9, 12, 9, 6, 5], len = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], small = []; let st = 0; wet.forEach((n, m) => { for (let k = 0; k < n;){ const d = st + floor(r() * len[m]); if (!D[d]){ D[d] = min(14, 1 + floor(-3.4 * Math.log(1 - r() * .985))); small.push(d); k++; } } st += len[m]; }); for (let i = 0, s = sum(small.map(d => D[d])); s !== 456; i++){ const d = small[(i * 37) % small.length]; if (s < 456 && D[d] < 14){ D[d]++; s++; } else if (s > 456 && D[d] > 1){ D[d]--; s--; } } }
    const mx = nar ? 14 : round(w * .045), W = w - mx * 2, k = W / 456, rows = nar ? 4 : 1, per = [[0, 90], [90, 181], [181, 273], [273, 365]], top = nar ? 30 : 40, RH = 121 * k + (nar ? 12 : 0);   // k：1ミリの長さ（画素）。上の線も、下の帯も、同じ
    const pos = (d) => { if (!nar) return [mx + (d + .5) * W / 365, top]; const r = per.findIndex(p => d < p[1]); return [mx + (d - per[r][0] + .5) * W / 92, top + r * (RH + 18)]; };
    const th = nar ? 14 : 22, yA = nar ? h - 150 : h - 132, yB = yA + th + 6, mk = (list) => { let x = mx; return list.map(d => { const L = D[d] * k, q = { d, x0:pos(d)[0], y0:pos(d)[1], L, x }; x += L; return q; }); };
    const big = mk(BIG.map(b => b[0]).sort((a, b) => a - b)), rest = mk(D.map((v, d) => d).filter(d => D[d] && !BIG.some(b => b[0] === d)));
    S.chk = { '1ミリの画素':k, 多い12日の帯:sum(big.map(q => q.L)), 残りの帯:sum(rest.map(q => q.L)), 日数:[big.length, rest.length, 365 - big.length - rest.length], 合計:[sum(big.map(q => D[q.d])), sum(rest.map(q => D[q.d]))], いちばん長い線:121 * k };
    const mo = $('.mo'); [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334].forEach((d, i) => { const e = document.createElement('span'), p = pos(d); e.textContent = i + 1 + '月'; e.style.left = p[0] + 'px'; e.style.top = p[1] - (nar ? 19 : 23) + 'px'; mo.append(e); });
    const at = (d) => -.45 + d / 365 * 3.7, cnt = $('.cnt'), num = $('.cnt b'), h3 = $$('h3 span'), a = $('.a'), b = $('.b'), t1 = (i) => 4 + i * .1, t2 = (i) => 5.75 + i * .0095; a.style.top = yA - (nar ? 25 : 28) + 'px'; b.style.top = yB + th + 3 + 'px';
    /* 字の色だけをだんだん濃くする。地の色の敷き物は、線が飛び始める前から100%なので、飛ぶ線が字の場所で透けない */
    const ink = (e, rgb, v, on) => { show(e, on ? 1 : 0); const c = `rgba(${rgb},${v.toFixed(2)})`; if (e._c !== c) e.style.color = e._c = c; }, PALE = '245,244,234', GOLD = '255,210,31';
    const cum = []; let acc = 0; D.forEach((v, i) => cum[i] = acc += v);
    /* 上から下がった線が、横にたおれながら帯の自分の場所へ入る */
    const fly = (q, u, y, lw) => { const e = ease.inOutCubic(u), an = lerp(PI / 2, 0, ease.inOutCubic(clamp(u * 1.25 - .1))), x = lerp(q.x0, q.x, e), yy = lerp(q.y0, y + th / 2, e) + sin(u * PI) * -14; g.lineWidth = lerp(lw, th, ease.inQuad(u)); g.beginPath(); g.moveTo(x, yy); g.lineTo(x + cos(an) * q.L, yy + sin(an) * q.L); g.stroke(); };
    S.draw = (t) => {
      const lw = nar ? 1.8 : 2.2, up = 1 - .2 * sm(5.6, 6.6, t); g.lineCap = 'butt';
      for (let r = 0; r < rows; r++){ g.fillStyle = 'rgba(207,220,218,.35)'; g.fillRect(mx, top + r * (RH + 18) - 1, W * (nar ? (per[r][1] - per[r][0]) / 92 : 1), 1); }
      for (let i = 0; i < rest.length; i++){ const q = rest[i], u = pr(t, at(q.d), .3, ease.inQuad); if (!u) continue; g.globalAlpha = up; g.strokeStyle = C.rain; g.lineWidth = lw; g.beginPath(); g.moveTo(q.x0, q.y0); g.lineTo(q.x0, q.y0 + q.L * u); g.stroke(); }
      g.globalAlpha = 1;
      for (let i = 0; i < 12; i++){ const q = big[i], u = pr(t, at(q.d), .45, ease.inQuad); if (!u) continue; const y = sm(3.5, 3.85, t), gone = pr(t, t1(i), .2); g.strokeStyle = y > 0 ? C.big : C.rain; g.lineWidth = lerp(lerp(lw, nar ? 3 : 4, y), 1.5, gone); g.beginPath(); g.moveTo(q.x0, q.y0); g.lineTo(q.x0, q.y0 + q.L * u); g.stroke(); }
      if (t > 3.9){ g.fillStyle = 'rgba(0,0,0,.22)'; g.globalAlpha = sm(3.9, 4.3, t); g.fillRect(mx, yA, W, th); g.fillRect(mx, yB, W, th); g.globalAlpha = 1; }
      g.strokeStyle = C.big; for (let i = 0; i < 12; i++){ const u = clamp((t - t1(i)) / .75); if (u > 0) fly(big[i], u, yA, 4); }
      g.strokeStyle = C.rain; for (let i = 0; i < rest.length; i++){ const u = clamp((t - t2(i)) / .7); if (u > 0) fly(rest[i], u, yB, 1.5); }
      g.fillStyle = C.bg; for (let i = 1; i < 12; i++) if (t > t1(i) + .7) g.fillRect(big[i].x - .5, yA, 1, th); g.globalAlpha = .55; for (let i = 1; i < rest.length; i++) if (t > t2(i) + .7) g.fillRect(rest[i].x - .4, yB, .8, th); g.globalAlpha = 1;
      const e = pr(t, 7.45, .35); if (e){ g.fillStyle = '#fff'; g.fillRect(w - mx - 1, lerp((yA + yB + th) / 2, yA - 9, e), 2, (yB + th - yA + 18) * e); }   // 2本の右はしが、同じ所で止まる
      const day = clamp((t + .3) / 3.7) * 365; say(num, com(cum[min(364, floor(day))] || 0)); show(cnt, 1 - sm(3.75, 4.1, t));
      const on = t >= 4; h3.forEach((n, i) => ink(n, i ? GOLD : PALE, pr(t, i ? 5 : 4.15, .5), on)); ink(a, GOLD, sm(4.9, 5.2, t), on); ink(b, PALE, sm(7, 7.3, t), on);
    };
  }) };
