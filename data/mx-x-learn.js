/* 実践例集 — 学びと作品。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const { clamp, lerp, rng, ease } = MX, { sin, cos, min, max, abs, round, floor, PI } = Math;
const IT = {};
let uid = 0;
// id・for・name などの「ID-」を、作り直しやほかの件と重ならない名前に替える
const ids = (root, u) => root.querySelectorAll('[id^="ID-"],[for^="ID-"],[name^="ID-"],[aria-describedby],[aria-labelledby]').forEach((n) => ['id', 'for', 'name', 'aria-describedby', 'aria-labelledby'].forEach((a) => { const v = n.getAttribute(a); if (v) n.setAttribute(a, v.replace(/ID-/g, u + '-')); }));
// 押した後に出た物が、上の帯か画面の下にかくれていたら、見える所まで送る。el の上から el2 の下まで。入りきらない時は、下を優先
const intoView = (S, el, el2 = el, pad = 10) => { const a = el.getBoundingClientRect().top, b = el2.getBoundingClientRect().bottom, t = (parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0) + pad, u = innerHeight - pad, d = b > u ? b - u : a < t ? max(a - t, b - u) : 0; if (abs(d) > 1 && !document.documentElement.classList.contains('xs-frozen')) window.scrollBy({ top:d, behavior:S.still ? 'auto' : 'smooth' }); };

/* ---------- 分数くらべ ---------- 同じ長さの2本のようかん。答えると、同じ大きさに切りなおされ、同じ分だけ消えて、ちがいだけが残る */
const TOI = [[[1, 2], [2, 3]], [[3, 4], [2, 3]], [[2, 4], [3, 6]], [[3, 5], [1, 2]], [[7, 9], [5, 6]]];   // [上, 下]。どれも、ちがいは切りなおした1切れ分か、0
const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a * b / gcd(a, b);
const toi = (i) => { const [a, b] = TOI[i], N = lcm(a[1], b[1]), A = a[0] * N / a[1], B = b[0] * N / b[1]; return { a, b, N, A, B, ans:A > B ? 0 : A < B ? 2 : 1, sa:abs(A - B) }; };
const bun = (n, d) => `<span class="f"><span class="fv" aria-hidden="true"><b>${n}</b><b>${d}</b></span><span class="sr-only">${d}分の${n}</span></span>`;
const ERABU = ['上が長い', 'おなじ長さ', '下が長い'];
const bunsuHTML = `
  <header data-box><p class="dai">ようかんで、分数くらべ</p>
    <ol class="sara" aria-label="5問のようす">${TOI.map((_, i) => `<li><span>${i + 1}</span></li>`).join('')}</ol></header>
  <div class="mondai">
    <h3>長いのは、どっち？</h3>
    <p class="moto">2本とも、もとは同じ長さです。</p>
    <p class="bu ue"><output></output></p>
    <div class="dai2"><div class="bx b1" data-pic="上のようかん"></div><div class="bx b2" data-pic="下のようかん"></div><div class="yo" role="img"></div><output class="noko" aria-hidden="true"></output></div>
    <p class="bu sita"><output></output></p>
    <div class="kotae" data-box>
      <div class="erabu" role="group" aria-label="長いのは、どっち？">${ERABU.map((t, i) => `<button type="button" value="${i}"><output aria-live="off">${t.replace('長', '<wbr>長')}</output></button>`).join('')}</div>
      <div class="wake" hidden><p class="kekka"><output></output></p><p class="naze"><output></output></p><button type="button" class="tugi"><output>つぎの問題へ</output></button></div>
    </div>
  </div>
  <div class="ato" hidden tabindex="-1"><p class="kazu"></p><div class="ozara"></div><p class="hito"></p><button type="button" class="mou"></button></div>
  <footer><p>小学5年生の「分母のちがう分数」の練習です。教材は架空です。</p></footer>`;

function bunsu(S){
  const { $, $$, w, nar, data:D } = S, u = 'b' + (++uid); ids(S.root, u);
  if (D.q == null){ D.q = 0; D.pick = null; D.ok = {}; D.que = [0, 1, 2, 3, 4]; }
  const M = nar ? 12 : 56, DX = nar ? 12 : 26, DY = nar ? 9 : 18, H = nar ? 50 : 92, GAP = nar ? 26 : 44, L = w - M * 2 - DX, y1 = DY + (nar ? 14 : 22), y2 = y1 + H + GAP, HT = y2 + H + (nar ? 14 : 24), yo = $('.yo');
  $('.dai2').style.height = HT + 'px';
  const n1 = (v) => v.toFixed(1);
  // 1切れ。x から幅 p の、ななめ上から見た直方体
  const solid = (x, y, p, h = H, dx = DX, dy = DY) => ({ f:`M${n1(x)} ${n1(y)}h${n1(p)}v${h}h${n1(-p)}Z`, t:`M${n1(x)} ${n1(y)}l${dx} ${-dy}h${n1(p)}l${-dx} ${dy}Z`, s:`M${n1(x + p)} ${n1(y)}l${dx} ${-dy}v${h}l${-dx} ${dy}Z` });
  const defs = (k) => { const r = rng(5), W = nar ? 90 : 170, s = nar ? .62 : 1; let e = ''; for (let i = 0; i < 9; i++){ const x = 12 * s + r() * (W - 24 * s), y = 14 * s + r() * (H - 28 * s); e += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1((6 + r() * 3) * s)}" ry="${n1((4 + r() * 1.6) * s)}" transform="rotate(${round(r() * 160)} ${n1(x)} ${n1(y)})"/>`; } return `<defs><pattern id="${k}" width="${W}" height="${H}" patternUnits="userSpaceOnUse" y="0"><g class="mame">${e}</g></pattern></defs>`; };
  const block = (x, y, p, k) => { const s = solid(x, 0, p); return `<g transform="translate(0 ${y})"><path class="yt" d="${s.t}"/><path class="ys" d="${s.s}"/><path class="yf" d="${s.f}"/><path class="tb" d="${s.f}" fill="url(#${k})"/><path class="tu" d="M${n1(x + 3)} ${nar ? 4 : 6}h${n1(max(0, p - 6))}"/></g>`; };
  // 皿に残る、1本ぶんの線の箱。分母の数だけ、区切る
  const kara = (y, d) => { const s = solid(M, y, L); let q = ''; for (let i = 1; i < d; i++){ const x = M + L * i / d; q += `M${n1(x + DX)} ${n1(y - DY)}l${-DX} ${DY}v${H}`; } return `<g class="kara"><path d="${s.t}"/><path d="${s.s}"/><path class="kf" d="${s.f}"/><path class="kq" d="${q}"/></g>`; };
  let P = [], cancel = null, kNow = 1;
  // before = 切りなおす前（分母どおり）。after = そろえた切り方
  function build(after){
    const t = toi(D.q), k = u + 'm', mk = (y, n, d, row) => { const N = after ? t.N : d, m = after ? n * t.N / d : n, p = L / N; let h = kara(y, N); for (let i = 0; i < m; i++) h += `<g class="kire" data-r="${row}" data-i="${i}"></g>`; return h; };
    yo.innerHTML = `<svg viewBox="0 0 ${w} ${HT}" width="${w}" height="${HT}" aria-hidden="true">${defs(k)}${mk(y1, ...t.a, 0)}${mk(y2, ...t.b, 1)}<path class="hiki"/></svg>`;
    P = [...yo.querySelectorAll('.kire')].map((g) => ({ g, r:+g.dataset.r, i:+g.dataset.i }));
    yo.setAttribute('aria-label', `上は、1本を${t.a[1]}つに切った${t.a[0]}つ分。下は、1本を${t.b[1]}つに切った${t.b[0]}つ分。`);
    draw(after ? kNow : 0, after);
  }
  function draw(k, after){
    const t = toi(D.q), same = min(t.A, t.B), g1 = nar ? 1.5 : 2, g2 = nar ? 2.5 : 5; kNow = k;
    P.forEach(({ g, r, i }) => {
      const d = (r ? t.b : t.a)[1], N = after ? t.N : d, p = L / N, y = r ? y2 : y1;
      const cut = (j) => { const own = j % (N / d) === 0, c = after ? clamp((k - j / N * .13) / .06) : 0; return j === 0 || j === N ? 0 : own ? lerp(g1, g2, c) : c * g2; };
      const x0 = M + i * p + cut(i) / 2, x1 = M + (i + 1) * p - cut(i + 1) / 2; let up = 0, op = 1, kin = 0;
      if (after && i < same){ const c = clamp((k - .26 - i / same * .3) / .17); up = -(nar ? 9 : 16) * ease.outCubic(c); op = 1 - c; }   // 同じ分は、上と下が1組ずつ、左から順に消える
      else if (after){ const c = clamp((k - .72) / .16); kin = c; up = -(nar ? 5 : 10) * sin(c * PI) ; }
      const key = [x0, x1, kin > .5].map((v) => +v ? n1(+v) : v).join(); if (g._k !== key){ g._k = key; g.innerHTML = block(x0, y, x1 - x0, u + 'm'); }
      g.classList.toggle('kuri', kin > .5); g.style.opacity = op.toFixed(3); g.style.visibility = op < .01 ? 'hidden' : ''; g.setAttribute('transform', `translate(0 ${n1(up)})`);
    });
    const no = $('.noko'), hi = yo.querySelector('.hiki'), c = after ? clamp((k - .84) / .16) : 0; no.style.opacity = hi.style.opacity = c.toFixed(2); if (c <= 0){ if (no.innerHTML) no.innerHTML = ''; return; }
    const x = M + (same + .5) * L / t.N, up = t.A < t.B, F = nar ? 21 : 40; if (!no.innerHTML){ no.innerHTML = t.sa ? bun(1, t.N) : 'のこり、なし'; no.classList.toggle('kami', !t.sa); no.style.left = (t.sa ? min(x, w - M - F) : w / 2) + 'px'; no.style.top = (t.sa ? (up ? y1 : y2) + H / 2 : (y1 + y2 + H) / 2) + 'px'; }   // 大きさの分数は、向かいの空いた場所に
    hi.setAttribute('d', t.sa ? `M${n1(x)} ${up ? y1 + H + 2 : y2 - (DY + 2)}v${up ? GAP - DY - 4 : -(GAP - DY - 4)}` : '');
  }

  /* 文字のほう */
  const big = (f, n, N) => bun(...f) + (n == null ? '' : `<span class="eq"><i>＝</i>${bun(n, N)}</span>`);
  function paint(){
    const t = toi(D.q), done = D.pick != null; $('.ue output').innerHTML = big(t.a, done ? t.A : null, t.N); $('.sita output').innerHTML = big(t.b, done ? t.B : null, t.N);
    S.root.style.setProperty('--a', t.a[0] / t.a[1]); S.root.style.setProperty('--b', t.b[0] / t.b[1]);
    $('.erabu').hidden = done; $('.wake').hidden = !done; $('.mondai').hidden = !!D.end; $('.ato').hidden = !D.end;
    if (done){ const ok = D.pick === t.ans; $('.kekka output').innerHTML = (ok ? 'そのとおり。' : 'おしい。') + (t.sa ? `${t.ans ? '下' : '上'}が、${bun(1, t.N)}だけ長い。` : '長さは、おなじ。');
      $('.naze output').innerHTML = `${t.a[1]}でも${t.b[1]}でもわりきれる${t.N}に<span class="nb">切りなおすと、</span><span class="nb">${t.A}切れと${t.B}切れ。</span>`; $('.wake').classList.toggle('chigau', !ok);
      $('.tugi output').textContent = S.has('done') && D.que.length < 2 ? 'お皿を見る' : 'つぎの問題へ'; }
    $$('.sara li').forEach((li, i) => { const v = S.has('done') ? D.ok[i] : null; li.className = [!D.end && i === D.q ? 'ima' : '', v === true ? 'ok' : v === false ? 'mada' : ''].join(' ').trim(); li.setAttribute('aria-label', `${i + 1}問目${!D.end && i === D.q ? '、いまここ' : ''}${v === true ? '、できた' : v === false ? '、もう一度' : ''}`); });
    if (D.end) owari();
  }
  // さいごのお皿：できた問題は1切れ、まちがえた問題は空いた場所
  function owari(){
    const n = Object.values(D.ok).filter(Boolean).length, W = nar ? min(52, floor((w - 40) / (w < 290 ? 3 : 5)) - 2) : 118, h = nar ? 58 : 96, dx = nar ? 8 : 18, dy = nar ? 7 : 14, s = solid(1, dy + 1, W - dx - 2, h, dx, dy);
    $('.ozara').innerHTML = TOI.map(([a, b], i) => `<div class="${D.ok[i] ? 'ok' : 'mada'}"><svg viewBox="0 0 ${W} ${h + dy + 2}" width="${W}" height="${h + dy + 2}" aria-hidden="true"><path class="yt" d="${s.t}"/><path class="ys" d="${s.s}"/><path class="yf" d="${s.f}"/>${D.ok[i] ? `<g class="mame">${[[.24, .3], [.62, .22], [.42, .56], [.76, .66], [.2, .8]].map(([a, b], j) => `<ellipse cx="${n1((W - dx) * a)}" cy="${n1(dy + h * b)}" rx="${nar ? 4 : 8}" ry="${nar ? 2.6 : 5}" transform="rotate(${j * 47} ${n1((W - dx) * a)} ${n1(dy + h * b)})"/>`).join('')}</g>` : ''}</svg><p>${bun(...a)}<i>と</i>${bun(...b)}</p><small>${D.ok[i] ? 'できた' : 'もう一度'}</small></div>`).join('');
    $('.kazu').innerHTML = n === 5 ? '<b>5</b>切れ、そろいました。' : `5切れのうち、<b>${n}</b>切れ。`; $('.hito').textContent = n === 5 ? '分母がちがっても、同じ大きさに切りなおせば、くらべられます。' : 'まちがえた問題だけ、もう一度。できたら、お皿がうまります。';
    $('.mou').textContent = n === 5 ? 'はじめから、もう一回' : `まちがえた${5 - n}問を、もう一度`;
  }
  const bar = (v) => { cancel && cancel(); cancel = null; if (!v){ build(false); return; } kNow = 0; build(true); cancel = S.tween(2.3, (k) => draw(k, true), (k) => k); };
  function answer(v, focus){
    if (D.pick != null) return; const t = toi(D.q); D.pick = v; if (S.has('done')) D.ok[D.q] = v === t.ans; paint(); bar(true);
    S.say(`${$('.kekka').textContent}${$('.naze').textContent}`); if (focus){ $('.tugi').focus({ preventScroll:true }); intoView(S, $('.dai2'), $('.kotae')); }
  }
  function next(){
    if (!S.has('done')) { D.q = (D.q + 1) % 5; D.pick = null; paint(); bar(false); return; }
    D.que.shift(); D.pick = null; if (D.que.length){ D.q = D.que[0]; paint(); bar(false); } else { D.end = true; paint(); $('.ato').focus({ preventScroll:true }); intoView(S, $('.ato')); S.say($('.kazu').textContent); }
  }
  S.on('.erabu button', 'click', (e) => answer(+e.currentTarget.value, true));
  S.on('.tugi', 'click', () => { next(); if (!D.end) $('.erabu button').focus({ preventScroll:true }); });
  S.on('.mou', 'click', () => { const L = TOI.map((_, i) => i).filter((i) => !D.ok[i]); if (!L.length) D.ok = {}; D.que = L.length ? L : [0, 1, 2, 3, 4]; D.end = false; D.q = D.que[0]; D.pick = null; paint(); bar(false); $('.erabu button').focus({ preventScroll:true }); intoView(S, $('.mondai')); });
  S.on('.yo', 'click', (e) => { if (D.pick == null){ const b = yo.getBoundingClientRect(); answer(e.clientY - b.top < y1 + H + GAP / 2 ? 0 : 2, true); } });   // ようかんそのものを押してもよい
  // 段階のボタンから
  S.go = (q, v) => { D.end = false; D.que = D.que.length && D.que[0] === q ? D.que : [q, ...D.que.filter((x) => x !== q)]; D.q = q; D.pick = null; paint(); bar(false); answer(v, false); };
  S.miss = () => S.go(1, 2);
  S.dish = () => { D.ok = { 0:true, 1:false, 2:true, 3:true, 4:false }; D.que = []; D.end = true; D.pick = null; paint(); };
  S.onStep(() => { if (!S.has('done') && (D.end || Object.keys(D.ok).length)){ D.end = false; D.ok = {}; D.que = [0, 1, 2, 3, 4]; D.q = 0; D.pick = null; bar(false); } paint(); });
  kNow = 1; build(D.pick != null); paint();
}
const B_NERAI = '[[同じ長さの2本のようかん]]を上と下に置き、[[分母のちがう分数]]を、長さのちがいとして目でくらべられる教材にします。';
const B1 = [
  ['5問（上と下）', TOI.map(([a, b], i) => { const t = toi(i); return `[[${a[0]}/${a[1]} と ${b[0]}/${b[1]}]]　答え「${ERABU[t.ans]}」${t.sa ? `（1/${t.N}）` : ''}`; })],
  ['いちばん上', '左「[[ようかんで、分数くらべ]]」、右に1から5の四角。いまの問題だけ、太い枠'],
  ['問い', '右寄せで「[[長いのは、どっち？]]」「2本とも、もとは同じ長さです。」'],
  ['答えるボタン', '「上が長い」「おなじ長さ」「下が長い」。ようかんを押しても答えられる'],
  ['答えた後', '分数の右に「＝3/6」のように、そろえた分数。ボタンの場所に、結果と理由と「つぎの問題へ」'],
  ['結果の文', '「そのとおり。下が、1/6だけ長い。」「2でも3でもわりきれる6に切りなおすと、3切れと4切れ。」'],
  ['いちばん下', '「小学5年生の「分母のちがう分数」の練習です。教材は架空です。」'],
  ['スマホ', '問い・上の分数・2本・下の分数・ボタンの、縦1列'],
];
const B2 = [
  ['書体', 'UD デジタル 教科書体。無ければ YuKyokasho、Klee One。太さは変えない'],
  ['大きな分数', '92px（スマホ46px）。まん中の線は太さ6px（スマホ3px）'],
  ['問い', '54px（スマホ32px）'],
  ['結果', '30px（スマホ21px）。理由は16px'],
  ['答えるボタン', '24px（スマホ17px）'],
];
const B3 = [
  ['地', 'うすい抹茶 #dce5b8。ようかんの後ろだけ、はしからはしまで #c3d08f の帯'],
  ['文字・線・「つぎの問題へ」', '小豆 #4d1822'],
  ['ようかん', '#6b2632（絵の段階で、面ごとに分ける）'],
  ['答えるボタン', '白に近い #fbfcf3、小豆色の枠2px、角は丸めない'],
];
const B4 = [
  ['形', '高さ92px（スマホ50px）の直方体。上の面と右の切り口が見える、ななめ上からの向き'],
  ['面の色', '前 #571c27、上 #84333f、切り口 #36101a。前の面に、小豆のつぶ'],
  ['切れ目', '分母の数で等分した所に、細い1本'],
  ['無い所', '1本ぶんの長さの箱を、#7f8f4a の線だけでかき、同じ切れ目を入れる'],
];
const B5 = [
  ['全体', '2.3秒。途中でも、つぎへ進める'],
  ['1 切りなおす', '左から順に切れ目が入り、すき間が5px（スマホ2.5px）あく'],
  ['2 消える', '上と下の1切れずつが組になり、左から順に16px（スマホ9px）浮いて消える'],
  ['3 残る', 'ちがいの1切れが、栗色 #e9ab2c になる。向かいの空いた場所に「1/6」'],
  ['おなじ長さの時', '全部消えて、白い紙に「のこり、なし」'],
];
const B6 = [
  ['できた', '「そのとおり。」。上の四角が、ようかんの1切れになる'],
  ['まちがい', '「おしい。」に栗色の下線。四角は点線'],
  ['5問の後のお皿', '「5切れのうち、3切れ。」。できた問題は1切れ、まちがいは点線の空き。下に、2つの分数と「できた」「もう一度」'],
  ['お皿のボタン', '「まちがえた2問を、もう一度」。5切れになったら「5切れ、そろいました。」と「はじめから、もう一回」'],
];
IT.bunsu = XS.item({
  cls:'mx-x-learn-bunsu', name:'分数くらべの教材：同じ分だけ消えて、長さのちがいが1切れ残る', en:'Comparing Fractions with Yokan',
  head:['分数くらべの教材', '5問といて、まちがえた所をもう一度やる'],
  kata:['くらべる2つを、同じ[[長さの物]]として上と下にならべ、[[数や名前]]を、それぞれのすぐ外側に大きく置く。', '答えると、2つが[[同じ単位]]にそろい、[[同じ分]]は消えて、ちがいだけが色を変えて残る。', '答えるボタンの場所が、そのまま[[結果と理由]]に替わる。', 'できた数は[[お皿の1切れ]]でためて、足りない分だけ、もう一度やる。'],
  tags:['教材', '子ども向け', '教科書体', '抹茶と小豆'],
  desc:'分母のちがう分数は、どちらが大きいか、数字だけでは分かりにくい物です。ここでは、2本のようかんでくらべます。答えると、2本が同じ大きさに切りなおされ、上と下で同じ分は消えて、ちがいの1切れだけが残ります。5問の後は、まちがえた問題だけをやりなおし、お皿に5切れそろえます。',
  html:bunsuHTML, build:bunsu,
  steps:[
    { id:'frame', now:'2本を上下にそろえ、分数はその外側、答えはすぐ下に。', facts:B1,
      ask:B_NERAI + '2本は左のはしをそろえ、すぐ近くにならべます。上の分数は上の1本の上、下の分数は下の1本の下に置き、[[ようかん]]をはさみます。下の分数の右が、答えるボタンです。押すと、そのボタンの場所が、結果と理由に替わります。答えは書き写さず、分母をそろえる計算で出してください。まず灰色の四角と14pxの文字だけで作ります。',
      mine:'2本のようかん＝くらべたい2つの物。長さ・重さ・時間など、1本の棒にできる物なら使える。表の5問は、自分の問題に書きかえる。',
      uses:[['learning/ai', '計算や事実がまちがっている', '答えをAIに書かせず、計算で出させました。5問とも、別に検算もしています。', '.erabu']] },
    { id:'type', now:'手で書く形に近い教科書体。分数を、本文の約6倍に。', facts:B2,
      ask:'[[子どもがノートに書く字]]と、同じ形の字で見せます。書体は教科書体だけにして、太字は使いません。いちばん大きいのは、上と下の[[分数]]です。分数は「1/2」と横に書かず、数・線・数の縦に積み、線を太くします。次に大きいのは、問いの文です。',
      mine:'教科書体＝使う人が、ふだん見ている字の形。分数＝くらべる物の名前。',
      uses:[['color-typography/jpfont', 'Klee One', '教科書の字に近い書体です。端末に教科書体が無い時の、代わりに指定しました。', '.ue']] },
    { id:'color', now:'抹茶の地に、小豆色だけ。答えの色は、まだ使わない。', facts:B3,
      ask:'[[お茶の席に出た、ようかん]]の色にします。広い所は、うすい[[抹茶色]]。文字と[[ようかん]]は、同じ[[小豆色]]の仲間です。ようかんの後ろだけ、抹茶を少し濃くした帯を、左右のはしまで通します。はでな色は、まだ使わず、答えの1切れのために取っておきます。',
      mine:'抹茶色＝その物が置かれる場所の色。小豆色＝主役の物の色。取っておく色＝答えの色。',
      uses:[['color-typography/wairo', '抹茶色 × 栗色 × 胡粉色', 'この組をもとに、主役を小豆色へ。栗色は、残った1切れだけに使います。', '.dai2']] },
    { id:'art', now:'四角が、切れ目の入ったようかんに。食べた分は、線の箱で残る。', facts:B4,
      ask:'2本が、[[もとは同じ長さ]]だったと、絵で分かるようにします。[[ようかん]]は、SVG の直方体です。[[食べて無くなった分]]も消さずに、線だけの箱でかき、1本ぶんの長さを見せます。箱にも、ようかんにも、分母の数だけ同じ幅の切れ目を入れてください。飾りの皿や茶わんは、かきません。',
      mine:'無くなった分の線の箱＝全体の大きさ。これが無いと、どれだけの中の何個かが分からない。',
      uses:[['motion-design/data', '360円の食パンを、お金の行き先で切り分ける', '食べ物の長さを、そのまま割合として切り分ける見せ方を、分数に使いました。', '.yo']] },
    { id:'move', now:'切りなおす → 同じ分が消える → ちがいだけが栗色で残る。', facts:B5, at:'.yo', show:(S) => S.go(0, 2),
      ask:'答えた後の動きで、[[分母をそろえるわけ]]を見せます。まず、2本とも、同じ大きさの切れ目に切りなおします。次に、上と下の同じ分が、1切れずつ組になって、左から順に消えます。最後に、[[長さのちがい]]の1切れだけが残り、栗色に変わって、大きさの分数が付きます。正しくても、まちがっていても、同じ動きを見せてください。',
      mine:'同じ分が消える＝くらべなくてよい所をどける。表の3つは「そろえる・消す・残す」の順のまま、動く物だけ書きかえる。',
      tries:[['もう一度動かす', (S) => S.go(0, 2)], ['おなじ長さの問題', (S) => S.go(2, 1)], ['いちばん細かい問題', (S) => S.go(4, 2)]],
      uses:[['web-design/anim', 'スタッガー（時間差）', '全部いっぺんに消さず、左から1組ずつ。数えながら見られます。', '.yo']] },
    { id:'done', now:'できた分がお皿にたまり、まちがえた問題だけをやりなおせる。', facts:B6, open:(S) => S.miss(),
      ask:'まちがえても、やめたくならない教材にします。まちがいを「ちがいます」と言わず、「おしい。」と、正しい答えとわけを出します。5問の後は、[[できた分だけ、ようかんがのったお皿]]に替えます。点数は出しません。[[空いた場所]]をうめるために、まちがえた問題だけをもう一度出し、5切れそろうまで続けられるようにしてください。答えた後は、「つぎの問題へ」に移ります。',
      mine:'お皿＝できた事がたまる場所。空いた場所＝次にやる事。',
      changes:[['まちがえた時', '.kekka', '「おしい。」と、栗色の下線', (S) => S.miss()], ['もう一度の印', '.sara .mada', '四角が点線になる', (S) => S.miss()], ['さいごのお皿', '.ozara', 'まちがえた所だけ、空いている', (S) => S.dish()]],
      tries:[['わざとまちがえる', (S) => S.miss(), '.dai2'], ['さいごのお皿を見る', (S) => S.dish(), '.ozara']],
      uses:[['ux-writing/errors', '責めない言い方', '「不正解」と書かず、「おしい。」と、次に見る所を書きました。', '.kekka'],
        ['learning/plan', '苦手から先に', '2回目は、まちがえた問題だけを出します。', '.sara'],
        ['accessibility/color', '色だけで伝えない', 'できた・もう一度を、形（1切れか点線か）と文字でも分けました。', '.sara']] },
  ],
  fixes:[
    ['まん中に問題の文と、4つの答えのボタンがならぶ、よくあるクイズになった。', '答えの文を選ばせるのでなく、[[2本のようかん]]をくらべさせてください。画面の幅いっぱいに2本を上下でならべ、[[分数]]はその上と下に大きく置きます。ボタンは「上が長い」「おなじ長さ」「下が長い」の3つだけです。'],
    ['正解すると紙ふぶきが出るだけで、なぜ長いのかが分からない。', '紙ふぶきはやめてください。答えた後に、2本を同じ大きさに切りなおし、[[上と下の同じ分]]を、左から1組ずつ消します。[[ちがいの1切れ]]だけを残して、色を変え、大きさを分数で書いてください。'],
  ],
  recipe:[['2本の寸法', '高さ92px・あいだ44px（スマホ50px・26px）。左のはしをそろえる'], ['切りなおす数', '2つの分母の最小公倍数。6・12・12・10・18'], ['時間', '全体2.3秒。切る0〜19%、消える26〜73%、色が変わる72〜88%、分数が出る84〜100%'], ['色', '抹茶 #dce5b8 と #c3d08f、小豆 #4d1822、栗 #e9ab2c'], ['分数の字', '92px（スマホ46px）。教科書体']],
  reduce:'切りなおす動きと、消える動きは出ません。ちがいの1切れだけが残った形に、すぐ替わります。結果の文とお皿は同じです。',
  prompt:`${B_NERAI}[[小学5年生]]の練習で、HTML・CSS・JavaScript だけの1ページです。外部の画像は使いません。
・組み方：2本は左のはしをそろえ、すぐ近くにならべる。上の分数は2本の上、下の分数は2本の下。下の分数の右に、答えるボタン。押すと、その場所が結果と理由に替わる。
・計算：答えは書き写さず、分母をそろえる計算で出す。
・絵：無くなった分も、線だけの箱で1本ぶんの長さを見せる。
・動き：答えた後に、同じ大きさに切りなおす。上と下の同じ分を、左から1組ずつ消す。ちがいの1切れだけを残し、色を変える。
・続け方：5問の後は、できた分だけがのったお皿に替え、まちがえた問題だけをもう一度出す。5切れそろうまで続けられる。
・入れない物：点数、制限時間、紙ふぶき、角丸のカード。
【中身】
${XS.list(B1)}
【文字】
${XS.list(B2)}
【色】
${XS.list(B3)}
【絵】SVG でかく
${XS.list(B4)}
【動き】
${XS.list(B5)}
【状態】
${XS.list(B6)}`,
  code:`<!-- このまま .html として保存すると動く。2本を同じ大きさに切りなおし、ちがいだけを残す -->
<style>
  body{ background:#c3d08f; padding:20px; }
  .bo{ display:flex; width:600px; height:70px; margin:10px 0; box-shadow:0 0 0 1px #7f8f4a; }
  .bo i{ flex:1; border-right:1px solid #7f8f4a; }
  .bo .aru{ background:#571c27; border-color:#c3d08f; transition:opacity .3s, transform .3s, background .3s; }
  .bo .kieru{ opacity:0; transform:translateY(-16px); }
  .bo .nokoru{ background:#e9ab2c; }
</style>
<div class="bo" id="ue"></div><div class="bo" id="sita"></div>
<button id="oku">くらべる</button> <b id="kotae"></b>
<script>
const A = [3, 4], B = [2, 3];                                   // 3/4 と 2/3
const gcd = (a, b) => b ? gcd(b, a % b) : a, N = A[1] * B[1] / gcd(A[1], B[1]);   // どちらの分母でもわりきれる数
const kiru = (el, n, d) => { el.innerHTML = Array.from({ length:d }, (_, i) => '<i class="' + (i < n ? 'aru' : '') + '"></i>').join(''); };
kiru(ue, ...A); kiru(sita, ...B);
oku.onclick = () => {
  const a = A[0] * N / A[1], b = B[0] * N / B[1], onaji = Math.min(a, b);
  kiru(ue, a, N); kiru(sita, b, N);                              // 1. 同じ大きさに切りなおす
  for (const el of [ue, sita]) el.querySelectorAll('.aru').forEach((x, i) => {
    if (i < onaji) setTimeout(() => x.classList.add('kieru'), 500 + i * 90);       // 2. 同じ分を、左から消す
    else setTimeout(() => x.classList.add('nokoru'), 900 + onaji * 90);            // 3. ちがいだけ、色を変えて残す
  });
  kotae.textContent = a === b ? 'おなじ長さ' : (a > b ? '上' : '下') + 'が ' + Math.abs(a - b) + '/' + N + ' だけ長い';
};
</script>`,
});
const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'learn', label:'学びと作品', icon:'✎',
  intro:'さわって覚える・見せる<b>学びと作品の画面</b>です（中身はすべて架空）。',
  sections:[{ title:'', items:pick('bunsu', 'utsuwa', 'mogura', 'tango') }] }));
const NOTE = {
  bunsu:{ source:[['文部科学省「小学校学習指導要領解説 算数編」', 'https://www.mext.go.jp/content/20211102-mxt_kyoiku02-100002607_04.pdf']], checked:'2026年12月24日', verify:'分母のちがう分数の大小は、資料では第5学年の内容です。5問の答えは、分母をそろえる計算と、小数に直す計算の2通りで確かめました。学校での習う順番は、教科書で確かめてください。' },
};
VD.annotate(TABS, Object.fromEntries(Object.keys(NOTE).filter((k) => IT[k]).map((k) => [IT[k].name, NOTE[k]])));
})();
