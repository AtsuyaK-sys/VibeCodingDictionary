/* ---------- 雪山の小屋の刺しゅう：白い布に、白い糸のオコジョ ---------- 色ではなく糸の向きで描く。正面の光では目・鼻・尾の先だけ、横の光で姿が出る */
const OK = [   // [形, 糸の向き（度）, ふくらみ]。400×520 の中に描く。後の物ほど手前
  ['M236 196 C262 192 286 200 296 218 C302 234 302 250 295 257 C287 262 279 256 279 246 C277 234 266 228 250 230 Z', 62, 8],
  ['M126 446 C92 470 50 456 30 410 C14 370 20 330 40 300 L64 313 C50 342 48 372 62 398 C78 428 104 432 128 410 Z', 62, 12],
  ['M166 104 C150 160 132 210 126 270 C119 330 110 380 116 432 C122 474 150 494 190 494 L236 494 C242 470 246 440 241 400 C245 340 251 290 249 240 C247 200 237 165 228 128 Z', 96, 20],
  ['M226 132 C237 165 247 200 249 240 C251 290 245 340 241 400 C244 424 243 440 240 458 C222 440 206 402 205 350 C204 290 216 220 206 142 Z', 28, 14],
  ['M124 428 C130 380 178 358 212 386 C238 410 236 452 214 476 C194 494 150 494 134 472 C126 458 122 444 124 428Z', 150, 18],
  ['M172 480 C200 468 252 473 278 484 C290 491 287 503 272 503 L168 503 C156 499 160 485 172 480Z', 8, 8],
  ['M206 206 C232 206 262 222 272 244 C278 262 281 282 274 291 C266 297 257 291 256 280 C254 264 246 254 230 252 C212 250 200 240 198 226Z', 160, 10],
  ['M214 62 C212 46 220 35 231 36 C242 39 242 54 234 66Z', 100, 7],
  ['M168 122 C148 84 162 46 204 44 C232 43 250 60 262 75 C276 83 288 90 285 100 C282 111 262 117 246 123 C234 130 224 138 212 142 C196 144 178 138 168 122Z', 172, 18],
  ['M212 142 C226 137 234 130 246 123 C262 117 282 111 285 100 C268 104 246 102 230 108 C214 114 204 128 212 142Z', 40, 8],
  ['M165 72 C153 61 154 43 168 39 C183 37 193 49 190 62 C187 75 175 80 165 72Z', 118, 9]];
const OKT = 'M40 300 C44 270 58 246 80 230 C90 238 88 272 64 313 Z', OKB = OK.map(q => q[0]);
IT.okojo = { name:'山小屋の刺しゅうのしるし：白い布に白い糸、光で現れるオコジョ', en:'White Thread on White Cloth', h:540, wide:true, tags:['しるし', '刺しゅう', '光', '素材'],
  init:(el) => mark(el, 'okojo', 6.4, `
    <h3 class="bg"><span>雪の日は、</span><span>光の向きで<wbr>見つかる。</span></h3><p class="sb"><span>冬のオコジョは、<wbr>全身が白い。</span><span>黒いのは、<wbr>尾の先だけ。</span></p>
    <div class="lk"><svg viewBox="0 0 310 510" aria-hidden="true"><g fill="#15181c" stroke="#e9eaeb" stroke-width="0">${OKB.map(d => `<path d="${d}"/>`).join('')}</g><path fill="#15181c" d="${OKT}" transform="translate(5 -13)"/><path d="M204 392 C228 414 226 446 210 468 M212 146 C218 190 212 222 236 250" fill="none" stroke="#e9eaeb" stroke-width="9" stroke-linecap="round"/><circle cx="234" cy="80" r="9" fill="#e9eaeb"/></svg><p><b>しらつき小屋</b>冬の営業は、3月21日まで。</p></div>
    <label>光の向き<input type="range" min="0" max="360" step="1" value="215" aria-label="光の向き（度）"></label>`, (S) => {
    const { w, h, nar, $, dpr } = S, inp = $('input'), k = nar ? min((h - 272) / 515, w / 330) : .885, ox = (w - 310 * k) / 2, oy = nar ? 134 : 6, q = k * min(dpr, 2), W = ceil(330 * q), H = ceil(530 * q);
    /* どの部分かを番号で塗り分ける → ふちからの距離 → 糸の盛り上がり */
    const lab = sheet(W, H, 1, (g) => { g.scale(q, q); [...OKB, OKT].forEach((d, i) => { g.fillStyle = `rgb(${(i + 1) * 18},0,0)`; g.fill(new Path2D(d)); }); }).getContext('2d').getImageData(0, 0, W, H).data;
    const N = W * H, id = new Uint8Array(N), D = new Float32Array(N).fill(99); for (let i = 0; i < N; i++) { const r = lab[i * 4], n = round(r / 18); id[i] = lab[i * 4 + 3] < 24 ? 0 : (abs(r - n * 18) > 2 || lab[i * 4 + 3] < 250) && id[i - 1] ? id[i - 1] : n; }
    const st = (i, j, c) => { D[i] = min(D[i], id[i] === id[j] ? D[j] + c : .5); };
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++){ const i = y * W + x; st(i, i - 1, 1); st(i, i - W, 1); st(i, i - W - 1, 1.414); st(i, i - W + 1, 1.414); }
    for (let y = H - 2; y > 0; y--) for (let x = W - 2; x > 0; x--){ const i = y * W + x; st(i, i + 1, 1); st(i, i + W, 1); st(i, i + W + 1, 1.414); st(i, i + W - 1, 1.414); }
    const hh = new Float32Array(N); for (let i = 0; i < N; i++) if (id[i]){ const R = (id[i] > OK.length ? 9 : OK[id[i] - 1][2]) * q, u = min(1, D[i] / R); hh[i] = sqrt(1 - (1 - u) * (1 - u)) * R * .5; }
    const px = []; for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (id[y * W + x]) px.push(y * W + x);
    const M = px.length, V = new Float32Array(M * 6), blk = new Uint8Array(M), PD = max(3, 2.6 / q);   // V：面の向き3つと、糸の向き3つ
    for (let m = 0; m < M; m++){ const i = px[m], x = (i % W) / q, y = floor(i / W) / q, j = id[i] - 1, b = j >= OK.length, gx = (hh[i + 2] - hh[i - 2]) / 4, gy = (hh[i + 2 * W] - hh[i - 2 * W]) / 4;
      const th = (b ? 118 : OK[j][1]) * PI / 180, c = cos(th), s = sin(th), v = (-s * x + c * y) / PD + noise(x / 90, y / 90, j + 9) * 2, n = floor(v), f = v - n - .5, len = 34 + mod(n * 7, 5), a = mod((c * x + s * y) / len + mod(sin(n * 12.99) * 437.58, 1), 1), e = min(a, 1 - a) * len, dip = e < 1.6 ? (a < .5 ? 1 : -1) * (1 - e / 1.6) * .35 : 0;
      let nx = -gx + -s * f * 1.25 - c * dip, ny = -gy + c * f * 1.25 - s * dip, nz = 1, l = 1 / hypot(nx, ny, nz); V[m * 6] = nx * l; V[m * 6 + 1] = ny * l; V[m * 6 + 2] = nz * l;
      const tz = gx * c + gy * s + dip; l = 1 / hypot(c, s, tz); V[m * 6 + 3] = c * l; V[m * 6 + 4] = s * l; V[m * 6 + 5] = tz * l; blk[m] = b ? 1 : 0; }
    const LUT = new Float32Array(512); for (let i = 0; i < 512; i++) LUT[i] = pow(max(0, 1 - (i / 511) ** 2), 7);
    const img = new ImageData(W, H), pix = new Uint32Array(img.data.buffer), out = sheet(W, H, 1, () => {}), og = out.getContext('2d');
    /* 布：平織りの細かい目 */
    const tile = sheet(4, 4, 1, (g) => { g.fillStyle = 'rgba(40,52,70,.050)'; g.fillRect(0, 0, 2, 1); g.fillRect(2, 2, 2, 1); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 1, 1, 2); g.fillRect(2, 3, 1, 1); g.fillRect(2, 0, 1, 1); }), cloth = sheet(w, h, dpr, (g) => { g.fillStyle = '#e9eaeb'; g.fillRect(0, 0, w, h); g.fillStyle = g.createPattern(tile, 'repeat'); g.fillRect(0, 0, w, h); });
    const TAIL = new Path2D(OKT), shade = sheet(330 * k + 80, 530 * k + 80, 1, (g) => { g.shadowColor = '#33415a'; g.shadowBlur = 9; g.shadowOffsetX = 2000; g.translate(40 - 2000, 40); g.scale(k, k); [...OKB, OKT].forEach(d => g.fill(new Path2D(d))); });
    let man = null, la = -1, lg = -1; inp.oninput = () => { man = +inp.value; S.skip(); }; S.reset = () => { man = null; };
    const light = (A, G) => { const a = A * PI / 180, E = lerp(1.45, .46, G), lx = cos(a) * cos(E), ly = sin(a) * cos(E), lz = sin(E), l = 1 / hypot(lx, ly, lz + 1), hx = lx * l, hy = ly * l, hz = (lz + 1) * l;
      for (let m = 0, p = 0; m < M; m++, p += 6){ const d = max(0, V[p] * lx + V[p + 1] * ly + V[p + 2] * lz), t = abs(V[p + 3] * hx + V[p + 4] * hy + V[p + 5] * hz), s = LUT[t * 511 | 0]; let r, g, b;
        if (blk[m]){ r = 20 + (d * 26 + s * 62) * G; g = r + 2; b = r + 6; } else { const I = (d * .62 + s * .62 - .66) * G, u = I < 0 ? I : I * .55; r = 236 + u * 236; g = 237 + u * 214; b = 238 + u * 176; }
        pix[px[m]] = lab[px[m] * 4 + 3] << 24 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r); }
      og.putImageData(img, 0, 0); };
    S.draw = (t) => { const g = S.g, G = pr(t, .9, 1.5, ease.inOutCubic), A = man ?? lerp(168, 318, ease.inOutSine(clamp((t - 1.6) / 2.9))) - 96 * pr(t, 4.5, 1.7, ease.inOutSine) + (t > 6.4 && !S.rm ? 7 * sin((t - 6.4) * .6) : 0);
      if (abs(A - la) > .35 || abs(G - lg) > .002){ light(A, G); la = A; lg = G; } if (man === null) inp.value = round(A);
      g.drawImage(cloth, 0, 0, w, h); const a = A * PI / 180, cx = w / 2, cy = h / 2, r = w * .55, lin = g.createLinearGradient(cx + cos(a) * r, cy + sin(a) * r, cx - cos(a) * r, cy - sin(a) * r); lin.addColorStop(0, `rgba(255,255,255,${.5 * G})`); lin.addColorStop(.45, 'rgba(235,238,242,0)'); lin.addColorStop(1, `rgba(96,112,140,${.26 * G})`); g.fillStyle = lin; g.fillRect(0, 0, w, h);
      g.globalAlpha = .62 * G; g.drawImage(shade, ox - 40 - cos(a) * 8, oy - 40 - sin(a) * 8); g.globalAlpha = 1; if (G < .3){ g.save(); g.translate(ox, oy); g.scale(k, k); g.fillStyle = '#14161a'; g.fill(TAIL); g.restore(); } g.globalAlpha = min(1, G * 5); g.drawImage(out, ox, oy, W / q * k, H / q * k); g.globalAlpha = 1;
      const dot = (x, y, rx, ry) => { g.fillStyle = '#14171b'; g.beginPath(); g.ellipse(ox + x * k, oy + y * k, rx * k, ry * k, 0, 0, TAU); g.fill(); if (G > 0){ g.fillStyle = `rgba(255,255,255,${.85 * G})`; g.beginPath(); g.arc(ox + (x + cos(a) * rx * .45) * k, oy + (y + sin(a) * ry * .45) * k, 1.7 * k, 0, TAU); g.fill(); } }; dot(234, 80, 7, 7.6); dot(282, 95, 7, 6); };
  }) };
