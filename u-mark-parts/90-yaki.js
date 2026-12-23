/* ---------- 燻製小屋の焼き印：1秒・3秒・6秒 ---------- 同じ形の鉄を同時に押し、離す時だけを変える。焦げの濃さとにじみは、しるしのふちからの距離で決まる */
IT.yaki = { name:'燻製小屋の焼き印：押す秒数で、しるしの濃さとにじみが変わる', en:'Branded for Three Seconds', h:540, wide:true, tags:['しるし', '焼き印', '木目', '時間'],
  init:(el) => mark(el, 'yaki', 8.6, `
    <p class="tm"><b></b><span>うすい</span></p><p class="tm"><b></b><span>ちょうどいい</span></p><p class="tm"><b></b><span>つぶれた</span></p>
    <h3 class="bg">三秒で、魚になる。</h3><p class="sb"><b>燻製小屋けむりだな</b><br>木箱の焼き印は、一つずつ手で。</p>`, (S) => {
    const { w, h, nar, $, $$, dpr } = S, k = nar ? min(w / 3 / 104, 250 / 300) : 1.04, TOP = nar ? 26 : 20, FX = nar ? [w / 6, w / 2, w * 5 / 6] : [w * .19, w * .5, w * .81], SEC = [1, 3, 6], T0 = 1.1, q = min(dpr, 2) * k, PAD = 26, W = ceil((100 + PAD * 2) * q), H = ceil((300 + PAD * 2) * q);
    /* しるし。高さ300：つり輪、尾、体。体に煙の形のすき間が3本（幅9） */
    const smoke = [34, 50, 66].map((x, i) => `M${x} ${[104, 92, 104][i]} c-9 20 9 34 0 54 s9 34 0 ${[52, 60, 52][i]}`), BODY = 'M50 62 C60 78 92 128 92 190 C92 236 70 272 50 292 C30 272 8 236 8 190 C8 128 40 78 50 62Z', TAIL = 'M50 84 C44 62 26 44 14 32 C28 28 42 32 50 42 C58 32 72 28 86 32 C74 44 56 62 50 84Z';
    const fish = (g, c) => { g.fillStyle = g.strokeStyle = c; g.fill(new Path2D(BODY)); g.fill(new Path2D(TAIL)); g.lineWidth = 7.5; g.beginPath(); g.arc(50, 16, 10.5, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(50, 26); g.lineTo(50, 48); g.stroke(); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 9; for (const d of smoke) g.stroke(new Path2D(d)); g.beginPath(); g.moveTo(22, 236); g.quadraticCurveTo(50, 252, 78, 236); g.stroke(); g.beginPath(); g.arc(61, 262, 5, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; };
    const mask = sheet(W, H, 1, (g) => { g.scale(q, q); g.translate(PAD, PAD); fish(g, '#000'); }), al = mask.getContext('2d').getImageData(0, 0, W, H).data, N = W * H;
    const dist = (inside) => { const D = new Float32Array(N), s = (i, j, c) => { if (D[j] + c < D[i]) D[i] = D[j] + c; }; for (let i = 0; i < N; i++) D[i] = (al[i * 4 + 3] > 127) === inside ? 1e4 : 0;
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++){ const i = y * W + x; s(i, i - 1, 1); s(i, i - W, 1); s(i, i - W - 1, 1.41); s(i, i - W + 1, 1.41); }
      for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--){ const i = y * W + x; s(i, i + 1, 1); s(i, i + W, 1); s(i, i + W + 1, 1.41); s(i, i + W - 1, 1.41); } return D; }, OUT = dist(false), INN = dist(true);
    /* 杉板：木目は横に長いので、横だけ粗く計算して引きのばす */
    const PL = nar ? 5 : 4, ph = h / PL, wood = sheet(w, h, dpr, (g) => { const st = 3, nx = ceil(w / st), ny = ceil(h * 1.5), im = new ImageData(nx, ny), D = im.data;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++){ const x = i * st, y = j / 1.5, p = floor(y / ph), Y = y - p * ph, cy = ph * [.42, 1.15, .3, .75, .5][p % 5], cx = w * [.25, .7, .55, .1, .8][p % 5], R = hypot(Y - cy, (x - cx) * .05) * .115 + 1.5 * noise(x * .004, y * .012, p * 7) + .35 * noise(x * .016, y * .05, p + 30), f = mod(R, 1), late = f * f * f * .85, fib = noise(x * .02, y * 1.5, 5) - .5, bl = noise(x * .006, y * .02, 90 + p) - .5, v = late * .72 + fib * .30 + bl * .28 + [0, .10, -.05, .07, -.02][p % 5], o = (j * nx + i) * 4; D[o] = 226 - v * 74; D[o + 1] = 180 - v * 92; D[o + 2] = 122 - v * 84; D[o + 3] = 255; }
      const c = document.createElement('canvas'); c.width = nx; c.height = ny; c.getContext('2d').putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h);
      for (let p = 1; p < PL; p++){ g.fillStyle = 'rgba(58,28,8,.75)'; g.fillRect(0, p * ph - 1, w, 2); g.fillStyle = 'rgba(255,232,190,.35)'; g.fillRect(0, p * ph + 1, w, 1.2); g.fillStyle = 'rgba(80,42,14,.12)'; g.fillRect(0, p * ph - 6, w, 5); } });
    /* 焦げ。中は時間で濃くなり、外は時間の分だけにじむ */
    const burn = SEC.map((sec, n) => sheet(W, H, 1, (g) => { const im = g.createImageData(W, H), D = im.data, core = [.60, .93, 1][n], sp = [.55, 1.25, 6][n] * q, halo = [2, 5, 9][n] * q;
      for (let i = 0; i < N; i++){ const u = (i % W) / q, v = floor(i / W) / q, gr = noise(u * .03, v * .75, n * 9 + 2), pt = noise(u * .035, v * .03, n * 5 + 40), o = i * 4; let a, b;
        if (OUT[i] < .5){ const ed = exp(-INN[i] / (2.6 * q)); a = n ? core * (1 - .10 * gr) + ed * .06 : core * (.55 + .55 * gr) * (.62 + .7 * pt) + ed * .20; b = [0, .72 + .28 * ed - .22 * gr, .95 - .12 * gr][n]; }
        else { const d = OUT[i] * (.75 + .6 * gr); a = max(core * exp(-pow(d / sp, 2) * .7), [.12, .34, .62][n] * (exp(-d / halo) - .056)); b = n === 2 ? .85 * exp(-pow(d / sp, 2)) : .3 * exp(-d / sp); }
        D[o] = lerp(112, 26, b); D[o + 1] = lerp(56, 13, b); D[o + 2] = lerp(20, 7, b); D[o + 3] = 255 * clamp(a); } g.putImageData(im, 0, 0); }));
    /* 焼けた鉄。形そのものの枠なので、裏から見ても同じ形 */
    const iron = sheet(W, H, 1, (g) => { g.drawImage(mask, 0, 0); g.globalCompositeOperation = 'source-in'; const l = g.createLinearGradient(0, 0, W, H); l.addColorStop(0, '#ff8a2e'); l.addColorStop(.45, '#f0481a'); l.addColorStop(1, '#a81c0c'); g.fillStyle = l; g.fillRect(0, 0, W, H); const im = g.getImageData(0, 0, W, H), D = im.data;
      for (let i = 0; i < N; i++) if (D[i * 4 + 3]){ const e = exp(-INN[i] / (2.2 * q)), m = noise((i % W) / q * .06, floor(i / W) / q * .06, 3); D[i * 4] = min(255, D[i * 4] + e * 70 - m * 26); D[i * 4 + 1] = min(255, D[i * 4 + 1] + e * 120 - m * 26); D[i * 4 + 2] = min(255, D[i * 4 + 2] + e * 60); } g.putImageData(im, 0, 0); });
    const blurred = (c, b, n) => sheet(W, H, 1, (g) => { g.shadowColor = c; g.shadowBlur = b * q; g.shadowOffsetX = W * 2; for (let i = 0; i < n; i++) g.drawImage(mask, -W * 2, 0); }), shadow = blurred('#2a0d02', 10, 1), glow = blurred('#ff6a1c', 15, 2);
    const puff = sheet(64, 64, 1, (g) => { const l = g.createRadialGradient(32, 32, 2, 32, 32, 31); l.addColorStop(0, 'rgba(250,244,236,.5)'); l.addColorStop(.5, 'rgba(244,236,226,.2)'); l.addColorStop(1, 'rgba(240,232,222,0)'); g.fillStyle = l; g.fillRect(0, 0, 64, 64); });
    const dw = W / q * k, dh = H / q * k, tm = $$('.tm'), num = tm.map(e => e.firstChild), wd = tm.map(e => e.lastChild), LY = TOP + 300 * k + (nar ? 10 : 4), bg = $('.bg');
    S.draw = (t) => { const g = S.g; g.drawImage(wood, 0, 0, w, h);
      FX.forEach((x, n) => { const off = T0 + SEC[n], x0 = x - dw / 2, y0 = TOP - PAD * k, on = t >= T0 && t < off, li = pr(t, off, .55, ease.inCubic), z = t < T0 ? 1 - ease.inCubic(clamp((t - .55) / .55)) : 0, heat = clamp((t - T0) / SEC[n]);
        if (t >= off) g.drawImage(burn[n], x0, y0, dw, dh); else if (on){ g.globalAlpha = .2 * heat + .75 * heat * SEC[n] / 6; g.drawImage(shadow, x0, y0, dw, dh); g.globalAlpha = 1; }
        /* 離したすぐ後は、まだ赤い */
        const em = t >= off ? exp(-(t - off) * 2.6) : 0; if (em > .02){ g.globalCompositeOperation = 'lighter'; g.globalAlpha = em * .55; g.drawImage(iron, x0, y0, dw, dh); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
        if (li < 1){ const up = z + li, sc = 1 + .07 * up + .5 * li, oy = -li * (h * .95) - z * 9, X = x0 - dw * (sc - 1) / 2, Y = y0 - dh * (sc - 1) / 2 + oy; if (up > 0){ g.globalAlpha = .55 * (1 - li); g.drawImage(shadow, x0 + 13 * up * k, y0 + 24 * up * k + oy * .5, dw, dh); } g.globalAlpha = .75 + .15 * sin(t * 5 + n); g.drawImage(glow, X, Y, dw * sc, dh * sc); g.globalAlpha = 1; g.drawImage(iron, X, Y, dw * sc, dh * sc); }
        /* 煙。押している間と、離して少しの間 */
        if (t > T0 && t < off + 2.2) for (let i = 0; i < 9; i++){ const r = mod(t * .55 + i / 9 + n * .3, 1), b = t - r / .55; if (b < T0 || b > off + .4) continue; const s = (34 + 70 * r) * k; g.globalAlpha = .85 * sin(PI * pow(r, .6)); g.drawImage(puff, x + (mod(i * 37, 60) - 30 + 16 * sin(r * 5 + i)) * k - s / 2, TOP + (230 - mod(i * 53, 150) - 170 * r) * k - s / 2, s, s); } g.globalAlpha = 1;
        const s = (t < T0 ? 0 : min(SEC[n], floor(t - T0 + 1e-6))) + '秒'; if (num[n].textContent !== s) num[n].textContent = s; tm[n].style.transform = `translate(${x}px, ${LY}px) translateX(-50%)`; wd[n].style.opacity = pr(t, off + .35, .4); });
      bg.style.opacity = pr(t, 4.5, .7); };
  }, { still:10 }) };
