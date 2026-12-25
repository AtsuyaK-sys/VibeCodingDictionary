/* 実践例集 — 仕事の画面。どの会社でも作る、定番の画面。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const { clamp, lerp, ease } = MX, { min, max, round, floor, ceil, abs } = Math;
const IT = {};
const comma = (n) => n.toLocaleString('ja-JP'), half = (s) => String(s).normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96)), esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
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

// 並びを、ちがう所だけ入れかえる。いちど空にすると、ページの高さが縮んで、画面が上へ飛ぶ
const naraberu = (p, L) => { [...p.children].forEach((n) => { if (!L.includes(n)) n.remove(); }); L.forEach((n, i) => { if (p.children[i] !== n) p.insertBefore(n, p.children[i] || null); }); };

/* 続けて押した時の守り。ボタンが入れかわる・消える操作の後に S.mamoru() を呼ぶと、0.5秒の間、同じ場所への押しと、続けての Enter・スペースを数えない（1回目の結果が、2回目の押しで消えないように）。ほかの場所は、すぐに押せる
   S.utusu(要素, …) は、押したボタンが無くなる時に、いまいる所を、結果の文や次に使う所へ移し、見える所まで画面を送る。S.demo(関数) の中では、移さず、送らない
   S.atama = (要素) => その要素の上に付いてくる見出しの高さ（件ごとに決める）。S.miseru が、その下に出す
   S.miseru(要素, …) は、結果が写っている範囲に入るまで、画面を送る。前に書いた物ほど大事で、入りきる分だけを入れる。S.hold(要素, 関数) は、中身が替わっても、その要素を画面の同じ高さに残す */
function mamori(S){
  const N = () => performance.now(), en = (e) => e.key === 'Enter' || e.key === ' ', on = (ev, f) => S.root.addEventListener(ev, f, true); let t = 0, p = null, g = null, demo = false, obi = null;
  const tome = (e) => { e.preventDefault(); e.stopPropagation(); t = max(t, N() + 350); };
  on('pointerdown', (e) => { p = [e.clientX, e.clientY]; });
  on('keydown', (e) => { if (!en(e)){ if (g === 'key') t = 0; } else if (g === 'key' && N() < t) tome(e); else p = 'key'; });
  let soku = false; on('keyup', (e) => { if (e.key !== 'Tab') return; soku = true; S.miseru(e.target.closest('label') || e.target); soku = false; });   // Tab で入った書く欄が、上の段階のボタンや下の帯にかくれたまま、少しだけ見えたままにならないように
  const onaji = (e) => N() < t && g && g !== 'key' && Math.hypot(e.clientX - g[0], e.clientY - g[1]) < 24;   // 0.5秒以内の、同じ場所か
  on('mousedown', (e) => { if (onaji(e)) e.preventDefault(); });   // 押せなくなったボタンの上を続けて押しても、いる所を失わない（CSS で、押せないボタンは下の面へ通す）
  on('click', (e) => { if (e.detail && onaji(e)) tome(e); });
  S.mamoru = () => { if (p && !demo){ g = p; t = N() + 500; } };
  const mono = (q) => typeof q === 'string' ? S.$(q) : q, ueT = () => parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0;
  const basyo = (e) => { const T = []; for (let n = e; n && n !== S.root; n = n.parentNode) if (n.style && n.style.transform){ T.push([n, n.style.transform]); n.style.transform = ''; } const r = e.getBoundingClientRect(); T.forEach(([n, v]) => { n.style.transform = v; }); return r; };   // 動いている途中でも、止まる場所で測る
  const tukuObi = () => obi && getComputedStyle(obi).position === 'sticky' && obi.getClientRects().length ? obi : null;
  S.miseru = (...Q) => { if (demo) return 0; const u = ueT() + 10 + (S.atama ? S.atama(mono(Q[0])) : 0), tuku = tukuObi(), s = innerHeight - 10 - (tuku ? tuku.offsetHeight : 0); let a = null, b;
    const mie = () => a === null || a > u - 11 && b < s + 11; let tomaru = false;   // 0 = ここまで見えていれば、送らない
    Q.map(mono).forEach((e) => { if (e === 0) tomaru = a !== null && mie(); if (tomaru || !e || !e.isConnected || !e.getClientRects().length) return; const r = basyo(e); if (tuku && tuku.contains(e) && r.bottom > u) return; const A = a === null ? r.top : min(a, r.top), B = a === null ? r.bottom : max(b, r.bottom); if (a === null || B - A <= s - u){ a = A; b = B; } });
    const d = mie() ? 0 : a < u ? a - u : b > s ? min(b - s, a - u) : 0; if (abs(d) > 1){ if (!soku) S.mamoru(); window.scrollBy({ top:d, behavior:soku ? 'instant' : S.still ? 'auto' : 'smooth' }); } return d; };   // 画面を送ると、押した所の下に別の物が来る。続けて押した2回目が、それに当たらないように守る
  /* 一覧の行を押して、となりに詳しい画面を開いた時。押した行が画面の外になるなら、いる所を、開いた画面の頭（名前）へ移す */
  S.hiraku = (b, na, ...hoka) => { if (demo) return; const d = S.miseru(na, ...hoka), r = basyo(b); if (r.bottom - d > innerHeight || r.top - d < ueT()) S.utusu(na, ...hoka); };
  S.utusu = (q, ...hoka) => { const e = mono(q); if (!e || demo) return; if (!e.matches('button, input, select, textarea')) e.tabIndex = -1; e.focus({ preventScroll:true }); S.miseru(e, ...hoka); };
  S.hold = (e, f) => { const o = tukuObi(); if (o && o.contains(e)) return f(); const y = basyo(e).top; f(); const d = e.isConnected && e.getClientRects().length ? basyo(e).top - y : 0; if (abs(d) > 1) window.scrollBy({ top:d, behavior:'instant' }); };
  S.mise = () => demo;
  S.obi = (q) => { const b = obi = S.$(q); new ResizeObserver(() => S.root.style.setProperty('--sita', b.offsetHeight + 16 + 'px')).observe(b); };   // 下に付いてくる帯の高さを控える（CSS の scroll-margin が使う）
  S.demo = (f) => () => { const z = demo; demo = true; try{ f(); } finally{ demo = z; } };
}

/* この見本で受けるキーか。余白を押した後は、いる所が見本の外側の箱になるので、見本が画面に写っている時だけ受ける */
const ukeru = (S, e) => { if (S.root.contains(e.target)) return true; const r = S.root.getBoundingClientRect(); return e.target.contains(S.root) && r.width > 0 && r.bottom > 200 && r.top < innerHeight - 100; };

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
    <div class="a a1"><button type="button" class="zen"><output>出せる注文を、全部選ぶ</output></button></div>
    <p class="a a2">集荷は16:00。あと1時間50分</p>
  </section>
  <div class="sagasu"><p class="ken"><output></output></p><button type="button" class="kai" hidden>14件にもどす</button><label for="ID-q">さがす</label><input id="ID-q" type="search" autocomplete="off"></div>
  <table class="hyo" role="table" data-box><caption class="sr-only">今日の受注の一覧</caption><thead role="rowgroup"><tr role="row"><td role="cell" class="c0"></td>${['番号', '受けた時刻', 'お客さま', '町', '品と数', '合計', '届ける日', '今の状態'].map((t, i) => `<th role="columnheader" scope="col" class="c${i + 1}">${t}</th>`).join('')}</tr></thead><tbody role="rowgroup"></tbody></table>
  <p class="nasi" hidden><output></output><button type="button">さがす言葉を消す</button></p>
  <div class="dasu" data-box><p class="err" role="alert" hidden></p><p class="sen"><output></output></p><button type="button" class="yame" hidden>全部外す</button><i class="mi" aria-hidden="true" hidden></i><button type="button" class="mod" disabled>元にもどす</button><button type="button" class="go">発送済みにする</button></div>
  <footer><p>店・人・町は架空です。送料は900円、品物が8,000円以上で0円。</p></footer></div>`;

function juchu(S){
  font('IBM+Plex+Sans+JP:wght@400;500;600;700');
  mamori(S); S.obi('.dasu');
  const { $, $$, nar, data } = S, D = data, hajime = () => Object.assign(D, { sent:[...ZUMI], sel:[], nao:{}, f:'', w:'', q:'', msg:null, kaeri:0, edit:0, ban:'' }); if (!D.sent) hajime();
  const body = $('.hyo tbody'), er = $('.err'), go = $('.go'), yame = $('.yame'), mod = $('.mod'), q = $('.sagasu input'), e = $('.e'), mi = $('.mi');
  /* 在庫は、受けた順に取り置く。足りなければ、その注文が「在庫不足」になる */
  const calc = () => { const z = { ...ZAIKO }; if (D.nao[2180]) z.kin += 2; const R = {};
    UKE.forEach((o) => { let lack = null; Object.entries(o.hin).forEach(([k, n]) => { if (z[k] < n) lack = [k, n - z[k]]; }); if (!lack) Object.entries(o.hin).forEach(([k, n]) => { z[k] -= n; });
      const w = D.sent.includes(o.no) ? '' : o.wake && !D.nao[o.no] ? o.wake : lack ? 'zai' : ''; R[o.no] = { st:D.sent.includes(o.no) ? 'sent' : w ? 'ng' : 'ok', w, lack }; }); return R; };
  let R = calc();
  const of = (st) => UKE.filter((o) => R[o.no].st === st), hit = (o) => { const k = half(D.q).trim(); return !k || half([o.no, o.na, o.na.replace(' ', ''), o.mati, ...Object.keys(o.hin).map((h) => SINA[h][0])].join(' ')).includes(k); };
  const sagasu = () => !!half(D.q).trim(), nerai = () => of('ok').filter(hit);   // 「全部選ぶ」で選ぶ注文。さがしている間は、さがした中の「出せる」だけ
  const shown = () => UKE.filter((o) => (!D.f || R[o.no].st === D.f) && (!D.w || R[o.no].w === D.w) && hit(o));
  /* 表の行。状態の欄に、理由と、それを直すボタンを並べる */
  const naosu = { nyu:() => '入金を確かめた', ban:() => '番地を入れる', zai:(r) => `予備を${r.lack[1]}枚 使う` };
  const jotai = (o) => { const r = R[o.no]; return r.st === 'sent' ? '<span class="jt"><output aria-live="off">発送済み</output></span>' : r.st === 'ok' ? '<span class="jt"><output aria-live="off">出せる</output></span>' : `<span class="jt"><output aria-live="off">${r.w === 'zai' ? SINA[r.lack[0]][0] + 'が不足' : WAKE[r.w]}</output></span><button type="button" class="nao" value="${o.no}">${naosu[r.w](r)}</button>`; };
  const rows = UKE.map((o) => { const tr = document.createElement('tr'); tr.dataset.k = o.no; tr.setAttribute('role', 'row');
    tr.innerHTML = `<td role="cell" class="c0"><label><input type="checkbox" value="${o.no}" aria-label="${o.no}番 ${o.na}さんを選ぶ"><i></i></label></td><th role="rowheader" scope="row" class="c1">${o.no}</th><td role="cell" class="c2">${o.at}</td><td role="cell" class="c3">${o.na}</td><td role="cell" class="c4">${o.mati}</td><td role="cell" class="c5">${hinHTML(o.hin)}</td><td role="cell" class="c6">${comma(o.yen)}円</td><td role="cell" class="c7">${o.hi}日（${wd(2027, 2, o.hi)}）</td><td role="cell" class="c8"></td>`; return tr; });
  const hen = document.createElement('tr'); hen.className = 'hen'; hen.setAttribute('role', 'row');   // 番地を入れる欄。その注文の行のすぐ下に出る
  hen.innerHTML = `<td role="cell" colspan="9"><form novalidate><label for="ID-b"><output aria-live="off">江本 はるさんの番地</output></label><input id="ID-b" type="text" autocomplete="off" aria-describedby="ID-be"><button type="submit"><output aria-live="off">この番地で出す</output></button><button type="button" class="yameru"><output aria-live="off">やめる</output></button><p class="err" id="ID-be" role="alert" hidden></p></form></td>`;
  function paint(){
    R = calc(); D.sel = D.sel.filter((n) => R[n].st === 'ok'); const L = shown(), n = D.sel.length;
    ['ng', 'ok', 'sent'].forEach((k, i) => { const b = $$('.okiba')[i]; b.querySelector('output').textContent = of(k).length; b.setAttribute('aria-pressed', String(D.f === k && !D.w)); });
    $$('.wake').forEach((b) => { const c = of('ng').filter((o) => R[o.no].w === b.dataset.w).length; b.querySelector('output').textContent = c; b.setAttribute('aria-pressed', String(D.w === b.dataset.w)); b.disabled = !c; });
    { const k = nerai().length; $('.zen').disabled = !k; $('.zen output').textContent = !sagasu() ? '出せる注文を、全部選ぶ' : k ? `さがした中の、出せる${k}件を選ぶ` : 'さがした中に、出せる注文は無い'; }
    const near = document.activeElement; rows.forEach((tr, i) => { const o = UKE[i], r = R[o.no], on = D.sel.includes(o.no), c = tr.querySelector('input'); tr.className = r.st + (on ? ' on' : ''); c.checked = on; c.disabled = r.st !== 'ok'; const h = jotai(o), t = tr.querySelector('.c8'); if (t.dataset.h !== h){ t.dataset.h = h; t.innerHTML = h; } });
    const want = L.map((o) => rows[UKE.indexOf(o)]); if (D.edit && L.some((o) => o.no === D.edit)) want.splice(want.findIndex((t) => +t.dataset.k === D.edit) + 1, 0, hen);
    if (want.length !== body.children.length || want.some((t, i) => body.children[i] !== t)) naraberu(body, want); if (near && S.root.contains(near) && document.activeElement !== near) near.focus({ preventScroll:true });
    $('.hyo').hidden = !L.length; const ns = $('.nasi'); ns.hidden = !!L.length; ns.querySelector('button').hidden = !D.q;
    if (!L.length) ns.querySelector('output').textContent = D.q ? `「${D.q}」に合う注文はありません。番号・名前・町・品で、さがせます。` : D.f === 'ok' ? '今日出せる分は、全部出しました。' : D.f === 'sent' ? 'まだ、1件も出していません。' : '気をつける注文は、もうありません。';
    const lim = L.length < UKE.length; $('.ken output').textContent = `${lim ? (D.w ? WAKE[D.w] : { ng:'出せない', ok:'出せる', sent:'発送済み' }[D.f] || '見つかった') + '注文' : '全部の注文'} ${L.length}件`; $('.kai').hidden = !(D.f || D.w || D.q);
    const yen = UKE.filter((o) => D.sel.includes(o.no)).reduce((s, o) => s + o.yen, 0), m = D.msg, k = D.sel.filter((x) => !L.some((o) => o.no === x)).length, sumi = !!m && !n;   // k = 選んだのに、いま表に出ていない注文
    $('.sen output').innerHTML = sumi ? `<b>${m.no.length}件を<wbr>発送済みにしました。</b><span>${m.no.length}人へのお知らせは、16:00に送ります。</span>` : n ? `<b>${D.kaeri ? `${D.kaeri}件を<wbr>元にもどしました。` : `${n}件を選んでいます`}</b><span>${D.kaeri ? '選んだままです。' : ''}箱 ${n}個　合計 ${comma(yen)}円</span>${k ? `<span class="ka">${k === n ? '選んだ注文は' : `うち${k}件は`}、いま表に出ていません。</span>` : ''}${m ? `<span>さっき出した${m.no.length}件は、まだ元にもどせます。</span>` : ''}` : of('ok').length ? `${D.hazu ? '<b>選んだ印を、全部外しました。</b>' : ''}<span>表の□で、今日出す注文を選びます。</span>` : of('ng').length ? `<span>残りの${of('ng').length}件は、理由を片づけると出せます。</span>` : '<span>今日の14件は、全部出しました。</span>';
    /* 「元にもどす」と「発送済みにする」は、いつも同じ場所に置く。使えない方は、押せない形で残す（入れかえると、続けて押した時に、もう片方が押されるため） */
    yame.hidden = !n; mod.disabled = !m; mod.setAttribute('aria-label', m ? `発送済みにした${m.no.length}件を、元にもどす` : '元にもどす'); go.disabled = sumi; $('.dasu').classList.toggle('sumi', sumi); mi.hidden = !(sumi && m.mi && S.has('art')); if (!mi.hidden && mi.m !== m){ mi.m = m; tisaku(m.no.length); }
    S.root.classList.toggle('eranda', !!n); S.root.classList.toggle('tuku', !n && !!D.hazu);
  }
  /* 箱を運ぶ段取り（絵も小さな絵も同じ）。L = [[今の左, 今の段], [行き先の左, 行き先の段]] を、出す順に。w = 箱の幅。
     1個0.5秒で、先に高い方の段まで上がってから横へ進む。前の箱から0.07秒あけ、それでもぶつかる間は、出発を待つ。全部で1秒まで。段は、床が0 */
  const SEC = .5, yuru = (t) => t * t * (3 - 2 * t);
  const hakobu = (L, w, ue = 0) => {
    const de = [], iti = (i, t) => { const [a, b] = L[i], r = max(a[1], b[1]) + ue, up = (r - a[1]) * .12, dn = (r - b[1]) * .12; t = clamp((t - de[i]) / SEC); return [lerp(a[0], b[0], ease.inOutCubic(clamp((t - up) / (1 - up - dn)))), t < up ? lerp(a[1], r, yuru(t / up)) : t > 1 - dn ? lerp(r, b[1], yuru((t - 1 + dn) / dn)) : r]; };
    const ataru = (i) => { for (let t = 0; t < de[i] + SEC; t += .02){ const [x, d] = iti(i, t); for (let j = 0; j < i; j++){ const [X, E] = iti(j, t); if (abs(x - X) < w - .5 && abs(d - E) < .96) return true; } } return false; };
    L.forEach((_, i) => { de[i] = i ? de[i - 1] + .07 : 0; const s = de[i] + .4; while (de[i] < s && ataru(i)) de[i] += .02; });
    const all = L.length ? de[L.length - 1] + SEC : 0; return { sec:min(1, all), at:(i, k) => iti(i, k * all) };
  };
  /* 上の帯が画面の外にある時は、下の帯で、同じ動きを小さく見せる */
  let stopM = () => {}; const mieru = () => { const b = $('.e').getBoundingClientRect(); return b.top >= parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top') || 0) - 8 && b.bottom <= innerHeight; };
  function tisaku(n){
    stopM(); const w = mi.clientWidth, T = w - 78, M = hakobu(Array.from({ length:n }, (_, i) => { const m = n - 1 - i; return [[(m % 6) * 10, floor(m / 6)], [T + 2 + (5 - i % 6) * 10, floor(i / 6)]]; }), 8.5);
    mi.innerHTML = `<svg viewBox="0 0 ${w} 40" width="${w}" height="40"><path class="mi1" d="M0 33H${T - 6}M${T} 8H${w - 15}V32H${T}ZM${w - 12} 32V15h7l5 8v9Z"/>${[T + 14, w - 8].map((x) => `<circle class="mi2" cx="${x}" cy="33" r="4"/>`).join('')}${Array.from({ length:n }, () => '<g><rect width="8.500" height="7"/><path d="M4.250 0v3.500"/></g>').join('')}</svg>`;
    const g = [...mi.querySelectorAll('g')]; stopM = S.tween(M.sec, (k) => g.forEach((b, i) => { const [x, d] = M.at(i, k); b.setAttribute('transform', `translate(${x.toFixed(1)} ${(24 - d * 9).toFixed(1)})`); }), (k) => k);
  }
  /* 箱の絵。場所ごとに、下から積む。トラックは「発送済み」の場所に止まっている */
  const W = e.clientWidth, Z = [0, 1, 2].map((i) => i * W / 3), GA = nar ? 2 : 3, H = nar ? 76 : 120, YUKA = H - (nar ? 12 : 16), CAB = nar ? 15 : 56, bw = nar ? min(13, floor((W / 3 - 25) / 4) - GA) : min(36, floor((W / 3 - 85) / 5) - GA), bh = round(bw * (nar ? .85 : .78));   // 広い幅では、荷台に5こずつ3段で、14件が全部入る大きさ
  const T0 = Z[2] + (nar ? 3 : 18), T1 = W - CAB - (nar ? 4 : 6), r = nar ? 5 : 10;
  /* 箱の山。置き場ごとに、箱の名札を下から順に持つ。出る時は山の終わりから、入る時は山の終わりへ。だから、下の箱を引きぬく事が無い。箱はどれも同じ形なので、選んだ数だけ、山の終わりの箱を紺にする
     トラックは、奥（運転席の側）から手前へ、下の段から上へ積む。場所 = [左, 段] */
  const BA = ['ng', 'ok', 'sent'], ima = () => UKE.map((o) => BA.indexOf(R[o.no].st)); let yama = [[], [], []], ST = [];
  const put = () => { const P = {}; yama.forEach((L, z) => { const wz = z === 2 ? T1 - T0 - (nar ? 4 : 8) : W / 3 - (nar ? 6 : 24), c = max(1, floor((wz + GA) / (bw + GA))); L.forEach((n, i) => { const x = (i % c) * (bw + GA); P[n] = [z === 2 ? T1 - (nar ? 2 : 4) - bw - x : Z[z] + x, floor(i / c)]; }); }); return P; };
  const saka = nar ? 8 : 28, taka = (x, d) => YUKA - (nar ? 5 : 8) * clamp((x - (T0 - bw - saka)) / saka) - bh - d * (bh + 2);   // 荷台は床より少し高いので、トラックの手前で上がる
  e.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><path class="yuka" d="M0 ${YUKA}H${Z[1] - (nar ? 6 : 24)}M${Z[1]} ${YUKA}H${Z[2] - (nar ? 6 : 24)}"/>
    <path class="kuruma" d="M${T0} ${nar ? 8 : 6}H${T1}V${YUKA - 2}H${T0}Z"/><path class="cab" d="M${T1 + 3} ${YUKA - 2}V${H * .36}h${CAB * .5}l${CAB * .34} ${H * .22}V${YUKA - 2}Z"/><path class="mado" d="M${T1 + (nar ? 6 : 9)} ${H * .42}h${CAB * .3}l${CAB * .2} ${H * .16}h-${CAB * .5}Z"/>
    ${[T0 + (nar ? 12 : 40), T1 + CAB * .45].map((x) => `<circle class="wa1" cx="${x}" cy="${YUKA}" r="${r}"/><circle class="wa2" cx="${x}" cy="${YUKA}" r="${r * .4}"/>`).join('')}
    ${UKE.map((o) => `<g class="hako" data-n="${o.no}"><rect width="${bw}" height="${bh}"/><path d="M${bw / 2} 0V${bh * .5}"/></g>`).join('')}</svg>`;
  const box = new Map($$('.hako').map((g) => [+g.dataset.n, g])); let pos = {}, stopH = () => {};
  const setH = (n, x, d) => box.get(n).setAttribute('transform', `translate(${x.toFixed(1)} ${taka(x, d).toFixed(1)})`), look = () => yama.forEach((L, z) => L.forEach((n, i) => box.get(n).setAttribute('class', 'hako ' + BA[z] + (z === 1 && i >= L.length - D.sel.length ? ' on' : ''))));
  const rest = () => { ST = ima(); yama = BA.map((_, z) => UKE.filter((o, i) => ST[i] === z).map((o) => o.no)); pos = put(); UKE.forEach((o) => setH(o.no, ...pos[o.no])); look(); };
  /* 置き場が変わった注文の数だけ、箱を運ぶ。通り道に、動かない箱がある時（「出せない」から「出せる」へ）は、その上をこえる */
  function okuru(){
    stopH(); const a = pos, N = ima(), far = []; N.forEach((z, i) => { if (z === ST[i]) return; const n = yama[ST[i]].pop(); yama[z].push(n); far.push(n); }); ST = N; const b = pos = put(); look();
    const L = far.map((n) => [a[n], b[n]]), nokori = UKE.map((o) => o.no).filter((n) => !far.includes(n)), ue = max(0, ...L.map(([p, q]) => max(0, ...nokori.filter((n) => b[n][0] > p[0] && b[n][0] < q[0]).map((n) => b[n][1] + 1)) - max(p[1], q[1]))), M = hakobu(L, bw, ue);
    stopH = S.tween(M.sec, (k) => far.forEach((n, i) => setH(n, ...M.at(i, k))), (k) => k);
  }
  const quiet = () => { $('.wa').classList.remove('tomeru'); $$('.err').forEach((n) => { n.hidden = true; }); $$('[aria-invalid]').forEach((n) => n.removeAttribute('aria-invalid')); };
  const redo = (fn, n = go) => { quiet(); D.kaeri = D.hazu = 0; if (D.msg) D.msg.mi = 0; flip(S, '.hyo tbody tr[data-k]', () => S.hold(n, () => { fn(); paint(); })); okuru(); };   // n = 画面の同じ高さに残す物。押した所を、飛ばさない
  const bad = (n, t, inp) => { S.hold(inp || go, () => { n.textContent = t; n.hidden = false; }); if (inp){ inp.setAttribute('aria-invalid', 'true'); S.mamoru(); S.utusu(inp, n, hen); } else S.miseru(n, go); };
  const pick = (b, f, w = '') => { redo(() => { const same = D.f === f && D.w === w; D.f = same ? '' : f; D.w = same ? '' : w; }, b); S.mamoru(); S.miseru(b, '.sagasu', body.children[0]); S.say($('.ken output').textContent); };
  S.on('.okiba', 'click', (ev) => pick(ev.currentTarget, ev.currentTarget.dataset.f));
  S.on('.wake', 'click', (ev) => pick(ev.currentTarget, 'ng', ev.currentTarget.dataset.w));
  const zenbu = () => { D.f = D.w = D.q = ''; q.value = ''; };
  S.on('.kai', 'click', () => { redo(zenbu, $('.sagasu')); S.mamoru(); S.utusu('.ken', body.children[0]); });
  S.on('.nasi button', 'click', () => { redo(() => { D.q = ''; q.value = ''; }, $('.sagasu')); S.mamoru(); S.utusu(q, '.sagasu', body.children[0]); });
  q.value = D.q; S.on(q, 'input', () => { D.q = q.value; quiet(); paint(); });
  S.on('.zen', 'click', () => { redo(() => { D.sel = [...new Set([...D.sel, ...nerai().map((o) => o.no)])]; if (D.f === 'ng' || D.f === 'sent'){ D.f = 'ok'; D.w = ''; } }, $('.zen')); S.miseru('.zen'); S.say(`${D.sel.length}件を選びました。`); });
  S.on(body, 'change', (ev) => { const n = +ev.target.value; if (ev.target.type !== 'checkbox') return; quiet(); D.kaeri = D.hazu = 0; D.sel = ev.target.checked ? [...D.sel, n] : D.sel.filter((x) => x !== n); paint(); look(); S.miseru(ev.target.closest('tr')); });
  const ban = hen.querySelector('input'); ban.value = D.ban; S.on(ban, 'input', () => { D.ban = ban.value; hen.querySelector('.err').hidden = true; ban.removeAttribute('aria-invalid'); });
  const tojiru = () => { D.edit = 0; D.ban = ban.value = ''; }, sono = (n) => { const tr = rows.find((t) => +t.dataset.k === n); if (tr.isConnected) S.utusu(tr.querySelector('input'), tr); else S.utusu('.ken', body.children[0]); }, gyo = (n) => rows.find((t) => +t.dataset.k === n);   // 直した後は、その行の□へ。しぼり込みで行が消えた時は、件数の文へ
  const BAN = (s) => { const v = half(s).replace(/[ー−‐‑–—―]/g, '-').replace(/\s/g, ''); return !v ? '番地を入れてください。例：3-12' : !/\d/.test(v) ? '番地に数字がありません。例：3-12' : s.trim().length > 40 ? `番地が長すぎます（いま${s.trim().length}字）。40字までで書いてください。` : /\d(-|丁目|番地?の?|の)\d|\d番地/.test(v) ? '' : `「${s.trim()}」だけでは、家までとどきません。「3-12」か「45番地」の形で書いてください。`; };
  const fix = (n) => { D.nao[n] = 1; if (n === 2177) tojiru(); R = calc(); if (D.w && !UKE.some((o) => R[o.no].w === D.w)) D.f = D.w = ''; };   // その理由の注文が無くなったら、全部の表にもどす
  S.on(body, 'click', (ev) => { const b = ev.target.closest('button'); if (!b) return;
    if (b.classList.contains('yameru')){ redo(tojiru, gyo(2177)); S.mamoru(); return S.utusu('.nao[value="2177"]', gyo(2177)); } if (!b.classList.contains('nao')) return; const n = +b.value;
    if (R[n].w === 'ban' && S.has('done')){ redo(() => { D.edit = D.edit === n ? 0 : n; }, gyo(n)); S.mamoru(); if (D.edit) S.utusu(ban, hen, gyo(n)); return; }
    redo(() => fix(n), gyo(n)); S.mamoru(); S.say(`${n}番は、出せるようになりました。`); sono(n); });
  S.on(hen.querySelector('form'), 'submit', (ev) => { ev.preventDefault(); const t = BAN(ban.value); if (t) return bad(hen.querySelector('.err'), t, ban); redo(() => fix(2177), gyo(2177)); S.mamoru(); S.say('2177番は、出せるようになりました。'); sono(2177); });
  S.on(go, 'click', () => {
    if (!D.sel.length){ if (S.has('done')){ bad(er, of('ok').length ? '注文が選ばれていません。表の□か、「出せる注文を、全部選ぶ」を押してください。' : '出せる注文がありません。先に「出せない」の理由を片づけてください。'); } return; }
    const mie = shown(), k = D.sel.filter((n) => !mie.some((o) => o.no === n)).length; if (k && S.has('done')){ redo(zenbu); bad(er, `選んだ${D.sel.length}件のうち${k}件が、かくれていました。表を全部にもどしたので、見てから、もう一度押してください。`); S.mamoru(); return; }   // かくれた注文を、見ないまま発送しない
    const far = !mieru(), L = D.sel; redo(() => { D.msg = { no:L, mi:far }; D.sent = [...D.sent, ...L]; D.sel = []; }); S.mamoru(); S.utusu('.sen'); S.say(`${L.length}件を発送済みにしました。元にもどせます。`); });
  /* 元にもどす：ほかの注文を片づけた後でも、次に発送するまで使える。その間に選んだ注文は、選んだまま残す */
  S.on(mod, 'click', () => { const m = D.msg; redo(() => { D.sent = D.sent.filter((n) => !m.no.includes(n)); D.sel = [...new Set([...m.no, ...D.sel])]; D.msg = null; D.kaeri = m.no.length; }); S.mamoru(); S.utusu('.sen'); S.say(`${m.no.length}件を元にもどしました。選んだままです。`); });
  S.on(yame, 'click', () => { redo(() => { D.sel = []; D.hazu = 1; }); S.mamoru(); S.utusu('.sen'); });
  const zero = () => { stopH(); stopM(); if (S._flip) S._flip(); hajime(); q.value = ban.value = ''; quiet(); paint(); rest(); };
  S.play = S.demo(() => { zero(); D.sel = of('ok').map((o) => o.no); paint(); go.click(); });
  S.modosu = S.demo(() => { S.play(); $('.wa').classList.add('tomeru'); });   // 帯を指して見せる時は、画面に付けずに、もとの場所へ置く
  S.one = S.demo(() => { zero(); $('.nao[value="2173"]').click(); });
  S.check = S.demo(() => { zero(); go.click(); });
  S.kara = S.demo(() => { zero(); D.q = q.value = 'たこ'; paint(); });
  S.banti = S.demo(() => { zero(); $('.nao[value="2177"]').click(); hen.querySelector('form').requestSubmit(); });
  S.onStep(() => { quiet(); if (!S.has('done')) D.edit = 0; paint(); });
  ids(S); { const u = S.uid; hen.querySelectorAll('[id],[for],[aria-describedby]').forEach((n) => ['id', 'for', 'aria-describedby'].forEach((a) => { const v = n.getAttribute(a); if (v) n.setAttribute(a, v.replace('ID-', u + '-')); })); }
  paint(); rest();
}
/* 頼み方の文：juchu */
const J_NERAI = '[[今日の注文14件]]を[[箱]]14個に見立て、「出せない・出せる・発送済み」の3つの置き場に分けます。数を見たその場所で、次の仕事ができる画面にします。';
const J1 = [
  ['画面の文字', '「[[ひもの しおのや]]」「今日の受注」「[[2027年2月18日（木）　いま14:10]]」「集荷は16:00。あと1時間50分」「店・人・町は架空です。送料は900円、品物が8,000円以上で0円。」'],
  ['品', Object.entries(SINA).map(([k, [n, y]]) => `${n}${comma(y)}円（在庫${ZAIKO[k]}）`).join('、') + '。在庫は、番号の小さい注文から取り置く'],
  ['注文（印なし＝「出せる」。受けた時刻は、16日18:20から順に、仮でよい）', UKE.map((o) => `${o.no}　${o.na}　${o.mati}　${Object.entries(o.hin).map(([k, n]) => SINA[k][0] + n).join('・')}　${o.hi}日${ZUMI.includes(o.no) ? '　発送済み' : o.wake ? '　' + WAKE[o.wake] : o.no === 2180 ? '　在庫不足' : ''}`)],
  ['表の列', '□、番号、受けた時刻、お客さま、町、品と数、合計、届ける日、今の状態。上に「全部の注文 14件」と、さがす欄'],
  ['出せない理由と、直すボタン', '入金待ち「入金を確かめた」、番地がない「番地を入れる」、在庫不足「予備を2枚 使う」'],
  ['下の帯', '選ぶと「7件を選んでいます　箱 7個　合計 30,270円」「全部外す」。右はしの「元にもどす」「発送済みにする」は場所を固定し、使えない方は無効で残す。画面の下に付いてくる'],
  ['スマホ', '1件を段に組みかえ、届ける日に「着」を付ける'],
];
const J2 = [['書体', 'IBM Plex Sans JP。表は13px、行の高さ40px'], ['3つの数', '56px（スマホ40px）。「出せる」だけ太さ700、ほかは500'], ['太さ600', 'お客さま、合計、今の状態、ボタン'], ['下の帯', '件数18px、「発送済みにする」16px、太さ700']];
const J3 = [['紺', '#12304f。文字と、次に押すボタン1つ'], ['水色', '#e3edf3。上の帯の地。選んだ行は #d3e4ee'], ['朱', '#bf3015。出せない数・理由・知らせだけ'], ['線', '行の下に #c5d3dc の1px']];
const J4 = [['箱', '36×28px（スマホは幅13pxまで）。上のまん中に白いテープ。3px空けて並べ、あふれたら上へ'], ['箱の色', '出せない＝白い地に朱の線、出せる＝#8fb4c9、選んだ箱と発送済み＝紺'], ['トラック', '横から見た形で、前は右。荷台は白く、箱が全部見える'], ['品のしるし', '20px。あじは開いた形、さばは細い魚、いか、きんめは大きな目、しらすは3本の線']];
const J5 = [['箱', '1個0.5秒。山の終わりの箱から0.07秒ずつ。前の箱にぶつかる間は待ち、全部で1秒まで'], ['道すじ', '先に高い方の段へ上がり、横へ。残った箱の上はこえる。もどす時は逆の順'], ['表の行', '0.28秒で新しい場所へ']];
const J6 = [
  ['選ばずに押した', '「注文が選ばれていません。表の□か、「出せる注文を、全部選ぶ」を押してください。」'],
  ['発送済みにした後', '帯が紺に替わり「7件を発送済みにしました。7人へのお知らせは、16:00に送ります。」。「元にもどす」は、次に発送するまで使える'],
  ['続けて押した時', '0.5秒以内に同じ所を押した分は、数えない。ボタンが消えたら、結果の文か、その行の□へ移る'],
  ['番地', '空は「番地を入れてください。例：3-12」。「1」だけは「「1」だけでは、家までとどきません。「3-12」か「45番地」の形で書いてください。」。40字まで。書きかけは残す'],
  ['さがしている時', '「さがした中の、出せる1件を選ぶ」。かくれた分は「うち6件は、いま表に出ていません。」。そのまま押したら、発送せずに表を全部にもどす'],
  ['合う注文が無い', '「「たこ」に合う注文はありません。番号・名前・町・品で、さがせます。」'],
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
      ask:'今日あと何件出せるかが分かる画面にします。大きい字は3つの数だけにし、いちばん大事な「[[出せる]]」だけを太くします。表は、ぎっしり並べても読みまちがえない、形のはっきりした小さな字に。数字は全部同じ幅、金額は右ぞろえ。表の中で太くするのは、[[お客さま]]・合計・今の状態だけです。',
      mine:'大きい数＝いま手を動かせる件数。太い字＝電話で聞かれた時に、最初に探す物。',
      uses:[['color-typography/jpfont', 'IBM Plex Sans JP', '1と7、0と8を見分けやすい、ひきしまった形です。番号と金額が多い表に向きます。', '.hyo']] },
    { id:'color', now:'紺と水色。朱は、手を打つ所だけ。紺のボタンは、いつも1つ。', facts:J3,
      ask:'[[海の店]]らしい紺と水色で静かにまとめ、手を打つ所だけが目に入る画面にします。朱は「出せない」の数と理由だけに使い、飾りには使いません。上の帯だけを、うすい水色の地にします。紺でぬるボタンは、いつも1つだけ。選ぶ前は「出せる注文を、全部選ぶ」、選んだ後は「発送済みにする」を紺にします。',
      mine:'朱＝困っている所だけ。紺のボタン＝次の1手だけ。店の色に替えても、この2つの役は守る。',
      uses:[['dataviz/rules', '1つだけ強調する', '朱は「出せない」だけ。ほかを紺の濃さで見せたので、困っている4件がすぐ見つかります。', '.z0'],
        ['ux-writing/buttons', '主ボタンと副ボタン', '紺でぬるボタンを1つにしました。選ぶ前と後で、入れ替わります。', '.zen']] },
    { id:'art', now:'注文の数だけ、箱がある。発送済みは、トラックの中。', facts:J4,
      ask:'数字を読む前に、[[箱]]の山で、残りの多さが分かるようにします。注文1件を段ボール箱1つで描き、置き場ごとに、床の線の上へ並べます。「発送済み」の箱は、荷台の中が見えるトラックに積みます。箱は、注文の数だけ描いてください。表の品の名前の前には、[[魚]]の形のしるしを付けます。',
      mine:'箱＝1件が1つに見える物（封筒、荷札、伝票）。トラック＝仕事が終わった先。',
      uses:[['dataviz/choose', '数字（KPIタイル）', '数の下に、同じ数だけの箱を置きました。多いか少ないかが、読まなくても分かります。', '.e']] },
    { id:'move', now:'発送済みにした箱が、1つずつ線の上をすべって、トラックに積まれる。', facts:J5, at:'.e', show:(S) => S.play(),
      ask:'[[発送済み]]にした注文が、どこへ行ったかを目で追えるようにします。「発送済みにする」を押すと、選んだ箱だけが、右はしから1つずつ間をあけて床の線の上をすべり、トラックの荷台へ下から積まれます。どの時点でも、箱どうしは重ねません。理由を片づけた注文は、「出せる」の置き場へ同じように移ります。動くのは、場所が変わった箱だけです。数は、すぐ替えます。',
      mine:'動く物＝場所が変わった物だけ。例「担当が決まった依頼の封筒だけが、その人の棚へ移る」',
      tries:[['もう一度動かす', (S) => S.play()], ['入金を確かめる', (S) => S.one()]],
      uses:[['motion-machines/factory', 'コンベヤの合流と間隔の調整', '借りたのは、ぶつからないように間をあけて送る所です。7個の箱が、重ならずに1つずつ荷台へ入ります。', '.e'],
        ['motion/timing', 'ずらしの合計に上限を付ける', '箱が10個でも、全部で1秒まで。数が多い日も、待たせません。', '.e']] },
    { id:'done', now:'選び忘れ・番地のまちがい・合う注文が無い時・元にもどす、を足した。', facts:J6, at:'.hyo tr[data-k="2177"]', show:(S) => S.banti(), open:(S) => S.check(),
      ask:'まちがえても、すぐに直せる画面にします。選ばずに押したら、押す所を帯の上で知らせます。確かめの窓は出さず、同じ帯を結果の文に替えます。「元にもどす」は次の発送まで残し、「発送済みにする」とは場所を分けて固定します。「番地を入れる」は、行のすぐ下に欄を開き、まちがいは欄の下で知らせます。Tabで進んだ所は、帯の下にかくしません。[[注文]]が見つからない時は、さがした言葉を入れて伝えてください。',
      mine:'確かめの窓の代わりに「元にもどす」。もどせない仕事（支払いなど）だけ、押す前に聞く。',
      changes:[['番地のまちがい', '.hen', '行のすぐ下で直す', (S) => S.banti()], ['元にもどす', '.mod', '次に発送するまで、まとめてもどせる', (S) => S.modosu()], ['合う注文が無い', '.nasi', 'さがした言葉を入れて伝える', (S) => S.kara()]],
      tries:[['選ばずに押す', (S) => S.check(), '.dasu']],
      uses:[['ux-writing/buttons', '取り消し（元に戻す）', '「本当によいですか」と毎回聞く代わりに、押した後で7件まとめてもどせます。', '.dasu'],
        ['accessibility/forms', 'エラーの特定と説明', 'どの注文の、何が足りないかを、欄のすぐ下に書きます。', '.dasu']] },
  ],
  fixes:[
    ['上に数字のカードが4枚並び、見ても次に何をすればよいか分からない。', 'カードをやめて、1本の帯を3等分してください。左から「出せない・出せる・発送済み」です。それぞれの数の真下に、理由ごとのボタンか「出せる注文を、全部選ぶ」を置き、数を押したら、下の表がその[[注文]]だけになるようにします。'],
    ['「発送済みにする」を押すたびに「よろしいですか？」の窓が出て、じゃまになる。', '窓は出さず、すぐに発送済みにしてください。そのかわり、下の帯を「7件を発送済みにしました。」に替え、「元にもどす」を、次に発送するまで使えるようにします。押すと、7件とも、選んだ状態のまま元の場所にもどします。2つのボタンは場所を分けて固定し、続けて押しても、もう片方が押されないようにしてください。'],
  ],
  recipe:[['3つの数', '56px。「出せる」だけ太さ700'], ['表', '13px、行の高さ40px、行の線 #c5d3dc'], ['箱', '36×28px、3px空ける。注文1件に1つ'], ['箱の移動', '1個0.5秒、0.07秒ずつ。全部で1秒まで'], ['色', '紺 #12304f、水色 #e3edf3、朱 #bf3015'], ['書体', 'IBM Plex Sans JP（太さ400・500・600・700）']],
  reduce:'箱はすべらず、トラックの中へすぐ移ります。数と、下の帯の文は、同じように替わります。',
  prompt:`${J_NERAI}[[干物の通販の店（架空）]]が、16:00の集荷までに、今日の注文を出し切るための、受注の管理画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：上の帯を横に3等分し、どの場所も、数・箱・次にする事を縦に並べる。数はしぼり込みのボタンを兼ねる。帯の下は、1件1行のつめた表。いちばん下に、選んだ件数と合計、「発送済みにする」。
・見せ方：注文1件が箱1つ。「出せない」は朱の線の白い箱、「出せる」は水色、選ぶと紺。「発送済み」は、荷台の中が見えるトラックに積む。
・動き：発送済みにした箱だけが、右はしから1つずつ、重ならずに床の線の上をすべってトラックに積まれる。
・終わり方：確かめの窓は出さず、帯を結果の文に替える。「元にもどす」は「発送済みにする」と場所を分けて固定し、次に発送するまで使える。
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
body{ margin:24px; font:14px/1.6 sans-serif; color:#12304f; overflow-wrap:anywhere; }
.obi{ position:relative; width:600px; max-width:100%; height:150px; background:#e3edf3; }
.kazu{ position:absolute; top:10px; margin:0; font-size:15px; }
.kazu b{ font-size:44px; line-height:1; }
.hako{ position:absolute; left:0; top:0; height:23px; background:#8fb4c9; }
.hako::after{ content:""; position:absolute; left:calc(50% - 2px); top:0; width:4px; height:11px; background:#fff; }
.sumi{ background:#12304f; }
li{ list-style:none; border-bottom:1px solid #c5d3dc; } ul{ padding:0; width:600px; max-width:100%; }
label{ display:block; padding:9px 0; } button{ min-height:44px; padding:0 18px; font:inherit; } button:disabled{ pointer-events:none; }
</style>
<div class="obi"><p class="kazu" style="left:16px">出せる <b id="n0"></b> 件</p><p class="kazu" style="left:52%">発送済み <b id="n1"></b> 件</p></div>
<ul id="hyo"></ul>
<!-- 2つのボタンは、いつも同じ場所に置く（入れかえると、続けて押した時に、もう片方が押される） -->
<button id="modosu" disabled>元にもどす</button> <button id="dasu">発送済みにする</button> <p id="kekka" role="status" tabindex="-1"></p>
<script>
// 注文の一覧。sumi = 発送済みか
const chumon = ['2171 森本 けい', '2172 白石 なお', '2174 浜名 あさ', '2175 戸田 みき', '2176 岡部 そう'].map((na) => ({ na, sumi:false }));
const obi = document.querySelector('.obi'), ugokasu = !matchMedia('(prefers-reduced-motion:reduce)').matches;
let mae = [], itu = -999;   // さっき発送済みにした注文（次に発送するまで、元にもどせる）と、押した時刻
const siraseru = (t) => { kekka.textContent = t; kekka.scrollIntoView({ block:'nearest' }); };   // 結果の文が、画面の外にならないように
// 続けて押した2回目（0.5秒以内）で、いまいる所を失わないように。Enter の続けてと、押しっぱなしは、数えない
for (const v of ['mousedown', 'keydown']) addEventListener(v, (e) => { if ((e.repeat || performance.now() - itu < 500) && (v === 'keydown' ? e.key === 'Enter' : !e.target.closest('input, textarea, select'))) e.preventDefault(); }, true);
chumon.forEach((c) => {
  c.hako = document.createElement('i'); c.hako.className = 'hako'; obi.append(c.hako);
  const li = document.createElement('li'); li.innerHTML = '<label><input type="checkbox"> ' + c.na + '</label>';
  c.box = li.querySelector('input'); hyo.append(li);
});
function kaku(){
  const W = obi.clientWidth, w = Math.min(30, W * .08), okiba = [0, 0];   // okiba = それぞれの置き場に、いくつ並べたか
  const ugoku = chumon.filter((c) => c.b !== undefined && c.b !== +c.sumi), n = ugoku.length, kara = n ? ugoku[0].b : 0;   // 置き場が変わる箱と、出る所
  if (!kara) ugoku.reverse();   // 出口に近い箱から出すと、重ならない
  const aida = Math.min(80, 500 / Math.max(1, n - 1)), ue = n < chumon.length ? 26 : 0;   // 残る箱がある時は、その上をこえる
  chumon.forEach((c) => {
    const b = +c.sumi, a = c.x, x = (b ? W * .52 : 16) + okiba[b]++ * w * 1.1, i = ugoku.indexOf(c), doko = (x, y, offset) => ({ transform:'translate(' + x + 'px,' + y + 'px)', offset });
    c.hako.style.width = w + 'px'; c.hako.style.transform = doko(x, 110).transform; c.hako.classList.toggle('sumi', c.sumi);
    if (ugokasu && a !== undefined && a !== x) c.hako.animate(i < 0 ? [doko(a, 110, 0), doko(x, 110, 1)] : [doko(a, 110, 0), doko(a, 110 - ue, .15), doko(x, 110 - ue, .85), doko(x, 110, 1)],
      { duration:i < 0 ? 250 : 500, delay:i < 0 ? (b === kara && n ? 250 + aida * (n - 1) : 0) : i * aida, easing:'ease-in-out', fill:'backwards' });   // 残った箱は、出た後に詰める
    c.x = x; c.b = b; c.box.disabled = c.sumi; if (c.sumi) c.box.checked = false;
  });
  n0.textContent = okiba[0]; n1.textContent = okiba[1]; modosu.disabled = !mae.length;   // 数は、並べた箱の数から出す
}
dasu.onclick = () => {
  const erabi = chumon.filter((c) => c.box.checked);
  if (!erabi.length){ if (performance.now() - itu > 800) siraseru('注文が選ばれていません。□に印を付けてください。'); return; }   // 発送した直後に続けて押された分は、数えない
  mae = erabi; itu = performance.now(); mae.forEach((c) => { c.sumi = true; }); kaku();
  siraseru(mae.length + '件を発送済みにしました。次に発送するまで、元にもどせます。');
};
modosu.onclick = () => {
  mae.forEach((c) => { c.sumi = false; c.box.checked = true; }); const n = mae.length; mae = []; itu = performance.now(); kaku();
  siraseru(n + '件を元にもどしました。選んだままです。'); kekka.focus();   // 押したボタンが効かなくなるので、いる所を結果の文へ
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
const ymd = (s) => s.split('-').map(Number), tuki = (s) => { const [y, m] = ymd(s); return y * 12 + m - 1; }, hiduke = (s) => { const [y, m, d] = ymd(s); return `${y === KYOU[0] ? '' : y + '年'}${m}月${d}日（${wd(y, m, d)}）`; }, hidukeY = (s) => { const [y, m, d] = ymd(s); return `${y}年${m}月${d}日`; };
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
        <div class="hib"><p id="ID-k">次の約束（決まった時だけ）</p><div class="hk" role="group" aria-labelledby="ID-k">${HIBI.map((h, i) => { const b = (x, c, a) => `<button type="button" class="${c}" value="${x.v}" ${a} aria-label="5月${x.d}日（${x.w}）${c === 'kuro' ? '休み' : ''}"><b>${x.d}</b><small>${x.w}</small></button>`; return h.w === '日' ? '' : `<span class="ky">${i && HIBI[i - 1].w === '日' ? b(HIBI[i - 1], 'kuro', 'aria-disabled="true"') : ''}${b(h, 'siro', 'aria-pressed="false"')}</span>`; }).join('')}</div><p class="tyu">濃い鍵盤は休みの日。点は、もう約束がある日。</p><p class="kasa" role="status" hidden></p></div>
        <p class="f f2"><label for="ID-d">もっと先の日</label><input id="ID-d" type="date" min="2027-05-12" max="2029-05-11" aria-describedby="ID-e1"></p>
        <button type="submit" class="go">記録を足す</button><p class="err" id="ID-e1" role="alert" hidden></p></form>
      <div class="kekka"><p><output></output></p><button type="button" hidden><output>取り消す</output></button></div>
      <ol class="kiroku"></ol>
    </section>
  </div>
  <footer><p>店・人・町は架空です。月の目安は、この画面のために決めた値です。</p></footer></div>`;

function kokyaku(S){
  font('BIZ+UDPMincho:wght@400;700'); font('BIZ+UDPGothic:wght@400;700');
  /* D.modo = 人ごとの「取り消す」。別の人を見てもどっても、その人に次の記録を足すまで残る。D.last = いま足したばかりの人 */
  const { nar, data } = S, migi = S.$('.migi'), D = data, hajime = () => Object.assign(D, { who:'k7', open:true, add:{}, yaku:{}, mae:{}, draft:{}, modo:{}, j:0, q:'', last:null }); if (!D.who) hajime();
  ids(S); mamori(S);
  /* スマホでは、詳細の欄（migi）を選んだ人の行の中へ入れる。検索でその行が消えると、欄ごと画面から外れるので、外れている間は migi の中をさがす */
  const naka = () => S.root.contains(migi), $ = (x) => S.$(x) || (naka() ? null : migi.querySelector(x)), $$ = (x) => { const L = S.$$(x); return L.length || naka() ? L : [...migi.querySelectorAll(x)]; };
  const ul = $('.ichi'), q = $('.sagasu input'), f = $('form'), ta = $('textarea'), dt = $('input[type=date]'), er = $('.err'), kekka = $('.kekka');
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
    KYAKU.forEach((c) => { const n = li.get(c.id), on = c.id === D.who && D.open, b = n.querySelector('button'); n.className = (on ? 'on ' : '') + (denwa(c) ? 'den' : yaku(c) ? 'yak' : 'mada'); if (nar) b.setAttribute('aria-expanded', String(on)); else if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); n.querySelector('.kk').hidden = !D.draft[c.id] || on; n.querySelector('.st').innerHTML = jotai(c).replace('年', '年<wbr>'); n.querySelector('.tm1 output').textContent = nan(c) ? nan(c) + 'か月前' : 'きょう'; });
    const L = order.map((k) => li.get(k)); if (L.length !== ul.children.length || L.some((n, i) => ul.children[i] !== n)) naraberu(ul, L);
    if (nar){ const at = li.get(D.who); if (D.open && ul.contains(at)){ const kie = migi.hidden || !naka(); if (migi.parentNode !== at) at.append(migi); migi.hidden = false; if (kie) kenban(ima()); } else migi.hidden = true; }   // かくれている間は幅が測れないので、出た時に鍵盤を描き直す
    if (near && ul.contains(near) && document.activeElement !== near) near.focus({ preventScroll:true });
    const no = $('.nasi'); no.hidden = !!L.length; if (!L.length) no.querySelector('output').textContent = `「${D.q}」に合う人はいません。名前・ふりがな・町で、さがせます。`;
    $('h3 output').textContent = KYAKU.filter(denwa).length;
  }
  /* 日の鍵盤：白い鍵盤を押すと、その日が次の約束に入る。黒い鍵盤は休みの日曜。だれかの約束がある日には、点 */
  const kagi = () => { $$('.siro').forEach((b) => { b.setAttribute('aria-pressed', String(b.value === dt.value)); b.classList.toggle('ten', KYAKU.some((c) => yaku(c) === b.value)); }); kasa(); };
  /* もう約束がある日を選んだ時は、だれの約束かを言う。1日に2軒まわる日もあるので、止めはしない */
  const kasa = () => { const p = $('.kasa'), L = dt.value ? KYAKU.filter((c) => c.id !== D.who && yaku(c) === dt.value) : [], t = L.length && S.has('done') ? `${hiduke(dt.value)}は、${L.map((c) => c.na + 'さん').join('と')}の約束があります。時間をずらせるなら、このまま足せます。` : ''; p.hidden = !t; if (p.textContent !== t) p.textContent = t; };
  const syu = () => $$('.syu input').find((r) => r.checked).value, kata = () => { const v = syu() === '訪問'; $('.tyo').hidden = !v; $('.f1 output').textContent = v ? 'したこと' : '話したこと'; kagi(); };
  /* 月の鍵盤：白い鍵盤1つが1か月。調律した月は緑、約束の月は金色、目安の月は金色の枠。どの月かは、鍵盤の下に2行の字で書く。年は、上の布に書く */
  function kenban(c, k = 1){   // k = 約束の月・今日調律した月の鍵盤が、押される割合
    const W = $('.ken').clientWidth || 480, u = W / KN, h = nar ? 34 : 44, Y = 17, done = new Set(logs(c).filter((l) => l[3] ? l[4] : /調律/.test(l[2]) && l[1] === '訪問').map((l) => tuki(l[0]))), y = yaku(c) ? tuki(yaku(c)) : 0, me = tuki(mae(c)) + c.goto, x = (t) => (t - K0 + .5) * u;
    /* 字は、大事な順に置く。同じ月には1つだけ。近い字は、重ならないように少しずらす。前の前の調律は、すき間がある時だけ */
    const J = []; [[y, '約束', 'kin'], [y ? 0 : me, '目安', 'kin'], [tuki(mae(c)), '調律', 'im'], [K_IMA, '今月', 'im'], ...[...done].sort((p, q) => q - p).map((t) => [t, '調律', ''])].forEach(([t, na, cl]) => { if (t >= K0 && t < K0 + KN && !J.some((o) => o.t === t || !cl && abs(x(o.t) - x(t)) < 30)) J.push({ t, na, cl, x:x(t) }); });
    J.sort((p, q) => p.t - q.t); for (let n = 0; n < 8; n++) J.forEach((o, i) => { const z = J[i + 1], d = z ? 29 - (z.x - o.x) : 0; if (d > 0){ o.x -= d / 2; z.x += d / 2; } o.x = clamp(o.x, 13, W - 13); });
    $('.ken').innerHTML = `<output aria-hidden="true"><svg viewBox="0 0 ${W} ${h + 61}" width="${W}" height="${h + 61}" aria-hidden="true"><path class="fe" d="M0 0H${W}V${Y}H0Z"/>${Array.from({ length:KN }, (_, i) => { const t = K0 + i, cl = done.has(t) ? 'zumi' : t === y ? 'yak' : t === me && !y ? 'me' : 'si', d = t === y || t === K_IMA && D.mae[c.id] ? 8 * k : 0; return `<rect class="${cl}" x="${(i * u + .5).toFixed(1)}" y="${Y}" width="${(u - 1).toFixed(1)}" height="${(h + d).toFixed(1)}" rx="1.500"/>`; }).join('')}
      <path class="ya" d="M${(x(K_IMA) - 4).toFixed(1)} ${h + 32}h8l-4 -6Z"/>${[2025, 2026, 2027].map((v) => `<text class="ne" x="${(max(0, v * 12 - K0) * u + 4).toFixed(1)}" y="12.500">${v}年</text>`).join('')}${J.map((o) => `<text class="${o.cl}" x="${o.x.toFixed(1)}" y="${h + 45}">${o.na}<tspan x="${o.x.toFixed(1)}" dy="13">${o.t % 12 + 1}月</tspan></text>`).join('')}</svg></output>`;
  }
  function paintOne(){
    const c = ima(); $('.kana').textContent = c.kana; $('.na').textContent = c.na; $('.mati').textContent = c.mati; $('.e').innerHTML = `<svg viewBox="0 0 200 156" aria-hidden="true">${PIANO[c.p]}</svg>`;
    $('.d0').textContent = `${c.p === 'g' ? 'グランド' : 'アップライト'}　${c.nen}年製　${c.toko}`; $('.d1').textContent = c.saki;
    $('.kado').textContent = `前の調律は${hidukeY(mae(c))}。目安は${c.goto}か月ごと。${yaku(c) && tuki(yaku(c)) >= K0 + KN ? `約束は、この鍵盤より先の${hidukeY(yaku(c))}。` : ''}`; kenban(c);
    $('.kiroku').replaceChildren(...logs(c).map((l, i, A) => { const n = document.createElement('li'); n.dataset.k = 'r' + (A.length - i); if (l[3]){ n.className = 'new'; n.dataset.new = 1; } const o = (x) => l[3] ? `<output aria-live="off">${x}</output>` : x; n.innerHTML = `<time datetime="${l[0]}">${o(hidukeY(l[0]))}</time><b>${o(l[1])}</b><span>${o(esc(l[2]))}</span>`; return n; }));
    const d = D.draft[c.id] || { t:'', d:'', s:'電話', y:true }; ta.value = d.t; dt.value = d.d; $$('.syu input').forEach((r) => { r.checked = r.value === d.s; }); $('.tyo input').checked = d.y; kata();
    const m = D.modo[c.id]; kekka.querySelector('output').textContent = !m ? 'これまでの記録' : D.last === c.id ? m.msg : 'きょう足した記録は、まだ取り消せます。'; kekka.querySelector('button').hidden = !m;
  }
  const quiet = () => { er.hidden = true; [ta, dt].forEach((n) => n.removeAttribute('aria-invalid')); }, bad = (t, n) => { er.textContent = t; er.hidden = false; n.setAttribute('aria-invalid', 'true'); $('form').dataset.er = n === ta ? 'f1' : 'f2'; S.mamoru(); S.utusu(n, er, 0, '.go'); };
  /* 押した行が、画面の同じ高さに残るようにする（スマホでは、上で開いていた詳細が閉じるため） */
  const hold = (n, fn) => nar || !S.mise() ? S.hold(n, fn) : fn();
  S.on(ul, 'click', (ev) => { const b = ev.target.closest('.ichi > li > button'); if (!b) return; const id = b.parentNode.dataset.k; hold(b, () => { D.open = !nar || D.who !== id || !D.open; D.who = id; quiet(); D.last = null; paintList(true); if (D.open) paintOne(); }); S.mamoru(); if (D.open && !nar) S.hiraku(b, '.na', 0, b, '.kao', '.koto'); else S.miseru(b, '.kao', 0, '.koto'); if (D.open) S.say(`${ima().na}さん。${jotai(ima())}`); });
  S.on('.jun input', 'change', (ev) => { flip(S, nar ? '.none' : '.ichi li[data-k]', () => { D.j = +ev.target.value; paintList(); }, .35); S.miseru(ev.target.parentNode, '.ichi li'); S.say(`${ev.target.nextElementSibling.textContent}に並べました。`); });
  q.value = D.q; S.on(q, 'input', () => { D.q = q.value; paintList(); }); S.on('.nasi button', 'click', () => { D.q = q.value = ''; paintList(); S.mamoru(); S.utusu(q); });
  S.on('.syu input', 'change', (ev) => S.miseru(ev.target.parentNode, '.tyo'));
  S.on(f, 'input', () => { quiet(); kata(); if (ta.value || dt.value) D.draft[D.who] = { t:ta.value, d:dt.value, s:syu(), y:$('.tyo input').checked }; else delete D.draft[D.who]; });
  S.on('.hk', 'click', (ev) => { const b = ev.target.closest('button'); if (!b) return; if (b.className === 'kuro'){ quiet(); if (S.has('done')){ $('.kasa').hidden = true; er.textContent = yasumi(b.value); er.hidden = false; $('form').dataset.er = 'hib'; S.miseru(er, b); } return; } dt.value = dt.value === b.value ? '' : b.value; f.dispatchEvent(new Event('input')); S.mamoru(); S.miseru(b, '.kasa', '.f2'); });
  let stopK = () => {}; const yasumi = (d) => `${hiduke(d)}は休みの日です。ほかの日を入れてください。`;
  /* 記録と一覧の行を、同じ0.4秒で動かす。スマホでは、開いているページの高さを変えずに、ほかの行だけを入れかえる */
  const ugoku = (fn) => flip(S, '.ichi li[data-k], .kiroku li[data-k]', () => hold(kekka, fn), .4);
  let tasi = -1e4;   // さいごに足した時刻
  function hozon(){
    if (performance.now() - tasi < 800 && !ta.value.trim() && !dt.value) return;   // 足した直後に続けて押された分は、数えない（欄は、もう空になっている）
    const c = ima(), t = ta.value.trim(), d = dt.value, s = syu(), v = s === '訪問', ty = v && $('.tyo input').checked; quiet();
    if (S.has('done')){
      if (!t) return bad(`${v ? 'した' : '話した'}ことを、ひとことでも書いてください。次に${v ? '訪ねる' : '電話する'}時の手がかりになります。`, ta);
      if (d && d.length < 11 && d <= KYO) return bad(`${hiduke(d)}は、${d === KYO ? 'きょうです' : 'もうすぎています'}。あすから後の日を入れてください。`, dt);
      if (d.length > 10 || d > '2029-05-11') return bad(`${hiduke(d)}は、2年より先です。年をたしかめてください。`, dt);
      if (d && wd(...ymd(d)) === '日') return bad(yasumi(d), dt);
    } else if (!t) return;
    const was = denwa(c), at = order.indexOf(c.id), L = { old:D.yaku[c.id], oldM:D.mae[c.id] };
    ugoku(() => {
      D.add[c.id] = [[KYO, s, t, 1, ty], ...(D.add[c.id] || [])]; if (ty) D.mae[c.id] = KYO; if (d || ty) D.yaku[c.id] = d; delete D.draft[c.id];   // 調律したら、すんだ約束は消える
      paintList(); const n = order.indexOf(c.id), out = was && !denwa(c), go = n !== at ? `一覧の${n + 1}番目へ移りました。` : '';
      L.msg = `${ty ? '調律を記録しました。' : '記録を足しました。'}${out ? `「電話をする人」から外れ${go ? '、' : 'ました。'}` : ''}${go}`; D.modo[c.id] = L; D.last = c.id; paintOne(); });
    tasi = performance.now(); S.mamoru(); S.utusu('.kekka p', kekka, ...(nar ? ['.ken', '.kiroku li'] : ['.kiroku li', '.ken'])); if (ty) sizumu(c); if (d || ty){ stopK(); stopK = S.tween(.6, (k) => kenban(c, k)); } S.say(L.msg);
  }
  S.on(f, 'submit', (ev) => { ev.preventDefault(); hozon(); });
  S.on('.kekka button', 'click', () => { const c = ima(), L = D.modo[c.id], tugi = D.draft[c.id], mo = (o, x) => { if (x === undefined) delete o[c.id]; else o[c.id] = x; }; stopK(); stopH(); ugoku(() => { const [r] = D.add[c.id].splice(0, 1); D.draft[c.id] = { t:tugi && tugi.t.trim() ? r[2] + '\n' + tugi.t : r[2], d:tugi && tugi.d || (yaku(c) !== (L.old ?? c.yaku) ? D.yaku[c.id] : ''), s:r[1], y:r[1] !== '訪問' || r[4] }; mo(D.yaku, L.old); mo(D.mae, L.oldM); mo(D.modo); D.last = null; ho(c); paintList(); paintOne(); }); tasi = -1e4; S.mamoru(); S.utusu(ta, 0, '.f1', '.go'); S.say('取り消しました。書いた文は、欄に残っています。'); });   // もう次の文を書き始めていたら、その前に足す
  const zero = () => { if (S._flip) S._flip(); stopK(); stopH(); hajime(); tasi = -1e4; KYAKU.forEach(ho); q.value = ''; $$('.jun input')[0].checked = true; quiet(); paintList(); paintOne(); };
  const kaku = (t, d) => { ta.value = t; dt.value = d; f.dispatchEvent(new Event('input')); };
  S.play = S.demo(() => hold(kekka, () => { zero(); kaku('25日の午前にうかがう。', '2027-05-25'); hozon(); }));
  S.tyo = S.demo(() => hold(kekka, () => { zero(); $$('.syu input')[1].checked = true; kaku('調律。下がったラの音を合わせた。', ''); hozon(); }));
  S.jun = S.demo(() => { zero(); const r = $$('.jun input')[1]; r.checked = true; r.dispatchEvent(new Event('change', { bubbles:true })); });
  S.kara = S.demo(() => { zero(); hozon(); });
  S.yasumi = S.demo(() => { zero(); kaku('日曜がよいとのこと。', '2027-05-16'); hozon(); });
  S.inai = S.demo(() => { zero(); D.q = q.value = 'やまだ'; paintList(); });
  S.kasa = S.demo(() => { zero(); kaku('20日の午後がよいとのこと。', '2027-05-20'); });
  S.onStep(() => { quiet(); kasa(); });
  $$('.jun input')[D.j].checked = true; paintList(); paintOne();
}
/* 頼み方の文：kokyaku */
const K_NERAI = '[[ピアノの調律]]の間があいた人を見つけて電話をし、話したことと次の約束を、その場で残せる画面にします。';
const K1 = [
  ['画面の文字', '「[[杉の音 ピアノ調律所]]」「[[2027年5月11日（火）]]」「電話をする人 5人」「目安の月になって、次の約束がない人です。」「店・人・町は架空です。」'],
  ['お客さま（名前・町・作られた年・何か月ごと・前の調律。「グランド」のほかはアップライト）', KYAKU.map((c) => `${c.na}　${c.mati}　${c.p === 'g' ? 'グランド' : ''}${c.nen}年　${c.goto}　${c.mae.replace(/-0?/g, '/')}${c.yaku ? '（5月20日に約束）' : ''}`)],
  ['佐野さんのページ', '玄関わきの和室。訪ねる前に「犬がいる。玄関で名前を言ってから入る。」。記録は2026年10月19日 電話「るす。伝言をのこした。」と調律2回'],
  ['仮に作ってよい物', 'ふりがなと、佐野さん以外の置き場所・訪ねる前に・記録'],
  ['計算', 'すぎた月＝前の調律からの月数−目安。0以上で、約束がない人が「電話をする人」'],
  ['並べかえ', '電話する順、名前の順、約束が近い順'],
  ['書く欄', '「きょうの記録」電話・訪問・メール、「話したこと」、「次の約束」、「もっと先の日」、「記録を足す」'],
  ['次の約束', 'あすから14日のボタン。押すと日付の欄に入る。日曜は休み。もう約束がある日には点。来年からの日は年も出す'],
  ['訪問の時', '「調律した」の□（はじめから印）。足すと、月数と順番を数え直す'],
  ['スマホ', '選んだ行のすぐ下に開き、もう一度押すと閉じる。月の流れは、記録のすぐ上へ'],
];
const K2 = [['書体', '名前と題は BIZ UDPMincho、ほかは BIZ UDPGothic'], ['大きさ', '選んだ人の名前38px（スマホ28px）、「5」52px（スマホ44px）、一覧の名前18px、本文14px、説明13px'], ['太さ700', '電話をする人の「目安を7か月すぎた」と、「記録を足す」だけ']];
const K3 = [['深い緑', '#17382d。上の帯、文字、「記録を足す」'], ['うすい緑', '#e9f0ec。選んだ行と、右のページ'], ['金色', '#8a6210。電話をする人の状態と、選んだ印の下線'], ['線', '#bccbc3 の1px。角は丸めない']];
const K4 = [['ピアノ', 'SVG。アップライトは正面、グランドは横から。金具だけ金色'], ['月の鍵盤', '白い鍵盤30個＝2025年3月から2027年8月。上の濃い緑の布に、年。調律は #24513f、目安は金色の枠、約束は #b98a26。下に「調律 10月」と2行で書く。今月に▲'], ['日の鍵盤', '白12、濃い緑2（休みの日曜）。押すと4px下がり、金色になる'], ['一覧の帯', '1か月＝幅4pxの棒。目安に縦の線。すぎた分は高さ14px、ほかは9px']];
const K5 = [['記録', '0.4秒。「これまでの記録」の下のふちから出て、前の記録を下へ押す'], ['一覧の行', '同じ0.4秒で新しい順番へ。並べかえは0.35秒'], ['約束・調律の月', '0.6秒。鍵盤が8px下がり、金色・緑になる'], ['調律した時', '0.6秒。一覧の棒が、左から順に沈んで消える']];
const K6 = [
  ['話したことが空', '「話したことを、ひとことでも書いてください。次に電話する時の手がかりになります。」'], ['日曜', '「5月16日（日）は休みの日です。ほかの日を入れてください。」'],
  ['すぎた日', '「5月10日（月）は、もうすぎています。あすから後の日を入れてください。」'], ['足した後', '「記録を足しました。「電話をする人」から外れ、一覧の5番目へ移りました。」「取り消す」。取り消すは、人ごとに次の記録まで残す。続けて押された分は数えない'],
  ['もう約束がある日', '「5月20日（木）は、梅原 たけさんの約束があります。時間をずらせるなら、このまま足せます。」'], ['いない人', '「「やまだ」に合う人はいません。名前・ふりがな・町で、さがせます。」'],
];
IT.kokyaku = XS.item({
  cls:'mx-x-work-kokyaku', name:'顧客の一覧と詳細：間があいた人に電話をして、記録と次の約束を残す', en:'Customer Ledger',
  head:['顧客の一覧と詳細', '間があいた人をさがして電話をし、記録と次の約束を残す'],
  kata:['左に[[お客さま]]の一覧、右に選んだ1人のページを置く。選んだ行と右のページを、同じ地の色でつなぐ。', '一覧は、[[次に連絡する人]]が上。[[間があいた長さ]]を、行の中の短い帯と、目安の線で見せる。', '右は、[[会う前に知っておく事]]・これまでの流れ・書く欄・記録の順。書くと、すぐ下の記録に足される。', '記録を足すと、左の並びと[[連絡する人の数]]も、その場で変わる。'],
  tags:['顧客', '一覧と詳細', '並べかえ', 'さがす', 'やり取りの記録', '予定'],
  desc:'ピアノの調律師が、間があいたお客さまに電話をして、次の約束を決める画面です。左の一覧は、電話をする順。棒の数が、前の調律からの月数で、線をこえた金色が、目安をすぎた分です。右には、その人のピアノ、訪ねる前に知っておく事、これまでの記録。次の約束は、あすから14日の鍵盤を押して選びます。濃い緑の鍵盤は、休みの日曜です。足すと、記録がすぐ下に入り、左の一覧では「電話をする人」の下へ移ります。訪問して調律した日は、たまった棒が、鍵盤のように沈んで0にもどります。',
  html:kyHTML, build:kokyaku,
  steps:[
    { id:'frame', now:'左に12人の一覧、右に選んだ1人のページ。書く欄のすぐ下に、記録。', facts:K1,
      ask:K_NERAI + '左4割が12人の一覧、右6割が、選んだ1人のページです。左は、上から「電話をする人」の数、さがす欄、並べかえ、一覧。はじめは電話する順にし、いちばん上の人を選んでおきます。右は、名前とピアノ、訪ねる前に知っておく事、月の流れ、書く欄、記録の順です。まず骨組みだけを、線と14pxの文字で。絵は四角にし、計算と記録は動かします。',
      mine:'調律＝くり返し来てもらう用事（車検、歯の検診、庭の手入れ）。表の「何か月ごと」と「訪ねる前に」を、自分の用事に書きかえる。',
      uses:[['ui-components/overlay', '一覧を見ながら詳細や設定を見たい', '一覧を消さずに、横へ詳細を出しました。次の人へ、すぐ移れます。', '.migi'],
        ['ui-components/input', 'セグメンテッドコントロール', '並べかえは3つだけなので、開くメニューにせず、並べて見せました。', '.jun']] },
    { id:'type', now:'人の名前だけを、大きな明朝に。説明は、小さなゴシック。', facts:K2,
      ask:'数や記録より先に、[[人の名前]]が目に入る、手書きの帳面のように静かな画面にします。名前と題だけを、線の細い明朝にし、選んだ人の名前をいちばん大きくします。町・日付・説明は、小さくても読みやすいゴシックで、名前とはっきり差を付けてください。',
      mine:'大きな明朝＝主役の名前（人・家・作品）。数字を主役にしたい画面なら、逆にする。',
      uses:[['color-typography/jpfont', 'BIZ UDPMincho', '小さくしても、かすれにくい明朝です。一覧の18pxの名前にも使えます。', '.na'],
        ['color-typography/typo', 'セリフ／サンセリフ', '名前は明朝、ほかはゴシック。字の種類だけで、主役と説明が分かれます。', '.kao']] },
    { id:'color', now:'選んだ行と右のページが、同じ緑でつながった。金色は、電話をする人だけ。', facts:K3,
      ask:'[[古いピアノ]]の、深い緑と金具の金色だけでまとめます。地は白です。選んだ行と右のページを、同じうすい緑でぬり、間に線を引かず、左から右へ1枚の紙が続いて見えるようにします。金色は、「電話をする人」の状態の字と、選んだ印の下線だけに使います。',
      mine:'深い色＝その仕事の道具の色。明るい金色＝いま手を動かす相手だけ。',
      uses:[['color-typography/theory', 'モノクロマティック（単色）', '緑の濃さを変えた3色に、金色を1つだけ足しました。', '.migi']] },
    { id:'art', now:'月数が、鍵盤の数で見える。約束の日も鍵盤で選び、休みの日曜は濃い緑。', facts:K4,
      ask:'あと何か月、何か月すぎた、を計算しなくても、見て分かるようにします。右の帯は、[[ピアノの白い鍵盤]]に見立て、鍵盤1つを1か月にします。調律した月・目安の月・約束の月を、色で分けてください。一覧の各行にも、前の調律からの月数だけ細い棒を並べ、目安の所に縦の線を引きます。名前の横には、その人の[[ピアノ]]の形を描きます。次の約束を選ぶ14日も、同じ鍵盤にし、休みの日曜だけを濃い緑の鍵盤にします。',
      mine:'鍵盤＝1か月や1日が1つに見える、その仕事の物（畑の畝、薬の箱のます）。縦の線＝目安は、必ず残す。',
      uses:[['dataviz/dashboard', '目標と実績（ゲージとバレット）', '棒が、目安の線をこえたかどうかだけを見せます。12人を、縦にくらべられます。', '.ichi li:first-child']] },
    { id:'move', now:'書いた記録が、ふちの下から出る。同時に、左の一覧で順番が変わる。', facts:K5, at:'.kiroku', show:(S) => S.play(),
      ask:'1回の記録で、右と左の2か所が変わったことに気づける動きにします。「記録を足す」を押すと、新しい記録が、[[記録]]の上のふちの下から出てきて、前の記録を1段ずつ下へ押します。同時に左の一覧では、その人の行が、新しい順番の所へ動きます。約束の月の[[鍵盤]]は、押されたように深く下がります。どれも、行き過ぎずに止めます。調律した日は、一覧のその人の棒も、鍵盤のように沈んで消えます。',
      mine:'動かすのは「足された物」と「順番が変わった物」だけ。例「請求書を足すと、下の合計の行が1段下がる」',
      tries:[['もう一度動かす', (S) => S.play()], ['調律を終えた', (S) => S.tyo()], ['名前の順に並べる', (S) => S.jun(), '.jun']],
      uses:[['motion-machines/ui', '輪転機で刷り出される速報一覧', '借りたのは、新しい1行が細いすき間から出て、前の行を下へ押す所です。', '.kiroku'],
        ['motion/enter', '並び替え（シャッフル）', '行を消して出し直さず、前の場所から新しい場所へ動かしました。', '.ichi']] },
    { id:'done', now:'空・休みの日・すぎた日を、欄の近くで知らせる。書きかけは消えない。', facts:K6, open:(S) => S.kara(),
      ask:'[[電話]]をしながら片手で使っても、書いたことを失わない画面にします。話したことが空なら、なぜ要るのかも言います。約束の日が、休みの日曜・すぎた日・2年より先なら、日にちを入れた文で知らせ、入れた物は消しません。ほかの人の約束がある日は、だれの約束かを言います。別の人へ移っても、書きかけと「取り消す」は残し、取り消したら、書いた文を欄へもどしてください。',
      mine:'日曜の決まり（濃い緑の鍵盤）は、自分の休みに書きかえる。知らせの文には、必ず「入れた日」をそのまま入れる。',
      changes:[['休みの日', '.f2', '日にちを入れて言う', (S) => S.yasumi()], ['取り消す', '.kekka', '書いた文は、欄にもどる', (S) => S.play()], ['いない人', '.nasi', 'さがせる言葉を教える', (S) => S.inai()]],
      tries:[['空のまま足す', (S) => S.kara(), 'form'], ['約束が重なる日を選ぶ', (S) => S.kasa(), '.f2']],
      uses:[['mobile-ui/input', '途中で消えないように', '別の人を見てもどっても、書きかけの文が残っています。', 'textarea'],
        ['mobile-ui/input', 'エラーは欄のすぐ下に', '書く欄の中で知らせるので、どこを直すかが、すぐ分かります。', 'form']] },
  ],
  fixes:[
    ['行を押すと別のページへ移り、もどるたびに、一覧が先頭からになる。', 'ページを移らないでください。左に一覧を残したまま、右の6割だけを、選んだ[[お客さま]]に替えます。選んだ行と右のページは、同じうすい緑の地でつなげます。スマホでは、選んだ行のすぐ下に開いてください。'],
    ['丸い顔写真と灰色のカードが並び、だれに連絡すればよいか分からない。', '顔写真とカードはやめて、1人を線でしきった1行にしてください。行には名前と町、前の[[調律]]からの月数だけ並べた細い棒、目安の線を置きます。目安を多くすぎた人から順に並べ、その人だけ金色の太い字にします。'],
  ],
  recipe:[['左と右', '13：17'], ['一覧の行', '高さ58px、名前18px、棒は1か月に幅4px'], ['2つの鍵盤', '月は30本、日は白12と濃い緑2。押した所が4〜8px下がる'], ['動き', '0.4〜0.6秒。行き過ぎない'], ['色', '緑 #17382d、うすい緑 #e9f0ec、金 #8a6210'], ['書体', 'BIZ UDPMincho と BIZ UDPGothic']],
  reduce:'記録と一覧の行は動かず、新しい並びにすぐ替わります。約束の月は、下がった鍵盤の形で出て、調律した人の棒は、すぐ消えます。',
  prompt:`${K_NERAI}[[1人でやっているピアノの調律師（架空）]]の、お客さまの一覧と詳細の画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：左4割が12人の一覧、右6割が選んだ1人のページ。選んだ行と右のページを、同じうすい緑の地でつなぐ。右は、名前とピアノ・訪ねる前に・月の流れ・書く欄・記録の順。
・見せ方：一覧は電話する順。前の調律からの月数だけ細い棒を並べ、目安の線をこえた分を金色で高くする。右の帯は、白い鍵盤1つが1か月。次の約束は、あすから14日の鍵盤で選び、休みの日曜は濃い緑の鍵盤。
・動き：足した記録が、ふちの下から出て、前の記録を下へ押す。同時に、一覧の行が新しい順番へ動く。調律した人の棒は、左から沈んで消える。
・終わり方：約束が決まると「電話をする人」の数がへる。足した後の「取り消す」は、別の人を見てもどっても残る。書きかけは消さない。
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
body{ margin:0; font:14px/1.6 "BIZ UDPGothic", sans-serif; color:#17382d; overflow-wrap:anywhere; }
.naka{ display:grid; grid-template-columns:13fr 17fr; max-width:900px; }
#ichi{ margin:0; padding:0; list-style:none; } #ichi li{ border-bottom:1px solid #bccbc3; background:#fff; }
#ichi li.on, #migi{ background:#e9f0ec; } #ichi li.on{ position:relative; z-index:1; }   /* 選んだ行と右を、同じ地の色でつなぐ */
#ichi button{ width:100%; padding:10px 16px; border:0; background:none; color:inherit; font:inherit; text-align:left; cursor:pointer; }
#ichi b, h2{ font:400 18px "BIZ UDPMincho", serif; } h2{ font-size:34px; margin:0; }
.den span{ color:#8a6210; font-weight:700; } #migi{ padding:20px; }
#kiroku{ margin:16px 0 0; padding:0; list-style:none; overflow:clip; } #kiroku li{ padding:8px 0; border-top:1px solid #bccbc3; }
input, #migi button{ min-height:44px; padding:0 10px; border:1px solid #6f877c; background:#fff; color:inherit; font:inherit; } #migi #tasu{ background:#17382d; color:#fff; } #migi button:disabled{ background:none; color:#5b7268; pointer-events:none; }
@media (max-width:599px){ .naka{ grid-template-columns:1fr; } }
</style>
<div class="naka"><ul id="ichi"></ul><section id="migi"><h2 id="na"></h2>
<p><label>話したこと<br><input id="hanasi"></label></p><p><label>次の約束<br><input id="hi" type="date"></label></p>
<button id="tasu">記録を足す</button> <button id="modosu" disabled>取り消す</button><p id="sirase" role="status" tabindex="-1"></p><ol id="kiroku"></ol></section></div>
<script>
const KYO = '2027-05-11';   // きょう。本物では、その日の日付を入れる
// sugi = 目安をすぎた月（まだなら −）、yaku = 次の約束、kaki = 書きかけ、mae = 取り消す時にもどす物（人ごとに、次の記録を足すまで残る）
const hito = [['佐野 ひで', 7], ['相沢 みのり', 3], ['飯塚 こう', 2], ['宇野 さち', -2]].map(([na, sugi]) => ({ na, sugi, yaku:'', log:['前の調律'], kaki:['', ''], mae:null })); hito[3].yaku = '2027-05-20';
let ima = hito[0], itu = -999;   // itu = さいごに足した・取り消した時刻
// 続けて押した2回目（0.5秒以内）で、いまいる所を失わないように。Enter の続けてと、押しっぱなしは、数えない
for (const v of ['mousedown', 'keydown']) addEventListener(v, (e) => { if ((e.repeat || performance.now() - itu < 500) && (v === 'keydown' ? e.key === 'Enter' : !e.target.closest('input, textarea, select'))) e.preventDefault(); }, true);
hito.forEach((h) => { h.li = document.createElement('li'); h.li.innerHTML = '<button><b>' + h.na + '</b><br><span></span></button>'; h.li.onclick = () => { ima.kaki = [hanasi.value, hi.value]; ima = h; [hanasi.value, hi.value] = h.kaki; sirase.textContent = ''; kaku(); }; });
const denwa = (h) => h.sugi >= 0 && !h.yaku;   // 電話をする人か
function kaku(){
  const koko = document.activeElement;
  hito.sort((a, b) => denwa(b) - denwa(a) || !!b.yaku - !!a.yaku || b.sugi - a.sugi);
  hito.forEach((h) => {
    h.li.className = (h === ima ? 'on ' : '') + (denwa(h) ? 'den' : '');
    h.li.querySelector('span').textContent = h.yaku ? h.yaku + ' に約束' : h.sugi >= 0 ? '目安を' + h.sugi + 'か月すぎた' : '目安まで' + -h.sugi + 'か月';
    ichi.append(h.li);
  });
  if (ichi.contains(koko)) koko.focus({ preventScroll:true });   // 並べなおしても、いる所を変えない
  modosu.disabled = !ima.mae;
  na.textContent = ima.na; kiroku.innerHTML = '';
  ima.log.forEach((t) => { const li = document.createElement('li'); li.textContent = t; kiroku.append(li); });
}
const ugokasu = !matchMedia('(prefers-reduced-motion:reduce)').matches;
const suberu = (el, y) => { if (ugokasu && y) el.animate([{ transform:'translateY(' + y + 'px)' }, { transform:'none' }], { duration:400, easing:'cubic-bezier(.2,.7,.2,1)' }); };
const siraseru = (t) => { sirase.textContent = t; if (t) sirase.scrollIntoView({ block:'nearest' }); };   // 知らせの文が、画面の外にならないように
const kasanari = () => hi.value && hito.find((h) => h !== ima && h.yaku === hi.value);
hi.onchange = () => { const h = kasanari(); siraseru(h ? h.na + 'さんの約束がある日です。時間をずらせるなら、このまま足せます。' : ''); };
function dameHi(){   // 約束に入れられない日なら、わけを返す。日曜は休み
  if (!hi.value) return ''; const [y, m, d] = hi.value.split('-').map(Number), w = new Date(y, m - 1, d).getDay(), hiduke = (y === 2027 ? '' : y + '年') + m + '月' + d + '日（' + '日月火水木金土'[w] + '）';
  return hi.value.length < 11 && hi.value <= KYO ? hiduke + 'は、' + (hi.value === KYO ? 'きょうです' : 'もうすぎています') + '。あすから後の日を入れてください。' : hi.value.length > 10 || hi.value > '2029-05-11' ? hiduke + 'は、2年より先です。年をたしかめてください。' : w ? '' : hiduke + 'は休みの日です。ほかの日を入れてください。';
}
tasu.onclick = () => {
  if (performance.now() - itu < 800 && !hanasi.value.trim()) return;   // 足した直後に続けて押された分は、数えない
  if (!hanasi.value.trim()){ hanasi.focus(); siraseru('話したことを、ひとことでも書いてください。'); return; }
  const dame = dameHi(); if (dame){ hi.focus(); siraseru(dame); return; }   // 入れた日は、消さない
  const mae = new Map(hito.map((h) => [h, h.li.getBoundingClientRect().top]));   // 並べかえる前の場所
  ima.mae = [hanasi.value, hi.value, ima.yaku]; ima.log.unshift(hanasi.value); if (hi.value) ima.yaku = hi.value; kaku();
  hito.forEach((h) => suberu(h.li, mae.get(h) - h.li.getBoundingClientRect().top));
  [...kiroku.children].forEach((li) => suberu(li, -kiroku.firstChild.offsetHeight));   // 新しい記録が、前の記録を下へ押す
  hanasi.value = hi.value = ''; itu = performance.now(); sirase.textContent = '記録を足しました。'; sirase.focus();
};
modosu.onclick = () => {   // 書いた文は、欄へもどす。もう次の文を書き始めていたら、その前に足す
  const [t, h, y] = ima.mae; itu = performance.now(); ima.log.shift(); ima.yaku = y; ima.mae = null; hanasi.value = [t, hanasi.value].filter(Boolean).join(' '); hi.value = hi.value || h;
  kaku(); hanasi.focus(); siraseru('取り消しました。書いた文は、欄に残っています。');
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
const ASIBA = `<path class="pl" d="M22 26V122M178 26V122"/><path class="pl n" d="M61 26V122M100 26V122M139 26V122"/><path class="bd" d="M18 54h164M18 88h164"/><path class="pl t" d="M18 42h164M18 76h164M18 110h164M22 88 61 54M61 122 100 88M139 54 178 88M100 88 139 122"/>`;
const siHTML = `<div class="wa">
  <header class="ue" data-box><p class="mise">あおば塗装店</p><h3>4月12日（${wd(2027, 4, 12)}）から17日（${wd(2027, 4, 17)}）の進行表</h3></header>
  <section class="mati" aria-label="4軒の家" data-box><p class="yu">土曜の夕方には、こうなります。</p><ul>${IE.map((h, i) => `<li style="--c:${h.c};--c1:${mixW(h.c, .2)};--c2:${mixW(h.c, .55)};--t:${h.t}"><div class="e" data-pic="${h.na}さん邸"><svg viewBox="0 0 200 130" aria-hidden="true">${IEZU[i]}<path class="ji" d="M0 122.500h200"/></svg><svg class="asi" viewBox="0 0 200 130" aria-hidden="true">${ASIBA}</svg></div><p class="nm"><b>${h.na}<wbr>さん邸</b><span class="iro">${h.iro}</span></p><p class="lm">足場を<wbr>はずす日 ${limT(h)}</p></li>`).join('')}</ul></section>
  <section class="naosu" aria-label="直す所" data-box><h5>直す所 <b><output></output></b></h5><ul></ul></section>
  <section class="hyo" aria-label="人ごとの予定" data-box>
    <ol class="hibi">${HI.map((d, i) => { const h = IE.find((x) => x.lim === i); return `<li><b>${d}</b>日 ${wd(2027, 4, d)}${h ? `<span class="hata" style="--c:${h.c};--t:${h.t}">${h.na}の足場をはずす</span>` : ''}</li>`; }).join('')}</ol>
    <ul class="hito">${HITO.map((t) => `<li><b>${t}</b><span>あき<output></output>日</span></li>`).join('')}</ul>
    <div class="ba">${HITO.map((_, r) => HI.map((_, d) => `<i class="ma${YASUMI[r + '-' + d] ? ' yasu' : ''}" data-r="${r}" data-d="${d}" style="--r:${r};--d:${d}">${YASUMI[r + '-' + d] ? '休み' : ''}</i>`).join('')).join('')}${IE.filter((h) => h.lim < 6).map((h) => `<i class="sen" style="--d:${h.lim};--c:${h.c}"></i>`).join('')}<i class="ato" hidden></i></div>
  </section>
  <section class="sita" aria-label="動かす・知らせる" data-box><div class="ugo"><div class="ko" aria-hidden="true" hidden></div><p class="err" role="alert" hidden></p><p class="itu"><output></output></p><div class="oki"></div></div><div class="siru"><button type="button" class="go"><output></output></button></div></section>
  <footer><p>店・人・家は架空です。塗る順と日数は、この画面のために決めた値です。</p></footer></div>`;

function shinko(S){
  font('Zen+Kaku+Gothic+New:wght@500;700;900');
  const { $, $$, nar, data:D } = S, ba = $('.ba'), er = $('.err'), pos0 = () => Object.fromEntries(SIGOTO.map((j) => [j.id, { r:j.r, s:j.s }]));
  const hajime = () => Object.assign(D, { pos:pos0(), sel:null, hist:[], sent:null, nin:5, msg:'', uti:null }); if (!D.pos) hajime();
  mamori(S); S.obi(S.nar ? '.ugo' : '.sita'); S.atama = (el) => nar && el && ba.contains(el) ? $('.hito').offsetHeight : 0;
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
  /* スマホの列の幅（%）。棒1本の幅がどれも同じになるように、重なった人の列を広げる。ほかの列は、名前が1行に入る幅（30px）より細くしない */
  let RETU = HITO.map((_, r) => ({ x:r * 20, w:20 }));
  function retu(){
    const W = ba.clientWidth || 200, m = HITO.map((_, r) => max(1, ...SIGOTO.filter((j) => at(j).r === r).map((j) => j.m))), all = m.reduce((a, b) => a + b, 0), n = m.filter((v) => v < 2).length, hoso = W / all < 30 && n < 5, one = hoso ? min(30, W / 7) : W / all, hon = hoso ? (W - one * n) / (all - n) : one; let x = 0;
    RETU = m.map((v) => { const w = (v > 1 ? hon * v : one) / W * 100, o = { x, w }; x += w; return o; }); $('.hyo').style.setProperty('--retu', RETU.map((c) => c.w.toFixed(3) + '%').join(' ')); $('.hyo').classList.toggle('semai', one < 34); $('.hyo').classList.toggle('tate', min(one, hon) < 33);   // tate = 棒が細くて、家の名前（2字）を横に書けない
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
    const add = (t, c, d) => { const b = document.createElement('button'); b.type = 'button'; b.className = c; Object.assign(b.dataset, d); if (c === 'hoka') b.setAttribute('aria-label', t + 'を選ぶ'); b.append(Object.assign(document.createElement('output'), { textContent:t })); oki.append(b); };
    /* 置ける所が無い棒を選んだ時は、代わりに動かせる棒を出す。直す所のある棒が先 */
    const ugoku = sel && !P.length ? [...new Set([...L.map((x) => x.id), ...SIGOTO.map((j) => j.id)])].map((id) => J[id]).filter((j) => j !== sel && places(j).length) : [];
    if (sel){ u.textContent = P.length ? `${name(sel)}（${sel.n}日）を、どこへ移しますか。` : `${name(sel)}（${sel.n}日）は、${L.length ? '今のままでは置ける所がありません。' : 'ほかに置ける日がありません。'}${ugoku.length > 2 ? `動かせる棒は、あと${ugoku.length}本。たとえば、次の2本です。` : ugoku.length ? `動かせる棒は、次の${ugoku.length}本です。` : 'いま動かせる棒は、ありません。'}`; ugoku.slice(0, 2).forEach((j) => add(name(j), 'hoka', { j:j.id })); P.slice(0, 4).forEach((p) => add(`${HITO[p.r]}さん ${HI[p.s]}日から`, 'ok', { r:p.r, s:p.s })); add('やめる', 'ya', {}); }
    else { u.textContent = D.msg || '棒を押すと、動かせる日が見えます。'; if (D.hist.length) add(D.uti === null ? '棒を、1つ前にもどす' : '元にもどす', 'mo', {}); }
    const g = $('.go'), ch = D.sent ? HITO.filter((_, r) => SIGOTO.some((j) => (D.sent[j.id].r === r || at(j).r === r) && (D.sent[j.id].r !== at(j).r || D.sent[j.id].s !== at(j).s))) : HITO; g.disabled = !!D.sent && !ch.length; $('.hyo').classList.toggle('sumi', g.disabled); g.firstChild.textContent = !D.sent ? 'この予定を、5人に知らせる' : ch.length ? `変わった${ch.length}人に、知らせる` : `${D.nin}人に知らせました`; return ch.length;
  }
  const quiet = () => { er.hidden = true; $('.wa').classList.remove('tomeru'); }, sel = (id) => { quiet(); D.sel = id; D.msg = ''; D.uti = null; paint(); S.mamoru(); if (id) S.say($('.ugo output').textContent); };
  /* 選んだ棒・移した棒と、置ける所（近い順）を、下の帯の上の、見える所へ送る。入れば、板を全部見せる */
  const miru = (id, koko = true) => { const p = at(J[id]), tooi = (m) => abs(m.dataset.r - p.r) + abs(m.dataset.d - p.s), L = [bar.get(id), ...$$('.ma.ok').sort((a, b) => tooi(a) - tooi(b)), nar ? 0 : '.ba', 0, nar ? $('.hyo') : '.hibi']; if (koko) S.utusu(...L); else S.miseru(...L); };
  /* はまる動き：近くまで来て、いちど遅くなり、最後のすき間でぴたっと入る */
  const hama = (k) => k < .7 ? .92 * ease.outCubic(k / .7) : .92 + .08 * ((k - .7) / .3) ** 2;
  function move(id, r, s, keep){
    const j = J[id], p = at(j); r = clamp(r, 0, 4); s = clamp(s, 0, 6 - j.n); const same = r === p.r && s === p.s; quiet();
    flip(S, '.bo', () => { bar.get(id).style.transform = ''; if (!same){ D.hist.push([id, p.r, p.s]); D.pos[id] = { r, s }; D.uti = j.h; D.msg = `${name(j)}を、${HITO[r]}さんの${hiT(s)}からに移しました。`; } if (!keep) D.sel = null; paint(); }, .36, hama);
    S.mamoru(); bar.get(id).style.zIndex = 5; S._flipEnd = setTimeout(() => { if (bar.get(id)) bar.get(id).style.zIndex = ''; }, 500);
    if (!same) S.say(D.msg + (check().length ? `直す所は、あと${check().length}つです。` : '直す所は、なくなりました。')); return !same;
  }
  S.offs.push(() => clearTimeout(S._flipEnd));
  /* 押して選び、板の空いた所を押して移す。矢印キーでも1日ずつ動く */
  let drag = null, skip = false;
  bar.forEach((b, id) => {
    S.on(b, 'click', (e) => { e.stopPropagation(); if (skip){ skip = false; return; } sel(D.sel === id ? null : id); if (D.sel) miru(id); });
    S.on(b, 'keydown', (e) => { const v = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1] }[e.key]; if (!v) return; e.preventDefault(); const [dd, dr] = nar ? [v[1], v[0]] : v, p = D.pos[id]; if (D.sel !== id) sel(id); if (!move(id, p.r + dr, p.s + dd, true)) S.say('これより先へは、動かせません。'); miru(id); });
    S.on(b, 'pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; drag = { id, x:e.pageX, y:e.pageY, on:false }; });
  });
  const cell = () => { const w = ba.clientWidth, h = ba.clientHeight; return nar ? { d:h / 6 } : { d:w / 6, r:h / 5 }; }, naka = () => RETU.map((c) => (c.x + c.w / 2) / 100 * ba.clientWidth), toX = (i, C = naka()) => { const a = clamp(floor(i), 0, 3); return lerp(C[a], C[a + 1], i - a); }, toR = (x, C = naka()) => { const a = clamp(C.filter((c) => c <= x).length - 1, 0, 3); return (x - C[a]) / (C[a + 1] - C[a]) + a; }, tame = (u) => { const n = round(u), f = u - n; return n + f * (.2 + 1.6 * abs(f)); };   // 1ますの近くで重くなり、吸い寄せられる
  const go = (e) => { if (!drag) return; const dx = e.pageX - drag.x, dy = e.pageY - drag.y, j = J[drag.id], p = at(j), c = cell(); if (!drag.on){ if (Math.hypot(dx, dy) < 5) return; drag.on = true; if (S._flip) S._flip(); sel(drag.id); $('.ato').hidden = false; ba.classList.add('hiku'); }
    const ud = clamp((nar ? dy : dx) / c.d, -p.s, 6 - j.n - p.s), ur = clamp(nar ? toR(toX(p.r) + dx) - p.r : dy / c.r, -p.r, 4 - p.r), a = $('.ato'); drag.s = p.s + round(ud); drag.r = p.r + round(ur); const X = (nar ? toX(p.r + tame(ur)) - toX(p.r) : tame(ud) * c.d), Y = (nar ? tame(ud) * c.d : tame(ur) * c.r);
    bar.get(drag.id).style.transform = `translate(${X}px,${Y}px)`; bar.get(drag.id).style.zIndex = 6; a.style.cssText = `--n:${j.n};--r:${drag.r};--s:${drag.s};--x:${RETU[drag.r].x}%;--w:${RETU[drag.r].w}%`;
    const b0 = ba.getBoundingClientRect(); a.hidden = drag.soto = e.clientX < b0.left - 40 || e.clientX > b0.right + 40 || e.clientY < b0.top - 40 || e.clientY > b0.bottom + 40; };   // 板から40pxより外へ出たら、行き先の枠を消す。そこで離したら、動かさない
  const oku = () => { const g = drag; drag = null; $('.ato').hidden = true; ba.classList.remove('hiku'); return g; };
  const yame = (t) => { const g = oku(), b = bar.get(g.id); flip(S, '.bo', () => { b.style.transform = ''; D.sel = null; D.msg = t; paint(); }, .2); S._flipEnd = setTimeout(() => { b.style.zIndex = ''; }, 300); S.say(t); };
  const up = (e) => { if (skip || drag && drag.on){ skip = true; setTimeout(() => { skip = false; }, 0); } if (!drag) return; if (!drag.on){ drag = null; return; } if (drag.soto || e.type === 'pointercancel') return yame('板の外で離したので、動かしていません。'); const g = oku(); move(g.id, g.r, g.s); miru(g.id, false); };
  addEventListener('pointermove', go); addEventListener('pointerup', up); addEventListener('pointercancel', up); S.offs.push(() => { removeEventListener('pointermove', go); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); });
  /* 棒のすぐ外（14pxまで）を押した時も、いちばん近い棒を選ぶ。スマホの棒は細いので、列のすき間まで押せる所にする */
  const tikai = (e) => { let id = null, d = 15; bar.forEach((b, k) => { const r = b.getBoundingClientRect(), n = Math.hypot(max(r.left - e.clientX, 0, e.clientX - r.right), max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (n < d){ d = n; id = k; } }); return id; };
  S.on(ba, 'click', (e) => { if (skip){ skip = false; return; } if (!D.sel){ const id = tikai(e); if (id){ sel(id); miru(id); } return; } const m = e.target.closest('.ma'); if (!m) return; const j = J[D.sel], r = +m.dataset.r, d = +m.dataset.d; let s = d; if (!fits(j, r, d)) for (let i = 1; i < j.n; i++) if (d - i >= 0 && fits(j, r, d - i)){ s = d - i; break; } move(j.id, r, s); miru(j.id); });
  const esc = (e) => { if (e.key !== 'Escape') return; if (drag && drag.on){ skip = true; return yame('引くのを、やめました。動かしていません。'); }   // 離した時の「押した」は、数えない
    if (!D.sel || !ukeru(S, e)) return; const id = D.sel; sel(null); S.utusu(bar.get(id)); };   // どこにいても、Esc でやめる
  addEventListener('keydown', esc); S.offs.push(() => removeEventListener('keydown', esc));
  const modosu = () => { const [id, r, s] = D.hist.pop(); flip(S, '.bo', () => { D.pos[id] = { r, s }; D.sel = null; D.uti = J[id].h; D.msg = `${name(J[id])}を、${HITO[r]}さんの${hiT(s)}からに、もどしました。`; paint(); }, .36, hama); S.mamoru(); S.utusu($('.oki .mo') || '.ugo .itu', bar.get(id)); S.say(D.msg); };
  S.on($('.oki'), 'click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.className === 'ok'){ const id = D.sel; move(id, +b.dataset.r, +b.dataset.s); miru(id); } else if (b.className === 'mo') modosu(); else if (b.className === 'hoka'){ sel(b.dataset.j); miru(D.sel); } else { const id = D.sel; sel(null); S.utusu(bar.get(id)); } });
  S.on($('.naosu ul'), 'click', (e) => { const b = e.target.closest('button'); if (!b) return; sel(b.dataset.j); miru(D.sel); });
  S.on('.go', 'click', () => { const L = check(); if (L.length){ sel(L[0].id); if (S.has('done')){ er.textContent = `直す所が、あと${L.length}つあります。1つめの棒を選びました。`; er.hidden = false; } miru(D.sel); return; }   // 知らせの文は、いつも見える下の帯に出し、棒の所まで送る
    const n = D.sent ? paint() : 5; if (!n) return; D.nin = n; D.sent = JSON.parse(JSON.stringify(D.pos)); D.sel = D.uti = null; D.msg = `${n < 5 ? '変わった' : ''}${n}人のスマホに、自分の行だけを送りました。`; paint(); S.mamoru(); S.utusu('.ugo .itu', '.siru'); S.say(D.msg); });   // 知らせた後も「元にもどす」は残す。もどすと、変わった人にだけ、もう一度知らせられる
  const zero = () => { if (S._flip) S._flip(); stopA(); was = {}; hajime(); quiet(); paint(); };
  S.play = S.demo(() => { zero(); move('b1', 0, 2); });
  S.naosita = () => { zero(); D.pos.b1 = { r:0, s:2 }; D.pos.b9 = { r:4, s:1 }; paint(); };
  S.mada = S.demo(() => { zero(); $('.go').click(); });
  S.okuru = S.demo(() => { S.naosita(); $('.go').click(); });
  S.nai = () => { zero(); sel('b5'); $('.wa').classList.add('tomeru'); };
  S.onStep(() => { quiet(); }); paint();
}
/* 頼み方の文：shinko */
const S_NERAI = '[[塗装店]]の1週間の予定から、重なりと期限すぎを見つけ、その場で動かして、5人に知らせられる画面にします。';
const S1 = [
  ['画面の文字', '「[[あおば塗装店]]」「4月12日（月）から17日（土）の進行表」「土曜の夕方には、こうなります。」「棒を押すと、動かせる日が見えます。」「この予定を、5人に知らせる」「店・人・家は架空です。塗る順と日数は、この画面のために決めた値です。」'],
  ['家（足場をはずす日）', IE.map((h) => `${h.na}さん邸　${h.iro}　${limT(h)}`)],
  ['仕事（はじめの置き方）', HITO.map((t, r) => `${t}　${SIGOTO.filter((j) => j.r === r).map((j) => `${IE[j.h].na}の${NURI[j.w]}＝${HI[j.s]}日${j.n > 1 ? `と${HI[j.s] + 1}日` : ''}`).join('、')}${r === 2 ? '、12日は休み' : r === 0 ? '、17日は休み' : ''}`)],
  ['人の名前の下', '「あき1日」。休みでも仕事でもない日の数'],
  ['置いてよい所', '休みでない、ほかの仕事と重ならない、足場をはずす前の日までに終わる、洗い・下塗り・中塗り・上塗りの順が守られる'],
  ['直す所（2つ）', '「真壁さんの13日（火）に、2つの仕事が重なっています。」「白浜さん邸の上塗りが、足場をはずす16日（金）にかかっています。」。横に「動かせる日を見る」'],
  ['選んだ時', '「西村さん邸の下塗り（2日）を、どこへ移しますか。」「真壁さん 14日から」「小笹さん 13日から」「やめる」'],
  ['スマホ', '縦と横を入れかえ、列が人、行が日。人の名前は上に付いてくる。重なった人の列は広げ、棒は幅24px以上。棒のすぐ外を押しても選べる。棒の字は、家が横書き、作業が縦書き。4軒の絵は横1列。移す先のボタンは、画面の下に付いてくる'],
];
const S2 = [['書体', 'Zen Kaku Gothic New の500・700・900'], ['大きさ', '「直す所」の数32px、日にちの数字28px（スマホ20px）、棒と人の名前15〜16px、説明13px'], ['棒の字', '家の名前は700、作業は500']];
const S3 = [['墨', '#22262a。文字、線、ボタン'], ['灰', '#eceeed。上と下の帯'], ['家の色', IE.map((h) => `${h.iro} ${h.c}`).join('、')], ['棒', '洗い＝白に色のふち、下塗り＝色20%にふち、中塗り＝色55%、上塗り＝色100%'], ['赤', '#c8201c。直す所の文、棒の左の「!」、期限にかかる家']];
const S4 = [['家', 'SVG。三角の屋根・平屋・2階と平屋・片流れの4つ。屋根と戸は #41474d'], ['足場', '灰色の柱5本、板2段、筋かい。赤い時は、両はしの柱と板だけ'], ['棒の右はし', '3〜9pxのぎざぎざ。中塗りと上塗りだけ']];
const S5 = [['棒', '0.36秒。7割の時間で92%、残りの8%は速くなりながら'], ['マウスで引く時', '1ますからのずれ f を f×(0.2＋1.6×|f|) にする。板の外で離すと、もどる'], ['足場', '0.5秒。上から下へ消える'], ['下の帯', '移した後は画面の下に付き、その家の小さな絵でも、足場がはずれる']];
const S6 = [
  ['直す所があるのに押した', '下の帯に「直す所が、あと2つあります。1つめの棒を選びました。」。その棒まで、画面を送る'], ['置ける所がない', '「杉江さん邸の洗い（1日）は、今のままでは置ける所がありません。動かせる棒は、あと8本。たとえば、次の2本です。」と、その2本のボタン'],
  ['直し終えた', '「重なりも、期限すぎもありません。」'], ['移した後', '「白浜さん邸の上塗りを、戸川さんの14日（水）からに移しました。」と「元にもどす」'],
  ['知らせた後', '「5人のスマホに、自分の行だけを送りました。」と「棒を、1つ前にもどす」。動かしたら「変わった2人に、知らせる」'], ['キー', '矢印で1日・1人ずつ動く。Esc でやめる。移した後も、その棒にいる'],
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
      ask:'[[塗る色]]が主役に見える画面にします。文字・線・ボタンは、墨と灰だけ。色は、[[4軒の家]]に塗る色だけに使い、その家の棒・色の名札・旗を、同じ色でそろえます。棒は、洗いから上塗りへ進むほど、同じ色を濃くしてください。赤は、直す所だけに使います。直す所は、色だけでなく「!」の印と文でも伝えます。棒を選んだ時は、置ける所を、その家の色でうすくぬります。',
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
      ask:'直し忘れたまま[[5人]]に送ってしまわない画面にします。直す所が残っている時に「知らせる」を押したら、数を言って、1つめの棒を選びます。置ける所が無い棒では、代わりにどの棒なら動かせるかを、押せる名前で出します。移すたびに「元にもどす」を出し、知らせた後も残します。知らせた後にまた動かしたら、予定が変わった人の数をボタンに出し、その人だけに知らせます。マウスで引けない人のために、行き先のボタンと矢印キーでも、同じ事ができるようにします。Tabで進んだ所は、下の帯にかくしません。',
      mine:'知らせる相手は「変わった人だけ」。全員に毎回送ると、読まれなくなる。',
      changes:[['置ける所がない', '.ugo', '動かせる棒を、代わりに出す', (S) => S.nai()], ['直し終えた', '.naosu', '0になった時の文', (S) => S.naosita()], ['知らせた後', '.siru', '同じ事を2回送らせない', (S) => S.okuru()]],
      tries:[['残ったまま押す', (S) => S.mada(), '.sita']],
      uses:[['accessibility/keyboard', 'ドラッグの代わり', 'マウスで引けなくても、ボタンか矢印キーで移せます。', '.ugo'],
        ['ux-writing/buttons', '取り消し（元に戻す）', '移すたびに出るので、ためしに動かしてみることができます。', '.ugo']] },
  ],
  fixes:[
    ['全員の仕事が同じ色の棒で並び、どこがおかしいのか、自分でさがすことになる。', '板の上に「直す所」の数と文を出してください。「だれの・何日に・何が起きているか」を1行で書き、押すと、その棒が選ばれるようにします。棒の色は[[家]]ごとに決めた色、直す所だけに赤い「!」を付けます。'],
    ['スマホで横に長い表になり、右へ送らないと、週の後半が見えない。', 'スマホでは、縦と横を入れかえてください。列が5人、行が6日です。棒は縦に伸ばし、家の名前は横、作業は縦に書いて、1週間が横に送らずに見えるようにします。移す先は、画面の下に付いてくるボタンで選びます。'],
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
body{ margin:0; padding:20px; font:500 15px/1.5 "Zen Kaku Gothic New", sans-serif; color:#22262a; overflow-wrap:anywhere; }
#ita{ position:relative; display:grid; grid-template:repeat(3, 64px) / repeat(6, 1fr); max-width:760px; border-bottom:1px solid #22262a; }
#ita i{ border-top:1px solid #22262a; border-left:1px solid #b9bfc2; font-style:normal; }
#ita i.ok{ background:#c9d5de; box-shadow:inset 0 0 0 3px #fff, inset 0 0 0 5px #3f6685; cursor:pointer; }
.bo{ position:absolute; left:calc(var(--s) * 100% / 6 + 4px); width:calc(var(--n) * 100% / 6 - 7px); top:calc(var(--r) * 100% / 3 + 5px); height:54px;
  border:0; background:var(--c); color:#fff; font:700 15px "Zen Kaku Gothic New", sans-serif; word-break:keep-all; cursor:pointer; }
#modosu{ min-height:44px; padding:0 16px; border:1px solid #22262a; background:#fff; color:inherit; font:inherit; } #modosu:disabled{ border-color:#b9bfc2; color:#62696e; pointer-events:none; }
.bo.on{ outline:3px solid #22262a; outline-offset:1px; } .bo.ng{ box-shadow:inset 8px 0 #c8201c; }
</style>
<p id="sirase" role="status"></p><div id="ita"></div><p>行＝戸川・真壁・水口　列＝12日から17日。白浜は、16日の朝に足場をはずす。</p><button id="modosu" disabled>元にもどす</button>
<script>
const HITO = ['戸川', '真壁', '水口'];
// r = だれ, s = 何番目の日から, n = 何日, lim = この日より前に終わらせる
const bo = [{ na:'白浜 上塗り', r:0, s:3, n:2, lim:4, c:'#3f6685' }, { na:'大谷 上塗り', r:2, s:3, n:2, lim:5, c:'#7a4a2c' }, { na:'西村 下塗り', r:1, s:1, n:2, lim:6, c:'#547a5e' }];
const okeru = (b, r, s) => s + b.n <= b.lim && !bo.some((o) => o !== b && o.r === r && o.s < s + b.n && s < o.s + o.n);   // そこに置いてよいか
const ikeru = (b) => [0, 1, 2].some((r) => [0, 1, 2, 3, 4, 5].some((s) => (r !== b.r || s !== b.s) && okeru(b, r, s)));   // ほかに置ける所があるか
let ima = null, sirusi = null, itu = -999, mae = [], kotoba = '';   // mae = 元にもどす時に使う、前の置き場
// 続けて押した2回目（0.5秒以内）で、いまいる所を失わないように。Enter の続けてと、押しっぱなしは、数えない
for (const v of ['mousedown', 'keydown']) addEventListener(v, (e) => { if ((e.repeat || performance.now() - itu < 500) && (v === 'keydown' ? e.key === 'Enter' : !e.target.closest('input, textarea, select'))) e.preventDefault(); }, true);
const mata = (x) => { const t = performance.now(), m = x === sirusi && t - itu < 400; sirusi = x; itu = t; return m; };   // 同じ物を、続けて押した2回目か
for (let r = 0; r < 3; r++) for (let d = 0; d < 6; d++){ const m = document.createElement('i'); m.style.gridArea = (r + 1) + '/' + (d + 1); m.dataset.r = r; m.dataset.d = d; m.onclick = () => { const b = ima; if (utusu(r, d)) b.el.focus({ preventScroll:true }); }; ita.append(m); }
bo.forEach((b) => { b.el = document.createElement('button'); b.el.className = 'bo'; b.el.textContent = b.na; b.el.style.setProperty('--n', b.n); b.el.style.setProperty('--c', b.c);
  b.el.onclick = () => { if (mata(b)) return; ima = ima === b ? null : b; kotoba = ''; kaku(); };
  b.el.onkeydown = (e) => { const v = { ArrowLeft:[0, -1], ArrowRight:[0, 1], ArrowUp:[-1, 0], ArrowDown:[1, 0] }[e.key]; if (v){ e.preventDefault(); ima = b; if (!oku(b, b.r + v[0], b.s + v[1])) kaku(); } }; ita.append(b.el); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && ima){ const b = ima; ima = null; kaku(); b.el.focus({ preventScroll:true }); } });   // Esc でやめる。余白を押した後でも効く
function kaku(){
  bo.forEach((b) => { b.el.style.setProperty('--r', b.r); b.el.style.setProperty('--s', b.s); b.el.classList.toggle('on', b === ima); b.el.classList.toggle('ng', b.s + b.n > b.lim); });
  document.querySelectorAll('#ita i').forEach((m) => { let ok = false; if (ima) for (let k = 0; k < ima.n; k++) ok = ok || (m.dataset.d - k >= 0 && okeru(ima, +m.dataset.r, m.dataset.d - k)); m.classList.toggle('ok', ok); });
  const n = bo.filter((b) => b.s + b.n > b.lim).length;
  sirase.textContent = ima && !ikeru(ima) ? ima.na + 'は、いま置ける所がありません。動かせるのは、' + (bo.filter(ikeru).map((b) => b.na).join('、') || '0本') + 'です。' : kotoba + (n ? '直す所が、' + n + 'つあります。' : '期限すぎは、ありません。');
  modosu.disabled = !mae.length;
}
function utusu(r, d){
  if (!ima) return; let s = d; while (s > d - ima.n + 1 && s > 0 && !okeru(ima, r, s)) s--;
  return oku(ima, r, s);
}
function oku(b, r, s, modori){
  if (!modori && (r < 0 || r > 2 || s < 0 || !okeru(b, r, s))) return false;
  const a = b.el.getBoundingClientRect(); if (!modori) mae.push([b, b.r, b.s]); b.r = r; b.s = s; ima = null; mata(b); kotoba = b.na + 'を、' + HITO[r] + 'の' + (12 + s) + '日からに' + (modori ? 'もどし' : '移し') + 'ました。'; kaku(); const z = b.el.getBoundingClientRect(), x = a.left - z.left, y = a.top - z.top;
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) b.el.animate([{ transform:'translate(' + x + 'px,' + y + 'px)', easing:'ease-out' }, { transform:'translate(' + x * .08 + 'px,' + y * .08 + 'px)', offset:.7, easing:'ease-in' }, { transform:'none' }], 360);   // 近くで遅くなり、最後にぴたっと詰める
  return true;
}
modosu.onclick = () => { if (mata(modosu)) return; const [b, r, s] = mae.pop(); oku(b, r, s, true); mata(modosu); if (modosu.disabled) b.el.focus({ preventScroll:true }); };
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
/* 【　】の中の言葉と、その前後の2字。かっこだけ消えて、言葉が残っている所を見つけるのに使う */
const ANA = Object.values(TEIKEI).flat().flatMap(([, s]) => [...s.matchAll(/([^{}【】]{0,2})【([^】]*)】([^{}【】]{0,2})/g)].map(([, a, x, b]) => ({ x, r:new RegExp(`(${a})([【［\\[（(]?${x}[】］\\]）)]?)${b}`, 'g') })));
const WATASI = '木島', TANTO = [WATASI, '早瀬', '水森'], jikan = (m) => m >= 60 ? `${floor(m / 60)}時間${m % 60 ? m % 60 + '分' : ''}` : m + '分';
const MISIN = `<path class="i" d="M34 110q-8 0-8-8V46q0-16 16-16h190q18 0 18 18v102h-56v-48q0-12-12-12H98q-6 0-6 6v6q0 8-8 8ZM26 150h226q10 0 10 10v18q0 8-8 8H24q-8 0-8-8v-18q0-10 10-10ZM34 186v6h20v-6M176 186v6h20v-6"/><path class="i" d="M250 50h5q7 0 7 7v32q0 7-7 7h-5"/><path class="i t" d="M255 60h7M255 68h7M255 76h7M255 84h7M92 34v56M112 80h70M96 162h152M44 154h36v24H44ZM42 150v-3h42v3"/>
  <path class="i t" d="M196 30V4M186 9h20M186 27h20M189 9v18M203 9v18M189 13l14 3M189 18l14 3M189 23l10 2M189 12q-34 0-69 10M120 30v-9M120 22q-30 0-40 14M80 38v34M80 52l-7-5"/><path class="i t" d="M28 146h70q14 0 18-5t14-4"/><circle class="i t" cx="164" cy="56" r="14"/><circle class="i t" cx="164" cy="56" r="4"/><path class="i t" d="M164 52v-7M164 38v-3M178 42l2-2M150 42l-2-2M182 56h3M146 56h-3"/><circle class="i t" cx="212" cy="52" r="4"/><circle class="i t" cx="228" cy="52" r="4"/><path class="i t" d="M206 66h28M212 100h20v9h-20ZM222 109v9"/><path class="i t m5" d="M106 44h30v22h-30ZM111 60l4-9 4 9 4-9 4 9 4-9"/><path class="i t m8" d="M16 160H4v18h12M8 178v14M14 192H3"/>
  ${[['hontai', 86, 28, 178, 116], ['ito', 32, 34, 52, 52], ['hari', 54, 93, 52, 52], ['osae', 2, 93, 52, 52], ['bobin', 36, 145, 52, 52], ['pedal', 200, 161, 88, 52]].map(([k, x, y, w, h]) => `<rect class="ate" data-b="${k}" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}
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
  const { $, $$, nar, data:D } = S, hajime = () => Object.assign(D, { f:'all', id:'t0', done:[], tan:Object.fromEntries(TOI.map((t) => [t.id, t.tan])), draft:{}, bu:{}, okuri:{}, last:null, mae:null }); if (!D.f) hajime();
  ids(S); mamori(S);
  const ta = $('textarea'), er = $('.err'), sl = $('select'), nui = $('.nui'), go = $('.go'), T = (id) => TOI.find((t) => t.id === id), now = () => T(D.id);
  const machi = () => TOI.filter((t) => !D.done.includes(t.id)), F = { all:() => true, me:(t) => D.tan[t.id] === WATASI, none:(t) => !D.tan[t.id] }, L = () => machi().filter(F[D.f]);
  let okuru = null, owari = -1e4; const hoka = (t) => !!D.tan[t.id] && D.tan[t.id] !== WATASI;
  const row = new Map(TOI.map((t) => { const li = document.createElement('li'); li.dataset.k = t.id; li.innerHTML = `<button type="button"><b><output aria-live="off">${t.na}</output></b><span class="no"><output aria-live="off">あと${jikan(t.nokori)}</output></span><span class="ke"><output aria-live="off">${t.ken}</output></span><span class="tn"><output aria-live="off"></output></span></button>`; if (t.nokori <= 30) li.classList.add('isogu'); return [t.id, li]; }));
  /* 埋める所 [{ i:場所, t:字 }]。【　】のほか、かっこが片方だけ残った所、かっこが消えて言葉だけ残った所も数える */
  const ana = () => { const v = ta.value, R = [], ku = (i, t) => { if (!R.some((o) => i < o.i + o.t.length && o.i < i + t.length)) R.push({ i, t }); };
    for (const m of v.matchAll(/【[^【】\n]*】/g)) ku(m.index, m[0]); ANA.forEach(({ r }) => { for (const m of v.matchAll(r)) ku(m.index + m[1].length, m[2]); }); for (const m of v.matchAll(/[【】]/g)) ku(m.index, m[0]); return R.sort((a, b) => a.i - b.i); };
  const anaT = ({ t }) => !/^【.*】$/.test(t) ? `「${t}」が、まだ残っています。かっこも消して、書きかえてから送ってください。` : ANA.some((a) => t === `【${a.x}】`) ? `${t}が、まだ埋まっていません。ここに書いてから送ってください。` : `「${t}」の、かっこを消してから送ってください。`;
  /* 送っている間は、担当・絞りこみ・一覧・部品・定型文・「元にもどす」を止める。送る相手と文は、押した時の物を okuru に控える */
  const tobu = Object.assign(document.createElement('button'), { type:'button', className:'tobu', innerHTML:'<output aria-live="off">返事の欄へ</output>' });   // 近道。広い画面では、選んだ人の行に、キーボードで来た時だけ出る。スマホでは、手紙のすぐ下に、いつも出す（ミシンと定型文をとばす）
  if (nar) $('.yari').append(tobu);
  const tomeru = (v) => { okuru = v; const on = !!v; $('.wa').classList.toggle('okuri', on); ta.readOnly = on; go.setAttribute('aria-disabled', String(on)); go.firstChild.textContent = on ? '送っています' : '送って、完了にする'; [sl, tobu, $('.sibo'), $('.bu'), $('.kekka button'), ...$$('.tei button')].forEach((n) => { n.disabled = on; }); row.forEach((li) => { li.firstChild.disabled = on; }); paintAna(); };
  /* 縫い目：1目12px。送っている間、針が上下しながら右へ進む */
  function seam(k){
    const W = nui.clientWidth || 380, n = floor(W / 12), x = k * W, up = k > 0 && k < 1 ? abs(Math.sin(k * n * Math.PI / 2)) * 9 : 9;   // 針は、返事の欄とボタンの間（44px）の中だけで動く
    nui.innerHTML = `<svg viewBox="0 0 ${W} 44" width="${W}" height="44"><path class="s0" d="M0 36H${W}"/>${k > 0 ? `<path class="s1" d="${Array.from({ length:floor(x / 12) }, (_, i) => `M${i * 12 + 2} 36h8`).join('')}"/>` : ''}${k > 0 && k < 1 ? `<g transform="translate(${x.toFixed(1)} ${(10 - up).toFixed(1)})"><path class="n1" d="M-3 0h6v14h-6Z"/><path class="n2" d="M-1.500 14h3L0 30Z"/></g>` : ''}</svg>`;
  }
  function paintList(){
    const A = machi(), Q = L(); $('h3 output').textContent = A.length; $('.yak output').textContent = 5 + D.done.length; [...$$('.sibo output')].forEach((o, i) => { o.textContent = A.filter(F[['all', 'me', 'none'][i]]).length; });
    $$('.sibo input').forEach((i) => { i.checked = i.value === D.f; });
    row.forEach((li, id) => { const b = li.firstChild, on = id === D.id && Q.includes(T(id)); li.classList.toggle('on', on); if (on && !nar && tobu.parentNode !== li) li.append(tobu); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); li.querySelector('.tn output').textContent = (D.draft[id] && !on ? '書きかけ　' : '') + (D.tan[id] ? D.tan[id] + (D.tan[id] === WATASI ? '（わたし）' : '') : '担当なし'); });
    const ul = $('.hito'), N = Q.map((t) => row.get(t.id)); if (N.length !== ul.children.length || N.some((n, i) => ul.children[i] !== n)) naraberu(ul, N);
  }
  function paintTei(){ const t = now(), b = D.bu[t.id] || t.bu, [x, y, r] = MBASYO[b], w = hoka(t); $('.misin').classList.toggle('dame', w); $('.tome').hidden = !w; $('.tome output').textContent = w ? `${D.tan[t.id]}さんの担当なので、入れられません。` : ''; $$('.bu input').forEach((i) => { i.checked = i.value === b; }); const c = $('.wa1'); if (c){ c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r); } $$('.misin g[data-b]').forEach((g) => g.classList.toggle('on', g.dataset.b === b));
    $('.tei').replaceChildren(...TEIKEI[b].map(([n, s], i) => { const li = document.createElement('li'); li.innerHTML = `<button type="button" data-i="${i}"${w ? ' aria-disabled="true"' : ''}><b><output aria-live="off">${n}</output></b><span><output aria-live="off">${s.replace('{k}', KISYU[t.ki][0])}</output></span></button>`; return li; })); }
  const paintAna = (t = '') => { const a = ana(); $('.ana output').textContent = okuru ? '送り終わるまで、ほかの操作は止めています。' : t + (a.length ? `埋める所が、あと${a.length}つ。${a.map((o) => o.t).join('')}` : ''); };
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
  const misu = () => { if (S.mise()) return; ta.focus({ preventScroll:true }); S.miseru(er, ta, go); };   // 知らせと、直す欄を、1回の送りで見せる
  const pickAna = (dame) => { const [a] = ana(), n = ta.value.length; if (S.mise()) return; if (dame) misu(); else S.utusu(ta, '.ana', 0, go, '.lab'); ta.setSelectionRange(a ? a.i : n, a ? a.i + a.t.length : n); };
  const open = (id) => { quiet(); D.id = id; paint(); S.mamoru(); S.say(`${now().na}さん。${now().ken}`); };
  S.on($('.hito'), 'click', (e) => { const b = e.target.closest('button'); if (!b || okuru) return; if (b === tobu) return; open(b.parentNode.dataset.k); if (nar) S.utusu('.kao h5', '.fumi li', 0, '.kao', '.fumi', tobu); else S.hiraku(b, '.kao h5', '.fumi li', 0, b, '.kao', '.fumi'); });
  S.on(tobu, 'click', () => { if (okuru) return; S.mamoru(); if (ta.disabled) S.utusu('.kawari button', '.kawari'); else S.utusu(ta, 0, '.lab', '.ana', go); });
  S.on('.sibo input', 'change', (e) => { if (okuru) return; D.f = e.target.value; quiet(); if (!L().includes(now()) && L().length) D.id = L()[0].id; paint(); });
  S.on(sl, 'change', () => { if (okuru) return; quiet(); D.tan[D.id] = sl.value; if (!L().includes(now())) D.f = 'all'; paint(); S.say(`${now().sei}さんの担当を、${sl.value || 'なし'}にしました。`); });
  S.on('.kawari button', 'click', () => { D.tan[D.id] = WATASI; paint(); S.mamoru(); S.utusu(ta, 0, '.lab', '.ana', go); });
  S.on('.bu input', 'change', (e) => { if (okuru) return; D.bu[D.id] = e.target.value; paintTei(); S.miseru(e.target.parentNode, $('.tei').firstChild, 0, '.mida', '.tei'); });
  S.on('.misin .ate', 'click', (e) => { if (okuru) return; D.bu[D.id] = e.currentTarget.dataset.b; paintTei(); S.miseru('.bu', $('.tei').firstChild, 0, '.mida', '.tei'); });
  function ireru(i, demo){
    const t = now(), [, s] = TEIKEI[D.bu[t.id] || t.bu][i], x = s.replace('{k}', KISYU[t.ki][0]); if (ta.disabled){ S.mamoru(); return S.utusu('.kawari button', '.kawari'); }
    quiet(); if (new RegExp(x.split(/【[^】]*】/).join('[^\\n]+?')).test(ta.value)){ pickAna(); paintAna('この文は、もう入っています。'); return true; }   // 【　】を埋めた後の文も、同じ文と見る
    ta.value = ta.value.trim() ? ta.value.replace(/\s*$/, '\n') + x : `${t.sei}さま\nつばきミシン相談窓口の${WATASI}です。\n${x}`; D.draft[t.id] = ta.value; paintAna(); if (!demo) pickAna();
  }
  S.on($('.tei'), 'click', (e) => { const b = e.target.closest('button'); if (b && !okuru){ const mo = ireru(+b.dataset.i) === true, n = ana().length; S.mamoru(); if (!ta.disabled) S.say((mo ? 'この文は、もう入っています。' : '文を入れました。') + (n ? `埋める所が、${n}つあります。` : '')); } });
  S.on(ta, 'input', () => { quiet(); D.draft[D.id] = ta.value; if (!ta.value) delete D.draft[D.id]; paintAna(); });
  const osimai = () => { const { id, bun, mise } = okuru, t = T(id), Q = L(), i = Q.indexOf(t); tomeru(null); owari = performance.now();
    flip(S, '.hito li', () => { D.okuri[t.id] = [[WATASI, '13:20', bun.trim()]]; D.mae = { tan:D.tan[t.id], id:t.id, bun }; D.tan[t.id] = WATASI; D.done.push(t.id); delete D.draft[t.id]; D.last = t.id; const n = Q[i + 1] || Q[i - 1]; if (n) D.id = n.id; paint(); }, .35); S.mamoru(); if (!mise) S.utusu('.kekka output', '.kekka', 0, '.kao', '.kara', '.fumi'); S.say(`${t.sei}さんへ送って、完了にしました。${L().length ? `次は、${now().na}さんです。` : ''}`); };
  const kireta = () => { const mise = okuru && okuru.mise; tomeru(null); bad('電波が切れて、送れませんでした。返事は残っています。もう一度押してください。'); if (!mise) S.miseru(er, go, nui); };
  function send(){
    if (okuru) return; const v = ta.value.trim(), [a] = ana(), done = S.has('done'); if (!v && performance.now() - owari < 800) return; quiet();   // 送り終わった直後に続けて押された分は、次の人の「空です」にしない
    if (!v){ if (done){ bad(`返事が空です。${nar ? '上' : '右'}の「入れる文を選ぶ」から選ぶか、ここに書いてください。`); S.mamoru(); misu(); } return; }
    if (a){ if (done) bad(anaT(a)); pickAna(done); S.mamoru(); return; }
    tomeru({ id:D.id, bun:ta.value, mise:S.mise() }); const stop = !navigator.onLine;
    S.tween(1.2, (k) => { if (stop && k > .45){ if (okuru) kireta(); return; } if (okuru){ seam(k); if (k >= 1) osimai(); } }, (k) => k);
  }
  S.on('.hen', 'submit', (e) => { e.preventDefault(); send(); });
  S.on('.kekka button', 'click', () => { const M = D.mae; flip(S, '.hito li', () => { D.done = D.done.filter((x) => x !== M.id); delete D.okuri[M.id]; D.tan[M.id] = M.tan; D.draft[M.id] = M.bun; D.id = M.id; D.last = null; if (!F[D.f](T(M.id))) D.f = 'all'; paint(); }, .35); owari = -1e4; S.mamoru(); S.say('もどしました。書いた返事は、欄に残っています。'); S.utusu(ta, 0, '.lab', '.ana', go); });
  S.on('.kara button', 'click', () => { D.f = 'all'; if (!L().includes(now()) && L().length) D.id = L()[0].id; paint(); S.mamoru(); S.utusu('.kao h5', '.fumi li', 0, '.kao', '.fumi'); });
  const zero = () => { if (S._flip) S._flip(); owari = -1e4; tomeru(null); hajime(); quiet(); paint(); };
  S.play = S.demo(() => { zero(); ireru(0, true); send(); });
  S.ana = S.demo(() => { zero(); D.id = 't1'; paint(); ireru(0); send(); });
  S.kagi = () => { zero(); D.id = 't2'; paint(); };
  S.kire = S.demo(() => { zero(); ireru(0, true); seam(.45); kireta(); });
  S.sora = S.demo(() => { zero(); send(); });
  S.owari = () => { zero(); D.done = ['t1', 't4']; D.f = 'me'; paint(); };
  S.onStep(() => { quiet(); seam(0); }); paint();
}
/* 頼み方の文：toiawase */
const O_NERAI = '[[ミシンの相談窓口]]で、約束の時刻が近い人から順に、定型文を直して、まちがいのない返事を送れる画面にします。';
const O1 = [
  ['画面の文字', '「[[つばきミシン 相談窓口]]」「2027年9月6日（月） いま13:20」「返事を待つ人 8人」「約束は、受けてから4時間以内。きょう返事をした人 5人」「全部 8」「わたし 2」「担当なし 4」「会社・人・機種は架空です。」'],
  ['待っている人（名前・機種・部品・受けた時刻・用件・担当）', TOI.map((t) => `${t.na}　${KISYU[t.ki][0]}　${BUHIN[t.bu]}　${t.at}　${t.ken}　${t.tan || 'なし'}`)],
  ['織田さんの文', TOI[0].yari[0][2]],
  ['ほかの7人の文', '用件に合う仮の文でよい'],
  ['部品ごとの定型文', Object.entries(TEIKEI).map(([k, L]) => `${BUHIN[k]}：${L.map(([n, x]) => `「${n}」${x.replace('{k}', '（機種）')}`).join('')}`)],
  ['入れた時の頭', '「織田さま」、改行、「つばきミシン相談窓口の木島です。」、改行、選んだ文'],
  ['計算', 'あと何分＝受けた時刻＋4時間−13:20'],
  ['スマホ', '一覧、手紙、ミシンと定型文、返事の順に1列。手紙の下の「返事の欄へ」で、ミシンをとばせる'],
];
const O2 = [['書体', 'M PLUS 1p の400・500・700・800'], ['大きさ', '「8」48px、名前と機種の名前26px、手紙の文16px、返事15px、ほかは13〜14px'], ['太さ800', '人数、名前、機種、残り30分以内の「あと15分」']];
const O3 = [['つばきの赤', '#8e1237。右の面、「送って、完了にする」、残り30分以内'], ['うすい灰桃', '#f5eff1。左の面'], ['墨', '#2a1d22。文字と、選んだ人の行']];
const O4 = [['ミシン', 'SVG。線の太さ2.6pxと1.5px。左に針と押さえ、左上にダイヤル、針の下にボビン、上に糸巻き、右下にペダル'], ['印', '半径16〜30pxの白い丸。中は白22%'], ['縫い目', '長さ8px・すき間4pxの点線']];
const O5 = [['縫う', '1.2秒、同じ速さ。針は9px上下する'], ['一覧', '0.35秒で上へ詰まる']];
const O6 = [
  ['返事が空', '「返事が空です。右の「入れる文を選ぶ」から選ぶか、ここに書いてください。」'], ['【　】が残っている', '「【布の名前】が、まだ埋まっていません。ここに書いてから送ってください。」。片方だけの【も止める'],
  ['送っている間', '「送り終わるまで、ほかの操作は止めています。」。送る相手と文は、押した時の物'], ['同じ定型文を2回', '「この文は、もう入っています。」'],
  ['ほかの人の担当', '「早瀬さんが担当しています。返事が2通とどかないように、ここは書けません。」と「わたしが替わる」'], ['電波が切れた', '「電波が切れて、送れませんでした。返事は残っています。もう一度押してください。」'],
  ['送った後', '次の人の手紙の上に「織田さんへ送って、完了にしました。」と「元にもどす」。どの知らせも、見える所まで画面を送る'], ['一覧が空', '「わたしの担当は、終わりました。」「ほかに、6人が待っています。」'],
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
      ask:O_NERAI + '左は待っている人の一覧で、残り時間が短い人から並べます。まん中は、上が相手の手紙、下が、文の分だけ伸びる返事の欄。右は、機種の名前、ミシンの絵、部品の6つのボタン、その部品の定型文です。人を選ぶと、相談の部品も選ばれます。定型文を押すと、相手の名前と機種を入れて返事の欄へ入れ、もう書いてある時は後ろに足します。まず線と14pxの文字だけで。',
      mine:'ミシンの部品＝相談が分かれる先（部屋、料理、乗り物の部品）。部品ごとの定型文を、自分のよくある答えに書きかえる。',
      uses:[['teamwork/start', '担当者と決める人を分ける', '1人の相談に、担当を1人だけ付けます。だれも付いていない人も、数で分かります。', '.tan'],
        ['automation/ai', '下書き止まり', '定型文は下書きです。送る前に、かならず人が読んで直します。', '.hen']] },
    { id:'type', now:'相手の名前と、手紙の文が主役。', facts:O2,
      ask:'相手の[[手紙]]を、落ち着いて最後まで読める、まっすぐなゴシックにします。待っている人数、相手の名前、機種の名前を、太く大きくして、3つの面の頭にします。手紙の文は、大きめにして、行の間を広く取ります。用件・担当・時刻は小さくします。',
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
      ask:'送っている間、「どこまで進んだか」が、[[縫い目]]の長さで分かる動きにします。送るボタンを押すと、返事の欄の下の点線を、小さな針が上下しながら左から右へ進み、通った所だけが赤い縫い目に変わります。縫い終わったら、一覧からその人の行がなくなり、下の行が上へ詰まって、次の人が開きます。縫っている間は、ボタンの字を「送っています」にし、返事・担当・一覧は、うすくして変えられなくします。',
      mine:'縫い目＝進んだ分だけ残る線。例「返事の封筒のふちに、のりが付いていく」。回るだけの輪にしない。',
      tries:[['もう一度送る', (S) => S.play()]],
      uses:[['motion-creatures/ui', '足の波が箱を運ぶ送信の画面', '借りたのは、待つ間の進み具合を、物が進んだ長さで見せる所です。', '.nui'],
        ['motion/enter', 'リストの追加・削除', '終わった人の行がなくなると、下の行が動いて詰まります。', '.hito']] },
    { id:'done', now:'【　】が残ると送れない。担当がちがう人には書けない。', facts:O6, open:(S) => S.ana(),
      ask:'急いでいても、[[まちがった返事]]を送らない画面にします。【　】が残っている間は送れません。押されたら、その【　】を選びます。同じ定型文は、2回入れません。ほかの人が担当の相談では、返事の欄の代わりに、わけと「わたしが替わる」を出します。電波が切れたら、縫い目を途中で止め、返事は消しません。送った後の「元にもどす」は、次に送るまで残し、返事の文も欄へもどします。',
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
・動き：送っている間、返事の下の点線を、針が左から右へ縫っていく。その間、担当と一覧は、うすくして変えられない。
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
body{ margin:0; font:14px/1.7 "M PLUS 1p", sans-serif; color:#2a1d22; overflow-wrap:anywhere; }
#wa{ display:grid; grid-template-columns:minmax(0, 1fr) 280px; max-width:760px; }
#hen{ padding:20px; } #migi{ padding:20px; background:#8e1237; color:#fff; }
textarea{ box-sizing:border-box; width:100%; height:150px; padding:12px; border:1px solid #8d7a82; font-family:inherit; font-size:15px; line-height:1.7; }
@supports (field-sizing:content){ textarea{ field-sizing:content; height:auto; min-height:150px; max-height:360px; } }   /* 欄は、書いた分だけ伸びる */
#migi button{ width:100%; margin-top:8px; padding:10px 12px; border:0; background:#fff; color:#2a1d22; font:inherit; text-align:left; cursor:pointer; } #migi button:disabled{ opacity:.5; cursor:wait; }
#nui{ position:relative; height:30px; } #nui::before, #ito{ content:""; position:absolute; left:0; bottom:6px; height:3px; }
#nui::before{ right:0; background:repeating-linear-gradient(90deg, #d8cacf 0 8px, transparent 8px 12px); }
#ito{ width:0; background:repeating-linear-gradient(90deg, #8e1237 0 8px, transparent 8px 12px); }
#hari{ position:absolute; bottom:6px; width:4px; height:20px; background:#2a1d22; clip-path:polygon(0 0, 100% 0, 100% 60%, 50% 100%, 0 60%); opacity:0; }
#okuru{ min-height:48px; padding:0 20px; border:0; background:#8e1237; color:#fff; font:700 14px "M PLUS 1p", sans-serif; cursor:pointer; } #okuru[aria-disabled=true]{ background:#6d5a61; cursor:wait; }
#modosu{ min-height:48px; padding:0 14px; border:1px solid #8d7a82; background:#fff; color:inherit; font:inherit; } #modosu:disabled{ background:none; color:#6d5a61; pointer-events:none; }
@media (max-width:599px){ #wa{ grid-template-columns:minmax(0, 1fr); } }
</style>
<div id="wa"><form id="hen"><label for="bun">柏木 ゆい さんへの返事</label><textarea id="bun"></textarea>
<div id="nui"><i id="ito"></i><i id="hari"></i></div><button id="okuru">送って、完了にする</button> <button type="button" id="modosu" disabled>元にもどす</button><p id="sirase" role="status" tabindex="-1"></p></form>
<div id="migi"><b>針の定型文</b><div id="tei"></div></div></div>
<script>
const na = '柏木', TEI = ['【布の名前】には、【番号】番の針をおすすめします。', '針の平らな面を後ろに向けて、奥まで入れてください。'];
let okutteiru = false, itu = -999, mae = '';   // itu = 文を入れた・送り終わった時刻、mae = 送った文（元にもどす時に使う）
// 続けて押した2回目（0.5秒以内）で、いまいる所を失わないように。Enter の続けてと、押しっぱなしは、数えない
for (const v of ['mousedown', 'keydown']) addEventListener(v, (e) => { if ((e.repeat || performance.now() - itu < 500) && (v === 'keydown' ? e.key === 'Enter' : !e.target.closest('input, textarea, select'))) e.preventDefault(); }, true);
const siraseru = (t) => { sirase.textContent = t; if (t) sirase.scrollIntoView({ block:'nearest' }); };   // 結果の文が、画面の外にならないように
const onaji = (t) => new RegExp(t.split(/【[^】]*】/).join('[^\\n]+?'));   // 【 】を埋めた後の文も、同じ文と見る
TEI.forEach((t) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = (e) => { if (e.detail > 1) return; itu = performance.now(); const aru = onaji(t).test(bun.value); if (!aru) bun.value = (bun.value ? bun.value + '\\n' : na + 'さま\\n') + t; erabu(); siraseru(aru ? 'この文は、もう入っています。' : ''); }; tei.append(b); });
// 埋まっていない所のさがし方。【 】のほか、かっこが消えて言葉だけ残った所（後ろの1字で見分ける）と、片方だけのかっこも見つける
const ANA = [/【[^【】]*】/, ...TEI.flatMap((t) => [...t.matchAll(/【([^】]*)】(.)/g)].map((m) => new RegExp('【?' + m[1] + '】?(?=' + m[2] + ')'))), /[【】]/];
function erabu(){   // 見つけた所を選ぶ。無ければ false
  const m = ANA.map((r) => bun.value.match(r)).find(Boolean); bun.focus(); if (!m) return false;
  bun.setSelectionRange(m.index, m.index + m[0].length); return m[0];
}
function tomeru(on){   // 送っている間は、ほかの操作を止める
  okutteiru = bun.readOnly = on; okuru.setAttribute('aria-disabled', on); modosu.disabled = on || !mae; tei.querySelectorAll('button').forEach((b) => { b.disabled = on; });
}
modosu.onclick = () => { itu = performance.now(); bun.value = mae + (bun.value ? '\\n' + bun.value : ''); mae = ''; tomeru(false); bun.focus(); siraseru('もどしました。書いた返事は、欄に残っています。'); };
hen.onsubmit = (e) => {
  e.preventDefault(); if (okutteiru || !bun.value.trim() && performance.now() - itu < 800) return;   // 送った直後に続けて押された分は、数えない
  if (!bun.value.trim()){ bun.focus(); siraseru('返事が空です。'); return; }
  const ana = erabu(); if (ana){ itu = performance.now(); siraseru(ana + 'が、まだ埋まっていません。'); return; }
  const okuruBun = bun.value; mae = ''; tomeru(true); okuru.focus(); sirase.textContent = '送っています'; const W = nui.clientWidth, t0 = performance.now(), hayai = matchMedia('(prefers-reduced-motion:reduce)').matches;
  requestAnimationFrame(function f(t){
    const k = hayai ? 1 : Math.min(1, (t - t0) / 1200);   // 本物では、送れた量をここに入れる
    ito.style.width = Math.floor(k * W / 12) * 12 + 'px'; hari.style.left = k * W + 'px'; hari.style.opacity = k < 1 ? 1 : 0;
    hari.style.transform = 'translateY(' + -Math.abs(Math.sin(k * W / 12 * Math.PI / 2)) * 9 + 'px)';
    if (k < 1) requestAnimationFrame(f); else { sirase.textContent = na + 'さんへ送って、完了にしました。'; mae = okuruBun; bun.value = ''; itu = performance.now(); tomeru(false); ito.style.width = 0; sirase.focus(); }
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
const E_REI = [['ho', '1こ＝1回鳴る', '<path class="ho" d="M2 8h13"/>'], ['ke', '変えて、へった分', '<path class="ke1" d="M2 8h13"/><path class="ke2" d="M4 8h9"/>']];
const seHTML = `<div class="wa">
  <header class="ue" data-box><p class="mise">園だより</p><h3>設定</h3><p class="sono">ひなたぼっこ保育園</p><button type="button" class="mod">園だよりへもどる</button></header>
  <section class="toi" aria-label="保存していない変更" hidden><p><output></output></p><div><button type="button" data-t="h">保存して、もどる</button><button type="button" data-t="s">変更をすてて、もどる</button><button type="button" data-t="t">設定を続ける</button></div></section>
  <p class="dare d1"><b role="heading" aria-level="4">自分のスマホ</b><span>園長先生のスマホだけに効きます</span></p>
  <section class="sir" aria-label="知らせ" data-box><div class="hi"><div class="mini" aria-hidden="true"><output aria-live="off"></output></div><h5>知らせの鳴らし方</h5><p class="setu">きのう届いた33件で、鳴る回数を数えます。</p>
    <div class="gyo">${E_SIR.map((s) => `<fieldset class="g" data-g="${s.id}"${s.id === 'netu' ? ' disabled' : ''}><legend>${s.na}</legend><p class="ks">きのう ${s.t.length}件${s.id === 'netu' ? '。いつも、すぐ鳴ります' : ''}</p><div class="sg">${E_NARASI.map((t, i) => `<label><input type="radio" name="ID-${s.id}" value="${i}"><span>${t}</span></label>`).join('')}</div></fieldset>`).join('')}</div>
    <div class="yoru"><label class="sw"><input type="checkbox"><i aria-hidden="true"></i><span>夜は鳴らさない</span></label><p><label class="sr-only" for="ID-k">鳴らさない時間のはじまり</label><select id="ID-k">${E_KARA.map((t) => `<option>${t}</option>`).join('')}</select> から <label class="sr-only" for="ID-m">鳴らさない時間のおわり</label><select id="ID-m">${E_MADE.map((t) => `<option>${t}</option>`).join('')}</select> まで</p></div>
    <p class="setu"><b>「まとめて」は、夕方5時に1回だけ鳴ります。</b><b>夜に届いた分は、朝に1回だけ鳴ります。</b></p></div>
    <div class="ohi"><p class="kai"><span>1日に鳴る回数</span> <b><output></output></b><span>回</span></p><p class="yama"><output></output></p><div class="e" data-pic="鳴る回数のおひさま"><div class="sun"></div><ul class="rei">${E_REI.map(([k, t, s]) => `<li class="r-${k}"><svg viewBox="0 0 17 16" width="17" height="16" aria-hidden="true">${s}</svg>${t}</li>`).join('')}</ul></div></div></section>
  <p class="dare d2"><b role="heading" aria-level="4">園の全員</b><span>先生と保護者、みんなに効きます</span></p>
  <section class="dek" aria-labelledby="ID-h2" data-box><h5 id="ID-h2">だれが、何をできるか</h5><p class="setu">園長は、いつも全部できます。</p>
    <div class="hyo" role="table" aria-labelledby="ID-h2"><div role="row" class="r r0"><span role="columnheader">できる事</span>${E_YAKU.map(([, na, n]) => `<span role="columnheader">${na}<small>${n}人</small></span>`).join('')}</div>${E_KEN.map((k) => `<div role="row" class="r"><span role="rowheader">${k.na}</span>${E_YAKU.map(([y, na]) => `<span role="cell"><label class="ck"><input type="checkbox" data-y="${y}" data-k="${k.id}" aria-label="${na}：${k.na}"${y === 'en' ? ' disabled' : ''}><i aria-hidden="true"></i></label></span>`).join('')}</div>`).join('')}</div>
    <p class="tuki" role="status"><output></output></p></section>
  <section class="kesu" aria-labelledby="ID-h3" data-box><div class="kb"><h5 id="ID-h3">写真を、全部消す</h5><p class="ks1"><output></output></p></div>
    <form novalidate><p class="f"><label for="ID-w">「${KESU}」と打つと、ふたが開きます</label><input id="ID-w" type="text" autocomplete="off" aria-describedby="ID-e"></p><div class="hako"><button type="submit" class="del"><output></output></button><i class="ty"></i><i class="ty"></i><div class="futa" aria-hidden="true"><span>ふた</span></div></div><p class="err" id="ID-e" role="alert" hidden></p></form>
    <p class="mos" hidden><button type="button">写真をもどす</button></p></section>
  <section class="obi" aria-label="保存" data-box><div class="ob0"><p class="ob1"><output></output></p><p class="ob3" hidden><output></output></p></div><ul class="kae"></ul><button type="button" class="hoka" hidden><output></output></button><div class="ob2"><button type="button" class="zen" hidden><output>全部もどす</output></button><button type="button" class="hozon"><output>保存する</output></button></div><p class="err" role="alert" hidden></p></section>
  <footer><p>園・人・数は架空です。</p></footer></div>
  <div class="ie" hidden><p class="mise">園だより</p><h5>園だよりへ<wbr>もどりました。</h5><p class="iem" hidden><output></output></p><button type="button">設定をひらく</button></div>`;

function settei(S){
  font('M+PLUS+Rounded+1c:wght@500;700;800');
  const { $, $$, nar, data:D } = S, first = () => ({ n:Object.fromEntries(E_SIR.map((s) => [s.id, s.v])), ya:{ on:true, k:'20:00', m:'7:00' }, p:Object.fromEntries(E_KEN.flatMap((k) => E_YAKU.map(([y]) => [y + '-' + k.id, y === 'en' || k.y.includes(y)]))) }), copy = (o) => JSON.parse(JSON.stringify(o)), hajime = () => Object.assign(D, { cur:first(), sav:first(), at:'9:12', kesi:false, toi:false, ie:false, tuki:'', tuita:{}, hiraku:false, sita:'' });
  if (!D.cur) hajime();
  ids(S); mamori(S); S.obi('.obi'); if (nar) $('.obi').prepend($('.tuki'));   // 「いっしょに付けました」の文。スマホは表が長いので、いつも見える下の帯に出す
  let stopT = () => {};
  const err2 = $('.kesu .err'), err3 = $('.obi .err'), w = $('.kesu input'), del = $('.del'), futa = $('.futa'), hz = $('.hozon'), e = $('.sun'), [sk, sm] = $$('.yoru select'), sw = $('.sw input');
  /* isogi = 保存している間だけ、押した時の値 { snap }。その間に変えた分は、保存に混ぜず、次の変更として残す。moto() = いまの変更を、何とくらべるか */
  let isogi = null; const moto = () => isogi ? isogi.snap : D.sav;
  let len = null, stopH = () => {}, stopF = () => {}, fu = 0;
  /* 鳴る時刻：すぐ＝届いた時刻、まとめて＝17時に1回。夜に届いた分は、朝に1回。熱・けがは、夜でもすぐ */
  function naru(c){
    const k = fun(c.ya.k), m = fun(c.ya.m), yoru = (t) => c.ya.on && (t >= k || t < m), R = []; let asa = false, yu = false;
    E_SIR.forEach((s) => s.t.forEach((t) => { const v = c.n[s.id], y = yoru(t) && s.id !== 'netu'; R.push({ t, on:v === 0 && !y }); if (v === 0 && y) asa = true; if (v === 1) yu = true; }));
    R.push({ t:m, on:asa, big:1 }, { t:1020, on:yu, big:1 }); return R;
  }
  const kazu = (c) => naru(c).filter((r) => r.on).length;
  /* おひさま：1周が24時間で、光の線は1時間に1本、24の向きに同じ間で並ぶ。1本に四角が6こ入り（どの時間も、6回が限り）、鳴る回数だけ、内から紺になる。変えてへった分は、白ぬきで残す。いちばん長い線にだけ、時刻と回数を書く。まん中が (0, 0) */
  const R0 = 54, FU = 16, NN = 13, KO = 6, nagasa = (c) => { const H = Array(24).fill(0); naru(c).forEach((r) => { if (r.on) H[floor(r.t / 60)]++; }); return H; };
  const P = (t, r) => { const a = t / 1440 * Math.PI * 2 + Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r]; }, xy = (p) => p.map((v) => v.toFixed(1)).join(' '), jiT = (h) => `${h < 5 ? '夜' : h < 12 ? '朝' : ''}${h}時台`;   // 上が昼12時、下が夜0時。右まわり
  /* 顔：16回までは目をとじて休む。23回までは、ふつう。24回からは、困った顔 */
  const KAO = ['<path class="ka" d="M-24 -4q7 7 14 0M10 -4q7 7 14 0M-10 13q10 9 20 0"/>', '<circle class="me" cx="-16" cy="-5" r="4"/><circle class="me" cx="16" cy="-5" r="4"/><path class="ka" d="M-7 15q7 4 14 0"/>', '<circle class="me" cx="-16" cy="-2" r="4"/><circle class="me" cx="16" cy="-2" r="4"/><path class="ka" d="M-25 -11l13 -6M25 -11l-13 -6M-12 18q4 -6 8 0t8 0t8 0"/>'];
  const kao = (n) => `<circle class="hi0" r="45"/><circle class="ho0" cx="-28" cy="10" r="6"/><circle class="ho0" cx="28" cy="10" r="6"/>${KAO[n <= 16 ? 0 : n < 24 ? 1 : 2]}`;
  function sun(L, c){   // L = いま見せる長さ（動きの途中は、小数）
    const to = nagasa(c), mae = nagasa(D.sav), k = fun(c.ya.k), m = fun(c.ya.m), on = c.ya.on, n = max(...to), top = to.indexOf(n), kai = kazu(c), W = nar ? 216 : 200;
    const sen = (h, a, b, cl) => `M${xy(P(h * 60 + 30, a))}L${xy(P(h * 60 + 30, b))}`, naga = (n, f) => Array.from({ length:max(0, ceil(n)) }, (_, i) => f(i)).join(''), yoru = (h) => on && (h * 60 >= k || h * 60 + 60 <= m), kasane = (cl, d) => `<path class="${cl}" d="${d}"/>`;
    const e0 = to.map((v, h) => yoru(h) && !v && !mae[h] ? '' : naga(KO, (i) => sen(h, R0 + i * FU, R0 + i * FU + NN))).join(''), he = (z) => to.map((v, h) => naga(mae[h] - v, (i) => sen(h, R0 + (v + i) * FU + z, R0 + (v + i) * FU + NN - z))).join(''), h0 = L.map((v, h) => naga(v, (i) => sen(h, R0 + i * FU, R0 + i * FU + NN * min(1, v - i)))).join('');
    const hi = (on ? kasane('yo', `M${xy(P(k, 50))}L${xy(P(k, 150))}A150 150 0 0 1 ${xy(P(m, 150))}L${xy(P(m, 50))}Z`) : '') + kasane('sk', e0) + kasane('ke1', he(0)) + kasane('ke2', he(2)) + kasane('ho', h0) + kao(kai);
    const [x, y] = P(top * 60 + 30, R0 + max(n, mae[top]) * FU + 1), mi = x < 0 ? -1 : 1, ue = y < 0 ? -1 : 1;   // いちばん長い線から、近い角へ細い線を引いて、時刻と回数を書く
    e.innerHTML = `<output aria-hidden="true"><svg viewBox="${-W} -172 ${W * 2} 344" aria-hidden="true">${hi}
      ${on ? '<path class="tu" d="M6 66a13 13 0 1 0 8 20a11 11 0 0 1 -8 -20Z"/><text class="ya" y="117">鳴らさない</text>' : ''}<text y="-155">昼12時</text><text x="${4 - W}" y="6" text-anchor="start">朝6時</text><text x="${W - 4}" y="6" text-anchor="end">夕6時</text><text y="168">夜0時</text>
      ${n > 1 ? `<path class="hk1" d="M${xy([x, y])}L${mi * (nar ? 178 : 166)} ${ue < 0 ? -127 : 138}"/><text class="su" x="${mi * (W - 3)}" y="${ue < 0 ? -134 : 156}" text-anchor="${mi < 0 ? 'start' : 'end'}">${jiT(top)}に${n}回</text>` : ''}</svg></output>`;
    /* スマホの、小さいおひさま。夜がかくれている分だけ、下を切って大きく見せる */
    if (nar) $('.mini output').innerHTML = `<svg viewBox="-152 -152 304 ${on ? 226 : 304}" aria-hidden="true">${hi}</svg><span><span class="m1">1日に<b>${kai}</b>回</span><span>${kai === kazu(D.sav) ? n > 1 ? `${jiT(top)}に${n}回` : '' : `変える前は${kazu(D.sav)}回`}</span></span>`;
  }
  function tigai(c, s){   // 2つの設定のちがい
    const L = [];
    E_SIR.forEach((x) => { if (c.n[x.id] !== s.n[x.id]) L.push({ k:'n-' + x.id, t:`${x.na}を「${E_NARASI[c.n[x.id]]}」に`, m:() => { c.n[x.id] = s.n[x.id]; } }); });
    if (JSON.stringify(c.ya) !== JSON.stringify(s.ya)) L.push({ k:'ya', t:c.ya.on ? `夜の時間を ${c.ya.k}から${c.ya.m}に` : '夜も鳴らす', m:() => { c.ya = copy(s.ya); } });
    E_KEN.forEach((k) => E_YAKU.forEach(([y, na, n]) => { const i = y + '-' + k.id; if (c.p[i] !== s.p[i]) L.push({ k:i, t:`${na}の「${k.na}」を${c.p[i] ? 'できるように' : 'できないように'}`, ab:y === 'hogo' && k.id === 'jusyo' && c.p[i] ? `保護者${n}人に、全部の家の住所が見えます。` : '', m:() => tukeru(y, k.id, s.p[i]) }); }));
    return L;
  }
  function kawari(){   // まだ保存していない変更。1つずつ戻せる
    const L = tigai(D.cur, moto()); D.jun = [...L.map((x) => x.k).filter((k) => !(D.jun || []).includes(k)).reverse(), ...(D.jun || []).filter((k) => L.some((x) => x.k === k))];   // 新しく変えた物が先頭
    return L.sort((a, b) => D.jun.indexOf(a.k) - D.jun.indexOf(b.k));
  }
  /* 先に要る物をいっしょに付け、外した時は、それが要る物も外す。表で押しなおした時（jibun）は、いっしょに変わった分も、元にもどす。D.tuita = いっしょに変えた相手 */
  function tukeru(y, id, on, jibun){
    const p = D.cur.p, W = D.tuita, k = E_KEN.find((x) => x.id === id), ko = E_KEN.find((x) => x.mae === id), oya = E_KEN.find((x) => x.id === k.mae), na = E_YAKU.find((x) => x[0] === y)[1], i = y + '-' + id, iko = ko && y + '-' + ko.id, ioya = oya && y + '-' + oya.id, w = W[i]; p[i] = on; D.tuki = '';
    Object.keys(W).forEach((x) => { if (x === i || W[x] === i) delete W[x]; });
    if (on && oya && !p[ioya]){ p[ioya] = true; W[i] = ioya; D.tuki = `「${k.na}」には「${oya.na}」が要るので、${na}にいっしょに付けました。`; }
    else if (on && jibun && ko && w === iko){ p[iko] = true; D.tuki = `いっしょに外した、${na}の「${ko.na}」も、付けなおしました。`; }
    if (!on && ko && p[iko]){ p[iko] = false; W[i] = iko; D.tuki = `「${k.na}」を外したので、${na}の「${ko.na}」も外しました。`; }
    else if (!on && jibun && oya && w === ioya){ p[ioya] = false; D.tuki = `いっしょに付けた、${na}の「${oya.na}」も外しました。`; }
  }
  function paint(){
    const c = D.cur, L = kawari(), I = isogi ? tigai(isogi.snap, D.sav) : [], ch = new Set([...L, ...I].map((x) => x.k)); $('.wa').hidden = D.ie; $('.ie').hidden = !D.ie; $('.iem').hidden = !D.iem; $('.iem output').textContent = D.iem || '';
    $$('.g').forEach((g) => { const id = g.dataset.g; g.querySelectorAll('input').forEach((r) => { r.checked = +r.value === c.n[id]; }); g.classList.toggle('ch', ch.has('n-' + id)); });
    sw.checked = c.ya.on; sk.value = c.ya.k; sm.value = c.ya.m; sk.disabled = sm.disabled = !c.ya.on; $('.yoru').classList.toggle('ch', ch.has('ya'));
    $$('.ck input').forEach((i) => { i.checked = c.p[i.dataset.y + '-' + i.dataset.k]; i.parentNode.classList.toggle('ch', ch.has(i.dataset.y + '-' + i.dataset.k)); }); $('.tuki output').textContent = D.tuki;
    const a = kazu(D.sav), b = kazu(c); $('.kai output').textContent = b;
    { const H = nagasa(c), n = max(...H), h = H.indexOf(n); $('.yama output').textContent = (n > 1 ? `いちばん鳴るのは、${jiT(h)}の${n}回。` : 'どの時間も、鳴るのは1回までです。') + (a === b ? '' : `変える前の${a}回より、${abs(a - b)}回${a > b ? 'へります' : 'ふえます'}。`); }
    const to = nagasa(c), fr = len || to, moto0 = nagasa(D.sav); $('.r-ke').classList.toggle('nai', !to.some((v, i) => v < moto0[i])); stopH(); if (to.some((v, i) => abs(v - fr[i]) > .05)) stopH = S.tween(.6, (k) => { len = to.map((v, i) => lerp(fr[i], v, k)); sun(len, c); }, ease.inOutCubic); else { len = to; sun(to, c); }
    /* 下の帯 */
    const nokoru = !!D.sita && !isogi && !L.length; $('.obi').classList.toggle('ari', !!isogi || L.length > 0); $('.obi').classList.toggle('tuku', nokoru); $('.ob1 output').textContent = isogi ? `${I.length}つを保存しています${L.length ? `。その後の変更 ${L.length}つ` : ''}${isogi.tugi ? '。できたら、もどります' : ''}` : L.length ? `まだ保存していない変更 ${L.length}つ` : `${nokoru ? D.sita : '保存ずみ。'}最後の保存は、2027年3月30日（${wd(2027, 3, 30)}）${D.at}`;
    const ho = $('.hoka'), all = L.length + I.length; $('.ob3').hidden = a === b && !(nokoru && D.kai); $('.ob3 output').textContent = a !== b ? `鳴る回数は、${a}回が${b}回に` : nokoru && D.kai ? `鳴る回数は、1日に${b}回になりました。` : '';
    ho.hidden = !nar || all < 2; ho.setAttribute('aria-expanded', String(D.hiraku)); ho.firstChild.textContent = D.hiraku ? '閉じる' : `ほか${all - 1}つ`; $('.wa').classList.toggle('kiku', D.toi);   // スマホの札は、新しい1枚だけ。押すと全部
    const ul = $('.kae'); ul.classList.toggle('tatamu', nar && !D.hiraku); ul.replaceChildren(...L.map((x) => { const li = document.createElement('li'); li.dataset.k = x.k; li.className = x.ab ? 'abu' : ''; li.innerHTML = `<span><output aria-live="off">${x.t}${x.ab ? '。' + x.ab : ''}</output></span><button type="button" aria-label="${x.t}した変更を、もどす"><output aria-live="off">もどす</output></button>`; li.lastChild.onclick = () => { x.m(); change(1); S.mamoru(); S.utusu('.ob1'); }; return li; }), ...I.map((x) => { const li = document.createElement('li'); li.dataset.k = 'i-' + x.k; li.className = 'ima'; li.innerHTML = `<span><output aria-live="off">${x.t}</output></span><b><output aria-live="off">保存中</output></b>`; return li; }));
    $('.obi').classList.toggle('hiraku', nar && D.hiraku && all > 1); $('.zen').hidden = L.length < 2; hz.disabled = !!isogi || !L.length; $('.toi').hidden = !D.toi; if (D.toi) $('.toi output').textContent = `保存していない変更が、${L.length}つあります。このままもどると、消えます。`;
    /* 消す所 */
    const mo = '<span class="nb">もどせます。</span>'; $('.ks1 output').innerHTML = D.kesi ? `312枚を消しました。4月29日（${wd(2027, 4, 29)}）までは、${mo}` : `いま312枚あります。消した後も30日間、4月29日（${wd(2027, 4, 29)}）までは、${mo}保存を待たずに、すぐ消えます。`;
    $('.kesu form').hidden = D.kesi; $('.mos').hidden = !D.kesi; del.firstChild.textContent = '312枚を、全部消す';
  }
  const quiet = () => { $('.wa').classList.remove('tomeru'); [err2, err3].forEach((x) => { x.hidden = true; }); w.removeAttribute('aria-invalid'); }, bad = (x, t) => { x.textContent = t; x.hidden = false; };
  /* 帯の文を、下に付けたままにする。6秒たって、いる所がこの帯から外れたら、もとの場所（いちばん下）へもどす */
  const tukeru2 = (t) => { D.sita = t; stopT(); if (!t) return; const T = setTimeout(() => { hanasu(); $('.obi').addEventListener('focusout', matu); }, 6000), matu = () => setTimeout(hanasu, 0), hanasu = () => { if ($('.obi').contains(document.activeElement)) return; stopT(); D.sita = ''; if (!D.ie) paint(); }; stopT = () => { clearTimeout(T); $('.obi').removeEventListener('focusout', matu); stopT = () => {}; }; };
  S.offs.push(() => stopT());
  /* el = 押した所。下の帯にかくれたら、見える所まで送る */
  function change(modosi, el){ quiet(); const L = kawari(); if (!L.length) D.toi = false; if (!isogi) tukeru2(!L.length ? modosi ? '変更を、もどしました。' : '変更は、なくなりました。' : ''); D.kai = 0; flip(S, '.kae li', paint, .28); if (el) S.miseru(el, D.tuki ? '.tuki' : null); S.say(L.length ? `まだ保存していない変更が、${L.length}つあります。` : '変更は、ありません。'); }
  S.on('.g input', 'change', (ev) => { D.cur.n[ev.target.closest('.g').dataset.g] = +ev.target.value; change(0, ev.target.closest('.g')); });
  S.on(sw, 'change', () => { D.cur.ya.on = sw.checked; change(0, $('.yoru')); }); S.on(sk, 'change', () => { D.cur.ya.k = sk.value; change(0, $('.yoru')); }); S.on(sm, 'change', () => { D.cur.ya.m = sm.value; change(0, $('.yoru')); });
  S.on('.ck input', 'change', (ev) => { tukeru(ev.target.dataset.y, ev.target.dataset.k, ev.target.checked, true); change(0, ev.target.closest('.r')); });
  const KIRE = '電波が切れて、保存できませんでした。変更は残っています。もう一度「保存する」を押してください。';
  /* 押した時の値を控えて、それだけを保存する。then = 保存できたら、する事（園だよりへもどる） */
  function hozon(then, zenbu){   // zenbu = 保存の間に変えた分も、続けて保存する（「保存して、もどる」）
    if (isogi){ if (then) Object.assign(isogi, { tugi:then, zenbu }); D.toi = false; paint(); return; } if (!kawari().length) return;
    quiet(); const su = kawari().length, mae0 = kazu(D.sav), me = isogi = { snap:copy(D.cur), tugi:null }, stop = !navigator.onLine; D.toi = false; paint(); S.mamoru(); S.utusu('.ob1');
    S.tween(.8, (k) => { if (k < 1 || isogi !== me) return; isogi = null; const koko = document.activeElement === $('.ob1');
      if (stop){ paint(); bad(err3, KIRE); if (koko) S.utusu(hz); return; }
      D.sav = me.snap; D.at = '9:26'; D.tuita = {}; tukeru2(`${su}つを保存しました。`); D.kai = kazu(D.sav) !== mae0; if (!kawari().length) D.tuki = '';
      if (me.zenbu && kawari().length){ paint(); return hozon(me.tugi, true); }
      const go = then || me.tugi; if (go && kawari().length) D.toi = true; else if (go) go(`設定の変更 ${su}つを、保存しました。`);   // 保存の間に変えた物があれば、もどる前に、もう一度聞く
      paint(); if (D.ie || D.toi){ S.mamoru(); doko(); } S.say('保存しました。'); }, (k) => k);
  }
  const suteru = () => { D.cur = copy(moto()); D.toi = false; D.tuki = ''; D.tuita = {}; };
  S.on('.hoka', 'click', () => { D.hiraku = !D.hiraku; paint(); S.mamoru(); }); S.on(hz, 'click', () => hozon()); S.on('.zen', 'click', () => { suteru(); change(1); S.mamoru(); S.utusu('.ob1'); });
  const home = (t) => { D.ie = true; D.iem = t || ''; tukeru2(''); }, yameru = () => { D.toi = false; paint(); S.utusu('.mod', 0, '.ue'); };
  const doko = () => { if (D.ie) S.utusu('.ie h5', '.ie button', 0, '.ie'); else S.utusu('.toi p', '.toi'); };   // 画面が替わった時に、いる所と、見せる所
  S.on('.mod', 'click', () => { if (kawari().length) D.toi = true; else if (isogi) return hozon(home); else home(); paint(); S.mamoru(); doko(); });
  S.on('.toi button', 'click', (ev) => { const t = ev.currentTarget.dataset.t; if (t === 't') yameru(); else if (t === 's'){ suteru(); home('設定の変更は、保存していません。'); paint(); doko(); } else hozon(home, true); S.mamoru(); });
  const esc = (ev) => { if (ev.key === 'Escape' && D.toi && ukeru(S, ev)) yameru(); }; addEventListener('keydown', esc); S.offs.push(() => removeEventListener('keydown', esc));   // Esc は「設定を続ける」と同じ
  S.on('.ie button', 'click', () => { D.ie = false; paint(); S.mamoru(); S.utusu('.mod', 0, '.ue'); });
  /* ふた：打った字が合っている分だけ上がる。全部合うまで、下のボタンは押せない */
  const atta = () => { const v = w.value.trim(); let i = 0; while (i < v.length && i < KESU.length && v[i] === KESU[i]) i++; return v.length > i ? 0 : i / KESU.length; };
  const ageru = (now0) => { const to = atta(), a = fu; stopF(); const d = (k) => { fu = lerp(a, to, k); futa.style.transform = `perspective(${nar ? 1400 : 500}px) rotateX(${(fu * 110).toFixed(1)}deg)`; }; if (now0) d(1); else stopF = S.tween(.25, d); del.classList.toggle('aku', to === 1); };
  S.on(w, 'input', () => { quiet(); ageru(); });
  S.on('.kesu form', 'submit', (ev) => { ev.preventDefault(); quiet(); if (atta() < 1){ if (S.has('done')){ const v = w.value.trim(); bad(err2, v ? `いまは「${v}」です。「${KESU}」と打つと、ふたが開きます。` : `まだ何も打たれていません。「${KESU}」と打つと、ふたが開きます。`); w.setAttribute('aria-invalid', 'true'); } S.mamoru(); S.utusu(w, err2, 0, '.hako'); return; } D.kesi = true; w.value = ''; ageru(true); paint(); S.mamoru(); S.utusu('.ks1', '.mos', 0, '.kesu'); S.say('312枚を消しました。もどせます。'); });
  S.on('.mos button', 'click', () => { D.kesi = false; paint(); S.mamoru(); S.utusu(w, '.ks1', 0, '.kesu'); S.say('写真を、312枚もどしました。'); });
  const zero = () => { if (S._flip) S._flip(); stopH(); stopF(); stopT(); isogi = null; hajime(); w.value = ''; ageru(true); quiet(); len = null; paint(); }, utu = (v) => { w.value = v; ageru(); };
  S.play = () => { zero(); D.cur.n.tyo = 1; change(); D.cur.n.sya = 2; change(); };
  S.futa = () => { zero(); utu(KESU); };
  S.hanbun = S.demo(() => { zero(); utu('写真をけす'); $('.kesu form').requestSubmit(); });
  S.toi = () => { zero(); D.cur.n.tyo = 1; D.cur.n.sya = 2; D.toi = true; paint(); };
  S.abu = () => { zero(); tukeru('hogo', 'jusyo', true); change(); };
  S.kire = () => { zero(); D.cur.n.tyo = 1; paint(); bad(err3, KIRE); $('.wa').classList.add('tomeru'); };
  /* 狭い幅：大きいおひさまが上へかくれた後、鳴らし方を選ぶ欄が見えている間だけ、小さいおひさまを上に付ける */
  const mini = $('.mini'), hiB = $('.hi'), r0 = $('.r0'), TAKA = 84, ue = () => parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0;
  const miniP = () => { const u = ue(), h = hiB.getBoundingClientRect(); mini.classList.toggle('mieru', S.has('art') && e.getBoundingClientRect().bottom < u + TAKA && h.bottom > u + TAKA + 60); };
  if (nar){ addEventListener('scroll', miniP, { passive:true }); S.offs.push(() => removeEventListener('scroll', miniP)); S.onStep(miniP); }
  S.atama = (el) => !el ? 0 : nar && S.has('art') && hiB.contains(el) ? TAKA : el.closest('.r:not(.r0)') ? r0.offsetHeight : 0;
  S.onStep(() => quiet()); ageru(true); paint();
}
/* 頼み方の文：settei */
const E_NERAI = '[[保育園の連絡アプリ]]の設定で、変えた所を全部見てから保存でき、消す操作だけは、うっかり押せない画面にします。';
const E1 = [
  ['画面の文字', '「[[園だより]]」「設定」「[[ひなたぼっこ保育園]]」「園だよりへもどる」。知らせの上に「自分のスマホ　園長先生のスマホだけに効きます」、表の上に「園の全員　先生と保護者、みんなに効きます」。「園・人・数は架空です。」'],
  ['知らせ（きのう届いた時刻）', E_SIR.map((s) => `${s.na}　${E_NARASI[s.v]}　${s.t.map((t) => floor(t / 60) + ':' + String(t % 60).padStart(2, '0')).join(' ')}`)],
  ['鳴らし方', '「すぐ」「まとめて」（17:00に1回）「鳴らさない」。熱・けがは、いつも「すぐ」'],
  ['夜は鳴らさない', '20:00から7:00。どちらも選べる。夜に届いた「すぐ」は、朝に1回'],
  ['鳴る回数', 'きのうの33件で、21回。下に「いちばん鳴るのは、朝7時台の6回。」、変えたら「変える前の21回より、6回へります。」'],
  ['できる事（はじめにできる役。園長1人は全部。担任6人、事務2人、保護者48人）', E_KEN.map((k) => `${k.na}：${k.y.map((y) => (E_YAKU.find((x) => x[0] === y) || ['', 'なし'])[1]).join('・')}${k.mae ? `（「${E_KEN.find((x) => x.id === k.mae).na}」が要る）` : ''}`)],
  ['消す所', '「写真を、全部消す」「いま312枚あります。消した後も30日間、4月29日（木）までは、もどせます。」「「写真を消す」と打つと、ふたが開きます」'],
  ['下の帯', '「保存ずみ。最後の保存は、2027年3月30日（火）9:12」。変えたら「まだ保存していない変更 2つ」と、変更の札'],
  ['スマホ', '縦1列で、おひさまが先。選ぶ間は、小さいおひさまと回数が、表では役の名前が、上に付いてくる。下の帯は、札1枚と「ほか1つ」（押すと全部）'],
];
const E2 = [['書体', 'M PLUS Rounded 1c の500・700・800'], ['大きさ', '鳴る回数60px、「設定」30px（スマホ26px）、見出し22px、項目の名前16px、本文14px、説明13px']];
const E3 = [['黄色', '#ffcf33。上の帯、保存のボタン'], ['うす黄', '#fff6d9。知らせの面'], ['紺', '#233047。文字、選んだ鳴らし方、下の帯'], ['赤', '#c02a1a。消す所の題とボタン、直す所の知らせ']];
const E4 = [['おひさま', 'SVG。半径45の丸に顔。16回までは目をとじ、24回からは困った顔。上が昼12時'], ['光の線', '15度おきに24本。うすい黄 #ffe08a の四角（13×11px）を6こずつ、16pxごとに。長い線に「朝7時台に6回」'], ['へった分', '白ぬき。保存するまで残す'], ['夜', '#cfd6e6 の面に月と「鳴らさない」'], ['凡例', '「1こ＝1回鳴る」。へらした時だけ「変えて、へった分」'], ['ふた', '赤いボタンに、すき通る板。上に、ちょうつがい2つ']];
const E5 = [['光の線', '0.6秒。外の端から1こずつ'], ['変更の札', '0.28秒'], ['ふた', '5字で110度']];
const E6 = [
  ['保存しないでもどる', '「保存していない変更が、2つあります。このままもどると、消えます。」「保存して、もどる」「変更をすてて、もどる」「設定を続ける」（Esc も同じ）'], ['保存している間', '「2つを保存しています。その後の変更 1つ」'], ['保存した後', '「2つを保存しました。最後の保存は、2027年3月30日（火）9:26」「鳴る回数は、1日に15回になりました。」'],
  ['言葉がちがう', '「いまは「写真をけす」です。「写真を消す」と打つと、ふたが開きます。」'],
  ['あぶない変更', '札をうすい赤に。「保護者の「住所を見る」をできるように。保護者48人に、全部の家の住所が見えます。」'], ['電波が切れた', '「電波が切れて、保存できませんでした。変更は残っています。もう一度「保存する」を押してください。」'],
  ['いっしょに変わった', '「「連絡帳に書く」には「連絡帳を読む」が要るので、事務にいっしょに付けました。」'], ['消した後', '「312枚を消しました。4月29日（木）までは、もどせます。」「写真をもどす」'],
];
IT.settei = XS.item({
  cls:'mx-x-work-settei', name:'設定：変えた所を1つずつ見て、もどすか、まとめて保存する', en:'Settings with Pending Changes',
  head:['設定', '変えた所を1つずつ見て、もどすか、まとめて保存する'],
  kata:['設定を、[[よく変える順]]に上から並べる。最後に、取り返しのつかない操作を、線で分けて置く。', '変えるとどうなるかを、横の[[絵と数]]で先に見せる。', '変えた所は、画面の下の帯に[[変更の札]]としてたまる。1つずつもどせて、保存は1回。', '消す操作だけは、保存とは分け、[[決めた言葉]]を打つまで押せない。'],
  tags:['設定', '通知', '役割と権限', '保存していない変更', '消す操作'],
  desc:'保育園の連絡アプリの、設定の画面です。おひさまは1周が24時間で、紺の四角の数が、その時間に鳴る回数。朝7時台に集まっているのが、見て分かります。鳴らし方を変えると紺の線がちぢみ、へった分が白ぬきで残って、顔も変わります。役ごとにできる事も、表で決めます。変えた所は、下の帯に札としてたまり、1つずつもどせます。保存しないでもどろうとすると、いちど止めます。写真を全部消すボタンには、ふたがしてあり、決めた言葉を打つと上がります。',
  html:seHTML, build:settei,
  steps:[
    { id:'frame', now:'知らせ、できる事の表、消す所。いちばん下に、変更がたまる帯。', facts:E1,
      ask:E_NERAI + '上から、知らせの鳴らし方、だれが何をできるかの表、写真を全部消す所の順です。知らせの右には、1日に鳴る回数と、その絵を置きます。いちばん下の保存の帯は、変えると画面の下に付いてきて、変えた所を札で並べます。札の「もどす」で、1つだけもどせます。まず線と14pxの文字だけで作り、絵は四角に。',
      mine:'知らせ・できる事＝よく変える設定。写真を全部消す＝取り返しのつかない操作（退会、鍵の作り直し）。',
      uses:[['ui-components/input', 'トグルスイッチ', '保存のボタンがある画面なので、すぐ効くスイッチは使わず、チェックにしました。', '.yoru'],
        ['security/authz', '役割ごとの権限（RBAC）', '人ごとではなく、4つの役ごとに決めます。', '.hyo']] },
    { id:'type', now:'鳴る回数だけが、とても大きい。', facts:E2,
      ask:'設定が苦手な人でも、こわがらずに読める字にします。[[保育園のおたより]]のような、太めの丸いゴシックを1種類だけ。いちばん大きいのは「1日に鳴る回数」の数字。項目の名前は太く、説明は小さくします。言葉は「通知」「権限」ではなく、「知らせ」「できる事」と書きます。',
      mine:'大きくする数＝その設定で、いちばん困っている事（1日に届く数、毎月の金額）。',
      uses:[['color-typography/jpfont', 'M PLUS Rounded 1c', '太くしても角が立たず、数字を大きくしても、きつく見えません。', '.kai']] },
    { id:'color', now:'黄色と紺。赤は、消す所だけ。', facts:E3,
      ask:'[[ひなたの黄色]]と紺だけでまとめ、赤を、消す所にとっておきます。選んだ鳴らし方は紺でぬり、できる事のチェックは、黄色の四角に紺の印にします。保存していない変更がある時だけ、下の帯を紺に変え、保存のボタンを黄色にします。変えた項目には、紺の丸を付けます。',
      mine:'黄色＝アプリの色。赤はほかで使わない。使うと、消す所のこわさが伝わらなくなる。',
      uses:[['ux-writing/buttons', '破壊的な操作', '赤はここだけです。ボタンの字も「実行」ではなく、「312枚を、全部消す」と書きます。', '.kesu']] },
    { id:'art', now:'紺の四角の数が、その時間に鳴る回数。朝に集まっているのが分かる。', facts:E4,
      ask:'「1日に21回」が、どの時間に集まっているかを、数字の下の絵で分かるようにします。園の名前から、[[おひさま]]を描きます。1周を24時間とし、光の線を1時間に1本。1回鳴るごとに、四角が1こ、内から紺になります。夜の鳴らさない時間は、うすい紺でぬってください。顔は、少ない時はおだやかに、多い時は困った顔にします。',
      mine:'おひさま＝1日を1周にできる丸い物（時計、花、皿）。四角の数は、かならず本当の回数にする。',
      uses:[['motion-signals/ui', '鳴りすぎない知らせの、幅決め', '借りたのは、1日を1周にした丸い紙の上で、鳴る回数がへるのを、その場で見せる所です。', '.ohi']] },
    { id:'move', now:'光の線がちぢんで、へった分が白ぬきで残る。変更の札が下の帯に並ぶ。', facts:E5, at:'.sir', show:(S) => S.play(),
      ask:'1つ変えるたびに、「何がへったか」と「どこにたまったか」が、目で分かる動きにします。鳴らし方を変えると、鳴らなくなった分だけ[[光の線]]が先からちぢみ、白ぬきの四角が残ります。下の帯では、変更の札が1枚ふえ、前からある札が場所をあけます。消すボタンの[[ふた]]は、決めた言葉を打つと、合っている字の分だけ、上のふちを軸に少しずつ上がります。1字でもちがえば、閉じます。',
      mine:'ふた＝押す前に、ひと手間いると分かる形。言葉は、消す物の名前を入れて5〜8字にする。',
      tries:[['ふたを開ける', (S) => S.futa(), '.kesu']],
      uses:[['motion-3d/ui', 'ふたを上げないと送れないレバー', '借りたのは、危ないボタンにふたをして、先に開けさせる所です。', '.kesu'],
        ['motion/enter', '並び替え（シャッフル）', '札をもどすと、残った札が動いて詰まります。', '.obi']] },
    { id:'done', now:'保存しないでもどる時は止める。あぶない変更は、札で知らせる。', facts:E6, open:(S) => S.toi(),
      ask:'「変えたつもりだった」と「知らずに変えていた」をなくします。保存せずに[[園だより]]へもどろうとしたら、止めて、変更の数と3つの道を出します。保存中に変えた物は、次の変更に残します。保存できた事は、画面の下か、もどった先で知らせます。「連絡帳に書く」のように先に要る物がある事は、いっしょに付けて知らせます。保護者に住所が見える変更は、札の色を変え、何人に見えるかを言います。Tabで進んだ所は、帯にかくしません。',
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
  recipe:[['知らせの面', '左が鳴らし方、右に372pxのおひさま。スマホは、高さ76pxの小さいおひさまも'], ['光の線', '15度おきに24本。1本に四角が6こ、16pxごと。1回で1こ、紺になる'], ['変更の札', '高さ34px、スマホは44px。1枚ずつもどせる'], ['ふた', '5字で110度まで上がる'], ['色', '黄 #ffcf33、紺 #233047、赤 #c02a1a'], ['書体', 'M PLUS Rounded 1c']],
  reduce:'光の線と札は、動かずに新しい形になります。ふたは、打った字の分だけ、すぐ開いた形になります。',
  prompt:`${E_NERAI}[[園児48人の保育園（架空）]]が使う、設定の画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：上から、知らせの鳴らし方（右におひさまの絵）、だれが何をできるかの表、写真を全部消す所。いちばん下に、保存の帯。
・見せ方：おひさまは1周が24時間で、1時間に1本の光の線が、鳴る回数だけ、内から紺になる。いちばん長い線に、時刻と回数を書く。スマホでは、小さいおひさまが、選ぶ欄の上に付いてくる。へった分は白ぬきで残し、夜の鳴らさない時間は、うすい紺でぬる。上の帯は黄色、文字は紺、赤は消す所だけ。
・変更：変えた所が、下の帯に札でたまる。1つずつもどせて、保存は1回。保存しないで出ようとしたら、いちど止める。
・動き：鳴らなくなった分だけ、光の線が先からちぢむ。消すボタンのふたが、打った字の分だけ上がる。
・終わり方：保存するのは、押した時の分だけ。保存すると札が消え、「2つを保存しました。」が、しばらく画面の下に残る。消した写真は、30日もどせる。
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
  code:`<!-- このまま .html として保存すると動く。変えると札がたまり、光の線がちぢむ。言葉を打つと、ふたが上がる -->
<style>
body{ margin:0; font:500 15px/1.6 "M PLUS Rounded 1c", sans-serif; color:#233047; word-break:auto-phrase; } p{ margin:0; } [hidden]{ display:none !important; }
#wa{ display:grid; grid-template-columns:1fr 240px; gap:20px; max-width:720px; padding:20px; background:#fff6d9; }
#narasi label{ display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-top:1px solid #e6d9ae; }
select, input, button{ min-height:44px; padding:0 12px; border:1px solid #233047; border-radius:8px; background:#fff; color:#233047; font:inherit; } #hozon{ background:#ffcf33; } #hozon:disabled{ background:none; color:inherit; pointer-events:none; }
#miru{ align-self:start; position:sticky; top:20px; } #kao{ fill:none; stroke:#233047; stroke-width:4; stroke-linecap:round; }
rect{ transition:fill .3s; } .ho{ fill:#233047; } .sk{ fill:#ffe08a; } .ke{ fill:#fff; stroke:#8a7a45; stroke-width:1.5; } .rei{ font-size:13px; } .rei svg{ vertical-align:-1px; }
#obi{ max-width:720px; padding:14px 20px; background:#eef0f4; } #obi.ari{ background:#233047; color:#fff; }
#obi span{ display:inline-block; margin:4px 6px 4px 0; padding:4px 4px 4px 12px; border-radius:8px; background:#fff; color:#233047; } #obi span button{ border:0; text-decoration:underline; }
#kesu, #ato{ display:flex; gap:30px 12px; flex-wrap:wrap; align-items:end; padding:36px 20px 20px; } #hako{ position:relative; padding:7px; border-radius:10px; background:#233047; } #kesuB{ background:#c02a1a; color:#fff; }
#futa i{ position:absolute; top:100%; left:calc(50% - 22px); width:44px; border-radius:0 0 6px 6px; background:#233047; color:#fff; font:700 12px/16px sans-serif; text-align:center; }
#futa{ position:absolute; inset:-3px; border:2px solid #233047; border-radius:10px; background:#e4ecf6b0; transform-origin:50% 0; transition:transform .25s; pointer-events:none; }
@media (max-width:599px){   /* スマホは、選ぶ間、おひさまと回数が上に付いてくる */
  html{ scroll-padding-top:150px; } #wa{ grid-template-columns:1fr; padding-top:0; } #kesu{ row-gap:46px; }
  #miru{ order:-1; top:0; z-index:1; display:grid; grid-template-columns:120px 1fr; gap:0 12px; align-items:center; padding:8px 0; background:#fff6d9; } #hi{ grid-area:1 / 1 / 3 / 2; }
} @media (prefers-reduced-motion:reduce){ *{ transition:none !important; } }
</style>
<div id="wa"><div id="narasi"></div><div id="miru"><b id="kai"></b><svg id="hi" viewBox="12 12 216 216" aria-hidden="true"><circle cx="120" cy="120" r="36" fill="#ffcf33"/><path id="kao"/></svg>
<p class="rei"><svg width="12" height="11"><rect class="ho" x="1" y="1" width="10" height="9"/></svg> 1こ＝1回鳴る<br><svg width="12" height="11"><rect class="ke" x="1" y="1" width="10" height="9"/></svg> 変えて、へった分　（上が昼12時）</p></div></div>
<div id="obi"><p id="kazu" role="status" tabindex="-1"></p><div id="fuda"></div><button id="hozon">保存する</button></div>
<div id="kesu"><label>「写真を消す」と打つと、ふたが開く<br><input id="uti" autocomplete="off"></label><div id="hako"><button id="kesuB">全部消す</button><div id="futa"><i>ふた</i></div></div></div>
<div id="ato" hidden><p tabindex="-1">消しました。30日の間は、もどせます。</p><button id="modosu">写真をもどす</button></div>
<script>
const SIR = [['欠席の連絡', [6.5, 7.2, 7.5, 7.9, 8.3]], ['おむかえの変更', [10.5, 13.2, 14.7, 16.3]], ['連絡帳の返事', [12.3, 17.7, 18.5, 19.2, 20.6]]];
let ima = [1, 1, 1], sumi = [...ima], okuri = null, itu = -999;   // 1 = 鳴らす, 0 = 鳴らさない。sumi = 保存した値、okuri = いま保存している値
// 続けて押した2回目（0.5秒以内）で、いまいる所を失わないように。Enter の続けてと、押しっぱなしは、数えない
for (const v of ['mousedown', 'keydown']) addEventListener(v, (e) => { if ((e.repeat || performance.now() - itu < 500) && (v === 'keydown' ? e.key === 'Enter' : !e.target.closest('input, textarea, select'))) e.preventDefault(); }, true);
const hayai = () => { const t = performance.now(), h = t - itu < 400; if (!h) itu = t; return h; };   // 続けて押された2回目か（札が詰まって、次の札が押されるのを防ぐ）
const kai = (v, h) => SIR.reduce((n, [, L], i) => n + (v[i] ? L.filter((t) => h === undefined || Math.floor(t) === h).length : 0), 0);   // h時台（無ければ1日）に鳴る回数
SIR.forEach(([na], i) => { const l = document.createElement('label'); l.innerHTML = na + '<select><option value="1">鳴らす</option><option value="0">鳴らさない</option></select>'; l.lastChild.onchange = (e) => { ima[i] = +e.target.value; kaku(); }; narasi.append(l); });
// おひさま：1周が24時間で、上が昼12時。1時間に1本、うすい黄の四角を4こ並べておき、鳴る回数だけ、内から紺にする
const HI = Array.from({ length:24 }, (_, h) => Array.from({ length:4 }, (_, k) => { const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); Object.entries({ x:114.5, y:64 - k * 16, width:11, height:13, transform:'rotate(' + (h - 11.5) * 15 + ' 120 120)' }).forEach(([n, v]) => r.setAttribute(n, v)); hi.append(r); return r; }));
function kaku(){
  const moto = okuri || sumi, L = SIR.map((s, i) => i).filter((i) => ima[i] !== moto[i]), a = kai(sumi), b = kai(ima);
  document.querySelectorAll('#narasi select').forEach((s, i) => { s.value = ima[i]; });
  HI.forEach((R, h) => R.forEach((r, k) => { r.setAttribute('class', k < kai(ima, h) ? 'ho' : k < kai(sumi, h) ? 'ke' : 'sk'); r.style.transitionDelay = Math.max(0, kai(sumi, h) - 1 - k) * .1 + 's'; }));   // 先の1こから順に
  kao.setAttribute('d', b > 8 ? 'M107 113v5M133 113v5M111 133q9 5 18 0' : 'M100 114q6 6 12 0M128 114q6 6 12 0M109 130q11 10 22 0');   // 顔：8回までなら、目をとじて休む
  document.getElementById('kai').textContent = '1日に鳴る回数 ' + b + '回' + (a === b ? '' : '（変える前は' + a + '回）');
  obi.className = L.length || okuri ? 'ari' : ''; hozon.disabled = !L.length || !!okuri; fuda.innerHTML = '';
  kazu.textContent = (okuri ? '保存しています。' : '') + (L.length ? 'まだ保存していない変更が、' + L.length + 'つあります。' : okuri ? '' : '保存ずみです。');
  L.forEach((i) => { const f = document.createElement('span'), b = document.createElement('button'); f.textContent = SIR[i][0] + 'を「' + (ima[i] ? '鳴らす' : '鳴らさない') + '」に '; b.textContent = 'もどす'; b.onclick = () => { if (hayai()) return; ima[i] = moto[i]; kaku(); kazu.focus(); }; f.append(b); fuda.append(f); });
}
hozon.onclick = () => { const n = ima.filter((v, i) => v !== sumi[i]).length; itu = performance.now(); okuri = [...ima]; kaku(); kazu.focus(); setTimeout(() => { sumi = okuri; okuri = null; kaku(); kazu.textContent = n + 'つを保存しました。' + (hozon.disabled ? '' : kazu.textContent); }, 800); };   // 押した時の値を控えて保存する。待つ間に変えた分は、次の変更に残る
const KOTOBA = '写真を消す', atta = () => { const v = uti.value.trim(); return KOTOBA.startsWith(v) ? v.length / KOTOBA.length : 0; };   // 合っている字の割合
const futaN = () => { futa.style.transform = 'perspective(400px) rotateX(' + atta() * 110 + 'deg)'; }; uti.oninput = futaN;
const keshita = (on) => { itu = performance.now(); kesu.hidden = on; ato.hidden = !on; uti.value = ''; futaN(); (on ? ato.firstChild : uti).focus(); };
kesuB.onclick = () => { if (hayai()) return; if (atta() < 1) uti.focus(); else keshita(true); };
modosu.onclick = () => { if (!hayai()) keshita(false); };
kaku();
<\/script>`,
});

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'work', label:'仕事の画面', icon:'▤',
  intro:'どの会社でも作る、<b>仕事の画面</b>です（店・人・数字はすべて架空）。',
  sections:[{ title:'', items:pick('juchu', 'kokyaku', 'shinko', 'toiawase', 'settei') }] }));
})();
