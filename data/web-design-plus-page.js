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
    .wd-stream .paper{ height:128px; padding:17px 16px 10px; overflow-y:auto; background:#fff; font-size:14.5px; line-height:1.8; }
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
  prompt:'ラグビーチームのサイトで、「試合・選手・チケット」を押すと、水色と白の斜めの帯（skewX -20deg）が0.09秒ずれて横から入り、画面をおおった瞬間に中身を替えて、反対側へ抜けるようにして。右の項目へは左から右、左の項目へは逆向きで、合わせて0.8秒。動いている途中に別の項目を押しても、最後に押した画面になるように。',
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
    .wd-slash .wipe span{ position:absolute; top:0; bottom:0; left:-20%; width:140%; transform:translateX(-130%) skewX(-20deg); background:var(--sky); }
    .wd-slash .wipe span + span{ background:#fff; }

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
})();
