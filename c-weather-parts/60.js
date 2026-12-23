/* ---------- 入道雲（水彩ふうの絵） ---------- 1粒ずつの雲のかたまりに、寿命と道を持たせて重ねる */
items.push({ name:'入道雲：天井に当たって、横へ広がる', en:'Cumulonimbus', h:430, wide:true, tags:['Canvas 2D', '空', '積み重なる', '広がる'],
  init:(el) => MX.view2(el, (S) => { const { g, w, h, dpr } = S, nar = w < 600, LOOP = 24, R = rng(21);
    const gy = h * .9, top = h * (nar ? .27 : .2), H = gy - top, cx = w * (nar ? .44 : .46), base = gy - H * .1, U = nar ? w * .0021 : 1, Y = (k) => gy - H * k;   // k：0 が地面、1 が天井（約12km）
    // 空・山・田んぼは最初に1回だけ
    const sky = sprite(w, h, dpr, (c) => { const a = c.createLinearGradient(0, 0, 0, gy); a.addColorStop(0, '#2f6fa8'); a.addColorStop(.55, '#7fb2d1'); a.addColorStop(1, '#f1dfc0'); c.fillStyle = a; c.fillRect(0, 0, w, h); const Q = rng(2); for (let i = 0; i < 900; i++){ c.fillStyle = `rgba(${Q() < .5 ? '255,255,255' : '30,70,110'},${.02 * Q()})`; c.beginPath(); c.ellipse(Q() * w, Q() * h, 10 + Q() * 40, 3 + Q() * 9, 0, 0, TAU); c.fill(); } });
    const land = sprite(w, h, dpr, (c) => { for (const [k, col, y, a, f] of [[1, '#7d9db0', -.03, .024, 2.2], [2, '#567c86', -.008, .02, 3.4], [3, '#3c6a52', .012, .014, 6]]){ c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 4; x += 4) c.lineTo(x, gy + h * y - h * a * (1 + noise(x / h * f, k * 7)) ); c.lineTo(w, h); c.fill(); }
      c.fillStyle = '#5d9a4c'; c.fillRect(0, gy + h * .022, w, h); c.strokeStyle = '#8fc065'; c.lineWidth = 2; for (let i = -14; i < 15; i++){ c.beginPath(); c.moveTo(cx + i * w * .025, gy + h * .022); c.lineTo(cx + i * w * .13, h); c.stroke(); } c.strokeStyle = '#3f7a40'; c.lineWidth = 1.5; for (const q of [.034, .055]){ c.beginPath(); c.moveTo(0, gy + h * q); c.lineTo(w, gy + h * q); c.stroke(); }
      c.fillStyle = '#7b4a35'; const hx = w * (nar ? .12 : .16), hy = gy + h * .026; c.fillStyle = '#f3e9d6'; c.fillRect(hx, hy - 9, 22, 9); c.fillStyle = '#8c4a38'; c.beginPath(); c.moveTo(hx - 4, hy - 8); c.lineTo(hx + 11, hy - 18); c.lineTo(hx + 26, hy - 8); c.fill(); });
    // かたまりの絵は2枚組：①かげの色の、やわらかい体 ②左上の日が当たる面だけ。右下へ向かって消えるので、重ねると1つの山に見える
    const tint = (c, a) => `rgba(${hex(c).join()},${a})`, lobes = (seed) => { const Q = rng(seed), a = [[64, 66, 38]], n = 9; for (let i = 0; i < n; i++){ const t = i / n * TAU + Q() * .5, r = 12 + Q() * 11; a.push([64 + Math.cos(t) * (31 + Q() * 7), 66 + Math.sin(t) * (29 + Q() * 7), r]); } return a; };
    const body = ['#7089ab', '#86a0be', '#a9c0d6'].map((col, i) => [0, 1, 2, 3].map((q) => sprite(128, 128, 1, (c) => { for (const [x, y, r] of lobes(i * 9 + q + 1)){ const b = c.createRadialGradient(x, y, r * .55, x, y, r * 1.12); b.addColorStop(0, col); b.addColorStop(1, tint(col, 0)); c.fillStyle = b; c.fillRect(0, 0, 128, 128); } })));
    const light = ['#f7dfbd', '#fff3df', '#ffffff'].map((col, i) => [0, 1, 2, 3].map((q) => sprite(128, 128, 1, (c) => { for (const [x, y, r] of lobes(i * 9 + q + 1).sort((m, n) => (n[0] + n[1]) - (m[0] + m[1]))){ const b = c.createRadialGradient(x - r * .3, y - r * .38, 0, x - r * .12, y - r * .16, r * 1.05); b.addColorStop(0, tint(col, .95)); b.addColorStop(.55, tint(col, .9)); b.addColorStop(.86, tint(col, .3)); b.addColorStop(1, tint(col, 0)); c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = b; c.fillRect(0, 0, 128, 128); c.restore(); } })));
    // かげと日なたを、日の当たり方9段階ぶん先に重ねておく（毎コマ重ねる枚数が半分になる）
    const LV = 8, both = body.map((B, i) => B.map((im, q) => [...Array(LV + 1)].map((_, v) => sprite(128, 128, 1, (c) => { c.drawImage(im, 0, 0, 128, 128); c.globalAlpha = v / LV; c.drawImage(light[i][q], 0, 0, 128, 128); }))));
    const shaft = sprite(200, 80, 1, (c) => { const Q = rng(12), m = c.createLinearGradient(0, 0, 0, 80); m.addColorStop(0, 'rgba(66,90,122,.5)'); m.addColorStop(1, 'rgba(96,126,150,.16)'); c.strokeStyle = m; for (let i = 0; i < 170; i++){ const e = (Q() + Q() + Q()) / 1.5 - 1, x = 112 + e * 78; c.lineWidth = 1 + Q() * 3; c.globalAlpha = .75 * (1 - Math.abs(e)); c.beginPath(); c.moveTo(x, 0); c.lineTo(x - 20, 80); c.stroke(); } });
    // かなとこ：上の面がまっすぐな、1枚のうすい板。端は横すじ（氷の粒）になって、ほつれる。1回だけ作り、あとは横へ引きのばす
    const HW = nar ? Math.min(H, w * .8) : H * 1.22, AL = HW * (nar ? .52 : .72), AR = HW * (nar ? .69 : 1.34), PH = H * .4, q1 = Math.min(1.5, dpr);
    const plate = (seed, wisp) => { const W = Math.round((AL + AR) * q1), Q = Math.round(PH * q1), c = document.createElement('canvas'); c.width = W; c.height = Q; const x = c.getContext('2d'), im = x.createImageData(W, Q), d = im.data;
      for (let i = 0; i < W; i++){ const X = i / q1 - AL, u = X < 0 ? -X / AL : X / AR, xs = X / H, T = .19 + .33 * Math.pow(Math.max(0, 1 - u), .85) + .4 * Math.exp(-Math.pow(Math.abs(X) / (HW * .27), 2)), cc = Math.exp(-Math.pow(X / (HW * .19), 4)), tip = noise(xs * 3 + seed, 1);
        for (let k = 0; k < Q; k++){ const v = k / Q - .05 * u * u, a = noise(xs * 2.2 + seed, v * 34 + xs * .8), b = noise(xs * 6 + seed, v * 90 + xs * 2), st = a * .65 + b * .35; let A = 1 - sm(.5, .99, u + .36 * st + .06 * tip);
          if (wisp) A = sm(.12, .6, st) * sm(.2, .55, u) * (1 - sm(.55, 1, u + .25 * a)) * .8; A *= sm(0, .022, v) * (1 - sm(T * lerp(.78, .15, cc), T * 1.05, v + .045 * st)); if (A <= .004) continue;
          const z = clamp(v / T), sh = clamp(sm(.1, .85, z) * .95 + .2 * st * (.3 + u) + .06 * Math.tanh(X / 40)), o = (k * W + i) * 4; d[o] = lerp(255, 166, sh); d[o + 1] = lerp(255, 178, sh); d[o + 2] = lerp(255, 206, sh); d[o + 3] = 255 * A; } }
      x.putImageData(im, 0, 0); return c; }, anvil = plate(3, false); { const x = anvil.getContext('2d'); x.drawImage(plate(11, true), 0, q1, anvil.width, anvil.height * .9); }
    // かたまりの一生：底で生まれ → 自分の高さまで昇ってふくらむ。天井まで来た物だけが横へ流れる。すべて時刻から直接決めるので、くり返してもずれない
    const K0 = .185, roof = (t) => track([[0, .3], [3, .52], [5, .68], [7, .86], [8.6, 1], [LOOP, 1]], t, ease.inOutSine), girth = (k) => .165 + .05 * sm(.45, .185, k) + .016 * Math.sin(k * 21);
    // まず平らな底の雲を横に広く置き、その真ん中から塔を立てる。塔の頭は、大きいこぶ→小さいこぶの順に重ねる
    const N = nar ? 440 : 540, ps = [...Array(N)].map((_, i) => { const foot = i % 9 === 0, born = foot ? -1.4 + 2.6 * (i / N) : -.8 + 13.8 * Math.pow(i / N, .95), rf = roof(born + 1.6), an = !foot && born > 6.6 && R() < .56, q = an ? 1 : 1 - Math.pow(R(), 1.5) * .8, z = R(), top1 = foot ? K0 + .015 + .05 * R() : clamp(K0 + (rf - K0) * q, K0, .92), up = clamp((top1 - K0) / (rf - K0)), dome = Math.sqrt(Math.max(0, 1 - Math.pow(up, 6))) * .8 + .2, off = (R() + R() - 1) * 1.15;
      return { born, an, foot, h1:top1, x:foot ? (R() * 2 - 1) * .34 : off * girth(top1) * (nar ? .72 : 1) * dome + (an ? 0 : .05 * Math.sin(born * 2.3) * up), out:Math.sign(off) || 1, r:foot ? .05 + .035 * z : (z < .16 ? .115 : z < .5 ? .066 : .034) * (.85 + R() * .35), k:(R() * 4) | 0, dep:R(), over:an && born < 8 && R() < .5, rise:1.9 + R() * .9 }; });
    // 1個の高さと大きさ（天井＝1）。天井より上へは行けない。勢いのある物だけ、少し突き抜けて戻る
    const rise = (p, a) => { const u = a / p.rise, r = p.r * (.55 + .45 * Math.min(1, u) + .16 * Math.min(1, a / 9)), y = lerp(K0 + .02, p.h1, 1 - Math.exp(-u * 2.1)); return p.foot ? [y, r] : [Math.min(y, .985 - r * 1.25) + (p.over ? .075 * Math.sin(Math.PI * clamp((a - p.rise * .75) / 2.8)) : 0), r]; };
    // 天井に届いた物と、届いた時刻。かなとこの広さは、時計ではなく「届いた分」の足し算で決める
    const hits = []; for (const p of ps) if (!p.foot) for (let a = .3; a < 5; a += .04){ const [y, r] = rise(p, a); if (y + r * 1.25 >= .98){ hits.push([p.born + a, r * r, p.x]); break; } } hits.sort((a, b) => a[0] - b[0]); const T0 = hits[0][0], X0 = hits[0][2], HT = hits.reduce((a, q) => a + q[1], 0), spread = (t) => 1 - Math.exp(-4.5 / HT * hits.reduce((a, q) => a + (t > q[0] ? q[1] * (1 - Math.exp((q[0] - t) * 1.2)) : 0), 0));
    const lay = document.createElement('canvas'); lay.width = w * dpr; lay.height = h * dpr; const L = lay.getContext('2d'); L.scale(dpr, dpr); const baseShade = L.createLinearGradient(0, Y(K0 + .15), 0, Y(K0)); baseShade.addColorStop(0, 'rgba(72,92,122,0)'); baseShade.addColorStop(.6, 'rgba(72,92,122,.4)'); baseShade.addColorStop(1, 'rgba(62,80,110,.92)');
    const castShade = L.createLinearGradient(0, Y(.92), 0, Y(.6)); castShade.addColorStop(0, 'rgba(120,145,182,.6)'); castShade.addColorStop(.35, 'rgba(120,145,182,.5)'); castShade.addColorStop(1, 'rgba(120,145,182,0)');
    const st = { t:0, k:-1 }; S.sim = (dt, t) => { st.t = mod(t, LOOP); }; const list = [];
    S.frame = () => { const t = st.t; g.drawImage(sky, 0, 0, w, h);
      const lim = sm(5.5, 8, t) * sm(20.5, 17, t); g.strokeStyle = `rgba(255,255,255,${.75 * lim})`; g.lineWidth = 1.5; g.setLineDash([7, 7]); g.beginPath(); g.moveTo(nar ? 12 : 24, top - 2); g.lineTo(w - 12, top - 2); g.stroke(); g.setLineDash([]);
      const low = K0 - .25 + 1.45 * sm(14.6, 20.4, t) , sun = 1 - .25 * sm(10, 14, t); list.length = 0;
      for (const p of ps){ const a = t - p.born; if (a < 0) continue; const u = a / p.rise, e = 1 - Math.exp(-u * 2.1), [y, r] = rise(p, a); let x = p.x * lerp(.75, 1, e) + p.out * .022 * Math.sin(Math.min(1.6, u) * 1.9), al = Math.min(1, a * 2.2), fl = .95, f = 0;
        if (p.foot) x *= lerp(.55, 1, sm(0, 3, t)); al *= sm(low - .16, low + .1, y); if (al <= .01) continue; list.push([p.an ? 1 + p.dep * .3 : p.foot ? .75 + p.dep * .2 : p.dep * .7 + .3 * sm(.08, .04, p.r), x, y, r, al, fl, f, p.k]); }
      list.sort((m, n) => m[0] - n[0]);
      const band = (y) => y < .45 ? 0 : y < .74 ? 1 : 2, put = (im, x, y, r, fl, a) => { const D = r * H * 2.7; L.globalAlpha = a; L.drawImage(im, cx + x * HW - D / 2, Y(y) - D * fl / 2, D, D * fl); };
      // 雨の柱（底から地面まで）
      const rain = sm(10.5, 13.5, t) * sm(17.6, 15.2, t); if (rain > 0){ g.globalAlpha = rain; const y0 = Y(K0 + .05), hh = gy - y0; g.drawImage(shaft, cx - HW * .3, y0, HW * .56, hh); }
      // 底より下は描かない。ふちは、ごくゆるい波の1本の線
      const key = Math.floor(t * 30); if (key !== st.k){ st.k = key;      // 雲はゆっくりなので、描き直しは1秒30回で足りる
      L.globalCompositeOperation = 'source-over'; L.clearRect(0, 0, w, h); L.save(); L.beginPath(); L.moveTo(0, 0); L.lineTo(w, 0); for (let x = w; x >= -12; x -= 12) L.lineTo(x, Y(K0) + 1.6 * Math.sin(x * .05 + 1) + 1.2 * Math.sin(x * .13)); L.clip();
      for (const [, x, y, r, al, fl, f, k] of list){ const b = band(y), side = clamp((x + .2) / .42), up = clamp((y - K0) / .16); put(both[b][k][Math.round(LV * sun * lerp(.35, 1, up) * lerp(1, lerp(.3, .85, Math.min(1, f * 4)), side))], x, y, r, fl, al * (1 - .1 * f)); }
      L.restore(); L.globalAlpha = 1; L.globalCompositeOperation = 'source-atop'; L.fillStyle = baseShade; L.fillRect(0, Y(K0 + .15), w, H * .16);
        // 板のかげが、柱の頭に落ちる
        const cast = sm(.1, .7, spread(t)); if (cast > 0){ L.globalAlpha = cast; L.fillStyle = castShade; L.fillRect(0, Y(.92), w, H * .32); L.globalAlpha = 1; } } g.globalAlpha = 1; g.drawImage(lay, 0, 0, w, h);
      // かなとこを、当たった所から左右へ引きのばす。風下（右）へ長く
      const got = spread(t), wd = lerp(.1, .94, got), pa = sm(0, .16, got) * (1 - sm(20, 23.7, t)); if (pa > 0){ const hs = PH * lerp(.3, 1, sm(0, .6, got)) * lerp(1, .72, sm(15.5, 20.5, t)); g.globalAlpha = pa; g.drawImage(anvil, cx + X0 * HW * (1 - sm(0, .3, got)) - AL * wd, top, (AL + AR) * wd, hs); g.globalAlpha = 1; }
      g.drawImage(land, 0, 0, w, h);
      // 高さのめもり
      g.fillStyle = '#fff'; g.font = `700 ${nar ? 12 : 13}px ${FONT}`; g.textBaseline = 'alphabetic'; g.globalAlpha = lim; g.fillText(nar ? '見えない天井（約12km）' : '見えない天井（高さ 約12km）', nar ? 12 : 24, top - 10); g.globalAlpha = 1;
      const s = t < T0 ? 'かたまりが、次々に昇る' : t < 10.6 ? '天井に当たる' : t < 15.5 ? '横へ広がる' : '下から消えていく'; g.font = `900 ${nar ? 16 : 20}px ${FONT}`; g.fillStyle = '#fff'; g.fillText(s, nar ? 14 : 24, nar ? 30 : 40); }; },
    { still:13.2, cls:'mx-c-weather-cb', label:'夏の空で雲のかたまりが次々に昇り、見えない天井に当たって横へ広がり、やがて下から消えていく入道雲' }) });

