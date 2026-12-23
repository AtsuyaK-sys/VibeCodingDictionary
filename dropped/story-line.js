/* 外した項目「青い1本の線」（流れで伝える）。2026-12-23、3回目の採点（2.8）で3.5に届かず外した。195294a の時のコードをそのまま残す。
   使うには：data/mx-u-story.js の頭の共通道具（story・curve・smooth・say など。横のドラッグ o.drag も、外した時に story() から消したので下に残す）と story-line.css が必要。直し所は _review/mx/u-story.md
   サブ見出し「1つの物が、場面を渡っていく」の manga と nuno の間に入っていた */
/* story() の中にあった、横のドラッグ（S.box.addEventListener('click' の前）
    // 絵の上を横へドラッグしても進む。縦の動きは、ページのスクロールにゆずる
    if (o.drag){ S.cv.style.touchAction = 'pan-y'; S.cv.style.cursor = 'grab'; let g0 = null; S.cv.addEventListener('pointerdown', (e) => { g0 = { x:e.clientX, T:S.T }; S.follow(S.T); try{ S.cv.setPointerCapture(e.pointerId); }catch(_){} S.cv.style.cursor = 'grabbing'; }); S.cv.addEventListener('pointermove', (e) => { if (g0) S.follow(g0.T + (g0.x - e.clientX) * o.drag / S.w); }); const up = () => { g0 = null; S.cv.style.cursor = 'grab'; }; S.cv.addEventListener('pointerup', up); S.cv.addEventListener('pointercancel', up); }
*/
/* ---------- 青い1本の線 ---------- 「つくし」と書いた線が、とぎれずに村と海をこえて、本物のつくしの形になる */
IT.sen = { name:'青い1本の線：書いた「つくし」が、海をこえて、窓辺のつくしになる', en:'One Blue Line', h:540, wide:true, tags:['一筆書き', '手紙', '横に進む', 'ドラッグ'],
  init:(el) => story(el, 'sen', { end:14, poster:14, drag:14, names:[[0, '祖母が「つくし」と書く'], [3, '村のポストと家'], [5.3, '船が切手を運ぶ'], [7.6, '海が荒れて、線がもつれる'], [9.4, '海がしずまり、日がのぼる'], [10.8, '町のビル3棟'], [12.5, '窓辺のコップにつくし']] }, `
    <h3 class="mx-u-story-sr">青い1本の線。祖母の手紙が届くまで</h3>
    <div class="ln"><p>祖母の手紙は、<br>三文字だけ。</p><p>村を出て、</p><p>船に乗って、</p><p>海が荒れて、<br>四日待って、</p><p>海がしずまって、</p><p>町に着いた。</p><p>なかに一本、<br>入っていた。</p></div>
    <input class="mx-u-story-r" type="range" aria-label="手紙の旅を進める">`, (S) => {
    const { w, h, dpr:D, nar, $$ } = S, C = { pap:'#f7f2e4', ink:'#1d4fbf', deep:'#1b3f9c', yel:'#f6cf57', sea:'#a9d2e6', gr:'#c3d69a', dk:'#8fb0cc', red:'#e23c26', suna:'#ecd9a6', ki:'#dcb27c', cream:'#fffaf0' };
    /* 場面は7つ。それぞれのまん中の横位置。となりの場面が見えない間隔で並べる */
    const A = 1650, B = 2800, CC = 3950, DD = 5100, EE = 6250, Z = 7400, KY = nar ? 1.35 : 1, LW = nar ? 6 : 5;
    /* 場面ごとに「画面に入れる範囲」を決めておく：[秒, 左はしの横位置, 入れる幅]。同じ数が続く間は、カメラが止まる */
    const V = nar ? 436 : 780, L = (x) => x - V * (nar ? .5 : .46), VS = nar ? 436 : 950, LS = CC - VS * (nar ? .5 : .47), M = [2.75, 3.35, 5, 5.55, 7.4, 7.95, 9.15, 9.7, 10.55, 11.1, 12.25, 12.85], shots = [[-6, nar ? 436 : 950], [L(A + 20), V], [L(B + 8), V], [LS, VS], [L(DD), V], [L(EE), V], nar ? [Z + 54, 418] : [Z - 110, 950]];
    const SHX = [[0, shots[0][0]]], SHW = [[0, shots[0][1]]]; shots.forEach(([x, v], i) => { if (i) { SHX.push([M[i * 2 - 1], x]); SHW.push([M[i * 2 - 1], v]); } if (i < 6){ SHX.push([M[i * 2], x]); SHW.push([M[i * 2], v]); } });
    const io = ease.inOutSine, VWT = (T) => track(SHW, T, io), cam = (T) => track(SHX, T, io), GY = (T) => track(nar ? [[0, 440], [12.25, 440], [12.85, 486]] : [[0, 428], [2.75, 428], [3.35, 456], [12.25, 456], [12.85, 440]], T, io);
    /* 海の高さ：線と、ぬった海の上のはしを、同じ式で決める（ずれない） */
    const wv = (x) => (9 * sm(A + 520, A + 640, x) + 17 * sm(B + 260, CC - 260, x)) * (1 - sm(CC + 240, DD - 330, x)) * sin(x * .045), sea = (x) => 400 + wv(x);
    /* 1本の線を、点の列にする。go：なめらかに、li：まっすぐ、wd：線の太さ */
    const PT = [], MK = {}; let wd = 2; const last = () => PT[PT.length - 1], add = (p) => PT.push([p[0], p[1], wd]);
    const go = (...p) => { const q = last() ? [last(), ...p] : p; smooth(q.map(a => [a[0], a[1]]), 5).slice(last() ? 1 : 0).forEach(add); }, li = (...p) => { for (const b of p){ const a = last(), n = max(1, ceil(hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let i = 1; i <= n; i++) add([lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]); } }, ring = (x, y, r, a0) => { const n = ceil(TAU * r / 4); for (let i = 0; i <= n; i++) add([x + cos(a0 + i / n * TAU) * r, y + sin(a0 + i / n * TAU) * r]); }, mk = (k) => { MK[k] = PT.length - 1; }, nami = (a, b) => { const n = ceil(abs(b - a) / 8); for (let i = 0; i <= n; i++){ const x = lerp(a, b, i / n); add([x, sea(x)]); } };
    /* 文字：パソコンは横書き、スマホは縦書き。どちらも続け字。文字と文字をつなぐ所は、細くうすい */
    { const Kn = w / 436, s = nar ? min(1.48, 430 / Kn / 484, ((w - 104) / Kn - 34) / 170) : 1.3, X = nar ? 34 : 44, Y = nar ? 400 - 374 / Kn - 34 * s : 118, q = (dx, dy, p) => p.map(([x, y]) => [X + (x + dx) * s, Y + (y + dy) * s]), k2 = nar ? [-165, 170] : [0, 0], k3 = nar ? [-290, 350] : [0, 0];
      wd = 17; go(...q(0, 0, [[6, 66], [58, 40], [122, 34], [170, 62], [168, 116], [112, 156]])); mk('tsu'); wd = 1.8; if (nar) go(...q(0, 0, [[92, 172], [104, 186]])); else go(...q(0, 0, [[126, 178], [186, 150], [236, 60]])); go(...q(...k2, [[282, 22]])); wd = 17; go(...q(...k2, [[252, 58], [216, 92], [250, 124], [286, 166]])); wd = 1.8; if (nar) go(...q(...k3, [[366, 6]])); else go(...q(...k3, [[306, 160], [330, 80]])); go(...q(...k3, [[352, 20]])); wd = 17; go(...q(...k3, [[350, 70], [350, 130], [378, 168], [424, 158], [452, 118]])); mk('shi'); wd = LW; }
    go(nar ? [last()[0] + 60, last()[1] - 50] : [730, 256], nar ? [last()[0] + 200, 430] : [900, 330], [A - 560, 420], [A - 440, 400]);
    /* 村：丸いポストと家 */
    const pt = (c) => (x, y) => [c + x, 400 - y * KY], a = pt(A); mk('mura');
    li(a(-175, 0), a(-175, 28), a(-165, 28), a(-165, 250), a(-181, 250), a(-181, 266)); go(a(-164, 304), a(-100, 334), a(-36, 304), a(-19, 266)); li(a(-19, 250), a(-181, 250), a(-35, 250), a(-35, 219), a(-62, 219), a(-62, 228), a(-138, 228), a(-138, 210), a(-62, 210), a(-62, 219), a(-62, 210), a(-138, 210), a(-138, 219), a(-165, 219), a(-138, 219), a(-138, 210), a(-62, 210), a(-62, 219), a(-35, 219), a(-35, 28), a(-25, 28), a(-175, 28), a(-175, 0), a(-25, 0), a(-25, 28), a(-25, 0)); mk('post');
    li(a(36, 0), a(36, 104), a(14, 104), a(118, 186), a(222, 104), a(14, 104), a(204, 104), a(204, 0), a(172, 0), a(172, 68), a(128, 68), a(128, 0), a(204, 0)); mk('ie'); li([A + 500, 400]); nami(A + 500, B - 172);
    /* 船：船体 → 甲板 → 船室 → 煙突とけむり → へさき → 船べりの線と丸窓4つ → 水ぎわを閉じる */
    { const b = pt(B); li(b(-196, 104), b(-132, 104), b(-132, 172), b(-74, 172), b(-74, 250)); go(b(-96, 268), b(-150, 262), b(-186, 288), b(-160, 322), b(-112, 316), b(-78, 334), b(-36, 318), b(-30, 282), b(-16, 250)); li(b(-74, 250), b(-74, 228), b(-16, 228), b(-16, 250), b(-16, 172), b(92, 172), b(92, 152)); for (const x of [52, -6, -64]) li(b(x + 26, 152), b(x + 26, 124), b(x - 4, 124), b(x - 4, 152), b(x + 26, 152), b(x - 4, 152)); li(b(-132, 152), b(92, 152), b(92, 104), b(-132, 104), b(212, 104)); go(b(204, 84), b(196, 62)); for (const x of [128, 48, -32, -112]){ li([B + x, 400 - 62 * KY]); ring(B + x, 400 - 62 * KY + 13, 13, -PI / 2); } li(b(-187, 62), b(196, 62)); go(b(184, 36), [B + 166, sea(B + 166)]); nami(B + 166, B - 172); nami(B - 172, B + 166); mk('ship'); }
    /* 荒れる海：線がもつれる */
    const w0 = nar ? 110 : 230; nami(B + 166, CC - w0); mk('storm0'); wd = nar ? 7 : 7.5;
    { const n = 1500, x0 = CC - w0, y0 = sea(x0); for (let i = 0; i <= n; i++){ const u = i / n, e = sin(PI * u), k = u * TAU * 9.5; add([x0 + u * w0 * 2 + e * ((nar ? 72 : 150) * sin(k * 1.13 + .3) + (nar ? 34 : 70) * sin(k * 2.31 + 1.7)), lerp(y0, sea(CC + w0), u) - e * (nar ? 1.2 : 1) * (124 + 128 * sin(k * .87 + 4.1) + 50 * sin(k * 1.97))]); } } mk('storm'); wd = LW;
    /* しずかな海：水平線と朝日 */
    const SR = nar ? 168 : 156; nami(CC + w0, DD - SR); for (let i = 0; i <= 90; i++){ const k = PI + PI * i / 90; add([DD + cos(k) * SR, 400 + sin(k) * SR]); } li([DD - SR, 400], [DD + SR, 400]); mk('calm'); li([EE - 206, 400]);
    /* 町：ビル3棟。窓は、線がまわり道をして描く */
    const WN = [], bld = (x, bw, bh, c, rr) => { const y = 400, top = y - bh * KY, q = (y - top - 34) / rr; li([x, y], [x, top], [x + bw, top], [x, top]); for (let j = 0; j < rr; j++){ const Y = top + 22 + j * q, H = min(30, q * .6), xs = [...Array(c)].map((_, i) => x + (i + .5) * bw / c - 11); if (j % 2) xs.reverse(); if (!j) li([x, Y]); for (const X of xs){ const [p, r] = j % 2 ? [X + 22, X] : [X, X + 22]; li([p, Y], [r, Y], [r, Y + H], [p, Y + H], [p, Y], [r, Y]); WN.push([X, Y, 22, H]); } } li([last()[0], y - 8], [x + bw, y - 8], [x + bw, top], [x + bw, y], [x, y], [x + bw, y]); };
    bld(EE - 206, 122, 206, 3, 4); mk('b1'); bld(EE - 64, 116, 330, 3, 6); mk('b2'); bld(EE + 72, 134, 250, 3, 4); mk('b3');
    /* 窓辺 */
    const ZL = nar ? Z + 72 : Z + 14, ZR = nar ? Z + 454 : Z + 640, ZT = nar ? -114 : -34, ZB = nar ? 6 : 34, ZM = (ZL + ZR) / 2; li([ZL, 400], [ZL, ZT], [ZM, ZT], [ZM, ZB], [ZM, ZT], [ZR, ZT], [ZR, ZB], [ZL, ZB], [ZR, ZB], [ZR, 400], [ZL, 400]); mk('mado');
    const bx = Z + (nar ? 326 : 390), by = 398, WY = by - 74, ax = (y) => bx + 43 + 15 * sin((by - y) / 250 * 1.5); li([bx, by], [bx - 10, by - 104], [bx + 96, by - 104], [bx + 86, by], [bx, by], [bx - 7, WY], [bx + 93, WY]); mk('cup');
    const TP = 184, HK = [], hd = 8, HS = 1.3; { /* つくし：くきを下から上へ。節ごとに、上を向いたギザギザの「はかま」。頭は、六角のうろこの列 */
      li([ax(WY) + hd, WY], [ax(by - 12) + hd, by - 12], [ax(by - 12) - hd, by - 12]); const up = (a0, a1) => { const n = ceil(abs(a1 - a0) / 6); for (let i = 1; i <= n; i++){ const y = lerp(a0, a1, i / n); add([ax(y) - hd, y]); } }; let y0 = by - 12;
      for (const y of [300, 236]){ up(y0, y); const X = ax(y), z = [[-hd, 0], [-hd - 10, -34], [-hd, -20], [-hd + 3, -40], [0, -21], [hd - 3, -40], [hd, -20], [hd + 10, -34], [hd, 0], [-hd, 0]].map(([p, q]) => [X + p, y + q]); HK.push(z); li(...z); y0 = y; } up(y0, TP); }
    const hx0 = ax(TP), HD = [[-20, -4], [-25, -30], [-23, -66], [-13, -96], [0, -106], [13, -96], [23, -66], [25, -30], [20, -4]].map(([p, q]) => [hx0 + p * HS, TP + q * HS]), hwd = (y) => { const u = clamp((TP - y) / 106 / HS); return 25 * HS * pow(sin(PI * (.12 + .82 * u)), .55); };
    go(...HD, [hx0 - 20 * HS, TP - 4 * HS]); wd = 3; for (let i = 0; i < 6; i++){ const y = TP - 18 - i * 19, s = i % 2 ? 1 : -1, d = hwd(y) - 1; for (let k = 0; k <= 8; k++) li([hx0 + s * d * (1 - k / 4), y - (k % 2 ? 10 : 0)]); } mk('atama');
    { li([hx0 + 16, TP - 124]); go([hx0 + 29, TP - 88], [hx0 + 32, TP - 40], [hx0 + 26, TP - 5]); wd = LW; li([ax(TP) + hd, TP]); for (let y = TP; y <= WY; y += 6) add([ax(y) + hd, y]); } mk('end');
    const N = PT.length, dist = [0]; for (let i = 1; i < N; i++) dist.push(dist[i - 1] + hypot(PT[i][0] - PT[i - 1][0], PT[i][1] - PT[i - 1][1]));
    /* いつ、線のどこまで描くか。文字・船・もつれは、描き終わってから1秒ほど止まる */
    const d = (k) => dist[MK[k]], KT = [[0, d('tsu')], [1.55, d('shi'), io], [2.75, d('shi')], [3.3, d('mura'), io], [4, d('post'), ease.linear], [4.4, d('ie')], [5, d('ie')], [5.5, dist[PT.findIndex((q, i) => i > MK.ie && q[0] > B - 180)], io], [6.35, d('ship'), ease.linear], [7.4, d('ship')], [7.85, d('storm0'), io], [8.7, d('storm'), ease.linear], [9.15, d('storm')], [9.7, d('calm'), io], [10.5, d('calm')], [10.95, d('b1'), io], [11.55, d('b3'), ease.linear], [12.25, d('b3')], [12.95, d('mado'), io], [13.6, dist[N - 1], io]];
    const idx = (v) => { let i = 0, j = N - 1; while (i < j){ const m = (i + j + 1) >> 1; dist[m] <= v ? i = m : j = m - 1; } return i; }, head = (T) => idx(track(KT, T)), at = (k) => { const v = typeof k === 'string' ? d(k) : k; let a = 0, b = 14; for (let i = 0; i < 18; i++){ const m = (a + b) / 2; track(KT, m) < v - .5 ? a = m : b = m; } return b; };
    const CH = []; for (let i = 0; i < N - 1; i += 30){ const e = min(N - 1, i + 30); let x0 = 1e9, x1 = -1e9; for (let j = i; j <= e; j++){ x0 = min(x0, PT[j][0]); x1 = max(x1, PT[j][0]); } CH.push([i, e, x0, x1]); }
    const poly = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }, seg = (i, j) => PT.slice(i, j);
    /* 色の面：線で形が閉じたあとに、その形の中だけを、いちどにぬる。[閉じる時刻, まん中の横位置, 色, 形] */
    const b = pt(B), box = (g, f, x0, y0, x1, y1) => { const p = f(x0, y0), q = f(x1, y1); g.fillRect(min(p[0], q[0]), min(p[1], q[1]), abs(q[0] - p[0]), abs(q[1] - p[1])); }, SHIPM = seg(MK.ie, MK.ship), WASH = [
      [at('post'), A, C.red, g => { box(g, a, -165, 28, -35, 250); box(g, a, -175, 0, -25, 28); g.beginPath(); curve(g, [a(-181, 250), a(-181, 266), a(-164, 304), a(-100, 334), a(-36, 304), a(-19, 266), a(-19, 250)]); g.closePath(); g.fill(); }], [at('post'), A, C.cream, g => box(g, a, -138, 210, -62, 228)],
      [at('ie'), A, C.cream, g => box(g, a, 36, 0, 204, 104)], [at('ie'), A, C.yel, g => poly(g, [a(14, 104), a(118, 186), a(222, 104)])], [at('ie'), A, C.dk, g => box(g, a, 128, 0, 172, 68)],
      [at('ship'), B, C.cream, g => { box(g, b, -132, 104, 92, 172); g.beginPath(); curve(g, [b(-74, 250), b(-96, 268), b(-150, 262), b(-186, 288), b(-160, 322), b(-112, 316), b(-78, 334), b(-36, 318), b(-30, 282), b(-16, 250)]); g.closePath(); g.fill(); }], [at('ship'), B, C.yel, g => box(g, b, -74, 172, -16, 250)], [at('ship'), B, C.ink, g => box(g, b, -74, 228, -16, 250)], [at('ship'), B, C.dk, g => { for (const x of [52, -6, -64]) box(g, b, x - 4, 124, x + 26, 152); }],
      [at('ship'), B, C.red, g => { const p = [b(-196, 104), b(212, 104), b(204, 84), b(196, 62), b(184, 36)]; for (let x = B + 166; x >= B - 172; x -= 8) p.push([x, sea(x)]); poly(g, p); }], [at('ship'), B, C.cream, g => { for (const x of [128, 48, -32, -112]){ g.beginPath(); g.arc(B + x, 400 - 62 * KY + 13, 13, 0, TAU); g.fill(); } }],
      [at('calm'), DD, C.yel, g => { g.beginPath(); g.arc(DD, 400, SR, PI, TAU); g.fill(); }],
      [at('b1'), EE, C.dk, g => g.fillRect(EE - 206, 400 - 206 * KY, 122, 206 * KY)], [at('b2'), EE, C.yel, g => g.fillRect(EE - 64, 400 - 330 * KY, 116, 330 * KY)], [at('b3'), EE, '#ef9f86', g => g.fillRect(EE + 72, 400 - 250 * KY, 134, 250 * KY)], [at('b3') + .05, EE, C.cream, g => WN.forEach(q => g.fillRect(...q))],
      [at('mado'), Z + 300, '#cfe5ee', g => g.fillRect(ZL, ZT, ZR - ZL, 400 - ZT)], [at('cup'), Z + 300, 'rgba(255,255,255,.62)', g => poly(g, [[bx - 10, by - 104], [bx + 96, by - 104], [bx + 86, by], [bx, by]])], [at('cup') + .05, Z + 300, 'rgba(110,176,208,.5)', g => poly(g, [[bx - 7, WY], [bx + 93, WY], [bx + 86, by], [bx, by]])],
      [at('end'), Z + 300, '#e3dba6', g => { const p = []; for (let y = TP; y <= by - 12; y += 6) p.push([ax(y) - hd, y]); for (let y = by - 12; y >= TP; y -= 6) p.push([ax(y) + hd, y]); poly(g, p); }], [at('end'), Z + 300, '#a9743c', g => HK.forEach(z => poly(g, z))], [at('end'), Z + 300, '#e8b765', g => { g.beginPath(); curve(g, [...HD, HD[0]]); g.closePath(); g.fill(); }]];
    const mixC = (a, b, k) => { const f = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), p = f(a), q = f(b); return `rgb(${p.map((v, i) => round(lerp(v, q[i], k)))})`; }; let kami; S.paint = () => { kami = sheet(w, h, D, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); grain(g, w * D, h * D, .06, 7, 18); }); };
    const SKY = [[0, C.pap], [5, C.pap], [5.5, '#e4f0f0'], [9.15, '#e4f0f0'], [9.6, '#fbe0ad'], [10.55, '#fbe0ad'], [11.1, '#f3efe6'], [12.25, '#f3efe6'], [12.85, C.pap], [15, C.pap]], sky = (T) => { let i = 0; while (i < SKY.length - 2 && T > SKY[i + 1][0]) i++; return mixC(SKY[i][1], SKY[i + 1][1], clamp((T - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]))); };
    const stamp = (g, x, y, a, s = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.fillStyle = '#fffdf6'; g.strokeStyle = 'rgba(90,30,10,.35)'; g.lineWidth = 1; g.beginPath(); const W = 19, H = 23; for (let i = 0; i <= 6; i++) g.lineTo(-W + i * W / 3, -H - (i % 2 ? 2.4 : 0)); for (let i = 0; i <= 8; i++) g.lineTo(W + (i % 2 ? 2.4 : 0), -H + i * H / 4); for (let i = 0; i <= 6; i++) g.lineTo(W - i * W / 3, H + (i % 2 ? 2.4 : 0)); for (let i = 0; i <= 8; i++) g.lineTo(-W - (i % 2 ? 2.4 : 0), H - i * H / 4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = C.red; g.fillRect(-15, -19, 30, 38);
      /* 切手の絵：大小2本のつくし。頭のうろこと、茎のはかま（ギザギザのえり）で、つくしと分かる */
      const tk = (x, y, k) => { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#fffdf6'; g.fillRect(-1.7, -22, 3.4, 22); for (const q of [-5, -14]){ g.beginPath(); g.moveTo(-2, q + 3); g.lineTo(-5, q - 4); g.lineTo(-2, q - 1.4); g.lineTo(0, q - 5); g.lineTo(2, q - 1.4); g.lineTo(5, q - 4); g.lineTo(2, q + 3); g.fill(); } g.beginPath(); g.moveTo(-5.4, -21); g.bezierCurveTo(-7.4, -28, -4, -36, 0, -37); g.bezierCurveTo(4, -36, 7.4, -28, 5.4, -21); g.closePath(); g.fill(); g.strokeStyle = C.red; g.lineWidth = 1.15; g.lineCap = 'butt'; g.beginPath(); for (const q of [-24.5, -28.5, -32.5]){ g.moveTo(-7, q - 1.5); g.lineTo(-3.5, q + 1.2); g.lineTo(0, q - 1.5); g.lineTo(3.5, q + 1.2); g.lineTo(7, q - 1.5); } g.stroke(); g.restore(); };
      tk(-4, 16, .88); tk(7.6, 16, .56); g.fillStyle = '#fffdf6'; g.fillRect(-12, 15, 24, 1.5); g.restore(); };
    const pen = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(.62); g.fillStyle = '#ecd2a0'; poly(g, [[0, 0], [-9, -32], [9, -32]]); g.fillStyle = C.ink; poly(g, [[0, 0], [-3.4, -12], [3.4, -12]]); g.fillStyle = '#173a94'; g.beginPath(); g.moveTo(-9, -31); g.lineTo(-4.5, -35); g.lineTo(0, -31); g.lineTo(4.5, -35); g.lineTo(9, -31); g.lineTo(9, -206); g.lineTo(-9, -206); g.fill(); g.fillStyle = '#4f7fe0'; g.fillRect(-3, -206, 6, 171); g.fillStyle = C.ink; g.fillRect(-9, -212, 18, 7); g.restore(); };   // 青い鉛筆
    /* 切手の場所：場面ごとに休む所を決め、カメラと同じ時刻に次へ飛ぶ。だから、いつも画面の中にいる */
    const tail = PT[MK.shi], EV = [Z + (nar ? 176 : 214), 352], SP = [nar ? [tail[0] + 70, tail[1] - 96] : [tail[0] + 74, tail[1] - 70], a(122, 268), [B + 152, 400 - 104 * KY - 40], [CC, 400 - 128 * KY], [DD, 400 - SR - 58], [EE - 145, 400 - 206 * KY - 42], [EV[0] + 54, EV[1] - 8]], SPX = [], SPY = []; SP.forEach(([x, y], i) => { if (i){ SPX.push([M[i * 2 - 1], x]); SPY.push([M[i * 2 - 1], y]); } if (i < 6){ SPX.push([M[i * 2], x]); SPY.push([M[i * 2], y]); } });
    /* 手紙の中の「つくし」：はじめに書いた字を、同じ形のまま小さくする */
    let ex0 = 1e9, ey0 = 1e9, ex1 = -1e9, ey1 = -1e9; for (let j = 0; j <= MK.shi; j++){ ex0 = min(ex0, PT[j][0]); ex1 = max(ex1, PT[j][0]); ey0 = min(ey0, PT[j][1]); ey1 = max(ey1, PT[j][1]); } const PW = nar ? 104 : 172, PH = nar ? 176 : 118, ES = min((PW - 34) / (ex1 - ex0), (PH - 34) / (ey1 - ey0));
    const ps = $$('.ln p'), W0 = [[-1, 2.85], [3, 5], [5.1, 7.4], [7.7, 9.15], [9.3, 10.55], [10.65, 12.3], [12.75, 99]];
    S.draw = (T, dt, t) => { const g = S.g, i1 = head(T), cx = cam(T), VW = VWT(T), K = w / VW, gy = GY(T), x0 = cx - 30, x1 = cx + VW + 30, bot = 400 + (h - gy) / K + 20, topY = 400 - gy / K - 20; g.fillStyle = sky(T); g.fillRect(0, 0, w, h);
      const world = (f) => { g.save(); g.translate(0, gy); g.scale(K, K); g.translate(-cx, -400); f(); g.restore(); };
      const line = (col) => { g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; for (const [p, q, c0, c1] of CH){ if (p > i1) break; if (c1 < cx - 20 || c0 > cx + VW + 20) continue; let j = p; while (j < min(q, i1)){ const lw = PT[j + 1][2]; g.lineWidth = lw; g.globalAlpha = lw < 3 ? .38 : 1; g.beginPath(); g.moveTo(PT[j][0], PT[j][1]); while (j < min(q, i1) && PT[j + 1][2] === lw){ j++; g.lineTo(PT[j][0], PT[j][1]); } g.stroke(); } } g.globalAlpha = 1; };
      world(() => {
        /* 地面と海と窓辺の台。画面の下のはしまで、ひと続きにぬる */
        if (x1 > A + 460 && x0 < EE){ g.fillStyle = C.sea; g.beginPath(); g.moveTo(x0, bot); for (let x = x0; x <= x1 + 8; x += 8) g.lineTo(x, sea(x)); g.lineTo(x1, bot); g.fill(); }
        const oka = (l, r, col) => { if (x1 < l || x0 > r) return; g.fillStyle = col; g.beginPath(); g.moveTo(l, 1400); g.bezierCurveTo(l + 60, 700, l + 90, 400, l + 210, 400); g.lineTo(r - 160, 400); g.bezierCurveTo(r - 70, 400, r - 40, 560, r, 1400); g.fill(); };
        oka(A - 640, A + 690, C.gr); oka(EE - 680, EE + 800, C.suna); if (x1 > EE + 520){ g.fillStyle = C.ki; g.fillRect(EE + 520, 400, 2200, bot - 400); }
        /* 便せんのけい線 */
        if (cx < 900){ g.strokeStyle = 'rgba(29,79,191,.17)'; g.lineWidth = 1.3; g.beginPath(); if (nar) for (const x of [14, 280]){ g.moveTo(x, topY); g.lineTo(x, bot); } else for (let y = 92; y < 440; y += 82){ g.moveTo(-40, y); g.lineTo(742, y); } g.stroke(); }
        for (const [q, x, col, f] of WASH){ const k = clamp((T - q) / .18); if (k <= 0 || x < x0 - 460 || x > x1 + 460) continue; g.globalAlpha = k; g.fillStyle = col; f(g); } g.globalAlpha = 1;
        line(C.ink);
        const [x, y] = PT[i1], up = pr(T, 1.55, .5, ease.inOutQuad); if (up < 1 && T < 2.4) pen(g, x - up * 60, y - up * 560);
        /* 手紙と封筒 */ const fin = pr(T, 12.35, .5); if (fin > 0){ g.save(); g.beginPath(); g.rect(Z - 200, -600, 1200, 1000); g.clip(); g.translate(EV[0], EV[1] + 190 * (1 - fin)); g.rotate(-.04); g.strokeStyle = C.ink; g.lineWidth = 2.6; g.fillStyle = '#fffdf6'; g.save(); g.translate(-PW / 2 - 6, -PH - 42 + (PH - 30) * (1 - pr(T, 12.9, .5))); g.rotate(-.05); g.fillRect(0, 0, PW, PH + 40); g.strokeRect(0, 0, PW, PH + 40); g.translate((PW - (ex1 - ex0) * ES) / 2, (PH - (ey1 - ey0) * ES) / 2); g.scale(ES, ES); g.translate(-ex0, -ey0); g.lineCap = g.lineJoin = 'round'; for (let j = 0; j < MK.shi; j++){ const lw = PT[j + 1][2]; if (lw < 3) continue; g.lineWidth = lw * 1.35; g.beginPath(); g.moveTo(PT[j][0], PT[j][1]); g.lineTo(PT[j + 1][0], PT[j + 1][1]); g.stroke(); } g.restore(); g.fillStyle = C.cream; g.fillRect(-92, -44, 184, 90); g.strokeRect(-92, -44, 184, 90); g.beginPath(); g.moveTo(-92, -44); g.lineTo(0, 14); g.lineTo(92, -44); g.stroke(); g.restore(); } });
      /* 変わり目：濃い青の波が画面をのみこみ、その中では線が白くなる */
      const lv = pr(T, 7.5, .5, ease.inOutSine) * (1 - pr(T, 9.15, .5, ease.inOutSine)); if (lv > 0){ g.save(); g.beginPath(); g.moveTo(0, h + 60); for (let x = 0; x <= w + 10; x += 10) g.lineTo(x, lerp(h + 40, -44, lv) + 26 * sin(x * (nar ? .03 : .014) + T * 3)); g.lineTo(w + 10, h + 60); g.closePath(); g.clip(); g.fillStyle = C.deep; g.fillRect(0, 0, w, h); world(() => line(C.cream)); g.restore(); }
      g.globalCompositeOperation = 'multiply'; g.drawImage(kami, 0, 0, w, h); g.globalCompositeOperation = 'source-over';
      if (T > 2.2) world(() => { const st = sm(7.7, 8.1, T) * (1 - sm(8.8, 9.2, T)), fin = sm(12.3, 12.9, T), on = pr(T, 2.2, .3), hop = [...Array(6)].reduce((v, _, i) => v + sin(PI * clamp((T - M[i * 2]) / .6)), 0), k = T * 5; stamp(g, track(SPX, T, io) + st * (nar ? 84 : 130) * cos(k), track(SPY, T, io) - hop * 26 + st * 74 * sin(k) + (1 - fin) * (1 - st) * 5 * sin(t * 2), .1 * sin(t * 1.7) * (1 - fin) + st * (T - 7.7) * 7 - .04 * fin, ((nar ? 1.75 : 1.45) + .5 * (1 - on)) * lerp(1, .8, fin)); });
      const n = lv > .12; S.ui.style.color = n ? C.cream : ''; S.ui.style.setProperty('--tk', n ? 'rgba(255,250,240,.35)' : 'rgba(29,79,191,.28)'); say(ps, T, W0, .25); };
  }) };

Object.assign(IT.sen, {
  desc:'祖母が青い鉛筆で「つくし」と書きます。最後の「し」のはらいが止まらずにのびて、ポストと家、船の輪かくになっていきます。線で形が閉じると、その中だけに色が入ります。赤い切手が1枚、線の少し先を飛んで、どの場面でも画面の中にいます。海に出ると、濃い青の波が画面をのみこみ、白くなった線がぐしゃぐしゃにもつれます（ここが変わり目）。波が引くと、まっすぐな水平線と朝日。町のビル3棟を通って窓辺に着き、同じ線がコップとつくしの形で終わります。横へのドラッグでも、下のつまみでも進みます。配送の案内、会社の歩み、卒業や結婚の手紙などに向きます。',
  recipe:[['場面', '7つ：文字／村／船／あらし／朝日／町／窓辺。それぞれ、描き終わってから0.4〜1.2秒止める（文字1.2秒、船1秒）'], ['線の太さ', '文字だけ17px、ほかは約6px（スマホは約4px）。文字と文字をつなぐ所は1.8pxで、こさ38%'], ['画面に入れる範囲', '場面ごとに、主役の全体が入る左はしと幅を先に決める（文字・あらし・窓辺950px、ほかは780px。スマホは436pxと418px）。場面のまん中どうしは1150pxあけ、となりの絵を見せない'], ['時間', '全14秒。文字1.55秒で書き、2.75秒まで止める／村3.35〜5秒／船5.55〜7.4秒／あらし7.95〜9.15秒／朝日9.7〜10.55秒／町11.1〜12.25秒／窓辺12.85秒から'], ['色の面', '線で形が閉じたあとに、その形の中だけを0.18秒でぬる。地面と海は、画面の下のはしまで1色'], ['変わり目', '濃い青の波が0.5秒で下からのぼり、画面をうめる。波の中では、同じ線を白で描く。引く時も0.5秒'], ['スクロールに割り当てる時', '画面を固定して、縦のスクロール7画面ぶんを0〜14秒に割り当てる（1画面で2秒）'], ['色', '紙 #f7f2e4、線と文字 #1d4fbf、あらし #1b3f9c。面は赤 #e23c26・黄 #f6cf57・草 #c3d69a・海 #a9d2e6・灰青 #8fb0cc・うす赤 #ef9f86']],
  reduce:'線を引く動きは見せず、窓辺のつくしと手紙がそろった最後の1枚で止めます。つまみを動かすと、その場面の絵に変わります。',
  prompt:`手紙に書いた青い線が、とぎれずに旅をして、相手の窓辺まで届く画面を作ってください。

・旅をする線は、最初から最後まで1本。色は青 #1d4fbf。途中で切らない。線と別に描いてよい物は、便せんのけい線、鉛筆、切手、最後の手紙と封筒だけ。
・はじまり：便せんのうすいけい線の上に、線と同じ青の鉛筆で「つくし」と続け字で書く。文字は太さ17px。文字と文字をつなぐ所は1.8pxで、うすくする（「ん」に見えないように）。約1.5秒で書き、三文字がそろったら1.2秒止める。スマホでは縦書きにする。
・「し」のはらいを約6pxの線で右へのばし、場面ごとに一筆書きで形を作る。1つの場面に主役は1つか2つ。画面の高さの7割くらいまで大きくする。
  1 村：丸いポストと、三角屋根の家。「村を出て、」
  2 船：船体、船べりの線と丸窓4つ、窓3つの船室、煙突、けむり。船と分かる形が全部そろってから1秒止める。「船に乗って、」
  3 あらし（変わり目）：濃い青 #1b3f9c の波が下からのぼって画面をうめ、その中で線が白くなり、ぐしゃぐしゃにもつれる。「海が荒れて、四日待って、」
  4 朝日：波が引くと、まっすぐな水平線と半円の朝日だけ。いちばん静かな画面。「海がしずまって、」
  5 町：高さのちがうビルを3棟。窓も、線のまわり道で描く。「町に着いた。」
  6 窓辺：窓わく（上に小窓のさん）、水の入ったコップ、つくし。つくしは、六角の列のある長い頭、細いくき、上を向いたギザギザのはかま2つ。「なかに一本、入っていた。」
・赤い切手（白いギザギザのふち。絵は大小2本のつくし）を1枚、手紙の代わりに飛ばす。場面ごとに休む所を決め（家の上、船の甲板、朝日の上、ビルの屋上）、カメラと同じ時に次へ動かす。主役の形をかくさず、いつも画面の中に置く。あらしの間は、もつれの中をくるくる回る。最後は封筒にはる。封筒の後ろから手紙が上がり、はじめと同じ形の「つくし」が見える。
・色の面は、線で形が閉じてから、その形の中だけにぬる。ポストと船体は赤 #e23c26、屋根・煙突・朝日・ビルは黄 #f6cf57、ほかに灰青・うす赤・生成り。ぬりかけのはしや、切れ端を見せない。
・空と地面：村は紙色の空と草色の地面、海は水色、朝日は空をうすいだいだい色に、町は砂色、窓辺は木の色の台。画面の下のはしまで、ひと続きにぬる。
・文は教科書体の縦書き、27px、右上。1場面に2行まで。文のうしろに絵を重ねない。
・画面は横へ進む。場面ごとに「左はしと、入れる幅」を決め、着いたら止まる。となりの場面の絵は見せない。スマホでも、ビルの数、丸窓の数、切手を減らさない。
・横のドラッグと、下のつまみ（切手の形）で進めたり戻したりできる。自動では14秒。触れたら自動をやめる。縦のスクロールは止めない。
・動きを減らす設定では、窓辺の最後の1枚で止める。
・入れない物：矢印、地図、日付の年表、影つきのカード。`,
  code:`// 1本の線を「点の列」にして、点までの道のりを足しておく
let dist = [0];
for (let i = 1; i < pts.length; i++)
  dist.push(dist[i - 1] + Math.hypot(pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]));

// 時刻 → 道のり → 何番目の点まで描くか。同じ数が続く間は、描き終わった形のまま止まる
function headAt(T){
  const d = track(keys, T);              // 例：[…, [5.5, shipStart], [6.35, shipEnd], [7.4, shipEnd], …]
  let a = 0, b = pts.length - 1;
  while (a < b){ const m = (a + b + 1) >> 1; dist[m] <= d ? a = m : b = m - 1; }
  return a;
}

// 色の面：形が閉じた時刻を過ぎたら、その形の中だけをぬる
for (const s of shapes){
  ctx.globalAlpha = clamp((T - s.closedAt) / .18);
  ctx.fillStyle = s.color; ctx.fill(s.path);
}
ctx.globalAlpha = 1; drawLine('#1d4fbf');

// 変わり目：波の形で切りぬいた中だけ、濃い青をぬって、同じ線を白で描く
ctx.save(); ctx.clip(wavePath(level));
ctx.fillStyle = '#1b3f9c'; ctx.fillRect(0, 0, w, h); drawLine('#fffaf0');
ctx.restore();` });
NOTE.sen = { verify:'祖母と手紙の話は架空です。船で「四日待つ」のも物語の中の日数で、実際の郵便の日数ではありません。' };
