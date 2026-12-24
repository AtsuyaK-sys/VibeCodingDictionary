/* 実践例集 — お店と会社のサイト。どの会社でも作る定番の画面を、実務の出来ばえで。型は data/mx-x-core.js（XS.item） */
(function(){
const { clamp, lerp, rng } = MX, { sin, cos, min, max, floor, ceil, round, abs, PI } = Math;
const IT = {};
const comma = (n) => n.toLocaleString('ja-JP'), half = (s) => String(s).normalize('NFKC'), esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const nichi = (y, m, d, add = 0) => { const t = new Date(y, m - 1, d + add); return `${t.getMonth() + 1}月${t.getDate()}日（${'日月火水木金土'[t.getDay()]}）`; };   // 曜日は、計算で出す
const mailOk = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
// 書体は、その画面が開かれた時に1回だけ読みこむ
const fonts = new Set(), font = (q) => { if (fonts.has(q)) return; fonts.add(q); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + q + '&display=swap'; document.head.append(l); };
let uid = 0;   // id が、作り直しやほかの件と重ならないようにする
const ids = (S) => { const u = 'xs' + (++uid); S.root.querySelectorAll('*').forEach((n) => ['id', 'for', 'name', 'aria-describedby', 'aria-labelledby'].forEach((a) => { const v = n.getAttribute(a); if (v && v.includes('ID-')) n.setAttribute(a, v.replace(/ID-/g, u + '-')); })); return u; };
const cover = (S) => parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0;
// 画面を切りかえた時：見本の上のはしが、上の帯にかくれていたら、見える所まで戻す
const toTop = (S) => { const y = S.root.getBoundingClientRect().top - cover(S); if (y < 0) window.scrollBy({ top:y, behavior:'instant' }); };
// 見えていない時だけ、見える所まで送る
const toSee = (S, e, pad = 16) => { const r = e.getBoundingClientRect(), a = cover(S) + pad, b = innerHeight - pad; if (r.top < a) window.scrollBy({ top:r.top - a, behavior:'instant' }); else if (r.bottom > b) window.scrollBy({ top:min(r.bottom - b, r.top - a), behavior:'instant' }); };
/* 並びが変わる前と後の場所を覚えておき、差をうめるように動かす。新しく出た物は、うすい所から */
function flip(S, list, change, sec = .35){
  const was = new Map(list().map((e) => [e, e.getBoundingClientRect()])); if (S._flip) S._flip(); change();
  const L = list().map((e) => { const a = was.get(e), b = e.getBoundingClientRect(), old = a && a.width > 0; return [e, old ? a.left - b.left : 0, old ? a.top - b.top : 0, !old]; });
  S._flip = S.tween(sec, (k) => L.forEach(([e, x, y, neu]) => { e.style.transform = k >= 1 || (!x && !y) ? '' : `translate(${(x * (1 - k)).toFixed(1)}px,${(y * (1 - k)).toFixed(1)}px)`; e.style.opacity = neu && k < 1 ? k.toFixed(2) : ''; }));
}

/* ---------- みぎひだり（靴下の通販） ---------- 商品の絵をすき間なく並べた壁。しぼると残りが席をつめる。かごは「箱にあと何mm入るか」で送料の理由を見せる */
const TAKE = ['くるぶし', 'ふつう丈', 'ひざ下'], ATSU = ['うす手', '中くらい', '厚手'], SZ = ['22–24', '25–27'], MAIL = 30, MUR = 5500;   // メール便は厚さ30mmまで。5,500円以上は送料0円
const KU = [   // 名前, 丈, 厚さmm, 円, 在庫[22–24, 25–27], 地の色, 柄, 色[本体, 柄, かかととつま先], 説明, 素材
  ['朝のしま', 1, 6, 1320, [6, 4], '#e6b23f', 'line', ['#f6f2e6', '#22355c', '#22355c'], '細いしまを1本ずつ、糸を替えて編んでいます。', '綿78%・ナイロン20%'],
  ['雨あがり', 0, 5, 990, [8, 0], '#d3dedd', 'none', ['#6fa9c4', '#6fa9c4', '#1f3d4f'], 'かかとが深く、くつの中でずれにくい形です。', '綿80%・ナイロン18%'],
  ['夜汽車', 2, 10, 2200, [3, 5], '#8ba3b6', 'mado', ['#1d2a45', '#f2c14a', '#141d31'], '窓あかりのような黄色を、ひざの下まで並べました。', 'ウール62%・ナイロン36%'],
  ['まちあわせ', 1, 8, 1540, [2, 7], '#ea8a68', 'hanbun', ['#f7f3ea', '#1f56a8', '#d13a26'], '右と左で、色が入れかわる1組です。', '綿75%・ナイロン23%'],
  ['麦ばたけ', 1, 8, 1540, [5, 5], '#33463d', 'une', ['#d6a842', '#b98a28', '#d6a842'], '太いうねで、足首にそってのびます。', '綿70%・ナイロン28%'],
  ['かきのたね', 0, 5, 990, [4, 6], '#efdcc3', 'ten', ['#b8431d', '#f6dcb6', '#7e2a10'], 'うすくて、革ぐつにもはける厚さです。', '綿82%・ナイロン16%'],
  ['ひしもち', 1, 8, 1650, [0, 0], '#4e2c43', 'hishi', ['#f2dfe0', '#d0688a', '#4f8f6b'], 'ひし形の3色は、1段ずつ編み分けています。', '綿74%・ナイロン24%'],
  ['雪あかり', 1, 12, 2420, [4, 2], '#c6d1d6', 'yuki', ['#8e2130', '#f6f1e8', '#6b1522'], '裏が起毛です。朝の床の冷たさに。', 'ウール70%・ナイロン28%'],
  ['はしご', 2, 8, 1980, [3, 3], '#b9c9a4', 'futo', ['#f4f0e2', '#2d6a4a', '#2d6a4a'], '太いしまが、はしごのように上へのびます。', '綿76%・ナイロン22%'],
  ['石だたみ', 1, 9, 1760, [7, 1], '#f0c9bd', 'ichi', ['#e9e7e2', '#3b3d42', '#3b3d42'], '1cmのます目を、つま先までそろえました。', '綿77%・ナイロン21%'],
  ['ねりあめ', 1, 6, 1320, [6, 6], '#7d1f3b', 'wake', ['#f0b3a4', '#c9432f', '#f0b3a4'], '半分ずつ、2色を練り合わせた色です。', '綿79%・ナイロン19%'],
  ['こがらし', 2, 12, 2640, [2, 0], '#d9cbb4', 'nep', ['#5f5145', '#e9d9bd', '#3f352d'], '太い毛糸で、ふくらはぎまで包みます。', 'ウール80%・ナイロン18%'],
].map(([n, take, mm, yen, zai, ji, gara, c, txt, mat], i) => ({ i, n, take, mm, yen, zai, ji, gara, c, txt, mat, a:mm <= 6 ? 0 : mm <= 9 ? 1 : 2 }));
const kutsuKyo = (add = 0) => nichi(2027, 4, 13, add);

/* 柄は「足首から指先へ」の向きに描き、かかとで曲げる。y0〜y1 = 描く長さ */
function gara(k, y0, y1, ura){
  const [, c] = k.c; let d = '', s = '';
  const each = (step, f) => { for (let y = y0, n = 0; y < y1; y += step, n++) f(y, n); };
  if (k.gara === 'line') each(9, (y) => { d += `M-60 ${y}h120v3.6h-120z`; });
  if (k.gara === 'futo') each(30, (y) => { d += `M-60 ${y + 12}h120v15h-120z`; });
  if (k.gara === 'une') for (let x = -56; x < 60; x += 10) d += `M${x} ${y0}h4v${y1 - y0}h-4z`;
  if (k.gara === 'ten') each(15, (y, n) => { for (let x = -57 + (n % 2) * 9.5; x < 60; x += 19) d += `M${x - 3.6} ${y}a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0z`; });
  if (k.gara === 'ichi') each(13, (y, n) => { for (let x = -65 + (n % 2) * 13; x < 60; x += 26) d += `M${x} ${y}h13v13h-13z`; });
  if (k.gara === 'mado') each(24, (y, n) => { for (let x = -52 + (n % 2) * 6; x < 60; x += 17) d += `M${x} ${y + 9}h8v10h-8z`; });
  if (k.gara === 'hanbun') d = ura ? `M-60 ${y0}h60v${y1 - y0}h-60z` : `M0 ${y0}h60v${y1 - y0}h-60z`;
  if (k.gara === 'wake') each(400, () => { d += `M-60 ${y0 < 0 ? y0 : (y0 + 200) / 2}h120V400h-120z`; });
  if (k.gara === 'yuki') each(38, (y) => { for (const o of [6, 14]) d += Array.from({ length:11 }, (_, i) => `${i ? 'L' : 'M'}${-60 + i * 12} ${y + o + (i % 2) * 9}`).join('') + Array.from({ length:11 }, (_, i) => `L${60 - i * 12} ${y + o + 4 + (i % 2) * 9}`).join('') + 'z'; for (let x = -54; x < 60; x += 24) d += `M${x - 3} ${y + 33}l3 -3l3 3l-3 3z`; });
  if (k.gara === 'nep'){ const r = rng(7 + (ura ? 5 : 0)); for (let n = 0; n < (y1 - y0) * .9; n++){ const x = -56 + r() * 112, y = y0 + r() * (y1 - y0), w = 1.2 + r() * 2; d += `M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}v${(w * 1.5).toFixed(1)}h-${w.toFixed(1)}z`; } }
  if (k.gara === 'hishi'){ let e = '', l = ''; each(44, (y) => { for (const x of [-34, 0, 34]) (x ? (d += `M${x} ${y}l17 22l-17 22l-17 -22z`) : (e += `M${x} ${y}l17 22l-17 22l-17 -22z`)); for (const x of [-51, -17, 17]) l += `M${x} ${y}l34 44M${x + 34} ${y}l-34 44`; }); s = `<path d="${e}" fill="${k.c[2]}"/><path d="${l}" stroke="#fff" stroke-width="1" fill="none"/>`; }
  return (d ? `<path d="${d}" fill="${c}"/>` : '') + s;
}
const kutsuE = (k) => {   // 2足1組。後ろの1足は、少しずらして暗くする
  const T = [130, 66, -22][k.take], u = 'ks' + (++uid), mid = (T + 238) / 2, H = [204, 236, 292][k.take];
  const katachi = `M72 ${T}H134L131 154C131 167 137 173 148 177L187 190C205 196 212 210 206 224C202 234 192 238 180 238H108C82 238 70 223 72 201C73 186 78 174 77 157Z`;
  const ichi = (ura) => `<g transform="translate(${ura ? '25 -9' : '-15 3'})"><path d="${katachi}" transform="translate(7 8)" opacity=".16"/><g clip-path="url(#${u})"><path d="${katachi}" fill="${k.c[0]}"/>
<g clip-path="url(#${u}a)"><g transform="translate(103 0)">${gara(k, T + (k.gara === 'une' ? 0 : 20), 250, ura)}</g></g><g clip-path="url(#${u}b)"><g transform="translate(112 200) rotate(-74)">${gara(k, -70, 110, ura)}</g></g>
<path d="M60 178Q104 182 118 246H60z" fill="${k.c[2]}"/><path d="M181 170Q168 206 176 250H230V170z" fill="${k.c[2]}"/><path d="M60 ${T}H140V${T + 17}H60z" fill="${k.gara === 'une' || k.gara === 'none' ? k.c[0] : k.c[2]}"/>
<path d="${Array.from({ length:16 }, (_, i) => `M${74 + i * 4} ${T}V${T + 17}`).join('')}" stroke="#000" stroke-width="1" opacity=".2"/><path d="M60 ${T + 17}H140" stroke="#000" stroke-width="1.2" opacity=".25"/>
<path d="M60 178Q104 182 118 246M181 170Q168 206 176 250" stroke="#000" stroke-width="1" opacity=".18" fill="none"/><path d="M118 ${T}L116 156C116 178 128 188 146 194L200 212V260H60V236H176C190 236 198 228 200 218L186 204L140 190C124 184 124 170 124 156L126 ${T}z" opacity=".07"/>${ura ? `<path d="${katachi}" opacity=".17"/>` : ''}</g></g>`;
  return `<svg viewBox="28 ${mid - H / 2 - 4} 226 ${H}" role="img" aria-label="${k.n}の絵"><defs><clipPath id="${u}"><path d="${katachi}"/></clipPath><clipPath id="${u}a"><path d="M0 -40H240V146L134 166L62 246H0z"/></clipPath><clipPath id="${u}b"><path d="M240 146L134 166L62 246V260H240z"/></clipPath></defs>${ichi(true)}${ichi(false)}</svg>`;
};
const JO = [['丈', TAKE, (k, v) => k.take === v], ['厚さ', ATSU, (k, v) => k.a === v], ['在庫のあるサイズ（cm）', SZ, (k, v) => k.zai[v] > 0]];
const kutsuHTML = `
<header class="na" data-box><h3>みぎ<i aria-hidden="true"></i>ひだり</h3><p>くつした専門店</p><button type="button" class="kago"><span>かご</span><output>0</output></button></header>
<section class="v v-list" aria-label="くつしたの一覧">
  <div class="osu"><h5 tabindex="-1"><output class="nan"></output></h5><button type="button" class="hazu" hidden><output>条件をはずす</output></button><label class="jun"><span>並び順</span><select><option value="0">おすすめ順</option><option value="1">安い順</option><option value="2">うすい順</option></select></label></div>
  <form class="jo" data-box aria-label="しぼりこみ">${JO.map(([t, L], g) => `<fieldset><legend>${t}</legend><div>${['すべて', ...L].map((x, v) => `<label><input type="radio" name="ID-j${g}" value="${v - 1}"${v ? '' : ' checked'}><span>${x}</span><output></output></label>`).join('')}</div></fieldset>`).join('')}</form>
  <ul class="kabe">${KU.map((k) => `<li data-i="${k.i}"><button type="button"><span class="e" data-pic="くつした" style="--pic:${k.ji}">${kutsuE(k)}</span><span class="t"><b>${k.n}</b><i>${comma(k.yen)}円</i><small><span>${TAKE[k.take]}</span> <span>${ATSU[k.a]} ${k.mm}mm</span></small><output></output></span></button></li>`).join('')}</ul>
  <footer data-box><dl><div><dt>送料</dt><dd>厚さの合計が30mmまでは、メール便 250円。こえると宅配便 650円。5,500円以上は0円。</dd></div><div><dt>交換</dt><dd>はく前なら、届いてから14日まで。</dd></div><div><dt>お店</dt><dd>みぎひだりは、架空の店です。</dd></div></dl></footer>
</section>
<section class="v v-item" aria-label="商品" hidden></section>
<section class="v v-cart" aria-label="かご" hidden></section>
<section class="v v-done" aria-label="注文のあと" hidden></section>`;

function kutsu(S){
  font('Zen+Kaku+Gothic+Antique:wght@400;500;700');
  const { $, $$, data:D } = S, root = S.root, u = ids(S); D.v = D.v || 'list'; D.f = D.f || [-1, -1, -1]; D.cart = D.cart || []; D.jun = D.jun || 0; D.n = D.n || 1; if (D.s === undefined) D.s = -1;
  const lis = $$('.kabe li'), ul = $('.kabe'), V = { list:$('.v-list'), item:$('.v-item'), cart:$('.v-cart'), done:$('.v-done') };
  const inCart = (i, s) => D.cart.filter((c) => c.i === i && c.s === s).reduce((a, c) => a + c.n, 0), nokori = (i, s) => KU[i].zai[s] - inCart(i, s);
  const sum = () => { const mm = D.cart.reduce((a, c) => a + KU[c.i].mm * c.n, 0), yen = D.cart.reduce((a, c) => a + KU[c.i].yen * c.n, 0), n = D.cart.reduce((a, c) => a + c.n, 0), bin = mm <= MAIL ? 0 : 1; return { mm, yen, n, bin, sou:!n || yen >= MUR ? 0 : [250, 650][bin], hi:kutsuKyo(bin ? 1 : 3) }; };

  /* ---- 一覧：条件ごとの数と、並び ---- */
  const au = (k, f) => JO.every(([, , ok], g) => f[g] < 0 || ok(k, f[g])), kazu = (g, v) => KU.filter((k) => au(k, D.f.map((x, i) => i === g ? v : x))).length;
  function shibori(){
    const L = KU.filter((k) => au(k, D.f)), jun = [(a, b) => a.i - b.i, (a, b) => a.yen - b.yen || a.i - b.i, (a, b) => a.mm - b.mm || a.i - b.i][D.jun], on = new Set(L.map((k) => k.i));
    [...KU].sort(jun).forEach((k) => { const li = lis[k.i]; if (ul.lastChild !== li) ul.append(li); li.hidden = !on.has(k.i); });
    const na = D.f.map((v, g) => v < 0 ? '' : g === 2 ? JO[g][1][v] + 'cm' : g === 1 && v === 1 ? '中くらいの厚さ' : JO[g][1][v]).filter(Boolean).join('・');
    $('.nan').innerHTML = `${na || 'くつした'}<b>${L.length}足</b>`; $('.hazu').hidden = !na;
    $$('.jo fieldset').forEach((f, g) => f.querySelectorAll('label').forEach((l, j) => { const n = kazu(g, j - 1), x = l.querySelector('input'); x.checked = D.f[g] === j - 1; x.disabled = !n && S.has('done'); l.classList.toggle('no', !n && S.has('done')); l.querySelector('output').textContent = n; }));
    $('.jun select').value = D.jun; return L.length;
  }
  const zaiko = () => lis.forEach((li, i) => { const k = KU[i], a = k.zai.map((n, s) => nokori(i, s)), o = li.querySelector('output'); li.classList.toggle('kire', !k.zai[0] && !k.zai[1]); o.textContent = !k.zai[0] && !k.zai[1] ? '売り切れ' : a[0] <= 0 ? `${SZ[1]}だけ` : a[1] <= 0 ? `${SZ[0]}だけ` : min(...a) <= 2 ? '残りわずか' : ''; });
  const narabe = (f) => { flip(S, () => lis.filter((l) => !l.hidden), f, .42); };
  function erabu(g, v){ narabe(() => { D.f[g] = v; shibori(); }); S.say($('.nan').textContent); }

  /* ---- 箱：厚さをそのまま幅にした、メール便の入れ物。sen = 30mmの線 ---- */
  function hako(mato){
    const L = D.cart.flatMap((c) => Array.from({ length:c.n }, () => KU[c.i])), { mm, yen } = sum(), all = max(MAIL, mm + (mato ? mato.mm : 0)), w = (n) => (n / all * 100).toFixed(2) + '%', iro = (k) => `background:linear-gradient(${k.c[2]} 0 9px, ${k.c[0]} 9px 60%, ${k.c[1]} 60% calc(60% + 7px), ${k.c[0]} 0)`;
    const nari = mm > MAIL ? `30mmを${mm - MAIL}mmこえたので、宅配便です。${yen >= MUR ? '5,500円以上なので、送料は0円。' : '送料は650円。'}` : yen >= MUR ? `メール便です。5,500円以上なので、送料は0円。` : !mm ? '30mmまでは、メール便（250円）で送れます。' : `メール便（250円）です。あと${MAIL - mm}mm。${MAIL - mm >= 12 ? '厚手でも、もう1足入ります。' : MAIL - mm >= 9 ? '中くらいまでなら、もう1足入ります。' : MAIL - mm >= 6 ? 'うす手なら、もう1足入ります。' : 'これで、いっぱいです。'}`;
    return `<div class="hako"><p class="hk"><b>箱の中</b><span><b>${mm}</b>mm</span></p><div class="ire${mm > MAIL ? ' koe' : ''}" style="--me:${w(3)}" aria-hidden="true">${L.map((k) => `<i style="width:${w(k.mm)};${iro(k)}"></i>`).join('')}${mato ? `<i class="mato" style="width:${w(mato.mm)}"><em>この1足<br>${mato.mm}mm</em></i>` : ''}${all > MAIL ? `<s style="left:${w(MAIL)}"><em>30mm</em></s>` : ''}</div><p class="ht">${nari}</p></div>`;
  }
  const sashi = (n = 1) => { const L = [...root.querySelectorAll('.v:not([hidden]) .ire i:not(.mato)')].slice(-n); S.tween(.34, (k) => L.forEach((e) => { e.style.transform = k < 1 ? `translateY(${(-(1 - k) * 105).toFixed(1)}%)` : ''; })); };

  /* ---- 商品 ---- */
  function itemV(msg){
    const k = KU[D.i], none = !k.zai[0] && !k.zai[1], z = [0, 1].map((s) => nokori(D.i, s)), lim = D.s < 0 ? 9 : z[D.s]; D.n = clamp(D.n, 1, max(1, lim));
    V.item.innerHTML = `<button type="button" class="modo">くつしたの一覧に戻る</button><div class="futa"><div class="ee" data-pic="くつした" style="--pic:${k.ji}">${kutsuE(k)}</div>
<form novalidate><h5 tabindex="-1">${k.n}</h5><p class="ne">${comma(k.yen)}円<small>税込み</small></p><p class="tx">${k.txt}</p>
<dl><div><dt>丈</dt><dd>${TAKE[k.take]}</dd></div><div><dt>厚さ</dt><dd>${k.mm}mm（${ATSU[k.a]}）</dd></div><div><dt>素材</dt><dd>${k.mat}ほか</dd></div></dl>
<fieldset class="sz" aria-describedby="${u}-e"><legend>サイズ</legend><div>${SZ.map((x, s) => `<label class="${z[s] <= 0 ? 'no' : ''}"><input type="radio" name="${u}-s" value="${s}"${D.s === s ? ' checked' : ''}${z[s] <= 0 ? ' disabled' : ''}><b>${x}cm</b><small>${!k.zai[s] ? '売り切れ' : z[s] <= 0 ? '全部、かごの中' : z[s] <= 3 ? `残り${z[s]}足` : '在庫あり'}</small></label>`).join('')}</div><p class="err" id="${u}-e" hidden></p></fieldset>
${none ? '' : `<div class="kazu"><span id="${u}-k">足数</span><div role="group" aria-labelledby="${u}-k"><button type="button" class="he" aria-label="1足へらす"${D.n <= 1 ? ' disabled' : ''}>−</button><b aria-live="polite">${D.n}</b><button type="button" class="fu" aria-label="1足ふやす"${D.n >= lim ? ' disabled' : ''}>＋</button></div><small>${D.s >= 0 && D.n >= lim ? '在庫は、ここまでです' : ''}</small></div>`}
${none ? `<div class="nai"><p>売り切れです。次に入るのは、5月のおわりの予定です。</p><button type="button" class="niru">${ATSU[k.a]}のくつしたを見る</button></div>` : `<button type="submit" class="go">${comma(k.yen * D.n)}円　かごに入れる</button>`}
${msg ? `<p class="ok"><b>${msg}</b><button type="button" class="miru">かごを見る</button></p>` : ''}${hako(none ? null : k)}</form></div>`;
  }
  function ireru(){
    const k = KU[D.i]; let s = D.s;
    if (s < 0 && S.has('done')){ const er = V.item.querySelector('.err'), z = [0, 1].filter((x) => nokori(D.i, x) > 0); er.textContent = `サイズを選んでください。${z.length === 1 ? `いま選べるのは、${SZ[z[0]]}cmです。` : '足の長さで選びます。'}`; er.hidden = false; const x = V.item.querySelector('.sz input:not(:disabled)'); if (x) x.focus({ preventScroll:true }); toSee(S, V.item.querySelector('.sz')); S.say(er.textContent); return false; }
    if (s < 0) s = nokori(D.i, 0) > 0 ? 0 : 1; const n = min(D.n, nokori(D.i, s)); if (n < 1) return false;
    const c = D.cart.find((x) => x.i === D.i && x.s === s); if (c) c.n += n; else D.cart.push({ i:D.i, s, n });
    D.s = nokori(D.i, s) > 0 ? s : -1; D.n = 1; const t = `${n}足、かごに入れました。`; itemV(t); kagoN(true); zaiko(); sashi(n); const { mm } = sum(); S.say(`${k.n} ${t}箱の中は${mm}mm。`); const b = V.item.querySelector('.miru'); b.focus({ preventScroll:true }); toSee(S, V.item.querySelector('.hako')); return true;
  }

  /* ---- かご ---- */
  const kagoN = (pop) => { const { n } = sum(), o = $('.kago output'); o.textContent = n; $('.kago').classList.toggle('aru', n > 0); if (pop) S.tween(.3, (k) => { o.style.transform = k < 1 ? `translateY(${(-(1 - k) * 100).toFixed(1)}%)` : ''; }); };
  function cartV(){
    const { mm, yen, n, bin, sou, hi } = sum(), modoshi = D.del ? `<p class="mds"><span>${KU[D.del.c.i].n}を、かごから出しました。</span><button type="button" class="undo">元に戻す</button></p>` : '';
    V.cart.innerHTML = `<button type="button" class="modo">くつしたの一覧に戻る</button><h5 tabindex="-1">かご<b>${n}足</b></h5>${modoshi}` + (!n ? `<div class="kara"><p>かごは、からです。</p><p>厚さ30mmまでは、メール便の250円で送れます。うす手なら5足まで入ります。</p><button type="button" class="usu">うす手のくつしたを見る</button></div>`
      : `<div class="futa"><ul>${D.cart.map((c, j) => { const k = KU[c.i], full = nokori(c.i, c.s) <= 0; return `<li data-j="${j}"><span class="ee" data-pic="くつした" style="--pic:${k.ji}">${kutsuE(k)}</span><div class="na2"><b>${k.n}</b><small>${SZ[c.s]}cm・${k.mm}mm</small></div><div class="kz" role="group" aria-label="${k.n}の足数"><button type="button" class="he" aria-label="1足へらす"${c.n <= 1 ? ' disabled' : ''}>−</button><b>${c.n}</b><button type="button" class="fu" aria-label="1足ふやす"${full ? ' disabled' : ''}>＋</button></div><p class="sy">${comma(k.yen * c.n)}円</p><p class="ue">${full ? '在庫は、ここまでです' : ''}</p><button type="button" class="dasu" aria-label="${k.n}をかごから出す">かごから出す</button></li>`; }).join('')}</ul>
<div class="kei">${hako()}<dl><div><dt>くつした ${n}足</dt><dd>${comma(yen)}円</dd></div><div><dt>送料（${['メール便', '宅配便'][bin]}）</dt><dd>${comma(sou)}円</dd></div><div class="go-kei"><dt>合計</dt><dd>${comma(yen + sou)}円</dd></div></dl>${sou ? `<p class="ato">あと${comma(MUR - yen)}円で、送料が0円になります。</p>` : ''}<p class="hi"><b>${hi}</b>に${bin ? '、手わたしで' : '、ポストへ'}届きます。</p><p class="saki">届け先と支払い方法は、前回と同じです。<br>みほん市あおば町1-2-3／登録ずみのカード</p><button type="button" class="go">${comma(yen + sou)}円で注文する</button></div></div>`);
  }
  function doneV(){ const o = D.order; V.done.innerHTML = `<div class="sumi"><h5 tabindex="-1">注文を受けました</h5><p class="ban">注文番号　0413-07</p><p class="hi2"><b>${o.hi}</b>に${o.bin ? '、手わたしで' : '、ポストへ'}届きます。</p><ul>${o.cart.map((c) => `<li><span class="ee" data-pic="くつした" style="--pic:${KU[c.i].ji}">${kutsuE(KU[c.i])}</span><b>${KU[c.i].n}</b><small>${SZ[c.s]}cm・${c.n}足</small></li>`).join('')}</ul><p class="go-kei2"><span>合計（送料${comma(o.sou)}円を入れて）</span><b>${comma(o.yen + o.sou)}円</b></p><button type="button" class="modo2">くつしたの一覧に戻る</button></div>`; }

  /* ---- 画面の切りかえ ---- */
  function view(v, user){
    D.v = v; if (v !== 'cart') D.del = null; ({ list(){ shibori(); zaiko(); }, item(){ itemV(); }, cart(){ cartV(); }, done(){ doneV(); } })[v](); Object.entries(V).forEach(([k, e]) => { e.hidden = k !== v; });
    if (!user) return; if (v === 'list' && D.i !== undefined && !lis[D.i].hidden){ const b = lis[D.i].querySelector('button'); b.focus({ preventScroll:true }); toSee(S, b); return; }
    toTop(S); const h = V[v].querySelector('h5'); h.focus({ preventScroll:true });
  }
  S.on(root, 'click', (e) => {
    const b = e.target.closest('button'); if (!b || !root.contains(b)) return; const li = b.closest('li'), is = (c) => b.classList.contains(c);
    if (is('kago')) return view('cart', true);
    if (is('hazu')){ narabe(() => { D.f = [-1, -1, -1]; shibori(); }); $('.v-list h5').focus({ preventScroll:true }); return; }
    if (li && li.dataset.i){ D.i = +li.dataset.i; D.s = -1; D.n = 1; return view('item', true); }
    if (is('modo') || is('modo2')) return view('list', true);
    if (is('miru')) return view('cart', true);
    if (is('usu') || is('niru')){ D.f = [-1, is('usu') ? 0 : KU[D.i].a, -1]; D.i = undefined; return view('list', true); }
    if (D.v === 'item' && (is('he') || is('fu'))){ D.n += is('fu') ? 1 : -1; itemV(); const q = V.item.querySelector('.kazu ' + (is('fu') ? '.fu' : '.he')); (q.disabled ? V.item.querySelector('.kazu button:not(:disabled)') || V.item.querySelector('.go') : q).focus({ preventScroll:true }); return; }
    if (D.v === 'cart' && li && li.dataset.j){ const j = +li.dataset.j, c = D.cart[j]; if (is('dasu')){ D.del = { c:{ ...c }, j }; D.cart.splice(j, 1); cartV(); kagoN(true); V.cart.querySelector('.undo').focus({ preventScroll:true }); S.say(`${KU[c.i].n}を、かごから出しました。`); return; }
      c.n += is('fu') ? 1 : -1; D.del = null; cartV(); kagoN(true); if (is('fu')) sashi(1); const q = V.cart.querySelectorAll('ul li')[j].querySelector(is('fu') ? '.fu' : '.he'); (q.disabled ? q.closest('.kz').querySelector('button:not(:disabled)') || q.closest('li').querySelector('.dasu') : q).focus({ preventScroll:true }); S.say(V.cart.querySelector('.ht').textContent); return; }
    if (is('undo')){ D.cart.splice(D.del.j, 0, D.del.c); D.del = null; cartV(); kagoN(true); V.cart.querySelector('h5').focus({ preventScroll:true }); return; }
    if (is('go') && D.v === 'cart'){ D.order = { cart:D.cart, ...sum() }; D.cart = []; kagoN(); return view('done', true); }
  });
  S.on(root, 'submit', (e) => { e.preventDefault(); if (D.v === 'item') ireru(); });
  S.on(root, 'change', (e) => { const x = e.target; if (x.closest('.jo')) erabu($$('.jo fieldset').indexOf(x.closest('fieldset')), +x.value); else if (x.closest('.jun')) narabe(() => { D.jun = +x.value; shibori(); }); else if (x.closest('.sz')){ D.s = +x.value; itemV(); V.item.querySelector('.sz input:checked').focus({ preventScroll:true }); } });
  S.onStep(() => { shibori(); if (D.v === 'item'){ const er = V.item.querySelector('.err'); if (er) er.hidden = true; } });

  /* ---- 段階のボタンから呼ぶ ---- */
  const zero = () => { D.cart = []; D.f = [-1, -1, -1]; D.jun = 0; D.del = null; D.i = undefined; view('list'); kagoN(); };
  let modo = 0; S.offs.push(() => clearTimeout(modo)); S.on(root, 'pointerdown', () => clearTimeout(modo)); S.on(root, 'keydown', () => clearTimeout(modo));
  S.shibo = (kaesu) => { clearTimeout(modo); zero(); erabu(1, 2); if (kaesu) modo = setTimeout(() => { if (D.v === 'list') erabu(1, -1); }, 1000); };
  S.hazusu = () => { if (D.v !== 'list') view('list'); erabu(1, -1); };
  S.ire = () => { zero(); D.cart = [{ i:9, s:0, n:1 }]; D.i = 0; D.s = 1; D.n = 1; view('item'); ireru(); };
  S.miss = () => { zero(); D.i = 3; D.s = -1; D.n = 1; view('item'); ireru(); };
  S.no = () => { zero(); D.f = [2, -1, -1]; shibori(); };
  S.kara = () => { zero(); view('cart'); };
  S.kake = () => { zero(); D.cart = [{ i:9, s:1, n:1 }, { i:7, s:0, n:2 }]; view('cart'); };
  zaiko(); kagoN(); view(D.v);
}

const KU1 = [
  ['画面の文字', '店の名「[[みぎ ひだり]]」と「[[くつした専門店]]」、「かご 0」。題は「くつした 12足」で、しぼると「厚手 3足」に替わる。商品の絵の下は、名前と値段、丈と厚さの2行'],
  ['商品（名前・丈・厚さ・値段・在庫22–24cm／25–27cm）', KU.map((k) => `[[${k.n}・${TAKE[k.take]}・${k.mm}mm・${comma(k.yen)}円・${k.zai.join('／')}]]`)],
  ['しぼりこみ', '丈、厚さ（うす手は6mmまで、中くらいは9mmまで、その上は厚手）、在庫のあるサイズ。どれも先頭は「すべて」。ボタンごとに、押したら何足になるかを書く'],
  ['商品の画面', '名前、値段、説明1文、丈・厚さ・素材、サイズ2つ（在庫の数つき）、足数、「1,320円　かごに入れる」'],
  ['送料', '厚さの合計が30mmまではメール便250円で3日後。こえると宅配便650円で翌日。5,500円以上は0円。きょうは[[2027年4月13日（火）]]'],
  ['箱の中', '横長の箱の図。かごの1足ごとに、厚さと同じ幅の札を左からつめ、30mmでいっぱい。下に「メール便（250円）です。あと15mm。厚手でも、もう1足入ります。」'],
  ['スマホ', '壁は2列、しぼりこみは3段。商品とかごは縦1列。店の名とかごの数は、上に付いてくる'],
];
const KU2 = [['書体', 'Zen Kaku Gothic Antique。数字は幅をそろえる'], ['題・商品名（大）・かご', '38px、太さ400（スマホ28px）'], ['店の名', '25px、太さ700、字間0.06em（スマホ20px）'], ['壁の名前と値段', '16px、太さ700（スマホ15px）'], ['そのほか', '本文14px、丈と厚さは12.5px、合計の金額は28px']];
const KU3 = [['墨', '#1b1a18。文字・線・主なボタン・選んだ条件'], ['補足の字', '#66625b'], ['線', '#8f8b83、うすい線は #d6d3cc'], ['赤', '#c4311d。かごの数・箱の30mmの線。文字の時は #b32a17'], ['地の色', KU.map((k) => `[[${k.n} ${k.ji}]]`).join('、')]];
const KU4 = [['形', '足首がまっすぐ立ち、右へ足先がのびる。2足を右上へずらして重ね、後ろは暗くする。右下に、ぼかさない影'], ['編み方', 'はき口に細い縦線。かかととつま先は別の色。柄は、足首では横、かかとで曲がって足先へ続く'], ['柄', '[[細いしま、無地、小さな窓、左右の色がえ、縦のうね、水玉、ひし形、雪の模様、太いしま、市松、上下の2色、粒]]'], ['絵の場所', '縦横1：1.08。くるぶしは低く、ひざ下は高く']];
const KU5 = [['しぼる・並べかえる', '残った商品が、前の場所から新しい場所へ0.42秒で移る。はじめが速く、終わりはゆっくり'], ['かごに入れる', '箱の上から、その1足の札が0.34秒で下りる。かごの数字も同時に、上から下りて替わる']];
const KU6 = [
  ['0足になる条件', 'ななめのしまで、押せない。例：ひざ下を選ぶと、うす手が0'], ['売り切れ', '絵をうすくして「売り切れ」。少ない時は「残りわずか」「22–24だけ」'],
  ['サイズが、まだ', '欄のすぐ下に、赤い地に白い文字「サイズを選んでください。足の長さで選びます。」'], ['在庫の数まで来た', '＋を押せなくして「在庫は、ここまでです」'],
  ['かごから出した', '上に「朝のしまを、かごから出しました。」と「元に戻す」'], ['かごが空', '「かごは、からです。」と、うす手のくつしたを見るボタン'], ['注文したあと', '注文番号、届く日、買った物、合計。かごは空に戻す'],
];
const KUN = '[[くつした]]の絵を、すき間なく並べた壁を主役にした、通販の画面にします。';

IT.kutsu = XS.item({
  cls:'mx-x-site-kutsu', name:'くつしたの通販：しぼると席をつめ、箱のあきで送料が分かる', en:'Sock Shop',
  head:['くつしたの通販', 'しぼって選び、箱のあきと送料を見て、注文する'],
  kata:['[[商品]]の絵を、すき間なく並べた壁にして主役にする。色は[[商品]]だけが持ち、文字とボタンは墨と白。', 'しぼりこみは壁のすぐ上に1列。どのボタンにも、押したら[[何足]]になるかを書いておく。', '[[商品]]を押すと、左に大きな絵、右に[[サイズと数]]と買うボタン。戻ると、見ていた所から続けられる。', '[[送料が決まる理由]]を小さな図にして、買うボタンのすぐ下に置く。「あと[[何]]がいくつ入るか」まで言う。'],
  tags:['通販', 'しぼりこみ', 'かご', '商品の壁'],
  desc:'くつしたの店の、一覧・商品・かご・注文のあとまでを通した画面です。しぼりこみを押すと、残った商品がすべって席をつめます。かごに入れると、箱の図に厚さの分だけ場所がうまり、「メール便であと何mm入るか」と送料が分かります。在庫・合計・届く日は、いつも計算で合わせています。',
  html:kutsuHTML, build:kutsu,
  steps:[
    { id:'frame', now:'絵の壁と、しぼりこみ、商品、かごの場所を決めた。', facts:KU1,
      ask:KUN + '上から、店の名と「かご」の数、題と並び順、しぼりこみ3組を横1列、その下に絵の壁です。壁は4列で、絵どうしのすき間は0。商品を押すと、同じ場所が、左に大きな絵、右に[[サイズと足数]]の画面に替わります。かごは、左に商品、右に箱の図・合計・届く日。「一覧に戻る」で、見ていた商品の所へ戻します。まず灰色の線と14pxの文字だけで作り、しぼりこみ・在庫・送料の計算は動かします。',
      mine:'くつした＝いちばん見せたい商品。厚さ30mm＝送料や値段が変わる境目（重さ、箱の大きさ、人数）。商品は「名前・分け方2つ・値段・在庫」を1行ずつ書き出す。',
      uses:[['html-css/grid', 'repeat()', '商品の壁を、同じ幅の4列（スマホは2列）にしました。', '.kabe'], ['ui-components/display', 'チップ（フィルター）', '3組の条件と、押したら何足になるかの数です。', '.jo']] },
    { id:'type', now:'題は大きく細く、名前と値段は小さく太く。', facts:KU2,
      ask:'声の小さな、感じのよい店に見える文字にします。題は大きく、でも細くして、壁より目立たせません。絵の下では、[[名前と値段]]だけを太くし、同じ行の左と右に置きます。[[丈と厚さ]]は、その下に小さく1行。かごの画面では、合計の金額をいちばん大きくしてください。',
      mine:'太い字＝買う時に見くらべる物。2つまでにする。',
      uses:[['color-typography/typo', 'ウェイト（太さ）', '大きい題は細く、小さい名前と値段は太くしました。', '.t']] },
    { id:'color', now:'色は商品の地だけ。部品は墨と白にした。', facts:KU3,
      ask:'色は[[くつした]]だけが持つ画面にします。文字・線・ボタンは墨と白だけ。商品ごとに地の色を1つずつ変え、明るいくつしたは濃い地、暗いくつしたは明るい地にのせます。となりどうしは、色も明るさも離してください。赤は、かごの数と、在庫が少ない知らせだけに使います。',
      mine:'地の色＝商品の色をよく見せる背景。部品に色を付けないほど、商品が目立つ。',
      uses:[['color-typography/theory', 'HSL（色相・彩度・明度）', '商品と地の色を、明度で離して選びました。', '.kabe']] },
    { id:'art', now:'箱だった所に、12組のくつしたの絵が入った。', facts:KU4,
      ask:'写真の代わりに、くつしたの絵を SVG で描きます。12組とも、同じ向き・同じ光・同じ縮め方にそろえ、違うのは[[丈と柄と色]]だけにしてください。形は1つの線で作り、柄はその中だけに見せます。絵の場所の縦横も、全部同じにします。大きな商品の画面と、かごの小さな絵にも、同じ絵を使います。',
      mine:'同じ向き・同じ光＝写真を使う時も同じ。ばらばらに撮った写真は、背景を切り抜いて地の色を付ける。',
      uses:[['web-design/css', 'aspect-ratio（縦横比）', '12枚の絵の場所を、同じ縦横にそろえました。', '.kabe']] },
    { id:'move', now:'しぼると、残ったくつしたが、すべって席をつめる。', facts:KU5, at:'.kabe', show:(S) => S.shibo(true),
      ask:'何が残って、どこへ移ったかが分かる動きにします。しぼりこみを押すと、合わない[[商品]]はすぐ消え、残った物が、いまの場所から新しい場所へすべって席をつめます。並べかえも同じです。動いている途中で別の条件を押したら、その場所から次へ向かわせてください。かごに入れた時は、箱の図の上から、その1足の札が下りて収まります。',
      mine:'席をつめる＝残った物を、目で追える。商品以外でも、名簿や記事の一覧で同じ頼み方ができる。',
      tries:[['もう一度しぼる', (S) => S.shibo()], ['条件をはずす', (S) => S.hazusu()], ['かごに入れる', (S) => S.ire(), '.v-item .hako']],
      uses:[['motion-math/ui', '並べ替えをなめらかにする（FLIP）', '前と後の場所の差を、0.42秒でうめています。', '.kabe'], ['motion-design/layout', '36個のボタンに質問すると、並びかわって答えになる', '条件に合う物だけが集まって、答えになる考え方を借りました。', '.kabe']] },
    { id:'done', now:'売り切れ、選べない条件、選び忘れ、空のかごを足した。', facts:KU6, open:(S) => S.miss(),
      ask:'まちがえる前に気づき、まちがえてもすぐ直せる店にします。押すと0足になる条件は、先に押せなくします。[[サイズ]]を選ばずに買うボタンを押したら、欄のすぐ下に、何をすればよいかを書き、欄へ移します。足数は、在庫の数で止めてください。かごから出した物は「元に戻す」で戻せます。かごが空の時は、次に見る物へのボタンを置きます。',
      mine:'0足になる条件を押せなくする＝「見つかりません」の画面を、作らずにすむ。',
      changes:[['選べない条件', '.jo .no', '0足になる条件は、押せない', (S) => S.no()], ['選び忘れ', '.v-item .sz', 'すぐ下に、何をすればよいか', (S) => S.miss()], ['在庫の上限', '.v-cart li', '在庫の数で、＋が止まる', (S) => S.kake()], ['空のかご', '.kara', '次に見る物へのボタン', (S) => S.kara()]],
      tries:[['選ばずに押してみる', (S) => S.miss(), '.v-item .sz']],
      uses:[['ux-writing/errors', '防ぐ設計', '0足になる条件を、先に押せなくしました。', '.sz'], ['ui-components/input', '数量ステッパー', '在庫の数まで来ると、＋が止まります。', '.kazu'], ['accessibility/forms', 'エラーの特定と説明', 'どの欄が、どう足りないかを、その欄のすぐ下に書きました。', '.v-item .sz']] },
  ],
  fixes:[
    ['白い角丸のカードが影で浮き、間のあいた3列になった。', '商品をカードに入れないでください。角の丸み・影・枠・絵どうしのすき間を、全部なくします。4列の絵を、画面の左はしから右はしまで、すき間0で並べ、1枚ごとに地の色を変えてください。文字は絵の下の白い所に2行だけ置きます。'],
    ['しぼると、一瞬で並びが替わって、どれが残ったのか分からない。', '全部を消して出し直さないでください。残る商品は同じ部品のまま使い、並びが変わる前と後の場所をはかって、その差を0.42秒でうめます。新しく出る商品だけ、うすい所からはっきりさせてください。'],
  ],
  recipe:[['壁', '4列（スマホ2列）、すき間0、絵の縦横は1：1.08'], ['席をつめる動き', '0.42秒。はじめが速く、終わりはゆっくり'], ['箱の図', '幅いっぱい＝30mm。札の幅＝1足の厚さ。0.34秒で上から下りる'], ['色', '墨 #1b1a18、赤 #c4311d、線 #d6d3cc。あとは商品の地の色'], ['書体', 'Zen Kaku Gothic Antique。題38px、名前と値段16px']],
  reduce:'商品はすべらず、しぼった後の並びにすぐ替わります。箱の札と、かごの数字も、すぐ替わります。',
  prompt:`${KUN}一覧から、商品、かご、注文のあとまで、1つのページの中で切りかえます。HTML・CSS・JavaScript だけで、外部の画像は使いません。
・組み方：上に店の名と「かご」の数。題と並び順、しぼりこみ3組を横1列、その下に4列の絵の壁。商品を押すと、左に大きな絵、右にサイズ・足数・買うボタン・箱の図。かごは、左に商品、右に箱の図・合計・届く日。
・動き：しぼると、残った商品がすべって席をつめる。かごに入れると、箱の図の上から札が下りる。
・終わり方：注文番号・届く日・買った物・合計を出し、かごを空に戻す。
・入れない物：角丸のカード、影、カードのすき間、商品以外の色、ずっと動く飾り。
【中身】
${XS.list(KU1)}
【文字】
${XS.list(KU2)}
【色】
${XS.list(KU3)}
【絵】SVG で描く
${XS.list(KU4)}
【動き】
${XS.list(KU5)}
【状態】
${XS.list(KU6)}`,
  code:`<!-- このまま .html として保存すると動く。しぼると、残った物が席をつめる所だけの、いちばん小さい形 -->
<style>
  body{ margin:0; font:14px/1.6 sans-serif; color:#1b1a18; }
  .jo button{ min-height:44px; padding:0 16px; border:1px solid #8f8b83; background:#fff; font:inherit; }
  .jo button[aria-pressed=true]{ background:#1b1a18; color:#fff; }
  #kabe{ display:grid; grid-template-columns:repeat(4, 1fr); margin:16px 0 0; padding:0; list-style:none; }
  #kabe li[hidden]{ display:none; }
  #kabe div{ aspect-ratio:1 / 1.08; background:var(--ji); }
  #kabe p{ margin:0; padding:10px 14px 24px; }
</style>
<div class="jo" id="jo"></div>
<ul id="kabe"></ul>
<script>
const MONO = [['朝のしま', 'うす手', '#e6b23f'], ['夜汽車', '厚手', '#8ba3b6'], ['まちあわせ', '中くらい', '#ea8a68'], ['雪あかり', '厚手', '#c6d1d6'],
  ['かきのたね', 'うす手', '#efdcc3'], ['はしご', '中くらい', '#b9c9a4'], ['ねりあめ', 'うす手', '#7d1f3b'], ['こがらし', '厚手', '#d9cbb4']];
kabe.innerHTML = MONO.map(([n, a, ji]) => '<li data-a="' + a + '"><div style="--ji:' + ji + '"></div><p><b>' + n + '</b><br>' + a + '</p></li>').join('');
const ko = [...kabe.children], ugokasu = !matchMedia('(prefers-reduced-motion: reduce)').matches;
function shiboru(a){
  // 1 前の場所を覚える
  const mae = new Map(ko.filter((e) => !e.hidden).map((e) => [e, e.getBoundingClientRect()]));
  // 2 並びを替える
  ko.forEach((e) => { e.hidden = a !== 'すべて' && e.dataset.a !== a; });
  [...jo.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.a === a));
  // 3 前と後の差を、0.42秒でうめる
  if (ugokasu) ko.filter((e) => !e.hidden).forEach((e) => {
    const p = mae.get(e), q = e.getBoundingClientRect();
    e.animate(p ? [{ transform:'translate(' + (p.left - q.left) + 'px,' + (p.top - q.top) + 'px)' }, { transform:'none' }] : [{ opacity:0 }, { opacity:1 }],
      { duration:420, easing:'cubic-bezier(.2, .7, .3, 1)' });
  });
}
// ボタンには、押したら何足になるかを書いておく
['すべて', 'うす手', '中くらい', '厚手'].forEach((a) => {
  const b = document.createElement('button'), n = MONO.filter((m) => a === 'すべて' || m[1] === a).length;
  b.dataset.a = a; b.textContent = a + ' ' + n; b.onclick = () => shiboru(a); jo.append(b);
});
shiboru('すべて');
</script>`,
});

/* ---------- かぞえどき（棚おろしの道具の紹介） ---------- 道具そのものを、ページのいちばん上で動かせるようにした。棚からぬけた穴の数が、そのまま注文の数になる */
const SHINA = [   // 品名, 数え方, 置く数, いまの数, 1つの値段, 絵の幅, 形（ふち）, 中の線
  ['牛乳 1L', '本', 10, 6, 240, 29, 'M3 60V20L8 8V2H21V8L26 20V60Z', '<path d="M3 20H26M8 8H21"/><path class="ku" d="M3 32H26V46H3z"/>'],
  ['紙コップ 50個', '本', 8, 7, 420, 36, 'M4 4H32L28 60H8Z', '<path d="M4.5 11H31.5M5 18H31M5.5 25H30.5"/><path class="ku" d="M6.2 34H29.8L28.9 46H7.1z"/>'],
  ['コーヒー豆 500g', '袋', 6, 2, 1480, 48, 'M6 4H42V14L45 60H3L6 14Z', '<path class="ku" d="M6 4H42V14H6z"/><ellipse class="ku" cx="24" cy="38" rx="7" ry="10" transform="rotate(28 24 38)"/><path class="nuki" d="M20 30Q29 36 27 46"/>'],
  ['砂糖 1kg', '箱', 5, 5, 260, 58, 'M4 14H54V60H4Z', '<path d="M4 24H54"/><path class="ku" d="M18 32H40V52H18z"/>'],
].map(([n, u, cap, now, yen, w, d, naka]) => ({ n, u, cap, now, yen, w, d, naka }));
const RYO = [   // 名前, 1店の月額, 何店から, 何店まで, できること
  { n:'ひとり', y:0, from:1, to:1, t:'品物は30まで。使う人は1人' }, { n:'みせ', y:1800, from:1, to:20, t:'品物はいくつでも。使う人は5人まで' }, { n:'なんてんも', y:1400, from:3, to:20, t:'品物も人も、いくつでも。店どうしの在庫をくらべる' }];
const TANA0 = [2027, 6, 1];
const tanaSvg = (k) => { const W = 290, p = W / k.cap; return `<svg viewBox="0 0 ${W} 62" aria-hidden="true">${Array.from({ length:k.cap }, (_, i) => `<g transform="translate(${(i * p + (p - k.w) / 2).toFixed(1)} 0)"><path class="ana" d="${k.d}"/><g class="m"><path class="ka" d="${k.d}"/>${k.naka}</g></g>`).join('')}</svg>`; };
const tanaHTML = `
<header class="na" data-box><h3 class="logo">かぞえどき</h3><nav aria-label="ページの中"><button type="button" data-to=".ryo">料金</button><button type="button" class="mo" data-to=".moshi">30日ためす</button></nav></header>
<section class="ue" data-box aria-label="ためしに数える">
  <h5 class="dai"><span>棚を数えると、</span><span>注文書ができている。</span></h5>
  <p class="lead">かぞえどきは、お店の棚おろしの道具です。いまある数を打つだけで、足りない分を計算し、注文書にします。スマホ1台、1人で終わります。</p>
  <div class="tana"><p class="yobi">まず、この棚を数えてみてください。ぬけている所が、注文する数です。</p><div class="dan">${SHINA.map((k, i) => `<div class="hin" role="group" aria-label="${k.n}" data-i="${i}"><p class="hn"><b>${k.n}</b><span>${k.cap}${k.u}置く棚</span></p><div class="e" data-pic="${k.n.split(' ')[0]}">${tanaSvg(k)}</div>
    <div class="ka2"><button type="button" class="he" aria-label="${k.n}を1つへらす">−</button><p><output class="ima"></output><span>${k.u}ある</span></p><button type="button" class="fu" aria-label="${k.n}を1つふやす">＋</button><p class="tari"><output></output></p></div></div>`).join('')}</div></div>
  <div class="den"><div class="kami"><h6>注文書</h6><p class="hizu">2027年${nichi(...TANA0)}</p><ul>${SHINA.map((k) => `<li><span>${k.n}</span><output class="q"></output><output class="y"></output></li>`).join('')}</ul><p class="go"><span>合計</span><output></output></p></div><button type="button" class="okuru">この注文書を送る</button><p class="ato"><output></output></p></div>
</section>
<section class="toi" data-box aria-label="よく聞かれること"><h5>使う前に、よく聞かれること</h5><dl>
  <div><dt>いまの在庫表は、使えますか。</dt><dd>表計算ソフトの表を、そのまま読みこめます。品名と数の列を選ぶだけです。</dd></div>
  <div><dt>倉庫に電波がありません。</dt><dd>つながらない所でも数えられます。電波がもどった時に、まとめて送ります。</dd></div>
  <div><dt>アルバイトにも、まかせられますか。</dt><dd>数を打つだけの人と、注文を送れる人を、分けられます。</dd></div>
  <div><dt>やめたくなったら。</dt><dd>設定の「やめる」を押すと、その月で終わります。記録は表にして持ち出せます。</dd></div></dl></section>
<section class="ryo" data-box aria-label="料金"><h5>料金は、お店の数で決まります</h5>
  <div class="kime"><div class="mise"><span id="ID-m">お店の数</span><div role="group" aria-labelledby="ID-m"><button type="button" class="he" aria-label="1店へらす">−</button><p><output class="ms"></output>店</p><button type="button" class="fu" aria-label="1店ふやす">＋</button></div></div>
    <fieldset class="harai"><legend>支払い</legend><div><label><input type="radio" name="ID-h" value="0" checked><span>月ごと</span></label><label><input type="radio" name="ID-h" value="1"><span>年ごと（10か月分の値段）</span></label></div></fieldset></div>
  <div class="hyo" role="radiogroup" aria-label="プラン">${RYO.map((r, i) => `<label data-i="${i}"><input type="radio" name="ID-p" value="${i}"><span class="maru" aria-hidden="true"></span><b>${r.n}</b><span class="de">${r.t.split(/(?<=。)/).map((t) => `<i>${t}</i>`).join('')}</span><span class="ta">${r.y ? `1店 月${comma(r.y)}円` : 'ずっと0円'}</span><span class="kei"><output></output></span><output class="hu"></output></label>`).join('')}</div></section>
<section class="moshi" data-box aria-label="申し込み"><div class="mae"><h5>はじめの30日は、無料です</h5><p class="ma"><output></output></p><dl><div><dt>きょう</dt><dd>${nichi(...TANA0)}から使えます</dd></div><div><dt>${nichi(...TANA0, 29)}</dt><dd>無料はこの日まで。前の週にメールで知らせます</dd></div><div><dt>${nichi(...TANA0, 30)}</dt><dd><output class="hajime"></output></dd></div></dl></div>
  <form novalidate><p class="f"><label for="ID-n">お店の名前</label><input id="ID-n" type="text" autocomplete="organization" aria-describedby="ID-en"></p><p class="err" id="ID-en" hidden></p><p class="f"><label for="ID-e">メール</label><input id="ID-e" type="email" autocomplete="email" inputmode="email" aria-describedby="ID-ee"></p><p class="err" id="ID-ee" hidden></p><button type="submit">30日ためす</button><p class="ki">カードの番号は、まだ要りません。</p></form>
  <div class="sumi" tabindex="-1" hidden></div></section>
<footer>かぞえどきは、架空の道具です。</footer>`;

function tana(S){
  font('M+PLUS+1:wght@400;700;900');
  const { $, $$, data:D } = S, root = S.root; ids(S); D.now = D.now || SHINA.map((k) => k.now); D.ms = D.ms || 1; D.h = D.h || 0; if (D.p === undefined) D.p = 1; D.f = D.f || ['', ''];
  const hin = $$('.hin'), li = $$('.den li'), tari = (i) => SHINA[i].cap - D.now[i], gokei = () => SHINA.reduce((a, k, i) => a + tari(i) * k.yen, 0), kin = (n) => comma(n) + '円';
  const bar = (o, n) => { if (o.textContent !== n) o.textContent = n; };
  function paint(){
    SHINA.forEach((k, i) => { const h = hin[i], t = tari(i); bar(h.querySelector('.ima'), String(D.now[i])); h.querySelector('.tari output').innerHTML = t ? `<b>${t}</b>${k.u} 注文` : '注文なし'; h.classList.toggle('mita', !t); h.querySelectorAll('.m').forEach((m, j) => m.classList.toggle('off', j >= D.now[i])); h.querySelector('.he').disabled = D.now[i] <= 0; h.querySelector('.fu').disabled = D.now[i] >= k.cap;
      bar(li[i].querySelector('.q'), t ? t + k.u : '—'); bar(li[i].querySelector('.y'), t ? kin(t * k.yen) : ''); li[i].classList.toggle('nashi', !t); });
    bar($('.den .go output'), kin(gokei())); const none = !gokei(); $('.okuru').disabled = none && S.has('done'); $('.kami').classList.toggle('okutta', !!D.sent);
    $('.okuru').hidden = !!D.sent; bar($('.ato output'), D.sent ? D.sent : none ? '棚がいっぱいなので、注文はありません。' : '見本なので、どこにも届きません。'); $('.ato').classList.toggle('dekita', !!D.sent);
  }
  /* 穴のふちが、棚から注文書の行へ動く（足した時は、注文書から棚へ戻る） */
  let ima = null;
  function tobu(i, slot, back){
    if (ima) ima(); const a = hin[i].querySelectorAll('.ana')[slot].getBoundingClientRect(), b = li[i].querySelector('.q').getBoundingClientRect(), r = root.getBoundingClientRect(), k = SHINA[i];
    const g = document.createElement('div'); g.className = 'tobu'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = `<svg viewBox="-2 -1 ${k.w + 2} 63" width="${a.width + 4}" height="${a.height + 4}"><path d="${k.d}"/></svg>`; root.append(g);
    const p = [a.left - r.left, a.top - r.top, 1], q = [b.right - r.left - 14 - a.width * .21, b.top + b.height / 2 - r.top - a.height * .21, .42]; const [s, t] = back ? [q, p] : [p, q];
    const off = S.tween(.44, (v) => { const m = s.map((x, j) => lerp(x, t[j], v)); g.style.transform = `translate(${m[0].toFixed(1)}px,${(m[1] - sin(v * PI) * 26).toFixed(1)}px) scale(${m[2].toFixed(3)})`; if (v >= 1){ g.remove(); } });
    ima = () => { off(); g.remove(); ima = null; }; if (!S.has('move') || S.still) g.remove();
  }
  function kazoe(i, d){
    const n = clamp(D.now[i] + d, 0, SHINA[i].cap); if (n === D.now[i]) return; if (!D.t0) D.t0 = Date.now(); D.sent = ''; const slot = d < 0 ? n : D.now[i]; D.now[i] = n; paint(); tobu(i, slot, d > 0);
    S.say(`${SHINA[i].n}は${n}${SHINA[i].u}。注文は${tari(i)}${SHINA[i].u}。合計${kin(gokei())}。`);
  }

  /* ---- 料金 ---- */
  const oku = (r) => r.y * D.ms * (D.h ? 10 : 1), dekiru = (r) => D.ms >= r.from && D.ms <= r.to, uni = () => D.h ? '年' : '月';
  function ryokin(){
    if (!dekiru(RYO[D.p])) D.p = D.ms > 1 ? (D.ms >= 3 ? 2 : 1) : 1;
    $('.ms').textContent = D.ms; $('.mise .he').disabled = D.ms <= 1; $('.mise .fu').disabled = D.ms >= 20; $$('.harai input').forEach((x, i) => { x.checked = i === D.h; });
    $$('.hyo label').forEach((l, i) => { const r = RYO[i], ok = dekiru(r), x = l.querySelector('input'); x.checked = D.p === i; x.disabled = !ok; l.classList.toggle('no', !ok); l.querySelector('.kei output').innerHTML = ok ? (r.y ? `${uni()}<b>${comma(oku(r))}</b>円` : '<b>0</b>円') : r.to < D.ms ? '1店だけの時に' : `${r.from}店から`; l.querySelector('.hu').textContent = ok && i === 2 ? `「みせ」より${uni()}${comma(oku(RYO[1]) - oku(r))}円安い` : ''; });
    const r = RYO[D.p]; $('.ma output').innerHTML = `<b>${r.n}</b>プラン・${D.ms}店`; $('.hajime').innerHTML = r.y ? `ここから${uni()}${comma(oku(r))}円。つづけない時は、何もしなくて終わります` : 'その先も、ずっと0円です';
  }

  /* ---- 申し込み ---- */
  const inp = $$('.moshi input'), er = $$('.moshi .err');
  const bad = (i, t) => { er[i].textContent = t; er[i].hidden = !t; inp[i].setAttribute('aria-invalid', String(!!t)); };
  const miru = [() => inp[0].value.trim() ? '' : 'お店の名前を入れてください。注文書のいちばん上に入ります。', () => { const v = half(inp[1].value).trim(); return !v ? 'メールを入れてください。始めるためのボタンを送ります。' : mailOk(v) ? '' : v.includes('@') ? '「@」の後ろを確かめてください。例：namae@example.com' : '「@」がありません。例：namae@example.com'; }];
  function okuri(){
    if (S.has('done')){ const e = miru.map((f) => f()); e.forEach((t, i) => bad(i, t)); const j = e.findIndex(Boolean); if (j >= 0){ inp[j].focus({ preventScroll:true }); toSee(S, inp[j].closest('.f'), 40); S.say(e[j]); return false; } }
    D.fin = [inp[0].value.trim() || 'お店', half(inp[1].value).trim() || 'namae@example.com']; fin(); $('.moshi .sumi').focus({ preventScroll:true }); toSee(S, $('.moshi .sumi')); return true;
  }
  function fin(){ const s = $('.moshi .sumi'), on = !!D.fin; s.hidden = !on; $('.moshi form').hidden = on; if (on) s.innerHTML = `<h6>${esc(D.fin[0])}の棚を、用意しました</h6><p><b>${esc(D.fin[1])}</b> に、始めるためのボタンを送りました。</p><ol><li>メールのボタンを押す</li><li>棚の写真を1枚とる</li><li>写真の順に、数を打つ</li></ol><button type="button" class="nao">入れた内容を直す</button>`; }

  S.on(root, 'click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const is = (c) => b.classList.contains(c), h = b.closest('.hin'), d = is('fu') ? 1 : -1;
    if (b.dataset.to){ const t = $(b.dataset.to); window.scrollBy({ top:t.getBoundingClientRect().top - cover(S), behavior:S.still ? 'auto' : 'smooth' }); if (b.dataset.to === '.moshi') (D.fin ? $('.moshi .sumi') : inp[0]).focus({ preventScroll:true }); else $('.ryo .mise .fu').focus({ preventScroll:true }); return; }
    if (h && (is('he') || is('fu'))){ kazoe(+h.dataset.i, d); if (b.disabled) h.querySelector(d > 0 ? '.he' : '.fu').focus({ preventScroll:true }); return; }
    if (b.closest('.mise')){ D.ms = clamp(D.ms + d, 1, 20); ryokin(); if (b.disabled) $(d > 0 ? '.mise .he' : '.mise .fu').focus({ preventScroll:true }); S.say(`${D.ms}店。${$('.ma output').textContent}。`); return; }
    if (is('okuru')) return send();
    if (is('nao')){ D.fin = null; fin(); inp[0].focus({ preventScroll:true }); toSee(S, $('.moshi form')); }
  });
  function send(){
    if (!gokei()) return; const s = D.t0 ? max(1, round((Date.now() - D.t0) / 1000)) : 0; D.t0 = 0;
    D.sent = s && s < 600 ? `できました。数え始めてから${s}秒です。${s >= 8 ? `品物が50なら、この速さで約${max(1, round(s / 4 * 50 / 60))}分。` : '本物では、仕入れ先のメールに届きます。'}` : 'できました。本物では、仕入れ先のメールに届きます。'; paint(); S.say(D.sent); S.tween(.3, (k) => { $('.kami').style.transform = k < 1 ? `translateY(${(-10 * sin(k * PI)).toFixed(1)}px)` : ''; });
  }
  S.on('.harai input', 'change', (e) => { D.h = +e.target.value; ryokin(); }); S.on('.hyo input', 'change', (e) => { D.p = +e.target.value; ryokin(); });
  inp.forEach((x, i) => { x.value = D.f[i]; S.on(x, 'input', () => { D.f[i] = x.value; if (!er[i].hidden) bad(i, miru[i]()); }); }); S.on('.moshi form', 'submit', (e) => { e.preventDefault(); okuri(); });
  S.onStep(() => { er.forEach((_, i) => bad(i, '')); paint(); });
  const zero = () => { D.now = SHINA.map((k) => k.now); D.sent = ''; D.t0 = 0; D.fin = null; inp.forEach((x, i) => { x.value = D.f[i] = ''; bad(i, ''); }); fin(); paint(); };
  S.nuku = () => { if (D.now[0] < 2) zero(); kazoe(0, -1); };
  S.modosu = () => { if (tari(2) < 1) zero(); kazoe(2, 1); };
  S.ippai = () => { zero(); D.now = SHINA.map((k) => k.cap); paint(); };
  S.kara = () => { zero(); okuri(); };
  S.san = () => { D.ms = 3; D.p = 2; ryokin(); };
  paint(); ryokin(); fin();
}

const TA1 = [
  ['題と説明', '「[[棚を数えると、注文書ができている。]]」「[[かぞえどきは、お店の棚おろしの道具です。]]いまある数を打つだけで、足りない分を計算し、注文書にします。[[スマホ1台、1人で終わります。]]」'],
  ['棚の品物', SHINA.map((k) => `[[${k.n}：${k.cap}${k.u}置く棚に、いま${k.now}${k.u}。1${k.u} ${comma(k.yen)}円]]`)],
  ['計算', '注文＝置く数−いまある数。値段をかけて、合計も出す。はじめの合計は7,300円'],
  ['注文書', '日付[[2027年6月1日（火）]]、品名・数・金額の行、合計、ボタン「この注文書を送る」'],
  ['聞かれること', ['[[いまの在庫表は、使えますか。表計算ソフトの表を、そのまま読みこめます]]', '[[倉庫に電波がありません。つながらない所でも数えられます]]', '[[アルバイトにも、まかせられますか。数を打つだけの人を分けられます]]', '[[やめたくなったら。その月で終わります。記録は表にして持ち出せます]]']],
  ['料金（お店の数は1〜20）', ['[[ひとり：0円。1店だけ。品物は30まで]]', '[[みせ：1店 月1,800円。使う人は5人まで]]', '[[なんてんも：1店 月1,400円。3店から]]', '年ごとに払うと、10か月分の値段']],
  ['申し込み', '左に、選んだプランと店の数、6月30日（水）まで無料、7月1日（木）からの金額。右に、お店の名前・メール・ボタン「30日ためす」'],
  ['スマホ', '題・説明・棚・注文書の順に、縦1列。棚の1段ごとに「4本 注文」を出し、注文書が見えなくても分かるようにする'],
];
const TA2 = [['書体', 'M PLUS 1。太さは900と700と400だけ'], ['題', '88px、行の高さ1.1、字間−0.05em（スマホは幅の12.5%）'], ['節の題', '36px（スマホ26px）'], ['数', 'いまある数30px、注文の数22px、合計30px、お店の数36px'], ['そのほか', '説明17px、本文15px、細かい字13px']];
const TA3 = [['だいだい', '#ff8124。いちばん上の面、選んだプラン、申し込むボタン'], ['黒', '#17130e。文字・線・送るボタン・いちばん下の面'], ['白', '注文書、入力の欄、間の節'], ['うすい線と補足の字', '#c9c3ba と #6b645b']];
const TA4 = [['品物', '[[牛乳のびん、重ねた紙コップ、豆の袋、砂糖の箱]]。太さ2pxの黒い線、中は白、帯だけ黒'], ['空いた所', '同じ形の、点線のふちだけ'], ['棚の板', '太さ7pxの黒い線1本。場所は、置く数だけ同じ間かくに分ける']];
const TA5 = [['品物', '0.28秒で、上へ22pxぬけて消える'], ['穴のふち', '写しを1つ作り、0.44秒で、山なりに注文書の行へ動く。大きさは0.42倍まで小さくなる'], ['足した時', '注文書の行から棚へ、同じ道を戻る'], ['数と合計', '押した時に、すぐ替わる']];
const TA6 = [
  ['棚がいっぱい', '注文の行は「—」、合計0円。送るボタンは点線のふちにして押せない。「棚がいっぱいなので、注文はありません。」'], ['送った後', '注文書を黒に反転し、「数え始めてから38秒です。品物が50なら、この速さで約8分。」のように、その人の時間で書く'],
  ['選べないプラン', 'ななめのしまにして「3店から」「1店だけの時に」。3店からは「みせ」よりいくら安いか'], ['まちがい', '「お店の名前を入れてください。注文書のいちばん上に入ります。」「「@」がありません。例：namae@example.com」。欄に太い赤 #ff6a52 の枠'],
  ['申し込んだ後', '「喫茶みほんの棚を、用意しました」と、次にする3つ。「入れた内容を直す」で戻れる'],
];
const TAN = '読むより先に[[道具]]を自分で動かして、1分で何の[[道具]]か分かる、紹介のページにします。';

IT.tana = XS.item({
  cls:'mx-x-site-tana', name:'棚おろしの道具の紹介：棚の空きが注文書になり、使ってから申し込める', en:'Product Landing Page',
  head:['棚おろしの道具の紹介', '動かして何の道具か知り、料金を決めて、30日ためす'],
  kata:['いちばん上の大きな面に、[[道具]]の説明ではなく、[[道具]]そのものを置く。[[品物4つ]]で、すぐ動かせる大きさにする。', '左で[[数を減らす]]と、右の[[注文書]]の行が1つ増える。[[空いた所]]1つが、答えの1つにつながって見えるようにする。', '下は、[[聞かれること]]・料金・申し込みの順に1本の流れにする。選んだプランと金額は、申し込みの欄にも入れておく。', '使い終わったら、その人が[[かかった時間]]を見せて、良さの証拠にする。'],
  tags:['紹介ページ', '料金', '申し込み', '動かせる見本'],
  desc:'お店の棚おろしを手伝う道具の、紹介のページです。いちばん上で棚の数を増やしたり減らしたりでき、空いた所の数が、そのまま右の注文書に入ります。続けて、聞かれること、店の数で変わる料金、30日の申し込みまで進めます。料金と日付は計算で合わせてあり、選んだプランは申し込みの欄に引きつがれます。',
  html:tanaHTML, build:tana,
  steps:[
    { id:'frame', now:'上に動かせる棚と注文書、下に料金と申し込みを置いた。', facts:TA1,
      ask:TAN + '上から、名前と行き先のボタン、大きな題、説明1文。その下の左に、数を増減できる[[棚]]を2列2段、右に、できあがっていく[[注文書]]を1枚置きます。空いた所の数が、そのまま注文の数です。続けて、よく聞かれること4つ、料金3つ、申し込みを、線だけで区切って縦につなげます。お店の数を変えると料金を計算し直し、選んだプランを申し込みの欄にも入れてください。まず灰色の線と14pxの文字だけで作ります。',
      mine:'棚＝お客さんが自分の手で動かす物。注文書＝その場でできる答え。品物は「名前・いっぱいの数・いまの数・値段」を4つだけ選ぶ。',
      uses:[['web-design/layout', 'ランディングページの構成', '何か分かる、心配が消える、料金、申し込み、の順にしました。', '.toi'], ['payments/pricing', '料金表を作る', '店の数を変えると、3つのプランの合計が並びます。', '.hyo']] },
    { id:'type', now:'いちばん太い字だけで、題を面いっぱいに。', facts:TA2,
      ask:'倉庫の札のように、遠くからでも読める文字にします。題と数字に、いちばん太い字を使います。題は字の間をつめて2行にし、面の幅いっぱい近くまで大きくしてください。次に大きいのは、[[数える数と合計の金額]]です。「本」「円」のような単位は小さくして、数だけを目立たせます。説明は本文より少し大きく、太めにします。',
      mine:'太い字＝その場で動かす数と、答え。説明の文までは太くしない。',
      uses:[['color-typography/typo', 'ジャンプ率', '題88pxと本文15pxの差で、最初に読む所を決めました。', '.dai']] },
    { id:'color', now:'だいだい1色と、黒と白だけ。', facts:TA3,
      ask:'[[仕事の道具]]らしい、はっきりした色にします。色はだいだい1つだけ。いちばん上の動かせる面を、まるごとだいだいでぬります。あとは、選んだプランと、申し込むボタンだけに使ってください。だいだいの上の字は、読めるように、白でなく黒にします。いちばん下の申し込みは黒でぬり、間の節は白のままにして、始まりと終わりを強くします。',
      mine:'だいだい＝手を動かす所。同じ色を、読むだけの所には使わない。',
      uses:[['color-typography/theory', 'コントラスト比（読みやすさ）', 'だいだいの面には、白でなく黒の字をのせました。', '.lead']] },
    { id:'art', now:'品物の絵と、点線の空きで、数が見えるようになった。', facts:TA4,
      ask:'数字を読まなくても、どれが足りないか分かる棚にします。SVG で、置く数だけ場所を分けて、いまある分だけ品物を描いてください。足りない分は、同じ形の点線のふちだけを残します。品物は、同じ太さの黒い線と、白い面で描きます。影やぼかしは付けません。1段ごとに太い線を1本引いて、棚の板にします。',
      mine:'品物＝数えられる物なら何でもよい。席、残りの券、宿題のページ。点線＝足りない分。',
      uses:[['web-design/style', 'フラット', '影もぼかしも使わず、線と面だけで描きました。', '.dan']] },
    { id:'move', now:'品物がぬけると、空いたふちが、注文書の行へ飛んでいく。', facts:TA5, at:'.hin:first-child, .den li:first-child', show:(S) => S.nuku(),
      ask:'空いた所1つが、注文1つになることを、動きで見せます。−を押すと、右はしの品物が上へぬけて、点線のふちが残ります。同時に、そのふちの写しが、棚から注文書のその行へ、山なりに飛んで小さくなります。＋を押した時は、注文書から棚へ戻ります。数と合計は、動きを待たずに、押したその時に替えてください。続けて押したら、前の写しはすぐ消します。',
      mine:'飛ぶ物＝「どこが、どこにつながるか」を1回で伝える印。2つの場所の、因果がある時だけ使う。',
      tries:[['もう1つぬく', (S) => S.nuku()], ['1つ足す', (S) => S.modosu(), '.hin:nth-child(3), .den li:nth-child(3)']],
      uses:[['motion-design/hero', '大根の農園：抜いた穴が、申しこみの窓口になる', 'ぬけた穴に次の役目を持たせる考え方を、注文の数に使いました。', '.dan'], ['motion/press', 'カートに飛んでいく', 'どの棚の分が、注文書のどの行に入ったかを見せます。', '.den']] },
    { id:'done', now:'注文なし、選べないプラン、書きまちがい、送った後を足した。', facts:TA6, open:(S) => S.kara(),
      ask:'最後まで迷わず申し込めるようにします。棚がいっぱいの時は、注文書を送れなくして、理由を書きます。送った後は、その人が何秒で数えたかを見せます。店の数に合わないプランは、押せなくして「3店から」と書いてください。申し込みで足りない欄があれば、欄のすぐ下に直し方を書き、そこへ移します。申し込んだ後は、欄を、次にする3つの事に替えます。',
      mine:'その人の秒数＝作った側の「速い」より、信じてもらえる数。',
      changes:[['注文なし', '.den', '送れない理由を書く', (S) => S.ippai()], ['選べないプラン', '.hyo .no', '何店からかを書く'], ['安くなる額', '.hyo label:last-child', '3店から、いくら安いか', (S) => S.san()], ['まちがい', '.moshi form', '欄のすぐ下に、直し方', (S) => S.kara()]],
      tries:[['空のまま申し込む', (S) => S.kara(), '.moshi form']],
      uses:[['ux-writing/errors', 'エラーの3要素', '何が足りず、入れると何に使うかまで書きました。', '.moshi form'], ['payments/pricing', '無料トライアルの設計', 'いつまで無料で、いつからいくらかを、日付で書きました。', '.mae']] },
  ],
  fixes:[
    ['まん中に大きな題とボタン2つ、その下に絵文字つきのカード3つ、という、よくある形になった。', '題は左にそろえ、カードは使わないでください。題のすぐ下の左に[[数を増減できる棚]]、右に[[注文書]]を置き、押すと右の数が変わるようにします。良い所を3つ書く代わりに、動かして分かってもらいます。'],
    ['棚と注文書が、別々の飾りに見える。押しても、つながりが分からない。', '棚の空いた所の数と、注文書のその行の数を、同じ計算から出してください。−を押したら、空いた所の点線のふちを写し、0.44秒で注文書のその行まで動かします。動く先は、画面の上の場所をその場ではかって決めます。'],
  ],
  recipe:[['題', '88px・太さ900・字間−0.05em。スマホは幅の12.5%'], ['色', 'だいだい #ff8124、黒 #17130e、白'], ['線', '大きな区切り3px、棚の板7px、細い線1px'], ['穴のふち', '0.44秒で動き、0.42倍になる'], ['料金', '店の数×1店の月額。年ごとは10倍']],
  reduce:'品物はすぐ消え、ふちは飛びません。数・合計・料金は、同じように替わります。',
  prompt:`${TAN}HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：大きな題を左にそろえて2行。その下の左に、数を増減できる棚を2列2段、右に注文書を1枚。続けて、聞かれること、料金3つ、申し込みを、線だけで区切って縦につなげる。選んだプランと金額は、申し込みの欄にも入れる。
・動き：−を押すと、品物が上へぬけ、空いた所の点線のふちが、注文書のその行へ飛ぶ。＋はその逆。
・終わり方：申し込むと、欄が、次にする3つの事に替わる。
・入れない物：まん中にそろえた大見出し、絵文字のアイコン、カード3つ、影、グラデーション、お客さんの声、確かめられない「◯%速い」。
【中身】
${XS.list(TA1)}
【文字】
${XS.list(TA2)}
【色】
${XS.list(TA3)}
【絵】SVG で描く
${XS.list(TA4)}
【動き】
${XS.list(TA5)}
【状態】
${XS.list(TA6)}`,
  code:`<!-- このまま .html として保存すると動く。棚の空きが、注文書へ飛ぶ所だけの、いちばん小さい形 -->
<style>
  body{ margin:0; padding:24px; background:#ff8124; color:#17130e; font:700 15px/1.6 sans-serif; }
  #tana{ display:flex; gap:4px; width:280px; border-bottom:7px solid; }
  #tana i{ flex:1; height:56px; border:2px dashed; box-sizing:border-box; }
  #tana i.aru{ border-style:solid; background:#fff; }
  button{ width:44px; height:44px; margin:12px 8px 0 0; border:2px solid; background:#fff; font:900 20px sans-serif; }
  #kami{ width:240px; margin-top:20px; padding:12px 16px; background:#fff; border:3px solid; }
  #tobu{ position:fixed; left:0; top:0; border:2px dashed; box-sizing:border-box; transform-origin:0 0; pointer-events:none; }
</style>
<div id="tana"></div>
<button id="he" aria-label="1つへらす">−</button><button id="fu" aria-label="1つふやす">＋</button> いま <b id="ima"></b>本
<p id="kami" role="status">注文書　牛乳 <b id="q"></b>本　<b id="yen"></b>円</p>
<div id="tobu" hidden></div>
<script>
const OKU = 10, NEDAN = 240; let aru = 6;
tana.innerHTML = '<i></i>'.repeat(OKU);
// 注文の数は、いつも「置く数 − いまある数」から出す
function kaku(){
  [...tana.children].forEach((e, n) => e.classList.toggle('aru', n < aru));
  ima.textContent = aru; q.textContent = OKU - aru; yen.textContent = ((OKU - aru) * NEDAN).toLocaleString();
  he.disabled = aru === 0; fu.disabled = aru === OKU;
}
// 空いた所のふちを写して、注文書の数の所まで動かす。gyaku = 注文書から棚へ戻る
function tobasu(n, gyaku){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = tana.children[n].getBoundingClientRect(), b = q.getBoundingClientRect();
  tobu.hidden = false; tobu.style.width = a.width + 'px'; tobu.style.height = a.height + 'px';
  const koma = [{ transform:'translate(' + a.left + 'px,' + a.top + 'px)' },
    { transform:'translate(' + (a.left + b.left) / 2 + 'px,' + ((a.top + b.top) / 2 - 26) + 'px) scale(.7)' },
    { transform:'translate(' + b.left + 'px,' + b.top + 'px) scale(.42)' }];
  tobu.getAnimations().forEach((m) => m.cancel());
  tobu.animate(gyaku ? koma.reverse() : koma, { duration:440, easing:'ease-out' }).onfinish = () => { tobu.hidden = true; };
}
he.onclick = () => { aru--; kaku(); tobasu(aru); };
fu.onclick = () => { aru++; kaku(); tobasu(aru - 1, true); };
kaku();
</script>`,
});

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'site', label:'お店と会社のサイト', icon:'▤',
  intro:'どの会社でも作る<b>定番のページ</b>です（店・会社・人・数字は、すべて架空）。',
  sections:[{ title:'選んで、申し込むページ', items:pick('kutsu', 'tana', 'bus', 'hagaki') }, { title:'読むページ', items:pick('kado') }] }));
const mita = '計算と操作は、画面の幅1000・768・320pxで確かめました。';
VD.annotate(TABS, Object.fromEntries(Object.entries({
  kutsu:'店・商品・値段・在庫・送料は架空です。',
  tana:'道具・料金・お店の例は架空です。',
  bus:'会社・人・勤務の時間・給与は架空です。実際の運転士の勤務には、法令の決まりがあります。',
  hagaki:'サービスとメールの文は架空です。確認コードは、見本のために画面へ出しています。',
  kado:'店・人・記事の内容は、すべて作り話です。',
}).filter(([k]) => IT[k]).map(([k, t]) => [IT[k].name, { verify:t + mita }])));
})();
