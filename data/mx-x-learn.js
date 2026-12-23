/* 実践例集 — 学びと作品。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const { clamp, lerp, rng, ease } = MX, { sin, cos, min, max, abs, round, floor, PI } = Math;
const IT = {};
let uid = 0;
// id・for・name などの「ID-」を、作り直しやほかの件と重ならない名前に替える
const ids = (root, u) => root.querySelectorAll('[id^="ID-"],[for^="ID-"],[name^="ID-"],[aria-describedby],[aria-labelledby]').forEach((n) => ['id', 'for', 'name', 'aria-describedby', 'aria-labelledby'].forEach((a) => { const v = n.getAttribute(a); if (v) n.setAttribute(a, v.replace(/ID-/g, u + '-')); }));
// 押した後に出た物が、上の帯か画面の下にかくれていたら、見える所まで送る。el の上から el2 の下まで。入りきらない時は、下を優先（ue = true なら上を優先）
const intoView = (S, el, el2 = el, pad = 10, ue = false) => { const a = el.getBoundingClientRect().top, b = el2.getBoundingClientRect().bottom, o = S.root.closest('.xs').querySelector('.xs-bar'), t = max(parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0, o ? (parseFloat(getComputedStyle(o).top) || 0) + o.offsetHeight : 0) + pad, u = innerHeight - pad, d = ue && (a < t || b > u) ? a - t : b > u ? b - u : a < t ? max(a - t, b - u) : 0; if (abs(d) > 1 && !document.documentElement.classList.contains('xs-frozen')) window.scrollBy({ top:d, behavior:S.still ? 'auto' : 'smooth' }); };
// 段階のボタンも画面を送るので、その後で送りなおす
const nochi = (S, f) => requestAnimationFrame(() => { if (S.root.isConnected) f(); });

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
  const low = !nar && innerHeight < 860; S.root.classList.toggle('hikui', low);   // 低い窓では、分数からボタンまでが1画面に入る寸法にする
  const M = nar ? 12 : 56, DX = nar ? 12 : low ? 20 : 26, DY = nar ? 9 : low ? 14 : 18, H = nar ? 44 : low ? 64 : 84, GAP = nar ? 24 : low ? 34 : 42, L = w - M * 2 - DX, y1 = DY + (nar ? 10 : low ? 12 : 20), y2 = y1 + H + GAP, HT = y2 + H + (nar ? 10 : low ? 14 : 22), yo = $('.yo');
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
    const x = M + (same + .5) * L / t.N, up = t.A < t.B, F = nar ? 19 : low ? 28 : 36; if (!no.innerHTML){ no.innerHTML = t.sa ? bun(1, t.N) : 'のこり、なし'; no.classList.toggle('kami', !t.sa); no.style.left = (t.sa ? min(x, w - M - F) : w / 2) + 'px'; no.style.top = (t.sa ? (up ? y1 : y2) + H / 2 : (y1 + y2 + H) / 2) + 'px'; }   // 大きさの分数は、向かいの空いた場所に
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
  // さいごのお皿：小皿が5枚。できた問題は1切れのり、まちがえた問題は点線の空き
  function owari(){
    const n = Object.values(D.ok).filter(Boolean).length, SW = nar ? min(100, floor((w - 40) / 3)) : min(150, floor((w - 152) / 5)), W = round(SW * .62), X = round(SW * .17), h = round(SW * (low ? .38 : .5)), dx = round(SW * .12), dy = round(SW * .09), ry = round(SW * .12), cy = dy + h - 1, SH = cy + ry + 6, s = solid(X, dy + 1, W - dx, h, dx, dy);
    $('.ozara').innerHTML = TOI.map(([a, b], i) => `<div class="${D.ok[i] ? 'ok' : 'mada'}"><svg viewBox="0 0 ${SW} ${SH}" width="${SW}" height="${SH}" aria-hidden="true"><ellipse class="sz" cx="${SW / 2}" cy="${cy + 4}" rx="${SW / 2 - 1}" ry="${ry}"/><ellipse class="sz" cx="${SW / 2}" cy="${cy}" rx="${SW / 2 - 1}" ry="${ry}"/><path class="yt" d="${s.t}"/><path class="ys" d="${s.s}"/><path class="yf" d="${s.f}"/>${D.ok[i] ? `<g class="mame">${[[.24, .3], [.62, .22], [.42, .56], [.76, .66], [.2, .8]].map(([a, b], j) => `<ellipse cx="${n1(X + (W - dx) * a)}" cy="${n1(dy + h * b)}" rx="${n1(SW * .045)}" ry="${n1(SW * .028)}" transform="rotate(${j * 47} ${n1(X + (W - dx) * a)} ${n1(dy + h * b)})"/>`).join('')}</g>` : ''}</svg><p>${bun(...a)}<i>と</i>${bun(...b)}</p><small>${D.ok[i] ? 'できた' : 'もう一度'}</small></div>`).join('');
    $('.kazu').innerHTML = n === 5 ? '<b>5</b>切れ、そろいました。' : `5切れのうち、<b>${n}</b>切れ。`; $('.hito').textContent = n === 5 ? '分母がちがっても、同じ大きさに切りなおせば、くらべられます。' : 'まちがえた問題だけ、もう一度。できたら、お皿がうまります。';
    $('.mou').textContent = n === 5 ? 'はじめから、もう一回' : `まちがえた${5 - n}問を、もう一度`;
  }
  const bar = (v) => { cancel && cancel(); cancel = null; if (!v){ build(false); return; } kNow = 0; build(true); cancel = S.tween(2.3, (k) => draw(k, true), (k) => k); };
  function answer(v, focus){
    if (D.pick != null) return; const t = toi(D.q); D.pick = v; if (S.has('done')) D.ok[D.q] = v === t.ans; paint(); bar(true);
    S.say(`${$('.kekka').textContent}${$('.naze').textContent}`); if (focus){ $('.tugi').focus({ preventScroll:true }); intoView(S, $('.ue'), $('.kotae')); }
  }
  function next(){
    if (!S.has('done')) { D.q = (D.q + 1) % 5; D.pick = null; paint(); bar(false); return; }
    D.que.shift(); D.pick = null; if (D.que.length){ D.q = D.que[0]; paint(); bar(false); } else { D.end = true; paint(); $('.ato').focus({ preventScroll:true }); intoView(S, $('.kazu'), $('.mou')); S.say($('.kazu').textContent); }
  }
  S.on('.erabu button', 'click', (e) => answer(+e.currentTarget.value, true));
  S.on('.tugi', 'click', () => { next(); if (!D.end){ $('.erabu button').focus({ preventScroll:true }); intoView(S, $('.mondai'), $('.kotae'), 10, true); } });
  S.on('.mou', 'click', () => { const L = TOI.map((_, i) => i).filter((i) => !D.ok[i]); if (!L.length) D.ok = {}; D.que = L.length ? L : [0, 1, 2, 3, 4]; D.end = false; D.q = D.que[0]; D.pick = null; paint(); bar(false); $('.erabu button').focus({ preventScroll:true }); intoView(S, $('.mondai'), $('.kotae'), 10, true); });
  S.on('.yo', 'click', (e) => { if (D.pick == null){ const b = yo.getBoundingClientRect(); answer(e.clientY - b.top < y1 + H + GAP / 2 ? 0 : 2, true); } });   // ようかんそのものを押してもよい
  // 段階のボタンから
  S.go = (q, v) => { D.end = false; D.que = D.que.length && D.que[0] === q ? D.que : [q, ...D.que.filter((x) => x !== q)]; D.q = q; D.pick = null; paint(); bar(false); answer(v, false); };
  S.mise = () => nochi(S, () => D.end ? intoView(S, $('.kazu'), $('.mou')) : intoView(S, $('.ue'), $('.kotae'))); S.miss = () => S.go(1, 2);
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
  ['1画面に', '答えた後も、次の問題でも、上の分数からボタンまでが、送らずに見える高さにする'],
];
const B2 = [
  ['書体', 'UD デジタル 教科書体。無ければ YuKyokasho、Klee One。太さは変えない'],
  ['大きな分数', '72px。高さが860px未満の窓では52px（スマホ40px）。まん中の線は太さ5px（スマホ3px）'],
  ['問い', '44px（低い窓36px、スマホ28px）'],
  ['結果', '30px（低い窓26px、スマホ21px）。理由は16px（スマホ14px）'],
  ['答えるボタン', '24px（スマホ17px）'],
];
const B3 = [
  ['地', 'うすい抹茶 #dce5b8。ようかんの後ろだけ、はしからはしまで #c3d08f の帯'],
  ['文字・線・「つぎの問題へ」', '小豆 #4d1822'],
  ['ようかん', '#6b2632（絵の段階で、面ごとに分ける）'],
  ['答えるボタン', '白に近い #fbfcf3、小豆色の枠2px、角は丸めない'],
];
const B4 = [
  ['形', '高さ84px（低い窓64px、スマホ44px）の直方体。上の面と右の切り口が見える、ななめ上からの向き'],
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
  ['5問の後のお皿', '「5切れのうち、3切れ。」。白い小皿が5枚（スマホは3枚と2枚の2段）。できた問題は1切れのり、まちがいは点線の空き。下に、2つの分数と「できた」「もう一度」'],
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
    { id:'type', now:'手で書く形に近い教科書体。分数を、本文の4倍ほどに。', facts:B2,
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
      tries:[['もう一度動かす', (S) => { S.go(0, 2); S.mise(); }], ['おなじ長さの問題', (S) => { S.go(2, 1); S.mise(); }], ['いちばん細かい問題', (S) => { S.go(4, 2); S.mise(); }]],
      uses:[['web-design/anim', 'スタッガー（時間差）', '全部いっぺんに消さず、左から1組ずつ。数えながら見られます。', '.yo']] },
    { id:'done', now:'できた分がお皿にたまり、まちがえた問題だけをやりなおせる。', facts:B6, open:(S) => S.miss(),
      ask:'まちがえても、やめたくならない教材にします。まちがいを「ちがいます」と言わず、「おしい。」と、正しい答えとわけを出します。5問の後は、[[できた分だけ、ようかんがのったお皿]]に替えます。点数は出しません。[[空いた場所]]をうめるために、まちがえた問題だけをもう一度出し、5切れそろうまで続けられるようにしてください。答えた後は、「つぎの問題へ」に移ります。',
      mine:'お皿＝できた事がたまる場所。空いた場所＝次にやる事。',
      changes:[['まちがえた時', '.kekka', '「おしい。」と、栗色の下線', (S) => S.miss()], ['もう一度の印', '.sara .mada', '四角が点線になる', (S) => S.miss()], ['さいごのお皿', '.ozara', 'まちがえた所だけ、空いている', (S) => S.dish()]],
      tries:[['わざとまちがえる', (S) => { S.miss(); S.mise(); }, '.dai2'], ['さいごのお皿を見る', (S) => { S.dish(); S.mise(); }, '.ozara']],
      uses:[['ux-writing/errors', '責めない言い方', '「不正解」と書かず、「おしい。」と、次に見る所を書きました。', '.kekka'],
        ['learning/plan', '苦手から先に', '2回目は、まちがえた問題だけを出します。', '.sara'],
        ['accessibility/color', '色だけで伝えない', 'できた・もう一度を、形（1切れか点線か）と文字でも分けました。', '.sara']] },
  ],
  fixes:[
    ['まん中に問題の文と、4つの答えのボタンがならぶ、よくあるクイズになった。', '答えの文を選ばせるのでなく、[[2本のようかん]]をくらべさせてください。画面の幅いっぱいに2本を上下でならべ、[[分数]]はその上と下に大きく置きます。ボタンは「上が長い」「おなじ長さ」「下が長い」の3つだけです。'],
    ['正解すると紙ふぶきが出るだけで、なぜ長いのかが分からない。', '紙ふぶきはやめてください。答えた後に、2本を同じ大きさに切りなおし、[[上と下の同じ分]]を、左から1組ずつ消します。[[ちがいの1切れ]]だけを残して、色を変え、大きさを分数で書いてください。'],
  ],
  recipe:[['2本の寸法', '高さ84px・あいだ42px（低い窓64px・34px、スマホ44px・24px）。左のはしをそろえる'], ['切りなおす数', '2つの分母の最小公倍数。6・12・12・10・18'], ['時間', '全体2.3秒。切る0〜19%、消える26〜73%、色が変わる72〜88%、分数が出る84〜100%'], ['色', '抹茶 #dce5b8 と #c3d08f、小豆 #4d1822、栗 #e9ab2c'], ['分数の字', '72px（低い窓52px、スマホ40px）。教科書体']],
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

/* ---------- 器の作品集 ---------- 窯から出したばかりの棚。1つ手に取ると、大きくなって回り、内側の釉薬が見える */
const UTSU = [   // 名前, 釉薬, 口の径cm, 高さcm, 値段, 話, 使い道
  ['飯碗', '飴釉', 12, 6.2, 3800, '内も外も、あめ色です。釉のうすいふちだけ、こげ茶になりました。'],
  ['湯のみ', '外は焼き締め、中は灰釉', 7.6, 8.8, 3200, '外は、釉をかけない土のまま。中には、うす緑の灰釉がたまっています。'],
  ['片口', '外は黒釉、中は粉引', 13, 7.4, 6500, '外は鉄の黒、中は白。つぐ物の色が、よく見えます。'],
  ['鉢', '黒釉に、飴釉のかけ分け', 21, 8.2, 9800, 'まっ黒な鉢の中へ、飴釉をかけました。流れて、底にたまっています。'],
  ['皿', '飴釉と灰釉', 24, 3.6, 5800, '灰釉の皿のまん中に、飴釉を丸く。境目は、溶けてにじみました。'],
  ['花入れ', '外は灰釉、中は黒釉', 6.4, 20, 12000, '肩から灰釉が流れました。口をのぞくと、中は黒です。'],
];
const KAMA = [['6月', 4], ['8月', 12], ['10月', 30]], en = (n) => n.toLocaleString('ja-JP') + '円';
const utsuwaHTML = `
  <header data-box><p class="na">鳴砂 みのり<small>器</small></p><p class="toki">春の窯出し　6点</p></header>
  <div class="tana">
    <div class="p1" data-pic="窯の棚の6点"></div><div class="p2" data-pic="手に取った器"></div>
    <div class="mise"></div>
    <h3>どうぞ、手に取ってください。</h3>
    <div class="narabi" role="radiogroup" aria-label="棚の器。選ぶと、手に取ります">${UTSU.map(([n], i) => `<label><input type="radio" name="ID-u" value="${i}"><span>${n}</span></label>`).join('')}</div>
    <div class="hanasi" data-box><p class="mei"><output></output></p><p class="yu"><output></output></p><p class="hanasu"><output></output></p><p class="sun"><output></output></p>
      <div class="sousa"><button type="button" class="naka" aria-pressed="true">中を見る</button><p class="mawasu"><label for="ID-m">まわす</label><input type="range" id="ID-m" min="0" max="360" step="5" value="0"></p></div></div>
  </div>
  <form class="tanomu" novalidate>
    <h5><output></output></h5>
    <div class="kazu" role="group" aria-label="数"><p>数</p><div><button type="button" class="hera" aria-label="1つへらす">−</button><output class="n"></output><button type="button" class="fuya" aria-label="1つふやす">＋</button></div><p class="kei"><output></output></p></div>
    <fieldset class="kama"><legend>入れる窯</legend><div>${KAMA.map(([m], i) => `<label><input type="radio" name="ID-k" value="${i}"><span><b>${m}</b><small><output></output></small></span></label>`).join('')}</div><p class="utusi"><output></output></p></fieldset>
    <div class="nam"><label for="ID-n">お名前</label><input type="text" id="ID-n" autocomplete="name" aria-describedby="ID-e"><p class="err" id="ID-e" hidden>お名前が、まだです。器の箱に書きます。</p></div>
    <button type="submit" class="go"><output></output></button>
  </form>
  <div class="ato" hidden tabindex="-1"><p class="uke"></p><p class="uti"></p><button type="button" class="back">内容を変える</button></div>
  <footer><p>釉（うわぐすり）は、焼くと溶けてガラスになる、器の衣です。灰に鉄をまぜた釉は、あめ色にも、黒にもなります。</p><p>作り手も器も、架空です。</p></footer>`;

function utsuwa(S){
  const { $, $$, w, nar, data:D } = S, u = 'u' + (++uid); ids(S.root, u);
  if (D.i == null) Object.assign(D, { i:0, n:2, k:0, name:'', naka:true, yaw:0 });
  const box = $('.mise'), W = w, H = box.clientHeight, PX = 100, COL = nar ? 3 : 6, TH = 13 * PI / 180, CM = nar ? .034 : min(.052, (W - 80) / 13800);   // CM = 棚の上での、1cmの大きさ。せまい時は、鉢と皿が重ならない所まで小さく
  // 置き場所（画面の px）。棚板の上の面の高さと、手に取った時のまん中
  const TANA = nar ? [92, 200] : [152], HAND = nar ? [W * .5, 330] : [W * .36, 364], BIG = nar ? [180, 152] : [330, 246];
  const X = (px) => (px - W / 2) / PX, Y = (py) => (H / 2 - py) / PX / cos(TH), SEKI = UTSU.map((_, i) => { const c = i % COL, r = floor(i / COL), m = nar ? 6 : 40; return [X(m + (W - m * 2) * (c + .5) / COL), Y(TANA[r])]; });
  const st = UTSU.map((_, i) => ({ k:i === D.i ? 1 : 0, mesh:null })), cam = { yaw:0, tilt:D.naka ? 1 : 0, spin:0 };
  let G3 = null;

  /* 釉薬の絵：横が1周、縦が断面の線。下地のグラデーションに、流れたすじと、鉄の点を重ねる */
  function tex(T, seed, stops, o = {}){
    const cw = nar ? 768 : 1024, ch = cw / 2, cv = document.createElement('canvas'), g = cv.getContext('2d'), r = rng(seed); cv.width = cw; cv.height = ch;
    const gr = g.createLinearGradient(0, 0, 0, ch); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, cw, ch);
    const wrap = (x, f) => { f(x); f(x - cw); f(x + cw); };
    for (const [n, c, a, y0, y1, wd] of o.suji || []) for (let i = 0; i < n; i++){ const x = r() * cw, s = (y0 + r() * .06) * ch, e = lerp(y0, y1, .35 + r() * .65) * ch, b = wd * (.4 + r()) * cw / 1024; wrap(x, (q) => { const h = g.createLinearGradient(0, s, 0, e); h.addColorStop(0, c + '00'); h.addColorStop(.25, c + a); h.addColorStop(.85, c + a); h.addColorStop(1, c + '00'); g.fillStyle = h; g.beginPath(); g.ellipse(q, (s + e) / 2, b, abs(e - s) / 2, 0, 0, 7); g.fill(); }); }
    if (o.tama){ const [c, y0] = o.tama, n = 96; g.fillStyle = c; for (let d = -.09; d < .1; d += .012){ g.globalAlpha = .16; g.beginPath(); g.moveTo(0, ch); for (let i = 0; i <= n; i++){ const a = i / n * PI * 2; g.lineTo(i / n * cw, (y0 + d + MX.noise(sin(a) * 1.6 + seed, cos(a) * 1.6) * .1 + MX.noise(sin(a) * 6, cos(a) * 6 + seed) * .035) * ch); } g.lineTo(cw, ch); g.fill(); } g.globalAlpha = 1; }   // 底に、釉がたまる
    for (let i = 0; i < (o.mura || 0); i++){ const x = r() * cw, y = r() * ch, q = (20 + r() * 90) * cw / 1024; wrap(x, (z) => { const h = g.createRadialGradient(z, y, 0, z, y, q); h.addColorStop(0, (r() < .5 ? '#ffffff' : '#000000') + '12'); h.addColorStop(1, '#00000000'); g.fillStyle = h; g.fillRect(z - q, y - q, q * 2, q * 2); }); }
    for (let i = 0; i < (o.ten || 0); i++){ g.fillStyle = o.tenC || '#3a2418'; g.globalAlpha = .25 + r() * .55; g.beginPath(); g.arc(r() * cw, r() * ch, (.5 + r() ** 4 * 2.6) * cw / 1024, 0, 7); g.fill(); } g.globalAlpha = 1;
    { const c2 = document.createElement('canvas'), k = c2.getContext('2d'); c2.width = cw; c2.height = ch; k.drawImage(cv, 0, 0); g.clearRect(0, 0, cw, ch); for (let y = 0; y < ch; y += 2){ const d = MX.noise(y / ch * 5, seed) * cw * .022 + MX.noise(y / ch * 17, seed + 5) * cw * .004; for (const q of [-cw, 0, cw]) g.drawImage(c2, 0, y, cw, 2, q + d, y, cw, 2); } }   // まっすぐな すじを、少しゆらす
    const t = new T.CanvasTexture(cv); if (o.naka) t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 8; return t;
  }
  const off = MX.view3(box, (G) => {
    G3 = G; const { T } = G;
    const yaki = (t) => new T.MeshPhysicalMaterial({ map:t, roughness:.34, clearcoat:.8, clearcoatRoughness:.2, side:T.FrontSide }), tuti = (t) => new T.MeshStandardMaterial({ map:t, roughness:.95 });
    // 断面の線：外側（底からふちへ）と、内側（ふちから底のまん中へ）。cm
    const sen = (L, n) => new T.CatmullRomCurve3(L.map(([a, b]) => new T.Vector3(a, b, 0)), false, 'centripetal').getPoints(n).map((p) => new T.Vector2(max(0, p.x), p.y));
    const KATA = [
      { o:[[2.6, 0], [2.7, .7], [2.9, .75], [4.4, 1.7], [5.6, 3.6], [6, 6.1]], i:[[6, 6.1], [5.86, 6.18], [5.66, 5.9], [5.2, 3.7], [4, 1.9], [2, 1.15], [0, 1]], foot:[2.6, .5] },
      { o:[[2.8, 0], [2.9, .5], [3.3, .7], [3.65, 2.4], [3.7, 5.6], [3.8, 8.7]], i:[[3.8, 8.7], [3.68, 8.8], [3.5, 8.5], [3.38, 5.6], [3.3, 2.4], [2.2, 1.1], [0, .95]], foot:[2.8, .4] },
      { o:[[3, 0], [3.1, .7], [3.5, .8], [5.6, 2.4], [6.4, 4.8], [6.4, 7.3]], i:[[6.4, 7.3], [6.24, 7.4], [6.02, 7.1], [6, 4.8], [5.1, 2.6], [2.6, 1.2], [0, 1.05]], foot:[3, .5], kuti:1 },
      { o:[[4.2, 0], [4.3, .9], [4.8, 1], [8.2, 3], [10, 5.8], [10.5, 8.1]], i:[[10.5, 8.1], [10.32, 8.22], [10.05, 7.9], [9.5, 5.9], [7.6, 3.2], [4, 1.6], [0, 1.3]], foot:[4.2, .7] },
      { o:[[5.6, 0], [5.7, .6], [6.3, .7], [9.6, 1.4], [11.6, 2.6], [12, 3.5]], i:[[12, 3.5], [11.8, 3.62], [11.5, 3.35], [9.6, 1.95], [6, 1.25], [3, 1.15], [0, 1.1]], foot:[5.6, .45] },
      { o:[[3.4, 0], [3.6, .4], [5, 3.2], [5.6, 8], [4.9, 12.4], [2.6, 15.6], [2.2, 17.6], [3.2, 19.9]], i:[[3.2, 19.9], [3.06, 20], [2.86, 19.7], [1.8, 17.5], [2.2, 15.4], [4.4, 12], [4.8, 7], [0, 3]], foot:[3.4, .2] },
    ];
    const AME = [[0, '#3b1c0c'], [.1, '#6d3410'], [.34, '#b8661b'], [.75, '#a4530f'], [1, '#6e2f08']], KURO = [[0, '#4a2412'], [.09, '#2a1711'], [.25, '#17120f'], [1, '#120e0d']], HAI = [[0, '#8d8a68'], [.12, '#b9b893'], [.6, '#a9ae88'], [1, '#7c8a63']], SHIRO = [[0, '#b9a78c'], [.08, '#e4ddcd'], [1, '#ded6c4']], TUTI = [[0, '#7c6757'], [.5, '#8a6d59'], [1, '#6f5747']];
        // [外の釉, 外の釉が止まる高さ（0〜1。1なら土のまま）, 中の釉]
    const NURI = [
      [AME, .3, AME, { suji:[[26, '#e59a3c', '55', .05, .95, 6], [18, '#5c2709', '66', .1, 1, 9]], mura:30, ten:260 }, { suji:[[34, '#f0a94a', '3c', 0, .6, 8], [16, '#4f2107', '44', 0, .5, 12]], tama:['#7c380b', .68], mura:44, ten:260 }],
      [null, 1, HAI, {}, { suji:[[34, '#e6e6c4', '66', 0, .6, 7]], tama:['#5e7a55', .66], mura:26, ten:160 }],
      [KURO, .27, SHIRO, { suji:[[20, '#5b3018', '55', 0, .5, 7]], mura:10, ten:60, tenC:'#7a4a26' }, { mura:50, ten:420, tenC:'#80552f' }],
      [KURO, .24, KURO, { suji:[[22, '#5b3018', '55', 0, .55, 9]], mura:10 }, { suji:[[17, '#8a4310', 'dd', 0, .74, 34], [15, '#c8741d', 'cc', 0, .66, 19], [22, '#e8a046', '88', .02, .5, 6]], tama:['#93480f', .64], mura:40, ten:200, tenC:'#3a1a08' }],
      [null, 1, [[0, '#8d8a68'], [.1, '#bab994'], [.5, '#a9ae88'], [1, '#8f9a72']], {}, { suji:[[30, '#e2e2bd', '55', .02, .45, 7]], tama:['#8f4108', .52], mura:60, ten:420 }],
      [[[0, '#7d6f4c'], [.12, '#c0bf99'], [.42, '#b3b38a'], [.72, '#8f9a72'], [1, '#5f6f50']], .3, KURO, { suji:[[44, '#dfe0bd', '88', .12, .9, 7], [34, '#6c7c50', '77', .3, .75, 9], [14, '#8a5a26', '66', .4, .96, 6]], mura:24, ten:320 }, { mura:8 }],
    ];
    const SEG = nar ? 96 : 144;
    UTSU.forEach((U, i) => {
      const K = KATA[i], N = NURI[i], gp = G.group(), in1 = G.group(gp), o = sen(K.o, 60), n = sen(K.i, 60), mid = K.o[K.o.length - 1][1] / 2, r = rng(40 + i);
      const lathe = (P, f) => { const g = new T.LatheGeometry(P.map((p) => new T.Vector2(p.x, p.y)), SEG), a = g.attributes.position, np = P.length; for (let s = 0; s <= SEG; s++) for (let j = 0; j < np; j++){ const q = s * np + j, th = s / SEG * PI * 2, y = a.getY(q), rr = Math.hypot(a.getX(q), a.getZ(q)), wob = 1 + .006 * sin(th * 2 + i) + .0035 * sin(y * 5.2 + th); let R = rr * wob, dy = 0; if (f) [R, dy] = f(R, y, th, j, np); let x = sin(th) * R, z = cos(th) * R;
        if (K.kuti && y > 4.6){ const e = clamp((y - 4.6) / 2.8), d = Math.atan2(sin(th - PI / 2), cos(th - PI / 2)), c = Math.exp(-((d / .27) ** 2)) * e * e; x += c * 2.3; dy -= c * .15; x += 0; z *= 1 - c * .25; }   // 片口：ふちの1か所を、つまんで外へ引く
        a.setXYZ(q, x, y + dy, z); } g.computeVertexNormals(); { const nn = g.attributes.normal; for (let j = 0; j < np; j++){ const p = j, q = SEG * np + j, x = nn.getX(p) + nn.getX(q), y = nn.getY(p) + nn.getY(q), z = nn.getZ(p) + nn.getZ(q), l = Math.hypot(x, y, z) || 1; nn.setXYZ(p, x / l, y / l, z / l); nn.setXYZ(q, x / l, y / l, z / l); } } return g; };
      const add = (g, m) => { const x = G.add(g, m, in1); return x; };
      add(lathe(o), tuti(tex(T, 7 + i, TUTI, { mura:60, ten:700, tenC:'#2d1c13', suji:[[10, '#a5846a', '44', 0, 1, 20]] })));
      if (N[0]) add(lathe(o.slice(floor(o.length * N[1])), (R, y, th, j) => { const k = j === 0 ? MX.noise(sin(th) * 2.2 + i * 9, cos(th) * 2.2) * .5 + MX.noise(sin(th) * 6, cos(th) * 6 + i) * .28 : 0; return [R + (j === 0 ? .012 : .055), -max(0, k) * 1.5]; }), yaki(tex(T, 21 + i, N[0], N[3])));   // 釉は、土より少し外にあり、下のはしが波うつ
      add(lathe(n), yaki(tex(T, 61 + i, N[2], { ...N[4], naka:true })));
      { const f = K.foot, b = add(new T.LatheGeometry([[0, .35], [f[0] - .7, .35], [f[0] - .55, .02], [f[0], 0]].map(([a, c]) => new T.Vector2(a, c)), SEG), tuti(tex(T, 80, TUTI, { ten:200 }))); b.material.side = T.DoubleSide; }
      in1.position.y = -mid; in1.rotation.y = 0; const hw = max(U[2] / 2, 5.6 * (i === 5)), hh = U[3]; st[i] = { ...st[i], gp, mid, big:min(BIG[0] / PX / (hw * 2), BIG[1] / PX / (i === 5 ? hh * .92 + 2 : hh * .4 + hw * 1.84)) };
      const wa = G.add(new T.RingGeometry(K.foot[0] - .5, K.foot[0] + .25, 64), new T.MeshBasicMaterial({ color:'#d8d2c6', transparent:true, opacity:.0 })); wa.rotation.x = -PI / 2; wa.scale.setScalar(CM); wa.position.set(SEKI[i][0], SEKI[i][1] + .004, 0); wa.castShadow = wa.receiveShadow = false; st[i].wa = wa;
    });
    // 棚板と、つっかえの柱
    const ita = G.mat('#4a423b', .92), hasira = G.mat('#6b6056', .95); TANA.forEach((py, r) => { const b = G.box3(W / PX + 3, .13, nar ? 1.15 : 1.75, ita, .02); b.position.set(0, Y(py) - .065, 0); for (const px of nar ? [0, 1] : [0, 1]){ const c = G.cyl(nar ? .07 : .12, nar ? 1.6 : 2.6, hasira, 24); const x = X(px ? W - (nar ? 5 : 18) : (nar ? 5 : 18)); c.position.set(x, Y(py) + (nar ? .8 : 1.3), nar ? -.3 : -.5); c.rotation.z = x * sin(TH) / (H / PX / 2 / Math.tan(8 * PI / 180)); } });
    const hx = X(HAND[0]), hz = 2.4, q0 = new T.Vector3(), q1 = new T.Vector3(hx * .9, Y(HAND[1]) * .9 + hz * Math.tan(TH) * .92, hz);
    G.frame = () => { st.forEach((s, i) => { const k = s.k, e = clamp(k), [sx, sy] = SEKI[i]; q0.set(sx, sy + s.mid * CM, 0); s.gp.position.lerpVectors(q0, q1, k); s.gp.position.z += sin(e * PI) * .9; s.gp.scale.setScalar(lerp(CM, s.big, k)); const ti = lerp(.16, .92, cam.tilt) - (i === 5 ? .1 : 0); s.gp.rotation.set(ti * e, 0, 0); s.gp.children[0].rotation.y = (cam.yaw + cam.spin * (i === D.i ? 1 : 0)) * e; s.wa.material.opacity = .55 * e; }); };
  }, { cam:(() => { const d = H / PX / 2 / Math.tan(8 * PI / 180); return [0, d * sin(TH), d * cos(TH)]; })(), target:[0, 0, 0], fov:16, fit:.01, env:.55, sun:2.5, sunAt:[-4.5, 8, 6], shadow:6, floor:false, orbit:false, label:'窯の棚にならんだ6つの器と、手に取った1つ' });
  S.offs.push(off);
  const redraw = () => { if (S.still || !S.has('move')) for (const m of MX._live) if (m.adv && m.box !== S.root && S.root.contains(m.box)) m.adv(1 / 60); };

  /* 手に取る動き：前へ出て大きくなり、回りながら、口をこちらへ向ける */
  const sp = UTSU.map((_, i) => S.spring({ x:i === D.i ? 1 : 0, hz:.95, z:.86 }, (v) => { st[i].k = v; })), ts = S.spring({ x:D.naka ? 1 : 0, hz:.8, z:.9 }, (v) => { cam.tilt = v; }), ys = S.spring({ x:D.yaw * PI / 180, hz:2.2, z:1 }, (v) => { cam.yaw = v; }), ss = S.spring({ x:0, hz:.42, z:1 }, (v) => { cam.spin = v; });
  function take(i, talk){
    const old = D.i; D.i = i; D.yaw = 0; $('.mawasu input').value = 0; ys.set(0); sp.forEach((p, j) => p.to(j === i ? 1 : 0)); if (i !== old || talk === 'again'){ if (talk === 'again') sp[i].set(0), sp[i].to(1); ss.set(-PI * 2.6); ss.to(0); ts.set(0); ts.to(D.naka ? 1 : 0); } paint(); redraw(); if (talk === true){ nar ? intoView(S, $$('.narabi label')[i], $('.hanasu')) : intoView(S, $('.tana'), $('.sousa')); S.say(`${UTSU[i][0]}を手に取りました。${UTSU[i][5]}`); }
  }
  S.on('.narabi input', 'change', (e) => take(+e.target.value, true));
  const utuwa = { getBoundingClientRect:() => ({ top:$('.tana').getBoundingClientRect().top + (nar ? 244 : 210) }) }, mise = () => intoView(S, utuwa, $('.sousa'));   // 手に取った器とつまみを、いっしょに見える所へ
  S.on('.naka', 'click', () => { mise(); D.naka = !D.naka; ts.to(D.naka ? 1 : 0); paint(); redraw(); });
  S.on('.mawasu input', 'input', (e) => { mise(); D.yaw = +e.target.value; ys.to(D.yaw * PI / 180); redraw(); });
  // 器を指で左右になでても回る
  { let x0 = null, y0 = 0; box.style.touchAction = 'pan-y'; const up = () => { x0 = null; }; box.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = D.yaw; }); box.addEventListener('pointermove', (e) => { if (x0 == null) return; D.yaw = (((y0 + (e.clientX - x0) * .9) % 360) + 360) % 360; $('.mawasu input').value = D.yaw; ys.set(D.yaw * PI / 180); redraw(); }); addEventListener('pointerup', up); S.offs.push(() => removeEventListener('pointerup', up)); }

  /* 頼む所：窯に残っている場所より多い数は、その窯に入らない */
  const nm = $('.nam input'), er = $('.err'), err = (on) => { er.hidden = !on; nm.setAttribute('aria-invalid', String(on)); };
  function paint(){
    const U = UTSU[D.i]; if (KAMA[D.k][1] < D.n){ D.moto = D.k; D.k = KAMA.findIndex((k) => k[1] >= D.n); }
    const mo = S.has('done') && D.moto != null && KAMA[D.moto][1] < D.n ? KAMA[D.moto] : null; $('.utusi output').innerHTML = mo ? `${mo[0]}は あと${mo[1]}点なので、<span class="nb">${KAMA[D.k][0]}の窯に移しました。</span>` : '';
    $$('.narabi input').forEach((x, i) => { x.checked = i === D.i; }); $('.mei output').textContent = U[0]; $('.yu output').textContent = U[1]; $('.hanasu output').textContent = U[5]; $('.sun output').innerHTML = [`口の径${U[2]}cm`, `高さ${U[3]}cm`, en(U[4])].map((x) => `<span class="nb">${x}</span>`).join('　');
    $('.naka').setAttribute('aria-pressed', String(D.naka)); $('.tanomu h5 output').textContent = `この${U[0]}と、同じ物を頼む`; $('.n').textContent = D.n; $('.kei output').textContent = `${en(U[4] * D.n)}`; $('.hera').disabled = D.n <= 1; $('.fuya').disabled = D.n >= 30;
    $$('.kama label').forEach((l, i) => { const ok = KAMA[i][1] >= D.n; l.classList.toggle('off', !ok); const x = l.querySelector('input'); x.disabled = !ok; x.checked = i === D.k; l.querySelector('output').textContent = ok ? `あと${KAMA[i][1]}点` : `${KAMA[i][1]}点まで`; });
    $('.go output').textContent = `${U[0]}を${D.n}点、${KAMA[D.k][0]}の窯で頼む`;
    $('.tanomu').hidden = !!D.sent; $('.ato').hidden = !D.sent; $('.uke').textContent = `${KAMA[D.k][0]}の窯に、${D.n}点分の場所を取りました。`; $('.uti').textContent = `${D.name.trim()}様　${U[0]}（${U[1]}）　${en(U[4] * D.n)}。焼き上がったら、棚の写真をお送りします。`; $$('.narabi input').forEach((x) => { x.disabled = !!D.sent; });
  }
  const step = (d) => { D.n = clamp(D.n + d, 1, 30); paint(); const b = $(d > 0 ? '.fuya' : '.hera'); if (b.disabled) $(d > 0 ? '.hera' : '.fuya').focus(); S.say(`${D.n}点。${$('.kei').textContent}。${$('.utusi').textContent || KAMA[D.k][0] + 'の窯に入ります'}`); };
  S.on('.hera', 'click', () => step(-1)); S.on('.fuya', 'click', () => step(1)); S.on('.kama input', 'change', (e) => { D.k = +e.target.value; D.moto = null; paint(); });
  nm.value = D.name; S.on(nm, 'input', () => { D.name = nm.value; if (nm.value.trim()) err(false); });
  S.on('.tanomu', 'submit', (e) => { e.preventDefault(); if (!S.has('done')){ VD.toast('頼んだ後の画面は、段階6で足します'); return; } if (!D.name.trim()){ err(true); nm.focus(); return; } D.sent = true; paint(); $('.ato').focus({ preventScroll:true }); intoView(S, $('.ato')); S.say($('.uke').textContent); });
  S.on('.back', 'click', () => { D.sent = false; paint(); nm.focus({ preventScroll:true }); });
  S.take = take; S.look = (v) => { D.naka = v; ts.set(v ? 0 : 1); ts.to(v ? 1 : 0); paint(); };
  S.check = () => { D.sent = false; D.name = nm.value = ''; paint(); err(true); }; S.many = () => { D.sent = false; D.n = 5; D.k = 0; paint(); }; S.order = () => { D.name = nm.value = '見本 たろう'; err(false); D.n = 2; D.k = 0; D.moto = null; D.sent = true; paint(); };
  S.onStep(() => { err(false); if (!S.has('done')) D.sent = false; paint(); redraw(); }); paint();
}

/* ---------- もぐらの郵便屋 ---------- 地面の断面。部屋がトンネルでつながり、始めると、もぐらが掘った先が次の画面になる */
const JI = {   // 題字。16×16のドットを、この画面のために1字ずつ打った
  も:'......##........|......##........|......##........|..##########....|......##........|......##........|......##........|..##########....|......##........|......##......##|......##......##|......##......##|......###....##.|.......#######..|........####....|................',
  ぐ:'..........##.#.#|.........##..#.#|........##...#.#|.......##.......|......##........|.....##.........|....##..........|...##...........|...##...........|....##..........|.....##.........|......##........|.......##.......|........##......|.........##.....|..........##....',
  ら:'.....###........|.......####.....|................|...##...........|...##...........|...##..#####....|...##.##...##...|...####.....##..|...###......##..|............##..|............##..|...........##...|..........###...|.......####.....|....####........|................',
  ゆ:'..........##....|..........##....|..##....######..|..##..##..##.##.|..##.##...##..##|..####....##..##|..###.....##..##|..##......##..##|..##......##..##|..##......##.##.|..##...#######..|..........##....|.........###....|........###.....|......###.......|................',
  う:'.....#####......|.........###....|................|.....######.....|...###....###...|...........###..|............##..|............##..|............##..|............##..|...........##...|..........###...|.........###....|.......###......|.....###........|................',
  び:'.............#.#|..######.....#.#|......##..#..#.#|.....##...##....|....##....###...|...##.....####..|..##......##.##.|..##......##..##|..##......##....|..##......##....|..##.....##.....|..##.....##.....|...##...##......|....#####.......|................|................',
  ん:'.......##.......|.......##.......|......##........|......##........|.....##.........|.....##.........|....#####.......|....##..##......|...##...##......|...##...##....##|..##....##....##|..##....##...##.|..##....##..##..|.##......#####..|.##.......###...|................',
};
const MOGU = ['....rrrrr........', '...rrrrrrr.......', '...rrrrrrrrrr....', '..bbbbbbbbb......', '.bbbbbbbbkbbb....', 'bbbbbbbbbbbbbbb..', 'bbyybbbbbbbbbbbnn', 'byyyybbbbbbbbb.n.', 'byyyybbbbbbbb....', 'bbyybbbbbppp.....', 'kbbbbbbbbppppp...', '.kkkkkkkkk.ppp...', '..ppp..ppp.......'];
const EMAKI = { r:'#d3322a', b:'#5b4347', k:'#33232a', p:'#f3a7a0', n:'#d9524f', y:'#f2b632', w:'#ffffff', s:'#a99a8c', t:'#7d6f66', u:'#d3c7b8', l:'#cfe0ea' };
const TEGAMI = ['wwwwwwwwwww', 'wkwwwwwwwkw', 'wwkwwwwwkww', 'wwwkwwwkwww', 'wwwwkrkwwww', 'wwwwwrwwwww', 'wwwwwwwwwww'], ISI = ['...uuuss....', '..uusssssst.', '.uussssssstt', '.usssssssstt', 'uusssssssstt', 'usssssstsstt', 'ussstsssstt.', 'sssssssssttt', '.sssssstttt.', '..tttttttt..'],
  POST = ['..rrrrrrrr..', '.rrrrrrrrrr.', '.rrrrrrrrrr.', '.rkkkkkkkkr.', '.rrrrrrrrrr.', '.rrwwwwwwrr.', '.rrwrrrrwrr.', '.rrwwwwwwrr.', '.rrrrrrrrrr.', '.rrrrrrrrrr.', '...kkkkkk...', '...kkkkkk...'];
const KOTE = ['kkkkkkkk', 'kwwwwwwk', 'kwkwwkwk', 'kwwkkwwk', 'kwwwwwwk', 'kkkkkkkk'];
const LV = [['やさしい', 3, .07, '石は少し'], ['ふつう', 4, .14, '石は多め'], ['むずかしい', 5, .21, '石だらけ']], KEY = ['矢印キー', '十字ボタン'];
const moguraHTML = `
  <div class="mado">
    <div class="iri">
      <h3><span class="ji">もぐら</span><span class="ji">ゆうびん</span></h3>
      <p class="osu">土の中へ、手紙をとどけるゲーム</p>
      <i class="ana a0"></i><i class="ana a1"></i><i class="ana a2"></i><i class="ana a3"></i>
      <div class="heya r1" data-box><label for="ID-n">なまえ</label><input type="text" id="ID-n" maxlength="6" autocomplete="nickname" aria-describedby="ID-h"><small id="ID-h">6文字まで。空なら「もぐら」</small><i class="s" data-pic="もぐら"></i></div>
      <fieldset class="heya r2" data-box><legend>むずかしさ</legend><i class="s"></i><div class="era">${LV.map(([n, c, , t], i) => `<label><input type="radio" name="ID-l" value="${i}"><span><b>${n}</b><i class="te" style="--n:${c}"></i><small>手紙${c}通<br>${t}</small></span></label>`).join('')}</div></fieldset>
      <fieldset class="heya r3" data-box><legend>うごかしかた</legend><i class="s"></i><div class="era">${KEY.map((n, i) => `<label><input type="radio" name="ID-k" value="${i}"><span><b>${n}</b></span></label>`).join('')}</div></fieldset>
      <div class="heya r4" data-box><i class="s"></i><button type="button" class="go">掘りはじめる</button></div>
    </div>
    <div class="tuti" aria-hidden="true"></div>
    <div class="tugi" hidden>
      <div class="kaban"><p class="ka"><output></output></p><p class="si"><output></output></p></div>
      <div class="hata" tabindex="0" role="group"></div>
      <div class="juji" role="group" aria-label="もぐらを動かす">${[['←', '左', -1, 0], ['↑', '上', 0, -1], ['↓', '下', 0, 1], ['→', '右', 1, 0]].map(([c, n, x, y]) => `<button type="button" data-x="${x}" data-y="${y}" aria-label="${n}へ掘る"><output aria-live="off">${c}</output></button>`).join('')}</div>
      <div class="owari" hidden><button type="button" class="mou"><output>もう一度</output></button><button type="button" class="modoru"><output>入口へもどる</output></button></div>
    </div>
  </div>
  <footer><p>ゲームも、もぐらの郵便屋も、架空です。</p></footer>`;

function mogura(S){
  const { $, $$, w, nar, data:D } = S, u = 'm' + (++uid); ids(S.root, u);
  if (D.lv == null) Object.assign(D, { name:'', lv:1, key:nar ? 1 : 0, at:0 });
  $('.tugi').hidden = false; const P = nar ? 3 : 4, T = 12, mado = $('.mado'), H = mado.clientHeight, aw = Math.ceil(w / P), ah = Math.ceil(H / P), N2 = ah * 2, GY = round($('.a0').offsetTop / P) + 2, box = $('.tuti'), tugi = $('.tugi'), iri = $('.iri');
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), wc = document.createElement('canvas'), wg = wc.getContext('2d'); cv.width = wc.width = aw; cv.height = ah; wc.height = N2; cv.style.cssText = `width:${aw * P}px;height:${ah * P}px`; box.append(cv);
  const hx = (c) => (255 << 24 | parseInt(c.slice(5, 7), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16)) >>> 0, hs = (x, y) => { let n = Math.imul(x + 911, 374761393) + Math.imul(y + 77, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };

  /* 題字：1つの四角を P の倍数でならべる */
  const JP = nar ? 3 : w < 900 ? 4 : 6;
  $$('.ji').forEach((e) => { const t = e.textContent; let d = ''; [...t].forEach((c, i) => JI[c].split('|').forEach((r, y) => { for (const m of r.matchAll(/#+/g)) d += `M${i * 17 + m.index} ${y}h${m[0].length}v1h-${m[0].length}z`; })); const W = [...t].length * 17; e.innerHTML = `<span class="yomu">${t}</span><svg viewBox="0 0 ${W} 17" width="${W * JP}" height="${17 * JP}" shape-rendering="crispEdges" aria-hidden="true"><path class="kage" transform="translate(1 1)" d="${d}"/><path d="${d}"/></svg>`; });
  $$('.te').forEach((e) => { const c = document.createElement('canvas'); c.width = 9; c.height = 6; paste(c.getContext('2d'), KOTE, 0, 0); e.style.setProperty('--te', `url(${c.toDataURL()})`); });

  /* 土の絵：1ドットずつ、空・草・土の層・穴を決める。穴の形は、画面の部屋とトンネルの置き場所から取る */
  const SO = [['#c2603a', 0], ['#ab4e2d', 40], ['#944026', 88], ['#7e3520', 150], ['#6b2c1c', 215]].map(([c, d]) => [hx(c), d]), C = Object.fromEntries(Object.entries({ sora:'#7accf4', sora2:'#a9e0fa', kumo:'#ffffff', kusa:'#4fa335', kusa2:'#2f7a2c', heya:'#fbe8c4', ana:'#e2b27c', kage:'#c98f5c', fuchi:'#4a1d12', tubu:'#d98659', kuro:'#5a2416', isi:'#d8c3a5' }).map(([k, c]) => [k, hx(c)]));
  let shapes = [], ready = false;
  const rrect = (x, y, a, b, r) => (px, py) => { const qx = abs(px - x - a / 2) - a / 2 + r, qy = abs(py - y - b / 2) - b / 2 + r; return Math.hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r; };
  const line = (x, y, x2, y2, r) => { const dx = x2 - x, dy = y2 - y, L = dx * dx + dy * dy || 1; return (px, py) => { const t = clamp(((px - x) * dx + (py - y) * dy) / L); return Math.hypot(px - x - dx * t, py - y - dy * t) - r; }; };
  const fromEl = (el, y0 = 0) => { const x = el.offsetLeft / P, y = (el.offsetTop + y0) / P, a = el.offsetWidth / P, b = el.offsetHeight / P; return [x, y, a, b]; };
  const add = (f, x0, y0, x1, y1, room) => { shapes.push({ f, x0:x0 - 4, y0:y0 - 4, x1:x1 + 4, y1:y1 + 4, room }); };
  const addR = ([x, y, a, b], room, r) => add(rrect(x, y, a, b, r), x, y, x + a, y + b, room), addL = (x, y, x2, y2, r) => add(line(x, y, x2, y2, r), min(x, x2) - r, min(y, y2) - r, max(x, x2) + r, max(y, y2) + r, false);
  function ground(x, y){   // 穴の無い時の色
    const e = GY + round(MX.noise(x * .05, 3) * 1.6), bl = hs(x, 5) < .4 ? 2 : hs(x, 9) < .5 ? 1 : 0;
    if (y < e - bl){ const k = kumo(x, y); return k ? C.kumo : y > GY * .62 + MX.noise(x * .03, 9) * 5 ? C.sora2 : C.sora; }
    if (y < e + 3) return y < e + 1 ? C.kusa : hs(x, y) < .5 ? C.kusa : C.kusa2; if (y < e + 4 && hs(x, 21) < .6) return C.kusa2;
    const d = y - GY + MX.noise(x * .035, y * .05) * 11 + MX.noise(x * .16, y * .2, 4) * 2; let c = SO[0][0]; for (const [q, v] of SO) if (d >= v) c = q;
    const h = hs(x >> 1, y), p = MX.noise(x * .31, y * .42, 8); return p > .87 ? C.isi : p < -.86 ? C.kuro : h < .008 ? C.tubu : h > .988 ? C.kuro : c;
  }
  const kumo = (x, y) => [[.08, .2, 9], [.13, .16, 12], [.18, .21, 8], [.86, .3, 10], [.91, .25, 13], [.97, .31, 9]].some(([a, b, r]) => { const X = x - a * aw, Y = (y - b * GY) * 1.9; return X * X + Y * Y < r * r && y < b * GY + 3; });
  function bake(x0, y0, x1, y1){
    x0 = max(0, floor(x0)); y0 = max(0, floor(y0)); x1 = min(aw, Math.ceil(x1)); y1 = min(N2, Math.ceil(y1)); const W = x1 - x0, h = y1 - y0; if (W < 1 || h < 1) return; const im = wg.createImageData(W, h), a = new Uint32Array(im.data.buffer), L = shapes.filter((s) => s.x0 < x1 && s.x1 > x0 && s.y0 < y1 && s.y1 > y0);
    const at = (x, y) => { let d = 9, room = false; for (const s of L){ if (x < s.x0 || x > s.x1 || y < s.y0 || y > s.y1) continue; const v = s.f(x + .5, y + .5); if (s.room && v < -.5) room = true; if (v < d) d = v; } return [d + (d < 4 ? MX.noise(x * .3, y * .3, 2) * .9 : 0), room]; };
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++){ const [d, room] = at(x, y); a[(y - y0) * W + x - x0] = d < 0 ? (at(x, y - 2)[0] >= 0 ? C.kage : room ? C.heya : C.ana) : d < 1.3 && y > GY + 1 ? C.fuchi : ground(x, y); }
    wg.putImageData(im, x0, y0);
  }

  /* 部屋から部屋への道。もぐらは、この線の上だけを歩く */
  const spot = (i) => { const r = $('.r' + (i + 1)), s = r.querySelector('.s'); return [(r.offsetLeft + r.clientLeft + s.offsetLeft + s.offsetWidth / 2) / P, (r.offsetTop + r.clientTop + s.offsetTop + s.offsetHeight / 2) / P]; };
  const SP = [0, 1, 2, 3].map(spot), MITI = [];
  const ends = (el, a, b) => { const [x, y, c, d] = fromEl(el); return c > d ? (a[0] < b[0] ? [[x, y + d / 2], [x + c, y + d / 2]] : [[x + c, y + d / 2], [x, y + d / 2]]) : [[x + c / 2, y], [x + c / 2, y + d]]; };
  SP.forEach((p, i) => { MITI.push({ p, i }); if (i < 3) ends($('.a' + (i + 1)), p, SP[i + 1]).forEach((q) => MITI.push({ p:q })); });
  const LEN = [0]; MITI.slice(1).forEach((m, i) => LEN.push(LEN[i] + Math.hypot(m.p[0] - MITI[i].p[0], m.p[1] - MITI[i].p[1])));
  const node = (i) => LEN[MITI.findIndex((m) => m.i === i)], along = (s) => { let i = 1; while (i < LEN.length - 1 && LEN[i] < s) i++; const k = clamp((s - LEN[i - 1]) / (LEN[i] - LEN[i - 1] || 1)), a = MITI[i - 1].p, b = MITI[i].p; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), b[0] - a[0], b[1] - a[1]]; };
  const M = { s:node(D.at), x:0, y:0, dir:1, rot:0, foot:0 }; let cy = 0, dust = [], tok = 0, play = null;
  function put(){ const [x, y] = along(M.s); M.x = x; M.y = y; }

  function paste(c, A, x, y, o = {}){ const W = A[0].length, h = A.length; for (let j = 0; j < h; j++) for (let i = 0; i < W; i++){ const q = A[j][i]; if (q === '.') continue; let a = i, b = j; if (o.flip) a = W - 1 - i; if (o.rot){ const X = i - W / 2 + .5, Y = j - h / 2 + .5; a = o.rot > 0 ? -Y + W / 2 - .5 : Y + W / 2 - .5; b = o.rot > 0 ? X + h / 2 - .5 : -X + h / 2 - .5; } c.fillStyle = EMAKI[q]; c.fillRect(round(x + a), round(y + b), 1, 1); } }
  function render(){
    if (!ready) return; const c = round(cy / P); g.clearRect(0, 0, aw, ah); g.drawImage(wc, 0, -c);
    if (w > 259) paste(g, POST, round(aw * (nar ? .86 : .8)), GY - 11 - c);
    if (play){ const o = play; for (const k of o.te) if (!k.got) paste(g, TEGAMI, ox + k.x * T, oy + k.y * T + 3 - c); for (const k of o.isi) paste(g, ISI, ox + k[0] * T, oy + k[1] * T + 1 - c); paste(g, POST, ox + o.po[0] * T, oy + o.po[1] * T - c); }
    const A = MOGU.slice(); if (M.foot % 2) A[12] = '....ppppp........'; paste(g, A, round(M.x - 8), round(M.y - 6.5) - c, { flip:M.dir < 0, rot:M.rot });
    for (const p of dust){ g.fillStyle = p.c; g.fillRect(round(p.x), round(p.y) - c, p.r, p.r); }
    iri.style.transform = `translateY(${-c * P}px)`; tugi.style.transform = `translateY(${-c * P}px)`;
  }
  const go = (sec, f, done, e = MX.ease.linear) => { const my = ++tok; S.tween(sec, (k) => { if (my !== tok) return; f(k); render(); if (k >= 1 && done){ tok++; done(); } }, e); };

  /* 入口：さわった部屋へ歩く */
  function walk(i, then){ D.at = i; if (play) return; const a = M.s, b = node(i), d = abs(b - a); if (!S.has('move') || d < .5){ M.s = b; put(); render(); then && then(); return; } go(max(.25, d * P / 560), (k) => { const x0 = M.x; M.s = lerp(a, b, k); put(); M.foot = floor(abs(M.s - a) / 3); const [, , dx, dy] = along(M.s + (b > a ? .01 : -.01)), v = b > a ? 1 : -1; M.rot = abs(dy) > abs(dx) * 1.2 ? (dy * v > 0 ? 1 : -1) : 0; if (!M.rot && abs(M.x - x0) > .01) M.dir = M.x > x0 ? 1 : -1; if (M.rot) M.dir = 1; if (k >= 1){ M.rot = 0; M.foot = 0; } }, then, MX.ease.inOutSine); }

  /* 掘った先：畑のます目 */
  const rows = nar ? 11 : 7, cols = floor((aw - 4) / T), ox = floor((aw - cols * T) / 2), oy = floor((H + $('.hata').offsetTop) / P);
  function gen(lv, seed){
    const [, n, ri] = LV[lv]; for (;; seed++){ const r = rng(seed), k = (x, y) => y * cols + x, isi = new Set(), sc = clamp(floor((M.x - ox) / T), 1, cols - 2), po = [floor(r() * cols), rows - 1], te = []; while (isi.size < round(cols * rows * ri)){ const x = floor(r() * cols), y = floor(r() * rows); if ((abs(x - sc) > 1 || y > 1) && k(x, y) !== k(...po)) isi.add(k(x, y)); }
      for (let c = 0; te.length < n && c < 300; c++){ const x = floor(r() * cols), y = 1 + floor(r() * (rows - 1)); if (isi.has(k(x, y)) || k(x, y) === k(...po) || abs(x - sc) + y < 3 || te.some((t) => abs(t.x - x) + abs(t.y - y) < 4)) continue; te.push({ x, y }); }
      const see = new Set([k(sc, 0)]), q = [[sc, 0]]; for (const [x, y] of q) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= cols || Y >= rows || isi.has(k(X, Y)) || see.has(k(X, Y)) || k(X, Y) === k(...po)) continue; see.add(k(X, Y)); q.push([X, Y]); }   // 歩いて行ける所を全部たどり、手紙とポストにとどく時だけ使う
      if (te.length === n && te.every((t) => see.has(k(t.x, t.y))) && [[1, 0], [-1, 0], [0, -1]].some(([a, b]) => po[0] + a >= 0 && po[0] + a < cols && see.has(k(po[0] + a, po[1] + b)))) return { te, isi:[...isi].map((v) => [v % cols, floor(v / cols)]), has:isi, k, po, x:sc, y:0, n, got:0, hori:0, end:false };
    }
  }
  const cx = (x) => ox + x * T + T / 2, cyy = (y) => oy + y * T + T / 2, nm = () => D.name.trim() || 'もぐら';
  const tell = (m) => { $('.si output').textContent = m; S.say(m); }, bag = () => { $('.ka output').innerHTML = `${esc(nm())}の<span class="nb">かばん　<b>${play ? play.got : 0}／${LV[D.lv][1]}</b>通</span>`; }, esc = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  function scene2(on){ tugi.hidden = !on; iri.inert = on; $('.owari').hidden = true; $('.juji').hidden = D.key === 0; $('.hata').setAttribute('aria-label', '畑。矢印キーで、上下左右に掘る'); }
  // 畑と、その下のボタンが見える所まで送る。題字が上へ出た後に呼ぶので、題字は途中で切れない
  const hatake = () => { if (!play) return; const m = mado.getBoundingClientRect(), k = $('.kaban').offsetTop, e = play.end && S.has('done') ? $('.owari') : D.key ? $('.juji') : $('.hata'), b = e.offsetTop + e.offsetHeight; intoView(S, { getBoundingClientRect:() => ({ top:m.top + k, bottom:m.top + b }) }); };
  let base = 0;
  function start(seed = 5 + D.lv * 40){
    if (play || !ready) return; const my0 = $('.r4'); walk(3, () => {
      scene2(true); const x = M.x, y = M.y, K = fromEl($('.kaban'), H), y2 = K[1] + K[3] - 9; play = gen(D.lv, seed); const o = play, sx = cx(o.x); base = shapes.length; bag(); $('.si output').textContent = S.has('done') ? '手紙をぜんぶ拾って、下のポストへ。' : '畑に着きました。'; addR(K, true, 7); bake(0, K[1] - 6, aw, K[1] + K[3] + 6); let py = y; const r = rng(8); M.rot = 1; M.dir = 1;
      const c0 = iri; c0.style.pointerEvents = 'none'; let okuri = false;
      go(2.1, (k) => { const a = MX.ease.inOutSine(clamp(k / .86)), b = clamp((k - .86) / .14), ny = lerp(y, y2, a); if (ny - py > 1.5 || k >= .86 && py < y2){ addL(x, py, x, ny, 6.4); bake(x - 11, py - 11, x + 11, ny + 11); for (let i = 0; i < 5; i++) dust.push({ x:x + (r() - .5) * 12, y:ny + 5, vx:(r() - .5) * 2.6, vy:-1 - r() * 1.6, r:1 + floor(r() * 2), c:['#c2603a', '#7e3520', '#e2b27c'][i % 3], t:0 }); py = ny; }
        M.y = lerp(y2, cyy(0), b); M.y = b > 0 ? M.y : ny; M.x = b > 0 ? lerp(x, sx, b) : x; M.foot = floor(k * 40); cy = H * MX.ease.inOutCubic(clamp((k - .1) / .76)); if (!okuri && cy > GY * P + 40){ okuri = true; hatake(); } dust = dust.filter((p) => (p.t++, p.x += p.vx, p.y += p.vy, p.vy += .22, p.t < 26)); }, () => { M.rot = 0; M.foot = 0; dust = []; M.x = sx; M.y = cyy(0); cy = H; dig(sx, cyy(0) - 8, sx, cyy(0)); render(); c0.style.pointerEvents = ''; (D.key === 0 ? $('.hata') : $('.juji button:nth-child(3)')).focus({ preventScroll:true }); S.say(`${nm()}が、畑に着きました。手紙は${play.n}通です`); });
    });
  }
  function dig(x, y, x2, y2){ addL(x, y, x2, y2, 5.2); bake(min(x, x2) - 9, min(y, y2) - 9, max(x, x2) + 9, max(y, y2) + 9); }
  let next = null, busy = false;
  function move(dx, dy){
    const o = play; if (!o || o.end || cy < H) return; if (busy){ next = [dx, dy]; return; } const X = o.x + dx, Y = o.y + dy, out = X < 0 || Y < 0 || X >= cols || Y >= rows, st = !out && o.has.has(o.k(X, Y)), po = !out && X === o.po[0] && Y === o.po[1], left = o.n - o.got; M.rot = dy ? dy : 0; if (dx) M.dir = dx; else M.dir = 1;
    const fin = () => { busy = false; M.rot = dy && !po ? M.rot : 0; render(); if (next){ const n = next; next = null; move(...n); } };
    if (out || st || (po && left)){ const x = M.x, y = M.y; busy = true; if (S.has('done')) tell(po ? `あと${left}通。ひろってから、ポストへ。` : st ? '石です。よけて掘ろう。' : 'ここから先は、となりの畑です。'); go(.16, (k) => { const q = sin(k * PI) * 3; M.x = x + dx * q; M.y = y + dy * q; }, () => { M.x = x; M.y = y; fin(); }); return; }
    const x = M.x, y = M.y; busy = true; o.x = X; o.y = Y; o.hori++; if (!po) dig(cx(X - dx), cyy(Y - dy), cx(X), cyy(Y));
    go(.13, (k) => { M.x = lerp(x, cx(X), po ? k * .5 : k); M.y = lerp(y, cyy(Y), po ? k * .5 : k); M.foot = k > .5 ? 1 : 0; }, () => { const t = o.te.find((t) => !t.got && t.x === X && t.y === Y); if (t){ t.got = true; o.got++; bag(); tell(o.got < o.n ? `ひろいました。あと${o.n - o.got}通。` : 'そろいました。ポストへ。'); } if (po) finish(); fin(); });
  }
  function finish(){ const o = play; o.end = true; tell(`${o.n}通、とどけました。${o.hori}マス掘りました。`); if (!S.has('done')) return; $('.juji').hidden = true; $('.owari').hidden = false; $('.mou').focus({ preventScroll:true }); nochi(S, hatake); }
  function back(quiet){ if (!play) return; play = null; busy = false; next = null; tok++; dust = []; const top = cy; cy = 0; shapes.length = base; if (ready) bake(0, 0, aw, N2); D.at = 3; M.s = node(3); M.rot = 0; M.dir = 1; put(); scene2(false); if (quiet){ render(); return; } go(.7, (k) => { cy = top * (1 - k); }, () => { cy = 0; render(); $('.go').focus({ preventScroll:true }); intoView(S, mado); }, MX.ease.inOutCubic); }
  const again = () => { const s = 5 + D.lv * 40 + (D.kai = (D.kai || 0) + 7); back(true); start(s); };

  $$('.heya').forEach((r, i) => { S.on(r, 'focusin', () => { if (S.has('move')) walk(i); }); S.on(r, 'pointerdown', () => { if (S.has('move')) walk(i); }); });
  const inp = $('.r1 input'); inp.value = D.name; S.on(inp, 'input', () => { D.name = inp.value; });
  $$('.r2 input').forEach((x, i) => { x.checked = i === D.lv; }); $$('.r3 input').forEach((x, i) => { x.checked = i === D.key; });
  S.on('.r2 input', 'change', (e) => { D.lv = +e.target.value; }); S.on('.r3 input', 'change', (e) => { D.key = +e.target.value; });
  S.on('.go', 'click', () => { if (!S.has('move')){ VD.toast('掘った先の画面は、段階5で足します'); return; } start(); });
  S.on(tugi, 'keydown', (e) => { const v = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1] }[e.key]; if (!v) return; e.preventDefault(); move(...v); });
  $$('.juji button').forEach((b) => { let t = 0; const v = [+b.dataset.x, +b.dataset.y], stop = () => { clearInterval(t); t = 0; }; S.on(b, 'pointerdown', () => { move(...v); stop(); t = setInterval(() => move(...v), 190); }); S.on(b, 'click', (e) => { if (e.detail === 0) move(...v); }); for (const k of ['pointerup', 'pointerleave', 'pointercancel']) S.on(b, k, stop); S.offs.push(stop); });
  S.on('.mou', 'click', again); S.on('.modoru', 'click', () => back());

  function art(){ if (ready || !S.has('art')) return; ready = true; shapes = []; [0, 1, 2, 3].forEach((i) => addR(fromEl($('.a' + i)), false, 4)); [1, 2, 3, 4].forEach((i) => addR(fromEl($('.r' + i)), true, 7)); bake(0, 0, aw, N2); }
  S.play = () => { back(true); D.at = 2; M.s = node(2); put(); walk(3, () => start()); }; S.walkAll = () => { back(true); M.s = node(0); put(); walk(3); }; S.begin = () => { back(true); start(); };
  // 近い手紙へ順に行き、さいごにポストへ（「とどけた後」を見せる時と、点検用）
  S.auto = (all) => { const o = play; if (!o) return; const way = (tx, ty) => { const from = new Map([[o.k(o.x, o.y), null]]), q = [[o.x, o.y]]; for (const [x, y] of q){ if (x === tx && y === ty) break; for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1]]){ const X = x + a, Y = y + b, k = o.k(X, Y); if (X < 0 || Y < 0 || X >= cols || Y >= rows || o.has.has(k) || from.has(k) || (X === o.po[0] && Y === o.po[1] && !(tx === X && ty === Y))) continue; from.set(k, [x, y]); q.push([X, Y]); } } const L = []; let p = [tx, ty]; while (from.get(o.k(...p))){ L.unshift(p); p = from.get(o.k(...p)); } return L; };
    const hop = ([x, y]) => { dig(cx(o.x), cyy(o.y), cx(x), cyy(y)); o.x = x; o.y = y; o.hori++; const t = o.te.find((t) => !t.got && t.x === x && t.y === y); if (t){ t.got = true; o.got++; } };
    for (;;){ const L = o.te.filter((t) => !t.got).map((t) => way(t.x, t.y)).sort((a, b) => a.length - b.length)[0]; if (!L) break; L.forEach(hop); if (!all) break; } if (all){ const L = way(...o.po); L.slice(0, -1).forEach(hop); o.hori++; M.x = cx(o.x); M.y = cyy(o.y); bag(); finish(); } else { M.x = cx(o.x); M.y = cyy(o.y); bag(); tell(`ひろいました。あと${o.n - o.got}通。`); } render(); };
  S.now = (all) => { back(true); const f = S.tween; S.tween = (s, d) => { d(1); return () => {}; }; start(); S.tween = f; if (all != null) S.auto(all); nochi(S, hatake); };
  S.bump = () => { S.now(); const o = play; for (const [x, y] of o.isi){ const b = [[0, -1, 0, 1], [-1, 0, 1, 0], [1, 0, -1, 0]].find(([a, c]) => x + a >= 0 && x + a < cols && y + c >= 0 && !o.has.has(o.k(x + a, y + c))); if (b && y < 5){ o.x = x + b[0]; o.y = y + b[1]; M.x = cx(o.x); M.y = cyy(o.y); dig(M.x, M.y, M.x, M.y); move(b[2], b[3]); break; } } };
  S.onStep(() => { back(true); art(); if (!S.has('move')){ D.at = 0; M.s = node(0); } put(); render(); }); scene2(false); art(); put(); render();
}

/* ---------- 単語カード ---------- 1枚を大きく見て、めくって、左右の山へ。3つの山が、同じ1本の線の上に立つ */
const TAN = [   // 英語, 意味, 短い文, 文の訳
  ['drizzle', '霧雨', 'It’s only a drizzle.', 'ただの霧雨だよ。'], ['puddle', '水たまり', 'Don’t step in the puddle.', '水たまりに入らないで。'], ['gust', '突風', 'A gust blew my hat off.', '突風で、帽子が飛んだ。'], ['dusk', '夕やみ', 'We got home at dusk.', '夕やみのころ、家に着いた。'], ['hail', 'あられ・ひょう', 'Hail hit the roof.', 'ひょうが、屋根をたたいた。'],
  ['frost', '霜', 'Frost covered the grass.', '霜が、草をおおった。'], ['breeze', 'そよ風', 'A cool breeze came in.', 'すずしいそよ風が入ってきた。'], ['thaw', '雪解け', 'The spring thaw has begun.', '春の雪解けが始まった。'], ['haze', 'もや・かすみ', 'Haze hid the hills.', 'かすみで、丘が見えなかった。'], ['downpour', 'どしゃ降り', 'We ran through the downpour.', 'どしゃ降りの中を走った。'],
];
const tangoHTML = `
  <header data-box><p class="dai3">空もようの英語<span>10語</span></p></header>
  <div class="tukue">
    <div class="ka" aria-hidden="true"></div>
    <div class="pc" data-pic="のこりの束"></div><div class="pl" data-pic="まだの山"></div><div class="pr" data-pic="おぼえた山"></div>
    <button type="button" class="fuda" data-box><span class="omote"><output class="tan" lang="en"></output></span><span class="ura"><output class="imi"></output><output class="bun" lang="en"></output><output class="yaku"></output></span></button>
    <div class="sue" hidden tabindex="-1"><p><output></output></p><button type="button" class="tugi2"><output></output></button></div>
    <button type="button" class="yama l"><span>まだ</span><b><output></output></b><kbd>←</kbd></button>
    <p class="nokori"><span>のこり</span><b><output></output></b><kbd>押すと、めくれる（Space）</kbd></p>
    <button type="button" class="yama r"><span>おぼえた</span><b><output></output></b><kbd>→</kbd></button>
    <button type="button" class="modo" hidden><output>1枚もどす</output></button>
  </div>
  <footer><p>架空の単語カードです。</p></footer>`;

function tango(S){
  const { $, w, nar, data:D } = S;
  if (!D.deck) Object.assign(D, { deck:TAN.map((_, i) => i), no:[], ok:[], log:[], ura:false });
  const box = $('.tukue'), H = box.clientHeight, dpr = min(2, devicePixelRatio || 1), cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = round(w * dpr); cv.height = round(H * dpr); $('.ka').append(cv); g.scale(dpr, dpr);
  const el = (q) => { const e = $(q); return { x:e.offsetLeft, y:e.offsetTop, w:e.offsetWidth, h:e.offsetHeight }; };
  const F = el('.fuda'), AT = nar ? 3 : 5, CW = F.w, CH = F.h, sc = nar ? .36 : .3, base = F.y + CH + AT * 9;   // AT = 1枚の厚さ
  const LINE = nar ? $('.yama.l').offsetTop + 86 : base, side = (r) => { const e = el(r ? '.yama.r' : '.yama.l'); return { x:e.x + e.w / 2, y:LINE }; }, PL = side(0), PR = side(1), PC = { x:F.x + CW / 2, y:base };
  const AO = '#1d2f87', KAMI = '#fffef4', EN = 'Georgia, "Times New Roman", serif', JA = '"BIZ UDPGothic", "Hiragino Sans", "Noto Sans JP", sans-serif', PAD = nar ? 34 : 58, WI = CW - PAD - (nar ? 14 : 30), IM = floor(min(nar ? 30 : 60, WI / 7)), BU = floor(min(nar ? 15 : 25, WI / 13.5)), YK = nar ? 13 : 17, HX = nar ? 17 : 28, HR = nar ? 6 : 10;   // HX・HR = 穴の場所と半径
  // 単語ごとに、カードの幅いっぱいになる字の大きさを出す
  const fit = TAN.map(([t]) => { g.font = `700 100px ${EN}`; return floor(min(nar ? 118 : 190, WI / g.measureText(t).width * 100)); });
  const memo = new Map();
  function face(i, ura, mini){   // カードの1面を、別の画布に刷っておく。mini = 左右の山にのった時の裏（意味だけを、読める大きさで）
    const k = i * 3 + (ura ? mini ? 2 : 1 : 0); if (memo.has(k)) return memo.get(k); const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = round(CW * dpr); c.height = round(CH * dpr); q.scale(dpr, dpr); q.fillStyle = ura ? AO : KAMI; q.beginPath(); q.roundRect(0, 0, CW, CH, nar ? 4 : 6); q.fill(); q.textBaseline = 'middle';
    if (ura && mini){ const t = TAN[i][1], f = min((nar ? 17 : 22) / sc, (CW - 24) / t.length); q.fillStyle = '#fff'; q.textAlign = 'center'; q.font = `700 ${f}px ${JA}`; q.fillText(t, CW / 2, CH / 2); memo.set(k, c); return c; }
    if (ura){ q.fillStyle = '#fff'; const f = IM, y = CH * (nar ? .33 : .37); q.font = `700 ${f}px ${JA}`; q.fillText(TAN[i][1], PAD, y); q.fillStyle = '#dbe88f'; q.font = `400 ${BU}px ${EN}`; q.fillText(TAN[i][2], PAD, y + f * 1.15); q.fillStyle = '#fff'; q.font = `400 ${YK}px ${JA}`; q.fillText(TAN[i][3], PAD, y + f * 1.15 + BU * 1.55); }
    else { q.fillStyle = AO; q.font = `700 ${fit[i]}px ${EN}`; q.fillText(TAN[i][0], PAD - fit[i] * .04, CH * .5); }
    const hx = ura ? CW - HX : HX; q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(hx, CH / 2, HR, 0, 7); q.fill(); q.globalCompositeOperation = 'source-over'; q.strokeStyle = ura ? '#fff' : AO; q.lineWidth = nar ? 1.5 : 2; q.beginPath(); q.arc(hx, CH / 2, HR, 0, 7); q.stroke(); memo.set(k, c); return c;
  }
  /* しなる紙：横を細い短冊に分け、短冊ごとの角度を少しずつ変えて、つないでいく */
  function paper(i, ang, cx, cy, s, up = 0, mini = false){
    const N = nar ? 70 : 110, W = CW * s, h = CH * s, DD = CW * 2.6, P = [[0, 0]]; for (let j = 0; j < N; j++){ const a = ang((j + .5) / N); P.push([P[j][0] + cos(a) * W / N, P[j][1] + sin(a) * W / N, a]); }
    const mx = (P[0][0] + P[N][0]) / 2, lo = min(...P.map((p) => p[1])), L = P.map(([x, z]) => { const k = DD / (DD - (z - lo) - up); return [cx + (x - mx) * k, k, z]; }), O = [...Array(N).keys()].sort((a, b) => L[a][2] + L[a + 1][2] - L[b][2] - L[b + 1][2]);
    const hi = max(...P.map((p) => p[1])) - lo + up; if (hi > 2){ g.fillStyle = `rgba(29,47,135,${(.2 * clamp(1 - hi / (W * 1.6), .35, 1)).toFixed(3)})`; g.beginPath(); g.ellipse(cx, cy + h / 2 + 2, max(20, abs(P[N][0] - P[0][0]) / 2 + 16), 7 + hi * .05, 0, 0, 7); g.fill(); }
    const px = (x) => round(x * dpr) / dpr;   // 短冊のはしを画素にそろえ、つぎ目の線を出さない
    for (const j of O){ const x0 = px(L[j][0]), x1 = px(L[j + 1][0]), ura = x1 < x0, f = face(i, ura, mini), k = (L[j][1] + L[j + 1][1]) / 2, a = P[j + 1][2], X = min(x0, x1), wd = abs(x1 - x0), y = cy - h / 2 * k - up * .35, sx = (ura ? N - 1 - j : j) / N * f.width; if (wd < .02) continue; g.drawImage(f, sx, 0, f.width / N, f.height, X, y, wd, h * k); const d = ura ? -sin(a) * .5 : sin(a); if (abs(sin(a)) > .02){ g.fillStyle = d > 0 ? `rgba(8,14,60,${(d * .34).toFixed(3)})` : `rgba(255,255,255,${(-d * .3).toFixed(3)})`; g.fillRect(X, y, wd, h * k); } }
  }
  const jit = (i, n) => (((i * 37 + n * 17) % 7) - 3) * (nar ? .5 : .9);
  function stack(L, at, s, ura, top = true, lift = 0){   // 山：1枚ごとに、紙の厚みの線を重ねる
    const W = CW * s, h = CH * s, n = L.length; L.forEach((i, j) => { const y = at.y - (j + 1) * AT, x = at.x - W / 2 + jit(i, j); g.fillStyle = ura ? '#c9cfee' : '#fffef4'; g.fillRect(x, y, W, AT); g.fillStyle = AO; g.fillRect(x, y + AT - 1, W, 1); if (j === n - 1 && top){ paper(i, () => ura ? PI : 0, x + W / 2, y - h / 2 - lift, s, 0, s < .99); g.fillStyle = AO; g.fillRect(x, y - lift, W, 1); } });
  }
  // 束をとじるリング。穴を通って、カードの左へ出る。奥の半分は紙の後ろ、手前の半分は紙の上
  function ring(n, mae){ const y = PC.y - n * AT - CH / 2, x0 = F.x - (nar ? 9 : 17), x1 = F.x + HX; g.strokeStyle = AO; g.lineWidth = nar ? 3 : 5; g.beginPath(); g.ellipse((x0 + x1) / 2, y, (x1 - x0) / 2, nar ? 8 : 14, 0, mae ? PI : 0, mae ? PI * 2 : PI); g.stroke(); }
  // まだ1枚も無い山は、カードを置く場所を点線で
  const oku = (at) => { const W = CW * sc, h = CH * sc; g.save(); g.strokeStyle = AO; g.globalAlpha = .55; g.lineWidth = 1.5; g.setLineDash([5, 5]); g.strokeRect(at.x - W / 2, at.y - h, W, h); g.restore(); };
  const topOf = (at, n, s) => at.y - n * AT - CH * s / 2;
  let fly = null, busy = false;
  function render(){
    g.clearRect(0, 0, w, H); if (!S.has('art')) return; g.fillStyle = AO; g.fillRect(0, base, w, 3); if (nar) g.fillRect(0, LINE, w, 3);
    const m = fly, rest = D.deck.slice().reverse(); if (!D.no.length) oku(PL); if (!D.ok.length) oku(PR); stack(D.no, PL, sc, true); stack(D.ok, PR, sc, true); if (m && m.kind === 'back'){ m.draw(); return; }
    const kasane = m && m.nokori ? rest : m || D.ura ? rest.slice(0, -1) : rest; if (rest.length || m) ring(kasane.length, false); stack(kasane, PC, 1, false, !D.ura || !!m); if (kasane.length) ring(kasane.length, true); if (m) m.draw(); else if (D.ura && D.deck.length) { const x = rest.length; stack([rest[x - 1]], { x:PC.x, y:PC.y - (x - 1) * AT }, 1, true); }
  }
  const run = (sec, draw, end, e, nokori) => { busy = true; fly = { draw:() => {}, nokori };   // nokori = とんでいる1枚は、もう束に入っていない
    S.tween(sec, (k) => { fly.draw = () => draw(k); render(); if (k >= 1){ fly = null; busy = false; end(); render(); } }, e || MX.ease.linear); };
  const smooth = (x) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
  function flip(then){ const i = D.deck[0], to = !D.ura, cy = topOf(PC, D.deck.length, 1) ; run(.72, (k) => { const q = to ? k : 1 - k; paper(i, (u) => PI * smooth(q * 1.42 - (1 - u) * .42), PC.x, cy, 1, sin(k * PI) * CW * .05); }, () => { D.ura = to; paint(); if (then) then(); else S.say(to ? `${TAN[i][1]}。${TAN[i][2]} ${TAN[i][3]}` : TAN[i][0]); }); }
  function put(ok){
    if (busy || !D.deck.length) return; if (!D.ura){ flip(); return; } const i = D.deck[0], from = { x:PC.x, y:topOf(PC, D.deck.length, 1) }, L = ok ? D.ok : D.no, at = ok ? PR : PL, y1 = topOf(at, L.length + 1, sc); D.log.push(ok); D.deck.shift(); D.ura = false; paint();
    run(.5, (k) => { const e = MX.ease.inOutCubic(k), b = sin(k * PI) * (ok ? -1 : 1); paper(i, (u) => PI + b * (u - .5) * 1.5, lerp(from.x, at.x, e), lerp(from.y, y1, e) - sin(k * PI) * (nar ? 10 : 46), lerp(1, sc, e), sin(k * PI) * 20, e > .45); }, () => { L.push(i); paint(); if (!D.deck.length) owari(); else S.say(`${ok ? 'おぼえた' : 'まだ'}、${L.length}枚。つぎは ${TAN[D.deck[0]][0]}`); }, null, true);
  }
  function owari(){
    if (!S.has('done')){ VD.toast('10枚を分け終わった後は、段階6で足します'); reset(); return; } paint(); $('.sue').focus({ preventScroll:true }); intoView(S, $('.sue'), nar ? $('.yama.l') : $('.sue')); S.say($('.sue p').textContent);
  }
  function reset(){ Object.assign(D, { deck:TAN.map((_, i) => i), no:[], ok:[], log:[], ura:false }); paint(); render(); }
  function again(){   // 「まだ」の山だけが、まん中へもどる。無ければ、10枚を最初から
    if (busy) return; if (!D.no.length){ reset(); $('.fuda').focus({ preventScroll:true }); return; } const L = D.no.slice(); D.no = []; D.log = [];
    run(.6, (k) => { const e = MX.ease.inOutCubic(k), s = lerp(sc, 1, e), at = { x:lerp(PL.x, PC.x, e), y:lerp(PL.y, PC.y, e) - sin(k * PI) * 24 }; stack(L.slice(0, -1).reverse().slice(0, L.length - 1), at, s, false, false); paper(L[0], (u) => PI * (1 - smooth(k * 1.42 - u * .42)), at.x, at.y - L.length * AT - CH * s / 2, s, sin(k * PI) * 30, e < .4); }, () => { D.deck = L; paint(); $('.fuda').focus({ preventScroll:true }); S.say(`${L.length}枚を、もう一度。${TAN[L[0]][0]}`); }); fly && (fly.kind = 'back');
  }
  function undo(){ if (busy || !D.log.length) return; const ok = D.log.pop(), L = ok ? D.ok : D.no, i = L.pop(), at = ok ? PR : PL, y0 = topOf(at, L.length + 1, sc), y1 = topOf(PC, D.deck.length + 1, 1); D.ura = false; paint(); run(.42, (k) => { const e = MX.ease.inOutCubic(k); paper(i, (u) => PI + sin(k * PI) * (ok ? 1 : -1) * (u - .5) * 1.2, lerp(at.x, PC.x, e), lerp(y0, y1, e) - sin(k * PI) * 30, lerp(sc, 1, e), sin(k * PI) * 20, e < .55); }, () => { D.deck.unshift(i); D.ura = true; paint(); if (!D.log.length) $('.fuda').focus({ preventScroll:true }); S.say(`${TAN[i][0]} を、もどしました`); }, null, true); }
  function paint(){
    const i = D.deck[0], z = i == null; $('.fuda').hidden = z; $('.sue').hidden = !z || busy || !S.has('done'); if (!z){ $('.tan').textContent = TAN[i][0]; $('.imi').textContent = TAN[i][1]; $('.bun').textContent = TAN[i][2]; $('.yaku').textContent = TAN[i][3]; [['--fs', fit[i]], ['--im', IM], ['--bu', BU]].forEach(([k, v]) => $('.fuda').style.setProperty(k, v + 'px')); $('.fuda').style.transform = S.has('art') ? `translateY(${(10 - D.deck.length) * AT}px)` : ''; $('.fuda').classList.toggle('uragaesi', D.ura); $('.ura').setAttribute('aria-hidden', String(!D.ura)); }
    $('.yama.l output').textContent = D.no.length; $('.yama.r output').textContent = D.ok.length; $('.nokori output').textContent = D.deck.length; $('.nokori').classList.toggle('kara', z); $('.modo').hidden = !S.has('done') || !D.log.length;
    if (z){ const n = D.no.length; $('.sue p output').innerHTML = n ? `あと${n}語。` : '10語、<span class="nb">ぜんぶおぼえた。</span>'; $('.tugi2 output').textContent = n ? `この${n}枚を、もう一度` : '10枚を、はじめから'; }
  }
  S.on('.fuda', 'click', () => { if (!busy && D.deck.length){ mise(); flip(); } }); S.on('.yama.l', 'click', () => { mise(); put(false); }); S.on('.yama.r', 'click', () => { mise(); put(true); }); S.on('.modo', 'click', undo); S.on('.tugi2', 'click', again);
  S.on('.tukue', 'keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight'){ e.preventDefault(); put(e.key === 'ArrowRight'); } else if (e.key === 'Backspace' && S.has('done')){ e.preventDefault(); undo(); } });
  const mise = () => intoView(S, $('.tukue'));   // カードと左右の山を、いっしょに見える所へ
  const quiet = (f) => { const t = S.tween; S.tween = (s, d) => { d(1); return () => {}; }; try { f(); } finally { S.tween = t; } };
  S.demo = () => { quiet(() => { reset(); [1, 0, 1].forEach((v) => { flip(); put(!!v); }); }); flip(() => setTimeout(() => { if (S.root.isConnected && D.ura) put(true); }, 500)); };
  S.turn = () => { if (!busy){ if (!D.deck.length) reset(); flip(); } }; S.fin = (n) => quiet(() => { reset(); while (D.deck.length){ const i = D.deck[0]; flip(); put(![3, 7, 8].slice(0, n).includes(i)); } }); S.some = () => quiet(() => { reset(); [1, 1, 0, 1].forEach((v) => { flip(); put(!!v); }); });
  S.onStep(() => { memo.clear(); if (!D.deck.length && !S.has('done')) reset(); D.ura = false; paint(); render(); }); paint(); render();
  document.fonts?.ready.then(() => { if (S.root.isConnected){ memo.clear(); render(); } });
}
const U_NERAI = '[[焼き物の作品集]]を、窯から出したばかりの棚に見せます。[[器]]を1つずつ手に取って中までながめ、気に入ったら、同じ物を頼める1ページにします。';
const U1 = [
  ['6つの器', UTSU.map(([n, y, d, h, p, t]) => `[[${n}]]　${y}　口の径${d}cm　高さ${h}cm　${en(p)}　「${t}」`)],
  ['いちばん上', '左に「[[鳴砂 みのり]]　器」、右に「春の窯出し　6点」'],
  ['棚の左上', '「どうぞ、手に取ってください。」'],
  ['手に取った器', '左に大きく。右に、名前・釉薬・話・寸法と値段、「中を見る」「まわす」'],
  ['頼む所', '「この飯碗と、同じ物を頼む」。数（1〜30）、入れる窯、お名前'],
  ['入れる窯', '6月 あと4点、8月 あと12点、10月 あと30点'],
  ['ボタン', '「飯碗を2点、6月の窯で頼む」。選んだ物に合わせて替わる'],
  ['いちばん下', '「釉（うわぐすり）は、焼くと溶けてガラスになる、器の衣です。灰に鉄をまぜた釉は、あめ色にも、黒にもなります。」「作り手も器も、架空です。」'],
  ['スマホ', '棚は3つずつの2段。その下に、手に取った器、話、頼む所の1列'],
];
const U2 = [
  ['書体', 'ヒラギノ角ゴ。無ければ Yu Gothic、Noto Sans JP'],
  ['本文', '14px、行の高さ1.9、字間0.08em。窯の残りと、いちばん下の説明は13px'],
  ['作り手の名前・棚の言葉', '16px、字間0.2emと0.14em'],
  ['器の名前', '22px、太字、字間0.2em。この画面で、いちばん大きい字'],
];
const U3 = [
  ['地', '灰白 #e5e3de'],
  ['字・ボタン', '鉄の黒 #211c19'],
  ['棚板', '灰をかぶった茶 #4a423b。はしからはしまで通し、前のふちに、器の名前を白い字で'],
  ['選んだ印', 'あめ色 #a5540f。選んだ器の名前だけ、灰白の札にする'],
  ['角と影', '角は丸めない。影は、器が棚に落とす物だけ'],
];
const U4 = [
  ['作り方', 'three.js の LatheGeometry。外と中の断面の線を別々に回し、土と釉も別の面にする'],
  ['大きさ', '6つとも、表の寸法どおり、同じ縮尺'],
  ['釉のつや', 'ざらつき0.34、上にうすいガラスの層。土は0.95で、つやなし'],
  ['釉の流れ', '下のはしは波うち、高台（底の輪）の手前で止まる。中は、底にたまって色が濃い'],
  ['手仕事のゆらぎ', '円を0.6%だけゆがめ、横に、ろくろの細い目を付ける'],
  ['光と向き', '左上から1つ。13度見下ろし、遠くから写した細い画角16度'],
];
const U5 = [
  ['選んだ時', '棚から前へ出て、大きくなる。約1秒'],
  ['回り方', '1回と3割ほど回り、だんだんゆっくりになって止まる'],
  ['かたむき', '横から見た形から、口がこちらを向くまで、約50度'],
  ['空いた場所', '棚に、高台のあとが丸く残る。前の器は、そこへもどる'],
  ['自分で回す', '器を横になでるか、「まわす」のつまみ。「中を見る」で、横からの形にもどる'],
];
const U6 = [
  ['窯に入らない数', '残りより多い窯は、線を引いて「4点まで」。入る窯へ、自動で移る。下に「6月は あと4点なので、8月の窯に移しました。」'],
  ['名前が空', '「お名前が、まだです。器の箱に書きます。」を、欄のすぐ下に'],
  ['頼んだ後', '「6月の窯に、2点分の場所を取りました。」「〇〇様　飯碗（飴釉）　7,600円。焼き上がったら、棚の写真をお送りします。」と「内容を変える」'],
];
IT.utsuwa = XS.item({
  cls:'mx-x-learn-utsuwa', name:'器の作品集：手に取ると回って、内側の釉薬が見える', en:'Potter’s Shelf',
  head:['器の作品集', '器を手に取って見て、同じ物を頼む'],
  kata:['[[作品]]を、いつも置いてある[[棚や台]]に、同じ縮尺でならべる。名前は、棚のふちに小さく。', '1つ選ぶと、[[その作品]]だけが前へ出て、大きくなる。元の場所は、空けておく。', '写真では見えない[[内側や裏]]を、回して見せる。', '見ている[[作品]]の名前が、そのまま下の頼む文に入る。'],
  tags:['作品集', '3D', '灰白とあめ色', '余白'],
  desc:'焼き物の作り手の作品集です。窯から出したばかりの棚に、6つの器がならびます。1つ選ぶと、棚から出てきて、回りながら口をこちらへ向け、内側にたまった釉薬が見えます。指でなでても、つまみでも回せます。気に入ったら、数と窯を選んで、同じ物を頼めます。',
  html:utsuwaHTML, build:utsuwa,
  steps:[
    { id:'frame', now:'上に棚、その下に手に取った1つ。頼む所も、同じ器の名前で続く。', facts:U1,
      ask:U_NERAI + '棚は1本の[[板]]で、画面の左右のはしまで通し、器を横1列に置きます。名前は、板の前のふちに書きます。選んだ器だけを、棚の下に大きく見せ、横に話をそえます。その下も、もう1段の棚のように区切り、頼む所にします。まず灰色の四角と14pxの文字だけで作ってください。',
      mine:'板＝作品が、ふだん置かれている場所。本なら本棚、服なら1本のさお。',
      uses:[['ui-components/input', '数量ステッパー', '数は「−」「＋」で1つずつ。30点までなので、これで足ります。', '.kazu']] },
    { id:'type', now:'字は、いちばん大きくても22px。間を広くあける。', facts:U2,
      ask:'字を小さくして、[[器]]がいちばん大きく見えるようにします。展示の部屋の、[[作品の横の小さな札]]と同じです。見出しも大きくせず、強弱は、字と字の間の広さで付けます。いちばん大きい字は、手に取った器の名前です。行の間も広くあけてください。',
      mine:'小さな札＝主役でない物の大きさ。作品がことば（詩や文）の時は、逆に字を大きくする。',
      uses:[['web-design/style', 'ミニマル', '飾りをへらし、余白と、わずかな大きさの差だけで見せます。', '.tana'],
        ['color-typography/typo', '字間（文字の間隔）', '名前は0.2emあけました。小さい字でも、見出しに見えます。', '.mei']] },
    { id:'color', now:'灰白の地に、鉄の黒。あめ色は、選んだ印だけ。', facts:U3,
      ask:'色は、[[焼き物の材料]]から取ります。地は、灰のような白。字とボタンは、鉄の黒。目を引く[[あめ色]]は、選んだ印だけに使います。板は、灰をかぶった茶色です。器の色がいちばんきれいに見えるよう、ほかの色は足さないでください。',
      mine:'材料の色＝作品が、何でできているか。3色で止める。',
      uses:[['color-typography/theory', 'モノクロマティック（単色）', '地も字も板も、同じ茶色みの濃い・うすい。色の数がふえません。', '.tanomu']] },
    { id:'art', now:'形は断面の線を回して。土はざらざら、釉だけがつやつや。', facts:U4,
      ask:'[[土と釉のちがい]]が、さわれそうに見える絵にします。three.js で、ろくろと同じように、断面の線をぐるりと回して形を作ります。[[土]]はざらざら、[[釉]]はガラスのようにつやつやです。釉は、流れて、底の手前で波うって止まり、中では底に濃くたまります。6つとも、本当の寸法の比で、同じ棚に置いてください。',
      mine:'土と釉＝その作品の、2つの手ざわり。木と金具、布と糸でも同じ。',
      uses:[['3d/material', 'PBR：金属っぽさと粗さ', '同じ茶色でも、ざらつきの数だけで、土と釉に分かれます。', '.mise'],
        ['motion-3d/material', 'うわぐすり：溶けて流れ、しずくのまま固まる', '焼く時の釉の流れ方を見て、止まった後の波うつふちにしました。', '.mise']] },
    { id:'move', now:'棚から前へ → 回りながら口がこちらへ → 中が見えて止まる。', facts:U5, at:'.tana', show:(S) => S.take(S.data.i, 'again'),
      ask:'お店で[[器を手に取った時]]の、見方の順を動きにします。選ぶと、器が棚から前へ出て、近づいた分だけ大きくなります。回りながら、口をゆっくりこちらへ向け、[[内側]]が見える所で止まります。棚には、底のあとだけが残ります。別の器を選んだら、前の器は元の場所へもどします。動くのは、手に取った器だけです。',
      mine:'手に取った時の見方＝全体、横、中の順。道具なら、全体、横、動く所。',
      tries:[['もう一度手に取る', (S) => S.take(S.data.i, 'again')], ['鉢の中を見る', (S) => S.take(3)], ['花入れの口をのぞく', (S) => S.take(5)]],
      uses:[['motion/tune', 'ステージング（見せたい物を目立たせる）', 'ほかの5つは動きません。目が、手に取った1つへ行きます。', '.mise'],
        ['accessibility/keyboard', 'ドラッグの代わり', 'なでて回せない人にも、つまみと「中を見る」のボタンがあります。', '.sousa']] },
    { id:'done', now:'窯に入る数だけ選べて、頼んだ内容が、その場に残る。', facts:U6, open:(S) => S.many(),
      ask:'作り手が[[守れる約束]]だけを、受けられるようにします。[[窯]]に残った場所より多く頼まれたら、その窯を選べなくし、入る窯へ移して、移した事を1行で知らせます。名前が空の時は、何に使うかも書いて、欄の下で知らせます。頼んだ後は、その場所を、取れた窯と数の控えに替え、手に取った器は、そのまま見せておきます。',
      mine:'窯＝一度に作れる数。席や、手のあいた日でも同じ。',
      changes:[['5点にした時', '.kama', '6月の窯が、選べなくなる', (S) => S.many()], ['名前が空の時', '.nam', '何に使うかも書いて知らせる', (S) => S.check()], ['頼んだ後', '.ato', '取れた窯と数の控えになる', (S) => S.order()]],
      tries:[['5点にする', (S) => S.many(), '.tanomu'], ['頼んだ後を見る', (S) => S.order(), '.ato']],
      uses:[['accessibility/forms', 'エラーの特定と説明', '赤い枠だけにせず、何が足りないかと、使い道を文で書きました。', '.nam']] },
  ],
  fixes:[
    ['器の写真が、影の付いた四角いカードで、3列にならんだだけになった。', 'カードはやめてください。[[1本の棚板]]を画面のはしからはしまで通し、[[器]]を本当の寸法の比で、じかに置きます。名前は棚板のふちに書き、値段は、手に取った時だけ見せます。'],
    ['器がプラスチックのように、全部同じつやで光っている。', '[[土の所]]と[[釉の所]]を、別の面に分けてください。土はざらつきを0.95にして、つやを消します。釉だけを0.34にし、下のはしを波うたせ、底の手前で止めます。中は、底へ行くほど色を濃くします。'],
  ],
  recipe:[['棚', '板の前のふち36px（スマホ28pxの2段）'], ['縮尺', '棚の上は1cmが5.2px（スマホ3.4px。タブレットは、器どうしが重ならない約4px）。手に取ると、幅330px・高さ246pxに収まる大きさ'], ['カメラ', '画角16度、13度見下ろす'], ['動き', '前へ出るのに約1秒。1.3回まわって、口が約50度こちらへ'], ['色', '灰白 #e5e3de、鉄 #211c19、あめ #a5540f、棚板 #4a423b']],
  reduce:'前へ出る動きと、回る動きは出ません。選んだ器が、口をこちらへ向けた形に、すぐ替わります。「まわす」のつまみは、同じように使えます。',
  prompt:`${U_NERAI}作り手は[[鳴砂 みのり]]。HTML・CSS・JavaScript と three.js の1ページです。写真は使いません。
・組み方：1本の棚板を画面のはしまで通し、器を横1列に置く。名前は板のふち。選んだ器を棚の下に大きく見せ、横に話。その下に、頼む所。
・文字：小さくする。強弱は、字と字の間の広さで付ける。
・立体：断面の線を回して作る。土はざらざら、釉はつやつや。釉は底の手前で波うって止まり、中では底にたまる。
・動き：選ぶと棚から前へ出て、回りながら口をこちらへ向ける。棚には底のあとが残る。動くのは、手に取った器だけ。
・操作：横になでる、つまみ、ボタンの、どれでも回して見られる。
・頼む所：窯に残った場所より多い数は、その窯を選べなくする。頼んだ後は、控えに替える。
・入れない物：カード、角丸、器にさわる物以外の影、星の評価。
【中身】
${XS.list(U1)}
【文字】
${XS.list(U2)}
【色】
${XS.list(U3)}
【立体】
${XS.list(U4)}
【動き】
${XS.list(U5)}
【状態】
${XS.list(U6)}`,
  code:`<!-- このまま .html として保存すると動く（ネット接続が要る）。断面の線を回して碗を作り、押すと中を見せる -->
<style>body{ margin:0; background:#e5e3de; } button{ position:fixed; left:20px; top:20px; padding:12px 20px; }</style>
<button id="naka">中を見る</button>
<script type="importmap">{ "imports":{ "three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js" } }</script>
<script type="module">
import * as THREE from 'three';
const r = new THREE.WebGLRenderer({ antialias:true, alpha:true }); r.setSize(innerWidth, innerHeight); document.body.append(r.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(16, innerWidth / innerHeight, 1, 200);
cam.position.set(0, 14, 62); cam.lookAt(0, 0, 0);
const hi = new THREE.DirectionalLight('#fff4e2', 3); hi.position.set(-8, 14, 12); scene.add(hi, new THREE.HemisphereLight('#ffffff', '#8a7a68', 1.6));
// 断面の線（中心からの距離, 高さ。cm）。外と中を別々に回す
const wan = new THREE.Group(); scene.add(wan);
const mawasu = (sen, iro, zara) => wan.add(new THREE.Mesh(
  new THREE.LatheGeometry(new THREE.SplineCurve(sen.map(([x, y]) => new THREE.Vector2(x, y - 3))).getPoints(50), 96),
  new THREE.MeshPhysicalMaterial({ color:iro, roughness:zara, clearcoat:zara < .5 ? .8 : 0, side:THREE.DoubleSide })));
mawasu([[2.6, 0], [2.8, .7], [4.4, 1.7], [5.6, 3.6], [6, 6.1]], '#8a6d59', .95);        // 外は土。つやなし
mawasu([[6, 6.1], [5.7, 5.9], [5.2, 3.7], [4, 1.9], [2, 1.15], [0, 1]], '#a5540f', .34);  // 中は釉。つやあり
let miru = false, k = 0;
naka.onclick = () => { miru = !miru; naka.textContent = miru ? '横から見る' : '中を見る'; };
r.setAnimationLoop(() => {
  k += ((miru ? 1 : 0) - k) * .06;                       // 目標へ、少しずつ近づける
  wan.rotation.x = .1 + k * .8; wan.rotation.y = k * 8;  // 口をこちらへ向けながら、回る
  r.render(scene, cam);
});
</script>`,
});
const M_NERAI = '[[ゲームの入口]]を、地面をたてに切った絵で見せます。決めることを1つずつ土の中の部屋に入れ、[[もぐら]]が部屋から部屋へ歩き、そのまま次の画面まで掘っていきます。';
const M1 = [
  ['題と説明', '「[[もぐらゆうびん]]」「[[土の中へ、手紙をとどけるゲーム]]」'],
  ['1の部屋', '「なまえ」。6文字まで。空なら「もぐら」'],
  ['2の部屋', '「むずかしさ」。[[やさしい（手紙3通、石は少し）]]、[[ふつう（手紙4通、石は多め）]]、[[むずかしい（手紙5通、石だらけ）]]。はじめは「ふつう」'],
  ['3の部屋', '「うごかしかた」。矢印キーか、十字ボタン。はじめは、パソコンなら矢印キー、スマホなら十字ボタン'],
  ['4の部屋', '「掘りはじめる」のボタンだけ'],
  ['ならべ方', '上の段の左に1、右に2。下の段の左に3、右に4。1→2は横、2→3はたて、3→4は横のトンネル'],
  ['スマホ', '4つの部屋をたて1列に。右がわの1本のたて穴でつなぐ'],
  ['いちばん下', '「ゲームも、もぐらの郵便屋も、架空です。」'],
];
const M2 = [
  ['題字', '1字16×16のドット。1ドットは6px（スマホ3pxで、「もぐら」「ゆうびん」の2行）'],
  ['読む字', 'BIZ UDPGothic の太字。無ければヒラギノ角ゴ、Noto Sans JP'],
  ['大きさ', '部屋の名前18px、選ぶ言葉17px、ボタン22px、小さい説明13px（スマホは15・13・19・13px）'],
];
const M3 = [
  ['空と草', '空 #7accf4、草 #4fa335。地面の線は、上から160px（スマホ124px）'],
  ['土', '赤茶 #ab4e2d。深い所は #7e3520'],
  ['部屋', '灯りのついた、うすい黄 #fbe8c4。トンネルは #e2b27c'],
  ['字と枠', 'こげ茶 #3a1610。選んだ物は、この色でぬりつぶして白い字'],
  ['赤', '#d3322a。「掘りはじめる」だけ'],
];
const M4 = [
  ['ドット', '土・草・空・もぐらは、全部同じ大きさの4px（スマホ3px）の四角。角は丸めず、ぼかさない'],
  ['土の層', '上から #c2603a、#ab4e2d、#944026、#7e3520、#6b2c1c。境目はゆるく波うつ'],
  ['部屋とトンネル', 'ふちは、でこぼこのこげ茶。天井の下に、うすい影'],
  ['もぐら', '横17×たて13ドット。赤いぼうし、黄色のかばん、桃色の鼻と手'],
  ['地上', '雲と、赤いポスト。むずかしさには、手紙の絵を通数だけならべる'],
];
const M5 = [
  ['部屋をさわる', 'もぐらが、トンネルを通ってその部屋へ歩く。1秒に560px'],
  ['始める', '全体2.1秒。4の部屋の床を真下へ掘り、画面ごと下へ送る'],
  ['掘ったあと', '通った所が、部屋とつながるトンネルとして残る。土のつぶが、上へとんで落ちる'],
  ['着いた所', '細長い部屋に「〇〇のかばん 0／4通」。その下に、手紙・石・ポストの畑'],
];
const M6 = [
  ['畑', '1ます48px、たて7ます（スマホ36px、たて11ます）。横は、幅に入るだけ'],
  ['石の数', 'ます目の7%・14%・21%'],
  ['動かす', '1回で1ます掘る。矢印キー、または下の4つのボタン（押したままで続けて掘る）'],
  ['知らせ', '石「石です。よけて掘ろう。」、早いポスト「あと2通。ひろってから、ポストへ。」'],
  ['終わり', '「4通、とどけました。31マス掘りました。」と「もう一度」「入口へもどる」。名前や選んだ物は残す'],
];
IT.mogura = XS.item({
  cls:'mx-x-learn-mogura', name:'もぐらのゲームの入口：掘った先が、次の画面になる', en:'Mole Post Title Screen',
  head:['もぐらのゲームの入口', '名前・むずかしさ・動かし方を決めて、始める'],
  kata:['[[地面]]をたてに切った絵の中に、決めることを1つずつ[[部屋]]にして置く。', '部屋どうしを[[トンネル]]でつなぎ、つながりで、決める順番を見せる。', '[[主人公]]が、いまさわっている部屋にいる。', '始めると、[[主人公]]が道を作りながら進み、その先が次の画面になる。'],
  tags:['ゲーム', 'ドット絵', '赤茶と空色', '子ども向け'],
  desc:'ゲームを始める前の画面です。地面の中の部屋で、名前・むずかしさ・動かし方を決めます。さわった部屋へ、もぐらがトンネルを通って来ます。始めると、もぐらが床を掘り、画面ごと下へもぐって、掘った先がそのまま次の画面になります。手紙を拾ってポストへとどける、短い1場面まで遊べます。',
  html:moguraHTML, build:mogura,
  steps:[
    { id:'frame', now:'地面の線の下に、4つの部屋。トンネルのつながりが、決める順番。', facts:M1,
      ask:M_NERAI + '上の4分の1が[[空と題]]、残りが土です。部屋は4つで、そろえて格子にせず、少しずつずらします。となりの部屋とは、同じ太さの[[トンネル]]でつなぎ、地上からの入口も1本あけます。最後の部屋には、始めるボタンだけを置きます。まず灰色の線と14pxの文字だけで作ってください。',
      mine:'部屋＝決めること1つ。船の中、木の枝、ビルの階でも同じ。順番があるので、道でつなぐ。',
      uses:[['ui-components/input', 'チェックボックス／ラジオボタン', '1つだけ選ぶ物なので、ラジオボタンを大きなタイルにしました。', '.r2']] },
    { id:'type', now:'題字だけを大きなドットに。読む字は、読みやすい太字のまま。', facts:M2,
      ask:'[[昔のゲーム機]]のような題字と、[[子どもにも読める字]]を、はっきり分けます。題字は、16×16のドットで1字ずつ打ち、空いっぱいの大きさにします。それ以外は、ドットにせず、線の太さがそろったゴシックの太字です。部屋の名前、選ぶ言葉、説明の順に小さくします。',
      mine:'ドット＝その世界らしさ。題だけに使い、読む字と混ぜない。',
      uses:[['color-typography/jpfont', 'DotGothic16', '自分で打つのが大変な時は、この書体で近い題字になります。', 'h3']] },
    { id:'color', now:'空の明るい青と、土の赤茶。赤は、始めるボタンだけ。', facts:M3,
      ask:'[[晴れた日の地面]]を切った色にします。空は明るい青、草は緑の細い帯、その下は赤茶の[[土]]です。部屋の中は、灯りがついたうすい黄色にして、こげ茶の字を読みやすくします。いちばん目立つ赤は、[[始めるボタン]]だけに使い、最後に行く所を先に見せてください。',
      mine:'部屋の色＝字を読む所なので、いちばん明るく。赤＝最後に押す所。',
      uses:[['game-dev/patterns', '視線の誘導', '画面に赤は1つ。説明が無くても、行き先が分かります。', '.go']] },
    { id:'art', now:'部屋もトンネルも、掘った穴に。全部が、同じ大きさのドット。', facts:M4,
      ask:'四角い部屋を、[[もぐらが手で掘った穴]]に見せます。canvas に、全部同じ大きさの四角でかく、ドット絵にします。部屋とトンネルは1つにつながった穴で、ふちはでこぼこです。土は、深いほど濃い5つの層にします。字の後ろには、もようを入れません。[[もぐら]]は、ぼうしとかばんで、郵便屋だと分かるようにしてください。',
      mine:'もぐら＝使う人の代わりに動く主人公。持ち物で、仕事が分かるようにする。',
      uses:[['image-prompts/style', 'pixel art / 16-bit / 8-bit', '絵をAIに頼む時の言葉です。ここでは、同じ考えを canvas でかきました。', '.mado']] },
    { id:'move', now:'さわった部屋へ歩く → 始めると床を掘る → 掘った先が次の画面。', facts:M5, at:'.mado', show:(S) => S.play(),
      ask:'画面の切りかえを、[[もぐらが掘って進むこと]]で見せます。部屋をさわると、もぐらがトンネルを通って、そこへ歩いて来ます。始めると、最後の部屋の床を真下へ掘りだし、画面は[[もぐら]]を追って下へもぐります。通った後には、本当に穴が残ります。暗くしたり、ぱっと替えたりせず、掘った先に、次の場面の畑が見えてくるようにしてください。',
      mine:'掘って進む＝主人公のいつもの仕事。船なら進む、エレベーターなら下りる。',
      tries:[['もう一度動かす', (S) => S.play()], ['部屋を順に歩く', (S) => S.walkAll()]],
      uses:[['motion-machines/build', 'シールド掘進機の掘る・組む', '進んだ分だけ後ろにトンネルができる見せ方を、もぐらに使いました。', '.mado'],
        ['game-dev/mech', 'カメラ追従', '画面は、もぐらより少し遅れて動きだし、着く少し前に止まります。', '.mado']] },
    { id:'done', now:'1場面だけ遊べて、終わったら、同じ設定でもう一度か、入口へ。', facts:M6, open:(S) => S.bump(),
      ask:'掘った先で、[[手紙を拾ってポストへとどける]]1場面だけを遊べるようにします。時間の制限も、失敗もありません。[[石]]に当たったら、少しはね返り、どうすればよいかを上の部屋に1行で出します。石は乱数で置き、作った後に、手紙とポストの全部へ行けるかを、道をたどって確かめ、だめなら作りなおします。とどけ終わったら、下のボタンを「もう一度」と「入口へもどる」に替えてください。',
      mine:'1場面＝おためし。1分で終わる長さにして、続きを作りたくなった所で止める。',
      changes:[['石に当たった時', '.kaban', 'どうすればよいかを1行で', (S) => S.bump()], ['ぜんぶとどけた後', '.owari', 'もう一度と、入口へもどる', (S) => S.now(true)]],
      tries:[['石に当たってみる', (S) => S.bump(), '.tugi'], ['とどけた後を見る', (S) => S.now(true), '.tugi']],
      uses:[['game-dev/mech', '経路探索（A*）', 'ここでは近い順にたどる簡単な方法で、行けない手紙が無いかを確かめます。', '.hata'],
        ['accessibility/keyboard', '矢印キー', '畑を選んでいる間だけ、画面を送らずに、もぐらを動かします。', '.hata']] },
  ],
  fixes:[
    ['まん中に題とボタンがたてにならび、後ろに土の絵をしいただけになった。', '入力欄を、絵の上に重ねないでください。[[土]]の中に穴を4つ掘り、[[名前・むずかしさ・動かし方・始める]]を1つずつ入れて、トンネルでつなぎます。穴のふちはでこぼこにし、部屋と土を、同じ1枚の絵にしてください。'],
    ['始めると暗くなって、次の画面がぱっと出る。', '暗くするのをやめてください。次の画面を、入口のすぐ下につなげて置きます。[[もぐら]]が床を掘って下りるのに合わせて、画面を2.1秒で1枚分だけ下へ送り、[[掘った穴]]は消さずに残してください。'],
  ],
  recipe:[['ドット', '4px（スマホ3px）。題字だけ6px（スマホ3px）'], ['画面の高さ', '入口も次の場面も560px（スマホ644px）。たてに2枚つなげる'], ['時間', '歩くのは1秒に560px。掘るのは2.1秒、1ますは0.13秒'], ['色', '空 #7accf4、草 #4fa335、土 #ab4e2d、部屋 #fbe8c4、赤 #d3322a'], ['石', 'ます目の7%・14%・21%。かならず全部とどく']],
  reduce:'もぐらは歩かず、さわった部屋にすぐ移ります。始めると、掘る動きを見せずに、掘り終わった穴と次の場面へ替わります。',
  prompt:`${M_NERAI}HTML・CSS・JavaScript と canvas だけの1ページです。外部の画像は使いません。
・組み方：上の4分の1が空と題、残りが土。部屋を4つ、少しずつずらして置き、同じ太さのトンネルでつなぐ。最後の部屋は、始めるボタンだけ。
・文字：題字だけ16×16のドットで大きく。読む字は、太いゴシックのまま。
・絵：全部同じ大きさの四角でかくドット絵。部屋とトンネルは1つにつながった、でこぼこの穴。
・動き：さわった部屋へ、もぐらが歩く。始めると床を掘り、画面がもぐらを追って下へもぐる。掘った穴は残り、その先が次の場面になる。
・次の場面：手紙を拾ってポストへとどける1場面だけ。石は乱数で置き、全部へ行けることを確かめる。時間の制限と失敗は無い。
・入れない物：暗転、角丸のカード、点数の順位、課金の案内。
【中身】
${XS.list(M1)}
【文字】
${XS.list(M2)}
【色】
${XS.list(M3)}
【絵】
${XS.list(M4)}
【動き】
${XS.list(M5)}
【次の場面】
${XS.list(M6)}`,
  code:`<!-- このまま .html として保存すると動く。もぐらが掘った先が、次の画面になる -->
<style>
  body{ margin:0; } .mado{ position:relative; width:600px; height:400px; overflow:hidden; }
  canvas{ position:absolute; left:0; top:0; image-rendering:pixelated; width:600px; height:800px; }
  .heya{ position:absolute; left:40px; top:200px; font:700 18px sans-serif; } .heya button{ padding:12px 20px; }
</style>
<div class="mado"><div id="sekai"><canvas id="e" width="150" height="200"></canvas>
  <div class="heya"><button id="hajime">掘りはじめる</button></div>
  <p class="heya" style="top:540px">ここが、次の画面です</p></div></div>
<script>
const P = 4, g = e.getContext('2d'), ana = [[8, 46, 84, 28], [8, 126, 134, 26]];      // 部屋：左, 上, 幅, 高さ（1ドット＝4px）
const iro = (x, y) => y < 24 ? '#7accf4' : y < 27 ? '#4fa335' : ['#ab4e2d', '#944026', '#7e3520'][Math.min(2, y / 70 | 0)];
const naka = (x, y) => ana.some(([a, b, w, h]) => { const d = Math.sin(x * .9) + Math.sin(y * 1.1); return x > a + d && x < a + w + d && y > b + d && y < b + h + d; });   // ふちを、でこぼこに
function kaku(y0 = 0, y1 = 200){ for (let y = y0; y < y1; y++) for (let x = 0; x < 150; x++){ g.fillStyle = naka(x, y) ? '#fbe8c4' : iro(x, y); g.fillRect(x, y, 1, 1); } }
const mogura = (x, y) => { g.fillStyle = '#5b4347'; g.fillRect(x - 6, y - 5, 12, 10); g.fillStyle = '#d3322a'; g.fillRect(x - 5, y - 8, 9, 3); g.fillStyle = '#f3a7a0'; g.fillRect(x - 3, y + 5, 6, 3); };
kaku(); mogura(78, 64);
hajime.onclick = () => {
  hajime.disabled = true; const t0 = performance.now(), miti = [71, 60, 14, 4]; ana.push(miti);   // 掘った道も、穴の1つ
  requestAnimationFrame(function f(now){
    const k = Math.min(1, (now - t0) / 2100), s = k * k * (3 - 2 * k), y = 64 + s * 76;
    miti[3] = y - 60; kaku(50, 160); mogura(78, Math.round(y));
    sekai.style.transform = 'translateY(' + -Math.round(s * 100) * P + 'px)';                    // 画面が、もぐらを追う
    if (k < 1) requestAnimationFrame(f);
  });
};
</script>`,
});
const T_NERAI = '[[英語の単語カード]]を、机の上でめくって左右の山に分ける、いつもの覚え方のまま画面にします。10枚を、おぼえた物と、まだの物に分けます。';
const T1 = [
  ['カード', TAN.map(([a, b, c, d]) => `[[${a}]]　${b}　${c}　${d}`)],
  ['見出し', '左上に「[[空もようの英語]]」「10語」'],
  ['表と裏', '表は英語だけ。裏は、意味・短い文・文の訳を、左寄せで'],
  ['左と右の山', '左「まだ」0、右「おぼえた」0。数は「まだ 3」のように横にならべる。山と数の全体が、押せるボタン'],
  ['まん中の下', '「のこり」10、「押すと、めくれる（Space）」。左右の山の下には、← と →'],
  ['分け方', 'めくってから、左か右を押すと、次のカードが出る。めくる前に押したら、先にめくる'],
  ['いちばん下', '「架空の単語カードです。」'],
  ['スマホ', '上にカード、その下に左右の山。線は、それぞれの下に1本ずつ'],
];
const T2 = [
  ['英語', 'Georgia の太字。カードの幅いっぱいになる大きさを、単語ごとに計算。いちばん大きくて190px（スマホ118px）'],
  ['意味', 'BIZ UDPGothic の太字60px（スマホ30px）'],
  ['短い文', 'Georgia の普通の太さ25px（スマホ15px）。訳はゴシック17px（スマホ13px）'],
  ['山の上のカード', '意味だけを、太字22px（スマホ17px）まで、まん中に'],
  ['山の数', 'Georgia の太字64px（スマホ48px、「のこり」は30px）'],
  ['ほかの字', '18px、キーの案内は14px（スマホ16px・13px）'],
];
const T3 = [
  ['机', 'うすい黄緑 #dbe88f'],
  ['字と線', '濃い群青 #1d2f87'],
  ['カードの表', '紙の白 #fffef4 に、群青の字'],
  ['カードの裏', '群青の地に、白い意味と、黄緑の文'],
];
const T4 = [
  ['カード', '540×306px（画面がせまい時は、横幅の57%まで。スマホは幅いっぱい×166px）。'],
  ['穴とリング', '左はしから28px（スマホ17px）に、直径20px（スマホ12px）の丸い穴。机の色が見え、ふちは群青。太さ5px（スマホ3px）の群青のリングが、穴からカードの左へ出る'],
  ['1枚の厚さ', '5px（スマホ3px）。白い紙と、群青の線1本。左右に少しずつずらす'],
  ['左右の山', '同じカードを0.3倍（スマホ0.36倍）で。裏を上にして積む。まだ無い時は、置く場所を点線で'],
  ['線', '太さ3px。はしからはしまで。3つの山が、この上に立つ'],
];
const T5 = [
  ['めくる', '0.72秒。右のはしが先に起き、左のはしは約0.2秒おくれる。裏は、左右が逆にならない向きで出す'],
  ['しなり方', 'カードを横に110本（スマホ70本）の短冊に分け、1本ずつ角度を変えて、すき間なくつなぐ'],
  ['影', '起きた所は暗く、こちらへ向いた所は明るく。机の影は、高く上がるほどうすい'],
  ['山へ送る', '0.5秒。少し持ち上がり、反りながら小さくなって、山の上にのる'],
];
const T6 = [
  ['1枚もどす', 'カードの右上のボタンか Backspace。山の上の1枚が、裏のまま、まん中へもどる'],
  ['まだが残った時', '「あと3語。」「この3枚を、もう一度」。押すと、左の山だけが、まん中へもどる'],
  ['全部おぼえた時', '「10語、ぜんぶおぼえた。」「10枚を、はじめから」'],
];
IT.tango = XS.item({
  cls:'mx-x-learn-tango', name:'単語カード：紙がしなって裏返り、左右の山が高くなる', en:'Vocabulary Flash Cards',
  head:['英語の単語カード', '10枚をめくって、おぼえた物と、まだの物に分ける'],
  kata:['いま見る[[1枚]]を、画面のまん中に、いちばん大きく置く。', '分ける先の2つの[[山]]を、左右に置く。山そのものが、押すボタンになる。', '分けるたびに山が[[1枚ぶん]]高くなり、進み具合は、山の高さで分かる。', '終わったら、[[まだの山]]だけを、もう一度まん中へもどす。'],
  tags:['学習', '欧文の太字', '黄緑と群青', '紙の動き'],
  desc:'空もようの英語を10語おぼえる、単語カードです。カードを押すと、紙がしなって裏返り、意味と短い文が出ます。おぼえた物は右、まだの物は左の山へ。1枚ごとに山が高くなり、まだの山だけを、なくなるまでくり返せます。マウスでも、指でも、左右のキーでも使えます。',
  html:tangoHTML, build:tango,
  steps:[
    { id:'frame', now:'まん中に大きな1枚、左右に山。3つとも、同じ線の上に立つ。', facts:T1,
      ask:T_NERAI + 'いま見る1枚を、まん中に大きく置きます。左が[[まだの山]]、右が[[おぼえた山]]で、3つの底を同じ1本の線にそろえます。線の下に、それぞれの枚数を書きます。めくる前に、頭の中で[[意味]]を思い出してほしいので、表には英語だけを出してください。まず灰色の線と14pxの文字だけで作ります。',
      mine:'まん中の1枚＝いま考える物。左右の山＝分ける先。写真の整理なら「残す・消す」。',
      uses:[['learning/remember', '読み返すより、思い出す', '意味を先に見せず、思い出してから、めくってもらいます。', '.fuda']] },
    { id:'type', now:'英語が、カードの幅いっぱい。日本語は、支える役。', facts:T2,
      ask:'[[英語のつづり]]が、形ごと目に残るようにします。英語は、線の太い所と細い所の差がある、セリフの太字にします。[[どの単語]]も、カードの幅いっぱいになる大きさにするので、短い単語ほど大きくなります。日本語は、太さのそろったゴシックで、英語より小さくします。山の枚数も、英語と同じ書体で大きく見せてください。',
      mine:'幅いっぱいの字＝覚えてほしい物。1つだけにして、ほかは小さく。',
      uses:[['color-typography/typo', 'セリフ／サンセリフ', '英語はセリフ、日本語はゴシック。役の違いが、形で分かれます。', '.fuda'],
        ['color-typography/typo', 'ジャンプ率', 'いちばん大きい英語と、案内の字の差を、10倍以上にしました。', '.tukue']] },
    { id:'color', now:'黄緑の机に、群青1色。裏返すと、白と群青が入れかわる。', facts:T3,
      ask:'色を2つにしぼって、[[表か裏か]]が、離れていても分かるようにします。机は、目にやさしい[[うすい黄緑]]。字と線は、全部[[濃い群青]]です。カードの表は白い紙に群青の字、裏は反対に、群青の地に白い字にします。ほかの色や、枠の影は足さないでください。',
      mine:'2色＝机の色と、インクの色。裏と表は、その2つを入れかえるだけ。',
      uses:[['color-typography/wairo', '群青色', 'この和の色を、字が読みやすいように、もっと濃くして使いました。', '.nokori']] },
    { id:'art', now:'紙の束に厚みが出て、残りの枚数が、高さで見える。', facts:T4,
      ask:'[[残りの枚数]]が、数字を見なくても分かる絵にします。カードを、本物の紙の束としてかきます。正面から見て、下へ1枚ずつ、紙の厚さの線を重ねます。10枚なら10本です。左右の山も、同じカードを小さくした物で、同じ厚さで積みます。カードには、穴をあけ、[[束をとじるリング]]を通します。',
      mine:'厚さの線＝1つ終わった分。コインでも、本でも、1つずつ積める物なら同じ。',
      uses:[['motion-design/data', '灯台を何色にぬる？ 票の紙が積もって、灯台になる', '紙が積もった高さを、そのまま数として見せる考えを使いました。', '.tukue']] },
    { id:'move', now:'右のはしから起きて、しなって裏返る → 山へとんで、1枚高くなる。', facts:T5, at:'.tukue', show:(S) => S.demo(),
      ask:'[[うすい紙]]を、指でめくった感じにします。板のように、まっすぐなまま回さないでください。右のはしが先に起き、左のはしは少しおくれて、弓のようにしなりながら裏返ります。分ける時は、カードが反りながら小さくなって、選んだ山へとび、[[山が1枚ぶん高く]]なります。下からは、次のカードが、もう見えています。',
      mine:'はしがおくれる＝うすくて軽い物。厚い板や箱なら、しならせずに回す。',
      tries:[['もう一度動かす', (S) => S.demo()], ['めくるだけ', (S) => S.turn()]],
      uses:[['web-design/hover', 'カードフリップ', '裏返して答えを見せる形は同じ。板でなく、紙に見えるようにしました。', '.fuda'],
        ['motion-creatures/swim', 'マンタの、遅れてしなる翼', '先のほうが遅れて付いてくる、しなり方を使いました。', '.fuda']] },
    { id:'done', now:'まだの山だけを、0枚になるまでくり返せる。押しまちがいも、もどせる。', facts:T6, open:(S) => S.fin(3),
      ask:'10枚を分け終わった後に、[[次にやる事]]が1つだけ見えるようにします。まだの山が残っていたら、その枚数と「もう一度」のボタンを、まん中に出します。押すと、左の山だけがまん中へもどり、[[0枚になるまで]]くり返せます。点数や正解率は出しません。押しまちがえた時のために、1枚ずつもどせるボタンも付けてください。左右のキーと Space だけで、最後まで進めるようにします。',
      mine:'もう一度＝残った物だけ。全部をやりなおさせない。',
      changes:[['まだが残った時', '.sue', '左の山だけを、もう一度', (S) => S.fin(3)], ['全部おぼえた時', '.sue', '右の山が10枚になる', (S) => S.fin(0)], ['押しまちがえた時', '.modo', '1枚ずつもどせる', (S) => S.some()]],
      tries:[['まだを3枚残す', (S) => S.fin(3), '.tukue'], ['全部おぼえる', (S) => S.fin(0), '.tukue']],
      uses:[['learning/remember', '単語カードの箱', 'おぼえた物は休ませ、まだの物だけを、くり返します。', '.yama'],
        ['ux-writing/buttons', '取り消し（元に戻す）', '「本当によいですか」と聞かず、すぐもどせるようにしました。', '.modo']] },
  ],
  fixes:[
    ['カードが、板のようにまっすぐ回るだけで、紙に見えない。', 'カードを、たての細い[[短冊]]に分けてください。右はしの短冊から先に回しはじめ、左へ行くほど遅らせます。となりの短冊とはつないだまま、角度に合わせて明るさを変え、[[1枚の紙]]がしなって見えるようにします。'],
    ['単語の下に「覚えた」「まだ」のボタンが2つならび、上に進み具合の棒が付いた。', 'ボタンと棒をやめてください。左右に[[カードの山]]を置き、山そのものを押せるようにします。分けたカードは、その山の上に本当に積み、1枚ごとに5pxずつ高くします。[[進み具合]]は、山の高さで見せます。'],
  ],
  recipe:[['大きさ', 'カード540×306px（スマホは幅いっぱい×166px）。山は0.3倍（スマホ0.36倍）'], ['厚さ', '1枚5px（スマホ3px）'], ['時間', 'めくる0.72秒、山へ送る0.5秒、まだの山がもどる0.6秒'], ['しなり', '右はしから左はしまで、約0.2秒のおくれ'], ['色', '机 #dbe88f、群青 #1d2f87、紙 #fffef4']],
  reduce:'めくる動きと、とぶ動きは出ません。表と裏がすぐ入れかわり、分けると、山がすぐ1枚ぶん高くなります。',
  prompt:`${T_NERAI}HTML・CSS・JavaScript と canvas だけの1ページです。
・組み方：いま見る1枚をまん中に大きく。左にまだの山、右におぼえた山。3つの底を、はしまで通る同じ1本の線にそろえ、線の下に枚数を書く。
・使い方：表は英語だけ。思い出してからめくり、左か右の山を押して分ける。左右のキーと Space でも、最後まで進める。
・文字：英語はセリフの太字で、単語ごとにカードの幅いっぱいにする。日本語は小さめのゴシック。
・絵：正面から見た紙の束。1枚ごとに、厚さの線を1本。
・動き：うすい紙のように、右のはしから起きて、しなりながら裏返る。分けると山へとび、山が1枚ぶん高くなる。
・続け方：分け終わったら、まだの山だけを、0枚になるまでくり返す。1枚ずつもどせる。
・入れない物：進み具合の棒、点数、正解率、紙ふぶき。
【中身】
${XS.list(T1)}
【文字】
${XS.list(T2)}
【色】
${XS.list(T3)}
【絵】
${XS.list(T4)}
【動き】
${XS.list(T5)}
【状態】
${XS.list(T6)}`,
  code:`<!-- このまま .html として保存すると動く。1枚の紙が、しなりながら裏返る -->
<style>body{ background:#dbe88f; } canvas{ display:block; margin:20px auto; cursor:pointer; }</style>
<canvas id="cv" width="640" height="400" role="img" aria-label="押すと裏返る単語カード"></canvas>
<script>
const g = cv.getContext('2d'), W = 480, H = 280, N = 120;       // N＝短冊の本数
const men = (ji, tizi, iro, moji) => { const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = W; c.height = H;
  q.fillStyle = tizi; q.fillRect(0, 0, W, H); q.fillStyle = iro; q.font = moji; q.textBaseline = 'middle'; q.fillText(ji, 40, H / 2); return c; };
const omote = men('drizzle', '#fffef4', '#1d2f87', '700 112px Georgia, serif'), ura = men('霧雨', '#1d2f87', '#fff', '700 64px sans-serif');
const yawa = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
function kaku(k){                                               // k：0＝表、1＝裏
  g.clearRect(0, 0, 640, 400); let x = 0, z = 0; const T = [], ten = [[0, 0]];
  for (let j = 0; j < N; j++){                                  // 左から順に、短冊をつないでいく
    const a = Math.PI * yawa(k * 1.42 - (1 - j / N) * .42);     // 右のはしほど、先に回る
    x += Math.cos(a) * W / N; z += Math.sin(a) * W / N; ten.push([x, z]); T.push({ j, a, z });
  }
  const naka = x / 2, oki = (z) => 1200 / (1200 - z), yoko = ([x, z]) => Math.round(320 + (x - naka) * oki(z));   // 手前ほど大きく
  for (const t of T.sort((p, q) => p.z - q.z)){                 // 奥の短冊から先にかく
    const s = oki(t.z), a = yoko(ten[t.j]), b = yoko(ten[t.j + 1]), u = b < a, X = Math.min(a, b), w = Math.abs(b - a);
    if (!w) continue;
    g.drawImage(u ? ura : omote, (u ? N - 1 - t.j : t.j) * W / N, 0, W / N, H, X, 200 - H / 2 * s, w, H * s);
    g.fillStyle = 'rgba(8,14,60,' + Math.sin(t.a) * .3 + ')'; g.fillRect(X, 200 - H / 2 * s, w, H * s);   // 起きた所ほど暗く
  }
}
let muki = 0; kaku(0);
cv.onclick = () => { const t0 = performance.now(), kara = muki; muki = 1 - muki;
  requestAnimationFrame(function f(now){ const k = Math.min(1, (now - t0) / 720); kaku(kara ? 1 - k : k); if (k < 1) requestAnimationFrame(f); }); };
</script>`,
});
const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'learn', label:'学びと作品', icon:'✎',
  intro:'さわって覚える・見せる<b>学びと作品の画面</b>です（中身はすべて架空）。',
  sections:[{ title:'', items:pick('bunsu', 'utsuwa', 'mogura', 'tango') }] }));
const NOTE = {
  bunsu:{ source:[['文部科学省「小学校学習指導要領解説 算数編」', 'https://www.mext.go.jp/content/20211102-mxt_kyoiku02-100002607_04.pdf']], checked:'2026年12月24日', verify:'分母のちがう分数の大小は、資料では第5学年の内容です。5問の答えは、分母をそろえる計算と、小数に直す計算の2通りで確かめました。学校での習う順番は、教科書で確かめてください。' },
  utsuwa:{ source:[['JAANUS「釉薬」（コロンビア大学）', 'https://projects.mcah.columbia.edu/jaanus/node/103'], ['JAANUS「茶碗」（コロンビア大学）', 'https://projects.mcah.columbia.edu/jaanus/record/chawan'], ['長崎県「やきものプロ養成講座」やきもの用語（PDF）', 'https://www.pref.nagasaki.jp/yogyo/yakimono/pdf/05yogo.pdf'], ['アイダホ大学図書館「Kohiki（粉引）」', 'https://www.lib.uidaho.edu/digital/hjccc/glossary/kohiki-slip-dipped.html']], checked:'2026年12月24日', verify:'鉄をふくむ釉が黒・茶・あめ色・黄色になること、飴釉が灰に鉄を足した釉であること、器の内側や底の呼び名、焼き締めが釉をかけずに焼いた物であること、粉引が白い化粧土をかけた物であることは、上の資料で確かめました。色や流れ方は、土・温度・窯で変わります。作り手、器の寸法、値段は架空です。' },
  tango:{ source:[['Weblio英和辞典（単語ごとのページ。例：drizzle）', 'https://ejje.weblio.jp/content/drizzle']], checked:'2026年12月24日', verify:'10語の意味は、上の辞典の単語ごとのページで確かめました。どの語にも、ほかの意味があります（例：dusk は「薄暗がり」、thaw は「解ける」）。短い文は、この見本のために作りました。覚える前に、お使いの辞書でも確かめてください。' },
};
VD.annotate(TABS, Object.fromEntries(Object.keys(NOTE).filter((k) => IT[k]).map((k) => [IT[k].name, NOTE[k]])));
})();
