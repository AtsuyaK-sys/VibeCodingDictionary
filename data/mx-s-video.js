/* 波・弦・信号の動き表現集 — 映像信号
   映像の送り方・写し方・刷り方の「しくみ」から生まれる絵。どれも、元の絵を1点ずつ・1行ずつ通して作る（飾りの乱れは使わない）。
   背景と描き方は1件ごとに変える：ネオンの円板／暗室のドラム／黄土色のスタジオ／刷り物／金属の板／ポスターの空／テープの図／青写真／紙の彫刻。 */
(function(){
const { TAU, clamp, lerp, inv, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d', { willReadFrequently:false }); g.scale(d, d); draw(g, c); return c; };
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
// 見出し1行。文は時刻ではなく、計算した状態から決めて say() に渡す
const caption = (box, cls = '') => { const p = document.createElement('p'); p.className = 'mx-s-video-cap ' + cls; box.append(p); let old = ''; return (s) => { if (s !== old) p.innerHTML = old = s; }; };
// 自動で動いている間、つまみの位置と数字を今の値に合わせる（さわった後は、つまみが主）
const follow = (el, i, v, txt) => { const r = el.querySelectorAll('.mx-sl')[i]; if (!r) return; const a = r.children[1], b = r.children[2]; if (Math.abs(a.value - v) >= +a.step * .5) a.value = v; if (b.textContent !== txt) b.textContent = txt; };
// MX.shade に、終わる時の片付け（S.offs）を足したもの
const shade = (el, frag, o) => { const offs = [], set = o.setup, stop = MX.shade(el, frag, { ...o, setup:(S) => { S.offs = offs; set(S); } }); return () => { stop(); offs.forEach(f => f()); }; };
const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

const SRC = {};
/* ---------- 穴の円板テレビ（2D） ---------- 30の穴が、うずに並ぶ。穴が窓を横切る間だけ、うしろのネオン灯の光が見える。
   目に残る光（TE 秒で約3分の1）で描く。遅いと点、速いと顔。速い時は、明滅を避けるため、ならした絵を混ぜる（calm）。 */
const NIP = (() => { // 顔の彫刻を、横72点×縦30本の明るさにする（32枚で1まわり）
  const W = 72, H = 30, F = 32, frames = [];
  const el = (x, y, z, cx, cy, cz, a, b, c) => { x = (x - cx) / a; y = (y - cy) / b; z = (z - cz) / c; const k = Math.sqrt(x * x + y * y + z * z); return (k - 1) * Math.min(a, b, c); };
  const cap = (x, y, z, ax, ay, az, bx, by, bz, r) => { const ux = bx - ax, uy = by - ay, uz = bz - az, px = x - ax, py = y - ay, pz = z - az, h = clamp((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz)), dx = px - ux * h, dy = py - uy * h, dz = pz - uz * h; return Math.sqrt(dx * dx + dy * dy + dz * dz) - r; };
  const su = (a, b, k) => { const h = clamp(.5 + .5 * (b - a) / k); return b + (a - b) * h - k * h * (1 - h); }, ss = (a, b, k) => -su(-a, b, k);
  let part = 0, mo = 0;
  const face = (x, y, z) => { const X = Math.abs(x);
    let d = el(x, y, z, 0, .26, -.05, .74, .76, .82); d = su(d, el(x, y, z, 0, -.3, .14, .6, .6, .58), .22);
    d = su(d, cap(X, y, z, .12, .3, .7, .42, .27, .52, .07), .12); d = ss(d, Math.hypot(X - .27, y - .1, z - .86) - .15, .1); d = su(d, Math.hypot(X - .27, y - .09, z - .56) - .14, .03);
    d = su(d, cap(X, y, z, .5, -.12, .42, .38, -.22, .52, .1), .16);
    d = su(d, cap(x, y, z, 0, .2, .74, 0, -.12, .98, .062), .07); d = su(d, Math.hypot(X - .08, y + .15, z - .86) - .065, .05);
    d = su(d, el(x, y, z, 0, -.36, .74, .2, .055, .09), .04); d = su(d, el(x, y, z, 0, -.5 - mo * .1, .72, .17, .06, .09), .04); d = ss(d, el(x, y, z, 0, -.43 - mo * .05, .82, .17, .012 + mo * .07, .16), .03);
    d = su(d, Math.hypot(x, y + .76 + mo * .08, z - .5) - .14, .14); d = su(d, el(X, y, z, .7, .02, -.02, .07, .2, .13), .04);
    const hair = Math.max(el(x, y, z, 0, .3, -.12, .9, .9, .92), -(y - .62 + (.42 - z) * 1.7 - X * .1)); part = hair < d ? 1 : 0; return Math.min(d, hair); };
  const body = (x, y, z) => su(cap(x, y, z, 0, -.7, -.12, 0, -1.6, -.18, .36), el(x, y, z, 0, -2.05, -.2, 1.75, .75, .7), .22);
  return { W, H, F, get(i){ if (frames[i]) return frames[i]; const a = i / F * TAU, yaw = .62 * Math.sin(a), pit = .1 * Math.sin(2 * a), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit), o = new Float32Array(W * H); mo = Math.max(0, Math.sin(3 * a)) * .9;
      const map = (x, y, z) => { const b = body(x, y, z); const y1 = cp * y - sp * z, z1 = sp * y + cp * z, x1 = cy * x - sy * z1, z2 = sy * x + cy * z1, f = face(x1, y1, z2); if (b < f){ part = 2; return su(f, b, .05); } return f; };
      for (let j = 0; j < H; j++) for (let k = 0; k < W; k++){ const x = ((k + .5) / W - .5) * 3.5, y = 1.28 - (j + .5) / H * 2.62; let z = 1.5, d = 1, n = 0; while (n++ < 26 && z > -1.6){ d = map(x, y, z); if (d < .012) break; z -= d * .92; }
        let v; if (d >= .03) v = .16 + .1 * (1 - Math.abs(y) / 1.4) + .1 * x / 1.75; else { map(x, y, z); const m = part, e = .02, nx = map(x + e, y, z) - d, ny = map(x, y + e, z) - d, nz = map(x, y, z + e) - d, l = 1 / (Math.hypot(nx, ny, nz) || 1), L = Math.max(0, (nx * -.62 + ny * .42 + nz * .66) * l), R = Math.pow(Math.max(0, nx * l * .9 - nz * l * .25), 2); v = m === 1 ? .04 + .3 * L + .55 * R * L + .3 * R : m === 2 && y < -1.02 ? .1 + .42 * L * L + .3 * R : .06 + 1.02 * Math.pow(L, 1.15) + .34 * R; }
        o[j * W + k] = clamp(v); } return frames[i] = o; } };
})();
items.push({ name:'穴の円板テレビ：光の点が、速くなると顔になる', en:'Spiral-Disc Television', h:440, wide:true, tags:['Canvas 2D', '走査', '残像', 'ネオン'],
  desc:'黒い円板に、30の小さな穴がうずの形に並んでいます。穴が窓を横切る間だけ、うしろのネオン灯が見えます。<b>1つの穴が横に1本、30の穴で絵が1枚</b>。速く回っている時は、ふり向く人の顔に見えますが、遅くすると、光の点が1つ走っているだけだと分かります。速い時は、目に悪い明滅を避けるため、残像の計算を、ならした絵に近づけています。1920年代のテレビのしくみです。読み込みの場面や、「少しずつ見えてくる」場面の表紙に向いています。',
  init:(el) => { let st = null, touched = false; const V = MX.view2(el, (S) => {
      const { g, box, w, h, dpr:d } = S, nar = w < 600, say = caption(box, 'mx-s-video-lt'), N = 30, STEP = TAU / N, PW = nar ? Math.min(w - 28, 290) : Math.min(476, (h - 64) / .75), PH = PW * .75, R = PW / STEP, LH = PH / N, px = nar ? w / 2 : w - PW / 2 - 40, py = nar ? 82 + PH / 2 : 38 + PH / 2, cx = px, cy = py + R - PH / 2, TE = .2, LW = NIP.W;
      const E = new Float32Array(LW * N), pic = document.createElement('canvas'); pic.width = LW; pic.height = N; const pg = pic.getContext('2d'), im = pg.createImageData(LW, N), flat = document.createElement('canvas'); flat.width = Math.round(PW * d); flat.height = Math.round(PH * d); const fg = flat.getContext('2d');
      const LUT = Array.from({ length:256 }, (_, i) => { const v = i / 255; return [255 * clamp(.07 + 1.25 * Math.pow(v, .8)), 255 * clamp(.02 + .86 * Math.pow(v, 1.55)), 255 * clamp(.02 + .62 * Math.pow(v, 2.6))]; });
      // 動かない所：木の箱と、黒い円板のふち
      const rimR = R + (nar ? 16 : 22);
      const back = sprite(w, h, d, (c) => { const Q = rng(4); c.fillStyle = '#5a341c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++){ const y = Q() * h, a = Q(); c.strokeStyle = a < .5 ? `rgba(30,14,6,${.08 + Q() * .2})` : `rgba(190,120,66,${.05 + Q() * .13})`; c.lineWidth = .5 + Q() * 1.8; c.beginPath(); const f = Q() * 9; for (let x = 0; x <= w; x += 20) c.lineTo(x, y + 5 * noise(x * .004, y * .012, 3) * 3 + Math.sin(x * .003 + f)); c.stroke(); }
        const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,214,160,.16)'); gr.addColorStop(1, 'rgba(0,0,0,.4)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        c.save(); c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 26; c.shadowOffsetY = -4; c.beginPath(); c.arc(cx, cy, rimR, 0, TAU); c.fillStyle = '#17161a'; c.fill(); c.restore();
        const k = c.createRadialGradient(cx, cy, R - PH * 1.5, cx, cy, rimR); k.addColorStop(0, '#121115'); k.addColorStop(.55, '#1d1c21'); k.addColorStop(.93, '#2a282d'); k.addColorStop(.965, '#4a3f33'); k.addColorStop(.975, '#d7a75a'); k.addColorStop(.988, '#8a5d26'); k.addColorStop(1, '#f0cd86'); c.beginPath(); c.arc(cx, cy, rimR, 0, TAU); c.fillStyle = k; c.fill();
        c.save(); c.clip(); for (let i = 0; i < 90; i++){ c.beginPath(); c.arc(cx, cy, R - Q() * h * 1.2, 0, TAU); c.strokeStyle = `rgba(255,240,220,${.012 + Q() * .035})`; c.lineWidth = .6; c.stroke(); } c.restore(); });
      // 絵の窓の形（円板に合わせて、少し弓なり）
      const rad = (n) => R - (n + .5) * LH, win = () => { g.beginPath(); g.arc(cx, cy, R, -PI / 2 - STEP / 2, -PI / 2 + STEP / 2); g.arc(cx, cy, R - PH, -PI / 2 + STEP / 2, -PI / 2 - STEP / 2, true); g.closePath(); };
      // 小さな全体図の円板
      const r2 = nar ? 40 : 104, ix = nar ? w - r2 - 16 : 24 + r2 + 14, iy = nar ? h - r2 - 8 : h - r2 - 26, mini = sprite(r2 * 2 + 8, r2 * 2 + 8, d, (c) => { c.translate(r2 + 4, r2 + 4); c.beginPath(); c.arc(0, 0, r2, 0, TAU); c.fillStyle = '#1b1a1e'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#c9974c'; c.stroke(); for (let i = 0; i < 3; i++){ c.beginPath(); c.arc(0, 0, r2 * .52, i * TAU / 3 + .22, (i + 1) * TAU / 3 - .22); c.arc(0, 0, r2 * .24, (i + 1) * TAU / 3 - .42, i * TAU / 3 + .42, true); c.closePath(); c.fillStyle = '#4a2a17'; c.fill(); } c.beginPath(); c.arc(0, 0, r2 * .14, 0, TAU); c.fillStyle = '#d5a559'; c.fill(); c.beginPath(); c.arc(0, 0, r2 * .05, 0, TAU); c.fillStyle = '#5a3a18'; c.fill();
        for (let i = 0; i < N; i++){ const a = -PI / 2 - i * STEP, q = r2 * (.93 - .22 * i / N); c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, nar ? 1.5 : 2.1, 0, TAU); c.fillStyle = '#ffe9c9'; c.fill(); } });
      let ph = -.35, sp = 12.5, tp = .1; { const f = NIP.get(3); for (let i = 0; i < E.length; i++) E[i] = f[i] * .84; }   // ph：円板の回った数（1で1周）、sp：1秒に回る数
      const LOOP = 15, auto = (t) => Math.exp(track([[0, Math.log(12.5)], [1.2, Math.log(12.5)], [3.6, Math.log(.16)], [6.2, Math.log(.2)], [10.4, Math.log(12.5)], [15, Math.log(12.5)]], t % LOOP, ease.inOutSine));
      S.t0 = 0; S.sim = (dt, t) => { S.t0 = t; sp = damp(sp, touched ? st.sp : auto(t), touched ? 3 : 30, dt); tp += dt * (.05 + .07 * sm(.5, 4, sp)); const f = NIP.get(Math.floor(tp * NIP.F) % NIP.F), k = Math.exp(-dt / TE), gain = Math.max(.12, 1 - Math.exp(-1 / sp / TE)); for (let i = 0; i < E.length; i++) E[i] *= k;
        const a = ph * N, b = (ph + sp * dt) * N; ph += sp * dt;   // 通った分だけ、明るさを足す。1の位が「何本目か」、小数が横の位置
        for (let q = Math.floor(a); q <= Math.floor(b); q++){ const n = mod(q, N), x0 = Math.max(0, a - q) * LW, x1 = Math.min(1, b - q) * LW; for (let x = Math.floor(x0); x < x1 && x < LW; x++){ const c = Math.min(x + 1, x1) - Math.max(x, x0), i = n * LW + x, late = Math.exp(-(b - q - (x + .5) / LW) / N / sp / TE); E[i] += f[i] * gain * c * clamp(late); } } };
      S.frame = () => { g.drawImage(back, 0, 0, w, h); const fast = sm(1.2, 5, sp), calm = .82 * sm(1.4, 2.8, sp), full = calm > 0 ? NIP.get(Math.floor(tp * NIP.F) % NIP.F) : null;   // calm：1秒に3回をこえる明滅を、画面に出さない
        // 窓：目に残っている光
        for (let i = 0; i < E.length; i++){ const c = LUT[Math.min(255, (calm > 0 ? E[i] + (full[i] * .86 - E[i]) * calm : E[i]) * 262 | 0)], j = i * 4; im.data[j] = c[0]; im.data[j + 1] = c[1]; im.data[j + 2] = c[2]; im.data[j + 3] = 255; } pg.putImageData(im, 0, 0);
        fg.imageSmoothingEnabled = true; const LP = flat.height / N; for (let n = 0; n < N; n++) fg.drawImage(pic, 0, n, LW, 1, 0, n * LP, flat.width, LP + .6); fg.fillStyle = 'rgba(14,4,2,.42)'; for (let n = 0; n < N; n++) fg.fillRect(0, (n + 1) * LP - LP * .16, flat.width, LP * .16);
        g.save(); win(); g.clip(); g.fillStyle = '#170805'; g.fillRect(px - PW, py - PH, PW * 2, PH * 2); const cut = 12, sw = PW / Math.ceil(PW / cut); for (let x = 0; x < PW - .1; x += sw){ const u = x + sw / 2 - PW / 2, dy = R - Math.sqrt(R * R - u * u); g.drawImage(flat, x * d, 0, sw * d, flat.height, px - PW / 2 + x, py - PH / 2 + dy, sw + .5, PH); } g.restore();
        win(); g.lineWidth = nar ? 3 : 4; g.strokeStyle = '#c4934a'; g.stroke(); g.lineWidth = 1; g.strokeStyle = 'rgba(255,232,180,.7)'; g.stroke();
        // 穴：窓の中では光り、外では暗い。速くなると見えなくなる
        const vis = 1 - fast, p = ph * N; if (vis > .01) for (let q = Math.floor(p) - 1; q <= Math.floor(p) + 1; q++){ const n = mod(q, N), u = p - q; if (u < -.03 || u > 1.03) continue; const a = -PI / 2 + (u - .5) * STEP, r = rad(n), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, s = LH * .5; if (x < -20 || x > w + 20) continue; const inn = u > 0 && u < 1;
          if (inn){ const v = .35 + .65 * NIP.get(Math.floor(tp * NIP.F) % NIP.F)[n * LW + Math.min(LW - 1, u * LW | 0)], gl = g.createRadialGradient(x, y, 0, x, y, LH * 4.2); gl.addColorStop(0, `rgba(255,170,90,${.75 * v * vis})`); gl.addColorStop(.3, `rgba(255,90,30,${.32 * v * vis})`); gl.addColorStop(1, 'rgba(255,70,20,0)'); g.fillStyle = gl; g.fillRect(x - LH * 4.2, y - LH * 4.2, LH * 8.4, LH * 8.4); }
          g.globalAlpha = vis; g.beginPath(); g.arc(x, y, s + 2, 0, TAU); g.fillStyle = '#c99a52'; g.fill(); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fillStyle = inn ? '#fff0d4' : '#050405'; g.fill(); g.globalAlpha = 1; }
        // 全体図
        g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(ix + 3, iy + 6, r2 + 5, r2 + 4, 0, 0, TAU); g.fill(); g.save(); g.translate(ix, iy); g.rotate(ph * TAU + STEP / 2 - PI * 0); g.globalAlpha = 1; g.drawImage(mini, -r2 - 4, -r2 - 4, r2 * 2 + 8, r2 * 2 + 8); g.restore();
        g.beginPath(); g.arc(ix, iy, r2 * .945, -PI / 2 - STEP / 2, -PI / 2 + STEP / 2); g.arc(ix, iy, r2 * .70, -PI / 2 + STEP / 2, -PI / 2 - STEP / 2, true); g.closePath(); g.fillStyle = 'rgba(255,106,40,.55)'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#ffd9a0'; g.stroke();
        if (!touched) follow(el, 0, Math.round(sp * 10) / 10, sp.toFixed(1) + '回');
        const left = mod(Math.floor(ph * N), N) + 1; const to = touched ? st.sp : auto(S.t0 + .08), dir = Math.abs(to / sp - 1) < .03 ? 0 : to > sp ? 1 : -1;   // 文は、速さと「速くしているか、遅くしているか」で決める
        say((sp < .45 ? '1つの穴が、1本だけ照らす' : sp > 4.5 ? '点は見えず、顔に見える' : dir < 0 ? '顔がほどけて、線になる' : sp < 1.4 ? (dir ? '線が増えて、帯になる' : '線が残って、帯に見える') : dir ? '帯がつながり、顔になる' : '帯がつながり、顔に見える') + `<small>${sp < .45 ? `いま ${left}本目／30本` : `1秒に ${sp.toFixed(1)}回転`}</small>`); };
    }, { still:1, cls:'mx-s-video-nip', label:'木の箱に入った黒い円板。小さな穴が窓を横切るたびに、だいだい色の光の線が1本ずつ増え、速く回すと人の顔になる' });
    st = MX.panel(el, [['sp', '回す速さ', .1, 12.5, .1, 1, v => v.toFixed(1) + '回']], () => { touched = true; }); return V; },
  recipe:[['円板', '穴は30。12度ずつ、1本分ずつ内側へ'], ['窓', '横476 × 縦357px（スマホは幅いっぱい）。幅は、となりの穴までの間と同じ'], ['目に残る光', '0.2秒で約3分の1に減る。1秒に1.4回転までは、これだけで描く。点が線に、線が帯になる'], ['速い時のならし', '1秒に1.4〜2.8回転の間に、元の絵を混ぜる割合を0から82%へ上げる。2.8回転から上は、残像18%＋元の絵82%。明滅を避けるため'], ['速さ', '15秒で1周。1秒に12.5回転 → 2.4秒で0.16回転まで落とす → 約2.6秒ゆっくり → 4.2秒で12.5回転へ → 約4.6秒見せる'], ['絵', '横72 × 縦30本。顔の形に左上から光を当てて、明るさを計算'], ['色', 'ネオン #ff5a1a〜#ffe9c0、円板 #1d1c21、真ちゅう #c4934a、木 #5a341c']],
  reduce:'速く回って、顔が見えている1枚で止めます。つまみは使えます。',
  prompt:`穴の開いた円板で絵を映す、昔のテレビのしくみを、Canvas 2D の大きな見本で見せてください。
・背景は濃い木目 #5a341c。大きな黒い円板 #1d1c21（ふちは真ちゅう #c4934a）の上のふちだけが、画面いっぱいに見える。
・円板には30の穴を、12度ごとに、1本分ずつ内側へずらして、うずに並べる。円板は時計回り。上の窓（横476×縦357px、弓なりの四角）を、穴が左から右へ1つずつ横切る。窓の幅は、となりの穴との間と同じなので、窓の中に穴はいつも1つ。
・窓のうしろにネオン灯があり、穴の所だけ光が見える。光の強さは、その瞬間に穴がいる場所の、元の絵の明るさ。色は暗い所 #170805 から、だいだい #ff5a1a、明るい所 #ffe9c0。
・窓の中は、横72×縦30のますで「目に残る光」を持つ。穴が通ったますに光を足し、毎回 exp(−経過秒÷0.2) を掛けて減らす。遅い時（1秒1.4回転まで）は、この残像だけで描く。
・元の絵は、左右にふり向きながら口を動かす人の顔（立体の形に左上から光を当てて計算）。
・時間（15秒で1周）：1秒12.5回転で、顔が見えている所から始める。1.2秒後から2.4秒かけて1秒0.16回転まで遅くすると、顔が消え、光る点が1つ、横に走って短い尾を引くだけになる。約2.6秒見せたら、4.2秒かけて速くする。線が増えて帯になり、また顔が現れる。
・速い時は、目に悪い明滅を避けるため、残像の計算を、ならした絵に近づける。1秒1.4回転から2.8回転にかけて、元の絵（横72×縦30のます、明るさ86%）を混ぜる割合を0から82%へなめらかに上げ、2.8回転から上は「残像18%＋元の絵82%」で表示する。
・左下に、円板全体の小さな図を置き、同じ角度で回す。窓の場所をだいだい色で示す。
・「回す速さ」のつまみ（0.1〜12.5回）を付ける。左上の1文は、今の速さと、速くしている途中か遅くしている途中かで決める（遅くする時は「顔がほどけて、線になる」、速くする時は「線が増えて、帯になる」「帯がつながり、顔になる」）。`,
  code:`// 円板が進んだ分だけ、穴の通り道に光を足す。整数が「何本目」、小数が横の位置
const from = turns * 30, to = (turns += speed * dt) * 30;
glow.forEach((v, i) => glow[i] = v * Math.exp(-dt / .2));      // 目に残る光は減っていく
for (let q = Math.floor(from); q <= to; q++){
  const line = q % 30, x0 = Math.max(0, from - q), x1 = Math.min(1, to - q);
  for (let x = Math.floor(x0 * 72); x < x1 * 72; x++)
    glow[line * 72 + x] += picture[line * 72 + x] * gain;       // gain：速いほど小さくする
}
// 速い時だけ、明滅を避けるため、ならした絵に近づける（1.4回転で0 → 2.8回転で82%）
const calm = .82 * smoothstep(1.4, 2.8, speed);
shown = glow.map((v, i) => v + (picture[i] * .86 - v) * calm);` });
SRC['穴の円板テレビ：光の点が、速くなると顔になる'] = { source:[['Le Televisor de John Logie Baird（Google Arts & Culture。円板は約50cm・30の穴・1分750回転・1秒12.5枚）', 'https://artsandculture.google.com/story/yAVRJNaRciGXKA'], ['Nipkow disk（Wikipedia。うずの穴が、1つずつ絵を切り取るしくみ。英語）', 'https://en.wikipedia.org/wiki/Nipkow_disk'], ['Prototype 30 lignes（Early Television。左から右・上から下に30本、ネオン灯の赤だいだい色。フランス語）', 'https://www.earlytelevision.org/dupouy/la-radiovision.fr/a-proto_30_lignes.html']], checked:'2026年12月23日', verify:'30の穴、1分750回転（1秒12.5回転）、絵が赤だいだい色になることは資料のとおりです。横に読む向きは3つ目の資料の試作機に合わせました（ベアードの受像機は、縦に読みます）。本物の絵は切手ほどの大きさで、見本では窓を大きく見せています。目に残る時間0.2秒は見本用の値です。速い時の顔は、残像だけで出した物ではありません。1秒に1.4回転から混ぜはじめ、2.8回転から上では、目に悪い明滅を避けるため、表示の82%を元の絵にしています。' };
/* ---------- 帯を巻いた円筒（3D） ---------- 1本の長い帯に、絵を横に1本ずつ続けて刷ってある。
   1周の長さ C が、絵の1本の長さと同じ時だけ、上下の段がそろう。段ごとのずれ＝（C−1本の長さ）×段の数。 */
items.push({ name:'帯を巻いた円筒：太さが合うと、絵が立つ', en:'Line Sync on a Wound Tape', h:460, wide:true, tags:['three.js', '同期', 'ずれ', '陶器の色'],
  desc:'1本の細長い帯を、円筒に巻いてあります。帯には、絵を横に1本ずつ切ってつないだ物が刷ってあります。<b>円筒の1周が、絵の1本と同じ長さになった時だけ、イルカがまっすぐ現れます</b>。太さが100分の1ちがうだけで、絵は斜めに流れ、らせんのしまになります。古いテレビで絵が斜めにくずれるのも、同じ理由です。受け取る側が1本の長さを間違えると、全部の行が少しずつずれるからです。ログインや接続がつながる瞬間の絵に向いています。',
  init:(el) => { let st = null, touched = false; const nar0 = el.clientWidth < 600, V = MX.view3(el, (S) => {
      const { T, box, scene, w } = S, nar = w < 600, say = caption(box, 'mx-s-video-gk'), N = 78, HT = nar ? 3.3 : 3.05, R0 = nar ? 1.24 : 2.06, all = S.group();
      // 絵：土の色の地に、黒いイルカと波。横は1周ぶんでつながる
      const TW = nar ? 2400 : 4096, THh = 1024, ink = '#1c1412', clay = '#c9693c', wht = '#f0dcc0', pic = sprite(TW, THh, 1, (g) => { const Q = rng(12); g.fillStyle = clay; g.fillRect(0, 0, TW, THh); for (let i = 0; i < 2600; i++){ g.fillStyle = Q() < .5 ? 'rgba(120,50,22,.10)' : 'rgba(255,190,130,.10)'; g.fillRect(Q() * TW, Q() * THh, 4 + Q() * 50, 1 + Q() * 3); }
        const key = (y, s) => { const k = TW / Math.round(TW / (s * 6)), u = k / 6; g.strokeStyle = ink; g.lineWidth = u * .92; g.lineJoin = 'miter'; g.lineCap = 'butt'; for (let x = -k; x < TW + k; x += k){ g.beginPath(); g.moveTo(x, y + u * 4); g.lineTo(x, y); g.lineTo(x + u * 4, y); g.lineTo(x + u * 4, y + u * 2.9); g.lineTo(x + u * 2, y + u * 2.9); g.lineTo(x + u * 2, y + u * 1.6); g.stroke(); g.beginPath(); g.moveTo(x - u * .46, y + u * 4.45 - u * .46); g.lineTo(x + k + u * .46, y + u * 4.45 - u * .46); g.stroke(); } };
        g.fillStyle = ink; g.fillRect(0, 0, TW, 26); g.fillRect(0, 38, TW, 7); key(68, 17); g.fillRect(0, 172, TW, 7); g.fillRect(0, 190, TW, 7); g.fillRect(0, THh - 26, TW, 26); g.fillRect(0, THh - 45, TW, 7);
        // 走る波
        const nW = nar ? 18 : 28, lw = TW / nW, by = THh - 62, wh = 128; g.fillRect(0, by - 22, TW, 40); for (let i = -1; i <= nW; i++){ const x = i * lw; g.beginPath(); g.moveTo(x, by); g.bezierCurveTo(x + lw * .3, by - 6, x + lw * .34, by - wh, x + lw * .78, by - wh); g.bezierCurveTo(x + lw * 1.1, by - wh, x + lw * 1.14, by - wh * .5, x + lw * .9, by - wh * .46); g.bezierCurveTo(x + lw * .76, by - wh * .46, x + lw * .74, by - wh * .68, x + lw * .88, by - wh * .68); g.bezierCurveTo(x + lw * .8, by - wh * .88, x + lw * .56, by - wh * .7, x + lw * .6, by - wh * .42); g.bezierCurveTo(x + lw * .64, by - wh * .14, x + lw * .9, by - 4, x + lw * 1.2, by); g.closePath(); g.fill(); }
        // イルカ：背骨の線に太さを付けて、1つながりの形にする
        const dolphin = (cx, cy, L, a0, bend) => { const P = [], n = 44; let x = 0, y = 0; for (let i = 0; i <= n; i++){ const u = i / n, a = a0 + bend * (u - .42) + (u > .72 ? -1.5 * (u - .72) : 0); P.push([x, y, a]); x -= Math.cos(a) * L / n; y -= Math.sin(a) * L / n; } const mx = P[20][0], my = P[20][1];
          const th = (u) => L * (u < .1 ? .012 + .3 * u * (.55 + 3.2 * u) : .114 * Math.pow(Math.sin(PI * Math.pow(inv(-.12, 1.07, u), .72)), .92) + .004), at = (u, k, side) => { const p = P[Math.min(n, Math.round(u * n))], q = th(u) * k * side; return [cx + p[0] - mx - Math.sin(p[2]) * q, cy + p[1] - my + Math.cos(p[2]) * q, p[2]]; };
          const fin = (u, side, l, sweep, base) => { const a = at(u - base, .8, side), b = at(u + base, .8, side), m = at(u, 1, side), ang = m[2] + side * PI / 2, tip = [m[0] + Math.cos(ang) * l - Math.cos(m[2]) * sweep, m[1] + Math.sin(ang) * l - Math.sin(m[2]) * sweep]; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + tip[0]) / 2 + Math.cos(ang) * l * .24, (a[1] + tip[1]) / 2 + Math.sin(ang) * l * .24, tip[0], tip[1]); g.quadraticCurveTo((b[0] + tip[0]) / 2 + Math.cos(m[2]) * sweep * .4, (b[1] + tip[1]) / 2 + Math.sin(m[2]) * sweep * .4, b[0], b[1]); g.closePath(); g.fill(); };
          g.fillStyle = ink; fin(.43, -1, L * .115, L * .1, .062); fin(.29, 1, L * .13, L * .12, .035); const e = P[n], ex = cx + e[0] - mx, ey = cy + e[1] - my; for (const s of [-1, 1]){ const a = e[2] + PI + s * .95; g.beginPath(); g.moveTo(ex + Math.cos(e[2]) * L * .05, ey + Math.sin(e[2]) * L * .05); g.quadraticCurveTo(ex + Math.cos(a - s * .5) * L * .1, ey + Math.sin(a - s * .5) * L * .1, ex + Math.cos(a + s * .25) * L * .19, ey + Math.sin(a + s * .25) * L * .19); g.quadraticCurveTo(ex + Math.cos(a - s * .2) * L * .05, ey + Math.sin(a - s * .2) * L * .05, ex + Math.cos(e[2] + PI) * L * .035, ey + Math.sin(e[2] + PI) * L * .035); g.closePath(); g.fill(); }
          g.beginPath(); for (let i = 0; i <= n; i++){ const p = at(i / n, 1, -1); g.lineTo(p[0], p[1]); } for (let i = n; i >= 0; i--){ const p = at(i / n, 1, 1); g.lineTo(p[0], p[1]); } g.closePath(); g.fill();
          g.strokeStyle = wht; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); for (let u = .2; u < .8; u += .02){ const p = at(u, .52, 1); g.lineTo(p[0], p[1]); } g.stroke(); g.strokeStyle = clay; g.lineWidth = 5; g.beginPath(); for (let u = .012; u < .13; u += .01){ const p = at(u, .22, 1); g.lineTo(p[0], p[1]); } g.stroke(); const o = at(.155, .22, -1); g.fillStyle = clay; g.beginPath(); g.arc(o[0], o[1], 11, 0, TAU); g.fill(); g.fillStyle = ink; g.beginPath(); g.arc(o[0], o[1], 5, 0, TAU); g.fill(); };
        for (const o of [-TW, 0, TW]){ const k = nar ? 4 : 6, big = nar ? 1.05 : 1.2, q = TW / k; for (let i = 0; i < k; i++) i % 2 ? dolphin(o + (i + .5) * q, 600, 540 * big, -.5, -1.0) : dolphin(o + (i + .5) * q, 450, 620 * big, .42, -1.3); } });
      const tex = new T.CanvasTexture(pic); tex.colorSpace = T.SRGBColorSpace; tex.wrapS = T.RepeatWrapping; tex.wrapT = T.ClampToEdgeWrapping; tex.anisotropy = 8;
      const U = { uN:{ value:N }, uC:{ value:1.02 } }, mat = new T.MeshStandardMaterial({ map:tex, roughness:.78 });
      mat.onBeforeCompile = (s) => { s.uniforms.uN = U.uN; s.uniforms.uC = U.uC; s.fragmentShader = 'uniform float uN, uC; float gAc;\n' + s.fragmentShader.replace('#include <map_fragment>', `
          float vv = vMapUv.y * uN - vMapUv.x, nn = floor(vv); gAc = vv - nn;              // 何段目か・帯の幅の中の場所
          float along = (nn + vMapUv.x - uN * .5) * uC + uN * .5, ln = floor(along);          // 帯のはしからの長さ（絵の1本を1とする）
          vec2 pu = vec2(along - ln, (ln + gAc + along - ln) / uN);   // 帯は1周で1段のぼるので、その分だけ絵をずらして刷ってある
          vec4 tx = textureGrad(map, pu, dFdx(vMapUv), dFdy(vMapUv));
          float cut = smoothstep(0., .07, gAc) * smoothstep(1., .93, gAc); tx.rgb *= mix(.42, 1., cut) * (.97 + .06 * fract(sin(ln * 12.98) * 43758.5)); if (pu.y < 0. || pu.y > 1.) tx.rgb = vec3(.55, .13, .045); diffuseColor *= tx;`)
        .replace('#include <normal_fragment_maps>', `vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz); normal = normalize(normal + up * (gAc - .5) * .55 * smoothstep(0., .1, min(gAc, 1. - gAc) + .04));`); };
      const cg = new T.CylinderGeometry(R0, R0, HT, 128, 1, true), cyl = S.add(cg, mat, all);
      const wood = S.mat('#7a4a2a', .5), dark = S.mat('#3a2417', .6), gold = S.mat('#d9a441', .35, .7), core = []; for (const s of [-1, 1]){ const a = S.cyl(R0, .12, wood, 96, all); a.position.y = s * (HT / 2 + .06); const rg0 = S.cyl(R0 + .012, .035, gold, 96, all); rg0.position.y = s * (HT / 2 + .06);   /* ふたは、ぴったりの太さのまま変えない（くらべる目印） */ const b = S.cyl(.3, .5, dark, 48, all); b.position.y = s * (HT / 2 + .3); core.push(a); }
      // 帯のはし：上の段から外へほどけて、くるりと巻く
      const n = 60, rp = new Float32Array((n + 1) * 6), ru = new Float32Array((n + 1) * 4), ri = []; for (let i = 0; i <= n; i++){ ru.set([i / n * .3, 1, i / n * .3, .987], i * 4); if (i < n){ const k = i * 2; ri.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const rg = new T.BufferGeometry(), ra = new T.BufferAttribute(rp, 3); rg.setAttribute('position', ra); rg.setAttribute('uv', new T.BufferAttribute(ru, 2)); rg.setIndex(ri); const tail = S.add(rg, new T.MeshStandardMaterial({ color:'#c9693c', roughness:.8, side:T.DoubleSide }), all); tail.frustumCulled = false;
      const bh = HT / N; { let a = 0, x = 0, z = R0 + .012; for (let i = 0; i <= n; i++){ const u = i / n; rp.set([x, HT / 2 - bh * .04 - u * u * .12, z, x, HT / 2 - bh * 1.04 - u * u * .12, z], i * 6); a += u < .25 ? .015 : .015 + (u - .25) * .5; x += Math.cos(a) * .042; z += Math.sin(a) * .042; } rg.computeVertexNormals(); }
      let c = 1.016; const TH = 7; const LOOP = 14, auto = (t) => track([[0, 1.016], [3.4, 1], [6.4, 1], [9.2, .988], [10.8, .988], [14, 1.016]], t % LOOP, ease.inOutSine);
      S.sim = (dt, t) => { c = touched ? damp(c, 1 + st.c / 100, 5, dt) : auto(t); U.uC.value = c; all.rotation.y = -.35 + t * .16; const k = 1 + (c - 1) * TH; cyl.scale.set(k, 1, k);  tail.position.z = 0; tail.scale.set(k, 1, k); };
      S.sim(0, 0);
      S.frame = () => { const e = (c - 1) * 100, off = Math.abs(c - 1) * N; if (!touched) follow(el, 0, Math.round(e * 100) / 100, (e > .005 ? '＋' : e < -.005 ? '−' : '') + Math.abs(e).toFixed(2) + '%');
        say((off < .06 ? 'ぴったり。絵が立った' : off < .45 ? (e > 0 ? 'もう少しで、まっすぐ' : '1周が少し短い。逆にかたむく') : e > 0 ? '1周が長い。絵が流れる' : '1周が短い。逆へ流れる') + `<small>${box.clientWidth < 600 ? '' : '1周の長さの'}ちがい ${Math.abs(e).toFixed(2)}%</small>`); };
    }, { cam:nar0 ? [0, .9, 11.2] : [0, .8, 9.9], target:[nar0 ? 0 : -.0, nar0 ? .12 : 0, 0], fov:nar0 ? 27 : 25, fit:nar0 ? .62 : 1.5, env:.5, sun:2.9, sunAt:[-5, 5, 6], sunColor:0xfff0dc, shadow:4, exposure:1.02, bg:'linear-gradient(100deg, #dcd6c9, #b9b3a6)', still:5, cls:'mx-s-video-tall', label:'赤茶色の帯を巻いた円筒。段がずれて斜めのしまになっていた絵が、太さが合うとまっすぐなイルカと波になる' });
    st = MX.panel(el, [['c', '1周の長さ', -3, 3, .02, 1.6, v => (v > 0 ? '＋' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2) + '%']], () => { touched = true; }); return V; },
  recipe:[['帯', '円筒に78段。段の幅0.039、すき間は暗い線。1周で1段のぼる'], ['ずれ', '段ごとに（1周の長さ − 絵の1本の長さ）ずつ。真ん中の段で合わせる'], ['1周の長さ', '14秒で1周。＋1.6% → 3.4秒で0% → 3秒そのまま → −1.2% → はじめへ。太さの見た目は7倍に強めた（＋1.6%で、約1割太い）'], ['太さの目印', '上下の木のふた（金の線）は、ぴったりの太さのまま変えない。帯がふたより出ていれば太すぎ、引っこんでいれば細すぎ'], ['回り方', '1秒に0.16ラジアン（約9度）'], ['絵', 'イルカ6頭（スマホ4頭）、上に回る角の模様、下に波の模様'], ['色', '土 #c9693c、墨 #1c1412、白 #f0dcc0、背景 #dcd6c9〜#b9b3a6']], reduce:'絵がまっすぐ立った1枚で止めます。つまみは使えます。', prompt:`「1本の長さが合わないと、絵が斜めにくずれる」という映像の同期のしくみを、帯を巻いた円筒で見せる three.js の見本を作ってください。
・明るい石の色の背景 #dcd6c9〜#b9b3a6 に、たての円筒（半径2.06、高さ3.05）を1つ。上下に、ぴったりの太さの木のふた（金の線）があり、これは太さを変えない。帯の円筒だけが、ふたより太くなったり細くなったりする（見た目は7倍に強める）。左上から、暖かい光を1つ当てる。
・円筒には、細い帯が78段、すき間なく巻いてある。帯は1周で1段のぼる、らせん。段ごとに細い影の線を入れ、少しふくらんで見せる。上のはしは、くるりとほどけている。
・帯の色は土の色 #c9693c。墨の色 #1c1412 で、はねるイルカ、上に角のうずの連続模様、下に走る波の模様を描く。絵は円筒1周でつながる。
・絵は「横に細長く78本に切り、1本の帯につないだ物」として扱う。帯のはしからの長さ s（絵の1本＝1）を計算し、s の整数部分を何本目か、小数部分を横の位置として、絵の色を読む。シェーダーで行う。
・円筒の1周の長さ C を変える。C＝1なら全部の段がそろって絵が立つ。C が1.6%長いと、段ごとに1.6%ずつずれて、絵は斜めのしまになる。真ん中の段は動かさない。
・時間（14秒で1周）：＋1.6%から始め、3.4秒で0%へ。絵がまっすぐ立つ所を3秒見せる。続けて −1.2% まで細くして逆へ傾け、はじめに戻す。円筒は1秒に約9度、ゆっくり回す。
・「1周の長さ」のつまみ（−3〜＋3%）を付ける。左上の1文は、いまのずれから決める。
・実在の壺や作品の絵柄は写さない。`, code:`// 円筒の表面の場所（uv）から、帯のはしからの長さを出して、絵を読む（フラグメントシェーダー）
float v = uv.y * rows - uv.x;                 // 帯は1周で1段のぼる
float turn = floor(v), inTape = v - turn;     // 何周目か・帯の幅の中の場所
float s = (turn + uv.x - rows * .5) * C + rows * .5;   // C：1周の長さ ÷ 絵の1本の長さ
float line = floor(s), x = s - line;          // 何本目か・その横の位置
vec3 color = texture2D(picture, vec2(x, (line + inTape + x) / rows)).rgb;` });
SRC['帯を巻いた円筒：太さが合うと、絵が立つ'] = { source:[['Scytale（Wikipedia。帯を棒に巻き、同じ太さの棒の時だけ読める、昔のギリシャの暗号。英語）', 'https://en.wikipedia.org/wiki/Scytale'], ['Putting pictures on the wire in the 1930s（Hackaday。同じ速さで回る2つの円筒で写真を送るしくみ。英語）', 'https://hackaday.com/2023/04/25/retrotechtacular-putting-pictures-on-the-wire-in-the-1930s']], checked:'2026年12月23日', verify:'帯を巻いた棒の太さが合う時だけ読める、という考えは1つ目の資料の道具と同じです。2つ目の記事では、写真を送る2つの円筒は同じ速さで回る必要があると説明され、読者のコメント欄に、ずれると絵が平行四辺形に傾くとあります。その2つを1つにまとめた、説明のための見本です。本物の帯や円筒の写しではありません。円筒の太さの変わり方は、見えるように7倍に強めました。' };
/* ---------- カメラとモニターの合わせ鏡（シェーダー＋絵のくり返し） ----------
   カメラの絵を何枚か前まで取っておき、少し前の絵をモニターの画面にはる。はった絵をまたカメラが写すので、廊下が奥へ続く。 */
items.push({ name:'カメラとモニターの合わせ鏡：奥ほど昔が映る', en:'Video Feedback', h:470, wide:true, tags:['シェーダー', 'くり返し', '遅れ', 'スタジオ'],
  desc:'カメラで、そのカメラの絵が映っているモニターを写します。すると、モニターの中にモニターが、奥へ奥へと続きます。カメラを少し傾けると、<b>1まい奥へ行くごとに同じ角度ずつ回るので、廊下が巻き貝のように巻きます</b>。つり下げた赤い輪は、奥の画面ほど少し前の姿です。1回映すたびに、わずかに遅れるからです。はじまりのない、くり返しの世界なので、音楽の映像や、待ち時間の画面に向いています。',
  init:(el) => { let st = null, touched = false; const V = MX.view3(el, (S) => {
      const { T, G, box, scene, cam, w, h, dpr, offs } = S, nar = w < 600, say = caption(box, 'mx-s-video-stu'), AS = 16 / 9, RW = nar ? 760 : 1100, RH = Math.round(RW / AS), D = 11, rts = Array.from({ length:D + 1 }, () => new T.WebGLRenderTarget(RW, RH, { minFilter:T.LinearFilter, magFilter:T.LinearFilter, depthBuffer:false })); offs.push(() => rts.forEach(r => r.dispose()));
      S.tone = T.NoToneMapping;
      const U = { uOld:{ value:null }, uA:{ value:.1 }, uS:{ value:.7 }, uP:{ value:new T.Vector4() }, uV:{ value:new T.Vector2(1, 1) } };
      const frag = `precision highp float; varying vec2 vU; uniform sampler2D uOld; uniform float uA, uS; uniform vec4 uP; uniform vec2 uV;
        float rb(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
        float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){ vec2 p = (vU - .5) * uV; float c = cos(uA), s = sin(uA); vec2 q = mat2(c, -s, s, c) * p;   // 部屋ごと傾いて見える
          float px = fwidth(p.y) * 1.2; vec2 hs = vec2(${(AS / 2).toFixed(4)}, .5) * uS; float bz = .03;
          // 黄土色の壁と、床
          vec3 col = mix(vec3(.90, .62, .20), vec3(.70, .41, .10), smoothstep(-.1, .95, length(q - vec2(-.45, .28)))); float fl = smoothstep(px, -px, q.y + .455); col = mix(col, vec3(.33, .16, .09) * (1. + .5 * (q.x * -.5 + .3)), fl);
          float sh = rb(q - vec2(.035, -.04), hs + bz, .03); col *= mix(.42, 1., smoothstep(-.02, .09, sh));
          // 足
          float ft = max(abs(q.x) - .16 + (q.y + hs.y) * -.25, max(q.y + hs.y, -(q.y + .47))); col = mix(col, vec3(.24, .13, .09), smoothstep(px, -px, ft));
          // クリーム色の箱
          float b = rb(q, hs + bz, .028), e = rb(q, hs, .012); if (b < px){ vec2 n = vec2(rb(q + vec2(.002, 0.), hs + bz, .028) - b, rb(q + vec2(0., .002), hs + bz, .028) - b) / .002; float bev = smoothstep(-.012, 0., b); vec3 cs = vec3(.94, .89, .78) * (.86 + .16 * dot(n, vec2(-.5, .86)) * bev + .1 * (q.y / hs.y) * .5); float inn = smoothstep(.007, 0., e); cs *= mix(1., .3, inn); col = mix(col, cs, smoothstep(px, -px, b)); }
          // 画面：少し前にカメラが写した絵。映すたびに、少しだけ青緑へ寄り、暗くなる
          vec2 t = q / hs * .5 + .5; vec3 o = texture2D(uOld, t).rgb; o = pow(o, vec3(1.10, 1.02, .985)) * vec3(.965, .985, .99) + vec3(0., .006, .012); col = mix(col, o, smoothstep(px, -px, e));
          vec2 g = q / hs; col += .035 * smoothstep(.02, -.02, abs(g.x * .6 + g.y - .55) - .16) * smoothstep(px, -px, e);
          // 手前につるした、赤い輪と紺の玉
          vec2 P1 = uP.xy, P2 = uP.zw, A1 = vec2(-.06, .62), A2 = vec2(.2, .62); vec2 d1 = P1 - A1, d2 = P2 - A2; float l1 = abs((q.x - A1.x) * d1.y - (q.y - A1.y) * d1.x) / length(d1), l2 = abs((q.x - A2.x) * d2.y - (q.y - A2.y) * d2.x) / length(d2);
          float r1 = length(q - P1), r2 = length(q - P2); col = mix(col, vec3(.13, .07, .05), smoothstep(.0022 + px, .0022, l1) * step(P1.y + .1, q.y)); col = mix(col, vec3(.13, .07, .05), smoothstep(.0022 + px, .0022, l2) * step(P2.y, q.y));
          float tor = abs(r1 - .092) - .026; if (tor < px){ vec2 rd = (q - P1) / r1 * sign(r1 - .092) * clamp(abs(r1 - .092) / .026, 0., 1.); float z = sqrt(max(0., 1. - dot(rd, rd))), L = max(0., dot(vec3(rd, z), vec3(-.45, .6, .66))); vec3 k = vec3(.86, .14, .07) * (.32 + .85 * L) + vec3(1., .85, .7) * pow(L, 26.) * .55; col = mix(col, k, smoothstep(px, -px, tor)); }
          if (r2 < .052 + px){ vec2 rd = (q - P2) / .052; float z = sqrt(max(0., 1. - dot(rd, rd))), L = max(0., dot(vec3(rd, z), vec3(-.45, .6, .66))); vec3 k = vec3(.10, .20, .46) * (.35 + .9 * L) + vec3(.8, .9, 1.) * pow(L, 30.) * .6; col = mix(col, k, smoothstep(.052 + px, .052 - px, r2)); }
          gl_FragColor = vec4(col, 1.); }`;
      const mk = () => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms:U, depthTest:false, vertexShader:'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader:frag })); m.frustumCulled = false; return m; };
      const s2 = new T.Scene(), q2 = mk(); s2.add(q2); scene.add(mk()); offs.push(() => { q2.geometry.dispose(); q2.material.dispose(); });
      // カメラの絵（16:9）を、見本の枠いっぱいに切り取って見せる
      const asp = w / h, full = new T.Vector2(AS, 1), crop = asp > AS ? new T.Vector2(AS, AS / asp) : new T.Vector2(asp, 1); let i = 0, a = 0, sc = .7;
      const LOOP = 20, step = (dt, t) => { const u = t % LOOP, ta = touched ? st.a : track([[0, 9], [3.5, 15], [7.5, 0], [9, 0], [13.5, -13], [16, -13], [20, 9]], u, ease.inOutSine), ts = touched ? st.s / 100 : .7 + .045 * Math.sin(t * TAU / LOOP * 2 + 1); a = touched ? damp(a, ta, 4, dt) : ta; sc = touched ? damp(sc, ts, 4, dt) : ts;
        U.uA.value = a * PI / 180; U.uS.value = sc; const p1 = (nar ? .3 : .42) * Math.sin(t * 1.9 + .8), p2 = .3 * Math.sin(t * 2.6 + 2.2), L1 = .55, L2 = .84; U.uP.value.set(-.06 + Math.sin(p1) * L1, .62 - Math.cos(p1) * L1, .2 + Math.sin(p2) * L2, .62 - Math.cos(p2) * L2);
        U.uOld.value = rts[mod(i + 1, D + 1)].texture; U.uV.value.copy(full); const r = G.r; r.toneMapping = T.NoToneMapping; r.setRenderTarget(rts[i]); r.render(s2, cam); r.setRenderTarget(null); U.uOld.value = rts[mod(i + 1, D + 1)].texture; i = (i + 1) % (D + 1); };
      for (let k = 0; k < 130; k++) step(1 / 60, k / 60 - 130 / 60 + LOOP);
      S.sim = step; S.frame = () => { U.uOld.value = rts[mod(i, D + 1)].texture; U.uV.value.copy(crop); if (!touched){ follow(el, 0, Math.round(a), Math.round(a) + '°'); follow(el, 1, Math.round(sc * 100), Math.round(sc * 100) + '%'); }
        const q = Math.abs(a); say((q < 1.5 ? 'まっすぐ写すと、長い廊下' : q < 7 ? '傾けると、廊下が巻きはじめる' : '巻き貝のように、奥へ巻いていく') + `<small>${q < 1.5 ? '奥の輪ほど、少し前の姿' : `1まい奥へ行くごとに ${q.toFixed(0)}°回る`}</small>`); };
    }, { orbit:false, sun:false, env:0, still:3.4, cls:'mx-s-video-tall', label:'黄土色の部屋に置いたモニターの中に、同じモニターが何重にも映り、傾きながら奥へ巻いていく。手前の赤い輪も奥まで並ぶ' });
    st = MX.panel(el, [['a', 'カメラの傾き', -30, 30, 1, 9, v => v + '°'], ['s', '画面の大きさ', 50, 90, 1, 70, v => v + '%']], () => { touched = true; }); return V; },
  recipe:[['絵のくり返し', 'カメラの絵（16:9、横1100点。スマホ760点）を12枚取っておき、11枚前（約0.18秒前）の絵をモニターの画面にはる'], ['傾き', '20秒で1周。9° → 15° → 0° → −13° → 9°。奥へ1まい行くごとに、この角度ずつ回る'], ['画面の大きさ', 'カメラの絵の幅の 65.5〜74.5%。奥の画面は、この割合ずつ小さくなる'], ['輪と玉', '振り子のように左右へ24°と17°（スマホの輪は17°）。3.3秒と2.4秒で1往復'], ['色の変わり方', '1回映すたびに、赤を3.5%、緑を1.5%、青を1%弱くする。奥ほど青緑へ寄る'], ['色', '壁 #e69e33〜#b3691a、床 #54291a、箱 #f0e3c7、輪 #db2412、玉 #1a3375']], reduce:'廊下が巻いた1枚で止めます。つまみは使えます。', prompt:`カメラが、自分の絵の映ったモニターを写す「合わせ鏡」の映像を、WebGL で作ってください。奥へ巻いていく廊下が主役です。
・黄土色の壁 #e69e33〜#b3691a と、こげ茶の床 #54291a の撮影スタジオ。真ん中に、クリーム色 #f0e3c7 の細いふちのモニター（画面は16:9）を置く。左上から暖かい光、壁に影。
・手前に、細いひもでつるした赤い輪 #db2412 と、紺の玉 #1a3375。振り子のように、別々の速さで左右にゆれる（3.3秒と2.4秒で1往復）。
・しくみ：毎コマ、この部屋の絵を、画面に出さない絵（横1100点）に描いて、12枚まで順番に取っておく。モニターの画面には、11枚前（約0.18秒前）の絵をはる。はった絵をまた写すので、モニターの中にモニターが続く。何枚も手で描いて並べる方法は使わない。
・カメラを角度 a だけ傾けると、部屋全体が a だけ回って写る。1まい奥へ行くごとに a ずつ回り、廊下は巻き貝の形になる。
・画面の大きさは、カメラの絵の幅の約70%。小さくすると廊下が早く縮み、大きくすると長く続く。
・1回映すたびに、赤を3.5%、緑を1.5%、青を1%弱くし、奥ほど青緑へ寄せる。白くとんだり、明滅したりしないようにする。
・時間（20秒で1周）：傾き9°から始めて15°で強く巻き、0°でまっすぐな廊下になり、逆へ −13°、また9°へ。ゆっくり動かす。傾きの変化も、手前から奥へ順に伝わる。
・「カメラの傾き」（−30〜30°）と「画面の大きさ」（50〜90%）のつまみを付ける。左上の1文は、今の傾きから決める。
・スマホでは、同じ絵の真ん中を縦長に切り取って見せる。`, code:`// frames：取っておいた絵。いちばん古い絵を、モニターの画面にはって描く
const oldest = frames[(i + 1) % frames.length];
room.uniforms.screen.value = oldest.texture;    // 画面の中＝少し前のカメラの絵
room.uniforms.tilt.value = angle;               // 部屋ごと傾けて写す
renderer.setRenderTarget(frames[i]);            // 画面には出さず、次のために取っておく
renderer.render(roomScene, camera);
renderer.setRenderTarget(null);
i = (i + 1) % frames.length;` });
SRC['カメラとモニターの合わせ鏡：奥ほど昔が映る'] = { source:[['Video feedback（Wikipedia。カメラを自分のモニターへ向けると起こること、1周に最低1コマの遅れがあること。英語）', 'https://en.wikipedia.org/wiki/Video_feedback'], ['Space-Time Dynamics in Video Feedback（J. P. Crutchfield、1984年の論文の紹介ページ。英語）', 'https://csc.ucdavis.edu/~chaos/chaos/pubs/stdvf-title.html']], checked:'2026年12月23日', verify:'カメラを自分のモニターへ向けて作ること、1周するたびに最低1コマ遅れることは、1つ目の資料のとおりです。2つ目は論文のあらましだけを読みました。角度と大きさがくり返し掛かって巻くことは、このしくみから計算で出した物です。遅れは、見えるように約0.18秒と長めにしました。奥ほど青緑へ寄る色は見本用です。本物で画面を大きく写しすぎると、明るさが強まって、ちがう模様や明滅が出ることがあります。' };
/* ---------- 4色の網点（シェーダー） ---------- 元の絵を4色の量に分け、版ごとに傾けた網目の、点の大きさにする。
   近すぎると点しか見えず、離れると絵になる。刷る順は 黄 → 赤 → 青 → 黒。 */
items.push({ name:'4色の点：近づくと模様、離れるとみかん', en:'Four-Color Halftone', h:460, wide:true, tags:['シェーダー', '網点', '印刷', 'ズーム'],
  desc:'色の付いた写真も、印刷物では<b>青・赤・黄・黒の4色の点</b>だけでできています。点の色はどれも同じ濃さで、ちがうのは大きさだけです。虫めがねで見る近さから始めると、丸い模様にしか見えません。離れていくと、点が目の中でまざり、ある所で急に、みかんの皮のつやや葉の緑に変わります。細かい物を集めて1つの絵にする見せ方は、参加した人の写真を集めた表紙や、紙の本らしさを出したい画面に使えます。',
  init:(el) => { let st = null, touched = false; const V = shade(el, `uniform sampler2D uTex;
      vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
      float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + 1.), f.x), f.y); } float gr(vec2 q){ return .4 * ns(q) + .35 * ns(rot(q, .7) * 2.7 + 5.) + .25 * ns(rot(q, 1.9) * 6.1); }
      vec4 sep(vec2 q){ vec3 c = texture2D(uTex, clamp(q / vec2(uAs, 1.), .001, .999)).rgb; float k = 1. - max(c.r, max(c.g, c.b)); vec3 w = (1. - c - k) / max(1. - k, .001); return vec4(clamp(w * (1. - k * .25), 0., 1.), smoothstep(.12, 1., k)); }
      // 1色の版。網目の真ん中で元の絵の量を読み、同じ広さの丸にする
      float plate(vec2 q, float a, vec4 pick, float aa, vec2 off){ vec2 g = rot(q + off, a) * uN, id = floor(g) + .5; float m = 0.; for (int i = 0; i < 4; i++){ vec2 o = vec2(i == 1 || i == 3 ? sign(g.x - id.x) : 0., i > 1 ? sign(g.y - id.y) : 0.); vec2 ce = id + (o.x == 0. && i == 1 ? vec2(1., 0.) : o); float v = dot(sep(rot(ce / uN, -a)), pick); float r = v < .72 ? sqrt(v / 3.14159) : mix(.479, .72, (v - .72) / .28); float d = length(g - ce) + (ns(g * 5. + a * 9.) - .5) * .035; m = max(m, smoothstep(r + aa, r - aa, d) * step(.012, v)); } return m; }
      void mainImage(out vec4 o, in vec2 px){ vec2 p = (px / uRes - .5) * vec2(uRes.x / uRes.y, 1.) * uZ, q = uC + p; float aa = clamp(uZ / uRes.y * uN * .75, .015, .7), far = smoothstep(.55, 1.05, uZ / uRes.y * uN * 2.2);
        vec3 paper = vec3(.965, .945, .895) * (1. - .06 * gr(q * uN * 2.) * (1. - far) - .02 * ns(q * 40.)); vec3 c = paper; float e = uOff / uN;
        float y = plate(q, 0., vec4(0., 0., 1., 0.), aa, vec2(0.)), m = plate(q, 1.309, vec4(0., 1., 0., 0.), aa, vec2(e, -.6 * e)), cy = plate(q, .2618, vec4(1., 0., 0., 0.), aa, vec2(-e, -.3 * e)), k = plate(q, .7854, vec4(0., 0., 0., 1.), aa, vec2(.3 * e, e));
        float g = .92 + .12 * gr(q * uN * 1.7); c *= mix(vec3(1.), vec3(1., .885, .07) * g, y * uI.x); c *= mix(vec3(1.), vec3(.905, .13, .43) * g, m * uI.y); c *= mix(vec3(1.), vec3(.02, .60, .85) * g, cy * uI.z); c *= mix(vec3(1.), vec3(.13, .12, .13), k * uI.w);
        o = vec4(c, 1.); }`,
    { dpr:2, uniforms:{ uZ:.1, uC:[.8, .5], uN:150, uOff:.0, uAs:1.6, uI:[1, 1, 1, 1] }, still:9.5, cls:'mx-s-video-tall', label:'青・赤・黄・黒の丸い点の模様から離れていくと、葉の付いたみかんと切り口の絵になる',
      setup:(S) => { const { T, U, box } = S, w = box.clientWidth, h = box.clientHeight, nar = w < 600, say = caption(box, 'mx-s-video-ht'), asp = w / h;
        // 元の絵：みかん2つと、半分に切った物。光と影の付いた、ふつうの色の絵
        const TW = nar ? 960 : 1760, TH = nar ? 1280 : 800, AS = TW / TH, src = sprite(TW, TH, 1, (g) => { const Q = rng(8), bg = g.createLinearGradient(0, 0, TW, TH); bg.addColorStop(0, '#bfe0df'); bg.addColorStop(.6, '#86c3cb'); bg.addColorStop(1, '#4e98ab'); g.fillStyle = bg; g.fillRect(0, 0, TW, TH);
          const shadow = (x, y, rx, ry) => { g.save(); g.filter = 'blur(22px)'; g.fillStyle = 'rgba(12,58,86,.62)'; g.beginPath(); g.ellipse(x, y, rx, ry, -.12, 0, TAU); g.fill(); g.restore(); };
          const fruit = (x, y, r, near = []) => { g.save(); g.beginPath(); g.ellipse(x, y, r * 1.06, r * .95, 0, 0, TAU); g.clip(); const k = g.createRadialGradient(x - r * .38, y - r * .42, r * .05, x - r * .1, y - r * .08, r * 1.2); k.addColorStop(0, '#ffc04a'); k.addColorStop(.35, '#fb8a12'); k.addColorStop(.7, '#e2590a'); k.addColorStop(.92, '#a8300a'); k.addColorStop(1, '#7a2010'); g.fillStyle = k; g.fillRect(x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
            for (let i = 0; i < 900; i++){ const a = Q() * TAU, q = Math.sqrt(Q()) * r, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q; g.fillStyle = Q() < .5 ? 'rgba(150,50,0,.28)' : 'rgba(255,215,120,.3)'; g.beginPath(); g.arc(X, Y, r * (.006 + Q() * .009), 0, TAU); g.fill(); } g.filter = 'blur(9px)'; g.fillStyle = 'rgba(255,250,232,.95)'; g.beginPath(); g.ellipse(x - r * .4, y - r * .45, r * .17, r * .1, -.7, 0, TAU); g.fill(); g.filter = 'none'; g.globalCompositeOperation = 'multiply'; for (const [X, Y, R] of near){ const s = g.createRadialGradient(X + R * .06, Y + R * .08, R * .9, X + R * .06, Y + R * .08, R * 1.42); s.addColorStop(0, 'rgba(150,46,8,.95)'); s.addColorStop(.35, 'rgba(196,84,22,.62)'); s.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = s; g.fillRect(x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2); } g.restore(); };   // となりの実の影は、その実の丸みに沿って、皮の色のまま暗くする
          const leaf = (x, y, L, a, c1, c2) => { g.save(); g.translate(x, y); g.rotate(a); const shp = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .25, -L * .3, L * .7, -L * .3, L, 0); g.bezierCurveTo(L * .7, L * .22, L * .25, L * .24, 0, 0); g.closePath(); }; g.save(); g.translate(18, 26); g.filter = 'blur(12px)'; g.fillStyle = 'rgba(30,40,20,.5)'; shp(); g.fill(); g.restore(); const k = g.createLinearGradient(0, -L * .25, 0, L * .22); k.addColorStop(0, c1); k.addColorStop(.52, c2); k.addColorStop(.55, c1); k.addColorStop(1, c2); g.fillStyle = k; shp(); g.fill(); g.save(); shp(); g.clip(); g.strokeStyle = 'rgba(214,236,150,.75)'; g.lineWidth = L * .012; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .5, -L * .04, L, 0); g.stroke(); g.lineWidth = L * .006; for (let i = 1; i < 8; i++){ const X = L * i / 8.4; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(X, -L * .015); g.quadraticCurveTo(X + L * .08, s * L * .1, X + L * .17, s * L * .24); g.stroke(); } } g.restore(); g.restore(); };
          const M = nar ? { f:[540, 520, 285], s:[400, 900, 290] } : { f:[1010, 415, 236], s:[560, 440, 268], b:[1440, 520, 205] }; const [X, Y, R] = M.s; for (const q of [M.b, M.f]) if (q) shadow(q[0] + q[2] * .42, q[1] + q[2] * .62, q[2] * 1.08, q[2] * .6); shadow(X + 90, Y + 150, R * 1.05, R * .75); if (M.b) fruit(...M.b, [M.f]); fruit(...M.f, [M.s]); g.save(); g.translate(M.f[0], M.f[1]); g.scale(M.f[2] / 262, M.f[2] / 262); g.translate(-1010, -400); g.strokeStyle = '#6b4a1e'; g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(985, 215); g.quadraticCurveTo(985, 160, 1020, 120); g.stroke(); leaf(1000, 190, 330, -.42, '#7fb52e', '#1f6b2c'); leaf(985, 200, 270, -2.75, '#4c9436', '#12502c'); g.restore();
          // 切り口
          const pe = g.createRadialGradient(X, Y, R * .8, X, Y, R); pe.addColorStop(0, '#fff0cc'); pe.addColorStop(.55, '#ffe3a6'); pe.addColorStop(.72, '#ff9a1c'); pe.addColorStop(1, '#d4560a'); g.fillStyle = pe; g.beginPath(); g.arc(X, Y, R, 0, TAU); g.fill(); g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(X, Y, R * .885, 0, TAU); g.fill();
          for (let i = 0; i < 10; i++){ const a = i * TAU / 10 + .1, b = TAU / 10 - .075; g.save(); g.beginPath(); const p = (r, t) => [X + Math.cos(t) * r, Y + Math.sin(t) * r]; g.moveTo(...p(R * .1, a + b / 2)); g.lineTo(...p(R * .76, a)); g.quadraticCurveTo(...p(R * .86, a + .02), ...p(R * .845, a + .12)); g.arc(X, Y, R * .845, a + .12, a + b - .12); g.quadraticCurveTo(...p(R * .86, a + b - .02), ...p(R * .76, a + b)); g.closePath(); g.clip(); const k = g.createRadialGradient(X, Y, R * .1, X, Y, R * .86); k.addColorStop(0, '#ffc23c'); k.addColorStop(.5, '#ff9416'); k.addColorStop(1, '#f06a08'); g.fillStyle = k; g.fillRect(X - R, Y - R, R * 2, R * 2); for (let j = 0; j < 46; j++){ const t = a + b * Q(), r0 = R * (.15 + Q() * .5), r1 = r0 + R * (.12 + Q() * .16); g.strokeStyle = Q() < .5 ? 'rgba(255,226,130,.65)' : 'rgba(214,78,0,.45)'; g.lineWidth = 3 + Q() * 8; g.beginPath(); g.moveTo(...p(r0, t)); g.lineTo(...p(r1, t + (Q() - .5) * .03)); g.stroke(); } g.restore(); }
          g.fillStyle = 'rgba(255,255,250,.85)'; for (const [a, r, s] of [[-2.3, .6, 15], [-2.0, .5, 9], [-1.2, .66, 11], [2.6, .55, 8]]){ g.beginPath(); g.ellipse(X + Math.cos(a) * R * r, Y + Math.sin(a) * R * r, s * 1.6, s * .8, a, 0, TAU); g.fill(); } });
        const tex = new T.CanvasTexture(src); tex.minFilter = tex.magFilter = T.LinearFilter; tex.generateMipmaps = false; U.uTex = { value:tex }; S.offs.push(() => tex.dispose());
        const full = Math.min(1, AS / asp) * .995, N = nar ? 96 : 124; U.uN.value = N; U.uAs.value = AS; const F = nar ? [[.52, .79], [.36, .36], [.24, .55]] : [[1.02, .72], [1.42, .2], [1.62, .56]], LOOP = 15, near = nar ? .055 : .05; let z = near, ink = [1, 1, 1, 1];
        S.sim = (dt, t) => { const n = Math.floor(t / LOOP), u = t % LOOP, a = F[n % 3], b = F[(n + 1) % 3], lz = track([[0, Math.log(near)], [2.4, Math.log(near * 1.25)], [7.2, Math.log(full)], [10.4, Math.log(full)], [15, Math.log(near)]], u, ease.inOutSine); z = touched ? damp(z, near * Math.pow(full / near, st.z / 100), 5, dt) : Math.exp(lz);
          const f = u < 8.8 ? a : b, mid = [AS / 2, .5], k = clamp((z - near) / (full - near)); U.uZ.value = z; U.uC.value.set(lerp(f[0], mid[0], k), lerp(1 - f[1], mid[1], k)); U.uOff.value = .05;
          // 近くにいるはじめだけ、1色ずつ刷り重ねる
          const s = (i) => touched ? 1 : sm(-.3 + i * .5, .1 + i * .5, u); ink = [s(0), s(1), s(2), s(3)]; if (!touched && u > 2.4) ink = [0, 1, 2, 3].map(i => 1 - (i ? 1 : .2) * sm(14.6 - i * .4, 15 - i * .4, u));   // 近づき切る前に、黒から順にはがれて、はじめに戻る
          U.uI.value.set(...ink);
          const dot = h / z / N, cnt = ink.filter(x => x > .4).length; if (!touched) follow(el, 0, Math.round(100 * Math.log(z / near) / Math.log(full / near)), Math.round(100 * Math.log(z / near) / Math.log(full / near)) + '%');
          const peel = !touched && u > 8.8; say((cnt < 4 && peel ? ['次の絵へ、色をはがす', '黄の点だけが残る', '青の点を、はがした', '黒の点を、はがした'][cnt] : cnt < 4 ? ['紙に、点を刷り重ねる', '黄の点', '赤の点を重ねる', '青の点を重ねる'][cnt] : dot > 24 ? '大きさのちがう、4色の点' : dot > 7 ? '離れると、点がまざりだす' : 'みかんに見えた') + `<small>${dot > 7 ? `点と点の間 ${Math.round(dot)}px` : 'インクは4色だけ'}</small>`); }; S.sim(0, 0); } });
    st = MX.panel(el, [['z', '離れる', 0, 100, 1, 0, v => v + '%']], () => { touched = true; }); return V; },
  recipe:[['網目', '横に見て、絵の高さに124個（スマホ96個）。傾きは 黄0度・青15度・黒45度・赤75度'], ['点の大きさ', '広さが、その色の量に比例。72%をこえると、となりとつながる'], ['離れ方', '15秒で1周。絵の高さの5%だけが見える所から、4.8秒で全体へ。3.2秒見せて、別の場所へ近づく。毎秒同じ割合で大きさを変える'], ['刷る順', '近づいている間に 黄 → 赤 → 青 → 黒 と、0.5秒おきに重ねる。終わりは、黒 → 青 → 赤 の順にはがし、黄だけを残して次の場所へつなぐ'], ['重ね方', '掛け算。黄の上の赤は朱、黄の上の青は緑になる'], ['インク', '黄 #ffe212、赤 #e7216e、青 #0599d9、黒 #211f21、紙 #f6f1e4']], reduce:'離れて、みかんに見えた1枚で止めます。つまみは使えます。', prompt:`印刷物の「4色の点」が、離れるとみかんの絵に変わる見本を、WebGL のシェーダーで作ってください。
・はじめに、ふつうの色の絵を1枚、Canvas で用意する。青緑の台の上に、半分に切ったみかん、葉の付いたみかん、奥にもう1つ。左上からの光、つや、台の上の青い影を付ける。となりの実に落ちる影は、実の丸みに沿わせ、皮の色のまま暗くする（灰色の半円を重ねない）。
・この絵を4色の量に分ける。黒＝1−（赤・緑・青のいちばん大きい値）。残りを 青・赤・黄 に分ける。
・色ごとに、傾けた網目を作る（黄0度、青15度、黒45度、赤75度）。網目の真ん中で元の絵の量を読み、広さがその量と同じになる丸を描く。インクの濃さは変えない。大きさだけで濃さを表す。
・インクは 黄 #ffe212、赤 #e7216e、青 #0599d9、黒 #211f21。紙は #f6f1e4。重なりは掛け算にし、黄と赤で朱、黄と青で緑になるようにする。丸のふちは少しだけ、でこぼこさせる。
・主役は、点が絵に変わる瞬間。点の間が68pxに見える近さから始め、0.5秒おきに 黄 → 赤 → 青 → 黒 を刷り重ねる。2.4秒から7.2秒まで、毎秒同じ割合で離れ、絵の全体を見せる。3.2秒見せたら、別の場所へ近づいて、点に戻る。近づき切る前に 黒 → 青 → 赤 とはがし、黄の点だけを残す。左上の文も「はがした」に変える。15秒で1周。
・点は、離れても元の大きさのまま小さくなるだけにする。途中で絵とすりかえない。
・「離れる」のつまみ（0〜100%）を付ける。左上の1文は、画面での点の間の大きさから決める（24pxより大きい・7pxより大きい・それ以下）。
・スマホでは、みかんを上下に置いた縦長の絵を使う。`, code:`// 1色の版：傾けた網目のますごとに、元の絵の量を読んで、丸の大きさにする
float plate(vec2 p, float angle, int ink){
  vec2 g = rotate(p, angle) * cells;            // cells：網目の細かさ
  vec2 mid = floor(g) + .5;                     // ますの真ん中（となりのますも調べる）
  float amount = inks(rotate(mid / cells, -angle))[ink];
  float r = sqrt(amount / 3.14159);             // 広さ＝量
  return smoothstep(r + soft, r - soft, distance(g, mid));
}
color *= mix(vec3(1.), yellow,  plate(p, 0.,    2));   // 掛け算で重ねる
color *= mix(vec3(1.), magenta, plate(p, 1.309, 1));` });
SRC['4色の点：近づくと模様、離れるとみかん'] = { source:[['Moiré and other Pattern Interference（Wasatch。青・赤・黒を30度ずつ離し、黄は残りの角度にする理由。英語）', 'https://www.wasatch.com/htmlHelp/en/color_separations/moire.html'], ['Halftone（Wikipedia。点の大きさで濃さを表すこと、角度をずらすと小さな輪の模様になること、1インチの線の数。英語）', 'https://en.wikipedia.org/wiki/Halftone']], checked:'2026年12月23日', verify:'青・赤・黒の網目を30度ずつ離し、黄はその間に入れることは1つ目の資料のとおりです。どの色を何度にするかは印刷所や機械でちがい、見本は「青15・赤75・黄0・黒45」にしました。青はシアン、赤はマゼンタと呼ぶインクです。4色の量の分け方と、インクの色は、かんたんにした見本用の計算です。刷る順番も、機械によってちがいます。' };
/* ---------- 磁石で裏返る円板の表示板（3D） ---------- 円板は、斜めの軸で半回転する。変わる所だけに短い電流を流し、列ごとに順番に送る。 */
items.push({ name:'磁石で裏返る円板：変わる所だけが動く', en:'Flip-Disc Display', h:460, wide:true, tags:['three.js', '表示板', '1列ずつ', 'さわれる'],
  desc:'駅やバスの行き先に使われてきた、円板が裏返る表示板です。円板は片面が黄色、もう片面が黒。中に小さな磁石があり、短い電流で裏返ります。<b>裏返る時だけ電気を使い、止まっている間は何も使いません</b>。月が満ちていく間、動くのは明るい所のふちだけ。雨の場面では、かさの円板は1枚も動かず、雨つぶの所だけが裏返ります。場面が変わる時は、左から1列ずつ、波のように裏返っていきます。指やマウスでなでると、その場所の円板も裏返ります。静かな画面で「ここが変わった」と伝えたい時の手本になります。',
  init:(el) => { let st = null; const nar0 = el.clientWidth < 600, V = MX.view3(el, (S) => {
      const { T, box, scene, w, cam } = S, nar = w < 600, say = caption(box, 'mx-s-video-fd'), CX = nar ? 17 : 47, CY = nar ? 27 : 21, N = CX * CY, P = 1, R = .455;
      const cell = sprite(128, 128, 1, (g) => { g.fillStyle = '#26282d'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#1a1b1f'; g.beginPath(); g.arc(64, 64, 61, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 2; g.beginPath(); g.arc(64, 64, 61, .3, 2.2); g.stroke(); g.fillStyle = '#0d0e10'; g.fillRect(40, 40, 48, 48); g.fillStyle = '#7d5a3a'; g.beginPath(); g.arc(64, 64, 15, 0, TAU); g.fill(); g.fillStyle = '#383b42'; g.fillRect(0, 0, 128, 2); g.fillRect(0, 0, 2, 128); });
      const bt = new T.CanvasTexture(cell); bt.wrapS = bt.wrapT = T.RepeatWrapping; bt.repeat.set(CX + 4, CY + 4); bt.colorSpace = T.SRGBColorSpace; bt.anisotropy = 8; const board = S.add(new T.PlaneGeometry((CX + 4) * P, (CY + 4) * P), new T.MeshStandardMaterial({ map:bt, roughness:.7 })); board.position.z = -.42; board.castShadow = false;
      const geo = new T.CylinderGeometry(R, R, .07, 22); geo.rotateX(PI / 2); const mats = [new T.MeshStandardMaterial({ color:'#5c5a35', roughness:.5 }), new T.MeshStandardMaterial({ color:'#ffbe00', roughness:.62 }), new T.MeshStandardMaterial({ color:'#141518', roughness:.55 })], im = new T.InstancedMesh(geo, mats, N); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
      const X = (i) => (i % CX - (CX >> 1)) * P, Y = (i) => ((CY - 1) / 2 - Math.floor(i / CX)) * P, ax = new T.Vector3(1, 1, 0).normalize(), Qn = new T.Quaternion(), m4 = new T.Matrix4(), one = new T.Vector3(1, 1, 1), pos = new T.Vector3(), FL = .3;
      const on = new Uint8Array(N), at = new Float32Array(N).fill(1), hold = new Float32Array(N), dirn = new Int8Array(N).fill(1); const Rn = rng(6), tilt = Float32Array.from({ length:N }, () => (Rn() - .5) * .09);
      // 半回転。はじめは重く、当たって小さくはねる
      const turn = (k) => k < .62 ? Math.pow(k / .62, 2) : 1 - .1 * Math.abs(Math.sin((k - .62) / .38 * PI * 2)) * (1 - (k - .62) / .38);
      const put = (i) => { const a = (on[i] ? 0 : PI) + (at[i] < 1 ? (turn(at[i]) - 1) * PI * dirn[i] : 0) + tilt[i]; Qn.setFromAxisAngle(ax, a); im.setMatrixAt(i, m4.compose(pos.set(X(i), Y(i), at[i] < 1 ? Math.sin(PI * turn(at[i])) * .06 : 0), Qn, one)); };
      // 絵：月（満ちる）と、雨のかさ。0か1だけ。x は右、y は上へ1枚ずつ
      const ox = nar ? 0 : 4, mr = nar ? 7.3 : 7.5, mcy = nar ? -1 : 1, SEA = [[-3, 4], [-1, 3], [-4, 1], [-2, 1], [3, -2], [1, -4]].map(q => q.join()), STAR = nar ? [[-7, 7], [6, -11], [7, -9], [0, 9]] : [[-18, -5], [-11, -5], [-19, 2], [15, 6], [20, 3], [14, -5], [19, 8], [-7, 7]], BIG = nar ? [[6, 8], [-6, -10]] : [[-14, 0], [18, -2]];
      const moon = (p) => (x, y) => { const u = (x - ox) / mr, v = (y - mcy) / mr, r = u * u + v * v; if (r <= 1){ const e = Math.cos(p * PI) * Math.sqrt(1 - v * v); return u < e || SEA.includes((x - ox) + ',' + (y - mcy)) ? 0 : 1; } return BIG.some(q => Math.abs(x - q[0]) + Math.abs(y - q[1]) <= 1) || STAR.some(q => x === q[0] && y === q[1]) ? 1 : 0; };
      const UW = nar ? 6 : 12, UH = 6, uy = nar ? -1 : 1, PN = nar ? 3 : 6, SL = nar ? 6 : 6;   // かさの半分の幅・高さ、すその高さ、骨と骨の間、柄の長さ
      const roof = (x) => Math.abs(x) > UW + .4 ? -99 : uy + UH * Math.sqrt(Math.max(0, 1 - x * x / (UW + .4) / (UW + .4)));
      const umb = (X, y) => { const x = X - ox, Y = y - uy; if (x === 0 && Y > 0 && y <= uy + UH + 1) return 1; if (y <= roof(x) + .3 && Y >= (nar ? 1 : 2) * Math.abs(Math.sin(PI * x / PN)) - .2) return 1; return Y < 0 && (x === 0 && Y >= -SL || Y === -SL - 1 && (x === 1 || x === 2) || x === 3 && (Y === -SL || Y === -SL + 1)) ? 1 : 0; };
      const RG = nar ? 2 : 3, RL = nar ? 3 : 4, rain = (q) => (x, y) => { if (umb(x, y)) return 1; const c = Math.round(x / RG); if (c * RG !== x) return 0; const PR = nar ? 8 : 10, k = mod(y + q + mod(c, 2) * PR / 2 + 90, PR); return k < RL && !(Math.abs(x - ox) <= UW + 1 && y - k < Math.max(roof(x - ox), uy) + 1.4) ? 1 : 0;   /* かさに当たる雨すじは、まるごと消す */ };
      const want = new Uint8Array(N); let scn = 0, sw = -9, phase = .2, wq = 0, tick = 0, clock = 0, cnt = 0, quiet = 0, last = -1, moved = 0; const SW = nar ? .05 : .034;   // 1列ごとの待ち
      const flip = (i, v, d = 1) => { if (on[i] === v || at[i] < .5) return; on[i] = v; at[i] = 0; dirn[i] = d; moved++; }, target = (f) => { for (let i = 0; i < N; i++) want[i] = f(X(i), Y(i)); };
      const scene2 = (n) => { scn = n; sw = 0; phase = .22; wq = 0; tick = 0; clock = 0; };
      target(rain(0)); on.set(want); for (let i = 0; i < N; i++) put(i); scene2(0);
      const ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 0, 1), 0), hit = new T.Vector3(), v2 = new T.Vector2(); let recent = 0;
      S.sim = (dt) => { moved = 0; const pick = st ? st.m : 0; if (pick && scn !== pick - 1) scene2(pick - 1); clock += dt; if (!pick && clock > (scn ? 7 : 8.6)) scene2(1 - scn);
        const full = CX * SW + .4; if (clock > full){ tick -= dt; if (tick <= 0){ if (scn === 0){ if (phase < 1) phase = Math.min(1, phase + .056); else if (pick) phase = 0; tick = .36; } else { wq += 1; tick = .3; } } }
        target(scn ? rain(wq) : moon(phase)); sw += dt; const col = clock > full ? CX : sw / SW; for (let i = 0; i < N; i++){ if (hold[i] > 0){ hold[i] -= dt; continue; } if (i % CX <= col && want[i] !== on[i]) flip(i, want[i]); }
        if (S.ptr.over){ v2.set(S.ptr.x, S.ptr.y); ray.setFromCamera(v2, cam); if (ray.ray.intersectPlane(pl, hit)){ const cx = Math.round(hit.x + (CX >> 1)), cy = Math.round((CY - 1) / 2 - hit.y); for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) if (x >= 0 && y >= 0 && x < CX && y < CY && Math.hypot(x - cx, y - cy) < 1.3){ const i = y * CX + x; if (hold[i] <= 0) flip(i, 1 - on[i], -1); hold[i] = 1.6; } } }
        for (let i = 0; i < N; i++) if (at[i] < 1){ at[i] = Math.min(1, at[i] + dt / FL); put(i); } if (moved){ recent += moved; quiet = 0; } else quiet += dt; cnt = moved ? damp(cnt, recent, 60, dt) : cnt; if (quiet > .12) { if (recent) last = recent; recent = 0; } };
      S.frame = () => { im.instanceMatrix.needsUpdate = true; const sweep = clock < CX * SW + .1, still = at.every(k => k >= 1), full = !scn && phase >= 1 && still; say((sweep ? '左から1列ずつ、裏返る' : scn ? 'かさは止まり、雨だけが裏返る' : full ? '満月。いまは電気ゼロ' : last > 60 ? '細い月から、始まる' : 'ふちの円板だけが裏返る') + `<small>${full ? `止まっている円板 ${N}枚` : sweep || !scn && last > 60 ? '黄の面と、黒の面' : `いま裏返った円板 ${last < 0 ? 0 : last}枚`}</small>`); };
    }, { cam:nar0 ? [-4, -5.5, 41] : [-6.5, -7, 34], target:nar0 ? [0, .6, 0] : [0, 0, 0], fov:nar0 ? 34 : 27, fit:nar0 ? .7 : 2.1, orbit:false, env:.55, sun:3, sunAt:[-9, 13, 13], sunColor:0xfff3df, shadow:26, exposure:.92, bg:'#26282d', still:7.9, cls:'mx-s-video-tall', label:'黒と黄色の円板が並ぶ表示板。雨のかさの絵が1列ずつ裏返って月になり、ふちの円板だけが裏返って満月に近づく' });
    st = MX.panel(el, [['m', '絵', ['自動', '月', 'かさ'], 0]]); return V; },
  recipe:[['円板', '横47 × 縦21枚で987枚（スマホ17 × 27枚）。直径0.91、間1、厚さ0.07'], ['裏返り方', '左下から右上への斜めの軸で半回転、0.3秒。はじめの6割で速くなって着き、2回小さくはねる'], ['1列ずつ', '左から1列ごとに0.034秒ずつ遅らせる（スマホ0.05秒）。変わらない円板には何もしない'], ['月', '0.36秒ごとに、明るい所のふちを約5.6%ずつ左へ。1回に裏返るのは10〜20枚くらい'], ['月の海', '黒い円板を、となり合わせずに6枚だけ。左上に4枚、右下に2枚。丸い形が先に読める'], ['雨', '縦4枚（スマホ3枚）の雨すじが、0.3秒ごとに1段ずつ落ちる。長さと間をそろえ、1列おきに半分ずらす。かさの上と両わきだけに降り、かさの下には降らない'], ['なでた所', '指の下の5枚が裏返り、1.6秒後に元の絵へ戻る'], ['色', '黄 #ffbe00、黒 #141518、板 #26282d。左上から暖かい光']], reduce:'月が満ちた1枚で止めます。', prompt:`磁石で裏返る円板を並べた表示板（駅やバスの行き先表示に使われてきた物）を、three.js で作ってください。
・黒っぽい板 #26282d に、直径0.91の円板を、間1で横47×縦21枚（スマホは17×27枚）並べる。片面は黄 #ffbe00、もう片面は黒 #141518。どちらもつやを抑える。InstancedMesh で描く。
・カメラは少し左下から見上げ、板を画面いっぱいに見せる。左上から暖かい光を1つ当て、裏返る途中の円板の影が板に落ちるようにする。
・円板は、左下から右上への斜めの軸で半回転する。0.3秒。はじめの6割の時間でだんだん速くなって着き、2回小さくはね返って止まる。着く角度を、1枚ずつほんの少し変える。
・新しい絵と今の絵をくらべ、変わる円板だけを裏返す。場面が変わる時は、左から1列ごとに0.034秒ずつ遅らせ、裏返る波を右へ走らせる。
・絵は2つ。①月：細い月から始め、0.36秒ごとに、明るい所のふちを左へ約5.6%ずつ動かして満月にする。黒いまだら（月の海）は、となり合わせずに、左上に4枚、右下に2枚だけ置き、うすい影に見せる（かたまりにすると、かじった跡や文字に見える）。まわりに、十字の星と点の星を数個。②雨のかさ：すそが波形のかさを真ん中に大きく、柄の先はJの形。縦4枚（スマホ3枚）の長さにそろえた雨すじを、10段（スマホ8段）おきに並べ、1列おきに半分ずらして、0.3秒ごとに1段ずつ落とす。点の飾りは置かず、星と区別する。かさの下には降らせない。
・時間：0秒にかさから月へ1列ずつ変わり、月が満ちて、満月で止まる。8.6秒でかさへ変わり、7秒後に月へ戻る。
・主役は「変わる所だけが動く」こと。左上に、いま裏返った枚数を出し、全部の円板が止まった時だけ「電気ゼロ」と出す。
・マウスや指でなでると、その下の5枚が裏返り、1.6秒後に戻る。「自動・月・かさ」のボタンを付ける。`, code:`// 変わる円板だけを、左の列から順番に裏返す
const column = elapsed / .034;
discs.forEach((d, i) => {
  if (i % columns > column || d.on === next[i]) return;
  d.on = next[i]; d.k = 0;                       // ここで短い電流を1回だけ流す
});
// k は0→1（0.3秒）。だんだん速くなって着き、小さくはねる
const turn = k => k < .62 ? (k / .62) ** 2
  : 1 - .1 * Math.abs(Math.sin((k - .62) / .38 * Math.PI * 2)) * (1 - (k - .62) / .38);
q.setFromAxisAngle(diagonal, (d.on ? 0 : Math.PI) + (turn(d.k) - 1) * Math.PI);` });
SRC['磁石で裏返る円板：変わる所だけが動く'] = { source:[['Flip-disc display（Wikipedia。片面が黒、片面が明るい色の円板。電気は裏返す時だけ。駅・バス・証券取引所で使用。英語）', 'https://en.wikipedia.org/wiki/Flip-disc_display'], ['A Close Look At How Flip-Dot Displays Really Work（Hackaday。約0.5〜1ミリ秒の電流で、60〜70ミリ秒かけて裏返る。英語）', 'https://hackaday.com/tag/wd6208/']], checked:'2026年12月23日', verify:'短い電流で裏返り、電気を切っても止まったままなことは資料のとおりです。本物は約0.06〜0.07秒で裏返ります。見本は、動きが見えるように0.3秒と、4倍ほど遅くしました。1つ目の資料では、ふつうは上から1行ずつ書きかえるとあります。見本では、左から1列ずつにしました。月の満ち方は、北半球での見え方です。' };
/* ---------- 上から1行ずつ写すカメラ（2D） ---------- 横線が下りていき、通った行だけを写し取る。羽根はその間も回るので、写った形は曲がる。 */
items.push({ name:'1行ずつ写すカメラ：回る羽根が、曲がって写る', en:'Rolling Shutter', h:470, wide:true, tags:['Canvas 2D', '走査', 'ゆがみ', 'ポスター風'],
  desc:'スマホのカメラの多くは、1枚の絵を<b>上から1行ずつ、少しずつ時間をずらして</b>写します。その間に飛行機の羽根が回ると、行ごとにちがう角度が写り、まっすぐな3枚の羽根が、曲がったり、ちぎれたりします。赤い線が「いま写している行」。線の上が写った絵、下が本物です。うすい影は、いま本当にある羽根の場所です。1枚を写す間に何回転するかで、形はまったく変わります。写真の加工、音楽の映像、「時間のずれ」を見せる図に使えます。',
  init:(el) => { let st = null, chg = false; const V = MX.view2(el, (S) => {
      const { g, box, w, h, dpr:d } = S, nar = w < 600, say = caption(box, 'mx-s-video-rs'), KS = [.5, 1, 2, 4], FR = 3.6, HOLD = 2.4, FLY = .7;
      const gap = nar ? 7 : 12, sideW = nar ? w : 304, mw = nar ? w : w - sideW, pw = nar ? (w - gap * 3) / 2 : (sideW - gap * 3) / 2, phh = nar ? 116 : (h - gap * 3) / 2, mh = nar ? h - phh * 2 - gap * 3 : h, lab = nar ? 20 : 0, CX = mw / 2 + (nar ? 0 : 6), CY = mh * (nar ? .56 : .54), R = Math.min(mh * .47, mw * (nar ? .48 : .36));
      const C = { sky:'#cfe3d6', sky2:'#e9efd9', cloud:'#fbfaf0', red:'#d8432a', red2:'#a92c1c', cream:'#fbf0d6', navy:'#1f2a44', yel:'#f6b91c', dark:'#14202f' };
      // 動かない絵：空と、正面から見た飛行機
      const back = sprite(mw, mh, d, (c) => { c.fillStyle = C.sky; c.fillRect(0, 0, mw, mh); c.fillStyle = C.sky2; c.fillRect(0, mh * .66, mw, mh); const cl = (x, y, s) => { c.fillStyle = C.cloud; c.beginPath(); for (const [a, b, r] of [[0, 0, 1], [1.1, .15, .8], [-1.15, .2, .7], [2, .42, .5], [-2, .44, .45], [.4, .4, .9]]){ c.moveTo(x + a * s + r * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, TAU); } c.fill(); c.clearRect(0, 0, 0, 0); };
        c.save(); c.beginPath(); c.rect(0, 0, mw, mh * .3); c.clip(); cl(mw * .13, mh * .3, R * .16); cl(mw * .9, mh * .3, R * .2); c.restore(); c.save(); c.beginPath(); c.rect(0, 0, mw, mh * .84); c.clip(); cl(mw * .82, mh * .84, R * .2); cl(mw * .1, mh * .84, R * .24); c.restore();
        const q = R / 185; c.translate(CX, CY); c.scale(q, q); const L = mw / q;
        c.fillStyle = C.red2; c.beginPath(); c.moveTo(-9, -60); c.lineTo(-5, -168); c.quadraticCurveTo(0, -178, 5, -168); c.lineTo(9, -60); c.fill(); c.fillStyle = C.red; c.fillRect(-120, -80, 240, 9);
        for (const s of [-1, 1]){ c.save(); c.scale(s, 1); c.fillStyle = C.red; c.beginPath(); c.moveTo(20, 12); c.lineTo(L, -22); c.lineTo(L, -10); c.lineTo(20, 42); c.fill(); c.fillStyle = C.red2; c.beginPath(); c.moveTo(20, 30); c.lineTo(L, -15); c.lineTo(L, -10); c.lineTo(20, 42); c.fill(); c.fillStyle = C.navy; c.beginPath(); c.moveTo(60, 38); c.lineTo(96, 118); c.lineTo(104, 116); c.lineTo(74, 35); c.fill(); c.beginPath(); c.roundRect(88, 96, 24, 60, 11); c.fill(); c.fillStyle = C.red; c.beginPath(); c.moveTo(80, 118); c.quadraticCurveTo(100, 66, 120, 118); c.closePath(); c.fill(); c.restore(); }
        c.fillStyle = C.red; c.beginPath(); c.ellipse(0, 0, 68, 72, 0, 0, TAU); c.fill(); c.fillStyle = C.red2; c.beginPath(); c.ellipse(0, 0, 68, 72, 0, -.5, PI * .75); c.ellipse(-14, -10, 62, 68, 0, PI * .72, -.42, true); c.fill();
        c.fillStyle = C.navy; c.beginPath(); c.moveTo(-34, -58); c.quadraticCurveTo(0, -112, 34, -58); c.quadraticCurveTo(0, -74, -34, -58); c.fill(); c.fillStyle = '#7fb4b8'; c.beginPath(); c.moveTo(-26, -64); c.quadraticCurveTo(-12, -92, -3, -92); c.lineTo(-3, -71); c.quadraticCurveTo(-16, -70, -26, -64); c.fill();
        c.fillStyle = C.dark; c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.fill(); c.strokeStyle = '#46566c'; c.lineWidth = 5; for (let i = 0; i < 9; i++){ const a = i * TAU / 9; c.beginPath(); c.moveTo(Math.cos(a) * 22, Math.sin(a) * 22); c.lineTo(Math.cos(a) * 41, Math.sin(a) * 41); c.stroke(); } });
      // 羽根：3枚。q は大きさ
      const prop = (c, x, y, r, a, solo) => { c.save(); c.translate(x, y); c.scale(r / 185, r / 185); c.rotate(a); for (let i = 0; i < 3; i++){ c.rotate(TAU / 3); c.beginPath(); c.moveTo(-9, -12); c.bezierCurveTo(-13, -50, -25, -80, -22, -128); c.bezierCurveTo(-20, -168, -11, -185, 1, -185); c.bezierCurveTo(13, -185, 19, -166, 18, -128); c.bezierCurveTo(16, -84, 9, -50, 9, -12); c.closePath(); c.fillStyle = solo || C.navy; c.fill(); if (solo) continue; c.save(); c.clip(); c.fillStyle = '#34466b'; c.beginPath(); c.moveTo(-26, -190); c.lineTo(-3, -190); c.quadraticCurveTo(-6, -90, -1, -10); c.lineTo(-30, -10); c.fill(); c.fillStyle = C.yel; c.fillRect(-40, -190, 80, 34); c.restore(); }
        c.fillStyle = solo || C.cream; c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.fill(); if (!solo){ c.fillStyle = '#e0c994'; c.beginPath(); c.arc(0, 0, 21, -.4, PI * .8); c.arc(-4, -4, 17, PI * .75, -.35, true); c.fill(); c.fillStyle = C.red; c.beginPath(); c.arc(-1, -1, 6, 0, TAU); c.fill(); } c.restore(); };
      const A0 = -.35, ang = (k, u) => A0 + (u - .5) * k * TAU;
      // 写し取る：y0〜y1 の行を、その行を写した時刻の角度で描く
      const shot = document.createElement('canvas'); shot.width = back.width; shot.height = back.height; const sc = shot.getContext('2d'); sc.scale(d, d); const strip = (c, y0, y1, k) => { for (let j = Math.round(y0 * d), e = Math.round(y1 * d); j < e; j++){ const y = j / d; c.save(); c.beginPath(); c.rect(0, y, mw, 1 / d); c.clip(); c.drawImage(back, 0, 0, mw, mh); if (Math.abs(y - CY) < R + 2) prop(c, CX, CY, R, ang(k, y / mh)); c.restore(); } };   // 1行ずつ
      const prints = KS.map(k => { strip(sc, 0, mh, k); return sprite(pw, phh, d, (c) => { const s = nar ? (phh - lab) / (R * 2.02) : Math.min(pw, phh) / (R * 2.1); c.fillStyle = C.sky; c.fillRect(0, 0, pw, phh); c.fillStyle = C.sky2; c.fillRect(0, phh * .7, pw, phh); c.imageSmoothingQuality = 'high'; c.drawImage(shot, pw / 2 - CX * s, (phh - lab) / 2 - CY * s, mw * s, mh * s); }); });
      const slot = (i) => nar ? [gap + (i % 2) * (pw + gap), mh + gap + (i >> 1) * (phh + gap)] : [mw + gap + (i % 2) * (pw + gap), gap + (i >> 1) * (phh + gap)], ORD = [2, 3, 1, 0]; let n = 0, u = .36, yy = 0, k = KS[ORD[0]], hold = 0, ph = 0, live = A0; strip(sc, 0, .36 * mh, k); yy = .36 * mh;
      S.sim = (dt) => { if (chg){ chg = false; k = st.k; strip(sc, 0, mh, k); yy = mh; u = 1; hold = .01; n = -1; }
        if (u < 1){ u = Math.min(1, u + dt / FR); } else { hold += dt; if (hold > HOLD + (n < 0 ? 0 : FLY)){ hold = 0; u = 0; yy = 0; if (n >= 0){ n = (n + 1) % 4; k = KS[ORD[n]]; } } } live = ang(k, u + hold / FR); };
      S.frame = () => { const y = u * mh; if (y > yy){ strip(sc, yy, y, k); yy = y; } g.fillStyle = '#efe6cf'; g.fillRect(0, 0, w, h);
        const fly = n >= 0 ? ease.inOutCubic(clamp((hold - HOLD) / FLY)) : 0; g.save(); g.beginPath(); g.rect(0, 0, mw, mh); g.clip(); g.drawImage(back, 0, 0, mw, mh); prop(g, CX, CY, R, live);
        if (y > 0 && fly === 0){ g.save(); g.beginPath(); g.rect(0, 0, mw, y); g.clip(); g.drawImage(shot, 0, 0, mw, mh); g.globalAlpha = .17; prop(g, CX, CY, R, live, '#1f2a44'); g.restore(); }
        if (u < 1){ g.fillStyle = 'rgba(216,67,42,.16)'; g.fillRect(0, y - 9, mw, 9); g.fillStyle = C.red; g.fillRect(0, y - 1.5, mw, 3); g.beginPath(); g.moveTo(mw, y - 9); g.lineTo(mw - 14, y); g.lineTo(mw, y + 9); g.fill(); g.beginPath(); g.moveTo(0, y - 9); g.lineTo(14, y); g.lineTo(0, y + 9); g.fill(); } g.restore();
        // できた絵の並び
        for (let i = 0; i < 4; i++){ const [x, y0] = slot(i), cur = n >= 0 && ORD[n] === i; g.drawImage(prints[i], x, y0, pw, phh); if (cur){ g.strokeStyle = C.red; g.lineWidth = 4; g.strokeRect(x, y0, pw, phh); } g.font = `900 ${nar ? 12 : 14}px ${FONT}`; const s = KS[i] + '回転', tw = nar ? pw : g.measureText(s).width + 14, th = nar ? 20 : 24; g.fillStyle = cur ? C.red : C.navy; g.fillRect(x, y0 + phh - th, tw, th); g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s, x + (nar ? 4 : 7), y0 + phh - th / 2 + .5); }
        if (fly > 0 && fly < 1){ const [x, y0] = slot(ORD[n]), s0 = 2.1 * R, X = lerp(CX - s0 / 2, x + (pw - Math.min(pw, phh - lab)) / 2, fly), sz = Math.min(pw, phh - lab), Y = lerp(CY - s0 / 2, y0 + (phh - lab - sz) / 2, fly), s = lerp(s0, sz, fly); g.save(); g.shadowColor = 'rgba(20,32,47,.4)'; g.shadowBlur = 16; g.fillStyle = C.sky; g.fillRect(X, Y, s, s); g.restore(); const sy = Math.max(0, CY - s0 / 2), sh = Math.min(mh, CY + s0 / 2) - sy, f = s / s0; g.drawImage(shot, (CX - s0 / 2) * d, sy * d, s0 * d, sh * d, X, Y + (sy - CY + s0 / 2) * f, s, sh * f); }
        say((u < 1 ? (y < CY - R * .2 ? '上から1行ずつ、写し取る' : '写す間も、羽根は回っている') : k === 0 ? '回らなければ、まっすぐ写る' : k < .8 ? '羽根が、少し曲がって写った' : k < 1.6 ? '弓のように、曲がって写った' : '羽根が、ちぎれて写った') + `<small>1枚を写す間に ${k}回転</small>`); if (st && n >= 0) follow(el, 0, k, k + '回転'); };
    }, { still:4.2, cls:'mx-s-video-tall mx-s-video-rsb', label:'正面から見た赤い飛行機。赤い横線が上から下りると、通った所だけが写し取られ、3枚の羽根が曲がって写る' });
    st = MX.panel(el, [['k', '写す間に回る数', 0, 6, .25, 2, v => v + '回転']], () => { chg = true; }); return V; },
  recipe:[['写す順番', '上から下へ、画素1行ずつ。3.6秒で1枚（本物は約100分の1〜30分の1秒）'], ['羽根', '3枚。行ごとに「その行を写した時刻」の角度で描く。角度 ＝（行の場所 − 0.5）× 回転数 × 360度'], ['回転数', '2 → 4 → 1 → 0.5回転の順に、1枚ずつ写す。写し終わって2.4秒見せ、0.7秒で右の並びへ'], ['うすい影', '写した絵の上に、いま本当にある羽根を17%の濃さで重ねる'], ['色', '空 #cfe3d6・#e9efd9、機体 #d8432a・#a92c1c、羽根 #1f2a44、先 #f6b91c']], reduce:'写し終わった1枚で止めます。つまみは使えます。', prompt:`カメラが上から1行ずつ写すために、回る羽根が曲がって写る現象を、Canvas 2D の大きな見本で見せてください。
・絵は、少ない色のポスター風。空 #cfe3d6 と #e9efd9、白い雲、正面から見た赤い飛行機 #d8432a（影は #a92c1c）。中央に、画面の高さいっぱいの3枚羽根 #1f2a44（先は黄 #f6b91c）。
・赤い横線が、3.6秒かけて上から下へ下りる。線の上は「写し取った絵」、下は「本物の回っている羽根」。
・写し取り方：別の Canvas に、画素1行ずつ、その行に線が来た時刻の羽根の角度で描いて残す。いちど写した行は変えない。角度 ＝（行の場所 0〜1 − 0.5）× 回転数 × 360度。曲がった羽根を、曲線で直接描かない。
・写した絵の上に、いま本当にある羽根を、17%の濃さの影で重ねる。写った形と本物のちがいが見えるようにする。
・1枚を写す間の回転数を、2 → 4 → 1 → 0.5 と変えながらくり返す。写し終わったら2.4秒見せ、0.7秒で右側の2×2の並びの、同じ回転数の所へ縮めて飛ばす。並びには、はじめから4枚の結果を入れておく。
・はじめの1枚は、もう3分の1ほど写した所から始める。
・左上の1文は、線の場所と回転数から決める（写し取り中・少し曲がった・弓のように曲がった・ちぎれた）。
・「写す間に回る数」のつまみ（0〜6回転）を付ける。動かしたら、その回転数の写真をすぐ見せる。
・スマホでは、上に飛行機、下に4枚の結果を横に並べる。`, code:`// 赤い線が通った行だけを、その時刻の角度で写し取る
for (let row = lastRow; row < scanRow; row++){
  const angle = (row / rows - .5) * turns * Math.PI * 2;   // 行ごとに時刻がちがう
  photo.save();
  photo.beginPath(); photo.rect(0, row, width, 1); photo.clip();
  photo.drawImage(airplane, 0, 0);
  drawPropeller(photo, angle);
  photo.restore();
}
lastRow = scanRow;` });
SRC['1行ずつ写すカメラ：回る羽根が、曲がって写る'] = { source:[['Rolling shutter（Wikipedia。画面の場所によって写す時刻がちがうこと、羽根が太く・細く・ちぎれて写ること。英語）', 'https://en.wikipedia.org/wiki/Rolling_shutter']], checked:'2026年12月23日', verify:'行ごとに写す時刻がちがい、羽根の片側が太く、反対側が細く、中心から離れて写ることは資料のとおりです。1枚を写す時間は資料に数字がなく、「約100分の1〜30分の1秒」は、よくある動画のコマの長さから出した目安です。見本は、見えるように3.6秒まで遅くしました。1行を写す間のぶれは入れていません。全部の行を同時に写すカメラでは、この形にはなりません。' };
/* ---------- 巻き戻しの乱れ（2D） ---------- 録画は、テープに斜めの筋で1枚ずつ入っている。テープの速さが変わると、読む線（ヘッド）が筋を何本もまたぐ。
   またいだ所で信号が弱まり、その高さに砂あらしの帯が出る。帯と帯の間は、ちがう時刻の絵。 */
items.push({ name:'巻き戻しの乱れ：筋をまたいだ所が、砂あらしになる', en:'Tape Search Noise Bars', h:470, wide:true, tags:['Canvas 2D', 'テープ', '走査', 'しくみの図'],
  desc:'ビデオテープを巻き戻すと、なぜ画面に横の帯が出るのでしょう。絵は、テープに<b>斜めの筋で1枚ずつ</b>入っています。ふつうの速さなら、読む線は1本の筋にぴったり重なります。テープが速く動くと、読む線は何本もの筋をまたぎ、またいだ所だけ信号が弱くなって、砂あらしの帯になります。帯の上と下は、ちがう時刻の絵です。だから、ボールが切れて見えます。昔の映像らしさを出す時に、ただのざらざらではなく、理由のある乱れを作れます。',
  init:(el) => { let st = null, touched = false; const V = MX.view2(el, (S) => {
      const { g, box, w, h, dpr:d } = S, nar = w < 600, say = caption(box, 'mx-s-video-vt'), NF = 64, GAP = 2, FPS = 20, FW = 320, FH = 240, frames = [];
      const M = nar ? { tv:[12, 84, w - 24, (w - 24) * .75] } : { tv:[26, 24, (h - 48) / .75, h - 48] }, [TX, TY, TWd, THd] = M.tv, tp = nar ? { x:0, y:TY + THd + 30, w, h:h - TY - THd - 46 } : { x:TX + TWd + 12, y:h * .37, w:w - TX - TWd - 12, h:h * .47 }, DX = nar ? Math.min(tp.h * .62, w * .3) : tp.h * .45, PI2 = nar ? Math.min(34, (w - 20 - DX) / 6) : 54;   // PI2：筋の幅、DX：筋の上下のずれ
      // 昔の家庭のビデオ：海辺ではねるボール。64枚で1まわり。画素の並びとして持ち、テープ用には細い絵を1枚の大きな絵にまとめる
      const bg0 = sprite(FW, FH, 1, (c) => { let k = c.createLinearGradient(0, 0, 0, 150); k.addColorStop(0, '#5c9fc4'); k.addColorStop(1, '#f3d7b0'); c.fillStyle = k; c.fillRect(0, 0, FW, 150); c.fillStyle = 'rgba(255,248,236,.85)'; for (const [x, y, a, b] of [[60, 42, 44, 8], [84, 36, 26, 9], [236, 62, 56, 7], [262, 56, 28, 8]]){ c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); } k = c.createLinearGradient(0, 118, 0, 176); k.addColorStop(0, '#2f7f96'); k.addColorStop(1, '#5fb7b0'); c.fillStyle = k; c.fillRect(0, 118, FW, 60); k = c.createLinearGradient(0, 168, 0, 240); k.addColorStop(0, '#e9c58c'); k.addColorStop(1, '#c98f54'); c.fillStyle = k; c.fillRect(0, 170, FW, 70); });
      const pen = document.createElement('canvas'); pen.width = FW; pen.height = FH; const pc = pen.getContext('2d', { willReadFrequently:true }), TW = 30, TH2 = 160, roll = document.createElement('canvas'); roll.width = TW * NF; roll.height = TH2; const rc = roll.getContext('2d', { willReadFrequently:true }); rc.imageSmoothingQuality = 'high';
      for (let n = 0; n < NF; n++){ ((c) => { c.save(); c.drawImage(bg0, 0, 0); const u = n / NF, a = u * TAU; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineCap = 'round'; for (let j = 0; j < 4; j++){ c.lineWidth = 1.5 + j * .7; c.beginPath(); for (let x = -10; x <= FW + 10; x += 6) c.lineTo(x, 128 + j * 11 + 2.4 * Math.sin(x * .05 * (1 - j * .1) + a * (j % 2 ? 2 : -2) + j)); c.stroke(); } c.lineWidth = 6; c.strokeStyle = 'rgba(255,253,246,.92)'; c.beginPath(); for (let x = -10; x <= FW + 10; x += 6) c.lineTo(x, 174 + 4 * Math.sin(x * .03 + a) + 5 * Math.sin(a * 2)); c.stroke();
          c.fillStyle = 'rgba(110,70,40,.4)'; c.beginPath(); c.ellipse(262, 224, 60, 8, 0, 0, TAU); c.fill(); c.save(); c.translate(258, 222); c.rotate(.12); c.strokeStyle = '#f7efe0'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -126); c.stroke(); for (let i = 0; i < 6; i++){ c.fillStyle = i % 2 ? '#fbf3e2' : '#d8492f'; const q = (v) => -70 + v * 140 / 6; c.beginPath(); c.moveTo(0, -146); c.quadraticCurveTo(q(i) * .8, -138, q(i), -92 + Math.abs(i - 3) * 0); c.quadraticCurveTo(q(i + .5), -101, q(i + 1), -92); c.quadraticCurveTo(q(i + 1) * .8, -138, 0, -146); c.fill(); } c.restore();
          const bx = 142 - 98 * Math.cos(a), hp = mod(u * 4 + .3, 1), hy = 4 * hp * (1 - hp), by = 206 - hy * 128, sq = 1 - .26 * Math.exp(-hy * 14), r = 35; c.fillStyle = `rgba(90,56,32,${.45 - hy * .25})`; c.beginPath(); c.ellipse(bx + 8, 226, r * (.95 - hy * .3), 7, 0, 0, TAU); c.fill(); c.save(); c.translate(bx, by - r * sq + 18); c.scale(1 / Math.sqrt(sq), sq); const ro = (bx - 142) / r * 1.1; c.rotate(ro); const cs = ['#e8432c', '#fff7e6', '#f5b81f', '#fff7e6', '#2a62a8', '#fff7e6']; for (let i = 0; i < 6; i++){ c.fillStyle = cs[i]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, i * TAU / 6, (i + 1) * TAU / 6 + .02); c.fill(); } c.fillStyle = '#fff7e6'; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill(); c.rotate(-ro); const k = c.createRadialGradient(-12, -13, 3, 0, 0, r); k.addColorStop(0, 'rgba(255,255,255,.5)'); k.addColorStop(.5, 'rgba(255,255,255,0)'); k.addColorStop(1, 'rgba(40,10,30,.38)'); c.fillStyle = k; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore(); c.restore(); })(pc); frames.push(new Uint32Array(pc.getImageData(0, 0, FW, FH).data.buffer)); rc.drawImage(pen, 0, 0, FW, FH, n * TW, 0, TW, TH2); }
      const tape = sprite(roll.width, TH2, 1, (c) => c.drawImage(roll, 0, 0)), scr = document.createElement('canvas'); scr.width = FW; scr.height = FH; const sc = scr.getContext('2d'), im = sc.createImageData(FW, FH), out = new Uint32Array(im.data.buffer);
      // 砂あらし：白と黒の横長のきず。4枚を使い回す
      const Q = rng(9), snow = new Uint8Array(FW * FH * 2); snow.fill(100); for (let i = 0; i < 7200; i++){ const l = 2 + Q() * Q() * 34 | 0, x = Q() * FW | 0, y = (Q() * FH * 2 | 0) * FW, v = Q() < .58 ? 150 + Q() * 96 : 90 - Q() * 62; for (let k = 0; k < l && x + k < FW; k++) snow[y + x + k] = v; }
      const table = sprite(w, h, d, (c) => { c.fillStyle = '#d8d0d6'; c.fillRect(0, 0, w, h); const k = c.createLinearGradient(0, 0, w, h); k.addColorStop(0, 'rgba(255,255,255,.5)'); k.addColorStop(1, 'rgba(90,70,95,.28)'); c.fillStyle = k; c.fillRect(0, 0, w, h); });
      const rr = (c, x, y, a, b, r) => { c.beginPath(); c.roundRect(x, y, a, b, r); }, F = nar ? 7 : 13;
      const shell = sprite(w, h, d, (c) => { c.save(); c.shadowColor = 'rgba(50,30,55,.5)'; c.shadowBlur = 24; c.shadowOffsetY = 10; c.fillStyle = '#2b2529'; rr(c, TX - F, TY - F, TWd + F * 2, THd + F * 2, nar ? 14 : 24); c.fill(); c.restore(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1.5; rr(c, TX - F + 1, TY - F + 1, TWd + F * 2 - 2, THd + F * 2 - 2, nar ? 13 : 23); c.stroke(); });
      const glass = sprite(TWd, THd, d, (c) => { c.fillStyle = 'rgba(20,8,20,.10)'; for (let y = 0; y < THd; y += 3) c.fillRect(0, y, TWd, 1); const k = c.createRadialGradient(TWd / 2, THd / 2, THd * .4, TWd / 2, THd / 2, TWd * .72); k.addColorStop(0, 'rgba(20,8,20,0)'); k.addColorStop(1, 'rgba(20,8,20,.42)'); c.fillStyle = k; c.fillRect(0, 0, TWd, THd); const m = c.createLinearGradient(0, 0, TWd * .5, THd * .6); m.addColorStop(0, 'rgba(255,255,255,.16)'); m.addColorStop(.5, 'rgba(255,255,255,0)'); c.fillStyle = m; c.fillRect(0, 0, TWd, THd); });
      const LOOP = 15; let v = -5, pos = 60, ph = 0, edge = 0, nt = 0;
      const auto = (t) => track([[0, -5], [3.6, -5], [4.6, 1], [8.4, 1], [9.4, 5], [12.6, 5], [13.8, -5], [15, -5]], t % LOOP, ease.inOutSine);
      // y（0上〜1下）で、読む線がいる筋。0.5 が筋の真ん中、整数が筋の境目
      const at = (y) => .5 + ph + (v - 1) * (y - .5);
      S.sim = (dt, t) => { v = touched ? damp(v, st.v, 4, dt) : auto(t); if (Math.abs(v - Math.round(v)) < .01) v = Math.round(v); pos += v * FPS * dt; const lock = Math.abs(v - 1) < .8; ph = lock ? damp(ph, Math.round(ph), 6, dt) : ph + dt * (.16 + 1.5 * (v - Math.round(v))) * Math.sign(v - 1); edge += clamp(v, -4, 4) * 75 * dt; nt += dt; };
      S.frame = () => { g.drawImage(table, 0, 0, w, h); const base = Math.floor(pos), nz = Math.floor(nt * 10), cross = Math.abs(v - 1);
        /* テープ */ const { x:tx, y:ty, w:tw, h:th } = tp; g.save(); g.shadowColor = 'rgba(50,30,55,.45)'; g.shadowBlur = 14; g.shadowOffsetY = 6; g.fillStyle = '#4a3028'; g.fillRect(tx, ty - 16, tw + 20, th + 32); g.restore();
        const mx = tx + tw / 2, X = (tr, y) => mx + (tr - .5 - ph) * PI2 + (.5 - y) * DX; g.save(); g.beginPath(); g.rect(tx, ty, tw, th); g.clip(); const lo = Math.floor(.5 + ph - (tw / 2 + DX) / PI2) - 1, hi = Math.ceil(.5 + ph + (tw / 2 + DX) / PI2) + 1;
        for (let n = lo; n <= hi; n++){ g.save(); g.transform(PI2 / FW, 0, -DX / FH, th / FH, X(n, 0), ty); g.drawImage(tape, mod(base + n * GAP, NF) * TW + .5, 0, TW - 1, TH2, 0, 0, FW, FH); g.fillStyle = n & 1 ? 'rgba(60,34,26,.40)' : 'rgba(60,34,26,.26)'; g.fillRect(0, 0, FW, FH); g.restore(); g.strokeStyle = '#3a241d'; g.lineWidth = nar ? 2 : 3; g.beginPath(); g.moveTo(X(n, 0), ty); g.lineTo(X(n, 1), ty + th); g.stroke(); }
        const p = (y) => [X(at(y), y), ty + y * th], a = p(0), b = p(1); g.lineCap = 'butt'; g.lineWidth = nar ? 13 : 20; g.strokeStyle = 'rgba(255,214,64,.42)'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.lineWidth = nar ? 2.5 : 3.5; g.strokeStyle = '#ffd640'; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.restore();
        g.fillStyle = '#d9b48c'; for (let x = mod(edge, 26) - 26; x < tw + 26; x += 26) if (tx + x > tx - 4) g.fillRect(Math.max(tx, tx + x), ty + th + 5, 11, 5); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(tx, ty - 16, tw + 20, 5);
        /* 画面：1行ずつ、その高さで読んでいる筋の絵を、横にずらしながら写す */ const on = cross > .3 ? 1 : 0;
        for (let y = 0; y < FH; y++){ const u = (y + .5) / FH, q = at(u), n = Math.floor(q), bad = on * clamp(1 - Math.abs(q - Math.round(q)) / .11), f = frames[mod(base + n * GAP, NF)], wob = Math.round((on ? 1 : .12) * 2 * noise(u * 9, nz * .7) + (bad > 0 ? 10 * bad * noise(u * 30, nz) : 0) + (u < .07 ? on * (.07 - u) * 170 : 0)), r = y * FW, z = bad > .03 ? Math.min(1, bad * 1.7) : 0, sr = mod(y + nz * 137, FH * 2) * FW;
          for (let x = 0; x < FW; x++){ const k = x - wob, c = f[r + (k < 0 ? 0 : k >= FW ? FW - 1 : k)]; if (z === 0){ out[r + x] = c; continue; } const s = snow[sr + x] * z, w0 = 1 - z; out[r + x] = -16777216 | ((c >> 16 & 255) * w0 + s) << 16 | ((c >> 8 & 255) * w0 + s) << 8 | ((c & 255) * w0 + s); } }
        sc.putImageData(im, 0, 0); g.drawImage(shell, 0, 0, w, h); g.save(); rr(g, TX, TY, TWd, THd, nar ? 9 : 14); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(scr, TX - 6, TY, TWd + 12, THd);
        g.drawImage(glass, TX, TY, TWd, THd); g.restore();
        /* またいだ所と、帯を結ぶ */ let cn = 0; if (cross > .3){ const q0 = Math.min(at(0), at(1)), q1 = Math.max(at(0), at(1)); for (let k = Math.ceil(q0); k <= q1; k++){ const y = .5 + (k - .5 - ph) / (v - 1); if (y < 0 || y > 1) continue; cn++; const [x, yy] = p(y); g.beginPath(); g.arc(x, yy, nar ? 5 : 7.5, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.lineWidth = nar ? 2 : 3; g.strokeStyle = '#c22f1d'; g.stroke(); const ex = nar ? TX + TWd + 2 : TX + TWd + 3, ey = TY + y * THd; g.fillStyle = '#c22f1d'; g.beginPath(); g.moveTo(ex - 5, ey); g.lineTo(ex + 7, ey - 6); g.lineTo(ex + 7, ey + 6); g.fill(); } }
        const v1 = Math.round(v * 10) / 10, vt = Number.isInteger(v1) ? String(v1) : v1.toFixed(1), sp = v1 <= -.5 ? `${vt.replace('-', '')}倍で巻き戻し` : v1 > 1.05 ? `${vt}倍で早送り` : v1 > .95 ? 'ふつうの速さ' : 'テープが止まりかけ'; say((cross < .3 ? '読む線が、筋にぴったり' : cn ? `筋を${cn}回またぐ → 帯が${cn}本` : '読む線が、筋からずれる') + `<small>${sp}</small>`); if (!touched) follow(el, 0, v1, vt + '倍'); };
    }, { still:2, cls:'mx-s-video-tall mx-s-video-vtb', label:'古いテレビの中で、海辺のボールが横の帯で切れている。となりのテープには斜めの筋が並び、黄色い読む線が何本もの筋をまたいでいる' });
    st = MX.panel(el, [['v', 'テープの速さ', -9, 9, .5, -5, v => v + '倍']], () => { touched = true; }); return V; },
  recipe:[['テープ', '斜めの筋が1本で絵1枚。筋の幅54px（スマホは最大34px。6本またいでも、赤丸が全部見える幅）。となりの筋とは0.1秒ちがう（本物は60分の1秒）'], ['読む線', '1枚の間にまたぐ筋の数 ＝ テープの速さと1との差。5倍の早送りで4回、5倍の巻き戻しで6回、ふつうの速さで0回'], ['砂あらし', '筋の境目から、筋の幅の11%以内。速さに関係なく、画面の約22%。1秒に10回だけ形を変える'], ['絵', '横320×縦240点。1行ずつ、その高さで読んでいる筋の絵を出す。帯の近くは左右に最大16pxほどゆれる。元の絵は64枚、1秒20枚'], ['速さの変わり方', '15秒で1周。−5倍を3.6秒 → ふつう3.8秒 → 5倍を3.2秒 → −5倍へ。間は約1秒ずつ。つまみと文の速さも、またいだ数も、同じ1つの速さから出す（途中は 3.5倍 のように小数で出す）'], ['色', '読む線 #ffd640、またいだ所の輪 #c22f1d、テープ #4a3028、机 #d8d0d6']], reduce:'巻き戻しで帯が出ている1枚で止めます。つまみは使えます。', prompt:`ビデオテープの巻き戻しで画面に横の帯が出るしくみを、Canvas 2D で「テレビの画面」と「テープの図」を並べて見せてください。
・背景は、うすい灰紫 #d8d0d6 の机。左に、黒いふち #2b2529 の丸い角のテレビ（4:3、画面の高さいっぱい）。右に、茶色いテープ #4a3028 が横に通る。
・テレビの中身は、昔の家庭のビデオ風の海辺。赤と白のパラソル、左右へはねる6色分けのボール、ゆれる波。64枚の絵をあらかじめ作り、くり返す。
・テープには、斜めの筋が並ぶ。1本の筋が絵1枚。筋の中に、その絵を細く斜めに縮めて入れる。
・黄色い読む線 #ffd640 を、テープの上のはしから下のはしへ1本引く。テープがふつうの速さなら筋とぴったり重なる。速さが v 倍なら、1枚の間に v−1 本の筋をまたぐように傾ける。
・画面は1行ずつ、「その高さで、読む線がどの筋にいるか」を計算し、その筋の絵を出す。筋の境目に近い所（筋の幅の11%以内）は信号が弱いので、白と灰色の横長のきず（砂あらし）を出し、絵を左右に最大16pxほどずらす。帯の場所を、手で決めない。
・またいだ所に、赤いふちの白い丸を付ける。画面の同じ高さにも、赤い三角の印を付けて、2つが同じ物だと分かるようにする。
・時間（15秒で1周）：5倍の巻き戻し（帯6本）から始めて3.6秒 → 1秒でふつうの速さにすると、帯が太くなって減り、消える。3.8秒見せて → 5倍の早送り（帯4本）を3.2秒 → また巻き戻しへ。
・砂あらしは1秒に10回だけ形を変え、画面全体は明滅させない。
・「テープの速さ」のつまみ（−9〜9倍）を付ける。説明の1文は、画面の中でまたいだ数から作る。速さを変えている途中は、四捨五入せず「3.5倍」のように小数で出し、帯の数と食いちがわせない。
・スマホでは、上にテレビ、下にテープを置く。`, code:`// y（画面の上0〜下1）の高さで、読む線がいる筋の番号。整数が、筋の境目
const track = y => .5 + slip + (speed - 1) * (y - .5);
for (let y = 0; y < height; y++){
  const t = track(y / height), edge = Math.abs(t - Math.round(t));
  const noise = Math.max(0, 1 - edge / .11);          // 境目に近いほど、信号が弱い
  const picture = clip[(now + Math.floor(t) * 2) % clip.length];   // 筋ごとに、ちがう時刻の絵
  copyRow(picture, y, shake(y) * noise);              // 1行だけ、横にずらして写す
  if (noise > 0){ g.globalAlpha = noise; drawSnow(y); g.globalAlpha = 1; }
}` });
SRC['巻き戻しの乱れ：筋をまたいだ所が、砂あらしになる'] = { source:[['US5319500A（Google Patents。早く動かした時の帯は、ヘッドがまたぐ斜めの筋の数に合い、5倍では4本。英語）', 'https://patents.google.com/patent/US5319500A/en'], ['VHS（Wikipedia。斜めの筋で録画すること、2つのヘッドを逆向きに6度ずつ傾けること、筋に合わせるしくみ。英語）', 'https://en.wikipedia.org/wiki/VHS']], checked:'2026年12月23日', verify:'5倍の早送りで帯が4本、というのは1つ目の資料の例のとおりです。巻き戻しの6本は資料に無く、同じ考え（速さ−1）から計算した数です。本物の帯の数と太さは、ヘッドの数や幅、録画の時間の設定でも変わります。となりの筋とは、本物では60分の1秒ほどのちがいですが、絵が切れるのが見えるように0.1秒にしました。筋の傾きも、見やすいように急にしています。図のテープは、読むたびに撮ったこまのように、ほぼ止めて見せています。' };
/* ---------- しまを足すと絵になる（2D・青写真） ---------- 絵を、横のしま×縦のしま（コサインの波）に分け、太いしまから順に足し直す。
   300×200点の絵を、300×200枚のしまに分ける（離散コサイン変換）。右は、しまの見本帳。細かいしまへ進むほど、全体が縮む。 */
items.push({ name:'しまを足すと絵になる：トンボの青写真', en:'Picture from Cosine Waves', h:460, wide:true, tags:['Canvas 2D', '波の足し算', '青写真', 'だんだん細かく'],
  desc:'写真のデータを小さくする方法（JPEG など）のもとになる考えです。どんな絵も、<b>太いしま・細いしまの足し算</b>で作れます。しまの1枚1枚には、トンボの形はどこにもありません。太いしまから順に足すと、ぼんやりした明るさ、体と4枚の羽、最後に羽の細かいすじ、の順に現れます。右は、しまの見本帳。足したしまほど、こく見えます。はじめの少しのしまで、だいたいの形が決まるので、残りを捨てても絵が分かります。読み込み中の画面で、ぼんやりした絵から細かくしていく見せ方に使えます。',
  init:(el) => { let st = null, touched = false; const V = MX.view2(el, (S) => {
      const { g, box, w, h, dpr:d } = S, nar = w < 600, say = caption(box, 'mx-s-video-cy'), W = 300, H = 200, K = 30, INK = [13, 52, 104], PAP = [243, 239, 228];
      const [PX, PY, PWd, PHt] = nar ? [0, 78, w, w / 1.5] : [0, 0, Math.min(h * 1.5, w * .64), h], B = nar ? { x:14, y:PY + PHt + 12, w:w - 28, h:h - PY - PHt - 24 } : { x:PWd + 26, y:88, w:w - PWd - 50, h:h - 112 };
      // 元の絵：光を通さない物ほど白く残る、日光写真のトンボ
      const src = sprite(W, H, 3, (c) => { c.fillStyle = '#0b0b0b'; c.fillRect(0, 0, W, H); const gl = c.createRadialGradient(150, 95, 20, 150, 100, 190); gl.addColorStop(0, '#1c1c1c'); gl.addColorStop(1, '#000'); c.fillStyle = gl; c.fillRect(0, 0, W, H); c.lineCap = 'round'; c.lineJoin = 'round';
        const fern = (x, y, a, L, n, op) => { c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = op; c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * .5, -L * .07, L, 0); c.stroke(); for (let i = 1; i < n; i++){ const u = i / n, X = L * u, Y = -L * .28 * u * (1 - u), l = L * .3 * Math.pow(1 - u, .8) * Math.min(1, u * 5) + 2; for (const s of [-1, 1]){ c.save(); c.translate(X, Y); c.rotate(s * (1.15 - u * .35)); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -l * .13, l, 0); c.quadraticCurveTo(l * .5, l * .13, 0, 0); c.fill(); c.restore(); } } c.restore(); };
        fern(-6, 206, -.62, 118, 17, .62); fern(306, -8, 2.35, 108, 16, .55); fern(312, 176, -2.95, 74, 12, .42);
        c.save(); c.translate(150, 74); c.rotate(.30);
        const wing = (a, L, wd, s, back) => { c.save(); c.translate(0, back ? 9 : 0); c.scale(s, 1); c.rotate(a); const shp = () => { c.beginPath(); c.moveTo(2, -2); c.bezierCurveTo(L * .3, -wd * .42, L * .8, -wd * .5, L * .97, -wd * .2); c.bezierCurveTo(L * 1.03, wd * .1, L * .86, wd * .5, L * .6, wd * .56); c.bezierCurveTo(L * .34, wd * (back ? .78 : .56), L * .12, wd * .42, 2, 3); c.closePath(); }; shp(); c.fillStyle = 'rgba(255,255,255,.36)'; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = .85; for (let i = 0; i < 6; i++){ const k = i / 5; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * .3, lerp(-wd * .36, wd * .5, k), L * .7, lerp(-wd * .44, wd * .62, k), L * 1.02, lerp(-wd * .22, wd * .4, k)); c.stroke(); } c.lineWidth = .55; for (let i = 1; i < 26; i++){ const x = L * i / 26, z = (i * 7 % 5) - 2; c.beginPath(); c.moveTo(x + z, -wd * .55); c.lineTo(x + 3 - z * .7, -wd * .1); c.lineTo(x - 1 + z * .6, wd * .2); c.lineTo(x + 4, wd * .8); c.stroke(); } c.restore(); shp(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#fff'; c.fillRect(L * .8, -wd * .43, L * .085, wd * .1); c.restore(); };
        for (const s of [-1, 1]){ wing(.16, 104, 27, s, true); wing(-.17, 112, 25, s, false); }
        c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 5, 8.5, 14, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-5.5, -13, 6.4, 6.8, -.35, 0, TAU); c.ellipse(5.5, -13, 6.4, 6.8, .35, 0, TAU); c.fill(); for (let i = 0; i < 9; i++){ const y = 21 + i * 9.6, r = 4.1 - (i < 2 ? .9 - i * .5 : 0) - Math.max(0, i - 6) * .5; c.beginPath(); c.ellipse(Math.sin(i * .22) * i * .5, y, r, 4.4, 0, 0, TAU); c.fill(); } c.strokeStyle = '#fff'; c.lineWidth = 1.5; for (const s of [-1, 1]){ c.beginPath(); c.moveTo(2, 103); c.quadraticCurveTo(2 + s * 4, 108, 2 + s * 2.5, 113); c.stroke(); for (const [a, b, e, f] of [[-8, -20, 13, -27], [2, -8, 16, -15]]){ c.beginPath(); c.moveTo(s * 4, a); c.lineTo(s * 12, b); c.lineTo(s * e, f); c.stroke(); } } c.restore(); });
      const small = sprite(W, H, 1, (c) => { c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, W, H); }), px = small.getContext('2d').getImageData(0, 0, W, H).data, f = new Float32Array(W * H); for (let i = 0; i < f.length; i++) f[i] = px[i * 4] / 255;
      const cosT = (N) => { const c = new Float32Array(N * N); for (let k = 0; k < N; k++) for (let x = 0; x < N; x++) c[k * N + x] = Math.cos(PI * (x + .5) * k / N) * Math.sqrt((k ? 2 : 1) / N); return c; }, CW = cosT(W), CH = cosT(H);
      // しまに分ける：横、縦の順
      const tm = new Float32Array(W * H), co = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let u = 0; u < W; u++){ let s = 0; const a = u * W, b = y * W; for (let x = 0; x < W; x++) s += CW[a + x] * f[b + x]; tm[b + u] = s; } for (let v = 0; v < H; v++) for (let y = 0; y < H; y++){ const c = CH[v * H + y], a = v * W, b = y * W; for (let u = 0; u < W; u++) co[a + u] += c * tm[b + u]; }
      // 細かさ（中心からの遠さ）で30の組に分け、組ごとの絵を先に作る
      const rad = (k) => k < 0 ? -1 : 1.6 * Math.pow(286 / 1.6, k / (K - 1)), G = [], cnt = []; { let tot = 0; const t2 = new Float32Array(W * H); for (let k = 0; k < K; k++){ const r0 = rad(k - 1), r1 = rad(k), o = new Float32Array(W * H); let n = 0; const vm = Math.min(H - 1, Math.floor(r1)); for (let v = 0; v <= vm; v++){ const row = t2.subarray(v * W, v * W + W); row.fill(0); const lo = r0 > v ? Math.ceil(Math.sqrt(r0 * r0 - v * v) * 1.5 + 1e-6) : 0, hi = r1 > v ? Math.min(W - 1, Math.floor(Math.sqrt(r1 * r1 - v * v) * 1.5)) : -1; for (let u = lo; u <= hi; u++){ const c = co[v * W + u], a = u * W; n++; if (c > -.004 && c < .004) continue; for (let x = 0; x < W; x++) row[x] += c * CW[a + x]; } if (hi >= lo) for (let y = 0; y < H; y++){ const c = CH[v * H + y], b = y * W; for (let x = 0; x < W; x++) o[b + x] += c * row[x]; } } tot += n; cnt.push(tot); G.push(o); } }
      const lut = new Uint32Array(1024); { const b = new Uint8Array(lut.buffer); for (let i = 0; i < 1024; i++){ const v = sm(-.02, .98, Math.pow(i / 1023, .8)); for (let j = 0; j < 3; j++) b[i * 4 + j] = lerp(INK[j], PAP[j], v); b[i * 4 + 3] = 255; } }
      const pic = document.createElement('canvas'); pic.width = W; pic.height = H; const pc = pic.getContext('2d'), im = pc.createImageData(W, H), out = new Uint32Array(im.data.buffer), done = new Float32Array(W * H); let nd = 0; const setDone = (n) => { while (nd < n){ const a = G[nd++]; for (let i = 0; i < done.length; i++) done[i] += a[i]; } while (nd > n){ const a = G[--nd]; for (let i = 0; i < done.length; i++) done[i] -= a[i]; } if (!n) done.fill(0); };
      // 紙の感じ：水彩紙のざらつきと、はけのあと
      const grain = sprite(PWd, PHt, d, (c) => { const Q = rng(3); for (let i = 0; i < PWd * PHt / 26; i++){ c.fillStyle = Q() < .5 ? `rgba(255,255,255,${Q() * .09})` : `rgba(0,14,40,${Q() * .12})`; c.fillRect(Q() * PWd, Q() * PHt, .6 + Q() * 1.8, .6 + Q() * 1.6); } for (let i = 0; i < 60; i++){ c.fillStyle = `rgba(${Q() < .5 ? '255,255,255' : '0,20,50'},${Q() * .035})`; c.fillRect(0, Q() * PHt, PWd, 1 + Q() * 9); } });
      const table = sprite(w, h, d, (c) => { c.fillStyle = '#f3efe4'; c.fillRect(0, 0, w, h); const Q = rng(14); for (let i = 0; i < w * h / 60; i++){ c.fillStyle = `rgba(90,80,50,${Q() * .07})`; c.fillRect(Q() * w, Q() * h, 1 + Q() * 2, 1); } });
      // 見本帳：1枚ずつのしま（強さを、こさで表す）と、遠くから見た図
      const TU = 30, TV = 20, TS = 32, lg = (c) => clamp(Math.log10(Math.abs(c) * 12 + 1) / 2.1), book = document.createElement('canvas'); book.width = TU * TS; book.height = TV * TS; { const q = book.getContext('2d'), m = q.createImageData(book.width, book.height); for (let v = 0; v < TV; v++) for (let u = 0; u < TU; u++){ const a = .22 + .78 * lg(co[v * W + u]), s = (co[v * W + u] < 0 ? -1 : 1) * (u + v ? 1 : -1); for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++){ const t = clamp(.5 - Math.cos(PI * (x + .5) * u / TS) * Math.cos(PI * (y + .5) * v / TS) * s * .5) * a, i = ((v * TS + y) * book.width + u * TS + x) * 4; for (let j = 0; j < 3; j++) m.data[i + j] = lerp(PAP[j], INK[j], t); m.data[i + 3] = 255; } } q.putImageData(m, 0, 0); }
      const spec = document.createElement('canvas'); spec.width = W; spec.height = H; { const q = spec.getContext('2d'), m = q.createImageData(W, H); for (let i = 0; i < co.length; i++){ const t = Math.pow(lg(co[i] * 1.6), .8); for (let j = 0; j < 3; j++) m.data[i * 4 + j] = lerp(PAP[j], INK[j], t); m.data[i * 4 + 3] = 255; } q.putImageData(m, 0, 0); }
      // 組ごとの、いちばん強いしま。足している間だけ、絵の左下の札に出し、見本帳の同じしまを赤いわくで示す
      const top = G.map((_, k) => { let b = [0, 0], m = 0; const r0 = rad(k - 1), r1 = rad(k); for (let v = 0; v < TV; v++) for (let u = 0; u < TU; u++){ const r = Math.sqrt(u * u / 2.25 + v * v), c = Math.abs(co[v * W + u]); if (u + v && r > r0 && r <= r1 && c > m){ m = c; b = [u, v]; } } return b; });
      const LOOP = 16, auto = (t) => track([[0, K], [.7, K], [2.5, 2], [3.1, 2], [6.7, 9], [9.2, 18], [12.2, K], [16, K]], t % LOOP, ease.linear); let p = K;
      S.sim = (dt, t) => { const q = touched ? damp(p, 1 + st.p / 100 * (K - 1), 6, dt) : auto(t); p = q; };
      S.frame = (dt, t) => { g.drawImage(table, 0, 0, w, h); const n = Math.floor(clamp(p, 0, K)), act = []; const bs = Math.max(0, n - 2); setDone(bs); // 新しく足したしまは、行き過ぎて、ゆれながら落ち着く
        for (let k = bs; k < Math.min(K, n + 1); k++){ const a = p - k; act.push([G[k], a >= 2.9 || p >= K ? 1 : a <= 0 ? 0 : 1 - Math.exp(-2.6 * a) * Math.cos(a * 4.6)]); }
        const A = act.map(x => x[0]), z = act.map(x => x[1]), L = done.length; for (let i = 0; i < L; i++){ let v = done[i]; for (let j = 0; j < A.length; j++) v += A[j][i] * z[j]; v = v * 1023 | 0; out[i] = lut[v < 0 ? 0 : v > 1023 ? 1023 : v]; } pc.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(pic, PX, PY, PWd, PHt); g.drawImage(grain, PX, PY, PWd, PHt);
        const now = n < 11 && p - n > .001 && (touched ? false : t % LOOP > 3.1) ? top[n] : null, ka = now ? Math.pow(Math.sin(PI * (p - n)), .7) : 0; if (now){ const q = Math.min(PWd, PHt) * .3, qx = PX + 12, qy = PY + PHt - q - 12; g.globalAlpha = Math.min(1, ka * 1.4); g.drawImage(book, now[0] * TS, now[1] * TS, TS, TS, qx, qy, q, q); g.lineWidth = 3.5; g.strokeStyle = '#d2452b'; g.strokeRect(qx, qy, q, q); g.globalAlpha = 1; }   /* 絵の全面には重ねない。広い面が明滅するため */
        // 見本帳。足し終えた所までが、いつも枠の8割くらいに入るように縮める
        const R = rad(p - 1 + .001), ts = Math.max(B.h / H, B.w / W, Math.min(B.h / (Math.max(2.4, R) * 1.16 + .6), nar ? 64 : 92)), nu = Math.min(W, Math.ceil(B.w / ts)), nv = Math.min(H, Math.ceil(B.h / ts)), tileA = sm(nar ? 9 : 11, nar ? 14 : 16, ts); g.save(); g.beginPath(); g.rect(B.x, B.y, B.w, B.h); g.clip();
        if (tileA < 1){ g.imageSmoothingEnabled = ts < 3; g.drawImage(spec, B.x, B.y, W * ts, H * ts); g.imageSmoothingEnabled = true; } if (tileA > 0){ g.globalAlpha = tileA; for (let v = 0; v < Math.min(nv, TV); v++) for (let u = 0; u < Math.min(nu, TU); u++) g.drawImage(book, u * TS, v * TS, TS, TS, B.x + u * ts, B.y + v * ts, ts - Math.min(3, ts * .08), ts - Math.min(3, ts * .08)); g.globalAlpha = 1; }
        g.beginPath(); g.rect(B.x - 5, B.y - 5, B.w + 10, B.h + 10); g.ellipse(B.x, B.y, (R * 1.5 + .7) * ts, (R + .7) * ts, 0, PI / 2, 0, true); g.lineTo(B.x, B.y); g.closePath(); g.fillStyle = 'rgba(243,239,228,.80)'; g.fill('evenodd'); g.beginPath(); g.ellipse(B.x, B.y, (R * 1.5 + .7) * ts, (R + .7) * ts, 0, 0, PI / 2); g.lineWidth = 2.5; g.strokeStyle = '#d2452b'; g.stroke(); if (now){ g.globalAlpha = Math.min(1, ka * 1.4); g.lineWidth = 3.5; g.strokeRect(B.x + now[0] * ts - 1, B.y + now[1] * ts - 1, ts, ts); g.globalAlpha = 1; } g.restore(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(13,52,104,.55)'; g.strokeRect(B.x, B.y, B.w, B.h);
        const c0 = n ? cnt[n - 1] : 0, c = Math.round(n >= K ? cnt[K - 1] : lerp(c0, cnt[n], p - n)); if (!touched) follow(el, 0, Math.round((p - 1) / (K - 1) * 100), Math.round((p - 1) / (K - 1) * 100) + '%');
        say((c < 60 ? (now ? '赤わくのしまを足す' : 'まだ、何の絵か分からない') : c < 700 ? (now ? '赤わくのしまを足す' : 'ぼんやり、羽の形だけ') : c < 9000 ? '体と、4枚の羽がはっきり' : c < 59000 ? '羽の細かいすじまで見える' : '全部、しまの足し算') + `<small>足したしま ${c.toLocaleString('ja-JP')}枚</small>`); };
    }, { still:.5, cls:'mx-s-video-tall mx-s-video-cyb', label:'青い日光写真。ぼやけたしまの模様に、細かいしまが足されて、羽を広げたトンボと草が現れる。右には、しまの見本が並ぶ' });
    st = MX.panel(el, [['p', '足すしま', 0, 100, 1, 0, v => v + '%']], () => { touched = true; }); return V; },
  recipe:[['しま', '300×200点の絵を、横300種×縦200種＝60,000枚のしま（コサインの波）に分ける'], ['足す順', '太いしまから。細かさで30の組に分け、16秒で1周。0.7秒後から1.8秒かけてはがし、3.1秒から9.1秒かけて足し直す'], ['足している1枚', 'はじめの約3.5秒は、組の中でいちばん強いしまを1枚、絵の左下の小さな札（絵の高さの3割）に出し、見本帳の同じしまも赤いわくで示す。広い面が明滅するので、絵の全面には重ねない。1秒に約2枚'], ['足し方', '新しい組は、強さ0から始まり、行き過ぎてゆれながら1に落ち着く'], ['見本帳', '右へ行くほど横に細かく、下へ行くほど縦に細かいしま。赤い線の内側が、足した分。こいほど強いしま'], ['縮み方', '足した分が、いつも枠の高さの約8割に入る大きさにする。小さくなったら、1枚を1つの点で表す'], ['色', '紙 #f3efe4、青 #0d3468、赤い線 #d2452b']], reduce:'全部のしまを足した1枚で止めます。つまみは使えます。', prompt:`「どんな絵も、しまの足し算で作れる」ことを、青い日光写真（青写真）風の画面で見せる見本を、Canvas 2D で作ってください。
・左に大きな青い絵（3:2）、右に白い紙 #f3efe4 の上の「しまの見本帳」。青は #0d3468。紙のざらつきと、はけのあとを薄く重ねる。
・元の絵は、羽を広げたトンボと、すみの草の葉。日光写真のように、青い地に白く抜く。羽には細かい網の目のすじを入れる。300×200点の白黒の明るさとして持つ。
・この絵を、2次元の離散コサイン変換で、300×200枚のしまの強さに分ける。√((横の細かさ÷1.5)²＋縦の細かさ²) の小さい順に30の組にし、組ごとに絵へ戻した物を先に作っておく。
・表示する絵は、足し終えた組の合計。新しい組は、強さ0から始めて行き過ぎ、2〜3回ゆれて1に落ち着かせる。ぼかしフィルターは使わない。
・時間（16秒で1周）：完成した絵から始める。0.7秒後から1.8秒かけて、細かいしまから順にはがし、6枚くらいまで減らす。何の絵か分からない、ぼんやりしたしまになる。3.1秒から、9.1秒かけて足し直す。はじめの約3.5秒は、いま足している組でいちばん強いしまを1枚、絵の左下の小さな札（赤いわく、絵の高さの3割）に出して消し、見本帳の同じしまにも赤いわくを付ける。広い面が明滅するので、絵の全面には重ねない。1秒に2枚ほどの、ゆっくりした速さにする。約200枚でトンボの形、約4,000枚で体の節、最後に羽の網の目が出る。完成を3.8秒見せる。
・見本帳は、右へ行くほど横に細かく、下へ行くほど縦に細かいしまを並べた物。強いしまほど、こく描く。足した分の境目に赤い線 #d2452b の弧を引き、その外は薄くする。足した分が、いつも枠の高さの8割に入るように、全体を縮めていく。しまが7pxより小さくなったら、1枚を1つの点で表す。
・「足すしま」のつまみ（0〜100%）と、足した枚数の表示を付ける。左上の1文は枚数から決める。
・スマホでは、絵を上、見本帳を下に置く。`, code:`// 絵 → しまの強さ（横、縦の順に分ける）。wave[k][x] = cos(π(x+.5)k/N) × 決まった倍率
const strength = (u, v) => sum(y => waveH[v][y] * sum(x => waveW[u][x] * photo[y][x]));
// 細かさの小さい順に30の組へ。組ごとの絵 = 強さ × 横のしま × 縦のしま、の合計
const group = (u, v) => Math.floor(29 * Math.log(Math.hypot(u / 1.5, v) / 1.6) / Math.log(286 / 1.6)) + 1;
// 表示：足し終えた組の合計に、新しい組をゆらしながら足す
const settle = a => a <= 0 ? 0 : 1 - Math.exp(-2.6 * a) * Math.cos(4.6 * a);
image[i] = done[i] + newest.reduce((s, k) => s + groups[k][i] * settle(progress - k), 0);` });
SRC['しまを足すと絵になる：トンボの青写真'] = { source:[['Discrete cosine transform（Wikipedia。絵をコサインの波の足し算で表すこと、少ない波に絵の大事な所が集まること、JPEG が 8×8 点ごとに64のしまで使うこと。英語）', 'https://en.wikipedia.org/wiki/Discrete_cosine_transform']], checked:'2026年12月23日', verify:'絵をコサインの波の足し算で表せることと、太いしまに大事な所が集まることは資料のとおりです。JPEG は、絵を8×8点の小さなますに切って、ますごとに64枚のしまで表します。見本は、変わり方が見やすいように、絵の全体を1つのますとして分けました。しまがゆれて落ち着く動きは、見せるための演出です。足す枚数は300×200点の絵の場合で、絵によって、見え始める枚数は変わります。' };
/* ---------- 回る彫刻（3D・立体ゾートロープ） ---------- 羽の形が少しずつちがう鳥が12羽。台は止まらずに回る。
   カメラが1秒に10こま写すので、1こまに「ちょうど1羽ぶん」回ると、同じ席に次の形の鳥が来て、羽ばたいて見える。 */
items.push({ name:'回る彫刻：1こまに1羽ぶんで、羽ばたきだす', en:'3D Zoetrope Sync', h:480, wide:true, tags:['three.js', 'こま撮り', '彫刻', '目の錯覚'],
  desc:'丸い台の上に、羽の形が少しずつちがう焼き物の鳥が12羽ならんでいます。どの鳥も台に止めてあり、羽の形も変わりません。回っているのは台だけです。それなのに、1秒に10こま写すカメラで見て、台が<b>1こまに、ちょうど1羽ぶん</b>回ると、どの鳥もその場で羽ばたきだします。同じ席に、次の形の鳥が入れ替わるからです。まず、真ん中のいちばん手前の席だけを見てください。次に、赤い鳥を目で追うと、となりの席へ飛び移っていくのが見えます。速さが少しずれると、鳥の列はゆっくり進んだり、もどったりします。商品をぐるりと見せる映像や、止まった物が動きだす表紙に使えます。',
  init:(el) => { let st = null, touched = false; const nar0 = el.clientWidth < 600, V = MX.view3(el, (S) => {
      const { T, box, scene } = S, say = caption(box, 'mx-s-video-zo'), N = 12, SEC = TAU / N, FPS = 10, disc = S.group(), RB = 3.02;
      const white = S.mat('#f3eee4', .42), red = S.mat('#dd4326', .4), gold = S.mat('#c79a4b', .3, .85), base = S.mat('#5b9180', .7);
      // 台：1枚の円盤と、真ん中の低い段
      const lathe = (pts, m, p = disc) => S.add(new T.LatheGeometry(pts.map(a => new T.Vector2(...a)).reverse(), 96), m, p);
      lathe([[0, 0], [4.02, 0], [4.08, -.06], [4.08, -.26], [4.0, -.32], [0, -.32]], base); lathe([[0, .3], [1.32, .3], [1.38, .24], [1.38, 0]], S.mat('#285549', .5)); lathe([[4.09, -.07], [4.13, -.1], [4.13, -.2], [4.09, -.23]], gold);
      scene.fog = new T.Fog('#2c5e51', nar0 ? 12.6 : 9.6, nar0 ? 19 : 15);   // 奥の列は、背景の色へしずむ。手前の列だけがはっきり見える
      const foot = S.add(new T.CylinderGeometry(.7, 1.3, .7, 64), S.mat('#22463d', .6)); foot.position.y = -.68;
      const fill = new T.DirectionalLight(0xffeedd, 1.1); fill.position.set(1, -1.5, 9); scene.add(fill);   // 手前からの弱い光。こちらへ上がった羽の裏が、灰色の板に見えないように
      // 鳥：体は1つながりの回転体を曲げた物。羽は2つに折れ、先が遅れて動く
      const bodyG = (() => { const n = 26, m = 14, p = [], ix = []; for (let i = 0; i <= n; i++){ const u = i / n, x = lerp(-.62, .62, u), r = .148 * Math.pow(Math.sin(PI * Math.pow(u, .9)), .8) * (u < .3 ? .55 + 1.5 * u : 1) * (u > .74 ? 1 - .32 * sm(.74, .84, u) + .16 * sm(.84, .92, u) : 1), y = .05 * Math.sin(PI * u) + (u > .7 ? .09 * sm(.7, 1, u) - .10 * sm(.93, 1, u) : 0), fl = u < .22 ? lerp(.28, 1, u / .22) : 1, wd = u < .22 ? lerp(1.9, 1, u / .22) : 1; for (let j = 0; j < m; j++){ const a = j / m * TAU, q = Math.max(.004, r + (u < .1 ? .035 * (1 - u * 10) : 0)); p.push(x, y + Math.sin(a) * q * fl, Math.cos(a) * q * wd); if (i < n){ const A = i * m + j, B = i * m + (j + 1) % m; ix.push(A, B, A + m, B, B + m, A + m); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
      const wingG = (a1, a2, s) => { const ns = 14, nc = 6, p = [], ix = []; for (const sd of [1, -1]) for (let i = 0; i <= ns; i++){ const u = i / ns, L = 1.14, l = u * L, e = .46, ang = a1 + (a2 - a1) * sm(.3, .62, u), k = Math.min(l, e), m1 = clamp(l - e, 0, .16), m2 = Math.max(0, l - e - .16), am = (a1 + ang) / 2, y = Math.sin(a1) * k + Math.sin(am) * m1 + Math.sin(ang) * m2, z = .07 + Math.cos(a1) * k + Math.cos(am) * m1 + Math.cos(ang) * m2, ch = .42 * (1 - .3 * u) * Math.pow(Math.max(0, 1 - Math.pow(u, 1.9)), .8) + .012, x0 = .24 + .14 * Math.sin(u * PI * .9) - .62 * u * u; for (let j = 0; j <= nc; j++){ const c = j / nc, th = .032 * (1 - u * .7) * Math.sin(PI * Math.sqrt(c)) + .004; p.push(x0 - c * ch, y + .055 + .04 * Math.sin(PI * c) + sd * th * .5, s * z); } } const row = nc + 1, off = (ns + 1) * row; for (let q = 0; q < 2; q++) for (let i = 0; i < ns; i++) for (let j = 0; j < nc; j++){ const A = q * off + i * row + j, B = A + row; if ((q === 0) === (s > 0)) ix.push(A, B, A + 1, B, B + 1, A + 1); else ix.push(A, A + 1, B, B, A + 1, B + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
      for (let i = 0; i < N; i++){ const f = mod(-i / N, 1), a = f * TAU, m = i ? white : red, g = S.group(disc); g.rotation.y = i * SEC;   // となりの席ほど、1こまずつ形が進んでいる
        const b = S.group(g); b.position.set(0, 1.5 - .13 * Math.sin(a + .5), RB); b.rotation.z = .1 + .08 * Math.cos(a); b.scale.setScalar(1.22); S.add(bodyG, m, b); const a1 = .12 + .66 * Math.sin(a), a2 = .02 + .98 * Math.sin(a - .95); for (const s of [-1, 1]) S.add(wingG(a1, a2, s), m, b); const beak = S.add(new T.ConeGeometry(.03, .13, 12), gold, b); beak.rotation.z = -PI / 2 - .15; beak.position.set(.665, .02, 0);
        const y0 = b.position.y - .06, rod = S.add(new T.CylinderGeometry(.016, .016, 1, 8), gold, g); rod.scale.y = y0; rod.position.set(0, y0 / 2, RB);
        const pin = S.add(new T.CylinderGeometry(.13, .15, .07, 24), i ? gold : red, g); pin.position.set(0, .035, RB); }
      // 描く回数を減らすため、同じ素材の物を1つの形にまとめる
      { disc.rotation.y = 0; disc.updateMatrixWorld(true); const by = new Map(); disc.traverse(o => { if (o.isMesh){ if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(o); } });
        for (const [m, L] of by){ const P = [], Nm = [], I = []; for (const o of L){ const q = o.geometry.clone().applyMatrix4(o.matrixWorld), b = P.length / 3, a = q.attributes, id = q.index.array; for (let i = 0; i < a.position.array.length; i++){ P.push(a.position.array[i]); Nm.push(a.normal.array[i]); } for (let i = 0; i < id.length; i++) I.push(id[i] + b); q.dispose(); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nm, 3)); g.setIndex(I); by.set(m, g); for (const o of L) if (o.geometry !== bodyG) o.geometry.dispose(); }
        bodyG.dispose(); disc.clear(); for (const [m, g] of by) S.add(g, m, disc); }
      let rot = 0, tick = 0, sp = 1, eff = 1; disc.rotation.y = rot; const LOOP = 19, auto = (t) => track([[0, 1], [4.6, 1], [5.2, 1.045], [7.8, 1.045], [9.4, .07], [12.6, .07], [14.2, .955], [16.4, .955], [17, 1], [19, 1]], t % LOOP, ease.inOutSine);
      S.sim = (dt, t) => { sp = touched ? damp(sp, st.v, 6, dt) : auto(t); if (Math.abs(sp - 1) < .002) sp = 1; tick += dt * FPS; while (tick >= 1){ tick -= 1; const slip = rot / SEC - Math.round(rot / SEC); eff = !touched && sp === 1 && Math.abs(slip) > .002 ? 1 - clamp(slip * .2, -.02, .02) : sp; rot += eff * SEC; disc.rotation.y = rot; } };
      S.frame = () => { if (!touched) follow(el, 0, Math.round(eff * 100) / 100, eff.toFixed(2) + '羽'); const e = eff, d = e - 1; say((Math.abs(d) < .006 ? 'その場で、羽ばたいて見える' : e < .3 ? '鳥は台に付いたまま。台ごと回る' : Math.abs(d) < .12 ? (d > 0 ? '少し速いと、列が前へ飛ぶ' : '少しおそいと、列がうしろへ') : e < 1 ? '1羽ぶんに、まだ足りない' : '1羽ぶんを、こえている') + `<small>1こまに ${e.toFixed(2)}羽ぶん回る</small>`); };
      if (S.controls){ S.controls.minPolarAngle = .5; S.controls.maxPolarAngle = 1.4; }
    }, { cam:nar0 ? [0, 10, 10.8] : [0, 6.2, 11], target:nar0 ? [0, .9, 0] : [0, .35, .35], fov:nar0 ? 34 : 29, fit:nar0 ? 1.15 : 2, env:.6, sun:3, sunAt:[-5, 8, 5], sunColor:0xfff0d6, shadow:6, exposure:.98, bg:'radial-gradient(circle at 42% 40%, #3f7565, #1f4238 75%)', still:2, cls:'mx-s-video-tall', label:'丸い台に、羽の形が少しずつちがう鳥の彫刻が12羽ならんで回る。速さが合うと、鳥がその場で羽ばたいて見える' });
    st = MX.panel(el, [['v', '1こまに回る量', 0, 1.2, .01, 1, v => v.toFixed(2) + '羽']], () => { touched = true; }); return V; },
  recipe:[['鳥', '12羽。羽ばたき1回を12の形に分け、となりへ1つずつ形をずらして置く。1羽は赤'], ['カメラ', '1秒に10こま。こまの間は、前の絵のまま止める'], ['回る速さ', '19秒で1周。1こまに1羽ぶん（1.2秒で1回転）を4.6秒 → 1.045羽ぶんを2.6秒 → 0.07羽ぶんを3.2秒 → 0.955羽ぶんを2.2秒 → 1羽ぶんへ'], ['羽', '付け根は中心から約38度ずつ、先は約56度ずつ上下。先は約54度ぶん遅れる'], ['奥のうすさ', '奥の列は、背景の緑 #2c5e51 へしずめる。手前の列だけが白く見える'], ['色', '白い焼き物 #f3eee4、赤 #dd4326、金 #c79a4b、台 #5b9180、背景 #3f7565〜#1f4238']], reduce:'鳥がならんだ1枚で止めます。', prompt:`回る円盤の上の、動かない鳥の彫刻が、羽ばたいて見えだす「立体ゾートロープ」を three.js で作ってください。
・深い緑の背景 #3f7565〜#1f4238。少し明るい緑の丸い台 #5b9180（半径4.1、金のふち）の全体を、下も切らずに見せる。左上から暖かい光。
・台の上に、白い焼き物 #f3eee4 の鳥を12羽、30度ずつ並べる。金の細い棒で支え、頭は回る向き。体は1つながりのなめらかな形、羽は途中で折れて、先が付け根より遅れて上下する。
・12羽の羽の形は、羽ばたき1回を12に分けた物。同じ席に、次のこまで「次の形」が来るように、1羽ずつ形をずらす。鳥そのものは動かさない。1羽だけ赤 #dd4326 にする。
・手前の鳥を大きく、はっきり見せる。羽は先へ行くほど細く、うしろへ反らせる。手前から弱い光を足し、羽の裏を灰色にしない。カメラは斜め上（約30度）から近づけ、奥の列が手前の列に重ならない高さにする。奥の列は霧で背景の緑 #2c5e51 へしずめる。いちばん手前の席は、画面の真ん中に置く。スマホでは見下ろしを約40度にして引き、12羽と台の全部を左右で切らずに入れる。
・主役のしくみ：台は連続して回るが、画面に出す角度は1秒に10回だけ新しくする（10こまのカメラ）。1.2秒で1回転なら、1こまにちょうど1羽ぶん（30度）回り、どの席の鳥も、その場で羽ばたいて見える。羽の形を時間で変えることは、しない。
・時間（19秒で1周）：はじめから羽ばたいて見える（1こまに1羽ぶんを4.6秒）→ 1.045羽ぶんにすると、鳥の列がゆっくり前へ進む → 0.07羽ぶんまで遅くして、鳥は台に付いたままで、台ごと回っているだけだと3.2秒見せる → 0.955羽ぶんで、列がゆっくりうしろへ流れる → また1羽ぶんへ。
・明るさを点滅させて止める方法は使わない（目に悪いため）。
・「1こまに回る量」のつまみ（0〜1.2羽ぶん）を付ける。左上に「1こまに何羽ぶん回ったか」と、それで決まる1文を出す。ドラッグで見る向きを変えられる。`, code:`// 形は、作る時に1羽ずつずらすだけ。あとは変えない
for (let i = 0; i < 12; i++){
  const phase = ((12 - i) % 12) / 12;                 // となりの席ほど、1こま分ちがう
  const bird = makeBird({ wing: .66 * Math.sin(phase * Math.PI * 2) });
  bird.rotation.y = i * Math.PI * 2 / 12;
  disc.add(bird);
}
// 角度は、1秒に10回だけ新しくする（10こまのカメラで見た絵）
tick += dt * 10;
while (tick >= 1){ tick--; angle += birdsPerFrame * Math.PI * 2 / 12; disc.rotation.y = angle; }` });
SRC['回る彫刻：1こまに1羽ぶんで、羽ばたきだす'] = { source:[['Zoetrope（Wikipedia。立体の模型をならべた物、1887年にカモメの羽ばたきの石こう模型10個を使った例、回る速さと光の合わせ方がずれると進む・もどること。英語）', 'https://en.wikipedia.org/wiki/Zoetrope']], checked:'2026年12月23日', verify:'少しずつ形のちがう模型を円に並べ、1つぶん回るごとに見せると動いて見えること、速さが少しずれると前後へゆっくり流れることは資料のとおりです。本物は、一瞬だけ光る照明や、細いすき間を使います。見本は、目に負担をかけないように、点滅させずに「1秒10こまのカメラ」で見た絵にしました。鳥の形と速さは見本用です。羽の形は、鳥の種類を表した物ではありません。' };
TABS.push({ id:'video', label:'映像信号', icon:'▤',
  intro:'1本の線、1つの穴、1粒の点。<b>小さな物を順番に並べるだけで、絵が現れる</b>のが、映像のしくみのおもしろさです。乱れやずれも、飾りで足したのではなく、送り方・写し方をそのまま計算して出しています。',
  sections:[{ title:'映像信号', layout:'cards lg', items }] });
VD.annotate(TABS, SRC);
})();
