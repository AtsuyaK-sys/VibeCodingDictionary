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
function flip(S, q, change, sec = .28, e0){
  const was = new Map(S.$$(q).map((e) => [e.dataset.k, e.getBoundingClientRect()])); if (S._flip) S._flip(); change();
  const L = S.$$(q).map((e) => { const a = was.get(e.dataset.k), b = e.getBoundingClientRect(); return { e, a, x:a ? a.left - b.left : 0, y:a ? a.top - b.top : e.dataset.new ? -b.height : 0 }; }).filter((o) => !o.a || abs(o.x) + abs(o.y) > 1);
  S._flip = S.tween(sec, (k) => L.forEach(({ e, a, x, y }) => { if (a || y) e.style.transform = k < 1 ? `translate(${x * (1 - k)}px,${y * (1 - k)}px)` : ''; else e.style.opacity = k < 1 ? k : ''; }), e0);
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
    <div class="z z0"><button type="button" class="okiba" data-f="ng"><span>出せない</span><b><output></output></b><span>件</span></button></div>
    <div class="z z1"><button type="button" class="okiba" data-f="ok"><span>出せる</span><b><output></output></b><span>件</span></button></div>
    <div class="z z2"><button type="button" class="okiba" data-f="sent"><span>発送済み</span><b><output></output></b><span>件</span></button></div>
    <div class="e" data-pic="荷物の箱"></div>
    <div class="a a0">${Object.entries(WAKE).map(([k, t]) => `<button type="button" class="wake" data-w="${k}">${t} <output></output></button>`).join('')}</div>
    <div class="a a1"><button type="button" class="zen">出せる注文を、全部選ぶ</button></div>
    <p class="a a2">集荷は16:00。あと1時間50分</p>
  </section>
  <div class="sagasu"><p class="ken"><output></output></p><button type="button" class="kai" hidden>14件にもどす</button><label for="ID-q">さがす</label><input id="ID-q" type="search" autocomplete="off"></div>
  <table class="hyo" role="table" data-box><caption class="sr-only">今日の受注の一覧</caption><thead role="rowgroup"><tr role="row"><td role="cell" class="c0"></td>${['番号', '受けた時刻', 'お客さま', '町', '品と数', '合計', '届ける日', '今の状態'].map((t, i) => `<th role="columnheader" scope="col" class="c${i + 1}">${t}</th>`).join('')}</tr></thead><tbody role="rowgroup"></tbody></table>
  <p class="nasi" hidden><output></output><button type="button">さがす言葉を消す</button></p>
  <div class="dasu" data-box><p class="err" role="alert" hidden></p><p class="sen"><output></output></p><i class="mi" aria-hidden="true" hidden></i><button type="button" class="yame" hidden><output></output></button><button type="button" class="go"><output>発送済みにする</output></button></div>
  <footer><p>店・人・町は架空です。送料は900円、品物が8,000円以上で0円。</p></footer></div>`;

function juchu(S){
  font('IBM+Plex+Sans+JP:wght@400;500;600;700');
  const { $, $$, nar, data } = S, D = data; if (!D.sent){ D.sent = [...ZUMI]; D.sel = []; D.nao = {}; D.f = ''; D.w = ''; D.q = ''; D.msg = null; D.edit = 0; }
  const body = $('.hyo tbody'), er = $('.err'), go = $('.go'), yame = $('.yame'), q = $('.sagasu input'), e = $('.e'), mi = $('.mi');
  /* 在庫は、受けた順に取り置く。足りなければ、その注文が「在庫不足」になる */
  const calc = () => { const z = { ...ZAIKO }; if (D.nao[2180]) z.kin += 2; const R = {};
    UKE.forEach((o) => { let lack = null; Object.entries(o.hin).forEach(([k, n]) => { if (z[k] < n) lack = [k, n - z[k]]; }); if (!lack) Object.entries(o.hin).forEach(([k, n]) => { z[k] -= n; });
      const w = D.sent.includes(o.no) ? '' : o.wake && !D.nao[o.no] ? o.wake : lack ? 'zai' : ''; R[o.no] = { st:D.sent.includes(o.no) ? 'sent' : w ? 'ng' : 'ok', w, lack }; }); return R; };
  let R = calc();
  const of = (st) => UKE.filter((o) => R[o.no].st === st), hit = (o) => { const k = half(D.q).trim(); return !k || half([o.no, o.na, o.na.replace(' ', ''), o.mati, ...Object.keys(o.hin).map((h) => SINA[h][0])].join(' ')).includes(k); };
  const shown = () => UKE.filter((o) => (!D.f || R[o.no].st === D.f) && (!D.w || R[o.no].w === D.w) && hit(o));
  /* 表の行。状態の欄に、理由と、それを直すボタンを並べる */
  const naosu = { nyu:() => '入金を確かめた', ban:() => '番地を入れる', zai:(r) => `予備を${r.lack[1]}枚 使う` };
  const jotai = (o) => { const r = R[o.no]; return r.st === 'sent' ? '<span class="jt"><output aria-live="off">発送済み</output></span>' : r.st === 'ok' ? '<span class="jt"><output aria-live="off">出せる</output></span>' : `<span class="jt"><output aria-live="off">${r.w === 'zai' ? SINA[r.lack[0]][0] + 'が不足' : WAKE[r.w]}</output></span><button type="button" class="nao" value="${o.no}">${naosu[r.w](r)}</button>`; };
  const rows = UKE.map((o) => { const tr = document.createElement('tr'); tr.dataset.k = o.no; tr.setAttribute('role', 'row');
    tr.innerHTML = `<td role="cell" class="c0"><label><input type="checkbox" value="${o.no}" aria-label="${o.no}番 ${o.na}さんを選ぶ"><i></i></label></td><th role="rowheader" scope="row" class="c1">${o.no}</th><td role="cell" class="c2">${o.at}</td><td role="cell" class="c3">${o.na}</td><td role="cell" class="c4">${o.mati}</td><td role="cell" class="c5">${hinHTML(o.hin)}</td><td role="cell" class="c6">${comma(o.yen)}円</td><td role="cell" class="c7">${o.hi}日（${wd(2027, 2, o.hi)}）</td><td role="cell" class="c8"></td>`; return tr; });
  const hen = document.createElement('tr'); hen.className = 'hen'; hen.setAttribute('role', 'row');   // 番地を入れる欄。その注文の行のすぐ下に出る
  hen.innerHTML = `<td role="cell" colspan="9"><form novalidate><label for="ID-b">江本 はるさんの番地</label><input id="ID-b" type="text" autocomplete="off" aria-describedby="ID-be"><button type="submit">この番地で出す</button><button type="button" class="yameru">やめる</button><p class="err" id="ID-be" role="alert" hidden></p></form></td>`;
  function paint(){
    R = calc(); D.sel = D.sel.filter((n) => R[n].st === 'ok'); const L = shown(), n = D.sel.length;
    ['ng', 'ok', 'sent'].forEach((k, i) => { const b = $$('.okiba')[i]; b.querySelector('output').textContent = of(k).length; b.setAttribute('aria-pressed', String(D.f === k && !D.w)); });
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
    yame.hidden = !m && !n; yame.firstChild.textContent = m ? '元にもどす' : '選ぶのをやめる'; $('.dasu').classList.toggle('sumi', !!m); go.hidden = !!m && !n; mi.hidden = !(m && m.mi && S.has('art')); if (!mi.hidden && mi.m !== m){ mi.m = m; tisaku(m.no.length); }
    S.root.classList.toggle('eranda', !!n);
  }
  /* 上の帯が画面の外にある時は、下の帯の「元にもどす」の横で、同じ動きを小さく見せる */
  let stopM = () => {}; const mieru = () => { const b = $('.e').getBoundingClientRect(); return b.top >= parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top') || 0) - 8 && b.bottom <= innerHeight; };
  function tisaku(n){
    stopM(); const w = mi.clientWidth, T = w - 78, xy = (i, x) => [x + (i % 6) * 10, 24 - floor(i / 6) * 9], sec = .5, gap = min(.06, .4 / n), all = sec + gap * (n - 1);
    mi.innerHTML = `<svg viewBox="0 0 ${w} 40" width="${w}" height="40"><path class="mi1" d="M0 33H${T - 6}M${T} 8H${w - 15}V32H${T}ZM${w - 12} 32V15h7l5 8v9Z"/>${[T + 14, w - 8].map((x) => `<circle class="mi2" cx="${x}" cy="33" r="4"/>`).join('')}${Array.from({ length:n }, () => '<g><rect width="8.500" height="7"/><path d="M4.250 0v3.500"/></g>').join('')}</svg>`;
    const g = [...mi.querySelectorAll('g')]; stopM = S.tween(all, (k) => g.forEach((b, i) => { const t = clamp((k * all - (n - 1 - i) * gap) / sec), [ax, ay] = xy(i, 0), [bx, by] = xy(i, T + 2); b.setAttribute('transform', `translate(${lerp(ax, bx, ease.inOutCubic(t)).toFixed(1)} ${lerp(ay, by, clamp((t - .55) / .45)).toFixed(1)})`); }), (k) => k);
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
  const quiet = () => { $('.wa').classList.remove('tomeru'); $$('.err').forEach((n) => { n.hidden = true; }); $$('[aria-invalid]').forEach((n) => n.removeAttribute('aria-invalid')); };
  const redo = (fn, sec) => { quiet(); flip(S, '.hyo tbody tr[data-k]', () => { fn(); paint(); }, sec); okuru(); };
  const bad = (n, t, inp) => { n.textContent = t; n.hidden = false; if (inp){ inp.setAttribute('aria-invalid', 'true'); inp.focus({ preventScroll:true }); } };
  const pick = (f, w = '') => redo(() => { const same = D.f === f && D.w === w; D.f = same ? '' : f; D.w = same ? '' : w; D.edit = 0; });
  S.on('.okiba', 'click', (ev) => { pick(ev.currentTarget.dataset.f); S.say($('.ken output').textContent); });
  S.on('.wake', 'click', (ev) => { pick('ng', ev.currentTarget.dataset.w); S.say($('.ken output').textContent); });
  S.on('.kai', 'click', () => { redo(() => { D.f = D.w = D.q = ''; q.value = ''; }); $('.okiba').focus({ preventScroll:true }); });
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
    const far = !mieru(); redo(() => { D.msg = { no:[...D.sel], mi:far }; D.sent = [...D.sent, ...D.sel]; D.sel = []; }); S.say(`${D.msg.no.length}件を発送済みにしました。`); yame.focus({ preventScroll:true }); });
  S.on(yame, 'click', () => { redo(() => { if (D.msg){ D.sent = D.sent.filter((n) => !D.msg.no.includes(n)); D.sel = D.msg.no; D.msg = null; } else D.sel = []; }); if (yame.hidden) $('.zen').focus({ preventScroll:true }); });
  const zero = () => { stopH(); if (S._flip) S._flip(); D.sent = [...ZUMI]; D.sel = []; D.nao = {}; D.f = D.w = D.q = ''; D.msg = null; D.edit = 0; q.value = ''; quiet(); paint(); rest(); };
  S.play = () => { zero(); D.sel = of('ok').map((o) => o.no); paint(); go.click(); go.blur(); };
  S.modosu = () => { S.play(); $('.wa').classList.add('tomeru'); };   // 帯を指して見せる時は、画面に付けずに、もとの場所へ置く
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
  ['表の列', '□、番号、受けた時刻、お客さま、町、品と数、合計、届ける日（曜日つき）、今の状態。上に「全部の注文 14件」と、さがす欄。しぼり込むと「14件にもどす」'],
  ['出せない理由と、直すボタン', '入金待ち「入金を確かめた」、番地がない「番地を入れる」、在庫不足「予備を2枚 使う」'],
  ['下の帯', '選ぶと「7件を選んでいます　箱 7個　合計 30,270円」「選ぶのをやめる」。画面の下に付いてくる'],
  ['スマホ', '1件を段に組みかえる。見出しの行は読み上げだけに残し、届ける日に「着」を付ける'],
];
const J2 = [['書体', 'IBM Plex Sans JP。表は13px、行の高さ40px'], ['3つの数', '56px（スマホ40px）。「出せる」だけ太さ700、ほかは500'], ['太さ600', 'お客さま、合計、今の状態、ボタン'], ['下の帯', '件数18px、「発送済みにする」16px、太さ700']];
const J3 = [['紺', '#12304f。文字と、次に押すボタン1つ'], ['水色', '#e3edf3。上の帯の地。選んだ行は #d3e4ee'], ['朱', '#bf3015。出せない数・理由・知らせだけ'], ['線', '行の下に #c5d3dc の1px。発送済みの行の字は #5a6f83']];
const J4 = [['箱', '30×23px（スマホは幅13pxまで）。上のまん中に白いテープ。3px空けて並べ、あふれたら上へ'], ['箱の色', '出せない＝白い地に朱の線、出せる＝#8fb4c9、選んだ箱と発送済み＝紺'], ['トラック', '横から見た形で、前は右。荷台は白く、箱が全部見える'], ['品のしるし', '20px。あじは開いた形、さばは細い魚、いか、きんめは大きな目、しらすは3本の線']];
const J5 = [['箱', '1個0.5秒。右から0.06秒ずつあけ、合計0.4秒まで'], ['道すじ', '床の線の上を横へ進み、終わり近くで積む高さへ'], ['表の行', '残る行は、0.28秒で新しい場所へ動く'], ['上の帯が見えない時', '下の帯に小さな箱とトラックを出し、同じ動きを見せる']];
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
      ask:'数字を読む前に、[[箱]]の山で、残りの多さが分かるようにします。注文1件を段ボール箱1つで描き、置き場ごとに、床の線の上へ並べます。「発送済み」の箱は、荷台の中が見えるトラックに積みます。箱は、注文の数だけ描いてください。表の品の名前の前には、[[魚]]の形のしるしを付けます。',
      mine:'箱＝1件が1つに見える物（封筒、荷札、伝票）。トラック＝仕事が終わった先。',
      uses:[['dataviz/choose', '数字（KPIタイル）', '数の下に、同じ数だけの箱を置きました。多いか少ないかが、読まなくても分かります。', '.e']] },
    { id:'move', now:'発送済みにした箱が、1つずつ線の上をすべって、トラックに積まれる。', facts:J5, at:'.e', show:(S) => S.play(),
      ask:'[[発送済み]]にした注文が、どこへ行ったかを目で追えるようにします。「発送済みにする」を押すと、選んだ箱だけが、右から1つずつ間をあけて床の線の上をすべり、トラックの荷台へ下から積まれます。理由を片づけた注文は、「出せる」の置き場へ同じように移ります。動くのは、場所が変わった箱だけです。数はすぐ替え、動きは1秒以内に。',
      mine:'動く物＝場所が変わった物だけ。例「担当が決まった依頼の封筒だけが、その人の棚へ移る」',
      tries:[['もう一度動かす', (S) => S.play()], ['入金を確かめる', (S) => S.one()]],
      uses:[['motion-machines/factory', 'コンベヤの合流と間隔の調整', '借りたのは、ぶつからないように間をあけて送る所です。7個の箱が、重ならずに1つずつ荷台へ入ります。', '.e'],
        ['motion/timing', 'ずらしの合計に上限を付ける', '箱が10個でも、ずらす時間は合わせて0.4秒まで。数が多い日も、待たせません。', '.e']] },
    { id:'done', now:'選び忘れ・番地のまちがい・合う注文が無い時・元にもどす、を足した。', facts:J6, open:(S) => S.check(),
      ask:'まちがえても、すぐに直せる画面にします。選ばずに「発送済みにする」を押したら、どこを押せばよいかを、その上に出します。押した後は、確かめの窓を出さず、同じ帯を結果の文に替えて「元にもどす」を付けます。「番地を入れる」は、その行のすぐ下に欄を開き、まちがいは欄の下で知らせます。さがした言葉に合う[[注文]]が無い時は、その言葉を入れて伝えてください。',
      mine:'確かめの窓の代わりに「元にもどす」。もどせない仕事（支払いなど）だけ、押す前に聞く。',
      changes:[['番地のまちがい', '.hen', '行のすぐ下で直す', (S) => S.banti()], ['元にもどす', '.yame', '7件を、まとめてもどせる', (S) => S.modosu()], ['合う注文が無い', '.nasi', 'さがした言葉を入れて伝える', (S) => S.kara()]],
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

/* ---------- 顧客の一覧と詳細 ---------- ピアノの調律師の帳面。左は12人の一覧、右は選んだ人の1ページ。前の調律からの月数を、白い鍵盤の数で見せる。約束が決まると、その人は「電話をする人」の下へ移る */
const KYOU = [2027, 5, 11], KYO = '2027-05-11', K_IMA = 2027 * 12 + 4;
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
const HIBI = Array.from({ length:14 }, (_, i) => { const d = 12 + i; return { v:'2027-05-' + d, d, w:wd(2027, 5, d) }; });   // 日の鍵盤：あすから14日
const K0 = 2025 * 12 + 2, KN = 30;   // 鍵盤の帯：2025年3月から30か月（今月は27番目）
const PIANO = {
  u:'<path class="k1" d="M14 30h172v8H14Z"/><path class="k2" d="M20 38h160v54H20Z"/><path class="k3" d="M62 48h76v24H62Z"/><path class="k1" d="M8 92h184v10H8Z"/><path class="k4" d="M22 92h156v6H22Z"/><path class="k5" d="M30 92v6M38 92v6M46 92v6M54 92v6M62 92v6M70 92v6M78 92v6M86 92v6M94 92v6M102 92v6M110 92v6M118 92v6M126 92v6M134 92v6M142 92v6M150 92v6M158 92v6M166 92v6M174 92v6"/><path class="k2" d="M20 102h160v44H20Z"/><path class="k1" d="M12 102h12v48H12ZM176 102h12v48h-12Z"/><path class="k6" d="M86 141h8M97 141h8M108 141h8"/>',
  g:'<path class="k1" d="M22 88 176 16l4 5L34 90Z"/><path class="k6" d="M118 86 132 40"/><path class="k2" d="M12 88h176c3 10-2 20-14 21H12Z"/><path class="k4" d="M8 92h30v6H8Z"/><path class="k5" d="M14 92v6M20 92v6M26 92v6M32 92v6"/><path class="k1" d="M8 98h32v12H8ZM30 110h10l-3 40h-5ZM150 109h10l-3 41h-5ZM74 109h8v32h-8Z"/><path class="k6" d="M70 141h16v5M78 141v5"/>' };
const kyHTML = `<div class="wa">
  <header class="ue" data-box><p class="mise">杉の音 ピアノ調律所</p><p class="ima">2027年5月11日（${wd(...KYOU)}）</p></header>
  <div class="naka">
    <section class="hida" aria-label="お客さまの一覧" data-box>
      <h3><span>電話をする人</span> <b><output></output></b><span>人</span></h3><p class="setu">目安の月になって、次の約束がない人です。</p>
      <p class="sagasu"><label for="ID-q">さがす</label><input id="ID-q" type="search" autocomplete="off"></p>
      <fieldset class="jun"><legend>並べかえ</legend><div>${['電話する順', '名前の順', '約束が近い順'].map((t, i) => `<label><input type="radio" name="ID-j" value="${i}"><span>${t}</span></label>`).join('')}</div></fieldset>
      <ul class="ichi"></ul><p class="nasi" hidden><output></output><button type="button">さがす言葉を消す</button></p>
    </section>
    <section class="migi" aria-label="選んだお客さま" data-box>
      <div class="kao"><div><p class="kana"></p><h5 class="na"></h5><p class="mati"></p></div><div class="e" data-pic="ピアノ"></div></div>
      <dl class="koto"><div><dt>ピアノ</dt><dd class="d0"></dd></div><div><dt>訪ねる前に</dt><dd class="d1"></dd></div></dl>
      <div class="obi"><p class="kado"></p><div class="ken" data-pic="月の鍵盤"></div></div>
      <form novalidate><fieldset class="syu"><legend>きょうの記録</legend><div>${['電話', '訪問', 'メール'].map((t, i) => `<label><input type="radio" name="ID-s" value="${t}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</div></fieldset>
        <p class="tyo" hidden><label><input type="checkbox" checked><i></i><span>調律した</span></label></p>
        <p class="f f1"><label for="ID-t"><output>話したこと</output></label><textarea id="ID-t" rows="2" aria-describedby="ID-e1"></textarea></p>
        <div class="hib"><p id="ID-k">次の約束（決まった時だけ）</p><div class="hk" role="group" aria-labelledby="ID-k">${HIBI.map((h, i) => { const b = (x, c, a) => `<button type="button" class="${c}" value="${x.v}" ${a} aria-label="5月${x.d}日（${x.w}）${c === 'kuro' ? '休み' : ''}"><b>${x.d}</b><small>${x.w}</small></button>`; return h.w === '日' ? '' : `<span class="ky">${i && HIBI[i - 1].w === '日' ? b(HIBI[i - 1], 'kuro', 'aria-disabled="true"') : ''}${b(h, 'siro', 'aria-pressed="false"')}</span>`; }).join('')}</div><p class="tyu">黒は休みの日。点は、もう約束がある日。</p></div>
        <p class="f f2"><label for="ID-d">もっと先の日</label><input id="ID-d" type="date" min="2027-05-12" aria-describedby="ID-e1"></p>
        <button type="submit" class="go">記録を足す</button><p class="err" id="ID-e1" role="alert" hidden></p></form>
      <div class="kekka"><p><output></output></p><button type="button" hidden><output>取り消す</output></button></div>
      <ol class="kiroku"></ol>
    </section>
  </div>
  <footer><p>店・人・町は架空です。月の目安は、この画面のために決めた値です。</p></footer></div>`;

function kokyaku(S){
  font('BIZ+UDPMincho:wght@400;700'); font('BIZ+UDPGothic:wght@400;700');
  const { $, $$, nar, data } = S, D = data; if (!D.who){ D.who = 'k7'; D.open = true; D.add = {}; D.yaku = {}; D.mae = {}; D.draft = {}; D.j = 0; D.q = ''; D.last = null; }
  ids(S);
  const ul = $('.ichi'), migi = $('.migi'), q = $('.sagasu input'), f = $('form'), ta = $('textarea'), dt = $('input[type=date]'), er = $('.err'), kekka = $('.kekka');
  const yaku = (c) => D.yaku[c.id] ?? c.yaku, mae = (c) => D.mae[c.id] || c.mae, logs = (c) => [...(D.add[c.id] || []), ...c.kiroku], ima = () => KYAKU.find((c) => c.id === D.who);
  /* 前の調律から何か月たったか。目安（6・12・24か月）との差が、電話をするかどうかを決める */
  const nan = (c) => { const [y, m, d] = ymd(mae(c)); return (KYOU[0] - y) * 12 + KYOU[1] - m - (KYOU[2] < d ? 1 : 0); }, sugi = (c) => nan(c) - c.goto, denwa = (c) => sugi(c) >= 0 && !yaku(c);
  const jotai = (c) => yaku(c) ? `${hiduke(yaku(c))}に約束` : sugi(c) > 0 ? `目安を${sugi(c)}か月すぎた` : sugi(c) === 0 ? '今月が目安' : `目安まで${-sugi(c)}か月`;
  const JUN = [(a, b) => (denwa(b) - denwa(a)) || (!!yaku(b) - !!yaku(a)) || sugi(b) - sugi(a), (a, b) => a.kana.localeCompare(b.kana, 'ja'), (a, b) => (yaku(a) || '9').localeCompare(yaku(b) || '9') || sugi(b) - sugi(a)];
  const hit = (c) => { const k = half(D.q).replace(/\s/g, ''); return !k || half(c.na + c.kana + c.mati).replace(/\s/g, '').includes(k); };
  let order = [];
  const li = new Map(KYAKU.map((c) => { const n = document.createElement('li'); n.dataset.k = c.id; n.innerHTML = `<button type="button"><b class="na1"><output aria-live="off">${c.na}</output></b><span class="ma1"><output aria-live="off">${c.mati}</output></span><span class="tm1"><output aria-live="off"></output></span><span class="jt"><output class="kk" aria-live="off" hidden>書きかけ</output><output class="st" aria-live="off"></output></span><i class="ho" aria-hidden="true"></i></button>`; return [c.id, n]; }));
  /* 一覧の小さな鍵盤：1本が1か月。目安をすぎた分は、金色 */
  const ho = (c) => { const u = 5; li.get(c.id).querySelector('.ho').innerHTML = `<svg viewBox="0 0 126 14" width="126" height="14">${Array.from({ length:nan(c) }, (_, i) => `<rect class="${i >= c.goto ? 'su' : 'ok'}" x="${i * u}" width="4" height="${i >= c.goto ? 14 : 9}"/>`).join('')}<path class="me" d="M${c.goto * u - .5} 0V14"/></svg>`; }; KYAKU.forEach(ho);
  /* 調律すると、たまった棒が、左から順に鍵盤のように沈んで、0にもどる */
  let stopH = () => {}; const sizumu = (c) => { stopH(); const R = [...li.get(c.id).querySelectorAll('.ho rect')], n = R.length; stopH = S.tween(.6, (k) => { if (k >= 1) return ho(c); R.forEach((r, i) => r.setAttribute('transform', `translate(0 ${(15 * ease.inOutCubic(clamp(k * 2 - i / n))).toFixed(1)})`)); }, (k) => k); };
  function paintList(keep){
    const near = document.activeElement; if (!keep) order = [...KYAKU].sort(JUN[D.j]).filter(hit).map((c) => c.id);
    KYAKU.forEach((c) => { const n = li.get(c.id), on = c.id === D.who && D.open, b = n.querySelector('button'); n.className = (on ? 'on ' : '') + (denwa(c) ? 'den' : yaku(c) ? 'yak' : 'mada'); if (nar) b.setAttribute('aria-expanded', String(on)); else if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); n.querySelector('.kk').hidden = !D.draft[c.id] || on; n.querySelector('.st').textContent = jotai(c); n.querySelector('.tm1 output').textContent = nan(c) ? nan(c) + 'か月前' : 'きょう'; });
    const L = order.map((k) => li.get(k)); if (L.length !== ul.children.length || L.some((n, i) => ul.children[i] !== n)) ul.replaceChildren(...L);
    if (nar){ const at = li.get(D.who); if (D.open && at.isConnected){ if (migi.parentNode !== at) at.append(migi); migi.hidden = false; } else migi.hidden = true; }
    if (near && ul.contains(near) && document.activeElement !== near) near.focus({ preventScroll:true });
    const no = $('.nasi'); no.hidden = !!L.length; if (!L.length) no.querySelector('output').textContent = `「${D.q}」に合う人はいません。名前・ふりがな・町で、さがせます。`;
    $('h3 output').textContent = KYAKU.filter(denwa).length;
  }
  /* 日の鍵盤：白い鍵盤を押すと、その日が次の約束に入る。黒い鍵盤は休みの日曜。だれかの約束がある日には、点 */
  const kagi = () => $$('.siro').forEach((b) => { b.setAttribute('aria-pressed', String(b.value === dt.value)); b.classList.toggle('ten', KYAKU.some((c) => yaku(c) === b.value)); });
  const syu = () => $$('.syu input').find((r) => r.checked).value, kata = () => { const v = syu() === '訪問'; $('.tyo').hidden = !v; $('.f1 output').textContent = v ? 'したこと' : '話したこと'; kagi(); };
  /* 月の鍵盤：白い鍵盤1つが1か月。調律した月は緑、約束の月は金色 */
  const kw = nar ? 0 : 1;
  function kenban(c, k = 1){   // k = 約束の月・今日調律した月の鍵盤が、押される割合
    const W = $('.ken').clientWidth || 480, u = W / KN, H = nar ? 62 : 74, h = nar ? 34 : 44, done = new Set(logs(c).filter((l) => l[3] ? l[4] : /調律/.test(l[2]) && l[1] === '訪問').map((l) => tuki(l[0]))), y = yaku(c) ? tuki(yaku(c)) : 0, me = tuki(mae(c)) + c.goto;
    $('.ken').innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path class="fe" d="M0 0H${W}V5H0Z"/>${Array.from({ length:KN }, (_, i) => { const t = K0 + i, cl = done.has(t) ? 'tyo' : t === y ? 'yak' : t === me && !y ? 'me' : 'si', d = t === y || t === K_IMA && D.mae[c.id] ? 5 * k : 0; return `<rect class="${cl}" x="${(i * u + .5).toFixed(1)}" y="5" width="${(u - 1).toFixed(1)}" height="${h + d}" rx="1.500"/>`; }).join('')}
      <path class="ya" d="M${((K_IMA - K0 + .5) * u - 4).toFixed(1)} ${h + 17}h8l-4 -7Z"/>${[2026, 2027].map((v) => `<text x="${((v * 12 - K0 + .5) * u).toFixed(1)}" y="${H - 3}" text-anchor="middle">${v}年</text>`).join('')}<text class="im" x="${((K_IMA - K0 + .5) * u + 7).toFixed(1)}" y="${H - 3}">今月</text></svg>`;
  }
  function paintOne(){
    const c = ima(); $('.kana').textContent = c.kana; $('.na').textContent = c.na; $('.mati').textContent = c.mati; $('.e').innerHTML = `<svg viewBox="0 0 200 156" aria-hidden="true">${PIANO[c.p]}</svg>`;
    $('.d0').textContent = `${c.p === 'g' ? 'グランド' : 'アップライト'}　${c.nen}年製　${c.toko}`; $('.d1').textContent = c.saki;
    $('.kado').textContent = `前の調律は${hidukeY(mae(c))}。目安は${c.goto}か月ごと。`; kenban(c);
    $('.kiroku').replaceChildren(...logs(c).map((l, i, A) => { const n = document.createElement('li'); n.dataset.k = 'r' + (A.length - i); if (l[3]){ n.className = 'new'; n.dataset.new = 1; } const o = (x) => l[3] ? `<output aria-live="off">${x}</output>` : x; n.innerHTML = `<time datetime="${l[0]}">${o(hidukeY(l[0]))}</time><b>${o(l[1])}</b><span>${o(esc(l[2]))}</span>`; return n; }));
    const d = D.draft[c.id] || { t:'', d:'', s:'電話', y:true }; ta.value = d.t; dt.value = d.d; $$('.syu input').forEach((r) => { r.checked = r.value === d.s; }); $('.tyo input').checked = d.y; kata();
    const m = D.last && D.last.id === c.id; kekka.querySelector('output').textContent = m ? D.last.msg : 'これまでの記録'; kekka.querySelector('button').hidden = !m;
  }
  const quiet = () => { er.hidden = true; [ta, dt].forEach((n) => n.removeAttribute('aria-invalid')); }, bad = (t, n) => { er.textContent = t; er.hidden = false; n.setAttribute('aria-invalid', 'true'); n.focus({ preventScroll:true }); };
  /* 押した行が、画面の同じ高さに残るようにする（スマホでは、上で開いていた詳細が閉じるため） */
  const hold = (n, fn) => { const y = n.getBoundingClientRect().top; fn(); const d = n.getBoundingClientRect().top - y; if (nar && abs(d) > 1) window.scrollBy({ top:d, behavior:'instant' }); };
  S.on(ul, 'click', (ev) => { const b = ev.target.closest('.ichi > li > button'); if (!b) return; const id = b.parentNode.dataset.k; hold(b, () => { D.open = !nar || D.who !== id || !D.open; D.who = id; quiet(); D.last = null; paintList(true); if (D.open) paintOne(); }); if (D.open) S.say(`${ima().na}さん。${jotai(ima())}`); });
  S.on('.jun input', 'change', (ev) => { flip(S, nar ? '.none' : '.ichi li[data-k]', () => { D.j = +ev.target.value; paintList(); }, .35); S.say(`${ev.target.nextElementSibling.textContent}に並べました。`); });
  q.value = D.q; S.on(q, 'input', () => { D.q = q.value; paintList(); }); S.on('.nasi button', 'click', () => { D.q = q.value = ''; paintList(); q.focus({ preventScroll:true }); });
  S.on(f, 'input', () => { quiet(); kata(); if (ta.value || dt.value) D.draft[D.who] = { t:ta.value, d:dt.value, s:syu(), y:$('.tyo input').checked }; else delete D.draft[D.who]; });
  S.on('.hk', 'click', (ev) => { const b = ev.target.closest('button'); if (!b) return; if (b.className === 'kuro'){ quiet(); if (S.has('done')){ er.textContent = yasumi(b.value); er.hidden = false; } return; } dt.value = dt.value === b.value ? '' : b.value; f.dispatchEvent(new Event('input')); });
  let stopK = () => {}; const yasumi = (d) => `${hiduke(d)}は休みの日です。ほかの日を入れてください。`;
  /* 記録と一覧の行を、同じ0.4秒で動かす。スマホでは、開いているページの高さを変えずに、ほかの行だけを入れかえる */
  const ugoku = (fn) => flip(S, '.ichi li[data-k], .kiroku li[data-k]', () => hold(kekka, fn), .4);
  function hozon(){
    const c = ima(), t = ta.value.trim(), d = dt.value, s = syu(), v = s === '訪問', ty = v && $('.tyo input').checked; quiet();
    if (S.has('done')){
      if (!t) return bad(`${v ? 'した' : '話した'}ことを、ひとことでも書いてください。次に${v ? '訪ねる' : '電話する'}時の手がかりになります。`, ta);
      if (d && d <= KYO) return bad(`${hiduke(d)}は、${d === KYO ? 'きょうです' : 'もうすぎています'}。あすから後の日を入れてください。`, dt);
      if (d && new Date(d).getDay() === 0) return bad(yasumi(d), dt);
    } else if (!t) return;
    const was = denwa(c), at = order.indexOf(c.id), L = { id:c.id, old:D.yaku[c.id], oldM:D.mae[c.id] };
    ugoku(() => {
      D.add[c.id] = [[KYO, s, t, 1, ty], ...(D.add[c.id] || [])]; if (ty) D.mae[c.id] = KYO; if (d || ty) D.yaku[c.id] = d; delete D.draft[c.id];   // 調律したら、すんだ約束は消える
      paintList(); const n = order.indexOf(c.id), out = was && !denwa(c), go = n !== at ? `一覧の${n + 1}番目へ移りました。` : '';
      L.msg = `${ty ? '調律を記録しました。' : '記録を足しました。'}${out ? `「電話をする人」から外れ${go ? '、' : 'ました。'}` : ''}${go}`; D.last = L; paintOne(); });
    if (ty) sizumu(c); if (d || ty){ stopK(); stopK = S.tween(.4, (k) => kenban(c, k)); } S.say(L.msg);
  }
  S.on(f, 'submit', (ev) => { ev.preventDefault(); hozon(); });
  S.on('.kekka button', 'click', () => { const c = ima(), L = D.last, mo = (o, x) => { if (x === undefined) delete o[c.id]; else o[c.id] = x; }; stopK(); stopH(); ugoku(() => { const [r] = D.add[c.id].splice(0, 1); D.draft[c.id] = { t:r[2], d:yaku(c) !== (L.old ?? c.yaku) ? D.yaku[c.id] : '', s:r[1], y:r[1] !== '訪問' || r[4] }; mo(D.yaku, L.old); mo(D.mae, L.oldM); D.last = null; ho(c); paintList(); paintOne(); }); ta.focus({ preventScroll:true }); S.say('取り消しました。書いた文は、欄に残っています。'); });
  const zero = () => { if (S._flip) S._flip(); stopK(); stopH(); Object.assign(D, { who:'k7', open:true, add:{}, yaku:{}, mae:{}, draft:{}, j:0, q:'', last:null }); KYAKU.forEach(ho); q.value = ''; $$('.jun input')[0].checked = true; quiet(); paintList(); paintOne(); };
  const kaku = (t, d) => { ta.value = t; dt.value = d; f.dispatchEvent(new Event('input')); };
  S.play = () => hold(kekka, () => { zero(); kaku('25日の午前にうかがう。', '2027-05-25'); hozon(); });
  S.tyo = () => hold(kekka, () => { zero(); $$('.syu input')[1].checked = true; kaku('調律。下がったラの音を合わせた。', ''); hozon(); });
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
  ['画面の文字', '「[[杉の音 ピアノ調律所]]」「[[2027年5月11日（火）]]」「電話をする人 5人」「目安の月になって、次の約束がない人です。」「店・人・町は架空です。月の目安は、この画面のために決めた値です。」'],
  ['お客さま（ふりがなの順。名前・町・作られた年・何か月ごと・前の調律。「グランド」のほかはアップライト）', KYAKU.map((c) => `${c.na}　${c.mati}　${c.p === 'g' ? 'グランド' : ''}${c.nen}年　${c.goto}　${c.mae.replace(/-0?/g, '/')}${c.yaku ? '（5月20日に約束）' : ''}`)],
  ['佐野さんのページ', '玄関わきの和室。訪ねる前に「犬がいる。玄関で名前を言ってから入る。」。記録は2026年10月19日 電話「るす。伝言をのこした。」と調律2回'],
  ['仮に作ってよい物', 'ふりがなと、佐野さん以外の置き場所・訪ねる前に・記録'],
  ['計算', 'すぎた月＝前の調律からの月数−目安。0以上で、約束がない人が「電話をする人」'],
  ['並べかえ', '電話する順（すぎた月が多い人が上）、名前の順、約束が近い順'],
  ['書く欄', '「きょうの記録」電話・訪問・メール、「話したこと」、「次の約束（決まった時だけ）」、「もっと先の日」、「記録を足す」'],
  ['次の約束', 'あすから14日のボタン。押すと日付の欄に入る。日曜は休み。もう約束がある日には点'],
  ['訪問の時', '「調律した」の□（はじめから印）。足すと前の調律が今日になり、月数と順番を数え直す'],
  ['スマホ', '選んだ行のすぐ下に開く。もう一度押すと閉じる。順番が変わっても、見ている所は動かさない'],
];
const K2 = [['書体', '名前と題は BIZ UDPMincho、ほかは BIZ UDPGothic'], ['大きさ', '選んだ人の名前38px（スマホ28px）、「5」52px（スマホ44px）、一覧の名前18px、本文14px、説明13px'], ['太さ700', '電話をする人の「目安を7か月すぎた」と、「記録を足す」だけ']];
const K3 = [['深い緑', '#17382d。上の帯、文字、「記録を足す」'], ['うすい緑', '#e9f0ec。選んだ行と、右のページ'], ['金色', '#8a6210。電話をする人の状態と、選んだ印の下線'], ['線', '#bccbc3 の1px。角は丸めない']];
const K4 = [['ピアノ', 'SVG。アップライトは正面、グランドは横から。金具だけ金色'], ['月の鍵盤', '白い鍵盤30個＝2025年3月から2027年8月。上に濃い緑の布。調律した月は #24513f、目安の月は金色の枠、約束の月は #b98a26、今月に▲'], ['日の鍵盤', '白12、黒2。押すと4px下がり、金色になる'], ['一覧の帯', '1か月＝幅4pxの棒。目安に縦の線。すぎた分は高さ14px、ほかは9px']];
const K5 = [['記録', '0.4秒。「これまでの記録」の下のふちから出て、前の記録を下へ押す'], ['一覧の行', '同じ0.4秒で新しい順番へ。並べかえは0.35秒'], ['約束・調律の月', '鍵盤が5px下がり、金色・緑になる'], ['調律した時', '0.6秒。一覧の棒が、左から順に沈んで消える']];
const K6 = [
  ['話したことが空', '「話したことを、ひとことでも書いてください。次に電話する時の手がかりになります。」'], ['日曜', '「5月16日（日）は休みの日です。ほかの日を入れてください。」'],
  ['すぎた日', '「5月10日（月）は、もうすぎています。あすから後の日を入れてください。」。今日なら「きょうです」'], ['足した後', '「記録を足しました。「電話をする人」から外れ、一覧の5番目へ移りました。」「取り消す」'],
  ['書きかけ', '一覧に「書きかけ」と出す'], ['いない人', '「「やまだ」に合う人はいません。名前・ふりがな・町で、さがせます。」'],
];
IT.kokyaku = XS.item({
  cls:'mx-x-work-kokyaku', name:'顧客の一覧と詳細：間があいた人に電話をして、記録と次の約束を残す', en:'Customer Ledger',
  head:['顧客の一覧と詳細', '間があいた人をさがして電話をし、記録と次の約束を残す'],
  kata:['左に[[お客さま]]の一覧、右に選んだ1人のページを置く。選んだ行と右のページを、同じ地の色でつなぐ。', '一覧は、[[次に連絡する人]]が上。[[間があいた長さ]]を、行の中の短い帯と、目安の線で見せる。', '右は、[[会う前に知っておく事]]・これまでの流れ・書く欄・記録の順。書くと、すぐ下の記録に足される。', '記録を足すと、左の並びと[[連絡する人の数]]も、その場で変わる。'],
  tags:['顧客', '一覧と詳細', '並べかえ', 'さがす', 'やり取りの記録', '予定'],
  desc:'ピアノの調律師が、間があいたお客さまに電話をして、次の約束を決める画面です。左の一覧は、電話をする順。棒の数が、前の調律からの月数で、線をこえた金色が、目安をすぎた分です。右には、その人のピアノ、訪ねる前に知っておく事、これまでの記録。次の約束は、あすから14日の鍵盤を押して選びます。黒い鍵盤は、休みの日曜です。足すと、記録がすぐ下に入り、左の一覧では「電話をする人」の下へ移ります。訪問して調律した日は、たまった棒が、鍵盤のように沈んで0にもどります。',
  html:kyHTML, build:kokyaku,
  steps:[
    { id:'frame', now:'左に12人の一覧、右に選んだ1人のページ。書く欄のすぐ下に、記録。', facts:K1,
      ask:K_NERAI + '左4割が12人の一覧、右6割が、選んだ1人のページです。左は、上から「電話をする人」の数、さがす欄、並べかえ、一覧。はじめは電話する順にし、いちばん上の人を選んでおきます。右は、名前とピアノ、訪ねる前に知っておく事、月の流れ、書く欄、記録の順です。まず骨組みだけを、線と14pxの文字で。絵は四角にし、計算と記録は動かします。',
      mine:'調律＝くり返し来てもらう用事（車検、歯の検診、庭の手入れ）。表の「何か月ごと」と「訪ねる前に」を、自分の用事に書きかえる。',
      uses:[['ui-components/overlay', '一覧を見ながら詳細や設定を見たい', '一覧を消さずに、横へ詳細を出しました。次の人へ、すぐ移れます。', '.migi'],
        ['ui-components/input', 'セグメンテッドコントロール', '並べかえは3つだけなので、開くメニューにせず、並べて見せました。', '.jun']] },
    { id:'type', now:'人の名前だけを、大きな明朝に。説明は、小さなゴシック。', facts:K2,
      ask:'数や記録より先に、[[人の名前]]が目に入る、手書きの帳面のように静かな画面にします。名前と題だけを、線の細い明朝にし、選んだ人の名前をいちばん大きくします。町・日付・説明は、小さくても読みやすいゴシックで、名前とはっきり差を付けてください。余白は広く取ります。',
      mine:'大きな明朝＝主役の名前（人・家・作品）。数字を主役にしたい画面なら、逆にする。',
      uses:[['color-typography/jpfont', 'BIZ UDPMincho', '小さくしても、かすれにくい明朝です。一覧の18pxの名前にも使えます。', '.na'],
        ['color-typography/typo', 'セリフ／サンセリフ', '名前は明朝、ほかはゴシック。字の種類だけで、主役と説明が分かれます。', '.kao']] },
    { id:'color', now:'選んだ行と右のページが、同じ緑でつながった。金色は、電話をする人だけ。', facts:K3,
      ask:'[[古いピアノ]]の、深い緑と金具の金色だけでまとめます。地は白です。選んだ行と右のページを、同じうすい緑でぬり、間に線を引かず、左から右へ1枚の紙が続いて見えるようにします。金色は、「電話をする人」の状態の字と、選んだ印の下線だけに使います。約束がある人と、まだ先の人には使いません。',
      mine:'深い色＝その仕事の道具の色。明るい金色＝いま手を動かす相手だけ。',
      uses:[['color-typography/theory', 'モノクロマティック（単色）', '緑の濃さを変えた3色に、金色を1つだけ足しました。', '.migi']] },
    { id:'art', now:'月数が、鍵盤の数で見える。約束の日も鍵盤で選び、休みの日曜は黒。', facts:K4,
      ask:'あと何か月、何か月すぎた、を計算しなくても、見て分かるようにします。右の帯は、[[ピアノの白い鍵盤]]に見立て、鍵盤1つを1か月にします。調律した月・目安の月・約束の月を、色で分けてください。一覧の各行にも、前の調律からの月数だけ細い棒を並べ、目安の所に縦の線を引きます。名前の横には、その人の[[ピアノ]]の形を描きます。次の約束を選ぶ14日も、同じ鍵盤にし、休みの日曜だけを黒い鍵盤にします。',
      mine:'鍵盤＝1か月や1日が1つに見える、その仕事の物（畑の畝、薬の箱のます）。縦の線＝目安は、必ず残す。',
      uses:[['dataviz/dashboard', '目標と実績（ゲージとバレット）', '棒が、目安の線をこえたかどうかだけを見せます。12人を、縦にくらべられます。', '.ichi li:first-child']] },
    { id:'move', now:'書いた記録が、ふちの下から出る。同時に、左の一覧で順番が変わる。', facts:K5, at:'.kiroku', show:(S) => S.play(),
      ask:'1回の記録で、右と左の2か所が変わったことに気づける動きにします。「記録を足す」を押すと、新しい記録が、[[記録]]の上のふちの下から出てきて、前の記録を1段ずつ下へ押します。同時に左の一覧では、その人の行が、新しい順番の所へ動きます。約束の月の[[鍵盤]]は、押されたように少し下がります。3つとも同じ長さで、行き過ぎずに止めます。調律した日は、一覧のその人の棒も、鍵盤のように沈んで消えます。',
      mine:'動かすのは「足された物」と「順番が変わった物」だけ。例「請求書を足すと、下の合計の行が1段下がる」',
      tries:[['もう一度動かす', (S) => S.play()], ['調律を終えた', (S) => S.tyo()], ['名前の順に並べる', (S) => S.jun(), '.jun']],
      uses:[['motion-machines/ui', '輪転機で刷り出される速報一覧', '借りたのは、新しい1行が細いすき間から出て、前の行を下へ押す所です。', '.kiroku'],
        ['motion/enter', '並び替え（シャッフル）', '行を消して出し直さず、前の場所から新しい場所へ動かしました。', '.ichi']] },
    { id:'done', now:'空・休みの日・すぎた日を、欄の近くで知らせる。書きかけは消えない。', facts:K6, open:(S) => S.kara(),
      ask:'[[電話]]をしながら片手で使っても、書いたことを失わない画面にします。話したことが空なら、なぜ要るのかも言います。約束の日が、休みの日曜や、もうすぎた日なら、日にちを入れた文で知らせ、入れた物は消しません。別の人へ移っても、書きかけは残します。足した後は「取り消す」を出し、押したら、書いた文を欄へもどしてください。さがした人がいない時は、さがせる言葉を教えます。',
      mine:'日曜の決まり（黒い鍵盤）は、自分の休みに書きかえる。知らせの文には、必ず「入れた日」をそのまま入れる。',
      changes:[['休みの日', '.f2', '日にちを入れて言う', (S) => S.yasumi()], ['取り消す', '.kekka', '書いた文は、欄にもどる', (S) => S.play()], ['いない人', '.nasi', 'さがせる言葉を教える', (S) => S.inai()]],
      tries:[['空のまま足す', (S) => S.kara(), 'form']],
      uses:[['mobile-ui/input', '途中で消えないように', '別の人を見てもどっても、書きかけの文が残っています。', 'textarea'],
        ['mobile-ui/input', 'エラーは欄のすぐ下に', '書く欄の中で知らせるので、どこを直すかが、すぐ分かります。', 'form']] },
  ],
  fixes:[
    ['行を押すと別のページへ移り、もどるたびに、一覧が先頭からになる。', 'ページを移らないでください。左に一覧を残したまま、右の6割だけを、選んだ[[お客さま]]に替えます。選んだ行と右のページは、同じうすい緑の地でつなげます。スマホでは、選んだ行のすぐ下に開いてください。'],
    ['丸い顔写真と灰色のカードが並び、だれに連絡すればよいか分からない。', '顔写真とカードはやめて、1人を線でしきった1行にしてください。行には名前と町、前の[[調律]]からの月数だけ並べた細い棒、目安の線を置きます。目安を多くすぎた人から順に並べ、その人だけ金色の太い字にします。'],
  ],
  recipe:[['左と右', '13：17'], ['一覧の行', '高さ58px、名前18px、棒は1か月に幅4px'], ['2つの鍵盤', '月は30本、日は白12と黒2。押した所が4〜5px下がる'], ['動き', '0.4秒。行き過ぎない'], ['色', '緑 #17382d、うすい緑 #e9f0ec、金 #8a6210'], ['書体', 'BIZ UDPMincho と BIZ UDPGothic']],
  reduce:'記録と一覧の行は動かず、新しい並びにすぐ替わります。約束の月は、下がった鍵盤の形で出て、調律した人の棒は、すぐ消えます。',
  prompt:`${K_NERAI}[[1人でやっているピアノの調律師（架空）]]の、お客さまの一覧と詳細の画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：左4割が12人の一覧、右6割が選んだ1人のページ。選んだ行と右のページを、同じうすい緑の地でつなぐ。右は、名前とピアノ・訪ねる前に・月の流れ・書く欄・記録の順。
・見せ方：一覧は電話する順。前の調律からの月数だけ細い棒を並べ、目安の線をこえた分を金色で高くする。右の帯は、白い鍵盤1つが1か月。次の約束は、あすから14日の鍵盤で選び、休みの日曜は黒い鍵盤。
・動き：足した記録が、ふちの下から出て、前の記録を下へ押す。同時に、一覧の行が新しい順番へ動く。調律した人の棒は、左から沈んで消える。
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

/* ---------- 進行表 ---------- 塗装店の1週間。5人×6日の板に、作業の棒を置く。色が付くのは、家に塗る色だけ。洗い・下塗り・中塗り・上塗りの順に、棒の色が濃くなる */
const HI = [12, 13, 14, 15, 16, 17], hiT = (d) => `${HI[d]}日（${wd(2027, 4, HI[d])}）`, HITO = ['戸川', '真壁', '水口', '平田', '小笹'], NURI = ['洗い', '下塗り', '中塗り', '上塗り'], YASUMI = { '2-0':1, '0-5':1 };   // 休み：水口の12日、戸川の17日
const IE = [   // 家, 色の名前, 塗る色, 上塗りの字の色, 足場をはずす日（何番目の日の朝か。8より先は来週）, 足場をはずす日の書き方
  { na:'白浜', iro:'青ねず', c:'#3f6685', t:'#fff', lim:4 }, { na:'大谷', iro:'こげ茶', c:'#7a4a2c', t:'#fff', lim:5 }, { na:'杉江', iro:'からし', c:'#e0a81e', t:'#22262a', lim:8, raw:20 }, { na:'西村', iro:'灰みどり', c:'#547a5e', t:'#fff', lim:11, raw:23 } ];
const SIGOTO = [   // 家, 作業, 人, 何番目の日から, 何日
  [0, 2, 1, 0, 2], [0, 3, 0, 3, 2], [1, 1, 0, 0, 2], [1, 2, 2, 2, 1], [1, 3, 2, 3, 2], [2, 0, 3, 0, 1], [2, 1, 3, 1, 2], [2, 2, 4, 3, 2], [3, 0, 4, 0, 1], [3, 1, 1, 1, 2], [3, 2, 3, 4, 2],
].map(([h, w, r, s, n], i) => ({ id:'b' + i, h, w, r, s, n }));
const limT = (h) => h.raw ? `${h.raw}日（${wd(2027, 4, h.raw)}）` : hiT(h.lim), mixW = (c, k) => '#' + [1, 3, 5].map((i) => round(255 + (parseInt(c.slice(i, i + 2), 16) - 255) * k).toString(16).padStart(2, '0')).join('');
const MADO = (x, y, w, h) => `<path class="md" d="M${x} ${y}h${w}v${h}h-${w}Z"/><path class="ms" d="M${x + w / 2} ${y}v${h}"/>`, TO = (x, y, w, h) => `<path class="to" d="M${x} ${y}h${w}v${h}h-${w}Z"/>`;
const IEZU = [   // 200×130。地面は122。塗る壁（kabe）だけに、家の色が付く
  `<path class="kabe" d="M50 122V60L100 34l50 26v62Z"/><path class="yn" d="M36 66 100 30l64 36-4 6L100 39 40 72Z"/>${MADO(64, 68, 24, 18)}${MADO(112, 68, 24, 18)}${MADO(62, 98, 34, 16)}${TO(114, 95, 20, 27)}`,
  `<path class="kabe" d="M30 122V78h140v44Z"/><path class="yn" d="M18 80 42 50h116l24 30ZM126 40h12v14h-12Z"/>${MADO(44, 90, 34, 20)}${MADO(88, 90, 34, 20)}${TO(134, 90, 22, 32)}`,
  `<path class="kabe" d="M40 122V44h72v36h52v42Z"/><path class="yn" d="M34 38h84v7H34ZM112 75h58v6h-58Z"/>${MADO(52, 56, 20, 16)}${MADO(82, 56, 20, 16)}${MADO(50, 92, 34, 18)}${MADO(128, 92, 26, 16)}${TO(92, 94, 16, 28)}`,
  `<path class="kabe" d="M48 122V46l106 24v52Z"/><path class="yn" d="M38 34 166 63v9L38 43Z"/>${MADO(62, 62, 22, 18)}${MADO(100, 72, 22, 16)}${MADO(96, 98, 42, 14)}${TO(62, 94, 20, 28)}` ];
const ASIBA = `<path class="pl" d="${[22, 61, 100, 139, 178].map((x) => `M${x} 26V122`).join('')}"/><path class="bd" d="M18 54h164M18 88h164"/><path class="pl t" d="M18 42h164M18 76h164M18 110h164M22 88 61 54M61 122 100 88M139 54 178 88M100 88 139 122"/>`;
const siHTML = `<div class="wa">
  <header class="ue" data-box><p class="mise">あおば塗装店</p><h3>4月12日（${wd(2027, 4, 12)}）から17日（${wd(2027, 4, 17)}）の進行表</h3></header>
  <section class="mati" aria-label="4軒の家" data-box><p class="yu">土曜の夕方には、こうなります。</p><ul>${IE.map((h, i) => `<li style="--c:${h.c};--c1:${mixW(h.c, .2)};--c2:${mixW(h.c, .55)};--t:${h.t}"><div class="e" data-pic="${h.na}さん邸"><svg viewBox="0 0 200 130" aria-hidden="true">${IEZU[i]}<path class="ji" d="M0 122.500h200"/></svg><svg class="asi" viewBox="0 0 200 130" aria-hidden="true">${ASIBA}</svg></div><p class="nm"><b>${h.na}さん邸</b><span class="iro">${h.iro}</span></p><p class="lm">足場をはずす日 ${limT(h)}</p></li>`).join('')}</ul></section>
  <section class="naosu" aria-label="直す所" data-box><h5>直す所 <b><output></output></b></h5><ul></ul></section>
  <section class="hyo" aria-label="人ごとの予定" data-box>
    <ol class="hibi">${HI.map((d, i) => { const h = IE.find((x) => x.lim === i); return `<li><b>${d}</b>日 ${wd(2027, 4, d)}${h ? `<span class="hata" style="--c:${h.c};--t:${h.t}">${h.na}の足場をはずす</span>` : ''}</li>`; }).join('')}</ol>
    <ul class="hito">${HITO.map((t) => `<li><b>${t}</b><span>あき<output></output>日</span></li>`).join('')}</ul>
    <div class="ba">${HITO.map((_, r) => HI.map((_, d) => `<i class="ma${YASUMI[r + '-' + d] ? ' yasu' : ''}" data-r="${r}" data-d="${d}" style="--r:${r};--d:${d}">${YASUMI[r + '-' + d] ? '休み' : ''}</i>`).join('')).join('')}${IE.filter((h) => h.lim < 6).map((h) => `<i class="sen" style="--d:${h.lim};--c:${h.c}"></i>`).join('')}<i class="ato" hidden></i></div>
  </section>
  <section class="sita" aria-label="動かす・知らせる" data-box><div class="ugo"><div class="ko" aria-hidden="true" hidden></div><p><output></output></p><div class="oki"></div></div><div class="siru"><button type="button" class="go"><output></output></button><p class="err" role="alert" hidden></p></div></section>
  <footer><p>店・人・家は架空です。塗る順と日数は、この画面のために決めた値です。</p></footer></div>`;

function shinko(S){
  font('Zen+Kaku+Gothic+New:wght@500;700;900');
  const { $, $$, nar, data:D } = S, ba = $('.ba'), er = $('.err'), pos0 = () => Object.fromEntries(SIGOTO.map((j) => [j.id, { r:j.r, s:j.s }]));
  if (!D.pos) Object.assign(D, { pos:pos0(), sel:null, hist:[], sent:null, msg:'', uti:null });
  const J = Object.fromEntries(SIGOTO.map((j) => [j.id, j])), at = (j) => D.pos[j.id], end = (j) => at(j).s + j.n - 1, name = (j) => `${IE[j.h].na}さん邸の${NURI[j.w]}`;
  const onDay = (r, d, but) => SIGOTO.filter((j) => j !== but && at(j).r === r && d >= at(j).s && d <= end(j));
  /* その場所に置いて、問題が出ないか：休み・ほかの棒・足場をはずす日・塗る順 */
  const fits = (j, r, s) => { for (let d = s; d < s + j.n; d++) if (d > 5 || YASUMI[r + '-' + d] || onDay(r, d, j).length) return false; if (s + j.n > IE[j.h].lim) return false; return !SIGOTO.some((o) => o.h === j.h && (o.w < j.w && end(o) >= s || o.w > j.w && at(o).s < s + j.n)); };
  const places = (j) => HITO.flatMap((_, r) => HI.map((_, s) => ({ r, s }))).filter((p) => !(p.r === at(j).r && p.s === at(j).s) && fits(j, p.r, p.s)).sort((a, b) => (a.r !== at(j).r) - (b.r !== at(j).r) || abs(a.s - at(j).s) - abs(b.s - at(j).s));
  function check(){
    const L = [];
    HITO.forEach((t, r) => { const ds = HI.map((_, d) => d).filter((d) => onDay(r, d).length > 1); if (ds.length){ const js = [...new Set(ds.flatMap((d) => onDay(r, d)))].sort((a, b) => at(b).s - at(a).s); L.push({ t:`${t}さんの${hiT(ds[0])}${ds.length > 1 ? 'から' : ''}に、${onDay(r, ds[0]).length}つの仕事が重なっています。`, id:(js.find((j) => places(j).length) || js[0]).id, js, ds:ds.map((d) => r + '-' + d) }); }
      HI.forEach((_, d) => { if (YASUMI[r + '-' + d] && onDay(r, d).length) L.push({ t:`${t}さんは、${hiT(d)}が休みです。`, id:onDay(r, d)[0].id, js:onDay(r, d), ds:[r + '-' + d] }); }); });
    SIGOTO.forEach((j) => { if (end(j) >= IE[j.h].lim) L.push({ t:`${name(j)}が、足場をはずす${hiT(IE[j.h].lim)}にかかっています。`, id:j.id, js:[j], ds:[], late:j.h });
      const p = SIGOTO.find((o) => o.h === j.h && o.w === j.w - 1); if (p && end(p) >= at(j).s) L.push({ t:`${name(j)}が、${NURI[p.w]}の終わる前に始まります。`, id:j.id, js:[j], ds:[] }); });
    return L;
  }
  const bar = new Map(SIGOTO.map((j) => { const h = IE[j.h], b = document.createElement('button'); b.type = 'button'; b.className = 'bo w' + j.w; b.dataset.k = j.id; b.style.cssText = `--n:${j.n};--c:${h.c};--c1:${mixW(h.c, .2)};--c2:${mixW(h.c, .55)};--t:${h.t}`; b.innerHTML = `<b>${h.na}</b> <span>${NURI[j.w]}</span>`; ba.append(b); return [j.id, b]; }));
  let was = {}, stopA = () => {}; const ko = $('.ko');
  /* スマホの列の幅（%）。重なった人の列だけを広げて、並んだ棒が、どちらも指で押せる幅（24px以上）になるようにする */
  let RETU = HITO.map((_, r) => ({ x:r * 20, w:20 }));
  function retu(){
    const W = ba.clientWidth || 200, m = HITO.map((_, r) => max(1, ...SIGOTO.filter((j) => at(j).r === r).map((j) => j.m))), hi = m.map((v) => v > 1 ? max(W / 5, clamp(W * .145, 26.5, 30) * v) : 0), n = m.filter((v) => v < 2).length, all = hi.reduce((a, b) => a + b, 0), nokori = n ? max((W - all) / n, 24) : 0, sum = all + nokori * n; let x = 0;
    RETU = hi.map((v) => { const w = (v || nokori) / sum * 100, o = { x, w }; x += w; return o; }); $('.hyo').style.setProperty('--retu', RETU.map((c) => c.w.toFixed(3) + '%').join(' '));
  }
  function paint(){
    const L = check(), bad = new Set(L.flatMap((x) => x.js.map((j) => j.id))), sel = D.sel && J[D.sel], P = sel ? places(sel) : [], ok = new Set(P.flatMap((p) => Array.from({ length:sel.n }, (_, i) => p.r + '-' + (p.s + i)))), kasa = new Set(L.flatMap((x) => x.ds));
    /* 棒の場所。同じ人の同じ日に2つあれば、半分の太さで並べる */
    HITO.forEach((_, r) => { const js = SIGOTO.filter((j) => at(j).r === r).sort((a, b) => at(a).s - at(b).s || a.w - b.w), lane = []; js.forEach((j) => { let l = 0; while (lane[l] !== undefined && lane[l] >= at(j).s) l++; lane[l] = end(j); j.l = l; }); js.forEach((j) => { j.m = max(...HI.map((_, d) => d >= at(j).s && d <= end(j) ? max(...onDay(r, d).map((o) => o.l)) + 1 : 1)); }); });
    if (nar) retu(); SIGOTO.forEach((j) => { const b = bar.get(j.id), p = at(j), s = b.style; if (nar){ s.setProperty('--x', RETU[p.r].x + '%'); s.setProperty('--w', RETU[p.r].w + '%'); s.setProperty('--sk', j.m > 1 ? '2px' : '3px'); } s.setProperty('--r', p.r); s.setProperty('--s', p.s); s.setProperty('--l', j.l); s.setProperty('--m', j.m); b.classList.toggle('ng', bad.has(j.id)); b.classList.toggle('on', D.sel === j.id); b.setAttribute('aria-pressed', String(D.sel === j.id)); b.setAttribute('aria-label', `${name(j)}。${HITO[p.r]}さん、${hiT(p.s)}から${j.n}日${bad.has(j.id) ? '。直す所あり' : ''}`); });
    ba.style.setProperty('--c', sel ? IE[sel.h].c : ''); $$('.ma').forEach((m) => { const k = m.dataset.r + '-' + m.dataset.d; m.classList.toggle('ok', ok.has(k)); m.classList.toggle('kasa', kasa.has(k)); });
    $$('.hito li').forEach((n, r) => { n.querySelector('output').textContent = HI.filter((_, d) => !YASUMI[r + '-' + d] && !onDay(r, d).length).length; });
    /* 直す所 */
    const ul = $('.naosu ul'); $('.naosu h5 output').textContent = L.length; $('.naosu').classList.toggle('nasi', !L.length);
    ul.replaceChildren(...(L.length ? L.map((x) => { const li = document.createElement('li'); li.innerHTML = `<span><output>${x.t}</output></span><button type="button" data-j="${x.id}" aria-label="${x.t}動かせる日を見る"><output>動かせる日を見る</output></button>`; return li; }) : [Object.assign(document.createElement('li'), { innerHTML:'<span><output>重なりも、期限すぎもありません。</output></span>' })]));
    /* 家の絵：土曜の夕方に終わっている塗りの色。期限に間に合えば、足場がはずれる */
    $$('.mati li').forEach((n, i) => { const h = IE[i], done = max(-1, ...SIGOTO.filter((j) => j.h === i && end(j) < h.lim).map((j) => j.w)), late = L.some((x) => x.late === i), off = h.lim < 6 && done === 3 && !late, a = n.querySelector('.asi'), k = i; n.dataset.w = done < 0 && i === 0 ? 1 : done; n.classList.toggle('late', late);
      if (off && was[k] === false){ stopA(); stopA = S.tween(.5, (t) => { a.style.clipPath = `inset(${(t * 100).toFixed(1)}% 0 0 0)`; const b = $('.ko .asi'); if (b && +ko.dataset.h === i) b.style.clipPath = a.style.clipPath; }, ease.inOutCubic || undefined); } else a.style.clipPath = off ? 'inset(100% 0 0 0)' : ''; was[k] = off; });
    /* 動かした後は、その家の小さな絵を、下の帯にも出す（上の絵が画面の外でも、足場がはずれるのが見える） */
    ko.hidden = D.uti === null; if (!ko.hidden){ const n = $$('.mati li')[D.uti]; ko.dataset.h = D.uti; ko.dataset.w = n.dataset.w; ko.style.cssText = n.style.cssText; ko.className = 'ko' + (n.classList.contains('late') ? ' late' : ''); ko.innerHTML = n.querySelector('.e').innerHTML; }
    /* 下の帯 */
    const u = $('.ugo output'), oki = $('.oki'); $('.sita').classList.toggle('era', !!sel || D.uti !== null); oki.replaceChildren();
    const add = (t, c, d) => { const b = document.createElement('button'); b.type = 'button'; b.className = c; Object.assign(b.dataset, d); b.append(Object.assign(document.createElement('output'), { textContent:t })); oki.append(b); };
    if (sel){ u.textContent = P.length ? `${name(sel)}（${sel.n}日）を、どこへ移しますか。` : `${name(sel)}（${sel.n}日）は、${L.length ? '今のままでは置ける所がありません。先に、ほかの棒を動かしてください。' : 'ほかに置ける日がありません。'}`; P.slice(0, 4).forEach((p) => add(`${HITO[p.r]}さん ${HI[p.s]}日から`, 'ok', { r:p.r, s:p.s })); add('やめる', 'ya', {}); }
    else { u.textContent = D.msg || '棒を押すと、動かせる日が見えます。'; if (D.hist.length) add('元にもどす', 'mo', {}); }
    const g = $('.go'), ch = D.sent ? HITO.filter((_, r) => SIGOTO.some((j) => (D.sent[j.id].r === r || at(j).r === r) && (D.sent[j.id].r !== at(j).r || D.sent[j.id].s !== at(j).s))) : HITO; g.disabled = !!D.sent && !ch.length; $('.hyo').classList.toggle('sumi', g.disabled); g.firstChild.textContent = !D.sent ? 'この予定を、5人に知らせる' : ch.length ? `変わった${ch.length}人に、知らせる` : '5人に知らせました';
  }
  const quiet = () => { er.hidden = true; $('.wa').classList.remove('tomeru'); }, sel = (id) => { quiet(); D.sel = id; D.msg = ''; D.uti = null; paint(); if (id) S.say($('.ugo output').textContent); };
  /* はまる動き：近くまで来て、いちど遅くなり、最後のすき間でぴたっと入る */
  const hama = (k) => k < .7 ? .92 * ease.outCubic(k / .7) : .92 + .08 * ((k - .7) / .3) ** 2;
  function move(id, r, s, keep){
    const j = J[id], p = at(j); r = clamp(r, 0, 4); s = clamp(s, 0, 6 - j.n); const same = r === p.r && s === p.s; quiet();
    flip(S, '.bo', () => { bar.get(id).style.transform = ''; if (!same){ D.hist.push([id, p.r, p.s]); D.pos[id] = { r, s }; D.uti = j.h; D.msg = `${name(j)}を、${HITO[r]}さんの${hiT(s)}からに移しました。`; } if (!keep) D.sel = null; paint(); }, .36, hama);
    bar.get(id).style.zIndex = 5; S._flipEnd = setTimeout(() => { if (bar.get(id)) bar.get(id).style.zIndex = ''; }, 500);
    if (!same) S.say(D.msg + (check().length ? `直す所は、あと${check().length}つです。` : '直す所は、なくなりました。')); return !same;
  }
  S.offs.push(() => clearTimeout(S._flipEnd));
  /* 押して選び、板の空いた所を押して移す。矢印キーでも1日ずつ動く */
  let drag = null, skip = false;
  bar.forEach((b, id) => {
    S.on(b, 'click', (e) => { e.stopPropagation(); if (skip){ skip = false; return; } sel(D.sel === id ? null : id); });
    S.on(b, 'keydown', (e) => { if (e.key === 'Escape') return sel(null); const v = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1] }[e.key]; if (!v) return; e.preventDefault(); const [dd, dr] = nar ? [v[1], v[0]] : v, p = D.pos[id]; if (D.sel !== id) sel(id); if (!move(id, p.r + dr, p.s + dd, true)) S.say('これより先へは、動かせません。'); });
    S.on(b, 'pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; drag = { id, x:e.clientX, y:e.clientY, on:false }; });
  });
  const cell = () => { const w = ba.clientWidth, h = ba.clientHeight; return nar ? { d:h / 6 } : { d:w / 6, r:h / 5 }; }, naka = () => RETU.map((c) => (c.x + c.w / 2) / 100 * ba.clientWidth), toX = (i, C = naka()) => { const a = clamp(floor(i), 0, 3); return lerp(C[a], C[a + 1], i - a); }, toR = (x, C = naka()) => { const a = clamp(C.filter((c) => c <= x).length - 1, 0, 3); return (x - C[a]) / (C[a + 1] - C[a]) + a; }, tame = (u) => { const n = round(u), f = u - n; return n + f * (.2 + 1.6 * abs(f)); };   // 1ますの近くで重くなり、吸い寄せられる
  const go = (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, j = J[drag.id], p = at(j), c = cell(); if (!drag.on){ if (Math.hypot(dx, dy) < 5) return; drag.on = true; if (S._flip) S._flip(); sel(drag.id); $('.ato').hidden = false; ba.classList.add('hiku'); }
    const ud = clamp((nar ? dy : dx) / c.d, -p.s, 6 - j.n - p.s), ur = clamp(nar ? toR(toX(p.r) + dx) - p.r : dy / c.r, -p.r, 4 - p.r), a = $('.ato'); drag.s = p.s + round(ud); drag.r = p.r + round(ur); const X = (nar ? toX(p.r + tame(ur)) - toX(p.r) : tame(ud) * c.d), Y = (nar ? tame(ud) * c.d : tame(ur) * c.r);
    bar.get(drag.id).style.transform = `translate(${X}px,${Y}px)`; bar.get(drag.id).style.zIndex = 6; a.style.cssText = `--n:${j.n};--r:${drag.r};--s:${drag.s};--x:${RETU[drag.r].x}%;--w:${RETU[drag.r].w}%`; };
  const up = () => { if (!drag) return; const g = drag; drag = null; if (!g.on) return; skip = true; setTimeout(() => { skip = false; }, 0); $('.ato').hidden = true; ba.classList.remove('hiku'); move(g.id, g.r, g.s); };
  addEventListener('pointermove', go); addEventListener('pointerup', up); addEventListener('pointercancel', up); S.offs.push(() => { removeEventListener('pointermove', go); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); });
  S.on(ba, 'click', (e) => { const m = e.target.closest('.ma'); if (!m || !D.sel) return; const j = J[D.sel], r = +m.dataset.r, d = +m.dataset.d; let s = d; if (!fits(j, r, d)) for (let i = 1; i < j.n; i++) if (d - i >= 0 && fits(j, r, d - i)){ s = d - i; break; } move(j.id, r, s); });
  const modosu = () => { const [id, r, s] = D.hist.pop(); flip(S, '.bo', () => { D.pos[id] = { r, s }; D.sel = null; D.uti = J[id].h; D.msg = '1つ前にもどしました。'; paint(); }, .36, hama); S.say(D.msg); };
  S.on($('.oki'), 'click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.className === 'ok'){ const id = D.sel; move(id, +b.dataset.r, +b.dataset.s); bar.get(id).focus({ preventScroll:true }); } else if (b.className === 'mo') modosu(); else { const id = D.sel; sel(null); bar.get(id).focus({ preventScroll:true }); } });
  S.on($('.naosu ul'), 'click', (e) => { const b = e.target.closest('button'); if (!b) return; sel(b.dataset.j); bar.get(b.dataset.j).focus({ preventScroll:!nar }); });
  S.on('.go', 'click', () => { const L = check(); if (L.length){ sel(L[0].id); if (S.has('done')){ er.textContent = `直す所が、あと${L.length}つあります。1つめの棒を選びました。`; er.hidden = false; } return; } D.sent = JSON.parse(JSON.stringify(D.pos)); D.sel = D.uti = null; D.hist = []; D.msg = '5人のスマホに、自分の行だけを送りました。'; paint(); S.say(D.msg); });
  const zero = () => { if (S._flip) S._flip(); stopA(); was = {}; Object.assign(D, { pos:pos0(), sel:null, hist:[], sent:null, msg:'', uti:null }); quiet(); paint(); };
  S.play = () => { zero(); move('b1', 0, 2); };
  S.era = () => { zero(); sel('b9'); };
  S.naosita = () => { zero(); D.pos.b1 = { r:0, s:2 }; D.pos.b9 = { r:4, s:1 }; paint(); };
  S.mada = () => { zero(); $('.go').click(); };
  S.okuru = () => { S.naosita(); $('.go').click(); };
  S.nai = () => { zero(); sel('b5'); $('.wa').classList.add('tomeru'); };
  S.onStep(() => { quiet(); }); paint();
}
/* 頼み方の文：shinko */
const S_NERAI = '[[塗装店]]の1週間の予定から、重なりと期限すぎを見つけ、その場で動かして、5人に知らせられる画面にします。';
const S1 = [
  ['画面の文字', '「[[あおば塗装店]]」「4月12日（月）から17日（土）の進行表」「土曜の夕方には、こうなります。」「棒を押すと、動かせる日が見えます。」「この予定を、5人に知らせる」「店・人・家は架空です。塗る順と日数は、この画面のために決めた値です。」'],
  ['家（足場をはずす日）', IE.map((h) => `${h.na}さん邸　${h.iro}　${limT(h)}`)],
  ['仕事（はじめの置き方）', HITO.map((t, r) => `${t}　${SIGOTO.filter((j) => j.r === r).map((j) => `${IE[j.h].na}の${NURI[j.w]}＝${HI[j.s]}日${j.n > 1 ? `と${HI[j.s] + 1}日` : ''}`).join('、')}${r === 2 ? '、12日は休み' : r === 0 ? '、17日は休み' : ''}`)],
  ['人の名前の下', '「あき1日」のように、休みでも仕事でもない日の数'],
  ['置いてよい所', '休みでない、ほかの仕事と重ならない、足場をはずす前の日までに終わる、洗い・下塗り・中塗り・上塗りの順が守られる'],
  ['直す所（2つ）', '「真壁さんの13日（火）に、2つの仕事が重なっています。」「白浜さん邸の上塗りが、足場をはずす16日（金）にかかっています。」。横に「動かせる日を見る」'],
  ['選んだ時', '「西村さん邸の下塗り（2日）を、どこへ移しますか。」「真壁さん 14日から」「小笹さん 13日から」「やめる」'],
  ['スマホ', '縦と横を入れかえ、列が人、行が日。重なった人の列は広げ、どの棒も幅24px以上にする。棒の字は縦書き。移す先のボタンは、画面の下に付いてくる'],
];
const S2 = [['書体', 'Zen Kaku Gothic New の500・700・900'], ['大きさ', '「直す所」の数32px、日にちの数字28px（スマホ20px）、題26px、棒と人の名前15〜16px、説明13px'], ['棒の字', '家の名前は700、作業は500']];
const S3 = [['墨', '#22262a。文字、線、ボタン'], ['灰', '#eceeed。上と下の帯'], ['家の色', IE.map((h) => `${h.iro} ${h.c}`).join('、')], ['棒', '洗い＝白に色のふち、下塗り＝色20%にふち、中塗り＝色55%、上塗り＝色100%'], ['赤', '#c8201c。直す所の文、棒の左の「!」、期限にかかる家']];
const S4 = [['家', 'SVG。三角の屋根・平屋・2階と平屋・片流れの4つ。屋根と戸は #41474d'], ['足場', '灰色の柱5本と、板2段と筋かい'], ['棒の右はし', '3〜9pxのぎざぎざ。中塗りと上塗りだけ']];
const S5 = [['棒', '0.36秒。7割の時間で92%まで進み、残りの8%を速くなりながら進む'], ['マウスで引く時', '1ますからのずれ f を f×(0.2＋1.6×|f|) にする'], ['足場', '0.5秒。上から下へ消える'], ['下の帯', '移した後は画面の下に付き、その家の小さな絵でも、足場がはずれるのを見せる']];
const S6 = [
  ['直す所があるのに押した', '「直す所が、あと2つあります。1つめの棒を選びました。」'], ['置ける所がない', '「杉江さん邸の洗い（1日）は、今のままでは置ける所がありません。先に、ほかの棒を動かしてください。」。直す所が0なら「…は、ほかに置ける日がありません。」'],
  ['直し終えた', '「重なりも、期限すぎもありません。」'], ['移した後', '「白浜さん邸の上塗りを、戸川さんの14日（水）からに移しました。」と「元にもどす」'],
  ['知らせた後', '「5人に知らせました」。また動かしたら「変わった2人に、知らせる」'], ['キー', '矢印で1日・1人ずつ動く。Esc でやめる'],
];
IT.shinko = XS.item({
  cls:'mx-x-work-shinko', name:'進行表：人ごとの1週間から、重なりと期限すぎを見つけて動かす', en:'Weekly Crew Schedule',
  head:['進行表', '人ごとの1週間から、重なりと期限すぎを見つけて動かす'],
  kata:['[[人]]を行、[[日]]を列にした板に、[[仕事]]を棒で置く。期限は、日にちの下の旗と、縦の点線で見せる。', '板の上に、[[直す所]]を文で並べる。押すと、その棒が選ばれ、置ける所だけに色が付く。', '棒の色は[[行き先]]で決め、[[進み具合]]は色の濃さで見せる。', '直す所が0になったら、[[予定が変わった人]]だけに知らせる。'],
  tags:['予定', '進行表', '重なり', '期限', 'ドラッグ', '1週間'],
  desc:'塗装店の5人の、1週間の予定です。棒の色は、その家に塗る色。洗い・下塗り・中塗り・上塗りと進むほど、濃くなります。「直す所」を押すと棒が選ばれ、置ける所に色が付きます。そこを押すか、棒をマウスで引くと移せます。白浜さん邸の上塗りが間に合うと、上の絵で壁がぬり終わり、足場がはずれます。直す所が0になったら、5人に知らせます。',
  html:siHTML, build:shinko,
  steps:[
    { id:'frame', now:'上に4軒の家、次に直す所、その下に5人×6日の板。', facts:S1,
      ask:S_NERAI + '上から、4軒の家、「直す所」、5人×6日の板、知らせるボタンです。板は、人が行、日が列で、仕事を日数の長さの棒で置きます。同じ日に2つある人の行では、棒を半分の太さにして上下に並べ、行の高さは変えません。足場をはずす日は、日にちの下に旗を立て、板の中へ縦の点線を引きます。棒を押すと、置いてよい所だけが分かるようにし、そこを押すと移ります。まず線と14pxの文字だけで作り、家は四角にします。',
      mine:'足場をはずす日＝動かせない日（納品、会場を返す日）。塗る順＝先に終わらせる仕事の順。この2つを、自分の仕事に書きかえる。',
      uses:[['teamwork/plan', '締め切りから逆に引く', '足場をはずす日を先に立て、その前に上塗りが終わるかを見ます。', '.sen'],
        ['ux-writing/errors', '防ぐ設計', '置いてよい所を先に見せるので、置いてから断られることがありません。', '.naosu']] },
    { id:'type', now:'日にちと、直す所の数だけが大きい。', facts:S2,
      ask:'離れて見ても、「何日か」と「直す所がいくつか」が読める、作業場の壁の[[予定表]]のような字にします。角のすっきりしたゴシック1種類だけで、大きさと太さの差で見せます。日にちの数字と、直す所の数だけを、いちばん太く大きくしてください。棒の中は、家の名前を太く、作業の名前をふつうの太さにして、1行に並べます。説明の字は小さくしますが、細くはしません。',
      mine:'大きくする2つ＝「いつ」と「あといくつ」。ほかは大きくしない。',
      uses:[['color-typography/jpfont', 'Zen Kaku Gothic New', '太さの種類が多いので、1つの書体だけで、数字と説明の差を付けられます。', '.hibi']] },
    { id:'color', now:'画面の部品は墨と灰。色は、家に塗る色だけ。', facts:S3,
      ask:'[[塗る色]]が主役に見える画面にします。文字・線・ボタンは、墨と灰だけ。色は、[[4軒の家]]に塗る色だけに使い、その家の棒・色の名札・旗を、同じ色でそろえます。棒は、洗いから上塗りへ進むほど、同じ色を濃くしてください。塗り重ねる回数が、そのまま見えます。赤は、直す所だけに使います。直す所は、色だけでなく「!」の印と文でも伝えます。棒を選んだ時は、置ける所を、その家の色でうすくぬります。',
      mine:'家の色＝品物や行き先の色（路線、教室、店）。部品に色を使わない決まりは、残す。',
      uses:[['dataviz/basic', '凡例', '家の絵の下の、色の名札が凡例です。棒にも家の名前を書いたので、見くらべずに読めます。', '.mati'],
        ['accessibility/color', '色だけで伝えない', '直す所は、赤と「!」と文の3つで知らせます。', '.naosu']] },
    { id:'art', now:'土曜の夕方の、4軒の姿。間に合わない家は、足場が赤い。', facts:S4,
      ask:'予定を動かすと[[現場]]がどうなるかを、上の絵で見せます。4軒を、形のちがう家として正面から描き、同じ地面の線に並べます。壁だけに、土曜の夕方までに終わる塗りの濃さで色を付けてください。屋根・窓・戸は、墨と白です。足場をはずす日が来週の家と、間に合わない家には、足場を重ねます。間に合わない家の足場は、赤にします。中塗りと上塗りの棒は、右はしを、刷毛で塗り終えたようなぎざぎざにします。',
      mine:'家の絵＝予定どおりに終わった時の、出来上がりの姿（会場、畑、棚）。飾りの絵にしない。',
      uses:[['motion-3d/ui', '家族の水が埋めていく棚', '借りたのは、決めた事の結果が、絵の中の物の姿で見える所です。棒を動かすと、壁と足場が変わります。', '.mati']] },
    { id:'move', now:'棒が、ますにぴたっとはまる。間に合うと、足場がはずれる。', facts:S5, at:'.ba', show:(S) => S.play(),
      ask:'[[棒]]を動かした時に、はまった手ごたえと、その結果が分かる動きにします。移す棒は、今の場所から新しい場所へまっすぐ動き、近くでいちど遅くなってから、最後のすき間をぴたっと詰めます。はね返りは付けません。マウスで引いている間は、ますの近くで重くなり、行き先のますを墨の枠で囲みます。期限に間に合うようになった家では、同時に、足場が上からはずれていきます。ほかの棒は動かしません。',
      mine:'足場がはずれる動き＝「これで間に合う」と分かる変化。例「準備が済んだ会場に、あかりがつく」',
      tries:[['もう一度動かす', (S) => S.play()]],
      uses:[['motion-machines/ui', '掛け金がはまる並べ替え', '借りたのは、入れる所の近くで重くなり、吸い寄せられてはまる所です。', '.ba'],
        ['motion-math/ui', 'スナップと吸い付き', 'いちばん近い日へ、四捨五入で合わせています。', '.bo.w3']] },
    { id:'done', now:'直す所が残っていれば止める。引かなくても、ボタンとキーで動かせる。', facts:S6, open:(S) => S.mada(),
      ask:'直し忘れたまま[[5人]]に送ってしまわない画面にします。直す所が残っている時に「知らせる」を押したら、数を言って、1つめの棒を選びます。置ける所が無い棒では、先に何をすればよいかを言います。移すたびに「元にもどす」を出してください。知らせた後にまた動かしたら、予定が変わった人の数をボタンに出し、その人だけに知らせます。マウスで引けない人のために、行き先のボタンと矢印キーでも、同じ事ができるようにします。',
      mine:'知らせる相手は「変わった人だけ」。全員に毎回送ると、読まれなくなる。',
      changes:[['置ける所がない', '.ugo', '次にする事を言う', (S) => S.nai()], ['直し終えた', '.naosu', '0になった時の文', (S) => S.naosita()], ['知らせた後', '.siru', '同じ事を2回送らせない', (S) => S.okuru()]],
      tries:[['残ったまま押す', (S) => S.mada(), '.siru']],
      uses:[['accessibility/keyboard', 'ドラッグの代わり', 'マウスで引けなくても、ボタンか矢印キーで移せます。', '.ugo'],
        ['ux-writing/buttons', '取り消し（元に戻す）', '移すたびに出るので、ためしに動かしてみることができます。', '.ugo']] },
  ],
  fixes:[
    ['全員の仕事が同じ色の棒で並び、どこがおかしいのか、自分でさがすことになる。', '板の上に「直す所」の数と文を出してください。「だれの・何日に・何が起きているか」を1行で書き、押すと、その棒が選ばれるようにします。棒の色は[[家]]ごとに決めた色、直す所だけに赤い「!」を付けます。'],
    ['スマホで横に長い表になり、右へ送らないと、週の後半が見えない。', 'スマホでは、縦と横を入れかえてください。列が5人、行が6日です。棒は縦に伸ばし、字を縦書きにして、1週間が横に送らずに見えるようにします。移す先は、画面の下に付いてくるボタンで選びます。'],
  ],
  recipe:[['板', '5行×6列。1行65px、スマホは1日84px'], ['重なり', '棒を半分の太さにして並べる。スマホは、その人の列を広げる'], ['棒の濃さ', '白・20%・55%・100%'], ['動き', '0.36秒。最後の8%で、ぴたっと詰める'], ['色', '墨 #22262a、灰 #eceeed、赤 #c8201c と、家の4色'], ['書体', 'Zen Kaku Gothic New']],
  reduce:'棒はすぐ新しい場所に替わり、足場も、すぐ消えた形になります。',
  prompt:`${S_NERAI}[[家の壁を塗る、5人の小さな店（架空）]]の、1週間の進行表です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：上から、4軒の家の絵、直す所の文、5人×6日の板、知らせるボタン。人が行、日が列。同じ日に2つある人は、棒を半分の太さで上下に並べる。スマホは縦と横を入れかえる。
・見せ方：部品は墨と灰だけ。色は家に塗る色だけで、作業が進むほど濃くする。足場をはずす日は、旗と縦の点線。
・動き：棒は、ますの近くで遅くなり、ぴたっとはまる。期限に間に合うと、絵の中の足場が上からはずれる。
・終わり方：直す所が0になったら、5人に知らせる。後から動かしたら、変わった人だけに知らせる。
・入れない物：横に送る表、仕事ごとのカード、人の丸い写真。
【中身】
${XS.list(S1)}
【文字】
${XS.list(S2)}
【色】
${XS.list(S3)}
【絵】SVG で描く
${XS.list(S4)}
【動き】
${XS.list(S5)}
【状態】
${XS.list(S6)}`,
  code:`<!-- このまま .html として保存すると動く。棒を押すと置ける所に色が付き、押すとそこへはまる -->
<style>
body{ margin:0; padding:20px; font:500 15px/1.5 "Zen Kaku Gothic New", sans-serif; color:#22262a; }
#ita{ position:relative; display:grid; grid-template:repeat(3, 64px) / repeat(6, 1fr); max-width:760px; border-bottom:1px solid #22262a; }
#ita i{ border-top:1px solid #22262a; border-left:1px solid #b9bfc2; font-style:normal; }
#ita i.ok{ background:#c9d5de; box-shadow:inset 0 0 0 3px #fff, inset 0 0 0 5px #3f6685; cursor:pointer; }
.bo{ position:absolute; left:calc(var(--s) * 100% / 6 + 4px); width:calc(var(--n) * 100% / 6 - 7px); top:calc(var(--r) * 100% / 3 + 5px); height:54px;
  border:0; background:var(--c); color:#fff; font:700 15px "Zen Kaku Gothic New", sans-serif; word-break:keep-all; cursor:pointer; }
.bo.on{ outline:3px solid #22262a; outline-offset:1px; } .bo.ng{ box-shadow:inset 8px 0 #c8201c; }
</style>
<p id="sirase" role="status"></p><div id="ita"></div><p>行＝戸川・真壁・水口　列＝12日から17日。白浜は、16日の朝に足場をはずす。</p>
<script>
const HITO = ['戸川', '真壁', '水口'];
// r = だれ, s = 何番目の日から, n = 何日, lim = この日より前に終わらせる
const bo = [{ na:'白浜 上塗り', r:0, s:3, n:2, lim:4, c:'#3f6685' }, { na:'大谷 上塗り', r:2, s:3, n:2, lim:5, c:'#7a4a2c' }, { na:'西村 下塗り', r:1, s:1, n:2, lim:6, c:'#547a5e' }];
const okeru = (b, r, s) => s + b.n <= b.lim && !bo.some((o) => o !== b && o.r === r && o.s < s + b.n && s < o.s + o.n);   // そこに置いてよいか
let ima = null;
for (let r = 0; r < 3; r++) for (let d = 0; d < 6; d++){ const m = document.createElement('i'); m.style.gridArea = (r + 1) + '/' + (d + 1); m.dataset.r = r; m.dataset.d = d; m.onclick = () => utusu(r, d); ita.append(m); }
bo.forEach((b) => { b.el = document.createElement('button'); b.el.className = 'bo'; b.el.textContent = b.na; b.el.style.setProperty('--n', b.n); b.el.style.setProperty('--c', b.c);
  b.el.onclick = () => { ima = ima === b ? null : b; kaku(); };
  b.el.onkeydown = (e) => { const v = { ArrowLeft:-1, ArrowRight:1 }[e.key]; if (v){ e.preventDefault(); ima = b; utusu(b.r, b.s + v); } }; ita.append(b.el); });
function kaku(){
  bo.forEach((b) => { b.el.style.setProperty('--r', b.r); b.el.style.setProperty('--s', b.s); b.el.classList.toggle('on', b === ima); b.el.classList.toggle('ng', b.s + b.n > b.lim); });
  document.querySelectorAll('#ita i').forEach((m) => { let ok = false; if (ima) for (let k = 0; k < ima.n; k++) ok = ok || (m.dataset.d - k >= 0 && okeru(ima, +m.dataset.r, m.dataset.d - k)); m.classList.toggle('ok', ok); });
  const n = bo.filter((b) => b.s + b.n > b.lim).length;
  sirase.textContent = n ? '直す所が、' + n + 'つあります。' : '期限すぎは、ありません。';
}
function utusu(r, d){
  if (!ima) return; const b = ima; let s = Math.max(0, d); while (s > d - b.n + 1 && s > 0 && !okeru(b, r, s)) s--;
  if (!okeru(b, r, s)) return; const a = b.el.getBoundingClientRect(); b.r = r; b.s = s; ima = null; kaku(); const z = b.el.getBoundingClientRect(), x = a.left - z.left, y = a.top - z.top;
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) b.el.animate([{ transform:'translate(' + x + 'px,' + y + 'px)', easing:'ease-out' }, { transform:'translate(' + x * .08 + 'px,' + y * .08 + 'px)', offset:.7, easing:'ease-in' }, { transform:'none' }], 360);   // 近くで遅くなり、最後にぴたっと詰める
}
kaku();
<\/script>`,
});

/* ---------- 問い合わせの対応 ---------- ミシンの会社の相談窓口。待っている人を、約束の時刻が近い順に。ミシンの絵の部品を選ぶと、その部品の定型文が出る。送ると、返事の下をミシンが縫っていき、縫い終わると完了 */
const T_IMA = 13 * 60 + 20, T_YAKU = 240, KISYU = { m30:['はじめ30', '軽くて小さい'], m55:['もめん55', 'ふだん着向き'], m80:['あつぬの80', '厚い布向き'] };
const BUHIN = { ito:'糸の調子', hari:'針', osae:'押さえ', bobin:'ボビン', pedal:'ペダル', hontai:'本体' };
const TEIKEI = {   // 部品ごとの定型文。{k} は機種の名前に替わる。【　】は、書く人が埋める
  ito:[['上糸をかけ直す', '裏で糸が輪になる時は、上糸のゆるみが多いです。押さえを上げて、上糸をはじめからかけ直してください。'], ['調子を合わせる', '{k}で【布の名前】を縫う時は、糸の調子のダイヤルを【数字】に合わせてください。']],
  hari:[['布に合う針を選ぶ', '【布の名前】には、【番号】番の針をおすすめします。取りかえる時は、電源を切ってください。'], ['針を付け直す', '針の平らな面を後ろに向け、いちばん奥まで入れてください。']],
  osae:[['押さえを外す', '電源を切り、押さえの後ろの黒いボタンを押すと外れます。']],
  bobin:[['ボビンを入れ直す', 'ボビンは、糸が左回りに出る向きで入れ、糸をみぞにかけてください。']],
  pedal:[['つなぎ目を見る', 'ペダルの線が、{k}の右がわに、奥まで入っているかを見てください。']],
  hontai:[['説明書を送る', '{k}の説明書を、【郵便かメールか】でお送りします。'], ['修理の品が戻る日', 'お預かりしている{k}は、【日にち】に発送します。']] };
const TOI = [   // 名前, 機種, 部品, 受けた時刻, 用件, 担当, やり取り（だれ, 時刻, 文）
  ['織田 みつ', 'm55', 'ito', '9:35', '裏で糸が輪になる', '', [[0, '9:35', '先週から、縫うと布の裏で糸がもつれて、輪のようになります。糸は新しい物に替えました。どこを直せばよいでしょうか。']]],
  ['柏木 ゆい', 'm80', 'hari', '9:50', '厚い布で針が折れる', '木島', [[0, '9:12', 'デニムのすそを縫うと、針が折れます。'], ['木島', '9:30', '針のふくろに書いてある番号を、教えていただけますか。'], [0, '9:50', '11番と書いてあります。布は、デニムを3枚重ねています。']]],
  ['真野 とも', 'm30', 'bobin', '10:20', '下糸が出てこない', '早瀬', [[0, '10:20', 'ボビンを入れて縫っても、下の糸が出てきません。上の糸だけで、縫い目になりません。']]],
  ['長岡 えい', 'm55', 'hontai', '10:45', '説明書をなくした', '', [[0, '10:45', '引っこしで説明書をなくしました。もう一度いただくことはできますか。']]],
  ['平井 なな', 'm80', 'osae', '11:05', '押さえが外れない', '木島', [[0, '11:05', 'ファスナー用の押さえに替えたいのですが、今の押さえの外し方が分かりません。']]],
  ['小松 れん', 'm30', 'pedal', '11:30', 'ふんでも動かない', '', [[0, '11:30', 'ペダルをふんでも動きません。電源のあかりは、ついています。']]],
  ['川端 みお', 'm80', 'hontai', '12:10', '修理が終わる日', '水森', [[0, '12:10', '8月30日に修理に出しました。いつごろ戻りますか。']]],
  ['谷 しほ', 'm55', 'ito', '12:45', 'タオルを縫いたい', '', [[0, '12:45', 'タオルでぞうきんを縫いたいです。糸の調子は、いくつにすればよいですか。']]],
].map(([na, ki, bu, at, ken, tan, yari], i) => { const [h, m] = at.split(':').map(Number); return { id:'t' + i, na, sei:na.split(' ')[0], ki, bu, at, ken, tan, yari, nokori:h * 60 + m + T_YAKU - T_IMA }; });
const WATASI = '木島', TANTO = [WATASI, '早瀬', '水森'], jikan = (m) => m >= 60 ? `${floor(m / 60)}時間${m % 60 ? m % 60 + '分' : ''}` : m + '分';
const MISIN = `<path class="i" d="M34 110q-8 0-8-8V46q0-16 16-16h190q18 0 18 18v102h-56v-48q0-12-12-12H98q-6 0-6 6v6q0 8-8 8ZM26 150h226q10 0 10 10v18q0 8-8 8H24q-8 0-8-8v-18q0-10 10-10ZM34 186v6h20v-6M176 186v6h20v-6"/><path class="i" d="M250 50h5q7 0 7 7v32q0 7-7 7h-5"/><path class="i t" d="M255 60h7M255 68h7M255 76h7M255 84h7M92 34v56M112 80h70M96 162h152M44 154h36v24H44ZM42 150v-3h42v3"/>
  <path class="i t" d="M196 30V4M186 9h20M186 27h20M189 9v18M203 9v18M189 13l14 3M189 18l14 3M189 23l10 2M189 12q-34 0-69 10M120 30v-9M120 22q-30 0-40 14M80 38v34M80 52l-7-5"/><path class="i t" d="M28 146h70q14 0 18-5t14-4"/><circle class="i t" cx="164" cy="56" r="14"/><circle class="i t" cx="164" cy="56" r="4"/><path class="i t" d="M164 52v-7M164 38v-3M178 42l2-2M150 42l-2-2M182 56h3M146 56h-3"/><circle class="i t" cx="212" cy="52" r="4"/><circle class="i t" cx="228" cy="52" r="4"/><path class="i t" d="M206 66h28M212 100h20v9h-20ZM222 109v9"/><path class="i t m5" d="M106 44h30v22h-30ZM111 60l4-9 4 9 4-9 4 9 4-9"/><path class="i t m8" d="M16 160H4v18h12M8 178v14M14 192H3"/>
  <g data-b="ito"><circle class="i" cx="58" cy="60" r="10"/><path class="i t" d="M58 60v-7M58 45v-3M69 49l2-2M47 49l-2-2M43 60h-3"/></g><g data-b="hari"><path class="i" d="M57 110h10v8H57Z"/><path class="i t" d="M67 114h6M62 118v26M62 144l-1-6h2Z"/></g><g data-b="osae"><path class="i" d="M44 110v18"/><path class="i t" d="M44 112h-9M38 128h12v6l8 4v4H34q-2-8 4-10Z"/></g><g data-b="bobin"><circle class="i t" cx="62" cy="166" r="8"/><circle class="i t" cx="62" cy="166" r="2.500"/><path class="i t" d="M56 163q6-4 12 0M56 169q6 4 12 0"/></g><g data-b="pedal"><path class="i t" d="M262 168q22 0 14 17"/><path class="i" d="M204 209h64l12-20q2-4-3-4h-52q-5 0-8 4Z"/><path class="i t" d="M224 191h48M220 197h48M216 203h48"/></g><circle class="wa1" r="20"/>`;
const MBASYO = { ito:[58, 60, 19], hari:[62, 128, 21], osae:[43, 126, 20], bobin:[62, 166, 16], pedal:[242, 191, 20], hontai:[164, 56, 24] };
const toHTML = `<div class="wa">
  <header class="ue" data-box><p class="mise">つばきミシン 相談窓口</p><p class="ima">2027年9月6日（${wd(2027, 9, 6)}）　いま13:20</p></header>
  <section class="retu" aria-label="返事を待っている人" data-box>
    <h3><span>返事を待つ人</span> <b><output></output></b><span>人</span></h3><p class="yak">約束は、受けてから4時間以内。きょう返事をした人 <output></output>人</p>
    <fieldset class="sibo"><legend class="sr-only">だれの担当を見るか</legend>${[['all', '全部'], ['me', 'わたし'], ['none', '担当なし']].map(([k, t], i) => `<label><input type="radio" name="ID-f" value="${k}"${i ? '' : ' checked'}><span>${t} <output></output></span></label>`).join('')}</fieldset>
    <ul class="hito"></ul>
  </section>
  <p class="kekka" hidden><output></output><button type="button"><output>元にもどす</output></button></p>
  <section class="yari" aria-label="やり取り" data-box><div class="kao"><h5><output></output> さん</h5><p class="tan"><label for="ID-t">担当</label><select id="ID-t"><option value="">なし</option>${TANTO.map((t) => `<option value="${t}">${t}${t === WATASI ? '（わたし）' : ''}</option>`).join('')}</select></p></div><ol class="fumi"></ol></section>
  <section class="misin" aria-label="機種と定型文" data-box><h5><output></output></h5><p class="setu"><output></output></p><div class="e" data-pic="ミシンの線画"><svg viewBox="0 0 290 214" aria-hidden="true">${MISIN}</svg></div>
    <fieldset class="bu"><legend>どこの話ですか</legend><div>${Object.entries(BUHIN).map(([k, t]) => `<label><input type="radio" name="ID-b" value="${k}"><span>${t}</span></label>`).join('')}</div></fieldset>
    <p class="mida">入れる文を選ぶ</p><p class="tome" hidden><output></output></p><ul class="tei"></ul></section>
  <form class="hen" novalidate data-box><p class="lab"><label for="ID-h">返事</label></p><textarea id="ID-h" rows="8" aria-describedby="ID-e ID-a"></textarea><div class="nui" aria-hidden="true"></div>
    <div class="naka"><p class="ana" id="ID-a"><output></output></p><button type="submit" class="go"><output>送って、完了にする</output></button></div><p class="err" id="ID-e" role="alert" hidden></p>
    <p class="kawari" hidden><output></output><button type="button">わたしが替わる</button></p></form>
  <section class="kara" hidden><h5><output></output></h5><p><output></output></p><button type="button" hidden><output></output></button></section>
  <footer><p>会社・人・機種は架空です。答えの文も、この画面のために書いた物です。</p></footer></div>`;

function toiawase(S){
  font('M+PLUS+1p:wght@400;500;700;800');
  const { $, $$, nar, data:D } = S; if (!D.f) Object.assign(D, { f:'all', id:'t0', done:[], tan:Object.fromEntries(TOI.map((t) => [t.id, t.tan])), draft:{}, bu:{}, okuri:{}, last:null, off:false });
  ids(S);
  const ta = $('textarea'), er = $('.err'), sl = $('select'), nui = $('.nui'), go = $('.go'), T = (id) => TOI.find((t) => t.id === id), now = () => T(D.id);
  const machi = () => TOI.filter((t) => !D.done.includes(t.id)), F = { all:() => true, me:(t) => D.tan[t.id] === WATASI, none:(t) => !D.tan[t.id] }, L = () => machi().filter(F[D.f]);
  let okuru = false; const hoka = (t) => !!D.tan[t.id] && D.tan[t.id] !== WATASI;
  const row = new Map(TOI.map((t) => { const li = document.createElement('li'); li.dataset.k = t.id; li.innerHTML = `<button type="button"><b><output aria-live="off">${t.na}</output></b><span class="no"><output aria-live="off">あと${jikan(t.nokori)}</output></span><span class="ke"><output aria-live="off">${t.ken}</output></span><span class="tn"><output aria-live="off"></output></span></button>`; if (t.nokori <= 30) li.classList.add('isogu'); return [t.id, li]; }));
  const ANA = /【[^】]*】/g, ana = () => ta.value.match(ANA) || [];
  /* 縫い目：1目12px。送っている間、針が上下しながら右へ進む */
  function seam(k){
    const W = nui.clientWidth || 380, n = floor(W / 12), x = k * W, up = k > 0 && k < 1 ? abs(Math.sin(k * n * Math.PI / 2)) * 9 : 9;   // 針は、返事の欄とボタンの間（44px）の中だけで動く
    nui.innerHTML = `<svg viewBox="0 0 ${W} 44" width="${W}" height="44"><path class="s0" d="M0 36H${W}"/>${k > 0 ? `<path class="s1" d="${Array.from({ length:floor(x / 12) }, (_, i) => `M${i * 12 + 2} 36h8`).join('')}"/>` : ''}${k > 0 && k < 1 ? `<g transform="translate(${x.toFixed(1)} ${(10 - up).toFixed(1)})"><path class="n1" d="M-3 0h6v14h-6Z"/><path class="n2" d="M-1.500 14h3L0 30Z"/></g>` : ''}</svg>`;
  }
  function paintList(){
    const A = machi(), Q = L(); $('h3 output').textContent = A.length; $('.yak output').textContent = 5 + D.done.length; [...$$('.sibo output')].forEach((o, i) => { o.textContent = A.filter(F[['all', 'me', 'none'][i]]).length; });
    row.forEach((li, id) => { const b = li.firstChild, on = id === D.id && Q.includes(T(id)); li.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); li.querySelector('.tn output').textContent = (D.draft[id] && !on ? '書きかけ　' : '') + (D.tan[id] ? D.tan[id] + (D.tan[id] === WATASI ? '（わたし）' : '') : '担当なし'); });
    const ul = $('.hito'), N = Q.map((t) => row.get(t.id)); if (N.length !== ul.children.length || N.some((n, i) => ul.children[i] !== n)) ul.replaceChildren(...N);
  }
  function paintTei(){ const t = now(), b = D.bu[t.id] || t.bu, [x, y, r] = MBASYO[b], w = hoka(t); $('.misin').classList.toggle('dame', w); $('.tome').hidden = !w; $('.tome output').textContent = w ? `${D.tan[t.id]}さんの担当なので、入れられません。` : ''; $$('.bu input').forEach((i) => { i.checked = i.value === b; }); const c = $('.wa1'); if (c){ c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r); } $$('.misin g[data-b]').forEach((g) => g.classList.toggle('on', g.dataset.b === b));
    $('.tei').replaceChildren(...TEIKEI[b].map(([n, s], i) => { const li = document.createElement('li'); li.innerHTML = `<button type="button" data-i="${i}"${w ? ' aria-disabled="true"' : ''}><b><output aria-live="off">${n}</output></b><span><output aria-live="off">${s.replace('{k}', KISYU[t.ki][0])}</output></span></button>`; return li; })); }
  const paintAna = () => { const a = ana(); $('.ana output').textContent = a.length ? `埋める所が、あと${a.length}つ。${a.join('')}` : ''; };
  function paint(){
    paintList(); const Q = L(), t = now(), ok = Q.includes(t), kara = !ok; ['.yari', '.misin', '.hen'].forEach((q) => { $(q).hidden = kara; }); $('.kara').hidden = !kara; $('.wa').classList.toggle('karappo', kara);
    const k = $('.kekka'); k.hidden = !D.last; if (D.last) k.firstChild.textContent = `${T(D.last).sei}さんへ送って、完了にしました。`;
    if (kara){ const n = machi().length, b = $('.kara button'); $('.kara h5 output').textContent = n ? D.f === 'me' ? 'わたしの担当は、終わりました。' : '担当なしの人は、いません。' : '返事を待つ人は、いません。'; $('.kara p output').textContent = n ? `ほかに、${n}人が待っています。` : `きょうは、${5 + D.done.length}人に返事をしました。`; b.hidden = !n; b.firstChild.textContent = '全部の人を見る'; return; }
    $('.kao h5 output').textContent = t.na; sl.value = D.tan[t.id]; sl.firstElementChild.disabled = false;
    $('.fumi').replaceChildren(...[...t.yari, ...(D.okuri[t.id] || [])].map(([who, at, s]) => { const li = document.createElement('li'); li.className = who ? 'uti' : ''; li.innerHTML = `<p class="da"><output aria-live="off">${who ? '相談窓口 ' + who : t.sei + 'さん'}　${at}</output></p><p class="bun"><output aria-live="off">${esc(s)}</output></p>`; return li; }));
    $('.misin h5 output').textContent = KISYU[t.ki][0]; $('.setu output').textContent = KISYU[t.ki][1]; $('.misin svg').setAttribute('class', t.ki); paintTei();
    const w = hoka(t); ta.value = D.draft[t.id] || ''; ta.disabled = go.disabled = w; $('.hen').classList.toggle('kagi', w); $('.kawari').hidden = !w; if (w) $('.kawari output').textContent = `${D.tan[t.id]}さんが担当しています。返事が2通とどかないように、ここは書けません。`;
    paintAna(); seam(0);
  }
  const quiet = () => { er.hidden = true; ta.removeAttribute('aria-invalid'); }, bad = (s) => { er.textContent = s; er.hidden = false; ta.setAttribute('aria-invalid', 'true'); };
  const pickAna = () => { const m = ta.value.search(/【[^】]*】/); ta.focus({ preventScroll:true }); if (m >= 0){ ta.setSelectionRange(m, ta.value.indexOf('】', m) + 1); } else ta.setSelectionRange(ta.value.length, ta.value.length); return m >= 0; };
  const miseru = () => { if (!nar) return; const top = parseFloat(getComputedStyle(S.root.parentNode).getPropertyValue('--xs-top')) || 0, y = ($('.kekka').hidden ? $('.yari') : $('.kekka')).getBoundingClientRect().top - top; if ($('.kara').hidden || y < 0) scrollBy({ top:y, behavior:S.still ? 'auto' : 'smooth' }); };
  const open = (id) => { if (okuru) return; quiet(); D.id = id; D.last = null; paint(); S.say(`${now().na}さん。${now().ken}`); };
  S.on($('.hito'), 'click', (e) => { const b = e.target.closest('button'); if (b && !okuru){ open(b.parentNode.dataset.k); miseru(); } });
  S.on('.sibo input', 'change', (e) => { if (okuru) return; D.f = e.target.value; D.last = null; quiet(); if (!L().includes(now()) && L().length) D.id = L()[0].id; paint(); });
  S.on(sl, 'change', () => { quiet(); D.tan[D.id] = sl.value; paint(); S.say(`${now().sei}さんの担当を、${sl.value || 'なし'}にしました。`); });
  S.on('.kawari button', 'click', () => { D.tan[D.id] = WATASI; paint(); ta.focus({ preventScroll:true }); });
  S.on('.bu input', 'change', (e) => { D.bu[D.id] = e.target.value; paintTei(); });
  S.on('.misin g[data-b]', 'click', (e) => { D.bu[D.id] = e.currentTarget.dataset.b; paintTei(); });
  function ireru(i, demo){
    const t = now(), [, s] = TEIKEI[D.bu[t.id] || t.bu][i], x = s.replace('{k}', KISYU[t.ki][0]); if (ta.disabled) return $('.kawari button').focus({ preventScroll:true });
    quiet(); ta.value = ta.value.trim() ? ta.value.replace(/\s*$/, '\n') + x : `${t.sei}さま\nつばきミシン相談窓口の${WATASI}です。\n${x}`; D.draft[t.id] = ta.value; paintAna(); return demo || pickAna();
  }
  S.on($('.tei'), 'click', (e) => { const b = e.target.closest('button'); if (b && !okuru){ ireru(+b.dataset.i); S.say(ana().length ? `文を入れました。埋める所が、${ana().length}つあります。` : '文を入れました。'); if (nar) $('.lab').scrollIntoView({ block:'center', behavior:S.still ? 'auto' : 'smooth' }); } });
  S.on(ta, 'input', () => { quiet(); D.draft[D.id] = ta.value; if (!ta.value) delete D.draft[D.id]; paintAna(); });
  const osimai = () => { const t = now(), Q = L(), i = Q.indexOf(t); okuru = false; go.firstChild.textContent = '送って、完了にする'; ta.readOnly = false;
    flip(S, '.hito li', () => { D.okuri[t.id] = [[WATASI, '13:20', ta.value.trim()]]; D.mae = { tan:D.tan[t.id], id:t.id, bun:ta.value }; D.tan[t.id] = WATASI; D.done.push(t.id); delete D.draft[t.id]; D.last = t.id; const n = Q[i + 1] || Q[i - 1]; if (n) D.id = n.id; paint(); }, .35); S.say(`${t.sei}さんへ送って、完了にしました。${L().length ? `次は、${now().na}さんです。` : ''}`); miseru(); };
  const kireta = () => { okuru = false; ta.readOnly = false; go.firstChild.textContent = '送って、完了にする'; bad('電波が切れて、送れませんでした。返事は残っています。もう一度押してください。'); };
  function send(){
    if (okuru) return; quiet(); const v = ta.value.trim(), a = ana(), done = S.has('done');
    if (!v){ if (done){ bad(`返事が空です。${nar ? '上' : '右'}の「入れる文を選ぶ」から選ぶか、ここに書いてください。`); ta.focus({ preventScroll:true }); } return; }
    if (a.length){ if (done) bad(`${a[0]}が、まだ埋まっていません。ここに書いてから送ってください。`); pickAna(); return; }
    okuru = true; ta.readOnly = true; go.firstChild.textContent = '送っています'; const stop = !navigator.onLine;
    S.tween(1.2, (k) => { if (stop && k > .45){ if (okuru) kireta(); return; } if (okuru){ seam(k); if (k >= 1) osimai(); } }, (k) => k);
  }
  S.on('.hen', 'submit', (e) => { e.preventDefault(); send(); });
  S.on('.kekka button', 'click', () => { const M = D.mae; flip(S, '.hito li', () => { D.done = D.done.filter((x) => x !== M.id); delete D.okuri[M.id]; D.tan[M.id] = M.tan; D.draft[M.id] = M.bun; D.id = M.id; D.last = null; if (!F[D.f](T(M.id))){ D.f = 'all'; $$('.sibo input')[0].checked = true; } paint(); }, .35); S.say('もどしました。書いた返事は、欄に残っています。'); ta.focus({ preventScroll:true }); });
  S.on('.kara button', 'click', () => { D.f = 'all'; $$('.sibo input')[0].checked = true; if (!L().includes(now()) && L().length) D.id = L()[0].id; paint(); });
  const zero = () => { if (S._flip) S._flip(); okuru = false; ta.readOnly = false; go.firstChild.textContent = '送って、完了にする'; Object.assign(D, { f:'all', id:'t0', done:[], tan:Object.fromEntries(TOI.map((t) => [t.id, t.tan])), draft:{}, bu:{}, okuri:{}, last:null }); $$('.sibo input')[0].checked = true; quiet(); paint(); };
  S.play = () => { zero(); ireru(0, true); send(); };
  S.ana = () => { zero(); D.id = 't1'; paint(); ireru(0); send(); };
  S.kagi = () => { zero(); D.id = 't2'; paint(); };
  S.kire = () => { zero(); ireru(0, true); seam(.45); kireta(); };
  S.sora = () => { zero(); send(); };
  S.owari = () => { zero(); D.done = ['t1', 't4']; D.f = 'me'; $$('.sibo input')[1].checked = true; paint(); };
  $$('.sibo input').forEach((i) => { i.checked = i.value === D.f; }); S.onStep(() => { quiet(); seam(0); }); paint();
}
/* 頼み方の文：toiawase */
const O_NERAI = '[[ミシンの相談窓口]]で、約束の時刻が近い人から順に、定型文を直して、まちがいのない返事を送れる画面にします。';
const O1 = [
  ['画面の文字', '「[[つばきミシン 相談窓口]]」「2027年9月6日（月） いま13:20」「返事を待つ人 8人」「約束は、受けてから4時間以内。きょう返事をした人 5人」「全部 8」「わたし 2」「担当なし 4」「会社・人・機種は架空です。答えの文も、この画面のために書いた物です。」'],
  ['待っている人（名前・機種・部品・受けた時刻・用件・担当）', TOI.map((t) => `${t.na}　${KISYU[t.ki][0]}　${BUHIN[t.bu]}　${t.at}　${t.ken}　${t.tan || 'なし'}`)],
  ['機種の名前の下', Object.values(KISYU).map(([n, s]) => `${n}＝${s}`).join('、')],
  ['織田さんの文', TOI[0].yari[0][2]],
  ['ほかの7人の文', '用件に合う仮の文でよい。柏木さんは、木島の返事をはさんで3通'],
  ['部品ごとの定型文', Object.entries(TEIKEI).map(([k, L]) => `${BUHIN[k]}：${L.map(([n, x]) => `「${n}」${x.replace('{k}', '（機種）')}`).join('')}`)],
  ['入れた時の頭', '「織田さま」、改行、「つばきミシン相談窓口の木島です。」、改行、選んだ文'],
  ['計算', 'あと何分＝受けた時刻＋4時間−13:20。織田さんは「あと15分」'],
  ['スマホ', '待つ人、やり取り、ミシンと定型文、返事の順に、縦1列'],
];
const O2 = [['書体', 'M PLUS 1p の400・500・700・800'], ['大きさ', '「8」48px、名前と機種の名前26px、手紙の文16px（行の高さ29px）、返事15px、ほかは13〜14px'], ['太さ800', '人数、名前、機種、残り30分以内の「あと15分」']];
const O3 = [['つばきの赤', '#8e1237。右の面、「送って、完了にする」、残り30分以内'], ['うすい灰桃', '#f5eff1。左の面'], ['墨', '#2a1d22。文字と、選んだ人の行']];
const O4 = [['ミシン', 'SVG。白い線だけ、太さ2.6pxと1.5px。左に針と押さえ、左上にダイヤル、針の下にボビン、上に糸巻き、右下にペダル'], ['印', '半径16〜30pxの白い丸。中は白22%'], ['縫い目', '長さ8px・すき間4pxの点線']];
const O5 = [['縫う', '1.2秒、同じ速さ。1目12px。針は9px上下する'], ['一覧', '0.35秒で上へ詰まる']];
const O6 = [
  ['返事が空', '「返事が空です。右の「入れる文を選ぶ」から選ぶか、ここに書いてください。」'], ['【　】が残っている', '「【布の名前】が、まだ埋まっていません。ここに書いてから送ってください。」'],
  ['ほかの人の担当', '「早瀬さんが担当しています。返事が2通とどかないように、ここは書けません。」と「わたしが替わる」。定型文の札は枠だけに'], ['電波が切れた', '「電波が切れて、送れませんでした。返事は残っています。もう一度押してください。」'],
  ['送った後', '「織田さんへ送って、完了にしました。」と「元にもどす」'], ['一覧が空', '「わたしの担当は、終わりました。」「ほかに、6人が待っています。」と「全部の人を見る」'],
];
IT.toiawase = XS.item({
  cls:'mx-x-work-toiawase', name:'問い合わせの対応：約束の時刻が近い人から、定型文を直して返事をする', en:'Support Inbox',
  head:['問い合わせの対応', '約束の時刻が近い人から、定型文を直して返事をする'],
  kata:['左に[[待っている人]]を、約束の時刻が近い順に。まん中に[[やり取りと返事]]、右に[[品物の絵と定型文]]。', '定型文は、[[品物の絵の部品]]を選ぶと出る。相手の名前と品物の名前は、入れた時にもう入っている。', '人が書く所は【　】で残し、[[全部埋まる]]まで送れない。', '送ると[[次の人]]が開く。1つ前にはもどせる。'],
  tags:['問い合わせ', '返事', '定型文', '担当', '残り時間', 'サポート'],
  desc:'ミシンの会社の、相談窓口の画面です。左に、返事を待つ人が、約束の時刻が近い順に並びます。右のミシンの絵で部品を選ぶと、その部品の定型文が出ます。押すと、相手の名前が入った返事になり、【　】の所だけを書けば送れます。送っている間は、返事の下をミシンの針が縫っていき、縫い終わると次の人が開きます。ほかの人の担当には、返事が2通とどかないように、書けなくしてあります。',
  html:toHTML, build:toiawase,
  steps:[
    { id:'frame', now:'左に待つ人、まん中に手紙と返事、右にミシンと定型文。', facts:O1,
      ask:O_NERAI + '左は待っている人の一覧で、残り時間が短い人から並べます。まん中は、上が相手の手紙、下が返事の欄。右は、機種の名前、ミシンの絵、部品の6つのボタン、その部品の定型文です。人を選ぶと、相談の部品も選ばれます。定型文を押すと、相手の名前と機種を入れて返事の欄へ入れ、もう書いてある時は後ろに足します。まず線と14pxの文字だけで。',
      mine:'ミシンの部品＝相談が分かれる先（部屋、料理、乗り物の部品）。部品ごとの定型文を、自分のよくある答えに書きかえる。',
      uses:[['teamwork/start', '担当者と決める人を分ける', '1人の相談に、担当を1人だけ付けます。だれも付いていない人も、数で分かります。', '.tan'],
        ['automation/ai', '下書き止まり', '定型文は下書きです。送る前に、かならず人が読んで直します。', '.hen']] },
    { id:'type', now:'相手の名前と、手紙の文が主役。', facts:O2,
      ask:'相手の[[手紙]]を、落ち着いて最後まで読める、まっすぐなゴシックにします。待っている人数、相手の名前、機種の名前を、太く大きくして、3つの面の頭にします。手紙の文は、ほかの字より大きくし、行の間を広く取ってください。用件・担当・時刻は小さくします。',
      mine:'手紙の文を広く取る決まりは残す。人数の所は、自分の窓口で「いま残っている数」に。',
      uses:[['color-typography/jpfont', 'M PLUS 1p', '角がまっすぐで、小さい字もつぶれにくい書体です。800の太さで、名前が強く出ます。', '.kao']] },
    { id:'color', now:'右の面だけが赤。まん中は、手紙の白のまま。', facts:O3,
      ask:'「読む所」と「答えをさがす所」が、色で分かれて見えるようにします。右の面は、会社の色の[[つばきの赤]]1色でぬり、字と線は白、定型文だけを白い札にします。まん中は白のまま、左は、うすい灰桃色です。選んだ人の行は、墨でぬって白い字にします。手紙は吹き出しに入れず、上の線だけで分け、窓口からの返事は少し右へ寄せます。',
      mine:'赤い面＝会社の色。広くぬるのは、答えをさがす右の面だけにする。',
      uses:[['color-typography/theory', '60:30:10の法則', '白と灰桃が広く、赤い面が3割ほど、墨は選んだ1行だけです。', '.misin']] },
    { id:'art', now:'どの部品の話かが、絵で分かる。', facts:O4,
      ask:'文だけの相談でも、「どこの話か」を、品物の絵の上で確かめられるようにします。赤い面に、横から見た[[ミシン]]を、白い線だけで描きます。選んだ部品に、白い丸の印を重ねてください。絵の部品を押しても、下のボタンを押しても、同じ部品が選ばれます。返事の欄のすぐ下には、[[縫い目]]の点線を1本引きます。',
      mine:'ミシンの絵＝相談される品物を、線だけで。印を付ける場所は、よく聞かれる所を6つまで。',
      uses:[['prompts/long', 'スクリーンショットに印を付ける', '絵に丸を1つ付けるだけで、「どこの話か」がすぐ伝わります。', '.misin']] },
    { id:'move', now:'送っている間、針が返事の下を縫っていく。', facts:O5, at:'.nui', show:(S) => S.play(),
      ask:'送っている間、「どこまで進んだか」が、[[縫い目]]の長さで分かる動きにします。送るボタンを押すと、返事の欄の下の点線を、小さな針が上下しながら左から右へ進み、通った所だけが赤い縫い目に変わります。縫い終わったら、一覧からその人の行がなくなり、下の行が上へ詰まって、次の人が開きます。縫っている間は、ボタンの字を「送っています」にし、返事は変えられなくします。',
      mine:'縫い目＝進んだ分だけ残る線。例「返事の封筒のふちに、のりが付いていく」。回るだけの輪にしない。',
      tries:[['もう一度送る', (S) => S.play()]],
      uses:[['motion-creatures/ui', '足の波が箱を運ぶ送信の画面', '借りたのは、待つ間の進み具合を、物が進んだ長さで見せる所です。', '.nui'],
        ['motion/enter', 'リストの追加・削除', '終わった人の行がなくなると、下の行が動いて詰まります。', '.hito']] },
    { id:'done', now:'【　】が残ると送れない。担当がちがう人には書けない。', facts:O6, open:(S) => S.ana(),
      ask:'急いでいても、[[まちがった返事]]を送らない画面にします。【　】が残っている間は送れません。欄の下に、あといくつかを出し、押されたら、その【　】を選んで、すぐ書けるようにします。ほかの人が担当の相談では、返事の欄の代わりに、わけと「わたしが替わる」を出します。電波が切れたら、縫い目を途中で止め、書いた返事は消しません。送った後は「元にもどす」で、返事の文も欄へもどします。',
      mine:'【　】に入れる物は、まちがえると困る数字や日にち。自由に書いてよい所には使わない。',
      changes:[['担当がちがう', '.kawari', '書けないわけと、替わる方法', (S) => S.kagi()], ['電波が切れた', '.err', '縫い目が途中で止まる', (S) => S.kire()], ['担当が終わった', '.kara', '次に見る所を出す', (S) => S.owari()]],
      tries:[['空のまま送る', (S) => S.sora(), '.hen']],
      uses:[['web-basics/http', '二重送信を防ぐ', '担当を1人に決め、送っている間はボタンが効きません。返事が2通とどくのを防ぎます。', '.go'],
        ['ux-writing/errors', 'エラーメッセージを組み立てる', '何が起きたか、返事は残っているか、次に何を押すかを、1つの文で言います。', '.hen']] },
  ],
  fixes:[
    ['定型文が長い一覧に並び、さがすうちに、相手が何を聞いていたか忘れてしまう。', '定型文を全部は出さないでください。右に[[品物の絵]]を置き、相談の部品をはじめから選んでおき、その部品の1〜2つだけを出します。相手の手紙は、いつもまん中の上に見えたままにします。'],
    ['左右の吹き出しと丸い顔写真で、友だちとの会話のように見える。', '吹き出しと顔写真はやめて、手紙のように、時刻と文を上から順に並べてください。相手の文も窓口の文も、同じ大きさの字にします。間は細い線だけで分け、窓口の文は、左を32pxあけます。'],
  ],
  recipe:[['3つの面', '左246px、右300px、まん中が残り'], ['手紙の文', '16px、行の高さ29px'], ['縫い目', '1目12px。1.2秒で右のはしまで'], ['色', '赤 #8e1237、灰桃 #f5eff1、墨 #2a1d22'], ['書体', 'M PLUS 1p'], ['印', '選んだ部品に、白い丸を1つ']],
  reduce:'針は動かず、縫い終わった形になって、すぐ次の人が開きます。',
  prompt:`${O_NERAI}[[家庭用ミシンの会社（架空）の、3人の相談窓口]]の、問い合わせの対応の画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：左に待っている人（残り時間が短い順）、まん中に手紙と返事、右にミシンの絵と定型文。
・見せ方：右の面だけを、つばきの赤でぬる。ミシンは白い線だけ。選んだ部品に白い丸の印。手紙は吹き出しにしない。
・定型文：部品を選ぶと、その部品の文だけが出る。押すと、相手の名前と機種が入った返事になる。【　】は人が埋める。
・動き：送っている間、返事の下の点線を、針が左から右へ縫っていく。
・終わり方：縫い終わると一覧から外れ、次の人が開く。「元にもどす」で、返事の文ももどる。
・入れない物：吹き出し、丸い顔写真、回るだけの待ち印、数字だけのカード。
【中身】
${XS.list(O1)}
【文字】
${XS.list(O2)}
【色】
${XS.list(O3)}
【絵】SVG で描く
${XS.list(O4)}
【動き】
${XS.list(O5)}
【状態】
${XS.list(O6)}`,
  code:`<!-- このまま .html として保存すると動く。定型文を入れ、【 】を埋めて送ると、返事の下を針が縫っていく -->
<style>
body{ margin:0; font:14px/1.7 "M PLUS 1p", sans-serif; color:#2a1d22; }
#wa{ display:grid; grid-template-columns:1fr 280px; max-width:760px; }
#hen{ padding:20px; } #migi{ padding:20px; background:#8e1237; color:#fff; }
textarea{ box-sizing:border-box; width:100%; height:150px; padding:12px; border:1px solid #8d7a82; font-family:inherit; font-size:15px; line-height:1.7; }
#migi button{ width:100%; margin-top:8px; padding:10px 12px; border:0; background:#fff; color:#2a1d22; font:inherit; text-align:left; cursor:pointer; }
#nui{ position:relative; height:30px; } #nui::before, #ito{ content:""; position:absolute; left:0; bottom:6px; height:3px; }
#nui::before{ right:0; background:repeating-linear-gradient(90deg, #d8cacf 0 8px, transparent 8px 12px); }
#ito{ width:0; background:repeating-linear-gradient(90deg, #8e1237 0 8px, transparent 8px 12px); }
#hari{ position:absolute; bottom:6px; width:4px; height:20px; background:#2a1d22; clip-path:polygon(0 0, 100% 0, 100% 60%, 50% 100%, 0 60%); opacity:0; }
#okuru{ min-height:48px; padding:0 20px; border:0; background:#8e1237; color:#fff; font:700 14px "M PLUS 1p", sans-serif; cursor:pointer; }
@media (max-width:599px){ #wa{ grid-template-columns:1fr; } }
</style>
<div id="wa"><form id="hen"><label for="bun">柏木 ゆい さんへの返事</label><textarea id="bun"></textarea>
<div id="nui"><i id="ito"></i><i id="hari"></i></div><button id="okuru">送って、完了にする</button> <span id="sirase" role="status"></span></form>
<div id="migi"><b>針の定型文</b><div id="tei"></div></div></div>
<script>
const na = '柏木', TEI = ['【布の名前】には、【番号】番の針をおすすめします。', '針の平らな面を後ろに向けて、奥まで入れてください。'];
TEI.forEach((t) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { bun.value = (bun.value ? bun.value + '\\n' : na + 'さま\\n') + t; erabu(); }; tei.append(b); });
function erabu(){   // まだ埋まっていない【 】を選ぶ。無ければ false
  const m = bun.value.match(/【[^】]*】/); bun.focus(); if (!m) return false;
  bun.setSelectionRange(m.index, m.index + m[0].length); return m[0];
}
hen.onsubmit = (e) => {
  e.preventDefault(); if (!bun.value.trim()){ sirase.textContent = '返事が空です。'; return; }
  const ana = erabu(); if (ana){ sirase.textContent = ana + 'が、まだ埋まっていません。'; return; }
  okuru.disabled = bun.readOnly = true; sirase.textContent = '送っています'; const W = nui.clientWidth, t0 = performance.now(), hayai = matchMedia('(prefers-reduced-motion:reduce)').matches;
  requestAnimationFrame(function f(t){
    const k = hayai ? 1 : Math.min(1, (t - t0) / 1200);   // 本物では、送れた量をここに入れる
    ito.style.width = Math.floor(k * W / 12) * 12 + 'px'; hari.style.left = k * W + 'px'; hari.style.opacity = k < 1 ? 1 : 0;
    hari.style.transform = 'translateY(' + -Math.abs(Math.sin(k * W / 12 * Math.PI / 2)) * 9 + 'px)';
    if (k < 1) requestAnimationFrame(f); else { sirase.textContent = na + 'さんへ送って、完了にしました。'; bun.value = ''; okuru.disabled = bun.readOnly = false; ito.style.width = 0; }
  });
};
<\/script>`,
});

/* ---------- 設定 ---------- 保育園の連絡アプリ。知らせの鳴る回数を、おひさまの光の線の数で見せる。変えた所は下の帯に1つずつたまり、1つずつ戻せる。消す操作だけは、言葉を打つとふたが上がる */
const E_NARASI = ['すぐ', 'まとめて', '鳴らさない'], E_SIR = [   // 名札, 名前, はじめの鳴らし方, きのうとどいた時刻
  ['ketu', '欠席の連絡', 0, '6:20 6:45 7:10 7:15 7:30 7:40 7:55 8:05 8:20'], ['muka', 'おむかえの変更', 0, '10:30 13:15 14:40 15:50 16:20'], ['netu', '熱・けが', 0, '11:10'],
  ['tyo', '連絡帳の返事', 0, '12:20 17:45 18:30 19:10 20:15 20:40 21:30 22:10'], ['sya', '写真へのひとこと', 0, '18:50 19:40 20:05 21:05 21:50 23:15'], ['gyo', '行事の出欠', 1, '9:40 12:50 19:20 20:30'],
].map(([id, na, v, t]) => ({ id, na, v, t:t.split(' ').map((x) => { const [h, m] = x.split(':').map(Number); return h * 60 + m; }) }));
const E_YAKU = [['en', '園長', 1], ['tan', '担任', 6], ['jim', '事務', 2], ['hogo', '保護者', 48]];
const E_KEN = [   // 名札, できる事, 先に要る物, はじめにできる役
  ['yomu', '連絡帳を読む', '', 'tan hogo'], ['kaku', '連絡帳に書く', 'yomu', 'tan hogo'], ['miru', '写真を見る', '', 'tan jim hogo'], ['nose', '写真をのせる', 'miru', 'tan'],
  ['syu', '出席を付ける', '', 'tan jim'], ['jusyo', '住所を見る', '', 'jim'], ['hito', '人を招く、外す', '', ''] ].map(([id, na, mae, y]) => ({ id, na, mae, y:y.split(' ') }));
const E_KARA = ['19:00', '20:00', '21:00', '22:00'], E_MADE = ['6:00', '6:30', '7:00'], KESU = '写真を消す', fun = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const seHTML = `<div class="wa">
  <header class="ue" data-box><p class="mise">園だより</p><h3>設定</h3><p class="sono">ひなたぼっこ保育園</p><button type="button" class="mod">園だよりへもどる</button></header>
  <section class="toi" aria-label="保存していない変更" hidden><p><output></output></p><div><button type="button" data-t="h">保存して、もどる</button><button type="button" data-t="s">変更をすてて、もどる</button><button type="button" data-t="t">設定を続ける</button></div></section>
  <section class="sir" aria-label="知らせ" data-box><div class="hi"><h5>知らせの鳴らし方</h5><p class="setu">園長先生のスマホの設定です。きのう届いた33件で、鳴る回数を数えます。</p>
    <div class="gyo">${E_SIR.map((s) => `<fieldset class="g" data-g="${s.id}"${s.id === 'netu' ? ' disabled' : ''}><legend>${s.na}</legend><p class="ks">きのう ${s.t.length}件${s.id === 'netu' ? '。いつも、すぐ鳴ります' : ''}</p><div class="sg">${E_NARASI.map((t, i) => `<label><input type="radio" name="ID-${s.id}" value="${i}"><span>${t}</span></label>`).join('')}</div></fieldset>`).join('')}</div>
    <div class="yoru"><label class="sw"><input type="checkbox"><i aria-hidden="true"></i><span>夜は鳴らさない</span></label><p><label class="sr-only" for="ID-k">鳴らさない時間のはじまり</label><select id="ID-k">${E_KARA.map((t) => `<option>${t}</option>`).join('')}</select> から <label class="sr-only" for="ID-m">鳴らさない時間のおわり</label><select id="ID-m">${E_MADE.map((t) => `<option>${t}</option>`).join('')}</select> まで</p></div>
    <p class="setu"><b>「まとめて」は、夕方5時に1回だけ鳴ります。</b><b>夜に届いた分は、朝に1回だけ鳴ります。</b></p></div>
    <div class="ohi"><p class="kai"><span>1日に鳴る回数</span> <b><output></output></b><span>回</span></p><div class="e" data-pic="鳴る回数のおひさま"></div></div></section>
  <section class="dek" aria-labelledby="ID-h2" data-box><h5 id="ID-h2">だれが、何をできるか</h5><p class="setu">園長は、いつも全部できます。</p>
    <div class="hyo" role="table" aria-labelledby="ID-h2"><div role="row" class="r r0"><span role="columnheader">できる事</span>${E_YAKU.map(([, na, n]) => `<span role="columnheader">${na}<small>${n}人</small></span>`).join('')}</div>${E_KEN.map((k) => `<div role="row" class="r"><span role="rowheader">${k.na}</span>${E_YAKU.map(([y, na]) => `<span role="cell"><label class="ck"><input type="checkbox" data-y="${y}" data-k="${k.id}" aria-label="${na}：${k.na}"${y === 'en' ? ' disabled' : ''}><i aria-hidden="true"></i></label></span>`).join('')}</div>`).join('')}</div>
    <p class="tuki" role="status"><output></output></p></section>
  <section class="kesu" aria-labelledby="ID-h3" data-box><div class="kb"><h5 id="ID-h3">写真を、全部消す</h5><p class="ks1"><output></output></p></div>
    <form novalidate><p class="f"><label for="ID-w">「${KESU}」と打つと、ふたが開きます</label><input id="ID-w" type="text" autocomplete="off" aria-describedby="ID-e"></p><div class="hako"><button type="submit" class="del"><output></output></button><i class="ty"></i><i class="ty"></i><div class="futa" aria-hidden="true"><span>ふた</span></div></div><p class="err" id="ID-e" role="alert" hidden></p></form>
    <p class="mos" hidden><button type="button">写真をもどす</button></p></section>
  <section class="obi" aria-label="保存" data-box><div class="ob0"><p class="ob1"><output></output></p><p class="ob3" hidden><output></output></p><button type="button" class="hoka" hidden><output></output></button></div><ul class="kae"></ul><div class="ob2"><button type="button" class="zen" hidden><output>全部もどす</output></button><button type="button" class="hozon"><output>保存する</output></button></div><p class="err" role="alert" hidden></p></section>
  <footer><p>園・人・数は架空です。</p></footer></div>
  <div class="ie" hidden><p class="mise">園だより</p><h5>園だよりへもどりました。</h5><button type="button">設定をひらく</button></div>`;

function settei(S){
  font('M+PLUS+Rounded+1c:wght@500;700;800');
  const { $, $$, nar, data:D } = S, first = () => ({ n:Object.fromEntries(E_SIR.map((s) => [s.id, s.v])), ya:{ on:true, k:'20:00', m:'7:00' }, p:Object.fromEntries(E_KEN.flatMap((k) => E_YAKU.map(([y]) => [y + '-' + k.id, y === 'en' || k.y.includes(y)]))) }), copy = (o) => JSON.parse(JSON.stringify(o));
  if (!D.cur) Object.assign(D, { cur:first(), sav:first(), at:'9:12', kesi:false, toi:false, ie:false, tuki:'', hiraku:false });
  ids(S);
  const err2 = $('.kesu .err'), err3 = $('.obi .err'), w = $('.kesu input'), del = $('.del'), futa = $('.futa'), hz = $('.hozon'), e = $('.e'), [sk, sm] = $$('.yoru select'), sw = $('.sw input');
  let isogi = false, len = null, stopH = () => {}, stopF = () => {}, fu = 0;
  /* 鳴る時刻：すぐ＝届いた時刻、まとめて＝17時に1回。夜に届いた分は、朝に1回。熱・けがは、夜でもすぐ */
  function naru(c){
    const k = fun(c.ya.k), m = fun(c.ya.m), yoru = (t) => c.ya.on && (t >= k || t < m), R = []; let asa = false, yu = false;
    E_SIR.forEach((s) => s.t.forEach((t) => { const v = c.n[s.id], y = yoru(t) && s.id !== 'netu'; R.push({ t, on:v === 0 && !y }); if (v === 0 && y) asa = true; if (v === 1) yu = true; }));
    R.push({ t:m, on:asa, big:1 }, { t:1020, on:yu, big:1 }); return R;
  }
  const kazu = (c) => naru(c).filter((r) => r.on).length;
  /* 近い時刻の線は、外へ1段（25px）ずつずらす。となりと重ならないので、線の数を数えられる。鳴らない分の点も、同じ段に置く */
  const dan = (N) => { const mae = [], R = []; N.map((r, i) => [r.t, i, r.big]).sort((a, b) => a[0] - b[0]).forEach(([t, i, big]) => { let l = 0; while (mae[l] && t - mae[l][0] < (big || mae[l][1] ? 28 : 22)) l++; mae[l] = [t, big]; R[i] = 76 + l * 25; }); return R; };
  const P = (t, r) => { const a = t / 1440 * Math.PI * 2 + Math.PI / 2; return [150 + Math.cos(a) * r, 150 + Math.sin(a) * r]; }, xy = (p) => p.map((v) => v.toFixed(1)).join(' ');   // 上が昼12時、下が夜0時。右まわり
  function sun(L, c){
    const N = naru(c), R = dan(N), n = N.filter((r) => r.on).length, k = fun(c.ya.k), m = fun(c.ya.m), nemu = n <= 16;
    e.innerHTML = `<svg viewBox="-34 -10 368 320" aria-hidden="true">${c.ya.on ? `<path class="yo" d="M${xy(P(k, 134))}A134 134 0 0 1 ${xy(P(m, 134))}"/>` : ''}${N.map((r, i) => { const [x, y] = P(r.t, R[i] + 2), a = R[i] + (r.big ? 2 : 0); return `<circle class="po" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.big ? 0 : 2.4}"/>${L[i] > .5 ? `<path class="ho${r.big ? ' big' : ''}" d="M${xy(P(r.t, a))}L${xy(P(r.t, a + L[i]))}"/>` : ''}`; }).join('')}
      <circle class="hi0" cx="150" cy="150" r="64"/>${nemu ? '<path class="ka" d="M118 146q9 9 18 0M164 146q9 9 18 0M140 170q10 8 20 0"/>' : '<circle class="me" cx="128" cy="144" r="5"/><circle class="me" cx="172" cy="144" r="5"/><circle class="ka" cx="150" cy="172" r="7"/>'}
      ${[[720, '昼12時', 146], [360, '朝6時', 161], [1080, '夕6時', 161], [0, '夜0時', 152]].map(([t, s, r]) => { const q = P(t, r); return `<text x="${q[0].toFixed(1)}" y="${(q[1] + 5).toFixed(1)}">${s}</text>`; }).join('')}</svg>`;
  }
  const nagasa = (c) => naru(c).map((r) => r.on ? r.big ? 16 : 20 : 0);
  function kawari(){   // 保存した形とのちがい。1つずつ戻せる
    const L = [], c = D.cur, s = D.sav;
    E_SIR.forEach((x) => { if (c.n[x.id] !== s.n[x.id]) L.push({ k:'n-' + x.id, t:`${x.na}を「${E_NARASI[c.n[x.id]]}」に`, m:() => { c.n[x.id] = s.n[x.id]; } }); });
    if (JSON.stringify(c.ya) !== JSON.stringify(s.ya)) L.push({ k:'ya', t:c.ya.on ? `夜の時間を ${c.ya.k}から${c.ya.m}に` : '夜も鳴らす', m:() => { c.ya = copy(s.ya); } });
    E_KEN.forEach((k) => E_YAKU.forEach(([y, na, n]) => { const i = y + '-' + k.id; if (c.p[i] !== s.p[i]) L.push({ k:i, t:`${na}の「${k.na}」を${c.p[i] ? 'できるように' : 'できないように'}`, ab:y === 'hogo' && k.id === 'jusyo' && c.p[i] ? `保護者${n}人に、全部の家の住所が見えます。` : '', m:() => tukeru(y, k.id, s.p[i]) }); }));
    D.jun = [...L.map((x) => x.k).filter((k) => !(D.jun || []).includes(k)).reverse(), ...(D.jun || []).filter((k) => L.some((x) => x.k === k))];   // 新しく変えた物が先頭
    return L.sort((a, b) => D.jun.indexOf(a.k) - D.jun.indexOf(b.k));
  }
  function tukeru(y, id, on){   // 先に要る物をいっしょに付け、外した時は、それが要る物も外す
    const p = D.cur.p, k = E_KEN.find((x) => x.id === id), na = E_YAKU.find((x) => x[0] === y)[1], ko = E_KEN.find((x) => x.mae === id); p[y + '-' + id] = on; D.tuki = '';
    if (on && k.mae && !p[y + '-' + k.mae]){ p[y + '-' + k.mae] = true; D.tuki = `「${k.na}」には「${E_KEN.find((x) => x.id === k.mae).na}」が要るので、${na}にいっしょに付けました。`; }
    if (!on && ko && p[y + '-' + ko.id]){ p[y + '-' + ko.id] = false; D.tuki = `「${k.na}」を外したので、${na}の「${ko.na}」も外しました。`; }
  }
  function paint(){
    const c = D.cur, L = kawari(), ch = new Set(L.map((x) => x.k)); $('.wa').hidden = D.ie; $('.ie').hidden = !D.ie;
    $$('.g').forEach((g) => { const id = g.dataset.g; g.querySelectorAll('input').forEach((r) => { r.checked = +r.value === c.n[id]; }); g.classList.toggle('ch', ch.has('n-' + id)); });
    sw.checked = c.ya.on; sk.value = c.ya.k; sm.value = c.ya.m; sk.disabled = sm.disabled = !c.ya.on; $('.yoru').classList.toggle('ch', ch.has('ya'));
    $$('.ck input').forEach((i) => { i.checked = c.p[i.dataset.y + '-' + i.dataset.k]; i.parentNode.classList.toggle('ch', ch.has(i.dataset.y + '-' + i.dataset.k)); }); $('.tuki output').textContent = D.tuki;
    $('.kai output').textContent = kazu(c);
    const to = nagasa(c), fr = len || to; stopH(); if (to.some((v, i) => abs(v - fr[i]) > .5)) stopH = S.tween(.4, (k) => { len = to.map((v, i) => lerp(fr[i], v, k)); sun(len, c); }); else { len = to; sun(to, c); }
    /* 下の帯 */
    $('.obi').classList.toggle('ari', L.length > 0); $('.ob1 output').textContent = isogi ? '保存しています' : L.length ? `まだ保存していない変更 ${L.length}つ` : `保存ずみ。最後の保存は、2027年3月30日（${wd(2027, 3, 30)}）${D.at}`;
    const a = kazu(D.sav), b = kazu(c), ho = $('.hoka'); $('.ob3').hidden = a === b; $('.ob3 output').textContent = a === b ? '' : `鳴る回数は、${a}回が${b}回に`;
    ho.hidden = !nar || L.length < 2; ho.setAttribute('aria-expanded', String(D.hiraku)); ho.firstChild.textContent = D.hiraku ? '閉じる' : `ほか${L.length - 1}つ`; $('.wa').classList.toggle('kiku', D.toi);   // スマホの札は、新しい1枚だけ。押すと全部
    const ul = $('.kae'); ul.classList.toggle('tatamu', nar && !D.hiraku); ul.replaceChildren(...L.map((x) => { const li = document.createElement('li'); li.dataset.k = x.k; li.className = x.ab ? 'abu' : ''; li.innerHTML = `<span><output aria-live="off">${x.t}${x.ab ? '。' + x.ab : ''}</output></span><button type="button" aria-label="${x.t}した変更を、もどす"><output aria-live="off">もどす</output></button>`; li.lastChild.onclick = () => { x.m(); change(); }; return li; }));
    $('.zen').hidden = L.length < 2; hz.disabled = isogi || !L.length; $('.toi').hidden = !D.toi; if (D.toi) $('.toi output').textContent = `保存していない変更が、${L.length}つあります。このままもどると、消えます。`;
    /* 消す所 */
    const mo = '<span class="nb">もどせます。</span>'; $('.ks1 output').innerHTML = D.kesi ? `312枚を消しました。4月29日（${wd(2027, 4, 29)}）までは、${mo}` : `いま312枚あります。消した後も30日間、4月29日（${wd(2027, 4, 29)}）までは、${mo}保存を待たずに、すぐ消えます。`;
    $('.kesu form').hidden = D.kesi; $('.mos').hidden = !D.kesi; del.firstChild.textContent = '312枚を、全部消す';
  }
  const quiet = () => { $('.wa').classList.remove('tomeru'); [err2, err3].forEach((x) => { x.hidden = true; }); w.removeAttribute('aria-invalid'); }, bad = (x, t) => { x.textContent = t; x.hidden = false; };
  function change(){ quiet(); if (!kawari().length) D.toi = false; flip(S, '.kae li', paint, .28); const L = kawari(); S.say(L.length ? `まだ保存していない変更が、${L.length}つあります。` : '変更は、ありません。'); }
  S.on('.g input', 'change', (ev) => { D.cur.n[ev.target.closest('.g').dataset.g] = +ev.target.value; change(); });
  S.on(sw, 'change', () => { D.cur.ya.on = sw.checked; change(); }); S.on(sk, 'change', () => { D.cur.ya.k = sk.value; change(); }); S.on(sm, 'change', () => { D.cur.ya.m = sm.value; change(); });
  S.on('.ck input', 'change', (ev) => { tukeru(ev.target.dataset.y, ev.target.dataset.k, ev.target.checked); change(); });
  const KIRE = '電波が切れて、保存できませんでした。変更は残っています。もう一度「保存する」を押してください。';
  function hozon(then){
    if (isogi || !kawari().length) return; quiet(); isogi = true; D.toi = false; paint(); const stop = !navigator.onLine;
    S.tween(.8, (k) => { if (k < 1 || !isogi) return; isogi = false; if (stop){ paint(); bad(err3, KIRE); return; } D.sav = copy(D.cur); D.at = '9:26'; D.tuki = ''; if (then) then(); paint(); S.say('保存しました。'); }, (k) => k);
  }
  const suteru = () => { D.cur = copy(D.sav); D.toi = false; D.tuki = ''; };
  S.on('.hoka', 'click', () => { D.hiraku = !D.hiraku; paint(); }); S.on(hz, 'click', () => hozon()); S.on('.zen', 'click', () => { suteru(); change(); });
  const home = () => { D.ie = true; };
  S.on('.mod', 'click', () => { if (kawari().length){ D.toi = true; paint(); $('.toi button').focus({ preventScroll:true }); } else { home(); paint(); $('.ie button').focus({ preventScroll:true }); } });
  S.on('.toi button', 'click', (ev) => { const t = ev.currentTarget.dataset.t; if (t === 't'){ D.toi = false; paint(); $('.mod').focus({ preventScroll:true }); } else if (t === 's'){ suteru(); home(); paint(); } else hozon(home); });
  S.on('.ie button', 'click', () => { D.ie = false; paint(); $('.mod').focus({ preventScroll:true }); });
  /* ふた：打った字が合っている分だけ上がる。全部合うまで、下のボタンは押せない */
  const atta = () => { const v = w.value.trim(); let i = 0; while (i < v.length && i < KESU.length && v[i] === KESU[i]) i++; return v.length > i ? 0 : i / KESU.length; };
  const ageru = (now0) => { const to = atta(), a = fu; stopF(); const d = (k) => { fu = lerp(a, to, k); futa.style.transform = `perspective(${nar ? 1400 : 500}px) rotateX(${(fu * 110).toFixed(1)}deg)`; }; if (now0) d(1); else stopF = S.tween(.25, d); del.classList.toggle('aku', to === 1); };
  S.on(w, 'input', () => { quiet(); ageru(); });
  S.on('.kesu form', 'submit', (ev) => { ev.preventDefault(); quiet(); if (atta() < 1){ if (S.has('done')){ const v = w.value.trim(); bad(err2, v ? `いまは「${v}」です。「${KESU}」と打つと、ふたが開きます。` : `まだ何も打たれていません。「${KESU}」と打つと、ふたが開きます。`); w.setAttribute('aria-invalid', 'true'); } w.focus({ preventScroll:true }); return; } D.kesi = true; w.value = ''; ageru(true); paint(); S.say('312枚を消しました。もどせます。'); $('.mos button').focus({ preventScroll:true }); });
  S.on('.mos button', 'click', () => { D.kesi = false; paint(); S.say('写真を、312枚もどしました。'); w.focus({ preventScroll:true }); });
  const zero = () => { if (S._flip) S._flip(); stopH(); stopF(); isogi = false; Object.assign(D, { cur:first(), sav:first(), at:'9:12', kesi:false, toi:false, ie:false, tuki:'', hiraku:false }); w.value = ''; ageru(true); quiet(); len = null; paint(); }, utu = (v) => { w.value = v; ageru(); };
  S.play = () => { zero(); D.cur.n.tyo = 1; change(); D.cur.n.sya = 2; change(); };
  S.futa = () => { zero(); utu(KESU); };
  S.hanbun = () => { zero(); utu('写真をけす'); $('.kesu form').requestSubmit(); };
  S.toi = () => { zero(); D.cur.n.tyo = 1; D.cur.n.sya = 2; D.toi = true; paint(); };
  S.abu = () => { zero(); tukeru('hogo', 'jusyo', true); change(); };
  S.kire = () => { zero(); D.cur.n.tyo = 1; paint(); bad(err3, KIRE); $('.wa').classList.add('tomeru'); };
  S.onStep(() => quiet()); ageru(true); paint();
}
/* 頼み方の文：settei */
const E_NERAI = '[[保育園の連絡アプリ]]の設定で、変えた所を全部見てから保存でき、消す操作だけは、うっかり押せない画面にします。';
const E1 = [
  ['画面の文字', '「[[園だより]]」「設定」「[[ひなたぼっこ保育園]]」「園だよりへもどる」「園長先生のスマホの設定です。きのう届いた33件で、鳴る回数を数えます。」「園長は、いつも全部できます。」「園・人・数は架空です。」'],
  ['知らせ（きのう届いた時刻）', E_SIR.map((s) => `${s.na}　${E_NARASI[s.v]}　${s.t.map((t) => floor(t / 60) + ':' + String(t % 60).padStart(2, '0')).join(' ')}`)],
  ['鳴らし方', '「すぐ」「まとめて」（17:00に1回）「鳴らさない」から1つ。熱・けがは「すぐ」のまま変えられない'],
  ['夜は鳴らさない', '20:00から7:00。はじまりは19:00〜22:00、おわりは6:00・6:30・7:00。夜に届いた「すぐ」は、朝に1回。熱・けがは夜も鳴る'],
  ['鳴る回数', 'きのうの時刻で計算する。はじめは21回'],
  ['できる事（はじめにできる役。園長は全部）', E_KEN.map((k) => `${k.na}：${k.y.map((y) => (E_YAKU.find((x) => x[0] === y) || ['', 'なし'])[1]).join('・')}${k.mae ? `（「${E_KEN.find((x) => x.id === k.mae).na}」が要る）` : ''}`)],
  ['役の人数', '園長1人、担任6人、事務2人、保護者48人'],
  ['消す所', '「写真を、全部消す」「いま312枚あります。消した後も30日間、4月29日（木）までは、もどせます。保存を待たずに、すぐ消えます。」「「写真を消す」と打つと、ふたが開きます」'],
  ['下の帯', '「保存ずみ。最後の保存は、2027年3月30日（火）9:12」。変えたら「まだ保存していない変更 2つ」「鳴る回数は、21回が15回に」と、変更の札'],
  ['スマホ', '知らせ、おひさま、表、消す所を縦1列に。表は横に送らず、役の列を44pxに。下の帯は低くし、札は新しい1枚だけ。「ほか1つ」で全部出す'],
];
const E2 = [['書体', 'M PLUS Rounded 1c の500・700・800'], ['大きさ', '鳴る回数60px、「設定」30px（スマホ26px）、見出し22px、項目の名前16px、本文14px、説明13px']];
const E3 = [['黄色', '#ffcf33。上の帯、チェックの中、保存のボタン'], ['うす黄', '#fff6d9。知らせの面'], ['紺', '#233047。文字、選んだ鳴らし方、変更がある時の下の帯'], ['赤', '#c02a1a。消す所の題とボタン、直す所の知らせ']];
const E4 = [['おひさま', 'SVG。黄色い丸（半径64）に顔。上が昼12時、下が夜0時の、1周24時間'], ['光の線', '鳴る時刻ごとに1本。長さ20px・太さ4pxの紺。まとめて鳴る分は太さ8pxの #e39a00。時刻が近い線は、外へ25pxずらして重ねない'], ['夜の時間', '外がわに、紺の弧。太さ9px'], ['顔', '16回以下で、目をとじる'], ['ふた', '紺の台にのせた赤いボタンに、すき通る板をかぶせる。上に、ちょうつがい2つ。下に「ふた」の札'], ['角', 'ボタンと欄は8px丸める']];
const E5 = [['光の線', '0.4秒で、のびる・ちぢむ'], ['変更の札', '0.28秒。新しい札は、先頭にうすく出る'], ['ふた', '5字で110度']];
const E6 = [
  ['保存しないでもどる', '「保存していない変更が、2つあります。このままもどると、消えます。」「保存して、もどる」「変更をすてて、もどる」「設定を続ける」。聞いている間、下の帯は画面に付けない'], ['言葉がちがう', '「いまは「写真をけす」です。「写真を消す」と打つと、ふたが開きます。」'],
  ['あぶない変更', '札をうすい赤にして「保護者の「住所を見る」をできるように。保護者48人に、全部の家の住所が見えます。」'], ['電波が切れた', '「電波が切れて、保存できませんでした。変更は残っています。もう一度「保存する」を押してください。」'],
  ['いっしょに変わった', '「「連絡帳に書く」には「連絡帳を読む」が要るので、事務にいっしょに付けました。」'], ['消した後', '「312枚を消しました。4月29日（木）までは、もどせます。」「写真をもどす」'],
];
IT.settei = XS.item({
  cls:'mx-x-work-settei', name:'設定：変えた所を1つずつ見て、もどすか、まとめて保存する', en:'Settings with Pending Changes',
  head:['設定', '変えた所を1つずつ見て、もどすか、まとめて保存する'],
  kata:['設定を、[[よく変える順]]に上から並べる。最後に、取り返しのつかない操作を、線で分けて置く。', '変えるとどうなるかを、横の[[絵と数]]で先に見せる。', '変えた所は、画面の下の帯に[[変更の札]]としてたまる。1つずつもどせて、保存は1回。', '消す操作だけは、保存とは分け、[[決めた言葉]]を打つまで押せない。'],
  tags:['設定', '通知', '役割と権限', '保存していない変更', '消す操作'],
  desc:'保育園の連絡アプリの、設定の画面です。知らせの鳴らし方を変えると、おひさまの光の線がのびちぢみします。線の数が、1日に鳴る回数です。役ごとにできる事も、表で決めます。変えた所は、下の帯に札としてたまり、1つずつもどせます。保存しないでもどろうとすると、いちど止めます。写真を全部消すボタンには、ふたがしてあり、決めた言葉を打つと上がります。',
  html:seHTML, build:settei,
  steps:[
    { id:'frame', now:'知らせ、できる事の表、消す所。いちばん下に、変更がたまる帯。', facts:E1,
      ask:E_NERAI + '上から、知らせの鳴らし方、だれが何をできるかの表、写真を全部消す所の順です。知らせの右には、1日に鳴る回数と、その絵を置きます。いちばん下は、保存の帯です。何かを変えると、帯が画面の下に付いてきて、変えた所が札になって並びます。札の「もどす」で、1つだけもどせます。まず線と14pxの文字だけで作り、絵は四角に。',
      mine:'知らせ・できる事＝よく変える設定。写真を全部消す＝取り返しのつかない操作（退会、鍵の作り直し）。',
      uses:[['ui-components/input', 'トグルスイッチ', '保存のボタンがある画面なので、すぐ効くスイッチは使わず、チェックにしました。', '.yoru'],
        ['security/authz', '役割ごとの権限（RBAC）', '人ごとではなく、4つの役ごとに決めます。', '.hyo']] },
    { id:'type', now:'鳴る回数だけが、とても大きい。', facts:E2,
      ask:'設定が苦手な人でも、こわがらずに読める字にします。[[保育園のおたより]]のような、太めの丸いゴシックを1種類だけ使ってください。いちばん大きいのは「1日に鳴る回数」の数字です。項目の名前は太く、その下の説明は小さくします。言葉は「通知」「権限」ではなく、「知らせ」「できる事」と書きます。',
      mine:'大きくする数＝その設定で、いちばん困っている事（1日に届く数、毎月の金額）。',
      uses:[['color-typography/jpfont', 'M PLUS Rounded 1c', '太くしても角が立たず、数字を大きくしても、きつく見えません。', '.kai']] },
    { id:'color', now:'黄色と紺。赤は、消す所だけ。', facts:E3,
      ask:'[[ひなたの黄色]]と紺だけでまとめ、赤を、消す所にとっておきます。選んだ鳴らし方は紺でぬり、できる事のチェックは、黄色の四角に紺の印にします。保存していない変更がある時だけ、下の帯を紺に変え、保存のボタンを黄色にしてください。変えた項目には、紺の小さな丸を付けます。',
      mine:'黄色＝アプリの色。赤はほかで使わない。使うと、消す所のこわさが伝わらなくなる。',
      uses:[['ux-writing/buttons', '破壊的な操作', '赤はここだけです。ボタンの字も「実行」ではなく、「312枚を、全部消す」と書きます。', '.kesu']] },
    { id:'art', now:'光の線の数が、1日に鳴る回数。', facts:E4,
      ask:'「1日に21回」が、どのくらい多いのかを、数字の下の絵で分かるようにします。園の名前から、[[おひさま]]を描きます。1周を1日の24時間とし、鳴る時刻の所に、光の線を1本ずつ出してください。鳴らない知らせは、小さな点だけを残します。回数が少ない時は、ひなたぼっこをしているように、目をとじた顔に。多い時は、目と口をあけた顔にします。',
      mine:'おひさま＝1日を1周にできる丸い物（時計、花、皿）。線の数は、かならず本当の回数にする。',
      uses:[['motion-signals/ui', '鳴りすぎない知らせの、幅決め', '借りたのは、1日を1周にした丸い紙の上で、鳴る回数がへるのを、その場で見せる所です。', '.ohi']] },
    { id:'move', now:'光の線がちぢみ、変更の札が下の帯に並ぶ。', facts:E5, at:'.sir', show:(S) => S.play(),
      ask:'1つ変えるたびに、「何がへったか」と「どこにたまったか」が、目で分かる動きにします。鳴らし方を変えると、鳴らなくなった分の[[光の線]]だけが丸へちぢみ、ふえた分はのびます。同時に下の帯では、変更の札が1枚ふえ、前からある札が動いて場所をあけます。消すボタンの[[ふた]]は、決めた言葉を打つと、合っている字の分だけ、上のふちを軸に少しずつ上がります。1字でもちがえば、閉じます。',
      mine:'ふた＝押す前に、ひと手間いると分かる形。言葉は、消す物の名前を入れて5〜8字にする。',
      tries:[['ふたを開ける', (S) => S.futa(), '.kesu']],
      uses:[['motion-3d/ui', 'ふたを上げないと送れないレバー', '借りたのは、危ないボタンにふたをして、先に開けさせる所です。', '.kesu'],
        ['motion/enter', '並び替え（シャッフル）', '札をもどすと、残った札が動いて詰まります。', '.obi']] },
    { id:'done', now:'保存しないでもどる時は止める。あぶない変更は、札で知らせる。', facts:E6, open:(S) => S.toi(),
      ask:'「変えたつもりだった」と「知らずに変えていた」をなくします。保存しないで[[園だより]]へもどろうとしたら、いちど止め、変更の数と、3つの道を出します。「連絡帳に書く」のように、先に要る物があるできる事は、いっしょに付けて、そう知らせます。保護者に住所が見えるような変更は、札の色を変え、何人に何が見えるかを言います。電波が切れても、変更は残します。',
      mine:'あぶない変更＝見えてはいけない相手に見える組み合わせ。自分のアプリの分を、先に書き出しておく。',
      changes:[['あぶない変更', '.ck:has([data-y=hogo][data-k=jusyo])', '48人に見えると、下の帯で言う', (S) => S.abu()], ['言葉がちがう', '.kesu', 'いま打った言葉も言う', (S) => S.hanbun()], ['電波が切れた', '.obi .err', '変更は残っている', (S) => S.kire()]],
      tries:[['保存しないでもどる', (S) => S.toi(), '.toi']],
      uses:[['security/basics', '最小権限', '住所を見られるのは、はじめは園長と事務だけです。広げる時に、人数を出して知らせます。', '.dek'],
        ['ux-writing/buttons', '取り消し（元に戻す）', '写真は消した後も、30日の間は1回押せばもどります。', '.kesu']] },
  ],
  fixes:[
    ['変えた瞬間に全部保存され、どこを変えたのか分からなくなる。', '変えても、すぐには保存しないでください。変えた所を、画面の下の帯に「何を・どうしたか」の札で並べます。札には「もどす」を付け、保存のボタンは1つだけにします。[[写真を消す]]ような操作は、帯に入れず、別に確かめます。'],
    ['「本当によろしいですか」の窓が何度も出て、読まずに「はい」を押してしまう。', '確かめる窓はやめてください。取り返しのつかない操作だけ、決めた[[言葉]]を打たせます。打ち終わるまでは、ボタンにふたをしておきます。ほかの設定は、保存の前に札で見直せるので、確かめなくてかまいません。'],
  ],
  recipe:[['知らせの面', '左が鳴らし方、右に372pxのおひさま'], ['光の線', '1回に1本。1周が24時間'], ['変更の札', '高さ34px、スマホは44px。1枚ずつもどせる'], ['ふた', '5字で110度まで上がる'], ['色', '黄 #ffcf33、紺 #233047、赤 #c02a1a'], ['書体', 'M PLUS Rounded 1c']],
  reduce:'光の線と札は、動かずに新しい形になります。ふたは、打った字の分だけ、すぐ開いた形になります。',
  prompt:`${E_NERAI}[[園児48人の保育園（架空）]]が使う、設定の画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：上から、知らせの鳴らし方（右におひさまの絵）、だれが何をできるかの表、写真を全部消す所。いちばん下に、保存の帯。
・見せ方：おひさまは1周が24時間で、鳴る時刻に光の線が1本ずつ出る。上の帯は黄色、文字は紺、赤は消す所だけ。
・変更：変えた所が、下の帯に札でたまる。1つずつもどせて、保存は1回。保存しないで出ようとしたら、いちど止める。
・動き：鳴らなくなった光の線がちぢむ。消すボタンのふたが、打った字の分だけ上がる。
・終わり方：保存すると札が消え、帯に最後の保存の時刻が出る。消した写真は、30日もどせる。
・入れない物：左に固定した濃い色のメニュー、「本当によろしいですか」の窓、英語まじりの設定の名前。
【中身】
${XS.list(E1)}
【文字】
${XS.list(E2)}
【色】
${XS.list(E3)}
【絵】SVG で描く
${XS.list(E4)}
【動き】
${XS.list(E5)}
【状態】
${XS.list(E6)}`,
  code:`<!-- このまま .html として保存すると動く。変えると札がたまり、光の線がへる。言葉を打つと、ふたが上がる -->
<style>
body{ margin:0; font:500 15px/1.6 "M PLUS Rounded 1c", sans-serif; color:#233047; word-break:auto-phrase; }
#wa{ display:grid; grid-template-columns:1fr 240px; gap:20px; max-width:720px; padding:20px; background:#fff6d9; }
#narasi label{ display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-top:1px solid #e6d9ae; }
select, input, button{ min-height:44px; padding:0 12px; border:1px solid #233047; border-radius:8px; background:#fff; color:#233047; font:inherit; } #hozon{ background:#ffcf33; } #hozon:disabled{ background:none; }
line{ stroke:#233047; stroke-width:4; stroke-linecap:round; transition:stroke-dashoffset .4s; stroke-dasharray:26; } line.nai{ stroke-dashoffset:26; opacity:0; transition:stroke-dashoffset .4s, opacity 0s .4s; }
#obi{ max-width:720px; box-sizing:content-box; padding:14px 20px; background:#eef0f4; } #obi.ari{ background:#233047; color:#fff; }
#obi span{ display:inline-block; margin:4px 6px 4px 0; padding:4px 4px 4px 12px; border-radius:8px; background:#fff; color:#233047; } #obi span button{ min-height:32px; border:0; text-decoration:underline; }
#kesu{ display:flex; gap:30px 12px; flex-wrap:wrap; align-items:end; padding:20px; } #hako{ position:relative; padding:7px; border-radius:10px; background:#233047; } #kesu button{ background:#c02a1a; color:#fff; }
#futa i{ position:absolute; top:100%; left:calc(50% - 22px); width:44px; border-radius:0 0 6px 6px; background:#233047; color:#fff; font:700 12px/16px sans-serif; text-align:center; }
#futa{ position:absolute; inset:-3px; border:2px solid #233047; border-radius:10px; background:#e4ecf6b0; transform-origin:50% 0; transition:transform .25s; pointer-events:none; }
@media (max-width:599px){ #wa{ grid-template-columns:1fr; } } @media (prefers-reduced-motion:reduce){ *{ transition:none !important; } }
</style>
<div id="wa"><div id="narasi"></div><div><b id="kai"></b><svg id="hi" viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="56" fill="#ffcf33"/></svg></div></div>
<div id="obi"><p id="kazu" role="status"></p><div id="fuda"></div><button id="hozon">保存する</button></div>
<div id="kesu"><label>「写真を消す」と打つと、ふたが開く<br><input id="uti" autocomplete="off"></label><div id="hako"><button id="kesuB">全部消す</button><div id="futa"><i>ふた</i></div></div></div>
<script>
const SIR = [['欠席の連絡', [6.5, 7.2, 7.5, 7.9, 8.3]], ['おむかえの変更', [10.5, 13.2, 14.7, 16.3]], ['連絡帳の返事', [12.3, 17.7, 18.5, 19.2, 20.6]]];
let ima = [1, 1, 1], moto = [...ima];   // 1 = 鳴らす, 0 = 鳴らさない
SIR.forEach(([na, L], i) => {
  const l = document.createElement('label'); l.innerHTML = na + '<select><option value="1">鳴らす</option><option value="0">鳴らさない</option></select>'; l.lastChild.onchange = (e) => { ima[i] = +e.target.value; kaku(); }; narasi.append(l);
  L.forEach((t) => { const a = t / 24 * Math.PI * 2 + Math.PI / 2, n = document.createElementNS('http://www.w3.org/2000/svg', 'line');   // 上が昼12時、1周が24時間
    [['x1', 68], ['y1', 68], ['x2', 94], ['y2', 94]].forEach(([k, r]) => n.setAttribute(k, 120 + (k[0] === 'x' ? Math.cos(a) : Math.sin(a)) * r)); n.dataset.i = i; hi.append(n); });
});
function kaku(){
  document.querySelectorAll('#narasi select').forEach((s, i) => { s.value = ima[i]; }); document.querySelectorAll('line').forEach((n) => n.classList.toggle('nai', !ima[n.dataset.i]));
  kai.textContent = '1日に鳴る回数 ' + SIR.reduce((n, s, i) => n + (ima[i] ? s[1].length : 0), 0) + '回';
  const L = SIR.map((s, i) => i).filter((i) => ima[i] !== moto[i]); obi.className = L.length ? 'ari' : ''; hozon.disabled = !L.length; fuda.innerHTML = '';
  kazu.textContent = L.length ? 'まだ保存していない変更が、' + L.length + 'つあります。' : '保存ずみです。';
  L.forEach((i) => { const f = document.createElement('span'), b = document.createElement('button'); f.textContent = SIR[i][0] + 'を「' + (ima[i] ? '鳴らす' : '鳴らさない') + '」に '; b.textContent = 'もどす'; b.onclick = () => { ima[i] = moto[i]; kaku(); }; f.append(b); fuda.append(f); });
}
hozon.onclick = () => { moto = [...ima]; kaku(); };
const KOTOBA = '写真を消す', atta = () => KOTOBA.startsWith(uti.value) ? uti.value.length / KOTOBA.length : 0;   // 合っている字の割合
uti.oninput = () => { futa.style.transform = 'perspective(400px) rotateX(' + atta() * 110 + 'deg)'; };
kesuB.onclick = () => { if (atta() < 1){ uti.focus(); return; } kesu.textContent = '消しました。30日の間は、もどせます。'; };
kaku();
<\/script>`,
});

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'work', label:'仕事の画面', icon:'▤',
  intro:'どの会社でも作る、<b>仕事の画面</b>です（店・人・数字はすべて架空）。',
  sections:[{ title:'', items:pick('juchu', 'kokyaku', 'shinko', 'toiawase', 'settei') }] }));
})();
