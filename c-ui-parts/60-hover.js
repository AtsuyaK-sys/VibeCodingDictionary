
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
