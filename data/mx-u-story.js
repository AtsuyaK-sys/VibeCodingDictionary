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
    const mark = () => { if (rg){ if (!hold && document.activeElement !== rg || S.auto || S.tw) rg.value = S.T; rg.style.setProperty('--v', S.T / end * 100 + '%'); rg.setAttribute('aria-valuetext', S.now(S.T)); } let on = -1; bs.forEach((b, i) => { if (S.T >= +(b.dataset.on || b.dataset.to) - .05) on = i; }); bs.forEach((b, i) => { if (i === on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); };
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
    <div class="ln"><p>はった日。まだ、だれも読んでいない。</p><p>下の紙が2枚なくなった。だれかが、さがしてくれている。</p><p>雨。字が流れる。</p><p>祭りの紙に、かくされた。</p><p>風が、どけてくれた。</p><p>はじめて、知らせが来た。</p><p>たびは、橋の下の舟にいた。</p></div>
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
        g.textAlign = 'left'; g.fillStyle = C.ink; g.font = `900 54px ${GO}`; g.fillText('たび', 254, 250); g.font = `700 15.5px ${GO}`; ['黒いおす猫、5才。', '足の先だけ白い。', '3月1日の夜、', '雨戸のすきまから', '出ていきました。'].forEach((s, i) => g.fillText(s, 255, 288 + i * 25)); g.fillRect(22, 428, PW - 44, 3); g.font = `900 18.5px ${GO}`; g.fillText('見かけたら、よしの米店へ', 22, 459); });
      flyer = sheet(330, 250, D * 1.5, (g, W, H) => { g.fillStyle = '#f29aa8'; g.fillRect(0, 0, W, H); const fl = (x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#fff4f1'; for (let i = 0; i < 5; i++){ g.rotate(TAU / 5); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * .62, -r * .4, -r * .42, -r, -r * .1, -r); g.lineTo(0, -r * .86); g.lineTo(r * .1, -r); g.bezierCurveTo(r * .42, -r, r * .62, -r * .4, 0, 0); g.fill(); } g.fillStyle = '#d64560'; g.beginPath(); g.arc(0, 0, r * .13, 0, TAU); g.fill(); g.restore(); };
        fl(282, 42, 62, .2); fl(30, 226, 54, .7); fl(210, 236, 34, .1); g.fillStyle = '#8c1730'; g.font = `900 66px ${GO}`; g.textAlign = 'left'; g.fillText('さくら', 22, 92); g.fillText('まつり', 100, 164); g.font = `700 19px ${GO}`; g.fillText('4月4日（土）川べり', 104, 200); grain(g, W * D * 1.5, H * D * 1.5, .08, 5); });
      note = sheet(158, 148, D * 1.5, (g) => { g.fillStyle = C.sticky; g.fillRect(0, 0, 158, 148); g.fillStyle = 'rgba(120,90,0,.12)'; g.fillRect(0, 0, 158, 24); g.fillStyle = '#23406f'; g.font = `400 23px ${KYO}`; ['橋の下で、', '足の白い猫を', '見ました'].forEach((s, i) => g.fillText(s, 13, 54 + i * 35)); });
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
      if (T > 10.15){ const a = pr(T, 10.15, .45); g.save(); g.translate(240, 270 - (1 - a) * 26); g.rotate(-.09); g.globalAlpha = min(1, a * 2); g.shadowColor = 'rgba(40,20,0,.45)'; g.shadowBlur = lerp(26, 7, a) * D; g.shadowOffsetY = lerp(24, 5, a) * D; g.drawImage(note, 0, 0, 158, 148); g.restore(); }
      /* 見つかった日の写真と、赤い字 */
      if (T > 11.75){ g.save(); g.strokeStyle = C.red; g.lineCap = 'round'; g.lineWidth = 9; for (const [i, y] of [[0, 52], [1, 76]]){ const q = clamp((T - 11.75 - i * .2) / .22); if (q > 0){ g.beginPath(); g.moveTo(14, y + 8); g.quadraticCurveTo(200 * q, y - 6, lerp(14, 388, q), y - 3 + i * 4); g.stroke(); } } g.restore(); }   // 「さがして」を線で消す
      if (T > 12.2){ const a = pr(T, 12.2, .35), bw = nar ? 148 : 316, bh = nar ? 112 : 136; g.save(); g.translate(nar ? 275 : 282, (nar ? 98 : 80) - (1 - a) * 40); g.rotate(-.035 - (1 - a) * .12); g.globalAlpha = min(1, a * 2); g.shadowColor = 'rgba(2,24,24,.6)'; g.shadowBlur = lerp(34, 10, a) * D; g.shadowOffsetX = 4 * D; g.shadowOffsetY = lerp(34, 7, a) * D; g.fillStyle = '#fffdf6'; g.fillRect(0, 0, bw, bh); g.shadowColor = 'transparent'; tape(g, nar ? 20 : 26, 3, 52, -.5, 'rgba(236,222,170,.9)'); tape(g, bw - (nar ? 12 : 22), bh - 4, 52, -.5, 'rgba(236,222,170,.9)'); g.translate(nar ? 8 : 24, nar ? 13 : 14); g.scale(nar ? .60 : 1.14, nar ? .92 : 1.14); g.strokeStyle = C.red; write(g, clamp((T - 12.5) / .75), nar ? 19 : 17); g.restore(); }   // 「す」の上に紙をはり、「した！」に直す
      if (T > 13.3){ const a = pr(T, 13.3, .45); g.save(); g.translate(262, 400 - (1 - a) * 46); g.rotate(.06 + (1 - a) * .2); g.scale(.75, .75); g.globalAlpha = min(1, a * 2); g.shadowColor = 'rgba(2,24,24,.6)'; g.shadowBlur = lerp(34, 11, a) * D; g.shadowOffsetX = 4 * D; g.shadowOffsetY = lerp(34, 9, a) * D; g.drawImage(photo, 0, 0, 196, 214); g.shadowColor = 'transparent'; tape(g, 98, 2, 60, -.05, 'rgba(226,51,29,.78)'); g.restore(); }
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

/* ---------- 柱のしるし ---------- 子はいつも同じ大きさで写す。背がのびると、部屋のほうが小さくなる */
IT.hashira = { name:'柱のしるし：背がのびるほど、部屋のほうが小さくなる', en:'Marks on the Pillar', h:540, wide:true, tags:['成長', 'カメラが引く', '同じ構図でもどる', '家族'],
  init:(el) => story(el, 'hashira', { end:14, poster:14, names:[[0, '1才、74.2センチ'], [1.9, '3才、94.6センチ'], [3.5, '6才、115.8センチ'], [5.2, '10才、138.0センチ'], [7, '14才、157.4センチ。母の線をこえる'], [8.9, '18才、162.3センチ'], [10.6, 'だれもいない柱'], [12.6, 'はる、1才、73.6センチ']], fonts:[['700 20px "Noto Sans JP"', 'みどりはる母才']] }, `
    <h3 class="mx-u-story-sr">柱のしるし。みどりの背たけと、次の子の1才</h3>
    <p class="n" aria-hidden="true"><b>74.2</b><span>センチ</span></p>
    <div class="ln"><p>みどり、1才。<br>はじめての線は、母の腰。</p><p>3才。<br>じっと立っていられない。</p><p>6才。<br>たんすの上が見えた。</p><p>10才。<br>母の口もとまで来た。</p><p>14才。<br>母の線を、こえた。</p><p>18才。<br>春、家を出る。</p><p>線は、そこで止まった。</p><p>はる、1才。<br>いちばん低い、新しい線。</p></div>
    <div class="ag" role="group" aria-label="場面をえらぶ"><button type="button" data-to="0">1<i>才</i></button><button type="button" data-to="2.3">3</button><button type="button" data-to="4">6</button><button type="button" data-to="5.8">10</button><button type="button" data-to="7.7">14</button><button type="button" data-to="9.4">18</button><button type="button" data-to="11.1" aria-label="だれもいない柱">―</button><button type="button" data-to="14" aria-label="はる、1才">1<i>才</i></button></div>`, (S) => {
    const { w, h, dpr:D, nar, $, $$ } = S, C = { wall:'#f1d9c5', wall2:'#e9cbb3', wood:'#a4642f', dark:'#5f3517', floor:'#4a2a18', red:'#d8412f', blue:'#27466b', skin:'#f3c39c', skin2:'#e3a67c', hair:'#2b1d19', yel:'#efb32c', white:'#fff7ea', pen:'#4b3b33' };
    const FY = nar ? h * .615 : h * .885, CX0 = nar ? w * .66 : w * .37, CX6 = nar ? w * -.3 : w * .055, FILL = nar ? h * .53 : h * .775, PWD = 30, MARKS = [[1, 74.2, 1.0], [3, 94.6, 2.4], [6, 115.8, 4.1], [10, 138, 5.9], [14, 157.4, 7.9], [18, 162.3, 9.4]], MOM = 155;
    let tex, gr;
    S.paint = () => {
      tex = sheet(120, 920, 2, (g) => { const r = rng(6); g.fillStyle = C.wood; g.fillRect(0, 0, 120, 920); for (let i = 0; i < 90; i++){ const x = r() * 120, a = r(); g.strokeStyle = a < .5 ? `rgba(70,30,6,${.10 + r() * .22})` : `rgba(255,205,140,${.06 + r() * .16})`; g.lineWidth = .5 + r() * 2; g.beginPath(); for (let y = -10; y <= 930; y += 20) g.lineTo(x + 7 * noise(y * .004, x * .03) + 13 * exp(-pow((y - 560) / 60, 2)) * (x > 74 ? 1 : -1) * exp(-abs(x - 74) / 26), y); g.stroke(); } g.fillStyle = 'rgba(62,26,6,.75)'; g.beginPath(); g.ellipse(74, 560, 6, 17, .1, 0, TAU); g.fill(); g.strokeStyle = 'rgba(62,26,6,.5)'; for (let i = 1; i < 5; i++){ g.lineWidth = 1.4; g.beginPath(); g.ellipse(74, 560, 6 + i * 4, 17 + i * 9, .1, 0, TAU); g.stroke(); }
        const G = g.createLinearGradient(0, 0, 120, 0); G.addColorStop(0, 'rgba(50,20,0,.5)'); G.addColorStop(.06, 'rgba(255,220,170,.22)'); G.addColorStop(.12, 'rgba(255,220,170,0)'); G.addColorStop(.82, 'rgba(50,20,0,0)'); G.addColorStop(1, 'rgba(50,20,0,.45)'); g.fillStyle = G; g.fillRect(0, 0, 120, 920); });
      gr = sheet(w, h, D, (g) => { const r = rng(17); for (let i = 0; i < w * h * D * D / 14; i++){ g.fillStyle = r() < .5 ? `rgba(255,255,255,${.16 * r()})` : `rgba(80,30,0,${.13 * r()})`; g.fillRect(r() * w, r() * h, .6 + r() * 1.1, .6 + r() * 1.1); } }); };
    /* 人：足もとが原点、単位はセンチ。背の高さ H だけで、頭と体の比がきまる */
    const geo = (H) => { const k = inv(74, 162, H), hh = lerp(18.6, 22, k), hw = hh * lerp(.47, .385, k); return { H, k, hh, hw, sy:-(H - hh - lerp(.6, 5, k)), cr:-H * lerp(.36, .47, k), sw:H * lerp(.128, .112, k), lw:H * lerp(.052, .036, k) }; };
    const limb = (g, x0, y0, x1, y1, x2, y2, a, b, col) => { g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = a; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke(); };
    const person = (g, H, L, o = {}) => { const q = geo(H), { hh, hw, sy, cr, sw, lw, k } = q, hx = lw * 1.35, ty = -H, main = L.c, poly = (...p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
      const hip = L.k === 'tee' ? cr : cr - 2;
      if (L.bag){ g.fillStyle = L.bag; g.beginPath(); g.roundRect(-sw * 1.12, sy + 2, sw * 2.24, (cr - sy) * .82, 5); g.fill(); }
      /* 後ろの髪 */
      g.fillStyle = C.hair; g.beginPath(); if (L.hair === 'bun'){ g.ellipse(hw * .95, ty + hh * .62, hw * .5, hw * .52, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, ty + hh * .47, hw * 1.12, hh * .48, 0, 0, TAU); } else { g.moveTo(-hw * 1.18, ty + hh * lerp(.86, 1.02, k)); g.bezierCurveTo(-hw * 1.36, ty + hh * .1, -hw * .8, ty, 0, ty); g.bezierCurveTo(hw * .8, ty, hw * 1.36, ty + hh * .1, hw * 1.18, ty + hh * lerp(.86, 1.02, k)); g.closePath(); } g.fill();
      /* 足 */
      const ft = L.sock || C.white; for (const s of [-1, 1]){ limb(g, s * hx, cr, s * hx * 1.02, cr * .5, s * hx, -1.2 - lw, lw * 2, 0, L.k === 'romper' ? main : L.leg || C.skin); if (L.k !== 'romper'){ g.fillStyle = ft; g.beginPath(); g.roundRect(s * hx - lw * 1.08, -H * .105, lw * 2.16, H * .105 - 1.6, [.9, .9, 0, 0]); g.fill(); } g.fillStyle = L.shoe || ft; g.beginPath(); g.ellipse(s * (hx + lw * .3), -1.9, lw * 1.55, 2.1, 0, 0, TAU); g.fill(); }
      /* 右うで（体の後ろ） */
      const ar = lerp(4.6, 7, k), el = (s, up) => { const x0 = s * (sw - ar * .42), y0 = sy + ar * .7, hy = lerp(cr * .98, cr * .93, k); limb(g, x0, y0, s * (sw + ar * .9), (y0 + hy) / 2, s * (sw + ar * .3), hy, ar * .74, 0, C.skin); limb(g, x0, y0, s * (sw + ar * .75), lerp(y0, hy, .3), s * (sw + ar * .66), lerp(y0, hy, L.long ? .9 : .42), ar, 0, main); };
      if (!o.hand) el(1); el(-1);
      /* 服 */
      g.fillStyle = main; const hem = { romper:cr + 3, dress:-H * .27, bag:-H * .27, tee:cr - 1, sailor:cr - 3, coat:-H * .24, apron:-H * .2 }[L.k] ?? cr, fl = { romper:1.02, dress:1.6, tee:.98, sailor:.98, coat:1.32, apron:1.34 }[L.k] || 1.5;
      if (L.k === 'sailor' || L.k === 'tee'){ g.fillStyle = L.b; if (L.k === 'sailor') poly([-sw * .84, cr - 9], [sw * .84, cr - 9], [sw * 1.24, -H * .25], [-sw * 1.24, -H * .25]); else poly([-sw * .92, cr - 6], [sw * .92, cr - 6], [sw * 1.0, cr + H * .11], [1, cr + H * .11], [0, cr + 4], [-1, cr + H * .11], [-sw, cr + H * .11]); if (L.k === 'sailor'){ g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = .7; g.beginPath(); for (let i = -3; i <= 3; i++){ g.moveTo(i * sw * .24, cr - 8); g.lineTo(i * sw * .36, -H * .255); } g.stroke(); } g.fillStyle = main; }
      g.beginPath(); g.moveTo(-sw * .5, sy - 1); g.quadraticCurveTo(-sw, sy - .4, -sw * 1.02, sy + ar * .9); g.quadraticCurveTo(-sw * .86, lerp(sy, hem, .4), -sw * fl, hem); g.quadraticCurveTo(0, hem + 3 * (fl - .8), sw * fl, hem); g.quadraticCurveTo(sw * .86, lerp(sy, hem, .4), sw * 1.02, sy + ar * .9); g.quadraticCurveTo(sw, sy - .4, sw * .5, sy - 1); g.closePath(); g.fill();
      g.save(); g.clip(); g.fillStyle = 'rgba(60,10,0,.13)'; g.fillRect(sw * .42, sy - 4, 90, 200); if (L.stripe){ g.fillStyle = C.white; for (let y = sy + 5; y < hem; y += 6.4) g.fillRect(-90, y, 180, 2.5); } g.restore();
      /* 首と、えり */
      g.fillStyle = C.skin2; g.fillRect(-hw * .34, ty + hh * .86, hw * .68, -(ty + hh * .86) + sy + 2.4);
      if (L.k === 'sailor'){ g.fillStyle = L.b; poly([-sw * .8, sy - .4], [-hw * .4, sy - 2], [0, sy + 13], [hw * .4, sy - 2], [sw * .8, sy - .4], [sw * .74, sy + 7], [0, sy + 17], [-sw * .74, sy + 7]); g.fillStyle = C.skin; poly([-hw * .36, sy - 2], [hw * .36, sy - 2], [0, sy + 11]); g.fillStyle = C.white; poly([0, sy + 13], [-5.5, sy + 25], [-1, sy + 24], [0, sy + 17], [1, sy + 24], [5.5, sy + 25]); }
      if (L.k === 'coat'){ g.strokeStyle = 'rgba(70,0,0,.35)'; g.lineWidth = .7; g.beginPath(); g.moveTo(0, sy + 8); g.lineTo(0, hem + 1); g.stroke(); g.fillStyle = C.white; poly([-hw * .5, sy - 2.5], [hw * .5, sy - 2.5], [0, sy + 10]); g.fillStyle = C.hair; for (let i = 0; i < 3; i++){ g.beginPath(); g.arc(3, sy + 18 + i * 12, 1.1, 0, TAU); g.fill(); } }
      if (L.k === 'dress' || L.k === 'romper'){ g.fillStyle = C.white; for (const s of [-1, 1]){ g.beginPath(); g.ellipse(s * hw * .42, sy + .8, hw * .48, 2.4, s * .28, 0, TAU); g.fill(); } }
      if (L.k === 'apron'){ g.fillStyle = C.white; poly([-sw * .62, sy + 14], [sw * .62, sy + 14], [sw * .72, cr - 12], [sw * 1.06, hem - 7], [-sw * 1.06, hem - 7], [-sw * .72, cr - 12]); g.fillRect(-sw * .62, sy, 2.6, 16); g.fillRect(sw * .62 - 2.6, sy, 2.6, 16); g.fillStyle = 'rgba(39,70,107,.16)'; g.fillRect(-sw * .74, cr - 14, sw * 1.48, 2.4); g.strokeStyle = 'rgba(39,70,107,.3)'; g.lineWidth = .8; g.beginPath(); g.moveTo(-sw * .5, cr + 2); g.lineTo(-sw * .5, cr + 15); g.lineTo(sw * .1, cr + 15); g.lineTo(sw * .1, cr + 2); g.stroke(); }
      if (L.bag){ g.fillStyle = L.bag; for (const s of [-1, 1]) g.fillRect(s * sw * .56 - 1.6, sy, 3.2, (cr - sy) * .55); }
      if (L.case){ g.fillStyle = C.blue; g.beginPath(); g.roundRect(sw + 1, cr + 8, 13, 40, 3); g.fill(); g.strokeStyle = C.blue; g.lineWidth = 1.5; g.strokeRect(sw + 4, cr + 1, 7, 8); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(sw + 4, cr + 8, 1.4, 40); g.fillRect(sw + 9.4, cr + 8, 1.4, 40); }
      /* 顔と、前髪 */
      g.fillStyle = C.skin; g.beginPath(); g.moveTo(-hw, ty + hh * .45); g.bezierCurveTo(-hw * 1.02, ty + hh * lerp(.98, .86, k), -hw * .4, ty + hh * lerp(1.0, .995, k), 0, ty + hh); g.bezierCurveTo(hw * .4, ty + hh * lerp(1.0, .995, k), hw * 1.02, ty + hh * lerp(.98, .86, k), hw, ty + hh * .45); g.bezierCurveTo(hw, ty + hh * .1, -hw, ty + hh * .1, -hw, ty + hh * .45); g.fill();
      g.fillStyle = C.hair; g.beginPath(); if (L.hair === 'bun'){ g.moveTo(-hw * 1.1, ty + hh * .56); g.quadraticCurveTo(-hw * .72, ty + hh * .36, -hw * .1, ty + hh * .16); g.quadraticCurveTo(hw * .74, ty + hh * .3, hw * 1.1, ty + hh * .56); g.quadraticCurveTo(hw * 1.2, ty - hh * .0, 0, ty); g.quadraticCurveTo(-hw * 1.2, ty, -hw * 1.1, ty + hh * .56); } else { g.moveTo(-hw * 1.16, ty + hh * .66); g.quadraticCurveTo(-hw * .98, ty + hh * .5, -hw * .92, ty + hh * .41); g.quadraticCurveTo(0, ty + hh * .47, hw * .92, ty + hh * .41); g.quadraticCurveTo(hw * .98, ty + hh * .5, hw * 1.16, ty + hh * .66); g.bezierCurveTo(hw * 1.3, ty + hh * .08, hw * .8, ty, 0, ty); g.bezierCurveTo(-hw * .8, ty, -hw * 1.3, ty + hh * .08, -hw * 1.16, ty + hh * .66); } g.fill();
      const ey = ty + hh * lerp(.66, .6, k), ex = hw * .42, sh = o.shut; g.fillStyle = C.hair; g.strokeStyle = C.hair; g.lineWidth = .62; g.lineCap = 'round'; for (const s of [-1, 1]){ g.beginPath(); if (sh){ g.arc(s * ex, ey - .3, 1.3, .3, PI - .3); g.stroke(); } else { g.ellipse(s * ex, ey, .85, 1.15, 0, 0, TAU); g.fill(); } g.fillStyle = 'rgba(216,65,47,.30)'; g.beginPath(); g.ellipse(s * hw * .66, ey + hh * .13, 1.9, 1.2, 0, 0, TAU); g.fill(); g.fillStyle = C.hair; } g.strokeStyle = '#a2402c'; g.lineWidth = .6; g.beginPath(); g.arc(0, ey + hh * .13, 1.7, .35, PI - .35); g.stroke();
      return q; };
    const LOOK = [{ k:'romper', c:C.red, shoe:C.white }, { k:'dress', c:C.red }, { k:'dress', c:C.red, bag:C.yel }, { k:'tee', c:C.red, b:C.blue, stripe:1 }, { k:'sailor', c:C.white, b:C.red, sock:C.white, leg:C.skin, long:1 }, { k:'coat', c:C.red, case:1, long:1, leg:C.hair, sock:C.hair, shoe:C.hair }], MOTHER = { k:'apron', c:C.blue, hair:'bun', long:1 }, GROWN = { k:'coat', c:C.red, long:1, leg:C.hair, sock:C.hair, shoe:C.hair }, HARU = { k:'romper', c:C.yel, shoe:C.white };
    const HT = (T) => track([[0, 74.2], [1.1, 74.2], [2.1, 94.6], [2.9, 94.6], [3.8, 115.8], [4.6, 115.8], [5.6, 138], [6.4, 138], [7.5, 157.4], [8.7, 157.4], [9.2, 162.3], [12, 162.3]], T, ease.inOutSine), CH = [1.6, 3.3, 5.05, 6.9, 8.95];
    const VIEW = (T) => T < 9.2 ? HT(T) : track([[9.2, 162.3], [9.8, 162.3], [11, 196, ease.inOutSine], [11.7, 196], [13.2, 73.6, ease.inOutCubic]], T);
    const num = $('.n b'), nb = $('.n'), ps = $$('.ln p'), W0 = [[-1, 1.7], [2, 3.4], [3.6, 5.1], [5.4, 6.9], [7.4, 8.8], [9, 10.4], [10.7, 12.1], [12.9, 99]];
    S.draw = (T, dt, t) => { const g = S.g, H = HT(T), V = VIEW(T), s = FILL / V, m = pr(T, 9.95, .95, ease.inQuad), em = sm(10.2, 11, T) * (1 - sm(11.6, 12.4, T)), back = pr(T, 11.5, 1.1, ease.inOutSine), CX = CX0 + CX6 * sm(3.1, 3.8, T) * (1 - sm(4.9, 5.6, T));   // 6才の間だけ、たんすの上が入るように横へ寄せる（たんすは、パソコンでは母の後ろ、スマホでは柱の右）
      g.fillStyle = C.wall; g.fillRect(0, 0, w, h);
      g.save(); g.translate(CX, FY); g.scale(s, s);
      const L = -CX / s, R = (w - CX) / s, TP = -FY / s;
      /* 腰板・はり・窓の光・たんす・時計 */
      g.fillStyle = C.wall2; g.fillRect(L, -46, -L, 46); g.fillStyle = '#c98f63'; g.fillRect(L, -48, -L, 2.6); g.fillRect(L, -7, R - L, 7); g.fillStyle = C.dark; g.fillRect(L, -232, R - L, 18); g.fillStyle = 'rgba(80,30,0,.18)'; g.fillRect(L, -214, R - L, 5);
      const pane = (ox, col) => { g.save(); g.translate(ox, 0); g.fillStyle = col; for (const [a, b] of [[0, .46], [.54, 1]]) for (const [c, e] of [[0, .46], [.54, 1]]){ g.beginPath(); [[a, c], [b, c], [b, e], [a, e]].forEach(([u, v], i) => { const X = u * 92 + v * 24, Y = -196 - u * 18 + v * 126; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.fill(); } g.restore(); };   // 窓の形の光
      pane(-136 + T * 2, `rgba(255,248,216,${.8 * (1 - em)})`);
      const cx = nar ? 57 : -101; g.fillStyle = '#7c4722'; g.fillRect(cx - 34, -100, 68, 96); g.fillStyle = '#5f3517'; g.fillRect(cx - 37, -103, 74, 5); g.fillRect(cx - 32, -4, 6, 4); g.fillRect(cx + 26, -4, 6, 4); for (let i = 0; i < 4; i++){ g.fillStyle = '#945a2e'; g.fillRect(cx - 30, -95 + i * 23, 60, 20.5); g.fillStyle = C.hair; for (const x of [-15, 15]){ g.fillRect(cx + x - 5, -86 + i * 23, 10, 1.5); } }
      g.save(); g.translate(cx + (nar ? 0 : 18), -103); g.scale(.8, .8); g.translate(-cx, 103); g.fillStyle = C.white; g.beginPath(); g.moveTo(cx - 20, -103); g.quadraticCurveTo(cx - 27, -112, cx - 17, -122); g.lineTo(cx - 11, -122); g.quadraticCurveTo(cx - 1, -112, cx - 8, -103); g.fill(); g.strokeStyle = '#52703f'; g.lineWidth = 1.2; for (const [a, b] of [[-26, -146], [-12, -152], [-2, -141]]){ g.beginPath(); g.moveTo(cx - 14, -121); g.quadraticCurveTo(cx - 14, -134, cx + a, b); g.stroke(); g.fillStyle = C.yel; g.beginPath(); g.arc(cx + a, b, 3.6, 0, TAU); g.fill(); } g.restore();
      /* 柱と、鉛筆の線 */
      g.fillStyle = 'rgba(70,25,0,.22)'; g.beginPath(); g.moveTo(15, -232); g.lineTo(22, -232); g.lineTo(22, 0); g.lineTo(15, 0); g.fill(); g.drawImage(tex, -PWD / 2, -232, PWD, 232);
      /* 年の札は、柱と子の体の右の外に、白い紙で。線が近い 14才・18才・母は、札だけ上下に離す */
      const TX = max(nar ? 11.5 : 16.5, min(V, 162.3) * (nar ? .18 : .195) - 4), FZ = min(5, (nar ? 11 : 17) / s), LY = { '母':152, '14才':158.6, '18才':165.2, '1才':77.6, 'はる':71 };
      const mk = (y, q, txt, col) => { if (q <= 0) return; const ly = LY[txt] || y, tw = FZ * (txt === '母' ? 1.5 : txt === 'はる' ? 2.4 : txt.length > 2 ? 2.7 : 2.1); g.save(); g.strokeStyle = col; g.lineWidth = .7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, -y); g.lineTo(lerp(-14, 14, q), -y - .15); if (q >= 1) g.lineTo(TX, -ly); g.stroke(); g.globalAlpha = q; g.fillStyle = col; g.fillRect(TX, -ly - FZ * .62, tw, FZ * 1.24); g.fillStyle = '#4a2414'; g.font = `700 ${FZ}px ${GO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, TX + tw / 2, -ly + FZ * .05); g.restore(); };
      mk(MOM, 1, '母', '#ffd84f'); for (const [a, y, at] of MARKS) mk(y, pr(T, at, .35, ease.linear), a + '才', '#fff3dc');
      const hq = pr(T, 13.15, .35, ease.linear); mk(73.6, hq, 'はる', '#ffd84f');
      /* 床 */
      g.fillStyle = C.floor; g.fillRect(L, 0, R - L, h); g.strokeStyle = 'rgba(255,190,130,.13)'; g.lineWidth = .7; g.beginPath(); for (let i = 1; i < 9; i++){ g.moveTo(L, i * i * 1.1 + 2); g.lineTo(R, i * i * 1.1 + 2); } g.stroke();
      const shadow = (x, r) => { g.fillStyle = 'rgba(20,6,0,.35)'; g.beginPath(); g.ellipse(x + 3, .6, r, 2.2, 0, 0, TAU); g.fill(); };
      /* 母と、測る板を持つうで */
      const holder = (H0, L0, x, y, tH, on) => { const q = geo(H0); shadow(x, 24); g.save(); g.translate(x, y); person(g, H0, L0, { hand:on, shut:0 }); g.restore(); if (on){ const x0 = x + q.sw - 3, y0 = q.sy + 5, a = MX.ik2(x0, y0, -17, -tH - 1.2, 29, 27, tH < 120 ? -1 : 1); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = C.skin; g.lineWidth = 5; g.beginPath(); g.moveTo(a.ax, a.ay); g.lineTo(a.x, a.y); g.stroke(); g.strokeStyle = L0.c; g.lineWidth = 7; g.beginPath(); g.moveTo(x0, y0); g.lineTo(a.ax, a.ay); g.lineTo(lerp(a.ax, a.x, .7), lerp(a.ay, a.y, .7)); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 - 1, y0 + 3); g.lineTo(a.ax, a.ay + 3); g.stroke(); g.fillStyle = C.skin; g.beginPath(); g.arc(a.x, a.y, 3.1, 0, TAU); g.fill(); } };
      const board = (y) => { g.fillStyle = '#f6d9a0'; g.fillRect(-20, -y - 1.9, 33, 1.9); g.fillStyle = '#b98343'; g.fillRect(-20, -y - .5, 33, .5); };
      const MX0 = nar ? -43 : -47;
      /* 子：場面の線を引いた後に、服がかわる */
      if (T < 11.2){ let i = 0; while (i < 5 && T > CH[i]) i++; const wob = i === 1 ? 1.5 * sin(t * 5) : 0, x = -4 + m * -330; if (m < 1){ if (m < .02) board(H); holder(MOM, MOTHER, MX0 - em * 0, 0, H, m < .02); shadow(x, H * .13); g.save(); g.translate(x + wob, -abs(sin(m * 16)) * 2.4); person(g, H, LOOK[i], { shut:i === 0 || i === 4 }); g.restore(); if (m < .02) board(H); } else if (em < .999){ g.save(); g.globalAlpha = 1; holder(MOM, MOTHER, MX0 - pr(T, 10.75, .8, ease.inQuad) * 330, 0, H, false); g.restore(); } }
      if (T > 11.5){ const x = lerp(-330, MX0, back), bob = -abs(sin(back * 14)) * 2 * (1 - back); holder(162.3, GROWN, x, bob, 73.6, back >= 1); shadow(lerp(-300, -4, back), 10); g.save(); g.translate(lerp(-300, -4, back), bob); person(g, 73.6, HARU, { shut:0 }); g.restore(); if (back >= 1) board(73.6); }
      if (em > 0){ g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(58,74,122,${.82 * em})`; g.fillRect(L, TP, R - L, 400); g.restore(); g.save(); g.globalCompositeOperation = 'soft-light'; pane(-58, `rgba(214,232,255,${.95 * em})`); g.globalCompositeOperation = 'source-over'; pane(-58, `rgba(190,214,250,${.2 * em})`); g.restore(); mk(MOM, em, '母', '#ffd84f'); for (const [a, y] of MARKS) mk(y, em, a + '才', '#fff3dc'); }   // 夜：月の光が、線の所だけを照らす
      g.restore();
      g.drawImage(gr, 0, 0, w, h);
      const v = T > 12.4 ? 73.6 : H; num.textContent = v.toFixed(1); nb.style.opacity = 1 - sm(10.2, 10.6, T) * (1 - sm(12.7, 13.1, T)); say(ps, T, W0, .3); ps[6].parentNode.style.color = em > .4 ? '#e8edf7' : ''; };
  }) };

Object.assign(IT.hashira, {
  desc:'柱に背をつけた子の頭に、母が板をのせて線を引きます。この画面では、子どもの背たけは、いつも画面の同じ高さに写ります。だから背がのびるほど、部屋と母のほうが小さくなっていきます。はじめは足しか見えなかった母が、6才で肩まで、10才で顔まで見え、14才で母の線をこえます。18才で家を出ると、夜の部屋に線だけが残ります（ここが変わり目）。最後は最初とまったく同じ構図にもどり、大人になったみどりの足もとで、はるが1才の線を引いてもらいます。会社の歩み、卒業の記念、続けてきた活動の紹介など、「育つこと」を伝えるページに向きます。',
  recipe:[['画面の割合', '床の線は上から88.5%（スマホは61.5%）。柱は左から37%、子の背たけは画面の高さの77.5%に固定。右の半分は、数字のために壁だけにする'], ['カメラの倍率', '1センチあたりの画素 ＝ 画面の高さ×0.775 ÷ いまの背たけ。74.2センチで約5.6px、162.3センチで約2.6px'], ['文字の比', '数字148px（細い明朝）、文24px、年の並び18px。およそ 8：1.3：1（スマホの数字は66px）'], ['時間', '全部で14秒。1つの年で0.7〜1.2秒止まり、0.9〜1.1秒かけて次の年へ。9.95秒に出ていく／11〜11.7秒は、だれもいない夜／13.2秒に最初の構図へ'], ['6才の場面', '「たんすの上が見えた。」の間だけ、絵を右へ画面の5.5%寄せて、母の後ろの、高さ103センチのたんすの上と花びんを見せる（スマホはたんすを柱の右に置き、絵を左へ30%寄せる）'], ['続く物', '柱と線は消さない。みどりの赤い服は、大人になっても赤。はるは黄色'], ['人の形', '1才は4頭身、18才は約7.4頭身。頭の高さは18.6→22センチと、少ししか変えない'], ['スクロールに割り当てる時', '1才ごとに画面1枚ぶん（全部で画面8枚ぶん）。止まる所は scroll-snap でそろえる'], ['色', '壁 #f1d9c5、柱 #a4642f、赤 #d8412f、紺 #27466b、黄 #efb32c、床 #4a2a18']],
  reduce:'最後の「はる、1才」の1枚で止めます。年のボタンを押すと、間のカメラの動きをはさまずに、その年の場面へ変わります。',
  prompt:`家の柱に背たけの線を引いていく、親子の話を1画面で見せてください。スクロール（または年のボタン）で、1才・3才・6才・10才・14才・18才・だれもいない柱・次の子の1才、と進みます。

・いちばん大事な決まり：子どもの背たけは、いつも画面の同じ高さ（画面の高さの約78%）に写す。背がのびたら、子を大きくするのではなく、カメラを引いて、部屋・柱・母のほうを小さくする。倍率 ＝ 画面の高さ×0.775 ÷ いまの背たけ。
・組み方：床の線は上から約88%。木の柱を左から37%に立て、子は柱の前、母は柱の左。右の半分は何も置かない壁にして、背たけの数字だけを大きく置く。
・絵：紙に刷ったような平らな面の絵。輪かく線は使わず、うすいざらつきをかける。柱だけは木目を細かく描く。
・背たけ：74.2 → 94.6 → 115.8 → 138.0 → 157.4 → 162.3センチ。母は155センチ。1才は4頭身、18才は約7頭身になるように、頭はほとんど大きくしない。
・色：壁 #f1d9c5、柱 #a4642f、みどりの服は赤 #d8412f、母は紺 #27466b、次の子は黄 #efb32c。みどりは、何才になっても赤を着る。
・文字：数字は細い明朝で148px、背がのびる間は0.1センチずつ数える。文は24pxの明朝で2行まで。線の横に「3才」などを小さく書く。
・動きの順番：母が頭に板をのせる → 線を引く → 0.9〜1.1秒でのびながらカメラが引く → 服がその年の服に変わる。線の右はしに、年の小さな紙の札（柱と体の外に置く。近い線どうしは、札だけ上下に離す）。14才で母の金色の線をこえる。18才は赤いコートとかばんで、左へ歩いて出ていく。
・変わり目：だれもいない部屋を夜の青にして、窓の形の月の光を、柱の線の所にだけ当てる。文は「線は、そこで止まった。」の1行。
・6才の文は「たんすの上が見えた。」。母の後ろに高さ103センチのたんすを置き、この場面だけ絵を少し右へ寄せて、たんすの上の花びんまで見せる。スマホでは、たんすを柱の右に置き、絵を左へ寄せる。
・終わり：大人になったみどりが、黄色い服の子を連れてもどる。1.5秒でカメラが寄り、最初と同じ構図で止まる。新しい線は73.6センチ。前の1才の線のすぐ下に引く。
・スマホ：絵を上の6割、数字・文・年のボタンを、下の床の色の中に置く。
・動きを減らす設定では、最後の1枚を出し、ボタンで場面が切りかわるだけにする。
・入れない物：年表の縦線と丸、写真、子どもを拡大して大きくする動き、下からふわっと出る文字。`,
  code:`// 子の背たけ H（センチ）だけを決めて、部屋の倍率はそこから出す
const H = heightAt(T);                       // 74.2 → 162.3
const scale = screenH * .775 / H;            // 子は、いつも同じ大きさに写る
ctx.translate(pillarX, floorY);
ctx.scale(scale, scale);                     // ここから先は、すべてセンチで描く
drawRoom(); drawPillar(); drawMarks(T);
drawPerson(-47, 155, mother);                // 母は155センチのまま。だから小さく見えていく
drawPerson(-4, H, child);                    // 頭身は H から決める` });
NOTE.hashira = { verify:'人物と背たけの数字は架空です。平均の身長を示す物ではありません。' };

/* ---------- 停電の12分 ---------- 灯りが全部消えると、画面が空を見上げる */
IT.teiden = { name:'停電の12分：全部の灯りが消えると、画面が空を見上げる', en:'Twelve Minutes Without Lights', h:540, wide:true, tags:['夜', '灯り', '見上げるカメラ', '時刻'],
  init:(el) => story(el, 'teiden', { end:14, poster:7.6, names:[[0, '20時14分、いつもの夜'], [2.8, '20時16分、停電'], [5, '20時19分、星が見える'], [8.4, '20時24分、流れ星'], [11, '20時28分、灯りがもどる'], [12.3, '20時29分、1部屋だけ消したまま']] }, `
    <h3 class="mx-u-story-sr">団地の、停電の12分</h3>
    <p class="tm" aria-hidden="true"><b>20</b><i>:</i><b>14</b></p>
    <div class="ln"><p>それぞれの部屋の、それぞれの夜。</p><p>ぷつん。</p><p>目がなれると、空があった。</p><p>だれかが、指をさした。</p><p>もどった。</p><p>もう少し、暗いままで。</p></div>
    <input class="mx-u-story-r" type="range" aria-label="時刻">`, (S) => {
    const { w, h, dpr:D, nar, $, $$ } = S, NC = nar ? 3 : 6, NF = nar ? 6 : 3, UW = w / (nar ? 2.7 : 5.9), UH = nar ? 48 : 94, OX = nar ? -UW * .15 : -UW * .06, ROOF = nar ? 236 : 226, LIFT = nar ? 150 : 172, BH = NF * UH, TG = nar ? 1 : 3, HH = BH + 110, SKH = h + 90;
    let sky, city, lit, dark, far; const SHUT = new Set([nar ? 8 : 10, nar ? 12 : 5]);                    // はじめから留守の部屋
    const ux = (i) => OX + (i % NC) * UW, uy = (i) => floor(i / NC) * UH, WX = UW * .24, WW = UW * .58, WY = UH * .17, WH = UH * .66;
    const tone = ['#ffd98a', '#ffe9b8', '#ffc56e', '#bfe0ea', '#ffdf9c', '#f7b98a', '#ffe7a8', '#d8efc0'];
    const room = (g, i, r) => {   // 窓の中の暮らし。1部屋ずつちがう
      const c = tone[(i * 5 + 1) % 8], k = [0, 3, 1, 2, 4, 6, 5, 0, 2, 3, 1, 5, 6, 4, 0, 2, 3, 1][i % 18], ink = '#4a2b1c'; g.save(); g.beginPath(); g.rect(WX, WY, WW, WH); g.clip(); const G = g.createLinearGradient(0, WY, 0, WY + WH); G.addColorStop(0, c); G.addColorStop(1, '#e99b4e'); g.fillStyle = k === 2 ? '#31517c' : G; g.fillRect(WX, WY, WW, WH); const X = (a) => WX + WW * a, Y = (a) => WY + WH * a, by = Y(1.02);
      const man = (x, s, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, by - 32 * s, 6.2 * s, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 12 * s, by); g.quadraticCurveTo(x - 12 * s, by - 23 * s, x, by - 24 * s); g.quadraticCurveTo(x + 12 * s, by - 23 * s, x + 12 * s, by); g.fill(); };
      const curt = (a, b, col, d) => { g.fillStyle = col; g.fillRect(X(a), WY, WW * (b - a), WH); for (let q = a; q < b; q += .045){ g.fillStyle = d; g.fillRect(X(q), WY, WW * .016, WH); } };
      if (k === 0) curt(0, 1, ['#f2b65c', '#f5cf87', '#eaa56a'][i % 3], 'rgba(150,70,10,.22)');
      if (k === 1){ g.fillStyle = ink; g.fillRect(X(.5) - .8, WY, 1.6, WH * .2); g.beginPath(); g.moveTo(X(.4), Y(.34)); g.lineTo(X(.6), Y(.34)); g.lineTo(X(.54), Y(.18)); g.lineTo(X(.46), Y(.18)); g.fill(); g.fillStyle = 'rgba(255,255,236,.75)'; g.beginPath(); g.moveTo(X(.4), Y(.34)); g.lineTo(X(.6), Y(.34)); g.lineTo(X(.86), Y(1)); g.lineTo(X(.14), Y(1)); g.fill(); man(X(.27), .9, ink); man(X(.74), .78, ink); g.fillStyle = ink; g.fillRect(X(.12), Y(.86), WW * .76, 3); }
      if (k === 2){ const T = g.createRadialGradient(X(.2), Y(.6), 2, X(.2), Y(.6), WW * .9); T.addColorStop(0, '#d9f2ff'); T.addColorStop(.35, '#7fb2d8'); T.addColorStop(1, 'rgba(40,70,120,0)'); g.fillStyle = T; g.fillRect(WX, WY, WW, WH); g.fillStyle = '#14203a'; g.fillRect(X(.08), Y(.44), 4, WH * .4); man(X(.62), .95, '#14203a'); man(X(.84), .7, '#14203a'); }
      if (k === 3){ curt(0, .2, '#d9714a', 'rgba(110,30,10,.25)'); curt(.8, 1, '#d9714a', 'rgba(110,30,10,.25)'); g.fillStyle = ink; for (let q = 0; q < 6; q++) g.fillRect(X(.3) + q * 5, Y(.5) - (q * 7 % 5), 3.6, WH * .5); g.fillRect(X(.27), Y(.84), WW * .46, 2.4); g.fillStyle = '#8a3b20'; g.fillRect(X(.6), Y(.56), 8, WH * .3); }
      if (k === 4){ g.fillStyle = '#3f6a45'; for (const [a, b, q] of [[.2, .55, 11], [.28, .42, 9], [.14, .4, 8]]){ g.beginPath(); g.ellipse(X(a), Y(b), q * .55, q, a * 6 - 1.4, 0, TAU); g.fill(); } g.fillStyle = '#a4542f'; g.fillRect(X(.15), Y(.72), 15, WH * .3); g.fillStyle = ink; g.beginPath(); g.ellipse(X(.68), by - 9, 12, 9, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(X(.8), by - 18, 6, 0, TAU); g.moveTo(X(.8) - 6, by - 18); g.lineTo(X(.8) - 6, by - 28); g.lineTo(X(.8), by - 23); g.lineTo(X(.8) + 6, by - 28); g.lineTo(X(.8) + 6, by - 18); g.fill(); }
      if (k === 5){ curt(.52, 1, '#8fb7a6', 'rgba(20,70,60,.25)'); man(X(.28), 1.05, ink); g.strokeStyle = ink; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(.32), by - 18); g.lineTo(X(.45), by - 26); g.stroke(); }
      if (k === 6){ curt(0, .44, '#f0d9a6', 'rgba(150,100,20,.2)'); man(X(.7), .92, ink); g.fillStyle = '#fff6d2'; g.save(); g.translate(X(.52), by - 14); g.rotate(-.2); g.fillRect(-9, -7, 18, 13); g.restore(); }
      g.fillStyle = 'rgba(60,40,30,.9)'; g.fillRect(X(.5) - 1.2, WY, 2.4, WH); g.restore(); g.strokeStyle = 'rgba(40,34,40,.9)'; g.lineWidth = 2; g.strokeRect(WX, WY, WW, WH); };
    const facade = (g, on) => { const c = on ? { a:'#574e58', b:'#3f3843', c:'#2c2631', r:'#746873', roof:'#62565f' } : { a:'#131a30', b:'#0e1427', c:'#090e1d', r:'#1f2945', roof:'#1b2440' };
      g.fillStyle = c.roof; g.fillRect(0, 0, w, 14); g.fillStyle = c.a; g.fillRect(0, 13, w, BH + 6);
      for (let i = 0; i < NC * NF; i++){ const x = ux(i), y = 17 + uy(i); g.save(); g.translate(x, y); g.fillStyle = c.c; g.fillRect(UW * .05, UH * .06, UW * .90, UH * .84); if (on && !SHUT.has(i)){ const q = g.createRadialGradient(WX + WW / 2, WY + WH / 2, 8, WX + WW / 2, WY + WH / 2, UW * .52); q.addColorStop(0, 'rgba(255,190,100,.55)'); q.addColorStop(1, 'rgba(255,170,90,.0)'); g.fillStyle = q; g.fillRect(UW * .05, UH * .06, UW * .90, UH * .84); room(g, i); } else { g.fillStyle = on ? '#1d2233' : '#0a1122'; g.fillRect(WX, WY, WW, WH); g.fillStyle = on ? 'rgba(120,140,180,.10)' : 'rgba(120,160,220,.10)'; g.beginPath(); g.moveTo(WX + WW * .1, WY + WH); g.lineTo(WX + WW * .34, WY); g.lineTo(WX + WW * .46, WY); g.lineTo(WX + WW * .22, WY + WH); g.fill(); g.strokeStyle = on ? 'rgba(40,34,40,.9)' : '#1a2340'; g.lineWidth = 2; g.strokeRect(WX, WY, WW, WH); g.fillStyle = on ? 'rgba(40,34,40,.9)' : '#1a2340'; g.fillRect(WX + WW / 2 - 1, WY, 2, WH); }
        g.fillStyle = c.r; g.fillRect(UW * .09, UH * .62, UW * .1, UH * .2); g.fillStyle = c.b; g.beginPath(); g.arc(UW * .14, UH * .72, UH * .06, 0, TAU); g.fill(); g.restore(); } };
    const rail = (g, on) => { const c = on ? ['#5d5964', '#77717c', '#35323d'] : ['#151d36', '#2a3659', '#0a1020']; for (let i = 0; i < NC * NF; i++){ const x = ux(i), y = 17 + uy(i); g.fillStyle = c[0]; if ((i * 7 + 2) % 5 < 2){ for (let q = 0; q <= 17; q++) g.fillRect(x + UW * (.05 + q * .9 / 17) - 1.2, y + UH * .66, 2.4, UH * .26); } else { g.fillRect(x + UW * .05, y + UH * .66, UW * .9, UH * .26); g.fillStyle = c[2]; for (let q = 1; q < 5; q++) g.fillRect(x + UW * (.05 + q * .18), y + UH * .67, 1, UH * .25); } g.fillStyle = c[1]; g.fillRect(x + UW * .04, y + UH * .635, UW * .92, 3.4); g.fillStyle = c[0]; g.fillRect(x, y + UH * .92, UW, UH * .1); g.fillRect(x - UW * .03, y, UW * .06, UH);
        if (i % 4 === 1){ g.strokeStyle = c[1]; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + UW * .06, y + UH * .2); g.lineTo(x + UW * .94, y + UH * .2); g.stroke(); if (i % 8 === (nar ? 5 : 1)){ g.fillStyle = on ? '#c9bfae' : '#253155'; g.fillRect(x + UW * .84, y + UH * .2, UW * .08, UH * .34); g.fillStyle = on ? '#a7564a' : '#1b2547'; g.beginPath(); g.moveTo(x + UW * .7, y + UH * .2); g.lineTo(x + UW * .81, y + UH * .2); g.lineTo(x + UW * .81, y + UH * .5); g.lineTo(x + UW * .7, y + UH * .5); g.fill(); } } } };
    S.paint = () => {
      sky = sheet(w, SKH, D, (g) => { const r = rng(8), qw = 240, qh = round(240 * SKH / w), t = document.createElement('canvas'); t.width = qw; t.height = qh; const q = t.getContext('2d'), im = q.createImageData(qw, qh), A = nar ? 1.02 : .42, nx = -sin(A), ny = cos(A), ox = nar ? .5 : .56, oy = (nar ? .46 : .40) * SKH / w, band = (x, y) => { const a = (x - ox) * nx + (y - oy) * ny, b = (x - ox) * cos(A) + (y - oy) * sin(A); return [a + .05 * noise(b * 3.2, 4), b]; };
        for (let y = 0; y < qh; y++) for (let x = 0; x < qw; x++){ const [a, b] = band(x / qw, y / qw), wd = nar ? .17 : .115, m = exp(-a * a / (wd * wd)), n = fbm(x * .035, y * .035, 2, 5) * .5 + .5, rift = exp(-pow((a + .018 + .03 * noise(b * 5, 9)) / .028, 2)) * sm(.35, .62, fbm(x * .05, y * .05, 7, 4) * .5 + .62), fd = .30 + .70 * sm(.12, .5, y / qh), v = m * (.25 + 1.0 * n) * (1 - .85 * rift) * fd, i = (y * qw + x) * 4, core = pow(m, 2.2) * pow(n, 1.5) * (1 - rift) * fd; im.data[i] = 5 + 38 * v + 262 * core; im.data[i + 1] = 13 + 86 * v + 176 * core; im.data[i + 2] = 34 + 142 * v + 60 * core; im.data[i + 3] = 255; }
        q.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(t, 0, 0, w, SKH);
        for (let i = 0; i < w * SKH / (nar ? 30 : 34); i++){ const x = r() * w, y = r() * SKH, [a] = band(x / w, y / w), m = exp(-a * a / .016); if (r() > .2 + .8 * m) continue; const s = pow(r(), 14) * 1.7 + .34 + .26 * m * r(); g.globalAlpha = .35 + .65 * r(); g.fillStyle = r() < .14 ? '#ffdcae' : r() < .3 ? '#cfe2ff' : '#ffffff'; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); if (s > 1.45){ g.globalAlpha = .10; g.beginPath(); g.arc(x, y, s * 4, 0, TAU); g.fill(); } } g.globalAlpha = 1; });
      city = sheet(w, h, 1, (g) => { const G = g.createLinearGradient(0, 0, 0, h * .8); G.addColorStop(0, '#1c2940'); G.addColorStop(.45, '#46425a'); G.addColorStop(1, '#a0694f'); g.fillStyle = G; g.fillRect(0, 0, w, h); const r = rng(3); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 9; i++){ g.beginPath(); g.arc(r() * w, r() * h * .36, .9, 0, TAU); g.fill(); } });
      far = [0, 1].map(on => sheet(w, 120, D, (g) => { const r = rng(14); let x = -10; while (x < w){ const bw = 26 + r() * 60, bh = 14 + r() * 52; g.fillStyle = on ? '#3d3547' : '#0c1326'; g.fillRect(x, 120 - bh, bw + 1, bh); if (on) for (let a = x + 5; a < x + bw - 4; a += 8) for (let b = 126 - bh; b < 118; b += 9) if (r() < .5){ g.fillStyle = r() < .7 ? '#ffc777' : '#ffe9c0'; g.fillRect(a, b, 3.4, 3.4); } x += bw; } g.fillStyle = on ? '#4a4452' : '#121a30'; g.fillRect(w * .80, 62, 44, 58); g.fillRect(w * .80 - 4, 56, 52, 8); }));
      const ground = (g, on) => { const y = 17 + BH, r = rng(22); g.fillStyle = on ? '#2b2831' : '#080d1b'; g.fillRect(0, y, w, 120); g.fillStyle = on ? '#3d5043' : '#0d1628'; g.beginPath(); g.moveTo(0, y + 60); for (let x = -10; x < w + 20; x += 15) g.quadraticCurveTo(x + 7, y - 9 + r() * 9, x + 15, y + 9 + r() * 4); g.lineTo(w, y + 60); g.fill(); };
      lit = sheet(w, HH, D, (g) => { facade(g, 1); ground(g, 1); }); dark = sheet(w, HH, D, (g) => { facade(g, 0); ground(g, 0); /* 真っ暗でも読めるだけの、ごく弱い輪かく：屋上の線・階の線・窓のふち */ g.strokeStyle = 'rgba(150,172,226,.34)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 1); g.lineTo(w, 1); g.stroke(); g.strokeStyle = 'rgba(140,162,220,.2)'; g.lineWidth = 1; for (let i = 0; i < NC * NF; i++){ const x = ux(i) + WX, y = 17 + uy(i) + WY; g.strokeRect(x, y, WW, WH); g.beginPath(); g.moveTo(x + WW / 2, y); g.lineTo(x + WW / 2, y + WH); g.stroke(); } }); S.r1 = sheet(w, HH, D, (g) => rail(g, 1)); S.r0 = sheet(w, HH, D, (g) => rail(g, 0)); };
    /* 外へ出てくる人。[部屋, 横の位置, 大きさ, 出る時刻, もどる時刻, 灯り, 指さし] */
    const PPL = nar ? [[0, .55, 1, 6.6, 99, 0], [1, .32, 1, 5.8, 99, 0, 1], [1, .54, .72, 6, 99, 0], [1, .74, 1.04, 6.4, 99, 0], [2, .4, .95, 6.9, 11.5, 1], [3, .36, .95, 6.2, 11.3, 0], [3, .62, 1.02, 6.3, 11.3, 0], [4, .5, 1, 7.2, 99, 0], [5, .36, .95, 7.3, 11.5, 1], [6, .4, 1, 7.4, 11.6, 0], [6, .66, .92, 7.6, 11.6, 0], [7, .5, .95, 7, 11.4, 1]] : [[0, .5, 1, 6.7, 11.4, 1], [1, .34, .95, 6.2, 11.3, 0], [1, .55, 1.02, 6.3, 11.3, 0], [2, .62, 1, 7, 99, 0], [3, .34, 1, 5.7, 99, 0, 1], [3, .53, .72, 5.9, 99, 0], [3, .72, 1.05, 6.2, 99, 0], [4, .4, .95, 7.3, 11.5, 1], [5, .3, 1, 6.5, 11.5, 0], [7, .5, 1, 7.4, 11.6, 0], [8, .4, .9, 7, 11.4, 1], [9, .6, 1, 7.6, 99, 0]];
    const outOf = (i) => 2.8 + (i % NC) * .055 + floor(i / NC) * .03, inTo = (i) => 11 + ((i * 5) % 7) * .035, OFF = nar ? { 1:0, 4:13.25, 0:13.6 } : { 3:0, 2:13.15, 9:13.6 };        // もどった灯りを、自分で消す部屋
    const tn = $$('.tm b'), ps = $$('.ln p'), W0 = [[.0, 2.6], [2.95, 4.7], [5.4, 8.2], [8.7, 10.8], [11.1, 12.2], [12.5, 99]]; W0[0][0] = -1;
    S.draw = (T, dt, t) => { const g = S.g, out = sm(2.8, 3.15, T) * (1 - sm(11, 11.3, T)), adapt = sm(4, 6.8, T) * (1 - sm(11, 11.5, T)), up = sm(4.4, 6.8, T) * (1 - sm(10.9, 12.6, T) * .62), by = ROOF + LIFT * up;
      if (out < 1) g.drawImage(city, 0, 0, w, h); if (out > 0){ g.globalAlpha = out; g.fillStyle = '#04070f'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
      const star = max(out * adapt, sm(12.4, 13.9, T) * .5); if (star > 0){ g.globalAlpha = star; g.drawImage(sky, 0, -90 + 90 * up, w, SKH); g.globalAlpha = 1; }
      /* 流れ星 */
      const q = (T - 8.9) / .75; if (q > 0 && q < 1.25){ const a = nar ? [w * .93, h * .27] : [w * .50, h * .33], b = nar ? [w * .30, h * .44] : [w * .10, h * .64], u = min(1, ease.outQuad(clamp(q))), v = clamp(q * 1.1 - .28), X0 = lerp(a[0], b[0], v), Y0 = lerp(a[1], b[1], v), X1 = lerp(a[0], b[0], u), Y1 = lerp(a[1], b[1], u), G = g.createLinearGradient(X0, Y0, X1, Y1); G.addColorStop(0, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(255,250,230,1)'); g.globalAlpha = 1 - sm(.9, 1.25, q); g.strokeStyle = G; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X1, Y1); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X1, Y1, 3.2, 0, TAU); g.fill(); g.globalAlpha = 1; }
      if (out < 1) g.drawImage(far[1], 0, by - 116 + 40 * up, w, 120); if (out > 0){ g.globalAlpha = out; g.drawImage(far[0], 0, by - 116 + 40 * up, w, 120); g.globalAlpha = 1; }
      /* 団地：部屋ごとに、灯りのついた絵と、消えた絵を切りかえる */
      const ON = [], y0 = by - 14; for (let i = 0; i < NC * NF; i++){ const a = clamp((T - outOf(i)) / .07), b = clamp((T - inTo(i)) / .1); let v = 1 - a * (1 - b); if (T > 11 && OFF[i] != null) v = OFF[i] ? min(v, 1 - clamp((T - OFF[i]) / .12)) : 0; ON[i] = v; }
      g.drawImage(dark, 0, y0, w, HH); const amb = 1 - out; if (amb > 0){ g.globalAlpha = amb; g.save(); g.beginPath(); g.rect(0, y0, w, 17); g.rect(0, y0 + 17 + BH, w, 100); g.clip(); g.drawImage(lit, 0, y0, w, HH); g.restore(); g.globalAlpha = 1; }
      const cell = (im, i, a) => { if (a <= 0) return; g.globalAlpha = a; const x = max(0, ux(i)), y = 17 + uy(i), cw = min(w, ux(i) + UW) - x; if (cw > 0) g.drawImage(im, x * D, y * D, cw * D, UH * D, x, y0 + y, cw, UH); g.globalAlpha = 1; };
      for (let i = 0; i < NC * NF; i++) cell(lit, i, ON[i]);
      for (const [i, px, s, a, b, li, pt] of PPL){ const k = sm(a, a + .5, T) * (1 - sm(b, b + .4, T)); if (k <= 0) continue; const x = ux(i) + UW * px + (1 - k) * 8, fy = y0 + 17 + uy(i) + UH * .92, K = UH / 94 * 1.04 * s; g.save(); g.globalAlpha = k; if (li){ const G = g.createRadialGradient(x - 10 * K, fy - 41 * K, 1, x - 10 * K, fy - 41 * K, 50 * K); G.addColorStop(0, `rgba(255,190,100,${.6 + .08 * sin(t * 5 + i)})`); G.addColorStop(1, 'rgba(255,160,70,0)'); g.fillStyle = G; g.fillRect(x - 64, fy - 100, 110, 110); }
        /* 左上の空を見上げる人。星の光が、空の側のふちにだけ当たる */
        const m = i * 3 + round(px * 10), lt = ON[i] > .5, coat = lt ? ['#40508a', '#6a5486', '#3d6f94', '#7a6468'][m % 4] : ['#2c3c6b', '#3a3560', '#25486a', '#40415f'][m % 4], hair = lt ? '#2a1f2b' : '#1a2648', skin = lt ? '#c08a64' : li ? '#c98d5a' : '#7f93c4', rim = lt ? '#ffc27a' : li ? '#f0b673' : '#a9c1f2', pa = pt ? sm(9, 9.4, T) * (1 - sm(10.4, 11, T)) : 0;
        g.translate(x, fy); g.scale(K, K); g.lineCap = 'round'; g.lineJoin = 'round';
        const body = () => { g.beginPath(); g.moveTo(-16, 2); g.quadraticCurveTo(-18, -34, -12, -45); g.quadraticCurveTo(-6, -52, 3, -52); g.quadraticCurveTo(13, -50, 15, -40); g.quadraticCurveTo(18, -20, 17, 2); g.closePath(); };
        g.fillStyle = skin; g.save(); g.translate(1, -52); g.rotate(-.28); g.fillRect(-3.4, -7, 7, 12); g.restore(); g.fillStyle = coat; body(); g.fill(); g.strokeStyle = rim; g.lineWidth = 1.5; g.globalAlpha = k * .9; g.beginPath(); if (lt){ /* 部屋の灯りは後ろから。右のふちにも当たる */ g.moveTo(17, -6); g.quadraticCurveTo(18, -20, 15, -40); g.quadraticCurveTo(13, -49, 6, -51.5); } g.moveTo(-16, -8); g.quadraticCurveTo(-18, -34, -12, -45); g.quadraticCurveTo(-8, -50, -1, -51.5); g.stroke(); g.globalAlpha = k;
        g.save(); g.translate(-1, -65); g.rotate(-.55 + .04 * sin(t * .8 + m)); g.fillStyle = hair; if (m % 3 === 1){ g.beginPath(); g.arc(9.5, 4, 5, 0, TAU); g.fill(); } if (m % 3 === 2){ g.beginPath(); g.ellipse(6, 7, 6.5, 11, -.3, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(1.4, -1, 10, 10.6, 0, 0, TAU); g.fill(); g.fillStyle = skin; g.beginPath(); g.moveTo(-4, -8.6); g.quadraticCurveTo(-8.8, -6, -8.6, -1.6); g.lineTo(-11.2, 1.4); g.lineTo(-8.6, 2.6); g.quadraticCurveTo(-8.6, 7.4, -5.4, 9.2); g.quadraticCurveTo(0, 9.6, 2, 4); g.quadraticCurveTo(-1, 0, -.6, -5); g.closePath(); g.fill(); g.restore();
        if (pa > 0){ const ax = lerp(-16, -34, pa), ay = lerp(-26, -82, pa); g.strokeStyle = coat; g.lineWidth = 8; g.beginPath(); g.moveTo(-9, -42); g.lineTo(ax * .86, ay * .92); g.stroke(); g.strokeStyle = skin; g.lineWidth = 4.6; g.beginPath(); g.moveTo(ax * .86, ay * .92); g.lineTo(ax * 1.02, ay * 1.01); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(ax * 1.02, ay * 1.01); g.lineTo(ax * 1.2, ay * 1.09); g.stroke(); }
        if (li){ g.fillStyle = '#c99a5e'; g.fillRect(-13, -36, 5, 10); g.fillStyle = '#ffeec4'; g.beginPath(); g.ellipse(-10.5, -41, 2.2, 4.8, 0, 0, TAU); g.fill(); }
        g.restore(); }
      if (amb < 1) g.drawImage(S.r0, 0, y0, w, HH); if (amb > 0){ g.globalAlpha = amb; g.drawImage(S.r1, 0, y0, w, HH); g.globalAlpha = 1; }
      const mm = T >= 14 ? 30 : max(14, floor(track([[0, 14], [2.8, 16], [5.4, 19], [8.8, 24], [11, 28], [12.4, 29], [14, 30]], T, ease.linear) + .001)); if (S.mm !== mm){ S.mm = mm; tn[1].textContent = mm; } say(ps, T, W0, .3); };
  }) };

Object.assign(IT.teiden, {
  desc:'団地の夜。窓の1つ1つに、ちがう暮らしの灯りがついています。20時16分、左の部屋から順に灯りが消え、画面には建物の輪かくだけが残ります（ここが変わり目）。目がなれるのと同じように、少しずつ天の川が見えはじめ、団地が下へしずんで、画面が空を見上げます。人がベランダに出てきて、流れ星を指さします。12分後に灯りはもどりますが、1部屋だけは暗いまま、その人たちはまだ空を見ています。やがて、となりと下の部屋も灯りを消します。防災の案内、夜の催し、町の取り組みの紹介など、「なくなって、はじめて見えた物」を伝えるページに向きます。',
  recipe:[['画面の割合', '屋上の線は上から42%。停電すると74%まで下がり、空が画面の約4分の3になる'], ['文字の比', '時刻128px（等幅の細い数字）、文22px。およそ 6：1（スマホは76pxと15px）'], ['灯りの消え方', '左の列から0.055秒おき、1部屋0.07秒。0.4秒で全部が消える。もどる時は、ばらばらに0.035秒おき'], ['暗さになれる', '消えてから1.2秒は、屋上と窓のふちだけがかすかに見える暗さで待ち、2.8秒かけて星を明るくする（4〜6.8秒）'], ['見上げる動き', '4.4〜6.8秒。団地が172px下がる間に、空は90pxだけ動き、遠くに見える'], ['終わり', '11秒に灯りがもどる。12.4秒から、うすい星空を残す。13.15秒と13.6秒に、2部屋が自分で灯りを消す'], ['スクロールに割り当てる時', '14秒ぶんを、画面6枚の長さに。暗いまま待つ所にも、送る長さを0.5枚ぶん残す'], ['色', '夜 #04070f、窓 #ffd98a、文字 #fff3d9、星の光が当たった人 #7f93c4']],
  reduce:'天の川が見えた20時22分の1枚で止めます。つまみを動かすと、その時刻の画面へ変わります。',
  prompt:`団地の「停電の12分間」を、進めると時刻が進む1画面の話にしてください。灯りが全部消えたあとに、星空が見えてくるのが見せ場です。

・組み方：正面から見た団地を、画面の下の約6割に、左右のはしまで置く（3階建て×6部屋）。1部屋ごとに、窓の中を変える：閉めたカーテン、食卓とつり下げの灯り、テレビの青い光、本棚、植木と猫、机で読む人。2部屋は留守で、はじめから暗い。
・上の空の左に、時刻「20:14」を等幅の細い数字で128px。右に22pxの短い文と、時刻のつまみ（input type="range"）。
・色：夜 #04070f、窓の黄 #ffd98a、文字 #fff3d9、暗い所の人は青 #7f93c4。
・話の順番（全部で14秒。自動でゆっくり進み、触れたら自動をやめる）：
  20:14 いつもの夜。空は町の灯りで赤茶色ににごり、星は数個だけ。
  20:16 左の列から0.055秒おきに灯りが消える。遠くの町も空のにごりも消えて、残るのは、屋上の線と窓のふちのかすかな線だけ。文は「ぷつん。」だけ。1.2秒、何も起こさずに待つ。
  20:19 目がなれるように、2.8秒かけて天の川を明るくする。同時に団地を172px下げ、空を画面の約4分の3まで広げる（空は90pxだけ動かして、遠くに見せる）。人が1人ずつベランダに出てきて、横顔で空を見上げる。3人はろうそくを持つ。
  20:24 流れ星が1つ。まん中の部屋の親が、腕をのばして指さす。
  20:28 灯りがもどり、団地が半分もどる。空はまたにごる。
  20:29 まん中の1部屋だけは暗いまま。家族はまだ外にいる。つづけて、となりと下の部屋も灯りを消し、うすい星空が残る。
・天の川：ななめの帯。むらのある雲のようなノイズで作り、中心は生成り、外は青。まん中に暗いすじを1本。文字の後ろは暗くする。星は約1万個までの細かい点で、毎コマ描かずに、先に1枚の絵にしておく。
・灯りは1度だけ消え、1度だけもどる。点滅させない。
・スマホ：3部屋×6階（部屋の数は同じ18）。時刻76pxと文を上に、つまみはいちばん下の暗い帯の中に置く。
・動きを減らす設定では、天の川が見えた1枚を出す。
・入れない物：紫のグラデーション、光る線のアイコン、部屋ごとの説明の吹き出し。`,
  code:`// 灯りのついた絵と消えた絵を2枚用意し、部屋ごとに切りかえる
rooms.forEach((r, i) => {
  const off = clamp((T - (2.8 + col(i) * .055 + row(i) * .03)) / .07);
  const back = clamp((T - (11 + (i * 5 % 7) * .035)) / .1);
  const on = r.staysDark && T > 11 ? 0 : 1 - off * (1 - back);
  drawCell(darkSheet, i, 1);
  drawCell(litSheet, i, on);
});
const up = smooth(4.4, 6.8, T);              // 見上げる
drawSky(-90 + 90 * up, smooth(4, 6.8, T));   // 空は少しだけ動く
drawBuilding(226 + 172 * up);                // 近くの団地は大きく動く` });
NOTE.teiden = { verify:'団地・停電・人物は架空です。天の川は絵として作った物で、実際の星の位置ではありません。町なかで停電しても、天気や月の明るさによっては、天の川は見えません。' };

/* ---------- ボールのまんが ---------- 下がきの1ページに、赤いボールが通ったコマから墨が入る */
IT.manga = { name:'1ページのまんが：赤いボールが6コマを転がり、1コマ目へ帰ってくる', en:'One Ball, Six Panels', h:540, wide:true, tags:['まんが', 'コマ割り', '網点', '輪になる話'],
  init:(el) => story(el, 'manga', { end:14, poster:14, names:[[0, '1コマ目、男の子がける'], [1.3, '2コマ目、屋根の上をこえる'], [2.7, '3コマ目、石段をはねて下りる'], [5.6, '4コマ目、犬が追いかける'], [6.9, '5コマ目、ベンチの足もとで止まる'], [9.6, '6コマ目、おじいさんがけり返す'], [12.2, '1コマ目に、ボールが帰る']], fonts:[['900 40px "Noto Sans JP"', 'ドカッヒューンタゴロワズ！ころ…おお']] }, `
    <h3 class="mx-u-story-sr">1ページのまんが「ころがる」</h3>
    <div class="bar"><p class="ti">ころがる。</p><p class="no"><b>1</b>／6コマ</p><button type="button" class="nx">つぎのコマ</button><button type="button" class="pv">まえ</button></div>`, (S) => {
    const { w, h, dpr:D, nar, $ } = S, INK = '#171615', RED = '#ea3a1e', PAP = '#fcfbf6', B = nar ? 78 : 48, H = h - B, G = nar ? 17 : 24, m = nar ? 8 : 13;
    /* コマの形。右から左、上から下へ読む。パソコンでは、段のさかいを左から右へ下げて、ボールの坂にする */
    const ys = (x) => lerp(nar ? .515 * H : .455 * H, nar ? .55 * H : .555 * H, x / w), poly = nar ? (() => { const a = H * .252, y2 = H * .765, X = w * .47, Z = w * .5; return [[[m, m], [w - m, m], [w - m, a], [m, a + 6]], [[X + 7, a + 9], [w - m, a + 6], [w - m, ys(w) - G / 2], [X - 1, ys(X) - G / 2]], [[m, a + 12], [X - 1, a + 9.5], [X - 9, ys(X) - G / 2], [m, ys(0) - G / 2]], [[Z + 9, ys(Z) + G / 2], [w - m, ys(w) + G / 2], [w - m, y2 - 3], [Z + 3, y2]], [[m, ys(0) + G / 2], [Z + 1, ys(Z) + G / 2], [Z - 5, y2], [m, y2 + 3]], [[m, y2 + 9], [w - m, y2 + 3], [w - m, H - 2], [m, H - 2]]]; })()
      : [[[w * .632, m], [w - m, m], [w - m, ys(w) - G / 2], [w * .617, ys(w * .62) - G / 2]], [[w * .335, m], [w * .621, m], [w * .606, ys(w * .61) - G / 2], [w * .285, ys(w * .29) - G / 2]], [[m, m], [w * .323, m], [w * .273, ys(w * .28) - G / 2], [m, ys(0) - G / 2]], [[w * .735, ys(w * .735) + G / 2], [w - m, ys(w) + G / 2], [w - m, H - 2], [w * .70, H - 2]], [[w * .372, ys(w * .37) + G / 2], [w * .723, ys(w * .72) + G / 2], [w * .688, H - 2], [w * .35, H - 2]], [[m, ys(0) + G / 2], [w * .36, ys(w * .36) + G / 2], [w * .338, H - 2], [m, H - 2]]];
    const PN = poly.map((p, i) => { const x0 = min(...p.map(q => q[0])), x1 = max(...p.map(q => q[0])), y0 = min(...p.map(q => q[1])), y1 = max(...p.map(q => q[1])), W = x1 - x0, HH = y1 - y0, k = nar && (i === 0 || i === 5) ? max(W / 470, HH / 232) : max(W / 320, HH / 240), fy = [.62, .42, .5, .72, .74, .5][i], ox = (W - 320 * k) / 2, oy = (HH - 240 * k) * fy; return { p, x0, y0, W, HH, k, at:(x, y) => [x0 + ox + x * k, y0 + oy + y * k], ox, oy }; });
    const shape = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
    /* 絵の道具。pen：下がき（水色の線だけ）か、墨 */
    const tools = (g, pen, vr = [-999, 999]) => { const I = pen ? '#a3cbe8' : INK, BL = pen ? '#e3f0f9' : INK, W = pen ? '#fdfdfc' : '#fff', tone = (d, r, c = INK) => { if (pen) return 'rgba(0,0,0,0)'; const t = document.createElement('canvas'); t.width = t.height = round(d * 4); const q = t.getContext('2d'); q.fillStyle = c; for (const [x, y] of [[.25, .25], [.75, .75]]){ q.beginPath(); q.arc(x * t.width, y * t.width, r * 4, 0, TAU); q.fill(); } const pt = g.createPattern(t, 'repeat'); pt.setTransform(new DOMMatrix().scale(.25)); return pt; };
      const path = (p, close, sm0) => { g.beginPath(); if (sm0) curve(g, p, close); else p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); };
      const sh = (p, fill = W, lw = 2.6, sm0 = true, close = true) => { path(p, close, sm0); if (fill){ g.fillStyle = fill; g.fill(); } if (lw){ g.strokeStyle = I; g.lineWidth = lw; g.stroke(); } };
      const ln = (p, lw = 2, sm0 = true, c = I) => { path(p, false, sm0); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); };
      const fig = (parts, o = 2.6) => { for (const pass of [0, 1]) for (const [p, wd, c] of parts){ path(p, false, true); g.lineWidth = pass ? wd : wd + o * 2; g.strokeStyle = pass ? (c || W) : I; g.stroke(); } };   // うで・足：先に太い墨、上から中の色。重なっても、外の輪かくが1本につながる
      const dot = (x, y, r, c = I) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
      const fx = (s, x, y, z, a = 0, fill = BL, edge = W, sk = -.18) => { g.save(); g.font = `900 ${z}px ${GO}`; const hw = g.measureText(s).width / 2 + z * .16 + 12; x = clamp(x, min(160, vr[0] + hw), max(160, vr[1] - hw)); g.translate(x, y); g.rotate(a); g.transform(1, 0, sk, 1, 0, 0); g.font = `900 ${z}px ${GO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (!pen || fill === BL){ g.strokeStyle = edge; g.lineWidth = z * .2; g.strokeText(s, 0, 0); } if (pen){ g.strokeStyle = I; g.lineWidth = 1.6; g.strokeText(s, 0, 0); } else { g.fillStyle = fill; g.fillText(s, 0, 0); } g.restore(); };
      const rays = (cx, cy, n, r0, c = I, seed = 5) => { const r = rng(seed); g.fillStyle = c; for (let i = 0; i < n; i++){ const a = (i + r() * .7) / n * TAU, l = r0 * (1 + r() * .8), q = .008 + r() * .016; g.beginPath(); g.moveTo(cx + cos(a) * l, cy + sin(a) * l * .8); g.lineTo(cx + cos(a - q) * 500, cy + sin(a - q) * 500); g.lineTo(cx + cos(a + q) * 500, cy + sin(a + q) * 500); g.fill(); } };
      g.lineCap = g.lineJoin = 'round'; return { g, pen, I, BL, W, tone, sh, ln, fig, dot, fx, rays }; };
    const kid = (t, pose) => { const { g, sh, ln, fig, dot, BL, W, I } = t;
      const P = [ { L1:[[176, 150], [186, 178], [180, 208]], L2:[[180, 150], [206, 158], [226, 178]], T:[[178, 148], [182, 104]], A1:[[184, 104], [160, 116], [138, 104]], A2:[[188, 104], [214, 96], [232, 78]], hd:[176, 66], f2:[232, 186, 1.1], f1:[172, 210, 0], mo:0 },
        { L1:[[178, 146], [190, 176], [184, 208]], L2:[[172, 146], [138, 146], [104, 124]], T:[[178, 144], [194, 98]], A1:[[190, 100], [164, 88], [140, 98]], A2:[[198, 100], [226, 96], [246, 72]], hd:[196, 62], f2:[95, 114, -.9], f1:[175, 210, 0], mo:1 },
        { L1:[[164, 158], [140, 172], [128, 196]], L2:[[178, 158], [204, 170], [216, 192]], T:[[171, 156], [172, 116]], A1:[[160, 118], [134, 96], [146, 52]], A2:[[184, 118], [212, 96], [200, 52]], hd:[173, 84], f2:[212, 198, .5], f1:[122, 202, -.2], mo:2 } ][pose];
      const shoe = (x, y, a, s = 1) => { g.save(); g.translate(x, y); g.rotate(a); sh([[-15, 2], [-10, -8], [4, -9], [10, -4], [10, 5], [-13, 5]], W, 2.4); g.fillStyle = BL; g.fillRect(-14, 2, 24, 3.4); g.restore(); };
      fig([[P.A2, 11]]); dot(...P.A2[2], 7.4, I); dot(...P.A2[2], 5.2, W);
      fig([[P.L2, 13], [P.L1, 13]]); shoe(...P.f1); shoe(...P.f2);
      fig([[[P.L1[0], [lerp(P.L1[0][0], P.L1[1][0], .62), lerp(P.L1[0][1], P.L1[1][1], .62)]], 21, BL], [[P.L2[0], [lerp(P.L2[0][0], P.L2[1][0], .62), lerp(P.L2[0][1], P.L2[1][1], .62)]], 21, BL]]);
      fig([[P.T, 34, W]]); g.save(); g.fillStyle = BL; const [a, b] = P.T, mx = lerp(a[0], b[0], .5), my = lerp(a[1], b[1], .5); g.translate(mx, my); g.rotate(atan2(b[1] - a[1], b[0] - a[0]) + PI / 2); g.fillRect(-17, -8, 34, 5.5); g.fillRect(-17, 2, 34, 5.5); g.restore();
      fig([[P.A1, 11]]); dot(...P.A1[2], 7.4, I); dot(...P.A1[2], 5.2, W); fig([[[P.A1[0], [lerp(P.A1[0][0], P.A1[1][0], .6), lerp(P.A1[0][1], P.A1[1][1], .6)]], 14, W]]);
      const [x, y] = P.hd; g.save(); g.translate(x, y); g.rotate([.06, -.12, 0][pose]); sh([[-27, 4], [-24, -20], [0, -30], [24, -20], [28, 4], [16, 25], [-6, 28], [-22, 20]], W); sh([[27, 8], [31, 2], [34, 9], [29, 15]], W, 2.2);
      sh([[-28, -8], [-32, -22], [-20, -26], [-18, -38], [-5, -31], [6, -41], [12, -30], [27, -32], [25, -19], [35, -12], [27, 2], [20, -6], [12, -12], [4, -7], [-4, -15], [-12, -8], [-20, -13]], BL, 1.5, false);
      if (P.mo === 2){ for (const s of [-13, 9]){ dot(s, 1, 6.4, I); dot(s, 1, 4.2, W); dot(s, 1, 2, I); } g.fillStyle = BL; g.beginPath(); g.ellipse(-2, 16, 5, 7, 0, 0, TAU); g.fill(); } else { dot(-16, 0, 3.1, I); dot(4, 0, 3.1, I); ln([[-22, -9], [-12, -8]], 2.6); ln([[0, -8], [10, -10]], 2.6); if (P.mo){ g.fillStyle = BL; g.beginPath(); g.moveTo(-18, 9); g.quadraticCurveTo(-8, 8, 4, 10); g.quadraticCurveTo(-2, 25, -10, 23); g.quadraticCurveTo(-18, 20, -18, 9); g.fill(); } else ln([[-14, 14], [-8, 16], [0, 13]], 2.4); } g.restore(); };
    /* 黒いコマの人物は、白いふちを1周つけて、背景から切りはなす */
    const old = (t, pose) => { if (pose < 2 || t.pen) return old0(t, pose); const c = sheet(320, 250, 4, (g) => old0(tools(g, false), pose)), w2 = sheet(320, 250, 4, (g) => { g.drawImage(c, 0, 0, 320, 250); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, 320, 250); }); for (let i = 0; i < 20; i++) t.g.drawImage(w2, cos(i / 20 * TAU) * 4, sin(i / 20 * TAU) * 4, 320, 250); t.g.drawImage(c, 0, 0, 320, 250); };
    const old0 = (t, pose) => { const { g, sh, ln, fig, dot, BL, W, I, tone } = t;
      const shoe = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); sh([[15, 2], [10, -7], [-3, -9], [-9, -4], [-9, 5], [13, 5]], BL, 2.2); g.restore(); };
      const head = (x, y, a, eye) => { g.save(); g.translate(x, y); g.rotate(a); sh([[22, 0], [18, -19], [0, -25], [-18, -19], [-22, 0], [-14, 19], [4, 22], [18, 14]], W); sh([[22, 1], [30, 6], [24, 11], [19, 9]], W, 2.2); sh([[-22, -4], [-29, -2], [-28, 12], [-18, 16], [-11, 6], [-13, -6]], W, 2.2); sh([[-8, 0], [-13, -3], [-14, 5], [-9, 7]], W, 2);
        sh([[8, 12], [18, 10], [27, 15], [19, 18], [8, 19]], W, 2.2); if (eye === 1){ ln([[4, -8], [19, -3]], 4.4); dot(14, 1.5, 2.7, I); } else if (eye === 2){ ln([[6, -6], [18, -7]], 3); ln([[9, 2], [16, 3]], 2.4); } else { ln([[6, -8], [18, -7]], 3); dot(14, 0, 2.4, I); } g.restore(); };
      const cap = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); sh([[-23, 3], [-20, -12], [0, -17], [20, -10], [22, 2], [0, 5]], BL, 2); sh([[14, -2], [32, 1], [30, 6], [12, 5]], BL, 2); g.restore(); };
      const cane = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); fig([[[[0, 78], [0, 2], [-3, -9], [-13, -10], [-16, -2]], 4, W]], 2.2); g.restore(); };
      if (pose < 2){ fig([[[[118, 152], [150, 150], [160, 154]], 19, BL], [[[160, 154], [162, 180], [160, 202]], 15, BL]]); shoe(164, 208, 0); fig([[[[118, 150], [111, 122], [114, 98]], 37, W]]); g.save(); g.fillStyle = tone(5, .9); g.beginPath(); g.moveTo(98, 156); g.quadraticCurveTo(90, 118, 104, 88); g.lineTo(122, 86); g.quadraticCurveTo(134, 120, 134, 156); g.fill(); g.restore(); cane(178, 130, 0); fig([[[[118, 102], [130, 128], [172, 130]], 12, W]]); dot(174, 130, 7.6, I); dot(174, 130, 5.3, W); if (pose){ head(126, 68, .5, 0); cap(136, 50, .42); } else { head(120, 64, .02, 2); cap(121, 46, -.06); } }
      else if (pose === 2){ fig([[[[150, 142], [122, 160], [96, 150]], 17, BL], [[[152, 142], [166, 176], [158, 206]], 17, BL]]); shoe(88, 144, -1.9); shoe(163, 210, 0); fig([[[[152, 144], [148, 118], [156, 92]], 35, W]]); g.save(); g.fillStyle = tone(5, .9); g.beginPath(); g.moveTo(133, 150); g.quadraticCurveTo(128, 116, 142, 82); g.lineTo(166, 84); g.quadraticCurveTo(168, 120, 170, 152); g.fill(); g.restore(); fig([[[[160, 96], [188, 110], [206, 96]], 12, W]]); dot(207, 95, 5.4, W); fig([[[[146, 96], [120, 102], [100, 88]], 12, W]]); cane(96, 86, -.9); head(168, 62, .16, 1); cap(172, 44, .1); }
      else { fig([[[[122, 100], [148, 88], [164, 66]], 12, W]]); dot(165, 64, 7.4, I); dot(165, 64, 5.2, W); fig([[[[140, 146], [186, 122], [232, 86]], 18, BL], [[[134, 146], [124, 178], [136, 206]], 18, BL]]); shoe(240, 76, -.95); shoe(143, 210, 0); fig([[[[136, 146], [124, 120], [116, 94]], 36, W]]); g.save(); g.fillStyle = tone(5, .9); g.beginPath(); g.moveTo(118, 152); g.quadraticCurveTo(102, 118, 98, 90); g.lineTo(126, 80); g.quadraticCurveTo(142, 112, 156, 146); g.fill(); g.restore(); fig([[[[110, 98], [80, 112], [56, 96]], 12, W]]); dot(55, 95, 7.4, I); dot(55, 95, 5.2, W); head(112, 60, -.22, 1); cap(150, 24, .7); cane(50, 34, -1.1); } };
    const ART = {
      a0(t){ bg1(t); kid(t, 0); }, a1(t){ bg1(t); t.rays(100, 130, 44, 104, t.pen ? 'rgba(0,0,0,0)' : INK, 4); kid(t, 1); t.fx('ドカッ', 78, 174, 38, -.1); }, a2(t){ bg1(t); if (!t.pen) t.rays(172, 100, 60, 116, INK, 9); kid(t, 2); t.fx('おおっ', 84, 128, 36, -.1); },
      b(t){ const { g, sh, ln, fx, tone, BL, W, I, dot } = t; g.fillStyle = tone(6, 1.15); g.fillRect(-60, -80, 440, 210); g.fillStyle = t.pen ? 'rgba(0,0,0,0)' : W; g.beginPath(); for (const [x, y, r] of [[70, 74, 24], [98, 60, 30], [130, 74, 24], [252, 40, 18], [272, 32, 22], [294, 42, 16]]){ g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); g.fillRect(48, 74, 104, 24); g.fillRect(238, 42, 70, 16);
        const roof = (x, y, wd, hh, k) => { sh([[x + 14, y + hh], [x + wd - 14, y + hh], [x + wd - 14, 330], [x + 14, 330]], W, 2.6, false); sh([[x - 6, y + hh + 4], [x + wd * .18, y], [x + wd * .82, y], [x + wd + 6, y + hh + 4]], k ? BL : W, 2.6, false); g.save(); g.beginPath(); g.moveTo(x - 6, y + hh + 4); g.lineTo(x + wd * .18, y); g.lineTo(x + wd * .82, y); g.lineTo(x + wd + 6, y + hh + 4); g.clip(); g.strokeStyle = k && !t.pen ? '#fff' : I; g.lineWidth = 1.1; g.beginPath(); for (let i = 0; i <= 14; i++){ const u = i / 14; g.moveTo(x + lerp(wd * .18, wd * .82, u), y); g.lineTo(x + lerp(-6, wd + 6, u), y + hh + 4); } for (let j = 1; j < 4; j++){ g.moveTo(x - 10, y + j * hh / 4); g.lineTo(x + wd + 10, y + j * hh / 4); } g.stroke(); g.restore(); };
        roof(196, 128, 150, 40, 1); roof(84, 146, 128, 38, 0); roof(-40, 136, 132, 44, 1); g.fillStyle = BL; for (const [x, y] of [[232, 188], [270, 188], [128, 200], [24, 196]]) g.fillRect(x, y, 22, 26); ln([[184, 250], [184, 62]], 5, false); ln([[166, 78], [202, 78]], 4, false); ln([[-60, 96], [60, 104], [184, 78], [300, 96], [380, 88]], 1.4);
        g.fillStyle = BL; g.beginPath(); g.ellipse(146, 136, 14, 9, 0, 0, TAU); g.fill(); dot(134, 128, 6.6, BL); g.beginPath(); g.moveTo(128, 127); g.lineTo(128, 117); g.lineTo(134, 122); g.lineTo(140, 117); g.lineTo(140, 127); g.fill(); ln([[158, 140], [168, 134], [166, 124]], 4); fx('ヒュー', nar ? 246 : 236, 104, nar ? 22 : 26, -.08); },
      c(t){ const { g, sh, ln, fx, tone, BL, W } = t; g.fillStyle = tone(5, .7); g.fillRect(-60, 96, 440, 40); ln([[-60, 96], [380, 96]], 2, false); for (let i = 0; i < 6; i++) ln([[-10 + i * 30, 106 + i % 3 * 8], [6 + i * 30, 106 + i % 3 * 8]], 1.6, false); sh([[30, 96], [44, 84], [66, 80], [90, 86], [104, 96]], BL, 2);
        const p = [[380, 74]]; for (let i = 0; i < 9; i++){ const x = 290 - i * 38, y = 74 + i * 24; p.push([x, y], [x, y + 24]); } p.push([-60, 296], [380, 330]); sh(p, W, 3.2, false); g.save(); g.clip(); g.fillStyle = tone(5, 1); for (let i = 0; i < 9; i++) g.fillRect(290 - i * 38, 74 + i * 24, 9, 24); g.restore(); for (let i = 0; i < 14; i++) ln([[312 - i * 27, 116 + i * 17], [330 - i * 27, 116 + i * 17]], 1.4, false);
        ln([[330, 10], [-30, 238]], 0); ln([[352, -6], [322, 14], [-40, 244]], 4.6, false); for (let i = 0; i < 6; i++) ln([[318 - i * 60, 18 + i * 38], [318 - i * 60, 62 + i * 38]], 3, false); fx('タン', 232, 32, 34, -.12); fx('タン', 148, 78, 30, .06); fx('タン', 84, 136, 26, -.1); },
      d(t){ const { g, sh, ln, fig, dot, fx, tone, BL, W, I } = t; ln([[-60, 210], [380, 210]], 3, false); g.fillStyle = tone(5, 1); g.fillRect(-60, 211, 440, 60); const r = rng(6); if (!t.pen) for (let i = 0; i < 26; i++){ const y = 12 + r() * 190, x = 150 + r() * 120; ln([[x, y], [x + 70 + r() * 150, y + 2]], .8 + r() * 1.8, false); }
        fig([[[[214, 146], [250, 160], [276, 188]], 11], [[[132, 150], [104, 172], [76, 182]], 11]]); fig([[[[232, 126], [262, 108], [274, 84]], 9]]); fig([[[[216, 140], [166, 142], [138, 134]], 46]]); fig([[[[210, 150], [236, 172], [268, 202]], 12], [[[138, 156], [118, 180], [92, 198]], 12]]); g.fillStyle = BL; g.beginPath(); g.ellipse(192, 126, 24, 13, .1, 0, TAU); g.fill();
        sh([[104, 72], [130, 66], [150, 82], [152, 108], [136, 124], [110, 122], [86, 116], [70, 106], [74, 96], [94, 92]], W, 2.8); sh([[132, 70], [152, 60], [172, 84], [166, 106], [150, 100], [142, 84]], BL, 2); g.fillStyle = BL; g.beginPath(); g.ellipse(72, 100, 7, 5.6, 0, 0, TAU); g.fill(); dot(108, 90, 3.6, I); sh([[82, 114], [104, 120], [100, 134], [88, 144], [78, 134]], BL, 1.6); sh([[84, 126], [94, 124], [94, 140], [84, 146], [78, 138]], W, 1.8); fx('ワン！', 98, 34, 34, -.1); for (const [x, y, q] of [[292, 200, 12], [308, 192, 9], [282, 208, 8]]) sh([[x - q, y], [x, y - q], [x + q, y], [x, y + q * .7]], W, 2); },
      e0(t){ bg5(t); old(t, 0); }, e1(t){ bg5(t); old(t, 1); t.fx('…おや', 224, 74, 28, 0, t.BL, t.W, 0); },
      f0(t){ const { g, BL } = t; g.fillStyle = BL; g.fillRect(-240, -90, 840, 420); if (!t.pen) t.rays(150, 110, 70, 120, '#fff', 12); g.fillStyle = t.W; g.fillRect(-240, 212, 840, 120); old(t, 2); },
      f1(t){ const { g, BL } = t; g.fillStyle = BL; g.fillRect(-240, -90, 840, 420); if (!t.pen) t.rays(236, 78, 90, 74, '#fff', 21); g.fillStyle = t.W; g.fillRect(-240, 212, 840, 120); t.fx('ドン！', 226, 168, 56, -.1, t.pen ? t.BL : '#fff', t.pen ? t.W : INK); old(t, 3); } };
    function bg1(t){ const { g, ln, tone, sh } = t; ln([[-200, 210], [560, 210]], 3, false); g.fillStyle = tone(5, .8); g.fillRect(-200, 211, 760, 60); }
    function bg5(t){ const { g, ln, sh, tone, BL, W } = t; ln([[-60, 212], [380, 212]], 3, false); sh([[40, 150], [146, 150], [146, 159], [40, 159]], W, 2.6, false); sh([[40, 104], [48, 104], [48, 150], [40, 150]], W, 2.4, false); for (const y of [108, 124, 138]) sh([[24, y], [92, y], [92, y + 9], [24, y + 9]], W, 2.2, false); ln([[52, 159], [52, 212]], 4, false); ln([[134, 159], [134, 212]], 4, false); g.fillStyle = tone(6, 1); g.beginPath(); g.ellipse(110, 217, 92, 7, 0, 0, TAU); g.fill(); for (const [x, y, a] of [[262, 206, .3], [290, 220, 1], [30, 224, 2]]){ g.save(); g.translate(x, y); g.rotate(a); sh([[-8, 0], [0, -4], [8, 0], [0, 4]], BL, 1); g.restore(); } }
    const SET = [['a0', 'a1', 'a2'], ['b'], ['c'], ['d'], ['e0', 'e1'], ['f0', 'f1']]; let IM, page;
    S.paint = () => { IM = SET.map((ks, i) => { const q = PN[i], mk = (k, pen) => sheet(q.W + 8, q.HH + 8, D, (g) => { g.translate(4 - q.x0, 4 - q.y0); g.save(); shape(g, q.p); g.fillStyle = '#fff'; g.fill(); g.clip(); g.translate(q.x0 + q.ox, q.y0 + q.oy); g.scale(q.k, q.k); ART[k](tools(g, pen, [-q.ox / q.k, (q.W - q.ox) / q.k])); g.restore(); shape(g, q.p); g.lineJoin = 'miter'; g.strokeStyle = pen ? '#a3cbe8' : INK; g.lineWidth = pen ? 1.6 : 3.4; g.stroke(); }); return { pen:mk(ks[i === 0 ? 1 : ks.length - 1], true), ink:ks.map(k => mk(k, false)) }; });
      page = sheet(w, h, D, (g) => { g.fillStyle = PAP; g.fillRect(0, 0, w, h); grain(g, w * D, h * D, .035, 4); }); };
    /* ボールの道：[時刻, x, y, 大きさ]。コマの中の点は、そのコマの絵の座標から出す */
    const at = (i, t, x, y, r) => { const [a, b] = PN[i].at(x, y); return [t, a, b, r * PN[i].k]; }, slope = (t, x, r = G / 2 - 1.5) => [t, x, ys(x) + G / 2 - r + 1, r], RL = nar ? [.06, .94] : [.02, .975];
    const KEY = [at(0, .8, 88, 98, 15), at(0, 1.3, nar ? -10 : -20, 20, 15), at(1, 1.75, 262, 56, 13), at(1, 2.35, 60, 60, 12), at(2, 2.85, 330, 34, 12), at(2, 3.2, 272, 62, 12), at(2, 3.45, 232, 34, 12), at(2, 3.7, 196, 110, 12), at(2, 3.95, 150, 74, 12), at(2, 4.2, 116, 156, 12), slope(4.6, w * RL[0]), slope(5.7, w * RL[1]), at(3, 6.12, 60, 192, 14), at(3, 6.75, 34, 192, 14), at(4, 7.1, 322, 199, 12), at(4, 8.3, 200, 199, 12), at(4, 9.6, 200, 199, 12)];
    const LEG = (T) => { let i = 1; while (i < KEY.length - 1 && T > KEY[i][0]) i++; const a = KEY[i - 1], b = KEY[i], u = clamp((T - a[0]) / (b[0] - a[0])), e = i === 15 ? ease.outQuad(u) : i === 11 ? u * (.55 + .45 * u) : u; let x = lerp(a[1], b[1], e), y = lerp(a[2], b[2], e); if (i >= 5 && i <= 9){ const up = b[2] < a[2]; y = lerp(a[2], b[2], up ? ease.outQuad(u) : ease.inQuad(u)); } if (i === 3) y -= sin(u * PI) * 26 * PN[1].k * .8; return [x, y, lerp(a[3], b[3], u)]; };
    const KF = PN[5].at(256, 64), CA = PN[0].at(173, 40), HI = nar ? [w * .93, H * .42] : [w * .40, -H * .13], ARC = (u) => { const v = 1 - u; return [v * v * KF[0] + 2 * u * v * HI[0] + u * u * CA[0], v * v * KF[1] + 2 * u * v * HI[1] + u * u * CA[1], lerp(17 * PN[5].k, 17 * PN[0].k, u)]; };
    const INKAT = [-1, 1.3, 2.62, 5.75, 6.85, 9.6], ball = (g, x, y, r, a) => { g.save(); g.translate(x, y); g.fillStyle = RED; g.strokeStyle = INK; g.lineWidth = max(1.6, r * .17); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.save(); g.clip(); g.rotate(a); g.strokeStyle = 'rgba(80,0,0,.55)'; g.lineWidth = max(1, r * .12); g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, r * .5, r, 0); g.moveTo(0, -r); g.quadraticCurveTo(-r * .5, 0, 0, r); g.stroke(); g.restore(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-r * .36, -r * .42, r * .24, r * .14, -.7, 0, TAU); g.fill(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.restore(); };
    const NX = [0, 2, 3.5, 6.3, 9.2, 10.6, 14], no = $('.no b'), nx = $('.nx'), pv = $('.pv'), cur = () => { let i = 0; NX.forEach((t, j) => { if (S.T >= t - .05) i = j; }); return i; };
    nx.onclick = () => { const i = cur(); S.jump(i >= 6 ? 0 : NX[i + 1]); }; pv.onclick = () => { const i = cur(); S.jump(NX[max(0, S.T > NX[i] + .3 ? i : i - 1)]); };
    S.draw = (T, dt, t) => { const g = S.g; g.drawImage(page, 0, 0, w, h); const fly = clamp((T - 10.45) / 1.75);
      PN.forEach((q, i) => { const im = IM[i], k = i === 0 ? (T < .72 ? 0 : T < 12.2 ? 1 : 2) : i === 4 ? (T > 8.6 ? 1 : 0) : i === 5 ? (T > 10.42 ? 1 : 0) : 0, u = clamp((T - INKAT[i]) / .55), put = (c) => g.drawImage(c, q.x0 - 4, q.y0 - 4, q.W + 8, q.HH + 8), shk = (i === 0 && T > .72 && T < .95) || (i === 5 && T > 10.42 && T < 10.7) ? 2.5 * sin(T * 90) * (1 - ((T - (i ? 10.42 : .72)) / .28)) : 0;
        if (u < 1) put(im.pen); if (u > 0){ g.save(); if (u < 1){ const c = i === 5 ? [q.x0 + q.W, q.y0] : [q.x0 + q.W, q.y0 + q.HH * .4]; g.beginPath(); g.arc(c[0], c[1], hypot(q.W, q.HH) * 1.15 * u, 0, TAU); g.clip(); } g.translate(shk, 0); put(im.ink[k]); g.restore(); } });
      /* 帰り道：コマの線をまたいで、赤い弧が残る */
      if (fly > 0){ const n = 46, e = ease.outQuad(fly) * .35 + fly * .65; g.fillStyle = RED; const L = [], R = []; for (let i = 0; i <= n; i++){ const u = e * i / n, a = ARC(u), b = ARC(u + .004), l = hypot(b[0] - a[0], b[1] - a[1]) || 1, wd = a[2] * (.12 + .82 * pow(i / n, 1.4)); L.push([a[0] - (b[1] - a[1]) / l * wd, a[1] + (b[0] - a[0]) / l * wd]); R.unshift([a[0] + (b[1] - a[1]) / l * wd, a[1] - (b[0] - a[0]) / l * wd]); } const arc = new Path2D(); [...L, ...R].forEach(([x, y], i) => i ? arc.lineTo(x, y) : arc.moveTo(x, y)); g.save(); g.globalCompositeOperation = 'multiply'; g.fill(arc); g.restore(); g.save(); shape(g, PN[5].p); g.clip(); g.fill(arc); g.restore(); const [x, y, r] = ARC(e); if (fly < 1) ball(g, x, y, r, T * 9); else ball(g, CA[0], CA[1], 17 * PN[0].k, .4); }
      else if (T < .8){ const [x, y] = PN[0].at(lerp(110, 110, T), 196); ball(g, x, y, 15 * PN[0].k, 0); }
      else { const [x, y, r] = LEG(T), hide = T > 9.6; if (!hide){ if (T < 1.3 || (T > 1.3 && T < 2.8)){ g.strokeStyle = RED; g.lineCap = 'round'; for (let j = 1; j < 9; j++){ const [a, b, c] = LEG(max(.8, T - j * .028)); g.globalAlpha = .5 * (1 - j / 9); g.fillStyle = RED; g.beginPath(); g.arc(a, b, c * (1 - j * .07), 0, TAU); g.fill(); } g.globalAlpha = 1; } const sq = 0; ball(g, x, y, r, -x / r * (T > 4.4 && T < 5.7 ? -1 : 1) + sq); if (T > 4.7 && T < 5.7){ g.save(); g.fillStyle = INK; g.font = `900 ${nar ? 10.5 : 13}px ${GO}`; g.textAlign = 'left'; g.globalAlpha = 1; const gs = nar ? 24 : 34, go = nar ? 34 : 46; for (let j = 0; j < 3; j++) if (x - go - j * gs > 6) g.fillText('ゴロ', x - go - j * gs, ys(x - go - j * gs) + (nar ? 4 : 5) + (j % 2) * (nar ? 0 : 2)); g.restore(); } } else { const [a, b] = PN[4].at(200, 199); if (T < 9.75) ball(g, a, b, 12 * PN[4].k, 0); else { const [c, d] = PN[5].at(186, 197); ball(g, c, d, 15 * PN[5].k, 0); } } }
      let i = 5; while (i && T < INKAT[i]) i--; const la = T >= 12.2; if (S.no !== i || S.la !== la){ S.no = i; S.la = la; no.textContent = S.la ? 1 : i + 1; nx.textContent = S.la ? 'はじめから' : 'つぎのコマ'; } pv.disabled = T < .3; };
  }) };

Object.assign(IT.manga, {
  desc:'はじめは、水色の線の下がきだけのページです。男の子がけった赤いボールが、右から左へコマを渡っていき、入ったコマから順に墨と網点が入ります。屋根をこえ、石段をはね、段のさかいの白いすきまを坂のように転がって、下の段へ。犬に追われて、ベンチのおじいさんの足もとで止まります。白くて静かなコマの次は、真っ黒なコマ（ここが変わり目）。おじいさんがけり返すと、赤い線がコマのわくを飛びこえて1コマ目へ帰り、男の子の絵が「おおっ」に変わります。Webまんがの試し読み、商品の使い方の説明、子ども向けの案内などに向きます。',
  recipe:[['画面の割合', '6コマを3つずつ2段。上の段は画面の高さの約37〜46%。段のさかいは左から右へ下がり、ボールの坂になる。すきま24px（スマホは17px、4段）'], ['わくの線', '墨3.4px。下がきは水色1.6px。人物の輪かくは約2.6px'], ['文字の比', '書き文字「ドン！」約58px、題26px、ボタン14px。およそ 4：2：1。文の説明は1つも置かない'], ['時間', '0.8秒にける／2コマ目1.3秒／3コマ目2.6秒（3回はねる）／すきま4.6〜5.7秒／4コマ目5.75秒／5コマ目で8.3秒に止まり、1.3秒静か／10.45秒にけり返し、1.75秒で1コマ目へ'], ['墨の入り方', 'ボールが入る右のはしから、0.55秒で円く広がる'], ['スクロールに割り当てる時', '1コマに画面1枚ぶん、帰り道に1枚ぶん（全部で7枚ぶん）。ページのまんがは固定したまま、ボールだけを進める'], ['色', '墨 #171615、紙 #fcfbf6、ボールと帰り道だけ赤 #ea3a1e、下がき #a3cbe8']],
  reduce:'6コマすべてに墨が入り、赤い線が1コマ目へ帰った1枚で止めます。ボタンを押すと、そのコマまで墨が入った画面に変わります。',
  prompt:`赤いボールが1ページのまんがの中を転がり、最後に1コマ目へもどる画面を作ってください。せりふの説明文は使わず、絵と書き文字だけで話が分かるようにします。

・ページ：6コマを、右から左、上から下へ読む順に並べる（上段3つ、下段3つ）。コマの縦のわくは少しななめ。上段と下段の間のすきま（24px）は、左が高く右が低い坂にする。
・色：白い紙 #fcfbf6 と墨 #171615 だけ。灰色は使わず、網点で濃さを出す。赤 #ea3a1e は、ボールと、その通り道だけに使う。
・はじめは全部のコマが水色 #a3cbe8 の細い線の下がき。ボールが入ったコマから、右はしを中心に0.55秒で円く広がるように、墨と網点の絵に変える。
・話：
  1 男の子がボールをける「ドカッ」（集中線）
  2 屋根と電柱の上を飛ぶ「ヒュー」
  3 石段を3回はねて下りる「タン・タン・タン」。そのあと、段のさかいの白いすきまを、左から右へ転がって下の段へ
  4 犬が追いかける「ワン！」（横の流線）
  5 ベンチのおじいさんの足もとで止まる「…おや」。背景は白いまま、1.3秒は何も動かさない
  6 背景を黒に変え、おじいさんがけり返す「ドン！」。帽子とつえが飛ぶ。人物には白いふちを1周つける
・終わり：ボールがコマのわくを無視して大きな弧を描き、1.75秒で1コマ目へ帰る。通ったあとに、先へ行くほど太い赤い線を残す（音の字には重ねない）。1コマ目は、男の子が両手で受けとめる「おおっ」の絵に差しかわる。
・人物は、太い線を引いてから少し細い白い線を重ねて描く。うでと足が1本の輪かくにまとまる。絵は動画にせず、1コマに2〜3枚の絵を差しかえる。
・下に「つぎのコマ」「まえ」のボタンと、いまのコマの番号。自動でも14秒でゆっくり進み、押したら自動をやめる。
・スマホ：1コマ目と6コマ目を横いっぱい、間を2コマずつ2段にする。すきまの「ゴロ ゴロ ゴロ」は10.5pxで出し、題「ころがる。」は、ボタンの上に1行とって置く（どちらも消さない）。
・動きを減らす設定では、完成した1ページを出す。
・入れない物：角丸のわく、灰色のグラデーション、ふきだしの長い説明、コマごとのズーム。`,
  code:`// うで・足：先に太い墨、上から少し細い白。重なっても輪かくが1本につながる
function limbs(list){
  for (const pass of ['ink', 'fill']) for (const [points, width] of list){
    ctx.lineWidth = pass === 'ink' ? width + 5 : width;
    ctx.strokeStyle = pass === 'ink' ? '#171615' : '#fff';
    strokeCurve(points);
  }
}
// 段のさかいを、坂として使う（左が高く、右が低い）
const gutterY = (x) => lerp(.455 * H, .555 * H, x / W);
ball.y = gutterY(ball.x) + gap / 2 - ball.r;
ball.angle = ball.x / ball.r;                // すべらずに転がる` });
NOTE.manga = { verify:'人物と町は架空です。まんがの「右から左、上から下」に読む並びは、日本の縦書きの本に合わせています。' };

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
    const d = (k) => dist[MK[k]], KT = [[0, d('tsu')], [1.55, d('shi'), io], [2.75, d('shi')], [3.3, d('mura'), io], [4, d('post'), ease.linear], [4.4, d('ie')], [5, d('ie')], [5.5, dist[PT.findIndex((q, i) => i > MK.ie && q[0] > B - 180)], io], [6.35, d('ship'), ease.linear], [7.4, d('ship')], [7.85, d('storm0'), io], [8.7, d('storm'), ease.linear], [9.15, d('storm')], [9.95, d('calm'), io], [10.55, d('calm')], [11, d('b1') - (d('b1') - d('calm')) * .8, io], [11.65, d('b3'), ease.linear], [12.25, d('b3')], [12.95, d('mado'), io], [13.6, dist[N - 1], io]];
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
    const ps = $$('.ln p'), W0 = [[-1, 2.85], [3.2, 5.15], [5.45, 7.5], [7.95, 9.25], [9.6, 10.65], [11, 12.35], [12.95, 99]];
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

/* ---------- 布の一生 ---------- 同じ藍のしまの布が、着物→おむつ→雑巾→火→灰→綿の実。だんだん小さくなり、灰から最初へもどる */
IT.nuno = { name:'一枚の布が、小さくなっていく。着物、おむつ、ぞうきん、灰、そして綿', en:'The Life of a Cloth', h:540, wide:true, tags:['布', '藍', '形が変わる', '輪になる話'],
  init:(el) => story(el, 'nuno', { end:14, poster:1.2, fonts:[[`500 40px ${MIN}`, '綿着物雑巾灰火']], names:[[0, '着物'], [2.4, 'おむつ'], [4.8, 'ぞうきん'], [7.2, 'たきつけ。火になる'], [9.8, '灰'], [12, '綿']] }, `
    <h3 class="mx-u-story-sr">一枚の布の一生</h3>
    <div class="ln"><p><b>着物</b>母が、十年着た。</p><p><b>おむつ</b>ほどいて、弟に。</p><p><b>ぞうきん</b>縫い重ねて、床に。</p><p><b>火</b>最後は、かまどへ。</p><p><b>灰</b>畑に、まいた。</p><p><b>綿</b>また、綿が吹いた。</p></div>
    <div class="bt"><button type="button" data-to="0">着物</button><button type="button" data-to="3.2" data-on="2.9">おむつ</button><button type="button" data-to="5.6" data-on="5.3">ぞうきん</button><button type="button" data-to="8.6" data-on="7.9">火</button><button type="button" data-to="11" data-on="10.3">灰</button><button type="button" data-to="14" data-on="12.8">綿</button></div>`, (S) => {
    const { w, h, dpr:D, nar, $$ } = S, CX = nar ? w * .5 : w * .36, CY = nar ? 362 : h * .47, K = nar ? w / 556 : 1, AI = '#1f3f6e', AI2 = '#16305a', SIRO = '#e9e4d6', KARA = '#d89a1e';
    /* 布の形：どれも同じ数の点（72）。となりの形へ、点ごとに動かす */
    const N = 72, even = (p) => { const q = [...p, p[0]], L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const T = L[L.length - 1]; let j = 0; return [...Array(N)].map((_, i) => { const d = T * i / N; while (L[j + 1] < d) j++; const k = (d - L[j]) / (L[j + 1] - L[j] || 1); return [lerp(q[j][0], q[j + 1][0], k), lerp(q[j][1], q[j + 1][1], k)]; }); };
    const KI = even([[0, -196], [44, -200], [70, -190], [252, -176], [252, -8], [240, 6], [108, 0], [112, 206], [0, 210], [-112, 206], [-108, 0], [-240, 6], [-252, -8], [-252, -176], [-70, -190], [-44, -200]]);
    const BD = even([[0, -194], [66, -194], [110, -190], [110, 0], [112, 206], [66, 208], [0, 210], [-66, 208], [-112, 206], [-110, 0], [-110, -190], [-66, -194]]), SO = [[0, -92], [66, -88], [70, 92], [0, 96], [-70, 92], [-66, -88]];
    const OM = even([[0, -78], [150, -84], [172, -78], [166, 0], [176, 84], [150, 90], [0, 84], [-150, 90], [-174, 86], [-168, 0], [-176, -78], [-150, -84]]), ZO = even([[0, -62], [92, -64], [97, -58], [94, 0], [97, 60], [90, 65], [0, 62], [-90, 66], [-97, 60], [-95, 0], [-98, -58], [-92, -64]]), HI = even([[0, -34], [34, -44], [58, -20], [50, 4], [64, 22], [30, 36], [0, 32], [-34, 40], [-60, 20], [-50, 0], [-62, -18], [-30, -40]]);
    /* 藍のしま */
    let cl, cl2, fuku, bg0; const SW = 560, SH = 460; const sima = (f) => sheet(SW, SH, D * K, (g) => { const r = rng(9); g.fillStyle = f ? '#5b7597' : AI; g.fillRect(0, 0, SW, SH); for (let x = 0; x < SW; x += 28){ for (const [o, ww] of [[4, 5], [13, 1.6], [18, 1.6]]){ g.fillStyle = f ? '#dcdccf' : SIRO; g.globalAlpha = .9; g.fillRect(x + o, 0, ww, SH); } } g.globalAlpha = 1; for (let y = 0; y < SH; y += 2){ g.fillStyle = `rgba(10,24,54,${(f ? .05 : .12) + .1 * r()})`; g.fillRect(0, y, SW, 1); } if (f){ /* 色あせ：全体を同じうすさに。糸の向きにそった、細いかすれだけを足す */ for (let i = 0; i < 420; i++){ g.fillStyle = `rgba(233,228,214,${.05 + .09 * r()})`; g.fillRect(r() * SW, r() * SH - 40, .8 + r() * 1.4, 30 + r() * 150); } for (let y = 1; y < SH; y += 4){ g.fillStyle = `rgba(233,228,214,${.03 + .05 * r()})`; g.fillRect(0, y, SW, 1); } } });
    S.paint = () => { cl = sima(0); cl2 = sima(1); bg0 = [['#efe9da', '#1b2c47'], ['#0b1424', '#fff']].map(([c], i) => sheet(w, h, D, (g) => { g.fillStyle = c; g.fillRect(0, 0, w, h); grain(g, w * D, h * D, i ? .04 : .07, 5 + i, 14); })); };
    const path = (g, p) => { g.beginPath(); curve2(g, p); g.closePath(); }, curve2 = (g, p) => p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    const mixP = (a, b, k) => a.map((p, i) => [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k)]);
    const L = (g, pts, lw, col, dash) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash(dash || []); g.beginPath(); curve(g, pts); g.stroke(); g.setLineDash([]); };
    const flame = (g, x, y, s, t, i, col) => { const a = sin(t * 5.1 + i * 2.1) * .12, b = sin(t * 7.3 + i) * .08; g.fillStyle = col; g.beginPath(); g.moveTo(x - 46 * s, y); g.bezierCurveTo(x - 74 * s, y - 62 * s, x - (20 - 40 * a) * s, y - 92 * s, x + 90 * a * s, y - (190 + 120 * b) * s); g.bezierCurveTo(x + (18 + 60 * a) * s, y - 120 * s, x + 40 * s, y - 118 * s, x + (34 + 50 * a) * s, y - (148 + 60 * b) * s); g.bezierCurveTo(x + 84 * s, y - 86 * s, x + 74 * s, y - 34 * s, x + 46 * s, y); g.closePath(); g.fill(); };
    const wata = (g, k) => { /* 綿の実：4つのふくらみと、がく */ const q = [[-34, 8], [34, 6], [0, -30], [0, 28]]; g.fillStyle = '#6d4a26'; for (let i = 0; i < 5; i++){ g.save(); g.rotate(i * TAU / 5 + .3); g.beginPath(); g.moveTo(-13, 10); g.quadraticCurveTo(-18, 50, 0, 82); g.quadraticCurveTo(18, 50, 13, 10); g.fill(); g.restore(); } for (const [x, y] of q){ g.save(); g.translate(x * k, y * k); g.scale(k, k); g.fillStyle = '#cfc8b4'; g.beginPath(); for (let i = 0; i < 9; i++){ const a = i / 9 * TAU; g.moveTo(cos(a) * 30 + 16, sin(a) * 27 + 3); g.arc(cos(a) * 30, sin(a) * 27 + 3, 16, 0, TAU); } g.fill(); g.fillStyle = '#fffdf6'; g.beginPath(); for (let i = 0; i < 9; i++){ const a = i / 9 * TAU; g.moveTo(cos(a) * 27 + 15, sin(a) * 24 - 2); g.arc(cos(a) * 27, sin(a) * 24 - 2, 15, 0, TAU); } g.rect(-26, -24, 52, 46); g.fill(); g.strokeStyle = 'rgba(150,140,110,.4)'; g.lineWidth = 2; g.beginPath(); g.arc(-6, -6, 14, .3, 2); g.moveTo(20, 4); g.arc(8, 2, 13, .2, 1.8); g.stroke(); g.restore(); } };
    const leaf = (g, x, y, s, r, col) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-30, -14, -64, -20, -78, -52); g.bezierCurveTo(-48, -52, -34, -58, -26, -50); g.bezierCurveTo(-28, -84, -12, -110, 0, -128); g.bezierCurveTo(12, -110, 28, -84, 26, -50); g.bezierCurveTo(34, -58, 48, -52, 78, -52); g.bezierCurveTo(64, -20, 30, -14, 0, 0); g.fill(); g.strokeStyle = 'rgba(239,233,218,.5)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -104); g.moveTo(0, -14); g.lineTo(-54, -44); g.moveTo(0, -14); g.lineTo(54, -44); g.stroke(); g.restore(); };
    const r1 = rng(21), ASH = [...Array(150)].map(() => [r1(), r1(), r1(), r1()]), ps = $$('.ln p'), W0 = [[-1, 2.2], [2.9, 4.7], [5.3, 7.1], [7.9, 9.8], [10.3, 12.1], [12.8, 99]];
    S.draw = (T, dt, t) => { const g = S.g, k1 = pr(T, 2.3, .9, ease.inOutCubic), k2 = pr(T, 4.7, .9, ease.inOutCubic), k3 = pr(T, 7, .9, ease.inOutCubic), nig = sm(7.1, 7.9, T) * (1 - sm(9.9, 10.6, T)), burn = sm(7.7, 9.6, T), fl = sm(7.6, 8.2, T) * (1 - sm(9.4, 10.1, T)), ash = sm(9.4, 10.4, T), gr = pr(T, 12, 1.3, ease.inOutCubic), pop = pr(T, 13, .7, ease.outBack);
      g.drawImage(bg0[0], 0, 0, w, h); if (nig > 0){ g.globalAlpha = nig; g.drawImage(bg0[1], 0, 0, w, h); g.globalAlpha = 1; }
      g.save(); g.translate(CX, CY); g.scale(K, K);
      /* 着物をかける さお */
      const a0 = 1 - sm(2.2, 2.7, T); if (a0 > 0){ g.globalAlpha = a0; g.strokeStyle = '#7d5a2c'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-292, -170); g.lineTo(292, -170); g.stroke(); g.globalAlpha = 1; }
      /* 物干しのひも */
      const a1 = sm(2.9, 3.3, T) * (1 - sm(4.6, 5, T)); if (a1 > 0){ g.globalAlpha = a1; L(g, [[-CX / K - 20, -150], [-160, -84], [0, -80], [160, -84], [(w - CX) / K * (nar ? 1.1 : .56), -140]], 3, KARA); g.globalAlpha = 1; }
      /* 床：雑巾がふいた所だけ、光る */
      const a2 = sm(5.3, 5.8, T) * (1 - sm(6.9, 7.3, T)), wx = 110 * sin((T - 5.6) * 3.4) * a2; if (a2 > 0){ g.globalAlpha = a2; const x0 = -CX / K - 10, x1 = nar ? w / K : 330; const r = rng(14); for (let i = 0; i < 5; i++){ const Y = -150 + i * 62; g.fillStyle = i % 2 ? '#c99b5e' : '#d2a76b'; g.fillRect(x0, Y, x1 - x0, 60); g.strokeStyle = 'rgba(120,72,24,.28)'; g.lineWidth = 1.4; g.lineCap = 'round'; g.beginPath(); for (let j = 0; j < 9; j++){ const X = x0 + r() * (x1 - x0 - 150), y = Y + 8 + r() * 44, l = 50 + r() * 130; g.moveTo(X, y); g.quadraticCurveTo(X + l / 2, y + 5 * (r() - .5), min(x1 - 4, X + l), y + 2 * (r() - .5)); } g.stroke(); g.fillStyle = 'rgba(80,44,12,.5)'; g.fillRect(lerp(x0, x1, mod(.23 + i * .37, .9)), Y, 2, 60); }
        /* ふいた跡：左右に往復した、ぬれた帯 */ g.save(); g.beginPath(); g.rect(x0, -150, x1 - x0, 310); g.clip(); for (let i = 0; i < 7; i++){ const y = -50 + i * 16, d = 26 * sin(i * 2.3); g.strokeStyle = `rgba(96,54,16,${i % 2 ? .12 : .18})`; g.lineWidth = 17; g.beginPath(); g.moveTo(-196 + d, y); g.quadraticCurveTo(0, y + 6 * sin(i), 196 + d * .6, y); g.stroke(); } g.strokeStyle = 'rgba(255,250,232,.7)'; g.lineWidth = 2.6; g.beginPath(); for (const [a, b, y] of [[-150, 30, -40], [70, 180, -14], [-190, -90, 14], [20, 170, 36]]){ g.moveTo(a, y); g.lineTo(b, y); } g.stroke(); g.restore(); g.globalAlpha = 1; }
      /* ほどいた両そで：外れて、落ちていく */
      if (k1 > 0 && T < 3.5){ const u = T - 2.3; for (const q of [-1, 1]){ g.save(); g.globalAlpha = 1 - sm(3.1, 3.5, T); g.translate(q * (180 + 60 * u), -92 + 30 * u + 330 * u * u); g.rotate(q * (.1 + .5 * u)); g.beginPath(); curve2(g, SO); g.closePath(); g.clip(); g.drawImage(cl, -SW / 2, -SH / 2, SW, SH); g.restore(); } }
      /* 布 */
      if (burn < 1){ let p = k3 > 0 ? mixP(ZO, HI, k3) : k2 > 0 ? mixP(OM, ZO, k2) : k1 > 0 ? mixP(BD, OM, k1) : KI; const drop = k3 * 96, sway = (1 - k1) * 1 + (k1 - k2) * 1; p = p.map(([x, y], i) => [x + (y + 200) * .018 * sin(t * 1.1 + y * .006) * sway + wx, y + drop + (k1 - k2) * 7 * sin(x * .03 + t * 1.6) * sm(-60, 90, y)]);
        g.save(); path(g, p); g.shadowColor = 'rgba(20,20,40,.28)'; g.shadowBlur = 16 * D; g.shadowOffsetY = 7 * D; g.fillStyle = AI; g.fill(); g.shadowColor = 'transparent'; g.clip(); const im = (a, al) => { if (al > 0){ g.globalAlpha = al; g.drawImage(a, -SW / 2 + wx, -SH / 2 + drop, SW, SH); g.globalAlpha = 1; } }; im(cl, 1); im(cl2, sm(2.6, 6, T) * .9);
        /* 着物の えり・そでの縫い目・帯のあと */
        const kk = 1 - sm(0, .3, k1); if (kk > 0){ g.globalAlpha = kk; g.fillStyle = 'rgba(8,18,44,.42)'; g.fillRect(-116, -190, 5, 200); g.fillRect(111, -190, 5, 200); g.fillStyle = SIRO; g.beginPath(); g.moveTo(-42, -204); g.lineTo(0, -92); g.lineTo(42, -204); g.fill(); L(g, [[-48, -204], [-24, -140], [30, -28], [38, 60], [38, 212]], 24, AI2); L(g, [[48, -204], [24, -140], [6, -100]], 24, AI2); L(g, [[-60, -204], [-37, -138], [18, -26], [25, 60], [25, 212]], 1.6, 'rgba(233,228,214,.6)'); g.fillStyle = 'rgba(8,18,44,.2)'; g.fillRect(-112, -2, 224, 14); g.globalAlpha = 1; }
        /* おむつの はぎ目 */
        const ko = win(T, 3, 4.9, .3); if (ko > 0){ g.globalAlpha = ko; L(g, [[0, -90], [2, 0], [0, 92]], 2.2, SIRO, [9, 7]); g.globalAlpha = 1; }
        /* 雑巾の 刺し子 */
        const zo = sm(5.3, 6.1, T) * (1 - sm(7, 7.4, T)); if (zo > 0){ g.save(); g.translate(wx, 0); g.strokeStyle = '#fffaf0'; g.lineWidth = 3; g.lineCap = 'round'; g.setLineDash([10, 8]); g.beginPath(); g.rect(-82, -50, 164, 100); g.moveTo(-82, -50); g.lineTo(82, 50); g.moveTo(82, -50); g.lineTo(-82, 50); g.moveTo(-82, 0); g.lineTo(82, 0); g.lineDashOffset = 0; g.globalAlpha = zo; g.stroke(); g.setLineDash([]); g.restore(); }
        /* こげ */
        if (burn > 0){ g.fillStyle = `rgba(16,10,8,${burn})`; g.fillRect(-90, 20, 180, 200); }
        g.restore(); }
      /* まき と 火 */
      if (nig > 0 || fl > 0){ g.globalAlpha = nig; for (const [x, y, r, c] of [[-20, 156, .16, '#5b3a1e'], [24, 160, -.2, '#6f4a28'], [0, 172, .02, '#472c16']]){ g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = c; g.fillRect(-120, -13, 240, 26); g.fillStyle = '#c79a5c'; g.beginPath(); g.ellipse(120, 0, 8, 13, 0, 0, TAU); g.fill(); g.restore(); } g.globalAlpha = 1; }
      if (fl > 0){ g.save(); g.globalCompositeOperation = 'lighter'; const R = 420, q = g.createRadialGradient(0, 60, 0, 0, 60, R); q.addColorStop(0, `rgba(230,120,20,${.42 * fl})`); q.addColorStop(1, 'rgba(230,120,20,0)'); g.fillStyle = q; g.fillRect(-R, -R + 60, R * 2, R * 2); g.restore(); const s = fl; flame(g, -64, 160, 1.05 * s, t, 1, '#c8501a'); flame(g, 70, 160, 1.15 * s, t, 2, '#c8501a'); flame(g, 0, 164, 1.75 * s, t, 0, '#e0701c'); flame(g, -30, 164, 1.05 * s, t, 3, KARA); flame(g, 36, 164, 1.1 * s, t, 4, KARA); flame(g, 4, 166, .85 * s, t, 5, '#ffe9a6'); const cr = sm(8, 9.7, T); if (cr < 1){ g.save(); g.translate(0, 112); g.rotate(-.12); g.scale(1.25, 1.25); const q = HI.map(([x, y], i) => [x * (1 - cr * .8) , y * (1 - cr * .6) + (y < 0 ? cr * 26 : 0) + 3 * sin(i * 1.9) * cr]); g.beginPath(); curve2(g, q); g.closePath(); g.fillStyle = AI; g.fill(); g.save(); g.clip(); g.drawImage(cl2, -SW / 2, -SH / 2, SW, SH); g.fillStyle = `rgba(24,12,8,${cr * .8})`; g.fillRect(-100, -60, 200, 120); g.restore(); g.strokeStyle = '#1c0d08'; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#ff9a34'; g.lineWidth = 2; g.stroke(); g.restore(); } g.fillStyle = '#ffd270'; for (const [x, y, z, v] of ASH.slice(0, 34)){ const u = mod(t * (.25 + .3 * v) + y, 1); g.globalAlpha = (1 - u) * fl; g.fillRect((x - .5) * 220 * (1 + u) + 14 * sin(t * 3 + v * 9), 60 - u * 330, 3, 3); } g.globalAlpha = 1; }
      /* 灰：小さな山になり、畑へ。最後に畝から綿が生える */
      if (ash > 0){ const sp = sm(11.4, 12.4, T), W = lerp(168, 250, sp), H = lerp(96, 16, sp); g.globalAlpha = ash; if (sp > .02){ g.fillStyle = '#6b4f35'; g.beginPath(); g.moveTo(-290 * sp, 190); g.quadraticCurveTo(0, 150, 290 * sp, 190); g.quadraticCurveTo(0, 190 + 24 * sp, -290 * sp, 190); g.fill(); } if (sp < 1){ g.globalAlpha = ash * (1 - sp) * .7; L(g, [...Array(9)].map((_, i) => [(8 + i * 5) * sin(i * 1.05 - t * .9), 84 - i * 32]), 2.4, '#5d6f8c'); g.globalAlpha = ash; } g.fillStyle = '#a9a69d'; g.beginPath(); g.moveTo(-W, 176 + 8 * sp); g.bezierCurveTo(-W * .5, 170, -W * .3, 176 - H * 1.2, 0, 176 - H); g.bezierCurveTo(W * .3, 176 - H * 1.1, W * .5, 170, W, 176 + 8 * sp); g.quadraticCurveTo(0, 192, -W, 176 + 8 * sp); g.fill(); for (const [x, y, z, v] of ASH){ const u = (x - .5) * 2, yy = 178 - H * (1 - u * u) * y * .9; g.fillStyle = v < .16 ? AI : v < .6 ? '#cfccc2' : '#807d75'; g.fillRect(u * W * .84, yy, 2 + z * 3, 2 + z * 2); } g.globalAlpha = 1; }
      if (gr > 0){ g.save(); const top = lerp(170, -90, gr); g.beginPath(); g.rect(-400, -400, 800, 574); g.clip(); L(g, [[0, 180], [-10, lerp(180, 110, gr)], [8, lerp(180, 20, gr)], [0, top]], 9, '#55652f'); const lv = [[-6, 104, .9, -1.05, .2], [6, 62, .82, .95, .4], [4, 10, .66, -.9, .6]]; for (const [x, y, s, r, a] of lv){ const k = clamp((gr - a) / .4); if (k > 0) leaf(g, x, y, s * k, r, a === .4 ? '#6f8040' : '#55652f'); } if (T > 13){ g.translate(0, -98); g.scale(pop * 1.12, pop * 1.12); wata(g, 1); } g.restore(); if (T > 13){ g.save(); g.translate(150, 34); L(g, [[-146, 40], [-60, 24], [-lerp(146, 0, clamp(pop)), 6 + 34 * (1 - clamp(pop))]], 6, '#55652f'); g.scale(.5 * pop, .5 * pop); wata(g, 1); g.restore(); } }
      g.restore(); const c = lerp(0, 1, nig); S.box.style.setProperty('--ink', `rgb(${round(lerp(27, 244, c))},${round(lerp(44, 236, c))},${round(lerp(71, 214, c))})`); say(ps, T, W0, .3); };
  }) };

Object.assign(IT.nuno, {
  desc:'藍のしまの着物が1着、さおにかかっています。そでが外れて落ち、残った布が短くなって、ひもに干したおむつに。もう一度小さくなり、白い糸で縫われて、床をふくぞうきんになります。布は小さくなるほど、色があせます。そこで画面が急に夜になり、布は火の中へ（ここが変わり目）。明るくなると、灰の小さな山が残っています。灰を畑に広げると芽が出て、着物のはじまりだった白い綿が、実からふき出します。物を長く使う話、作り直しのサービス、道具の一生の説明などに向きます。',
  recipe:[['組み方', '左に布を1つ、右に大きな名前と短い文を縦書き。左右の割合はおよそ 7：3'], ['大きさ', '布の横幅は、着物504px → おむつ350px → ぞうきん195px → 火の中の布155px。必ず小さくしていく'], ['文字の比', '名前74px、文22px、ボタン16px。およそ 4.6：1.4：1。すべて明朝'], ['時間', '全14秒。形が変わるのは0.9秒ずつ（2.3秒・4.7秒・7秒から）。変わったあとは約1.5秒見せる'], ['変わり目', '7.1〜7.9秒で、生成りから紺へ。9.9〜10.6秒で生成りへもどす'], ['スクロールに割り当てる時', '1つの形に画面1枚ぶん。前の3割で形を変え、残りの7割は止めて読ませる（全部で6枚ぶん）'], ['色', '生成り #efe9da、藍 #1f3f6e、しまの白 #e9e4d6、からし #d89a1e、夜 #0b1424。緑は最後の綿の葉だけ']],
  reduce:'着物がさおにかかった、はじめの1枚で止めます。下の名前を押すと、その姿の絵にすぐ変わります。',
  prompt:`1枚の布が、作り直されながら小さくなり、最後に綿へもどる画面を作ってください。

・組み方：左に布を1つだけ大きく置く。右に、名前（明朝74px）と短い文（22px）を縦書きで。下に、6つの名前のボタン。
・布の柄は最初から最後まで同じ、藍 #1f3f6e に白い細いしま。太い線1本と細い線2本の組を、28pxごとにくり返す。使うほど色をあせさせる。色あせは布の全体を同じうすさにし、糸の向きの細いかすれだけを足す（丸いまだらにしない）。
・6つの場面
  1 着物「母が、十年着た。」さおにかかり、すそがわずかにゆれる
  2 おむつ「ほどいて、弟に。」両そでが外れて下へ落ち、残った布が短い長方形になって、からし色のひもに干される
  3 ぞうきん「縫い重ねて、床に。」もっと小さくなり、白い糸で四角とばつの形に縫われる。左右に動いて板の床をふき、ふいた跡が横に残る
  4 火「最後は、かまどへ。」背景を紺 #0b1424 に変え、まきの上で燃える。布の切れはしが、ふちから黒くなって縮む
  5 灰「畑に、まいた。」背景を生成りにもどす。灰の山と、細い煙が1本
  6 綿「また、綿が吹いた。」灰が土に広がり、芽がのびて、実がはじけて白い綿が出る（白いのは花ではなく実の中身）
・布の形は、同じ数の点（72個）で作り、点を1つずつ動かして次の形へ変える。0.9秒。ほかの絵に差しかえない。
・1つの形が決まってから、名前と文を出す。形が変わっている間は、文を消しておく。
・自動でも14秒で1周ぶん進み、ボタンを押したら自動をやめて、間の形を通りながらその場面へ移る。
・動きを減らす設定では、着物の1枚で止め、ボタンで絵を切りかえる。
・入れない物：矢印の円、番号、再利用のマーク、写真、紙の質感の強い模様。`,
  code:`// どの形も、輪かくを同じ72個の点で持つ。だから点ごとに動かせる
function even(points, n = 72){                    // 角の点 → 等間隔の72点
  const total = lengthOf(points);
  return Array.from({ length:n }, (_, i) => pointAt(points, total * i / n));
}
const omutsu = even(omutsuCorners), zokin = even(zokinCorners);
const k = easeInOutCubic(clamp((T - 4.7) / .9));
const shape = omutsu.map((p, i) => [lerp(p[0], zokin[i][0], k), lerp(p[1], zokin[i][1], k)]);

// 柄は動かさず、形で切りぬく。だから「同じ布」に見える
ctx.save(); tracePath(ctx, shape); ctx.clip();
ctx.drawImage(stripes, -280, -230);
ctx.globalAlpha = faded; ctx.drawImage(stripesFaded, -280, -230);
ctx.restore();` });
NOTE.nuno = { verify:'綿の布が、着物からおむつやぞうきんになり、たきつけに使われ、その灰が綿の肥料になる流れは、江戸時代のくらしを扱った沖縄県の教材にある例をもとにしています。家族の話、年数、しまの柄は架空です。', source:[['沖縄県：江戸時代の循環型社会（学習用の資料）', 'https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/009/550/5-8uenoyamajhsedojidaitojyunkangatasyakai.pdf']], checked:CK };

/* ---------- 赤が消える海 ---------- もぐると、赤いエビが黒くなる。底で灯りをつけると、まわりは赤い生き物だらけ */
IT.umi = { name:'もぐるほど、赤が消える。灯りをつけたら、深い海は赤だらけだった', en:'Where Red Disappears', h:540, wide:true, tags:['海', '深さ', '色の変化', '灯り'],
  init:(el) => story(el, 'umi', { end:14, poster:14, names:[[0, '海の上。赤いエビ'], [2.4, '30メートル。赤が弱くなる'], [4.6, '100メートル。黒いエビ'], [7.8, '500メートル。何も見えない'], [9.6, '灯りをつける。赤い生き物が見える']] }, `
    <h3 class="mx-u-story-sr">赤いエビと、海の底まで</h3>
    <div class="ln"><p>赤いエビが、もぐる。</p><p>赤い色から、先に消える。</p><p>黒いエビになった。</p><p>もう、だれにも見つからない。</p><p>灯りを、つけるまでは。</p></div>
    <div class="bt"><button type="button" data-to="0">0<i>m</i></button><button type="button" data-to="2.6">30<i>m</i></button><button type="button" data-to="4.6">100<i>m</i></button><button type="button" data-to="8.6">500<i>m</i></button><button type="button" class="on" data-to="13" data-on="9.9">灯り</button></div>`, (S) => {
    const { w, h, dpr:D, nar, $$ } = S, RX = nar ? w * .885 : w * .73, LY = nar ? 262 : 186, K = nar ? w / 530 : 1.12;
    const RED = { a:'#ff4a2b', b:'#e01f14', c:'#8e0a0c', hi:'#ffb59a', eye:'#160406', ln:'#ff5a3a' }, BLK = { a:'#04101f', b:'#020914', c:'#0a2036', hi:'#0f2b47', eye:'#000306', ln:'#04101f' };
    /* エビ：背中の線から太さを出して、ふし・ひれ・あし・ひげを足す */
    const ebi = (g, p, lod = 1) => { const c = smooth([[34, 176], [58, 118], [112, 74], [186, 58], [262, 78], [322, 118], [372, 152]], 6), n = c.length, wd = (u) => track([[0, 9], [.15, 20], [.4, 35], [.62, 45], [.8, 41], [.93, 22], [1, 6]], u, ease.linear), nm = (i) => { const a = c[max(0, i - 1)], b = c[min(n - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }, at = (u, k) => { const i = round(u * (n - 1)), q = nm(i), r = wd(u) * k; return [c[i][0] + q[0] * r, c[i][1] + q[1] * r]; };
      g.lineCap = g.lineJoin = 'round'; const L = (pp, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); curve(g, pp); g.stroke(); };
      if (lod){ L([[366, 146], [420, 96], [430, 10], [350, -52], [210, -66]], 2.2, p.ln); L([[368, 152], [440, 150], [476, 70], [440, -30], [330, -96]], 2.2, p.ln); L([[368, 154], [404, 176], [432, 170]], 2.6, p.ln); L([[366, 156], [398, 190], [426, 194]], 2.6, p.ln); }
      for (let i = 0; i < 5; i++){ const [x, y] = at(.62 + i * .062, -.75); L([[x, y], [x - 8 + i * 9, y + 42], [x + 6 + i * 13, y + 74 - i * 5], [x + 2 + i * 15, y + 104 - i * 9]], 5 - i * .3, i % 2 ? p.b : p.c); }
      for (let i = 0; i < 5; i++){ const [x, y] = at(.2 + i * .085, -.7), a = .5 - i * .16; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = i % 2 ? p.b : p.c; g.beginPath(); g.ellipse(2, 20, 8, 25, 0, 0, TAU); g.fill(); g.restore(); }
      for (const [r, l, col] of [[2.75, 62, p.c], [2.4, 66, p.b], [1.95, 62, p.b], [1.55, 56, p.c]]){ g.save(); g.translate(36, 172); g.rotate(r); g.fillStyle = col; g.beginPath(); g.ellipse(l * .55, 0, l * .55, 13, 0, 0, TAU); g.fill(); g.restore(); }
      const up = [], dn = []; for (let i = 0; i <= 40; i++){ up.push(at(i / 40, 1)); dn.unshift(at(i / 40, -1)); } const pt = new Path2D(); [...up, ...dn].forEach(([x, y], i) => i ? pt.lineTo(x, y) : pt.moveTo(x, y)); pt.closePath();
      const gr = g.createLinearGradient(170, 20, 200, 150); gr.addColorStop(0, p.a); gr.addColorStop(.55, p.b); gr.addColorStop(1, p.c); g.fillStyle = gr; g.fill(pt); g.save(); g.clip(pt);
      for (let i = 0; i < 6; i++){ const u = .1 + i * .092, a = at(u, 1.1), b = at(u + .035, 0), d = at(u - .005, -1.1); L([a, b, d], 3, p.c); const e = at(u + .025, .72), f = at(u + .06, .74); L([e, f], 5, p.hi); }
      L([at(.645, 1.1), at(.69, .2), at(.65, -1.1)], 4, p.c); L([at(.72, .6), at(.8, .66), at(.88, .56)], 6, p.hi); L([at(.7, -.35), at(.8, -.1), at(.93, -.2)], 2.4, p.c); g.restore();
      g.fillStyle = p.b; g.beginPath(); g.moveTo(...at(.86, .95)); g.lineTo(414, 128); g.lineTo(...at(.97, .1)); g.fill(); g.fillStyle = p.eye; g.beginPath(); g.arc(352, 122, 11, 0, TAU); g.fill(); g.fillStyle = p === RED ? '#fff' : p.hi; g.beginPath(); g.arc(355, 118, 3.4, 0, TAU); g.fill(); };
    const kura = (g, p) => { g.lineCap = 'round'; for (let i = 0; i < 9; i++){ const x = 26 + i * 18.5; g.strokeStyle = i % 2 ? p.b : p.c; g.lineWidth = i % 2 ? 5 : 3; g.beginPath(); curve(g, [[x, 92], [x - 10 + i * 2, 140], [x + 9 - i, 190 + (i * 37 % 40)], [x - 8 + i * 3, 236 + (i * 53 % 60)]]); g.stroke(); } const gr = g.createLinearGradient(0, 0, 0, 110); gr.addColorStop(0, p.a); gr.addColorStop(1, p.b); g.fillStyle = gr; g.beginPath(); g.moveTo(8, 96); g.bezierCurveTo(4, 20, 60, 4, 100, 4); g.bezierCurveTo(140, 4, 196, 20, 192, 96); for (let i = 0; i < 8; i++) g.quadraticCurveTo(192 - 23 * i - 11.5, 116, 192 - 23 * (i + 1), 96); g.fill(); g.strokeStyle = p.c; g.lineWidth = 2.5; for (let i = -3; i <= 3; i++){ g.beginPath(); g.moveTo(100 + i * 5, 12); g.quadraticCurveTo(100 + i * 26, 40, 100 + i * 25, 92); g.stroke(); } g.strokeStyle = p.hi; g.lineWidth = 5; g.beginPath(); g.moveTo(32, 54); g.quadraticCurveTo(44, 26, 72, 18); g.stroke(); };
    const uo = (g, p) => { g.fillStyle = p.c; blob(g, [[70, 40], [110, 4], [178, 14], [196, 44]]); g.fill(); blob(g, [[108, 104], [150, 142], [176, 100]]); g.fill(); g.fillStyle = p.b; blob(g, [[222, 66], [276, 22], [268, 70], [280, 122]]); g.fill(); const gr = g.createLinearGradient(0, 20, 0, 120); gr.addColorStop(0, p.a); gr.addColorStop(1, p.b); g.fillStyle = gr; blob(g, [[6, 78], [40, 40], [100, 24], [170, 38], [232, 66], [170, 104], [96, 118], [36, 108]]); g.fill(); g.strokeStyle = p.c; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(8, 84); g.quadraticCurveTo(24, 92, 42, 86); g.moveTo(86, 42); g.quadraticCurveTo(104, 74, 84, 106); g.stroke(); g.fillStyle = p.b; blob(g, [[98, 76], [142, 72], [150, 98], [116, 100]]); g.fill(); g.fillStyle = p === RED ? '#ffd9a0' : p.hi; g.beginPath(); g.arc(50, 64, 14, 0, TAU); g.fill(); g.fillStyle = p.eye; g.beginPath(); g.arc(49, 64, 9, 0, TAU); g.fill(); };
    /* いる場所：[絵, 横, 縦, 大きさ, 傾き, 左右]。まん中のエビが0番 */
    const KD = { e:[ebi, 520, 420, 20, 116], s:[(g, p) => ebi(g, p, 0), 440, 260, 10, 10], k:[kura, 204, 310, 2, 2], u:[uo, 290, 150, 4, 4] }, IM = {}; let bub;
    const WHO = nar ? [['e', w * .53, 336, K, .2, 1], ['k', w * .2, 268, .42, .1, 1], ['u', w * .64, 214, .3, 0, 1], ['s', w * .85, 428, .24, -.3, -1], ['u', w * .2, 440, .36, -.1, -1], ['s', w * .4, 204, .16, .3, 1], ['s', w * .5, 456, .17, -.2, 1], ['u', w * .74, 484, .2, 0, -1]] : [['e', w * .665, 318, K, .2, 1], ['k', w * .5, 116, .62, .14, 1], ['u', w * .905, 122, .58, .06, 1], ['s', w * .925, 462, .36, -.3, -1], ['u', w * .485, 470, .44, -.1, -1], ['s', w * .6, 72, .24, .5, 1], ['s', w * .28, 425, .22, -.2, 1], ['u', w * .79, 52, .24, 0, -1]];
    S.paint = () => { for (const k in KD){ const [f, a, b, ox, oy] = KD[k], s = k === 'e' ? K : nar ? .45 : .64; IM[k] = [RED, BLK].map(p => sheet(a * s, b * s, D, (g) => { g.scale(s, s); g.translate(ox, oy); f(g, p); })); } };
    const tmp = document.createElement('canvas'); tmp.width = ceil(w * D); tmp.height = ceil(h * D); const tg = tmp.getContext('2d'); tg.scale(D, D);
    const put = (g, i, v, t, dep) => { const [k, x, y, s, r, f] = WHO[i], [, a, b] = KD[k], im = IM[k][v]; g.save(); g.translate(x + 5 * sin(t * .5 + i * 2), y + dep + 6 * sin(t * .8 + i * 1.7)); g.rotate(r + .03 * sin(t * .9 + i)); g.scale(f, 1); g.drawImage(im, -a * s / 2, -b * s / 2, a * s, b * s); g.restore(); };
    const DEP = [[0, 0], [.8, 1], [2.6, 30], [4.6, 100], [6.1, 230], [7.8, 500], [14, 500]], dep = (T) => track(DEP, T, ease.linear);
    const mix = (c, u) => { let i = 0; while (i < c.length - 2 && u > c[i + 1][0]) i++; const a = c[i], b = c[i + 1], k = clamp((u - a[0]) / (b[0] - a[0])); return `rgb(${a[1].map((v, j) => round(lerp(v, b[1][j], k)))})`; };
    const TOP = [[0, [94, 214, 214]], [30, [22, 142, 184]], [100, [16, 84, 146]], [230, [7, 36, 78]], [500, [3, 14, 30]]], BOT = [[0, [16, 138, 176]], [30, [9, 84, 142]], [100, [8, 44, 92]], [230, [3, 16, 40]], [500, [2, 8, 18]]];
    /* 数字：細い線で、自分で引く（1字の幅 .56） */
    const DG = { 0:g => g.ellipse(.28, .5, .27, .49, 0, 0, TAU), 1:g => { g.moveTo(.1, .2); g.lineTo(.32, .01); g.lineTo(.32, .99); }, 2:g => { g.moveTo(.03, .27); g.bezierCurveTo(.03, -.09, .54, -.09, .54, .28); g.bezierCurveTo(.54, .52, .12, .72, .02, .99); g.lineTo(.56, .99); }, 3:g => { g.moveTo(.05, .16); g.bezierCurveTo(.14, -.07, .52, -.04, .52, .25); g.bezierCurveTo(.52, .42, .38, .48, .22, .48); g.bezierCurveTo(.4, .48, .56, .56, .56, .74); g.bezierCurveTo(.56, 1.07, .1, 1.07, .02, .82); }, 4:g => { g.moveTo(.42, .99); g.lineTo(.42, .01); g.lineTo(0, .7); g.lineTo(.56, .7); }, 5:g => { g.moveTo(.5, .01); g.lineTo(.1, .01); g.lineTo(.06, .46); g.bezierCurveTo(.2, .32, .56, .34, .56, .67); g.bezierCurveTo(.56, 1.07, .1, 1.08, .01, .84); }, 6:g => { g.moveTo(.44, .01); g.bezierCurveTo(.2, .24, .01, .46, .01, .7); g.bezierCurveTo(.01, 1.09, .56, 1.09, .56, .69); g.bezierCurveTo(.56, .33, .1, .33, .02, .62); }, 7:g => { g.moveTo(.01, .01); g.lineTo(.55, .01); g.lineTo(.18, .99); }, 8:g => { g.ellipse(.28, .24, .21, .23, 0, 0, TAU); g.moveTo(.55, .73); g.ellipse(.28, .73, .27, .26, 0, 0, TAU); }, 9:g => { g.moveTo(.12, .99); g.bezierCurveTo(.36, .76, .55, .54, .55, .3); g.bezierCurveTo(.55, -.09, 0, -.09, 0, .31); g.bezierCurveTo(0, .67, .46, .67, .54, .38); } };
    const NH = nar ? min(92, w * .32) : 178, NX = nar ? 18 : w * .05, NY = nar ? 26 : 46, r0 = rng(5), SN = [...Array(nar ? 60 : 120)].map(() => [r0(), r0(), .4 + r0() * 1.6, r0()]);
    const ps = $$('.ln p'), W0 = [[-1, 2.1], [2.25, 4.15], [4.25, 7.2], [7.7, 9.2], [10, 99]];
    S.draw = (T, dt, t) => { const g = S.g, d = dep(T), sc = nar ? 10 : 12, on = pr(T, 9.5, .7, ease.outQuart), bk = sm(12, 85, d), hz = clamp(1 - d / 60);
      const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, mix(TOP, d)); bg.addColorStop(1, mix(BOT, d)); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      /* 海の上の光。もぐると、上へ去っていく */
      const sy = (nar ? 176 : 92) - d * sc; if (d < 60){ g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++){ const x = w * (.1 + i * .15) + 16 * sin(t * .4 + i * 2), a = (.1 + .05 * sin(t * .7 + i * 1.9)) * hz, gr = g.createLinearGradient(0, max(0, sy), 0, h); gr.addColorStop(0, `rgba(210,255,240,${a})`); gr.addColorStop(1, 'rgba(210,255,240,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x, max(-10, sy)); g.lineTo(x + 34 + i * 5, max(-10, sy)); g.lineTo(x + 130 - i * 30, h); g.lineTo(x - 30 - i * 30, h); g.fill(); } g.restore(); }
      if (sy > -80){ g.fillStyle = '#f3ead2'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, sy); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, sy + 5 * sin(x * .018 + t * .9) + 3 * sin(x * .041 - t * 1.3)); g.lineTo(w, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2.5; g.beginPath(); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, sy + 5 * sin(x * .018 + t * .9) + 3 * sin(x * .041 - t * 1.3)); g.stroke();
        /* 小舟 */ g.fillStyle = '#1c2b3a'; const bw = nar ? 46 : 78; g.beginPath(); g.moveTo(RX - bw, sy - bw * .26); g.quadraticCurveTo(RX - bw * .7, sy + bw * .22, RX, sy + bw * .22); g.quadraticCurveTo(RX + bw * .7, sy + bw * .22, RX + bw, sy - bw * .3); g.quadraticCurveTo(RX, sy - bw * .08, RX - bw, sy - bw * .26); g.fill(); }
      /* 海の雪：もぐる速さで、上へ流れる */
      const sa = sm(20, 160, d); if (sa > 0){ g.fillStyle = '#cfe4ee'; for (const [x, y, r, v] of SN){ const yy = mod(y * h - d * sc * (.12 + r * .14) + t * 4 * v, h); g.globalAlpha = sa * (.12 + .3 * v) * (1 - .5 * sm(230, 500, d)); g.fillRect(x * w + 4 * sin(t * .5 + v * 9), yy, r, r); } g.globalAlpha = 1; }
      /* 綱：10メートルごとに結び目 */
      const rc = mix([[0, [255, 246, 214]], [100, [150, 190, 210]], [500, [70, 96, 118]]], d); g.strokeStyle = rc; g.lineWidth = 2.5; g.beginPath(); g.moveTo(RX, max(0, sy)); g.lineTo(RX, LY - 24); g.stroke(); g.fillStyle = rc; for (let m = ceil((d - LY / sc) / 10) * 10; m <= d; m += 10){ if (m < 0) continue; const y = LY - 24 - (d - m) * sc; if (y > max(0, sy) && y < LY - 30) g.fillRect(RX - 5, y - 2, 10, 4); }
      /* まわりの生き物は、灯りをつけるまで描かない。見えるのは、まん中のエビの影だけ */
      
      if (bk < 1) put(g, 0, 0, t, 0); if (bk > 0){ g.globalAlpha = bk; put(g, 0, 1, t, 0); g.globalAlpha = 1; }
      /* 灯り：届く範囲だけ、赤い絵を見せる */
      if (on > 0){ const R = (nar ? 380 : 620) * on, fl = 1 - .02 * sin(t * 2.1); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, w, h); tg.fillStyle = '#0b3a4d'; tg.fillRect(0, 0, w, h); const gl = tg.createRadialGradient(RX, LY, 0, RX, LY, R * .75); gl.addColorStop(0, 'rgba(255,240,196,.95)'); gl.addColorStop(.09, 'rgba(255,226,160,.5)'); gl.addColorStop(.4, 'rgba(96,170,170,.3)'); gl.addColorStop(1, 'rgba(11,58,77,0)'); tg.fillStyle = gl; tg.fillRect(0, 0, w, h); for (let i = WHO.length - 1; i >= 0; i--) put(tg, i, 0, t, 0); tg.fillStyle = '#ffeec4'; for (const [x, y, r, v] of SN) tg.fillRect(x * w + 4 * sin(t * .5 + v * 9), mod(y * h - 500 * sc * (.12 + r * .14) + t * 4 * v, h), r * 1.2, r * 1.2);
        tg.globalCompositeOperation = 'destination-in'; const mk = tg.createRadialGradient(RX, LY, 0, RX, LY, R * fl); mk.addColorStop(0, '#000'); mk.addColorStop(.62, 'rgba(0,0,0,.96)'); mk.addColorStop(1, 'rgba(0,0,0,0)'); tg.fillStyle = mk; tg.fillRect(0, 0, w, h); g.drawImage(tmp, 0, 0, w, h); }
      /* 灯りの箱 */
      const lk = nar ? .74 : 1; g.save(); g.translate(RX, LY); g.scale(lk, lk); g.strokeStyle = rc; g.lineWidth = 3; g.beginPath(); g.arc(0, -20, 8, PI, TAU); g.stroke(); g.fillStyle = mix([[0, [40, 54, 66]], [500, [22, 34, 46]]], d); g.fillRect(-17, -20, 34, 8); g.fillRect(-17, 16, 34, 8); for (const x of [-15, -2, 11]) g.fillRect(x, -14, 4, 32); if (on > 0){ g.fillStyle = `rgba(255,246,214,${on})`; g.fillRect(-11, -12, 9, 28); g.fillRect(2, -12, 9, 28); } g.restore();
      /* 深さの数字 */
      const s = String(round(d)), col = mix([[0, [24, 50, 66]], [3, [24, 50, 66]], [9, [255, 255, 255]], [500, [255, 255, 255]]], nar ? d * .6 : d * .8); g.save(); g.strokeStyle = col; g.lineWidth = nar ? 2.4 : 3.2; g.lineCap = g.lineJoin = 'round'; g.translate(NX, NY); for (const ch of s){ g.save(); g.beginPath(); g.scale(NH, NH); DG[ch](g); g.restore(); g.stroke(); g.translate(NH * .74, 0); } g.font = `400 ${NH * .16}px ${GO}`; g.fillStyle = col; g.fillText('m', -NH * .04, NH); g.restore();
      ps[0].style.color = `rgb(${[24, 255, 255].map((v, i) => round(lerp([14, 44, 58][i], 255, sm(6, 14, d))))})`; S.box.style.setProperty('--ub', d < 10 ? '#031019' : '#fff'); say(ps, T, W0, .3); };
  }) };

Object.assign(IT.umi, {
  desc:'まっ赤なエビが、綱につるした灯りといっしょに海へもぐります。左の細い大きな数字が深さです。30メートルで赤がくすみ、100メートルでは、同じエビが黒い影になります（ここが変わり目）。500メートルでは、背景の黒にとけて、ほとんど見えません。最後に灯りをつけると、エビは最初の赤にもどり、それまで見えなかったクラゲや魚が現れ、みんな赤かったと分かります。形も大きさも変えず、色だけで話を進めます。水族館の案内、科学の読み物、「見方を変えると見える」という商品の説明などに向きます。',
  recipe:[['組み方', '右にエビ（画面の幅の約55%）、左に深さの数字。エビの大きさと場所は、最後まで変えない'], ['数字', '高さ178px、線3.2pxの細い字。単位の m は28px、文は23px。およそ 8：1.3：1'], ['時間', '0.8秒で動き出す／2.6秒で30m／4.6秒で100m／7.8秒で500m／1.7秒の暗い間／9.5秒に灯り。全14秒'], ['赤から黒', '深さ12mから変わり始め、85mで真っ黒。赤い絵と黒い絵を、同じ場所で重ねて入れかえる'], ['灯り', '0.7秒で半径620pxまで広がる（スマホは380px）。円のまん中62%まではっきり、外へ向けて消える'], ['スクロールに割り当てる時', '送った量を深さにする。0〜100mに画面2枚ぶん、100〜500mに2枚ぶん、暗い間に半分、灯りは押すボタンにする'], ['色', '浅い海 #5ed6d6 → 30m #168eb8 → 100m #105492 → 500m #030e1e。赤 #e01f14 の1色だけ、灯り #ffe2a0']],
  reduce:'灯りがつき、赤い生き物が見えている最後の1枚で止めます。深さのボタンを押すと、その深さの絵にすぐ変わります。',
  prompt:`赤いエビが海へもぐり、深くなると黒く見え、灯りをつけると赤にもどる画面を作ってください。

・組み方：右に、体を丸めた赤いエビを1ぴき大きく（画面の幅の約55%）。左上に、深さの数字を細い線（3.2px）で高さ178px。その下に短い文を1行（23px）。
・エビは最初から最後まで、同じ場所・同じ大きさ。変わるのは色と、まわりの海だけ。
・上から綱が1本たれ、先に四角いランプがついている。綱には10mごとに結び目。もぐると、結び目が上へ流れる。
・海の色：0m #5ed6d6 → 30m #168eb8 → 100m #105492 → 500m #030e1e。0mでは、画面の上に水面と小舟を見せる。
・エビの色：深さ12mから少しずつ赤がくすみ、85mで黒い影になる。輪かくは変えない。
・進み方：2.6秒で30m、4.6秒で100m、7.8秒で500m。ここで1.7秒、ほとんど真っ黒のまま待つ。
・9.5秒でランプをつける。ランプをまん中に、0.7秒で円く光を広げる。光の届く所だけ、赤い絵を見せる。まわりの暗がりに、赤いクラゲ・魚・小さいエビもいたと、ここで初めて分かるようにする（灯りの前には、影も見せない）。
・文：「赤いエビが、もぐる。」「赤い色から、先に消える。」「黒いエビになった。」「もう、だれにも見つからない。」「灯りを、つけるまでは。」
・ボタン：0m・30m・100m・500m・灯り。押すと、間の深さを通りながら移る。自動でも14秒で進み、押したら自動をやめる。
・動きを減らす設定では、灯りがついた1枚で止める。
・入れない物：泡のかざり、深さの目もりの棒、生き物の名札、光る文字。`,
  code:`// 同じ形の「赤い絵」と「黒い絵」を用意し、深さで重ね方を変える
const black = smoothstep(12, 85, depth);          // 12mから変わり、85mで真っ黒
ctx.globalAlpha = 1;      ctx.drawImage(redShrimp, x, y);
ctx.globalAlpha = black;  ctx.drawImage(blackShrimp, x, y);

// 灯り：赤い絵だけの1枚を作り、円の形に切りぬいてから重ねる
lit.globalCompositeOperation = 'source-over';
lit.clearRect(0, 0, W, H);
drawAllCreatures(lit, 'red');
lit.globalCompositeOperation = 'destination-in';   // これから描く形の所だけ残る
const m = lit.createRadialGradient(lampX, lampY, 0, lampX, lampY, 620 * on);
m.addColorStop(.62, 'rgba(0,0,0,.96)');
m.addColorStop(1, 'rgba(0,0,0,0)');
lit.fillStyle = m; lit.fillRect(0, 0, W, H);
ctx.drawImage(litCanvas, 0, 0, W, H);` });
NOTE.umi = { verify:'赤い光は水に吸われやすく、深い海にはほとんど届きません。そのため、赤い生き物は深い所では黒く見えます。赤い光は、100メートルの深さには届かないとされています。色が変わり始める深さや速さ、海の明るさは、見やすいように決めた値です。生き物の形と集まり方も架空です。', source:[['NOAA Ocean Exploration：Why are so many deep-sea animals red in color?', 'https://oceanexplorer.noaa.gov/facts/red-color.html']], checked:CK };

/* ---------- ひと粒 ---------- 茶わんに残ったごはん粒から、食卓・家・雪の田んぼまで引き、去年の秋へもどって、その粒が実った稲穂を見せる */
IT.hitotsubu = { name:'茶わんに残した、ひと粒。引いていくと田んぼまで続いていた', en:'One Grain Left', h:540, wide:true, tags:['上から見る', '引くカメラ', 'ごはん', '季節'],
  init:(el) => story(el, 'hitotsubu', { end:14, poster:4.7, names:[[0, '茶わんに残ったひと粒'], [2, '茶わん'], [3.1, '家族の食卓'], [5.2, '雪のつもった家'], [6.2, '雪の田んぼ'], [7.6, '去年の秋の田んぼ'], [9.2, '稲穂'], [10.5, 'からがむけた玄米'], [11.3, '白いごはん粒'], [12.6, '茶わんの、ひと粒'], [13.7, 'からになった茶わん']] }, `
    <h3 class="mx-u-story-sr">茶わんに残した、ひと粒の話</h3>
    <div class="ln"><p>ひと粒、のこした。</p><p>四人で食べた、朝ごはん。</p><p>家のまわりは、雪の田んぼ。</p><p>去年の秋まで、もどすと、</p><p>ここで実った、ひと粒だった。</p><p>むいて、みがいて、炊いて、</p><p>ごちそうさま。</p></div>
    <input class="mx-u-story-r" type="range" aria-label="見る高さと時間">`, (S) => {
    const { w, h, dpr:D, nar, $$ } = S, CX = w / 2, CY = nar ? (h - 92) / 2 : (h - 104) / 2, U = nar ? w / 520 : h / 540, C = { shu:'#c8321f', shu2:'#a82315', shu3:'#dd4a30', kome:'#fffdf5', ki:'#b9834a', ki2:'#a9743d', tat:'#c3c48a', tat2:'#b7b87c', her:'#3d4a33', kaw:'#4a5560', kaw2:'#5d6a76', wak:'#8fb646', wak2:'#7aa438', kin:'#e2ae3c', kin2:'#d39a2a', dai:'#f3ecd8' };
    const mixC = (a, b, k) => { const f = (c) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), p = f(a), q = f(b); return `rgb(${p.map((v, i) => round(lerp(v, q[i], k)))})`; };
    /* ひと粒：この大きさを1とする（長さ 300） */
    const NEAR = Math.log(nar ? 2.1 : 2.6), kome = (g, a = 1, iro = C.kome, kage) => { g.save(); g.globalAlpha *= a; g.beginPath(); g.moveTo(-148, 16); g.bezierCurveTo(-150, -44, -70, -76, 20, -72); g.bezierCurveTo(96, -68, 128, -54, 134, -34); g.bezierCurveTo(122, -26, 122, -10, 144, 2); g.bezierCurveTo(142, 46, 70, 74, -20, 72); g.bezierCurveTo(-90, 70, -146, 56, -148, 16); g.closePath(); g.fillStyle = iro; g.fill(); g.save(); g.clip(); if (kage){ g.fillStyle = kage; g.beginPath(); g.ellipse(128, -14, 34, 26, .5, 0, TAU); g.fill(); g.globalAlpha *= .45; } g.fillStyle = 'rgba(196,184,150,.36)'; g.beginPath(); g.moveTo(-160, 24); g.bezierCurveTo(-90, 52, 60, 46, 160, 0); g.lineTo(160, 90); g.lineTo(-160, 90); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(-40, -40, 58, 9, -.1, 0, TAU); g.fill(); g.strokeStyle = 'rgba(176,160,120,.34)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-134, 2); g.bezierCurveTo(-70, -22, 40, -24, 112, -12); g.moveTo(-124, 34); g.bezierCurveTo(-60, 22, 40, 22, 122, 24); g.stroke(); g.restore(); g.restore(); };
    const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }, rr = (g, x, y, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, a, b, r); g.fill(); };
    /* 茶わん。単位：口の半径 1000。ひと粒のある底が (0, 0)。少し手前から見下ろすので、口は上へずれ、手前に胴の十草（たてじま）と高台が見える */
    const owan = (g) => { g.fillStyle = 'rgba(60,30,10,.28)'; g.beginPath(); g.ellipse(90, 520, 900, 400, 0, 0, TAU); g.fill();
      g.fillStyle = '#d9c7a2'; g.beginPath(); g.moveTo(-430, 640); g.lineTo(-400, 800); g.quadraticCurveTo(0, 900, 400, 800); g.lineTo(430, 640); g.fill(); g.fillStyle = 'rgba(90,50,20,.35)'; g.beginPath(); g.moveTo(-430, 660); g.quadraticCurveTo(0, 790, 430, 660); g.lineTo(424, 720); g.quadraticCurveTo(0, 850, -424, 720); g.fill();
      const body = () => { g.beginPath(); g.moveTo(-1000, -420); g.bezierCurveTo(-990, 180, -760, 560, -440, 680); g.quadraticCurveTo(0, 800, 440, 680); g.bezierCurveTo(760, 560, 990, 180, 1000, -420); g.closePath(); }; body(); g.fillStyle = '#fbf2de'; g.fill(); g.save(); body(); g.clip(); g.strokeStyle = C.shu; for (let i = -9; i <= 9; i++){ const a = i / 9 * 1.45; g.lineWidth = 16 + 34 * cos(a); g.beginPath(); g.moveTo(sin(a) * 1000, -420 + cos(a) * 820); g.quadraticCurveTo(sin(a) * 860, 120 + cos(a) * 480, sin(a) * 440, 640 + cos(a) * 110); g.stroke(); } const q = g.createLinearGradient(-1000, 0, 1000, 0); q.addColorStop(0, 'rgba(90,40,10,.05)'); q.addColorStop(.6, 'rgba(90,40,10,0)'); q.addColorStop(1, 'rgba(90,40,10,.42)'); g.fillStyle = q; g.fillRect(-1000, -500, 2000, 1400); g.restore();
      const el = (x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); }; el(0, -420, 1000, 860, '#c9b48a'); el(0, -432, 992, 848, '#fff6e2'); el(0, -420, 930, 796, '#97200f');
      g.save(); g.beginPath(); g.ellipse(0, -420, 930, 796, 0, 0, TAU); g.clip(); const d = g.createRadialGradient(40, 10, 260, 40, -180, 1040); d.addColorStop(0, '#cf3823'); d.addColorStop(.42, C.shu); d.addColorStop(.75, '#ab2716'); d.addColorStop(1, '#7c150b'); el(150, -300, 960, 800, d); el(0, 14, 372, 268, '#a82315'); el(0, 20, 362, 256, '#d6432d'); g.strokeStyle = 'rgba(255,220,200,.5)'; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.ellipse(20, -400, 800, 660, 0, .35, 1.05); g.stroke(); g.restore(); };
    const hashi = (g, x, y, r, len) => { g.save(); g.translate(x, y); g.rotate(r); for (const o of [-34, 34]){ g.fillStyle = '#3b1a12'; g.beginPath(); g.moveTo(-len / 2, o * .6 - 9); g.lineTo(len / 2, o - 20); g.lineTo(len / 2, o + 20); g.lineTo(-len / 2, o * .6 + 9); g.fill(); g.fillStyle = C.kin; g.fillRect(len * .3, o - 19, 40, 38); } g.restore(); };
    /* 食卓。単位：茶わんの半径を 120 とした広さ */
    const oke = (g, x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); f(g); g.restore(); };
    const shoku = (g) => { rr(g, -748, -672, 1520, 1040, 60, 'rgba(50,30,10,.3)'); rr(g, -760, -700, 1520, 1040, 60, C.ki); g.save(); g.beginPath(); g.roundRect(-760, -700, 1520, 1040, 60); g.clip(); g.strokeStyle = C.ki2; g.lineWidth = 7; for (let i = 0; i < 13; i++){ const y = -680 + i * 82; g.beginPath(); g.moveTo(-760, y); g.bezierCurveTo(-300, y + 26 * sin(i), 200, y - 30 * cos(i * 2), 760, y + 10); g.stroke(); } g.restore();
      const wan = (x, y) => oke(g, x, y, .12, (g) => owan(g)); const shiru = (x, y) => { circ(g, x + 4, y + 8, 98, 'rgba(60,30,10,.25)'); circ(g, x, y, 96, '#2b1712'); circ(g, x, y, 82, '#8c4a22'); circ(g, x - 14, y + 8, 14, '#f1e4c2'); circ(g, x + 22, y - 18, 12, '#f1e4c2'); circ(g, x + 10, y + 30, 8, '#4f7a35'); };
      wan(562, -130); wan(60, -470); wan(-562, -130); shiru(250, 70); shiru(-168, -510); shiru(-590, 90); shiru(590, -390);
      for (const [x, y, r] of [[20, 200, 0], [715, -170, -PI / 2], [-60, -674, PI], [-722, -110, PI / 2]]) oke(g, x, y, .13, (g) => hashi(g, 0, 0, r, 1700));
      /* 焼き魚・たまご・つけもの */ oke(g, -240, -290, 1, (g) => { g.rotate(-.1); rr(g, -178, -62, 366, 132, 62, 'rgba(60,30,10,.22)'); rr(g, -182, -70, 366, 132, 62, '#dfe8ea'); g.fillStyle = '#6f7f86'; blob(g, [[-140, 4], [-80, -30], [40, -30], [110, 0], [40, 28], [-80, 30]]); g.fill(); g.beginPath(); g.moveTo(96, 0); g.lineTo(150, -30); g.lineTo(140, 28); g.fill(); g.strokeStyle = '#3f4c52'; g.lineWidth = 5; for (const q of [-50, -10, 30]){ g.beginPath(); g.moveTo(q, -20); g.lineTo(q + 16, 18); g.stroke(); } circ(g, -112, -6, 6, '#20282c'); });
      oke(g, 330, -300, 1, (g) => { circ(g, 5, 9, 112, 'rgba(60,30,10,.22)'); circ(g, 0, 0, 110, '#2f4f73'); circ(g, 0, 0, 92, '#e9efe9'); for (const [x, y] of [[-42, -20], [14, -34], [36, 22], [-20, 34]]) rr(g, x - 28, y - 18, 56, 38, 12, '#f0c033'); }); oke(g, 70, -290, 1, (g) => { circ(g, 4, 8, 84, 'rgba(60,30,10,.22)'); circ(g, 0, 0, 82, '#dfe8ea'); for (let i = 0; i < 7; i++) circ(g, 40 * cos(i), 40 * sin(i), 21, i % 2 ? '#7a3f7c' : '#9a5b9b'); }); };
    /* 畳の部屋（食卓のまわり） */
    const heya = (g) => { g.fillStyle = '#eef2f2'; g.fillRect(-40000, -40000, 80000, 80000); g.fillStyle = '#6b4a2c'; g.fillRect(-4400, -5400, 8800, 10800); for (let j = -3; j < 8; j++) for (let i = -1; i < 4; i++){ const x = -2550 + i * 1700, y = -2437 + j * 975; g.fillStyle = (i + j) % 2 ? C.tat : C.tat2; g.fillRect(x, y, 1690, 965); g.fillStyle = C.her; g.fillRect(x, y, 1690, 44); g.fillRect(x, y + 921, 1690, 44); } for (const [x, y, c] of [[0, 930, '#2f5f7e'], [1790, -300, '#d9952b'], [120, -1660, '#7c4b6d'], [-1790, -300, '#5e7f45']]) { rr(g, x - 178, y - 160, 372, 344, 60, 'rgba(50,40,10,.25)'); rr(g, x - 186, y - 172, 372, 344, 60, c); circ(g, x, y, 20, 'rgba(255,255,255,.5)'); } };
    /* 屋根：部屋をおおう */
    const yane = (g, ro, yu = 0) => { if (ro < 1){ for (const q of [-1, 1]){ g.save(); g.translate(0, q * (1 - ro) * 3600); g.beginPath(); g.rect(-3700, q < 0 ? -2700 : 130, 7400, q < 0 ? 2830 : 2700); g.clip(); yane(g, 1, yu); g.restore(); } return; } g.fillStyle = 'rgba(40,40,20,.3)'; g.fillRect(-3300, -2350, 7000, 5200); g.fillStyle = C.kaw; g.fillRect(-3500, -2600, 7000, 5200); g.fillStyle = C.kaw2; g.fillRect(-3500, -2600, 7000, 2600); g.strokeStyle = 'rgba(25,32,40,.55)'; g.lineWidth = 46; g.beginPath(); for (let x = -3300; x < 3500; x += 330){ g.moveTo(x, -2600); g.lineTo(x, 2600); } g.stroke(); g.lineWidth = 16; g.beginPath(); for (let y = -2400; y < 2600; y += 300){ g.moveTo(-3500, y); g.lineTo(3500, y); } g.stroke(); if (yu > 0){ g.save(); g.globalAlpha *= yu; /* 雪：棟のそばと軒先は瓦が出ている。雪の上にも、瓦の列のうねが見える */ for (const q of [-1, 1]){ g.fillStyle = q < 0 ? '#f7f9f8' : '#e3eaee'; g.beginPath(); g.moveTo(-3380, q * 2330); for (let i = 0; i <= 84; i++) g.lineTo(-3380 + i * 80.5, q * (560 + 150 * sin(i * .31) + 70 * sin(i * .83))); for (let i = 84; i >= 0; i--) g.lineTo(-3380 + i * 80.5, q * (2230 + 90 * sin(i * .47))); g.closePath(); g.fill(); } g.strokeStyle = '#c3ced6'; g.lineWidth = 30; g.beginPath(); for (let x = -2970; x < 3300; x += 330) for (const q of [-1, 1]){ g.moveTo(x, q * 860); g.lineTo(x, q * 2080); } g.stroke(); g.restore(); } g.fillStyle = '#2e363e'; g.fillRect(-3560, -130, 7120, 260); g.fillStyle = '#7f8c98'; g.fillRect(-3560, -130, 7120, 70); };
    /* 田んぼ：家を1とした地図。まん中に家と庭 */
    const TA = (() => { const r = rng(12), o = []; for (let j = -6; j < 6; j++) for (let i = -6; i < 6; i++){ if ((i === -1 || i === 0) && (j === -1 || j === 0)) continue; const x = i * 640 + (j % 2 ? 60 : 0), y = j * 460; o.push([x + 14, y + 14, 612 - (r() * 40), 432, r(), r()]); } return o; })();
    const michi = (g, k) => { const yuki = 1 - sm(.1, .8, k); g.save(); g.rotate(-.15); g.fillStyle = mixC('#c3c4bd', '#b98f45', k); g.fillRect(-4200, -3000, 8400, 6000); for (const [x, y, a, b, s, u] of TA){ g.fillStyle = mixC(s < .5 ? '#f5f7f5' : '#e6ecee', s < .5 ? C.kin : C.kin2, clamp(k * 1.5 - u * .5)); g.beginPath(); g.roundRect(x, y, a, b, 16); g.fill(); g.strokeStyle = mixC('#b9b49c', '#b57f1c', clamp(k * 1.5 - u * .5)); g.setLineDash(k < .5 ? [16, 26] : []); g.globalAlpha *= .5; g.lineWidth = 6; g.beginPath(); for (let q = 1; q < 11; q++){ g.moveTo(x + 14, y + q * b / 11); g.lineTo(x + a - 14, y + q * b / 11); } g.stroke(); g.setLineDash([]); g.globalAlpha /= .5; }
      g.strokeStyle = '#58a4bd'; g.lineWidth = 60; g.lineCap = 'round'; g.beginPath(); g.moveTo(-3600, 1240); g.bezierCurveTo(-1800, 700, -900, 1500, 300, 1180); g.bezierCurveTo(1500, 860, 2200, 1500, 3600, 1080); g.stroke(); g.strokeStyle = mixC('#d8d6cc', '#e9dcb4', k); g.lineWidth = 40; g.beginPath(); g.moveTo(690, -3000); g.lineTo(690, 3000); g.moveTo(-3600, -476); g.lineTo(3600, -476); g.stroke(); g.restore(); if (yuki > 0){ g.save(); g.globalAlpha *= yuki; g.fillStyle = '#9aa3a6'; for (let i = 0; i < 11; i++){ g.beginPath(); g.ellipse(-30 + 20 * sin(i * .7) + (i % 2 ? 16 : -16), 420 + i * 62, 11, 18, .2, 0, TAU); g.fill(); } g.restore(); }
      rr(g, -560, -390, 1160, 780, 60, mixC('#f1f3f0', '#d8c892', k)); for (const [x, y, s] of [[-450, -270, 74], [-470, -120, 60], [-440, 250, 84], [-300, 300, 62], [470, 280, 70], [500, -280, 58]]){ /* 真上から見た木：葉のかたまりが寄り集まった形。雪は、かたまりごとにのる */ circ(g, x + 12, y + 16, s, 'rgba(40,50,10,.3)'); const ha = [...Array(7)].map((_, i) => [x + cos(i / 7 * TAU + x) * s * .56, y + sin(i / 7 * TAU + x) * s * .56, s * (.42 + .1 * sin(i * 3))]); circ(g, x, y, s * .6, '#3f6b35'); ha.forEach((q, i) => circ(g, ...q, i % 2 ? '#3f6b35' : '#4a7a3e')); circ(g, x - s * .1, y - s * .1, s * .36, '#57874a'); if (yuki > 0){ g.save(); g.globalAlpha *= yuki; ha.forEach(([a, b, r], i) => { if (i % 3) circ(g, a - r * .12, b - r * .16, r * .66, '#fbfcfa'); }); circ(g, x - s * .1, y - s * .12, s * .3, '#fbfcfa'); g.restore(); } } };
    /* 稲穂：画面いっぱいの1本。まん中の1粒が続く */
    const momi = (g, x, y, r, s, c, k = 1) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.strokeStyle = c[2]; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(130, 0); g.quadraticCurveTo(250, -20, 360, -10 + 40 * k); g.stroke(); g.fillStyle = c[0]; g.beginPath(); g.moveTo(-160, 0); g.bezierCurveTo(-120, -96, 70, -100, 160, 0); g.bezierCurveTo(70, 100, -120, 96, -160, 0); g.fill(); g.strokeStyle = c[1]; g.lineWidth = 9; g.beginPath(); g.moveTo(-150, 0); g.quadraticCurveTo(0, -22, 154, 0); g.moveTo(-136, 26); g.quadraticCurveTo(0, 52, 128, 24); g.stroke(); g.restore(); };
    const HO = (() => { const r = rng(6), o = []; for (let i = -7; i < 9; i++) for (const q of [-1, 1]){ if (i === 0 && q === 1) continue; o.push([i * 215 + (q > 0 ? 0 : 110), q * (118 + 34 * r()) + i * i * 7, q * .34 + i * .035, .9 + .15 * r()]); } return o; })();
    const ho = (g, k) => { const c = ['#e6ae3a', '#96620f', '#c08a22']; g.strokeStyle = c[1]; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(-2600, 330); g.quadraticCurveTo(-600, -60, 0, -118); g.quadraticCurveTo(900, -170, 1900, 330); g.stroke(); HO.forEach(([x, y, r, s], i) => momi(g, x, y - 118, r, s, i % 3 ? c : ['#f0c25a', c[1], c[2]])); };
    /* 高さ：それぞれの絵の、1単位が何画素か（対数でなめらかに引く） */
    const Z = nar ? [[0, -.3], [1.1, -.3], [2.5, -1.75], [3.7, -2.95], [4.6, -3.45], [4.9, -3.46], [6.7, -5.6], [8.8, -5.7]] : [[0, -.3], [1.1, -.3], [2.5, -1.75], [3.9, -3.62], [4.9, -3.7], [6.7, -6.02], [8.8, -6.12]], z = (T) => track(Z, T, ease.inOutSine), ps = $$('.ln p'), W0 = [[-1, 2.6], [2.8, 5], [5.2, 6.95], [7.1, 8.95], [9.2, 10.65], [10.8, 12.45], [12.75, 99]];
    /* 稲穂の後ろ：金色の田を、平らな面とうねだけで残す */ const tanbo = (g, a) => { g.fillStyle = '#a8741d'; g.fillRect(-w, -h, w * 2, h * 2); if (a <= 0) return; g.globalAlpha = a; g.strokeStyle = '#bd8a2c'; g.lineWidth = 20 * U; for (let i = -14; i < 15; i++){ g.beginPath(); g.moveTo(i * 58 * U - h * .3, -h); g.lineTo(i * 58 * U + h * .3, h); g.stroke(); } g.globalAlpha = 1; };
    const at = (g, s, f) => { g.save(); g.scale(s, s); f(g); g.restore(); };
    S.draw = (T, dt, t) => { const g = S.g, k = sm(7.1, 8.3, T), dive = pr(T, 8.45, .8, ease.inCubic), up = T >= 9.25, mus = pr(T, 10.2, .6, ease.inOutCubic), togi = sm(11, 11.4, T), taku = sm(11.4, 11.8, T), inn = pr(T, 11.8, .4, ease.inCubic), back = pr(T, 12.2, .75, ease.inOutCubic), e = exp(z(T)) * U; g.fillStyle = C.shu; g.fillRect(0, 0, w, h); g.save(); g.translate(CX, CY);
      /* 茶わんの半径 1000 は、粒の長さ300に対する大きさ。食卓は 1000/120 倍、田んぼは 屋根 7000 → 560 */
      const bowl = (s, f) => at(g, s, (g) => owan(g));
      if (!up){ const T1 = 1000 / 120, T2 = 7000 * T1 / 560, RF = .66, ez = e * (1 + dive * 5);
        const ro = pr(T, 4.95, .6, ease.inOutCubic); if (ro >= 1) at(g, ez * T2 * RF, (g) => michi(g, k));
        if (ro < 1){ at(g, e * T1 * .5, (g) => heya(g)); at(g, e * T1, (g) => shoku(g)); } if (ro < 1){ bowl(e); at(g, e, (g) => kome(g)); }
        if (ro > 0) at(g, ez * T1 * RF, (g) => yane(g, ro, 1 - sm(.1, .8, k)));
        if (dive > .5){ g.globalAlpha = sm(.5, 1, dive); tanbo(g, 0); g.globalAlpha = 1; }
      } else if (back <= 0){ /* 稲穂。まん中のもみのからがむけて、うす茶色の玄米が出る → みがくと白くなる → 炊くと、ふっくらする。粒はずっと画面のまん中 */
        const s0 = lerp(.26, 1, pr(T, 9.25, .85, ease.outCubic)) * U, zi = exp(inn * NEAR); g.save(); g.scale(zi, zi); tanbo(g, pr(T, 9.25, .4));
        const rot = lerp(.35, 0, sm(9.25, 10, T)) + .012 * sin(t * 1.2) * (1 - mus), c = ['#f3c964', '#96620f', '#c08a22']; g.save(); g.rotate(rot); at(g, s0, (g) => ho(g, 1)); if (mus > 0){ g.globalAlpha = .3 * mus; g.fillStyle = '#6b4310'; g.fillRect(-w, -h, w * 2, h * 2); g.globalAlpha = 1; }
        if (mus <= 0) momi(g, 0, 0, 0, s0 * 1.02, c); else at(g, U, (g) => { const f = lerp(.86, 1, taku); g.save(); g.scale(lerp(.93, 1, taku), f); if (togi < 1) kome(g, 1, '#e2bd88', '#a9743a'); if (togi > 0){ g.save(); g.beginPath(); g.rect(-170, -100, 340 * togi, 200); g.clip(); kome(g); g.restore(); } g.restore();
          /* ぬか：みがいた所から、茶色の粉が落ちる */ if (togi > 0 && togi < 1){ const r = rng(5); g.fillStyle = '#c99a5b'; for (let i = 0; i < 26; i++){ const q = togi * 1.5 - r() * .9, x = -150 + 300 * r(); if (q > 0 && q < .8){ g.beginPath(); g.arc(x, 60 + q * 190, 3 + 5 * r(), 0, TAU); g.fill(); } } }
          /* 湯気 */ if (taku > 0){ g.strokeStyle = 'rgba(255,253,245,.85)'; g.lineCap = 'round'; g.lineWidth = 9; g.globalAlpha = sin(PI * min(1, taku * .9)) ; for (const x of [-80, 0, 80]){ g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(x + 15 * sin(i * .7 + T * 5), -105 - i * 8 * taku); g.stroke(); } g.globalAlpha = 1; } });
        /* から：2枚のうすい皮が、左右へむけて落ちる */
        if (mus > 0 && mus < 1) for (const q of [-1, 1]){ g.save(); g.globalAlpha = 1 - sm(.75, 1, mus); g.translate(q * (30 + 250 * mus) * U * (nar ? .55 : 1), (-10 + 300 * mus * mus) * U); g.rotate(q * 1.5 * mus); g.beginPath(); g.rect(-400 * U, q < 0 ? -300 * U : -4 * U, 900 * U, 304 * U); g.clip(); momi(g, 0, 0, 0, s0 * 1.02, c); g.restore(); }
        g.restore(); g.restore(); const aka = sm(.45, 1, inn); if (aka > 0){ g.globalAlpha = aka; g.fillStyle = '#d6432d'; g.fillRect(-w, -h, w * 2, h * 2); g.globalAlpha = 1; at(g, U * zi, (g) => kome(g)); }
      } else { /* 粒の大きさと場所を変えずに、まわりだけが茶わんの底の赤になっている。そこから引くと、はじめのひと粒。はしがつまんで、からになる */
        const bz = U * exp(lerp(NEAR, Math.log(nar ? .2 : .19), back)), dy = 235 * bz * sm(.5, 1, back); g.translate(0, dy); g.fillStyle = C.ki; g.fillRect(-w, -h * 2, w * 2, h * 4); g.strokeStyle = C.ki2; g.lineWidth = 3; for (let i = -9; i < 9; i++){ g.beginPath(); g.moveTo(-w, i * 44 * U); g.bezierCurveTo(-w * .2, i * 44 * U + 12 * sin(i), w * .2, i * 44 * U - 14 * cos(i * 2), w, i * 44 * U + 4); g.stroke(); }
        const far = 3400 * (1 - pr(T, 12.65, .4) + pr(T, 13.42, .4, ease.inCubic)), up2 = 150 * pr(T, 13.08, .22), A = .75, tip = [80 + cos(A) * far, 10 + sin(A) * far - up2], rest = pr(T, 13.75, .25);
        at(g, bz, (g) => { owan(g); if (back < .5){ g.globalAlpha = 1 - sm(0, .5, back); g.fillStyle = '#d6432d'; g.beginPath(); g.ellipse(0, -420, 930, 796, 0, 0, TAU); g.fill(); g.globalAlpha = 1; } g.save(); if (T > 13.06) g.translate(tip[0] - 80, tip[1] - 10); if (T < 13.8) kome(g); g.restore(); if (T < 13.8) hashi(g, tip[0] + cos(A) * 1050, tip[1] + sin(A) * 1050, A, 2100); else hashi(g, lerp(2900, nar ? 0 : 1560, rest), nar ? 1180 : -200, nar ? .04 : -PI / 2 + .1, 2100); }); }
      g.restore();
      say(ps, T, W0, .3); };
  }) };

Object.assign(IT.hitotsubu, {
  desc:'赤い茶わんの底に残った、まっ白なごはん粒が1つ。そこから上へ引いていくと、四人の朝ごはん、畳の部屋、雪のつもった屋根、一面の雪の田んぼが見えてきます。引ききった所で時間がもどり、白い田んぼが去年の秋の金色に変わります（ここが変わり目）。1本の稲穂へ降りると、もみのからが左右へむけて、うす茶色の玄米が出ます。みがくと白くなり、炊くとふっくらします。その粒に近づき、引くと、茶わんの底の、あのひと粒。はしがつまんで、茶わんはからになります。食べ物の産地の紹介、給食の案内、部品から製品へたどる説明などに向きます。',
  recipe:[['組み方', '真上から見おろす絵。茶わんだけは少し手前から見て、胴のしま模様と高台（底の輪）を見せる。まん中は、いつもひと粒のある場所。下に高さ104pxの赤い帯（スマホは92px）'], ['文字の比', '文33pxの太いゴシック（スマホは18〜19px）。1場面に1行、最長14字。文の無い時間は0.4秒まで。説明は足さない'], ['引く量', '粒の長さ約220pxから、茶わん・食卓・屋根・田んぼまで、約340分の1に縮める（スマホは約220分の1）。等しい時間に等しい割合で縮めると、急に速くならない'], ['時間', '1.1秒止めてから引く／3.9秒で食卓／5〜5.6秒で屋根が閉じる／6.7秒で雪の田んぼ／7.1〜8.3秒で秋へもどる／9.25秒に稲穂／10.2〜10.8秒でからがむける／11〜11.4秒でみがく／11.4〜11.8秒で炊く／12.2秒に粒が大きく1つ／13.1秒ではしがつまむ／14秒で終わり'], ['変わり目', '田んぼは1枚ずつ、ずらして雪の白から金色へ。全部を同時に変えない'], ['場面のつなぎ', '粒へ約2.6倍（スマホは約2.1倍）まで寄り、粒の大きさと場所を変えずに、まわりの色だけを田んぼから茶わんの赤へ替えて、引く。粒の形はずっと見えている'], ['スクロールに割り当てる時', '引く間に画面3枚ぶん、秋へもどる間に1枚ぶん、降りて終わるまでに2枚ぶん'], ['色', '赤 #c8321f、茶わんの生成り #fbf2de、ごはんの白 #fffdf5、木 #b9834a、畳 #c3c48a、雪 #f5f7f5、稲の金 #e2ae3c']],
  reduce:'四人の食卓を真上から見た1枚で止めます。つまみを動かすと、その高さの絵にすぐ変わります。',
  prompt:`茶わんに残ったごはん粒から始まり、田んぼまで引いて、去年の秋までもどり、その粒が実った稲穂を見せる画面を作ってください。

・見る向き：真上から見おろす。画面のまん中に、いつもひと粒がある。
・茶わんだけは、少し手前から見た形にする：生成りの厚いふち、奥ほど暗い赤の内側、底の丸、手前に赤い縦じまの胴と、小さな高台。ただの同心円にしない（皿やふたに見える）。
・絵は平らな色の面だけ。色は赤 #c8321f、生成り #fbf2de、白 #fffdf5、木 #b9834a、畳 #c3c48a、雪 #f5f7f5、金 #e2ae3c。
・場面
  1 赤い茶わんの底に、白い粒が1つ。長さは画面の幅の約2割（スマホは約4割）。1.1秒止める。「ひと粒、のこした。」
  2 止まらずに引く。茶わん、みそ汁、木の食卓、焼き魚とたまご、四人ぶんの座ぶとん、畳。「四人で食べた、朝ごはん。」
  3 雪をのせた屋根が上下から閉じて、庭、足あと、雪の田んぼ、道、川が見える。「家のまわりは、雪の田んぼ。」
  4 時間をもどす。田んぼが1枚ずつ、雪の白から金色に変わり、屋根と木の雪も消える。「去年の秋まで、もどすと、」
  5 田んぼへ降りて、1本の稲穂。後ろは金色の田の平らな面。「ここで実った、ひと粒だった。」まん中のもみの、うすいからが2枚、左右へむけて落ちる（貝のように開かない）。中はうす茶色の玄米 #e2bd88。左から右へみがくと白くなり、茶色の粉が落ちる。湯気が出て、少しふっくらする。「むいて、みがいて、炊いて、」
  6 その粒に寄り、粒はそのままで、まわりの色だけを茶わんの赤に替える。引くと、茶わんの底のひと粒。はしがつまんで持っていき、茶わんはからになる。「ごちそうさま。」
・場面5から6へは、丸く切りぬく切りかえも、白い一面も使わない。粒の形を見せたままつなぐ。
・屋根は、瓦の列と棟、軒先を見せ、雪はその間にのせる。白い四角だけにしない。木の雪は、葉のかたまりごとにのせる。
・引く速さ：大きさを対数で動かす。どの場面でも、同じ割合で小さくなるように見せる。
・下に高さ104pxの赤い帯。文は33pxの太いゴシックを1行だけ。その下につまみ（米粒の形）。
・自動でも14秒で進み、つまみに触れたら自動をやめる。縦のスクロールは止めない。
・スマホ：同じ組み方で、田んぼの引く量を少し減らし、画面のはしに余りを出さない。
・動きを減らす設定では、食卓の1枚で止める。
・入れない物：矢印、産地の地図、数字の説明、写真、ぼかし。`,
  code:`// 引く量は「対数」で決める。1秒ごとに同じ割合で小さくなる
const zoom = track([[0, -.3], [1.1, -.3], [2.5, -1.75], [3.9, -3.62], [4.9, -3.7], [6.7, -6.02]], T);
const scale = Math.exp(zoom);              // 0 → 等倍、-6.02 → 約410分の1

// 外側の大きい絵から順に描き、どれも画面のまん中を中心に縮める
ctx.translate(centerX, centerY);
drawAt(scale * TABLE, room);               // TABLE：茶わんに対する食卓の縮尺
drawAt(scale * TABLE, table);
drawAt(scale, bowl);
drawAt(scale, grain);                      // ひと粒は、いつもまん中

// から：上半分と下半分に切り分けて、左右へむけて落とす
for (const side of [-1, 1]){
  ctx.save();
  ctx.translate(side * (30 + 250 * open), -10 + 300 * open * open);
  ctx.rotate(side * 1.5 * open);
  clipHalf(ctx, side); drawHusk(ctx);
  ctx.restore();
}
drawGrain('#e2bd88');                       // 玄米
clipLeft(ctx, polish); drawGrain('#fffdf5');   // みがいた所まで、白い粒

// 稲穂 → 茶わん：粒は同じ大きさのまま、まわりの色だけを替えてから引く
const near = Math.log(2.6);
if (T < 12.2) drawEar(Math.exp(near * easeIn((T - 11.8) / .4)));
else drawBowl(Math.exp(lerp(near, Math.log(.19), easeInOut((T - 12.2) / .75))));` });
NOTE.hitotsubu = { verify:'家族・家・村は架空です。稲穂や粒は、形が分かるように簡単にした絵で、実際の大きさの比とはちがいます。冬に食べているのは、前の年の秋にとれたお米という設定です。もみすり・精米・炊飯は、1粒の絵で、合わせて2秒ほどに短くしています。実際は、たくさんの粒をまとめて機械などで行います。' };

/* ---------- 夜と朝の電話 ---------- 2つに割れた画面を、黄色い電話の線がまたぐ。線が切れ、すきまがドアになり、最後は1つの画面になる */
IT.denwa = { name:'夜の部屋と朝の部屋。電話が切れて、画面の割れ目がドアになる', en:'Night Side, Morning Side', h:540, wide:true, tags:['分割画面', '電話', '再会', 'ボタン'],
  init:(el) => story(el, 'denwa', { end:14, poster:14, names:[[0, '夜の母と、朝の娘の電話'], [2.8, '話がこじれる'], [5.2, '電話が切れる'], [8.4, '割れ目がドアになる'], [10.1, 'ドアが開く'], [12, '同じ玄関に、二人']] }, `
    <h3 class="mx-u-story-sr">夜の母と、朝の娘の電話</h3>
    <div class="l"><p>もう寝る<i>ところ。</i></p><p>今年も、<i>帰らないの。</i></p><p class="d">おかえり。</p></div>
    <div class="r"><p>こっちは、<i>朝だよ。</i></p><p>仕事が、<i>休めなくて。</i></p><p class="d">ただいま。</p></div>
    <p class="cut" aria-hidden="true">ツー、ツー、ツー</p>
    <div class="bt"><button type="button" data-to="0">電話する</button><button type="button" data-to="6.4" data-on="5.2">切る</button><button type="button" data-to="14" data-on="8.4">会いに行く</button></div>`, (S) => {
    const { w, h, dpr:D, nar, $, $$ } = S, BH = nar ? 62 : 68, H = h - BH, K = nar ? .52 : 1.1, C = { kon:'#1c2760', kon2:'#2b3a80', kon3:'#3d4fa0', momo:'#ffb79c', momo2:'#ffa384', siro:'#fff8f1', ki:'#ffd21f', hada:'#ffdcc6', hada2:'#f3bfa4' };
    const box = (g, x, y, a, b, c) => { g.fillStyle = c; g.fillRect(x, y, a, b); }, line = (g, p, lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    const clock = (g, x, y, r, hr, bg, fg) => { g.fillStyle = bg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); for (let i = 0; i < 12; i += 3){ const a = i / 12 * TAU; line(g, [[x + sin(a) * r * .8, y - cos(a) * r * .8], [x + sin(a) * r * .9, y - cos(a) * r * .9]], r * .07, fg); } const a = hr / 12 * TAU, b = hr * TAU; line(g, [[x, y], [x + sin(a) * r * .5, y - cos(a) * r * .5]], r * .13, fg); line(g, [[x, y], [x + sin(b) * r * .74, y - cos(b) * r * .74]], r * .08, fg); };
    /* 手の場所：受話器を耳に当てる / おろす / 相手へのばす */
    const hand = (up, out) => [lerp(lerp(nar ? 84 : 120, -8, up), nar ? 112 : 150, out), lerp(lerp(-34, -232, up), -112, out)], elb = (up, out) => [lerp(lerp(nar ? 40 : 52, 74, up), 84, out), lerp(lerp(-22, -84, up), -66, out)];
    const hito = (g, m, low, joy) => { const c = m ? { fuku:'#6f82d6', kami:'#e4e8fa', kami2:'#c3cbef' } : { fuku:C.siro, fuku2:'#eadccf', kami:C.kon };
      g.save(); g.translate(0, low); if (!m) blob(g, [[-74, -270], [-60, -330], [0, -346], [40, -330], [30, -220], [-10, -176], [-72, -184]], c.kami);
      g.fillStyle = C.hada2; g.fillRect(-24, -206, 42, 50); g.restore();
      g.fillStyle = c.fuku; g.beginPath(); g.moveTo(-112, 60); g.lineTo(-104, -96); g.quadraticCurveTo(-98, -152, -40, -166); g.lineTo(28, -166); g.quadraticCurveTo(82, -152, 88, -96); g.lineTo(98, 60); g.fill(); g.fillStyle = m ? C.siro : c.fuku2; if (m){ g.beginPath(); g.moveTo(-58, 60); g.lineTo(-52, -84); g.lineTo(62, -84); g.lineTo(70, 60); g.fill(); line(g, [[-50, -84], [-36, -162]], 9, C.siro); line(g, [[58, -84], [26, -162]], 9, C.siro); } else { line(g, [[4, -160], [16, 60]], 5, c.fuku2); for (const y of [-120, -70, -20]){ g.beginPath(); g.arc(28, y, 6, 0, TAU); g.fill(); } }
      g.save(); g.translate(0, low); g.rotate(low * .004); g.fillStyle = C.hada; g.beginPath(); g.moveTo(-50, -262); g.bezierCurveTo(-52, -330, 48, -336, 54, -276); g.lineTo(70, -248); g.lineTo(54, -242); g.bezierCurveTo(54, -204, 34, -186, 2, -188); g.bezierCurveTo(-34, -190, -50, -218, -50, -262); g.fill();
      if (joy > .5) { g.strokeStyle = C.kon; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(34, -250, 8, PI, TAU); g.stroke(); g.beginPath(); g.arc(28, -222, 11, .2, PI - .3); g.stroke(); } else { line(g, low > 5 ? [[25, -248], [42, -245]] : [[34, -258], [34, -248]], low > 5 ? 5 : 8, C.kon); line(g, low > 5 ? [[24, -211], [38, -210]] : [[26, -213], [40, -216]], 5, C.kon); }
      if (m){ blob(g, [[-56, -240], [-62, -300], [-20, -344], [36, -334], [52, -304], [10, -300], [-14, -276], [-26, -238]], c.kami); g.fillStyle = c.kami; g.beginPath(); g.arc(-62, -318, 31, 0, TAU); g.fill(); g.strokeStyle = c.kami2; g.lineWidth = 5; g.beginPath(); g.arc(-62, -318, 16, .5, 4.4); g.stroke(); g.strokeStyle = C.kon; g.lineWidth = 3.5; g.beginPath(); g.arc(37, -251, 15, 0, TAU); g.moveTo(22, -252); g.lineTo(-18, -256); g.stroke(); } else { blob(g, [[-64, -200], [-72, -280], [-40, -340], [18, -346], [58, -316], [60, -290], [22, -300], [-4, -270], [-8, -204], [-34, -186]], c.kami); }
      g.restore(); };
    const ude = (g, m, up, out, ph) => { const [hx, hy] = hand(up, out), [ex, ey] = elb(up, out), c = m ? '#586bc2' : '#eadccf'; if (ph > 0){ g.save(); g.translate(hx + 6, hy); g.rotate(lerp(.2, -.5, up)); g.fillStyle = C.ki; g.globalAlpha = ph; g.beginPath(); g.roundRect(-11, -58, 22, 116, 11); g.fill(); g.beginPath(); g.roundRect(-20, -62, 34, 32, 9); g.roundRect(-20, 30, 34, 32, 9); g.fill(); g.restore(); } line(g, [[-34, -118], [ex, ey], [lerp(ex, hx, .84), lerp(ey, hy, .84)]], 44, c); g.fillStyle = C.hada; g.beginPath(); g.arc(hx, hy, 21, 0, TAU); g.fill(); line(g, [[hx, hy], [hx + 14, hy - 12 + 16 * out]], 14, C.hada); };
    /* 電話の線：くるくる巻いた線。amp が 0 に近いほど、ぴんと張る */
    const cord = (g, pts, amp, lw, turn = 13) => { const p = smooth(pts, 3); let d = 0; g.strokeStyle = C.ki; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => { if (i) d += hypot(x - p[i - 1][0], y - p[i - 1][1]); const a = d / turn * TAU, e = min(1, d / 30); const X = x + cos(a) * amp * e, Y = y + sin(a) * amp * e; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); };
    const mixP = (a, b, k) => a.map((p, i) => [lerp(p[0], b[i][0], k), lerp(p[1], b[i][1], k)]);
    let yoru, asa, soto, geta; const r0 = rng(8), YU = [...Array(46)].map(() => [r0(), r0(), 2 + r0() * 3.5, r0()]), CKY = nar ? 156 : 150, CKR = nar ? 19 : 34;
    S.paint = () => { const W = w / 2 + 2, u = nar ? .5 : 1, b = 104 * u + (nar ? 34 : 0);
      yoru = sheet(W, H, D, (g) => { box(g, 0, 0, W, H, C.kon); box(g, 0, H * .8, W, H, C.kon2); /* 窓と月 */ const a = 30 * u; box(g, a, b, 118 * u, 150 * u, C.kon3); g.fillStyle = C.siro; g.beginPath(); g.arc(a + 76 * u, b + 46 * u, 22 * u, 0, TAU); g.fill(); g.fillStyle = C.kon3; g.beginPath(); g.arc(a + 66 * u, b + 40 * u, 19 * u, 0, TAU); g.fill(); line(g, [[a + 59 * u, b], [a + 59 * u, b + 150 * u]], 5 * u, C.kon); line(g, [[a, b + 75 * u], [a + 118 * u, b + 75 * u]], 5 * u, C.kon); });
      asa = sheet(W, H, D, (g) => { box(g, 0, 0, W, H, C.momo); box(g, 0, H * .8, W, H, C.momo2); const a = W - 148 * u; box(g, a, b, 118 * u, 150 * u, C.siro); g.fillStyle = C.ki; g.beginPath(); g.arc(a + 42 * u, b + 108 * u, 30 * u, 0, TAU); g.fill(); box(g, a, b + 112 * u, 118 * u, 38 * u, '#ffd9c9'); line(g, [[a + 59 * u, b], [a + 59 * u, b + 150 * u]], 5 * u, C.momo); line(g, [[a, b + 75 * u], [a + 118 * u, b + 75 * u]], 5 * u, C.momo); });
      soto = sheet(W, H, D, (g) => { box(g, 0, 0, W, H, '#4557ab'); for (const [x, y, s] of [[.62, .8, .5], [.9, .8, .7]]){ box(g, W * x - 60 * s, H * y - 120 * s, 150 * s, 120 * s, '#2b3a80'); g.fillStyle = C.siro; g.beginPath(); g.moveTo(W * x - 78 * s, H * y - 116 * s); g.lineTo(W * x + 15 * s, H * y - 186 * s); g.lineTo(W * x + 108 * s, H * y - 116 * s); g.fill(); box(g, W * x - 10 * s, H * y - 80 * s, 34 * s, 34 * s, C.ki); } box(g, 0, H * .8, W, H, '#e9ecfa'); });
      geta = sheet(w, H, D, (g) => { box(g, 0, 0, w, H, C.momo); box(g, 0, H * .8, w, H, C.momo2); const a = nar ? w * .62 : w * .6, b = nar ? w * .3 : w * .24, y0 = nar ? 96 : 108; box(g, a - 12, y0 - 12, b + 24, H * .8 - y0 + 12, C.siro); box(g, a, y0, b, H * .8 - y0, '#4557ab'); g.fillStyle = C.siro; for (const [x, y, s] of YU) g.fillRect(a + x * (b - 6), y0 + y * (H * .8 - y0 - 8), s, s); g.beginPath(); g.moveTo(a + b, y0); g.lineTo(a + b + (nar ? 20 : 92), y0 - (nar ? 8 : 24)); g.lineTo(a + b + (nar ? 20 : 92), H * .8 + (nar ? 14 : 34)); g.lineTo(a + b, H * .8); g.fill(); g.fillStyle = C.ki; g.beginPath(); g.arc(a + b + (nar ? 14 : 74), H * .5, nar ? 4 : 8, 0, TAU); g.fill();
        /* くつ箱の上の、黄色い電話 */ const q = nar ? .5 : 1, tx = nar ? 6 : 34, ty = nar ? H * .8 - 150 : H * .8 - 96; box(g, tx, ty, 128 * q, H - ty, C.siro); box(g, tx, ty, 128 * q, 10 * q, '#f1dccd'); g.fillStyle = C.ki; g.beginPath(); g.moveTo(tx + 26 * q, ty); g.lineTo(tx + 40 * q, ty - 42 * q); g.lineTo(tx + 88 * q, ty - 42 * q); g.lineTo(tx + 102 * q, ty); g.fill(); g.beginPath(); g.roundRect(tx + 14 * q, ty - 62 * q, 100 * q, 20 * q, 10 * q); g.fill(); g.fillStyle = C.kon; g.beginPath(); g.arc(tx + 64 * q, ty - 20 * q, 12 * q, 0, TAU); g.fill(); }); };
    const L = $$('.l p'), R = $$('.r p'), cut = $('.cut'), W0 = [[-1, 2.6], [2.8, 5.1], [12.1, 99]], GM = nar ? 64 : 170;
    S.draw = (T, dt, t) => { const g = S.g, brk = pr(T, 5.2, .55, ease.outBack), gap = track([[5.2, 0], [5.8, nar ? 34 : 84], [8.2, nar ? 34 : 84], [9.1, GM]], T, ease.inOutCubic), out = sm(7.6, 8.6, T), op = pr(T, 10.1, .8, ease.inOutCubic), li = pr(T, 10.9, .9, ease.inOutCubic), near = pr(T, 11.4, .9, ease.inOutCubic), sad = sm(2.8, 3.6, T) * (1 - sm(10.2, 11, T)), up = 1 - sm(5.5, 6.4, T), reach = pr(T, 11.7, .8, ease.outBack), ph = 1 - sm(7.2, 7.8, T), tense = sm(2.9, 4.9, T), sf = pr(T, 7.4, 1.1, ease.inOutCubic);
      const mx = w / 2, lx = lerp(w * (nar ? .17 : .25) - gap / 2 * (nar ? .3 : 1), w * (nar ? .27 : .33), near), rx = lerp(w * (nar ? .83 : .75) + gap / 2 * (nar ? .3 : 1), w * (nar ? .73 : .67), near), shake = T > 4.4 && T < 5.2 ? 1.5 * sin(T * 16) * sm(4.4, 5, T) : 0;
      box(g, 0, 0, w, H, C.siro); const hl = 23 + T / 20, hr = 7 + T / 20 + out * 16;
      /* 左右の部屋 */
      g.save(); g.beginPath(); g.rect(0, 0, mx - gap / 2, H); g.clip(); g.drawImage(yoru, -gap / 2, 0, w / 2 + 2, H); clock(g, w * (nar ? .4 : .43) - gap / 2, CKY, CKR, hl, C.siro, C.kon); g.restore();
      g.save(); g.beginPath(); g.rect(mx + gap / 2, 0, mx, H); g.clip(); g.drawImage(asa, mx - 2 + gap / 2, 0, w / 2 + 2, H); if (out < 1) clock(g, w * (nar ? .6 : .57) + gap / 2, CKY, CKR, hr, C.siro, C.kon); if (out > 0){ /* 朝の上に、雪の夜が右はしから幕のように入る（色をまぜない） */ g.beginPath(); g.rect(w - (w - mx) * out, 0, w, H); g.clip(); g.drawImage(soto, mx - 2 + gap / 2, 0, w / 2 + 2, H); g.fillStyle = C.siro; for (const [x, y, s, v] of YU) g.fillRect(mx + mod(x * mx + 16 * sin(t + v * 9), mx), mod(y * H + t * (26 + 30 * v), H), s, s); g.globalAlpha = 1; } g.restore();
      /* すきまが、ドアになる */
      const dr = sm(8.6, 9.2, T); if (dr > 0 && li < 1){ g.globalAlpha = dr; const a = mx - gap / 2, y0 = nar ? 118 : 62; box(g, a, 0, gap, H, C.siro); box(g, a + 8, y0, gap - 16, H - y0, C.ki); if (op < 1){ const x1 = a + 8 + (gap - 16) * op, ww = (gap - 16) * (1 - op); box(g, x1, y0, ww, H - y0, '#f3e3d6'); g.strokeStyle = '#dcc4b3'; g.lineWidth = 3; g.strokeRect(x1 + ww * .16, y0 + 24, ww * .68, (H - y0) * .34); g.strokeRect(x1 + ww * .16, y0 + 24 + (H - y0) * .42, ww * .68, (H - y0) * .4); g.fillStyle = C.kon; g.beginPath(); g.arc(x1 + ww * .1, y0 + (H - y0) * .46, 6 * (nar ? .6 : 1), 0, TAU); g.fill(); } g.globalAlpha = 1; }
      /* 開いたドアの光が広がり、同じ玄関になる */
      if (li > 0){ g.save(); g.beginPath(); { const a = lerp(mx - gap / 2, -90, li), b = lerp(mx + gap / 2, w + 90, li), q = 80 * sin(PI * li); g.moveTo(a + q, 0); g.lineTo(b - q, 0); g.lineTo(b + q * .3, H); g.lineTo(a - q * .3, H); } g.clip(); g.drawImage(geta, 0, 0, w, H); clock(g, w * (nar ? .46 : .5), CKY, CKR, hl, C.siro, C.kon); g.restore(); }
      /* 二人 */
      const P1 = (f) => { g.save(); g.translate(lx, H); g.scale(K, K); f(g); g.restore(); }, P2 = (f) => { g.save(); g.translate(rx + shake, H); g.scale(-K, K); f(g); g.restore(); }, low = sad * 12, joy = sm(11.8, 12.1, T), br = 2 * sin(t * 1.6);
      g.save(); g.beginPath(); if (gap > 0 && li <= 0){ g.rect(0, 0, mx - gap / 2, H); g.rect(mx + gap / 2, 0, mx, H); } else g.rect(0, 0, w, H); g.clip();
      /* 黄色い線。A：母の受話器、B：娘の受話器。つながっている間は、二人の後ろを通す */
      const tip = (x, s) => { const [hx, hy] = hand(up, 0), a = lerp(.2, -.5, up); return [x + s * K * (hx + 6 - sin(a) * 50), H + K * (hy + cos(a) * 50)]; }, A = tip(lx, 1), B = tip(rx + shake, -1), sag = lerp(H - (nar ? 26 : 34), H - 100 * K, tense), amp = lerp(nar ? 4.5 : 7, 1.2, tense), lw = nar ? 2.6 : 4;
      if (T < 5.2){ const kx = lerp(.3, .04, tense), ky = lerp(.75, 1, tense), q = [A, [lerp(A[0], mx, kx), lerp(A[1], sag, ky)], [mx - (B[0] - A[0]) * .12, sag], [mx + (B[0] - A[0]) * .12, sag + shake], [lerp(B[0], mx, kx), lerp(B[1], sag, ky)], B]; cord(g, q, amp, lw); }
      P1((g) => { g.translate(0, br); hito(g, true, low, joy); }); P2((g) => { g.translate(0, -br); hito(g, false, low, joy); });
      /* 旅の荷物。スマホでは体の前に置き、近づく時に後ろへ引く */ const kaban = () => { if (out <= 0) return; g.save(); if (out < 1){ g.beginPath(); g.rect(w - (w - mx) * out, 0, w, H); g.clip(); } P2((g) => { const x = nar ? lerp(56, -40, near) : -128; box(g, x - 46, -92, 92, 152, C.kon2); box(g, x - 46, -60, 92, 8, C.momo); line(g, [[x - 20, -92], [x - 20, -122], [x + 20, -122], [x + 20, -92]], 8, C.kon); }); g.restore(); }; if (!nar) kaban();
      /* 切れたあとの線は、体の手前にたれる */
      
      if (T >= 5.2){ const sw = 10 * exp(-(T - 5.2) * 1.4) * sin((T - 5.2) * 12), am = lerp(1.2, nar ? 5 : 8, clamp(brk)), hang = (E, s) => [E, [E[0] + s * 10 + sw * s, E[1] + 24 * K], [E[0] + s * 4 + sw * s * 2, E[1] + 62 * K], [E[0] + s * 16 + sw * s * 2, E[1] + 104 * K], [E[0] + s * 8, E[1] + 150 * K], [E[0] + s * 20, E[1] + 190 * K]];
        if (ph > 0){ g.globalAlpha = ph; cord(g, hang(A, 1), am, lw); g.globalAlpha = 1; }
        /* 娘の側の切れた線は、首に巻くマフラーになる */
        const fl = 8 * sin(t * 2.2), M = [[42, -158], [6, -140], [-42, -150], [-58, -168], [-86, -120 + fl * .4], [-104 - fl, -40]].map(([x, yy]) => [rx + shake - K * x, H + K * (yy + low - br)]), sp = mixP(hang(B, -1), M, sf); if (sf < 1) cord(g, sp, am * (1 - sf), lerp(lw, 34 * K, sf)); else { g.strokeStyle = C.ki; g.lineWidth = 34 * K; g.lineCap = g.lineJoin = 'round'; g.beginPath(); curve(g, sp); g.stroke(); } }
      P1((g) => { g.translate(0, br); ude(g, true, up, reach, ph); }); P2((g) => { g.translate(0, -br); ude(g, false, up, reach, ph); }); if (nar) kaban(); g.restore();
      /* 切れた所の火花 */ const z = T - 5.2; if (z > 0 && z < .5) for (let i = 0; i < 9; i++){ const a = i / 9 * TAU + .3, r1 = (20 + 190 * z) * (nar ? .32 : 1), r2 = r1 + (nar ? 16 : 34) * (1 - z * 2); line(g, [[mx + cos(a) * r1, sag + sin(a) * r1], [mx + cos(a) * r2, sag + sin(a) * r2]], nar ? 3 : 5, C.ki); }
      say(L, T, W0, .3); say(R, T, W0, .3); const c = win(T, 5.7, 8.3, .3); cut.style.opacity = c; cut.style.visibility = c > 0 ? 'visible' : 'hidden'; };
  }) };

Object.assign(IT.denwa, {
  desc:'画面がまん中で2つに割れています。左は夜の部屋の母、右は朝の部屋の娘。黄色い電話の線だけが、境目をまたいでつながっています。話がこじれると、ゆるんでいた線がまっすぐ張り、ぷつんと切れて、画面の間に白いすきまが開きます（ここが変わり目）。娘の側に残った線は、そのまま首に巻く黄色いマフラーになり、朝だった右側は雪の夜に変わります。白いすきまにドアが現れて開くと、左右の色が1つになり、二人は同じ玄関に立っています。遠くの家族、二人の語り手、2つの会社の合流などに向きます。',
  recipe:[['組み方', '左右に半分ずつ。人物は同じ大きさで向かい合わせ。頭の高さもそろえる'], ['境目', 'はじめはすきま0px → 切れると84px（スマホ34px）→ ドアの幅170px（スマホ64px）→ なくなる'], ['文字の比', '会話30px、最後の2つのことば40px、ボタン16px。およそ 1.9：2.5：1'], ['時間', '全14秒。2.8秒から線が張る／5.2秒で切れる／7.4秒からマフラーと夜に変わる／9.1秒でドア／10.1秒に開く／10.9秒から1つの色に／11.7秒に手をにぎる'], ['線', '太さ4pxのくるくる線。ゆるい時は巻きの半径7px、張ると1.2px。マフラーでは37pxの太さ'], ['スクロールに割り当てる時', '会話に画面2枚ぶん、切れたあとの白いすきまに1枚ぶん、ドアから最後までに2枚ぶん。切れる所は短くして、いっきに見せる'], ['色', '夜 #1c2760、朝 #ffb79c、白 #fff8f1、電話の線 #ffd21f。黄色は、線・電話・ドアからもれる光だけに使う（窓の朝日と家の灯りは例外）']],
  reduce:'同じ玄関で手をにぎっている、最後の1枚で止めます。3つのボタンを押すと、その場面の絵にすぐ変わります。',
  prompt:`左右に割れた画面が、最後に1つになる話を作ってください。夜の部屋の母と、朝の部屋の娘の電話です。

・組み方：画面をまん中で左右半分に割る。左は夜の紺 #1c2760、右は朝の桃色 #ffb79c。左に白髪をまとめた母、右に黒い髪の娘。胸から上を同じ大きさで、向かい合わせに。
・壁の時計：左は11時、右は7時。窓は、左が月、右が朝日。
・続く物：黄色 #ffd21f の、くるくる巻いた電話の線。二人の受話器を、境目をまたいでつなぐ。
・進み方
  1 「もう寝るところ。」「こっちは、朝だよ。」線はゆるく下がっている
  2 「今年も、帰らないの。」「仕事が、休めなくて。」巻きがのびて、線が胸の高さでまっすぐ張る。線は人物の後ろを通し、顔の前を横切らせない。二人は少しうつむく
  3 線が切れる。左右の画面が離れて、間に84pxの白いすきまが開く。すきまに縦書きで「ツー、ツー、ツー」だけ
  4 娘の側に残った線が、太くなって首に巻くマフラーに変わる。右の背景は、右はしから雪の夜が幕のように入って、朝と入れかわる（色をまぜると灰色ににごる）。旅行かばんを持つ
  5 白いすきまが広がってドアになり、開く
  6 ドアの中の桃色が左右へ広がり、1つの玄関になる。二人が近づいて手をにぎる。「おかえり。」「ただいま。」時計は1つ、くつ箱の上に黄色い電話
・文字：太い角ばったゴシック。会話30px、最後だけ40px。左の文は左上、右の文は右上。
・人物は、線を使わない平らな色の面。目は小さな線だけ。悲しい時は目を横線、うれしい時は弓なりにする。
・下のボタンは「電話する」「切る」「会いに行く」の3つ。押すと、間の場面を通りながら移る。自動でも14秒で進む。選ばれた印は、線が切れたら「切る」、ドアが見えはじめたら「会いに行く」に移す。
・スマホ：二人を左右のはしへ寄せ、間に電話の線がよく見えるようにする。旅行かばんは娘の体の前に置き、近づく時に後ろへ引く。
・動きを減らす設定では、手をにぎった最後の1枚で止める。
・入れない物：ハート、涙、飛行機や地図、ふきだし、画面全体のゆれ。`,
  code:`// くるくるの電話線：道すじの上を、小さな円を描きながら進む
function cord(points, radius){                    // radius：ゆるい時 7、張った時 1.2
  let run = 0;
  ctx.beginPath();
  points.forEach(([x, y], i) => {
    if (i) run += Math.hypot(x - points[i-1][0], y - points[i-1][1]);
    const a = run / 13 * Math.PI * 2, r = radius * Math.min(1, run / 30);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  });
  ctx.stroke();
}
// 切れた線 → マフラー：同じ数の点を、首のまわりの点へ動かしながら太くする
const p = hanging.map((q, i) => [lerp(q[0], scarf[i][0], k), lerp(q[1], scarf[i][1], k)]);
ctx.lineWidth = lerp(4, 37, k);
cord(smooth(p), 8 * (1 - k));` });
NOTE.denwa = { verify:'母と娘、町は架空です。時計が1周ちかく進む所や、冬の夜に着く場面は、物語のための省略です。' };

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
