/* 機械の動き表現集 — 歯車と時計
   歯の形はインボリュート（円でない歯車は、同じ基準ラックを転がして作った形）。回転はすべて歯数の比と接点の位置から計算する。 */
(function(){
const { TAU, clamp, lerp, inv, damp, ease, track, mod, rng } = MX, PI = Math.PI;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const involute = (a) => Math.tan(a) - a;
/* 歯車の輪郭（歯0の中心が角度0）。N:歯数, m:モジュール（基準円の半径 = N*m/2）。ha/hf:歯先・歯元の高さ, bl:すき間, n:かさ歯車の相当歯数 */
function gearPts(N, m, { ha = 1, hf = 1.25, pa = 20, bl = .06, steps = 7, n = N } = {}){
  const a = pa * PI / 180, k = n / N, rp = n * m / 2, rb = rp * Math.cos(a), ra = rp + ha * m, rf = rp - hf * m, w = PI / (2 * n) - bl / n + involute(a);
  const half = (r) => (r <= rb ? w : w - involute(Math.acos(rb / r))) * k, side = [], r0 = Math.max(rf, Math.min(rb, rp)), out = [];
  if (rf < r0) side.push([rf, half(r0) * 1.06]);
  for (let i = 0; i <= steps; i++){ const r = lerp(r0, ra, i / steps); side.push([r, Math.max(.0004, half(r))]); }
  const off = N * m / 2 - rp;
  for (let i = 0; i < N; i++){ const c = i * TAU / N; for (const [r, h] of side) out.push([(r + off) * Math.cos(c - h), (r + off) * Math.sin(c - h)]); for (let j = side.length - 1; j >= 0; j--){ const [r, h] = side[j]; out.push([(r + off) * Math.cos(c + h), (r + off) * Math.sin(c + h)]); } }
  return out;
}
// A（歯数 Na・角度 a）から見て f の方向にある B の角度。歯と溝がぴったり向かい合う位置を返す。inner は A が内歯車のとき
const mesh = (Na, a, Nb, f) => f + PI - PI / Nb + (f - a) * Na / Nb;
const meshIn = (Na, a, Nb, f) => f - (f - a) * Na / Nb;
const dOf = (pts, k = 1) => 'M' + pts.map(([x, y]) => (x * k).toFixed(2) + ' ' + (y * k).toFixed(2)).join('L') + 'Z';
const circ = (r, x = 0, y = 0) => `M${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}Z`;
const poly = (g, pts, close = true) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); };
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
// 3D の形：角の立つ所は残し、なめらかな所だけ面の向きをならす
function crease(T, geo, deg = 32){
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = p.count, cos = Math.cos(deg * PI / 180), F = new Float32Array(n), A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), nor = [], map = new Map(), out = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 3){ A.fromBufferAttribute(p, i); B.fromBufferAttribute(p, i + 1).sub(A); C.fromBufferAttribute(p, i + 2).sub(A); nor.push(B.clone().cross(C)); }
  const un = nor.map(v => v.clone().normalize()), key = (i) => Math.round(p.getX(i) * 2e4) + ',' + Math.round(p.getY(i) * 2e4) + ',' + Math.round(p.getZ(i) * 2e4);
  for (let i = 0; i < n; i++){ const k = key(i); let l = map.get(k); if (!l) map.set(k, l = []); l.push(i / 3 | 0); }
  for (let i = 0; i < n; i++){ const f = i / 3 | 0; A.set(0, 0, 0); for (const j of map.get(key(i))) if (un[j].dot(un[f]) > cos) A.add(nor[j]); A.normalize(); out[i * 3] = A.x; out[i * 3 + 1] = A.y; out[i * 3 + 2] = A.z; }
  g.setAttribute('normal', new T.BufferAttribute(out, 3)); return g;
}
// 輪郭（外側と穴）を押し出した板。中心の面が z=0
function plate(T, outer, holes, depth, bevel = .01, deg = 32){
  const s = outer.isShape ? outer : new T.Shape(outer.map(([x, y]) => new T.Vector2(x, y))); (holes || []).forEach(h => s.holes.push(h.isPath ? h : new T.Path(h.map(([x, y]) => new T.Vector2(x, y)))));
  const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled:bevel > 0, bevelSize:bevel, bevelThickness:bevel, bevelSegments:1, bevelOffset:-bevel, curveSegments:48 }); g.translate(0, 0, -depth / 2); return crease(T, g, deg);
}
const ringPts = (r, n = 64, x = 0, y = 0) => Array.from({ length:n }, (_, i) => [x + r * Math.cos(i / n * TAU), y + r * Math.sin(i / n * TAU)]);
// 輪の中のくりぬき（腕の間の窓）。k 本の腕、内半径 a・外半径 b・腕の太さ w
function windows(k, a, b, w, seg = 10){ return Array.from({ length:k }, (_, i) => { const c = i * TAU / k, o = [], ga = Math.asin(Math.min(.95, w / 2 / a)), gb = Math.asin(w / 2 / b), e = TAU / k; for (let j = 0; j <= seg; j++) { const t = lerp(c + gb, c + e - gb, j / seg); o.push([b * Math.cos(t), b * Math.sin(t)]); } for (let j = seg; j >= 0; j--){ const t = lerp(c + ga, c + e - ga, j / seg); o.push([a * Math.cos(t), a * Math.sin(t)]); } return o; }); }

const items = [];

/* ---------- 遊星歯車（4色刷りのポスター・SVG） ---------- */
items.push({ name:'遊星歯車：止める輪で変わる', en:'Planetary Gear Set', h:460, tags:['SVG', '基本', '回転の比'],
  desc:'真ん中の太陽歯車、まわりを回る3枚の遊星歯車、外の内歯車。このうち<b>1つを止める</b>と、残りの2つの速さと向きが決まります。止めた部品が黒く変わるので、同じ歯車が3通りの変速機になる様子が見えます。切り替えのつまみや、親と子で速さの違う読み込み中の絵に使えます。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { box, w, h } = S, NS = 18, NP = 21, NR = 60, wide = w > 640, fs = wide ? Math.min(92, w * .11) : w > 420 ? 60 : 46, R0 = wide ? Math.min(h * .455, w * .27) : Math.min(w * .435, (h - fs * .92 - 74) / 1.97), m = R0 / 35.4, cx = wide ? R0 * 1.12 + Math.max(18, w * .07) : w / 2, cy = wide ? h / 2 : h - 12 - R0 * .986;
    const C = { paper:'#f4ecd9', red:'#e24a2c', yel:'#efb52e', teal:'#1f7a80', blue:'#2c5fb3', ink:'#1c1a1e' }, rs = NS * m / 2, rp = NP * m / 2, rr = NR * m / 2, ro = rr + m * 4.9;
    const planet = (i) => `<g data-p="${i}"><path d="${dOf(gearPts(NP, m, { bl:.12 }))}${circ(rp * .2)}${[0, 1, 2].map(k => circ(rp * .17, rp * .56 * Math.cos(k * TAU / 3 + .5), rp * .56 * Math.sin(k * TAU / 3 + .5))).join('')}" fill="${C.yel}" fill-rule="evenodd"/></g>`;
    const shoe = (a) => `<path transform="rotate(${a})" d="M${ro + 1} ${-ro * .2}Q${ro * 1.035} 0 ${ro + 1} ${ro * .2}L${ro * 1.1} ${ro * .2}L${ro * 1.1} ${-ro * .2}Z" />`;
    box.insertAdjacentHTML('beforeend', `<svg class="mx-m-gear-svg" viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect width="${w}" height="${h}" fill="${C.paper}"/>
      <g transform="translate(${cx} ${cy})"><circle r="${rr}" fill="#fffaf0"/>
      <g data-k="ring"><path d="${circ(ro)}${dOf(gearPts(NR, m, { ha:1.25, hf:1, bl:-.12 }))}" fill-rule="evenodd"/>${Array.from({ length:12 }, (_, i) => `<circle r="${m * .75}" cx="${(rr + m * 3.1) * Math.cos(i * TAU / 12)}" cy="${(rr + m * 3.1) * Math.sin(i * TAU / 12)}" fill="${i ? C.paper : C.yel}"/>`).join('')}</g>
      ${[0, 1, 2].map(planet).join('')}
      <g data-k="arm"><path d="${(() => { const a = rs + rp, q = rp * .34; let s = ''; for (let i = 0; i < 3; i++){ const c = i * TAU / 3, d = c + TAU / 3, X = a * Math.cos(c), Y = a * Math.sin(c); s += (i ? 'L' : 'M') + (X + q * Math.cos(c - PI / 2.2)) + ' ' + (Y + q * Math.sin(c - PI / 2.2)) + `A${q} ${q} 0 0 1 ` + (X + q * Math.cos(c + PI / 2.2)) + ' ' + (Y + q * Math.sin(c + PI / 2.2)) + `Q${rs * .62 * Math.cos((c + d) / 2)} ${rs * .62 * Math.sin((c + d) / 2)} ` + (a * Math.cos(d) + q * Math.cos(d - PI / 2.2)) + ' ' + (a * Math.sin(d) + q * Math.sin(d - PI / 2.2)); } return s + 'Z'; })()}"/></g>
      <g data-k="sun"><path d="${dOf(gearPts(NS, m, { bl:.12 }))}"/><circle r="${rs * .3}" fill="${C.paper}"/><circle cx="${rs * .6}" r="${rs * .13}" fill="${C.paper}"/></g>
      <path data-t fill="none" stroke="${C.ink}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><circle data-pen r="${m * .95}" fill="${C.ink}" stroke="${C.paper}" stroke-width="1.5"/>
      <g data-shoe fill="${C.ink}">${shoe(0)}${shoe(180)}</g></g>
      ${(() => { // 数字と凡例：広い画面は右、狭い画面は歯車の上に積む（どちらも全部見せる）
        const x = wide ? cx + ro * 1.1 + w * .04 : Math.max(14, (w - fs * 3.05 - 130) / 2), y = wide ? h * .43 : 20 + fs * .92, ly = wide ? h * .78 : y + 24, tx = wide ? x : x + fs * 3.05, k = wide ? 17 : 13;
        return `<g fill="${C.ink}" font-family='${FONT}' font-weight="700"><text data-c x="${x}" y="${y - fs * .92}" font-size="${k}"></text><text data-n x="${x - 2}" y="${y}" font-size="${fs}" font-weight="900" letter-spacing="-2"></text><text data-a x="${tx}" y="${wide ? y + 34 : y - 20}" font-size="${k}"></text><text data-b x="${tx}" y="${wide ? y + 60 : y}" font-size="${wide ? 15 : 12}" font-weight="500"></text>
        ${[['sun', '中央', 0], ['arm', '腕', 84], ['ring', '外の輪', 152]].map(([n, t, d], i) => `<g transform="translate(${wide ? x + 7 + d * 1.25 : x + 6 + d} ${ly})"><circle r="7" data-l="${n}"/><text x="13" y="4.5" font-size="${wide ? 14 : 12.5}">${t}<tspan data-s="${n}" font-weight="900"></tspan></text></g>`).join('')}</g>`; })()}</svg>`);
    const svg = box.querySelector('svg.mx-m-gear-svg'), q = (s) => svg.querySelector(s), P = [0, 1, 2].map(i => q(`[data-p="${i}"]`)), arm = q('[data-k=arm]'), sun = q('[data-k=sun]'), ring = q('[data-k=ring]'), tr = q('[data-t]'), pen = q('[data-pen]'), sh = [...q('[data-shoe]').children];
    const base = { sun:C.red, arm:C.blue, ring:C.teal }, lum = { sun:0, arm:0, ring:1 }, mix = (a, b, k) => { const f = (x) => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = f(a), B = f(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k)))})`; };
    let s = .1, c = -PI / 2, ws = 0, wc = 0, mode = -1, pts = [], gap = 0;
    const M = [['ring', 3.1, 3.1 * NS / (NS + NR), 1 + NR / NS, '中央', '腕', '同じ向きにゆっくり'], ['sun', 0, 1.15, (NS + NR) / NR, '外の輪', '腕', '同じ向きに少し遅く'], ['arm', 3.1, 0, NR / NS, '中央', '外の輪', '向きは逆になる']];
    S.sim = (dt, t) => {
      const want = !st || st.m === 0 ? Math.floor(t / 6) % 3 : st.m - 1; if (want !== mode){ mode = want; gap = .55; }
      gap -= dt; const o = M[mode], go = gap > 0 ? 0 : 1; ws = damp(ws, o[1] * go, gap > 0 ? 9 : 3.2, dt); wc = damp(wc, o[2] * go, gap > 0 ? 9 : 3.2, dt); s += ws * dt; c += wc * dt;
      for (const k in lum) lum[k] = damp(lum[k], M[mode][0] === k ? 1 : 0, 9, dt);
      const p0 = mesh(NS, s, NP, c), X = (rs + rp) * Math.cos(c) + rp * .5 * Math.cos(p0), Y = (rs + rp) * Math.sin(c) + rp * .5 * Math.sin(p0); if (gap > 0 && gap < .1) pts = []; if (gap <= 0) pts.push([X, Y]); if (pts.length > 700) pts.shift(); S.pen = [X, Y];
    };
    S.sim(0, 0);     // 最初の1コマから数字を出す
    S.frame = () => {
      const D = 180 / PI; let r = 0; P.forEach((g, i) => { const f = c + i * TAU / 3, p = mesh(NS, s, NP, f); if (!i) r = f - (f - p) * NP / NR; g.setAttribute('transform', `translate(${(rs + rp) * Math.cos(f)} ${(rs + rp) * Math.sin(f)}) rotate(${p * D})`); });
      sun.setAttribute('transform', `rotate(${s * D})`); arm.setAttribute('transform', `rotate(${c * D})`); ring.setAttribute('transform', `rotate(${r * D})`);
      for (const [k, g] of [['sun', sun], ['arm', arm], ['ring', ring]]) g.firstElementChild.setAttribute('fill', mix(base[k], C.ink, lum[k])), q(`[data-l=${k}]`).setAttribute('fill', base[k]), q(`[data-s=${k}]`).textContent = mode >= 0 && M[mode][0] === k ? ' 停止' : '';
      sh.forEach((e, i) => { e.setAttribute('transform', `translate(${(i ? -1 : 1) * lerp(m * 3, 0, ease.outBack(clamp(lum.ring)))} 0) rotate(${i * 180})`); e.setAttribute('opacity', clamp(lum.ring * 3)); });
      if (S.pen){ pen.setAttribute('cx', S.pen[0]); pen.setAttribute('cy', S.pen[1]); } tr.setAttribute('d', pts.length > 1 ? 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') : '');
      if (mode >= 0){ const o = M[mode]; q('[data-c]').textContent = o[4] + 'が'; q('[data-n]').textContent = o[3].toFixed(2) + '回'; q('[data-a]').textContent = (wide ? 'まわると、' : '→ ') + o[5] + 'が1回'; q('[data-b]').textContent = wide ? '（' + o[6] + '）' : o[6]; }
    };
  }, { label:'遊星歯車。止める部品を替えると、残りの歯車の速さと向きが変わる', still:5.8, cls:'mx-m-gear-planet' }); st = MX.panel(el, [['m', '止める部品', ['自動', '外の輪を止める', '中央を止める', '腕を止める'], 0]]); return stop; },
  recipe:[['歯数', '太陽18・遊星21（3枚）・内歯60'], ['減速比', '1 + 60÷18 = 4.33（外の輪を止めたとき）'], ['時間', '止める部品は6秒ごとに交代。替わり目は0.55秒止まってから加速'], ['色', '中央は朱 #e24a2c・遊星は黄 #efb52e・腕は青 #2c5fb3・外の輪は青緑 #1f7a80・止めた部品は墨 #1c1a1e']],
  reduce:'外の輪を止めた状態の1枚で止めます。「▶ 動かす」で動きます。',
  prompt:`遊星歯車の動く図を SVG で作ってください。紙色 #f4ecd9 の上に、4色刷りのポスターのような平らな塗りで描きます（中央は朱 #e24a2c、遊星は黄 #efb52e、腕は青 #2c5fb3、外の輪は青緑 #1f7a80）。色は重ねても混ぜず、凡例と同じ色に見えるようにします。
・歯数は 太陽18、遊星21を3枚（120度おき）、外の内歯車60。モジュールは共通で、歯の形は圧力角20度のインボリュート。
・位置の計算：太陽の角度 s と腕の角度 c を持ち、遊星の角度は「歯と溝が向かい合う」条件 f + π − π/21 + (f − s)×18/21（f は腕の向き）から毎フレーム求める。内歯車も遊星から逆算し、別々に回さない。
・モード3つ：外の輪を止める（中央4.33回で腕1回）／中央を止める（外の輪1.3回で腕1回）／腕を止める（中央3.33回で外の輪1回、逆向き）。6秒ごとに交代し、替わり目は0.55秒止まってから、ゆっくり加速する。
・止まっている部品だけを墨色 #1c1a1e に変え、外の輪には左右からブレーキの板を当てる。凡例の丸は元の色のままにし、止まっている部品の名前の横に「停止」と書く。
・遊星の中心から半径の半分だけ離れた1点の通り道を、細い墨の線で残す（点は1/60秒ごとの計算の中で足し、画面が遅れても角ばらせない）。
・「中央が 4.33回 まわると、腕が1回」のように、比を大きな数字で添える。幅の狭い画面では、数字と凡例を歯車の上に積むように並べ替えて、全部見せる。`,
  code:`const mesh = (Na, a, Nb, f) => f + Math.PI - Math.PI / Nb + (f - a) * Na / Nb; // かみ合う相手の角度
planets.forEach((g, i) => {
  const f = arm + i * Math.PI * 2 / 3;            // 腕の先の向き
  const p = mesh(18, sun, 21, f);                 // 遊星の自転
  if (i === 0) ring = f - (f - p) * 21 / 60;      // 内歯車は遊星から決まる
  g.setAttribute('transform', \`translate(\${R * Math.cos(f)} \${R * Math.sin(f)}) rotate(\${p * 180 / Math.PI})\`);
});` });

/* ---------- 波動歯車（3D・たわむ歯車） ---------- */
items.push({ name:'波動歯車：たわんで減速する', en:'Strain Wave Gear', h:320, tags:['3D', '変形', '回転の比'],
  desc:'だ円の芯が、うすい金属の歯車を<b>内側から押し広げながら</b>回ります。外の輪とかみ合うのは、いちばん広がった両はしの2か所だけ。歯が2枚少ないので、芯が1周しても、たわむ歯車は逆向きに2枚分しか進みません。点線は、たわむ前の円。黄色は、いまかみ合っている所です。かたい物がやわらかく波打つ、意外な動きです。',
  init:(el) => MX.view3(el, (S) => {
    const { T } = S, H = PI / 2, Nc = 22, Nf = 20, RC = 1.5, m = 2 * RC / Nc, rf = Nf * m / 2, w0 = m, steel = S.mat(0x59646b, .34, .8), flex = S.mat(0xffffff, .36, .3, { side:T.DoubleSide, vertexColors:true }), ivory = S.mat(0xf3ecdc, .42), ball = S.mat(0xe3e7ea, .12, 1), dark = S.mat(0x23292d, .55, .3), root = S.group(); root.position.y = 1.98; root.rotation.y = 0;
    const TH = { ha:.72, hf:.95, pa:28, bl:.1 };
    // 外の輪（内側に42枚）。上の右を切り欠いて中を見せる必要はないので、面取りした厚い輪にする
    const D = .5, outer = ringPts(1.93, 120), hole = gearPts(Nc, m, { ha:.95, hf:.72, pa:28, bl:-.1 }), cs = S.add(plate(T, outer, [hole.slice().reverse()], D, .02, 28), steel, root); for (let i = 0; i < 12; i++){ const a = (i + .5) * TAU / 12, b = S.cyl(.062, .06, dark, 6, root); b.rotation.x = H; b.position.set(1.725 * Math.cos(a), 1.725 * Math.sin(a), D / 2 + .035); }
    { const f = S.box3(2.5, .16, .95, dark, .04, root); f.position.set(0, -1.9, 0); }
    // たわむ歯車：歯のある口から、奥の底まで続くうすいカップ。奥へ行くほど、たわみは0に近づく
    const P = gearPts(Nf, m, { ...TH, steps:4 }), M = P.length, TI = .062, zs = [D / 2 + .03, D / 2 + .03, -D / 2 - .02, -D / 2 - .06, -1.0, -1.55, -1.62], pol = P.map(([x, y]) => [Math.hypot(x, y), Math.atan2(y, x)]), rin = rf - .95 * m - TI, rows = [];
    // 行：[輪郭の種類, z, たわみの割合]。t=歯のある外側 / i=内側 / o=歯のない外側
    const zf = (z) => clamp((z + 1.62) / (1.62 + D / 2)); rows.push(['i', -1.55], ['i', -D / 2], ['i', D / 2 + .03], ['t', D / 2 + .03], ['t', -D / 2 - .02], ['o', -D / 2 - .02], ['o', -1.62], ['c', -1.62]);
    const geo = new T.BufferGeometry(), nV = rows.length - 1, pos = new Float32Array(nV * M * 6 * 3); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(pos.length), 3)); { const c0 = new T.Color(0xe4531f), c1 = new T.Color(0x1f6fff), col = new Float32Array(pos.length), per = M / Nf; for (let i = 0; i < pos.length / 3; i++){ const row = Math.floor(i / 6 / M), j = Math.floor(i / 6) % M, c = j < per && row >= 2 && row < 5 ? c1 : c0; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; } geo.setAttribute('color', new T.BufferAttribute(col, 3)); } const fx = S.add(geo, flex, root); fx.frustumCulled = false; const ro = rin + TI, X = new Float32Array(rows.length * M), Yy = new Float32Array(rows.length * M), nor = geo.attributes.normal.array;
    const deform = (r, a, th, k) => { const q = a + th.f, dr = w0 * k * Math.cos(2 * (q - th.g)), v = -w0 / (2 * rf) * k * Math.sin(2 * (q - th.g)), R = r + dr, A = q + v; return [R * Math.cos(A), R * Math.sin(A)]; };
    { const k = S.add(plate(T, [[-.09, -.13], [.09, -.13], [0, .05]].map(([x, y]) => [-y, x]), null, .03, 0), S.mat(0xfff3d6, .5), root); k.position.set(1.7, 0, D / 2 + .02); k.rotation.z = PI; }
    // たわむ前の真円（点線）と、かみ合う2か所の印
    { const ND = 44, R = rin + TI / 2, dm = new T.InstancedMesh(new T.BoxGeometry(R * TAU / ND * .56, .034, .012), new T.MeshBasicMaterial({ color:0x17201f }), ND), q = new T.Matrix4(), z = new T.Matrix4(); for (let i = 0; i < ND; i++){ const a = i * TAU / ND; q.makeRotationZ(a + H).setPosition(R * Math.cos(a), R * Math.sin(a), D / 2 + .075); dm.setMatrixAt(i, q); } root.add(dm); }
    const mark = S.group(root); for (const s of [0, PI]){ const A = .26, o = [], n = 14; for (let i = 0; i <= n; i++){ const a = lerp(-A, A, i / n) + s; o.push([1.905 * Math.cos(a), 1.905 * Math.sin(a)]); } for (let i = n; i >= 0; i--){ const a = lerp(-A, A, i / n) + s; o.push([1.82 * Math.cos(a), 1.82 * Math.sin(a)]); } const k = S.add(plate(T, o, null, .02, 0), S.mat(0xffc83a, .5, 0, { emissive:0x6a4400 }), mark); k.position.z = D / 2 + .012; k.castShadow = false; }
    // だ円の芯（黒い印つき）と、玉
    const cam = S.group(root), rc = rin - .2, el2 = (k) => Array.from({ length:96 }, (_, i) => { const a = i / 96 * TAU, R = k + w0 * Math.cos(2 * a), A = a - w0 / (2 * k) * Math.sin(2 * a); return [R * Math.cos(A), R * Math.sin(A)]; });
    S.add(plate(T, el2(rc), [ringPts(.17, 32), ringPts(.13, 24, 0, .52), ringPts(.13, 24, 0, -.52)], .34, .03), ivory, cam); for (const s of [-1, 1]){ const a = S.box3(rc + w0 - .42, .075, .02, dark, 0, cam); a.position.set(s * (.3 + (rc + w0 - .42) / 2), 0, .2); } const ax = S.cyl(.165, 2.6, ball, 32, cam); ax.rotation.x = H; ax.position.z = -.95; { const k = S.box3(.08, .07, .5, dark, .01, cam); k.position.set(0, .17, .05); }
    const NB = 24, balls = new T.InstancedMesh(new T.SphereGeometry(.088, 24, 16), ball, NB), M4 = new T.Matrix4(); balls.castShadow = true; root.add(balls);
    const TURN = 5, cO = new T.Color(0xe4531f), cW = new T.Color(0x1f6fff), cY = new T.Color(0xffc83a), cc = geo.attributes.color.array, per = M / Nf, tmp = new T.Color(); S.frame = (dt, t) => {
      const g = -t * TAU / TURN + .5, th = { g, f:-g * (Nc - Nf) / Nf }; cam.rotation.z = g; mark.rotation.z = g;                       // 芯1周で、逆向きに歯2枚分
      rows.forEach(([k, z], i) => { const kk = k === 'c' ? 0 : zf(z); for (let j = 0; j < M; j++){ const r = k === 't' ? pol[j][0] : k === 'i' ? rin : k === 'o' ? ro : .16, [x, y] = deform(r, pol[j][1], th, kk); X[i * M + j] = x; Yy[i * M + j] = y; } });
      let o = 0; const put = (i, j, nx, ny, nz) => { pos[o] = X[i * M + j]; pos[o + 1] = Yy[i * M + j]; pos[o + 2] = rows[i][1]; nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz; o += 3; };
      for (let i = 0; i < nV; i++){ const A = rows[i], B = rows[i + 1], flat = Math.abs(A[1] - B[1]) < 1e-6, smooth = !flat && A[0] !== 't', sg = A[0] === 'i' ? -1 : 1; for (let j = 0; j < M; j++){ const j1 = (j + 1) % M; let n0, n1; if (flat){ const z = i === 2 ? 1 : -1; n0 = n1 = [0, 0, z]; } else if (smooth){ const q = (u) => { const l = Math.hypot(X[i * M + u], Yy[i * M + u]) || 1; return [sg * X[i * M + u] / l, sg * Yy[i * M + u] / l, 0]; }; n0 = q(j); n1 = q(j1); } else { const dx = X[i * M + j1] - X[i * M + j], dy = Yy[i * M + j1] - Yy[i * M + j], l = Math.hypot(dx, dy) || 1; n0 = n1 = [dy / l, -dx / l, 0]; }
        put(i, j, ...n0); put(i + 1, j, ...n0); put(i, j1, ...n1); put(i, j1, ...n1); put(i + 1, j, ...n0); put(i + 1, j1, ...n1); } }
      // かみ合っている歯だけ、黄色に光らせる（1枚目の歯は、逆回りの目印として青）
      const hot = Array.from({ length:M }, (_, j) => clamp((Math.cos(2 * (pol[j][1] + th.f - g)) - .72) / .2)); for (let i = 1; i < 4; i++) for (let j = 0; j < M; j++){ const kk = i === 1 ? 0 : 1; for (let v = 0; v < 6; v++){ const J = v === 2 || v === 3 || v === 5 ? (j + 1) % M : j, inner = i === 2 && (v === 0 || v === 2 || v === 3); tmp.copy(j < per && i >= 2 ? cW : cO).lerp(cY, inner || j < per ? 0 : hot[J] * kk); const p = ((i * M + j) * 6 + v) * 3; cc[p] = tmp.r; cc[p + 1] = tmp.g; cc[p + 2] = tmp.b; } } geo.attributes.color.needsUpdate = true;
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
      for (let i = 0; i < NB; i++){ const a = i * TAU / NB + g * .5, [x, y] = (() => { const q = a, r = rin - .1, dr = w0 * Math.cos(2 * (q - g)), v = -w0 / (2 * rf) * Math.sin(2 * (q - g)); return [(r + dr) * Math.cos(q + v), (r + dr) * Math.sin(q + v)]; })(); M4.makeTranslation(x, y, .06); balls.setMatrixAt(i, M4); } balls.instanceMatrix.needsUpdate = true;
    };
  }, { cam:[.75, 2.45, 7.9], target:[0, 1.95, 0], fov:32, fit:1.12, floor:.2, env:.5, sun:2.5, sunAt:[-4, 6, 5], shadow:4, bg:'radial-gradient(circle at 42% 38%, #eef1ec, #c5d3cf 78%)', label:'だ円の芯が、うすい歯車を押し広げながら回り、両はしの2か所だけがかみ合う', still:1.3 }),
  recipe:[['歯数', '外の輪22・たわむ歯車20（2枚少ない）。本物の歯はもっと細かい。少なくすると、たわみが大きく見える'], ['時間', '芯は5秒で1周。たわむ歯車は逆向きに10分の1（1周50秒）'], ['変形', '半径 + 歯1モジュール分 × cos2θ。長さが変わらないよう、横にも半分ずらす。長い方は短い方の約1.2倍'], ['玉', '24個。芯の半分の速さで回る'], ['色', 'たわむ歯車 #e4531f・外の輪 #59646b・芯 #f3ecdc・かみ合い #ffc83a']],
  reduce:'だ円の長い方が斜めを向いた1枚で止めます。',
  prompt:`産業用ロボットの関節などに使われる「波動歯車」の動きを three.js で作ってください。背景は明るい灰緑、ほぼ正面のカメラ（形の変化が主役なので、斜めにしすぎない）。
・部品は外から：固定の厚い鋼の輪（内側に歯22枚、#59646b）→ うすいカップ形の朱色の歯車（外側に歯20枚、#e4531f）→ 玉24個 → 生成りのだ円の芯 #f3ecdc。
・歯は大きめ（22枚と20枚）にする。たわみの大きさは歯の大きさで決まるので、歯が細かいと、ただの円に見えてしまう。
・芯は5秒で1周の一定の速さ。朱色の歯車は芯に押されて毎フレーム形が変わる：半径 = 元の半径 + m×cos(2(θ−芯の角度))、横のずれ = −m/2×sin(2(θ−芯の角度))（m は歯の大きさ=モジュール）。こうすると周の長さが変わらない。
・歯がかみ合うのは、だ円の長い方の両はしだけ。短い方では歯が完全に離れて見えること。
・芯が1周すると、朱色の歯車は逆向きに 2/20 周だけ回る。歯を1枚だけ青 #1f6fff に塗り、外の輪にも三角の印を付けて、ゆっくりした逆回りが分かるようにする。
・たわむ前の真円を黒い点線で重ねる。かみ合っている歯は黄色 #ffc83a に光らせ、外の輪のふちにも、だ円の長い方といっしょに回る黄色い印を2つ付ける。芯には長い方に沿って黒い線を引く。
・カップの奥の底は変形させず、口へ近づくほどたわみを大きくする。`,
  code:`const g = -t * Math.PI * 2 / 5;              // 芯の角度
const f = -g * (22 - 20) / 20;               // たわむ歯車は逆へ、2/20だけ
for (const p of points){                     // 輪郭の点を毎フレーム動かす
  const a = p.angle + f, u = 2 * (a - g);
  const r = p.radius + m * Math.cos(u) * p.k; // k：口で1、底で0
  const b = a - m / (2 * R) * Math.sin(u) * p.k;
  p.x = r * Math.cos(b); p.y = r * Math.sin(b);
}` });

/* ---------- 差動装置（3D） ---------- */
// かさ歯車。円すいの頂点が原点、軸は +z、歯は z>0 の側。N:歯数 rp:外端の基準円の半径 delta:基準円すいの角度 face:歯の長さ（母線に対する割合）
function bevelGeo(T, N, rp, delta, face, { back = .1, bore = 0, bl = .06, ha = .95, hf = 1.15 } = {}){
  const nv = N / Math.cos(delta), m = 2 * rp / N, P = gearPts(N, m, { n:nv, ha, hf, bl, steps:5 }), M = P.length, sd = Math.sin(delta), cd = Math.cos(delta), L = rp / sd, pos = [];
  const at = ([x, y], k) => { const r = Math.hypot(x, y), dr = r - rp, q = (rp + dr * cd) * k / r; return [x * q, y * q, (L * cd - dr * sd) * k]; };
  const O = P.map(p => at(p, 1)), I = P.map(p => at(p, 1 - face)), zb = Math.max(...O.map(p => p[2])) + back * rp, zi = Math.max(...I.map(p => p[2])), rb = rp * .8, tri = (a, b, c) => pos.push(...a, ...b, ...c), quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  for (let i = 0; i < M; i++){ const j = (i + 1) % M, a0 = Math.atan2(P[i][1], P[i][0]), a1 = Math.atan2(P[j][1], P[j][0]), c = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z];
    quad(I[i], I[j], O[j], O[i]); quad(O[i], O[j], c(rb, a1, zb), c(rb, a0, zb)); const ri = Math.max(bore, .001); quad(c(rb, a0, zb), c(rb, a1, zb), c(ri, a1, zb), c(ri, a0, zb)); const rj = Math.max(ri, rp * (1 - face) * .8); quad(I[j], I[i], c(rj, a0, zi), c(rj, a1, zi)); if (rj > ri) quad(c(rj, a1, zi), c(rj, a0, zi), c(ri, a0, zi), c(ri, a1, zi)); if (bore) quad(c(ri, a0, zi), c(ri, a0, zb), c(ri, a1, zb), c(ri, a1, zi)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); return crease(T, g, 30);
}
items.push({ name:'差動装置：曲がると左右がずれる', en:'Differential Gear', h:420, wide:true, tags:['3D', '回転の比', '力を分ける'],
  desc:'エンジンの力は、まず真ん中の<b>かご</b>を回します。まっすぐ進む間は中の小さな真鍮の歯車は自転せず、左右の車輪は同じ速さ。曲がり始めると小さな歯車が自転して、内側が遅れた分だけ外側が速く回ります。車輪の太い帯（左は青、右は朱、1本だけ白）を見比べると、曲がる間だけ左右の回り方がずれていきます。上の棒は左右の速さの分け前で、<b>全体の長さはいつも同じ</b>。「合計はそのまま、配り方だけ変わる」動きの手本です。',
  init:(el) => { let st; const stop = MX.view3(el, (S) => {
    const { T } = S, H = PI / 2, steel = S.mat(0x8f979c, .32, .85), dark = S.mat(0x3a4045, .5, .6), brass = S.mat(0xd29a3a, .28, .9), blue = S.mat(0x1f5fa8, .38, .25), red = S.mat(0xd8452a, .38, .25), rub = S.mat(0x26282a, .92), wht = S.mat(0xf6f1e6, .5);
    { const wide = S.w > 560; S.cam.setViewOffset(S.w, S.h, wide ? -S.w * .15 : 0, wide ? S.h * .02 : -S.h * .1, S.w, S.h); }     // 文字の場所を空けるため、模型を右（狭い画面では下）へ寄せる
    const Y = 1.12, root = S.group(); root.position.y = Y;
    // 歯数と円すいの角度
    const Ns = 18, Np = 12, rs = .5, ds = Math.atan2(Ns, Np), Nr = 36, Nq = 18, rr = 1.0, dr = Math.atan2(Nr, Nq), rq = rr * Nq / Nr;
    const onX = (geo, mat, s, p) => { const o = S.group(p), m = S.add(geo, mat, o); m.rotation.y = s > 0 ? H : -H; return o; };
    // かご（大きなかさ歯車と、開いた枠）
    const cage = S.group(root), crown = onX(bevelGeo(T, Nr, rr, dr, .3, { back:.06, bore:.6 }), steel, 1, cage); 
    const xr = rr / Math.tan(dr), xf = xr + .13; { const f = S.add(plate(T, ringPts(.74, 72), [ringPts(.2, 32), ...windows(6, .34, .62, .11)], .09, .012), dark, cage); f.rotation.y = H; f.position.x = xf + .16; const b = S.cyl(.24, .4, dark, 36, cage); b.rotation.z = H; b.position.x = xf + .34; const f2 = S.add(plate(T, ringPts(.62, 72), [ringPts(.2, 32), ...windows(4, .29, .54, .08)], .09, .012), dark, cage); f2.rotation.y = H; f2.position.x = -.74; const b2 = S.cyl(.24, .34, dark, 36, cage); b2.rotation.z = H; b2.position.x = -.92; }
    const armM = [-1, 1].map(s => S.mat(0x3a4045, .5, .6, { transparent:true, name:'arm' + s })); for (const s of [-1, 1]){ const dark = armM[(s + 1) / 2], a = S.box3(1.52, .08, .2, dark, .03, cage); a.position.set(.03, s * .72, 0); const c = S.cyl(.13, .16, steel, 24, cage); c.position.y = s * .76; for (const x of [-.74, xf + .16]){ const p = S.box3(.1, .24, .2, dark, .03, cage); p.position.set(x, s * .62, 0); } }
    for (let i = 0; i < 10; i++){ const b = S.cyl(.035, .05, steel, 6, cage), a = (i + .5) * TAU / 10; b.rotation.z = H; b.position.set(xf + .22, Math.cos(a) * .68, Math.sin(a) * .68); }
    const pin = S.cyl(.07, 1.6, steel, 24, cage);
    // 小さな歯車2つ（自転）と、左右の歯車
    const gp = bevelGeo(T, Np, rs * Np / Ns, H - ds, .4, { back:.2 }), spi = [1, -1].map(s => { const o = S.group(cage), m = S.add(gp, brass, o); o.rotation.x = s > 0 ? -H : H; return m; });
    const gs = bevelGeo(T, Ns, rs, ds, .4, { back:.14 }), side = [[-1, blue], [1, red]].map(([s, m]) => onX(gs, m, s, root));
    // 入力の小さなかさ歯車（奥から）
    const inpO = S.group(root), inp = S.group(inpO); inpO.rotation.y = PI; const gold = S.mat(0xf1e4c4, .42, .1); S.add(bevelGeo(T, Nq, rq, H - dr, .3, { back:.12, bore:.12 }), gold, inp); const sh = S.cyl(.12, 1.15, gold, 28, inp); { const k = S.box3(.05, .05, 1.0, dark, .01, inp); k.position.set(0, .115, rr + .85); } sh.rotation.x = H; sh.position.z = rr + .8; for (let i = 0; i < 1; i++){ const c = S.cyl(.2, .1, dark, 28, inp); c.rotation.x = H; c.position.z = rr + .62 + i * .9; }
    // 軸と車輪
    const band = [S.mat(0x4a93ea, .7), S.mat(0xff6a45, .7)], wheel = [[-1, blue], [1, red]].map(([s, m]) => { const o = S.group(root), a = S.cyl(.095, 1.6, steel, 28, o); a.rotation.z = H; a.position.x = s * 1.2; const W = S.group(o); W.position.x = s * 1.98; const prof = [[.62, -.2], [.98, -.24], [1.08, -.19], [1.12, -.1], [1.12, .1], [1.08, .19], [.98, .24], [.62, .2]].map(([r, y]) => new T.Vector2(r, y)); const ty = S.add(new T.LatheGeometry(prof, 72), rub, W); ty.rotation.z = H;
      for (let k = 0; k < 4; k++){ const b = S.add(new T.LatheGeometry(prof.map(v => new T.Vector2(v.x < .7 ? v.x : v.x + .012, v.y * 1.04)), 14, H - (k * 20 + 9.5) * TAU / 80, 10 * TAU / 80), k ? (s < 0 ? band[0] : band[1]) : wht, W); b.rotation.z = H; }     // 太い帯：1周に4本。1本だけ白
      const tread = new T.InstancedMesh(new T.BoxGeometry(.225, .03, .062), S.mat(0xffffff, .85), 80), M4 = new T.Matrix4(); for (let i = 0; i < 80; i++){ const q = i * TAU / 80; M4.makeRotationX(q).multiply(new T.Matrix4().makeTranslation(i % 2 ? .108 : -.108, 1.112, 0)); tread.setMatrixAt(i, M4); tread.setColorAt(i, new T.Color(mod(i, 20) < 10 ? (i < 10 ? 0xffffff : s < 0 ? 0x4a93ea : 0xff6a45) : 0x26282a)); } tread.castShadow = true; W.add(tread);
      const rim = S.add(plate(T, ringPts(.68, 80), windows(5, .2, .56, .16), .16, .025), m, W); rim.rotation.y = H; const ring = S.add(new T.TorusGeometry(.655, .045, 12, 72), m, W); ring.rotation.y = H; for (const q of [-1, 1]){ const hub = S.cyl(.17, .1, steel, 30, W); hub.rotation.z = H; hub.position.x = q * .1; for (let i = 0; i < 5; i++){ const b = S.cyl(.026, .06, steel, 6, W), a = i * TAU / 5 + .6; b.rotation.z = H; b.position.set(q * .1, Math.cos(a) * .125, Math.sin(a) * .125); } }
      return o; });
    // 支える台
    for (const s of [-1, 1]){ const b = S.box3(.16, .3, .42, dark, .04, root); b.position.set(s * 1.5, -.05, 0); const c = S.box3(.13, Y - .1, .2, dark, .03, root); c.position.set(s * 1.5, -Y / 2 - .05, 0); }
    // 地面：車輪の下を流れる道（曲がると回りながら流れる）
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; { const c = cv.getContext('2d'), r = rng(4); c.fillStyle = '#b9b4a8'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++){ const v = r() < .5; c.fillStyle = v ? 'rgba(255,255,255,.2)' : 'rgba(60,56,48,.17)'; c.fillRect(r() * 512, r() * 512, 2, 2); } c.fillStyle = '#a8a296'; for (const k of [0, 256]){ c.fillRect(k, 0, 5, 512); c.fillRect(0, k, 512, 5); } c.fillStyle = '#efe9da'; c.fillRect(120, 40, 22, 170); }
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.anisotropy = 8; tex.matrixAutoUpdate = false; const gm = new T.MeshStandardMaterial({ map:tex, roughness:.95 }), gg = new T.CircleGeometry(7.6, 64), gr = S.add(gg, gm); gr.rotation.x = -H; gr.castShadow = false; { const uv = gg.attributes.uv, p = gg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), p.getY(i)); }
    // 車輪の跡：通ってきた道すじを、床の上に青と朱の帯で残す
    const NT = 150, hist = [], bands = [[-1, 0x2b6db8], [1, 0xd9512f]].map(([s, c]) => { const g = new T.BufferGeometry(), p = new Float32Array((NT + 1) * 6), ix = []; for (let i = 0; i < NT; i++){ const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, a, a + 2, a + 1, a + 1, a + 2, a + 3); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color:c, transparent:true, opacity:.62, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2 })); m.frustumCulled = false; m.position.y = .006; S.scene.add(m); return { s, p, g }; });
    const hud = document.createElement('div'); hud.className = 'mx-m-gear-share'; hud.innerHTML = '<b></b><i></i><span><em></em><em></em></span>'; S.box.append(hud); const [hb, hi, hs] = hud.children;
    S.scene.fog = new T.Fog(0xdfe3e2, 8.5, 14.5);
    let steer = 0, cg = 0, d = 0, head = 0, px = 0, pz = 0; const W = 1.5, TR = 1.98, RW = 1.125;
    S.sim = (dt, t) => { const auto = track([[0, 0], [2, 0], [3.2, 1], [5.6, 1], [6.8, 0], [8, 0], [9.2, -1], [11.6, -1], [12.8, 0]], t % 12.8, ease.inOutSine), want = !st || !st.m ? auto : [0, 1, 0, -1][st.m]; steer = !st || !st.m ? want : damp(steer, want, 2.4, dt); const y = steer * .46, vL = W - y * 1, vR = W + y; cg += W * dt; d += (vR - vL) / 2 * dt;
      const turn = y * RW / TR, sp = W * RW; head += turn * dt; px += -Math.sin(head) * sp * dt; pz += -Math.cos(head) * sp * dt; S.y = steer; hist.unshift([px, pz, head]); if (hist.length > NT * 2 + 1) hist.pop(); };
    for (let i = 0; i <= NT * 2; i++) hist.push([0, i * W * RW / 60, 0]);
    const m3 = new T.Matrix3();
    S.frame = () => {
      // 前（奥 -z）へ進む。左 = cg - d、右 = cg + d、かごは平均
      const L = cg - d, R = cg + d; cage.rotation.x = -cg; armM.forEach((m, i) => { const s = i * 2 - 1, f = (s * Math.cos(cg) * S.cam.position.y - s * Math.sin(cg) * S.cam.position.z) / Math.hypot(S.cam.position.y, S.cam.position.z); m.opacity = lerp(1, .22, clamp((f - .35) / .35)); m.depthWrite = m.opacity > .9; });     // カメラ側へ来た腕は透かす
      side[0].rotation.x = wheel[0].rotation.x = -L; side[1].rotation.x = wheel[1].rotation.x = -R; 
      spi[0].rotation.z = spi[1].rotation.z = d * Ns / Np; inp.rotation.z = cg * Nr / Nq + PI / Nq;
      const c = Math.cos(head), s = Math.sin(head), k = 1 / 2.6; m3.set(c * k, s * -k, px * k, s * k, c * k, -pz * k, 0, 0, 1); tex.matrix.copy(m3);
      for (const b of bands){ for (let i = 0; i <= NT; i++){ const q = hist[Math.min(hist.length - 1, i * 2)], X = q[0] + b.s * TR * Math.cos(q[2]) - px, Z = q[1] - b.s * TR * Math.sin(q[2]) - pz; for (const e of [-1, 1]){ const x = X + e * .17 * Math.cos(q[2]), z = Z - e * .17 * Math.sin(q[2]), o = (i * 2 + (e > 0 ? 1 : 0)) * 3; b.p[o] = x * c - z * s; b.p[o + 1] = 0; b.p[o + 2] = x * s + z * c; } } b.g.attributes.position.needsUpdate = true; }
      const y = S.y || 0, l = 1 - y * .46 / W; hb.textContent = y > .12 ? '左へ曲がっています' : y < -.12 ? '右へ曲がっています' : 'まっすぐ進んでいます'; hi.style.setProperty('--l', (l * 50).toFixed(1) + '%'); hs.children[0].textContent = '左の車輪 ' + l.toFixed(2) + '倍'; hs.children[1].textContent = '右の車輪 ' + (2 - l).toFixed(2) + '倍';
    };
  }, { cam:[0, 4.75, 4.2], target:[0, .78, -.12], fov:36, fit:1.62, env:.6, sun:2.7, sunAt:[-4, 8, 5], shadow:5, exposure:1.02, bg:'linear-gradient(#d3dadb, #dfe3e2)', label:'左右の車輪をつなぐ差動装置。曲がると中の小さな歯車が自転し、外側の車輪だけ速く回る', still:4.4 }); st = MX.panel(el, [['m', '進む向き', ['自動', '左へ曲がる', 'まっすぐ', '右へ曲がる'], 0]]); return stop; },
  recipe:[['歯数', '左右の歯車18・小さな歯車12・大きなかさ歯車36・入力18'], ['速さの関係', '左 = かご − 差、右 = かご + 差。合計はいつもかごの2倍'], ['時間', '直進2秒 → 1.2秒かけて曲がる → 2.4秒 → 直進 → 反対へ。1周12.8秒'], ['差の大きさ', '曲がるとき、左右の速さはかごの ±31%'], ['車輪の目印', 'タイヤを8等分し、1つおきに色の帯。4本のうち1本だけ白（1周に1回だけ通る）'], ['色', '左 #1f5fa8・右 #d8452a（タイヤの帯は明るい #4a93ea・#ff6a45）・自転する歯車 #d29a3a・枠 #3a4045・入力の軸 #f1e4c4']],
  reduce:'左へ曲がっている途中の1枚で止めます。',
  prompt:`車の差動装置（デフ）が働く様子を three.js で作ってください。カバーのない模型を、明るい灰色の床の上で、車の真後ろ、45度くらいの高い所から見せます。画角を広めにして、左右の車輪を同じ大きさで並べ、両方の内側の面と接地面が見えるようにします。
・部品：奥から入る生成りの軸 #f1e4c4 のかさ歯車（18枚。軸に黒い筋を1本入れて、回転が見えるようにする）→ 大きなかさ歯車（36枚）とそれに固定した黒い枠（かご）→ かごの中の真鍮の小さなかさ歯車2つ（12枚）→ 左右のかさ歯車（18枚）→ 左右の車輪。左の車輪と歯車は青 #1f5fa8、右は朱 #d8452a。
・かさ歯車は、歯の輪郭を円すいの頂点へ向けて縮めながら結んで作り、2つの円すいの頂点を1点に合わせる。
・計算：左の回転 = かご − 差、右の回転 = かご + 差。小さな歯車の自転 = 差 × 18/12。直進では差が増えないので自転は0。
・動き：直進2秒 → 1.2秒かけてなめらかに左へ → 2.4秒 → 直進 → 右へ。床の模様も同じ計算で流し、曲がるときは回りながら流れて、車輪がすべって見えないようにする。
・両方のタイヤに太い色の帯を付ける：1周を8等分し、1つおきに左は青 #4a93ea、右は朱 #ff6a45。4本のうち1本だけ白にする。接地面にも側面にも塗り、数字を見なくても左右の回る速さの違いが分かるようにする。
・かごの腕がカメラ側へ回ってきたら、不透明度を1→0.22へ下げて、中の小さな歯車を隠さない。
・床には、2つの車輪が通ってきた道すじを青と朱の帯で残す（曲がると帯も弧になる）。
・画面の左上に「左へ曲がっています」などの今の状態と、長さの変わらない1本の棒を置く。棒の中の境目を動かして、左右の速さの分け前（直進は 1.00倍と 1.00倍、左折は 0.69倍と 1.31倍）を青と朱で見せる。スマホ幅では、模型を下へ寄せて文字と重ねない。`,
  code:`cage += speed * dt;              // かご：いつも一定
diff += steer * .46 * dt;        // 曲がった分だけ差がたまる
left.rotation.x  = -(cage - diff);
right.rotation.x = -(cage + diff);
cageGroup.rotation.x = -cage;
spider.rotation.z = diff * 18 / 12; // 直進中は自転しない` });

/* ---------- 円でない歯車（切り紙） ---------- */
// 基準ラックの歯を、閉じた曲線に沿って転がして歯を作る。curve:{ at(t):[r], N 等分 } t0 の順に反時計回り
function rollGear(rs, teeth, off, { ha = .8, hf = 1.15, pa = 24, bl = .1 } = {}){
  const M = rs.length, P = rs.map((r, i) => [r * Math.cos(i / M * TAU), r * Math.sin(i / M * TAU)]), s = [0]; for (let i = 1; i <= M; i++) s.push(s[i - 1] + Math.hypot(P[i % M][0] - P[i - 1][0], P[i % M][1] - P[i - 1][1]));
  const L = s[M], p = L / teeth, md = p / PI, a = pa * PI / 180, cs = Math.cos(a), sn = Math.sin(a), out = [];
  const at = (x) => { x = mod(x, L); let lo = 0, hi = M; while (hi - lo > 1){ const c = lo + hi >> 1; s[c] <= x ? lo = c : hi = c; } const k = (x - s[lo]) / (s[hi] - s[lo]), A = P[lo], B = P[hi % M], A0 = P[mod(lo - 1, M)], B1 = P[(hi + 1) % M], t0 = [B[0] - A0[0], B[1] - A0[1]], t1 = [B1[0] - A[0], B1[1] - A[1]]; let tx = lerp(t0[0], t1[0], k), ty = lerp(t0[1], t1[1], k), l = Math.hypot(tx, ty); tx /= l; ty /= l; return { x:lerp(A[0], B[0], k), y:lerp(A[1], B[1], k), tx, ty, nx:ty, ny:-tx }; };
  const flank = (s0, sg, h) => { const x = sg * h * md / (cs * sn), q = at(s0 - x); return [q.x + x * cs * (cs * q.tx + sg * sn * q.nx), q.y + x * cs * (cs * q.ty + sg * sn * q.ny)]; };
  for (let k = 0; k < teeth; k++){ const c = off * p + k * p, hw = p / 4 - bl * md, root = (x) => { const q = at(x); return [q.x - q.nx * hf * md, q.y - q.ny * hf * md]; };
    out.push(root(c - hw - md * .5)); for (let i = 0; i <= 6; i++) out.push(flank(c - hw, -1, lerp(-.85, ha, i / 6))); for (let i = 6; i >= 0; i--) out.push(flank(c + hw, 1, lerp(-.85, ha, i / 6))); out.push(root(c + hw + md * .5)); }
  return { pts:out, md };
}
// 曲線 r1 の歯車（山 k1 個）とかみ合う、山 k2 個の相手を求める。d:軸の間の長さ, psi(t):相手が回る角度
function partner(r1, k1, k2, M = 2880){
  const total = (d) => { let a = 0; for (let i = 0; i < M; i++){ const r = r1((i + .5) / M * TAU); a += r / (d - r); } return a * TAU / M; }; let mx = 0; for (let i = 0; i < 720; i++) mx = Math.max(mx, r1(i / 720 * TAU));
  let lo = mx * 1.02, hi = mx * 12; for (let i = 0; i < 60; i++){ const c = (lo + hi) / 2; total(c) > TAU * k1 / k2 ? lo = c : hi = c; } const d = (lo + hi) / 2, acc = [0]; for (let i = 0; i < M; i++){ const r = r1((i + .5) / M * TAU); acc.push(acc[i] + r / (d - r) * TAU / M); }
  const tot = acc[M], psi = (t) => { const n = Math.floor(t / TAU), x = (t / TAU - n) * M, i = Math.min(M - 1, Math.floor(x)); return n * tot + lerp(acc[i], acc[i + 1], x - i); };
  const back = (a) => { a = mod(a, tot); let lo = 0, hi = M; while (hi - lo > 1){ const c = lo + hi >> 1; acc[c] <= a ? lo = c : hi = c; } return (lo + (a - acc[lo]) / (acc[hi] - acc[lo])) / M * TAU; };
  return { d, psi, r2:(b) => d - r1(back(-b)) };
}
items.push({ name:'円でない歯車：切り紙の列', en:'Non-circular Gears', h:360, wide:true, tags:['2D', '速さのむら', '切り紙'],
  desc:'おにぎり形・だ円・たまご形の歯車が、<b>軸の位置は動かないまま</b>すき間なくかみ合います。真ん中の大きな1枚は一定の速さなのに、端へ行くほど「ためて、すっと走る」動きになります。息づかいのある回転や、行きと戻りで速さの違う動きの手本です。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 560, e = .58, n1 = 13, r0 = (t) => 3 + e * Math.cos(3 * t), G = [{ r:r0, k:3, off:0 }];
    // 列：真ん中の大きな1枚から左右へ（狭い画面は片側だけ）。[親の番号, 山の数, 向き]
    const plan = nar ? [[0, 2, -1.05], [1, 1, -2.7], [2, 1, 2.62]] : [[0, 2, -.36], [1, 1, .62], [2, 1, -.5], [0, 2, PI + .36], [4, 1, PI - .2], [5, 1, PI + .62]];
    for (const [i, k, f] of plan){ const q = partner(G[i].r, G[i].k, k); G.push({ r:q.r2, k, off:.5 - G[i].off, up:i, f, link:q }); }
    { G[0].x = G[0].y = 0; const B = [9e9, 9e9, -9e9, -9e9]; G.forEach((q, i) => { if (i){ const p = G[q.up]; q.x = p.x + Math.cos(q.f) * q.link.d; q.y = p.y + Math.sin(q.f) * q.link.d; } let m = 0; for (let j = 0; j < 90; j++) m = Math.max(m, q.r(j / 90 * TAU)); m += .17; B[0] = Math.min(B[0], q.x - m); B[1] = Math.min(B[1], q.y - m); B[2] = Math.max(B[2], q.x + m); B[3] = Math.max(B[3], q.y + m); });
      S.u = Math.min((w - 24) / (B[2] - B[0]), (h - 22) / (B[3] - B[1])); G.forEach(q => { q.x = w / 2 + (q.x - (B[0] + B[2]) / 2) * S.u; q.y = h / 2 - 2 + (q.y - (B[1] + B[3]) / 2) * S.u; }); }
    const u = S.u;
    const pal = nar ? [['#e8dcc0', '#c8492f'], ['#e3a63a', '#f3e6c8'], ['#d9694a', '#f0d9b5'], ['#f0e6d2', '#17484b']] : [['#e8dcc0', '#c8492f'], ['#e3a63a', '#f3e6c8'], ['#d9694a', '#f0d9b5'], ['#f0e6d2', '#17484b'], ['#f0e6d2', '#17484b'], ['#e3a63a', '#f3e6c8'], ['#d9694a', '#f0d9b5']], noise = sprite(180, 180, 1, (c) => { const R = rng(7), d = c.getImageData(0, 0, 180, 180); for (let i = 0; i < d.data.length; i += 4){ const v = R() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = R() * 13; } c.putImageData(d, 0, 0); });
    G.forEach((q, i) => {
      const M = 1440, rs = Array.from({ length:M }, (_, j) => q.r(j / M * TAU) * u), mx = Math.max(...rs), sz = (mx + u * .4) * 2, c0 = sz / 2, { pts } = rollGear(rs, n1 * q.k, q.off), inner = (k) => rs.filter((_, j) => j % 6 === 0).map((r, j, a) => [r * k * Math.cos(j / a.length * TAU), r * k * Math.sin(j / a.length * TAU)]);
      // 窓：山の数だけ、しずく形に切り抜く
      const cut = (c) => { const n = q.k > 1 ? q.k * 2 : 3, p = q.k < 3 ? .3 : .2, z = q.k < 3 ? .26 : .17; for (let j = 0; j < n; j++){ const a = (j + .5) / n * TAU, R = q.r(a) * u, V = (...v) => { const o = []; for (let i = 0; i < v.length; i += 2) o.push(R * (v[i] * Math.cos(a) - v[i + 1] * Math.sin(a)), R * (v[i] * Math.sin(a) + v[i + 1] * Math.cos(a))); return o; }; c.moveTo(...V(.3, 0)); c.bezierCurveTo(...V(.4, -p, .64, -z, .66, 0)); c.bezierCurveTo(...V(.64, z, .4, p, .3, 0)); c.closePath(); } };
      const layer = (path, col, grain, mark) => { const im = sprite(sz, sz, dpr, (c) => { c.translate(c0, c0); c.beginPath(); path(c); c.fillStyle = col; c.fill('evenodd'); if (grain){ c.globalCompositeOperation = 'source-atop'; c.fillStyle = c.createPattern(noise, 'repeat'); c.fillRect(-c0, -c0, sz, sz); } if (mark){ const far = q.r(0) > q.r(PI) ? 0 : PI, e = q.r(far) * u * .8; c.save(); c.globalCompositeOperation = 'source-atop'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, e * 1.1, far - .2, far + .2); c.closePath(); c.fillStyle = mark; c.fill(); c.restore(); c.beginPath(); path(c); }     // 端の小さな歯車：軸から出る針で、速さのむらを見せる
          c.lineWidth = 1.8; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,250,240,.7)'; c.globalCompositeOperation = 'source-atop'; c.stroke(); }); return im; };
      const L = (P) => (c) => { P.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
      const A = L(pts), B = (c) => { L(inner(.8))(c); cut(c); }, blur = (path, b) => sprite(sz, sz, .5, (c) => { c.translate(c0, c0); c.filter = `blur(${b / 2}px)`; c.beginPath(); path(c); c.fillStyle = '#06201f'; c.fill('evenodd'); });
      Object.assign(q, { sz, c0, a:layer(A, pal[i][0], 1), b:layer(B, pal[i][1], 1, q.k === 1 && (pal[i][1] === '#17484b' ? '#e3a63a' : '#c8492f')), as:blur(A, 5), bs:blur(B, 2.5) });
    });
    // 絵は最初に1回だけ描き、毎コマは CSS の transform で回すだけ（合成は GPU の仕事になる）
    const back = sprite(w, h, dpr, (c) => { const bg = c.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#2c7472'); bg.addColorStop(1, '#1b5456'); c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = c.createPattern(noise, 'repeat'); c.fillRect(0, 0, w, h); }), pr = u * .2, ps = pr * 3, pinS = sprite(ps, ps, dpr, (c) => { const r = pr; c.translate(ps / 2, ps / 2); c.fillStyle = 'rgba(6,32,31,.4)'; c.beginPath(); c.arc(2, 3, r, 0, TAU); c.fill(); const m = c.createRadialGradient(-r * .4, -r * .5, r * .1, 0, 0, r); m.addColorStop(0, '#fff3c4'); m.addColorStop(.5, '#d4a43c'); m.addColorStop(1, '#8a6218'); c.fillStyle = m; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); });
    const lay = document.createElement('div'); lay.className = 'mx-m-gear-paper'; S.box.appendChild(lay); back.style.cssText = `width:${w}px;height:${h}px;left:0;top:0`; lay.appendChild(back);
    const add = (im, q, dx, dy, al = 1) => { im.style.cssText = `width:${im.width / im.k}px;height:${im.height / im.k}px;left:${q.x + dx - q.c0}px;top:${q.y + dy - q.c0}px;opacity:${al};transform-origin:${q.c0}px ${q.c0}px`; lay.appendChild(im); q.el.push(im); };
    G.forEach(q => { q.el = []; q.as.k = q.bs.k = .5; q.a.k = q.b.k = dpr; });
    for (const q of G) add(q.as, q, 5, 9, .5); for (const q of G) add(q.a, q, 0, 0); for (const q of G) add(q.bs, q, 2.5, 4.5, .45); for (const q of G) add(q.b, q, 0, 0);
    const pins = sprite(w, h, dpr, (c) => { for (const q of G) c.drawImage(pinS, q.x - ps / 2, q.y - ps / 2, ps, ps); }); pins.style.cssText = `width:${w}px;height:${h}px;left:0;top:0`; lay.appendChild(pins);
    S.frame = (dt, t) => {
      G[0].a0 = t * .52 + .35; for (let i = 1; i < G.length; i++){ const q = G[i]; q.a0 = q.f + PI + q.link.psi(q.f - G[q.up].a0); }
      for (const q of G) for (const e of q.el) e.style.transform = `rotate(${q.a0}rad)`;
    };
  }, { label:'切り紙で作った、円でない歯車の列がかみ合って回る', still:2.2 }),
  recipe:[['山と歯の数', '真ん中から外へ 山 3・2・1・1、歯 39・26・13・13（左右に3枚ずつ。狭い画面は片側）'], ['元の曲線', '大きな1枚が r = 3 + 0.58cos3θ'], ['時間', '大きな1枚は毎秒0.52ラジアンで一定（1周 約12秒）'], ['影', 'いつも右下（横5px・下9px、ぼかし5px）'], ['軽くする工夫', '紙・影・背景・割りピンは最初に1回だけ描き、毎コマは CSS の transform で回すだけ']],
  reduce:'かみ合った状態の1枚で止めます。「▶ 動かす」で動きます。',
  prompt:`円でない歯車が7枚（真ん中の大きな1枚から左右へ3枚ずつ）つながって回る絵を、切り紙の質感で Canvas 2D に作ってください。背景は深い青緑 #2c7472→#1b5456、紙は生成り #e8dcc0・からし #e3a63a・朱 #c8492f・#d9694a、濃い青緑 #17484b。
・1枚目は3つの山を持つ丸い三角：半径 r(θ) = 3 + 0.58cos(3θ)。一定の速さ（1周およそ12秒）で回す。
・相手の形は計算で決める：軸の間の長さ d を一定とし、相手の半径 = d − r(θ)、相手の回転角 = ∫ r/(d − r) dθ。相手が山2個・1個で閉じるように d を二分法で求める。これを左右それぞれ3回くり返して、だ円→たまご形→たまご形と並べる。
・歯は、圧力角24度・歯先の高さ0.8モジュールのまっすぐな基準ラックを曲線の長さに沿って転がして作り、めり込まないようにする。歯数は 39・26・13・13。
・大きな1枚は一定、小さいほど速さのむらが大きく「ためて、すっと走る」ように見えること。
・紙は2枚重ね（歯のある台紙と、しずく形の窓を抜いた上の紙）。影は回転させず、いつも右下（横5px・下9px、ぼかし5px）に落とす。中心は真鍮の割りピン。小さな歯車には、軸から外へ広がる細い扇を1つ塗り、時計の針のように速さのむらが読めるようにする。
・影のぼかしと紙のざらつきは最初に1回だけ歯車ごとの canvas に描き、毎コマは CSS の transform: rotate() で回すだけにする（毎コマ描き直すと重い）。影は紙とは別の canvas にし、右下へずらして同じ角度で回す。`,
  code:`// 相手の歯車：半径の和 d は一定、回転は半径の比をためていく
function partner(r1, turns){           // turns = 相手が回る周の数
  const sum = d => { let a = 0; for (let i = 0; i < 2880; i++){ const r = r1(i / 2880 * 6.2832); a += r / (d - r); } return a / 2880; };
  let lo = 3.5, hi = 40;               // 二分法で、ちょうど閉じる d を探す
  for (let i = 0; i < 60; i++){ const d = (lo + hi) / 2; sum(d) > turns ? lo = d : hi = d; }
  return { d:lo, r2:t => lo - r1(t) }; // t は1枚目の接点の角度
}` });

/* ---------- 直進脱進機（青焼きの図面・Canvas） ---------- */
items.push({ name:'振り子の刻み：止まる・押す・落ちる', en:'Deadbeat Escapement', h:430, tags:['2D', '図面', '間欠'],
  desc:'<b>おもりの付いた振り子</b>が1往復するあいだに、がんぎ車（歯が30枚）がちょうど1枚分進みます。歯先は<b>止め面</b>の上ではぴたりと止まり、振り子が真ん中を通るときだけ<b>斜面</b>をすべって振り子を軽く押し、すぐ反対の爪に落ちます。黄色が「止まる」、朱色が「押す」です。時計らしい「コッ、コッ」という動きの元になります。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, D = PI / 180, ch = 58, Hm = h - ch, R = Math.min(w * .39, 114), ax = w / 2, ay = 34, LP = Hm - 38 - ay, K = { bg:'#14406b', line:'#e4eef4', dim:'rgba(214,230,240,.5)', y:'#ffd257', r:'#ff9168' };
    // 寸法（がんぎ車の半径を1とする）。支点から爪までの角度は左右45度、歯7枚半をまたぐ
    const N = 30, wd = 4.8 * D, ro = 1 + wd / 2, ri = 1 - wd / 2, a = 1.9, b = 3.1, AMP = 6, bE = (r) => 225 + lerp(-a, b, inv(ro, ri, r)), bX = (r) => 315 + lerp(a, -b, inv(ri, ro, r));
    const tip = (p, j) => { const t = p - j * 12 * D, x = Math.cos(t), y = Math.sin(t) - Math.SQRT2; return [Math.hypot(x, y), mod(Math.atan2(y, x) / D, 360)]; };
    // 歯先が、角度 th の爪の中に入っているか。0:なし 1:左 2:右
    const hit = (p, th) => { for (let j = 0; j < N; j++){ const [r, q] = tip(p, j); if (r < ri || r > ro) continue; if (q > 195 && q < bE(r) + th) return 1; if (q < 345 && q > bX(r) + th) return 2; } return 0; };
    let p = 0, v = 0, th = AMP, side = 0, face = 0, p0 = 0, drop = 0; const log = []; for (let i = 0; i < 900 && !hit(p - .0005, th); i++) p -= .0005;
    S.sim = (dt, t) => { const n = 4; for (let k = 0; k < n; k++){ th = AMP * Math.cos(PI * (t - dt + dt * (k + 1) / n)); v = Math.min(3.2, v + 60 * dt / n); let go = v * dt / n; const s0 = p; let hitNow = 0; while (go > 0){ const q = Math.min(go, .0006), x = hit(p - q, th); if (x){ side = x; hitNow = 1; v = .5; break; } p -= q; go -= q; } const moved = s0 - p; face = moved < 1e-5 ? 1 : hitNow ? 2 : 0;  if (!face) drop = .14; } drop -= dt; S.st = drop > 0 ? 0 : face;     // 「落ちる」は一瞬なので、表示だけ0.14秒残す
      log.push([th, (p0 - p) / D, S.st]); if (log.length > 361) log.shift(); };
    for (let i = 1; i <= 360; i++) S.sim(1 / 60, i / 60);   // 記録紙に、先に6秒ぶん書いておく
    // 図面の下地（1回だけ描く）
    const back = sprite(w, h, dpr, (c) => { c.fillStyle = K.bg; c.fillRect(0, 0, w, h); const nz = rng(3); for (let i = 0; i < 900; i++){ c.fillStyle = `rgba(255,255,255,${nz() * .035})`; c.fillRect(nz() * w, nz() * h, 1 + nz() * 26, 1); } c.strokeStyle = 'rgba(214,230,240,.09)'; c.lineWidth = 1; for (let x = .5 + (w / 2) % 18; x < w; x += 18){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, Hm); c.stroke(); } for (let y = .5; y < Hm; y += 18){ c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.strokeStyle = K.dim; c.setLineDash([14, 4, 3, 4]); c.beginPath(); c.moveTo(ax, 6); c.lineTo(ax, Hm); const q = 1.18 * R * Math.SQRT1_2; for (const s of [-1, 1]){ c.moveTo(ax, ay); c.lineTo(ax + s * q, ay + q); } c.stroke(); c.beginPath(); c.arc(ax, ay + R * Math.SQRT2, R, PI * 1.02, PI * 1.98); c.stroke(); c.beginPath(); c.arc(ax, ay, LP + 31, PI * (.5 - .055), PI * (.5 + .055)); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.arc(ax, ay, R * .42, PI * .25, PI * .75); c.stroke(); for (const s of [.25, .75]){ const x = ax + Math.cos(PI * s) * R * .42, y = ay + Math.sin(PI * s) * R * .42, m = s < .5 ? 1 : -1; c.beginPath(); c.moveTo(x, y); c.lineTo(x - m * 9, y + 3); c.lineTo(x - m * 4, y + 9); c.closePath(); c.fillStyle = K.dim; c.fill(); } });
    const cy = ay + R * Math.SQRT2, wheel = new Path2D(), pol = (r, d) => [r * Math.cos(d * D), -r * Math.sin(d * D)];
    for (let i = 0; i < N; i++){ const c = i * 12, L = [[1, c], [.995, c + .8], [.93, c + 2.8], [.872, c + 6.2], [.86, c + 9.6], [.862, c + 12.6], [.885, c + 13.7]]; if (i === 0) wheel.moveTo(...pol(R, 0)); L.slice(i ? 0 : 1).forEach(([r, d]) => wheel.lineTo(...pol(r * R, d))); } wheel.closePath();
    for (const o of windows(5, .2 * R, .75 * R, .075 * R)){ o.forEach(([x, y], i) => i ? wheel.lineTo(x, -y) : wheel.moveTo(x, -y)); wheel.closePath(); } wheel.moveTo(.06 * R, 0); wheel.arc(0, 0, .06 * R, 0, TAU);
    const anchor = new Path2D(), nib = [new Path2D(), new Path2D()], A = (r, d) => [r * R * Math.cos(d * D), -r * R * Math.sin(d * D)];
    { const arc = (P, r, d0, d1, mv) => { for (let i = 0; i <= 12; i++) P[mv && !i ? 'moveTo' : 'lineTo'](...A(r, lerp(d0, d1, i / 12))); };
      // 腕：支点から爪の肩までの曲線に、先へ行くほど細くなる幅を付ける
      const e = 206 * D, P2 = [Math.cos(e), Math.sin(e)], P1 = [P2[0] + Math.sin(e) * .72, P2[1] - Math.cos(e) * .72], out = [], inn = []; for (let i = 0; i <= 20; i++){ const t = i / 20, q = 1 - t, x = 2 * q * t * P1[0] + t * t * P2[0], y = 2 * q * t * P1[1] + t * t * P2[1], dx = 2 * q * P1[0] + 2 * t * (P2[0] - P1[0]), dy = 2 * q * P1[1] + 2 * t * (P2[1] - P1[1]), l = Math.hypot(dx, dy), k = lerp(.1, wd / 2, ease.outQuad(t)); if (t > .1){ out.push([x + dy / l * k, y - dx / l * k]); inn.push([x - dy / l * k, y + dx / l * k]); } }
      if (Math.hypot(...out[16]) < Math.hypot(...inn[16])) out.forEach((v, i) => { const z = out[i]; out[i] = inn[i]; inn[i] = z; });
      const L = (P) => P.forEach(([x, y]) => anchor.lineTo(x * R, -y * R)), Lm = (P) => P.forEach(([x, y]) => anchor.lineTo(-x * R, -y * R)), hub = (d0, d1) => { for (let i = 0; i <= 10; i++) anchor.lineTo(...A(.15, lerp(d0, d1, i / 10))); };
      anchor.moveTo(...A(.15, 90)); hub(90, 130); L(out); arc(anchor, ro, 207, bE(ro)); arc(anchor, ri, bE(ri), 207); L(inn.slice().reverse()); hub(235, 305); Lm(inn); arc(anchor, ri, 333, bX(ri)); arc(anchor, ro, bX(ro), 333); Lm(out.slice().reverse()); hub(50, 90); anchor.closePath(); anchor.moveTo(.055 * R, 0); anchor.arc(0, 0, .055 * R, 0, TAU);
      arc(nib[0], ro, 211, bE(ro), 1); arc(nib[0], ri, bE(ri), 211); nib[0].closePath(); arc(nib[1], ri, 329, bX(ri), 1); arc(nib[1], ro, bX(ro), 329); nib[1].closePath(); }
    const hatch = sprite(8, 8, 1, (c) => { c.strokeStyle = 'rgba(228,238,244,.75)'; c.lineWidth = 1; c.beginPath(); for (const o of [-8, 0, 8]){ c.moveTo(o, 8); c.lineTo(o + 8, 0); } c.stroke(); });
    const txt = (s, x, y, c = K.line, al = 'left', f = '700 12px ') => { g.font = f + FONT; g.textAlign = al; g.fillStyle = c; g.fillText(s, x, y); };
    S.frame = () => {
      g.drawImage(back, 0, 0, w, h); g.save(); g.beginPath(); g.rect(0, 0, w, Hm); g.clip(); g.lineJoin = 'round';
      const col = S.st === 1 ? K.y : S.st === 2 ? K.r : K.line;
      // 振り子：棒とおもり。車の後ろを通る。おもりの中の丸は、いまの状態の色
      g.save(); g.translate(ax, ay); g.rotate(-th * D); g.fillStyle = '#dce9f1'; g.fillRect(-4.5, 0, 9, LP); g.fillStyle = K.bg; g.fillRect(-.6, 0, 1.2, LP - 26);
      g.fillStyle = '#dce9f1'; g.beginPath(); g.arc(0, LP, 30, 0, TAU); g.fill(); g.fillStyle = '#1c5082'; g.beginPath(); g.arc(0, LP, 23, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(0, LP, 14, 0, TAU); g.fill(); g.restore();
      g.save(); g.translate(ax, cy); g.rotate(-p); g.fillStyle = 'rgba(62,112,156,.78)'; g.fill(wheel, 'evenodd'); g.strokeStyle = K.line; g.lineWidth = 1.35; g.stroke(wheel);
      // いま爪に触れている歯を塗る
      if (side){ let bj = 0, bd = 9; for (let j = 0; j < N; j++){ const [r, q] = tip(p, j), d = Math.abs(q - (side === 1 ? 225 : 315)) + Math.abs(r - 1) * 60; if (d < bd){ bd = d; bj = j; } } g.rotate(bj * 12 * D); g.beginPath(); [[1, 0], [.995, .8], [.93, 2.8], [.872, 6.2], [.79, 6.2], [.79, 1.2], [.885, 1.7]].forEach(([r, d], i) => g[i ? 'lineTo' : 'moveTo'](...pol(r * R, d))); g.closePath(); g.fillStyle = col; g.fill(); }
      g.restore();
      g.save(); g.translate(ax, ay); g.rotate(-th * D); g.fillStyle = 'rgba(38,92,140,.93)'; g.fill(anchor, 'evenodd'); nib.forEach((n, i) => { g.fillStyle = side === i + 1 && S.st ? col : g.createPattern(hatch, 'repeat'); g.fill(n); }); g.strokeStyle = K.line; g.lineWidth = 1.7; g.stroke(anchor); g.restore();
      const big = w > 400; txt('90°', ax - R * .2 - 11, ay + R * .36, K.line); if (big){ txt(S.st === 1 ? '止まる' : S.st === 2 ? '押す' : '落ちる', ax + (side === 1 ? -1 : 1) * (R * 1.3), ay + R * 1.02, col, side === 1 ? 'right' : 'left', '900 24px '); }
      else txt(S.st === 1 ? '止まる' : S.st === 2 ? '押す' : '落ちる', 12, Hm - 54, col, 'left', '900 20px ');
      txt('歯 30枚', 12, Hm - 30); txt('1周 60秒', 12, Hm - 12); txt('振り子', w - 12, Hm - 30, K.line, 'right'); txt('1往復 2秒', w - 12, Hm - 12, K.line, 'right');
      g.restore();
      // 記録紙：上が振り子の角度、下が車の進み
      const y0 = Hm, xs = 12, xe = w - 16, n = 360, X = (i) => xe - (log.length - 1 - i) / n * (xe - xs); g.fillStyle = '#0f3357'; g.fillRect(0, y0, w, ch); g.strokeStyle = K.dim; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y0 + .5); g.lineTo(w, y0 + .5); g.stroke();
      if (log.length > 1){ g.strokeStyle = K.line; g.lineWidth = 1.5; g.beginPath(); log.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(i), y0 + 16 - q[0] * 1.6)); g.stroke(); const last = log[log.length - 1][1], yy = (q) => y0 + ch - 8 - (q - last + 24) * .8; g.lineWidth = 2.4; g.strokeStyle = K.y; g.save(); g.beginPath(); g.rect(0, y0 + 1, w, ch); g.clip(); g.beginPath(); log.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(i), yy(q[1]))); g.stroke(); g.restore(); g.fillStyle = col; g.beginPath(); g.arc(xe, y0 + 16 - th * 1.6, 4, 0, TAU); g.arc(xe, yy(last), 4, 0, TAU); g.fill(); }
    };
  }, { label:'振り子の時計のしくみ。がんぎ車の歯が、左右の爪に交代で止められながら進む図面', still:1.52 }),
  recipe:[['時間', '振り子の1往復 2秒（1拍1秒）。がんぎ車は60秒で1周'], ['角度', '歯30枚（12度おき）、1拍で6度進む。爪は歯7枚半（90度）をまたぐ'], ['振れ幅', '±6度（本物の約2〜3倍に広げて描いている）。押す斜面は5度ぶん'], ['色', '青 #14406b・線 #e4eef4・止まる #ffd257・押す #ff9168']],
  reduce:'歯が斜面を押している瞬間の1枚で止めます。',
  prompt:`振り子時計の「直進脱進機」が動く図面を Canvas 2D で作ってください。青焼きの図面のように、濃い青 #14406b の地に白に近い線 #e4eef4 で描きます。
・がんぎ車は歯30枚。半径を1として、アンクル（いかり形の部品）の支点は車の中心から √2 上に置く。左右の爪は支点から45度ずつ下、距離1の所。
・爪の側面は支点を中心にした円弧（止め面）、先端は斜めの面（押す面）にする。幅は車の角度で4.8度ぶん。
・動き：振り子は角度 = 6度 × cos(π×秒) で振れ続ける。車は「進もうとするが、歯先が爪の中に入る手前で止まる」を毎フレーム細かく刻んで計算する。決め打ちのアニメーションにしない。
・爪に触れている間は、車に「斜面が逃げるより速い」最低の速さ（毎秒0.5ラジアン）を持たせ、押している途中で歯が斜面から離れないようにする。
・見え方：①歯先が止め面に乗ると完全に静止（黄 #ffd257）②振り子が中央を通るとき斜面をすべって押す（朱 #ff9168）③斜面を外れて、すぐ反対の爪に落ちる（一瞬なので、「落ちる」の表示は0.14秒残す）。必ず 止まる→押す→落ちる の順。1拍1秒、1拍で6度。
・支点から、おもりの付いた太い振り子を下げる。棒は車の後ろを通り、おもり（半径30px）は車の下にはっきり見せる。題名の主役なので、車より目立たせる。おもりの中の丸を、いまの状態の色に変える。
・下に高さ58pxの記録紙を付け、振り子の角度（なめらかな波）と車の進み（階段）を右から左へ流す。`,
  code:`// 歯先が爪の中に入るまで、車を細かく進める
let go = speed * dt;
while (go > 0){
  const step = Math.min(go, .0006);
  if (inPallet(wheel - step, anchorAngle)){ speed = .5; break; } // 爪に当たったら、そこで止める（.5：斜面について行く速さ）
  wheel -= step; go -= step;
}
anchorAngle = 6 * Math.cos(Math.PI * t); // 振り子：1拍1秒` });

/* ---------- 繰り上がり（ほうろうの計算機・Canvas） ---------- */
items.push({ name:'繰り上がりの連鎖：おもりが落ちる', en:'Falling-weight Carry', h:370, tags:['2D', 'ためて放す', '連鎖'],
  desc:'数字が増えるほど、その位のおもりが少しずつ持ち上がります。9から0に変わる瞬間に<b>おもりが外れて落ち</b>、その勢いが<b>下のてこを押し下げ</b>、反対の端の棒が上がって、左どなりの位を1つだけ送ります。99999の次は、右から左へドミノのように落ちていきます。達成の演出や、桁が変わる特別な瞬間の見せ方に使えます。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, n = 6, c = Math.min(82, (w - 10) / 6.35), x0 = w / 2 - c * 2.5 - c * .06, dy = 30 + c * .55, dh = c * 1.02, dw = c * .66, floor = h - 56, top = dy + dh / 2 + 32, wh = c * .52, Hs = floor - wh - top, X = (i) => x0 + i * c, arm = c * .3, pvY = floor + 11, dip = arm * Math.sin(.62), G = 15, W = .7 * Math.sqrt(2 * G) / (dip / Hs);   // floor：おもりの下端＝てこの受けの上面。dip：てこが下がりきる深さ
    const K = { red:'#7c2024', deep:'#541317', ivory:'#f5ecd8', ink:'#2b1a16', brass:'#dca544', steel:'#c3beb4' }, CYC = 11.6;
    const col = Array.from({ length:n }, () => ({ d:0, v:new MX.Spring(0, 5.2, .5), y:0, vy:0, free:false, hit:0, push:0, a:new MX.Spring(0, 8, .3) }));
    let beat = -1, cyc = -1, key = new MX.Spring(0, 5, .6), shake = new MX.Spring(0, 13, .28); const put = (i, d) => { const q = col[i]; q.d = d; q.v.x = q.v.to = d; q.v.v = 0; q.y = d % 10 / 9; q.vy = 0; q.free = false; q.push = 0; };
    const start = () => [0, 9, 9, 9, 9, 0].forEach((d, i) => put(i, d)); start();
    const add = (i) => { if (i < 0) return; const q = col[i]; q.d++; q.v.to = q.d; };
    S.sim = (dt, t) => {
      const u = t % CYC, k = Math.floor(t / CYC); if (k !== cyc){ cyc = k; beat = 0; start(); }
      const T = [.5, .98, 1.46, 1.94, 2.42, 2.9, 3.38, 3.86, 4.34, 5.75]; while (beat < 10 && u > T[beat]){ add(5); key.v += 26; beat++; }
      // 巻き直し：数字は1つだけ戻し（100000 → 099990）、おもりを左から順に巻き上げる
      if (u > 9.2) for (let i = 0; i < 6; i++){ const q = col[i], e = ease.inOutCubic(inv(9.3 + i * .1, 10.5 + i * .1, u)); q.free = false; q.vy = 0; q.v.v = 0; if (i === 0){ q.v.x = q.v.to = 1 - e; q.y = (1 - e) / 9; } else if (i < 5){ q.v.x = q.v.to = 10 - e; q.y = e; } else { q.v.x = q.v.to = 10; q.y = 0; } }
      key.step(dt); shake.step(dt);
      col.forEach((q, i) => { const old = q.v.x; if (u <= 9.2) q.v.step(dt); q.hit = Math.max(0, q.hit - dt * 3.4);
        if (!q.free && old < 9.45 && q.v.x >= 9.45 && u < 9.2){ q.free = true; q.vy = 0; }                                  // 9を過ぎたら、つめが外れる
        if (q.free){ for (let k = 0; k < 6; k++){ const e = dt / 6, was = q.vy; q.vy += (q.y < 0 ? W * W * q.y - 2 * .3 * W * q.vy : 0) * e + G * e;     // 受けに乗っているあいだは、てこのばねが押し返す
            const y0 = q.y; q.y -= q.vy * e; if (y0 >= 0 && q.y < 0 && q.vy > 2){ q.hit = 1; q.push = 1; shake.v += 34; } if (q.push && was > 0 && q.vy <= 0){ q.push = 0; add(i - 1); } }     // てこが下がりきった時に、左どなりを1つ送る
          if (!q.push && Math.abs(q.y) < dip / Hs * .25 && Math.abs(q.vy) < .5){ q.free = false; q.vy = 0; } }
        else if (u <= 9.2){ const z = mod(q.v.x, 10); q.y = damp(q.y, q.d >= 10 ? 0 : clamp(z / 9, 0, 1), 26, dt); }
        if (q.y < 0){ const a = Math.asin(clamp(-q.y * Hs / arm, 0, .8)); q.a.v = 0; q.a.x = a; } else { q.a.step(dt); q.a.x = clamp(q.a.x, -.06, .7); } });
    };
    const rr = (x, y, ww, hh, r) => { g.beginPath(); g.roundRect(x, y, ww, hh, r); }, grad = (x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([a, b]) => q.addColorStop(a, b)); return q; };
    const metal = (x, ww, a, b, d) => grad(x, 0, x + ww, 0, [[0, d], [.22, a], [.34, '#fff6dc'], [.5, a], [1, b]]);
    const back = sprite(w, h, dpr, (b) => { b.fillStyle = K.red; b.fillRect(0, 0, w, h); const l = b.createRadialGradient(w * .3, 0, 10, w * .4, h * .3, w * .9); l.addColorStop(0, 'rgba(255,190,150,.26)'); l.addColorStop(1, 'rgba(40,0,8,.34)'); b.fillStyle = l; b.fillRect(0, 0, w, h); b.strokeStyle = 'rgba(245,214,150,.5)'; b.lineWidth = 1.5; b.strokeRect(5.5, 5.5, w - 11, h - 11);
      for (let i = 0; i < n; i++){ const x = X(i) - c * .33; b.fillStyle = K.deep; b.beginPath(); b.roundRect(x, top - 14, c * .52, h - 12 - top + 14, 5); b.fill(); b.strokeStyle = 'rgba(0,0,0,.35)'; b.lineWidth = 2; b.beginPath(); b.moveTo(x + 2, h - 14); b.lineTo(x + 2, top - 10); b.lineTo(x + c * .5, top - 10); b.stroke(); b.strokeStyle = 'rgba(245,214,150,.38)'; b.lineWidth = 1; for (let k = 0; k <= 9; k++){ const y = floor - wh / 2 - Hs * k / 9; b.beginPath(); b.moveTo(x + c * .52 + 3, y); b.lineTo(x + c * .52 + (k % 9 ? 7 : 12), y); b.stroke(); } } });
    S.frame = () => {
      g.drawImage(back, 0, 0, w, h); g.translate(0, shake.x * .5);
      // 軸
      g.fillStyle = grad(0, dy - 5, 0, dy + 5, [[0, '#7d7870'], [.35, '#f2eee4'], [1, '#6a655e']]); g.fillRect(8, dy - 5, w - 16, 10);
      for (let i = n - 1; i >= 0; i--){ const q = col[i], x = X(i), v = q.v.x;
        // てこ：右の端をおもりが打ち、左の端が押し棒を上げる
        const pv = x - c * .37, a = q.a.x; if (i > 0){ const L = c * .24, up = Math.sin(a) * L, rx = pv - L, ry = pvY - up, rt = dy + dh * .5 + 7 - up, hot = clamp(a * 2.2);
          g.strokeStyle = '#3a1210'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx, rt); g.stroke(); g.strokeStyle = hot > .1 ? '#ffe7ae' : K.steel; g.lineWidth = 4; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx, rt); g.stroke(); g.fillStyle = hot > .1 ? '#ffe7ae' : K.brass; g.beginPath(); g.moveTo(rx - 6, rt + 3); g.lineTo(rx + 6, rt + 3); g.lineTo(rx, rt - 8); g.fill();
          g.fillStyle = '#e8c06a'; g.beginPath(); g.moveTo(pv - c * .12, h - 12); g.lineTo(pv + c * .12, h - 12); g.lineTo(pv + 3, pvY); g.lineTo(pv - 3, pvY); g.fill();
          g.save(); g.translate(pv, pvY); g.rotate(a); g.fillStyle = '#3a1210'; rr(-L - 5, -4, L + arm + c * .16 + 6, 10, 5); g.fill(); g.fillStyle = K.steel; rr(-L - 5, -4.5, L + arm + c * .16 + 5, 8, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-L, -3.5, L + arm, 1.6); g.fillStyle = K.brass; rr(arm - c * .15, -11, c * .3, 7, 2.5); g.fill(); g.restore(); g.fillStyle = K.deep; g.beginPath(); g.arc(pv, pvY, 2.6, 0, TAU); g.fill(); }
        else { g.fillStyle = K.brass; rr(x - c * .07 - c * .15, floor, c * .3, 7, 2.5); g.fill(); g.fillStyle = K.steel; g.fillRect(x - c * .07 - 3, floor + 7, 6, h - 19 - floor); }
        // ひもとおもり
        const wx = x - c * .07, wy = floor - wh - Hs * q.y, ww = c * .36, sag = q.free ? 5 : 0; g.strokeStyle = '#f0dcae'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(wx, dy + dh / 2 - 4); g.quadraticCurveTo(wx + sag, (dy + wy) / 2, wx, wy); g.stroke();
        if (q.vy > 1.4 && q.free){ g.fillStyle = grad(0, wy - 46, 0, wy, [[0, 'rgba(255,214,140,0)'], [1, 'rgba(255,214,140,.4)']]); g.fillRect(wx - ww / 2 + 2, wy - 46, ww - 4, 46); }
        g.fillStyle = 'rgba(0,0,0,.3)'; rr(wx - ww / 2 + 3, wy + 4, ww, wh, 5); g.fill(); g.fillStyle = metal(wx - ww / 2, ww, K.brass, '#7f5316', '#a87424'); rr(wx - ww / 2, wy, ww, wh, 5); g.fill(); g.fillStyle = 'rgba(80,44,6,.42)'; g.fillRect(wx - ww / 2, wy + wh * .2, ww, 2); g.fillRect(wx - ww / 2, wy + wh * .78, ww, 2); g.strokeStyle = K.brass; g.lineWidth = 2; g.beginPath(); g.arc(wx, wy - 3, 3.4, 0, TAU); g.stroke();
        if (q.hit > 0){ g.strokeStyle = `rgba(255,226,160,${q.hit})`; g.lineWidth = 2; for (const s of [-1, 1]) for (const e of [.25, .7]){ const r = 8 + (1 - q.hit) * 13; g.beginPath(); g.moveTo(wx + s * (ww / 2 + r * .5), floor - 2 - e * r); g.lineTo(wx + s * (ww / 2 + r * 1.1), floor - 4 - e * r * 1.9); g.stroke(); } }
        // 送りの歯車（横から見た形）
        const gx = x + dw / 2 + 1, gw = c * .13; g.fillStyle = metal(gx, gw, '#c99a44', '#7a531c', '#8d6323'); rr(gx, dy - dh * .5, gw, dh, 2); g.fill(); g.fillStyle = 'rgba(60,30,4,.6)'; for (let k = 0; k < 10; k++){ const f = mod(k * 36 - v * 36, 360) - 180; if (Math.abs(f) < 88) g.fillRect(gx, dy + Math.sin(f * PI / 180) * dh * .5 - 1.6 * Math.cos(f * PI / 180), gw, 3.2 * Math.cos(f * PI / 180)); }
        // 数字の筒
        const L = x - dw / 2; g.fillStyle = 'rgba(0,0,0,.32)'; rr(L + 3, dy - dh / 2 + 5, dw, dh, 6); g.fill(); g.save(); rr(L, dy - dh / 2, dw, dh, 6); g.clip(); g.fillStyle = K.ivory; g.fillRect(L, dy - dh / 2, dw, dh); g.font = `900 ${c * .62}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let k = Math.floor(v) - 2; k <= Math.floor(v) + 3; k++){ const f = (k - v) * 50 * PI / 180; if (Math.abs(f) > 1.45) continue; g.save(); g.translate(x, dy + Math.sin(f) * dh * .55); g.scale(1, Math.cos(f)); g.fillStyle = i === 0 && mod(k, 10) === 1 ? '#c33a24' : i === 0 && mod(k, 10) === 0 ? 'rgba(43,26,22,.22)' : K.ink; g.fillText(mod(k, 10), 0, c * .035); g.restore(); }
        g.fillStyle = grad(0, dy - dh / 2, 0, dy + dh / 2, [[0, 'rgba(60,24,10,.72)'], [.2, 'rgba(90,50,20,.16)'], [.36, 'rgba(255,255,255,.35)'], [.5, 'rgba(255,255,255,0)'], [.8, 'rgba(90,50,20,.18)'], [1, 'rgba(60,24,10,.78)']]); g.fillRect(L, dy - dh / 2, dw, dh); g.restore(); }
      // 足すボタン
      const kx = X(5) + c * .33 + (w - X(5) - c * .33) / 2 + c * .06, ky = dy - dh * .36 + clamp(key.x, -.2, 1) * 11; if (w - kx > 12){ g.fillStyle = '#a9a296'; g.fillRect(kx - 2, ky, 4, dy - ky); g.fillStyle = '#f0e6cf'; g.beginPath(); g.ellipse(kx, ky, Math.min(9, c * .13), 5, 0, 0, TAU); g.fill(); g.fillStyle = '#c33a24'; g.beginPath(); g.ellipse(kx, ky - 1.5, Math.min(7, c * .1), 3.4, 0, 0, TAU); g.fill(); }
    };
  }, { label:'計算機の数字が099999から100000に変わり、5つのおもりが右から左へ順に落ちる', still:6.05 }),
  recipe:[['時間', '1を足す間隔 0.48秒。099999で1.4秒ためてから、5つが約0.33秒おきに落ちる'], ['落ち方', '自由落下（高さいっぱいを約0.37秒）→ てこを約35度まで押し下げる → 小さくはねて、受けの上に乗る'], ['数字の筒', 'ばね（毎秒5.2回・減衰比0.5）で、少し行き過ぎて止まる'], ['色', 'えんじ #7c2024・ほうろう #f5ecd8・真鍮 #dca544・強調の1だけ #c33a24']],
  reduce:'おもりがてこを押し下げ、棒が上がった瞬間の1枚で止めます。',
  prompt:`数字の筒が6つ並んだ古い計算機で、099999に1を足すと繰り上がりが右から左へ連鎖する動きを、Canvas 2D で作ってください。えんじ色のほうろう #7c2024 の板、生成り #f5ecd8 の筒、真鍮 #dca544 のおもり。
・各位の筒の下に、ひもでつったおもりを置く。高さは数字に比例させる（0で一番下、9で一番上）。数字が上がるほど、力がたまって見える。
・筒が9を過ぎたら、つめが外れておもりが自由落下する（加速する。等速にしない）。真下には、てこの右端の受けがある。おもりは受けにぴったり当たり、そのまま約35度まで押し下げる（すき間を空けない・突き抜けない）。てこの左端に立てた棒が同じだけ上がり、左どなりの筒の歯を突いて1つ送る。このとき棒を明るい #ffe7ae に変える。
・てこはばねで元に戻り、おもりは小さくはねて受けの上に乗る。送られた位も9なら、続けて落ちる。
・順番：0.48秒おきに9回足す → 099999で1.4秒止めてためる → 1を足す → 5つのおもりが約0.33秒おきに右から左へ落ちる → 100000で1.5秒見せる → 数字を1つだけ戻しながら、おもりを巻き上げる。
・筒の回転はばね（少し行き過ぎて戻る）、着地で画面全体を1〜2pxだけゆらす。一番左の「1」だけ朱色。`,
  code:`if (!w.free && drum.x >= 9.45){ w.free = true; w.v = 0; w.push = true; } // 9を過ぎたら外れる
if (w.free){
  const was = w.v;
  w.v += 15 * dt;                                          // 自由落下（y は下向きに減る）
  if (w.y < 0) w.v += (K * w.y - C * w.v) * dt;            // 受けに乗ったら、てこのばねが押し返す
  w.y -= w.v * dt;
  if (w.y < 0) lever.angle = Math.asin(-w.y / armLength);  // おもりとてこは、いっしょに動く
  if (w.push && was > 0 && w.v <= 0){ w.push = false; carry(i - 1); } // 下がりきったら左を送る
} else w.y = digit / 9;                                    // 数字に合わせて持ち上がる` });

/* ---------- トゥールビヨン（3D・接写） ---------- */
items.push({ name:'トゥールビヨン：時計の心臓ごと回る', en:'Tourbillon', h:440, wide:true, tags:['3D', '接写', '入れ子の回転', '主役級'],
  desc:'腕時計の速さを決める部品（行ったり来たりする<b>てんぷ</b>、青い<b>ひげぜんまい</b>、赤い石の付いた爪、がんぎ車）を、丸ごと1つのかごに入れて回すしくみです。てんぷが半秒ごとに真ん中を通るたび、かごがカチッと3度進み、1分で1周します。朱色の印がてんぷの往復です。<b>丸窓</b>は同じ物を真上から拡大した所で、赤い石が歯先を受け止め（黄）、離して1歯の半分だけ通す（朱）様子が見えます。速い往復・細かい刻み・ゆっくりした回転が、1つの中で重なります。',
  init:(el) => MX.view3(el, (S) => {
    const { T } = S, H = PI / 2, D = PI / 180, gold = S.mat(0xd99a35, .24, 1), rose = S.mat(0xc9794c, .22, 1), steel = S.mat(0xc6ccd0, .13, 1), dsteel = S.mat(0x7f878d, .28, 1), blue = S.mat(0x3f86ff, .4, .1, { side:T.DoubleSide, emissive:0x0b3a9c, emissiveIntensity:.7 }), screw = S.mat(0x16307f, .2, .9), ruby = S.mat(0xe01f47, .18, 0, { emissive:0x7a0018, emissiveIntensity:.6 }), flag = S.mat(0xff5a2b, .5, 0, { emissive:0x9c2400, emissiveIntensity:.5 });
    const M = S.group(); M.rotation.x = -H;                                            // この中では xy が時計の面、z が高さ
    const at = (o, x, y, z) => { o.position.set(x, y, z); return o; }, cyl = (r, len, mat, p, seg = 32, r2) => { const o = S.cyl(r, len, mat, seg, p, r2); o.rotation.x = H; return o; };
    const tex = (n, draw, rep) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep){ t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); } return t; };
    // 地板（紺のつや消し）と、井戸の底（ほとんど黒）。本体の金と鋼を浮かせるため、模様は付けない
    { const R0 = 1.86, s = new T.Shape(); s.moveTo(-15, -9); s.lineTo(15, -9); s.lineTo(15, 16); s.lineTo(-15, 16); s.closePath(); s.holes.push(new T.Path(ringPts(R0, 120).map(([x, y]) => new T.Vector2(x, y)))); const g = new T.ShapeGeometry(s, 48); const m = S.add(g, S.mat(0x24375c, .62, .25), M); m.position.z = .42;
      const wall = S.add(new T.CylinderGeometry(R0, R0, .75, 96, 1, true), S.mat(0x1a2233, .7, .2, { side:T.BackSide }), M); wall.rotation.x = H; wall.position.z = .045; const f = S.add(new T.CircleGeometry(R0, 72), S.mat(0x0d1118, .9, .1), M); f.position.z = -.33;
      const bez = S.add(new T.TorusGeometry(R0 + .02, .045, 16, 120), rose, M); bez.position.z = .43; }
    // 秒の目盛り：白い輪に60の刻み
    { const n = 1024, t = tex(n, (c) => { c.fillStyle = '#f7f3ea'; c.fillRect(0, 0, n, n); c.translate(n / 2, n / 2); for (let i = 0; i < 60; i++){ c.save(); c.rotate(i * 6 * D); c.fillStyle = i % 15 ? '#2a2d36' : '#b8202f'; const b = i % 5 === 0; c.fillRect(-(b ? 5 : 1.8), -n / 2 + 8, b ? 10 : 3.6, b ? 46 : 26); c.restore(); } }), g = new T.RingGeometry(1.93, 2.2, 120), m = S.add(g, new T.MeshStandardMaterial({ map:t, roughness:.35 }), M); m.position.z = .435; for (const r of [1.925, 2.205]) at(S.add(new T.TorusGeometry(r, .014, 10, 120), rose, M), 0, 0, .44); }
    // 止まっている四番車（72枚）
    const NF = 72, NP = 18, m = .0239, off = (NF + NP) * m / 2, fix = S.add(plate(T, gearPts(NF, m, { bl:.1, steps:3 }), windows(4, .28, .68, .09), .05, .004), S.mat(0x4c5a72, .5, .6), M); fix.position.z = -.16; at(cyl(.14, .12, dsteel, M), 0, 0, -.2);
    // かご
    const cage = S.group(M), arms = (z, n, r0, r1, bow, w0, w1, th, mat, a0) => { for (let i = 0; i < n; i++){ const L = [], R = []; for (let k = 0; k <= 16; k++){ const q = k / 16, r = lerp(r0, r1, q), a = a0 + i * TAU / n + bow * Math.sin(PI * q) * (1 - q * .35), w = lerp(w0, w1, ease.inOutSine(q)) * (1 - .35 * Math.sin(PI * q)); L.push([r * Math.cos(a) - w * Math.sin(a), r * Math.sin(a) + w * Math.cos(a)]); R.push([r * Math.cos(a) + w * Math.sin(a), r * Math.sin(a) - w * Math.cos(a)]); } at(S.add(plate(T, R.concat(L.reverse()), null, th, .012), mat, cage), 0, 0, z); } };
    const A0 = PI / 3; arms(0, 3, .1, 1.5, 0, .07, .06, .05, dsteel, A0); at(S.add(plate(T, ringPts(1.6, 96), [ringPts(1.5, 96)], .05, .01), steel, cage), 0, 0, 0); at(cyl(.17, .06, dsteel, cage), 0, 0, 0);
    arms(1.0, 3, .1, 1.5, .34, .085, .05, .055, steel, A0); at(cyl(.2, .07, steel, cage, 48), 0, 0, 1.0); at(cyl(.12, .05, gold, cage, 40), 0, 0, 1.03); at(cyl(.072, .06, ruby, cage, 32), 0, 0, 1.037);
    for (let i = 0; i < 3; i++){ const a = A0 + i * TAU / 3, x = 1.5 * Math.cos(a), y = 1.5 * Math.sin(a); at(cyl(.052, 1.0, steel, cage, 24), x, y, .5); at(cyl(.09, .07, screw, cage, 28), x, y, 1.03); const s = S.box3(.15, .022, .02, S.mat(0x0c1330, .5, .5), 0, cage); at(s, x, y, 1.062); s.rotation.z = a; }
    { const post = at(cyl(.03, .5, screw, cage), 1.62 * Math.cos(PI * .8), 1.62 * Math.sin(PI * .8), .24), h2 = S.add(plate(T, [[1.56, -.055], [2.1, 0], [1.56, .055]], null, .025, .004), flag, cage); h2.rotation.z = PI * .8; h2.position.z = .5; }
    // がんぎ車とかな
    const R = .4, esc = S.group(cage); esc.position.set(off, 0, 0); at(S.add(plate(T, gearPts(NP, m, { bl:.1, steps:3 }), null, .1, .003), steel, esc), 0, 0, -.16); at(cyl(.035, .72, steel, esc, 20), 0, 0, .1);
    { const o = [], P = (r, a) => o.push([r * R * Math.cos(a * D), r * R * Math.sin(a * D)]); for (let i = 0; i < 15; i++){ const c = i * 24; P(.72, c + 4.5); P(.8, c + 3.2); P(.985, c); P(1.0, c + 4.4); P(.9, c + 7.4); P(.745, c + 11); P(.71, c + 17); } S.esc = at(S.add(plate(T, o, windows(5, .1, .255, .035), .035, .004, 24), rose, esc), 0, 0, .23); }
    { const c = at(S.group(cage), off, 0, 0), b = S.add(plate(T, ringPts(.09, 32), null, .04, .006), steel, c); b.position.z = .47; at(cyl(.05, .05, ruby, c, 24), 0, 0, .48); const br = S.box3(.4, .09, .04, steel, .01, c); at(br, .21, 0, .47); at(cyl(.045, .48, steel, c, 18), .41, 0, .235); }
    // アンクル：爪の石2つと、先のさすまた。石は、軸を中心とする輪を細く切った形（止め面は円弧なので、受けている間は車が動かない）
    const dv = R / Math.cos(30 * D), px = off - dv, rj = .12, lf = .5, rc = R * Math.tan(30 * D), sw = .045, dep = .031, imp = .03, lev = S.group(cage); lev.position.set(px, 0, .23); at(cyl(.025, .5, steel, lev, 16), 0, 0, 0); at(cyl(.045, .05, ruby, lev, 20), 0, 0, .2);
    const mid = rc * 10 * D, endA = (s, u) => 60 * D - (dep - mid + imp * (s > 0 ? u : 1 - u)) / rc, stone = (s) => { const o = []; for (let i = 0; i <= 6; i++){ const u = i / 6, a = s * endA(s, u), q = rc - sw / 2 + sw * u; o.push([q * Math.cos(a), q * Math.sin(a)]); } for (let i = 6; i >= 0; i--){ const a = s * 98 * D, q = rc - sw / 2 + sw * i / 6; o.push([q * Math.cos(a), q * Math.sin(a)]); } return s > 0 ? o : o.reverse(); };
    S.add(plate(T, [[.06, .05], [.02, .075], [-.05, .04], [-lf + .1, .02], [-lf + .06, .06], [-lf - .035, .065], [-lf - .035, .035], [-lf + .035, .028], [-lf + .035, -.028], [-lf - .035, -.035], [-lf - .035, -.065], [-lf + .06, -.06], [-lf + .1, -.02], [-.05, -.04], [.02, -.075], [.06, -.05]], null, .035, .004), steel, lev).position.z = .065;
    for (const s of [-1, 1]){ const arm = S.add(plate(T, [[.05, 0], [.035, s * .1], [.02, s * .19], [.0, s * (rc + .05)], [-.06, s * (rc + .05)], [-.055, s * .17], [-.05, 0]][s > 0 ? 'slice' : 'reverse'](), null, .035, .004), steel, lev); arm.position.z = .065; S.add(plate(T, stone(s), null, .12, 0), ruby, lev).position.z = .02; }
    // 歯と石の当たりを、1往復（1秒）ぶん先に計算して表にする
    const toothP = [[.985, 0], [.9887, 1.1], [.9925, 2.2], [.9962, 3.3], [1, 4.4]].map(([r, a]) => [r * R, a * D]), BEAT = .5, AMP = 120 * D, LIFT = 46 * D, NT = 1920, lamAt = (b) => -Math.asin(clamp(rj * Math.sin(clamp(b, -LIFT, LIFT)) / lf, -.1736, .1736)), balAt = (t) => AMP * Math.sin(PI * t / BEAT);
    const hit = (e, lam) => { for (let i = 0; i < 15; i++) for (const [r, a] of toothP){ const q = e + i * 24 * D + a, x = dv + r * Math.cos(q), y = r * Math.sin(q), d = Math.hypot(x, y); if (d < rc - sw / 2 || d > rc + sw / 2) continue; const w = Math.atan2(y, x) - lam, u = inv(rc - sw / 2, rc + sw / 2, d); if (w > endA(1, u) && w < 98 * D) return [1, i]; if (w < -endA(-1, u) && w > -98 * D) return [-1, i]; } return null; };
    const eT = new Float32Array(NT + 1), sT = []; { let e = 0, v = 0, base = 0; for (let j = 0; j < 400 && !hit(e, lamAt(balAt(0) - .001)); j++) e -= .002; for (let n = -NT * 2; n <= NT; n++){ const lam = lamAt(balAt(n / NT)); v = Math.min(9, v + 260 / NT); let go = v / NT, h = null, moved = 0; while (go > 0){ const q = Math.min(go, .0008); h = hit(e - q, lam); if (h){ v = 5; break; } e -= q; moved += q; go -= q; } if (n === 0) base = e; if (n >= 0){ eT[n] = e - base; sT.push([h ? h[0] : 0, h ? h[1] : -1, h && moved < 1e-6 ? 1 : h ? 2 : 0]); } } S.e0 = base; }
    // てんぷ：輪・腕・ねじ・振り石
    const bal = S.group(cage); bal.position.z = .62; S.add(plate(T, ringPts(1.02, 120), [ringPts(.925, 120)], .075, .012), gold, bal); { for (let i = 0; i < 2; i++){ const a = S.box3(.96, i ? .075 : .13, i ? .04 : .06, i ? gold : flag, .012, bal); a.position.x = (i ? -1 : 1) * .47; } at(cyl(.11, .06, gold, bal, 40), 0, 0, 0); for (let i = 0; i < 14; i++){ const a = (i + .5) * TAU / 14, s = S.cyl(.032, .075, i % 7 === 3 ? steel : gold, 16, bal); s.position.set(1.055 * Math.cos(a), 1.055 * Math.sin(a), 0); s.rotation.z = a - H; } at(cyl(.028, .95, steel, bal, 20), 0, 0, -.05); at(cyl(.215, .03, steel, bal, 40), 0, 0, -.25); const j = at(cyl(.024, .16, ruby, bal, 16), rj, 0, -.33); j.position.z = -.34; at(cyl(.075, .09, steel, bal, 32), 0, 0, .19); }
    // てんぷの目印：輪の一部と腕1本を朱に塗り、通った跡をうすく残す
    const wedge = (a) => { const o = [], n = 12; for (let i = 0; i <= n; i++){ const q = lerp(-a, a, i / n); o.push([1.075 * Math.cos(q), 1.075 * Math.sin(q)]); } for (let i = n; i >= 0; i--){ const q = lerp(-a, a, i / n); o.push([.87 * Math.cos(q), .87 * Math.sin(q)]); } return o; }; S.add(plate(T, wedge(.24), null, .1, .008), flag, bal);
    const ghosts = Array.from({ length:7 }, (_, i) => { const m = S.add(new T.ShapeGeometry(new T.Shape(wedge(.2).map(([x, y]) => new T.Vector2(x, y)))), new T.MeshBasicMaterial({ color:0xff7a45, transparent:true, opacity:.34 * (1 - i / 7), depthWrite:false, side:T.DoubleSide }), cage); m.castShadow = m.receiveShadow = false; m.position.z = .69 + i * .001; return m; });
    // ひげぜんまい：長さを変えずに、巻き数が増えた分だけ縮む
    const SN = 420, TURN = 8.5, r0 = .085, r1 = .5, hsG = new T.BufferGeometry(), hp = new Float32Array((SN + 1) * 4 * 3), hn = new Float32Array(hp.length), ix = []; for (let i = 0; i < SN; i++) for (const o of [0, 2]) ix.push(i * 4 + o, i * 4 + o + 1, i * 4 + o + 4, i * 4 + o + 1, i * 4 + o + 5, i * 4 + o + 4); hsG.setAttribute('position', new T.BufferAttribute(hp, 3)); hsG.setAttribute('normal', new T.BufferAttribute(hn, 3)); hsG.setIndex(ix); const hs = S.add(hsG, blue, cage); hs.frustumCulled = false; hs.position.z = .81; at(S.box3(.06, .09, .2, steel, .01, cage), r1 * Math.cos(.35) + .02, r1 * Math.sin(.35), .87);
    // 丸窓：かごといっしょに回る2台目のカメラで、爪とがんぎ車だけを真上から写す。上にかぶさる部品は、このカメラには見せない
    const wide = S.w > 640, toothM = S.add(plate(T, [[.72, 4.5], [.8, 3.2], [.985, 0], [1.0, 4.4], [.9, 7.4], [.745, 11]].map(([r, a]) => [r * (R + .004) * Math.cos(a * D), r * (R + .004) * Math.sin(a * D)]), null, .05, .003), new T.MeshBasicMaterial({ color:0xffd257 }), S.esc), k0 = S.cv.width / S.w, L = wide ? { x:Math.max(196, S.w * .215), y:S.h / 2, r:Math.min(186, S.h * .44) } : { x:92, y:92, r:84 }, eye = new T.PerspectiveCamera(12.6, 1, .1, 20), see = new T.Vector3(); cage.add(eye); eye.position.set(off - .235, 0, 4.2); S.cam.layers.enable(1); cage.children.forEach(o => { if (o !== eye && o.position.z > .6) o.traverse(x => x.layers.set(1)); });
    S.cam.setViewOffset(S.w, S.h, wide ? -S.w * .165 : 0, wide ? 0 : -S.h * .17, S.w, S.h);
    const over = S.box.appendChild(document.createElement('canvas')), c = over.getContext('2d'), pw = over.width = S.cv.width, ph = over.height = S.cv.height, s = Math.round(L.r * 2 * k0); let seen = NaN; over.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    S.after = () => { const key = lev.rotation.z + cage.rotation.z * 9 + S.show * 50; if (seen === key) return; seen = key;     // 刻みの間は丸窓の中も止まっているので、動いた時だけ描き直す
      const r = S.G.r, x = L.x * k0, y = L.y * k0, R1 = L.r * k0, st = S.show;
      c.clearRect(0, 0, pw, ph); r.shadowMap.autoUpdate = false; r.setViewport(0, 0, s, s); r.setScissor(0, 0, s, s); r.toneMappingExposure = .4; r.render(S.scene, eye); r.shadowMap.autoUpdate = true;
      see.set(off - .235, 0, .23); cage.localToWorld(see).project(S.cam); const u = (see.x + 1) / 2 * pw, v = (1 - see.y) / 2 * ph;
      c.lineWidth = 5 * k0; c.strokeStyle = 'rgba(8,12,22,.6)'; c.beginPath(); c.arc(u, v, R1 * .24, 0, TAU); c.stroke(); c.lineWidth = 2.4 * k0; c.strokeStyle = '#ffd257'; c.stroke();                // 元の場所の輪と丸窓のふちを同じ黄色にして、対応を示す
      c.save(); c.beginPath(); c.arc(x, y, R1, 0, TAU); c.clip(); c.drawImage(r.domElement, 0, r.domElement.height - s, s, s, x - R1, y - R1, R1 * 2, R1 * 2);
      const fs = (wide ? 17 : 13) * k0, hh = fs * 1.9; c.fillStyle = 'rgba(10,15,26,.86)'; c.fillRect(x - R1, y + R1 - hh * 1.35, R1 * 2, hh * 1.35); c.fillStyle = st === 1 ? '#ffd257' : '#ff9a72'; c.font = `900 ${fs}px ${FONT}`; c.textAlign = 'center'; c.fillText(st === 1 ? '受け止める' : '離す', x, y + R1 - hh * .62); c.restore();
      c.lineWidth = 7 * k0; c.strokeStyle = '#0b1120'; c.beginPath(); c.arc(x, y, R1, 0, TAU); c.stroke(); c.lineWidth = 2.4 * k0; c.strokeStyle = '#ffd257'; c.stroke(); };
    S.frame = (dt, t) => {
      const b = balAt(t), q = mod(t, 1) * NT, k = Math.floor(q); lev.rotation.z = lamAt(b); bal.rotation.z = b; ghosts.forEach((m, i) => { m.rotation.z = balAt(Math.max(0, t - (i + 1) * .016)); });
      const E = S.e0 - Math.floor(t) * 24 * D + lerp(eT[k], k + 1 > NT ? eT[NT] : eT[k + 1], q - k), C = (E - S.e0) * NP / NF; S.st = sT[k]; { const f = mod(t, .5); S.show = f > .477 || f < .08 ? 2 : 1; } cage.rotation.z = C; esc.rotation.z = mesh(NF, -C, NP, 0); S.esc.rotation.z = E - esc.rotation.z;     // がんぎ車の角度は、当たりの表から
      toothM.visible = S.st[1] >= 0; if (toothM.visible) toothM.rotation.z = (S.st[1] + Math.floor(t)) * 24 * D; toothM.material.color.set(S.st[2] === 1 ? 0xffd257 : 0xff7a45);
      const F = TURN * TAU, sc = b / F; for (let i = 0; i <= SN; i++){ const s = i / SN, a = .35 - F * (1 - s) + b * Math.pow(1 - s, 1.0), r = lerp(r0, r1, s) * (1 + sc * 1.45 * Math.sin(PI * Math.pow(s, .8))), x = Math.cos(a), y = Math.sin(a); for (let j = 0; j < 4; j++){ const o = (i * 4 + j) * 3, q = r + (j === 3 ? .009 : -.009); hp[o] = q * x; hp[o + 1] = q * y; hp[o + 2] = j ? .02 : -.02; hn[o] = j < 2 ? x : 0; hn[o + 1] = j < 2 ? y : 0; hn[o + 2] = j < 2 ? 0 : 1; } }
      hsG.attributes.position.needsUpdate = hsG.attributes.normal.needsUpdate = true;
    };
  }, { cam:[.7, 6.2, 3.7], target:[0, .25, .12], fov:36, fit:1.02, env:.62, sun:3.1, sunAt:[-5, 6, 1.0], shadow:4, exposure:.98, bg:'#24375c', label:'腕時計のトゥールビヨン。てんぷが往復し、かご全体が1拍ごとに3度ずつ回る', still:2.12 }),
  recipe:[['見せ方', '地は暗い紺、井戸の底はほとんど黒にして、金のてんぷ・青いひげ・鋼のかごを浮かせる。丸窓は、かごといっしょに回る2台目のカメラ（上の部品は写さない）。元の場所の輪と丸窓のふちは同じ黄色'], ['時間', 'てんぷは1秒で1往復（見やすいよう、本物の約3分の1の速さ）。かごは60秒で1周'], ['角度', '1拍ごとに、がんぎ車がかごの中で12度、かごが3度。てんぷは左右に120度ずつ（本物は270度前後。目で追えるように減らした）'], ['受け止める・離す', '石の止め面で歯先が止まるのは1拍0.5秒のうち約0.44秒。残りの約0.06秒で、歯先が石の斜めの端を押して外れ、反対の石に落ちる'], ['歯数', '止まった四番車72・がんぎのかな18（4対1）・がんぎ車15'], ['色', '地 #24375c・底 #0d1118・金 #d99a35・鋼 #c6ccd0・石 #e01f47・ひげ #3f86ff・目印 #ff5a2b・受け止めた歯 #ffd257']],
  reduce:'てんぷが真ん中を通ったあとの1枚で止めます。',
  prompt:`腕時計の「トゥールビヨン」の接写を three.js で作ってください。つや消しの暗い紺の地板 #24375c に丸い穴があり、底はほとんど黒 #0d1118。その中でかごが回ります。地には模様を付けず、金のてんぷと青いひげぜんまいがいちばん目立つようにします。斜め上から、まわりの白い輪まで全部入れて見せます。
・左に大きな丸窓を置き、赤い爪の石とがんぎ車だけを真上から拡大して写す（かごといっしょに回る2台目のカメラ。てんぷ・ひげ・上枠は写さない）。元の場所の小さな輪と丸窓のふちを同じ黄色 #ffd257 にして対応を示し、引き出し線は引かない。狭い画面では丸窓を上、時計を下に置く。
・丸窓の下に今の状態を出す：「受け止める」（黄）／「離す」（朱）。石に触れている歯1本も同じ色に塗る。
・下から順に：止まった青灰色の歯車（72枚）→ かごの下枠 → がんぎ車（15枚）と、それを止める赤い石つきの爪 → 金色のてんぷ（小さなねじ14本）→ 青いひげぜんまい（8.5巻き）→ 鋼の上枠（ゆるく曲がった腕3本）と中央の赤い石。
・てんぷは角度 = 120度 × sin(2π×秒)。1秒で1往復。輪の一部と腕1本を朱 #ff5a2b に塗って目印にし、通った跡をうすい残像で残す。
・てんぷが真ん中の前後46度を通る間だけ、爪が左右に10度ずつ切り替わる。石は爪の軸を中心とする輪を切った形で、横の面（止め面）が歯先を受け止め、斜めの端を歯先がすべって押す。
・がんぎ車の角度は決め打ちにせず、「進もうとするが、歯先が石に入る手前で止まる」を細かく刻んで計算する。1往復ぶんを先に計算して表にしておく。1拍で12度進み、約0.06秒で動いて、あとは完全に止まる。
・かごは、がんぎ車の軸の小さな歯車（18枚）が止まった歯車（72枚）の外を歩く分だけ回る。12度 ÷ 4 = 3度。なめらかに回さず、必ずカチカチ刻む。60秒で1周。
・ひげぜんまいは毎フレーム形を計算する：内側の端はてんぷと一緒に回り、外側の端は固定。巻きが締まると縮み、ゆるむと広がる（息をするように見える）。
・まわりに60の刻みの白い輪を置き、かごに付けた朱の針が秒を指す。`,
  code:`// 先に1往復（1秒）ぶんを計算：歯先が石に入る手前で止める
let e = 0, v = 0; const table = [];
for (let n = 0; n <= 1920; n++){
  const lever = leverAngle(120 * D * Math.sin(2 * Math.PI * n / 1920));
  v = Math.min(9, v + .135); let go = v / 1920;
  while (go > 0){
    if (inStone(e - .0008, lever)){ v = 5; break; }   // 石に当たった。斜めの端について行く速さだけ残す
    e -= .0008; go -= .0008;
  }
  table.push(e);
}
// 描くとき：1秒ごとに24度ずつ足して、表をくり返す
const E = at(table, t % 1) - Math.floor(t) * 24 * D;
escape.rotation.z = E;                 // かごの中での回転
cage.rotation.z   = E * 18 / 72;       // 止まった歯車の外を歩く` });

/* ---------- 水車の時計（木版画・Canvas） ---------- */
items.push({ name:'水車の時計：満ちて、外れて、1つ進む', en:'Water-wheel Clock', h:390, wide:true, tags:['2D', '木版画', '水', '間欠'],
  desc:'水が桶に少しずつたまり（丸窓は、その桶の拡大）、重さがつり合いを越えると<b>掛け金が外れて</b>、大きな車が桶1つ分だけ進みます。すぐに上の止め木が下りて、次の桶が満ちるまで待ちます。約930年前の中国の天文時計台で使われた考え方です。「静かにたまる→一気に進む→また静か」というリズムは、読み込みの区切りや貯金の演出にも合います。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 760, ox = nar ? Math.max(0, (w - 312) / 2) : Math.min(40, (w - 760) / 6), N = 36, R = nar ? 73 : 138, B = R * .2, cx = ox + (nar ? 98 : 184), cy = h - R * 1.26 - 8, st = 10 * PI / 180, sx = cx + R + B * .5, K = { paper:'#efe5cf', ink:'#1f2c3a', wood:'#c79a5b', wood2:'#a97a3f', ind:'#264a75', wat:'#5f93b4', red:'#c8432c' };
    // 桶の形（車の中心から見た向き。x:外向き, y:回る向き）。口は回る向きと反対（右の端では上）を向く
    const BK = [[R + 1, -B * .34], [R + 2, B * .3], [R + B * .25, B * .42], [R + B * .92, B * .42], [R + B * 1.1, -B * .34]], area = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2, FULL = area(BK);
    const world = (a) => BK.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]), below = (P, y) => { const o = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = p[1] >= y, b = q[1] >= y; if (a) o.push(p); if (a !== b){ const k = (y - p[1]) / (q[1] - p[1]); o.push([lerp(p[0], q[0], k), y]); } }); return o; };
    const level = (P, v) => { let lo = Math.min(...P.map(p => p[1])), hi = Math.max(...P.map(p => p[1])); for (let i = 0; i < 18; i++){ const c = (lo + hi) / 2; area(below(P, c)) > v ? lo = c : hi = c; } return (lo + hi) / 2; };
    const cap = (a) => { const P = world(a), y = Math.max(P[0][1], P[4][1]); return area(below(P, y)); };           // こぼれずに入る量
    let ang = 0, v = 0, goal = 0, open = false, wait = 0; const vol = new Float32Array(N), low = new MX.Spring(0, 2.6, .5), up = new MX.Spring(0, 4, .42), chain = []; const drops = [], R1 = rng(5);
    const slot = (k) => mod(k * st + ang + PI, TAU) - PI; for (let k = 0; k < N; k++){ const a = slot(k); if (a > .1 && a < 1.8) vol[k] = Math.min(FULL * .8, cap(a)); }
    S.sim = (dt, t) => {
      let cur = 0, best = 9; for (let k = 0; k < N; k++){ const d = Math.abs(slot(k)); if (d < best){ best = d; cur = k; } }
      if (best < .07) vol[cur] = Math.min(cap(slot(cur)), vol[cur] + FULL * .8 / 1.75 * dt);
      const load = clamp(vol[cur] / (FULL * .8)); wait -= dt;
      if (!open && load > .985 && wait < 0){ open = true; wait = .16; goal += st; }                                    // 満ちた：下のてこが傾き、少し遅れて上の止め木が上がる
      low.to = open ? 1 : Math.pow(load, 5) * .22; low.step(dt); up.to = open && ang < goal - st * .3 ? 1 : 0; up.step(dt);
      if (open && wait < 0) v += 2.6 * dt; ang += v * dt; if (ang > goal){ ang = goal; v = v > .05 ? -v * .22 : 0; if (open){ open = false; wait = .3; S.tick = t; } } if (!open){ v += (goal - ang) * 90 * dt; v *= Math.exp(-9 * dt); }
      for (let k = 0; k < N; k++){ const a = slot(k); if (a < .05 || a > 2.4) { if (a >= 2.4 || a < -.2) vol[k] = 0; continue; } const c = cap(a), over = vol[k] - c; if (over > 0){ const out = Math.min(over, (over * 7 + FULL * .25) * dt); vol[k] -= out; const P = world(a), lip = P[4]; let m = out / FULL * 60; while (m > 0){ if (R1() < m) drops.push({ x:cx + lip[0] + (R1() - .3) * 4, y:cy + lip[1], vx:16 + R1() * 22, vy:20 + R1() * 40, r:1 + R1() * 1.9 }); m--; } } }
      for (let i = drops.length; i--;){ const d = drops[i]; d.vy += 620 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.y > h + 20) drops.splice(i, 1); }
    };
    const grain = (c, x, y, ww, hh, n, seed, al = .2) => { const r = rng(seed); c.strokeStyle = `rgba(70,42,14,${al})`; c.lineWidth = 1; for (let i = 0; i < n; i++){ const yy = y + r() * hh; c.beginPath(); c.moveTo(x, yy); c.bezierCurveTo(x + ww * .3, yy + (r() - .5) * 5, x + ww * .7, yy + (r() - .5) * 5, x + ww, yy + (r() - .5) * 3); c.stroke(); } };
    const xl = cx + R + B * 1.34, tx = nar ? Math.min(xl + 40, w - ox - 72) : xl + 34, ty = nar ? 116 : 46, tw = nar ? 66 : 170, spy = cy - B * .62;
    // 拡大の丸窓：満ちていく桶を、大きく見せる
    const mg = nar ? { x:ox + 82, y:84, r:74, z:4.4 } : { x:w - 40 - ox - 165, y:h / 2, r:165, z:4.6 }, mx = cx + R + B * .78, my = cy + B * .12;
    const back = sprite(w, h, dpr, (c) => { c.fillStyle = K.paper; c.fillRect(0, 0, w, h); const q = c.createLinearGradient(0, 0, 0, h * .5); q.addColorStop(0, '#4d7698'); q.addColorStop(.42, 'rgba(110,150,175,.5)'); q.addColorStop(1, 'rgba(239,229,207,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); 
      c.fillStyle = 'rgba(38,74,117,.24)'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .74); c.bezierCurveTo(w * .12, h * .6, w * .2, h * .68, w * .3, h * .76); c.bezierCurveTo(w * .5, h * .9, w * .62, h * .58, w * .78, h * .66); c.bezierCurveTo(w * .9, h * .72, w * .96, h * .8, w, h * .78); c.lineTo(w, h); c.fill();
      const r = rng(11); for (let i = 0; i < 1700; i++){ c.fillStyle = r() < .5 ? 'rgba(255,255,255,.12)' : 'rgba(80,60,30,.07)'; c.fillRect(r() * w, r() * h, 1 + r() * 9, .7); }
      // 水の台：柱・台・水槽
      c.lineWidth = 2; c.strokeStyle = K.ink; const plank = (x, y, ww, hh, s, col = K.wood) => { c.fillStyle = col; c.fillRect(x, y, ww, hh); c.save(); c.beginPath(); c.rect(x, y, ww, hh); c.clip(); grain(c, x - 5, y, ww + 10, hh, Math.max(3, hh / 6), s); c.restore(); c.lineWidth = 2; c.strokeStyle = K.ink; c.strokeRect(x, y, ww, hh); };
      for (const x of nar ? [.72] : [.62, .88]) plank(tx + tw * x, ty + 40, 13, h, 3 + x * 10, K.wood2); if (!nar){ plank(tx + tw * .57, h * .8, tw * .41, 10, 8); plank(tx - 12, ty - 6, tw + 24, 12, 9, K.wood2); } plank(tx, ty + 6, tw, 64, 5); c.fillStyle = K.wat; c.fillRect(tx + 5, ty + 17, tw - 10, 47); c.strokeStyle = K.ink; c.strokeRect(tx + 5, ty + 17, tw - 10, 47); });
    const wood = new Path2D(); { wood.arc(0, 0, R, 0, TAU); wood.closePath(); wood.moveTo(R * .88, 0); wood.arc(0, 0, R * .88, 0, TAU); }
    let q = 1;                                                                                   // 線の太さの倍率（丸窓の中では細くして、拡大しても同じ版画の線に見せる）
    const line = (x0, y0, x1, y1, ww, col) => { g.strokeStyle = K.ink; g.lineWidth = ww + 3.4 * q; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = col; g.lineWidth = ww; const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L * 1.7 * q, uy = (y1 - y0) / L * 1.7 * q; g.beginPath(); g.moveTo(x0 + ux, y0 + uy); g.lineTo(x1 - ux, y1 - uy); g.stroke(); };
    const pw = nar ? 6.5 : 8.6, pxx = tx + (nar ? 10 : 20), fx = xl + (nar ? 30 : 52), fy = cy + (nar ? 9.5 : 13), Ll = fx - xl + (nar ? 0 : 2), Lr = nar ? 26 : 62;
    const spout = () => { g.lineCap = 'butt'; g.lineJoin = 'round'; for (const [ww, c] of [[pw + 4 * q, K.ink], [pw, K.wood]]){ g.strokeStyle = c; g.lineWidth = ww; g.beginPath(); g.moveTo(pxx, ty + 70); g.lineTo(pxx, spy - 14); g.quadraticCurveTo(pxx, spy - 2, pxx - 12, spy - 2); g.lineTo(xl + (c === K.ink ? -1 : 1) * q, spy - 2); g.stroke(); } };
    const jet = (t) => { let cur = 0, best = 9; for (let k = 0; k < N; k++){ const d = Math.abs(slot(k)); if (d < best){ best = d; cur = k; } } const ly = cy + level(world(slot(cur)), Math.max(.5, vol[cur])), jw = nar ? 2.6 : 3.8, fall = () => { g.beginPath(); g.moveTo(xl, spy - 2); g.quadraticCurveTo(sx + 1, spy - 1, sx - 1, ly + q); }; g.lineCap = 'round'; g.strokeStyle = K.ind; g.lineWidth = jw + 2.6 * q; fall(); g.stroke(); g.strokeStyle = K.wat; g.lineWidth = jw; fall(); g.stroke(); g.strokeStyle = '#f6f1e2'; g.lineWidth = jw * .36; g.setLineDash([jw * 1.8, jw * 2.8]); g.lineDashOffset = -t * 34 * jw; fall(); g.stroke(); g.setLineDash([]);
      g.strokeStyle = 'rgba(246,241,226,.9)'; g.lineWidth = 1.2 * q; const u = t * 2.2 % 1; g.beginPath(); g.ellipse(sx - 1, ly + 1.5 * q, B * (.08 + u * .22), B * .035, 0, 0, TAU); g.globalAlpha = 1 - u; g.stroke(); g.globalAlpha = 1; };
    // 桶と水。水面はいつも水平。lim：丸窓の中では、近くの桶だけを描く
    const buckets = (lim) => { for (let k = 0; k < N; k++){ const a = slot(k); if (Math.abs(a) > lim) continue; const P = world(a).map(([x, y]) => [x + cx, y + cy]); g.strokeStyle = K.ink; g.lineWidth = 3.4 * q; g.beginPath(); g.moveTo(cx + (R + B) * Math.cos(a + .012), cy + (R + B) * Math.sin(a + .012)); g.lineTo(cx + (R + B * 1.3) * Math.cos(a + .012), cy + (R + B * 1.3) * Math.sin(a + .012)); g.stroke(); g.fillStyle = k ? '#ecd6a6' : '#8fb0cb'; poly(g, P); g.fill(); if (vol[k] > 1){ g.fillStyle = K.ind; poly(g, below(P, level(P, vol[k]))); g.fill(); } g.strokeStyle = K.ink; g.lineWidth = 2.1 * q; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } };
    const spill = () => { g.lineCap = 'round'; for (const d of drops){ g.strokeStyle = d.r > 1.9 ? K.ind : K.wat; g.lineWidth = d.r * (nar ? 1 : 1.5); g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - d.vx * .018, d.y - d.vy * .018); g.stroke(); } };
    // 下のてこ（桶の重さを受ける）と、朱色の掛け金
    const lever = () => { const a0 = low.x * .2, e1 = [fx - Math.cos(a0) * Ll, fy + Math.sin(a0) * Ll], e2 = [fx + Math.cos(a0) * Lr, fy - Math.sin(a0) * Lr], z = nar ? .7 : 1;
      g.fillStyle = K.wood2; g.strokeStyle = K.ink; g.lineWidth = 2 * q; g.beginPath(); g.moveTo(fx - 9 * z, h + 4); g.lineTo(fx - 5 * z, fy); g.lineTo(fx + 5 * z, fy); g.lineTo(fx + 9 * z, h + 4); g.closePath(); g.fill(); g.stroke();
      g.lineWidth = 1.6 * q; g.beginPath(); g.moveTo(e2[0] - 6, e2[1]); g.lineTo(e2[0] - 6, e2[1] + 16); g.stroke(); g.fillStyle = '#6f7d84'; g.beginPath(); g.ellipse(e2[0] - 6, e2[1] + 30, 15 * z, 15, 0, 0, TAU); g.fill(); g.lineWidth = 2 * q; g.stroke(); line(...e1, ...e2, 6.5 * z, K.wood);
      g.save(); g.translate(...e1); g.scale(-z, z); g.fillStyle = K.red; g.beginPath(); g.moveTo(-7, 4); g.lineTo(8, 4); g.lineTo(8, -9); g.lineTo(3, -9); g.lineTo(2, -4); g.lineTo(-7, -4); g.closePath(); g.fill(); g.strokeStyle = K.ink; g.lineWidth = 1.8 * q / z; g.stroke(); g.restore(); g.fillStyle = K.ink; g.beginPath(); g.arc(fx, fy, 3.4 * z, 0, TAU); g.fill(); return e1; };
    const spokes = sprite(R * 2 + 8, R * 2 + 8, dpr, (c) => { c.translate(R + 4, R + 4); c.strokeStyle = K.ink; for (let i = 0; i < 18; i++){ c.save(); c.rotate(i * TAU / 18); c.fillStyle = i ? K.wood : K.ind; const b = (nar ? 1.7 : 2.6) * (i ? 1 : 2.2); c.fillRect(R * .1, -b, R * .8, b * 2); c.lineWidth = nar ? 1 : 1.3; c.strokeRect(R * .1, -b, R * .8, b * 2); c.restore(); } c.lineWidth = 2; c.fillStyle = K.wood2; c.beginPath(); c.arc(0, 0, R * .56, 0, TAU); c.arc(0, 0, R * .5, 0, TAU, true); c.fill(); for (const r of [.56, .5]){ c.beginPath(); c.arc(0, 0, R * r, 0, TAU); c.stroke(); } c.fillStyle = K.wood; c.fill(wood, 'evenodd'); for (const r of [1, .88]){ c.beginPath(); c.arc(0, 0, R * r, 0, TAU); c.stroke(); } c.lineWidth = 1; for (let i = 0; i < 12; i++){ c.save(); c.rotate(i * TAU / 12 + .09); c.beginPath(); c.moveTo(R * .885, 0); c.lineTo(R * .995, 0); c.stroke(); c.restore(); }
      c.fillStyle = K.ink; c.beginPath(); c.arc(0, 0, R * .13, 0, TAU); c.fill(); c.fillStyle = K.red; c.beginPath(); c.arc(0, 0, R * .07, 0, TAU); c.fill(); });
    S.frame = (dt, t) => {
      q = 1; g.drawImage(back, 0, 0, w, h); g.lineJoin = 'round'; spout();
      g.save(); g.translate(cx, cy); g.rotate(ang); g.drawImage(spokes, -R - 4, -R - 4, R * 2 + 8, R * 2 + 8); g.restore();
      buckets(9); jet(t); spill(); const e1 = lever();
      // くさりと上のてこ・止め木
      const cxn = xl + (nar ? 13 : 20), kx = (cxn - (fx - Ll)) / Ll, c1 = [cxn, lerp(e1[1], fy, kx)], uy = cy - R - B - 25, uf = cx + R * .52, a1 = up.x * (nar ? .13 : .1), U = (x) => [uf + (x - uf) * Math.cos(a1), uy + (x - uf) * Math.sin(a1)], u0 = U(cx - 10), u1 = U(cxn + 6), ch0 = U(cxn);
      g.strokeStyle = K.ink; g.lineWidth = 1.5; const n = Math.round((c1[1] - ch0[1]) / 7); for (let i = 0; i < n; i++){ const y = lerp(ch0[1] + 4, c1[1] - 3, (i + .5) / n); g.beginPath(); g.ellipse(cxn, y, i % 2 ? 1.1 : 2.6, 4.3, 0, 0, TAU); g.stroke(); }
      line(uf, uy, uf, -6, 5, K.wood2); line(...u0, ...u1, nar ? 5 : 7, K.wood); g.fillStyle = K.ink; g.beginPath(); g.arc(uf, uy, 3.6, 0, TAU); g.fill();
      const lx = U(cx + 2), tipy = lx[1] + 25 + B * .6; g.fillStyle = K.red; g.beginPath(); g.moveTo(lx[0] - 7, lx[1] + 3); g.lineTo(lx[0] + 7, lx[1] + 3); g.lineTo(lx[0] + 5, tipy - 8); g.lineTo(lx[0], tipy); g.lineTo(lx[0] - 5, tipy - 8); g.closePath(); g.fill(); g.strokeStyle = K.ink; g.lineWidth = 1.8; g.stroke();
      // 拡大の丸窓
      const rr = mg.r / mg.z, dx = mg.x - mx, dy = mg.y - my, d = Math.hypot(dx, dy), ba = Math.atan2(dy, dx), off = Math.acos((rr - mg.r) / d); g.strokeStyle = K.ink; g.lineWidth = 1.4; g.beginPath(); for (const s of [-1, 1]){ const e = ba + s * off; g.moveTo(mx + rr * Math.cos(e), my + rr * Math.sin(e)); g.lineTo(mg.x + mg.r * Math.cos(e), mg.y + mg.r * Math.sin(e)); } g.moveTo(mx + rr, my); g.arc(mx, my, rr, 0, TAU); g.stroke();
      g.save(); g.beginPath(); g.arc(mg.x, mg.y, mg.r, 0, TAU); g.clip(); g.fillStyle = '#f6eedb'; g.fillRect(mg.x - mg.r, mg.y - mg.r, mg.r * 2, mg.r * 2); g.translate(mg.x, mg.y); g.scale(mg.z, mg.z); g.translate(-mx, -my); q = 1.7 / mg.z; spout();
      g.fillStyle = K.wood; g.strokeStyle = K.ink; g.lineWidth = 2 * q; g.beginPath(); g.arc(cx, cy, R, -.6, .6); g.arc(cx, cy, R * .88, .6, -.6, true); g.closePath(); g.fill(); g.stroke(); buckets(.45); jet(t); spill(); lever(); g.restore(); q = 1;
      g.strokeStyle = K.ink; g.lineWidth = nar ? 7 : 10; g.beginPath(); g.arc(mg.x, mg.y, mg.r, 0, TAU); g.stroke(); g.strokeStyle = K.wood; g.lineWidth = nar ? 3.6 : 6; g.stroke();
    };
  }, { label:'水が桶にたまると掛け金が外れ、大きな水車が桶1つ分だけ進む木版画風の絵', still:3.9 }),
  recipe:[['時間', '桶が満ちるまで約1.75秒 → てこが傾く → 0.16秒遅れて車が動く。1回 約2.3秒（見本の速さ）'], ['丸窓', '桶のまわりを約4.5倍に拡大。線の太さは拡大しない'], ['角度', '桶36個、1回に10度。1つ進んだことが車全体でも分かるように、腕1本と桶1つだけ藍。止まるとき、速さの22%だけ戻ってから落ち着く'], ['水', '水面はいつも水平。桶が傾いて入りきらない分だけ、口からこぼれる'], ['色', '和紙 #efe5cf・藍 #264a75・木 #c79a5b・掛け金だけ朱 #c8432c']],
  reduce:'桶に水がたまっている途中の1枚で止めます。',
  prompt:`水が桶にたまる重さで1つずつ進む、古い水車の時計を Canvas 2D で作ってください。藍と朱の木版画風：和紙 #efe5cf、藍 #264a75、木 #c79a5b、太さ2pxの墨の線 #1f2c3a。上の空は藍から紙色へぼかす。
・大きな車のふちに桶を36個（10度おき）付ける。右端（3時の位置）の桶に、上から細い水の筋が落ちて、約1.75秒で満ちる。水面は桶の傾きに関係なく水平に描く。車は全体を画面に収める。腕の1本（太めの藍 #264a75）と桶の1つ（うすい藍）に色を付け、10度進んだことが車全体でも分かるようにする。
・満ちる桶が小さくて見えないので、丸い拡大窓（約4.5倍、木の色の枠）を横に置き、水位が上がる様子と、桶のくぎを支える朱色の掛け金を大きく見せる。元の場所と細い線で結ぶ。スマホ幅では、丸窓を左上、車を下に並べ替えて、どちらも切らない。
・順番：①満ちる直前に下のてこが少し沈む ②重さがつり合いを越えると、てこが傾き、くさりが上のてこを引く ③0.16秒遅れて、上の朱色の止め木が上がる ④車が重そうに加速して10度だけ回る ⑤止め木が下り、車は小さくはね返って止まる ⑥次の桶にたまり始める。
・桶は下へ回るほど傾き、入りきらない水だけが口からこぼれて、重力で落ちる。
・朱色は、力が切り替わる2つの掛け金と車の中心だけに使う。ずっと回り続けさせず、止まっている時間を長くする。`,
  code:`if (!open && water >= limit){ open = true; delay = .16; goal += Math.PI / 18; } // 満ちたら10度先まで
if (open && delay < 0) speed += 2.6 * dt;      // 重い車なので、ゆっくり加速
angle += speed * dt;
if (angle > goal){                             // 上の止め木に当たる
  angle = goal; speed *= -.22; open = false;   // 少しだけはね返る
}
low.to = open ? 1 : Math.pow(water / limit, 5) * .22; // 下のてこは、満ちる直前に沈み始める` });

/* ---------- オルゴール（3D） ---------- */
items.push({ name:'オルゴール：ピンが歯をはじく', en:'Cylinder Music Box', h:440, wide:true, tags:['3D', 'はじく', '減って止まる', '音'],
  desc:'筒に植えたピンが、くしの歯の先を<b>ゆっくり持ち上げ、外れた瞬間に</b>歯が細かくふるえて消えていきます。持ち上がる歯は金色、はじいた歯は朱色に変えて、いつ鳴るかを目でも追えます。ピンの場所がそのまま楽譜です。歯を押している間のピンは朱色です。奥の羽根が空気の抵抗を受けて、筒の速さを一定に保ちます。「音あり」を押すと、見本のために作った短い曲が鳴ります。',
  init:(el) => { let st, ac = null; const pluck = (k, big) => { if (!st || !st.m || !ac) return; const f = 261.63 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11][k % 7] / 12 + Math.floor(k / 7)), t = ac.currentTime; for (const [mu, a, d] of [[1, .13, 1.5], [2.01, .035, .7], [5.4, .018, .16]]){ const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * mu; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .05); } };
    const stop = MX.view3(el, (S) => {
    const { T } = S, H = PI / 2, brass = S.mat(0xd8a748, .3, .95), brass2 = S.mat(0xb9842f, .42, .9), steel = S.mat(0xdfe3e4, .3, .9), dark = S.mat(0x4b5256, .5, .8), wood = S.mat(0x7a4526, .62, .0), felt = S.mat(0x21473e, .98), lead = S.mat(0x5e6468, .7, .5), blue = S.mat(0x2846a0, .25, .9);
    const CY = .74, RC = .5, LEN = 3.0, K = 15, pitch = 2.72 / (K - 1), X = (k) => -1.36 + k * pitch, RP = RC + .1, ZT = .555, PH = Math.acos(ZT / RP), REV = 15, N = 48;
    // 曲（6/8拍子・8小節。1周で1回）。[刻み, 歯]
    const score = []; [[0, 2, 4], [3, 5, 7], [1, 3, 6], [4, 6, 8], [0, 2, 4], [5, 7, 9], [3, 5, 7], [1, 4, 6]].forEach((c, b) => c.forEach((k, i) => score.push([b * 6 + i * 2, k])));
    [[0, 9], [3, 11], [6, 12], [8, 11], [10, 9], [12, 10], [15, 12], [18, 11], [21, 8], [24, 9], [27, 14], [30, 13], [33, 11], [36, 12], [38, 10], [40, 8], [42, 7], [45, 10]].forEach(q => { if (!score.some(p => p[1] === q[1] && Math.min(mod(p[0] - q[0], N), mod(q[0] - p[0], N)) < 4)) score.push(q); });   // 同じ歯を続けてはじかない（前のピンが外れるまで約3刻み）
    // 箱
    const box = S.group(), W = 4.5, DP = 3.7, BZ = .625, wl = (a, b, c, x, y, z) => { const m = S.box3(a, b, c, wood, .05, box); m.position.set(x, y, z); return m; };
    const gc = document.createElement('canvas'); gc.width = 1024; gc.height = 256; { const c = gc.getContext('2d'), r = rng(9); c.fillStyle = '#7b472a'; c.fillRect(0, 0, 1024, 256); for (let i = 0; i < 260; i++){ const y = r() * 256; c.strokeStyle = r() < .6 ? `rgba(48,22,8,${.08 + r() * .2})` : `rgba(210,140,86,${.05 + r() * .1})`; c.lineWidth = .6 + r() * 2.4; c.beginPath(); for (let x = 0; x <= 1024; x += 64) c.lineTo(x, y + MX.noise(x * .004, y * .02) * 26); c.stroke(); } } const gt = new T.CanvasTexture(gc); gt.colorSpace = T.SRGBColorSpace; wood.map = gt; wood.color.set(0xc79d84); wood.needsUpdate = true;
    wl(W, .14, DP, 0, -.07, BZ); wl(W, .5, .14, 0, .2, BZ + DP / 2 - .07); wl(W, 1.0, .14, 0, .43, BZ - DP / 2 + .07); wl(.14, .36, DP - .1, -W / 2 + .07, .12, BZ); wl(.14, .95, DP - .1, W / 2 - .07, .41, BZ); const fl = S.box3(W - .26, .03, DP - .26, felt, 0, box); fl.position.set(0, .015, BZ);
    { const lid = S.group(box); lid.position.set(0, .95, BZ - DP / 2 + .05); lid.rotation.x = -.32; const l = S.box3(W, 2.1, .12, wood, .05, lid); l.position.y = 1.05; const p = S.box3(W - .5, 1.7, .02, felt, .01, lid); p.position.set(0, 1.05, .062); for (const x of [-1.5, 1.5]){ const h = S.box3(.3, .22, .02, brass, .01, lid); h.position.set(x, .1, .07); } }
    // 台板と受け
    const bed = S.box3(4.05, .09, 1.0, brass2, .02); bed.position.set(0, .1, .02); const lay = (o, x, y, z) => { o.rotation.z = H; o.position.set(x, y, z); return o; };
    for (const x of [-1.68, 1.62]){ const p = S.add(plate(T, [[-.36, -.6], [.36, -.6], [.36, -.1], [.2, .14], [-.2, .14], [-.36, -.1]], null, .08, .012), brass2); p.rotation.y = H; p.position.set(x, CY, 0); const b = lay(S.cyl(.09, .14, steel, 28), x, CY, 0); b.position.x = x; }
    // 筒とピン
    const drum = S.group(); drum.position.y = CY; const c0 = S.cyl(RC, LEN, brass, 96, drum); c0.rotation.z = H; for (const s of [-1, 1]){ const e = S.cyl(RC + .03, .05, brass2, 72, drum); e.rotation.z = H; e.position.x = s * LEN / 2; } const sh = S.cyl(.05, 3.9, steel, 24, drum); sh.rotation.z = H;
    const pins = []; score.forEach(([s, k]) => pins.push([s * TAU / N, X(k)])); { const r = rng(21); for (let i = 0; i < 76; i++) pins.push([Math.floor(r() * N * 2) * TAU / N / 2, X(Math.floor(r() * (K - 1))) + pitch * .5]); }
    const pm = new T.InstancedMesh(new T.CylinderGeometry(.02, .024, .13, 12), S.mat(0xffffff, .35, .55), pins.length), seat = new T.InstancedMesh(new T.CylinderGeometry(.034, .046, .022, 14), brass2, pins.length), pc = new T.Color(), Q = new T.Matrix4(), Q2 = new T.Matrix4(); pins.forEach(([a, x], i) => { Q.makeRotationX(H + a).multiply(Q2.makeTranslation(x, RC + .035, 0)); pm.setMatrixAt(i, Q); pm.setColorAt(i, pc.set(0xb9c2c6)); Q.makeRotationX(H + a).multiply(Q2.makeTranslation(x, RC + .008, 0)); seat.setMatrixAt(i, Q); }); pm.castShadow = true; drum.add(pm, seat); pm.on = new Uint8Array(pins.length);
    // くし：低い音ほど長い歯。先は筒の手前にそろえる
    const L0 = 1.25, L1 = .72, Ln = (k) => lerp(L0, L1, k / (K - 1)), cS = new T.Color(0xdfe3e4), cA = new T.Color(0xffb43c), cR = new T.Color(0xe8421f), ghost = S.mat(0xff8a4a, .6, 0, { transparent:true, opacity:.3, depthWrite:false }), teeth = Array.from({ length:K }, (_, k) => { const L = Ln(k), g = new T.BoxGeometry(pitch * .56, .044, L, 1, 1, 12); g.translate(0, 0, -L / 2); const mt = S.add(g, S.mat(0xdfe3e4, .3, .85, { emissive:0x000000, name:'t' + k })); mt.position.set(X(k), CY, ZT + L); const gh = [1, -1].map(s => { const q = S.add(g.clone(), S.mat(0xff8a4a, .6, 0, { transparent:true, opacity:0, depthWrite:false, name:'g' + k })); q.position.copy(mt.position); q.castShadow = q.receiveShadow = false; q.visible = false; q.s = s; return q; });
      const w = k < 6 ? S.box3(pitch * .52, .1 - k * .008, .2, lead, .01, mt) : null; if (w) w.position.set(0, -.06, -L + .16); return { g, L, mt, w, gh, glow:0, red:0, y0:g.attributes.position.array.slice(), a:0, v:0, held:false, t0:-9, amp:0, d:0, last:NaN, f:lerp(6, 11, k / (K - 1)), ang:score.filter(q => q[1] === k).map(q => q[0] * TAU / N) }; });
    { const P = []; for (let k = 0; k <= 1; k++) P.push([lerp(-1.36 - .1, 1.36 + .1, k), ZT + lerp(L0, L1, k) - .01]); const pl = S.add(plate(T, [[P[0][0], -P[0][1]], [P[0][0], -2.02], [P[1][0], -2.02], [P[1][0], -P[1][1]]], null, .07, .01), steel); pl.rotation.x = -H; pl.position.y = CY; const ft = S.box3(2.9, .56, .34, brass2, .03); ft.position.set(0, CY - .31, 1.86); for (let i = 0; i < 5; i++){ const b = S.cyl(.065, .05, blue, 24); b.position.set(-1.2 + i * .6, CY + .055, 1.88); const s = S.box3(.1, .012, .02, S.mat(0x0c1330, .6), 0); s.position.set(-1.2 + i * .6, CY + .082, 1.88); s.rotation.y = i; } }
    // 左の端：筒のふた（6つの窓と、回転が分かる朱の印）　右：歯車と羽根
    { const e = S.add(plate(T, ringPts(.5, 72), windows(6, .15, .41, .075), .03, .008), brass, drum); e.rotation.y = H; e.position.x = -1.545; const k = S.cyl(.045, .03, S.mat(0xe8421f, .5), 20, drum); k.rotation.z = H; k.position.set(-1.57, .456, 0); }
    const g1 = S.add(plate(T, gearPts(60, .0155, { bl:.1, steps:3 }), windows(5, .12, .36, .07), .06, .005), brass, drum); g1.rotation.y = H; g1.position.x = 1.76; const ga = 2.42, dc = 75 * .0155 / 2, s2 = S.group(); s2.position.set(1.76, CY + Math.sin(ga) * dc, -Math.cos(ga) * dc); s2.rotation.y = H; S.add(plate(T, gearPts(15, .0155, { bl:.1, steps:3 }), null, .08, .003), steel, s2); const g2 = S.add(plate(T, gearPts(24, .021, { bl:.1, steps:3 }), windows(4, .06, .17, .045), .05, .004), brass, s2); g2.position.z = .13; const a2 = S.cyl(.022, .4, steel, 16, s2); a2.rotation.x = H; a2.position.z = .1;
    const fan = S.group(); fan.position.set(1.89, s2.position.y - .03, s2.position.z - .34); { const q = S.cyl(.02, .86, steel, 16, fan); q.position.y = .1; const wm = S.cyl(.055, .2, steel, 20, fan); wm.position.y = 0; for (let i = 0; i < 7; i++){ const r = S.add(new T.TorusGeometry(.058, .009, 8, 24), steel, fan); r.rotation.x = H + .1; r.position.y = -.09 + i * .03; } for (const s of [-1, 1]){ const b = S.box3(.27, .28, .014, brass, .006, fan); b.position.set(s * .15, .3, 0); } }
    { const br = S.box3(.1, 1.1, .1, brass2, .02); br.position.set(1.89, .62, fan.position.z - .16); }
    let th = 0; const W0 = TAU / REV;
    S.sim = (dt) => { const p0 = th; th += W0 * dt;
      teeth.forEach((q, k) => { let hold = null; for (const a of q.ang){ const f = mod(th - a + PI, TAU) - PI, f0 = mod(p0 - a + PI, TAU) - PI; if (f >= -.03 && f < PH) hold = Math.max(0, RP * Math.sin(f) + .02); if (f0 < PH && f >= PH && f0 > 0){ q.amp = RP * Math.sin(PH); q.t0 = 0; q.red = 1; pluck(k); } }
        q.t0 += dt; q.red *= Math.exp(-dt * 2.2); q.glow = hold != null ? clamp(hold / .2) : 0; q.env = hold != null ? 0 : q.amp * .62 * Math.exp(-q.t0 * 2.6); if (hold != null){ q.d = hold; q.held = true; } else { q.held = false; q.d = q.env * Math.cos(TAU * q.f * q.t0); if (Math.abs(q.d) < 2e-4 && q.t0 > .5) q.d = 0; } }); };
    S.frame = () => { drum.rotation.x = -th; s2.rotation.z = mesh(60, th, 15, ga); /* 歯車は、筒の軸から見た向き ga でかみ合う */ fan.rotation.y = th * 4 * 24;
      score.forEach(([s], i) => { const f = mod(th - s * TAU / N + PI, TAU) - PI, on = f > -.03 && f < PH ? 1 : 0; if (on !== pm.on[i]){ pm.on[i] = on; pm.setColorAt(i, pc.set(on ? 0xff3d1f : 0xb9c2c6)); pm.instanceColor.needsUpdate = true; } });     // 歯を押しているピンだけ朱にする
      for (const q of teeth){ const c = q.mt.material; c.color.copy(cS).lerp(cA, q.glow).lerp(cR, q.held ? 0 : q.red); c.emissive.copy(c.color).multiplyScalar(.28 * Math.max(q.glow, q.held ? 0 : q.red));
        for (const o of q.gh){ o.visible = q.env > .012; if (!o.visible) continue; o.material.opacity = clamp(q.env / .13) * .42; const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++){ const s = clamp(-q.y0[i * 3 + 2] / q.L); p.array[i * 3 + 1] = q.y0[i * 3 + 1] + o.s * q.env * s * s * (3 - s) / 2; } p.needsUpdate = true; }
        if (q.d === q.last) continue; q.last = q.d; const p = q.g.attributes.position, y0 = q.y0; for (let i = 0; i < p.count; i++){ const s = clamp(-y0[i * 3 + 2] / q.L); p.array[i * 3 + 1] = y0[i * 3 + 1] + q.d * s * s * (3 - s) / 2; } p.needsUpdate = true; if (q.w){ q.w.position.y = -.06 + q.d * .82; } } };
  }, { cam:[-4.2, 1.52, 2.05], target:[-.5, .93, .5], fov:21, fit:1.95, floor:.26, env:.55, sun:3, sunAt:[-4, 6.5, 4.5], shadow:4.5, bg:'radial-gradient(circle at 34% 20%, #f3e7d0, #d3b88f 88%)', label:'オルゴールの筒が回り、ピンがくしの歯を持ち上げてはじく', still:3.42 });
    st = MX.panel(el, [['m', '音', ['音なし', '音あり'], 0]], (s) => { if (s.m && !ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac) (s.m ? ac.resume() : ac.suspend()).catch(() => {}); });   // 切り替えの途中で見本を閉じると失敗が返るので、受け止める
    return () => { stop(); if (ac) ac.close().catch(() => {}); ac = null; }; },
  recipe:[['時間', '筒は15秒で1周（48の刻み、1つ約0.31秒）'], ['はじく', 'ピンが歯先を約22度ぶん（約0.9秒）押し上げ、外れると毎秒6〜11回ふるえて約1秒で消える（見えるように大きく・遅くしてある）'], ['色の合図', '持ち上がるほど金 #ffb43c、はじいた瞬間に朱 #e8421f。ふれ幅の上と下に、うすい残像'], ['ピン', '太さは歯の幅の約4割、根元に真鍮の座。歯を押している間だけ朱 #ff3d1f'], ['くし', '歯15本。長さ1.25（低い音）→ 0.72（高い音）、低い6本は裏におもり'], ['羽根', '歯車 60対15 → 24枚とウォームで、筒の96倍の速さ'], ['色', '真鍮 #d8a748・鋼 #dfe3e4・木 #7a4526・布 #21473e']],
  reduce:'歯が持ち上がった瞬間の1枚で止めます。音は鳴りません。',
  prompt:`古いオルゴールの中身を three.js で作ってください。くるみの木箱（深い緑の布張り）の中に真鍮の機械があり、左上からの暖かい光。背景は明るいベージュ。
・真鍮の筒（15秒で1周）に細い鋼のピンを植える。1周を48の刻みに分け、曲の音の位置に置く。音に使わないピンを、歯と歯のすき間を通る位置にも75本ほど足す。ピンは根元に小さな真鍮の座を付けて太めにし、筒から浮いて見えないようにする。歯を押している間のピンだけ朱 #ff3d1f に塗る。
・カメラは筒の左の端の外、歯先とほぼ同じ高さから、筒の軸に沿って奥を見る（歯を横から見る向き）。歯先の下にピンが当たっている所が見えることがいちばん大切。奥の羽根まで画面に入れ、箱の全体は写さなくてよい。歯の幅は間隔の約半分にして、ピンを隠さない。
・手前に鋼のくし。歯は15本、左（手前）ほど長い（低い音）。歯の先だけを筒のすぐ手前にそろえる。
・動きの順番：①ピンが下から歯先に触れる ②約22度ぶん、約0.9秒かけてゆっくり押し上げる。歯は根元から先へしなって曲がり、先は歯の長さの約5分の1まで上がる。上がるほど鋼の色から金 #ffb43c に変える ③外れた瞬間に朱 #e8421f にして放し、ばねのようにふるえる。ふるえは毎秒6回（低い音）〜11回（高い音）、約1秒で消える ④ふれ幅の上の端と下の端に、うすい残像を重ねる。色も約1秒で鋼に戻す。拡大縮小や点滅で表さない。
・同じ歯を続けてはじくときは、前のピンが外れるまで3刻み以上あける。
・奥の端に、歯車とウォームで筒の96倍に速めた2枚の羽根を付け、空気の抵抗で速さを保っているように見せる。
・「音あり」を押したときだけ、はじいた瞬間に Web Audio の短い音（基音＋2倍＋5.4倍、約1.5秒で減衰）を鳴らす。`,
  code:`const f = angle(theta - pin.angle);          // ピンがくしの高さを過ぎてからの角度
if (f >= 0 && f < release) tooth.lift = R * Math.sin(f);          // 押し上げている
else tooth.lift = A * Math.exp(-2.6 * s) * Math.cos(2 * Math.PI * hz * s); // 放してから s 秒
for (const p of tooth.points){                // 根元0、先1の割合 u でしならせる
  const u = -p.z / length;
  p.y = p.y0 + tooth.lift * u * u * (3 - u) / 2;
}` });

TABS.push({ id:'gear', label:'歯車と時計', icon:'◴',
  intro:'かみ合い・刻み・繰り上がりなど、力を分けたり、ためて放したりするしくみです。歯の形と歯数の比から計算しているので、歯はめり込まず、止まる所はぴたりと止まります。3Dの見本はドラッグで見る向きを変えられます。',
  sections:[{ title:'回転の比で伝える', layout:'cards lg', items:items.slice(0, 4) }, { title:'刻む・ためて放す', layout:'cards lg', items:items.slice(4) }] });
const day = '2026年12月23日', wiki = 'https://en.wikipedia.org/wiki/';
VD.annotate(TABS, {
  '遊星歯車：止める輪で変わる':{ source:[['Planetary gear ratio calculations（woodgears.ca。歯数の関係と変速の計算）', 'https://woodgears.ca/gear/planetary.html']], checked:day },
  '振り子の刻み：止まる・押す・落ちる':{ source:[['Escapement（Wikipedia。止め面と押す面、1715年ごろにグラハムが広めた）', wiki + 'Escapement']], checked:day },
  'トゥールビヨン：時計の心臓ごと回る':{ source:[['Tourbillon（Wikipedia。止まった四番車とかご、1801年6月26日の特許）', wiki + 'Tourbillon'], ['Escapement（Wikipedia。今の機械式は毎秒6〜8拍が多い）', wiki + 'Escapement']], checked:day },
  '差動装置：曲がると左右がずれる':{ source:[['Differential（Wikipedia。1つの軸の速さは、ほかの2つの平均）', wiki + 'Differential_(mechanical_device)']], checked:day },
  '繰り上がりの連鎖：おもりが落ちる':{ source:[['Pascaline（Wikipedia。おもりをためて落とす繰り上がり。見本は、その考え方を正面から見えるように組み替えたもの）', wiki + 'Pascaline']], checked:day },
  '波動歯車：たわんで減速する':{ source:[['Strain wave gearing（Wikipedia。歯数の差2枚と減速比）', wiki + 'Strain_wave_gearing']], checked:day },
  '円でない歯車：切り紙の列':{ source:[['Non-circular gear（Wikipedia。軸の間が一定なら、半径の和も一定）', wiki + 'Non-circular_gear']], checked:day },
  '水車の時計：満ちて、外れて、1つ進む':{ source:[['Su Song（Wikipedia。1088年の時計台、桶36個、下のてこ・くさり・上の止め）', wiki + 'Su_Song'], ['Science Museum Group（水車の脱進の模型）', 'https://collection.sciencemuseumgroup.org.uk/objects/co894/scale-model-of-su-songs-water-balance-escapement']], checked:day },
  'オルゴール：ピンが歯をはじく':{ source:[['Music box（Wikipedia。筒のピンとくしの歯）', wiki + 'Music_box'], ['How a Mechanical Music Box Works（羽根の調速器）', 'https://musicboxattic.com/blog/how-a-mechanical-music-box-works']], checked:day },
});
})();
