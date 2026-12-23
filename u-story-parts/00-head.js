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
