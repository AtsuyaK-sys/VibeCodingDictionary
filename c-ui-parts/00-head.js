/* 生き物と自然の動き表現集 — UIに生かす
   ほかのタブで調べた動き（二度ふれて閉じる葉・支えを探すひげ・足の波・砂のなだれ など）を、画面の用事に合わせて作り直した見本。
   どれも本物の button・input で操作でき（マウス・指・キーボード）、結果を読み上げにも伝える。触るまでは自動で実演する。 */
(function(){
const { clamp, lerp, inv, ease, TAU, rng, fbm, noise } = MX;
const $ = (r, s) => r.querySelector(s), $$ = (r, s) => [...r.querySelectorAll(s)];
const P = 'mx-c-ui';
let frozen = false; { const f0 = MX._freeze; MX._freeze = (v) => { frozen = v; f0(v); }; }   // 点検の道具（sheet.js）が時計を止めたことを知る

/* ---- 製品画面の土台 ----（サイクル1の「UIに生かす」と同じ約束）
   時計は1つ（VD.loop の dt の合計）。見本の速さの切り替え・一時停止が効き、同じ時刻なら同じ絵になる。
   S.go(名前, ミリ秒, (0〜1)=>{}, {ease, delay, done}) … 同じ名前で呼び直すと、前の動きは捨てて今の位置から始める
   S.sim(dt) … ばねなどの計算。まだ動いているなら true を返す　S.draw() … 描く　S.refont() … 書体が後から届いた時に、文字の絵を作り直す
   S.kick() … 操作のあとに呼ぶ。動きを減らす設定では、その場で終わりまで計算して結果だけを見せる
   S.auto = [[秒, 関数], …], S.period … 触るまでくり返す実演　S.tap(要素, 関数) … 丸い印が動いて押す */
function app(el, ...a){
  let stop = make(el, ...a); const F = document.fonts, again = () => requestAnimationFrame(() => { const S = stop.S; if (!el.isConnected) return; if (!S.touched && S.t < 3 && S.fit.some(([x, w, h]) => Math.abs(x.clientWidth - w) > 1 || Math.abs(x.clientHeight - h) > 1)){ stop(); el.textContent = ''; stop = make(el, ...a); } else if (S.refont){ S.refont(); S.paint(); } });
  if (F && F.addEventListener) F.addEventListener('loadingdone', again);
  return () => { if (F && F.removeEventListener) F.removeEventListener('loadingdone', again); stop(); };
}
function make(el, name, label, keys, html, build){
  const root = document.createElement('div'); root.className = `${P} ${P}-${name}`; root.setAttribute('role', 'group'); root.setAttribute('aria-label', label);
  root.innerHTML = `<div class="${P}-app">${html}<i class="${P}-ghost" aria-hidden="true"></i><p class="${P}-live" aria-live="polite"></p></div><div class="${P}-bar"><span></span><button type="button">実演を<wbr>もう一度</button></div>`;
  el.append(root);
  const box = root.firstElementChild, bar = root.lastElementChild, ghost = $(box, `.${P}-ghost`), live = $(box, `.${P}-live`), rm = MX.still(), tw = new Map();
  const S = { box, t:0, rm, sim:null, draw:null, auto:null, period:12, byUser:rm, touched:false, fit:[], paint, size:(...x) => x.forEach(e => S.fit.push([e, e.clientWidth, e.clientHeight])),
    go(k, ms, fn, o = {}){ tw.set(k, { t:-(o.delay || 0) / 1000, d:Math.max(ms, 1) / 1000, fn, e:o.ease || ease.inOutCubic, done:o.done }); },
    after(k, ms, fn){ S.go(k, 1, () => {}, { delay:ms, done:fn }); }, stop(k){ tw.delete(k); }, busy:(k) => tw.has(k),
    say(s){ if (S.byUser) live.textContent = s; },
    kick(){ if (!rm) return; for (let i = 0; i < 1800; i++) if (!step(1 / 60) && !tw.size) break; paint(); },
    tap(target, fn, o = {}){ const a = { x:ghost._x ?? box.clientWidth * .6, y:ghost._y ?? box.clientHeight * .9 }, el = () => typeof target === 'function' ? target() : target, at = () => { const q = el(); if (Array.isArray(q)) return q; const r = q.getBoundingClientRect(), b = box.getBoundingClientRect(); return [r.left - b.left + r.width * (o.x ?? .5), r.top - b.top + r.height * (o.y ?? .5)]; };
      S.go('ghost', 420, (k) => { const [x, y] = at(); place(lerp(a.x, x, k), lerp(a.y, y, k), Math.min(1, k * 4), 1); }, { done(){ S.go('press', o.hold || 200, (k) => { const [x, y] = at(); place(x, y, 1, 1 - .3 * Math.sin(Math.PI * Math.pow(k, .6))); }, { ease:ease.linear, done(){ S.go('ghost', 500, (k) => place(ghost._x, ghost._y, 1 - k, 1), { delay:400 }); } }); if (fn) fn(); } }); } };
  function place(x, y, o, s){ ghost._x = x; ghost._y = y; ghost.style.opacity = o; ghost.style.transform = `translate(${x}px, ${y}px) scale(${s})`; }
  let at = 0, ai = 0;
  function step(dt){
    S.t += dt;
    if (S.auto && !S.byUser){ at += dt; while (ai < S.auto.length && at >= S.auto[ai][0]) S.auto[ai++][1](); if (at >= S.period){ at = 0; ai = 0; } }
    for (const [k, w] of [...tw]){ w.t += dt; if (w.t < 0) continue; const u = Math.min(1, w.t / w.d); w.fn(w.e(u), u); if (u >= 1 && tw.get(k) === w){ tw.delete(k); if (w.done) w.done(); } }
    return S.sim ? S.sim(dt) : false;
  }
  function paint(){ if (S.draw) S.draw(); }
  const msg = () => { $(bar, 'span').textContent = rm ? '動きを減らす設定です。操作すると、結果だけがすぐ変わります。' + keys : S.byUser ? keys : '自動で実演中。触ると止まり、自分で動かせます。'; $(bar, 'button').hidden = rm || !S.byUser; };
  const take = (e) => { if (e.type !== 'keydown' || e.key !== 'Tab') S.touched = true; if (S.byUser || (e.type === 'keydown' && e.key === 'Tab')) return; S.byUser = true; ['ghost', 'press'].forEach(k => tw.delete(k)); ghost.style.opacity = 0; if (S.taken) S.taken(); msg(); };
  ['pointerdown', 'keydown', 'focusin', 'wheel'].forEach(t => box.addEventListener(t, take, { capture:true, passive:true }));
  $(bar, 'button').onclick = () => { S.byUser = false; at = 0; ai = 0; if (S.reset) S.reset(); msg(); };
  build(S); msg(); if (rm) S.kick(); paint();
  let seen = true; const io = new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; }, { rootMargin:'80px' }); io.observe(root);
  let sec = 0; const stop = VD.loop(root, (dt) => { if (frozen || !seen) return; if (rm){ if (S.rmTick && (sec += dt) >= 1){ sec = 0; S.rmTick(); paint(); } return; } step(dt); paint(); });   // 残り時間のように止められない物は、動きを減らす設定では1秒ごとに置き直す（S.rmTick）
  const me = { box:root, start(){}, ready:() => true, S:() => S, adv(sec){ if (rm) return; let n = Math.max(0, Math.round(sec * 60)); while (n-- > 0) step(1 / 60); paint(); } }; MX._live.add(me);
  const off = () => { stop(); io.disconnect(); MX._live.delete(me); if (S.free) S.free(); }; off.S = S; return off;
}
// 矢印キーで選ぶ並び（ラジオ）。選ばれた1つだけが Tab キーで止まる
function rove(btns, attr, on){
  const mark = (i) => btns.forEach((b, j) => { b.setAttribute(attr, j === i); b.tabIndex = j === i ? 0 : -1; });
  btns.forEach((b, i) => { b.onclick = () => on(i); b.onkeydown = (e) => { const d = { ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1 }[e.key], j = e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : d ? (i + d + btns.length) % btns.length : -1; if (j < 0) return; e.preventDefault(); btns[j].focus(); on(j); }; });
  return mark;
}
const DPR = () => Math.min(2, devicePixelRatio || 1);
const canvas = (cv, w, h) => { const d = DPR(); cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; const g = cv.getContext('2d'); g.scale(d, d); return g; };
const layer = (w, h, f, d = DPR()) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); const g = c.getContext('2d'); g.scale(d, d); f(g, w, h); return c; };   // 先に描いておく絵
const mix = (a, b, t) => { const h = (s) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join(',')})`; };
const RAD = Math.PI / 180;
const IT = {}, NOTE = {}, CK = '2026年12月23日';   // 項目の文章（部品のすぐ下に書き、最後にまとめて登録する）
