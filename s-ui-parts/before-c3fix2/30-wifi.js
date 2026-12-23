
/* ================= 3. すき間の波（回折） → 無線の置き場所 =================
   間取りを 108×84 のますに分け、波の式をそのまま解く。戸を抜けた波は半円に広がり、壁を抜けた波は弱くなる。機器のまわりの波の強さが、電波の本数になる */
const ROOM = { W:108, H:84,
  // 壁 [x, y, 幅, 高さ, 種類]（1ます＝約8cm。w＝うすい壁、c＝外とふろの厚い壁）
  walls:[[0, 0, 108, 3, 'c'], [0, 81, 108, 3, 'c'], [0, 0, 3, 84, 'c'], [105, 0, 3, 84, 'c'], [48, 3, 3, 6, 'w'], [48, 21, 3, 29, 'w'], [48, 62, 3, 19, 'w'], [3, 29, 12, 3, 'w'], [36, 29, 12, 3, 'w'], [66, 3, 3, 17, 'w'], [66, 30, 3, 9, 'w'], [66, 36, 39, 4, 'c'], [66, 50, 39, 4, 'c'], [66, 36, 4, 18, 'c'], [66, 54, 3, 8, 'w'], [66, 72, 3, 9, 'w']],
  door:[48, 50, 3, 12, 'w'],
  spots:[['居間のすみ', 9, 74], ['廊下', 55, 50], ['寝室の窓', 99, 9], ['台所', 10, 9]],
  devs:[['居間', 'テレビ', 27, 62], ['台所', 'レシピ', 33, 15], ['寝室', '電話', 86, 21], ['書斎', 'パソコン', 88, 68]],
  // 部屋の名前を書く所
  names:[['居間', 25, 41], ['台所', 10.5, 22], ['廊下', 58.5, 34], ['寝室', 77, 7.6], ['ふろ', 87.5, 45], ['書斎', 77, 57.7]] };
function field(){   // 波の計算
  const { W, H } = ROOM, N = W * H, rms = new Float32Array(N), keep = new Float32Array(N); let t = 0, u = new Float32Array(N), p = new Float32Array(N);
  return { get u(){ return u; }, rms, clear(){ u.fill(0); p.fill(0); rms.fill(0); },
    plan(open){ keep.fill(.9992); for (const [x, y, w, h, k] of [...ROOM.walls, ...(open ? [] : [ROOM.door])]) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) keep[j * W + i] = k === 'c' ? .7 : .8; for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) if (i < 2 || j < 2 || i > W - 3 || j > H - 3) keep[j * W + i] = .5; },
    step(s, n){ const [, sx, sy] = ROOM.spots[s]; for (let r = 0; r < n; r++){ t++;
      for (let j = 1; j < H - 1; j++){ const o = j * W; for (let i = o + 1; i < o + W - 1; i++) { const k = keep[i], v = k * (u[i] - k * p[i] + .25 * (u[i - 1] + u[i + 1] + u[i - W] + u[i + W])); p[i] = v; rms[i] += (v * v - rms[i]) * .012; } }
      const q = u; u = p; p = q;
      u[sy * W + sx] += .55 * Math.sin(t * TAU / 20); } },
    level(x, y){ let s = 0; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) s += rms[(y + j) * W + x + i]; return 10 * Math.log10(s / 81 + 1e-9); } };
}
const WIFI = `
<canvas aria-hidden="true"></canvas>
<div class="side">
  <p class="cap">無線の親機を、どこに置く？</p><p class="num"></p><p class="msg"></p>
  <div class="seg" role="group" aria-label="親機の置き場所">${ROOM.spots.map(([n]) => `<button type="button">${n}</button>`).join('')}</div>
  <button type="button" class="door" role="switch" aria-checked="true"><i></i><span></span></button>
</div>`;
function wifi(el){ return app(el, 'wifi', '無線の親機の置き場所を選ぶ画面', '置き場所を選ぶか、間取りの丸い印を押します。居間の戸も開け閉めできます。', WIFI, (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, small = W < 600, g = canvas(cv, W, H), segs = $$(S.box, '.seg button'), door = $(S.box, '.door'), num = $(S.box, '.num'), msg = $(S.box, '.msg'); S.size(S.box);
  const sc = small ? (W - 20) / ROOM.W : Math.min((H - 28) / ROOM.H, 4.6), ox = small ? 10 : 26, oy = small ? 12 : (H - ROOM.H * sc) / 2, F = field(), st = { s:0, open:1, ang:1, wait:0, lag:0, lv:[0, 0, 0, 0], x:0, y:0, hop:0, vis:1 }, sp = (i) => [ox + ROOM.spots[i][1] * sc, oy + ROOM.spots[i][2] * sc]; [st.x, st.y] = sp(0); F.plan(1);
  const bars = (d) => d > -24 ? 4 : d > -34 ? 3 : d > -42 ? 2 : d > -56 ? 1 : 0, off = document.createElement('canvas'); off.width = ROOM.W; off.height = ROOM.H; const oc = off.getContext('2d'), im = oc.createImageData(ROOM.W, ROOM.H);
  function result(){ const bad = ROOM.devs.filter((_, i) => st.lv[i] < 3), wait = st.wait > 0; num.textContent = wait ? '波が届くまで…' : bad.length ? `弱い所が${bad.length}つ` : 'どこも3本以上'; num.toggleAttribute('data-bad', !wait && bad.length > 0); msg.textContent = wait ? `${ROOM.spots[st.s][0]}から出た波が、戸や壁を抜けていきます。` : bad.length ? `${bad.map(d => `${d[0]}の${d[1]}`).join('と')}に、あまり届いていません。` : '4つの機器ぜんぶに、3本以上の強さで届いています。'; segs.forEach((b, i) => b.setAttribute('aria-pressed', i === st.s)); door.setAttribute('aria-checked', !!st.open); $(door, 'span').textContent = st.open ? '居間の戸は開いている' : '居間の戸は閉まっている'; }
  const go = () => { st.wait = 4.8; result(); S.say('波が届くのを待っています。'); S.kick(); };
  function put(i){ if (i === st.s) return; st.s = i; const x0 = st.x, y0 = st.y, [x1, y1] = sp(i); S.go('move', 420, (k, u) => { st.x = lerp(x0, x1, k); st.y = lerp(y0, y1, k); st.hop = Math.sin(Math.PI * u); }); F.clear(); st.lag = .42; go(); }
  function swing(){ st.open = st.open ? 0 : 1; const a = st.ang; S.go('door', 450, (k) => { st.ang = lerp(a, st.open, k); }, { done(){ F.plan(st.open); } }); go(); }
  segs.forEach((b, i) => { b.onclick = () => put(i); }); door.onclick = swing; once(...segs, door);
  cv.addEventListener('click', (e) => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, d = ROOM.spots.map((_, j) => Math.hypot(sp(j)[0] - x, sp(j)[1] - y)), i = d.indexOf(Math.min(...d)); if (d[i] < 30) put(i); });
  S.sim = (dt) => { st.lag = Math.max(0, st.lag - dt); if (S.rm) st.vis = .4; else st.vis += ((st.wait > 0 ? 1 : .4) - st.vis) * Math.min(1, dt * (st.wait > 0 ? 8 : 1.6)); if (!st.lag) F.step(st.s, st.wait > 2.9 ? 1 : 2);  ROOM.devs.forEach((d, i) => { st.lv[i] = bars(F.level(d[2], d[3])); }); if (st.wait > 0){ st.wait -= dt; if (st.wait <= 0){ st.wait = 0; result(); S.say(num.textContent + '。' + msg.textContent); } } else { const q = st.lv.join(); if (q !== st.q){ st.q = q; result(); } } return st.wait > 0; };
  const P0 = [16, 40, 86], P1 = [38, 110, 168], P2 = [142, 212, 222];
  // 強さ（dB）は、数の並びのビットから log2 を読む近道で求める（ずれは0.3dBより小さい。本数の計算には使わない）
  const N = ROOM.W * ROOM.H, bits = new Int32Array(F.rms.buffer), C = new Float32Array(256 * 3); for (let q = 0; q < 256; q++){ const L = q / 255; for (let k = 0; k < 3; k++) C[q * 3 + k] = L < .5 ? lerp(P0[k], P1[k], L * 2) : lerp(P1[k], P2[k], L * 2 - 1); } im.data.fill(255);
  function paint(){ const d = im.data, u = F.u, r2 = F.rms, vis = st.vis; for (let i = 0, e = 0; i < N; i++, e += 4){ let L = ((bits[i] / 8388608 - 126.957) * 3.0103 + 48) / 34; L = L < 0 ? 0 : L > 1 ? 1 : L; const o = (L * 255 | 0) * 3, c = u[i] === 0 ? 0 : vis * u[i] * (.22 + .5 * L) / (Math.sqrt(2 * r2[i]) + .003);
    if (c > 0){ const m = c > .85 ? .85 : c, n = 1 - m, w = 255 * m; d[e] = C[o] * n + w; d[e + 1] = C[o + 1] * n + w; d[e + 2] = C[o + 2] * n + w; } else { const m = c < -.6875 ? .45 : 1 + c * .8; d[e] = C[o] * m; d[e + 1] = C[o + 1] * m; d[e + 2] = C[o + 2] * m; } } oc.putImageData(im, 0, 0); }
  const mkWall = () => layer(W, H, (g) => { g.translate(ox, oy); g.scale(sc, sc); for (const [x, y, w, h, k] of ROOM.walls){ if (k === 'w'){ g.fillStyle = '#f4f1e4'; g.fillRect(x, y, w, h); continue; } g.fillStyle = '#0d2348'; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = 'rgba(244,241,228,.75)'; g.lineWidth = .45; g.beginPath(); for (let q = -h; q < w; q += 2.6){ g.moveTo(x + q, y + h); g.lineTo(x + q + h, y); } g.stroke(); g.restore(); g.strokeStyle = '#f4f1e4'; g.lineWidth = .6; g.strokeRect(x, y, w, h); }
    g.setTransform(DPR(), 0, 0, DPR(), 0, 0); g.font = `900 ${small ? 12 : 15}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; for (const [n, x, y] of ROOM.names){ g.lineWidth = 4; g.strokeStyle = '#0d2348'; g.strokeText(n, ox + x * sc, oy + y * sc); g.fillStyle = '#f4f1e4'; g.fillText(n, ox + x * sc, oy + y * sc); } });
  let wall = mkWall(); S.refont = () => { wall = mkWall(); };
  S.draw = () => { paint(); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.save(); g.translate(ox, oy); g.scale(sc, sc); g.drawImage(off, 0, 0); g.restore(); g.drawImage(wall, 0, 0, W, H); g.save(); g.translate(ox, oy); g.scale(sc, sc);
    const [dx, dy, , dh] = ROOM.door; g.save(); g.translate(dx + 1.5, dy); g.strokeStyle = 'rgba(244,241,228,.8)'; g.lineWidth = .5; g.setLineDash([1.6, 1.4]); g.beginPath(); g.arc(0, 0, dh, Math.PI / 2, Math.PI); g.stroke(); g.setLineDash([]); g.rotate(st.ang * Math.PI / 2); g.fillStyle = '#ffcf3f'; g.fillRect(-1.1, 0, 2.2, dh); g.restore(); g.restore();
    // 置ける場所の印と、親機
    ROOM.spots.forEach((_, i) => { if (i === st.s) return; const [x, y] = sp(i); g.strokeStyle = '#fff'; g.fillStyle = 'rgba(13,35,72,.6)'; g.lineWidth = 2; g.setLineDash([3, 3]); g.beginPath(); g.arc(x, y, small ? 8 : 12, 0, TAU); g.fill(); g.stroke(); g.setLineDash([]); });
    const k = (small ? .72 : 1) * (1 + .25 * st.hop); g.save(); g.translate(st.x, st.y - st.hop * 16); g.scale(k, k); g.fillStyle = '#ffcf3f'; g.lineCap = 'round'; for (const [c, w] of [['#0d2348', 6.5], ['#ffcf3f', 3]]){ g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-9, -4); g.lineTo(-12, -21); g.moveTo(9, -4); g.lineTo(12, -21); g.stroke(); } g.strokeStyle = '#0d2348'; g.lineWidth = 2.4; g.beginPath(); g.roundRect(-16, -8, 32, 18, 5); g.fill(); g.stroke(); g.fillStyle = '#0d2348'; for (const q of [-7, 0, 7]) g.fillRect(q - 1.5, 0, 3, 3); g.restore();
    // 機器と、届いた本数
    ROOM.devs.forEach((d, i) => { const x = ox + d[2] * sc, y = oy + (d[3] + (small && i === 3 ? 2.6 : 0)) * sc, n = st.lv[i], low = n < 3 && !st.wait, w = small ? 58 : 92, h = small ? 36 : 48; g.fillStyle = low ? '#c93a1b' : '#fffdf4'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 6); g.fill(); g.fillStyle = low ? '#fff' : '#0d2348'; g.font = `700 ${small ? 12 : 14}px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d[1], x, y - h * .25); const bw = small ? 7 : 10, gp = small ? 3 : 4, t = bw * 4 + gp * 3; for (let q = 0; q < 4; q++){ const bh = (small ? 5 : 6) + q * (small ? 3 : 4); g.globalAlpha = q < n ? 1 : .22; g.fillRect(x - t / 2 + q * (bw + gp), y + h / 2 - (small ? 4 : 6) - bh, bw, bh); } g.globalAlpha = 1; }); };
  st.wait = 4.8; F.step(0, 34); result(); S.reset = () => { st.open = 1; st.ang = 1; F.plan(1); if (st.s === 0){ F.clear(); go(); } else put(0); };
  S.auto = [[6, () => S.tap(segs[1], () => put(1))], [13, () => S.tap(door, swing)], [19.6, S.reset]]; S.period = 19.7;
}); }
IT.wifi = { name:'波が戸を抜ける、無線の置き場所', en:'Doorway-wave router planner', wide:true, h:440, init:wifi, tags:['通信の強さ', '間取り', '置き場所', '波'],
  desc:'親機を置く場所を選ぶと、そこから波が広がり、戸を抜けて部屋へ回りこみます。うすい壁を抜けると弱まり、ふろの厚い壁のかげは暗いまま残ります。機器の札の電波の本数は、その場所に着いた波の強さなので、波が届いた所から立っていきます。明るい所はよく届く所、紺のままの所は届きにくい所です。もとは、すき間を抜けて広がる波です。無線・スピーカー・感知器のように、「どこに置けば全体に届くか」を選ぶ画面に合います。',
  recipe:[['計算', '間取りを108×84のますに分け、波の式を1秒に120回解く（はじめの2秒は、見やすいように60回）。どの画面の幅でも同じ計算'], ['壁', '1ます進むごとに、うすい壁は0.8倍、厚い壁は0.7倍に弱める。壁の厚さは3〜4ます'], ['本数', '機器のまわり9×9ますの強さの平均。4本＝−24dBより上、3本＝−34、2本＝−42、1本＝−56'], ['色', '届く強さで、紺 #102856 → 青 #266ea8 → 水色 #8ed4de。波の山は白く、谷は暗く。行きわたった後は波を4割までうすくし、強さの色を見せる'], ['結果の文', '波が行きわたる4.8秒後に出す。3本より弱い札は赤 #c93a1b'], ['居間の戸', '廊下に置いて閉めると、台所が3本から2本に減る']],
  reduce:'波の広がりは見せず、行きわたった後の絵と本数だけを出します。',
  prompt:'家の間取りの上で、無線の親機の置き場所を選ぶ画面を作ってください。青焼きの図面のような見た目にします。間取り（居間・台所・廊下・寝室・ふろ・書斎）を108×84のますに分け、Canvas で波の式を解きます。新しい高さ＝2×今−前＋0.25×（上下左右の合計−4×今）。壁のますでは、うすい壁なら0.8倍、ふろの厚い壁なら0.7倍に弱め、いちばん外は0.5倍にして波を返しません。親機のますに、20回で1周の正弦波を足します。1コマに2回計算します。各ますで「高さの2乗」をならして届いた強さにし、弱い紺 #102856 → 青 #266ea8 → 水色 #8ed4de で塗り、波の山を白く重ねます。壁は生成り #f4f1e4、厚い壁は斜め線、戸は黄色 #ffcf3f で、開くと4分の1の弧を描きます。6つの部屋の名前を間取りの中に書き、テレビ・レシピの画面・電話・パソコンの白い札を、名前と重ならない所に置き、まわり9×9ますの強さから電波を0〜4本で立てます。置き場所は「居間のすみ・廊下・寝室の窓・台所」のボタンと、間取りの丸い印の両方で選べます。居間の戸も開け閉めできます。波が行きわたってから、3本より弱い札を赤 #c93a1b にして「弱い所が2つ。寝室の電話と書斎のパソコンに…」と書いてください。計算のますの数は、画面の幅が変わっても同じにします。',
  code:`// u＝今の高さ、prev＝1つ前。keep＝壁で弱める割合（空気は1）
function step(){
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++){
    const i = y * W + x;
    prev[i] = 2 * u[i] - prev[i]
      + .25 * (u[i - 1] + u[i + 1] + u[i - W] + u[i + W] - 4 * u[i]);
  }
  for (let i = 0; i < u.length; i++){
    const old = u[i];
    u[i] = prev[i] * keep[i];
    prev[i] = old * keep[i];
    power[i] += (u[i] * u[i] - power[i]) * .012;   // 届いた強さ
  }
  u[router] += .55 * Math.sin(++t * Math.PI * 2 / 20);
}
const dB = 10 * Math.log10(averageAround(power, device));
const bars = dB > -24 ? 4 : dB > -34 ? 3 : dB > -42 ? 2 : dB > -56 ? 1 : 0;` };
NOTE.wifi = { source:[['Ripple tank（Wikipedia。すき間を抜けた波の広がり方。英語）', 'https://en.wikipedia.org/wiki/Ripple_tank'], ['eero：壁の材料と無線（メーカーの解説・英語）', 'https://eero.com/blog/articles/how-to-boost-wifi-signals-through-walls']], checked:CK, verify:'板や石こうボードの壁は影響が小さく、コンクリート・石・金属・水は大きいという順番は、メーカーの解説で読みました。波の長さは、見えるように本物（2.4GHzで約12cm）の約6倍にしています。壁で弱まる割合と本数の境目も見本用で、実際の家の電波は測れません。間取りは架空です。' };
