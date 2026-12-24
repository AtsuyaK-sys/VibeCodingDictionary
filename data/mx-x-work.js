/* 実践例集 — 仕事の画面。どの会社でも作る、定番の画面。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const { clamp, lerp, ease } = MX, { min, max, round, floor, ceil, abs } = Math;
const IT = {};
const comma = (n) => n.toLocaleString('ja-JP'), half = (s) => String(s).normalize('NFKC').toLowerCase(), esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const YOBI = '日月火水木金土', wd = (y, m, d) => YOBI[new Date(y, m - 1, d).getDay()];
// 書体は、その画面が開かれた時に1回だけ読みこむ
const fonts = new Set(), font = (q) => { if (fonts.has(q)) return; fonts.add(q); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + q + '&display=swap'; document.head.append(l); };
let uid = 0;   // id が、作り直しやほかの件と重ならないようにする
const ids = (S) => { const u = 'wk' + (++uid); S.uid = u; S.root.querySelectorAll('*').forEach((n) => ['id', 'for', 'name', 'aria-describedby', 'aria-labelledby', 'aria-controls'].forEach((a) => { const v = n.getAttribute(a); if (v && v.includes('ID-')) n.setAttribute(a, v.replace(/ID-/g, u + '-')); })); };
// 並びが変わる時：前の場所を覚えておき、変えた後に、前の場所から今の場所へ動かす。q = 動く物（data-k が名札）。新しい物は、うすく出る（data-new があれば、上のふちの下から出てくる）
function flip(S, q, change, sec = .28){
  const was = new Map(S.$$(q).map((e) => [e.dataset.k, e.getBoundingClientRect()])); if (S._flip) S._flip(); change();
  const L = S.$$(q).map((e) => { const a = was.get(e.dataset.k), b = e.getBoundingClientRect(); return { e, a, x:a ? a.left - b.left : 0, y:a ? a.top - b.top : e.dataset.new ? -b.height : 0 }; }).filter((o) => !o.a || abs(o.x) + abs(o.y) > 1);
  S._flip = S.tween(sec, (k) => L.forEach(({ e, a, x, y }) => { if (a || y) e.style.transform = k < 1 ? `translate(${x * (1 - k)}px,${y * (1 - k)}px)` : ''; else e.style.opacity = k < 1 ? k : ''; }));
}

/* ---------- 受注の管理画面 ---------- 干物の通販。14件の注文を、箱14個に見立てる。箱は「出せない・出せる・発送済み」の3つの場所のどこかに必ずあり、しぼり込みのボタンと、次にする事が、その場所に付いている */
const SINA = { aji:['あじ', 320], saba:['さば', 480], ika:['いか', 780], kin:['きんめ', 1480], sira:['しらす', 650] }, ZAIKO = { aji:40, saba:18, ika:9, kin:5, sira:16 }, SOURYO = 900, MURYO = 8000;
const UKE = [   // 番号, 受けた日と時刻, お客さま, 町, [品, 数]…, 届ける日, 出せない理由（入金・番地）
  [2168, '16日 18:20', '沖田 まお', 'みなと市', { aji:5, sira:2 }, 19], [2169, '16日 20:05', '青葉 りつ', '北山町', { saba:4 }, 19], [2170, '17日 08:41', '小宮 たえ', 'さくら野市', { ika:2 }, 19],
  [2171, '17日 10:12', '森本 けい', '川原市', { kin:2, aji:4 }, 19], [2172, '17日 13:05', '白石 なお', 'みなと市', { saba:6 }, 20], [2173, '17日 15:48', '水野 ゆう', '北山町', { ika:3 }, 19, 'nyu'],
  [2174, '17日 19:20', '浜名 あさ', 'さくら野市', { aji:12, sira:7 }, 20], [2175, '17日 21:33', '戸田 みき', '竹の内町', { kin:2 }, 19], [2176, '18日 06:52', '岡部 そう', '川原市', { saba:3, ika:1 }, 20],
  [2177, '18日 08:10', '江本 はる', '竹の内町', { sira:4 }, 20, 'ban'], [2178, '18日 09:26', '西尾 まさ', 'みなと市', { aji:6 }, 19], [2179, '18日 10:03', '久保 いと', '北山町', { aji:4, saba:2 }, 21, 'nyu'],
  [2180, '18日 11:47', '高田 のぶ', 'さくら野市', { kin:3 }, 20], [2181, '18日 13:31', '原 ちづ', '川原市', { sira:2, aji:3 }, 20],
].map(([no, at, na, mati, hin, hi, wake]) => { const sum = Object.entries(hin).reduce((s, [k, n]) => s + SINA[k][1] * n, 0); return { no, at, na, mati, hin, hi, wake, yen:sum + (sum >= MURYO ? 0 : SOURYO) }; });
const WAKE = { nyu:'入金待ち', ban:'番地がない', zai:'在庫不足' }, ZUMI = [2168, 2169, 2170];
const SAKANA = {   // 品のしるし（20×20）
  aji:'<path d="M1 10C3 3.500 10 1.500 14.500 7.500L19 4.500v11l-4.500-3C10 18.500 3 16.500 1 10Z"/><path class="u" d="M4 10h11M6.500 6.200 8 10l-1.500 3.800M10 5.500l1.300 4.500-1.300 4.500"/>',
  saba:'<path d="M1 11.500C4 7 10 6.500 14.500 10L19 7v8l-4.500-3C10 15.500 4 15.500 1 11.500Z"/><path class="u" d="M6 8.600q1.200 1 0 2.400M9 8.200q1.200 1.200 0 2.800M12 9q1.200 1 0 2.200"/>',
  ika:'<path d="M10 1 4.500 8H7v5l-2 6h1.500L9 14v5h2v-5l2.500 5H15l-2-6V8h2.500Z"/>',
  kin:'<path d="M1.500 10.500C4 5 11 4 14.500 9L18.500 6v9l-4-3C11 17 4 16 1.500 10.500Z"/><circle class="m" cx="5.800" cy="9.600" r="1.900"/>',
  sira:'<path class="s" d="M3 6c4-2 6 2 10 0M5 11c4-2 7 2 12 0M3 16c4-2 6 2 10 0"/>' };
const hinHTML = (h) => Object.entries(h).map(([k, n]) => `<span class="hin"><svg viewBox="0 0 20 20" aria-hidden="true" class="s-${k}">${SAKANA[k]}</svg>${SINA[k][0]} ${n}</span>`).join('');
const juHTML = `<div class="wa">
  <header class="ue" data-box><p class="mise"><svg viewBox="0 0 20 20" aria-hidden="true">${SAKANA.aji}</svg>ひもの しおのや</p><h3>今日の受注</h3><p class="ima">2027年2月18日（${wd(2027, 2, 18)}）　いま14:10</p></header>
  <section class="obi" aria-label="今日の進み具合" data-box>
    <div class="z z0"><button type="button" class="tab" data-f="ng"><span>出せない</span><b><output></output></b><span>件</span></button></div>
    <div class="z z1"><button type="button" class="tab" data-f="ok"><span>出せる</span><b><output></output></b><span>件</span></button></div>
    <div class="z z2"><button type="button" class="tab" data-f="sent"><span>発送済み</span><b><output></output></b><span>件</span></button></div>
    <div class="e" data-pic="荷物の箱"></div>
    <div class="a a0">${Object.entries(WAKE).map(([k, t]) => `<button type="button" class="wake" data-w="${k}">${t} <output></output></button>`).join('')}</div>
    <div class="a a1"><button type="button" class="zen">出せる注文を、全部選ぶ</button></div>
    <p class="a a2">集荷は16:00。あと1時間50分</p>
  </section>
  <div class="sagasu"><p class="ken"><output></output></p><button type="button" class="kai" hidden>14件にもどす</button><label for="ID-q">さがす</label><input id="ID-q" type="search" autocomplete="off"></div>
  <table class="hyo" role="table" data-box><caption class="sr-only">今日の受注の一覧</caption><thead role="rowgroup"><tr role="row"><td role="cell" class="c0"></td>${['番号', '受けた時刻', 'お客さま', '町', '品と数', '合計', '届ける日', '今の状態'].map((t, i) => `<th role="columnheader" scope="col" class="c${i + 1}">${t}</th>`).join('')}</tr></thead><tbody role="rowgroup"></tbody></table>
  <p class="nasi" hidden><output></output><button type="button">さがす言葉を消す</button></p>
  <div class="dasu" data-box><p class="err" role="alert" hidden></p><p class="sen"><output></output></p><button type="button" class="yame" hidden></button><button type="button" class="go">発送済みにする</button></div>
  <footer><p>店・人・町は架空です。送料は900円、品物が8,000円以上で0円。</p></footer></div>`;

function juchu(S){
  font('IBM+Plex+Sans+JP:wght@400;500;600;700');
  const { $, $$, nar, data } = S, D = data; if (!D.sent){ D.sent = [...ZUMI]; D.sel = []; D.nao = {}; D.f = ''; D.w = ''; D.q = ''; D.msg = null; D.edit = 0; }
  const body = $('.hyo tbody'), er = $('.err'), go = $('.go'), yame = $('.yame'), q = $('.sagasu input'), e = $('.e');
  /* 在庫は、受けた順に取り置く。足りなければ、その注文が「在庫不足」になる */
  const calc = () => { const z = { ...ZAIKO }; if (D.nao[2180]) z.kin += 2; const R = {};
    UKE.forEach((o) => { let lack = null; Object.entries(o.hin).forEach(([k, n]) => { if (z[k] < n) lack = [k, n - z[k]]; }); if (!lack) Object.entries(o.hin).forEach(([k, n]) => { z[k] -= n; });
      const w = D.sent.includes(o.no) ? '' : o.wake && !D.nao[o.no] ? o.wake : lack ? 'zai' : ''; R[o.no] = { st:D.sent.includes(o.no) ? 'sent' : w ? 'ng' : 'ok', w, lack }; }); return R; };
  let R = calc();
  const of = (st) => UKE.filter((o) => R[o.no].st === st), hit = (o) => { const k = half(D.q).trim(); return !k || half([o.no, o.na, o.na.replace(' ', ''), o.mati, ...Object.keys(o.hin).map((h) => SINA[h][0])].join(' ')).includes(k); };
  const shown = () => UKE.filter((o) => (!D.f || R[o.no].st === D.f) && (!D.w || R[o.no].w === D.w) && hit(o));
  /* 表の行。状態の欄に、理由と、それを直すボタンを並べる */
  const naosu = { nyu:() => '入金を確かめた', ban:() => '番地を入れる', zai:(r) => `予備を${r.lack[1]}枚 使う` };
  const jotai = (o) => { const r = R[o.no]; return r.st === 'sent' ? '<span class="jt">発送済み</span>' : r.st === 'ok' ? '<span class="jt">出せる</span>' : `<span class="jt">${r.w === 'zai' ? SINA[r.lack[0]][0] + 'が不足' : WAKE[r.w]}</span><button type="button" class="nao" value="${o.no}">${naosu[r.w](r)}</button>`; };
  const rows = UKE.map((o) => { const tr = document.createElement('tr'); tr.dataset.k = o.no; tr.setAttribute('role', 'row');
    tr.innerHTML = `<td role="cell" class="c0"><label><input type="checkbox" value="${o.no}" aria-label="${o.no}番 ${o.na}さんを選ぶ"><i></i></label></td><th role="rowheader" scope="row" class="c1">${o.no}</th><td role="cell" class="c2">${o.at}</td><td role="cell" class="c3">${o.na}</td><td role="cell" class="c4">${o.mati}</td><td role="cell" class="c5">${hinHTML(o.hin)}</td><td role="cell" class="c6">${comma(o.yen)}円</td><td role="cell" class="c7">${o.hi}日（${wd(2027, 2, o.hi)}）</td><td role="cell" class="c8"></td>`; return tr; });
  const hen = document.createElement('tr'); hen.className = 'hen'; hen.setAttribute('role', 'row');   // 番地を入れる欄。その注文の行のすぐ下に出る
  hen.innerHTML = `<td role="cell" colspan="9"><form novalidate><label for="ID-b">江本 はるさんの番地</label><input id="ID-b" type="text" autocomplete="off" aria-describedby="ID-be"><button type="submit">この番地で出す</button><button type="button" class="yameru">やめる</button><p class="err" id="ID-be" role="alert" hidden></p></form></td>`;
  function paint(){
    R = calc(); D.sel = D.sel.filter((n) => R[n].st === 'ok'); const L = shown(), n = D.sel.length;
    ['ng', 'ok', 'sent'].forEach((k, i) => { const b = $$('.tab')[i]; b.querySelector('output').textContent = of(k).length; b.setAttribute('aria-pressed', String(D.f === k && !D.w)); });
    $$('.wake').forEach((b) => { const c = of('ng').filter((o) => R[o.no].w === b.dataset.w).length; b.querySelector('output').textContent = c; b.setAttribute('aria-pressed', String(D.w === b.dataset.w)); b.disabled = !c; });
    $('.zen').disabled = !of('ok').length;
    const near = document.activeElement; rows.forEach((tr, i) => { const o = UKE[i], r = R[o.no], on = D.sel.includes(o.no), c = tr.querySelector('input'); tr.className = r.st + (on ? ' on' : ''); c.checked = on; c.disabled = r.st !== 'ok'; const h = jotai(o), t = tr.querySelector('.c8'); if (t.dataset.h !== h){ t.dataset.h = h; t.innerHTML = h; } });
    const want = L.map((o) => rows[UKE.indexOf(o)]); if (D.edit && L.some((o) => o.no === D.edit)) want.splice(want.findIndex((t) => +t.dataset.k === D.edit) + 1, 0, hen);
    if (want.length !== body.children.length || want.some((t, i) => body.children[i] !== t)) body.replaceChildren(...want); if (near && S.root.contains(near) && document.activeElement !== near) near.focus({ preventScroll:true });
    $('.hyo').hidden = !L.length; const ns = $('.nasi'); ns.hidden = !!L.length; ns.querySelector('button').hidden = !D.q;
    if (!L.length) ns.querySelector('output').textContent = D.q ? `「${D.q}」に合う注文はありません。番号・名前・町・品で、さがせます。` : D.f === 'ok' ? '今日出せる分は、全部出しました。' : D.f === 'sent' ? 'まだ、1件も出していません。' : '気をつける注文は、もうありません。';
    const lim = L.length < UKE.length; $('.ken output').textContent = `${lim ? (D.w ? WAKE[D.w] : { ng:'出せない', ok:'出せる', sent:'発送済み' }[D.f] || '見つかった') + '注文' : '全部の注文'} ${L.length}件`; $('.kai').hidden = !(D.f || D.w || D.q);
    const yen = UKE.filter((o) => D.sel.includes(o.no)).reduce((s, o) => s + o.yen, 0), m = D.msg;
    $('.sen output').innerHTML = m ? `<b>${m.no.length}件を発送済みにしました。</b><span>${m.no.length}人に、発送のお知らせを送りました。</span>` : n ? `<b>${n}件を選んでいます</b><span>箱 ${n}個　合計 ${comma(yen)}円</span>` : of('ok').length ? '<span>表の□で、今日出す注文を選びます。</span>' : of('ng').length ? `<span>残りの${of('ng').length}件は、理由を片づけると出せます。</span>` : '<span>今日の14件は、全部出しました。</span>';
    yame.hidden = !m && !n; yame.textContent = m ? '元にもどす' : '選ぶのをやめる'; $('.dasu').classList.toggle('sumi', !!m); go.hidden = !!m && !n;
    S.root.classList.toggle('eranda', !!n);
  }
  /* 箱の絵。場所ごとに、下から積む。トラックは「発送済み」の場所に止まっている */
  const W = e.clientWidth, Z = [0, 1, 2].map((i) => i * W / 3), GA = nar ? 2 : 3, H = nar ? 76 : 84, YUKA = H - (nar ? 12 : 16), CAB = nar ? 15 : 46, bw = nar ? min(13, floor((W / 3 - 25) / 4) - GA) : 30, bh = nar ? round(bw * .85) : 23;
  const put = () => { const P = {}; ['ng', 'ok', 'sent'].forEach((k, z) => { const x0 = Z[z] + (z === 2 ? (nar ? 6 : 22) : 0), wz = z === 2 ? W / 3 - (nar ? 27 : 92) : W / 3 - (nar ? 6 : 24), c = max(1, floor((wz + GA) / (bw + GA))); of(k).forEach((o, i) => { P[o.no] = [x0 + (i % c) * (bw + GA), YUKA - (z === 2 ? (nar ? 5 : 8) : 0) - bh - floor(i / c) * (bh + 2)]; }); }); return P; };
  const T0 = Z[2] + (nar ? 3 : 18), T1 = W - CAB - (nar ? 4 : 6), r = nar ? 5 : 8;
  e.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path class="yuka" d="M0 ${YUKA}H${Z[1] - (nar ? 6 : 24)}M${Z[1]} ${YUKA}H${Z[2] - (nar ? 6 : 24)}"/>
    <path class="kuruma" d="M${T0} ${nar ? 8 : 6}H${T1}V${YUKA - 2}H${T0}Z"/><path class="cab" d="M${T1 + 3} ${YUKA - 2}V${H * .36}h${CAB * .5}l${CAB * .34} ${H * .22}V${YUKA - 2}Z"/><path class="mado" d="M${T1 + (nar ? 6 : 9)} ${H * .42}h${CAB * .3}l${CAB * .2} ${H * .16}h-${CAB * .5}Z"/>
    ${[T0 + (nar ? 12 : 40), T1 + CAB * .45].map((x) => `<circle class="wa1" cx="${x}" cy="${YUKA}" r="${r}"/><circle class="wa2" cx="${x}" cy="${YUKA}" r="${r * .4}"/>`).join('')}
    ${UKE.map((o) => `<g class="hako" data-n="${o.no}"><rect width="${bw}" height="${bh}"/><path d="M${bw / 2} 0V${bh * .5}"/></g>`).join('')}</svg>`;
  const box = new Map($$('.hako').map((g) => [+g.dataset.n, g])); let pos = put(), stopH = () => {};
  const setH = (n, x, y) => box.get(n).setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`), look = () => box.forEach((g, n) => g.setAttribute('class', 'hako ' + R[n].st + (D.sel.includes(n) ? ' on' : '')));
  const rest = () => { pos = put(); UKE.forEach((o) => setH(o.no, ...pos[o.no])); look(); };
  /* 箱が動く：場所が変わった箱だけを、0.06秒ずつ間をあけて送る。ベルトの上を横へ進み、終わりに、積む高さへ上がる */
  function okuru(){
    stopH(); const a = pos, b = put(), L = UKE.filter((o) => abs(a[o.no][0] - b[o.no][0]) + abs(a[o.no][1] - b[o.no][1]) > .5), far = L.filter((o) => abs(a[o.no][0] - b[o.no][0]) > W / 5), sec = .5, gap = min(.06, .4 / max(1, far.length)), all = sec + gap * max(0, far.length - 1); pos = b; look();
    stopH = S.tween(all, (k) => { L.forEach((o) => { const i = far.indexOf(o), t = clamp((k * all - (i < 0 ? 0 : (far.length - 1 - i) * gap)) / sec), [ax, ay] = a[o.no], [bx, by] = b[o.no]; if (i < 0) return setH(o.no, lerp(ax, bx, ease.outCubic(t)), lerp(ay, by, ease.outCubic(t))); const u = ease.inOutCubic(t); setH(o.no, lerp(ax, bx, u), lerp(ay, by, clamp((t - .55) / .45))); }); }, (k) => k);
  }
  const quiet = () => { $$('.err').forEach((n) => { n.hidden = true; }); $$('[aria-invalid]').forEach((n) => n.removeAttribute('aria-invalid')); };
  const redo = (fn, sec) => { quiet(); flip(S, '.hyo tbody tr[data-k]', () => { fn(); paint(); }, sec); okuru(); };
  const bad = (n, t, inp) => { n.textContent = t; n.hidden = false; if (inp){ inp.setAttribute('aria-invalid', 'true'); inp.focus({ preventScroll:true }); } };
  const pick = (f, w = '') => redo(() => { const same = D.f === f && D.w === w; D.f = same ? '' : f; D.w = same ? '' : w; D.edit = 0; });
  S.on('.tab', 'click', (ev) => { pick(ev.currentTarget.dataset.f); S.say($('.ken output').textContent); });
  S.on('.wake', 'click', (ev) => { pick('ng', ev.currentTarget.dataset.w); S.say($('.ken output').textContent); });
  S.on('.kai', 'click', () => { redo(() => { D.f = D.w = D.q = ''; q.value = ''; }); $('.tab').focus({ preventScroll:true }); });
  S.on('.nasi button', 'click', () => { redo(() => { D.q = ''; q.value = ''; }); q.focus({ preventScroll:true }); });
  q.value = D.q; S.on(q, 'input', () => { D.q = q.value; quiet(); paint(); });
  S.on('.zen', 'click', () => { redo(() => { D.msg = null; D.sel = of('ok').map((o) => o.no); if (D.f === 'ng' || D.f === 'sent'){ D.f = 'ok'; D.w = ''; } }); S.say(`${D.sel.length}件を選びました。`); });
  S.on(body, 'change', (ev) => { const n = +ev.target.value; if (ev.target.type !== 'checkbox') return; quiet(); D.msg = null; D.sel = ev.target.checked ? [...D.sel, n] : D.sel.filter((x) => x !== n); paint(); look(); });
  const fix = (n) => { D.nao[n] = 1; D.edit = 0; D.msg = null; R = calc(); if (D.w && !UKE.some((o) => R[o.no].w === D.w)) D.f = D.w = ''; };   // その理由の注文が無くなったら、全部の表にもどす
  S.on(body, 'click', (ev) => { const b = ev.target.closest('button'); if (!b) return;
    if (b.classList.contains('yameru')){ redo(() => { D.edit = 0; }); return $('.nao[value="2177"]').focus({ preventScroll:true }); } if (!b.classList.contains('nao')) return; const n = +b.value;
    if (R[n].w === 'ban' && S.has('done')){ redo(() => { D.edit = D.edit === n ? 0 : n; }); const i = hen.querySelector('input'); if (D.edit) i.focus({ preventScroll:true }); return; }
    redo(() => fix(n)); S.say(`${n}番は、出せるようになりました。`); const c = rows.find((t) => +t.dataset.k === n).querySelector('input'); if (c.isConnected) c.focus({ preventScroll:true }); });
  S.on(hen.querySelector('form'), 'submit', (ev) => { ev.preventDefault(); const i = hen.querySelector('input'), v = half(i.value).trim(); if (!/\d/.test(v)) return bad(hen.querySelector('.err'), v ? '番地に数字がありません。例：3-12' : '番地を入れてください。例：3-12', i); redo(() => fix(2177)); S.say('2177番は、出せるようになりました。'); });
  S.on(go, 'click', () => {
    if (!D.sel.length){ if (S.has('done')){ bad(er, of('ok').length ? '注文が選ばれていません。表の□か、「出せる注文を、全部選ぶ」を押してください。' : '出せる注文がありません。先に「出せない」の理由を片づけてください。'); } return; }
    redo(() => { D.msg = { no:[...D.sel] }; D.sent = [...D.sent, ...D.sel]; D.sel = []; }); S.say(`${D.msg.no.length}件を発送済みにしました。`); yame.focus({ preventScroll:true }); });
  S.on(yame, 'click', () => { redo(() => { if (D.msg){ D.sent = D.sent.filter((n) => !D.msg.no.includes(n)); D.sel = D.msg.no; D.msg = null; } else D.sel = []; }); if (yame.hidden) $('.zen').focus({ preventScroll:true }); });
  const zero = () => { stopH(); if (S._flip) S._flip(); D.sent = [...ZUMI]; D.sel = []; D.nao = {}; D.f = D.w = D.q = ''; D.msg = null; D.edit = 0; q.value = ''; quiet(); paint(); rest(); };
  S.play = () => { zero(); D.sel = of('ok').map((o) => o.no); paint(); go.click(); go.blur(); };
  S.one = () => { zero(); $('.nao[value="2173"]').click(); };
  S.check = () => { zero(); go.click(); };
  S.kara = () => { zero(); D.q = q.value = 'たこ'; paint(); };
  S.banti = () => { zero(); $('.nao[value="2177"]').click(); hen.querySelector('form').requestSubmit(); };
  S.onStep(() => { quiet(); if (!S.has('done')) D.edit = 0; paint(); });
  ids(S); { const u = S.uid; hen.querySelectorAll('[id],[for],[aria-describedby]').forEach((n) => ['id', 'for', 'aria-describedby'].forEach((a) => { const v = n.getAttribute(a); if (v) n.setAttribute(a, v.replace('ID-', u + '-')); })); }
  paint(); rest();
}
/* 頼み方の文：juchu */
const J_NERAI = '[[今日の注文14件]]を[[箱]]14個に見立て、「出せない・出せる・発送済み」の3つの置き場に分けます。数を見たその場所で、次の仕事ができる画面にします。';
const J1 = [
  ['画面の文字', '「[[ひもの しおのや]]」「今日の受注」「[[2027年2月18日（木）　いま14:10]]」「集荷は16:00。あと1時間50分」「店・人・町は架空です。送料は900円、品物が8,000円以上で0円。」'],
  ['品', Object.entries(SINA).map(([k, [n, y]]) => `${n}${comma(y)}円（在庫${ZAIKO[k]}）`).join('、') + '。在庫は、番号の小さい注文から取り置く'],
  ['注文（番号・受けた時刻・お客さま・町・品と数・届ける日。ほかは「出せる」）', UKE.map((o) => `${o.no}　${o.at.replace(' ', '')}　${o.na}　${o.mati}　${Object.entries(o.hin).map(([k, n]) => SINA[k][0] + n).join('・')}　${o.hi}日${ZUMI.includes(o.no) ? '　発送済み' : o.wake ? '　' + WAKE[o.wake] : o.no === 2180 ? '　在庫不足' : ''}`)],
  ['表の列', '□、番号、受けた時刻、お客さま、町、品と数、合計、届ける日（曜日つき）、今の状態。上に「全部の注文 14件」と、さがす欄'],
  ['出せない理由と、直すボタン', '入金待ち「入金を確かめた」、番地がない「番地を入れる」、在庫不足「予備を2枚 使う」'],
  ['下の帯', '選ぶと「7件を選んでいます　箱 7個　合計 30,270円」「選ぶのをやめる」。選んでいる間、画面の下に付いてくる'],
  ['スマホ', '表は1件ずつの段に組みかえ、見出しの行も同じ並びにする'],
];
const J2 = [['書体', 'IBM Plex Sans JP。表は13px、行の高さ40px'], ['3つの数', '56px（スマホ40px）。「出せる」だけ太さ700、ほかは500'], ['太さ600', 'お客さま、合計、今の状態、ボタン'], ['下の帯', '件数18px、「発送済みにする」16px、太さ700']];
const J3 = [['紺', '#12304f。文字と、次に押すボタン1つ'], ['水色', '#e3edf3。上の帯の地。選んだ行は #d3e4ee'], ['朱', '#bf3015。出せない数・理由・知らせだけ'], ['線', '行の下に #c5d3dc の1px。発送済みの行の字は #5a6f83']];
const J4 = [['箱', '横30px、高さ23px（スマホは13pxまで）。上のまん中に、白いテープ。3px空けて並べ、あふれたら上に積む'], ['箱の色', '出せない＝白い地に朱の線、出せる＝#8fb4c9、選んだ箱と発送済み＝紺'], ['トラック', '横から見た形。荷台は白で、中の箱が全部見える。前は右'], ['品のしるし', '20px。あじは開いた形、さばは細い魚、いか、きんめは大きな目、しらすは3本の線']];
const J5 = [['箱', '1個0.5秒。右の箱から0.06秒ずつあけて出る。あける時間は、合計0.4秒まで'], ['道すじ', '床の線の上を横へ進み、終わり近くで、積む高さへ上がる'], ['表の行', 'しぼり込みで残る行は、0.28秒で新しい場所へ動く']];
const J6 = [
  ['選ばずに押した', '「注文が選ばれていません。表の□か、「出せる注文を、全部選ぶ」を押してください。」'],
  ['発送済みにした後', '帯が紺に替わり「7件を発送済みにしました。7人に、発送のお知らせを送りました。」「元にもどす」'],
  ['番地が空', '「番地を入れてください。例：3-12」。数字が無い時は「番地に数字がありません。例：3-12」'],
  ['合う注文が無い', '「「たこ」に合う注文はありません。番号・名前・町・品で、さがせます。」「さがす言葉を消す」'],
  ['選べない□', '出せない注文は朱のななめ線、発送済みは印だけ'],
];
IT.juchu = XS.item({
  cls:'mx-x-work-juchu', name:'受注の管理画面：出せる注文を選んで、集荷までにまとめて発送済みにする', en:'Order Desk',
  head:['受注の管理画面', '出せない注文の理由を片づけ、出せる注文をまとめて発送済みにする'],
  kata:['[[今日の仕事]]1件を[[箱]]1つに見立て、「[[できない・できる・終わった]]」の3つの場所に置く。', '場所ごとに、数・[[箱]]・次にする事を縦にそろえる。数を押すと、下の表がしぼり込まれる。', '[[できない理由]]は、その行のすぐ横のボタンで片づける。片づくと、[[箱]]がとなりの場所へ移る。', '選んだ物の[[件数と合計]]は、画面の下に付いてくる帯1つにまとめ、押した後も「元にもどす」を残す。'],
  tags:['受注', '管理画面', '表', 'しぼり込み', 'まとめて操作', '通販'],
  desc:'干物の通販の店が、16:00の集荷までに、今日の注文を出し切る画面です。上の帯に「出せない・出せる・発送済み」の3つの置き場があり、注文1件が箱1つ。数を押すと、下の表がしぼり込まれます。入金待ち・番地がない・在庫不足は、行の横のボタンで片づけます。注文を選んで「発送済みにする」を押すと、箱がトラックへ移ります。まちがえたら「元にもどす」。',
  html:juHTML, build:juchu,
  steps:[
    { id:'frame', now:'数・箱・次にする事を、3つの置き場に縦にそろえた。下は、つめた表。', facts:J1,
      ask:J_NERAI + '上の帯を横に3等分し、どこも上から数・箱・次にする事の順に並べます。数は、しぼり込みのボタンを兼ねます。「出せない」の下は理由ごとのボタン、「出せる」の下は「出せる注文を、全部選ぶ」。帯の下は、1件1行のつめた表と「発送済みにする」です。まず骨組みだけを、灰色の線と14pxの文字で。箱の所は四角1つ、計算は動かします。',
      mine:'箱＝1件の仕事（修理の受付、入金の確認、申し込み）。3つの場所＝まだできない・できる・終わった。表の注文は、自分の14件に書きかえる。',
      uses:[['ui-components/display', '統計カード（KPI）', '数だけを置かず、その下に「次にする事」を1つずつ付けました。数を押すと、表がしぼり込まれます。', '.z1'],
        ['mobile-ui/layout', 'よくある変え方', 'スマホでは、横に長い表の1行を、3行の段に組みかえました。', '.hyo']] },
    { id:'type', now:'大きい字は、3つの数だけ。表は13pxで、けたを縦にそろえた。', facts:J2,
      ask:'今日あと何件出せるかが分かる画面にします。大きい字は3つの数だけにし、いちばん大事な「[[出せる]]」だけを太くします。表は、ぎっしり並べても読みまちがえないよう、形のはっきりした小さな字でそろえます。数字は全部同じ幅、金額は右ぞろえ。表の中で太くするのは、[[お客さま]]・合計・今の状態だけです。',
      mine:'大きい数＝いま手を動かせる件数。太い字＝電話で聞かれた時に、最初に探す物。',
      uses:[['color-typography/jpfont', 'IBM Plex Sans JP', '1と7、0と8を見分けやすい、ひきしまった形です。番号と金額が多い表に向きます。', '.hyo']] },
    { id:'color', now:'紺と水色。朱は、手を打つ所だけ。紺のボタンは、いつも1つ。', facts:J3,
      ask:'[[海の店]]らしい紺と水色で静かにまとめ、手を打つ所だけが目に入る画面にします。朱は「出せない」の数と理由だけに使い、飾りには使いません。上の帯だけを、うすい水色の地にします。紺でぬるボタンは、いつも1つだけ。選ぶ前は「出せる注文を、全部選ぶ」、選んだ後は「発送済みにする」を紺にして、次に押す所を教えてください。',
      mine:'朱＝困っている所だけ。紺のボタン＝次の1手だけ。店の色に替えても、この2つの役は守る。',
      uses:[['dataviz/rules', '1つだけ強調する', '朱は「出せない」だけ。ほかを紺の濃さで見せたので、困っている4件がすぐ見つかります。', '.z0'],
        ['ux-writing/buttons', '主ボタンと副ボタン', '紺でぬるボタンを1つにしました。選ぶ前と後で、入れ替わります。', '.zen']] },
    { id:'art', now:'注文の数だけ、箱がある。発送済みは、トラックの中。', facts:J4,
      ask:'数字を読む前に、[[箱]]の山で、残りの多さが分かるようにします。注文1件を段ボール箱1つで描き、置き場ごとに、床の線の上へ並べます。色は置き場ごとに変えます。「発送済み」の箱は、荷台の中が見えるトラックに積みます。箱は、必ず注文の数だけ描いてください。表の品の名前の前には、[[魚]]の形の小さなしるしを付けます。',
      mine:'箱＝1件が1つに見える物（封筒、荷札、伝票）。トラック＝仕事が終わった先。',
      uses:[['dataviz/choose', '数字（KPIタイル）', '数の下に、同じ数だけの箱を置きました。多いか少ないかが、読まなくても分かります。', '.e']] },
    { id:'move', now:'発送済みにした箱が、1つずつ線の上をすべって、トラックに積まれる。', facts:J5, at:'.e', show:(S) => S.play(),
      ask:'[[発送済み]]にした注文が、どこへ行ったかを目で追えるようにします。「発送済みにする」を押すと、選んだ箱だけが、右から1つずつ間をあけて床の線の上をすべり、トラックの荷台へ下から積まれます。理由を片づけた注文は、「出せる」の置き場へ同じように移ります。動くのは、場所が変わった箱だけです。数はすぐ替え、動きは1秒以内に終えてください。',
      mine:'動く物＝場所が変わった物だけ。例「担当が決まった依頼の封筒だけが、その人の棚へ移る」',
      tries:[['もう一度動かす', (S) => S.play()], ['入金を確かめる', (S) => S.one()]],
      uses:[['motion-machines/factory', 'コンベヤの合流と間隔の調整', '借りたのは、ぶつからないように間をあけて送る所です。7個の箱が、重ならずに1つずつ荷台へ入ります。', '.e'],
        ['motion/timing', 'ずらしの合計に上限を付ける', '箱が10個でも、ずらす時間は合わせて0.4秒まで。数が多い日も、待たせません。', '.e']] },
    { id:'done', now:'選び忘れ・番地のまちがい・合う注文が無い時・元にもどす、を足した。', facts:J6, open:(S) => S.check(),
      ask:'まちがえても、すぐに直せる画面にします。選ばずに「発送済みにする」を押したら、どこを押せばよいかを、その上に出します。押した後は、確かめの窓を出さず、同じ帯を結果の文に替えて「元にもどす」を付けます。「番地を入れる」は、その行のすぐ下に欄を開き、まちがいは欄の下で知らせます。さがした言葉に合う[[注文]]が無い時は、その言葉を入れて伝えてください。',
      mine:'確かめの窓の代わりに「元にもどす」。もどせない仕事（支払いなど）だけ、押す前に聞く。',
      changes:[['番地のまちがい', '.hen', '行のすぐ下で直す', (S) => S.banti()], ['元にもどす', '.dasu', '発送済みにした後だけ出る', (S) => S.play()], ['合う注文が無い', '.nasi', 'さがした言葉を入れて伝える', (S) => S.kara()]],
      tries:[['選ばずに押す', (S) => S.check(), '.dasu']],
      uses:[['ux-writing/buttons', '取り消し（元に戻す）', '「本当によいですか」と毎回聞く代わりに、押した後で7件まとめてもどせます。', '.dasu'],
        ['accessibility/forms', 'エラーの特定と説明', 'どの注文の、何が足りないかを、欄のすぐ下に書きます。', '.dasu']] },
  ],
  fixes:[
    ['上に数字のカードが4枚並び、見ても次に何をすればよいか分からない。', 'カードをやめて、1本の帯を3等分してください。左から「出せない・出せる・発送済み」です。それぞれの数の真下に、理由ごとのボタンか「出せる注文を、全部選ぶ」を置き、数を押したら、下の表がその[[注文]]だけになるようにします。'],
    ['「発送済みにする」を押すたびに「よろしいですか？」の窓が出て、じゃまになる。', '窓は出さず、すぐに発送済みにしてください。そのかわり、下の帯を「7件を発送済みにしました。」に替え、「元にもどす」を付けます。押すと、7件とも、選んだ状態のまま元の場所にもどします。'],
  ],
  recipe:[['3つの数', '56px。「出せる」だけ太さ700'], ['表', '13px、行の高さ40px、行の線 #c5d3dc'], ['箱', '30×23px、3px空ける。注文1件に1つ'], ['箱の移動', '1個0.5秒、0.06秒ずつ。あける時間は合わせて0.4秒まで'], ['色', '紺 #12304f、水色 #e3edf3、朱 #bf3015'], ['書体', 'IBM Plex Sans JP（太さ400・500・600・700）']],
  reduce:'箱はすべらず、トラックの中へすぐ移ります。数と、下の帯の文は、同じように替わります。',
  prompt:`${J_NERAI}[[干物の通販の店（架空）]]が、16:00の集荷までに、今日の注文を出し切るための、受注の管理画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：上の帯を横に3等分し、どの場所も、数・箱・次にする事を縦に並べる。数はしぼり込みのボタンを兼ねる。帯の下は、1件1行のつめた表。いちばん下に、選んだ件数と合計、「発送済みにする」。
・見せ方：注文1件が箱1つ。「出せない」は朱の線の白い箱、「出せる」は水色、選ぶと紺。「発送済み」は、荷台の中が見えるトラックに積む。
・動き：発送済みにした箱だけが、右から1つずつ、床の線の上をすべってトラックに積まれる。
・終わり方：確かめの窓は出さず、帯を結果の文に替えて「元にもどす」を付ける。
・入れない物：数字のカード、左のメニュー、折れ線グラフ、影で浮く囲み。
【中身】
${XS.list(J1)}
【文字】
${XS.list(J2)}
【色】
${XS.list(J3)}
【絵】SVG で描く
${XS.list(J4)}
【動き】
${XS.list(J5)}
【状態】
${XS.list(J6)}`,
  code:`<!-- このまま .html として保存すると動く。箱が「出せる」から「発送済み」へ移る、いちばん小さい形 -->
<style>
body{ margin:24px; font:14px/1.6 sans-serif; color:#12304f; }
.obi{ position:relative; width:600px; max-width:100%; height:150px; background:#e3edf3; }
.kazu{ position:absolute; top:10px; font-size:15px; }
.kazu b{ font-size:44px; line-height:1; }
.hako{ position:absolute; left:0; top:0; width:30px; height:23px; background:#8fb4c9; transition:transform .5s ease-in-out; }
.hako::after{ content:""; position:absolute; left:13px; top:0; width:4px; height:11px; background:#fff; }
.sumi, :checked + .sen{ background:#12304f; }
li{ list-style:none; border-bottom:1px solid #c5d3dc; } ul{ padding:0; width:600px; max-width:100%; }
label{ display:block; padding:9px 0; } button{ min-height:44px; padding:0 18px; font:inherit; }
@media (prefers-reduced-motion:reduce){ .hako{ transition:none; } }
</style>
<div class="obi"><p class="kazu" style="left:16px">出せる <b id="n0"></b> 件</p><p class="kazu" style="left:52%">発送済み <b id="n1"></b> 件</p></div>
<ul id="hyo"></ul>
<button id="dasu">発送済みにする</button> <button id="modosu" hidden>元にもどす</button> <span id="kekka" role="status"></span>
<script>
// 注文の一覧。sumi = 発送済みか
const chumon = ['2171 森本 けい', '2172 白石 なお', '2174 浜名 あさ', '2175 戸田 みき', '2176 岡部 そう'].map((na) => ({ na, sumi:false }));
const obi = document.querySelector('.obi');
let mae = [];   // さっき発送済みにした注文（元にもどす時に使う）
chumon.forEach((c) => {
  c.hako = document.createElement('i'); c.hako.className = 'hako'; obi.append(c.hako);
  const li = document.createElement('li'); li.innerHTML = '<label><input type="checkbox"> ' + c.na + '</label>';
  c.li = li; c.box = li.querySelector('input'); hyo.append(li);
});
function kaku(){
  const okiba = [0, 0];                                   // それぞれの置き場に、いくつ並べたか
  const ugoku = chumon.filter((c) => mae.includes(c));    // 場所が変わった箱
  chumon.forEach((c) => {
    const b = c.sumi ? 1 : 0, x = (b ? obi.clientWidth * .52 : 16) + okiba[b]++ * 33;
    c.hako.style.transitionDelay = Math.max(0, ugoku.length - 1 - ugoku.indexOf(c)) * .06 + 's';   // 右の箱から0.06秒ずつ
    c.hako.style.transform = 'translate(' + x + 'px,110px)';
    c.hako.classList.toggle('sumi', c.sumi);
    c.box.disabled = c.sumi; if (c.sumi) c.box.checked = false;
  });
  n0.textContent = okiba[0]; n1.textContent = okiba[1];   // 数は、並べた箱の数から出す
}
dasu.onclick = () => {
  const erabi = chumon.filter((c) => c.box.checked);
  if (!erabi.length){ kekka.textContent = '注文が選ばれていません。□に印を付けてください。'; return; }
  mae = erabi; mae.forEach((c) => { c.sumi = true; }); kaku();
  kekka.textContent = mae.length + '件を発送済みにしました。'; modosu.hidden = false;
};
modosu.onclick = () => {
  mae.forEach((c) => { c.sumi = false; }); kaku(); mae.forEach((c) => { c.box.checked = true; });
  kekka.textContent = mae.length + '件を元にもどしました。'; mae = []; modosu.hidden = true;
};
kaku();
<\/script>`,
});

/*@k2*/
/* ---------- 顧客の一覧と詳細 ---------- ピアノの調律師の帳面。左は12人の一覧、右は選んだ人の1ページ。前の調律からの月数を、白い鍵盤の数で見せる。約束が決まると、その人は「電話をする人」の下へ移る */
const KYOU = [2027, 5, 11], K_IMA = 2027 * 12 + 4;
const KYAKU = [   // なまえ, かな, 町, ピアノ（u=アップライト g=グランド）, 作られた年, 置いてある所, 何か月ごと, 前の調律, 次の約束, 訪ねる前に, 記録（新しい順）
  ['相沢 みのり', 'あいざわ みのり', 'ひばり野', 'u', 1994, '居間の壁ぎわ', 12, '2026-01-20', '', '駐車は、家の前に1台。', [['2026-01-20', '訪問', '調律。左のペダルのきしみを直した。'], ['2025-01-15', '訪問', '調律。']]],
  ['飯塚 こう', 'いいづか こう', '港町', 'g', 2008, '1階の教室', 6, '2026-08-28', '', '水曜と金曜の午後は、レッスン中。', [['2026-11-02', 'メール', '発表会は3月とのこと。'], ['2026-08-28', '訪問', '調律。高い音のフェルトがへっている。'], ['2026-02-24', '訪問', '調律。']]],
  ['宇野 さち', 'うの さち', '松葉町', 'u', 1987, '2階の子ども部屋', 12, '2026-06-15', '', '階段がせまい。工具は小さい箱で。', [['2026-06-15', '訪問', '調律。次も6月がよいとのこと。'], ['2025-06-10', '訪問', '調律。']]],
  ['梅原 たけ', 'うめはら たけ', 'ひばり野', 'u', 2001, '居間の窓の横', 12, '2026-03-03', '2027-05-20', '耳が遠いので、電話はゆっくり。', [['2027-05-06', '電話', '20日の10時に約束。'], ['2026-03-03', '訪問', '調律。']]],
  ['大場 ゆり', 'おおば ゆり', '川べり町', 'g', 1979, 'はなれ', 6, '2027-02-09', '', 'はなれの鍵は、母屋で借りる。', [['2027-02-09', '訪問', '調律。低い音の弦を1本かえた。'], ['2026-08-04', '訪問', '調律。']]],
  ['神谷 しん', 'かみや しん', '松葉町', 'u', 2015, '寝室', 24, '2025-03-18', '', '平日は18時より後。', [['2025-03-18', '訪問', '調律。音を消す部品のたしかめ。']]],
  ['桐生 あや', 'きりゅう あや', '港町', 'u', 1998, '居間', 12, '2026-11-24', '', '猫がいる。戸は開けたままにしない。', [['2026-11-24', '訪問', '調律。'], ['2025-11-18', '訪問', '調律。湿気どりを入れた。']]],
  ['佐野 ひで', 'さの ひで', '川べり町', 'u', 1971, '玄関わきの和室', 12, '2025-10-06', '', '犬がいる。玄関で名前を言ってから入る。', [['2026-10-19', '電話', 'るす。伝言をのこした。'], ['2025-10-06', '訪問', '調律。まん中のラの音が下がりやすい。'], ['2024-10-01', '訪問', '調律。']]],
  ['須藤 まい', 'すどう まい', 'ひばり野', 'g', 2012, '広間', 12, '2026-07-14', '', '7月の終わりに演奏会がある。', [['2026-07-14', '訪問', '調律。'], ['2025-07-08', '訪問', '調律。']]],
  ['高見 りょう', 'たかみ りょう', '港町', 'u', 2005, '居間の壁ぎわ', 12, '2026-04-22', '', '土曜の午前がよい。', [['2026-04-22', '訪問', '調律。ペダルの高さをそろえた。'], ['2025-04-19', '訪問', '調律。']]],
  ['中尾 とも', 'なかお とも', '松葉町', 'u', 1990, '台所のとなり', 12, '2026-09-30', '', '呼びりんがこわれている。電話で呼ぶ。', [['2026-09-30', '訪問', '調律。']]],
  ['長谷 かな', 'はせ かな', '川べり町', 'u', 2019, '2階の廊下', 24, '2026-02-12', '', '新しい楽器。保証書は本人が持っている。', [['2026-02-12', '訪問', '1回目の調律。']]],
].map(([na, kana, mati, p, nen, toko, goto, mae, yaku, saki, kiroku], i) => ({ id:'k' + i, na, kana, mati, p, nen, toko, goto, mae, yaku, saki, kiroku }));
const ymd = (s) => s.split('-').map(Number), tuki = (s) => { const [y, m] = ymd(s); return y * 12 + m - 1; }, hiduke = (s) => { const [y, m, d] = ymd(s); return `${m}月${d}日（${wd(y, m, d)}）`; }, hidukeY = (s) => { const [y, m, d] = ymd(s); return `${y}年${m}月${d}日`; };
const K0 = 2025 * 12 + 2, KN = 30;   // 鍵盤の帯：2025年3月から30か月（今月は27番目）
const PIANO = {
  u:'<path class="k1" d="M14 30h172v8H14Z"/><path class="k2" d="M20 38h160v54H20Z"/><path class="k3" d="M62 48h76v24H62Z"/><path class="k1" d="M8 92h184v10H8Z"/><path class="k4" d="M22 92h156v6H22Z"/><path class="k5" d="M30 92v6M38 92v6M46 92v6M54 92v6M62 92v6M70 92v6M78 92v6M86 92v6M94 92v6M102 92v6M110 92v6M118 92v6M126 92v6M134 92v6M142 92v6M150 92v6M158 92v6M166 92v6M174 92v6"/><path class="k2" d="M20 102h160v44H20Z"/><path class="k1" d="M12 102h12v48H12ZM176 102h12v48h-12Z"/><path class="k6" d="M86 141h8M97 141h8M108 141h8"/>',
  g:'<path class="k1" d="M22 88 176 16l4 5L34 90Z"/><path class="k6" d="M118 86 132 40"/><path class="k2" d="M12 88h176c3 10-2 20-14 21H12Z"/><path class="k4" d="M8 92h30v6H8Z"/><path class="k5" d="M14 92v6M20 92v6M26 92v6M32 92v6"/><path class="k1" d="M8 98h32v12H8ZM30 110h10l-3 40h-5ZM150 109h10l-3 41h-5ZM74 109h8v32h-8Z"/><path class="k6" d="M70 141h16v5M78 141v5"/>' };
const kyHTML = `<div class="wa">
  <header class="ue" data-box><p class="mise">杉の音 ピアノ調律所</p><p class="ima">2027年5月11日（${wd(...KYOU)}）</p></header>
  <div class="naka">
    <section class="hida" aria-label="お客さまの一覧" data-box>
      <h3><span>電話をする人</span> <b><output></output></b><span>人</span></h3><p class="setu">目安をすぎて、次の約束がない人です。</p>
      <p class="sagasu"><label for="ID-q">さがす</label><input id="ID-q" type="search" autocomplete="off"></p>
      <fieldset class="jun"><legend>並べかえ</legend><div>${['電話する順', '名前の順', '約束が近い順'].map((t, i) => `<label><input type="radio" name="ID-j" value="${i}"><span>${t}</span></label>`).join('')}</div></fieldset>
      <ul class="ichi"></ul><p class="nasi" hidden><output></output><button type="button">さがす言葉を消す</button></p>
    </section>
    <section class="migi" aria-label="選んだお客さま" data-box>
      <div class="kao"><div><p class="kana"></p><h5 class="na"></h5><p class="mati"></p></div><div class="e" data-pic="ピアノ"></div></div>
      <dl class="koto"><div><dt>ピアノ</dt><dd class="d0"></dd></div><div><dt>訪ねる前に</dt><dd class="d1"></dd></div></dl>
      <div class="obi"><p class="kado"></p><div class="ken" data-pic="月の鍵盤"></div></div>
      <form novalidate><fieldset class="syu"><legend>きょうの記録</legend><div>${['電話', '訪問', 'メール'].map((t, i) => `<label><input type="radio" name="ID-s" value="${t}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset>
        <p class="f f1"><label for="ID-t">話したこと</label><textarea id="ID-t" rows="2" aria-describedby="ID-e1"></textarea></p>
        <p class="f f2"><label for="ID-d">次の約束（決まった時だけ）</label><input id="ID-d" type="date" min="2027-05-11" aria-describedby="ID-e1"></p>
        <button type="submit" class="go">記録を足す</button><p class="err" id="ID-e1" role="alert" hidden></p></form>
      <div class="kekka"><p><output></output></p><button type="button" hidden>取り消す</button></div>
      <ol class="kiroku"></ol>
    </section>
  </div>
  <footer><p>店・人・町は架空です。月の目安は、この画面のために決めた値です。</p></footer></div>`;

function kokyaku(S){
  font('BIZ+UDPMincho:wght@400;700'); font('BIZ+UDPGothic:wght@400;700');
  const { $, $$, nar, data } = S, D = data; if (!D.who){ D.who = 'k7'; D.open = true; D.add = {}; D.yaku = {}; D.draft = {}; D.j = 0; D.q = ''; D.last = null; }
  ids(S);
  const ul = $('.ichi'), migi = $('.migi'), q = $('.sagasu input'), f = $('form'), ta = $('textarea'), dt = $('input[type=date]'), er = $('.err'), kekka = $('.kekka');
  const yaku = (c) => D.yaku[c.id] ?? c.yaku, logs = (c) => [...(D.add[c.id] || []), ...c.kiroku], ima = () => KYAKU.find((c) => c.id === D.who);
  /* 前の調律から何か月たったか。目安（6・12・24か月）との差が、電話をするかどうかを決める */
  const nan = (c) => { const [y, m, d] = ymd(c.mae); return (KYOU[0] - y) * 12 + KYOU[1] - m - (KYOU[2] < d ? 1 : 0); }, sugi = (c) => nan(c) - c.goto, denwa = (c) => sugi(c) >= 0 && !yaku(c);
  const jotai = (c) => yaku(c) ? `${hiduke(yaku(c))}に約束` : sugi(c) > 0 ? `目安を${sugi(c)}か月すぎた` : sugi(c) === 0 ? '今月が目安' : `目安まで${-sugi(c)}か月`;
  const JUN = [(a, b) => (denwa(b) - denwa(a)) || (!!yaku(b) - !!yaku(a)) || sugi(b) - sugi(a), (a, b) => a.kana.localeCompare(b.kana, 'ja'), (a, b) => (yaku(a) || '9').localeCompare(yaku(b) || '9') || sugi(b) - sugi(a)];
  const hit = (c) => { const k = half(D.q).replace(/\s/g, ''); return !k || half(c.na + c.kana + c.mati).replace(/\s/g, '').includes(k); };
  let order = [];
  const li = new Map(KYAKU.map((c) => { const n = document.createElement('li'); n.dataset.k = c.id; n.innerHTML = `<button type="button"><b class="na1">${c.na}</b><span class="ma1">${c.mati}</span><span class="tm1">${nan(c)}か月前</span><span class="jt"><output></output></span><i class="ho" aria-hidden="true"></i></button>`; return [c.id, n]; }));
  /* 一覧の小さな鍵盤：1本が1か月。目安をすぎた分は、金色 */
  KYAKU.forEach((c) => { const u = 5; li.get(c.id).querySelector('.ho').innerHTML = `<svg viewBox="0 0 126 14" width="126" height="14">${Array.from({ length:nan(c) }, (_, i) => `<rect class="${i >= c.goto ? 'su' : 'ok'}" x="${i * u}" width="4" height="${i >= c.goto ? 14 : 9}"/>`).join('')}<path class="me" d="M${c.goto * u - .5} 0V14"/></svg>`; });
  function paintList(keep){
    if (!keep) order = [...KYAKU].sort(JUN[D.j]).filter(hit).map((c) => c.id);
    KYAKU.forEach((c) => { const n = li.get(c.id), on = c.id === D.who && D.open, b = n.querySelector('button'); n.className = (on ? 'on ' : '') + (denwa(c) ? 'den' : yaku(c) ? 'yak' : 'mada'); if (nar) b.setAttribute('aria-expanded', String(on)); else if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); n.querySelector('output').textContent = (D.draft[c.id] && !on ? '書きかけ　' : '') + jotai(c); });
    const L = order.map((k) => li.get(k)); if (L.length !== ul.children.length || L.some((n, i) => ul.children[i] !== n)) ul.replaceChildren(...L);
    if (nar){ const at = li.get(D.who); if (D.open && at.isConnected){ if (migi.parentNode !== at) at.append(migi); migi.hidden = false; } else migi.hidden = true; }
    const no = $('.nasi'); no.hidden = !!L.length; if (!L.length) no.querySelector('output').textContent = `「${D.q}」に合う人はいません。名前・ふりがな・町で、さがせます。`;
    $('h3 output').textContent = KYAKU.filter(denwa).length;
  }
  /* 月の鍵盤：白い鍵盤1つが1か月。調律した月は緑、約束の月は金色 */
  const kw = nar ? 0 : 1;
  function kenban(c, k = 1){   // k = 約束の鍵盤が押される割合
    const W = $('.ken').clientWidth || 480, u = W / KN, H = nar ? 62 : 74, h = nar ? 34 : 44, done = new Set(logs(c).filter((l) => /調律/.test(l[2]) && l[1] === '訪問').map((l) => tuki(l[0]))), y = yaku(c) ? tuki(yaku(c)) : 0, me = tuki(c.mae) + c.goto;
    $('.ken').innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path class="fe" d="M0 0H${W}V5H0Z"/>${Array.from({ length:KN }, (_, i) => { const t = K0 + i, cl = done.has(t) ? 'tyo' : t === y ? 'yak' : t === me && !y ? 'me' : 'si', d = t === y ? 5 * k : 0; return `<rect class="${cl}" x="${(i * u + .5).toFixed(1)}" y="5" width="${(u - 1).toFixed(1)}" height="${h + d}" rx="1.500"/>`; }).join('')}
      <path class="ya" d="M${((K_IMA - K0 + .5) * u - 4).toFixed(1)} ${h + 17}h8l-4 -7Z"/>${[2026, 2027].map((v) => `<text x="${((v * 12 - K0 + .5) * u).toFixed(1)}" y="${H - 3}" text-anchor="middle">${v}年</text>`).join('')}<text class="im" x="${((K_IMA - K0 + .5) * u + 7).toFixed(1)}" y="${H - 3}">今月</text></svg>`;
  }
  function paintOne(){
    const c = ima(); $('.kana').textContent = c.kana; $('.na').textContent = c.na; $('.mati').textContent = c.mati; $('.e').innerHTML = `<svg viewBox="0 0 200 156" aria-hidden="true">${PIANO[c.p]}</svg>`;
    $('.d0').textContent = `${c.p === 'g' ? 'グランド' : 'アップライト'}　${c.nen}年製　${c.toko}`; $('.d1').textContent = c.saki;
    $('.kado').textContent = `前の調律は${hidukeY(c.mae)}。目安は${c.goto}か月ごと。`; kenban(c);
    $('.kiroku').replaceChildren(...logs(c).map((l, i, A) => { const n = document.createElement('li'); n.dataset.k = 'r' + (A.length - i); if (l[3]){ n.className = 'new'; n.dataset.new = 1; } n.innerHTML = `<time datetime="${l[0]}">${hidukeY(l[0])}</time><b>${l[1]}</b><span>${esc(l[2])}</span>`; return n; }));
    const d = D.draft[c.id] || { t:'', d:'', s:'電話' }; ta.value = d.t; dt.value = d.d; $$('.syu input').forEach((r) => { r.checked = r.value === d.s; });
    const m = D.last && D.last.id === c.id; kekka.querySelector('output').textContent = m ? D.last.msg : 'これまでの記録'; kekka.querySelector('button').hidden = !m;
  }
  const quiet = () => { er.hidden = true; [ta, dt].forEach((n) => n.removeAttribute('aria-invalid')); }, bad = (t, n) => { er.textContent = t; er.hidden = false; n.setAttribute('aria-invalid', 'true'); n.focus({ preventScroll:true }); };
  /* 押した行が、画面の同じ高さに残るようにする（スマホでは、上で開いていた詳細が閉じるため） */
  const hold = (n, fn) => { const y = n.getBoundingClientRect().top; fn(); const d = n.getBoundingClientRect().top - y; if (nar && abs(d) > 1) window.scrollBy({ top:d, behavior:'instant' }); };
  S.on(ul, 'click', (ev) => { const b = ev.target.closest('.ichi > li > button'); if (!b) return; const id = b.parentNode.dataset.k; hold(b, () => { D.open = !nar || D.who !== id || !D.open; D.who = id; quiet(); D.last = null; paintList(true); if (D.open) paintOne(); }); if (D.open) S.say(`${ima().na}さん。${jotai(ima())}`); });
  S.on('.jun input', 'change', (ev) => { flip(S, nar ? '.none' : '.ichi li[data-k]', () => { D.j = +ev.target.value; paintList(); }, .35); S.say(`${ev.target.nextElementSibling.textContent}に並べました。`); });
  q.value = D.q; S.on(q, 'input', () => { D.q = q.value; paintList(); }); S.on('.nasi button', 'click', () => { D.q = q.value = ''; paintList(); q.focus({ preventScroll:true }); });
  S.on(f, 'input', () => { quiet(); const s = $$('.syu input').find((r) => r.checked).value; if (ta.value || dt.value) D.draft[D.who] = { t:ta.value, d:dt.value, s }; else delete D.draft[D.who]; });
  let stopK = () => {};
  function hozon(){
    const c = ima(), t = ta.value.trim(), d = dt.value, s = $$('.syu input').find((r) => r.checked).value; quiet();
    if (S.has('done')){
      if (!t) return bad('話したことを、ひとことでも書いてください。次に電話する時の手がかりになります。', ta);
      if (d && d <= KYOU.map((v) => String(v).padStart(2, '0')).join('-')) return bad(`${hiduke(d)}は、もうすぎています。あすから後の日を入れてください。`, dt);
      if (d && new Date(d).getDay() === 0) return bad(`${hiduke(d)}は休みの日です。ほかの日を入れてください。`, dt);
    } else if (!t) return;
    const was = denwa(c), old = D.yaku[c.id];
    flip(S, nar ? '.kiroku li[data-k]' : '.ichi li[data-k], .kiroku li[data-k]', () => {
      D.add[c.id] = [['2027-05-11', s, t, 1], ...(D.add[c.id] || [])]; if (d) D.yaku[c.id] = d; delete D.draft[c.id];
      D.last = { id:c.id, old, msg:d ? `記録を足しました。${was ? '約束ができたので、「電話をする人」から外れます。' : ''}` : '記録を足しました。' }; paintList(nar); paintOne(); }, .4);
    if (d){ stopK(); stopK = S.tween(.4, (k) => kenban(c, k)); } S.say(D.last.msg);
  }
  S.on(f, 'submit', (ev) => { ev.preventDefault(); hozon(); });
  S.on('.kekka button', 'click', () => { const c = ima(), L = D.last; flip(S, nar ? '.kiroku li[data-k]' : '.ichi li[data-k], .kiroku li[data-k]', () => { const [r] = D.add[c.id].splice(0, 1); D.draft[c.id] = { t:r[2], d:yaku(c) !== (L.old ?? c.yaku) ? D.yaku[c.id] : '', s:r[1] }; if (L.old === undefined) delete D.yaku[c.id]; else D.yaku[c.id] = L.old; D.last = null; paintList(nar); paintOne(); }, .4); ta.focus({ preventScroll:true }); S.say('取り消しました。書いた文は、欄に残っています。'); });
  const zero = () => { if (S._flip) S._flip(); stopK(); Object.assign(D, { who:'k7', open:true, add:{}, yaku:{}, draft:{}, j:0, q:'', last:null }); q.value = ''; $$('.jun input')[0].checked = true; quiet(); paintList(); paintOne(); };
  const kaku = (t, d) => { ta.value = t; dt.value = d; f.dispatchEvent(new Event('input')); };
  S.play = () => { zero(); kaku('26日の午前にうかがう。', '2027-05-26'); hozon(); };
  S.jun = () => { zero(); const r = $$('.jun input')[1]; r.checked = true; r.dispatchEvent(new Event('change', { bubbles:true })); };
  S.kara = () => { zero(); hozon(); };
  S.yasumi = () => { zero(); kaku('日曜がよいとのこと。', '2027-05-16'); hozon(); };
  S.inai = () => { zero(); D.q = q.value = 'やまだ'; paintList(); };
  S.onStep(() => quiet());
  $$('.jun input')[D.j].checked = true; paintList(); paintOne();
}
/* 頼み方の文：kokyaku */
const K_NERAI = '[[ピアノの調律]]の間があいた人を見つけて電話をし、話したことと次の約束を、その場で残せる画面にします。';
const K1 = [
  ['画面の文字', '「[[杉の音 ピアノ調律所]]」「[[2027年5月11日（火）]]」「電話をする人 5人」「目安をすぎて、次の約束がない人です。」「店・人・町は架空です。月の目安は、この画面のために決めた値です。」'],
  ['お客さま（名前・町・作られた年・置き場所・何か月ごと・前の調律・訪ねる前に。「グランド」のほかはアップライト）', KYAKU.map((c) => `${c.na}　${c.mati}　${c.p === 'g' ? 'グランド' : ''}${c.nen}年・${c.toko}　${c.goto}　${c.mae.replace(/-0?/g, '/')}${c.yaku ? '（5月20日に約束）' : ''}　${c.saki}`)],
  ['記録', '新しい順。佐野 ひでは「2026年10月19日 電話 るす。伝言をのこした。」と調律2回'],
  ['計算', 'すぎた月＝前の調律からの月数−目安。0以上で、約束がない人が「電話をする人」'],
  ['並べかえ', '電話する順（すぎた月が多い人が上）、名前の順、約束が近い順'],
  ['書く欄', '「きょうの記録」電話・訪問・メール、「話したこと」「次の約束（決まった時だけ）」「記録を足す」'],
  ['スマホ', '選んだ行のすぐ下に、その人のページが開く。もう一度押すと閉じる'],
];
const K2 = [['書体', '名前と題は BIZ UDPMincho、ほかは BIZ UDPGothic'], ['大きさ', '選んだ人の名前38px（スマホ28px）、「5」52px（スマホ44px）、一覧の名前18px、本文14px、説明13px'], ['太さ700', '電話をする人の「目安を7か月すぎた」と、「記録を足す」だけ']];
const K3 = [['深い緑', '#17382d。上の帯、文字、「記録を足す」'], ['うすい緑', '#e9f0ec。選んだ行と、右のページ'], ['金色', '#8a6210。電話をする人の状態と、選んだ印の下線'], ['線', '#bccbc3 の1px。角は丸めない']];
const K4 = [['ピアノ', 'SVG。アップライトは正面、グランドは横から。金具だけ金色'], ['月の鍵盤', '白い鍵盤30個＝2025年3月から2027年8月。上に濃い緑の布。調律した月は #24513f、目安の月は金色の枠、約束の月は #b98a26、今月に▲'], ['一覧の帯', '1か月＝幅4pxの棒。目安に縦の線。すぎた分は高さ14px、ほかは9px']];
const K5 = [['記録', '0.4秒。「これまでの記録」の下のふちから出て、前の記録を下へ押す'], ['一覧の行', '同じ0.4秒で、新しい順番の所へ動く。並べかえは0.35秒'], ['約束の月', '鍵盤が5px下がり、金色になる']];
const K6 = [
  ['話したことが空', '「話したことを、ひとことでも書いてください。次に電話する時の手がかりになります。」'], ['日曜', '「5月16日（日）は休みの日です。ほかの日を入れてください。」'],
  ['すぎた日', '「5月10日（月）は、もうすぎています。あすから後の日を入れてください。」'], ['足した後', '「記録を足しました。約束ができたので、「電話をする人」から外れます。」「取り消す」。書いた文は欄にもどる'],
  ['書きかけ', '一覧に「書きかけ」と出す'], ['いない人', '「「やまだ」に合う人はいません。名前・ふりがな・町で、さがせます。」'],
];
IT.kokyaku = XS.item({
  cls:'mx-x-work-kokyaku', name:'顧客の一覧と詳細：間があいた人に電話をして、記録と次の約束を残す', en:'Customer Ledger',
  head:['顧客の一覧と詳細', '間があいた人をさがして電話をし、記録と次の約束を残す'],
  kata:['左に[[お客さま]]の一覧、右に選んだ1人のページを置く。選んだ行と右のページを、同じ地の色でつなぐ。', '一覧は、[[次に連絡する人]]が上。[[間があいた長さ]]を、行の中の短い帯と、目安の線で見せる。', '右は、[[会う前に知っておく事]]・これまでの流れ・書く欄・記録の順。書くと、すぐ下の記録に足される。', '記録を足すと、左の並びと[[連絡する人の数]]も、その場で変わる。'],
  tags:['顧客', '一覧と詳細', '並べかえ', 'さがす', 'やり取りの記録', '予定'],
  desc:'ピアノの調律師が、間があいたお客さまに電話をして、次の約束を決める画面です。左の一覧は、電話をする順。棒の数が、前の調律からの月数で、線をこえた金色が、目安をすぎた分です。右には、その人のピアノ、訪ねる前に知っておく事、これまでの記録。話したことと日にちを書いて足すと、記録がすぐ下に入り、左の一覧では「電話をする人」の下へ移ります。',
  html:kyHTML, build:kokyaku,
  steps:[
    { id:'frame', now:'左に12人の一覧、右に選んだ1人のページ。書く欄のすぐ下に、記録。', facts:K1,
      ask:K_NERAI + '左4割が12人の一覧、右6割が、選んだ1人のページです。左は、上から「電話をする人」の数、さがす欄、並べかえ、一覧。はじめは電話する順にし、いちばん上の人を選んでおきます。右は、名前とピアノ、訪ねる前に知っておく事、月の流れ、書く欄、記録の順です。まず骨組みだけを、線と14pxの文字で。絵は四角にし、計算と記録は動かします。',
      mine:'調律＝くり返し来てもらう用事（車検、歯の検診、庭の手入れ）。表の「何か月ごと」と「訪ねる前に」を、自分の用事に書きかえる。',
      uses:[['ui-components/overlay', '一覧を見ながら詳細や設定を見たい', '一覧を消さずに、横へ詳細を出しました。次の人へ、すぐ移れます。', '.migi'],
        ['ui-components/input', 'セグメンテッドコントロール', '並べかえは3つだけなので、開くメニューにせず、並べて見せました。', '.jun']] },
    { id:'type', now:'人の名前だけを、大きな明朝に。説明は、小さなゴシック。', facts:K2,
      ask:'数や記録より先に、[[人の名前]]が目に入る、手書きの帳面のように静かな画面にします。名前と題だけを、線の細い明朝にし、選んだ人の名前をいちばん大きくします。町・日付・説明は、小さくても読みやすいゴシックで、名前とはっきり差を付けてください。太い字は「目安を7か月すぎた」と「記録を足す」だけです。余白は広く取ります。',
      mine:'大きな明朝＝主役の名前（人・家・作品）。数字を主役にしたい画面なら、逆にする。',
      uses:[['color-typography/jpfont', 'BIZ UDPMincho', '小さくしても、かすれにくい明朝です。一覧の18pxの名前にも使えます。', '.na'],
        ['color-typography/typo', 'セリフ／サンセリフ', '名前は明朝、ほかはゴシック。字の種類だけで、主役と説明が分かれます。', '.kao']] },
    { id:'color', now:'選んだ行と右のページが、同じ緑でつながった。金色は、電話をする人だけ。', facts:K3,
      ask:'[[古いピアノ]]の、深い緑と金具の金色だけでまとめます。地は白です。選んだ行と右のページを、同じうすい緑でぬり、間に線を引かず、左から右へ1枚の紙が続いて見えるようにします。金色は、「電話をする人」の状態の字と、選んだ印の下線だけに使います。約束がある人と、まだ先の人には使いません。',
      mine:'深い色＝その仕事の道具の色。明るい金色＝いま手を動かす相手だけ。',
      uses:[['color-typography/theory', 'モノクロマティック（単色）', '緑の濃さを変えた3色に、金色を1つだけ足しました。', '.migi']] },
    { id:'art', now:'月数が、鍵盤の数で見える。線をこえた金色が、すぎた分。', facts:K4,
      ask:'あと何か月、何か月すぎた、を計算しなくても、見て分かるようにします。右の帯は、[[ピアノの白い鍵盤]]に見立て、鍵盤1つを1か月にします。調律した月・目安の月・約束の月を、色で分けてください。一覧の各行にも、前の調律からの月数だけ細い棒を並べ、目安の所に縦の線を引きます。線をこえた分だけ、背を高くします。名前の横には、その人の[[ピアノ]]の形を描きます。',
      mine:'鍵盤＝1か月が1つに見える、その仕事の物（畑の畝、カレンダーのます）。縦の線＝目安は、必ず残す。',
      uses:[['dataviz/dashboard', '目標と実績（ゲージとバレット）', '棒が、目安の線をこえたかどうかだけを見せます。12人を、縦にくらべられます。', '.ichi li:first-child']] },
    { id:'move', now:'書いた記録が、ふちの下から出る。同時に、左の一覧で順番が変わる。', facts:K5, at:'.kiroku', show:(S) => S.play(),
      ask:'1回の記録で、右と左の2か所が変わったことに気づける動きにします。「記録を足す」を押すと、新しい記録が、[[記録]]の上のふちの下から出てきて、前の記録を1段ずつ下へ押します。同時に左の一覧では、その人の行が、ほかの行の間を通って新しい順番の所へ動きます。約束の月の[[鍵盤]]は、押されたように少し下がります。3つとも同じ長さで、行き過ぎずに止めます。',
      mine:'動かすのは「足された物」と「順番が変わった物」だけ。例「請求書を足すと、下の合計の行が1段下がる」',
      tries:[['もう一度動かす', (S) => S.play()], ['名前の順に並べる', (S) => S.jun(), '.jun']],
      uses:[['motion-machines/ui', '輪転機で刷り出される速報一覧', '借りたのは、新しい1行が細いすき間から出て、前の行を下へ押す所です。', '.kiroku'],
        ['motion/enter', '並び替え（シャッフル）', '行を消して出し直さず、前の場所から新しい場所へ動かしました。', '.ichi']] },
    { id:'done', now:'空・休みの日・すぎた日を、欄の近くで知らせる。書きかけは消えない。', facts:K6, open:(S) => S.kara(),
      ask:'[[電話]]をしながら片手で使っても、書いたことを失わない画面にします。話したことが空なら、なぜ要るのかも言います。約束の日が、休みの日曜や、もうすぎた日なら、日にちを入れた文で知らせ、入れた物は消しません。別の人へ移っても、書きかけは残します。足した後は「取り消す」を出し、押したら、書いた文を欄へもどしてください。さがした人がいない時は、さがせる言葉を教えます。',
      mine:'日曜の決まりは、自分の休みに書きかえる。知らせの文には、必ず「入れた日」をそのまま入れる。',
      changes:[['休みの日', '.f2', '日にちを入れて言う', (S) => S.yasumi()], ['取り消す', '.kekka', '書いた文は、欄にもどる', (S) => S.play()], ['いない人', '.nasi', 'さがせる言葉を教える', (S) => S.inai()]],
      tries:[['空のまま足す', (S) => S.kara(), 'form']],
      uses:[['mobile-ui/input', '途中で消えないように', '別の人を見てもどっても、書きかけの文が残っています。', 'textarea'],
        ['mobile-ui/input', 'エラーは欄のすぐ下に', '書く欄の中で知らせるので、どこを直すかが、すぐ分かります。', 'form']] },
  ],
  fixes:[
    ['行を押すと別のページへ移り、もどるたびに、一覧が先頭からになる。', 'ページを移らないでください。左に一覧を残したまま、右の6割だけを、選んだ[[お客さま]]に替えます。選んだ行と右のページは、同じうすい緑の地でつなげます。スマホでは、選んだ行のすぐ下に開いてください。'],
    ['丸い顔写真と灰色のカードが並び、だれに連絡すればよいか分からない。', '顔写真とカードはやめて、1人を線でしきった1行にしてください。行には名前と町、前の[[調律]]からの月数だけ並べた細い棒、目安の線を置きます。目安を多くすぎた人から順に並べ、その人だけ金色の太い字にします。'],
  ],
  recipe:[['左と右', '13：17'], ['一覧の行', '高さ58px、名前18px、棒は1か月に幅4px'], ['月の鍵盤', '30か月。約束の月は5px下がる'], ['動き', '0.4秒。行き過ぎない'], ['色', '緑 #17382d、うすい緑 #e9f0ec、金 #8a6210'], ['書体', 'BIZ UDPMincho と BIZ UDPGothic']],
  reduce:'記録と一覧の行は動かず、新しい並びにすぐ替わります。約束の月は、下がった鍵盤の形で出ます。',
  prompt:`${K_NERAI}[[1人でやっているピアノの調律師（架空）]]の、お客さまの一覧と詳細の画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：左4割が12人の一覧、右6割が選んだ1人のページ。選んだ行と右のページを、同じうすい緑の地でつなぐ。右は、名前とピアノ・訪ねる前に・月の流れ・書く欄・記録の順。
・見せ方：一覧は電話する順。前の調律からの月数だけ細い棒を並べ、目安の線をこえた分を金色で高くする。右の帯は、白い鍵盤1つが1か月。
・動き：足した記録が、ふちの下から出て、前の記録を下へ押す。同時に、一覧の行が新しい順番へ動く。
・終わり方：約束が決まると「電話をする人」の数がへる。足した後は「取り消す」。書きかけは消さない。
・入れない物：丸い顔写真、影で浮くカード、別のページへの移動。
【中身】
${XS.list(K1)}
【文字】
${XS.list(K2)}
【色】
${XS.list(K3)}
【絵】SVG で描く
${XS.list(K4)}
【動き】
${XS.list(K5)}
【状態】
${XS.list(K6)}`,
  code:`<!-- このまま .html として保存すると動く。左で選び、右で約束を足すと、左の順番が変わる -->
<style>
body{ margin:0; font:14px/1.6 "BIZ UDPGothic", sans-serif; color:#17382d; }
.naka{ display:grid; grid-template-columns:13fr 17fr; max-width:900px; }
#ichi{ margin:0; padding:0; list-style:none; } #ichi li{ border-bottom:1px solid #bccbc3; background:#fff; }
#ichi li.on, #migi{ background:#e9f0ec; } #ichi li.on{ position:relative; z-index:1; }   /* 選んだ行と右を、同じ地の色でつなぐ */
#ichi button{ width:100%; padding:10px 16px; border:0; background:none; color:inherit; font:inherit; text-align:left; cursor:pointer; }
#ichi b, h2{ font:400 18px "BIZ UDPMincho", serif; } h2{ font-size:34px; margin:0; }
.den span{ color:#8a6210; font-weight:700; } #migi{ padding:20px; }
#kiroku{ margin:16px 0 0; padding:0; list-style:none; overflow:clip; } #kiroku li{ padding:8px 0; border-top:1px solid #bccbc3; }
input, #tasu{ min-height:44px; padding:0 10px; border:1px solid #6f877c; font:inherit; } #tasu{ background:#17382d; color:#fff; }
@media (max-width:599px){ .naka{ grid-template-columns:1fr; } }
</style>
<div class="naka"><ul id="ichi"></ul><section id="migi"><h2 id="na"></h2>
<p><label>話したこと<br><input id="hanasi"></label></p><p><label>次の約束<br><input id="hi" type="date"></label></p>
<button id="tasu">記録を足す</button> <span id="sirase" role="status"></span><ol id="kiroku"></ol></section></div>
<script>
// sugi = 目安をすぎた月（まだなら −）、yaku = 次の約束
const hito = [['佐野 ひで', 7], ['相沢 みのり', 3], ['飯塚 こう', 2], ['宇野 さち', -2]].map(([na, sugi]) => ({ na, sugi, yaku:'', log:['前の調律'] }));
let ima = hito[0];
hito.forEach((h) => { h.li = document.createElement('li'); h.li.innerHTML = '<button><b>' + h.na + '</b><br><span></span></button>'; h.li.onclick = () => { ima = h; kaku(); }; });
const denwa = (h) => h.sugi >= 0 && !h.yaku;   // 電話をする人か
function kaku(){
  hito.sort((a, b) => denwa(b) - denwa(a) || !!b.yaku - !!a.yaku || b.sugi - a.sugi);
  hito.forEach((h) => {
    h.li.className = (h === ima ? 'on ' : '') + (denwa(h) ? 'den' : '');
    h.li.querySelector('span').textContent = h.yaku ? h.yaku + ' に約束' : h.sugi >= 0 ? '目安を' + h.sugi + 'か月すぎた' : '目安まで' + -h.sugi + 'か月';
    ichi.append(h.li);
  });
  na.textContent = ima.na; kiroku.innerHTML = '';
  ima.log.forEach((t) => { const li = document.createElement('li'); li.textContent = t; kiroku.append(li); });
}
const ugokasu = !matchMedia('(prefers-reduced-motion:reduce)').matches;
const suberu = (el, y) => { if (ugokasu && y) el.animate([{ transform:'translateY(' + y + 'px)' }, { transform:'none' }], { duration:400, easing:'cubic-bezier(.2,.7,.2,1)' }); };
tasu.onclick = () => {
  if (!hanasi.value.trim()){ sirase.textContent = '話したことを、ひとことでも書いてください。'; hanasi.focus(); return; }
  const mae = new Map(hito.map((h) => [h, h.li.getBoundingClientRect().top]));   // 並べかえる前の場所
  ima.log.unshift(hanasi.value); if (hi.value) ima.yaku = hi.value; kaku();
  hito.forEach((h) => suberu(h.li, mae.get(h) - h.li.getBoundingClientRect().top));
  [...kiroku.children].forEach((li) => suberu(li, -kiroku.firstChild.offsetHeight));   // 新しい記録が、前の記録を下へ押す
  hanasi.value = hi.value = ''; sirase.textContent = '記録を足しました。';
};
kaku();
<\/script>`,
});
/*@end k2*/

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'work', label:'仕事の画面', icon:'▤',
  intro:'どの会社でも作る、<b>仕事の画面</b>です（店・人・数字はすべて架空）。',
  sections:[{ title:'', items:pick('juchu', 'kokyaku', 'shinko', 'toiawase', 'settei') }] }));
})();
