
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
