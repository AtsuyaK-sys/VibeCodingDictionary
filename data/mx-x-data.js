/* 実践例集 — 数と見守り。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const { clamp, lerp, rng, ease } = MX, { sin, cos, min, max, PI, abs, exp, round, floor, ceil } = Math;
const IT = {};
const N = (v) => +v.toFixed(1), P = (x, y) => N(x) + ' ' + N(y), pts = (L) => L.map((p) => P(p[0], p[1])).join('L');
// 書体は、その画面が開かれた時に1回だけ読みこむ
const fonts = new Set(), font = (q) => { if (fonts.has(q)) return; fonts.add(q); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + q + '&display=swap'; document.head.append(l); };
let uid = 0;   // id が、作り直しやほかの件と重ならないようにする
const ids = (S, k) => { const u = k + (++uid); S.root.querySelectorAll('*').forEach((n) => ['id', 'for', 'name', 'aria-describedby', 'aria-labelledby'].forEach((a) => { const v = n.getAttribute(a); if (v && v.includes('ID-')) n.setAttribute(a, v.replace(/ID-/g, u + '-')); })); };
const topOf = (S, q) => { const y = S.$(q).getBoundingClientRect().top - (parseFloat(getComputedStyle(S.root).getPropertyValue('--xs-top')) || 0) - 12; if (y < 0) window.scrollBy({ top:y, behavior:S.still ? 'auto' : 'smooth' }); };   // 上の帯にかくれない所まで

/* ---------- いちごハウス ---------- ハウスの形が、そのまま温度計。地面が0℃、屋根のてっぺんが40℃。あたたかい空気の高さが温度で、3棟を同じ線でくらべる */
const MADO = ['閉める', '半分', '全開'];
const TOU = [   // 天窓を 閉める・半分・全開 にした時に、落ち着く温度。はじめの天窓
  { t:[29.6, 22.4, 16.8], m:1 }, { t:[31.4, 23.6, 17.2], m:0 }, { t:[20.8, 16.2, 14], m:0 }];
const TLO = 18, THI = 25, TAU = 5, SOKU = 4, MACHI = 25;   // ちょうどよい温度、近づく速さ（分）、見本の速さ（1秒＝4分）、落ち着くまで（分）
const jikoku = (m) => floor(m / 60) + ':' + String(floor(m % 60)).padStart(2, '0');
const madoSvg = (i) => `<svg viewBox="0 0 44 26" aria-hidden="true"><path class="w" d="M4 24Q6 9 22 7"/><path class="w" d="M34 11.500Q39 16 40 24"/><g transform="rotate(${[0, -22, -44][i]} 22 7)"><path class="f" d="M22 7Q29 7.500 34 11.500"/></g></svg>`;
const houseHTML = `
  <header class="na" data-box><p class="en">ひなた農園　いちごハウス</p><h3><output></output></h3><p class="imi">空気の高さが、温度です。<b>18</b>と<b>25</b>の線の間なら、ちょうどよい。</p></header>
  <p class="toki"><output class="ck">13:10</output><span>2月16日（火）晴れ</span><span>外は12℃</span></p>
  <div class="obi" aria-hidden="true"><div>${TOU.map(() => '<output></output>').join('')}</div></div>
  <div class="zu">
    ${TOU.map((_, i) => `<div class="e e${i}" data-pic="ハウス"></div>`).join('')}
    <svg class="kuki" aria-hidden="true"></svg>
    <svg class="mae1" aria-hidden="true"></svg>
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
  <footer data-box><p>天窓を変えると、1秒で4分ずつ進みます。</p><p>3号棟には、日よけの幕を張っています。</p><p>農園も温度も、架空です。栽培の判断には使えません。</p></footer>`;

function house(S){
  font('B612:wght@700');
  const { $, $$, w, nar, data } = S, D = data.t ? data : Object.assign(data, { t:TOU.map((h) => h.t[h.m]), m:TOU.map((h) => h.m), t0:null, ck:790, end:0, sent:false });
  const K = nar ? 250 : 340, up = nar ? 26 : 46, G = up + K, ml = nar ? 27 : 58, mr = nar ? 7 : 22, hw = (w - ml - mr) / 3, y = (t) => G - t / 40 * K, zu = $('.zu');
  zu.style.height = G + 'px'; S.root.style.setProperty('--ml', ml + 'px'); S.root.style.setProperty('--mr', mr + 'px'); S.root.style.setProperty('--k', K + 'px');
  ids(S, 'h');
  // ハウス1棟の形。u = -1〜1 が左右、屋根はまん中がいちばん高い
  const X0 = TOU.map((_, i) => ml + hw * i), yr = y(40), ye = y(20), rf = (i, u) => [X0[i] + hw / 2 + u * hw / 2, yr + (ye - yr) * abs(u) ** 2.3];
  const arc = (i, a, b, n = 24) => Array.from({ length:n + 1 }, (_, k) => rf(i, lerp(a, b, k / n)));
  const FU = .62, st = { mado:D.m.map((m) => m / 2) };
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
    // 天窓から逃げる、あたたかい空気。温度の差があるほど濃く、多い
    const f = clamp((t - TOU[i].t[D.m[i]]) / 6) * clamp(st.mado[i] * 2), p = [...YU[i].children]; YU[i].style.opacity = f > .02 ? 1 : 0;
    if (f > .02) p.forEach((q, k) => { const [cx, cy] = rf(i, .2), sc = nar ? .5 : 1, c = (clock * .55 + k / 7) % 1, r = (17 + 12 * f) * sc * sin(PI * min(1, c * 1.25 + .12)) * (1 - c * .55), x = cx + (22 + k % 2 * 14 + sin(c * 7 + k) * 13 * c + c * 34) * sc, h = cy + (24 - c * (nar ? 130 : 150)) * sc; q.setAttribute('d', r > .4 ? `M${P(x, h + r)}C${P(x - r * 1.5, h + r * .5)} ${P(x - r * .9, h - r * .9)} ${P(x + r * .2, h - r * 1.7)}C${P(x + r * .5, h - r * .7)} ${P(x + r * 1.7, h + r * .3)} ${P(x, h + r)}Z` : 'M0 0'); q.style.opacity = clamp(f * 2.2) * (1 - c * c); });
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
    if (!check()){ const b = [...who('hot'), ...who('cold'), ...ugoki()][0]; $$('fieldset')[b].querySelector('input:checked').focus({ preventScroll:true }); return; }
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
  ['上', '「[[ひなた農園　いちごハウス]]」、見出し、「空気の高さが、温度です。18と25の線の間なら、ちょうどよい。」。右に時刻「13:10」「2月16日（火）晴れ」「外は12℃」'],
  ['見出しの文', '「2号棟が、暑すぎます。」「2号棟が、下がっています。」「2号棟が、冷えすぎです。」「3棟とも、ちょうどよい。」を、温度で替える'],
  ['天窓を「閉める・半分・全開」にした時に、落ち着く温度', ['[[1号棟　29.6・22.4・16.8℃（はじめは半分）]]', '[[2号棟　31.4・23.6・17.2℃（はじめは閉める）]]', '[[3号棟　20.8・16.2・14.0℃（はじめは閉める）]]']],
  ['計算', '落ち着く温度との差が、5分ごとに約0.37倍（eの−1乗）になる。25分で止める'],
  ['空気の中', '温度（小数1けた）と「暑すぎ・ちょうどよい・冷えすぎ」'],
  ['地面の下', '棟ごとに「1号棟の天窓」とラジオボタン3つ。その下に、次にする事の1文と、ボタン「見回りを記録する」'],
  ['いちばん下', '「天窓を変えると、1秒で4分ずつ進みます。」「3号棟には、日よけの幕を張っています。」「農園も温度も、架空です。栽培の判断には使えません。」'],
  ['大きさ', '0℃から40℃まで340px（スマホ250px）。スマホでも3棟は横並びのまま、天窓のボタンだけ縦に積む'],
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
  ['3号棟の幕', '屋根のすぐ内側に、黒い点線'],
];
const H_UGOKI = [
  ['天窓', '半分は22度、全開は44度。1秒に0.9回・減衰比0.85のばねで、重く開く'],
  ['空気のかたまり', '7つのしずく形。次々に昇りながら小さくなって消え、落ち着く温度に近いほど少ない'],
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
  kata:['[[見守る物]]の断面を、そのまま[[計器]]に見立てる。中を満たす高さが、いまの[[数]]。', '[[ちょうどよい範囲]]の線を、全部の[[物]]に1本で通し、はみ出した物を見つけさせる。', 'なおすボタンは、その[[物]]のま下に置く。押すと[[原因]]が動き、[[数]]が追いかけて変わる。', '変える前の高さを点線で残し、[[いくつ変わったか]]を書く。範囲に入ったら、記録できる。'],
  tags:['見守り', '温度', '断面図', '記録'],
  desc:'3棟のいちごハウスを見回る画面です。ハウスの形がそのまま温度計で、棟の中を満たす空気の高さが、いまの温度です。25℃の線をこえた2号棟だけが赤く、天窓をあけると、熱い空気がちぎれて逃げ、空気の高さと数がいっしょに下がります。あけすぎると、こんどは冷えすぎます。3棟とも線の間に入ったら、見回りを記録します。',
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
      ask:'天窓をあけると、[[あたたかい空気]]が逃げて温度が下がるのを、目で確かめられる画面にします。棒がのびて天窓が持ち上がり、すき間から空気のかたまりがちぎれて昇り、空気の高さと数がいっしょに下がる順です。はじめは速く、だんだんゆっくり。25℃の線を切ったら、赤から緑へ替えます。変えた棟だけを動かし、はじめの高さは点線で残してください。温度の数が画面の外にある間だけ、上に小さな帯を出します。',
      mine:'原因（天窓）→ 逃げる物 → 数、の順に動かす。表の「時間」は、本当は何分かかる事を、何秒で見せるかに書きかえる。',
      tries:[['もう一度動かす', (S) => S.play()], ['あけすぎてみる', (S) => S.over()]],
      uses:[['motion-creatures/weather', 'たき火：炎がくびれて、ちぎれる', '熱い空気が、つながった煙でなく、ちぎれたかたまりで昇る所を使いました。', '.zu'],
        ['motion-math/interp', '指数関数的な減衰', '落ち着く温度との差が、同じ時間ごとに同じ割合でへります。だから、だんだんゆっくりになります。', '.su1']] },
    { id:'done', now:'線の外の棟が残っていたら、記録できない。変える棟を枠で示す。', facts:H_SIAGE, open:(S) => S.check(),
      ask:'[[暑い棟]]を残したまま、見回りを終えてしまわない画面にします。線の外の棟があるのにボタンを押したら、記録せずに、どの棟を、どうして、いつまで待つのかを、ボタンのすぐ下に文で出してください。あけすぎて冷えた時も同じです。いま変える棟の天窓は、枠でかこみます。全部が線の間に入って記録したら、地面の下だけを、時刻と3棟の温度の控えに替えます。',
      mine:'控え＝次の人が見て分かる物。いつ・どれが・いくつで・何をしたか。',
      changes:[['いま変える棟', 'fieldset[data-j=hot]', '黄色の枠', (S) => S.reset()], ['まちがいの知らせ', '.err', 'どの棟を、どうするか', (S) => S.check()], ['記録の控え', '.ato', '時刻と、3棟の温度', (S) => S.rec()]],
      tries:[['暑いまま記録してみる', (S) => S.check(), '.err']],
      uses:[['ux-writing/errors', 'エラーの3要素', 'どの棟が、なぜだめで、どうすればよいかを、1つの知らせに入れました。', '.err']] },
  ],
  fixes:[
    ['数字のカードが3枚と、丸いメーターが並ぶ、よくある管理画面になった。', 'カードと丸いメーターを使わないでください。[[ハウス3棟の断面図]]を横につなげて画面いっぱいに描き、中を満たす空気の高さで[[温度]]を表します。[[18℃と25℃]]の線は、3棟に1本で通します。'],
    ['天窓を押したとたんに数が替わり、本当に下がったのか分からない。', '数だけを替えないでください。天窓が開く、空気が逃げる、空気の高さと数が下がる、の順に、約6秒かけて見せます。はじめの高さは点線で残し、下がった分を「−7.8℃」のように書いてください。'],
  ],
  recipe:[['目もり', '地面が0℃、屋根のてっぺんが40℃。340px（スマホ250px）'], ['温度の動き', '1秒で4分。差が5分ごとに約0.37倍'], ['天窓', '半分22度、全開44度。1秒に0.9回・減衰比0.85'], ['しまの厚み', '102・46・40px、残り'], ['色', '桃 #e8d2cd、赤 #c81f30、緑 #23693e、地面 #1b4a2e'], ['線', '18℃と25℃。3棟に1本で通す']],
  reduce:'天窓・空気・温度は、25分後の形へすぐ替わります。はじめの高さの点線と、下がった分の数は、同じように出ます。',
  prompt:`${H_NERAI}[[18℃と25℃]]の線の間なら、ちょうどよい温度です。暑すぎる棟を見つけ、天窓をあけ、下がるのを確かめて記録する、[[農園（架空）]]の見守りの画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：3棟を横につなげ、画面の左右いっぱいに置く。2本の線は3棟に通す。地面から下は1枚の濃い面にして、どの棟も、そのま下に天窓のボタンを置く。いちばん下で記録する。
・数：温度は、空気の上の面のすぐ下に、白く大きく書く。面が下がれば、数もいっしょに下がる。
・動き：棒がのびて天窓が持ち上がる → すき間から、空気のかたまりがちぎれて昇る → 空気の高さと数が、はじめは速く、だんだんゆっくり下がる。動くのは、変えた棟だけ。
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

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'data', label:'数と見守り', icon:'▥',
  intro:'いま大丈夫か、次に何をするかが分かる<b>数の画面</b>です（数字はすべて架空）。',
  sections:[{ title:'', items:pick('house', 'pan', 'anketo', 'ropeway') }] }));
VD.annotate(TABS, {
  [IT.house.name]:{ source:[['大規模いちご生産技術導入マニュアル（北海道農政部ほか・農研機構のサイト）', 'https://www.naro.go.jp/publicity_report/publication/files/Large-scale_facility_gardening_manual_Strawberry.pdf']], checked:'2026年12月24日',
    verify:'「18〜25℃」は、資料の「いちごの生育温度は昼で18〜25℃」によります。資料は北海道の施設のためのもので、品種・時期・地域で変わります。農園、棟ごとの温度、下がる速さは架空です。栽培の判断には使えません。' },
});
})();
