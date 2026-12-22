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

/* ================= 1. ハエトリソウ → 二度目で閉じる取り消し =================
   予約票の左右が、1枚ずつの葉。蝶番（まん中）からの向き φ(v) = φ0 + κv を積分して、横の位置 x と手前への出 z を決める。κ が負なら外へ反り、正なら内へくぼむ */
const TRAP = `
<canvas aria-hidden="true"></canvas>
<div class="side">
  <p class="org">山あいの宿　さわらび荘</p>
  <p class="ttl">予約の取り消し</p>
  <dl><div><dt>泊まる日</dt><dd>10月24日（土）</dd></div><div><dt>部屋</dt><dd>ききょうの間・2名</dd></div><div><dt>取り消し料</dt><dd>22日まで 0円</dd></div></dl>
  <p class="msg"></p>
  <button type="button" class="go"></button>
  <button type="button" class="no"></button>
</div>`;
function trap(el){ return app(el, 'trap', '宿の予約を取り消す画面', 'ボタンを2回押すと閉じます。1回だけなら、20秒で元に戻ります。', TRAP, (S) => {
  const cv = $(S.box, 'canvas'), W = cv.clientWidth, H = cv.clientHeight, g = canvas(cv, W, H), small = W < 420, go = $(S.box, '.go'), no = $(S.box, '.no'), GAP = 600, msg = $(S.box, '.msg'), dl = $(S.box, 'dl'), ttl = $(S.box, '.ttl'); S.size(cv);
  const L = Math.min(W * .4, 262), HH = Math.min(H * .74, L * (small ? 1.62 : 1.24)), cx = W / 2, cy = H * (small ? .53 : .53), D = 1100 * L / 262, NT = 13, HOLD = 20, R = L * .5;
  const st = { f0:9, k:-30, prim:0, left:0, state:'open', hair:0, hv:0, jolt:0, tag:0 };   // f0・k は度。prim：1回目を覚えている強さ
  const edge = (y) => { const a = Math.abs(y) - (HH / 2 - R); return a <= 0 ? L : L - R + Math.sqrt(Math.max(0, R * R - a * a)); };   // 高さ y での葉の幅（角は大きな丸み）
  const half = (x) => x < L - R ? HH / 2 : HH / 2 - R + Math.sqrt(Math.max(0, R * R - (x - L + R) ** 2));
  const shape = (q, s) => { q.beginPath(); q.moveTo(0, -HH / 2); q.lineTo(s * (L - R), -HH / 2); q.arc(s * (L - R), -HH / 2 + R, R, -Math.PI / 2, s > 0 ? 0 : Math.PI, s < 0); q.lineTo(s * L, HH / 2 - R); q.arc(s * (L - R), HH / 2 - R, R, s > 0 ? 0 : Math.PI, Math.PI / 2, s < 0); q.lineTo(0, HH / 2); q.closePath(); };
  let tex, tag, sig = '';
  const f = (px) => small ? Math.round(px < 40 ? Math.max(12, px * .62) : px * .46 * Math.min(1, L / 126)) : Math.round(px * L / 262);
  S.refont = () => { sig = ''; tex = [-1, 1].map(s => ({ in:layer(L, HH, (q) => { if (s < 0) q.translate(L, 0); q.translate(0, HH / 2); shape(q, s); q.clip();
      const G = q.createLinearGradient(0, 0, s * L, 0); G.addColorStop(0, '#8f1734'); G.addColorStop(.55, '#b3213f'); G.addColorStop(.86, '#c8433f'); G.addColorStop(1, '#a9a23f'); q.fillStyle = G; q.fillRect(-L, -HH, L * 2, HH * 2);
      const r = rng(s + 5); for (let i = 0; i < 620; i++){ const x = r() * L, y = (r() - .5) * HH; q.fillStyle = r() < .5 ? 'rgba(255,190,170,.17)' : 'rgba(70,0,20,.2)'; q.beginPath(); q.arc(s * x, y, .8 + r() * 1.1, 0, TAU); q.fill(); }
      q.strokeStyle = 'rgba(255,205,190,.13)'; q.lineWidth = 1.2; for (let i = -7; i <= 7; i++){ q.beginPath(); q.moveTo(0, i * HH * .062); q.quadraticCurveTo(s * L * .5, i * HH * .066, s * L, i * HH * .094); q.stroke(); }
      q.fillStyle = '#fff6ea'; q.textBaseline = 'alphabetic'; const T = (t, x, y, w, px) => { q.font = `${w} ${f(px)}px "Noto Sans JP",sans-serif`; q.fillText(t, x, y); };
      if (s < 0){ q.textAlign = 'left'; const x = -L * .86; T('泊まる日', x, -HH * .2, 700, 17); T('10/24', x, HH * .06, 900, 74); T('土曜　1泊2日', x, HH * .19, 700, 19); }
      else { q.textAlign = 'left'; const x = L * .15; T('ききょうの間', x, -HH * .2, 700, 17); T('2名', x, HH * .06, 900, 74); T('夕食 18:30', x, HH * .2, 700, 20); }
    }), out:layer(L, HH, (q) => { s = -s; if (s < 0) q.translate(L, 0); q.translate(0, HH / 2); shape(q, s); q.clip(); const G = q.createLinearGradient(0, 0, s * L, 0); G.addColorStop(0, '#54702c'); G.addColorStop(.6, '#7c9a3a'); G.addColorStop(1, '#b5bf55'); q.fillStyle = G; q.fillRect(-L, -HH, L * 2, HH * 2);
      q.strokeStyle = 'rgba(48,74,20,.32)'; q.lineWidth = 1.4; for (let i = -8; i <= 8; i++){ q.beginPath(); q.moveTo(0, i * HH * .056); q.quadraticCurveTo(s * L * .5, i * HH * .062, s * L, i * HH * .09); q.stroke(); } }) }));
    const w = L * .3, h = HH * .66; tag = layer(w + 8, h + 8, (q) => { q.translate(4, 4); q.shadowColor = 'rgba(30,20,0,.45)'; q.shadowBlur = 6; q.shadowOffsetY = 2; q.fillStyle = '#fffaf0'; q.fillRect(0, 0, w, h); q.shadowColor = 'transparent'; q.strokeStyle = '#a3142f'; q.lineWidth = 1.5; q.strokeRect(4, 4, w - 8, h - 8); q.fillStyle = '#a3142f'; q.textAlign = 'center'; q.textBaseline = 'middle'; const n = Math.min(w * .56, h / 7.2); q.font = `900 ${n}px "Noto Sans JP",sans-serif`; [...'取り消し済み'].forEach((c, i) => q.fillText(c, w / 2, h / 2 + (i - 2.5) * n * 1.1)); }); };
  S.refont();
  const bg = layer(W, H, (q) => { const G = q.createRadialGradient(cx, cy + HH * .56, 4, cx, cy + HH * .56, L * 1.15); G.addColorStop(0, 'rgba(60,50,20,.3)'); G.addColorStop(1, 'rgba(60,50,20,0)'); q.save(); q.translate(0, cy + HH * .56); q.scale(1, .1); q.translate(0, -(cy + HH * .56)); q.fillStyle = G; q.fillRect(0, -H * 4, W, H * 12); q.restore(); });
  // 葉の面の1点。v は蝶番からの長さ
  const prof = () => { const n = small ? 72 : 84, a = [], h = L / n; let x = 0, z = 0; for (let i = 0; i <= n; i++){ const ph = (st.f0 + st.k * i / n) * RAD; a.push([x, z, ph]); const pm = (st.f0 + st.k * (i + .5) / n) * RAD; x += Math.cos(pm) * h; z += Math.sin(pm) * h; } return a; };
  const pj = (x, y, z) => { const s = D / (D - z); return [cx + x * s, cy + y * s - z * .1, s]; };
  const at = (A, v) => { const u = clamp(v / L) * (A.length - 1), i = Math.min(A.length - 2, u | 0), k = u - i; return [lerp(A[i][0], A[i + 1][0], k), lerp(A[i][1], A[i + 1][1], k), lerp(A[i][2], A[i + 1][2], k)]; };
  function leaf(A, s, T){
    const n = A.length - 1, w = T.in.width / n, idx = [...Array(n).keys()].sort((a, b) => A[a][1] - A[b][1]);
    for (const i of idx){ const [x0, z0, ph] = A[i], [x1, z1] = A[i + 1], a = pj(s * x0, 0, z0), b = pj(s * x1, 0, z1), sc = (a[2] + b[2]) / 2, back = ph > Math.PI / 2, X = Math.min(a[0], b[0]), wd = Math.abs(b[0] - a[0]) + .8, Y = (a[1] + b[1]) / 2, sx = (s > 0) !== back ? i * w : T.in.width - (i + 1) * w;
      g.drawImage(back ? T.out : T.in, sx, 0, w, T.in.height, X - .4, Y - HH / 2 * sc, wd, HH * sc);
      const nx = -Math.sin(ph) * s, nz = Math.cos(ph), li = back ? .5 - .5 * (-nx * -.55 + -nz * .8) : .5 + .5 * (nx * -.45 + nz * .85), dk = back ? .3 * (1 - li) + .5 * Math.pow(inv(140, 92, ph / RAD), 2) : .62 * (1 - li) + .3 * inv(40, 88, ph / RAD), hh = half(L * (i + .5) / n) * sc; if (dk > .01){ g.fillStyle = `rgba(38,8,18,${dk})`; g.fillRect(X - .4, Y - hh, wd, hh * 2); } }
  }
  function teeth(A, s, n0){   // 縁の歯。1回目を覚えている間は赤くなり、残り時間の分だけ残る
    for (let i = 0; i < NT; i++){ const y = ((i + .5 + (s > 0 ? .25 : -.25)) / NT - .5) * HH * .93, v = edge(y) - 1, [x, z, ph] = at(A, v), len = L * .25 * (1 - .36 * Math.abs(y) / HH * 2), q = ph + .1, fl = y / HH * .5 * (1 - inv(60, 120, ph / RAD)), P3 = (k, c) => pj(s * (x + Math.cos(q + c) * len * k), y + fl * len * k, z + Math.sin(q + c) * len * k), a = pj(s * x, y - L * .021, z), b = pj(s * x, y + L * .021, z), m = P3(.55, .02), e = P3(1, .34), on = st.prim > 0 && (i + (s > 0 ? .5 : 0)) / NT >= 1 - st.left / HOLD;
      g.fillStyle = on ? mix('#93a243', '#d3213f', st.prim) : (ph > Math.PI / 2 ? '#a5b04c' : '#8a9a3d'); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1] - L * .017, e[0], e[1] - 1); g.lineTo(e[0], e[1] + 1); g.quadraticCurveTo(m[0], m[1] + L * .009, b[0], b[1]); g.closePath(); g.fill(); if (ph > Math.PI / 2){ g.strokeStyle = 'rgba(40,56,14,.55)'; g.lineWidth = 1; g.stroke(); } }
  }
  function hairs(A, s){ const [x, z] = at(A, L * .66), len = L * .13; for (const y of [-.36, .32]){ const p = pj(s * x, y * HH, z), b = st.hair * (y < 0 ? 1 : .55) * s, e = [p[0] + s * len * .16 + b * len * .9, p[1] - len * (1 - Math.abs(b) * .35)]; g.strokeStyle = 'rgba(50,0,16,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(p[0] + 2, p[1] + 1); g.quadraticCurveTo(p[0] + 4, p[1] - len * .5, e[0] + 5, e[1] + 4); g.stroke(); g.strokeStyle = '#ffe9c9'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[0] + s * 1, p[1] - len * .55, e[0], e[1]); g.stroke(); } }
  let wait = 0, timer = 0; const hold = (user) => { wait = GAP; clearTimeout(timer); timer = 0; if (user) timer = setTimeout(free, GAP); }, free = () => { clearTimeout(timer); timer = 0; if (wait){ wait = 0; say(); } };   // 続けて2度押しても、0.6秒の間は受け付けない。人が押した時は、本物の時計で0.6秒
  function say(){ const o = st.state; msg.textContent = o === 'open' ? 'まちがえて押しても、1回では取り消しません。' : o === 'prim' ? wait ? '1回目を受け取りました。まだ取り消していません。' : `1回目を受け取りました。あと${Math.ceil(st.left)}秒の間に、もう一度押してください。` : '宿へも知らせました。まちがいなら、元に戻せます。'; msg.dataset.s = o;
    if (wait) go.setAttribute('aria-disabled', 'true'); else go.removeAttribute('aria-disabled'); go.textContent = wait ? (o === 'prim' ? '1回目を受け取りました' : o === 'shut' ? '取り消しました' : '元に戻しました') : o === 'open' ? 'この予約を取り消す' : o === 'prim' ? 'もう一度押して、取り消す' : '元に戻す'; go.dataset.s = o; dl.dataset.s = o; ttl.textContent = o === 'shut' ? '取り消しました' : '予約の取り消し'; no.textContent = o === 'prim' ? 'やめる' : '予約の一覧へ'; }
  let shown = -1;
  const calm = () => { st.state = 'open'; S.go('pr', 500, (k) => { st.prim = Math.min(st.prim, 1 - k); }); const a = st.f0, b = st.k; S.go('leaf', 700, (k) => { st.f0 = lerp(a, 9, k); st.k = lerp(b, -30, k); }); say(); };
  function touch(user){ hold(user === true);
    if (st.state === 'open'){ st.state = 'prim'; st.left = HOLD; st.hv = 26; S.go('pr', 260, (k) => { st.prim = k; }, { ease:ease.outCubic }); const a = st.f0, b = st.k; S.go('leaf', 420, (k) => { st.f0 = lerp(a, 17, k); st.k = lerp(b, -36, k); }, { ease:(t) => ease.outBack(t, 2.4) }); say(); S.say('1回目を受け取りました。20秒の間に、もう一度押すと取り消します。'); }
    else if (st.state === 'prim'){ st.state = 'shut'; st.hv = 30; say(); S.say('予約を取り消しました。元に戻すボタンがあります。'); const a = st.f0, b = st.k;
      S.go('leaf', 300, (k) => { st.f0 = lerp(a, 43, k); st.k = lerp(b, -16, k); }, { ease:ease.inQuad, done(){ S.go('leaf', 110, (k) => { st.f0 = lerp(43, 14, k); st.k = lerp(-16, 152, k); }, { ease:ease.inQuad, done(){ st.jolt = 1; S.go('jolt', 420, (k, u) => { st.jolt = Math.exp(-u * 5) * Math.cos(u * 26); }, { ease:ease.linear, done(){ st.jolt = 0; } }); S.go('leaf', 1500, (k) => { st.f0 = lerp(14, 21, k); st.k = lerp(152, 138, k); }, { delay:260 }); S.go('pr', 700, (k) => { st.prim = 1 - k; }, { delay:200 }); S.go('tag', 360, (k) => { st.tag = k; }, { delay:420, ease:(t) => ease.outBack(t, 1.2) }); } }); } }); }
    else { say.back = 1; st.state = 'open'; st.left = 0; say(); S.say('予約を元に戻しました。'); const t0 = st.tag; S.go('tag', 220, (k) => { st.tag = t0 * (1 - k); }); const a = st.f0, b = st.k; S.go('leaf', 1900, (k) => { st.f0 = lerp(a, 9, k); st.k = lerp(b, -30, k); }); S.go('pr', 200, (k) => { st.prim = Math.min(st.prim, 1 - k); }); }
    S.kick();
  }
  go.onclick = () => { if (!wait) touch(true); }; go.addEventListener('keydown', (e) => { if (e.repeat) e.preventDefault(); });   // Enter を押しっぱなしにしても、1回と数える
  no.onclick = () => { if (st.state === 'prim'){ clearTimeout(timer); timer = wait = 0; calm(); S.say('取り消しをやめました。'); S.kick(); } else { msg.textContent = '見本のため、一覧の画面はありません。'; S.say(msg.textContent); } };
  const tick = (dt) => { if (st.state !== 'prim') return; st.left = Math.max(0, st.left - dt); const n = Math.ceil(st.left); if (n !== shown){ shown = n; say(); } if (st.left <= 0){ calm(); S.say('時間が過ぎたので、取り消しませんでした。'); } };
  S.rmTick = () => tick(1);
  S.sim = (dt) => { if (!S.rm) tick(dt); if (wait && !timer && (wait -= dt * 1000) <= 0){ wait = 0; say(); } st.hv += (-520 * st.hair - 9 * st.hv) * dt; st.hair += st.hv * dt; return Math.abs(st.hair) + Math.abs(st.hv) * .05 > .01 || wait > 0; };
  S.draw = () => { const s0 = [st.f0, st.k, st.prim, st.hair, st.jolt, st.tag].map(v => v.toFixed(3)).join() + (st.prim > 0 ? Math.ceil(st.left / HOLD * NT * 4) : ''); if (s0 === sig) return; sig = s0;   // 形が変わった時だけ描き直す
    g.clearRect(0, 0, W, H); const A = prof(), sh = st.jolt * L * .018; g.save(); g.translate(0, sh); g.drawImage(bg, 0, 0, W, H);
    // 茎と、葉のつなぎ目
    g.fillStyle = '#6d8a34'; g.beginPath(); g.moveTo(cx - 6, cy + HH / 2 - 8); g.quadraticCurveTo(cx - 15, cy + HH * .56, cx - 11, H + 6); g.lineTo(cx + 11, H + 6); g.quadraticCurveTo(cx + 15, cy + HH * .56, cx + 6, cy + HH / 2 - 8); g.fill();
    const shut = st.f0 + st.k > 90; if (!shut){ teeth(A, -1); teeth(A, 1); } leaf(A, -1, tex[0]); leaf(A, 1, tex[1]); if (shut){ teeth(A, -1); teeth(A, 1); } else { hairs(A, -1); hairs(A, 1); }
    if (st.tag > .01){ const w = tag.width / DPR(), h = tag.height / DPR(), s = lerp(1.35, 1, st.tag); g.save(); g.globalAlpha = clamp(st.tag * 1.6); g.translate(cx, cy - L * .05); g.scale(s, s); g.drawImage(tag, -w / 2, -h / 2, w, h); g.restore(); }
    if (st.f0 + st.k * .5 < 80){ g.fillStyle = '#6a1028'; g.fillRect(cx - 1.5, cy - HH / 2, 3, HH); } g.restore(); };
  say(); S.reset = () => { Object.assign(st, { state:'open', left:0, tag:0 }); S.stop('tag'); clearTimeout(timer); timer = wait = 0; calm(); };
  S.auto = [[.7, () => S.tap(go, touch)], [4.4, () => S.tap(go, touch)], [9.4, () => S.tap(go, touch)]]; S.period = 13;
}); }
IT.trap = { name:'二度目で閉じる取り消しカード', en:'Two-touch snap confirm', wide:true, h:430, init:trap, tags:['確認', '取り消し', '元に戻す', 'ハエトリソウ'],
  desc:'1回目では閉じず、縁の歯が赤くなって「あと何秒覚えているか」を示します。続けて2度押してしまった時のために、1回目のあと0.6秒は次を受け付けません。そのあと、20秒のうちにもう一度押すと、外へ反っていた2枚の葉が一気に内へくぼみ、歯がかみ合って閉じます。もとはハエトリソウで、葉の中の毛に続けて2回ふれた時だけ閉じ、むだな動きをしません。押しまちがいと本気を分けたい、取り消し・削除・退会のような場面に合います。閉じた後も「元に戻す」を残します。',
  recipe:[['1回目', '葉が0.42秒でぴくりと起き、毛がゆれる。縁の歯26本が赤くなる'], ['受け付けない間', '押すたびに0.6秒。ボタンは灰茶 #655c50 になり、文も「1回目を受け取りました」に替わる。押しっぱなしも1回と数える'], ['覚えている時間', '20秒。赤い歯が上から1本ずつ緑に戻り、0になると何もせず元へ'], ['2回目', '0.3秒で起き上がり、そのあと0.11秒で反りが裏返る（−16度 → ＋152度）'], ['閉じた後', '小さくゆれ、0.42秒後に「取り消し済み」の札が付く。1.5秒かけて、もう少し締まる'], ['元に戻す', '1.9秒。閉じる時よりずっと遅い'], ['色', '生成り #f2eedd・赤桃 #b3213f・葉の緑 #7c9a3a']],
  reduce:'葉は動かず、開いた形・閉じた形にすぐ替わります。残り時間は1秒ごとに数字と歯の数で示します。',
  prompt:'宿の予約を取り消す確認の画面を作ってください。左に、予約票を兼ねた大きな葉（幅520×高さ320px、角の丸みは葉の幅の半分）、右に見出し・泊まる日・部屋・取り消し料の表と、丸いボタンを置きます。色は生成り #f2eedd、葉の内側は赤桃 #b3213f（縁へ向かって黄緑）、外側は緑 #7c9a3a、文字は太いゴシック。葉はまん中の縦線を蝶番にした左右2枚で、左に「10/24」、右に「2名」を大きく書きます。縁には左右13本ずつの細い歯を、互いちがいに生やします。葉の断面は、蝶番からの長さ v での向きを φ(v)=φ0+κv とし、x=∫cosφ、手前への出 z=∫sinφ で求め、縦の細い帯84本に分けて、遠近を付けて描きます。開いている時は φ0=9度・κ=−30度（少し外へ反る）。順番：①ボタンの1回目では閉じません。葉が0.42秒でぴくりと起き、歯が全部赤くなり、20秒かけて1本ずつ緑に戻ります。ダブルクリックで取り消しが決まらないように、押してから0.6秒は次の押しを受け付けません。その間はボタンを灰茶 #655c50 にして「1回目を受け取りました」と書き、aria-disabled を付けます（Enter の押しっぱなしも1回と数える）。0.6秒たったら、ボタンの文字を「もう一度押して、取り消す」に替え、文でも残り秒数を出し、「やめる」も置きます。②20秒のうちに2回目を押すと、0.3秒で φ0=43度まで起き上がり、続く0.11秒で φ0=14度・κ=+152度へ一気に裏返して、歯がかみ合って閉じます。③少しゆれて止まり、朱の枠の白い札「取り消し済み」が付きます。右の表は取り消し線にし、ボタンは緑の「元に戻す」に替えます。④元に戻す時は1.9秒かけてゆっくり開きます。時間切れなら何も起こさず元に戻します。どの段階も aria-live で読み上げ、動きを減らす設定では形だけをすぐ替えてください。',
  code:`// 葉の断面：向き φ(v) = f0 + k·v を足し合わせて、横 x と手前 z を出す
function profile(f0, k, L, n = 84){
  const out = []; let x = 0, z = 0;
  for (let i = 0; i <= n; i++){
    const phi = (f0 + k * i / n) * Math.PI / 180;
    out.push({ x, z, back: phi > Math.PI / 2 });   // 90度を越えたら外側（緑）が見える
    x += Math.cos(phi) * L / n; z += Math.sin(phi) * L / n;
  }
  return out;
}
let ready = true;
button.onclick = () => {
  if (!ready) return;                              // 0.6秒の間は、次を受け付けない
  ready = false; setTimeout(() => { ready = true; }, 600);
  if (state === 'open'){ state = 'primed'; left = 20; twitch(); }      // 1回目は覚えるだけ
  else if (state === 'primed'){ state = 'shut'; rise(300).then(() => snap(110)); }
};` };
NOTE.trap = { source:[['How the Venus flytrap snaps（Nature 2005 の要旨）：反った葉が裏返って閉じる', 'https://ideas.repec.org/a/nat/nature/v433y2005i7024d10.1038_nature03185.html'], ['ハエトリソウが閉じるまでの刺激と時間（PMC3115172）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3115172']], checked:CK, verify:'2回ふれると閉じること、反りが裏返ることを借りました。閉じる速さは画面用に決めた値です。本物が開き直すには、約1日かかります。宿と予約は架空です。' };

/* ================= 2. 巻きひげ → 空の状態から、最初の1つをつなぐ =================
   ひげは「さがす → とどく → 柱に巻く → 中ほどがばねになって縮む」の順。両端が留まったまま巻くので、まん中を境に巻く向きが逆になる */
const GEAR = [['体重計', '洗面所', '62.4', 'kg', 'けさ 6:40'], ['血圧計', '居間', '118/74', '', 'けさ 6:52'], ['歩数計', '玄関', '6,420', '歩', 'きょう']];
const VINE = `
<canvas aria-hidden="true"></canvas>
<div class="say"><p class="org">からだの記録</p><p class="ttl"></p><p class="txt"></p></div>
<ul class="gear">${GEAR.map(([a, b, v, u, t]) => `<li><button type="button" aria-pressed="false"><b>${a}</b><small>${b}</small><span class="off">つなぐ</span><span class="val"><em>${v}</em>${u}<i>${t}</i></span></button></li>`).join('')}</ul>`;
function vine(el){ return app(el, 'vine', 'からだの記録に機器をつなぐ画面', '機器のボタンを押すとつながり、もう一度押すと外れます。', VINE, (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, g = canvas(cv, W, H), small = W < 640, li = $$(S.box, 'li'), btn = $$(S.box, 'li button'), ttl = $(S.box, '.ttl'), txt = $(S.box, '.txt'); S.size(S.box, li[0]);
  const X0 = small ? (W < 262 ? 20 : 26) : W * .372, PULL = small ? (W < 262 ? 8 : 14) : 104, INK = '#2a2c78', LIT = '#8c93f2', b0 = S.box.getBoundingClientRect(), pos = li.map(e => { const r = e.getBoundingClientRect(); return [r.left - b0.left, r.top - b0.top + r.height / 2, r.height]; }), pw = small ? 13 : 20, TN = small ? 2 : 4.5, CR = small ? 11 : 23;
  const V = GEAR.map((_, i) => ({ on:false, g:i ? 0 : 1, r:0, w:0, c:0, sp:Object.assign(new MX.Spring(0, 1.5, .42), {}), ph:i * 1.9, sag:0, base:[X0, pos[i][1] + (small ? 26 : 34) * (i === 2 ? -1 : i ? .2 : 1)] })); let act = 0;
  const seg = (P, w0, w1, col, dep) => { g.lineCap = 'round'; for (let i = 1; i < P.length; i++){ const k = i / P.length; g.strokeStyle = typeof col === 'function' ? col(P[i], k) : col; g.lineWidth = lerp(w0, w1, k); g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke(); } };
  const words = () => { const n = V.filter(v => v.done).length, b = V.findIndex(v => v.on && !v.done); btn.forEach((e, i) => { $(e, '.off').textContent = V[i].on && !V[i].done ? 'つないでいます' : 'つなぐ'; e.setAttribute('aria-label', `${GEAR[i][0]}、${GEAR[i][1]}。` + (V[i].done ? `${GEAR[i][2]}${GEAR[i][3]}、${GEAR[i][4]}。つなぐ` : V[i].on ? 'つないでいます' : 'つなぐ')); }); if (b >= 0){ ttl.innerHTML = `${GEAR[b][0]}を<br>つないで<br>います`; txt.textContent = 'ひげが柱に巻き付いたら、記録が届きます。'; return; } ttl.innerHTML = n === 0 ? 'まだ、何も<br>つながって<br>いません' : n === 3 ? '3つとも<br>つながり<br>ました' : `${n}つ<br>つながり<br>ました`; txt.textContent = n === 0 ? '使う機器を選ぶと、記録がここへ集まります。' : n === 3 ? '測ると、ひとりでにここへ届きます。' : 'ほかの機器も、選ぶだけでつながります。'; };
  const next = () => { if (V[act].on){ const j = V.findIndex(v => !v.on); if (j >= 0) act = j; } };
  function toggle(i){
    const v = V[i], q = (k) => k + i; v.on = !v.on; if (!v.on) v.done = false; btn[i].setAttribute('aria-pressed', v.on); words();
    if (v.on){ act = i; const r0 = v.r, w0 = v.w, c0 = v.c; 
      S.go(q('r'), 620, (k) => { v.r = lerp(r0, 1, k); }, { ease:ease.inOutCubic, done(){ S.go(q('w'), 620, (k) => { v.w = lerp(w0, 1, k); }, { ease:ease.inOutSine, done(){ v.done = true; words(); S.say(`${GEAR[i][0]}がつながりました。${GEAR[i][2]}${GEAR[i][3]}`); next(); v.sp.to = 1; btn[i].dataset.on = 1; S.go(q('c'), 1150, (k) => { v.c = lerp(c0, 1, k); }, { ease:ease.inOutSine }); } }); } }); }
    else { const r0 = v.r, w0 = v.w, c0 = v.c; S.say(`${GEAR[i][0]}を外しました。`); delete btn[i].dataset.on; v.sp.to = 0; S.stop(q('r')); S.stop(q('w')); act = i; S.go(q('c'), 520, (k) => { v.c = c0 * (1 - k); }, { done(){ S.go(q('w'), 380, (k) => { v.w = w0 * (1 - k); }, { done(){ S.go(q('r'), 600, (k) => { v.r = r0 * (1 - k); }); } }); } }); }
    S.kick(); }
  btn.forEach((b, i) => { b.onclick = () => toggle(i); const near = () => { if (!V[i].on) act = i; }; b.addEventListener('pointerenter', near); b.addEventListener('focus', near); });
  const pull = (i) => Math.max(-.12, V[i].sp.x) * PULL;   // 外した時の行き過ぎで、右のふちに当たらないように
  const peg = (i) => [pos[i][0] - pull(i) - pw * 1.2, pos[i][1]];
  const R0 = small ? clamp((pos[0][0] - X0 - 24) * .72, 24, 44) : 150;
  function tip(v, i, lag){ const p = v.ph - lag, G = v.g, c = [v.base[0] + R0 * .78 * G, v.base[1] - (small ? 6 : 8)]; return [c[0] + Math.cos(p) * R0 * .42 * G + 9 * (1 - G), c[1] + Math.sin(p) * R0 * .66 * G]; }
  function curve(i){   // ひげの中心線。さがす間は、先が輪をえがき、根元寄りほど遅れて曲がる
    const v = V[i], A = v.base, T0 = tip(v, i, 0), p = peg(i), T = [lerp(T0[0], p[0] - pw * .5, v.r), lerp(T0[1], p[1] + (small ? 9 : 13), v.r)], m = tip(v, i, .9), d = T[0] - A[0], C1 = [lerp(A[0] + (m[0] - A[0]) * .35, A[0] + d * .3, v.r), lerp(A[1] - R0 * .2 * v.g, A[1] - 12 * (1 - v.c), v.r)], C2 = [lerp(m[0], A[0] + d * .7, v.r), lerp(m[1], T[1] + 26 * (1 - v.c), v.r)], P = [], n = 220, r = CR * v.c, M = .5;
    for (let j = 0; j <= n; j++){ const s = j / n, a = (1 - s) ** 3, b = 3 * s * (1 - s) ** 2, c = 3 * s * s * (1 - s), e = s ** 3; let x = a * A[0] + b * C1[0] + c * C2[0] + e * T[0], y = a * A[1] + b * C1[1] + c * C2[1] + e * T[1], z = 1;
      if (r > .05){ const lv = L2(A, T), nx = -lv[1], ny = lv[0], q = Math.min(s, 1 - s) * 2, th = TAU * TN * q, env = clamp(Math.min(s, 1 - s) * 14) * (1 - .8 * Math.exp(-(((s - M) * 11) ** 2))), sg = s < M ? 1 : -1; x += nx * Math.sin(th) * r * env * sg + lv[0] * (1 - Math.cos(th)) * r * .42 * env * -sg * .9; y += ny * Math.sin(th) * r * env * sg; z = Math.cos(th) * v.c + (1 - v.c); }
      P.push([x, y, z]); }
    return P; }
  const L2 = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1; return [x / d, y / d]; };
  const pegs = (i) => { const [x, y] = peg(i), h = pos[i][2] * .84; return [x - pw / 2, y - h / 2, pw, h]; };
  function wrap(i, front){ const v = V[i]; if (v.w <= 0) return; const [x, y] = peg(i), n = 3.5, st = small ? 5.5 : 8, tot = Math.floor(n * 40 * v.w); g.lineCap = 'round'; for (let j = 1; j <= tot; j++){ const f = (q) => { const a = Math.PI + q / 40 * TAU; return [x + Math.cos(a) * pw * .74, y + (small ? 9 : 13) - q / 40 * st + Math.sin(a) * pw * .2, Math.sin(a)]; }, a = f(j - 1), b = f(j); if ((b[2] >= 0) !== front) continue; g.strokeStyle = front ? LIT : INK; g.lineWidth = small ? 3 : 5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }
  const stem = layer(W, H, (q) => { q.strokeStyle = INK; q.lineCap = 'round'; q.lineWidth = small ? 6 : 11; q.beginPath(); const top = small ? pos[0][1] - 44 : -10; q.moveTo(X0 + (small ? 0 : -6), H + 10); q.bezierCurveTo(X0 + (small ? 4 : 22), H * .7, X0 - (small ? 5 : 20), H * .45, X0, top); q.stroke();
    const leafy = (x, y, s, a) => { q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s); q.fillStyle = INK; q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(8, -20, 26, -40, 20, -62); q.bezierCurveTo(44, -58, 52, -34, 50, -20); q.bezierCurveTo(74, -26, 92, -12, 102, 4); q.bezierCurveTo(84, 14, 66, 22, 50, 16); q.bezierCurveTo(48, 34, 34, 50, 14, 50); q.bezierCurveTo(20, 30, 6, 16, 0, 0); q.fill(); q.strokeStyle = '#fbf1b8'; q.lineWidth = 2; q.beginPath(); q.moveTo(2, 0); q.quadraticCurveTo(50, -6, 90, 3); q.moveTo(24, -3); q.quadraticCurveTo(28, -30, 24, -50); q.moveTo(24, 0); q.quadraticCurveTo(32, 20, 22, 40); q.stroke(); q.restore(); };
    if (small){ leafy(X0, top + 4, .34, -2.2); leafy(X0 + 1, H - 34, .34, 2.5); } else { leafy(X0 + 3, H * .86, .78, 2.75); leafy(X0 - 2, H * .18, .7, -2.7); leafy(X0 + 4, H * .965, .5, -.35); } });
  S.sim = (dt) => { let mv = false; V.forEach((v, i) => { v.ph += dt * TAU / 4.2 * (1 - v.r); v.g = MX.damp(v.g, v.on || v.r > .01 || i === act ? 1 : .0, 3.2, dt); v.sp.step(dt); if (Math.abs(v.sp.v) + Math.abs(v.sp.x - v.sp.to) > .004) mv = true; }); return mv; };
  const trail = [];
  S.draw = () => { g.clearRect(0, 0, W, H);
    // さがしている先の通り道
    const a = V[act]; if (!a.on && a.r < .02 && a.g > .6){ g.fillStyle = 'rgba(42,44,120,.38)'; for (let j = 1; j < 26; j++){ const p = tip(a, act, j * .19); g.globalAlpha = (1 - j / 26); g.beginPath(); g.arc(p[0], p[1], small ? 1.4 : 2.4, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    V.forEach((v, i) => { li[i].style.transform = `translateX(${-pull(i)}px)`; });
    V.forEach((v, i) => { wrap(i, false); const [x, y, w, h] = pegs(i); g.fillStyle = v.w > .9 ? '#d63d24' : '#f0573d'; g.beginPath(); g.roundRect(x, y, w, h, w / 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + w * .24, y + w * .6, w * .15, h - w * 1.2); wrap(i, true); });
    g.drawImage(stem, 0, 0, W, H);
    V.forEach((v, i) => { if (v.g < .03){ g.strokeStyle = INK; g.lineWidth = small ? 3 : 5; g.beginPath(); for (let j = 0; j < 40; j++){ const q = j / 39, an = q * 9, r = (small ? 7 : 13) * (1 - q * .8); g.lineTo(v.base[0] + (small ? 8 : 15) - Math.cos(an) * r, v.base[1] + Math.sin(an) * r); } g.stroke(); return; }
      const P = curve(i), w0 = small ? 4 : 8, w1 = small ? 2.6 : 5; if (v.c > .02){ const back = P.map(p => p[2] < .05), run = (b) => { g.lineCap = 'round'; for (let j = 1; j < P.length; j++) if (back[j] === b){ g.strokeStyle = b ? INK : mix('#2a2c78', '#8c93f2', clamp(.25 + P[j][2]) * v.c); g.lineWidth = lerp(w0, w1, j / P.length) * (b ? .9 : 1.05); g.beginPath(); g.moveTo(P[j - 1][0], P[j - 1][1]); g.lineTo(P[j][0], P[j][1]); g.stroke(); } }; run(true); run(false); } else seg(P, w0, w1, INK);
      if (v.r < .5 && v.w === 0){ const e = P[P.length - 1], d = L2(P[P.length - 9], e), rr = small ? 5 : 9, a0 = Math.atan2(d[1], d[0]); g.strokeStyle = INK; g.lineWidth = w1; g.beginPath(); for (let j = 0; j <= 20; j++){ const q = j / 20, an = a0 - Math.PI / 2 + q * 4.2 * (1 - v.r * 2), r = rr * (1 - q * .35); g.lineTo(e[0] - Math.cos(a0 - Math.PI / 2) * rr + Math.cos(an) * r, e[1] - Math.sin(a0 - Math.PI / 2) * rr + Math.sin(an) * r); } g.stroke(); } }); };
  words(); S.reset = () => { V.forEach((v, i) => { if (v.on) toggle(i); }); act = 0; };
  S.auto = [[2.6, () => S.tap(btn[0], () => toggle(0))], [7.6, () => S.tap(btn[2], () => toggle(2))], [14.2, () => S.tap(btn[0], () => toggle(0))], [15.4, () => S.tap(btn[2], () => toggle(2))], [16.6, () => { act = 0; }]]; S.period = 17.5;
}); }
IT.vine = { name:'ひげが支えをさがす空の画面', en:'Searching tendril empty state', wide:true, h:430, init:vine, tags:['空の状態', '接続', 'はじめの案内', '巻きひげ'],
  desc:'まだ何もない画面で、つるのひげが輪をえがいて支えをさがしています。機器を選ぶと、ひげが朱の柱へとどいて巻き付き、中ほどが左右で逆巻きの2つのばねになって、カードを手もとへ引き寄せます。もとはキュウリなどの巻きひげです。「待っている・つながる・手もとに来た」が1本の線で続くので、空の状態から最初の1つを足す場面、機器やサービスの接続に合います。',
  recipe:[['さがす', '先が4.2秒で1周。根元は先より遅れて曲がり、通り道を点で残す'], ['とどく', '0.62秒'], ['巻く', '0.62秒で柱に3周半。ここで初めて「つながりました」と出す'], ['縮む', '1.15秒。4.5巻き（せまい画面は2巻き）ずつの、逆向きの2つのばねになる'], ['カード', 'ばね（1秒に1.5回・減衰0.42）で104px（せまい画面は14px）近づく。少し行き過ぎて戻る'], ['色', 'レモン #fbf1b8・藍 #2a2c78・朱 #f0573d']],
  reduce:'ひげは動かず、外れた形か、つながった形にすぐ替わります。',
  prompt:'からだの記録アプリの、まだ機器が1つもつながっていない画面を作ってください。地はレモン色 #fbf1b8、線と文字は藍 #2a2c78、強い色は朱 #f0573d だけ。左に太いゴシック38pxで「まだ、何もつながっていません」、中央に藍のつるの茎（太さ11px、葉を3枚）、右に体重計・血圧計・歩数計の3枚のカード（292×100px）を縦に並べ、それぞれの左に朱の丸い柱を立てます。カード全体を aria-pressed 付きのボタンにします。何もつないでいない間、茎から出た1本のひげの先が、4.2秒で1周の楕円をえがいて支えをさがします。根元に近い所は先より少し遅れて曲がり、先は小さく巻き、通った道に薄い点を残します。まだ使わないひげは、茎に小さなうずで付けておきます。カードを選んだら：①0.62秒でひげの先が柱へとどく ②0.62秒で柱に3周半巻き付く（柱の後ろへ回る線は隠す）。この間の見出しは「体重計をつないでいます」。③巻き終わったら「1つつながりました」に替え、カードを藍に塗って数値（62.4kg）を出し、1.15秒かけて、ひげの中ほどを4.5巻きずつの2つのばねにします。両端が留まっているので、まん中を境に巻く向きを逆にします。同時に、カードと柱をばね（1秒1.5回、減衰0.42）で約100px引き寄せます。手前の線は明るい藍、奥の線は濃い藍で描き分けます。もう一度押すと、逆の順でほどけて外れます。幅が狭い時は、文を上、つるを左端、カードを右に置いてください。',
  code:`// 両端が留まったまま巻く：まん中 s = .5 を境に、巻く向きを逆にする
for (let j = 0; j <= 220; j++){
  const s = j / 220, half = Math.min(s, 1 - s) * 2;
  const th  = 2 * Math.PI * turns * half;                 // 端から数えた回転
  const dir = s < .5 ? 1 : -1;
  const env = Math.min(1, Math.min(s, 1 - s) * 14)        // 端は細く
            * (1 - .8 * Math.exp(-(((s - .5) * 11) ** 2))); // 逆になる所は、まっすぐ
  const p = bezier(s);
  p.x += n.x * Math.sin(th) * r * env * dir;
  p.y += n.y * Math.sin(th) * r * env * dir;
  p.front = Math.cos(th) > 0;                             // 手前と奥で色を変える
}` };
NOTE.vine = { source:[['巻きひげが巻くしくみ（両端が留まり、まん中で向きが逆になる）', 'https://softmath.seas.harvard.edu/publication/how-the-cucumber-tendril-coils-and-overwinds/']], checked:CK, verify:'さがす・巻く・逆向きの2つのばねになる、という順番を借りました。本物はもっとずっとゆっくりで、カードではなく茎のほうが支えへ引き寄せられます。秒数・巻き数・力の大きさは、見本のために決めた値です。機器と数値は架空です。' };

/* ================= 3. 雪の結晶 → 接続コードの見比べ =================
   1文字 = 結晶が通りぬける空気の1つ分。6本の枝は同じ空気の中にいるので、同時に同じ形へ育つ。左半分は機械のコード、右半分は入力したコード */
const FCH = 'ACDEFGHJKLMNPQRTUVWXY2346789';
const FLAKE = `
<div class="lens"><canvas aria-hidden="true"></canvas><span class="la">中継機</span><span class="lb">入力</span></div>
<div class="side">
  <p class="ttl">2台をつなぐ</p>
  <p class="k">中継機の画面に出ているコード</p>
  <p class="code"></p>
  <label class="k" for="ID">同じコードを入れてください</label>
  <input id="ID" type="text" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-describedby="IDm">
  <div class="cells" aria-hidden="true">${'<i></i>'.repeat(8)}</div>
  <p class="msg" id="IDm"></p>
  <div class="row"><button type="button" class="go">つなぐ</button><button type="button" class="new">コードを出し直す</button></div>
</div>`;
let fid = 0;
function flake(el){ const id = 'mx-c-ui-f' + (++fid); return app(el, 'flake', '接続コードを確かめる画面', '入力欄に8文字を入れると、右半分の結晶が育ちます。', FLAKE.replace(/ID/g, id), (S) => {
  const box = $(S.box, '.lens'), cv = $(box, 'canvas'), W = Math.min(box.clientWidth, box.clientHeight), g = canvas(cv, W, W), dp = DPR(), Rd = W / 2 - 3, R = Rd * .9, inp = $(S.box, 'input'), msg = $(S.box, '.msg'), cells = $$(S.box, '.cells i'), go = $(S.box, '.go'), codeP = $(S.box, '.code'), la = $(S.box, '.la'), lb = $(S.box, '.lb'); S.size(box);
  const CODES = ['K7QM2XFD', 'H4RWC9TE', 'P2GX6NJV']; let ci = 0, code = CODES[0], val = '', miss = '', bad = -1, linked = false;
  const st = { A:Array(8).fill(1), B:Array(8).fill(0), one:0, rot:0, red:0 }, show = Array(8).fill('');   // show：右半分にいま育っている文字
  const rk = (k) => .15 + .098 * k, hex = (q, x, y, r, a = 0) => { q.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); for (let i = 1; i < 7; i++) q.lineTo(x + Math.cos(a + i * TAU / 6) * r, y + Math.sin(a + i * TAU / 6) * r); };
  // 1文字分の形。枝は上（−y）へ伸びる。28字を、横の枝 7種 × 付け方 4種 で、1字ずつちがう組にする
  // ty：0 まっすぐ・1 先に板・2 羽・3 広い板・4 輪・5 二また・6 かぎ／tr：0 外へ長く・1 外へ短く・2 長くて、軸に六角の板・3 内へ向ける
  function part(q, c, k, u, pass){
    const n = FCH.indexOf(c); if (!c || n < 0 || u <= 0) return; const ty = n % 7, tr = n / 7 | 0, m = [1, .52, 1, .74][tr], r0 = rk(k), s = 60 * RAD, full = Math.min(.8 * r0, .98 - .8 * r0, .2), ln = full * m, w = lerp(.034, .024, k / 7), a = ease.outCubic(clamp(u * 1.7)), b = ease.outCubic(clamp(u * 1.7 - .7));
    const line = (x0, y0, x1, y1, w) => { q.lineWidth = Math.max(.6 / R, pass === 0 ? w + 5 / R : pass === 1 ? w + 1.2 / R : w * .3); q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); }, plate = (x, y, r, a = 0) => { if (r < .004) return; q.beginPath(); hex(q, x, y, r + (pass === 0 ? 2.2 / R : 0), a); if (pass === 2){ q.lineWidth = 1.1 / R; q.stroke(); q.beginPath(); hex(q, x, y, r * .5, a); q.stroke(); } else q.fill(); };
    line(0, -r0 + .004, 0, -r0 - .1 * a, w); if (!b) return;
    q.save(); if (tr === 3 && ty !== 4){ q.translate(0, -2 * r0 - .078); q.scale(1, -1); }   // 内へ向ける：枝の付け根を外がわに置き、上下を返す
    for (const d of [-1, 1]){ const P = (t, g = s) => [d * Math.sin(g) * ln * t, -r0 - Math.cos(g) * ln * t], [ex, ey] = P(b);
      if (ty === 3){ const h = tr === 2 ? .42 : 0; if (h) line(0, -r0, ex, ey, w); q.beginPath(); q.moveTo(ex * h, -r0 + w + (ey + r0) * h); q.lineTo(ex, ey + w); q.lineTo(ex * .86, ey - ln * .34 * b); q.lineTo(ex * h, -r0 - ln * (.5 + .34 * h) * b); q.closePath(); if (pass === 0){ q.lineWidth = 4.4 / R; q.stroke(); } else if (pass === 1) q.fill(); else { q.lineWidth = 1.1 / R; q.stroke(); } continue; }
      if (ty === 4){ line(0, -r0, d * r0 * .5 * b, -r0 + r0 * .134 * b, .032); if (tr === 0 || tr === 2) line(d * r0 * .27, -r0 + r0 * .07, d * r0 * .27 + d * .045 * b, -r0 + r0 * .07 - .09 * b, .032); if (tr === 3) line(0, -r0 - .056, d * (r0 + .056) * .3 * b, -r0 - .056 + (r0 + .056) * .08 * b, .03); continue; }
      if (ty === 5){ const [mx, my] = P(.5 * Math.min(1, b * 2)); line(0, -r0, mx, my, w); if (b > .5){ const v = Math.max(ln * .62, full * .5) * (b * 2 - 1); line(mx, my, mx, my - v, w * .8); line(mx, my, mx + d * v, my + v * .12, w * .8); } continue; }
      line(0, -r0, ex, ey, w * (ty === 0 ? 1.15 : .95));
      if (ty === 1) plate(ex, ey, Math.max(.03, full * .27) * b, 30 * RAD);
      if (ty === 2) for (const t of [.42, .74]) if (b > t){ const v = full * .42 * (1 - t * .4) * clamp((b - t) * 4), [x, y] = P(t); line(x, y, x, y - v, w * .62); line(x, y, x + d * Math.sin(2 * s) * v, y - Math.cos(2 * s) * v, w * .62); }
      if (ty === 6 && b > .4){ const v = Math.max(.05, full * .5) * (b - .4) / .6; line(ex - d * .008, ey, ex + d * v * .1, ey + v, w * 1.1); } }
    q.restore(); if (tr === 2) plate(0, -r0 - .074, .05 * b); }
  const N = Math.ceil(R * dp), offs = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = N * 1.3; c.height = N * 1.1; return c; }), keys = ['', ''];   // 枝1本の絵。育っていない間は描き直さない
  function crystal(cs, us, from, half, turn, al){   // half：-1 左だけ・1 右だけ・0 全部
    const id = half > 0 ? 1 : 0, off = offs[id], key = cs + '|' + us.map(x => x.toFixed(3)) + from + (from >= 0 ? st.red.toFixed(2) : ''); const q = off.getContext('2d'), cool = [['#eef8ff', '#5d87a6', '#d9eefb'], ['#ffd9bf', '#b2491c', '#ffc39c']];
    if (key !== keys[id]){ keys[id] = key; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, off.width, off.height); q.setTransform(N, 0, 0, N, off.width / 2, N * 1.05); q.lineCap = 'butt'; q.lineJoin = 'round';
    for (let pass = 0; pass < 3; pass++){ const c0 = cool[0][pass]; q.strokeStyle = q.fillStyle = c0; q.lineWidth = pass === 0 ? .05 + 4 / R : pass === 1 ? .05 : .01; q.beginPath(); q.moveTo(0, 0); q.lineTo(0, -rk(0) - .004); q.stroke(); for (let k = 0; k < 8; k++){ const h = from >= 0 && cs[k] !== code[k] ? 1 : 0; q.strokeStyle = q.fillStyle = h ? mixA(cool[0][pass], cool[1][pass], st.red) : c0; if (pass === 1) q.globalAlpha = .96; part(q, cs[k], k, us[k], pass); q.globalAlpha = 1; } } }
    g.save(); g.globalAlpha = al; g.translate(W / 2, W / 2); if (half){ g.beginPath(); g.rect(half < 0 ? -W : 0, -W, W, W * 2); g.clip(); } g.rotate(turn);
    for (let i = 0; i < 6; i++){ g.save(); g.rotate(i * TAU / 6); g.drawImage(off, -off.width / 2 / dp, -N * 1.05 / dp, off.width / dp, off.height / dp); g.restore(); }
    // まん中の六角の板
    const r = R * .15; for (const [f, c] of [[1.12, '#eef8ff'], [1, '#6d97b4'], [.62, '#a9cbe0'], [.52, '#5d87a6']]){ g.fillStyle = c; g.beginPath(); hex(g, 0, 0, r * f, Math.PI / 6); g.fill(); } g.restore(); }
  const mixA = (a, b, t) => t <= 0 ? a : t >= 1 ? b : mix(a, b, t);
  const field = layer(W, W, (q) => { q.beginPath(); q.arc(W / 2, W / 2, Rd, 0, TAU); q.clip(); const G = q.createRadialGradient(W * .42, W * .36, W * .05, W / 2, W / 2, Rd); G.addColorStop(0, '#2d4a62'); G.addColorStop(.6, '#1a3044'); G.addColorStop(1, '#0c1824'); q.fillStyle = G; q.fillRect(0, 0, W, W); const r = rng(4); for (let i = 0; i < 46; i++){ const x = r() * W, y = r() * W, a = 1 + r() ** 3 * 13; q.fillStyle = `rgba(190,220,240,${.03 + r() * .06})`; q.beginPath(); q.arc(x, y, a, 0, TAU); q.fill(); } });
  const fmt = (s) => s.slice(0, 4) + (s.length > 4 ? ' ' + s.slice(4) : '');
  function set(v){ v = v.normalize('NFKC').toUpperCase().replace(/[\s-]/g, ''); const no = [...new Set(v)].filter(c => !FCH.includes(c)).join('・'); v = [...v].filter(c => FCH.includes(c)).join('').slice(0, 8);   // 使わない文字は、入れずに知らせる
    const old = val; val = v; if (inp.value !== fmt(v)) inp.value = fmt(v); linked = false;
    for (let k = 0; k < 8; k++){ const c = v[k] || '', q = 'b' + k; if (c === show[k] && c) continue; if (c){ show[k] = c; st.B[k] = 0; S.go(q, 620, (e, u) => { st.B[k] = u; }, { ease:ease.linear }); } else if (show[k]){ const b = st.B[k]; S.go(q, 200, (e, u) => { st.B[k] = b * (1 - u); }, { ease:ease.linear, done(){ show[k] = ''; } }); } }
    const b0 = bad; bad = -1; for (let k = 0; k < v.length; k++) if (v[k] !== code[k]){ bad = k; break; }
    if (bad >= 0) S.go('red', b0 >= 0 ? 1 : 420, (k) => { st.red = Math.max(st.red, k); }, { delay:b0 >= 0 ? 0 : 160 }); else { const r = st.red; S.go('red', 200, (k) => { st.red = r * (1 - k); }); }
    const ok = v === code; if (ok) S.go('one', 700, (k) => { st.one = k; }, { delay:620 }); else { const o = st.one; S.go('one', 200, (k) => { st.one = o * (1 - k); }); }
    miss = no; face(); if (v !== old || no) S.say(msg.textContent); S.kick(); }
  function face(){ const n = val.length, ok = val === code; cells.forEach((e, k) => { e.dataset.s = k >= n ? '' : val[k] === code[k] ? 'ok' : 'ng'; e.textContent = k >= n ? '' : val[k] === code[k] ? '○' : '×'; });
    msg.dataset.s = bad >= 0 ? 'ng' : ok ? 'ok' : ''; if (miss) msg.dataset.s = 'ng'; msg.textContent = miss ? `「${miss}」は、このコードには使わない文字です。${/[BIOSZ015]/.test(miss) ? '似た文字と見くらべてください。' : ''}` : linked ? 'つながりました。' : bad >= 0 ? `${[...val].map((c, k) => c !== code[k] ? k + 1 : 0).filter(Boolean).join('・')}文字目がちがいます。だいだい色の枝が、左とそろいません。` : ok ? '8文字とも同じです。1つの結晶になりました。' : n ? `${n}文字目まで合っています。` : '1文字ごとに、右半分の枝が育ちます。';
    inp.setAttribute('aria-invalid', bad >= 0 || !!miss); go.setAttribute('aria-disabled', !ok); go.textContent = linked ? 'つながりました' : 'つなぐ'; la.style.opacity = lb.style.opacity = ok ? 0 : 1; }
  function fresh(){ ci = (ci + 1) % CODES.length; S.go('mA', 380, (k) => { st.A.fill(1 - k); }, { done(){ code = CODES[ci]; codeP.textContent = fmt(code); set(''); for (let k = 0; k < 8; k++) S.go('a' + k, 420, (e, u) => { st.A[k] = u; }, { delay:k * 130, ease:ease.linear }); S.say('新しいコードは ' + [...code].join(' ') + ' です。'); } }); S.kick(); }
  inp.oninput = (e) => { if (!e.isComposing) set(inp.value); }; inp.addEventListener('compositionend', () => set(inp.value)); $(S.box, '.new').onclick = fresh;
  go.onclick = () => { if (val !== code){ S.say(msg.textContent); inp.focus(); return; } linked = true; face(); S.say('つながりました。'); S.go('rot', 1400, (k) => { st.rot = k * TAU / 6; }, { ease:ease.inOutCubic, done(){ st.rot = 0; } }); S.kick(); };
  S.draw = () => { g.clearRect(0, 0, W, W); g.drawImage(field, 0, 0, W, W); const whole = st.one >= 1;
    if (whole) crystal(code, st.A, -1, 0, st.rot, 1); else { crystal(code, st.A, -1, -1, 0, 1); crystal(show, st.B, bad, 1, 0, 1); }
    const a = 1 - st.one; if (a > 0){ g.strokeStyle = `rgba(255,255,255,${.75 * a})`; g.lineWidth = 1.2; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(W / 2, W / 2 - Rd); g.lineTo(W / 2, W / 2 + Rd); g.stroke(); g.setLineDash([]); }
    if (st.red > .02) for (let k = 0; k < val.length; k++) if (val[k] !== code[k]){ g.strokeStyle = `rgba(255,150,90,${st.red})`; g.lineWidth = 2; g.beginPath(); g.arc(W / 2, W / 2, R * (rk(k) + .02), 0, TAU); g.stroke(); }
    if (st.one > 0 && st.one < 1){ g.strokeStyle = `rgba(238,248,255,${1 - st.one})`; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, W / 2, R * (.2 + st.one * .85), 0, TAU); g.stroke(); }
    g.strokeStyle = '#13202d'; g.lineWidth = 5; g.beginPath(); g.arc(W / 2, W / 2, Rd - .5, 0, TAU); g.stroke(); };
  codeP.textContent = fmt(code); face();
  const ty = (s) => () => set(s), W1 = 'K7QN2X'; S.reset = () => { set(''); };
  S.auto = [...[1, 2, 3, 4, 5, 6].map((n, i) => [.8 + i * .5, ty(W1.slice(0, n))]), [6.2, ty('K7QN2')], [6.4, ty('K7QN')], [6.6, ty('K7Q')], ...[4, 5, 6, 7, 8].map((n, i) => [7.2 + i * .5, ty(code.slice(0, n))]), [11, () => S.tap(go, () => go.onclick())], [15, () => set('')]]; S.period = 16; if (S.rm) set('K7QN2X');
}); }
IT.flake = { name:'雪の結晶で見比べる接続コード', en:'Snow crystal code check', wide:true, h:430, init:flake, tags:['入力', '見比べ', '接続コード', '雪の結晶'],
  desc:'円い窓の左半分は中継機のコード、右半分は入力したコードから育つ雪の結晶です。1文字入れるたびに、枝が1段ずつ同時に伸びます。文字がちがうと、その段だけ形が左とそろわず、だいだい色になります。雪の結晶の6本の枝は、同じ空気の中を通るので、同時に同じ形へ育ちます。長い文字列を「形」で見比べさせたい、機器の接続や受付番号の確認に合います。',
  recipe:[['1文字', '枝の1段（内から外へ8段）。0.62秒で、先に軸、あとから横の枝が育つ'], ['形の決め方', '28種の文字を、横の枝7種（まっすぐ・先に板・羽・広い板・輪・二また・かぎ）× 付け方4種（外へ長く・外へ短く・長くて軸に六角の板・内向き）で、1字ずつちがう形にする'], ['使わない文字', '似た文字とまちがえやすい B・I・O・S・Z・0・1・5。打っても入れず、「使わない文字です」と出す'], ['ちがう文字', '0.42秒でだいだい #b2491c に変わり、細い輪で段を示す。欄の下にも ○ と ×、文でも「4文字目」と出す'], ['8文字そろう', '0.62秒待って、まん中の点線が消え、輪が1回広がる'], ['つなぐ', '1.4秒で60度回る。六角形なので、止まると元と同じ絵']],
  reduce:'育つところを見せず、入れた文字の分の形がすぐ出ます。',
  prompt:'2台の機器をつなぐ時の、コード確認の画面を作ってください。地は青みの灰 #d9e2e7、文字は紺 #13202d、まちがいだけ、だいだい。左に直径370pxの円い顕微鏡の窓（中は濃紺 #1a3044 から黒に近い紺）、右に「中継機の画面に出ているコード」K7QM 2XFD（等幅34px）、その下に本物の入力欄（label 付き）、○×の印、文、「つなぐ」ボタン、「コードを出し直す」を置きます。窓の中は雪の結晶で、まん中の縦の点線から左半分が機械のコード、右半分が入力です。結晶は6回対称で、枝1本を描いて60度ずつ回して写します。枝は8段に分け、1文字が内側から1段を受け持ちます。使う文字は ACDEFGHJKLMNPQRTUVWXY2346789 の28字だけです。文字の番号 n から、横の枝の形を n÷7 の余りで選び（0 まっすぐ、1 先に六角の板、2 小枝の付いた羽、3 広い板、4 となりの枝とつながる輪、5 二また、6 先が内側へ曲がったかぎ）、付け方を n÷7 の商で選びます（0 外へ長く、1 長さ52％、2 長くて、軸に六角の板、3 上下を返して内へ向ける・長さ74％。輪の時は二重の輪）。これで28字が全部ちがう形になります。横の枝は60度の向きに出し、となりの枝にぶつからない長さまでにします。使わない文字（B I O S Z 0 1 5）を打ったら、欄には入れず、「「0」は、このコードには使わない文字です。」と出します。氷らしく見せるため、同じ線を「太い白 #eef8ff → 少し細い青灰 #5d87a6 → 細い白」の3回重ねます。1文字入れると0.62秒で、先に軸、少し遅れて横の枝が育ちます。ちがう文字の段は、だいだい（線 #ffd9bf・面 #b2491c）にし、その段の半径に細い輪を出し、「4文字目がちがいます」と文でも知らせ、読み上げにも伝えます（aria-invalid、aria-live）。8文字がそろったら点線を消して1つの結晶にし、「つなぐ」を押せるようにします。押すと1.4秒で60度だけ回って止まります。パスワードには使わず、画面に見えてよいコードだけに使ってください。',
  code:`// 枝1本だけを描き、60度ずつ回して6本にする（6本は必ず同時に、同じ形になる）
function crystal(chars, grow, clipSide){
  drawArm(arm, chars, grow);                      // 1文字 = 内側から1段
  g.save(); g.translate(cx, cy);
  g.beginPath(); g.rect(clipSide < 0 ? -W : 0, -W, W, 2 * W); g.clip();
  for (let i = 0; i < 6; i++){ g.rotate(Math.PI / 3); g.drawImage(arm, -aw / 2, -ah); }
  g.restore();
}
crystal(code,  full,  -1);    // 左半分：機械のコード
crystal(typed, grown, +1);    // 右半分：入力した文字
// 氷の線は、同じ形を3回：太い白 → 細めの青灰 → 細い白` };
NOTE.flake = { source:[['雪の結晶の育ち方（6本が同じ条件を通る）', 'https://physicstoday.aip.org/quick-study/snow-and-ice-crystals']], checked:CK, verify:'6本が同じ空気を通って同じ形に育つ、という考え方を借りました。文字と形の対応・秒数は、見本のために決めた物で、本物の温度や湿り気との関係ではありません。暗号の強さを確かめる物でもありません。' };

/* ================= 4. ヤスデの足の波 → 送信の進み具合 =================
   足先は、着いている間だけ箱と同じ速さで動き（すべらない）、戻る間は下がって速く引き返す。となりの足は少しずつ遅れて動くので、波が走って見える。
   箱の長さ = 容量、箱の位置 = 送れた量、波の山の数 = 速さ（山1つで毎秒5MB）。切れたら山は0になり、足をたたんで箱を下ろす */
const FILES = [['海_朝_01', 24], ['海_朝_02', 16], ['市場_手もと', 31], ['市場_音', 14], ['船_引き', 27], ['夕景_長回し', 36]], LINE = [['速い', 20], ['おそい', 5], ['切れた', 0]];
const LEGS = `
<div class="top"><p class="ttl"></p><p class="pc"><b>0</b><span>%</span></p><p class="st"></p></div>
<div class="road" role="progressbar" aria-label="編集室への送信" aria-valuemin="0" aria-valuemax="100"><canvas aria-hidden="true"></canvas><p class="ga"><span>この端末</span><b></b></p><p class="gb"><span>編集室</span><b></b></p><p class="wv"><b></b><span>山1つ＝毎秒5MB</span></p></div>
<ol class="list" aria-label="送る動画">${FILES.map((f, i) => `<li><i>${i + 1}</i><b>${f[0]}</b><span>${f[1]}MB</span></li>`).join('')}</ol>
<div class="ctl"><button type="button" class="go"></button><div class="line" role="radiogroup" aria-label="回線のようす（見本用）"><span>回線</span>${LINE.map(l => `<button type="button" role="radio">${l[0]}</button>`).join('')}</div></div>`;
function legs(el){ return app(el, 'legs', '動画を編集室へ送る画面', '一時停止のボタンと、矢印キーで変えられる回線の切り替えがあります。', LEGS, (S) => {
  const road = $(S.box, '.road'), cv = $(road, 'canvas'), W = road.clientWidth, H = road.clientHeight, g = canvas(cv, W, H), small = W < 500, go = $(S.box, '.go'), ttl = $(S.box, '.ttl'), pc = $(S.box, '.pc b'), stx = $(S.box, '.st'), ga = $(S.box, '.ga b'), gb = $(S.box, '.gb b'), wv = $(S.box, '.wv b'), rowsL = $$(S.box, '.list li'); S.size(road);
  const INK = '#1f3a4d', RED = '#dc3d20', PINK = '#f7d8cd', GW = small ? 14 : 118, X0 = GW, X1 = W - GW, SP = small ? 14.5 : 23, NL = Math.floor((X1 - X0 - 6) / SP), BH = small ? clamp(H - 122, 56, 92) : 92, YB = H - (small ? 44 : 46), LG = small ? 58 : 72, YT = YB - LG, STR = small ? 24 : 40, K = small ? 5 : 8, UNIT = 5;
  const tot = FILES.reduce((a, f) => a + f[1], 0), len = FILES.map(f => f[1] * K), pos = []; { let x = 0; FILES.forEach((f, i) => { pos.push(x); x += len[i]; }); } const TRAIN = tot * K, LEAD = (small ? 60 : 96);   // 箱は、すき間なくつなぐ。長さがそのまま容量なので、同じ速さなら同じ割合で数字が進む
  const st = { off:0, v:LINE[0][1], line:0, pause:false, ph:0, sit:0, n:0, k:4, duty:.62, bump:new MX.Spring(0, 3, .35), done:false }, leg = Array.from({ length:NL }, (_, i) => ({ p:-i / NL * 4, s:0 }));
  const front = () => st.off - LEAD, sent = () => clamp(front() / K, 0, tot), rate = () => st.pause || st.done ? 0 : LINE[st.line][1];
  const box = FILES.map((f, i) => layer(len[i], BH, (q, w, h) => { q.translate(1.5, 0); w -= 3; q.fillStyle = '#fffaf3'; q.fillRect(0, 0, w, h); q.fillStyle = i % 3 === 2 ? 'rgba(220,61,32,.85)' : 'rgba(31,58,77,.9)'; const dh = small ? 18 : 28; for (let y = 0, r = 0; y < dh; y += 4, r++) for (let x = (r % 2) * 2; x < w; x += 4){ q.beginPath(); q.arc(x, h - y, 1.9 * (1 - y / dh), 0, TAU); q.fill(); } q.strokeStyle = INK; q.lineWidth = 3; q.strokeRect(1.5, 1.5, w - 3, h - 3); }));
  // 名前は、箱の見えている所の左はしに書く（門に半分かくれても読める）
  const label = (i, x) => { const f = FILES[i], a = Math.max(x, X0), w = Math.min(x + len[i], X1) - a, y = YT - BH + st.sit * LG * .5; g.fillStyle = INK; if (small){ if (w < 34) return; g.font = '900 26px "Noto Sans JP",sans-serif'; g.fillText(i + 1, a + 10, y + 34); if (w < 80) return; g.font = '700 13px "JetBrains Mono",monospace'; g.fillText(f[1] + 'MB', a + 32, y + 32); } else { g.font = '900 17px "Noto Sans JP",sans-serif'; const m = g.measureText(f[0]).width; if (w < Math.min(m, len[i] - 24) + 20) return; g.fillText(f[0], a + 12, y + 29, len[i] - 24); g.font = '700 15px "JetBrains Mono",monospace'; g.fillText(f[1] + 'MB', a + 12, y + 52); } };
  const body = layer(W, H, (q) => { q.fillStyle = PINK; q.fillRect(0, 0, W, H); q.fillStyle = INK; for (let i = 0; i < NL; i++){ q.beginPath(); q.roundRect(X0 + 4 + i * SP, YB - 2, SP - 2, small ? 17 : 20, [7, 7, 3, 3]); q.fill(); } });
  const mark = rove($$(S.box, '[role=radio]'), 'aria-checked', (i) => setLine(i));
  function setLine(i){ st.line = i; mark(i); words(); S.say(stx.textContent); S.kick(); }
  function words(){ const p = Math.floor(sent() / tot * 100 + .001), v = rate(), n = st.n, w = v / UNIT; pc.textContent = p; road.setAttribute('aria-valuenow', p); ttl.textContent = st.done ? '編集室へ届きました' : '編集室へ送っています';
    const rest = v ? Math.ceil((TRAIN - front()) / K / v) : 0; stx.textContent = st.done ? '6本とも届きました。' : st.pause ? '止めています。続きから送れます。' : st.line === 2 ? '回線が切れました。つながると、続きから送ります。' : `あと約${rest}秒${st.line === 1 ? '。回線がおそくなっています。' : ''}`; stx.dataset.s = !st.done && (st.line === 2 && !st.pause) ? 'ng' : ''; wv.textContent = `毎秒${v}MB（山${w}つ）`.replace('山0つ', '山なし');
    road.setAttribute('aria-valuetext', `${p}パーセント、${n}本届きました。毎秒${v}メガバイト`); ga.textContent = `残り${6 - n}本`; gb.textContent = `${n}本`; go.textContent = st.done ? 'もう一度送る' : st.pause ? '続きから送る' : '一時停止';
    rowsL.forEach((e, i) => { const f = clamp((front() - pos[i]) / len[i]); e.style.setProperty('--f', (f * 100).toFixed(1) + '%'); e.dataset.s = f >= 1 ? 'ok' : f > 0 ? 'now' : ''; }); }
  go.onclick = () => { if (st.done){ Object.assign(st, { off:0, n:0, done:false, pause:false }); } else st.pause = !st.pause; words(); S.say(st.pause ? '一時停止しました。' : '送っています。'); if (!S.rm) return; S.paint(); };
  const under = (x) => { const a = X1 + front() - TRAIN, b = X1 + front(); return clamp((x - a) / 20 + .5) * clamp((b - x) / 20 + .5); };   // 足の上に、箱があるか
  const advance = (dt) => { const v = rate(); st.v = MX.damp(st.v, v, v > st.v ? 3 : 5, dt); if (v === 0 && st.v < .1) st.v = 0; st.sit = MX.damp(st.sit, v === 0 ? 1 : 0, v === 0 ? 5 : 7, dt); st.off += st.v * K * dt; st.bump.step(dt);
    st.k = v ? v / UNIT : st.k; st.duty = MX.damp(st.duty, st.k < 2 ? .8 : .62, 3, dt); const dp = st.v * K * dt / (STR / st.duty); st.ph += dp;
    leg.forEach((l, i) => { l.s = MX.damp(l.s, under(X0 + 4 + (i + .5) * SP), 9, dt); l.p += dp; const e = MX.mod(st.ph - i / NL * st.k - l.p + .5, 1) - .5; if (S.rm || st.sit > .7 || l.s < .3) l.p += e; else if (MX.mod(l.p, 1) > st.duty) l.p += Math.max(e * 5 * dt, -dp * .8); });   // 山の数を変える時は、浮いている足だけで合わせる（着いている足はすべらない）
    const n = FILES.filter((f, i) => front() - pos[i] >= len[i] - .01).length; if (n !== st.n){ st.n = n; st.bump.v = 90; if (n >= 6) st.done = true; words(); S.say(n >= 6 ? '6本とも届きました。' : `${FILES[n - 1][0]}が届きました。残り${6 - n}本です。`); } };
  let sec = 0;
  S.sim = (dt) => { if (S.rm) return false; advance(dt); if ((sec += dt) > .2){ sec = 0; words(); } return false; };
  S.rmTick = () => { for (let i = 0; i < 60; i++){ st.v = rate(); st.sit = st.v ? 0 : 1; advance(1 / 60); } words(); };
  S.draw = () => { g.drawImage(body, 0, 0, W, H); const low = LG * .5, sink = st.sit * low;
    g.save(); g.beginPath(); g.rect(X0, 0, X1 - X0, H); g.clip();
    FILES.forEach((f, i) => { const x = X1 + front() - pos[i] - len[i]; if (x < X1 && x + len[i] > X0) { g.drawImage(box[i], x, YT - BH + sink, len[i], BH); label(i, x); } });
    const lift = small ? 20 : 25, L1 = LG * .56, L2 = LG * .58; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < NL; i++){ const p = MX.mod(leg[i].p, 1), up = p < st.duty ? 0 : Math.sin(Math.PI * (p - st.duty) / (1 - st.duty)), q = (p - st.duty) / (1 - st.duty), dx = STR * (p < st.duty ? p / st.duty - .5 : .5 - (q - Math.sin(TAU * q) / TAU * .55)), act = leg[i].s * (1 - st.sit), bx = X0 + 4 + (i + .5) * SP, x = bx + dx * act, y = YT + 3 + up * lift * act + Math.max(sink, low * (1 - leg[i].s)), k = MX.ik2(bx, YB + 2, x, y, L1, L2, 1), c = mix(INK, RED, clamp(up * 2.4) * act);
      g.strokeStyle = c; g.lineWidth = small ? 5 : 7.5; g.beginPath(); g.moveTo(bx, YB + 2); g.lineTo(k.ax, k.ay); g.stroke(); g.lineWidth = small ? 3.4 : 5; g.beginPath(); g.moveTo(k.ax, k.ay); g.lineTo(x, y); g.stroke(); g.fillStyle = PINK; g.beginPath(); g.arc(k.ax, k.ay, small ? 1.3 : 2, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, small ? 4.6 : 7, 3, 0, 0, TAU); g.fill(); } g.restore();
    // 両はしの門
    const b = st.bump.x * (small ? .3 : 1), y0 = small ? YT - BH - 12 : 0, y1 = small ? YB + 15 : H; g.fillStyle = INK; g.fillRect(0, y0, X0, y1 - y0); g.fillRect(X1 + b, y0, GW + 20, y1 - y0); g.fillStyle = RED; g.fillRect(X0 - 4, YT - BH - 8, 4, BH + low + 8); g.fillRect(X1 + b, YT - BH - 8, 4, BH + low + 8); };
  leg.forEach((l, i) => { l.s = under(X0 + 4 + (i + .5) * SP); }); mark(0); words();
  S.reset = () => { Object.assign(st, { off:0, n:0, done:false, pause:false, line:0 }); mark(0); words(); };
  const rb = $$(S.box, '[role=radio]'); S.auto = [[.01, () => S.reset()], [3.4, () => S.tap(rb[1], () => setLine(1))], [8.4, () => S.tap(rb[2], () => setLine(2))], [11.6, () => S.tap(rb[0], () => setLine(0))]]; S.period = 21;
}); }
IT.legs = { name:'足の波が箱を運ぶ送信の画面', en:'Leg-wave upload progress', wide:true, h:430, init:legs, tags:['進み具合', '待つ', 'アップロード', 'ヤスデ'],
  desc:'ずらりと並んだ足が、順に少しずつ遅れて動き、動画の入った箱を右へ運びます。箱が門に入った分だけ数字が増えるので、「どこまで進んだか」は箱で分かります。足の波は、いまの速さを表します。波の山1つが毎秒5MBで、速い時は4つ、おそい時は1つ、切れると0になって、足をたたみ、箱を下ろします。もとはヤスデの足並みです。くるくる回るだけの印とちがい、止まっていることを隠さないので、長い送信や書き出しに合います。',
  recipe:[['足', '1000px幅で31本（23px間隔）。箱の下に来た足だけが起き上がる。着いている時間は62％（おそい時は80％）'], ['着いている足', '箱と同じ速さで40px右へ動く。すべらない'], ['戻る足', '最大25px下がりながら左へ戻る。下がるほど朱色 #dc3d20 になる'], ['波の山の数', '毎秒のMB ÷ 5。速い＝4つ、おそい＝1つ、切れた＝0。数字と文でも書く'], ['速さ', '速い 毎秒20MB（160px）／おそい 5MB（40px）／切れた 0。箱の長さは1MB＝8px'], ['止まった時', '0.5秒ほどで止まり、足をたたんで、箱が36px下がる'], ['数字', '門を通った箱の長さ ÷ 全部の長さ。せまい画面では、箱に番号と容量だけを書き、名前は下の一覧で全部見せる']],
  reduce:'足は止まったままで、箱の位置・数字・残り時間だけが1秒ごとに変わります。',
  prompt:'動画6本を編集室へ送る、アップロードの画面を作ってください。桃色の紙 #f7d8cd に、墨青 #1f3a4d と朱 #dc3d20 の二色刷り風。上に「編集室へ送っています」と残り時間、右上に大きな％。中央は幅いっぱいの帯で、左はしに「この端末」、右はしに「編集室」の墨青の門（幅118px、残りの件数・届いた件数）、その間を、ファイル名と容量を書いた箱（高さ92px、長さは1MB＝8px。すき間なくつなぐ）が右へ進みます。箱の下には、23px間隔で31本の足を並べ、箱を下から支えて運びます。足1本の1周：62％の時間は足先が箱の底に着き、箱と同じ速さで右へ40px動く（すべらせない）。残り38％は、25px下がりながら左へ戻る。着いている足は墨青、戻る足は下げた量に合わせて朱色にします。箱のない所の足は、たたんで休ませます。波には意味を持たせます。足の列の中に見える波の山の数＝毎秒のMB÷5（毎秒20MBなら4つ、5MBなら1つ、切れたら0）。となりの足は、山の数÷31 周ずつ遅らせます。足の下に「毎秒20MB（山4つ）」「山1つ＝毎秒5MB」と文字でも書きます。足は2本の骨の逆運動学で曲げ、ひざに小さな点を打ち、付け根を太く、先を細く。％は、右の門を通った箱の長さから出します。速さが変わったら、箱と足の両方を同じ値から計算し、波だけが元気に動き続けることがないようにします。回線が切れたら0.5秒ほどで両方止め、足を全部たたんで箱を36px下ろし、「回線が切れました。つながると、続きから送ります。」と文でも出します。「一時停止／続きから送る」のボタンと、見本用の回線の切り替え（速い・おそい・切れた。ラジオボタン）を付け、帯には role=progressbar と aria-valuenow を付け、1件届くたびに読み上げてください。せまい画面では、門を14pxの細い柱にし、箱には番号と容量だけを書いて、番号・ファイル名・容量の一覧（届いた物は墨青で塗る）を下に置きます。動きを減らす設定では、足を止めて、箱の位置と数字を1秒ごとに替えてください。',
  code:`// 足先：p は 0〜1 の1周。着いている間は箱と同じ速さで動く
const STRIDE = 40, DUTY = .62, LEGS = 31, MB_PER_CREST = 5;
function toe(p){
  if (p < DUTY) return { x: STRIDE * (p / DUTY - .5), down: 0 };
  const u = (p - DUTY) / (1 - DUTY);
  return { x: STRIDE * (.5 - u), down: 25 * Math.sin(Math.PI * u) };
}
// 箱と足を、同じ速さから動かす。0 なら両方止まる
const v = mbPerSec * 8;                      // 1MB = 8px
const crests = mbPerSec / MB_PER_CREST;      // 波の山の数 = 速さ
offset += v * dt;
phase  += v * dt / (STRIDE / DUTY);
legs.forEach((leg, i) => {
  const t = toe((((phase - i / LEGS * crests) % 1) + 1) % 1);   // となりは少し遅れる
  leg.reach(leg.baseX + t.x, boxBottom + t.down);             // 2本の骨の逆運動学
});` };
NOTE.legs = { source:[['ヤスデの足並みの波（キシャヤスデの実測。体の中に波が約3つ）', 'https://arxiv.org/pdf/2504.04173']], checked:CK, verify:'足が少しずつ遅れて動き、体の中に波が約3つできることを借りました。本物は、足が地面を後ろへ押して体が進み、波は尾から頭へ走ります。見本では足を上へ向け、波を箱の進む向きに合わせました。波の山の数で速さを表すのは、見本のために決めた約束です。ファイルと回線の速さは架空です。' };

/* ================= 5. 砂丘のなだれ → 積みすぎた予定が次の日へくずれる =================
   30分 = 1粒。1日は5列、1日の上限は8時間（16粒）。こえた分は、先に「どの日も8時間以内」になる行き先を計算してから、1粒ずつ右へころがす。
   計算は、画面の幅と関係のない決まった大きさの世界（1列 = 32）の中で、1/120 秒ずつ進める。幅で変わるのは写し方だけなので、どの画面でも同じ粒が同じ所へ行く */
const CAP = 16, DC = 5;
// h：いまの列ごとの粒の数。戻り値 to：行き先の列ごとの粒の数、flow[c]：列 c から c+1 へ動かす粒の数（負なら左へ。左へ動くのは、同じ日の中だけ）
function settle(h){
  const ND = h.length / DC, off = (c) => c % 2 ? .5 : 0, n = Array.from({ length:ND }, (_, d) => h.slice(d * DC, d * DC + DC).reduce((a, b) => a + b, 0)), hit = Array(ND).fill(false); hit[0] = true;
  for (let d = 0; d < ND - 1; d++){ const over = n[d] - CAP; if (over > 0){ n[d] = CAP; n[d + 1] += over; hit[d] = hit[d + 1] = true; } }   // こえた分は、次の日へ。次の日もこえたら、その次の日へ
  const x = h.map((v, c) => { const d = Math.floor(c / DC); return hit[d] ? n[d] / DC : v; });
  for (let k = 0; k < 300; k++){ const y = x.map((v, c) => v + off(c)); for (let d = 0; d < ND; d++) if (hit[d]){ const a = d * DC; for (let c = a; c < a + DC; c++) x[c] += .45 * (((y[c - 1] ?? y[c]) + (y[c + 1] ?? y[c])) / 2 - y[c]); for (let q = 0; q < 6; q++){ let m = 0; for (let c = a; c < a + DC; c++) m += x[c]; m = (n[d] - m) / DC; for (let c = a; c < a + DC; c++) x[c] = Math.max(0, x[c] + m); } } }   // 日ごとの合計を守ったまま、坂をなだらかにする
  const to = x.map(v => Math.floor(v + 1e-6)); for (let d = 0; d < ND; d++){ const a = d * DC, id = [0, 1, 2, 3, 4].map(i => a + i).sort((p, q) => (x[q] - to[q]) - (x[p] - to[p]) || p - q); let m = n[d] - id.reduce((s, c) => s + to[c], 0); for (let i = 0; m > 0; i = (i + 1) % DC){ to[id[i]]++; m--; } }
  let s = 0; const flow = h.map((v, c) => (s += v - to[c])); return { n, to, flow }; }
const DAYS = [['月', 12], ['火', 13], ['水', 14], ['木', 15], ['金', 16], ['土', 17]], JOB = [['原稿', '#c4532d'], ['打ち合わせ', '#2f6f73'], ['電話', '#5b4a72'], ['手入れ', '#d39a2c']];
const DUNE = `
<div class="top"><p class="ttl">今週の仕事</p><p class="msg"></p></div>
<div class="yard"><canvas aria-hidden="true"></canvas><ol class="days">${DAYS.map(([d, n]) => `<li><b>${d}</b><span>${n}日</span><em>1時間</em></li>`).join('')}</ol></div>
<div class="ctl"><div class="job" role="radiogroup" aria-label="入れる仕事">${JOB.map(j => `<button type="button" role="radio"><i style="background:${j[1]}"></i>${j[0]}</button>`).join('')}</div><button type="button" class="add">きょうに2時間入れる</button><button type="button" class="undo">元に戻す</button></div>`;
function dune(el){ return app(el, 'dune', '今週の仕事の量を見る画面', '「きょうに2時間入れる」で粒が落ちます。白い輪は、日をまたいだ粒です。', DUNE, (S) => {
  const yard = $(S.box, '.yard'), cv = $(yard, 'canvas'), W = yard.clientWidth, H = yard.clientHeight, g = canvas(cv, W, H), msg = $(S.box, '.msg'), li = $$(S.box, '.days li'), undo = $(S.box, '.undo'), addB = $(S.box, '.add'); S.size(yard);
  const PD = DC, NC = PD * 6, MIN = 30, D = 32, d0 = D * 2 / Math.sqrt(3), r = d0 / 2, STEEP = 1.6, POUR = 1, RT = .17, STEP = 1 / 120;   // 粒は、となりの列と半分ずらして、すき間なく積む
  // 写し方：広い画面は1段（6日）、せまい画面は2段（月火水／木金土）。同じ世界を、段ごとの窓からのぞく
  const rows = W < 500 ? 2 : 1, WW = NC * D / rows, EDGE = r - D / 2 + 1, sc = W / (WW + EDGE * 2), strip = Array.from({ length:rows }, (_, i) => { const a = li[i * 6 / rows], b = i ? li[(i - 1) * 6 / rows] : null; return { x:i * WW - EDGE, y0:b ? b.offsetTop + b.offsetHeight : 0, base:a.offsetTop }; });
  const HINT = '8時間をこえた分は、次の日へくずれます。';
  const cols = Array.from({ length:NC }, () => []), fly = [], hist = []; let job = 0, was = null, on = false, flow = null, pace = .05, gap = 0, acc = 0;
  const rp = r * sc, pad = Math.ceil(rp + 2), sp = JOB.map(([, c], k) => layer(pad * 2, pad * 2, (q) => { const r = rp; q.translate(pad, pad); q.fillStyle = c; q.beginPath(); q.arc(0, 0, r * 1.02, 0, TAU); q.fill(); q.save(); q.clip(); q.fillStyle = 'rgba(30,15,0,.16)'; q.fillRect(-r, -r, r * 2, r * 2); q.fillStyle = c; q.beginPath(); q.arc(-r * .16, -r * .2, r * .92, 0, TAU); q.fill(); const R = rng(k + 3); for (let i = 0; i < 16; i++){ q.fillStyle = R() < .5 ? 'rgba(255,245,220,.42)' : 'rgba(40,20,0,.2)'; q.beginPath(); q.arc((R() - .5) * r * 2, (R() - .5) * r * 2, .6 + R() * .7, 0, TAU); q.fill(); } q.restore(); }));
  const at = (c, k) => [D * (c + .5), -r - k * d0 - (c % 2 ? r : 0)], top = (c) => cols[c].length + (c % 2 ? .5 : 0) + fly.reduce((n, f) => n + (f.c === c && f.m === 'roll' ? 1 : 0), 0), day = (c) => Math.floor(c / PD);
  const put = (c, j) => { const [x, y] = at(c, cols[c].length); cols[c].push({ j, x, y, o:day(c), a:(c * 7 + cols[c].length * 3) % 6 }); };
  const mins = (d) => { let n = 0; for (let i = 0; i < PD; i++) n += cols[d * PD + i].length; return n * MIN; };
  const say = (m) => { const h = Math.floor(m / 60), q = m % 60; return ((h ? `${h}時間` : '') + (q ? (q === 30 && h ? '半' : `${q}分`) : '')) || 'なし'; };
  const snap = () => cols.map(c => c.map(p => p.j)), total = () => cols.reduce((n, c) => n + c.length, 0) + fly.length;
  function words(){ li.forEach((e, d) => { const m = mins(d), z = was && !on ? m - was[d] : 0; e.dataset.up = d && z > 0 ? 1 : ''; $(e, 'em').textContent = say(m); }); undo.setAttribute('aria-disabled', !hist.length); }
  const note = (t, s = '') => { msg.dataset.s = s; msg.textContent = t; };
  function seed(){
    const R = rng(8), F = [3, 3, 2, 2, 2, 2, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0];
    cols.forEach(c => { c.length = 0; }); fly.length = 0; hist.length = 0; on = false;
    was = null; F.forEach((n, c) => { for (let k = 0; k < n; k++) put(c, [0, 1, 2, 3, 0, 1][Math.floor(clamp(.5 + noise(c * .3 + 5, k * .6) * .9 + R() * .22, 0, .99) * 6)]); }); words(); }
  function add(){
    flush(); if (total() + 4 > CAP * 6){ note('今週は、どの日も8時間です。もう入りません。', 'mv'); S.say(msg.textContent); return; }
    hist.push(snap()); if (hist.length > 20) hist.shift(); was = DAYS.map((_, d) => mins(d)); cols.forEach((c, i) => c.forEach(p => { p.o = day(i); })); flow = null; on = true; gap = acc = 0; words();
    const n = 120 / MIN; for (let i = 0; i < n; i++) fly.push({ j:job, o:0, c:POUR, t:-i * .16, x:D * (POUR + .5) + (i % 3 - 1) * 3, y:-270, v:260, m:'fall', a:i });
    note(`きょうに「${JOB[job][0]}」を2時間入れています。`); S.kick(); if (S.rm) S.paint(); }
  function fin(){
    on = false; words(); const A = []; for (let d = 1; d < 6; d++){ const z = mins(d) - was[d]; if (z > 0) A.push(`${DAYS[d][0]}が${say(z)}`); }
    note(A.length ? `入りきらず、${A.join('、')}ふえました。` : 'きょうの中に入りました。', A.length ? 'mv' : ''); S.say(msg.textContent + `きょうは${say(mins(0))}です。`); }
  // 8時間までは、きょうの中で、急な坂（約60度）になるまでこらえる。こえたら、settle() で決めた行き先へ、段の差が大きい所から1粒ずつ動かす
  function topple(){
    let a = -1, b = -1, best = flow ? -1e9 : STEEP + .001; const T = cols.map((_, c) => top(c));
    for (let c = 0; c < NC - 1; c++) for (const [p, q, ok] of [[c, c + 1, flow ? flow[c] > 0 : c < PD - 1], [c + 1, c, flow ? flow[c] < 0 : c < PD - 1]]) if (ok && cols[p].length && T[p] - T[q] > best){ best = T[p] - T[q]; a = p; b = q; }
    if (a < 0) return false; if (flow) flow[Math.min(a, b)] -= Math.sign(b - a);
    const p = cols[a].pop(); fly.push({ j:p.j, o:p.o, c:b, t:0, x0:p.x, y0:p.y, x:p.x, y:p.y, a:p.a, m:'roll', v:0, d:b - a }); return true; }
  function tick(dt){
    for (let i = fly.length - 1; i >= 0; i--){ const f = fly[i]; f.t += dt; if (f.t < 0) continue; const [x1, y1] = at(f.c, cols[f.c].length);
      if (f.m === 'fall'){ f.v += 1700 * dt; f.y += f.v * dt; }
      else { const k = Math.min(1, f.t / RT); f.x = lerp(f.x0, x1, k); f.a += f.d * dt * D / r / RT * .8; if (k < 1){ f.y = lerp(f.y0, clamp(y1, f.y0 - d0, f.y0 + d0), k * k) - Math.sin(k * Math.PI) * r * .3; continue; } f.v += 2200 * dt; f.y += f.v * dt; }
      if (f.y >= y1){ cols[f.c].push({ j:f.j, o:f.o, x:x1, y:y1, a:f.a || 0 }); fly.splice(i, 1); } }
    gap -= dt; for (let n = 0; gap <= 0 && n < 4; n++){ if (!topple()) break; gap += flow ? pace : .075; } if (gap < 0) gap = 0;
    if (!fly.length && !topple()){ if (!flow && mins(0) > CAP * MIN){ flow = settle(cols.map(c => c.length)).flow; pace = Math.min(.05, 2.4 / flow.reduce((n, v) => n + Math.abs(v), 0)); gap = .22; } else fin(); } }
  S.sim = (dt) => { if (!on) return false; acc += dt; while (on && acc > STEP - 1e-6){ acc -= STEP; tick(STEP); } return on; };
  function flush(){ for (let i = 0; i < 12000 && on; i++) tick(STEP); }
  addB.onclick = add;
  undo.onclick = () => { if (!hist.length) return; const h = hist.pop(); fly.length = 0; on = false; was = null; cols.forEach((c, i) => { c.length = 0; h[i].forEach(j => put(i, j)); }); words(); note('ひとつ前に戻しました。'); S.say(msg.textContent); if (S.rm) S.paint(); };
  const rb = $$(S.box, '[role=radio]'), mark = rove(rb, 'aria-checked', (i) => { job = i; mark(i); });
  const back = layer(W, H, (q) => { for (let d = 0; d < 6; d++){ q.fillStyle = d === 0 ? '#fbe6b4' : d % 2 ? '#d7e8ec' : '#e4f0f2'; const k = Math.floor(d * rows / 6), w = W * rows / 6; q.fillRect(d * w - k * W, strip[k].y0, w + 1, strip[k].base - strip[k].y0); } });
  let sig = null; S.draw = () => { const s0 = on ? null : cols.map(c => c.map(p => p.j + (p.o === undefined ? '' : 'abcdef'[p.o])).join('')).join(); if (s0 !== null && s0 === sig) return; sig = s0; g.drawImage(back, 0, 0, W, H); const w = pad * 2;
    for (const s of strip){ g.save(); g.beginPath(); g.rect(0, s.y0, W, s.base - s.y0); g.clip();
      const one = (p, c) => { if (rows > 1 && (c >= 0 ? c : p.x / D | 0) * rows / NC >= 1 !== (s !== strip[0])) return; const x = (p.x - s.x) * sc, y = s.base + p.y * sc; if (x < -pad || x > W + pad) return; g.save(); g.translate(x, y); g.rotate(p.a); g.drawImage(sp[p.j], -pad, -pad, w, w); g.restore();
        if (!on && c >= 0 && p.o !== day(c)){ g.lineWidth = 2.6; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, rp - 3.2, 0, TAU); g.stroke(); } };   // 日をまたいで動いた粒に、白い輪
      cols.forEach((c, i) => c.forEach(p => one(p, i))); for (const f of fly) if (f.t >= 0) one(f, -1); g.restore(); } };
  mark(0); seed(); note(HINT);
  S.reset = () => { seed(); note(HINT); job = 0; mark(0); };
  S.auto = [[.01, S.reset], [.8, () => S.tap(addB, add)], [5, () => S.tap(rb[2], () => rb[2].onclick())], [6, () => S.tap(addB, add)], [10.6, () => S.tap(rb[3], () => rb[3].onclick())], [11.6, () => S.tap(addB, add)]]; S.period = 18;
}); }
IT.dune = { name:'積みすぎがくずれる1週間', en:'Avalanche workload planner', wide:true, h:430, init:dune, tags:['予定', '量の見える化', '超過の知らせ', '砂丘'],
  desc:'仕事30分を1粒にして、きょうの所へ落とします。8時間までは山の中に収まりますが、こえると坂がこらえきれずにくずれ、粒が火曜へころがって落ち着きます。火曜もいっぱいなら、押された分がその先の日へ順に送られ、どの日も8時間以内で落ち着きます。日をまたいで動いた粒には白い輪が付き、どの日が何時間ふえたかを文で伝えます。もとは砂丘のなだれで、砂は急な坂になるまでためてから、まとめて崩れ、少しゆるい坂で止まります。「入れすぎると、どこへしわ寄せが行くか」が目で分かるので、予定・予算・置き場所のような、上限のある物の割り当てに合います。',
  recipe:[['1粒', '30分。1日は5列で、となりの列と半分ずらして積む。せまい画面は、月火水と木金土の2段に分けて、粒を大きく見せる'], ['くずれる前', '高さの差 1.5粒まで（約60度）こらえる'], ['くずれ始め', 'きょうが8時間（16粒）をこえた時。0.22秒ためてから流れる'], ['行き先', '先に計算で決める。8時間をこえた分を、月曜から順に次の日へ送る。日ごとの合計を守ったまま、坂をなだらかにする'], ['くずれる速さ', '段の差が大きい所から、0.05秒おきに1粒ずつ。動く数が多い時は、全体が2.4秒で終わる速さ'], ['いっぱい', '月〜土の全部が8時間（合計48時間）になった時だけ、入れられない'], ['1粒の動き', '0.17秒で次の列へ、ころがってから落ちる。前の日へは戻らない'], ['結果', 'ふえた日は赤茶 #9a3412 の札。日をまたいだ粒に白い輪'], ['計算', '幅と関係のない決まった大きさの世界で、1/120秒ずつ進める。どの画面でも、同じ粒が同じ日へ行く']],
  reduce:'落ちる・くずれる途中は見せず、くずれた後の山と、ふえた日の札をすぐ出します。',
  prompt:'1週間の仕事の量を見る画面を作ってください。上に明朝の見出し「今週の仕事」と結果の1文、中央に月〜土の6つの縦の帯（きょうの月曜は淡い砂色 #fbe6b4、ほかは空色 #d7e8ec と #e4f0f2 を交互）、その下に曜日・日付・合計の時間、いちばん下に仕事の種類（原稿 #c4532d、打ち合わせ #2f6f73、電話 #5b4a72、手入れ #d39a2c。ラジオボタン）と「きょうに2時間入れる」「元に戻す」のボタンを置きます。仕事は30分を1つの丸い粒で表し、1日を5列に分け、となりの列と半粒ずつ高さをずらして、すき間なく積みます。ボタンを押すと、4粒が0.16秒おきに上から重力で落ちます。ふだんは、となりの列との高さの差が1.5粒までなら止まっています。きょうが8時間（16粒）をこえたら0.22秒ためて、くずします。くずす前に、行き先を計算で決めます。月曜から順に見て、16粒をこえた分を次の日へ足し、次の日もこえたら、その次の日へ送る（どの日も8時間以内になる）。日ごとの合計が決まったら、合計を守ったまま、となりの列との段の差が小さくなるように、5列へ分けます。それから、いまの山と行き先の差の分だけ、段の差が大きい所のいちばん上の粒を、となりの列へ1粒ずつ（0.05秒おき、1列を0.17秒で）ころがします。前の日へは戻しません。落ち着いたら、「入りきらず、火が2時間ふえました。」のように、前と比べてふえた日と時間を文で出し、ふえた日の合計を赤茶 #9a3412 の札にします。月〜土の全部が8時間になった時だけ、「今週は、どの日も8時間です。もう入りません。」と出して、入れません。日をまたいで動いた粒には、白い輪を付けます。大事な決まり：粒の計算は、画面の幅と関係のない決まった大きさ（1列＝32）の世界で、1/120秒ずつ進めます。幅で変えるのは、写す時の倍率だけです。せまい画面では、月火水と木金土の2段に分けて写し、粒を大きく見せます。どの画面でも、同じ操作なら同じ日へ同じ時間だけ動くようにしてください。文は aria-live でも読み上げます。「元に戻す」は1回ごとに前の並びへ戻します。動きを減らす設定では、途中を見せずに結果の山だけを出してください。',
  code:`const CAP = 16;                            // 1日8時間 = 30分の粒が16
// 先に、どの日も8時間以内になる行き先を決める
function plan(perDay){                       // 例：[20, 8, 5, 3, 2, 2]
  const n = [...perDay];
  for (let d = 0; d < n.length - 1; d++){
    const over = n[d] - CAP;
    if (over > 0){ n[d] -= over; n[d + 1] += over; }   // こえた分は次の日へ
  }
  return n;                                  // [16, 12, 5, 3, 2, 2]
}
const isFull = (n) => n.every(v => v >= CAP);          // 全部の日が8時間の時だけ「いっぱい」

// それから、列ごとの「いま」と「行き先」の差の分だけ、粒を右へ動かす
function flows(now, target){
  let sum = 0;
  return now.map((v, c) => sum += v - target[c]);      // 列 c から c+1 へ動かす数
}
const timer = setInterval(() => { if (!rollOne()) clearInterval(timer); }, 50);` };
NOTE.dune = { source:[['砂丘のなだれの角度（約34度で崩れ、約32度で落ち着く。Pelletier ほか 2015）', 'https://openaccess.city.ac.uk/id/eprint/12538/9/Pelletier_et_al-2015-Journal_of_Geophysical_Research-_Earth_Surface_(published)-2-25.pdf']], checked:CK, verify:'急な坂までためて、ゆるい坂で止まる、という性質を借りました。こらえる坂は、見分けやすいように本物より急（約60度）です。1日8時間で止めて次の日へ送るのは、予定のために決めた約束で、本物の砂の動きではありません。' };

/* ================= 6. チョウゲンボウの頭 → 読んでいる行が動かない一覧 =================
   風に向かって止まるチョウゲンボウは、翼と尾を動かし続けて、頭だけを空間の1点に置く。
   ここでは「読んでいる行」を頭とみなす。行が増えても文字の大きさが変わっても、読んでいる行の位置を先に決め、ほかの行をそこから上と下へ並べる */
// [急ぎ度, 時刻, 発信元, 本文]。並びは、急ぎ度の高い順。同じ急ぎ度なら、届いた順
const LV = ['知らせ', '確認', '急ぎ'], BOARD = [[2, '19:05', '救護', '救護テントに、氷を10袋たのみます'], [2, '19:07', '橋', '橋の北がわで、人が止まっています'], [2, '19:09', '屋台', '3番の屋台、発電機が止まりました'], [2, '19:11', '東口', '東口の列が、駐輪場まで伸びました'],
  [1, '19:10', '打ち上げ船', '19時25分に安全灯を赤に替えます。船の見張りは、3人に増やしてください'],
  [1, '19:12', 'バス', '5分おくれています。放送できますか'], [1, '19:14', '本部', '風は毎秒4メートル。記録をたのみます'], [0, '19:02', '西口', '西口のゴミ箱を2つ増やしました'], [0, '19:03', '本部', '迷子の子は、家の人と会えました'], [0, '19:08', '南門', '南門の案内板、あかりを付けました']];
const COMING = [[2, '東口', '東口に、案内の人を2人たのみます'], [2, '橋', '橋の上で、転んだ人がいます'], [0, 'バス', '次の便は19時40分です'], [2, '救護', '担架を1台、橋へ出します'], [2, '屋台', '5番の屋台、水が止まりました'], [2, '本部', '迷子の子がいます。放送をたのみます'], [2, '西口', '西口の柵が、倒れそうです'], [1, '南門', '南門の列を、2つに分けてよいですか']];
const HOVER = `
<div class="view"><ol></ol><i class="eye" aria-hidden="true"></i></div>
<div class="side">
  <p class="ttl">花火大会の連絡板<small>急ぐ順に並びます</small></p>
  <label class="sw"><input type="checkbox" role="switch" checked><i aria-hidden="true"></i><span>読んでいる行を止める</span></label>
  <div class="plot"><canvas aria-hidden="true"></canvas><p><b></b><span><i class="y"></i>読んでいる行<u>のずれ</u><br><i></i>まわりの行<u>のゆれ</u></span></p></div>
  <label class="size"><span>文字の大きさ</span><input type="range" min="90" max="140" step="5" value="100"><output>100%</output></label>
  <button type="button" class="add">連絡を1件とどける</button>
</div>`;
function hover(el){ return app(el, 'hover', '花火大会の連絡板', '上下の矢印キーで行を移れます。連絡が増えても、選んだ行は動きません。', HOVER, (S) => {
  const view = $(S.box, '.view'), ol = $(view, 'ol'), eye = $(view, '.eye'), sw = $(S.box, '.sw input'), rg = $(S.box, '.size input'), out = $(S.box, '.size output'), cv = $(S.box, '.plot canvas'), num = $(S.box, '.plot b'), addB = $(S.box, '.add'), H = view.clientHeight, small = S.box.clientWidth < 640; S.size(view, cv);
  const PW = cv.clientWidth, PH = cv.clientHeight, g = canvas(cv, PW, PH), Y0 = H * (small ? .47 : .5), H1 = small ? 58 : 46, HA = small ? 122 : 116;
  let rows = [], cur = null, size = 1, lock = true, ci = 0, tr = [], tick = 0, sway = 0; const offS = new MX.Spring(0, 2.4, .75);
  function mk([v, t, w, s], isNew){ const li = document.createElement('li'); li.innerHTML = `<button type="button"><time>${t}</time><b>${w}</b><em data-v="${v}">${LV[v]}</em><span>${s}</span></button>`; const r = { li, v, b:li.firstChild, sp:new MX.Spring(0, 3, .6), o:isNew ? 0 : 1, big:0, isNew, gone:false }; if (isNew) li.dataset.new = 1; r.b.onclick = () => choose(r); r.b.onkeydown = (e) => { const d = { ArrowDown:1, ArrowUp:-1 }[e.key]; if (!d) return; e.preventDefault(); const j = rows[rows.indexOf(r) + d]; if (j){ choose(j); j.b.focus({ preventScroll:true }); } }; return r; }
  // 行の高さは、文が全部入るように、見えない写しで測る（幅や文字の大きさで行数が変わるため）
  const ghost = document.createElement('li'); ghost.className = 'ghost'; ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
  function fit(list = rows){ ol.append(ghost); const m = (r, on) => { if (on) ghost.dataset.cur = 1; else delete ghost.dataset.cur; ghost.innerHTML = r.b.outerHTML; return ghost.firstChild.offsetHeight + (on ? 14 : 12); }; list.forEach(r => { r.h0 = Math.max(H1 * (small ? 1 : size), m(r, false)); r.h1 = small ? m(r, true) : Math.max(HA * size, m(r, true)); }); ghost.remove(); }
  const tall = (r) => lerp(r.h0, r.h1, r.big), hOf = (r) => tall(r) * r.o;
  function choose(r, quiet){ if (!rows.includes(r)) return; if (cur === r) return; const y = r.sp.x; cur = r; rows.forEach(q => { q.b.tabIndex = q === r ? 0 : -1; if (q === r) q.b.setAttribute('aria-current', 'true'); else q.b.removeAttribute('aria-current'); const a = q.big, z = q === r ? 1 : 0; if (a !== z) S.go('big' + q.b.textContent, 260, (k) => { q.big = lerp(a, z, k); }, { ease:ease.outCubic }); });
    if (!quiet){ offS.x = y - Y0; offS.v = 0; offS.to = 0; S.kick(); } }
  function fill(){ rows.forEach(r => r.li.remove()); rows = BOARD.map(d => mk(d)); rows.forEach(r => ol.append(r.li)); fit(); ci = 0; cur = null; offS.x = offS.to = offS.v = 0; tr = []; sway = 0; choose(rows[4], true); rows.forEach(r => { r.big = r === cur ? 1 : 0; S.stop('big' + r.b.textContent); }); place(true); }
  // 読んでいる行の中心を先に決め、上の行は下から上へ、下の行は上から下へ積む
  function place(hard){ const i = rows.indexOf(cur); let y = Y0 + offS.x - hOf(cur) / 2; const set = (r, v, d) => { r.sp.to = v; r.sp.hz = Math.max(1.5, 4.4 - d * .75); if (hard){ r.sp.x = v; r.sp.v = 0; } }; for (let j = i - 1; j >= 0; j--){ const h = hOf(rows[j]); set(rows[j], y - h / 2, i - j); y -= h; } y = Y0 + offS.x + hOf(cur) / 2; for (let j = i + 1; j < rows.length; j++){ const h = hOf(rows[j]); set(rows[j], y + h / 2, j - i); y += h; } cur.sp.x = cur.sp.to = Y0 + offS.x; cur.sp.v = 0; }
  function arrive(){ const [v, w, m] = COMING[ci % COMING.length], t = 16 + ci++, d = [v, `${19 + Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, w, m], r = mk(d, true), i = rows.indexOf(cur); let at = 0; while (at < rows.length && rows[at].v >= v) at++;   // 同じ急ぎ度の列の、いちばん後ろへ入る
    const up = at <= i, q = rows[up ? at : at - 1]; r.b.tabIndex = -1; r.sp.x = q.sp.x + (up ? -1 : 1) * hOf(q) / 2; ol.insertBefore(r.li, rows[at] ? rows[at].li : null); rows.splice(at, 0, r); fit([r]); const grow = r.h0;
    const o0 = offS.to; S.go('in' + ci, 420, (k) => { r.o = k; if (!lock && up){ offS.x = offS.to = o0 + grow * k; } }, { ease:ease.outCubic, done(){ S.after('old' + ci, 4200, () => { delete r.li.dataset.new; }); } }); sway += up ? -1 : 1;
    while (rows.length > 15){ const z = rows.indexOf(cur) > rows.length / 2 ? rows.shift() : rows.pop(); if (z === cur){ rows.push(z); break; } z.li.remove(); }
    S.say(`${LV[v]}。${w}から新しい連絡です。${m}`); S.kick(); }
  sw.onchange = () => { lock = sw.checked; if (lock){ const v = offS.x; offS.to = 0; offS.x = v; } S.say(lock ? '読んでいる行を止めます。' : 'ふつうの一覧にしました。上に連絡が増えると、読んでいる行が下がります。'); S.kick(); };
  rg.oninput = () => { const s0 = size, s1 = rg.value / 100, i = rows.indexOf(cur); if (s0 === s1) return; const top = () => rows.slice(0, i).reduce((n, r) => n + hOf(r), 0) + hOf(cur) / 2, t0 = top(); out.textContent = rg.value + '%'; size = s1; S.box.style.setProperty('--sz', s1); fit(); if (!lock) offS.x = offS.to = offS.to + top() - t0; sway += (s1 - s0) * 6; if (S.rm){ place(true); S.paint(); } };
  addB.onclick = arrive;
  let near = 0;
  S.sim = (dt) => { offS.step(dt); place(S.rm); let mv = Math.abs(offS.v) + Math.abs(offS.x - offS.to) > .3; near = 0; const i = rows.indexOf(cur); rows.forEach((r, j) => { if (r === cur) return; r.sp.step(dt); if (Math.abs(j - i) <= 3) near += r.sp.x - r.sp.to; if (Math.abs(r.sp.v) > .6) mv = true; });
    for (const d of [-1, 1]) for (let j = i + d; rows[j]; j += d){ const p = rows[j - d], lim = p.sp.x + d * (hOf(p) + hOf(rows[j])) / 2; if ((rows[j].sp.x - lim) * d < 0) rows[j].sp.x = lim; }   // 行どうしは、動いている間も重ねない
    if ((tick += dt) >= 1 / 30){ tick = 0; tr.push([near / 6, cur.sp.x - Y0]); if (tr.length > 150) tr.shift(); } return mv; };
  S.draw = () => { rows.forEach(r => { const h = tall(r); r.li.style.height = h + 'px'; r.li.style.transform = `translateY(${r.sp.x - h / 2}px)`; r.li.style.opacity = clamp(r.o * 2 - .8); r.li.style.visibility = r.sp.x < -h || r.sp.x > H + h ? 'hidden' : ''; if (r === cur) r.li.dataset.cur = 1; else delete r.li.dataset.cur; }); eye.style.transform = `translateY(${Y0}px)`; eye.style.height = HA * size + 'px'; eye.style.marginTop = -HA * size / 2 + 'px';
    const d = Math.round(cur.sp.x - Y0); num.textContent = `${d > 0 ? '+' : ''}${d} px`; num.dataset.s = Math.abs(d) > 2 ? 'ng' : '';
    g.clearRect(0, 0, PW, PH); const m = PH * .5, X = (i) => PW - 6 - (tr.length - 1 - i) * (PW - 6) / 150, ln = (f, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); tr.forEach((q, i) => g.lineTo(X(i), clamp(f(q), 4, PH - 4))); g.stroke(); }; g.strokeStyle = 'rgba(20,20,20,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, m); g.lineTo(PW, m); g.stroke(); ln(q => m + q[0] * 1.5, 1.6, '#555'); ln(q => m + q[1] * .3, 7, '#111'); ln(q => m + q[1] * .3, 4, '#ffd400'); };
  fill(); S.reset = () => { sw.checked = lock = true; size = 1; rg.value = 100; out.textContent = '100%'; S.box.style.setProperty('--sz', 1); fill(); };
  const zoom = (a, b) => () => S.go('zoom', 700, (k) => { rg.value = lerp(a, b, k); rg.oninput(); });
  S.auto = [[.01, S.reset], [.5, () => S.tap(addB, arrive)], [1.7, arrive], [2.6, arrive], [3.5, arrive], [4.7, zoom(100, 125)], [6.2, zoom(125, 100)], [7.4, () => S.tap($(S.box, '.sw i'), () => { sw.checked = false; sw.onchange(); })], [8.6, arrive], [9.6, arrive], [10.6, arrive], [13, () => S.tap($(S.box, '.sw i'), () => { sw.checked = true; sw.onchange(); })], [14.6, arrive]]; S.period = 16.5;
}); }
IT.hover = { name:'読んでいる行だけ動かない連絡板', en:'Head-still live board', wide:true, h:430, init:hover, tags:['一覧', '更新', '新着', 'チョウゲンボウ'],
  desc:'急ぎの連絡が次々に上へ割りこんでも、文字の大きさを変えても、黄色の「読んでいる行」だけは画面の同じ所から動きません。ほかの行が、近い行から順に上と下へよけます。もとは、風の中で羽ばたきもせずに浮かび、体を動かし続けて頭だけを1点に止めるチョウゲンボウです。スイッチを切ると、ふつうの一覧のように読んでいる行が押し下げられ、ずれが赤い数字で出ます。会話・速報・共同編集の画面のように、読む間に中身が増える所に合います。',
  recipe:[['並び', '急ぎ・確認・知らせの順。同じなら、届いた順'], ['決める順番', '読んでいる行の中心を先に置き、上の行は下から上へ、下の行は上から下へ積む'], ['すき間が開く', '0.42秒'], ['ほかの行', 'ばね。となりの行は1秒3.7回、遠い行ほどゆっくり（最低1.5回）。減衰0.6'], ['新しい行', '左に黒い帯と灰色の地を4.2秒だけ付ける'], ['せまい画面', '1行を2段にする。上の段に時刻・発信元・急ぎ度、下の段に本文。長い文は折り返し、行をその分高くする'], ['グラフ', '太い黄色＝読んでいる行、細い灰色＝まわりの行のゆれ。5秒ぶん'], ['止めない時', '上に入った1件ごとに、その行の高さ（46px。せまい画面は約58px）だけ下がる。もう一度入れると、行き過ぎずに元の位置へ戻る']],
  reduce:'ほかの行も、よける動きなしで新しい並びにすぐ替わります。読んでいる行が動かないことは同じです。',
  prompt:'花火大会の運営が見る、連絡の一覧を作ってください。白地に黒の太いゴシックと罫線、強い色は信号の黄 #ffd400 だけ。左に一覧、右に幅300pxの操作（見出し、「読んでいる行を止める」のスイッチ、小さなグラフ、ずれの数字、文字の大きさのつまみ、「連絡を1件とどける」ボタン）を置きます。一覧は「急ぎ・確認・知らせ」の順に並べ、同じ急ぎ度なら届いた順にします。急ぎ度は、行の右に小さな札（急ぎ＝黒地に白、確認＝黒い枠、知らせ＝枠なし）で書きます。新しい連絡は、同じ急ぎ度の列のいちばん後ろへ入れます。一覧の行は本物のボタンで、高さ46px。せまい画面では高さを約58pxにして、本文は切らずに折り返し、行の高さを文に合わせて増やします。上の段に時刻・発信元・急ぎ度、下の段に本文を書きます。はじめに選んでおく行は「確認」の先頭で、急ぎの連絡はそのすぐ上に入ります。選んだ1行だけは高さ116pxで黄色に塗り、文を1.5倍（せまい画面は1.26倍、最大19.5px）の太字で全部見せ、aria-current を付けます。左右のふちに、目の高さを示す黒い三角を固定します。並べ方：①読んでいる行の中心を、いつも画面のまん中（三角の高さ）に置く。②その上の行は、読んでいる行の上はしから上へ順に積む。③下の行は、下はしから下へ順に積む。④新しい連絡が割りこむ時は、その行の高さを0.42秒で0から46pxへ増やし、②③を計算し直す。ほかの行はばね（減衰0.6、近い行は速く、遠い行ほどゆっくり）で新しい位置へよける。読んでいる行にはばねを使わず、1pxも動かさない。⑤文字を90〜140%に変えた時も、同じ計算をする。スイッチを切ったら、上に増えた分だけ読んでいる行を下げ、「+46 px」のように赤で出します。グラフには、読んでいる行の位置を太い黄色の線、まわりの行のゆれを細い灰色の線でえがき、どの線が何かを下に書きます。上下の矢印キーでとなりの行へ移れるようにし、新しい連絡は aria-live で控えめに読み上げてください。',
  code:`// 読んでいる行（頭）を先に決めて、ほかの行（体）を上下へ積む
function layout(){
  const i = rows.indexOf(reading);
  let y = eyeY - reading.height / 2;
  for (let j = i - 1; j >= 0; j--){ y -= rows[j].height; rows[j].target = y; }
  y = eyeY + reading.height / 2;
  for (let j = i + 1; j < rows.length; j++){ rows[j].target = y; y += rows[j].height; }
  reading.y = reading.target = eyeY - reading.height / 2;   // ばねを通さない
}
// 本物のスクロールする一覧なら、増えた高さの分だけ、同じ瞬間に巻く
const before = reading.offsetTop;
list.insertBefore(newRow, target);
list.scrollTop += reading.offsetTop - before;` };
NOTE.hover = { source:[['風の中のチョウゲンボウの研究（RMIT大学、2024年）：頭のずれは5mm未満', 'https://rmit.edu.au/news/all-news/2024/august/kestrel-flight'], ['overflow-anchor（MDN）：スクロール位置を保つブラウザの機能', 'https://developer.mozilla.org/ja/docs/Web/CSS/overflow-anchor']], checked:CK, verify:'体を動かして頭を止める、という考え方を借りました。時間・ばねの強さは、見本のために決めた値です。連絡の内容は架空です。' };

/* ================= 8. おじぎ草 → 知らせをまとめて片づける・元に戻す =================
   弱くふれると、その小葉だけが閉じる。強くふれると、合図が葉の軸を伝わり、届いた所から対の小葉が立ち上がって閉じ、最後に柄が垂れる。戻る時はゆっくり */
const MEMO = [['月', '図工', '牛乳パックを二つ持ってくる'], ['月', '給食', 'あすはカレーに変わります'], ['火', '体育', 'なわとびに名前を書く'], ['火', '図書', '借りた本は金曜まで'], ['水', '音楽', '笛を持ち帰ります'], ['水', '遠足', 'はきなれたくつで来る'],
  ['木', '理科', 'へちまの種をまきました'], ['木', '保健', '歯の検査は九時からです'], ['金', '算数', '三角定規を使います'], ['金', '当番', '白衣を洗って返す'], ['土', '校庭', '朝十時から開きます'], ['土', '町内', '古紙は門の右へ出す']];
const MIMOSA = `
<div class="side"><p class="ttl">5年2組の連絡帳</p><p class="cnt"><span>まだ読んでいない</span><b>12</b><i>件</i></p><div class="act"><button type="button" class="all">全部読んだ</button><button type="button" class="undo">元に戻す</button></div><p class="nt">1枚だけなら、その紙を押します。</p></div>
<div class="leafbox"><p class="done" aria-hidden="true">今週の連絡は、<br>これで全部です。</p><div class="leaf"><i class="stem" aria-hidden="true"></i><i class="sig" aria-hidden="true"></i><i class="sig" aria-hidden="true"></i><ul>${MEMO.map(([d, t, s], i) => `<li data-u="${i % 2}" style="--p:${i >> 1}"><button type="button" aria-pressed="false" aria-label="${d}曜、${t}。${s}。読んだ"><em>${d}・${t}</em><span class="card"><b>${d}・${t}</b><span>${s}</span><i></i></span></button></li>`).join('')}</ul></div></div>`;
function mimosa(el){ return app(el, 'mimosa', '5年2組の連絡帳', '紙を押すと1枚だけ読んだことになり、もう一度押すと戻ります。', MIMOSA, (S) => {
  const lb = $(S.box, '.leafbox'), leaf = $(S.box, '.leaf'), sig = $$(S.box, '.sig'), li = $$(S.box, 'li'), bt = li.map(x => $(x, 'button')), cd = li.map(x => $(x, '.card')), sh = cd.map(x => $(x, 'i')), em = li.map(x => $(x, 'em')), cnt = $(S.box, '.cnt b'), allB = $(S.box, '.all'), undoB = $(S.box, '.undo'), done = $(S.box, '.done'), small = S.box.clientWidth < 640; S.size(lb);
  const N = li.length, NP = N / 2, k = Array(N).fill(0), read = Array(N).fill(false), droop = new MX.Spring(0, 1.1, .5), len = small ? leaf.clientHeight : leaf.clientWidth, pit = len / NP, at = (p) => (p + .5) * pit; let last = 0, batch = [], fin = 0;
  const HOP = .15;
  const left = () => read.filter(x => !x).length;
  function words(){ const n = left(); cnt.textContent = n; allB.disabled = !n; undoB.disabled = !batch.length; }
  function fold(i, on, d = 0, ms){ const a = k[i]; S.go('c' + i, ms || (on ? 440 : 1300), (u) => { k[i] = lerp(a, on ? 1 : 0, u); }, { delay:d, ease:on ? ease.inOutCubic : ease.inOutSine || ease.inOutCubic }); }
  const settle = () => { const z = !left(); droop.hz = z ? 1.1 : .45; droop.to = z ? 1 : 0; S.stop('fin'); const f = fin; S.go('fin', z ? 500 : 200, (u) => { fin = lerp(f, z ? 1 : 0, u); }, { delay:z ? 250 : 0 }); };
  function one(i){ const on = !read[i]; read[i] = on; bt[i].setAttribute('aria-pressed', on); if (on) last = i >> 1; batch = batch.filter(x => x !== i); fold(i, on); if (on) droop.v += .5; words(); S.stop('set'); if (on && !left()) S.after('set', 460, settle); else settle(); S.say(on ? `${MEMO[i][1]}の連絡を読みました。まだの物は${left()}件です。` : `${MEMO[i][1]}の連絡を、まだ読んでいない物に戻しました。`); S.kick(); }
  // 合図は、最後にふれた対から、軸の両側へ同じ速さで走る
  function all(){ batch = []; const s = last, far = Math.max(s, NP - 1 - s); for (let i = 0; i < N; i++) if (!read[i]){ read[i] = true; batch.push(i); bt[i].setAttribute('aria-pressed', 'true'); fold(i, true, 120 + Math.abs((i >> 1) - s) * HOP * 1000); }
    const move = (e, dir) => { const n = dir < 0 ? s + .5 : NP - s - .5, x0 = at(s); S.go('sig' + dir, n * HOP * 1000 + 60, (u) => { const x = x0 + dir * n * pit * u; e.style.transform = small ? `translateY(${x}px)` : `translateX(${x}px)`; e.style.opacity = u >= 1 ? 0 : Math.min(1, (1 - u) * 6); }, { ease:ease.linear }); }; move(sig[0], -1); move(sig[1], 1);
    words(); S.after('set', 120 + far * HOP * 1000 + 440, settle); S.say(`${batch.length}件を、読んだことにしました。元に戻せます。`); if (S.byUser && document.activeElement === allB) undoB.focus(); S.kick(); }
  function undo(){ if (!batch.length) return; const n = batch.length; batch.forEach(i => { read[i] = false; bt[i].setAttribute('aria-pressed', 'false'); fold(i, false, 200 + (i >> 1) * 90, 1700); }); batch = []; words(); S.stop('set'); settle(); S.say(`${n}件を、まだ読んでいない物に戻しました。`); if (S.byUser && document.activeElement === undoB) allB.focus(); S.kick(); }
  bt.forEach((b, i) => { b.onclick = () => one(i); }); allB.onclick = all; undoB.onclick = undo;
  S.sim = (dt) => { droop.step(dt); return Math.abs(droop.v) + Math.abs(droop.x - droop.to) > .004; };
  S.draw = () => { const dr = droop.x; leaf.style.transform = small ? `rotate(${dr * 2.2}deg)` : `rotate(${dr * 5.5}deg)`; done.style.opacity = fin;
    k.forEach((v, i) => { const up = !(i % 2), a = v * 84, z = v * 9; cd[i].style.transform = small ? `perspective(620px) rotateY(${up ? a : -a}deg) rotateZ(${up ? -z : z}deg)` : `perspective(760px) rotateX(${up ? -a : a}deg) rotateZ(${up ? z : -z}deg)`; sh[i].style.opacity = v * .82; em[i].style.opacity = clamp(v * 3 - 2); }); };
  words(); S.reset = () => { li.forEach((_, i) => { S.stop('c' + i); k[i] = 0; read[i] = false; bt[i].setAttribute('aria-pressed', 'false'); }); batch = []; last = 0; S.stop('set'); S.stop('fin'); fin = 0; droop.x = droop.v = droop.to = 0; sig.forEach(e => { e.style.opacity = 0; }); S.stop('sig-1'); S.stop('sig1'); words(); };
  S.auto = [[.01, S.reset], [.8, () => S.tap(bt[4], () => one(4))], [3, () => S.tap(allB, all)], [8, () => S.tap(undoB, undo)]]; S.period = 12.5;
}); }
IT.mimosa = { name:'軸から順に閉じる連絡帳', en:'Mimosa mark-all-read', wide:true, h:430, init:mimosa, tags:['まとめて操作', '既読', '元に戻す', 'おじぎ草'],
  desc:'紙を1枚押すと、その1枚だけが閉じます。「全部読んだ」を押すと、だいだい色の合図が軸の両側へ走り、届いた所から左右の紙が対で立ち上がって閉じ、最後に葉ぜんたいが少し垂れます。もとは、弱くふれるとその小葉だけ、強くふれると合図が伝わって次々に閉じるおじぎ草です。何がまとめて片づいたのかを順番で見せられるので、知らせの既読・一覧のまとめて処理に合います。「元に戻す」は、草と同じように、ゆっくり開きます。',
  recipe:[['合図', '最後に押した紙の所から、1組を0.15秒の速さで軸の両側へ'], ['紙が閉じる', '軸の側のはしを軸にして84度起きながら、先へ9度かたむく。0.44秒'], ['葉が垂れる', '全部閉じてから、付け根を中心に5.5度（せまい画面は2.2度）。1回だけ少しゆれる'], ['元に戻す', '付け根の組から0.09秒ずつおくれて、1枚1.7秒。閉じる時の約4倍の時間'], ['閉じた後', '曜日と教科だけが、元の場所に残る。そこを押すと、また開く']],
  reduce:'合図・立ち上がり・ゆれは見せず、閉じた後の形にすぐ替わります。',
  prompt:'小学校の連絡帳の画面で、「全部読んだ」をまとめて処理する動きを作ってください。地はうす水色 #e6eff4、文字は濃い青緑の墨 #17313a、強調は #0f6156。左に見出し、まだ読んでいない件数（64pxの数字）、「全部読んだ」「元に戻す」のボタン。右に、横にのびる深緑 #1f7a6d の細い軸を1本おき、その上と下に縦書きの白い紙を6枚ずつ、葉の小葉のように対で並べます。紙は外がわの角だけを26pxの丸にし、教科名の横に朱色の細いたて線を引きます。紙は1枚ずつ本物のボタンで、押すとその1枚だけが閉じます（aria-pressed）。閉じ方：軸に近いはしを回転の軸にして、CSS 3D（perspective 760px）で手前へ84度起こし、同時に先のほうへ9度かたむけ、深緑を82%まで重ねます。0.44秒。「全部読んだ」を押したら、最後に押した紙の位置から、だいだい #ffb31a の短い光を軸の両側へ、1組あたり0.15秒で走らせ、光が着いた組から上下の紙を同時に閉じます。全部閉じたら、葉ぜんたいを付け根を中心に5.5度下げ（ばね、1秒1.1回、減衰0.5）、空いた所に「今週の連絡は、これで全部です。」と出します。閉じた所には、曜日と教科だけを小さく残し、押すとまた開くようにします。「元に戻す」は、まとめて閉じた分だけを、付け根から順に1枚1.7秒でゆっくり開きます。件数の変化は aria-live でも伝え、押せなくなったボタンに残った選択の枠は、もう一方のボタンへ移してください。',
  code:`.paper { transform-origin: 50% calc(100% + 5px); }   /* 軸に近いはしで回る */
li:nth-child(even) .paper { transform-origin: 50% -5px; }

const HOP = 150;                                      // 合図が1組進む時間（ミリ秒）
function closeAll(from){                              // from = 最後に押した組の番号
  papers.forEach((p, i) => {
    const pair = i >> 1, up = i % 2 === 0;
    p.animate([
      { transform: 'perspective(760px) rotateX(0) rotateZ(0)' },
      { transform: \`perspective(760px) rotateX(\${up ? -84 : 84}deg) rotateZ(\${up ? 9 : -9}deg)\` }
    ], { duration: 440, delay: 120 + Math.abs(pair - from) * HOP,
         easing: 'cubic-bezier(.65,0,.35,1)', fill: 'both' });
  });
}`};
NOTE.mimosa = { source:[['おじぎ草の合図と動きの研究（2022）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9663552'], ['ふれると動く植物（Wikipedia 英語版 Thigmonasty）', 'https://en.wikipedia.org/wiki/Thigmonasty']], checked:CK, verify:'その場だけ閉じる／合図が伝わって順に閉じる／ゆっくり戻る、の3つを借りました。本物の草が元へ戻るには15〜30分ほどかかります。見本では、待たせないように1.7秒にしています。連絡の内容は架空です。' };

/* ================= 7. ひまわりの種の並び → 合う色が中心へ集まるしぼり込み =================
   n番目を 137.5度 × n の向き、中心から √(それまでの面積の合計) の所に置く。大きさがまざっても、個数が変わっても、すき間なく円に収まる */
const YARN = (() => {
  const GA = 137.50776 * RAD, L = [], hues = [[2, '赤'], [22, '赤'], [40, '黄'], [54, '黄'], [82, '緑'], [130, '緑'], [165, '緑'], [195, '青'], [214, '青'], [236, '青'], [276, '紫'], [325, '紫']], tone = ['生成り', 'ごく淡い', '淡い', 'やわらかい', '明るい', 'あざやかな', '濃い', 'くすんだ', '深い', '沈んだ', '暗い', '墨の'];
  const li = [92, 87, 80, 72, 63, 54, 47, 42, 36, 30, 24, 17], sa = [14, 46, 56, 60, 66, 74, 68, 36, 52, 34, 40, 14];
  const hex = (h, s, l) => { s /= 100; l /= 100; const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join(''); };
  for (let k = 0; k < 12; k++){ const ring = [...Array(12).keys()].map(i => ({ n:k * 12 + i, a:MX.mod((k * 12 + i) * GA, TAU) })).sort((a, b) => a.a - b.a); ring.forEach((q, h) => { const [H, g] = hues[h], y = h === 2 || h === 3; L[q.n] = { hex:hex(H, sa[k], Math.min(95, li[k] + (y ? 5 : 0))), g:k === 0 || k === 11 ? '白・墨' : g, name:`${tone[k]}${['赤', '朱', '橙', '黄', '若草', '緑', '青緑', '水色', '青', '藍', '紫', '赤紫'][h]}`, k }; }); }
  const r = rng(12); L.forEach((c, i) => { c.id = i; c.no = String(101 + i); c.stock = r() > .3; }); return L; })();
const FAM = ['すべて', '赤', '黄', '緑', '青', '紫', '白・墨'];
const SEEDS = `
<div class="disc"><canvas aria-hidden="true"></canvas></div>
<div class="side">
  <p class="ttl">糸の色見本</p>
  <p class="cnt"><b></b>色</p>
  <div class="fam" role="radiogroup" aria-label="色のなかま">${FAM.map(f => `<button type="button" role="radio">${f}</button>`).join('')}</div>
  <label class="stk"><input type="checkbox"><span>すぐ送れる色だけ</span></label>
  <div class="sel"><i></i><p><b></b><span></span></p><button type="button" class="pv" aria-label="前の色">前</button><button type="button" class="nx" aria-label="次の色">次</button></div>
</div>`;
function seeds(el){ return app(el, 'seeds', '糸の色見本帳', '矢印キーで色のなかま、「前」「次」か糸で1色ずつ選べます。', SEEDS, (S) => {
  const disc = $(S.box, '.disc'), cv = $(disc, 'canvas'), W = Math.min(disc.clientWidth, disc.clientHeight), g = canvas(cv, W, W), dp = DPR(), R = W / 2 - 5, GA = 137.50776 * RAD, cnt = $(S.box, '.cnt b'), stk = $(S.box, '.stk input'), sel = $(S.box, '.sel'); S.size(disc);
  const SP = Math.min(64, Math.ceil(W * .17)), ball = YARN.map((c, i) => layer(SP, SP, (q) => {   // 糸玉：同じ向きの糸の束を、向きを変えて3回重ねる
    const r = SP / 2 - 1, R1 = rng(i + 9), dk = mix(c.hex, '#000000', .3), lt = mix(c.hex, '#ffffff', .3); q.translate(SP / 2, SP / 2); q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fillStyle = mix(c.hex, '#000000', .16); q.fill(); q.clip(); const a0 = R1() * TAU;
    for (let p = 0; p < 3; p++){ q.save(); q.rotate(a0 + p * 1.15); q.beginPath(); q.ellipse(0, (p - 1) * r * .32, r * 1.05, r * (p === 1 ? .62 : .72), 0, 0, TAU); q.clip(); q.fillStyle = c.hex; q.fillRect(-r, -r, r * 2, r * 2); for (let y = -r; y < r; y += SP * .062){ q.strokeStyle = (Math.round(y / (SP * .062)) & 1) ? dk : lt; q.globalAlpha = .55; q.lineWidth = SP * .02; q.beginPath(); q.moveTo(-r, y); q.quadraticCurveTo(0, y + r * .5, r, y); q.stroke(); } q.restore(); }
    const G = q.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); G.addColorStop(0, 'rgba(255,255,255,.24)'); G.addColorStop(.55, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(0,0,0,.34)'); q.fillStyle = G; q.fillRect(-r, -r, r * 2, r * 2); }));
  const S2 = 26, dot = ball.map(b => layer(S2, S2, (q) => q.drawImage(b, 0, 0, S2, S2)));   // 小さい糸玉の絵
  const P = YARN.map(() => ({ r:0, a:0, s:0, r0:0, a0:0, s0:0, r1:0, a1:0, s1:0, d:0, ds:0 })); let fam = 0, only = false, hit = [], cur = 0, tick = 0;
  const fits = (c) => (fam === 0 || c.g === FAM[fam]) && (!only || c.stock);
  function plan(first){
    hit = YARN.filter(fits); const rest = YARN.filter(c => !fits(c)), w = (c) => fits(c) ? 1 : .4, all = hit.concat(rest), sum = all.reduce((a, c) => a + w(c) ** 2, 0), k = R / (Math.sqrt(sum) + (rest.length ? .38 : .9)), nH = hit.length, rH = k * Math.sqrt(Math.max(1, nH)); let A = 0;
    all.forEach((c, n) => { const s = w(c), p = P[c.id]; A += s * s; const r1 = k * Math.sqrt(A - s * s * .5), a1 = n * GA; Object.assign(p, { r0:p.r, a0:p.a, s0:p.s, r1, s1:k * s * .93 }); let da = MX.mod(a1 - p.a + Math.PI, TAU) - Math.PI; p.a1 = p.a + da; if (first){ p.r = r1; p.a = p.a1; p.s = p.s1; }
      if (n < nH){ p.d = .16 + .3 * r1 / rH; p.ds = .72 + .62 * (1 - r1 / rH); } else { p.d = .16 * (1 - (n - nH) / rest.length); p.ds = 0; } p.hit = n < nH; });
    cnt.textContent = hit.length; if (!hit.some(c => c.id === cur) && hit.length) cur = hit[0].id; show(); }
  const T = 2;
  function run(){ plan(); S.go('mv', T * 1000, (_, u) => { const t = u * T; P.forEach(p => { const k = ease.inOutCubic(clamp((t - p.d) / .75)); p.r = lerp(p.r0, p.r1, k); p.a = lerp(p.a0, p.a1, k); if (p.hit){ const small = Math.min(p.s0, p.s1), g1 = clamp((t - p.ds) / .42); p.s = g1 > 0 ? lerp(small, p.s1, ease.outBack(g1, 1.4)) : lerp(p.s0, small, clamp(t / .3)); } else p.s = lerp(p.s0, p.s1, ease.outCubic(clamp(t / .5))); }); }, { ease:ease.linear }); S.say(`${FAM[fam] === 'すべて' ? 'すべての色' : FAM[fam] + 'のなかま'}${only ? 'で、すぐ送れる色' : ''}は、${hit.length}色です。`); S.kick(); }
  function show(){ const c = YARN[cur]; $(sel, 'i').style.background = c.hex; $(sel, 'b').textContent = c.name; $(sel, 'span').textContent = `${c.no}番　${c.stock ? 'すぐ送れます' : '10日で染めます'}`; }
  const pick = (id) => { cur = id; show(); S.go('ring', 320, () => {}); S.say(`${YARN[id].no}番、${YARN[id].name}。${YARN[id].stock ? 'すぐ送れます。' : '10日で染めます。'}`); if (S.rm) S.paint(); }, step = (d) => { if (!hit.length) return; const i = hit.findIndex(c => c.id === cur); pick(hit[(i + d + hit.length) % hit.length].id); };
  const rb = $$(S.box, '[role=radio]'), mark = rove(rb, 'aria-checked', (i) => { fam = i; mark(i); run(); }); stk.onchange = () => { only = stk.checked; run(); }; $(sel, '.pv').onclick = () => step(-1); $(sel, '.nx').onclick = () => step(1);
  cv.onclick = (e) => { const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) * W / b.width - W / 2, y = (e.clientY - b.top) * W / b.height - W / 2; let best = -1, bd = 1e9; P.forEach((p, i) => { const d = Math.hypot(Math.cos(p.a) * p.r - x, Math.sin(p.a) * p.r - y) - p.s; if (d < bd){ bd = d; best = i; } }); if (bd < 5) pick(best); };
  let sig = null; S.draw = () => { const s0 = S.busy('mv') ? null : [cur, fam, only].join(); if (s0 !== null && s0 === sig) return; sig = s0; g.clearRect(0, 0, W, W); g.save(); g.translate(W / 2, W / 2); const one = (p, i) => { const s = Math.max(.5, p.s), x = Math.cos(p.a) * p.r, y = Math.sin(p.a) * p.r; g.drawImage(s * 2 <= S2 ? dot[i] : ball[i], x - s, y - s, s * 2, s * 2); };
    g.globalAlpha = .72; P.forEach((p, i) => { if (!p.hit) one(p, i); }); g.globalAlpha = 1; P.forEach((p, i) => { if (p.hit) one(p, i); }); const p = P[cur], x = Math.cos(p.a) * p.r, y = Math.sin(p.a) * p.r; if (p.hit){ g.lineWidth = 5; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, p.s + 1.5, 0, TAU); g.stroke(); g.lineWidth = 2.5; g.strokeStyle = '#161616'; g.beginPath(); g.arc(x, y, p.s + 3.5, 0, TAU); g.stroke(); } g.restore(); };
  mark(0); cur = 70; plan(true); S.reset = () => { fam = 0; only = stk.checked = false; mark(0); run(); };
  const tapF = (i) => () => S.tap(rb[i], () => rb[i].onclick());
  S.auto = [[.7, tapF(4)], [4.6, () => S.tap($(S.box, '.stk span'), () => { stk.checked = true; stk.onchange(); }, { x:.1 })], [8, () => S.tap($(sel, '.nx'), () => step(1))], [9, () => S.tap($(sel, '.nx'), () => step(1))], [10.4, tapF(2)], [14, () => { stk.checked = false; only = false; }], [14.01, tapF(0)]]; S.period = 18;
}); }
IT.seeds = { name:'合う色が中心へ集まる糸の見本帳', en:'Sunflower filter palette', wide:true, h:430, init:seeds, tags:['しぼり込み', '並べる', '色見本', 'ひまわり'],
  desc:'144色の糸玉が、ひまわりの種と同じ並びで円に収まっています。条件を選ぶと、合わない糸は外のふちへ小さくよけ、合う糸だけが中心へ集まって大きくなります。何個残っても、すき間のない円に並び直すのが見どころです。ひまわりの種は、137.5度ずつ向きを変えて並ぶので、数が増えてもかたよりません。色・写真・商品のように、一覧の全体を見せたまま、しぼり込みたい場面に合います。',
  recipe:[['並び', 'n番目の向き ＝ 137.5度 × n、中心からの距離 ＝ √（それまでの大きさの2乗の合計）'], ['大きさ', '合う糸を1とすると、合わない糸は0.4'], ['よける', '0.5秒で小さくなり、0.75秒で外のふちへ'], ['集まる', '0.16〜0.46秒おくれて中心へ。向きと距離で動かすので、弧をえがく'], ['ふくらむ', '着いた後、外の輪から中心へ順に、0.42秒ずつ。少し大きくなりすぎて戻る'], ['はじめの色', '向きが色あい（12色）、中心からの距離がこさ（12段）']],
  reduce:'糸は動かず、しぼり込んだ後の並びにすぐ替わります。',
  prompt:'手芸店の、糸144色の見本帳を作ってください。地は灰白 #eceae5、文字は墨 #161616、見出しは明朝、残りの色数は大きな数字。左に直径380pxの円、右に「すべて・赤・黄・緑・青・紫・白と墨」の選択（ラジオボタン）、「すぐ送れる色だけ」のチェック、選んだ1色の見本・名前・番号と「前」「次」のボタンを置きます。糸は、同じ向きの細い筋を3つの向きに重ねた糸玉で、1色ずつ先に別の Canvas へ描いておきます。並べ方：順番 n の糸を、向き 137.50776度×n、中心からの距離 k×√(それまでの糸の大きさの2乗の合計) に置き、いちばん外の糸が円のふちに届くように k を決めます。はじめは、中心が淡い色、外が濃い色、向きに沿って赤→黄→緑→青→紫と回るように色を割り当てます。条件を選んだら、合う糸を先、合わない糸を後にして番号を付け直し、大きさは合う糸を1、合わない糸を0.4（72%の濃さ）にして、同じ式で並べ直します。動きの順は、①合わない糸が0.5秒で小さくなりながら外へ ②合う糸が0.16〜0.46秒おくれて、0.75秒で中心へ（まっすぐではなく、向きと距離を別々に動かして弧をえがく）③着いた糸を、外の輪から中心へ順に0.42秒でふくらませ、少し行き過ぎて戻す。全部で2秒以内。色数の数字はすぐ替え、「青のなかまは、30色です」と読み上げます。糸を押しても、前・次のボタンでも1色を選べ、選んだ糸に白と黒の二重の輪を付けます。動きを減らす設定では、並びだけをすぐ替えてください。',
  code:`const GOLDEN = 137.50776 * Math.PI / 180;
function place(list, R){                       // list は「合う物 → 合わない物」の順
  const size = (c) => c.match ? 1 : .4;
  const total = list.reduce((a, c) => a + size(c) ** 2, 0);
  const k = R / (Math.sqrt(total) + .4);       // 最後の1つが、円のふちに届く
  let area = 0;
  list.forEach((c, n) => {
    const s = size(c); area += s * s;
    c.angle  = n * GOLDEN;
    c.radius = k * Math.sqrt(area - s * s / 2);  // 面積の分だけ外へ
    c.draw   = k * s * .93;
  });
}
place([...all.filter(ok), ...all.filter(c => !ok(c))], 185);` };
NOTE.seeds = { source:[['ひまわりの頭花の並び（137.5度と √n。The Algorithmic Beauty of Plants 第4章）', 'https://www.algorithmicbotany.org/papers/abop/abop-ch4.pdf'], ['ひまわりの小花は外の輪から咲く（Marshall ほか 2023）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9977281']], checked:CK, verify:'137.5度の並べ方と、外の輪から順に開くことを借りました。大きさのちがう物をまぜる計算は、見本のために足した物です。糸の色・番号・在庫は架空です。' };

/* ================= 9. シダのうず → ほどけて開くメニュー =================
   シダの若い葉は、先が中心になるように巻いている。のびる時は付け根の側から順にほどけ、うずは小さくなりながら先へ運ばれる。
   葉の軸を細かく分け、境目 f より手前は「開いた時の曲がり」、先は「残りの長さで決まるうずの曲がり」で、角度を足し算していく */
const INN = [['朝', '', '朝の光は、<br>六時半に届く。', '谷の東がひらけているので、春と秋は、部屋の床まで日がのびます。'],
  ['客室', '五部屋', '五部屋だけ、<br>窓は東向き。', '寝台は二つ。机は、窓の前に一つ置いています。'], ['食堂', '朝は七時から', '七時の鐘で、<br>かまどを開ける。', '山の麦のパンと、畑の汁物。夜は六時半に始めます。'], ['湯', '薪でわかす', '薪の湯は、<br>四時から。', '窓の外は沢です。夜は十時まで入れます。'],
  ['森の道', '一時間の輪', '沢ぞいを、<br>一時間で一周。', '長ぐつは玄関にあります。雨の後は、橋がすべります。'], ['道のり', '送迎あり', '駅まで、<br>迎えに行きます。', '三時と五時の二回。乗る日の前の晩までに知らせてください。'], ['予約', '来月の空き', '来月は、<br>あと四晩。', '六日、十三日、十九日、二十七日が空いています。']];
const FERN = `
<canvas aria-hidden="true"></canvas><canvas class="bg" aria-hidden="true"></canvas>
<p class="inn">森の宿　わらび野</p>
<div class="page"><p class="hd" role="heading" aria-level="4"></p><p class="tx"></p></div>
<nav aria-label="宿の案内"><button type="button" class="tg" aria-expanded="false"><span>案内をひらく</span></button><ul>${INN.slice(1).map(([a, b]) => `<li><button type="button"><b>${a}</b><span>${b}</span></button></li>`).join('')}</ul></nav>`;
function fern(el){ return app(el, 'fern', '森の宿 わらび野の案内', 'うずを押すと開き、Escape キーで閉じます。', FERN, (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, g = canvas(cv, W, H), small = W < 640, tg = $(S.box, '.tg'), ul = $(S.box, 'ul'), li = $$(ul, 'li'), pg = $(S.box, '.page'); S.size(S.box);
  const sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const C = small ? { L:H * 1.64, x:W < 300 ? 22 : 34, y:H + 6, t0:-92, t1:89, a:W < 262 ? .432 : .4, b:W < 262 ? .636 : .68, p:19, f0:.24, pin:W < 300 ? 26 : 32, gap:15, w:7, i0:.565, i1:.94 } : { L:940, x:112, y:H + 6, t0:-94, t1:33, a:.05, b:.6, p:25, f0:.2, pin:56, gap:19, w:10, i0:.43, i1:.955 };
  const N = 300, ds = C.L / N, X = new Float32Array(N + 1), Y = new Float32Array(N + 1), A = new Float32Array(N + 1), thO = (u) => (C.t0 + (C.t1 - C.t0) * sm(C.a, C.b, u)) * RAD;
  function curve(f, t){ let x = C.x, y = C.y, th = thO(0); for (let i = 0; i <= N; i++){ const u = i / N, s = u * C.L; X[i] = x; Y[i] = y; A[i] = th; const m = sm(f * C.L - 26, f * C.L + 26, s), ko = (thO(Math.min(1, u + 1 / N)) - thO(u)) / ds + .00006 * Math.sin(t * .9 + u * 3), kc = 1 / Math.sqrt((C.L - s) * C.p / Math.PI + 9); th += lerp(ko, kc, m) * ds; x += Math.cos(th) * ds; y += Math.sin(th) * ds; } }
  // 夜明け前の森（1回だけ描く）
  const bg = layer(W, H, (q) => { const G = q.createLinearGradient(W * .1, 0, W * .9, H); G.addColorStop(0, '#0d1b17'); G.addColorStop(.55, '#1a352c'); G.addColorStop(1, '#2b4d3d'); q.fillStyle = G; q.fillRect(0, 0, W, H); const r = rng(5);
    for (let d = 0; d < 3; d++){ q.fillStyle = ['rgba(120,158,128,.10)', 'rgba(10,26,21,.32)', 'rgba(7,18,15,.62)'][d]; for (let i = 0; i < (small ? 5 : 11); i++){ const x = r() * W, w = 5 + d * 7 + r() * 9, l = (r() - .5) * 16; q.beginPath(); q.moveTo(x, 0); q.lineTo(x + w, 0); q.lineTo(x + w * 1.25 + l, H); q.lineTo(x - w * .25 + l, H); q.fill(); } }
    const F = q.createLinearGradient(0, H * .5, 0, H); F.addColorStop(0, 'rgba(13,27,23,0)'); F.addColorStop(1, 'rgba(9,20,17,.75)'); q.fillStyle = F; q.fillRect(0, 0, W, H); });
  canvas($(S.box, '.bg'), W, H).drawImage(bg, 0, 0, W, H);
  let f = C.f0, open = false, page = 0, pk = 1;
  // 羽片：1枚ごとにも小さく巻いていて、軸がのびた後から、付け根の順にほどける
  const PN = Math.floor(C.L * .86 / C.gap), tone = [...Array(12)].map((_, i) => [mix('#5c8a45', '#c6da7c', i / 11), mix('#3f6b3a', '#9dbb5c', i / 11)]);
  function pinna(i, sd){ const u = .13 + .86 * (i + (sd > 0 ? .5 : 0)) / PN, s = u * C.L, q = clamp((f * C.L - s - 20) / (small ? 120 : 170)), k = q * q * (3 - 2 * q), prof = Math.pow(sm(.1, .36, u), .8) * Math.pow(1 - u, .62) * 1.36 + .07, len = C.pin * prof * lerp(.6, 1, k), M = len > 26 ? 11 : 7, n = Math.min(N, Math.round(u * N)), ink = tone[Math.min(11, Math.floor(u * 12))][sd > 0 ? 1 : 0];
    if (k > 0 && k < 1) return leaf(g, X[n], Y[n], A[n], len, M, k, sd, ink); const key = i * 4 + (sd > 0 ? 2 : 0) + k, z = k ? len * 1.2 + 3 : len * .8 + 3, s2 = pic[key] || (pic[key] = layer(z * 2, z * 2, (q) => { q.lineCap = 'round'; leaf(q, z, z, 0, len, M, k, sd, ink); })); g.save(); g.translate(X[n], Y[n]); g.rotate(A[n]); g.drawImage(s2, -z, -z, s2.width / DPR(), s2.height / DPR()); g.restore(); }
  // ほどけている途中の羽片だけを毎回えがき、巻いたまま・開ききった物は、先に描いた絵を回して置く
  const pic = {}; function leaf(g, x, y, a0, len, M, k, sd, ink){ let th = a0 + sd * lerp(.9, 1.12, k); const st = len / M; g.beginPath();
    for (let j = 1; j <= M; j++){ const v = j / M; th -= sd * ((1 - k) * 9.5 * v / M + k * .045); x += Math.cos(th) * st; y += Math.sin(th) * st; const w = len * .19 * Math.pow(1 - v, .55) * Math.min(1, v * 5) * lerp(.8, 1, k) + .3; for (const e of [-1, 1]){ g.moveTo(x, y); g.lineTo(x + Math.cos(th + e * 1.05) * w, y + Math.sin(th + e * 1.05) * w); } } g.lineWidth = Math.max(1.1, st * .74); g.strokeStyle = ink; g.stroke(); }
  // 項目の場所は、開ききった時の軸から決める
  curve(1.05, 0); const spot = li.map((_, i) => { const u = lerp(C.i0, C.i1, i / (li.length - 1)), n = Math.round(u * N), o = C.pin * Math.pow(1 - u, .62) * 1.3 + (small ? 17 : 18) + (small ? 14 : 32) * Math.pow(u, 6); return { u, x:X[n] + Math.sin(A[n]) * o, y:Y[n] - Math.cos(A[n]) * o - (small && !i ? 10 : 0) }; });
  li.forEach((l, i) => { l.style.left = spot[i].x + 'px'; l.style.top = spot[i].y + 'px'; });
  function set(v, back){ if (open === v) return; open = v; tg.setAttribute('aria-expanded', v); $(tg, 'span').textContent = v ? 'とじる' : '案内をひらく'; const a = f, z = v ? 1.24 : C.f0; pg.inert = v; ul.inert = !v; S.go('f', v ? 1900 : 620, (k) => { f = lerp(a, z, k); }, { ease:v ? (u) => u < .5 ? 2 * u * u * .92 + .08 * u * 2 * .5 : 1 - Math.pow(1 - u, 2) * 2 * .92 - .08 * (1 - u) : ease.inOutCubic }); const p0 = pk; S.go('pg', v ? 320 : 480, (k) => { pk = lerp(p0, v ? 0 : 1, k); }, { delay:v ? 0 : 420 }); if (back) tg.focus(); S.kick(); }
  function show(i){ page = i; $(pg, '.hd').innerHTML = INN[i][2]; $(pg, '.tx').textContent = INN[i][3]; li.forEach((l, j) => { if (j === i - 1) l.firstChild.setAttribute('aria-current', 'page'); else l.firstChild.removeAttribute('aria-current'); }); }
  const choose = (i) => { show(i); set(false, S.byUser); S.say(`${INN[i][0]}。${INN[i][2].replace('<br>', '')}${INN[i][3]}`); };
  tg.onclick = () => { set(!open); S.say(open ? '案内を開きました。項目は6つです。' : '案内を閉じました。'); }; li.forEach((l, i) => { l.firstChild.onclick = () => choose(i + 1); });
  S.box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open){ e.stopPropagation(); set(false, true); S.say('案内を閉じました。'); } });
  let tick = 0, fd = -1; S.draw = () => { if (!S.rm && fd === f && !S.busy('f') && ++tick % 2) return; fd = f;   // 止まっている間のゆれは、1コマおきで足りる
    curve(f, S.rm ? 0 : S.t); g.clearRect(0, 0, W, H); g.lineCap = 'round'; for (let i = PN - 1; i >= 0; i--){ pinna(i, 1); pinna(i, -1); }
    const w = (i) => C.w * .5 * Math.pow(1 - i / N, .75) + .7; g.beginPath(); for (let i = 0; i <= N; i++) g.lineTo(X[i] + Math.sin(A[i]) * w(i), Y[i] - Math.cos(A[i]) * w(i)); for (let i = N; i >= 0; i--) g.lineTo(X[i] - Math.sin(A[i]) * w(i), Y[i] + Math.cos(A[i]) * w(i)); const G = g.createLinearGradient(0, H, 0, H * .3); G.addColorStop(0, '#8a7a4e'); G.addColorStop(1, '#e8ebbd'); g.fillStyle = G; g.fill();
    li.forEach((l, i) => { const k = clamp((f - spot[i].u - .03) / .1); l.style.opacity = k; l.style.transform = `translate(${(1 - k) * -12}px, -50%)`; l.style.visibility = open || k > 0 ? 'visible' : 'hidden'; }); pg.style.opacity = pk; pg.style.visibility = pk > 0 ? 'visible' : 'hidden'; tg.dataset.open = open ? 1 : 0; };
  show(0); ul.inert = true; S.reset = () => { show(0); set(false); };
  S.auto = [[1, () => S.tap(tg, () => set(true), { y:.4 })], [5.4, () => S.tap(li[3].firstChild, () => choose(4), { x:.3 })], [9.9, () => S.tap(tg, () => set(true), { y:.4 })], [12.6, () => S.tap(tg, () => { show(0); set(false); })]]; S.period = 14.6;
}); }
IT.fern = { name:'うずがほどけて開く宿の案内', en:'Fiddlehead menu', wide:true, h:430, init:fern, tags:['メニュー', '開く', '巻く', 'シダ'],
  desc:'「案内をひらく」を押すと、シダのうずが付け根の側からほどけ、うず自身は小さくなりながら先へ運ばれます。軸がのびた所の項目から、上から順に読めるようになります。もとは春のシダの若い葉で、巻いた先を最後まで守ったまま、付け根から順にのびていきます。最初に出る項目がいちばん大事、という順番が動きで伝わるので、項目の少ない宿・店・展示の案内に合います。閉じる時は約3倍の速さで、待たせません。',
  recipe:[['うず', '残りの長さが短いほど強く曲げる。となりの巻きとの間は25px（せまい画面19px）'], ['開く', '1.9秒。項目は、軸の境目が通りすぎた所から順に出る'], ['羽片', '軸に約42対（せまい画面は約53対）。1枚ごとにも巻いていて、境目が過ぎてからほどける'], ['閉じる', '0.62秒。文章は0.42秒おくれて戻る'], ['項目の場所', '開ききった軸から、外がわへ離して先に決める。文字は水平のまま、12pxだけ右へ動いて止まる'], ['ゆれ', '開いた後も、軸がごくわずかにゆれる（文字はゆれない）']],
  reduce:'ほどける途中とゆれは見せず、開いた形・閉じた形にすぐ替わります。',
  prompt:'森の中の小さな宿のサイトを作ってください。1画面で、背景は夜明け前の杉林（深い緑 #0d1b17 から #2b4d3d、うすい幹を3層）、文字は細い明朝でクリーム #fbf8ea。左下に、Canvas でえがいたシダのうずと「案内をひらく」のボタン、右に50pxの大きな一文と短い説明を置きます。押すと、うずがほどけて画面の左下から上へのび、弓なりに右下へたれる長い葉になります。計算：葉の軸（長さ940px）を300に分け、付け根から順に「角度に、曲がりを足す」をくり返して線にします。境目 f より付け根側の曲がりは、開いた形のもの（向きが −94度から33度へ、なめらかに変わる）。境目より先の曲がりは 1÷√(残りの長さ×25÷π＋9) で、これがうずになります。境目の前後26pxは、2つの曲がりをまぜます。f を0.2から1.24へ1.9秒で動かすだけで、うずが小さくなりながら先へ運ばれます。軸の両がわに、付け根から先へ短くなる羽片を約42対つけ、1枚ずつも、境目が通ってから170pxの間にほどけるようにします。色は付け根の深い緑 #5c8a45 から先の若葉色 #c6da7c、軸はクリーム。項目は「客室・食堂・湯・森の道・道のり・予約」の6つを本物のボタンにし、開いた軸の外がわに階段のように並べ、境目が通った所から順に見せます。文字は水平のままにします。項目を選ぶと、0.62秒でうずに戻り、右の一文がその内容に替わります。ボタンに aria-expanded を付け、Escape でも閉じて、選択の枠をボタンへ戻し、閉じている間の項目は inert にしてください。',
  code:`// f：ほどけた境目（0〜1）。曲がりを足していくと、線になる
function stem(f){
  let x = baseX, y = baseY, angle = openAngle(0);
  const pts = [], ds = L / N;
  for (let i = 0; i <= N; i++){
    const s = i * ds;
    pts.push([x, y, angle]);
    const open = (openAngle((i + 1) / N) - openAngle(i / N)) / ds;
    const coil = 1 / Math.sqrt((L - s) * 25 / Math.PI + 9);   // 先ほど強く巻く
    const m = smoothstep(f * L - 26, f * L + 26, s);          // 境目でまぜる
    angle += (open + (coil - open) * m) * ds;
    x += Math.cos(angle) * ds;
    y += Math.sin(angle) * ds;
  }
  return pts;
}
// 項目は、境目が通りすぎたら見せる
items.forEach(it => { it.el.style.opacity = clamp((f - it.at - .03) / .1); });` };
NOTE.fern = { source:[['うず巻きの芽（Wikipedia 英語版 Circinate vernation）：のびる先をうずの中で守り、下の側から広がる', 'https://en.wikipedia.org/wiki/Circinate_vernation'], ['シダの葉の進化・形・育ち方（PMC、英語）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3761161']], checked:CK, verify:'付け根から先へほどけることと、羽片も小さく巻いていることを借りました。本物は何日もかけてのびます。軸の曲がりの式と時間は、見本のために決めたものです。宿は架空です。' };

/* ---- 登録 ---- */
const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'ui', label:'UIに生かす', icon:'▣', intro:'ほかのタブで見た動きを、待つ・確かめる・並べる・知らせるなどの<b>画面の用事</b>に合わせて作り直しました。それぞれの説明に、もとの生き物や自然と、なぜその場面に合うかを書いています。どれも、触ると自動の実演が止まり、マウス・指・キーボードで操作できます。店・施設の名前や数値は、すべて架空です。', sections:[
{ title:'確かめる・見比べる', note:'押しまちがいや入れまちがいに、動きで気づけるようにします。', layout:'cards lg', items:pick('trap', 'flake') },
{ title:'待つ・知らせる', note:'「生きて動いている」「読んだ」「増えた」を、読むじゃまをせずに伝えます。', layout:'cards lg', items:pick('legs', 'hover', 'mimosa') },
{ title:'始める・開く・並べる', note:'何もない所から始め、必要な物を手もとへ集めます。', layout:'cards lg', items:pick('vine', 'fern', 'dune', 'seeds') },
].filter(s => s.items.length) });
const notes = {}; for (const k in NOTE) if (IT[k]) notes[IT[k].name] = NOTE[k];
VD.annotate(TABS, notes);
})();
