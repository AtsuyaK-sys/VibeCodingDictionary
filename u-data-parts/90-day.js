/* ---------- 昼の長さ ---------- 横はば＝その日の昼の長さ。5日ずつ積むと、緯度で形のちがう、つぼになる */
IT.day = { name:'昼の長さのつぼ：北へ行くほど、胴がふくらむ', en:'A Vase Made of Daylight', h:540, wide:true, tags:['時間', '1年', '形くらべ', '本当の数字'],
  init:(el) => data(el, 'day', 8.6, `
    <h3><span class="nb">昼の長さを、</span><span class="nb">一年ぶん積む。</span></h3>
    <p class="${P}-sr">1年の昼の長さを、1月を上、12月を下にして積み重ねた形です。東京の夏至は14時間35分、冬至は9時間45分。赤道に近いシンガポールは1年じゅう約12時間なので、まっすぐな柱に、北のレイキャビクは夏に21時間をこえるので、大きくふくらんだつぼになります。</p>
    <p class="k su"><span>夏至</span><b></b></p><p class="k wi"><span>冬至</span><b></b></p>
    <div class="mo" aria-hidden="true">${[1, 3, 6, 9, 12].map(m => `<span>${m}月</span>`).join('')}</div>
    <p class="ci" aria-hidden="true"></p><p class="no"><span class="nb">北へ行くほど、</span><span class="nb">胴がふくらむ。</span></p>
    <p class="o o0" aria-hidden="true">シンガポール</p><p class="o o1" aria-hidden="true">東京</p>
    <p class="al" aria-hidden="true">この線が、24時間</p>
    <div class="sl"><label for="ID">緯度</label><input type="range" id="ID" min="0" max="66" step="0.1" value="1.3"><output for="ID"></output>
      ${[['シンガポール', 1.3], ['東京', 35.7], ['レイキャビク', 64.1]].map(([n, v]) => `<button type="button" data-v="${v}" style="--x:${v / 66}">${n}</button>`).join('')}</div>`.replaceAll('ID', 'mx-u-data-dy' + (photoId++)), (S) => {
    const { g, w, h, nar, dpr, $, $$ } = S, C = { bg:'#2b1a33', y:'#ffe9a0' }, RAD = PI / 180;
    /* 昼の長さ（時間）。日の出・日の入りは、太陽の上のはしが地平線にかかる時（空気の曲がりを入れて、中心が −0.833度） */
    const dec = (d) => { const n = 9496 + d, m = (357.528 + .9856003 * n) * RAD, l = (280.46 + .9856474 * n + 1.915 * sin(m) + .02 * sin(2 * m)) * RAD; return Math.asin(sin(23.438 * RAD) * sin(l)); };   // d：2026年1月1日を0とした日数
    const D = Array.from({ length:365 }, (_, d) => dec(d)), hrs = (lat, d) => acos(clamp((sin(-.833 * RAD) - sin(lat * RAD) * sin(D[d])) / (cos(lat * RAD) * cos(D[d])), -1, 1)) / PI * 24;
    const N = 73, W = nar ? w - 28 : 600, k = W / 24, y0 = nar ? 113 : 84, rh = nar ? 4.35 : 4.87, y1 = y0 + rh * N, cx = w / 2, row = (d) => y0 + (d / 5) * rh, SU = 171, WI = 355;   // k：1時間の画素。SU：6月21日、WI：12月22日
    S.chk = { '1時間の画素':k, 東京:[hrs(35.66, SU), hrs(35.66, WI)], 東京の幅:[hrs(35.66, SU) * k, hrs(35.66, WI) * k], シンガポール:[hrs(1.3, SU), hrs(1.3, WI)], レイキャビク:[hrs(64.1, SU), hrs(64.1, WI)] };
    const glow = sheet(256, 1, 1, (c) => { const q = c.createLinearGradient(0, 0, 256, 0); [[0, '#a86a35'], [.12, '#e2ac58'], [.34, '#ffe9a0'], [.46, '#fff8dc'], [.62, '#ffe08a'], [.88, '#d3944a'], [1, '#8f5530']].forEach(([a, b]) => q.addColorStop(a, b)); c.fillStyle = q; c.fillRect(0, 0, 256, 1); });
    const back = sheet(w, h, dpr, (c) => { c.fillStyle = C.bg; c.fillRect(0, 0, w, h); const q = c.createRadialGradient(cx, y0 + rh * 34, 20, cx, y0 + rh * 34, W * .62); q.addColorStop(0, 'rgba(255,190,110,.26)'); q.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    const ci = $('.ci'), no = $('.no'), oo = $$('.o'), OL = [1.3, 35.7].map(l => Array.from({ length:N }, (_, i) => hrs(l, i * 5 + 2) * k / 2)); if (!nar){ oo[0].style.left = cx + OL[0][0] + 8 + 'px'; } oo[0].style.top = (nar ? y0 - 18 : y0 - 3) + 'px'; oo[1].style.top = y0 + (nar ? 5 : 1) + 'px'; if (nar) oo[1].style.left = cx + OL[0][2] + 15 + 'px';   // スマホの「東京」は、輪郭の外の空きに置き、細い線で実線とつなぐ
    const sl = $('input'), out = $('output'), su = $('.su'), wi = $('.wi'), mo = $$('.mo span'), bt = $$('button'), city = [['シンガポール', 1.3], ['東京', 35.7], ['レイキャビク', 64.1]];
    const hm = (v) => { const m = round(v * 60); return `${floor(m / 60)}時間${String(m % 60).padStart(2, '0')}分`; };
    const isT = (l) => abs(l - 35.7) < .06, sol = (l) => isT(l) ? [875 / 60, 585 / 60] : [hrs(l, SU), hrs(l, WI)];   // 東京の2日だけは、国立天文台の表の値を出す
    let lat = S.rm ? 64.1 : 1.3, goal = null;
    const label = () => { const c = city.find(q => abs(q[1] - lat) < .06), s = `北緯${lat.toFixed(1)}度`; if (sl.value !== String(+lat.toFixed(1))) sl.value = lat; if (out.textContent === s) return; say(out, s); sl.setAttribute('aria-valuetext', `${c ? c[0] + '、' : ''}${s}。夏至の昼は${hm(sol(lat)[0])}、冬至の昼は${hm(sol(lat)[1])}`); say(ci, c ? c[0] : ''); bt.forEach((b, i) => b.setAttribute('aria-pressed', c === city[i])); };
    sl.oninput = () => { if (S.T < S.end) S.T = S.end; goal = lat = +sl.value; label(); S.redraw(); };
    bt.forEach(b => b.onclick = () => { if (S.T < S.end) S.T = S.end; goal = +b.dataset.v; if (S.rm) lat = goal; label(); S.redraw(); });
    S.reset = () => { lat = 1.3; goal = null; };
    const auto = (t) => t < 4.5 ? lerp(1.3, 35.7, pr(t, 2.6, 1.4, ease.inOutCubic)) : lerp(35.7, 64.1, pr(t, 5.4, 1.6, ease.inOutCubic));
    S.tick = (dt, t) => { if (goal == null) lat = auto(t); else { lat = damp(lat, goal, 5, dt); if (abs(lat - goal) < .05) lat = goal; } label(); };
    [15, 74, 166, 258, 349].forEach((d, i) => { mo[i].style.top = row(d) + 'px'; });
    $('.al').style.top = y1 + 5 + 'px'; if (!nar){ su.style.top = row(SU) + 'px'; wi.style.top = row(WI) + 'px'; }
    S.draw = (t) => {
      g.drawImage(back, 0, 0, w, h); const f = pr(t, -.5, 2.4, ease.inOutQuad) * (N + 8);
      for (let i = 0; i < N; i++){ const j = N - 1 - i, a = clamp((f - j) / 8); if (a <= 0) continue; const L = hrs(lat, i * 5 + 2) * k * ease.outBack(a); g.globalAlpha = min(1, a * 2); g.drawImage(glow, cx - L / 2, y0 + i * rh, L, rh - 1); }   // 下（12月）から積む
      g.globalAlpha = 1; g.fillStyle = '#fff6d6'; g.fillRect(cx - W / 2, y1 + 1, W, 2); g.fillRect(cx - W / 2, y1 - 5, 1.5, 12); g.fillRect(cx + W / 2 - 1.5, y1 - 5, 1.5, 12);
      const o = pr(t, 1.9, .4), a = hrs(lat, SU), b = hrs(lat, WI), [sa, sb] = sol(lat); show(su, o); show(wi, o); mo.forEach(e => show(e, o)); say(su.lastChild, hm(sa)); say(wi.lastChild, hm(sb));
      /* 通ってきた都市の輪郭。つぼの上では濃い線、外では明るい線。シンガポールは破線、東京は実線 */
      const neck = hrs(lat, 2) * k / 2; for (let q = 0; q < 2; q++){ const v = sm([2.5, 37.5][q], [8, 44][q], lat), O = OL[q]; if (v > 0){ g.lineWidth = nar ? 1.2 : 1.6; g.setLineDash(q ? [] : [6, 4]); for (const inn of [1, 0]){ g.globalAlpha = v * (inn ? .8 : .9); g.strokeStyle = inn ? '#5a2c14' : '#ffe9a0'; g.beginPath(); for (const s of [-1, 1]){ let on = false; for (let i = 0; i < N; i++){ const x = cx + s * O[i], y = y0 + (i + .5) * rh; if ((hrs(lat, i * 5 + 2) * k / 2 > O[i]) === !!inn){ on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } else on = false; } } g.stroke(); } g.setLineDash([]); g.globalAlpha = 1; } show(oo[q], q ? v * +(O[0] - neck > (nar ? 20 : 34)) : v); if (q && !nar) oo[1].style.left = cx + (neck + O[0]) / 2 + 'px'; if (q && nar && v){ const y = y0 + 13; g.globalAlpha = v * +(O[0] - neck > 20); g.fillStyle = '#ffe9a0'; g.fillRect(cx + O[2] + 1, y, OL[0][2] + 11 - O[2], 1); g.globalAlpha = 1; } }
      show(ci, o); show(no, goal != null || S.rm ? 1 : pr(t, 5.6, .4));
      if (o && !nar){ g.globalAlpha = o; g.strokeStyle = C.y; g.lineWidth = 1; g.beginPath(); g.moveTo(36, row(SU)); g.lineTo(cx - a * k / 2 - 4, row(SU)); g.moveTo(w - 36, row(WI)); g.lineTo(cx + b * k / 2 + 4, row(WI)); g.stroke(); g.globalAlpha = 1; }
    }; label();
  }) };
