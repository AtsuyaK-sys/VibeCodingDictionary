/* 画面の演出 表現集 — 流れで伝える
   進めると話が進む画面。どこで止めても1枚のポスターになるように、場面の絵を先に決めてから、間をつなぐ。
   story() … 話の土台。話の時刻 S.T（0〜end 秒）を1つだけ持ち、絵も文字も S.T だけから決める。だから、つまみで進めても、もどしても、同じ絵になる。
             自動でもゆっくり進み、つまみ・ボタン・ドラッグに触れたら自動をやめる。ページのスクロールは止めない（touch-action:pan-y）。
   実際のページでは、S.T = 送った量 ÷ 送れる長さ × end とすれば、そのままスクロールで進む */
(function(){
const { TAU, clamp, lerp, inv, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI, { sin, cos, tan, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, exp } = Math;
const P = 'mx-u-story', IT = {}, NOTE = {}, CK = '2026年12月23日';
const GO = '"Noto Sans JP", system-ui, sans-serif', MIN = '"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho","YuMincho","Noto Serif CJK JP",serif', KYO = '"UD Digi Kyokasho N","UD Digi Kyokasho N-R","UD デジタル 教科書体 N-R","Klee One","Klee","YuKyokasho","Yu Kyokasho",serif', MONO = '"JetBrains Mono", ui-monospace, monospace';
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const pr = (t, a, d, e = ease.outCubic) => e(clamp((t - a) / d));                       // a 秒から d 秒かけて 0→1
const win = (t, a, b, f = .4) => clamp((t - a) / f) * clamp((b - t) / f);               // a〜b 秒の間だけ 1
const sheet = (w, h, d, f) => { const c = document.createElement('canvas'); c.width = ceil(w * d); c.height = ceil(h * d); const g = c.getContext('2d'); g.scale(d, d); f(g, w, h); return c; };   // 先に描いておく絵
const grain = (g, w, h, k = .06, seed = 3, n = 26) => { const r = rng(seed); g.save(); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < w * h / n; i++){ g.fillStyle = r() < .5 ? `rgba(255,255,255,${k * r()})` : `rgba(30,20,10,${k * r()})`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1); } g.restore(); };   // 紙や板のざらつき
// 点の列を、なめらかな線でつなぐ（手書きの線・輪かく）
const curve = (g, p, close) => { const n = p.length, q = (i) => close ? p[mod(i, n)] : p[clamp(i, 0, n - 1)]; g.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (close ? n : n - 1); i++){ const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } };
const blob = (g, p, col) => { g.beginPath(); curve(g, p, true); g.closePath(); if (col){ g.fillStyle = col; g.fill(); } };
const smooth = (p, step = 4) => { const o = [], n = p.length, q = (i) => p[clamp(i, 0, n - 1)]; for (let i = 0; i < n - 1; i++){ const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2), m = max(2, ceil(hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let j = 0; j < m; j++){ const t = j / m, u = t * t, v = u * t; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v))); } } o.push(p[n - 1]); return o; };   // 同じ線を、細かい点の列で返す
const say = (els, T, w, f = .3) => els.forEach((e, i) => { const a = win(T, w[i][0], w[i][1], f); e.style.opacity = a; e.style.visibility = a > 0 ? 'visible' : 'hidden'; });   // 場面ごとの短い文。読む間は動かさない

/* o：end（話の長さ・秒）, poster（動きを減らす設定で止める時刻）, names（[[始まりの秒, 場面の名前], …]）, fonts（絵の中で使う書体と字）
   html の中の input[type=range] が進めるつまみ、[data-to="秒"] のボタンがその場面へ行くボタンになる
   build(S) で S.paint = () => {}（先に描く絵）と S.draw = (T, dt, t) => {} を書く。T は話の時刻、t はゆれ・またたき用の時計 */
function story(el, name, o, html, build){
  const rm = MX.still(), end = o.end;
  return MX.view2(el, (S) => {
    const ui = document.createElement('div'); ui.className = P + '-ui'; ui.innerHTML = html; S.box.append(ui);
    Object.assign(S, { ui, T:rm ? o.poster : 0, to:null, auto:true, end, rm, nar:S.w < 600, $:(q) => ui.querySelector(q), $$:(q) => [...ui.querySelectorAll(q)],
      redraw(){ for (const m of MX._live) if (m.box === S.box) m.adv(0); },
      now:(T) => { let n = o.names[0][1]; for (const x of o.names) if (T >= x[0] - .01) n = x[1]; return n; },
      follow(T){ S.auto = false; S.tw = null; S.to = clamp(T, 0, end); if (rm){ S.T = S.to; S.redraw(); } },                                  // つまみ・ドラッグ：すぐ後ろを追いかける
      jump(T){ S.auto = false; S.to = null; if (rm){ S.T = T; S.redraw(); return; } S.tw = { a:S.T, b:T, k:0, d:clamp(abs(T - S.T) * .32, .5, 2.4) }; } });   // ボタン：間の場面を通りながら進む
    const rg = S.$('input[type=range]'), bs = S.$$('[data-to]'); let go = rm, hold = false;
    if (rg){ rg.min = 0; rg.max = end; rg.step = .1; rg.oninput = () => S.follow(+rg.value); rg.onpointerdown = () => { hold = true; S.auto = false; }; const off = () => { hold = false; }; addEventListener('pointerup', off); S.offs.push(() => removeEventListener('pointerup', off)); }
    bs.forEach(b => { b.onclick = () => S.jump(+b.dataset.to); });
    const mark = () => { if (rg){ if (!hold && document.activeElement !== rg || S.auto || S.tw) rg.value = S.T; rg.style.setProperty('--v', S.T / end * 100 + '%'); rg.setAttribute('aria-valuetext', S.now(S.T)); } let on = -1; bs.forEach((b, i) => { if (S.T >= +b.dataset.to - .05) on = i; }); bs.forEach((b, i) => { if (i === on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); };
    build(S);
    const need = (o.fonts || []).filter(f => !document.fonts.check(...f)); if (S.paint){ S.paint(); if (need.length) Promise.all(need.map(f => document.fonts.load(...f))).then(() => { if (S.box.isConnected){ S.paint(); S.redraw(); } }).catch(() => {}); }   // 絵の中の字は、書体が届いてから描き直す
    S.sim = (dt) => {
      if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; }
      if (S.tw){ const w = S.tw; w.k = min(1, w.k + dt / w.d); S.T = lerp(w.a, w.b, ease.inOutSine(w.k)); if (w.k >= 1) S.tw = null; }
      else if (S.to != null){ S.T = damp(S.T, S.to, 9, dt); if (abs(S.T - S.to) < .004) S.T = S.to; }
      else if (S.auto && !rm || S.play) S.T = min(end, S.T + dt);
      if (S.tick) S.tick(dt, S.T); };
    S.frame = (dt, t) => { mark(); S.draw(S.T, dt, t); };
    // 絵の上を横へドラッグしても進む。縦の動きは、ページのスクロールにゆずる
    if (o.drag){ S.cv.style.touchAction = 'pan-y'; S.cv.style.cursor = 'grab'; let g0 = null; S.cv.addEventListener('pointerdown', (e) => { g0 = { x:e.clientX, T:S.T }; S.follow(S.T); try{ S.cv.setPointerCapture(e.pointerId); }catch(_){} S.cv.style.cursor = 'grabbing'; }); S.cv.addEventListener('pointermove', (e) => { if (g0) S.follow(g0.T + (g0.x - e.clientX) * o.drag / S.w); }); const up = () => { g0 = null; S.cv.style.cursor = 'grab'; }; S.cv.addEventListener('pointerup', up); S.cv.addEventListener('pointercancel', up); }
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b){ S.play = /止/.test(b.textContent); if (S.play){ S.to = S.tw = null; if (S.T >= end || !S.once){ S.T = 0; S.once = 1; } } } });   // 動きを減らす設定で「動かす」を押した時は、はじめから
  }, { cls:`${P} ${P}-${name}`, still:.1 });
}

/* ---------- 猫のはり紙 ---------- 紙は1度も動かない。まわりの28日だけが進む */
IT.neko = { name:'猫のはり紙の28日：雨ににじみ、上からかくされ、赤い字で終わる', en:'Twenty-Eight Days on a Wall', h:540, wide:true, tags:['はり紙', '日数', '1か所を見つづける', '手書き'],
  init:(el) => story(el, 'neko', { end:14, poster:14, names:[[0, '1日目、はった日'], [1.6, '4日目、下の紙が2枚なくなる'], [3.4, '9日目、雨で字がにじむ'], [5.8, '16日目、祭りの紙でかくされる'], [8.2, '21日目、風で祭りの紙がはがれる'], [10, '24日目、だれかの書きこみ'], [11.8, '28日目、見つかる']], fonts:[['900 40px "Noto Sans JP"', 'さがしていますさくらまつり'], ['700 20px "Noto Sans JP"', 'たび足の先だけ白いよしの米店川べり']] }, `
    <h3 class="mx-u-story-neko-sr">猫のたびをさがす、はり紙の28日</h3>
    <p class="d" aria-hidden="true"><b>1</b><span>日目</span></p>
    <div class="ln"><p>はった日。まだ、だれも読んでいない。</p><p>下の紙が2枚なくなった。だれかが、さがしてくれている。</p><p>雨。字が流れる。</p><p>祭りの紙に、かくされた。</p><p>風が、どけてくれた。</p><p>はじめて、返事がついた。</p><p>たびは、橋の下の舟にいた。</p></div>
    <input class="mx-u-story-r" type="range" aria-label="はり紙をはってからの日数">`, (S) => {
    const { w, h, dpr:D, nar, $, $$ } = S, PW = 400, PH = 566, k = nar ? min((w - 34) / PW, h * .66 / PH) : (h - 24) / PH, px = nar ? 11 : w * .055, py = nar ? 12 : 12, C = { ink:'#1d1b1a', red:'#e2331d', paper:'#fbf8ef', sticky:'#ffe36b' };
    let wall, base, flyer, note, photo, drip;
    const cat = (g) => {   // 白黒でコピーした、すわった猫（200×200 の中）
      const B = '#191716', W = '#f4f1e8';
      blob(g, [[128, 176], [158, 178], [176, 160], [174, 128], [164, 116], [158, 126], [164, 148], [150, 164], [128, 160]], B);
      blob(g, [[72, 196], [58, 176], [60, 136], [74, 104], [100, 92], [126, 104], [140, 136], [142, 176], [128, 196]], B);
      g.fillStyle = B; g.beginPath(); g.moveTo(58, 62); g.lineTo(56, 12); g.quadraticCurveTo(60, 6, 68, 13); g.lineTo(90, 34); g.lineTo(110, 34); g.lineTo(132, 13); g.quadraticCurveTo(140, 6, 144, 12); g.lineTo(142, 62); g.fill();
      blob(g, [[100, 28], [130, 38], [146, 64], [138, 90], [118, 104], [100, 107], [82, 104], [62, 90], [54, 64], [70, 38]], B);
      g.fillStyle = '#6d6763'; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(100 + s * 38, 20); g.lineTo(100 + s * 23, 36); g.lineTo(100 + s * 38, 44); g.fill(); }
      for (const s of [-1, 1]){ g.fillStyle = W; g.beginPath(); g.moveTo(100 + s * 11, 69); g.quadraticCurveTo(100 + s * 18, 52, 100 + s * 36, 60); g.quadraticCurveTo(100 + s * 30, 76, 100 + s * 11, 69); g.fill(); g.fillStyle = B; g.beginPath(); g.ellipse(100 + s * 23, 65, 3.4, 7.2, 0, 0, TAU); g.fill(); }
      g.fillStyle = '#a7a19a'; g.beginPath(); g.moveTo(94, 78); g.lineTo(106, 78); g.lineTo(100, 85); g.fill(); g.strokeStyle = '#a7a19a'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(100, 85); g.lineTo(100, 89); g.moveTo(90, 91); g.quadraticCurveTo(97, 95, 100, 89); g.quadraticCurveTo(103, 95, 110, 91); g.stroke();
      g.strokeStyle = W; g.lineWidth = 1.1; g.beginPath(); for (const s of [-1, 1]) for (const a of [-5, 1, 7]){ g.moveTo(100 + s * 20, 85 + a * .4); g.quadraticCurveTo(100 + s * 40, 82 + a, 100 + s * 62, 84 + a * 2.2); } g.stroke();
      g.strokeStyle = '#d8d3c8'; g.lineWidth = 6; g.beginPath(); g.moveTo(74, 103); g.quadraticCurveTo(100, 117, 126, 103); g.stroke(); g.fillStyle = W; g.beginPath(); g.arc(100, 116, 7, 0, TAU); g.fill(); g.strokeStyle = B; g.lineWidth = 1.6; g.beginPath(); g.moveTo(94, 117); g.lineTo(106, 117); g.stroke();
      g.strokeStyle = '#3f3b38'; g.lineWidth = 2; g.beginPath(); g.moveTo(100, 140); g.lineTo(100, 180); g.moveTo(76, 150); g.quadraticCurveTo(70, 168, 74, 180); g.moveTo(124, 150); g.quadraticCurveTo(130, 168, 126, 180); g.stroke();
      for (const s of [-1, 1]) blob(g, [[100 + s * 3, 176], [100 + s * 13, 171], [100 + s * 24, 177], [100 + s * 27, 191], [100 + s * 15, 197], [100 + s * 2, 194]], W); g.strokeStyle = B; g.lineWidth = 1.5; g.beginPath(); for (const s of [-1, 1]) for (const a of [10, 18]){ g.moveTo(100 + s * a, 187); g.lineTo(100 + s * a, 194); } g.stroke(); };
    const tape = (g, x, y, l, a, c = 'rgba(236,222,170,.82)') => { g.save(); g.translate(x, y); g.rotate(a); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 3 * D; g.shadowOffsetY = 1 * D; g.fillStyle = c; g.beginPath(); g.moveTo(-l / 2, -11); for (let i = 0; i <= 6; i++) g.lineTo(l / 2 + (i % 2 ? 2 : 0), -11 + i * 22 / 6); for (let i = 6; i >= 0; i--) g.lineTo(-l / 2 - (i % 2 ? 2 : 0), -11 + i * 22 / 6); g.fill(); g.restore(); };
    const SN = 9, SY = 478, SW = PW / SN;
    S.paint = () => {
      wall = sheet(w, h, D, (g) => { const r = rng(4); g.fillStyle = '#2c7670'; g.fillRect(0, 0, w, h); const bw = nar ? 66 : 118; let i = 0; for (let x = -bw * .4; x < w; x += bw, i++){ const v = (r() - .5) * .16; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,20,20,${-v * 1.6})`; g.fillRect(x, 0, bw, h);
          for (let j = 0; j < 26; j++){ g.strokeStyle = r() < .5 ? `rgba(255,255,255,${.05 * r()})` : `rgba(0,30,30,${.16 * r()})`; g.lineWidth = .6 + r() * 1.6; const X = x + r() * bw; g.beginPath(); g.moveTo(X, -5); g.bezierCurveTo(X + (r() - .5) * 9, h * .3, X + (r() - .5) * 9, h * .7, X, h + 5); g.stroke(); }
          for (let j = 0; j < 5; j++){ const X = x + (r() < .5 ? 3 : bw - 9) + r() * 5, Y = r() * h, l = 12 + r() * 60; g.fillStyle = r() < .5 ? '#8b7a5e' : '#a3937a'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 3 + r() * 4, Y + l * .3); g.lineTo(X + 1 + r() * 3, Y + l); g.lineTo(X - 2, Y + l * .5); g.fill(); }
          g.fillStyle = 'rgba(4,28,28,.75)'; g.fillRect(x - 1.5, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 1.5, 0, 1.2, h); for (const Y of [h * .08, h * .93]){ g.fillStyle = '#14433f'; g.beginPath(); g.arc(x + 13, Y, 2.6, 0, TAU); g.arc(x + bw - 13, Y, 2.6, 0, TAU); g.fill(); } }
        grain(g, w * D, h * D, .1, 8); });
      const text = (g) => { g.fillStyle = C.ink; g.textBaseline = 'alphabetic'; g.font = `900 88px ${GO}`; g.textAlign = 'center'; [...'さがして'].forEach((c, i) => g.fillText(c, 62 + i * 92, 94)); [...'います'].forEach((c, i) => g.fillText(c, 62 + 92 + i * 92, 184)); g.font = `900 40px ${GO}`; g.fillText('猫', 60, 180); };
      base = sheet(PW, SY, D * 1.5, (g) => { g.fillStyle = C.paper; g.fillRect(0, 0, PW, SY); text(g);
        g.save(); g.beginPath(); g.rect(22, 200, 214, 214); g.clip(); g.fillStyle = '#c9c5bb'; g.fillRect(22, 200, 214, 214); for (let y = 200; y < 416; y += 5) for (let x = 22 + (y / 5 % 2) * 2.5; x < 238; x += 5){ const q = .5 + .5 * noise(x * .02, y * .02, 3) + (y > 380 ? .5 : 0); g.fillStyle = '#8d887e'; g.beginPath(); g.arc(x, y, clamp(q * 1.9, .3, 2.1), 0, TAU); g.fill(); } g.translate(26, 208); g.scale(1.03, 1.03); cat(g); g.restore();
        g.textAlign = 'left'; g.fillStyle = C.ink; g.font = `900 54px ${GO}`; g.fillText('たび', 254, 250); g.font = `700 15.5px ${GO}`; ['黒いおす猫、5才。', '足の先だけ白い。', '3月1日の夜、', '雨戸のすきまから', '出ていきました。'].forEach((s, i) => g.fillText(s, 255, 288 + i * 25)); g.fillRect(22, 428, PW - 44, 3); g.font = `900 20px ${GO}`; g.fillText('見かけたら、よしの米店へ', 22, 460); });
      flyer = sheet(330, 250, D * 1.5, (g, W, H) => { g.fillStyle = '#f29aa8'; g.fillRect(0, 0, W, H); const fl = (x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#fff4f1'; for (let i = 0; i < 5; i++){ g.rotate(TAU / 5); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * .62, -r * .4, -r * .42, -r, -r * .1, -r); g.lineTo(0, -r * .86); g.lineTo(r * .1, -r); g.bezierCurveTo(r * .42, -r, r * .62, -r * .4, 0, 0); g.fill(); } g.fillStyle = '#d64560'; g.beginPath(); g.arc(0, 0, r * .13, 0, TAU); g.fill(); g.restore(); };
        fl(282, 42, 62, .2); fl(30, 226, 54, .7); fl(210, 236, 34, .1); g.fillStyle = '#8c1730'; g.font = `900 66px ${GO}`; g.textAlign = 'left'; g.fillText('さくら', 22, 92); g.fillText('まつり', 100, 164); g.font = `700 19px ${GO}`; g.fillText('4月4日（土）川べり', 104, 200); grain(g, W * D * 1.5, H * D * 1.5, .08, 5); });
      note = sheet(150, 124, D * 1.5, (g) => { g.fillStyle = C.sticky; g.fillRect(0, 0, 150, 124); g.fillStyle = 'rgba(120,90,0,.12)'; g.fillRect(0, 0, 150, 22); g.fillStyle = '#23406f'; g.font = `400 23px ${KYO}`; ['橋の下で、', '足の白い猫を', '見ました'].forEach((s, i) => g.fillText(s, 11, 45 + i * 31)); });
      photo = sheet(196, 214, D * 1.5, (g, W, H) => { g.fillStyle = '#fffdf7'; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(11, 11, 174, 156); g.clip(); g.fillStyle = '#7fb7c4'; g.fillRect(0, 0, W, 70); g.fillStyle = '#5a99ab'; for (let i = 0; i < 7; i++) g.fillRect(14 + mod(i * 53, 150), 24 + i * 7, 40, 2.4);
        g.fillStyle = '#6b4021'; g.fillRect(0, 60, W, 120); for (let i = 0; i < 5; i++){ g.fillStyle = i % 2 ? '#a66a38' : '#b67a45'; g.beginPath(); g.moveTo(-10, 72 + i * 22); g.quadraticCurveTo(98, 92 + i * 24, 210, 66 + i * 22); g.lineTo(210, 87 + i * 22); g.quadraticCurveTo(98, 114 + i * 24, -10, 93 + i * 22); g.fill(); }
        g.save(); g.translate(98, 112); g.fillStyle = '#e8dcc0'; blob(g, [[-76, 8], [-60, 38], [0, 50], [62, 38], [78, 6], [40, -8], [-40, -8]], '#e6d6b4'); blob(g, [[-64, 8], [-50, -26], [-8, -42], [38, -34], [64, -4], [58, 24], [20, 36], [-34, 34]], '#22201f'); blob(g, [[-66, 4], [-62, -20], [-44, -30], [-22, -20], [-14, 2], [-24, 20], [-46, 24]], '#2f2c2a'); g.fillStyle = '#2f2c2a'; g.beginPath(); g.moveTo(-63, -14); g.lineTo(-65, -40); g.lineTo(-46, -28); g.moveTo(-34, -27); g.lineTo(-16, -38); g.lineTo(-17, -12); g.fill(); g.strokeStyle = '#d8cdb8'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-54, -5); g.quadraticCurveTo(-49, 0, -44, -5); g.moveTo(-35, -4); g.quadraticCurveTo(-30, 1, -25, -5); g.stroke(); g.fillStyle = '#e79a92'; g.beginPath(); g.arc(-40, 4, 2.6, 0, TAU); g.fill(); g.strokeStyle = '#e2331d'; g.lineWidth = 5; g.beginPath(); g.moveTo(-26, 21); g.quadraticCurveTo(-12, 12, -10, -4); g.stroke(); blob(g, [[-38, 26], [-20, 20], [-8, 28], [-16, 38], [-36, 38]], '#fffaf0'); blob(g, [[-12, 28], [4, 24], [14, 32], [4, 40], [-12, 38]], '#fffaf0'); g.strokeStyle = '#22201f'; g.lineWidth = 13; g.beginPath(); g.moveTo(56, 20); g.quadraticCurveTo(40, 44, 6, 34); g.stroke(); g.restore(); g.restore(); g.fillStyle = '#23406f'; g.textAlign = 'center'; g.font = `400 25px ${KYO}`; g.fillText('おかえり、たび', W / 2, 198); });
      // 雨で流れたインク：字の下のふちから、たれる筋
      drip = sheet(PW, SY, D, (g) => { const r = rng(12), t = document.createElement('canvas'); t.width = PW; t.height = SY; const q = t.getContext('2d'); text(q); const a = q.getImageData(0, 0, PW, SY).data; for (let i = 0; i < 74; i++){ const x = 18 + floor(r() * (PW - 36)); let y = r() < .4 ? 100 : 194; while (y > 20 && a[(y * PW + x) * 4 + 3] < 128) y--; if (y < 30) continue; const l = 14 + r() * r() * 130, G = g.createLinearGradient(0, y, 0, y + l); G.addColorStop(0, 'rgba(50,46,60,.6)'); G.addColorStop(1, 'rgba(70,64,90,0)'); g.strokeStyle = G; g.lineWidth = 1.5 + r() * 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x + (r() - .5) * 3, y + l); g.stroke(); } });
    };
    /* 赤い字「した！」：1画ずつ、筆順どおりに書く */
    const ST = [[[[34, 8], [30, 50], [38, 82], [60, 88], [86, 62]]], [[[12, 31], [60, 26]], [[38, 8], [31, 50], [14, 90]], [[56, 50], [86, 46]], [[51, 64], [56, 84], [88, 85]]], [[[34, 4], [26, 60]], [[22, 86], [23.5, 89]]]].flatMap((c, i) => c.map(s => smooth(s.map(([x, y]) => [i * 90 + x, y]), 3)));
    const LEN = ST.map(s => s.length), SUM = LEN.reduce((a, b) => a + b);
    const write = (g, q, lw) => { let n = q * SUM; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = lw; ST.forEach((s, i) => { const m = min(LEN[i], n); n -= LEN[i]; if (m < 1) return; g.beginPath(); g.moveTo(...s[0]); for (let j = 1; j < m; j++) g.lineTo(...s[j]); g.stroke(); }); };
    const day = (T) => track([[0, 1], [1.4, 1], [2, 4, ease.linear], [3.2, 5, ease.linear], [3.8, 9, ease.linear], [5.2, 10, ease.linear], [6, 15, ease.linear], [6.4, 16, ease.linear], [7.8, 17, ease.linear], [8.5, 21, ease.linear], [9.8, 22, ease.linear], [10.3, 24, ease.linear], [11.5, 25, ease.linear], [12, 28, ease.linear]], T);
    const TORN = { 6:1.7, 2:2.3, 7:4.9, 0:6.1, 4:7.2, 8:9.2, 3:10.5 };                       // 切り取られる短冊と時刻
    const rr = rng(31), DROPS = [...Array(nar ? 60 : 130)].map(() => [rr(), rr(), .6 + rr() * .6, rr()]), PET = [...Array(nar ? 9 : 20)].map(() => [rr(), rr(), rr(), rr()]);
    const ps = $$('.ln p'), W0 = [[-1, 1.5], [1.7, 3.3], [3.5, 5.7], [6, 8], [8.3, 9.9], [10.1, 11.7], [11.9, 99]], num = $('.d b'); let last = 0;
    ui0(S);
    function ui0(S){ const u = S.ui.style; u.setProperty('--px', px + 'px'); u.setProperty('--pr', px + PW * k + 'px'); u.setProperty('--pb', py + PH * k + 'px'); }
    S.draw = (T, dt, t) => { const g = S.g, wet = sm(3.4, 4, T) * (1 - sm(5.3, 6.6, T)), d = floor(day(T) + .01);
      g.drawImage(wall, 0, 0, w, h); if (wet > 0){ g.fillStyle = `rgba(6,30,38,${.5 * wet})`; g.fillRect(0, 0, w, h); }
      /* 板にさす日：毎日、同じ所を通る */
      const sun = (1 - wet) * .16, sx = lerp(-w * .3, w * .5, mod(day(T) * .5, 1)); g.save(); g.globalAlpha = sun; g.fillStyle = '#fff2c4'; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + w * .5, 0); g.lineTo(sx + w * .3, h); g.lineTo(sx - w * .2, h); g.fill(); g.restore();
      g.save(); g.translate(px + PW * k / 2, py); g.rotate(-.014); g.scale(k, k); g.translate(-PW / 2, 0);
      const old = sm(1, 13, T), wrk = sm(4, 5.4, T);
      /* 紙の影と、紙 */
      g.save(); g.shadowColor = 'rgba(2,24,24,.55)'; g.shadowBlur = 14 * D; g.shadowOffsetX = 4 * D; g.shadowOffsetY = 7 * D; g.fillStyle = C.paper; g.fillRect(1, 1, PW - 2, SY - 2); g.restore(); g.drawImage(base, 0, 0, PW, SY);
      const pull = sm(3.7, 5.2, T); if (pull > 0){ g.save(); g.globalAlpha = pull; g.beginPath(); g.rect(0, 0, PW, lerp(96, SY, pull)); g.clip(); g.drawImage(drip, 0, 0, PW, SY); g.restore(); }
      /* 短冊 */
      for (let i = 0; i < SN; i++){ const at = TORN[i], q = at == null ? 0 : (T - at) / .7; if (q >= 1) continue; g.save(); g.translate((i + .5) * SW, SY - 1); if (q > 0){ g.translate(q * 34, q * q * 150 + 6 * q); g.rotate(-q * 1.1); g.globalAlpha = 1 - q * q; } else g.rotate(wrk * .07 * sin(i * 2.4) + .012 * sin(t * 1.7 + i)); g.shadowColor = 'rgba(2,24,24,.45)'; g.shadowBlur = 5 * D; g.shadowOffsetX = 2 * D; g.shadowOffsetY = 3 * D; g.fillStyle = C.paper; g.fillRect(-SW / 2 + .7, 0, SW - 1.4, PH - SY); g.shadowColor = 'transparent'; g.fillStyle = C.ink; g.font = `900 14px ${GO}`; g.textAlign = 'center'; g.fillText('た', -8, 26); g.fillText('び', -8, 42); g.font = `700 11.5px ${GO}`; [...'よしの米店'].forEach((c, j) => g.fillText(c, 9, 18 + j * 13.6)); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(230,196,134,${.62 * old})`; g.fillRect(-SW / 2 + .7, 0, SW - 1.4, PH - SY); g.restore(); }
      /* 日に焼けた色・ぬれて波うった、しわ */
      g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(230,196,134,${.62 * old})`; g.fillRect(0, 0, PW, SY); g.restore(); if (wet > 0){ g.fillStyle = `rgba(70,90,110,${.26 * wet})`; g.fillRect(0, 0, PW, SY); }
      if (wrk > 0) for (let i = 0; i < 7; i++){ const y = 40 + i * 64, G = g.createLinearGradient(0, y - 15, 0, y + 15), a = wrk * (.09 + .05 * sin(i * 5)); G.addColorStop(0, 'rgba(60,40,10,0)'); G.addColorStop(.46, `rgba(60,40,10,${a})`); G.addColorStop(.54, `rgba(255,255,255,${a * 2.2})`); G.addColorStop(1, 'rgba(255,255,255,0)'); g.save(); g.transform(1, .05 * sin(i * 3.3), 0, 1, 0, 0); g.fillStyle = G; g.fillRect(0, y - 15, PW, 30); g.restore(); }
      tape(g, 26, 6, 62, -.62); tape(g, PW - 26, 6, 62, .62);
      if (T > 5.9){ const a = pr(T, 5.9, .3); g.save(); g.globalAlpha = a; tape(g, -2, SY - 12, 58, .5, 'rgba(120,186,120,.9)'); tape(g, PW + 2, SY - 12, 58, -.5, 'rgba(120,186,120,.9)'); g.restore(); }   // 雨のあと、だれかがはり直した
      /* 祭りの紙：上からはられ、風ではがれて飛ぶ */
      if (T > 5.8 && T < 9.4){ const on = pr(T, 6.1, .55), pe = clamp((T - 8.15) / .55), fly = max(0, T - 8.7); g.save(); g.globalAlpha = min(1, on * 3); g.translate(56, 176); g.rotate(.05); g.translate(-10 + fly * fly * 900, (1 - on) * -60 - fly * 260 + fly * fly * 200); g.scale(1 + .22 * (1 - on), 1 + .22 * (1 - on)); g.rotate(-ease.inQuad(pe) * .55 - fly * 1.4 + (pe > 0 ? .05 * sin(t * 13) * pe : 0)); const sk = pe * .28; g.transform(1 - sk * .5, sk * .35, 0, 1, 0, 0); g.shadowColor = 'rgba(2,24,24,.5)'; g.shadowBlur = lerp(9, 26, max(1 - on, pe)) * D; g.shadowOffsetX = lerp(2, 14, max(1 - on, pe)) * D; g.shadowOffsetY = lerp(4, 22, max(1 - on, pe)) * D; g.drawImage(flyer, 0, 0, 330, 250); g.shadowColor = 'transparent'; const G = g.createLinearGradient(0, 0, 330, 250); G.addColorStop(.4, 'rgba(90,0,20,0)'); G.addColorStop(1, `rgba(90,0,20,${.4 * pe})`); g.fillStyle = G; g.fillRect(0, 0, 330, 250); if (pe < 1){ tape(g, 165, 2, 50, 0); } g.restore(); if (on > .9 && pe < .2) 0; }
      /* だれかの書きこみ */
      if (T > 10.15){ const a = pr(T, 10.15, .45); g.save(); g.translate(247, 268 - (1 - a) * 26); g.rotate(-.09); g.globalAlpha = min(1, a * 2); g.shadowColor = 'rgba(40,20,0,.45)'; g.shadowBlur = lerp(26, 7, a) * D; g.shadowOffsetY = lerp(24, 5, a) * D; g.drawImage(note, 0, 0, 150, 124); g.restore(); }
      /* 見つかった日の写真と、赤い字 */
      if (T > 11.75){ g.save(); g.strokeStyle = C.red; g.lineCap = 'round'; g.lineWidth = 9; for (const [i, y] of [[0, 52], [1, 76]]){ const q = clamp((T - 11.75 - i * .2) / .22); if (q > 0){ g.beginPath(); g.moveTo(14, y + 8); g.quadraticCurveTo(200 * q, y - 6, lerp(14, 388, q), y - 3 + i * 4); g.stroke(); } } g.restore(); }   // 「さがして」を線で消す
      if (T > 12.2){ const a = pr(T, 12.2, .35), bw = nar ? 148 : 316, bh = nar ? 112 : 136; g.save(); g.translate(nar ? 281 : 282, (nar ? 98 : 80) - (1 - a) * 40); g.rotate(-.035 - (1 - a) * .12); g.globalAlpha = min(1, a * 2); g.shadowColor = 'rgba(2,24,24,.6)'; g.shadowBlur = lerp(34, 10, a) * D; g.shadowOffsetX = 4 * D; g.shadowOffsetY = lerp(34, 7, a) * D; g.fillStyle = '#fffdf6'; g.fillRect(0, 0, bw, bh); g.shadowColor = 'transparent'; tape(g, nar ? 20 : 26, 3, 52, -.5, 'rgba(236,222,170,.9)'); tape(g, bw - (nar ? 12 : 22), bh - 4, 52, -.5, 'rgba(236,222,170,.9)'); g.translate(nar ? 8 : 24, nar ? 13 : 14); g.scale(nar ? .60 : 1.14, nar ? .92 : 1.14); g.strokeStyle = C.red; write(g, clamp((T - 12.5) / .75), nar ? 19 : 17); g.restore(); }   // 「す」の上に紙をはり、「した！」に直す
      if (T > 13.3){ const a = pr(T, 13.3, .45); g.save(); g.translate(238, 370 - (1 - a) * 46); g.rotate(.07 + (1 - a) * .2); g.scale(.9, .9); g.globalAlpha = min(1, a * 2); g.shadowColor = 'rgba(2,24,24,.6)'; g.shadowBlur = lerp(34, 11, a) * D; g.shadowOffsetX = 4 * D; g.shadowOffsetY = lerp(34, 9, a) * D; g.drawImage(photo, 0, 0, 196, 214); g.shadowColor = 'transparent'; tape(g, 98, 2, 60, -.05, 'rgba(226,51,29,.78)'); g.restore(); }
      g.restore();
      /* 雨・花びら */
      if (wet > .02){ g.strokeStyle = 'rgba(214,236,240,.5)'; g.lineWidth = 1.2; g.beginPath(); for (const [a, b, v, c] of DROPS){ if (c > wet) continue; const y = mod(b + t * v * 1.9, 1.2) * h - 30, x = a * (w + 80) - 20 - y * .1; g.moveTo(x, y); g.lineTo(x - 3.4 * v, y + 30 * v); } g.stroke(); }
      const pt = sm(6, 7, T) * (1 - sm(12.6, 13.6, T) * .5); if (pt > 0) for (const [a, b, v, c] of PET){ const y = mod(b + t * (.05 + v * .05), 1.1) * h * 1.1 - 20, x = mod(a + t * .03 + .03 * sin(t + c * 9), 1.05) * w; g.save(); g.globalAlpha = pt * .95; g.translate(x, y); g.rotate(t * (.6 + v) + c * 6); g.scale(1, .55 + .4 * sin(t * 2 + c * 9)); g.fillStyle = '#ffd3d9'; g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-7, 0, -5, -8, 0, -5); g.bezierCurveTo(5, -8, 7, 0, 0, 6); g.fill(); g.restore(); }
      if (d !== last){ last = d; num.textContent = d; } say(ps, T, W0, .3); };
  }) };

Object.assign(IT.neko, {
  desc:'板のへいに、猫をさがすはり紙が1枚。紙は最初から最後まで、1度も場所を変えません。変わるのは28日の時間だけです。切り取り用の短冊がへり、雨で字が流れ、祭りの紙に猫の顔がかくされて（ここが変わり目）、風で飛び、付せんが1枚つきます。最後は「さがして」が赤い線で消され、「います」の「す」の上に紙がはられて、「猫 いました！」と読めるように直ります。寄付や工事の経過、店の歩み、保護活動の報告など、「同じ場所で時間がたったこと」を伝えるページに向きます。',
  recipe:[['画面の割合', 'はり紙は左から5.5%、高さは画面の約96%。日数は右側の下寄り。右上の板は、最後の紙のために空けておく'], ['文字の比', '日数230px、紙の題 約80px、場面の文17px。およそ 14：5：1（スマホの日数は78px）'], ['時間', '全部で14秒。1日目1.4秒／4日目／雨は3.4〜5.3秒／祭りの紙は6.1〜8.15秒／付せん10.15秒／赤い線11.75秒／「した！」12.2秒／写真13.3秒'], ['読ませる間', '場面の文は1つ1.6〜2.2秒。出入りは0.3秒で、読む間は動かさない'], ['動かない物', 'はり紙の場所・大きさ・傾き（約0.8度）は、最後まで同じ'], ['スクロールに割り当てる時', '見本を画面に固定し（position: sticky）、外側の箱の高さを画面の7倍に。話の時刻 ＝ 送った量 ÷ 送れる長さ × 14'], ['色', '板 #2c7670、紙 #fbf8ef（だんだん黄ばむ）、祭り #f29aa8、赤 #e2331d']],
  reduce:'28日目の1枚で止めます。つまみを動かすと、途中をはさまずに、その日の画面へ変わります。',
  prompt:`迷い猫がもどるまでの28日を、はり紙1枚で伝えるページを作ってください。はり紙は画面の同じ場所に固定し、進めると、まわりの時間だけがたちます。

・主役：板のへいにはった、白黒コピーの「猫 さがしています」の紙。画面の高さの約96%の大きさで左に置き、約0.8度だけ傾ける。場所と大きさは、最後まで変えない。
・紙の中身：太いゴシックの題（約80px、「さがして」「います」の2行）、足の先だけ白い黒猫の絵（網点の背景）、名前「たび」と特徴、下のふちに9枚の切り取り用の短冊。
・右側：「1日目」の数字を230pxで大きく置き、進むと数が変わる。その下に17pxの短い文を1行と、進めるつまみ（input type="range"）。右上の板は空けておく。
・色：青緑の板 #2c7670、紙の白 #fbf8ef、祭りの紙の桃 #f29aa8、赤 #e2331d。赤は、つまみと首輪と最後の字だけ。
・話の順番（全部で14秒。自動でゆっくり進み、触れたら自動をやめる）：
  1日目 はりたて → 4日目 短冊が2枚、ちぎれて落ちる → 9日目 雨。画面が暗くなり、字の下からインクが流れる → 16日目 桜が散り、祭りの紙が猫の顔の上にはられる（変わり目）→ 21日目 祭りの紙が片側からはがれて、風で飛ぶ → 24日目 黄色い付せん「橋の下で、足の白い猫を見ました」→ 28日目 「さがして」を赤い2本線で消し、「す」の上に白い紙をはって、赤いペンで「した！」と筆順どおりに書く。最後に、眠る猫の写真を1枚はる。
・紙は、日がたつほど黄ばみ、雨のあとは横じわを残す。短冊は、もどさない。
・最後にはる「した！」の紙は、はり紙の外の板まではみ出させる。
・画面の状態は「話の時刻」という1つの数字だけから計算する。つまみをもどせば、話ももどるようにする。
・スマホ：紙を上に幅いっぱい、その下に日数78px・文・つまみ。
・動きを減らす設定では、28日目の1枚を出し、つまみで場面が切りかわるだけにする。
・入れない物：場面ごとに画面が丸ごと変わる切りかえ、紙のズーム、角丸のカード、実在の電話番号。`,
  code:`// 画面は「話の時刻 T」だけで決まる。スクロールでも、つまみでも、同じ1つの数を動かす
const T = scrollY / (page.scrollHeight - innerHeight) * 14;
// 短冊ごとに、ちぎれる時刻を決めておく（もどすと、またくっつく）
const torn = { 6:1.7, 2:2.3, 7:4.9, 0:6.1, 4:7.2 };
strips.forEach((s, i) => {
  const q = clamp((T - (torn[i] ?? 99)) / .7);        // 0：ついている → 1：落ちた
  s.x = q * 34; s.y = q * q * 150; s.angle = -q * 1.1; s.alpha = 1 - q * q;
});
paper.tint = smoothstep(1, 13, T);                    // 黄ばみは、もどらない早さでゆっくり` });
NOTE.neko = { verify:'猫・店・祭り・日付は架空です。紙の黄ばみやインクの流れ方は、見て分かるように決めた値です。' };

const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'story', label:'流れで伝える', icon:'→',
  intro:'進めると、話が進む画面の見本です。どれも<b>始まり・変わり目・終わり</b>があり、1つの物や線が、最初の場面から最後の場面まで続きます。自動でもゆっくり進み、つまみ・ボタン・ドラッグに触れると、自分の速さで行ったり来たりできます。頼むときは「何が最後まで続くか」「変わり目を、絵の何で見せるか」「スクロールを、話の何に割り当てるか」を言葉にします。出てくる人・町・店は、すべて架空です。',
  sections:[
    { title:'動かない場所に、時間だけが流れる', layout:'cards lg', items:pick('neko', 'hashira', 'teiden') },
    { title:'1つの物が、場面を渡っていく', layout:'cards lg', items:pick('manga', 'sen', 'nuno') },
    { title:'見る場所が動いて、意味が変わる', layout:'cards lg', items:pick('umi', 'hitotsubu', 'denwa') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();
