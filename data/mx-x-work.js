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
// 並びが変わる時：前の場所を覚えておき、変えた後に、前の場所から今の場所へ動かす。q = 動く物（data-k が名札）
function flip(S, q, change, sec = .28){
  const was = new Map(S.$$(q).map((e) => [e.dataset.k, e.getBoundingClientRect()])); if (S._flip) S._flip(); change();
  const L = S.$$(q).map((e) => { const a = was.get(e.dataset.k), b = e.getBoundingClientRect(); return { e, a, x:a ? a.left - b.left : 0, y:a ? a.top - b.top : 0 }; }).filter((o) => !o.a || abs(o.x) + abs(o.y) > 1);
  S._flip = S.tween(sec, (k) => L.forEach(({ e, a, x, y }) => { if (a) e.style.transform = k < 1 ? `translate(${x * (1 - k)}px,${y * (1 - k)}px)` : ''; else e.style.opacity = k < 1 ? k : ''; }));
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
      changes:[['選び忘れ', '.dasu', '何を押せばよいかを言う', (S) => S.check()], ['番地のまちがい', '.hen', '行のすぐ下で直す', (S) => S.banti()], ['元にもどす', '.dasu', '発送済みにした後だけ出る', (S) => S.play()], ['合う注文が無い', '.nasi', 'さがした言葉を入れて伝える', (S) => S.kara()]],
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

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'work', label:'仕事の画面', icon:'▤',
  intro:'どの会社でも作る、<b>仕事の画面</b>です（店・人・数字はすべて架空）。',
  sections:[{ title:'', items:pick('juchu', 'kokyaku', 'shinko', 'toiawase', 'settei') }] }));
})();
