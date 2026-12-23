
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
