/* 画面の演出 表現集 — つなぎ・切りかえ
   場面Aから場面Bへ替わる1〜2秒が主役の見本。どちらの場面も、止めて1枚の絵になるように描き、つなぎ目の前後で「同じ物」の場所・大きさ・向き・速さをそろえる。
   cut() … つなぎの土台。場面の時刻 S.T を1つだけ持ち、絵も文字も S.T だけから決める。だから、ゆっくり見ても、つまみで行き来しても、同じ絵になる。
     o.c＝つなぎ目の秒　o.j＝[始め, 終わり]（ゆっくり見る・つまみで動かす範囲）　o.sj＝ゆっくり見る範囲だけをせまくする時の [始め, 終わり]　o.a / o.b＝前の1枚・後の1枚の秒（動きを減らす設定で並べる。S.wall に秒を入れると、その秒の1枚を出す）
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
  const rm = MX.still(), [j0, j1] = o.j, [l0, l1] = o.sj || o.j, SLOW = o.slow || .25;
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
    bt.onclick = () => { S.seen = true; S.held = false; S.slow = true; if (S.stage) S.stage(); S.T = l0; S.run(); S.redraw(); };
    rg.oninput = () => { S.seen = true; S.held = true; S.slow = false; S.T = +rg.value; if (S.stage) S.stage(); S.redraw(); };
    S.sim = (dt) => {
      if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; }
      if (S.held || !S.seen) return; S.T += dt * (S.slow && S.T >= l0 && S.T < l1 ? SLOW : 1); if (S.slow && S.T >= l1) S.slow = false; };
    /* 動きを減らす設定：前の1枚と後の1枚を、並べて出す */
    const G = nar ? 10 : 22, pw = (w - G * 3) / 2, z = pw / w, ph = h * z, py = nar ? 12 : max(14, (h - ph - 118) / 2);
    ui.style.setProperty('--pw', pw + 'px'); ui.style.setProperty('--py', (py + ph) + 'px'); ui.style.setProperty('--g', G + 'px');
    const twin = (g) => { g.fillStyle = o.paper || '#f4efe6'; g.fillRect(0, 0, w, h); [[S.A, o.a], [S.B, o.b]].forEach(([f, T], i) => { g.save(); g.translate(G + i * (pw + G), py); g.beginPath(); g.rect(0, 0, pw, ph); g.clip(); g.scale(z, z); f(g, T); g.restore(); }); };
    S.draw = S.draw || ((g, T) => { if (S.join && T >= S.jn[0] && T < S.jn[1]) S.join(g, T); else (T < o.c ? S.A : S.B)(g, T); });
    S.frame = () => { const { g } = S, tw = !S.seen && S.wall == null, T = !S.seen && !tw ? S.wall : S.T; pair.hidden = !tw; pic.hidden = tw; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
      if (tw) twin(g); else { S.draw(g, T); if (S.text) S.text(T); if (S.guide && (S.slow || S.held) && T >= j0 && T <= j1){ g.save(); S.guide(g, T); g.restore(); } } g.restore();
      if (!S.held) rg.value = T; bt.textContent = S.slow ? 'いま、ゆっくり再生中' : 'つなぎをゆっくり見る'; rg.setAttribute('aria-valuetext', T < o.c - .02 ? '前の場面' : T > o.c + .02 ? '後の場面' : 'つなぎ目'); };
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent)){ if (!S.seen || S.held){ S.T = S.held ? S.T : 0; S.held = false; S.seen = true; } } });   // 動きを減らす設定で「動かす」を押した時は、はじめから
  }, { cls:`${P} ${P}-${name}`, still:.1 });
}
// そろえた所を示す細い線（ゆっくり見る間だけ出る）
const line = (g, col, f, wd = 1.5) => { g.strokeStyle = col; g.lineWidth = wd; g.setLineDash([6, 5]); g.beginPath(); f(g); g.stroke(); g.setLineDash([]); };
