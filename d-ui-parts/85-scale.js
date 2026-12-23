/* ================= 本体とインクの代金を、おもりにのせる天びん =================
   おもり1枚＝2,000円。銀が本体、金がインク。はんぱな金額は、最後の1枚のうすさで見せる。かたむきは、2つの合計の差から決める */
// [SCALE
const PRN = [{ k:'A', body:9800, ink:12 }, { k:'B', body:29800, ink:3 }];
const cost = (p, n) => p.body + p.ink * n;
const crossN = floor((PRN[1].body - PRN[0].body) / (PRN[0].ink - PRN[1].ink)) + 1;   // Bのほうが安くなる、いちばん少ない枚数
// SCALE]
const SCALE = `<div class="side"><p class="ttl">プリンターの合計をくらべる</p><p class="num"></p><p class="msg"></p>${slider('p', '1か月に刷る枚数', 10, 150, 5, 60)}${slider('y', '使う年数', 1, 5, 1, 3)}<table><tr><th></th><th scope="col"><i class="cs"></i>本体（銀）</th><th scope="col"><i class="cg"></i>インク1枚（金）</th></tr>${PRN.map(p => `<tr><th scope="row">${p.k}</th><td>${yen(p.body)}円</td><td>${p.ink}円</td></tr>`).join('')}</table><p class="lg">おもり1枚＝2,000円。下がったほうが高い</p></div><b class="tag t0"></b><b class="tag t1"></b>`;
function scale(el){ return app(el, 'scale', '2つのプリンターの、本体とインクの合計をくらべる画面', '枚数と年数で、かたむきます。', SCALE, (S) => {
  const { T } = S, qp = $(S.box, 'input[data-k=p]'), qy = $(S.box, 'input[data-k=y]'), num = $(S.box, '.num'), msg = $(S.box, '.msg'), tags = $$(S.box, '.tag');
  const env = room(S, '#d8c7a0', '#4a3c28', [[-7, 6, 4, 4, 7, '#fff0d2', 10, .4], [7, 4, 5, 2.5, 8, '#ffe2b0', 5, .5], [0, 9, 1, 7, 3, '#ffffff', 2.2, .6], [2, 2, 9, 9, 3, '#fff4dc', 2.2, .8]]);
  const R = cine(S, { bg:'#2f6b52', fov:21, pos:[0, 6.0, 17.1], tgt:[0, 2.72, 0], shift:[.17, 0], nar:{ fov:2 * atan(.232 / S.v.asp) / D2R, pos:[0, 6.2, 17.1], tgt:[0, 2.72, 0], shift:[0, 0], vig:.05 }, env, envK:.8, key:{ at:[-6.5, 8, 7.5], color:'#ffe6bd', k:4.4, soft:.03, box:5.6, bias:.0008, nb:.014 }, ao:[.4, 1.05], exp:1.05, vig:.2, near:5, far:50 });
  { const w = R.add(new T.PlaneGeometry(60, 40), skin(S, { color:'#35725a', roughness:.92 }, { color:'diffuseColor.rgb *= .93 + .1 * fb2(vW.xy * 1.7) + .03 * n2(vW.xy * 40.);' }), null, false); w.position.z = -2.3; const g = new T.PlaneGeometry(60, 20); g.rotateX(-PI / 2); R.add(g, skin(S, { color:'#8a4a2c', roughness:.42 }, { color:'float a = fb2(vec2(vW.x * .8, vW.z * 9.)); diffuseColor.rgb *= .62 + .7 * a; diffuseColor.rgb *= .9 + .12 * n2(vec2(vW.x * 5., vW.z * 90.));', rough:'roughnessFactor = .3 + .25 * fb2(vec2(vW.x * .8, vW.z * 9.));' }), null, false); }
  const brass = skin(S, { color:'#cf9a3c', roughness:.24, metalness:1 }, { rough:'roughnessFactor = .18 + .2 * fb3(vO * 3.);', color:'diffuseColor.rgb *= .84 + .22 * fb3(vO * 2.2);' }), silver = skin(S, { color:'#d9dcdc', roughness:.28, metalness:1 }), gold = skin(S, { color:'#e6ab3a', roughness:.26, metalness:1 });
  // 台・柱・目もり・さお・皿
  const PY = 4.45, AR = 2.75, HL = 2.35;
  const still = [[lathe(T, [[0, 0], [1.25, 0, .04], [1.25, .16, .06], [1.0, .24, .06], [.95, .34, .05], [.5, .42, .12], [.2, .7, .3], [.15, 1.3, .3], [.24, 1.5, .06], [.24, 1.62, .06], [.13, 1.8, .2], [.11, 3.5, .5], [.2, 3.7, .08], [.2, 3.84, .06], [.11, 3.98, .1], [.1, PY - .02, .03], [0, PY - .02]], 72), null], [new T.TorusGeometry(.62, .035, 10, 60, PI * .56), mtx(T, 0, 3.0, .16, 0, 0, -PI / 2 - PI * .28)]];
  for (let i = -4; i <= 4; i++){ const a = -PI / 2 + i * .17, g = rbox(S, .02, i % 4 ? .07 : .13, .03, .006); still.push([g, mtx(T, cos(a) * .71, 3.0 + sin(a) * .71, .16, 0, 0, a + PI / 2)]); }
  R.add(merge(T, still), brass);
  const beam = R.group(); beam.position.set(0, PY, 0); { const up = [], dn = [], n = 40; for (let i = 0; i <= n; i++){ const x = lerp(-AR, AR, i / n), u = abs(x) / AR; up.push([x, .07 + .26 * pow(1 - u, 1.4)]); dn.push([x, -.06 - .1 * pow(1 - u, 2)]); } const holes = [-1, 1].map(s => { const h = []; for (let i = 0; i <= 14; i++) h.push([s * lerp(.42, 1.55, i / 14), .045 + .15 * pow(1 - lerp(.42, 1.55, i / 14) / AR, 1.4)]); for (let i = 14; i >= 0; i--) h.push([s * lerp(.42, 1.55, i / 14), -.045 - .02 * (1 - i / 14)]); return h; }); const g = plate(T, shape(T, [...up, ...dn.reverse()], holes), .16, .022, 3); g.translate(0, 0, -.08); const ball = (r, x, y) => [new T.SphereGeometry(r, 24, 18), mtx(T, x, y, 0)]; R.add(merge(T, [[g, null], ball(.13, 0, .42), ball(.12, -AR, 0), ball(.12, AR, 0)]), brass, beam); R.add(merge(T, [[new T.CylinderGeometry(.17, .17, .34, 32), mtx(T, 0, 0, 0, PI / 2)], [lathe(T, [[0, -2.12], [.018, -2.05], [.045, -.2], [0, -.1]], 12), mtx(T, 0, 0, .17)]]), silver, beam); }
  const PR = 1.12, dish = lathe(T, [[0, -.04], [.7, -.04, .1], [1.0, .0, .06], [PR, .15, .02], [PR + .05, .16, .02], [PR + .04, .19, .01], [1.0, .05, .06], [.9, .045, .05], [0, .045]], 80), rods = [0, 1, 2].map((i) => { const a = i * TAU / 3 + PI / 2 + .35; return [tube(T, [[cos(a) * PR, .17, sin(a) * PR], [cos(a) * .1, HL - .1, sin(a) * .1]], .014, 2, 6), null]; }), panG = merge(T, [[dish, null], ...rods, [new T.TorusGeometry(.1, .022, 8, 24), mtx(T, 0, HL, 0)]]), pans = [-1, 1].map(() => { const g = R.group(); R.add(panG, brass, g); return g; });
  // おもり：7つの山に分けて積む。本体とインクは左右に分け、枚数を読みやすくする
  const CR = .305, CT = .17, coin = lathe(T, [[0, 0], [CR - .03, 0], [CR - .018, 0], [CR, .1], [CR, .2], [CR, .8], [CR, .9], [CR - .018, 1], [CR - .03, 1], [0, 1]], 28), YEN = 2000, MAXC = 70, spots = [[0, 0], ...Array.from({ length:6 }, (_, i) => [cos(i * PI / 3) * .625, sin(i * PI / 3) * .625])];
  const many = pans.map(g => [R.many(coin, silver, 20, g), R.many(coin, gold, MAXC, g)]);
  const st = { v:[0, 0], tg:[0, 0], tw:[0, 0] }, sp = new Spring(0, .62, .2), q0 = new T.Quaternion(), p0 = new T.Vector3(), s0 = new T.Vector3(), mt = new T.Matrix4(), rr2 = rng(7), wob = Array.from({ length:90 }, () => [(rr2() - .5) * .035, (rr2() - .5) * .035]);
  const SL = [3, 4], GR = [2, 1, 0, 6, 5];   // 銀（本体）は左の2山、金（インク）は右と奥の5山。手前から積む
  const pile = (i, ink) => { const mv = min(1, abs(st.v[i] - st.tg[i]) / 1500); const h = new Array(7).fill(.047); let k = 0; const put = (m, yen0, sp) => { let c = 0; for (let r = yen0 / YEN; r > .002; r--){ const t = min(1, r), s = sp[c % sp.length], [x, z] = spots[s], w = wob[k]; p0.set(x + w[0], h[s] + (1 - t) * .6 * mv * (m === many[i][1] ? 1 : 0), z + w[1]); s0.set(1, CT * t, 1); mt.compose(p0, q0, s0); m.setMatrixAt(c++, mt); h[s] += CT * t; k++; } m.count = c; m.instanceMatrix.needsUpdate = true; }; put(many[i][0], PRN[i].body, SL); put(many[i][1], ink, GR); return max(...h); };
  // かたむき：差が合計の4割になると、いちばんかたむく（12度）。小さな差でも向きが分かるように0.6乗する
  const tilt = (a, b) => { const k = (a - b) / (a + b) / .4; return 12 * D2R * Math.sign(k) * pow(min(1, abs(k)), .6); };
  const read = () => { const p = +qp.value, y = +qy.value, n = p * 12 * y, c = PRN.map(m => cost(m, n)), w = c[0] < c[1] ? 0 : 1, d = abs(c[0] - c[1]), mo = ceil(crossN / p); text(qp.previousElementSibling, p + '枚'); text(qy.previousElementSibling, y + '年'); PRN.forEach((m, i) => { st.tg[i] = m.ink * n; html(tags[i], `${m.k} ${yen(c[i])}円${i === w ? '' : '<i>高い</i>'}`); st.tw[i] = 0; }); html(num, `${PRN[w].k}<small>が</small>${yen(d)}<small>円安い</small>`); const a = `${y}年で${yen(n)}枚。`, b = w ? `${mo}か月目から、Bのほうが安くなります。` : mo <= 60 ? `このペースだと、${mo}か月目からBが安くなります。` : 'この枚数なら、5年使ってもAが安いままです。'; html(msg, lines(a, b)); S.dirty = true; return `${PRN[w].k}が${yen(d)}円安い。A ${yen(c[0])}円、B ${yen(c[1])}円。${a}${b}`; };
  const upd = () => { S.say(read()); S.set(); }; [qp, qy].forEach(e => e.addEventListener('input', upd));
  S.sim = (dt) => { let on = false; for (let i = 0; i < 2; i++) if (st.v[i] !== st.tg[i]){ st.v[i] = damp(st.v[i], st.tg[i], 6, dt); if (abs(st.v[i] - st.tg[i]) < 4) st.v[i] = st.tg[i]; on = true; } sp.to = tilt(PRN[0].body + st.v[0], PRN[1].body + st.v[1]); sp.step(dt); if (abs(sp.x - sp.to) > .0009 || abs(sp.v) > .003) on = true; else { sp.x = sp.to; sp.v = 0; } return on; };
  S.draw = () => { const a = sp.x; beam.rotation.z = a; const top = pans.map((g, i) => { const s = i ? 1 : -1, x = s * AR * cos(a), y = PY + s * AR * sin(a); const f = clamp(-sp.v * .22, -.09, .09); g.rotation.z = f; g.position.set(x + sin(f) * HL, y - cos(f) * HL, 0);   /* つり輪（皿の上 HL）を、いつもさおの端に重ねる */ return pile(i, st.v[i]); }); R.look(); pans.forEach((g, i) => { const [x, y] = R.at(g.position.x, g.position.y - .12, .9), w = (st.tw[i] ||= tags[i].offsetWidth) / 2 + 4; tags[i].style.transform = `translate(${clamp(x, w, S.w - w).toFixed(1)}px, ${(y + 6).toFixed(1)}px) translate(-50%, 0)`; }); st.top = top; };
  S.reset = () => { qp.value = 60; qy.value = 3; read(); st.v = [...st.tg]; sp.x = sp.to = tilt(PRN[0].body + st.v[0], PRN[1].body + st.v[1]); sp.v = 0; }; S.reset();
  S.auto = [[1, S.slide(qp, 150, 1700)], [6, S.slide(qy, 1, 1200)], [11, S.slide(qp, 20, 1500)], [15.6, S.slide(qy, 3, 700)], [17.6, S.slide(qp, 60, 1000)]]; S.period = 23;
}); }
IT.scale = { name:'本体とインクをのせる天びん', en:'Cheap Printer, Dear Ink', wide:true, h:510, init:scale, tags:['重さくらべ', '積み重なるおもり', 'ばね'],
  desc:'安い本体と高いインクのA、高い本体と安いインクのB。使う枚数と年数を増やすと、金色のおもりが積もり、合計の高いほうの皿が、ゆれながら下がる。たくさん刷るほどAが重くなり、とちゅうでBの皿より下がる。買う時の値段だけでは見えない、使い終わるまでの合計と、入れ替わる月が分かる。',
  recipe:[['おもり', '1枚が2,000円。銀が本体、金がインク。はんぱは最後の1枚のうすさで表す'], ['値段', 'A 9,800円と1枚12円、B 29,800円と1枚3円（架空）'], ['かたむき', '2つの合計の差÷足した額。4割の差で、いちばん大きい12度。小さな差も見えるように0.6乗する。カメラは真正面に置き、左右の高さを正しく見せる'], ['ゆれ', '1秒に0.62回のばね。3〜4回ゆれて止まる'], ['皿', '高くつくほうが下がる。つり輪はいつもさおの端に重ね、そこを中心に小さくゆらす'], ['入れ替わり', '本体の差20,000円÷1枚の差9円＝2,223枚目から'], ['光', '左の手前の上から暖かい光を1つ。緑の壁に影を落とす']],
  reduce:'ゆれと積もる途中を見せず、つりあった角度とおもりの数をすぐに出します。',
  prompt:'2つの商品の、買う時の値段と使う間の費用をくらべる天びんを作ってください。例はプリンターです。A は本体9,800円でインクが1枚12円、B は本体29,800円でインクが1枚3円の、架空の商品です。\n画面の右に真ちゅうの天びんを置きます。背景は深い緑の壁、台は赤茶の木の机です。光は左の手前の上から暖かい光を1つ当て、壁に天びんの影を落とします。カメラは画角21度で、左右の皿の高さを正しくくらべられるように、真正面の少し上から見ます。左は文字と操作です。\n皿には、1枚2,000円の丸いおもりを7つの山に分けて積みます（本体は左の2山、インクは右と奥の5山。手前の山から積む）。本体は銀、インクは金にし、2,000円に足りない分は最後の1枚を薄くして表してください。操作は「1か月に刷る枚数」（10〜150枚、5枚きざみ）と「使う年数」（1〜5年）のつまみです。\nかたむきは、2つの合計の差を足した額で割って決め、4割の差でいちばん大きい12度にします。小さな差でも向きが分かるように、0.6乗してからかけます。弱いばねで3〜4回ゆれてから止まるようにし、合計の高いほうの皿を下げてください。皿はさおの端のつり輪を中心に小さくゆれ、止まると水平になります。つり輪とさおの端を、動いている間もずらさないでください。画面に「おもり1枚＝2,000円」と書き、皿の下の金額の札は2つとも同じ色にして、高いほうにだけ「高い」と付けます。\n文字では、どちらがいくら安いか、2つの合計、刷る枚数の合計、何か月目で入れ替わるかを出します。5年たっても入れ替わらない時は、そう書いてください。\nスマホでは天びんを上、操作を下に置きます。キーボードで動かせるようにし、結果は読み上げにも入れます。動きを減らす設定では、ゆれを見せずに止まった形を出してください。',
  code:`// 使い終わるまでの合計と、入れ替わる月
const A = { body: 9800, ink: 12 }, B = { body: 29800, ink: 3 };
const total = (p, sheets) => p.body + p.ink * sheets;

// B のほうが安くなる、いちばん少ない枚数（ちょうど同じ枚数は入れない）
const cross = Math.floor((B.body - A.body) / (A.ink - B.ink)) + 1;   // 2,223枚
const crossMonth = (perMonth) => Math.ceil(cross / perMonth);

// かたむき：差÷足した額。0.4 でいちばん大きい12度。0.6乗して、小さな差も見せる
const tiltOf = (a, b) => {
  const k = (a - b) / (a + b) / 0.4;
  return Math.sign(k) * Math.min(1, Math.abs(k)) ** 0.6 * 12 * Math.PI / 180;
};

// 弱いばねで、ゆれながら止まる（dt は秒。大きい時は分けて計算する）
function swing(s, target, dt, hz = 0.62, damping = 0.2){
  const w = Math.PI * 2 * hz, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
  for (let i = 0; i < n; i++){
    s.speed += (w * w * (target - s.angle) - 2 * damping * w * s.speed) * h;
    s.angle += s.speed * h;
  }
}` };
NOTE.scale = { verify:'値段は、仕組みを見せるために決めた架空の数字です。本物では、メーカーが書いている1枚あたりのインク代と、実際の本体の値段を入れてください。紙の代金・修理・電気代・使わない間に減るインクは入れていません。1枚あたりのインク代は、刷る内容（白黒・カラー・写真）でも大きく変わります。' };
