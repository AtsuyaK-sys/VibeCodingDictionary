/* 実践例集 — 読み物と資料。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const { clamp, lerp, rng } = MX, { sin, cos, min, max, PI, abs, sqrt, round, floor } = Math;
const IT = {};
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, P = (x, y) => x.toFixed(1) + ' ' + y.toFixed(1);
// 書体は、その画面が開かれた時に1回だけ読みこむ
const fonts = new Set(), font = (q) => { if (fonts.has(q)) return; fonts.add(q); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + q + '&display=swap'; document.head.append(l); };
let uid = 0;   // id が、作り直しやほかの件と重ならないようにする
const ids = (S, k) => { const u = k + (++uid); S.root.querySelectorAll('*').forEach((n) => ['id', 'for', 'name', 'aria-describedby', 'aria-labelledby'].forEach((a) => { const v = n.getAttribute(a); if (v && v.includes('ID-')) n.setAttribute(a, v.replace(/ID-/g, u + '-')); })); return u; };

/* ---------- ぎょうざ ---------- 大皿がそのまま手順の時計。皿の上のぎょうざは、本当に食べる数だけ並び、手順が進むと全部がその姿になる */
const VERB = ['量る', '練る', '包む', '焼く', '蒸す', '返す'];
const FRAC = ['', '1/4', '1/2', '3/4'], saji = (q) => { const n = floor(q / 4), f = q % 4; return '小さじ' + (n ? n : '') + (n && f ? 'と' : '') + FRAC[f]; };   // q = 小さじ4分の1が、いくつか
const ZAI = [   // 名前, 人数から分量
  ['ぎょうざの皮', (n) => n * 6 + '枚'], ['豚ひき肉', (n) => n * 50 + 'g'], ['キャベツ', (n) => n * 50 + 'g'], ['青ねぎ', (n) => n * 10 + 'g'],
  ['しょうゆ', (n) => n === 4 ? '大さじ1' : saji(n * 3)], ['ごま油', (n) => saji(n)],
];
const MIZU = (n) => 20 + n * 10 + 'ml';   // 蒸す水
const HUN = { 4:120, 5:300 };   // 焼く2分、蒸す5分
const mmss = (s) => floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

const gyozaHTML = `
  <header data-box><h3>ぎょうざ</h3></header>
  <fieldset class="nin" data-box><legend>何人で食べる</legend><div>${[1, 2, 3, 4].map((n) => `<label><input type="radio" name="ID-n" value="${n}"><span>${n}人</span></label>`).join('')}</div></fieldset>
  <div class="sara">
    <div class="e" data-pic="大皿とぎょうざ"></div>
    <p class="ko"><output>24</output><span>個</span></p>
    <ol class="jun" aria-label="手順">${VERB.map((v, i) => `<li><button type="button" value="${i + 1}"><small>${i + 1}</small><b>${v}</b></button></li>`).join('')}</ol>
  </div>
  <section class="naka" data-box aria-label="いまの手順" tabindex="-1">
    <div class="p p0"><h5>皮をひらいて、<br>包んで、返す。</h5><p>人数を選ぶと、皿の上の数と、材料の量がそろって変わります。</p></div>
    <div class="p p1"><h5>量る</h5><ul>${ZAI.map(([n], i) => `<li><label><input type="checkbox" value="${i}"><span>${n}</span><output></output></label></li>`).join('')}</ul></div>
    <div class="p p2"><h5>練る</h5><p>キャベツと青ねぎを、細かくきざむ。</p><p>肉に、しょうゆとごま油を入れ、先に肉だけを練る。白っぽく、ねばりが出たら、野菜を合わせる。</p><p>生の肉をさわった手は、すぐに洗う。</p></div>
    <div class="p p3"><h5>包む</h5><button type="button" class="mou"><span class="hida" data-pic="ひだ"></span><span>もう一度、寄せて見る</span></button><p>具を<output class="wake">24</output>等分して、皮にのせる。ふちに水をぬって半分に折り、手前の皮だけを、端から6つ、ひだに寄せる。</p></div>
    <div class="p p4"><h5>焼く</h5><p>小さじ1の油をひいて並べ、中火で2分。底に焼き色がつくまで、動かさない。</p></div>
    <div class="p p5"><h5>蒸す</h5><p>水<output class="mizu">60ml</output>を回し入れ、すぐふたをして5分。</p></div>
    <div class="p p6"><h5>返す</h5><p>ふたを取って、水気をとばす。皿をかぶせ、フライパンごと返す。</p><p>1個を割り、まん中の色が変わっていれば、できあがり。赤ければフライパンに戻し、水を足し、ふたをして、さらに蒸す。</p></div>
    <div class="p p7"><h5>めしあがれ</h5><p><output class="dekita"></output></p></div>
    <div class="toki" hidden><output class="ji" role="timer">5:00</output><button type="button" class="hakaru">5分を、はかる</button></div>
    <div class="shita"><p class="err" hidden role="alert"></p>
    <button type="button" class="tsugi">量った。練る</button></div>
  </section>
  <footer><p data-box>1人6個で計算。フライパンは直径26cm。小麦・豚肉・大豆・ごまを使います。</p><p data-box>手順の動詞を押すと、前へも先へも行けます。</p></footer>`;

/* ぎょうざ1個の形。r = 皮の半径。e = 1（平らな皮）→ -1（半分に折った）、c = 0〜1（左の端からひだで閉じた割合） */
const HIDA = 6;
function gyo(r, e, c, n = 14){
  const m = (1 - e) / 2, sh = lerp(.72, 1, m), H = r * lerp(sh, .8, m), bul = r * .3 * m, ben = r * .1 * m * m, W = r * lerp(sh, 1.02, m), U = Array.from({ length:n + 1 }, (_, i) => -cos(i / n * PI));
  const arc = (u) => sqrt(max(0, 1 - u * u)), cl = (u) => smooth((c * 1.35 - (u + 1) / 2) * 3.4 + .1), fr = (u) => abs(sin((u + 1) / 2 * PI * (HIDA + .5)));
  const top = (u) => -H * arc(u) + ben * u * u - r * .05 * fr(u) * cl(u) * m, bot = (u) => bul * (1 - u * u) + ben * u * u, lip = (u) => e > 0 ? e * r * sh * arc(u) + ben * u * u : lerp(bot(u), top(u) + (1 - cl(u)) * H * .62 * arc(u), -e);
  const L = (f, a) => a.map((u) => P(u * W, f(u))).join('L'), V = [...U].reverse();
  const back = 'M' + L(top, U) + 'L' + L((u) => max(bot(u), lip(u)), V) + 'Z', front = e < 0 ? 'M' + L(lip, U) + 'L' + L(bot, V) + 'Z' : '';
  let pl = '', ps = ''; for (let k = 0; k < HIDA; k++){ const u = -.74 + 1.42 * k / (HIDA - 1), q = smooth(c * (HIDA + 1.4) - k - .3); if (q <= 0 || e > -.5) continue;
    const x = u * W, y = lip(u), y2 = lerp(y, bot(u), (.66 - .2 * u * u) * q), x2 = (u * .74 + .1) * W, x3 = (u + .15 * q) * W, y3 = lip(min(.99, u + .15 * q)), c1 = P(lerp(x, x2, .2) - r * .05, lerp(y, y2, .55)); ps += `M${P(x, y)}Q${c1} ${P(x2, y2)}Q${P(lerp(x3, x2, .15), lerp(y3, y2, .5))} ${P(x3, y3)}Z`; pl += `M${P(x, y)}Q${c1} ${P(x2, y2)}`; }
  return { back, front, ps, pl, an:{ y:lerp(0, -H * .42, m), rx:r * lerp(.36, .56, m), ry:r * lerp(.3, .33, m) }, bot, top, W };
}
// こげ目の付いた底の面（返した後に見える）
const yaki = (r) => { const g = gyo(r, -1, 1, 20), U = Array.from({ length:19 }, (_, i) => -.9 + i / 18 * 1.8); return 'M' + U.map((u) => P(u * g.W * .98, lerp(g.bot(u), g.top(u), .8))).join('L') + 'L' + U.reverse().map((u) => P(u * g.W * .98, lerp(g.bot(u), g.top(u), .07))).join('L') + 'Z'; };

const GR = (u, r) => `<linearGradient id="${u}-k" gradientUnits="userSpaceOnUse" x1="0" y1="${-r * .8}" x2="0" y2="${r * .3}"><stop stop-color="#fdf4dc"/><stop offset=".55" stop-color="#f3dfb4"/><stop offset="1" stop-color="#d0a868"/></linearGradient><radialGradient id="${u}-y" gradientUnits="userSpaceOnUse" cx="0" cy="${-r * .2}" r="${r}" gradientTransform="scale(1 .62)"><stop stop-color="#c67c33"/><stop offset=".6" stop-color="#a8591a"/><stop offset="1" stop-color="#70360b"/></radialGradient>`;
function gyoza(S){
  font('Shippori+Mincho+B1:wght@800');
  const { $, $$, w, nar, data } = S, D = Object.assign(data, { n:data.n || 4, p:data.p ?? 0, ok:data.ok || {}, go:data.go || {} });
  const u = ids(S, 'g'), sara = $('.sara'), e = $('.e'), obi = parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0;
  const R = nar ? w / 2 - 4 : clamp((innerHeight - obi - 16) / 2, 236, min(w * .47, 460)), z = R / 250;   // 皿は、窓の高さから上の帯を引いた所に、ちょうど収まる大きさ
  const rJ = nar ? R - 24 : R * .9, r1 = R * (nar ? .335 : .59), r2 = R * (nar ? .665 : .815), rad = (r2 - r1) / 2;   // 動詞の輪、ぎょうざの輪の内と外
  let T = 8; while (T < 90 && Math.hypot(w / 2 - 340, T + R - 104) < R + 6) T++;   // 皿の上の端。左上の題にぶつからない所まで下げる
  Object.entries({ R:R + 'px', rn:r1 + 'px', T:T + 'px', z:min(z, 1.5), zs:min(z, 1.2) }).forEach(([k, v]) => S.root.style.setProperty('--' + k, v));
  $$('.jun li').forEach((li, i) => { const a = i / 6 * PI * 2; li.style.left = R + sin(a) * rJ + 'px'; li.style.top = R - cos(a) * rJ + 'px'; });
  const ark = (r, a, b) => `M${P(cos(a * PI / 180) * r, sin(a * PI / 180) * r)}A${r} ${r} 0 0 1 ${P(cos(b * PI / 180) * r, sin(b * PI / 180) * r)}`;   // ふたの、つや
  /* 絵：皿と、ぎょうざ */
  e.innerHTML = `<svg viewBox="${-R} ${-R} ${R * 2} ${R * 2}" role="img"><defs><radialGradient id="${u}-s"><stop offset=".5" stop-color="#5a2b16"/><stop offset=".84" stop-color="#4a2212"/><stop offset=".85" stop-color="#6b3820"/><stop offset=".97" stop-color="#572a17"/><stop offset="1" stop-color="#3b190c"/></radialGradient>${GR(u, rad * 1.02)}</defs>
    <circle r="${R}" fill="url(#${u}-s)"/><circle class="hachi" r="${r1 - (nar ? 3 : 4)}"/><path class="fuchi"/><g class="wa"></g><g class="futa"><circle r="${r2 + (nar ? 1 : 4)}"/><path d="${ark(r2 - (nar ? 2 : 4), 200, 250)}${ark(r2 - (nar ? 2 : 4), 256, 262)}${ark(r2 - (nar ? 2 : 4), 20, 62)}"/></g></svg>`;
  const wa = e.querySelector('.wa'), big = $('.hida'); let G = [], st = { f:0, an:0, c:0, y:0, k:0 };
  const rn = rng(5), mk = (r, d) => `<path class="k1"/><g class="an"><ellipse/>${Array.from({ length:d }, (_, i) => `<circle class="${i % 3 ? 'ne' : 'nk'}"/>`).join('')}</g><path class="k2" fill="url(#${u}-${d > 20 ? 'K' : 'k'})"/><path class="k3"/><path class="k4"/><g class="k5"><path fill="url(#${u}-y)" d="${yaki(r)}"/>${Array.from({ length:nar ? 0 : 5 }, () => { const a = rn() * 1.3 - .65; return `<ellipse cx="${(a * r).toFixed(1)}" cy="${(-r * (.12 + rn() * .34 * (1 - a * a))).toFixed(1)}" rx="${(r * (.12 + rn() * .16)).toFixed(1)}" ry="${(r * .06).toFixed(1)}"/>`; }).join('')}</g>`;
  function draw1(g, r, f, an, c, y){   // f 折った割合、an 具、c ひだ、y 返した割合
    const q = gyo(r, 1 - 2 * f, c, g.big ? 44 : 14), K = g.k; K[0].setAttribute('d', q.back); K[1].setAttribute('d', q.front); K[2].setAttribute('d', q.ps); K[3].setAttribute('d', q.pl);
    g.an.style.display = an > 0 && c < 1 ? '' : 'none'; if (an > 0){ g.an.setAttribute('transform', `translate(0 ${q.an.y.toFixed(1)}) scale(${an.toFixed(3)})`); g.el.setAttribute('rx', q.an.rx); g.el.setAttribute('ry', q.an.ry); g.ds.forEach((d, i) => { const a = i * 2.4, z = sqrt((i + .5) / g.ds.length) * .82; d.setAttribute('cx', cos(a) * z * q.an.rx); d.setAttribute('cy', sin(a) * z * q.an.ry); d.setAttribute('r', r * .055); }); }
    const s = cos(PI * clamp(y)); g.in.setAttribute('transform', `scale(1 ${(abs(s) < .02 ? .02 : abs(s)).toFixed(3)})`); K[4].style.display = s < 0 ? '' : 'none'; K[2].style.display = K[3].style.display = s < 0 ? 'none' : '';
  }
  const wire = (n, isBig) => ({ n, big:isBig, in:n, k:['.k1', '.k2', '.k3', '.k4', '.k5'].map((q) => n.querySelector(q)), an:n.querySelector('.an'), el:n.querySelector('ellipse'), ds:[...n.querySelectorAll('.an circle')] });
  function lay(){   // 人数が変わったら、皿の上を並べ直す
    const N = D.n * 6, r = rad * (N < 13 ? 1.06 : nar && N > 18 ? .86 : 1); wa.innerHTML = Array.from({ length:N }, (_, i) => `<g transform="rotate(${-90 + 360 * i / N}) translate(${(r1 + r2) / 2} ${r * .12})"><g>${mk(r, nar ? 6 : 12)}</g></g>`).join('');
    G = [...wa.children].map((g) => wire(g.firstChild)); G.r = r; paintAll();
  }
  const one = (k, i, N, span) => clamp((k * (N + span) - i) / span);   // 12時から時計回りに、順番に進む
  function paintAll(){ const N = G.length; G.forEach((g, i) => draw1(g, G.r, one(st.f, i, N, 5), one(st.an, i, N, 5), one(st.c, i, N, 7), one(st.y, i, N, 5))); }
  const bw = nar ? 170 : 128 * min(z, 1.5), br = bw / 2.12; big.style.width = bw + 'px'; big.innerHTML = `<svg viewBox="${-bw / 2} ${-br * .86} ${bw} ${br * 1.32}" width="${bw}" height="${br * 1.32}" role="img" aria-label="半分に折った皮の、手前だけを、左の端から6つのひだに寄せて閉じる図"><defs>${GR(u, br).replace('-k"', '-K"').replace('-y"', '-Y"')}</defs><g>${mk(br, 30)}</g></svg>`;
  const B = wire(big.querySelector('g'), true); let bc = 1; const drawBig = () => draw1(B, br, 1, 1, bc, 0);
  /* 手順ごとの、皿の上の姿 */
  const LOOK = { 0:[1, 1, 1, 1], 1:[0, 0, 0, 0], 2:[0, 1, 0, 0], 3:[1, 1, 1, 0], 4:[1, 1, 1, 0], 5:[1, 1, 1, 0], 6:[1, 1, 1, 1], 7:[1, 1, 1, 1] }; let stop = null, stop2 = null;
  function look(p, anim){
    const [f, an, c, y] = LOOK[p]; if (stop) stop(); stop = null;
    if (f < st.f || an < st.an || c < st.c || y < st.y){ Object.assign(st, { f:min(f, st.f), an:min(an, st.an), c:min(c, st.c), y:min(y, st.y) }); if (anim && p < 7){ stop = S.tween(.7, (k) => { const N = G.length; G.forEach((g, i) => { g.n.style.opacity = one(k, i, N, 3); }); }, MX.ease.linear); } }   // 前へもどる時は、並べ直して見せる
    const a = { ...st }, more = f > st.f || an > st.an || c > st.c || y > st.y; if (more && stop){ stop(); stop = null; } if (!more){ paintAll(); return; }
    const fin = () => { Object.assign(st, { f, an, c, y }); paintAll(); };
    if (!anim){ fin(); return; }
    // 動く物だけを、前から後ろへ重ねて進める：具 → 折る → ひだ → 返す
    const on = [a.an !== an, a.f !== f, a.c !== c, a.y !== y], T = [on[0] ? .5 : 0, on[1] ? .7 : 0, on[2] ? 1.9 : 0, on[3] ? 1.1 : 0], all = T.reduce((x, z) => x + z, 0); if (!all) return fin();
    stop = S.tween(all, (k) => { let t = k * all; const go = (i) => { if (!T[i]) return 1; const q = clamp(t / T[i]); t -= T[i]; return q; }, q = [0, 1, 2, 3].map(go); st.an = lerp(a.an, an, q[0]); st.f = lerp(a.f, f, q[1]); st.c = lerp(a.c, c, q[2]); st.y = lerp(a.y, y, q[3]); paintAll(); }, MX.ease.linear);
  }
  function fold(){ if (stop2) stop2(); stop2 = S.tween(2.6, (k) => { bc = clamp((k - .1) / .9); drawBig(); }, MX.ease.linear); }

  /* 時計。5分は本物の5分。皿のふちが、12時から時計回りに緑になる */
  const ji = $('.ji'), fu = e.querySelector('.fuchi'), rF = R - (nar ? 2.5 : 5); let tm = 0, au = null;
  const left = () => D.tm ? max(0, Math.ceil((D.tm.end - Date.now()) / 1000)) : null;
  function ring(k){ const a = clamp(k, 0, .9999) * PI * 2; fu.setAttribute('d', k > 0 ? `M0 ${-rF}A${rF} ${rF} 0 ${a > PI ? 1 : 0} 1 ${P(sin(a) * rF, -cos(a) * rF)}` : ''); }
  const beep = () => { if (!au) return; [0, .35, .7].forEach((t) => { const o = au.createOscillator(), g = au.createGain(), s = au.currentTime + t; o.frequency.value = 880; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.18, s + .02); g.gain.exponentialRampToValueAtTime(.0001, s + .25); o.connect(g).connect(au.destination); o.start(s); o.stop(s + .3); }); };
  function tick(){
    const all = HUN[D.p], t = D.tm && D.tm.p === D.p ? left() : null; if (!all){ ring(0); return; }
    ji.textContent = mmss(D.go[D.p] ? 0 : t === null ? all : t); ring(D.go[D.p] ? 1 : t === null ? 0 : 1 - t / all);
    const b = $('.hakaru'); b.textContent = D.go[D.p] ? `${all / 60}分たちました` : t === null ? `${all / 60}分を、はかる` : '時計を止める'; if (D.go[D.p] && b === document.activeElement) $('.tsugi').focus({ preventScroll:true }); b.disabled = !!D.go[D.p];
    if (t === 0){ D.go[D.p] = true; D.tm = null; beep(); S.say(`${all / 60}分たちました`); note(''); tick(); }
  }
  tm = setInterval(() => { if (D.tm) tick(); }, 250); S.offs.push(() => { clearInterval(tm); if (au) au.close(); });

  const er = $('.err'), note = (t) => { er.hidden = !t; er.textContent = t; if (t && nar) scrollBy({ top:max(0, $('.naka').getBoundingClientRect().bottom - innerHeight + 4), behavior:MX.still() ? 'auto' : 'smooth' }); };   // スマホでは、手順の文と知らせの両方が見える所まで送る
  function paint(){
    const N = D.n * 6, p = D.p; $('.ko output').textContent = $('.wake').textContent = N; $('.mizu').textContent = MIZU(D.n);
    $$('.nin input').forEach((x) => { x.checked = +x.value === D.n; });
    $$('.p1 input').forEach((x, i) => { x.checked = !!D.ok[i]; }); $$('.p1 output').forEach((o, i) => { o.textContent = ZAI[i][1](D.n); });
    $$('.p').forEach((x, i) => { x.hidden = i !== p; }); $('.toki').hidden = !HUN[p];
    $$('.jun button').forEach((b, i) => { b.toggleAttribute('aria-current', false); if (i + 1 === p) b.setAttribute('aria-current', 'step'); b.classList.toggle('sumi', i + 1 < p); });
    $('.tsugi').textContent = ['量りはじめる', '量った。練る', '練れた。包む', '包んだ。焼く', '焼けた。蒸す', '蒸せた。返す', '火が通った', 'はじめから、もう一度'][p];
    $('.dekita').textContent = `${D.n}人で、${N}個。熱いうちに。`;
    e.firstChild.setAttribute('aria-label', `大皿に、ぎょうざが${N}個。${['焼き色が上', '平らな皮', '皮に具がのった', 'ひだを寄せて包んだ', '並べて焼いている', 'ふたをして蒸している', '返して、焼き色が上', '焼き色が上'][p]}ところ`);
    e.classList.toggle('mushi', p === 5); tick();
  }
  function go(p, by){
    D.p = p; if (p === 7) D.tm = null; D.warn = 0; note(''); paint(); look(p, true); if (p === 3) fold(); else { bc = 1; }
    if (by){ S.say(p && p < 7 ? `手順${p}、${VERB[p - 1]}` : 'できあがり'); $('.naka').focus({ preventScroll:true }); miseru2(); }
  }
  // 皿の全体と、次に押すボタンが、いつも窓の中にあるようにする
  function miseru2(){ const b = sara.getBoundingClientRect(), t = parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0; if (nar || b.top < t || b.bottom > innerHeight) scrollBy({ top:b.top - t - (nar ? 2 : 8), behavior:MX.still() ? 'auto' : 'smooth' }); }
  S.on('.nin input', 'change', (ev) => { D.n = +ev.target.value; paint(); lay(); S.say(`${D.n}人、${D.n * 6}個`); });
  S.on('.p1 input', 'change', (ev) => { D.ok[+ev.target.value] = ev.target.checked; if (ZAI.every((_, i) => D.ok[i])) note(''); });
  S.on('.jun button', 'click', (ev) => go(+ev.currentTarget.value, true));
  S.on('.mou', 'click', () => fold());
  S.on('.hakaru', 'click', () => { if (D.tm){ D.tm = null; } else { try{ au = au || new (window.AudioContext || window.webkitAudioContext)(); au.resume(); }catch(x){} D.tm = { p:D.p, end:Date.now() + HUN[D.p] * 1000 }; } tick(); });
  // 仕上げの段階で足す：量り忘れと、火の通りだけは、1回だけ止めて知らせる。2回目に押せば進める
  function lack(){
    if (D.p === 1){ const L = ZAI.filter((_, i) => !D.ok[i]).map((z) => z[0]); return L.length ? `${L[0]}${L.length > 1 ? `など、${L.length}つ` : ''}に印がありません。もう一度押すと、進みます。` : ''; }
    if (D.p === 5 && !D.go[5]) return 'まだ5分たっていません。中の肉が、生のことがあります。もう一度押すと、進みます。';
    return '';
  }
  S.on('.tsugi', 'click', () => {
    if (D.p === 7){ D.ok = {}; D.go = {}; D.tm = null; go(1, true); return; }
    const t = S.has('done') && !D.warn ? lack() : ''; if (t){ D.warn = 1; note(t); return; }
    go(D.p + 1, true);
  });
  let mise = null; S.onStep(() => { note(''); D.warn = 0; if (mise && D.p === mise[1]) go(mise[0]); mise = null; });   // 見せるために進めた手順は、段階を替えたら元へもどす
  S.go = (p) => go(p); const miseru = (p) => { mise = [mise ? mise[0] : D.p, p]; }; S.wrap = () => { miseru(3); D.p = 2; Object.assign(st, { f:0, an:1, c:0, y:0 }); go(3); }; S.flip = () => { miseru(6); Object.assign(st, { f:1, an:1, c:1, y:0 }); go(6); };
  S.check = () => { D.ok = {}; go(1); D.warn = 1; note(lack()); }; S.raw = () => { D.go = {}; go(5); D.warn = 1; note(lack()); };
  lay(); drawBig(); paint(); look(D.p);
}

/* 頼み方：gyoza */
const G1 = [
  ['題と人数', '左上に「[[ぎょうざ]]」。右上に「何人で食べる」1人〜4人（最初は4人）と、個数「24個」。1人6個'],
  ['材料（1人分）', '[[皮6枚、豚ひき肉50g、キャベツ50g、青ねぎ10g、しょうゆ小さじ3/4（4人で大さじ1）、ごま油小さじ1/4]]'],
  ['まん中の文', ['表紙　「皮をひらいて、包んで、返す。」「人数を選ぶと、皿の上の数と、材料の量がそろって変わります。」', '1 量る　材料6つを、□と量の表で', '2 練る　キャベツと青ねぎを、細かくきざむ。肉に、しょうゆとごま油を入れ、先に肉だけを練る。白っぽく、ねばりが出たら、野菜を合わせる。生の肉をさわった手は、すぐに洗う。', '3 包む　具を個数で等分して、皮にのせる。ふちに水をぬって半分に折り、手前の皮だけを、端から6つ、ひだに寄せる。', '4 焼く　小さじ1の油をひいて並べ、中火で2分。底に焼き色がつくまで、動かさない。', '5 蒸す　水60ml（1人分10mlに20mlを足す）を回し入れ、すぐふたをして5分。', '6 返す　ふたを取って、水気をとばす。皿をかぶせ、フライパンごと返す。1個を割り、まん中の色が変わっていれば、できあがり。赤ければフライパンに戻し、水を足し、ふたをして、さらに蒸す。', '最後　「めしあがれ」「4人で、24個。熱いうちに。」']],
  ['ボタン', '量りはじめる／量った。練る／練れた。包む／包んだ。焼く／焼けた。蒸す／蒸せた。返す／火が通った／はじめから、もう一度'],
  ['時計', '焼く2分と蒸す5分は、残り時間と「5分を、はかる」。本物の秒で数え、終わったら音を3回'],
  ['いちばん下', '左の端に「1人6個で計算。フライパンは直径26cm。小麦・豚肉・大豆・ごまを使います。」、右の端に「手順の動詞を押すと、前へも先へも行けます。」'],
  ['スマホ', '題・人数・皿・いまの手順の縦1列。皿のまん中には、個数だけ。進むボタンは、窓の下に付いてくる'],
];
const G2 = [
  ['題', '80px、行間1（スマホは幅の20%、58pxまで）'],
  ['まん中の文字（皿の直径が500pxの時）', '手順の名前30px、残り時間48px、説明14px。皿が大きければ、同じ割合で大きく（1.5倍まで、説明は1.2倍まで）。スマホは31px・64px・15px'],
  ['皿のふちの動詞', '20px（スマホ16px）。上に番号13px'],
  ['個数', '54px（スマホ42pxまで）'],
];
const G3 = [
  ['地', '[[粉の色 #f3ecdd]]'], ['皿', '[[しょうゆの色 #4a2212]]。ふちの動詞は #fdf3df'], ['いまの手順・進むボタン', '[[ねぎの緑 #3f7a1f]] に白い字'], ['まん中の円', '白 #fffdf8、文字は #2e160b'], ['角', 'ボタンも人数も、角丸なし。いまの動詞の緑の札だけ、10pxの角丸'],
];
const G4 = [
  ['皿', '窓に収まる、いちばん大きな円（直径＝窓の高さ－上の帯－16px。最大920px、スマホは幅いっぱい）。ふちは少し明るい #6b3820'],
  ['皿の中の場所', '皿の半径を1として、まん中の白い円は0.59まで、ぎょうざは0.59〜0.81、動詞は0.9（スマホは0.33、0.33〜0.67、ふちから24px内）'],
  ['ぎょうざ1個', '長い方を皿の中心へ向け、輪の幅いっぱいの長さで、放射に置く。4人なら、となりと触れそうな近さ。皮は上から #fdf4dc・#f3dfb4・#d0a868、線は #6b3b1a'],
  ['手順ごとの姿', ['量る　丸く平らな皮', '練る　皮のまん中に、緑の粒がまざった具', '包む・焼く　半分に折り、ひだ6つ', '蒸す　半透明の白いふたと、白いつや', '表紙・返す・最後　裏返しで、焼き色 #c67c33・#a8591a・#70360b が上']],
];
const G5 = [
  ['進む順', '12時から時計回りに、1個ずつ少し遅れて'],
  ['包む', '具がのる0.5秒 → 折る0.7秒 → ひだ1.9秒。まん中の大きな絵は2.6秒'],
  ['返す', '1.1秒で上下に回り、裏の焼き色が出る'],
  ['皿のふちの時計', '太さ9px（スマホ5px）の #8fc24f の線が、12時から時計回りにのびる'],
];
const G6 = [
  ['量り忘れ', '「青ねぎなど、2つに印がありません。もう一度押すと、進みます。」'],
  ['蒸す時間の前', '「まだ5分たっていません。中の肉が、生のことがあります。もう一度押すと、進みます。」'],
  ['知らせの形', '進むボタンのすぐ上。白い地に #a3200d の枠と文字'],
];
const GN = '[[円い大皿]]を、そのまま手順の時計に見立て、1周すると[[料理]]ができあがる画面にします。';
IT.gyoza = XS.item({
  cls:'mx-x-read-gyoza', name:'ぎょうざの作り方：大皿が手順の時計になり、食べる数だけ、皿の上で包まれていく', en:'Gyoza Recipe Clock',
  head:['ぎょうざの作り方', '人数を決めて、量るから返すまで、1つずつ進める'],
  kata:['[[できあがりをのせる円い物]]を、窓に収まるいちばん大きな円で描いて時計に見立て、ふちに[[手順の動詞]]を時計回りに置く。', 'まん中には、[[いまの手順]]だけを1つ出す。ほかの手順は、ふちの動詞だけにしておく。', '手順が進むと、輪に並んだ[[本当に使う数の物]]が、全部その[[手順の姿]]に変わる。', '[[人数]]を変えると、並ぶ数と[[材料の量]]が、いっしょに変わる。'],
  tags:['レシピ', '手順', '円', '明朝'],
  desc:'台所に置いて、見ながらぎょうざを作る画面です。大皿がそのまま時計になり、ふちの動詞を1周すると、できあがります。皿の上には、本当に食べる数だけのぎょうざが並びます。手順が進むと、皮に具がのり、ひだが寄り、焼き色が返ります。焼く2分と蒸す5分は、画面が本当に計ります。',
  html:gyozaHTML, build:gyoza,
  steps:[
    { id:'frame', now:'皿を1周する順に、動詞を6つ。まん中には、いまの手順だけ。', facts:G1,
      ask:GN + '[[皿]]のふちに動詞を6つ、12時から時計回りに置きます。その内側の輪が、[[食べる数だけのぎょうざ]]の場所です。まん中の白い所には、いまの手順を1つだけ出し、ボタンで次へ進みます。ふちの動詞を押しても、その手順へ行けます。まず骨組みだけを、灰色の線と14pxの文字で作ってください。皿は名前を書いた円です。計算・手順の切り替え・時計は、もう動かします。',
      mine:'大皿＝できあがりをのせる円い物（植木鉢、フライパン、丸い机）。動詞＝その作業を5〜7語に分けた言葉。表の「材料」は、1人分の量に書きかえる（パンなら「粉100g、水65g」）。',
      uses:[['motion-math/basics', '単位円と sin・cos', '動詞6つを60度ずつ、ぎょうざ24個を15度ずつ、皿の中心から同じ距離に置きました。', '.jun'],
        ['html-css/position', 'relative ＋ absolute', '皿を基準にして、動詞・個数・まん中の文を重ねました。スマホでは、文だけを皿の下へ出します。', '.naka']] },
    { id:'type', now:'題と動詞を、太い明朝に。残り時間は、はなれても読める大きさに。', facts:G2,
      ask:'手が粉だらけでも、[[台の向こう]]から、いまの手順の名前と残り時間が読めるようにします。題・動詞・個数・残り時間は、[[のれんの字のように太い明朝]]（Shippori Mincho B1、太さ800）。材料と説明は、ゴシック体のまま14〜17pxです。大きい字と説明の差（ジャンプ率）をはっきり付け、量は右にそろえてください。',
      mine:'台の向こう＝使う人が、画面からどれだけはなれているか。はなれるほど、いまの1語を大きくする。',
      uses:[['color-typography/typo', 'ジャンプ率', '題は、説明の5倍より大きい字です。まん中では、残り時間がいちばん大きくなります。', 'h3']] },
    { id:'color', now:'粉の色の台に、しょうゆ色の皿。緑は、いまの手順だけ。', facts:G3,
      ask:'[[粉をふった台]]の上に、[[しょうゆ色の大皿]]が1枚のっている景色にします。色は[[粉・しょうゆ・ねぎの緑]]の3つと、まん中の白だけです。緑は「いまの手順」と「進むボタン」にだけ使い、次に押す所が探さずに分かるようにします。選んだ人数は、しょうゆ色で塗ってください。',
      mine:'粉・しょうゆ・ねぎ＝その料理の材料から取った色。緑＝いま、押す所。',
      uses:[['color-typography/theory', '色が与える印象', '色は全部、材料から取りました。料理と関係のない色は、入れていません。', '.sara']] },
    { id:'art', now:'皿の上に、食べる数だけのぎょうざ。手順ごとに、姿が変わる。', facts:G4,
      ask:'[[大皿に円く並べて出す、焼きぎょうざ]]に見えるようにします。皿とぎょうざを SVG で描き、人数と同じだけ、輪のすき間をそろえて並べてください。1人減れば、本当に6個減ります。皿の上は、いつも全部が、いまの手順の姿です。包む手順では、まん中にも大きな1個を出し、手前の皮だけを、端から6つのひだに寄せた形を見せます。',
      mine:'ぎょうざ＝数えられる、できあがりの物。表の「手順ごとの姿」は、材料が完成品になるまでの形を、手順の数だけ書く（おにぎりなら「米の山→三角→のり」）。',
      uses:[['motion-design/hero', '和菓子屋：へらが16本の筋を入れて、丸い生地が菊になる', '丸い生地に、同じ形を1つずつ足して料理の形にする描き方を、ひだに使いました。', '.sara']] },
    { id:'move', now:'包むと、12時の1個から順に、折れて、ひだが寄る。', facts:G5, at:'.sara', show:(S) => S.wrap(),
      ask:'[[手で1個ずつ包む様子]]が、皿を1周して見えるようにします。手順を進めた時だけ、変わる所が動きます。全部を同時に動かさず、12時の1個から時計回りに、少しずつ遅らせてください（スタッガー）。[[包む]]では、具がのり、半分に折れ、左の端からひだが寄ります。[[返す]]では、くるりと裏返り、焼き色が出ます。時計を押すと、皿のふちに緑の線がのびます。',
      mine:'包む・返す＝その作業で、いちばん形が変わる2つの手順。',
      tries:[['もう一度動かす', (S) => S.wrap()], ['返す', (S) => S.flip()]],
      uses:[['web-design/anim', 'スタッガー（時間差）', '24個を同時に動かさず、1個ずつ遅らせました。順番に包む手の動きに見えます。', '.sara']] },
    { id:'done', now:'量り忘れと、早すぎるふたを、1度だけ止める。', facts:G6, open:(S) => S.check(),
      ask:'失敗すると困る2か所だけ、1度止める画面にします。[[量り忘れ]]と、[[蒸す時間が足りない時]]です。進むボタンを押しても進めず、ボタンのすぐ上に、何が足りないかを、責めない言い方で出します。もう一度押せば進めます。時計を使わない人も、いるからです。ほかの手順は、止めません。済んだ動詞は、いつでも押して戻れます。',
      mine:'止める2か所＝飛ばすと、やり直せない手順だけ。',
      changes:[['量り忘れ', '.err', '足りない材料の名前と、進み方', (S) => S.check()], ['早すぎるふた', '.err', '止める理由と、進み方', (S) => S.raw()], ['いまの手順', '.jun [aria-current]', '緑の札は、1つだけ']],
      tries:[['印を付けずに進む', (S) => S.check(), '.err'], ['すぐ、ふたを取る', (S) => S.raw(), '.err']],
      uses:[['ux-writing/errors', '責めない言い方', '「忘れています」とは書かず、足りない物と、進み方だけを書きました。', '.err'],
        ['accessibility/aria', 'role="status" と role="alert"', '止める知らせだけを alert に。時計の残りは、毎秒読み上げません。', '.err']] },
  ],
  fixes:[
    ['左に料理の写真、右に材料と手順の番号つきの一覧、という、よくあるレシピのページになった。', '手順の一覧を作らないでください。[[大皿]]を、窓に収まるいちばん大きな円にして、動詞6つをふちに時計回りで置き、文は、いまの手順だけを円のまん中に出してください。'],
    ['ぎょうざが飾りの絵になり、人数を変えても、数が変わらない。', '皿の上の[[ぎょうざ]]は、人数×6個を計算して並べてください。1人なら6個、4人なら24個です。1個の角度は、360度÷個数です。材料の量も、同じ人数から計算します。'],
  ],
  recipe:[['個数の角度', '360度÷個数。4人なら15度おき'], ['輪の場所（皿の半径を1として）', 'ぎょうざは0.59〜0.81、動詞は0.9。スマホは0.335〜0.665'], ['包む', '具0.5秒 → 折る0.7秒 → ひだ1.9秒'], ['返す', '1.1秒。上下に回す'], ['色', '粉 #f3ecdd、しょうゆ #4a2212、ねぎ #3f7a1f'], ['蒸す水', '20ml＋1人10ml']],
  reduce:'ぎょうざは動かず、手順の姿にすぐ替わります。個数・量・時計・知らせは、同じように出ます。',
  prompt:`${GN}[[ぎょうざ]]を、台所で見ながら作るための画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：皿は、窓に収まるいちばん大きな円。ふちに動詞を6つ、12時から時計回りに置く。その内側の輪に、[[食べる数だけのぎょうざ]]を並べる。まん中の白い所には、いまの手順だけを1つ出す。
・つながり：人数を変えると、並ぶ数と材料の量がいっしょに変わる。手順が進むと、皿の上の全部が、その手順の姿になる。
・動き：手順を進めた時だけ、12時の1個から時計回りに、少しずつ遅れて変わる。時計を押すと、皿のふちに緑の線がのびる。
・止める所：量り忘れと、蒸す時間が足りない時だけ、1度止めて知らせる。もう一度押せば進める。
・入れない物：写真、手順の番号つき一覧、角丸のカード。
【中身】
${XS.list(G1)}
【文字】題と動詞と数字は Shippori Mincho B1 の800、ほかは Noto Sans JP
${XS.list(G2)}
【色】
${XS.list(G3)}
【絵】SVG で描く
${XS.list(G4)}
【動き】
${XS.list(G5)}
【状態】
${XS.list(G6)}`,
  code:`<!-- このまま .html として保存すると動く。人数だけ円く並び、12時から順に折れる、いちばん小さい形 -->
<p><button data-n="1">1人</button> <button data-n="2">2人</button> <button data-n="4">4人</button> <button id="oru">折る／ひらく</button></p>
<svg viewBox="-200 -200 400 400" width="400"><circle r="198" fill="#4a2212"/><g id="wa"></g><circle r="92" fill="#fffdf8"/><text id="kazu" text-anchor="middle" y="16" font-size="46"></text></svg>
<script>
let n = 4, k = 0, to = 0, last = 0;
function narabe(){
  const N = n * 6; kazu.textContent = N + '個';
  // 1個の角度 = 360 ÷ 個数。0度を12時にするので、90度もどす
  wa.innerHTML = Array.from({ length:N }, (_, i) => '<path transform="rotate(' + (360 * i / N - 90) + ') translate(144 0)" fill="#f3dfb4" stroke="#6b3b1a"/>').join('');
}
function egaku(){
  const N = n * 6, nobi = 5;   // 同時に動いているのは、約5個
  [...wa.children].forEach((p, i) => {
    const f = Math.min(1, Math.max(0, (k * (N + nobi) - i) / nobi)), r = 26, h = r * (1 - 2 * f);   // h：手前の半分が、下から上へ折れる
    const soto = 'M0 ' + -r + 'A' + r + ' ' + r + ' 0 0 1 0 ' + r;                   // 動かない半分
    p.setAttribute('d', h > 0 ? soto + 'A' + Math.max(.1, h) + ' ' + r + ' 0 0 1 0 ' + -r + 'Z' : soto + 'Z M0 ' + -r + 'A' + Math.max(.1, -h * .8) + ' ' + r + ' 0 0 1 0 ' + r);
  });
}
document.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => { n = +b.dataset.n; narabe(); egaku(); }; });
oru.onclick = () => { to = 1 - to; };
narabe();
requestAnimationFrame(function frame(t){
  const d = Math.min(.03, (t - last) / 1000) / 1.6; last = t;   // 1.6秒で1周
  k += Math.sign(to - k) * Math.min(d, Math.abs(to - k)); egaku(); requestAnimationFrame(frame);
});
</script>`,
});

/* ---------- 本棚 ---------- 画面が1枚の図面。まん中の分解図に、下の部品表から部品を1つずつ入れていく。色は青1色 */
/* 部品は全部、軸にそろった箱。単位は cm。x 右、y 上、z 手前。[x0, y0, z0, x1, y1, z1]。d = はまる前にいる所（はなれる向きと長さ） */
const KEY = 'ABCDEFGH';
const two = (f) => [6, 20].flatMap((z) => f(z));
const BUHIN = [
  { n:'左の側板', d:[-13, 0, 0], b:[[0, 0, 0, 2, 88, 25]], yaw:46, t:'穴と、たての溝のある面を内側に向けて、床に立てる。', s:'左の側板は、穴と溝のある面が右を向く板です。' },
  { n:'底板', d:[13, 0, 0], b:[[2, 4, 1, 58, 6, 25]], yaw:46, t:'左の側板の下に、右から差しこむ。', s:'底板は、端の木口に、ねじの穴が2つずつある板です。' },
  { n:'右の側板', d:[24, 0, 0], b:[[58, 0, 0, 60, 88, 25]], yaw:-32, t:'底板の右はしに、右から当てる。', s:'右の側板は、穴と溝のある面が左を向く板です。' },
  { n:'背板', d:[0, 22, 0], b:[[2, 6, 1, 58, 88, 2.4]], yaw:46, t:'両はしを側板の溝に合わせ、上から底板まで差しこむ。', s:'背板は、いちばん大きくて、うすい板です。' },
  { n:'天板', d:[0, 15, 0], b:[[0, 88, 0, 60, 90, 25]], yaw:32, t:'側板と背板の上に、のせる。', s:'天板は、いちばん長くて、上の面に穴が4つある板です。' },
  { n:'ねじ', d:[1, 1, 0], b:two((z) => [[-.8, 4.4, z - .6, 0, 5.6, z + .6], [60, 4.4, z - .6, 60.8, 5.6, z + .6], [.4, 90, z - .6, 1.6, 90.8, z + .6], [58.4, 90, z - .6, 59.6, 90.8, z + .6]]), e:(b) => b[1] > 80 ? [0, 9, 0] : b[0] < 0 ? [-9, 0, 0] : [9, 0, 0], yaw:-38, t:'横から4本、上から4本。全部を軽くしめてから、順に本じめする。', s:'ねじは、頭に溝のある、金物の8本です。' },
  { n:'棚受け', d:[1, 0, 0], b:two((z) => [31, 59].flatMap((y) => [[2, y, z - .7, 4, y + 1, z + .7], [56, y, z - .7, 58, y + 1, z + .7]])), e:(b) => b[0] < 30 ? [10, 0, 0] : [-10, 0, 0], yaw:26, t:'内側の穴に、同じ高さで4個ずつ差す。', s:'棚受けは、溝のない、短い8個です。' },
  { n:'棚板', d:[0, 0, 27], b:[[2.3, 32, 2.6, 57.7, 34, 25], [2.3, 60, 2.6, 57.7, 62, 25]], yaw:26, t:'棚受けの上に、手前からすべらせて入れる。', s:'棚板は、穴のない、2枚組の板です。' },
];
const HON = [[6, 3, 27, 14], [6, 9.4, 21, 15], [6, 13, 24, 16], [6, 16, 18, 12], [6, 47, 20, 15], [6, 51.5, 25, 17], [34, 30, 19, 14], [34, 33.6, 22, 16], [34, 38, 17, 13], [34, 41.4, 21, 15], [62, 3, 21, 15], [62, 7.6, 18, 14], [62, 11, 23, 17], [62, 15, 20, 15], [62, 18.4, 16, 12]].map(([y, x, h, d], i) => [x, y, 24 - d, x + [6, 3.2, 2.6, 4, 4, 5, 3.2, 4, 3, 5, 4.2, 3, 3.6, 3, 4.6][i], y + h, 24]);   // 棚の高さ、左のはし、本の高さ、奥行
const MONO = [['名称', '三段の本棚'], ['寸法', '幅60　奥行25　高さ90cm'], ['道具', 'プラスのねじ回し']];

const tanaHTML = `<div class="zu">
  <div class="waku" aria-hidden="true"></div>
  <section class="ima" data-box aria-label="いまの手順" tabindex="-1"><p class="no"><output>1</output><small>／8</small></p><p class="bun"><output></output></p></section>
  <header class="hyo" data-box><h3>三段の本棚</h3><dl>${MONO.slice(1).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></header>
  <div class="e" data-pic="分解図"></div>
  <div class="mawasu" data-box><button type="button" class="modosu">1つ、もどす</button><label for="ID-y">見る向き</label><input type="range" id="ID-y" min="-60" max="240" step="1"><button type="button" class="hajime">はじめから組む</button></div>
  <section class="hyou" data-box aria-label="部品表"><h5>部品表</h5><p class="err" hidden role="alert"></p>
    <ul>${BUHIN.map((p, i) => `<li><button type="button" value="${i}"><b>${KEY[i]}</b><span class="z" data-pic=""></span><span class="n">${p.n}</span><output></output></button></li>`).join('')}</ul></section>
  <footer><p>架空の本棚です。部品の数と寸法は、図と同じです。</p></footer></div>`;

/* 平行投影。yaw = 見る向き（度。0 が正面、正で右へ回りこむ）、上から22度見おろす */
function camera(yaw){
  const a = yaw * PI / 180, f = 22 * PI / 180, c = cos(a), s = sin(a), cf = cos(f), sf = sin(f);
  return { v:[s * cf, sf, c * cf], p:(x, y, z) => [x * c - z * s, -(y * cf - (x * s + z * c) * sf)] };
}
// 箱どうしの前後。軸ごとに見て、離れていれば、見る向きだけで手前が決まる。軸によって答えがちがう時は、重なって見えないので、決めなくてよい
function behind(A, B, v){ let a = 0, b = 0; for (let i = 0; i < 3; i++){ const s = A[i + 3] <= B[i] + .001 ? v[i] : B[i + 3] <= A[i] + .001 ? -v[i] : 0; if (s > 0) a = 1; if (s < 0) b = 1; } return a - b; }
function order(L, v){
  const n = L.length, back = L.map(() => []); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++){ const k = behind(L[i].b, L[j].b, v); if (k > 0) back[j].push(i); else if (k < 0) back[i].push(j); }
  const out = [], st = new Array(n).fill(0), go = (i) => { if (st[i]) return; st[i] = 1; back[i].forEach(go); out.push(L[i]); }; for (let i = 0; i < n; i++) go(i); return out;
}
// 見える面は3つだけ。向こうを向いた面は描かない
function faces(b, cam){
  const [x0, y0, z0, x1, y1, z1] = b, v = cam.v, q = (...L) => 'M' + L.map((p) => P(...cam.p(...p))).join('L') + 'Z', x = v[0] > 0 ? x1 : x0, z = v[2] > 0 ? z1 : z0;
  return [q([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]), q([x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]), q([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z])];
}
// 板に開いた穴（見える面の上だけに、小さな輪で描く）：[部品, 面の軸, 面の向き, 点…]
const ANA = { 0:[0, 1, two((z) => [31.5, 59.5].map((y) => [2, y, z]))], 2:[0, -1, two((z) => [31.5, 59.5].map((y) => [58, y, z]))], 1:[0, 1, two((z) => [[58, 5, z]])], 4:[1, 1, two((z) => [[1, 90, z], [59, 90, z]])] };
// 側板の内側の、背板を差しこむ溝：[面の向き, 面の x, 溝の底の x]。上のはしは開いている
const MIZO = { 0:[1, 2, 1.2], 2:[-1, 58, 58.8] };
// ねじと棚受けは、箱でなく、頭と軸で描く。軸は、板に入った分だけ短くなる
function tubu(b, cam, cls, k, o){
  const ax = k === 5 && b[1] - o[1] > 80 ? 1 : 0, sg = k === 5 ? (ax ? 1 : b[0] - o[0] < 30 ? -1 : 1) : (b[0] - o[0] < 30 ? 1 : -1), m = [0, 1, 2].map((i) => (b[i] + b[i + 3]) / 2), far = max(...o.map(abs)), at = (t) => { const q = [...m]; q[ax] += t; return cam.p(...q); };
  if (k === 6){ const L = min(1.6, far), d = `M${P(...at(sg * 1))}L${P(...at(-sg * (1 + L)))}`; return `<g class="${cls} pin"><path class="so" d="${d}"/><path class="na0" d="${d}"/></g>`; }
  const L = min(4.4, far), [hx, hy] = at(-sg * .3), n = [0, 0, 0], u = [0, 0, 0]; n[ax ? 0 : 1] = .62; u[2] = .62; const c = (q, s) => { const e = [...m]; e[ax] -= sg * .3; return P(...cam.p(e[0] + q[0] * s, e[1] + q[1] * s, e[2] + q[2] * s)); }, ring = Array.from({ length:17 }, (_, i) => { const a = i / 8 * PI, e = [...m]; e[ax] -= sg * .3; e[ax ? 0 : 1] += cos(a) * 1.05; e[2] += sin(a) * 1.05; return P(...cam.p(...e)); }).join('L');
  const [ex, ey] = at(-sg * L), dx = ex - hx, dy = ey - hy, l = sqrt(dx * dx + dy * dy) || 1, wx = -dy / l * .42, wy = dx / l * .42; let yama = ''; for (let t = 1; t < L; t += .7){ const x = hx + dx * t / L, y = hy + dy * t / L; yama += `M${P(x - wx * 1.5, y - wy * 1.5)}L${P(x + wx * 1.5, y + wy * 1.5)}`; }
  const jiku = L > .3 ? `<path d="M${P(hx - wx, hy - wy)}L${P(ex - wx, ey - wy)}L${P(ex + dx / l * .7, ey + dy / l * .7)}L${P(ex + wx, ey + wy)}L${P(hx + wx, hy + wy)}Z"/><path class="yama" d="${yama}"/>` : '', kao = cam.v[ax] * sg > 0, atama = `<path d="M${ring}Z"/>` + (kao ? `<path class="juji" d="M${c(n, 1)}L${c(n, -1)}M${c(u, 1)}L${c(u, -1)}"/>` : '');
  return `<g class="${cls}">${kao ? jiku + atama : atama + jiku}</g>`;
}
function box(b, cam, cls, k, i, o){
  let s = `<g class="${cls}">` + faces(b, cam).map((d, j) => `<path class="m${j}" d="${d}"/>`).join('');
  const h = ANA[k]; if (h && cam.v[h[0]] * h[1] > 0) s += h[2].map((p) => { const [x, y] = cam.p(p[0] + o[0], p[1] + o[1], p[2] + o[2]); return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r=".55"/>`; }).join('');
  if (MIZO[k]){ const [m, x, y] = MIZO[k], q = (...L) => '<path class="mizo" d="M' + L.map((p) => P(...cam.p(p[0] + o[0], p[1] + o[1], p[2] + o[2]))).join('L') + 'Z"/>'; if (cam.v[0] * m > 0) s += q([x, 6, 1], [x, 88, 1], [x, 88, 2.4], [x, 6, 2.4]); s += q([x, 88, 1], [y, 88, 1], [y, 88, 2.4], [x, 88, 2.4]); }
  if (k === 5 || k === 6) return tubu(b, cam, cls, k, o);
  return s + '</g>';
}

function tana(S){
  font('IBM+Plex+Sans+JP:wght@300;400;600');
  const { $, $$, w, nar, data } = S, D = Object.assign(data, { k:data.k || 0, yaw:data.yaw ?? 46 }); ids(S, 't');
  const e = $('.e'), obi = parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0, H = nar ? clamp(innerHeight - obi - 318, 230, 330) : clamp(innerHeight - obi - 128, 340, 470), ew = nar ? w : e.clientWidth || w - 380, sl = $('.mawasu input'); e.style.height = H + 'px';
  const off = (k, b) => BUHIN[k].e ? BUHIN[k].e(b) : BUHIN[k].d, st = { yaw:D.yaw, go:1, k:D.k, fr:null }; let stop = null, hit = 0;
  const place = (now) => { const mm = (k, i, n) => k < now ? 0 : k > now ? 1 : 1 - now.go(i, n), ue = max(15, 28 * mm(3, 0, 1)), up = ue * mm(4, 0, 1);   // 天板は、背板の上のはしより上に。上のねじは、その天板のすぐ上に
    return BUHIN.flatMap((p, k) => p.b.map((b, i) => { const n = p.b.length, m = mm(k, i, n), o = (k === 4 ? [0, ue, 0] : k === 5 && b[1] > 80 ? [0, 9 + up, 0] : off(k, b)).map((q) => q * m); return { k, i, m, o, h:b, b:[b[0] + o[0], b[1] + o[1], b[2] + o[2], b[3] + o[0], b[4] + o[1], b[5] + o[2]] }; })).concat(+now === 8 ? HON.map((b, i) => { const m = 1 - (now.bk ? now.bk(i) : 1); return { k:8, i, m, o:[0, 0, 0], h:b, b:[b[0], b[1], b[2] + m * 26, b[3], b[4], b[5] + m * 26] }; }) : []); };
  // 全部が入る大きさと、まん中。組み上がるほど、図は大きくなる
  function frame(L, cam){ let a = 1e9, b = 1e9, c = -1e9, d = -1e9; L.forEach((q) => { for (let i = 0; i < 8; i++){ const [x, y] = cam.p(q.b[i & 1 ? 3 : 0], q.b[i & 2 ? 4 : 1], q.b[i & 4 ? 5 : 2]); a = min(a, x); b = min(b, y); c = max(c, x); d = max(d, y); } }); const s = min((ew - (nar ? 58 : 110)) / (c - a), (H - (nar ? 26 : 50)) / (d - b), nar ? 3 : 4.9); return [(a + c) / 2, (b + d) / 2, s]; }
  const state = (k, go, bk) => ({ L:place(Object.assign(Object(k), { go, bk })), k });
  function draw(L, k, cam, fr, busy){
    const [cx, cy, s] = fr, T = order(L, cam.v), cls = (q) => q.k === 8 ? 'hon' : q.k < k ? 'zumi' : q.k === k ? (busy ? 'ima busy' : 'ima') : 'ato'; let g = '', nm = '';
    // これから入れる部品：はまる所まで、点線の道
    if (k < 8){ const g0 = L.filter((q) => q.k === k && q.m > .02); g += '<g class="miti">' + g0.map((q) => { const h = q.h, u = q.o, ax = u[0] ? 0 : u[1] ? 1 : 2, pts = q.k === 3 ? [[h[0], h[1], h[5]], [30, h[1], h[5]]] : g0.length > 2 ? [[(h[0] + h[3]) / 2, (h[1] + h[4]) / 2, (h[2] + h[5]) / 2]] : ax === 0 ? [[u[0] > 0 ? h[0] : h[3], h[4], h[5]], [u[0] > 0 ? h[0] : h[3], h[1], h[5]], [u[0] > 0 ? h[0] : h[3], h[4], h[2]]] : ax === 1 ? [[h[0], h[1], h[5]], [h[3], h[1], h[5]], [h[3], h[1], h[2]]] : [[h[0], h[1], u[2] > 0 ? h[2] : h[5]], [h[3], h[1], u[2] > 0 ? h[2] : h[5]], [h[3], h[4], u[2] > 0 ? h[2] : h[5]]]; return pts.map((p) => `<path d="M${P(...cam.p(...p))}L${P(...cam.p(p[0] + u[0], p[1] + u[1], p[2] + u[2]))}"/>`).join(''); }).join('') + '</g>'; }
    const pale = T.filter((q) => q.k > k), now = T.filter((q) => q.k <= k && !(q.k === 8 && q.m > .97)); g = pale.map((q) => box(q.b, cam, 'ato', q.k, q.i, q.o)).join('') + now.map((q) => box(q.b, cam, cls(q), q.k, q.i, q.o)).join('') + g;
    // 名札：まだ入れていない部品だけ
    BUHIN.forEach((p, j) => { if (j < k || busy && j === k) return; const q = L.find((x) => x.k === j), b = q.b, far = { 0:[b[0], b[4], b[5]], 1:[b[3], b[1], b[5]], 2:[b[3], b[4], b[2]], 3:[b[3], b[4], b[2]], 4:[(b[0] + b[3]) / 2, b[4], b[2]], 5:[b[0], b[1], b[5]], 6:[b[3], b[1], b[5]], 7:[b[0], b[4], b[5]] }[j], [x, y] = cam.p(...far), sg = x > cx ? 1 : -1, X = ew / 2 + (x - cx) * s + sg * (nar ? 11 : 17), Y = H / 2 + (y - cy) * s - (nar ? 7 : 11); nm += `<g class="na ${j === k ? 'on' : ''}"><circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${nar ? 8.5 : 12}"/><text x="${X.toFixed(1)}" y="${(Y + (nar ? 4 : 5)).toFixed(1)}">${KEY[j]}</text></g>`; });
    const [fx, fy] = cam.p(30, 0, 12.5); g = `<ellipse class="yuka" cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" rx="46" ry="15"/>` + g;
    e.innerHTML = `<svg viewBox="0 0 ${ew} ${H}" width="${ew}" height="${H}" role="img" aria-label="${k < 8 ? `本棚の分解図。${k}つ目まで組んである。次に入れるのは、${BUHIN[k].n}` : '組み上がった、三段の本棚の図'}"><g transform="translate(${(ew / 2 - cx * s).toFixed(2)} ${(H / 2 - cy * s).toFixed(2)}) scale(${s.toFixed(4)})">${g}</g>${nm}</svg>`;
  }
  function still(){ const cam = camera(st.yaw), { L } = state(D.k, () => 0); st.fr = frame(L, cam); draw(L, D.k, cam, st.fr); }
  /* 入れる動き：①道の85%まで、すっと入る ②一度止まり、最後の15%を押しこむ。行き過ぎない ③次の部品が見やすい向きへ、図が回る */
  const push = (t) => t < .6 ? .85 * (1 - (1 - t / .6) ** 2) : t < .7 ? .85 : .85 + .15 * ((t - .7) / .3) ** 2;
  function put(k, then){
    if (stop) stop(); const y0 = st.yaw, y1 = BUHIN[min(7, k + 1)].yaw, turn = abs(y1 - y0) > 1 ? .7 : 0, n = BUHIN[k].b.length, all = .85 + (n > 2 ? (n - 1) * .07 : (n - 1) * .3), last = k === 7 ? 1.5 : turn, f0 = st.fr;
    D.k = k + 1; D.yaw = y1; paint();
    const nx = state(k + 1, () => 0).L, mid = frame(nx, camera(y0));
    stop = S.tween(all + last, (q) => {
      const T = q * (all + last), t = min(T, all), a = turn ? MX.ease.inOutCubic(clamp((T - all) / turn)) : 0, cam = camera(st.yaw = lerp(y0, y1, a)), go = (i, m) => push(clamp((t - i * (m > 2 ? .07 : .3)) / .85));
      const z = MX.ease.inOutCubic(clamp(t / all)), fr = a ? frame(nx, cam) : f0.map((v, i) => lerp(v, mid[i], z)); st.fr = fr; sl.value = round(st.yaw);
      if (a){ draw(nx, k + 1, cam, fr); return; }
      if (q >= 1){ st.yaw = y1; still(); return; }
      if (T > all){ draw(state(8, () => 0, (i) => MX.ease.outCubic(clamp((T - all - i * .07) / .5))).L, 8, cam, fr); return; }   // 組み上がったら、本が左から順に入る
      draw(state(k, go).L, k, cam, fr, true);
    }, MX.ease.linear);
  }
  // 押した後に、いまの手順が上の帯にかくれていたら下げ、次の部品が窓の下なら、図がかくれない分だけ上げる
  function mieru(){ const c = (parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0) + 6, top = (q) => q.getBoundingClientRect().top - c, a = min(0, top($('.ima'))), b = D.k > 7 ? 0 : $$('.hyou button')[D.k].getBoundingClientRect().bottom + 10 - innerHeight - a, d = a + (b > 0 ? min(b, max(0, top(e) - a)) : 0); if (abs(d) > 4) scrollBy({ top:d, behavior:S.still ? 'auto' : 'smooth' }); }
  const er = $('.err'), note = (t) => { er.hidden = !t; er.textContent = t; };
  function paint(){
    const k = D.k; $('.no output').textContent = min(k + 1, 8); $('.bun output').innerHTML = k < 8 ? `<b>${KEY[k]}　${BUHIN[k].n}</b>${BUHIN[k].t}` : '<b>できあがり</b>余った部品はありません。最後に、市販の金具で壁に固定し、倒れないようにします。';
    S.root.classList.toggle('owari', k > 7);
    $$('.hyou button').forEach((b, i) => { const n = BUHIN[i].b.length, left = i < k ? 0 : n; b.querySelector('output').textContent = left ? `残り ${left}` : '済み'; b.classList.toggle('sumi', !left); b.classList.toggle('tsugi', i === k); b.setAttribute('aria-label', `${KEY[i]} ${BUHIN[i].n}、${left ? `残り${left}` : '済み'}`); b.disabled = !left; });
    $('.modosu').disabled = !k; sl.value = round(st.yaw);
  }
  // 部品表の小さな絵。同じ箱を、同じ向きで描く
  $$('.z').forEach((z, k) => { const cam = camera(k === 2 ? -40 : 40), tiny = k === 5 || k === 6, L = (tiny ? [k === 5 ? BUHIN[5].b[0] : BUHIN[6].b[1]] : BUHIN[k].b).map((b, i) => ({ b, k, i, o:tiny ? [0, 0, 6] : [0, 0, 0] })); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; L.forEach((q) => { for (let i = 0; i < 8; i++){ const [x, y] = cam.p(q.b[i & 1 ? 3 : 0], q.b[i & 2 ? 4 : 1], q.b[i & 4 ? 5 : 2]); a = min(a, x); b = min(b, y); c = max(c, x); d = max(d, y); } });
    if (tiny){ const x = (a + c) / 2, y = (b + d) / 2, g = k === 5 ? 1.5 : 0; a = x - 3.6 + g; c = x + 3.6 + g; b = y - 3.6 + g * .3; d = y + 3.6 + g * .3; }
    const m = max((c - a) / 1.5, d - b) * .06; z.innerHTML = `<svg viewBox="${a - m} ${b - m} ${c - a + 2 * m} ${d - b + 2 * m}" aria-hidden="true">${order(L, cam.v).map((q) => box(q.b, cam, 'zumi', k, q.i, q.o)).join('')}</svg>`; });

  S.on('.hyou button', 'click', (ev) => { const i = +ev.currentTarget.value, k = D.k;
    if (i === k){ note(''); put(k); S.say(k < 7 ? `${BUHIN[k].n}を入れました。次は${KEY[k + 1]}、${BUHIN[k + 1].n}` : '組み上がりました'); if (k < 7) $$('.hyou button')[k + 1].focus({ preventScroll:true }); else $('.ima').focus({ preventScroll:true }); mieru(); }
    else if (S.has('done')) wrong(i); });
  // 仕上げの段階で足す：ちがう部品を押した時は、入れずに、見分け方を知らせる
  function wrong(i){ note(`それは${KEY[i]}の${BUHIN[i].n}です。いま使うのは${KEY[D.k]}。${BUHIN[D.k].s}`); }
  S.on('.modosu', 'click', () => { if (stop) stop(); D.k = max(0, D.k - 1); D.yaw = st.yaw = BUHIN[D.k].yaw; note(''); paint(); still(); S.say(`${BUHIN[D.k].n}を外しました`); if (!D.k) $('.hajime').focus({ preventScroll:true }); });
  S.on('.hajime', 'click', () => S.at(0));
  S.on(sl, 'input', () => { if (stop) stop(); D.yaw = st.yaw = +sl.value; still(); });
  let mise = null; S.onStep(() => { note(''); if (mise && D.k === mise[1]) S.at(mise[0]); mise = null; });   // 見せるために入れた部品は、段階を替えたら元へもどす
  S.at = (k) => { if (stop) stop(); D.k = k; D.yaw = st.yaw = BUHIN[min(7, k)].yaw; note(''); paint(); still(); };
  S.put = (k) => { mise = [mise ? mise[0] : D.k, k + 1]; S.at(k); put(k); }; S.check = () => { S.at(1); wrong(7); };
  paint(); still();
}
/* 頼み方：tana */
const T1 = [
  ['表題欄', '「[[三段の本棚]]」「寸法　[[幅60　奥行25　高さ90cm]]」「道具　[[プラスのねじ回し]]」'],
  ['部品と手順（この順に入れる）', BUHIN.map((p, i) => `${KEY[i]} ${p.n}・${p.b.length}つ　${p.t}`)],
  ['手順の所', '「1／8」と、「A　左の側板」、その文。最後は「できあがり」「余った部品はありません。最後に、市販の金具で壁に固定し、倒れないようにします。」'],
  ['図の下', '「1つ、もどす」、見る向きのつまみ、「はじめから組む」'],
  ['部品表のます', '記号・絵・名前・「残り1」（入れた後は「済み」）'],
  ['いちばん下', '「架空の本棚です。部品の数と寸法は、図と同じです。」'],
  ['並び', '左に手順と図（高さ340〜470px）、右の330pxに表題欄と、2列4段の部品表。スマホは、表題欄・手順・図（230〜330px）・4列2段の部品表・つまみの縦1列。図の高さは、部品表の全部が窓に収まるように決める'],
];
const T2 = [
  ['手順の番号', '120px、太さ300（スマホ84px）。「／8」は24px'],
  ['部品の名前', '26px、太さ400（スマホ20px）。手順の文は17px'],
  ['部品表', '記号22px、名前14.5px、残り13px（スマホ17・12.5・12px）'],
];
const T3 = [
  ['青', '[[#1738a8]]　文字・枠・いま使う部品の線'],
  ['うすい青', '#7387cc　これから使う部品の線（白地で3:1以上）'],
  ['水色', '#dde5fa　次の部品のますと、いま使う部品の面'],
  ['済んだ部品の字', '#5567a8（白地で4.5:1以上）'],
];
const T4 = [
  ['図法', '平行投影。右ななめ上、上から22度'],
  ['部品の置き方', '側板は左右へ、背板と天板は上へ、棚板は手前へ。はまる向きに、まっすぐはなす'],
  ['背板のはめ方', '側板の内側の奥に、上のはしが開いた、たての溝を1本ずつ描く。背板の両はしが、この溝に入る'],
  ['線', '済み1.1px・白い面、いま使う部品2px・水色の面、これから1px・面なし。道は点線'],
  ['見る向き', '手順ごとに決める。側板の溝が見える右前（46度）から始め、右の側板とねじは左前（-32度と-38度）。つまみで-60〜240度まで回せる'],
  ['名札', '部品のそばに、記号の入った丸。いま使う部品だけ、青で塗る'],
];
const T5 = [
  ['入れる', '0.85秒。道の85%まで、すっと進む → 一度止まる → 残り15%を押しこむ。行き過ぎない'],
  ['いくつもある部品', 'ねじと棚受けは0.07秒、棚板は0.3秒ずつ遅らせる'],
  ['向きが変わる時', '入った後に0.7秒で、図が回る'],
  ['最後', '1.5秒で、本が左から順に棚へ入る'],
];
const T6 = [
  ['ちがう部品', '「それはHの棚板です。いま使うのはB。底板は、端の木口に、ねじの穴が2つずつある板です。」'],
  ['知らせの形', '部品表のすぐ上。青の太さ2pxの枠と「×」の印。赤は使わない'],
  ['済んだ部品', '絵をうすくして、右上に「✓」'],
  ['見分け方', BUHIN.map((p, i) => `${KEY[i]} ${p.s}`)],
];
const TN = '[[本棚]]の組み立て説明書を、1枚の図面に見立て、[[部品表]]から部品を押すと、図の中で組み上がっていく画面にします。';
IT.tana = XS.item({
  cls:'mx-x-read-tana', name:'本棚の組み立て説明書：部品を押すと、分解図の中で、まっすぐ入って組み上がる', en:'Bookshelf Assembly Sheet',
  head:['本棚の組み立て説明書', '部品表から順に部品を押して、最後まで組む'],
  kata:['画面全体を、[[1枚の図面]]に見立てる。左に[[ばらした図]]、右に[[部品の一覧]]を、いつも同時に見せる。', '部品は、はまる向きへまっすぐはなして置き、もとの場所まで[[点線の道]]でつなぐ。', '一覧の[[次の部品]]を押すと、図の中の同じ部品だけが、道にそって入る。', '一覧には、残りの数と[[済んだ印]]を出し、[[余りが0]]になったら、できあがり。'],
  tags:['説明書', '立体', '線の図', '1色'],
  desc:'家具の箱に入っている説明書を、押して組める図面にしました。部品表の板やねじを押すと、分解図の同じ部品が、点線にそって入ります。背板は、側板の溝へ上から差しこみます。ちがう部品を押すと、どこで見分けるかを教えます。最後の棚板が入ると、本が並びます。',
  html:tanaHTML, build:tana,
  steps:[
    { id:'frame', now:'左に手順と図、右に部品表。押す所と、変わる図を、いっしょに見せる。', facts:T1,
      ask:TN + '左上に、いまの手順を1つだけ。その下に、大きな分解図。右には、図面の「表題欄」と[[部品表]]を縦に置きます。部品表の1ますは、図の中の部品1つと同じ物です。次に使う部品のますを押すと、手順が1つ進みます。押す表と変わる図は、スマホでも同時に見えるように、すぐ上下に置いてください。まず骨組みだけを、灰色の線と14pxの文字で作ってください。図と部品の絵は、箱にします。',
      mine:'本棚＝部品がはまって、1つになる物。表の「部品と手順」は、入れる順に、記号・名前・数・文で書きかえる（自転車なら「A 前輪・1つ　軸を、みぞに下からはめる」）。',
      uses:[['ui-components/nav', 'ステッパー（進捗ステップ）', '手順は「1／8」の数だけで見せ、進み具合は、部品表の済みの印にまかせました。', '.no'],
        ['html-css/grid', '名前で区割り', '手順・図・つまみ・部品表に名前を付け、スマホでは縦に並べかえました。', '.hyou']] },
    { id:'type', now:'手順の番号だけを、細くて大きな120pxに。', facts:T2,
      ask:'床に置いて、[[立ったまま]]でも、いま何番目かが分かる画面にします。手順の番号だけを、とびぬけて大きくしてください。ただし[[図面の字]]らしく、太くせず、いちばん細い太さ300にします。書体は IBM Plex Sans JP だけ。部品の名前は太さ400、説明は300で、太さの差は小さくします。見出しは字の間を広げて、小さく置いてください。',
      mine:'番号＝作業の途中で、いちばん見失いやすいこと。',
      uses:[['color-typography/jpfont', 'IBM Plex Sans JP', '角ばった形で、線が細くても読めます。大きな番号が、図の線と同じ太さに見えます。', '.no']] },
    { id:'color', now:'青1色の図面に。いま使う部品だけ、水色の面。', facts:T3,
      ask:'[[青いインク1色で刷った図面]]に見えるようにします。白い紙に、[[青]]の濃さちがいだけで、枠・文字・部品表を描いてください。画面のいちばん外に細い枠を1本。右上の表題欄は、線で区切った表にします。次に使う部品のますだけを、うすい水色で塗ります。角丸と影は付けません。',
      mine:'青＝その説明書の、インクの色を1つ。面を塗るのは、いま使う物だけ。',
      uses:[['color-typography/theory', 'モノクロマティック（単色）', '青を、濃さだけ変えて使いました。色の数でなく、面を塗るかどうかで、いま使う部品が分かります。', '.hyou .tsugi']] },
    { id:'art', now:'箱が、8種類の部品の分解図に。はまる道は、点線。', facts:T4,
      ask:'[[どの部品が、どこへ、どの向きで入るか]]が、文を読まずに分かる図にします。遠くの板も小さくならない「平行投影」の線画を SVG で描いてください。部品は、はまる向きへまっすぐはなして置き、角から、はまる所まで点線を引きます。線は3段です。組み終わった所は細い線、いま使う部品は太い線と水色の面、これから使う部品はうすい線だけ。手前の板は、奥の板をかくします。',
      mine:'線の3段＝済んだ物・いまの物・これからの物。表の「部品の置き方」は、部品ごとに、入ってくる向きを書く。',
      uses:[['3d/basics', '透視投影と平行投影', '遠近を付けない平行投影なので、どの板も、図の上で同じ割合の長さになります。', '.e']] },
    { id:'move', now:'押した部品が、点線にそって入り、最後にぐっと押しこまれる。', facts:T5, at:'.e', show:(S) => S.put(1),
      ask:'[[手で部品を差しこむ手ごたえ]]が、見て分かる動きにします。部品は、点線の道にそってまっすぐ入り、はまる少し手前で一度止まり、最後だけ、ぐっと押しこまれます。はずまず、行き過ぎもしません。入った後で、次の部品が見やすい向きへ、図がゆっくり回ります。動かすのは、押した部品と向きだけです。',
      mine:'押しこむ＝その部品をはめる時の、手の動き（ねじこむ、かぶせる、すべらせる）。',
      tries:[['もう一度動かす', (S) => S.put(1)], ['背板を溝へ', (S) => S.put(3)], ['ねじを8本', (S) => S.put(5)], ['最後の棚板', (S) => S.put(7)]],
      uses:[['motion-3d/product', '腕時計：1本の軸にそって、ほどけて組み上がる', '部品を、はまる軸にそってだけ動かす考え方を、線の図に使いました。', '.e'],
        ['motion/timing', '止まって見せる間（ホールド）', '道の85%で止まるので、「ここから押す」ことが伝わります。', '.e']] },
    { id:'done', now:'ちがう部品を押したら、見分け方を教える。', facts:T6, open:(S) => S.check(),
      ask:'部品をまちがえた人が、[[どこを見れば見分けられるか]]を知って、自分で直せる画面にします。ちがうますを押したら、図は動かさず、部品表のすぐ上に知らせを出します。押した部品の名前、いま使う記号、その部品の見分け方の3つを、責めずに書いてください。正しい部品を押したら消します。済んだ部品は、色だけでなく、印でも分かるようにします。',
      mine:'見分け方＝似た部品どうしの、いちばんちがう所を1つ。',
      changes:[['ちがう部品', '.err', '名前と、見分け方', (S) => S.check()], ['済んだ部品', '.hyou .sumi', 'うすい絵と、✓の印', (S) => S.at(3)], ['できあがり', '.ima', '余りが0になった知らせ', (S) => S.at(8)]],
      tries:[['ちがう部品を押す', (S) => S.check(), '.err']],
      uses:[['ux-writing/errors', '責めない言い方', '「まちがいです」とは書かず、見る所を書きました。', '.err'],
        ['accessibility/color', '色だけに頼らない', '済みは「✓」、知らせは「×」と枠で。青1色のままで伝わります。', '.hyou']] },
  ],
  fixes:[
    ['手順1から8までが、小さな絵つきのカードで縦に並んだ。', '手順を並べないでください。図は1枚だけにして、その中の本棚が、1手ごとに組み上がるようにします。手順の文も、いまの1つだけを出してください。'],
    ['板の重なりがおかしい。奥の板が、手前の板の上に描かれている。', '板を、箱（幅・奥行・高さの範囲）として持ってください。2つの箱が、どれか1つの軸ではなれていれば、見る向きから、どちらが手前か決まります。その順に並べて、奥から描いてください。まん中の点の遠さだけで並べると、長い板でまちがえます。'],
  ],
  recipe:[['平行投影', '横＝x·cos(向き)＋z·sin(向き)。上から22度で見下ろす'], ['押しこみ', '0〜60%の時間で道の85%、70%まで止まる、残りで100%'], ['ずらし', '8つの部品は0.07秒ずつ、棚板は0.3秒ずつ'], ['線の太さ', '済み1.1px・いま2px・これから1px'], ['色', '#1738a8・#7387cc・#dde5fa・白']],
  reduce:'部品は道を通らず、はまった形へすぐ替わります。図の向きも、回らずに替わります。',
  prompt:`${TN}HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：左に、いまの手順と大きな分解図。右に、表題欄と部品表。部品表の1ますは、図の中の部品1つと同じ物。スマホでは、図のすぐ下に部品表。
・図：平行投影の線画。部品は、はまる向きへまっすぐはなし、点線の道でつなぐ。手前の板は、奥の板をかくす。
・動き：次の部品のますを押すと、その部品だけが道にそって入り、手前で一度止まってから、押しこまれる。次の部品が見やすい向きへ、図が回る。
・まちがい：ちがう部品を押したら、図は動かさず、見分け方を知らせる。
・入れない物：手順の一覧、写真、2つめの色、角丸のカード、影。
【中身】
${XS.list(T1)}
【文字】IBM Plex Sans JP だけ。本文は太さ300
${XS.list(T2)}
【色】
${XS.list(T3)}
【図】SVG で描く
${XS.list(T4)}
【動き】
${XS.list(T5)}
【状態】
${XS.list(T6)}`,
  code:`<!-- このまま .html として保存すると動く。板3枚が、道の手前で一度止まってから、押しこまれる -->
<svg id="zu" viewBox="-60 -95 130 130" width="440" fill="#fff" stroke="#1738a8" stroke-width=".7" stroke-linejoin="round"></svg><br>
<button id="tsugi">次の部品を入れる</button>
<script>
// 部品 = 箱の範囲 [x0, y0, z0, x1, y1, z1] と、はなす向き [x, y, z]（cm）。奥から描く順に並べておく
const buhin = [[[0, 0, 0, 2, 60, 25], [-20, 0, 0]], [[2, 4, 0, 40, 6, 25], [0, 0, 32]], [[0, 60, 0, 42, 62, 25], [0, 22, 0]]];
const muki = 32 * Math.PI / 180, ue = 22 * Math.PI / 180;
const p = (x, y, z) => { const X = x - 21, Z = z - 12; return [(X * Math.cos(muki) + Z * Math.sin(muki)).toFixed(2), (-y * Math.cos(ue) + (Z * Math.cos(muki) - X * Math.sin(muki)) * Math.sin(ue)).toFixed(2)]; };
// 押しこみ：60%の時間で道の85%まで、70%まで止まり、残りで押しこむ
const oshi = (t) => t < .6 ? .85 * (1 - (1 - t / .6) ** 2) : t < .7 ? .85 : .85 + .15 * ((t - .7) / .3) ** 2;
let ima = 0, t = 0;
function egaku(){
  zu.innerHTML = buhin.map(([b, d], i) => {
    const m = i < ima ? 0 : i > ima ? 1 : 1 - oshi(t), [x, y, z, X, Y, Z] = b.map((v, j) => v + d[j % 3] * m), g = (a) => '<path d="M' + a.map((q) => p(...q)).join('L') + 'Z"/>';
    // 見えるのは、手前・右・上の3つの面だけ
    return '<g opacity="' + (i > ima ? .35 : 1) + '">' + g([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]]) + g([[X, y, z], [X, y, Z], [X, Y, Z], [X, Y, z]]) + g([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]]) + '</g>';
  }).join('');
}
tsugi.onclick = () => {
  if (ima >= buhin.length){ ima = 0; t = 0; egaku(); return; }
  if (t > 0) return; const s = performance.now();
  requestAnimationFrame(function f(now){ t = Math.min(1, Math.max(.001, (now - s) / 850)); if (t < 1){ egaku(); requestAnimationFrame(f); } else { ima++; t = 0; egaku(); } });
};
egaku();
</script>`,
});

/* ---------- 発表 ---------- 図は、いつも同じ12本の棒。1枚ごとに並びかわって、バス停・時計・板・お金の図になる */
const JIKU = [17, 20, 19, 21, 22, 21];   // 1枚ごとの秒。合わせて120秒。話す言葉の字数÷5（1分に約300字）が目安
const MAI = [   // 数, 単位, 短い文, 1本の意味, 話す言葉
  ['12', 'か所', 'この町の、バス停。', '1本＝1か所', 'みなと町には、バス停が12か所あります。みなさんも今朝、家を出てから、きっと1つは前を通ったと思います。今日は2分だけ、そのバス停で「待つ時間」の話をさせてください。'],
  ['3', 'か所', '座って待てるのは、これだけ。', '1本＝1か所', 'この12か所のうち、ベンチがあるのは3か所だけです。残りの9か所では、雨の日も、荷物が重い日も、ずっと立って待つしかありません。「ひざが痛いので、バスで出かけるのをやめた」という声も聞きました。'],
  ['12', '分', '1回に待つ、平均の長さ。', '1本＝1分', '待つ時間を、30日のあいだ、全部のバス停で実際にはかりました。平均は12分です。座っていれば短い時間ですが、立ったままの12分は、足の悪い人や、小さい子を連れた人には、とても長い時間です。'],
  ['12', '本', 'これだけで、1台できる。', '1本＝板1本', 'でも、ベンチは自分たちで作れます。1台に使う板は、たったの12本です。ためしに1台、切って、みがいて、ねじで止めてみました。3人で、半日でできました。大人が2人で座っても、びくともしない、りっぱなベンチです。'],
  ['36', '万円', '足りない、9台分のお金。', '1枚＝3万円', 'かかるお金は、1台が4万円、足りない9台分で36万円です。このうち24万円は、町の補助を使えます。残りの12万円を、みなさんに少しずつ出していただきたいのです。1人500円なら、240人で届きます。お願いします。'],
  ['12', 'か所', 'ぜんぶ、座って待てる町へ。', '1本＝1か所', '10月2日の土曜日、朝9時から、中央公園で最初の1台を作ります。道具と板は、こちらで用意しますので、手だけ持って来てください。12か所のどこでも、だれでも、座って待てる町にしましょう。ありがとうございました。'],
];
const bun = (s) => (s >= 60 ? floor(s / 60) + '分' : '') + (s % 60 || !s ? s % 60 + '秒' : '');   // 105 → 1分45秒

const happyoHTML = `
  <section class="mai" data-box aria-label="見せている画面">
    <div class="e" data-pic="12本の棒の図"></div>
    <p class="kazu"><output class="su">12</output><output class="ta">か所</output></p>
    <div class="mi"><p><output></output></p><p class="ip"><output></output></p></div>
  </section>
  <div class="obi" data-box><ol aria-label="6枚の時間">${JIKU.map((s, i) => `<li style="--s:${s}"><button type="button" value="${i}" aria-label="${i + 1}枚目、${s}秒"><i></i><b>${i + 1}</b><small>${s}秒</small></button></li>`).join('')}</ol></div>
  <section class="te" data-box>
    <h3>バス停に、ベンチを9台</h3>
    <p class="kotoba"><output></output></p>
    <div class="toki"><p class="nokori"><small>この1枚</small><output class="n1" role="timer"></output></p><p class="zen"><small>全部で</small><output class="n2" role="timer"></output></p><p class="chi"><output></output></p></div>
    <div class="so"><button type="button" class="mae">前へ</button><button type="button" class="tsugi">話しはじめる</button><button type="button" class="tome">時計を止める</button></div>
  </section>
  <section class="kekka" hidden tabindex="-1" aria-label="話し終えた記録"></section>`;

/* 棒12本の並び方。1本 = [まん中のx, y, 長さ, 太さ, 角度(度), 色（0 黒、1 赤紫）]。広さは、パソコン 800×337、スマホ 320×340 */
function narabi(nar){
  const A = (f) => Array.from({ length:12 }, (_, i) => f(i)), G = [2, 6, 9], [x0, dx, y0, dy, L, F, bw, bh] = nar ? [17, 26, 300, 20, 58, 9, 21, 16] : [54, 62.9, 286, 28, 88, 18, 48, 28];
  const x = (i) => x0 + i * dx, y = (i) => y0 - dy * sin(i / 11 * PI * 1.25 + .1), tatsu = (i) => [x(i), y(i) - L / 2, L, F, 90, 0], suwaru = (i) => [x(i), y(i) - bh / 2, bw, bh, 0, 1];
  const [cx, cy, r, cl, cf] = nar ? [160, 206, 88, 54, 21] : [210, 168, 112, 76, 30], [ox, oy, k] = nar ? [22, 118, .69] : [352, -8, 1.12];
  // ベンチ：うしろの柱2、うしろのあし2、背もたれ3、座る板3、前のあし2
  const bench = [[88, 128, 170, 14, 90, 0], [312, 128, 170, 14, 90, 0], [106, 246, 78, 12, 90, 0], [294, 246, 78, 12, 90, 0], [200, 62, 316, 23, 0, 1], [200, 94, 316, 23, 0, 1], [200, 126, 316, 23, 0, 1], [200, 180, 332, 13, 0, 1], [200, 196, 344, 13, 0, 1], [200, 213, 358, 15, 0, 1], [48, 260, 84, 16, 90, 0], [352, 260, 84, 16, 90, 0]].map(([a, b, l, f, g, c]) => [ox + a * k, oy + b * k, l * k, f * k, g, c]);
  const [mx, my, mg, ms, ret] = nar ? [36, 226, 49.5, 43, 6] : [58, 238, 62.2, 56, 12];
  return { michi:'M' + Array.from({ length:49 }, (_, i) => { const q = i / 48 * 22 - 5; return P(x(q), y(q) + (nar ? 4 : 7)); }).join('L'), nedan:nar ? [14, 197, 'start', 306, 332, 'end'] : [30, 292, 'start', 528, 292, 'start'],
    n:[A(tatsu), A((i) => G.includes(i) ? suwaru(i) : tatsu(i)), A((i) => { const a = i * 30 - 75; return [cx + cos(a * PI / 180) * r, cy + sin(a * PI / 180) * r, cl, cf, a, 1]; }), bench, A((i) => [mx + (i % ret) * mg, my + floor(i / ret) * mg, ms, ms, 0, i < 8 ? 1 : 0]), A(suwaru)] };
}

function happyo(S){
  font('Archivo+Black');
  // 見せる1枚は、手もと（帯・話す言葉・時計・ボタン）といっしょに窓へ収まる大きさにする
  { const w = S.w, z = innerHeight - (parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0), h = S.nar ? clamp(z - 305, w * .82, w * 1.2) : clamp(z - 220, 270, w * 337 / 800); S.root.style.setProperty('--mh', h + 'px'); S.root.style.setProperty('--mw', (S.nar ? w : h * 800 / 337) + 'px'); S.root.style.setProperty('--k', min(w / 320, h / 340)); }
  const { $, $$, w, nar, data } = S, D = Object.assign(data, { i:data.i || 0, sec:data.sec || 0, use:data.use || [0, 0, 0, 0, 0, 0] });
  const e = $('.e'), CO = ['#17151a', '#8a0f4c'], Z = narabi(nar), NARABI = Z.n, N = Z.nedan;
  e.innerHTML = `<svg viewBox="0 0 ${nar ? '320 340' : '800 337'}" preserveAspectRatio="xMidYMax meet" role="img"><path class="michi" d="${Z.michi}"/>${Array.from({ length:12 }, () => '<rect/>').join('')}<g class="nedan"><text x="${N[0]}" y="${N[1]}" text-anchor="${N[2]}">町の補助 24万円</text><text x="${N[3]}" y="${N[4]}" text-anchor="${N[5]}">みなさんから 12万円</text></g></svg>`;
  const R = [...e.querySelectorAll('rect')], mi = e.querySelector('.michi'), ne = e.querySelector('.nedan'), moji = [$('.kazu'), $('.mi')]; let now = NARABI[D.i].map((q) => [...q]), stop = null;
  const mix = (a, b, k) => { const h = (c) => [1, 3, 5].map((i) => parseInt(CO[c].slice(i, i + 2), 16)); const p = h(a), q = h(b); return `rgb(${p.map((v, i) => round(lerp(v, q[i], k))).join(' ')})`; };
  const set = (r, q, c) => { r.setAttribute('x', (-q[2] / 2).toFixed(2)); r.setAttribute('y', (-q[3] / 2).toFixed(2)); r.setAttribute('width', max(0, q[2]).toFixed(2)); r.setAttribute('height', max(0, q[3]).toFixed(2)); r.setAttribute('transform', `translate(${P(q[0], q[1])}) rotate(${q[4].toFixed(1)})`); r.setAttribute('fill', c); };
  const road = (i) => i === 0 || i === 1 || i === 5 ? 1 : 0;
  /* 形を変える動き：1本ずつ0.045秒ずれて、弧をえがいて次の場所へ。角度は近い方へ回す */
  function go(to){
    if (stop) stop(); const a = now.map((q) => [...q]), b = NARABI[to], r0 = +mi.style.opacity || 0, d0 = +ne.style.opacity || 0, all = .75 + 11 * .045;
    stop = S.tween(all, (k) => { const t = k * all; R.forEach((r, i) => { const u = MX.ease.inOutCubic(clamp((t - i * .045) / .75)), p = a[i], q = b[i]; let d = (q[4] - p[4]) % 180; if (d > 90) d -= 180; if (d < -90) d += 180;
      const n = [lerp(p[0], q[0], u), lerp(p[1], q[1], u) - sin(u * PI) * (nar ? 12 : 30), lerp(p[2], q[2], u), lerp(p[3], q[3], u), p[4] + d * u, u < .5 ? p[5] : q[5]]; now[i] = n; set(r, n, mix(p[5], q[5], u)); }); mi.style.opacity = lerp(r0, road(to), k); ne.style.opacity = lerp(d0, to === 4 ? 1 : 0, k); moji.forEach((m) => { m.style.opacity = clamp((t - .65) / .3); }); }   // 文字は、棒がどいてから出る
     , MX.ease.linear);
  }
  const chi = () => { const plan = JIKU.slice(0, D.i).reduce((x, y) => x + y, 0), d = D.sec - plan - JIKU[D.i]; return d; };
  function clock(){
    const i = D.i, l = JIKU[i] - D.use[i], z = 120 - D.sec, late = chi(); $('.n1').classList.toggle('koe', l < -.001); $('.n1').innerHTML = `<i>${l < -.001 ? 'こえて' : 'あと'}</i>${abs(Math.ceil(l - .001))}<i>秒</i>`; $('.n2').textContent = z < -.001 ? bun(abs(Math.ceil(z - .001))) + 'こえた' : 'あと' + bun(Math.ceil(z - .001));
    $$('.obi i').forEach((b, k) => { b.style.transform = `scaleX(${clamp(D.use[k] / JIKU[k]).toFixed(4)})`; b.parentNode.classList.toggle('koe', D.use[k] > JIKU[k] + .5); });
    const c = $('.chi'); c.classList.toggle('oso', late > .5); c.firstChild.textContent = !D.on && !D.sec ? '押すと、時計が動きます' : !D.on ? '時計は、止まっています' : late > .5 ? `${Math.ceil(late)}秒おくれ。次へ進む` : '時間どおり';
  }
  function paint(){
    const i = D.i, m = MAI[i]; $('.mai').dataset.i = i; $('.su').textContent = m[0]; $('.ta').textContent = m[1]; $('.mi output').textContent = m[2]; $('.ip output').textContent = m[3]; $('.kotoba output').textContent = m[4];
    $$('.obi button').forEach((b, k) => { b.removeAttribute('aria-current'); if (k === i) b.setAttribute('aria-current', 'step'); });
    if (!i && $('.mae') === document.activeElement) $('.tsugi').focus({ preventScroll:true }); $('.mae').disabled = !i; $('.tsugi').textContent = !D.on && !D.sec ? '話しはじめる' : i < 5 ? `${i + 2}枚目へ` : '話し終える'; $('.tome').textContent = D.on || !D.sec ? '時計を止める' : '時計を動かす'; $('.tome').disabled = !D.sec && !D.on;
    e.firstChild.setAttribute('aria-label', ['道にそって並ぶ、12本のバス停', '12か所のうち、3か所だけがベンチ', '12本が輪に並んだ、12分の時計', '12本の板で組んだ、ベンチ1台', '3万円の四角が12個。8個が町の補助、4個が寄付', '12か所が、ぜんぶベンチになった道'][i]);
    clock();
  }
  function to(i, say){ D.i = clamp(i, 0, 5); paint(); go(D.i); if (say) S.say(`${D.i + 1}枚目。${MAI[D.i][0]}${MAI[D.i][1]}、${MAI[D.i][2]}`); }
  let last = Date.now(); const run = () => { const t = Date.now(), d = (t - last) / 1000; last = t; if (!D.on) return; D.sec += d; D.use[D.i] += d; clock(); };
  const tm = setInterval(run, 200); S.offs.push(() => clearInterval(tm));
  function end(){
    run(); D.on = false; const s = round(D.sec), sa = 120 - s, k = $('.kekka'); k.innerHTML = `<h5>${bun(s)}で、話し終えました</h5><p>${sa > 0 ? `2分まで、あと${bun(sa)}でした。` : sa ? `2分を、${bun(-sa)}こえました。` : 'ちょうど2分でした。'}</p><ol>${JIKU.map((p, i) => `<li><b>${i + 1}</b><span class="yo" style="--w:${p / .3}"><i style="--w:${min(100, D.use[i] / .3)}"></i></span><span>${round(D.use[i])}秒<small>／${p}秒</small></span></li>`).join('')}</ol><button type="button" class="mou">もう一度、練習する</button>`;
    k.hidden = false; S.root.classList.add('owari'); { const y = S.root.getBoundingClientRect().top, c = parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0; if (y < c) scrollBy({ top:y - c, behavior:'auto' }); } k.querySelector('.mou').addEventListener('click', reset); k.focus({ preventScroll:true }); S.say(`${bun(s)}で、話し終えました`);
  }
  function reset(){ Object.assign(D, { i:0, sec:0, use:[0, 0, 0, 0, 0, 0], on:false }); $('.kekka').hidden = true; S.root.classList.remove('owari'); paint(); go(0); $('.tsugi').focus({ preventScroll:true }); }
  const mieru = () => { const b = S.root.getBoundingClientRect(), t = parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0; if (b.top < t - 2 || $('.kotoba').getBoundingClientRect().bottom > innerHeight || $('.tsugi').getBoundingClientRect().bottom > innerHeight) scrollBy({ top:b.top - t, behavior:S.still ? 'auto' : 'smooth' }); };   // 見せる1枚と手もとが、いっしょに見える所へ
  const next = () => { mieru(); if (!D.on && !D.sec){ last = Date.now(); D.on = true; paint(); S.say('時計が動きはじめました'); return; } run(); if (D.i < 5) to(D.i + 1, true); else if (S.has('done')) end(); };
  S.on('.tsugi', 'click', next); S.on('.mae', 'click', () => to(D.i - 1, true));
  S.on('.tome', 'click', () => { run(); D.on = !D.on; last = Date.now(); paint(); S.say(D.on ? '時計が動きました' : '時計を止めました'); });
  S.on('.obi button', 'click', (ev) => to(+ev.currentTarget.value, true));
  S.on(S.root, 'keydown', (ev) => { if (ev.key === 'ArrowRight' || ev.key === 'PageDown'){ ev.preventDefault(); next(); } if (ev.key === 'ArrowLeft' || ev.key === 'PageUp'){ ev.preventDefault(); if (D.i) to(D.i - 1, true); } });
  S.to = (i) => { $('.kekka').hidden = true; S.root.classList.remove('owari'); to(i); }; let mise = null; S.morph = (a, b) => { mise = [mise ? mise[0] : D.i, b]; S.to(a); if (stop) stop(); now = NARABI[a].map((q) => [...q]); to(b); };
  S.late = () => { S.to(2); D.on = true; last = Date.now(); D.use = [19, 25, 23, 0, 0, 0]; D.sec = 67; paint(); }; S.end = () => { D.use = [16, 21, 18, 20, 23, 16]; D.sec = 114; last = Date.now(); end(); };
  S.onStep(() => { if (mise && D.i === mise[1] && !D.on) to(mise[0]); mise = null; if (!S.has('done')){ $('.kekka').hidden = true; S.root.classList.remove('owari'); } });
  mi.style.opacity = road(D.i); ne.style.opacity = D.i === 4 ? 1 : 0; now.forEach((q, i) => set(R[i], q, CO[q[5]])); paint();
}
/* 頼み方：happyo */
const H1 = [
  ['6枚の中身', MAI.map((m, i) => `${i + 1}（${JIKU[i]}秒）　「${m[0]}${m[1]}」「${m[2]}」「${m[3]}」　話す言葉「${m[4]}」`)],
  ['時間', '全部で120秒（2分）。1枚の秒は、話す言葉の字数÷5（1分に約300字）。残りは「あと17秒」「あと1分45秒」、こえたら「こえて5秒」'],
  ['一言', '始める前「押すと、時計が動きます」、動く間「時間どおり」、止めた時「時計は、止まっています」'],
  ['ボタン', '大「話しはじめる」→「2枚目へ」→…→「話し終える」。小「前へ」「時計を止める」。右と左の矢印キーでも動く'],
  ['題', '「[[バス停に、ベンチを9台]]」を、1枚の右上に小さく'],
  ['スマホ', '1枚・時間の帯・大きいボタンと時計・一言・話す言葉・小さいボタン・題の縦1列'],
];
const H2 = [
  ['数', '1枚の幅の21%で、200pxまで、Archivo Black（スマホは1枚の高さの27%）。12分だけは半分の大きさで、図のまん中'],
  ['単位／短い文', '1枚の幅の4%で、40pxまで、太さ900（スマホ20〜24px）'],
  ['この1枚の残り', '数字62px、「あと」「秒」17px（スマホ38px・13px）'],
  ['話す言葉', '18px、太さ700（スマホ16px）'],
];
const H3 = [
  ['見せる1枚の地', '[[明るい灰 #dedcd8]]'], ['手もとの地', '#f7f6f3'], ['文字・線', '黒 #17151a'], ['ベンチ・板・進むボタン', '[[赤紫 #8a0f4c]]'], ['帯の、過ぎた時間', '#d9a9bf'],
];
const H4 = [
  ['12本の棒', ['1　坂道の線の上に、同じ間で立つ黒い柱', '2　3・7・10本目だけが、横に寝て、赤紫のベンチになる', '3　30度おきの輪になり、12分の時計の目盛り（赤紫）', '4　背もたれ3本・座る所3本が赤紫、柱とあし6本が黒の、ベンチ1台', '5　3万円の四角が12枚。8枚が赤紫で「町の補助 24万円」、4枚が黒で「みなさんから 12万円」', '6　12か所が、全部ベンチになった、1と同じ道']],
  ['1枚の形', 'パソコンは横800：縦337、スマホは320：262〜384。下の手もとまで、いっしょに窓に収まる大きさにし、左右のあまりは同じ灰で塗る'],
];
const H5 = [
  ['棒', '1本0.75秒、0.045秒ずつ遅れて出る。山なりに30（スマホ12）だけ持ち上がる'],
  ['角度', '近い方へ回す。色は、動きながら混ざる'],
  ['文字', '0.65秒待ち、棒がどいてから、0.3秒で出る'],
];
const H6 = [
  ['おくれ', '「▲ 11秒おくれ。次へ進む」のように、本当のおくれを数える。黒い地に白い字'],
  ['時間をこえた枚', '帯のその区切りに、ななめのしま'],
  ['話し終えた時', '「1分54秒で、話し終えました」「2分まで、あと6秒でした。」（こえたら「2分を、8秒こえました。」）。6枚の、予定（黒い枠と、右はしの縦線）と本当の時間（赤紫の棒）。ボタン「もう一度、練習する」'],
];
const HN = '[[12]]本の同じ棒だけで、発表の全部の図を作ります。棒が並びかわって、[[バス停・時計・ベンチ・お金]]になり、[[町に、ベンチがほしい]]という1つの話が最後までつながる画面です。';
IT.happyo = XS.item({
  cls:'mx-x-read-happyo', name:'2分の発表：同じ12本の棒が、バス停・時計・ベンチ・お金の図に並びかわる', en:'Two-Minute Pitch',
  head:['町への提案の発表', '6枚を見せながら、2分ちょうどで話す練習をする'],
  kata:['[[話の大事な数]]と同じ数の、同じ形の[[棒]]だけで、全部の図を作る。', '上は[[聞く人に見せる1枚]]。[[数]]を1つと、短い文を1つだけ。下は[[話す人の手もと]]。', '次へ進むと、同じ[[棒]]が並びかわって、次の図になる。消さず、増やさない。', '[[時間]]は、1枚ごとの長さに比例した帯で見せ、終わりに、予定と本当の差を出す。'],
  tags:['発表', 'スライド', '時計', '図'],
  desc:'町の人の前で、2分だけ話すための画面です。上に見せる1枚、下に話す言葉と残り時間があります。次へ進むと、バス停の柱12本が、待つ時間の時計になり、ベンチの板になり、必要なお金になります。1枚ごとに決めた秒を過ぎると、おくれを知らせます。話し終えると、どこで長く話したかが分かります。',
  html:happyoHTML, build:happyo,
  steps:[
    { id:'frame', now:'上に見せる1枚、下に話す人の手もと。間の帯が、時間の長さ。', facts:H1,
      ask:HN + '上は、聞く人に見せる1枚で、数を1つと、短い文を1つだけ置きます。下は、話す人の手もとで、話す言葉・時計・進むボタンです。その境目の帯を6つに区切り、幅を1枚ごとの秒数に合わせます。進むボタンと、変わる1枚は、同時に見えるようにしてください。まず骨組みだけを、灰色の線と14pxの文字で作ってください。図は箱、時計はもう動かします。',
      mine:'12本の棒＝自分の話で、いちばん大事な数。表の「6枚の中身」は、数・短い文・1本の意味・話す言葉の順に書きかえる（部活なら「8人／今年の新入部員。／1本＝1人」）。100のような大きい数や割合は、1本＝10人のように、12本前後に直す。',
      uses:[['documents/slides', '1枚1メッセージ', '1枚に置くのは、数と、短い文を1つずつ。くわしい話は、下の話す言葉へ移しました。', '.mai'],
        ['ui-components/nav', 'ステッパー（進捗ステップ）', '区切りの幅を、17秒なら17、22秒なら22の割合に。長く話す所が、見て分かります。', '.obi']] },
    { id:'type', now:'数を、200pxのとても太い字に。', facts:H2,
      ask:'[[会場のいちばん後ろ]]からでも、数だけは読めるようにします。見せる1枚の数を、とびぬけて大きく、太くしてください。数字は Archivo Black、日本語は Noto Sans JP の太さ900です。単位は、数の右下に小さく付けます。手もとでは、この1枚の残り時間がいちばん大きく、次に話す言葉です。残りは「あと1分45秒」のように、声に出して読める形で書き、数字の幅をそろえます。',
      mine:'数＝その1枚で、1つだけ覚えて帰ってほしい物。',
      uses:[['color-typography/enfont', 'Archivo Black', '「12」や「36」が、棒と同じくらい太い、黒い形に見えます。', '.kazu']] },
    { id:'color', now:'明るい灰の地に、黒。赤紫は、座れる所。', facts:H3,
      ask:'[[明るい部屋]]で映しても見える色にします。見せる1枚は、明るい灰の地に黒い字。手もとは、もっと白い地にして、境目に黒い線を引きます。強い色は[[赤紫]]1つだけです。発表の間ずっと、赤紫は「[[ベンチのある所と、かなう方]]」を表し、黒は「[[まだ無い所]]」を表します。進むボタンも赤紫にします。',
      mine:'赤紫＝この話で、増やしたい物の色。話の途中で、意味を変えない。',
      uses:[['color-typography/theory', '60:30:10の法則', '灰と白の地が大半、黒が文字と線、赤紫は残り。強い色が1つなので、数より先に意味が見えます。', '.mai']] },
    { id:'art', now:'箱が、12本の棒の図に。6枚とも、同じ12本。', facts:H4,
      ask:'[[12本の棒]]を見れば、話の中身が分かる図にします。絵やアイコンは足さず、同じ12本の四角の、場所・長さ・太さ・角度だけを変えて、6枚の図を作ってください。1本がいまは何を表すかを、短い文の下に「1本＝1か所」のように書きます。1枚目と6枚目は、同じ道です。[[座れなかった町が、全部座れる町に変わった]]ことが、くらべて分かるようにします。',
      mine:'1本＝1か所・1分・1枚・3万円。同じ1本に、別の意味を持たせる。表の「12本の棒」は、1枚ごとの並び方を、言葉で書く。',
      uses:[['dataviz/rules', '色だけに頼らない', 'ベンチのある所は、色だけでなく、棒を横に寝かせました。白黒でも見分けられます。', '.e']] },
    { id:'move', now:'棒が1本ずつ飛んで、次の図になる。', facts:H5, at:'.e', show:(S) => S.morph(1, 2),
      ask:'[[同じ棒が、次の図になった]]ことが、目で追える動きにします。次へ進むと、12本は消えずに、1本ずつ少し遅れて、山なりに次の場所へ飛び、着くまでに長さ・太さ・角度・色が変わります。前へもどる時も、同じように動きます。文字は動かさず、棒がどいてから出してください。帯には、過ぎた時間を左から塗ります。',
      mine:'棒が飛ぶ＝前の話の物が、次の話の物に変わること。増えたり消えたりするなら、話のつながりを見直す。',
      tries:[['もう一度動かす', (S) => S.morph(1, 2)], ['時計から、ベンチへ', (S) => S.morph(2, 3)], ['ベンチから、お金へ', (S) => S.morph(3, 4)], ['お金から、町へ', (S) => S.morph(4, 5)]],
      uses:[['motion-design/layout', '36個のボタンに質問すると、並びかわって答えになる', '同じ数の物を、消さずに並べかえて次の意味にする考え方を、発表に使いました。', '.e'],
        ['motion-math/ui', '角度は近い方へ回す', '立った棒が寝る時に、遠回りして回りません。', '.e']] },
    { id:'done', now:'おくれの知らせと、話し終えた記録を足した。', facts:H6, open:(S) => S.late(),
      ask:'話しながら横目で見て、[[おくれ]]に気づける画面にします。予定より遅れたら、時計のそばの一言を黒い札に変え、何秒おくれかを書きます。音は出さず、点滅もさせません。[[話し終える]]を押したら、画面全体を記録に替え、6枚それぞれの、予定の長さと本当の長さを重ねて見せます。次の練習で、どこを短くすればよいかが分かるようにしてください。',
      mine:'おくれ＝本番で、取り返しがつくうちに知りたいこと。',
      changes:[['おくれの札', '.chi', '何秒おくれたか', (S) => S.late()], ['こえた枚', '.obi .koe', '帯の、ななめのしま', (S) => S.late()], ['話し終えた記録', '.kekka', '予定の枠と、本当の棒', (S) => S.end()]],
      tries:[['おくれた時を見る', (S) => S.late(), '.obi'], ['話し終えた時を見る', (S) => S.end(), '.kekka']],
      uses:[['accessibility/keyboard', '矢印キー', '発表用のリモコンには、矢印や Page Down のキーを送る物があります。その時は、手もとを見ずに進められます。', '.so'],
        ['dataviz/choose', '横棒グラフ', '予定を枠、本当を塗りにして重ねました。はみ出した所が、長く話した所です。', '.kekka']] },
  ],
  fixes:[
    ['白いスライドに、見出しと箇条書きが3つずつ並んだ。', '箇条書きを使わないでください。1枚に置くのは、大きな数を1つ、短い文を1つ、[[12本の棒]]の図だけです。ほかの説明は全部、下の「話す言葉」へ移してください。'],
    ['次へ進むと、図が消えて、新しい図がふわっと出てくる。', '図を消さないでください。[[12本の棒]]は、最初に1回だけ作り、全部の枚で同じ物を使います。1枚ごとに、12本ぶんの場所・長さ・太さ・角度を表で持ち、いまの値から次の値へ動かしてください。'],
  ],
  recipe:[['棒の動き', '1本0.75秒、0.045秒ずつ遅らせる。山なりに30だけ上げる'], ['文字', '0.65秒待って、0.3秒で出す'], ['帯の幅', '17・20・19・21・22・21秒の比'], ['話す長さ', '1分に約300字。20秒なら100字'], ['おくれ', '過ぎた時間 −（いまの枚までの予定の合計）'], ['色', '灰 #dedcd8、黒 #17151a、赤紫 #8a0f4c']],
  reduce:'棒は飛ばずに、次の図へすぐ替わります。文字・時計・おくれの知らせは、同じように出ます。',
  prompt:`${HN}HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：上に、聞く人に見せる1枚。下に、話す人の手もと（話す言葉・時計・ボタン）。間の帯は、1枚ごとの秒数に合わせた幅で6つに区切る。
・図：同じ12本の四角の、場所・長さ・太さ・角度だけを変えて、6枚の図を全部作る。絵とアイコンは足さない。
・色の意味：赤紫は、ベンチのある所と、かなう方。黒は、まだ無い所。最後まで変えない。
・動き：次へ進むと、12本が1本ずつ遅れて、山なりに飛び、次の図になる。文字は、棒がどいてから出す。
・終わり方：遅れたら、時計のそばの一言を黒い札に変える。話し終えたら、予定と本当の長さを重ねた記録に替える。
・入れない物：箇条書き、写真、暗い背景、グラデーション。
【中身】
${XS.list(H1)}
【文字】数字は Archivo Black、日本語は Noto Sans JP
${XS.list(H2)}
【色】
${XS.list(H3)}
【図】SVG で描く。棒の丸い角は付けない
${XS.list(H4)}
【動き】
${XS.list(H5)}
【状態】
${XS.list(H6)}`,
  code:`<!-- このまま .html として保存すると動く。同じ12本の棒が、柱・時計・お金の四角に並びかわる -->
<svg id="zu" viewBox="0 0 400 220" width="640" style="background:#dedcd8"></svg><br><button id="tsugi">次の図へ</button>
<script>
const A = (f) => Array.from({ length:12 }, (_, i) => f(i));
// 1本 = [まん中のx, y, 長さ, 太さ, 角度]。図は、この表だけで決まる
const zu3 = [
  A((i) => [35 + i * 30, 130, 80, 12, 90]),
  A((i) => { const a = i * 30 - 75, r = a * Math.PI / 180; return [200 + Math.cos(r) * 70, 110 + Math.sin(r) * 70, 44, 16, a]; }),
  A((i) => [35 + i * 30, 110, 26, 26, 0]),
];
const bou = A(() => zu.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'rect')));
let ima = zu3[0].map((q) => [...q]), moto = ima, ban = 0, hajime = -9999;
const yaku = (t) => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
tsugi.onclick = () => { moto = ima.map((q) => [...q]); ban = (ban + 1) % 3; hajime = performance.now(); };
requestAnimationFrame(function frame(now){
  bou.forEach((b, i) => {
    const t = Math.min(1, Math.max(0, ((now - hajime) / 1000 - i * .045) / .75)), u = yaku(t), p = moto[i], q = zu3[ban][i];
    let kaku = (q[4] - p[4]) % 180; if (kaku > 90) kaku -= 180; if (kaku < -90) kaku += 180;   // 棒は180度で同じ形。近い方へ回す
    const n = ima[i] = p.map((v, j) => j === 4 ? v + kaku * u : v + (q[j] - v) * u), y = n[1] - Math.sin(u * Math.PI) * 30;
    b.setAttribute('x', -n[2] / 2); b.setAttribute('y', -n[3] / 2); b.setAttribute('width', n[2]); b.setAttribute('height', n[3]);
    b.setAttribute('transform', 'translate(' + n[0] + ' ' + y + ') rotate(' + n[4] + ')'); b.setAttribute('fill', ban ? '#8a0f4c' : '#17151a');
  });
  requestAnimationFrame(frame);
});
</script>`,
});

/* ---------- 潮だまり ---------- ページ全体が、磯の縦の断面。上が高い所。時刻を進めると水面が下がり、水から出た生き物を見つけられる */
const SHIO = { MAN:358, NAGASA:372, HI:150, LO:20 };   // 満潮は5:58（358分）、干潮まで6時間12分（372分）。水位は150cmから20cmまで
const suii = (m) => { const a = (SHIO.HI + SHIO.LO) / 2, b = (SHIO.HI - SHIO.LO) / 2; return a + b * cos(PI * (m - SHIO.MAN) / SHIO.NAGASA); };   // 分 → 水位cm
const deru = (cm) => cm >= SHIO.HI ? 0 : SHIO.MAN + SHIO.NAGASA / PI * Math.acos((cm - 85) / 65);   // その高さが水から出る分
const jikoku = (m) => floor(m / 60) + ':' + String(floor(m % 60)).padStart(2, '0'), HAJIME = 490, OWARI = 730;   // 8:10〜12:10
const IKI = [   // 名前, いる高さcm, 文
  ['アラレタマキビ', 152, '米つぶほどの巻貝。満潮でも水の来ない、かわいた岩に付いている。'],
  ['クロフジツボ', 104, '火山の形の殻。水の中では羽のような脚で食べ物をつかまえ、水が引くと、ふたを閉じる。'],
  ['ヒザラガイ', 80, '背中に8枚の殻がならぶ。岩のくぼみに付き、岩の表面の藻を食べる。'],
  ['ヨロイイソギンチャク', 56, '体のまわりに、小石や貝がらを付けている。縮むと、岩にまぎれて見つけにくい。'],
  ['ムラサキウニ', 30, '潮だまりの、岩のすき間や石の下にいる。とげは、かたくて太く、先がとがっている。'],
];
const shioHTML = `
  <div class="iso">
    <div class="e" data-pic="磯の断面"></div>
    <header data-box><h3>潮が引く、4時間の磯</h3><p>大潮の日の、海辺の断面です。時刻を進めて、水から出た5匹を見つけます。</p><p class="chui">とらずに、見るだけ。足元と波に気をつける。</p></header>
    ${IKI.map(([n, cm, t], i) => `<article data-box class="iki i${i}"><div class="bun"><h5>${n}</h5><p>${t.replace(/とげは、|とがっている|見つけにくい/g, '<span class="nb">$&</span>')}</p></div><output class="mizu" aria-hidden="true"></output><div class="sita"><button type="button" value="${i}" aria-pressed="false">見つけた</button><output class="itsu"></output><p class="err" hidden></p></div></article>`).join('')}
    <p class="ima"><output class="j"></output></p>
  </div>
  <div class="sou" data-box>
    <label for="ID-j">時刻</label><output class="j2"></output><input id="ID-j" type="range" min="${HAJIME}" max="${OWARI}" step="10"><button type="button" class="ato">30分すすめる</button><p class="j3"></p><p class="kazu"><output></output></p>
  </div>
  <section class="owari" hidden tabindex="-1"></section>`;

// 点をなめらかにつなぐ（角は少しだけ残す）
const marui = (a) => a.map((p, i) => { if (!i) return 'M' + P(...p); const o = a[i - 1], b = a[i - 2] || o, n = a[i + 1] || p, z = .13; return `C${P(o[0] + (p[0] - b[0]) * z, o[1] + (p[1] - b[1]) * z)} ${P(p[0] - (n[0] - o[0]) * z, p[1] - (n[1] - o[1]) * z)} ${P(...p)}`; }).join('');

function shio(S){
  font('Zen+Old+Mincho:wght@400;700');
  ids(S, 'shio'); const { $, $$, w, nar, data } = S, D = Object.assign(data, { m:data.m || HAJIME, got:data.got || [], hand:data.hand || false });
  const TOP = nar ? 196 : 190, px = nar ? (w < 280 ? 10.6 : 8.6) : 7.6, Y = (cm) => TOP + (166 - cm) * px, H = Y(-4), X = (f) => f * w, iso = $('.iso'); iso.style.height = H + 'px';
  const k = nar ? .62 : 1, SHELF = nar ? [.64, .645, .635, .63, .56] : [.55, .50, .47, .45, .42];
  /* 岩の輪かく：高い所から、棚を5つ下りる。5つめは水のたまるくぼみ */
  const L = nar ? [[1.02, 163], [.9, 160], [.87, 153], [.62, 152], [.605, 147], [.68, 139], [.80, 128], [.86, 118], [.86, 105], [.62, 104], [.605, 99], [.68, 95], [.84, 90], [.85, 81], [.62, 80], [.61, 76], [.74, 72], [.85, 66], [.84, 57], [.61, 56], [.595, 51], [.66, 46], [.70, 40], [.58, 34], [.55, 31]]
    : [[1.02, 164], [.86, 161], [.79, 158], [.76, 152.6], [.55, 152], [.535, 146], [.60, 138], [.68, 129], [.70, 114], [.68, 105], [.50, 104], [.485, 98], [.55, 93], [.665, 88], [.66, 81], [.47, 80], [.455, 74], [.52, 69], [.64, 64], [.645, 57], [.45, 56], [.435, 50], [.50, 45], [.56, 40], [.45, 35], [.42, 31]];
  const SOKO = nar ? [[.52, 14], [.40, 10], [.2, 8], [-.02, 7]] : [[.40, 14], [.30, 10], [.15, 7.5], [-.02, 7]];
  const pt = (a) => a.map(([f, c]) => [X(f), Y(c)]), r = rng(11), iwa = marui(pt([...L, ...SOKO])), body = `${iwa}L${P(-20, H + 20)}L${P(w + 20, H + 20)}Z`;
  const [p0, p1] = nar ? [.585, .97] : [.46, .84], hole = `M${P(X(p0) - 4, Y(30))}C${P(X(p0 + .02), Y(14))} ${P(X(p0 + .06), Y(11))} ${P(X((p0 + p1) / 2), Y(11))}S${P(X(p1 - .03), Y(14))} ${P(X(p1), Y(30))}Z`;
  let ten = ''; for (let i = 0; i < (nar ? 90 : 260); i++){ const x = r() * w, y = Y(162) + r() * (H - Y(162)), q = 1 + r() * 3; ten += `M${P(x, y)}q${P(q * 2, -q)} ${P(q * 4, 0)}`; }
  let suji = ''; for (let i = 0; i < 9; i++){ const y = Y(150 - i * 17); suji += `M${P(X(.6), y + 20)}C${P(X(.75), y - 14)} ${P(X(.88), y + 34)} ${P(w + 10, y - 6)}`; }
  let ware = ''; for (let i = 0; i < (nar ? 8 : 20); i++){ let x = X(nar ? .86 : .7) + r() * w * (nar ? .14 : .28), y = Y(150 - i * (nar ? 18 : 7.4)); ware += 'M' + P(x, y); for (let j = 0; j < 4; j++){ x += (r() - .42) * 34 * (nar ? .6 : 1); y += 5 + r() * 15; ware += 'L' + P(x, y); } }
  const me = (nar ? [150, 120, 90, 60, 30, 0] : Array.from({ length:17 }, (_, i) => 160 - i * 10)).map((c) => `<path d="M0 ${Y(c).toFixed(1)}h${c % 50 ? 9 : 18}"/>${c % (nar ? 30 : 50) ? '' : `<text x="${nar ? 5 : 22}" y="${(Y(c) + (nar ? -4 : 5)).toFixed(1)}">${c}${nar ? '' : 'cm'}</text>`}`).join('');
  const g = (i, s) => `<g class="ik" transform="translate(${P(X(SHELF[i]), Y(IKI[i][1]))}) scale(${k})">${s}</g>`;
  $('.e').innerHTML = `<svg viewBox="0 0 ${w} ${H.toFixed(0)}" role="img" aria-label="磯の断面。上から、巻貝、フジツボ、ヒザラガイ、イソギンチャク、潮だまりのウニ"><defs><clipPath id="iw-${uid}"><path d="${body}"/></clipPath><linearGradient id="fu-${uid}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${Y(100)}" y2="${Y(10)}"><stop stop-color="#74b3ae" stop-opacity="0"/><stop offset="1" stop-color="#74b3ae"/></linearGradient></defs><path class="mi" d=""/><path class="fukai" fill="url(#fu-${uid})" d=""/>
    <path class="iwa" d="${body}"/><g clip-path="url(#iw-${uid})"><path class="nure" d="M0 ${Y(114)}H${w}V${H}H0Z"/><path class="suji" d="${suji}"/><path class="ten" d="${ten}"/><path class="ware" d="${ware}"/></g><path class="fuchi" d="${iwa}"/><path class="ana" d="${hole}"/><g class="nakami"></g><path class="men" d=""/><path class="men" d=""/><g class="me">${me}</g></svg>`;
  const svg = $('.e').firstChild, q = (s) => svg.querySelector(s), nk = q('.nakami');

  /* 生き物。s は 0 水の中 → 1 水の外 */
  const kai = (x, y, z, a) => `<g transform="translate(${P(x, y)}) rotate(${a}) scale(${z})"><path class="k1" d="M-15 0C-19 -12 -9 -23 3 -22C10 -30 16 -31 19 -33C19 -24 20 -10 13 0C6 5 -9 5 -15 0Z"/><path class="ks" d="M-15 -9C-6 -3 6 -7 13 -17M-9 -18C-2 -13 7 -17 13 -26M4 -22C8 -20 13 -23 16 -29"/><path class="kt" d="${[[-9, -5], [-1, -3], [7, -6], [-6, -13], [2, -12], [9, -17], [6, -23]].map(([a2, b]) => `M${a2} ${b}h.1`).join('')}"/></g>`;
  const tamaki = () => [[24, -1, .9, -8], [60, 0, 1.15, 6], [97, -1, .8, -14], [128, 0, 1, 10], [160, 0, .72, -4]].map((a) => kai(...a)).join('');
  function fuji(s, t){
    return [[34, 1], [100, 1.35], [162, .85]].map(([x, z], i) => { const u = MX.ease.inOutCubic(clamp(s * 1.5 - i * .25)), o = 1 - u; let a = '';
      for (let j = 0; j < 9; j++){ const b = (-50 + j * 14 + sin(t * 2.4 + j * .25 + i) * 9) * PI / 180, l = (50 - abs(j - 3) * 3) * o, ex = sin(b) * l + 7 * o, ey = -cos(b) * l; a += `M0 -44Q${P(ex * .2 - 6 * o, -44 + ey * .7)} ${P(ex, -44 + ey)}`; if (o > 9) for (let n = 2; n < 6; n++){ const c = n / 6; a += `M${P(ex * c * .85, -44 + ey * c)}l${P(4 * cos(b) * o, 4 * sin(b) * o)}M${P(ex * c * .85, -44 + ey * c)}l${P(-4 * cos(b) * o, -4 * sin(b) * o)}`; } }
      return `<g transform="translate(${x} 0) scale(${z})"><path class="f0" d="M-15 -45H15L12 -36H-12Z"/>${o > .02 ? `<path class="fa" d="${a}"/>` : ''}<path class="f2" d="M-14 -44L${P(lerp(-15, 0, u), lerp(-58, -47, u))}L${P(lerp(-9, 0, u), -38)}H-12ZM14 -44L${P(lerp(15, 0, u), lerp(-58, -47, u))}L${P(lerp(9, 0, u), -38)}H12Z"/><path class="f1" d="M-34 2C-28 -14 -20 -32 -15 -44C-8 -38 8 -38 15 -44C20 -32 28 -14 34 2C16 7 -16 7 -34 2Z"/><path class="fs" d="M-24 2Q-16 -20 -11 -38M-12 4Q-7 -18 -4 -38M1 4V-38M13 4Q9 -18 6 -39M25 2Q17 -20 12 -39"/></g>`; }).join('');
  }
  function hiza(){
    let a = '', h = ''; for (let i = 7; i >= 0; i--){ const u = (i + .5) / 8, x = 14 + u * 126, y = -sin(u * PI) * 36 - 12, b = (u - .5) * 62; a += `<path class="h2" transform="translate(${P(x, y)}) rotate(${b.toFixed(1)})" d="M-12 13C-14 -4 -8 -13 0 -14C9 -13 14 -4 13 13Z"/>`; }
    for (let i = 0; i < 40; i++){ const u = i / 39, x = 2 + u * 150; h += `M${P(x, -2 - sin(u * PI) * 14)}l${P((u - .5) * 8, 8)}`; }
    return `<path class="h1" d="M-2 3C4 -26 40 -52 77 -52S150 -26 156 3Z"/>${a}<path class="hh" d="${h}"/>`;
  }
  function iso2(s, t){
    return [[44, 1, 0], [128, .82, 1]].map(([x, z, i]) => { const u = MX.ease.inOutCubic(clamp(s * 1.2 - i * .2)), o = 1 - u, hh = lerp(58, 34, u), ww = lerp(25, 34, u); let a = '', b = '';
      for (let j = 0; j < 15; j++){ const v = (-84 + j * 12) * PI / 180, l = (46 + (j % 2) * 9) * o, sw = sin(t * 1.3 + j * .7 + i * 2) * 5 * o, bx = sin(v) * 21 * o, tx = bx + sin(v) * l + sw, ty = -hh - cos(v) * l * .8 - 2; const d = `M${P(bx, -hh + 3)}Q${P(bx + sin(v) * l * .35, -hh - l * .5)} ${P(tx, ty)}`; if (j % 2) a += d; else b += d; }
      const kk = [[-.62, .2], [-.2, .32], [.3, .18], [.66, .36], [-.45, .55], [.05, .6], [.5, .66], [-.1, .84], [-.7, .78]].map(([c, d], n) => `<path class="${n % 3 ? 'kx' : 'ky'}" d="M${P(c * ww, -hh * d)}l5 -3l5 4l-4 5l-6 -1Z"/>`).join('');
      return `<g transform="translate(${x} 0) scale(${z})">${o > .02 ? `<path class="s2" d="${a}"/><path class="s3" d="${b}"/>` : ''}<path class="s1" d="M${P(-ww - 7, 3)}C${P(-ww - 2, -8)} ${P(-ww, -hh * .6)} ${P(-ww * .82, -hh * .86)}C${P(-ww * .5, -hh * 1.12)} ${P(ww * .5, -hh * 1.12)} ${P(ww * .82, -hh * .86)}C${P(ww, -hh * .6)} ${P(ww + 2, -8)} ${P(ww + 7, 3)}Z"/>${kk}<path class="s4" d="M${P(-6 * u, -hh * .98)}Q0 ${(-hh * .9).toFixed(1)} ${P(6 * u, -hh * .98)}" opacity="${u.toFixed(2)}"/></g>`; }).join('');
  }
  function uni(t){ let a = '', b = ''; const R = rng(5); for (let i = 0; i < 64; i++){ const v = (-100 + i / 63 * 200 + R() * 4) * PI / 180 + sin(t * .9 + i * .8) * .03, l = 46 + R() * 34; const d = `M${P(sin(v) * 26, -cos(v) * 20)}L${P(sin(v) * l * 1.12, -cos(v) * l)}`; if (i % 3) a += d; else b += d; } return `<g transform="translate(${nar ? 118 : 150} ${((30 - 13.5) * px / k).toFixed(0)}) scale(${nar ? 1.05 : 1.12})"><path class="u2" d="${b}"/><path class="u1" d="M-34 2C-34 -16 -20 -27 0 -27S34 -16 34 2S20 18 0 18S-34 16 -34 2Z"/><path class="u3" d="${a}"/></g>`; }

  const ST = [1, 0, 0, 0, 0], G = []; nk.innerHTML = [0, 1, 2, 3, 4].map((i) => g(i, '')).join(''); [...nk.children].forEach((e) => G.push(e)); let T = 0;
  G[0].innerHTML = tamaki(); G[2].innerHTML = hiza();
  const kaku = () => { G[1].innerHTML = fuji(ST[1], T); G[3].innerHTML = iso2(ST[3], T); G[4].innerHTML = uni(T); };
  const EX = []; $$('.iki').forEach((a, i) => { const y = Y(IKI[i][1]) - (nar ? [92, 122, 118, 122, 108][i] : [104, 112, 98, 98, 92][i]); a.style.top = y + 'px'; a.querySelector('.mizu').innerHTML = a.querySelector('.bun').innerHTML.replace(/h5/g, 'b'); EX.push({ a, y, x0:a.offsetLeft - 8, x1:a.offsetLeft + a.offsetWidth + 6, b:a.querySelector('.bun'), m:a.querySelector('.mizu'), out:null, stop:null }); });

  /* 水面。lv は水位cm、yure は水面のゆれ（px） */
  let lv = suii(D.m), yure = 0;
  function mizu(){
    const y = Y(lv), n = 24, at = (x) => P(x, y + (S.has('move') && !S.still ? sin(x * .016 + T * 1.7) * 2.2 + sin(x * .031 - T * 1.1) * 1.2 : 0) + (x / w - .3) * yure), wave = Array.from({ length:n + 1 }, (_, i) => at(i / n * w));
    // 水面の線は、文とボタンの所だけ消す（打ち消し線に見えるので）
    const x2 = edge(y), sen = (a, b) => b <= a ? '' : 'M' + Array.from({ length:13 }, (_, i) => at(lerp(a, b, i / 12))).join('L'), e = EX.find((e) => y > e.y - 12 && y < e.y + e.a.offsetHeight + 12), [m1, m2] = svg.querySelectorAll('.men');
    m1.setAttribute('d', e ? sen(0, e.x0) + sen(e.x1, x2) : sen(0, x2)); m2.setAttribute('d', e ? sen(e.x0, e.x1) : ''); if (e) m2.style.opacity = clamp(max(e.y - 2 - y, y - e.y - e.a.offsetHeight - 2) / 10);
    q('.mi').setAttribute('d', `M${wave.join('L')}V${H}H0Z`); q('.fukai').setAttribute('d', `M0 ${max(y, Y(100))}H${w}V${H}H0Z`);
  }
  const { ceil } = Math; function edge(y){ return kishi(y); }
  const kishi = (y) => { let x = w; const a = pt(L); for (let i = 1; i < a.length; i++) if (a[i][1] >= y){ const [x0, y0] = a[i - 1], [x1, y1] = a[i]; x = lerp(x0, x1, clamp((y - y0) / (y1 - y0 || 1))); break; } return y > a[a.length - 1][1] ? X(SHELF[4]) : x; };
  function kiru(){ const y = Y(lv); EX.forEach((e) => { const h = e.b.offsetHeight, c = clamp(y - e.y, -4, h + 4); e.b.style.clipPath = `inset(-4px -20px ${(h - c).toFixed(1)}px -20px)`; e.m.style.clipPath = `inset(${c.toFixed(1)}px -20px -4px -20px)`; }); if (!S.has('art')) EX.forEach((e) => { e.b.style.clipPath = 'none'; }); const im = $('.ima'); im.style.top = clamp(y, Y(160), Y(6)) + 'px'; }
  const deta = (i) => suii(D.m) < IKI[i][1] + .01;
  function hyoji(quiet){
    $('.j2').textContent = jikoku(D.m); $('.j').innerHTML = `${round(suii(D.m))}<small>cm</small>`; $('.j3').textContent = `水位${round(suii(D.m))}cm`; sl.value = D.m; sl.setAttribute('aria-valuetext', `${jikoku(D.m)}、水位${round(suii(D.m))}cm`); if (D.m >= OWARI && $('.ato') === document.activeElement) sl.focus({ preventScroll:true }); $('.ato').disabled = D.m >= OWARI; $('.kazu output').textContent = `${D.got.length}／5匹`;
    EX.forEach((e, i) => { const o = deta(i), g = D.got.includes(i), bt = e.a.querySelector('button'); e.a.classList.toggle('soto', o); bt.setAttribute('aria-pressed', String(g)); bt.classList.toggle('mada', !o); e.a.querySelector('.itsu').textContent = i ? `${jikoku(deru(IKI[i][1]))}ごろ、水から出る` : 'いつも、水の外';
      if (o) e.a.querySelector('.err').hidden = true;
      if (e.out !== o && i){ e.out = o; if (e.stop) e.stop(); const a = ST[i], b = o ? 1 : 0; if (quiet) { ST[i] = b; } else e.stop = S.tween(.9, (z) => { ST[i] = lerp(a, b, z); if (!S.has('move') || S.still) kaku(); }, MX.ease.linear); } });
  }
  const sl = $('input'), sp = S.spring({ x:lv, hz:.55, z:1 }, (v) => { lv = v; mizu(); kiru(); }), yu = S.spring({ x:0, hz:.9, z:.16 }, (v) => { yure = v; });
  function susumu(m, say){ const a = D.m; D.m = clamp(round(m), HAJIME, OWARI); if (a === D.m) return; hyoji(); sp.to(suii(D.m)); if (S.has('move') && !S.still) (yu.set(lerp(6, 20, clamp((D.m - a) / 60))), yu.to(0)); if (say) S.say(`${jikoku(D.m)}、水位${round(suii(D.m))}cm`); if (D.hand) ou(); }
  // 水面が窓の外にある時は、水面が見える所まで画面を送る
  function ou(){ const y = iso.getBoundingClientRect().top + Y(suii(D.m)), a = (parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0) + 150, b = innerHeight - $('.sou').offsetHeight - (nar ? 40 : 96); if (y < a || y > b) scrollBy({ top:y - (a + b) / 2, behavior:S.still ? 'auto' : 'smooth' }); }
  S.on('.ato', 'click', () => { D.hand = true; susumu(D.m + 30, true); }); S.on(sl, 'input', () => { D.hand = true; susumu(+sl.value); });
  // 読み進むと、時刻も進む。もどっても、時刻はもどらない。目盛りやボタンを使った後は、そちらにまかせる
  const yomu = () => { if (D.hand || !S.has('move') || S.still) return; const b = iso.getBoundingClientRect(), z = clamp((innerHeight * .42 - b.top - Y(114)) / (Y(20) - Y(114))), m = HAJIME + round(z * 24) * 10; if (m > D.m) susumu(m); }; addEventListener('scroll', yomu, { passive:true }); S.offs.push(() => removeEventListener('scroll', yomu));
  S.on('.sita button', 'click', (ev) => { const i = +ev.currentTarget.value, er = EX[i].a.querySelector('.err');
    if (S.has('done') && !deta(i)){ er.innerHTML = `<span>まだ水の中です。</span><span>${jikoku(ceil(deru(IKI[i][1]) / 10) * 10)}まで</span><span>進めてください。</span>`; er.hidden = false; S.say(er.textContent); return; }
    D.got = D.got.includes(i) ? D.got.filter((x) => x !== i) : [...D.got, i]; hyoji(); S.say(`${IKI[i][0]}、${D.got.length}匹目`); fin(); });
  function fin(){ const o = $('.owari'), ok = S.has('done') && D.got.length === 5; if (ok && o.hidden){ o.innerHTML = `<h5>5匹、そろいました</h5><p>12:10が干潮。ここから水は上がりはじめ、3時間後には82cmになります。クロフジツボより下は、また水の中です。帰りじたくは、早めに。</p><button type="button" class="mou">満ちた時から、もう一度</button>`; o.hidden = false; o.querySelector('.mou').addEventListener('click', () => { S.at(HAJIME, []); $('.ato').focus({ preventScroll:true }); }); o.focus({ preventScroll:false }); } else if (!ok) o.hidden = true; }
  S.at = (m, got) => { D.m = m; D.hand = true; if (got) D.got = got; EX.forEach((e) => { if (e.stop) e.stop(); }); hyoji(true); sp.set(suii(m)); yu.set(0); kaku(); fin(); };
  let mise = null; S.play = () => { mise = [mise ? mise[0] : D.m, 610]; S.at(HAJIME); susumu(610); yu.set(22); yu.to(0); D.hand = false; };
  S.mada = () => { S.at(550); EX[3].a.querySelector('button').click(); }; S.all = () => S.at(OWARI, [0, 1, 2, 3, 4]);
  S.onStep(() => { if (mise && D.m === mise[1]){ S.at(mise[0]); D.hand = false; } mise = null; $$('.err').forEach((e) => { e.hidden = true; }); fin(); mizu(); kiru(); });
  S.loop((dt) => { if (!S.has('move')) return; T += dt; mizu(); kaku(); });
  hyoji(true); mizu(); kiru(); kaku(); document.fonts?.ready.then(() => { if (S.root.isConnected) kiru(); });
}
/* 頼み方：shio */
const S1 = [
  ['題', '「[[潮が引く、4時間の磯]]」「大潮の日の、海辺の断面です。時刻を進めて、水から出た5匹を見つけます。」「とらずに、見るだけ。足元と波に気をつける。」'],
  ['5匹（いる高さ／水から出る時刻）', IKI.map(([n, cm, t], i) => `${n}　${cm}cm／${i ? jikoku(deru(cm)) : 'いつも水の外'}　${t}`)],
  ['水位', '8:10の114cmから、干潮12:10の20cmまで。85＋65×cos(180度×（時刻−5:58）÷6時間12分)'],
  ['下の帯', '時刻、8:10〜12:10のつまみ（10分きざみ）、「30分すすめる」、「0／5匹」。スマホでは、いまの水位もここに出す'],
  ['1匹ごと', '名前、説明、「見つけた」、「9:13ごろ、水から出る」'],
  ['置き方', '高さ1cmを7.6px（スマホ8.6px）。左のはしに、水位の目盛り。スマホでは、文を左半分、岩を右に寄せる'],
];
const S2 = [
  ['書体', '[[Zen Old Mincho]]。太さは400と700'],
  ['題', '46px（スマホ27px）'],
  ['生き物の名前', '25px（スマホ17px）。説明は16px（スマホ14px）、行間1.7'],
  ['いまの水位', '68px。水面の横、岩の上に置く（スマホでは下の帯に「水位114cm」と14px）'],
  ['時刻', '30px（スマホ24px）'],
];
const S3 = [
  ['空と地', '[[砂の色 #f3ead8]]'], ['海', '[[#a9d2cb]]'], ['文字・下の帯', '[[濃い藍 #0b3f45]]。帯の字は砂の色'], ['見つけた印', '藍で塗り、字は砂の色'],
];
const S4 = [
  ['岩', '右の上から左の下へ、棚を5つ。かわいた所 #c9ad7f、114cmより下はぬれた色 #6d5b45、輪かくは #3d3226 の3px'],
  ['海', '半透明にせず、深い所だけ #74b3ae へ濃くする。水面に #fffdf6 の3pxの線。文とボタンの所では、打ち消し線に見えるので、線を消す'],
  ['5匹', ['巻貝　米つぶのような殻を5つ', 'フジツボ　火山の形を3つ。水の中では羽のような脚', 'ヒザラガイ　小判の形に、8枚の殻', 'イソギンチャク　緑の体に小石、うす紅の触手', 'ウニ　岩のくぼみの水の中に、濃い紫のとげ']],
  ['水の下の文', '右へ9px（スマホ5px）ずらし、色を #063a41 に。水面の高さで、ちょうど切りかわる'],
];
const S5 = [
  ['水面', 'ばね。1秒に0.55回の速さ、減衰比1（行き過ぎない）'],
  ['水面のゆれ', '左右にかたむく。1秒に0.9回、減衰比0.16（だんだん止まる）'],
  ['生き物', '水から出たら0.9秒で、フジツボはふたを、イソギンチャクは縮む'],
  ['読み進む時', '画面を送った分だけ、時刻も進む。上へもどしても、時刻はもどさない。帯を使った後は、帯だけで動く'],
];
const S6 = [
  ['水の中で押した時', '「まだ水の中です。10:00まで進めてください。」（時刻は、生き物ごとに計算して10分きざみに切り上げる）。「ごろ、水から出る」の所に、#8c2412 の字と左の線で出す'],
  ['まだ押せない印', '「見つけた」の枠を点線に。水から出たら実線'],
  ['5匹そろったら', '「5匹、そろいました」「12:10が干潮。ここから水は上がりはじめ、3時間後には82cmになります。クロフジツボより下は、また水の中です。帰りじたくは、早めに。」ボタン「満ちた時から、もう一度」'],
];
const SN = '縦に長いページを、[[磯の断面]]に見立てます。読む人が[[時刻]]を進めると、本当に[[水]]が引き、かくれていた[[生き物]]が、いる高さの順に出てくる画面です。';
IT.shio = XS.item({
  cls:'mx-x-read-shio', name:'潮だまりの読み物：時刻を進めると、ページの水が引いて、生き物が順に出てくる', en:'Tide Pool Story',
  head:['潮だまりの観察', '時刻を進めて、水から出た5匹を見つける'],
  kata:['ページの縦の長さを、[[深さ・高さ・時間など、1つの物さし]]に見立てる。', '文は一覧にせず、その物が本当にある[[高さ]]に、[[絵]]と並べて置く。', '[[時刻]]を進めると、画面を横切る1本の[[境目]]が動き、境目の上と下で、文と絵の見え方が変わる。', '[[時刻]]を進める所と、いまの値は、下に付いてくる帯に1つだけ置く。'],
  tags:['読み物', '断面', '水', '明朝'],
  desc:'磯の生き物を、いる高さの順に読む画面です。ページがそのまま海辺の断面で、時刻を進めると水が引きます。水の下の文は、ずれて青く見え、水面が通りすぎると、はっきり読めます。フジツボはふたを閉じ、イソギンチャクは縮みます。5匹見つけると、帰る時刻のことを教えます。',
  html:shioHTML, build:shio,
  steps:[
    { id:'frame', now:'ページの縦が、磯の高さ。5匹を、いる高さに置く。', facts:S1,
      ask:SN + '左に生き物の文、右に岩が来るように、1枚の大きな断面にします。文は等間隔に並べず、[[その生き物がいる高さ]]に置いてください。画面の下には、時刻を進める帯を1本、いつも見えるように付けます（スティッキー）。まず骨組みだけを、灰色の線と14pxの文字で作ってください。断面は、名前を書いた箱です。時刻・水位・見つけた数の計算は、もう動かします。',
      mine:'磯＝上と下で、ようすが変わる場所（森の木、地面の下、ビルの階）。表の「5匹」は、名前・高さ・説明の順に書きかえる（地面の下なら「モグラ／深さ30cm／ミミズを食べる」）。',
      uses:[['web-design/scroll', 'スティッキー（追従）', '時刻の帯を、画面の下に付けました。断面のどこを読んでいても、水を引かせられます。', '.sou'],
        ['ui-components/input', 'スライダー', '10分きざみのつまみです。大きく動かす人はつまみ、少しずつ読む人はボタンを使います。', '.sou']] },
    { id:'type', now:'物語のような明朝で、名前と水位を大きく。', facts:S2,
      ask:'[[古い図鑑]]を、ゆっくり読んでいる気分にします。文字は全部、形のやわらかい明朝の Zen Old Mincho だけにしてください。生き物の名前は太く、説明は行間を広めにします。いまの水位は、水面のすぐ横に、いちばん大きな数字で置きます。時刻は、下の帯にだけ出し、断面の中には書きません。',
      mine:'図鑑＝読む人に、どんな本を開いた気分になってほしいか。',
      uses:[['color-typography/jpfont', 'Zen Old Mincho', '線の太さの差が小さい明朝なので、色のついた海の上でも、細い所が消えません。', '.bun']] },
    { id:'color', now:'砂と、うすい海と、濃い藍。3つだけ。', facts:S3,
      ask:'[[晴れた朝の浜]]の、明るい色にします。空は[[砂]]の色、海はうすい青緑、文字は濃い藍です。海をまっ青や暗い色にせず、水の中の文も読める明るさにしてください。下の帯だけを藍で塗り、断面と、動かす所を分けます。角丸と影は付けません。',
      mine:'砂・海・藍＝上の色、下の色、文字の色。上と下は、どちらも文字が読める明るさにする。',
      uses:[['color-typography/theory', '色が与える印象', '海をうすい青緑にして、深くてこわい所でなく、歩いて行ける浅い磯に見せました。', '.iso']] },
    { id:'art', now:'断面が、岩と海と5匹の絵に。水の下の文は、ずれて見える。', facts:S4,
      ask:'[[岩を縦に切って、横から見た図]]にします。右に、棚が5つある岩を描き、棚の1つずつに、文と同じ高さで生き物をのせてください。水面は、空と海の境目の1本の線です。水の中の文は、横へ少しずれて、色も変わって見えるようにします。文字の途中を水面が通る時は、その線の上と下で、見え方を分けてください。線そのものは、文の所だけ消します。絵は全部、SVG で描きます。',
      mine:'水の下でずれる文＝境目の向こうにある物の、見え方の変化（土の中なら、暗くする）。',
      uses:[['web-design/css', 'clip-path（切り抜き）', '同じ文を2枚重ね、上の1枚は水面より上だけ、下の1枚は水面より下だけを見せています。', '.bun']] },
    { id:'move', now:'水がすっと引き、フジツボのふたが閉じる。', facts:S5, at:'.iso', show:(S) => S.play(),
      ask:'[[大きな水が、ゆっくり引いていく重さ]]を出します。時刻を進めると、水面は行き過ぎずに下がり、その間だけ、たぷんと左右にゆれて、だんだん静まります。生き物は、水面が通りすぎた時に、それぞれのしぐさをします。フジツボはふたを閉じ、イソギンチャクは縮んで丸くなります。読み進むだけでも、水が引くようにしてください。',
      mine:'しぐさ＝境目が通りすぎた時に、その物に本当に起きること。1つの物に、1つだけ。',
      tries:[['もう一度動かす', (S) => S.play()]],
      uses:[['motion-math/spring', '臨界減衰', '水面の高さは、行き過ぎない減衰比1。ゆれだけを0.16にして、別に足しました。', '.e'],
        ['motion-signals/meter', '潮の予測機：5つの輪を、1本の糸が足す', '本当の潮は、いくつもの波の合計です。ここでは、いちばん大きな波1つだけで、水位を計算しました。', '.e'],
        ['motion-math/ui', 'スクロール量を進み具合に変える', '画面を送った量を0〜1に直し、8:10〜12:10に当てはめました。', '.iso']] },
    { id:'done', now:'水の中の生き物を押したら、出てくる時刻を教える。', facts:S6, open:(S) => S.mada(),
      ask:'まだ見えない物を押した人にも、[[次にすること]]が分かる画面にします。水の中の「見つけた」を押したら、数えずに、ボタンのすぐ横へ、何時まで進めればよいかを書いてください。押せないボタンにはせず、枠を点線にして見分けます。[[5匹そろったら]]、断面の下に、干潮の後は水がもどることと、帰りじたくのすすめを出します。',
      mine:'帰りじたく＝読み終えた人が、本当に出かける時に、知っておくべきこと。',
      changes:[['水の中の知らせ', '.err', '進める時刻', (S) => S.mada()], ['点線の枠', '.sita .mada', 'まだ水の中の印', (S) => S.mada()], ['5匹そろった', '.owari', '水がもどる話', (S) => S.all()]],
      tries:[['水の中で押す', (S) => S.mada(), '.i3'], ['5匹そろえる', (S) => S.all(), '.owari']],
      uses:[['ux-writing/errors', '責めない言い方', '「押せません」で終わらせず、進める時刻を書きました。', '.err'],
        ['accessibility/aria', 'aria-pressed', '「見つけた」が押された状態かどうかを、色だけでなく、読み上げでも伝えます。', '.sita button']] },
  ],
  fixes:[
    ['生き物の写真と文のカードが、5枚、同じ間で縦に並んだ。', 'カードにしないでください。ページ全体を1枚の[[断面図]]にして、文の縦の位置は、その生き物がいる高さ（cm）から計算してください。間は、そろわなくて構いません。'],
    ['水が半透明の青い板になり、文の上にかぶさって読みにくい。', '水を文の上に重ねないでください。海は、いちばん奥に塗ります。同じ文を2枚重ねて、水面より上はふつうの文、水面より下は、ずらして色を変えた文を、切り抜いて見せてください。'],
  ],
  recipe:[['水位', '85＋65×cos(180度×（時刻−5:58）÷6時間12分) cm'], ['水面', 'ばね0.55回/秒、減衰比1'], ['ゆれ', 'ばね0.9回/秒、減衰比0.16'], ['水の下の文', '右へ9px、#063a41'], ['色', '砂 #f3ead8、海 #a9d2cb、藍 #0b3f45']],
  reduce:'水面はゆれず、進めた時刻の高さへすぐ替わります。画面を送っても、水は引きません。下の帯で進めます。',
  prompt:`${SN}HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：左に文、右に岩の、1枚の大きな断面。文と生き物は、いる高さから計算した同じ位置に置く。下に、時刻を進める帯をいつも見せる。
・つながり：時刻から水位を計算し、その高さに水面の線を引く。水面より下の文は、ずらして色を変える。
・動き：水面は行き過ぎずに下がり、少しゆれて静まる。水面が通りすぎた生き物だけが、しぐさをする。読み進むだけでも、水が引く。
・まちがい：水の中の生き物を押したら、何時まで進めればよいかを書く。
・終わり方：5匹そろったら、水がもどることと、帰りじたくのすすめを出す。
・入れない物：写真、カードの列、暗い海、半透明の青い板。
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
  code:`<!-- このまま .html として保存すると動く。水面の線で、同じ文の見え方が上下に切りかわる -->
<style>
#umi{ position:relative; height:360px; max-width:560px; background:#f3ead8; overflow:hidden; font:16px/1.7 serif; }
#mizu{ position:absolute; left:0; right:0; bottom:0; background:#a9d2cb; border-top:3px solid #fffdf6; }
.bun{ position:absolute; left:24px; width:300px; color:#0b3f45; }
.shita{ margin-left:9px; color:#063a41; }  /* 水の下の文は、9pxずれる */
</style>
<div id="umi"><div id="mizu"></div></div>
<label>時刻 <input id="toki" type="range" min="490" max="730" step="10" value="490"></label> <output id="ima"></output>
<script>
const iki = [['クロフジツボ', 104, '水が引くと、ふたを閉じる。'], ['ヒザラガイ', 80, '背中に8枚の殻がならぶ。'], ['ヨロイイソギンチャク', 56, '縮むと、岩にまぎれる。']];
const Y = (cm) => (125 - cm) * 3.4;                                              // 高さcm → 画面の上からのpx
const suii = (m) => 85 + 65 * Math.cos(Math.PI * (m - 358) / 372);               // 分 → 水位cm（5:58が満潮）
const bun = iki.map(([n, cm, t]) => [0, 1].map((shita) => {
  const e = document.createElement('div'); e.className = shita ? 'bun shita' : 'bun'; e.style.top = Y(cm) + 'px';
  e.innerHTML = '<b>' + n + '</b><br>' + t; if (shita) e.setAttribute('aria-hidden', 'true'); umi.append(e); return e;
}));
let cm = suii(490), v = 0, last = 0;
requestAnimationFrame(function frame(now){
  const dt = Math.min(.03, (now - last) / 1000), k = 2 * Math.PI * .55; last = now;
  v += (k * k * (suii(+toki.value) - cm) - 2 * k * v) * dt; cm += v * dt;         // 行き過ぎないばね（減衰比1）
  mizu.style.height = 360 - Y(cm) + 'px';
  bun.forEach(([ue, shita], i) => {
    const y = Y(cm) - Y(iki[i][1]);                                              // 文の上のはしから、水面まで
    ue.style.clipPath = 'inset(0 0 calc(100% - ' + Math.max(0, y) + 'px) 0)'; shita.style.clipPath = 'inset(' + Math.max(0, y) + 'px 0 0 0)';
  });
  const m = +toki.value; ima.textContent = Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + '　' + Math.round(suii(m)) + 'cm';
  requestAnimationFrame(frame);
});
</script>`,
});

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'read', label:'読み物と資料', icon:'¶',
  intro:'文を順に並べる代わりに、<b>読む物そのものの形</b>で分からせる画面です。大皿が時計に、部品表が図に、12本の棒が話に、ページが海の深さになります。材料の量・組み立て・日付・水位の数字は、見本のために作った物です。',
  sections:[{ title:'', items:pick('gyoza', 'tana', 'happyo', 'shio') }] }));

VD.annotate(TABS, {
  [IT.gyoza.name]:{ source:[['農林水産省「モロヘイヤ餃子」', 'https://www.maff.go.jp/j/seisan/ryutu/engei/IYFV2021/IYFV2021_menu/2_14.html'], ['厚生労働省「食肉の加熱条件に関するQ&A」', 'https://www.mhlw.go.jp/content/11130500/000365043.pdf'], ['厚生労働省（生のひき肉を使った製品）', 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000151354.html']], checked:'2026年12月24日', verify:'分量は、資料の割合を参考にした作例です。焼く時間は、火の強さとフライパンで変わります。火が通ったかは、1個を割り、まん中の色が変わったかで確かめてください。中心を75℃で1分、またはそれと同じだけ熱することが必要とされています。' },
  [IT.tana.name]:{ checked:'2026年12月24日', verify:'架空の本棚です。本物の家具は、付いてきた説明書の順番・ねじの種類・壁への固定のしかたに、したがってください。' },
  [IT.happyo.name]:{ checked:'2026年12月24日', verify:'バス停の数・時刻・補助金の額は、すべて架空です。話す速さは人でちがうので、声に出して、自分の秒を計ってください。' },
  [IT.shio.name]:{ source:[['気象庁「潮汐の仕組み」', 'https://www.data.jma.go.jp/kaiyou/db/tide/knowledge/tide/choseki.html'], ['環境省 せとうちネット（磯の生き物）', 'https://www.env.go.jp/water/heisa/heisa_net/setouchiNet/seto/g1/g1chapter4/g1chapter4-2/isoikimono.html'], ['新江ノ島水族館「江の島むせきつい海岸どうぶつ図鑑」イソギンチャク', 'https://www.enosui.com/zukan/data/isoginchaku.pdf'], ['同 ウニ', 'https://www.enosui.com/zukan/data/hitode.pdf'], ['米国国立公園局（フジツボ）', 'https://www.nps.gov/articles/netn-species-spotlight-acorn-barnacle.htm']], checked:'2026年12月24日', verify:'水位・時刻・生き物のいる高さ（cm）は、見本のための数字です。本当の潮の時刻は、場所と日で変わります。磯へ行く前に、気象庁の潮位表で確かめてください。生き物をとる事には、その海の決まりがあります。' },
});
})();
