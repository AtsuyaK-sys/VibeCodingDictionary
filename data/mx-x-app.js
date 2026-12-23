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
  <div class="maki"><div class="e" data-pic="巻いた紙"></div><p class="noko"><i class="me0" aria-hidden="true"></i><span>のこり</span><output class="left"></output></p></div>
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
  /* 巻いた紙を、正面から見た円柱で描く。半径は、残りの金額にまっすぐ合わせる（紙の面積で決めると、差が見えにくい）。うしろの板の輪は、1,000円ごと */
  const PW = nar ? w - 62 : min(600, w * .6), H = nar ? 168 : 256, R = H / 2 - 8, K = R * .24, C = R * .38, mid = H / 2, X = nar ? 50 : 40, Q = nar ? .17 : .24, VW = PW + X + (nar ? 12 : 40);   // Q = 紙の端の、丸のつぶれ具合
  S.root.style.setProperty('--pw', PW + 'px'); S.root.style.setProperty('--mh', H + 'px');
  const e = $('.e'); e.innerHTML = `<svg viewBox="0 0 ${VW} ${H}" width="${VW}" height="${H}" role="img"><rect class="ushiro" x="${X}" width="${PW}" y="${mid}" height="${mid}"/><g class="ude"><rect x="${X + PW + (nar ? 0 : 24)}" width="${nar ? 12 : 12}" y="${mid - K * .8}" height="${H}"/><path d="M${X - 18} ${mid - K * .8}h12V${H}h-12z"/><rect x="${X - 24}" width="${PW + 48}" y="${mid - K * .55}" height="${K * 1.1}" rx="3"/></g><g class="ita">${[X, X + PW].map((x) => [5, 4, 3, 2, 1].map((n) => { const q = C + (R - C) * n / 5; return `<ellipse cx="${x}" cy="${mid}" rx="${(q * Q).toFixed(1)}" ry="${q.toFixed(1)}"/>`; }).join('')).join('')}</g><g class="tsutsu"><rect class="t0" x="${X}" width="${PW}"/><rect class="t1" x="${X}" width="${PW}"/><rect class="t2" x="${X}" width="${PW}"/><rect class="t3" x="${X}" width="${PW}"/></g><path class="kei"/><g class="aka"><rect x="${X}" width="${nar ? 9 : 16}"/><rect x="${X + PW - (nar ? 9 : 16)}" width="${nar ? 9 : 16}"/></g><g class="hashi"><ellipse class="h0"/>${[0, 1, 2, 3, 4].map(() => '<ellipse class="h1"/>').join('')}<ellipse class="h2"/></g></svg>`;
  const T = [...e.querySelectorAll('.tsutsu rect')], kei = e.querySelector('.kei'), aka = [...e.querySelectorAll('.aka rect')], hs = [...e.querySelectorAll('.hashi ellipse')];
  const box = (n, y0, y1) => { n.setAttribute('y', y0.toFixed(1)); n.setAttribute('height', max(0, y1 - y0).toFixed(1)); };
  function roll(out){   // out = 出した紙の長さ（円）
    const f = clamp(1 - out / MOTO), r = C + (R - C) * f;
    box(T[0], mid - r, mid + r); box(T[1], mid - r, mid - r * .82); box(T[2], mid + r * .55, mid + r * .84); box(T[3], mid + r * .84, mid + r); aka.forEach((a) => box(a, mid - r, H)); hs.forEach((n, i) => { const q = i === 6 ? K : i ? r - (r - K) * i / 6 : r; n.setAttribute('cx', X + PW); n.setAttribute('cy', mid); n.setAttribute('rx', q * Q); n.setAttribute('ry', q); });
    let d = ''; const o = (out * KY) % GYO; for (let s = -3 * r; s < 3 * r; s += GYO){ const a = (floor(s / GYO) * GYO + o) / r; if (abs(a) < PI / 2) d += `M${X} ${(mid + sin(a) * r).toFixed(1)}h${PW}`; } kei.setAttribute('d', d);
    { const o = round(out); $('.left').innerHTML = big(MOTO - o); $('.used').innerHTML = big(o); $('.per').innerHTML = big(max(0, floor((MOTO - o) / NOKORI_HI))); } S.root.classList.toggle('low', MOTO - out < 1000);
  }
  function lineOf([d, k, n, y], i){ return `<li style="--h:${tall(y)}px"${i < D.add.length ? ' class="new"' : ''}><i class="gara g${k}" aria-hidden="true"></i><p><output>${d}日</output><output class="hn">${esc(n)}</output><b><output>${comma(y)}円</output></b></p></li>`; }
  function paint(){
    const L = all(), u = used(), left = MOTO - u; ol.innerHTML = L.map(lineOf).join('');
    KIND.forEach((k, i) => { $('.s' + i).textContent = comma(L.filter((a) => a[1] === i).reduce((s, a) => s + a[3], 0)) + '円'; });
    const max1 = floor(u * KY / 200); $('.mono').innerHTML = Array.from({ length:max(1, max1) }, (_, i) => `<span style="top:${(i + 1) * 200}px"><output>${(i + 1) * 1000}</output></span>`).join('') + `<i style="height:${u * KY}px"></i>`;
    $$('.ka input').forEach((x) => { x.checked = +x.value === D.k; }); undo.hidden = !D.add.length || !!D.typing || !S.has('done');
    return left;
  }
  const val = () => { const n = parseInt(half(yn.value).replace(/[^\d]/g, ''), 10); return n > 0 ? n : 0; };
  const msg = (t) => { $('.msg output').innerHTML = t; $('.msg').hidden = false; er.hidden = true; yn.setAttribute('aria-invalid', 'false'); };
  const bad = (t) => { er.textContent = t; er.hidden = false; $('.msg').hidden = true; yn.setAttribute('aria-invalid', 'true'); };
  function yosoku(){   // 打っている間に、買った後の残りを見せる
    const y = val(), left = MOTO - used(); D.typing = !!y; undo.hidden = !D.add.length || !!y || !S.has('done');
    if (!y) msg(D.add.length && S.has('done') ? `<span class="mi1">${esc(done())}</span><span class="mi0">${comma(D.add[0][2])}円を印字。<span class="tuzu">のこり${comma(left)}円。</span></span>` : 'いくらかを入れると、買った後の残りが、ここに出ます。');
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
  function add(k, n, y){ stop(); D.add.unshift([k, n || KIND[k], y]); D.typing = false; paint(); feed(y); yosoku(); const left = MOTO - used(); S.say(`${done()}のこり${comma(left)}円。1日${comma(max(0, floor(left / NOKORI_HI)))}円まで。`); }
  S.on('.ka input', 'change', (ev) => { D.k = +ev.target.value; });
  S.on(nm, 'input', () => { D.nm = nm.value; }); S.on(yn, 'input', () => { D.yen = yn.value; yosoku(); });
  const check = () => { const y = val(), left = MOTO - used(); if (!y){ bad('いくらかが、まだです。数字で入れてください。'); return false; } if (y > left){ bad(`紙が足りません。あと${comma(left)}円までです。`); return false; } return true; };
  S.on(form, 'submit', (ev) => { ev.preventDefault(); if (S.has('done') && !check()){ yn.focus(); return; } const n = half(nm.value).trim(), y = val(); nm.value = yn.value = D.nm = D.yen = ''; add(D.k, n, y); yn.focus({ preventScroll:true }); });
  S.on(undo, 'click', () => { const a = D.add.shift(); stop(); paint(); feed(a[2], true); msg(`${esc(a[1])} ${comma(a[2])}円を、取り消しました。`); S.say(`${a[1]}を取り消しました。のこり${comma(MOTO - used())}円。`); yn.focus({ preventScroll:true }); });
  S.onStep(() => { yosoku(); });
  S.seen('.me0', (v) => S.root.classList.toggle('mieru', v));   // のこりの数字の上のはしが少しでもかくれたら、窓の文に、のこりを入れる
  const zero = () => { stop(); D.add = []; D.typing = false; nm.value = yn.value = D.nm = D.yen = ''; };
  S.buy = (k, n, y) => { zero(); add(k, n, y); };
  S.empty = () => { zero(); paint(); roll(used()); check(); };
  S.over = () => { zero(); paint(); roll(used()); yn.value = D.yen = '3500'; yosoku(); };
  S.low = () => { zero(); add(2, '図鑑', 2200); };
  S.undo = () => { if (!D.add.length) S.buy(0, 'ドーナツ', 640); };
  nm.value = D.nm; yn.value = D.yen; paint(); roll(used()); yosoku();
}

/* 頼み方の文：kaimono */
const K1 = [
  ['画面の文字', '題「おこづかいロール」、[[2027年11月18日（木）]]、「今日を入れて、あと[[13]]日」「1日 233円 まで」。最後に「紙1行が、100円です。」'],
  ['元のお金', '[[11月のおこづかい 5,000円]]'],
  ['使った物（新しい順）', ['[[15日　バス往復　420円（交通）]]', '[[12日　たい焼き　240円（おやつ）]]', '[[9日　麦茶　130円（のみもの）]]', '[[6日　文庫本　770円（本）]]', '[[4日　肉まん　180円（おやつ）]]', '[[2日　ペンのしん　220円（文ぼうぐ）]]']],
  ['入れる所', '種類（[[おやつ・のみもの・本・文ぼうぐ・交通・そのほか]]から1つ。ボタンを3つずつ2段）、品名（任意）、いくら、ボタン「印字する」'],
  ['計算', 'のこり＝5,000円−使ったお金。1日の額＝のこり÷13（切り捨て）。使ったお金は、種類ごとにも足す'],
  ['紙の長さ', '100円で20px（1行）。いちばん短くても20px。左に1,000円ごとの目盛り'],
  ['打っている間', '「買うと、のこり…円。1日…円までになります。」'],
  ['スマホ', '題・巻いた紙・機械・出た紙・内わけの順に、縦1列'],
];
const K2 = [
  ['書体', 'JetBrains Mono。日本語は Noto Sans JP'], ['大きさ', '14pxの、1・2・4・8倍だけ'],
  ['パソコン', 'のこり112px、1日の額56px、題・使ったお金・入力・ボタン28px、ほか14px'], ['スマホ', 'のこり56px、1日の額28px'],
];
const K3 = [['台', '#dcdde9'], ['機械と文字', '青紫 #35319a'], ['紙', '白'], ['知らせの窓', '#c9cbe0 に、文字 #1c1a5c'], ['細い線', '#8f8cd0 と #9896c8']];
const K4 = [
  ['巻いた紙', '横に寝かせた筒。白に、下だけ影 #d3d5e5。右の端に、うずの丸（線 #b9bad9）と青紫の芯。両わきの柱で支える'],
  ['太さ', '半径＝空の時の太さ ＋（いっぱい − 空）× のこり ÷ 5,000。空の時は、いっぱいの0.38倍'],
  ['うしろの板', '巻いた紙の両はしに、いっぱいの大きさの丸い板。1,000円ごとに輪を1本（線 #8f8cd0）。使った分だけ、輪が見えてくる'],
  ['種類の模様', '[[おやつ＝点、のみもの＝横線、本＝縦線、文ぼうぐ＝ななめの線、交通＝市松、そのほか＝格子]]'],
  ['出た紙', '20pxごとに、うすい線 #e3e4ef。いちばん下は、ギザギザに切れたはし'],
];
const K5 = [['1行', '0.075秒。前の60%で20px送り、残りは止まる'], ['数字', 'のこり・1日の額・使ったお金が、紙と同時に変わる'], ['切る刃', '送り終わってから0.26秒で、左から右へ。通った所がミシン目になる']];
const K6 = [
  ['いくらが空', '「いくらかが、まだです。数字で入れてください。」'], ['多すぎ', '「紙が足りません。あと3,040円までです。」'], ['知らせの形', '窓を白くして、赤 #c01850 の枠と「！」の丸、文字 #a3103f'],
  ['印字した後', '窓に「ドーナツ 640円を、印字しました。」と「取り消す」。のこりの数字が、画面の外や上の帯に少しでもかくれた時は「640円を印字。のこり2,400円。」に替える。取り消すと、紙が巻き戻る'], ['のこりが1,000円未満', '巻いた紙の両はしに、赤 #e23d6d の線'],
];
const KN = '[[巻いた紙]]をまだ[[使っていないお金]]に見立て、使うたびに機械から紙が出て、巻きが細くなる画面にします。';

IT.kaimono = XS.item({
  cls:'mx-x-app-kaimono', name:'おこづかいの記録：使ったお金だけ紙が出て、巻いた紙が細くなる', en:'Pocket Money Roll',
  head:['おこづかいの記録', '買った物と金額を書いて、1日いくらまで使えるかを知る'],
  kata:['[[まだ残っている物]]を、[[減っていく元の物]]に見立てて、画面の上に置く。残りの数は、その上に重ねる。', '[[入れる欄]]は全部、横いっぱいの帯1本にまとめ、上の「残り」と、下の「使った分」の間に置く。', '記録は、[[量]]に合わせて長さを変え、帯の下に、新しい順につなげる。[[1単位]]を何pxにするかを、先に決める。', '[[書きとめる]]と、使った分だけ下が長くなり、上の元の物が、同じだけ細る。'],
  tags:['記録', 'お金', '単色', '等幅'],
  desc:'買った物を書きとめて、おこづかいの残りを知る画面です。上の巻いた紙が、まだ使っていないお金。金額を入れて「印字する」を押すと、使った分だけ紙が1行ずつ送り出され、巻きが細くなり、残りと「1日いくらまで」が同時に減ります。出た紙の長さが、そのまま使った金額です。',
  html:kaiHTML, build:kaimono,
  steps:[
    { id:'frame', now:'巻いた紙・機械・出た紙を、上から1本につないだ。', facts:K1,
      ask:KN + '上から、[[巻いた紙]]、[[機械]]、[[出た紙]]の順です。機械は横いっぱいの帯で、入れる欄は全部この中。巻いた紙と出た紙は、同じ幅で、右寄りにまっすぐつなげます。のこりの数字は、巻いた紙の上に重ねます。出た紙が記録の一覧で、1つの長さが金額です。左の空きには、上に題と1日の額、下に種類ごとの合計。まず灰色の線と14pxの文字だけで作り、計算は動かします。いくらの欄は、スマホで数字のキーボードを出します。',
      mine:'巻いた紙＝減っていく元の物。出た紙＝使った分。表の「使った物」は、日・名前・量・種類の4つに、「100円で20px」は「1ページで2px」のように書きかえる。',
      uses:[['html-css/grid', '名前で区割り', '題・巻いた紙・機械・出た紙・内わけに名前を付け、スマホでは縦に並べかえました。', '.ki'], ['ui-components/mobile', 'キーボードの種類', '「いくら」の欄だけ、数字のキーボードが出ます。', '.f2']] },
    { id:'type', now:'印字した文字のように、どの字も同じ幅に。大きさは4つだけ。', facts:K2,
      ask:'機械が打ち出した文字に見え、[[のこりの金額]]が最初に読める画面にします。数字は、どの字も同じ幅の書体（等幅フォント）にして、出た紙の金額の右はしをそろえてください。大きさは、機械の文字のように、もとの字の2倍・4倍・8倍だけを使います。中間の大きさは作りません。のこりが8倍、[[1日の額]]が4倍です。',
      mine:'8倍＝いちばん知りたい数。4倍＝次に、今日の行動を決める数。',
      uses:[['color-typography/typo', '等幅フォント', '数字の幅がそろうので、減っていく間も、文字がゆれません。', '.noko']] },
    { id:'color', now:'青紫のインク1色。明るい所は、紙だけ。', facts:K3,
      ask:'インクが1色だけの、小さな印刷機に見せます。使う色は[[青紫]]1つにして、あとは、それをうすくした灰色と白だけです。機械の帯は青紫でぬりつぶし、中の欄とボタンは白くぬきます。純白の大きな面は[[紙]]だけにして、上の巻いた紙から下の出た紙まで、白がまっすぐ続いて見えるようにしてください。種類は、色では分けません。',
      mine:'青紫＝道具の色。白＝中身がある所。',
      uses:[['color-typography/theory', 'モノクロマティック（単色）', '青紫1色のこさを変えて、台・線・窓を作りました。', '.ki']] },
    { id:'art', now:'白い箱が、残りの分だけ太い巻き紙に。種類は6つの模様で見分ける。', facts:K4,
      ask:'紙の太さを見ただけで、[[お金]]がどれくらい残っているか分かるようにします。白い箱を、SVG で描いた、横向きの巻いた紙に替えてください。太さは、残りの金額にそのまま合わせます。うしろに、いっぱいの時の大きさの丸い板を置き、へった分が見えるようにします。出た紙の左3分の1には、[[種類]]ごとの模様を、その金額の長さだけ入れます。同じ模様を、種類のボタンと、左の合計にも小さく付けてください。',
      mine:'模様＝種類の見分け。表の「種類の模様」は、種類を6つまで書き出し、まぎれにくい模様を当てる（読書なら「物語＝点、図鑑＝格子」）。',
      uses:[['accessibility/color', '色だけで伝えない', '6つの種類を、1色の模様で分けました。白黒で刷っても見分けられます。', '.uti']] },
    { id:'move', now:'紙が、カタカタと1行ずつ送られる。金額が大きいほど、長く続く。', facts:K5, at:'.obi li:first-child, .ha', show:(S) => S.buy(0, 'ドーナツ', 640),
      ask:'使った金額の大きさを、紙が出てくる長さと時間で感じる動きにします。「印字する」を押すと、[[機械の下のはし]]から、紙が1行ずつ「送る・止まる」をくり返して出ます。前の記録は、その分だけ下へ押されます。同時に、巻いた紙が細くなり、のこりの数字も減ります。出終わったら、小さな刃が走って、記録の間に切り取り線を入れてください。',
      mine:'行の数＝増えた量。1行の時間を同じにすると、大きい数ほど長く動く。表の「1行」は、「1ページ読むごとに1行」のように書きかえる。',
      tries:[['もう一度動かす', (S) => S.buy(0, 'ドーナツ', 640)], ['高い物を買う', (S) => S.low(), '.obi'], ['安い物を買う', (S) => S.buy(1, 'お茶', 90), '.obi']],
      uses:[['motion-machines/linkage', 'ジェネバ機構の映写機（止まる・送る）', 'なめらかに流さず、1行ごとに「送る・止まる」を分けました。', '.obi'], ['motion-machines/ui', '輪転機で刷り出される速報一覧', '新しい記録が、機械から刷られて出て、前の記録を押し下げます。', '.kami']] },
    { id:'done', now:'入れ忘れ・使いすぎの知らせと、取り消し、残り少ない印を足した。', facts:K6, open:(S) => S.empty(),
      ask:'まちがえても、すぐ直せる記録にします。[[いくら]]が空の時と、のこりより多い時は、印字しません。機械の窓の文を、理由と直し方に替え、いくらの欄へ移します。打っている間に多すぎたら、その場で知らせてください。印字した後は、同じ窓に、いま書いた物と「取り消す」を出します。残りが少なくなったら、巻いた紙の両はしに[[赤い線]]を出してください。',
      mine:'赤い線＝終わりが近い合図。残り2割など、自分の題材の境目へ。',
      changes:[['空の知らせ', '.mado', '窓の文が、理由と直し方に替わる', (S) => S.empty()], ['使いすぎ', '.mado', '打っている間に、あといくらまでかを出す', (S) => S.over()], ['取り消す', '.undo', '印字した後にだけ出る', (S) => S.undo()], ['残り少ない印', '.maki', '紙の両はしに、赤い線', (S) => S.low()]],
      tries:[['空のまま押してみる', (S) => S.empty(), '.mado'], ['3,500円と打ってみる', (S) => S.over(), '.mado']],
      uses:[['ux-writing/states', '元に戻す', '印字の前に確認で止めず、後から取り消せるようにしました。', '.mado'], ['ux-writing/errors', 'エラーの3要素', '何が・なぜ・どうするかを、短い2つの文にしました。', '.mado']] },
  ],
  fixes:[
    ['上に「残り」の数字のカード、下に白い表、という、よくある家計簿になった。', '数字のカードと表に分けないでください。[[巻いた紙]]・[[機械]]・[[出た紙]]を、同じ幅で上から1本につなぎます。のこりの数字は巻いた紙の上に、記録は出た紙の上に書き、記録1つの高さを、金額に合わせて変えてください。'],
    ['紙が上からすっと下りてくるだけで、印字している感じがしない。', '紙を、なめらかに流さないでください。1行（20px）ごとに、前の60%の時間で送り、残りは止めます。金額が大きいほど、行の数だけ長く続けてください。巻いた紙の太さと、のこりの数字も、同じ行に合わせて減らします。'],
  ],
  recipe:[['紙の長さ', '100円＝20px。640円なら128px'], ['巻きの太さ', '残りの金額に、まっすぐ合わせる。本物の紙（面積で決まる）より、差がよく見える'], ['1行の送り', '0.075秒。60%で送り、40%は止まる'], ['切る刃', '0.26秒。白い三角が、機械の下のはしを走る'], ['文字', '14・28・56・112px の4つだけ'], ['色', '青紫 #35319a、台 #dcdde9、紙は白。赤 #e23d6d は、残り少ない時だけ']],
  reduce:'紙は送られず、出終わった形にすぐ替わります。残りの金額・取り消し・知らせは、同じように出ます。',
  prompt:`${KN}[[おこづかい]]の記録をつける画面です。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：上から、巻いた紙、横いっぱいの機械の帯、出た紙。巻いた紙と出た紙は同じ幅で、右寄りに、まっすぐつなげる。入れる欄は全部、機械の帯の中。出た紙が記録の一覧で、1つの長さが金額。左の空きに、題と1日の額、種類ごとの合計。
・動き：印字すると、紙が1行ずつ「送る・止まる」で出て、前の記録を押し下げる。巻いた紙の太さと、のこりの数字も、同時に減る。
・終わり方：空と、多すぎる時は印字しない。機械の窓に理由と直し方を出し、いくらの欄へ移す。印字した後は「取り消す」を出す。
・入れない物：角丸のカード、円グラフ、2つめの色（赤は、知らせと残り少ない印だけ）。
【中身】
${XS.list(K1)}
【文字】
${XS.list(K2)}
【色】
${XS.list(K3)}
【絵】SVG で描く
${XS.list(K4)}
【動き】
${XS.list(K5)}
【状態】
${XS.list(K6)}`,
  code:`<!-- このまま .html として保存すると動く。巻いた紙と、出てくる紙だけの、いちばん小さい形 -->
<style>
  body{ margin:20px; width:300px; background:#dcdde9; color:#35319a; font:700 14px/20px monospace; }
  #maki{ height:120px; display:grid; align-items:center; }
  #tsutsu{ background:#fff; border-bottom:12px solid #d3d5e5; display:grid; place-items:center; font-size:28px; }
  #kikai{ width:100%; height:48px; border:0; background:#35319a; color:#fff; font:inherit; }
  #kami{ height:260px; overflow:hidden; }
  #kami p{ margin:0; box-sizing:border-box; background:#fff; border-bottom:1px dashed; }
</style>
<div id="maki"><div id="tsutsu"></div></div>
<button id="kikai">640円を印字する</button>
<div id="kami"><div id="nagare"></div></div>
<script>
const MOTO = 5000, GYO = 20, PX = GYO / 100;     // 100円 = 20px
let tsukatta = 0;
// 太さは、残りの金額にまっすぐ合わせる（空の時は 0.38 倍）
function maki(yen){
  const nokori = 1 - yen / MOTO, r = .38 + .62 * nokori;
  tsutsu.style.height = 108 * r - 12 + 'px';
  tsutsu.textContent = (MOTO - Math.round(yen)).toLocaleString() + '円';
}
maki(0);
kikai.onclick = () => {
  const yen = 640; if (tsukatta + yen > MOTO) return;
  const h = yen * PX, n = Math.ceil(h / GYO), moto = tsukatta, t0 = performance.now(); tsukatta += yen;
  const p = document.createElement('p'); p.textContent = 'ドーナツ ' + yen + '円'; p.style.height = h + 'px'; nagare.prepend(p);
  kikai.disabled = true;
  requestAnimationFrame(function koma(now){
    const t = Math.max(0, now - t0) / 75, i = Math.min(n, Math.floor(t));   // 1行 0.075秒
    const f = i >= n ? 0 : Math.min(1, (t - i) / .6);         // 前の60%で送り、残りは止まる
    const deta = Math.min(h, (i + f * f * (3 - 2 * f)) * GYO);
    nagare.style.transform = 'translateY(' + (deta - h) + 'px)';
    maki(moto + yen * deta / h);
    if (deta < h) requestAnimationFrame(koma); else kikai.disabled = false;
  });
};
</script>`,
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
  <footer data-box><p>鉢の色の濃い所が、残っている水です。</p><p class="rei">しずくは、中が空なら「これから」、ぬってあれば「やった」です。</p><p>日数は見本です。育て方の目安ではありません。</p></footer></div>`;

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
  const note = (t) => { msg.innerHTML = t; msg.parentNode.hidden = false; er.hidden = true; yaru.hidden = true; };
  const HAJIME = '鉢を押すと、水をやった印が付きます。';
  function tell(i){ const q = HACHI[i], n = nokori(); note(!S.has('done') ? HAJIME : D.on[i] ? `${q.p}に、水をやりました。つぎは${md(KYO + q.every)}。${n ? `<span class="ato">あと${n}つ。</span>` : `あすは、${names(asu())}。`}` : `${q.p}の印を、消しました。`); S.say(msg.textContent + (n ? '' : '今日の水やりは、おしまい。')); }
  function warn(i){ const q = HACHI[i]; D.ask = i; er.textContent = `${q.p}は、あと${q.left}日いりません。水のやりすぎになります。`; er.hidden = false; msg.parentNode.hidden = true; yaru.hidden = false; }
  function set(i, on){ D.on[i] = on; paint(); yaruAnim(i, on); tell(i); }
  S.on('.tana input', 'change', (ev) => { const i = +ev.target.value; if (ev.target.checked && !need(i) && S.has('done')){ ev.target.checked = false; warn(i); S.say(er.textContent); return; } set(i, ev.target.checked); });
  S.on(yaru, 'click', () => { const i = D.ask; set(i, true); cks[i].focus({ preventScroll:true }); });
  S.seen('h3', (v) => S.root.classList.toggle('mieru', v));   // 大きな数が見えている間は、帯で同じ数をくり返さない
  const zero = () => { P.forEach((p) => p.stop()); D.on = {}; paint(); HACHI.forEach((q, i) => rest(i)); note(HAJIME); };
  S.onStep(() => { note(HAJIME); });
  S.mizu = (i) => { zero(); set(i, true); };
  S.warn = () => { zero(); warn(3); };
  S.all = () => { zero(); [1, 2, 4].forEach((i) => { D.on[i] = true; paint(); yaruAnim(i, true); }); tell(4); };
  paint(); HACHI.forEach((q, i) => rest(i)); note(HAJIME);
}

/* 頼み方の文：mizu */
const M1 = [
  ['画面の文字', '「窓ぎわの水やり帳」、「今日、水がいるのは 3つ」、[[2027年5月19日（水）]]。最後に「鉢の色の濃い所が、残っている水です。」「日数は見本です。育て方の目安ではありません。」'],
  ['上の棚（左から）', ['[[バジル]]　毎日・前は5月18日', '[[シダ]]　2日ごと・前は17日', '[[ポトス]]　5日ごと・前は13日']],
  ['下の棚（左から）', ['[[ゴムの木]]　10日ごと・前は5月13日。上の棚まで届く高さ', '[[サボテン]]　21日ごと・前は7日', '[[多肉]]　14日ごと・前は11日', '[[ゼラニウム]]　3日ごと・前は17日']],
  ['札', '名前、「今日」「あと4日」「1日おくれ」のどれか、何日ごとか'],
  ['計算', 'あと＝前の日＋間かく−今日。大きな数字は、今日とおくれの鉢の数。水をやった鉢は「つぎは20日」のように替える'],
  ['窓の小窓7つ', '今日から7日分。曜日・日・水がいる鉢の数。しずくの印を鉢の数だけ並べ、これからは中を空に、やった分はぬる。下に「しずくは、中が空なら「これから」、ぬってあれば「やった」です。」（スマホは数だけ）'],
  ['下の帯', '「鉢を押すと、水をやった印が付きます。」画面の下に、付いてくる'],
  ['スマホ', '鉢は2列。[[ゴムの木]]だけ、2段ぶん使う'],
];
const M2 = [['書体', 'ヒラギノ角ゴ・游ゴシック・Noto Sans JP の順。太さ300'], ['パソコン', '鉢の数150px、「つ」56px、「今日、水がいるのは」30px、日にち26px、鉢の名18px'], ['スマホ', '鉢の数88px、「つ」30px、見出し18px、鉢の名16px'], ['太くする所', '画面の名前と、水がいる鉢の「今日」「おくれ」だけ。太さ700']];
const M3 = [['壁', '#ccd9bd'], ['文字', '#1f3d2b'], ['窓', 'わくの上 #fbfcf7、ガラス #e4eee9、今日だけ #1f5138 に白い字'], ['鉢', '素焼き #dcae90'], ['棚の板と下の帯', '#6b4a35'], ['水のしずく', '#3f8ba0。今日の小窓だけ #a9d4dc'], ['今日・おくれ', '#9c3f1c']];
const M4 = [
  ['窓', '白いわく10px（スマホ6px）。まん中に1本。ガラスに、ななめの光を2本'],
  ['鉢', '素焼き #e3b799、ふち #e9c3a8。残っている水の高さまで、濃い茶 #a5522f'],
  ['草木', '[[ゴムの木＝大きなだ円の葉、シダ＝細い葉が13本、バジル＝茎3本、サボテン＝腕2本と花、ポトス＝たれるつる、多肉＝重なる葉、ゼラニウム＝丸い葉と花2つ]]'],
  ['札', '白 #fbfcf7 の紙。葉やつるより手前に置き、字に葉を重ねない'],
  ['しおれ方', '今日の鉢は、葉のつけ根から曲げて下げ、色を #b3ab6c に寄せる。おくれた鉢は、もっと下げる'],
];
const M5 = [['水', '上から細い線が4本。0.05秒ずつずらす'], ['鉢', '0.25秒から0.9秒かけて、下からぬれる'], ['葉', '0.35秒から。下の葉から0.12秒ずつ遅らせる'], ['起き方', '1秒に1.25回ゆれながら、2.3秒で止まる'], ['印を消した時', '水が下がり、葉は上から順にたれる']];
const M6 = [
  ['いらない鉢を押した', '印を付けずに「サボテンは、あと9日いりません。水のやりすぎになります。」と、ボタン「それでも、やった」（スマホでは文の下）'], ['知らせの形', '帯を白くして、枠 #9c3f1c と「！」の丸、文字 #8a3413'],
  ['水をやった後', '「バジルに、水をやりました。つぎは5月20日（木）。」。大きな数が画面の外にある時だけ、「あと2つ。」も足す'], ['全部すんだ', '見出しが「今日の水やりは おしまい」。帯に、あす水がいる鉢'], ['水がいる鉢の札', '「今日」「1日おくれ」を、#9c3f1c の地に白い字'],
];
const MN = '[[窓ぎわの棚に並べた鉢]]を、そのまま[[水やりの一覧]]に見立て、しおれた鉢を押すと、水をやった印が付く画面にします。';

IT.mizu = XS.item({
  cls:'mx-x-app-mizu', name:'植木の水やり帳：しおれた鉢を押すと、下の葉から順に起きる', en:'Windowsill Watering Log',
  head:['植木の水やり帳', '今日、水がいる鉢を見つけて、やった印を付ける'],
  kata:['[[記録したい物]]が置いてある場所を、そのまま画面にする。[[物]]の並びが、一覧になる。', '1つの物が、1つの押す所。[[名前と日数]]は、その物の真下に書く。', '[[残っている量]]は、物の中の濃い所の高さで見せる。手当てがいる物は、[[弱った姿]]にする。', '押すと[[元気な姿]]にもどる。上には[[今日の数]]を1つだけ大きく出し、その下に、この先7日分を並べる。'],
  tags:['記録', '植物', '一覧', '細い字'],
  desc:'窓ぎわの棚を、そのまま水やりの記録にした画面です。鉢の色の濃い所が、残っている水。水が切れた鉢だけ、葉がたれています。鉢を押すと、水が落ち、鉢が下からぬれ、下の葉から順に起き上がります。上の小窓には、7日先までの水やりの数が並びます。',
  html:mizuHTML, build:mizu,
  steps:[
    { id:'frame', now:'一覧の表を作らず、棚の上の鉢を、そのまま一覧にした。', facts:M1,
      ask:MN + '上に今日の数、その下は1つの大きな[[窓]]です。窓のいちばん上は7つに分かれ、7日分の予定になります。中に棚が2段あり、鉢は大きさのちがうまま、板の上に立てます。札は、板の下の、鉢の真下です。鉢と札は、まとめて1つのチェックボックスにして、どこを押しても印が付くようにしてください。まず骨組みだけを、灰色の線と14pxの文字で。鉢は名前を書いた四角、計算は動かします。',
      mine:'鉢＝記録したい物の1つ1つ。棚＝置いてある場所の、本当の並び。表の鉢の行は、名前・何日ごと・前にした日に書きかえる（「自転車　30日ごと・前は5月2日」）。',
      uses:[['ui-components/input', 'チェックボックス／ラジオボタン', '鉢と札をまるごと、本物のチェックボックスの押す所にしました。', '.tana li:nth-child(3)']] },
    { id:'type', now:'今日の数「3」を、いちばん大きく、いちばん細く。', facts:M2,
      ask:'朝の窓ぎわの、静かで軽い感じを、細い字で出します。いちばん先に読ませるのは「[[今日、水がいるのは]] 3つ」です。数字は思いきり大きく、線は細くしてください。大きいので、細くても読めます。小さな字まで細くすると読みにくいので、札の説明はふつうの太さにします。太い字は、画面の名前と、[[水がいる鉢]]の札だけです。',
      mine:'大きな数＝今日やる事の数。ふだんの説明は、ふつうの太さのまま。',
      uses:[['color-typography/typo', 'ウェイト（太さ）', '大きな数字は300、札はふつう、急ぐ所だけ700に分けました。', 'h3'], ['ux-writing/basics', '大事なことを先に書く', '題名より先に、今日の数を読ませます。', 'h3']] },
    { id:'color', now:'うすい緑の部屋に、素焼きの茶。青は、水のしずくだけ。', facts:M3,
      ask:'うすい緑の部屋の中で、[[素焼きの鉢]]の茶色が、あたたかく見える画面にします。壁はうすい緑、窓は、それより明るい白緑です。棚の板と、下の帯は、同じ[[こげ茶]]にして、画面を下で支えます。青は[[水のしずく]]だけに使います。7つの小窓は、今日だけ濃い緑でぬってください。水がいる鉢の「今日」「おくれ」は、赤みの茶色の字にします。',
      mine:'緑＝場所の色。茶＝物の色。青＝足りなくなる物の色。',
      uses:[['color-typography/theory', 'トーン（色の調子）', '壁・窓・ガラスを、明るさのちがう、にぶい緑でそろえました。', '.youka']] },
    { id:'art', now:'鉢の四角が、草木に。しおれた3つが、すぐ見つかる。', facts:M4,
      ask:'どの鉢が[[水]]を待っているかを、字を読まずに分かるようにします。四角を、SVG の草木と鉢に替えてください。7つは、葉の形も背の高さも、はっきり変えます。鉢の中の濃い所の高さが、[[残っている水]]です。水が切れた3つは、葉をつけ根から曲げてたらし、色を枯れ草に寄せます。うしろは、白いわくの窓と、ななめにさす光だけにします。',
      mine:'しおれた姿＝手当てがいる時の見た目。表の「しおれ方」は、その物が弱った時の形に書きかえる（自転車なら「タイヤがつぶれ、色がくすむ」）。',
      uses:[['web-design/css', 'clip-path（切り抜き）', '濃い茶の四角を、鉢の形で切り抜いて、水の高さだけを変えています。', '.tana li:nth-child(1)']] },
    { id:'move', now:'水が落ち、鉢がぬれ、葉が下から1枚ずつ起きる。', facts:M5, at:'.tana li:nth-child(3)', show:(S) => S.mizu(2),
      ask:'水が根から葉へ上がっていくのが見える動きにします。[[鉢]]を押すと、水が落ち、鉢の濃い所が下から上がり、少し遅れて、葉が下から順に起きます。葉は、まっすぐの所を少し行き過ぎて、ゆれながら止まります。全部を同時に起こさず、必ず下から上へ伝えてください。押した鉢だけを動かし、ほかの草木はゆらしません。',
      mine:'下から順＝原因に近い所から順に。例「電気なら、電池に近い灯りから」',
      tries:[['もう一度動かす', (S) => S.mizu(2)], ['シダにやる', (S) => S.mizu(1), '.tana li:nth-child(2)'], ['3つとも、やる', (S) => S.all(), '.d0']],
      uses:[['motion-creatures/plant', 'おじぎ草の合図と葉のたたみ', '合図が葉から葉へ、順に伝わる動きを、逆に「起きる」ほうへ使いました。', '.tana li:nth-child(3)'], ['motion-math/waves', '減衰振動', '起きた葉が、行き過ぎてから、だんだん小さくゆれて止まります。', '.tana li:nth-child(3)'], ['web-design/anim', 'スタッガー（時間差）', '下の葉から、0.12秒ずつ遅らせました。', '.tana li:nth-child(3)']] },
    { id:'done', now:'やりすぎを止める知らせと、次の日、全部すんだ時の見出しを足した。', facts:M6, open:(S) => S.warn(),
      ask:'水の[[やりすぎ]]を防ぎ、終わったことが分かる記録にします。まだいらない鉢を押したら、印を付けずに、下の帯で、あと何日いらないかを伝えてください。それでもやった時のために、ボタンも1つ出します。水をやったら、同じ帯に、次の日を出します。全部すんだら、大きな数を「[[おしまい]]」に替え、あすの鉢を知らせてください。',
      mine:'やりすぎ＝まちがいではないが、止めたい事。だめと言い切らず、選べるようにする。',
      changes:[['水がいる札', '.tana li:nth-child(5) .fuda', '赤茶の地に、白い字'], ['やりすぎの知らせ', '.hashi', 'いらない鉢を押すと、理由と、選ぶボタン', (S) => S.warn()], ['おしまい', 'h3', '全部すむと、数字が言葉に替わる', (S) => S.all()]],
      tries:[['サボテンを押してみる', (S) => S.warn(), '.hashi'], ['全部すんだ時', (S) => S.all(), 'h3']],
      uses:[['ux-writing/errors', '防ぐ設計', 'やりすぎる前に、1度だけ止めます。', '.hashi'], ['accessibility/aria', '画面の変化を知らせる（ライブリージョン）', '次の日と残りの数を、読み上げにも伝えます。', '.hashi']] },
  ],
  fixes:[
    ['草木の写真が入った、同じ大きさの角丸カードが並んだ。', 'カードに分けないでください。1つの大きな[[窓]]の中に、棚の板を2本わたし、[[鉢]]を、大きさのちがうまま、その上に立てます。名前と日数は、板の下の、鉢の真下に書いてください。'],
    ['押すと、葉がいっぺんに、ぴょんと大きくなる。', '草木の大きさは変えないでください。変えるのは、葉のつけ根の角度だけです。水が落ちて、鉢がぬれ始めてから、いちばん下の葉から、0.12秒ずつ遅らせて起こしてください。'],
  ],
  recipe:[['残っている水', '鉢の濃い所の高さ＝あと何日÷何日ごと'], ['葉の起き方', '1−e^(−4.4t)×cos(2π×1.25t)。行き過ぎて、ゆれて止まる'], ['葉の時間差', '下から0.12秒ずつ。水が落ちて0.35秒後から'], ['葉のたれ方', 'つけ根の角度を下げ、はばを少し細くし、色を #b3ab6c へ'], ['色', '壁 #ccd9bd、鉢 #e3b799、ぬれた所 #a5522f、板 #6b4a35、水 #3f8ba0'], ['字', '太さ300。150pxから16pxまで']],
  reduce:'水も葉も動かず、ぬれた鉢と、起きた葉に、すぐ替わります。次の日と残りの数は、同じように出ます。',
  prompt:`${MN}HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：上に、今日の数を大きく。その下は1つの大きな窓。窓のいちばん上は7つに分けて、7日分の予定。中に棚が2段あり、鉢は大きさのちがうまま、板の上に立てる。札は、板の下の、鉢の真下。鉢と札は、まとめて1つのチェックボックス。
・見せ方：水が切れた鉢だけ、葉がたれている。鉢の濃い所の高さが、残っている水。
・動き：押した鉢だけ。水が落ち、鉢が下からぬれ、葉が下から順に起きて、ゆれながら止まる。
・終わり方：まだいらない鉢を押したら、印を付けずに理由を出し、「それでも、やった」を選べるようにする。全部すんだら、数字を「おしまい」に替える。
・入れない物：写真、角丸のカード、ずっとゆれる草木。
【中身】
${XS.list(M1)}
【文字】
${XS.list(M2)}
【色】
${XS.list(M3)}
【絵】SVG で描く
${XS.list(M4)}
【動き】
${XS.list(M5)}
【状態】
${XS.list(M6)}`,
  code:`<!-- このまま .html として保存すると動く。葉6枚の草1本の、いちばん小さい形。押すたびに、起きる・たれる -->
<style>body{ background:#ccd9bd; } label{ display:inline-block; cursor:pointer; }</style>
<label><input type="checkbox" id="yatta"> 水をやった<br>
<svg viewBox="-100 -220 200 220" width="260"><path id="kuki" d="M0 -70V-190" stroke="#5d8d45" stroke-width="5"/><g id="happa" fill="#3c7a43"></g>
<path d="M-45 -80H45L34 0H-34Z" fill="#e3b799"/><clipPath id="hachi"><path d="M-45 -80H45L34 0H-34Z"/></clipPath><rect id="mizu" x="-50" width="100" height="80" y="0" fill="#a5522f" clip-path="url(#hachi)"/></svg></label>
<script>
// 葉6枚。下から順に、左右へ
const ha = Array.from({ length:6 }, (_, i) => {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', 'M0 0Q30 -22 62 0Q30 22 0 0Z'); happa.append(p);
  return { p, y:-90 - i * 19, side:i % 2 ? 1 : -1 };
});
// shiore：1 = たれた、0 = 起きた
function egaku(shiore, nure){
  ha.forEach((h, i) => {
    const kaku = -30 + 95 * shiore[i];
    h.p.setAttribute('transform', 'translate(0 ' + h.y + ') scale(' + h.side + ' 1) rotate(' + kaku + ')');
  });
  mizu.setAttribute('y', -80 * nure);
}
// 行き過ぎて、ゆれながら止まる
const okiru = (t) => t <= 0 ? 0 : 1 - Math.exp(-4.4 * t) * Math.cos(2 * Math.PI * 1.25 * t);
egaku(ha.map(() => 1), 0);
let ban = 0;
yatta.onchange = () => {
  const t0 = performance.now(), on = yatta.checked, kore = ++ban;
  requestAnimationFrame(function koma(now){
    if (kore !== ban) return; const t = Math.max(0, now - t0) / 1000;
    const nure = Math.min(1, Math.max(0, (t - .25) / .9));
    const w = ha.map((h, i) => on ? 1 - okiru(t - .35 - i * .12)          // 下の葉から0.12秒ずつ
                                  : Math.min(1, Math.max(0, (t - (5 - i) * .08) / .8)));
    egaku(w, on ? nure : 1 - nure);
    if (t < 2.6) requestAnimationFrame(koma);
  });
};
</script>`,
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
  const PM = nar ? 4 : 9.6, MOTO = nar ? 28 : 0, TO = nar ? 74 : 84, L = nar ? 90 + MAXM * PM + 6 * MOTO + TO : w, HH = nar ? w : $('.heya').clientHeight, GAP = 4, li = $$('ol li'), er = $('.err'), ok = $('.ok'), go = $('.go');   // PM = 1分の長さ（px）、MOTO = スマホの札に足す、押すための高さ（5分でも48px）、GAP = 札と札のすき間
  S.root.style.setProperty('--L', L + 'px'); S.root.style.setProperty('--to', TO + 'px');
  const sum = (a, i = 0) => a.slice(i).reduce((s, v) => s + v, 0), ends = () => D.m.map((_, i) => sum(D.m, i) * PM + (6 - i) * MOTO), lens = () => D.m.map((x) => x * PM + MOTO);   // 札の頭（起きる側のはし）が、玄関から何pxの所か
  let head = ends(), stop = () => {};
  /* ふとんと玄関。u = 帯にそった向き、v = 帯の幅の向き。スマホでは、そのまま縦に置きかえる */
  const q = (u, v) => nar ? P1(v) + ' ' + P1(u) : P1(u) + ' ' + P1(v), svg = (W, H, s) => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
  const fu = $('.fu'), to = $('.to'), mv = HH / 2, hr = nar ? 27 : 34, hu = nar ? 34 : 42, kv = nar ? 58 : 74, ov = nar ? 28 : 34;
  const circ = (u, v, r, c) => { const [x, y] = q(u, v).split(' '); return `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`; };
  fu.innerHTML = svg(nar ? w : L, nar ? L : HH, `<path class="shiki"/><path class="maku" d="M${q(6, mv - kv)}Q${q(0, mv)} ${q(6, mv + kv)}Q${q(hu, mv + kv + 10)} ${q(hu * 1.85, mv + kv)}Q${q(hu * 1.95, mv)} ${q(hu * 1.85, mv - kv)}Q${q(hu, mv - kv - 10)} ${q(6, mv - kv)}Z"/>
    ${circ(hu, mv, hr, 'kami')}${circ(hu + hr * .34, mv, hr * .8, 'kao')}<path class="kami" d="M${q(hu - hr * .2, mv - hr * .95)}Q${q(hu + hr * .5, mv - hr * .5)} ${q(hu + hr * .1, mv)}Q${q(hu + hr * .5, mv + hr * .5)} ${q(hu - hr * .2, mv + hr * .95)}Q${q(hu - hr * 1.1, mv)} ${q(hu - hr * .2, mv - hr * .95)}Z"/>
    <path class="me" d="${[-1, 1].map((s) => `M${q(hu + hr * .42, mv + s * hr * .5)}Q${q(hu + hr * .58, mv + s * hr * .35)} ${q(hu + hr * .42, mv + s * hr * .18)}`).join('')}"/><path class="kake0"/><path class="gara2"/><path class="eri"/>`);
  { const kutsu = (v) => { const a = TO * .16, l = nar ? 40 : 48, b = nar ? 10 : 12; return `<path class="kutsu" d="M${q(a, v - b * .8)}Q${q(a - 5, v)} ${q(a, v + b * .8)}L${q(a + l * .45, v + b * .72)}Q${q(a + l * .8, v + b * 1.35)} ${q(a + l, v + b * .35)}Q${q(a + l + 3, v - b * .7)} ${q(a + l * .7, v - b)}Q${q(a + l * .5, v - b * .7)} ${q(a, v - b * .8)}Z"/><path class="naka" d="M${q(a + 5, v - b * .45)}Q${q(a + 2, v)} ${q(a + 5, v + b * .45)}L${q(a + l * .38, v + b * .4)}Q${q(a + l * .46, v)} ${q(a + l * .38, v - b * .4)}Z"/>`; }, g = nar ? 17 : 22, d = nar ? 12 : 16;
    to.innerHTML = svg(nar ? w : TO, nar ? TO : HH, `${kutsu(mv - g)}${kutsu(mv + g)}<path class="shiki2" d="M${q(TO - d, 0)}L${q(TO - d, HH)}L${q(TO, HH)}L${q(TO, 0)}Z"/>`); }
  const F = { shiki:fu.querySelector('.shiki'), kake:fu.querySelector('.kake0'), gara:fu.querySelector('.gara2'), eri:fu.querySelector('.eri') };
  function futon(st){   // st = 札の列が始まる所。ふとんがちぢむほど、ふちが波打って、模様がつぶれる
    const a = hu + hr * .95, b = max(a + 14, st - 2), W0 = L - TO - 60 * PM - 6 * MOTO - a, k = clamp((b - a) / W0, .06, 1.4), am = 3 + 15 * (1 - min(1, k)), n = 5, e0 = ov, e1 = HH - ov, pt = (i, s) => { const t = i / 40; return q(lerp(a, b, t), (s ? e1 : e0) + (s ? 1 : -1) * (abs(sin(t * PI * n)) * am - am * .4)); };
    let d = 'M' + pt(0, 0); for (let i = 1; i <= 40; i++) d += 'L' + pt(i, 0); d += `Q${q(b + 4, mv)} ${pt(40, 1)}`; for (let i = 39; i >= 0; i--) d += 'L' + pt(i, 1); F.kake.setAttribute('d', d + 'Z');
    let g = ''; const R = nar ? 4 : 6, c = (b - a) / n; for (let i = 1; i < n; i++) for (let j = 0; j < R; j++){ const u = a + c * (i + .5), v = lerp(e0, e1, (j + .5) / R), ru = c * .3, rv = (e1 - e0) / R * .3; g += `M${q(u - ru, v)}Q${q(u - ru, v - rv)} ${q(u, v - rv)}Q${q(u + ru, v - rv)} ${q(u + ru, v)}Q${q(u + ru, v + rv)} ${q(u, v + rv)}Q${q(u - ru, v + rv)} ${q(u - ru, v)}Z`; } F.gara.setAttribute('d', g);
    const M = max(2, round(40 * min(c * .8, 34) / (b - a))), I = Array.from({ length:M + 1 }, (_, i) => i); F.eri.setAttribute('d', 'M' + I.map((i) => pt(i, 0)).concat(I.reverse().map((i) => pt(i, 1))).join('L') + 'Z');
    F.shiki.setAttribute('d', `M${q(0, ov * .45)}L${q(b, ov * .45)}L${q(b, HH - ov * .45)}L${q(0, HH - ov * .45)}Z`);
  }
  function put(h, m){   // h = 札の頭の位置、m = 札の長さ（px）。起きる時刻は、頭の札の位置から読む
    li.forEach((n, i) => { n.style.transform = `translate${nar ? 'Y' : 'X'}(${P1(-h[i] + m[i])}px)`; n.style[nar ? 'height' : 'width'] = P1(m[i] - GAP) + 'px'; });
    const st = L - TO - h[0]; futon(st); S.root.style.setProperty('--st', P1(st) + 'px'); $('.oki output').textContent = hm(D.t - round((h[0] - 6 * MOTO) / PM));
  }
  const wake = () => D.t - sum(D.m), nemuri = () => wake() + 24 * 60 - NERU, rest = () => { head = ends(); put(head, lens()); };
  function paint(){
    const W = wake(); let t = W; li.forEach((n, i) => { n.querySelector('.st output').textContent = hm(t); n.querySelector('.mi output').textContent = D.m[i]; t += D.m[i]; n.querySelector('.minus').disabled = !!D.set || D.m[i] <= 5; n.querySelector('.plus').disabled = !!D.set; });
    $('.deru output').textContent = hm(D.t); $$('.bt button').forEach((b) => { b.disabled = !!D.set; }); $('.nj output').innerHTML = jifun(nemuri()).replace(/\d+/g, '<b>$&</b>');
    go.querySelector('output').textContent = D.set ? '時刻をなおす' : D.warn ? `それでも、${hm(W)}にかける` : `${hm(W)}に、目ざましをかける`; ok.hidden = !D.set; ok.innerHTML = D.set ? `<span class="mi1">目ざましを、かけました。</span><span class="mi0">あす ${hm(W)}に鳴ります。</span>` : ''; go.classList.toggle('naosu', !!D.set);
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
  const step = (i, dv) => { quiet(); const v = D.m[i] + dv; if (v < 5) return; if (dv > 0 && sum(D.m) + dv > MAXM){ paint(); if (S.has('done')){ bad(`したくは${MAXM}分までです。それより長いと、ふとんが無くなります。どれかを短くしてください。`); S.say(er.textContent); } return; } change(i, v); S.say(`起きる時刻は${hm(wake())}。ねむりは${jifun(nemuri())}。`); };
  S.on('.pm button', 'click', (ev) => { const b = ev.currentTarget; step(+b.value, b.classList.contains('plus') ? 5 : -5); if (b.disabled) b.parentNode.querySelector('.plus').focus({ preventScroll:true }); });
  S.on('.bt button', 'click', (ev) => { quiet(); D.t = clamp(D.t + +ev.currentTarget.value, 330, 600); stop(); paint(); rest(); S.say(`出る時刻は${hm(D.t)}。起きる時刻は${hm(wake())}。`); });
  S.on(go, 'click', () => {   // 仕上げの段階で足す：短いねむりを1度止めてから、目ざましをかける
    if (!S.has('done')) return; if (D.set){ D.set = false; quiet(); paint(); return; }
    if (nemuri() < 420 && !D.warn){ D.warn = true; bad(`ねむりが${jifun(nemuri())}になります。札を短くするか、出る時刻をおそくしてください。`); paint(); S.say(er.textContent); return; }
    quiet(); D.set = true; paint(); S.say(`目ざましを、かけました。あす ${hm(wake())}に鳴ります。`);
  });
  S.seen('.oki output', (v) => S.root.classList.toggle('mieru', v));   // 大きな時刻が見えている間は、同じ時刻をくり返さない
  const zero = () => { stop(); quiet(); D.set = false; D.m = YOJI.map((y) => y[1]); D.t = 460; paint(); rest(); };
  S.onStep(() => { quiet(); if (!S.has('done')) D.set = false; paint(); });
  S.nobasu = (i, n = 5) => { zero(); change(i, D.m[i] + n); };
  S.mijikai = () => { zero(); D.t = 360; paint(); rest(); go.click(); };
  S.kakeru = () => { zero(); go.click(); };
  S.saidai = () => { zero(); D.m = [15, 25, 5, 15, 15, 5]; paint(); rest(); step(1, 5); };
  ids(S); paint(); rest();
}

/* 頼み方の文：asa */
const A1 = [
  ['画面の文字', '「朝のしたくの逆算」、「あす [[2027年10月6日（水）]]」、「起きる 6:40」「出る 7:40」、「22:30にねると、ねむりは 8時間10分」、「札の長さが、かかる時間です。」「予定は架空です。」'],
  ['用事（左から順に）', ['[[顔をあらう　10分]]', '[[朝ごはん　20分]]', '[[歯をみがく　5分]]', '[[着がえ　10分]]', '[[髪をととのえる　10分]]', '[[荷物を見る　5分]]']],
  ['札の中', '上から、始める時刻、用事の名、かかる分、「＋」、「－」（5分ずつ。いちばん短くて5分）'],
  ['計算', '起きる＝出る−用事の合計。ねむり＝[[22:30]]から、起きる時刻まで'],
  ['札の長さ', '1分＝9.6px。札と札のすき間は4px'],
  ['帯の高さ', '340px。窓の高さが820pxより低い時は280px。玄関の幅は84px'],
  ['ボタン', '「5分早く」「5分おそく」（出る時刻）、「6:40に、目ざましをかける」。帯の下は、左にねむりの長さと目ざまし、右に「出る」。5分の2つは「出る」の数字の下'],
  ['スマホ', '帯を縦にする。上のはしがふとん、下のはしが玄関。札の高さは28px＋1分4px（5分で48px、40分で188px）。「起きる」の時刻は上に、目ざましのボタンは下に付いてくる'],
];
const A2 = [['書体', 'Noto Sans JP。大きな字は、太さ900'], ['パソコン', '2つの時刻210px（窓が低い時は、起きる・帯・出るが一度に入る大きさまで縮める。高さ720pxで約110px）、「起きる」「出る」は数字の左に縦書き20px、ねむりの数字48px、分の数字26px、用事の名19px（縦書き）、題16px'], ['スマホ', '2つの時刻96px、ねむりの数字40px、分の数字20px、用事の名15px（横書き）']];
const A3 = [['地', '生成り #f4ecd8'], ['帯', '#e4d7b6'], ['札', '#fffaf0'], ['朱', '#d63a1c。ふとん、「起きる」の時刻、ねむりの数字'], ['墨', '#1d1a16。玄関、「出る」の時刻、目ざましのボタン']];
const A4 = [['ふとん', '左のはしから、頭・まくら・朱のかけぶとん。丸い模様が、横に4つ、縦に6つ'], ['ちぢみ方', '短くなるほど、上下のふちの波が3pxから18pxへ深くなり、丸い模様が細くつぶれる'], ['玄関', '右のはしに、つま先を外へ向けたくつが1足。その先に、墨色の敷居']];
const A5 = [['のびる札', '1秒に2回ゆれるばねで、少し行き過ぎて止まる。ゆれは e^(−9t) で消える'], ['となりの札', '0.06秒ずつ遅れて動く。前の札に当たったら、待たずに押される'], ['起きる時刻', 'いちばん左の札の位置から読む。数字と線は、その札の左はしに付いて横へ動き、1分ずつ変わる'], ['ちぢめた時', '札が右へもどり、ふとんがのびる']];
const A6 = [
  ['ねむりが7時間より短い', '目ざましをかけずに「ねむりが6時間30分になります。札を短くするか、出る時刻をおそくしてください。」。ボタンは「それでも、5:00にかける」'],
  ['したくが80分をこえる', '「したくは80分までです。それより長いと、ふとんが無くなります。どれかを短くしてください。」'], ['知らせの形', '太さ3pxの枠 #a32209 と「！」の丸、文字 #8a1c06'],
  ['かけた後', '「目ざましを、かけました。」（「起きる」の時刻が画面の外にある時は「あす 6:40に鳴ります。」）と、ボタン「時刻をなおす」。札は動かせなくする'], ['押せないボタン', 'ななめの細いしま'],
];
const AN = '[[朝のしたく]]を、上から見た1本の帯に見立て、[[用事]]をのばすと[[ふとん]]が押されてちぢむ画面にします。';

IT.asa = XS.item({
  cls:'mx-x-app-asa', name:'朝のしたくの逆算：用事をのばすと、ふとんが押されてちぢむ', en:'Morning Backward Planner',
  head:['朝のしたくの逆算', '出る時刻から逆に数えて、何時に起きるかを決める'],
  kata:['[[使える量の全部]]を、横いっぱいの帯1本にする。右のはしに、動かせない[[しめきり]]を置く。', '[[やる事]]は、かかる量に合わせた長さの札にして、すき間なく並べる。のばすと、となりを順に押し、最後に残りの[[けずられる物]]の絵がちぢむ。', '答えの[[2つの数]]だけをとても大きくする。[[動く数]]は帯の上、[[動かない数]]は帯の下で、その数が指す所に、線と色でつなぐ。', 'せまい画面では帯を縦にし、札が長くなりすぎないようにおさえる。[[動く数]]だけは、いつも上に残す。'],
  tags:['時間', '予定', '横1本', '大きな数字'],
  desc:'家を出る時刻から逆に数えて、起きる時刻を決める画面です。上から見た1本の帯の、左のはしにふとん、右のはしに玄関。間の札の長さが、用事にかかる時間です。「＋」で札をのばすと、左の札が順に押され、最後にふとんがちぢんで、起きる時刻が早まります。',
  html:asaHTML, build:asa,
  steps:[
    { id:'frame', now:'朝を、左から右へ進む1本の帯にした。', facts:A1,
      ask:AN + '帯は画面の横いっぱいで、左のはしが[[ふとん]]、右のはしが[[玄関]]です。間に用事の札をすき間なく並べ、札の長さを、かかる時間に合わせます。右のはしの「出る」は動きません。札をのばすと、左へだけ広がります。「起きる」は帯の上で、最初の札の左はしに立てた線に付け、札といっしょに横へ動かします。「出る」は帯の下で、玄関の右はしにそろえます。まず灰色の線と14pxの文字だけで作り、計算は動かします。',
      mine:'玄関＝動かせないしめきり。ふとん＝けずられる物。表の「用事」は、名前と、かかる量に書きかえる（「作文の下書き　3日」。札の長さは「1日＝40px」）。',
      uses:[['ui-components/input', '数量ステッパー', '「＋」と「－」で、5分ずつ変えます。', 'ol li:nth-child(2)'], ['accessibility/keyboard', 'ドラッグの代わり', '札のはしを引っぱらなくても、ボタンだけで長さを変えられます。', 'ol li:nth-child(2) .pm']] },
    { id:'type', now:'「6:40」と「7:40」だけを、看板のように大きく。', facts:A2,
      ask:'ねる前に、部屋のはなれた所からでも[[2つの時刻]]が読める画面にします。「起きる」と「出る」の時刻を、同じ大きさの、いちばん太い数字にしてください。ほかの字は、ずっと小さくします。中くらいの字は、[[ねむりの長さ]]だけです。用事の名は縦書きにして、5分の細い札にも入れます。時刻は、6:40のように、コロンの形でそろえます。',
      mine:'2つの時刻＝始まりと終わり。中くらいの字＝その間に、いちばん気になる数。',
      uses:[['ux-writing/japanese', '数字・日付・時刻の書き方', '時刻は6:40、長さは8時間10分と、書き分けました。', '.oki']] },
    { id:'color', now:'生成りの地に、朱と墨。朱はねむり、墨は出かける方。', facts:A3,
      ask:'左の[[ねむり]]と、右の[[出かける]]が、2つの色で引っぱり合って見える画面にします。地は、紙のような生成りです。ふとんと「起きる」の時刻は朱、玄関と「出る」の時刻は墨にします。数字と、それが指す場所を、同じ色でつないでください。用事の札は、どちらでもないので、ほとんど白です。ほかの色は足しません。',
      mine:'朱＝守りたい物。墨＝動かせない物。数字は、指す場所と同じ色に。',
      uses:[['color-typography/wairo', '朱色', 'ふとんと「起きる」の時刻だけに使いました。', '.oki'], ['color-typography/wairo', '生成り色', '朱と墨がきつくならないよう、地を白でなく、うすい黄みにしました。', 'header']] },
    { id:'art', now:'赤い箱が、人のねているふとんに。右には、くつ。', facts:A4,
      ask:'時間がへることを、[[ふとん]]がせまくなることとして感じさせます。左の箱を、真上から見た、人がねているふとんに替えてください。頭とまくらは左のはしで動かず、かけぶとんの右はしが、最初の札に接しています。短くなると、ただ細くするのでなく、ふちが波打って、丸い模様がつぶれます。右の箱は、玄関のくつにします。影は付けず、平らな色だけでかきます。',
      mine:'つぶれ方＝その物が、本当にせまくなった時の形。例「本棚なら、本がななめに重なる」',
      uses:[['motion-math/ui', '範囲を変換する（map）', 'ふとんの長さを、ふちの波の深さに替えて使いました。', '.fu']] },
    { id:'move', now:'札がとなりの札を順に押し、最後にふとんが押される。', facts:A5, at:'ol li:nth-child(5)', show:(S) => S.nobasu(4, 10),
      ask:'[[1つの用事]]をのばした分が、だれから取られるのかを見せる動きにします。札がのびると、すぐ左の札を押し、その札がまた左を押して、最後に[[ふとん]]がちぢみます。全部を同時に動かさず、連結した貨車のように、少しずつ遅らせてください。札どうしは重ねません。「起きる」の時刻と線は、いちばん左の札といっしょに動きます。のばした札より右は、動かしません。',
      mine:'押される順＝けずられる物のほうへ向かって。表の「となりの札」の0.06秒は、札が多い時は短くする（札が12枚なら0.03秒）。',
      tries:[['もう一度動かす', (S) => S.nobasu(4, 10)], ['右はしの札をのばす', (S) => S.nobasu(5, 10), 'ol li:nth-child(6)'], ['朝ごはんを15分ちぢめる', (S) => S.nobasu(1, -15), 'ol li:nth-child(2)']],
      uses:[['motion-machines/vehicle', '貨物列車の連結の遊び', 'すき間がつまってから、次が動く順番を使いました。', 'ol li:nth-child(3)'], ['motion-math/spring', '減衰', '札は少し行き過ぎ、すぐ止まります。', 'ol li:nth-child(5)']] },
    { id:'done', now:'ねむりが足りない時の知らせと、目ざましをかけた後を足した。', facts:A6, open:(S) => S.mijikai(),
      ask:'無理な予定のまま、[[目ざまし]]をかけてしまうのを防ぎます。ねむりが7時間より短い時は、すぐにはかけず、何時間になるかと、どこを直せばよいかを、帯のすぐ下に出してください（スマホでは、ボタンのすぐ上）。それでもよい時は、もう1度押せばかかります。かけた後は、かかったことを文で出し、札のボタンは押せなくします。直したい時のボタンも置きます。',
      mine:'7時間＝自分の題材の「これより少ないと困る」境目。',
      changes:[['ねむりが短い', '.err', '理由と直し方を出し、ボタンの言葉も変わる', (S) => S.mijikai()], ['かけた後', '.go', 'かかった知らせと「時刻をなおす」', (S) => S.kakeru()], ['80分まで', '.err', 'これ以上のばせない理由を出す', (S) => S.saidai()], ['押せない「－」', 'ol li:nth-child(3) .minus', '5分の札は、しま模様に']],
      tries:[['6:00に出る日', (S) => S.mijikai(), '.err'], ['目ざましをかける', (S) => S.kakeru(), '.go']],
      uses:[['ux-writing/errors', '責めない言い方', '「だめです」と言わず、何時間になるかと、直せる所を書きました。', '.err']] },
  ],
  fixes:[
    ['時刻が縦に並んだ、予定表の一覧になった。', '一覧の表にしないでください。朝全部を、画面の横いっぱいの1本の帯にします。[[用事]]の札の長さを、1分＝9.6pxで決め、すき間なく並べます。残った左がわは全部[[ふとん]]にし、右のはしの[[玄関]]は動かしません。'],
    ['「＋」を押すと、全部の札がいっぺんに左へずれる。', 'いっぺんに動かさないでください。押した札が先にのび、左どなりの札は0.06秒ずつ遅れて押されます。重なりそうな時は、待たずに押します。ふとんは最後にちぢみ、「起きる」の時刻は、いちばん左の札の位置から読みます。'],
  ],
  recipe:[['1分の長さ', '9.6px。60分の用事で576px。スマホは4px＋札ごとに28px'], ['札の位置', '右のはし（出る時刻）から、足し算で決める。だから、右は動かない'], ['伝わる遅れ', '1枚ごとに0.06秒'], ['札のばね', '1−e^(−9t)×（cos＋0.4sin）。1秒に2回'], ['ふとんの波', '山は5つ。短くなるほど深く、3pxから18px'], ['色', '生成り #f4ecd8、朱 #d63a1c、墨 #1d1a16']],
  reduce:'札とふとんは、のびた後の形にすぐ替わります。起きる時刻・ねむりの長さ・知らせは、同じように出ます。',
  prompt:`${AN}家を出る時刻から逆に数えて、起きる時刻を決めます。HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。
・組み方：帯は画面の横いっぱい。左のはしがふとん、右のはしが玄関、間に用事の札をすき間なく並べる。札の長さが、かかる時間。「出る」は動かず、札は左へだけのびる。「起きる」は帯の上で、最初の札の左はしから線を立てて書き、「出る」は帯の下で、玄関の右はしにそろえる。
・文字：2つの時刻だけを、看板のように大きく。用事の名は縦書き。
・窓の大きさ：低い窓では、起きる・帯・出るが一度に見えるよう、数字と帯を縮める。スマホでは、「起きる」をいつも上に残す。
・動き：のばした札が、左の札を順に押し、最後にふとんがちぢむ。いっぺんに動かさない。右がわは動かさない。
・終わり方：ねむりが短すぎる時は、すぐにはかけず、理由と直し方を出す。もう1度押せばかかる。かけた後は、かかったことを文で出す。
・入れない物：円い時計の絵、時刻の一覧表、角丸のカード、影。
【中身】
${XS.list(A1)}
【文字】
${XS.list(A2)}
【色】
${XS.list(A3)}
【絵】SVG で描く
${XS.list(A4)}
【動き】
${XS.list(A5)}
【状態】
${XS.list(A6)}`,
  code:`<!-- このまま .html として保存すると動く。札をクリックすると5分のび、左の札が順に押される -->
<style>
  body{ margin:0; background:#f4ecd8; color:#1d1a16; font:700 14px sans-serif; }
  #oki{ font-size:72px; font-weight:900; color:#d63a1c; margin:16px; }
  #obi{ position:relative; width:640px; height:160px; background:#e4d7b6; overflow:hidden; }
  #futon{ position:absolute; left:0; top:12px; bottom:12px; background:radial-gradient(circle, #f4ecd8 30%, #0000 32%) 0 0 / 20% 34px #d63a1c; }
  #obi button{ position:absolute; right:0; top:12px; bottom:12px; padding:0; border:0; background:#fffaf0; font:inherit; writing-mode:vertical-rl; }
</style>
<div id="oki"></div>
<div id="obi"><div id="futon"></div></div>
<script>
const PX = 8, HABA = 640, DERU = 460, SUKIMA = 4;      // 1分 = 8px、出る = 7:40
const yoji = [['顔をあらう', 10], ['朝ごはん', 20], ['着がえ', 10], ['荷物を見る', 5]];
const fuda = yoji.map(([n], i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => nobasu(i); obi.append(b); return b; });
// 札の左はしが、右のはし（出る時刻）から何pxか。右から足していく
const atama = () => yoji.map((_, i) => yoji.slice(i).reduce((s, y) => s + y[1], 0) * PX);
function oku(h, m){
  fuda.forEach((b, i) => { b.style.width = m[i] - SUKIMA + 'px'; b.style.transform = 'translateX(' + (m[i] - h[i]) + 'px)'; });
  futon.style.width = HABA - h[0] - 2 + 'px';
  const t = DERU - Math.round(h[0] / PX); oki.textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
}
// 少し行き過ぎて止まる
const bane = (t) => t <= 0 ? 0 : 1 - Math.exp(-9 * t) * (Math.cos(4 * Math.PI * t) + .4 * Math.sin(4 * Math.PI * t));
let ban = 0;
function nobasu(i){
  if (atama()[0] > 480) return;
  const h0 = atama(), m0 = yoji.map((y) => y[1] * PX), d = 5 * PX, t0 = performance.now(), kore = ++ban; yoji[i][1] += 5;
  requestAnimationFrame(function koma(now){
    if (kore !== ban) return; const t = Math.max(0, now - t0) / 1000;
    if (t > 1.2) return oku(atama(), yoji.map((y) => y[1] * PX));
    const h = h0.slice(), m = m0.slice(); h[i] += d * bane(t); m[i] += d * bane(t);
    // 左の札は0.06秒ずつ遅れる。すき間が無くなったら、待たずに押される
    for (let j = i - 1; j >= 0; j--) h[j] = Math.max(h0[j] + d * bane(t - (i - j) * .06), h[j + 1] + m0[j] - SUKIMA);
    oku(h, m); requestAnimationFrame(koma);
  });
}
oku(atama(), yoji.map((y) => y[1] * PX));
</script>`,
});

/*</asa>*/
/*<tori>*/
/* ---------- 鳥の声の標本箱 ---------- 12秒の録音を、横いっぱいの波で見せる。1か所をはさんで切り出すと、その波だけが残って札になり、下の標本箱へ入る */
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
  ['ホオジロ', '3月28日', 1.6, [[.1, .04, .55], [.24, .05, .9], [.4, .035, .65], [.56, .07, 1], [.78, .09, .5]]], ['メジロ', '3月21日', 2.4, Array.from({ length:9 }, (_, i) => [.07 + i * .108, .034, .4 + .55 * abs(cos(i * .9))])],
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
  ids(S); const M = 24, W = w - M * 2, H = nar ? 210 : clamp(innerHeight - 530, 190, 380), X = (t) => M + t / REC * W, st = nar ? 3 : 4, base = H * .62, form = $('form'), r0 = $('.r0'), r1 = $('.r1'), nm = $('.nm input'), er = $('.err'), ok = $('.ok'), ol = $('.hako ol'), tobu = $('.tobu'), kiku = $('.kiku');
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
  /* 切り出す動き：外がわの波が、遠い所から順に沈む → 残った所が札になって、標本箱へ入る */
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
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = ac || new AC(); if (ac.state === 'suspended') ac.resume().catch(() => {});
    const t0 = ac.currentTime + .05, a = D.a, len = D.b - a, g = ac.createGain(), L = []; g.gain.value = .22; g.connect(ac.destination);
    KOE.forEach((P) => { if (P[P.length - 1][0] < a || P[0][0] > D.b) return; const o = ac.createOscillator(), v = ac.createGain(), s = at3(P, a); o.type = 'sine'; v.gain.setValueAtTime(s[1], t0); o.frequency.setValueAtTime(s[0] || P[0][1], t0); P.forEach(([t, f, z]) => { if (t > a && t < D.b){ o.frequency.linearRampToValueAtTime(f, t0 + t - a); v.gain.linearRampToValueAtTime(z, t0 + t - a); } }); o.connect(v).connect(g); o.start(t0); o.stop(t0 + len); L.push(o); });
    { const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), c = b.getChannelData(0), r = rng(3); let y = 0; for (let i = 0; i < n; i++){ y += (r() * 2 - 1 - y) * .06; c[i] = y * kaze(a + i / ac.sampleRate) * 5; } const o = ac.createBufferSource(); o.buffer = b; o.connect(g); o.start(t0); L.push(o); }
    snd = { t0, len, L, g }; kiku.querySelector('output').textContent = '止める';
    if (!clock){ clock = true; S.loop(() => { if (!snd) return; const t = ac.currentTime - snd.t0; if (t >= snd.len) return tomeru(); hari.setAttribute('d', `M${P1(X(D.a + max(0, t)))} 0V${H}`); }); }
    const me = snd; setTimeout(() => { if (snd === me) tomeru(); }, len * 1000 + 200);   // 動きを減らす設定でも、終わったらボタンを戻す
  }
  S.offs.push(() => { tomeru(); const a = ac; ac = null; if (a) a.close().catch(() => {}); });
  const move = (r) => { tomeru(); quiet(); if (r === r0) D.a = max(0, min(+r0.value, +(D.b - HANE).toFixed(1))); else D.b = min(REC, max(+r1.value, +(D.a + HANE).toFixed(1))); waku(); if (!S.root.classList.contains('tobi')) draw(); };
  S.on('.nami input', 'input', (ev) => move(ev.target)); S.on(kiku, 'click', () => { if (snd) tomeru(); else narasu(); });
  S.on(nm, 'input', () => { D.nm = nm.value; if (nm.value.trim()) quiet(); });
  const aru = (zen) => { let n = 0; for (let t = D.a; t < D.b; t += .01) if (koe(t) > .2 && (zen || !kitta(t))) n++; return n >= 15; };   // 声が0.15秒より長く入っているか
  const check = () => { if (HAKO.length + D.add.length >= 8){ bad('標本箱は、いっぱいです。', null); return kiku; } if (kitta((D.a + D.b) / 2) || !aru() && aru(true)){ bad('そこは、もう切り取りました。ほかの波を、はさんでください。', r0); return r0; } if (!aru()){ bad('ここには、声が入っていません。波の高い所を、はさんでください。', r0); return r0; } if (!nm.value.trim()){ bad('だれの声かが、まだです。聞こえたままの言葉でも、かまいません。', nm); return nm; } return null; };
  S.on(form, 'submit', (ev) => { ev.preventDefault(); if (S.root.classList.contains('tobi')) return; if (S.has('done')){ const n = check(); if (n){ n.focus({ preventScroll:n === r0 }); S.say(er.textContent); return; } } if (kitta((D.a + D.b) / 2) || HAKO.length + D.add.length >= 8) return; kiru(nm.value.trim() || '名前なし'); });
  const zero = () => { stop(); tomeru(); D.add = []; D.cut = []; D.a = 4; D.b = 8; D.nm = nm.value = ''; S.root.classList.remove('tobi'); quiet(); paint(); draw(); };
  S.shimau = (a = 4.9, b = 7.1, n = 'シジュウカラ') => { zero(); D.a = a; D.b = b; nm.value = D.nm = n; paint(); draw(); kiru(n); };
  S.nashi = () => { zero(); nm.value = D.nm = ''; check(); };
  S.kaze = () => { zero(); D.a = 6.9; D.b = 8.7; paint(); draw(); check(); };
  S.mata = () => { S.shimau(); stop(); check(); };
  S.futatsu = () => { S.shimau(); stop(); D.a = 8.7; D.b = 10.5; nm.value = D.nm = 'ツバメ'; paint(); draw(); kiru('ツバメ'); };
  S.onStep(() => { quiet(); });
  nm.value = D.nm; paint(); draw();
}

/* 頼み方の文：tori */
const T1 = [
  ['画面の文字', '「鳥の声の標本箱」、[[2027年4月11日（日）　5時42分]]、[[沢の橋で、12秒]]、「録音も記録も、架空です。音は、ボタンを押した時だけ出ます。」'],
  ['はさむ', 'つまみは小さな四角が2つ。そこから縦の線を1本ずつ、波の上下いっぱいに引く。最初は4秒と8秒。0.1秒ずつ動き、いちばん短くて0.4秒。右に、はさんだ長さ「4.0秒」。下に、2秒ごとの目盛り'],
  ['入れる所', 'ボタン「はさんだ所を聞く」、「だれの声」（8字まで。「分からない時は「ツピツピ」のように、聞こえたまま」）、ボタン「札にして、しまう」'],
  ['標本箱', '横4つ・縦2つの仕切り。最初の1つは空で「つぎは、ここ」。箱の前に「[[2027年　春の声]]」'],
  ['前からある札（新しい順）', ['[[キジ　4月10日　1.1秒]]', '[[ヒバリ　4月4日　3.6秒]]', '[[ホオジロ　3月28日　1.6秒]]', '[[メジロ　3月21日　2.4秒]]']],
  ['大きさ', '波の高さ380px、仕切り150px。窓が低い時は波を190pxまで、仕切りを122pxに詰め、つまみから札の名前までが一度に見えるようにする'],
  ['スマホ', '波・入れる所・箱の順に、縦1列。箱は横2つ'],
];
const T2 = [['明朝', 'ヒラギノ明朝・游明朝・Noto Serif JP の順。太さ600'], ['明朝の所', '題24px、鳥の名18px、名前の欄20px、長さ20px、箱の前の字14px'], ['ゴシックの所', 'ボタン15px、日にち・秒・説明12px'], ['スマホ', '題21px、鳥の名15px、長さ17px']];
const T3 = [['地', '灰緑 #d5dbce'], ['文字・つまみ・ボタン', '墨 #20251f'], ['はさんだ所', '黄緑 #c6dc35'], ['標本箱', '#8d9983、仕切りの中 #7b8771、箱の前 #5f6b57'], ['札と名前の欄', '#f4f6ef']];
const T4 = [
  ['波', '太さ2pxの縦の線を4pxごとに（スマホは3px）。高さが声の大きさ。はさんだ所は墨、外は #76826e'],
  ['水にうつる影', '横線の下に、半分の高さで、同じ波をうすく（0.42）'],
  ['12秒の中の声', ['[[1.2〜3秒　ウグイス。長くのばして、急に高く]]', '[[5〜7秒　シジュウカラ。短い声を5回]]', '[[8.9〜10.4秒　ツバメ。にごった声]]']],
  ['札', '上に虫ピン、まん中に小さな波、下に名前・番号・日にち・秒'],
];
const T5 = [['外の波', '0.55秒で、両はしから順に、つまみのほうへ平らになる'], ['札', '0.6秒後から0.75秒で、箱の空いた仕切りへ。はばと高さも、仕切りに合わせて変わる'], ['前の札', '2つめからは、0.45秒で1つずつとなりへずれる'], ['波がもどる', '札が入ってから0.4秒。切り取った所は、点線のまま']];
const T6 = [
  ['声が入っていない', '「ここには、声が入っていません。波の高い所を、はさんでください。」左のつまみへ移す'], ['切り取った所を、またはさんだ', '「そこは、もう切り取りました。ほかの波を、はさんでください。」'], ['名前が空', '「だれの声かが、まだです。聞こえたままの言葉でも、かまいません。」名前の欄へ移す'],
  ['知らせの形', '太さ2pxの枠 #8c2a12 と「！」の丸、文字 #7d230d'], ['しまった後', '「5番に「シジュウカラ」を、しまいました。」。名前の欄を空にして、すぐ次をはさめる'], ['次に入る仕切り', '白い点線のわく'],
];
const TN = '[[12秒の録音]]を横いっぱいの波で見せ、[[はさんだ声]]だけを切り取って、[[標本箱の札]]にする画面にします。';

IT.tori = XS.item({
  cls:'mx-x-app-tori', name:'鳥の声の標本箱：はさんだ波だけが残り、札になって標本箱へ入る', en:'Birdsong Specimen Box',
  head:['鳥の声の標本箱', '録音から1つの声を切り出して、名前を付けてしまう'],
  kata:['[[長い元の物]]を、横いっぱいに見せる。使う所を、2つのつまみではさむ。', 'その下に、[[しまう所]]を、決まった数の仕切りで見せる。次に入る所を、空けておく。', 'しまうと、はさんだ所だけが残り、そのままの形ではがれて、仕切りの[[札]]になる。', '強い色は1つだけ。[[いま選んでいる所]]と、そこから生まれた[[札]]に使う。'],
  tags:['録音', '記録', '波形', '明朝'],
  desc:'朝の録音から、鳥の声を1つずつ切り出して集める画面です。2つのつまみで声をはさみ、「聞く」で確かめて、名前を書きます。「しまう」を押すと、外側の波が静かに平らになり、はさんだ所だけが残って、下の標本箱の札になります。音は、ボタンを押した時だけ鳴ります。',
  html:toriHTML, build:tori,
  steps:[
    { id:'frame', now:'上に録音ぜんぶ、下に標本箱。間に、名前を書く欄。', facts:T1,
      ask:TN + '上半分は、画面のはしからはしまでの[[波]]だけにします。下半分は、仕切りが8つある[[標本箱]]です。間に、聞く・名前・しまう、を横1列に置きます。はさむつまみは、左を波の上のはしに、右を下のはしに付け、近づけても重ならないようにします。つまみは本物のスライダー2つで、矢印キーでも動かします。音は、ボタンを押した時だけ、はさんだ所だけを鳴らします。波は名前を書いた四角、ほかは灰色の線だけです。',
      mine:'波＝長い元の物。札＝切り取って残す物。表の「前からある札」は、名前・日にち・長さに書きかえる（「シュートの場面　4月3日　2.5秒」）。',
      uses:[['ui-components/input', 'スライダー', '横に長い、本物のスライダーを2本重ねて、はじめとおわりにしました。', '.nami'], ['accessibility/keyboard', 'ドラッグの代わり', '矢印キーで、0.1秒ずつ動かせます。', '.nami'], ['accessibility/media', '勝手に音を出さない', '開いただけでは鳴りません。押すと鳴り、もう1度押すと止まります。', '.kiku']] },
    { id:'type', now:'小さな明朝と、広い空き。大きな字は使わない。', facts:T2,
      ask:'博物館の[[標本の札]]のような、小さくて静かな字にします。人が付けた名前は、全部、明朝体にしてください。題、鳥の名、箱の前の字です。機械が数えた物（日にち・秒・番号）と、押すボタンは、ゴシック体です。いちばん大きい題でも24pxにとどめ、大きさの代わりに、まわりの空きで目立たせます。題と鳥の名は、字の間を少しあけます。',
      mine:'明朝＝人が付けた名前。ゴシック＝機械が数えた物。',
      uses:[['color-typography/typo', 'セリフ／サンセリフ', '名前は明朝、数とボタンはゴシックに分けました。', '.hako']] },
    { id:'color', now:'朝の灰緑に、黄緑を1つ。はさんだ所と、新しい札だけ。', facts:T3,
      ask:'朝もやの沢の、しずかな灰緑の中で、[[いま選んでいる所]]だけが、若葉のように明るい画面にします。地も箱も、にぶい灰緑の、こさのちがいだけで作ります。文字とつまみは墨色です。あざやかな[[黄緑]]は、はさんだ所と、そこから生まれた新しい札の、2か所だけに使ってください。前からある札は白です。',
      mine:'黄緑＝いま手にしている物の色。しまった後も、今日の分だけ残す。',
      uses:[['glossary/design', 'メインカラー・アクセントカラー', '黄緑を、はさんだ所と、今日の札だけに使いました。', '.nami']] },
    { id:'art', now:'四角が、水にうつる木立のような声の波に。', facts:T4,
      ask:'[[声]]の波を、沢の岸に立つ木立と、水にうつる影に見せます。箱を、細い縦の線を何百本も並べた波に替えてください。上は声の大きさ、下は同じ形を半分の高さで、うすく。まん中の横線は水面で、画面のはしまで続きます。[[3種類の声]]は、形で見分けられるように、のばす・刻む・にごる、を描き分けます。標本箱には仕切りの影、札には虫ピンを付けてください。',
      mine:'波の形＝中身のちがい。表の「12秒の中の声」は、いつ・何が・どんな形かに書きかえる（「2〜3秒　笑い声。細かい山が続く」）。',
      uses:[['motion-signals/sound', 'うぐいすの声を、筆が書く', '声を「秒・高さ・強さ」の表にして、その表から形を描くやり方を借りました。筆の代わりに、縦の線で描いています。', '.nami']] },
    { id:'move', now:'まわりの音が引いて、はさんだ声だけが札になる。', facts:T5, at:'.nami, .hako li:first-child', show:(S) => S.shimau(),
      ask:'まわりの音がしずまって、[[1つの声]]だけが手に残る動きにします。「しまう」を押すと、まず外側の波が、遠いはしから順に平らになります。次に、残った黄緑の所が、その形のままはがれ、[[仕切り]]の大きさに変わりながら、箱へ入って札になります。別の札を、ぱっと出さないでください。入ったら外の波がもどり、切り取った所だけ、点線のあとが残ります。',
      mine:'はがれて動く物＝選んだ物そのもの。写しを出さず、同じ物を最後まで見せる。',
      tries:[['もう一度動かす', (S) => S.shimau()], ['続けて2つめ', (S) => S.futatsu(), '.nami, .hako li:first-child'], ['ウグイスを切り出す', (S) => S.shimau(1.1, 3.1, 'ウグイス'), '.nami, .hako li:first-child']],
      uses:[['motion-math/ui', '並べ替えをなめらかにする（FLIP）', '波の所と仕切りの、場所と大きさの差を先に測って、間をつなぎました。', '.hako li:first-child'], ['motion-signals/ui', '話していない間を折りたたむ録音', 'いらない所を消さずに、少しの間だけ平らにして、後で元にもどすやり方を借りました。折る代わりに、線の高さを0にします。', '.nami']] },
    { id:'done', now:'声の無い所・名前なしの知らせと、続けて次を切り出す流れを足した。', facts:T6, open:(S) => S.nashi(),
      ask:'続けていくつも切り出せて、まちがえても迷わない画面にします。[[声]]が入っていない所をはさんだ時と、名前が空の時は、しまいません。入れる所のすぐ下に、理由と、どうすればよいかを出し、直す所へ移します。しまったら、同じ場所に、何番に何をしまったかを出し、名前の欄を空にして、そのまま次をはさめるようにします。次に入る[[仕切り]]も、わくで示してください。',
      mine:'声が入っていない＝選んだけれど、中身が無い時。',
      changes:[['名前の知らせ', 'form', '欄のすぐ下に、文と印', (S) => S.nashi()], ['声の無い所', 'form', 'どこをはさめばよいかを書く', (S) => S.kaze()], ['切り取った所', 'form', 'もう1度はさむと、切り取り済みだと書く', (S) => S.mata()], ['続けて切り出す', '.nami', '切り取ったあとが点線で残り、次をはさめる', (S) => S.futatsu()]],
      tries:[['名前を書かずに、しまう', (S) => S.nashi(), 'form'], ['声の無い所をはさむ', (S) => S.kaze(), '.nami']],
      uses:[['ux-writing/buttons', '補足テキスト', '名前が分からない時に、何と書けばよいかを、欄の下に先に書きました。', '.nm']] },
  ],
  fixes:[
    ['黒い画面に、光る波と丸い再生ボタン、という音楽アプリになった。', '再生の画面ではなく、[[標本]]を集める画面です。地は明るい灰緑にし、光や丸いボタンは使わないでください。上半分は横いっぱいの[[波]]、下半分は仕切りのある[[標本箱]]にして、はさんだ所だけを黄緑でぬります。'],
    ['しまうと、波はそのままで、下に新しい札がふわっと出る。', '新しい札を、別に出さないでください。はさんだ所の波を、そのままはがして動かします。はさんだ所と仕切りの、場所と大きさを先に測り、その間を0.75秒でつなぎます。その前に、外側の波を、遠いはしから順に平らにしてください。'],
  ],
  recipe:[['波の線', '4pxごとに1本。太さ2px。うつる影は半分の高さ'], ['しずまる順', '遠いはしは0秒、つまみのそばは0.3秒から。1本0.25秒'], ['札が飛ぶ', '0.75秒。ゆっくり始まり、ゆっくり着く'], ['音', '絵の波と同じ表（秒・高さ・大きさ）から作る。だから、見た形と聞こえる声が合う'], ['つまみ', '押せる所は44px角。左は上のはし、右は下のはし'], ['色', '灰緑 #d5dbce、墨 #20251f、黄緑 #c6dc35']],
  reduce:'波は平らにならず、札も飛ばずに、しまい終わった形にすぐ替わります。音・知らせ・切り取ったあとは、同じように出ます。',
  prompt:`${TN}朝の録音から、鳥の声を1つずつ切り出して集めます。HTML・CSS・JavaScript だけの1ページで、外部の画像や音のファイルは使いません。
・組み方：上半分は、横いっぱいの波。下半分は、仕切りが8つある標本箱。間に、聞く・名前・しまう、を横1列。はさむつまみは本物のスライダー2つで、左は波の上のはし、右は下のはしに付ける。
・音：Web Audio で、絵の波と同じ表から作る。ボタンを押した時だけ、はさんだ所だけを鳴らす。鳴っている間、細い線が進む。
・色：灰緑のこさのちがいだけで作り、黄緑は、はさんだ所と、新しい札だけ。
・動き：外の波が遠いはしから平らになり、はさんだ所がそのままはがれて、仕切りの札になる。入ったら、外の波がもどる。
・終わり方：声の無い所と、名前が空の時は、しまわずに理由を出す。しまったら、すぐ次をはさめる。
・入れない物：黒い地に光る波、丸い再生ボタン、角丸のカード。
【中身】
${XS.list(T1)}
【文字】
${XS.list(T2)}
【色】
${XS.list(T3)}
【絵】SVG で描く
${XS.list(T4)}
【動き】
${XS.list(T5)}
【状態】
${XS.list(T6)}`,
  code:`<!-- このまま .html として保存すると動く。はさんだ波が、そのまま下の仕切りへ入る -->
<style>
  body{ margin:20px; width:600px; position:relative; background:#d5dbce; font:14px sans-serif; }
  #nami{ position:relative; height:160px; display:flex; align-items:end; border-bottom:1px solid #20251f; }
  #nami i{ flex:1; margin-right:2px; background:#76826e; transform-origin:0 100%; }
  #fuda{ position:absolute; left:0; top:0; box-sizing:border-box; transform-origin:0 0; display:flex; align-items:end; background:#c6dc35; }
  #fuda i{ flex:1; margin-right:2px; background:#20251f; }
  #shikiri{ width:140px; height:100px; margin:16px 0; background:#7b8771; }
  input{ width:290px; }
</style>
<div id="nami"></div>
<input type="range" id="hajime" max="149" value="62" aria-label="はじめ"><input type="range" id="owari" max="149" value="88" aria-label="おわり">
<div id="shikiri"></div><button id="shimau">札にして、しまう</button><div id="fuda"></div>
<script>
// 波：150本。まん中あたりに、短い声が5つ
const takasa = Array.from({ length:150 }, (_, i) => i > 63 && i < 87 && i % 5 < 3 ? 60 + i * 37 % 40 : i > 14 && i < 40 ? 20 + (i - 14) * 2.4 : 4 + i * 7 % 6);
nami.innerHTML = takasa.map((h) => '<i style="height:' + h + '%"></i>').join('');
const hon = [...nami.children], basho = (n) => { const a = n.getBoundingClientRect(), b = document.body.getBoundingClientRect(); return [a.left - b.left, a.top - b.top, a.width, a.height]; };
let ugoki = false;
function hasamu(){   // はさんだ所の札を、波の上に重ねる
  if (ugoki) return; const a = Math.min(+hajime.value, +owari.value - 5), b = Math.max(+owari.value, a + 5), W = 600 / 150;
  fuda.innerHTML = takasa.slice(a, b).map((h) => '<i style="height:' + h + '%"></i>').join('');
  Object.assign(fuda.style, { width:(b - a) * W + 'px', height:'160px', transform:'translate(' + a * W + 'px,' + basho(nami)[1] + 'px)' }); return [a, b];
}
hajime.oninput = owari.oninput = hasamu; hasamu();
shimau.onclick = () => {
  const r = hasamu(); if (!r) return; ugoki = true;
  const [a, b] = r, p = basho(fuda), z = basho(shikiri), tooi = Math.max(a, 150 - b), t0 = performance.now();
  requestAnimationFrame(function koma(now){
    const t = Math.max(0, now - t0) / 1000, f = Math.min(1, Math.max(0, (t - .6) / .75)), e = f < .5 ? 4 * f ** 3 : 1 - (2 - 2 * f) ** 3 / 2;
    // 外の波は、遠いはしから順に平らになる
    hon.forEach((n, i) => { const d = i < a ? a - i : i >= b ? i - b : -1, k = Math.min(1, Math.max(0, (t - .3 * (1 - d / tooi)) / .25)); n.style.transform = d < 0 ? 'scaleY(0)' : 'scaleY(' + (1 - k) + ')'; });
    // 場所と大きさの差を、少しずつうめる
    const m = p.map((v, i) => v + (z[i] - v) * e);
    fuda.style.transform = 'translate(' + m[0] + 'px,' + m[1] + 'px)'; fuda.style.width = m[2] + 'px'; fuda.style.height = m[3] + 'px';
    if (f < 1) return requestAnimationFrame(koma);
    setTimeout(() => { ugoki = false; hon.forEach((n) => { n.style.transform = ''; }); hasamu(); }, 1200);   // もう一度ためせるように、もどす
  });
};
</script>`,
});

/*</tori>*/
const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'app', label:'道具とアプリ', icon:'▢',
  intro:'毎日くり返し使う<b>道具の画面</b>です（中身はすべて架空）。',
  sections:[{ title:'書きとめて、決める道具', items:pick('kaimono', 'mizu', 'asa', 'tori') }] }));
const mita = '計算と操作は、画面の幅1000・320・271pxで確かめました。';
VD.annotate(TABS, {
  [IT.kaimono.name]:{ verify:'品物・金額は架空です。' + mita },
  [IT.mizu.name]:{ verify:'水やりの日数は、画面のための架空の値です。育て方の目安ではありません。' + mita },
  [IT.asa.name]:{ verify:'用事と時間は架空です。7時間の境目は、画面のために決めた値で、健康の目安ではありません。' + mita },
  [IT.tori.name]:{ verify:'録音・場所・日にちは架空です。声は、鳥の歌の形をまねて計算で作った音で、本物の録音ではありません。' + mita },
});
})();
