
/* ---------- 3. 星の敷きつめ（2D・手で割ったタイル） ---------- 12角形・6角形・4角形の敷きつめを下じきに、辺の真ん中から決まった角度で線をのばす */
items.push({ name:'星の敷きつめ：角度1つで、星が花に変わる', en:'Polygons in Contact', h:430, wide:true, tags:['2D', '敷きつめ', 'タイル', '変形'],
  desc:'色タイルの星もようが、割れもすき間もなく、別のもようへ組み替わります。変えているのは<b>「線が交わる角度」1つだけ</b>。見えない12角形・6角形・4角形の辺の真ん中から、同じ角度で2本ずつ線をのばし、ぶつかった所で止める、という昔からの作図の決まりです。角度の変化は真ん中から外へ伝わります。数字1つで全体の表情が変わるので、背景・表紙・切り替えの場面に使えます。',
  init:(el) => { let man = -99, want = 54, now = 0, inp = null;
    const off = MX.view2(el, (S) => {
      const { g, w, h } = S, nar = w < 600, s = nar ? 46 : 66, L = s * (3 + Math.sqrt(3)), D2 = PI / 180, cx = nar ? w * .5 : w * .56, cy = nar ? h * .4 : h * .5, R = rng(12), say = caption(S, '#fff');
      const shape = (n) => ({ n, f:PI / n, a:s / 2 / Math.tan(PI / n) });
      const S12 = shape(12), S6 = shape(6), S4 = shape(4), T = [];
      for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++){ const x = cx + (i + j / 2) * L, y = cy + j * L * Math.sqrt(3) / 2;
        T.push({ ...S12, x, y, r:0 }); for (const k of [0, 1, 2]){ const a = k * PI / 3; T.push({ ...S4, x:x + Math.cos(a) * L / 2, y:y + Math.sin(a) * L / 2, r:a }); }
        for (const k of [0, 1]) T.push({ ...S6, x:x + Math.cos(PI / 6 + k * PI / 3) * L / Math.sqrt(3), y:y + Math.sin(PI / 6 + k * PI / 3) * L / Math.sqrt(3), r:PI / 6 }); }
      const V = T.filter(p => p.x > -p.a * 1.42 && p.x < w + p.a * 1.42 && p.y > -p.a * 1.42 && p.y < h + p.a * 1.42); for (const p of V){ p.cs = [...Array(p.n * 2)].map((_, i) => Math.cos(p.r + i * p.f)); p.sn = [...Array(p.n * 2)].map((_, i) => Math.sin(p.r + i * p.f)); p.k = [...Array(p.n * 3 + 2)].map(() => R() * 3 | 0); p.d = Math.hypot(p.x - cx, p.y - cy); const q = p.a / Math.cos(p.f); p.kv = [...Array(p.n)].map((_, i) => { const a = p.r + (i * 2 + 1) * p.f, vx = Math.round((p.x + Math.cos(a) * q) / 4), vy = Math.round((p.y + Math.sin(a) * q) / 4), z = Math.sin(vx * 12.9 + vy * 78.2) * 4375.5; return Math.floor((z - Math.floor(z)) * 3); }); }      // 地の色は、角ごとに1つ（となりの形と同じ色になる）
      // 色：地・4角の星・6角の星・12角の花びら・内がわ・しん。手で焼いた色むらを3段ずつ
      const COL = { ground:['#14375e', '#173f69', '#112f52'], four:['#d9972b', '#e2a43c', '#cc8820'], six:['#e9e1cf', '#f2ecdd', '#dfd5bf'], petal:['#1f8f8c', '#2a9d97', '#187e7e'], mid:['#efe8d8', '#e6dcc7', '#f5f0e3'], core:['#b23a24', '#c04630', '#a23220'] };
      const FAR = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)), KEY = [[0, 34], [1.5, 54], [3.4, 54], [5.4, 71], [7.4, 71], [9.4, 44], [11.2, 44], [13, 34], [16, 34]];
      const auto = (t) => track(KEY.map(([a, b]) => [a, b, (k) => ease.outBack(ease.inOutQuad(k), .9)]), mod(t, 16)); let hist = new Float32Array(140).fill(34), hp = 0;       // 角度の記録。外へ行くほど、少し前の値を使う
      for (let i = 139; i >= 0; i--){ hp = (hp + 1) % 140; hist[hp] = auto(16 + .55 - i / 60); }
      let th = auto(.55); const spr = new Spring(th, .9, .55);
      S.sim = (dt, t) => { now = t; const hand = t - man < 7; spr.to = hand ? want : auto(t + .55); if (hand) spr.step(dt); else { spr.x = damp(spr.x, spr.to, 30, dt); spr.v = 0; } th = spr.x; hp = (hp + 1) % 140; hist[hp] = th; };
      const DEL = 1.5 * 60, at = (d) => { const q = clamp(d / FAR) * DEL, i = Math.floor(q), f = q - i; return lerp(hist[(hp - i + 280) % 140], hist[(hp - i - 1 + 280) % 140], f) * D2; };
      const rk = (a, f, th) => a * (Math.cos(f) - Math.sin(f) * Math.tan(th - f));
      const glaze = sprite(w, h, .5, (c) => { const q = c.createLinearGradient(0, 0, w, h); q.addColorStop(0, 'rgba(255,255,255,.20)'); q.addColorStop(.32, 'rgba(255,255,255,.03)'); q.addColorStop(.5, 'rgba(255,255,255,.15)'); q.addColorStop(.62, 'rgba(255,255,255,.02)'); q.addColorStop(1, 'rgba(0,10,30,.26)'); c.fillStyle = q; c.fillRect(0, 0, w, h); if (true){ const v = c.createLinearGradient(0, 0, 0, 78); v.addColorStop(0, 'rgba(8,22,42,.72)'); v.addColorStop(1, 'rgba(8,22,42,0)'); c.fillStyle = v; c.fillRect(0, 0, w, 78); } });
      // 地の色は動かないので、先に1枚描いておく
      const base = sprite(w, h, S.dpr, (c) => { c.fillStyle = COL.ground[0]; c.fillRect(0, 0, w, h); for (const { n, f, a, x, y, r, kv } of V){ const ci = 1 / Math.cos(f), pt = (rad, ang) => [x + Math.cos(r + ang) * rad, y + Math.sin(r + ang) * rad]; for (let i = 0; i < n; i++){ c.fillStyle = COL.ground[kv[i]]; c.beginPath(); c.moveTo(...pt(a, i * 2 * f)); c.lineTo(...pt(a * ci + .6, (i * 2 + 1) * f)); c.lineTo(...pt(a, (i * 2 + 2) * f)); c.lineTo(x, y); c.fill(); } } });
      const deg = document.createElement('p'); deg.className = 'mx-s-field-deg'; deg.setAttribute('aria-hidden', 'true'); S.box.append(deg);
      // 敷きつめの絵は別の1枚に描き、角度が変わった時だけ、1秒に30回まで描き直す
      const lay = document.createElement('canvas'); lay.width = Math.round(w * S.dpr); lay.height = Math.round(h * S.dpr); const lg = lay.getContext('2d'); lg.scale(S.dpr, S.dpr); let ld = -9, sig = '';
      const tiles = (g) => {
        const P = {}; for (const k in COL) P[k] = COL[k].map(() => new Path2D()); const net = new Path2D();
        for (const p of V){ const { n, f, a, x, y, cs, sn } = p, tt = at(p.d), r1 = rk(a, f, tt), big = n === 12, r2 = big ? Math.min(r1 - .5, rk(a, 2 * f, tt)) : 0, r3 = big ? rk(a, 3 * f, tt) : 0, in3 = big && r3 < r2 - 1, m = n * 2;
          const star = (z, u, v, c) => { for (let i = 0; i < c; i++){ const q = i % 2 ? v : u; i ? z.lineTo(x + cs[i] * q, y + sn[i] * q) : z.moveTo(x + cs[i] * q, y + sn[i] * q); } z.closePath(); };      // 中心から u と v の距離を、かわりばんこに結ぶ
          if (!big){ star(P[n === 6 ? 'six' : 'four'][p.k[n]], a, r1, m); star(net, a, r1, m); if (n === 6) star(P.petal[p.k[1]], r1 * .34 * .52, r1 * .34, m); continue; }
          const rc = in3 ? r3 : r2; for (let i = 0; i < n; i++){ const e = i * 2, l = (e + m - 1) % m, d = e + 1, u = (e + 2) % m, mx = x + cs[e] * a, my = y + sn[e] * a, ax = x + cs[d] * r1, ay = y + sn[d] * r1, lx = x + cs[l] * r1, ly = y + sn[l] * r1, bx = x + cs[e] * r2, by = y + sn[e] * r2, ux = x + cs[u] * r2, uy = y + sn[u] * r2;
            let z = P.petal[p.k[n + i]]; z.moveTo(mx, my); z.lineTo(ax, ay); z.lineTo(bx, by); z.lineTo(lx, ly); z = P.mid[p.k[n * 2 + i]]; z.moveTo(bx, by); z.lineTo(ax, ay); z.lineTo(ux, uy); z.lineTo(x + cs[d] * rc, y + sn[d] * rc);
            net.moveTo(bx, by); net.lineTo(lx, ly); net.lineTo(mx, my); net.lineTo(ax, ay); net.lineTo(ux, uy); }
          star(P.core[p.k[n * 3]], r2, rc, m); if (in3) star(net, r2, rc, m); const q = Math.min(r2, r3) * .42; star(P.four[p.k[n * 3 + 1]], q, q * .62, m); }
        g.drawImage(base, 0, 0, w, h); for (const k of ['six', 'petal', 'mid', 'core', 'four']) P[k].forEach((z, i) => { g.fillStyle = COL[k][i]; g.fill(z); });
        // 目地：右下に影、上に白い線
        g.lineJoin = 'miter'; g.miterLimit = 3; g.save(); g.translate(1.1, 1.4); g.strokeStyle = 'rgba(4,14,30,.42)'; g.lineWidth = nar ? 2.6 : 3.6; g.stroke(net); g.restore(); g.strokeStyle = '#f7f1e2'; g.lineWidth = nar ? 1.7 : 2.4; g.stroke(net);
        g.drawImage(glaze, 0, 0, w, h); };
      S.frame = (dt, t) => {
        const q = [0, .2, .4, .6, .8, 1].map(k => Math.round(at(FAR * k) / D2 * 12)).join(); if (q !== sig && Math.abs(t - ld) > .03){ sig = q; ld = t; tiles(lg); } g.drawImage(lay, 0, 0, w, h);
        // 交わる角度の拡大
        const r = nar ? 62 : 86, x = nar ? w - r - 16 : r + 30, y = h - r - (nar ? 16 : 26), t0 = at(0), len = r * .86; g.fillStyle = 'rgba(4,14,30,.35)'; g.beginPath(); g.arc(x + 2, y + 5, r + 5, 0, TAU); g.fill(); g.fillStyle = '#f7f1e2'; g.beginPath(); g.arc(x, y, r + 4, 0, TAU); g.fill();
        g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#e9e1cf'; g.fillRect(x - r, y - r, r * 2, r * 2); g.setLineDash([5, 5]); g.strokeStyle = '#14375e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#b23a24'; for (const q of [0, PI]){ g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * .46, q - t0, q); g.fill(); } g.strokeStyle = '#14375e'; g.lineWidth = nar ? 4 : 5; g.beginPath(); for (const q of [t0, -t0]){ const d = q > 0 ? 1 : -1, k = Math.min(r, r * .55 / Math.sin(Math.abs(q))); g.moveTo(x - d * Math.cos(q) * r, y - d * Math.sin(q) * r); g.lineTo(x + d * Math.cos(q) * k, y + d * Math.sin(q) * k); } g.stroke(); g.restore();
        const dv = Math.round(t0 / D2); deg.textContent = dv + '°'; deg.style.left = x + 'px'; deg.style.top = (y + r * .73) + 'px';
        const mv = Math.abs(hist[hp] - hist[(hp + 120) % 140]) > 1.3; say(mv ? (th > hist[(hp + 120) % 140] ? '角度を大きく：赤い中心が縮む' : '角度を小さく：赤い中心がふくらむ') : dv > 62 ? dv + '°：細い花びらの花' : dv > 49 ? dv + '°：先のとがった星' : dv > 39 ? dv + '°：角のゆるい星' : dv + '°：赤い中心が大きな花');
        if (inp && t - man >= 7 && +inp.value !== dv){ inp.value = dv; inp.nextElementSibling.textContent = dv + '°'; }
      }; },
      { still:3, cls:'mx-s-field-tile', bg:'#14375e', label:'青緑・紺・山吹・生成りのタイルの星もよう。線の交わる角度が変わると、星が細い花びらの花に組み替わる' });
    MX.panel(el, [['a', '交わる角度', 32, 74, 1, 54, v => v + '°']], (st) => { want = st.a; man = now; }); inp = el.querySelector('.mx-ctl input');
    return off; },
  recipe:[['交わる角度', '34° → 54° → 71° → 44° → 34°。1回の変化は1.5〜2秒、少しだけ行き過ぎて戻る'], ['伝わり方', '真ん中から外へ。いちばん遠い所は1.5秒遅れる'], ['下じき', '12角形・6角形・4角形の敷きつめ。1辺66px（スマホの幅では46px）'], ['時間', '1周16秒。形ができるたびに2秒ほど止めて見せる'], ['色', '地 #14375e、花びら #1f8f8c、4角の星 #d9972b、しん #b23a24、目地と星 #f7f1e2。それぞれ焼きむらを3段'], ['目地', '太さ2.4px、右下に影 1.1px・1.4px']],
  reduce:'54°の、先のとがった星の1枚で止めます。',
  prompt:`色タイルの星もようが、1つの角度だけで次々と別のもようへ変わる見本を、Canvas 2D で作ってください。1周16秒。
・下じき：正12角形・正6角形・正方形のすき間のない敷きつめ（1辺66px）。12角形の中心は、間隔 66×(3+√3) の三角の格子に並べる。下じきの線は描かない。
・作図の決まり：どの多角形も、各辺の真ん中から内側へ、辺との角度 θ で左右に2本の線をのばし、となりの辺から来た線とぶつかった所で止める。
　- 辺の真ん中までの距離を a、辺の数を n とすると、ぶつかる所は中心から a ×( cos(180°/n) − sin(180°/n) × tan(θ − 180°/n) )。
　- 12角形だけは線をさらに先へのばす。上の式の 180°/n を2倍・3倍にすると、次にぶつかる所が出る。
・θ を 34° → 54° → 71° → 44° → 34° と変える。1回1.5〜2秒、行き過ぎて少し戻る。形ができたら2秒ほど止める。
・いちばん大事なこと：全部いっぺんに変えない。真ん中の星から外へ、最大1.5秒遅れて伝わるようにする（過去の θ を覚えておき、遠い所ほど古い値を使う）。
・色：地は紺 #14375e、12角形の花びらは青緑 #1f8f8c、4角形の星は山吹 #d9972b、中心は赤茶 #b23a24、6角形の星と目地は生成り #f7f1e2。1枚ごとに濃さを3段で少し変え、手で焼いたタイルに見せる。目地には右下へ細い影、全体に斜めのつやを1枚重ねる。
・左下に丸い拡大図（半径86px）。1つの交差だけを描き、角度を赤い扇形と数字で見せる。下に「交わる角度」のつまみ（32〜74°）。
・スマホの幅では1辺46pxにし、12角形の星を1つ、画面の真ん中より上に置く。`,
  code:`// n 角形の星。a = 中心から辺の真ん中まで、th = 辺との角度
const f = Math.PI / n;
const inner = a * (Math.cos(f) - Math.sin(f) * Math.tan(th - f));
for (let i = 0; i < n; i++){
  const m = rot + i * 2 * f;                    // 辺の真ん中の向き
  path.lineTo(x + Math.cos(m) * a, y + Math.sin(m) * a);
  path.lineTo(x + Math.cos(m + f) * inner, y + Math.sin(m + f) * inner);
}
// th は中心からの距離で遅らせる：th = history[今 - 距離 / 伝わる速さ]` });
