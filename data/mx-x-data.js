/* 実践例集 — 数と見守り。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const { clamp, lerp, rng, ease } = MX, { sin, cos, min, max, PI, abs, exp, round, floor, ceil } = Math;
const IT = {};
const N = (v) => +v.toFixed(1), P = (x, y) => N(x) + ' ' + N(y), pts = (L) => L.map((p) => P(p[0], p[1])).join('L');
// 書体は、その画面が開かれた時に1回だけ読みこむ
const fonts = new Set(), font = (q) => { if (fonts.has(q)) return; fonts.add(q); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + q + '&display=swap'; document.head.append(l); };
let uid = 0;   // id が、作り直しやほかの件と重ならないようにする
const ids = (S, k) => { const u = k + (++uid); S.root.querySelectorAll('*').forEach((n) => ['id', 'for', 'name', 'aria-describedby', 'aria-labelledby'].forEach((a) => { const v = n.getAttribute(a); if (v && v.includes('ID-')) n.setAttribute(a, v.replace(/ID-/g, u + '-')); })); };
const topOf = (S, q) => { const r = S.$(q).getBoundingClientRect(), y = r.top - (parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0) - 12, z = y < 0 ? y : max(0, min(y, r.bottom - innerHeight + 16)); if (z) window.scrollBy({ top:z, behavior:S.still ? 'auto' : 'smooth' }); };   // 全部が見える所まで送る（上の帯にも、画面の下のはしにも、かくれない）

/* ---------- いちごハウス ---------- ハウスの形が、そのまま温度計。地面が0℃、屋根のてっぺんが40℃。あたたかい空気の高さが温度で、3棟を同じ線でくらべる */
const MADO = ['閉める', '半分', '全開'];
const TOU = [   // 天窓を 閉める・半分・全開 にした時に、落ち着く温度。はじめの天窓
  { t:[29.6, 22.4, 16.8], m:1 }, { t:[31.4, 23.6, 17.2], m:0 }, { t:[20.8, 16.2, 14], m:0 }];
const TLO = 18, THI = 25, TAU = 5, SOKU = 4, MACHI = 25;   // ちょうどよい温度、近づく速さ（分）、見本の速さ（1秒＝4分）、落ち着くまで（分）
const jikoku = (m) => floor(m / 60) + ':' + String(floor(m % 60)).padStart(2, '0');
const madoSvg = (i) => `<svg viewBox="0 0 44 26" aria-hidden="true"><path class="w" d="M4 24Q6 9 22 7"/><path class="w" d="M34 11.500Q39 16 40 24"/><g transform="rotate(${[0, -22, -44][i]} 22 7)"><path class="f" d="M22 7Q29 7.500 34 11.500"/></g></svg>`;
const houseHTML = `
  <header class="na" data-box><p class="mise">ひなた農園　いちごハウス</p><h3><output></output></h3><p class="imi">空気の高さが、温度です。昼は、<b>18</b>と<b>25</b>の線の間が目安。</p></header>
  <p class="toki"><output class="ck">13:10</output><span>2月16日（火）晴れ</span><span>外は12℃</span></p>
  <div class="obi" aria-hidden="true"><div>${TOU.map(() => '<output></output>').join('')}</div></div>
  <div class="zu">
    ${TOU.map((_, i) => `<div class="e e${i}" data-pic="ハウス"></div>`).join('')}
    <svg class="kuki" aria-hidden="true"></svg>
    <svg class="mae1" aria-hidden="true"></svg>
    <p class="mk">日よけの幕</p>
    <div class="me" aria-hidden="true">${[40, 30, 25, 18, 10, 0].map((t) => `<span class="m${t}" style="--t:${t}">${t}${t === 40 ? '<i>℃</i>' : ''}</span>`).join('')}</div>
    ${TOU.map((_, i) => `<p class="su su${i}"><output class="do"></output><output class="yo"></output></p><p class="sa sa${i}" aria-hidden="true"><output></output></p>`).join('')}
  </div>
  <form novalidate>
    <div class="tsu">${TOU.map((_, i) => `<fieldset data-box><legend>${i + 1}号棟の天窓</legend><div>${MADO.map((m, j) => `<label><input type="radio" name="ID-m${i}" value="${j}"><span>${madoSvg(j)}<b>${m}</b></span></label>`).join('')}</div></fieldset>`).join('')}</div>
    <div class="kiro" data-box>
      <div class="mae"><p class="bun"><output></output></p><div><button type="submit" class="go">見回りを記録する</button><p class="err" hidden><output></output></p></div></div>
      <div class="ato" hidden tabindex="-1"><p class="ok"></p><ul></ul><button type="button" class="back">見回りにもどる</button></div>
    </div>
  </form>
  <footer data-box><p>天窓を変えると、1秒で4分ずつ進みます。</p><p>3号棟は、日よけの幕を張っているので、低めです。</p><p>農園も温度も、架空です。栽培の判断には使えません。</p></footer>`;

function house(S){
  font('B612:wght@700');
  const { $, $$, w, nar, data } = S, D = data.t ? data : Object.assign(data, { t:TOU.map((h) => h.t[h.m]), m:TOU.map((h) => h.m), t0:null, ck:790, end:0, sent:false });
  const K = nar ? 250 : 290, up = nar ? 26 : 34, G = up + K, ml = nar ? 27 : 58, mr = nar ? 7 : 22, hw = (w - ml - mr) / 3, y = (t) => G - t / 40 * K, zu = $('.zu');
  zu.style.height = G + 'px'; S.root.style.setProperty('--ml', ml + 'px'); S.root.style.setProperty('--mr', mr + 'px'); S.root.style.setProperty('--k', K + 'px');
  ids(S, 'h');
  // ハウス1棟の形。u = -1〜1 が左右、屋根はまん中がいちばん高い
  const X0 = TOU.map((_, i) => ml + hw * i), yr = y(40), ye = y(20), rf = (i, u) => [X0[i] + hw / 2 + u * hw / 2, yr + (ye - yr) * abs(u) ** 2.3];
  const arc = (i, a, b, n = 24) => Array.from({ length:n + 1 }, (_, k) => rf(i, lerp(a, b, k / n)));
  const FU = .62, st = { mado:D.m.map((m) => m / 2) };
  Object.assign($('.mk').style, { left:N(X0[2]) + 'px', width:N(hw) + 'px', top:N(y(31)) + 'px' });
  $$('.e').forEach((e, i) => { e.style.left = X0[i] + (nar ? 3 : 6) + 'px'; e.style.width = hw - (nar ? 6 : 12) + 'px'; });
  const LV = nar ? 64 : 102;   // いちばん濃い層の厚み。数字がここに入る
  const kuki = $('.kuki'), mae1 = $('.mae1'); [kuki, mae1].forEach((s) => { s.setAttribute('viewBox', `0 0 ${w} ${G}`); s.setAttribute('width', w); s.setAttribute('height', G); });
  const cid = 'hc' + uid;
  kuki.innerHTML = `<defs>${TOU.map((_, i) => `<clipPath id="${cid}${i}"><path d="M${P(X0[i], G)}L${pts(arc(i, -1, 1, 40))}L${P(X0[i] + hw, G)}Z"/></clipPath>`).join('')}</defs>
    ${TOU.map((_, i) => `<path class="hada" d="M${P(X0[i], G)}L${pts(arc(i, -1, 1, 40))}L${P(X0[i] + hw, G)}Z"/>`).join('')}
    ${TOU.map((_, i) => `<g class="yu yu${i}">${[0, 1, 2, 3, 4, 5, 6].map(() => '<path/>').join('')}</g>`).join('')}
    ${TOU.map((_, i) => `<g class="so so${i}" style="--cp:url(#${cid}${i})"><rect class="l0" x="${X0[i]}" width="${hw}"/><rect class="l1" x="${X0[i]}" width="${hw}"/><rect class="l2" x="${X0[i]}" width="${hw}"/><rect class="l3" x="${X0[i]}" width="${hw}"/></g>`).join('')}
    <g class="sen"><path d="M${ml - (nar ? 5 : 10)} ${y(THI)}H${w - (nar ? 0 : 6)}"/><path d="M${ml - (nar ? 5 : 10)} ${y(TLO)}H${w - (nar ? 0 : 6)}"/></g>
    ${TOU.map((_, i) => `<path class="moto moto${i}"/>`).join('')}`;
  /* 絵：高い棚（地面から足で立つ、といの形）に植えた、いちご2株ぶんの断面 */
  const ha = (x, yy, r, k) => `<g transform="translate(${x} ${yy}) rotate(${r}) scale(${k})"><path class="kuk" d="M0 0V-20"/><path class="ha" d="M0 -18C-13 -22 -15 -38 0 -46C15 -38 13 -22 0 -18Z"/><path class="ha h2" d="M-1 -17C-10 -10 -26 -14 -27 -27C-16 -35 -4 -30 -1 -17Z"/><path class="ha h2" d="M1 -17C10 -10 26 -14 27 -27C16 -35 4 -30 1 -17Z"/><path class="sj" d="M0 -20V-40M-3 -19L-20 -26M3 -19L20 -26"/></g>`;
  const mi = (x, yy, k, up2) => `<path class="kuk" d="M${x > 0 ? 24 : -24} -50Q${x} -56 ${x} ${yy - 12 * k}"/><g transform="translate(${x} ${yy}) scale(${k})"><path class="mi" d="M0 12C-7 9 -11 0 -9 -6C-7 -11 7 -11 9 -6C11 0 7 9 0 12Z"/><path class="ta" d="M-4 -3v2M3 -4v2M0 2v2M-5 3v1.500M5 2v2"/><path class="he" d="M0 -8L-9 -6L-5 -10L-6 -14L0 -11L6 -14L5 -10L9 -6Z"/></g>`;
  const kabu = `<path class="asi" d="M-13 0V-34M13 0V-34M-13 -14H13"/>${ha(-10, -46, -52, .86)}${ha(10, -46, 52, .86)}${ha(-6, -48, -20, 1)}${ha(8, -48, 22, .96)}${ha(0, -46, 0, .8)}<path class="toi" d="M-27 -52H27L22 -32Q0 -26 -22 -32Z"/><path class="fuchi" d="M-30 -52H30"/>${mi(-39, -30, 1.35)}${mi(41, -26, 1.45)}${mi(-28, -13, 1.05)}${mi(26, -10, .85)}<g class="hana">${[[-15, -58], [17, -61]].map(([a, b]) => `<g transform="translate(${a} ${b})">${[0, 72, 144, 216, 288].map((r) => `<circle cx="0" cy="-4.600" r="3.700" transform="rotate(${r})"/>`).join('')}<circle class="sin" r="2.800"/></g>`).join('')}</g>`;
  const ks = nar ? .4 : 1.02, sun = arc(2, -.93, .93, 30).map(([a, b]) => [a, b + (nar ? 9 : 17)]);
  mae1.innerHTML = `${TOU.map((_, i) => [.27, .73].map((f) => `<g transform="translate(${N(X0[i] + hw * f)} ${G}) scale(${ks})">${kabu}</g>`).join('')).join('')}
    <path class="maku" d="M${pts(sun)}"/>
    ${TOU.map((_, i) => { const r = arc(i, FU, 1, 14), l = arc(i, -1, 0, 24); return `<path class="wa" d="M${P(X0[i], G)}V${N(ye)}L${pts(l)}"/><path class="wa" d="M${pts(r)}V${G}"/><path class="hari" d="M${P(...rf(i, 0))}V${N(y(34.2))}"/><path class="tutu"/><path class="bou"/><path class="futa"/><circle class="jiku" cx="${N(rf(i, 0)[0])}" cy="${N(yr)}" r="${nar ? 2.8 : 5}"/>`; }).join('')}
    ${[1, 2].map((i) => `<path class="tani" d="M${N(X0[i] - (nar ? 4 : 9))} ${N(ye - (nar ? 5 : 10))}L${N(X0[i])} ${N(ye + 3)}L${N(X0[i] + (nar ? 4 : 9))} ${N(ye - (nar ? 5 : 10))}"/>`).join('')}`;
  const SO = $$('.so'), YU = $$('.yu'), FT = $$('.futa'), BO = $$('.bou'), TU = $$('.tutu'), SU = $$('.su'), SA = $$('.sa'), MO = $$('.moto'), OB = $$('.obi output'), FS = $$('fieldset');
  const jotai = (t) => +t.toFixed(1) > THI ? 'hot' : +t.toFixed(1) < TLO ? 'cold' : 'ok', YO = { hot:'暑すぎ', ok:'ちょうどよい', cold:'冷えすぎ' };
  const seg = (i) => arc(i, 0, FU, 14);
  // 天窓：てっぺんの軸を中心に、外の端が持ち上がる。中の筒から棒がのびて、押し上げる
  function drawMado(i){
    const a = -st.mado[i] * 44 * PI / 180, [cx, cy] = rf(i, 0), L = seg(i).map(([px, py]) => [cx + (px - cx) * cos(a) - (py - cy) * sin(a), cy + (px - cx) * sin(a) + (py - cy) * cos(a)]);
    FT[i].setAttribute('d', 'M' + pts(L)); const e = L[11], b = [cx + (nar ? 1 : 3), y(34.6)], q = [lerp(b[0], seg(i)[11][0], .7), lerp(b[1], seg(i)[11][1], .7)];
    BO[i].setAttribute('d', `M${P(...b)}L${P(...e)}`); const dx = e[0] - b[0], dy = e[1] - b[1], l = Math.hypot(dx, dy), k = Math.hypot(q[0] - b[0], q[1] - b[1]); TU[i].setAttribute('d', `M${P(...b)}L${P(b[0] + dx / l * k, b[1] + dy / l * k)}`);
  }
  let clock = 0;
  function drawT(i){
    const t = D.t[i], yy = y(t), g = SO[i], R = [...g.children], j = jotai(t), th = [LV, (nar ? 34 : 46), (nar ? 28 : 40), 999]; let a = yy;
    R.forEach((r, k) => { const h = max(0, min(th[k], G - a)); r.setAttribute('y', N(a)); r.setAttribute('height', N(h)); a += h; });
    if (g.dataset.j !== j){ g.dataset.j = j; SU[i].dataset.j = j; YU[i].dataset.j = j; SU[i].lastChild.textContent = YO[j]; OB[i].dataset.j = FS[i].dataset.j = j; }
    SU[i].style.transform = `translate(${N(X0[i])}px, ${N(yy)}px)`; const s = t.toFixed(1); if (SU[i].firstChild.dataset.s !== s){ SU[i].firstChild.dataset.s = s; SU[i].firstChild.innerHTML = s + '<i>℃</i>'; OB[i].innerHTML = `<small>${i + 1}号棟</small><b>${s}℃</b>`; }
    // はじめの高さを点線で残し、いくつ変わったかを書く
    const d = D.t0 ? D.t0[i] - t : 0, on = abs(d) >= .5; MO[i].setAttribute('d', on ? `M${X0[i]} ${N(y(D.t0[i]))}h${hw}` : 'M0 0'); SA[i].classList.toggle('on', d >= 2.4);
    if (on){ SA[i].firstChild.textContent = `${d > 0 ? '−' : '＋'}${abs(d).toFixed(1)}℃`; SA[i].style.transform = `translate(${N(X0[i])}px, ${N((y(D.t0[i]) + yy) / 2)}px)`; }
    // 天窓から逃げる、あたたかい空気。うすい、ゆらぐ線。温度の差があるほど、長くて濃い
    const f = clamp((t - TOU[i].t[D.m[i]]) / 6) * clamp(st.mado[i] * 2), p = [...YU[i].children]; YU[i].style.opacity = f > .02 ? 1 : 0;
    if (f > .02) p.forEach((q, k) => { const [cx, cy] = rf(i, .12), sc = nar ? .5 : 1, c = (clock * .4 + k * 3 / 7) % 1, l = (30 + 34 * f) * (nar ? .34 : 1), x = cx + (k * 13 + c * 26) * sc, h = cy + (nar ? 7 - c * 20 : 16 - c * 74); q.setAttribute('d', 'M' + pts(Array.from({ length:13 }, (_, j) => { const v = j / 12; return [x + sin(v * 7 - clock * 3 + k * 1.7) * (3 + 5 * v) * sc, h - v * l]; }))); q.style.opacity = clamp(f * 2.2) * sin(PI * c) * .75; });
  }
  const names = (L) => L.map((i) => i + 1 + '号棟').join('と'), who = (j) => D.t.map((t, i) => i).filter((i) => jotai(D.t[i]) === j);
  const run = () => D.end > D.ck, ugoki = () => run() ? D.t.map((t, i) => i).filter((i) => abs(D.t[i] - TOU[i].t[D.m[i]]) > 1) : [];   // まだ大きく動いている棟
  function text(){
    const h = who('hot'), c = who('cold'), fall = h.length && h.every((i) => run() && D.t[i] - TOU[i].t[D.m[i]] > .3);
    const s = h.length ? names(h) + (fall ? 'が、下がっています。' : 'が、暑すぎます。') : c.length ? names(c) + 'が、冷えすぎです。' : '3棟とも、ちょうどよい。';
    const o = $('h3 output'); if (o.textContent !== s) o.innerHTML = s.replace(/^(.+?(?:が|も)、)(.+)$/, '<span>$1</span><span>$2</span>');
    const ck = jikoku(D.ck), k = $('.ck'); if (k.textContent !== ck) k.textContent = ck;
    const b = $('.bun output'), v = h.length ? (fall ? `${names(h)}が25℃より下がるまで、待ちます。` : `${names(h)}の天窓をあけて、下がるのを確かめます。`) : c.length ? `${names(c)}の天窓を、しめます。` : ugoki().length ? `${names(ugoki())}が落ち着くまで、待ちます。` : '3棟とも、線の間に入りました。'; if (b.textContent !== v) b.textContent = v;
    if (!h.length && !c.length) err(false);
  }
  const all = () => { TOU.forEach((_, i) => { drawMado(i); drawT(i); }); text(); };
  const step = (dm) => { D.ck = min(D.end, D.ck + dm); D.t = D.t.map((t, i) => { const e = TOU[i].t[D.m[i]]; return e + (t - e) * exp(-dm / TAU); }); if (!run()) D.t = D.t.map((t, i) => abs(t - TOU[i].t[D.m[i]]) < .3 ? TOU[i].t[D.m[i]] : t); };
  const err = (on, m) => { $('.err').hidden = !on; if (on) $('.err output').textContent = m; };
  let mieru = true; const obi = () => $('.obi').classList.toggle('on', S.has('move') && !!D.t0 && !mieru && !D.sent);   // 温度の数が見えない時だけ、上に付いてくる
  S.seen('.su1', (v) => { mieru = v; obi(); });
  const live = () => S.has('move') && !S.still;
  S.loop((dt) => { if (!run() || !live()) return; clock += dt; step(dt * SOKU); all(); if (!run()) tell(); });
  const tell = () => S.say(`${jikoku(D.ck)}。${D.t.map((t, i) => `${i + 1}号棟${t.toFixed(1)}度、${YO[jotai(t)]}`).join('。')}`);
  const sp = TOU.map((_, i) => S.spring({ x:D.m[i] / 2, hz:.9, z:.85 }, (v) => { st.mado[i] = v; if (FT[i]) drawMado(i); }));
  const go = () => { D.end = D.ck + MACHI; if (!live()){ step(MACHI); all(); tell(); } };
  const paint = () => { $$('.tsu input').forEach((r) => { r.checked = +r.value === D.m[+r.dataset.i]; }); $('.mae').hidden = D.sent; $('.ato').hidden = !D.sent; FS.forEach((f) => { f.disabled = D.sent; }); obi(); };
  $$('fieldset').forEach((f, i) => f.querySelectorAll('input').forEach((r) => { r.dataset.i = i; }));
  S.on('.tsu input', 'change', (ev) => { const i = +ev.target.dataset.i; D.t0 = [...D.t]; D.m[i] = +ev.target.value; err(false); sp[i].to(D.m[i] / 2); go(); all(); obi(); });
  const check = () => { const h = who('hot'), c = who('cold'); if (!h.length && !c.length && !ugoki().length) return true; if (!h.length && !c.length){ err(true, `${names(ugoki())}の温度が、まだ動いています。落ち着くまで待ってください。`); return false; } err(true, h.length ? `${names(h)}が、まだ暑いままです。天窓をあけて、25℃より下がるまで待ってください。` : `${names(c)}が、冷えすぎています。天窓をしめて、18℃より上がるまで待ってください。`); return false; };
  S.on('form', 'submit', (ev) => { ev.preventDefault(); if (!S.has('done')){ VD.toast('記録した後の画面は、段階6で足します'); return; }
    if (!check()){ const b = [...who('hot'), ...who('cold'), ...ugoki()][0]; $$('fieldset')[b].querySelector('input:checked').focus({ preventScroll:true }); topOf(S, '.err'); return; }
    rec(); $('.ato').focus({ preventScroll:true }); topOf(S, '.ato'); });
  const rec = () => { D.end = D.ck; D.sent = true; $('.ok').textContent = `${jikoku(D.ck)}　見回りを記録しました。`; $('.ato ul').innerHTML = D.t.map((t, i) => `<li><span>${i + 1}号棟</span><b>${t.toFixed(1)}℃</b><small>天窓：${['閉', '半分', '全開'][D.m[i]]}</small></li>`).join(''); paint(); };
  S.on('.back', 'click', () => { D.sent = false; paint(); $('.go').focus({ preventScroll:true }); });
  const reset = () => { Object.assign(D, { t:TOU.map((h) => h.t[h.m]), m:TOU.map((h) => h.m), t0:null, ck:790, end:0, sent:false }); sp.forEach((p, i) => p.set(D.m[i] / 2)); err(false); paint(); all(); };
  S.play = () => { reset(); D.t0 = [...D.t]; D.m[1] = 1; sp[1].to(.5); paint(); go(); all(); };
  S.over = () => { reset(); D.t0 = [...D.t]; D.m[1] = 2; sp[1].to(1); paint(); go(); all(); };
  S.check = () => { reset(); check(); }; S.reset = reset; S.rec = () => { reset(); D.m[1] = 1; sp[1].set(.5); D.t[1] = TOU[1].t[1]; D.ck += MACHI; all(); rec(); };
  S.onStep(() => { err(false); if (D.sent && !S.has('done')){ D.sent = false; paint(); } if (!S.has('move') && run()){ step(D.end - D.ck); all(); } });
  paint(); all();
}

const H_NAKA = [
  ['上', '「[[ひなた農園　いちごハウス]]」、見出し、「空気の高さが、温度です。昼は、18と25の線の間が目安。」。右に時刻「13:10」「2月16日（火）晴れ」「外は12℃」'],
  ['見出しの文', '「2号棟が、暑すぎます。」「2号棟が、下がっています。」「2号棟が、冷えすぎです。」「3棟とも、ちょうどよい。」を、温度で替える'],
  ['天窓を「閉める・半分・全開」にした時に、落ち着く温度', ['[[1号棟　29.6・22.4・16.8℃（はじめは半分）]]', '[[2号棟　31.4・23.6・17.2℃（はじめは閉める）]]', '[[3号棟　20.8・16.2・14.0℃（はじめは閉める）]]']],
  ['計算', '落ち着く温度との差が、5分ごとに約0.37倍（eの−1乗）になる。25分で止める'],
  ['空気の中', '温度（小数1けた）と「暑すぎ・ちょうどよい・冷えすぎ」'],
  ['地面の下', '棟ごとに「1号棟の天窓」とラジオボタン3つ。その下に、次にする事の1文と、ボタン「見回りを記録する」'],
  ['いちばん下', '「天窓を変えると、1秒で4分ずつ進みます。」「3号棟は、日よけの幕を張っているので、低めです。」「農園も温度も、架空です。栽培の判断には使えません。」'],
  ['大きさ', '0℃から40℃まで290px（スマホ250px）。スマホでも3棟は横並びのまま、天窓のボタンだけ縦に積む'],
];
const H_MOJI = [
  ['温度', '64px（スマホ27px）。空気の上の面の、すぐ下。まん中にそろえる'],
  ['見出し', '太さ900の42px（スマホは32pxで、「、」の後で折って2行）'],
  ['時刻', '34px（スマホ26px）'],
  ['目もり', '18と25だけ19px（スマホ14px）、0・10・30・40は13px（スマホ11px）'],
  ['ボタン', '「見回りを記録する」18px、天窓14px（スマホ13px）'],
];
const H_IRO = [
  ['空', 'くすんだ桃色 #e8d2cd。文字と線は #3a1e21。ハウスの中は #fdf8f5'],
  ['25℃より上', '上から #c81f30・#e0605f・#ef9f98・#f8cfc7'],
  ['18〜25℃', '上から #23693e・#6fa57a・#adcdae・#d8e7d3'],
  ['18℃より下', '上から #4d6272・#8a9ca8・#b9c6cd・#dbe2e4'],
  ['しまの厚み', '上から102・46・40px（スマホ64・34・28px）、残りが4段目'],
  ['地面', '深い緑 #1b4a2e。選んだ天窓と主ボタンは白'],
];
const H_E = [
  ['屋根', '白い太さ7pxの線（スマホ4px）。20℃の高さから上が丸い屋根。となりの棟とは、谷のといでつながる'],
  ['天窓', '屋根の右側、てっぺんから62%までが1枚の戸。軸は黒い丸。軸の下から、太い筒と細い棒が戸をささえる'],
  ['いちご', '1棟に2株。足の付いた白いとい、3枚ずつの葉、白い花2つ、赤い実4つ'],
  ['3号棟の幕', '屋根のすぐ内側に、黒い点線。すぐ下に「日よけの幕」の字'],
];
const H_UGOKI = [
  ['天窓', '半分は22度、全開は44度。1秒に0.9回・減衰比0.85のばねで、重く開く'],
  ['逃げる空気', '7本の、うすい赤のゆらぐ線。上へのびながら消え、落ち着く温度に近いほど、短くうすい'],
  ['時間', '1秒で4分。時刻・空気の高さ・数を、同じ計算で動かす'],
  ['はじめの高さ', '赤い点線で残し、すき間に「−7.8℃」のように書く'],
  ['上の帯', '高さ40px。3棟の温度を、棟と同じ横の位置に'],
];
const H_SIAGE = [
  ['まだ暑い時', '「2号棟が、まだ暑いままです。天窓をあけて、25℃より下がるまで待ってください。」'],
  ['冷えすぎの時', '「2号棟が、冷えすぎています。天窓をしめて、18℃より上がるまで待ってください。」'],
  ['まだ動いている時', '「2号棟の温度が、まだ動いています。落ち着くまで待ってください。」'],
  ['知らせの形', '白い地に、赤 #a5101f の文字と左の太い線'],
  ['いま変える棟', '天窓の3つを、黄色 #ffd34d の枠でかこむ。入ったら消える'],
  ['記録した後', '「13:35　見回りを記録しました。」、棟ごとの温度と天窓、ボタン「見回りにもどる」。天窓は止める'],
];
const H_NERAI = '[[いちごハウス3棟]]の断面図を、そのまま大きな温度計に見立てます。地面が0℃、屋根のてっぺんが40℃で、棟の中を下から満たす空気の高さが、いまの温度です。';
IT.house = XS.item({
  cls:'mx-x-data-house', name:'いちごハウスの見守り：暑すぎる棟の天窓をあけると、熱い空気が逃げて、温度が下がる', en:'Greenhouse Watch',
  head:['いちごハウスの見守り', '暑すぎる棟を見つけ、天窓をあけて、下がるのを確かめる'],
  kata:['[[見守る物]]の断面を、そのまま[[計器]]に見立てる。中を満たす高さが、いまの[[数]]。', '[[ちょうどよい範囲]]の線を、全部の[[物]]に1本で通し、はみ出した物を見つけさせる。', 'なおすボタンは、その[[物]]のま下に置く。押すと[[原因]]が動き、[[数]]が追いかけて変わる。', '変える前の高さを点線で残し、すき間に[[変わった数（−7.8℃）]]を書く。範囲に入ったら、記録できる。'],
  tags:['見守り', '温度', '断面図', '記録'],
  desc:'3棟のいちごハウスを見回る画面です。ハウスの形がそのまま温度計で、棟の中を満たす空気の高さが、いまの温度です。25℃の線をこえた2号棟だけが赤く、天窓をあけると、熱い空気が、ゆらゆらと逃げ、空気の高さと数がいっしょに下がります。あけすぎると、こんどは冷えすぎます。3棟とも線の間に入ったら、見回りを記録します。',
  html:houseHTML, build:house,
  steps:[
    { id:'frame', now:'ハウスを温度計に見立て、棟のま下に、その棟の天窓を置いた。', facts:H_NAKA,
      ask:H_NERAI + '[[18℃と25℃]]の線を3棟に通して引き、線の間ならちょうどよいと、見くらべられるようにします。どの棟も、ま下の地面に、その棟の[[天窓]]のボタンを置きます。まず骨組みだけを作ってください。ハウスは名前を書いた四角、空気は灰色の四角、ほかは線と14pxの文字です。計算は、もう動かします。',
      mine:'ハウス＝見守る物を、横から切った形（水そう、荷物の箱、部屋）。空気の高さ＝いまの数。天窓＝その数を変えられる物。',
      uses:[['dataviz/dashboard', '小さなグラフを並べる', '3棟とも同じ0〜40℃の目もりで並べたので、高さだけで見くらべられます。', '.so'],
        ['dataviz/dashboard', 'しきい値とアラート', '18℃と25℃の線をこえたら、見出しの文が替わります。', '.sen']] },
    { id:'type', now:'温度の数を、空気の上の面にぶら下げた。数の高さも、温度になる。', facts:H_MOJI,
      ask:'いちばん知りたい[[いまの温度]]を、空気の上の面にぶら下げ、数の高さだけでも、暑い棟が分かるようにします。はなれた所に説明を作らず、[[温度]]は、その場所に直接書きます。線が数の上を通る時は、数のまわりだけ線を切ります。次に大きいのは、どの棟がどうなのかを言い切る見出しです。数字は、計器のように見まちがえにくい B612、ほかは Noto Sans JP にしてください。',
      mine:'温度＝いちばん知りたい数。その数が表す場所に、直接置く。',
      uses:[['dataviz/basic', '直接ラベル', '温度を、空気の高さの所へ直接書きました。目が行き来しません。', '.su'],
        ['color-typography/typo', 'ジャンプ率', '温度は、まわりの文字の約4.6倍。画面に3つだけの、大きな数です。', '.do']] },
    { id:'color', now:'線をこえた棟だけが赤い。ほかは葉の緑で、しずかに見せる。', facts:H_IRO,
      ask:'[[くすんだ桃色の空]]の中で、[[暑すぎる棟]]の1つだけが、赤く目に飛びこむ画面にします。線の間に入っている棟は葉の緑、冷えすぎは青みの灰色です。空気は上ほど濃い4段のしまにして、数はいちばん濃い段に、白でのせます。地面から下は深い緑にし、天窓のボタンがならぶ所と空を、はっきり分けてください。',
      mine:'赤＝手を打つ物、1つだけ。緑＝そのままでよい物。題材の色（葉、水、木）から選ぶ。',
      uses:[['dataviz/rules', '1つだけ強調する', '赤い大きな面は、線をこえた棟だけ。先に見る所が、すぐ決まります。', '.so[data-j=hot]'],
        ['accessibility/color', '色だけで伝えない', '線より上にある高さと、「暑すぎ」の言葉でも分かります。', '.yo']] },
    { id:'art', now:'四角が、丸い屋根のハウスに。空気は、屋根の形に切り取られる。', facts:H_E,
      ask:'四角を、つながった3つの[[ハウスの断面]]に替え、あたたかい空気が本当に中にたまって見えるようにします。空気のしまは、屋根の形で切り取ってください。その手前に、高い棚に植えた[[いちご]]を置きます。[[天窓]]は、屋根の右側がそのまま開く1枚の戸で、軸の下の筒から出た棒がささえます。天窓のボタンの中にも、閉めた形・半分・全開の、同じ屋根の小さな絵を入れます。',
      mine:'いちご＝守りたい物。天窓＝動かせる部品。ボタンの絵は、その部品の小さな写し。',
      uses:[['motion-machines/ui', '油圧で押し開くアコーディオン', '筒から棒がのびて重い物を押す、というつくりを、天窓のささえに使いました。', '.tutu']] },
    { id:'move', now:'天窓が開き、熱い空気が逃げ、数が追いかけて下がる。', facts:H_UGOKI, at:'.su1', show:(S) => S.play(),
      ask:'天窓をあけると、[[あたたかい空気]]が逃げて温度が下がるのを、目で確かめられる画面にします。棒がのびて天窓が持ち上がり、すき間から、うすい空気の線がゆらいで昇り、空気の高さと数がいっしょに下がる順です。はじめは速く、だんだんゆっくり。25℃の線を切ったら、赤から緑へ替えます。変えた棟だけを動かし、はじめの高さは点線で残してください。温度の数が画面の外にある間だけ、上に小さな帯を出します。',
      mine:'原因（天窓）→ 逃げる物 → 数、の順に動かす。表の「時間」は、本当は何分かかる事を、何秒で見せるかに書きかえる。',
      tries:[['もう一度動かす', (S) => S.play()], ['あけすぎてみる', (S) => S.over()]],
      uses:[['motion/play-css', 'コーヒーの湯気', 'うすい縦の線が、少しずつずれて、ゆれながら昇って消える所を、逃げる空気に使いました。', '.zu'],
        ['motion-math/interp', '指数関数的な減衰', '落ち着く温度との差が、同じ時間ごとに同じ割合でへります。だから、だんだんゆっくりになります。', '.su1']] },
    { id:'done', now:'線の外の棟が残っていたら、記録できない。', facts:H_SIAGE, open:(S) => S.check(),
      ask:'[[暑い棟]]を残したまま、見回りを終えてしまわない画面にします。線の外の棟があるのにボタンを押したら、記録せずに、どの棟を、どうして、いつまで待つのかを、ボタンのすぐ下に文で出してください。あけすぎて冷えた時も同じです。いま変える棟の天窓は、枠でかこみます。全部が線の間に入って記録したら、地面の下だけを、時刻と3棟の温度の控えに替えます。',
      mine:'控え＝次の人が見て分かる物。いつ・どれが・いくつで・何をしたか。',
      changes:[['変える棟', 'fieldset[data-j=hot]', '黄色の枠', (S) => S.reset()], ['まちがいの知らせ', '.err', 'どの棟を、どうするか', (S) => S.check()], ['記録の控え', '.ato', '時刻と、3棟の温度', (S) => S.rec()]],
      tries:[['暑いまま記録', (S) => S.check(), '.err']],
      uses:[['ux-writing/errors', 'エラーの3要素', 'どの棟が、なぜだめで、どうすればよいかを、1つの知らせに入れました。', '.err']] },
  ],
  fixes:[
    ['数字のカードが3枚と、丸いメーターが並ぶ、よくある管理画面になった。', 'カードと丸いメーターを使わないでください。[[ハウス3棟の断面図]]を横につなげて画面いっぱいに描き、中を満たす空気の高さで[[温度]]を表します。[[18℃と25℃]]の線は、3棟に1本で通します。'],
    ['天窓を押したとたんに数が替わり、本当に下がったのか分からない。', '数だけを替えないでください。天窓が開く、空気が逃げる、空気の高さと数が下がる、の順に、約6秒かけて見せます。はじめの高さは点線で残し、下がった分を「−7.8℃」のように書いてください。'],
  ],
  recipe:[['目もり', '地面が0℃、屋根のてっぺんが40℃。290px（スマホ250px）'], ['温度の動き', '1秒で4分。差が5分ごとに約0.37倍'], ['天窓', '半分22度、全開44度。1秒に0.9回・減衰比0.85'], ['しまの厚み', '102・46・40px、残り'], ['色', '桃 #e8d2cd、赤 #c81f30、緑 #23693e、地面 #1b4a2e'], ['線', '18℃と25℃。3棟に1本で通す']],
  reduce:'天窓・空気・温度は、25分後の形へすぐ替わります。はじめの高さの点線と、下がった分の数は、同じように出ます。',
  prompt:`${H_NERAI}[[18℃と25℃]]の線の間なら、ちょうどよい温度です。暑すぎる棟を見つけ、天窓をあけ、下がるのを確かめて記録する、[[農園（架空）]]の見守りの画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：3棟を横につなげ、画面の左右いっぱいに置く。2本の線は3棟に通す。地面から下は1枚の濃い面にして、どの棟も、そのま下に天窓のボタンを置く。いちばん下で記録する。
・数：温度は、空気の上の面のすぐ下に、白く大きく書く。面が下がれば、数もいっしょに下がる。
・動き：棒がのびて天窓が持ち上がる → すき間から、うすい空気の線がゆらいで昇る → 空気の高さと数が、はじめは速く、だんだんゆっくり下がる。動くのは、変えた棟だけ。
・終わり方：線の外の棟が残っていたら、記録せずに、どの棟をどうするかをボタンの下に出す。全部入ったら記録して、地面の下だけを控えに替える。
・入れない物：数字のカード、丸いメーター、左のメニュー、暗い背景に光る線。
【中身】
${XS.list(H_NAKA)}
【文字】数字は B612、ほかは Noto Sans JP。本文14px
${XS.list(H_MOJI)}
【色】
${XS.list(H_IRO)}
【絵】SVG で描く
${XS.list(H_E)}
【動き】
${XS.list(H_UGOKI)}
【状態】
${XS.list(H_SIAGE)}`,
  code:`<!-- このまま .html として保存すると動く。1棟だけの、いちばん小さい形 -->
<svg viewBox="0 0 300 260" width="300">
  <defs><clipPath id="ie"><path d="M20 240V120Q60 20 150 20Q240 20 280 120V240Z"/></clipPath></defs>
  <rect width="300" height="260" fill="#e8d2cd"/>
  <g clip-path="url(#ie)"><rect width="300" height="260" fill="#fdf8f5"/><rect id="kuki" x="0" width="300" height="260" fill="#c81f30"/></g>
  <path d="M0 102.500H300" stroke="#3a1e21"/>
  <path d="M20 240V120Q60 20 150 20" fill="none" stroke="#fff" stroke-width="7"/><path d="M243 60Q268 85 280 120V240" fill="none" stroke="#fff" stroke-width="7"/>
  <path id="mado" d="M150 20Q206 20 243 60" fill="none" stroke="#fff" stroke-width="7"/>
  <text id="su" x="150" text-anchor="middle" font-size="44" font-weight="700" fill="#fff"></text>
</svg>
<label><input type="checkbox" id="ake"> 天窓を半分あける</label>
<script>
let ondo = 31.4, kaku = 0;            // いまの温度、天窓の角度
const TAU = 5, SOKU = 4;              // 差が約0.37倍になるまでの分、1秒で進む分
let mae = 0;
requestAnimationFrame(function frame(ima){
  const dt = Math.min(.05, (ima - mae) / 1000); mae = ima;
  const saki = ake.checked ? 23.6 : 31.4;                    // 落ち着く温度
  ondo = saki + (ondo - saki) * Math.exp(-dt * SOKU / TAU);  // 差が、同じ割合でへる
  kaku += ((ake.checked ? -22 : 0) - kaku) * (1 - Math.exp(-dt * 4));
  const y = 240 - ondo / 40 * 220;                           // 0℃が地面、40℃がてっぺん
  kuki.setAttribute('y', y); kuki.setAttribute('fill', ondo > 25 ? '#c81f30' : '#23693e');
  su.setAttribute('y', y + 46); su.textContent = ondo.toFixed(1) + '℃';
  mado.setAttribute('transform', 'rotate(' + kaku + ' 150 20)');
  requestAnimationFrame(frame);
});
</script>`,
});

/* ---------- パン屋の売れゆき ---------- 売り場の棚が、そのまま時間割。パンは「売れる予想の時刻」のますに並び、足りない分は、あいた輪になる */
const PAN = [   // 名前, 15分ごとの売れる予想（10:30〜12:00）, いまの残り
  { n:'カレーパン', y:[2, 3, 3, 4, 5, 5], z:13 }, { n:'クロワッサン', y:[3, 3, 4, 4, 3, 3], z:16 },
  { n:'あんパン', y:[2, 2, 2, 3, 3, 2], z:18 }, { n:'メロンパン', y:[2, 2, 3, 3, 4, 3], z:19 }];
const MAI = 6, KAMA = 3, JI = [630, 645, 660, 675, 690, 705], HAYA = 5;   // 1枚＝6個、窯のあき、時刻の目もり、早送りの秒数
PAN.forEach((p) => { p.f = p.y.reduce((a, b) => a + b, 0); p.s = p.y.flatMap((n, b) => Array.from({ length:n }, (_, k) => ({ b, k, n, t:630 + 15 * (b + (k + .5) / n), t0:630 + 15 * (b + k / n) }))); });
const KAMI = 'M' + pts(Array.from({ length:96 }, (_, i) => { const a = i / 48 * PI, q = 18.6 + 1.1 * cos(a * 16); return [q * cos(a), q * sin(a)]; })) + 'Z';   // 焼き紙（ふちが波形の丸）
const PANE = [   // 上から見たパン。中心が 0,0、半径およそ18
  () => { const r = rng(5); let d = ''; for (let i = 0; i < 26; i++){ const a = r() * 6.28, q = Math.sqrt(r()); d += `<circle cx="${N(cos(a) * q * 15)}" cy="${N(sin(a) * q * 9.500)}" r="${N(.7 + r() * .7)}"/>`; } return `<g transform="rotate(-22)"><ellipse class="k3" rx="18.500" ry="13"/><ellipse class="k2" rx="16.500" ry="10.500" cy="-1"/><g class="k1">${d}</g></g>`; },
  () => [-2, 2, -1, 1, 0].map((i) => { const a = i * 34 * PI / 180, k = abs(i); return `<g transform="translate(${N(sin(a) * 13.500)} ${N(8.500 - cos(a) * 12.500)}) rotate(${i * 34})"><ellipse class="k3" rx="${[8.6, 7, 4.8][k]}" ry="${[10.5, 9, 6.5][k]}"/><ellipse class="k1" rx="${[4.2, 3.2, 1.8][k]}" ry="${[8, 6.6, 4.4][k]}" cx="${i > 0 ? -1.5 : i < 0 ? 1.5 : 0}"/></g>`; }).join(''),
  () => `<circle class="k3" r="17"/><circle class="k2" r="14.500" cy="-.8"/><path class="hi" d="M-10 -6A12 12 0 0 1 -2 -11.500"/><g class="goma">${[[0, 0], [3, -2], [-3, 1], [1, 3], [-1, -3], [4, 1.5], [-4, -2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9"/>`).join('')}</g>`,
  () => `<circle class="k3 m3" r="17.500"/><circle class="m2" r="15.500" cy="-.6"/><path class="ami" d="M-13 -8L8 13M-7 -13L13 7M-15 1L-1 15M13 -8L-8 13M7 -13L-13 7M15 1L1 15"/>`,
];
const panHTML = `
  <header class="na" data-box><p class="mise"><b>くぬぎベーカリー</b><span>10月14日（木）　いま10:30</span></p><h3><output></output></h3><p class="imi">パンは、売れそうな時刻のますに並んでいます。輪は、足りないパンです。</p></header>
  <div class="tana">
    <div class="ji"><button type="button" class="haya"><output></output></button><div class="me" aria-hidden="true">${JI.map((t) => `<span${t === 675 ? ' class="yaki"><i>焼き上がり</i>' : '>'}${jikoku(t)}</span>`).join('')}<span class="noon"><b>正午</b></span><span class="ato2">のこる</span></div></div>
    <ul>${PAN.map((p, i) => `<li><div class="nm"><h5>${p.n}</h5><p>残り<b>${p.z}</b>個</p></div>
      <div class="ban"><div class="e" data-pic="${p.n}"></div><output class="fuda" hidden></output><div class="ima" aria-hidden="true">${i ? '' : '<output></output>'}</div></div>
      <div class="su"><p class="kek"><output></output></p><div class="st" role="group" aria-label="${p.n}を、追加で焼く枚数"><button type="button" class="he" data-i="${i}" aria-label="${p.n}を1枚へらす">−</button><p><output></output></p><button type="button" class="fu" data-i="${i}" aria-label="${p.n}を1枚ふやす">＋</button></div></div></li>`).join('')}</ul>
  </div>
  <form novalidate data-box>
    <div class="mae"><div class="kama"><p><output></output></p><div class="e2" data-pic="窯" aria-hidden="true"></div><small>天板1枚で6個。いま入れると、11:15に焼き上がり。</small></div><div class="osu"><button type="submit" class="go"><output></output></button><p class="err" hidden><output></output></p></div></div>
    <div class="ato" hidden tabindex="-1"><p class="ok">窯に、たのみました。</p><ul></ul><p class="itu">11:15に、焼き上がります。</p><button type="button" class="back">枚数を直す</button></div>
  </form>
  <footer data-box><p>店も数も、架空です。1ます15分、1人1個で数えています。予想は、木曜の平均という設定です。</p></footer>`;

function pan(S){
  font('Dela+Gothic+One');
  const { $, $$, w, nar, data } = S, D = data.k ? data : Object.assign(data, { k:[0, 0, 0, 0], sent:false, ima:630, ok2:false });
  const TL = nar ? 10 : 176, TR = nar ? 10 : 190, tw = w - TL - TR, cw = tw / 7, yoko = 2, tate = 3, bw = min((cw - (nar ? 1 : 6)) / yoko, 42), bh = bw * .94, th = tate * bh + (nar ? 16 : 28), sc = bw / 38.5;
  S.root.style.setProperty('--tl', TL + 'px'); S.root.style.setProperty('--tr', TR + 'px'); S.root.style.setProperty('--cw', cw + 'px'); S.root.style.setProperty('--th', th + 'px');
  ids(S, 'p');
  const E = $$('.ban .e'), KE = $$('.kek output'), MA = $$('.st output'), TA = $$('.fuda'), LI = $$('.tana li'), IM = $$('.ima'), fu1 = $('.ima output');
  const at = (b, k) => [b * cw + (cw - yoko * bw) / 2 + (k % yoko + .5) * bw, th - (nar ? 5 : 9) - (floor(k / yoko) + .5) * bh];   // 手前（下）から積む
  const gu = PAN.map((p, i) => {   // 1つのパン ＝ 1つの g。予想のます＋「のこる」のます5つ
    const n = p.f + 6, body = PANE[i]();
    E[i].innerHTML = `<svg viewBox="0 0 ${tw} ${th}" width="${tw}" height="${th}" aria-hidden="true"><rect class="oku" x="${N(6 * cw)}" width="${N(cw)}" height="${N(th)}"/><path class="hiru" d="M${N(6 * cw)} 0V${N(th)}"/><path class="mizo" d="${[1, 2, 3, 4, 5].map((b) => `M${N(b * cw)} ${nar ? 5 : 8}V${N(th - (nar ? 5 : 8))}`).join('')}"/>${Array.from({ length:n }, (_, s) => { const z = s < p.f, [x, y] = z ? at(p.s[s].b, p.s[s].k) : at(6, s - p.f); return `<g class="wa" transform="translate(${N(x)} ${N(y)}) scale(${N(sc * 100) / 100})">${z ? '<circle class="ana" r="15"/><path class="batu" d="M-6 -6L6 6M6 -6L-6 6"/><path class="kuzu" d="M-6 3h.1M4 -4h.1M7 5h.1M-3 -7h.1"/>' : ''}<g class="pn"><path class="kami" d="${KAMI}"/>${body}<g class="nama">${body}</g></g></g>`; }).join('')}<text class="puls" x="${N(6 * cw + cw / 2)}" y="${N(nar ? 20 : 38)}"></text></svg>`;
    return [...E[i].querySelectorAll('.wa')].map((g) => ({ g, pn:g.querySelector('.pn'), nama:g.querySelector('.nama') }));
  });
  const $p = (i) => { const p = PAN[i], a = p.z + D.k[i] * MAI, d = a - p.f; return { a, d, uri:d < 0 ? p.s[a].t0 : 0 }; };
  const zan = () => KAMA - D.k.reduce((a, b) => a + b, 0);
  // 1つの棚を、いまの枚数と時刻で塗り直す
  function shelf(i){
    const p = PAN[i], { a, d } = $p(i), over = max(0, d);
    gu[i].forEach((o, s) => { const z = s < p.f, has = z ? s < a : s - p.f < min(over, over > 6 ? 3 : 6), tuika = z ? s >= p.z : p.f + (s - p.f) >= p.z, past = z && D.ima > p.s[s].t;
      o.g.classList.toggle('aru', has && !past); o.g.classList.toggle('add', has && tuika); o.g.classList.toggle('nai', !has && z); o.g.classList.toggle('past', past); if (!z) o.g.style.display = has ? '' : 'none'; });
    E[i].querySelector('.puls').textContent = over > 6 ? '＋' + (over - 3) : '';
    TA[i].hidden = d >= 0; if (d < 0){ const s = p.s[a]; TA[i].textContent = jikoku(s.t0) + ' 売り切れ'; const x = (s.t0 - 630) / 15 * cw; TA[i].style.left = N(x) + 'px'; TA[i].style.transform = `translateX(${N(-x / tw * 100)}%)`; }
    const kai = p.s.filter((s, j) => j >= a && s.t < D.ima).length; LI[i].dataset.j = d < 0 ? 'tari' : 'ok';
    KE[i].innerHTML = D.ima > 630 && kai ? `<b>${kai}</b>人が買えない` : d < 0 ? `<b>${-d}</b>個 足りない` : `<b>${d}</b>個 のこる`; MA[i].innerHTML = `<b>${D.k[i]}</b>枚`;
  }
  const tari = () => PAN.map((_, i) => i).filter((i) => $p(i).d < 0).sort((a, b) => $p(a).uri - $p(b).uri || $p(a).d - $p(b).d);   // 急ぐ順：先に売り切れる物、同じなら足りない数の多い物
  function paint(){
    PAN.forEach((_, i) => shelf(i)); const L = tari(), z = zan();
    const s = D.sent ? ['足す分を、', 'たのみました。'] : L.length ? ['昼までに、', `${PAN[L[0]].n}が`, `${-$p(L[0]).d}個足りない。`] : ['これで、', '昼まで', '足ります。']; const h = s.map((x) => `<span>${x}</span>`).join(''), o = $('h3 output'); if (o.innerHTML !== h) o.innerHTML = h;
    $('.kama output').innerHTML = `窯のあき、あと<b>${z}</b>枚`; $('.go output').textContent = z === KAMA ? '追加で焼く' : `${KAMA - z}枚を、窯に入れる`;
    $$('.fu').forEach((b) => b.setAttribute('aria-disabled', String(z <= 0 || !!D.sent))); $$('.he').forEach((b, i) => b.setAttribute('aria-disabled', String(!D.k[i] || !!D.sent)));
    const KI = $$('.e2 .ten'); KI.forEach((t, i) => t.classList.toggle('on', i < KAMA - z));
    $('.haya output').textContent = D.ima >= 720 ? '10:30にもどす' : '昼まで早送り'; $('.mae').hidden = D.sent; $('.ato').hidden = !D.sent; line();
  }
  const line = () => { IM.forEach((m) => { m.style.transform = `translateX(${N((D.ima - 630) / 15 * cw)}px)`; m.classList.toggle('on', D.ima > 630); }); const t = jikoku(D.ima); if (fu1.textContent !== t) fu1.textContent = t; };   // 線は、棚の中だけ
  $('.e2').innerHTML = `<svg viewBox="0 0 220 64" width="220" height="64"><path class="soto" d="M4 62V26Q4 4 30 4H190Q216 4 216 26V62Z"/>${[0, 1, 2].map((i) => `<g class="ten" transform="translate(${20 + i * 62} 18)"><rect class="ita" width="56" height="36" rx="3"/>${[0, 1, 2, 3, 4, 5].map((k) => `<circle cx="${12 + k % 3 * 16}" cy="${11 + floor(k / 3) * 15}" r="5.500"/>`).join('')}</g>`).join('')}</svg>`;
  /* 動き1：ふやすと、生地が右の窯のほうから入ってきて、輪にはまり、焼き色が付く */
  let stopA = null, stopH = null;
  function hairu(i, from, to){
    if (stopA) stopA(); const L = []; const p = PAN[i]; gu[i].forEach((o, s) => { const n = s < p.f ? s : s; if (n >= from && n < to && (s < p.f || o.g.style.display !== 'none')) L.push(o); });
    const T = .5 + L.length * .05 + .5;
    stopA = S.tween(T, (k) => { const t = k * T; L.forEach((o, j) => { const u = clamp((t - j * .05) / .5), q = clamp((t - j * .05 - .42) / .5); o.pn.style.transform = u >= 1 && q >= 1 ? '' : `translate(${N((1 - ease.outCubic(u)) * (nar ? 260 : 330))}px, 0) scale(${N((.62 + .38 * ease.outBack(q)) * 100) / 100})`; o.nama.style.opacity = 1 - q; }); }, ease.linear);
  }
  const add = (i, d) => { if (D.sent || (d > 0 && zan() <= 0) || D.k[i] + d < 0) return false; tome(); const a = PAN[i].z + D.k[i] * MAI; if (stopA) stopA(); D.k[i] += d; D.ima = 630; D.ok2 = false; err(false); paint(); if (d > 0) hairu(i, a, a + MAI); const r = $p(i); S.say(`${PAN[i].n}、追加${D.k[i]}枚。昼に${r.d < 0 ? -r.d + '個足りません' : r.d + '個のこります'}。窯のあきは${zan()}枚`); return true; };
  /* 動き2：早送り。線が通った所のパンだけが、売れて消える */
  const tome = () => { if (stopH){ const f = stopH; stopH = null; f(); } };
  const haya = () => { if (D.ima >= 720 || stopH){ tome(); D.ima = 630; paint(); return; } const last = {}; if (stopA) stopA(); stopH = S.tween(HAYA, (k) => { D.ima = 630 + 90 * k; PAN.forEach((_, i) => { const n = PAN[i].s.filter((s) => s.t < D.ima).length; if (last[i] !== n){ last[i] = n; shelf(i); } }); line(); if (k >= 1){ stopH = null; D.ima = 720; paint(); const m = tari(); S.say(m.length ? m.map((i) => `${PAN[i].n}は${jikoku($p(i).uri)}に売り切れ、${-$p(i).d}人が買えません`).join('。') : '昼まで、どのパンも足りました'); } }, ease.linear); if (!S.has('move') || S.still) stopH = null; };
  const err = (on, m) => { $('.err').hidden = !on; if (on) $('.err output').textContent = m; };
  const nani = (L) => L.map((i) => `${PAN[i].n}${-$p(i).d}個`).join('と');
  const check = () => { const L = tari(), m = KAMA - zan(); if (!m){ err(true, `まだ、1枚も選んでいません。足りないのは、${nani(L)}です。`); return false; } if (L.length && !D.ok2){ D.ok2 = true; err(true, `${nani(L)}が、足りないままです。それでも焼くなら、もう一度押してください。`); return false; } return true; };
  const okuru = () => { tome(); D.sent = true; D.ima = 630; err(false); $('.ato ul').innerHTML = D.k.map((k, i) => k ? `<li><span>${PAN[i].n}</span><b>${k}枚</b><small>${k * MAI}個</small></li>` : '').join(''); paint(); };
  S.on('.fu', 'click', (e) => add(+e.currentTarget.dataset.i, 1)); S.on('.he', 'click', (e) => add(+e.currentTarget.dataset.i, -1)); S.on('.haya', 'click', haya);
  S.on('form', 'submit', (e) => { e.preventDefault(); if (!S.has('done')){ VD.toast('たのんだ後の画面は、段階6で足します'); return; } if (!check()){ topOf(S, '.err'); return; } okuru(); $('.ato').focus({ preventScroll:true }); topOf(S, '.ato'); });
  S.on('.back', 'click', () => { D.sent = false; paint(); $('.go').focus({ preventScroll:true }); });
  const reset = () => { tome(); if (stopA) stopA(); Object.assign(D, { k:[0, 0, 0, 0], sent:false, ima:630, ok2:false }); err(false); paint(); };
  S.reset = reset; S.play = () => { reset(); add(0, 1); }; S.haya = () => { reset(); haya(); }; S.check = () => { reset(); check(); }; S.ippai = () => { reset(); add(0, 1); if (stopA) stopA(); add(0, 1); if (stopA) stopA(); add(1, 1); if (stopA) stopA(); }; S.rec = () => { S.ippai(); okuru(); };
  S.onStep(() => { tome(); if (stopA) stopA(); err(false); if (D.sent && !S.has('done')) D.sent = false; D.ima = 630; paint(); });
  paint();
}
const P_NERAI = '[[パン屋の売り場の棚]]を真上から見た絵を、そのまま10:30から正午までの時間割に見立てます。[[パン]]は、売れそうな時刻のますに1個ずつ並べます。パンの切れた所が、売り切れる時刻です。';
const P_NAKA = [
  ['上', '「[[くぬぎベーカリー]]」「10月14日（木）　いま10:30」、見出し「昼までに、カレーパンが9個足りない。」、「パンは、売れそうな時刻のますに並んでいます。輪は、足りないパンです。」'],
  ['見出しの決まり', '足りないパンのうち、いちばん先に売り切れる物を言う。同じ時刻なら、足りない数の多い物。1枚足して順が替われば「昼までに、クロワッサンが4個足りない。」。全部足りたら「これで、昼まで足ります。」'],
  ['15分ごとに売れる予想と、いまの残り', ['[[カレーパン　2・3・3・4・5・5個、残り13]]', '[[クロワッサン　3・3・4・4・3・3個、残り16]]', '[[あんパン　2・2・2・3・3・2個、残り18]]', '[[メロンパン　2・2・3・3・4・3個、残り19]]']],
  ['1つの棚', '左に名前と残り。まん中に時間のます6つと、正午の線の先に「のこる」のます。右に「9個 足りない」か「4個 のこる」、「−　0枚　＋」'],
  ['ますの中', '横2個、下から3段まで。のこりが7個からは、3個と「＋4」のように書く'],
  ['売り切れる時刻', '1つのますの中では、同じ間をあけて売れると考える。カレーパンは13個めの次で11:33'],
  ['焼く決まり', '1枚で6個。窯のあきは3枚。いま入れると、11:15に焼き上がる'],
  ['時間の目もり', '15分ごと。11:15の上に「焼き上がり」。正午は大きく（スマホは10:30・11:15・正午だけ）'],
  ['棚の下', '窯の絵、「窯のあき、あと3枚」、ボタン「追加で焼く」（選ぶと「3枚を、窯に入れる」）'],
  ['いちばん下', '「店も数も、架空です。1ます15分、1人1個で数えています。予想は、木曜の平均という設定です。」'],
  ['スマホ', '棚は画面の幅いっぱい。名前と＋−は、棚のすぐ上へ'],
];
const P_MOJI = [
  ['見出し', 'Dela Gothic One 44px（スマホ29px、3行）'],
  ['足りない数', 'Dela Gothic One 34px（スマホ24px）'],
  ['名前・残り・枚数', 'Dela Gothic One 20・24・22px（スマホ17・15・22px）'],
  ['時刻', 'Noto Sans JP 太さ700の13px（スマホ11px）。「正午」だけ Dela Gothic One 17px（スマホ13px）'],
  ['売り切れの札', '太さ900の12.5px（スマホ11px）'],
];
const P_IRO = [
  ['地', 'クラフト紙の茶 #e6c99e。文字は、こげ茶に近い黒 #1d1713'],
  ['棚と、いちばん下の帯', '黒 #1d1713。「のこる」のますだけ #3b3029'],
  ['小麦色', '#eda93a。売り切れの札と、主ボタンだけ'],
  ['粉の白', '#fff8e8。足りない輪、正午の線、枚数の地'],
];
const P_E = [
  ['棚', 'パン1個は42pxまで。3段が入る高さの、角の丸い鉄板。ますの境は細い点線、正午は白い3pxの線'],
  ['カレーパン', 'ななめの、だ円。パン粉の粒'],
  ['クロワッサン', '三日月にならんだ5つの山'],
  ['あんパン', '丸に、つやの線と黒ごま7粒'],
  ['メロンパン', '黄色い丸に、ななめの格子'],
  ['足りないパン', '白い点線の輪。パンより少し小さい'],
  ['追加のパン', 'ふちが波形の、丸い焼き紙を敷く。前からあるパンと見分ける'],
  ['窯', '丸い天井の中に、天板3枚。選んだ分だけ、6個の丸が小麦色'],
];
const P_UGOKI = [
  ['追加のパン', '1個0.5秒、0.05秒ずつずらす。白い生地が右から入り、輪の上で止まってふくらみ、0.5秒で焼き色が付く'],
  ['早送り', '90分を5秒で、同じ速さ。白い縦の線が、4つの棚の中だけを通る。時刻の札は、いちばん上の棚の、下のふちに付く'],
  ['線が通ったます', 'パンは消えて、パンくずが残る。輪は×に替わる'],
  ['右の数', '線が輪を通るたびに「1人が買えない」「2人が…」とふえる'],
];
const P_SIAGE = [
  ['1枚も選んでいない時', '「まだ、1枚も選んでいません。足りないのは、カレーパン9個とクロワッサン4個です。」'],
  ['足りないまま押した時', '「クロワッサン4個が、足りないままです。それでも焼くなら、もう一度押してください。」'],
  ['押せない＋と−', 'ななめのしま。窯がいっぱいの時の＋、0枚の時の−'],
  ['知らせの形', '白い地に、赤 #9b1c0c の文字と左の太い線'],
  ['たのんだ後', '「窯に、たのみました。」、「カレーパン 2枚 12個」「クロワッサン 1枚 6個」、「11:15に、焼き上がります。」、ボタン「枚数を直す」'],
];
IT.pan = XS.item({
  cls:'mx-x-data-pan', name:'パン屋の売れゆき：棚のパンが時間割になり、売り切れる時刻と、焼く枚数が分かる', en:'Bakery Sellout Board',
  head:['パン屋の追加焼き', '昼までに足りなくなるパンを見つけ、追加で焼く枚数を決める'],
  kata:['[[物]]を置く場所を、[[時間]]のますに分ける。1個を、使われる時刻のますに1つずつ置く。', '[[物]]の切れた所に、その[[時刻]]の札を立てる。足りない分は、空いた輪で数だけ見せる。', 'ふやすボタンは、その列の右に置く。押すと、[[ふやした分]]が、輪の上へ1つずつはまる。', '[[使える数]]に上限を付け、残りをいつも見せる。足りないまま決める時は、1回だけ聞く。'],
  tags:['売れゆき', '予想', '時間割', '在庫'],
  desc:'パン屋で、昼までに足りなくなるパンを見つけ、追加で焼く枚数を決める画面です。黒い棚は15分ごとのますに分かれ、パンは、売れそうな時刻のますに並んでいます。パンの切れた所が、売り切れる時刻。白い点線の輪は、足りないパンです。＋を押すと、白い生地が1個ずつ輪にはまって焼き上がります。「昼まで早送り」を押すと、線が棚を通り、売り切れた後に買えない人の数がふえていきます。',
  html:panHTML, build:pan,
  steps:[
    { id:'frame', now:'売り場の棚を、15分ずつの時間割に見立てた。', facts:P_NAKA,
      ask:P_NERAI + 'その先にはパンの代わりに点線の輪を置き、足りない数を、数えられる形で見せます。どの棚も同じ時間割にして縦に4つ重ね、右はしに、その[[パン]]を焼く枚数の＋と−を置きます。まず骨組みだけを作ってください。棚は名前を書いた四角、ほかは線と14pxの文字です。計算は、もう動かします。',
      mine:'パン＝1個ずつ使われていく物（席、牛乳、レンタルの傘）。ます＝使われる時刻。',
      uses:[['dataviz/more', 'ワッフルチャート', '1個を1つの絵にして、ますに並べました。足りない数も、指で数えられます。', '.ban'],
        ['dataviz/choose', '時系列データ', '4つの棚は、同じ時間の目もり。縦に見れば、同じ時刻どうしをくらべられます。', '.me']] },
    { id:'type', now:'いちばん困る事を、太い字の見出しで言い切った。', facts:P_MOJI,
      ask:'店の人が、[[通りがかりに見ても]]、何が何個足りないか分かる画面にします。見出しは「売れゆき」のような題名でなく、いちばん先に売り切れる[[パン]]の名前と、足りない数を言い切る文です。店の値札のような、太くて丸みのある Dela Gothic One を、見出し・名前・数だけに使います。説明の文は、細い Noto Sans JP のまま小さくして、大きい字とはっきり差をつけてください。',
      mine:'見出し＝いま手を打つ事を、名前と数で。変わったら、文も替える。',
      uses:[['ux-writing/basics', '大事なことを先に書く', '見出しだけ読めば、次にする事が分かります。', 'h3'],
        ['color-typography/jpfont', 'Dela Gothic One', '数と名前だけに使いました。長い文に使うと、読みにくくなります。', '.kek b']] },
    { id:'color', now:'紙袋の茶と、鉄板の黒。小麦色は、急ぐ所だけに置く。', facts:P_IRO,
      ask:'[[紙袋と、焼けた鉄板]]の色だけで、店の中にいるような画面にします。地はクラフト紙の茶、棚と下の帯は黒です。明るい小麦色は、売り切れる時刻の札と、窯に入れる主ボタンだけに使い、見る所から押す所へ、目が動くようにします。足りない事は、赤で知らせません。輪の形と、数の言葉で伝えてください。',
      mine:'2つの広い色は、題材の入れ物から選ぶ。3つめの明るい色は、「見る所」と「押す所」だけ。',
      uses:[['color-typography/theory', '60:30:10の法則', '広い茶、次に黒、少しの小麦色。少ないから、札とボタンが目に入ります。', '.go'],
        ['dataviz/rules', '注釈（アノテーション）', '売り切れる時刻を、パンの切れた所に直接書きました。', '.fuda']] },
    { id:'art', now:'棚に、本物のパンが並んだ。数えると、そのまま残りの数。', facts:P_E,
      ask:'グラフではなく、[[パンの並んだ棚]]を見ている気持ちになる絵にします。[[4種類のパン]]は、真上から見た形と模様で見分けられるように描き分けてください。ますの下の段から積みます。足りない分は、パンの大きさの白い点線の輪で、ここに無いと分かるようにします。追加で焼く分は、下に丸い焼き紙を敷いて、前からあるパンと見分けます。下の帯には、天板が3枚入る窯を描きます。',
      mine:'絵の1つ＝本当の1個。「1つで10個分」のような約束を作らない。',
      uses:[['motion-design/data', '360円の食パンを、お金の行き先で切り分ける', '借りたのは、棒グラフに直さず、食パンそのものを切って量を見せていた所。ここでは、残りの数だけパンを並べました。', '.pn']] },
    { id:'move', now:'生地が輪にはまって焼き上がる。早送りで、昼までを試せる。', facts:P_UGOKI, at:'.tana li:first-child', show:(S) => S.play(),
      ask:'決める前に、[[昼まで]]がどうなるかを試せる画面にします。＋を押すと、白い生地が1個ずつ右から入り、輪にはまって、ふくらんで焼き色が付きます。どの輪がうまったかを、目で追わせてください。「昼まで早送り」を押すと、白い縦の線が棚を左から右へ通り、通った所のパンだけが売れて消えます。輪を通ったら×に替え、買えない人の数をふやします。',
      mine:'早送り＝まだ来ていない時間を、先に見せる。最後まで行ったら、いつでも元にもどせる。',
      tries:[['もう一度、焼いてみる', (S) => S.play()], ['焼かずに、昼まで早送り', (S) => S.haya()]],
      uses:[['motion-signals/meter', '船のレーダー：線が通った所だけ、新しくなる', '線が通った時に、その場所だけが替わる所を使いました。', '.ima']] },
    { id:'done', now:'窯のあきを、限りに。足りないままなら、1回だけ聞く。', facts:P_SIAGE, open:(S) => S.check(),
      ask:'[[窯に入る枚数]]の中で、何を焼くかを迷わず決められる画面にします。残りが0枚になったら、＋を全部、押せない見た目に替えます。1枚も選ばずに押したら、足りない[[パン]]の名前と数を、ボタンのすぐ下に出します。足りないまま押した時は止めきらず、1回だけ聞いて、もう一度押したら進めてください。たのんだ後は、下の帯だけを、窯の人に渡す控えに替えます。',
      mine:'まちがい（選んでいない）は止める。考えた上かもしれない事（足りない）は、聞くだけにする。',
      changes:[['押せない＋と−', '.st button[aria-disabled=true]', 'ななめのしま', (S) => S.ippai()], ['まちがいの知らせ', '.err', '足りないパンの名前と数', (S) => S.check()], ['窯への控え', '.ato', '何を何枚、いつ焼き上がるか', (S) => S.rec()]],
      tries:[['選ばずに押す', (S) => S.check(), '.err']],
      uses:[['ui-components/input', '数量ステッパー', '−と＋のまん中に、いまの枚数。限りまで来たら、押せない見た目にします。', '.st'],
        ['ux-writing/errors', '防ぐ設計', '焼きすぎを後で知らせず、窯のあきを先に見せて、＋を止めます。', '.kama']] },
  ],
  fixes:[
    ['パンの種類ごとの棒グラフになり、いつ売り切れるのかが分からない。', '合計の棒にしないでください。10:30から正午までを15分のますに分け、[[パン]]の絵を、売れそうな時刻のますに1個ずつ置きます。パンの切れた所に「11:33 売り切れ」の札を付け、足りない分は点線の輪にしてください。'],
    ['＋を押すと数だけがふえ、足りない所がうまったのか分からない。', 'ふやした6個を、1個ずつ点線の輪の上へはめてください。右から0.05秒ずつずらして入れ、白い生地から焼き色に替えます。余った分は、正午の線の先の「のこる」のますへ置いてください。'],
  ],
  recipe:[['時間のます', '15分ごとに6つ、正午の先に「のこる」が1つ'], ['1ます', '横2個、下から3段まで'], ['追加', '1枚6個、3枚まで。1個0.5秒、0.05秒ずつずらす'], ['早送り', '90分を5秒、同じ速さ'], ['色', '茶 #e6c99e、黒 #1d1713、小麦 #eda93a、白 #fff8e8'], ['書体', '見出しと数は Dela Gothic One、ほかは Noto Sans JP']],
  reduce:'生地は動かず、焼けたパンがすぐ輪にはまります。早送りは、正午の形へすぐ替わります。',
  prompt:`${P_NERAI}昼までに足りなくなるパンを見つけ、追加で焼く枚数を決める、[[パン屋（架空）]]の画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：同じ時間割の棚を、縦に4つ重ねる。左に名前と残り、右に足りない数と＋−。正午に太い線を引き、その先に「のこる」のます。いちばん下の黒い帯に、窯と主ボタン。
・見せ方：1個は1つの絵。足りない分は、パンの大きさの白い点線の輪。パンの切れた所に、売り切れる時刻の札。
・動き：＋を押すと、生地が1個ずつ輪にはまって焼ける。「昼まで早送り」で、縦の線が通った所のパンだけが売れて消える。
・終わり方：窯に入るのは3枚まで。足りないまま決める時は、1回だけ聞く。たのんだら、下の帯を控えに替える。
・入れない物：数字のカード、円グラフ、左のメニュー、赤い警告。
【中身】
${XS.list(P_NAKA)}
【文字】
${XS.list(P_MOJI)}
【色】
${XS.list(P_IRO)}
【絵】SVG で描く
${XS.list(P_E)}
【動き】
${XS.list(P_UGOKI)}
【状態】
${XS.list(P_SIAGE)}`,
  code:`<!-- このまま .html として保存すると動く。棚1つだけの、いちばん小さい形 -->
<style>
  body{ background:#e6c99e; color:#1d1713; font:700 16px/1.6 sans-serif; }
  #tana{ display:grid; grid-template-columns:repeat(6, 84px); width:max-content; background:#1d1713; border-radius:7px; }
  .masu{ display:flex; flex-wrap:wrap-reverse; align-content:flex-start; height:126px; padding:4px; box-sizing:border-box; border-right:1px dashed #4a3d33; }
  .masu i{ width:34px; height:34px; margin:2px; box-sizing:border-box; border-radius:50%; border:2px dashed #fff8e8; }
  .masu i.aru{ border:0; background:#cf8230; box-shadow:inset 0 0 0 4px #b5651d; }
</style>
<p id="bun"></p>
<div id="tana"></div>
<button id="fuyasu">1枚（6個）焼く</button>
<script>
const YOSO = [2, 3, 3, 4, 5, 5];   // 15分ごとに、売れる予想の数
let aru = 13;                      // いまある数
function nuru(){
  let n = 0, kire = '';            // 左のますから、あるだけ置いていく
  tana.innerHTML = YOSO.map((kazu, masu) => '<div class="masu">' + Array.from({ length:kazu }, (_, k) => {
    const ok = n++ < aru;
    if (!ok && !kire){ const fun = 30 + Math.floor(15 * (masu + k / kazu)); kire = 10 + Math.floor(fun / 60) + ':' + String(fun % 60).padStart(2, '0'); }
    return '<i class="' + (ok ? 'aru' : '') + '"></i>';
  }).join('') + '</div>').join('');
  bun.textContent = kire ? kire + ' に売り切れ。' + (n - aru) + '個足りない' : '昼まで足ります。' + (aru - n) + '個のこる';
}
fuyasu.onclick = () => { aru += 6; nuru(); };
nuru();
<\/script>`,
});

/* ---------- 給食アンケート ---------- 大きな1文が、そのまま操作。言葉を替えると、312人が動いて、その文が本当かを示す */
const GA = ['全校', '低学年', '中学年', '高学年'], KY = ['揚げパン', 'カレー', 'からあげ', 'フルーツポンチ', 'ソフト麺'];
const HYO = [[17, 54, 16, 10, 5], [30, 33, 28, 6, 9], [47, 18, 21, 4, 14]];   // 低・中・高学年が、それぞれえらんだ人数
const II = [{ t:'いちばん多くの人' }, { t:'半分をこえる人', r:.5, na:'半分' }, { t:'3割をこえる人', r:.3, na:'3割' }, { t:'1割より少ない人', r:.1, na:'1割' }, { t:'' }];
const HITO = HYO.flatMap((g, gi) => g.flatMap((n, f) => Array.from({ length:n }, (_, k) => ({ g:gi, f, k }))));   // 1人＝1つ
const GIRO = ['#0f8a4b', '#f07f00', '#1b3f95'], WARI = 1.2;   // 学年の色、動く秒数
const kazu = (g, f) => g ? HYO[g - 1][f] : HYO.reduce((a, r) => a + r[f], 0), zen = (g) => KY.reduce((a, _, f) => a + kazu(g, f), 0);
const ankHTML = `
  <form novalidate>
    <header data-box><h3>給食アンケートから、1文つくる</h3><p class="moto">みさき台小学校　312人が、5つから1つずつ</p></header>
    <p class="bun" data-box>
      <span class="ku"><label class="w g"><select aria-label="だれの">${GA.map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select><output aria-hidden="true"></output></label>の</span><span class="ku"><label class="w i"><select aria-label="どのくらいの人が">${II.map((t, i) => `<option value="${i}">${t.t || '人数で言う'}</option>`).join('')}</select><output aria-hidden="true"></output></label>が<i class="ten">、</i></span><span class="ku no" hidden>えらんだのは、</span><span class="ku"><label class="w f"><select aria-label="何を">${KY.map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select><output aria-hidden="true"></output></label><i class="wo">を</i></span><span class="ku era">えらんだ。</span></p>
    <div class="han"><div class="pen" data-pic="印" aria-hidden="true"><svg viewBox="0 0 60 60" width="60" height="60"><path class="maru" d="M31 9C15 8 8 20 9 32C10 45 22 52 34 50C47 48 53 37 50 25C47 13 35 7 24 11"/><path class="maru" d="M31 19C22 19 18 25 19 32C20 39 26 42 33 40C40 38 42 32 40 26C38 21 34 19 29 20"/><path class="nami" d="M6 32Q11 20 17 31T29 31T41 31T54 28"/></svg></div><p><output></output></p></div>
    <div class="yama"><div class="e" data-pic="312人"><canvas aria-hidden="true"></canvas></div><div class="fu">${KY.map((t) => `<p><b>${t.replace('ツポ', 'ツ<wbr>ポ')}</b><output></output></p>`).join('')}</div><div class="sen" aria-hidden="true"><svg><path/></svg><output></output></div></div>
    <div class="kime" data-box><p class="rei"><span><i class="g1" data-pic="丸"></i>低学年</span><span><i class="g2" data-pic="四角"></i>中学年</span><span><i class="g3" data-pic="三角"></i>高学年</span><span>輪郭だけ＝文に入らない人</span></p><div class="osu"><button type="submit" class="go">この1文に決める</button><p class="err" hidden><output></output></p></div></div>
    <div class="ato" hidden tabindex="-1"><p class="ok">この1文を、だよりにのせます。</p><blockquote></blockquote><p class="chu"></p><button type="button" class="back">文を直す</button></div>
  </form>
  <footer data-box><p>学校も人数も、架空です。1人を1つの形で、312人をぜんぶ描いています。</p></footer>`;

function anketo(S){
  font('BIZ+UDPGothic:wght@400;700');
  const { $, $$, w, nar, data } = S, D = data.k ? data : Object.assign(data, { k:1, g:0, i:1, f:1, sent:false });
  const W = nar ? w - 20 : floor(w * .5) - 20, cw = W / 5, YOKO = nar ? 5 : 8, P0 = nar ? W / 33 : min(cw / 8.8, 14), SUKI = nar ? 5 : 8;   // P0＝1人の間かく。スマホは横向きの帯、縦に5人
  const semai = !nar && cw < 84, UE = nar ? 0 : 20 * P0 + 30, OBI = semai ? 64 : 50, SITA = nar ? 0 : 11 * P0 + 6, GY = 5 * P0 + 34, UM = nar ? 20 : 0, H = nar ? UM + GY * 5 - 8 : UE + OBI + SITA;
  const cv = $('canvas'), cx = cv.getContext('2d'), DPR = min(2, window.devicePixelRatio || 1), SE = $$('select'), LA = $$('.w output'), FU = $$('.fu p'), sen = $('.sen');
  cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px'; $('.yama').style.height = H + 'px'; $('.yama').style.width = W + 'px'; $('.yama').classList.toggle('semai', semai);
  if (nar) $('.han').after($('.err'));   // スマホでは、知らせを文のそばに出す
  const narabi = (g = D.g) => KY.map((_, f) => f).sort((a, b) => kazu(g, b) - kazu(g, a) || a - b);
  const naraberu = () => nar ? [D.f, ...narabi().filter((f) => f !== D.f)] : narabi();   // スマホでは、文に出ている食べ物の帯を、いちばん上に
  // くらべる線は、人と人の間に引く。線の下に入るのは、こえない人数（m人）まで。m人目より後の人は、線の上へ少しはなす。だから、線の上に人がいる時だけ「こえた」になる
  const sakai = () => { const r = II[D.i].r; if (!r) return { m:Infinity, d:0, a:0 }; const m = floor(zen(D.g) * r + 1e-9); return { m, d:ceil(m / YOKO), a:m % YOKO }; }, YORI = .22 * P0;
  // 1人ずつの行き先。文に入る人は根もとの上（スマホは左）、入らない人は根もとの下（スマホは右のはし）
  function saki(){
    const { m } = sakai(), jun = naraberu(), nIn = [0, 0, 0, 0, 0], nOut = [0, 0, 0, 0, 0];
    return HITO.map((h) => { const c = jun.indexOf(h.f), uchi = !D.g || h.g === D.g - 1, n = uchi ? nIn[h.f]++ : nOut[h.f]++, koe = uchi && n >= m, a = n % YOKO, b = floor(n / YOKO), s = koe ? SUKI : 0, t = koe ? YORI : 0;
      if (nar) return { x:uchi ? (b + .5) * P0 + s : W - (b + .5) * P0, y:UM + c * GY + 24 + (a + .5) * P0 + t, u:uchi ? 1 : 0 };
      const x0 = c * cw + (cw - YOKO * P0) / 2; return { x:x0 + (a + .5) * P0 + t, y:uchi ? UE - (b + .5) * P0 - 2 - s : UE + OBI + (b + .5) * P0 + 2, u:uchi ? 1 : 0 }; });
  }
  let now = saki();
  function kaku(L){
    cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.clearRect(0, 0, W, H); const r = P0 * .41;
    L.forEach((p, i) => { const g = HITO[i].g; cx.beginPath();
      if (g === 0) cx.arc(p.x, p.y, r, 0, PI * 2); else if (g === 1) cx.rect(p.x - r * .9, p.y - r * .9, r * 1.8, r * 1.8); else { cx.moveTo(p.x, p.y - r * 1.05); cx.lineTo(p.x + r * 1.1, p.y + r * .9); cx.lineTo(p.x - r * 1.1, p.y + r * .9); cx.closePath(); }
      if (p.u > .5){ cx.fillStyle = GIRO[g]; cx.fill(); } else { cx.strokeStyle = '#9aa3ad'; cx.lineWidth = nar ? .8 : 1.1; cx.stroke(); } });
  }
  // 線の形。まっすぐ引き、人がこえた山の所だけ、段のとちゅうで1段下げる（山が2つに割れて見えないように）
  function senPath(){
    const { m, d, a } = sakai(); let s = 'M0 0';
    naraberu().forEach((f, c) => { if (!a || kazu(D.g, f) <= m) return; const o = nar ? UM + c * GY + 24 : c * cw + (cw - YOKO * P0) / 2, p = N(o + a * P0 + YORI / 2), q = N(o + (YOKO + .4) * P0); s += nar ? `V${p}H${N(-P0)}V${q}H0` : `H${p}V${N(P0)}H${q}V0`; });
    return s + (nar ? 'V' + H : 'H' + W);
  }
  const hon = (v) => v.toFixed(1).replace('.0', '');   // 156.0 は 156 と書く
  /* その文は、本当か */
  function miru(){
    const c = kazu(D.g, D.f), n = zen(D.g), wa = c / n, o = II[D.i], sen1 = o.r ? `${o.na}（${hon(n * o.r)}人）` : '', jun = narabi(), top = jun[0], pc = `${GA[D.g]}${n}人のうち${c}人（${(wa * 100).toFixed(1)}%）。`;
    if (D.i === 0) return top === D.f ? [true, '言えます。', pc + '5つの中で、いちばん多い数です。'] : [false, 'ちがいます。', `いちばん多いのは、${KY[top]}の${kazu(D.g, top)}人。${KY[D.f]}は、${c}人です。`];
    if (D.i === 4) return [true, '言えます。', pc + '人数を、そのまま言っています。'];
    if (D.i === 3) return wa < o.r ? [true, '言えます。', pc + `${sen1}より、少ない数です。`] : [false, 'ちがいます。', pc + `${sen1}より、多い数です。`];
    return wa > o.r ? [true, '言えます。', pc + `${sen1}を、こえています。`] : [false, '言いすぎです。', pc + `${sen1}には、とどきません。`];
  }
  const kotoba = () => [GA[D.g], II[D.i].t || kazu(D.g, D.f) + '人', KY[D.f]], bun = () => { const [a, b, c] = kotoba(); return D.i ? `${a}の${b}が、${c}をえらんだ。` : `${a}の${b}がえらんだのは、${c}。`; };
  function paint(){
    [D.g, D.i, D.f].forEach((v, i) => { SE[i].value = v; SE[i].disabled = D.sent; }); kotoba().forEach((t, i) => { LA[i].textContent = t; });
    const [ok, t, m] = miru(), jun = naraberu(), o = II[D.i], n = zen(D.g); S.root.dataset.ok = ok ? '1' : '0'; S.root.dataset.g = D.g;
    // 「いちばん多くの人が、カレーをえらんだ」は「大部分の人」と読めるので、この時だけ「えらんだのは、カレー。」の形にする
    $('.no').hidden = !!D.i; $('.era').hidden = !D.i; $('.ten').hidden = !D.i; $('.wo').textContent = D.i ? 'を' : '。'; $('.w.i').classList.toggle('nami1', !!D.i); $('.w.f').classList.toggle('nami1', !D.i);
    $('.han output').innerHTML = `<b>${t}</b>${m.split('。').filter(Boolean).map((x) => `<span>${x}。</span>`).join('')}`;
    FU.forEach((p, f) => { const c = jun.indexOf(f); p.style.transform = nar ? `translate(0,${N(UM + c * GY)}px)` : `translate(${N(c * cw)}px,${N(UE)}px)`; p.style.width = (nar ? W : cw) + 'px'; p.classList.toggle('on', f === D.f); p.querySelector('output').textContent = kazu(D.g, f) + '人'; });
    sen.hidden = !o.r; if (o.r){ const q = sakai().d * P0 + SUKI / 2; sen.style.transform = nar ? `translateX(${N(q)}px)` : `translateY(${N(UE - q - 2)}px)`; $('.sen path').setAttribute('d', senPath()); sen.lastChild.textContent = `${o.na}の線 ${hon(n * o.r)}人`; sen.classList.toggle('hidari', nar && q > W / 2); }
    $('.kime').hidden = D.sent; $('.ato').hidden = !D.sent;
  }
  /* 動き：外れた人が線の下へ歩いて出て、残った人がすき間をつめ、山が多い順に入れかわる */
  let stop = null;
  function ugoku(){
    if (stop) stop(); const a = now, b = saki(); if (!S.has('move') || S.still){ now = b; kaku(b); return; }
    stop = S.tween(WARI + .5, (k) => { const t = k * (WARI + .5); now = b.map((q, i) => { const p = a[i], deru = p.u !== q.u, d = (deru ? 0 : .32) + (HITO[i].k % 9) * .022, u = clamp((t - d) / (WARI - .3)), e = ease.inOutCubic(u), hop = sin(u * PI) * (abs(q.x - p.x) > 2 ? 6 : 0);
      return { x:p.x + (q.x - p.x) * e, y:p.y + (q.y - p.y) * e - hop, u:p.u + (q.u - p.u) * clamp(u * 2) }; }); kaku(now); if (k >= 1){ now = b; stop = null; } }, ease.linear);
  }
  const kaeru = (o) => { S.root.classList.add('ugoki'); Object.assign(D, o); $('.err').hidden = true; paint(); ugoku(); const [, t, m] = miru(); S.say(bun() + t + m); };
  SE.forEach((s, i) => S.on(s, 'change', () => kaeru({ [['g', 'i', 'f'][i]]:+s.value })));
  // のせられない時の案内。1か所だけかえて本当になる言葉を、データから調べて出す（「人数で言う」はいつでも本当なので、言い方は必ず入る）
  const hontou = (g, i, f) => { const c = kazu(g, f), wa = c / zen(g); return i === 4 || (i === 0 ? narabi(g)[0] === f : i === 3 ? wa < II[i].r : wa > II[i].r); };
  const naosu = () => [KY.some((_, f) => hontou(D.g, D.i, f)) && '食べ物', GA.some((_, g) => hontou(g, D.i, D.f)) && '学年', '言い方'].filter(Boolean).join('か、');
  const check = () => { const [ok] = miru(); $('.err').hidden = ok; if (!ok) $('.err output').textContent = `この文は、のせられません。${naosu()}をかえると、言えます。`; return ok; };
  const okuru = () => { D.sent = true; $('blockquote').textContent = bun(); $('.chu').textContent = `${GA[D.g]}${zen(D.g)}人のうち${kazu(D.g, D.f)}人。5つから1つをえらぶアンケート。`; paint(); };
  S.on('form', 'submit', (e) => { e.preventDefault(); if (!S.has('done')){ VD.toast('決めた後の画面は、段階6で足します'); return; } if (!check()){ if (nar) SE[D.i ? 1 : 2].focus({ preventScroll:true }); topOf(S, nar ? '.bun' : '.err'); return; } okuru(); $('.ato').focus({ preventScroll:true }); topOf(S, '.ato'); });
  S.on('.back', 'click', () => { D.sent = false; paint(); $('.go').focus({ preventScroll:true }); });
  const reset = () => { S.root.classList.remove('ugoki'); if (stop) stop(); stop = null; Object.assign(D, { g:0, i:1, f:1, sent:false }); $('.err').hidden = true; paint(); now = saki(); kaku(now); };
  S.reset = reset; S.play = () => { reset(); kaeru({ g:1 }); }; S.kou = () => { reset(); kaeru({ g:3, i:0, f:0 }); }; S.check = () => { reset(); check(); }; S.rec = () => { reset(); kaeru({ g:1 }); if (stop) stop(); stop = null; now = saki(); kaku(now); okuru(); };
  S.onStep(() => { S.root.classList.remove('ugoki'); if (stop) stop(); stop = null; $('.err').hidden = true; if (D.sent && !S.has('done')) D.sent = false; paint(); now = saki(); kaku(now); });
  paint(); kaku(now);
}
const A_NERAI = '[[アンケートの結果]]を伝える大きな1文を、そのまま操作にします。「[[低学年]]の、[[半分をこえる人]]が、[[カレー]]をえらんだ。」の、下線の言葉を替えると、下の人数が動き、その文が本当に言えるかどうかを返します。';
const A_NAKA = [
  ['上', '「給食アンケートから、1文つくる」、右に「[[みさき台小学校　312人が、5つから1つずつ]]」'],
  ['文', 'はじめは「［全校］の［半分をこえる人］が、［カレー］をえらんだ。」。いちばん多くの人の時だけ、「…えらんだのは、カレー。」の形（大部分の人、と読まれないため）'],
  ['だれ', '全校・低学年・中学年・高学年'],
  ['どのくらいの人', 'いちばん多くの人・半分をこえる人・3割をこえる人・1割より少ない人・人数で言う（文には「54人」と出る。いつでも本当）'],
  ['えらんだ人数（低・中・高学年）', ['[[揚げパン　17・30・47人]]', '[[カレー　54・33・18人]]', '[[からあげ　16・28・21人]]', '[[フルーツポンチ　10・6・4人]]', '[[ソフト麺　5・9・14人]]']],
  ['判定', '合えば「言えます。」。半分・3割に足りなければ「言いすぎです。」。ほかは「ちがいます。」'],
  ['理由の文', ['[[はじめに「低学年102人のうち54人（52.9%）。」、その後に続ける]]', '[[半分・3割　「半分（51人）を、こえています。」か「半分（156人）には、とどきません。」]]', '[[いちばん　「5つの中で、いちばん多い数です。」。ちがえば、はじめから「いちばん多いのは、揚げパンの47人。カレーは、18人です。」]]', '[[1割　「1割（31.2人）より、少ない数です。」か「多い数です。」]]', '[[人数　「人数を、そのまま言っています。」]]']],
  ['山', '8人ずつ積んだ山を、横に5つ。多い順。根もとに名前と人数、その下に、文に入らない人'],
  ['置き方', '左に、文・判定・ボタン「この1文に決める」・形の見本「低学年　中学年　高学年　輪郭だけ＝文に入らない人」。右の半分に、山'],
  ['いちばん下', '「学校も人数も、架空です。1人を1つの形で、312人をぜんぶ描いています。」'],
  ['スマホ', '文・判定・山・ボタンの順。山は横にたおし、縦5人の帯を5段。文に出ている食べ物の帯がいちばん上で、残りは多い順。くらべる線は縦に、全部の帯に通す。文に入らない人は、右のはし'],
];
const A_MOJI = [
  ['文', 'BIZ UDPGothic 太字、58pxまで（スマホ29px）で、「1割より少ない人が、」が左の半分（スマホは画面）に入る大きさ。4行。替えられる言葉は、6pxの下線（スマホ4px）と小さな▼。選択欄の幅は、いまの言葉に合わせる'],
  ['判定', '太字26px（スマホ20px）。理由は16px（スマホ14px）'],
  ['山の人数', '太字20px（スマホ15px）。名前は12.5px（スマホ14px）。列が84pxよりせまければ「フルーツポンチ」は2行'],
  ['主ボタン', '太字20px'],
];
const A_IRO = [
  ['地と文字', '白 #ffffff と、ほぼ黒 #1a1d21'],
  ['低学年・中学年・高学年', '緑 #0f8a4b、橙 #f07f00、紺 #1b3f95。文の中の学年の言葉も同じ色（橙の字だけ濃い #c25f00）'],
  ['赤ペン', '#d3122a。判定と、くらべる線だけ'],
];
const A_E = [
  ['1人', '低学年は丸、中学年は四角、高学年は三角。間かくは14pxまで（スマホは幅の33分の1）'],
  ['文に入らない人', '灰色 #9aa3ad の輪郭だけ'],
  ['積み方', '下から低・中・高学年の順'],
  ['くらべる線', '赤い点線1本と、札「半分の線 156人」。いまの人数で計算し直す。いちばんと人数の時は、線なし'],
  ['線と人', '線の下は、線の人数まで（31.8人なら31人）。こえた人は、線の上へ8px（スマホ5px）はなす。段のとちゅうでこえた山の所だけ、線を1段下げる'],
  ['赤ペンの印', '60px（スマホ44px）。言える時は二重丸。言えない時は波線で、文の中のまちがった言葉（言い方か、いちばんでない食べ物）の下にも'],
];
const A_UGOKI = [
  ['出る人', '先に動く。根もとの下へ出ながら、輪郭だけに'],
  ['残る人', '0.32秒おくれて、すき間をつめる。山ごと、多い順に入れかわる'],
  ['1人の動き', '1.2秒まで。0.022秒ずつずらし、横へ動く人は6pxだけはねる'],
  ['名前と線', '名前は0.9秒、線は0.7秒'],
  ['二重丸', '人が止まるころ、外、内の順に、0.5秒ずつで書く'],
];
const A_SIAGE = [
  ['言えない文で決めた時', '「この文は、のせられません。食べ物か、言い方をかえると、言えます。」。食べ物・学年・言い方のうち、1か所だけかえて本当になる物を、データから調べて出す。スマホでは、判定のすぐ下に出し、文まで送る'],
  ['決めた後', '黒い地に「この1文を、だよりにのせます。」、作った1文、「低学年102人のうち54人。5つから1つをえらぶアンケート。」、ボタン「文を直す」'],
  ['決めた後の文', '▼と下線を消し、替えられなくする'],
  ['キー操作', '本物の選択欄なので、Tab と矢印で使える'],
];
IT.anketo = XS.item({
  cls:'mx-x-data-anketo', name:'給食アンケート：1文の言葉を替えると、312人が動いて、本当に言えるかが分かる', en:'One True Sentence',
  head:['給食アンケートの1文', '学年と言い方をえらび、本当に言える1文を決める'],
  kata:['伝えたい[[1文]]を、画面でいちばん大きく置く。その中の[[言葉]]を、そのまま選択欄にする。', '[[答えた人]]を1人1つの形で全部描き、積んで山にする。しぼっても消さず、文に入らない人は山の外へ出す。', '[[言い方]]ごとに決まりを1つ持つ。その決まりの線を山に引き、こえた人だけが線の上に出るように積む（「より少ない」の言い方は逆で、線の上に人が出たら言えない）。', '言えない文は、[[くらべた2つの数（105人と156人）]]を見せて返す。いつでも本当になる[[言い方]]も1つ用意する。'],
  tags:['アンケート', '割合', '文', 'しぼりこみ'],
  desc:'小学校の給食アンケートから、だよりにのせる1文を作る画面です。大きな文の、下線の言葉が選択欄になっています。はじめの「全校の半分をこえる人が、カレーをえらんだ。」には、赤ペンの波線と「言いすぎです」。「低学年」に替えると、ほかの学年の人が山の下へ出て、残った54人のうち3人が半分の線の上へ出て、二重丸が付きます。本当に言える文だけを、決められます。',
  html:ankHTML, build:anketo,
  steps:[
    { id:'frame', now:'グラフの前に、言いたい1文を置いた。その言葉が操作になる。', facts:A_NAKA,
      ask:A_NERAI + '左に文と判定、右に[[312人]]の山を置いて、言葉を替えたとたんに、証拠の山が動くのが見えるようにします。まず骨組みだけを作ってください。山は名前を書いた四角、ほかは線と14pxの文字です。判定の計算は、もう動かします。',
      mine:'1文＝会議やお知らせで、本当に言いたい事。だれの・どのくらい・何を、の3か所を替える。',
      uses:[['dataviz/choose', '結論タイトル', 'グラフの題名を「結果」にせず、言いたい結論の文にしました。それを操作にまで広げています。', '.bun'],
        ['ui-components/input', 'セレクト（プルダウン）', '下線の言葉は、本物の選択欄を重ねた物。キーでも、スマホの選ぶ画面でも使えます。', '.w']] },
    { id:'type', now:'文が画面の主役。ほかの文字は、その半分より小さく。', facts:A_MOJI,
      ask:'先生が、[[だよりの見出し]]を書いているような画面にします。1文だけを、とても大きな太い字で置き、ほかの文字はずっと小さくします。替えられる言葉には、太い下線と小さな▼を付け、押せると分かるようにしてください。書体は、子どもの配布物でも読みまちがえにくい BIZ UDPGothic の1つだけ。',
      mine:'大きい字＝読む人に残したい1文。',
      uses:[['color-typography/jpfont', 'BIZ UDPGothic', '形の似た字を見分けやすい書体です。題名から数まで、1つで通しました。', '.bun']] },
    { id:'color', now:'学年の3色と、赤ペン。色ごとに、役目は1つだけ。', facts:A_IRO,
      ask:'白い紙に、[[3色の学年]]と先生の赤ペンだけがある画面にします。緑・橙・紺は学年を表す時だけ、赤は「言えるか、言えないか」を知らせる時だけに使います。文の中の[[学年]]の言葉も、同じ色に替えてください。文字と主ボタンは、ほぼ黒。いま文に出ている食べ物は、山の根もとの名前を、黒い地に白い字にして示します。',
      mine:'分ける色は、3つまで。直しの赤と、似た色を使わない。',
      uses:[['dataviz/rules', '色は「役割」で選ぶ', '学年の色と、判定の赤を分けました。1つの色に、2つの意味を持たせていません。', '.w.g']] },
    { id:'art', now:'棒の代わりに、312人をぜんぶ描いた。1人が1つの形。', facts:A_E,
      ask:'割合の向こうに、[[1人ずつの子ども]]がいると感じられる絵にします。棒グラフにせず、312人を1人1つの形で全部描いてください。学年は色だけでなく、丸・四角・三角でも分けます。くらべる所には赤い点線を1本引き、[[線をこえた人だけ]]が、その上に出るように積みます。判定には赤ペンの印を付け、言えない時は、文の中のまちがっている言葉の下に波線を引いてください。',
      mine:'数が多い時（千人をこえる時）は、1つを10人にして、そう書く。',
      uses:[['dataviz/choose', '実数と割合', '割合だけでは、何人の話かが消えます。人数を形で、割合を線で、いっしょに見せました。', '.yama']] },
    { id:'move', now:'外れた人が山の下へ出て、残った人がすき間をつめる。', facts:A_UGOKI, at:'.bun', show:(S) => S.play(),
      ask:'しぼった時に、[[人が消えたのではなく、分かれた]]と分かる動きにします。言葉を替えると、まず文に入らない人が山の根もとの下へ出て、輪郭だけになります。少しおくれて、残った人がすき間をつめ、山が多い順に入れかわります。くらべる線も、新しい人数の高さへ動かしてください。みんなが止まるころに、赤ペンの二重丸を書きます。',
      mine:'出る物が先、つめる物が後。同時に動かすと、だれが外れたのか分からない。',
      tries:[['低学年にしぼる', (S) => S.play()], ['高学年のいちばんを見る', (S) => S.kou()]],
      uses:[['motion-design/layout', '36個のボタンに質問すると、並びかわって答えになる', '全部を見せたまま、並びかえで答える考えを使いました。', '.yama'],
        ['motion-creatures/swim', '群れが裂けて、後ろで閉じる', 'ぬけた後のすき間を、残った物が少しおくれてつめる所を使いました。', 'canvas'],
        ['motion-math/ui', '並べ替えをなめらかにする（FLIP）', '前と後の場所を先に計算し、その間を動かします。', '.fu']] },
    { id:'done', now:'言えない文では決められない。決めた文には、人数がそえてある。', facts:A_SIAGE, open:(S) => S.check(),
      ask:'まちがった1文が、[[だより]]にのらない画面にします。言えない文のまま決めようとしたら、数の理由と、何を替えればよいかを、ボタンのすぐ下に出してください。どの学年と食べ物をえらんでも、本当の文が1つは作れるように、「54人」のような人数の言い方も残します。決めたら、下を控えに替え、1文の下に「何人のうち何人」と、聞き方をかならずそえます。',
      mine:'控え＝そのまま貼れる文。何人に、どう聞いたかを、いっしょに運ぶ。',
      changes:[['まちがいの知らせ', '.err', '理由の数と、替える所', (S) => S.check()], ['だよりの控え', '.ato', '1文と、何人のうち何人か', (S) => S.rec()]],
      tries:[['言いすぎのまま決めてみる', (S) => S.check(), '.err']],
      uses:[['dataviz/data', 'サンプル数', '「半分」とだけ書かず、102人のうち54人だと、いつもそえます。', '.chu']] },
  ],
  fixes:[
    ['左に絞りこみの欄、右に丸いグラフが並び、何が言えるのか分からない。', '絞りこみの欄と丸いグラフをなくしてください。「[[低学年]]の[[半分をこえる人]]が、[[カレー]]をえらんだ。」の1文を画面でいちばん大きく置き、その3つの言葉を選択欄にします。グラフは、文の右に証拠として置いてください。'],
    ['学年を替えると、グラフがぱっと入れかわり、ほかの人がどこへ行ったのか分からない。', '人を消さないでください。文に入らない人は、先に山の下へ出し、輪郭だけで残します。0.32秒おくれて、残った人がすき間をつめ、山を多い順に並べかえてください。'],
  ],
  recipe:[['1人の間かく', '14pxまで。8人で1段'], ['くらべる線', '半分・3割・1割。いまの人数で計算し直す'], ['動き', '出る人が先、残る人は0.32秒おくれ。1.2秒まで'], ['色', '緑 #0f8a4b、橙 #f07f00、紺 #1b3f95、赤 #d3122a'], ['書体', 'BIZ UDPGothic だけ。文は58pxまで']],
  reduce:'人・名前・線は、新しい場所へすぐ替わります。赤ペンの印も、はじめから書いてあります。',
  prompt:`${A_NERAI}本当に言える1文を決めて、[[学校のだより（架空）]]にのせるための画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：左に、画面でいちばん大きな1文と、判定、主ボタン。右に、312人の山を多い順に5つ。1画面で全部見せる。スマホでは、文、判定、山、主ボタンの順に縦へ。
・見せ方：1人は1つの形。学年は、色と形（丸・四角・三角）で分ける。くらべる線は1本だけで、こえた人だけが線の上に出る。
・動き：文に入らない人が、先に山の下へ出て輪郭だけになる。おくれて、残った人がすき間をつめ、山が並びかわる。
・終わり方：言えない文では決められない。理由の数と、替える所を出す。決めたら、1文に「何人のうち何人」をそえた控えに替える。
・入れない物：丸いグラフ、数字のカード、左の絞りこみ欄、色だけの区別。
【中身】
${XS.list(A_NAKA)}
【文字】
${XS.list(A_MOJI)}
【色】
${XS.list(A_IRO)}
【絵】人は Canvas、赤ペンは SVG
${XS.list(A_E)}
【動き】
${XS.list(A_UGOKI)}
【状態】
${XS.list(A_SIAGE)}`,
  code:`<!-- このまま .html として保存すると動く。文と判定だけの、いちばん小さい形 -->
<style>
  body{ font:700 32px/1.8 "BIZ UDPGothic", sans-serif; color:#1a1d21; }
  select{ font:inherit; color:inherit; border:0; border-bottom:4px solid; background:none; }
  #han{ font-size:18px; color:#d3122a; }
</style>
<p><select id="dare"></select>の<select id="iikata"></select><span id="tsunagi"></span><select id="nani"></select><span id="owari"></span></p>
<p id="han" role="status"></p>
<script>
const HYO = { 低学年:{ 揚げパン:17, カレー:54, からあげ:31 }, 高学年:{ 揚げパン:47, カレー:18, からあげ:39 } };
const KIMARI = {                       // 言い方ごとに、決まりを1つ
  'いちばん多くの人':(n, zen, max) => n === max,
  '半分をこえる人':(n, zen) => n > zen / 2,
  '3割をこえる人':(n, zen) => n > zen * .3,
};
const ireru = (el, L) => { el.innerHTML = L.map((t) => '<option>' + t + '</option>').join(''); el.onchange = miru; };
function miru(){
  const kazu = Object.values(HYO[dare.value]), zen = kazu.reduce((a, b) => a + b), n = HYO[dare.value][nani.value];
  const ichi = iikata.selectedIndex === 0;     // 「いちばん」の時は、「えらんだのは、カレー。」の形にする
  tsunagi.textContent = ichi ? 'がえらんだのは、' : 'が、'; owari.textContent = ichi ? '。' : 'をえらんだ。';
  const ok = KIMARI[iikata.value](n, zen, Math.max(...kazu));
  han.textContent = (ok ? '◎ 言えます。' : '〜 言えません。') + zen + '人のうち' + n + '人（' + (n / zen * 100).toFixed(1) + '%）';
}
ireru(dare, Object.keys(HYO)); ireru(iikata, Object.keys(KIMARI)); ireru(nani, Object.keys(HYO.低学年)); miru();
<\/script>`,
});

/* ---------- ロープウェイの運行盤 ---------- 風の記録が、そのまま山なみ。線より低い谷が10分続いたら、動かせる */
const KAZE = [5.2, 5.8, 5.4, 6.1, 5.9, 6.6, 6.2, 7, 6.5, 7.3, 7.9, 7.2, 8.1, 7.7, 8.6, 8.2, 9, 8.4, 9.3, 8.8, 9.2, 10.1, 9.6, 11, 10.4, 11.8, 12.6, 11.9, 13.2, 14.1, 13.6, 14.8, 16.2, 17.4, 21.4, 19.8, 20.6, 18.3, 17.1, 15.6, 14.2, 13.1, 12.4, 13.6, 12, 16.3, 14.1, 12.8, 11.6, 10.9, 11.4, 10.2, 9.8, 9.1, 9.6, 8.7, 8.9, 9.3, 8.2, 8.8, 7.9, 8.4, 8.1, 7.7, 8.3, 7.6];   // 13:46から1分ごとの、いちばん強い風（m/s）
const T0 = 826, TOMARI = 34, HAJIME = 40, SEN = 15, TSUZUKU = 10, YURE = 3, FUN = .55;   // 13:46、止まった分、いまの分、線、続く分数、ゆれの限り、1分を何秒で見せるか
const FURE = KAZE.reduce((L, k, i) => { const m = (k / 21.4) ** 2 * 12; L.push(i ? L[i - 1] * .5 + m * .5 : m); return L; }, []);   // かごのゆれ（度）。風におくれて小さくなる
const jun2 = (L, t) => { const i = min(floor(t), L.length - 1), j = min(i + 1, L.length - 1); return lerp(L[i], L[j], t - i); };
const HITO2 = [12, 8];
const kago = (n, i) => { let s = ''; for (let k = 0; k < n; k++){ const x = -35 + (k % 6) * 14 + (k > 5 ? 0 : 0), y = k > 5 ? 57 : 47; s += `<circle cx="${x}" cy="${y}" r="4.600"/>`; }
  return `<path class="ude" d="M0 0V26M-13 26H13M-7 0H7"/><circle class="wa1" cx="-7" cy="0" r="4"/><circle class="wa1" cx="7" cy="0" r="4"/><path class="hako k${i + 1}" d="M-46 34Q-46 26 -38 26H38Q46 26 46 34V74Q46 84 36 84H-36Q-46 84 -46 74Z"/><path class="mado" d="M-41 36H41V64H-41Z"/><g class="hito">${s}</g><path class="waku" d="M-14 36V64M14 36V64"/><text x="0" y="78">${i + 1}</text>`; };
const ropHTML = `
  <header class="na" data-box><div><p class="mise">かすみ岳ロープウェイ　運行盤</p><h3><output></output></h3></div><p class="wake"><b>止まった理由</b>14:20、2号柱で風速21.4m/s。20m/sをこえたので、自動で止まりました。再開は、15m/sより弱い風が続いてから。</p></header>
  <div class="kei"><div class="e" data-pic="山と、かご2台"></div><output class="moji" aria-hidden="true"></output>
    <p class="kz"><output></output></p><p class="eki a">山ろく駅</p><p class="eki b">山頂駅</p></div>
  <form novalidate data-box>
    <div class="mae">
      <div class="matsu"><button type="button" class="w5">5分待つ</button><button type="button" class="w1">1分待つ</button></div>
      <ul><li class="j1"><i data-pic="灯" aria-hidden="true"></i><span>15m/sより弱い風が、10分続く</span><output></output></li><li class="j2"><i data-pic="灯" aria-hidden="true"></i><span>かごのゆれが、3度より小さい</span><output></output></li><li class="j3"><i data-pic="灯" aria-hidden="true"></i><span>車内の20人に、放送した</span><button type="button" class="hoso"><output></output></button></li></ul>
      <div class="osu"><button type="submit" class="go">運転を再開する</button><button type="button" class="mada">まだ止めておく</button><p class="err" hidden><output></output></p></div>
    </div>
    <div class="ato" hidden tabindex="-1"><p class="ok"></p><p class="chu"></p><button type="button" class="back"></button></div>
  </form>
  <footer data-box><p>会社も風も、架空です。止める風速や再開の決まりは、本物では会社ごとにちがいます。本当の安全の判断には使えません。</p></footer>`;

function ropeway(S){
  font('Saira:wght@600;800');
  const { $, $$, w, nar, data } = S, D = data.k ? data : Object.assign(data, { k:1, t:HAJIME, hoso:false, sent:'', iku:0 });
  const H = nar ? 290 : 340, YS = nar ? 7 : 7.6, MW = nar ? 13.500 : 24, NX = w * (nar ? .66 : .77), y = (v) => H - v * YS, sc = nar ? .62 : 1;
  const ro = (x, oku) => { const u = x / w; return lerp(nar ? 50 : 84, nar ? 30 : 44, u) + (nar ? 12 : 22) * 4 * u * (1 - u) * .5 + (oku ? (nar ? -8 : -14) : nar ? 10 : 8); };   // ロープの高さ（まん中が少したるむ）。手前と奥の2本で、奥が上
  const HX = w * .5, HY = ro(HX, 1) - (nar ? 6 : 10), sl = nar ? 9 : 15;
  $('.kei').style.height = H + 'px';
  const rop = [0, 1].map((o) => 'M' + pts(Array.from({ length:25 }, (_, i) => [w * i / 24, ro(w * i / 24, o)])));
  $('.kei .e').innerHTML = `<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" aria-hidden="true"><defs><clipPath id="yama"><path class="ykata" d=""/></clipPath></defs>
    <path class="kumo" d="M0 ${N(H * .5)}Q${N(w * .2)} ${N(H * .36)} ${N(w * .45)} ${N(H * .48)}T${N(w)} ${N(H * .4)}V${H}H0Z"/><path class="kumo b" d="M0 ${N(H * .68)}Q${N(w * .3)} ${N(H * .52)} ${N(w * .6)} ${N(H * .64)}T${N(w)} ${N(H * .58)}V${H}H0Z"/>
    <path class="rope oku" d="${rop[1]}"/><g class="kago"><g class="kg">${kago(HITO2[1], 1)}</g></g>
    <path class="hasi" d="M${N(HX - 5)} ${N(HY)}L${N(HX - (nar ? 13 : 24))} ${H}M${N(HX + 5)} ${N(HY)}L${N(HX + (nar ? 13 : 24))} ${H}${[.2, .4, .6].map((k) => { const a = lerp(HY, H, k), b = lerp(HY, H, k + .2), p = lerp(5, nar ? 13 : 24, k), q = lerp(5, nar ? 13 : 24, k + .2); return `M${N(HX - p)} ${N(a)}L${N(HX + q)} ${N(b)}M${N(HX + p)} ${N(a)}L${N(HX - q)} ${N(b)}`; }).join('')}M${N(HX - (nar ? 8 : 14))} ${N(ro(HX, 1))}H${N(HX + (nar ? 8 : 14))}M${N(HX - (nar ? 12 : 20))} ${N(ro(HX))}H${N(HX + (nar ? 12 : 20))}"/>
    <path class="rope" d="${rop[0]}"/><path class="eki0" d="M0 ${N(ro(0, 1) - (nar ? 7 : 10))}H${nar ? 16 : 34}V${N(ro(0) + (nar ? 34 : 54))}H0ZM${w} ${N(ro(w, 1) - (nar ? 7 : 10))}H${w - (nar ? 16 : 34)}V${N(ro(w) + (nar ? 34 : 54))}H${w}Z"/>
    <g clip-path="url(#yama)"><rect class="yb" width="${w}" height="${H}"/><rect class="yg" y="0" height="${H}"/><rect class="yr" width="${w}" height="${N(y(SEN))}"/></g><path class="yline" d=""/>
    <path class="sen15" d="M0 ${N(y(SEN))}H${N(NX)}"/><text class="st">15m/s${nar ? '' : ' 再開の線'}</text><path class="mine" d="M0 0V-${nar ? 8 : 12}"/>
    <circle class="ten0" cx="${N(NX)}" r="${nar ? 4 : 6}"/>
    <g class="kago mae2"><g class="kg">${kago(HITO2[0], 0)}</g></g>
    <g class="fuki" transform="translate(${N(HX)} ${N(HY - (nar ? 16 : 26))})"><path class="sao" d="M0 0V${nar ? 16 : 26}"/>${[0, 1, 2, 3, 4].map((i) => `<path class="f${i % 2}" d="M0 ${N(-sl * (.42 - i * .045))}L${N(-sl - .5)} ${N(-sl * (.42 - (i + 1) * .045))}V${N(sl * (.42 - (i + 1) * .045))}L0 ${N(sl * (.42 - i * .045))}Z"/>`).join('')}</g></svg>`;
  ids(S, 'r');
  const q = (s) => $('.kei svg ' + s), KG = $$('.kg').reverse(), FU = $$('.fuki path:not(.sao)'), kz = $('.kz');
  const keika = (t) => { let n = 0; for (let i = floor(t); i >= 0 && KAZE[i] < SEN; i--) n++; return n; };   // 15より弱い分が、いくつ続いているか
  const jotai = () => { const t = floor(D.t + 1e-6); return [keika(t) >= TSUZUKU, FURE[t] < YURE, D.hoso]; };
  /* 山なみ：t 分までの風の折れ線。いまが、いつも同じ横の位置 */
  function yama(){
    const t = D.t, L = [], i0 = max(0, floor(t - NX / MW) - 1); for (let i = i0; i <= floor(t); i++) L.push([NX - (t - i) * MW, KAZE[i]]); L.push([NX, jun2(KAZE, t)]);
    const s = L.map((p) => `${N(p[0])} ${N(y(p[1]))}`).join('L'); q('.ykata').setAttribute('d', `M${N(L[0][0])} ${H}L${s}V${H}Z`); q('.yline').setAttribute('d', 'M' + s);
    const n = keika(t), x0 = NX - (t - floor(t) + n - 1) * MW - MW / 2, g = q('.yg'); g.setAttribute('x', N(max(0, x0))); g.setAttribute('width', N(n ? NX - max(0, x0) : 0));
    let h = n ? `<span class="tuz" style="right:${N(w - NX + 8)}px">弱い風が ${n}分</span>` : '';
    for (let m = i0; m <= t; m++) if ((T0 + m) % 5 === 0){ const x = NX - (t - m) * MW; if (x > 16 && x < NX - (nar ? 12 : 14)) h += `<span class="tk" style="left:${N(x)}px">${jikoku(T0 + m)}</span>`; }
    const mx = NX - (t - TOMARI) * MW, mi = q('.mine'); mi.setAttribute('transform', `translate(${N(mx)} ${N(y(KAZE[TOMARI]) - 3)})`); const mie = mx > (nar ? 34 : 40) && D.sent !== 'go', hi = mx > (nar ? 92 : 192), st = q('.st');
    st.setAttribute('x', N(hi ? (nar ? 4 : 8) : NX - 8)); st.setAttribute('y', N(y(SEN) - (hi ? 6 : nar ? 13 : 18))); st.setAttribute('text-anchor', hi ? 'start' : 'end');   // 線の名前。赤い峰が左のはしに来たら、右のはしへ
     mi.style.display = mie ? '' : 'none'; if (mie) h += `<span class="tm" style="left:${N(mx + .95 * MW)}px;top:${N(y(SEN) - (nar ? 16 : 20))}px">14:20 停止</span>`; $('.moji').innerHTML = h;
    const v = jun2(KAZE, t); q('.ten0').setAttribute('cy', N(y(v))); kz.style.left = NX + 'px'; kz.style.transform = `translateY(${N(clamp(y(v) - (nar ? 36 : 58), 0, H - (nar ? 74 : 104)))}px)`;
    const s2 = `<b>${v.toFixed(1)}</b><small>m/s</small><span>いま${jikoku(floor(T0 + t + 1e-6))}</span>`, o = kz.firstChild; if (o.dataset.s !== s2){ o.dataset.s = s2; o.innerHTML = s2; }
  }
  /* かごと吹き流し。ゆれの大きさは、上の FURE。p＝ゆれの進み具合 */
  let p = 1.2;
  function yure(){
    const a = jun2(FURE, D.t), v = jun2(KAZE, D.t), s = clamp(v / 20); KG.forEach((g, i) => { const x = w * ((i ? .7 : .3) + (i ? -1 : 1) * D.iku * .66), th = a * .35 + a * .8 * sin(p * 2.4 + i * 1.9); g.setAttribute('transform', `translate(${N(clamp(x, nar ? 6 : 12, w - (nar ? 6 : 12)))} ${N(ro(x, i))}) rotate(${N(th)}) scale(${N(sc * (i ? .76 : 1) * 100) / 100})`); });
    let X = 0, Y = 0; FU.forEach((f, i) => { const r = -(1 - s) * (62 + i * 7) + sin(p * (3 + s * 6) - i * .9) * (2 + s * 5) * (i + 1) * .5, k = r * PI / 180; f.setAttribute('transform', `translate(${N(X)} ${N(Y)}) rotate(${N(r)})`); X -= sl * cos(k); Y -= sl * sin(k); });
  }
  function paint(){
    const t = floor(D.t + 1e-6), J = jotai(), ok = J.every(Boolean), n = min(keika(t), TSUZUKU);
    const h = D.sent === 'go' ? ['いま、', '動いています。'] : D.sent ? ['まだ、', '止めておきます。'] : ok ? ['もう、', '動かせます。'] : ['まだ、', '動かせません。'], s = h.map((x) => `<span>${x}</span>`).join(''), o = $('h3 output'); if (o.innerHTML !== s) o.innerHTML = s;
    $('.j1 output').innerHTML = `<b>${n}</b>/10分`; $('.j2 output').innerHTML = `<b>${FURE[t].toFixed(1)}</b>度`; $('.hoso output').textContent = D.hoso ? '放送ずみ' : '放送する'; $('.hoso').setAttribute('aria-disabled', String(D.hoso));
    J.forEach((v, i) => $('.j' + (i + 1)).classList.toggle('soro', v)); S.root.dataset.ok = ok ? '1' : '0'; $('.mae').hidden = !!D.sent; $('.ato').hidden = !D.sent; yama(); yure();
  }
  S.loop((dt) => { if (!S.has('move')) return; p += dt; if (D.sent === 'go' && D.iku < 1) D.iku = min(1, D.iku + dt / 9); yure(); });
  let stop = null, mokuteki = 0; const tome = () => { if (stop){ const f = stop; stop = null; f(); D.t = mokuteki; paint(); } };
  function matsu(n){
    if (D.sent) return; tome(); err(false); const a = D.t, b = min(a + n, KAZE.length - 1); if (b === a) return; mokuteki = b; let m = floor(a);
    const owari = () => { const J = jotai(), t = floor(D.t); S.say(`${jikoku(T0 + t)}。風速${KAZE[t]}m/s。15m/sより弱い風が、${keika(t)}分。${J.every(Boolean) ? '動かせます' : 'まだ動かせません'}`); };
    if (!S.has('move') || S.still){ D.t = b; paint(); owari(); return; }
    stop = S.tween((b - a) * FUN, (k) => { D.t = lerp(a, b, k); if (k >= 1){ stop = null; D.t = b; paint(); owari(); } else if (floor(D.t) !== m){ m = floor(D.t); paint(); } else yama(); }, ease.linear);
  }
  const err = (on, m) => { $('.err').hidden = !on; if (on) $('.err output').textContent = m; };
  const check = () => { const t = floor(D.t), J = jotai(), L = [J[0] ? '' : `弱い風は、まだ${keika(t)}分です。あと${TSUZUKU - keika(t)}分続くまで待ってください。`, J[1] ? '' : `かごが、まだ${FURE[t].toFixed(1)}度ゆれています。`, J[2] ? '' : '車内への放送が、まだです。'].filter(Boolean); err(L.length > 0, L.join('')); return !L.length; };
  const okuru = (k) => { D.sent = k; D.iku = 0; const t = jikoku(T0 + floor(D.t)); $('.ok').innerHTML = k === 'go' ? `<b>${t}</b>運転を再開しました。` : `<b>${t}</b>止めておきます。`; $('.chu').textContent = k === 'go' ? '1号車は山頂駅へ、2号車は山ろく駅へ、ゆっくり運びます。20人がおりたら、乗り場をしめて点検します。' : `次に風を見るのは、${jikoku(T0 + floor(D.t) + 5)}。車内の20人には、放送ずみです。`; $('.back').textContent = k === 'go' ? 'はじめから見る' : '運行盤にもどる'; paint(); };
  const susumu = (k) => { okuru(k); $('.ato').focus({ preventScroll:true }); topOf(S, k === 'go' ? '.kei' : '.ato'); }, mada = () => VD.toast('決めた後の画面は、段階6で足します');
  S.on('.w5', 'click', () => matsu(5)); S.on('.w1', 'click', () => matsu(1));
  S.on('.hoso', 'click', () => { if (D.hoso) return; D.hoso = true; err(false); paint(); S.say('車内の20人に、放送しました'); });
  S.on('form', 'submit', (e) => { e.preventDefault(); tome(); if (!S.has('done')) return mada(); if (check()) susumu('go'); else topOf(S, '.err'); });
  S.on('.mada', 'click', () => { tome(); if (!S.has('done')) return mada(); if (!D.hoso){ err(true, '止めておく前に、車内の20人に放送してください。'); topOf(S, '.err'); return; } err(false); susumu('stay'); });
  S.on('.back', 'click', () => { if (D.sent === 'go') reset(); else { D.sent = ''; paint(); } $('.w5').focus({ preventScroll:true }); topOf(S, '.kei'); });
  const reset = () => { if (stop) stop(); stop = null; Object.assign(D, { t:HAJIME, hoso:false, sent:'', iku:0 }); err(false); paint(); };
  S.reset = reset; S.play = () => { reset(); matsu(5); }; S.nagi = () => { reset(); D.t = HAJIME + 5; paint(); matsu(10); }; S.check = () => { reset(); check(); }; S.rec = (k) => { reset(); D.t = HAJIME + (k === 'go' ? 15 : 5); D.hoso = true; okuru(k); };
  S.onStep(() => { if (stop) stop(); stop = null; err(false); if (!S.has('done')) D.sent = ''; if (!S.has('move')) D.t = floor(D.t); paint(); });
  paint();
}
const R_NERAI = '[[ロープウェイ]]を止めた[[風の記録]]を、そのまま山なみに見立てます。1分ごとのいちばん強い風が、山の高さです。[[15m/s]]の線より上の峰は赤、下が続いている所は緑の谷。いまの風は、山の右はしに大きな数で書きます。';
const R_NAKA = [
  ['上', '「[[かすみ岳ロープウェイ　運行盤]]」、見出し「まだ、動かせません。」（決まりがそろうと「もう、動かせます。」）'],
  ['止まった理由', '「14:20、2号柱で風速21.4m/s。20m/sをこえたので、自動で止まりました。再開は、15m/sより弱い風が続いてから。」。線にも「15m/s 再開の線」（スマホは15m/s）'],
  ['はじめの時刻', '14:26。風は14.2m/s'],
  ['風（m/s、1分ごと）', ['[[13:46から14:15まで、5m/sから14m/sへ少しずつ強く]]', '[[14:16から　13.6・14.8・16.2・17.4・21.4（ここで停止）・19.8・20.6・18.3・17.1・15.6・14.2]]', '[[14:27から　13.1・12.4・13.6・12.0・16.3（突風）・14.1・12.8・11.6・10.9・11.4・10.2・9.8・9.1・9.6・8.7]]']],
  ['乗っている人', '1号車12人、2号車8人'],
  ['動かしてよい決まり（架空）', '15m/sより弱い風が10分続く。かごのゆれが3度より小さい。車内の20人に放送した。3つともそろう時だけ'],
  ['下の面', '左に「5分待つ」「1分待つ」、まん中に決まり3つといまの数、右に「運転を再開する」「まだ止めておく」'],
  ['いちばん下', '「会社も風も、架空です。止める風速や再開の決まりは、本物では会社ごとにちがいます。本当の安全の判断には使えません。」'],
];
const R_MOJI = [
  ['いまの風', 'Saira 太さ800の72px（スマホ30px）。「m/s」と時刻は20px（スマホ12・14px）'],
  ['見出し', 'Noto Sans JP 太さ900の46px（スマホ34px、2行）'],
  ['決まりの数', 'Saira 太さ800の28px（スマホ24px）'],
  ['決まりの文', '太さ700の15px（スマホ13px）'],
];
const R_IRO = [
  ['空', 'くもりの灰青 #c9d3d9。遠い山は #bcc8cf と #adbbc4'],
  ['山と、下の面', '同じ濃い青灰 #2c3e4a。文字は、雪の白 #f5f3ec'],
  ['こえた峰・まだの印', '赤 #d23a24'],
  ['弱い風の谷・動かせる時の主ボタン', '緑 #1c8f63'],
  ['かご', '1号車は黄 #e9b21f、2号車は白'],
];
const R_E = [
  ['山なみ', '景色の高さは340px（スマホ290px）。1分を24px（スマホ13.5px）、1m/sを7.6px（スマホ7px）で描く。「14:20 停止」は赤い峰の中。いまの時刻は、いつも画面の77%の所（スマホ66%）'],
  ['ロープと駅', '左の山ろく駅から右の山頂駅へ、手前と奥の2本。奥は22px上（スマホ18px）で、細くうすい'],
  ['かご', '1号車は手前、2号車は奥のロープ。奥は0.76倍の大きさで、柱の後ろ。まん中から同じだけはなれる。窓に、人の数だけ頭'],
  ['吹き流し', '2号柱の上に、赤と白の5つの筒'],
  ['決まりの印', 'まだは赤い輪に横線、そろったら緑の丸にチェック'],
];
const R_UGOKI = [
  ['待つ', '1分を0.55秒で進める。山なみが左へ流れ、右はしに新しい風が足される'],
  ['突風', '15m/s以上の風が来たら、緑の谷が消え、「弱い風が 4分」を0から数え直す'],
  ['かごのゆれ', '風の強さの2乗で決まり、21.4m/sで12度。1分ごとに、前のゆれの半分と、いまの風で決まるゆれの半分を足す'],
  ['吹き流し', 'いまの風で角度が決まる。20m/sで真横。先のほうほど、おくれて大きくゆれる'],
  ['再開した後', '2台が反対の向きへ、約9秒で駅へ。奥の2号車は、柱と1号車の後ろを通ってすれちがう'],
];
const R_SIAGE = [
  ['そろわずに再開を押した時', '「弱い風は、まだ1分です。あと9分続くまで待ってください。かごが、まだ6.4度ゆれています。車内への放送が、まだです。」'],
  ['放送せずに止めておく時', '「止めておく前に、車内の20人に放送してください。」'],
  ['再開した後', '「14:41　運転を再開しました。」「1号車は山頂駅へ、2号車は山ろく駅へ、ゆっくり運びます。20人がおりたら、乗り場をしめて点検します。」'],
  ['止めておく時', '「14:31　止めておきます。」「次に風を見るのは、14:36。車内の20人には、放送ずみです。」、ボタン「運行盤にもどる」'],
  ['主ボタン', 'そろうまでは輪郭だけ。そろったら緑。押せば、いつでも理由を返す'],
];
IT.ropeway = XS.item({
  cls:'mx-x-data-ropeway', name:'ロープウェイの運行盤：風の記録が山なみになり、もう動かしてよいかが分かる', en:'Wind Hold Board',
  head:['ロープウェイの運行盤', '風で止まった理由を見て、動かすか、止めておくかを決める'],
  kata:['止まった[[原因]]の記録を、画面でいちばん大きな[[風景]]にする。右はしが、いつも「いま」。', '[[限りの線]]を1本引く。こえた所と、下に[[続いている時間]]を、別の色の面で見せる。', '動かしてよい[[決まり]]を3つまでにして、いまの数とならべる。1つでも欠けたら、進めない。', '「[[進めるボタン]]」と「[[進めないボタン]]」を並べ、どちらも正しい終わりにする。進めない時は、次に見る時刻を残す。'],
  tags:['見守り', '運行', '風', '安全の決まり'],
  desc:'風で止まったロープウェイを、もう動かしてよいか決める画面です。山なみは、1分ごとの風の記録。15m/sの線をこえた赤い峰が、止まった理由です。「5分待つ」を押すと、山なみが流れ、弱い風が続いた分だけ緑の谷が広がります。とちゅうの突風で、数え直しになります。決まりが3つそろえば「再開」、そろわなければ「まだ止めておく」。どちらも、用事の終わりです。',
  html:ropHTML, build:ropeway,
  steps:[
    { id:'frame', now:'風の記録を、かごの下の山なみに見立てた。', facts:R_NAKA,
      ask:R_NERAI + 'その上に、手前と奥の2本のロープをわたし、かごを1台ずつつるします。景色の下に、待つボタン、動かしてよい[[決まり]]、最後に決めるボタンを、左から順に並べます。まず骨組みだけを作ってください。景色は名前を書いた四角、ほかは線と14pxの文字です。計算は、もう動かします。',
      mine:'山なみ＝止まった原因の記録（水位、混みぐあい、温度）。かご＝守りたい物。',
      uses:[['dataviz/choose', '面グラフ', '山なみは、形も目もりも本物の面グラフです。0m/sが、地面の線。', '.kei'],
        ['ux-writing/basics', '大事なことを先に書く', '見出しは「運行状況」でなく、動かせるか、動かせないか。', 'h3']] },
    { id:'type', now:'いまの風だけを、とび抜けて大きく。', facts:R_MOJI,
      ask:'[[係の人]]が、はなれた所からでも、いまの風を読める画面にします。いちばん大きい字は、いまの風速の数だけ。山の右はしの点のすぐ横に置き、山が低くなれば、数もいっしょに下がるようにしてください。次に大きいのは、動かせるかどうかを言い切る見出しです。数は、角ばった計器の字の Saira、ほかは Noto Sans JP にします。決まりの数も同じ Saira にして、見くらべやすくします。',
      mine:'いまの数＝記録の先っぽに付ける。はなれた四角の中に入れない。',
      uses:[['dataviz/basic', 'データラベル', '最後の点だけに数を付けました。全部の点に付けると、いまがうもれます。', '.kz']] },
    { id:'color', now:'くもり空の灰青。赤と緑は、決まりに関わる所だけ。', facts:R_IRO,
      ask:'[[くもった山の朝]]のような、落ち着いた灰青の画面にします。判断に関わる所だけに、色を使ってください。赤は、線をこえた風と、まだそろっていない決まり。緑は、弱い風が続いている所と、そろった決まりです。山と下の面は、同じ濃い青灰でつなげ、記録と決まりが1つの物に見えるようにします。再開のボタンは、そろうまで輪郭だけにして、押す気にさせません。',
      mine:'赤と緑を飾りに使わない。1つの画面で、意味を1つずつに決める。',
      uses:[['dataviz/dashboard', 'しきい値とアラート', '線をこえた分だけを赤くしました。山の全部を赤くすると、どれだけこえたか分かりません。', '.yr'],
        ['accessibility/check', '色だけで伝えていない', '赤と緑が同じに見えても、線の上か下か、印の形、数で分かります。', '.j1']] },
    { id:'art', now:'四角が、山と、かご2台に。窓には、待っている人の数だけ頭。', facts:R_E,
      ask:'数の向こうに、[[車内で待っている20人]]がいると感じられる景色にします。風の記録を、白い線でふちどった山なみに描き、線をこえた峰だけを赤くします。2本のロープに、窓の大きなかごを1台ずつつるし、乗っている人の数だけ頭を描いてください。まん中に鉄の柱を立て、その上に赤と白の吹き流しを付けます。決まりの印は、色だけでなく、横線とチェックの形でも分けます。',
      mine:'守りたい物を、数字でなく絵で1つずつ。この画面が何のためにあるかを、忘れさせない。',
      uses:[['motion-signals/meter', '飛行機の姿勢の球：どちらが傾いたのか', '借りたのは、数を読まなくても、絵のかたむきで分かる所。ここでは、かごのかたむきが、そのまま「ゆれ」の度数です。', '.kago']] },
    { id:'move', now:'待つと山なみが流れ、谷が広がる。かごのゆれは、おくれて静まる。', facts:R_UGOKI, at:'.kei', show:(S) => S.play(),
      ask:'待つことに意味があると、[[目で分かる]]画面にします。「5分待つ」を押すと、山なみが左へ流れ、右はしに新しい風が足されます。弱い風が続くほど、緑の谷が広がります。強い風が1回でも来たら、谷は消えて、数え直しです。かごは風に押されてゆれ、風が弱まっても、すぐには止まらず、少しずつ小さくなるようにしてください。吹き流しも、いまの風の強さで上げ下げします。',
      mine:'数え直しは、かくさずに見せる。ゆれ＝原因がおさまった後も残る物（熱、列、混みぐあい）。',
      tries:[['5分待つ（突風が来る）', (S) => S.play()], ['10分待って、おさまるまで', (S) => S.nagi()]],
      uses:[['motion-machines/vehicle', 'ヘリコプターのつり荷', 'つった物が、力の後からおくれてゆれる所を使いました。', '.kago'],
        ['motion-math/waves', '減衰振動', 'ゆれの幅が、少しずつ小さくなって止まる動きです。', '.kago']] },
    { id:'done', now:'決まりが欠けたら動かせない。待つのも、正しい終わり。', facts:R_SIAGE, open:(S) => S.check(),
      ask:'[[急がされても、まちがって動かせない]]画面にします。決まりがそろう前に再開を押したら、動かさずに、足りない決まりを全部、いまの数といっしょに出してください。「まだ止めておく」も、同じ大きさの決めるボタンにします。その時は、次に風を見る時刻を残します。どちらを選ぶ時も、車内への放送がまだなら、先に知らせてください。決めた後は、下の面だけを控えに替えます。',
      mine:'「やめる・待つ」を、小さな文字のリンクにしない。待つと決めた時刻と、次に見る時刻を残す。',
      changes:[['足りない決まり', '.err', 'いまの数と、あと何分か', (S) => S.check()], ['止めておく', '.ato', '次に風を見る時刻', (S) => S.rec('stay')], ['再開した後', '.ato', 'どちらの駅へ運ぶか', (S) => S.rec('go')]],
      tries:[['すぐ再開を押す', (S) => S.check(), '.err']],
      uses:[['ux-writing/buttons', '動詞のボタン', '「はい」「いいえ」でなく、「運転を再開する」「まだ止めておく」。押した後が分かります。', '.osu']] },
  ],
  fixes:[
    ['風速の丸いメーターと、信号の丸だけの画面になり、なぜ動かせないのか分からない。', 'メーターをやめてください。1分ごとの[[風の記録]]を、画面の幅いっぱいの山なみに描き、[[15m/s]]の線をこえた所だけを赤くします。弱い風が続いている所は緑にして、「弱い風が 4分」と、その中に書いてください。'],
    ['風が弱まったとたんに、かごがぴたりと止まり、絵がうそっぽい。', 'かごのゆれは、風よりおくれて小さくしてください。1分ごとに、前のゆれの半分と、いまの風で決まるゆれの半分を足します。2台は、少しずらしてゆらします。'],
  ],
  recipe:[['山なみ', '1分24px、1m/sを7.6px。いまは画面の77%'], ['待つ', '1分を0.55秒'], ['かごのゆれ', '前の分の0.5倍＋いまの風で決まるゆれの0.5倍'], ['決まり', '15m/sより弱い風が10分、ゆれ3度より小さい、放送'], ['色', '空 #c9d3d9、山 #2c3e4a、赤 #d23a24、緑 #1c8f63'], ['書体', '数は Saira、ほかは Noto Sans JP']],
  reduce:'山なみは流れず、待った後の形へすぐ替わります。かごと吹き流しは、その時の風のかたむきで止まっています。',
  prompt:`${R_NERAI}風で止まった理由を見て、動かしてよいか、まだ止めておくかを決める、[[ロープウェイの会社（架空）]]の画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：上に、動かせるかを言い切る見出しと、止まった理由。まん中に、画面の幅いっぱいの山なみと、2本のロープにかごを1台ずつ。下の面に、待つボタン、決まり3つ、決めるボタン。
・見せ方：線をこえた峰は赤、弱い風が続く所は緑の谷。いまの風の数は、山の右はしに付ける。
・動き：待つと、山なみが左へ流れて新しい風が足される。突風で数え直し。かごのゆれは、おくれて静まる。
・終わり方：決まりが欠けたら、足りない物を全部知らせて、動かさない。「まだ止めておく」も、次に見る時刻を残す正しい終わりにする。
・入れない物：丸いメーター、数字のカード、左のメニュー、暗い背景に光る線。
・ことわり：架空の決まりで、本当の安全の判断には使えないと、画面に書く。
【中身】
${XS.list(R_NAKA)}
【文字】
${XS.list(R_MOJI)}
【色】
${XS.list(R_IRO)}
【絵】SVG で描く
${XS.list(R_E)}
【動き】
${XS.list(R_UGOKI)}
【状態】
${XS.list(R_SIAGE)}`,
  code:`<!-- このまま .html として保存すると動く。山なみと決まり1つだけの、いちばん小さい形 -->
<svg viewBox="0 0 480 240" width="480" style="background:#c9d3d9">
  <defs><clipPath id="yama"><path id="kata"/></clipPath></defs>
  <g clip-path="url(#yama)"><rect width="480" height="240" fill="#2c3e4a"/><rect id="tani" height="240" fill="#1c8f63"/><rect width="480" height="90" fill="#d23a24"/></g>
  <path d="M0 90H480" stroke="#17242d" stroke-width="2" stroke-dasharray="7 5"/><text x="6" y="84">15m/s</text>
</svg>
<p id="bun"></p>
<button id="matsu">1分待つ</button>
<script>
const KAZE = [13.6, 14.8, 16.2, 17.4, 21.4, 19.8, 18.3, 15.6, 14.2, 13.1, 12, 16.3, 14.1, 12.8, 11.6, 10.9, 11.4, 10.2, 9.8, 9.1, 9.6, 8.7];
const SEN = 15, TSUZUKU = 10, HABA = 24;       // 限りの線、続く分数、1分の横はば
let ima = 8;                                   // いま、何分めか
function kaku(){
  const y = (kaze) => 240 - kaze * 10;         // 0m/s が、いちばん下
  kata.setAttribute('d', 'M0 240' + KAZE.slice(0, ima + 1).map((k, i) => 'L' + i * HABA + ' ' + y(k)).join('') + 'V240Z');
  let fun = 0;                                 // 弱い風が、いくつ続いているか
  while (ima - fun >= 0 && KAZE[ima - fun] < SEN) fun++;
  tani.setAttribute('x', Math.max(0, (ima - fun + .5) * HABA)); tani.setAttribute('width', fun * HABA);
  bun.textContent = 'いま ' + KAZE[ima] + 'm/s。弱い風が ' + fun + '分。' + (fun >= TSUZUKU ? '動かせます（架空の決まり）' : 'まだ、動かせません');
}
matsu.onclick = () => { if (ima < KAZE.length - 1) ima++; kaku(); };
kaku();
<\/script>`,
});

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'data', label:'数と見守り', icon:'▥',
  intro:'いま大丈夫か、次に何をするかが分かる<b>数の画面</b>です（数字はすべて架空）。',
  sections:[{ title:'', items:pick('house', 'pan', 'anketo', 'ropeway') }] }));
VD.annotate(TABS, {
  [IT.ropeway.name]:{ source:[['索道施設に関する技術上の基準を定める省令（e-Gov 法令検索）', 'https://laws.e-gov.go.jp/law/362M50000800016'], ['スキー場のリフトは風速何メートルで止まる？（ウェザーニュース、2025年12月）', 'https://weathernews.jp/news/202512/170136/']], checked:'2026年12月24日',
    verify:'省令は、風などで危険のおそれがある時に運転を一時中止する等の処置を求めていますが、風速の数は書いていません。止める風速や再開の手順は、会社ごとに決めています。この画面の「15m/sより弱い風が10分」「ゆれ3度」「20m/sで停止」は、画面のために作った架空の決まりです。本当の安全の判断には使えません。' },
  [IT.house.name]:{ source:[['大規模いちご生産技術導入マニュアル（北海道農政部ほか・農研機構のサイト）', 'https://www.naro.go.jp/publicity_report/publication/files/Large-scale_facility_gardening_manual_Strawberry.pdf']], checked:'2026年12月24日',
    verify:'「18〜25℃」は、資料の「いちごの生育温度は昼で18〜25℃」によります。資料は北海道の施設のためのもので、品種・時期・地域で変わります。農園、棟ごとの温度、下がる速さは架空です。栽培の判断には使えません。' },
});
})();
