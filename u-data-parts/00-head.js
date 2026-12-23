/* 画面の演出 表現集 — 数字を見せる
   数や時間を、画面1枚で伝える。長さ・面積・個数は、必ず元の数から計算して描く（目分量の絵を置かない）。
   data() … 画面の土台。下に絵（Canvas）、上に本物の文字とボタン（HTML）。画面の半分が見えてから始まり、end 秒で決めの1枚になる。
            図の要点は、読み上げ用の文（.mx-u-data-sr）にも書く。S.chk には、描いた長さと元の数を入れておき、点検で割合を確かめる */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, Spring } = MX, PI = Math.PI, { sin, cos, tan, acos, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, exp } = Math;
const P = 'mx-u-data', IT = {}, NOTE = {}, CK = '2026年12月23日'; let photoId = 0;
const MIN = '"Yu Mincho", YuMincho, "Hiragino Mincho ProN", "Noto Serif JP", "BIZ UDPMincho", serif', GO = '"Noto Sans JP", system-ui, sans-serif';
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const pr = (t, a, d, e = ease.outCubic) => e(clamp((t - a) / d));                       // a 秒から d 秒かけて 0→1
const sum = (a) => a.reduce((x, y) => x + y, 0), com = (n) => String(round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
const sheet = (w, h, d, f) => { const c = document.createElement('canvas'); c.width = ceil(w * d); c.height = ceil(h * d); const g = c.getContext('2d'); g.scale(d, d); f(g, w, h); return c; };   // 先に描いておく絵
const put = (e, x, y, a = 1, more = '') => { e.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) ${more}`; e.style.opacity = a; };
const show = (e, a) => { e.style.opacity = a; e.style.visibility = a > .01 ? 'visible' : 'hidden'; };
const say = (e, s) => { if (e.textContent !== s) e.textContent = s; };
/* build(S) で S.draw = (T, dt) => {}（描く）と、いるなら S.tick = (dt, T) => {}（計算）を書く。T は始まってからの秒数 */
function data(el, name, end, html, build, o = {}){
  const rm = MX.still();
  return MX.view2(el, (S) => {
    const ui = document.createElement('div'); ui.className = P + '-ui'; ui.innerHTML = html; S.box.append(ui);
    Object.assign(S, { ui, T:0, end, rm, nar:S.w < 600, $:(q) => ui.querySelector(q), $$:(q) => [...ui.querySelectorAll(q)], redraw(){ for (const m of MX._live) if (m.box === S.box) m.adv(0); }, skip(){ if (S.T < end){ S.T = end; S.redraw(); } } });
    let go = rm; S.cv.setAttribute('aria-hidden', 'true');
    build(S);
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; } S.T += dt; if (S.tick) S.tick(dt, S.T); };
    S.frame = (dt) => S.draw(S.T, dt);
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && S.T >= end){ S.T = 0; if (S.reset) S.reset(); } });   // 動きを減らす設定で「動かす」を押した時は、はじめから
  }, { cls:`${P} ${P}-${name}`, still:o.still ?? end });
}
