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

/* ---------- 遊星歯車（3色刷りのポスター・SVG） ---------- */
items.push({ name:'遊星歯車：止める輪で変わる', en:'Planetary Gear Set', h:300, tags:['SVG', '基本', '回転の比'],
  desc:'真ん中の太陽歯車、まわりを回る3枚の遊星歯車、外の内歯車。このうち<b>1つを止める</b>と、残りの2つの速さと向きが決まります。止めた部品が黒く変わるので、同じ歯車が3通りの変速機になる様子が見えます。切り替えのつまみや、親と子で速さの違う読み込み中の絵に使えます。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { box, w, h } = S, NS = 18, NP = 21, NR = 60, big = w > 400, R0 = Math.min(h * .462, w * .43), m = R0 / 35.4, cx = big ? R0 * 1.12 + 14 : w / 2, cy = h / 2;
    const C = { paper:'#f4ecd9', red:'#e24a2c', yel:'#efb52e', teal:'#1f7a80', ink:'#1c1a1e' }, rs = NS * m / 2, rp = NP * m / 2, rr = NR * m / 2, ro = rr + m * 4.9;
    const planet = (i) => `<g data-p="${i}"><path d="${dOf(gearPts(NP, m, { bl:.12 }))}${circ(rp * .2)}${[0, 1, 2].map(k => circ(rp * .17, rp * .56 * Math.cos(k * TAU / 3 + .5), rp * .56 * Math.sin(k * TAU / 3 + .5))).join('')}" fill="${C.yel}" fill-rule="evenodd"/></g>`;
    const shoe = (a) => `<path transform="rotate(${a})" d="M${ro + 1} ${-ro * .2}Q${ro * 1.035} 0 ${ro + 1} ${ro * .2}L${ro * 1.1} ${ro * .2}L${ro * 1.1} ${-ro * .2}Z" />`;
    box.insertAdjacentHTML('beforeend', `<svg class="mx-m-gear-svg" viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect width="${w}" height="${h}" fill="${C.paper}"/>
      <g transform="translate(${cx} ${cy})"><circle r="${rr}" fill="#fffaf0"/>
      <g data-k="ring"><path d="${circ(ro)}${dOf(gearPts(NR, m, { ha:1.25, hf:1, bl:-.12 }))}" fill-rule="evenodd"/>${Array.from({ length:12 }, (_, i) => `<circle r="${m * .75}" cx="${(rr + m * 3.1) * Math.cos(i * TAU / 12)}" cy="${(rr + m * 3.1) * Math.sin(i * TAU / 12)}" fill="${i ? C.paper : C.yel}"/>`).join('')}</g>
      ${[0, 1, 2].map(planet).join('')}
      <g data-k="arm" style="mix-blend-mode:multiply"><path d="${(() => { const a = rs + rp, q = rp * .34; let s = ''; for (let i = 0; i < 3; i++){ const c = i * TAU / 3, d = c + TAU / 3, X = a * Math.cos(c), Y = a * Math.sin(c); s += (i ? 'L' : 'M') + (X + q * Math.cos(c - PI / 2.2)) + ' ' + (Y + q * Math.sin(c - PI / 2.2)) + `A${q} ${q} 0 0 1 ` + (X + q * Math.cos(c + PI / 2.2)) + ' ' + (Y + q * Math.sin(c + PI / 2.2)) + `Q${rs * .62 * Math.cos((c + d) / 2)} ${rs * .62 * Math.sin((c + d) / 2)} ` + (a * Math.cos(d) + q * Math.cos(d - PI / 2.2)) + ' ' + (a * Math.sin(d) + q * Math.sin(d - PI / 2.2)); } return s + 'Z'; })()}"/></g>
      <g data-k="sun"><path d="${dOf(gearPts(NS, m, { bl:.12 }))}"/><circle r="${rs * .3}" fill="${C.paper}"/><circle cx="${rs * .6}" r="${rs * .13}" fill="${C.paper}"/></g>
      <path data-t fill="none" stroke="${C.ink}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><circle data-pen r="${m * .95}" fill="${C.ink}" stroke="${C.paper}" stroke-width="1.5"/>
      <g data-shoe fill="${C.ink}">${shoe(0)}${shoe(180)}</g></g>
      ${big ? `<g transform="translate(${cx + ro * 1.1 + 22} 0)" fill="${C.ink}" font-family='${FONT}'><text y="${h * .38}" font-size="${Math.min(58, (w - cx - ro * 1.1 - 40) / 3.35)}" font-weight="900" data-n letter-spacing="-2"></text><text y="${h * .38 + 26}" font-size="13" font-weight="700" data-a></text><text y="${h * .38 + 46}" font-size="13" data-b></text><g transform="translate(6 ${h * .72})" font-size="12" font-weight="700">${[['sun', '中央'], ['arm', '腕'], ['ring', '外の輪']].map(([k, t], i) => `<circle cy="${i * 21 - 4}" r="6" data-l="${k}"/><text x="14" y="${i * 21}">${t}</text>`).join('')}</g></g>` : ''}</svg>`);
    const svg = box.querySelector('svg.mx-m-gear-svg'), q = (s) => svg.querySelector(s), P = [0, 1, 2].map(i => q(`[data-p="${i}"]`)), arm = q('[data-k=arm]'), sun = q('[data-k=sun]'), ring = q('[data-k=ring]'), tr = q('[data-t]'), pen = q('[data-pen]'), sh = [...q('[data-shoe]').children];
    const base = { sun:C.red, arm:C.teal, ring:C.teal }, lum = { sun:0, arm:0, ring:0 }, mix = (a, b, k) => { const f = (x) => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = f(a), B = f(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k)))})`; };
    let s = .1, c = -PI / 2, ws = 0, wc = 0, mode = -1, pts = [], gap = 0;
    const M = [['ring', 3.1, 3.1 * NS / (NS + NR), (1 + NR / NS), '中央 → 腕', '同じ向きにゆっくり'], ['sun', 0, 1.15, (NS + NR) / NR, '外 → 腕', '同じ向きに少しだけ遅く'], ['arm', 3.1, 0, NR / NS, '中央 → 外', '向きが逆になる']];
    S.sim = (dt, t) => {
      const want = !st || st.m === 0 ? Math.floor(t / 6) % 3 : st.m - 1; if (want !== mode){ mode = want; gap = .55; }
      gap -= dt; const o = M[mode], go = gap > 0 ? 0 : 1; ws = damp(ws, o[1] * go, gap > 0 ? 9 : 3.2, dt); wc = damp(wc, o[2] * go, gap > 0 ? 9 : 3.2, dt); s += ws * dt; c += wc * dt;
      for (const k in lum) lum[k] = damp(lum[k], M[mode][0] === k ? 1 : 0, 9, dt);
      const p0 = mesh(NS, s, NP, c), X = (rs + rp) * Math.cos(c) + rp * .8 * Math.cos(p0), Y = (rs + rp) * Math.sin(c) + rp * .8 * Math.sin(p0); if (gap > 0 && gap < .1) pts = []; if (gap <= 0) pts.push([X, Y]); if (pts.length > 700) pts.shift(); S.pen = [X, Y];
    };
    S.frame = () => {
      const D = 180 / PI; let r = 0; P.forEach((g, i) => { const f = c + i * TAU / 3, p = mesh(NS, s, NP, f); if (!i) r = f - (f - p) * NP / NR; g.setAttribute('transform', `translate(${(rs + rp) * Math.cos(f)} ${(rs + rp) * Math.sin(f)}) rotate(${p * D})`); });
      sun.setAttribute('transform', `rotate(${s * D})`); arm.setAttribute('transform', `rotate(${c * D})`); ring.setAttribute('transform', `rotate(${r * D})`);
      for (const [k, g] of [['sun', sun], ['arm', arm], ['ring', ring]]) g.firstElementChild.setAttribute('fill', mix(base[k], C.ink, lum[k])), big && q(`[data-l=${k}]`).setAttribute('fill', mix(base[k], C.ink, lum[k]));
      sh.forEach((e, i) => { e.setAttribute('transform', `translate(${(i ? -1 : 1) * lerp(m * 3, 0, ease.outBack(clamp(lum.ring)))} 0) rotate(${i * 180})`); e.setAttribute('opacity', clamp(lum.ring * 3)); });
      if (S.pen){ pen.setAttribute('cx', S.pen[0]); pen.setAttribute('cy', S.pen[1]); } tr.setAttribute('d', pts.length > 1 ? 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') : '');
      if (big && mode >= 0){ const o = M[mode]; q('[data-n]').textContent = o[3].toFixed(2) + '回'; q('[data-a]').textContent = 'で1回まわる（' + o[4] + '）'; q('[data-b]').textContent = o[5]; }
    };
  }, { label:'遊星歯車。止める部品を替えると、残りの歯車の速さと向きが変わる', still:5.8, cls:'mx-m-gear-planet' }); st = MX.panel(el, [['m', '止める部品', ['自動', '外の輪を止める', '中央を止める', '腕を止める'], 0]]); return stop; },
  recipe:[['歯数', '太陽18・遊星21（3枚）・内歯60'], ['減速比', '1 + 60÷18 = 4.33（外の輪を止めたとき）'], ['時間', '止める部品は6秒ごとに交代。替わり目は0.55秒止まってから加速'], ['色', '朱 #e24a2c・黄 #efb52e・青緑 #1f7a80・墨 #1c1a1e']],
  reduce:'外の輪を止めた状態の1枚で止めます。「▶ 動かす」で動きます。',
  prompt:`遊星歯車の動く図を SVG で作ってください。紙色 #f4ecd9 の上に、朱・黄・青緑の3色刷りのポスターのような平らな塗りで描きます。
・歯数は 太陽18、遊星21を3枚（120度おき）、外の内歯車60。モジュールは共通で、歯の形は圧力角20度のインボリュート。
・位置の計算：太陽の角度 s と腕の角度 c を持ち、遊星の角度は「歯と溝が向かい合う」条件 f + π − π/21 + (f − s)×18/21（f は腕の向き）から毎フレーム求める。内歯車も遊星から逆算し、別々に回さない。
・モード3つ：外の輪を止める（中央4.33回で腕1回）／中央を止める（外の輪1.3回で腕1回）／腕を止める（中央3.33回で外の輪1回、逆向き）。6秒ごとに交代し、替わり目は0.55秒止まってから、ゆっくり加速する。
・止まっている部品だけを墨色 #1c1a1e に変え、外の輪には左右からブレーキの板を当てる。
・遊星の1点の通り道を細い墨の線で残す。線形の一定回転のくり返しだけにしない。`,
  code:`const mesh = (Na, a, Nb, f) => f + Math.PI - Math.PI / Nb + (f - a) * Na / Nb; // かみ合う相手の角度
planets.forEach((g, i) => {
  const f = arm + i * Math.PI * 2 / 3;            // 腕の先の向き
  const p = mesh(18, sun, 21, f);                 // 遊星の自転
  if (i === 0) ring = f - (f - p) * 21 / 60;      // 内歯車は遊星から決まる
  g.setAttribute('transform', \`translate(\${R * Math.cos(f)} \${R * Math.sin(f)}) rotate(\${p * 180 / Math.PI})\`);
});` });

/* ---------- 円でない歯車（切り紙） ---------- */
// 基準ラックの歯を、閉じた曲線に沿って転がして歯を作る。curve:{ at(t):[r], N 等分 } t0 の順に反時計回り
function rollGear(rs, teeth, off, { ha = .85, hf = 1.12, pa = 20, bl = .05 } = {}){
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
    const { g, w, h, dpr } = S, nar = w < 560, e = .43, n1 = 13, r0 = (t) => 3 + e * Math.cos(3 * t), G = [{ r:r0, k:3, off:0 }];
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
      const cut = (c) => { const n = q.k > 1 ? q.k * 2 : 3; for (let j = 0; j < n; j++){ const a = (j + .5) / n * TAU, R = q.r(a) * u; c.save(); c.rotate(a); c.moveTo(R * .3, 0); c.bezierCurveTo(R * .4, -R * (q.k < 3 ? .3 : .2), R * .64, -R * (q.k < 3 ? .26 : .17), R * .66, 0); c.bezierCurveTo(R * .64, R * (q.k < 3 ? .26 : .17), R * .4, R * (q.k < 3 ? .3 : .2), R * .3, 0); c.restore(); } };
      const layer = (path, col, grain) => { const im = sprite(sz, sz, dpr, (c) => { c.translate(c0, c0); c.beginPath(); path(c); c.fillStyle = col; c.fill('evenodd'); if (grain){ c.globalCompositeOperation = 'source-atop'; c.fillStyle = c.createPattern(noise, 'repeat'); c.fillRect(-c0, -c0, sz, sz); } }); return im; };
      const L = (P) => (c) => { P.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
      const A = L(pts), B = (c) => { L(inner(.8))(c); cut(c); }, blur = (path, b) => sprite(sz, sz, 1, (c) => { c.translate(c0, c0); c.filter = `blur(${b}px)`; c.beginPath(); path(c); c.fillStyle = '#06201f'; c.fill('evenodd'); });
      Object.assign(q, { sz, c0, a:layer(A, pal[i][0], 1), b:layer(B, pal[i][1], 1), ah:layer(A, '#fffaf0'), bh:layer(B, '#fffaf0'), as:blur(A, 5), bs:blur(B, 2.5) });
    });
    const put = (im, q, a, dx, dy, al = 1) => { g.save(); g.globalAlpha = al; g.translate(q.x + dx, q.y + dy); g.rotate(a); g.drawImage(im, -q.c0, -q.c0, q.sz, q.sz); g.restore(); };
    S.frame = (dt, t) => {
      const bg = g.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#2c7472'); bg.addColorStop(1, '#1b5456'); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = g.createPattern(noise, 'repeat'); g.fillRect(0, 0, w, h);
      G[0].a0 = t * .52 + .35; for (let i = 1; i < G.length; i++){ const q = G[i]; q.a0 = q.f + PI + q.link.psi(q.f - G[q.up].a0); }
      for (const q of G) put(q.as, q, q.a0, 5, 9, .5); for (const q of G){ put(q.ah, q, q.a0, -.7, -.9); put(q.a, q, q.a0, 0, 0); }
      for (const q of G){ put(q.bs, q, q.a0, 2.5, 4.5, .45); put(q.bh, q, q.a0, -.7, -.9); put(q.b, q, q.a0, 0, 0);
        const r = u * .2; g.fillStyle = 'rgba(6,32,31,.4)'; g.beginPath(); g.arc(q.x + 2, q.y + 3, r, 0, TAU); g.fill(); const m = g.createRadialGradient(q.x - r * .4, q.y - r * .5, r * .1, q.x, q.y, r); m.addColorStop(0, '#fff3c4'); m.addColorStop(.5, '#d4a43c'); m.addColorStop(1, '#8a6218'); g.fillStyle = m; g.beginPath(); g.arc(q.x, q.y, r, 0, TAU); g.fill(); }
    };
  }, { label:'切り紙で作った、円でない歯車の列がかみ合って回る', still:2.2 }),
  recipe:[['山と歯の数', '真ん中から外へ 山 3・2・1・1、歯 39・26・13・13（左右に3枚ずつ。狭い画面は片側）'], ['元の曲線', '大きな1枚が r = 3 + 0.43cos3θ'], ['時間', '大きな1枚は毎秒0.52ラジアンで一定（1周 約12秒）'], ['影', 'いつも右下（横5px・下9px、ぼかし5px）']],
  reduce:'かみ合った状態の1枚で止めます。「▶ 動かす」で動きます。',
  prompt:`円でない歯車が7枚（真ん中の大きな1枚から左右へ3枚ずつ）つながって回る絵を、切り紙の質感で Canvas 2D に作ってください。背景は深い青緑 #2c7472→#1b5456、紙は生成り #e8dcc0・からし #e3a63a・朱 #c8492f・#d9694a、濃い青緑 #17484b。
・1枚目は3つの山を持つ丸い三角：半径 r(θ) = 3 + 0.43cos(3θ)。一定の速さ（1周およそ12秒）で回す。
・相手の形は計算で決める：軸の間の長さ d を一定とし、相手の半径 = d − r(θ)、相手の回転角 = ∫ r/(d − r) dθ。相手が山2個・1個で閉じるように d を二分法で求める。これを左右それぞれ3回くり返して、だ円→たまご形→たまご形と並べる。
・歯は、圧力角20度のまっすぐな基準ラックを曲線の長さに沿って転がして作り、めり込まないようにする。歯数は 39・26・13・13。
・大きな1枚は一定、小さいほど速さのむらが大きく「ためて、すっと走る」ように見えること。
・紙は2枚重ね（歯のある台紙と、しずく形の窓を抜いた上の紙）。影は回転させず、いつも右下（横5px・下9px、ぼかし5px）に落とす。中心は真鍮の割りピン。`,
  code:`// 相手の歯車：半径の和 d は一定、回転は半径の比をためていく
function partner(r1, turns){           // turns = 相手が回る周の数
  const sum = d => { let a = 0; for (let i = 0; i < 2880; i++){ const r = r1(i / 2880 * 6.2832); a += r / (d - r); } return a / 2880; };
  let lo = 3.5, hi = 40;               // 二分法で、ちょうど閉じる d を探す
  for (let i = 0; i < 60; i++){ const d = (lo + hi) / 2; sum(d) > turns ? lo = d : hi = d; }
  return { d:lo, r2:t => lo - r1(t) }; // t は1枚目の接点の角度
}` });

/* ---------- 直進脱進機（青焼きの図面・Canvas） ---------- */
items.push({ name:'振り子の刻み：止まる・押す・落ちる', en:'Deadbeat Escapement', h:340, tags:['2D', '図面', '間欠'],
  desc:'振り子が1往復するあいだに、がんぎ車（歯が30枚）がちょうど1枚分進みます。歯先は<b>止め面</b>の上ではぴたりと止まり、振り子が真ん中を通るときだけ<b>斜面</b>をすべって振り子を軽く押し、すぐ反対の爪に落ちます。黄色が「止まる」、朱色が「押す」です。時計らしい「コッ、コッ」という動きの元になります。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, D = PI / 180, ch = 74, Hm = h - ch, R = Math.min(w * .42, 172), ax = w / 2, ay = 36, K = { bg:'#14406b', line:'#e4eef4', dim:'rgba(214,230,240,.5)', y:'#ffd257', r:'#ff9168' };
    // 寸法（がんぎ車の半径を1とする）。支点から爪までの角度は左右45度、歯7枚半をまたぐ
    const N = 30, wd = 4.8 * D, ro = 1 + wd / 2, ri = 1 - wd / 2, a = 1.9, b = 3.1, AMP = 6, bE = (r) => 225 + lerp(-a, b, inv(ro, ri, r)), bX = (r) => 315 + lerp(a, -b, inv(ri, ro, r));
    const tip = (p, j) => { const t = p - j * 12 * D, x = Math.cos(t), y = Math.sin(t) - Math.SQRT2; return [Math.hypot(x, y), mod(Math.atan2(y, x) / D, 360)]; };
    // 歯先が、角度 th の爪の中に入っているか。0:なし 1:左 2:右
    const hit = (p, th) => { for (let j = 0; j < N; j++){ const [r, q] = tip(p, j); if (r < ri || r > ro) continue; if (q > 195 && q < bE(r) + th) return 1; if (q < 345 && q > bX(r) + th) return 2; } return 0; };
    let p = 0, v = 0, th = AMP, side = 0, face = 0, p0 = 0; const log = []; for (let i = 0; i < 900 && !hit(p - .0005, th); i++) p -= .0005;
    S.sim = (dt, t) => { const n = 4; for (let k = 0; k < n; k++){ th = AMP * Math.cos(PI * (t - dt + dt * (k + 1) / n)); v = Math.min(3.2, v + 60 * dt / n); let go = v * dt / n; const s0 = p; while (go > 0){ const q = Math.min(go, .0006), x = hit(p - q, th); if (x){ side = x; v = 0; break; } p -= q; go -= q; } const moved = s0 - p; face = moved < 1e-5 ? 1 : (v === 0 ? 2 : 0); } S.st = face; log.push([th, (p0 - p) / D, S.st]); if (log.length > 361) log.shift(); };
    for (let i = 1; i <= 360; i++) S.sim(1 / 60, i / 60);   // 記録紙に、先に6秒ぶん書いておく
    // 図面の下地（1回だけ描く）
    const back = sprite(w, h, dpr, (c) => { c.fillStyle = K.bg; c.fillRect(0, 0, w, h); const nz = rng(3); for (let i = 0; i < 900; i++){ c.fillStyle = `rgba(255,255,255,${nz() * .035})`; c.fillRect(nz() * w, nz() * h, 1 + nz() * 26, 1); } c.strokeStyle = 'rgba(214,230,240,.09)'; c.lineWidth = 1; for (let x = .5 + (w / 2) % 18; x < w; x += 18){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, Hm); c.stroke(); } for (let y = .5; y < Hm; y += 18){ c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.strokeStyle = K.dim; c.setLineDash([14, 4, 3, 4]); c.beginPath(); c.moveTo(ax, 6); c.lineTo(ax, Hm); const q = 1.18 * R * Math.SQRT1_2; for (const s of [-1, 1]){ c.moveTo(ax, ay); c.lineTo(ax + s * q, ay + q); } c.stroke(); c.beginPath(); c.arc(ax, ay + R * Math.SQRT2, R, PI * 1.02, PI * 1.98); c.stroke(); c.setLineDash([]);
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
      // 振り子の棒（二重線）。車の後ろ
      g.save(); g.translate(ax, ay); g.rotate(-th * D); g.fillStyle = K.bg; g.fillRect(-3.5, 0, 7, h); g.strokeStyle = K.line; g.lineWidth = 1.1; g.strokeRect(-3.5, 0, 7, h); g.restore();
      g.save(); g.translate(ax, cy); g.rotate(-p); g.fillStyle = 'rgba(78,132,176,.62)'; g.fill(wheel, 'evenodd'); g.strokeStyle = K.line; g.lineWidth = 1.35; g.stroke(wheel);
      // いま爪に触れている歯を塗る
      if (side){ let bj = 0, bd = 9; for (let j = 0; j < N; j++){ const [r, q] = tip(p, j), d = Math.abs(q - (side === 1 ? 225 : 315)) + Math.abs(r - 1) * 60; if (d < bd){ bd = d; bj = j; } } g.rotate(bj * 12 * D); g.beginPath(); [[1, 0], [.995, .8], [.93, 2.8], [.872, 6.2], [.79, 6.2], [.79, 1.2], [.885, 1.7]].forEach(([r, d], i) => g[i ? 'lineTo' : 'moveTo'](...pol(r * R, d))); g.closePath(); g.fillStyle = col; g.fill(); }
      g.restore();
      g.save(); g.translate(ax, ay); g.rotate(-th * D); g.fillStyle = 'rgba(38,92,140,.93)'; g.fill(anchor, 'evenodd'); nib.forEach((n, i) => { g.fillStyle = side === i + 1 && S.st ? col : g.createPattern(hatch, 'repeat'); g.fill(n); }); g.strokeStyle = K.line; g.lineWidth = 1.7; g.stroke(anchor); g.restore();
      const big = w > 400; txt('90°', ax - R * .24, ay + R * .42 + 14, K.line); if (big){ txt(S.st === 1 ? '止まる' : S.st === 2 ? '押す' : '落ちる', side === 1 ? 22 : w - 22, ay + R * .84, col, side === 1 ? 'left' : 'right', '900 17px '); txt('歯 30枚', 14, 22); txt('1周 60秒', 14, 40); }
      else txt(S.st === 1 ? '止まる' : S.st === 2 ? '押す' : '落ちる', 12, 22, col, 'left', '900 15px ');
      g.restore();
      // 記録紙：上が振り子の角度、下が車の進み
      const y0 = Hm, xs = 12, xe = w - 16, n = 360, X = (i) => xe - (log.length - 1 - i) / n * (xe - xs); g.fillStyle = '#0f3357'; g.fillRect(0, y0, w, ch); g.strokeStyle = K.dim; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y0 + .5); g.lineTo(w, y0 + .5); g.stroke();
      if (log.length > 1){ g.strokeStyle = K.line; g.lineWidth = 1.5; g.beginPath(); log.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(i), y0 + 21 - q[0] * 2)); g.stroke(); const last = log[log.length - 1][1], yy = (q) => y0 + ch - 12 - (q - last + 24) * 1.05; g.lineWidth = 2.4; g.strokeStyle = K.y; g.save(); g.beginPath(); g.rect(0, y0 + 1, w, ch); g.clip(); g.beginPath(); log.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(i), yy(q[1]))); g.stroke(); g.restore(); g.fillStyle = col; g.beginPath(); g.arc(xe, y0 + 21 - th * 2, 4, 0, TAU); g.arc(xe, yy(last), 4, 0, TAU); g.fill(); }
    };
  }, { label:'振り子の時計のしくみ。がんぎ車の歯が、左右の爪に交代で止められながら進む図面', still:1.52 }),
  recipe:[['時間', '振り子の1往復 2秒（1拍1秒）。がんぎ車は60秒で1周'], ['角度', '歯30枚（12度おき）、1拍で6度進む。爪は歯7枚半（90度）をまたぐ'], ['振れ幅', '±6度（本物の約2〜3倍に広げて描いている）。押す斜面は5度ぶん'], ['色', '青 #14406b・線 #e4eef4・止まる #ffd257・押す #ff9168']],
  reduce:'歯が斜面を押している瞬間の1枚で止めます。',
  prompt:`振り子時計の「直進脱進機」が動く図面を Canvas 2D で作ってください。青焼きの図面のように、濃い青 #14406b の地に白に近い線 #e4eef4 で描きます。
・がんぎ車は歯30枚。半径を1として、アンクル（いかり形の部品）の支点は車の中心から √2 上に置く。左右の爪は支点から45度ずつ下、距離1の所。
・爪の側面は支点を中心にした円弧（止め面）、先端は斜めの面（押す面）にする。幅は車の角度で4.8度ぶん。
・動き：振り子は角度 = 6度 × cos(π×秒) で振れ続ける。車は「進もうとするが、歯先が爪の中に入る手前で止まる」を毎フレーム細かく刻んで計算する。決め打ちのアニメーションにしない。
・見え方：①歯先が止め面に乗ると完全に静止（黄 #ffd257）②振り子が中央を通るとき斜面をすべって押す（朱 #ff9168）③外れてすぐ反対の爪に落ちる。1拍1秒、1拍で6度。
・下に高さ74pxの記録紙を付け、振り子の角度（なめらかな波）と車の進み（階段）を右から左へ流す。`,
  code:`// 歯先が爪の中に入るまで、車を細かく進める
let go = speed * dt;
while (go > 0){
  const step = Math.min(go, .0006);
  if (inPallet(wheel - step, anchorAngle)){ speed = 0; break; } // 爪に当たったら止まる
  wheel -= step; go -= step;
}
anchorAngle = 6 * Math.cos(Math.PI * t); // 振り子：1拍1秒` });

/* ---------- 繰り上がり（ほうろうの計算機・Canvas） ---------- */
items.push({ name:'繰り上がりの連鎖：おもりが落ちる', en:'Falling-weight Carry', h:340, tags:['2D', 'ためて放す', '連鎖'],
  desc:'数字が増えるほど、その位のおもりが少しずつ持ち上がります。9から0に変わる瞬間に<b>おもりが外れて落ち</b>、その勢いが下のてこを打って、左どなりの位を1つだけ送ります。99999の次は、右から左へドミノのように落ちていきます。達成の演出や、桁が変わる特別な瞬間の見せ方に使えます。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, n = 6, c = Math.min(82, (w - 10) / 6.35), x0 = w / 2 - c * 2.5 - c * .06, dy = 30 + c * .55, dh = c * 1.02, dw = c * .66, floor = h - 40, top = dy + dh / 2 + 34, wh = c * .52, Hs = floor - 10 - wh - top, X = (i) => x0 + i * c;
    const K = { red:'#7c2024', deep:'#541317', ivory:'#f5ecd8', ink:'#2b1a16', brass:'#dca544', steel:'#c3beb4' }, CYC = 11.6;
    const col = Array.from({ length:n }, () => ({ d:0, v:new MX.Spring(0, 5.2, .5), y:0, vy:0, free:false, hit:0, see:new MX.Spring(0, 7, .3), wind:0 }));
    let beat = -1, cyc = -1, key = new MX.Spring(0, 5, .6), shake = new MX.Spring(0, 13, .28); const put = (i, d) => { const q = col[i]; q.d = d; q.v.x = q.v.to = d; q.v.v = 0; q.y = d % 10 / 9; q.vy = 0; q.free = false; };
    const start = () => [0, 9, 9, 9, 9, 0].forEach((d, i) => put(i, d)); start();
    const add = (i) => { if (i < 0) return; const q = col[i]; q.d++; q.v.to = q.d; };
    S.sim = (dt, t) => {
      const u = t % CYC, k = Math.floor(t / CYC); if (k !== cyc){ cyc = k; beat = 0; start(); }
      const T = [.5, .98, 1.46, 1.94, 2.42, 2.9, 3.38, 3.86, 4.34, 5.75]; while (beat < 10 && u > T[beat]){ add(5); key.v += 26; beat++; }
      // 巻き直し：左の位から順に、0→9 へ巻き上げる
      if (u > 8.7){ for (let i = 1; i < 5; i++){ const q = col[i], e = ease.inOutCubic(inv(8.8 + (i - 1) * .16, 10.3 + (i - 1) * .16, u)); q.d = 9; q.v.x = q.v.to = e * 9; q.v.v = 0; q.y = e; q.free = false; q.vy = 0; } const e = ease.inOutCubic(inv(9, 9.8, u)); if (u > 9){ col[0].v.x = col[0].v.to = 1 - e; col[0].y = (1 - e) / 9; col[5].v.x = col[5].v.to = 10; } }
      key.step(dt); shake.step(dt);
      col.forEach((q, i) => { const old = q.v.x; if (u <= 8.7) q.v.step(dt); q.see.step(dt); q.hit = Math.max(0, q.hit - dt * 3.4);
        if (!q.free && old < 9.45 && q.v.x >= 9.45 && u < 8.7){ q.free = true; q.vy = 0; }                                  // 9を過ぎたら、つめが外れる
        if (q.free){ q.vy += 11 * dt; q.y -= q.vy * dt; if (q.y <= -.03){ const s = q.vy; q.y = -.03; q.vy = s > .8 ? -s * .24 : 0; if (s > .8){ q.see.v += s * 9; } if (s > 2){ q.hit = 1; shake.v += 34; add(i - 1); } if (s <= .8){ q.free = false; q.y = 0; } } }
        else if (u <= 8.7){ const z = mod(q.v.x, 10); q.y = damp(q.y, q.d >= 10 ? 0 : clamp(z / 9, 0, 1), 26, dt); } });
    };
    const rr = (x, y, ww, hh, r) => { g.beginPath(); g.roundRect(x, y, ww, hh, r); }, grad = (x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([a, b]) => q.addColorStop(a, b)); return q; };
    const metal = (x, ww, a, b, d) => grad(x, 0, x + ww, 0, [[0, d], [.22, a], [.34, '#fff6dc'], [.5, a], [1, b]]);
    const back = sprite(w, h, dpr, (b) => { b.fillStyle = K.red; b.fillRect(0, 0, w, h); const l = b.createRadialGradient(w * .3, 0, 10, w * .4, h * .3, w * .9); l.addColorStop(0, 'rgba(255,190,150,.26)'); l.addColorStop(1, 'rgba(40,0,8,.34)'); b.fillStyle = l; b.fillRect(0, 0, w, h); b.strokeStyle = 'rgba(245,214,150,.5)'; b.lineWidth = 1.5; b.strokeRect(5.5, 5.5, w - 11, h - 11);
      for (let i = 0; i < n; i++){ const x = X(i) - c * .33; b.fillStyle = K.deep; b.beginPath(); b.roundRect(x, top - 14, c * .52, floor - top + 16, 5); b.fill(); b.strokeStyle = 'rgba(0,0,0,.35)'; b.lineWidth = 2; b.beginPath(); b.moveTo(x + 2, floor); b.lineTo(x + 2, top - 10); b.lineTo(x + c * .5, top - 10); b.stroke(); b.strokeStyle = 'rgba(245,214,150,.38)'; b.lineWidth = 1; for (let k = 0; k <= 9; k++){ const y = floor - 10 - wh / 2 - Hs * k / 9; b.beginPath(); b.moveTo(x + c * .52 + 3, y); b.lineTo(x + c * .52 + (k % 9 ? 7 : 12), y); b.stroke(); } } });
    S.frame = () => {
      g.drawImage(back, 0, 0, w, h); g.translate(0, shake.x * .5);
      // 軸
      g.fillStyle = grad(0, dy - 5, 0, dy + 5, [[0, '#7d7870'], [.35, '#f2eee4'], [1, '#6a655e']]); g.fillRect(8, dy - 5, w - 16, 10);
      for (let i = n - 1; i >= 0; i--){ const q = col[i], x = X(i), v = q.v.x;
        // てこ：右の端をおもりが打ち、左の端が押し棒を上げる
        const pv = x - c * .34, a = clamp(q.see.x, -.14, .6) * .85; if (i > 0){ const L = c * .27, up = Math.sin(a) * L, rx = pv - L * .93, ry = floor + 12 - up, rt = dy + dh * .5 - 1 - up;
          g.strokeStyle = '#4a4540'; g.lineWidth = 4.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx, rt); g.stroke(); g.strokeStyle = K.steel; g.lineWidth = 2.6; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx, rt); g.stroke(); g.fillStyle = K.brass; g.beginPath(); g.moveTo(rx - 4, rt + 3); g.lineTo(rx + 4, rt + 3); g.lineTo(rx, rt - 6); g.fill();
          g.save(); g.translate(pv, floor + 12); g.rotate(a); g.fillStyle = K.steel; rr(-L - 3, -3, L * 2 + 8, 6, 3); g.fill(); g.fillStyle = K.brass; rr(L * .55, -6, L * .62, 5, 2); g.fill(); g.restore(); g.fillStyle = '#e8c06a'; g.beginPath(); g.moveTo(pv - 8, floor + 25); g.lineTo(pv + 8, floor + 25); g.lineTo(pv, floor + 11); g.fill(); g.fillStyle = K.deep; g.beginPath(); g.arc(pv, floor + 13, 2, 0, TAU); g.fill(); }
        // ひもとおもり
        const wx = x - c * .07, wy = floor - 10 - wh - Hs * q.y, ww = c * .36, sag = q.free ? 5 : 0; g.strokeStyle = '#f0dcae'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(wx, dy + dh / 2 - 4); g.quadraticCurveTo(wx + sag, (dy + wy) / 2, wx, wy); g.stroke();
        if (q.vy > 1.4 && q.free){ g.fillStyle = grad(0, wy - 46, 0, wy, [[0, 'rgba(255,214,140,0)'], [1, 'rgba(255,214,140,.4)']]); g.fillRect(wx - ww / 2 + 2, wy - 46, ww - 4, 46); }
        g.fillStyle = 'rgba(0,0,0,.3)'; rr(wx - ww / 2 + 3, wy + 4, ww, wh, 5); g.fill(); g.fillStyle = metal(wx - ww / 2, ww, K.brass, '#7f5316', '#a87424'); rr(wx - ww / 2, wy, ww, wh, 5); g.fill(); g.fillStyle = 'rgba(80,44,6,.42)'; g.fillRect(wx - ww / 2, wy + wh * .2, ww, 2); g.fillRect(wx - ww / 2, wy + wh * .78, ww, 2); g.strokeStyle = K.brass; g.lineWidth = 2; g.beginPath(); g.arc(wx, wy - 3, 3.4, 0, TAU); g.stroke();
        if (q.hit > 0){ g.strokeStyle = `rgba(255,226,160,${q.hit})`; g.lineWidth = 2; for (const s of [-1, 1]) for (const e of [.25, .7]){ const r = 8 + (1 - q.hit) * 13; g.beginPath(); g.moveTo(wx + s * (ww / 2 + r * .5), floor - 4 - e * r); g.lineTo(wx + s * (ww / 2 + r * 1.1), floor - 6 - e * r * 1.9); g.stroke(); } }
        // 送りの歯車（横から見た形）
        const gx = x + dw / 2 + 1, gw = c * .13; g.fillStyle = metal(gx, gw, '#c99a44', '#7a531c', '#8d6323'); rr(gx, dy - dh * .5, gw, dh, 2); g.fill(); g.fillStyle = 'rgba(60,30,4,.6)'; for (let k = 0; k < 10; k++){ const f = mod(k * 36 - v * 36, 360) - 180; if (Math.abs(f) < 88) g.fillRect(gx, dy + Math.sin(f * PI / 180) * dh * .5 - 1.6 * Math.cos(f * PI / 180), gw, 3.2 * Math.cos(f * PI / 180)); }
        // 数字の筒
        const L = x - dw / 2; g.fillStyle = 'rgba(0,0,0,.32)'; rr(L + 3, dy - dh / 2 + 5, dw, dh, 6); g.fill(); g.save(); rr(L, dy - dh / 2, dw, dh, 6); g.clip(); g.fillStyle = K.ivory; g.fillRect(L, dy - dh / 2, dw, dh); g.font = `900 ${c * .62}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let k = Math.floor(v) - 2; k <= Math.floor(v) + 3; k++){ const f = (k - v) * 50 * PI / 180; if (Math.abs(f) > 1.45) continue; g.save(); g.translate(x, dy + Math.sin(f) * dh * .55); g.scale(1, Math.cos(f)); g.fillStyle = i === 0 && mod(k, 10) === 1 ? '#c33a24' : i === 0 && mod(k, 10) === 0 ? 'rgba(43,26,22,.22)' : K.ink; g.fillText(mod(k, 10), 0, c * .035); g.restore(); }
        g.fillStyle = grad(0, dy - dh / 2, 0, dy + dh / 2, [[0, 'rgba(60,24,10,.72)'], [.2, 'rgba(90,50,20,.16)'], [.36, 'rgba(255,255,255,.35)'], [.5, 'rgba(255,255,255,0)'], [.8, 'rgba(90,50,20,.18)'], [1, 'rgba(60,24,10,.78)']]); g.fillRect(L, dy - dh / 2, dw, dh); g.restore(); }
      // 足すボタン
      const kx = X(5) + c * .33 + (w - X(5) - c * .33) / 2 + c * .06, ky = dy - dh * .36 + clamp(key.x, -.2, 1) * 11; if (w - kx > 12){ g.fillStyle = '#a9a296'; g.fillRect(kx - 2, ky, 4, dy - ky); g.fillStyle = '#f0e6cf'; g.beginPath(); g.ellipse(kx, ky, Math.min(9, c * .13), 5, 0, 0, TAU); g.fill(); g.fillStyle = '#c33a24'; g.beginPath(); g.ellipse(kx, ky - 1.5, Math.min(7, c * .1), 3.4, 0, 0, TAU); g.fill(); }
    };
  }, { label:'計算機の数字が099999から100000に変わり、5つのおもりが右から左へ順に落ちる', still:6.12 }),
  recipe:[['時間', '1を足す間隔 0.48秒。099999で1.4秒ためてから、5つが約0.35秒おきに落ちる'], ['落ち方', '自由落下（高さいっぱいを約0.43秒）、床で速さの24%だけはね返る'], ['数字の筒', 'ばね（毎秒5.2回・減衰比0.5）で、少し行き過ぎて止まる'], ['色', 'えんじ #7c2024・ほうろう #f5ecd8・真鍮 #dca544・強調の1だけ #c33a24']],
  reduce:'おもりが半分まで落ちた、いちばん勢いのある1枚で止めます。',
  prompt:`数字の筒が6つ並んだ古い計算機で、099999に1を足すと繰り上がりが右から左へ連鎖する動きを、Canvas 2D で作ってください。えんじ色のほうろう #7c2024 の板、生成り #f5ecd8 の筒、真鍮 #dca544 のおもり。
・各位の筒の下に、ひもでつったおもりを置く。高さは数字に比例させる（0で一番下、9で一番上）。数字が上がるほど、力がたまって見える。
・筒が9を過ぎたら、つめが外れておもりが自由落下する（加速する。等速にしない）。下のてこの右端を打ち、左端の細い棒が上がって、左どなりの筒を1つだけ送る。その位も9なら、続けて落ちる。
・順番：0.48秒おきに9回足す → 099999で1.4秒止めてためる → 1を足す → 5つのおもりが約0.35秒おきに右から左へ落ちる → 100000で1.5秒見せる → 左から順に巻き上げて戻す。
・筒の回転はばね（少し行き過ぎて戻る）、着地で画面全体を1〜2pxだけゆらす。一番左の「1」だけ朱色。`,
  code:`if (!w.free && drum.x >= 9.45){ w.free = true; w.v = 0; }   // 9を過ぎたら外れる
if (w.free){
  w.v += 11 * dt; w.y -= w.v * dt;                         // 自由落下
  if (w.y <= 0){                                           // 着地
    if (w.v > 2) carry(i - 1);                             // 左の位を1つ送る（そこも9なら続く）
    lever.v += w.v * 9; w.y = 0; w.v *= -.24;              // てこを打って、少しはねる
  }
} else w.y = digit / 9;                                    // 数字に合わせて持ち上がる` });

/* ---------- 水車の時計（木版画・Canvas） ---------- */
items.push({ name:'水車の時計：満ちて、外れて、1つ進む', en:'Water-wheel Clock', h:340, tags:['2D', '木版画', '水', '間欠'],
  desc:'水が桶に少しずつたまり、重さがつり合いを越えると<b>掛け金が外れて</b>、大きな車が桶1つ分だけ進みます。すぐに上の止め木が下りて、次の桶が満ちるまで待ちます。約930年前の中国の天文時計台で使われた考え方です。「静かにたまる→一気に進む→また静か」というリズムは、読み込みの区切りや貯金の演出にも合います。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 400, N = 36, R = nar ? 116 : 140, B = R * .18, cx = nar ? w * .27 : w * .35, cy = h * .655, st = 10 * PI / 180, sx = cx + R + B * .5, K = { paper:'#efe5cf', ink:'#1f2c3a', wood:'#c79a5b', wood2:'#a97a3f', ind:'#264a75', wat:'#5f93b4', red:'#c8432c' };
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
    const xl = cx + R + B * 1.34, tx = nar ? w - 66 : Math.min(w - 122, xl + 34), ty = nar ? 66 : 68, tw = nar ? 62 : w - tx - 14, spy = cy - B * .62;
    const back = sprite(w, h, dpr, (c) => { c.fillStyle = K.paper; c.fillRect(0, 0, w, h); const q = c.createLinearGradient(0, 0, 0, h * .5); q.addColorStop(0, '#4d7698'); q.addColorStop(.42, 'rgba(110,150,175,.5)'); q.addColorStop(1, 'rgba(239,229,207,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#d9593c'; c.beginPath(); c.arc(cx - R * .62, h * .3, R * .36, 0, TAU); c.fill();
      c.fillStyle = 'rgba(38,74,117,.24)'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .74); c.bezierCurveTo(w * .12, h * .6, w * .2, h * .68, w * .3, h * .76); c.bezierCurveTo(w * .5, h * .9, w * .62, h * .58, w * .78, h * .66); c.bezierCurveTo(w * .9, h * .72, w * .96, h * .8, w, h * .78); c.lineTo(w, h); c.fill();
      const r = rng(11); for (let i = 0; i < 1700; i++){ c.fillStyle = r() < .5 ? 'rgba(255,255,255,.12)' : 'rgba(80,60,30,.07)'; c.fillRect(r() * w, r() * h, 1 + r() * 9, .7); }
      // 水の台：柱・台・水槽
      c.lineWidth = 2; c.strokeStyle = K.ink; const plank = (x, y, ww, hh, s, col = K.wood) => { c.fillStyle = col; c.fillRect(x, y, ww, hh); c.save(); c.beginPath(); c.rect(x, y, ww, hh); c.clip(); grain(c, x - 5, y, ww + 10, hh, Math.max(3, hh / 6), s); c.restore(); c.lineWidth = 2; c.strokeStyle = K.ink; c.strokeRect(x, y, ww, hh); };
      const px = tx + tw * .72; plank(px, ty + 40, 13, h, 3, K.wood2); plank(tx, ty + 6, tw, 64, 5); c.fillStyle = K.wat; c.fillRect(tx + 5, ty + 17, tw - 10, 47); c.strokeStyle = K.ink; c.strokeRect(tx + 5, ty + 17, tw - 10, 47); });
    const wood = new Path2D(); { wood.arc(0, 0, R, 0, TAU); wood.closePath(); wood.moveTo(R * .88, 0); wood.arc(0, 0, R * .88, 0, TAU); }
    const line = (x0, y0, x1, y1, ww, col) => { g.strokeStyle = K.ink; g.lineWidth = ww + 3.4; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = col; g.lineWidth = ww; const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L * 1.7, uy = (y1 - y0) / L * 1.7; g.beginPath(); g.moveTo(x0 + ux, y0 + uy); g.lineTo(x1 - ux, y1 - uy); g.stroke(); };
    S.frame = (dt, t) => {
      g.drawImage(back, 0, 0, w, h); g.lineJoin = 'round';
      // 注ぎ口と水の筋
      const pxx = tx + (nar ? 14 : 20); g.lineCap = 'butt'; g.lineJoin = 'round'; for (const [ww, c] of [[13, K.ink], [8.6, K.wood]]){ g.strokeStyle = c; g.lineWidth = ww; g.beginPath(); g.moveTo(pxx, ty + 70); g.lineTo(pxx, spy - 14); g.quadraticCurveTo(pxx, spy - 2, pxx - 12, spy - 2); g.lineTo(xl + (c === K.ink ? -1 : 1), spy - 2); g.stroke(); }
      let cur = 0, best = 9; for (let k = 0; k < N; k++){ const d = Math.abs(slot(k)); if (d < best){ best = d; cur = k; } } const Pc = world(slot(cur)), ly = cy + level(Pc, Math.max(.5, vol[cur])); const fall = () => { g.beginPath(); g.moveTo(xl, spy - 2); g.quadraticCurveTo(sx + 1, spy - 1, sx - 1, ly + 1); }; S.jet = () => { g.lineCap = 'round'; g.strokeStyle = K.ind; g.lineWidth = 6.4; fall(); g.stroke(); g.strokeStyle = K.wat; g.lineWidth = 3.8; fall(); g.stroke(); g.strokeStyle = '#f6f1e2'; g.lineWidth = 1.5; g.setLineDash([7, 11]); g.lineDashOffset = -t * 130; fall(); g.stroke(); g.setLineDash([]); };
      // 車
      g.strokeStyle = K.ink; g.save(); g.translate(cx, cy); g.rotate(ang); for (let i = 0; i < 18; i++){ g.save(); g.rotate(i * TAU / 18); g.fillStyle = K.wood; g.fillRect(R * .1, -2.6, R * .8, 5.2); g.strokeStyle = K.ink; g.lineWidth = 1.3; g.strokeRect(R * .1, -2.6, R * .8, 5.2); g.restore(); } g.lineWidth = 2; g.fillStyle = K.wood2; g.beginPath(); g.arc(0, 0, R * .56, 0, TAU); g.arc(0, 0, R * .5, 0, TAU, true); g.fill(); g.beginPath(); g.arc(0, 0, R * .56, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, R * .5, 0, TAU); g.stroke(); g.fillStyle = K.wood; g.fill(wood, 'evenodd'); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, 0, R * .88, 0, TAU); g.stroke(); g.lineWidth = 1; for (let i = 0; i < 12; i++){ g.save(); g.rotate(i * TAU / 12 + .09); g.beginPath(); g.moveTo(R * .885, 0); g.lineTo(R * .995, 0); g.stroke(); g.restore(); }
      g.fillStyle = K.ink; g.beginPath(); g.arc(0, 0, R * .13, 0, TAU); g.fill(); g.fillStyle = K.red; g.beginPath(); g.arc(0, 0, R * .07, 0, TAU); g.fill(); g.restore();
      // 桶と水。水面はいつも水平
      for (let k = 0; k < N; k++){ const a = slot(k), P = world(a).map(([x, y]) => [x + cx, y + cy]); if (P[0][1] > h + 30) continue; g.strokeStyle = K.ink; g.lineWidth = 3.4; g.beginPath(); const pg = [R + B * 1.0, R + B * 1.3].map(r => [cx + r * Math.cos(a + .012), cy + r * Math.sin(a + .012)]); g.moveTo(...pg[0]); g.lineTo(...pg[1]); g.stroke(); g.fillStyle = '#ecd6a6'; poly(g, P); g.fill(); if (vol[k] > 2){ const q = level(P, vol[k]); g.fillStyle = K.ind; poly(g, below(P, q)); g.fill(); } g.strokeStyle = K.ink; g.lineWidth = 2.1; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
      S.jet();
      // こぼれる水
      g.lineCap = 'round'; for (const d of drops){ g.strokeStyle = d.r > 1.9 ? K.ind : K.wat; g.lineWidth = d.r * 1.5; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - d.vx * .018, d.y - d.vy * .018); g.stroke(); }
      // 下のてこ（桶の重さを受ける）
      const fx = xl + (nar ? 34 : 52), fy = cy + B * .62, a0 = low.x * .2, Ll = fx - xl + 3, Lr = nar ? 26 : 62; const e1 = [fx - Math.cos(a0) * Ll, fy + Math.sin(a0) * Ll], e2 = [fx + Math.cos(a0) * Lr, fy - Math.sin(a0) * Lr];
      g.fillStyle = K.wood2; g.strokeStyle = K.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(fx - 9, h + 4); g.lineTo(fx - 5, fy); g.lineTo(fx + 5, fy); g.lineTo(fx + 9, h + 4); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = K.ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(e2[0] - 6, e2[1]); g.lineTo(e2[0] - 6, e2[1] + 16); g.stroke(); g.fillStyle = '#6f7d84'; g.beginPath(); g.ellipse(e2[0] - 6, e2[1] + 30, nar ? 11 : 15, 15, 0, 0, TAU); g.fill(); g.lineWidth = 2; g.stroke(); line(...e1, ...e2, 6.5, K.wood); g.fillStyle = K.red; g.beginPath(); g.moveTo(e1[0] - 7, e1[1] + 4); g.lineTo(e1[0] + 8, e1[1] + 4); g.lineTo(e1[0] + 8, e1[1] - 9); g.lineTo(e1[0] + 3, e1[1] - 9); g.lineTo(e1[0] + 2, e1[1] - 4); g.lineTo(e1[0] - 7, e1[1] - 4); g.closePath(); g.fill(); g.strokeStyle = K.ink; g.lineWidth = 1.8; g.stroke(); g.fillStyle = K.ink; g.beginPath(); g.arc(fx, fy, 3.4, 0, TAU); g.fill();
      // くさりと上のてこ・止め木
      const cxn = xl + (nar ? 13 : 20), kx = (cxn - (fx - Ll)) / Ll, c1 = [cxn, lerp(e1[1], fy, kx)], uy = cy - R - B - 27, uf = cx + R * .52, a1 = up.x * .1, U = (x) => [uf + (x - uf) * Math.cos(a1), uy + (x - uf) * Math.sin(a1)], u0 = U(cx - 10), u1 = U(cxn + 6), ch0 = U(cxn);
      g.strokeStyle = K.ink; g.lineWidth = 1.5; const n = Math.round((c1[1] - ch0[1]) / 7); for (let i = 0; i < n; i++){ const y = lerp(ch0[1] + 4, c1[1] - 3, (i + .5) / n); g.beginPath(); g.ellipse(cxn, y, i % 2 ? 1.1 : 2.6, 4.3, 0, 0, TAU); g.stroke(); }
      line(uf, uy, uf, -6, 5, K.wood2); line(...u0, ...u1, 7, K.wood); g.fillStyle = K.ink; g.beginPath(); g.arc(uf, uy, 3.6, 0, TAU); g.fill();
      const lx = U(cx + 2), tipy = lx[1] + 27 + B * .6; g.fillStyle = K.red; g.beginPath(); g.moveTo(lx[0] - 7, lx[1] + 3); g.lineTo(lx[0] + 7, lx[1] + 3); g.lineTo(lx[0] + 5, tipy - 8); g.lineTo(lx[0], tipy); g.lineTo(lx[0] - 5, tipy - 8); g.closePath(); g.fill(); g.strokeStyle = K.ink; g.lineWidth = 1.8; g.stroke();
    };
  }, { label:'水が桶にたまると掛け金が外れ、大きな水車が桶1つ分だけ進む木版画風の絵', still:3.9 }),
  recipe:[['時間', '桶が満ちるまで約1.75秒 → てこが傾く → 0.16秒遅れて車が動く。1回 約2.3秒（見本の速さ）'], ['角度', '桶36個、1回に10度。止まるとき、速さの22%だけ戻ってから落ち着く'], ['水', '水面はいつも水平。桶が傾いて入りきらない分だけ、口からこぼれる'], ['色', '和紙 #efe5cf・藍 #264a75・木 #c79a5b・掛け金だけ朱 #c8432c']],
  reduce:'桶に水がたまっている途中の1枚で止めます。',
  prompt:`水が桶にたまる重さで1つずつ進む、古い水車の時計を Canvas 2D で作ってください。藍と朱の木版画風：和紙 #efe5cf、藍 #264a75、木 #c79a5b、太さ2pxの墨の線 #1f2c3a。上の空は藍から紙色へぼかす。
・大きな車のふちに桶を36個（10度おき）付ける。右端（3時の位置）の桶に、上から細い水の筋が落ちて、約1.75秒で満ちる。水面は桶の傾きに関係なく水平に描く。
・順番：①満ちる直前に下のてこが少し沈む ②重さがつり合いを越えると、てこが傾き、くさりが上のてこを引く ③0.16秒遅れて、上の朱色の止め木が上がる ④車が重そうに加速して10度だけ回る ⑤止め木が下り、車は小さくはね返って止まる ⑥次の桶にたまり始める。
・桶は下へ回るほど傾き、入りきらない水だけが口からこぼれて、重力で落ちる。
・朱色は、力が切り替わる2つの掛け金と夕日だけに使う。ずっと回り続けさせず、止まっている時間を長くする。`,
  code:`if (!open && water >= limit){ open = true; delay = .16; goal += Math.PI / 18; } // 満ちたら10度先まで
if (open && delay < 0) speed += 2.6 * dt;      // 重い車なので、ゆっくり加速
angle += speed * dt;
if (angle > goal){                             // 上の止め木に当たる
  angle = goal; speed *= -.22; open = false;   // 少しだけはね返る
}
low.to = open ? 1 : Math.pow(water / limit, 5) * .22; // 下のてこは、満ちる直前に沈み始める` });

/* ---------- 差動装置（3D） ---------- */
// かさ歯車。円すいの頂点が原点、軸は +z、歯は z>0 の側。N:歯数 rp:外端の基準円の半径 delta:基準円すいの角度 face:歯の長さ（母線に対する割合）
function bevelGeo(T, N, rp, delta, face, { back = .1, bore = 0, bl = .06, ha = .95, hf = 1.15 } = {}){
  const nv = N / Math.cos(delta), m = 2 * rp / N, P = gearPts(N, m, { n:nv, ha, hf, bl, steps:5 }), M = P.length, sd = Math.sin(delta), cd = Math.cos(delta), L = rp / sd, pos = [];
  const at = ([x, y], k) => { const r = Math.hypot(x, y), dr = r - rp, q = (rp + dr * cd) * k / r; return [x * q, y * q, (L * cd - dr * sd) * k]; };
  const O = P.map(p => at(p, 1)), I = P.map(p => at(p, 1 - face)), zb = Math.max(...O.map(p => p[2])) + back * rp, zi = Math.max(...I.map(p => p[2])), rb = rp * .8, tri = (a, b, c) => pos.push(...a, ...b, ...c), quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };
  for (let i = 0; i < M; i++){ const j = (i + 1) % M, a0 = Math.atan2(P[i][1], P[i][0]), a1 = Math.atan2(P[j][1], P[j][0]), c = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z];
    quad(I[i], I[j], O[j], O[i]); quad(O[i], O[j], c(rb, a1, zb), c(rb, a0, zb)); const ri = Math.max(bore, .001); quad(c(rb, a0, zb), c(rb, a1, zb), c(ri, a1, zb), c(ri, a0, zb)); quad(I[j], I[i], c(ri, a0, zi), c(ri, a1, zi)); if (bore) quad(c(ri, a0, zi), c(ri, a0, zb), c(ri, a1, zb), c(ri, a1, zi)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); return crease(T, g, 30);
}
items.push({ name:'差動装置：曲がると左右がずれる', en:'Differential Gear', h:380, wide:true, tags:['3D', '回転の比', '力を分ける'],
  desc:'エンジンの力は、まず真ん中の<b>かご</b>を回します。まっすぐ進む間は中の小さな真鍮の歯車は自転せず、左右の車輪は同じ速さ。曲がり始めると小さな歯車が自転して、内側が遅れた分だけ外側が速く回ります。「合計はそのまま、配り方だけ変わる」動きの手本です。',
  init:(el) => { let st; const stop = MX.view3(el, (S) => {
    const { T } = S, H = PI / 2, steel = S.mat(0x8f979c, .32, .85), dark = S.mat(0x3a4045, .5, .6), brass = S.mat(0xd29a3a, .28, .9), blue = S.mat(0x1f5fa8, .38, .25), red = S.mat(0xd8452a, .38, .25), rub = S.mat(0x26282a, .92), wht = S.mat(0xf6f1e6, .5);
    const Y = 1.12, root = S.group(); root.position.y = Y;
    // 歯数と円すいの角度
    const Ns = 18, Np = 12, rs = .56, ds = Math.atan2(Ns, Np), Nr = 45, Nq = 12, rr = 1.02, dr = Math.atan2(Nr, Nq), rq = rr * Nq / Nr;
    const onX = (geo, mat, s, p) => { const o = S.group(p), m = S.add(geo, mat, o); m.rotation.y = s > 0 ? H : -H; return o; };
    // かご（大きなかさ歯車と、開いた枠）
    const cage = S.group(root), crown = onX(bevelGeo(T, Nr, rr, dr, .3, { back:.07, bore:.62 }), steel, 1, cage); 
    const xr = rr / Math.tan(dr), xf = xr + .13; { const f = S.add(plate(T, ringPts(.74, 72), [ringPts(.2, 32), ...windows(6, .34, .62, .11)], .09, .012), dark, cage); f.rotation.y = H; f.position.x = xf + .16; const b = S.cyl(.24, .4, dark, 36, cage); b.rotation.z = H; b.position.x = xf + .34; const f2 = S.add(plate(T, ringPts(.6, 72), [ringPts(.2, 32), ...windows(6, .3, .5, .1)], .09, .012), dark, cage); f2.rotation.y = H; f2.position.x = -.74; const b2 = S.cyl(.24, .34, dark, 36, cage); b2.rotation.z = H; b2.position.x = -.92; }
    for (const s of [-1, 1]){ const a = S.box3(1.42, .1, .3, dark, .03, cage); a.position.set(-.05, s * .72, 0); const c = S.cyl(.13, .16, steel, 24, cage); c.position.y = s * .76; for (const x of [-.74, xf + .16]){ const p = S.box3(.1, .24, .3, dark, .03, cage); p.position.set(x, s * .62, 0); } }
    for (let i = 0; i < 10; i++){ const b = S.cyl(.035, .05, steel, 6, cage), a = (i + .5) * TAU / 10; b.rotation.z = H; b.position.set(xf + .22, Math.cos(a) * .68, Math.sin(a) * .68); }
    const pin = S.cyl(.075, 1.6, steel, 24, cage);
    // 小さな歯車2つ（自転）と、左右の歯車
    const gp = bevelGeo(T, Np, rs * Np / Ns, H - ds, .42, { back:.12 }), spi = [1, -1].map(s => { const o = S.group(cage), m = S.add(gp, brass, o); o.rotation.x = s > 0 ? -H : H; return m; });
    const gs = bevelGeo(T, Ns, rs, ds, .42, { back:.12 }), side = [[-1, blue], [1, red]].map(([s, m]) => onX(gs, m, s, root));
    // 入力の小さなかさ歯車（手前から奥へ）
    const inp = S.group(root); S.add(bevelGeo(T, Nq, rq, H - dr, .3, { back:.3 }), brass, inp); const sh = S.cyl(.12, 1.7, steel, 28, inp); sh.rotation.x = H; sh.position.z = rr + 1.1; for (let i = 0; i < 2; i++){ const c = S.cyl(.2, .1, dark, 28, inp); c.rotation.x = H; c.position.z = rr + .62 + i * .9; }
    // 軸と車輪
    const wheel = [[-1, blue], [1, red]].map(([s, m]) => { const o = S.group(root), a = S.cyl(.095, 2.1, steel, 28, o); a.rotation.z = H; a.position.x = s * 1.45; const W = S.group(o); W.position.x = s * 2.45; const prof = [[.62, -.2], [.98, -.24], [1.08, -.19], [1.12, -.1], [1.12, .1], [1.08, .19], [.98, .24], [.62, .2]].map(([r, y]) => new T.Vector2(r, y)); const ty = S.add(new T.LatheGeometry(prof, 72), rub, W); ty.rotation.z = H;
      const tread = new T.InstancedMesh(new T.BoxGeometry(.2, .035, .055), rub, 80), M4 = new T.Matrix4(); for (let i = 0; i < 80; i++){ const q = i * TAU / 80; M4.makeRotationX(q).multiply(new T.Matrix4().makeTranslation(i % 2 ? .1 : -.1, 1.125, 0)); tread.setMatrixAt(i, M4); } tread.castShadow = true; W.add(tread);
      const rim = S.add(plate(T, ringPts(.68, 80), windows(5, .2, .56, .16), .16, .025), m, W); rim.rotation.y = H; const ring = S.add(new T.TorusGeometry(.655, .045, 12, 72), m, W); ring.rotation.y = H; for (const q of [-1, 1]){ const hub = S.cyl(.17, .1, steel, 30, W); hub.rotation.z = H; hub.position.x = q * .1; for (let i = 0; i < 5; i++){ const b = S.cyl(.026, .06, steel, 6, W), a = i * TAU / 5 + .6; b.rotation.z = H; b.position.set(q * .1, Math.cos(a) * .125, Math.sin(a) * .125); } const mk = S.box3(.03, .2, .13, wht, .01, W); mk.position.set(q * .215, .84, 0); }
      return o; });
    // 支える台
    for (const s of [-1, 1]){ const b = S.box3(.22, .3, .5, dark, .04, root); b.position.set(s * 1.75, -.05, 0); const c = S.box3(.13, Y - .1, .2, dark, .03, root); c.position.set(s * 1.75, -Y / 2 - .05, 0); }
    // 地面：車輪の下を流れる道（曲がると回りながら流れる）
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; { const c = cv.getContext('2d'), r = rng(4); c.fillStyle = '#b9b4a8'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 5200; i++){ const v = r() < .5; c.fillStyle = v ? 'rgba(255,255,255,.2)' : 'rgba(60,56,48,.17)'; c.fillRect(r() * 512, r() * 512, 2, 2); } c.fillStyle = '#a8a296'; for (const k of [0, 256]){ c.fillRect(k, 0, 5, 512); c.fillRect(0, k, 512, 5); } c.fillStyle = '#efe9da'; c.fillRect(120, 40, 22, 170); }
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.anisotropy = 8; tex.matrixAutoUpdate = false; const gm = new T.MeshStandardMaterial({ map:tex, roughness:.95 }), gg = new T.CircleGeometry(7.6, 64), gr = S.add(gg, gm); gr.rotation.x = -H; gr.castShadow = false; { const uv = gg.attributes.uv, p = gg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), p.getY(i)); }
    S.scene.fog = new T.Fog(0xdfe3e2, 8.5, 14.5);
    let steer = 0, cg = 0, d = 0, head = 0, px = 0, pz = 0; const W = 1.5, TR = 2.45, RW = 1.125;
    S.sim = (dt, t) => { const auto = track([[0, 0], [2, 0], [3.2, 1], [5.6, 1], [6.8, 0], [8, 0], [9.2, -1], [11.6, -1], [12.8, 0]], t % 12.8, ease.inOutSine), want = !st || !st.m ? auto : [0, 1, 0, -1][st.m]; steer = !st || !st.m ? want : damp(steer, want, 2.4, dt); const y = steer * .46, vL = W - y * 1, vR = W + y; cg += W * dt; d += (vR - vL) / 2 * dt;
      const turn = y * RW / TR, sp = W * RW; head += turn * dt; px += -Math.sin(head) * sp * dt; pz += -Math.cos(head) * sp * dt; S.y = steer; };
    const m3 = new T.Matrix3();
    S.frame = () => {
      // 前（奥 -z）へ進む。左 = cg - d、右 = cg + d、かごは平均
      const L = cg - d, R = cg + d; cage.rotation.x = -cg; side[0].rotation.x = wheel[0].rotation.x = -L; side[1].rotation.x = wheel[1].rotation.x = -R + PI / Ns; 
      spi[0].rotation.z = d * Ns / Np; spi[1].rotation.z = -d * Ns / Np; inp.rotation.z = cg * Nr / Nq + PI / Nq;
      const c = Math.cos(head), s = Math.sin(head), k = 1 / 2.6; m3.set(c * k, s * -k, px * k, s * k, c * k, -pz * k, 0, 0, 1); tex.matrix.copy(m3);
    };
  }, { cam:[3.6, 3.7, 6.2], target:[0, .92, .1], fov:30, fit:1.75, env:.6, sun:2.7, sunAt:[-4, 8, 5], shadow:5, exposure:1.02, bg:'linear-gradient(#d3dadb, #dfe3e2)', label:'左右の車輪をつなぐ差動装置。曲がると中の小さな歯車が自転し、外側の車輪だけ速く回る', still:4.4 }); st = MX.panel(el, [['m', '進む向き', ['自動', '左へ曲がる', 'まっすぐ', '右へ曲がる'], 0]]); return stop; },
  recipe:[['歯数', '左右の歯車18・小さな歯車12・大きなかさ歯車45・入力12'], ['速さの関係', '左 = かご − 差、右 = かご + 差。合計はいつもかごの2倍'], ['時間', '直進2秒 → 1.2秒かけて曲がる → 2.4秒 → 直進 → 反対へ。1周12.8秒'], ['差の大きさ', '曲がるとき、左右の速さはかごの ±31%'], ['色', '左 #1f5fa8・右 #d8452a・自転する歯車 #d29a3a・枠 #3a4045']],
  reduce:'左へ曲がっている途中の1枚で止めます。',
  prompt:`車の差動装置（デフ）が働く様子を three.js で作ってください。カバーのない模型を、明るい灰色の床の上で斜め上から見せます。
・部品：手前から入る軸の小さなかさ歯車（12枚）→ 大きなかさ歯車（45枚）とそれに固定した黒い枠（かご）→ かごの中の真鍮の小さなかさ歯車2つ（12枚）→ 左右のかさ歯車（18枚）→ 左右の車輪。左の車輪と歯車は青 #1f5fa8、右は朱 #d8452a。
・かさ歯車は、歯の輪郭を円すいの頂点へ向けて縮めながら結んで作り、2つの円すいの頂点を1点に合わせる。
・計算：左の回転 = かご − 差、右の回転 = かご + 差。小さな歯車の自転 = 差 × 18/12。直進では差が増えないので自転は0。
・動き：直進2秒 → 1.2秒かけてなめらかに左へ → 2.4秒 → 直進 → 右へ。床の模様も同じ計算で流し、曲がるときは回りながら流れて、車輪がすべって見えないようにする。
・車輪に白い印を1つ付け、左右のずれが見えるようにする。`,
  code:`cage += speed * dt;              // かご：いつも一定
diff += steer * .46 * dt;        // 曲がった分だけ差がたまる
left.rotation.x  = -(cage - diff);
right.rotation.x = -(cage + diff);
cageGroup.rotation.x = -cage;
spider.rotation.z = diff * 18 / 12; // 直進中は自転しない` });

/* ---------- 波動歯車（3D・たわむ歯車） ---------- */
items.push({ name:'波動歯車：たわんで減速する', en:'Strain Wave Gear', h:320, tags:['3D', '変形', '回転の比'],
  desc:'だ円の芯が、うすい金属の歯車を<b>内側から押し広げながら</b>回ります。外の輪とかみ合うのは、いちばん広がった両はしの2か所だけ。歯が2枚少ないので、芯が1周しても、たわむ歯車は逆向きに2枚分しか進みません。かたい物がやわらかく波打つ、意外な動きです。',
  init:(el) => MX.view3(el, (S) => {
    const { T } = S, H = PI / 2, Nc = 42, Nf = 40, RC = 1.5, m = 2 * RC / Nc, rf = Nf * m / 2, w0 = m, steel = S.mat(0x59646b, .34, .8), flex = S.mat(0xffffff, .36, .3, { side:T.DoubleSide, vertexColors:true }), ivory = S.mat(0xf3ecdc, .42), ball = S.mat(0xe3e7ea, .12, 1), dark = S.mat(0x23292d, .55, .3), root = S.group(); root.position.y = 1.98; root.rotation.y = 0;
    const TH = { ha:.72, hf:.95, pa:28, bl:.1 };
    // 外の輪（内側に42枚）。上の右を切り欠いて中を見せる必要はないので、面取りした厚い輪にする
    const D = .5, outer = ringPts(1.93, 120), hole = gearPts(Nc, m, { ha:.95, hf:.72, pa:28, bl:-.1 }), cs = S.add(plate(T, outer, [hole.slice().reverse()], D, .02, 28), steel, root); for (let i = 0; i < 12; i++){ const a = (i + .5) * TAU / 12, b = S.cyl(.062, .06, dark, 6, root); b.rotation.x = H; b.position.set(1.76 * Math.cos(a), 1.76 * Math.sin(a), D / 2 + .035); }
    { const f = S.box3(2.5, .16, .95, dark, .04, root); f.position.set(0, -1.9, 0); }
    // たわむ歯車：歯のある口から、奥の底まで続くうすいカップ。奥へ行くほど、たわみは0に近づく
    const P = gearPts(Nf, m, { ...TH, steps:4 }), M = P.length, TI = .062, zs = [D / 2 + .03, D / 2 + .03, -D / 2 - .02, -D / 2 - .06, -1.0, -1.55, -1.62], pol = P.map(([x, y]) => [Math.hypot(x, y), Math.atan2(y, x)]), rin = rf - .95 * m - TI, rows = [];
    // 行：[輪郭の種類, z, たわみの割合]。t=歯のある外側 / i=内側 / o=歯のない外側
    const zf = (z) => clamp((z + 1.62) / (1.62 + D / 2)); rows.push(['i', -1.55], ['i', -D / 2], ['i', D / 2 + .03], ['t', D / 2 + .03], ['t', -D / 2 - .02], ['o', -D / 2 - .02], ['o', -1.62], ['c', -1.62]);
    const geo = new T.BufferGeometry(), nV = rows.length - 1, pos = new Float32Array(nV * M * 6 * 3); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(pos.length), 3)); { const c0 = new T.Color(0xe4531f), c1 = new T.Color(0xfff3d6), col = new Float32Array(pos.length), per = M / Nf; for (let i = 0; i < pos.length / 3; i++){ const row = Math.floor(i / 6 / M), j = Math.floor(i / 6) % M, c = j < per && row >= 2 && row < 5 ? c1 : c0; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; } geo.setAttribute('color', new T.BufferAttribute(col, 3)); } const fx = S.add(geo, flex, root); fx.frustumCulled = false; const ro = rin + TI, X = new Float32Array(rows.length * M), Yy = new Float32Array(rows.length * M), nor = geo.attributes.normal.array;
    const deform = (r, a, th, k) => { const q = a + th.f, dr = w0 * k * Math.cos(2 * (q - th.g)), v = -w0 / (2 * rf) * k * Math.sin(2 * (q - th.g)), R = r + dr, A = q + v; return [R * Math.cos(A), R * Math.sin(A)]; };
    { const k = S.add(plate(T, [[-.09, -.13], [.09, -.13], [0, .05]].map(([x, y]) => [-y, x]), null, .03, 0), S.mat(0xfff3d6, .5), root); k.position.set(1.73, 0, D / 2 + .02); k.rotation.z = PI; }
    // だ円の芯（黒い印つき）と、玉
    const cam = S.group(root), rc = rin - .2, el2 = (k) => Array.from({ length:96 }, (_, i) => { const a = i / 96 * TAU, R = k + w0 * Math.cos(2 * a), A = a - w0 / (2 * k) * Math.sin(2 * a); return [R * Math.cos(A), R * Math.sin(A)]; });
    S.add(plate(T, el2(rc), [ringPts(.17, 32), ringPts(.13, 24, 0, .52), ringPts(.13, 24, 0, -.52)], .34, .03), ivory, cam); for (const s of [-1, 1]){ const a = S.add(plate(T, [[-.16, -.1], [.12, 0], [-.16, .1]], null, .02, 0), S.mat(0xe4531f, .5), cam); a.position.set(s * (rc - .16), 0, .2); a.rotation.z = s > 0 ? 0 : PI; } const ax = S.cyl(.165, 2.6, ball, 32, cam); ax.rotation.x = H; ax.position.z = -.95; { const k = S.box3(.08, .07, .5, dark, .01, cam); k.position.set(0, .17, .05); }
    const NB = 24, balls = new T.InstancedMesh(new T.SphereGeometry(.088, 24, 16), ball, NB), M4 = new T.Matrix4(); balls.castShadow = true; root.add(balls);
    const TURN = 4.2; S.frame = (dt, t) => {
      const g = -t * TAU / TURN + .5, th = { g, f:-g * (Nc - Nf) / Nf }; cam.rotation.z = g;                       // 芯1周で、逆向きに歯2枚分
      rows.forEach(([k, z], i) => { const kk = k === 'c' ? 0 : zf(z); for (let j = 0; j < M; j++){ const r = k === 't' ? pol[j][0] : k === 'i' ? rin : k === 'o' ? ro : .16, [x, y] = deform(r, pol[j][1], th, kk); X[i * M + j] = x; Yy[i * M + j] = y; } });
      let o = 0; const put = (i, j, nx, ny, nz) => { pos[o] = X[i * M + j]; pos[o + 1] = Yy[i * M + j]; pos[o + 2] = rows[i][1]; nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz; o += 3; };
      for (let i = 0; i < nV; i++){ const A = rows[i], B = rows[i + 1], flat = Math.abs(A[1] - B[1]) < 1e-6, smooth = !flat && A[0] !== 't', sg = A[0] === 'i' ? -1 : 1; for (let j = 0; j < M; j++){ const j1 = (j + 1) % M; let n0, n1; if (flat){ const z = i === 2 ? 1 : -1; n0 = n1 = [0, 0, z]; } else if (smooth){ const q = (u) => { const l = Math.hypot(X[i * M + u], Yy[i * M + u]) || 1; return [sg * X[i * M + u] / l, sg * Yy[i * M + u] / l, 0]; }; n0 = q(j); n1 = q(j1); } else { const dx = X[i * M + j1] - X[i * M + j], dy = Yy[i * M + j1] - Yy[i * M + j], l = Math.hypot(dx, dy) || 1; n0 = n1 = [dy / l, -dx / l, 0]; }
        put(i, j, ...n0); put(i, j1, ...n1); put(i + 1, j, ...n0); put(i, j1, ...n1); put(i + 1, j1, ...n1); put(i + 1, j, ...n0); } }
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
      for (let i = 0; i < NB; i++){ const a = i * TAU / NB + g * .5, [x, y] = (() => { const q = a, r = rin - .1, dr = w0 * Math.cos(2 * (q - g)), v = -w0 / (2 * rf) * Math.sin(2 * (q - g)); return [(r + dr) * Math.cos(q + v), (r + dr) * Math.sin(q + v)]; })(); M4.makeTranslation(x, y, .06); balls.setMatrixAt(i, M4); } balls.instanceMatrix.needsUpdate = true;
    };
  }, { cam:[1.9, 2.7, 7.4], target:[0, 1.92, 0], fov:30, fit:1.16, floor:.2, env:.5, sun:2.5, sunAt:[-4, 6, 5], shadow:4, bg:'radial-gradient(circle at 42% 38%, #eef1ec, #c5d3cf 78%)', label:'だ円の芯が、うすい歯車を押し広げながら回り、両はしの2か所だけがかみ合う', still:1.3 }),
  recipe:[['歯数', '外の輪42・たわむ歯車40（2枚少ない）'], ['時間', '芯は4.2秒で1周。たわむ歯車は逆向きに20分の1（1周84秒）'], ['変形', '半径 + 歯1モジュール分 × cos2θ。長さが変わらないよう、横にも半分ずらす'], ['玉', '24個。芯の半分の速さで回る'], ['色', 'たわむ歯車 #e4531f・外の輪 #59646b・芯 #f3ecdc']],
  reduce:'だ円の長い方が斜めを向いた1枚で止めます。',
  prompt:`産業用ロボットの関節などに使われる「波動歯車」の動きを three.js で作ってください。背景は明るい灰緑、正面から少し右上のカメラ。
・部品は外から：固定の厚い鋼の輪（内側に歯42枚、#59646b）→ うすいカップ形の朱色の歯車（外側に歯40枚、#e4531f）→ 玉24個 → 生成りのだ円の芯 #f3ecdc。
・芯は4.2秒で1周の一定の速さ。朱色の歯車は芯に押されて毎フレーム形が変わる：半径 = 元の半径 + m×cos(2(θ−芯の角度))、横のずれ = −m/2×sin(2(θ−芯の角度))（m は歯の大きさ=モジュール）。こうすると周の長さが変わらない。
・歯がかみ合うのは、だ円の長い方の両はしだけ。短い方では歯が完全に離れて見えること。
・芯が1周すると、朱色の歯車は逆向きに 2/40 周だけ回る。歯を1枚だけ生成りに塗り、外の輪にも三角の印を付けて、ゆっくりした逆回りが分かるようにする。
・カップの奥の底は変形させず、口へ近づくほどたわみを大きくする。`,
  code:`const g = -t * Math.PI * 2 / 4.2;            // 芯の角度
const f = -g * (42 - 40) / 40;               // たわむ歯車は逆へ、2/40だけ
for (const p of points){                     // 輪郭の点を毎フレーム動かす
  const a = p.angle + f, u = 2 * (a - g);
  const r = p.radius + m * Math.cos(u) * p.k; // k：口で1、底で0
  const b = a - m / (2 * R) * Math.sin(u) * p.k;
  p.x = r * Math.cos(b); p.y = r * Math.sin(b);
}` });

TABS.push({ id:'gear', label:'歯車と時計', icon:'◴',
  intro:'かみ合い・刻み・繰り上がりなど、力を分けたり、ためて放したりするしくみです。歯の形と歯数の比から計算しているので、歯はめり込まず、止まる所はぴたりと止まります。3Dの見本はドラッグで見る向きを変えられます。',
  sections:[{ title:'歯車と時計のしくみ', note:'', layout:'cards lg', items }] });
})();
