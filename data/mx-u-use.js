/* 画面の演出 表現集 — 実務のUI
   目を運ぶ・組みかえる・つなぐ、という画面の演出の考え方を、どのサイトにもある部品へ移した見本。
   型の使い方は data/mx-use-core.js の先頭。 */
(function(){
const IT = {}, CK = '2026年12月25日';

/* ---------- 1 画面いっぱいに開くメニュー（美術館） ---------- */
IT.menu = US.item({
  cls:'uu-menu', name:'画面いっぱいに開くメニュー', en:'Full-screen menu', tags:['メニュー', '階層', '色の面'],
  desc:'町の美術館のサイトです。<b>右上の黄色いボタンの四角が、そのまま画面いっぱいに広がって</b>メニューになり、閉じると同じ四角へ戻ります。どこから出て、どこへしまわれたかが分かります。下の階層は、黒い面が右からすべり出て、黄色い面に残った「今いる段」と並びます。Esc キーは、1回で1段だけ戻ります。',
  html:`
    <div class="bar">
      <a class="logo" href="#home">汐見美術館<span>今日は17時まで</span></a>
      <button type="button" class="tog" aria-expanded="false" aria-controls="uu-menu-nav"><i></i><span>メニュー</span></button>
    </div>
    <div class="page">
      <div class="txt">
        <h3 class="ttl" tabindex="-1">紙の舟、石の舟</h3>
        <p class="lead">2027年4月10日（土）から6月27日（日）まで。1枚の紙と、1つの石から作られた舟が42そう並びます。</p>
      </div>
      <svg class="art" viewBox="0 0 600 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path fill="#d5d6d2" d="M0 0h600v460H0z"/><path fill="#141414" d="M0 318h600v142H0z"/>
        <path fill="#8b8d88" d="M330 230h270v88H372z"/><path fill="#6d6f6b" d="M330 230h270l-96 40z"/><path fill="#a4a6a1" d="M600 230v88h-60l-36-48z"/>
        <path fill="#fff" d="M64 222l142 40 142-40-46 124H110z"/><path fill="#c1c3be" d="M206 262l142-40-46 124h-96z"/>
        <path fill="#fff" d="M206 96l-82 143 82 23z"/><path fill="#a9aba6" d="M206 96l82 143-82 23z"/>
        <path fill="#3a3a39" d="M110 346h192l-34 46H144z"/><path fill="#2a2a29" d="M372 318h228v30H396z"/>
      </svg>
    </div>
    <nav class="menu" id="uu-menu-nav" aria-label="メニュー" inert>
      <ul class="top">
        <li><button type="button" data-sub="ten" aria-expanded="false">展覧会</button></li>
        <li><a href="#collection" data-d="海と舟をめぐる1,860点から、季節ごとに60点を選んで見せています。">コレクション</a></li>
        <li><button type="button" data-sub="kuru" aria-expanded="false">来館の案内</button></li>
        <li><button type="button" data-sub="manabu" aria-expanded="false">学ぶ・参加する</button></li>
        <li><a href="#cafe" data-d="海が見える席が24席あります。展覧会を見ない人も入れます。">カフェと売店</a></li>
      </ul>
      <dl class="info">
        <div><dt>今日</dt><dd>10時から17時<br>最後の入館は16時30分</dd></div>
        <div><dt>観覧料</dt><dd>一般 1,200円<br>高校生まで無料</dd></div>
        <div><dt>休み</dt><dd>月曜日</dd></div>
      </dl>
      <div class="sub" data-k="ten"><button type="button" class="back">戻る</button><h3>展覧会</h3><ul>
        <li><a href="#boats" data-d="2027年4月10日（土）から6月27日（日）まで。1枚の紙と、1つの石から作られた舟が42そう並びます。">紙の舟、石の舟</a></li>
        <li><a href="#sails" data-d="7月17日（土）から9月20日（月）まで。使い終わった帆を縫い直した、大きな布の作品です。">帆布の仕事</a></li>
        <li><a href="#past" data-d="2004年の開館から今までの86本を、図録の表紙で見られます。">これまでの展覧会</a></li></ul></div>
      <div class="sub" data-k="kuru"><button type="button" class="back">戻る</button><h3>来館の案内</h3><ul>
        <li><a href="#hours" data-d="10時から17時まで。金曜日だけ20時まで開いています。">開館時間と観覧料</a></li>
        <li><a href="#map" data-d="汐見駅の南口から、海へ向かって歩いて8分です。">行き方</a></li>
        <li><a href="#care" data-d="車いす6台と、音声の案内を無料で貸しています。">車いす・音声の案内</a></li>
        <li><span class="off">オンライン予約<small>6月1日から使えます</small></span></li></ul></div>
      <div class="sub" data-k="manabu"><button type="button" class="back">戻る</button><h3>学ぶ・参加する</h3><ul>
        <li><a href="#work" data-d="毎月第2土曜日の14時から。小学生から参加できます。">土曜の工作室</a></li>
        <li><a href="#school" data-d="学芸員が、30人までの組に合わせて案内します。">学校の見学</a></li>
        <li><a href="#friends" data-d="年3,000円で、何度でも入館できます。">友の会</a></li></ul></div>
    </nav>`,
  css:`
    .uu-menu{
      --main:#ffd60a;        /* ボタンとメニューの面 */
      --ink:#141414; --art:#d5d6d2; --focus:#0a55c8;
      --open:420ms;          /* 開く */
      --close:280ms;         /* 閉じる。開くより短く */
      --btn:128px; --bar:72px;   /* ボタンの四角。メニューはここから広がる */
      --ease:cubic-bezier(.3, .7, .1, 1);
      position:relative; height:540px; overflow:hidden; color:var(--ink); background:#fff;
    }
    .uu-menu a{ color:inherit; text-decoration:none; }
    .uu-menu :focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .uu-menu .bar{ display:flex; justify-content:space-between; height:var(--bar); }
    .uu-menu .logo{ display:flex; flex-direction:column; justify-content:center; margin-left:32px; font-size:20px; font-weight:800; line-height:1.35; }
    .uu-menu .logo span{ font-size:13px; font-weight:400; }
    .uu-menu .tog{ position:relative; z-index:3; display:flex; align-items:center; justify-content:center; gap:10px; width:var(--btn); border:0; border-radius:0; background:var(--main); color:var(--ink); font-size:15px; font-weight:700; cursor:pointer; }
    .uu-menu .tog:focus-visible{ outline-offset:-6px; }
    .uu-menu .tog i{ position:relative; width:18px; height:12px; }
    .uu-menu .tog i::before, .uu-menu .tog i::after{ content:""; position:absolute; left:0; right:0; top:0; height:2px; background:currentColor; transition:transform var(--close) var(--ease); }
    .uu-menu .tog i::after{ transform:translateY(10px); }
    .uu-menu.on .tog i::before{ transform:translateY(5px) rotate(45deg); }
    .uu-menu.on .tog i::after{ transform:translateY(5px) rotate(-45deg); }
    /* うしろのページ */
    .uu-menu .page{ display:grid; grid-template-columns:minmax(0, 4fr) minmax(0, 7fr); height:calc(100% - var(--bar)); }
    .uu-menu .txt{ align-self:end; padding:0 32px 32px; }
    .uu-menu .ttl{ margin:0 0 16px; font-size:40px; font-weight:800; line-height:1.25; word-break:auto-phrase; }
    .uu-menu .ttl{ --focus:transparent; }   /* 題は押す物ではないので、枠を出さない */
    .uu-menu .lead{ margin:0; font-size:15px; line-height:1.8; }
    .uu-menu .art{ display:block; width:100%; height:100%; background:var(--art); }
    /* メニュー。ボタンの四角と同じ形に切っておき、画面いっぱいへ広げる */
    .uu-menu .menu{ position:absolute; z-index:2; inset:0; display:grid; grid-template-columns:1fr 1fr; padding-top:var(--bar); background:var(--main); visibility:hidden;
      clip-path:inset(0 0 calc(100% - var(--bar)) calc(100% - var(--btn))); transition:clip-path var(--close) var(--ease), visibility 0s var(--close); }
    .uu-menu.on .menu{ visibility:visible; clip-path:inset(-1px); transition:clip-path var(--open) var(--ease), visibility 0s; }
    .uu-menu ul{ list-style:none; margin:0; padding:0; }
    .uu-menu .top{ align-self:end; padding:0 32px 32px; }
    .uu-menu .top li{ border-top:2px solid var(--ink); }
    .uu-menu .top a, .uu-menu .top button{ display:flex; align-items:center; justify-content:space-between; width:100%; min-height:72px; padding:0; border:0; background:none; font-size:30px; font-weight:800; line-height:1.3; text-align:left; cursor:pointer; }
    .uu-menu .top button::after{ content:""; width:12px; height:12px; margin-right:6px; border:solid currentColor; border-width:3px 3px 0 0; transform:rotate(45deg); transition:transform .2s; }
    .uu-menu .top button[aria-expanded=true]::after{ transform:translateX(6px) rotate(45deg); }
    .uu-menu .top a:hover, .uu-menu .top button:hover{ text-decoration:underline; text-decoration-thickness:3px; text-underline-offset:6px; }
    .uu-menu.sel .top [aria-expanded=false], .uu-menu.sel .top a{ color:#5c4e00; }
    .uu-menu .info{ align-self:end; margin:0; padding:0 32px 32px; font-size:15px; }
    .uu-menu .info div{ display:grid; grid-template-columns:80px 1fr; padding:8px 0; }
    .uu-menu .info dt{ font-weight:700; } .uu-menu .info dd{ margin:0; }
    /* 下の階層。黒い面が、右からすべって出る */
    .uu-menu .sub{ position:absolute; z-index:1; top:var(--bar); right:0; bottom:0; width:50%; padding:0 32px 32px; display:flex; flex-direction:column; justify-content:flex-end; background:var(--ink); color:#fff; --focus:var(--main);
      visibility:hidden; clip-path:inset(0 0 0 100%); transition:clip-path var(--close) var(--ease), visibility 0s var(--close); }
    .uu-menu .sub.on{ z-index:2; visibility:visible; clip-path:inset(0); transition:clip-path 360ms var(--ease), visibility 0s; }
    .uu-menu .sub.was{ clip-path:inset(0); transition:visibility 0s 360ms; }   /* 前の面は、次の面がおおうまで残す */
    .uu-menu .sub h3{ margin:0 0 16px; font-size:15px; font-weight:400; }
    .uu-menu .sub li{ border-top:1px solid #6b6b6b; transform:translateX(24px); opacity:0; }
    .uu-menu .sub.on li{ transform:none; opacity:1; transition:transform 300ms var(--ease) calc(60ms + var(--i) * 40ms), opacity 200ms calc(60ms + var(--i) * 40ms); }
    .uu-menu .sub a, .uu-menu .off{ display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0 16px; min-height:73px; margin:0 -8px; padding:0 8px; font-size:20px; font-weight:700; }
    .uu-menu .sub a:hover{ color:var(--main); }
    .uu-menu [aria-current=page]::after{ content:"今ここ"; font-size:13px; font-weight:400; color:var(--main); }
    .uu-menu .top [aria-current=page]::after{ color:inherit; }
    .uu-menu .off{ color:#a8a8a8; } .uu-menu .off small{ font-size:13px; font-weight:400; }
    .uu-menu .back{ display:none; align-items:center; gap:10px; margin:0 auto auto 0; min-height:48px; padding:0 16px 0 0; border:0; background:none; font-size:15px; font-weight:700; cursor:pointer; }
    .uu-menu .back::before{ content:""; width:9px; height:9px; margin-left:4px; border:solid currentColor; border-width:0 0 2px 2px; transform:rotate(45deg); }
    @container (max-width:640px){
      .uu-menu .bar .logo{ margin-left:16px; font-size:18px; }
      .uu-menu .page{ grid-template-columns:1fr; grid-template-rows:1fr auto; }
      .uu-menu .art{ order:-1; min-height:0; }
      .uu-menu .txt{ padding:20px 16px 24px; } .uu-menu .ttl{ margin-bottom:8px; font-size:30px; }
      .uu-menu .menu{ grid-template-columns:1fr; grid-template-rows:auto 1fr; }
      .uu-menu .top{ padding:0 16px; } .uu-menu .top a, .uu-menu .top button{ min-height:56px; font-size:24px; }
      .uu-menu .info{ padding:0 16px 12px; font-size:14px; line-height:1.6; } .uu-menu .info div{ padding:4px 0; }
      .uu-menu .sub{ width:100%; padding:0 16px 16px; } .uu-menu .sub a, .uu-menu .off{ min-height:60px; }
      .uu-menu .back{ display:flex; }
      .uu-menu.sel .top{ visibility:hidden; transition:visibility 0s 360ms; }   /* 黒い面の下にかくれた物は、キーボードでも選べなくする */
    }
    @media (prefers-reduced-motion:reduce){
      .uu-menu .menu, .uu-menu .sub, .uu-menu .sub li, .uu-menu .tog i::before, .uu-menu .tog i::after{ transition:none !important; }
    }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)];
    const tog = $('.tog'), menu = $('.menu'), page = $('.page'), title = $('.ttl'), lead = $('.lead');
    let parent = null;                                            // 今開いている下の階層の、親のボタン
    $$('.sub').forEach((s) => s.querySelectorAll('li').forEach((li, i) => li.style.setProperty('--i', i)));

    function toggle(open){
      root.classList.toggle('on', open); menu.inert = !open; page.inert = open;   // うしろのページは、開いている間は選べない
      tog.setAttribute('aria-expanded', open); tog.querySelector('span').textContent = open ? '閉じる' : 'メニュー';
      if (!open) sub(null);
    }
    function sub(btn){
      $$('.sub.was').forEach((s) => s.classList.remove('was'));
      $$('.sub.on').forEach((s) => { s.classList.remove('on'); if (btn) s.classList.add('was'); });
      $$('.top button').forEach((b) => b.setAttribute('aria-expanded', b === btn));
      parent = btn; root.classList.toggle('sel', !!btn);
      if (!btn) return;
      const s = $('.sub[data-k="' + btn.dataset.sub + '"]'); s.classList.remove('was'); s.classList.add('on');
      s.querySelector('a').focus({ preventScroll:true });         // 開いた面の、はじめの1つへ
    }
    function back(){ const b = parent; sub(null); b.focus({ preventScroll:true }); }

    tog.addEventListener('click', () => toggle(!root.classList.contains('on')));
    $$('.top button').forEach((b) => b.addEventListener('click', () => (b === parent ? back() : sub(b))));
    $$('.back').forEach((b) => b.addEventListener('click', back));
    root.addEventListener('keydown', (e) => {                     // Esc は、1回で1段だけ戻る
      if (e.key !== 'Escape' || !root.classList.contains('on')) return;
      e.preventDefault(); if (parent) back(); else { toggle(false); tog.focus({ preventScroll:true }); }
    });
    const first = $('.sub a'), all = $$('.menu a');               // 見本なので、ページは移らず題と文だけを替える
    const show = (a) => { title.textContent = a.textContent; lead.textContent = a.dataset.d; all.forEach((x) => x.removeAttribute('aria-current')); a.setAttribute('aria-current', 'page'); };
    root.addEventListener('click', (e) => {
      const a = e.target.closest('a'); if (!a) return; e.preventDefault();
      show(a.matches('.logo') ? first : a); toggle(false); title.focus({ preventScroll:true });
    });
    first.setAttribute('aria-current', 'page');
  },
  states:[
    { t:'閉じている', note:'右上の黄色いボタンを押してください。' },
    { t:'開いた', note:'右半分には、来る前に知りたい事（時間・料金・休み）を置きます。', do:async (u) => { await u.wait(60); u.click('.tog'); } },
    { t:'下の階層', note:'「今ここ」の印で、見ているページが分かります。Esc キーで、1つ前の段へ戻ります。', do:async (u) => { await u.wait(60); u.click('.tog'); await u.wait(500); u.click('[data-sub=ten]'); } },
    { t:'使えない項目', note:'まだ使えない「オンライン予約」は消さず、いつから使えるかを書きます。', do:async (u) => { await u.wait(60); u.click('.tog'); await u.wait(500); u.click('[data-sub=kuru]'); } },
    { t:'閉じている途中', note:'黄色い面が、ボタンの四角へ戻る所。この途中でもう一度押すと、その場所から開き直します。', do:async (u) => { u.click('.tog'); await u.wait(600); u.click('.tog'); await u.wait(60); u.root.querySelector('.menu').getAnimations().forEach((a) => a.pause()); } },
    { t:'行った先', note:'メニューで選ぶと閉じて、題と文が替わります。', do:async (u) => { u.click('.tog'); await u.wait(300); u.click('.menu a[href="#cafe"]'); } },
  ],
  from:[['motion-design/hero', '夜行列車のトンネル出口で、題字の色が夜から朝に変わる', '1本の境目が通りすぎると、画面の役目が入れかわる']],
  recipe:[['開く', '420ミリ秒。ボタンの128×72pxの四角から画面いっぱいへ（clip-path の inset）'], ['閉じる', '280ミリ秒。同じ道を戻る'], ['下の階層', '黒い面が右から360ミリ秒。中の行は40ミリ秒ずつ遅れて、右へ24pxの所から入る'], ['字の大きさ', '上の段30px・下の段20px・説明15px（スマホは24・20・14px）'], ['色', '黄 #ffd60a／黒 #141414／白']],
  reduce:'面をすべらせず、押したらすぐに切りかえます。',
  prompt:`美術館のサイトに、画面いっぱいに開くメニューを作ってください。HTML・CSS・JavaScriptだけで作ります。
【見た目】右上に、黄色（#ffd60a）で128×72pxの四角い「メニュー」ボタンを置く。メニューの面も同じ黄色で、字は黒の太字30px。項目は2pxの黒い線で区切る。右半分に、今日の開館時間・料金・休みを書く。
【動き】ボタンの四角が、そのまま画面いっぱいに0.42秒で広がる（clip-pathのinset）。閉じる時は0.28秒で同じ四角へ戻る。途中で押し直したら、その場所から向きを変える。
【下の階層】親の項目を押すと、右半分に黒い面が0.36秒ですべり出て、白い字で子の項目を出す。上の段は左に残す。スマホでは黒い面が全体をおおい、「戻る」を付ける。今見ているページに「今ここ」と書く。まだ使えない項目は、いつから使えるかを書く。
【使いやすさ】ボタンにaria-expandedを付け、開いている間は「閉じる」に替える。うしろのページはinertにする。Escキーは1回で1段だけ戻り、選んでいた場所へ戻す。
【動きを減らす設定】すべらせずに、すぐ切りかえる。
【本番】メニューの面はposition:fixed; inset:0; height:100dvhにして、うしろのスクロールを止める。`,
});

/* ---------- 2 月払いと年払いの料金表（飲食店のシフト作成ソフト） ---------- */
IT.price = US.item({
  cls:'uu-price', name:'月払いと年払いを切りかえる料金表', en:'Pricing table', tags:['料金表', 'くらべる', '人数で変わる'],
  desc:'飲食店のシフトを作るソフトの料金表です。<b>人数を変えると、「いちばん安い」の枠が、合うプランへすべって移ります。</b>おすすめの理由はいつも計算で決まり、ほかの2つには「いくら高いか」が出ます。年払いにすると、12か月のうち2か月分のます目が空になり、安くなる額が形で分かります。',
  html:`
    <div class="head">
      <h3>シフト帳の料金</h3>
      <div class="field"><label for="uu-price-n">働く人の数</label>
        <div class="step"><button type="button" data-d="-1" aria-label="1人へらす">−</button><input id="uu-price-n" type="text" inputmode="numeric" value="24" maxlength="4" aria-describedby="uu-price-err"><button type="button" data-d="1" aria-label="1人ふやす">＋</button><span>人</span></div></div>
      <fieldset class="pay"><legend>払い方</legend>
        <div class="seg"><label><input type="radio" name="uu-price-pay" value="m" checked><span>月払い</span></label><label><input type="radio" name="uu-price-pay" value="y"><span>年払い</span></label></div></fieldset>
      <p class="err" id="uu-price-err" role="alert"></p>
    </div>
    <p class="cap"></p>
    <div class="plans">
      <div class="frame"></div>
      <section class="plan"><p class="why"></p><h4>ライト</h4><p class="yen"><b><span></span></b>円／月</p><p class="sum"></p><div class="year" aria-hidden="true"></div><ul><li>シフトの作成と配布</li><li>休みの希望を集める</li><li>30人まで</li></ul><button type="button"></button></section>
      <section class="plan"><p class="why"></p><h4>スタンダード</h4><p class="yen"><b><span></span></b>円／月</p><p class="sum"></p><div class="year" aria-hidden="true"></div><ul><li>ライトでできること全部</li><li>給与の計算と、人件費の見込み</li><li>150人まで</li></ul><button type="button"></button></section>
      <section class="plan"><p class="why"></p><h4>チェーン</h4><p class="yen"><b><span></span></b>円／月</p><p class="sum"></p><div class="year" aria-hidden="true"></div><ul><li>スタンダードでできること全部</li><li>ほかの店への応援を組む</li><li>300人まで</li></ul><button type="button"></button></section>
    </div>
    <div class="done" role="status"><p>年払いは、10か月分の料金で12か月使えます。途中でやめた時は、残りの月の分をお返しします。</p><button type="button" hidden>取り消す</button></div>`,
  css:`
    .uu-price{
      --main:#c2300f;        /* おすすめの枠。ここだけに使う */
      --ink:#1f1b19; --sub:#5f5854; --line:#cfcac6; --focus:#0b57d0;
      --move:320ms;          /* 枠が移る時間 */
      --ease:cubic-bezier(.3, .7, .1, 1);
      padding:28px 32px 24px; color:var(--ink); background:#fff;
    }
    .uu-price p, .uu-price h3, .uu-price h4, .uu-price ul{ margin:0; padding:0; }
    .uu-price :focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .uu-price .head{ display:flex; flex-wrap:wrap; align-items:center; gap:12px 32px; }
    .uu-price h3{ flex:1; font-size:28px; line-height:1.3; }
    .uu-price .field, .uu-price .pay{ display:flex; align-items:center; gap:12px; margin:0; padding:0; border:0; font-size:14px; white-space:nowrap; } .uu-price .seg{ display:flex; }
    .uu-price .pay legend{ float:left; padding:0; margin-right:12px; }
    .uu-price .step{ display:flex; align-items:center; }
    .uu-price .step button, .uu-price .step input{ height:44px; border:1px solid var(--ink); border-radius:0; background:#fff; text-align:center; }
    .uu-price .step button{ width:44px; font-size:18px; cursor:pointer; }
    .uu-price .step button:hover{ background:#f1efed; }
    .uu-price .step button:disabled{ color:#a29b96; cursor:default; background:#fff; }
    .uu-price .step input{ width:64px; margin:0 -1px; font-size:18px; font-weight:700; font-variant-numeric:tabular-nums; }
    .uu-price .step input[aria-invalid=true]{ border-color:var(--main); box-shadow:inset 0 0 0 1px var(--main); }
    .uu-price .step span{ margin-left:8px; }
    .uu-price .pay label{ position:relative; margin-right:-1px; cursor:pointer; }
    .uu-price .pay input{ position:absolute; inset:0; opacity:0; margin:0; cursor:pointer; }
    .uu-price .pay span{ display:block; min-width:88px; padding:0 16px; border:1px solid var(--ink); line-height:42px; text-align:center; transition:background .15s, color .15s; }
    .uu-price .pay :checked + span{ background:var(--ink); color:#fff; font-weight:700; }
    .uu-price .pay :focus-visible + span{ outline:3px solid var(--focus); outline-offset:2px; }
    .uu-price .err{ flex-basis:100%; color:var(--main); font-size:14px; font-weight:700; text-align:right; } .uu-price .err:empty{ display:none; }
    .uu-price .cap{ margin:16px 0 8px; font-size:14px; color:var(--sub); }
    /* 3つの列。すべる枠は、列の下に1枚だけ置く */
    .uu-price .plans{ position:relative; display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); border:solid var(--ink); border-width:2px 0; }
    .uu-price .frame{ position:absolute; top:-2px; bottom:-2px; left:0; width:33.3333%; border:2px solid var(--main); border-top-width:40px; transform:translateX(calc(var(--at, 1) * 100%)); transition:transform var(--move) var(--ease); }
    .uu-price .plan{ position:relative; display:flex; flex-direction:column; padding:0 24px 24px; }
    .uu-price .plan + .plan::before{ content:""; position:absolute; left:0; top:56px; bottom:24px; width:1px; background:var(--line); transition:opacity .15s; }
    .uu-price .plan.best::before, .uu-price .best + .plan::before{ opacity:0; }
    .uu-price .why{ height:38px; font-size:14px; line-height:38px; white-space:nowrap; color:var(--sub); transition:color .15s; }
    .uu-price .best .why{ background:var(--main); color:#fff; font-weight:700; transition:color .15s .1s, background 0s var(--move); }
    .uu-price h4{ display:flex; align-items:baseline; justify-content:space-between; padding-top:16px; font-size:18px; line-height:1.5; }
    .uu-price .cur h4::after{ content:"今のプラン"; font-size:13px; font-weight:400; }
    .uu-price .yen{ display:flex; align-items:baseline; gap:4px; font-size:14px; }
    .uu-price .yen b{ display:block; overflow:hidden; font-size:44px; line-height:1.3; letter-spacing:-.02em; font-variant-numeric:tabular-nums; } .uu-price .yen span{ display:block; }
    .uu-price .sum{ min-height:48px; font-size:14px; line-height:1.7; color:var(--sub); } .uu-price .sum b{ color:var(--ink); }
    /* 12か月のます目。年払いは、最後の2つが空く */
    .uu-price .year{ display:grid; grid-template-columns:repeat(12, 1fr); gap:3px; margin:8px 0 12px; }
    .uu-price .year i{ position:relative; height:12px; border:1px solid var(--ink); }
    .uu-price .year i::before{ content:""; position:absolute; inset:0; background:var(--ink); transform-origin:bottom; transition:transform .2s; }
    .uu-price.yearly .year i:nth-child(n+11)::before{ transform:scaleY(0); } .uu-price.yearly .year i:nth-child(11)::before{ transition-delay:.08s; }
    .uu-price ul{ flex:1; margin-bottom:16px; list-style:none; font-size:14px; line-height:1.9; }
    .uu-price .plan button, .uu-price .done button{ min-height:44px; border:1px solid var(--ink); border-radius:0; background:#fff; font-size:15px; font-weight:700; cursor:pointer; }
    .uu-price .best button{ background:var(--ink); color:#fff; } .uu-price .plan button:not(:disabled):hover{ background:var(--ink); color:#fff; }
    .uu-price .plan button:disabled{ border-color:transparent; background:#eeebe9; color:#5f5854; cursor:default; }
    .uu-price .over > :not(.why, button){ opacity:.4; }
    .uu-price .done{ display:flex; align-items:center; gap:16px; min-height:44px; margin-top:16px; font-size:14px; } .uu-price .done button{ padding:0 16px; white-space:nowrap; }
    .uu-price [hidden]{ display:none; }
    @container (max-width:720px){
      .uu-price{ padding:20px 16px; }
      .uu-price h3{ flex-basis:100%; } .uu-price .field, .uu-price .pay{ flex:1 1 100%; justify-content:space-between; }
      .uu-price .pay legend{ margin-right:auto; } .uu-price .err{ text-align:left; }
      .uu-price .plans{ grid-template-columns:1fr; grid-auto-rows:1fr; }
      .uu-price .frame{ top:0; bottom:auto; left:-2px; width:calc(100% + 4px); height:33.3333%; border-top-width:40px; transform:translateY(calc(var(--at, 1) * 100%)); }
      .uu-price .plan{ padding:0 16px 20px; } .uu-price .plan + .plan::before{ inset:0 0 auto; width:auto; height:1px; }
      .uu-price .why{ line-height:40px; } .uu-price .sum{ min-height:0; }
    }
    @media (prefers-reduced-motion:reduce){ .uu-price *, .uu-price *::before{ transition:none !important; } }`,
  js:(root) => {
    const PLANS = [{ name:'ライト', base:0, per:220, max:30 }, { name:'スタンダード', base:1800, per:120, max:150 }, { name:'チェーン', base:9800, per:60, max:300 }];
    const now = { plan:0, year:false };                       // 今のプランと払い方
    const input = root.querySelector('.step input'), err = root.querySelector('.err'), els = [...root.querySelectorAll('.plan')], done = root.querySelector('.done');
    const yen = (v) => v.toLocaleString('ja-JP'), still = matchMedia('(prefers-reduced-motion:reduce)');
    let n = 24, year = false, next = null;                    // next … これから変わるプラン
    root.querySelectorAll('.year').forEach((y) => { y.innerHTML = '<i></i>'.repeat(12); });

    function price(el, v){                                    // 上がる時は下から、下がる時は上から入れかわる
      const s = el.querySelector('.yen span'), old = +s.dataset.v; if (old === v) return;
      s.dataset.v = v; s.textContent = yen(v);
      if (old && !still.matches) s.animate([{ transform:'translateY(' + (v > old ? 60 : -60) + '%)', opacity:0 }, { transform:'none', opacity:1 }], { duration:220, easing:'cubic-bezier(.2, .7, .2, 1)' });
    }
    function draw(){
      const month = PLANS.map((p) => p.base + p.per * n), ok = PLANS.map((p) => n <= p.max);
      const best = month.reduce((b, v, i) => (ok[i] && (b < 0 || v < month[b]) ? i : b), -1);   // 使える中で、いちばん安い物
      root.style.setProperty('--at', best); root.classList.toggle('yearly', year);
      root.querySelector('.cap').textContent = n + '人で使う時の料金（税込）';
      els.forEach((el, i) => {
        const m = month[i], off = m * 2, btn = el.querySelector('button'), cur = i === now.plan, same = cur && year === now.year;
        el.classList.toggle('best', i === best); el.classList.toggle('over', !ok[i]); el.classList.toggle('cur', cur);
        el.querySelector('.why').textContent = !ok[i] ? PLANS[i].max + '人まで。' + n + '人では選べません' : i === best ? n + '人なら、いちばん安い' : PLANS[best].name + 'より月' + yen(year ? Math.round((m - month[best]) * 10 / 12) : m - month[best]) + '円高い';
        price(el, year ? Math.round(m * 10 / 12) : m);        // 年払いは、10か月分で12か月使える
        el.querySelector('.sum').innerHTML = year ? '年に1回 <b>' + yen(m * 10) + '円</b> を支払う<br>月払いより <b>' + yen(off) + '円</b> 安い' : '1年で ' + yen(m * 12) + '円<br>年払いなら ' + yen(off) + '円 安い';
        const wait = next && next.plan === i && next.year === year;
        btn.textContent = wait ? '4月1日から変わります' : same ? '今のプランです' : !ok[i] ? '選べません' : cur ? (year ? '年払いに変える' : '月払いに変える') : PLANS[i].name + 'に変える';
        btn.disabled = wait || same || !ok[i];
      });
    }
    function people(v){
      const ok = Number.isInteger(v) && v >= 1 && v <= 300;
      err.textContent = ok ? '' : v > 300 ? '301人からは見積もりを作ります。ここでは300人までの数を入れてください。' : '1から300までの数を入れてください。';
      input.setAttribute('aria-invalid', !ok);
      if (ok) n = v;                                          // まちがった数の間は、前の人数の料金を残す
      root.querySelector('[data-d="-1"]').disabled = n <= 1; root.querySelector('[data-d="1"]').disabled = n >= 300; draw();
    }
    const num = (s) => { const t = s.normalize('NFKC').trim(); return /^\d+$/.test(t) ? +t : NaN; };   // 全角の数字も読む
    input.addEventListener('input', () => { if (input.value.trim()) people(num(input.value)); });
    input.addEventListener('change', () => people(num(input.value)));
    root.querySelectorAll('.step button').forEach((b) => b.addEventListener('click', () => { input.value = Math.min(300, Math.max(1, n + +b.dataset.d)); people(+input.value); }));
    root.querySelectorAll('.pay input').forEach((r) => r.addEventListener('change', () => { year = r.value === 'y'; draw(); }));
    const tell = () => { done.querySelector('p').textContent = next ? '4月1日（木）から、' + PLANS[next.plan].name + 'の' + (next.year ? '年払い' : '月払い') + 'に変わります。それまでは今のプランのままです。' : '年払いは、10か月分の料金で12か月使えます。途中でやめた時は、残りの月の分をお返しします。'; done.querySelector('button').hidden = !next; draw(); };
    els.forEach((el, i) => el.querySelector('button').addEventListener('click', () => { next = { plan:i, year }; tell(); done.querySelector('button').focus({ preventScroll:true }); }));
    done.querySelector('button').addEventListener('click', () => { const p = next.plan; next = null; tell(); els[p].querySelector('button').focus({ preventScroll:true }); });
    draw();
  },
  states:[
    { t:'月払い・24人', note:'今はライト。人がふえたので、スタンダードのほうが安くなっています。' },
    { t:'年払い', note:'10か月分の支払いで12か月使えます。空いた2つのます目が、安くなる分です。', do:async (u) => { await u.wait(60); u.click('[value=y]'); } },
    { t:'12人にへらした', note:'枠がライトへ移りました。今のプランのままでよい、と分かります。', do:async (u) => { await u.wait(60); u.set('.step input', '12'); } },
    { t:'選べないプラン', note:'48人では、30人までのライトを選べません。消さずに、理由を書きます。', do:async (u) => { await u.wait(60); u.set('.step input', '48'); } },
    { t:'まちがえた数', note:'まちがった数の間は、前に入れた24人の料金を残します。', do:async (u) => { await u.wait(60); u.set('.step input', '400'); } },
    { t:'プランを変えた', note:'いつから変わるかを書き、その場で取り消せるようにします。', do:async (u) => { await u.wait(60); u.click('.plan:nth-of-type(2) button'); } },
  ],
  from:[['motion-design/layout', '折詰の仕切りがすべり、選んだおかずに場所をゆずる', '全部を見せたまま、仕切りだけがすべって主役が替わる']],
  recipe:[['枠が移る', '320ミリ秒、cubic-bezier(.3, .7, .1, 1)。3つの列の幅は変えない'], ['金額の入れかわり', '220ミリ秒。上がる時は下から、下がる時は上から'], ['ます目', '12個。年払いは最後の2個が200ミリ秒で空く'], ['計算', 'ライト 220円×人／スタンダード 1,800円＋120円×人／チェーン 9,800円＋60円×人。年払いは10か月分'], ['字の大きさ', '金額44px・プラン名18px・説明14px'], ['色', '枠 #c2300f／文字 #1f1b19／線 #cfcac6']],
  reduce:'枠をすべらせず、金額もすぐに入れかえます。',
  prompt:`飲食店向けのシフト作成ソフトの料金表を、HTML・CSS・JavaScriptだけで作ってください。
【組み方】上に「働く人の数」（−と＋、数字の入力）と「払い方」（月払い・年払い）を置く。下に3つのプランを、影のついたカードではなく、1つの表の3列として細い線で区切って並べる。金額は44pxの太い数字、説明は14px。
【計算】ライトは1人220円で30人まで、スタンダードは1,800円＋1人120円で150人まで、チェーンは9,800円＋1人60円で300人まで。年払いは10か月分で12か月使える。使える中でいちばん安いプランを、おすすめにする。
【動き】おすすめの列を、上の辺が太い赤い枠（#c2300f）で囲む。人数が変わっておすすめが替わったら、枠が0.32秒で次の列へすべる。上の辺に「24人なら、いちばん安い」と理由を書き、ほかの列には「月600円高い」と差を書く。12個のます目を置き、年払いにすると最後の2つが空になる。
【状態】今のプラン、人数が多すぎて選べないプラン（理由つき）、まちがった数、変える予約をした後と取り消し。
【使いやすさ】払い方はラジオボタン、全角の数字も読む。スマホでは3つを縦に並べ、枠は上下にすべらせる。
【動きを減らす設定】枠も金額も、すぐに切りかえる。`,
});

const pick = (...k) => k.map((x) => IT[x]).filter(Boolean);
TABS.push(US.tab({
  intro:'どのサイトやアプリにもある部品に、画面の演出の考え方（目を運ぶ・組みかえる・つなぐ）を1つずつ移しました。上のボタンで<b>途中・失敗・空などの状態</b>を見比べ、コードはそのまま1つのファイルとして使えます。',
  sections:[
    { title:'行きたい所へ案内する', items:pick('menu', 'story', 'dead') },
    { title:'くらべて、決めてもらう', items:pick('price', 'stay', 'tabs') },
    { title:'数と声で、信じてもらう', items:pick('stats', 'voice') },
    { title:'入力と同意で、つまずかせない', items:pick('login', 'consent') },
  ].filter((s) => s.items.length),
}));
})();
