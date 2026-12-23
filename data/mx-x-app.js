/* 実践例集 — 道具とアプリ。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const { clamp, lerp, rng } = MX, { sin, cos, min, max, floor, ceil, round, sqrt, abs, PI } = Math;
const IT = {};
const line = (x) => x, comma = (n) => n.toLocaleString('ja-JP'), half = (s) => String(s).normalize('NFKC');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
let uidN = 0;   // id と for を、作り直しやほかの件と重ならない名前に替える
const ids = (S) => { const u = 'ap' + (++uidN); S.root.querySelectorAll('[id^="ID-"],[for^="ID-"],[name^="ID-"],[aria-describedby],[aria-labelledby],[list]').forEach((n) => ['id', 'for', 'name', 'aria-describedby', 'aria-labelledby', 'list'].forEach((a) => { const v = n.getAttribute(a); if (v) n.setAttribute(a, v.replace(/ID-/g, u + '-')); })); return u; };

/* ---------- おこづかいロール ---------- 巻いてある紙＝まだ使っていないお金、機械から出た紙＝使ったお金。100円で紙が1行（20px）出る */
const KIND = ['おやつ', 'のみもの', '本', '文ぼうぐ', '交通', 'そのほか'];
const KAU = [[15, 4, 'バス往復', 420], [12, 0, 'たい焼き', 240], [9, 1, '麦茶', 130], [6, 2, '文庫本', 770], [4, 0, '肉まん', 180], [2, 3, 'ペンのしん', 220]];   // 日, 種類, 品名, 円（新しい順）
const MOTO = 5000, NOKORI_HI = 13, GYO = 20, KY = GYO / 100;
const kaiHTML = `<div class="wa">
  <header class="dai" data-box><h3>おこづかいロール</h3><p class="kyo">2027年11月18日（木）</p>
    <div class="hi"><p>今日を入れて、あと${NOKORI_HI}日</p><p class="ichi"><span>1日</span><output class="per"></output><span>まで</span></p></div></header>
  <div class="maki"><div class="e" data-pic="巻いた紙"></div><p class="noko"><span>のこり</span><output class="left"></output></p></div>
  <form class="ki" data-box novalidate>
    <fieldset class="ka"><legend>なにに使った</legend><div>${KIND.map((k, i) => `<label><input type="radio" name="ID-k" value="${i}"${i ? '' : ' checked'}><i class="gara g${i}" aria-hidden="true"></i><span>${k}</span></label>`).join('')}</div></fieldset>
    <p class="f f1"><label for="ID-n">品名（任意）</label><input id="ID-n" type="text" maxlength="6" autocomplete="off"></p>
    <p class="f f2"><label for="ID-y">いくら</label><span><input id="ID-y" type="text" inputmode="numeric" maxlength="5" autocomplete="off" aria-describedby="ID-e ID-m"><i>円</i></span></p>
    <div class="mado"><p class="msg" id="ID-m"><output></output></p><p class="err" id="ID-e" hidden></p><button type="button" class="undo" hidden><output>取り消す</output></button></div>
    <button type="submit" class="go">印字する</button>
    <i class="ha" aria-hidden="true"></i>
  </form>
  <div class="kami"><div class="mono" aria-hidden="true"></div><div class="obi"><div class="nagare"><ol></ol>
    <div class="moto"><p><span>11月のおこづかい</span><b>${comma(MOTO)}円</b></p></div></div></div></div>
  <section class="uti" data-box aria-label="使ったお金の内わけ"><p class="tk"><span>使ったお金</span><output class="used"></output></p>
    <dl>${KIND.map((k, i) => `<div><dt><i class="gara g${i}" aria-hidden="true"></i>${k}</dt><dd><output class="s${i}"></output></dd></div>`).join('')}</dl></section>
  <footer data-box><p>紙1行が、100円です。</p><p>金額も品物も、架空です。</p></footer></div>`;

function kaimono(S){
  const { $, $$, w, nar, data } = S, D = data; D.add = D.add || []; D.k = D.k || 0; D.nm = D.nm || ''; D.yen = D.yen || '';
  ids(S);
  const form = $('form'), nm = $('.f1 input'), yn = $('.f2 input'), er = $('.err'), undo = $('.undo'), ol = $('ol'), nag = $('.nagare');
  const all = () => [...D.add.map((a) => [18, ...a]), ...KAU], used = () => all().reduce((s, a) => s + a[3], 0), tall = (y) => max(GYO, y * KY);
  const big = (n, u = '円') => `<b>${comma(n)}</b>${u}`;
  /* 巻いた紙を、正面から見た円柱で描く。半径は、残りの紙の面積から決める */
  const PW = nar ? w - 62 : min(600, w * .6), H = nar ? 168 : 256, R = H / 2 - 8, C = R * .24, mid = H / 2, X = nar ? 50 : 40, Q = nar ? .17 : .24, VW = PW + X + (nar ? 12 : 40);   // Q = 紙の端の、丸のつぶれ具合
  S.root.style.setProperty('--pw', PW + 'px'); S.root.style.setProperty('--mh', H + 'px');
  const e = $('.e'); e.innerHTML = `<svg viewBox="0 0 ${VW} ${H}" width="${VW}" height="${H}" role="img"><rect class="ushiro" x="${X}" width="${PW}" y="${mid}" height="${mid}"/><g class="ude"><rect x="${X + PW + (nar ? 0 : 24)}" width="${nar ? 12 : 12}" y="${mid - C * .8}" height="${H}"/><path d="M${X - 18} ${mid - C * .8}h12V${H}h-12z"/><rect x="${X - 24}" width="${PW + 48}" y="${mid - C * .55}" height="${C * 1.1}" rx="3"/></g><g class="tsutsu"><rect class="t0" x="${X}" width="${PW}"/><rect class="t1" x="${X}" width="${PW}"/><rect class="t2" x="${X}" width="${PW}"/><rect class="t3" x="${X}" width="${PW}"/></g><path class="kei"/><g class="aka"><rect x="${X}" width="${nar ? 9 : 16}"/><rect x="${X + PW - (nar ? 9 : 16)}" width="${nar ? 9 : 16}"/></g><g class="hashi"><ellipse class="h0"/>${[0, 1, 2, 3, 4].map(() => '<ellipse class="h1"/>').join('')}<ellipse class="h2"/></g></svg>`;
  const T = [...e.querySelectorAll('.tsutsu rect')], kei = e.querySelector('.kei'), aka = [...e.querySelectorAll('.aka rect')], hs = [...e.querySelectorAll('.hashi ellipse')];
  const box = (n, y0, y1) => { n.setAttribute('y', y0.toFixed(1)); n.setAttribute('height', max(0, y1 - y0).toFixed(1)); };
  function roll(out){   // out = 出した紙の長さ（円）
    const f = clamp(1 - out / MOTO), r = sqrt(C * C + (R * R - C * C) * f);
    box(T[0], mid - r, mid + r); box(T[1], mid - r, mid - r * .82); box(T[2], mid + r * .55, mid + r * .84); box(T[3], mid + r * .84, mid + r); aka.forEach((a) => box(a, mid - r, H)); hs.forEach((n, i) => { const q = i === 6 ? C : i ? r - (r - C) * i / 6 : r; n.setAttribute('cx', X + PW); n.setAttribute('cy', mid); n.setAttribute('rx', q * Q); n.setAttribute('ry', q); });
    let d = ''; const o = (out * KY) % GYO; for (let s = -3 * r; s < 3 * r; s += GYO){ const a = (floor(s / GYO) * GYO + o) / r; if (abs(a) < PI / 2) d += `M${X} ${(mid + sin(a) * r).toFixed(1)}h${PW}`; } kei.setAttribute('d', d);
    { const o = round(out); $('.left').innerHTML = big(MOTO - o); $('.used').innerHTML = big(o); $('.per').innerHTML = big(max(0, floor((MOTO - o) / NOKORI_HI))); } S.root.classList.toggle('low', MOTO - out < 1000);
  }
  function lineOf([d, k, n, y], i){ return `<li style="--h:${tall(y)}px"${i < D.add.length ? ' class="new"' : ''}><i class="gara g${k}" aria-hidden="true"></i><p><output>${d}日</output><output class="hn">${esc(n)}</output><b><output>${comma(y)}円</output></b></p></li>`; }
  function paint(){
    const L = all(), u = used(), left = MOTO - u; ol.innerHTML = L.map(lineOf).join('');
    
    KIND.forEach((k, i) => { $('.s' + i).textContent = comma(L.filter((a) => a[1] === i).reduce((s, a) => s + a[3], 0)) + '円'; });
    const max1 = floor(u * KY / 200); $('.mono').innerHTML = Array.from({ length:max(1, max1) }, (_, i) => `<span style="top:${(i + 1) * 200}px"><output>${(i + 1) * 1000}</output></span>`).join('') + `<i style="height:${u * KY}px"></i>`;
    $$('.ka input').forEach((x) => { x.checked = +x.value === D.k; }); undo.hidden = !D.add.length || !!D.typing;
    return left;
  }
  const val = () => { const n = parseInt(half(yn.value).replace(/[^\d]/g, ''), 10); return n > 0 ? n : 0; };
  const msg = (t) => { $('.msg output').textContent = t; $('.msg').hidden = false; er.hidden = true; yn.setAttribute('aria-invalid', 'false'); };
  const bad = (t) => { er.textContent = t; er.hidden = false; $('.msg').hidden = true; yn.setAttribute('aria-invalid', 'true'); };
  function yosoku(){   // 打っている間に、買った後の残りを見せる
    const y = val(), left = MOTO - used(); D.typing = !!y; undo.hidden = !D.add.length || !!y;
    if (!y) msg(D.add.length ? done() : 'いくらかを入れると、買った後の残りが、ここに出ます。');
    else if (y > left && S.has('done')) bad(`紙が足りません。あと${comma(left)}円までです。`);
    else msg(`買うと、のこり${comma(left - y)}円。1日${comma(max(0, floor((left - y) / NOKORI_HI)))}円までになります。`);
  }
  const done = () => `${D.add[0][1]} ${comma(D.add[0][2])}円を、印字しました。`;
  /* 印字：紙を1行ずつ送る。1行ごとに、送る・止まるをくり返す。最後に刃が左から右へ走って、ミシン目を入れる */
  let stop = () => {}; const ha = $('.ha');
  function feed(y, back){
    stop(); const h = tall(y), n = ceil(h / GYO), t1 = n * .075, t2 = back ? 0 : .26, sec = t1 + t2, base = used() - (back ? 0 : y), li = ol.firstElementChild; if (li && !back) li.style.setProperty('--cut', 0);
    stop = S.tween(sec, (k) => {
      const t = k * sec, i = min(n, floor(t / .075 + 1e-6)), f = i >= n ? 0 : clamp((t / .075 - i) / .6), p = min(h, (i + f * f * (3 - 2 * f)) * GYO), q = back ? h - p : p;
      nag.style.transform = `translateY(${(back ? q : q - h).toFixed(1)}px)`; roll(base + y * (q / h));
      const c = back ? 1 : clamp((t - t1) / t2); ha.style.setProperty('--c', c); ha.classList.toggle('on', c > 0 && c < 1); if (li && !back) li.style.setProperty('--cut', c);
    }, line);
  }
  function add(k, n, y){ stop(); D.add.unshift([k, n || KIND[k], y]); D.typing = false; paint(); feed(y); msg(done()); const left = MOTO - used(); S.say(`${done()}のこり${comma(left)}円。1日${comma(max(0, floor(left / NOKORI_HI)))}円まで。`); }
  S.on('.ka input', 'change', (ev) => { D.k = +ev.target.value; });
  S.on(nm, 'input', () => { D.nm = nm.value; }); S.on(yn, 'input', () => { D.yen = yn.value; yosoku(); });
  const check = () => { const y = val(), left = MOTO - used(); if (!y){ bad('いくらかが、まだです。数字で入れてください。'); return false; } if (y > left){ bad(`紙が足りません。あと${comma(left)}円までです。`); return false; } return true; };
  S.on(form, 'submit', (ev) => { ev.preventDefault(); if (S.has('done') && !check()){ yn.focus(); return; } add(D.k, half(nm.value).trim(), val()); nm.value = yn.value = D.nm = D.yen = ''; yn.focus({ preventScroll:true }); });
  S.on(undo, 'click', () => { const a = D.add.shift(); stop(); paint(); feed(a[2], true); msg(`${a[1]} ${comma(a[2])}円を、取り消しました。`); S.say(`${a[1]}を取り消しました。のこり${comma(MOTO - used())}円。`); yn.focus({ preventScroll:true }); });
  S.onStep(() => { if (!er.hidden) yosoku(); });
  const zero = () => { stop(); D.add = []; D.typing = false; nm.value = yn.value = D.nm = D.yen = ''; };
  S.buy = (k, n, y) => { zero(); add(k, n, y); };
  S.empty = () => { zero(); paint(); roll(used()); check(); };
  S.over = () => { zero(); paint(); roll(used()); yn.value = D.yen = '3500'; yosoku(); };
  S.low = () => { zero(); add(2, '図鑑', 2200); };
  S.undo = () => { if (!D.add.length) S.buy(0, 'ドーナツ', 640); };
  nm.value = D.nm; yn.value = D.yen; paint(); roll(used()); yosoku();
}

IT.kaimono = XS.item({
  cls:'mx-x-app-kaimono', name:'おこづかいの記録：使ったお金だけ紙が出て、巻いた紙が細くなる', en:'Pocket Money Roll',
  tags:['記録', 'お金', '単色', '等幅'], desc:'…', html:kaiHTML, build:kaimono,
  steps:[
    { id:'frame', now:'…', ask:'…。…。', facts:[['a', 'b']], uses:[] }, { id:'type', now:'…', ask:'…。…。', uses:[] }, { id:'color', now:'…', ask:'…。…。', uses:[] }, { id:'art', now:'…', ask:'…。…。', uses:[] },
    { id:'move', now:'…', ask:'…。…。', at:'.obi li:first-child, .ha', show:(S) => S.buy(0, 'ドーナツ', 640), uses:[] }, { id:'done', now:'…', ask:'…。…。', uses:[], open:(S) => S.empty() } ],
  fixes:[], recipe:[], reduce:'', prompt:'…', code:'',
});

/*<mizu>*/
/* ---------- 窓ぎわの水やり帳 ---------- 棚の鉢の並びが、そのまま一覧。鉢の濃い所が、残っている水。水をやると、下の葉から順に起きる */
const KYO = 19, DAY5 = (d) => '日月火水木金土'[new Date(2027, 4, d).getDay()];
const HACHI = [   // 名前, 何日ごと, 前に水をやった日（5月）, 絵の高さ, 鉢[上の幅, 下の幅, 高さ], 棚（0 = 上の段、1 = 下の段）, 左からの位置%
  ['ゴムの木', 10, 13, 470, [132, 98, 108], 1, 13.5], ['シダ', 2, 17, 206, [104, 78, 82], 0, 60], ['バジル', 1, 18, 206, [98, 74, 84], 0, 37.5], ['サボテン', 21, 7, 212, [92, 68, 74], 1, 35.5],
  ['ポトス', 5, 13, 156, [100, 76, 76], 0, 85.5], ['<ruby>多肉<rt>たにく</rt></ruby>', 14, 11, 132, [118, 92, 56], 1, 54], ['ゼラニウム', 3, 17, 236, [108, 80, 88], 1, 73.5],
].map(([n, every, last, h, pot, dan, x]) => ({ n, p:n.replace(/<rt>.*?<\/rt>|<[^>]+>/g, ''), every, last, h, pot, dan, x, left:last + every - KYO }));
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(t))).toString(16).padStart(2, '0')).join('');
const mizuHTML = `<div class="wa">
  <header data-box><p class="na">窓ぎわの水やり帳</p><h3><span class="t1"><output class="h1"></output></span><output class="h2"></output></h3><p class="kyo">2027年5月19日（水）</p></header>
  <div class="mado"><ol class="youka" data-box aria-label="7日分の、水やりの数">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<li><span>${i ? DAY5(KYO + i) : '今日'}</span><b>${KYO + i}</b><output class="tsubu"></output></li>`).join('')}</ol>
    <ul class="tana">${HACHI.map((q, i) => `<li class="d${q.dan}" style="--x:${q.x}%;--h:${q.h}px"><label><input type="checkbox" value="${i}"><span class="e" data-pic="${q.p}"></span><span class="fuda"><b>${q.n}</b><output></output><small>${q.every === 1 ? '毎日' : q.every + '日ごと'}</small></span></label></li>`).join('')}</ul>
    <i class="ita a" aria-hidden="true"></i><i class="ita b" aria-hidden="true"></i></div>
  <div class="hashi" data-box><p class="msg"><output></output></p><p class="err" hidden></p><button type="button" class="yaru" hidden><output>それでも、やった</output></button></div>
  <footer data-box><p>鉢の色の濃い所が、残っている水です。</p><p>日数は見本です。育て方の目安ではありません。</p></footer></div>`;

/* 草木の絵。根元のまん中が (0, 0)、上がマイナス。w = 葉ごとのしおれ具合（1 = たれた、0 = 起きた）。葉の番号は下から */
const dir = (s, e) => [s * cos(e), -sin(e)], P1 = (n) => n.toFixed(1), pp = (p) => P1(p[0]) + ' ' + P1(p[1]), add2 = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k];
function ha(p, s, e, len, wid, bend = .3){   // 葉1枚：つけ根、左右、上向きの角度、長さ、幅、先のたれ
  const a = add2(p, dir(s, e), len * .5), b = add2(a, dir(s, e - bend), len * .5), dx = b[0] - p[0], dy = b[1] - p[1], L = Math.hypot(dx, dy) || 1, n = [-dy / L * wid * .66, dx / L * wid * .66];
  const c = (q, k, m) => pp([q[0] + n[0] * k + dx * m, q[1] + n[1] * k + dy * m]);
  return [`M${pp(p)}C${c(p, 1, .12)} ${c(a, 1, .12)} ${pp(b)}C${c(a, -1, .12)} ${c(p, -1, .12)} ${pp(p)}Z`, `M${pp(p)}Q${pp(a)} ${pp(add2(p, [dx, dy], .9))}`];
}
const G = { deep:'#1f5138', mid:'#3c7a43', lite:'#6d9c48', kare:'#b3ab6c' };
const sag = (e, w, k = 1.7) => max(-1.35, e - k * w);
const KUSA = [
  function gomu(w, H){ const o = [], N = 11, y0 = -100, T = H - 40, at = (k) => [sin(k * 2.6) * 9, y0 - (T - 100) * k]; let d = 'M' + pp(at(0)); for (let i = 1; i <= 12; i++) d += 'L' + pp(at(i / 12)); o.push([d, 0, '#6b4a35', 7]);
    for (let i = 0; i < N; i++){ const k = .1 + .86 * i / (N - 1), s = i % 2 ? 1 : -1, l = lerp(104, 62, k), [a, b] = ha(at(k), s, sag(lerp(.2, .95, k), w[i]), l, l * .46 * (1 - .4 * w[i]), .35); o.push([a, mix(i % 3 ? G.deep : '#2a6444', G.kare, w[i] * .8)], [b, 0, '#7fa58a', 1.4]); }
    const t = at(1); o.push([`M${P1(t[0] - 4)} ${P1(t[1] + 6)}Q${P1(t[0] - 3)} ${P1(t[1] - 20)} ${P1(t[0] + 3)} ${P1(t[1] - 34)}Q${P1(t[0] + 7)} ${P1(t[1] - 14)} ${P1(t[0] + 4)} ${P1(t[1] + 6)}Z`, '#b5583a']); return o; },
  function shida(w){ const o = [], N = 13; for (let j = 0; j < N; j++){ const i = [0, 12, 1, 11, 2, 10, 3, 9, 4, 8, 5, 7, 6][j], k = i / (N - 1) * 2 - 1, s = k < 0 ? -1 : 1, v = w[floor(j * 9 / N)], L = lerp(118, 104, abs(k)); let p = [k * 26, -74], e = lerp(1.45, .5, abs(k)) - v * .75, st = 'M' + pp(p), lf = '';
      for (let q = 1; q <= 15; q++){ e -= lerp(.055, .12, abs(k)) + v * .16; e = max(-1.5, e); p = add2(p, dir(s, e), L / 15); st += 'L' + pp(p); const m = 25 * sin(PI * (q / 15 * .88 + .1)) * (1 - .35 * v); for (const z of [-1, 1]) lf += `M${pp(p)}l${pp([dir(s, e + z * 1.05)[0] * m, dir(s, e + z * 1.05)[1] * m])}`; }
      o.push([lf, 0, mix(j % 2 ? '#5b9148' : '#7fae55', '#b9ad6a', v * .85), 5.2], [st, 0, '#46703a', 1.6]); } return o; },
  function bajiru(w){ const o = []; [[-16, -.34, .9], [18, .3, .94], [0, 0, 1.12]].forEach(([x, tilt, h], j) => { const N = 4, v = w[j * 2 + 1], at = (k) => { const a = tilt + (tilt >= 0 ? 1 : -1) * v * 1.35 * k, r = 104 * h * k; return [x + sin(a) * r, -80 - cos(a) * r]; };
      let d = 'M' + pp(at(0)); for (let i = 1; i <= 8; i++) d += 'L' + pp(at(i / 8)); o.push([d, 0, '#5d8d45', 4]);
      for (let i = 0; i < N; i++){ const k = .3 + .7 * i / (N - 1), u = w[min(8, j + i * 2)], l = lerp(46, 26, k * k) * h; for (const s of [-1, 1]){ const [a, b] = ha(at(k), s, sag(lerp(.25, .85, k), u, 1.5), l, l * .66 * (1 - .45 * u), .5); o.push([a, mix(s > 0 ? '#5a9a42' : '#3f8240', G.kare, u * .75)], [b, 0, '#a9cc86', 1.2]); } } }); return o; },
  function saboten(){ const o = [], body = (x, y, r, h, c) => { o.push([`M${x - r} ${y}V${y - h + r}A${r} ${r} 0 0 1 ${x + r} ${y - h + r}V${y}Z`, c]); let d = '', t = ''; for (const k of [-.55, 0, .55]){ d += `M${x + r * k} ${y}V${y - h + r * .3 + abs(k) * r * .6}`; for (let v = y - 10; v > y - h + r * .7; v -= 13) t += `M${x + r * k - 4} ${v - 3}l4 3l4 -3`; } o.push([d, 0, '#2f6b4a', 1.6], [t, 0, '#e9eeda', 1.5]); };
      o.push(['M-30 -112h-22q-12 0 -12 -12v-14', 0, '#4a8a5e', 21], ['M30 -98h20q12 0 12 -12v-26', 0, '#4a8a5e', 21]); body(0, -62, 31, 140, '#4a8a5e'); o.push(['M0 -200q-13 -4 -14 -16q9 1 14 8q5 -7 14 -8q-1 12 -14 16', '#e8734a']); return o; },
  function potosu(w, H, nar){ const o = [], heart = (p, th, l, v, c) => { const r = (u, x) => { const y = x * l * (1 - .5 * v), z = u * l; return pp([p[0] + cos(th) * z - sin(th) * y, p[1] + sin(th) * z + cos(th) * y]); };
      o.push([`M${r(.12, 0)}C${r(-.1, .3)} ${r(.1, .58)} ${r(.42, .48)}C${r(.7, .4)} ${r(.88, .16)} ${r(1.05, 0)}C${r(.88, -.16)} ${r(.7, -.4)} ${r(.42, -.48)}C${r(.1, -.58)} ${r(-.1, -.3)} ${r(.12, 0)}Z`, mix(c, G.kare, v * .85)], [`M${r(.2, .06)}C${r(.35, .3)} ${r(.6, .22)} ${r(.8, .06)}Q${r(.5, .1)} ${r(.2, .06)}Z`, mix('#cfdc93', '#d8cf9c', v)]); };
      (nar ? [[-1, 74, 60], [1, 70, 66], [-1, 48, 34]] : [[-1, 100, 236], [1, 92, 300], [-1, 84, 70]]).forEach(([s, x, len], j) => { const at = (k) => { const L = k * (len + 70); return L < 70 ? [s * (18 + (x - 18) * sin(L / 70 * PI / 2)), -70 - 22 * sin(L / 70 * PI)] : [s * (x + sin(L * .03 + j) * 7), -70 + L - 70]; }; let d = 'M' + pp(at(0)); for (let i = 1; i <= 24; i++) d += 'L' + pp(at(i / 24)); o.push([d, 0, '#7d9a4a', 2.6]);
        const N = round(len / 38) + 1; for (let i = 0; i < N; i++){ const k = (62 + i * 38) / (len + 70); if (k > 1.01) break; const v = w[min(8, 8 - i)], z = i % 2 ? 1 : -1; heart(at(min(1, k)), PI / 2 - z * lerp(.95, .12, v), lerp(48, 34, i / N), v, i % 2 ? '#2f7048' : '#458a4c'); } });
      [[-.95, 46], [.9, 44], [-.35, 54], [.42, 50]].forEach(([a, l], i) => { const v = w[i * 2 + 1], th = -PI / 2 + a + (a < 0 ? -1 : 1) * v * 1.5, r = 26, b = [a * 22, -68], q = [b[0] + cos(th) * r, b[1] + sin(th) * r]; o.push([`M${pp(b)}L${pp(q)}`, 0, '#7d9a4a', 3]); heart(q, th, l, v, i % 2 ? '#458a4c' : '#2f7048'); }); return o; },
  function taniku(){ const o = []; [[9, 60, '#6f9c86'], [7, 45, '#8db59a'], [5, 28, '#b5d0b0']].forEach(([n, l, c], j) => { for (let i = 0; i < n; i++){ const k = n === 1 ? 0 : i / (n - 1) * 2 - 1, th = -PI / 2 + k * (1.5 - j * .12), b = [k * 12, -52 - j * 4], t = [b[0] + cos(th) * l, b[1] + sin(th) * l * .92], m = l * .27, nx = -sin(th) * m, ny = cos(th) * m, c1 = [b[0] + cos(th) * l * .62, b[1] + sin(th) * l * .57]; o.push([`M${pp(b)}Q${pp([c1[0] + nx * 1.35, c1[1] + ny * 1.35])} ${pp(t)}Q${pp([c1[0] - nx * 1.35, c1[1] - ny * 1.35])} ${pp(b)}Z`, i % 2 ? c : mix(c, '#3c6a56', .16)], [`M${pp(t)}l${pp([-cos(th) * 5, -sin(th) * 5])}`, 0, '#d2704c', 3]); } }); return o; },
  function zera(w){ const o = [], maru = (x, y, r, c) => { let d = ''; for (let i = 0; i <= 16; i++){ const a = i / 16 * PI * 1.8 + PI * .6, q = r * (i % 2 ? 1 : .9); d += (i ? 'L' : 'M') + pp([x + cos(a) * q, y + sin(a) * q * .8]); } o.push([d + `L${P1(x)} ${P1(y)}Z`, c, c, 4], [`M${P1(x)} ${P1(y)}m${P1(-r * .5)} ${P1(-r * .1)}q${P1(r * .5)} ${P1(-r * .75)} ${P1(r)} 0`, 0, '#2b5f36', 2.4]); };
      [[-58, -112, 29], [60, -108, 28], [-32, -144, 30], [36, -146, 29], [2, -112, 32]].forEach(([x, y, r], i) => { o.push([`M0 -82Q${x * .3} ${y + 10} ${x} ${y}`, 0, '#5d8d45', 3]); maru(x, y, r, i % 2 ? '#4f8a41' : '#3f7a3c'); });
      [[-20, -200, 1], [30, -212, 1.12]].forEach(([x, y, k], j) => { o.push([`M${x * .2} -140Q${x * .3} ${y + 40} ${x} ${y + 8}`, 0, '#5d8d45', 3]); const r = rng(5 + j); let a = '', b = ''; for (let i = 0; i < 13; i++){ const q = i * 2.4, d = 6.2 * sqrt(i) * k, px = x + cos(q) * d, py = y + sin(q) * d * .78, s = `M${P1(px - 7)} ${P1(py)}a7 6.4 0 1 0 14 0a7 6.4 0 1 0 -14 0Z`; if (r() < .6) a += s; else b += s; } o.push([a, '#e8734a'], [b, '#f39a72']); }); return o; },
];

function mizu(S){
  const { $, $$, nar, data } = S, D = data; D.on = D.on || {}; D.go = D.go || {}; const K = nar ? .6 : 1;
  const li = $$('.tana li'), cks = $$('.tana input'), msg = $('.msg output'), er = $('.err'), yaru = $('.yaru'), P = [];
  const need = (i) => HACHI[i].left <= 0, shio = (i) => clamp(HACHI[i].left / HACHI[i].every), dare = (i) => need(i) ? (HACHI[i].left < 0 ? 1 : .8) : 0;
  HACHI.forEach((q, i) => {
    const k = nar && i === 0 ? .68 : K, h = q.h * k, [a, b, ph] = q.pot, W = 210, box = li[i].querySelector('.e'); li[i].style.setProperty('--h', h + 'px');
    const sil = `M${-a / 2 + 5} ${-ph + 16}L${-b / 2} 0H${b / 2}L${a / 2 - 5} ${-ph + 16}Z`, rim = `M${-a / 2} ${-ph}h${a}l-3 19h${6 - a}Z`;
    box.innerHTML = `<svg viewBox="${-W / 2} ${-q.h} ${W} ${q.h}" width="${W * k}" height="${h}" aria-hidden="true"><defs><clipPath id="ID-c${i}"><path d="${sil}"/><path d="${rim}"/></clipPath></defs>${i === 4 ? '' : '<g class="kusa"></g>'}<path class="kawa" d="${sil}"/><path class="kawa fu" d="${rim}"/><g clip-path="url(#ID-c${i})"><path class="nure"/><path class="fuk" d="M${-a / 2} ${-ph + 19}h${a}v4h${-a}z"/></g>${i === 4 ? '<g class="kusa"></g>' : ''}<g class="ame">${[-12, -5, 3, 10].map((x, j) => `<path d="M${x * 1.6} ${-ph - 118 - j * 9}V${-ph - 6}" pathLength="1"/>`).join('')}</g></svg>`;
    const g = box.querySelector('.kusa'), first = KUSA[i](Array(9).fill(0), q.h, nar); g.innerHTML = first.map(() => '<path/>').join(''); P[i] = { el:[...g.children], nure:box.querySelector('.nure'), ame:[...box.querySelectorAll('.ame path')], stop:() => {} };
  });
  const u = ids(S); $$('[clip-path]').forEach((n) => n.setAttribute('clip-path', n.getAttribute('clip-path').replace('ID-', u + '-')));
  function pose(i, lv, w, t){
    const q = HACHI[i], [a, , ph] = q.pot, y = -ph * lv; KUSA[i](w, q.h, nar).forEach(([d, f, s, sw], j) => { const n = P[i].el[j]; n.setAttribute('d', d); n.setAttribute('fill', f || 'none'); if (s){ n.setAttribute('stroke', s); n.setAttribute('stroke-width', sw); } });
    P[i].nure.setAttribute('d', lv <= 0 ? '' : `M${-a} 4V${P1(y)}q${a / 4} -5 ${a / 2} 0t${a / 2} 0t${a / 2} 0t${a / 2} 0V4Z`);
    P[i].ame.forEach((n, j) => { const k = t == null ? 0 : clamp((t - j * .05) / .22), m = t == null ? 0 : clamp((t - .4 - j * .05) / .2); n.style.strokeDasharray = `${max(0, k - m)} 2`; n.style.strokeDashoffset = -m; n.style.opacity = k > m ? 1 : 0; });
  }
  const oki = (t) => t <= 0 ? 0 : 1 - Math.exp(-4.4 * t) * cos(2 * PI * 1.25 * t);   // 行き過ぎて、止まる
  const T9 = Array.from({ length:9 }, (_, j) => j), rest = (i) => { const on = !!D.on[i]; pose(i, on ? 1 : shio(i), T9.map(() => on ? 0 : dare(i))); };
  function yaruAnim(i, on){   // 水が落ちる → 鉢が下からぬれる → 葉が下から順に起きる。取り消すと、水がへって、上から順にたれる
    P[i].stop(); const v0 = dare(i), l0 = shio(i), sec = 2.3; P[i].stop = S.tween(sec, (k) => { const t = k * sec, s = clamp((t - .25) / .9), e = s * s * (3 - 2 * s); if (k >= 1) return rest(i); pose(i, on ? lerp(l0, 1, e) : lerp(1, l0, e), T9.map((j) => { const r = on ? oki(t - .35 - j * .12) : 1 - clamp((t - (8 - j) * .08) / .8); return v0 * (1 - r); }), on ? t : null); }, line);
  }
  const nokori = () => HACHI.filter((q, i) => need(i) && !D.on[i]).length, md = (d) => d > 31 ? `6月${d - 31}日（${DAY5(d)}）` : `5月${d}日（${DAY5(d)}）`;
  const next = (i) => D.on[i] ? KYO + HACHI[i].every : max(KYO, HACHI[i].last + HACHI[i].every), names = (L) => L.map((i) => HACHI[i].p).join('と');
  const asu = () => HACHI.map((q, i) => i).filter((i) => next(i) === KYO + 1);
  function paint(){
    const n = nokori(); $('.h1').textContent = n ? '今日、水がいるのは' : '今日の水やりは'; $('.h2').innerHTML = n ? `<b>${n}</b>つ` : '<b class="owari">おしまい</b>';
    HACHI.forEach((q, i) => { const on = !!D.on[i]; cks[i].checked = on; li[i].classList.toggle('iru', need(i) && !on); li[i].classList.toggle('sumi', on); const s = on ? `つぎは${(KYO + q.every) > 31 ? '6月' + (KYO + q.every - 31) : KYO + q.every}日` : q.left > 0 ? `あと${q.left}日` : q.left < 0 ? `${-q.left}日おくれ` : '今日'; li[i].querySelector('.fuda output').textContent = s; cks[i].setAttribute('aria-label', `${q.p}、${q.every === 1 ? '毎日' : q.every + '日ごと'}、${s}。水をやった`); });
    $$('.tsubu').forEach((o, d) => { const L = HACHI.map((q, i) => i).filter((i) => { if (!d) return need(i) || D.on[i]; const f = next(i), t = KYO + d; return t >= max(f, KYO + 1) && (t - f) % HACHI[i].every === 0; }); o.innerHTML = L.map((i) => `<i class="${!d && D.on[i] ? 'zumi' : ''}"></i>`).join('') + `<span class="yomi">${L.length}鉢</span>`; });
  }
  const note = (t) => { msg.textContent = t; msg.parentNode.hidden = false; er.hidden = true; yaru.hidden = true; };
  function tell(i){ const q = HACHI[i], n = nokori(); note(D.on[i] ? `${q.p}に、水をやりました。つぎは${md(KYO + q.every)}。${n ? `あと${n}つ。` : `あすは、${names(asu())}。`}` : `${q.p}の印を、消しました。`); S.say(msg.textContent + (n ? '' : '今日の水やりは、おしまい。')); }
  function warn(i){ const q = HACHI[i]; D.ask = i; er.textContent = `${q.p}は、あと${q.left}日いりません。水のやりすぎになります。`; er.hidden = false; msg.parentNode.hidden = true; yaru.hidden = false; }
  function set(i, on){ D.on[i] = on; paint(); yaruAnim(i, on); tell(i); }
  S.on('.tana input', 'change', (ev) => { const i = +ev.target.value; if (ev.target.checked && !need(i) && S.has('done')){ ev.target.checked = false; warn(i); S.say(er.textContent); return; } set(i, ev.target.checked); });
  S.on(yaru, 'click', () => { const i = D.ask; set(i, true); cks[i].focus({ preventScroll:true }); });
  const zero = () => { P.forEach((p) => p.stop()); D.on = {}; paint(); HACHI.forEach((q, i) => rest(i)); note('鉢を押すと、水をやった印が付きます。'); };
  S.onStep(() => { if (!er.hidden) note('鉢を押すと、水をやった印が付きます。'); });
  S.mizu = (i) => { zero(); set(i, true); };
  S.warn = () => { zero(); warn(3); };
  S.all = () => { zero(); [1, 2, 4].forEach((i) => { D.on[i] = true; paint(); yaruAnim(i, true); }); tell(4); };
  paint(); HACHI.forEach((q, i) => rest(i)); note('鉢を押すと、水をやった印が付きます。');
}

IT.mizu = XS.item({
  cls:'mx-x-app-mizu', name:'植木の水やり帳：しおれた鉢を押すと、下の葉から順に起きる', en:'Windowsill Watering Log',
  tags:['記録', '植物', '一覧', '細い字'], desc:'…', html:mizuHTML, build:mizu,
  steps:[
    { id:'frame', now:'…', ask:'…。…。', facts:[['a', 'b']], uses:[] }, { id:'type', now:'…', ask:'…。…。', uses:[] }, { id:'color', now:'…', ask:'…。…。', uses:[] }, { id:'art', now:'…', ask:'…。…。', uses:[] },
    { id:'move', now:'…', ask:'…。…。', at:'.tana li:nth-child(3)', show:(S) => S.mizu(2), uses:[] }, { id:'done', now:'…', ask:'…。…。', uses:[], open:(S) => S.warn() } ],
  fixes:[], recipe:[], reduce:'', prompt:'…', code:'',
});

/*</mizu>*/
/*<asa>*/
/* ---------- 朝のしたくの逆算 ---------- 朝を、上から見た1本の帯にする。左にふとん、右に玄関。その間に、用事の札を長さのとおりに並べる。右はしの「出る」は動かないので、札をのばすと、左の札が順に押されて、ふとんがちぢむ */
const YOJI = [['顔をあらう', 10], ['朝ごはん', 20], ['歯をみがく', 5], ['着がえ', 10], ['髪をととのえる', 10], ['荷物を見る', 5]], NERU = 22 * 60 + 30, MAXM = 80;
const hm = (m) => floor(m / 60) + ':' + String(m % 60).padStart(2, '0'), jifun = (m) => floor(m / 60) + '時間' + (m % 60 ? m % 60 + '分' : '');
const asaHTML = `<div class="wa">
  <header data-box><h3>朝のしたくの逆算</h3><p>あす　2027年10月6日（水）</p></header>
  <p class="oki"><span>起きる</span><output></output></p>
  <div class="heya"><div class="fu" data-pic="ふとん"></div>
    <ol aria-label="したくの順番">${YOJI.map(([n], i) => `<li data-box><span class="st"><output></output></span><b class="nm">${n}</b><span class="mi"><output></output>分</span><span class="pm"><button type="button" class="plus" value="${i}" aria-label="${n}を5分長く">＋</button><button type="button" class="minus" value="${i}" aria-label="${n}を5分短く">－</button></span></li>`).join('')}</ol>
    <div class="to" data-pic="玄関"></div></div>
  <div class="deru"><p><span>出る</span><output></output></p><div class="bt"><button type="button" value="-5">5分早く</button><button type="button" value="5">5分おそく</button></div></div>
  <div class="nemu" data-box><p class="nm2">22:30にねると、ねむりは</p><p class="nj"><output></output></p></div>
  <div class="kake"><p class="err" hidden></p><p class="ok" hidden></p><button type="button" class="go"><output></output></button></div>
  <footer data-box><p>札の長さが、かかる時間です。</p><p>予定は架空です。</p></footer></div>`;

function asa(S){
  const { $, $$, w, nar, data } = S, D = data; D.m = D.m || YOJI.map((y) => y[1]); D.t = D.t || 460;
  const PM = 9.6, TO = nar ? 74 : 84, L = nar ? 90 + MAXM * PM + TO : w, HH = nar ? w : 340, GAP = 4, li = $$('ol li'), er = $('.err'), ok = $('.ok'), go = $('.go');   // PM = 1分の長さ（px）、GAP = 札と札のすき間
  S.root.style.setProperty('--L', L + 'px'); S.root.style.setProperty('--to', TO + 'px');
  const sum = (a, i = 0) => a.slice(i).reduce((s, v) => s + v, 0), ends = () => D.m.map((_, i) => sum(D.m, i) * PM), lens = () => D.m.map((x) => x * PM);   // 札の頭（起きる側のはし）が、玄関から何pxの所か
  let head = ends(), stop = () => {};
  /* ふとんと玄関。u = 帯にそった向き、v = 帯の幅の向き。スマホでは、そのまま縦に置きかえる */
  const q = (u, v) => nar ? P1(v) + ' ' + P1(u) : P1(u) + ' ' + P1(v), svg = (W, H, s) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${s}</svg>`;
  const fu = $('.fu'), to = $('.to'), mv = HH / 2, hr = nar ? 27 : 34, hu = nar ? 34 : 42, kv = nar ? 58 : 74, ov = nar ? 28 : 34;
  const circ = (u, v, r, c) => { const [x, y] = q(u, v).split(' '); return `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`; };
  fu.innerHTML = svg(nar ? w : L, nar ? L : HH, `<path class="shiki"/><path class="maku" d="M${q(6, mv - kv)}Q${q(0, mv)} ${q(6, mv + kv)}Q${q(hu, mv + kv + 10)} ${q(hu * 1.85, mv + kv)}Q${q(hu * 1.95, mv)} ${q(hu * 1.85, mv - kv)}Q${q(hu, mv - kv - 10)} ${q(6, mv - kv)}Z"/>
    ${circ(hu, mv, hr, 'kami')}${circ(hu + hr * .34, mv, hr * .8, 'kao')}<path class="kami" d="M${q(hu - hr * .2, mv - hr * .95)}Q${q(hu + hr * .5, mv - hr * .5)} ${q(hu + hr * .1, mv)}Q${q(hu + hr * .5, mv + hr * .5)} ${q(hu - hr * .2, mv + hr * .95)}Q${q(hu - hr * 1.1, mv)} ${q(hu - hr * .2, mv - hr * .95)}Z"/>
    <path class="me" d="${[-1, 1].map((s) => `M${q(hu + hr * .42, mv + s * hr * .5)}Q${q(hu + hr * .58, mv + s * hr * .35)} ${q(hu + hr * .42, mv + s * hr * .18)}`).join('')}"/><path class="kake0"/><path class="gara2"/><path class="eri"/>`);
  { const kutsu = (v) => { const a = TO * .16, l = nar ? 40 : 48, b = nar ? 10 : 12; return `<path class="kutsu" d="M${q(a, v - b * .8)}Q${q(a - 5, v)} ${q(a, v + b * .8)}L${q(a + l * .45, v + b * .72)}Q${q(a + l * .8, v + b * 1.35)} ${q(a + l, v + b * .35)}Q${q(a + l + 3, v - b * .7)} ${q(a + l * .7, v - b)}Q${q(a + l * .5, v - b * .7)} ${q(a, v - b * .8)}Z"/><path class="naka" d="M${q(a + 5, v - b * .45)}Q${q(a + 2, v)} ${q(a + 5, v + b * .45)}L${q(a + l * .38, v + b * .4)}Q${q(a + l * .46, v)} ${q(a + l * .38, v - b * .4)}Z"/>`; }, g = nar ? 17 : 22, d = nar ? 12 : 16;
    to.innerHTML = svg(nar ? w : TO, nar ? TO : HH, `${kutsu(mv - g)}${kutsu(mv + g)}<path class="shiki2" d="M${q(TO - d, 0)}L${q(TO - d, HH)}L${q(TO, HH)}L${q(TO, 0)}Z"/>`); }
  const F = { shiki:fu.querySelector('.shiki'), kake:fu.querySelector('.kake0'), gara:fu.querySelector('.gara2'), eri:fu.querySelector('.eri') };
  function futon(st){   // st = 札の列が始まる所。ふとんがちぢむほど、ふちが波打って、模様がつぶれる
    const a = hu + hr * .95, b = max(a + 14, st - 2), W0 = L - TO - 60 * PM - a, k = clamp((b - a) / W0, .06, 1.4), am = 3 + 15 * (1 - min(1, k)), n = 5, e0 = ov, e1 = HH - ov, pt = (i, s) => { const t = i / 40; return q(lerp(a, b, t), (s ? e1 : e0) + (s ? 1 : -1) * (abs(sin(t * PI * n)) * am - am * .4)); };
    let d = 'M' + pt(0, 0); for (let i = 1; i <= 40; i++) d += 'L' + pt(i, 0); d += `Q${q(b + 4, mv)} ${pt(40, 1)}`; for (let i = 39; i >= 0; i--) d += 'L' + pt(i, 1); F.kake.setAttribute('d', d + 'Z');
    let g = ''; const R = nar ? 4 : 6, c = (b - a) / n; for (let i = 1; i < n; i++) for (let j = 0; j < R; j++){ const u = a + c * (i + .5), v = lerp(e0, e1, (j + .5) / R), ru = c * .3, rv = (e1 - e0) / R * .3; g += `M${q(u - ru, v)}Q${q(u - ru, v - rv)} ${q(u, v - rv)}Q${q(u + ru, v - rv)} ${q(u + ru, v)}Q${q(u + ru, v + rv)} ${q(u, v + rv)}Q${q(u - ru, v + rv)} ${q(u - ru, v)}Z`; } F.gara.setAttribute('d', g);
    const M = max(2, round(40 * min(c * .8, 34) / (b - a))), I = Array.from({ length:M + 1 }, (_, i) => i); F.eri.setAttribute('d', 'M' + I.map((i) => pt(i, 0)).concat(I.reverse().map((i) => pt(i, 1))).join('L') + 'Z');
    F.shiki.setAttribute('d', `M${q(0, ov * .45)}L${q(b, ov * .45)}L${q(b, HH - ov * .45)}L${q(0, HH - ov * .45)}Z`);
  }
  function put(h, m){   // h = 札の頭の位置、m = 札の長さ（px）。起きる時刻は、頭の札の位置から読む
    li.forEach((n, i) => { n.style.transform = `translate${nar ? 'Y' : 'X'}(${P1(-h[i] + m[i])}px)`; n.style[nar ? 'height' : 'width'] = P1(m[i] - GAP) + 'px'; });
    const st = L - TO - h[0]; futon(st); S.root.style.setProperty('--st', P1(st) + 'px'); $('.oki output').textContent = hm(D.t - round(h[0] / PM));
  }
  const wake = () => D.t - sum(D.m), nemuri = () => wake() + 24 * 60 - NERU, rest = () => { head = ends(); put(head, lens()); };
  function paint(){
    const W = wake(); let t = W; li.forEach((n, i) => { n.querySelector('.st output').textContent = hm(t); n.querySelector('.mi output').textContent = D.m[i]; t += D.m[i]; n.querySelector('.minus').disabled = !!D.set || D.m[i] <= 5; n.querySelector('.plus').disabled = !!D.set; });
    $('.deru output').textContent = hm(D.t); $$('.bt button').forEach((b) => { b.disabled = !!D.set; }); $('.nj output').innerHTML = jifun(nemuri()).replace(/\d+/g, '<b>$&</b>');
    go.querySelector('output').textContent = D.set ? '時刻をなおす' : D.warn ? `それでも、${hm(W)}にかける` : `${hm(W)}に、目ざましをかける`; ok.hidden = !D.set; ok.textContent = D.set ? `あす ${hm(W)}に鳴ります。` : ''; go.classList.toggle('naosu', !!D.set);
  }
  const quiet = () => { er.hidden = true; D.warn = false; }, bad = (t) => { er.textContent = t; er.hidden = false; };
  /* 押される動き：のばした札が動き、すき間がつまってから、となりの札が押される。頭の札まで順に伝わって、最後にふとんを押す */
  const sp = (t) => t <= 0 ? 0 : 1 - Math.exp(-9 * t) * (cos(2 * PI * 2 * t) + .4 * sin(2 * PI * 2 * t)), OKURE = .06;
  function change(i, v){
    stop(); const h0 = ends(), m0 = lens(); D.m[i] = v; paint(); head = ends(); const d = head[i] - h0[i], sec = .9 + i * OKURE;
    stop = S.tween(sec, (k) => {
      if (k >= 1) return put(head, lens()); const t = k * sec, h = h0.slice(), m = m0.slice(); h[i] += d * sp(t); m[i] += d * sp(t);
      for (let j = i - 1; j >= 0; j--) h[j] = max(h0[j] + d * sp(t - (i - j) * OKURE), h[j + 1] + m0[j] - GAP + 1);
      put(h, m);
    }, line);
  }
  const step = (i, dv) => { quiet(); const v = D.m[i] + dv; if (v < 5) return; if (dv > 0 && sum(D.m) + dv > MAXM){ paint(); if (S.has('done')){ bad(`したくは、ぜんぶで${MAXM}分までです。どれかを短くしてください。`); S.say(er.textContent); } return; } change(i, v); S.say(`起きる時刻は${hm(wake())}。ねむりは${jifun(nemuri())}。`); };
  S.on('.pm button', 'click', (ev) => { const b = ev.currentTarget; step(+b.value, b.classList.contains('plus') ? 5 : -5); if (b.disabled) b.parentNode.querySelector('.plus').focus({ preventScroll:true }); });
  S.on('.bt button', 'click', (ev) => { quiet(); D.t = clamp(D.t + +ev.currentTarget.value, 330, 600); stop(); paint(); rest(); S.say(`出る時刻は${hm(D.t)}。起きる時刻は${hm(wake())}。`); });
  S.on(go, 'click', () => {   // 仕上げの段階で足す：短いねむりを1度止めてから、目ざましをかける
    if (!S.has('done')) return; if (D.set){ D.set = false; quiet(); paint(); return; }
    if (nemuri() < 420 && !D.warn){ D.warn = true; bad(`ねむりが${jifun(nemuri())}になります。札を短くするか、出る時刻をおそくしてください。`); paint(); S.say(er.textContent); return; }
    quiet(); D.set = true; paint(); S.say(ok.textContent);
  });
  const zero = () => { stop(); quiet(); D.set = false; D.m = YOJI.map((y) => y[1]); D.t = 460; paint(); rest(); };
  S.onStep(() => { quiet(); if (!S.has('done')) D.set = false; paint(); });
  S.nobasu = (i, n = 5) => { zero(); change(i, D.m[i] + n); };
  S.mijikai = () => { zero(); D.t = 360; paint(); rest(); go.click(); };
  S.kakeru = () => { zero(); go.click(); };
  S.saidai = () => { zero(); D.m = [15, 25, 5, 15, 15, 5]; paint(); rest(); step(1, 5); };
  ids(S); paint(); rest();
}

IT.asa = XS.item({
  cls:'mx-x-app-asa', name:'朝のしたくの逆算：用事をのばすと、ふとんが押されてちぢむ', en:'Morning Backward Planner',
  tags:['時間', '予定', '横1本', '大きな数字'], desc:'…', html:asaHTML, build:asa,
  steps:[
    { id:'frame', now:'…', ask:'…。…。', facts:[['a', 'b']], uses:[] }, { id:'type', now:'…', ask:'…。…。', uses:[] }, { id:'color', now:'…', ask:'…。…。', uses:[] }, { id:'art', now:'…', ask:'…。…。', uses:[] },
    { id:'move', now:'…', ask:'…。…。', at:'ol li:nth-child(5)', show:(S) => S.nobasu(4, 10), uses:[] }, { id:'done', now:'…', ask:'…。…。', uses:[], open:(S) => S.mijikai() } ],
  fixes:[], recipe:[], reduce:'', prompt:'…', code:'',
});

/*</asa>*/
/*<tori>*/
/* ---------- 鳥の声の標本箱 ---------- 12秒の録音を、横いっぱいの波で見せる。1か所をはさんで切り出すと、その波だけが残って札になり、下の引き出しへ入る */
const REC = 12, HANE = .4;   // 録音の長さ、はさめるいちばん短い長さ（秒）
const KOE = [   // 声。[秒, 高さHz, 大きさ0〜1] を直線でつなぐ。絵の波と、鳴らす音の、両方のもと
  [[1.2, 1500, 0], [1.35, 1500, .28], [2.1, 1500, .55], [2.4, 1500, .5], [2.45, 1500, 0], [2.55, 2900, 0], [2.6, 3000, .7], [2.72, 4100, 1], [2.8, 1500, .85], [2.92, 1100, .4], [3, 900, 0]],
  [0, 1, 2, 3, 4].flatMap((i) => { const t = 5 + i * .4; return [[t, 5200, 0], [t + .03, 5200, .5], [t + .1, 5000, .55], [t + .13, 5000, 0], [t + .17, 3700, 0], [t + .2, 3700, .85], [t + .3, 3600, .78], [t + .35, 3600, 0]]; }),
  [[8.9, 3300, 0], [8.98, 3400, .62], [9.5, 3200, .85], [9.75, 2500, .6], [10, 2800, .78], [10.25, 2300, .3], [10.35, 2200, 0]],
];
const kaze = (t) => .05 + .1 * Math.exp(-((t - 4.1) ** 2) / .35) + .08 * Math.exp(-((t - 11.2) ** 2) / .3) + .05 * Math.exp(-((t - .4) ** 2) / .2);
const at3 = (P, t) => { for (let i = 1; i < P.length; i++) if (t <= P[i][0] && t >= P[i - 1][0]){ const a = P[i - 1], b = P[i], k = (t - a[0]) / (b[0] - a[0] || 1); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; } return [0, 0]; };
const koe = (t) => max(...KOE.map((P) => at3(P, t)[1]));
const NAMI = (() => { const r = rng(12); return Array.from({ length:1200 }, (_, i) => { const t = i / 100, v = koe(t); return min(1, v * (.66 + .34 * r()) + kaze(t) * (.35 + .65 * r())); }); })();   // 100分の1秒ごとの、波の高さ
const HAKO = [   // 前にしまった札（新しい順）：名前、日、秒、波のもと（山の [まん中, 幅, 高さ]）
  ['キジ', '4月10日', 1.1, [[.2, .07, 1], [.42, .08, .8], [.7, .16, .34]]], ['ヒバリ', '4月4日', 3.6, Array.from({ length:15 }, (_, i) => [.05 + i * .064, .02, .45 + .5 * abs(sin(i * 1.3))])],
  ['ツグミ', '3月28日', .9, [[.25, .09, .7], [.7, .09, .9]]], ['メジロ', '3月21日', 2.4, Array.from({ length:9 }, (_, i) => [.07 + i * .108, .034, .4 + .55 * abs(cos(i * .9))])],
];
const toriHTML = `<div class="wa">
  <header data-box><h3>鳥の声の標本箱</h3><p>2027年4月11日（日）　5時42分</p><p>沢の橋で、12秒</p></header>
  <div class="nami"><div class="e" data-pic="声の波形"></div><i class="hasa" aria-hidden="true"></i><p class="byo"><output></output></p>
    <input class="r0" type="range" min="0" max="${REC}" step="0.1" aria-label="切り出す所の、はじめ"><input class="r1" type="range" min="0" max="${REC}" step="0.1" aria-label="切り出す所の、おわり"></div>
  <ol class="me" aria-hidden="true">${[0, 2, 4, 6, 8, 10, 12].map((n) => `<li style="--k:${n / REC}">${n}</li>`).join('')}</ol>
  <form novalidate data-box><button type="button" class="kiku"><output>はさんだ所を聞く</output></button>
    <p class="nm"><label for="ID-n">だれの声</label><input id="ID-n" type="text" maxlength="8" autocomplete="off" aria-describedby="ID-h ID-e"><small id="ID-h">分からない時は「ツピツピ」のように、聞こえたまま</small></p>
    <button type="submit" class="go">札にして、しまう</button><p class="err" id="ID-e" hidden></p><p class="ok" hidden><output></output></p></form>
  <section class="hako" data-box aria-label="標本箱"><ol></ol><p class="mae"><span>2027年　春の声</span></p></section>
  <div class="tobu" aria-hidden="true"></div>
  <footer data-box><p>録音も記録も、架空です。音は、ボタンを押した時だけ出ます。</p></footer></div>`;

function tori(S){
  const { $, $$, w, nar, data } = S, D = data; D.a = D.a ?? 4; D.b = D.b ?? 8; D.nm = D.nm || ''; D.add = D.add || []; D.cut = D.cut || [];
  ids(S); const M = 24, W = w - M * 2, H = nar ? 210 : 380, X = (t) => M + t / REC * W, st = nar ? 3 : 4, base = H * .62, form = $('form'), r0 = $('.r0'), r1 = $('.r1'), nm = $('.nm input'), er = $('.err'), ok = $('.ok'), ol = $('.hako ol'), tobu = $('.tobu'), kiku = $('.kiku');
  S.root.style.setProperty('--nh', H + 'px');
  const e = $('.e'); e.innerHTML = `<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" role="img" aria-label="12秒の録音の波。声は3か所"><path class="soto"/><path class="soto mizu2"/><path class="uchi"/><path class="uchi mizu2"/><path class="kishi" d="M0 ${base}H${w}"/><path class="ato2"/><path class="hari"/></svg>`;
  const [so, so2, u, u2, , ato, hari] = e.querySelectorAll('path'), N = floor(W / st);
  const takasa = (t0, t1) => { let m = 0; for (let i = floor(t0 * 100); i < min(1200, ceil(t1 * 100)); i++) m = max(m, NAMI[i]); return m; };
  const bars = Array.from({ length:N }, (_, i) => [i / N * REC + REC / N / 2, takasa(i / N * REC, (i + 1) / N * REC)]);
  const kitta = (t) => D.cut.some(([a, b]) => t > a && t < b);
  function draw(f){   // f(t) = その時刻の波を、何倍で描くか（切り出した所と、消えていく所は小さくなる）
    const s = ['', '', '', '']; for (const [t, v] of bars){ const k = (f ? f(t) : 1) * (kitta(t) ? 0 : 1), h = max(1, v * base * .92 * k), x = P1(X(t)), i = t > D.a && t < D.b ? 2 : 0; s[i] += `M${x} ${P1(base - 1)}v${P1(-h)}`; s[i + 1] += `M${x} ${P1(base + 4)}v${P1(max(1, h * .5))}`; }
    [so, so2, u, u2].forEach((p, i) => p.setAttribute('d', s[i])); ato.setAttribute('d', D.cut.map(([a, b]) => `M${P1(X(a))} ${base}h${P1(X(b) - X(a))}`).join(''));
  }
  const mini = (vals) => { const n = vals.length; return `<svg viewBox="0 0 ${n} 100" preserveAspectRatio="none" aria-hidden="true"><path d="${vals.map((v, i) => `M${i + .5} ${P1(64 - max(1.5, v * 60))}V${P1(64 + max(1, v * 30))}`).join('')}"/></svg>`; };
  const cutVals = (a, b, n = 44) => Array.from({ length:n }, (_, i) => takasa(lerp(a, b, i / n), lerp(a, b, (i + 1) / n))), oldVals = (P, s) => { const r = rng(s); return Array.from({ length:44 }, (_, i) => max(.04 * r(), ...P.map(([c, wd, h]) => h * Math.exp(-(((i + .5) / 44 - c) ** 2) / (wd * wd)) * (.7 + .3 * r())))); };
  const itsu = (r) => r.setAttribute('aria-valuetext', (+r.value).toFixed(1) + '秒');
  function waku(){ r0.value = D.a; r1.value = D.b; itsu(r0); itsu(r1); S.root.style.setProperty('--a', P1(X(D.a)) + 'px'); S.root.style.setProperty('--b', P1(X(D.b)) + 'px'); $('.byo output').textContent = (D.b - D.a).toFixed(1) + '秒'; S.root.classList.toggle('hashi', X(D.b) > w - 90); S.root.classList.toggle('nuke', kitta((D.a + D.b) / 2)); }
  function paint(){   // 標本箱：新しい札が、いつも最初の仕切りに入る
    const L = [...D.add.map((q) => [q.n, '4月11日', q.b - q.a, cutVals(q.a, q.b)]), ...HAKO.map((q, i) => [q[0], q[1], q[2], oldVals(q[3], i + 3)])], open = D.add.length ? 0 : 1, T = L.length;
    ol.innerHTML = Array.from({ length:8 }, (_, i) => { const q = L[i - open]; return q ? `<li class="fuda${i < D.add.length ? ' new' : ''}"><div class="mi">${mini(q[3])}</div><p><b><output>${esc(q[0])}</output></b><small><output>${T - i + open}</output></small></p><p><span><output>${q[1]}</output></span><span><output>${q[2].toFixed(1)}秒</output></span></p></li>` : `<li class="kara">${i ? '' : '<p><output>つぎは、ここ</output></p>'}</li>`; }).join('');
    waku();
  }
  const quiet = () => { er.hidden = ok.hidden = true; nm.setAttribute('aria-invalid', 'false'); }, bad = (t, f) => { ok.hidden = true; er.textContent = t; er.hidden = false; nm.setAttribute('aria-invalid', String(f === nm)); };
  /* 切り出す動き：外がわの波が、遠い所から順に沈む → 残った所が札になって、引き出しへ入る */
  let stop = () => {};
  const rect = (n) => { const a = n.getBoundingClientRect(), b = $('.wa').getBoundingClientRect(); return [a.left - b.left, a.top - b.top, a.width, a.height]; };
  function kiru(n){
    tomeru(); stop(); quiet(); const [a, b] = [D.a, D.b], maeno = D.add.length ? [...ol.children].map(rect) : null;
    D.add.unshift({ n, a, b }); D.cut.push([a, b]); D.nm = nm.value = ''; paint(); ok.firstChild.textContent = `${HAKO.length + D.add.length}番に「${n}」を、しまいました。`; ok.hidden = !S.has('done');
    const lis = [...ol.children], li = lis[0], ato2 = lis.map(rect), far = max(a, REC - b), T1 = .6, T2 = .75, sec = T1 + T2 + .5;
    const pad = nar ? [8, 8, 46] : [10, 12, 50], p = rect($('.hasa')), z = ato2[0]; tobu.innerHTML = mini(cutVals(a, b)); tobu.style.width = z[2] + 'px'; tobu.style.height = z[3] + 'px';
    stop = S.tween(sec, (k) => {
      const t = k * sec, last = k >= 1, f = clamp((t - T1) / T2), q = f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2, up = clamp((t - T1 - T2) / .4);
      draw((x) => { const d = (x < a ? a - x : x - b) / far; return last ? 1 : max(1 - clamp((t - .3 * (1 - d)) / .25), up * (2 - up)); });   // 遠い所から順に沈み、札が入ると、また起きる
      S.root.classList.toggle('tobi', f < 1 && !last); li.classList.toggle('matsu', f < 1 && !last); tobu.style.padding = pad.map((v) => P1(v * q) + 'px').join(' ');
      tobu.style.transform = `translate(${P1(lerp(p[0], z[0], q))}px,${P1(lerp(p[1], z[1], q))}px) scale(${lerp(p[2] / z[2], 1, q).toFixed(4)},${lerp(p[3] / z[3], 1, q).toFixed(4)})`;
      if (maeno) lis.forEach((m, i) => { if (!i) return; const u = Math.pow(1 - clamp(t / .45), 3), o = maeno[i - 1], s = ato2[i]; m.style.transform = u > 0 && !last ? `translate(${P1((o[0] - s[0]) * u)}px,${P1((o[1] - s[1]) * u)}px)` : ''; });   // 前の札は、1つずつとなりへ
    }, line);
    S.say(ok.textContent);
  }
  /* 音：押した時だけ。絵の波と同じ表から作る。鳴らしている間、細い線が進む */
  let ac = null, snd = null, clock = false;
  function tomeru(){ if (!snd) return; const s = snd; snd = null; try{ s.g.gain.cancelScheduledValues(ac.currentTime); s.g.gain.setTargetAtTime(0, ac.currentTime, .02); s.L.forEach((o) => o.stop(ac.currentTime + .12)); }catch(x){} hari.setAttribute('d', ''); kiku.querySelector('output').textContent = 'はさんだ所を聞く'; }
  function narasu(){
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = ac || new AC(); if (ac.state === 'suspended') ac.resume();
    const t0 = ac.currentTime + .05, a = D.a, len = D.b - a, g = ac.createGain(), L = []; g.gain.value = .22; g.connect(ac.destination);
    KOE.forEach((P) => { if (P[P.length - 1][0] < a || P[0][0] > D.b) return; const o = ac.createOscillator(), v = ac.createGain(), s = at3(P, a); o.type = 'sine'; v.gain.setValueAtTime(s[1], t0); o.frequency.setValueAtTime(s[0] || P[0][1], t0); P.forEach(([t, f, z]) => { if (t > a && t < D.b){ o.frequency.linearRampToValueAtTime(f, t0 + t - a); v.gain.linearRampToValueAtTime(z, t0 + t - a); } }); o.connect(v).connect(g); o.start(t0); o.stop(t0 + len); L.push(o); });
    { const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0), r = rng(3); let y = 0; for (let i = 0; i < n; i++){ y += (r() * 2 - 1 - y) * .06; c[i] = y * kaze(a + i / ac.sampleRate) * 5; } const o = ac.createBufferSource(); o.buffer = b; o.connect(g); o.start(t0); L.push(o); }
    snd = { t0, len, L, g }; kiku.querySelector('output').textContent = '止める';
    if (!clock){ clock = true; S.loop(() => { if (!snd) return; const t = ac.currentTime - snd.t0; if (t >= snd.len) return tomeru(); hari.setAttribute('d', `M${P1(X(D.a + max(0, t)))} 0V${H}`); }); }
    const me = snd; setTimeout(() => { if (snd === me) tomeru(); }, len * 1000 + 200);   // 動きを減らす設定でも、終わったらボタンを戻す
  }
  S.offs.push(() => { tomeru(); if (ac) ac.close(); });
  const move = (r) => { tomeru(); quiet(); if (r === r0) D.a = max(0, min(+r0.value, +(D.b - HANE).toFixed(1))); else D.b = min(REC, max(+r1.value, +(D.a + HANE).toFixed(1))); waku(); if (!S.root.classList.contains('tobi')) draw(); };
  S.on('.nami input', 'input', (ev) => move(ev.target)); S.on(kiku, 'click', () => { if (snd) tomeru(); else narasu(); });
  S.on(nm, 'input', () => { D.nm = nm.value; if (nm.value.trim()) quiet(); });
  const aru = () => { let n = 0; for (let t = D.a; t < D.b; t += .01) if (koe(t) > .2 && !kitta(t)) n++; return n >= 15; };   // 声が0.15秒より長く入っているか
  const check = () => { if (HAKO.length + D.add.length >= 8){ bad('標本箱は、いっぱいです。', null); return kiku; } if (!aru()){ bad('ここには、声が入っていません。波の高い所を、はさんでください。', r0); return r0; } if (!nm.value.trim()){ bad('だれの声かが、まだです。聞こえたままの言葉でも、かまいません。', nm); return nm; } return null; };
  S.on(form, 'submit', (ev) => { ev.preventDefault(); if (S.root.classList.contains('tobi')) return; if (S.has('done')){ const n = check(); if (n){ n.focus({ preventScroll:n === r0 }); S.say(er.textContent); return; } } if (kitta((D.a + D.b) / 2) || HAKO.length + D.add.length >= 8) return; kiru(nm.value.trim() || '名前なし'); });
  const zero = () => { stop(); tomeru(); D.add = []; D.cut = []; D.a = 4; D.b = 8; D.nm = nm.value = ''; S.root.classList.remove('tobi'); quiet(); paint(); draw(); };
  S.shimau = (a = 4.9, b = 7.1, n = 'シジュウカラ') => { zero(); D.a = a; D.b = b; nm.value = D.nm = n; paint(); draw(); kiru(n); };
  S.nashi = () => { zero(); nm.value = D.nm = ''; check(); };
  S.kaze = () => { zero(); D.a = 6.9; D.b = 8.7; paint(); draw(); check(); };
  S.futatsu = () => { S.shimau(); stop(); D.a = 8.7; D.b = 10.5; nm.value = D.nm = 'ツバメ'; paint(); draw(); kiru('ツバメ'); };
  S.onStep(() => { quiet(); });
  nm.value = D.nm; paint(); draw();
}

IT.tori = XS.item({
  cls:'mx-x-app-tori', name:'鳥の声の標本箱：はさんだ波だけが残り、札になって引き出しへ入る', en:'Birdsong Specimen Drawer',
  tags:['録音', '記録', '波形', '明朝'], desc:'…', html:toriHTML, build:tori,
  steps:[
    { id:'frame', now:'…', ask:'…。…。', facts:[['a', 'b']], uses:[] }, { id:'type', now:'…', ask:'…。…。', uses:[] }, { id:'color', now:'…', ask:'…。…。', uses:[] }, { id:'art', now:'…', ask:'…。…。', uses:[] },
    { id:'move', now:'…', ask:'…。…。', at:'.nami, .hako li:first-child', show:(S) => S.shimau(), uses:[] }, { id:'done', now:'…', ask:'…。…。', uses:[], open:(S) => S.nashi() } ],
  fixes:[], recipe:[], reduce:'', prompt:'…', code:'',
});

/*</tori>*/
const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'app', label:'道具とアプリ', icon:'▢',
  intro:'毎日くり返し使う<b>道具の画面</b>です（中身はすべて架空）。',
  sections:[{ title:'', items:pick('kaimono', 'mizu', 'asa', 'tori') }] }));
})();
