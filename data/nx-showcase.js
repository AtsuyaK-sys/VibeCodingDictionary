/* showcase — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭
   型は data/mx-x-core.js（XS.item）。前からある24件より小さい画面で、1件に「組み方の考え」を1つだけ入れる。CSS はこのファイルの中で1回だけ足す（& は、その画面のクラス名） */
(function(){
const { clamp, lerp } = MX, CSS = [], css = (name, s) => CSS.push(s.replace(/&/g, '.mx-x-nx-' + name));
let styled = false; const style = () => { if (styled || typeof document === 'undefined') return; styled = true; const e = document.createElement('style'); e.textContent = CSS.join('\n'); document.head.append(e); };
const fonts = new Set(), font = (q) => { style(); if (fonts.has(q)) return; fonts.add(q); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + q + '&display=swap'; document.head.append(l); };
const yen = (n) => n.toLocaleString('ja-JP'), hm = (m) => Math.floor(m / 60) + ':' + String(Math.round(m) % 60).padStart(2, '0');
// 1回でまとめて頼む文：1文目、決まりの箇条書き、段階の表の順
const P = (head, rules, facts) => head + '\n' + rules.map((r) => '・' + r).join('\n') + '\n' + facts.map(([t, f]) => '【' + t + '】\n' + XS.list(f)).join('\n');
const SMALL = 'HTML・CSS・JavaScript だけの1ページで、外部の画像は使いません。';

/* ---------- 請求書の確認 ---------- 先月と同じ行は細い線にたたみ、増えた行だけを大きく残す */
css('bill', `
& .w{ display:grid; grid-template-columns:minmax(0,1fr) 270px; gap:0 56px; padding:34px 44px 40px; }
& .hd{ grid-column:1/-1; display:flex; justify-content:space-between; gap:6px 24px; flex-wrap:wrap; padding-bottom:12px; border-bottom:1px solid #16181a; }
& .big{ grid-column:1/-1; padding:26px 0 22px; }
& .big h3{ display:flex; align-items:baseline; gap:.08em; }
& .row{ display:grid; grid-template-columns:minmax(0,1fr) auto; gap:2px 18px; padding:14px 0; border-top:1px solid #c9cbc8; }
& .row .am{ text-align:right; font-variant-numeric:tabular-nums; }
& .row .how{ grid-column:1; } & .row .ok{ grid-column:2; grid-row:2; }
& .fold .row.same{ padding:0; height:9px; overflow:hidden; } & .fold .row.same > *{ visibility:hidden; }
& button{ min-height:44px; padding:0 16px; background:none; color:inherit; border:1px solid currentColor; border-radius:0; cursor:pointer; }
& .side{ align-self:end; } & .side dl > div{ display:flex; justify-content:space-between; gap:12px; padding:6px 0; } & .side dd{ font-variant-numeric:tabular-nums; }
& .go{ width:100%; min-height:56px; margin-top:14px; } & .msg{ min-height:3.4em; padding-top:10px; }
& :focus-visible{ outline:3px solid #d2391b; outline-offset:2px; }
&.has-type{ font-family:"IBM Plex Sans JP",sans-serif; font-size:15px; } &.has-type .hd{ font-size:13px; }
&.has-type .big .lbl{ font-size:15px; font-weight:600; } &.has-type .big h3{ font-size:clamp(58px,15cqw,148px); line-height:1; font-weight:600; letter-spacing:-.055em; } &.has-type .big small{ font-size:.2em; letter-spacing:0; font-weight:500; margin-left:.3em; }
&.has-type .row.up .nm{ font-size:22px; font-weight:600; line-height:1.4; } &.has-type .row.up .am{ font-size:26px; font-weight:600; line-height:1.3; letter-spacing:-.02em; } &.has-type .row .how{ font-size:13px; } &.has-type .side dl{ font-size:14px; } &.has-type .go{ font-size:17px; font-weight:600; }
&.has-color{ background:#fbfbf9; color:#16181a; } &.has-color .big h3, &.has-color .row.up .am{ color:#c93417; } &.has-color .how, &.has-color .hd p + p{ color:#5a5f61; }
&.has-color .go{ background:#16181a; color:#fbfbf9; border-color:#16181a; } &.has-color .go.wait{ background:none; color:#16181a; border-style:dashed; } &.has-color .ok[aria-pressed=true]{ background:#16181a; color:#fbfbf9; } &.has-color .done .big h3{ color:#16181a; }
&.has-move .row{ transition:padding .4s cubic-bezier(.2,.7,.1,1); interpolate-size:allow-keywords; }
@container (max-width:599px){ & .w{ grid-template-columns:minmax(0,1fr); padding:22px 18px 28px; } & .big{ padding:20px 0 14px; } & .side{ padding-top:18px; } &.has-type .row.up .nm{ font-size:18px; } &.has-type .row.up .am{ font-size:21px; } }`);
const BILL = [['月の保守', '毎月の決まった作業', 48000, 48000], ['サーバーの利用', '1か月分', 12400, 12400], ['画面のデザインの追加', '3画面 × 15,000円。先月は無し', 45000, 0], ['電話の対応', '14時間 × 4,000円。先月は6時間', 56000, 24000], ['交通費', '打ち合わせ2回', 3260, 3260]];
const BF = [['見出し', '先月より ＋84,700円（いちばん大きく）。その下に「増えた理由は、2つです。」'], ['明細', BILL.map(([n, h, a, b]) => `${n}：${yen(a)}円（先月 ${yen(b)}円）。${h}`)], ['合計', '小計 164,660円、税 16,466円（10%の例）、合計 181,126円'], ['ボタン', '先月と同じ3行を見る／確かめた（増えた行ごと）／この請求を承認する']];
const bill = XS.item({ cls:'mx-x-nx-bill', name:'請求書の確認：先月と同じ行はたたみ、増えた2行だけを大きく残す', en:'Invoice Review by Difference', head:['請求書の確認', '増えた所を確かめて、承認する'], tags:['請求書', '差だけ見せる', '白', '数字'],
  kata:['いちばん大きく見せるのは合計でなく、[[前の月との差]]にする。', '[[前と同じ物]]は細い線にたたみ、変わった物だけを文字の大きさで残す。', '[[変わった所]]を1つずつ確かめると、最後のボタンが押せるようになる。'],
  desc:'経理の人が、届いた請求書を1分で確かめる画面です。合計の大きさより「なぜ増えたか」が大事なので、主役は先月との差84,700円です。先月と同じ3行は細い線にたたみ、増えた2行だけを大きく残しました。2行とも確かめると、承認できます。途中で押すと、残っている行の名前を教えます。',
  html:`<div class="w fold"><div class="hd" data-box><p>請求書 No. 0412　みなとや制作所</p><p>支払いの期限　1月30日（土）</p></div><div class="big" data-box><p class="lbl">先月より</p><h3>＋<span class="df">84,700</span><small>円</small></h3><p class="why">増えた理由は、2つです。</p></div><div class="main" data-box><div class="rows"></div><p style="padding-top:12px"><button type="button" class="same-b" aria-expanded="false">先月と同じ3行を見る</button></p></div><div class="side" data-box><dl><div><dt>小計</dt><dd>164,660円</dd></div><div><dt>税（10%の例）</dt><dd>16,466円</dd></div><div><dt><b>合計</b></dt><dd><b>181,126円</b></dd></div></dl><button type="button" class="go wait">この請求を承認する</button><p class="msg" role="status">増えた2行を確かめると、承認できます。</p></div></div>`,
  build(S){ font('IBM+Plex+Sans+JP:wght@400;500;600'); const w = S.$('.w'), rows = S.$('.rows'), D = S.data; D.ok = D.ok || {};
    rows.innerHTML = BILL.map(([n, h, a, b], i) => `<div class="row ${a === b ? 'same' : 'up'}"><p class="nm">${n}</p><p class="am">${a === b ? '' : '＋'}${yen(a === b ? a : a - b)}円</p><p class="how">${h}</p>${a === b ? '' : `<button type="button" class="ok" data-i="${i}" aria-pressed="false" aria-label="${n}を確かめた">確かめた</button>`}</div>`).join('');
    const left = () => BILL.filter(([, , a, b], i) => a !== b && !D.ok[i]).map((x) => x[0]), msg = S.$('.msg'), go = S.$('.go');
    const paint = () => { S.$$('.ok').forEach((b) => b.setAttribute('aria-pressed', String(!!D.ok[b.dataset.i]))); const L = left(); go.classList.toggle('wait', !!L.length); w.classList.toggle('done', !!D.done); go.textContent = D.done ? '承認を取り消す' : 'この請求を承認する'; msg.textContent = D.done ? '承認しました。1月30日に、181,126円を支払う予定に入れました。' : L.length ? `あと${L.length}行を確かめると、承認できます。` : '2行とも確かめました。'; };
    S.on(rows, 'click', (e) => { const b = e.target.closest('.ok'); if (!b) return; D.ok[b.dataset.i] = !D.ok[b.dataset.i]; D.done = false; paint(); });
    S.on('.same-b', 'click', (e) => { const f = w.classList.toggle('fold'); e.currentTarget.setAttribute('aria-expanded', String(!f)); e.currentTarget.textContent = f ? '先月と同じ3行を見る' : '同じ3行をたたむ'; });
    S.on(go, 'click', () => { const L = left(); if (L.length){ msg.textContent = `「${L[0]}」が、まだです。内わけを読んで「確かめた」を押してください。`; S.$$('.ok').find((b) => !D.ok[b.dataset.i]).focus({ preventScroll:true }); return; } D.done = !D.done; paint(); });
    const count = S.$('.df'); S.play = () => S.tween(.9, (k) => { count.textContent = yen(Math.round(84700 * k / 100) * 100); }); S.early = () => { D.ok = {}; D.done = false; paint(); go.click(); }; paint(); },
  steps:[{ id:'frame', now:'主役は合計でなく、先月との差。明細は、増えた行だけ高くする。', facts:BF, ask:'[[請求書]]を1分で確かめる画面を作ります。いちばん上に[[先月との差]]、左に明細、右に合計と承認のボタンを置いてください。[[先月と同じ行]]は高さ9pxの線にたたみ、増えた行だけを残します。まず、線と14pxの文字だけの骨組みで作ってください。', mine:'先月との差＝前と変わった量（在庫、点数、参加者の数）。', uses:[['ux-writing/basics', '大事なことを先に書く', '合計より先に、差と理由の数を出しました。', '.big'], ['ui-components/display', 'アコーディオン', '同じ行はたたみ、見たい時だけ開きます。', '.rows']] },
    { id:'type', now:'差を画面いっぱいの数字に。ほかは13〜26px。', ask:'[[差の数字]]だけを、画面の幅の15%の大きさ（58〜148px）にし、字間を−0.055emまで詰めてください。書体は IBM Plex Sans JP だけです。増えた行は22pxと26px、説明は13px。数字は、けたのそろう字にします。', mine:'大きい数字は、1画面に1つだけ。', uses:[['color-typography/typo', 'ジャンプ率', '148pxと13pxの差で、読む順番を決めました。', '.big'], ['color-typography/typo', '数字の形をそろえる（font-variant-numeric）', '金額のけたが、たてにそろいます。', '.am']] },
    { id:'color', now:'白い紙と墨。赤は、増えた数字だけ。', ask:'地は[[青みの無い白 #fbfbf9]]、文字は墨 #16181a。赤 #c93417 は、増えた金額だけに使い、ボタンには使わないでください。まだ押せない承認ボタンは、塗らずに点線の枠にします。', mine:'赤を付けてよいのは「変わった所」だけ、と決める。', uses:[['dataviz/rules', '1つだけ強調する', '赤は、増えた数字だけの色です。', '.big h3'], ['ui-components/input', 'ボタンの状態', '点線の枠で、まだ早いことを見せます。', '.go']] },
    { id:'move', now:'差の数字が、0から0.9秒で数え上がる。', at:'.big', show:(S) => S.play(), ask:'開いた時に、差の数字を0から[[84,700]]まで0.9秒で数え上げてください。初めは速く、終わりはゆっくり。ほかの所は動かしません。', mine:'動かすのは、いちばん大きい数字だけ。', tries:[['もう一度数える', (S) => S.play()]], uses:[['web-design/scroll', 'カウントアップ', '百円きざみで数え、読める速さにしました。', '.df']] },
    { id:'done', now:'早く押したら、残っている行の名前を教える。', open:(S) => S.early(), ask:'承認を早く押した時は、押せないボタンにせず、[[残っている行の名前]]と、次にすることを文で出し、その行のボタンへ焦点を移してください。承認した後は、同じ場所のボタンで取り消せるようにします。', mine:'押せない理由は、いつも文で返す。', changes:[['残りの知らせ', '.msg', '行の名前', (S) => S.early()]], tries:[['早く承認する', (S) => S.early(), '.side']], uses:[['ux-writing/errors', '責めない言い方', '「まだです」と、次にすることを書きました。', '.msg'], ['ux-writing/buttons', '取り消し（元に戻す）', '承認の直後に、同じ場所で取り消せます。', '.go']] }],
  fixes:[['明細が全部同じ大きさの表になり、合計だけが太い。', '合計でなく、[[先月との差]]を主役にしてください。先月と同じ行は高さ9pxの線にたたみ、増えた行の金額だけを26pxにします。'], ['赤い警告の帯と、注意のアイコンが付いた。', '帯もアイコンも消してください。赤は、増えた金額の文字だけに使います。']],
  recipe:[['大きい数字', '幅の15%（58〜148px）、字間 −0.055em'], ['たたんだ行', '高さ9px、上に1pxの線'], ['色', '#fbfbf9・#16181a・#c93417'], ['数え上げ', '0.9秒、終わりをゆっくり']], reduce:'数え上げずに、終わりの数字を出します。',
  prompt:P('[[届いた請求書]]を1分で確かめて承認する画面を作ってください。' + SMALL, ['組み方：いちばん上に先月との差を幅の15%の大きさで置き、その下の左に明細、右に合計と承認ボタン', 'たたみ方：先月と同じ行は高さ9pxの線にし、ボタンで開ける。増えた行だけを22〜26pxで残す', 'つながり：増えた行の「確かめた」を全部押すと、承認できる。早く押したら、残りの行の名前を出す', '色：#fbfbf9 と #16181a。#c93417 は増えた金額だけ。書体は IBM Plex Sans JP', '動き：差の数字を0.9秒で数え上げる。ほかは動かさない'], [['中身', BF]]),
  code:`<style>
.row{ display:flex; justify-content:space-between; padding:14px 0; border-top:1px solid #c9cbc8; font:600 22px sans-serif; }
.fold .same{ height:9px; padding:0; overflow:hidden; color:transparent; }   /* 先月と同じ行は、線だけにする */
</style>
<div id="list" class="fold"></div><button onclick="list.classList.toggle('fold')">先月と同じ行を見る</button>
<script>
const items = [['月の保守', 48000, 48000], ['デザインの追加', 45000, 0], ['電話の対応', 56000, 24000]];   // 名前・今月・先月
list.innerHTML = items.map(([n, now, was]) =>
  '<div class="row ' + (now === was ? 'same' : 'up') + '"><span>' + n + '</span><span>' + (now === was ? now : '＋' + (now - was)).toLocaleString() + '円</span></div>').join('');
</script>` });

/* ---------- 深夜ラジオの番組表 ---------- 24時間が1枚に入り、選んだ時刻のまわりだけ字が大きい */
const BAN = [[300, '朝の市場から', '魚の値段と、今日の波'], [360, '目ざましピアノ', '1曲だけ、生で弾く'], [420, '通勤の15分', '線路のそばの音'], [540, '町の声の日', '商店街を歩いて聞く'], [660, '昼の献立', '冷蔵庫にある物で3品'], [780, '午後の長い曲', '20分をこえる曲だけ'], [900, '手紙の読みかた', '80歳からの便り'], [1020, '夕立の時間', '雨の日だけ、内容が変わる'], [1140, '今夜の台所', '作りながら聞く'], [1260, '工場の夜', '働く人に電話をつなぐ'], [1380, 'ねむれない人の地図', '知らない町を、文だけで歩く'], [1500, '灯台との30分', '沖の船へ、天気と音楽'], [1620, '始発まで', '声は少なめ']];
css('ban', `
& .w{ display:grid; grid-template-columns:230px minmax(0,1fr); gap:0 40px; padding:30px 40px 34px; min-height:600px; }
& .l{ display:flex; flex-direction:column; justify-content:space-between; gap:22px; } & .ls{ align-self:center; } & .ls button{ display:grid; grid-template-columns:4.2em minmax(0,1fr); align-items:center; width:100%; min-height:44px; padding:0; text-align:left; background:none; border:0; border-top:1px solid; color:inherit; cursor:pointer; }
& .ls .t{ font-size:14px; font-variant-numeric:tabular-nums; } & .ls .n{ display:block; } & .ls .s{ display:none; } & .ls [aria-current] .s{ display:block; }
& input[type=range]{ width:100%; height:44px; accent-color:currentColor; } & .kn{ min-height:48px; padding:0 18px; background:none; border:2px solid currentColor; border-radius:0; color:inherit; cursor:pointer; width:100%; }
& :focus-visible{ outline:3px solid #1d120d; outline-offset:2px; }
&.has-type{ font-family:"M PLUS 1p",sans-serif; } &.has-type .l h3{ font-size:17px; font-weight:800; line-height:1.5; } &.has-type .clk{ font-size:76px; font-weight:300; line-height:1; letter-spacing:-.05em; font-variant-numeric:tabular-nums; } &.has-type .ls .n{ font-size:var(--s,16px); font-weight:var(--b,500); line-height:1.16; letter-spacing:-.03em; padding:var(--p,3px) 0; } &.has-type .ls .s{ font-size:14px; padding-bottom:10px; } &.has-type .kn{ font-size:15px; font-weight:800; }
&:not(.has-type) .ls button{ padding:6px 0; }
&.has-color{ background:#e4602f; color:#1d120d; } &.has-color .ls button{ border-color:rgb(29 18 13 / .38); } &.has-color .kn[aria-pressed=true]{ background:#1d120d; color:#ffe9dc; border-color:#1d120d; }
&.has-move .ls .n{ transition:font-size .32s cubic-bezier(.2,.7,.1,1), padding .32s cubic-bezier(.2,.7,.1,1), font-weight .2s; }
@container (max-width:599px){ & .w{ grid-template-columns:minmax(0,1fr); gap:18px; padding:20px 16px 26px; min-height:0; } & .ls button{ grid-template-columns:3.4em minmax(0,1fr); } &.has-type .clk{ font-size:58px; } }`);
const NF = [['番組（始まる時刻・名前・ひとこと）', BAN.map(([t, n, s]) => `${hm(t)}　${n}：${s}`)], ['時刻', '5:00から29:00（次の日の朝5時）まで。1時をこえても25:00と書く'], ['ボタン', 'この番組の前に知らせる']];
const ban = XS.item({ cls:'mx-x-nx-ban', name:'ラジオの番組表：24時間を1枚に入れ、いまの時刻のまわりだけ字を大きくする', en:'Fisheye Radio Timetable', head:['ラジオの番組表', '時刻を動かして、番組をさがす'], tags:['番組表', '文字だけ', '柿色', '魚眼'],
  kata:['[[1日]]の全部を、送らずに1枚に入れる。', '見ている所の[[字の大きさ]]だけを変え、遠い物は小さくして残す。', '選んだ[[番組]]だけ、ひとことの説明と、次にすることのボタンが出る。'],
  desc:'13の番組を、画面を送らずに1枚で見せる番組表です。選んだ時刻に近い番組ほど字が大きく、はなれるほど小さくなります。小さくても消さないので、1日の流れの中で、いまどこにいるかが分かります。絵も写真も使わず、柿色の地に文字だけ。大きさの差が、そのまま時計の針の代わりです。',
  html:`<div class="w"><div class="l"><div data-box><h3>みさき放送<br>1日の番組</h3></div><div data-box><p class="clk">23:00</p><label><span class="sr-only">時刻</span><input type="range" min="300" max="1730" step="10" value="1390" aria-label="時刻"></label></div><div data-box><p class="what"></p><button type="button" class="kn" aria-pressed="false">前に知らせる</button></div></div><div class="ls" data-box></div></div>`,
  build(S){ font('M+PLUS+1p:wght@300;500;800'); const D = S.data; D.t = D.t || 1390; D.k = D.k || {}; const ls = S.$('.ls'), r = S.$('input'), kn = S.$('.kn'), big = S.nar || S.w < 700 ? 34 : 66, end = (i) => i + 1 < BAN.length ? BAN[i + 1][0] : 1740;
    ls.innerHTML = BAN.map(([t, n, s], i) => `<button type="button" data-i="${i}"><span class="t">${hm(t)}</span><span><span class="n">${n}</span><span class="s">${s}</span></span></button>`).join(''); const B = [...ls.children];
    const paint = () => { const i = BAN.findIndex((b, k) => D.t >= b[0] && D.t < end(k)), u = i + (D.t - BAN[i][0]) / (end(i) - BAN[i][0]) - .5; B.forEach((b, k) => { const g = k === i ? 1 : .62 * Math.exp(-Math.pow((k - u) / 1.5, 2)); b.style.setProperty('--s', (15 + (big - 15) * g).toFixed(1) + 'px'); b.style.setProperty('--b', g > .5 ? 800 : 500); b.style.setProperty('--p', (3 + 7 * g).toFixed(1) + 'px'); k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
      S.$('.clk').textContent = hm(D.t); r.value = D.t; r.setAttribute('aria-valuetext', `${hm(D.t)}　${BAN[i][1]}`); kn.setAttribute('aria-pressed', String(!!D.k[i])); kn.textContent = D.k[i] ? '知らせる（10分前）' : '前に知らせる'; S.$('.what').textContent = D.k[i] ? `${hm(BAN[i][0] - 10)}に知らせます。` : `${hm(BAN[i][0])}〜${hm(end(i))}`; D.i = i; };
    S.on(r, 'input', () => { D.t = +r.value; paint(); }); S.on(ls, 'click', (e) => { const b = e.target.closest('button'); if (!b) return; D.t = BAN[b.dataset.i][0] + 10; paint(); }); S.on(kn, 'click', () => { D.k[D.i] = !D.k[D.i]; paint(); });
    S.play = () => S.tween(2.6, (k) => { D.t = Math.round(lerp(420, 1390, k) / 10) * 10; paint(); }, MX.ease.inOutCubic); paint(); },
  steps:[{ id:'frame', now:'左に時刻、右に13の番組。全部が1枚に入る。', facts:NF, ask:'[[ラジオの1日の番組表]]を、画面を送らずに見られる1枚にします。左の列に時刻とつまみ、右に[[13の番組]]をたてに並べてください。番組を押すか、つまみを動かすと、時刻が変わります。まず、線と同じ大きさの文字だけで作ってください。', mine:'番組＝時刻の順に並ぶ物（電車、授業、診察の順番）。', uses:[['ui-components/input', 'スライダー', '10分きざみで、1日のどこへでも動けます。', 'input'], ['web-design/layout', '片側が止まる作品紹介', '左の時刻は動かさず、右の字だけを変えます。', '.l']] },
    { id:'type', now:'選んだ番組は66px、はなれるほど15pxへ。', ask:'書体は M PLUS 1p だけ。選んだ番組の名前を[[66px]]・太さ800にし、となりは近い順に小さくして、遠い物は15pxで残してください。消したり、うすくしたりはしません。時刻は76pxの細い字にします。スマホでは、66pxを34pxにします。', mine:'大きさは「いまの位置からの近さ」で計算する。', uses:[['web-design/style', 'スイススタイル', '線と文字の大きさだけで、組みました。', '.ls'], ['color-typography/typo', 'ウェイト（太さ）', '時刻は300、番組は800。役目を太さで分けました。', '.clk']] },
    { id:'color', now:'柿色の地に、こげ茶の字。2色だけ。', ask:'画面全体を[[柿色 #e4602f]]でぬり、文字と線はこげ茶 #1d120d の1色にしてください。箱・影・角丸は使いません。小さい字も、同じ濃さのまま読めるようにします。', mine:'地の色は、放送局や店の「声の温度」で決める。', uses:[['color-typography/theory', 'コントラスト比（読みやすさ）', '濃い地の色なので、字は白でなくこげ茶にしました。', '.ls'], ['color-typography/theory', 'モノクロマティック（単色）', '色を足さず、大きさだけで差を付けます。', '.w']] },
    { id:'move', now:'つまみを動かすと、大きい字が波のように移る。', at:'.ls', show:(S) => S.play(), ask:'時刻が変わったら、字の大きさを0.32秒で変えてください。大きい所が、上から下へ[[波のように]]移って見えるようにします。はずませません。', mine:'動くのは大きさだけ。場所は、となりに押されて変わる。', tries:[['朝から夜へ動かす', (S) => S.play()]], uses:[['web-design/hover', '近い字ほど、太くなる（可変フォント）', '近いほど大きい、という考え方を、時刻に当てはめました。', '.ls']] },
    { id:'done', now:'矢印キーでも動き、読み上げには番組名まで伝わる。', ask:'つまみは矢印キーで10分ずつ動き、読み上げには[[時刻と番組名]]の両方を伝えてください。「前に知らせる」を押したら、何時に知らせるかを、ボタンの上に書きます。', mine:'値は、数字だけでなく、意味のある言葉で伝える。', changes:[['知らせる時刻', '.what', '10分前の時刻', (S) => { if (S.$('.kn').getAttribute('aria-pressed') === 'false') S.$('.kn').click(); }]], uses:[['accessibility/keyboard', '矢印キー', 'つまみを、キーだけで動かせます。', 'input'], ['accessibility/aria', 'aria-pressed', '知らせるかどうかを、押された状態で伝えます。', '.kn']] }],
  fixes:[['番組がカードになって、何画面も送る長さになった。', 'カードをやめ、[[13行]]の文字の一覧にしてください。1画面に全部入れ、選んだ行だけを66pxにします。'], ['選んでいない番組が、うすい灰色で読めない。', '色は変えず、大きさだけで差を付けてください。いちばん小さい字も15px、同じこげ茶にします。']],
  recipe:[['字の大きさ', '15px＋（66−15）× 近さ。近さは、となりで約0.4、2つ先で約0.1'], ['時刻', '76px・太さ300'], ['色', '#e4602f と #1d120d だけ'], ['動き', '0.32秒、cubic-bezier(.2,.7,.1,1)']], reduce:'字の大きさは、すぐ替わります。',
  prompt:P('[[ラジオの1日の番組表]]を、送らずに1枚で見られる画面にしてください。' + SMALL, ['組み方：左に時刻（76px）とつまみ、右に13行の番組。罫線だけで区切り、箱は使わない', '大きさ：選んだ番組は66px・太さ800。はなれるほど小さくし、最小15px。消さない、うすくしない', '色：地は #e4602f、文字と線は #1d120d の1色', '動き：字の大きさを0.32秒で変え、大きい所が波のように移る', '操作：番組を押す、つまみを動かす、矢印キーのどれでも同じ。「前に知らせる」で、10分前の時刻を書く'], [['中身', NF]]),
  code:`<style>body{ background:#e4602f; color:#1d120d; font-family:sans-serif; } li{ list-style:none; border-top:1px solid; line-height:1.2; transition:font-size .3s; }</style>
<input id="t" type="range" min="0" max="7" step=".1" value="5"><ul id="ul"></ul>
<script>
const names = ['朝の市場から', '目ざましピアノ', '通勤の15分', '昼の献立', '手紙の読みかた', 'ねむれない人の地図', '灯台との30分', '始発まで'];
ul.innerHTML = names.map((n) => '<li>' + n + '</li>').join('');
const paint = () => [...ul.children].forEach((li, i) => {
  const near = Math.exp(-(((i - t.value) / 1.5) ** 2));      // 近いほど1、遠いほど0
  li.style.fontSize = 15 + 51 * near + 'px';
});
t.oninput = paint; paint();
</script>` });

/* ---------- 朝の直売 ---------- 野菜の名前の字が、残りの量だけ色で満ちている */
const VEG = [['茄子', 'なす', 'g', 120, 100, 4200, 2600, '#b79be0'], ['胡瓜', 'きゅうり', '本', 45, 1, 60, 41, '#9fcf7a'], ['枝豆', 'えだまめ', 'g', 150, 100, 3000, 700, '#c7d65e'], ['玉蜀黍', 'とうもろこし', '本', 180, 1, 40, 40, '#f2c84b'], ['紫蘇', 'しそ', '束', 90, 1, 24, 0, '#d98aa8']];
css('hatake', `
& .w{ padding:26px 40px 34px; } & .hd{ display:flex; flex-wrap:wrap; justify-content:space-between; gap:4px 24px; padding-bottom:14px; }
& .li{ display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:0 22px; } & .v{ display:flex; flex-direction:column; align-items:center; gap:10px; padding:14px 0 18px; border-top:1px solid; border-bottom:1px solid; }
& .kj{ writing-mode:vertical-rl; height:330px; display:flex; align-items:center; justify-content:center; } & .st{ display:grid; grid-template-columns:44px minmax(3.4em,1fr) 44px; align-items:center; text-align:center; width:100%; max-width:170px; }
& button{ min-height:44px; min-width:44px; padding:0; background:none; border:1px solid currentColor; border-radius:0; color:inherit; cursor:pointer; } & .in{ text-align:center; }
& .ft{ display:grid; grid-template-columns:minmax(0,1fr) auto 210px; align-items:center; gap:10px 28px; padding-top:20px; } & .ft .go{ min-height:58px; } & .v.no .st{ visibility:hidden; }
& :focus-visible{ outline:3px solid #ffd9a6; outline-offset:2px; }
&.has-type{ font-family:"Zen Kaku Gothic New",sans-serif; font-size:14px; } &.has-type .hd h3{ font-size:20px; font-weight:700; } &.has-type .kj{ font-family:"Dela Gothic One",sans-serif; font-size:clamp(96px,14cqw,150px); line-height:1; letter-spacing:-.04em; } &.has-type .kj.k3{ font-size:clamp(70px,10.4cqw,108px); } &.has-type .st output{ font-size:20px; font-weight:700; font-variant-numeric:tabular-nums; } &.has-type .st button{ font-size:22px; } &.has-type .sum{ font-size:46px; font-weight:700; line-height:1.1; letter-spacing:-.03em; } &.has-type .go{ font-size:17px; font-weight:700; }
&.has-color{ background:#15352a; color:#f1ecd6; } &.has-color .v{ border-color:rgb(241 236 214 / .4); } &.has-color .kj{ color:transparent; -webkit-background-clip:text; background-clip:text; background-image:linear-gradient(to top, var(--c) calc(var(--k) * 100%), #2f5647 calc(var(--k) * 100%)); } &.has-color .go{ background:#f1ecd6; color:#15352a; border-color:#f1ecd6; }
& .kj{ position:relative; } & .v.no .kj::after{ content:""; position:absolute; left:calc(50% - 2px); top:4%; bottom:4%; width:4px; background:currentColor; } &.has-color .v.no .kj::after{ background:#f1ecd6; }
@property --k{ syntax:"<number>"; inherits:true; initial-value:0; } &.has-move .kj{ transition:--k .7s cubic-bezier(.2,.7,.1,1); }
@container (max-width:599px){ & .w{ padding:18px 16px 24px; } & .li{ grid-template-columns:minmax(0,1fr); } & .v{ display:grid; grid-template-columns:minmax(0,1fr) 150px; gap:4px 12px; padding:12px 0; border-bottom:0; } & .kj{ writing-mode:horizontal-tb; height:auto; justify-content:flex-start; grid-row:span 2; } &.has-type .kj{ font-size:66px; } &.has-type .kj.k3{ font-size:44px; } & .ft{ grid-template-columns:minmax(0,1fr); } & .in{ text-align:right; } & .v.no .kj::after{ left:0; top:calc(50% - 2px); bottom:auto; width:140px; height:4px; } &.has-type .sum{ font-size:38px; } }`);
const HF = [['今朝の5つ（漢字・読み・値段・とれた量・残り）', VEG.map(([k, y, u, p, s, all, n]) => `${k}（${y}）：${s === 100 ? '100g' : '1' + u} ${p}円、とれた量 ${yen(all)}${u}、残り ${n ? yen(n) + u : 'なし'}`)], ['受け取り', '今日の8:00〜11:00、畑の横の小屋。お金は、その時に'], ['ボタン', 'この分を取っておいてもらう']];
const hatake = XS.item({ cls:'mx-x-nx-hatake', name:'農家の直売：野菜の名前の字が、残りの量だけ色で満ちている', en:'Farm Stand Stock Letters', head:['今朝の畑から', '残りを見て、取っておいてもらう'], tags:['直売', '文字が絵', '深い緑', '在庫'],
  kata:['[[商品の写真]]の代わりに、商品の名前を大きな字で並べる。', '字の中の色の高さを、[[残りの量]]にする。数を選ぶと、その分だけ下がる。', '[[無くなった物]]は消さずに、字を1本の線で消して残す。'],
  desc:'農家が朝とれた野菜を、近所の人に取り置きする画面です。写真を使わず、野菜の名前を大きな漢字でたてに並べ、<b>字の中の色の高さ</b>で残りの量を見せました。量を選ぶと、字の色がその分だけ下がります。売り切れたしそは消さず、字に線を引いて残し、「明日の朝」と書きます。スマホでは字を横に向け、1行ずつ積みます。',
  html:`<div class="w"><div class="hd" data-box><h3>今朝5時に、とれた分。</h3><p>岬の畑　森下　／　受け取り 8:00〜11:00</p></div><div class="li"></div><div class="ft" data-box><p class="msg" role="status">ほしい量を、＋で選びます。</p><p class="sum">0円</p><button type="button" class="go">取っておいてもらう</button></div></div>`,
  build(S){ font('Dela+Gothic+One'); font('Zen+Kaku+Gothic+New:wght@400;700'); const D = S.data; D.n = D.n || {}; const li = S.$('.li'), msg = S.$('.msg');
    li.innerHTML = VEG.map(([k, y, u, p, s, , n, c], i) => `<div class="v ${n ? '' : 'no'}" data-box style="--c:${c}"><p class="kj ${k.length > 2 ? 'k3' : ''}">${k}</p><p class="in">${y}<br>${n ? `${s === 100 ? '100g' : '1' + u} ${p}円` : '今日の分は、おしまい。次は明日の朝'}<br><span class="z"></span></p><div class="st"><button type="button" data-i="${i}" data-d="-1" aria-label="${y}をへらす">−</button><output>0</output><button type="button" data-i="${i}" data-d="1" aria-label="${y}をふやす">＋</button></div></div>`).join(''); const V = [...li.children];
    const paint = () => { let t = 0; VEG.forEach(([, , u, p, s, all, n], i) => { const q = D.n[i] || 0; t += q * p; V[i].style.setProperty('--k', ((n - q * s) / all).toFixed(3)); V[i].querySelector('output').textContent = yen(q * s) + u; if (n) V[i].querySelector('.z').textContent = `残り ${yen(n - q * s)}${u}`; }); S.$('.sum').textContent = yen(t) + '円'; D.t = t; };
    S.on(li, 'click', (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i, [, y, u, , s, , n] = VEG[i], q = (D.n[i] || 0) + +b.dataset.d; if (q < 0) return; if (q * s > n){ msg.textContent = `${y}は、残りの${yen(n)}${u}までです。`; return; } D.n[i] = q; msg.textContent = q ? `${y}を${yen(q * s)}${u}。` : 'ほしい量を、＋で選びます。'; paint(); });
    S.on('.go', 'click', () => { msg.textContent = D.t ? `取っておきます。8:00〜11:00に、小屋で${yen(D.t)}円をはらってください。` : 'まだ、何も選んでいません。野菜の下の＋を押してください。'; });
    S.play = () => { D.n = {}; paint(); [[0, 5], [2, 4], [3, 6]].forEach(([i, q], k) => { D.n[i] = q; }); if (S.has('move') && !S.still) requestAnimationFrame(() => requestAnimationFrame(paint)); else paint(); }; S.none = () => { D.n = {}; paint(); S.$('.go').click(); }; paint(); },
  steps:[{ id:'frame', now:'野菜の名前が5本の柱。下に、量・値段・合計。', facts:HF, ask:'[[農家が朝とれた野菜]]を取り置きする画面を作ります。写真は使わず、[[野菜の名前]]をたて書きの5本の柱にして並べ、下に値段・残り・−と＋のボタンを置いてください。いちばん下に合計と「取っておいてもらう」。まず線と14pxの文字だけで作ります。', mine:'野菜の名前＝短い品名（魚、パン、花、切符の行き先）。', uses:[['web-design/text', '縦書き', '名前を1本の柱に見せます。', '.kj'], ['ui-components/input', '数量ステッパー', '100g、または1本ずつ増やします。', '.st']] },
    { id:'type', now:'名前を150pxの太い字に。字が、商品の絵の代わり。', ask:'野菜の名前だけを Dela Gothic One の[[96〜150px]]にし、ほかは Zen Kaku Gothic New の14〜20pxにしてください。3文字の名前は、柱の長さがそろうように108pxまで小さくします。合計は46pxです。', mine:'字数がちがう名前は、柱の高さをそろえる。', uses:[['color-typography/jpfont', 'Dela Gothic One', '太いので、字の中の色の高さが読めます。', '.kj'], ['web-design/layout', '文字だけの最初の画面', '写真が無くても、店の顔になります。', '.li']] },
    { id:'color', now:'深い緑の地。字の中の色の高さが、残りの量。', at:'.li', ask:'地は[[畑の深い緑 #15352a]]、文字は #f1ecd6。野菜の名前は、下から「残り÷とれた量」の高さまでを、その野菜の色でぬり、上は暗い緑 #2f5647 にしてください（background-clip: text）。売り切れは色をぬらず、字のまん中に4pxの線を1本引きます。', mine:'高さ＝残りの割合（席、部屋、時間、電池）。', uses:[['web-design/text', '模様で塗った文字', '字の形で、色を切り抜きました。', '.kj'], ['ui-components/display', 'プログレスバー・メーター', '棒の代わりに、字そのものが量を示します。', '.kj']] },
    { id:'move', now:'量を選ぶと、字の色がすっと下がる。', at:'.li', show:(S) => S.play(), ask:'＋を押したら、字の中の色を0.7秒で、選んだ分だけ下げてください。−でもどります。数字と合計は、すぐ替えます。', mine:'水位のように、行き過ぎずに止める。', tries:[['3つ選んでみる', (S) => S.play()]], uses:[['web-design/css', '@property（型付きCSS変数）', '色の高さの数を、なめらかに動かすために使います。', '.kj']] },
    { id:'done', now:'選ばずに押しても、残りを超えても、文で返す。', open:(S) => S.none(), ask:'何も選ばずに押したら「野菜の下の＋を押してください」、残りを超えたら「[[残りの700g]]までです」と、合計の左に出してください。取り置きしたら、受け取る時間・場所・はらう金額を1文で書きます。字の色だけに頼らず、残りの数も必ず書きます。', mine:'終わりの文に、次に行く時間と場所を入れる。', changes:[['選んでいない時の文', '.msg', '次にする事', (S) => S.none()], ['売り切れ', '.v.no', '次に出る日']], tries:[['選ばずに押す', (S) => S.none(), '.ft']], uses:[['accessibility/color', '色だけに頼らない', '残りは、数でも書きました。', '.z'], ['ux-writing/errors', 'エラーの3要素', '何が・どうして・どうするを短く書きます。', '.msg']] }],
  fixes:[['野菜の写真のカードが、横に3枚ずつ並んだ。', '写真とカードをやめ、[[野菜の名前]]を150pxのたて書きの字で5本並べてください。残りの量は、字の中の色の高さで見せます。'], ['売り切れの野菜が、一覧から消えた。', '消さずに残し、字に4pxの線を引いて、[[次に出る日]]を書いてください。']],
  recipe:[['字', 'Dela Gothic One 96〜150px、3文字は70〜108px'], ['色の高さ', '残り ÷ 朝とれた量'], ['色', '地 #15352a、文字 #f1ecd6、野菜ごとに1色'], ['動き', '0.7秒、行き過ぎない']], reduce:'字の色の高さは、すぐ替わります。',
  prompt:P('[[農家が朝とれた野菜]]を、近所の人が取り置きできる画面を作ってください。' + SMALL, ['組み方：野菜の名前を Dela Gothic One の96〜150pxのたて書きで5本並べ、下に値段・残り・−と＋。最後に合計とボタン', '残りの見せ方：字の中を、下から「残り÷とれた量」の高さまで野菜の色でぬる。残りの数も文字で書く', '売り切れ：消さずに、字へ4pxの線を1本引き、次に出る日を書く', '色：地 #15352a、文字 #f1ecd6、ぬっていない字 #2f5647', '動き：量を選ぶと、0.7秒で色が下がる', 'スマホ：字を横書きにして、1行ずつ積む'], [['中身', HF]]),
  code:`<style>
body{ background:#15352a; color:#f1ecd6; }
.kj{ font:900 140px/1 sans-serif; writing-mode:vertical-rl; color:transparent; background-clip:text; -webkit-background-clip:text;
  background-image:linear-gradient(to top, #b79be0 calc(var(--k) * 100%), #2f5647 calc(var(--k) * 100%)); }   /* 下から残りの分だけ色 */
</style>
<p class="kj" id="nasu" style="--k:.62">茄子</p><button id="add">100g 取る</button> <output id="left">残り 2600g</output>
<script>
let left = 2600; const all = 4200;
add.onclick = () => { if (left < 100) return; left -= 100; nasu.style.setProperty('--k', left / all); document.getElementById('left').textContent = '残り ' + left + 'g'; };
</script>` });

/* ---------- 町の図書館 ---------- 本の背が並ぶ棚。今夜読めない本は、奥へ引っこむ */
const HON = [['霧の測りかた', '自然', 212, 1], ['港の三番線', '物語', 340, 1], ['ねぎを植える', 'くらし', 128, 1], ['冬の電報', '物語', 268, 0], ['石の名前', '自然', 176, 1], ['小さな台所の一年', 'くらし', 224, 1], ['砂丘行き', '旅', 192, 1], ['となりの灯台守', '物語', 412, 1], ['苔図鑑', '自然', 96, 1], ['つくろい物の本', 'くらし', 144, 0], ['夜行列車の窓', '旅', 156, 1], ['猫と測量士', '物語', 288, 1], ['川を上る', '旅', 240, 1], ['祖母の辞書', '物語', 184, 1], ['ふとんを干す日', 'くらし', 112, 1], ['山小屋の四季', '自然', 320, 1], ['鍵のない家', '物語', 236, 1], ['島の郵便局', '旅', 172, 1]];
const KC = { 物語:'#7b2f35', 自然:'#2f5a4e', くらし:'#c39a3f', 旅:'#2d4a73' };
css('hon', `
& .w{ padding:28px 40px 34px; } & .hd{ display:flex; flex-wrap:wrap; justify-content:space-between; align-items:end; gap:14px 30px; } & .chips{ display:flex; flex-wrap:wrap; gap:6px; } & button{ min-height:44px; padding:0 16px; background:none; border:1px solid currentColor; border-radius:0; color:inherit; cursor:pointer; }
& .pg{ display:grid; grid-template-columns:auto minmax(120px,240px) 6.5em; align-items:center; gap:12px; } & .pg input{ height:44px; width:100%; accent-color:#23302a; }
& .tana{ display:flex; align-items:flex-end; gap:2px; height:360px; margin-top:22px; padding:0 6px; border-bottom:10px solid; } & .b{ flex:1 1 0; min-width:0; min-height:0; height:var(--h); padding:14px 0; writing-mode:vertical-rl; display:flex; align-items:center; justify-content:flex-start; border:0; border-left:1px solid rgb(0 0 0 / .12); white-space:nowrap; overflow:hidden; }
& .in{ display:grid; grid-template-columns:minmax(0,1fr) auto auto; align-items:center; gap:6px 34px; min-height:104px; padding-top:18px; }
& :focus-visible{ outline:3px solid #b4491f; outline-offset:2px; }
&.has-type{ font-family:"Shippori Mincho",serif; font-size:15px; } &.has-type .hd h3{ font-size:44px; font-weight:500; line-height:1.15; letter-spacing:-.02em; } &.has-type .b{ font-size:19px; font-weight:600; letter-spacing:.06em; } &.has-type .in h5{ font-size:30px; font-weight:500; line-height:1.3; } &.has-type :is(.chips button, .pg, .res){ font-size:15px; }
&.has-color{ background:#c5ccc0; color:#23302a; } &.has-color .tana{ border-color:#23302a; } &.has-color .b{ background:linear-gradient(90deg, rgb(0 0 0 / .22), rgb(255 255 255 / .14) 22%, rgb(255 255 255 / 0) 60%, rgb(0 0 0 / .2)), var(--c); color:var(--f); } &.has-color .chips [aria-pressed=true]{ background:#23302a; color:#eef0e8; } &.has-color .res{ background:#23302a; color:#eef0e8; }
& .b.off{ height:calc(var(--h) * .86); } &.has-color .b.off{ background:#adb5a8; color:transparent; } & .b[aria-pressed=true]{ transform:translateY(-22px); }
&.has-move .b{ transition:height .45s cubic-bezier(.2,.7,.1,1), transform .35s cubic-bezier(.2,.7,.1,1), background-color .3s; }
@container (max-width:599px){ & .w{ padding:18px 14px 24px; } & .tana{ height:auto; flex-wrap:wrap; gap:14px 2px; padding:0 2px; border-bottom:0; } & .b{ flex:0 0 calc(20% - 2px); height:calc(var(--h) * .62); min-width:44px; box-shadow:0 6px 0 #23302a; } & .b.off{ height:calc(var(--h) * .52); } &.has-type .hd h3{ font-size:32px; } &.has-type .b{ font-size:16px; } & .in{ grid-template-columns:minmax(0,1fr); } & .pg{ grid-template-columns:auto minmax(0,1fr) 5.4em; width:100%; } & .b[aria-pressed=true]{ transform:translateY(-8px); } }`);
const TF = [['本（題・棚・ページ数・いま棚にあるか）', HON.map(([n, k, p, a]) => `${n}：${k}、${p}ページ、${a ? '棚にある' : '貸し出し中'}`)], ['しぼり方', '棚（物語・自然・くらし・旅）と、ページ数の上限（80〜420）'], ['読む時間の目安', '1ページ1分で計算（人によって変わると書く）']];
const hon = XS.item({ cls:'mx-x-nx-hon', name:'町の図書館：本の背を棚に並べ、合わない本は消さずに奥へ引っこめる', en:'Library Shelf Finder', head:['岬の町の図書館', '棚の前に立って、今日の1冊をさがす'], tags:['図書館', '縦書き', '灰緑', 'しぼり込み'],
  kata:['一覧の代わりに、[[物が本当に置いてある姿]]で並べる。', '条件に合わない物は消さずに、[[奥へ引っこめて]]場所を残す。', '1つ選ぶと、その物だけが手前に出て、[[置き場所]]と次のボタンが下に出る。'],
  desc:'検索の結果を一覧で出す代わりに、18冊の背を棚に並べた画面です。背の高さはページ数、色は棚の種類。「長さ」のつまみを動かすと、長すぎる本が灰色になって奥へ引っこみます。消えないので、棚の中の場所は変わりません。背を押すと1冊が持ち上がり、下に棚の番号と、取り置きのボタンが出ます。',
  html:`<div class="w"><div class="hd"><h3 data-box>今日は、どの本を<br>持って帰りますか。</h3><div data-box><div class="chips" role="group" aria-label="棚でしぼる"></div><label class="pg"><span>長さ</span><input type="range" min="80" max="420" step="10" value="420" aria-label="ページ数の上限"><output></output></label></div></div><div class="tana" data-box></div><div class="in" data-box role="status"></div></div>`,
  build(S){ font('Shippori+Mincho:wght@500;600'); const D = S.data; D.k = D.k || 'すべて'; D.p = D.p || 420; const ta = S.$('.tana'), ch = S.$('.chips'), r = S.$('input'); r.value = D.p; ch.innerHTML = ['すべて', ...Object.keys(KC)].map((k) => `<button type="button" data-k="${k}">${k}</button>`).join('');
    ta.innerHTML = HON.map(([n, k, p], i) => `<button type="button" class="b" data-i="${i}" style="--h:${Math.round(222 + (p - 90) * .36)}px;--c:${KC[k]};--f:${k === 'くらし' ? '#2a2110' : '#f3efe4'}" aria-label="${n}（${k}、${p}ページ）">${n}</button>`).join(''); const B = [...ta.children], fit = (x) => (D.k === 'すべて' || x[1] === D.k) && x[2] <= D.p;
    const paint = () => { let c = 0; B.forEach((b, i) => { const ok = fit(HON[i]); c += ok; b.classList.toggle('off', !ok); b.setAttribute('aria-pressed', String(D.i === i)); b.tabIndex = ok || D.i === i ? 0 : -1; }); S.$$('.chips button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === D.k))); S.$('.pg output').textContent = D.p + 'ページ'; const x = HON[D.i];
      S.$('.in').innerHTML = x ? `<div><h5>${x[0]}</h5><p>${x[1]}の棚、左から${HON.filter((q, j) => q[1] === x[1] && j <= D.i).length}冊目</p></div><p>${x[2]}ページ<br>読む時間の目安 ${Math.floor(x[2] / 60)}時間${x[2] % 60}分</p><button type="button" class="res">${D.r === D.i ? '取り置きました。もどす' : x[3] ? '取り置きしてもらう' : '返ってきたら知らせる'}</button>` : `<p>${c ? `いま手前にあるのは、${c}冊です。背を押すと、くわしく見られます。` : 'この長さの本は、ありません。「長さ」を右へ動かしてください。'}</p>`; };
    S.on(ch, 'click', (e) => { const b = e.target.closest('button'); if (b){ D.k = b.dataset.k; D.i = null; paint(); } }); S.on(r, 'input', () => { D.p = +r.value; D.i = null; paint(); }); S.on(ta, 'click', (e) => { const b = e.target.closest('.b'); if (!b || b.classList.contains('off')) return; D.i = D.i === +b.dataset.i ? null : +b.dataset.i; paint(); }); S.on('.in', 'click', (e) => { if (e.target.closest('.res')){ D.r = D.r === D.i ? null : D.i; paint(); S.$('.res').focus({ preventScroll:true }); } });
    S.play = () => { D.k = 'すべて'; D.i = null; S.tween(1.6, (k) => { D.p = r.value = Math.round(lerp(420, 180, k) / 10) * 10; paint(); if (k >= 1){ D.i = HON.findIndex((x) => x[0] === '祖母の辞書'); D.p = 190; paint(); } }, MX.ease.inOutCubic); }; S.none = () => { D.k = '物語'; D.p = r.value = 80; D.i = null; paint(); }; paint(); },
  steps:[{ id:'frame', now:'18冊の背が、1段の棚に並ぶ。上にしぼる所、下に選んだ1冊。', facts:TF, ask:'[[町の図書館]]の本さがしの画面です。検索の一覧でなく、[[18冊の本の背]]を1段の棚に並べ、背の高さをページ数で変えてください。上に棚の種類のボタンと、長さのつまみ。下に、選んだ1冊の場所と取り置きのボタンを置きます。まず線と文字だけで作ります。', mine:'本の背＝たくさん並ぶ、細長い物（レコード、反物、のぼり）。', uses:[['ui-components/display', 'チップ（フィルター）', '棚の種類でしぼります。', '.chips'], ['ui-components/input', 'スライダー', '今夜読める長さを、ページ数で決めます。', '.pg']] },
    { id:'type', now:'題はたて書きの明朝。問いかけは44px。', ask:'書体は[[Shippori Mincho]]だけ。背の題は19pxのたて書き、字間を0.06emあけます。問いかけの見出しは44px、選んだ本の題は30pxにしてください。', mine:'見出しは、係の人が声をかける言葉にする。', uses:[['web-design/text', '縦書き', '本の背なので、題をたてに組みます。', '.b'], ['color-typography/jpfont', 'Shippori Mincho', '活字のような形で、本の背に合います。', 'h3']] },
    { id:'color', now:'灰緑の壁。背は4色、丸みの陰を付ける。', ask:'地は[[灰緑 #c5ccc0]]、文字は #23302a。背は棚ごとに4色（えんじ・深緑・からし・藍）にし、左右をうすく暗くして、丸みを出してください。からし色の背だけは、文字を濃い色にします。', mine:'色＝種類。4色までにする。', uses:[['dataviz/rules', '色は「役割」で選ぶ', '背の色は、棚の種類だけを表します。', '.tana'], ['color-typography/theory', '地の色で、字の色が決まる（contrast-color）', '明るいからし色だけ、字を濃くしました。', '.b']] },
    { id:'move', now:'長すぎる本が奥へ引っこみ、選んだ1冊が持ち上がる。', at:'.tana', show:(S) => S.play(), ask:'条件に合わない本は、[[消さずに]]、0.45秒で高さを86%にし、灰色にして奥へ引っこめてください。押した本は22px持ち上げます。本の左右の場所は、変えないでください。', mine:'場所を変えないと、さっき見た物を見失わない。', tries:[['短い本だけにする', (S) => S.play()]], uses:[['web-design/hover', '選んだ物だけ残して、ほかをうすくする', '合わない本を灰色にして、手前の本を目立たせます。', '.tana']] },
    { id:'done', now:'0冊の時は、次に動かす所を教える。', open:(S) => S.none(), ask:'合う本が0冊の時は、「[[長さ]]を右へ動かしてください」と、直し方を書いてください。貸し出し中の本は「返ってきたら知らせる」に替えます。引っこんだ本は、Tabキーで止まらないようにします。', mine:'0件の画面にも、次の一手を書く。', changes:[['0冊の時の文', '.in', '動かす所', (S) => S.none()]], tries:[['0冊にする', (S) => S.none(), '.in']], uses:[['ux-writing/states', '空の状態（エンプティステート）', '0冊の時に、直し方を書きました。', '.in'], ['accessibility/keyboard', 'tabindex', '引っこんだ本を、飛ばします。', '.tana']] }],
  fixes:[['表紙の画像のカードが並び、検索サイトのようになった。', 'カードと表紙をやめ、[[本の背]]を1段の棚に18冊並べてください。題はたて書き、高さはページ数にします。'], ['しぼると本が消えて、棚がつまって動く。', '合わない本も消さずに、同じ場所で高さを86%にし、灰色にしてください。左右の場所は変えません。']],
  recipe:[['背の高さ', '222px＋（ページ数−90）×0.36'], ['引っこむ', '高さ86%、0.45秒、灰色 #adb5a8'], ['持ち上げ', '22px、0.35秒'], ['色', '地 #c5ccc0、文字 #23302a、背は4色']], reduce:'引っこむ動きと持ち上がる動きは、すぐ終わりの形になります。',
  prompt:P('[[町の図書館]]の、今日借りる1冊をさがす画面を作ってください。' + SMALL, ['組み方：18冊の背を1段の棚に並べる。題はたて書き19px、高さはページ数から計算する', 'しぼる：棚の種類のボタンと、ページ数の上限のつまみ。合わない本は消さず、高さ86%の灰色にして奥へ引っこめる', '選ぶ：背を押すと22px持ち上がり、下に棚の場所・ページ数・読む時間の目安・取り置きのボタンが出る', '色：地 #c5ccc0、文字 #23302a。背は、物語 #7b2f35、自然 #2f5a4e、くらし #c39a3f、旅 #2d4a73', '0冊の時：動かす所を文で教える', 'スマホ：1段5冊で、4段に折り返す'], [['中身', TF]]),
  code:`<style>
.tana{ display:flex; align-items:flex-end; gap:2px; height:330px; border-bottom:10px solid #23302a; }
.tana button{ flex:1; height:var(--h); writing-mode:vertical-rl; border:0; background:#2f5a4e; color:#f3efe4; font:600 17px serif; transition:.45s; }
.tana .off{ height:calc(var(--h) * .86); background:#adb5a8; color:transparent; }   /* 消さずに、奥へ引っこめる */
</style>
<input id="len" type="range" min="80" max="420" value="420"><div class="tana" id="tana"></div>
<script>
const books = [['霧の測りかた', 212], ['港の三番線', 340], ['苔図鑑', 96], ['砂丘行き', 192], ['となりの灯台守', 412]];
tana.innerHTML = books.map(([n, p]) => '<button style="--h:' + (222 + (p - 90) * .36) + 'px">' + n + '</button>').join('');
len.oninput = () => books.forEach(([, p], i) => tana.children[i].classList.toggle('off', p > len.value));
</script>` });

/* ---------- 診療所の予約 ---------- 待つ時間を、線の長さで先に見せる */
const SHIN = [[540, 45], [570, 60], [600, 50], [630, 35], [660, 20], [690, 15], [900, 10], [930, 15], [960, 30], [990, 50], [1020, 40], [1050, 25]];
css('shin', `
& .w{ display:grid; grid-template-columns:minmax(0,1fr) 300px; gap:0 60px; padding:32px 44px 38px; } & .q{ grid-column:1/-1; padding-bottom:18px; }
& .s{ display:grid; grid-template-columns:5.2em minmax(0,1fr); align-items:center; width:100%; min-height:44px; padding:0; background:none; border:0; color:inherit; text-align:left; cursor:pointer; } & .s .ln{ display:flex; align-items:center; gap:12px; } & .s i{ display:block; height:2px; width:calc(var(--m) * 1.18%); background:currentColor; flex:none; } & .ap{ padding:10px 0 2px; }
& .bx{ align-self:start; } & fieldset{ display:grid; gap:0; } & .bx label{ display:flex; align-items:center; gap:10px; min-height:44px; } & .bx input{ width:22px; height:22px; accent-color:#6a1f38; } & .go{ width:100%; min-height:60px; margin-top:16px; border:2px solid currentColor; border-radius:30px; background:none; color:inherit; cursor:pointer; } & .msg{ min-height:4.6em; padding-top:12px; }
& :focus-visible{ outline:3px solid #6a1f38; outline-offset:2px; }
&.has-type{ font-family:"BIZ UDPGothic",sans-serif; font-size:17px; } &.has-type .q h3{ font-size:clamp(30px,5.4cqw,54px); font-weight:700; line-height:1.25; letter-spacing:-.03em; } &.has-type .s{ font-size:19px; font-variant-numeric:tabular-nums; } &.has-type .s[aria-pressed=true]{ font-size:34px; font-weight:700; } &.has-type .go{ font-size:20px; font-weight:700; } &.has-type legend{ font-weight:700; padding-bottom:6px; } &.has-type .ap{ font-size:15px; }
&.has-color{ background:#f3e6df; color:#46142a; } &.has-color .s i{ background:#c58f93; } &.has-color .s[aria-pressed=true] i{ background:#6a1f38; height:8px; } &.has-color .go{ background:#6a1f38; border-color:#6a1f38; color:#fff6f0; } &.has-color .ap{ color:#6f4450; }
&.has-move .s{ transition:font-size .3s cubic-bezier(.2,.7,.1,1); } &.has-move .s i{ transition:height .3s; animation:nx-shin .8s cubic-bezier(.2,.7,.1,1) backwards; animation-delay:calc(var(--i) * 40ms); } @keyframes nx-shin{ from{ width:0; } }
@container (max-width:599px){ & .w{ grid-template-columns:minmax(0,1fr); padding:20px 16px 26px; } & .bx{ padding-top:20px; } & .s i{ width:calc(var(--m) * .86%); } &.has-type .s[aria-pressed=true]{ font-size:26px; } }`);
const KF = [['時刻と、待つ時間の目安', SHIN.map(([t, m]) => `${hm(t)}：約${m}分`)], ['選ぶ物', '今日はどうしましたか（せき・熱／おなか／けが・いたみ／薬だけ）'], ['ボタン', 'この時刻で予約する'], ['急ぐ人へ', '息が苦しい・強い胸のいたみは、予約せずに電話か救急へ']];
const shin = XS.item({ cls:'mx-x-nx-shin', name:'診療所の予約：空きの○×でなく、待つ時間を線の長さで見せる', en:'Clinic Booking by Waiting Time', head:['坂の上の診療所', '待つ時間を見て、来る時刻を決める'], tags:['予約', '高齢の人にも', '桜灰色', '線の長さ'],
  kata:['「空いているか」でなく、来る人が本当に知りたい[[待つ時間]]を出す。', '[[時刻]]ごとに1本の線を引き、短い線を選べばよい画面にする。', '選んだ1行だけを大きくし、[[急ぐ人への案内]]は予約の前に置く。'],
  desc:'○と×の表では、予約しても何分待つかが分かりません。この画面は、時刻ごとの<b>待つ時間を線の長さ</b>で並べました。短い線を押すだけで、すいた時刻を選べます。年配の人も使うので、文字は17px以上、押す所は44px以上。体調が急に悪い人への案内は、ボタンより先に読める所に置きました。',
  html:`<div class="w"><div class="q" data-box><h3>線の短い時刻が、<br>待たずにすみます。</h3></div><div class="sl" data-box role="group" aria-label="来る時刻"></div><div class="bx" data-box><p style="padding-bottom:14px"><b>息が苦しい、胸が強くいたい時は、</b>予約せずに、すぐ電話か救急へ。</p><fieldset><legend>今日はどうしましたか</legend>${['せき・熱', 'おなか', 'けが・いたみ', '薬だけ'].map((x) => `<label><input type="radio" name="nx-shin" value="${x}">${x}</label>`).join('')}</fieldset><button type="button" class="go">この時刻で予約する</button><p class="msg" role="status"></p></div></div>`,
  build(S){ font('BIZ+UDPGothic:wght@400;700'); const D = S.data, sl = S.$('.sl'), msg = S.$('.msg'); sl.innerHTML = '<p class="ap">午前</p>' + SHIN.map(([t, m], i) => `${t === 900 ? '<p class="ap">午後</p>' : ''}<button type="button" class="s" data-i="${i}" style="--m:${m};--i:${i}"><span>${hm(t)}</span><span class="ln"><i></i><span>約${m}分</span></span></button>`).join('');
    const paint = () => { S.$$('.s').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === D.i))); S.$$('.bx input').forEach((r) => { r.checked = r.value === D.w; }); }, say = (t) => { msg.textContent = t; };
    S.on(sl, 'click', (e) => { const b = e.target.closest('.s'); if (!b) return; D.i = +b.dataset.i; const [t, m] = SHIN[D.i]; say(`${hm(t)}に来ると、${hm(t + m)}ごろに呼ばれる目安です。`); paint(); }); S.on('.bx input', 'change', (e) => { D.w = e.target.value; });
    S.early = () => { D.i = null; D.w = null; paint(); S.$('.go').click(); }; S.on('.go', 'click', () => { if (D.i == null) return say('来る時刻が、まだです。左の線から1つ押してください。'); if (!D.w) return say('「今日はどうしましたか」を1つ選んでください。先生が用意をします。'); say(`予約しました。${hm(SHIN[D.i][0])}に受付へ来てください。保険の確かめができる物と、飲んでいる薬の名前が分かる物を持ってきてください。`); });
    S.pick = () => { D.i = 6; paint(); say('15:00に来ると、15:10ごろに呼ばれる目安です。'); }; paint(); },
  steps:[{ id:'frame', now:'時刻ごとに1本の線。長さが、待つ時間。', facts:KF, ask:'[[町の診療所]]の予約の画面です。○×の表でなく、時刻ごとに[[待つ時間]]を線の長さで見せてください。左に時刻の列、右に「今日はどうしましたか」と予約のボタン。急に悪くなった人への案内は、ボタンより上に置きます。まず線と文字だけで作ります。', mine:'待つ時間＝選ぶ人が、本当に気にする数（混みぐあい、歩く距離）。', uses:[['dataviz/choose', '横棒グラフ', '時刻ごとの待ち時間を、長さでくらべます。', '.sl'], ['ui-components/input', 'チェックボックス／ラジオボタン', '4つから1つを選びます。', 'fieldset']] },
    { id:'type', now:'全部17px以上。選んだ時刻だけ34px。', ask:'書体は[[BIZ UDPGothic]]。いちばん小さい字も15px、本文は17px、時刻は19pxにしてください。選んだ時刻の行だけ34pxの太字にします。見出しは、使い方をそのまま書いた文にします。', mine:'見出し＝この画面の読み方の説明。', uses:[['color-typography/jpfont', 'BIZ UDPGothic', '形の似た字を見分けやすい書体です。', '.w'], ['accessibility/color', '読みやすい書体と行間', '小さい字を作らず、17pxを基本にしました。', '.bx']] },
    { id:'color', now:'桜灰色の地に、濃いあずき色。', ask:'病院によくある水色と白をやめ、地は[[桜灰色 #f3e6df]]、文字は濃いあずき色 #46142a にしてください。線は淡い #c58f93、選んだ線だけ #6a1f38 で太さ8px。赤は使いません。', mine:'こわく見えない、あたたかい色を選ぶ。', uses:[['color-typography/theory', '色が与える印象', '白衣の冷たさをさけ、待合室のあたたかさにしました。', '.w'], ['accessibility/color', 'コントラスト比', '淡い地でも、字は濃い色のままです。', '.sl']] },
    { id:'move', now:'線が上から順に、左からのびる。', at:'.sl', show:(S) => { S.$$('.s i').forEach((i) => { i.style.animation = 'none'; void i.offsetWidth; i.style.animation = ''; }); S.pick(); }, ask:'開いた時に、線を上から40ミリ秒ずつ遅らせて、0.8秒で左からのばしてください。押した行は、0.3秒で大きくします。くり返しの動きは付けません。', mine:'長さをくらべる物は、同じ左端からのばす。', uses:[['web-design/anim', 'スタッガー（時間差）', '40ミリ秒ずつ遅らせて、上から読ませます。', '.sl']] },
    { id:'done', now:'足りない物を1つだけ言い、終わりに持ち物を書く。', open:(S) => S.early(), ask:'足りない物がある時は、[[いちばん先に直す1つ]]だけを、場所といっしょに書いてください。予約ができたら、時刻・行く場所・持ってくる物を続けて書きます。待つ時間は「約」を付け、目安だと分かるようにします。', mine:'終わりの文＝当日にこまらないための3つ。', changes:[['足りない時の文', '.msg', '1つだけ言う', (S) => S.early()]], tries:[['選ばずに押す', (S) => S.early(), '.bx']], uses:[['ux-writing/errors', '防ぐ設計', '長い線を見れば、混む時刻をさけられます。', '.sl'], ['accessibility/forms', 'まとまりの見出し', '4つの選択に、題を付けました。', 'fieldset']] }],
  fixes:[['カレンダーと○×の表になった。', '表をやめ、[[今日の時刻]]を12行に並べてください。各行に、待つ時間の長さの線を1本引き、「約15分」と書きます。'], ['水色と白で、十字のマークが付いた。', '地を #f3e6df、文字を #46142a にし、マークは消してください。']],
  recipe:[['線の長さ', '待つ時間1分 ＝ 列の幅の1.18%'], ['文字', '本文17px、時刻19px、選んだ行34px'], ['色', '#f3e6df・#46142a・#c58f93・#6a1f38'], ['動き', '0.8秒、40ミリ秒ずつ遅らせる']], reduce:'線は、はじめからのびた形で出ます。',
  prompt:P('[[町の診療所]]の、当日の予約の画面を作ってください。' + SMALL, ['組み方：左に12の時刻を1行ずつ。各行に、待つ時間の長さの線と「約15分」の文字。右に、症状の4択と予約のボタン', '選ぶ：押した行だけ34pxの太字、線は太さ8pxにする', '先に置く物：息が苦しい・胸が強くいたい人への案内を、ボタンより上に出す', '色：地 #f3e6df、文字 #46142a、線 #c58f93、選んだ線とボタン #6a1f38。水色と赤は使わない', '文字：BIZ UDPGothic、本文17px以上、押す所は44px以上', '足りない時：直す所を1つだけ書く。終わりの文に、時刻・場所・持ち物を書く'], [['中身', KF]]),
  code:`<style>.s{ display:flex; align-items:center; gap:12px; width:100%; min-height:44px; border:0; background:none; font-size:19px; } .s i{ height:2px; background:#c58f93; } .s[aria-pressed=true]{ font-size:30px; font-weight:700; }</style>
<div id="list"></div><p id="msg"></p>
<script>
const slots = [['9:00', 45], ['10:00', 50], ['11:30', 15], ['15:00', 10], ['16:30', 50]];      // 時刻と、待つ分
list.innerHTML = slots.map(([t, m]) => '<button class="s" aria-pressed="false">' + t + '<i style="width:' + m * 4 + 'px"></i>約' + m + '分</button>').join('');
list.onclick = (e) => { const b = e.target.closest('.s'); if (!b) return; for (const x of list.children) x.setAttribute('aria-pressed', x === b); msg.textContent = b.textContent + '待つ目安です。'; };
</script>` });

/* ---------- 議事録 ---------- 1時間の話を、つまみでしぼると、決まった事だけが残る */
const GI = [['森', '今日は、秋の市の場所を決めます。', 1], ['林', '去年は川ぞいで、雨の時にぬかるみました。', 1], ['谷', '駅前の広場なら、屋根が半分あります。', 2], ['森', '広場を借りるには、市役所への届けが要りますね。', 2], ['林', '届けは、私が出します。10月2日までに。', 4], ['谷', 'お店の数は、30くらいでしょうか。', 1], ['森', '去年は26でした。通路が、せまかったです。', 1], ['林', '広場だと、24が無理のない数だと思います。', 2], ['森', 'では、24店にしましょう。', 3], ['谷', '私も、それで良いです。', 1], ['林', '音楽は、どうしますか。', 1], ['谷', '去年の吹奏楽は、お年寄りが喜んでいました。', 1], ['森', '音楽の話は、次の会で決めます。', 5], ['谷', '場所は、駅前の広場で決まりですね。', 3], ['森', 'はい。雨でも、やります。', 3], ['谷', 'お店へのお知らせは、私が10月9日までに送ります。', 4]];
const GK = ['', '', '', '決まった', '宿題', '次に決める'];
css('giji', `
& .w{ display:grid; grid-template-columns:240px minmax(0,1fr); gap:0 54px; padding:34px 44px 40px; min-height:620px; } & .sd{ display:flex; flex-direction:column; gap:22px; }
& .ln{ display:grid; grid-template-columns:2.2em minmax(0,1fr) auto; gap:0 14px; align-items:baseline; padding:3px 0; } & .ln > *{ min-width:0; } & .tg{ display:none; } & .ln.h .tg{ display:block; }
& input[type=range]{ width:100%; height:44px; accent-color:#1f6a44; } & button{ min-height:48px; padding:0 18px; background:none; border:1px solid currentColor; border-radius:0; color:inherit; cursor:pointer; } & .lv{ display:flex; justify-content:space-between; }
& :focus-visible{ outline:3px solid #1f6a44; outline-offset:2px; }
&.has-type{ font-family:"Zen Kaku Gothic Antique","Noto Sans JP",sans-serif; font-size:15px; } &.has-type .sd h3{ font-size:19px; font-weight:700; line-height:1.6; } &.has-type .ct{ font-size:84px; font-weight:300; line-height:1; letter-spacing:-.06em; } &.has-type .ct small{ font-size:15px; letter-spacing:0; font-weight:500; margin-left:.5em; } &.has-type .ln.g{ font-size:0; line-height:0; } &.has-type .ln.b .tx{ font-size:28px; font-weight:700; line-height:1.5; } &.has-type .tg{ font-size:13px; font-weight:700; }
& .ln.g{ height:7px; padding:0; overflow:hidden; } &:not(.has-type) .ln.g > *{ visibility:hidden; }
&.has-color{ background:#dfe5ea; color:#1c2730; } &.has-color .who{ color:#4f606d; } &.has-color .ln.g{ background:linear-gradient(#a9b6c0,#a9b6c0) 36px 3px / var(--l) 1px no-repeat; } &.has-color .tg{ color:#1f6a44; } &.has-color .ln.b .tx span{ background:linear-gradient(transparent 62%, #b9dfae 62% 94%, transparent 94%); } &.has-color .ln.h5 .tx span{ background:none; border-bottom:2px dashed #4f606d; } &.has-color .ln.h5 .tg{ color:#4f606d; } &.has-color .cp{ background:#1c2730; color:#f2f6f8; }
&.has-move .ln{ transition:height .4s cubic-bezier(.65,0,.35,1); } &.has-move .ln.b .tx span{ background-size:var(--mk,100%) 100%; background-repeat:no-repeat; animation:nx-giji .6s cubic-bezier(.2,.7,.1,1) backwards; } @keyframes nx-giji{ from{ background-size:0% 100%; } }
@container (max-width:599px){ & .w{ grid-template-columns:minmax(0,1fr); gap:22px; padding:20px 16px 26px; min-height:0; } &.has-type .ct{ font-size:60px; } &.has-type .ln.b .tx{ font-size:20px; } & .ln{ gap:0 8px; } & .ln.h{ grid-template-columns:2em minmax(0,1fr); } & .ln.h .tg{ grid-column:2; grid-row:1; } & .ln.h .tx{ grid-column:2; } }`);
const GF = [['話（だれ・言葉・大事さ）', GI.map(([w, t, k]) => `${w}：${t}（${k < 3 ? (k === 1 ? 'ふつうの話' : '理由になる話') : GK[k]}）`)], ['しぼり方', '全部／理由も残す／決まった事だけ、の3段'], ['ボタン', 'この形で写す']];
const giji = XS.item({ cls:'mx-x-nx-giji', name:'議事録：しぼると、1時間の話が、決まった事と宿題だけの紙になる', en:'Meeting Notes Condenser', head:['会議の記録', '話の全部から、決まった事だけを残す'], tags:['議事録', '文字だけ', '青灰', 'しぼる'],
  kata:['要点だけを別の紙に書かず、[[もとの話]]の中に残したまま、ほかを細い線にする。', '残す行には、[[決まった・宿題・次に決める]]のどれかを、必ず付ける。', '[[宿題]]には、人と日付を入れる。無い時は、無いと書く。'],
  desc:'話した事の全部を、消さずに持ったまま読みやすくする画面です。つまみを右へ動かすと、ふつうの話は細い線になり、<b>決まった事・宿題・次に決める事</b>だけが大きな字で残ります。線の長さは、もとの言葉の長さです。どこから決まったのかを、あとで確かめられます。残った行だけを写して、そのまま送れます。',
  html:`<div class="w"><div class="sd"><div data-box><h3>秋の市の準備会<br>9月18日　3人</h3></div><p class="ct" data-box><span class="n">16</span><small>行</small></p><div data-box><label>しぼる<input type="range" min="0" max="2" step="1" value="2" aria-label="しぼる強さ"></label><p class="lv"><span>全部</span><span>決まった事だけ</span></p></div><div data-box><button type="button" class="cp">この形で写す</button><p class="msg" role="status" style="min-height:3.4em;padding-top:8px"></p></div></div><div class="ls" data-box></div></div>`,
  build(S){ font('Zen+Kaku+Gothic+Antique:wght@300;500;700'); const D = S.data, r = S.$('input'), ls = S.$('.ls'), msg = S.$('.msg'); if (D.v == null) D.v = 2; ls.innerHTML = GI.map(([w, t, k]) => `<div class="ln ${k > 2 ? 'h h' + k : ''}" style="--l:${t.length * 13}px"><span class="who">${w}</span><span class="tx"><span>${t}</span></span><span class="tg">${GK[k]}</span></div>`).join(''); const L = [...ls.children];
    const paint = () => { let n = 0; L.forEach((e, i) => { const k = GI[i][2], keep = D.v === 0 || k > 2 || (D.v === 1 && k === 2); n += keep; e.classList.toggle('g', !keep); e.classList.toggle('b', D.v === 2 && k > 2); keep ? e.removeAttribute('aria-hidden') : e.setAttribute('aria-hidden', 'true'); }); r.value = D.v; r.setAttribute('aria-valuetext', ['全部', '理由も残す', '決まった事だけ'][D.v]); S.$('.n').textContent = n; D.n = n; };
    S.on(r, 'input', () => { D.v = +r.value; msg.textContent = ''; paint(); }); S.on('.cp', 'click', () => { const T = GI.filter((x) => D.v === 0 || x[2] > 2 || (D.v === 1 && x[2] === 2)).map((x) => (GK[x[2]] ? `【${GK[x[2]]}】` : '') + `${x[0]}：${x[1]}`).join('\n'); const ok = () => { msg.textContent = `${D.n}行を写しました。メールに貼れます。`; }, ng = () => { msg.textContent = '写せませんでした。右の文を選んで、写してください。'; }; try { navigator.clipboard.writeText(T).then(ok, ng); } catch (e){ ng(); } });
    S.play = () => { D.v = 0; paint(); let t = 0, d = 0; if (S.still || !S.has('move')){ D.v = 2; paint(); return; } S.tween(2.4, (k) => { const v = k < .45 ? 0 : k < .98 ? 1 : 2; if (v !== D.v){ D.v = v; paint(); } }, MX.ease.linear); }; paint(); },
  steps:[{ id:'frame', now:'左にしぼるつまみ、右に話の全部。行は消さない。', facts:GF, ask:'[[会議の記録]]を読む画面です。右に話した事を1行ずつ全部並べ、左に「しぼる」つまみ（3段）と、残った行の数を置いてください。しぼっても行は消さず、[[高さ7pxの線]]にします。まず、同じ大きさの文字だけで作ります。', mine:'話＝長い元の文（感想、日誌、相談の記録）。', uses:[['ui-components/input', 'スライダー', '3段だけの、しぼる強さです。', 'input'], ['meetings/start', '議事録・やること', '残す行の種類を、先に決めます。', '.ls']] },
    { id:'type', now:'決まった事は28px。残りは細い線。', ask:'書体は[[Zen Kaku Gothic Antique]]だけ。ふつうの行は15px、いちばんしぼった時に残る行は28pxの太字にしてください。左の行の数は84pxの細い字です。', mine:'残った数を、いちばん大きい数字にする。', uses:[['color-typography/typo', 'タイプスケール（文字サイズの段階）', '13・15・28・84pxの4段だけです。', '.ls'], ['ux-writing/basics', '拾い読み', '大きい行だけで、結論が分かります。', '.ls']] },
    { id:'color', now:'青灰の紙に、うすい緑の線引き。', ask:'地は[[青灰 #dfe5ea]]、文字は #1c2730。決まった事と宿題の行には、文字の下半分にうすい緑 #b9dfae の線引きを付けてください。「次に決める」は、線引きでなく点線にします。色だけでなく、種類の言葉も右に書きます。', mine:'線引きは1色。まだ決まらない物は、点線。', uses:[['web-design/text', 'マーカーを引く', '文字の下半分だけに、色を付けました。', '.ls'], ['accessibility/color', '色だけで伝えない', '種類を、言葉でも書きました。', '.ls']] },
    { id:'move', now:'話が細い線にたたまれ、緑の線が引かれる。', at:'.ls', show:(S) => S.play(), ask:'つまみを動かすと、残らない行が0.4秒で線にたたまれ、残った行に緑の線が[[左から右へ]]0.6秒で引かれるようにしてください。', mine:'たたむ→線を引く、の順に見せる。', tries:[['もう一度しぼる', (S) => S.play()]], uses:[['motion-signals/ui', '話していない間を折りたたむ録音', '要らない所を、消さずにたたむ考え方を借りました。', '.ls']] },
    { id:'done', now:'写せない時も、次の手を書く。', ask:'「この形で写す」は、いま見えている行だけを、[[種類の言葉]]を付けて写してください。写せたら行の数を、写せない時は代わりのやり方を書きます。線になった行は、読み上げから外します。', mine:'写した後に、どこへ貼るかまで書く。', changes:[['種類の言葉', '.tg', '決まった・宿題・次に決める']], uses:[['ui-components/display', 'コードブロック（コピー付き）', '見えている形のまま、写せます。', '.cp'], ['accessibility/aria', 'aria-hidden="true"', '線になった行を、読み上げから外します。', '.ls']] }],
  fixes:[['AIが書いた要約の文だけが出て、もとの話が無い。', '要約の文を新しく作らないでください。[[もとの話]]の行をそのまま使い、残さない行だけを高さ7pxの線にします。'], ['宿題に、人と日付が無い。', '宿題の行には、[[だれが・いつまでに]]を必ず入れてください。話に出ていない時は「日付なし」と書きます。']],
  recipe:[['たたんだ行', '高さ7px。線の長さは、文字数×13px'], ['残る行', '28px・太字、うすい緑 #b9dfae の線引き'], ['動き', 'たたむ0.4秒、線引き0.6秒'], ['色', '#dfe5ea・#1c2730・#1f6a44']], reduce:'たたむ動きと線引きは無く、すぐ終わりの形になります。',
  prompt:P('[[会議の記録]]から、決まった事だけを読める画面を作ってください。' + SMALL, ['組み方：左に題・残った行の数（84px）・しぼるつまみ・写すボタン。右に話の全部を1行ずつ', 'しぼり方：全部／理由も残す／決まった事だけ、の3段。残さない行は消さず、高さ7pxの線にする。線の長さは文字数で決める', '残る行：28pxの太字。決まった・宿題・次に決める、の言葉を右に付ける', '色：地 #dfe5ea、文字 #1c2730、線引き #b9dfae。まだ決まらない行は点線', '守る事：言葉を作り足さない。宿題には、人と日付を入れる'], [['中身', GF]]),
  code:`<style>.g{ height:7px; overflow:hidden; color:transparent; background:linear-gradient(#a9b6c0,#a9b6c0) 0 3px/60% 1px no-repeat; } .h{ font-size:24px; font-weight:700; }</style>
<label>しぼる <input id="v" type="range" min="0" max="1" value="1"></label><div id="ls"></div>
<script>
const talk = [['去年は川ぞいで、雨の時にぬかるみました。', 0], ['場所は、駅前の広場で決まりですね。', 1], ['お店の数は、30くらいでしょうか。', 0], ['では、24店にしましょう。', 1]];   // 言葉と、決まった事か
ls.innerHTML = talk.map(([t]) => '<p>' + t + '</p>').join('');
v.oninput = () => talk.forEach(([, done], i) => { ls.children[i].className = v.value === '0' ? '' : done ? 'h' : 'g'; }); v.oninput();
</script>` });

/* ---------- 天気と服 ---------- 気温の線に、着る物の境目を重ねる */
const KION = [4, 4, 3, 3, 2, 2, 3, 5, 8, 11, 14, 16, 18, 19, 19, 18, 15, 12, 10, 9, 8, 7, 6, 5];
const FUKU = [[7, '厚いコート', 'マフラーも'], [12, 'うすいコート', '前をあけて'], [16, '毛糸の上着', 'ぬいで持てる物'], [40, 'シャツ1枚', '上着は手に']];
css('fuku', `
& .w{ position:relative; padding:28px 40px 30px; } & .top{ display:flex; justify-content:space-between; align-items:flex-end; gap:10px 40px; flex-wrap:wrap; } & .g{ position:relative; margin-top:10px; } & svg{ display:block; width:100%; height:300px; overflow:visible; } & .ctl{ display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:4px 40px; padding-top:8px; } & .ctl label{ display:grid; grid-template-columns:auto minmax(0,1fr) auto; gap:12px; align-items:center; } & input{ height:44px; width:100%; accent-color:#17324d; }
& .ax{ fill:none; stroke:currentColor; stroke-width:1; stroke-opacity:.32; } & .cv{ fill:none; stroke:currentColor; stroke-width:2.5; } & .nw{ stroke:currentColor; stroke-width:1.5; } & svg text{ font-size:13px; fill:currentColor; }
& :focus-visible{ outline:3px solid #17324d; outline-offset:2px; }
&.has-type{ font-family:"Murecho",sans-serif; font-size:15px; } &.has-type .dg{ font-size:clamp(84px,17cqw,164px); font-weight:200; line-height:.9; letter-spacing:-.07em; } &.has-type .dg small{ font-size:.26em; letter-spacing:0; } &.has-type .wr h3{ font-size:clamp(30px,5.4cqw,54px); font-weight:600; line-height:1.15; letter-spacing:-.03em; } &.has-type .tm{ font-size:17px; font-weight:600; } &.has-type .ctl output{ font-weight:600; min-width:5.2em; font-variant-numeric:tabular-nums; }
&.has-color{ background:#dbe7ee; color:#17324d; } & .bg{ position:absolute; inset:0; opacity:0; } &.has-color .bg{ opacity:var(--wm,0); background:linear-gradient(#f6d6b4,#f3c39a); } & .w > :not(.bg){ position:relative; }
&.has-move .bg{ transition:opacity .5s; } @container (max-width:599px){ & .w{ padding:18px 16px 24px; } & svg{ height:220px; } & .ctl{ grid-template-columns:minmax(0,1fr); } & .wr{ width:100%; } }`);
const FF = [['気温（0時から1時間ごと）', KION.join('・') + '度'], ['着る物の境目', FUKU.map(([m, n, h], i) => `${i ? FUKU[i - 1][0] + '度から' : ''}${m > 30 ? '' : m + '度まで'}：${n}（${h}）`)], ['寒がりのつまみ', '−3〜＋3度。寒がりの人は、境目を高いほうへ動かす'], ['注意の文', '着る物の境目は、この見本の目安']];
const fuku = XS.item({ cls:'mx-x-nx-fuku', name:'天気と服：気温の線に着る物の境目を重ね、何時に何をぬぐかが分かる', en:'What to Wear by Hour', head:['今日、何を着る', '時刻を動かして、着る物を見る'], tags:['天気', '折れ線', '淡い水色', '数字'],
  kata:['[[気温]]の数字でなく、それで[[何をするか]]を大きく書く。', '線のグラフには、[[行動が変わる境目]]だけを横線で入れる。', '人によってちがう所は、[[自分に合わせるつまみ]]を1つだけ置く。'],
  desc:'「最高19度」と言われても、何を着ればよいかは決まりません。1日の気温の線に、着る物が変わる境目を重ねました。時刻を動かすと、その時の服が大きな字で出て、地の色が寒い水色から暖かい杏色へ変わります。寒がりの人は、つまみで境目を動かせます。境目の温度は、この見本の目安です。',
  html:`<div class="w"><div class="bg" aria-hidden="true"></div><div class="top"><div data-box><p class="tm"></p><p class="dg"><span class="d"></span><small>度</small></p></div><div class="wr" data-box role="status"><h3></h3><p class="hn"></p></div></div><div class="g" data-box><svg role="img" aria-label="1日の気温の線。朝5時が2度でいちばん低く、13時と14時が19度でいちばん高い"></svg></div><div class="ctl" data-box><label><span>時刻</span><input class="t" type="range" min="0" max="23" step="1"><output class="to"></output></label><label><span>寒がり</span><input class="c" type="range" min="-3" max="3" step="1"><output class="co"></output></label></div></div>`,
  build(S){ font('Murecho:wght@200;400;600'); const D = S.data; if (D.t == null){ D.t = 8; D.c = 0; } const sv = S.$('svg'), W = Math.max(280, sv.clientWidth || S.w - (S.nar ? 32 : 80)), H = S.nar ? 220 : 300; sv.setAttribute('viewBox', `0 0 ${W} ${H}`); const L = 34, X = (t) => L + t / 23 * (W - L - 8), Y = (d) => H - 30 - d / 22 * (H - 56), p = KION.map((d, t) => [X(t), Y(d)]);
    const path = 'M' + p.map(([x, y], i) => { if (!i) return `${x} ${y}`; const [a, b] = p[i - 1], m = (a + x) / 2; return `C${m} ${b} ${m} ${y} ${x} ${y}`; }).join(' ');
    const paint = () => { const d = KION[D.t], f = FUKU.find(([m]) => d <= m + D.c) || FUKU[3], [n, h] = [f[1], f[2]]; sv.innerHTML = [0, 6, 12, 18, 23].map((t) => `<text x="${X(t)}" y="${H - 6}" text-anchor="${t === 23 ? 'end' : 'middle'}">${t}時</text>`).join('') + FUKU.slice(0, 3).map(([m, , ], i) => { const y = Y(m + D.c); return `<path class="ax" d="M${L} ${y}H${W - 8}"/><text x="${L}" y="${y - 6}">${FUKU[i + 1][1]}</text><text x="0" y="${y + 4}">${m + D.c}度</text>`; }).join('') + `<path class="cv" d="${path}"/><path class="nw" d="M${X(D.t)} ${Y(d)}V${H - 24}"/><circle cx="${X(D.t)}" cy="${Y(d)}" r="7" fill="currentColor"/>`;
      S.$('.tm').textContent = `${D.t}時の気温`; S.$('.d').textContent = d; S.$('.wr h3').textContent = n; const nx = KION.findIndex((q, t) => t > D.t && (FUKU.find(([m]) => q <= m + D.c) || FUKU[3])[1] !== n); S.$('.hn').textContent = h + (nx > 0 ? `。${nx}時から「${(FUKU.find(([m]) => KION[nx] <= m + D.c) || FUKU[3])[1]}」` : '。夜まで、このまま'); S.$('.w').style.setProperty('--wm', clamp((d - 4) / 15).toFixed(2));
      S.$('.t').value = D.t; S.$('.c').value = D.c; S.$('.to').textContent = D.t + '時'; S.$('.co').textContent = D.c ? (D.c > 0 ? `＋${D.c}度` : `−${-D.c}度`) : 'ふつう'; S.$('.t').setAttribute('aria-valuetext', `${D.t}時、${d}度、${n}`); };
    S.on('.t', 'input', (e) => { D.t = +e.target.value; paint(); }); S.on('.c', 'input', (e) => { D.c = +e.target.value; paint(); }); S.play = () => S.tween(3, (k) => { const t = Math.round(lerp(6, 14, k)); if (t !== D.t || k === 1){ D.t = t; paint(); } }, MX.ease.linear); paint(); },
  steps:[{ id:'frame', now:'上に気温と服、下に1日の線。つまみは2つ。', facts:FF, ask:'[[今日の気温から、着る物を決める]]画面です。上に、選んだ時刻の気温と着る物。下に、1日の気温の折れ線を置き、着る物が変わる[[境目の温度]]に横線を引いてください。つまみは「時刻」と「寒がり」の2つ。まず線と14pxの文字だけで作ります。', mine:'着る物＝数字から決まる行動（水をやる、窓をあける、傘を持つ）。', uses:[['dataviz/choose', '折れ線グラフ', '1日の気温の上がり下がりを見せます。', '.g'], ['dataviz/basic', '直接ラベル', '境目の線の上に、服の名前を書きました。', '.g']] },
    { id:'type', now:'気温は164pxの細い字。服は54pxの太い字。', ask:'書体は[[Murecho]]だけ。気温は84〜164px・太さ200、着る物は30〜54px・太さ600にしてください。細い数字と太い言葉で、役目を分けます。', mine:'数字は細く大きく、行動は太く。', uses:[['color-typography/typo', '可変フォント', '同じ書体の、200と600だけを使います。', '.dg'], ['color-typography/jpfont', 'Murecho', '細くしても、数字の形がくずれません。', '.dg']] },
    { id:'color', now:'寒い時は水色、暖かい時は杏色の地。', ask:'文字と線は[[紺 #17324d]]の1色。地は、寒い時に淡い水色 #dbe7ee、暖かい時に杏色 #f3c39a へ、気温に合わせて変えてください。境目の線は1px、気温の線は2.5pxです。', mine:'地の色そのものを、値の目盛りにする。', uses:[['dataviz/rules', '飾りを減らす', '線は、気温と境目だけです。', '.g'], ['color-typography/theory', '色が与える印象', '寒い・暖かいを、地の色で感じさせます。', '.w']] },
    { id:'move', now:'朝から昼へ、地の色と服が変わっていく。', at:'.g', show:(S) => S.play(), ask:'時刻が進むと、気温の点が線の上を動き、地の色が0.5秒で変わるようにしてください。着る物の言葉は、[[境目を越えた時だけ]]替えます。', mine:'言葉が替わる瞬間を、いちばん目立たせる。', tries:[['6時から14時へ', (S) => S.play()]], uses:[['motion-math/ui', '範囲を変換する（map）', '4〜19度を、地の色の0〜1に直しました。', '.w']] },
    { id:'done', now:'次に着る物が変わる時刻まで、先に言う。', ask:'着る物の下に、[[次に変わる時刻と服]]を1文で書いてください。「寒がり」のつまみで、境目の線を上下に動かします。グラフの内容は、読み上げ用の文でも伝えます。', mine:'次に何が起きるかを、いつも1文で。', changes:[['次に変わる時刻', '.hn', '先に知らせる'], ['寒がりのつまみ', '.co', '境目が動く']], tries:[['寒がりにする', (S) => { S.$('.c').value = 3; S.$('.c').dispatchEvent(new Event('input')); }, '.g']], uses:[['ux-writing/basics', '役に立つ', '気温でなく、することを書きます。', '.wr']] }],
  fixes:[['晴れや雨の絵のマークが並び、着る物が小さい。', 'マークを消し、[[着る物の名前]]を54pxの太い字にしてください。気温は、細い字で上に置きます。'], ['グラフの目盛りの線が多くて、境目が分からない。', '目盛りの線を全部消し、[[着る物が変わる温度]]の3本だけを横線にして、線の上に服の名前を書いてください。']],
  recipe:[['気温の字', '84〜164px・太さ200'], ['着る物の字', '30〜54px・太さ600'], ['境目', '7・12・16度（目安）。つまみで±3度'], ['地の色', '4度で #dbe7ee、19度で杏色']], reduce:'地の色は、すぐ替わります。',
  prompt:P('[[今日の気温から、着る物を決める]]画面を作ってください。' + SMALL, ['組み方：上に気温（細い字、最大164px）と着る物（太い字、最大54px）。下に1日の折れ線と、つまみ2つ', 'グラフ：横線は、着る物が変わる3つの温度だけ。線の上に服の名前を直接書く', '色：文字と線は #17324d。地は、寒いほど #dbe7ee、暖かいほど #f3c39a', '文：次に着る物が変わる時刻を、先に1文で知らせる', 'つまみ：「寒がり」で、境目を±3度動かす。目安だと書く'], [['中身', FF]]),
  code:`<style>body{ background:#dbe7ee; color:#17324d; font-family:sans-serif; } #d{ font:200 110px/1 sans-serif; } #f{ font-size:44px; font-weight:700; }</style>
<p id="d"></p><p id="f"></p><input id="t" type="range" min="0" max="23" value="8">
<script>
const temp = [4,4,3,3,2,2,3,5,8,11,14,16,18,19,19,18,15,12,10,9,8,7,6,5];                       // 1時間ごと
const wear = [[7, '厚いコート'], [12, 'うすいコート'], [16, '毛糸の上着'], [99, 'シャツ1枚']];      // この温度まで、これを着る
t.oninput = () => { const v = temp[t.value]; d.textContent = t.value + '時 ' + v + '度'; f.textContent = wear.find(([m]) => v <= m)[1]; }; t.oninput();
</script>` });

/* ---------- 入れる ---------- 節に足し、タブの先頭の「題だけの一覧」にも、足した分のボタンを付ける */
function put(id, title, items){
  const t = TABS.find((x) => x.id === id), top = t && t.sections[0], bare = (s) => String(s).replace(/<[^>]+>/g, '');
  if (t && t.sections.some((s) => s.items && (s.title || '') === title)) NX.into(id, title, items); else NX.add(id, { title, layout:'cards lg', items });
  if (!top || !top.custom) return; const was = top.custom;
  top.custom = (el) => { was(el); const box = el.querySelector('.xs-index'); if (box) items.forEach((it) => box.append(VD.h('button', { type:'button', onclick:() => { const a = [...el.closest('.panel').querySelectorAll('.item')].find((x) => x.querySelector('h4').textContent.includes(bare(it.name))); if (a) a.scrollIntoView({ block:'start', behavior:MX.still() ? 'auto' : 'smooth' }); } }, bare(it.name).split('：')[0]))); };
}
put('work', '', [bill]);
put('read', '', [ban]);
put('shop', '来る前に、決まる', [hatake, shin]);
put('app', '書きとめて、決める道具', [giji]);
put('data', '', [fuku]);
put('site', 'さがすページ', [hon]);
})();
