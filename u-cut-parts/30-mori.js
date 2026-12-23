/* ---------- 書庫 → 杉の森 ---------- 柱と幹を、同じ奥行きの式の同じ番号に置く。歩く速さは変えず、奥の柱から順に木へ替える */
IT.mori = { name:'本の通路が、奥から順に杉の森になる', en:'Shelves Turn to Cedars', h:590, wide:true, tags:['奥行き', '進む速さ', '漢字', '図書館'],
  init:(el) => cut(el, 'mori', { c:3.1, j:[1.9, 4.5], a:1.6, b:9, paper:'#efe6d0', pair:['古い書庫の、本の通路。大きな字は「本」。', '杉の森の道。横線が1本とれて、字は「木」。みどり谷図書館、本の森づくり。読みおえた本を、杉の苗に。3月7日（日）10時、東の書庫の前で。', '柱と幹の場所と太さ、通路のはば、消える点、歩く速さです。'] }, `
    <h3 aria-label="本から、木へ"><span>木</span><em></em></h3>
    <p class="ad"><b>読みおえた本を、杉の苗に。</b><i>みどり谷図書館　本の森づくり</i><i>3月7日（日）10時　東の書庫の前で</i></p>`, (S) => {
    const { w, h, nar, dpr } = S, VX = w / 2, VY = h * .44, F = h * (nar ? .62 : .80), XW = nar ? 1.02 : 1.42, YF = 1.0, YS = -.95, DZ = 1.5, N = 13, PW = .24, J0 = 2.2, J1 = 4.0;
    const LA = [255, 232, 178], LB = [240, 244, 190], mem = new Map(), hx = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    const fog = (c, z, L) => { const q = min(24, round(z * 1.6)), k = c + q + (L === LA); let v = mem.get(k); if (!v){ const f = 1 - exp(-max(0, q / 1.6 - .8) * .105); v = 'rgb(' + hx(c).map((a, i) => lerp(a, L[i], f) | 0) + ')'; mem.set(k, v); } return v; };
    // 歩いた道のり。4.5秒まで一定の速さ、そのあとゆっくりになる
    const V = 1.15, dist = (T) => { const s = clamp((T - 4.6) / 3); return .28 * T + (V - .28) * (min(T, 4.6) + 3 * (s - s * s * s + s * s * s * s / 2)); };
    const X = (x, z) => VX + x / z * F, Y = (y, z) => VY + y / z * F, ZN = .32;
    // 境目の奥行き（カメラからの距離）。奥から手前へ来る
    const edge = (T) => T < J0 ? 99 : T > J1 ? -9 : 21 * pow(1 - (T - J0) / (J1 - J0), 1.7) - 2;
    // 境目を1枚の四角にしない。床の土がいちばん先、左の棚、天井、右の棚の順。棚は上の段から替わり、残りはいつも床に立つ
    const OS = (s) => s < 0 ? -1.0 : .8, OR = (k, s, r) => OS(s) + (2 - r) * .36 + (mod(k * 3 + r, 3) - 1) * .1, OC = (i) => lerp(-.9, .9, i / 7) + (i * 3 % 4 - 1.5) * .3 + .2;
    const BC = ['#7c2f22', '#2f4a4a', '#a5752f', '#5b3a26', '#c9b182', '#3d4a2c', '#8e4a2a', '#22303f', '#b9944f', '#6a2a2a'];
    const books = (k, s, r) => { const key = 'b' + mod(k, 9) + s + r; let v = mem.get(key); if (!v){ const q = rng(mod(k, 9) * 131 + (s > 0 ? 7 : 3) + r * 17); v = []; let z = .06; while (z < DZ - .1){ const t = .07 + q() * .11; if (q() > .06) v.push([z, min(z + t * .93, DZ - .03), .26 + q() * .12, BC[floor(q() * BC.length)], q()]); z += t; } mem.set(key, v); } return v; };
    const quad = (g, s, x, z0, z1, y0a, y0b, y1a, y1b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(X(s * x, z0), Y(y0a, z0)); g.lineTo(X(s * x, z1), Y(y0b, z1)); g.lineTo(X(s * x, z1), Y(y1b, z1)); g.lineTo(X(s * x, z0), Y(y1a, z0)); g.fill(); };
    const arc = (g, x, z, back, y0 = YS, top = .62) => { const n = 14; for (let i = 0; i <= n; i++){ const a = (back ? n - i : i) / n * PI; g.lineTo(X(-cos(a) * x, z), Y(y0 - sin(a) * top, z)); } };
    // 杉の葉のかたまり・しだ（先に描いておく）
    const tuft = (seed, cs) => [0, 1, 2, 3].map(f => sheet(260, 200, 1, (g) => { const r = rng(seed), H = (i) => fog(cs[i], .8 + f * 4.4, LB); g.lineCap = 'round';
      const S1 = Array.from({ length:46 }, () => { const a = r() * TAU, d = sqrt(r()); return [130 + cos(a) * d * 92, 72 + sin(a) * d * 52, r(), r()]; }).sort((a, b) => a[1] - b[1]);
      // 1本の小枝：短い針が、枝を丸くかこむ。先は少し上を向く
      for (const [x, y, q, u] of S1){ const b = .5 * PI - (x - 130) / 88 + (q - .5) * .5, l = 30 + 24 * u, bx = x + cos(b) * l, by = y + sin(b) * l, mx = x + cos(b) * l * .55, my = y + sin(b) * l * .75, at = (t) => [(1 - t) * (1 - t) * x + 2 * t * (1 - t) * mx + t * t * bx, (1 - t) * (1 - t) * y + 2 * t * (1 - t) * my + t * t * by]; for (const [cI, wd, k] of [[floor(q * 2) ? 0 : 2, 3.2, 1.15], [1 + floor(u * 2) * 2 - (u > .5 ? 0 : 0), 1.7, .9]]){ g.strokeStyle = H(cI); g.lineWidth = wd; g.beginPath(); for (let t = 0; t <= 1.001; t += .11){ const [X1, Y1] = at(t), [X2, Y2] = at(min(1, t + .05)), an = t > .95 ? b : atan2(Y2 - Y1, X2 - X1), n = (9.5 - 5 * t) * k; for (const z of [-.75, 0, .75]){ g.moveTo(X1, Y1); g.lineTo(X1 + cos(an + z) * n, Y1 + sin(an + z) * n); } } g.stroke(); } } }));
    const TF = [tuft(5, ['#123822', '#1d5030', '#0c2a1b', '#2f6b3c']), tuft(8, ['#1d5030', '#2f6b3c', '#4c8a45', '#123822'])];
    const fern = [0, 1, 2, 3].map(f => sheet(200, 130, 1, (g) => { const r = rng(4); for (let i = 0; i < 15; i++){ const a = -PI * (.08 + .84 * i / 14), l = 74 + r() * 34, ex = 100 + cos(a) * l, ey = 122 + sin(a) * l * .95; g.strokeStyle = g.fillStyle = fog(['#2f6b3c', '#5f9a48', '#1d5030'][i % 3], .8 + f * 4.4, LB); g.lineWidth = 2; const P2 = (t) => [lerp(100, ex, t), lerp(122, ey, t) + 26 * t * t]; g.beginPath(); for (let t = 0; t <= 1; t += .1) t ? g.lineTo(...P2(t)) : g.moveTo(...P2(0)); g.stroke(); for (let t = .18; t < 1; t += .085){ const [x, y] = P2(t), n = (1 - t) * 15 + 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a - 1.1) * n, y + sin(a - 1.1) * n); g.moveTo(x, y); g.lineTo(x + cos(a + 1.1) * n, y + sin(a + 1.1) * n); g.stroke(); } } }));
    const back = sheet(w, h, D(), (g) => { const q = g.createRadialGradient(VX, VY, h * .05, VX, VY, h * .95); q.addColorStop(0, '#fbfbd6'); q.addColorStop(.22, '#dfe9a6'); q.addColorStop(.5, '#7fab63'); q.addColorStop(1, '#1f5232'); g.fillStyle = q; g.fillRect(0, 0, w, h); const r = rng(3); for (let L = 0; L < 3; L++) for (let i = 0; i < 26; i++){ const x = VX + (r() - .5) * w * 1.3, d = abs(x - VX) / w, t = (2 + L * 3 + d * 14) * (nar ? .7 : 1); if (d < .03 + L * .02) continue; g.fillStyle = `rgba(${[90, 62, 40][L]},${[128, 98, 72][L]},${[76, 58, 40][L]},${.3 + L * .12})`; g.fillRect(x, 0, t, Y(YF, 9 - L * 2)); } });
    function D(){ return max(1.25, dpr); }
    const light = sheet(w, h, 1, (g) => { const q = g.createRadialGradient(VX, VY, 0, VX, VY, h * .36); q.addColorStop(0, 'rgba(255,250,224,.96)'); q.addColorStop(.45, 'rgba(255,244,205,.78)'); q.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    const vig = sheet(w, h, 1, (g) => { const q = g.createRadialGradient(VX, VY, h * .45, VX, VY, max(w, h) * .66); q.addColorStop(0, 'rgba(14,12,6,0)'); q.addColorStop(1, 'rgba(14,12,6,.5)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    // 版画のような、縦の細い陰。柱にも幹にも同じ本数
    const hatch = (g, a, b, y0, y1, c, wd, n = 5, wob = 0) => { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); for (let i = 0; i < n; i++){ const u = a + (b - a) * pow((i + .5) / n, 1.7); g.moveTo(u, y0); wob ? g.quadraticCurveTo(u + wob * (i % 2 ? 1 : -1), (y0 + y1) / 2, u, y1) : g.lineTo(u, y1); } g.stroke(); };
    const AS = Array.from({ length:8 }, (_, i) => i), half = (g, x, z, i, back, top) => { for (let q = 0; q <= 3; q++){ const a = (i + (back ? 3 - q : q) / 3) / 8 * PI; g.lineTo(X(-cos(a) * x, z), Y(YS - sin(a) * top, z)); } };
    const strip = (g, x0, x1, p, q, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(X(x0, p), Y(YF, p)); g.lineTo(X(x1, p), Y(YF, p)); g.lineTo(X(x1, q), Y(YF, q)); g.lineTo(X(x0, q), Y(YF, q)); g.fill(); };
    const floorA = (g, k, z0, z1) => { const m = (z0 + z1) / 2, f = (c) => fog(c, m, LA), a = max(z0, ZN); strip(g, -XW, XW, a, z1, f(k % 2 ? '#7a5230' : '#6d4829')); strip(g, -XW * .52, XW * .52, a, z1, f('#8d3424')); strip(g, -XW * .47, -XW * .43, a, z1, f('#d6a95c')); strip(g, XW * .43, XW * .47, a, z1, f('#d6a95c')); };
    const floorB = (g, k, z0, z1) => { const f = (c) => fog(c, (z0 + z1) / 2, LB), a = max(z0, ZN); strip(g, -6, 6, a, z1, f('#2b4a26')); strip(g, -XW * .52, XW * .52, a, z1, f('#a0713c')); const sa = max(z0 + DZ * .1, ZN), sb = z0 + DZ * .42; if (sb > ZN) strip(g, -XW * .52, XW * .52, sa, sb, f('#6d4826')); };   // 幹の影が、道を横切る
    // 天井の板。替わった板だけ抜ける
    const roofA = (g, k, z0, z1, ed) => { const m = (z0 + z1) / 2, f = (c) => fog(c, m, LA), a = max(z0, ZN), on = AS.filter(i => m <= ed + OC(i)); if (!on.length) return; g.fillStyle = f(k % 2 ? '#4a2f1a' : '#402817'); if (on.length === 8){ g.beginPath(); arc(g, XW, a); arc(g, XW, z1, true); g.closePath(); g.fill(); } else for (const i of on){ g.beginPath(); half(g, XW, a, i, 0, .62); half(g, XW, z1, i, 1, .62); g.closePath(); g.fill(); }
      if (z0 < 9){ g.strokeStyle = f('#2a190d'); g.lineWidth = max(.6, 2.4 / m); g.beginPath(); for (const i of on) if (i){ const q = i / 8 * PI; g.moveTo(X(-cos(q) * XW, a), Y(YS - sin(q) * .62, a)); g.lineTo(X(-cos(q) * XW, z1), Y(YS - sin(q) * .62, z1)); } g.stroke(); } };
    // 本棚の1段。段ごとに替わる
    const shelfA = (g, k, s, r, z0, z1) => { const m = (z0 + z1) / 2, f = (c) => fog(c, m, LA), a = max(z0, ZN), R = 5, H = (YF - YS) / R, y1 = YF - r * H - .05, yt = YF - (r + 1) * H; quad(g, s, XW, a, z1, yt, yt, y1 + .055, y1 + .055, f('#2a190d')); if (z0 < 7.5) for (const [b0, b1, bh, c, t] of books(k, s, r)){ const p = z0 + b0, q = z0 + b1; if (q < ZN) continue; const pa = max(p, ZN); quad(g, s, XW, pa, q, y1 - bh * .92, y1 - bh * .92, y1, y1, f(c)); if (z0 < 4.4 && t > .35) quad(g, s, XW, pa, q, y1 - bh * .74, y1 - bh * .74, y1 - bh * .66, y1 - bh * .66, f('#e2c98e')); } else for (let i = 0; i < 4; i++) quad(g, s, XW, z0 + i * DZ / 4, z0 + (i + .9) * DZ / 4, y1 - .3, y1 - .3, y1, y1, f(BC[mod(i * 3 + r + k, 10)])); quad(g, s, XW, a, z1, y1, y1, y1 + .05, y1 + .05, f('#a87a43')); };
    const beamA = (g, z, ed) => { const f = (c) => fog(c, z, LA), on = AS.filter(i => z <= ed + OC(i)); if (!on.length) return; g.fillStyle = f('#6b4423'); if (on.length === 8){ g.beginPath(); arc(g, XW, z); arc(g, XW - PW, z, true, YS, .50); g.closePath(); g.fill(); } else for (const i of on){ g.beginPath(); half(g, XW, z, i, 0, .62); half(g, XW - PW, z, i, 1, .50); g.closePath(); g.fill(); }
      if (on.length < 8) return; const ly = Y(YS - .28, z), lr = .1 / z * F; g.strokeStyle = f('#2a190d'); g.lineWidth = max(.6, 2 / z); g.beginPath(); g.moveTo(VX, Y(YS - .5, z)); g.lineTo(VX, ly); g.stroke(); g.fillStyle = f('#fff2c4'); g.beginPath(); g.arc(VX, ly + lr, lr, 0, TAU); g.fill(); g.fillStyle = f('#d6a95c'); g.beginPath(); g.ellipse(VX, ly + lr * .25, lr * 1.15, lr * .35, 0, PI, TAU); g.fill(); };
    const postA = (g, s, z) => { const f = (c) => fog(c, z, LA), t = Y(YS - .1, z), b = Y(YF, z), a = X(s * XW, z), c = X(s * (XW - PW), z), d = c - a; g.fillStyle = f('#8a5a30'); g.fillRect(a, t, d, b - t); g.fillStyle = f('#b98146'); g.fillRect(c - d * .3, t, d * .3, b - t); hatch(g, a, c, t, b, f('#4a2d17'), max(.6, 2.2 / z)); g.fillStyle = f('#5a3819'); g.fillRect(a - d * .1, b - (b - t) * .05, d * 1.25, (b - t) * .05); g.fillRect(a - d * .1, t, d * 1.25, (b - t) * .03); };
    const LV = (z) => z < 3 ? 0 : z < 6.5 ? 1 : z < 11 ? 2 : 3;
    const fernB = (g, k, s, z0) => { const L = LV(z0 + DZ); for (let j = 1; j >= 0; j--){ const z = z0 + DZ * (.3 + .4 * j); if (z < .5) continue; const q = F / z, wd = q * (.62 + .2 * mod(k + j, 2)); g.drawImage(fern[L], X(s * (XW * .86 + .12 * j), z) - wd / 2, Y(YF + .03, z) - wd * .62, wd, wd * .65); } };
    const postB = (g, k, s, z) => { const f = (c) => fog(c, z, LB), t = 0, b = Y(YF, z), x2 = X(s * (XW + .95), z + .7), w2 = .2 / (z + .7) * F; g.fillStyle = fog('#4a3524', z + 4, LB); g.fillRect(x2 - w2 / 2, 0, w2, Y(YF, z + .7));   // 後ろの列の幹
      const a = X(s * XW, z), c = X(s * (XW - PW), z), d = c - a; g.fillStyle = f('#6b4128'); g.beginPath(); g.moveTo(a + d * .08, t); g.lineTo(c - d * .08, t); g.lineTo(c, b - (b - t) * .10); g.quadraticCurveTo(c + d * .05, b - 2, c + d * .55, b + .04 / z * F); g.lineTo(a - d * .5, b + .04 / z * F); g.quadraticCurveTo(a - d * .05, b - 2, a, b - (b - t) * .10); g.fill();
      g.fillStyle = f('#a9683c'); g.beginPath(); g.moveTo(c - d * .32, t); g.lineTo(c - d * .08, t); g.lineTo(c, b - (b - t) * .1); g.lineTo(c - d * .3, b - (b - t) * .06); g.fill(); hatch(g, a + d * .04, c, t, b - 3, f('#38200f'), max(.6, 2.2 / z), 5, d * .05); };
    const leafB = (g, k, z, T, ed) => { const L = z < 2.6 ? 0 : z < 6 ? 1 : z < 11 ? 2 : 3, sw = .02 * sin(T * .9 + k), q = F / z; for (let j = 1; j >= 0; j--) for (let i = 0; i < 7; i++){ const an = (i + (j ? .1 : .5)) / 7 * PI; if (z <= ed + lerp(-1.2, .8, an / PI)) continue; const R = 1 + .13 * sin(k * 3 + i * 2.1) + j * .42, x = -cos(an) * XW * 1.06 * R, y = YS - .02 - sin(an) * .60 * R, wd = q * (1.22 + .24 * sin(i * 1.7 + k + j)); if (Y(y, z) + wd * .4 < 0) continue; g.drawImage(TF[(i + k) & 1][L], X(x + sw, z) - wd / 2, Y(y, z) - wd * .4, wd, wd * .77); } };
    // 床：土が、でこぼこのふちで先に進む。その前に、土くれと落ち葉がこぼれる
    const CL = Array.from({ length:64 }, (_, i) => { const r = rng(800 + i); return [(r() - .5) * 2.7, r() * 3, .05 + .09 * r(), r()]; });
    const ground = (g, cz, k0, ed) => { const eF = ed > 90 ? 99 : ed * .82 - 1; for (let k = k0 + N; k >= k0; k--){ const z0 = k * DZ - cz, z1 = z0 + DZ; if (z1 > ZN && z0 < eF + 1.4) floorA(g, k, z0, z1); } if (eF > 90) return;
      const ze = (x) => max(ZN, eF + (.75 * noise(x * 2.3, (eF + cz) * .7) + .3 * noise(x * 8, 5)) * min(1, .35 + eF * .16)); g.save(); if (eF > -1){ const p = []; for (let x = -6; x <= 6; x += abs(x) < 1.6 ? .06 : .4){ const z = ze(x); p.push([X(x, z), Y(YF, z)]); } g.beginPath(); g.moveTo(-w, VY); for (const q of p) g.lineTo(...q); g.lineTo(w * 2, VY); g.closePath(); g.clip(); }
      for (let k = k0 + N; k >= k0; k--){ const z0 = k * DZ - cz; if (z0 + DZ > ZN) floorB(g, k, z0, z0 + DZ); } g.restore();
      if (eF > -1.8) for (let m = 0; m < 4; m++) for (const [x, zz, r, c] of CL){ const z = mod(zz - cz, 3) + m * 3, d = eF - z; if (z < ZN + .1 || d < -.5 || d > 1.7 * (.4 + .6 * c)) continue; const q = r * F / z * (1 - .5 * clamp(d / 1.7)); g.fillStyle = c < .45 ? fog(abs(x) < XW * .52 ? '#a0713c' : '#3a5a2c', z, LB) : fog(['#8fae3a', '#5f9a48', '#6d4826'][floor(c * 30) % 3], z, LB); g.beginPath(); g.ellipse(X(x, z), Y(YF, z), q, q * (c < .45 ? .30 : .16), c < .45 ? 0 : c * 3, 0, TAU); g.fill(); } };
    // 舞う紙。境目が通ると、葉になる
    const FL = Array.from({ length:16 }, (_, i) => { const r = rng(60 + i); return [(r() - .5) * 1.7, -.7 + r() * 1.2, r() * 9, r() * TAU, .6 + r() * .7]; });
    S.draw = (g, T, force) => { const cz = dist(T), ed = force === 'A' ? 99 : force === 'B' ? -9 : edge(T), k0 = floor(cz / DZ);
      if (ed > 90){ g.fillStyle = '#ffe8b2'; g.fillRect(0, 0, w, h); } else g.drawImage(back, 0, 0, w, h);
      ground(g, cz, k0, ed);
      for (let k = k0 + N; k >= k0; k--){ const z0 = k * DZ - cz, z1 = z0 + DZ, m = z0 + DZ * .5; if (z1 > ZN){ roofA(g, k, z0, z1, ed); for (const s of [-1, 1]){ let gone = 0; for (let r = 0; r < 5; r++) m > ed + OR(k, s, r) ? gone++ : shelfA(g, k, s, r, z0, z1); if (gone > 3) fernB(g, k, s, z0); } } if (z0 > ZN){ beamA(g, z0, ed); for (const s of [-1, 1]) z0 > ed + OS(s) ? postB(g, k, s, z0) : postA(g, s, z0); leafB(g, k, z0, T, ed); } }
      for (const [x, y, z, p, s] of FL){ const zz = mod(z - cz, 9) + .7, yy = y + .18 * sin(T * .7 + p), q = F / zz, leaf = zz > ed; g.save(); g.translate(X(x + .12 * sin(T * .6 + p * 2), zz), Y(yy, zz)); g.rotate(p + T * .5 * s); g.scale(1, .35 + .65 * abs(sin(T * 1.1 + p))); g.globalAlpha = clamp((zz - .7) * 2) * clamp((9.5 - zz) * 1); if (leaf){ g.fillStyle = fog('#8fae3a', zz, LB); g.beginPath(); g.ellipse(0, 0, q * .055, q * .02, 0, 0, TAU); g.fill(); } else { g.fillStyle = fog('#f3e6c4', zz, LA); g.fillRect(-q * .055, -q * .038, q * .11, q * .076); g.fillStyle = fog('#9c8a66', zz, LA); for (let i = 0; i < 4; i++) g.fillRect(-q * .04, -q * .026 + i * q * .015, q * .08 * (i === 3 ? .5 : 1), q * .004); } g.restore(); }
      g.globalAlpha = 1; g.drawImage(light, 0, 0, w, h); g.drawImage(vig, 0, 0, w, h); };
    S.A = (g, T) => { S.draw(g, T, 'A'); kan(g, 1); }; S.B = (g, T) => { S.draw(g, T, 'B'); kan(g, 0); };   // 動きを減らす設定で並べる2枚
    const kan = (g, bar) => { const z = nar ? 128 : 196; g.fillStyle = '#22170c'; g.font = `900 ${z}px "Noto Sans JP", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('木', VX, VY); if (bar) g.fillRect(VX - z * .185, VY + z * .23, z * .37, z * .105); };
    const h3 = S.$('h3'), bar = S.$('h3 em'), ad = S.$('.ad'); S.text = (T) => { const u = clamp((T - S.c) / .5); show(h3, pr(T, .3, .5)); show(bar, u < 1 ? 1 : 0); bar.style.transform = `translate(-50%, 0) translateY(${u * u * (h * .56 + 90)}px) rotate(${u * u * 74}deg)`; show(ad, pr(T, J1 + .5, .6)); };
    S.guide = (g, T) => { const cz = dist(T), k0 = floor(cz / DZ); line(g, '#fffbe0', q => { for (const s of [-1, 1]) for (const y of [YF, YS]){ q.moveTo(X(s * (XW - PW), 14), Y(y, 14)); q.lineTo(X(s * (XW - PW), .5), Y(y, .5)); } for (let k = k0 + 1; k < k0 + 5; k++){ const z = k * DZ - cz; if (z < .5) continue; for (const s of [-1, 1]){ q.moveTo(X(s * (XW - PW), z), Y(YS, z)); q.lineTo(X(s * (XW - PW), z), Y(YF, z)); } } }, 1.6); };
    S.match = () => { const z = (n) => (floor(dist(S.c) / DZ) + n) * DZ - dist(S.c), p = (z) => [X(XW - PW, z), X(XW, z), Y(YF, z)]; return [['手前から2本目の柱と幹（内・外・根元）', p(z(2)), p(z(2))], ['5本目', p(z(5)), p(z(5))], ['歩く速さ', (dist(J0) - dist(J0 - .1)) * 10, (dist(J1 + .1) - dist(J1)) * 10]]; };
  }),
};
Object.assign(IT.mori, {
  desc:'古い書庫の通路を歩いていくと、奥の柱から順に杉の木へ替わり、本棚の通路が森の道になります。柱と幹は同じ場所・同じ太さで、消える点も歩く速さも変わらないので、立ち止まらずに別の場所へ入ったように感じます。まん中の大きな「本」は、横線が1本とれて「木」になります。図書館や出版の催し、紙や木の物を作る会社の、始まりの映像に。',
  recipe:[['画面', '消える点は左右のまん中・上から44%。通路は左右対称'], ['奥行きの式', '画面の横 = 中央 + 横の位置 ÷ 奥行き × 430px。柱も幹も、横は1.42、太さ0.24、奥行き1.5おき（1.0＝目の高さ）'], ['そろえる物', '柱と幹の場所と太さ、じゅうたんと道のはば（通路の52%）、消える点の光、毎秒1.15の歩く速さ'], ['替える順', '2.2〜4.0秒。境目が奥行き19から手前へ来る。いちばん先に床の土、つぎに左の棚、天井の板、右の棚。棚は上の段から1段ずつ替え、残りの段はいつも床に立たせる。床のふちはでこぼこにして土くれと落ち葉をこぼす'], ['文字', '「木」196px（太さ900）に、別の横線を足して「本」にする。3.1秒から0.5秒で、横線だけが、回りながら画面の下の外まで落ちる。案内は24pxと14px'], ['色', '前は樫 #8a5a30・じゅうたん #8d3424・灯り #ffe8b2。後は幹 #6b4128・道 #a0713c・葉 #1d5030。奥ほど光の色へ近づける'], ['細い陰', '柱にも幹にも、縦の細い線を5本ずつ。同じ場所に引くので、材木が木にもどって見える'], ['スマホ', '「木」128px。通路のはばを1.02にして、両わきの柱が画面に入る']],
  reduce:'「本」の書庫と「木」の森を並べます。柱と幹が同じ場所にあります。',
  prompt:`図書館の催し「本の森づくり」の画面を作ってください。本棚の通路を歩いていくと、奥から順に杉の森へ替わります。HTML・CSS・Canvas（2D）で作り、画像ファイルと3Dの部品は使いません。
・奥行きは1つの式で決める：画面の横 = 中央 + 横の位置 ÷ 奥行き × 画面の高さの0.8倍。縦も同じ。消える点は左右のまん中、上から44%。
・前の場面：両わきに5段の本棚、奥行き1.5ごとに樫の柱と半円の天井の梁、丸い灯り。床に赤いじゅうたん。紙が何枚か舞う。奥は、うすい黄色の光。
・後の場面：柱と同じ番号・同じ場所・同じ太さに杉の幹。梁の所に、短い針が小枝をかこむ杉の葉、床にしだ、じゅうたんと同じはばの土の道、幹の影が道を横切る。紙は葉になる。奥の光は同じ場所。
・替わり方：画面を一度に替えない。境目を「奥行き」で持ち、1.8秒で、いちばん奥から手前へ動かす。境目より奥は森、手前は書庫で描く。境目を1枚の四角にしない。床の土がいちばん先に、でこぼこのふちで進み、左の棚、天井の板、右の棚とつづく。棚は上の段から1段ずつ替え、残りの段が宙に浮かないようにする。その間も、歩く速さ（毎秒1.15）は変えない。
・文字：まん中の光の前に、太いゴシックの「木」196px。その下の方に横線を1本足して「本」に見せる。替わる途中の0.5秒で、横線だけが回りながら画面の下の外まで落ち、「木」になる。「木」は1pxも動かさない。
・案内：下の中央に「読みおえた本を、杉の苗に。」24px、「みどり谷図書館　本の森づくり／3月7日（日）10時　東の書庫の前で」14px。
・色：樫 #8a5a30、赤茶 #8d3424、灯り #ffe8b2 → 幹 #6b4128、道 #a0713c、葉 #1d5030。奥にある物ほど、光の色を混ぜて薄くする。
・絵の感じ：版画のように、柱と幹に縦の細い線を5本ずつ引く。
・順番：0〜2.2秒は書庫を歩く → 2.2〜4.0秒で奥から森へ → 4.5秒に案内 → 4.6秒から、ゆっくりの歩みになる。
・操作：「つなぎをゆっくり見る」ボタン（4分の1の速さ。柱の場所に点線）と、前後を行き来するつまみ。
・スマホ：同じ式で通路のはばだけせまくし、「木」は128px。文と字は変えない。
・動きを減らす設定：書庫の「本」と、森の「木」の2枚を並べる。
・入れない物：全体が薄くなって替わる効果、白く光る効果、急に進む動き。`,
  code:`const 横 = (x, z) => 中央x + x / z * 高さ * .8, 縦 = (y, z) => 高さ * .44 + y / z * 高さ * .8;
const 境目 = 21 * (1 - (秒 - 2.2) / 1.8) ** 1.7 - 2;      // 奥から手前へ来る
// 床は 境目 * .82 - 1 で先に、左は 境目 - 1、右は 境目 + .8 でおくれて替える
for (let 番号 = 奥; 番号 >= 手前; 番号--) {                // 奥から描く
  const z = 番号 * 1.5 - 歩いた道のり;                     // 場所は、前も後も同じ
  for (const 側 of [-1, 1])
    z > 境目 + (側 < 0 ? -1 : .8) ? 幹(横(側 * 1.42, z), 太さ = .24 / z) : 柱(横(側 * 1.42, z), 太さ = .24 / z);
}`,
});
