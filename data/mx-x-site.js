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
/* 続けて押した時の守り：画面やボタンが入れかわった時（S.irekae）から0.35秒の間に来た押しは、前の物をねらった分なので、受けつけない。続けて押している間も同じ。焦点も動かさない */
function mamoru(S){
  let kw = -1e9, muda = -1e9, sora = -1e9, yubi = false; S.irekae = () => { kw = performance.now(); };
  const hayai = () => { const t = performance.now(), h = min(t - kw, t - muda) < 350; if (h) muda = t; return h; };
  S.root.addEventListener('pointerdown', () => { yubi = hayai(); }, true);
  S.root.addEventListener('mousedown', (e) => {   // 入れかわってから1.2秒の間に、押す物の無い所へ来た押しも同じ。続けている間は、のばす
    const f = e.target.closest('button, a, input, select, textarea, label, [tabindex]'), t = performance.now(); if (!(f && S.root.contains(f)) && t - max(kw, sora) < 1200){ sora = t; e.preventDefault(); return; }
    if (yubi || [...S.root.querySelectorAll('button:disabled')].some((b) => { const r = b.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; })) e.preventDefault();
  }, true);   // 押せないボタンを押しても、焦点を外へ落とさない
  S.root.addEventListener('click', (e) => { const h = e.isTrusted && (e.detail ? yubi : hayai()); yubi = false; if (h){ e.preventDefault(); e.stopPropagation(); } }, true);
}
// 画面を切りかえた時：見本の上のはしが、上の帯にかくれていたら、見える所まで戻す
const toTop = (S) => { const y = S.root.getBoundingClientRect().top - cover(S); if (y < 0){ window.scrollBy({ top:y, behavior:'instant' }); S.irekae(); } };
// 見えていない時だけ、見える所まで送る
const toSee = (S, e, pad = 16) => { const r = e.getBoundingClientRect(), a = cover(S) + pad, b = innerHeight - pad; const d = r.top < a ? r.top - a : r.bottom > b ? min(r.bottom - b, r.top - a) : 0; if (d){ window.scrollBy({ top:d, behavior:'instant' }); S.irekae(); } };
/* 押したボタン b は見えているのに、結果 e だけが画面の外にある時：続けて押すのが止まってから（ms）、なめらかに見える所まで送る。
   b は画面の外へ出さない。待つ間に、その人がページを動かしたら、何もしない */
const sotto = (S, e, b, ms = 600, ue = 0) => { clearTimeout(S._so); const y0 = scrollY; S._so = setTimeout(() => {
  if (!e.isConnected || abs(scrollY - y0) > 4) return; const r = e.getBoundingClientRect(), q = b.getBoundingClientRect(), a = cover(S) + ue, u = innerHeight - 16; if (!r.height) return;
  const d = r.top < a ? min(0, max(r.top - a, q.bottom - u)) : r.bottom > u ? max(0, min(r.bottom - u, r.top - a, q.top - a - 8)) : 0; if (abs(d) > 2){ S.irekae(); window.scrollBy({ top:d, behavior:S.still ? 'instant' : 'smooth' }); }
}, ms); };
// ページの中の、先の所 e へ。着いた時に、焦点の移る先 f も画面に入るようにする
const iku = (S, e, f, ue = 0) => { const a = cover(S) + ue, r = f.getBoundingClientRect(); window.scrollBy({ top:max(e.getBoundingClientRect().top - a, min(r.bottom - innerHeight + 24, r.top - a - 16)), behavior:S.still ? 'auto' : 'smooth' }); };
// 上の中身の行がふえたりへったりしても、e を、画面の同じ高さ y に置いておく。ブラウザの自動の位置合わせは、その間だけ止める
const onaji = (e, y) => { const h = document.documentElement; h.style.overflowAnchor = 'none'; const d = e.getBoundingClientRect().top - y; if (abs(d) > .5) window.scrollBy({ top:d, behavior:'instant' }); requestAnimationFrame(() => requestAnimationFrame(() => { h.style.overflowAnchor = ''; })); };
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
  const { $, $$, data:D } = S, root = S.root, u = ids(S); D.v = D.v || 'list'; D.f = D.f || [-1, -1, -1]; D.cart = D.cart || []; D.del = D.del || []; D.jun = D.jun || 0; D.n = D.n || 1; if (D.s === undefined) D.s = -1; mamoru(S);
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
  const zaiko = () => lis.forEach((li, i) => { const k = KU[i], a = k.zai.map((n, s) => nokori(i, s)), o = li.querySelector('output'); li.classList.toggle('kire', !k.zai[0] && !k.zai[1]); o.textContent = !k.zai[0] && !k.zai[1] ? '売り切れ' : a[0] <= 0 && a[1] <= 0 ? '全部、かごの中' : a[0] <= 0 ? `${SZ[1]}だけ` : a[1] <= 0 ? `${SZ[0]}だけ` : min(...a) <= 2 ? '残りわずか' : ''; });
  const narabe = (f) => { flip(S, () => lis.filter((l) => !l.hidden), f, .42); };
  function erabu(g, v, p){ const y = p && p.getBoundingClientRect().top; narabe(() => { D.f[g] = v; shibori(); if (p) onaji(p, y); }); S.say($('.nan').textContent); }

  /* ---- 箱：厚さをそのまま幅にした、メール便の入れ物。sen = 30mmの線 ---- */
  function hako(mato){
    const L = D.cart.flatMap((c) => Array.from({ length:c.n }, () => KU[c.i])), { mm, yen } = sum(), all = max(MAIL, mm + (mato ? mato.mm : 0)), w = (n) => (n / all * 100).toFixed(2) + '%', iro = (k) => `background:linear-gradient(${k.c[2]} 0 9px, ${k.c[0]} 9px 60%, ${k.c[1]} 60% calc(60% + 7px), ${k.c[0]} 0)`;
    const nari = mm > MAIL ? `30mmを${mm - MAIL}mmこえたので、宅配便です。${yen >= MUR ? '5,500円以上なので、送料は0円。' : '送料は650円。'}` : yen >= MUR ? `メール便です。5,500円以上なので、送料は0円。` : !mm ? '30mmまでは、メール便（250円）で送れます。' : `メール便（250円）です。あと${MAIL - mm}mm。${MAIL - mm >= 12 ? '厚手でも、もう1足入ります。' : MAIL - mm >= 9 ? '中くらいまでなら、もう1足入ります。' : MAIL - mm >= 6 ? 'うす手なら、もう1足入ります。' : 'これで、いっぱいです。'}`;
    return `<div class="hako"><p class="hk"><b>箱の中</b>${mato ? `<small>点線は、${D.cart.some((c) => c.i === D.i) ? 'もう' : 'この'}1足（${mato.mm}mm）</small>` : ''}<span><b>${mm}</b>mm</span></p><div class="ire${mm > MAIL ? ' koe' : ''}" style="--me:${w(3)}" aria-hidden="true">${L.map((k) => `<i style="width:${w(k.mm)};${iro(k)}"></i>`).join('')}${mato ? `<i class="mato" style="width:${w(mato.mm)}"></i>` : ''}${all > MAIL ? `<s style="left:${w(MAIL)}"><em>30mm</em></s>` : ''}</div><p class="ht">${nari}</p></div>`;
  }
  const sashi = (n = 1) => { const L = [...root.querySelectorAll('.v:not([hidden]) .ire i:not(.mato)')].slice(-n); S.tween(.34, (k) => L.forEach((e) => { e.style.transform = k < 1 ? `translateY(${(-(1 - k) * 105).toFixed(1)}%)` : ''; })); };

  /* ---- 商品 ---- */
  function itemV(msg){
    const k = KU[D.i], none = !k.zai[0] && !k.zai[1], z = [0, 1].map((s) => nokori(D.i, s)), zen = !none && z[0] <= 0 && z[1] <= 0, lim = D.s < 0 ? 9 : z[D.s]; D.n = clamp(D.n, 1, max(1, lim));
    V.item.innerHTML = `<button type="button" class="modo">くつしたの一覧に戻る</button><div class="futa"><div class="ee" data-pic="くつした" style="--pic:${k.ji}">${kutsuE(k)}</div>
<form novalidate><h5 tabindex="-1">${k.n}</h5><p class="ne">${comma(k.yen)}円<small>税込み</small></p><p class="tx">${k.txt}</p>
<dl><div><dt>丈</dt><dd>${TAKE[k.take]}</dd></div><div><dt>厚さ</dt><dd>${k.mm}mm（${ATSU[k.a]}）</dd></div><div><dt>素材</dt><dd>${k.mat}ほか</dd></div></dl>
<fieldset class="sz" aria-describedby="${u}-e"><legend>サイズ</legend><div>${SZ.map((x, s) => `<label class="${z[s] <= 0 ? 'no' : ''}"><input type="radio" name="${u}-s" value="${s}"${D.s === s ? ' checked' : ''}${z[s] <= 0 ? ' disabled' : ''}><b>${x}cm</b><small>${!k.zai[s] ? '売り切れ' : z[s] <= 0 ? '全部、かごの中' : z[s] <= 3 ? `残り${z[s]}足` : '在庫あり'}</small></label>`).join('')}</div><p class="err" id="${u}-e" hidden></p></fieldset>
${none || zen ? '' : `<div class="kazu"><span id="${u}-k">足数</span><div role="group" aria-labelledby="${u}-k"><button type="button" class="he" aria-label="1足へらす" aria-disabled="${D.n <= 1}">−</button><b aria-live="polite">${D.n}</b><button type="button" class="fu" aria-label="1足ふやす" aria-disabled="${D.n >= lim}">＋</button></div><small>${D.s >= 0 && D.n >= lim ? '在庫は、ここまでです' : ''}</small></div>`}
${none ? `<div class="nai"><p>売り切れです。次に入るのは、5月のおわりの予定です。</p><button type="button" class="niru">${ATSU[k.a]}のくつしたを見る</button></div>` : zen ? `<div class="nai"><p>${msg ? `<b>${msg}</b>これで、全部かごに入りました。` : 'この商品は、全部かごに入っています。'}</p><button type="button" class="miru">かごを見る</button></div>` : `<button type="submit" class="go">${comma(k.yen * D.n)}円　かごに入れる</button>`}
${msg && !zen ? `<p class="ok"><b>${msg}</b><button type="button" class="miru">かごを見る</button></p>` : ''}${hako(none || zen ? null : k)}</form></div>`;
  }
  function ireru(){
    const k = KU[D.i]; let s = D.s;
    if (s < 0 && S.has('done')){ const er = V.item.querySelector('.err'), z = [0, 1].filter((x) => nokori(D.i, x) > 0); er.textContent = `サイズを選んでください。${z.length === 1 ? `いま選べるのは、${SZ[z[0]]}cmです。` : '足の長さで選びます。'}`; er.hidden = false; S.irekae(); const x = V.item.querySelector('.sz input:not(:disabled)'); if (x) x.focus({ preventScroll:true }); toSee(S, V.item.querySelector('.sz'), 76); S.say(er.textContent); return false; }
    if (s < 0) s = nokori(D.i, 0) > 0 ? 0 : 1; const n = min(D.n, nokori(D.i, s)); if (n < 1) return false;
    const c = D.cart.find((x) => x.i === D.i && x.s === s); if (c) c.n += n; else D.cart.push({ i:D.i, s, n });
    D.s = nokori(D.i, s) > 0 ? s : -1; D.n = 1; const g = inCart(D.i, 0) + inCart(D.i, 1), t = `${n}足、かごに入れました。${g > n ? `この商品は、合わせて${g}足です。` : ''}`; itemV(t); S.irekae(); kagoN(true); zaiko(); sashi(n); const { mm } = sum(); S.say(`${k.n} ${t}箱の中は${mm}mm。`); const b = V.item.querySelector('.miru'); b.focus({ preventScroll:true }); toSee(S, V.item.querySelector('.hako')); return true;
  }

  /* ---- かご ---- */
  const kagoN = (pop) => { const { n } = sum(), o = $('.kago output'); o.textContent = n; $('.kago').classList.toggle('aru', n > 0); if (pop) S.tween(.3, (k) => { o.style.transform = k < 1 ? `translateY(${(-(1 - k) * 100).toFixed(1)}%)` : ''; }); };
  const modoseru = () => D.del.filter((d) => nokori(d.c.i, d.c.s) > 0);   // かごから出した物。新しい順。在庫が残っている物だけ戻せる
  function cartV(){
    const { mm, yen, n, bin, sou, hi } = sum(), del = modoseru(), modoshi = del.length ? `<p class="mds"><span>${KU[del[0].c.i].n}を出しました。${del.length > 1 ? `ほかにも${del.length - 1}つ、戻せます。` : ''}</span><button type="button" class="undo">元に戻す</button></p>` : '';
    V.cart.innerHTML = `<button type="button" class="modo">くつしたの一覧に戻る</button><h5 tabindex="-1">かご<b>${n}足</b></h5>${modoshi}` + (!n ? `<div class="kara"><p>かごは、からです。</p><p>厚さ30mmまでは、メール便の250円で送れます。うす手なら5足まで入ります。</p><button type="button" class="usu">うす手のくつしたを見る</button></div>`
      : `<div class="futa"><ul>${D.cart.map((c, j) => { const k = KU[c.i], full = nokori(c.i, c.s) <= 0; return `<li data-j="${j}"><span class="ee" data-pic="くつした" style="--pic:${k.ji}">${kutsuE(k)}</span><div class="na2"><b>${k.n}</b><small>${SZ[c.s]}cm・${k.mm}mm</small></div><div class="kz" role="group" aria-label="${k.n}の足数"><button type="button" class="he" aria-label="1足へらす" aria-disabled="${c.n <= 1}">−</button><b>${c.n}</b><button type="button" class="fu" aria-label="1足ふやす" aria-disabled="${full}">＋</button></div><p class="sy">${comma(k.yen * c.n)}円</p><p class="ue">${full ? '在庫は、ここまでです' : ''}</p><button type="button" class="dasu" aria-label="${k.n}をかごから出す">かごから出す</button></li>`; }).join('')}</ul>
<div class="kei">${hako()}<dl><div><dt>くつした ${n}足</dt><dd>${comma(yen)}円</dd></div><div><dt>送料（${['メール便', '宅配便'][bin]}）</dt><dd>${comma(sou)}円</dd></div><div class="go-kei"><dt>合計</dt><dd>${comma(yen + sou)}円</dd></div></dl>${sou ? `<p class="ato">あと${comma(MUR - yen)}円で、送料が0円になります。</p>` : ''}<p class="hi"><b>${hi}</b>に${bin ? '、手わたしで' : '、ポストへ'}届きます。</p><p class="saki">届け先と支払い方法は、前回と同じです。<br>みほん市あおば町1-2-3／登録ずみのカード</p><button type="button" class="go">${comma(yen + sou)}円で注文する</button></div></div>`);
  }
  function doneV(){ const o = D.order; V.done.innerHTML = `<div class="sumi"><h5 tabindex="-1">注文を受けました</h5><p class="ban">注文番号　0413-07</p><p class="hi2"><b>${o.hi}</b>に${o.bin ? '、手わたしで' : '、ポストへ'}届きます。</p><ul>${o.cart.map((c) => `<li><span class="ee" data-pic="くつした" style="--pic:${KU[c.i].ji}">${kutsuE(KU[c.i])}</span><b>${KU[c.i].n}</b><small>${SZ[c.s]}cm・${c.n}足</small></li>`).join('')}</ul><p class="go-kei2"><span>合計（送料${comma(o.sou)}円を入れて）</span><b>${comma(o.yen + o.sou)}円</b></p><button type="button" class="modo2">くつしたの一覧に戻る</button></div>`; }

  /* ---- 画面の切りかえ ---- */
  const kaesu = () => { if (D.moto){ [D.cart, D.del] = D.moto; D.moto = null; kagoN(); } };   // 見本のかごから、その人のかごへ戻す
  function view(v, user){
    D.v = v; S.irekae(); if (v === 'list') kaesu(); ({ list(){ shibori(); zaiko(); }, item(){ itemV(); }, cart(){ cartV(); }, done(){ doneV(); } })[v](); Object.entries(V).forEach(([k, e]) => { e.hidden = k !== v; });
    if (!user) return; if (v === 'list' && D.i !== undefined && !lis[D.i].hidden){ const b = lis[D.i].querySelector('button'); b.focus({ preventScroll:true }); toSee(S, b, 76); return; }
    toTop(S); const h = V[v].querySelector('h5'); h.focus({ preventScroll:true });
  }
  S.on(root, 'click', (e) => {
    const b = e.target.closest('button'); if (!b || !root.contains(b)) return; const li = b.closest('li'), is = (c) => b.classList.contains(c);
    if (b.getAttribute('aria-disabled') === 'true') return S.say(is('fu') ? '在庫は、ここまでです。' : '1足より少なくできません。');   // 上限・下限：押しても何もしない。焦点は、そのボタンに残す
    if (is('kago')) return view('cart', true);
    if (is('hazu')){ narabe(() => { D.f = [-1, -1, -1]; shibori(); }); $('.v-list h5').focus({ preventScroll:true }); toSee(S, $('.v-list h5'), 76); return; }
    if (li && li.dataset.i){ D.i = +li.dataset.i; D.s = -1; D.n = 1; return view('item', true); }
    if (is('modo') || is('modo2')) return view('list', true);
    if (is('miru')) return view('cart', true);
    if (is('usu') || is('niru')){ D.f = [-1, is('usu') ? 0 : KU[D.i].a, -1]; D.i = undefined; return view('list', true); }
    if (D.v === 'item' && (is('he') || is('fu'))){ D.n += is('fu') ? 1 : -1; itemV(); V.item.querySelector('.kazu ' + (is('fu') ? '.fu' : '.he')).focus({ preventScroll:true }); return; }
    if (D.v === 'cart' && li && li.dataset.j){ const j = +li.dataset.j, c = D.cart[j]; if (is('dasu')){ D.del.unshift({ c:{ ...c }, j }); D.cart.splice(j, 1); S.irekae(); cartV(); kagoN(true); V.cart.querySelector('.undo').focus({ preventScroll:true }); toSee(S, V.cart.querySelector('.mds'), 80); S.say(`${KU[c.i].n}を出しました。`); return; }
      c.n += is('fu') ? 1 : -1; cartV(); kagoN(true); if (is('fu')) sashi(1); V.cart.querySelectorAll('ul li')[j].querySelector(is('fu') ? '.fu' : '.he').focus({ preventScroll:true }); S.say(V.cart.querySelector('.ht').textContent); return; }
    if (is('undo')){ const d = modoseru()[0], c = d.c, n = min(c.n, nokori(c.i, c.s)), x = D.cart.find((y) => y.i === c.i && y.s === c.s); if (x) x.n += n; else D.cart.splice(d.j, 0, { ...c, n }); D.del.splice(D.del.indexOf(d), 1); S.irekae(); cartV(); kagoN(true); { const m = modoseru().length; V.cart.querySelector(m ? '.undo' : 'h5').focus({ preventScroll:true }); if (!m) toSee(S, V.cart.querySelector('h5'), 76); } S.say(`${KU[c.i].n}を、${n}足戻しました。`); return; }
    if (is('go') && D.v === 'cart'){ D.order = { cart:D.cart, ...sum() }; D.cart = []; D.del = []; kagoN(); return view('done', true); }
  });
  S.on(root, 'submit', (e) => { e.preventDefault(); if (D.v === 'item') ireru(); });
  S.on(root, 'change', (e) => { const x = e.target; if (x.closest('.jo')) erabu($$('.jo fieldset').indexOf(x.closest('fieldset')), +x.value, x.closest('label')); else if (x.closest('.jun')) narabe(() => { D.jun = +x.value; shibori(); }); else if (x.closest('.sz')){ D.s = +x.value; itemV(); V.item.querySelector('.sz input:checked').focus({ preventScroll:true }); } });
  S.onStep(() => { shibori(); if (D.v === 'item'){ const er = V.item.querySelector('.err'); if (er) er.hidden = true; } });

  /* ---- 段階のボタンから呼ぶ ---- */
  // 見本のために別のかごを見せる間は、その人のかごを D.moto に預かる（返すのは kaesu）
  const kariru = (c) => { if (!D.moto) D.moto = [D.cart, D.del]; D.cart = c; D.del = []; kagoN(); };
  let modo = 0, f0 = null, dan = S.step; const yameru = () => { const m = modo; clearTimeout(modo); modo = 0; return m; }; S.offs.push(yameru); S.on(root, 'pointerdown', yameru); S.on(root, 'keydown', yameru);
  // 段階が替わった時：かごの中と、しぼりこみは、その人の物のまま残す
  S.onStep((n) => { if (yameru()){ D.f = f0; shibori(); } if (n !== dan && D.moto){ kaesu(); if (D.v !== 'done') view(D.v); } dan = n; });
  S.shibo = (mata) => { if (!yameru()) f0 = [...D.f]; D.f = [-1, -1, -1]; view('list'); erabu(1, 2); if (mata) modo = setTimeout(() => { modo = 0; if (D.v === 'list') narabe(() => { D.f = f0; shibori(); }); }, 1000); };
  S.hazusu = () => { if (D.v !== 'list') view('list'); erabu(1, -1); };
  S.ire = () => { kaesu(); if (!D.cart.length) D.cart.push({ i:9, s:0, n:1 }); D.i = [0, 4, 10].find((i) => nokori(i, 1) > 0) || 0; D.s = 1; D.n = 1; view('item'); ireru(); };
  S.miss = () => { kaesu(); D.i = 3; D.s = -1; D.n = 1; view('item'); ireru(); };
  S.no = () => { D.f = [2, -1, -1]; D.i = undefined; view('list'); };
  S.kara = () => { kariru([]); view('cart'); };
  S.kake = () => { kariru([{ i:9, s:1, n:1 }, { i:7, s:0, n:2 }]); view('cart'); };
  zaiko(); kagoN(); view(D.v);
}

const KU1 = [
  ['画面の文字', '店の名「[[みぎ ひだり]]」と「[[くつした専門店]]」、「かご 0」。題「くつした 12足」は、しぼると「厚手 3足」に替わる。絵の下は、名前と値段、丈と厚さの2行'],
  ['商品（名前・丈・厚さ・値段・在庫22–24cm／25–27cm）', KU.map((k) => `[[${k.n}・${TAKE[k.take]}・${k.mm}mm・${comma(k.yen)}円・${k.zai.join('／')}]]`)],
  ['しぼりこみ', '丈、厚さ（うす手は6mmまで、中くらいは9mmまで）、在庫のあるサイズ。先頭は「すべて」。どのボタンにも、押したら何足になるかを書く'],
  ['商品の画面', '名前、値段、説明1文（例「[[${KU[0].txt}]]」。どれも、その柄に合わせて書く）、丈・厚さ・素材（例「[[${KU[0].mat}ほか]]」）、サイズ2つ（在庫の数つき）、足数、「1,320円　かごに入れる」'],
  ['送料', '厚さの合計が30mmまではメール便250円で3日後。こえると宅配便650円で翌日。5,500円以上は0円。きょうは[[2027年4月13日（火）]]'],
  ['箱の中', '横長の箱の図。1足ごとに、厚さと同じ幅の札を左からつめ、30mmでいっぱい。下に「メール便（250円）です。あと15mm。厚手でも、もう1足入ります。」'],
  ['いちばん下', '送料の決まり、「[[交換は、はく前なら、届いてから14日まで]]」、架空の店であること'],
  ['スマホ', '壁は2列、しぼりこみは3段。ほかは縦1列。店の名とかごの数は、上に付いてくる'],
];
const KU2 = [['書体', 'Zen Kaku Gothic Antique。数字は幅をそろえる'], ['題と、大きい商品名', '38px、太さ400（スマホ28px）'], ['店の名', '25px、太さ700（スマホ20px）'], ['壁の名前と値段', '16px、太さ700（スマホ15px）'], ['そのほか', '本文14px、丈と厚さ12.5px、合計の金額28px']];
const KU3 = [['墨', '#1b1a18。文字・線・主なボタン・選んだ条件'], ['補足の字', '#66625b'], ['線', '#8f8b83、うすい線は #d6d3cc'], ['赤', '#c4311d。かごの数、箱の30mmの線。字の時は #b32a17 で、「残りわずか」と「あと2,860円で、送料が0円になります。」'], ['地の色', `[[${KU.map((k) => `${k.n} ${k.ji}`).join('、')}]]`]];
const KU4 = [['形', '足首がまっすぐ立ち、右へ足先がのびる。2足を右上へずらして重ね、後ろは暗くする。右下に、ぼかさない影'], ['編み方', 'はき口に細い縦線。かかととつま先は別の色。柄は、かかとで曲がって足先へ続く'], ['柄', '[[細いしま、無地、小さな窓、左右の色がえ、縦のうね、水玉、ひし形、雪の模様、太いしま、市松、上下の2色、粒]]'], ['絵の場所', '縦横1：1.08。くるぶしは低く、ひざ下は高く']];
const KU5 = [['しぼる・並べかえる', '残った商品が、前の場所から新しい場所へ0.42秒で移る。終わりはゆっくり'], ['かごに入れる', '箱の上から、その1足の札が0.34秒で下りる。かごの数字も、上から下りて替わる']];
const KU6 = [
  ['0足になる条件', 'ななめのしまで、押せない'], ['売り切れ', '絵をうすくして「売り切れ」。少ない時は「残りわずか」「22–24だけ」'],
  ['サイズが、まだ', '欄のすぐ下に、赤い地に白い文字で「サイズを選んでください。足の長さで選びます。」'], ['在庫の数まで来た', '＋を aria-disabled で止め（焦点は残す）、「在庫は、ここまでです」。全部かごに入れた時は、買うボタンの代わりに「この商品は、全部かごに入っています。」'],
  ['かごから出した', '「朝のしまを出しました。」と「元に戻す」。続けて出した物も、戻せる'], ['かごが空', '「かごは、からです。」と、うす手を見るボタン'], ['注文したあと', '注文番号、届く日、買った物、合計。かごは空に戻す'],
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
      ask:KUN + '上から、店の名と「かご」の数、題と並び順、しぼりこみ3組を横1列、その下に絵の壁です。壁は4列で、絵どうしのすき間は0。商品を押すと、同じ場所が、左に大きな絵、右にサイズと足数の画面に替わります。かごは、左に商品、右に箱の図・合計・届く日。「一覧に戻る」で、見ていた商品の所へ戻します。まず灰色の線と14pxの文字だけで作り、しぼりこみ・在庫・送料の計算は動かします。',
      mine:'くつした＝いちばん見せたい商品。厚さ30mm＝送料や値段が変わる境目（重さ、箱の大きさ、人数）。商品は「名前・分け方2つ・値段・在庫」を1行ずつ書き出す。',
      uses:[['html-css/grid', 'repeat()', '商品の壁を、同じ幅の4列（スマホは2列）にしました。', '.kabe'], ['ui-components/display', 'チップ（フィルター）', '3組の条件と、押したら何足になるかの数です。', '.jo']] },
    { id:'type', now:'題は大きく細く、名前と値段は小さく太く。', facts:KU2,
      ask:'声の小さな店に見える文字にします。題は大きく、でも細くして、壁より目立たせません。絵の下では、[[名前と値段]]だけを太くし、同じ行の左と右に置きます。[[丈と厚さ]]は、その下に小さく1行。かごの画面では、合計の金額をいちばん大きくしてください。',
      mine:'太い字＝買う時に見くらべる物。2つまでにする。',
      uses:[['color-typography/typo', 'ウェイト（太さ）', '大きい題は細く、小さい名前と値段は太くしました。', '.t']] },
    { id:'color', now:'色は商品の地だけ。部品は墨と白にした。', facts:KU3,
      ask:'色は[[くつした]]だけが持つ画面にします。文字・線・ボタンは墨と白だけ。商品ごとに地の色を1つずつ変え、明るいくつしたは濃い地、暗いくつしたは明るい地にのせます。となりどうしは、色も明るさも離してください。もう1つの色は赤で、[[見落としてほしくない所]]だけに使います。',
      mine:'地の色＝商品の色をよく見せる背景。部品に色を付けないほど、商品が目立つ。',
      uses:[['color-typography/theory', 'HSL（色相・彩度・明度）', '商品と地の色を、明度で離して選びました。', '.kabe']] },
    { id:'art', now:'箱だった所に、12組のくつしたの絵が入った。', facts:KU4,
      ask:'写真の代わりに、くつしたの絵を SVG で描きます。12組とも、同じ向き・同じ光・同じ縮め方にそろえ、違うのは[[丈と柄と色]]だけにしてください。形は1つの線で作り、柄はその中だけに見せます。絵の場所の縦横も、全部同じにします。大きな商品の画面と、かごの小さな絵にも、同じ絵を使います。',
      mine:'同じ向き・同じ光＝写真を使う時も同じ。ばらばらに撮った写真は、背景を切り抜いて地の色を付ける。',
      uses:[['web-design/css', 'aspect-ratio（縦横比）', '12枚の絵の場所を、同じ縦横にそろえました。', '.kabe']] },
    { id:'move', now:'しぼると、残ったくつしたが、すべって席をつめる。', facts:KU5, at:'.kabe', show:(S) => S.shibo(true),
      ask:'何が残って、どこへ移ったかが分かる動きにします。しぼりこみを押すと、合わない商品はすぐ消え、残った物が、いまの場所から新しい場所へすべって席をつめます。並べかえも同じです。動いている途中で別の条件を押したら、その場所から次へ向かわせてください。かごに入れた時は、箱の図の上から、その1足の札が下りて収まります。',
      mine:'席をつめる＝残った物を、目で追える。商品以外でも、名簿や記事の一覧で同じ頼み方ができる。',
      tries:[['もう一度しぼる', (S) => S.shibo()], ['条件をはずす', (S) => S.hazusu()], ['かごに入れる', (S) => S.ire(), '.v-item .hako']],
      uses:[['motion-math/ui', '並べ替えをなめらかにする（FLIP）', '前と後の場所の差を、0.42秒でうめています。', '.kabe'], ['motion-design/layout', '36個のボタンに質問すると、並びかわって答えになる', '条件に合う物だけが集まって、答えになる考え方を借りました。', '.kabe']] },
    { id:'done', now:'売り切れ、選べない条件、選び忘れ、空のかごを足した。', facts:KU6, open:(S) => S.miss(),
      ask:'まちがえる前に気づき、まちがえてもすぐ直せる店にします。押すと0足になる条件は、先に押せなくします。[[サイズ]]を選ばずに買うボタンを押したら、欄のすぐ下に、何をすればよいかを書き、欄へ移します。かごから出した物は「元に戻す」で戻せます。かごが空の時は、次に見る物へのボタンを置きます。',
      mine:'0足になる条件を押せなくする＝「見つかりません」の画面を、作らずにすむ。',
      changes:[['選べない条件', '.jo .no', '0足になる条件は、押せない', (S) => S.no()], ['選び忘れ', '.v-item .sz', 'すぐ下に、何をすればよいか', (S) => S.miss()], ['在庫の上限', '.v-cart li', '在庫の数で、＋が止まる', (S) => S.kake()], ['空のかご', '.kara', '次に見る物へのボタン', (S) => S.kara()]],
      tries:[['選ばずに押してみる', (S) => S.miss()]],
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
・押した後：結果の文、直す欄、焦点の移った先が、画面の外や上の帯の裏に出る時は、見える所まで送る。
・続けて押した時：画面やボタンが入れかわってから0.35秒の間に来た押しは、受けつけない（次の画面のボタンを、まちがえて押させない）。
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
  codeLabel:'コード（いちばん小さい形。見本の絵や画面は入っていません）',
  code:`<!-- このまま .html として保存すると動く。しぼると、残った物が席をつめる所だけの、いちばん小さい形 -->
<style>
  body{ margin:0; font:14px/1.6 sans-serif; color:#1b1a18; }
  .jo button{ min-height:44px; padding:0 16px; border:1px solid #8f8b83; background:#fff; font:inherit; }
  .jo button[aria-pressed=true]{ background:#1b1a18; color:#fff; }
  #kabe{ display:grid; grid-template-columns:repeat(4, 1fr); margin:16px 0 0; padding:0; list-style:none; }
  @media (max-width:599px){ #kabe{ grid-template-columns:repeat(2, 1fr); } }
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
  // 2 並びを替える（続けて押した時のために、前の動きは止める）
  ko.forEach((e) => { e.getAnimations().forEach((m) => m.cancel()); e.hidden = a !== 'すべて' && e.dataset.a !== a; });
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
const TANA0 = [2027, 6, 1], TOI = [   // よく聞かれること, 答え
  ['いまの在庫表は、使えますか。', '表計算ソフトの表を、そのまま読みこめます。品名と数の列を選ぶだけです。'],
  ['倉庫に電波がありません。', 'つながらない所でも数えられます。電波がもどった時に、まとめて送ります。'],
  ['アルバイトにも、まかせられますか。', '数を打つだけの人と、注文を送れる人を、分けられます。'],
  ['やめたくなったら。', '設定の「やめる」を押すと、その月で終わります。記録は表にして持ち出せます。']];
const tanaSvg = (k) => { const W = 290, p = W / k.cap; return `<svg viewBox="0 0 ${W} 62" aria-hidden="true">${Array.from({ length:k.cap }, (_, i) => `<g transform="translate(${(i * p + (p - k.w) / 2).toFixed(1)} 0)"><path class="ana" d="${k.d}"/><g class="m"><path class="ka" d="${k.d}"/>${k.naka}</g></g>`).join('')}</svg>`; };
const tanaHTML = `
<header class="na" data-box><h3 class="logo">かぞえどき</h3><nav aria-label="ページの中"><button type="button" data-to=".ryo">料金</button><button type="button" class="mo" data-to=".moshi">30日ためす</button></nav></header>
<section class="ue" data-box aria-label="ためしに数える">
  <h5 class="dai"><span>棚を数えると、</span><span>注文書ができている。</span></h5>
  <p class="lead">かぞえどきは、お店の棚おろしの道具です。いまある数を打つだけで、足りない分を計算し、注文書にします。スマホ1台、1人で終わります。</p>
  <div class="tana"><p class="yobi">まず、この棚を数えてみてください。ぬけている所が、注文する数です。</p><div class="dan">${SHINA.map((k, i) => `<div class="hin" role="group" aria-label="${k.n}" data-i="${i}"><p class="hn"><b>${k.n}</b><span>${k.cap}${k.u}置く棚</span></p><div class="e" data-pic="${k.n.split(' ')[0]}">${tanaSvg(k)}</div>
    <div class="ka2"><button type="button" class="he" aria-label="${k.n}を1つへらす">−</button><p><output class="ima"></output><span>${k.u}ある</span></p><button type="button" class="fu" aria-label="${k.n}を1つふやす">＋</button><p class="tari"><output></output></p></div></div>`).join('')}</div></div>
  <div class="den"><div class="kami"><h6>注文書</h6><p class="hizu">2027年${nichi(...TANA0)}</p><ul>${SHINA.map((k) => `<li><span>${k.n}</span><output class="q"></output><output class="y"></output></li>`).join('')}</ul><p class="go"><span>合計</span><output></output></p></div><button type="button" class="okuru">この注文書を送る</button><p class="ato" tabindex="-1"><output></output></p></div>
  <div class="obi" aria-hidden="true" hidden><p><output class="o1"></output><output class="o2"></output></p></div>
</section>
<section class="toi" data-box aria-label="よく聞かれること"><h5>使う前に、よく聞かれること</h5><dl>
${TOI.map(([q, k]) => `<div><dt>${q}</dt><dd>${k}</dd></div>`).join('')}</dl></section>
<section class="ryo" data-box aria-label="料金"><h5>料金は、お店の数で決まります</h5>
  <div class="kime"><div class="mise"><span id="ID-m">お店の数</span><div role="group" aria-labelledby="ID-m"><button type="button" class="he" aria-label="1店へらす">−</button><p><output class="ms"></output>店</p><button type="button" class="fu" aria-label="1店ふやす">＋</button></div></div>
    <fieldset class="harai"><legend>支払い</legend><div><label><input type="radio" name="ID-h" value="0" checked><span>月ごと</span></label><label><input type="radio" name="ID-h" value="1"><span>年ごと（10か月分の値段）</span></label></div></fieldset></div>
  <p class="kae"><output></output></p>
  <div class="hyo" role="radiogroup" aria-label="プラン">${RYO.map((r, i) => `<label data-i="${i}"><input type="radio" name="ID-p" value="${i}"><span class="maru" aria-hidden="true"></span><b>${r.n}</b><span class="de">${r.t.split(/(?<=。)/).map((t) => `<i>${t}</i>`).join('')}</span><span class="ta">${r.y ? `1店 月${comma(r.y)}円` : 'ずっと0円'}</span><span class="kei"><output></output></span><output class="hu"></output></label>`).join('')}</div></section>
<section class="moshi" data-box aria-label="申し込み"><div class="mae"><h5>はじめの30日は、無料です</h5><p class="ma"><output></output></p><dl><div><dt>きょう</dt><dd>${nichi(...TANA0)}から使えます</dd></div><div><dt>${nichi(...TANA0, 29)}</dt><dd>無料はこの日まで。前の週にメールで知らせます</dd></div><div><dt>${nichi(...TANA0, 30)}</dt><dd><output class="hajime"></output></dd></div></dl></div>
  <form novalidate><p class="f"><label for="ID-n">お店の名前</label><input id="ID-n" type="text" autocomplete="organization" aria-describedby="ID-en"></p><p class="err" id="ID-en" hidden></p><p class="f"><label for="ID-e">メール</label><input id="ID-e" type="email" autocomplete="email" inputmode="email" aria-describedby="ID-ee"></p><p class="err" id="ID-ee" hidden></p><button type="submit">30日ためす</button><p class="ki">カードの番号は、まだ要りません。</p></form>
  <div class="sumi" tabindex="-1" hidden></div></section>
<footer>かぞえどきは、架空の道具です。</footer>`;

function tana(S){
  font('M+PLUS+1:wght@400;700;900');
  const { $, $$, data:D } = S, root = S.root; ids(S); mamoru(S); D.now = D.now || SHINA.map((k) => k.now); D.ms = D.ms || 1; D.h = D.h || 0; if (D.p === undefined) D.p = 1; D.f = D.f || ['', ''];
  const hin = $$('.hin'), li = $$('.den li'), tari = (i) => SHINA[i].cap - D.now[i], gokei = () => SHINA.reduce((a, k, i) => a + tari(i) * k.yen, 0), kin = (n) => comma(n) + '円';
  const bar = (o, n) => { if (o.textContent !== n) o.textContent = n; };
  const tome = (b, on) => b.setAttribute('aria-disabled', String(on));   // 上限・下限の−と＋：disabled にすると焦点が消えるので、aria-disabled で止め、焦点はそのボタンに残す
  function paint(){
    SHINA.forEach((k, i) => { const h = hin[i], t = tari(i); bar(h.querySelector('.ima'), String(D.now[i])); h.querySelector('.tari output').innerHTML = t ? `<b>${t}</b>${k.u} 注文` : '注文なし'; h.classList.toggle('mita', !t); h.querySelectorAll('.m').forEach((m, j) => m.classList.toggle('off', j >= D.now[i])); tome(h.querySelector('.he'), D.now[i] <= 0); tome(h.querySelector('.fu'), D.now[i] >= k.cap);
      bar(li[i].querySelector('.q'), t ? t + k.u : '—'); bar(li[i].querySelector('.y'), t ? kin(t * k.yen) : ''); li[i].classList.toggle('nashi', !t); });
    bar($('.den .go output'), kin(gokei())); const none = !gokei(); $('.okuru').disabled = none && S.has('done'); $('.kami').classList.toggle('okutta', !!D.sent);
    $('.okuru').hidden = !!D.sent; bar($('.ato output'), D.sent ? D.sent : none ? '棚がいっぱいなので、注文はありません。' : '見本なので、どこにも届きません。'); $('.ato').classList.toggle('dekita', !!D.sent);
  }
  /* スマホでは、棚を押す間、注文書の合計が窓の外になる。見えない間だけ、下に帯を出す */
  const obi = $('.obi'); let mieru = true; const obiW = () => { obi.hidden = !S.nar || mieru || D.o === undefined; if (obi.hidden) return; const k = SHINA[D.o], t = tari(D.o); bar(obi.querySelector('.o1'), t ? `${k.n.split(' ')[0]} ${t}${k.u}を注文` : `${k.n.split(' ')[0]}は注文なし`); bar(obi.querySelector('.o2'), '合計 ' + kin(gokei())); };
  S.seen('.den .go', (v) => { mieru = v; obiW(); });
  /* 穴のふちが、棚から注文書の行へ動く（足した時は、注文書から棚へ戻る） */
  let ima = null;
  function tobu(i, slot, back){
    if (ima) ima(); const a = hin[i].querySelectorAll('.ana')[slot].getBoundingClientRect(), b = (obi.hidden ? li[i].querySelector('.q') : obi.querySelector('.o1')).getBoundingClientRect(), r = root.getBoundingClientRect(), k = SHINA[i];
    const g = document.createElement('div'); g.className = 'tobu'; g.setAttribute('aria-hidden', 'true'); g.innerHTML = `<svg viewBox="-2 -1 ${k.w + 2} 63" width="${a.width + 4}" height="${a.height + 4}"><path d="${k.d}"/></svg>`; root.append(g);
    const p = [a.left - r.left, a.top - r.top, 1], q = [b.right - r.left - 14 - a.width * .35, b.top + b.height / 2 - r.top - a.height * .35, .7], saki = obi.hidden ? li[i] : obi.firstElementChild; const [s, t] = back ? [q, p] : [p, q];
    const hikaru = (v) => { saki.style.boxShadow = v < 1 ? `inset 0 0 0 99px rgba(255,129,36,${(.6 * (1 - v)).toFixed(2)})` : ''; };   // 着いた行が、1回だけ、だいだいに光る
    let off2 = back ? S.tween(.5, hikaru) : null; const off = S.tween(.6, (v) => { const m = s.map((x, j) => lerp(x, t[j], v)); g.style.transform = `translate(${m[0].toFixed(1)}px,${(m[1] - sin(v * PI) * 26).toFixed(1)}px) scale(${m[2].toFixed(3)})`; if (v >= 1){ g.remove(); if (!back) off2 = S.tween(.5, hikaru); } });
    ima = () => { off(); if (off2) off2(); g.remove(); ima = null; }; if (!S.has('move') || S.still) g.remove();
  }
  function kazoe(i, d){
    const n = clamp(D.now[i] + d, 0, SHINA[i].cap); if (n === D.now[i]) return; if (!D.t0){ D.t0 = Date.now(); D.kz = {}; } D.kz[i] = 1; D.sent = ''; const slot = d < 0 ? n : D.now[i]; D.now[i] = n; D.o = i; paint(); obiW(); tobu(i, slot, d > 0);
    S.say(`${SHINA[i].n}は${n}${SHINA[i].u}。注文は${tari(i)}${SHINA[i].u}。合計${kin(gokei())}。`);
  }

  /* ---- 料金 ---- */
  const oku = (r, k = D) => r.y * k.ms * (k.h ? 10 : 1), dekiru = (r) => D.ms >= r.from && D.ms <= r.to, uni = (k = D) => k.h ? '年' : '月';
  function ryokin(){
    if (D.moP !== undefined && dekiru(RYO[D.moP])){ D.p = D.moP; D.moP = undefined; D.kae = `${D.ms}店なので、「${RYO[D.p].n}」に戻しました。`; } else if (!dekiru(RYO[D.p])){ D.moP = D.p; D.p = 1; }
    if (D.moP !== undefined){ const r = RYO[D.moP]; D.kae = `${D.ms}店なので、「${r.n}」（${r.to < D.ms ? '1店だけ' : r.from + '店から'}）は選べません。「みせ」に替えました。`; } bar($('.kae output'), D.kae || '');
    $('.ms').textContent = D.ms; tome($('.mise .he'), D.ms <= 1); tome($('.mise .fu'), D.ms >= 20); $$('.harai input').forEach((x, i) => { x.checked = i === D.h; });
    $$('.hyo label').forEach((l, i) => { const r = RYO[i], ok = dekiru(r), x = l.querySelector('input'); x.checked = D.p === i; x.disabled = !ok; l.classList.toggle('no', !ok); l.querySelector('.kei output').innerHTML = ok ? (r.y ? `${uni()}<b>${comma(oku(r))}</b>円` : '<b>0</b>円') : r.to < D.ms ? '1店だけの時に' : `${r.from}店から`; l.querySelector('.hu').textContent = ok && i === 2 ? `「みせ」より${uni()}${comma(oku(RYO[1]) - oku(r))}円安い` : ''; });
    mae();
  }
  // 申し込みの左の欄。申し込んだ後は、上の料金を替えても、申し込んだ時のままにする
  function mae(){
    const k = D.fin ? D.fin[2] : D, r = RYO[k.p]; $('.ma output').innerHTML = `<b>${r.n}</b>プラン・${k.ms}店`; $('.hajime').innerHTML = r.y ? `ここから${uni(k)}${comma(oku(r, k))}円。つづけない時は、何もしなくて終わります` : 'その先も、ずっと0円です';
  }

  /* ---- 申し込み ---- */
  const inp = $$('.moshi input'), er = $$('.moshi .err');
  const bad = (i, t) => { er[i].textContent = t; er[i].hidden = !t; inp[i].setAttribute('aria-invalid', String(!!t)); };
  const miru = [() => inp[0].value.trim() ? '' : 'お店の名前を入れてください。注文書のいちばん上に入ります。', () => { const v = half(inp[1].value).trim(); return !v ? 'メールを入れてください。始めるためのボタンを送ります。' : mailOk(v) ? '' : v.includes('@') ? '「@」の後ろを確かめてください。例：namae@example.com' : '「@」がありません。例：namae@example.com'; }];
  function okuri(){
    if (S.has('done')){ const e = miru.map((f) => f()); e.forEach((t, i) => bad(i, t)); const j = e.findIndex(Boolean); if (j >= 0){ S.irekae(); inp[j].focus({ preventScroll:true }); toSee(S, inp[j].closest('.f'), 76); S.say(e[j]); return false; } }
    D.fin = [inp[0].value.trim() || 'お店', half(inp[1].value).trim() || 'namae@example.com', { p:D.p, ms:D.ms, h:D.h }]; S.irekae(); fin(); $('.moshi .sumi').focus({ preventScroll:true }); toSee(S, $('.moshi .sumi'), 76); return true;
  }
  function fin(){ const s = $('.moshi .sumi'), on = !!D.fin; s.hidden = !on; $('.moshi form').hidden = on; if (on) s.innerHTML = `<h6>${esc(D.fin[0])}の棚を、用意しました</h6><p><b>${esc(D.fin[1])}</b> に、始めるためのボタンを送りました。</p><ol><li>メールのボタンを押す</li><li>棚の写真を1枚とる</li><li>写真の順に、数を打つ</li></ol><button type="button" class="nao">入れた内容を直す</button>`; mae(); }

  S.on(root, 'click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const is = (c) => b.classList.contains(c), h = b.closest('.hin'), d = is('fu') ? 1 : -1;
    if (b.dataset.to){ iku(S, $(b.dataset.to), b.dataset.to === '.ryo' ? $('.mise') : D.fin ? $('.moshi .sumi') : inp[0].closest('.f'), b.dataset.to === '.ryo' ? 0 : 62); if (b.dataset.to === '.moshi') (D.fin ? $('.moshi .sumi') : inp[0]).focus({ preventScroll:true }); else $('.mise [aria-disabled=false]').focus({ preventScroll:true }); return; }
    if (b.getAttribute('aria-disabled') === 'true') return S.say(h ? (d > 0 ? '棚は、いっぱいです。' : 'もう、0です。') : d > 0 ? '20店までです。' : '1店からです。');
    if (h && (is('he') || is('fu'))) return kazoe(+h.dataset.i, d);
    if (b.closest('.mise')){ D.ms = clamp(D.ms + d, 1, 20); D.kae = ''; ryokin(); sotto(S, $$('.hyo label')[D.p], b, 900, 62); S.say(`${D.ms}店。${D.kae || RYO[D.p].n + 'プラン。'}`); return; }
    if (is('okuru')) return send();
    // 直すのは、名前とメールだけ（欄に残っている）。店の数・プラン・支払いは、申し込んだ後に替えた、いまの値のまま
    if (is('nao')){ D.fin = null; S.irekae(); fin(); inp[0].focus({ preventScroll:true }); toSee(S, $('.moshi form'), 76); }
  });
  function send(){
    if (!gokei()) return; const s = D.t0 && SHINA.every((_, i) => D.kz[i]) ? max(1, round((Date.now() - D.t0) / 1000)) : 0; D.t0 = 0;   // 速さは、4品とも数えた時だけ出す
    D.sent = s >= 8 && s < 600 ? `できました。数え始めてから${s}秒です。品物が50なら、この速さで約${max(1, round(s / 4 * 50 / 60))}分。` : 'できました。本物では、仕入れ先のメールに届きます。'; S.irekae(); paint(); $('.ato').focus({ preventScroll:true }); S.say(D.sent); S.tween(.3, (k) => { $('.kami').style.transform = k < 1 ? `translateY(${(-10 * sin(k * PI)).toFixed(1)}px)` : ''; });
  }
  S.on('.harai input', 'change', (e) => { D.h = +e.target.value; ryokin(); sotto(S, $$('.hyo label')[D.p], e.target.closest('label'), 600, 62); }); S.on('.hyo input', 'change', (e) => { D.p = +e.target.value; D.kae = ''; D.moP = undefined; ryokin(); });
  inp.forEach((x, i) => { x.value = D.f[i]; S.on(x, 'input', () => { D.f[i] = x.value; if (!er[i].hidden) bad(i, miru[i]()); }); }); S.on('.moshi form', 'submit', (e) => { e.preventDefault(); okuri(); });
  let dan = S.step; S.onStep((n) => { er.forEach((_, i) => bad(i, '')); if (n !== dan && D.moto){ D.now = D.moto; D.moto = null; } dan = n; paint(); });   // 「注文なし」の見本を見た後は、その人の数へ戻す
  const zero = () => { D.sent = ''; D.t0 = 0; D.o = undefined; obiW(); D.fin = null; inp.forEach((x, i) => { x.value = D.f[i] = ''; bad(i, ''); }); fin(); paint(); };
  let modo = 0; const yameru = () => { const m = modo; clearTimeout(modo); modo = 0; return m; }; S.offs.push(yameru); S.on(root, 'pointerdown', yameru); S.on(root, 'keydown', yameru);
  S.onStep(() => { if (yameru()){ D.now[0]++; D.t0 = 0; paint(); } });   // 見本の動きの途中で段階が替わったら、はじめの数へ戻す
  S.nuku = (kaesu) => { if (yameru()) D.now[0]++; const kara = D.now[0] < 1; if (kara) D.now[0] = 1; kazoe(0, -1); if (kaesu && !kara) modo = setTimeout(() => { modo = 0; kazoe(0, 1); D.t0 = 0; }, 1000); };
  S.modosu = () => { if (tari(2) < 1) D.now[2] = SHINA[2].cap - 1; kazoe(2, 1); };
  S.ippai = () => { D.moto = D.moto || [...D.now]; D.now = SHINA.map((k) => k.cap); D.sent = ''; paint(); };
  S.kara = () => { zero(); okuri(); };   // 棚の数は残し、申し込みの欄だけを空にする
  S.san = () => { D.ms = 3; D.p = 2; D.kae = ''; D.moP = undefined; ryokin(); };
  S.kawaru = () => { D.ms = 2; D.p = 0; D.kae = ''; D.moP = undefined; ryokin(); };
  paint(); ryokin(); fin();
}

const TA1 = [
  ['題と説明', '「[[棚を数えると、注文書ができている。]]」「[[かぞえどきは、お店の棚おろしの道具です。]]いまある数を打つだけで、足りない分を計算し、注文書にします。[[スマホ1台、1人で終わります。]]」'],
  ['棚の品物', SHINA.map((k) => `[[${k.n}：${k.cap}${k.u}置く棚に、いま${k.now}${k.u}。1${k.u} ${comma(k.yen)}円]]`)],
  ['計算', '注文＝置く数−いまある数。値段をかけて、合計も出す。はじめの合計は7,300円'],
  ['注文書', '日付[[2027年6月1日（火）]]、品名・数・金額の行、合計、ボタン「この注文書を送る」'],
  ['聞かれること', TOI.map(([q, k]) => `[[${q}${k}]]`)],
  ['料金（お店の数は1〜20）', [...RYO.map((r) => `[[${r.n}：${r.y ? `1店 月${comma(r.y)}円` : 'ずっと0円'}。${r.to < 2 ? '1店だけ。' : r.from > 1 ? r.from + '店から。' : ''}${r.t}]]`), '年ごとに払うと、10か月分の値段']],
  ['申し込み', '左に、選んだプランと店の数、6月30日（水）まで無料、7月1日（木）からの金額。右に、お店の名前・メール・ボタン「30日ためす」と「カードの番号は、まだ要りません。」'],
  ['スマホ', '縦1列。棚を押す間、注文書が見えない時は、画面の下に「牛乳 5本を注文　合計 7,540円」の黒い帯を付ける'],
];
const TA2 = [['書体', 'M PLUS 1。太さは900と700と400だけ'], ['題', '88px、行の高さ1.1、字間−0.05em（スマホは幅の12.5%）'], ['節の題', '36px（スマホ26px）'], ['数', 'いまある数30px、注文の数22px、合計30px、お店の数36px'], ['そのほか', '説明17px、本文15px、細かい字13px']];
const TA3 = [['だいだい', '#ff8124。いちばん上の面、選んだプラン、申し込むボタン'], ['黒', '#17130e。文字・線・送るボタン・いちばん下の面'], ['白', '注文書、入力の欄、間の節'], ['うすい線と補足の字', '#c9c3ba と #6b645b']];
const TA4 = [['品物', '[[牛乳のびん、重ねた紙コップ、豆の袋、砂糖の箱]]。太さ2pxの黒い線、中は白、帯だけ黒'], ['空いた所', '同じ形の、点線のふちだけ'], ['棚の板', '太さ7pxの黒い線1本。場所は、置く数だけ同じ間かくに分ける']];
const TA5 = [['品物', '0.28秒で、上へ22pxぬけて消える'], ['穴のふち', '太さ4.5pxの点線、中は白の写しを1つ作り、0.6秒で、山なりに注文書の行へ動く。大きさは0.7倍になる'], ['着いた行', 'だいだいに1回だけ光り、0.5秒で元へ戻る'], ['足した時', '注文書の行から棚へ、同じ道を戻る'], ['数と合計', '押した時に、すぐ替わる']];
const TA6 = [
  ['棚がいっぱい', '注文の行は「—」、合計0円。送るボタンは点線のふちにして押せない。「棚がいっぱいなので、注文はありません。」'], ['送った後', '注文書を黒に反転し、「数え始めてから38秒です。品物が50なら、この速さで約8分。」のように、その人の時間で書く（4品とも数え、8秒以上の時だけ）'],
  ['数の上限と下限', '−と＋は aria-disabled で止め、焦点はそのボタンに残す'],
  ['選べないプラン', 'ななめのしまにして「3店から」「1店だけの時に」。選んでいた物が合わなくなったら「2店なので、「ひとり」（1店だけ）は選べません。「みせ」に替えました。」と書く'], ['まちがい', '「お店の名前を入れてください。注文書のいちばん上に入ります。」「「@」がありません。例：namae@example.com」。欄に太い赤 #ff6a52 の枠'],
  ['申し込んだ後', '「喫茶みほんの棚を、用意しました」と、次にする3つ。「入れた内容を直す」で、名前とメールだけ直せる。店の数とプランは、いまの物'],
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
    { id:'move', now:'品物がぬけると、空いたふちが、注文書の行へ飛んでいく。', facts:TA5, at:'.hin:first-child, .den li:first-child', show:(S) => S.nuku(true),
      ask:'空いた所1つが、注文1つになることを、動きで見せます。−を押すと、右はしの品物が上へぬけて、点線のふちが残ります。同時に、そのふちの写しが、棚から注文書のその行へ、山なりに飛び、着いた行が1回だけ光ります。＋を押した時は、注文書から棚へ戻ります。数と合計は、動きを待たずに、押したその時に替えてください。続けて押したら、前の写しはすぐ消します。',
      mine:'飛ぶ物＝「どこが、どこにつながるか」を1回で伝える印。2つの場所の、因果がある時だけ使う。',
      tries:[['もう1つぬく', (S) => S.nuku()], ['1つ足す', (S) => S.modosu(), '.hin:nth-child(3), .den li:nth-child(3)']],
      uses:[['motion-design/hero', '大根の農園：抜いた穴が、申しこみの窓口になる', 'ぬけた穴に次の役目を持たせる考え方を、注文の数に使いました。', '.dan'], ['motion/press', 'カートに飛んでいく', 'どの棚の分が、注文書のどの行に入ったかを見せます。', '.den']] },
    { id:'done', now:'注文なし、選べないプラン、書きまちがい、送った後を足した。', facts:TA6, open:(S) => S.kara(),
      ask:'最後まで迷わず申し込めるようにします。棚がいっぱいの時は、注文書を送れなくして、理由を書きます。送った後は、その人が何秒で数えたかを見せます。店の数に合わないプランは、押せなくして「3店から」と書き、選んでいた時は、何に替えたかを知らせてください。申し込みで足りない欄があれば、欄のすぐ下に直し方を書き、そこへ移します。申し込んだ後は、欄を、次にする3つの事に替えます。',
      mine:'その人の秒数＝作った側の「速い」より、信じてもらえる数。',
      changes:[['注文なし', '.den', '送れない理由を書く', (S) => S.ippai()], ['合わないプラン', '.kae', '何に替えたかを、すぐ上に書く', (S) => S.kawaru()], ['安くなる額', '.hyo label:last-child', '3店から、いくら安いか', (S) => S.san()], ['まちがい', '.moshi form', '欄のすぐ下に、直し方', (S) => S.kara()]],
      tries:[['空のまま申し込む', (S) => S.kara(), '.moshi form']],
      uses:[['ux-writing/errors', 'エラーの3要素', '何が足りず、入れると何に使うかまで書きました。', '.moshi form'], ['payments/pricing', '無料トライアルの設計', 'いつまで無料で、いつからいくらかを、日付で書きました。', '.mae']] },
  ],
  fixes:[
    ['まん中に大きな題とボタン2つ、その下に絵文字つきのカード3つ、という、よくある形になった。', '題は左にそろえ、カードは使わないでください。題のすぐ下の左に[[数を増減できる棚]]、右に[[注文書]]を置き、押すと右の数が変わるようにします。良い所を3つ書く代わりに、動かして分かってもらいます。'],
    ['棚と注文書が、別々の飾りに見える。押しても、つながりが分からない。', '棚の空いた所の数と、注文書のその行の数を、同じ計算から出してください。−を押したら、空いた所の点線のふちを太く写し、0.6秒で注文書のその行まで動かして、着いた行を1回だけ光らせます。動く先は、画面の上の場所をその場ではかって決めます。'],
  ],
  recipe:[['題', '88px・太さ900・字間−0.05em。スマホは幅の12.5%'], ['色', 'だいだい #ff8124、黒 #17130e、白'], ['線', '大きな区切り3px、棚の板7px、細い線1px'], ['穴のふち', '太さ4.5px。0.6秒で動き、0.7倍になる'], ['料金', '店の数×1店の月額。年ごとは10倍']],
  reduce:'品物はすぐ消え、ふちは飛びません。数・合計・料金は、同じように替わります。',
  prompt:`${TAN}HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：大きな題を左にそろえて2行。その下の左に、数を増減できる棚を2列2段、右に注文書を1枚。続けて、聞かれること、料金3つ、申し込みを、線だけで区切って縦につなげる。選んだプランと金額は、申し込みの欄にも入れる。
・動き：−を押すと、品物が上へぬけ、空いた所の点線のふちが、注文書のその行へ飛び、行が1回光る。＋はその逆。
・終わり方：申し込むと、欄が、次にする3つの事に替わる。
・押した後：結果の文、直す欄、焦点の移った先が、画面の外や上の帯の裏に出る時は、見える所まで送る。
・続けて押した時：画面やボタンが入れかわってから0.35秒の間に来た押しは、受けつけない（次の画面のボタンを、まちがえて押させない）。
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
  codeLabel:'コード（いちばん小さい形。見本の絵や画面は入っていません）',
  code:`<!-- このまま .html として保存すると動く。棚の空きが、注文書へ飛ぶ所だけの、いちばん小さい形 -->
<style>
  body{ margin:0; padding:24px; background:#ff8124; color:#17130e; font:700 15px/1.6 sans-serif; }
  #tana{ display:flex; gap:4px; width:280px; border-bottom:7px solid; }
  #tana i{ flex:1; height:56px; border:2px dashed; box-sizing:border-box; }
  #tana i.aru{ border-style:solid; background:#fff; }
  button{ width:44px; height:44px; margin:12px 8px 0 0; border:2px solid; background:#fff; font:900 20px sans-serif; }
  button[aria-disabled=true]{ background:none; color:#17130e73; border-color:#17130e73; cursor:not-allowed; }
  #kami{ width:240px; margin-top:20px; padding:12px 16px; background:#fff; border:3px solid; }
  #tobu{ position:fixed; left:0; top:0; border:4px dashed; background:#fff; box-sizing:border-box; transform-origin:0 0; pointer-events:none; }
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
  he.setAttribute('aria-disabled', aru === 0); fu.setAttribute('aria-disabled', aru === OKU);
}
// 空いた所のふちを写して、注文書の数の所まで動かす。gyaku = 注文書から棚へ戻る
function tobasu(n, gyaku){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = tana.children[n].getBoundingClientRect(), b = q.getBoundingClientRect();
  tobu.hidden = false; tobu.style.width = a.width + 'px'; tobu.style.height = a.height + 'px';
  const hikaru = () => q.animate([{ background:'#ff8124' }, { background:'#fff' }], 500);   // 着いた数を、1回だけ光らせる
  const koma = [{ transform:'translate(' + a.left + 'px,' + a.top + 'px)' },
    { transform:'translate(' + (a.left + b.left) / 2 + 'px,' + ((a.top + b.top) / 2 - 26) + 'px) scale(.85)' },
    { transform:'translate(' + b.left + 'px,' + b.top + 'px) scale(.7)' }];
  tobu.getAnimations().forEach((m) => m.cancel());
  tobu.animate(gyaku ? koma.reverse() : koma, { duration:600, easing:'ease-out' }).onfinish = () => { tobu.hidden = true; if (!gyaku) hikaru(); };
}
// 0といっぱいの時は、押しても何もしない。disabled にすると焦点が消え、反対のボタンへ移すと、Enter を続けた時に数が逆へ動く。だから aria-disabled で止め、焦点はそのボタンに残す
he.onclick = () => { if (aru === 0) return; aru--; kaku(); tobasu(aru); };
fu.onclick = () => { if (aru === OKU) return; aru++; kaku(); tobasu(aru - 1, true); };
kaku();
</script>`,
});

/* ---------- 川なみ交通（採用のページ） ---------- 1台のバスの1日を、3人の帯と景色で同時に見せる。時刻を動かすと、バス・いまの行・3人の仕事が、同じ計算でそろって進む */
const HI0 = [2027, 10, 12], T0 = 240, T1 = 1080, HAJI = 440;   // 帯は4時〜18時。はじめは7時20分
const fun = (h, m = 0) => h * 60 + m, toki = (t) => `${floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, tokiJ = (t) => `${floor(t / 60)}時${t % 60 ? t % 60 + '分' : ''}`, nagasa = (n) => `${floor(n / 60)}時間${n % 60 ? n % 60 + '分' : ''}`;
const HITO = [   // y = 予定 [始まり, 名前, くわしく, 休み = 1]。最後の行は、帰る時刻
  { s:'運行管理', n:'遠野あき', nen:2, mae:'ホテルの予約係', y:[[fun(4, 50), '出勤', '雨と工事を調べる'], [fun(5, 20), '点呼', '白石さんの顔色を見る'], [fun(5, 52), '始発を送り出す', '無線で14台を追う'], [fun(8, 30), '休み', '日なたでおにぎり', 1], [fun(9), '来週の勤務表', '41人の希望を組む'], [fun(11), '昼休み', '火曜はカレー', 1], [fun(12), 'う回路の下見', '工事の道を回る'], [fun(13, 45), '終わりの点呼', '道の様子を聞く'], [fun(14), '引きつぎ', '夜の人へ'], [fun(14, 10), '帰る', '']],
    q:['雪の日は、電話が鳴りやみません。', '自分で引いた線のとおりに、町でバスがすれちがいます。'], dog:['無線機', '三角定規', '色えんぴつ', '市内の地図'], fuku:'ふだんの服', ken:['無線の部屋で、14台を追う', '便の線を1本引く'] },
  { s:'運転士', n:'白石みなと', nen:4, mae:'パン屋', y:[[fun(5, 10), '出勤', '着がえる'], [fun(5, 20), '点呼', '息の検査'], [fun(5, 30), 'バスの点検', '24か所をさわる'], [fun(5, 52), '朝の便', '高校生で満席'], [fun(8, 40), '駅で休む', '足をのばす', 1], [fun(9, 20), '昼の便', 'すわってから動かす'], [fun(11, 5), '昼休み', '車庫の食堂', 1], [fun(12, 5), '昼の便', '駅まで1往復'], [fun(13, 20), '給油と洗車', '音を大沢さんへ'], [fun(13, 45), '終わりの点呼', '気づいた事を書く'], [fun(14), '帰る', '']],
    q:['同じ道を1日に10回。10回目も、1回目と同じに止まります。', '小学生が、おりる時に名前で呼んでくれます。'], dog:['手ぶくろ', '懐中時計', '水とう', 'のどあめ'], fuku:'ふだんの服と、平らなくつ', ken:['運転席にすわる', '駅まで、前の席に乗る'] },
  { s:'整備士', n:'大沢ゆう', nen:9, mae:'自転車屋', y:[[fun(8, 30), '出勤', '直す所を読む'], [fun(8, 40), '3か月の点検', '下から見る'], [fun(12), '昼休み', '冬はもちを焼く', 1], [fun(13), 'タイヤの交換', '後ろの4本'], [fun(13, 20), 'ブレーキの音を聞く', '小石が1つ'], [fun(14, 10), '部品の注文', '来月の分'], [fun(15), '休み', '外の風に当たる', 1], [fun(15, 15), '車検の用意', '書類を2台分'], [fun(17, 10), '記録を書く', 'さわった所'], [fun(17, 30), '帰る', '']],
    q:['夏の車庫は暑く、水を1日に3リットル飲みます。', '音だけで、悪い所が当たった時。'], dog:['点検ハンマー', '頭のライト', '布', 'チョーク'], fuku:'よごれてもよい服と、平らなくつ', ken:['バスを下から見る', 'ナットを1つしめる'] }];
const NAGARE = (h) => [[fun(10), '車庫の入口に集まる'], [fun(10, 10), h.ken[0]], [fun(10, 40), h.ken[1]], [fun(11, 10), `${h.n.slice(0, 2)}に、何でも聞く`]], HANASHI = ['きつい所', '続ける理由'];
const jitsu = (h) => h.y.reduce((a, r, i) => a + (i < h.y.length - 1 && !r[3] ? h.y[i + 1][0] - r[0] : 0), 0);   // 実働 ＝ 休みをのぞいた時間
const JOKEN = [['はじめの月給', ['23.8万円', '26.4万円', '25.2万円']], ['この日の実働', HITO.map((h) => nagasa(jitsu(h)))], ['休み', ['年118日', '年115日', '年118日']], ['夜の番', ['月4回', '月5回', 'なし']], ['入る時に要る物', ['普通免許', '普通免許を取って3年', '特になし']], ['入ってから取る物', ['運行管理者', '大型二種', '3級整備士']]];
const KENGAKU = [[11, 4], [15, 0], [18, 2]];   // 今日から何日後, 残り何人
/* バスのいる所：車庫 0 〜 駅 1。片道35分ほどで、朝5本・昼3本・昼すぎ2本 */
const BIN = [[fun(5, 52), fun(8, 40), 5, 0], [fun(9, 20), fun(11, 5), 3, 1], [fun(12, 5), fun(13, 20), 2, 0]];
function bus1(t){ for (const [a, b, n, s] of BIN) if (t >= a && t < b){ const u = (t - a) / (b - a) * n, i = floor(u), f = clamp((u - i) * 1.12 - .06, 0, 1), k = f * f * (3 - 2 * f), go = (i + s) % 2 === 0; return { x:go ? k : 1 - k, go, run:f > 0 && f < 1 }; } return { x:t >= fun(8, 40) && t < fun(9, 20) ? 1 : 0, go:t < fun(8, 40) || t >= fun(11, 5), run:false }; }

/* ---- 絵。線は濃い緑2px、面は白とうすい緑だけ。黄色は、明かりにだけ使う ---- */
const KAMI = ['<path class="k" d="M34 62C28 30 44 14 62 14S96 30 90 62L86 84H78V56C64 56 52 50 46 40C46 50 44 56 42 58V84H36Z"/>', '<path class="k" d="M38 50V62L43 66V50H81V66L86 62V50Z"/>', '<path class="k" d="M38 46V64L43 68V48H81V68L86 64V46Z"/>'];
const FUKU = ['<path class="w" d="M16 150C18 118 34 106 50 102L62 114L74 102C90 106 106 118 108 150Z"/><path class="m" d="M16 150C18 118 34 106 46 103L54 150Z"/><path class="m" d="M108 150C106 118 90 106 78 103L70 150Z"/>', '<path class="k" d="M16 150C18 118 34 106 50 102L62 116L74 102C90 106 106 118 108 150Z"/><path class="w" d="M50 102L62 116L74 102L78 106L62 134L46 106Z"/><path class="m" d="M59 116H65L68 142L62 148L56 142Z"/>', '<path class="w" d="M16 150C18 118 34 106 50 102L62 112L74 102C90 106 106 118 108 150Z"/><path class="m" d="M38 150V106L46 103V124H78V103L86 106V150Z"/><circle class="w" cx="46" cy="126" r="3"/><circle class="w" cx="78" cy="126" r="3"/>'];
const BOSHI = ['<path class="l" d="M36 60C34 22 90 22 88 60"/><rect class="k" x="32" y="56" width="10" height="17" rx="4"/><rect class="k" x="82" y="56" width="10" height="17" rx="4"/><path class="l" d="M37 73C38 86 46 89 54 88"/><circle class="k" cx="55" cy="88" r="3"/>', '<path class="k" d="M34 42C32 24 44 16 62 16S92 24 90 42Z"/><path class="w" d="M36 42H88V48H36Z"/><path class="k" d="M40 48H84C82 56 42 56 40 48Z"/><circle class="w" cx="62" cy="31" r="5"/>', '<path class="w" d="M36 48C34 26 46 16 62 16S90 26 88 48Z"/><path class="l" d="M54 17V40M70 17V40"/><path class="m" d="M30 48H94V54H30Z"/><path class="l" d="M46 66H57M67 66H78M57 65H67"/><circle class="n" cx="51" cy="67" r="7"/><circle class="n" cx="73" cy="67" r="7"/>'];
const kao = (i) => `<svg viewBox="0 0 124 150" aria-hidden="true">${i === 0 ? '<path class="k" d="M34 60C28 30 44 12 62 12S96 30 90 60L92 94H32Z"/>' : ''}<path class="w" d="M52 84H72V104L62 114L52 104Z"/><path class="w" d="M41 48C41 82 48 94 62 94S83 82 83 48C80 34 44 34 41 48Z"/>${KAMI[i]}<circle class="k" cx="53" cy="67" r="2.4"/><circle class="k" cx="71" cy="67" r="2.4"/><path class="l" d="M54 80Q62 86 70 80M62 68L60 75H63"/>${FUKU[i]}${BOSHI[i]}</svg>`;
const DOG = {
  無線機:'<path class="l" d="M25 18V4"/><rect class="w" x="19" y="17" width="27" height="43" rx="4"/><rect class="m" x="24" y="22" width="17" height="10"/><path class="l" d="M25 39H40M25 44H40M25 49H40"/><circle class="k" cx="38" cy="12" r="3"/>',
  三角定規:'<path class="w" d="M7 55H58L7 9Z"/><path class="m" d="M17 46H36L17 29Z"/><path class="l" d="M14 55V51M22 55V51M30 55V51M38 55V51M46 55V51"/>',
  色えんぴつ:'<g transform="rotate(14 32 34)"><path class="w" d="M10 24L16 10L22 24V58H10Z"/><path class="k" d="M13.5 16L16 10L18.5 16Z"/><path class="m" d="M26 24L32 10L38 24V58H26Z"/><path class="k" d="M29.5 16L32 10L34.500 16Z"/><path class="w" d="M42 24L48 10L54 24V58H42Z"/><path class="m" d="M45.5 16L48 10L50.5 16Z"/></g>',
  市内の地図:'<path class="w" d="M5 16L23 9V49L5 56ZM41 16L59 9V49L41 56Z"/><path class="m" d="M23 9L41 16V56L23 49Z"/><path class="l" d="M10 44L18 30L31 36L38 24L53 28" stroke-dasharray="4 3"/><circle class="k" cx="53" cy="28" r="3.500"/>',
  手ぶくろ:'<path class="w" d="M19 50V37L10 27C7 22 13 18 17 22L22 28V12C22 7 29 7 29 12V24V9C29 4 36 4 36 9V24V11C36 6 43 6 43 11V26V17C43 12 50 12 50 17V38L47 50Z"/><path class="l" d="M29 12V26M36 9V26M43 13V27"/><rect class="m" x="17" y="49" width="32" height="10"/>',
  懐中時計:'<circle class="l" cx="32" cy="10" r="5"/><path class="k" d="M28 14H36V20H28Z"/><circle class="w" cx="32" cy="39" r="20"/><circle class="m" cx="32" cy="39" r="3"/><path class="l" d="M32 39V26M32 39L41 44M32 22V24M32 54V56M15 39H17M47 39H49"/>',
  水とう:'<path class="l" d="M22 16C8 24 8 48 20 56"/><rect class="k" x="25" y="5" width="16" height="11" rx="2"/><rect class="w" x="21" y="16" width="24" height="43" rx="4"/><path class="m" d="M21 30H45V46H21Z"/>',
  のどあめ:'<path class="w" d="M20 34L5 22V46ZM44 34L59 22V46Z"/><ellipse class="m" cx="32" cy="34" rx="15" ry="12"/><path class="l" d="M26 24C22 30 22 38 26 44M36 23C32 30 32 38 36 45"/>',
  点検ハンマー:'<g transform="rotate(42 32 32)"><rect class="w" x="28.500" y="16" width="7" height="46" rx="3"/><path class="k" d="M18 6H42L47 11L42 18H18Z"/><path class="m" d="M28.500 46H35.500V62H28.500Z"/></g>',
  頭のライト:'<path class="w" d="M6 34C6 14 58 14 58 34V42C58 24 6 24 6 42Z"/><circle class="k" cx="32" cy="34" r="14"/><circle class="y" cx="32" cy="34" r="8.500"/><path class="l" d="M32 54V60M18 50L14 55M46 50L50 55"/>',
  布:'<path class="w" d="M8 22L40 12L56 26V50L22 58L8 46Z"/><path class="m" d="M8 22L22 34L56 26L40 12Z"/><path class="l" d="M22 34V58M30 40L48 36M30 47L48 43"/>',
  チョーク:'<g transform="rotate(-36 32 26)"><rect class="w" x="8" y="19" width="42" height="13" rx="2"/><path class="m" d="M8 19H24V32H8Z"/></g><path class="l" d="M10 56C16 50 20 60 26 54S38 58 44 52"/>',
};
const ki = (x, y, r) => `<path class="l" d="M${x} ${y}V186"/><circle class="ha" cx="${x}" cy="${y}" r="${r}"/>`, ie = (x, w, h, n) => `<path class="w" d="M${x} 186V${186 - h}L${x + w / 2} ${186 - h - w * .34}L${x + w} ${186 - h}V186Z"/>${Array.from({ length:n }, (_, i) => `<rect class="mado" x="${x + w * (i + .5) / n - 5}" y="${186 - h + 7}" width="10" height="11"/>`).join('')}`;
const nin = (x, c = 'k') => `<g transform="translate(${x} 186)"><path class="${c}" d="M-6 0V-13L-7 -15V-25Q0 -31 7 -25V-15L6 -13V0H1V-11H-1V0Z"/><circle class="w" cx="0" cy="-34" r="5.500"/><path class="k" d="M-6 -35Q0 -45 6 -35Z"/></g>`;
const KEI = `<svg viewBox="0 0 950 230" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <rect class="sora" width="950" height="230"/><path class="yama" d="M0 150Q110 84 250 128T520 112T740 126T950 92V230H0Z"/><path class="yama2" d="M0 172Q170 128 330 160T640 150T950 156V230H0Z"/>
  ${ki(336, 142, 17)}${ie(352, 48, 32, 2)}${ie(408, 40, 44, 1)}${ki(462, 148, 14)}${ie(662, 42, 36, 1)}${ki(722, 138, 18)}
  <path class="w" d="M24 186V112H212V186Z"/><path class="k" d="M24 112V90L71 112V90L118 112V90L165 112V90L212 112Z"/><path class="naka" d="M34 186V124H112V186ZM122 186V124H202V186Z"/>
  <g class="kosho"><path class="l3" d="M44 186V160M102 186V160M40 160H106"/><g transform="translate(73 159) scale(.62)"><path class="w" d="M-50 -46H46Q50 -46 50 -42V-6H-50Z"/><path class="m" d="M-50 -20H50V-14H-50Z"/><path class="ma" d="M-45 -40H-31V-26H-45ZM-28 -40H-14V-26H-28ZM-11 -40H3V-26H-11ZM8 -40H22V-26H8ZM29 -40H46V-26H29Z"/><circle class="k" cx="-28" cy="-5" r="8"/><circle class="k" cx="30" cy="-5" r="8"/></g></g><g class="seibi">${nin(73, 'm')}<path class="hel" d="M66 151Q73 140 80 151Z"/></g>
  <g class="shutter"><path class="w" d="M34 186V124H112V186Z"/><path class="l" d="M34 134H112M34 144H112M34 154H112M34 164H112M34 174H112"/></g>
  <path class="w" d="M222 186V96H306V186Z"/><path class="k" d="M216 90H312V98H216Z"/><path class="ma" d="M230 158H256V186H230ZM266 156H298V174H266Z"/><path class="l" d="M298 90V66M292 72H304"/>
  <rect class="ma" x="230" y="110" width="68" height="32"/>
  <path class="w" d="M778 186V122H938V186Z"/><path class="k" d="M768 122L800 104H916L948 122Z"/><path class="w" d="M834 122V92L858 74L882 92V122Z"/><path class="k" d="M828 96L858 70L888 96L884 99L858 77L832 99Z"/><circle class="w" cx="858" cy="101" r="13"/><path class="l hr"/><path class="l mi"/><rect class="k" x="806" y="128" width="104" height="22"/><text x="858" y="144" text-anchor="middle">川なみ駅</text><path class="ma" d="M790 158H822V186H790ZM842 158H874V186H842ZM894 158H926V186H894Z"/>
  <g class="machi">${nin(748)}${nin(730, 'm')}${nin(713)}</g><path class="l" d="M764 186V142"/><circle class="m" cx="764" cy="138" r="8"/>
  <rect class="yoru" width="950" height="230"/><rect class="akari" x="230" y="110" width="68" height="32"/><g class="kanri"><path class="k" d="M252 142V134Q264 124 276 134V142Z"/><circle class="w" cx="264" cy="123" r="6.500"/><path class="k" d="M257 122Q264 110 271 122Z"/><path class="l" d="M270 122V127L265 129"/></g><path class="l" d="M230 110H298V142H230Z"/><g class="hi">${[[352, 48, 32, 2], [408, 40, 44, 1], [662, 42, 36, 1]].map(([x, w, h, n]) => Array.from({ length:n }, (_, i) => `<rect class="y" x="${x + w * (i + .5) / n - 5}" y="${186 - h + 7}" width="10" height="11"/>`).join('')).join('')}<path class="y" d="M790 158H822V186H790ZM842 158H874V186H842ZM894 158H926V186H894Z"/></g>
  <path class="tsuchi" d="M0 186H480V230H0ZM640 186H950V230H640Z"/><rect class="mizu" x="480" y="196" width="160" height="34"/><path class="nami" d="M490 208q8 -5 16 0t16 0M548 216q8 -5 16 0t16 0M592 206q8 -5 16 0t16 0"/><path class="tsuchi" d="M470 186H650V197H470ZM476 186L488 214H480ZM644 186L632 214H640Z"/><path class="hashi" d="M480 186Q560 108 640 186M506 186V166M533 186V152M560 186V147M587 186V152M614 186V166"/>
  <g class="basu"><path class="beam" d="M50 -17L128 -34V-1H50Z"/><path class="w" d="M-50 -48H45Q50 -48 50 -43V-6H-50Z"/><path class="k" d="M-50 -20H50V-13H-50Z"/><path class="ma" d="M-45 -42H-31V-26H-45ZM-28 -42H-14V-26H-28ZM-11 -42H3V-26H-11ZM8 -42H23V-8H8ZM29 -42H47V-24H29Z"/><g class="kyaku"><circle class="k" cx="-38" cy="-30" r="4"/><circle class="k" cx="-21" cy="-30" r="4"/><circle class="k" cx="-4" cy="-30" r="4"/><circle class="k" cx="15" cy="-32" r="4"/></g><g class="unten"><circle class="w" cx="38" cy="-31" r="4.500"/><path class="k" d="M32 -33Q38 -41 45 -33ZM31 -24Q38 -30 45 -24Z"/></g><circle class="k" cx="-28" cy="-5" r="8"/><circle class="k" cx="30" cy="-5" r="8"/><circle class="w" cx="-28" cy="-5" r="3"/><circle class="w" cx="30" cy="-5" r="3"/><rect class="y" x="46" y="-19" width="5" height="6"/></g></svg>`;
const pc = (t) => ((t - T0) / (T1 - T0) * 100).toFixed(2);
const obi = (h) => h.y.slice(0, -1).map((r, i) => `<i class="${r[3] ? 'yasu' : ''}" style="left:${pc(r[0])}%;width:${(pc(h.y[i + 1][0]) - pc(r[0])).toFixed(2)}%"></i>`).join('');
const busHTML = `
<header class="na" data-box><h3 class="logo">川なみ交通</h3><p>採用</p><nav aria-label="ページの中"><button type="button" data-to=".jo">条件</button><button type="button" class="mo" data-to=".ken">見学する</button></nav></header>
<section class="ue" data-box aria-label="3人の1日"><div class="ta"><h5 class="dai"><span>1台のバスを、</span><span>3人で走らせる。</span></h5><p class="lead">川なみ交通は、市内を14台で走るバス会社です。運行管理・運転士・整備士を、1人ずつ募集します。2028年1月に入社できる人を待っています。</p></div>
  <div class="kei" data-pic="車庫から駅までの道と、走るバス">${KEI}</div>
  <div class="daiya"><div class="jiku"><button type="button" class="naga"></button><div class="me">${[4, 8, 12, 16].map((h) => `<span style="left:${pc(h * 60)}%">${h}時</span>`).join('')}<div class="hata"><output></output></div><input type="range" min="${T0}" max="${T1}" step="5" aria-label="時刻"></div></div>
    <fieldset><legend class="sr-only">くわしく見る仕事</legend>${HITO.map((h, i) => `<div class="gyo"><label><input type="radio" name="ID-g" value="${i}"><span class="ko">${kao(i)}</span><span class="na2"><b>${h.s}</b><span>${h.n}</span></span></label><p class="ima"><output></output></p><div class="ob" aria-hidden="true">${obi(h)}${i === 1 ? `<u class="ue2" style="left:${pc(fun(5, 20))}%"></u><u class="ue2" style="left:${pc(fun(13, 45))}%"></u><u class="shi" style="left:${pc(fun(13, 20))}%"></u>` : ''}</div></div>`).join('')}</fieldset>
    <div class="nuno" aria-hidden="true"><i></i></div></div>
  <p class="han"><span><i class="h1" aria-hidden="true"></i>仕事</span><span><i class="h2" aria-hidden="true"></i>休み</span><span><i class="h3" aria-hidden="true"></i>2人が会う時刻</span></p>
</section>
<section class="hito" data-box aria-label="この人の1日"><div class="hidari"><h5><output class="ht"></output></h5><ol class="ichi"></ol></div><div class="migi"><div class="kao" data-pic="この人の顔"></div><p class="pro"><output></output></p><dl></dl><p class="dt">いつも持っている物</p><ul class="dog"></ul></div></section>
<section class="jo" data-box aria-label="条件"><h5 tabindex="-1">3つの仕事の条件</h5><div class="hyo" role="table" aria-label="3つの仕事の条件"><div role="row" class="r0"><span role="columnheader" class="sr-only">項目</span>${HITO.map((h) => `<b role="columnheader">${h.s}</b>`).join('')}</div>${JOKEN.map(([k, v]) => `<div role="row"><span role="rowheader">${k}</span>${v.map((x) => `<span role="cell">${x}</span>`).join('')}</div>`).join('')}</div></section>
<section class="ken" data-box aria-label="見学の申し込み"><div class="nag"><h5>まず、見に来てください</h5><p>10時から11時半まで。履歴書は要りません。</p><ol></ol><div class="an"><span class="ko"></span><p><output></output></p></div></div>
  <form novalidate><fieldset class="sg"><legend>見たい仕事</legend><div>${HITO.map((h, i) => `<label><input type="radio" name="ID-s" value="${i}"><span>${h.s}</span></label>`).join('')}</div></fieldset>
    <fieldset class="hi"><legend>日</legend><div>${KENGAKU.map(([d, n], i) => `<label class="${n ? '' : 'no'}"><input type="radio" name="ID-d" value="${i}" ${n ? '' : 'data-full'} aria-describedby="ID-e0"><b>${nichi(...HI0, d)}</b><span>${n ? `あと${n}人` : '満員'}</span></label>`).join('')}</div></fieldset><p class="err" id="ID-e0" hidden></p>
    <p class="f"><label for="ID-n">名前</label><input id="ID-n" type="text" autocomplete="name" aria-describedby="ID-e1"></p><p class="err" id="ID-e1" hidden></p>
    <p class="f"><label for="ID-m">メール</label><input id="ID-m" type="email" autocomplete="email" inputmode="email" aria-describedby="ID-e2"></p><p class="err" id="ID-e2" hidden></p>
    <button type="submit">見学を申し込む</button></form><div class="sumi" tabindex="-1" hidden></div></section>
<footer>川なみ交通は、架空の会社です。</footer>`;

function busui(S){
  font('BIZ+UDPGothic:wght@400;700');
  const { $, $$, data:D } = S, root = S.root; ids(S); mamoru(S); if (D.t === undefined) D.t = HAJI; if (D.j === undefined) D.j = 1; if (D.h === undefined) D.h = -1; D.f = D.f || ['', ''];
  const bar = (o, n) => { if (o.textContent !== n) o.textContent = n; }, vis = (q, on) => { const e = $('.kei ' + q); if (e.style.visibility !== (on ? '' : 'hidden')) e.style.visibility = on ? '' : 'hidden'; };
  const at = (h, t) => { let k = -1; h.y.forEach((r, i) => { if (t >= r[0]) k = i; }); return k; }, iru = (h, t) => { const k = at(h, t); return k >= 0 && k < h.y.length - 1; };
  const svg = $('.kei svg'), basu = $('.basu'), ima = $$('.ima output'), hari = $('.nuno i'), hata = $('.hata'), sl = $('.me input'), nagaB = $('.naga'); let rows = [];
  // スマホの幅では、景色の一部だけを映す。止まる所（車庫と駅）で、左のはしに建物が切れて残らない幅を選ぶ。VY ＝ 切り落とす空の高さ
  const VW = S.nar ? [638, 549, 501].find((v) => v * 132 <= 230 * S.w) || round(230 * S.w / 132) : 950, VY = S.nar ? max(0, 230 - 132 * VW / S.w) : 0, NA = S.nar ? 0 : 56;
  const kamera = (k) => { const u = clamp((k - .1) / .62, 0, 1); return (950 - VW) * u * u * (3 - 2 * u); };   // 車庫から駅までのどこを映すか。建物の途中は、早めに通りすぎる

  /* 時刻を1つ受けとって、景色・3人のいま・この人の行を、全部そろえる */
  function toki1(t){
    const m = round(t), p = pc(t), b = bus1(t), x = lerp(160, 690, b.x), dark = clamp(t < 600 ? (365 - t) / 45 : (t - 1015) / 45, 0, 1);
    basu.setAttribute('transform', `translate(${x.toFixed(1)} 186) scale(${b.go ? 1 : -1} 1)`); if (S.nar) svg.setAttribute('viewBox', `${kamera(b.x).toFixed(1)} ${VY.toFixed(1)} ${VW} ${(230 - VY).toFixed(1)}`);
    $('.yoru').style.opacity = (dark * .74).toFixed(2); $('.hi').style.opacity = dark.toFixed(2); $('.beam').style.opacity = (t >= 330 && t < 800 ? dark * .5 : 0).toFixed(2);
    vis('.kyaku', t >= 352 && t < 800 && b.run); vis('.machi', t >= 340 && t < 800 && b.x < .9); vis('.unten', t >= 330 && t < 800 && !(t >= 520 && t < 560) && !(t >= 665 && t < 725));
    const k0 = at(HITO[0], t), k2 = at(HITO[2], t), kan = iru(HITO[0], t) && ![5, 6].includes(k0), sei = iru(HITO[2], t); vis('.kanri', kan); vis('.akari', kan); vis('.seibi', sei && !HITO[2].y[k2][3]); vis('.kosho', sei); vis('.shutter', !sei);
    [['.hr', t / 720, 7], ['.mi', t / 60, 10]].forEach(([q, a, l]) => $('.kei ' + q).setAttribute('d', `M858 101L${(858 + sin(a * PI * 2) * l).toFixed(1)} ${(101 - cos(a * PI * 2) * l).toFixed(1)}`));
    hari.style.left = hata.style.left = p + '%'; hata.style.transform = `translateX(-${p}%)`; bar($('.hata output'), toki(m)); if (+sl.value !== m) sl.value = m; sl.setAttribute('aria-valuetext', tokiJ(m));
    HITO.forEach((h, i) => { const k = at(h, t), r = h.y[k]; bar(ima[i], k < 0 ? `まだ来ていません。${tokiJ(h.y[0][0]).replace('時', '時\u2060')}に出勤` : k === h.y.length - 1 ? '帰りました' : `${r[1]}。${r[2]}`); });
    const k = at(HITO[D.j], t); rows.forEach((r, i) => r.classList.toggle('ima2', i === k));
  }
  /* 選んだ仕事に、1日の表・顔・持ち物・見学の中身を、全部そろえる */
  function hito(){
    const h = HITO[D.j]; $$('.gyo').forEach((g, i) => { g.classList.toggle('on', i === D.j); g.querySelector('input').checked = i === D.j; }); $$('.sg input').forEach((x, i) => { x.checked = i === D.j; });
    $('.ht').textContent = `${h.s}・${h.n}の1日`; $('.ichi').innerHTML = h.y.map((r) => `<li class="${r[3] ? 'yasu' : ''}"><time>${toki(r[0])}</time><b>${r[1]}</b><span>${r[2]}</span></li>`).join(''); rows = $$('.ichi li');
    $('.kao').innerHTML = kao(D.j); $('.pro output').innerHTML = `<b>${h.n}</b>${h.s}・${h.nen}年目。前は${h.mae}。`; $('.migi dl').innerHTML = h.q.map((b, i) => `<div><dt>${HANASHI[i]}</dt><dd>${b}</dd></div>`).join(''); $('.dog').innerHTML = h.dog.map((n) => `<li><svg viewBox="0 0 64 64" aria-hidden="true">${DOG[n]}</svg><span>${n}</span></li>`).join('');
    $$('.hyo > div').forEach((r) => [...r.children].forEach((c, i) => c.classList.toggle('on', i === D.j + 1))); naka(); toki1(D.t);
  }
  // 見学の流れと、案内する人。申し込んだ後は、上で仕事を見くらべても、申し込んだ時の仕事（D.fin[3]）のままにする
  function naka(){ const j = D.fin ? D.fin[3] : D.j, h = HITO[j]; $('.an .ko').innerHTML = kao(j); $('.an output').innerHTML = `案内する人<b>${h.s}の${h.n}</b>`; $('.nag ol').innerHTML = NAGARE(h).map(([t, x]) => `<li><time>${toki(t)}</time><span>${x}</span></li>`).join(''); }
  const erabu = (j) => { D.j = j; hito(); S.say(`${HITO[j].s}の${HITO[j].n}に替えました。`); };

  /* 流す：時刻を進めるだけ。描くのは toki1 */
  let tomeru = null, sayT = 0; const na = (on) => { bar(nagaB, S.still ? '次の予定へ' : on ? '止める' : '1日を流して見る'); nagaB.classList.toggle('on', on); };
  let asaF = false; function stop(){ asaF = false; if (!tomeru) return; const f = tomeru; tomeru = null; f(); na(false); }
  function nagasu(a, b, sec, e){
    stop(); let live = true, t = a; const off = S.tween(sec, (k) => { if (!live) return; t = lerp(a, b, k); D.t = k >= 1 ? b : round(t); toki1(k >= 1 ? b : t); if (k >= 1){ live = false; tomeru = null; na(false); } }, e || ((k) => k));
    if (live) tomeru = () => { live = false; off(); D.t = round(t / 5) * 5; toki1(D.t); };
  }
  const tsugi = () => { const y = HITO[D.j].y, n = y.find((r) => r[0] > D.t); stop(); D.t = n ? n[0] : y[0][0]; toki1(D.t); S.say(`${tokiJ(D.t)}。${ima[D.j].textContent}`); };
  S.on(nagaB, 'click', () => { if (tomeru){ S.irekae(); return stop(); } sotto(S, $('.kei'), nagaB, 0, NA); if (S.still || !S.has('move')) return tsugi(); S.irekae(); const a = D.t >= 1060 ? 270 : D.t; nagasu(a, T1, (T1 - a) / 75); na(true); });
  S.on(sl, 'input', () => { stop(); D.t = +sl.value; toki1(D.t); clearTimeout(sayT); sayT = setTimeout(() => S.say(`${tokiJ(D.t)}。${HITO[D.j].s}は、${ima[D.j].textContent}`), 700); });
  S.on('.gyo input', 'change', (e) => erabu(+e.target.value)); S.on('.sg input', 'change', (e) => erabu(+e.target.value));

  /* ---- 見学の申し込み ---- */
  const inp = $$('.f input'), hiI = $$('.hi input'), er = $$('.ken .err');
  const bad = (i, t) => { er[i].textContent = t; er[i].hidden = !t; (i ? [inp[i - 1]] : hiI).forEach((x) => x.setAttribute('aria-invalid', String(!!t))); };
  const miru = [() => D.h < 0 || !KENGAKU[D.h][1] ? '日を選んでください。10時に、車庫の入口で待っています。' : '', () => inp[0].value.trim() ? '' : '名前を入れてください。当日、名札を用意します。', () => { const v = half(inp[1].value).trim(); return !v ? 'メールを入れてください。車庫までの地図を送ります。' : mailOk(v) ? '' : v.includes('@') ? '「@」の後ろを確かめてください。例：namae@example.com' : '「@」がありません。例：namae@example.com'; }];
  function okuri(){
    if (S.has('done')){ const e = miru.map((f) => f()); e.forEach((t, i) => bad(i, t)); const j = e.findIndex(Boolean); if (j >= 0){ S.irekae(); const x = j ? inp[j - 1] : hiI.find((q) => !q.disabled); x.focus({ preventScroll:true }); toSee(S, x.closest(j ? '.f' : 'fieldset'), NA + 40); toSee(S, er[j]); S.say(e[j]); return; } }
    D.fin = [max(0, D.h), inp[0].value.trim() || '名前', half(inp[1].value).trim() || 'namae@example.com', D.j]; S.irekae(); fin(); $('.sumi').focus({ preventScroll:true }); toSee(S, $('.sumi'), NA + 16);
  }
  function fin(){
    const s = $('.sumi'), on = !!D.fin; s.hidden = !on; $('.ken form').hidden = on; naka(); if (!on) return; const [d, n, m, j] = D.fin, h = HITO[j];
    s.innerHTML = `<h6>${nichi(...HI0, KENGAKU[d][0])}10時、車庫の入口で待っています</h6><p>${esc(n)}さんの案内は、${h.s}の${h.n}がします。</p><dl><div><dt>地図</dt><dd><span class="ml">${esc(m)}</span>へ送りました</dd></div><div><dt>服</dt><dd>${h.fuku}</dd></div><div><dt>来られない時</dt><dd>送ったメールに、返事をください</dd></div></dl><button type="button" class="nao">日や名前を直す</button>`;
  }
  S.on(root, 'click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.to){ iku(S, $(b.dataset.to), $(b.dataset.to === '.jo' ? '.jo h5' : D.fin ? '.sumi' : '.sg'), NA); $(b.dataset.to === '.jo' ? '.jo h5' : D.fin ? '.sumi' : '.sg input:checked').focus({ preventScroll:true }); }   // 移った先から、Tabで続けられるように
    if (b.classList.contains('nao')){ D.j = D.fin[3]; D.fin = null; S.irekae(); hito(); fin(); inp[0].focus({ preventScroll:true }); toSee(S, inp[0].closest('.f'), NA + 40); }
  });
  S.on('.hi input', 'change', (e) => { D.h = +e.target.value; if (!er[0].hidden) bad(0, ''); });
  inp.forEach((x, i) => { x.value = D.f[i]; S.on(x, 'input', () => { D.f[i] = x.value; if (!er[i + 1].hidden) bad(i + 1, miru[i + 1]()); }); }); S.on('.ken form', 'submit', (e) => { e.preventDefault(); okuri(); });
  hiI.forEach((x, i) => { x.checked = D.h === i; });
  S.onStep(() => { const a = asaF && tomeru; stop(); if (a) D.t = HAJI; na(false); er.forEach((_, i) => bad(i, '')); const full = (d) => S.has('done') && d >= 0 && !KENGAKU[d][1]; if (full(D.h)) D.h = -1; if (D.fin && full(D.fin[0])){ D.fin = null; fin(); } hiI.forEach((x, i) => { x.disabled = full(i); x.checked = D.h === i; }); toki1(D.t); });   // 満員の日を先に選んでいたら、選びなおしてもらう
  const zero = () => { stop(); D.fin = null; D.h = -1; hiI.forEach((x) => { x.checked = false; }); inp.forEach((x, i) => { x.value = D.f[i] = ''; }); er.forEach((_, i) => bad(i, '')); fin(); };
  S.asa = () => { nagasu(fun(5, 10), HAJI, 1.4, MX.ease.inOutCubic || undefined); asaF = true; };
  S.hiru = () => nagasu(D.t >= fun(13) ? fun(9) : D.t, fun(13, 25), 3);
  S.au = () => { stop(); D.t = fun(5, 20); toki1(D.t); };
  S.yoru = () => { stop(); D.t = fun(17, 50); toki1(D.t); };
  S.kae = (j) => { D.fin = null; fin(); erabu(j); };
  S.kara = () => { zero(); okuri(); };
  hito(); fin();
  return () => clearTimeout(sayT);
}

const BU1 = [
  ['題と説明', '「[[1台のバスを、3人で走らせる。]]」「[[川なみ交通は、市内を14台で走るバス会社です。]]運行管理・運転士・整備士を、1人ずつ募集します。2028年1月に入社できる人を待っています。」'],
  ['つまみ', '4時から18時まで5分きざみ、はじめは7:20。黄色い札の左右に、動かせる印の三角。線は1時間、字は4時間ごと。左に「1日を流して見る」（はじめは、次の予定へ移るだけ）'],
  ['3人の1日', HITO.map((h) => `[[${h.s} ${h.n}]]（${h.nen}年目、前は${h.mae}）${h.y.map((r) => toki(r[0]) + r[1] + (r[2] ? '：' + r[2] : '')).join('、')}`)],
  ['きつい所、続ける理由、持ち物', HITO.map((h) => `${h.s}「${h.q[0]}」「${h.q[1]}」${h.dog.join('・')}`)],
  ['縦の線で結ぶ', '5:20と13:45は運行管理と運転士、13:20は運転士と整備士。帯のすぐ下に、仕事・休み・会う時刻の印の見本'],
  ['バス', '車庫と駅を片道35分。5:52から5本、9:20から3本、12:05から2本'],
  ['条件（3人の順）', `[[${JOKEN.map(([k, v]) => `${k}：${v.join('・')}`).join('。')}]]`],
  ['見学', `「まず、見に来てください」。日は[[${KENGAKU.map(([d, n]) => `${nichi(...HI0, d)}${n ? `あと${n}人` : '満員'}`).join('、')}]]。欄は、見たい仕事・日・名前・メール。履歴書は要らない`],
  ['見学の流れ', `10:00車庫の入口に集まる。10:10と10:40は、${HITO.map((h) => `${h.s}が「${h.ken.join('」「')}」`).join('、')}。11:10案内する人に何でも聞く。11:30まで`],
  ['スマホ', '縦1列。3人の帯を見る間、景色とつまみが上に付いてくる。景色は、車庫と駅を切らない幅で映す'],
];
const BU2 = [['書体', 'BIZ UDPGothic。太さは700と400だけ'], ['大きさ', '題46px（スマホ32px）、節の題と動かす時刻26px、表の時刻と人の話16px、本文15px']];
const BU3 = [['濃い緑', '#0d4a33。景色の地面、帯の面、押すボタン'], ['うすい緑', '空 #d7e7dd、選んだ列と見学の面 #e6f0ea'], ['黄', '#ffd021'], ['帯', '選んだ人は白、ほかの2人は #7ba591']];
const BU4 = [['景色', '[[車庫、運行管理の部屋、家、橋、駅]]。幅950・高さ230の1枚'], ['人', '[[帽子の運転士、ヘルメットの整備士、髪の長い運行管理]]。帯・紹介・見学の3か所で使う'], ['線', '#10382a の2px']];
const BU5 = [['流す', '1秒で1時間15分。バスは、駅と車庫の前でおそく'], ['いまの行', '高さ44pxが62pxへ、0.2秒でのびる'], ['夜明けと日暮れ', '45分かけて']];
const BU6 = [['来る前・帰った後', '「まだ来ていません。8時30分に出勤」「帰りました」'], ['まちがい', '「名前を入れてください。当日、名札を用意します。」の形で。日は待つ場所、メールは地図を送る事を書く。赤 #a81c12'], ['申し込んだ後', '「[[10月23日（土）10時、車庫の入口で待っています]]」。運転士と整備士は平らなくつ、整備士はよごれてもよい服。来られない時は、メールに返事。「日や名前を直す」で戻れる']];
const BUN = '1台のバスを支える[[3人の1日]]を、時刻を動かして見くらべられる、採用のページにします。';

IT.bus = XS.item({
  cls:'mx-x-site-bus', name:'バス会社の採用：時刻を動かすと、1台のバスを走らせる3人の1日が進む', en:'Recruiting Page',
  head:['バス会社の採用', '3人の1日を見くらべて、見学を申し込む'],
  kata:['仕事の説明を、文でなく[[1日の時刻]]で見せる。[[3人の1日]]を、同じ目もりの帯にして上下に並べる。', '時刻のつまみを1つだけ置く。[[景色]]も、[[3人のいま]]も、1日の表も、そのつまみだけで動かす。', '仕事を1つ選んだら、人の紹介・条件・[[見学の中身]]まで、全部その仕事に替える。', '[[きつい所]]と、人が会う時刻も書く。来てから「思っていたのとちがう」を減らす。'],
  tags:['採用', '1日の時間', '条件の表', '見学の申し込み'],
  desc:'バス会社の、採用のページです。4時から18時までの帯に、運行管理・運転士・整備士の1日が並び、時刻を動かすと、上の景色でバスが走って、3人がその時していることが替わります。仕事を選ぶと、人の紹介、条件の列、見学の中身がそろって替わり、そのまま見学の日を申し込めます。働く時間は、1日の予定から計算しています。',
  html:busHTML, build:busui,
  steps:[
    { id:'frame', now:'景色の下に3人の帯。その下に、人・条件・見学。', facts:BU1,
      ask:BUN + '上から、題と説明、横長の[[景色]]、時刻のつまみ1つ、同じ目もりの帯を3人分。その下は、選んだ1人の1日の表と紹介、条件、見学の申し込みです。仕事を選ぶと、全部がその仕事に替わります。働いた時間は、予定から計算します。まず灰色の線と14pxの文字だけで作ります。',
      mine:'バス＝みんなで動かしている物（料理、劇、授業）。3人＝役目のちがう人。帯＝同じ目もりの1日。',
      uses:[['ui-components/input', 'スライダー', '時刻のつまみ1つで、景色・帯・表を同時に替えます。', '.me'], ['web-design/layout', 'タイムライン', '選んだ人の1日を、時刻の順に縦へ並べました。', '.ichi']] },
    { id:'type', now:'駅の案内板のような書体で、時刻がいちばん先に目に入る。', facts:BU2,
      ask:'駅の案内板のように、読みまちがえない文字にします。書体は1つで、太字とふつうを使い分けます。表の時刻も太字にします。',
      mine:'時刻＝その仕事でいちばん大事な数。値段・気温・人数でも、数だけを太くそろえる。',
      uses:[['ux-writing/japanese', '数字・日付・時刻の書き方', '表は「7:20」、文の中は「8時30分」に決めました。', '.ichi']] },
    { id:'color', now:'地面と帯が、同じ濃い緑でつながった。', facts:BU3,
      ask:'濃い緑、うすい緑、白でまとめます。景色の地面と、下の帯の面を同じ濃い緑でぬり、1枚の絵のようにつなげます。黄色は、[[いまの時刻]]と明かりだけ。申し込みの所は、うすい緑の面にして、読む所と分けます。',
      mine:'黄色＝「いま」の印。ほかの飾りには使わないと決めると、どこを見ればよいか迷わない。',
      uses:[['glossary/design', 'メインカラー・アクセントカラー', '緑を広く、黄色は「いま」だけに使いました。', '.hata']] },
    { id:'art', now:'車庫から駅までの景色と、3人の顔が入った。', facts:BU4,
      ask:'SVG で町の[[景色]]を1枚描きます。左のはしに車庫、右のはしに駅、間に家と橋。部屋の窓には、働く人が見えるようにします。3人の顔は、帽子やヘルメットで仕事が分かるように、肩から上を。面は緑と白、明かりだけ黄色です。',
      mine:'左のはしと右のはし＝仕事の始まりと届け先。畑と食卓、工場と店でもよい。',
      uses:[['mobile-ui/media', 'アイコンは SVG', '景色も顔も持ち物も、線と面で描いたので、大きさを変えてもぼやけません。', '.dog']] },
    { id:'move', now:'時刻が進むと、バス・時計・明かり・いまの行が、そろって動く。', facts:BU5, at:'.kei, .daiya', show:(S) => S.asa(),
      ask:'動かすのは時刻だけです。時刻から、バスの場所、駅の時計の針、部屋の明かり、3人が[[いましていること]]を計算して、いっしょに替えます。1日の表では、いまの行だけが少しのびて、時刻が黄色になります。「1日を流して見る」を押すと、つまみがひとりでに進みます。「止める」か、手でつまみを動かしたら止めます。',
      mine:'時刻＝全部を動かす、たった1つの数。気温や、ページのめくりでも同じに作れる。',
      tries:[['昼まで流す', (S) => S.hiru()], ['2人が会う時刻へ', (S) => S.au()]],
      uses:[['motion-design/hero', '港の時刻表：船が出ると、次の便の行がのび上がる', '「いまの行だけがのびる」所を、1日の表に使いました。', '.ichi'], ['motion/state', '昼 ⇄ 夜のトグル', '夜明けと日暮れに、景色の暗さをなめらかに替えます。', '.kei'], ['motion/loop', '5秒以上動くなら止められるように', '流している間は、同じボタンで止められます。', '.naga']] },
    { id:'done', now:'来る前と帰った後、満員の日、書きまちがい、申し込んだ後を足した。', facts:BU6, open:(S) => S.kara(),
      ask:'出勤の前と帰った後は、文で書き、明かりも消します。満員の日は、しまの面にして押せなくします。足りない欄は、すぐ下に、赤い字で、何のために要るかを書き、最初の欄へ移します。申し込んだ後は、欄を消して、日と時刻、案内する人、服を出します。この控えは、後で上の仕事を替えても、申し込んだ時のままにします。',
      mine:'「来られない時」まで書く＝申し込む前の、いちばんの心配を先に消す。',
      changes:[['帰った後', '.kei, .daiya', '17:50は、3人とも帰った後', (S) => S.yoru()], ['満員の日', '.hi .no', '押せない理由を、その場所に書く'], ['見学の中身', '.nag', '選んだ仕事に合わせて替わる', (S) => S.kae(2)], ['まちがい', '.ken form', '何に使うかまで書く', (S) => S.kara()]],
      tries:[['空のまま申し込む', (S) => S.kara()]],
      uses:[['ux-writing/errors', 'フォームのエラーの出し方', '足りない欄のすぐ下に、理由と直し方を出します。', '.ken form']] },
  ],
  fixes:[
    ['笑顔の写真と「アットホームな職場です」が並び、どこの会社か分からない。', '写真と、会社をほめる言葉は使わないでください。代わりに、3人の1日を、4時から18時までの同じ目もりの帯にして上下に並べます。1日の予定は、上の表の時刻をそのまま使います。'],
    ['バスは動くが、下の表や3人の説明と、時刻が合っていない。', '時刻を入れておく場所を1つだけにしてください。その数を受けとって、バスの場所・3人の説明・表の行・時計を描く関数を1つ作り、つまみを動かした時も、流している時も、必ずその関数だけを呼びます。'],
  ],
  recipe:[['色', '濃い緑 #0d4a33、うすい緑 #d7e7dd、黄 #ffd021'], ['帯', '4時〜18時。高さ20px、休みは2pxの線'], ['流す速さ', '1秒で、時計の75分'], ['いまの行', '44pxが62pxへ、0.2秒'], ['線', '2px。角と端は丸い']],
  reduce:'ボタンが「次の予定へ」に替わり、押すたびに、選んだ人の次の予定の時刻へ、すぐ移ります。',
  prompt:`${BUN}HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：題と説明、横長の景色、3人の帯（時刻のつまみ1つ）、選んだ1人の1日の表と紹介、3つの仕事の条件の表、見学の申し込みの順。
・動き：時刻の数を1つだけ持ち、そこから、バスの場所・時計の針・明かり・3人のいま・表の行を、1つの関数で描く。「1日を流して見る」で、ひとりでに進む。
・終わり方：見学を申し込むと、日と時刻、案内する人、服が出る。
・押した後：結果の文、直す欄、焦点の移った先が、画面の外や上の帯の裏に出る時は、見える所まで送る。
・続けて押した時：画面やボタンが入れかわってから0.35秒の間に来た押しは、受けつけない（次の画面のボタンを、まちがえて押させない）。
・入れない物：握手や笑顔の写真、「アットホーム」「成長できる」、大きな数字だけの実績、角の丸いカード、影、グラデーション。
【中身】
${XS.list(BU1)}
【文字】
${XS.list(BU2)}
【色】
${XS.list(BU3)}
【絵】SVG で描く
${XS.list(BU4)}
【動き】
${XS.list(BU5)}
【状態】
${XS.list(BU6)}`,
  codeLabel:'コード（いちばん小さい形。見本の絵や画面は入っていません）',
  code:`<!-- このまま .html として保存すると動く。時刻1つで、帯・説明・バスが動く所だけの、いちばん小さい形 -->
<style>
  body{ margin:0; padding:24px; background:#0d4a33; color:#fff; font:15px/1.6 sans-serif; }
  #michi{ height:40px; border-bottom:3px solid #fff; }
  #basu{ width:46px; height:22px; margin-top:14px; float:left; background:#fff; border-radius:3px; color:#0d4a33; font:700 12px/22px sans-serif; text-align:center; }
  #obi{ position:relative; margin:16px 0; }
  #obi div{ position:relative; height:52px; border-top:1px solid #3a6f59; font-size:12px; }   /* 左上に、だれの帯かの札 */
  #obi div i{ position:absolute; top:24px; height:20px; background:#fff; border-right:1px solid #0d4a33; box-sizing:border-box; }
  #hari{ position:absolute; z-index:1; top:0; bottom:0; width:3px; background:#ffd021; }
  #t{ width:100%; height:44px; margin:0; } #ji{ background:#ffd021; color:#10281e; padding:2px 10px; font-size:24px; }
  button{ min-height:44px; padding:0 16px; margin-left:12px; font:inherit; }
</style>
<div id="michi"><div id="basu">バス</div></div>
<div id="obi"><b id="hari"></b></div>
<input id="t" type="range" min="240" max="1080" step="5" value="440" aria-label="時刻">
<p><b id="ji"></b><button id="naga">流して見る</button></p><ul id="ima"></ul>
<script>
// [始まり（分）, していること, 終わり]
const HITO = { 運行管理:[[290, '点呼'], [352, '始発を送り出す'], [540, '勤務表'], [850]], 運転士:[[310, '点検'], [352, '朝の便'], [560, '昼の便'], [840]], 整備士:[[510, '点検'], [800, 'ブレーキを見る'], [1050]] };
const yoko = (m) => (m - 240) / 840 * 100 + '%';
for (const [n, y] of Object.entries(HITO)) obi.insertAdjacentHTML('beforeend', '<div>' + n + y.slice(0, -1).map((r, i) => '<i style="left:' + yoko(r[0]) + ';width:calc(' + yoko(y[i + 1][0]) + ' - ' + yoko(r[0]) + ')"></i>').join('') + '</div>');
// 描くのは、この1つだけ。時刻 m から、全部を出す
let ima_m = 440, oshita = -999;
function kaku(m){
  ima_m = m; t.value = m; hari.style.left = yoko(m); ji.textContent = Math.floor(m / 60) + ':' + String(Math.floor(m % 60)).padStart(2, '0');
  const u = Math.min(1, Math.max(0, (m - 352) / 448)) * 10, ofuku = Math.abs((u + 1) % 2 - 1);   // 10本で、行ったり来たり
  basu.style.marginLeft = 'calc((100% - 46px) * ' + ofuku + ')';
  ima.innerHTML = Object.entries(HITO).map(([n, y]) => { const r = y.filter((x) => x[0] <= m).pop(); return '<li>' + n + '：' + (!r ? 'まだ来ていません' : r[1] || '帰りました') + '</li>'; }).join('');
}
let id = 0; const tomeru = () => { cancelAnimationFrame(id); id = 0; naga.textContent = '流して見る'; };
t.oninput = () => { tomeru(); kaku(+t.value); };
naga.onclick = () => {
  if (performance.now() - oshita < 350) return; oshita = performance.now();   // 続けて押した分は、受けつけない
  if (id) return tomeru();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return kaku(Object.values(HITO).flat().map((r) => r[0]).sort((a, b) => a - b).find((x) => x > ima_m) || 270);   // 流さずに、次の出来事へ
  naga.textContent = '止める'; let mae = performance.now(), m = ima_m >= 1080 ? 270 : ima_m;
  const susumu = (now) => { m += (now - mae) / 1000 * 75; mae = now; kaku(Math.min(1080, m)); if (m >= 1080) return tomeru(); id = requestAnimationFrame(susumu); }; id = requestAnimationFrame(susumu);
};
kaku(440);
</script>`,
});

/* ---------- ひとこと便（会員登録と最初の案内） ---------- 登録で入れた物が、そのまま1枚目のはがきになる。名前は差出人、確認の数字は消印、最初の案内は絵とひとこと */
const HA0 = [2027, 3, 2], KODO = ['482913', '170526', '935048'], NAGA = 45;
const wave = (y, n, c) => `<path class="${c}" d="M-10 ${y}${Array.from({ length:n }, () => 'q14 -11 28 0t28 0').join('')}"/>`;
const ume = (x, y, r, c, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${r / 20})">${[0, 72, 144, 216, 288].map((d) => `<circle class="${c}" cx="${(11 * sin(d * PI / 180)).toFixed(1)}" cy="${(-11 * cos(d * PI / 180)).toFixed(1)}" r="9.500"/>`).join('')}<circle class="${c === 's' ? 'w' : 's'}" r="4.500"/></g>`;
const EH = [   // 名前, 440×297の絵。色は、空・紺・朱・白だけ
  ['船', `<rect class="u" width="440" height="297"/><circle class="w" cx="352" cy="82" r="38"/><g class="w"><circle cx="196" cy="70" r="17"/><circle cx="168" cy="58" r="22"/><circle cx="130" cy="52" r="27"/><circle cx="82" cy="50" r="33"/><circle cx="26" cy="54" r="38"/></g><rect class="n" x="210" y="84" width="32" height="62"/><rect class="w" x="210" y="98" width="32" height="13"/><path class="w" d="M150 138H304V188H150Z"/><path class="n" d="M164 152H184V170H164ZM194 152H214V170H194ZM224 152H244V170H224ZM254 152H290V170H254Z"/><path class="s" d="M92 184H366L330 252H128Z"/><path class="w" d="M99 197H359L354 206H104Z"/><path class="n2" d="M330 184V96M330 100L360 112L330 124"/><path class="s" d="M330 98L362 111L330 124Z"/><rect class="n" y="234" width="440" height="63"/>${wave(236, 9, 'w4')}${wave(262, 9, 'u4')}${wave(286, 9, 'u4')}`],
  ['梅', `<rect class="w" width="440" height="297"/><rect class="u" width="440" height="297"/><path class="n9" d="M-8 262C70 238 108 196 168 184S282 158 322 96L352 34"/><path class="n5" d="M120 204C118 160 132 122 166 88M206 176C240 196 280 204 330 196M284 138C300 150 340 152 372 134M66 236C70 210 60 184 44 166"/>${ume(166, 84, 25, 's', 10)}${ume(130, 142, 20, 'w', 40)}${ume(44, 160, 21, 's', 20)}${ume(332, 198, 25, 'w', 5)}${ume(268, 200, 17, 's', 30)}${ume(376, 130, 22, 's', 60)}${ume(352, 34, 24, 'w', 15)}${ume(316, 104, 17, 's', 0)}${ume(226, 156, 15, 'w', 20)}<circle class="s" cx="96" cy="222" r="7"/><circle class="s" cx="296" cy="66" r="7"/><path class="n" d="M196 176C186 146 204 124 230 122C250 104 276 112 278 128L292 134L277 138C274 164 244 178 214 176L176 196Z"/><circle class="w" cx="262" cy="126" r="6"/><circle class="n" cx="263" cy="126" r="3"/><path class="w" d="M208 164C214 146 232 140 248 146C240 162 226 168 208 164Z"/>`],
  ['山', `<rect class="u" width="440" height="297"/><circle class="s" cx="112" cy="92" r="42"/><path class="n" d="M58 256L226 58Q240 44 254 58L432 256Z"/><path class="w" d="M172 122L226 58Q240 44 254 58L312 123L290 116L270 142L246 116L224 146L200 118Z"/><g class="w"><path d="M-20 148H96a13 13 0 0 1 0 26H-20ZM330 176H460V204H330a14 14 0 0 1 0-28Z"/><path d="M60 196H232a12 12 0 0 1 0 24H60a12 12 0 0 1 0-24Z"/></g><path class="n" d="M0 240Q110 214 220 238T440 230V297H0Z"/><path class="u" d="M0 262Q120 240 240 262T440 256V297H0Z"/><path class="s" d="M336 236L362 214L388 236V262H336Z"/><path class="w" d="M352 242H372V262H352Z"/><g class="n"><path d="M40 266L54 226L68 266ZM72 270L84 238L96 270ZM404 264L416 230L428 264Z"/></g>`],
  ['ねこ', `<rect class="s" width="440" height="297"/><rect class="w" x="92" y="28" width="256" height="212"/><rect class="u" x="104" y="40" width="232" height="188"/><path class="w" d="M214 40H226V228H214ZM104 122H336V132H104Z"/><circle class="w" cx="290" cy="82" r="20"/><g class="w"><path d="M118 92H168a9 9 0 0 1 0 18H118ZM250 178H336V198H250a10 10 0 0 1 0-20Z"/></g><rect class="w" x="70" y="232" width="300" height="16"/><path class="n" d="M168 234C160 178 180 148 196 138C184 118 184 96 188 78L206 94H234L252 78C256 96 256 118 244 138C262 150 282 178 272 234Z"/><path class="n9" d="M262 226C306 236 320 214 304 190"/><path class="s" d="M193 136Q220 152 247 136L249 145Q220 162 191 145Z"/><path class="n" d="M112 232H146L150 200H108Z"/><path class="n5" d="M129 200C128 176 116 168 108 160M129 200C130 172 142 166 150 154M129 198V150"/>`]];
const eSvg = (i) => `<svg viewBox="0 0 440 297" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${EH[i][1]}</svg>`;
const KESHI = `<svg viewBox="0 0 160 90" aria-hidden="true"><circle cx="46" cy="45" r="38"/><circle cx="46" cy="45" r="25"/><path d="M24 34H68M24 56H68M90 22q9 -9 18 0t18 0t18 0M91 37q9 -9 18 0t18 0t18 0M91 52q9 -9 18 0t18 0t18 0M90 67q9 -9 18 0t18 0t18 0"/><text x="46" y="50" text-anchor="middle">27.3.2</text></svg>`;
/* .dai ＝ 題と説明（はがきの横）、.ran ＝ 欄の段（はがきの下）。3つの画面が、同じ場所で順に出る */
const hagakiHTML = `
<div class="ba"><header data-box><h3 class="logo">ひとこと便</h3><ol class="dan" aria-label="進み具合">${['登録', '確認', '1枚目'].map((t) => `<li><span>${t}</span></li>`).join('')}</ol></header>
  <div class="mi" data-box><div class="ha"><div class="card">
    <div class="ka omo" data-pic="はがきの絵"></div>
    <div class="ka ate"><p class="hito"></p><i class="sen"></i><div class="kitte"></div><div class="keshi">${KESHI}</div><p class="yubin" aria-hidden="true">${'<i></i>'.repeat(7)}</p><p class="ato2"></p><p class="sashi"></p></div></div></div></div>
  <p class="uraw"><button type="button" class="ura"></button></p>
  <form class="g g0" novalidate><div class="dai"><h5><span>登録しながら、</span><span>1枚目のはがきを</span><span>作ります</span></h5><p class="setsu">スマホで書いたひとことを、紙の<span class="nb">はがき</span>にして届けます。1枚目は0円、2枚目からは1枚220円です。</p></div>
    <div class="ran" data-box><div><p class="f"><label for="ID-n">名前</label><input id="ID-n" type="text" autocomplete="nickname" aria-describedby="ID-h0 ID-e0"><small id="ID-h0">はがきの差出人。ふだんの呼び名で、16文字まで。</small></p><p class="err" id="ID-e0" hidden></p></div>
      <div><p class="f"><label for="ID-m">メール</label><input id="ID-m" type="email" autocomplete="email" inputmode="email" aria-describedby="ID-h1 ID-e1"><small id="ID-h1">確認の数字を送ります。</small></p><p class="err" id="ID-e1" hidden></p></div>
      <div><p class="f pw"><label for="ID-p">パスワード</label><input id="ID-p" type="password" autocomplete="new-password" aria-describedby="ID-h2 ID-e2"><button type="button" class="mise" aria-pressed="false">見せる</button><small id="ID-h2"><output></output></small></p><p class="err" id="ID-e2" hidden></p></div>
      <button type="submit" class="go">確認の数字を受けとる</button></div></form>
  <form class="g g1" novalidate hidden><div class="dai"><h5 tabindex="-1">メールに、6けたの数字を送りました</h5><p class="setsu"><output class="mto"></output> <button type="button" class="tx nao">メールを直す</button></p></div>
    <div class="ran" data-box><div class="mihon"><p>見本なので、届いたメールをここに出しています</p><p class="mk">ひとこと便の確認<b><output class="kd"></output></b></p><button type="button" class="utsu">数字を写す</button></div>
      <div><p class="f kf"><label for="ID-c">6けたの数字</label><input id="ID-c" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="12" aria-describedby="ID-e3"></p><p class="err" id="ID-e3" hidden></p></div>
      <div class="oku"><button type="submit" class="go">確かめて、消印を押す</button><button type="button" class="tx sai"></button></div></div></form>
  <form class="g g2" novalidate hidden><div class="dai"><h5 tabindex="-1">1枚目を、だれに出しますか</h5><p class="setsu">住所は、知らなくてもだいじょうぶです。できたリンクを送ると、相手が自分で書きます。</p></div>
    <div class="ran" data-box><fieldset class="es"><legend>絵</legend><div>${EH.map(([n], i) => `<label><input type="radio" name="ID-e" value="${i}"><span class="es1" data-n="${n}">${eSvg(i)}</span><span>${n}</span></label>`).join('')}</div></fieldset>
      <div><p class="f"><label for="ID-a">相手の名前</label><input id="ID-a" type="text" autocomplete="off" aria-describedby="ID-e4"></p><p class="err" id="ID-e4" hidden></p></div>
      <div class="hk"><p class="f"><label for="ID-t">ひとこと</label><textarea id="ID-t" rows="2" aria-describedby="ID-h5 ID-e5"></textarea><small id="ID-h5"><output></output></small></p><p class="err" id="ID-e5" hidden></p>
        <div class="dashi" role="group" aria-label="書き出しを入れる">${['元気ですか。', 'ありがとう。', '会いに行きます。'].map((t) => `<button type="button">${t}</button>`).join('')}</div></div>
      <button type="submit" class="go">この1枚を作る</button><button type="button" class="tx ato">今は書かずに、あとで書く</button></div></form>
  <div class="g g3" hidden></div>
  <footer>ひとこと便は、架空のサービスです。</footer></div>`;

function hagaki(S){
  font('Zen+Maru+Gothic:wght@500;700&family=Klee+One:wght@600');
  const { $, $$, data:D } = S, root = S.root; ids(S); mamoru(S); if (!D.v) Object.assign(D, { v:['', '', '', '', ''], s:0, e:0, k:0, mis:0, men:0 });   // v ＝ 名前・メール・パスワード・相手・ひとこと
  const g = $$('.g'), mi = $('.mi'), ha = $('.ha'), inp = [...$$('.g0 .f input'), $('.g2 .f input'), $('.g2 textarea')], kd = $('.kf input'), er = $$('.err'), card = $('.card'), ke = $('.keshi');
  const bar = (o, n) => { if (o.textContent !== n) o.textContent = n; };
  const bad = (i, t) => { er[i].textContent = t; er[i].hidden = !t; [inp[0], inp[1], inp[2], kd, inp[3], inp[4]][i].setAttribute('aria-invalid', String(!!t)); };
  /* いま書いている場所を、はがきの上で点線で囲む。スマホでは、はがきの下の方だけが上に付いてくるので、その場所が見えるように、はがきをずらす */
  const KOKO = ['.sashi', null, null, '.keshi', '.ato2', '.hito']; let ima = null;
  const obi = () => S.nar ? S.w * .26 + 8 : 0;   // 付いてくる部分の高さ。4.css の --oh と同じ
  function yoru(){
    if (!S.nar) return; const H = mi.offsetHeight, hid = clamp(cover(S) - mi.getBoundingClientRect().top, 0, H - obi()), e = D.men ? ima || $(D.s === 1 ? '.keshi' : '.sashi') : null;
    const t = e ? min(hid, max(0, H - 24 - e.offsetTop - e.offsetHeight)) : hid / 2; mi.classList.toggle('tsuku', hid > H - obi() - 1); ha.style.translate = t > .5 ? `0 ${t.toFixed(1)}px` : '';
  }
  const koko = (q) => { if (ima) ima.classList.remove('koko'); ima = q ? $(q) : null; if (ima) ima.classList.add('koko'); yoru(); };
  { const f = () => yoru(); window.addEventListener('scroll', f, { passive:true }); S.offs.push(() => window.removeEventListener('scroll', f)); }
  /* 名前を、はがきの右半分（幅の41%）に入れる。1行だと小さくなりすぎる時は、2行に折る。12pxより小さくしない */
  const NMAX = 16, nagasa2 = (s) => [...s.trim()].length, kiru = (s) => nagasa2(s) > NMAX ? [...s.trim()].slice(0, NMAX - 1).join('') + '…' : s.trim();
  function namae(q, t, kara, dai){   // 書く場所, 入れる字, 何も無い時の字, いつもの大きさ（はがきの幅の%）
    const e = $(q), n = [...(t || kara)].reduce((a, c) => a + (c.charCodeAt(0) < 256 ? .6 : 1), .2), s = 41 / n, ni = s < 3.6 || s * ha.clientWidth < 1200;
    bar(e, t || kara); e.classList.toggle('kara', !t); e.classList.toggle('ni', ni); e.style.fontSize = `max(12px, ${min(ni ? 4.7 : dai, ni ? 41 / (ceil(n / 2) + .5) : s).toFixed(2)}cqw)`;
  }
  const kazu = (t) => [...t.replace(/\n/g, '')].length;   // 改行は、文字に数えない
  /* 入れた物を、はがきへ写す */
  function kaku(){
    const [n, , p, a, t] = D.v, c = $('.ate'), h = $('.hito'), mn = kazu(t); namae('.sashi', n.trim() && kiru(n) + 'より', 'あなたの名前', 4.7); namae('.ato2', a.trim() && kiru(a) + ' 様', '相手の名前', 6.4);
    bar($('.hito'), t.trim() || 'ここに、ひとことが入ります'); h.classList.toggle('kara', !t.trim());
    // ひとこと：入りきらない時は、字を小さく、行をつめる。はがきに入るのは、どの幅でも、1行9文字の8行まで。こえた行の数を、D.gyo に入れる
    const hami = () => c.clientHeight ? h.offsetTop + h.offsetHeight - c.clientHeight * .95 : 0; h.classList.remove('tsume'); h.classList.toggle('komaka', mn > 28); ['komaka', 'tsume'].forEach((x) => { if (hami() > 0) h.classList.add(x); });
    D.gyo = max(0, round(h.offsetHeight / parseFloat(getComputedStyle(h).lineHeight)) - 8); yoru(); c.classList.toggle('nagai', mn > NAGA || D.gyo > 0);
    bar($('.pw small output'), p.length >= 8 ? '8文字以上あります' : p ? `あと${8 - p.length}文字` : '8文字以上。長いほど、見やぶられにくくなります'); $('.pw').classList.toggle('ok', p.length >= 8);
    const r = NAGA - mn; bar($('.g2 small output'), r < 0 ? `${-r}文字多いです` : D.gyo ? `${D.gyo}行多いです` : `あと${r}文字`);
    if ($('.omo').dataset.e !== String(D.e)){ $('.omo').dataset.e = D.e; $('.omo').innerHTML = eSvg(D.e); $('.kitte').innerHTML = eSvg(D.e); }
    $$('.es input').forEach((x, i) => { x.checked = i === D.e; });
  }
  const men = (m) => { D.men = m; card.classList.toggle('uragae', !!m); bar($('.ura'), m ? '絵の面を見る' : '宛名の面を見る'); $('.omo').setAttribute('aria-hidden', String(!!m)); $('.ate').setAttribute('aria-hidden', String(!m)); yoru(); };   // 0 ＝ 絵、1 ＝ 宛名
  /* 消印：上から下りて、当たった時に、はがきが少ししずむ */
  let osuOff = null;
  function osu(){ if (osuOff) osuOff(); ke.classList.add('on'); osuOff = S.tween(.46, (k) => { const a = clamp(k / .38, 0, 1), b = clamp((k - .38) / .62, 0, 1), z = lerp(1.9, 1, a * a); ke.style.transform = k < 1 ? `rotate(-9deg) scale(${z.toFixed(3)})` : ''; ke.style.opacity = k < 1 ? (.15 + .85 * a * a).toFixed(2) : ''; ha.style.transform = k < 1 && b > 0 ? `translateY(${(9 * sin(b * PI) * (1 - b)).toFixed(1)}px) rotate(${(-1.3 * sin(b * PI * 2) * (1 - b)).toFixed(2)}deg)` : ''; }, (k) => k); }

  /* ---- もう一度送るまでの待ち ---- */
  let tm = 0; const sai = () => { const n = D.mat ? max(0, ceil((D.mat - Date.now()) / 1000)) : 0; bar($('.sai'), n ? `もう一度送る（あと${n}秒）` : '数字をもう一度送る'); $('.sai').disabled = n > 0; $('.mihon .utsu').disabled = D.mis >= 5; $('.mk').classList.toggle('furui', D.mis >= 5); if (!n){ clearInterval(tm); tm = 0; } };
  const matsu = (sec) => { D.mat = S.has('done') ? Date.now() + sec * 1000 : 0; clearInterval(tm); tm = D.mat ? setInterval(sai, 500) : 0; sai(); };
  function okuru(){ D.k = D.sent ? (D.k + 1) % KODO.length : D.k; D.sent = 1; D.mis = 0; kd.value = ''; bad(3, ''); bar($('.kd'), KODO[D.k].replace(/(...)/, '$1 ')); matsu(20); }

  function gamen(s, focus){
    D.s = s; S.irekae(); g.forEach((x, i) => { x.hidden = i !== s; }); $$('.dan li').forEach((x, i) => { x.className = i < s ? 'sumi' : i === s ? 'ima' : ''; if (i === s) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); });
    ke.classList.toggle('on', s >= 2); bar($('.mto'), `${half(D.v[1]).trim() || 'namae@example.com'} に届いた数字を入れてください。`); bar($('.kd'), KODO[D.k].replace(/(...)/, '$1 ')); sai();
    if (s === 3) owari(); if (focus){ const h = g[s].querySelector('h5'); if (h){ h.focus({ preventScroll:true }); toTop(S); } }
  }
  function owari(){
    const a = D.v[3].trim() || '相手';
    g[3].innerHTML = D.ato ? `<div class="dai"><h5 tabindex="-1">登録ができました</h5><p class="setsu">書きかけの1枚は、そのまま取ってあります。1枚目が0円なのは、いつ書いても同じです。</p></div><div class="ran" data-box><button type="button" class="go kaki">1枚目を書く</button></div>`
      : `<div class="dai"><h5 tabindex="-1">${esc(a)}への1枚が、できました</h5><p class="setsu">このリンクを${esc(a)}に送ってください。住所を書いてもらうと、印刷に回ります。</p></div><div class="ran" data-box><div><div class="rin"><p>hitokoto.example/tk4m</p><button type="button" class="utsu">リンクを写す</button></div><button type="button" class="tx kaki">ひとことを直す</button></div><dl><div><dt>届く日</dt><dd>きょう住所がそろえば、${nichi(...HA0, 3)}</dd></div><div><dt>書き直し</dt><dd>住所がそろうまで、何度でも</dd></div><div><dt>お金</dt><dd>0円。2枚目から、1枚220円</dd></div></dl><button type="button" class="go mou">もう1枚書く</button></div>`;
  }
  const mail = (v) => !v ? 'メールを入れてください。確認の数字を送ります。' : mailOk(v) ? '' : v.includes('@') ? '「@」の後ろを確かめてください。例：namae@example.com' : '「@」がありません。例：namae@example.com';
  const nagai = (v, t) => nagasa2(v) > NMAX ? `${nagasa2(v) - NMAX}文字へらしてください。${t}に入るのは、${NMAX}文字までです。` : '';
  const miru = [() => D.v[0].trim() ? nagai(D.v[0], '差出人') : '名前を入れてください。差出人になります。', () => mail(half(D.v[1]).trim()), () => D.v[2].length >= 8 ? '' : D.v[2] ? `あと${8 - D.v[2].length}文字足してください。` : 'パスワードを決めてください。8文字以上です。', null, () => D.v[3].trim() ? nagai(D.v[3], '宛名') : '相手の名前を入れてください。宛名になります。', () => { const n = kazu(D.v[4]); return !D.v[4].trim() ? 'ひとことを書いてください。下の書き出しも使えます。' : n > NAGA ? `${n - NAGA}文字へらしてください。はがきの左半分に入りきりません。` : D.gyo ? `${D.gyo}行へらしてください。はがきに入るのは、8行までです。` : ''; }];
  const shiraberu = (L) => { if (!S.has('done')) return true; const e = L.map((i) => miru[i]()); L.forEach((i, j) => bad(i, e[j])); const j = e.findIndex(Boolean); if (j < 0) return true; S.irekae(); const x = [inp[0], inp[1], inp[2], kd, inp[3], inp[4]][L[j]]; x.focus({ preventScroll:true }); toSee(S, x.closest('.f'), obi() + 40); toSee(S, er[L[j]]); S.say(e[j]); return false; };

  S.on('.g0', 'submit', (e) => { e.preventDefault(); if (!shiraberu([0, 1, 2])) return; okuru(); gamen(1, true); men(1); });
  S.on('.g1', 'submit', (e) => { e.preventDefault(); kakunin(); });
  S.on('.g2', 'submit', (e) => { e.preventDefault(); if (!shiraberu([4, 5])) return; D.ato = 0; gamen(3, true); men(1); });
  function kakunin(){
    const c = half(kd.value).replace(/\D/g, '');
    if (S.has('done') && (c !== KODO[D.k] || D.mis >= 5)){ if (c.length === 6) D.mis++; const n = 5 - D.mis; bad(3, D.mis >= 5 ? '5回ちがったので、この数字は使えなくなりました。新しい数字を送ってください。' : c.length < 6 ? `あと${6 - c.length}けたです。` : `数字がちがいます。いちばん新しいメールを見てください。あと\u2060${n}\u2060回試せます。`); if (D.mis >= 5){ D.mat = 0; sai(); } S.irekae(); kd.focus({ preventScroll:true }); toSee(S, kd.closest('.f').parentNode, obi() + 24); S.say(er[3].textContent); return; }
    gamen(2, true); men(1); osu(); S.say('確認できました。消印を押しました。'); clearTimeout(ftm); ftm = setTimeout(() => { if (D.s === 2 && !D.v[3] && !D.v[4] && !ima) men(0); }, S.still || !S.has('move') ? 0 : 1100);
  }
  let ftm = 0;
  inp.forEach((x, i) => { x.value = D.v[i]; S.on(x, 'input', () => { D.v[i] = x.value; const j = i > 2 ? i + 1 : i; kaku(); if (!er[j].hidden || (S.has('done') && j !== 1 && i % 3 === 0 && nagasa2(x.value) > NMAX)) bad(j, miru[j]()); }); }); [...inp.slice(0, 3), kd, ...inp.slice(3)].forEach((x, i) => { S.on(x, 'focus', () => { if (KOKO[i]) men(1); koko(KOKO[i]); }); S.on(x, 'blur', () => koko(null)); });
  S.on(inp[4], 'keyup', (e) => { if (e.key === 'Tab') toSee(S, inp[4].closest('.f'), obi() + 14); });   // 何行も書ける欄は、Tabで来ても、ブラウザが自分では送らない
  S.on(kd, 'input', () => { if (!er[3].hidden && D.mis < 5) bad(3, ''); if (half(kd.value).replace(/\D/g, '').length === 6 && D.mis < 5) kakunin(); });
  S.on('.es input', 'change', (e) => { D.e = +e.target.value; kaku(); men(0); if (!S.nar) sotto(S, card, e.target.closest('label'), 500, 8); });
  S.on(root, 'click', (e) => {
    const b = e.target.closest('button'); if (!b) return; const is = (c) => b.classList.contains(c);
    if (is('mise')){ S.irekae(); const on = inp[2].type === 'password'; inp[2].type = on ? 'text' : 'password'; bar(b, on ? 'かくす' : '見せる'); b.setAttribute('aria-pressed', String(on)); return; }
    if (is('ura')){ clearTimeout(ftm); S.irekae(); if (!S.nar) sotto(S, card, b, 0, 8); return men(1 - D.men); }
    if (is('nao')){ gamen(0, false); inp[1].focus({ preventScroll:true }); toSee(S, inp[1].closest('.f'), obi() + 40); return; }
    if (is('sai')){ okuru(); S.irekae(); kd.focus({ preventScroll:true }); toSee(S, $('.mihon'), obi() + 14); toSee(S, kd.closest('.f'), obi() + 24); S.say('新しい数字を送りました。'); return; }
    if (is('ato')){ D.ato = 1; gamen(3, true); return; }
    if (is('kaki') || is('mou')){ if (is('mou')){ D.v[3] = D.v[4] = inp[3].value = inp[4].value = ''; D.e = (D.e + 1) % EH.length; } D.ato = 0; gamen(2, true); kaku(); men(is('mou') ? 0 : 1); return; }
    if (is('utsu')){ if (b.closest('.mihon')){ kd.value = KODO[D.k]; if (D.mis < 5) kakunin(); else kd.focus({ preventScroll:true }); return; } const t = b.closest('.rin').querySelector('p').textContent; if (navigator.clipboard) navigator.clipboard.writeText(t).catch(() => {}); bar(b, '写しました'); S.say('リンクを写しました。'); return; }
    if (b.closest('.dashi')){ S.irekae(); const t = inp[4], v = D.v[4].trim(); D.v[4] = t.value = v ? v + b.textContent : b.textContent; kaku(); if (!er[5].hidden) bad(5, miru[5]()); men(1); t.focus({ preventScroll:true }); t.setSelectionRange(t.value.length, t.value.length); toSee(S, t.closest('.f'), obi() + 14); }
  });
  S.onStep(() => { er.forEach((_, i) => bad(i, '')); if (!S.has('done')){ D.mat = 0; } sai(); if (!D.te) men(D.s ? D.men : 0); });

  const mi0 = ['はな', 'hana@example.com', 'ume-to-tori', 'おばあちゃん', '梅が咲きました。日曜に、見に来てください。'];
  let dan = S.step; const azukaru = () => { if (!D.moto && D.v.some(Boolean)) D.moto = { v:D.v, s:D.s, e:D.e, k:D.k, mis:D.mis, sent:D.sent, ato:D.ato, men:D.men }; };
  S.onStep((n) => { if (n !== dan && D.moto){ clearTimeout(ftm); Object.assign(D, D.moto); D.moto = null; inp.forEach((x, i) => { x.value = D.v[i]; }); gamen(D.s); kaku(); men(D.men); } dan = n; });
  const ire = (L) => { L.forEach((i) => { D.v[i] = inp[i].value = mi0[i]; }); kaku(); };
  const zero = () => { azukaru(); clearTimeout(ftm); D.v = ['', '', '', '', '']; inp.forEach((x) => { x.value = ''; }); D.e = 0; D.mis = 0; D.k = 0; D.sent = 0; D.ato = 0; er.forEach((_, i) => bad(i, '')); gamen(0); kaku(); men(0); };
  let rt = 0, mihon = 0; S.onStep(() => { if (mihon && D.s === 0){ clearTimeout(rt); men(0); ke.classList.remove('on'); } mihon = 0; });
  S.osu = () => { clearTimeout(rt); if (D.s === 0){ mihon = 1; men(1); rt = setTimeout(() => { osu(); rt = setTimeout(() => { mihon = 0; if (D.s === 0){ men(0); ke.classList.remove('on'); } }, 760); }, 430); } else { men(1); osu(); } };
  S.kaesu = () => men(1 - D.men);
  S.namae = () => { zero(); ire([0]); men(1); };
  S.kara = () => { zero(); shiraberu([0, 1, 2]); };
  S.chigau = () => { zero(); ire([0, 1, 2]); okuru(); gamen(1); men(1); kd.value = '482931'; kakunin(); };
  S.ichimai = () => { zero(); ire([0, 1, 2, 3, 4]); D.e = 1; kaku(); gamen(2); men(1); };
  S.dekita = () => { S.ichimai(); gamen(3); };
  S.atode = () => { zero(); ire([0, 1, 2]); D.ato = 1; gamen(3); };
  kaku(); gamen(D.s); men(D.men); D.te = 1;
  return () => { clearInterval(tm); clearTimeout(ftm); clearTimeout(rt); };
}

const HK1 = [
  ['進み方', '登録、確認、1枚目、の3つ。いまどこかを、上に3つの言葉で見せる。1画面に、する事は1つ'],
  ['登録', '題「[[登録しながら、1枚目のはがきを作ります]]」、説明「[[スマホで書いたひとことを、紙のはがきにして届けます。1枚目は0円、2枚目からは1枚220円です。]]」。欄は、名前（下に「[[はがきの差出人。ふだんの呼び名で、16文字まで。]]」）、メール、パスワード（8文字以上。欄の中に「見せる」）。ボタンは「[[確認の数字を受けとる]]」'],
  ['確認', '6けたの数字の欄1つ。「メールを直す」「数字をもう一度送る」。見本なので、届いたメールの中身も画面に出す'],
  ['1枚目', '題「[[1枚目を、だれに出しますか]]」。[[絵を4つ（船・梅・山・ねこ）から選ぶ]]、[[相手の名前]]、[[ひとこと（45文字、8行まで）]]。書き出しの札は[[「元気ですか。」「ありがとう。」「会いに行きます。」]]。「今は書かずに、あとで書く」も置く'],
  ['できた後', '[[相手に送るリンク。相手が住所を書く]]。[[きょう住所がそろえば、3月5日（金）に届く]]（きょうは2027年3月2日）。書き直しは、住所がそろうまで何度でも'],
  ['はがき', '横148・縦100の割合。絵の面と、宛名の面（左半分にひとこと、右半分に切手・郵便番号のわく・相手の名前・差出人）。題の下に、面を替えるボタン「宛名の面を見る」'],
  ['つながり', '名前は差出人、絵は切手にも、確認の数字は消印になる。書いている間は、はがきのその場所を点線で囲む'],
  ['スマホ', '題、はがき、欄の順に縦1列。欄を打つ間、はがきの、いま書いている所だけが、上に付いてくる'],
];
const HK2 = [['画面の書体', 'Zen Maru Gothic。太さは700と500'], ['はがきの書体', 'Klee One 600。はがきの中だけ'], ['題', '28px（スマホ23px）'], ['欄の字', '17px。確認の数字は26pxで、字の間を広げる'], ['説明', '15px。欄の下の説明は13px'], ['はがきの字', 'はがきの幅の4.7%（ひとことが28文字か6行をこえたら4.15%、1行9文字。12pxより小さくしない）。相手の名前は6.4%、差出人は4.7%。名前が長い時は、小さくしすぎず、2行に折る']];
const HK3 = [['空色', '#b5daee。はがきと題を置く面'], ['紺', '#14305f。字と、押すボタン'], ['朱', '#d8401f。消印と郵便番号のわく、絵の中の旗や花'], ['白', '欄の段と、はがき'], ['まちがいの字', '#b92f12']];
const HK4 = [['絵4つ', '[[けむりを出す船、枝の梅と鳥、雪の山と朱の日、窓べのねこ]]。空・紺・朱・白の4色だけ。線でふち取りしない'], ['切手', '選んだ絵の小さい写し。ふちに、切り取りの穴'], ['消印', '二重の丸に「27.3.2」、右に波の線4本。朱']];
const HK5 = [['裏返り', '0.55秒。名前や相手を書く時は宛名の面、絵を選ぶ時は絵の面'], ['消印', '0.46秒。1.9倍の大きさから下り、0.17秒で当たる'], ['当たった後', 'はがきが9pxしずみ、1.3度かたむいて戻る'], ['裏に戻るまで', '消印を見せてから、1.1秒で絵の面へ']];
const HK6 = [
  ['パスワード', '打つたびに「あと3文字」、足りたら「8文字以上あります」'], ['数字がちがう', '「数字がちがいます。いちばん新しいメールを見てください。あと4回試せます。」5回ちがったら、その数字は使えなくして、新しい数字を送ってもらう。本物では、ちがった回数をサーバーで数え、送り直しても0に戻さない'],
  ['もう一度送る', '20秒待つと押せる。残りの秒を出す'], ['登録ずみのメール', '同じ文と同じ画面で進める。だれが登録しているかを、外から分からないようにする'],
  ['長いひとこと', '切らずに「3文字多いです」「2行多いです」と出し、そのままでは作れない。はがきの字も赤くする'], ['長い名前', '16文字まで。こえたら「2文字へらしてください。差出人に入るのは、16文字までです。」'], ['続けて押した時', '画面が替わってすぐの、続けて押した分は受けつけない'], ['あとで書く', '書きかけを取っておき、「1枚目を書く」だけを出す'],
];
const HKN = '登録で入れた物が、そのまま[[1枚目のはがき]]になる、会員登録と最初の案内を作ります。';

IT.hagaki = XS.item({
  cls:'mx-x-site-hagaki', name:'はがきの会員登録：入れた名前が差出人になり、確認の数字で消印が押される', en:'Sign Up and Onboarding',
  head:['はがきの会員登録', '登録と確認をすませて、1枚目を作る'],
  kata:['[[できあがっていく物]]を、画面の上に大きく1つ。これを主役にして、入力は、その下の1段にまとめる。', '登録で入れた物を、むだにしない。[[名前]]も[[絵]]も、上の物の中にすぐ表れる。', '進み具合の棒の代わりに、[[はがき]]が少しずつうまっていく。', '使い方の説明は見せず、登録が終わった時に、最初の[[1枚]]ができているようにする。'],
  tags:['会員登録', '確認の数字', '最初の案内', '入力'],
  desc:'書いたひとことを紙のはがきにして届けるサービスの、会員登録です。名前・メール・パスワードを入れると、名前が大きなはがきの差出人になり、メールに届いた6けたの数字を入れると、消印が押されます。続けて絵・相手・ひとことを選ぶと、最初の1枚ができて、相手に送るリンクが出ます。',
  html:hagakiHTML, build:hagaki,
  steps:[
    { id:'frame', now:'上に大きなはがき、下に欄。1画面でする事は1つ。', facts:HK1,
      ask:HKN + '主役は、画面の半分をこえる幅で置く[[はがき]]1枚です。左に題と説明をそえ、欄は、その下の1段に横へ並べます。登録、メールの確認、[[1枚目]]を書く、の3つが、同じ場所で順に替わります。名前を打つと差出人が、絵を選ぶと絵と切手が、すぐ[[はがき]]に入ります。登録が終わったら、使い方の説明ではなく、[[1枚目]]を書く画面へ進めます。まず灰色の線と14pxの文字だけで作ります。',
      mine:'はがき＝その人が最初に作る物（1曲目、最初の予定、最初の写真）。差出人＝登録の名前が使われる場所。',
      uses:[['ui-components/nav', 'ステッパー（進捗ステップ）', '登録・確認・1枚目の、いまいる所だけを濃くしました。', '.dan'], ['ux-writing/notices', 'はじめての案内（オンボーディング）', '説明の画面の代わりに、1枚目を作ってもらいます。', '.mi']] },
    { id:'type', now:'画面は丸い書体、はがきの中だけ、手で書いたような書体。', facts:HK2,
      ask:'画面の文字と、[[はがき]]の文字を、書体で分けます。画面は、角の丸いゴシックで、やわらかく読みやすく。[[はがき]]の中だけは、鉛筆で書いたような書体にして、「自分が書いた」感じを出してください。欄の字は大きめの17px。確認の数字は、6つを数えやすいように、もっと大きくして間を広げます。',
      mine:'手書きの書体＝その人の言葉が入る所だけ。ボタンや説明には使わない。',
      uses:[['ui-components/mobile', '入力欄の文字は 16px 以上', '欄を押した時に、スマホの画面が勝手に大きくなりません。', '.g0 .f input']] },
    { id:'color', now:'空色の面に、白いはがきが置かれた。', facts:HK3,
      ask:'空の下でポストに入れるような、明るい色にします。上の面を空色でぬり、白い[[はがき]]が目立つようにします。欄の段は白、字とボタンは紺です。朱は、郵便のしるしの色です。[[消印]]と郵便番号のわくに使い、あとは、はがきの絵の中だけにします。まちがいの文は、朱より暗い赤にして、読みやすくします。',
      mine:'空色＝できあがっていく物を置く場所の色。入力の段にはぬらない。',
      uses:[['color-typography/theory', 'コントラスト比（読みやすさ）', '朱の明るさでは小さい字が読みにくいので、まちがいの文は暗い赤にしました。', '.yubin']] },
    { id:'art', now:'4色だけの絵が入り、同じ絵が切手にもなった。', facts:HK4,
      ask:'出したくなる絵を4つ、SVG で描きます。色は、画面と同じ空・紺・朱・白だけ。ふち取りの線は引かず、色の面を重ねて、版画のように見せてください。選んだ絵は、小さくして切手にも使います。[[消印]]は、二重の丸の中に日付、右に波の線。切手に少し重ねて置きます。',
      mine:'絵を選ぶ＝最初の「自分の物」になる決めごと。色は4つまでにすると、どれを選んでも画面に合う。',
      uses:[['motion-design/hero', '木版画の美術館：4枚の版で、魚と題字が1色ずつそろう', '版画のように、少ない色の面を重ねて絵にしました。', '.omo']] },
    { id:'move', now:'はがきが裏返り、上から消印が押される。', facts:HK5, at:'.mi', show:(S) => S.osu(),
      ask:'確認が終わった合図を、[[はがき]]の上で見せます。数字が合ったら、大きな[[消印]]が上から下りてきて、切手に当たり、はがきが少しだけしずんで戻ります。それから、次に使う絵の面へ裏返ります。名前や相手を書き始めたら、宛名の面へ。絵を選んだら、絵の面へ。ボタンで替える時も、紙を返すように、同じ動きで見せてください。',
      mine:'消印＝「確かめました」の印。合格の丸、改札の穴、封ろうに替えても同じ。',
      tries:[['裏返す', (S) => S.kaesu(), '.mi'], ['名前を入れてみる', (S) => S.namae(), '.mi']],
      uses:[['motion-design/mark', '燻製小屋の焼き印：押す秒数で、しるしの濃さとにじみが変わる', '上から押しつけて、しるしを残す動きを借りました。', '.mi'], ['showcase/learn', '単語カード：紙がしなって裏返り、左右の山が高くなる', '1枚の紙の両面として、表と裏をつなげました。', '.ura']] },
    { id:'done', now:'数字のまちがい、長すぎるひとこと、あとで書く時を足した。', facts:HK6, open:(S) => S.kara(),
      ask:'途中でやめたくなる所を、先に直します。パスワードは、打つたびに、あと何文字かを出します。数字がちがう時は、どのメールを見るかと、あと何回試せるかを書いてください。「もう一度送る」は、すぐには押せなくして、残りの秒を見せます。ひとことが長い時は、勝手に切らず、何文字、何行多いかを出します。「あとで書く」を選んでも、登録はできています。',
      mine:'「あとで」の道＝急いでいる人も、登録までは終えられる。戻る所を1つ残しておく。',
      changes:[['数字ちがい', '.g1 .ran', '何を見て、あと何回か', (S) => S.chigau()], ['1枚目を書く', '.g2 .ran', '書いた物が、はがきにすぐ入る', (S) => S.ichimai()], ['できた', '.g3 .ran', '相手に送るリンクと、届く日', (S) => S.dekita()], ['あとで書く', '.g3 .dai', '登録だけで終えても、困らない', (S) => S.atode()]],
      tries:[['空のまま進む', (S) => S.kara()]],
      uses:[['ui-components/input', '認証コード入力（OTP）', '6けたは1つの欄にまとめ、写して貼れるようにしました。', '.ran'], ['security/auth', 'メールアドレスの確認', '本人のメールと分かってから、登録を終わらせます。', '.ran'], ['motion/state', '入力エラー（震え＋メッセージ）', '震えは使わず、欄のわくと、すぐ下の文だけで伝えます。', '.ran']] },
  ],
  fixes:[
    ['まん中に白い箱が1つ、その中に欄が並ぶだけの、どこにでもある登録の画面になった。', '白い箱は使わないでください。この人が最初に作る[[はがき]]を、画面の半分をこえる幅で、上に大きく1枚置きます。欄はその下の1段に横へ並べ、打った字を、その場で[[はがき]]の決まった場所へ写します。'],
    ['裏返した時に、裏の字が左右逆に見えたり、両方の面が重なって見えたりする。', '表と裏を同じ場所に重ね、裏の面だけを先に Y の向きへ180度回しておきます。両方に「backface-visibility: hidden」、親に「transform-style: preserve-3d」を付け、回すのは親だけにしてください。'],
  ],
  recipe:[['組み方', '上は空色で、左296pxに題、右にはがき。下は白い段に、欄を横1列'], ['はがき', '画面の半分をこえる幅、2度かたむけ、下の段に少し重ねる'], ['裏返り', '0.55秒、cubic-bezier(.4, .05, .2, 1)'], ['消印', '1.9倍から1倍へ、0.17秒。9度かたむける'], ['書体', '画面は Zen Maru Gothic、はがきは Klee One']],
  reduce:'はがきは、すぐに裏の面へ替わります。消印は、下りてくる動きなしで付きます。',
  prompt:`${HKN}HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：上の空色の面に、画面の半分をこえる幅のはがきを1枚置いて主役にし、左に題と説明。その下の白い段に、欄を横1列。登録、メールの確認、1枚目を書く、できた、の順に、同じ場所で替わる。
・動き：確認の数字が合うと、大きな消印が上から下りて切手に当たる。はがきは、書く欄に合わせて裏返る。
・終わり方：最初の1枚ができていて、相手に送るリンクが出る。
・押した後：結果の文、直す欄、焦点の移った先が、画面の外や上の帯の裏に出る時は、見える所まで送る。
・続けて押した時：画面やボタンが入れかわってから0.35秒の間に来た押しは、受けつけない（次の画面のボタンを、まちがえて押させない）。
・入れない物：まん中の白い箱、影、紫のグラデーション、使い方の説明を何枚もめくらせる画面、紙ふぶき。
【中身】
${XS.list(HK1)}
【文字】
${XS.list(HK2)}
【色】
${XS.list(HK3)}
【絵】SVG で描く
${XS.list(HK4)}
【動き】
${XS.list(HK5)}
【状態】
${XS.list(HK6)}`,
  codeLabel:'コード（いちばん小さい形。見本の絵や画面は入っていません）',
  code:`<!-- このまま .html として保存すると動く。名前が差出人になり、数字が合うと消印が押される所だけの、いちばん小さい形 -->
<style>
  body{ margin:0; padding:24px; background:#b5daee; color:#14305f; font:16px/1.7 sans-serif; }
  .ha{ max-width:560px; perspective:1600px; }
  .card{ position:relative; aspect-ratio:148 / 100; transform-style:preserve-3d; transition:transform .55s cubic-bezier(.4, .05, .2, 1); }
  .card.ura{ transform:rotateY(180deg); }
  .men{ position:absolute; inset:0; padding:20px; box-sizing:border-box; background:#fff; backface-visibility:hidden; }
  .e{ background:linear-gradient(#a8d3ea 62%, #14305f 62%); border:12px solid #fff; }
  .ate{ transform:rotateY(180deg); }          /* 裏の面だけ、先に回しておく */
  #sashi{ position:absolute; right:20px; bottom:16px; width:58%; text-align:right; font-size:clamp(13px, 4.4vw, 22px); line-height:1.3; line-break:loose; overflow-wrap:anywhere; }   /* 長い名前は、小さくせず2行に折る */
  #keshi{ position:absolute; right:8%; top:8%; display:grid; place-items:center; width:clamp(64px, 22vw, 96px); aspect-ratio:1; font-size:clamp(14px, 4.4vw, 20px); color:#d8401f; border:4px double; border-radius:50%; opacity:0; rotate:-9deg; }
  input, button{ min-height:48px; padding:0 12px; font:inherit; box-sizing:border-box; } label{ display:block; margin-top:16px; }
  @media (prefers-reduced-motion:reduce){ .card{ transition:none; } }
</style>
<div class="ha"><div class="card" id="card"><div class="men e"></div>
  <div class="men ate"><span id="keshi">27.3.2</span><span id="sashi"></span></div></div></div>
<label>名前（16文字まで）<br><input id="na" maxlength="16" autocomplete="nickname"></label>
<label>6けたの数字（見本は 482913）<br><input id="kazu" inputmode="numeric" autocomplete="one-time-code"></label>
<p id="hen" role="status"></p><button id="kaesu">裏返す</button>
<script>
const men = (ura) => card.classList.toggle('ura', ura);
na.onfocus = () => men(true);
na.oninput = () => { sashi.textContent = na.value.trim() ? na.value.trim() + 'より' : ''; };
kaesu.onclick = () => men(!card.classList.contains('ura'));
kazu.oninput = () => {
  const c = kazu.value.normalize('NFKC').replace(/[^0-9]/g, '');   // 全角でも、間が空いていても読む
  if (c.length < 6){ hen.textContent = 'あと' + (6 - c.length) + 'けた'; return; }
  if (c !== '482913'){ hen.textContent = '数字がちがいます。いちばん新しいメールを見てください。'; return; }
  hen.textContent = '確認できました。'; kazu.readOnly = true; men(true); keshi.style.opacity = 1;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  keshi.animate([{ scale:1.9, opacity:.15 }, { scale:1, opacity:1 }], { duration:170, easing:'ease-in' });
  document.querySelector('.ha').animate([{ translate:'0 0' }, { translate:'0 9px', rotate:'-1.3deg' }, { translate:'0 0' }], { duration:290, delay:170, easing:'ease-out' });
};
</script>`,
});

/* ---------- かど（読み物サイトのトップと記事） ---------- 題字と見出しを縦に組んだ紙面。記事の長さを線の数で見せ、読んだ所まで線が赤くなる。字の大きさを変えても、読んでいた行は動かない */
const KD0 = [2027, 11, 9], BUN2 = ['食べもの', '直す', '町を動かす'], JI = [16, 18, 22];
const YOMI = [   // b = 分類, d = 何日前, t = 題（縦に組む時の切れ目は /）, s = はじめの文, h = 本文（# は小見出し）
  { b:0, d:0, t:'午前4時の豆腐屋は、/水の音から始まる', s:'坂下町の角に、夜明け前から明かりがつく店がある。豆が水を飲む音を聞いて、その日の仕事を決める人がいる。', yo:'豆がひと晩水を飲む。にがりを入れて2分、さわらずに待つ。店をしめた後、明日の豆に水をはる音で終わる', h:['坂下町の角に、一軒だけ、夜明け前から明かりがつく店がある。午前4時。戸を開けて最初に聞こえるのは、話し声でも、機械の音でもない。水の音だ。', '店主の水野たえさんは、長ぐつのまま床を流し、それから大豆の桶をのぞく。ゆうべ水につけた豆が、倍よりも重くなっている。「豆がどれだけ水を飲んだかで、今日の仕事が決まるの」', '#冬の豆は、よく眠る', '豆を水につける時間は、毎日ちがう。夏は8時間ほど、冬は15時間をこえる日もある。寒い夜は、豆が水を飲むのに時間がかかるからだ。水野さんは、これを「冬の豆は、よく眠る」と言う。', '目安は、豆を2つに割って決める。割った面が平らなら、ちょうどよい。まん中がくぼんでいれば、まだ早い。親指のつめで割る小さな音が、暗い店にひびく。', '#さわらない2分', 'すりつぶした豆を煮て、しぼる。白い湯気の向こうで、豆乳と、おからに分かれる。ここまでは、機械が手つだってくれる。けれど、にがりを入れる所だけは、30年、人にまかせたことがない。', '木のへらを1回、底から大きく返して、止める。その中へ、にがりを落とす。あとは、さわらない。「まぜたくなるのを、がまんする。豆腐を作るのは、その2分だけ」', '静かな2分の後、水面がゆっくりと割れて、白い雲のようなかたまりが浮いてくる。水野さんは、ようやく息をはいた。', '#最初のお客さんは、5時40分', '型に入れ、重しをのせ、水に放す。切り分けるころ、シャッターの下から、自転車の前輪が見えた。新聞配達の帰りの人が、毎朝きぬを1丁買っていく。あいさつは「今日は固い?」「今日はやわらかい」。それだけだ。', '7時になると、学校へ行く子どもが、店の前のみぞの水を飛びこえていく。水野さんが4時に流した水だ。道のはしを光りながら下って、坂の下の川へ入る。', '「店をしめた後に、いちばん好きな時間がある」と水野さんは言う。夜8時、洗った桶に新しい水をはり、明日の豆を入れる。ざあっという音が、しばらくして、ぽつ、ぽつ、という小さな音に替わる。豆が、水を飲み始めた音だ。'] },
  { b:1, d:3, t:'時計屋が、時計を/合わせない理由', yo:'直した41個を1週間合わせず、進み方のくせを見る。正しい時刻は、窓の外の学校の時計', h:['その店には、時計が41個ある。どれも動いているのに、どれも少しずつ、ちがう時刻を指している。', '直した時計は、一度だけ合わせて、あとは1週間さわらない。進むのか、おくれるのか。そのくせを見るためだ。「毎朝合わせてしまうと、どの子が病気か、分からなくなる」と、店主は言う。', '壁の下に、細長いノートがある。「7番、1日に20秒おくれ」「23番、寒い朝だけ止まる」。41個ぶんの行が、毎朝ひとつずつふえていく。', '1週間で、くせはたいてい決まる。20秒おくれる時計は、中のねじを、髪の毛1本ぶんだけ回す。それからまた、1週間待つ。急いで直した時計は、急いで返ってくるのだそうだ。', '困るのは、昼ごはんの時刻を決められないことだ。「だいたい全部が12時を過ぎたら、食べます」', '正しい時刻をたずねると、店主は壁ではなく、窓の外を指した。向かいの学校の時計が、ちょうど鳴るところだった。'] },
  { b:2, d:5, t:'渡し船の船長は、/川の色で休みを決める', yo:'川が緑なら船を出し、茶色なら休む。間の色の朝は、流れてくる物を数えて決める。休みの印は黄色い旗', h:['対岸まで120メートル。橋ができた後も、朝と夕方だけ、渡し船が残った。乗るのは、自転車の高校生と、買い物帰りの人だ。', '船長は、天気予報より先に川を見る。上流で雨がふると、半日おくれて、水が茶色くなる。「緑なら出す。茶色なら休む。間の色の日が、いちばんむずかしい」', '#間の色の朝', 'その朝の川は、うすい緑に、茶色の筋が何本かまじっていた。船長は岸に立ち、流れてくる物を数える。木の葉なら出す。枝が3本つづいたら、やめる。', '10分たって、葉が2枚と、だれかの帽子が流れてきた。船長は帽子を棒ですくい、それからエンジンをかけた。', '船着き場の柱には、細い線が何本もきざんである。いちばん上の線は、船長が小学生だった年の、水の高さだ。いまの背たけでも、手をのばさないと届かない。', '#行きは3分、帰りは4分', '船は、まっすぐには進まない。流れの上へ向かって出て、まん中で横を向き、あとは川に押してもらう。同じ所を渡っているのに、行きと帰りで、かかる時間がちがう。', '乗った人は、あまり話さない。高校生は単語帳を開き、買い物帰りの人は、ねぎの先が水にぬれないように、袋を高く持つ。', '休みの日は、船着き場に黄色い旗が立つ。それを見た高校生は、あきらめて、2キロ先の橋へ向かってペダルをふむ。', '「旗を立てるのは、5秒で終わる。決めるのに、30分かかる」と船長は言った。旗のぬのは、船長が自分でぬった物だ。'] },
  { b:0, d:8, t:'定食屋の黒板は、/11時20分に消される', yo:'朝の「さば」を消し、昼に届いた魚へ書きなおす。常連は11時25分に来る', h:['朝の黒板には「さば」と書いてある。それが11時20分になると、消される。港から、昼の魚が届く時刻だからだ。', '「さばのつもりで来た人には悪いけど、もっといいのが来たら、そっちを出したい」。主人は、ぬれた布で字をふき、「いわし」と書きなおす。', '常連は、11時25分に来る。黒板がかわいていないうちが、いちばん新しい。'] },
  { b:1, d:11, t:'かさを直す人は、/雨の日に休む', yo:'折れた骨のとなりも外して、指でさわる。じょうろの水で確かめてから返す', h:['かさの修理の店は、雨の日にお客さんが来ない。みんな、かさを使っているからだ。', 'いそがしいのは、晴れた次の日。骨の折れたかさが、15本ほど並ぶ。「骨は、1本だけ折れることは少ない。となりの骨が、がんばりすぎて曲がっている」', 'だから、折れていない2本も、かならず外して、さわってみる。目では見えない曲がりも、指でなぞると分かるのだという。', '直したかさは、店の中で開いて、上からじょうろで水をかける。もれなければ、できあがり。たたむ前に、もう1回だけ開く。', '「次の雨が、楽しみになるでしょう」。わたす時に、かならずそう言うことにしている。'] },
  { b:2, d:15, t:'銭湯のえんとつは、/3時に細くなる', yo:'昼の太いけむりは、わかし始めの合図。糸のように細くなると、湯は42度に近い', h:['昼の1時、銭湯のえんとつから、太いけむりが上がる。湯をわかし始めた合図だ。', '3時になると、けむりは糸のように細くなる。火が落ちついて、湯が42度に近づいたしるしだ。近所の人は、時計を見ない。けむりを見て、手ぬぐいを持つ。', '「けむりが太いうちに来た人には、もう少し待って、と言うんだ」と、かまの前の人が笑った。'] },
  { b:0, d:18, t:'パン屋の裏口に、/9時に来る人', yo:'パンの耳をにわとりに届けると、次の週に卵で返ってくる。その卵で、丸いパンを焼く', h:['朝の9時、パン屋の裏口に、軽トラックが止まる。おりてきた人は、パンを買わない。食パンの耳を、ふくろに3つ、もらって帰る。', '行き先は、町はずれの、にわとり小屋だ。40羽が、いっせいに耳をつつく。その音は、屋根に当たる雨の音に似ている。', 'お礼は、お金ではなく卵で返ってくる。次の週、軽トラックは、卵を60個積んでパン屋へもどる。からの色は、うす茶と白がまざっていて、大きさもそろわない。', 'だから、パン屋の主人は、卵をはかりにのせる。作り方の紙に書いてあるのは「卵3つ」ではなく「150グラム」だ。小さい卵の日は、4つ割る。', 'この取りかえっこは、11年つづいている。約束を書いた紙はない。大雪で車が来なかった週は、パン屋が歩いて耳を届けに行った。', 'その卵で焼いた丸いパンは、名札に「先週の耳」と書いて、棚の右はしに並んでいる。'] },
  { b:1, d:22, t:'ピアノの調律師は、/最後に窓をしめる', yo:'200本をこえる弦を、音の波を聞いて合わせる。人がすわってから、最後の1本を決める', h:['調律は、2時間かかる。88のけんばんの奥に、弦が200本よりも多くある。1本ずつ、張りを直していく。', '家の人は、となりの部屋で本を読んでいる。同じ音ばかりが30分つづくので、たいてい、とちゅうで眠ってしまう。', '#波を数える', '同じ高さの弦を2本いっしょに鳴らすと、わずかなちがいが「うわん、うわん」という波になる。調律師は、その波を数える。1秒に3回が、2回になり、1回になり、やがて消える。', 'ぴたりと合わせる音もあれば、わざと少しだけ、波を残す音もある。全部をぴたりにすると、どこか1か所に、ずれが集まってしまうからだ。', '夏と冬では、同じピアノでも音がちがう。木が水気をすうと、弦を引く力が変わる。だから、年に1回、同じ月に来る。この家は、今年で9回目になる。', '#最後の1本', 'けんばんを見れば、よく弾く所が分かる。まん中の右が、少しだけつるつるしている。「お子さん、小指が強くなりましたね」。母親は、おどろいて笑う。', '全部が終わると、調律師は立ち上がり、窓をしめる。カーテンを引き、家の人に「いつもの所に、すわってください」とたのむ。', '部屋の音は、人が1人すわるだけで変わる。弾く人と、聞く人がそろって、はじめて最後の1本が決まる。'] },
  { b:2, d:26, t:'郵便配達は、/坂の上から配る', yo:'下りながら配ると、どの家にも決まった時刻に着く。犬も、門の前で待っている', h:['坂下町の配達は、いちばん上の家から始まる。重いかばんで登るのは、損に見える。', '「下りながら配ると、犬に会う時間が、毎日同じになるんです」。上から配れば、信号で止まることがない。すると、どの家にも、だいたい決まった時刻に着く。', '10時12分、まん中の家の犬が、門の前に出てきた。配達の人が角を曲がったのは、その30秒後だった。'] },
];
YOMI.forEach((k) => { k.n = k.h.reduce((a, x) => a + x.length, 0); k.dai = k.t.replace('/', ''); k.s = k.s || k.h[0]; });
const jikan = (n) => { const h = max(1, round(n / 200)); return h < 2 ? '約30秒' : `約${h >> 1}分${h % 2 ? '半' : ''}`; };   // 1分に400文字。30秒きざみ
/* ---- 絵：420×280。墨・臙脂・灰・白の、2色刷り ---- */
const tokei = (x, y, r, h, m, c = 'w') => `<g transform="translate(${x} ${y})"><circle class="k" r="${r}"/><circle class="${c}" r="${r - 6}"/>${Array.from({ length:12 }, (_, i) => `<path class="${c === 'w' ? 'sk' : 'sw'}" d="M0 ${-(r - 11)}V${-(r - 11 - r * .1)}" transform="rotate(${i * 30})"/>`).join('')}<path class="${c === 'w' ? 'sk5' : 'sw5'}" d="M0 0V${-r * .46}" transform="rotate(${h * 30 + m / 2})"/><path class="${c === 'w' ? 'sk' : 'sw'}" d="M0 0V${-r * .66}" transform="rotate(${m * 6})"/></g>`;
const nami = (y, c, n = 9) => `<path class="${c}" d="M-20 ${y}${'q13 -9 26 0t26 0'.repeat(n)}"/>`;
const ESH = [
  `<rect class="k" width="420" height="280"/><path class="g" d="M210 44L352 236H68Z" opacity=".34"/><path class="sw" d="M210 0V30"/><path class="e" d="M176 52C178 26 242 26 244 52Z"/><circle class="w" cx="210" cy="54" r="9"/><path class="e" d="M78 186H342L322 270H98Z"/><path class="sk" d="M88 224H332M130 186L140 270M185 186L188 270M236 186L232 270M290 186L280 270"/><ellipse class="w" cx="210" cy="186" rx="132" ry="27"/><ellipse class="g" cx="210" cy="187" rx="118" ry="21"/><path class="sw5" d="M118 187a92 14 0 0 0 184 0M148 184a62 9 0 0 0 124 0"/><path class="w" d="M172 126L236 116L262 130V164L198 176L172 160Z"/><path class="g" d="M172 126L198 140V176L172 160Z"/><path class="sk" d="M172 126L236 116L262 130L198 140ZM198 140V176"/><g class="sw"><path d="M52 24V92M72 60V140M344 40V122M386 12V70M334 84V146M96 10V44"/></g>`,
  `<rect class="g" width="420" height="280"/>${tokei(96, 98, 70, 10, 8)}${tokei(236, 70, 46, 7, 52)}${tokei(340, 108, 62, 3, 24, 'e')}${tokei(188, 196, 54, 1, 41)}${tokei(66, 226, 38, 5, 15)}${tokei(300, 226, 40, 11, 33)}${tokei(388, 226, 30, 8, 2)}`,
  `<rect class="e" width="420" height="280"/><circle class="w" cx="318" cy="82" r="44"/><path class="k" d="M0 132Q70 96 150 122T300 116T420 104V150H0Z"/><rect class="g" y="148" width="420" height="132"/>${nami(172, 'sw5')}${nami(206, 'sw5')}<path class="k" d="M62 182H322Q314 226 268 228H122Q80 226 62 182Z"/><path class="w" d="M78 194H308L304 204H84Z"/><path class="sk5" d="M266 58L330 250"/><path class="k" d="M236 182V128Q238 106 256 106T276 130V182Z"/><circle class="w" cx="257" cy="90" r="15"/><path class="k" d="M234 84H280L270 70H246Z"/><path class="sk5" d="M262 122L284 116"/><path class="k" d="M128 182V150Q130 136 142 136T156 150V182Z"/><circle class="w" cx="142" cy="124" r="11"/><path class="k" d="M131 122Q142 106 153 122Z"/>${nami(240, 'sk')}${nami(264, 'sw5')}`,
  `<rect class="w" width="420" height="280"/><rect class="g" y="208" width="420" height="72"/><path class="e" d="M70 16H350V212H70Z"/><rect class="k" x="84" y="30" width="252" height="168"/><path class="sw" d="M108 64H172M108 84H150" opacity=".55"/><path class="g" opacity=".3" d="M112 108Q206 88 312 104Q322 138 310 176Q204 164 116 180Q104 144 112 108Z"/><path class="w" d="M150 138Q198 100 252 132L282 112V164L252 146Q198 176 150 138Z"/><circle class="k" cx="174" cy="134" r="4"/><path class="sk" d="M194 122Q202 138 194 154M216 124L230 124M212 138H238M216 150H230"/><path class="w" d="M250 188H282V200H250Z"/><path class="e" d="M296 176H352V204H296Z"/><path class="g" d="M296 200H352V212H296Z"/><path class="k" d="M20 236H150L140 256H30Z"/><path class="w" d="M34 236Q84 208 136 236Z"/>`,
  `<rect class="w" width="420" height="280"/><g transform="rotate(-14 210 140)"><path class="sk9" d="M206 140V232Q206 258 228 258T250 236"/><path class="e" d="M58 148C64 74 126 32 206 32C270 32 316 58 332 104L324 176Q304 136 280 148Q243 120 206 148Q169 120 132 148Q95 120 58 148Z"/><path class="k" d="M206 32C168 58 138 100 132 148Q169 120 206 148Z"/><path class="sk" d="M206 32V148M206 32C244 58 274 100 280 148"/><path class="sk5" d="M206 34V14M296 62L362 88L340 134"/><circle class="k" cx="362" cy="88" r="7"/></g><path class="sk5" d="M52 34L44 58M84 14L76 38M30 190L22 214M66 226L58 250M334 214L326 238M384 176L376 200M396 34L388 58"/>`,
  `<rect class="g" width="420" height="280"/><path class="k" d="M286 58C250 26 214 60 176 34S96 44 60 12L52 0H200C230 16 262 4 288 34Z"/><path class="e" d="M272 58H314L322 232H264Z"/><path class="w" d="M271 84H315L316 100H270ZM269 126H317L318 142H268Z"/><path class="k" d="M20 184L116 120L212 184ZM196 214L304 160L412 214Z"/><path class="w" d="M36 184H196V280H36ZM212 214H396V280H212Z"/><path class="e" d="M74 206H158V280H74Z"/><path class="w" d="M116 220a15 15 0 1 1 -.1 0M100 256q16 -10 32 0"/><path class="sk" d="M116 206V280M232 232H262V256H232ZM276 232H306V256H276ZM346 232H376V256H346Z"/>`,
  `<rect class="k" width="420" height="280"/><path class="w" d="M118 176C96 120 120 84 150 78C152 52 190 46 198 74L214 86L198 96C200 122 224 128 262 118C296 108 306 84 322 78C336 130 318 206 244 214H176C146 212 126 200 118 176Z"/><path class="e" d="M150 72C140 52 156 44 162 54C164 38 182 38 182 52C194 44 202 56 192 68ZM190 96Q202 98 196 114Q184 110 190 96Z"/><circle class="k" cx="174" cy="76" r="4.500"/><path class="sk" d="M176 150Q214 184 262 150M190 166Q218 188 248 168"/><path class="se" d="M204 214V244M190 246H220M240 214V244M226 246H256"/><g transform="translate(46 208) rotate(-12)"><path class="e" d="M0 12Q-6 -8 16 -8H54Q74 -8 68 12V50H0Z"/><path class="g" d="M7 14Q4 0 18 0H50Q62 0 60 14V43H7Z"/></g><g transform="translate(320 214) rotate(14)"><path class="e" d="M0 12Q-6 -8 16 -8H54Q74 -8 68 12V50H0Z"/><path class="g" d="M7 14Q4 0 18 0H50Q62 0 60 14V43H7Z"/></g>`,
  `<rect class="e" width="420" height="280"/><g transform="rotate(-14 210 140)">${Array.from({ length:12 }, (_, i) => `<rect class="w" x="${-60 + i * 46}" y="96" width="43" height="230"/>`).join('')}${[0, 1, 3, 4, 5, 7, 8, 10].map((i) => `<rect class="k" x="${-60 + i * 46 + 30}" y="96" width="28" height="128"/>`).join('')}<rect class="k" x="-80" y="70" width="620" height="28"/></g><g transform="translate(300 34) rotate(24)"><path class="sk9" d="M-22 0V66Q-22 92 0 92T22 66V0M0 92V166"/></g>`,
  `<rect class="w" width="420" height="280"/><path class="g" d="M0 280V210L120 178L250 116L420 40V280Z"/><path class="k" d="M0 280V244L140 208L270 146L420 74V96L276 168L146 230L30 260V280Z"/>${[[24, 176, 58, 'e'], [116, 142, 54, 'k'], [214, 92, 54, 'e'], [312, 40, 58, 'k']].map(([x, y, w, c]) => `<path class="w" d="M${x} ${y}H${x + w}V${y + 54}H${x}Z"/><path class="${c}" d="M${x - 8} ${y}L${x + w / 2} ${y - 28}L${x + w + 8} ${y}Z"/><path class="sk" d="M${x} ${y}V${y + 50}M${x + w} ${y}V${y + 34}M${x + w / 2 - 8} ${y + 14}h16v16h-16z"/>`).join('')}<g transform="translate(226 184) rotate(-26)"><circle class="wk" cx="-26" cy="0" r="17"/><circle class="wk" cx="34" cy="0" r="17"/><path class="sk5" d="M-26 0L-6 -26H22L34 0M-6 -26L6 0L22 -26M22 -26L26 -38"/><path class="e" d="M-40 -46H-12V-24H-40Z"/><path class="k" d="M-12 -30L0 -66Q10 -76 18 -62L28 -40L22 -36L10 -52L4 -30Z"/><circle class="w" cx="14" cy="-80" r="11"/><path class="k" d="M2 -82Q14 -100 28 -80Z"/></g><path class="e" d="M356 196H396V252H356Z"/><path class="w" d="M362 206H390V213H362Z"/>`,
];
const eK = (i) => `<svg viewBox="0 0 420 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ESH[i]}</svg>`;
const hon = (i) => { const n = max(3, round(YOMI[i].n / 50)); return `<span class="hon" aria-hidden="true">${Array.from({ length:n }, (_, j) => `<i${j === n - 1 ? ' class="o"' : ''}></i>`).join('')}</span>`; };   // 線1本 ＝ 50文字
const tate = (s) => s.split('/').map((l) => `<span>${l.replace(/\d+/g, (d) => `<i>${d}</i>`)}</span>`).join(''), yoko2 = (s) => s.split('/').map((l) => `<span>${l}</span>`).join('');
const kiji = (i) => { const k = YOMI[i]; return `<button type="button" class="ki" data-i="${i}"><span class="pic">${eK(i)}</span><b class="kt">${yoko2(k.t)}</b><span class="mt">${hon(i)}<span>${BUN2[k.b]}<br>${jikan(k.n)}</span></span></button>`; };
const kadoHTML = `
<div class="top"><header class="dai" data-box><h3><span>か</span><span>ど</span></h3><p class="an">町の角の、小さな仕事を読む</p><p class="hiz">2027年${nichi(...KD0)}</p></header>
  <section class="ichi" data-box aria-label="今週の1本"><button type="button" class="ki1" data-i="0"><b class="ti">${tate(YOMI[0].t)}</b><span class="pic" data-pic="夜明け前の豆腐屋">${eK(0)}</span><span class="li">${YOMI[0].s.replace('夜明け前', '夜\u2060明け前')}</span><span class="mt">${hon(0)}<span>${BUN2[0]}<br>${jikan(YOMI[0].n)}</span></span><span class="yo"><output>読む</output></span></button></section>
  <section class="hoka" data-box aria-label="ほかの記事"><div class="saga"><h5>ほかの8本</h5><div class="bu" role="radiogroup" aria-label="分類">${['すべて', ...BUN2].map((n, i) => `<label><input type="radio" name="ID-b" value="${i - 1}"><span>${n}<small>${i ? YOMI.filter((k, j) => j && k.b === i - 1).length : YOMI.length - 1}</small></span></label>`).join('')}</div><p class="sg"><label for="ID-q">言葉でさがす</label><input id="ID-q" type="search" autocomplete="off" enterkeyhint="search"></p></div>
    <p class="han"><span class="hon" aria-hidden="true"><i class="aka"></i><i class="aka"></i><i></i><i></i></span><span>線の束は、記事の長さ（1本が50文字）。読んだ所まで、赤くなります。</span></p>
    <p class="nan"><output></output></p><ul class="nar">${YOMI.map((_, i) => `<li data-i="${i}"${i ? '' : ' hidden'}>${kiji(i)}</li>`).join('')}</ul><div class="nashi" hidden></div></section></div>
<article class="yomu" data-box tabindex="-1" hidden></article>
<footer>「かど」と、出てくる町・店・人は、すべて架空です。</footer>`;

function kado(S){
  font('Kaisei+Tokumin:wght@800&family=Zen+Old+Mincho:wght@400;700');
  const { $, $$, data:D } = S, root = S.root; ids(S); mamoru(S); if (!D.y) Object.assign(D, { y:YOMI.map(() => 0), b:-1, q:'', j:1, i:-1 });   // y ＝ どこまで読んだか（0〜1）
  const bar = (o, n) => { if (o.textContent !== n) o.textContent = n; }, li = $$('.nar li'), q = $('.sg input'), yo = $('.yomu'), top = $('.top');
  const nuru = (e, k) => { const L = e.querySelectorAll('i'), n = k >= .99 ? L.length : floor(k * L.length); L.forEach((x, i) => x.classList.toggle('on', i < n)); };
  const nokori = (i, k = D.y[i]) => jikan(YOMI[i].n * (1 - k)), yonda = (i) => D.y[i] >= .99;

  /* ---- 一覧：分類と言葉でしぼる ---- */
  const atari = (i) => { const w = half(D.q).trim().toLowerCase(), k = YOMI[i]; if (w) return half(k.dai + k.h.join('') + BUN2[k.b]).toLowerCase().includes(w); return i > 0 && (D.b < 0 || k.b === D.b); };
  function narabe(ugoku){
    const go = () => { li.forEach((e, i) => { e.hidden = !atari(i); }); };
    if (ugoku) flip(S, () => li.filter((e) => !e.hidden || atari(+e.dataset.i)), go, .38); else go();
    const w = half(D.q).trim(), n = li.filter((e) => !e.hidden).length; $$('.bu input').forEach((x) => { x.checked = !w && +x.value === D.b; });
    bar($('.nan output'), w && n ? `「${w}」が出てくる記事は、${n}本です。` : ''); $('.nan').hidden = !(w && n);
    const z = $('.nashi'); z.hidden = n > 0; $('.nar').hidden = !n; if (!n) z.innerHTML = `<h6>「${esc(w)}」が出てくる記事は、まだありません</h6><p>題と本文の、どちらもさがしました。この町では、次の言葉ならあります。</p><div>${['水', '音', '魚', '雨'].map((x) => `<button type="button" class="ko" data-w="${x}">${x}<small>${YOMI.filter((k) => (k.dai + k.h.join('')).includes(x)).length}</small></button>`).join('')}<button type="button" class="ko" data-w="">全部を見る</button></div>`;
    return n;
  }
  function shirushi(){ $$('.top .ki1, .top .ki').forEach((b) => { const i = +b.dataset.i, y = D.y[i]; nuru(b.querySelector('.hon'), y); b.classList.toggle('sumi', y >= .99); }); const y = D.y[0]; bar($('.yo output'), y >= .99 ? 'もう一度読む' : y > .04 ? `続きから読む（あと${nokori(0)}）` : '読む'); }

  /* ---- 記事 ---- */
  function kaku(i){
    const k = YOMI[i], L = [...YOMI.keys()].filter((j) => j !== i && !yonda(j)), rel = [...L.filter((j) => YOMI[j].b === k.b), ...L.filter((j) => YOMI[j].b !== k.b)].slice(0, 3);   // 読み終えた物は出さない
    yo.innerHTML = `<div class="ue"><button type="button" class="modo">一覧へ戻る</button><div class="ji" role="radiogroup" aria-label="文字の大きさ">${['小', '中', '大'].map((t, j) => `<label><input type="radio" name="kd-ji${uid}" value="${j}" ${j === D.j ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></div>
      <div class="hd"><h5 tabindex="-1">${yoko2(k.t)}</h5><p class="ks">${BUN2[k.b]}・${nichi(...KD0, -k.d)}・${jikan(k.n)}</p></div><div class="pic" data-pic="記事の絵">${eK(i)}</div>
      <div class="wa"><div class="sd">${hon(i)}<p><output></output></p></div><div class="hon2">${k.h.map((t) => t[0] === '#' ? `<h6>${t.slice(1)}</h6>` : `<p>${t.replace(/((?:午前|午後|夜|朝の|昼の)?\d+時(?:\d+分)?)/g, '<span class="nb">$1</span>')}</p>`).join('')}<p class="owa">（おわり）</p></div></div>
      <div class="tsugi"><h6>次に読むなら</h6>${rel.length ? `<ul>${rel.map((j) => `<li>${kiji(j)}</li>`).join('')}</ul>` : '<p><output>9本とも、読み終えました。次の号は、来週の火曜日です。</output></p>'}</div><span class="koko" aria-hidden="true"></span>`;
    $$('.tsugi .ki').forEach((b) => { nuru(b.querySelector('.hon'), D.y[+b.dataset.i]); b.classList.toggle('sumi', D.y[+b.dataset.i] >= .99); }); moji(D.j); okuri();
  }
  const moji = (j) => { D.j = j; root.style.setProperty('--ji', JI[j] + 'px'); };
  /* 読んだ所：窓の上から6割の線を、本文のどこまでが通ったか */
  let akeru = false;   // 記事を入れかえている間。前の記事を見ていた位置を、次の記事の「読んだ所」に入れない
  function okuri(){
    if (D.i < 0 || akeru) return; const h = $('.hon2').getBoundingClientRect(), k = h.height ? clamp((innerHeight * .62 - h.top) / h.height, 0, 1) : 0; if (yo.getBoundingClientRect().bottom > cover(S)) D.y[D.i] = max(D.y[D.i], k > .97 ? 1 : k);
    nuru($('.sd .hon'), k > .97 ? 1 : k); bar($('.sd output'), k > .97 ? '読み終えました' : k > .02 ? `あと${nokori(D.i, k)}` : jikan(YOMI[D.i].n));
  }
  /* 絵が、一覧の場所から記事の場所へ（戻る時は逆へ）動く。同じ3対2なので、ゆがまない */
  let eOff = null;
  function utsusu(from, to, rest){
    if (eOff) eOff(); if (!from || !to) return; const b = to.getBoundingClientRect(), z = from.width / b.width; if (!b.width || from.bottom < 0 || from.top > innerHeight) return; to.style.zIndex = 3; to.style.transformOrigin = '0 0';
    eOff = S.tween(.46, (k) => { to.style.transform = k < 1 ? `translate(${((from.left - b.left) * (1 - k)).toFixed(1)}px,${((from.top - b.top) * (1 - k)).toFixed(1)}px) scale(${lerp(z, 1, k).toFixed(4)})` : ''; rest.forEach((e) => { e.style.opacity = k < 1 ? clamp(k * 2 - 1, 0, 1).toFixed(2) : ''; }); if (k >= 1) to.style.zIndex = ''; }, MX.ease.inOutCubic);
  }
  let modoY = 0;
  function hiraku(i, src, sc = true){
    const from = src && src.querySelector('.pic').getBoundingClientRect(); if (D.i < 0) modoY = root.getBoundingClientRect().top; S.irekae(); const y0 = D.y[i]; akeru = true; D.i = i; kaku(i); top.hidden = true; yo.hidden = false;
    if (sc) toTop(S); akeru = false; utsusu(from, yo.querySelector('.pic'), [$('.hd'), $('.wa'), $('.tsugi')]); if (sc) $('.hd h5').focus({ preventScroll:true });
    if (sc && y0 > .04 && y0 < .97 && S.has('done')){ const h = $('.hon2').getBoundingClientRect(); window.scrollBy({ top:h.top + h.height * y0 - innerHeight * .62, behavior:'instant' }); const p = [...$('.hon2').children].find((e) => e.getBoundingClientRect().bottom > innerHeight * .5); if (p) koko(p.getBoundingClientRect().top, parseFloat(getComputedStyle(p).lineHeight)); S.say('前に読んだ所から始めます。'); }
    okuri();
  }
  function modoru(sc = true){
    if (D.i < 0) return; const i = D.i, from = yo.querySelector('.pic').getBoundingClientRect(); okuri(); D.i = -1; S.irekae(); yo.hidden = true; top.hidden = false; shirushi(); const b = i ? li[i].querySelector('.ki') : $('.ki1'), nai = i && li[i].hidden;
    if (sc && !(modoY > cover(S))) window.scrollBy({ top:root.getBoundingClientRect().top - modoY, behavior:'instant' });
    if (sc){ const t = nai ? $('.saga') : b, r = t.getBoundingClientRect(); if (r.top > innerHeight - 60 || r.bottom < cover(S) + 60) toSee(S, t); }   // 開いた所と、戻る記事がちがう時は、画面の外のことがある
    utsusu(from, b.querySelector('.pic'), []); if (sc) (nai ? $('.bu input:checked') || q : b).focus({ preventScroll:true });   // 「次に読むなら」から、しぼりこみの外の記事へ進んだ時
  }
  /* 文字の大きさ：窓のまん中の行を覚え、替えた後に、同じ高さへ戻す */
  function gyo(){
    const h = $('.hon2').getBoundingClientRect(), y = clamp(innerHeight * .46, cover(S) + 40, innerHeight - 40), x = h.left + 6; if (h.top > y) return null; if (h.bottom < y) return $('.tsugi');   // 本文の下を見ている時は、「次に読むなら」を動かさない
    let r = null; if (document.caretPositionFromPoint){ const c = document.caretPositionFromPoint(x, y); if (c){ r = document.createRange(); r.setStart(c.offsetNode, c.offset); } } else if (document.caretRangeFromPoint) r = document.caretRangeFromPoint(x, y);
    if (!r || !$('.hon2').contains(r.startContainer) || r.startContainer.nodeType !== 3) return null; r.setEnd(r.startContainer, min(r.startContainer.length, r.startOffset + 1)); return r;
  }
  let kOff = null; function koko(y, h){ const e = $('.koko'); if (!e) return; const b = $('.hon2').getBoundingClientRect(), r = root.getBoundingClientRect(); e.style.left = b.left - r.left - (S.nar ? 9 : 16) + 'px'; e.style.top = y - r.top + 'px'; e.style.height = h + 'px'; e.style.opacity = 1; clearTimeout(kOff); kOff = setTimeout(() => { e.style.opacity = 0; }, 1500); }
  let jOff = null, mae = null;   // mae ＝ 前に覚えた字と、その高さ。読む人がページを動かしていなければ、続けて替えても同じ字を使う
  function kaeru(j){
    if (jOff) jOff(); if (!mae || !yo.contains(mae.g.startContainer || mae.g) || abs(mae.g.getBoundingClientRect().top - mae.y) > 3){ const n = gyo(); mae = n && { g:n, y:n.getBoundingClientRect().top }; }
    const g = mae && mae.g, a = JI[D.j], b = JI[j], y0 = mae && mae.y; D.j = j;
    const awase = () => { if (!g) return; const d = g.getBoundingClientRect().top - y0; if (abs(d) > .5) window.scrollBy({ top:d, behavior:'instant' }); };
    jOff = S.tween(.32, (k) => { root.style.setProperty('--ji', (k >= 1 ? b : lerp(a, b, k)).toFixed(2) + 'px'); awase(); if (g && g.startContainer){ const r = g.getBoundingClientRect(); koko(r.top - 5, r.height + 10); } if (k >= 1) okuri(); });
    S.say(`文字を「${'小中大'[j]}」にしました。`);
  }

  S.on('.bu input', 'change', (e) => { D.b = +e.target.value; D.q = q.value = ''; narabe(true); sotto(S, li.find((x) => !x.hidden), e.target.closest('label')); S.say(`${D.b < 0 ? 'すべて' : BUN2[D.b]}。${li.filter((x) => !x.hidden).length}本。`); });
  let sT = 0; S.on(q, 'input', () => { D.q = q.value; const n = narabe(true); clearTimeout(sT); sT = setTimeout(() => S.say(n ? `${n}本あります。` : 'ありません。'), 600); });
  S.on(root, 'click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) return hiraku(+b.dataset.i, b); if (b.classList.contains('modo')) return modoru(); if ('w' in b.dataset){ S.irekae(); D.q = q.value = b.dataset.w; if (!D.q) D.b = -1; narabe(true); q.focus({ preventScroll:true }); toSee(S, q.closest('.sg')); } });
  S.on(root, 'keydown', (e) => { if (e.key === 'Escape' && D.i >= 0) modoru(); });   // Escでも一覧へ。本物のサイトでは、history.pushState と popstate も使い、ブラウザの「戻る」でも閉じる
  S.on(root, 'change', (e) => { if (e.target.closest('.ji')) kaeru(+e.target.value); });
  const roll = () => okuri(); window.addEventListener('scroll', roll, { passive:true }); S.offs.push(() => window.removeEventListener('scroll', roll));
  q.value = D.q; narabe(); moji(D.j); if (D.i >= 0){ kaku(D.i); top.hidden = true; yo.hidden = false; okuri(); } shirushi();

  // 読んだ所（D.y）は、その人の物。見本のために別の印を見せる間は D.moto に預かり、段階が替わったら、足した分といっしょに返す
  const MI = [.42, 1, 0, 0, 1, 0, 0, .5, 0];
  const kaesu = () => { if (!D.moto) return; D.y = D.moto.map((v, i) => D.y[i] > MI[i] ? max(v, D.y[i]) : v); D.moto = null; shirushi(); };
  const zero = () => { mihon = 0; clearTimeout(rt); if (D.i >= 0) modoru(false); kaesu(); D.b = -1; D.q = q.value = ''; narabe(); shirushi(); };
  let rt = 0; const ato = (f, t) => { clearTimeout(rt); rt = setTimeout(f, t); };
  let mihon = 0, y0 = 0, dan = S.step; const yameru = (e) => { if (!e.isTrusted) return; clearTimeout(rt); mihon = 0; }; S.on(root, 'pointerdown', yameru); S.on(root, 'keydown', yameru);   // 見本の動きの途中でさわったら、その人の操作を先に
  const tojiru = () => { mihon = 0; clearTimeout(rt); if (D.i === 0){ modoru(false); D.y[0] = y0; shirushi(); } }; S.onStep((n) => { if (mihon) tojiru(); if (n !== dan) kaesu(); dan = n; });
  S.miseru = () => { if (D.i >= 0){ const g = gyo(), r = g && g.startContainer && g.getBoundingClientRect(); if (r) koko(r.top - 5, r.height + 10); return; } y0 = D.y[0]; hiraku(0, $('.ki1'), false); D.y[0] = y0; mihon = 1; ato(tojiru, 900); };   // 記事を読んでいる時は、閉じずに、いまの行だけを示す
  S.wake = (b) => { zero(); D.b = b; narabe(true); };
  S.sagasu = (w) => { zero(); D.q = q.value = w; narabe(true); };
  S.yomikake = () => { zero(); D.moto = D.y; D.y = [...MI]; shirushi(); };
  S.moji = (j) => { if (D.i < 0){ zero(); hiraku(0, null, false); } const f = () => { const x = $$('.ji input')[j]; if (!x) return; const h = $('.hon2').getBoundingClientRect(); if (h.top > innerHeight * .4 || h.bottom < innerHeight * .6) window.scrollBy({ top:h.top - cover(S) - 70, behavior:'instant' }); x.checked = true; kaeru(j); }; if (S.has('move') && !S.still) ato(f, 500); else f(); };
  return () => { clearTimeout(rt); clearTimeout(kOff); clearTimeout(sT); };
}

const KK1 = [
  ['題字', '「[[かど]]」、そえる文「[[町の角の、小さな仕事を読む]]」、2027年11月9日（火）。架空の坂下町の、仕事の読み物'],
  ['記事9本（分類・字数）と、本文の要点。字数に合わせ、短い段落で書く', YOMI.map((k, i) => `[[${k.dai}]]（${i ? '' : '今週の1本。'}${BUN2[k.b]}・約${round(k.n / 10) * 10}字）：[[${k.yo}]]`)],
  ['はじめの文', `今週の1本だけ、絵の下に「[[${YOMI[0].s}]]」と、ボタン「読む」`],
  ['一覧の組み方', '右はしに縦の題字、その左に縦の見出しと大きな絵。下に「ほかの8本」を4列で'],
  ['選び方', `8本のすぐ上に、分類「${['すべて 8', ...BUN2.map((n, j) => `${n} ${YOMI.filter((k, i) => i && k.b === j).length}`)].join('・')}」と、「言葉でさがす」の欄。題と本文の両方からさがす`],
  ['記事の組み方', '左に線の束と残りの時間（終わりは「読み終えました」）、右に本文（1行37字まで）。終わりに「次に読むなら」を3本。上に「一覧へ戻る」と、文字の大きさ小・中・大'],
  ['長さの印', '細い横線の束。読む時間は1分に400文字、30秒きざみ（例「約1分半」）。8本のすぐ上に「[[線の束は、記事の長さ（1本が50文字）。読んだ所まで、赤くなります。]]」'],
  ['スマホ', '題字は横にして上へ。1本目だけ縦の見出しを残し（横の前文が1行12字より短くなる幅では、前文も縦に）、8本は絵を左に置いた1列。本文は左にそろえる'],
];
const KK2 = [['見出し', 'Kaisei Tokumin 800。題字104px、1本目44px、記事の題42px、一覧18px'], ['本文', 'Zen Old Mincho 400。18px、行の高さ2.05'], ['そえる字', '13px。分類・日付・読む時間'], ['スマホ', '題字50px、1本目30px、記事の題25px']];
const KK3 = [['紙', '#ffffff。生成りにはしない'], ['墨', '#1d1b1a。字と、線と、「読む」のボタン'], ['臙脂（えんじ。暗い赤）', '#9b1c31。題字、読んだ所の線、選んでいる物'], ['そえる字', '#5c5751']];
const KK4 = [['絵9枚', '[[桶の豆腐、ばらばらの時刻の時計、渡し船、魚と黒板、骨の折れたかさ、銭湯のえんとつ、パンの耳とにわとり、けんばん、坂を下る自転車]]。墨・臙脂・灰 #dedbd6・白の4つだけ。縦2・横3の割合']];
const KK5 = [['文字の大きさ', '16・18・22px を0.32秒でつなぐ。その間ずっと、読んでいた行を同じ高さに保つ。続けて替えても、覚えた字は同じ'], ['行の印', '左はしに臙脂の縦線。1.5秒で消える'], ['記事を開く', '一覧の絵が、記事の絵の場所まで0.46秒で動く。戻る時は逆'], ['しぼりこみ', '残る記事が、0.38秒で新しい場所へ動く']];
const KK6 = [
  ['読みかけ', '線の束が、読んだ所まで赤い。ボタンは「続きから読む（あと約1分）」。押すと、前の所から始まる'], ['読み終えた', '線が全部赤くなり、題の字が少しうすくなる'],
  ['さがす', '全角でも半角でも同じ。何本あったかを書く'], ['見つからない', '「[[「ラーメン」が出てくる記事は、まだありません]]」。この町にある言葉（[[水・音・魚・雨]]）を、本数といっしょに出す'],
  ['一覧へ戻る', '開く前に見ていた所へ戻る。Escのキーでも。コピーするコードと本物のサイトでは、ブラウザの「戻る」でも（history.pushState と popstate）'],
];
const KKN = '架空の町の仕事を書いた、読み物サイト「[[かど]]」の、トップと記事のページを作ります。';

IT.kado = XS.item({
  cls:'mx-x-site-kado', name:'町の読み物サイト：長さを線の数で見せ、文字を大きくしても、読んでいた行が動かない', en:'Editorial Site',
  head:['町の読み物サイト', '1本選んで、最後まで読む'],
  kata:['いちばん読んでほしい[[1本]]を、とびぬけて大きく置く。残りは同じ大きさで並べる。', '記事の[[長さ]]を、開く前に、目で見て分かる形にする。', '読んだ所は、その[[長さの印]]の中で色を変え、続きから読めるようにする。', '文字の大きさは読む人が決める。替えても、[[読んでいた行]]は動かさない。'],
  tags:['読み物', '記事', '縦書き', '文字の大きさ'],
  desc:'町の小さな仕事を書いた記事が9本ある、読み物サイトです。全部、最後まで読めます。細い線の束は記事の長さで、読んだ所まで赤くなります。記事を開いて文字の大きさを替えても、読んでいた行は、画面の同じ高さに残ります。',
  html:kadoHTML, build:kado,
  steps:[
    { id:'frame', now:'大きい1本と、同じ大きさの8本。区切りは線だけ。', facts:KK1,
      ask:KKN + '新聞の1面のように、[[1本だけ]]を大きく、残りの8本は同じ大きさの4列にします。題字と[[1本目]]の見出しは縦書き。箱は使わず、細い線だけで区切ります。どの記事にも、長さを表す[[横線の束]]を付けます。8本は、[[分類]]と言葉でしぼれます。押すと同じページの中で記事が開き、「一覧へ戻る」で元の所へ戻ります。まず灰色の箱と14pxの文字だけで作ります。',
      mine:'かど＝自分のサイトの名前。1本目＝今週いちばん読んでほしい物。線の束＝動画の分数、曲の長さ、料理の手順の数。',
      uses:[['motion-design/layout', 'たたんだ新聞を開くたび、3秒・30秒・3分の紙面になる', '読むのにかかる長さを、紙面の形で見せる考えを借りました。', '.hoka, .yomu'], ['web-design/text', '縦書き', '題字と1本目の見出しだけを縦に。数字は、寝かせずに立てました。', '.ichi, .yomu']] },
    { id:'type', now:'見出しは黒々と、本文は細く広く。', facts:KK2,
      ask:'文字だけで、読み物の顔を作ります。見出しは、線の太い所と細い所がはっきりした明朝を、いちばん太く。[[題字]]は思いきって大きく、一覧の見出しの5倍より大きくします。本文は細めの明朝で、行の間を広くとってください。1行は37字までにすると、次の行の頭を見失いません。読む時間や日付は小さくまとめます。',
      mine:'太い明朝＝読み物の顔になる書体。見出しにだけ使い、本文は読みやすい細い物に分ける。',
      uses:[['color-typography/typo', '行間（行の高さ）', '長い文なので、字の大きさの2倍より少し広くしました。', '.hoka, .yomu']] },
    { id:'color', now:'白い紙に、墨と臙脂の2色だけ。', facts:KK3,
      ask:'2色で刷った印刷物のようにします。紙はまっ白、字は墨、強い色は[[臙脂]]1つだけ。臙脂を使うのは、題字と、「読んだ所」と、選んでいる物です。リンクやボタンも、ほかの色にしません。',
      mine:'臙脂＝「あなたが読んだ所」の色。だから、飾りには使わない。',
      uses:[['glossary/design', 'メインカラー・アクセントカラー', '強い色を1つにしぼり、使う所を3つに決めました。', '.dai, .yomu']] },
    { id:'art', now:'9本に1枚ずつ、2色刷りの絵が入った。', facts:KK4,
      ask:'記事ごとに1枚、その店の道具を大きく描きます。SVG で、[[墨・臙脂・灰・白]]だけ。人の顔は描かず、[[桶の豆腐]]や[[骨の折れたかさ]]のように、話の中心の物を画面いっぱいに置いてください。同じ色で9枚そろえ、1つの雑誌に見せます。',
      mine:'店の道具＝話の中心にある物。写真がある時は、2色に変えてから並べると、同じようにそろう。',
      uses:[['motion-design/hero', '木版画の美術館：4枚の版で、魚と題字が1色ずつそろう', '版画のように、少ない色を重ねて絵にしました。', '.ichi, .yomu']] },
    { id:'move', now:'絵が記事へ動き、文字を替えても行が残る。', facts:KK5, at:'.ichi, .yomu', show:(S) => S.miseru(),
      ask:'読む人の目を、迷わせない動きだけを付けます。記事を開く時は、一覧の絵が、そのまま記事の絵の場所へ動きます。[[文字の大きさ]]を替えた時は、画面のまん中あたりで読んでいた1文字を覚えておき、大きさが変わる間ずっと、その字が同じ高さにあるように、ページの位置を直してください。どの行かは、左はしの短い[[縦線]]で知らせます。',
      mine:'読んでいた行＝いま見ている物。地図の広さや、表の行の高さを替える時も、見ている所を動かさない。',
      tries:[['文字を大きくする', (S) => S.moji(2), '.yomu, .ichi'], ['「直す」だけにする', (S) => S.wake(1), '.hoka, .yomu']],
      uses:[['motion-creatures/ui', '読んでいる行だけ動かない連絡板', 'まわりが変わっても、読んでいる行は動かさない考えです。', '.yomu, .ichi'], ['motion/loop', '読む場所の近くでは動かさない', '本文の中には、動く物を1つも置きません。', '.yomu, .hoka']] },
    { id:'done', now:'続きから読める。見つからない時も、次の言葉がある。', facts:KK6, open:(S) => S.yomikake(),
      ask:'戻ってきた人のための状態を足します。読みかけの記事は、[[線の束]]が読んだ所まで赤くなり、「続きから読む」で前の所から始まります。言葉をさがして見つからない時は、「ありません」で終わらせず、この町で見つかる言葉を、本数つきのボタンで出します。記事の終わりにすすめるのは、まだ読み終えていない物だけ。同じ[[分類]]を先に並べます。',
      mine:'見つからない時の言葉＝自分のサイトに、かならずある物。押せば1本は見つかるようにする。',
      changes:[['読みかけ', '.ichi, .yomu', '続きと、残りの分が分かる', (S) => S.yomikake()], ['「水」でさがす', '.hoka, .yomu', '本文の中の言葉も見つかる', (S) => S.sagasu('水')], ['見つからない', '.hoka, .yomu', 'この町にある言葉をすすめる', (S) => S.sagasu('ラーメン')], ['大きい文字', '.yomu, .ichi', '読んでいた行は、そのまま', (S) => S.moji(2)]],
      uses:[['ui-components/display', '空の状態', '見つからない時に、次に押す物を置きました。', '.hoka, .yomu'], ['release/a11y', '文字サイズを拡大しても崩れない', '本文だけでなく、小見出しも同じ割合で大きくなります。', '.yomu, .ichi']] },
  ],
  fixes:[
    ['角の丸い白い箱に、写真と題が入って3列に並ぶ、よくあるブログの一覧になった。', '箱、影、丸い角をやめてください。1本目だけを横幅いっぱいに大きくし、見出しを縦書きに。残りは4列にして、列の間に細い[[縦線]]を1本ずつ引いて区切ります。'],
    ['文字を大きくすると、読んでいた所が、画面の外へ行ってしまう。', '替える前に、画面のまん中の1文字を caretPositionFromPoint で調べ、その高さを覚えます。替えた後にもう一度高さを測り、差の分だけ、すぐに（なめらかにせず）スクロールしてください。'],
  ],
  recipe:[['題字', '104px、縦書き。一覧の見出しの約6倍'], ['本文', '18px、行の高さ2.05、1行37字まで'], ['文字の大きさ', '16・18・22px、0.32秒'], ['長さの印', '太さ2px、間2px。線1本が50文字'], ['絵', '縦2・横3。墨・臙脂・灰・白']],
  reduce:'絵は動かず、記事がすぐに開きます。文字の大きさもすぐに替わり、読んでいた行は、同じ高さに残ります。',
  prompt:`${KKN}HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：新聞の1面のように、1本だけ大きく、8本は4列。題字と1本目の見出しは縦書き。区切りは細い線だけ。
・動き：文字の大きさを替えても、読んでいた行が、画面の同じ高さに残る。
・戻り方：記事を開いたら history.pushState、popstate で一覧へ。「一覧へ戻る」でも、Escのキーでも、ブラウザの「戻る」でも、見ていた所へ戻る。
・終わり方：最後まで読むと、長さの印が全部赤くなり、まだ読んでいない3本が出る。
・次の記事：題から始める。前の記事を見ていた位置を、次の記事の「読んだ所」に入れない。
・押した後：結果の文、直す欄、焦点の移った先が、画面の外や上の帯の裏に出る時は、見える所まで送る。
・続けて押した時：画面やボタンが入れかわってから0.35秒の間に来た押しは、受けつけない（次の画面のボタンを、まちがえて押させない）。
・入れない物：角の丸い箱、影、生成り色の背景、題の上の小さな英語、本文の中で動く物。
【中身】本文も、短い段落に分けて全部書く
${XS.list(KK1)}
【文字】
${XS.list(KK2)}
【色】
${XS.list(KK3)}
【絵】SVG で描く
${XS.list(KK4)}
【動き】
${XS.list(KK5)}
【状態】
${XS.list(KK6)}`,
  codeLabel:'コード（いちばん小さい形。見本の絵や画面は入っていません）',
  code:`<!-- このまま .html として保存すると動く。記事を開く・戻る（Escのキーと、ブラウザの「戻る」でも）と、文字の大きさを替えても、読んでいた行が動かない所だけの、いちばん小さい形 -->
<style>
  html{ overflow-anchor:none; }               /* ブラウザの自動の位置合わせと、けんかさせない */
  body{ margin:0; color:#1d1b1a; font:16px/1.8 serif; }
  [hidden]{ display:none !important; }
  #ichi{ margin:0; padding:24px; list-style:none; }
  #ichi button{ width:100%; min-height:56px; padding:0; font:700 20px serif; color:inherit; text-align:left; background:none; border:0; border-bottom:1px solid; }
  .ue{ position:sticky; top:0; z-index:1; display:flex; align-items:center; gap:4px; padding:8px 24px; background:#fff; border-bottom:1px solid; }
  .ue #modo{ margin-right:auto; padding:0; text-decoration:underline; }
  .ue button{ min-width:48px; min-height:44px; font:inherit; color:inherit; background:none; border:0; border-bottom:3px solid transparent; }
  .ue [aria-pressed=true]{ color:#9b1c31; border-color:#9b1c31; }
  #hon{ max-width:37em; padding:8px 24px 60vh; font-size:18px; line-height:2.05; }
  #koko{ position:fixed; left:10px; width:4px; background:#9b1c31; opacity:0; transition:opacity .25s; }
</style>
<ul id="ichi"></ul>
<div id="kiji" hidden><div class="ue"><button id="modo">一覧へ戻る</button><button data-p="16">小</button><button data-p="18">中</button><button data-p="22">大</button></div>
<article id="hon" tabindex="-1" style="outline:0"></article></div><i id="koko"></i>
<script>
const BUN = ['戸を開けて最初に聞こえるのは、水の音だ。ゆうべ水につけた豆が、倍よりも重くなっている。', '夏は8時間ほど、冬は15時間をこえる日もある。寒い夜は、豆が水を飲むのに時間がかかるからだ。', 'にがりを落としたら、あとは、さわらない。豆腐を作るのは、その2分だけだ。'];
const DAI = ['豆腐屋は、水の音から始まる', '冬の豆は、よく眠る', 'さわらない2分'];
ichi.innerHTML = DAI.map((t, i) => '<li><button data-i="' + i + '">' + t + '</button></li>').join('');
let px = 18, ban = 0, kesu = 0, mae = null, ita = 0, no = 0, kawari = -999;   // ita・no ＝ 一覧で見ていた高さと、開いた記事。kawari ＝ 画面が替わった時刻
const hayai = () => performance.now() - kawari < 350;   // 替わってすぐの、続けて押した分は受けつけない
// 開いた時に、履歴を1つ足す。閉じるのは、いつも popstate から。だから、ブラウザの「戻る」でも一覧へ戻る
function miseru(i){
  const on = i >= 0; kawari = performance.now(); ichi.hidden = on; kiji.hidden = !on; mae = null; koko.style.opacity = 0;
  if (!on){ scrollTo(0, ita); ichi.querySelectorAll('button')[no].focus({ preventScroll:true }); return; }
  no = i; hon.innerHTML = '<h1>' + DAI[i] + '</h1>' + Array.from({ length:15 }, (_, n) => '<p>' + BUN[(n + i) % 3] + '</p>').join(''); scrollTo(0, 0); hon.focus({ preventScroll:true });
}
ichi.onclick = (e) => { const b = e.target.closest('button'); if (b && !hayai()){ ita = scrollY; history.pushState({ i:+b.dataset.i }, ''); miseru(+b.dataset.i); } };
const modoru = () => { if (!hayai()){ kawari = performance.now(); history.back(); } };
modo.onclick = modoru; addEventListener('keydown', (e) => { if (e.key === 'Escape' && !kiji.hidden) modoru(); });
addEventListener('popstate', (e) => miseru(e.state ? e.state.i : -1));
if (history.state) miseru(history.state.i);   // 記事を開いたまま、読みこみ直した時
function gyo(){                                // 画面のまん中あたりにある1文字
  const x = hon.getBoundingClientRect().left + 40, y = innerHeight * .46, d = document;
  const c = d.caretPositionFromPoint?.(x, y), q = c ? null : d.caretRangeFromPoint?.(x, y);
  const n = c ? c.offsetNode : q?.startContainer, o = c ? c.offset : q?.startOffset;
  if (!n || n.nodeType !== 3 || !hon.contains(n)) return null;
  const r = d.createRange(); r.setStart(n, o); r.setEnd(n, Math.min(n.length, o + 1)); return r;
}
function kaeru(to){
  // ページを動かしていなければ、続けて替えても、前に覚えた字を使う
  if (!mae || Math.abs(mae.g.getBoundingClientRect().top - mae.y) > 3){ const n = gyo(); mae = n && { g:n, y:n.getBoundingClientRect().top }; }
  const g = mae?.g, y0 = mae?.y, from = px, t0 = performance.now(), me = ++ban;
  const sec = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 320;
  (function koma(t){
    if (me !== ban) return;
    const k = sec ? Math.min(1, Math.max(0, t - t0) / sec) : 1; px = from + (to - from) * k; hon.style.fontSize = px + 'px';
    if (g){                                    // 動いた分だけ、ページを戻す
      scrollBy({ top:g.getBoundingClientRect().top - y0, behavior:'instant' });
      const b = g.getBoundingClientRect(); koko.style.cssText = 'opacity:1;top:' + (b.top - 4) + 'px;height:' + (b.height + 8) + 'px';
    }
    if (k < 1) requestAnimationFrame(koma); else { clearTimeout(kesu); kesu = setTimeout(() => { koko.style.opacity = 0; }, 1500); }
  })(t0);
}
const ue = document.querySelector('.ue'), mark = (p) => ue.querySelectorAll('[data-p]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.p === p));
ue.onclick = (e) => { const p = +e.target.dataset.p; if (p){ mark(p); kaeru(p); } };
mark(18);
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
  hagaki:'サービスとメールの文は架空です。確認コードは、見本のために画面へ出しています。見本では、数字を送り直すと、まちがえられる回数が5回に戻ります。本物では、回数をサーバーで数え、送り直しても戻しません。',
  kado:'店・人・記事の内容は、すべて作り話です。見本は辞典のページの中にあるので、ブラウザの「戻る」を押すと、一覧ではなく、辞典の前のページへ移ります（コピーするコードでは、一覧へ戻ります）。',
}).filter(([k]) => IT[k]).map(([k, t]) => [IT[k].name, { verify:t + mita }])));
})();
