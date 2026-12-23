/* 画面の演出 表現集 — しるし・題字
   店や催しの「しるし」が、作られ方・使われ方・意味を動きで伝える画面。どのしるしも、止めた形だけ（1色・小さい大きさ・白黒を逆にした時）で成り立つように形を決めてから動かす。
   mark() … 画面の土台。下に絵（Canvas）、上に本物の文字とボタン（HTML）。絵で描いた文字にも、読み上げ用の本物の文（.mx-u-mark-sr）を置く。
            画面の半分が見えてから始まり、end 秒で決めの1枚になる */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI, { sin, cos, tan, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, acos, exp, log, sign } = Math;
const P = 'mx-u-mark', IT = {}, NOTE = {}, CK = '2026年12月23日';
const MIN = '"Yu Mincho", YuMincho, "Hiragino Mincho ProN", "Noto Serif JP", "BIZ UDPMincho", serif', GO = '"Noto Sans JP", system-ui, sans-serif';
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const pr = (t, a, d, e = ease.outCubic) => e(clamp((t - a) / d));                       // a 秒から d 秒かけて 0→1
const sheet = (w, h, d, f) => { const c = document.createElement('canvas'); c.width = max(1, ceil(w * d)); c.height = max(1, ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); f(g, w, h); return c; };   // 先に描いておく絵
const put = (e, x, y, a = 1, more = '') => { e.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) ${more}`; e.style.opacity = a; };
const poly = (g, p, close = true) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); };
/* build(S) で S.draw = (T, dt) => {}（描く）と、いるなら S.tick = (dt, T) => {}（計算）を書く。T は始まってからの秒数 */
function mark(el, name, end, html, build, o = {}){
  const rm = MX.still();
  return MX.view2(el, (S) => {
    const ui = document.createElement('div'); ui.className = P + '-ui'; ui.innerHTML = html; S.box.append(ui);
    Object.assign(S, { ui, T:0, end, rm, nar:S.w < 600, $:(q) => ui.querySelector(q), $$:(q) => [...ui.querySelectorAll(q)],
      redraw(){ for (const m of MX._live) if (m.box === S.box) m.adv(0); },
      skip(){ if (S.T < end){ S.T = end; } S.redraw(); } });                                // 操作した人は、待たずに終わりの画面へ
    let go = rm;
    build(S);
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; } S.T += dt; if (S.tick) S.tick(dt, S.T); };
    S.frame = (dt) => S.draw(S.T, dt);
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && S.T >= end){ S.T = 0; if (S.reset) S.reset(); } });   // 動きを減らす設定で「動かす」を押した時は、はじめから
  }, { cls:`${P} ${P}-${name}`, still:o.still ?? end });
}
