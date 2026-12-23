/* ---------- 3. 砂丘（2D・切り絵の断面） ---------- 砂の量は増えも減りもしない。積もった順に色を変えて、縞が残る様子も計算する */
items.push({ name:'砂丘：ためて崩れて、前へ進む', en:'Marching Dune', h:400, wide:true, tags:['2D', '切り絵', 'なだれ', '断面'],
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, dx = nar ? 1 : 1.5, N = Math.ceil(w / dx) + 330, HH = nar ? 74 : 158, base = h * (nar ? .88 : .86), WL = nar ? 190 : 500, V = nar ? 1.6 : 5, tc = Math.tan(34 * PI / 180), tr = Math.tan(30 * PI / 180), SLIDE = .8, CX = nar ? .6 : .62;
    const pal = ['#e9b765', '#d9944a', '#f0cc8b', '#c97a3b'].map(c => { const [r, a, b] = hex(c); return 255 << 24 | b << 16 | a << 8 | r; }), hot = '#e2472a';
    // 柱ごとに、下から積んだ層を [上の高さ, 色] で覚える
    const col = [...Array(N)].map(() => ({ h:0, L:[] })), at = (i) => col[mod(i, N)], R = rng(12);
    const add = (c, d, k) => { c.h += d; const l = c.L[c.L.length - 1]; if (l && l[1] === k) l[0] = c.h; else c.L.push([c.h, k]); }, cut = (c, d) => { c.h = Math.max(0, c.h - d); while (c.L.length > 1 && c.L[c.L.length - 2][0] >= c.h) c.L.pop(); if (c.L.length) c.L[c.L.length - 1][0] = c.h; };
    const stoss = (d) => { const u = clamp(1 + d / WL); return HH * (u * u * (3 - 2 * u)) * (.985 + .015 * u); };         // 風上側の、なだらかな坂
    let crest = w * CX / dx, cam = 0, slide = 0, band = 0, idle = 0, falls = 0, lastA = 30; const LEE = HH / tr / dx, WT = [...Array(Math.ceil(LEE))].map((_, k) => k ? Math.pow(1 - k / LEE, 1.25) : 0), WS = WT.reduce((a, b) => a + b); WT.forEach((v, k) => { WT[k] = v / WS; });
    const PB = Math.round((nar ? 26 : 66) / dx), i0 = -30, seen = { hi:0 }; const init = (i) => { const c = at(i), d = (i - crest) * dx; c.h = 0; c.L = []; const H = d <= 0 ? stoss(d) : Math.max(0, HH - d * tr); if (H > .3){ const n = Math.floor(H / 200); for (let y = 0; y < H; y += 1.5){ const s = Math.floor(((i * dx) + (y) / tr) / (nar ? 11 : 23) + 400 + .5 * noise(i * .02, y * .03)); add(c, Math.min(1.5, H - y), mod(s, 2) + (mod(s, 14) > 11 ? 2 : 0)); } } };
    for (let i = i0; i < i0 + N; i++) init(i); let left = i0;
    const grains = [], runs = [], flow = new Float32Array(N); let acc = 0;
    const H = (x) => { const i = Math.floor(x / dx), f = x / dx - i; return lerp(at(i).h, at(i + 1).h, f); };
     const leeAngle = () => { let best = 0; for (let k = 0; k < (nar ? 24 : 60); k += 3){ const a = crest * dx + k + 2; best = Math.max(best, (H(a) - H(a + PB * dx)) / PB / dx); } return Math.atan(best) * 180 / PI; };
    S.sim = (dt, t) => {
      const c0 = Math.round(crest); let out = 0;
      // 風：風上の坂を少しずつけずる（坂の急な所ほどよくけずれる）
      for (let i = left + 2; i <= c0; i++){ const c = at(i), s = Math.max(0, c.h - at(i - 1).h) / dx, want = c.h - stoss((i - crest) * dx), d = Math.min(c.h, Math.max(0, V * s * dt + clamp(want, -3, 4) * (nar ? .4 : .7) * dt)); if (d > 0){ cut(c, d); out += d; } }
      // 頂を越えた砂は、風の陰で落ち、頂のすぐ先に厚くたまる
      for (let k = 1; k < LEE; k++) add(at(c0 + k), out * WT[k], band);
      let top = c0 - 20; for (let i = c0 - 20; i < c0 + 30; i++) if (at(i).h > HH * .975) top = i; crest = damp(crest, top, 8, dt);
      // 34度を越えたら崩れはじめ、30度の坂になるまで流れつづける
      for (let i = 0; i < N; i++) flow[i] *= Math.exp(-(slide > 0 ? 9 : 16) * dt); const steep = Math.tan(leeAngle() * PI / 180);          // 分度器と同じ測り方で、崩れはじめを決める
      if (slide <= 0 && steep > tc && idle > .3){ slide = SLIDE; falls++; band = falls % 7 === 0 ? 2 : falls % 2; idle = 0; }
      if (slide > 0){ slide -= dt; const a0 = c0 - 14, a1 = Math.round(c0 + LEE * 1.7), k = 1 - Math.exp(-dt / .16); let A = 0; for (let i = a0; i < a1; i++) A += at(i).h * dx;
        const brink = a0 + (A - HH * HH / 2 / tr) / HH / dx, front = c0 + LEE * 1.25 * Math.min(1, (SLIDE - slide) / .6); let carry = 0;       // 同じ量のまま、30度のまっすぐな坂へ。先頭は .6秒 で下まで走る
        for (let i = a0; i < a1; i++){ const c = at(i), d = c.h - clamp(HH - (i - brink) * tr * dx, 0, HH); if (i < front){ if (d > 0){ cut(c, d * k); carry += d * k; } else { const m = Math.min(carry, -d * k); add(c, m, band); carry -= m; } } else if (carry > 0){ const m = carry * .16; add(c, m, band); carry -= m; } const q = mod(i, N); flow[q] = Math.max(flow[q], clamp(carry * (nar ? .5 : .22))); }
        if (slide > .35) for (let q = 0; q < (nar ? 2 : 5); q++) runs.push({ x:crest * dx + 4 + R() * 26, v:30 + R() * 40, r:(nar ? .8 : 1.1) + R() * 1.4, y:0, vy:0 }); if (slide <= 0){ idle = 0; runs.length = 0; } }
      else { idle += dt; for (let i = c0 - 2; i < c0 + LEE * 1.6; i++){ const a = at(i), b = at(i + 1), e = a.h - b.h - tc * 1.1 * dx; if (e > 0){ cut(a, e * .4); add(b, e * .4, band); } } }
      for (let i = runs.length; i--;){ const p = runs[i]; p.v += (nar ? 120 : 240) * dt * (slide > 0 && H(p.x) - H(p.x + 6) > 2 ? 1 : -4); p.x += Math.max(0, p.v) * dt; p.vy -= 500 * dt; p.y += p.vy * dt; if (p.y < 0){ p.y = 0; p.vy = R() < .3 ? 30 + R() * 50 : 0; } if (p.v <= 0) runs.splice(i, 1); }
      // 跳ねる砂：低く飛んで、落ちた所でまた跳ねる
      acc += dt * (nar ? 55 : 150); while (acc > 1){ acc--; const x = crest * dx - WL * Math.pow(R(), .8) * 1.15; grains.push({ x, y:H(x) + 1, vx:(nar ? 34 : 70) + R() * 60, vy:(nar ? 18 : 34) + R() * (nar ? 26 : 55), n:0, s:.7 + R() * .9 }); }
      for (let i = grains.length; i--;){ const p = grains[i], lee = p.x > crest * dx; p.vx = damp(p.vx, lee ? 14 : nar ? 90 : 190, lee ? 2.6 : 1.4, dt); p.vy -= (nar ? 120 : 230) * dt; p.x += p.vx * dt; p.y += p.vy * dt; const s = H(p.x); if (p.y <= s){ if (lee || p.n > 5 || R() < .2) grains.splice(i, 1); else { p.y = s + .5; p.vy = (nar ? 18 : 34) + R() * (nar ? 26 : 55); p.vx *= .6; p.n++; } } }
      cam = damp(cam, crest * dx - w * CX, 1.6, dt); const L0 = Math.floor(cam / dx) - 30; while (left < L0){ const c = at(left); c.h = 0; c.L = []; left++; }
      lastA = slide > 0 ? damp(lastA, Math.min(lastA, leeAngle()), 7, dt) : damp(lastA, leeAngle(), 16, dt);
    };
    // 砂の断面は、小さな絵に1点ずつ書いてから貼る
    const bw = Math.min(N, Math.ceil(w / dx) + 66), bh = Math.ceil((HH + 30) * (nar ? 2 : 1.5)), sc = nar ? 2 : 1.5, buf = document.createElement('canvas'); buf.width = bw; buf.height = bh; const bg = buf.getContext('2d'), img = bg.createImageData(bw, bh), px = new Uint32Array(img.data.buffer);
    let bl = 0, bk = -1; const bake = (t) => { const key = Math.floor(t * 30); if (key === bk) return; bk = key; bl = left; px.fill(0);          // 断面の書き直しは1秒30回
      for (let k = 0; k < bw; k++){ const c = at(left + k); let y0 = 0; for (const [t, q] of c.L){ const y1 = Math.min(bh, Math.round(t * sc)); for (let y = y0; y < y1; y++) px[(bh - 1 - y) * bw + k] = pal[q]; y0 = y1; } } bg.putImageData(img, 0, 0); };
    const back = sprite(w, h, dpr, (c) => { c.fillStyle = '#2f5673'; c.fillRect(0, 0, w, h); const r = rng(5); c.fillStyle = '#f3e3c4'; c.beginPath(); c.arc(w * (nar ? .16 : .15), h * (nar ? .56 : .24), nar ? 15 : 30, 0, TAU); c.fill();
      const ridge = (y, a, col, s, f) => { c.save(); c.shadowColor = 'rgba(8,22,38,.45)'; c.shadowBlur = 9; c.shadowOffsetY = -2; c.fillStyle = col; c.beginPath(); c.moveTo(-20, h + 20); for (let x = -20; x <= w + 20; x += 3){ const u = mod(x / w * f + s, 1); c.lineTo(x, y - a * (u < .7 ? Math.pow(u / .7, 1.6) : 1 - sm(0, 1, (u - .7) / .3))); } c.lineTo(w + 20, h + 20); c.fill(); c.restore(); }; const b = base;
      ridge(b - h * .1, h * .15, '#456f88', .1, 1.9); ridge(b - h * .035, h * .12, '#6b8b93', .55, 1.5); for (let i = 0; i < 1500; i++){ c.fillStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,10,30,.05)'; c.fillRect(r() * w, r() * h, 2 + r() * 5, 1); } });
    const TW = w * (nar ? 1.35 : 1.02), tree = (x, a) => { const s = nar ? .5 : 1; g.save(); g.translate(x, base); g.scale(s, s); g.globalAlpha = a; g.strokeStyle = '#15202b'; g.lineCap = 'round'; for (const [ww, ...p] of [[8, 0, 14, -3, -30, 2, -62], [5, 2, -60, 6, -84, 22, -108], [4.5, -1, -46, -14, -66, -30, -78], [3, -14, -64, -18, -84, -12, -98], [3, 10, -88, 8, -104, 0, -122], [2.4, 14, -97, 28, -100, 38, -94]]){ g.lineWidth = ww; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(...p.slice(2)); g.stroke(); } g.restore(); };
    const mg = w < 300 ? { x:w - 74, y:130, r:64, z:2.6 } : nar ? { x:w - 82, y:120, r:72, z:2.6 } : { x:w - 128, y:122, r:104, z:2.6 };
    const scene = () => { const o = -cam, trees = []; for (let k = Math.floor((cam - w * .2) / TW); k <= Math.ceil((cam + w * 1.2) / TW); k++) trees.push(k * TW + w * .93 - (nar ? 0 : 20)); trees.forEach(x => tree(x + o, 1));
      g.imageSmoothingEnabled = true; g.drawImage(buf, bl * dx + o, base - bh / sc, bw * dx, bh / sc); trees.forEach(x => tree(x + o, .2));
      g.fillStyle = '#8d4f2b'; g.fillRect(-900, base - .5, w + 1800, h); g.fillStyle = '#74401f'; for (const y of [.35, .72]) g.fillRect(-900, base + (h - base) * y, w + 1800, 3);
      // 坂の上のふち
      g.lineJoin = 'round'; g.strokeStyle = '#fbe8bd'; g.lineWidth = 1.6; g.beginPath(); for (let i = left + 3; i < left + N - 3; i += 2) if (at(i).h > .6) g.lineTo(i * dx + o, base - at(i).h); g.stroke();
      g.strokeStyle = hot; g.lineWidth = nar ? 3 : 5; g.lineCap = 'round'; for (const [lo, hi, al] of [[.06, .3, .35], [.3, 9, 1]]){ g.globalAlpha = al; g.beginPath(); let on = false; for (let i = Math.round(crest) - 6; i < crest + LEE * 1.6; i += 2){ const f = flow[mod(i, N)]; if (f < lo || f >= hi){ on = false; continue; } if (!on) g.moveTo(i * dx + o, base - at(i).h + 1); g.lineTo((i + 2) * dx + o, base - at(i + 2).h + 1); on = true; } g.stroke(); } g.globalAlpha = 1;
      g.fillStyle = hot; g.beginPath(); for (const p of runs){ const y = base - H(p.x) - p.y - 2; g.moveTo(p.x + o + p.r, y); g.arc(p.x + o, y, p.r, 0, TAU); } g.fill();
      g.strokeStyle = '#ffe9b8'; g.lineWidth = 1.1; g.beginPath(); for (const p of grains){ g.moveTo(p.x + o, base - p.y); g.lineTo(p.x + o - p.vx * .035, base - p.y + p.vy * .035); } g.stroke(); };
    S.frame = (dt, t) => { bake(t); g.drawImage(back, 0, 0, w, h);
      // 風：左から右へ流れる3本の線
      { const X = nar ? 14 : w * .27, Y = nar ? 92 : h * .24, W = nar ? 70 : 150; g.strokeStyle = g.fillStyle = '#cfe0e2'; g.lineCap = 'round'; g.lineWidth = nar ? 1.6 : 2.2; for (let i = 0; i < 3; i++){ const u = mod(t * .55 + i * .37, 1), a = Math.sin(PI * u), x = X + W * u * .75; g.globalAlpha = a * .9; g.beginPath(); g.moveTo(x, Y + i * 11); g.lineTo(x + W * .28, Y + i * 11); g.lineTo(x + W * .28 - 6, Y + i * 11 - 4); g.moveTo(x + W * .28, Y + i * 11); g.lineTo(x + W * .28 - 6, Y + i * 11 + 4); g.stroke(); } g.globalAlpha = 1; g.font = `700 ${nar ? 13 : 15}px ${FONT}`; g.textBaseline = 'middle'; g.fillText('風', X, Y - 17); }
      scene();
      const sx = crest * dx - cam, sy = base - at(Math.round(crest)).h, fx = sx + (nar ? 15 : 24), fy = sy + (nar ? 8 : 14), { x, y, r, z } = mg, rr = r / z, a = Math.atan2(y - fy, x - fx), d = Math.hypot(x - fx, y - fy), of = Math.acos(clamp((rr - r) / d, -1, 1));
      g.strokeStyle = 'rgba(255,240,210,.8)'; g.lineWidth = 1.2; g.beginPath(); for (const s of [-1, 1]){ g.moveTo(fx + rr * Math.cos(a + s * of), fy + rr * Math.sin(a + s * of)); g.lineTo(x + r * Math.cos(a + s * of), y + r * Math.sin(a + s * of)); } g.moveTo(fx + rr, fy); g.arc(fx, fy, rr, 0, TAU); g.stroke();
      g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#6e93a3'; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.save(); g.translate(x, y); g.scale(z, z); g.translate(-fx, -fy); scene(); g.restore();
      // 坂の角度を分度器で見る
      const qx = x - r * .55, qy = y - r * .42, A = lastA * PI / 180, act = slide > 0; g.strokeStyle = '#132434'; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + r * 1.5, qy); g.stroke(); g.setLineDash([]); g.lineWidth = 2.5; g.strokeStyle = act ? hot : '#132434'; g.beginPath(); g.moveTo(qx, qy); g.lineTo(qx + Math.cos(A) * r * 1.25, qy + Math.sin(A) * r * 1.25); g.moveTo(qx + r * .5, qy); g.arc(qx, qy, r * .5, 0, A); g.stroke();
      g.font = `900 ${nar ? 17 : 22}px ${FONT}`; g.textBaseline = 'middle'; const tt = lastA.toFixed(0) + '°', W = g.measureText(tt).width; g.fillStyle = act ? hot : '#132434'; g.fillText(tt, x + r * .3 - W / 2, qy - r * .2); g.restore(); g.strokeStyle = '#fbe8bd'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
      const s = slide > 0 ? '越えた砂が、どっと崩れる' : '風が、頂の先に砂をためる'; g.font = `900 ${nar ? 15 : 20}px ${FONT}`; g.fillStyle = '#fff3d8'; if (nar){ g.fillText(s.slice(0, s.indexOf('、') + 1), 14, 26); g.fillText(s.slice(s.indexOf('、') + 1), 14, 48); } else g.fillText(s, 24, 32); };
  }, { label:'風が砂丘の頂の先に砂をため、斜面が34度を越えると朱色の砂がなだれ落ち、砂丘全体が右へ進む切り絵ふうの断面図', still:el.clientWidth < 600 ? 2.4 : 2, cls:'mx-c-weather-dune' }) });

