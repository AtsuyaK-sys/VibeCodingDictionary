/* 画面の演出 表現集 — つなぎ・切りかえ
   場面Aから場面Bへ替わる1〜2秒が主役の見本。どちらの場面も、止めて1枚の絵になるように描き、つなぎ目の前後で「同じ物」の場所・大きさ・向き・速さをそろえる。
   cut() … つなぎの土台。場面の時刻 S.T を1つだけ持ち、絵も文字も S.T だけから決める。だから、ゆっくり見ても、つまみで行き来しても、同じ絵になる。
     o.c＝つなぎ目の秒　o.j＝[始め, 終わり]（ゆっくり見る・つまみで動かす範囲）　o.a / o.b＝前の1枚・後の1枚の秒（動きを減らす設定で並べる）
     build(S) で S.A(g, T)・S.B(g, T)＝前と後の絵、S.join(g, T)＝間の絵（無ければ c 秒で1コマで替える）、S.text(T)＝文字、S.guide(g, T)＝そろえた所の細い線、S.match()＝つなぎ目の前と後の値、を書く */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI, { sin, cos, tan, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, exp } = Math;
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
