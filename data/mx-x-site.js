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
