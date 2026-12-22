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

TABS.push({ id:'gear', label:'歯車と時計', icon:'◴',
  intro:'かみ合い・刻み・繰り上がりなど、力を分けたり、ためて放したりするしくみです。歯の形と歯数の比から計算しているので、歯はめり込まず、止まる所はぴたりと止まります。3Dの見本はドラッグで見る向きを変えられます。',
  sections:[{ title:'歯車と時計のしくみ', note:'', layout:'cards lg', items }] });
})();
