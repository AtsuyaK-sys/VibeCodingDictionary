/* 画面の演出 表現集 — つなぎ・切りかえ
   場面Aから場面Bへ替わる1〜2秒が主役の見本。どちらの場面も、止めて1枚の絵になるように描き、つなぎ目の前後で「同じ物」の場所・大きさ・向き・速さをそろえる。
   cut() … つなぎの土台。場面の時刻 S.T を1つだけ持ち、絵も文字も S.T だけから決める。だから、ゆっくり見ても、つまみで行き来しても、同じ絵になる。
     o.c＝つなぎ目の秒　o.j＝[始め, 終わり]（ゆっくり見る・つまみで動かす範囲）　o.a / o.b＝前の1枚・後の1枚の秒（動きを減らす設定で並べる）
     build(S) で S.A(g, T)・S.B(g, T)＝前と後の絵、S.join(g, T)＝間の絵（無ければ c 秒で1コマで替える）、S.text(T)＝文字、S.guide(g, T)＝そろえた所の細い線、S.match()＝つなぎ目の前と後の値、を書く */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI, { sin, cos, tan, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, exp, sign } = Math;
const P = 'mx-u-cut', IT = {}, NOTE = {}, CK = '2026年12月23日';
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const pr = (t, a, d, e = ease.outCubic) => e(clamp((t - a) / d));                       // a 秒から d 秒かけて 0→1
const sheet = (w, h, d, f) => { const c = document.createElement('canvas'); c.width = max(1, ceil(w * d)); c.height = max(1, ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); f(g, w, h); return c; };   // 先に描いておく絵
const poly = (g, p, close = true) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); };
const curve = (g, p, close) => { const n = p.length, q = (i) => close ? p[mod(i, n)] : p[clamp(i, 0, n - 1)]; g.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (close ? n : n - 1); i++){ const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } };   // 点の列をなめらかにつなぐ
const blob = (g, p, col) => { g.beginPath(); curve(g, p, true); g.closePath(); if (col){ g.fillStyle = col; g.fill(); } };
const grain = (g, w, h, k = .06, seed = 3, n = 26) => { const r = rng(seed); g.save(); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < w * h / n; i++){ g.fillStyle = r() < .5 ? `rgba(255,255,255,${k * r()})` : `rgba(20,12,8,${k * r()})`; g.fillRect(r() * w, r() * h, 1 + r() * 1.6, 1); } g.restore(); };   // 紙や布のざらつき
const show = (e, a) => { e.style.opacity = a; e.style.visibility = a > .01 ? 'visible' : 'hidden'; };
let id = 0;
function cut(el, name, o, html, build){
  const rm = MX.still(), [j0, j1] = o.j, SLOW = o.slow || .25;
  return MX.view2(el, (S) => {
    const nar = S.w < 600, BH = o.bar ? o.bar[nar ? 1 : 0] : nar ? 92 : 52, k = 'mx-u-cut-r' + (++id), ui = document.createElement('div'); ui.className = P + '-ui' + (rm ? ' still' : '');
    ui.innerHTML = `<div class="pic">${html}</div><div class="pair" hidden><p><b>前</b>${o.pair[0]}</p><p><b>後</b>${o.pair[1]}</p><p class="why"><b>同じ物</b>${o.pair[2]}</p></div>
      <div class="bar" style="height:${BH}px"><button type="button" class="slow">つなぎをゆっくり見る</button>${o.ctl || ''}<div class="sc"><label for="${k}">つなぎを動かす</label><input type="range" id="${k}" min="${j0}" max="${j1}" step=".01" value="${j0}" style="--c:${((o.c - j0) / (j1 - j0) * 100).toFixed(1)}%"></div></div>`;
    S.box.append(ui); S.H = S.h; S.h -= BH; ui.style.setProperty('--h', S.h + 'px');
    const rg = ui.querySelector('#' + k), bt = ui.querySelector('.slow'), pair = ui.querySelector('.pair'), pic = ui.querySelector('.pic'), w = S.w, h = S.h;
    Object.assign(S, { ui, nar, T:0, slow:false, held:false, seen:!rm, c:o.c, $:(q) => ui.querySelector(q), $$:(q) => [...ui.querySelectorAll(q)],
      redraw(){ for (const m of MX._live) if (m.box === S.box) m.adv(0); },
      run(){ const p = S.box.querySelector('.mx-play'); if (p && !/止/.test(p.textContent)) p.click(); } });
    let go = rm;
    build(S);
    // ゆっくり見る：つなぎの少し前へもどり、その間だけ4分の1の速さにする
    bt.onclick = () => { S.seen = true; S.held = false; S.slow = true; if (S.stage) S.stage(); S.T = j0; S.run(); S.redraw(); };
    rg.oninput = () => { S.seen = true; S.held = true; S.slow = false; S.T = +rg.value; if (S.stage) S.stage(); S.redraw(); };
    S.sim = (dt) => {
      if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; }
      if (S.held || !S.seen) return; S.T += dt * (S.slow && S.T >= j0 && S.T < j1 ? SLOW : 1); if (S.slow && S.T >= j1) S.slow = false; };
    /* 動きを減らす設定：前の1枚と後の1枚を、並べて出す */
    const G = nar ? 10 : 22, pw = (w - G * 3) / 2, z = pw / w, ph = h * z, py = nar ? 12 : max(14, (h - ph - 118) / 2);
    ui.style.setProperty('--pw', pw + 'px'); ui.style.setProperty('--py', (py + ph) + 'px'); ui.style.setProperty('--g', G + 'px');
    const twin = (g) => { g.fillStyle = o.paper || '#f4efe6'; g.fillRect(0, 0, w, h); [[S.A, o.a], [S.B, o.b]].forEach(([f, T], i) => { g.save(); g.translate(G + i * (pw + G), py); g.beginPath(); g.rect(0, 0, pw, ph); g.clip(); g.scale(z, z); f(g, T); g.restore(); }); };
    S.draw = S.draw || ((g, T) => { if (S.join && T >= S.jn[0] && T < S.jn[1]) S.join(g, T); else (T < o.c ? S.A : S.B)(g, T); });
    S.frame = () => { const { g, T } = S, tw = !S.seen; pair.hidden = !tw; pic.hidden = tw; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
      if (tw) twin(g); else { S.draw(g, T); if (S.text) S.text(T); if (S.guide && (S.slow || S.held) && T >= j0 && T <= j1){ g.save(); S.guide(g, T); g.restore(); } } g.restore();
      if (!S.held) rg.value = T; bt.textContent = S.slow ? 'いま、ゆっくり再生中' : 'つなぎをゆっくり見る'; rg.setAttribute('aria-valuetext', T < o.c - .02 ? '前の場面' : T > o.c + .02 ? '後の場面' : 'つなぎ目'); };
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent)){ if (!S.seen || S.held){ S.T = S.held ? S.T : 0; S.held = false; S.seen = true; } } });   // 動きを減らす設定で「動かす」を押した時は、はじめから
  }, { cls:`${P} ${P}-${name}`, still:.1 });
}
// そろえた所を示す細い線（ゆっくり見る間だけ出る）
const line = (g, col, f, wd = 1.5) => { g.strokeStyle = col; g.lineWidth = wd; g.setLineDash([6, 5]); g.beginPath(); f(g); g.stroke(); g.setLineDash([]); };

/* ---------- 目玉焼き → 朝日 ---------- 黄身と朝日の中心・半径・色を同じにして、効果を付けずに1コマで替える。白身の輪かくも、そのまま朝の霧の輪かくになる */
IT.tama = { name:'黄身の場所に朝日を置いて、1コマで替える', en:'Match Cut on the Yolk', h:570, wide:true, tags:['形をそろえる', '広告', '4色', '効果なし'],
  init:(el) => cut(el, 'tama', { c:2.8, j:[2.2, 3.6], a:2.5, b:7, paper:'#fff4e2', pair:['鉄のフライパンの、目玉焼き。「黄身の色は、」', '霧の山の養鶏場に、朝日。「朝の色。」つづら山の平飼いたまご、10個 680円。けさ5時52分から集めた分を、その日のうちに送ります。', '黄身と朝日。中心・半径・橙色が、ぴったり同じです。白身と霧の輪かくも、同じ形です。'] }, `
    <h3><span>黄身の色は、</span><span class="l2">朝の色。</span></h3>
    <p class="ad"><b>つづら山の平飼いたまご</b><i>10個 680円。</i><i>けさ5時52分から集めた分を、</i><i>その日のうちに送ります。</i></p>`, (S) => {
    const { w, h, nar, dpr } = S, D = max(1.25, dpr), RED = '#c63f27', INK = '#17120f', WH = '#fff6e6', OR = '#ffa51a';
    const R = nar ? 50 : h * .148, X = w * .5, Y = nar ? h * .53 : h * .45, GY = Y + R * 1.62;
    // 白身の輪かく（＝霧の輪かく）
    const rim = (k = 1, m = 0) => Array.from({ length:26 }, (_, i) => { const a = i / 26 * TAU, q = R * (2.3 + .55 * noise(cos(a) * 1.15 + 5, sin(a) * 1.15 + 2) + .2 * noise(cos(a) * 3.4, sin(a) * 3.4, 4) + .26 * cos(a - .4)) * k + m; return [cos(a) * q, sin(a) * q * .93]; });
    const cloth = sheet(w, h, D, (g) => { g.fillStyle = RED; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,20,10,.2)'; const s = nar ? 30 : 44; for (let x = -10; x < w; x += s * 2) g.fillRect(x, 0, s, h); for (let y = -6; y < h; y += s * 2) g.fillRect(0, y, w, s); g.fillStyle = 'rgba(255,220,190,.10)'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1); for (let x = 0; x < w; x += 3) g.fillRect(x, 0, 1, h); grain(g, w, h, .10, 5, 14); });
    const pan = sheet(w, h, D, (g) => { const Q = R * 3.62; g.translate(X, Y); // 影・持ち手・ふち・底
      g.fillStyle = 'rgba(60,5,0,.42)'; g.beginPath(); g.ellipse(-R * .22, R * .34, Q * 1.05, Q * 1.05, 0, 0, TAU); g.fill();
      g.save(); g.rotate(nar ? 1.95 : 2.64); g.fillStyle = 'rgba(60,5,0,.42)'; g.fillRect(Q * .9, -R * .1, R * 5, R * .95); g.fillStyle = INK; g.beginPath(); g.moveTo(Q * .9, -R * .62); g.quadraticCurveTo(Q * 1.12, -R * .34, Q * 1.3, -R * .34); g.lineTo(Q * 1.3 + R * 4, -R * .42); g.lineTo(Q * 1.3 + R * 4, R * .42); g.lineTo(Q * 1.3, R * .34); g.quadraticCurveTo(Q * 1.12, R * .34, Q * .9, R * .62); g.fill(); g.strokeStyle = '#6d5a4c'; g.lineWidth = 2; g.beginPath(); g.moveTo(Q * 1.1, -R * .3); g.lineTo(Q * 1.3 + R * 4, -R * .33); g.stroke(); g.restore();
      g.fillStyle = INK; g.beginPath(); g.arc(0, 0, Q, 0, TAU); g.fill();
      const r0 = g.createLinearGradient(-Q, -Q, Q, Q); r0.addColorStop(0, '#a48c78'); r0.addColorStop(.32, '#4a3c33'); r0.addColorStop(.6, '#1f1814'); r0.addColorStop(1, '#6a5648'); g.strokeStyle = r0; g.lineWidth = R * .1; g.beginPath(); g.arc(0, 0, Q * .972, 0, TAU); g.stroke();
      const b = g.createRadialGradient(-Q * .3, -Q * .35, R, 0, 0, Q * .9); b.addColorStop(0, '#382c25'); b.addColorStop(.75, '#221a16'); b.addColorStop(1, '#0e0a08'); g.fillStyle = b; g.beginPath(); g.arc(0, 0, Q * .885, 0, TAU); g.fill();
      const r = rng(8); g.save(); g.beginPath(); g.arc(0, 0, Q * .88, 0, TAU); g.clip(); for (let i = 0; i < 900; i++){ const a = r() * TAU, q = sqrt(r()) * Q * .88; g.fillStyle = r() < .6 ? `rgba(255,225,195,${.10 * r()})` : 'rgba(0,0,0,.3)'; g.fillRect(cos(a) * q, sin(a) * q, 1 + r() * 2, 1 + r()); }
      for (let i = 0; i < 34; i++){ const a = r() * TAU, q = R * (2.5 + r() * .62), s = R * (.03 + .09 * r() * r()); g.fillStyle = 'rgba(255,190,110,.18)'; g.beginPath(); g.arc(cos(a) * q, sin(a) * q, s, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,245,225,.6)'; g.beginPath(); g.arc(cos(a) * q - s * .3, sin(a) * q - s * .35, s * .26, 0, TAU); g.fill(); } g.restore(); });
    const white = sheet(R * 7, R * 7, D, (g) => { g.translate(R * 3.5, R * 3.5); g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = R * .2; g.shadowOffsetY = R * .1; blob(g, rim(1), '#b06a2a'); g.restore(); blob(g, rim(.985), '#d99a55'); blob(g, rim(.945), '#f7dfb9'); blob(g, rim(.9), WH);
      g.save(); blob(g, rim(.9)); g.clip(); const r = rng(12); for (let i = 0; i < 26; i++){ const a = r() * TAU, q = R * (1.5 + r() * .85), s = R * (.05 + .13 * r()); g.strokeStyle = 'rgba(196,140,84,.45)'; g.lineWidth = 1.4; g.beginPath(); g.arc(cos(a) * q, sin(a) * q, s, .3, 3.6); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(cos(a) * q, sin(a) * q, s * .8, 3.6, 6); g.fill(); }
      g.restore(); });
    const shade = sheet(R * 4, R * 4, 1, (g) => { g.translate(R * 2, R * 2); const s = g.createRadialGradient(R * .16, R * .28, R * .7, R * .1, R * .2, R * 1.5); s.addColorStop(0, 'rgba(178,120,70,.6)'); s.addColorStop(1, 'rgba(178,120,70,0)'); g.fillStyle = s; g.fillRect(-R * 2, -R * 2, R * 4, R * 4); });
    // 黄身＝朝日。前も後も、同じこの絵を使う
    const yolk = sheet(R * 2.2, R * 2.2, D * 1.2, (g) => { g.translate(R * 1.1, R * 1.1); const q = g.createRadialGradient(-R * .2, -R * .25, R * .1, 0, 0, R); q.addColorStop(0, '#ffc13d'); q.addColorStop(.6, OR); q.addColorStop(1, '#f68a10'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); });
    const ball = (g, x, y, r = R) => g.drawImage(yolk, x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
    /* ---- 前 ---- 黄身は、白身の上を少しすべって、2.0秒で朝日の場所に止まる */
    const yx = (T) => X - R * .9 * exp(-T * 2.6) * cos(T * 5.2), yy = (T) => Y + R * .34 * exp(-T * 2.6) * sin(T * 5.2 + .6) * (T < 2.4 ? 1 : 0);
    const spit = Array.from({ length:26 }, (_, i) => { const r = rng(40 + i); return [r() * TAU, 2.25 + r() * .55, r(), .35 + r() * .5, .04 + r() * .07]; });
    S.A = (g, T) => { g.drawImage(cloth, 0, 0, w, h); g.drawImage(pan, 0, 0, w, h);
      const k = .8 + .2 * ease.outCubic(clamp(T / 1.1)), j = .006 * sin(T * 31) * sm(.3, 1, T); g.save(); g.translate(X, Y); g.scale(k * (1 + j), k * (1 - j)); g.drawImage(white, -R * 3.5, -R * 3.5, R * 7, R * 7); g.restore();
      const x = yx(T), y = yy(T); g.globalCompositeOperation = 'multiply'; g.drawImage(shade, x - R * 2, y - R * 2, R * 4, R * 4); g.globalCompositeOperation = 'source-over'; ball(g, x, y); g.fillStyle = 'rgba(255,255,255,.92)'; g.save(); g.translate(x - R * .38, y - R * .42); g.rotate(-.7); g.beginPath(); g.ellipse(0, 0, R * .24, R * .1, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(R * .36, R * .03, R * .045, 0, TAU); g.fill(); g.restore();
      for (const [a, q, s, d, z] of spit){ const u = mod(T / d + s, 1), qx = X + cos(a) * R * q * k, qy = Y + sin(a) * R * q * .93 * k; if (u < .7){ g.strokeStyle = 'rgba(255,236,205,.9)'; g.lineWidth = 1.4; g.beginPath(); g.arc(qx, qy, R * z * (.4 + u), 0, TAU); g.stroke(); } else { const v = (u - .7) / .3; g.fillStyle = `rgba(255,240,215,${1 - v})`; for (let n = 0; n < 3; n++) g.fillRect(qx + cos(a + n - 1) * R * .3 * v, qy + sin(a + n - 1) * R * .3 * v, 2, 2); } } };
    /* ---- 後 ---- 赤い朝やけ・白い霧・黒い山と土 */
    const sky = sheet(w, h, D, (g) => { g.fillStyle = RED; g.fillRect(0, 0, w, h); const q = g.createLinearGradient(0, 0, 0, GY); q.addColorStop(0, 'rgba(120,20,16,.4)'); q.addColorStop(.5, 'rgba(120,20,16,0)'); q.addColorStop(1, 'rgba(255,150,70,.55)'); g.fillStyle = q; g.fillRect(0, 0, w, h); const r = rng(6); for (let i = 0; i < 15; i++){ const y = h * (.04 + .5 * r()), x = r() * w, l = w * (.08 + .22 * r()); g.fillStyle = `rgba(255,${170 + r() * 40 | 0},120,${.10 + .16 * r()})`; g.beginPath(); g.ellipse(x, y, l, 1.5 + r() * 4, 0, 0, TAU); g.fill(); } grain(g, w, h, .10, 9, 14); });
    const mist = sheet(R * 7, R * 7, D, (g) => { g.translate(R * 3.5, R * 3.5); g.filter = `blur(${R * .05}px)`; blob(g, rim(1.0), 'rgba(255,214,170,.75)'); g.filter = `blur(${R * .035}px)`; blob(g, rim(.93), WH); g.filter = 'none'; });
    const ridge = (y0, a, f, s) => (x) => y0 - a * (.5 + .5 * fbm(x * f, s, 0, 4)) ;
    const h1 = ridge(GY + R * .1, R * 1.05, .006, 3), h2 = ridge(GY + R * .55, R * .8, .009, 8), G0 = nar ? h * .765 : h * .80, soil = (x) => G0 + 5 * sin(x * .011 + 1) + 2 * noise(x * .06);
    const land = sheet(w, h, D, (g) => { const fill = (f, c, tree) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 2) g.lineTo(x, f(x)); g.lineTo(w, h); g.fill(); if (tree){ const r = rng(tree); for (let x = -4; x < w; x += 5 + r() * 9){ const t = R * (.14 + .2 * r()), y = f(x) + 3; g.beginPath(); g.moveTo(x - t * .34, y); g.lineTo(x, y - t); g.lineTo(x + t * .34, y); g.fill(); } } };
      fill(h1, '#8c3423', 0); const m = g.createLinearGradient(0, GY - R * .3, 0, GY + R * .6); m.addColorStop(0, 'rgba(255,240,215,0)'); m.addColorStop(1, 'rgba(255,240,215,.75)'); g.save(); g.beginPath(); g.rect(0, GY - R * .3, w, R * 1.3); g.clip(); g.fillStyle = m; g.fillRect(0, 0, w, h); g.restore(); fill(h2, '#4a2019', 21);
      const m2 = g.createLinearGradient(0, GY + R * .2, 0, G0 + 4); m2.addColorStop(0, 'rgba(255,240,215,0)'); m2.addColorStop(1, 'rgba(255,240,215,.95)'); g.fillStyle = m2; g.fillRect(0, GY + R * .2, w, G0 - GY); fill(soil, INK, 0);
      // 鶏小屋
      const cx = nar ? w * .83 : w * .13, cw = nar ? 66 : 132, ch = nar ? 40 : 74, cy = soil(cx) + 3; g.fillStyle = INK; g.fillRect(cx - cw / 2, cy - ch, cw, ch); g.fillStyle = RED; g.beginPath(); g.moveTo(cx - cw * .64, cy - ch * .92); g.lineTo(cx - cw * .1, cy - ch * 1.56); g.lineTo(cx + cw * .1, cy - ch * 1.56); g.lineTo(cx + cw * .64, cy - ch * .92); g.fill(); g.strokeStyle = 'rgba(70,8,2,.55)'; g.lineWidth = 1.2; for (let i = -7; i <= 7; i++){ g.beginPath(); g.moveTo(cx + i * cw * .014, cy - ch * 1.56); g.lineTo(cx + i * cw * .086, cy - ch * .92); g.stroke(); }
      g.fillStyle = OR; g.fillRect(cx - cw * .36, cy - ch * .7, cw * .3, ch * .3); g.fillStyle = INK; for (let i = 1; i < 5; i++) g.fillRect(cx - cw * .36 + i * cw * .06, cy - ch * .7, 1.4, ch * .3); g.fillRect(cx - cw * .36, cy - ch * .56, cw * .3, 1.4); g.fillStyle = '#5a3a28'; g.fillRect(cx + cw * .12, cy - ch * .66, cw * .2, ch * .66); g.fillStyle = INK; g.fillRect(cx + cw * .15, cy - ch * .6, cw * .14, ch * .56);
      // 土の草とわら
      const r = rng(31); for (let i = 0; i < (nar ? 130 : 420); i++){ const x = r() * w, y = lerp(soil(x) + 4, h, pow(r(), .7)), l = 3 + r() * 9; g.strokeStyle = r() < .2 ? 'rgba(255,165,26,.7)' : 'rgba(255,240,215,.28)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 10, y - l * .5); g.stroke(); } });
    // にわとり。p は首を下げる量（0〜1）、dir は向き
    const hen = (g, x, y, s, p, dir, st = 0) => { g.save(); g.translate(x, y); g.scale(s * dir, s);
      g.strokeStyle = OR; g.lineWidth = .045; g.lineCap = 'round'; for (const [q, f] of [[-.02, 0], [.14, 1]]){ const m = st ? .1 * sin(st + f * PI) : 0; g.beginPath(); g.moveTo(q, -.32); g.lineTo(q + m, -.02); g.moveTo(q + m - .08, 0); g.lineTo(q + m, -.03); g.lineTo(q + m + .1, 0); g.stroke(); }
      const W = (pts, c) => blob(g, pts, c), nx = lerp(.36, .62, p), ny = lerp(-1.06, -.24, p);
      W([[.44, -.66], [.42, -.42], [.18, -.26], [-.16, -.28], [-.44, -.5], [-.64, -.92], [-.74, -1.02], [-.56, -1.06], [-.36, -.84], [-.06, -.74], [.2, -.82]], WH);
      g.beginPath(); g.moveTo(.02, -.72); g.quadraticCurveTo(lerp(.2, .3, p), lerp(-.86, -.74, p), nx - lerp(.1, .02, p), ny - lerp(.02, .1, p)); g.lineTo(nx + lerp(.09, .02, p), ny + lerp(.06, .1, p)); g.quadraticCurveTo(lerp(.44, .56, p), -.62, .4, -.44); g.fill(); g.beginPath(); g.arc(nx, ny, .115, 0, TAU); g.fill();
      g.save(); g.translate(nx, ny); g.rotate(p * 1.25); g.fillStyle = RED; for (const [a, b, q] of [[-.08, -.14, .05], [0, -.17, .06], [.07, -.13, .05]]){ g.beginPath(); g.arc(a, b, q, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(.07, .13, .04, .07, 0, 0, TAU); g.fill(); g.fillStyle = OR; g.beginPath(); g.moveTo(.09, -.05); g.lineTo(.24, .02); g.lineTo(.09, .06); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(.03, -.02, .021, 0, TAU); g.fill(); g.restore();
      g.strokeStyle = 'rgba(150,96,56,.75)'; g.lineWidth = .026; g.beginPath(); g.moveTo(.2, -.62); g.quadraticCurveTo(.1, -.36, -.3, -.56); g.moveTo(.08, -.55); g.quadraticCurveTo(0, -.44, -.2, -.55); g.moveTo(-.5, -.86); g.lineTo(-.62, -.98); g.moveTo(-.44, -.76); g.lineTo(-.6, -.88); g.stroke(); g.restore(); };
    const peck = (T, o) => { const u = mod(T + o, 3.4); return u < 1.1 ? 0 : u < 1.4 ? ease.inOutCubic((u - 1.1) / .3) : u < 2.5 ? 1 - .22 * abs(sin((u - 1.4) * PI / .37)) : 1 - ease.inOutCubic(clamp((u - 2.5) / .4)); };
    const HN = nar ? [[.20, .845, 46, 1, 2.3], [.60, .822, 34, -1, 1.2], [.36, .795, 22, 1, .2], [.45, .785, 17, -1, 2.0]] : [[.34, .965, 108, 1, 2.6], [.60, .935, 84, -1, 1.5], [.445, .855, 44, 1, .3], [.50, .838, 32, -1, 2.0]];
    S.B = (g, T) => { const t = max(0, T - S.c), up = -R * .16 * ease.inOutSine(clamp((t - .7) / 6)); g.drawImage(sky, 0, 0, w, h);
      const gl = g.createRadialGradient(X, Y + up, R, X, Y + up, R * 5.4); gl.addColorStop(0, `rgba(255,190,90,${.55})`); gl.addColorStop(1, 'rgba(255,160,70,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, h);
      const s = 1 + .016 * t; g.save(); g.translate(X, Y); g.scale(1 + .07 * min(t, 9), 1 - .02 * min(t, 9)); g.globalAlpha = 1 - .5 * sm(1.5, 8, t); g.drawImage(mist, -R * 3.5, -R * 3.5, R * 7, R * 7); g.restore();
      ball(g, X, Y + up); g.fillStyle = 'rgba(255,246,230,.9)'; const f = clamp(t / 2.5); [[-1.5, .52, 1.9, .05], [.9, .74, 1.6, .045], [-.2, 1.02, 2.4, .06]].forEach(([a, b, l, q], i) => { g.beginPath(); g.ellipse(X + R * (a + (i % 2 ? -1 : 1) * .08 * t), Y + R * b, R * l * f, R * q * f, 0, 0, TAU); g.fill(); });
      g.drawImage(land, 0, 0, w, h); HN.slice().reverse().forEach(([x, y, z, d, o]) => hen(g, x * w, y * h, z, peck(t, o), d)); };
    const l1 = S.$('h3 span'), l2 = S.$('.l2'), ad = S.$('.ad'); S.text = (T) => { show(l1, pr(T, .5, .5)); show(l2, pr(T, S.c + .75, .5)); show(ad, pr(T, S.c + 1.5, .6)); };
    S.guide = (g) => { const c = '#17120f'; line(g, c, q => { q.arc(X, Y, R, 0, TAU); q.moveTo(X - R * .3, Y); q.lineTo(X + R * .3, Y); q.moveTo(X, Y - R * .3); q.lineTo(X, Y + R * .3); }, 2); };
    S.match = () => [['中心', [yx(S.c - .017), yy(S.c - .017)], [X, Y]], ['半径', R, R], ['1秒に動く量', (yx(S.c) - yx(S.c - .1)) / .1, 0]];
  }),
};
Object.assign(IT.tama, {
  desc:'鉄のフライパンで焼ける目玉焼きが、1コマで、朝日のさす養鶏場に替わります。黄身と朝日は中心・半径・色が同じで、白身の輪かくは、そのまま朝の霧の輪かくになります。形がそろっているので、効果を何も付けなくても目が迷わず、「この黄身は、あの朝から来た」と伝わります。食べ物・農園の広告、商品の生まれた場所を見せる映像の、始まりに。',
  recipe:[['画面', '950×518px の全面が1枚の絵。黄身の中心は左右のまん中・上から45%、半径は高さの14.8%（77px）。1行目は右、2行目は左に縦書きで置き、文が太陽をはさむ'], ['そろえる物', '黄身と朝日は同じ絵を使う。中心・半径・色が同じ。白身と霧も、同じ輪かくの点から描く'], ['色', '赤 #c63f27、黒 #17120f、白 #fff6e6、橙 #ffa51a の4色を、前と後で使い回す。布の赤→朝やけ、鉄の黒→土、白身→霧と鶏'], ['文字', '見出しは太さ900の縦書きで60px、説明は14px（約4.3：1）。1行目は替わっても動かさず、2行目だけ後から足す'], ['替わる前', '黄身が左からすべって来て、約2秒で止まる。止まってから替える'], ['つなぎ目', '2.8秒。薄くも、すべりもさせず、1コマで替える'], ['替わった後', '朝日は0.7秒そのまま。それから6秒かけて、半径の16%だけのぼる。2行目は0.75秒後、値段は1.5秒後'], ['スマホ', '半径50px。見出しは横書きの2行で37px。小屋と鶏を小さくする。鶏の数（4羽）と文は同じ']],
  reduce:'前と後の2枚を左右に並べ、下に「同じ物」の説明を出します。つまみを動かすと、1枚ずつ見られます。',
  prompt:`平飼いたまごの広告の、最初の画面を作ってください。フライパンの目玉焼きが、1コマで朝日の養鶏場に替わります。HTML・CSS・Canvas だけで作り、画像ファイルは使いません。
・主役：黄身と朝日。2つの場面で、中心・半径・色をぴったり同じにする。同じ1つの絵を両方で使う。
・画面の組み方：横長の全面が絵。黄身の中心は左右のまん中・上から45%、半径は画面の高さの15%。見出しは縦書きで、1行目を黄身の右、2行目を左に置く（文が太陽をはさむ）。右下に商品名と値段。
・色は4色だけ：赤 #c63f27、黒 #17120f、白 #fff6e6、橙 #ffa51a。前の場面と後の場面で、同じ4色の役目を入れかえる。
・前の場面：真上から見た、赤い格子の布と黒い鉄のフライパン。持ち手は左下へ画面の外まで。白身は、でこぼこの輪かく、ふちは茶色く焦げ、細かいあわがはじける。黄身に白い光を1つ。
・後の場面：赤い朝やけの空、白い霧、黒い山と杉の線、黒い土。左に赤い屋根の鶏小屋、手前に白い鶏を大小4羽。霧は、白身とまったく同じ輪かくにして、ふちだけぼかす。
・文字：太いゴシックの白。見出し60px「黄身の色は、」「朝の色。」、説明14px。1行目は前の場面で出し、替わっても1pxも動かさない。
・動きの順番：黄身が左からすべって来て、約2秒で止まる → 2.8秒に、効果なしの1コマで替える → 0.7秒は何も動かさない → 朝日が6秒かけて半径の16%だけのぼり、霧が横に広がって薄くなり、鶏が土をつつく。2行目は替わってから0.75秒後、値段は1.5秒後。
・操作：「つなぎをゆっくり見る」ボタン（替わる0.6秒前から4分の1の速さ。黄身のふちに細い点線の円を出す）と、つなぎの前後を行き来するつまみ。本物の button と input で作る。
・スマホ：黄身の半径50px、画面の中央。見出しは横書き37pxで上に2行、商品名は左下。鶏の数と文は変えない。
・動きを減らす設定：前と後の2枚を並べ、「中心・半径・色が同じ」と文で書く。
・入れない物：薄くなって替わる効果、丸く開く効果、ズーム、光の点滅。`,
  code:`// 主役は1つの絵。場所と半径を、場面の外に1回だけ書く
const 主役 = { x: 幅 * .5, y: 高さ * .45, r: 高さ * .148 };
function 描く(秒) {
  if (秒 < 2.8) { 布とフライパン(); 白身(輪かく); 黄身(主役.x + すべり(秒), 主役.y, 主役.r); }
  else          { 朝の空(); 霧(輪かく); 黄身(主役.x, 主役.y - のぼり(秒 - 2.8), 主役.r); 山と鶏(); }
}
// すべり(2.8) がほぼ0（1px未満）、のぼり(0) が0。だから、替わる瞬間に主役が動かない`,
});

/* ---------- 夏の川 → 冬の布団 ---------- 子の場所は、替わる前も後も、同じ1本の放物線の式で決める。川の水面と布団の面も、同じ高さ・同じ緑 */
IT.tobi = { name:'川へ飛んだ子が、冬の布団に落ちる', en:'Cut in Mid-Air', h:590, wide:true, tags:['動きの続き', '短編アニメ', '放物線', '題字'],
  init:(el) => cut(el, 'tobi', { c:2.1, j:[1.5, 3.3], a:1.98, b:8.5, paper:'#e4efe4', pair:['夏。岩から、緑の川へ飛びこむ子。', '冬の夜。同じ子が、緑の布団に落ちて、足をばたばた。短編アニメーション「とびこむ」。1月16日（土）19時、川辺の公民館で上映。', '子の場所・落ちる速さ・姿勢。1本の放物線が、2つの場面をまたぎます。水面と布団も、同じ高さです。'] }, `
    <h3 aria-label="とびこむ"><span>と</span><span>び</span><span>こ</span><span>む</span></h3>
    <p class="ad"><i>短編アニメーション　11分</i><i>1月16日（土）19時</i><i>川辺の公民館で上映</i></p>`, (S) => {
    const { w, h, nar, dpr } = S, D = max(1.25, dpr), T0 = 1, FL = 1.9, x0 = w * (nar ? .2 : .235), x1 = w * (nar ? .56 : .60), y0 = h * .43, y1 = h * .745, B = (y1 - y0) / .28, WY = h * .80, K = nar ? h * .28 : h * .36, RX = x0 + (nar ? 24 : 40), FX = w * (nar ? .85 : .86);
    // 子の場所。両方の場面が、この1つの式を使う
    const pos = (T) => { const u = (T - T0) / FL; if (u < 0) return [x0 + (T - T0) * w * .16, y0 - abs(sin((T - T0) * 9)) * h * .012]; const v = min(u, 1); return [lerp(x0, x1, v), y0 - .72 * B * v + B * v * v]; };
    /* 子を1人描く。原点はおしり。角度は、右が0で、時計回りが＋ */
    const KEY = { run0:[-1.35, .3, 1.0, 2.6, 2.9, 2.2, 1.1, .1, 1.0], run1:[-1.35, 2.1, 2.7, .5, 1.2, .2, -.9, 2.2, 1.3], up:[-1.25, 1.0, 2.5, 2.3, 2.7, -2.0, -1.7, -.35, -.8], mid:[-.82, 1.5, 2.95, 2.25, 3.0, -1.6, -1.25, .05, -.35], fall:[-.3, 2.45, 3.1, 2.8, 3.4, -1.0, -.7, .5, .1], lie:[-.3, 3.1, 3.2, 3.15, 3.3, 1.1, -.15, .9, -.3] }, N = Object.keys(KEY);
    const mix = (a, b, k) => KEY[a].map((v, i) => lerp(v, KEY[b][i], k));
    const pose = (T) => { if (T < T0 - .12){ const k = .5 + .5 * sin(T * 9); return mix('run0', 'run1', k); } const u = (T - T0) / FL; if (u < 0) return mix('run0', 'up', (T - T0 + .12) / .12); if (u < .55) return mix('up', 'mid', sm(0, .55, u)); if (u < 1) return mix('mid', 'fall', sm(.55, 1, u)); const q = mix('fall', 'lie', ease.outCubic(clamp((T - T0 - FL) / .3))), t = T - T0 - FL - .9; if (t > 0){ const a = min(1, t) ; q[2] += a * (.85 + .6 * sin(t * 7)); q[4] += a * (.85 - .6 * sin(t * 7)); } return q; };
    const kid = (g, x, y, s, q, c) => { g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round';
      const dir = (a, l) => [cos(a) * l * s, sin(a) * l * s], add = (a, b) => [a[0] + b[0], a[1] + b[1]], seg = (p, wd, col) => { g.strokeStyle = col; g.lineWidth = wd * s; g.beginPath(); g.moveTo(...p[0]); if (p.length > 2) g.lineTo(...p[1]); g.lineTo(...p[p.length - 1]); g.stroke(); };
      const hip = [0, 0], neck = dir(q[0], .27), sh = dir(q[0], .235), leg = (a, b, far) => { const k = add(hip, dir(a, .185)), f = add(k, dir(b, .18)), sk = far ? c.skin2 : c.skin; seg([hip, k, f], .085, c.long ? (far ? c.bot2 : c.bot) : sk); if (!c.long){ seg([hip, [lerp(hip[0], k[0], .72), lerp(hip[1], k[1], .72)]], .115, far ? c.bot2 : c.bot); } seg([f, add(f, dir(b - 1.25, .055))], .06, sk); }, arm = (a, b, far) => { const e = add(sh, dir(a, .13)), f = add(e, dir(b, .13)), sk = far ? c.skin2 : c.skin; seg([sh, e, f], .062, c.long ? (far ? c.bot2 : c.bot) : sk); g.fillStyle = sk; g.beginPath(); g.arc(...add(f, dir(b, .025)), .037 * s, 0, TAU); g.fill(); };
      arm(q[7], q[8], 1); leg(q[3], q[4], 1); seg([hip, neck], .06, c.skin);
      seg([[neck[0] * .1, neck[1] * .1], sh], .15, c.long ? c.bot : c.skin); if (!c.long){ seg([hip, dir(q[0], .03)], .15, c.bot); } else { g.strokeStyle = c.stripe; g.lineWidth = .012 * s; for (let i = 1; i < 5; i++){ const m = dir(q[0], i * .052), n = dir(q[0] + PI / 2, .07); g.beginPath(); g.moveTo(m[0] - n[0], m[1] - n[1]); g.lineTo(m[0] + n[0], m[1] + n[1]); g.stroke(); } }
      leg(q[1], q[2], 0);
      // 頭：髪・耳・目・口。顔は進む方を向く
      const hd = add(neck, dir(q[0], .125)); g.save(); g.translate(...hd); g.rotate(q[0] * .62 + .5 * .62 + (c.tilt || 0)); g.scale(s, s); g.fillStyle = c.skin; g.beginPath(); g.ellipse(0, 0, .122, .118, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(.121, .012, .02, 0, TAU); g.fill();
      blob(g, [[.085, -.075], [.03, -.055], [-.03, -.02], [-.045, .04], [-.085, .085], [-.14, .05], [-.155, -.03], [-.125, -.11], [-.05, -.15], [.04, -.152], [.115, -.115], [.13, -.06]], c.hair); g.fillStyle = c.skin; g.beginPath(); g.ellipse(-.035, .032, .024, .03, 0, 0, TAU); g.fill();
      g.fillStyle = '#1d1a24'; if (c.shut){ g.strokeStyle = '#1d1a24'; g.lineWidth = .012; g.beginPath(); g.arc(.062, .008, .02, PI * 1.1, PI * 1.9); g.stroke(); } else { g.beginPath(); g.ellipse(.062, -.004, .012, .018, 0, 0, TAU); g.fill(); } g.fillStyle = '#9c2b26'; g.beginPath(); g.moveTo(.04, .045); g.quadraticCurveTo(.075, .055, .103, .035); g.quadraticCurveTo(.09, .095, .055, .083); g.fill(); g.fillStyle = 'rgba(232,96,70,.45)'; g.beginPath(); g.arc(.025, .038, .021, 0, TAU); g.fill(); g.restore();
      arm(q[5], q[6], 0); g.restore(); };
    const SUM = { skin:'#e0a070', skin2:'#bd7a50', bot:'#e23d28', bot2:'#a92b1f', hair:'#231c1c' }, WIN = { skin:'#e8a878', skin2:'#b97a58', bot:'#e23d28', bot2:'#a92b1f', hair:'#1b1722', long:1, stripe:'rgba(255,226,196,.75)' };
    // ぬりむらのある葉のかたまり
    const leaf = (g, x, y, r, c, seed, n = 60) => { const q = rng(seed); for (let i = 0; i < n; i++){ const a = q() * TAU, d = sqrt(q()) * r; g.fillStyle = c[floor(q() * c.length)]; g.save(); g.translate(x + cos(a) * d, y + sin(a) * d * .72); g.rotate(q() * PI); g.beginPath(); g.ellipse(0, 0, r * (.10 + .10 * q()), r * (.05 + .05 * q()), 0, 0, TAU); g.fill(); g.restore(); } };
    /* ---- 前：夏の川 ---- */
    const rockTop = y0 + K * .385, bgA = sheet(w, h, D, (g) => { const q = g.createLinearGradient(0, 0, 0, WY); q.addColorStop(0, '#fbf6cf'); q.addColorStop(.3, '#cfe6b4'); q.addColorStop(1, '#4f9f78'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      const r = rng(2), M = nar ? .62 : 1; // 奥の山から手前の木へ、3だん
      [['#a9d3a0', .30, 15], ['#5fa77c', .42, 16], ['#2f7f62', .56, 19]].forEach(([c, y, n], L) => { const LF = []; for (let i = 0; i < n; i++){ const x = (i + .5) / n * w * 1.1 - w * .05, yy = h * y + h * .06 * sin(i * 1.7 + L * 2) + (L === 2 ? abs(x - w * .55) / w * -h * .28 : 0), z = (62 + 30 * r()) * M; g.fillStyle = c; g.beginPath(); g.arc(x, yy, z, 0, TAU); g.fill(); g.fillRect(x - z, yy, z * 2, h); LF.push(() => leaf(g, x - z * .15, yy - z * .25, z * .95, L === 0 ? ['#bcdfac', '#96c793'] : L === 1 ? ['#78bd88', '#4d956f', '#8fcb8e'] : ['#3f9470', '#1f6a53', '#69b27d', '#266f57'], 11 + i + L * 40, nar ? 34 : 70)); } LF.forEach(f => f()); });
      g.fillStyle = '#123f38'; // 右の岸のかげと、岩
      const cl = [[w * .74, WY], [w * .78, h * .70], [w * .84, h * .66], [w * .90, h * .56], [w * 1.02, h * .52], [w * 1.02, WY]]; poly(g, cl); g.fillStyle = '#35584c'; g.fill(); poly(g, [[w * .78, h * .70], [w * .84, h * .66], [w * .90, h * .56], [w * 1.02, h * .52], [w * 1.02, h * .6], [w * .93, h * .64], [w * .87, h * .72]]); g.fillStyle = '#86a184'; g.fill();
      // 光のすじ
      { const b = g.createLinearGradient(0, h * .5, 0, WY); b.addColorStop(0, 'rgba(18,84,70,0)'); b.addColorStop(1, 'rgba(18,84,70,.75)'); g.fillStyle = b; g.fillRect(0, h * .5, w, WY - h * .5); } g.save(); g.globalCompositeOperation = 'soft-light'; for (let i = 0; i < 5; i++){ const x = w * (.42 + i * .13), b = g.createLinearGradient(0, 0, 0, h * .62); b.addColorStop(0, 'rgba(255,255,220,.75)'); b.addColorStop(1, 'rgba(255,255,220,0)'); g.fillStyle = b; poly(g, [[x, -10], [x + 30 * M, -10], [x - w * .08 + 90 * M, h * .62], [x - w * .13, h * .62]]); g.fill(); } g.restore(); grain(g, w, h, .10, 4, 16); });
    const rock = sheet(w, h, D, (g) => { const e = RX, m = nar ? .55 : 1, t = rockTop; const F = [[-10, t - 2], [e * .5, t - 3], [e, t], [e + 12 * m, t + 12 * m], [e - 10 * m, t + 46 * m], [e + 22 * m, t + 74 * m], [e + 6 * m, t + 120 * m], [e + 34 * m, WY + 6], [e + 30 * m, h], [-10, h]]; poly(g, F); g.fillStyle = '#55665a'; g.fill(); g.save(); g.clip();
      for (const [p, c] of [[[[-10, t - 4], [e + 14 * m, t], [e + 14 * m, t + 13 * m], [e * .6, t + 24 * m], [-10, t + 18 * m]], '#c8cda4'], [[[-10, t + 18 * m], [e * .6, t + 24 * m], [e * .45, t + 80 * m], [-10, t + 96 * m]], '#7d8c74'], [[[e * .6, t + 24 * m], [e + 14 * m, t + 13 * m], [e - 10 * m, t + 46 * m], [e * .7, t + 70 * m]], '#6a7a68'], [[[e * .45, t + 80 * m], [e * .7, t + 70 * m], [e + 22 * m, t + 74 * m], [e + 6 * m, t + 120 * m], [e * .4, t + 150 * m]], '#3f5048'], [[[-10, t + 96 * m], [e * .45, t + 80 * m], [e * .4, t + 150 * m], [-10, h]], '#4a5c50'], [[[e * .4, t + 150 * m], [e + 6 * m, t + 120 * m], [e + 34 * m, WY + 6], [e + 30 * m, h], [0, h]], '#2c4640']]){ poly(g, p); g.fillStyle = c; g.fill(); }
      const r = rng(9); for (let i = 0; i < 260 * m; i++){ g.fillStyle = r() < .5 ? 'rgba(240,240,200,.16)' : 'rgba(10,40,34,.2)'; g.fillRect(r() * (e + 30), t + r() * (h - t), 3 + r() * 16, 1.5 + r() * 2); } g.restore(); leaf(g, 6 * m, t - 6, 46 * m, ['#2f7f62', '#69b27d', '#1f6a53'], 77, 60); leaf(g, e * .52, t + 90 * m, 26 * m, ['#4d956f', '#8fcb8e'], 78, 40); });
    const wave = (g, x, y, l, a) => { g.globalAlpha = a; g.beginPath(); g.moveTo(x - l / 2, y); g.quadraticCurveTo(x, y - 5, x + l / 2, y); g.quadraticCurveTo(x, y + 2, x - l / 2, y); g.fill(); g.globalAlpha = 1; }, RP = Array.from({ length:nar ? 26 : 60 }, (_, i) => { const r = rng(100 + i); return [r(), pow(r(), .8), r(), r()]; });
    const ring = (g, x, y, r) => { const s = r; g.fillStyle = '#e8b21e'; g.beginPath(); g.ellipse(x, y + s * .12, s, s * .42, 0, 0, TAU); g.fill(); g.fillStyle = '#ffd23c'; g.beginPath(); g.ellipse(x, y, s, s * .40, 0, 0, TAU); g.fill(); };
    const water = sheet(w, h - WY + 2, D, (g, W, H) => { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#5cc39d'); q.addColorStop(.18, '#25a083'); q.addColorStop(1, '#0d5f55'); g.fillStyle = q; g.fillRect(0, 0, W, H); });
    S.A = (g, T) => { g.drawImage(bgA, 0, 0, w, h); g.drawImage(water, 0, WY, w, h - WY + 2); const R = nar ? 28 : 50, fy = WY + (nar ? 22 : 26) + 2 * sin(T * 2.2);
      for (const [a, b, c, d] of RP){ const y = WY + 4 + b * (h - WY); g.fillStyle = d < .6 ? '#d8f5d2' : '#0f6d60'; wave(g, mod(a * w + T * 9 * (1 + b), w + 60) - 30, y, (14 + 60 * c) * (.5 + b), .35 + .5 * c * (.6 + .4 * sin(T * 3 + a * 40))); }
      ring(g, FX, fy, R); kidF(g, FX, fy, R, T); g.fillStyle = '#ffd23c'; g.beginPath(); g.ellipse(FX, fy, R, R * .4, 0, .15, PI - .15); g.ellipse(FX, fy - R * .04, R * .56, R * .2, 0, PI - .1, .1, true); g.fill(); g.fillStyle = '#d8f5d2'; wave(g, FX, fy + R * .52, R * 2.5, .8);
      g.drawImage(rock, 0, 0, w, h); const [x, y] = pos(T); kid(g, x, y, K, pose(T), SUM); };
    // 浮き輪の友だち（後の場面では、同じ場所の丸い座ぶとんに猫）
    const kidF = (g, x, y, R, T) => { g.save(); g.translate(x, y - R * .1); g.scale(R, R); g.lineCap = 'round'; g.strokeStyle = '#c98656'; g.lineWidth = .2; const a = .16 * sin(T * 6); g.beginPath(); g.moveTo(-.34, -.35); g.lineTo(-.62, -.72); g.lineTo(-.55 + a, -1.2); g.moveTo(.34, -.35); g.lineTo(.62, -.72); g.lineTo(.55 - a, -1.2); g.stroke(); g.fillStyle = '#c98656'; g.beginPath(); g.ellipse(0, -.22, .42, .42, 0, 0, TAU); g.fill(); g.fillStyle = '#f6f0dc'; g.beginPath(); g.ellipse(0, -.12, .43, .30, 0, 0, TAU); g.fill(); g.fillStyle = '#d99a68'; g.beginPath(); g.arc(0, -.86, .37, 0, TAU); g.fill(); g.fillStyle = '#231c1c'; g.beginPath(); g.arc(0, -.94, .385, PI * .98, TAU * 1.01); g.quadraticCurveTo(.1, -1.12, -.38, -.92); g.fill(); g.beginPath(); g.arc(-.15, -.84, .045, 0, TAU); g.arc(.15, -.84, .045, 0, TAU); g.fill(); g.fillStyle = '#9c2b26'; g.beginPath(); g.arc(0, -.72, .11, 0, PI); g.fill(); g.restore(); };
    /* ---- 後：冬の夜の部屋 ---- */
    const WX = w * (nar ? .55 : .63), WW = w * (nar ? .40 : .30), W0 = h * (nar ? .10 : .08), WH = h * (nar ? .27 : .42), bgB = sheet(w, h, D, (g) => { g.fillStyle = '#27346a'; g.fillRect(0, 0, w, h); const lx = w * .12, ly = h * .54, q = g.createRadialGradient(lx, ly, 10, lx, ly, h * .95); q.addColorStop(0, 'rgba(255,190,110,.85)'); q.addColorStop(.25, 'rgba(214,128,96,.45)'); q.addColorStop(1, 'rgba(30,38,86,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(14,20,52,.5)'; for (let x = w * .02; x < w; x += nar ? 74 : 158) g.fillRect(x, 0, nar ? 3 : 5, WY); g.fillRect(0, h * .055, w, nar ? 4 : 7);
      // 窓
      g.fillStyle = '#101842'; g.fillRect(WX - 8, W0 - 8, WW + 16, WH + 16); const n = g.createLinearGradient(0, W0, 0, W0 + WH); n.addColorStop(0, '#0d1740'); n.addColorStop(1, '#3c5596'); g.fillStyle = n; g.fillRect(WX, W0, WW, WH); g.save(); g.beginPath(); g.rect(WX, W0, WW, WH); g.clip(); g.fillStyle = '#6f8cc4'; g.beginPath(); g.moveTo(WX, W0 + WH); for (let i = 0; i <= 40; i++) g.lineTo(WX + WW * i / 40, W0 + WH * (.72 - .14 * fbm(i * .13, 3))); g.lineTo(WX + WW, W0 + WH); g.fill(); g.fillStyle = '#e8eefc'; g.beginPath(); g.moveTo(WX, W0 + WH); for (let i = 0; i <= 40; i++) g.lineTo(WX + WW * i / 40, W0 + WH * (.86 + .05 * sin(i * .2))); g.lineTo(WX + WW, W0 + WH); g.fill(); g.restore();
      // 壁の麦わら帽子と、虫とりあみ
      const m = nar ? .55 : 1, hx = w * (nar ? .17 : .125), hy = h * (nar ? .43 : .27); g.save(); g.translate(hx, hy); g.scale(m, m); g.fillStyle = 'rgba(10,14,44,.35)'; g.beginPath(); g.ellipse(9, 12, 66, 62, 0, 0, TAU); g.fill(); g.fillStyle = '#d9a955'; g.beginPath(); g.ellipse(0, 0, 66, 62, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(120,74,30,.55)'; g.lineWidth = 1.4; for (let i = 1; i < 7; i++){ g.beginPath(); g.ellipse(0, 0, 66 - i * 9, 62 - i * 8.6, 0, 0, TAU); g.stroke(); } g.strokeStyle = '#a92b1f'; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 0, 35, 33, 0, 0, TAU); g.stroke(); g.fillStyle = '#e8bd6a'; g.beginPath(); g.ellipse(-3, -3, 29, 27, 0, 0, TAU); g.fill(); g.restore();
      // たたみ
      const f = g.createLinearGradient(0, WY - 20, 0, h); f.addColorStop(0, '#5a5434'); f.addColorStop(1, '#8a7a48'); g.fillStyle = f; g.fillRect(0, WY - h * .03, w, h); g.strokeStyle = 'rgba(30,26,14,.25)'; g.lineWidth = 1; for (let y = WY - h * .03; y < h; y += 3){ g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      // あんどん
      g.fillStyle = '#2a1c1c'; const lw = nar ? 34 : 66, lh = nar ? 74 : 138; g.fillRect(lx - lw / 2 - 4, WY - lh - 4, lw + 8, lh + 14); const l = g.createLinearGradient(0, WY - lh, 0, WY); l.addColorStop(0, '#ffc77a'); l.addColorStop(.6, '#fff0cc'); l.addColorStop(1, '#ffbe6c'); g.fillStyle = l; g.fillRect(lx - lw / 2, WY - lh, lw, lh); g.fillStyle = '#2a1c1c'; g.fillRect(lx - 1.5, WY - lh, 3, lh); g.fillRect(lx - lw / 2, WY - lh * .62, lw, 3); g.fillRect(lx - lw / 2, WY - lh * .3, lw, 3); grain(g, w, h, .09, 14, 16); });
    const SN = Array.from({ length:44 }, (_, i) => { const r = rng(300 + i); return [r(), r(), 1 + r() * 2.4, r()]; }), Q0 = w * (nar ? .24 : .27), Q1 = w * 1.03, LT = T0 + FL;
    // 布団の面。落ちた所がへこみ、波が左右へ走る
    const top = (x, T) => { const t = T - LT; let y = WY - h * .012 * sin((x - Q0) / (Q1 - Q0) * PI) - 4 * noise(x * .012, 5); if (t > 0){ const d = (x - x1) / K, a = 1 - exp(-t * 7) * cos(t * 13), r = abs(d) * 1.0 - t * 1.7; y += K * .12 * a * exp(-d * d * 3.2) - K * .15 * exp(-r * r * 14) * exp(-t * 1.7) * min(1, t * 8); } return y; };
    const FE = Array.from({ length:14 }, (_, i) => { const r = rng(500 + i); return [(r() - .5) * 1.8, .7 + r() * .9, r() * TAU, .6 + r() * .7]; });
    S.B = (g, T) => { g.drawImage(bgB, 0, 0, w, h); g.save(); g.beginPath(); g.rect(WX, W0, WW, WH); g.clip(); g.fillStyle = '#fff'; for (const [a, b, z, p] of SN){ g.globalAlpha = .55 + .45 * p; g.beginPath(); g.arc(WX + mod(a * WW + 9 * sin(T * .8 + p * 9), WW), W0 + mod(b * WH + T * (11 + z * 7), WH), z * (nar ? .7 : 1), 0, TAU); g.fill(); } g.globalAlpha = 1; g.restore(); g.fillStyle = '#d8b98c'; const bw = nar ? 3 : 6; g.fillRect(WX - 6, W0 - 6, WW + 12, bw); g.fillRect(WX - 6, W0 + WH, WW + 12, bw * 1.6); g.fillRect(WX - 6, W0, bw, WH); g.fillRect(WX + WW, W0, bw, WH); g.fillRect(WX + WW / 2 - bw / 2, W0, bw, WH); g.fillRect(WX, W0 + WH * .5, WW, bw * .6);
      const [x, y] = pos(T), t = T - LT, sink = t > 0 ? top(x1, T) - top(x1, LT) : 0;
      // まくら
      const pj = t > 0 ? K * .5 * max(0, 1 - pow((t - .35) / .35, 2)) : 0, px = x1 + K * .95, pw = K * .62; g.save(); g.translate(px, top(px, T) - K * .07 - pj); g.rotate(t > 0 ? .25 * sin(min(t, .7) / .7 * PI) : 0); blob(g, [[-pw * .5, -K * .06], [0, -K * .11], [pw * .5, -K * .06], [pw * .52, K * .08], [0, K * .1], [-pw * .52, K * .08]], '#f3ead9'); g.strokeStyle = '#8fa6c8'; g.lineWidth = 2; g.beginPath(); g.moveTo(-pw * .36, -K * .08); g.lineTo(-pw * .36, K * .085); g.moveTo(pw * .36, -K * .08); g.lineTo(pw * .36, K * .085); g.stroke(); g.restore();
      kid(g, x, y + sink + - (t > 0 ? K * .06 * min(1, t * 4) : 0), K, pose(T), t > .25 ? { ...WIN, tilt:.1 * sm(.3, .9, t), shut:mod(t, 3.1) > 2.85 || t < .8 } : WIN);
      // 掛け布団（川と同じ緑。もようは水の線）
      const b0 = h * .955; g.beginPath(); g.moveTo(Q0 - 6, b0); g.quadraticCurveTo(Q0 - 16, WY + 8, Q0 + 12, top(Q0 + 12, T) + 6); for (let q = Q0 + 14; q <= Q1; q += 6) g.lineTo(q, top(q, T)); g.lineTo(Q1, b0); g.closePath(); const f = g.createLinearGradient(0, WY - 10, 0, b0); f.addColorStop(0, '#5cc39d'); f.addColorStop(.2, '#25a083'); f.addColorStop(1, '#0d5f55'); g.fillStyle = f; g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(216,245,210,.75)'; g.lineWidth = nar ? 1.4 : 2.2; const L = nar ? 4 : 5; for (let i = 0; i < L; i++){ g.beginPath(); for (let q = Q0 - 10; q <= Q1; q += 7){ const yy = lerp(top(q, T), b0, (i + .8) / (L + .3)) + (nar ? 3 : 5) * sin(q * (nar ? .11 : .062) + i * 1.9); q < Q0 ? g.moveTo(q, yy) : g.lineTo(q, yy); } g.stroke(); } g.restore();
      g.fillStyle = '#f3ead9'; g.beginPath(); g.moveTo(Q0 - 14, b0 - 3); g.lineTo(Q1, b0 - 3); g.lineTo(Q1, b0 + h * .025); g.lineTo(Q0 - 8, b0 + h * .025); g.fill(); g.fillStyle = 'rgba(20,16,30,.35)'; g.fillRect(Q0 - 18, b0 + h * .025, w, 5);
      // 座ぶとんの猫。落ちた時に、少しはねる
      const R = nar ? 28 : 50, cj = t > 0 ? R * .55 * max(0, 1 - pow((t - .42) / .26, 2)) : 0, fy = WY + (nar ? 22 : 26); ring(g, FX, fy, R); g.save(); g.translate(FX, fy - R * .05 - cj); g.scale(R, R); const wk = t > .2 && t < 3.2; g.strokeStyle = '#efe4d2'; g.lineWidth = .15; g.lineCap = 'round'; g.beginPath(); g.moveTo(.5, .04); g.quadraticCurveTo(.95, .02 - cj * .01, .84 + .06 * sin(T * 1.4), -.3 - cj * .012); g.stroke(); g.fillStyle = '#efe4d2'; g.beginPath(); g.ellipse(.08, -.18, .58, .32, 0, 0, TAU); g.fill(); g.fillStyle = '#e58a3a'; g.beginPath(); g.ellipse(.28, -.3, .24, .16, .3, 0, TAU); g.fill(); g.fillStyle = '#efe4d2'; const hy = wk ? -.62 : -.36; g.beginPath(); g.ellipse(-.36, hy, .3, .26, 0, 0, TAU); g.fill(); poly(g, [[-.62, hy - .1], [-.6, hy - .42], [-.4, hy - .22]]); g.fill(); g.fillStyle = '#e58a3a'; poly(g, [[-.34, hy - .22], [-.12, hy - .42], [-.1, hy - .08]]); g.fill(); g.strokeStyle = g.fillStyle = '#231c1c'; g.lineWidth = .035; for (const e of [-.48, -.25]){ g.beginPath(); wk ? g.arc(e, hy + .0, .045, 0, TAU) : g.arc(e, hy, .05, .2, PI - .2); wk ? g.fill() : g.stroke(); } g.restore();
      // 舞い上がる羽
      if (t > 0 && t < 4) for (const [vx, vy, p, z] of FE){ const X = x1 + K * vx * (1 - exp(-t * 2.2)) * .9 + 10 * sin(t * 2 + p), Y = WY - K * (vy * 1.5 * (1 - exp(-t * 3)) - t * .33); if (Y > WY + 6) continue; g.save(); g.translate(X, Y); g.rotate(sin(t * 2.4 + p) * .9 + p); g.globalAlpha = clamp(4 - t); g.fillStyle = '#fff6e4'; g.beginPath(); g.ellipse(0, 0, K * .045 * z, K * .014 * z, 0, 0, TAU); g.fill(); g.restore(); } g.globalAlpha = 1; };
    // 題字：通ったあとに、1字ずつ残る。2字は夏、2字は冬
    const ls = S.$$('h3 span'), LT4 = [.13, .36, .60, .82].map(u => T0 + u * FL), ad = S.$('.ad'), fs = nar ? 44 : 84; ls.forEach((e, i) => { const [x, y] = pos(LT4[i]); e.style.left = x - (nar ? [14, 0, -4, 0][i] : 0) + 'px'; e.style.top = y - (nar ? [58, 48, 32, 14][i] : [110, 96, 66, 20][i]) + 'px'; });
    S.text = (T) => { ls.forEach((e, i) => { const k = pr(T, LT4[i] + .42, .25, ease.outCubic); show(e, k); e.style.transform = `translate(-50%, -50%) scale(${lerp(.6, 1, k)})`; }); show(ad, pr(T, LT + 1.3, .6)); };
    S.guide = (g, T) => { line(g, '#fff', q => { for (let i = 0; i <= 40; i++){ const [x, y] = pos(T0 + FL * i / 40); i ? q.lineTo(x, y) : q.moveTo(x, y); } q.moveTo(0, WY); q.lineTo(w, WY); }, 2); };
    const vel = (T) => { const a = pos(T), b = pos(T + .001); return [(b[0] - a[0]) / .001, (b[1] - a[1]) / .001]; }; S.match = () => [['場所', pos(S.c - 1e-6), pos(S.c)], ['速さ px/秒', vel(S.c - .001), vel(S.c)], ['体の角度', pose(S.c - 1e-6)[0], pose(S.c)[0]], ['水面と布団', WY, WY]];
  }),
};
Object.assign(IT.tobi, {
  desc:'岩を走って、夏の川へ飛んだ子が、空中で冬の夜へ替わり、同じ速さのまま布団に落ちます。子の場所は1本の放物線で決まり、川の水面と緑の布団も同じ高さなので、季節も服も替わったのに、1つのジャンプに見えます。題字の「とびこむ」は、通ったあとに1字ずつ残り、夏と冬をまたぎます。短編アニメの題、思い出を話す映像、季節のキャンペーンに。',
  recipe:[['画面', '950×538px の全面が絵。水面と布団の上の面は、上から80%の同じ高さ'], ['放物線', '横は一定の速さで、幅の23.5%→60%。縦は 高さ×(0.43 − 0.81u + 1.125u²)、u は飛び始めを0、着く時を1とした時間（1.9秒）'], ['替える瞬間', '2.1秒。いちばん高い所を0.4秒すぎて、落ち始めた所。着いてからでは遅い'], ['そろえる物', '子の場所・速さ・体の角度（-47°）・服の赤 #e23d28。水と布団の緑 #25a083。浮き輪と座ぶとんの黄 #ffd23c'], ['色', '前は緑と明るい黄、後は藍 #27346a と灯り #ffc77a。赤・緑・黄の3つだけが両方に出る'], ['落ちた後', '布団が、子の背の15%へこみ、波が左右へ1回走る。まくらは0.7秒はねる。水しぶきの代わりに、羽が14枚'], ['文字', '題字84px、案内14px（6：1）。4字は子が通った0.42秒後に出て、そのまま動かない。前の場面で1字、後で3字'], ['スマホ', '同じ式で、横のはばだけ縮める。題字は44px、案内は左上']],
  reduce:'飛んでいる夏の1枚と、布団に着いた冬の1枚を並べます。',
  prompt:`短編アニメーション「とびこむ」の題の画面を作ってください。夏の川へ飛んだ子が、空中で場面が替わり、冬の布団に落ちます。HTML・CSS・Canvas だけで作り、画像ファイルは使いません。
・いちばん大事な決まり：子の場所を決める式は1つだけ。前の場面も後の場面も、その同じ式を使う。横は一定の速さ、縦は放物線。飛んでから着くまで1.9秒。
・前の場面（夏）：左に高い岩、奥に3段の明るい木々、上から日ざし、下20%が緑の川。右に、黄色い浮き輪で両手をふる友だち。子は赤い海水パンツ。
・後の場面（冬の夜）：藍色の部屋。左にあんどんの灯り、壁に麦わら帽子、右上の窓に雪。下に、川と同じ緑に波のもようの布団。浮き輪と同じ場所に、同じ黄色の座ぶとんと猫。子は赤い寝間着で、姿勢は同じ。
・高さをそろえる：川の水面と、布団の上の面を、どちらも上から80%にする。
・色：緑 #25a083、赤 #e23d28、黄 #ffd23c は両方の場面で同じ。前は明るい黄緑、後は藍 #27346a と灯り #ffc77a。
・動きの順番：岩の上を1秒走る → 飛ぶ → いちばん高い所をすぎて0.4秒（始まりから2.1秒）で、効果なしに場面を替える → 同じ速さで落ち続け、2.9秒に着く → 布団がへこんで波が左右へ走り、まくらと猫がはね、羽が舞う → 子は足をばたばたさせる。
・題字：太いゴシックの白、84px。「と」「び」「こ」「む」を、子が通った0.42秒後に、放物線にそって1字ずつ置く。1字目は夏、残りは冬で出る。替わっても動かさない。
・案内：「短編アニメーション　11分／1月16日（土）19時／川辺の公民館で上映」14px。左下に、着いて1.3秒後。
・操作：「つなぎをゆっくり見る」ボタン（4分の1の速さと、放物線の点線）と、前後を行き来するつまみ。
・スマホ：式は同じで横のはばだけ縮める。題字44px。友だち・猫・窓も消さない。
・動きを減らす設定：飛んでいる夏と、着いた冬の2枚を並べる。
・入れない物：替わる時の白い光、薄くなる効果、止め絵、飛ぶ線の飾り。`,
  code:`// 場面が替わっても、この式は替えない
const 場所 = (秒) => { const u = (秒 - 1) / 1.9;            // 1秒で飛び、1.9秒で着く
  return [ 幅 * (.235 + .365 * u), 高さ * (.43 - .81 * u + 1.125 * u * u) ]; };
const 夏 = 秒 < 2.1;
夏 ? 川を描く(水面 = 高さ * .8) : 部屋を描く(布団 = 高さ * .8);
子を描く(...場所(秒), 姿勢(秒), 夏 ? 海水パンツ : 寝間着);   // 変えるのは服だけ`,
});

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
    const edge = (T) => T < J0 ? 99 : T > J1 ? -1 : 19 * pow(1 - (T - J0) / (J1 - J0), 1.7);
    const BC = ['#7c2f22', '#2f4a4a', '#a5752f', '#5b3a26', '#c9b182', '#3d4a2c', '#8e4a2a', '#22303f', '#b9944f', '#6a2a2a'];
    const books = (k, s, r) => { const key = 'b' + mod(k, 9) + s + r; let v = mem.get(key); if (!v){ const q = rng(mod(k, 9) * 131 + (s > 0 ? 7 : 3) + r * 17); v = []; let z = .06; while (z < DZ - .1){ const t = .07 + q() * .11; if (q() > .06) v.push([z, min(z + t * .93, DZ - .03), .26 + q() * .12, BC[floor(q() * BC.length)], q()]); z += t; } mem.set(key, v); } return v; };
    const quad = (g, s, x, z0, z1, y0a, y0b, y1a, y1b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(X(s * x, z0), Y(y0a, z0)); g.lineTo(X(s * x, z1), Y(y0b, z1)); g.lineTo(X(s * x, z1), Y(y1b, z1)); g.lineTo(X(s * x, z0), Y(y1a, z0)); g.fill(); };
    const arc = (g, x, z, back, y0 = YS, top = .62) => { const n = 14; for (let i = 0; i <= n; i++){ const a = (back ? n - i : i) / n * PI; g.lineTo(X(-cos(a) * x, z), Y(y0 - sin(a) * top, z)); } };
    // 杉の葉のかたまり・しだ（先に描いておく）
    const tuft = (seed, cs) => [0, 1, 2, 3].map(f => sheet(260, 200, 1, (g) => { const r = rng(seed); for (let i = 0; i < 260; i++){ const a = r() * TAU, d = sqrt(r()), x = 130 + cos(a) * d * 96, y = 92 + sin(a) * d * 66, c = cs[floor(r() * cs.length)]; g.strokeStyle = fog(c, .8 + f * 4.4, LB); g.lineWidth = 2.4 + r() * 2; g.lineCap = 'round'; const b = .5 * PI + (x - 130) / 130 + (r() - .5) * .8, l = 12 + r() * 22; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(b) * l, y + sin(b) * l); g.stroke(); } }));
    const TF = [tuft(5, ['#123822', '#1d5030', '#0c2a1b', '#2f6b3c']), tuft(8, ['#1d5030', '#2f6b3c', '#4c8a45', '#123822'])];
    const fern = [0, 1, 2, 3].map(f => sheet(200, 130, 1, (g) => { const r = rng(4); for (let i = 0; i < 15; i++){ const a = -PI * (.08 + .84 * i / 14), l = 74 + r() * 34, ex = 100 + cos(a) * l, ey = 122 + sin(a) * l * .95; g.strokeStyle = g.fillStyle = fog(['#2f6b3c', '#5f9a48', '#1d5030'][i % 3], .8 + f * 4.4, LB); g.lineWidth = 2; const P2 = (t) => [lerp(100, ex, t), lerp(122, ey, t) + 26 * t * t]; g.beginPath(); for (let t = 0; t <= 1; t += .1) t ? g.lineTo(...P2(t)) : g.moveTo(...P2(0)); g.stroke(); for (let t = .18; t < 1; t += .085){ const [x, y] = P2(t), n = (1 - t) * 15 + 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a - 1.1) * n, y + sin(a - 1.1) * n); g.moveTo(x, y); g.lineTo(x + cos(a + 1.1) * n, y + sin(a + 1.1) * n); g.stroke(); } } }));
    const back = sheet(w, h, D(), (g) => { const q = g.createRadialGradient(VX, VY, h * .05, VX, VY, h * .95); q.addColorStop(0, '#fbfbd6'); q.addColorStop(.22, '#dfe9a6'); q.addColorStop(.5, '#7fab63'); q.addColorStop(1, '#1f5232'); g.fillStyle = q; g.fillRect(0, 0, w, h); const r = rng(3); for (let L = 0; L < 3; L++) for (let i = 0; i < 26; i++){ const x = VX + (r() - .5) * w * 1.3, d = abs(x - VX) / w, t = (2 + L * 3 + d * 14) * (nar ? .7 : 1); if (d < .03 + L * .02) continue; g.fillStyle = `rgba(${[90, 62, 40][L]},${[128, 98, 72][L]},${[76, 58, 40][L]},${.3 + L * .12})`; g.fillRect(x, 0, t, Y(YF, 9 - L * 2)); } });
    function D(){ return max(1.25, dpr); }
    const light = sheet(w, h, 1, (g) => { const q = g.createRadialGradient(VX, VY, 0, VX, VY, h * .36); q.addColorStop(0, 'rgba(255,250,224,.96)'); q.addColorStop(.45, 'rgba(255,244,205,.78)'); q.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    const vig = sheet(w, h, 1, (g) => { const q = g.createRadialGradient(VX, VY, h * .45, VX, VY, max(w, h) * .66); q.addColorStop(0, 'rgba(14,12,6,0)'); q.addColorStop(1, 'rgba(14,12,6,.5)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
    // 版画のような、縦の細い陰。柱にも幹にも同じ本数
    const hatch = (g, a, b, y0, y1, c, wd, n = 5, wob = 0) => { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); for (let i = 0; i < n; i++){ const u = a + (b - a) * pow((i + .5) / n, 1.7); g.moveTo(u, y0); wob ? g.quadraticCurveTo(u + wob * (i % 2 ? 1 : -1), (y0 + y1) / 2, u, y1) : g.lineTo(u, y1); } g.stroke(); };
    const bayA = (g, k, z0, z1) => { const m = (z0 + z1) / 2, f = (c) => fog(c, m, LA), a = max(z0, ZN);
      g.fillStyle = f(k % 2 ? '#4a2f1a' : '#402817'); g.beginPath(); arc(g, XW, a); arc(g, XW, z1, true); g.closePath(); g.fill();
      if (z0 < 9){ g.strokeStyle = f('#2a190d'); g.lineWidth = max(.6, 2.4 / m); g.beginPath(); for (let i = 1; i < 8; i++){ const q = i / 8 * PI; g.moveTo(X(-cos(q) * XW, a), Y(YS - sin(q) * .62, a)); g.lineTo(X(-cos(q) * XW, z1), Y(YS - sin(q) * .62, z1)); } g.stroke(); }
      const fl = (x0, x1, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(X(x0, a), Y(YF, a)); g.lineTo(X(x1, a), Y(YF, a)); g.lineTo(X(x1, z1), Y(YF, z1)); g.lineTo(X(x0, z1), Y(YF, z1)); g.fill(); };
      fl(-XW, XW, f(k % 2 ? '#7a5230' : '#6d4829')); fl(-XW * .52, XW * .52, f('#8d3424')); fl(-XW * .47, -XW * .43, f('#d6a95c')); fl(XW * .43, XW * .47, f('#d6a95c')); { const c = z0 + DZ * .5; if (c > ZN){ const u = (c - ZN) / 1; } }
      for (const s of [-1, 1]){ quad(g, s, XW, a, z1, YS, YS, YF, YF, f('#2a190d')); const R = 5, H = (YF - YS) / R; for (let r = 0; r < R; r++){ const y1 = YF - r * H - .05; if (z0 < 7.5) for (const [b0, b1, bh, c, t] of books(k, s, r)){ const p = z0 + b0, q = z0 + b1; if (q < ZN) continue; const pa = max(p, ZN); quad(g, s, XW, pa, q, y1 - bh * .92, y1 - bh * .92, y1, y1, f(c)); if (z0 < 4.4 && t > .35) quad(g, s, XW, pa, q, y1 - bh * .74, y1 - bh * .74, y1 - bh * .66, y1 - bh * .66, f('#e2c98e')); } else for (let i = 0; i < 4; i++) quad(g, s, XW, z0 + i * DZ / 4, z0 + (i + .9) * DZ / 4, y1 - .3, y1 - .3, y1, y1, f(BC[mod(i * 3 + r + k, 10)])); quad(g, s, XW, a, z1, y1, y1, y1 + .05, y1 + .05, f('#a87a43')); } } };
    const postA = (g, k, z) => { const f = (c) => fog(c, z, LA), t = Y(YS - .1, z), b = Y(YF, z); g.fillStyle = f('#6b4423'); g.beginPath(); arc(g, XW, z); arc(g, XW - PW, z, true, YS, .50); g.closePath(); g.fill();
      for (const s of [-1, 1]){ const a = X(s * XW, z), c = X(s * (XW - PW), z), d = c - a; g.fillStyle = f('#8a5a30'); g.fillRect(a, t, d, b - t); g.fillStyle = f('#b98146'); g.fillRect(c - d * .3, t, d * .3, b - t); hatch(g, a, c, t, b, f('#4a2d17'), max(.6, 2.2 / z)); g.fillStyle = f('#5a3819'); g.fillRect(a - d * .1, b - (b - t) * .05, d * 1.25, (b - t) * .05); g.fillRect(a - d * .1, t, d * 1.25, (b - t) * .03); }
      const ly = Y(YS - .28, z), lr = .1 / z * F; g.strokeStyle = f('#2a190d'); g.lineWidth = max(.6, 2 / z); g.beginPath(); g.moveTo(VX, Y(YS - .5, z)); g.lineTo(VX, ly); g.stroke(); g.fillStyle = f('#fff2c4'); g.beginPath(); g.arc(VX, ly + lr, lr, 0, TAU); g.fill(); g.fillStyle = f('#d6a95c'); g.beginPath(); g.ellipse(VX, ly + lr * .25, lr * 1.15, lr * .35, 0, PI, TAU); g.fill(); };
    const bayB = (g, k, z0, z1) => { const m = (z0 + z1) / 2, f = (c) => fog(c, m, LB), a = max(z0, ZN); const fl = (x0, x1, c, p = a, q = z1) => { g.fillStyle = c; g.beginPath(); g.moveTo(X(x0, p), Y(YF, p)); g.lineTo(X(x1, p), Y(YF, p)); g.lineTo(X(x1, q), Y(YF, q)); g.lineTo(X(x0, q), Y(YF, q)); g.fill(); };
      fl(-6, 6, f('#2b4a26')); fl(-XW * .52, XW * .52, f('#a0713c')); const sa = max(z0 + DZ * .1, ZN), sb = z0 + DZ * .42; if (sb > ZN) fl(-XW * .52, XW * .52, f('#6d4826'), sa, sb); // 幹の影が、道を横切る
      const L = z1 < 3 ? 0 : z1 < 6.5 ? 1 : z1 < 11 ? 2 : 3; for (const s of [-1, 1]) for (let j = 1; j >= 0; j--){ const z = z0 + DZ * (.3 + .4 * j); if (z < .5) continue; const q = F / z, wd = q * (.62 + .2 * mod(k + j, 2)); g.drawImage(fern[L], X(s * (XW * .86 + .12 * j), z) - wd / 2, Y(YF + .03, z) - wd * .62, wd, wd * .65); } };
    const postB = (g, k, z, T) => { const f = (c) => fog(c, z, LB), t = 0, b = Y(YF, z), L = z < 2.6 ? 0 : z < 6 ? 1 : z < 11 ? 2 : 3; for (const s of [-1, 1]){ // 後ろの列の幹
        const x2 = X(s * (XW + .95), z + .7), w2 = .2 / (z + .7) * F; g.fillStyle = fog('#4a3524', z + 4, LB); g.fillRect(x2 - w2 / 2, 0, w2, Y(YF, z + .7));
        const a = X(s * XW, z), c = X(s * (XW - PW), z), d = c - a, top = (y) => .5 * d * .16 * (1 - y); g.fillStyle = f('#6b4128'); g.beginPath(); g.moveTo(a + d * .08, t); g.lineTo(c - d * .08, t); g.lineTo(c, b - (b - t) * .10); g.quadraticCurveTo(c + d * .05, b - 2, c + d * .55, b + .04 / z * F); g.lineTo(a - d * .5, b + .04 / z * F); g.quadraticCurveTo(a - d * .05, b - 2, a, b - (b - t) * .10); g.fill();
        g.fillStyle = f('#a9683c'); g.beginPath(); g.moveTo(c - d * .32, t); g.lineTo(c - d * .08, t); g.lineTo(c, b - (b - t) * .1); g.lineTo(c - d * .3, b - (b - t) * .06); g.fill(); hatch(g, a + d * .04, c, t, b - 3, f('#38200f'), max(.6, 2.2 / z), 5, d * .05); }
      const sw = .02 * sin(T * .9 + k), q = F / z; for (let j = 1; j >= 0; j--) for (let i = 0; i < 7; i++){ const an = (i + (j ? .1 : .5)) / 7 * PI, R = 1 + .13 * sin(k * 3 + i * 2.1) + j * .42, x = -cos(an) * XW * 1.06 * R, y = YS - .02 - sin(an) * .60 * R, wd = q * (1.22 + .24 * sin(i * 1.7 + k + j)); if (Y(y, z) + wd * .4 < 0) continue; g.drawImage(TF[(i + k) & 1][L], X(x + sw, z) - wd / 2, Y(y, z) - wd * .4, wd, wd * .77); } };
    // 舞う紙。境目が通ると、葉になる
    const FL = Array.from({ length:16 }, (_, i) => { const r = rng(60 + i); return [(r() - .5) * 1.7, -.7 + r() * 1.2, r() * 9, r() * TAU, .6 + r() * .7]; });
    S.draw = (g, T, force) => { const cz = dist(T), ed = force === 'A' ? 99 : force === 'B' ? -1 : edge(T), k0 = floor(cz / DZ);
      if (ed > 90){ g.fillStyle = '#ffe8b2'; g.fillRect(0, 0, w, h); } else g.drawImage(back, 0, 0, w, h);
      for (let k = k0 + N; k >= k0; k--){ const z0 = k * DZ - cz, z1 = z0 + DZ, tree = z0 + DZ * .5 > ed; if (z1 > ZN) tree ? bayB(g, k, z0, z1) : bayA(g, k, z0, z1); if (z0 > ZN) z0 > ed ? postB(g, k, z0, T) : postA(g, k, z0); }
      for (const [x, y, z, p, s] of FL){ const zz = mod(z - cz, 9) + .7, yy = y + .18 * sin(T * .7 + p), q = F / zz, leaf = zz > ed; g.save(); g.translate(X(x + .12 * sin(T * .6 + p * 2), zz), Y(yy, zz)); g.rotate(p + T * .5 * s); g.scale(1, .35 + .65 * abs(sin(T * 1.1 + p))); g.globalAlpha = clamp((zz - .7) * 2) * clamp((9.5 - zz) * 1); if (leaf){ g.fillStyle = fog('#8fae3a', zz, LB); g.beginPath(); g.ellipse(0, 0, q * .055, q * .02, 0, 0, TAU); g.fill(); } else { g.fillStyle = fog('#f3e6c4', zz, LA); g.fillRect(-q * .055, -q * .038, q * .11, q * .076); g.fillStyle = fog('#9c8a66', zz, LA); for (let i = 0; i < 4; i++) g.fillRect(-q * .04, -q * .026 + i * q * .015, q * .08 * (i === 3 ? .5 : 1), q * .004); } g.restore(); }
      g.globalAlpha = 1; g.drawImage(light, 0, 0, w, h); g.drawImage(vig, 0, 0, w, h); };
    S.A = (g, T) => { S.draw(g, T, 'A'); kan(g, 1); }; S.B = (g, T) => { S.draw(g, T, 'B'); kan(g, 0); };   // 動きを減らす設定で並べる2枚
    const kan = (g, bar) => { const z = nar ? 128 : 196; g.fillStyle = '#22170c'; g.font = `900 ${z}px "Noto Sans JP", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('木', VX, VY); if (bar) g.fillRect(VX - z * .185, VY + z * .23, z * .37, z * .105); };
    const h3 = S.$('h3'), bar = S.$('h3 em'), ad = S.$('.ad'); S.text = (T) => { const u = pr(T, S.c, .7, ease.inCubic); show(h3, pr(T, .3, .5)); show(bar, 1 - sm(.6, 1, u)); bar.style.transform = `translate(-50%, ${u * 260}%) rotate(${u * 24}deg)`; show(ad, pr(T, J1 + .5, .6)); };
    S.guide = (g, T) => { const cz = dist(T), k0 = floor(cz / DZ); line(g, '#fffbe0', q => { for (const s of [-1, 1]) for (const y of [YF, YS]){ q.moveTo(X(s * (XW - PW), 14), Y(y, 14)); q.lineTo(X(s * (XW - PW), .5), Y(y, .5)); } for (let k = k0 + 1; k < k0 + 5; k++){ const z = k * DZ - cz; if (z < .5) continue; for (const s of [-1, 1]){ q.moveTo(X(s * (XW - PW), z), Y(YS, z)); q.lineTo(X(s * (XW - PW), z), Y(YF, z)); } } }, 1.6); };
    S.match = () => { const z = (n) => (floor(dist(S.c) / DZ) + n) * DZ - dist(S.c), p = (z) => [X(XW - PW, z), X(XW, z), Y(YF, z)]; return [['手前から2本目の柱と幹（内・外・根元）', p(z(2)), p(z(2))], ['5本目', p(z(5)), p(z(5))], ['歩く速さ', (dist(J0) - dist(J0 - .1)) * 10, (dist(J1 + .1) - dist(J1)) * 10]]; };
  }),
};
Object.assign(IT.mori, {
  desc:'古い書庫の通路を歩いていくと、奥の柱から順に杉の木へ替わり、本棚の通路が森の道になります。柱と幹は同じ場所・同じ太さで、消える点も歩く速さも変わらないので、立ち止まらずに別の場所へ入ったように感じます。まん中の大きな「本」は、横線が1本とれて「木」になります。図書館や出版の催し、紙や木の物を作る会社の、始まりの映像に。',
  recipe:[['画面', '消える点は左右のまん中・上から44%。通路は左右対称'], ['奥行きの式', '画面の横 = 中央 + 横の位置 ÷ 奥行き × 430px。柱も幹も、横は1.42、太さ0.24、奥行き1.5おき（1.0＝目の高さ）'], ['そろえる物', '柱と幹の場所と太さ、じゅうたんと道のはば（通路の52%）、消える点の光、毎秒1.15の歩く速さ'], ['替える順', '2.2〜4.0秒。境目が奥行き19から手前へ来る。境目より奥の柱は木、手前の柱は本棚のまま'], ['文字', '「木」196px（太さ900）に、別の横線を足して「本」にする。3.1秒から0.7秒で横線だけが落ちる。案内は24pxと14px'], ['色', '前は樫 #8a5a30・じゅうたん #8d3424・灯り #ffe8b2。後は幹 #6b4128・道 #a0713c・葉 #1d5030。奥ほど光の色へ近づける'], ['細い陰', '柱にも幹にも、縦の細い線を5本ずつ。同じ場所に引くので、材木が木にもどって見える'], ['スマホ', '「木」128px。通路のはばを1.02にして、両わきの柱が画面に入る']],
  reduce:'「本」の書庫と「木」の森を並べます。柱と幹が同じ場所にあります。',
  prompt:`図書館の催し「本の森づくり」の画面を作ってください。本棚の通路を歩いていくと、奥から順に杉の森へ替わります。HTML・CSS・Canvas（2D）で作り、画像ファイルと3Dの部品は使いません。
・奥行きは1つの式で決める：画面の横 = 中央 + 横の位置 ÷ 奥行き × 画面の高さの0.8倍。縦も同じ。消える点は左右のまん中、上から44%。
・前の場面：両わきに5段の本棚、奥行き1.5ごとに樫の柱と半円の天井の梁、丸い灯り。床に赤いじゅうたん。紙が何枚か舞う。奥は、うすい黄色の光。
・後の場面：柱と同じ番号・同じ場所・同じ太さに杉の幹。梁の所に葉のかたまり、床にしだ、じゅうたんと同じはばの土の道、幹の影が道を横切る。紙は葉になる。奥の光は同じ場所。
・替わり方：画面を一度に替えない。境目を「奥行き」で持ち、1.8秒で、いちばん奥から手前へ動かす。境目より奥は森、手前は書庫で描く。その間も、歩く速さ（毎秒1.15）は変えない。
・文字：まん中の光の前に、太いゴシックの「木」196px。その下の方に横線を1本足して「本」に見せる。替わる途中で横線だけが、少し傾いて落ち、「木」になる。「木」は1pxも動かさない。
・案内：下の中央に「読みおえた本を、杉の苗に。」24px、「みどり谷図書館　本の森づくり／3月7日（日）10時　東の書庫の前で」14px。
・色：樫 #8a5a30、赤茶 #8d3424、灯り #ffe8b2 → 幹 #6b4128、道 #a0713c、葉 #1d5030。奥にある物ほど、光の色を混ぜて薄くする。
・絵の感じ：版画のように、柱と幹に縦の細い線を5本ずつ引く。
・順番：0〜2.2秒は書庫を歩く → 2.2〜4.0秒で奥から森へ → 4.5秒に案内 → 4.6秒から、ゆっくりの歩みになる。
・操作：「つなぎをゆっくり見る」ボタン（4分の1の速さ。柱の場所に点線）と、前後を行き来するつまみ。
・スマホ：同じ式で通路のはばだけせまくし、「木」は128px。文と字は変えない。
・動きを減らす設定：書庫の「本」と、森の「木」の2枚を並べる。
・入れない物：全体が薄くなって替わる効果、白く光る効果、急に進む動き。`,
  code:`const 横 = (x, z) => 中央x + x / z * 高さ * .8, 縦 = (y, z) => 高さ * .44 + y / z * 高さ * .8;
const 境目 = 19 * (1 - (秒 - 2.2) / 1.8) ** 1.7;          // 奥から手前へ来る
for (let 番号 = 奥; 番号 >= 手前; 番号--) {                // 奥から描く
  const z = 番号 * 1.5 - 歩いた道のり;                     // 場所は、前も後も同じ
  z > 境目 ? 幹(横(±1.42, z), 太さ = .24 / z) : 柱(横(±1.42, z), 太さ = .24 / z);
}`,
});

/* ---------- あき店 → 開いた店 ---------- 手前を通るトラックの箱の、まん中に境目を置く。境目はいつも箱のかげにあるので、替わる所は見えない */
IT.truck = { name:'トラックが通りすぎると、あき店に灯りがつく', en:'Wipe by a Passing Truck', h:570, wide:true, tags:['手前の物でかくす', '線と平塗り', '商店街', '時間がたつ'],
  init:(el) => cut(el, 'truck', { c:3, j:[1.5, 4.7], a:.8, b:8, paper:'#f6ecd6', pair:['シャッターの下りた、あき店。はり紙は「貸店舗」。', 'おかず屋「みつば」が開いた夕方。みつ橋商店街、あき店の見学会。2月20日（土）11時、みつばの前に集合。', '建物の形と場所、電柱、白い猫。その前を、赤いトラックが「あき店に、灯りを。」の字を見せて通りすぎます。'] }, `
    <h3 class="mx-u-cut-sr">あき店に、灯りを。</h3>
    <p class="ad"><b>みつ橋商店街　<i>あき店の見学会</i></b><span><i>2月20日（土）11時</i>　<i>みつばの前に集合</i></span></p>`, (S) => {
    const { w, h, nar, dpr } = S, D = max(1.25, dpr), INK = '#1e2130', RED = '#d93a26', CR = '#fff3d9', GY = h * (nar ? .80 : .845), LW = nar ? 1.6 : 2.2;
    const SW = nar ? w * .80 : 470, X0 = nar ? w * .5 - SW * .5 : w * .5 - SW * .5, X1 = X0 + SW, H1 = nar ? 168 : 196, H2 = nar ? 118 : 118, Y1 = GY - H1, Y2 = Y1 - H2, BW = nar ? w * 1.18 : w * .60, CAB = nar ? 118 : 196;
    const box = (g, x, y, a, b, c, r = 0) => { g.beginPath(); r ? g.roundRect(x, y, a, b, r) : g.rect(x, y, a, b); if (c){ g.fillStyle = c; g.fill(); } g.stroke(); }, shp = (g, p, c, cl = true) => { poly(g, p, cl); if (c){ g.fillStyle = c; g.fill(); } g.stroke(); }, cir = (g, x, y, r, c, r2 = r) => { g.beginPath(); g.ellipse(x, y, r, r2, 0, 0, TAU); g.fillStyle = c; g.fill(); g.stroke(); }, ln = (g, ...p) => { g.beginPath(); for (let i = 0; i < p.length; i += 4){ g.moveTo(p[i], p[i + 1]); g.lineTo(p[i + 2], p[i + 3]); } g.stroke(); }, txt = (g, s, x, y, z, c, wt = 900, al = 'center') => { g.font = `${wt} ${z}px "Noto Sans JP", sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
    const pen = (g, k = 1) => { g.strokeStyle = INK; g.lineWidth = LW * k; g.lineJoin = g.lineCap = 'round'; };
    // 人。k は背の高さ
    const man = (g, x, y, k, o) => { g.save(); g.translate(x, y); g.scale(k * (o.d || 1), k); g.lineWidth = LW / k; const P2 = o.pants || '#3b4a6b'; if (!o.half){ box(g, -.11, -.36, .10, .34, P2); box(g, .02, -.36, .10, .34, P2); g.fillStyle = INK; g.beginPath(); g.ellipse(-.04, -.015, .085, .025, 0, 0, TAU); g.ellipse(.09, -.015, .085, .025, 0, 0, TAU); g.fill(); }
      g.beginPath(); g.moveTo(-.15, -.32); g.quadraticCurveTo(-.19, -.66, -.07, -.73); g.lineTo(.08, -.73); g.quadraticCurveTo(.19, -.66, .16, -.32); g.closePath(); g.fillStyle = o.c; g.fill(); g.stroke(); if (o.apron) shp(g, [[-.09, -.66], [.10, -.66], [.13, -.30], [-.12, -.30]], '#fff');
      g.lineWidth = .085; g.strokeStyle = INK; const A = o.arm || [.24, -.44]; g.beginPath(); g.moveTo(.04, -.64); g.quadraticCurveTo(.10, -.44, A[0], A[1]); g.stroke(); g.lineWidth = .085 - LW * 1.7 / k; g.strokeStyle = o.c2 || o.c; g.stroke(); g.strokeStyle = INK; g.lineWidth = LW / k; cir(g, A[0] + .02, A[1], .035, '#f0bf95');
      cir(g, .01, -.85, .12, '#f0bf95'); g.fillStyle = o.hair; g.beginPath(); g.moveTo(.09, -.94); g.quadraticCurveTo(-.02, -.90, -.05, -.80); g.quadraticCurveTo(-.10, -.74, -.12, -.80); g.quadraticCurveTo(-.17, -.99, .0, -1.0); g.quadraticCurveTo(.10, -1.0, .13, -.90); g.closePath(); g.fill(); g.stroke(); if (o.bun) cir(g, -.13, -.95, .055, o.hair); if (o.cap){ g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-.13, -.91); g.quadraticCurveTo(-.13, -1.05, .01, -1.05); g.quadraticCurveTo(.14, -1.05, .14, -.92); g.closePath(); g.fill(); g.stroke(); }
      g.fillStyle = INK; g.beginPath(); g.arc(.075, -.86, .014, 0, TAU); g.fill(); g.beginPath(); g.arc(.065, -.82, .035, .3, 1.7); g.stroke(); g.restore(); };
    /* ---- どちらの場面も、同じ寸法で建物を描く ---- */
    const town = (B) => sheet(w, h, D, (g) => { pen(g); g.fillStyle = B ? '#ffcf96' : '#c5d2d6'; g.fillRect(0, 0, w, h); if (B){ const q = g.createLinearGradient(0, 0, 0, GY); q.addColorStop(0, '#f49a6b'); q.addColorStop(1, '#ffe3ae'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
      const cl = (x, y, z) => { g.fillStyle = B ? '#ffe9c8' : '#e3eaea'; g.beginPath(); g.roundRect(x, y, z, z * .16, z * .08); g.roundRect(x + z * .2, y - z * .1, z * .5, z * .16, z * .08); g.fill(); }; cl(w * .05, h * .15, nar ? 70 : 130); cl(w * .74, h * .09, nar ? 60 : 150);
      // 両どなり
      const wl = B ? '#e9c9a2' : '#cfcabd', wr = B ? '#d9a184' : '#b9bdb8'; box(g, -6, GY - H1 * 1.32, X0 + 4, H1 * 1.32, wl); box(g, X1 + 2, GY - H1 * 1.05, w - X1 + 10, H1 * 1.05, wr); shp(g, [[-8, GY - H1 * 1.32], [X0 + 2, GY - H1 * 1.32], [X0 - 14, GY - H1 * 1.5], [-8, GY - H1 * 1.5]], B ? '#8f5a48' : '#7f8a8c'); shp(g, [[X1 + 2, GY - H1 * 1.05], [w + 8, GY - H1 * 1.05], [w + 8, GY - H1 * 1.22], [X1 + 14, GY - H1 * 1.22]], B ? '#5f6f8a' : '#74808a');
      if (!nar){ for (const [x, y, a, b] of [[44, GY - 206, 92, 66], [44, GY - 108, 92, 108], [X1 + 66, GY - 150, 96, 62]]){ box(g, x, y, a, b, B ? '#ffe08a' : '#8fa0a8'); ln(g, x + a / 2, y, x + a / 2, y + b, x, y + b * .5, x + a, y + b * .5); } }
      // 右の木。冬の枝 → 花（スマホでは店の後ろ）
      const wood = () => { const tx = nar ? w - 6 : X1 + 118, R = nar ? .62 : 1; g.lineWidth = 9 * R; g.strokeStyle = B ? '#7a4a36' : '#6b5f57'; ln(g, tx, GY, tx, GY - 150 * R); g.lineWidth = 5 * R; const br = [[-52, -212], [48, -220], [-20, -246], [70, -170], [-70, -160], [22, -260]]; br.forEach(([a, b]) => ln(g, tx, GY + (-120 - abs(b + 160) * .2) * R, tx + a * R, GY + b * R)); pen(g); if (B){ const r = rng(5); for (const [a, b] of br) for (let i = 0; i < 7; i++) { const x = tx + (a + (r() - .5) * 62) * R, y = GY + (b + (r() - .5) * 54) * R; g.fillStyle = ['#ffd6d9', '#ffb8c1', '#fff0ee'][floor(r() * 3)]; g.lineWidth = LW * .6; g.beginPath(); g.arc(x, y, (13 + r() * 9) * R, 0, TAU); g.fill(); g.stroke(); } pen(g); } }; if (nar) wood();
      // 店：2階
      box(g, X0, Y2, SW, H2, B ? '#e8bf86' : '#cdbf9f'); g.lineWidth = LW * .5; for (let y = Y2 + 12; y < Y1; y += 12) ln(g, X0, y, X1, y); pen(g); shp(g, [[X0 - 14, Y2], [X1 + 14, Y2], [X1 - 8, Y2 - (nar ? 32 : 40)], [X0 + 8, Y2 - (nar ? 32 : 40)]], B ? '#4c5c7c' : '#6c7682'); g.lineWidth = LW * .5; for (let i = 1; i < 16; i++) ln(g, lerp(X0 - 14, X1 + 14, i / 16), Y2, lerp(X0 + 8, X1 - 8, i / 16), Y2 - (nar ? 32 : 40)); pen(g);
      for (const u of [.12, .60]){ const a = SW * .28, b = H2 * .56, x = X0 + SW * u, y = Y2 + H2 * .16; box(g, x, y, a, b, B ? '#ffdf80' : '#7f929c'); if (B){ g.save(); g.beginPath(); g.rect(x, y, a, b); g.clip(); shp(g, [[x, y], [x + a * .22, y], [x + a * .1, y + b], [x, y + b]], '#fff3d9'); shp(g, [[x + a, y], [x + a * .78, y], [x + a * .9, y + b], [x + a, y + b]], '#fff3d9'); g.restore(); } else { g.fillStyle = '#93a6af'; g.fillRect(x + 1, y + 1, a - 2, b * .4); shp(g, [[x + a * .56, y + b * .1], [x + a * .7, y + b * .34], [x + a * .62, y + b * .5], [x + a * .8, y + b * .86]], null, false); } pen(g); ln(g, x + a / 2, y, x + a / 2, y + b); box(g, x - 4, y + b, a + 8, 7, B ? '#b77b4c' : '#a39a86'); if (B) for (let i = 0; i < 3; i++){ const fx = x + a * (.2 + .3 * i); cir(g, fx - 5, y + b - 8, 6, '#4f9a5c'); cir(g, fx + 5, y + b - 9, 6, '#4f9a5c'); cir(g, fx, y + b - 14, 4.5, RED); box(g, fx - 8, y + b - 4, 16, 10, '#c9693f'); } }
      // 看板
      const SY = Y1 - (nar ? 6 : 4), SH = H1 * .20; box(g, X0 + 8, SY, SW - 16, SH, B ? '#2f7d5b' : '#b3a78e'); if (B){ txt(g, 'おかず屋　みつば', w / 2, SY + SH * .54, SH * .66, '#fff3d9'); } else { g.globalAlpha = .28; txt(g, '時計・めがね', w / 2, SY + SH * .54, SH * .62, INK, 700); g.globalAlpha = 1; g.fillStyle = 'rgba(150,84,48,.55)'; for (const u of [.1, .34, .77]){ g.fillRect(X0 + SW * u, SY + SH - 1, 3, 14 + u * 20); } }
      const TY = SY + SH, IH = GY - TY - 4, IX = X0 + 16, IW = SW - 32; box(g, X0, TY, SW, GY - TY, B ? '#c58a55' : '#a99e88');
      if (!B){ box(g, IX, TY + 6, IW, IH, '#8fa3ad'); g.lineWidth = LW * .5; for (let y = TY + 16; y < GY - 4; y += 10) ln(g, IX, y, IX + IW, y); pen(g); box(g, IX, GY - 10, IW, 10, '#6e7f88'); box(g, w / 2 - 14, GY - 24, 28, 9, '#c9d2d4'); const a = nar ? 74 : 104, b = nar ? 92 : 104, px = w / 2 - a / 2, py = TY + IH * .18; g.save(); g.translate(px + a / 2, py + b / 2); g.rotate(-.045); box(g, -a / 2, -b / 2, a, b, '#fff'); txt(g, '貸店舗', 0, -b * .18, a * .27, RED); txt(g, '9年あいています', 0, b * .13, a * .108, INK, 700); txt(g, 'みつ橋商店街', 0, b * .31, a * .108, INK, 700); g.restore(); pen(g); for (const u of [.02, .13, .86, .96]){ const x = X0 + SW * u; g.strokeStyle = '#5f7350'; ln(g, x, GY, x - 7, GY - 15, x, GY, x + 2, GY - 22, x, GY, x + 9, GY - 13); g.strokeStyle = INK; } }
      else { box(g, IX, TY + 6, IW, IH, '#ffd36b'); g.save(); g.beginPath(); g.rect(IX, TY + 6, IW, IH); g.clip(); const q = g.createRadialGradient(w / 2, TY + 20, 10, w / 2, TY + 40, IW * .6); q.addColorStop(0, '#fff6c8'); q.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = q; g.fillRect(IX, TY, IW, IH);
        const sy = TY + IH * .44; box(g, IX - 4, sy, IW + 8, 5, '#a8693c'); for (let i = 0; i < (nar ? 5 : 8); i++){ const x = IX + IW * (i + .5) / (nar ? 5 : 8), t = i % 4; if (t === 0){ box(g, x - 15, sy - 19, 30, 19, '#9aa7ad', 3); box(g, x - 18, sy - 24, 36, 6, '#c9d2d4', 3); } else if (t === 1){ box(g, x - 8, sy - 25, 16, 25, '#8b3a24', 3); box(g, x - 5, sy - 31, 10, 7, '#fff3d9'); } else if (t === 2){ for (let j = 0; j < 3; j++) box(g, x - 15, sy - 7 - j * 7, 30, 7, '#fff', 3); } else { box(g, x - 13, sy - 16, 26, 16, '#e2a13a', 4); cir(g, x, sy - 18, 4, '#e2a13a'); } } g.restore(); }
      // 電柱・ポスト（どちらの場面でも、同じ場所）
      const px = nar ? 13 : X0 - 34; box(g, px - 5, -8, 10, GY + 8, '#8b8f95'); box(g, px - 26, h * .10, 52, 7, '#6d7278'); g.lineWidth = LW * .7; for (const [a, b] of [[-22, .10], [22, .10]]){ g.beginPath(); g.moveTo(px + a, h * b); g.quadraticCurveTo(w * .6, h * .16, w + 10, h * (a < 0 ? .02 : .05)); g.stroke(); } pen(g); const bx = nar ? 30 : X0 - 74, bw = nar ? 22 : 36, bh = nar ? 58 : 86; if (!nar){ box(g, bx - bw / 2, GY - bh, bw, bh, RED, 4); box(g, bx - bw / 2 - 4, GY - bh - 7, bw + 8, 12, RED, 6); box(g, bx - bw * .3, GY - bh * .78, bw * .6, 6, INK); box(g, bx - bw / 2 - 3, GY - 10, bw + 6, 10, '#a92b1f'); }
      if (!nar) wood();
      // 歩道と道
      box(g, -6, GY, w + 12, h * .035, B ? '#e6c8a0' : '#c9c7bf'); g.fillStyle = '#4a4e5c'; g.fillRect(0, GY + h * .035, w, h); ln(g, 0, GY + h * .035, w, GY + h * .035); g.lineWidth = LW * .5; for (let x = -10; x < w; x += nar ? 34 : 52) ln(g, x, GY, x - 8, GY + h * .035); });
    const TA = town(0), TB = town(1), SY = Y1 - (nar ? 6 : 4) + H1 * .20, IH = GY - SY - 4, IX = X0 + 16, IW = SW - 32;
    const DISH = [['#d98a2e', '#f2c14e'], ['#5b7d3a', '#8fb04e'], ['#a8432a', '#e07a4a'], ['#e9c46a', '#fff0b8'], ['#5a3a26', '#8c5a34'], ['#cf4a3a', '#f3b0a0']];
    // 開いた店の、動く物：料理する人・湯気・お客・のれん
    const life = (g, T) => { pen(g); const cy = GY - 4, ch = IH * (nar ? .34 : .36), k = IH * 1.08; g.save(); g.beginPath(); g.rect(IX, SY + 6, IW, IH); g.clip(); man(g, w * .5 + IW * .17, cy - ch * .42, k * .60, { c:'#7fa6c9', apron:1, cap:1, hair:'#3a2a24', half:1, arm:[.24 + .03 * sin(T * 5), -.40 + .02 * cos(T * 5)] }); g.restore();
      // おかずの台
      const cx = IX + IW * (nar ? .27 : .16), cw = IW * (nar ? .54 : .78); box(g, cx, cy - ch, cw, ch, '#e9f3ef', 3); box(g, cx, cy - ch * .42, cw, ch * .42, '#b77b4c'); for (let i = 0; i < 6; i++){ const a = cw / 6, x = cx + a * i + 4; const [c1, c2] = DISH[i]; g.beginPath(); g.moveTo(x + 2, cy - ch * .46); g.quadraticCurveTo(x + a / 2 - 4, cy - ch * 1.02, x + a - 10, cy - ch * .46); g.fillStyle = c1; g.fill(); g.stroke(); g.fillStyle = c2; const r = rng(i + 3); for (let j = 0; j < 5; j++){ g.beginPath(); g.arc(x + a * (.18 + .13 * j), cy - ch * (.55 + .13 * r()), max(1.6, a * .045), 0, TAU); g.fill(); } box(g, x, cy - ch * .48, a - 8, 5, '#fff'); }
      g.fillStyle = 'rgba(255,255,255,.35)'; poly(g, [[cx + cw * .1, cy - ch], [cx + cw * .2, cy - ch], [cx + cw * .12, cy - ch * .5], [cx + cw * .02, cy - ch * .5]]); g.fill();
      g.save(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = nar ? 3 : 4.5; for (let i = 0; i < 3; i++){ const x = cx + cw * (.2 + .3 * i), y0 = cy - ch * 1.04; g.beginPath(); for (let u = 0; u <= 1; u += .1){ const X = x + 7 * sin(u * 6 - T * 2.4 + i) * u, Y = y0 - u * IH * .30; u ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } g.restore(); pen(g);
      // のれん（みつばの葉のしるし）
      const nh = IH * .20, n = 5; ln(g, IX, SY + 10, IX + IW, SY + 10); for (let i = 0; i < n; i++){ const a = IW / n, x = IX + a * i, s = 4 * sin(T * 1.3 + i * .8); shp(g, [[x + 1, SY + 10], [x + a - 1, SY + 10], [x + a - 1 + s, SY + 10 + nh], [x + 1 + s, SY + 10 + nh]], '#27406e'); if (i === 1 || i === 3){ g.fillStyle = CR; const X = x + a / 2 + s * .5, Y = SY + 10 + nh * .5, R = nh * .19; for (const q of [-PI / 2, PI * .16, PI * .84]){ g.beginPath(); g.arc(X + cos(q) * R, Y + sin(q) * R, R * .86, 0, TAU); g.fill(); } g.fillRect(X - 1.2, Y, 2.4, R * 2.1); } }
      // ひさし
      const aw = nar ? 9 : 13, AY = SY - 3, AD = IH * .11; for (let i = 0; i < aw; i++){ const x = X0 - 10 + (SW + 20) * i / aw, x2 = X0 - 10 + (SW + 20) * (i + 1) / aw, m = w / 2, f = (v) => m + (v - m) * .965; g.beginPath(); g.moveTo(f(x), AY); g.lineTo(f(x2), AY); g.lineTo(x2, AY + AD); g.quadraticCurveTo((x + x2) / 2, AY + AD * 1.6, x, AY + AD); g.closePath(); g.fillStyle = i % 2 ? CR : '#e8913a'; g.fill(); g.stroke(); }
      // お客
      const wl = sin(T * 3); man(g, X0 + SW * (nar ? .15 : .13), GY + h * .012, IH * .96, { c:'#a65b86', hair:'#d9d5cc', bun:1, pants:'#5a4a5a', arm:[.26, -.52 + .015 * wl] }); shp(g, [[X0 + SW * (nar ? .15 : .13) - IH * .30, GY - IH * .34], [X0 + SW * (nar ? .15 : .13) - IH * .10, GY - IH * .34], [X0 + SW * (nar ? .15 : .13) - IH * .13, GY - IH * .10], [X0 + SW * (nar ? .15 : .13) - IH * .28, GY - IH * .10]], '#5b9a6a'); man(g, X0 + SW * .02, GY + h * .022, IH * .64, { c:'#f2c14e', hair:'#2a2220', pants:'#3b4a6b', arm:[.20, -.72 + .05 * abs(wl)] });
      // 品書きの板
      const bx = X1 - (nar ? 6 : -22), bw = nar ? 64 : 92, bh = nar ? 86 : 98, by = GY + h * .022 - bh; shp(g, [[bx - bw / 2 + 4, by], [bx + bw / 2 - 4, by], [bx + bw / 2, by + bh], [bx - bw / 2, by + bh]], '#2c4a40'); txt(g, 'きょう', bx, by + bh * .16, bw * .17, '#ffe08a'); ['肉じゃが 280円', 'ひじき煮 180円', 'はるまき 120円'].forEach((s, i) => txt(g, s, bx, by + bh * (.38 + .2 * i), bw * .118, '#fff', 700)); };
    /* ---- トラック ---- 2.4秒で店の前に止まり、3.4秒に走り出す */
    const L0 = w + CAB + BW / 2 + 20, L1 = -BW / 2 - 24, cx = (T) => track([[1.15, L0], [2.4, w * .5, ease.outCubic], [3.4, w * .5], [4.75, L1, ease.inCubic]], T), BY = -14, BB = GY + h * .02, WR = h * (nar ? .058 : .072), RY = h * (nar ? .915 : .93) - WR + h * .01;
    const boxArt = sheet(BW, BB - BY, D, (g, W, H) => { pen(g, 1.3); box(g, 1.5, 1.5, W - 3, H - 3, RED); g.fillStyle = '#b52c1b'; g.fillRect(3, H * .93, W - 6, H * .06); g.lineWidth = LW * .7; g.strokeStyle = 'rgba(90,12,6,.55)'; for (const u of [.03, .97]) ln(g, W * u, 2, W * u, H); for (let i = 0; i < 12; i++) ln(g, W * (.03 + .94 * i / 11) - 4, H * .955, W * (.03 + .94 * i / 11) + 4, H * .955); const z = nar ? min(w * .185, 54) : W * .158, m = nar ? W / 2 : W * .5; if (nar){ txt(g, 'あき店に、', m + z * .2, H * .40, z, CR); txt(g, '灯りを。', m + z * .2, H * .40 + z * 1.3, z, CR); } else { txt(g, 'あき店に、', m - z * .02, H * .37, z, CR); txt(g, '灯りを。', m + z * .72, H * .37 + z * 1.28, z, CR); } g.fillStyle = CR; g.fillRect(W * .06, H * .10, W * .88, nar ? 2 : 3); txt(g, 'みつ橋商店街　あき店バンク', m, H * .10 + (nar ? 16 : 24), nar ? 13 : 17, CR, 700); txt(g, '店をはじめる人の荷物を、はこんでいます', m, H * .855, nar ? 11 : 16, CR, 700); });
    const truck = (g, T) => { const x = cx(T); if (x > w + BW / 2 + CAB + 10 || x < -BW / 2 - 10) return; const mv = T < 2.4 || T > 3.4, sh = T > 2.4 && T < 3.4 ? 2.5 * exp(-(T - 2.4) * 4) * sin((T - 2.4) * 26) : 0, bmp = mv ? 1.2 * sin(T * 30) : sh, l = x - BW / 2, rot = -x / WR; pen(g, 1.2);
      g.fillStyle = 'rgba(16,18,30,.5)'; g.fillRect(l - CAB - 6, RY + WR - 6, BW + CAB + 10, 12); g.fillStyle = '#23262f'; g.fillRect(l - CAB * .9, BB - 4, BW + CAB * .85, h * .035);
      // 運転台
      g.save(); g.translate(l + 2, bmp); const c = CAB, ct = h * (nar ? .34 : .24), cb = BB + h * .035; g.beginPath(); g.moveTo(-6, ct); g.lineTo(-c * .62, ct); g.quadraticCurveTo(-c * .80, ct, -c * .86, ct + (cb - ct) * .16); g.lineTo(-c * .98, ct + (cb - ct) * .52); g.lineTo(-c, cb); g.lineTo(-6, cb); g.closePath(); g.fillStyle = CR; g.fill(); g.stroke(); shp(g, [[-c * .26, ct + (cb - ct) * .13], [-c * .68, ct + (cb - ct) * .13], [-c * .86, ct + (cb - ct) * .50], [-c * .26, ct + (cb - ct) * .50]], '#a9d0d6'); g.save(); g.beginPath(); poly(g, [[-c * .26, ct + (cb - ct) * .13], [-c * .68, ct + (cb - ct) * .13], [-c * .86, ct + (cb - ct) * .50], [-c * .26, ct + (cb - ct) * .50]]); g.clip(); man(g, -c * .45, ct + (cb - ct) * .74, (cb - ct) * .62, { c:'#3f7f8c', hair:'#2a2220', half:1, d:-1, arm:[.30, -.52] }); g.restore(); ln(g, -c * .22, ct + (cb - ct) * .06, -c * .22, cb - 8, -c * .22, ct + (cb - ct) * .62, -c * .36, ct + (cb - ct) * .62); box(g, -c * .985, cb - (cb - ct) * .20, c * .09, (cb - ct) * .07, '#ffe08a'); g.restore();
      g.drawImage(boxArt, l, BY + bmp, BW, BB - BY);
      for (const q of [l - CAB * .52, l + BW * .70, l + BW * .70 + WR * 2.2]){ cir(g, q, RY, WR, '#23262f'); cir(g, q, RY, WR * .56, '#c9d2d4'); g.save(); g.translate(q, RY); g.rotate(rot); for (let i = 0; i < 5; i++){ g.rotate(TAU / 5); g.fillStyle = INK; g.beginPath(); g.arc(0, -WR * .34, WR * .075, 0, TAU); g.fill(); } g.restore(); cir(g, q, RY, WR * .14, INK); } };
    // 夕方の灯り（店の前の道に落ちる）
    const glow = sheet(w, h, 1, (g) => { g.save(); g.translate(w / 2, GY + 4); g.scale(1, .22); const q = g.createRadialGradient(0, 0, 10, 0, 0, SW * .62); q.addColorStop(0, 'rgba(255,214,110,.55)'); q.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = q; g.fillRect(-w, 0, w * 2, h * 3); g.restore(); });
    const cat = (g, T) => { const x = X0 + SW * .57, y = GY + h * .024, k = nar ? .8 : 1; pen(g); g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.moveTo(16, -4); g.quadraticCurveTo(34, -6, 30 + 3 * sin(T * 2), -24); g.lineWidth = 7; g.stroke(); g.lineWidth = 3.4; g.strokeStyle = '#e9e2d4'; g.stroke(); pen(g); cir(g, 4, -13, 17, '#e9e2d4', 13); cir(g, -13, -25, 10, '#e9e2d4', 9); shp(g, [[-21, -30], [-21, -41], [-13, -34]], '#e9e2d4'); shp(g, [[-10, -34], [-4, -41], [-4, -29]], '#e9e2d4'); g.fillStyle = INK; g.fillRect(-18, -27, 2.4, 3); g.fillRect(-11, -27, 2.4, 3); g.restore(); };
    S.A = (g, T) => { g.drawImage(TA, 0, 0, w, h); cat(g, T); };
    S.B = (g, T) => { g.drawImage(TB, 0, 0, w, h); life(g, T); cat(g, T); if (T >= o1) g.drawImage(glow, 0, 0, w, h); }; const o1 = 5.2;
    S.draw = (g, T) => { const b = round(clamp(cx(T), 0, w)); if (b > 0){ g.save(); g.beginPath(); g.rect(0, 0, b, h); g.clip(); S.A(g, T); g.restore(); } if (b < w){ g.save(); g.beginPath(); g.rect(b, 0, w - b, h); g.clip(); S.B(g, T); g.restore(); } const q = T < o1 ? sm(3.6, o1, T) : 0; if (q > 0){ g.globalAlpha = q; g.drawImage(glow, 0, 0, w, h); g.globalAlpha = 1; } truck(g, T); };
    const ad = S.$('.ad'); S.text = (T) => show(ad, pr(T, 4.9, .5));
    S.guide = (g, T) => { const b = cx(T); if (b > 0 && b < w){ line(g, '#fff', q => { q.moveTo(b, 0); q.lineTo(b, h); }, 2.4); } };
    S.match = () => { const m = []; for (let T = 1.2; T < 4.75; T += .05) if (cx(T) > 0 && cx(T) < w) m.push(1); return [['境目から箱の前のはし・後ろのはしまで(px)', BW / 2, BW / 2], ['箱の上のはし・下のはし', BY, BB], ['替わる物のいちばん下（歩道の線）', GY, GY], ['境目が画面にある秒数', m.length * .05, 0]]; };
    document.fonts.load('900 40px "Noto Sans JP"', 'あき店').catch(() => {});
  }),
};
Object.assign(IT.truck, {
  desc:'シャッターの下りたあき店の前に、赤い引っ越しトラックが止まり、走り去ると、同じ建物で「おかず屋 みつば」が開いています。替わる境目は、いつもトラックの箱のかげにあるので見えません。運んでいるのは、店をはじめる人の荷物。目かくしのトラック自身が、替わった理由になります。箱いっぱいの字は、途中で止めてもポスターになります。商店街・住まい・改装の「前と後」を見せる映像に。',
  recipe:[['画面', '建物を正面から見る。地面は上から84.5%、店のはば470px。トラックの箱は画面のはばの60%で、上は画面の外まで'], ['境目の場所', '箱のまん中。箱の前と後ろのはしまで285pxずつあるので、すき間から見えることはない'], ['トラックの動き', '1.15秒に右から入り、2.4秒に店の前で止まる。1秒止まり、3.4〜4.75秒で左へ走り去る。車輪は進んだ分だけ回る'], ['そろえる物', '建物の形・電柱・猫の場所。同じ寸法で2回描き、色と灯りと人だけを変える'], ['色', '線は全部 #1e2130 の2.2px。前は青灰 #8fa3ad と砂色 #cdbf9f、後は夕焼け #f49a6b と灯り #ffd36b。トラックは赤 #d93a26'], ['文字', 'トラックの箱に90px（太さ900）、案内は25pxと16px。箱の字は、止まっている1秒で読める9文字にする'], ['スマホ', '箱は画面のはばの1.18倍。字は53px前後。店は画面の80%に入れる']],
  reduce:'あき店と、開いた店を並べます。トラックの字は、下の説明に書きます。',
  prompt:`商店街の「あき店バンク」を知らせる画面を作ってください。手前を引っ越しトラックが通りすぎると、あき店が、開いた店に替わります。HTML・CSS・Canvas だけで作り、画像ファイルは使いません。
・絵の感じ：建物を真正面から見る。同じ太さ（2.2px）の濃い線 #1e2130 と、かげの無い平らな色。漫画の背景のように、窓・屋根・看板・電柱まで描く。
・前の場面：灰色の昼。2階建ての店、下りたシャッター、「貸店舗　9年あいています」のはり紙、消えかけた前の店の看板、割れた窓、冬の枝。
・後の場面：同じ形・同じ場所の建物。夕焼けの空、「おかず屋　みつば」の看板、橙と白のひさし、ガラスの台に6種類のおかずと湯気、料理する人、おばあさんと子、品書きの板、花の咲いた木、灯りのついた窓。猫だけは、前と同じ場所にいる。
・主役のトラック：手前を右から左へ。箱は画面のはばの60%、上は画面の外まであり、通る時に店を全部かくす。赤 #d93a26 の箱に「あき店に、灯りを。」を90pxの太いゴシックで書く。運転する人と、回る車輪も描く。
・替え方：境目の縦線を、いつも箱のまん中に置く。線より左は前の場面、右は後の場面。箱のかげなので、見る人には見えない。
・動きの順番：1.15秒に入る → 2.4秒に店の前で止まり、少しゆれる → 1秒止まって字を読ませる → 3.4秒から速くなり、4.75秒に左へ出る → 4.9秒に、道の上へ案内を出す。
・案内：「みつ橋商店街　あき店の見学会」25px、「2月20日（土）11時　みつばの前に集合」16px。
・操作：「つなぎをゆっくり見る」ボタン（4分の1の速さ。境目を白い点線で見せる）と、前後を行き来するつまみ。
・スマホ：店を画面のはばの80%に、箱を1.18倍にする。文と品書きは同じ。
・動きを減らす設定：前と後の2枚を並べる。
・入れない物：何も運ばない、ただの色の帯。薄くなって替わる効果。`,
  code:`const 箱のまん中 = トラックの場所(秒);            // 右の外 → 店の前で1秒止まる → 左の外
切りぬき(0, 箱のまん中);      前の通りを描く();   // まだ通っていない所
切りぬき(箱のまん中, 画面の右); 後の通りを描く();   // もう通った所
トラックを描く(箱のまん中);                        // 境目は、この箱のかげ
// 確かめること：箱のはば ÷ 2 が、境目のずれより十分大きい。箱の上のはしが、画面の外にある`,
});

/* ---------- 影絵の表 → 裏 ---------- カメラが幕のまわりを半周する。幕の上の人形の場所は1組だけ。表は影、裏は色のついた人形で描くので、左右だけが逆になる */
IT.kage = { name:'幕を半周まわると、影絵を動かす2人が見える', en:'Behind the Shadow Screen', h:570, wide:true, tags:['裏へ回りこむ', '左右が逆', '影絵', '問いと答え'],
  init:(el) => cut(el, 'kage', { c:3.7, j:[2.6, 4.8], a:1.9, b:7.6, paper:'#efdcc0', pair:['客席から見た幕。狐の影が、月に飛びつく。「だれが、月を動かしているの。」', '幕の裏。狐を動かす人と、月を動かす子。「ふたりです。」影絵芝居「きつねと月」。2月13日（土）と14日（日）14時、くぬぎ文化会館 小ホール。終わったら、裏も見られます。', '狐と月と松の、幕の上の場所。裏から見るので、左右だけが逆です。'] }, `
    <h3 class="q">だれが、月を<i>動かしているの。</i></h3><h3 class="a">ふたりです。</h3>
    <p class="ad"><b>影絵芝居「きつねと月」</b><i>2月13日（土）・14日（日）14時</i><i>くぬぎ文化会館 小ホール</i><i>終わったら、裏も見られます</i></p>`, (S) => {
    const { w, h, nar, dpr } = S, D = max(1.25, dpr), INK = '#170f0b', CX = w / 2, CY = h * (nar ? .385 : .42), U = nar ? w * .445 : 330, CH = nar ? 230 : 330, hy = CH / 2 / U, R = 3.2, F = U * R, FL = hy + (nar ? .40 : .30), T0 = 2.8, T1 = 4.6;
    const th = (T) => PI * ease.inOutSine(clamp((T - T0) / (T1 - T0)));
    const cam = (a) => { const c = cos(a), s = sin(a); return (x, y, z) => { const d = -x * s + z * c + R; return [CX + (x * c + z * s) * F / d, CY + y * F / d, F / d, d]; }; };
    const LW = (g, a) => { g.lineWidth = a; g.lineCap = g.lineJoin = 'round'; };
    /* 人形の場所（幕の上の座標。前も後も、これだけを使う） */
    const K = nar ? CH * .52 : CH * .62, fox = (T) => { const u = mod(T, 2.6) / 1.5, j = u < 1 ? sin(u * PI) : 0; return { x:lerp(-.42, .10, u < 1 ? ease.inOutSine(u) : 1 - ease.inOutSine(clamp((u - 1) / .73))), y:hy * .42 - hy * .62 * j, r:u < 1 ? lerp(-.42, .34, ease.inOutSine(u)) : 0, m:j, leg:u < 1 ? sin(u * PI) : 0 }; }, moon = (T) => ({ x:.52 + .035 * sin(T * 1.1), y:-hy * .44 - hy * .15 * sm(.2, 1, sin(clamp(mod(T, 2.6) / 1.5) * PI)) });
    const NR = nar ? .15 : .155;
    // 狐。back=1 なら、色紙の人形（裏）。0なら影（表）
    const drawFox = (g, f, back) => { const c = back ? '#c4572a' : INK, hole = back ? '#ffd9a0' : '#f7bd66', s = K; g.save(); g.translate(f.x * U, f.y * U); g.rotate(f.r); g.scale(s, s); g.fillStyle = c; const lg = f.leg, leg = (x, y, a, b, wd) => { const kx = x + cos(a) * .15, ky = y + sin(a) * .15, ex = kx + cos(b) * .16, ey = ky + sin(b) * .16; g.strokeStyle = c; LW(g, wd); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(kx, ky, ex, ey); g.stroke(); LW(g, wd * .8); g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + .05 * cos(b - .9), ey + .05 * sin(b - .9)); g.stroke(); };
      leg(-.24, .06, lerp(1.7, 2.7, lg), lerp(1.4, 2.95, lg), .07); leg(-.18, .08, lerp(1.35, 2.35, lg), lerp(1.7, 2.7, lg), .075); leg(.24, .06, lerp(1.7, -.05, lg), lerp(1.5, .25, lg), .055); leg(.20, .08, lerp(1.3, .35, lg), lerp(1.6, .55, lg), .06);
      blob(g, [[-.30, -.02], [-.42, -.10], [-.62, -.22], [-.86, -.20], [-1.02, -.02], [-.84, -.03], [-.66, .05], [-.46, .09]], c); blob(g, [[-.36, .0], [-.24, -.12], [0, -.12], [.18, -.17], [.33, -.12], [.33, .04], [.20, .12], [0, .09], [-.18, .14], [-.34, .11]], c);
      g.save(); g.translate(.33, -.12); g.rotate(-.35 - .15 * f.m); blob(g, [[-.12, .08], [-.10, -.10], [.04, -.15], [.16, -.10], [.34, -.03], [.355, .0], [.16, .035], [.04, .10]], c); poly(g, [[-.07, -.10], [-.10, -.32], [.03, -.14]]); g.fill(); poly(g, [[.01, -.12], [.06, -.33], [.11, -.11]]); g.fill(); g.save(); g.translate(.10, .035); g.rotate(.12 + .5 * f.m); poly(g, [[-.05, -.02], [.18, .0], [.0, .065]]); g.fill(); g.restore();
      g.fillStyle = hole; g.beginPath(); g.ellipse(.10, -.055, .032, .014, .25, 0, TAU); g.fill(); g.strokeStyle = hole; LW(g, .012); for (let i = 0; i < 3; i++){ g.beginPath(); g.moveTo(.02 - i * .035, .0 + i * .02); g.lineTo(-.035 - i * .035, .045 + i * .02); g.stroke(); } g.restore();
      g.strokeStyle = hole; LW(g, .013); g.beginPath(); for (let i = 0; i < 6; i++){ const x = -.22 + i * .075; g.moveTo(x, -.055 + .012 * (i % 2)); g.quadraticCurveTo(x + .03, -.03, x + .02, .02); } g.moveTo(-.92, -.06); g.quadraticCurveTo(-.76, -.13, -.58, -.08); g.moveTo(-.86, -.11); g.quadraticCurveTo(-.72, -.16, -.58, -.12); g.stroke();
      if (back){ g.fillStyle = '#fff3d9'; g.beginPath(); g.ellipse(-.93, -.09, .07, .05, .3, 0, TAU); g.fill(); g.fillStyle = '#5a4636'; for (const [a, b] of [[0, -.02], [.33, -.12]]){ g.beginPath(); g.arc(a, b, .022, 0, TAU); g.fill(); } } g.restore(); };
    const drawMoon = (g, m, back) => { const r = NR * U, x = m.x * U, y = m.y * U; g.fillStyle = back ? '#f0532d' : '#e8512a'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = back ? '#7c2a16' : INK; LW(g, r * .13); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); LW(g, r * .07); g.beginPath(); g.moveTo(x - r * .42, y - r * .12); g.quadraticCurveTo(x - r * .28, y + r * .02, x - r * .14, y - r * .12); g.moveTo(x + r * .14, y - r * .12); g.quadraticCurveTo(x + r * .28, y + r * .02, x + r * .42, y - r * .12); g.moveTo(x - r * .22, y + r * .3); g.quadraticCurveTo(x, y + r * .46, x + r * .22, y + r * .3); g.stroke(); };
    // 動かない切り紙：丘・松・家
    const setp = (g, back) => { const c = back ? '#4a3a52' : INK, c2 = back ? '#5b4a35' : INK, hole = back ? '#ffd9a0' : '#ffcf7a', X = (x) => x * U, Y = (y) => y * CH / 2; g.fillStyle = c; g.beginPath(); g.moveTo(X(-1), Y(1)); g.lineTo(X(-1), Y(.62)); g.quadraticCurveTo(X(-.6), Y(.5), X(-.2), Y(.74)); g.quadraticCurveTo(X(.25), Y(.95), X(.55), Y(.66)); g.quadraticCurveTo(X(.8), Y(.5), X(1), Y(.58)); g.lineTo(X(1), Y(1)); g.fill();
      g.strokeStyle = hole; LW(g, nar ? 1 : 1.8); for (let i = 0; i < 22; i++){ const x = -.96 + i * .089, y = .86 + .05 * sin(i * 2.3); g.beginPath(); g.moveTo(X(x), Y(y)); g.quadraticCurveTo(X(x + .02), Y(y - .06), X(x + .035), Y(y - .02)); g.stroke(); }
      g.strokeStyle = g.fillStyle = c2; LW(g, U * .038); g.beginPath(); g.moveTo(X(-.80), Y(.62)); g.quadraticCurveTo(X(-.88), Y(.1), X(-.74), Y(-.28)); g.stroke(); LW(g, U * .02); g.beginPath(); g.moveTo(X(-.83), Y(.12)); g.lineTo(X(-.62), Y(-.04)); g.moveTo(X(-.80), Y(-.05)); g.lineTo(X(-.96), Y(-.2)); g.stroke(); g.fillStyle = back ? '#3f6a4c' : INK; for (const [x, y, a] of [[-.74, -.42, .24], [-.60, -.1, .16], [-.94, -.26, .15], [-.80, -.2, .16]]){ g.beginPath(); for (let i = 0; i <= 12; i++){ const q = PI + i / 12 * PI, r = a * (i % 2 ? .84 : 1); g.lineTo(X(x + cos(q) * r), Y(y) + sin(q) * r * CH * .52); } g.fill(); }
      g.fillStyle = back ? '#7a4a3a' : INK; poly(g, [[X(.66), Y(.62)], [X(.66), Y(.34)], [X(.60), Y(.34)], [X(.76), Y(.04)], [X(.92), Y(.34)], [X(.86), Y(.34)], [X(.86), Y(.62)]]); g.fill(); g.fillStyle = hole; g.fillRect(X(.70), Y(.40), U * .05, U * .05 * (nar ? 1.4 : 1)); g.fillRect(X(.775), Y(.40), U * .05, U * .05 * (nar ? 1.4 : 1)); };
    const cloth = (back) => sheet(U * 2, CH, D, (g, W, H) => { const q = g.createRadialGradient(W * (back ? .5 : .52), H * .42, 10, W / 2, H / 2, W * .62); if (back){ q.addColorStop(0, '#fff0c4'); q.addColorStop(.6, '#f6c878'); q.addColorStop(1, '#c9803c'); } else { q.addColorStop(0, '#ffdc94'); q.addColorStop(.45, '#f3ae52'); q.addColorStop(1, '#a6501f'); } g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(110,50,16,.07)'; for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1); for (let x = 0; x < W; x += 3) g.fillRect(x, 0, 1, H); g.save(); g.translate(W / 2, H / 2); setp(g, back); g.restore(); });
    const CL = [cloth(0), cloth(1)], tex = document.createElement('canvas'); tex.width = ceil(U * 2 * D); tex.height = ceil(CH * D); const tg = tex.getContext('2d'); tg.scale(D, D);
    const paint = (T, back) => { tg.save(); if (back){ tg.translate(U * 2, 0); tg.scale(-1, 1); } tg.drawImage(CL[back], 0, 0, U * 2, CH); tg.beginPath(); tg.rect(0, 0, U * 2, CH); tg.clip(); tg.translate(U, CH / 2); drawMoon(tg, moon(T), back); if (!back){ tg.save(); tg.globalAlpha = .16; tg.translate(5, 4); drawFox(tg, fox(T), 0); tg.restore(); } drawFox(tg, fox(T), back); tg.restore(); };
    const wall = (c1, c2) => sheet(w, h, 1, (g) => { const q = g.createRadialGradient(CX, CY, U * .4, CX, CY, max(w, h) * .72); q.addColorStop(0, c1); q.addColorStop(1, c2); g.fillStyle = q; g.fillRect(0, 0, w, h); grain(g, w, h, .05, 3, 30); }), WA = wall('#3d1f14', '#150c0a'), WB = wall('#6b3a4a', '#251426');
    // お客の頭。横の場所・高さ・大きさ・髪型
    const AU = nar ? [[-.62, .70, .15, 0], [.0, .78, .115, 1], [.60, .68, .15, 2], [-.30, .92, .12, 2], [.30, .95, .115, 0], [.86, .98, .12, 3]] : [[-1.12, .33, .15, 0], [-.66, .40, .12, 1], [-.18, .37, .15, 2], [.28, .42, .115, 3], [.70, .35, .15, 0], [1.18, .47, .13, 2]];
    const head = (g, p, r, t, fy) => { const [x, y, z] = p, q = r * z, B = (fy - y); for (const [c, dx, dy, m] of [['#c9662c', 0, -2.4, 1], ['#1a0f0d', 0, 0, 1]]){ g.fillStyle = c; g.save(); g.translate(x + dx, y + dy); g.beginPath(); g.ellipse(0, 0, q * .92, q, 0, 0, TAU); if (t === 0) g.ellipse(0, -q * 1.02, q * .42, q * .36, 0, 0, TAU); if (t === 1){ g.moveTo(-q * .9, 0); g.ellipse(-q * 1.02, q * .18, q * .3, q * .42, .2, 0, TAU); g.moveTo(q * 1.3, 0); g.ellipse(q * 1.02, q * .18, q * .3, q * .42, -.2, 0, TAU); } g.fill(); g.beginPath(); g.moveTo(-q * 1.9, B); g.lineTo(-q * 1.9, q * 1.9); g.quadraticCurveTo(-q * 1.7, q * 1.05, -q * .5, q * .95); g.lineTo(q * .5, q * .95); g.quadraticCurveTo(q * 1.7, q * 1.05, q * 1.9, q * 1.9); g.lineTo(q * 1.9, B); g.fill(); if (t === 3){ g.strokeStyle = c; LW(g, q * .5); g.beginPath(); g.moveTo(q * 1.4, q * 1.9); g.lineTo(q * 2.0, q * .4); g.lineTo(q * 1.8, -q * .9); g.stroke(); } g.restore(); } };
    // 裏の2人。体・頭・腕。手は、人形の棒の先につながる
    const PP = nar ? [[-.40, .66, .75, .135, '#5a3f7a', '#231a1f', 0], [.48, .82, .75, .105, '#d9a02e', '#2d1c14', 1]] : [[-.60, .38, .8, .135, '#5a3f7a', '#231a1f', 0], [.70, .47, .8, .105, '#d9a02e', '#2d1c14', 1]];
    const man = (g, V, i, T) => { const [px, py, pz, r, c, hr, kid] = PP[i], P0 = V(px, py, pz), BT = V(px, FL, pz)[1], z = P0[2], q = r * z, back = V(0, 0, 1)[3] < V(0, 0, -1)[3]; const a = i ? moon(T) : fox(T), tip = V(a.x, a.y + (i ? NR : .02), .02), hand = V(lerp(px, a.x, .55), lerp(py, a.y, .40) , .42), sh = [P0[0], P0[1] + q * 1.75];
      for (const e of [0, 1]){ const c0 = e ? c : '#ffc777', o = e ? 0 : -2.6; g.fillStyle = c0; g.beginPath(); g.moveTo(P0[0] - q * 2.3, BT); g.quadraticCurveTo(P0[0] - q * 2.2, P0[1] + q * 1.5 + o, P0[0] - q * .6, P0[1] + q * 1.0 + o); g.lineTo(P0[0] + q * .6, P0[1] + q * 1.0 + o); g.quadraticCurveTo(P0[0] + q * 2.2, P0[1] + q * 1.5 + o, P0[0] + q * 2.3, BT); g.fill(); }
      g.fillStyle = 'rgba(20,8,20,.28)'; g.beginPath(); g.moveTo(P0[0] - q * .1, P0[1] + q * 1.4); g.quadraticCurveTo(P0[0] + q * .25, P0[1] + q * 4, P0[0] - q * .3, BT); g.lineTo(P0[0] + q * .1, BT); g.quadraticCurveTo(P0[0] + q * .6, P0[1] + q * 4, P0[0] - q * .1, P0[1] + q * 1.4); g.fill();
      g.strokeStyle = '#e8c08a'; LW(g, max(1.6, z * .009)); g.beginPath(); g.moveTo(hand[0], hand[1]); g.lineTo(tip[0], tip[1]); if (!i){ const hd = V(a.x + .33 * K / U * cos(a.r), a.y - .10 * K / U + .33 * K / U * sin(a.r), .02); g.moveTo(hand[0] + 6, hand[1] + 2); g.lineTo(hd[0], hd[1]); } g.stroke();
      const sd = sign(hand[0] - sh[0]) || 1, sx = sh[0] + sd * q * 1.45, ex = sx + sd * q * 1.5, ey = lerp(sh[1], hand[1], .3) + q * .5; for (const [cc, o, m] of [['#ffc777', -2.4, 1], [c, 0, 1]]){ g.strokeStyle = cc; LW(g, q * .8); g.beginPath(); g.moveTo(sx, sh[1] + q * .3 + o); g.quadraticCurveTo(ex, ey + o, hand[0], hand[1] + q * .25 + o); g.stroke(); } g.fillStyle = '#e8ad82'; g.beginPath(); g.ellipse(hand[0], hand[1], q * .42, q * .46, 0, 0, TAU); g.fill();
      for (const [cc, o] of [['#ffc777', -2.6], [hr, 0]]){ g.fillStyle = cc; g.beginPath(); g.ellipse(P0[0], P0[1] + o, q * .95, q * 1.02, 0, 0, TAU); if (!kid) g.ellipse(P0[0], P0[1] - q * .98 + o, q * .45, q * .38, 0, 0, TAU); g.fill(); } g.fillStyle = '#d79a70'; g.beginPath(); g.ellipse(P0[0], P0[1] + q * .98, q * .42, q * .28, 0, 0, TAU); g.fill(); g.fillStyle = hr; g.beginPath(); g.ellipse(P0[0], P0[1] + q * .5, q * .8, q * .5, 0, 0, TAU); g.fill(); if (kid){ g.strokeStyle = '#f0532d'; LW(g, q * .22); g.beginPath(); g.arc(P0[0], P0[1], q * .94, PI * 1.12, PI * 1.88); g.stroke(); } };
    const scene = (g, T, a) => { const V = cam(a), back = cos(a) < 0 ? 1 : 0, s = sin(a); g.drawImage(WA, 0, 0, w, h); const k = sm(.25, .85, a / PI); if (k > 0){ g.globalAlpha = k; g.drawImage(WB, 0, 0, w, h); g.globalAlpha = 1; }
      // 床の板
      g.strokeStyle = back ? 'rgba(255,190,130,.13)' : 'rgba(255,170,90,.07)'; g.lineWidth = 1.2; g.beginPath(); for (let i = -9; i <= 9; i++){ const p = V(i * .34, FL, -1.6), q = V(i * .34, FL, 1.6); if (p[3] > .4 && q[3] > .4){ g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); } } g.stroke();
      const front = () => { AU.forEach(([x, y, r, t], i) => { const z = nar ? -1.1 - .25 * (i % 2) : -1.35 - .2 * (i % 2), p = V(x, y, z); if (p[3] > .7) head(g, p, r, t, V(x, FL, z)[1]); }); };
      // 灯りの帯（裏の灯りから幕へ）
      const beam = () => { const L = V(0, -hy * 1.35, 1.35), c = [V(-1, -hy, 0), V(1, -hy, 0), V(1, hy, 0), V(-1, hy, 0)]; if (s > .02){ g.save(); g.globalCompositeOperation = 'screen'; for (const [i, j] of [[0, 3], [1, 2]]){ const q = g.createLinearGradient(L[0], L[1], (c[i][0] + c[j][0]) / 2, CY); q.addColorStop(0, `rgba(255,214,140,${.75 * s})`); q.addColorStop(1, `rgba(255,170,80,${.22 * s})`); g.fillStyle = q; poly(g, [[L[0], L[1]], [c[i][0], c[i][1]], [c[j][0], c[j][1]]]); g.fill(); } g.restore(); } const z = L[2] * .07; g.strokeStyle = '#1a0f14'; LW(g, 2.4); g.beginPath(); g.moveTo(L[0], -10); g.lineTo(L[0], L[1] - z); g.stroke(); g.fillStyle = '#2b1a20'; g.beginPath(); g.moveTo(L[0] - z * 1.5, L[1]); g.quadraticCurveTo(L[0] - z, L[1] - z * 1.5, L[0], L[1] - z * 1.5); g.quadraticCurveTo(L[0] + z, L[1] - z * 1.5, L[0] + z * 1.5, L[1]); g.fill(); g.fillStyle = '#fff3cf'; g.beginPath(); g.ellipse(L[0], L[1], z * 1.2, z * .5, 0, 0, TAU); g.fill(); };
      const screen = () => { paint(T, back); if (a < 1e-4 || a > PI - 1e-4){ g.save(); g.translate(CX, CY); g.drawImage(tex, -U, -CH / 2, U * 2, CH); g.restore(); } else { const n = 160; for (let i = 0; i < n; i++){ const p = V(-1 + 2 * i / n, 0, 0), q = V(-1 + 2 * (i + 1) / n, 0, 0), m = (p[2] + q[2]) / 2, x0 = min(p[0], q[0]), wd = abs(q[0] - p[0]) + .7; if (wd < .705) continue; g.drawImage(tex, tex.width * (back ? n - 1 - i : i) / n, 0, tex.width / n, tex.height, x0 - .1, CY - CH / 2 * m / U, wd, CH * m / U); } }
        // 木のわく・幕の下の布
        const e = [V(-1, 0, 0), V(1, 0, 0)], bt = back ? '#7a4a30' : '#24130d'; const y = (p, v) => CY + v * p[2]; g.fillStyle = back ? '#3b2233' : '#1d100c'; poly(g, [[e[0][0], y(e[0], hy)], [e[1][0], y(e[1], hy)], [e[1][0], y(e[1], FL)], [e[0][0], y(e[0], FL)]]); g.fill(); g.strokeStyle = back ? 'rgba(255,190,130,.12)' : 'rgba(255,150,80,.10)'; g.lineWidth = 1.5; for (let i = 1; i < 24; i++){ const p = V(-1 + i / 12, 0, 0); g.beginPath(); g.moveTo(p[0], y(p, hy)); g.lineTo(p[0], y(p, FL)); g.stroke(); }
        g.strokeStyle = bt; for (const p of e){ LW(g, p[2] * .045); g.lineCap = 'butt'; g.beginPath(); g.moveTo(p[0], y(p, -hy - .04)); g.lineTo(p[0], y(p, FL)); g.stroke(); } for (const v of [-hy - .02, hy + .02]){ g.fillStyle = bt; const d = .022; poly(g, [[e[0][0], y(e[0], v - d)], [e[1][0], y(e[1], v - d)], [e[1][0], y(e[1], v + d)], [e[0][0], y(e[0], v + d)]]); g.fill(); } if (s > .9){ const p = V(0, 0, 0); g.fillStyle = '#ffe3a8'; g.globalAlpha = sm(.9, 1, s); g.fillRect(p[0] - 1.6, y(p, -hy), 3.2, CH * p[2] / U); g.globalAlpha = 1; } };
      const people = () => { [0, 1].sort((i, j) => V(PP[j][0], 0, PP[j][2])[3] - V(PP[i][0], 0, PP[i][2])[3]).forEach(i => man(g, V, i, T)); };
      if (!back){ beam(); people(); screen(); front(); } else { front(); screen(); people(); beam(); } };
    S.draw = (g, T) => scene(g, T, th(T)); S.A = (g, T) => scene(g, T, 0); S.B = (g, T) => scene(g, T, PI);
    const q = S.$('.q'), an = S.$('.a'), ad = S.$('.ad'); S.text = (T) => { show(q, pr(T, .4, .5) * (1 - sm(T0 + .1, T0 + .5, T))); show(an, pr(T, T1 + .1, .4)); show(ad, pr(T, T1 + .7, .5)); };
    S.guide = (g, T) => { const V = cam(th(T)), f = fox(T), m = moon(T), a = V(f.x, f.y, 0), b = V(m.x, m.y, 0), t = V(0, -hy - .1, 0), u = V(0, FL, 0); line(g, '#fff6dc', q => { q.moveTo(t[0], t[1]); q.lineTo(u[0], u[1]); q.moveTo(a[0] + 9, a[1]); q.arc(a[0], a[1], 9, 0, TAU); q.moveTo(b[0] + 9, b[1]); q.arc(b[0], b[1], 9, 0, TAU); }, 2); };
    S.match = () => { const A = cam(0), B = cam(PI), f = fox(S.c), m = moon(S.c); return [['狐（まん中から）', A(f.x, f.y, 0)[0] - CX, CX - B(f.x, f.y, 0)[0]], ['月（まん中から）', A(m.x, m.y, 0)[0] - CX, CX - B(m.x, m.y, 0)[0]], ['高さ', [A(f.x, f.y, 0)[1], A(m.x, m.y, 0)[1]], [B(f.x, f.y, 0)[1], B(m.x, m.y, 0)[1]]], ['幕のはば', U * 2, U * 2]]; };
  }),
};
Object.assign(IT.kage, {
  desc:'客席から見ると、黒い狐の影が赤い月に飛びつきます。カメラが幕のまわりを半周すると、同じ場所に色のついた人形があり、棒の先に大人と子の2人がいます。狐と月の場所は1組の数で決まるので、左右だけが逆になり、高さも動きもつながります。「だれが、月を動かしているの。」の問いに、裏の絵が「ふたりです。」と答えます。舞台や工場の裏側、作る人を紹介する画面に。',
  recipe:[['画面', '幕のはば660px・高さ330px。両わきのせまい余白に、縦書きの問いと答えを置く'], ['回る動き', '2.8〜4.6秒の1.8秒で180度。はじめと終わりをゆっくりにし、3.7秒に幕が1本の線になる'], ['そろえる物', '狐と月の、幕の上の場所。表では黒い影、裏では色のついた人形として、同じ場所に描く。左右だけが逆'], ['奥行き', '客席は幕の1.35〜1.55手前、動かす人は0.8後ろ、灯りは1.35後ろ（幕の半分のはば＝1、カメラまで3.2）'], ['色', '表は琥珀 #f3ae52 と黒 #170f0b、月だけ赤 #e8512a。裏は赤むらさきの部屋に、狐 #c4572a、服の紫 #5a3f7a とからし #d9a02e'], ['文字', '明朝の縦書き。問い28px、答え52px、案内14px。問いは回り始めに消え、答えは着いてから出る'], ['スマホ', '幕を高さ230pxにし、問いは上に横書き、案内は下の床の上に4行']],
  reduce:'客席から見た幕と、裏から見た幕を並べます。左右が逆なのが、そのまま分かります。',
  prompt:`影絵芝居「きつねと月」の案内画面を作ってください。客席から見た影が、カメラが裏へ回ると、人形を動かす2人の絵になります。HTML・CSS・Canvas（2D）で作り、画像ファイルと3Dの部品は使いません。
・主役：幕の上の狐と月。場所は「幕の上の座標」で1組だけ持つ。表では黒い影、裏では色のついた切り紙の人形として、同じ場所に描く。
・前の場面（客席）：暗い部屋。灯りで光る琥珀色の幕、黒い丘・松・窓の明るい家、飛びつく狐、眠った顔の赤い月。下に、ふちだけ光る客の頭6人。
・後の場面（裏）：赤むらさきの部屋。同じ幕を裏から見る。橙の狐、赤い月、緑の松。手前に、からし色の服の子（月の係）と紫の服の大人（狐の係）の背中。手から人形まで細い棒でつなぐ。
・回り方：幕の中心を軸に、カメラが1.8秒で半周する。はじめと終わりはゆっくり。幕を縦の細い帯160本に分け、奥行きに合わせて1本ずつ大きさを変える。まん中の瞬間は、幕が1本の光る線になり、左に客、右に2人と灯りの帯が見える。
・つなぎの間も、狐と月は同じ動きを続ける。
・文字：明朝の縦書き。はじめに右の余白へ「だれが、月を動かしているの。」28px。着いたら同じ右の余白へ「ふたりです。」52px。左の余白に日時と場所14px。
・色：琥珀 #f3ae52、黒 #170f0b、赤 #e8512a、裏の部屋は赤むらさき #6b3a4a。
・順番：0〜2.8秒は影絵を見せる → 2.8〜4.6秒で回る → 4.7秒に答え → 5.3秒に案内。
・操作：「つなぎをゆっくり見る」ボタン（4分の1の速さ。幕の軸と、狐・月の場所に白い印）と、前後を行き来するつまみ。
・スマホ：幕は画面のはばの89%。問いは上に横書き、案内は下の床の上。
・動きを減らす設定：表と裏の2枚を並べる。
・入れない物：カードがひっくり返るだけの動き。裏に絵が無い、ただの回転。`,
  code:`// 幕の上の場所は1組。カメラの角度（0 → 180度）だけを変える
const 投影 = (x, y, z) => { const 奥 = -x * sin(角) + z * cos(角) + 3.2;
  return [ 中央x + (x * cos(角) + z * sin(角)) * F / 奥, 中央y + y * F / 奥 ]; };
const 裏 = cos(角) < 0;
幕の絵.描く(狐(秒), 月(秒), 裏 ? 色のついた人形 : 黒い影);   // 同じ狐(秒)・月(秒)
for (let i = 0; i < 160; i++) 幕の帯を描く(投影(-1 + i / 80, 0, 0), 投影(-1 + (i + 1) / 80, 0, 0));`,
});

const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'cut', label:'つなぎ・切りかえ', icon:'／',
  intro:'場面から場面へ<b>替わる1〜2秒</b>の見本です。どれも、前と後の2つの場面に「同じ物」が1つあります。形・色・動きの続き・進む速さ・光・音・目の向き。それがそろうと、急に替わっても、見る人は迷いません。頼むときは「2つの場面で何が同じか」「どの瞬間に替えるか」「替わると、どんな意味が生まれるか」を言葉にします。<b>「つなぎをゆっくり見る」</b>を押すと4分の1の速さになり、そろえた所に細い線が出ます。店・催し・作品の名前は、すべて架空です。',
  sections:[
    { title:'同じ形・同じ動きで、つなぐ', layout:'cards lg', items:pick('tama', 'tobi', 'mori') },
    { title:'かくす・回す・裏返す', layout:'cards lg', items:pick('truck', 'kage', 'mizu') },
    { title:'光・音・目の向きで、つなぐ', layout:'cards lg', items:pick('yuki', 'oto', 'inu') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();
