/* 画面の演出 表現集 — 並びと組みかえ
   同じ物の並べ方を変えて、画面の意味を変える。変わる前と後の両方が1枚の絵になるように組み、間は「どれがどこへ行ったか」を目で追えるように動かす。
   lay() … 画面の土台。下に絵（Canvas）、上に本物の文字とボタン（HTML）。
     build(S) で書く物：S.go(i, 前の番号)＝i 番目の並びへ動かし始める　S.tick(dt, T)＝計算　S.draw(T)＝描く
     seq:[[秒, 並びの番号], …]＝操作しない時に見せる順番。だれかが操作したら、自動の順番はそこで終わる
   Mv … 数の組（場所・大きさ・角度）を、いまの所から次の所へ運ぶ。途中で行き先が変わっても、とばずに続きから動く */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI, { sin, cos, tan, abs, sqrt, min, max, pow, floor, ceil, round, hypot, atan2, exp, sign } = Math;
const P = 'mx-u-layout', IT = {}, NOTE = {}, CK = '2026年12月23日';
const MIN = '"Yu Mincho", YuMincho, "Hiragino Mincho ProN", "Noto Serif JP", "BIZ UDPMincho", serif', GO = '"Noto Sans JP", system-ui, sans-serif';
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const pr = (t, a, d, e = ease.outCubic) => e(clamp((t - a) / d));                       // a 秒から d 秒かけて 0→1
const sheet = (w, h, d, f) => { const c = document.createElement('canvas'); c.width = ceil(w * d); c.height = ceil(h * d); const g = c.getContext('2d'); g.scale(d, d); f(g, w, h); return c; };   // 先に描いておく絵
const at = (e, x, y, more = '') => { e.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) ${more}`; };
class Mv {
  constructor(v){ this.v = [...v]; this.a = this.b = [...v]; this.t = 1; this.w = 0; this.d = 0; this.e = ease.inOutCubic; this.k = 1; }
  go(b, wait = 0, d = .8, e = ease.inOutCubic){ this.a = [...this.v]; this.b = b; this.t = 0; this.w = wait; this.d = d; this.e = e; this.k = 0; return this; }
  step(dt){ if (this.k >= 1) return this.v; this.t += dt; this.k = clamp((this.t - this.w) / this.d); const q = this.e(this.k); for (let i = 0; i < this.v.length; i++) this.v[i] = lerp(this.a[i], this.b[i], q); return this.v; }
}
const seg = (label, names, cls = '') => `<div class="seg ${cls}" role="group" aria-label="${label}">${names.map((n, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${n}</button>`).join('')}</div>`;
function lay(el, name, html, build, o = {}){
  const rm = MX.still(), seq = o.seq || [];
  return MX.view2(el, (S) => {
    const ui = document.createElement('div'); ui.className = P + '-ui'; ui.innerHTML = html; S.box.append(ui);
    Object.assign(S, { ui, T:0, cur:0, n:0, user:false, nar:S.w < 600, $:(q) => ui.querySelector(q), $$:(q) => [...ui.querySelectorAll(q)],
      moving:() => { const b = S.box.querySelector('.mx-play'); return !rm || !!b && /止/.test(b.textContent); },
      redraw(){ for (const m of MX._live) if (m.box === S.box) m.adv(0); },
      set(i){ const p = S.cur; S.cur = i; S.$$('.seg [data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i)); S.go(i, p); },
      settle(){ for (let k = 0; k < 480; k++) if (S.tick) S.tick(1 / 60, S.T); S.redraw(); },        // 動きを減らす設定：途中を見せず、着いた所を出す
      pick(i){ S.user = true; if (i !== S.cur) S.set(i); if (!S.moving()) S.settle(); if (S.say) S.say(i); } });
    let go = rm;
    // 絵の中で読みこみ済みの書体を使う。まだなら、届いた時に作り直す
    S.fonts = (font, text, again) => { if (document.fonts.check(font, text)) return; document.fonts.load(font, text).then(() => { if (S.box.isConnected){ again(); S.redraw(); } }).catch(() => {}); };
    build(S);
    ui.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) S.pick(+b.dataset.i); });
    S.sim = (dt) => { if (!go){ const b = S.box.getBoundingClientRect(); if (min(b.bottom, innerHeight) - max(b.top, 0) < min(b.height, innerHeight) * .5) return; go = true; }
      S.T += dt; while (!S.user && S.n < seq.length && S.T >= seq[S.n][0]) S.set(seq[S.n++][1]); if (S.tick) S.tick(dt, S.T); };
    S.frame = () => S.draw(S.T);
    S.box.addEventListener('click', (e) => { const b = e.target.closest('.mx-play'); if (b && /止/.test(b.textContent) && !S.user && S.n >= seq.length){ S.T = 0; S.n = 0; S.set(0); } });   // 動きを減らす設定で「動かす」を押した時は、はじめから
  }, { cls:`${P} ${P}-${name}`, still:o.still ?? (seq.length ? seq[seq.length - 1][0] + 4 : 3) });
}
