/* 画面の演出 表現集 — 最初の画面
   サイトを開いてから5秒で、何の店かが分かり、次に押す所まで目が届く画面。止まった1枚がポスターになるように組んでから動かす。
   hero() … 画面の土台。下に絵（Canvas）、上に本物の文字とボタン（HTML）。画面の半分が見えてから始まり、end 秒で決めの1枚になる。
            文字の大きさは、画面の幅と高さに対する割合（cqw・cqh）で決める */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI, { sin, cos, tan, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, exp } = Math;
const P = 'mx-u-hero', IT = {}, NOTE = {}, CK = '2026年12月23日';
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const pr = (t, a, d, e = ease.outCubic) => e(clamp((t - a) / d));                       // a 秒から d 秒かけて 0→1
const chars = (s) => [...s].map(c => `<i>${c}</i>`).join('');                           // 1文字ずつ動かす見出し。読み上げは親の aria-label で1つの文にする
const sheet = (w, h, d, f) => { const c = document.createElement('canvas'); c.width = ceil(w * d); c.height = ceil(h * d); const g = c.getContext('2d'); g.scale(d, d); f(g, w, h); return c; };   // 先に描いておく絵
/* build(S) で S.draw = (T) => {}（描く）と、いるなら S.tick = (dt, T) => {}（計算）を書く。T は幕が上がってからの秒数 */
function hero(el, name, end, html, build, o = {}){
  const rm = MX.still(), off = MX.view2(el, (S) => {
    const ui = document.createElement('div'); ui.className = P + '-ui'; ui.innerHTML = html; S.box.append(ui);
    Object.assign(S, { ui, T:0, end, rm, nar:S.w < 600, $:(q) => ui.querySelector(q), $$:(q) => [...ui.querySelectorAll(q)],
      redraw(){ for (const m of MX._live) if (m.box === S.box) m.adv(0); },
      skip(){ if (S.T < end){ S.T = end; S.redraw(); } } });                              // 文字キーで進む人・急ぐ人は、待たずに終わりの画面へ
    let go = rm;
    build(S);
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; } S.T += dt; if (S.tick) S.tick(dt, S.T); };
    S.frame = (dt) => S.draw(S.T, dt);
    ui.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) S.skip(); });
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && S.T >= end){ S.T = 0; if (S.reset) S.reset(); } });   // 動きを減らす設定で「動かす」を押した時は、はじめから
  }, { cls:`${P} ${P}-${name}`, still:o.still ?? end });
  return off;
}
const put = (e, x, y, a = 1, x2 = '') => { e.style.transform = `translate(${x}px, ${y}px) ${x2}`; e.style.opacity = a; };
/* シェーダーで描く画面の土台。U：シェーダーに渡す値（数か配列）、build(S) で S.draw = (T, dt) => {}（文字の位置と、渡す値を決める） */
function heroGL(el, name, end, html, frag, U, build, o = {}){
  const rm = MX.still();
  return MX.shade(el, frag, { cls:`${P} ${P}-${name}`, still:o.still ?? end, dpr:o.dpr || 1.5, uniforms:U, setup:(S) => {
    const ui = document.createElement('div'); ui.className = P + '-ui'; ui.innerHTML = html; S.box.append(ui); const w = S.box.clientWidth, h = S.box.clientHeight;
    const set = (k, ...v) => { const u = S.U[k]; v.length > 1 ? u.value.set(...v) : u.value = v[0]; };
    S.T3 = S.T; Object.assign(S, { ui, w, h, set, T:0, end, rm, nar:w < 600, $:(q) => ui.querySelector(q), $$:(q) => [...ui.querySelectorAll(q)],
      redraw(){ S.draw(S.T, 0); for (const m of MX._live) if (m.box === S.box) m.adv(0); }, skip(){ if (S.T < end){ S.T = end; S.redraw(); } } });
    let go = rm; build(S); S.draw(0, 0);
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; } S.T += dt; S.draw(S.T, dt); };
    ui.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) S.skip(); });
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && S.T >= end){ S.T = 0; if (S.reset) S.reset(); } });
  } });
}
