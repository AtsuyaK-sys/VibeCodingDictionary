/* ---------- 雪山の小屋の刺しゅう：白い布に、白い糸のオコジョ ---------- 色ではなく糸の向きで描く。光が糸と平行なら布にまぎれ、直角なら姿が出る */
const OK = [   // [形, 糸の向き（度）, 糸の曲がり]。310×510 の中に描く。後の物ほど手前。糸の向きは90度（たて）の前後40度に収める
  ['M204 166 C234 174 272 192 289 228 C297 246 295 262 287 264 C278 264 275 254 267 244 C254 228 240 224 222 222 L204 200 Z', 106, 0],
  ['M122 462 C84 486 40 464 25 412 C15 372 22 334 44 304 L67 317 C53 346 49 376 61 402 C73 429 96 438 112 420 Z', 66, .004],
  ['M166 104 C155 148 158 190 152 232 C146 286 108 326 98 384 C90 438 112 484 154 496 L214 496 C232 476 234 438 224 404 C216 362 236 318 240 268 C243 222 227 180 226 134 Z', 100, .0016],
  ['M214 132 C226 180 243 222 240 268 C236 318 216 362 224 404 C205 384 196 334 206 282 C214 232 204 190 192 146 Z', 72, -.002],
  ['M104 398 C114 356 158 342 186 370 C210 396 204 440 216 474 C212 492 170 498 140 490 C112 480 96 440 104 398Z', 128, -.004],
  ['M168 484 C202 468 250 474 276 485 C288 492 285 503 270 503 L166 503 C154 499 156 489 168 484Z', 66, 0],
  ['M196 214 C214 203 241 213 257 236 C269 252 275 273 268 285 C262 292 252 288 250 276 C246 260 236 251 222 247 C204 242 191 230 196 214Z', 122, .004],
  ['M213 69 C211 55 218 46 227 47 C237 50 237 60 230 70Z', 96, 0],
  ['M173 121 C156 88 168 55 204 53 C228 53 244 67 254 80 C266 87 276 93 274 102 C271 111 254 116 240 122 C230 128 221 134 211 138 C197 139 182 134 173 121Z', 118, .003],
  ['M211 138 C223 134 230 128 240 122 C254 116 271 111 274 102 C259 105 240 103 226 109 C213 114 204 126 211 138Z', 60, 0],
  ['M171 78 C160 68 161 53 173 49 C186 47 195 58 192 69 C190 80 179 84 171 78Z', 70, 0]];
const OKT = 'M42 308 C43 274 56 244 84 224 C93 240 90 280 68 319 Z', OKB = OK.map(q => q[0]);
IT.okojo = { name:'山小屋の刺しゅうのしるし：白い布に白い糸、光で現れるオコジョ', en:'White Thread on White Cloth', h:540, wide:true, tags:['しるし', '刺しゅう', '光', '素材'],
  init:(el) => mark(el, 'okojo', 6.4, `
    <h3 class="bg"><span>雪の日は、</span><span>光の向きで見つかる。</span></h3><p class="sb"><span>冬のオコジョは、全身が白い。</span><span>尾の先は、冬も黒い。</span></p>
    <div class="lk"><svg viewBox="-12 24 326 496" aria-hidden="true"><g fill="#15181c" stroke="#15181c" stroke-width="28" stroke-linejoin="round">${[...OKB, OKT].map(d => `<path d="${d}"/>`).join('')}</g><g fill="#fff" stroke="#fff" stroke-width="2">${OKB.map(d => `<path d="${d}"/>`).join('')}</g><path fill="#15181c" d="${OKT}"/><path d="M196 214 C214 203 241 213 257 236 C269 252 275 273 268 285" fill="none" stroke="#15181c" stroke-width="13" stroke-linecap="round"/><circle cx="230" cy="86" r="11" fill="#15181c"/><circle cx="270" cy="99" r="12" fill="#15181c"/></svg><p><b>しらつき小屋</b>冬の営業は、3月21日まで。</p></div>
    <label>光の向き<span class="tk"><input type="range" min="0" max="360" step="1" value="196" aria-label="光の向き（度。0が右、90が下、180が左、270が上）"><i aria-hidden="true"><b>右</b><b>下</b><b>左</b><b>上</b><b>右</b></i></span></label>`, (S) => {
    const { w, h, nar, $, dpr } = S, inp = $('input'), k = nar ? min((h - 276) / 500, w / 330) : .885, ox = nar ? (w - 310 * k) / 2 : w * .33, oy = nar ? 132 - 40 * k : -8, q = k * min(dpr, 2), W = ceil(330 * q), H = ceil(530 * q), CL = [226, 229, 233];
    /* どの部分かを、番号で塗り分ける */
    const lab = sheet(W, H, 1, (g) => { g.scale(q, q); [...OKB, OKT].forEach((d, i) => { g.fillStyle = `rgb(${(i + 1) * 18},0,0)`; g.fill(new Path2D(d)); }); }).getContext('2d').getImageData(0, 0, W, H).data;
    const N = W * H, id = new Uint8Array(N); for (let i = 0; i < N; i++) { const r = lab[i * 4], n = round(r / 18); id[i] = lab[i * 4 + 3] < 24 ? 0 : (abs(r - n * 18) > 2 || lab[i * 4 + 3] < 250) && id[i - 1] ? id[i - 1] : n; }
    const hash = (a, b) => mod(sin(a * 12.99 + b * 78.23) * 437.58, 1), at = (x, y) => { const X = round(x * q), Y = round(y * q); return X < 0 || Y < 0 || X >= W || Y >= H ? 0 : id[Y * W + X]; };
    /* 糸：画素ごとに、糸の向き（V0,V1）・糸の丸みの中の位置（V2）・糸のみぞや針の終わりの暗さ（V3）を先に計算する */
    const px = [], V = [], blk = [], PD = max(5, 3.5 / q), CX = 170, CY = 270;
    for (let y0 = 2; y0 < H - 2; y0++) for (let x0 = 2; x0 < W - 2; x0++){ const i = y0 * W + x0; if (!id[i]) continue;
      const x = x0 / q, y = y0 / q, j = id[i] - 1, b = j >= OK.length, th = (b ? 112 : OK[j][1]) * PI / 180, kp = b ? 0 : OK[j][2], c0 = cos(th), s0 = sin(th), X = x - CX, Y = y - CY, uu = c0 * X + s0 * Y, vv = -s0 * X + c0 * Y, ut = j === 1 ? uu - 60 : j === 4 ? uu - 150 : uu, v = (vv - kp * ut * ut / 2) / PD, n = floor(v), f = (v - n - .5) * 2;
      const dt = atan2(kp * ut, 1), a = th + dt + (hash(n, j) - .5) * .06, c = cos(a), s = sin(a), e = 1 + 3.4 * hash(n, j + 40); if (!at(x + c * e, y + s * e) || !at(x - c * e, y - s * e)) continue;   // ふちは、糸ごとに長さをそろえない
      const len = 36, p = mod(uu / len + .26 * hash(n, 7) + .5 * (floor(n / 6) % 2), 1), d = min(p, 1 - p) * len,   /* 6本ずつの束。束の中は針の終わりをそろえ、となりの束とは半分ずらす */
        ed = at(x + c * 2, y + s * 2) !== j + 1 || at(x - c * 2, y - s * 2) !== j + 1;
      px.push(i); V.push(c, s, f, min(1, f * f * f * f * .95 + (d < 1.2 ? .34 : 0) + (ed && !b ? .55 : 0))); blk.push(b ? 1 : 0); }
    const M = px.length, VV = Float32Array.from(V), img = new ImageData(W, H), pix = new Uint32Array(img.data.buffer), out = sheet(W, H, 1, () => {}), og = out.getContext('2d');
    /* 布：平織りの細かい目 */
    const tile = sheet(4, 4, 1, (g) => { g.fillStyle = 'rgba(40,52,70,.050)'; g.fillRect(0, 0, 2, 1); g.fillRect(2, 2, 2, 1); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, 1, 1, 2); g.fillRect(2, 3, 1, 1); g.fillRect(2, 0, 1, 1); }), cloth = sheet(w, h, dpr, (g) => { g.fillStyle = `rgb(${CL})`; g.fillRect(0, 0, w, h); g.fillStyle = g.createPattern(tile, 'repeat'); g.fillRect(0, 0, w, h); });
    const TAIL = new Path2D(OKT), shade = sheet(330 * k + 80, 530 * k + 80, 1, (g) => { g.shadowColor = '#33415a'; g.shadowBlur = 5; g.shadowOffsetX = 2000; g.translate(40 - 2000, 40); g.scale(k, k); [...OKB, OKT].forEach(d => g.fill(new Path2D(d))); });
    let man = null, la = -1, lg = -1, vis = 0; inp.oninput = () => { man = +inp.value; S.skip(); }; S.reset = () => { man = null; };
    /* 明るさ：糸と光の向きが直角に近いほど 1。平行なら 0 で、布と同じ色になる */
    const light = (A, G) => { const ca = cos(A * PI / 180), sa = sin(A * PI / 180); let sum = 0;
      for (let m = 0, p = 0; m < M; m++, p += 4){ const c = VV[p], s = VV[p + 1], f = VV[p + 2], al = c * ca + s * sa, ac = c * sa - s * ca, o = 1 - al * al, L = o * o * o; sum += L; let r, g, b;
        if (blk[m]){ const u = (.25 + L) * G * (1 - VV[p + 3]); r = 19 + 27 * u; g = r + 2; b = r + 6; } else { const D = VV[p + 3], u = G * (L * (30 * (1 - D) + 15 * f * ac - 74 * D) - 5 * D); r = CL[0] + u * 1.08; g = CL[1] + u; b = CL[2] + u * .86; }
        pix[px[m]] = 255 << 24 | (b > 255 ? 255 : b) << 16 | (g > 255 ? 255 : g) << 8 | (r > 255 ? 255 : r); }
      vis = sum / M; og.putImageData(img, 0, 0); };
    /* 光の道すじ：上（まぎれる）→ 左横（見つかる）→ 下（まぎれる）→ 左上に寄せて止まる */
    S.draw = (t) => { const g = S.g, G = pr(t, .9, .8, ease.inOutCubic), A = man ?? lerp(272, 96, ease.inOutSine(clamp((t - 1.5) / 2.8))) + 100 * pr(t, 4.6, 1.6, ease.inOutSine) + (t > 6.4 && !S.rm ? 7 * sin((t - 6.4) * .6) : 0);
      if (abs(A - la) > .35 || abs(G - lg) > .002){ light(A, G); la = A; lg = G; } if (man === null) inp.value = round(A);
      g.drawImage(cloth, 0, 0, w, h); const a = A * PI / 180, cx = w / 2, cy = h / 2, r = w * .55, lin = g.createLinearGradient(cx + cos(a) * r, cy + sin(a) * r, cx - cos(a) * r, cy - sin(a) * r); lin.addColorStop(0, `rgba(255,255,255,${.42 * G})`); lin.addColorStop(.5, 'rgba(235,238,242,0)'); lin.addColorStop(1, `rgba(96,112,140,${.16 * G})`);
      g.globalAlpha = .55 * G * vis; g.drawImage(shade, ox - 40 - cos(a) * 3, oy - 40 - sin(a) * 3); g.globalAlpha = 1; if (G < .3){ g.save(); g.translate(ox, oy); g.scale(k, k); g.fillStyle = '#14161a'; g.fill(TAIL); g.restore(); } g.globalAlpha = min(1, G * 5); g.drawImage(out, ox, oy, W / q * k, H / q * k); g.globalAlpha = 1;
      g.fillStyle = lin; g.fillRect(0, 0, w, h);
      const dot = (x, y, rx, ry) => { g.fillStyle = '#14171b'; g.beginPath(); g.ellipse(ox + x * k, oy + y * k, rx * k, ry * k, 0, 0, TAU); g.fill(); if (G > 0){ g.fillStyle = `rgba(255,255,255,${.85 * G})`; g.beginPath(); g.arc(ox + (x + cos(a) * rx * .45) * k, oy + (y + sin(a) * ry * .45) * k, 1.6 * k, 0, TAU); g.fill(); } }; dot(230, 85, 6.2, 6.8); dot(271, 98, 6.2, 5.4); };
  }) };
