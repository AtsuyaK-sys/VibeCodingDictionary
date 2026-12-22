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
const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

const SRC = {};
/* ---------- 穴の円板テレビ（2D） ---------- 30の穴が、うずに並ぶ。穴が窓を横切る間だけ、うしろのネオン灯の光が見える。
   目に残る光（TAU_E 秒で消える）だけで絵になる。遅いと点、速いと顔。 */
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
  desc:'黒い円板に、30の小さな穴がうずの形に並んでいます。穴が窓を横切る間だけ、うしろのネオン灯が見えます。<b>1つの穴が横に1本、30の穴で絵が1枚</b>。速く回っている時は、ふり向く人の顔に見えますが、遅くすると、光の点が1つ走っているだけだと分かります。1920年代のテレビのしくみです。読み込みの場面や、「少しずつ見えてくる」場面の表紙に向いています。',
  init:(el) => { let st = null, touched = false; const V = MX.view2(el, (S) => {
      const { g, box, w, h, dpr:d } = S, nar = w < 600, say = caption(box, 'mx-s-video-lt'), N = 30, STEP = TAU / N, PW = nar ? Math.min(w - 28, 290) : Math.min(476, (h - 64) / .75), PH = PW * .75, R = PW / STEP, LH = PH / N, px = nar ? w / 2 : w - PW / 2 - 40, py = nar ? 96 + PH / 2 : 38 + PH / 2, cx = px, cy = py + R - PH / 2, TE = .2, LW = NIP.W;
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
      const r2 = nar ? 62 : 104, ix = nar ? w - r2 - 18 : 24 + r2 + 14, iy = nar ? h - r2 - 14 : h - r2 - 26, mini = sprite(r2 * 2 + 8, r2 * 2 + 8, d, (c) => { c.translate(r2 + 4, r2 + 4); c.beginPath(); c.arc(0, 0, r2, 0, TAU); c.fillStyle = '#1b1a1e'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#c9974c'; c.stroke(); for (let i = 0; i < 3; i++){ c.beginPath(); c.arc(0, 0, r2 * .52, i * TAU / 3 + .22, (i + 1) * TAU / 3 - .22); c.arc(0, 0, r2 * .24, (i + 1) * TAU / 3 - .42, i * TAU / 3 + .42, true); c.closePath(); c.fillStyle = '#4a2a17'; c.fill(); } c.beginPath(); c.arc(0, 0, r2 * .14, 0, TAU); c.fillStyle = '#d5a559'; c.fill(); c.beginPath(); c.arc(0, 0, r2 * .05, 0, TAU); c.fillStyle = '#5a3a18'; c.fill();
        for (let i = 0; i < N; i++){ const a = -PI / 2 - i * STEP, q = r2 * (.93 - .22 * i / N); c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, nar ? 1.5 : 2.1, 0, TAU); c.fillStyle = '#ffe9c9'; c.fill(); } });
      let ph = -.35, sp = 12.5, tp = .1; { const f = NIP.get(3); for (let i = 0; i < E.length; i++) E[i] = f[i] * .84; }   // ph：円板の回った数（1で1周）、sp：1秒に回る数
      const LOOP = 15, auto = (t) => Math.exp(track([[0, Math.log(12.5)], [1.2, Math.log(12.5)], [3.6, Math.log(.16)], [6.2, Math.log(.2)], [10.4, Math.log(12.5)], [15, Math.log(12.5)]], t % LOOP, ease.inOutSine));
      S.sim = (dt, t) => { sp = damp(sp, touched ? st.sp : auto(t), touched ? 3 : 30, dt); tp += dt * (.05 + .07 * sm(.5, 4, sp)); const f = NIP.get(Math.floor(tp * NIP.F) % NIP.F), k = Math.exp(-dt / TE), gain = Math.max(.12, 1 - Math.exp(-1 / sp / TE)); for (let i = 0; i < E.length; i++) E[i] *= k;
        const a = ph * N, b = (ph + sp * dt) * N; ph += sp * dt;   // 通った分だけ、明るさを足す。1の位が「何本目か」、小数が横の位置
        for (let q = Math.floor(a); q <= Math.floor(b); q++){ const n = mod(q, N), x0 = Math.max(0, a - q) * LW, x1 = Math.min(1, b - q) * LW; for (let x = Math.floor(x0); x < x1 && x < LW; x++){ const c = Math.min(x + 1, x1) - Math.max(x, x0), i = n * LW + x, late = Math.exp(-(b - q - (x + .5) / LW) / N / sp / TE); E[i] += f[i] * gain * c * clamp(late); } } };
      S.frame = () => { g.drawImage(back, 0, 0, w, h); const fast = sm(1.2, 5, sp);
        // 窓：目に残っている光
        for (let i = 0; i < E.length; i++){ const c = LUT[Math.min(255, E[i] * 262 | 0)], j = i * 4; im.data[j] = c[0]; im.data[j + 1] = c[1]; im.data[j + 2] = c[2]; im.data[j + 3] = 255; } pg.putImageData(im, 0, 0);
        fg.imageSmoothingEnabled = true; const LP = flat.height / N; for (let n = 0; n < N; n++) fg.drawImage(pic, 0, n, LW, 1, 0, n * LP, flat.width, LP + .6); fg.fillStyle = 'rgba(14,4,2,.42)'; for (let n = 0; n < N; n++) fg.fillRect(0, (n + 1) * LP - LP * .16, flat.width, LP * .16);
        g.save(); win(); g.clip(); g.fillStyle = '#170805'; g.fillRect(px - PW, py - PH, PW * 2, PH * 2); const cut = 12, sw = PW / Math.ceil(PW / cut); for (let x = 0; x < PW - .1; x += sw){ const u = x + sw / 2 - PW / 2, dy = R - Math.sqrt(R * R - u * u); g.drawImage(flat, x * d, 0, sw * d, flat.height, px - PW / 2 + x, py - PH / 2 + dy, sw + .5, PH); } g.restore();
        win(); g.lineWidth = nar ? 3 : 4; g.strokeStyle = '#c4934a'; g.stroke(); g.lineWidth = 1; g.strokeStyle = 'rgba(255,232,180,.7)'; g.stroke();
        // 穴：窓の中では光り、外では暗い。速くなると見えなくなる
        const vis = 1 - fast, p = ph * N; if (vis > .01) for (let q = Math.floor(p) - 1; q <= Math.floor(p) + 1; q++){ const n = mod(q, N), u = p - q, a = -PI / 2 + (u - .5) * STEP, r = rad(n), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, s = LH * .5; if (x < -20 || x > w + 20) continue; const inn = u > 0 && u < 1;
          if (inn){ const v = .35 + .65 * NIP.get(Math.floor(tp * NIP.F) % NIP.F)[n * LW + Math.min(LW - 1, u * LW | 0)], gl = g.createRadialGradient(x, y, 0, x, y, LH * 4.2); gl.addColorStop(0, `rgba(255,170,90,${.75 * v * vis})`); gl.addColorStop(.3, `rgba(255,90,30,${.32 * v * vis})`); gl.addColorStop(1, 'rgba(255,70,20,0)'); g.fillStyle = gl; g.fillRect(x - LH * 4.2, y - LH * 4.2, LH * 8.4, LH * 8.4); }
          g.globalAlpha = vis; g.beginPath(); g.arc(x, y, s + 2, 0, TAU); g.fillStyle = '#c99a52'; g.fill(); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fillStyle = inn ? '#fff0d4' : '#050405'; g.fill(); if (u < -.07 || u > 1.07){ g.fillStyle = '#d9b67c'; g.font = `700 ${nar ? 11 : 13}px ${FONT}`; g.textAlign = 'center'; g.fillText(n + 1, x, y + s + 16); } g.globalAlpha = 1; }
        // 全体図
        g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(ix + 3, iy + 6, r2 + 5, r2 + 4, 0, 0, TAU); g.fill(); g.save(); g.translate(ix, iy); g.rotate(ph * TAU + STEP / 2 - PI * 0); g.globalAlpha = 1; g.drawImage(mini, -r2 - 4, -r2 - 4, r2 * 2 + 8, r2 * 2 + 8); g.restore();
        g.beginPath(); g.arc(ix, iy, r2 * .945, -PI / 2 - STEP / 2, -PI / 2 + STEP / 2); g.arc(ix, iy, r2 * .70, -PI / 2 + STEP / 2, -PI / 2 - STEP / 2, true); g.closePath(); g.fillStyle = 'rgba(255,106,40,.55)'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#ffd9a0'; g.stroke();
        if (!touched) follow(el, 0, Math.round(sp * 10) / 10, sp.toFixed(1) + '回');
        const left = mod(Math.floor(ph * N), N) + 1; say((sp < .45 ? '1つの穴が、横に1本だけ照らす' : sp < 2.2 ? '30本たまると、1枚になる' : sp < 8 ? '光がつながってきた' : '点のまま、顔に見える') + `<small>${sp < .45 ? `いま ${left}本目／30本` : `1秒に ${sp.toFixed(1)}回転`}</small>`); };
    }, { still:1, cls:'mx-s-video-nip', label:'木の箱に入った黒い円板。小さな穴が窓を横切るたびに、だいだい色の光の線が1本ずつ増え、速く回すと人の顔になる' });
    st = MX.panel(el, [['sp', '回す速さ', .1, 12.5, .1, 1, v => v.toFixed(1) + '回']], () => { touched = true; }); return V; },
  recipe:[['円板', '穴は30。12度ずつ、1本分ずつ内側へ'], ['窓', '横476 × 縦357px（スマホは幅いっぱい）。幅は、となりの穴までの間と同じ'], ['目に残る光', '0.2秒で約3分の1に減る。これだけで、点が線に、線が面になる'], ['速さ', '15秒で1周。1秒に12.5回転 → 2.4秒で0.16回転まで落とす → 約2.6秒ゆっくり → 4.2秒で12.5回転へ → 約4.6秒見せる'], ['絵', '横72 × 縦30本。顔の形に左上から光を当てて、明るさを計算'], ['色', 'ネオン #ff5a1a〜#ffe9c0、円板 #1d1c21、真ちゅう #c4934a、木 #5a341c']],
  reduce:'速く回って、顔が見えている1枚で止めます。つまみは使えます。',
  prompt:`穴の開いた円板で絵を映す、昔のテレビのしくみを、Canvas 2D の大きな見本で見せてください。
・背景は濃い木目 #5a341c。大きな黒い円板 #1d1c21（ふちは真ちゅう #c4934a）の上のふちだけが、画面いっぱいに見える。
・円板には30の穴を、12度ごとに、1本分ずつ内側へずらして、うずに並べる。円板は時計回り。上の窓（横476×縦357px、弓なりの四角）を、穴が左から右へ1つずつ横切る。窓の幅は、となりの穴との間と同じなので、窓の中に穴はいつも1つ。
・窓のうしろにネオン灯があり、穴の所だけ光が見える。光の強さは、その瞬間に穴がいる場所の、元の絵の明るさ。色は暗い所 #170805 から、だいだい #ff5a1a、明るい所 #ffe9c0。
・窓の中は、横72×縦30のますで「目に残る光」を持つ。穴が通ったますに光を足し、毎回 exp(−経過秒÷0.2) を掛けて減らす。絵を直接はることは、しない。
・元の絵は、左右にふり向きながら口を動かす人の顔（立体の形に左上から光を当てて計算）。
・時間（15秒で1周）：1秒12.5回転で、顔が見えている所から始める。1.2秒後から2.4秒かけて1秒0.16回転まで遅くすると、顔が消え、光る点が1つ、横に走って短い尾を引くだけになる。約2.6秒見せたら、4.2秒かけて速くする。線が増えて帯になり、また顔が現れる。
・速い時は、窓の中が1秒に何度も明滅しないよう、1回に足す光を弱くしてならす。
・左下に、円板全体の小さな図を置き、同じ角度で回す。窓の場所をだいだい色で示す。
・「回す速さ」のつまみ（0.1〜12.5回）を付ける。左上の1文は、今の速さから決める。`,
  code:`// 円板が進んだ分だけ、穴の通り道に光を足す。整数が「何本目」、小数が横の位置
const from = turns * 30, to = (turns += speed * dt) * 30;
glow.forEach((v, i) => glow[i] = v * Math.exp(-dt / .2));      // 目に残る光は減っていく
for (let q = Math.floor(from); q <= to; q++){
  const line = q % 30, x0 = Math.max(0, from - q), x1 = Math.min(1, to - q);
  for (let x = Math.floor(x0 * 72); x < x1 * 72; x++)
    glow[line * 72 + x] += picture[line * 72 + x] * gain;       // gain：速いほど小さくして、ならす
}` });
SRC['穴の円板テレビ：光の点が、速くなると顔になる'] = { source:[['Le Televisor de John Logie Baird（Google Arts & Culture。円板は約50cm・30の穴・1分750回転・1秒12.5枚）', 'https://artsandculture.google.com/story/yAVRJNaRciGXKA'], ['Nipkow disk（Wikipedia。うずの穴が、1つずつ絵を切り取るしくみ。英語）', 'https://en.wikipedia.org/wiki/Nipkow_disk'], ['Prototype 30 lignes（Early Television。左から右・上から下に30本、ネオン灯の赤だいだい色。フランス語）', 'https://www.earlytelevision.org/dupouy/la-radiovision.fr/a-proto_30_lignes.html']], checked:'2026年12月23日', verify:'30の穴、1分750回転（1秒12.5回転）、絵が赤だいだい色になることは資料のとおりです。横に読む向きは3つ目の資料の試作機に合わせました（ベアードの受像機は、縦に読みます）。本物の絵は切手ほどの大きさで、見本では窓を大きく見せています。目に残る時間0.2秒は見本用の値です。速い時のちらつきは、目が疲れないようにならしました。' };
TABS.push({ id:'video', label:'映像信号', icon:'▤',
  intro:'1本の線、1つの穴、1粒の点。<b>小さな物を順番に並べるだけで、絵が現れる</b>のが、映像のしくみのおもしろさです。乱れやずれも、飾りで足したのではなく、送り方・写し方をそのまま計算して出しています。',
  sections:[{ title:'映像信号', layout:'cards lg', items }] });
const day = '2026年12月23日';
VD.annotate(TABS, SRC);
})();
