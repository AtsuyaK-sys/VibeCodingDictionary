/* Webデザイン・アニメーション辞典 — あとから足した項目：ローディング・レイアウト（data/web-design-core.js の型で書く） */
(function(){
const SEEN = '2026年12月28日';   // 出典を確かめた日

WD.add('loading', { title:'待つ間と、画面が替わる時に', note:'待たせる時間を不安にさせず、次の画面へ気持ちよくつなぐ見せ方です。どれも、終わった後・失敗した時・途中でやめた時まで動きます。', items:[

/* ---------- 1. ブラーアップ ---------- */
WD.item({
  cls:'wd-blurup', name:'ぼやけた写真が、はっきりする（ブラーアップ）', en:'blur-up image placeholder', tags:['写真','待ち時間'], hint:'2つを比べる',
  desc:'とても小さい写真を引きのばして<b>先にぼんやり出し、本物が届いたら、はっきりさせる</b>。白い空き地のまま待たせず、どんな写真かが先に伝わる。写真が主役の宿や作品のページに。',
  prompt:'宿のトップの大きな写真を、ブラーアップで読みこんで。横20pxに縮めた写真を引きのばして blur(14px) でぼかして先に出し、本物の読みこみが終わったら0.7秒ではっきりさせて。写真の上の文字は、はじめから読めるように。写真の場所の高さは先に決めて、ガタッと動かないようにして。',
  html:`
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <linearGradient id="wd-blurup-sky" x2="0" y2="1"><stop stop-color="#1c4860"/><stop offset=".5" stop-color="#6f8d92"/><stop offset=".8" stop-color="#f0a868"/><stop offset="1" stop-color="#ffdc9f"/></linearGradient>
      <symbol id="wd-blurup-photo" viewBox="0 0 520 190" preserveAspectRatio="xMidYMid slice">
        <path fill="url(#wd-blurup-sky)" d="M0 0h520v104H0z"/>
        <path fill="#f7c48b" opacity=".7" d="M40 62q60-9 128-3 42 3 92-4-40 14-96 12-70-2-124-5zM300 44q50-8 110-2-50 9-110 2z"/>
        <circle cx="196" cy="94" r="15" fill="#fff4d6"/>
        <path fill="#1d4a5e" d="M0 100h520v90H0z"/>
        <path fill="#ffcf8c" d="M178 102h36v2h-36zM170 107h50v2h-50zM182 112h30v2h-30z"/>
        <path fill="#fff2cf" opacity=".28" d="M340 27-10-8v46z"/>
        <path fill="#0d1f28" d="M520 190H0v-66q50-8 96-4 60 8 110-2 40-6 74-14 40-14 92-14 74-2 148-4z"/>
        <path fill="#f8f1e4" d="M331 92l4-54h16l4 54z"/><path fill="#cdbfae" d="M345 38h6l4 54h-8z"/><path fill="#b8402e" d="M333.5 58h19l1 14h-21z"/>
        <path fill="#0d1f28" d="M330 34h26v5h-26z"/><path fill="#ffe69a" d="M336 22h14v12h-14z"/><path fill="#b8402e" d="M333 22l10-10 10 10z"/>
        <path fill="#e9dfd0" d="M362 76h28v16h-28z"/><path fill="#0d1f28" d="M358 77l18-12 18 12z"/><path fill="#ffe69a" d="M367 81h6v7h-6zM379 81h6v7h-6z"/>
      </symbol>
    </svg>
    <div class="photo">
      <svg class="tiny" aria-hidden="true"><use href="#wd-blurup-photo"/></svg>
      <svg class="full" role="img" aria-label="夕焼けの岬に立つ灯台"><use href="#wd-blurup-photo"/></svg>
      <h5>岬の宿 汐見</h5>
      <p>灯台の見える部屋　1泊 18,600円から</p>
    </div>
    <div class="pick">
      <button type="button" value="blur">ぼかしを先に</button>
      <button type="button" value="blank">何も出さない</button>
    </div>`,
  css:`
    .wd-blurup{ --shore:#0d1f28; --sun:#f3ad66; --wait:#aeb8bb; display:grid; grid-template-rows:1fr 48px; background:#fff; color:var(--shore); }
    .wd-blurup .photo{ position:relative; overflow:hidden; background:var(--shore); }
    .wd-blurup .blank:not(.ready){ background:var(--wait); }
    .wd-blurup .photo svg{ position:absolute; inset:0; width:100%; height:100%; opacity:0; }

    /* ここが主役：小さい写真は、ぼかして先に出す。本物が届いたら（ready）、はっきりさせる */
    .wd-blurup .blur .tiny{ opacity:1; filter:blur(14px); transform:scale(1.15); }
    .wd-blurup .ready .full{ opacity:1; }
    .wd-blurup .blur.ready .tiny{ filter:none; transform:none; }
    .wd-blurup .blur.ready svg{ transition:opacity .7s, filter .7s, transform .7s; }

    .wd-blurup h5, .wd-blurup p{ position:absolute; left:18px; margin:0; color:#fff; }
    .wd-blurup h5{ bottom:36px; font:600 24px/1.3 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.08em; }
    .wd-blurup p{ bottom:13px; font-size:12.5px; line-height:1.5; }
    .wd-blurup .blank:not(.ready) :is(h5, p){ color:var(--shore); }
    .wd-blurup .pick{ display:grid; grid-template-columns:1fr 1fr; }
    .wd-blurup button{ border:0; background:none; font-size:13.5px; font-weight:700; cursor:pointer; }
    .wd-blurup button[aria-pressed=true]{ background:var(--sun); }
    .wd-blurup button:focus-visible{ outline:3px solid var(--shore); outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .wd-blurup .blur.ready svg{ transition:none; } }`,
  js:(root) => {
    const photo = root.querySelector('.photo'), buttons = [...root.querySelectorAll('button')];
    let wait;
    const load = async (b) => {
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      wait?.cancel();
      photo.className = `photo ${b.value}`;
      // 見本なので、1.3秒で届いたことにする。本物では、ここで await img.decode() を待つ
      wait = photo.animate([], 1300);
      try { await wait.finished; } catch { return; }   // 途中で押し直した時は、ここで終わる
      photo.classList.add('ready');
    };
    buttons.forEach((b) => b.addEventListener('click', () => load(b)));
    load(buttons[0]);
  },
}),

/* ---------- 2. いま何をしているか ---------- */
WD.item({
  cls:'wd-tell', name:'いま何をしているかを言う待ち画面', en:'loading screen with status messages', tags:['検索中','進み具合'], hint:'途中でやめる',
  desc:'「読みこみ中」の代わりに、<b>いましている仕事を1つずつ言葉で出す</b>。数秒かかる検索・見積もり・AIの作業でも、止まっていないと分かり、待ちやすい。やめるボタンも置いておく。',
  prompt:'フェリーの空席検索の待ち画面を作って。「時刻表を読んでいます」「車を載せられる便にしぼっています」「運賃を計算しています」と、いまの作業を大きな字で順に出し、進み具合に合わせて船が港から島へ進むようにして。1つの文は1秒以上見せて、途中でやめるボタンも付けて。終わったら便の時刻を出して。',
  html:`
    <header><b>凪島フェリー</b><span>3月20日（土）　車1台</span></header>
    <p class="now" role="status"></p>
    <svg class="isle" viewBox="0 0 92 46" aria-hidden="true"><path fill="#3f8a5a" d="M0 46Q14 22 32 20 44 2 60 8q14 6 20 20 8 4 12 18z"/><path fill="#fff" d="M30 36h11v10H30zM47 32h10v14H47z"/><path fill="#e2452c" d="M28 36l7.5-7 7.5 7zM45 32l7-7 7 7z"/></svg>
    <div class="lane"><svg class="ship" viewBox="0 0 92 50" aria-hidden="true">
      <path fill="#e2452c" d="M36 4h11v12H36z"/><path fill="#12263f" d="M36 2h11v4H36z"/><path fill="#fff" d="M24 14h38v8H24zM14 21h58v11H14z"/>
      <path fill="#12263f" d="M28 16h5v4h-5zM36 16h5v4h-5zM44 16h5v4h-5zM52 16h5v4h-5zM19 24h5v4h-5zM28 24h5v4h-5zM37 24h5v4h-5zM46 24h5v4h-5zM55 24h5v4h-5zM2 31h88q-4 13-10 17H11Q5 42 2 31z"/><path fill="#fff" d="M4 36h84l-1 3H5z"/></svg></div>
    <div class="sea">
      <button class="stop" type="button">やめる</button>
      <div class="times" hidden><button type="button">8:10</button><button type="button">10:40</button><button type="button">14:05</button><button class="again" type="button">さがし直す</button></div>
    </div>`,
  css:`
    .wd-tell{ --sky:#cfe6f1; --sea:#0a5a9c; --ink:#12263f; background:var(--sky); color:var(--ink); }
    .wd-tell header{ display:flex; justify-content:space-between; align-items:center; height:36px; padding:0 14px; background:#fff; font-size:12.5px; }
    .wd-tell header b{ font-size:14px; }
    .wd-tell .now{ margin:9px 14px 0; font-size:21.5px; font-weight:900; line-height:1.32; letter-spacing:.02em; white-space:pre-line; }

    .wd-tell .lane{ position:absolute; z-index:1; left:10px; bottom:76px; }
    .wd-tell .ship{ display:block; width:92px; height:50px; transform-origin:50% 90%; }
    .wd-tell .busy .ship{ animation:wd-tell-sway 1.8s ease-in-out infinite alternate; }

    .wd-tell .isle{ position:absolute; right:0; bottom:82px; width:92px; height:46px; }
    .wd-tell .sea{ position:absolute; z-index:2; inset:auto 0 0; height:76px; padding:20px 14px 0; background:var(--sea); }
    .wd-tell .sea::before{ content:""; position:absolute; left:0; right:0; top:-9px; height:10px; background:radial-gradient(circle at 12px -3px, transparent 11px, var(--sea) 11.5px) 0 0 / 24px 10px; }
    .wd-tell button{ min-height:44px; padding:0 14px; border:2px solid #fff; border-radius:4px; background:none; color:#fff; font-size:14px; font-weight:700; cursor:pointer; }
    .wd-tell .times{ display:grid; grid-template-columns:repeat(3, 1fr) auto; gap:6px; }
    .wd-tell .times[hidden], .wd-tell .stop[hidden]{ display:none; }
    .wd-tell .times button{ padding:0 4px; font-size:16px; font-variant-numeric:tabular-nums; background:#fff; color:var(--ink); }
    .wd-tell .times button[aria-pressed=true]{ background:#ffd24a; border-color:#ffd24a; }
    .wd-tell .times .again{ padding:0 6px; font-size:12.5px; background:none; color:#fff; }
    .wd-tell button:focus-visible{ outline:3px solid #ffd24a; outline-offset:2px; }
    @keyframes wd-tell-sway{ from{ transform:rotate(-1.5deg); } to{ transform:rotate(1.5deg) translateY(2px); } }
    @media (prefers-reduced-motion:reduce){ .wd-tell .busy .ship{ animation:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), now = $('.now'), lane = $('.lane'), stop = $('.stop'), times = $('.times');
    // ここが主役：いましている仕事の言葉と、終わった時の進み具合（0〜1）と、かかる時間。本物では、仕事が1つ終わるたびに次の文を出す
    const steps = [['時刻表を\n読んでいます', .3, 1200], ['車を載せられる便に\nしぼっています', .7, 1500], ['運賃を\n計算しています', 1, 1200]];
    const at = (p) => `translateX(calc((100cqw - 170px) * ${p}))`;   // 港から島までの道のりを、p だけ進んだ所
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let run = 0, sail;
    const say = (text) => {
      now.textContent = text;
      if (!still) now.animate([{ opacity:0, transform:'translateY(8px)' }, { opacity:1, transform:'none' }], { duration:250, easing:'ease-out' });
    };
    const search = async () => {
      const id = ++run; let from = 0;
      times.hidden = true; stop.hidden = false; stop.textContent = 'やめる'; lane.classList.add('busy');
      times.querySelectorAll('[aria-pressed]').forEach((b) => b.removeAttribute('aria-pressed'));
      for (const [text, to, ms] of steps){
        say(text);
        sail = lane.animate([{ transform:at(still ? to : from) }, { transform:at(to) }], { duration:ms, easing:'ease-in-out', fill:'forwards' });
        await sail.finished.catch(() => 0);
        if (id !== run) return;   // やめた時、さがし直した時
        from = to;
      }
      lane.classList.remove('busy'); stop.hidden = true; times.hidden = false;
      say('3便\n見つかりました');
    };
    stop.addEventListener('click', () => {
      if (!lane.classList.contains('busy')) return search();
      run++; sail.pause(); lane.classList.remove('busy'); stop.textContent = 'もう一度さがす'; say('さがすのを\nやめました');
    });
    times.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.className === 'again') return search();
      times.querySelectorAll('button:not(.again)').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      say(`${b.textContent}の便を\n選びました`);
    });
    search();
    return () => { run++; };
  },
}),

/* ---------- 3. 少しずつ書かれる返事 ---------- */
WD.item({
  cls:'wd-stream', name:'返事が少しずつ書かれる（ストリーミング表示）', en:'streaming text response', tags:['AIの返事','チャット'], hint:'止める・続ける',
  desc:'AIの返事を、全部できるまで待たせず、<b>届いた言葉から順に出す</b>。すぐ読み始められ、思っていたのと違えば途中で止められる。読み返している間は、勝手に下へ動かさない。',
  prompt:'AIの返事を、届いた言葉から順に画面に出して。言葉ごとに0.2秒でふわっと現れ、書いている場所に小さな四角の目印を付けて。いちばん下を見ている時だけ自動で下へ送り、上に戻って読んでいる時は動かさないで。書いている間は「止める」ボタン、止めたら「続きを書く」、終わったら「書き直す」にして。',
  html:`
    <p class="ask">店番を集める文を書いて</p>
    <div class="paper" tabindex="0" role="region" aria-label="書かれたお知らせ"></div>
    <div class="bar"><span role="status"></span><button type="button">止める</button></div>`,
  css:`
    .wd-stream{ --board:#2f6240; --ink:#20281f; --mark:#ef8b1d; padding:12px 14px; background:var(--board); color:var(--ink); }
    .wd-stream .ask{ margin:0 0 15px; color:#fff; font-size:13.5px; font-weight:700; line-height:1.5; }
    .wd-stream .ask::before{ content:"たのんだ事"; margin-right:10px; padding-right:10px; border-right:1px solid #9dbba5; font-size:12px; font-weight:400; }
    .wd-stream .paper{ height:128px; padding:3px 16px 10px; overflow-y:auto; border-top:14px solid #fff; background:#fff; font-size:14.5px; line-height:1.8; }
    .wd-stream .paper h6{ margin:0 0 4px; font-size:19px; font-weight:900; line-height:1.5; }
    .wd-stream .paper p{ margin:0 0 4px; }

    /* ここが主役：届いた言葉を1つずつ足し、それぞれを短くふわっと出す。.here は、いま書いている場所の目印 */
    .wd-stream .paper span{ animation:wd-stream-in .22s ease-out; }
    .wd-stream .here::after{ content:""; display:inline-block; width:9px; height:1.05em; margin-left:3px; vertical-align:-.16em; background:var(--mark); }

    /* 回覧板の金具 */
    .wd-stream::before{ content:""; position:absolute; z-index:1; left:50%; top:37px; width:84px; height:22px; margin-left:-42px; border-radius:4px 4px 2px 2px; background:linear-gradient(#e3e6e8 30%, #9aa2a7); box-shadow:inset 0 -5px 0 #7d868c; }
    .wd-stream .bar{ display:flex; justify-content:space-between; align-items:center; margin-top:6px; color:#fff; font-size:13px; }
    .wd-stream button{ min-width:116px; min-height:44px; padding:0 14px; border:0; border-radius:3px; background:#fff; color:var(--ink); font-size:14px; font-weight:700; cursor:pointer; }
    .wd-stream button:focus-visible, .wd-stream .paper:focus-visible{ outline:3px solid var(--mark); outline-offset:2px; }
    @keyframes wd-stream-in{ from{ opacity:0; } }
    @media (prefers-reduced-motion:reduce){ .wd-stream .paper span{ animation:none; } }`,
  js:(root) => {
    const paper = root.querySelector('.paper'), button = root.querySelector('button'), state = root.querySelector('.bar span');
    const replies = [
      [['h6', '夏まつりの店番、募集'], ['p', '8月7日（土）の夏まつりで、輪投げの店番をしてくださる方を探しています。'], ['p', '時間は、午後3時から6時まで。途中の交代も大丈夫です。'], ['p', '集会所の箱に、名前を書いて入れてください。']],
      [['h6', '輪投げの係、やりませんか'], ['p', '景品を渡して、いっしょに喜ぶ係です。8月7日（土）午後3時から。'], ['p', '1時間だけでも助かります。集会所の箱に、名前をどうぞ。']],
    ];
    const words = (text) => [...new Intl.Segmenter('ja', { granularity:'word' }).segment(text)].map((s) => s.segment);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let n = 0, queue = [], writing = false, turn = 0;

    const write = async () => {
      const id = ++turn; writing = true; button.textContent = '止める'; state.textContent = '書いています';
      while (queue.length && id === turn){
        const [tag, word, first] = queue.shift();
        const low = paper.scrollHeight - paper.scrollTop - paper.clientHeight < 30;   // いちばん下を見ているか
        if (first){ paper.querySelector('.here')?.classList.remove('here'); paper.append(document.createElement(tag)); paper.lastChild.className = 'here'; }
        const span = document.createElement('span'); span.textContent = word; paper.lastChild.append(span);
        if (low && !still) paper.scrollTop = paper.scrollHeight;
        // 見本なので、0.09秒ごとに次の言葉が届くことにする
        if (!still) await paper.animate([], 90).finished;
      }
      if (id !== turn) return;   // 途中で止めた時
      writing = false; button.textContent = '書き直す'; state.textContent = '書き終わりました';
      paper.querySelector('.here')?.classList.remove('here');
    };
    const start = () => {
      paper.replaceChildren();
      queue = replies[n++ % replies.length].flatMap(([tag, text]) => words(text).map((w, i) => [tag, w, i === 0]));
      write();
    };
    button.addEventListener('click', () => {
      if (writing){ turn++; writing = false; button.textContent = '続きを書く'; state.textContent = '止めました'; }
      else if (queue.length) write(); else start();
    });
    start();
    return () => { turn++; };
  },
  source:[['Web Platform Status（Intl.Segmenter）', 'https://webstatus.dev/features/intl-segmenter'], ['MDN Intl.Segmenter', 'https://developer.mozilla.org/ja/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter']], checked:SEEN,
  meta:[['使えるブラウザ', '文を言葉ごとに分ける Intl.Segmenter は、2024年4月から、主なブラウザの全部で使える']],
}),

/* ---------- 4. ロゴがヘッダーへ収まる ---------- */
WD.item({
  cls:'wd-splash', name:'はじめに大きく出たロゴが、ヘッダーへ収まる', en:'splash logo to header transition', tags:['オープニング','店の顔'], hint:'押すと、とばせる',
  desc:'開いた時に<b>店のロゴを画面いっぱいに見せ、そのまま小さくしてヘッダーの定位置へ</b>送る。ロゴが同じ物だと分かるので、名前がおぼえられる。長いとじゃまになる。2秒までにして、押せばとばせるように。',
  prompt:'銭湯のサイトを開いた時、青緑の画面の中央にロゴを大きく出して、1秒見せたら、0.9秒で縮みながら左上のヘッダーの位置へ動かして。青緑の地も一緒に上へ縮んで、そのままヘッダーになるように。ロゴは1つの要素を transform で動かして、画面を押したらすぐ終わらせて。同じ人には1回だけ見せて。',
  html:`
    <div class="cover"></div>
    <header><b class="logo"><i>ゆ</i>月の湯</b><span>12月22日（水）</span></header>
    <main>
      <svg viewBox="0 0 520 104" preserveAspectRatio="xMidYMid slice" role="img" aria-label="富士山のタイル絵">
        <path fill="#bfe4e6" d="M0 0h520v104H0z"/><path fill="#fff" d="M128 36q10-12 26-6 12-10 26 2 12-2 16 8h-68zM326 26q10-10 24-4 14-8 26 4 12-2 16 8h-66z"/>
        <path fill="#2c6b94" d="M70 86Q190 62 238 14q6-4 12 0 6 4 12 1 7-5 14 0 50 48 174 71z"/><clipPath id="wd-splash-fuji"><path d="M70 86Q190 62 238 14q6-4 12 0 6 4 12 1 7-5 14 0 50 48 174 71z"/></clipPath>
        <path clip-path="url(#wd-splash-fuji)" fill="#fff" d="M180 0h160v46l-16-8-10 12-14-10-12 14-14-12-12 12-14-14-14 10-12-12-14 10-28-6z"/>
        <path fill="#1f8a9c" d="M0 82h520v22H0z"/><path fill="none" stroke="#bfe4e6" stroke-width="2" d="M150 90h54M250 96h70M352 89h40M60 97h50"/>
        <path fill="#1d5a3f" d="M0 104V74q20-10 34-4 20-12 40 2 26-8 40 8 26 2 40 24zM520 104V70q-24-8-36 4-22-4-32 10-22 2-34 20z"/>
        <path fill="none" stroke="#fff" stroke-width="1" opacity=".45" d="M0 21h520M0 42h520M0 63h520M0 84h520M24 0v104M48 0v104M72 0v104M96 0v104M120 0v104M144 0v104M168 0v104M192 0v104M216 0v104M240 0v104M264 0v104M288 0v104M312 0v104M336 0v104M360 0v104M384 0v104M408 0v104M432 0v104M456 0v104M480 0v104M504 0v104"/>
      </svg>
      <h5>今夜は、ゆず湯</h5>
      <p>15時から24時　大人 520円</p>
      <svg class="yuzu" viewBox="0 0 74 44" aria-hidden="true"><g fill="#f0b323"><circle cx="16" cy="22" r="13"/><circle cx="56" cy="20" r="14"/><circle cx="37" cy="28" r="14"/></g><path fill="none" stroke="#a86f0a" stroke-width="2" stroke-linecap="round" d="M11 16l4 4m0-4-4 4M54 11l4 4m0-4-4 4M35 19l4 4m0-4-4 4"/><path fill="#2c98a8" d="M0 30q6-5 12 0t12 0 12 0 12 0 12 0 14 0v14H0z"/></svg>
    </main>`,
  css:`
    .wd-splash{ --tile:#0c5a6b; --moon:#ffe7a3; --bar:52px; background:#fff; color:#123; }
    /* 地の色：はじめは画面いっぱい。終わりは、上の 52px だけを残してヘッダーになる */
    .wd-splash .cover{ position:absolute; z-index:1; inset:0; background:var(--tile); clip-path:inset(0 0 calc(100% - var(--bar)) 0); }
    .wd-splash header{ position:relative; z-index:2; display:flex; justify-content:space-between; align-items:center; height:var(--bar); padding:0 16px; background:var(--tile); color:var(--moon); font-size:13px; }
    .wd-splash .logo{ display:flex; align-items:center; gap:8px; font:700 20px/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.06em; white-space:nowrap; }
    .wd-splash .logo i{ display:grid; place-items:center; width:34px; height:34px; border-radius:50%; background:var(--moon); color:var(--tile); font-size:23px; font-style:normal; letter-spacing:0; }
    .wd-splash main > svg:first-child{ display:block; width:100%; height:104px; }
    .wd-splash .yuzu{ position:absolute; right:0; bottom:0; width:74px; height:44px; }
    .wd-splash h5{ margin:12px 16px 0; font:700 23px/1.4 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.04em; }
    .wd-splash p{ margin:0 16px; font-size:13.5px; font-variant-numeric:tabular-nums; }`,
  js:(root) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // 本物のサイトでは、2回目からは出さない：
    // if (sessionStorage.getItem('opened')) return; sessionStorage.setItem('opened', '1');
    const logo = root.querySelector('.logo'), box = root.getBoundingClientRect(), at = logo.getBoundingClientRect();

    // ここが主役：ロゴの本当の場所はヘッダーの中。まん中で大きく見える所から始めて、元の場所へもどす
    const x = box.left + box.width / 2 - (at.left + at.width / 2), y = box.top + box.height / 2 - (at.top + at.height / 2);
    const big = (k) => `translate(${x}px, ${y}px) scale(${box.width * .78 / at.width * k})`;
    const time = { duration:2000, fill:'backwards' }, go = 'cubic-bezier(.7, 0, .2, 1)';
    const moves = [
      logo.animate([{ opacity:0, transform:big(.94), easing:'ease-out' }, { offset:.2, opacity:1, transform:big(1) }, { offset:.55, transform:big(1), easing:go }, { transform:'none' }], time),
      root.querySelector('.cover').animate([{ clipPath:'inset(0)' }, { offset:.55, clipPath:'inset(0)', easing:go }, { clipPath:'inset(0 0 calc(100% - 52px) 0)' }], time),
      root.querySelector('header span').animate([{ opacity:0 }, { offset:.9, opacity:0 }, { opacity:1 }], time),
    ];
    root.addEventListener('pointerdown', () => moves.forEach((m) => m.finish()));
  },
}),

/* ---------- 5. 斜めの帯 ---------- */
WD.item({
  cls:'wd-slash', name:'斜めの帯が通って、画面が替わる', en:'diagonal wipe page transition', tags:['画面遷移','スポーツ'], hint:'下の3つを押す',
  desc:'チームの色の<b>斜めの帯が画面を走りぬけ、かくれている間に中身を入れ替える</b>。試合の中継のような勢いが出る。スポーツやイベントのサイトに。毎回長いと疲れるので、全部で0.8秒までに。',
  prompt:'ラグビーチームのサイトで、「試合・選手・チケット」を押すと、黒と水色の斜めの帯（skewX -20deg）が0.09秒ずれて横から入り、画面をおおった瞬間に中身を替えて、反対側へ抜けるようにして。右の項目へは左から右、左の項目へは逆向きで、合わせて0.8秒。動いている途中に別の項目を押しても、最後に押した画面になるように。',
  html:`
    <section class="game"><p>1月23日（土）　白波グラウンド</p><div><b>27</b><i>対</i><b>19</b></div><p><span>白波</span><span>北山</span></p></section>
    <section class="man" hidden>
      <div><p>背番号 10</p><h5>早瀬 陸</h5><p>この試合で 2トライ</p></div>
      <svg viewBox="0 0 120 124" aria-hidden="true"><path fill="#7a1233" d="M40 6 8 24-6 62l22 8 8-16v76h72V54l8 16 22-8-14-38L80 6q-20 12-40 0z"/><path fill="#fff" d="M24 62h72v13H24zM24 100h72v13H24z"/><path fill="#a9d8ee" d="M40 6q20 12 40 0l-3 10q-17 9-34 0z"/><text x="60" y="98" text-anchor="middle" fill="#fff" stroke="#7a1233" stroke-width="7" paint-order="stroke">10</text></svg>
    </section>
    <section class="seat" hidden><div><p>次の試合</p><h5>2月6日（土）</h5><p>14時　白波グラウンド</p></div><p>大人<br><b>1,500円</b></p></section>
    <div class="wipe"><span></span><span></span></div>
    <nav aria-label="ページ"><button type="button" aria-current="true">試合</button><button type="button">選手</button><button type="button">チケット</button></nav>`,
  css:`
    .wd-slash{ --wine:#7a1233; --sky:#a9d8ee; --ink:#1d1118; background:var(--wine); color:#fff; }
    .wd-slash section{ position:absolute; inset:0 0 46px; padding:18px; }
    .wd-slash section[hidden]{ display:none; }

    /* ここが主役：画面より広い帯を、横にたおして（skewX）外で待たせる。JavaScript が左右に走らせる */
    .wd-slash .wipe{ position:absolute; inset:0 0 46px; overflow:hidden; pointer-events:none; }
    .wd-slash .wipe span{ position:absolute; top:0; bottom:0; left:-20%; width:140%; transform:translateX(-130%) skewX(-20deg); background:var(--ink); }
    .wd-slash .wipe span + span{ background:var(--sky); }

    .wd-slash p{ margin:0; font-size:13.5px; font-weight:700; line-height:1.6; }
    .wd-slash h5{ margin:0; font-size:30px; font-weight:900; line-height:1.35; }
    .wd-slash .game div, .wd-slash .game p:last-child{ display:grid; grid-template-columns:1fr 40px 1fr; align-items:center; text-align:center; }
    .wd-slash .game b{ font:800 84px/1.18 Poppins, "Arial Black", sans-serif; letter-spacing:-.05em; }
    .wd-slash .game b:first-child{ color:var(--sky); }
    .wd-slash .game i{ font-size:16px; font-style:normal; }
    .wd-slash .game span{ font-size:16px; } .wd-slash .game span + span{ grid-column:3; }
    .wd-slash .man{ display:flex; justify-content:space-between; gap:8px; background:var(--sky); color:var(--ink); }
    .wd-slash .man div{ align-self:center; } .wd-slash .man svg{ flex:none; width:120px; height:148px; overflow:visible; }
    .wd-slash .man text{ font:800 46px Poppins, "Arial Black", sans-serif; }
    .wd-slash .seat{ display:grid; grid-template-columns:1fr 78px; padding:22px 14px; background:#fff; }
    .wd-slash .seat > *{ display:grid; align-content:center; background:var(--wine); }
    .wd-slash .seat div{ padding-left:14px; mask:radial-gradient(circle 9px at 100% 0, #0000 98%, #000) 0 0 / 100% 51% no-repeat, radial-gradient(circle 9px at 100% 100%, #0000 98%, #000) 0 100% / 100% 51% no-repeat; }
    .wd-slash .seat > p{ border-left:2px dashed var(--sky); text-align:center; line-height:1.3; mask:radial-gradient(circle 9px at 0 0, #0000 98%, #000) 0 0 / 100% 51% no-repeat, radial-gradient(circle 9px at 0 100%, #0000 98%, #000) 0 100% / 100% 51% no-repeat; }
    .wd-slash .seat h5{ font-size:26px; } .wd-slash .seat b{ font-size:18px; }

    .wd-slash nav{ position:absolute; inset:auto 0 0; display:grid; grid-template-columns:repeat(3, 1fr); height:46px; background:var(--ink); }
    .wd-slash button{ border:0; background:none; color:#fff; font-size:14px; font-weight:700; cursor:pointer; }
    .wd-slash button[aria-current]{ box-shadow:inset 0 5px 0 var(--sky); color:var(--sky); }
    .wd-slash button:focus-visible{ outline:3px solid var(--sky); outline-offset:-6px; }`,
  js:(root) => {
    const pages = [...root.querySelectorAll('section')], bands = [...root.querySelectorAll('.wipe span')], buttons = [...root.querySelectorAll('button')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shown = 0, want = 0, busy = false;
    const at = (x) => ({ transform:`translateX(${x}%) skewX(-20deg)` });
    const slide = (from, to, easing, order) => Promise.all(bands.map((b, i) => b.animate([at(from), at(to)], { duration:310, delay:90 * (order ? i : 1 - i), easing, fill:'both' }).finished));
    const go = async (i) => {
      want = i;
      buttons.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      if (busy) return;               // 走っている途中なら、行き先だけを変えておく
      busy = true;
      while (want !== shown){
        const side = want > shown ? 1 : -1;
        if (!still) await slide(-130 * side, 0, 'cubic-bezier(.5, 0, .8, .6)', true);
        pages[shown].hidden = true; shown = want; pages[shown].hidden = false;   // かくれている間に替える
        if (!still) await slide(0, 130 * side, 'cubic-bezier(.2, .4, .4, 1)', false);
      }
      busy = false;
    };
    buttons.forEach((b, i) => b.addEventListener('click', () => go(i)));
    // 見本なので、開いた時に1回だけ、ひとりでに替える
    if (!still) root.animate([], 900).finished.then(() => { if (!busy && shown === 0) go(1); }, () => 0);
  },
}),

/* ---------- 6. もう一度 ---------- */
WD.item({
  cls:'wd-retry', name:'読めなかった時の「もう一度」', en:'error state with retry', tags:['エラー','通信'], hint:'黒いボタンを押す',
  desc:'通信に失敗した時、<b>何が起きたかと、次に押すボタンを、同じ場所に出す</b>。前に読めた内容が残っていれば、それも伝える。「エラー」とだけ出すと、待つのか直すのかが分からない。',
  prompt:'バスの接近情報が読めなかった時の画面を作って。「読めませんでした」と、前に読めた時の内容（9:41には、あと12分）を出し、その下に「もう一度」のボタンを置いて。押したらボタンの中に回る輪と「読んでいます」を出して二重に押せなくし、成功したら残りの分を大きく出して。また失敗したら、言葉を変えて伝えて。',
  html:`
    <header><b>市民病院前</b><span>駅前行きのバス</span></header>
    <div class="road"><svg viewBox="0 0 104 54" aria-hidden="true">
      <path class="body" d="M9 3h82q8 0 9 8l2 34H2V10q0-7 7-7z"/>
      <g class="inside"><path fill="#22211e" d="M8 10h15v16H8zM26 10h15v16H26zM44 10h15v16H44zM62 10h13v31H62zM79 10h14l2 16H79z"/><path fill="#e0492f" d="M2 31h60v5H2zM75 31h26v5H75z"/><circle cx="24" cy="46" r="8" fill="#22211e"/><circle cx="82" cy="46" r="8" fill="#22211e"/><circle cx="24" cy="46" r="3" fill="#fff"/><circle cx="82" cy="46" r="3" fill="#fff"/></g>
      <text class="lost" x="50" y="35" text-anchor="middle">?</text>
    </svg></div>
    <div class="say" role="status"><h5></h5><p></p></div>
    <div class="bar"><button type="button"></button><label><input type="checkbox"> 通信を切る</label></div>`,
  css:`
    .wd-retry{ --sign:#ffc72c; --ink:#22211e; background:var(--sign); color:var(--ink); }
    .wd-retry header{ display:flex; justify-content:space-between; align-items:center; height:36px; padding:0 14px; background:var(--ink); color:#fff; font-size:13px; }
    .wd-retry header b{ font-size:15px; }
    .wd-retry .road{ position:relative; height:62px; padding:6px 14px 0; border-bottom:4px solid var(--ink); }
    .wd-retry .road::after{ content:""; position:absolute; right:14px; bottom:0; width:22px; height:50px; background:radial-gradient(circle at 50% 11px, #fff 7px, var(--ink) 7.5px 10.5px, transparent 11px), linear-gradient(var(--ink), var(--ink)) 50% 100% / 3px 30px no-repeat; }
    .wd-retry svg{ display:block; width:104px; height:54px; overflow:visible; }
    .wd-retry .body{ fill:#fff; stroke:var(--ink); stroke-width:3; }
    .wd-retry .lost{ opacity:0; font-size:30px; font-weight:900; }

    /* ここが主役：1つの画面を data-now の3つの様子で切りかえる（wait 読んでいる・fail 読めなかった・done 読めた） */
    .wd-retry[data-now=wait] svg{ animation:wd-retry-look 1s ease-in-out infinite alternate; }
    .wd-retry[data-now=fail] .inside{ opacity:0; }
    .wd-retry[data-now=fail] .lost{ opacity:1; }
    .wd-retry[data-now=fail] .body{ fill:none; stroke-dasharray:7 5; }
    .wd-retry[data-now=done] svg{ animation:wd-retry-come .7s cubic-bezier(.2,.8,.2,1) both; }

    .wd-retry .say{ height:82px; padding:8px 14px 0; }
    .wd-retry h5{ margin:0; font-size:22px; font-weight:900; line-height:1.35; }
    .wd-retry[data-now=done] h5{ font-size:27px; line-height:1.15; }
    .wd-retry p{ margin:2px 0 0; font-size:13px; line-height:1.5; white-space:pre-line; }
    .wd-retry .bar{ display:flex; justify-content:space-between; align-items:center; gap:10px; padding:0 14px; }
    .wd-retry button{ display:flex; justify-content:center; align-items:center; gap:8px; min-width:142px; min-height:44px; padding:0 14px; border:0; border-radius:6px; background:var(--ink); color:#fff; font-size:15px; font-weight:700; cursor:pointer; }
    .wd-retry[data-now=wait] button{ cursor:default; }
    .wd-retry[data-now=wait] button::before{ content:""; width:16px; height:16px; border:3px solid #8d8a82; border-top-color:#fff; border-radius:50%; animation:wd-retry-turn .8s linear infinite; }
    .wd-retry label{ display:flex; align-items:center; gap:6px; min-height:44px; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-retry input{ width:18px; height:18px; margin:0; accent-color:var(--ink); }
    .wd-retry :is(button, input):focus-visible{ outline:3px solid #fff; outline-offset:2px; }
    @keyframes wd-retry-look{ from{ transform:none; } to{ transform:translateX(26px); } }
    @keyframes wd-retry-come{ from{ transform:none; } to{ transform:translateX(calc(100cqw - 172px)); } }
    @keyframes wd-retry-turn{ to{ transform:rotate(1turn); } }
    @media (prefers-reduced-motion:reduce){ .wd-retry :is(svg, button::before){ animation-duration:.01s !important; animation-iteration-count:1 !important; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), button = $('button'), off = $('input');
    let missed = 0, last = '9:41には、あと12分でした。';   // 前に読めた内容を、おぼえておく
    const show = (now, title, text, label) => { root.dataset.now = now; $('h5').textContent = title; $('p').textContent = text; button.textContent = label; button.setAttribute('aria-disabled', String(now === 'wait')); };
    // 見本なので、1.1秒待って、成功か失敗かを決める。本物では、ここを fetch にする
    const read = async (fails) => {
      show('wait', 'バスをさがしています', '1〜2秒でお知らせします。', '読んでいます');
      await root.animate([], 1100).finished;
      if (!fails){ missed = 0; last = '9:47には、あと6分でした。'; return show('done', 'あと 6分で来ます', '2つ前の緑町を出ました。\n9:47に調べました。', '新しくする'); }
      missed++;
      if (missed === 1) show('fail', '読めませんでした', `通信が切れたようです。\n${last}`, 'もう一度');
      else show('fail', 'まだ、つながりません', '電波のとどく所で、\nもう一度押してください。', 'もう一度');
    };
    button.addEventListener('click', () => { if (root.dataset.now !== 'wait') read(off.checked); });
    read(true);   // 見本なので、1回目は失敗する
  },
}),
] });

WD.add('layout', { title:'読ませる・比べる・買ってもらう画面', note:'骨組みの名前だけでなく、動かした時にどうなるかまで試せる見本です。枠の中をスクロールしたり、ボタンを押したりして確かめてください。', items:[

/* ---------- 1. フルブリード ---------- */
WD.item({
  cls:'wd-bleed', name:'写真だけ、画面いっぱいに出る（フルブリード）', en:'full-bleed image in article', tags:['読み物','Grid'], hint:'下の帯を押す',
  desc:'本文は読みやすい幅のまま、<b>写真だけが画面の端から端まで広がる</b>。文の細い列と写真の大きさの差で、見せたい1枚が強く残る。旅の記事、ブランドの物語、作品の紹介に。',
  prompt:'記事のページで、文章は中央の細い列（最大680px）に置き、写真だけ画面の左右いっぱいに広げて。CSS Grid の列に full と text の名前を付け、ふだんは text、figure だけ full に置く作り方で。写真の説明文は本文の列にそろえて。スマホでは文の左右に20px以上の余白を残して。',
  html:`
    <article tabindex="0" aria-label="記事">
      <h5>霧の下りる朝</h5>
      <p>棚田に水が入った。</p>
      <figure>
        <svg viewBox="0 0 520 250" preserveAspectRatio="xMidYMid slice" role="img" aria-label="朝の光が水にうつる棚田">
          <linearGradient id="wd-bleed-sky" x2="0" y2="1"><stop stop-color="#8fb9c4"/><stop offset="1" stop-color="#fbeebf"/></linearGradient>
          <path fill="url(#wd-bleed-sky)" d="M0 0h520v130H0z"/><circle cx="262" cy="58" r="16" fill="#fffbe6"/>
          <path fill="#8fada6" d="M0 74Q50 30 104 52t92 24q60 8 110-4t84-34 130 30v70H0z"/><path fill="#5c8576" d="M0 98q60-30 130-10t130 12q70 0 130-24t130 6v50H0z"/>
          <path fill="#fff" opacity=".8" d="M0 100q80-14 170-4t180-2 170 2v14q-90 10-180 2t-180 4T0 112z"/>
          <path fill="#3f6f30" d="M0 118q80-10 170-5t170-4 180 6v135H0z"/>
          <path fill="#fbf0c8" d="M-29 121Q-29 116 -26 116Q-4 119 18 122Q40 124 62 124Q84 124 106 122Q109 122 109 127Q109 130 106 130Q84 132 62 132Q40 132 18 130Q-4 127 -26 124Q-29 124 -29 121zM331 121Q331 117 334 117Q357 120 380 122Q403 124 426 123Q429 123 429 128Q429 131 426 131Q403 132 380 130Q357 128 334 125Q331 125 331 121zM192 134Q192 129 195 129Q218 127 240 124Q262 122 285 122Q288 122 288 128Q288 132 285 132Q262 131 240 134Q218 136 195 138Q192 138 192 134zM-28 150Q-28 144 -24 144Q1 150 25 151Q50 151 75 147Q99 143 124 142Q128 142 128 149Q128 155 124 155Q99 156 75 160Q50 164 25 164Q1 163 -24 157Q-28 157 -28 150zM322 172Q322 164 327 164Q346 168 366 167Q385 166 404 164Q424 161 443 161Q448 161 448 170Q448 178 443 178Q424 179 404 182Q385 184 366 185Q346 185 327 182Q322 182 322 172zM-28 201Q-28 190 -22 190Q1 193 24 189Q47 184 70 179Q93 176 116 176Q139 175 162 173Q168 173 168 184Q168 196 162 196Q139 198 116 198Q93 198 70 202Q47 207 24 212Q1 216 -22 213Q-28 213 -28 201z"/>
          <path fill="#f3e4b0" d="M111 127Q111 122 114 122Q133 121 152 121Q170 120 188 120Q207 120 226 118Q229 118 229 122Q229 126 226 126Q207 127 188 128Q170 128 152 128Q133 129 114 130Q111 130 111 127zM431 127Q431 123 434 123Q453 122 472 122Q490 122 508 122Q527 122 546 121Q549 121 549 125Q549 129 546 129Q527 130 508 130Q490 130 472 130Q453 130 434 131Q431 131 431 127zM-28 133Q-28 128 -25 128Q-5 132 15 135Q35 137 55 136Q58 136 58 142Q58 146 55 146Q35 147 15 144Q-5 142 -25 138Q-28 138 -28 133zM292 128Q292 123 295 123Q320 126 345 131Q370 135 395 135Q398 135 398 140Q398 145 395 145Q370 145 345 141Q320 136 295 133Q292 133 292 128zM472 152Q472 145 476 145Q493 145 510 144Q527 143 544 140Q548 140 548 146Q548 152 544 152Q527 155 510 157Q493 158 476 158Q472 158 472 152zM92 168Q92 158 97 158Q116 156 136 156Q155 156 174 154Q194 152 213 149Q218 149 218 158Q218 167 213 167Q194 170 174 172Q155 174 136 174Q116 174 97 176Q92 176 92 168z"/>
          <path fill="#e9ecd2" d="M231 122Q231 117 234 117Q257 115 280 114Q303 114 326 116Q329 116 329 121Q329 124 326 124Q303 121 280 122Q257 123 234 125Q231 125 231 122zM62 141Q62 136 65 136Q85 134 105 132Q125 131 145 130Q165 130 185 129Q188 129 188 134Q188 139 185 139Q165 140 145 140Q125 140 105 142Q85 144 65 145Q62 145 62 141zM402 140Q402 135 405 135Q429 134 452 133Q475 132 498 132Q521 132 545 130Q548 130 548 135Q548 140 545 140Q521 142 498 142Q475 142 452 143Q429 144 405 145Q402 145 402 140zM252 140Q252 133 256 133Q274 133 292 136Q310 140 328 144Q346 148 364 149Q368 149 368 156Q368 162 364 162Q346 161 328 157Q310 153 292 149Q274 146 256 146Q252 146 252 140zM302 196Q302 185 308 185Q329 191 350 190Q371 189 392 185Q398 185 398 196Q398 208 392 208Q371 211 350 213Q329 213 308 208Q302 208 302 196z"/>
          <path fill="#cfe2de" d="M132 149Q132 142 136 142Q154 142 172 141Q190 140 208 137Q226 135 244 133Q248 133 248 140Q248 146 244 146Q226 148 208 150Q190 152 172 154Q154 155 136 155Q132 155 132 149zM-28 173Q-28 165 -23 165Q-5 169 12 169Q30 168 48 165Q65 162 83 160Q88 160 88 168Q88 177 83 177Q65 180 48 183Q30 186 12 186Q-5 186 -23 183Q-28 183 -28 173zM113 214Q113 199 119 199Q141 199 163 196Q185 192 207 191Q229 191 251 198Q257 198 257 215Q257 226 251 226Q229 219 207 219Q185 220 163 223Q141 226 119 227Q113 227 113 214zM-27 268Q-27 251 -20 251Q0 247 20 240Q40 233 60 230Q80 228 100 228Q120 228 140 226Q160 223 180 221Q187 221 187 237Q187 252 180 252Q160 254 140 257Q120 259 100 259Q80 258 60 261Q40 263 20 270Q0 278 -20 281Q-27 281 -27 268z"/>
          <path fill="#dfe8d2" d="M372 156Q372 150 376 150Q398 149 420 147Q442 145 464 145Q468 145 468 152Q468 158 464 158Q442 158 420 160Q398 162 376 162Q372 162 372 156zM222 158Q222 148 227 148Q249 146 270 150Q291 154 313 160Q318 160 318 171Q318 178 313 178Q291 172 270 168Q249 164 227 165Q222 165 222 158zM172 184Q172 171 178 171Q197 168 216 167Q235 166 254 170Q273 174 292 180Q298 180 298 194Q298 203 292 203Q273 197 254 192Q235 188 216 190Q197 191 178 194Q172 194 172 184zM-27 233Q-27 219 -21 219Q-1 219 20 213Q40 207 60 203Q81 200 101 199Q107 199 107 214Q107 227 101 227Q81 227 60 231Q40 235 20 241Q-1 247 -21 247Q-27 247 -27 233zM443 219Q443 204 449 204Q472 203 495 199Q518 194 541 190Q547 190 547 204Q547 218 541 218Q518 221 495 227Q472 231 449 232Q443 232 443 219zM353 261Q353 243 360 243Q383 237 405 235Q428 233 450 232Q472 230 495 225Q517 219 540 218Q547 218 547 234Q547 249 540 249Q517 250 495 256Q472 261 450 263Q428 264 405 265Q383 268 360 274Q353 274 353 261z"/>
          <path fill="#a9cdd2" d="M452 170Q452 160 457 160Q479 160 500 158Q521 156 543 152Q548 152 548 160Q548 169 543 169Q521 174 500 176Q479 178 457 178Q452 178 452 170zM402 195Q402 183 408 183Q430 180 453 180Q475 180 497 177Q520 173 542 168Q548 168 548 179Q548 191 542 191Q520 196 497 199Q475 202 453 203Q430 203 408 205Q402 205 402 195zM263 216Q263 204 269 204Q289 212 310 216Q330 219 350 216Q370 213 390 209Q411 205 431 205Q437 205 437 219Q437 232 431 232Q411 233 390 236Q370 240 350 244Q330 247 310 244Q289 240 269 232Q263 232 263 216zM193 237Q193 221 200 221Q223 223 247 233Q270 243 293 249Q317 253 340 248Q347 248 347 262Q347 278 340 278Q317 284 293 280Q270 274 247 264Q223 254 200 252Q193 252 193 237z"/>
          <path fill="none" stroke="#3f6f30" stroke-width="3" stroke-dasharray="2 8" d="M-4 239q90-6 176 8M-4 249q90-4 176 8M212 253q60-2 120-10M212 243q60-2 120-10M368 234q70-4 150 8M368 244q70-4 150 8"/>
          <path fill="#24402b" d="M142 121V104h-4l19-13 19 13h-4v17z"/><path fill="#f3e4b0" d="M151 109h5v6h-5zM160 109h5v6h-5z"/><path fill="#2f5a34" d="M118 122q-8-10 2-18 2-10 11-8 10 2 7 13 5 8-3 13z"/>
        </svg>
        <figcaption>4月18日（日）、北の斜面から</figcaption>
      </figure>
      <p>上の田から下の田へ、水は一晩かけて下りていく。夜明けのころには、いちばん下の田まで空の色になる。</p>
    </article>
    <button type="button" role="switch" aria-checked="true">写真を画面いっぱいに</button>`,
  css:`
    .wd-bleed{ --leaf:#23402a; --side:36px; display:grid; grid-template-rows:1fr 44px; background:#fff; color:var(--leaf); }
    /* ここが主役：列に名前を付ける。文は text の列、写真だけ full（端から端まで） */
    .wd-bleed article{ display:grid; align-content:start; min-height:0; overflow-y:auto; scrollbar-width:none;
      grid-template-columns:[full-start] minmax(var(--side), 1fr) [text-start] minmax(0, 290px) [text-end] minmax(var(--side), 1fr) [full-end]; }
    .wd-bleed article > *{ grid-column:text; }
    .wd-bleed article > figure{ grid-column:full; }
    .wd-bleed.off article > figure{ grid-column:text; }   /* 比べるため：写真も文と同じ幅に */

    .wd-bleed h5{ margin:10px 0 0; font:600 23px/1.4 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .wd-bleed p{ margin:0 0 10px; font:400 14.5px/1.85 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .wd-bleed figure{ margin:0; }
    .wd-bleed figure svg{ display:block; width:100%; aspect-ratio:2.1; max-height:172px; transform-origin:0 0; }
    .wd-bleed figcaption{ max-width:calc(290px + var(--side) * 2); margin:auto; padding:6px var(--side) 12px; font-size:12px; line-height:1.5; }
    .wd-bleed.off figcaption{ padding-inline:0; }
    .wd-bleed button{ display:flex; justify-content:space-between; align-items:center; padding:0 16px; border:0; background:var(--leaf); color:#fff; font-size:14px; font-weight:700; cursor:pointer; }
    .wd-bleed button::after{ content:""; width:42px; height:24px; border-radius:12px; background:radial-gradient(circle at 12px 50%, #fff 8px, #0000 8.5px) no-repeat, #7c8f7f; transition:background-position .2s, background-color .2s; }
    .wd-bleed button[aria-checked=true]::after{ background-position:18px 0; background-color:#d08a00; }
    .wd-bleed :is(button, article):focus-visible{ outline:3px solid #f0b429; outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .wd-bleed button::after{ transition:none; } }`,
  js:(root) => {
    const photo = root.querySelector('figure svg'), button = root.querySelector('button');
    button.addEventListener('click', () => {
      const a = photo.getBoundingClientRect(), off = root.classList.toggle('off'), b = photo.getBoundingClientRect();
      button.setAttribute('aria-checked', String(!off));
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      // 前の大きさから、新しい大きさへ、なめらかに
      photo.getAnimations().forEach((m) => m.cancel());
      photo.animate([{ transform:`translateX(${a.left - b.left}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transform:'none' }], { duration:450, easing:'cubic-bezier(.2, .8, .2, 1)' });
    });
  },
}),

/* ---------- 2. 画面いっぱいのメニュー ---------- */
WD.item({
  cls:'wd-whole', name:'画面いっぱいに開くメニュー', en:'full-screen overlay menu', tags:['ナビ','スマホ'], hint:'右上を押す',
  desc:'メニューを押すと、<b>行き先が画面いっぱいに大きな字で開く</b>。押しまちがえにくく、店の色を強く見せられる。行き先は4〜6個まで。閉じるボタンは、開いたボタンと同じ場所に置く。',
  prompt:'美術館のサイトに、画面いっぱいに開くメニューを付けて。右上の「メニュー」を押すと、桃色の面が上から0.5秒で下り、行き先4つが太い大きな字で0.05秒ずつずれて上がってくるように。開いている間は同じボタンを「閉じる」に替え、Escキーでも閉じて。後ろの画面は inert にして、キーボードが入らないようにして。',
  html:`
    <header><b>丘の上美術館</b><button class="open" type="button" aria-expanded="false" aria-controls="wd-whole-nav"><span>メニュー</span><i></i></button></header>
    <main>
      <svg viewBox="0 0 520 176" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path class="rain" fill="none" stroke="#141414" stroke-width="3" stroke-linecap="round" d="M10 2l-7 26M37 2l-4 16M59 6l-7 26M94 3l-4 16M112 1l-6 22M140 -5l-3 12M174 0l-7 26M202 5l-4 16M228 -6l-3 12M246 -6l-4 16M276 3l-3 12M307 -1l-7 26M336 -3l-4 16M364 -2l-7 26M381 4l-3 12M415 4l-6 22M441 2l-3 12M466 -1l-4 16M497 -2l-3 12M517 3l-3 12M22 20l-6 22M49 20l-3 12M80 19l-4 16M100 19l-7 26M130 30l-7 26M157 20l-4 16M188 23l-6 22M206 23l-6 22M232 25l-3 12M395 25l-7 26M424 19l-6 22M457 23l-3 12M478 21l-7 26M511 29l-3 12M529 21l-4 16M10 48l-3 12M39 49l-6 22M63 45l-3 12M85 47l-4 16M111 53l-6 22M143 53l-7 26M167 53l-7 26M201 46l-7 26M221 54l-4 16M250 47l-4 16M411 55l-7 26M439 50l-7 26M466 52l-4 16M490 46l-4 16M523 52l-3 12M20 72l-4 16M43 70l-6 22M76 76l-4 16M97 69l-4 16M128 74l-4 16M152 74l-4 16M185 74l-4 16M214 69l-3 12M239 74l-6 20M399 74l-3 12M431 76l-3 12M454 81l-3 12M482 78l-3 12M511 79l-4 15M535 78l-3 12"/>
        <g transform="translate(-14)"><path fill="#f59ab5" d="M270 92Q280 36 337 32q57 4 67 60-10-11-22 0-11-11-23 0-11-11-22 0-11-11-22 0-12-11-23 0-12-11-22 0z"/><path fill="none" stroke="#141414" stroke-width="4" stroke-linecap="round" d="M337 32v-8M337 90v40q0 10 9 10t9-9"/></g>
      </svg>
      <h5 tabindex="-1">雨を描く</h5><p>1月9日（土）から3月14日（日）</p>
    </main>
    <nav id="wd-whole-nav" aria-label="メニュー" inert>
      <button type="button" data-p="1月9日（土）から3月14日（日）" data-h="雨を描く">いまの展示<small>3月14日まで</small></button>
      <button type="button" data-p="4月3日（土）から" data-h="影の標本">つぎの展示<small>4月3日から</small></button>
      <button type="button" data-p="1階の庭側、10時から17時" data-h="喫茶 ひさし">喫茶<small>10時から</small></button>
      <button type="button" data-p="駅前から、バスで15分" data-h="来る道">来る道<small>バスで15分</small></button>
    </nav>`,
  css:`
    .wd-whole{ --pink:#f59ab5; --ink:#141414; background:#fff; color:var(--ink); }

    /* ここが主役：画面いっぱいの面を、clip-path で上に巻き上げておく。開いたら下まで下ろす */
    .wd-whole nav{ position:absolute; z-index:1; inset:0; padding:50px 16px 0; background:var(--pink); clip-path:inset(0 0 100% 0); visibility:hidden; transition:clip-path .35s cubic-bezier(.6,0,.8,.4), visibility 0s .35s; }
    .wd-whole.on nav{ clip-path:inset(0); visibility:visible; transition:clip-path .5s cubic-bezier(.2,.8,.2,1); }
    .wd-whole nav button{ display:flex; justify-content:space-between; align-items:baseline; width:100%; height:44px; padding:0; border:0; border-top:2px solid var(--ink); background:none; font-size:23px; font-weight:900; line-height:42px; cursor:pointer; transform:translateY(50px); }
    .wd-whole.on nav button{ transform:none; transition:transform .5s cubic-bezier(.2,.8,.2,1); }
    .wd-whole nav button:nth-child(2){ transition-delay:.05s; } .wd-whole nav button:nth-child(3){ transition-delay:.1s; } .wd-whole nav button:nth-child(4){ transition-delay:.15s; }
    .wd-whole small{ font-size:12.5px; font-weight:700; }
    .wd-whole nav button:is(:hover, :focus-visible){ padding-inline:10px; background:var(--ink); color:var(--pink); outline:0; }

    .wd-whole header{ position:absolute; z-index:2; inset:0 0 auto; display:flex; justify-content:space-between; align-items:center; height:50px; padding-left:16px; font-size:15px; }
    .wd-whole .open{ display:flex; align-items:center; gap:8px; height:50px; padding:0 16px; border:0; background:none; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-whole .open i{ width:24px; height:12px; background:linear-gradient(var(--ink) 0 0) 0 0 / 100% 3px no-repeat, linear-gradient(var(--ink) 0 0) 0 100% / 100% 3px no-repeat; }
    .wd-whole.on .open i{ height:24px; clip-path:polygon(0 8%, 8% 0, 50% 42%, 92% 0, 100% 8%, 58% 50%, 100% 92%, 92% 100%, 50% 58%, 8% 100%, 0 92%, 42% 50%); background:var(--ink); }
    .wd-whole .open:focus-visible{ outline:3px solid var(--ink); outline-offset:-6px; }
    .wd-whole main{ position:absolute; inset:50px 0 0; }
    .wd-whole main svg{ position:absolute; inset:0; width:100%; height:100%; }
    .wd-whole .rain{ transition:opacity .3s; } .wd-whole .dry .rain{ opacity:0; }
    .wd-whole h5{ position:absolute; left:16px; bottom:34px; margin:0; outline:0; font-size:32px; font-weight:900; line-height:1.3; letter-spacing:.02em; }
    .wd-whole p{ position:absolute; left:16px; bottom:13px; margin:0; font-size:13px; line-height:1.5; }
    @media (prefers-reduced-motion:reduce){ .wd-whole :is(nav, nav button){ transition:none !important; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), open = $('.open'), nav = $('nav'), main = $('main'), title = $('h5');
    const set = (on, focus) => {
      root.classList.toggle('on', on);
      open.setAttribute('aria-expanded', String(on)); open.firstElementChild.textContent = on ? '閉じる' : 'メニュー';
      nav.inert = !on; main.inert = on;   // 見えていない方には、キーボードも読み上げも入れない
      if (focus) focus.focus({ preventScroll:true });
    };
    open.addEventListener('click', () => set(!root.classList.contains('on')));
    nav.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      title.textContent = b.dataset.h; $('p').textContent = b.dataset.p; main.classList.toggle('dry', b !== nav.children[0]);
      set(false, title);
    });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && root.classList.contains('on')) set(false, open); });
  },
  source:[['Web Platform Status（inert）', 'https://webstatus.dev/features/inert'], ['MDN inert', 'https://developer.mozilla.org/ja/docs/Web/HTML/Reference/Global_attributes/inert']], checked:SEEN,
  meta:[['使えるブラウザ', '後ろの画面を止める inert は、2023年4月から、主なブラウザの全部で使える']],
}),

/* ---------- 3. 見出しの列が残る表 ---------- */
WD.item({
  cls:'wd-stick', name:'見出しの列が残る、比べる表（横スクロール）', en:'sticky first column comparison table', tags:['比較表','スマホ'], hint:'表を横に送る',
  desc:'横に長い表を送っても、<b>左の見出しの列だけは残る</b>。どの行の数字を見ているか、見失わない。列の多い比較表を、スマホでもそのまま見せたい時に。残す列は細く、画面の3分の1までに。',
  prompt:'寝袋を5つ比べる表を作って。スマホでは表だけを横にスクロールできるようにし、左の見出しの列（気温・重さ・収納・ねだん）は position: sticky; left: 0 で残して。横に送ると、残った列の右に影を付けて重なりを見せて。数字はけたをそろえ、表の枠はキーボードの矢印でも動かせるようにして。',
  html:`
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="wd-stick-bag" viewBox="0 0 30 48"><path fill="currentColor" d="M15 0C5 0 2 8 2 15l3 28q1 5 10 5t10-5l3-28C28 8 25 0 15 0z"/><path fill="#fff" opacity=".9" d="M15 5c-5 0-7 3-7 7s3 6 7 6 7-2 7-6-2-7-7-7z"/><path fill="none" stroke="#fff" stroke-width="1.5" opacity=".7" d="M4 25q11 5 22 0M5 34q10 4 20 0"/></symbol></svg>
    <div class="top"><b>寝袋くらべ</b><label><input type="checkbox" checked> 見出しを残す</label></div>
    <div class="scroll" tabindex="0" role="region" aria-label="寝袋の比較表">
      <table>
        <tr><td>名前</td><th scope="col" style="--c:#e79a1c"><svg><use href="#wd-stick-bag"/></svg>ひだまり</th><th scope="col" style="--c:#dd5f2a"><svg><use href="#wd-stick-bag"/></svg>こもれび</th><th scope="col" style="--c:#2f8a72"><svg><use href="#wd-stick-bag"/></svg>しもばしら</th><th scope="col" style="--c:#2b6ca6"><svg><use href="#wd-stick-bag"/></svg>はつゆき</th><th scope="col" style="--c:#27386b"><svg><use href="#wd-stick-bag"/></svg>つらら</th></tr>
        <tr><th scope="row">気温</th><td>15℃まで</td><td>8℃まで</td><td>0℃まで</td><td>−8℃まで</td><td>−18℃まで</td></tr>
        <tr><th scope="row">重さ</th><td>480g</td><td>720g</td><td>1,050g</td><td>1,300g</td><td>1,680g</td></tr>
        <tr><th scope="row">収納</th><td>18cm</td><td>22cm</td><td>27cm</td><td>31cm</td><td>38cm</td></tr>
        <tr><th scope="row">ねだん</th><td>9,800円</td><td>14,800円</td><td>22,000円</td><td>31,000円</td><td>46,000円</td></tr>
      </table>
    </div>`,
  css:`
    .wd-stick{ --wood:#22392c; --line:#c9d3c8; background:#fff; color:#1c2a21; }
    .wd-stick .scroll{ height:186px; overflow-x:auto; overflow-y:hidden; scroll-snap-type:x proximity; scroll-padding-left:68px; scrollbar-width:none; }
    .wd-stick table{ width:max-content; border-collapse:separate; border-spacing:0; font-size:14px; line-height:1.3; font-variant-numeric:tabular-nums; }

    /* ここが主役：行の見出しは、左の端で止まる。下が透けないように、地の色も付ける */
    .wd-stick tr > :first-child{ position:sticky; left:0; z-index:1; width:68px; background:var(--wood); color:#fff; }
    .wd-stick .free tr > :first-child{ position:static; }   /* 比べるため：残さない */
    .wd-stick .moved:not(.free) tr > :first-child{ box-shadow:7px 0 8px -5px #0008; }

    .wd-stick :is(td, th){ width:104px; height:30px; padding:0 10px; border-bottom:1px solid var(--line); text-align:right; }
    .wd-stick th[scope=row]{ border-color:#50675a; text-align:left; font-size:13px; }
    .wd-stick tr:first-child td{ border-color:#50675a; padding-bottom:4px; vertical-align:bottom; text-align:left; font-size:13px; }
    .wd-stick th[scope=col]{ height:66px; padding:5px 0 3px; text-align:center; font-size:13px; scroll-snap-align:start; }
    .wd-stick th svg{ display:block; width:25px; height:40px; margin:0 auto 1px; color:var(--c); }
    .wd-stick tr:last-child td{ font-weight:700; }
    .wd-stick .top{ display:flex; justify-content:space-between; align-items:center; height:44px; padding:0 14px; background:var(--wood); color:#fff; font-size:15px; }
    .wd-stick label{ display:flex; align-items:center; gap:6px; min-height:44px; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-stick input{ width:18px; height:18px; margin:0; accent-color:#e79a1c; }
    .wd-stick .scroll:focus-visible{ outline:3px solid #dd5f2a; outline-offset:-3px; } .wd-stick input:focus-visible{ outline:3px solid #fff; outline-offset:2px; }`,
  js:(root) => {
    const scroll = root.querySelector('.scroll'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scroll.addEventListener('scroll', () => scroll.classList.toggle('moved', scroll.scrollLeft > 0));
    root.querySelector('input').addEventListener('change', (e) => scroll.classList.toggle('free', !e.target.checked));
    // 横に続きがあると分かるように、はじめに少しだけ送る
    const timer = setTimeout(() => { if (scroll.scrollLeft === 0) scroll.scrollTo({ left:104, behavior:still ? 'auto' : 'smooth' }); }, still ? 0 : 700);
    return () => clearTimeout(timer);
  },
}),

/* ---------- 4. 本文の横に注 ---------- */
WD.item({
  cls:'wd-memo', name:'本文の横に、注を置く（サイドノート）', en:'sidenotes / margin notes', tags:['読み物','注釈'], hint:'赤い数字を押す',
  desc:'ページの下にまとめる注を、<b>その言葉のすぐ横の余白に出す</b>。読む場所を行ったり来たりしなくてよい。せまい画面では横に置けないので、数字を押すと本文の間に開くようにする。',
  prompt:'読み物のページで、注を本文の右の余白に、番号の付いた言葉と同じ高さで置いて。注は本文の中に書き、float: right とマイナスの margin で余白へ出す作り方で。画面がせまい時は注をかくし、本文の小さな番号ボタンを押すと、その文のすぐ下に開くように。番号は aria-expanded で開いているかを伝えて。',
  html:`
    <div class="pick"><button type="button" aria-pressed="true">広い画面</button><button type="button" aria-pressed="false">せまい画面</button></div>
    <article>
      <div>
        <h5>進む時計</h5>
        <p>祖母の柱時計は、毎朝5分だけ進む。<button class="ref" type="button" aria-label="注1" aria-expanded="false" aria-controls="wd-memo-1">1</button><span class="note" id="wd-memo-1">学校に遅れないように。</span>直しに来た人は、中を見て笑った。<button class="ref" type="button" aria-label="注2" aria-expanded="false" aria-controls="wd-memo-2">2</button><span class="note" id="wd-memo-2">駅前の時計屋。羊羹が好き。</span>「故障じゃないよ。だれかが進めているんだ」。</p>
      </div>
    </article>`,
  css:`
    .wd-memo{ --red:#c5281c; --ink:#22262c; --desk:#c3d3de; display:grid; grid-template-rows:44px 1fr; background:var(--desk); color:var(--ink); }
    .wd-memo article{ container-type:inline-size; width:100%; min-height:0; margin:0 auto; overflow-y:auto; scrollbar-width:none; background:#fff; transition:width .45s cubic-bezier(.3,.8,.3,1); }
    .wd-memo.small article{ width:186px; }
    .wd-memo article div{ padding:10px 16px 14px; }
    .wd-memo h5{ margin:0 0 2px; font:600 19px/1.5 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .wd-memo p{ margin:0; font:400 15px/1.85 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .wd-memo .note{ color:var(--red); font:600 13px/1.55 "Klee One", "Yu Kyokasho", "Hiragino Mincho ProN", serif; }

    /* せまい時：注はかくしておき、番号を押したら、本文の間に開く */
    .wd-memo .note{ display:none; margin:2px 0 6px; padding:6px 10px; background:#fdeeec; }
    .wd-memo .ref[aria-expanded=true] + .note{ display:block; animation:wd-memo-in .25s ease-out; }

    /* ここが主役：幅がある時は、右をあけておき（padding）、注をその余白へはみ出させる（float と マイナスの margin）。
       260px と 400px は見本の大きさ。本物のページでは 760px くらいにする */
    @container (min-width:260px){
      .wd-memo article div{ padding-right:124px; }
      .wd-memo .note, .wd-memo .ref[aria-expanded=true] + .note{ display:block; float:right; clear:right; width:102px; margin:3px -112px 3px 0; padding:0; background:none; animation:none; }
      .wd-memo .ref[aria-expanded=true] + .note{ text-decoration:underline; text-underline-offset:4px; }
    }
    @container (min-width:400px){
      .wd-memo article div{ padding-right:212px; }
      .wd-memo .note, .wd-memo .ref[aria-expanded=true] + .note{ width:178px; margin-right:-196px; }
    }

    .wd-memo .ref{ position:relative; width:24px; height:24px; margin:-8px -3px -8px -6px; padding:0; border:0; background:none; color:var(--red); font:700 13px/1 system-ui, sans-serif; vertical-align:5px; text-decoration:underline; text-underline-offset:3px; cursor:pointer; }
    .wd-memo .ref::after{ content:""; position:absolute; inset:-9px; }   /* 指で押せる広さにする */
    .wd-memo .ref[aria-expanded=true]{ background:linear-gradient(var(--red) 0 0) 50% 50% / 15px 19px no-repeat; color:#fff; text-decoration:none; }
    .wd-memo .pick{ display:grid; grid-template-columns:1fr 1fr; }
    .wd-memo .pick button{ border:0; background:none; font-size:13.5px; font-weight:700; cursor:pointer; }
    .wd-memo .pick button[aria-pressed=true]{ background:var(--ink); color:#fff; }
    .wd-memo button:focus-visible{ outline:3px solid var(--red); outline-offset:-3px; }
    @keyframes wd-memo-in{ from{ opacity:0; transform:translateY(-6px); } }
    @media (prefers-reduced-motion:reduce){ .wd-memo *{ transition:none !important; animation:none !important; } }`,
  js:(root) => {
    const picks = [...root.querySelectorAll('.pick button')];
    picks.forEach((b, i) => b.addEventListener('click', () => {
      root.classList.toggle('small', i === 1);
      picks.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    root.querySelectorAll('.ref').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true'))));
  },
}),

/* ---------- 5. 縦書きの読み物 ---------- */
WD.item({
  cls:'wd-tate', name:'縦書きの読み物を、右から左へ送る', en:'vertical writing, horizontal scroll reader', tags:['縦書き','読み物'], hint:'「つづき」を押す',
  desc:'小説や詩を縦書きにして、<b>右から左へ横に読み進める</b>。本を開いた時の目の動きになる。どこまで読んだかの線も、右から左へのばす。縦のページの中では、ボタンか指で送れるようにしておく。',
  prompt:'短い物語のページを、縦書き（writing-mode: vertical-rl）で右から左へ送れるようにして。明朝15px、行の幅は30px。左下に「つづき」、右下に「もどる」を置き、押すと1画面ぶん、行の途中で切れない長さだけ進めて。間に、読んだ所まで右から左へのびる線を付けて。指の横送りと、キーボードの矢印でも動くように。',
  html:`
    <div class="book" tabindex="0" role="region" aria-label="くじらの郵便（縦書き）">
      <svg viewBox="0 0 150 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label="手紙を背中にのせて泳ぐ、くじら">
        <path fill="#27477c" d="M0 0h150v180H0z"/><circle cx="112" cy="34" r="17" fill="#ffd75e"/><path fill="#fff" d="M20 26h3v3h-3zM52 16h2v2h-2zM72 44h3v3h-3zM34 58h2v2h-2zM138 66h2v2h-2z"/>
        <path fill="#14213d" d="M0 128q12-8 25 0t25 0 25 0 25 0 25 0 25 0v52H0z"/>
        <path fill="#9dbfd9" d="M10 114C8 82 42 72 74 78c24 5 34 24 46 20 8-4 6-18-4-27 12-1 19 5 20 13 5-7 11-6 13 1-3 18-15 27-28 34-18 16-50 26-76 21C24 137 11 128 10 114z"/><path fill="#f4eedc" d="M11 118c18 12 46 12 72 2-10 17-34 23-50 18-12-3-19-10-22-20z"/>
        <circle cx="33" cy="104" r="3" fill="#14213d"/><path fill="none" stroke="#14213d" stroke-width="2" stroke-linecap="round" d="M11 117q14 8 28 4"/>
        <path fill="none" stroke="#f4eedc" stroke-width="3" stroke-linecap="round" d="M40 70q0-14-11-14M40 70q0-14 11-14"/>
        <g transform="rotate(8 80 68)"><path fill="#fff" d="M66 57h30v20H66z"/><path fill="none" stroke="#d9452b" stroke-width="2.5" d="M66 57l15 11 15-11"/></g>
        <path fill="none" stroke="#5f84b3" stroke-width="2" stroke-linecap="round" d="M20 152h30M70 160h40M104 146h26M30 170h24"/>
      </svg>
      <h5>くじらの郵便</h5>
      <p>海の底に、ポストが一つある。手紙を入れると、夜のうちに、くじらが集めに来る。</p>
      <p>くじらは字が読めない。だから、においで行き先を決める。みかんのにおいは、みかんの島へ。雨のにおいは、雨の町へ。</p>
      <p>ある晩、なんのにおいもしない手紙があった。くじらは長く考えて、それを月へ届けた。</p>
      <p>つぎの朝、ポストは、月のにおいでいっぱいだった。</p>
    </div>
    <div class="bar"><button class="next" type="button">つづき</button><i></i><button class="prev" type="button">もどる</button></div>`,
  css:`
    .wd-tate{ --night:#14213d; --moon:#ffd75e; --line:30px; display:grid; grid-template-rows:1fr 48px; background:var(--night); color:#f4eedc; }

    /* ここが主役：箱ごと縦書きにすると、中身は右から左へ並び、横にスクロールする。scrollLeft は 0 から始まり、読み進むとマイナスになる */
    .wd-tate .book{ writing-mode:vertical-rl; min-width:0; min-height:0; width:100%; width:round(down, 100%, var(--line)); justify-self:end; padding:18px 0 16px; overflow-x:auto; overflow-y:hidden; scrollbar-width:none; }

    /* 絵と題の幅は、合わせて 210px（行の間 30px の7つ分）。こうしておくと、送った後も行が途中で切れない */
    .wd-tate svg{ display:block; width:150px; height:182px; margin:-18px 0 -16px 14px; }
    .wd-tate h5{ margin:0 0 0 12px; font:600 20px/34px "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.03em; color:var(--moon); }
    .wd-tate p{ margin:0; font:400 15.5px/var(--line) "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.06em; text-indent:1em; }
    .wd-tate .bar{ display:grid; grid-template-columns:auto 1fr auto; align-items:center; background:#0c152a; }
    .wd-tate .bar i{ height:3px; background:linear-gradient(var(--moon) 0 0) 100% 0 / calc(var(--read, 0) * 100%) 100% no-repeat, #4a5877; }
    .wd-tate button{ position:relative; min-height:48px; padding:0 16px; border:0; background:none; color:var(--moon); font-size:14px; font-weight:700; cursor:pointer; }
    .wd-tate .next{ padding-left:32px; } .wd-tate .prev{ padding-right:32px; }
    .wd-tate button::before{ content:""; position:absolute; top:50%; width:9px; height:12px; margin-top:-6px; background:currentColor; }
    .wd-tate .next::before{ left:15px; clip-path:polygon(100% 0, 0 50%, 100% 100%); } .wd-tate .prev::before{ right:15px; clip-path:polygon(0 0, 100% 50%, 0 100%); }
    .wd-tate button[aria-disabled=true]{ color:#8693ae; cursor:default; }
    .wd-tate :is(button, .book):focus-visible{ outline:3px solid var(--moon); outline-offset:-4px; }`,
  js:(root) => {
    const book = root.querySelector('.book'), next = root.querySelector('.next'), prev = root.querySelector('.prev');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const length = () => book.scrollWidth - book.clientWidth, read = () => -book.scrollLeft;
    const mark = () => {
      root.style.setProperty('--read', Math.min(1, read() / length()));
      next.setAttribute('aria-disabled', String(read() > length() - 2)); prev.setAttribute('aria-disabled', String(read() < 2));
    };
    let goal = 0, rest;
    const turn = (way) => {
      goal = Math.max(0, Math.min(length(), goal + book.clientWidth * way));   // 箱の幅は 30px の倍数なので、行の途中で切れない
      book.scrollTo({ left:-goal, behavior:still ? 'auto' : 'smooth' });
    };
    next.addEventListener('click', () => turn(1));
    prev.addEventListener('click', () => turn(-1));
    book.addEventListener('scroll', () => { mark(); clearTimeout(rest); rest = setTimeout(() => { goal = Math.round(read() / 30) * 30; }, 150); });   // 指で送った時は、止まった所から数え直す
    // ホイールの縦の動きでも進める。文を1度押した後だけにして、端まで来たら、ページのスクロールにゆずる
    book.addEventListener('wheel', (e) => {
      if (document.activeElement !== book || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      if (e.deltaY > 0 ? read() > length() - 2 : read() < 2) return;
      e.preventDefault(); book.scrollLeft -= e.deltaY;
    }, { passive:false });
    mark();
  },
  source:[['Web Platform Status（round）', 'https://webstatus.dev/features/round-mod-rem'], ['MDN writing-mode', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/writing-mode']], checked:SEEN,
  meta:[['使えるブラウザ', '縦書きは、主なブラウザの全部で使える。行の幅にそろえる round() は、2024年5月から']],
}),

/* ---------- 6. 買う欄が付いてくる ---------- */
WD.item({
  cls:'wd-oak', name:'写真が流れて、買う欄が付いてくる', en:'sticky product panel (buy box)', tags:['商品ページ','sticky'], hint:'写真をスクロール',
  desc:'左の写真を下へ見ていっても、<b>値段・色・買うボタンの欄は、横にとどまる</b>。ほしくなった時に、上まで戻らなくてよい。写真の多い商品に。せまいスマホでは、買うボタンだけを画面の下に残す。',
  prompt:'椅子の商品ページを、左に写真3枚を縦に、右に名前・値段・座面の色・「かごへ」を置く2列にして。右の欄は position: sticky; top: 24px; align-self: start で、写真が終わるまでとどめて。色を替えたら、写真の座面の色も全部変えて。幅600px未満では1列にし、値段とボタンを画面の下に固定して。',
  html:`
    <div class="page" tabindex="0" role="region" aria-label="商品ページ">
      <div class="photos">
        <svg viewBox="0 0 180 168" preserveAspectRatio="xMidYMid slice" role="img" aria-label="椅子を前から見た所">
          <path fill="#dfe6e3" d="M0 0h180v168H0z"/><path fill="#c3ceca" d="M0 118h180v50H0z"/><ellipse cx="92" cy="152" rx="62" ry="7" fill="#a5b3ae"/>
          <path fill="#9a6433" d="M56 30h7v106h-7zM117 30h7v106h-7z"/><path fill="#c08a4e" d="M52 32q38-12 76 0v17q-38-12-76 0zM56 60q34-9 68 0v9q-34-9-68 0z"/>
          <path fill="currentColor" d="M48 92q42-7 84 0l6 15q-48 9-96 0z"/><path fill="none" stroke="#fff" stroke-width="1.5" opacity=".5" d="M46 97q44-7 88 0M44 102q46 0 92 0M60 91l-6 17M76 89l-3 20M92 89v21M108 89l3 20M122 91l5 17"/>
          <path fill="#c08a4e" d="M36 74q10-5 25-3l1 7q-14-2-18 3v75h-8zM144 74q-10-5-25-3l-1 7q14-2 18 3v75h8z"/><path fill="#9a6433" d="M44 124h92v6H44z"/><path fill="#c08a4e" d="M42 106q48 9 96 0v7q-48 9-96 0z"/>
        </svg>
        <svg viewBox="0 0 180 168" preserveAspectRatio="xMidYMid slice" role="img" aria-label="椅子を横から見た所">
          <path fill="#3d5450" d="M0 0h180v168H0z"/><path fill="#2e423e" d="M0 124h180v44H0z"/><ellipse cx="92" cy="152" rx="62" ry="6" fill="#22322f"/>
          <path fill="#c08a4e" d="M128 24l8 1-7 74 10 54h-8l-11-53zM52 72h7v81h-7z"/><path fill="#c08a4e" d="M44 72q0-6 8-7l74-2v8l-72 5q-10 1-10-4z"/><path fill="#9a6433" d="M57 122h72v6H57z"/>
          <path fill="currentColor" d="M50 92q36-6 78 0v12H50z"/><path fill="none" stroke="#fff" stroke-width="1.5" opacity=".5" d="M50 98h78M62 91v13M76 90v14M90 90v14M104 90v14M118 91v13"/><path fill="#e3b77d" d="M124 28q6-4 14-1l-2 18q-5-3-12 0z"/>
        </svg>
        <svg viewBox="0 0 180 168" preserveAspectRatio="xMidYMid slice" role="img" aria-label="編んだ座面を上から見た所">
          <path fill="#dfe6e3" d="M0 0h180v168H0z"/><path fill="#c08a4e" d="M-20 16h220v18H-20zM-20 150h220v18H-20z"/><path fill="#9a6433" d="M-20 30h220v5H-20zM-20 150h220v4H-20z"/>
          <path fill="currentColor" d="M-20 35h220v115H-20z"/><path fill="none" stroke="#fff" stroke-width="2" opacity=".45" d="M80 86h20M80 98h20M80 86v12M100 86v12M70 80h41M70 104h41M70 80v25M110 80v25M59 74h61M59 110h61M59 74v37M121 74v37M49 67h82M49 117h82M49 67v49M131 67v49M39 61h102M39 123h102M39 61v61M141 61v61M29 55h122M29 129h122M29 55v74M151 55v74M19 49h143M19 135h143M19 49v86M161 49v86M8 43h163M8 141h163M8 43v98M172 43v98M-2 37h184M-2 147h184M-2 37v111M182 37v111"/><path fill="none" stroke="#000" stroke-width="2" opacity=".25" d="M-14 33l208 118M194 33L-14 151"/>
        </svg>
      </div>
      <aside>
        <h5>ひじ掛けの椅子</h5><p>ナラ材　幅58cm</p>
        <p class="yen">48,000円</p>
        <fieldset><legend>座面　<b>からし</b></legend>
          <input type="radio" name="wd-oak" aria-label="からし" style="--c:#cf9a1f" checked><input type="radio" name="wd-oak" aria-label="こげ茶" style="--c:#6d4327"><input type="radio" name="wd-oak" aria-label="あい" style="--c:#2f5276">
        </fieldset>
        <button type="button">かごへ</button>
      </aside>
    </div>`,
  css:`
    .wd-oak{ --seat:#cf9a1f; --ink:#22302c; background:#fff; color:var(--ink); }
    .wd-oak .page{ display:grid; grid-template-columns:1fr clamp(138px, 40cqw, 190px); height:100%; overflow-y:auto; scrollbar-width:none; }

    /* ここが主役：とどまる欄。align-self:start で背を縮めておかないと、動くすきまが無くて、くっついてこない */
    .wd-oak aside{ position:sticky; top:0; align-self:start; }

    .wd-oak aside{ height:230px; padding:14px 12px; }
    .wd-oak .photos{ display:grid; gap:4px; color:var(--seat); }
    .wd-oak .photos svg{ display:block; width:100%; height:172px; transition:color .3s; }
    .wd-oak h5{ margin:0; font-size:15.5px; font-weight:900; line-height:1.4; }
    .wd-oak p{ margin:2px 0 0; font-size:12.5px; line-height:1.5; }
    .wd-oak .yen{ margin:5px 0 7px; font-size:21px; font-weight:700; font-variant-numeric:tabular-nums; }
    .wd-oak fieldset{ display:flex; gap:4px; margin:0; padding:0; border:0; }
    .wd-oak legend{ padding:0 0 5px; font-size:12.5px; line-height:1.4; }
    .wd-oak input{ appearance:none; width:35px; height:35px; margin:0; border:1px solid #fff; background:var(--c); cursor:pointer; }
    .wd-oak input:checked{ border:2px solid var(--ink); box-shadow:inset 0 0 0 3px #fff; }
    .wd-oak button{ width:100%; min-height:44px; margin-top:12px; padding:0; border:0; background:var(--ink); color:#fff; font-size:14.5px; font-weight:700; cursor:pointer; }
    .wd-oak button:active{ background:#000; }
    .wd-oak :is(input, button, .page):focus-visible{ outline:3px solid #d0502a; outline-offset:2px; } .wd-oak .page:focus-visible{ outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .wd-oak .photos svg{ transition:none; } }`,
  js:(root) => {
    const page = root.querySelector('.page'), button = root.querySelector('button'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let n = 0;
    root.addEventListener('change', (e) => {
      root.style.setProperty('--seat', e.target.style.getPropertyValue('--c'));
      root.querySelector('legend b').textContent = e.target.getAttribute('aria-label');
    });
    button.addEventListener('click', () => { button.textContent = `かごに ${++n}つ`; });
    // 写真だけが動くと分かるように、はじめに1枚ぶんだけ送る
    const timer = setTimeout(() => { if (page.scrollTop === 0) page.scrollTo({ top:176, behavior:still ? 'auto' : 'smooth' }); }, still ? 0 : 800);
    return () => clearTimeout(timer);
  },
}),
] });
})();
