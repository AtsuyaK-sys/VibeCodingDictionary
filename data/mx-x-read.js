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
  ['しょうゆ', (n) => n === 4 ? '大さじ1' : saji(n * 3)], ['ごま油', (n) => saji(n)], ['焼く油', () => '小さじ1'], ['蒸す水', (n) => 20 + n * 10 + 'ml'],
];
const HUN = { 4:120, 5:300 };   // 焼く2分、蒸す5分
const mmss = (s) => floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

const gyozaHTML = `
  <header data-box><h3>ぎょうざ</h3></header>
  <fieldset class="nin" data-box><legend>何人で食べる</legend><div>${[1, 2, 3, 4].map((n) => `<label><input type="radio" name="ID-n" value="${n}"><span>${n}人</span></label>`).join('')}</div></fieldset>
  <div class="sara">
    <div class="e" data-pic="大皿と、人数分のぎょうざ"></div>
    <p class="ko"><output>24</output><span>個</span></p>
    <ol class="jun" aria-label="手順">${VERB.map((v, i) => `<li><button type="button" value="${i + 1}"><small>${i + 1}</small><b>${v}</b></button></li>`).join('')}</ol>
  </div>
  <section class="naka" data-box aria-label="いまの手順" tabindex="-1">
    <div class="p p0"><h5>皮をひらいて、<br>包んで、返す。</h5><p>人数を選ぶと、皿の上の数と、材料の量がそろって変わります。</p></div>
    <div class="p p1"><h5>量る</h5><ul>${ZAI.map(([n], i) => `<li><label><input type="checkbox" value="${i}"><span>${n}</span><output></output></label></li>`).join('')}</ul></div>
    <div class="p p2"><h5>練る</h5><p>キャベツと青ねぎを、細かくきざむ。</p><p>肉に、しょうゆとごま油を入れ、先に肉だけを練る。白っぽく、ねばりが出たら、野菜を合わせる。</p></div>
    <div class="p p3"><h5>包む</h5><div class="hida" data-pic="ひだの寄せ方"></div><p>具を<output class="wake">24</output>等分して、皮にのせる。ふちに水をぬって半分に折り、手前の皮だけを、端から6つ、ひだに寄せる。</p><button type="button" class="mou">もう一度、寄せて見る</button></div>
    <div class="p p4"><h5>焼く</h5><p>油をひいて並べ、中火で2分。底に焼き色がつくまで、動かさない。</p></div>
    <div class="p p5"><h5>蒸す</h5><p>水<output class="mizu">60ml</output>を回し入れ、すぐふたをして5分。</p></div>
    <div class="p p6"><h5>返す</h5><p>ふたを取って、水気をとばす。皿をかぶせ、フライパンごと返す。</p><p>1個を割る。中まで色が変わり、肉汁が透きとおっていれば、火が通っている。</p></div>
    <div class="p p7"><h5>めしあがれ</h5><p><output class="dekita"></output></p></div>
    <div class="toki" hidden><output class="ji" role="timer">5:00</output><button type="button" class="hakaru">5分を、はかる</button></div>
    <p class="err" hidden role="alert"></p>
    <button type="button" class="tsugi">量った。練る</button>
  </section>
  <footer><p data-box>1人6個で計算。フライパンは直径26cm。</p><p data-box>手順の動詞を押すと、前へも先へも行けます。</p></footer>`;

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
  const u = ids(S, 'g'), R = nar ? w / 2 - 4 : min(w * .47, 460), cx = w / 2, sara = $('.sara'), e = $('.e');
  const rJ = nar ? R - 24 : R * .91, r1 = R * (nar ? .335 : .545), r2 = R * (nar ? .665 : .83), rad = (r2 - r1) / 2;   // 動詞の輪、ぎょうざの輪の内と外
  S.root.style.setProperty('--R', R + 'px'); S.root.style.setProperty('--rn', r1 + 'px');
  $$('.jun li').forEach((li, i) => { const a = i / 6 * PI * 2; li.style.left = R + sin(a) * rJ + 'px'; li.style.top = R - cos(a) * rJ + 'px'; });
  const ark = (r, a, b) => `M${P(cos(a * PI / 180) * r, sin(a * PI / 180) * r)}A${r} ${r} 0 0 1 ${P(cos(b * PI / 180) * r, sin(b * PI / 180) * r)}`;   // ふたの、つや
  /* 絵：皿と、ぎょうざ */
  e.innerHTML = `<svg viewBox="${-R} ${-R} ${R * 2} ${R * 2}" role="img"><defs><radialGradient id="${u}-s"><stop offset=".5" stop-color="#5a2b16"/><stop offset=".84" stop-color="#4a2212"/><stop offset=".85" stop-color="#6b3820"/><stop offset=".97" stop-color="#572a17"/><stop offset="1" stop-color="#3b190c"/></radialGradient>${GR(u, rad * 1.02)}</defs>
    <circle r="${R}" fill="url(#${u}-s)"/><circle class="hachi" r="${r1 - (nar ? 3 : 8)}"/><path class="fuchi"/><g class="wa"></g><g class="futa"><circle r="${r2 + (nar ? 1 : 12)}"/><path d="${ark(r2 - (nar ? 2 : 4), 200, 250)}${ark(r2 - (nar ? 2 : 4), 256, 262)}${ark(r2 - (nar ? 2 : 4), 20, 62)}"/></g></svg>`;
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
  const bw = nar ? min(w - 60, 230) : 250, br = bw / 2.12; big.style.width = bw + 'px'; big.innerHTML = `<svg viewBox="${-bw / 2} ${-br * .86} ${bw} ${br * 1.32}" width="${bw}" height="${br * 1.32}" role="img" aria-label="半分に折った皮の、手前だけを、左の端から6つのひだに寄せて閉じる図"><defs>${GR(u, br).replace('-k"', '-K"').replace('-y"', '-Y"')}</defs><g>${mk(br, 30)}</g></svg>`;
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
    const b = $('.hakaru'); b.textContent = D.go[D.p] ? `${all / 60}分たちました` : t === null ? `${all / 60}分を、はかる` : '時計を止める'; b.disabled = !!D.go[D.p];
    if (t === 0){ D.go[D.p] = true; D.tm = null; beep(); S.say(`${all / 60}分たちました`); note(''); tick(); }
  }
  tm = setInterval(() => { if (D.tm) tick(); }, 250); S.offs.push(() => { clearInterval(tm); if (au) au.close(); });

  const er = $('.err'), note = (t) => { er.hidden = !t; er.textContent = t; };
  function paint(){
    const N = D.n * 6, p = D.p; $('.ko output').textContent = $('.wake').textContent = N; $('.mizu').textContent = ZAI[7][1](D.n);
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
    if (by){ S.say(p && p < 7 ? `手順${p}、${VERB[p - 1]}` : 'できあがり'); $('.naka').focus({ preventScroll:true }); if (nar){ const t = sara.getBoundingClientRect().top; scrollBy({ top:t - 120, behavior:MX.still() ? 'auto' : 'smooth' }); } }
  }
  S.on('.nin input', 'change', (ev) => { D.n = +ev.target.value; paint(); lay(); S.say(`${D.n}人、${D.n * 6}個`); });
  S.on('.p1 input', 'change', (ev) => { D.ok[+ev.target.value] = ev.target.checked; if (ZAI.every((_, i) => D.ok[i])) note(''); });
  S.on('.jun button', 'click', (ev) => go(+ev.currentTarget.value, true));
  S.on('.mou', 'click', () => fold());
  S.on('.hakaru', 'click', () => { if (D.tm){ D.tm = null; } else { try{ au = au || new (window.AudioContext || window.webkitAudioContext)(); au.resume(); }catch(x){} D.tm = { p:D.p, end:Date.now() + HUN[D.p] * 1000 }; } tick(); });
  // 仕上げの段階で足す：量り忘れと、火の通りだけは、1回だけ止めて知らせる。2回目に押せば進める
  function lack(){
    if (D.p === 1){ const L = ZAI.filter((_, i) => !D.ok[i]).map((z) => z[0]); return L.length ? `印のない物が、${L.length}つあります。${L.slice(0, 2).join('、')}${L.length > 2 ? 'など' : ''}。量ってあれば、もう一度押すと進みます。` : ''; }
    if (D.p === 5 && !D.go[5]) return `まだ5分たっていません。中の肉が、生のことがあります。時計なしで5分蒸したなら、もう一度押すと進みます。`;
    return '';
  }
  S.on('.tsugi', 'click', () => {
    if (D.p === 7){ D.ok = {}; D.go = {}; D.tm = null; go(1, true); return; }
    const t = S.has('done') && !D.warn ? lack() : ''; if (t){ D.warn = 1; note(t); return; }
    go(D.p + 1, true);
  });
  S.onStep(() => { note(''); D.warn = 0; });
  S.go = (p) => go(p); S.wrap = () => { D.p = 2; Object.assign(st, { f:0, an:1, c:0, y:0 }); go(3); }; S.flip = () => { Object.assign(st, { f:1, an:1, c:1, y:0 }); go(6); };
  S.check = () => { D.ok = {}; go(1); D.warn = 1; note(lack()); }; S.raw = () => { D.go = {}; go(5); D.warn = 1; note(lack()); };
  lay(); drawBig(); paint(); look(D.p);
}

IT.gyoza = XS.item({ cls:'mx-x-read-gyoza', name:'ぎょうざ', en:'Gyoza', tags:['レシピ'], desc:'仮', html:gyozaHTML, build:gyoza,
  steps:[['frame', '骨組み'], ['type', '文字'], ['color', '色'], ['art', '絵'], ['move', '動き'], ['done', '仕上げ']].map(([id]) => ({ id, now:'仮', ask:'仮。仮。', facts:[['仮', '仮']] })), fixes:[], prompt:'仮' });

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'read', label:'読み物と資料', icon:'¶',
  intro:'順に読ませて、分からせる<b>読み物の画面</b>です（中身はすべて架空）。',
  sections:[{ title:'', items:pick('gyoza', 'tana', 'happyo', 'shio') }] }));
})();
