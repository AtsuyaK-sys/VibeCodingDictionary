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

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'app', label:'道具とアプリ', icon:'▢',
  intro:'毎日くり返し使う<b>道具の画面</b>です（中身はすべて架空）。',
  sections:[{ title:'', items:pick('kaimono', 'mizu', 'asa', 'tori') }] }));
})();
