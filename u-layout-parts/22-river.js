/* ---------- 川の地図 ---------- 川を、向きの並び（0〜1の場所ごとの角度）として持つ。角度を上流からそろえていくと、長さの割合を変えずに、まっすぐになる */
IT.river = { name:'曲がった川をまっすぐにのばすと、地図が橋の一覧になる', en:'A River Pulled Straight', h:570, wide:true, tags:['地図と一覧', '縦書き', '距離', '道のり'],
  desc:'山から海へ曲がりくねる川と、九つの橋の地図。「一覧」にすると、川が上流からほどけて1本の横線になり、橋は川に乗ったまま、流れの順に並びます。橋と橋の間の割合は変わらないので、近い橋・遠い橋がそのまま見えます。町歩きや旅の行程、路線、川下りの案内のように、「どこにあるか」と「どの順か」の両方を見せたい画面に。',
  init:(el) => lay(el, 'river', `
    <p class="ttl"><b>九つの橋</b><span class="two"><i>瀬名川の地図。源から海まで、31km。</i><i>流れの順の一覧。<u>間の割合は、地図と同じ。</u></i></span></p>
    ${seg('見せ方', ['地図', '一覧'])}
    <ol>${[['丸太橋', '1.2', '大雨の翌日は、流れている'], ['藤つる橋', '4.0', '一度に渡れるのは、三人まで'], ['水車橋', '7.1', '粉をひく音が、聞こえる'], ['二つ目橋', '9.8', '石を積んだ、丸い穴が二つ'], ['分校前橋', '13.5', '朝七時半は、子どもが先'], ['黒鉄橋', '17.2', '一日に六本、列車が渡る'], ['市場橋', '20.0', '日曜は、橋の上に店が出る'], ['はね橋', '24.4', '帆の高い舟が来ると、開く'], ['潮見大橋', '29.0', 'ここから先は、水がしょっぱい']].map(([n, k, t]) => `<li><b>${n}</b><span>${k}km</span><em>${t}</em></li>`).join('')}</ol>`, (S) => {
    const { g, w, h, nar, dpr } = S, NV = '#1f2b70', YE = '#f4b323', KM = [1.2, 4, 7.1, 9.8, 13.5, 17.2, 20, 24.4, 29], TOT = 31, li = S.$$('li').map(e => ({ e, k:e.children[1], t:e.children[2] })), two = S.$$('.two i');
    const CP = nar ? [[-20, 214], [60, 206], [150, 196], [226, 224], [240, 284], [176, 322], [82, 326], [36, 376], [78, 432], [176, 430], [246, 474], [226, 540], [126, 556], [56, 604], [90, 668], [184, 676], [300, 640]].map(([x, y]) => [x * w / 286, y]) : [[-30, 262], [70, 262], [150, 196], [246, 206], [286, 290], [214, 366], [166, 446], [238, 522], [352, 496], [410, 400], [384, 288], [446, 196], [562, 178], [640, 246], [606, 342], [560, 430], [628, 512], [742, 486], [796, 396], [870, 352], [980, 372]].map(([x, y]) => [x * w / 950, y]);
    // なめらかな線にし、同じ長さごとに点を取り直す
    const N = 420, raw = []; for (let i = 0; i < CP.length - 1; i++){ const a = CP[max(0, i - 1)], b = CP[i], c = CP[i + 1], d = CP[min(CP.length - 1, i + 2)]; for (let j = 0; j < 40; j++){ const t = j / 40, f = (k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); raw.push([f(0), f(1)]); } } raw.push(CP[CP.length - 1]);
    const len = [0]; for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1])); const LL = len[len.length - 1], pt = []; for (let i = 0, j = 0; i <= N; i++){ const s = i / N * LL; while (j < len.length - 2 && len[j + 1] < s) j++; const t = inv(len[j], len[j + 1], s); pt.push([lerp(raw[j][0], raw[j + 1][0], t), lerp(raw[j][1], raw[j + 1][1], t)]); }
    const TH = []; for (let i = 0; i < N; i++){ let a = atan2(pt[i + 1][1] - pt[i][1], pt[i + 1][0] - pt[i][0]); if (i) a = TH[i - 1] + mod(a - TH[i - 1] + PI, TAU) - PI; TH.push(a); }
    const END = nar ? PI / 2 : 0, LEN = nar ? h - 186 - 24 : w - 60, X1 = nar ? 26 : 44, Y1 = nar ? 186 : 218, wid = (s) => (nar ? 3 : 5) + (nar ? 17 : 34) * pow(s, 1.25);
    /* 地図の地：川から離れるほど高い。高さを段に分けて塗る */
    const land = sheet(w, h, 1, (c) => { const Q = 6, cw = ceil(w / Q) + 2, ch = ceil(h / Q) + 2, H = new Float32Array(cw * ch); for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++){ let d = 1e9; for (let k = 0; k < pt.length; k += 5) d = min(d, (pt[k][0] - i * Q) ** 2 + (pt[k][1] - j * Q) ** 2); const u = i * Q / w, v = j * Q / h; H[j * cw + i] = sm(8, nar ? 80 : 120, sqrt(d)) * (.62 - .34 * (nar ? v : u)) + .34 * fbm(i * .055 + 4, j * .055, 0, 3) + .1; }
      const im = c.createImageData(w, h), T = [[207, 201, 234], [194, 187, 227], [179, 171, 218], [162, 153, 207], [144, 134, 194]], L = [.2, .36, .5, .64]; const at2 = (x, y) => { const a = x / Q, b = y / Q, i = a | 0, j = b | 0, u = a - i, v = b - j, o = j * cw + i; return lerp(lerp(H[o], H[o + 1], u), lerp(H[o + cw], H[o + cw + 1], u), v); };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const q = at2(x, y); let n = 0, e = 1; for (const l of L){ const k = clamp((q - l) * 90 + .5); n += k; } const a = floor(min(3.999, n)), f = n - a, o = (y * w + x) * 4; for (let k = 0; k < 3; k++) im.data[o + k] = lerp(T[a][k], T[a + 1][k], f); im.data[o + 3] = 255; } c.putImageData(im, 0, 0);
      // 町と林：橋の近くに家、山に木
      const r = rng(6), near = (x, y) => { let d = 1e9; for (let k = 0; k < pt.length; k += 5) d = min(d, hypot(pt[k][0] - x, pt[k][1] - y)); return d; };
      for (const km of KM){ const [bx, by] = pt[round(km / TOT * N)]; const n = km > 10 ? 15 : 5; for (let i = 0; i < n; i++){ const a = r() * TAU, q = 34 + r() * (nar ? 26 : 46), x = bx + cos(a) * q, y = by + sin(a) * q; if (near(x, y) < 20 + wid(km / TOT) * .6) continue; c.save(); c.translate(x, y); c.rotate((r() - .5) * .5 + TH[round(km / TOT * N)]); c.fillStyle = '#f5f2ff'; const z = nar ? .7 : 1; c.fillRect(-5 * z, -3.5 * z, 10 * z, 7 * z); c.fillStyle = '#8d82c6'; c.fillRect(-5 * z, 0, 10 * z, 3.5 * z); c.restore(); } }
      for (let i = 0; i < w * h / 700; i++){ const x = r() * w, y = r() * h; if (at2(x, y) < .5 || near(x, y) < 40) continue; c.fillStyle = '#7f74b8'; c.beginPath(); c.moveTo(x, y - 7); c.lineTo(x + 3.6, y + 2); c.lineTo(x - 3.6, y + 2); c.fill(); } });
    const plain = '#d3cdec';
    /* 札の置き場所：地図では橋のわき、一覧では橋の下（スマホは右） */
    const OFF = nar ? [[4, 12], [-20, -30], [-60, -8], [-20, 14], [18, -26], [-6, -34], [-62, -30], [24, -10], [-34, -46]] : [[4, 22], [-46, 16], [28, -26], [26, -88], [-56, -78], [-40, -70], [34, -22], [-56, -14], [4, -128]];
    let p = 9, from = 0, K = 0, boat = .02, pts = pt.map(q => [...q]), ang = new Float32Array(N + 1), sc = 1;
    const D = 2.7, DL = .85;
    S.go = (i, q) => { p = 0; from = K; };
    const solve = () => { let x = 0, y = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const kk = (s) => ease.inOutCubic(clamp(K * (1 + DL) - s * DL)), m = ease.inOutSine(K); sc = lerp(1, LEN / LL, m); const st = LL / N * sc;
      for (let i = 0; i <= N; i++){ const a = lerp(TH[min(i, N - 1)], END, kk(i / N)); ang[i] = a; pts[i][0] = x; pts[i][1] = y; x += cos(a) * st; y += sin(a) * st; if (pts[i][0] < x0) x0 = pts[i][0]; if (pts[i][0] > x1) x1 = pts[i][0]; if (pts[i][1] < y0) y0 = pts[i][1]; if (pts[i][1] > y1) y1 = pts[i][1]; }
      // 途中で画面の外へ出ないよう、全体の置き場所を決める
      const mx = K < 1e-4 ? pt[0][0] : 0, tx = lerp(pt[0][0], X1, m), ty = lerp(pt[0][1], Y1, m), dx = K < 1e-4 ? mx : clamp(tx, min(tx, lerp(-60, 0, m) - x0), max(lerp(-60, 0, m) - x0, w + lerp(60, -20, m) - x1)), dy = clamp(ty, lerp(-60, Y1, m) - y0, max(lerp(-60, Y1, m) - y0, h - 24 - y1)); const e = nar ? sm(0, .18, K) : 0, ax = lerp(dx, max(tx, 14 - x0), e), ay = lerp(dy, Y1 - y0, e); for (const q of pts){ q[0] += ax; q[1] += ay; } };
    S.tick = (dt, T) => { p += dt; K = lerp(from, S.cur, clamp(p / D)); if (p > D + 1.2 || !S.cur) boat = min(.985, boat + dt * (S.cur ? .075 : .05)); solve(); };
    solve(); const sr2 = S.$('ol');
    S.say = () => {};
    S.draw = (T) => {
      const m = ease.inOutSine(K), fade = 1 - sm(.12, .5, K); g.fillStyle = plain; g.fillRect(0, 0, w, h); if (fade > 0){ g.globalAlpha = fade; g.drawImage(land, 0, 0, w, h); g.globalAlpha = 1; }
      // 川
      const W = (s) => wid(s) * lerp(1, nar ? .95 : 1.45, m), side = (i, k) => { const a = ang[i], o = W(i / N) / 2 * k; return [pts[i][0] - sin(a) * o, pts[i][1] + cos(a) * o]; };
      g.fillStyle = NV; g.beginPath(); for (let i = 0; i <= N; i += 2) g.lineTo(...side(i, 1)); { const ex = 60 * cos(ang[N]), ey = 60 * sin(ang[N]), a = side(N, 1), b = side(N, -1); g.lineTo(a[0] + ex, a[1] + ey); g.lineTo(b[0] + ex, b[1] + ey); } for (let i = N; i >= 0; i -= 2) g.lineTo(...side(i, -1)); g.closePath(); g.fill(); g.beginPath(); g.arc(pts[0][0], pts[0][1], W(0) / 2, 0, TAU); g.fill();
      // 流れの線
      g.strokeStyle = 'rgba(150,164,240,.75)'; g.lineWidth = 1.3; for (const [o, ph, ds] of [[.42, 0, 34], [-.4, 20, 46], [0, 44, 60]]){ g.setLineDash([ds * .5, ds]); g.lineDashOffset = -T * 26 - ph; g.beginPath(); for (let i = round(N * .22); i <= N; i += 3) g.lineTo(...side(i, o)); g.stroke(); } g.setLineDash([]);
      // 橋
      KM.forEach((km, b) => { const s = km / TOT, i = round(s * N), a = ang[i], L = W(s) + (nar ? 11 : 20), th = nar ? 6 : 9, near = max(0, 1 - abs(boat - s) / .028); g.save(); g.translate(pts[i][0], pts[i][1]); g.rotate(a); g.fillStyle = 'rgba(20,26,80,.35)'; g.fillRect(-th / 2 + 2, -L / 2 + 3, th, L); g.fillStyle = YE; g.fillRect(-th / 2, -L / 2, th, L); g.fillStyle = '#fffdf4'; g.fillRect(-th / 2, -L / 2, th, 4); g.fillRect(-th / 2, L / 2 - 4, th, 4); g.restore();
        const q = li[b], [ox, oy] = OFF[b], x0 = pts[i][0] + ox, y0 = pts[i][1] + oy, x1 = nar ? pts[i][0] + 32 : pts[i][0] - 16, y1 = nar ? pts[i][1] - 12 : pts[i][1] + 82, e = sm(.08, .5, K), k = nar ? 1 : lerp(.7, 1, e); q.e.style.transform = `translate(${lerp(x0, x1, e).toFixed(1)}px, ${min(lerp(y0, y1, e), nar ? 1e4 : h - 146 * k).toFixed(1)}px) scale(${k.toFixed(3)})`; const f = S.cur ? pr(p, D - .5 + b * .09, .45) : 1 - pr(p, 0, .3); q.k.style.opacity = q.t.style.opacity = p > 8 ? S.cur : f; q.e.style.setProperty('--on', near.toFixed(2)); });
      // 舟
      { const i = boat * N, a = floor(i), t = i - a, x = lerp(pts[a][0], pts[min(N, a + 1)][0], t), y = lerp(pts[a][1], pts[min(N, a + 1)][1], t), z = nar ? .72 : lerp(1, 1.3, m); g.save(); g.translate(x, y); g.rotate(ang[a] + .06 * sin(T * 2)); g.scale(z, z); g.fillStyle = '#fffdf4'; g.strokeStyle = NV; g.lineWidth = 1.6; g.beginPath(); g.moveTo(17, 0); g.quadraticCurveTo(5, -9, -13, -6); g.lineTo(-13, 6); g.quadraticCurveTo(5, 9, 17, 0); g.fill(); g.stroke(); g.fillStyle = '#e2573a'; g.beginPath(); g.arc(-3, 0, 3.6, 0, TAU); g.fill(); g.restore(); }
      two.forEach((e, i) => { e.style.opacity = p > 8 ? +(i === S.cur) : i === S.cur ? pr(p, 1.4, .5) : 1 - pr(p, 0, .3); });
    };
  }, { seq:[[2.4, 1]], still:14 }),
};
