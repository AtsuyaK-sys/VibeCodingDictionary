/* 画面の演出 表現集 — 実務のUI
   目を運ぶ・組みかえる・つなぐ、という画面の演出の考え方を、どのサイトにもある部品へ移した見本。
   型の使い方は data/mx-use-core.js の先頭。 */
(function(){
const IT = {}, CK = '2026年12月25日';
const hold = () => clearTimeout(setTimeout(() => {}, 0) - 1);   // states で「待っている間」を見せ続ける時に使う。直前に始まった待ち時間を止める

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
        <p class="more"><a href="#map">行き方を見る</a></p>
      </div>
      <svg class="art" viewBox="0 0 600 460" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
        <path fill="#d5d6d2" d="M0 0h600v460H0z"/><path fill="#141414" d="M0 318h600v142H0z"/>
        <path fill="#8b8d88" d="M330 230h270v88H372z"/><path fill="#6d6f6b" d="M330 230h270l-96 40z"/><path fill="#a4a6a1" d="M600 230v88h-60l-36-48z"/>
        <path fill="#fff" d="M64 222l142 40 142-40-46 124H110z"/><path fill="#c1c3be" d="M206 262l142-40-46 124h-96z"/>
        <path fill="#fff" d="M206 96l-82 143 82 23z"/><path fill="#a9aba6" d="M206 96l82 143-82 23z"/>
        <path fill="#3a3a39" d="M110 346h192l-34 46H144z"/><path fill="#2a2a29" d="M372 318h228v30H396z"/>
      </svg>
    </div>
    <nav class="menu" id="uu-menu-nav" aria-label="メニュー" tabindex="-1" inert>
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
        <li><a href="#boats" data-d="2027年4月10日（土）から6月27日（日）まで。1枚の紙と、1つの石から作られた舟が42そう並びます。">紙の舟、石の舟<small>6月27日（日）まで</small></a></li>
        <li><a href="#sails" data-d="7月17日（土）から9月20日（月）まで。使い終わった帆を縫い直した、大きな布の作品です。">帆布の仕事<small>7月17日（土）から</small></a></li>
        <li><a href="#past" data-d="2004年の開館から今までの86本を、図録の表紙で見られます。">これまでの展覧会<small>2004年からの86本</small></a></li></ul></div>
      <div class="sub" data-k="kuru"><button type="button" class="back">戻る</button><h3>来館の案内</h3><ul>
        <li><a href="#hours" data-d="10時から17時まで。金曜日だけ20時まで開いています。">開館時間と観覧料<small>10時から17時、一般1,200円</small></a></li>
        <li><a href="#map" data-d="汐見駅の南口から、海へ向かって歩いて8分です。">行き方<small>汐見駅から歩いて8分</small></a></li>
        <li><a href="#care" data-d="車いす6台と、音声の案内を無料で貸しています。">車いす・音声の案内<small>無料で貸しています</small></a></li>
        <li><span class="off">オンライン予約<small>6月1日から使えます</small></span></li></ul></div>
      <div class="sub" data-k="manabu"><button type="button" class="back">戻る</button><h3>学ぶ・参加する</h3><ul>
        <li><a href="#work" data-d="毎月第2土曜日の14時から。小学生から参加できます。">土曜の工作室<small>毎月第2土曜日の14時</small></a></li>
        <li><a href="#school" data-d="学芸員が、30人までの組に合わせて案内します。">学校の見学<small>30人までの組に案内</small></a></li>
        <li><a href="#friends" data-d="年3,000円で、何度でも入館できます。">友の会<small>年3,000円で何度でも</small></a></li></ul></div>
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
    .uu-menu .tog{
      position:relative; z-index:3; display:flex; align-items:center; justify-content:center; gap:10px; width:var(--btn);
      border:0; border-radius:0; background:var(--main); color:var(--ink); font-size:15px; font-weight:700; cursor:pointer;
    }
    .uu-menu .tog:focus-visible{ outline-offset:-6px; }
    .uu-menu .tog i{ position:relative; width:18px; height:12px; }
    .uu-menu .tog i::before, .uu-menu .tog i::after{
      content:""; position:absolute; left:0; right:0; top:0; height:2px; background:currentColor;
      transition:transform var(--close) var(--ease);
    }
    .uu-menu .tog i::after{ transform:translateY(10px); }
    .uu-menu.on .tog i::before{ transform:translateY(5px) rotate(45deg); }
    .uu-menu.on .tog i::after{ transform:translateY(5px) rotate(-45deg); }
    /* うしろのページ */
    .uu-menu .page{ display:grid; grid-template-columns:minmax(0, 4fr) minmax(0, 7fr); height:calc(100% - var(--bar)); }
    .uu-menu .txt{ align-self:end; padding:0 32px 32px; }
    .uu-menu .ttl{ margin:0 0 16px; font-size:40px; font-weight:800; line-height:1.25; word-break:auto-phrase; }
    .uu-menu .ttl{ --focus:transparent; }   /* 題は押す物ではないので、枠を出さない */
    .uu-menu .lead{ margin:0; font-size:15px; line-height:1.8; word-break:auto-phrase; text-wrap:pretty; }
    .uu-menu .more{ margin:8px 0 -8px; font-size:15px; font-weight:700; } .uu-menu .more a{ display:inline-flex; align-items:center; min-height:44px; text-decoration:underline; text-underline-offset:5px; }
    .uu-menu .art{ display:block; width:100%; height:100%; background:var(--art); }
    /* メニュー。ボタンの四角と同じ形に切っておき、画面いっぱいへ広げる */
    .uu-menu .menu{ position:absolute; z-index:2; inset:0; display:grid; grid-template:minmax(0, 1fr) / 1fr 1fr; padding-top:var(--bar); background:var(--main); visibility:hidden;
      clip-path:inset(0 0 calc(100% - var(--bar)) calc(100% - var(--btn))); transition:clip-path var(--close) var(--ease), visibility 0s var(--close); }
    .uu-menu.on .menu{ visibility:visible; clip-path:inset(-1px); transition:clip-path var(--open) var(--ease), visibility 0s; }
    .uu-menu ul{ list-style:none; margin:0; padding:0; }
    .uu-menu .top{ align-self:end; box-sizing:border-box; max-height:100%; overflow:hidden auto; margin-top:-8px; padding:8px 32px 32px; }   /* 項目が多い時は、列の中で送る */
    .uu-menu .top li{ border-top:2px solid var(--ink); }
    .uu-menu .top a, .uu-menu .top button{
      display:flex; align-items:center; justify-content:space-between; width:100%; min-height:72px; padding:0; border:0;
      background:none; font-size:30px; font-weight:800; line-height:1.3; text-align:left; cursor:pointer;
    }
    .uu-menu .top button::after{
      content:""; width:12px; height:12px; margin-right:6px; border:solid currentColor; border-width:3px 3px 0 0;
      transform:rotate(45deg); transition:transform .2s;
    }
    .uu-menu .top button[aria-expanded=true]::after{ transform:translateX(6px) rotate(45deg); }
    .uu-menu .top a:hover, .uu-menu .top button:hover{ text-decoration:underline; text-decoration-thickness:3px; text-underline-offset:6px; }
    .uu-menu.sel .top [aria-expanded=false], .uu-menu.sel .top a{ color:#5c4e00; }
    .uu-menu .info{ align-self:end; margin:0; padding:0 32px 32px; font-size:15px; }
    .uu-menu .info div{ display:grid; grid-template-columns:80px 1fr; padding:8px 0; }
    .uu-menu .info dt{ font-weight:700; } .uu-menu .info dd{ margin:0; }
    /* 下の階層。黒い面が、右からすべって出る */
    .uu-menu .sub{
      position:absolute; z-index:1; top:var(--bar); right:0; bottom:0; width:50%; padding:0 32px 32px; overflow:hidden auto;   /* 項目が多い時は、面の中で送る */
      display:flex; flex-direction:column; justify-content:safe flex-end; background:var(--ink); color:#fff; --focus:var(--main);
      visibility:hidden; clip-path:inset(0 0 0 100%); transition:clip-path var(--close) var(--ease), visibility 0s var(--close); }
    .uu-menu .sub.on{ z-index:2; visibility:visible; clip-path:inset(0); transition:clip-path 360ms var(--ease), visibility 0s; }
    .uu-menu .sub.was{ clip-path:inset(0); transition:visibility 0s 360ms; }   /* 前の面は、次の面がおおうまで残す */
    .uu-menu .sub h3{ margin:0 0 16px; font-size:15px; font-weight:400; }
    .uu-menu .sub li{ border-top:1px solid #6b6b6b; transform:translateX(24px); opacity:0; }
    .uu-menu .sub.on li{ transform:none; opacity:1; transition:transform 300ms var(--ease) calc(60ms + var(--i) * 40ms), opacity 200ms calc(60ms + var(--i) * 40ms); }
    .uu-menu .sub a, .uu-menu .off{
      display:flex; flex-wrap:wrap; align-items:center; align-content:center; justify-content:space-between; gap:0 16px;
      box-sizing:border-box; min-height:76px; margin:0 -8px; padding:0 8px; font-size:20px; font-weight:700; line-height:1.5;
    }
    .uu-menu .sub small{ order:1; flex-basis:100%; font-size:14px; font-weight:400; color:#c9c9c9; }
    .uu-menu .sub a:hover{ color:var(--main); }
    .uu-menu [aria-current=page]::after{ content:"今ここ"; font-size:13px; font-weight:400; color:var(--main); }
    .uu-menu .top [aria-current=page]::after{ color:inherit; }
    .uu-menu .off{ color:#a8a8a8; }
    .uu-menu .back{
      display:none; align-items:center; gap:10px; margin:0 auto auto 0; min-height:48px; padding:0 16px 0 0; border:0;
      background:none; font-size:15px; font-weight:700; cursor:pointer;
    }
    .uu-menu .back::before{ content:""; width:9px; height:9px; margin-left:4px; border:solid currentColor; border-width:0 0 2px 2px; transform:rotate(45deg); }
    @container (max-width:640px){
      .uu-menu .bar .logo{ margin-left:16px; font-size:18px; }
      .uu-menu .page{ grid-template-columns:1fr; grid-template-rows:1fr auto; }
      .uu-menu .art{ order:-1; min-height:0; }
      .uu-menu .txt{ padding:20px 16px 24px; } .uu-menu .ttl{ margin-bottom:8px; font-size:30px; }
      .uu-menu .menu{ grid-template:minmax(0, auto) minmax(min-content, 1fr) / 1fr; }
      .uu-menu .top{ align-self:start; padding:8px 16px 0; } .uu-menu .top a, .uu-menu .top button{ min-height:56px; font-size:24px; }
      .uu-menu .info{ padding:0 16px 12px; font-size:14px; line-height:1.6; } .uu-menu .info div{ padding:4px 0; }
      .uu-menu .sub{ width:100%; padding:0 16px 8px; } .uu-menu .sub h3{ margin:8px 0 12px; }
      .uu-menu .sub ul{ flex:1; display:grid; grid-auto-rows:1fr; } .uu-menu .sub a, .uu-menu .off{ height:100%; font-size:22px; }   /* 行を、下のはしまで広げる */
      .uu-menu .back{ display:flex; }
      .uu-menu.sel .top{ visibility:hidden; transition:visibility 0s 360ms; }   /* 黒い面の下にかくれた物は、キーボードでも選べなくする */
    }
    @media (prefers-reduced-motion:reduce){
      .uu-menu .menu, .uu-menu .sub, .uu-menu .sub li, .uu-menu .tog i::before, .uu-menu .tog i::after{ transition:none !important; }
    }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)];
    const tog = $('.tog'), menu = $('.menu'), page = $('.page'), logo = $('.logo'), title = $('.ttl'), lead = $('.lead');
    let parent = null;                                            // 今開いている下の階層の、親のボタン
    // 同じ所を続けて押した分（前から0.4秒まで）は、受けない。開いた面の項目を、知らずに押させないため。開け閉めのボタンは0.2秒で、途中から向きを変えられる
    let tap = { timeStamp:-1e9 };
    const once = (e) => {
      const near = e.detail ? Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) < 12 : e.isTrusted && !tap.detail;   // detail が 0 はキーボード。押した場所が無いので、間にほかのキーを押したかで見分ける
      const soon = (near || e.target === tap.target) && e.timeStamp - tap.timeStamp < (e.target.closest('.tog') ? 200 : 400); if (soon){ e.preventDefault(); e.stopPropagation(); }
      if (e.type === 'click' && (soon || e.target.closest('button, a'))) tap = e;
    };
    ['mousedown', 'click'].forEach((t) => root.addEventListener(t, once, true));
    root.addEventListener('keydown', (e) => {                     // Tab などで動いた後は、すぐでも別の押し。Enter の押しっぱなしは、1回と数える
      if (e.key !== 'Enter' && e.key !== ' ') tap = { timeStamp:-1e9 }; else if (e.key === 'Enter' && e.repeat) e.preventDefault();
    }, true);
    $$('.sub').forEach((s) => s.querySelectorAll('li').forEach((li, i) => li.style.setProperty('--i', i)));

    function toggle(open){
      root.classList.toggle('on', open); menu.inert = !open; page.inert = logo.inert = open;   // メニューのほかの所は、開いている間は選べない
      tog.setAttribute('aria-expanded', open); tog.querySelector('span').textContent = open ? '閉じる' : 'メニュー';
      if (!open) sub(null);
      else root.scrollIntoView({ block:'nearest', behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });   // 開いた面が画面の外へ出る時だけ、見える所まで送る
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
    const esc = (e) => {                                          // Esc は、1回で1段だけ戻る。余白を押して、焦点が外がわの箱や body へ移った後も受ける
      if (e.key !== 'Escape' || !root.classList.contains('on') || !(root.contains(e.target) || e.target.contains(root))) return;
      e.preventDefault(); if (parent) back(); else { toggle(false); tog.focus({ preventScroll:true }); }
    };
    document.addEventListener('keydown', esc);
    root.addEventListener('keydown', (e) => {                     // Tab は、開いている間、「閉じる」とメニューの中だけを回る
      if (e.key !== 'Tab' || !root.classList.contains('on')) return;
      const stops = [tog, ...$$('.menu a, .menu button')].filter((x) => x.offsetParent && getComputedStyle(x).visibility === 'visible');
      const end = stops.length - 1, from = e.shiftKey ? 0 : end;
      if (document.activeElement === stops[from]){ e.preventDefault(); stops[end - from].focus({ preventScroll:true }); }
    });
    const first = $('.sub a'), all = $$('.menu a'), more = $('.more a');   // 見本なので、ページは移らず題と文だけを替える
    const show = (a) => {
      title.textContent = a.firstChild.textContent; lead.textContent = a.dataset.d; all.forEach((x) => x.removeAttribute('aria-current')); a.setAttribute('aria-current', 'page');
      more.hash = a === first ? '#map' : first.hash; more.textContent = a === first ? '行き方を見る' : '今の展覧会を見る';   // 題の次の Tab で届く、ページの中のリンク
    };
    root.addEventListener('click', (e) => {
      const a = e.target.closest('a'); if (!a) return; e.preventDefault();
      show(all.find((x) => x.hash === a.hash) || first); toggle(false); title.focus({ preventScroll:true });
    });
    show(first); return () => document.removeEventListener('keydown', esc);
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
【下の階層】親の項目を押すと、右半分に黒い面が0.36秒ですべり出て、白い字で子の項目と短い説明を出す。上の段は左に残す。スマホでは黒い面が全体をおおい、「戻る」を付ける。今見ているページに「今ここ」と書く。まだ使えない項目は、いつから使えるかを書く。
【使いやすさ】ボタンにaria-expandedを付け、開いている間は「閉じる」に替える。メニューのほかの所（ロゴ・本文・フッター）は全部inertにし、Tabキーはメニューの中だけを回す。Escキーは1回で1段だけ戻り、選んでいた場所へ戻す。余白を押した後も効くようにする。項目を選んだら、焦点を新しい題へ移す。同じ所を続けて押した分は、メニューのボタンは0.2秒、ほかは0.4秒まで1回と数える。
【動きを減らす設定】すべらせずに、すぐ切りかえる。
【本番】メニューの面はposition:fixed; inset:0; height:100dvhにして、うしろのスクロールを止める。項目が多い時は、面の中で送る。`,
});

/* ---------- 2 月払いと年払いの料金表（飲食店のシフト作成ソフト） ---------- */
IT.price = US.item({
  cls:'uu-price', name:'月払いと年払いを切りかえる料金表', en:'Pricing table', tags:['料金表', 'くらべる', '人数で変わる'],
  desc:'飲食店のシフトを作るソフトの料金表です。<b>人数を変えると、「いちばん安い」の枠が、合うプランへすべって移ります。</b>おすすめの理由はいつも計算で決まり、ほかの2つには「いくら高いか」が出ます。年払いにすると、12か月のうち2か月分のます目が空になり、安くなる額が形で分かります。',
  html:`
    <div class="box">
    <div class="head">
      <h3>シフト帳の料金</h3>
      <div class="field"><label for="uu-price-n">働く人の数</label>
        <div class="step"><button type="button" data-d="-1" aria-label="1人へらす">−</button><input id="uu-price-n" type="text" inputmode="numeric" value="24" maxlength="4" aria-describedby="uu-price-note"><button type="button" data-d="1" aria-label="1人ふやす">＋</button><span>人</span></div></div>
      <fieldset class="pay"><legend>払い方</legend>
        <div class="seg"><label><input type="radio" name="uu-price-pay" value="m" checked><span>月払い</span></label><label><input type="radio" name="uu-price-pay" value="y"><span>年払い</span></label></div></fieldset>
    </div>
    <div class="line"><p class="cap"></p><p class="tell" id="uu-price-note"><span class="hint"></span><span class="err" role="alert"></span></p></div>
    <div class="rail" aria-hidden="true"><i></i><p>ライト<b></b></p><p>スタンダード<b></b></p><p>チェーン<b></b></p></div>
    <div class="plans">
      <div class="frame"></div>
      <section class="plan"><p class="why"></p><h4>ライト</h4><p class="yen"><b><span></span></b>円／月</p><p class="sum"></p><div class="year" aria-hidden="true"></div><ul><li>シフトの作成と配布</li><li>休みの希望を集める</li><li>30人まで</li></ul><button type="button"></button></section>
      <section class="plan"><p class="why"></p><h4>スタンダード</h4><p class="yen"><b><span></span></b>円／月</p><p class="sum"></p><div class="year" aria-hidden="true"></div><ul><li>ライトでできること全部</li><li>給与と人件費の見込み</li><li>150人まで</li></ul><button type="button"></button></section>
      <section class="plan"><p class="why"></p><h4>チェーン</h4><p class="yen"><b><span></span></b>円／月</p><p class="sum"></p><div class="year" aria-hidden="true"></div><ul><li>スタンダードでできること全部</li><li>ほかの店への応援を組む</li><li>300人まで</li></ul><button type="button"></button></section>
    </div>
    <div class="done"><p role="status" tabindex="-1">年払いは、10か月分の料金で12か月使えます。途中でやめた時は、残りの月の分をお返しします。</p><button type="button" class="swap" hidden></button><button type="button" class="no" hidden>取り消す</button></div>
    </div>`,
  css:`
    .uu-price{
      --main:#c2300f;        /* おすすめの枠。ここだけに使う */
      --ink:#1f1b19; --sub:#5f5854; --line:#cfcac6; --focus:#0b57d0;
      --move:320ms;          /* 枠が移る時間 */
      --ease:cubic-bezier(.3, .7, .1, 1);
      color:var(--ink); background:#fff;
    }
    .uu-price .box{ padding:28px 32px 24px; }
    .uu-price p, .uu-price h3, .uu-price h4, .uu-price ul{ margin:0; padding:0; }
    .uu-price :focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .uu-price .head{ display:flex; flex-wrap:wrap; align-items:center; gap:12px 32px; }
    .uu-price h3{ flex:1; font-size:28px; line-height:1.3; }
    .uu-price .field, .uu-price .pay{ display:flex; align-items:center; gap:12px; margin:0; padding:0; border:0; font-size:14px; white-space:nowrap; }
    .uu-price .seg{ display:flex; }
    .uu-price .pay legend{ float:left; padding:0; margin-right:12px; }
    .uu-price .step{ display:flex; align-items:center; }
    .uu-price .step button, .uu-price .step input{ height:44px; border:1px solid var(--ink); border-radius:0; background:#fff; text-align:center; }
    .uu-price .step button{ width:44px; font-size:18px; cursor:pointer; }
    .uu-price .step button:hover{ background:#f1efed; }
    .uu-price .step [aria-disabled=true]{ color:#a29b96; cursor:default; background:#fff; }
    .uu-price .step input{ width:64px; margin:0 -1px; font-size:18px; font-weight:700; font-variant-numeric:tabular-nums; }
    .uu-price .step input[aria-invalid=true]{ border-color:var(--main); box-shadow:inset 0 0 0 1px var(--main); }
    .uu-price .step span{ margin-left:8px; }
    .uu-price .pay label{ position:relative; margin-right:-1px; cursor:pointer; }
    .uu-price .pay input{ position:absolute; inset:0; opacity:0; margin:0; cursor:pointer; }
    .uu-price .pay span{
      display:block; min-width:88px; padding:0 16px; border:1px solid var(--ink); line-height:42px; text-align:center;
      transition:background .15s, color .15s;
    }
    .uu-price .pay :checked + span{ background:var(--ink); color:#fff; font-weight:700; }
    .uu-price .pay :focus-visible + span{ outline:3px solid var(--focus); outline-offset:2px; }
    /* 表の上の1行。右の知らせの場所はいつも取っておき、赤い字が出ても表を動かさない */
    .uu-price .line{ display:flex; flex-wrap:wrap; justify-content:space-between; gap:0 24px; margin:16px 0 8px; font-size:14px; line-height:24px; color:var(--sub); }
    .uu-price .cap span{ display:inline-block; } .uu-price .tell{ word-break:auto-phrase; } .uu-price :is(.err, .hint.ng, .done.ng p){ color:var(--main); font-weight:700; }
    /* 3つの列。すべる枠は、列の下に1枚だけ置く */
    .uu-price .plans{ position:relative; display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); border:solid var(--ink); border-width:2px 0; }
    .uu-price .frame{
      position:absolute; top:-2px; bottom:-2px; left:0; width:33.3333%; border:2px solid var(--main); border-top-width:40px;
      transform:translateX(calc(var(--at, 1) * 100%)); overflow-anchor:none;   /* 枠が移っても、ブラウザがページの高さを枠に合わせて直さないようにする */
    }
    .uu-price.slide .frame{ z-index:1; pointer-events:none; transition:transform var(--move) var(--ease); }   /* 人数を変えた時だけ、字の上をすべらせる。画面の幅が変わった時は、すぐに合わせる */
    .uu-price .plan{ position:relative; display:flex; flex-direction:column; padding:0 24px 24px; }
    .uu-price .plan + .plan::before{ content:""; position:absolute; left:0; top:56px; bottom:24px; width:1px; background:var(--line); transition:opacity .15s; }
    .uu-price .plan.best::before, .uu-price .best + .plan::before{ opacity:0; }
    .uu-price .why{ height:38px; font-size:14px; line-height:38px; white-space:nowrap; color:var(--sub); transition:color .15s; }
    .uu-price .best .why{ background:var(--main); color:#fff; font-weight:700; transition:color .15s .1s, background 0s var(--move); }
    .uu-price h4{ display:flex; align-items:baseline; justify-content:space-between; padding-top:16px; font-size:18px; line-height:1.5; }
    .uu-price .cur h4::after{ content:"今のプラン"; font-size:13px; font-weight:400; }
    .uu-price .yen{ display:flex; flex-wrap:wrap; align-items:baseline; gap:4px; font-size:14px; }
    .uu-price .yen b{ display:block; overflow:hidden; font-size:44px; line-height:1.3; letter-spacing:-.02em; font-variant-numeric:tabular-nums; }
    .uu-price .yen span{ display:block; }
    .uu-price .sum{ min-height:48px; font-size:14px; line-height:1.7; color:var(--sub); } .uu-price .sum b{ color:var(--ink); }
    /* 12か月のます目。年払いは、最後の2つが空く */
    .uu-price .year{ display:grid; grid-template-columns:repeat(12, 1fr); gap:3px; margin:8px 0 12px; }
    .uu-price .year i{ position:relative; height:12px; border:1px solid var(--ink); }
    .uu-price .year i::before{ content:""; position:absolute; inset:0; background:var(--ink); transform-origin:bottom; transition:transform .2s; }
    .uu-price.yearly .year i:nth-child(n+11)::before{ transform:scaleY(0); } .uu-price.yearly .year i:nth-child(11)::before{ transition-delay:.08s; }
    .uu-price ul{ flex:1; margin-bottom:16px; list-style:none; font-size:14px; line-height:1.9; }
    .uu-price .plan button, .uu-price .done button{
      min-height:44px; border:1px solid var(--ink); border-radius:0; background:#fff; font-size:15px; font-weight:700;
      cursor:pointer;
    }
    .uu-price .best button{ background:var(--ink); color:#fff; } .uu-price .plan button:not([aria-disabled=true]):hover{ background:var(--ink); color:#fff; }
    .uu-price .done p:focus{ outline:none !important; }
    .uu-price :is(.plan, .done) [aria-disabled=true]{ border-color:transparent; background:#eeebe9; color:#5f5854; cursor:default; }
    .uu-price .over > :not(.why, button){ opacity:.4; }
    /* ボタンの場所は、文の長さや、となりのボタンが消えた事で変えない。続けて押した時に、別のボタンへ当たらないように */
    .uu-price .done{ display:flex; align-items:flex-start; gap:16px; min-height:68px; margin-top:16px; font-size:14px; word-break:auto-phrase; text-wrap:pretty; }
    .uu-price .done p{ flex:1; padding:10px 0; line-height:24px; } .uu-price .done button{ padding:0 16px; white-space:nowrap; }
    .uu-price .done .no[hidden]{ display:block; visibility:hidden; }    /* 「取り消す」が消えても、高さを変えない */
    .uu-price :is(.done, .plan, .rail, .tell){ scroll-margin:12px; } .uu-price .rail{ display:none; }
    @container (max-width:900px){ .uu-price .tell{ order:-1; flex-basis:100%; min-height:24px; text-align:right; } }
    @container (max-width:760px){                 /* 3列のまま、少しつめる */
      .uu-price .box{ padding:20px; } .uu-price h3{ flex-basis:100%; } .uu-price .pay{ margin-left:auto; }
      .uu-price .tell{ text-align:left; }
      .uu-price .plan{ padding:0 14px 20px; } .uu-price .why{ font-size:13px; } .uu-price .yen b{ font-size:36px; }
    }
    @container (max-width:640px){                 /* たてに積み、枠は上下にすべる */
      .uu-price .box{ padding:20px 16px; } .uu-price .why{ font-size:14px; } .uu-price .yen b{ font-size:44px; }
      .uu-price .field, .uu-price .pay{ flex:1 1 100%; justify-content:space-between; }
      .uu-price .pay legend{ margin-right:auto; } .uu-price .tell{ min-height:48px; }
      /* 3つの金額と枠を、人数の欄のすぐ下にも小さく写す。たてに積むと、枠の移る先が画面の外になるため */
      .uu-price .rail{ position:relative; display:grid; grid-template-columns:repeat(3, 1fr); margin-bottom:16px; border:1px solid var(--line); font-size:12px; line-height:1.5; }
      .uu-price .rail p{ padding:6px 4px 6px 7px; } .uu-price .rail b{ display:block; font-size:16px; font-variant-numeric:tabular-nums; } .uu-price .rail .over{ opacity:.4; }
      .uu-price .rail i{ position:absolute; inset:-1px auto -1px 0; box-sizing:border-box; width:33.3333%; border:2px solid var(--main); transform:translateX(calc(var(--at, 1) * 100%)); overflow-anchor:none; } .uu-price.slide .rail i{ transition:transform var(--move) var(--ease); }
      .uu-price .plans{ grid-template-columns:1fr; grid-auto-rows:1fr; }
      .uu-price .frame{ top:0; bottom:auto; left:-2px; width:calc(100% + 4px); height:33.3333%; border-top-width:40px; transform:translateY(calc(var(--at, 1) * 100%)); }
      .uu-price .plan{ padding:0 16px 20px; } .uu-price .plan + .plan::before{ inset:0 0 auto; width:auto; height:1px; }
      .uu-price .why{ line-height:40px; } .uu-price .sum{ min-height:0; }
      .uu-price .done{ flex-wrap:wrap; gap:8px 16px; } .uu-price .done p{ flex-basis:100%; padding:0; } .uu-price .done button{ padding:0 12px; } .uu-price .swap{ order:1; }
    }
    @media (prefers-reduced-motion:reduce){ .uu-price *, .uu-price *::before{ transition:none !important; } }`,
  js:(root) => {
    const PLANS = [{ name:'ライト', base:0, per:220, max:30 }, { name:'スタンダード', base:1800, per:120, max:150 }, { name:'チェーン', base:9800, per:60, max:300 }];
    const now = { plan:0, year:false };                       // 今のプランと払い方
    const $ = (q) => root.querySelector(q), input = $('.step input'), err = $('.err'), hint = $('.hint'), els = [...root.querySelectorAll('.plan')], rail = [...root.querySelectorAll('.rail p')];
    const done = $('.done'), told = $('.done p'), swap = $('.swap'), no = $('.no'), still = matchMedia('(prefers-reduced-motion:reduce)');
    const yen = (v) => v.toLocaleString('ja-JP'), cost = (i, v) => PLANS[i].base + PLANS[i].per * v;
    const LIMIT = '1人から300人まで選べます。', TYPING = '打ち終えたら、Enterキーか、欄の外を押してください。';
    let n = 24, year = false, next = null, at = -1, timer = 0;   // next … これから変わるプラン（押した時の人数と払い方も控える）／at … 枠のある所
    let bad = false, fresh = false, ask = -1, undone = false;    // bad … 欄の数がまちがい／fresh … 押しているさいちゅうに人数が変わった／ask … もう一度押してもらうプラン／undone … 取り消したばかり
    // 同じ所を続けて押した分（前から0.4秒まで）は、受けない。予約した直後に取り消させないため
    let tap = { timeStamp:-1e9 };
    const once = (e) => {
      const near = e.detail ? Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) < 12 : e.isTrusted && !tap.detail;   // detail が 0 はキーボード。押した場所が無いので、間にほかのキーを押したかで見分ける
      const soon = (near || e.target === tap.target) && e.timeStamp - tap.timeStamp < 400; if (soon){ e.preventDefault(); e.stopPropagation(); }
      const act = e.target.closest('.plan button, .done button');
      if (e.type === 'mousedown'){ fresh = false; if (act && input.matches(':focus')) e.preventDefault(); }      // 打った数は、押し終わってから決める。押しているさいちゅうに表が書きかわると、ボタンが逃げるため
      else { if (soon || act) tap = e; if (!soon && act && input.matches(':focus')) input.blur(); }
    };
    ['mousedown', 'click'].forEach((t) => root.addEventListener(t, once, true));
    root.addEventListener('keydown', (e) => {                     // Tab などで動いた後は、すぐでも別の押し。Enter の押しっぱなしは、1回と数える
      if (e.key !== 'Enter' && e.key !== ' ') tap = { timeStamp:-1e9 }; else if (e.key === 'Enter' && e.repeat && !e.target.closest('.step')) e.preventDefault();
    }, true);
    // 画面の外にある時だけ、見える所まで送る。高さが変わった直後は、ブラウザが場所を直すので、その次に送る
    const see = (e) => requestAnimationFrame(() => setTimeout(() => e.scrollIntoView({ block:'nearest', behavior:still.matches ? 'auto' : 'smooth' })));
    root.querySelectorAll('.year').forEach((y) => { y.innerHTML = '<i></i>'.repeat(12); });

    function price(el, v){                                    // 上がる時は下から、下がる時は上から入れかわる
      const s = el.querySelector('.yen span'), old = +s.dataset.v; if (old === v) return;
      s.dataset.v = v; s.textContent = yen(v);
      if (old && !still.matches) s.animate([{ transform:'translateY(' + (v > old ? 60 : -60) + '%)', opacity:0 }, { transform:'none', opacity:1 }], { duration:220, easing:'cubic-bezier(.2, .7, .2, 1)' });
    }
    function draw(){
      const month = PLANS.map((p, i) => cost(i, n)), ok = PLANS.map((p) => n <= p.max);
      const shown = month.map((v) => (year ? Math.round(v * 10 / 12) : v));                      // 画面に出す金額。年払いは、10か月分で12か月使える
      const best = month.reduce((b, v, i) => (ok[i] && (b < 0 || v < month[b]) ? i : b), -1);   // 使える中で、いちばん安い物
      if (at >= 0 && at !== best && !still.matches){          // 枠がすべり終わるまで、理由の文は出さない。赤い帯と文がずれて見えるため
        root.classList.add('slide'); clearTimeout(timer); timer = setTimeout(() => root.classList.remove('slide'), 340);
        root.querySelectorAll('.why').forEach((e) => e.animate([{ color:'transparent', offset:0 }, { color:'transparent', offset:.95 }], 340));
      }
      at = best;
      root.style.setProperty('--at', best); root.classList.toggle('yearly', year);
      root.querySelector('.cap').innerHTML = '<span>' + n + '人で使う時の料金（税込）。</span><span>' + (year ? '黒は支払う月、白は支払わない月です。' : '黒います目が、支払う月です。') + '</span>';
      els.forEach((el, i) => {
        const m = month[i], off = m * 2, btn = el.querySelector('button'), cur = i === now.plan, same = cur && year === now.year;
        el.classList.toggle('best', i === best); el.classList.toggle('over', !ok[i]); el.classList.toggle('cur', cur);
        el.querySelector('.why').textContent = !ok[i] ? PLANS[i].max + '人まで。' + n + '人では選べません'
          : i === best ? n + '人なら、いちばん安い'
          : shown[i] === shown[best] ? PLANS[best].name + 'と同じ金額'
          : PLANS[best].name + 'より月' + yen(shown[i] - shown[best]) + '円高い';                 // 差は、画面に出した金額どうしで引く
        price(el, shown[i]); rail[i].lastChild.textContent = yen(shown[i]) + '円'; rail[i].classList.toggle('over', !ok[i]);
        el.querySelector('.sum').innerHTML = year
          ? '年に1回 <b>' + yen(m * 10) + '円</b> を支払う<br>月払いより <b>' + yen(off) + '円</b> 安い'
          : '1年で ' + yen(m * 12) + '円<br>年払いなら ' + yen(off) + '円 安い';
        const mine = next && next.plan === i, wait = mine && next.year === year;
        btn.textContent = bad ? '人数を直すと選べます' : i === ask ? '月' + yen(shown[i]) + '円で決める' : !ok[i] ? (cur || wait ? n + '人では使えません' : '選べません') : wait ? '4月1日から変わります' : same ? '今のプランです'
          : cur || mine ? (year ? '年払いに変える' : '月払いに変える') : PLANS[i].name + 'に変える';
        btn.setAttribute('aria-disabled', !!(bad || wait || same || !ok[i]));                       // disabled にすると、押した人の焦点が消える
      });
      tell();
    }
    function tell(){                                          // 表の下の文。予約の後に人数を変えて、使えなくなった時も知らせる
      const p = next && PLANS[next.plan], over = next && n > p.max;
      const sum = (v) => v + '人なら' + (next.year ? '年に1回' + yen(cost(next.plan, v) * 10) : '月' + yen(cost(next.plan, v))) + '円';
      const s = undone ? '予約を取り消しました。今のプランのままです。' : !next ? '年払いは、10か月分の料金で12か月使えます。途中でやめた時は、残りの月の分をお返しします。'
        : over ? '予約した' + p.name + 'は' + p.max + '人までなので、' + n + '人では使えません。' + PLANS[at].name + 'に変えるか、予約を取り消してください。'
        : '4月1日（木）から、' + p.name + 'の' + (next.year ? '年払い' : '月払い') + 'に変わります。' + sum(next.n) + (n === next.n ? '' : '、' + sum(n)) + 'です。それまでは今のプランのままです。';
      if (told.textContent !== s) told.textContent = s;       // 同じ文は、くり返し読み上げさせない
      if (hint.textContent !== TYPING) hint.textContent = bad ? '' : over ? '予約した' + p.name + 'は' + p.max + '人までです。表の下で選び直せます。' : LIMIT;   // 表の下は、画面の外の事がある
      hint.classList.toggle('ng', !!over); done.classList.toggle('ng', !!over); no.hidden = !next; swap.hidden = !over; swap.textContent = bad ? '人数を直すと選べます' : PLANS[at].name + 'に変える'; swap.setAttribute('aria-disabled', bad);
    }
    function people(v){                                       // 人数を決める。まちがった数の間は、前の人数の料金を残し、プランは選ばせない
      bad = !(Number.isInteger(v) && v >= 1 && v <= 300); ask = -1; undone = false;
      hint.textContent = ''; input.setAttribute('aria-invalid', bad);
      err.textContent = !bad ? '' : v > 300 ? '301人からは見積もりを作ります。ここでは300人までの数を入れてください。' : '人数は、1から300までの整数で入れてください。';
      if (!bad){ fresh = fresh || v !== n; n = v; input.value = v; }
      $('[data-d="-1"]').setAttribute('aria-disabled', n <= 1); $('[data-d="1"]').setAttribute('aria-disabled', n >= 300); draw();
    }
    const read = () => { const t = input.value.normalize('NFKC').trim(); people(/^\d+$/.test(t) ? +t : NaN); };   // 全角の数字も読む
    // 打っている途中の数（「40」の4）では決めない。Enter か、欄を出た時に決める
    input.addEventListener('input', () => { hint.textContent = TYPING; err.textContent = ''; input.setAttribute('aria-invalid', false); });
    input.addEventListener('change', read); input.addEventListener('blur', () => { if (hint.textContent === TYPING) read(); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing){ read(); first = true; see($(bad ? '.tell' : '.rail')); } });   // スマホの鍵盤が出ていても、変わった金額か、まちがいのわけを見せる
    function step(d){                                         // まちがった数の後は、まず前の人数へ戻す
      if (bad){ people(n); hint.textContent = '前に決めた' + n + '人に戻しました。'; } else people(Math.min(300, Math.max(1, n + d)));
    }
    root.querySelectorAll('.step button').forEach((b) => b.addEventListener('click', () => step(+b.dataset.d)));
    input.addEventListener('keydown', (e) => {                    // 上下の矢印キーでも、1人ずつ変えられる
      const d = { ArrowUp:1, ArrowDown:-1 }[e.key]; if (!d || e.isComposing) return;
      e.preventDefault(); if (hint.textContent === TYPING) read(); if (!bad) step(d);
    });
    let first = false;                                        // 欄を押したら（Enter で決めた後も）、前の数を全部選ぶ。「24」のまん中に書き足させないため
    input.addEventListener('focus', () => { first = true; }); input.addEventListener('click', () => { if (first) input.select(); first = false; });
    root.querySelectorAll('.pay input').forEach((r) => r.addEventListener('change', () => { year = r.value === 'y'; ask = -1; undone = false; draw(); }));
    function news(){ told.focus({ preventScroll:true }); see(done); }     // 焦点は知らせの文へ。Enter を続けて押しても、予約と取り消しが入れかわらない。次の Tab で「取り消す」に届く
    function book(i){ next = { plan:i, year, n }; ask = -1; undone = false; draw(); news(); }
    els.forEach((el, i) => el.querySelector('button').addEventListener('click', (e) => {
      if (bad) return input.focus();                          // わけの書いてある欄へもどす
      if (e.currentTarget.getAttribute('aria-disabled') === 'true') return;
      if (e.detail && fresh){ ask = i; draw(); return see(el); }       // 数を打ってすぐに押した時は、変わった金額を先に見せる
      book(i);
    }));
    swap.addEventListener('click', (e) => {
      if (bad) return input.focus();
      if (e.detail && fresh) return see(done);                // 数を打ってすぐに押した時は、変わった行き先を先に見せる
      book(at);
    });
    no.addEventListener('click', () => { next = null; undone = true; draw(); news(); });
    draw();
  },
  states:[
    { t:'月払い・24人', note:'今はライト。人がふえたので、スタンダードのほうが安くなっています。' },
    { t:'年払い', note:'10か月分の支払いで12か月使えます。空いた2つのます目が、安くなる分です。', do:async (u) => { await u.wait(60); u.click('[value=y]'); } },
    { t:'12人にへらした', note:'枠がライトへ移りました。今のプランのままでよい、と分かります。', do:async (u) => { await u.wait(60); u.set('.step input', '12'); } },
    { t:'選べないプラン', note:'48人では、30人までのライトを選べません。消さずに、理由を書きます。', do:async (u) => { await u.wait(60); u.set('.step input', '48'); } },
    { t:'まちがえた数', note:'まちがった数の間は、前に決めた24人の料金を残し、プランも選べなくします。打っている途中の数では、料金を変えません。', do:async (u) => { await u.wait(60); u.set('.step input', '400'); } },
    { t:'プランを変えた', note:'いつから変わるかを書き、その場で取り消せるようにします。', do:async (u) => { await u.wait(60); u.click('.plan:nth-of-type(2) button'); } },
    { t:'予約と合わない人数', note:'予約した後に200人へふやした所。使えなくなった事を知らせ、選び直すか、取り消すかを出します。', do:async (u) => { await u.wait(60); u.click('.plan:nth-of-type(2) button'); await u.wait(60); u.set('.step input', '200'); } },
  ],
  from:[['motion-design/layout', '折詰の仕切りがすべり、選んだおかずに場所をゆずる', '全部を見せたまま、仕切りだけがすべって主役が替わる']],
  recipe:[['枠が移る', '320ミリ秒、cubic-bezier(.3, .7, .1, 1)。3つの列の幅は変えない'], ['金額の入れかわり', '220ミリ秒。上がる時は下から、下がる時は上から'], ['ます目', '12個。年払いは最後の2個が200ミリ秒で空く'], ['計算', 'ライト 220円×人／スタンダード 1,800円＋120円×人／チェーン 9,800円＋60円×人。年払いは10か月分'], ['字の大きさ', '金額44px・プラン名18px・説明14px'], ['色', '枠 #c2300f／文字 #1f1b19／線 #cfcac6']],
  reduce:'枠をすべらせず、金額もすぐに入れかえます。',
  prompt:`飲食店のシフト作成ソフトの料金表を、HTML・CSS・JavaScriptだけで作ってください。
【組み方】上に「働く人の数」（−と＋、数字の入力）と「払い方」（月払い・年払い）。はじめは24人・月払い、今のプランはライト。下に3つのプランを、カードでなく1つの表の3列として細い線で区切る。金額は44pxの太い数字。
【中身】ライト：シフトの作成と配布、休みの希望を集める、30人まで。スタンダード：ライトの全部、給与と人件費の見込み、150人まで。チェーン：スタンダードの全部、ほかの店への応援、300人まで。
【計算】ライトは1人220円で30人まで、スタンダードは1,800円＋1人120円で150人まで、チェーンは9,800円＋1人60円で300人まで。人数は1〜300人で、301人からは「見積もりを作ります」と書く。年払いは10か月分を先に払い、大きい数字は12で割った1か月あたり（四捨五入）。その下に、月払いは「1年で〇円／年払いなら〇円安い」、年払いは「年に1回〇円／月払いより〇円安い」。使える中でいちばん安い物をおすすめにする。
【動き】おすすめの列を、上の辺が太い赤い枠（#c2300f）で囲む。おすすめが替わったら、枠が0.32秒で次の列へすべり、止まってから理由の文を出す。上の辺に「24人なら、いちばん安い」、ほかの列に「月600円高い」と差を書く（表に出した金額で引く）。12個のます目は12か月で、年払いは最後の2つを空にし、「黒は支払う月、白は支払わない月」と書く。
【人数】打っている途中では決めず、Enterか欄を出た時に決める。まちがった数の間は前の料金を残し、プランは選ばせず、わけを書く。打ってすぐプランを押した時は、先に新しい金額を見せる（ボタンは「月4,680円で決める」）。上下の矢印キーでも変えられる。
【状態】今のプラン、選べないプラン（理由つき）。表の下には、ふだんは「途中でやめた時は、残りの月の分をお返しします。」。「〇〇に変える」を押すと、表の下に「4月1日（木）から、スタンダードの月払いに変わります。」と「取り消す」を出す。予約の後に人数を変えて使えなくなったら、知らせて選び直させる（まちがった数の間は、選び直すボタンも使えない形にする）。
【使いやすさ】払い方はラジオボタン、全角の数字も読む。押せないボタンはaria-disabledにし、同じ所を0.4秒以内に続けて押した分は1回と数える。予約と取り消しの後、焦点は知らせの文へ移し、Enterを続けて押しても反対の役目が動かないようにする。スマホでは縦に並べ、人数の欄の下に3つの金額と枠を小さく写し、押した後は知らせまで送る。
【動きを減らす設定】枠も金額も、すぐに切りかえる。`,
});

/* ---------- 3 一覧から記事へつながる切りかえ（私鉄の沿線だより） ---------- */
IT.story = US.item({
  cls:'uu-story', name:'一覧から記事へ、絵と題がつながる切りかえ', en:'List to detail transition', tags:['一覧と記事', '画面の切りかえ', '戻る'],
  desc:'私鉄の沿線だよりの、一覧と記事です。押した絵と題が、<b>そのまま大きくなって記事の先頭に入り、戻ると元の場所へ帰ります。</b>「どれを開いたか」「どこへ戻ったか」を、目で追えます。絵と題は一覧にもうあるので、待たせずに先に動かし、本文はその間に読み込みます。途中で戻っても、その場所から向きを変えます。',
  html:`
    <svg class="defs" width="0" height="0" aria-hidden="true">
      <symbol id="uu-story-t" viewBox="0 0 72 20"><path fill="#de4526" d="M2 1h66q4 8 4 16H0V3q0-2 2-2z"/><path fill="#eef3f1" d="M5 4h8v6H5zm11 0h8v6h-8zm11 0h8v6h-8zm11 0h8v6h-8zm11 0h8v6h-8zm11 0h6l2 6h-8z"/><path fill="#122b45" d="M0 17h72v2H0z"/></symbol>
      <symbol id="uu-story-1" viewBox="0 0 300 200"><path fill="#cfe0e4" d="M0 0h300v200H0z"/><path fill="#8fb3b5" d="M0 104l60-52 46 34 62-60 74 62 58-34v90H0z"/><path fill="#2f6f5b" d="M0 118h96l24 82H0zM300 112h-70l-34 88h104z"/><path fill="#eef3f1" d="M96 138h122l-14 62H118z"/><path fill="#8fb3b5" d="M110 160h64v3h-64zm50 18h40v3h-40z"/><path fill="#122b45" d="M0 78h300v7H0zM106 85h12v66h-12zm84 0h12v66h-12z"/><path fill="none" stroke="#122b45" stroke-width="3" d="M0 40h300M0 78l38-38 37 38 38-38 37 38 38-38 37 38 38-38 37 38"/><use href="#uu-story-t" x="112" y="54" width="86" height="24"/></symbol>
      <symbol id="uu-story-2" viewBox="0 0 300 200"><path fill="#cfe0e4" d="M0 0h300v200H0z"/><path fill="#8fb3b5" d="M0 74q90-56 170-20t130-6v60H0z"/><use href="#uu-story-t" x="22" y="58" width="58" height="16"/><path fill="#122b45" d="M0 74h300v3H0z"/><path fill="#2f6f5b" d="M0 77h300v123H0z"/><path fill="none" stroke="#7fa88c" stroke-width="7" d="M-10 104q90-26 170-4t150-12M-10 126q90-28 170-4t150-14M-10 150q90-30 170-4t150-16M-10 176q90-32 170-4t150-18M-10 204q90-34 170-4t150-20"/><path fill="#122b45" d="M236 100h4v46h-4zm-12-6h28l-6-12h-16z"/></symbol>
      <symbol id="uu-story-3" viewBox="0 0 300 200"><path fill="#cfe0e4" d="M0 0h300v200H0z"/><path fill="#1f5672" d="M0 72h300v80H0z"/><path fill="#8fb3b5" d="M10 82h64v3H10zm132 0h40v3h-40zm112 34h46v3h-46zM136 128h44v3h-44z"/><path fill="#eef3f1" d="M0 146h300v54H0z"/><path fill="#8fb3b5" d="M0 160h300v5H0z"/><path fill="#122b45" d="M60 96h5v50h-5zm52 0h5v50h-5zM50 88h77v10H50zM74 128h34v5H74zm4 5h4v13h-4zm22 0h4v13h-4zM206 104h4v42h-4z"/><path fill="#fff" d="M182 90h52v20h-52z"/><path fill="#122b45" d="M190 98h36v4h-36z"/><circle cx="246" cy="36" r="15" fill="#eef3f1"/></symbol>
      <symbol id="uu-story-4" viewBox="0 0 300 200"><path fill="#cfe0e4" d="M0 0h300v200H0z"/><path fill="#2f6f5b" d="M0 200V96q70-62 160-60t140 48v116z"/><path fill="none" stroke="#7fa88c" stroke-width="5" d="M84 60q80-24 150 0M66 74q96-28 188 0M50 88q110-30 214 2"/><path fill="#8fb3b5" d="M88 200v-46a62 62 0 0 1 124 0v46z"/><path fill="#122b45" d="M100 200v-44a50 50 0 0 1 100 0v44z"/><path fill="#de4526" d="M120 200v-50q0-14 30-14t30 14v50z"/><path fill="#eef3f1" d="M127 152q0-7 21-7v23h-21zm46 0q0-7-21-7v23h21zM127 178h8v5h-8zm38 0h8v5h-8z"/></symbol>
      <symbol id="uu-story-5" viewBox="0 0 300 200"><path fill="#cfe0e4" d="M0 0h300v200H0z"/><path fill="#eef3f1" d="M196 0q-22 14-6 26t-2 24q-10 8-4 16h14q-2-8 10-18t-2-24 18-24z"/><path fill="#122b45" d="M184 62h16v80h-16z"/><path fill="#8fb3b5" d="M0 116l42-24 42 24v44H0zM214 120l44-26 42 24v42h-86z"/><path fill="#122b45" d="M80 112l66-34 66 34v8H80z"/><path fill="#eef3f1" d="M90 120h112v40H90z"/><path fill="#2f6f5b" d="M126 130h40v30h-40z"/><path fill="#8fb3b5" d="M0 160h300v40H0z"/><path fill="#122b45" d="M0 182h300v3H0z"/><use href="#uu-story-t" x="-14" y="154" width="104" height="29"/><path fill="#122b45" d="M236 118h4v74h-4z"/><path fill="none" stroke="#122b45" stroke-width="5" d="M224 112l28 20m0-20l-28 20"/><path fill="#de4526" d="M225 140h9v9h-9zm17 0h9v9h-9z"/></symbol>
      <symbol id="uu-story-6" viewBox="0 0 300 200"><path fill="#122b45" d="M0 0h300v200H0z"/><path fill="#1f5672" d="M0 92l70-36 60 26 70-44 100 46v30H0z"/><circle cx="60" cy="34" r="12" fill="#eef3f1"/><path fill="#0b1d30" d="M0 112h300v88H0z"/><path fill="none" stroke="#8fb3b5" stroke-width="3" d="M150 112L20 200M156 112L92 200M164 112l44 88M170 112l112 88"/><use href="#uu-story-t" x="176" y="96" width="62" height="18"/><path fill="#eef3f1" d="M248 60h3v54h-3zm-9-4h21v6h-21zM60 74h3v40h-3zm-8-4h19v5H52z"/></symbol>
    </svg>
    <div class="list">
      <div class="top"><h3>渡瀬線だより</h3><p>2027年 春の号　電車を降りて歩く、6つの道</p></div>
      <ul>
        <li><a href="#1" data-f="歩く長さ 0.9km|上り ほとんど無い|帰りの電車 1時間に2本"><svg class="pic" viewBox="0 0 300 200" aria-hidden="true"><use href="#uu-story-1"/></svg><h4>鉄橋の下で、川を待つ</h4><p>大瀬駅から歩いて12分</p></a></li>
        <li><a href="#2" data-f="歩く長さ 1.8km|上り 110m|帰りの電車 1時間に1本"><svg class="pic" viewBox="0 0 300 200" aria-hidden="true"><use href="#uu-story-2"/></svg><h4>茶畑の段を、のぼる</h4><p>上野原駅から歩いて25分</p></a></li>
        <li><a href="#3" data-f="歩く長さ 8m|上り 無い|帰りの電車 1時間に2本"><svg class="pic" viewBox="0 0 300 200" aria-hidden="true"><use href="#uu-story-3"/></svg><h4>海まで12歩の駅</h4><p>磯辺駅のホームから</p></a></li>
        <li><a href="#4" data-f="歩く長さ 1.2km|上り 75m|帰りの電車 1時間に1本"><svg class="pic" viewBox="0 0 300 200" aria-hidden="true"><use href="#uu-story-4"/></svg><h4>トンネルの上の畑</h4><p>北峠駅から歩いて18分</p></a></li>
        <li><a href="#5" data-f="歩く長さ 0.3km|上り 無い|帰りの電車 1時間に3本"><svg class="pic" viewBox="0 0 300 200" aria-hidden="true"><use href="#uu-story-5"/></svg><h4>湯けむりと踏切</h4><p>湯本駅から歩いて4分</p></a></li>
        <li><a href="#6" data-f="歩く長さ 0.1km|上り 無い|帰りの電車 朝の4時50分"><svg class="pic" viewBox="0 0 300 200" aria-hidden="true"><use href="#uu-story-6"/></svg><h4>最後の電車を見送る</h4><p>渡瀬駅の車庫で、23時48分</p></a></li>
      </ul>
    </div>
    <article class="art" inert>
      <svg class="pic" viewBox="0 0 300 200" aria-hidden="true"><use/></svg>
      <div class="txt"><h3 class="ttl" tabindex="-1"></h3><p class="meta"></p><div class="body" aria-live="polite"></div></div>
      <dl class="facts"></dl>
      <button type="button" class="back">一覧へ戻る</button>
    </article>`,
  css:`
    .uu-story{
      --ink:#122b45; --sub:#4d6072; --line:#c3cdd4; --main:#de4526; --focus:#b32a10;
      --go:420ms;            /* 一覧から記事へ */
      --back:320ms;          /* 記事から一覧へ */
      --serif:"Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", serif;
      position:relative; overflow:hidden; color:var(--ink); background:#fff;
    }
    .uu-story h3, .uu-story h4, .uu-story p, .uu-story ul{ margin:0; padding:0; }
    .uu-story h3, .uu-story h4{ font-family:var(--serif); font-weight:700; }
    .uu-story :focus-visible{ outline:3px solid var(--focus); outline-offset:3px; }
    .uu-story .defs{ position:absolute; }
    .uu-story .pic{ display:block; width:100%; aspect-ratio:3 / 2; }
    .uu-story .list, .uu-story .art{ box-sizing:border-box; padding:0 32px 32px; }   /* 高さは一覧に合わせる。せまい幅だけ、見本の中で送る */
    .uu-story .art{ position:absolute; inset:0; overflow:auto; }
    .uu-story .top, .uu-story li{ transition:opacity 180ms; }
    .uu-story.open .list{ visibility:hidden; transition:visibility 0s 140ms; }   /* 消しても、読んでいた高さは残る */
    .uu-story.open .top, .uu-story.open li{ opacity:0; transition-duration:140ms; }
    .uu-story li.gone{ visibility:hidden; }          /* 押した物は記事のほうで動くので、一覧では先に消す */
    .uu-story .top{
      display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:0 24px; padding:20px 0 12px;
      margin-bottom:20px; border-bottom:1px solid var(--ink);
    }
    .uu-story .top h3{ font-size:28px; line-height:1.4; } .uu-story .top p{ font-size:14px; }
    .uu-story ul{ display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:32px 24px; list-style:none; }
    .uu-story li{ position:relative; } .uu-story li.fly{ z-index:1; transition:none; }   /* 戻って来る物は、うすくしない */
    .uu-story a{ display:block; color:inherit; text-decoration:none; }
    .uu-story h4, .uu-story .ttl{ width:fit-content; line-height:1.5; word-break:auto-phrase; }   /* 10文字までは1行。大きさだけが変わる。長い題は折り返す */
    .uu-story h4{ margin-top:12px; font-size:20px; }
    .uu-story a:hover h4{ text-decoration:underline; text-decoration-color:var(--main); text-decoration-thickness:2px; text-underline-offset:5px; }
    .uu-story a p, .uu-story .meta{ font-size:14px; color:var(--sub); }
    .uu-story a.read p::after{ content:"　読みました"; }
    /* 記事 */
    .uu-story .art{ display:grid; grid-template-columns:minmax(0, 62fr) minmax(0, 38fr); grid-auto-rows:max-content; align-content:start; gap:0 32px; visibility:hidden; }
    .uu-story.open .art, .uu-story.open .art *, .uu-story:not(.open) .list *{ visibility:visible; }   /* 中の物にも書く。親だけだと、すぐに戻って開き直した時に、本文が見えないまま残る事があった */
    .uu-story .back{
      order:-1; grid-column:1 / -1; justify-self:start; display:flex; align-items:center; gap:10px; min-height:44px; margin:12px 0;
      padding:0 8px 0 4px; border:0; background:none; font-size:15px; font-weight:700; cursor:pointer;
    }
    .uu-story .back{ scroll-margin:12px; }
    /* ↑ 見た目は上、Tab の順は題の後ろ。開いて題へ移った人が、次の Tab で戻れる */
    .uu-story .back::before{ content:""; width:8px; height:8px; border:solid currentColor; border-width:0 0 2px 2px; transform:rotate(45deg); }
    .uu-story .back:hover{ text-decoration:underline; text-underline-offset:4px; }
    .uu-story .ttl{ --focus:transparent; margin-top:-8px; font-size:min(32px, (100cqw - 96px) * .0375); }   /* 10文字の題が、右の列に1行で入る大きさ */
    .uu-story .meta{ padding-bottom:16px; margin-bottom:16px; border-bottom:1px solid var(--line); }
    .uu-story .body p{ margin-bottom:12px; font-size:15px; line-height:1.95; word-break:auto-phrase; text-wrap:pretty; }
    .uu-story .facts{ grid-column:1 / -1; display:grid; grid-template-columns:repeat(3, 1fr); gap:0 32px; margin:20px 0 0; font-size:14px; }
    .uu-story .facts div{ padding-top:8px; border-top:1px solid var(--ink); } .uu-story dt{ color:var(--sub); } .uu-story dd{ margin:0; font:700 24px/1.4 var(--serif); }
    .uu-story .body i{ display:block; height:12px; margin:9px 0 18px; background:#e3e9ec; } .uu-story .body i:last-child{ width:60%; }
    .uu-story .body button{
      min-height:44px; margin-bottom:16px; padding:0 20px; border:1px solid var(--ink); border-radius:0; background:#fff; font-size:15px;
      font-weight:700; cursor:pointer;
    }
    .uu-story .body button:hover{ background:var(--ink); color:#fff; }
    @container (max-width:720px){
      .uu-story .list, .uu-story .art{ padding:0 16px 24px; } .uu-story .list{ height:560px; overflow:auto; }
      .uu-story .top{ padding-top:12px; margin-bottom:16px; } .uu-story .top h3{ font-size:24px; }
      .uu-story ul{ grid-template-columns:repeat(auto-fill, minmax(min(100%, 240px), 1fr)); gap:28px 20px; }
      .uu-story .art{ grid-template-columns:minmax(0, 1fr) minmax(272px, 43%); gap:0 20px; } .uu-story .ttl{ font-size:27px; } .uu-story dd{ font-size:18px; }
    }
    @container (max-width:560px){
      .uu-story a{ display:grid; grid-template-columns:62% 1fr; gap:0 12px; } .uu-story :is(h4, a p){ grid-column:1 / 3; }   /* 一覧の絵は6割の幅。開くと、本当に大きくなる */
      .uu-story .list{ height:min(780px, 464px + 66.7cqw); }   /* 絵が広いほど高く。記事が、枠の中で送らずに読める高さ */
      .uu-story .art{ grid-template-columns:minmax(0, 1fr); } .uu-story .back{ margin:4px 0; } .uu-story .ttl{ margin-top:16px; font-size:min(27px, (100cqw - 32px) * .098); }
      .uu-story .facts{ display:block; margin-top:0; padding-top:12px; border-top:1px solid var(--line); }
      .uu-story .facts div{ display:flex; padding:0; border:0; } .uu-story dt{ width:96px; } .uu-story dd{ font:inherit; font-weight:700; }
    }`,
  js:(root) => {
    const TEXT = [                                                   // 本番では、記事ごとにサーバーから読み込む
      ['大瀬駅の改札を左に出て、川ぞいの道を下ります。12分歩くと、鉄橋の真下に出ます。', '鉄橋ができたのは94年前。川の石で作った2本の橋脚は、大水の時も動きませんでした。', '電車は1時間に2本。通る少し前に、鉄のけたが先に鳴りはじめます。'],
      ['上野原駅からは、ずっと上りです。段々の茶畑の間を、軽トラックの幅の道がぬけていきます。', '新しい芽が出るのは4月の終わり。つむ前の2週間は、黒い布をかけて日をさえぎります。', 'いちばん上の段にベンチが1つ。線路が、糸のように見えます。'],
      ['磯辺駅は、ホームのさくの向こうがすぐ海です。改札を出て石段まで、大人の足で12歩でした。', '駅員はいません。ホームのベンチは、となりの町の中学生が毎年ぬり直しています。', '夕方の5時台は、日がしずむ方へ電車が走ります。'],
      ['北峠のトンネルは長さ640メートル。その真上に、そば畑があります。', '掘った時に出た土を、畑に運び上げたそうです。だから、ここだけ土の色が少し赤い。', '耳をすますと、足の下を電車が通るのが分かります。'],
      ['湯本駅の前の踏切をわたると、銭湯の煙突が見えます。朝の6時から開いています。', '湯船の窓は、ちょうど電車の窓の高さ。くもりガラスごしに、赤い色が横切ります。', '湯上がりの牛乳は、番台の横の冷蔵庫から。'],
      ['23時48分、最後の電車が渡瀬駅に着きます。車庫の人が、5人で待っています。', '1両ずつ車輪をたたいて音を聞き、床をふき、忘れ物を集めます。いちばん多いのは、傘です。', '4時50分には、同じ電車が始発になって出ていきます。'],
    ];
    const list = root.querySelector('.list'), art = root.querySelector('.art'), links = [...root.querySelectorAll('.list a')];
    const pic = art.querySelector('.pic'), ttl = art.querySelector('.ttl'), body = art.querySelector('.body'), still = matchMedia('(prefers-reduced-motion:reduce)');
    const css = (k) => parseFloat(getComputedStyle(root).getPropertyValue(k));
    let now = -1, timer = 0, y = null;                                 // y … 記事を開く前の、ページの高さ
    const slow = () => (still.matches ? 'auto' : 'smooth');
    // 同じ所を続けて押した分（前から0.4秒まで）は、受けない。開いた直後に、同じ場所の「一覧へ戻る」を押させないため
    let tap = { timeStamp:-1e9 };
    const once = (e) => {
      const near = e.detail ? Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) < 12 : e.isTrusted && !tap.detail;   // detail が 0 はキーボード。押した場所が無いので、間にほかのキーを押したかで見分ける
      const soon = (near || e.target === tap.target) && e.timeStamp - tap.timeStamp < 400; if (soon){ e.preventDefault(); e.stopPropagation(); }
      if (e.type === 'click' && (soon || e.target.closest('button, a'))) tap = e;
    };
    ['mousedown', 'click'].forEach((t) => root.addEventListener(t, once, true));
    root.addEventListener('keydown', (e) => {                     // Tab などで動いた後は、すぐでも別の押し。Enter の押しっぱなしは、1回と数える
      if (e.key !== 'Enter' && e.key !== ' ') tap = { timeStamp:-1e9 }; else if (e.key === 'Enter' && e.repeat) e.preventDefault();
    }, true);

    // 今見えている場所と大きさ。絵は幅、題は字の大きさでくらべる（長い題が折り返しても、倍率がくるわない）
    const place = (e) => { const r = e.getBoundingClientRect(); return { left:r.left, top:r.top, size:e.offsetWidth ? r.width / e.offsetWidth * parseFloat(getComputedStyle(e).fontSize) : r.width }; };
    // 前にあった場所から、今の場所へ動かす。縦と横の比が同じなので、大きさは1つの倍率で済む
    function fly(el, from, ms){
      el.getAnimations().forEach((a) => a.cancel()); if (still.matches) return;
      const to = place(el);
      const start = 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px) scale(' + from.size / to.size + ')';
      const face = el.matches('.pic') ? {} : { background:'#fff', boxShadow:'0 0 0 8px #fff' };       // 題は、絵の上を通っても読めるように、白い札にのせて運ぶ
      el.animate([{ transformOrigin:'0 0', transform:start, ...face }, { transformOrigin:'0 0', transform:'none', ...face }],
        { duration:ms, easing:'cubic-bezier(.3, .7, .1, 1)' });
    }
    const show = (el, ms) => still.matches || el.animate([{ opacity:0 }, { opacity:1 }], { duration:200, delay:ms, fill:'backwards' });

    function open(i){
      const a = links[i], p = place(a.querySelector('.pic')), t = place(a.querySelector('h4'));   // 先に、今の場所を測る
      now = i; pic.firstElementChild.setAttribute('href', '#uu-story-' + (i + 1)); ttl.textContent = a.querySelector('h4').textContent;
      art.querySelector('.meta').textContent = a.querySelector('p').textContent;
      art.querySelector('.facts').innerHTML = a.dataset.f.split('|').map((s) => '<div><dt>' + s.replace(' ', '</dt><dd>') + '</dd></div>').join('');
      links.forEach((x) => x.parentElement.classList.toggle('gone', x === a));
      root.classList.add('open'); art.inert = false; list.inert = true; art.scrollTop = 0; a.classList.add('read');
      fly(pic, p, css('--go')); fly(ttl, t, css('--go')); [art.querySelector('.back'), art.querySelector('.meta'), art.querySelector('.facts'), body].forEach((e) => show(e, 160));
      ttl.focus({ preventScroll:true }); load();
      y = scrollY; art.querySelector('.back').scrollIntoView({ block:'nearest', behavior:slow() });   // 記事の頭が画面の上へ出ている時だけ、見える所まで送る
    }
    function load(){
      body.innerHTML = '<i></i><i></i><i></i><i></i>'; body.setAttribute('aria-busy', 'true'); clearTimeout(timer);
      timer = setTimeout(() => {                                     // 本番では、ここを fetch にする
        body.removeAttribute('aria-busy'); body.innerHTML = '';
        if (root.dataset.fail){
          delete root.dataset.fail;
          body.innerHTML = '<p>本文を読み込めませんでした。電波のとどく所で、もう一度ためしてください。</p><button type="button">もう一度読み込む</button>';
          body.querySelector('button').addEventListener('click', () => { load(); ttl.focus({ preventScroll:true }); });
        } else TEXT[now].forEach((s) => body.append(Object.assign(document.createElement('p'), { textContent:s })));
        show(body, 0);
      }, 700);
    }
    function back(){
      if (now < 0) return;
      const a = links[now], p = place(pic), t = place(ttl); now = -1; clearTimeout(timer);         // 動いている途中でも、見えている場所から戻す
      links.forEach((x) => { x.parentElement.classList.remove('gone'); x.parentElement.classList.toggle('fly', x === a); });
      root.classList.remove('open'); art.inert = true; list.inert = false; a.focus({ preventScroll:true });
      if (y !== null){ scrollTo({ top:y, behavior:slow() }); y = null; }                                    // 読んでいた高さへ戻す
      fly(a.querySelector('.pic'), p, css('--back')); fly(a.querySelector('h4'), t, css('--back'));
    }
    links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); open(i); }));
    art.querySelector('.back').addEventListener('click', back);
    // Esc は、余白を押した後や、部品の外へ出た後（焦点が外がわの箱や body にある時）も受ける
    const esc = (e) => { if (e.key === 'Escape' && now >= 0 && (root.contains(e.target) || e.target.contains(root))){ e.preventDefault(); back(); } };
    document.addEventListener('keydown', esc);
    return () => { clearTimeout(timer); document.removeEventListener('keydown', esc); };
  },
  states:[
    { t:'一覧', note:'絵か題を押してください。記事では、Esc キーでも戻れます。' },
    { t:'つながる途中', note:'0.1秒の所。絵と題だけが動き、ほかの物はうすく消えます。', do:async (u) => { await u.wait(60); u.click('.list li:nth-child(3) a'); u.$('.art').getAnimations({ subtree:true }).forEach((a) => { a.pause(); a.currentTime = 100; }); hold(); } },
    { t:'記事', do:async (u) => { await u.wait(60); u.click('.list li:nth-child(2) a'); await u.wait(900); }, note:'絵は一覧と同じ3：2のまま、大きさだけが変わりました。' },
    { t:'本文を待つ間', note:'題と絵は先に出し、本文の場所だけを灰色の線で取っておきます。', do:async (u) => { await u.wait(60); u.click('.list li:nth-child(3) a'); hold(); } },
    { t:'本文が読めない', note:'絵と題は残し、本文だけをもう一度読み込めます。', do:async (u) => { await u.wait(60); u.root.dataset.fail = '1'; u.click('.list li:nth-child(3) a'); await u.wait(900); } },
    { t:'戻った', note:'下のほうの記事から戻っても、読んでいた高さと、押した場所に帰ります。', do:async (u) => { await u.wait(60); u.scroll('.list', 260); u.click('.list li:nth-child(5) a'); await u.wait(900); u.click('.back'); await u.wait(350); } },
  ],
  from:[['motion-design/cut', '黄身の場所に朝日を置いて、1コマで替える', '前と後で、同じ形の物を同じ場所に重ねると、目が迷わない']],
  recipe:[['一覧から記事へ', '420ミリ秒、cubic-bezier(.3, .7, .1, 1)'], ['記事から一覧へ', '320ミリ秒'], ['ほかの物', '一覧は140ミリ秒で消え、記事の字は160ミリ秒待って200ミリ秒で出る'], ['絵の比', '一覧も記事も3：2。題は20px から32px へ（スマホは27px）。スマホの一覧では、絵を6割の幅にしておく'], ['色', '紺 #122b45／朱 #de4526（電車だけ）／空 #cfe0e4／緑 #2f6f5b']],
  reduce:'絵と題を動かさず、一覧と記事をすぐに入れかえます。',
  prompt:`記事の一覧と記事の画面を、絵と題がつながって動く形で作ってください。HTML・CSS・JavaScriptだけで、私鉄の沿線だよりを例にします。
【組み方】一覧は3列（スマホは1列、絵は6割の幅）で、3：2の絵、明朝の題（20px）、駅からの時間。長い題は折り返す。記事は左に大きな絵、右に題（32px）と本文、下に歩く長さなどの3つの数。絵の比は一覧と記事で同じにする。
【動き】押した絵と題が、一覧の場所から記事の場所へ0.42秒で動きながら大きくなる。押す前の四角をgetBoundingClientRectで測り、transformのtranslateとscaleだけで動かす（FLIP）。題は白い札にのせ、絵の上を通っても読めるようにする。ほかの記事は0.14秒で消し、本文は0.16秒おくれて出す。戻る時は0.32秒で元の場所へ。動いている途中で戻っても、見えている場所から向きを変える。
【状態】本文は後から読み込み、待つ間は灰色の線で場所を取る。読み込めない時は、絵と題を残して「もう一度読み込む」を出す。戻った時は、読んでいた高さを変えず、読んだ記事に「読みました」と書く。
【使いやすさ】開いたら記事の題へ、戻ったら押したリンクへフォーカスを移す。「一覧へ戻る」は、題の次のTabで届く順に置く。Escキーは、余白を押した後も効く。同じ所を0.4秒以内に続けて押した分は1回と数える。見えない画面はinertにする。
【動きを減らす設定】すぐに入れかえる。
【本番】一覧は、枠の中でなくページごと送る。記事ごとにURLを変え、ブラウザの「戻る」でも同じに動かし、読んでいた高さへ戻す。`,
});

/* ---------- 4 機能の説明と画面の図が連動するタブ（動物病院の受付ソフト） ---------- */
IT.tabs = US.item({
  cls:'uu-tabs', name:'機能の説明と画面の図が連動するタブ', en:'Feature tabs with synced screenshot', tags:['タブ', '機能の説明', '図に近づく'],
  desc:'動物病院の受付ソフトを紹介する所です。4つのタブは別々の絵ではなく、<b>1枚の同じ画面のどこを見るか</b>を選びます。押すと、画面の図がその場所へ寄り、犬のコタロウの青い札が、予約・待合・会計・お知らせへと移ります。機能がばらばらにならず、1つの仕事の順番として伝わります。自動では進みません。',
  html:`
    <div class="box"><div class="side">
      <h3>犬のコタロウの1日で見る、受付の画面</h3>
      <div class="tabbar" role="tablist" aria-label="受付の仕事" aria-orientation="vertical">
        <span class="now"></span>
        <button type="button" role="tab" id="uu-tabs-t0" aria-controls="uu-tabs-p" aria-selected="true"><span>9:12</span>予約を受ける</button>
        <button type="button" role="tab" id="uu-tabs-t1" aria-controls="uu-tabs-p" aria-selected="false" tabindex="-1"><span>10:16</span>順番を知らせる</button>
        <button type="button" role="tab" id="uu-tabs-t2" aria-controls="uu-tabs-p" aria-selected="false" tabindex="-1"><span>10:41</span>会計をすませる</button>
        <button type="button" role="tab" id="uu-tabs-t3" aria-controls="uu-tabs-p" aria-selected="false" tabindex="-1"><span>17:30</span>お知らせを送る</button>
      </div>
    </div>
    <div class="pane" role="tabpanel" id="uu-tabs-p" aria-labelledby="uu-tabs-t0" tabindex="0">
      <div class="view"><svg viewBox="0 0 760 480" aria-hidden="true">
        <path fill="#fff" d="M0 0h760v480H0z"/><path fill="#17242e" d="M0 0h760v44H0z"/>
        <g fill="#fff"><text x="18" y="28" class="b">まちあい</text><text x="110" y="28">3月12日（金）</text><text x="742" y="28" text-anchor="end" class="b clock">9:12</text></g>
        <path fill="none" stroke="#b9c5ce" d="M250 44v436M505 44v286M250 330h510"/>
        <g class="g"><path class="hot" d="M62 184h180v48H62z"/><text x="18" y="74" class="b">予約</text>
          <path fill="none" stroke="#dce3e8" d="M18 88h224M18 136h224M18 184h224M18 232h224M18 280h224M18 328h224M18 376h224M18 424h224"/>
          <text x="18" y="117">9:40</text><text x="74" y="117">ミケ　ねこ</text><text x="18" y="165">10:00</text><text x="74" y="165">ハナ　いぬ</text><text x="18" y="213">10:20</text><text x="74" y="213" class="s from1">受付をすませました</text>
          <text x="18" y="261">10:40</text><text x="74" y="261" class="s">空いています</text><text x="18" y="309">11:00</text><text x="74" y="309">ポン　うさぎ</text><text x="18" y="357">11:20</text><text x="74" y="357" class="s">空いています</text><text x="18" y="405">11:40</text><text x="74" y="405">シロ　ねこ</text></g>
        <g class="g"><path class="hot" d="M268 178h180v48H268z"/><text x="268" y="74" class="b">待合</text><text x="268" y="104" class="s">診察中</text><text x="268" y="128">ハナ　いぬ</text><text x="268" y="166" class="s">次の方</text><text x="280" y="207" class="s to1">まだいません</text><text x="280" y="207" class="s from2">診察がすみました</text>
          <text x="268" y="256" class="b only1">あと8分ほどで呼びます</text><path fill="none" stroke="#dce3e8" d="M268 272h220"/><text x="268" y="298" class="s">その次</text><text x="330" y="298">ポン　うさぎ</text></g>
        <g class="g"><path class="hot" d="M523 86h180v48H523z"/><text x="523" y="74" class="b">会計</text><text x="535" y="115" class="s to2">待っている人はいません</text><text x="535" y="115" class="s from3">受け取りました</text>
          <g class="from2"><text x="523" y="164">診察料</text><text x="742" y="164" text-anchor="end">1,500円</text><text x="523" y="192">混合ワクチン</text><text x="742" y="192" text-anchor="end">4,500円</text><path stroke="#17242e" d="M523 206h219"/><text x="523" y="234">合計</text><text x="742" y="236" text-anchor="end" class="b" style="font-size:22px">6,000円</text></g>
          <g class="only2"><rect x="523" y="258" width="219" height="42" rx="4" fill="#17242e"/><text x="632" y="284" text-anchor="middle" class="b" fill="#fff">カードで受け取る</text></g></g>
        <g class="g"><path class="hot" d="M268 372h180v48H268z"/><text x="268" y="360" class="b">飼い主さんへのお知らせ</text><text x="280" y="401" class="s to3">今日の分は送りました</text><g class="from3"><text x="268" y="444" class="b">4月9日（金）に、2回目の接種</text><text x="268" y="466" class="s">前の日の17時に送ります</text></g></g>
        <g class="dog"><rect width="180" height="48" rx="4" fill="#1d4fd7"/><text x="12" y="30" class="b" fill="#fff">コタロウ　いぬ・3さい</text></g>
      </svg></div>
      <div class="say"><p aria-live="polite"></p><div><button type="button" class="next"></button><button type="button" class="all" aria-pressed="false">画面の全体を見る</button></div></div>
    </div></div>`,
  css:`
    .uu-tabs{
      --main:#1d4fd7;        /* コタロウの札と、キーボードの枠だけに使う */
      --ink:#17242e; --sub:#52636f; --bg:#dfe7ed; --focus:#1d4fd7;
      --move:480ms;          /* 図が寄る時間。札も同じ時間で移る */
      --ease:cubic-bezier(.4, .1, .1, 1);
      color:var(--ink); background:var(--bg);
    }
    .uu-tabs .box{ display:grid; grid-template-columns:304px minmax(0, 1fr); }
    .uu-tabs h3, .uu-tabs p{ margin:0; } .uu-tabs :is(.say p, .view){ scroll-margin:12px; }
    .uu-tabs :focus-visible{ outline:3px solid var(--focus); outline-offset:-3px; }
    .uu-tabs .side{ display:flex; flex-direction:column; justify-content:space-between; gap:24px; padding:32px 0 24px; }
    .uu-tabs h3{ padding:0 24px 0 32px; font-size:26px; line-height:1.45; word-break:auto-phrase; }
    /* 選んだタブの白い面。右の説明の白とつながったまま、上下にすべる */
    .uu-tabs .tabbar{ position:relative; display:grid; grid-auto-rows:64px; }
    .uu-tabs .now{
      position:absolute; inset:0 0 auto; height:64px; background:#fff; transform:translateY(calc(var(--at, 0) * 100%));
    }
    .uu-tabs.slide .now{ transition:transform 240ms var(--ease); }      /* タブを選んだ時だけすべらせる。画面の幅が変わった時は、すぐに合わせる */
    .uu-tabs [role=tab]{
      position:relative; display:flex; align-items:center; gap:12px; padding:0 16px 0 32px; border:0; background:none;
      font-size:17px; text-align:left; cursor:pointer;
    }
    .uu-tabs [role=tab] span{ width:44px; font-size:14px; color:var(--sub); font-variant-numeric:tabular-nums; }
    .uu-tabs [role=tab]:hover{ text-decoration:underline; text-underline-offset:5px; } .uu-tabs [aria-selected=true]{ font-weight:700; }
    .uu-tabs .pane{ display:flex; flex-direction:column; padding:24px 24px 20px; background:#fff; }
    /* 画面の図。中の1枚を、動かして寄せる */
    .uu-tabs .view{ position:relative; aspect-ratio:760 / 480; overflow:hidden; border:1px solid var(--ink); border-radius:4px; background:#fff; }
    .uu-tabs svg{ position:absolute; left:0; top:0; width:100%; height:auto; transform-origin:0 0; transition:transform var(--move) var(--ease); }
    .uu-tabs svg text{ font-size:15px; fill:currentColor; } .uu-tabs svg [fill="#fff"] text, .uu-tabs svg text[fill="#fff"]{ fill:#fff; }
    .uu-tabs svg .b{ font-weight:700; } .uu-tabs svg .s{ font-size:14px; fill:var(--sub); }
    .uu-tabs .hot{ fill:#eef2f5; }
    /* となりの列は、字を消して、線と面だけを残す。寄った時に、字の切れはしを見せない */
    .uu-tabs svg text{ transition:opacity 200ms; } .uu-tabs svg:not(.whole) .g:not(.on) text{ opacity:0; }
    .uu-tabs .dog{ transition:transform var(--move) var(--ease); }
    .uu-tabs svg :is(.from1, .from2, .from3, .to1, .to2, .to3, .only1, .only2){ opacity:0; transition:opacity 200ms; }
    .uu-tabs svg.show :is(.v){ opacity:1; transition-delay:180ms; }
    .uu-tabs .say{ display:grid; grid-template-columns:minmax(0, 1fr) auto; align-items:end; gap:16px 24px; padding-top:16px; }
    .uu-tabs .say p{ align-self:start; font-size:15px; line-height:1.8; word-break:auto-phrase; text-wrap:pretty; }
    .uu-tabs .say div{ display:grid; justify-items:end; }
    .uu-tabs .say button{
      min-height:44px; padding:0 4px; border:0; background:none; font-size:14px; text-decoration:underline;
      text-underline-offset:4px; cursor:pointer;
    }
    .uu-tabs .say .next{ font-weight:700; } .uu-tabs .say button:hover{ text-decoration-thickness:2px; }
    @container (max-width:760px){
      .uu-tabs .box{ display:block; }
      .uu-tabs .side{ gap:16px; padding:24px 0 0; } .uu-tabs h3{ padding:0 16px; font-size:22px; }
      .uu-tabs .tabbar{ grid-template-columns:1fr 1fr; }
      .uu-tabs .now{ width:50%; transform:translate(calc(mod(var(--at, 0), 2) * 100%), calc(round(down, var(--at, 0) / 2, 1) * 100%)); }
      .uu-tabs [role=tab]{ flex-direction:column; align-items:flex-start; justify-content:center; gap:0; padding:0 8px 0 16px; font-size:15px; line-height:1.4; }
      .uu-tabs [role=tab] span{ font-size:13px; }
      .uu-tabs .pane{ padding:16px 16px 12px; } .uu-tabs .view{ aspect-ratio:255 / 280; max-height:420px; width:100%; }
      .uu-tabs .say{ grid-template-columns:1fr; }
      .uu-tabs .say p{ min-height:81px; }
      .uu-tabs .say div{ display:flex; flex-wrap:wrap; justify-content:space-between; }
    }
    @media (prefers-reduced-motion:reduce){ .uu-tabs *{ transition:none !important; } }`,
  js:(root) => {
    const TAB = [                                             // time … 図の時計／at … 寄る四角 [左, 上, 幅, 高さ]／dog … 札の場所（図の目もりで）
      { time:'9:12', at:[0, 50, 250, 280], dog:[62, 184], say:'電話もネットも、同じ表に入ります。コタロウは10時20分。ほかの人は、もうこの時間を選べません。' },
      { time:'10:16', at:[250, 50, 255, 280], dog:[268, 178], say:'受付で札を押すと、待合へ移ります。「あと8分ほど」は飼い主さんのスマホにも出るので、車の中で待てます。' },
      { time:'10:41', at:[505, 50, 255, 280], dog:[523, 86], say:'先生がカルテに書いた診察料とワクチンが、そのまま合計6,000円になります。受付で打ち直す物はありません。' },
      { time:'17:30', at:[250, 240, 225, 240], dog:[268, 372], say:'2回目の接種は4月9日。前の日の17時に、飼い主さんへ届きます。送る前なら、文も日も直せます。' },
    ];
    const $ = (q) => root.querySelector(q), tabs = [...root.querySelectorAll('[role=tab]')], svg = $('svg'), view = $('.view'), all = $('.all');
    const SMALL = 10.5;                                       // 図の字の、いちばん小さくてよい大きさ（px）
    let now = 0, whole = false;

    function look(){                                          // 四角が枠にちょうど入る大きさで、まん中へ寄せる
      const W = view.clientWidth, H = view.clientHeight, k = W / 760; all.hidden = 14 * k < SMALL; const out = whole && !all.hidden;   // 引いた図の字が小さすぎる幅では「全体」を出さず、いつも寄せる
      const [x, y, w, h] = out ? [0, 0, 760, 480] : TAB[now].at, s = out ? 1 : Math.min(W / (w * k), H / (h * k));
      const keep = (v, size, box) => (size < box ? (box - size) / 2 : Math.min(0, Math.max(box - size, v)));
      const left = keep(W / 2 - (x + w / 2) * k * s, W * s, W), top = keep(H / 2 - (y + h / 2) * k * s, 480 * k * s, H);
      svg.style.transform = 'translate(' + left + 'px,' + top + 'px) scale(' + s + ')'; svg.classList.toggle('whole', !!out);
    }
    function pick(i, focus){
      if (i !== now) root.classList.add('slide'); now = i; const t = TAB[i];
      tabs.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      if (focus) tabs[i].focus({ preventScroll:true });
      root.style.setProperty('--at', i); $('.pane').setAttribute('aria-labelledby', tabs[i].id);
      root.querySelectorAll('.g').forEach((g, k) => g.classList.toggle('on', k === i));
      $('.dog').style.transform = 'translate(' + t.dog[0] + 'px,' + t.dog[1] + 'px)'; $('.clock').textContent = t.time;
      for (const n of [1, 2, 3]) for (const [c, on] of [['from', i >= n], ['to', i < n], ['only', i === n]]) root.querySelectorAll('.' + c + n).forEach((e) => e.classList.toggle('v', on));
      $('.say p').textContent = t.say; $('.next').textContent = i < 3 ? '次へ：' + tabs[i + 1].lastChild.textContent : 'はじめから見る';
      look();
    }
    function go(i, focus, q = '.say p'){                      // 替えた図と文が画面の外にある時だけ、見える所まで送る。上のタブからは文、下の「次へ」からは図まで
      pick(i, focus); $(q).scrollIntoView({ block:'nearest', behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    }
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => go(i));
      b.addEventListener('keydown', (e) => {                  // 矢印キーで前後、Home・End ではしへ
        const to = { ArrowDown:i + 1, ArrowRight:i + 1, ArrowUp:i - 1, ArrowLeft:i - 1, Home:0, End:3 }[e.key];
        if (to !== undefined){ e.preventDefault(); go((to + 4) % 4, true); }
      });
    });
    let last = { t:-1e9 };                                    // 同じボタンを続けて押した分（前から0.3秒まで）は、1回と数える。最後の「はじめから見る」に替わった直後は、0.6秒まで
    const soon = (e) => { const s = last.b === e.currentTarget && e.timeStamp - last.t < (now < 3 ? 300 : 600); last = { b:e.currentTarget, t:e.timeStamp }; return s; };
    root.addEventListener('keydown', (e) => { if (e.repeat && e.key === 'Enter') e.preventDefault(); });          // 押しっぱなしも、1回
    $('.next').addEventListener('click', (e) => { if (!soon(e)) go((now + 1) % 4, false, '.view'); });
    all.addEventListener('click', (e) => {
      if (soon(e)) return; whole = !whole; all.setAttribute('aria-pressed', whole);
      all.textContent = whole ? '近づいて見る' : '画面の全体を見る'; look();
    });
    $('.now').addEventListener('transitionend', () => root.classList.remove('slide'));
    svg.classList.add('show'); pick(0);
    const ro = new ResizeObserver(() => { svg.style.transition = 'none'; look(); svg.getBoundingClientRect(); svg.style.transition = ''; }); ro.observe(view);   // 幅が変わった時は、動かさずに合わせる
    return () => ro.disconnect();
  },
  states:[
    { t:'予約', note:'タブか、図の下の「次へ」を押してください。矢印キーでも選べます。' },
    { t:'順番', note:'青い札が、予約の表から待合へ移りました。となりの列は、字を消して、線と面だけにします。', do:async (u) => { await u.wait(80); u.click('#uu-tabs-t1'); } },
    { t:'会計へ移る途中', note:'0.15秒の所。図が右へ寄るのと同じ時間で、札も待合から会計へ移ります。', do:async (u) => { await u.wait(80); u.click('#uu-tabs-t1'); await u.wait(600); u.click('#uu-tabs-t2'); await u.wait(10); u.$('svg').getAnimations({ subtree:true }).concat(u.$('.now').getAnimations()).forEach((a) => { a.pause(); a.currentTime = 150; }); } },
    { t:'会計', do:async (u) => { await u.wait(80); u.click('#uu-tabs-t2'); }, note:'「画面の全体を見る」で引くと、前のタブの所に「受付をすませました」「診察がすみました」と残っています。' },
    { t:'お知らせ', note:'自動では進まないので、最後まで来たら「はじめから見る」で戻れます。', do:async (u) => { await u.wait(80); u.click('#uu-tabs-t3'); } },
    { t:'画面の全体', note:'引くと、4つの場所が1枚の画面だったと分かります。字が小さくて読めなくなる幅では、このボタンを出しません。', do:async (u) => { await u.wait(80); u.click('#uu-tabs-t1'); u.click('.all'); } },
  ],
  from:[['motion-design/story', '茶わんに残した、ひと粒。引いていくと田んぼまで続いていた', '場面を替えず、1枚の絵に近づく・引くだけで話を進める']],
  recipe:[['図が寄る', '480ミリ秒、cubic-bezier(.4, .1, .1, 1)。コタロウの札も同じ時間で移る'], ['寄る大きさ', '選んだ列が、枠にちょうど入る倍率を計算する。となりの列は、字を消して線と面だけにする'], ['タブの白い面', '240ミリ秒で上下にすべる'], ['続けて押した時', '「次へ」は、0.3秒以内の分を1回と数える'], ['字の大きさ', '見出し26px・タブ17px・説明15px'], ['色', '青 #1d4fd7（札だけ）／文字 #17242e／地 #dfe7ed']],
  reduce:'図を寄せる動きをなくし、選んだ場所をすぐに見せます。',
  prompt:`動物病院の受付ソフトを紹介する、タブと画面の図が連動する部品を、HTML・CSS・JavaScriptだけで作ってください。
【組み方】左に見出しと縦に4つのタブ（時刻つき：予約を受ける／順番を知らせる／会計をすませる／お知らせを送る）、右に白い面。白い面の上に画面の図、下に2文の説明を置く。図は画像にせず、受付の画面1枚をSVGで描く（予約の表・待合・会計・お知らせの4つの場所）。
【動き】タブを押すと、図がその場所へ0.48秒で寄る（transformのtranslateとscale）。となりの列は字を0.2秒で消し、線と面だけを残して、字の切れはしを見せない。犬のコタロウの青い札（#1d4fd7）が、同じ0.48秒で次の場所へ移り、1ぴきの1日が順番に進むように見せる。選んだタブの白い面は0.24秒で上下にすべる。自動では進めない。
【状態】すんだ所には「受付をすませました」などを残す。「次へ：順番を知らせる」のように書いたボタンで、順に進める。0.3秒以内（最後に着いた後は0.6秒）に続けて押した分は1回と数える。「画面の全体を見る」で引いて、もう一度押すと寄る。図の中の待ち時間や合計額は、下の説明にも書く。
【使いやすさ】tablist・tab・tabpanelを使い、上下左右の矢印キーとHome・Endで選べるようにする。スマホではタブを2×2に並べ、図は1列分の縦長の枠にして、字を12px以上に寄せ、替えた図と文が見える所まで送る。引いた図の字が10.5pxより小さくなる幅では、「画面の全体を見る」を出さない。
【動きを減らす設定】寄せずに、すぐ切りかえる。`,
});

/* ---------- 5 ログインと新規登録の切りかえ（温水プールの会員ページ） ---------- */
IT.login = US.item({
  cls:'uu-login', name:'ログインと新規登録を切りかえるフォーム', en:'Login and sign-up form', tags:['フォーム', 'ログイン', 'まちがいの伝え方'],
  desc:'温水プールの会員ページです。ログインと新規登録で<b>同じ欄（メール・パスワード）は消さずに残し、増える欄のすき間が開くと、下へすべって場所をゆずります。</b>入れた物もそのまま残るので、「登録したつもりで、していなかった」時も打ち直しがありません。登録ずみのメールかどうかは、どの画面でも教えず、届くメールの中だけで知らせます。',
  html:`
    <div class="box">
    <p class="name">みずうみ温水プール</p>
    <form novalidate>
      <div class="kind" role="group" aria-label="ログインか新規登録を選ぶ"><button type="button" data-go="login" aria-pressed="true">ログイン</button><button type="button" data-go="join" aria-pressed="false">新規登録</button><i></i></div>
      <p class="err all" role="alert" hidden></p>
      <p class="part lead" data-in="forgot" hidden>登録したメールアドレスへ、パスワードを作り直すリンクを送ります。</p>
      <div class="part row" data-in="join" hidden><label for="uu-login-n">名前</label><input id="uu-login-n" name="name" autocomplete="name" aria-describedby="uu-login-ne"><p class="err" id="uu-login-ne"></p></div>
      <div class="part row" data-in="login join forgot"><label for="uu-login-m">メールアドレス</label><input id="uu-login-m" name="mail" type="email" autocomplete="username" aria-describedby="uu-login-me"><p class="err" id="uu-login-me"></p></div>
      <div class="part row" data-in="login join"><label for="uu-login-p">パスワード<small class="rule" hidden>10文字以上</small></label><div class="pw"><input id="uu-login-p" name="pass" type="password" autocomplete="current-password" aria-describedby="uu-login-pe"><button type="button" class="eye" aria-pressed="false" aria-label="パスワードを見せる">見せる</button></div><p class="err" id="uu-login-pe"></p></div>
      <div class="part send" data-in="login join forgot"><button type="submit"><span>ログインする</span></button></div>
      <p class="part under" data-in="login"><button type="button" data-go="forgot">パスワードを忘れた時</button></p>
      <div class="part under" data-in="join" hidden>登録すると、利用の決まりに同意したことになります。<details><summary>利用の決まりを読む</summary>1回は2時間まで。予約は、前の日の21時まで取り消せます。来ない日が3回続くと、30日の間は予約できません。</details></div>
      <p class="part under" data-in="forgot" hidden><button type="button" data-go="login">ログインへ戻る</button></p>
    </form>
    <div class="done" hidden><h3 tabindex="-1"></h3><p></p><button type="button"></button></div>
    <dl class="lanes"><div class="cap"><dt>今、泳いでいる人</dt><dd>19時20分</dd></div>
      <div><dt>1　歩く</dt><dd>4人</dd></div><div><dt>2　ゆっくり</dt><dd>2人</dd></div><div><dt>3　ゆっくり</dt><dd>5人</dd></div><div><dt>4　25mを続けて</dt><dd>3人</dd></div><div><dt>5　50mを続けて</dt><dd>1人</dd></div></dl>
    </div>`,
  css:`
    .uu-login{
      --main:#00606c;        /* 押すボタンと、選んだ印 */
      --water:#b9e3e4; --rope:#fff; --ink:#0b2f37; --ng:#b3231b; --focus:#d1520a;
      --move:300ms;          /* 欄がゆずる時間 */
      color:var(--ink); background:#fff; overflow-anchor:none;   /* 欄がすべる間、ブラウザが画面の場所を直して、送る先がずれるのを止める */
    }
    .uu-login .box{ display:grid; grid-template:auto 1fr / minmax(0, 5fr) minmax(0, 6fr); min-height:560px; }
    .uu-login p, .uu-login h3, .uu-login dl, .uu-login dd{ margin:0; word-break:auto-phrase; text-wrap:pretty; }
    .uu-login :focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .uu-login .name{ padding:32px 32px 0; background:var(--water); font-size:30px; font-weight:800; line-height:1.4; word-break:auto-phrase; }
    /* 左の面は、上から見たプール。コースの間は、ロープの浮き */
    .uu-login .lanes{ grid-area:2 / 1; padding-top:164px; background:var(--water); }
    .uu-login .lanes::after{ content:""; display:block; border-top:6px dashed var(--rope); }
    .uu-login .lanes div{
      display:flex; align-items:center; justify-content:space-between; height:56px; padding:0 32px;
      border-top:6px dashed var(--rope); font-size:15px;
    }
    .uu-login .lanes .cap{ height:36px; border:0; font-size:14px; }
    .uu-login .lanes dd{ font-size:18px; font-weight:700; font-variant-numeric:tabular-nums; }
    .uu-login .lanes .cap dd{ font-size:14px; font-weight:400; }
    .uu-login form, .uu-login .done{ grid-area:1 / 2 / 3 / 3; padding:32px 48px; }
    .uu-login [hidden]{ display:none !important; }
    .uu-login .kind{ position:relative; display:grid; grid-template-columns:1fr 1fr; margin-bottom:24px; border-bottom:2px solid #c9d8da; }
    .uu-login .kind button{ min-height:48px; padding:0; border:0; background:none; color:#476269; font-size:20px; font-weight:700; text-align:left; cursor:pointer; }
    .uu-login .kind button:hover, .uu-login .kind [aria-pressed=true]{ color:var(--ink); }
    .uu-login .kind i{
      position:absolute; left:0; bottom:-2px; width:50%; height:4px; background:var(--main);
      transform:translateX(calc(var(--at, 0) * 100%)); transition:transform var(--move) cubic-bezier(.3, .7, .1, 1);
    }
    .uu-login .lead{ margin-bottom:16px; font-size:15px; }
    .uu-login .row{ margin-bottom:16px; } .uu-login :is(.row, .err){ scroll-margin:16px; }
    .uu-login label{ display:flex; justify-content:space-between; font-size:15px; font-weight:700; line-height:1.9; }
    .uu-login label small{ font-size:14px; font-weight:400; }
    .uu-login input{ width:100%; height:48px; padding:0 12px; border:2px solid var(--ink); border-radius:0; background:#fff; font-size:16px; }
    .uu-login [aria-invalid=true]{ border-color:var(--ng); background:#fdf1f0; }
    .uu-login .pw{ position:relative; } .uu-login .pw input{ padding-right:80px; }
    .uu-login .eye{
      position:absolute; right:2px; top:2px; width:72px; height:44px; border:0; background:none; font-size:14px;
      text-decoration:underline; text-underline-offset:4px; cursor:pointer;
    }
    .uu-login .err{ color:var(--ng); font-size:14px; line-height:1.6; word-break:auto-phrase; text-wrap:pretty; }
    .uu-login .row .err:not(:empty){ padding-top:4px; }
    .uu-login .err.all{ margin-bottom:16px; font-weight:700; }
    .uu-login .under button, .uu-login summary{
      min-height:44px; padding:0; border:0; background:none; color:inherit; font-size:inherit; font-weight:inherit;
      text-decoration:underline; text-underline-offset:4px; cursor:pointer;
    }
    .uu-login .send button, .uu-login .done button{
      position:relative; width:100%; height:52px; margin-top:4px; border:0; border-radius:0; background:var(--main); color:#fff;
      font-size:17px; font-weight:700; cursor:pointer; overflow:hidden;
    }
    .uu-login .send button:hover, .uu-login .done button:hover{ background:#004a54; }
    /* 送っている間は、ボタンの下の線が1.1秒で右へ進む */
    .uu-login .busy::after{
      content:""; position:absolute; left:0; bottom:0; width:100%; height:6px; background:var(--water); transform-origin:left;
      animation:uu-login-go 1.1s linear;
    }
    @keyframes uu-login-go{ from{ transform:scaleX(0); } }
    .uu-login input:read-only{ border-color:#8fa5a9; background:#eef4f4; color:#476269; } .uu-login :is([data-go]:not([aria-pressed=true]), .eye):disabled{ opacity:.5; cursor:default; }
    .uu-login .under{ margin-top:8px; font-size:14px; line-height:1.7; word-break:auto-phrase; text-wrap:pretty; }
    .uu-login .done{ align-self:center; }
    .uu-login .done h3{ --focus:transparent; font-size:26px; line-height:1.4; }
    .uu-login .done p{ margin:12px 0 24px; font-size:15px; overflow-wrap:anywhere; }
    @container (max-width:720px){
      .uu-login .box{ display:block; }
      .uu-login .name{ padding:16px; font-size:22px; }
      .uu-login form, .uu-login .done{ padding:16px 16px 24px; } .uu-login .done{ padding:40px 16px; }
      .uu-login .lanes{ padding-top:0; } .uu-login .lanes div{ height:44px; padding:0 16px; } .uu-login .lanes .cap{ height:40px; }
    }
    @media (prefers-reduced-motion:reduce){ .uu-login .kind i{ transition:none; } .uu-login .busy::after{ animation-timing-function:steps(4, end); } }`,
  js:(root) => {
    const form = root.querySelector('form'), parts = [...form.querySelectorAll('.part')], f = form.elements, done = root.querySelector('.done');
    const send = form.querySelector('[type=submit]'), all = form.querySelector('.err.all'), eye = form.querySelector('.eye'), still = matchMedia('(prefers-reduced-motion:reduce)');
    const LABEL = { login:'ログインする', join:'登録する', forgot:'リンクを送る' }, BUSY = { login:'確かめています', join:'登録しています', forgot:'送っています' };
    const LONG = 10;                                            // 新しいパスワードの、いちばん短い長さ。二段階の確認も付ける時の数で、付けないなら 15 にする
    let mode = 'login', timer = 0;
    // 同じ所を続けて押した分（前から0.4秒まで）は、受けない。入れかわったボタンを、知らずに押させないため
    let tap = { timeStamp:-1e9 };
    const once = (e) => {
      const near = e.detail ? Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) < 12 : e.isTrusted && !tap.detail;   // detail が 0 はキーボード。押した場所が無いので、間にほかのキーを押したかで見分ける
      const soon = (near || e.target === tap.target) && e.timeStamp - tap.timeStamp < 400; if (soon){ e.preventDefault(); e.stopPropagation(); }
      if (e.type === 'click' && (soon || e.target.closest('button'))) tap = e;
    };
    ['mousedown', 'click'].forEach((t) => root.addEventListener(t, once, true));
    root.addEventListener('keydown', (e) => {                     // Tab などで動いた後は、すぐでも別の押し。Enter の押しっぱなしは、1回と数える
      if (e.key !== 'Enter' && e.key !== ' ') tap = { timeStamp:-1e9 }; else if (e.key === 'Enter' && e.repeat) e.preventDefault();
    }, true);

    // 画面の外にある時だけ、見える所まで送る。高さが変わった直後は、ブラウザが場所を直すので、その次に送る
    const see = (e) => requestAnimationFrame(() => setTimeout(() => e.scrollIntoView({ block:'nearest', behavior:still.matches ? 'auto' : 'smooth' })));
    const to = (i, e) => { i.focus({ preventScroll:true }); see(e); };

    // 何かが増える・減る前と後で場所を測り、残る物は動かし、増えた物はうすい所から出す
    function flow(change){
      const old = new Map(parts.filter((e) => !e.hidden).map((e) => [e, e.getBoundingClientRect().top]));
      parts.forEach((e) => e.getAnimations().forEach((a) => a.cancel())); change(); if (still.matches) return;
      parts.filter((e) => !e.hidden).forEach((e) => {
        const d = old.has(e) ? old.get(e) - e.getBoundingClientRect().top : 0;
        if (!old.has(e)) e.animate([{ opacity:0 }, { opacity:1 }], { duration:200, delay:100, fill:'backwards' });
        else if (d) e.animate([{ transform:'translateY(' + d + 'px)' }, { transform:'none' }], { duration:300, easing:'cubic-bezier(.3, .7, .1, 1)' });
      });
    }
    function peek(on){ f.pass.type = on ? 'text' : 'password'; eye.textContent = on ? 'かくす' : '見せる'; eye.setAttribute('aria-pressed', on); }
    function lock(on){                                          // 送っている間は、欄も切りかえも止める。出す文と、送った物をちがわせない
      peek(false); eye.disabled = on;                           // 送る時と、画面が替わる時は、見せていたパスワードをかくす
      send.classList.toggle('busy', on); send.firstChild.textContent = (on ? BUSY : LABEL)[mode];
      ['name', 'mail', 'pass'].forEach((k) => { f[k].readOnly = on; }); form.querySelectorAll('[data-go]').forEach((b) => { b.disabled = on; });
    }
    function clear(){ all.hidden = true; ['name', 'mail', 'pass'].forEach((k) => wrong(f[k], '')); }
    function wrong(input, text){ input.setAttribute('aria-invalid', !!text); root.querySelector('#' + input.getAttribute('aria-describedby')).textContent = text; }
    function go(m){                                             // 入れた物は、消さずに持って行く
      flow(() => {
        mode = m; lock(false); clear();
        parts.forEach((e) => { e.hidden = !e.dataset.in.split(' ').includes(m); }); form.querySelector('.rule').hidden = m !== 'join';
      });
      form.querySelectorAll('.kind button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.go === (m === 'join' ? 'join' : 'login')));
      root.style.setProperty('--at', m === 'join' ? 1 : 0); f.pass.autocomplete = m === 'join' ? 'new-password' : 'current-password';
    }
    function check(){                                           // 送る前に、ここで分かるまちがいだけを確かめる
      const bad = [], mail = f.mail.value.normalize('NFKC').trim(); if (mail !== f.mail.value) f.mail.value = mail;   // 全角の英数字や＠は、半角に直す
      if (mode === 'join' && !f.name.value.trim()) bad.push([f.name, '名前を入れてください。']);
      if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(mail)) bad.push([f.mail, mail ? '「name@example.com」のように、@ とドメインまで入れてください。' : 'メールアドレスを入れてください。']);
      if (mode !== 'forgot' && !f.pass.value.trim()) bad.push([f.pass, 'パスワードを入れてください。']);
      else if (mode === 'join' && f.pass.value.length < LONG) bad.push([f.pass, 'あと' + (LONG - f.pass.value.length) + '文字ふやしてください。']);
      return bad;
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault(); if (send.classList.contains('busy')) return;     // 続けて押しても、1回だけ送る
      const bad = check(); flow(() => { clear(); bad.forEach(([i, t]) => wrong(i, t)); });
      if (bad.length) return to(bad[0][0], bad[0][0].closest('.row'));
      lock(true); timer = setTimeout(answer, 1100);   // 本番では、ここを fetch にする
    });
    function answer(){
      lock(false); const mail = f.mail.value;
      if (mode === 'login' && f.pass.value.length < LONG){ flow(() => { all.textContent = 'メールアドレスかパスワードがちがいます。大文字と小文字も確かめてください。'; all.hidden = false; f.pass.select(); }); return see(all); }
      // 登録ずみのメールでも、画面の文は変えない。だれが会員かを、ほかの人に調べさせないため。ちがいは、届くメールの中だけに書く
      const [t, p, b] = { login:['ログインしました', '次の予約は、3月18日（木）の19時、2コースです。', 'ログアウトする'], join:['メールを送りました', mail + ' に届くリンクを押すと、登録が終わります。前に登録した事がある時は、代わりにログインの案内が届きます。', 'ログインへ進む'],
        forgot:['メールを送りました', mail + ' に届くリンクは、30分の間使えます。登録の無いアドレスには届きません。', 'ログインへ戻る'] }[mode];
      done.querySelector('h3').textContent = t; done.querySelector('p').textContent = p; done.querySelector('button').textContent = b;
      form.hidden = true; done.hidden = false; done.querySelector('h3').focus({ preventScroll:true }); see(done);
    }
    done.querySelector('button').addEventListener('click', () => { done.hidden = true; form.hidden = false; f.pass.value = ''; go('login'); to(f.pass, form); });
    root.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { go(b.dataset.go); if (!b.offsetParent) to(f.mail, form); }));   // 押したボタンが消える時は、欄へ移す
    form.addEventListener('input', (e) => {                          // 直しはじめたら、すぐ消す
      if (e.target.getAttribute('aria-invalid') === 'true') flow(() => wrong(e.target, ''));
      if (!all.hidden) flow(() => { all.hidden = true; });
    });
    eye.addEventListener('click', () => peek(f.pass.type === 'password')); form.querySelector('.rule').textContent = LONG + '文字以上';
    return () => clearTimeout(timer);
  },
  states:[
    { t:'ログイン', note:'見本では、10文字以上のパスワードならログインできます。' },
    { t:'新規登録', note:'ログインで入れたメールは、そのまま残ります。名前の欄が増えた分だけ、下へずれました。', do:async (u) => { u.set('[name=mail]', 'aoi@example.com'); await u.wait(80); u.click('[data-go=join]'); } },
    { t:'パスワードがちがう', note:'どちらがちがうかは書きません（だれのメールが登録ずみかを、教えないため）。', do:async (u) => { u.set('[name=mail]', 'ruri@example.com'); u.set('[name=pass]', 'mizu'); await u.wait(350); u.click('[type=submit]'); await u.wait(1300); } },
    { t:'登録の足りない所', note:'まちがいは欄のすぐ下に書き、直しはじめたらすぐに消します。10文字は、二段階の確認も付ける時の長さです。パスワードだけで守るなら、15文字以上にします。', do:async (u) => { u.click('[data-go=join]'); u.set('[name=mail]', 'aoi@example'); u.set('[name=pass]', 'nami25'); await u.wait(350); u.click('[type=submit]'); } },
    { t:'登録を送った', note:'もう登録ずみのメールでも、出す文は同じです。ちがいは、届くメールの中だけに書きます（だれが会員かを、教えないため）。', do:async (u) => { u.click('[data-go=join]'); u.set('[name=name]', '入江るり'); u.set('[name=mail]', 'ruri@example.com'); u.set('[name=pass]', 'oyogu-25-metre'); await u.wait(350); u.click('[type=submit]'); await u.wait(1300); } },
    { t:'送っている間', note:'ボタンの大きさは変えず、下の線で進みを見せます。', do:async (u) => { u.click('[data-go=forgot]'); u.set('[name=mail]', 'ruri@example.com'); await u.wait(350); u.click('[type=submit]'); hold(); await u.wait(500); u.$('[type=submit]').getAnimations({ subtree:true }).forEach((a) => a.pause()); } },
    { t:'メールを送った', do:async (u) => { u.click('[data-go=forgot]'); u.set('[name=mail]', 'ruri@example.com'); await u.wait(350); u.click('[type=submit]'); await u.wait(1300); }, note:'いつまで使えるかと、届かない時の理由を書きます。' },
  ],
  from:[['motion-design/layout', '消さずに残した4字が、理科の横書きから、国語の縦書きへ移る', '両方で使う物は消さず、場所だけを移して、次の組み方へつなぐ']],
  recipe:[['欄がゆずる', '300ミリ秒、cubic-bezier(.3, .7, .1, 1)。前と後の高さの差を translateY で動かす'], ['増えた欄', '100ミリ秒待ってから、200ミリ秒で出る'], ['送っている間', '見本では1.1秒。ボタンの下の6pxの線が進む'], ['欄とボタンの高さ', '48pxと52px。線は2px、角は丸めない'], ['色', '水 #b9e3e4／青緑 #00606c／文字 #0b2f37／まちがい #b3231b']],
  reduce:'欄をすべらせず、すぐに組みかえます。送っている間の線は、4段で進めます。',
  prompt:`温水プールの会員ページに、ログインと新規登録を切りかえるフォームを、HTML・CSS・JavaScriptだけで作ってください。
【組み方】左に水色（#b9e3e4）の面、右に白い面のフォーム。左にプールの名前と、コースごとの今の人数。右の上の「ログイン」「新規登録」は、下の線で選んだほうを示す。
【動き】フォームは1つだけにする。新規登録では名前の欄が増え、メールとパスワードの欄は消さずに、増えた分だけ0.3秒で下へすべらせる（translateY）。入れた物は、切りかえても残す。
【状態】まちがいは欄のすぐ下に、どう直すかまで書き、直しはじめたら消す。ログインできない時は、メールとパスワードのどちらがちがうかを書かない。登録ずみのメールで新規登録されても「メールを送りました」と同じ文を出し、ちがいは届くメールの中だけに書く。新しいパスワードは10文字以上（二段階の確認も付ける時の長さ。付けないなら15文字以上）とし、足りない数を書く。送っている間は「確かめています」と書き、欄と切りかえを止める。続けて押しても1回と数える。忘れた時と、送った後の画面も作る。
【使いやすさ】labelとautocompleteを付け、まちがいをaria-describedbyでつなぎ、最初の1つへ焦点を移し、見える所まで送る。全角の＠は半角に直して読む。パスワードは「見せる」で確かめられ、送る時と画面が替わる時は、かくす形へ戻す。
【動きを減らす設定】すべらせずに、すぐ組みかえる。
【本番】入力はサーバーでも確かめ、続けてまちがえられる回数を決める。パスワードは元に戻せない形（ハッシュ）で保存する。`,
});

/* ---------- 6 お客さまの声の切りかえ（オーダー家具の木工所） ---------- */
IT.voice = US.item({
  cls:'uu-voice', name:'お客さまの声を1つずつ送る欄', en:'Testimonial switcher', tags:['お客さまの声', '前後に送る', '一覧'],
  desc:'オーダー家具の木工所のサイトです。人の顔写真を使わず、<b>その人に作った家具の図面</b>を、寸法つきで置きました。次へ送ると、言葉は左へ、図面は右へ動いてすれちがい、人が入れかわったと分かります。自動では送りません。長さのちがう声でも高さは変わらず、一覧にすれば全部まとめて読めます。この見本の人も声も、作り話です。',
  html:`
    <div class="box">
    <div class="top"><h3>使っている人の声</h3>
      <label>家具<select><option value="">すべて</option><option value="椅子">椅子・踏み台</option><option value="机">机</option><option value="棚">棚・たんす</option><option value="ベッド">ベッド</option></select></label>
      <button type="button" class="mode" aria-pressed="false">一覧で見る</button></div>
    <ul class="voices">
      <li data-k="椅子"><figure><svg viewBox="0 0 400 400" aria-hidden="true"><g class="l"><path d="M122 70l-14 262M108 222h168v14H108M264 236l10 96M116 118l22 2-4 78-20-2M110 292h160"/></g><g class="d"><path d="M292 222h50M292 332h50M326 222v110"/><text x="336" y="284">36cm</text></g></svg></figure>
        <div><blockquote>背が150cmなので、椅子ではいつも足がういていました。測ってもらったら、合う高さは36cm。夕ごはんのあと、そのまま座って本を読むようになりました。</blockquote><p><b>片岡さん</b>食卓の椅子　<i>2026年10月</i></p></div></li>
      <li data-k="机"><figure><svg viewBox="0 0 400 400" aria-hidden="true"><g class="l"><path d="M44 158h312v14H44zM58 172v154M342 172v154M164 172h72v118h-72zM164 212h72M164 250h72M192 192h16M192 231h16M192 270h16M58 300h106M236 300h106"/></g><g class="d"><path d="M44 100v44M356 100v44M44 116h312"/><text x="200" y="108" text-anchor="middle">168cm</text></g></svg></figure>
        <div><blockquote>兄弟で1つの机がいいと言ったら、間に引き出しを作ってくれました。けんかした日は、引き出しを全部あけて壁にしています。</blockquote><p><b>矢島さんの長男<i>（11さい）</i></b>2人で使う机　<i>2026年4月</i></p></div></li>
      <li data-k="棚"><figure><svg viewBox="0 0 400 400" aria-hidden="true"><g class="l"><path d="M44 330h312V96h-78v58h-78v58h-78v58H44zM122 212v118M200 154v176M278 96v234M122 270h234M200 212h156M278 154h78"/></g><g class="d"><path d="M44 344v36M356 344v36M44 366h312"/><text x="200" y="358" text-anchor="middle">214cm</text></g></svg></figure>
        <div><blockquote>階段の下は、長い間ほうきの場所でした。今は絵本が212冊入っています。いちばん低い段は、子どもが自分の席だと言って、中に座って読んでいます。</blockquote><p><b>森下さん</b>階段の下の本棚　<i>2025年11月</i></p></div></li>
      <li data-k="椅子"><figure><svg viewBox="0 0 400 400" aria-hidden="true"><g class="l"><path d="M60 214h250v14H60zM72 228v102M298 228v102M72 316h226M147 228v88M223 228v88M310 330V104q0-16 14-16h22M310 214v116"/></g><g class="d"><path d="M20 214h28M20 330h28M34 214v116"/><text x="40" y="278">42cm</text><path d="M60 344v34M310 344v34M60 364h250"/><text x="185" y="356" text-anchor="middle">90cm</text></g></svg></figure>
        <div><blockquote>父が、靴をはく時に壁へ手をついていました。座ってはけて、手すりを持ってそのまま立てる高さにしてもらいました。壁の手のあとは、もう増えません。</blockquote><p><b>大友さん</b>玄関の腰かけ　<i>2026年2月</i></p></div></li>
      <li data-k="椅子"><figure><svg viewBox="0 0 400 400" aria-hidden="true"><g class="l"><path d="M150 138h140v14H150zM96 234h194v14H96zM164 152l-10 82M276 152l14 178M108 248l-14 82M154 248l-8 82M102 296h182"/></g><g class="d"><path d="M302 138h50M302 330h50M336 138v192"/><text x="346" y="240">40cm</text><path d="M44 234h40M44 330h40M60 234v96"/><text x="28" y="288">20cm</text></g></svg></figure>
        <div><blockquote>前に使っていた踏み台は、2段目で体がゆれました。これはゆれません。重さは3.8kgで、母が片手で動かせます。</blockquote><p><b>星さん</b>台所の踏み台　<i>2026年6月</i></p></div></li>
      <li data-k="棚"><figure><svg viewBox="0 0 400 400" aria-hidden="true"><g class="l"><path d="M96 92h208v226H96zM96 144h208M96 202h208M96 260h208M108 318v14M292 318v14M88 92h224M150 116q14 12 28 0M222 116q14 12 28 0M150 172q14 12 28 0M222 172q14 12 28 0M150 230q14 12 28 0M222 230q14 12 28 0M150 288q14 12 28 0M222 288q14 12 28 0"/></g><g class="d"><path d="M322 92h36M322 332h36M342 92v240"/><text x="350" y="218">96cm</text></g></svg></figure>
        <div><blockquote>祖母のたんすは、いちばん下の引き出しがあかなくなっていました。替えたのは木が1枚だけ。においも、すみの落書きも、昔のままです。</blockquote><p><b>倉田さん</b>たんすの直し　<i>2025年9月</i></p></div></li>
    </ul>
    <div class="none" hidden><svg viewBox="0 0 400 400" aria-hidden="true"><path class="l" stroke-dasharray="4 14" d="M50 250V170h24v44h252v-14h24v50zM62 250v24M338 250v24"/><g class="d"><path d="M50 288v36M350 288v36M50 310h300"/><text x="200" y="302" text-anchor="middle">205cm</text></g></svg><div><p></p><button type="button">すべての声を見る</button></div></div>
    <div class="nav"><p role="status"></p><button type="button" data-d="-1" aria-label="前の声"></button><button type="button" data-d="1" aria-label="次の声"></button></div>
    </div>`,
  css:`
    .uu-voice{
      --main:#f39a2d;        /* 図面の面 */
      --ink:#241a10; --sub:#6b5a48; --focus:#0a5bd0;
      --swap:360ms;          /* すれちがう時間 */
      --ease:cubic-bezier(.3, .6, .2, 1);
      color:var(--ink); background:#fff;
    }
    .uu-voice h3, .uu-voice p, .uu-voice ul, .uu-voice figure, .uu-voice blockquote{ margin:0; padding:0; }
    .uu-voice :focus-visible{ outline:3px solid var(--focus); outline-offset:3px; }
    .uu-voice [hidden]{ display:none !important; }
    .uu-voice .box{ position:relative; display:grid; grid-template:auto 1fr auto / 5fr 6fr; min-height:500px; }
    .uu-voice .box::before{ content:""; grid-area:1 / 1 / 4 / 2; background:var(--main); }
    .uu-voice .top{ grid-area:1 / 2; z-index:1; display:flex; flex-wrap:wrap; align-items:center; gap:4px 16px; padding:20px 32px 0 40px; font-size:14px; }
    .uu-voice h3{ flex:1; font-size:18px; white-space:nowrap; }
    .uu-voice label{ display:flex; align-items:center; gap:8px; }
    .uu-voice select{ height:44px; padding:0 8px; border:1px solid var(--ink); border-radius:22px; background:#fff; font-size:14px; padding:0 14px; scroll-margin:48px 16px 16px; }
    .uu-voice .mode, .uu-voice .none button{
      min-height:44px; padding:0; border:0; background:none; font-size:14px; font-weight:700; text-decoration:underline;
      text-underline-offset:4px; cursor:pointer;
    }
    /* 声は全部を同じ場所に重ねて置く。いちばん長い声の高さにそろうので、送ってもずれない */
    .uu-voice .voices{ grid-area:1 / 1 / 4 / 3; display:grid; list-style:none; overflow:hidden; }
    .uu-voice li{ grid-area:1 / 1; display:grid; grid-template-columns:5fr 6fr; align-items:center; visibility:hidden; }
    .uu-voice li.on, .uu-voice li.on :is(svg, div){ visibility:visible; }   /* 中の物にも書く。li だけだと、続けて送った後に、言葉が見えないまま残る事があった */
    .uu-voice figure{ overflow:hidden; }   /* 図面は、橙の面のはしで切れる */
    .uu-voice svg{ display:block; width:min(100%, 400px); margin:auto; padding:24px; }
    .uu-voice .l{ fill:none; stroke:var(--ink); stroke-width:5; stroke-linejoin:round; stroke-linecap:round; }
    .uu-voice .d path{ fill:none; stroke:var(--ink); stroke-width:1.5; } .uu-voice .d text{ fill:var(--ink); font-size:20px; font-weight:700; }
    .uu-voice li > div{ padding:88px 48px 104px 40px; }
    .uu-voice blockquote{ font-size:22px; font-weight:500; line-height:1.9; word-break:auto-phrase; text-wrap:pretty; }
    .uu-voice li p{ margin-top:16px; font-size:14px; color:var(--sub); } .uu-voice li b{ display:block; font-size:16px; color:var(--ink); } .uu-voice li i{ display:inline-block; font-style:normal; }
    .uu-voice .nav{ grid-area:3 / 2; z-index:1; display:flex; align-items:center; gap:8px; padding:0 32px 24px 40px; }
    .uu-voice .nav p span{ display:inline-block; margin-right:16px; } .uu-voice .nav p{ flex:1; font-size:14px; font-variant-numeric:tabular-nums; }
    .uu-voice .nav button{
      display:grid; place-items:center; width:56px; height:56px; padding:0; border:2px solid var(--ink); border-radius:50%;
      background:#fff; cursor:pointer;
    }
    .uu-voice .nav button:not([aria-disabled=true]):hover{ background:var(--ink); color:#fff; }
    .uu-voice .nav [aria-disabled=true]{ border-color:#c9bfb5; color:#a89c90; cursor:default; }
    .uu-voice .nav button::before{ content:""; width:12px; height:12px; border:solid currentColor; border-width:0 0 3px 3px; transform:translateX(3px) rotate(45deg); }
    .uu-voice .nav [data-d="1"]::before{ transform:translateX(-3px) rotate(225deg); }
    .uu-voice .none{ grid-area:1 / 1 / 4 / 3; display:grid; grid-template-columns:5fr 6fr; align-items:center; }
    .uu-voice .none div{ padding:0 32px 0 40px; }
    .uu-voice .none p{ font-size:18px; line-height:1.8; }
    /* 一覧 */
    .uu-voice .all{ display:block; padding-bottom:24px; }
    .uu-voice .all::before, .uu-voice .all .nav{ display:none; }
    .uu-voice .all .top{ padding:20px 32px 12px; }
    .uu-voice .all .voices{ grid-template-columns:repeat(auto-fit, minmax(min(100%, 380px), 1fr)); gap:0 32px; padding:0 32px; }
    .uu-voice .all li{ grid-area:auto; grid-template-columns:96px 1fr; gap:20px; align-items:start; padding:20px 0; border-top:1px solid var(--ink); }
    .uu-voice .all li:not(.hit){ display:none; }
    .uu-voice .all li.hit, .uu-voice .all li.hit :is(svg, div){ visibility:visible; }
    .uu-voice .all svg{ width:96px; padding:8px; background:var(--main); } .uu-voice .all .d{ display:none; }
    .uu-voice .all li > div{ padding:0; }
    .uu-voice .all blockquote{ font-size:15px; font-weight:400; line-height:1.8; }
    .uu-voice .all li p{ margin-top:8px; }
    .uu-voice .all .none{ display:block; } .uu-voice .all .none svg{ display:none; } .uu-voice .all .none div{ padding:24px 32px 40px; }
    @container (max-width:880px){                 /* 右の列に3つが並ばない幅。題を1行目、しぼりこみと「一覧で見る」を2行目にそろえる */
      .uu-voice h3{ flex-basis:100%; } .uu-voice label{ margin-right:auto; }
      .uu-voice .box:not(.all) li > div{ padding:120px 32px 104px 40px; }
    }
    @container (max-width:720px){
      .uu-voice .box:not(.all){ grid-template:auto 240px auto / 1fr; } .uu-voice .box::before{ grid-area:2 / 1; }
      .uu-voice .box .top{ grid-area:1 / 1; padding:16px 16px 12px; }   /* 題と切りかえは、いつもいちばん上。一覧にしても、押したボタンが動かない */
      .uu-voice .box:not(.all) .voices{ grid-area:2 / 1 / 4 / 2; } .uu-voice .box:not(.all) li{ grid-template:240px 1fr / 1fr; align-items:start; }
      .uu-voice .box:not(.all) svg{ height:240px; width:auto; padding:4px 16px; } .uu-voice .box:not(.all) li > div{ padding:76px 16px 20px; }
      .uu-voice blockquote{ font-size:18px; line-height:1.8; }
      .uu-voice .nav{ grid-area:3 / 1; align-self:start; padding:8px 16px 0; }   /* ボタンは、動く図面と言葉の間。押す時に、両方が見える */
      .uu-voice .none{ grid-area:2 / 1 / 4 / 2; grid-template:240px 1fr / 1fr; }
      .uu-voice .none div{ padding:20px 16px 24px; align-self:start; }
      .uu-voice .all .voices{ padding:0 16px; }
      .uu-voice .all li{ grid-template-columns:72px 1fr; gap:16px; }
      .uu-voice .all svg{ width:72px; }
    }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), box = $('.box'), all = [...root.querySelectorAll('li')];
    const pick = $('select'), none = $('.none'), nav = $('.nav'), mode = $('.mode'), still = matchMedia('(prefers-reduced-motion:reduce)');
    let hit = all, at = 0;                                          // hit … しぼりこんだ声／at … その中の何番目か
    // 同じ所を続けて押した分（前から0.4秒まで）は、受けない。前後のボタンは、続けて押せる
    let tap = { timeStamp:-1e9 };
    const once = (e) => {
      const near = e.detail ? Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) < 12 : e.isTrusted && !tap.detail;   // detail が 0 はキーボード。押した場所が無いので、間にほかのキーを押したかで見分ける
      const soon = (near || e.target === tap.target) && e.timeStamp - tap.timeStamp < 400; if (soon){ e.preventDefault(); e.stopPropagation(); }
      if (e.type === 'click' && (soon || e.target.closest('.none button, .mode'))) tap = e;
    };
    ['mousedown', 'click'].forEach((t) => root.addEventListener(t, once, true));
    root.addEventListener('keydown', (e) => {                     // Tab などで動いた後は、すぐでも別の押し。Enter の押しっぱなしは、1回と数える
      if (e.key !== 'Enter' && e.key !== ' ') tap = { timeStamp:-1e9 }; else if (e.key === 'Enter' && e.repeat && !e.target.closest('.nav')) e.preventDefault();
    }, true);

    // 出て行く声と入って来る声を、同じ時間だけ重ねて動かす。言葉と図面は、向きを逆にする
    function cross(old, now, dir){
      root.querySelectorAll('li svg, li > div').forEach((e) => e.getAnimations().forEach((a) => a.cancel())); if (still.matches || !old || old === now) return;
      const o = { duration:360, easing:'cubic-bezier(.3, .6, .2, 1)' };
      [['figure > svg', -1, 100, 1], ['div', 1, 24, .45]].forEach(([q, side, size, out]) => {   // out … 出て行く物が消え終わる時
        const fade = out < 1 ? 0 : 1;
        const x = 'translateX(' + dir * side * size + '%)', back = 'translateX(' + -dir * side * size + '%)';
        now.querySelector(':scope > ' + q).animate([{ transform:x, opacity:fade }, { opacity:fade, offset:.35 }, { transform:'none', opacity:1 }], o);
        old.querySelector(':scope > ' + q).animate([
          { visibility:'visible', transform:'none', opacity:1 },
          { visibility:'visible', opacity:fade, offset:out < 1 ? out : .99 },
          { visibility:'visible', transform:back, opacity:fade },
        ], o);
      });
    }
    function show(dir){
      const old = $('li.on'), now = hit[at], n = hit.length; if (old) old.classList.remove('on');
      all.forEach((e) => e.classList.toggle('hit', hit.includes(e))); none.hidden = !!n; nav.hidden = !n;
      if (!n){ none.querySelector('p').textContent = pick.selectedOptions[0].textContent + 'の声は、まだありません。'; return; }
      now.classList.add('on'); cross(old, now, dir || 1);
      const sec = Math.round(now.querySelector('blockquote').textContent.length / 8);   // 1秒に8文字ほど読める、として出す
      nav.querySelector('p').innerHTML = '<span>' + n + '人のうち' + (at + 1) + '人目</span><span>' + sec + '秒ほどで読めます</span>';
      // はしでは disabled にせず、うすくするだけ。焦点が残り、続けて押しても逆もどりしない
      nav.querySelector('[data-d="-1"]').setAttribute('aria-disabled', at === 0); nav.querySelector('[data-d="1"]').setAttribute('aria-disabled', at === n - 1);
    }
    function move(d){ if (at + d < 0 || at + d >= hit.length) return; at += d; show(d); }
    nav.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => move(+b.dataset.d)));
    pick.addEventListener('change', () => { hit = all.filter((e) => !pick.value || e.dataset.k === pick.value); at = 0; show(1); });
    none.querySelector('button').addEventListener('click', () => { pick.value = ''; pick.dispatchEvent(new Event('change')); pick.focus({ preventScroll:true }); pick.scrollIntoView({ block:'nearest', behavior:still.matches ? 'auto' : 'smooth' }); });
    mode.addEventListener('click', () => { const on = box.classList.toggle('all'); mode.setAttribute('aria-pressed', on); mode.textContent = on ? '1つずつ見る' : '一覧で見る'; });
    let p0 = null;                                                  // 指で横にはらっても送れる。たてに送る動きや、2本指では替えない
    $('.voices').addEventListener('touchstart', (e) => { p0 = e.touches.length === 1 ? e.touches[0] : null; }, { passive:true });
    $('.voices').addEventListener('touchend', (e) => {
      const p = e.changedTouches[0], d = p0 ? p.clientX - p0.clientX : 0;
      if (!box.classList.contains('all') && Math.abs(d) > 48 && Math.abs(d) > 2 * Math.abs(p.clientY - p0.clientY)) move(d < 0 ? 1 : -1);
    });
    show();
  },
  states:[
    { t:'1人目', note:'前の声が無いので、左のボタンは押せません。読む時間は、文字の数から出しています。' },
    { t:'すれちがう途中', note:'0.04秒の所。言葉は左へ、図面は右へ動きます。', do:async (u) => { await u.wait(80); u.click('[data-d="1"]'); u.root.getAnimations({ subtree:true }).forEach((a) => { a.pause(); a.currentTime = 40; }); } },
    { t:'次の人', do:async (u) => { await u.wait(80); u.click('[data-d="1"]'); }, note:'声の長さがちがっても、ボタンの場所は動きません。' },
    { t:'最後の人', do:async (u) => { await u.wait(80); for (let i = 0; i < 5; i++) u.click('[data-d="1"]'); }, note:'最後まで来たら止まります。続けて押しても、はじめには戻りません。' },
    { t:'一覧', do:async (u) => { await u.wait(80); u.click('.mode'); }, note:'急いでいる人は、全部を1度に読めます。' },
    { t:'まだ声が無い', do:async (u) => { await u.wait(80); u.set('select', 'ベッド'); }, note:'0件の時は、その事を書き、すべてに戻るボタンを出します。' },
  ],
  from:[['motion-design/layout', '2つのお知らせを、ファスナーで1文ずつかみ合わせる', '左右の2つを逆向きに動かして、組になっていることを見せる']],
  recipe:[['すれちがう', '360ミリ秒、cubic-bezier(.3, .6, .2, 1)。図面は面の幅いっぱい、言葉は幅の24%を、逆向きに動く'], ['高さ', '6人分を同じ場所に重ね、いちばん長い声にそろえる'], ['読む時間', '文字の数÷8秒'], ['字の大きさ', '声22px・名前16px・説明14px（スマホの声は18px）'], ['色', '橙 #f39a2d／文字 #241a10／白'], ['線', '家具5、寸法1.5（400の図の中で）']],
  reduce:'動かさずに、言葉と図面をすぐに入れかえます。',
  prompt:`オーダー家具の木工所のサイトに、お客さまの声を1つずつ送る欄を、HTML・CSS・JavaScriptだけで作ってください。
【組み方】左に橙（#f39a2d）の面、右に白い面。左には、顔写真の代わりに、その人に作った家具の図面を太い線のSVGで描き、寸法を細い線と数字で入れる。右に声（22px、行の高さ1.9）、名前、作った物と年月。声は、実際の困り事と、使ってどうなったかが分かる文にする。
【動き】次へ送ると、言葉は左へ、図面は右へ、0.36秒ですれちがって入れかわる。前へ戻す時は逆向き。自動では送らない。続けて押しても、すぐに次へ進む。
【高さ】全部の声を同じ場所に重ねて置き、いちばん長い声の高さにそろえて、送ってもボタンの場所を動かさない。
【状態】「6人のうち2人目　9秒ほどで読めます」と書く。はしではボタンをうすくして止めるが、disabledにはせずaria-disabledにして、焦点を残す。「一覧で見る」で全部を2列に並べる。家具の種類でしぼりこめて、0件の時は「まだありません」と、すべてに戻すボタンを出す。
【使いやすさ】前後のボタンは56px。人数の文はrole="status"で読み上げる。スマホでは上から図面・前後のボタン・声の順に置いて、押す時に両方が見えるようにし、指で横にはらっても送れる（たてに送る動きでは替えない）。題と切りかえのボタンはいつもいちばん上に置き、一覧にしても動かさない。
【動きを減らす設定】動かさずに、すぐ入れかえる。
声は、本人の了解をもらった本物だけを載せてください。`,
});

/* ---------- 7 泊まる日を選ぶカレンダー（一棟貸しの宿） ---------- */
IT.stay = US.item({
  cls:'uu-stay', name:'泊まる日を選ぶカレンダー', en:'Date range picker', tags:['カレンダー', '予約', '日にちの範囲'],
  desc:'1日1組の、一棟貸しの宿の予約です。来る日を押すと、<b>そこから帯がのびて、指している日まで追いかけます。</b>帯は、来る日の午後（ます目のまん中）から帰る日の朝（まん中）までなので、ぬられた所がそのまま「泊まる夜」です。満室の夜はまたげず、帯はその手前で止まり、何泊までなら泊まれるかを答えます。',
  html:`
    <div class="box">
      <div class="cal">
        <div class="head"><h3>梅の木の家</h3><p>1日1組・8人まで</p><button type="button" class="prev" aria-label="前の月"></button><button type="button" class="next" aria-label="次の月"></button></div>
        <div class="months"></div>
        <p class="about"></p>
      </div>
      <div class="sum">
        <p class="msg" role="status"></p>
        <dl><div><dt>来る日</dt><dd class="in"></dd></div><div><dt>帰る日</dt><dd class="out"></dd></div><div class="yen"><dt></dt><dd></dd></div></dl>
        <button type="button" class="fix" hidden></button><button type="button" class="go" disabled>この日をおさえる</button>
        <button type="button" class="clear" hidden>選び直す</button>
      </div>
    </div>`,
  css:`
    .uu-stay{
      --main:#6d2150;        /* 来る日・帰る日と、押すボタン */
      --band:#efd9e6;        /* 泊まる夜の帯 */
      --ink:#2b1c26; --sub:#6c5a66; --line:#dccfd7; --focus:#0b5cc4;
      --grow:200ms;          /* 1週分の帯がのびる時間 */
      color:var(--ink); background:#fff;
    }
    .uu-stay h3, .uu-stay p, .uu-stay dl, .uu-stay dd{ margin:0; } .uu-stay [hidden]{ display:none !important; }
    .uu-stay :focus-visible{ outline:3px solid var(--focus); outline-offset:1px; }
    .uu-stay .box{ display:grid; grid-template-columns:minmax(0, 1fr) 252px; }
    .uu-stay .cal{ padding:24px 28px 28px; }
    .uu-stay .head{ display:flex; align-items:center; gap:4px; margin-bottom:12px; }
    .uu-stay h3{ font-size:24px; line-height:1.4; } .uu-stay .head p{ flex:1; padding-left:12px; font-size:14px; color:var(--sub); }
    .uu-stay .head button{
      display:grid; place-items:center; width:44px; height:44px; padding:0; border:1px solid var(--line); border-radius:6px; background:#fff; cursor:pointer;
    }
    .uu-stay .head button:hover:not([aria-disabled=true]){ border-color:var(--ink); } .uu-stay .head [aria-disabled=true]{ color:#c4b7bf; cursor:default; }
    .uu-stay .head button::before{ content:""; width:9px; height:9px; border:solid currentColor; border-width:0 0 2px 2px; transform:translateX(2px) rotate(45deg); }
    .uu-stay .head .next::before{ transform:translateX(-2px) rotate(225deg); }
    .uu-stay .months{ display:grid; grid-template-columns:1fr 1fr; gap:28px; align-items:start; }
    .uu-stay h4{ margin:0 0 4px; font-size:16px; } .uu-stay .about{ margin-top:8px; font-size:14px; line-height:1.7; color:var(--sub); word-break:auto-phrase; }
    .uu-stay .wk{ position:relative; display:grid; grid-template-columns:repeat(7, 1fr); }
    .uu-stay .days{ font-size:12px; color:var(--sub); text-align:center; }
    /* 帯は1週に1本。見せる所だけを clip-path で切り、のび縮みさせる */
    .uu-stay .wk i{
      position:absolute; inset:4px 0; background:var(--band); clip-path:inset(0 calc(100% - var(--b, 0%)) 0 var(--a, 0%));
      transition:clip-path var(--grow) cubic-bezier(.3, .6, .3, 1);
    }
    .uu-stay .wk button{
      position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center; width:100%; height:54px;
      padding:0; border:0; border-radius:6px; background:none; font-size:16px; line-height:1.3; font-variant-numeric:tabular-nums;
      cursor:pointer;
    }
    .uu-stay .wk small{ min-height:16px; font-size:12px; line-height:1.3; color:var(--sub); }
    .uu-stay .wk button:hover{ box-shadow:inset 0 0 0 1px var(--ink); }
    .uu-stay .wk .full, .uu-stay .wk .past{ color:#786a72; } .uu-stay .wk .full span{ text-decoration:line-through; }
    .uu-stay .wk .past{ cursor:default; box-shadow:none; }
    .uu-stay .wk .edge{ background:var(--main); color:#fff; font-weight:700; } .uu-stay .wk .edge small{ color:#fff; font-weight:400; }
    .uu-stay .sum{ display:flex; flex-direction:column; padding:28px 28px 28px 24px; border-left:1px solid var(--line); }
    .uu-stay .msg{ min-height:78px; font-size:15px; line-height:1.7; word-break:auto-phrase; text-wrap:pretty; } .uu-stay .msg.ng{ color:#a8201a; font-weight:700; }
    .uu-stay dl{ margin-top:auto; } .uu-stay dl div{ padding:10px 0; border-top:1px solid var(--line); }
    .uu-stay dt{ font-size:14px; color:var(--sub); line-height:1.6; } .uu-stay dd{ min-height:29px; font-size:17px; font-weight:700; }
    .uu-stay .yen dd{ min-height:44px; font-size:28px; line-height:1.5; font-variant-numeric:tabular-nums; }
    .uu-stay .sum button{
      min-height:48px; border:1px solid var(--main); border-radius:6px; background:#fff; color:var(--main); font-size:15px;
      font-weight:700; cursor:pointer;
    }
    .uu-stay .sum .go{ background:var(--main); color:#fff; } .uu-stay :is(.msg, .sum button, .months){ scroll-margin:12px; }
    .uu-stay .sum .go:hover:not(:disabled){ background:#521439; }
    .uu-stay .sum .go:disabled{ border-color:#e9e1e6; background:#e9e1e6; color:#6c5a66; cursor:default; }
    .uu-stay .sum .clear[hidden]{ display:block !important; visibility:hidden; }    /* 「選び直す」が消えても、高さを変えない */
    .uu-stay .sum .clear{ margin-top:4px; border:0; font-weight:400; text-decoration:underline; text-underline-offset:4px; }
    @container (max-width:840px){
      .uu-stay .months{ grid-template-columns:1fr; } .uu-stay .month + .month{ display:none; }
    }
    @container (max-width:600px){
      .uu-stay .box{ grid-template-columns:1fr; }
      .uu-stay .cal{ padding:16px 8px 8px; }
      .uu-stay .head, .uu-stay h4, .uu-stay .about{ padding:0 8px; } .uu-stay .about{ min-height:72px; }
      .uu-stay h3{ flex:1; font-size:20px; }
      .uu-stay .head{ flex-wrap:wrap; } .uu-stay .head p{ order:1; flex-basis:100%; padding:0; }
      .uu-stay .sum{ padding:16px; border-left:0; border-top:1px solid var(--line); } .uu-stay .msg{ min-height:90px; padding-bottom:12px; }
    }
    @media (prefers-reduced-motion:reduce){ .uu-stay .wk i{ transition:none !important; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), day = (y, m, d) => Date.UTC(y, m - 1, d) / 864e5, of = (n) => new Date(n * 864e5), W = '日月火水木金土';
    const text = (n) => (of(n).getUTCMonth() + 1) + '月' + of(n).getUTCDate() + '日（' + W[of(n).getUTCDay()] + '）', yen = (v) => v.toLocaleString('ja-JP');
    // 本番では、満室の夜と料金をサーバーから受け取る
    const TODAY = day(2027, 4, 6), END = day(2027, 8, 1);
    const FULL = new Set([
      [4, 9], [4, 16], [4, 17], [4, 23], [4, 24], [5, 1], [5, 2], [5, 3], [5, 4], [5, 14], [5, 21], [5, 22],
      [6, 5], [6, 11], [6, 12], [6, 26], [7, 3], [7, 17], [7, 18], [7, 31],
    ].map(([m, d]) => day(2027, m, d)));
    const price = (n) => (of(n).getUTCDay() >= 5 ? 26000 : 18000);              // 金曜と土曜の夜は高い
    let month = 4, a = null, b = null, over = null, held = 0, cur = TODAY, bad = null, was = null;
    // a 来る日／b 帰る日／over 指している日／held おさえた（2は、その間に日を押した）／cur キーボードの場所／was 満室の先を押した時の、前の来る日
    // 同じ所を続けて押した分（前から0.4秒まで）は、受けない。選んだ帰る日や、おさえた日を、すぐに消させないため
    let tap = { timeStamp:-1e9 };
    const once = (e) => {
      const near = e.detail ? Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) < 12 : e.isTrusted && !tap.detail;   // detail が 0 はキーボード。押した場所が無いので、間にほかのキーを押したかで見分ける
      const soon = (near || e.target === tap.target) && e.timeStamp - tap.timeStamp < 400; if (soon){ e.preventDefault(); e.stopPropagation(); }
      if (e.type === 'click' && (soon || e.target.closest('.months button, .sum button'))) tap = e;
    };
    ['mousedown', 'click'].forEach((t) => root.addEventListener(t, once, true));
    root.addEventListener('keydown', (e) => {                     // Tab などで動いた後は、すぐでも別の押し。Enter の押しっぱなしは、1回と数える
      if (e.key !== 'Enter' && e.key !== ' ') tap = { timeStamp:-1e9 }; else if (e.key === 'Enter' && e.repeat && !e.target.closest('.head')) e.preventDefault();
    }, true);

    const still = matchMedia('(prefers-reduced-motion:reduce)'); let timer = 0;
    // 画面の外にある時だけ、見える所まで送る。wait … 帯がのびるのを見せてから送る時の、待つ時間
    const see = (q, wait) => { clearTimeout(timer); timer = setTimeout(() => $(q).scrollIntoView({ block:'nearest', behavior:still.matches ? 'auto' : 'smooth' }), wait || 0); };
    const limit = (n = a) => { while (!FULL.has(n) && n < END) n++; return n; };   // 続けて泊まれる、いちばん先の帰る日
    const last = () => getComputedStyle($('.month:last-child')).display === 'none' ? 7 : 6;   // 左に出せる、いちばん先の月（受け付けは7月まで）
    const nights = (x, y) => Array.from({ length:y - x }, (_, i) => x + i);

    function build(dir){                                                          // 2か月分のます目を作る（せまい幅では、CSS で1か月だけ見せる）
      $('.months').innerHTML = [month, month + 1].map((m) => {
        const first = day(2027, m, 1), len = day(2027, m + 1, 1) - first, pad = of(first).getUTCDay(); let h = '';
        const cell = (d) => d < 0 || d >= len ? '<div role="gridcell"></div>'
          : '<div role="gridcell"><button type="button" data-n="' + (first + d) + '"><span>' + (d + 1) + '</span><small></small></button></div>';
        for (let i = -pad; i < len; i += 7){
          h += '<div class="wk" role="row"><i aria-hidden="true"></i>' + [0, 1, 2, 3, 4, 5, 6].map((k) => cell(i + k)).join('') + '</div>';
        }
        const names = [...W].map((w) => '<span role="columnheader">' + w + '</span>').join('');
        return '<div class="month"><h4>' + m + '月</h4><div role="grid" aria-label="2027年' + m + '月">'
          + '<div class="wk days" role="row">' + names + '</div>' + h + '</div></div>';
      }).join('');
      if (month > last()){ month = last(); return build(dir); }
      $('.prev').setAttribute('aria-disabled', month <= 4); $('.next').setAttribute('aria-disabled', month >= last());
      if (dir && !matchMedia('(prefers-reduced-motion:reduce)').matches){
        $('.months').animate([{ transform:'translateX(' + dir * 24 + 'px)', opacity:.2 }, { transform:'none', opacity:1 }], { duration:220, easing:'cubic-bezier(.2, .7, .2, 1)' });
      }
      draw();
    }
    function draw(){
      const max = a !== null ? limit() : null, end = b !== null ? b : a !== null && over > a ? Math.min(over, max) : a;   // 帯の先
      root.querySelectorAll('[data-n]').forEach((e) => {
        const n = +e.dataset.n, small = e.querySelector('small'), past = n < TODAY, edge = n === a || (b !== null && n === b);
        const stop = a !== null && b === null && n === max, full = FULL.has(n) && !stop;
        e.className = [past && 'past', full && !edge && 'full', edge && 'edge'].filter(Boolean).join(' ');
        small.textContent = n === a ? '来る' : edge ? '帰る' : past ? '' : full ? '満室' : stop ? '帰り可' : price(n) / 1e4 + '万';
        e.setAttribute('aria-disabled', past || full && a === null); e.parentElement.setAttribute('aria-selected', edge || (b !== null && n > a && n < b)); e.tabIndex = n === cur ? 0 : -1;
        e.setAttribute('aria-label', text(n) + (n === a ? ' 来る日' : edge ? ' 帰る日' : past ? ' 過ぎた日' : full ? ' 満室' : stop ? ' 帰る日に選べます' : ' 1泊' + yen(price(n)) + '円'));
      });
      root.querySelectorAll('.wk:not(.days)').forEach((w) => {                    // 週ごとに、帯の左はしと右はしを決める
        const band = w.firstChild, cells = [...w.querySelectorAll('[role=gridcell]')];
        const i0 = cells.findIndex((x) => x.firstChild), days = cells.filter((x) => x.firstChild).map((x) => +x.firstChild.dataset.n);
        const n0 = days[0], n1 = days[days.length - 1], middle = (n) => i0 + n - n0 + .5;      // n0・n1 はこの週のはじめと終わりの日
        const hit = a !== null && end > a && a <= n1 && end >= n0;                           // この週に帯がかかる
        const l = a !== null && a >= n0 && a <= n1 ? middle(a) : i0;
        const r = !hit ? l - .02 : end > n1 ? i0 + days.length : middle(end);               // 帯が無い週は、うすい線も残さない
        band.style.setProperty('--a', l / 7 * 100 + '%'); band.style.setProperty('--b', r / 7 * 100 + '%');
        band.style.transitionDelay = hit && a < n0 ? Math.min(3, Math.ceil((n0 - a) / 7)) * 60 + 'ms' : '0ms';                         // 下の週は、少しおくれてのびる
      });
      const list = b !== null ? nights(a, b) : [], msg = $('.msg');
      $('.in').textContent = a !== null ? text(a) + ' 16時から' : ''; $('.out').textContent = b !== null ? text(b) + ' 11時まで' : '';
      $('.yen dt').textContent = b !== null ? list.length + '泊の合計（税込）' : '合計（税込）';
      $('.yen dd').textContent = b !== null ? yen(list.reduce((s, n) => s + price(n), 0)) + '円' : '';
      const from = was ?? (bad ? a : null);                                       // 「○日から○泊にする」のボタンで決まる、来る日
      $('.fix').hidden = from === null || b !== null; $('.go').hidden = !$('.fix').hidden; $('.clear').hidden = a === null || held;
      $('.go').disabled = b === null; $('.go').textContent = held ? 'おさえた日を放す' : 'この日をおさえる';
      if (from !== null) $('.fix').textContent = text(from).slice(0, -3) + 'から' + (limit(from) - from) + '泊にする';
      const say = bad ? bad
        : held === 2 ? 'おさえている間は、日を変えられません。先に「おさえた日を放す」を押してください。'
        : held ? '15分の間、この日をおさえました。次の画面で、泊まる人数を入れてください。'
        : b !== null ? '空いています。日を変える時は、新しい「来る日」を押してください。'
        : was !== null ? '満室の夜をまたぐので、' + text(a) + 'を新しい来る日にしました。次に、帰る日を押してください。'
        : a !== null ? '次に、帰る日を押してください。' + text(max) + 'の朝まで続けて泊まれます。'
        : 'はじめに、来る日を押してください。';
      $('.about').textContent = a !== null && b === null && max < END
        ? text(max) + 'の夜は満室です。その先の日を押すと、そこが新しい「来る日」になります。'
        : '日にちの下は、1泊の料金です。18,000円、金曜と土曜の夜は26,000円。';
      msg.classList.toggle('ng', !!bad);
      if (msg.textContent !== say) msg.textContent = say;                         // 同じ文は、くり返し読み上げさせない
    }
    function pick(n){
      if (n < TODAY) return; if (held){ held = 2; draw(); return see('.msg'); } bad = was = null; cur = n;
      const next = a !== null && b === null && n > a;                             // 来る日の次に、後ろの日を押した
      if (next && n <= limit()) b = n;
      else if (FULL.has(n)){
        bad = text(n) + 'の夜は満室です。' + (next ? '帰る日は、' + text(limit()) + 'までの中から選んでください。' : 'ほかの日を選んでください。');
        if (next) over = limit(); else if (b === null) a = over = null;
      } else { if (next) was = a; a = n; b = over = null; }                       // 満室の先の日は、新しい来る日にする
      draw(); if (b !== null) see('.go', 700); else see(was !== null ? '.fix' : '.msg');   // 次に押す物か、わけ
    }
    function seek(n){                                                             // その日が見えていなければ、月を送る
      const find = () => $('[data-n="' + n + '"]'), m = of(n).getUTCMonth() + 1;
      if (!find()?.offsetParent){ const d = m < month ? -1 : 1; month = m; build(d); } return find();
    }
    function focus(n){                                                            // 矢印キー
      n = Math.max(TODAY, Math.min(n, END - 1)); cur = n; const e = seek(n);
      if (a !== null && b === null) over = n; draw(); e.focus();
    }
    const grid = $('.months'), at = (e) => e.target.closest('[data-n]');
    grid.addEventListener('click', (e) => { const t = at(e); if (t) pick(+t.dataset.n); });
    grid.addEventListener('pointerover', (e) => { const t = at(e); if (t && a !== null && b === null && !bad && e.pointerType !== 'touch'){ over = +t.dataset.n; draw(); } });
    grid.addEventListener('keydown', (e) => {
      const t = at(e); if (!t) return; const n = +t.dataset.n, w = of(n).getUTCDay();
      const to = { ArrowLeft:n - 1, ArrowRight:n + 1, ArrowUp:n - 7, ArrowDown:n + 7, Home:n - w, End:n + 6 - w, PageUp:n - 28, PageDown:n + 28 }[e.key];
      if (to !== undefined){ e.preventDefault(); bad = null; focus(to); } else if (e.key === 'Escape' && a !== null && !held){ e.preventDefault(); a = b = over = bad = was = null; draw(); }
    });
    [['.prev', -1], ['.next', 1]].forEach(([q, d]) => $(q).addEventListener('click', () => {   // はしの月では、焦点を残したまま止まる
      if ($(q).getAttribute('aria-disabled') === 'true') return; bad = null; month += d; cur = Math.max(TODAY, day(2027, month, 1)); build(d);
    }));
    $('.fix').addEventListener('click', () => { a = cur = was ?? a; b = limit(); bad = was = null; seek(a); draw(); $('.go').focus({ preventScroll:true }); });
    $('.go').addEventListener('click', () => { held = held ? 0 : 1; draw(); see('.msg'); });
    $('.clear').addEventListener('click', () => { a = b = over = bad = was = null; draw(); $('[data-n="' + cur + '"]')?.focus({ preventScroll:true }); see('.months'); });
    build(); return () => clearTimeout(timer);
  },
  states:[
    { t:'はじめ', note:'来る日を押してください。矢印キーで日を、PageUp・PageDown で4週ずつ動けます。' },
    { t:'来る日だけ', note:'どこまで続けて泊まれるかを、先に知らせます。23日は満室でも、朝に帰る日としては選べます。', do:async (u) => { await u.wait(60); u.click('[data-n="20927"]'); } },
    { t:'帯がのびた', note:'22日を指している所。まだ決めていないので、右の「帰る日」は空いたままです。', do:async (u) => { await u.wait(60); u.click('[data-n="20927"]'); await u.wait(80); u.$('[data-n="20930"]').dispatchEvent(new PointerEvent('pointerover', { bubbles:true, pointerType:'mouse' })); } },
    { t:'決まった', note:'週をまたぐと、帯は下の週へ少しおくれて続きます。', do:async (u) => { await u.wait(60); u.click('[data-n="20918"]'); await u.wait(350); u.click('[data-n="20921"]'); } },
    { t:'満室をまたいだ', note:'27日を押しましたが、23日の夜が満室です。27日を新しい「来る日」にし、19日から泊まれる所まででよければ、下のボタン1回で決まります。', do:async (u) => { await u.wait(60); u.click('[data-n="20927"]'); await u.wait(350); u.click('[data-n="20935"]'); } },
    { t:'月をまたいだ', note:'5月1日は満室ですが、その朝に帰るので泊まれます。', do:async (u) => { await u.wait(60); u.click('[data-n="20934"]'); await u.wait(350); u.click('[data-n="20939"]'); } },
    { t:'日をおさえた', note:'おさえている間はカレンダーを変えられません。放すと、また選べます。', do:async (u) => { await u.wait(60); u.click('.next'); u.click('[data-n="20956"]'); await u.wait(350); u.click('[data-n="20959"]'); await u.wait(350); u.click('.go'); } },
  ],
  from:[['motion-design/type', '筆順どおりに歩くと、地図に「町」の字が残る', '進んだ所に線が残って、通った範囲がそのまま形になる']],
  recipe:[['帯がのびる', '1週につき200ミリ秒、下の週は60ミリ秒ずつおくれる'], ['帯の場所', '来る日のます目のまん中から、帰る日のまん中まで'], ['月の切りかえ', '220ミリ秒で、進む向きへ24px'], ['ます目', '高さ54px、日にち16px・金額12px'], ['色', '梅 #6d2150／帯 #efd9e6／文字 #2b1c26／線 #dccfd7']],
  reduce:'帯をのばさずにすぐ出し、月もすぐに入れかえます。',
  prompt:`一棟貸しの宿の予約に使う、泊まる日を選ぶカレンダーを、HTML・CSS・JavaScriptだけで作ってください。
【組み方】左に2か月分（せまい幅では1か月）、右に来る日・帰る日・泊数・合計。日にちの下に1泊の金額（18,000円、金・土の夜は26,000円）か「満室」を小さく書く。来る日は16時から、帰る日は11時まで。色は梅色（#6d2150）と、うすい帯（#efd9e6）。
【選び方】1回目で来る日、2回目で帰る日。来る日を押したら、指している日まで帯が0.2秒でのびて追いかける。帯は来る日のます目のまん中から、帰る日のまん中までにして、ぬった所を「泊まる夜」に合わせる。週をまたぐ時は、下の週を0.06秒おくらせる。
【決まり】満室の夜はまたげない。ただし、満室の日の朝に帰るのはよい。来る日を選んだら「4月23日（金）の朝まで続けて泊まれます」と先に知らせ、帯はそこで止める。その先の日を押したら、わけを書いて新しい来る日にし、「4月19日から4泊にする」のボタンも出す。過ぎた日は選べない。日をおさえた後に日を押したら、先に放すように書く。同じ所を0.4秒以内に続けて押した分は1回と数え、選んだ日が消えないようにする。
【使いやすさ】role="grid"と本物のbuttonを使い、矢印キー・Home・End・PageUp・PageDown・Escで動かせる。読み上げには日付・曜日・金額・満室を入れる。スマホでは、帯がのびた後で、次の文やボタンまで送る。
【動きを減らす設定】帯も月も、すぐに切りかえる。
【本番】満室の夜と金額はサーバーから受け取り、日をおさえる時にもう一度確かめる。`,
});

/* ---------- 8 数で見る実績（水道局） ---------- */
IT.stats = US.item({
  cls:'uu-stats', name:'数が数え上がって止まる実績の欄', en:'Animated statistics section', tags:['数字', '実績', '数え上げ'],
  desc:'市の水道局が、1年の仕事を数で知らせる欄です。数字が0から数え上がるのに合わせて、<b>右のます目に、下から水がたまります。</b>ます目1つが25mプール1杯。大きな数が、目で数えられる量になります。何の数か、いつの数か、何とくらべるかを、どの数にも付けました。',
  html:`
    <div class="box" style="--uu-stats-water:182400;--uu-stats-rate:964;--uu-stats-pipe:382">
      <div class="top"><h3>沢見市の水道</h3>
        <fieldset><legend class="say">いつの数を見るか</legend>
          <label><input type="radio" name="uu-stats-y" value="2024"><span>2024年度</span></label><label><input type="radio" name="uu-stats-y" value="2025" checked><span>2025年度</span></label><label><input type="radio" name="uu-stats-y" value="now"><span>今日</span></label>
        </fieldset></div>
      <div class="main">
        <div class="info"><p class="when" role="status"></p><button type="button" class="again" hidden>もう一度読む</button></div>
        <div class="one"><h4 class="name">1日に送った水</h4><p class="big"><b data-k="water"><span class="say">182,400</span></b><span>m³</span></p><p class="tell" data-t="water"></p></div>
        <div class="two"><h4>もれずに届いた水</h4><p class="mid"><b data-k="rate"><span class="say">96.4</span></b><span>%</span></p><i class="bar"></i><p class="tell" data-t="rate"></p></div>
        <div class="two"><h4>新しくした管</h4><p class="mid"><b data-k="pipe"><span class="say">38.2</span></b><span>km</span></p><i class="bar km"></i><p class="tell" data-t="pipe"></p></div>
      </div>
      <div class="pool" aria-hidden="true"><i></i><b></b></div>
    </div>`,
  css:`
    /* 数を CSS の変数として登録すると、transition で数え上げられる。rate と pipe は10倍した整数 */
    @property --uu-stats-water{ syntax:"<integer>"; inherits:true; initial-value:0; }
    @property --uu-stats-rate{ syntax:"<integer>"; inherits:true; initial-value:0; }
    @property --uu-stats-pipe{ syntax:"<integer>"; inherits:true; initial-value:0; }
    @counter-style uu-stats-3{ system:extends decimal; pad:3 "0"; }          /* けた区切りの後ろを、いつも3けたにする。水の数は6けたまで。こえる時は、単位を「万m³」にする */
    .uu-stats{
      --deep:#0a3450;        /* 地 */
      --water:#93d3f0;       /* たまった水と、棒 */
      --empty:#1b4d6e;       /* まだ空のます目 */
      --warn:#ffc978; --focus:#fff;
      --cell:20px;           /* ます目1つの大きさ。横20×縦19で、380杯（182,400m³）まで。こえる時は、1つを2杯分にする */
      --count:900ms;         /* 数え上げる時間 */
      color:#fff; background:var(--deep);
    }
    .uu-stats h3, .uu-stats h4, .uu-stats p, .uu-stats fieldset{ margin:0; padding:0; border:0; }
    .uu-stats [hidden]{ display:none !important; }
    .uu-stats .say{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .uu-stats .box{
      display:grid; grid-template:auto 1fr / minmax(0, 1fr) auto; gap:0 40px; padding-left:36px;
      transition:--uu-stats-water var(--count) var(--ease), --uu-stats-rate var(--count) var(--ease), --uu-stats-pipe var(--count) var(--ease);
      --ease:cubic-bezier(.2, .7, .2, 1);
    }
    .uu-stats .top{ grid-column:1 / 3; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0 24px; padding:16px 36px 16px 0; }
    .uu-stats h3{ font-size:20px; }
    .uu-stats fieldset{ display:flex; } .uu-stats label{ position:relative; cursor:pointer; }
    .uu-stats input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .uu-stats label span{ display:flex; align-items:center; height:44px; margin-left:24px; font-size:15px; border-bottom:3px solid transparent; }
    .uu-stats label:hover span{ border-color:var(--empty); }
    .uu-stats input:checked + span{ border-color:var(--water); font-weight:700; }
    .uu-stats input:focus-visible + span{ outline:3px solid var(--focus); outline-offset:2px; }
    .uu-stats .main{ display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:0 32px; align-content:end; padding-bottom:28px; }
    .uu-stats .info{ grid-column:1 / 3; display:flex; gap:8px 16px; align-items:center; min-height:48px; margin-bottom:12px; }
    .uu-stats .when{ flex:1; font-size:14px; line-height:1.65; word-break:auto-phrase; } .uu-stats .when.ng{ color:var(--warn); font-weight:700; }
    .uu-stats .again{
      min-height:44px; padding:0 16px; border:2px solid #fff; border-radius:4px; background:none; color:#fff; font-size:15px;
      font-weight:700; cursor:pointer;
    }
    .uu-stats .again:not([aria-disabled=true]):hover{ background:#fff; color:var(--deep); } .uu-stats .again[aria-disabled=true]{ opacity:.6; cursor:default; }
    .uu-stats h4{ font-size:16px; line-height:1.5; }
    .uu-stats .one{ grid-column:1 / 3; margin-bottom:24px; }
    /* 数字は、けたごとの幅がそろう書体の設定にする。数えている間も、横にゆれない */
    .uu-stats .big, .uu-stats .mid{
      display:flex; align-items:baseline; gap:8px; font-family:"Segoe UI", "Helvetica Neue", system-ui, sans-serif;
      font-variant-numeric:tabular-nums; white-space:nowrap;
    }
    .uu-stats [data-k]::before{   /* 読み上げには渡さない */
      content:counter(a) "." counter(b) / "";
      counter-reset:a round(down, var(--uu-stats-rate) / 10, 1) b mod(var(--uu-stats-rate), 10);
    }
    .uu-stats [data-k=pipe]::before{ counter-reset:a round(down, var(--uu-stats-pipe) / 10, 1) b mod(var(--uu-stats-pipe), 10); }
    .uu-stats [data-k=water]::before{
      content:counter(a) "," counter(b, uu-stats-3) / "";
      counter-reset:a round(down, var(--uu-stats-water) / 1000, 1) b mod(var(--uu-stats-water), 1000);
    }
    .uu-stats .big b{ font-size:112px; font-weight:300; line-height:1.1; letter-spacing:-.03em; } .uu-stats .big span{ font-size:28px; }
    .uu-stats .mid b{ font-size:44px; font-weight:300; line-height:1.3; } .uu-stats .mid span{ font-size:18px; }
    .uu-stats .tell{ font-size:14px; line-height:1.65; word-break:auto-phrase; text-wrap:pretty; color:#d5e8f3; } .uu-stats .tell i{ display:inline-block; font-style:normal; }
    .uu-stats .two .tell{ min-height:3.3em; }   /* 文が1行でも2行でも、欄の高さを変えない */
    .uu-stats .bar{
      display:block; height:6px; margin:4px 0 8px;
      background:linear-gradient(var(--water) 0 0) 0 / calc(var(--v) * 1%) 100% no-repeat var(--empty);
      --v:var(--uu-stats-rate) / 10;
    }
    .uu-stats .bar.km{ --v:var(--uu-stats-pipe) / 4; }
    .uu-stats .none b::before{ content:none; }
    .uu-stats .none b{ font-size:22px; font-weight:400; line-height:2.6; }
    .uu-stats .none span{ display:none; }
    .uu-stats .one, .uu-stats .two{ transition:opacity .2s; } .uu-stats .busy .one, .uu-stats .busy .two{ opacity:.45; }
    /* ます目は1枚の絵。水の入った絵を重ねて、見せる所だけを切りぬく */
    .uu-stats .pool{
      --n:min(380, round(var(--uu-stats-water) / 480, 1));       /* プール何杯分 */
      --full:round(down, var(--n) / 20, 1);                      /* いっぱいの段の数 */
      --x:calc(mod(var(--n), 20) * 5%);                          /* 途中の段の、右はし */
      --y:calc((19 - var(--full)) / 19 * 100%); --up:calc((18 - var(--full)) / 19 * 100%);
      position:relative; align-self:end; width:calc(var(--cell) * 20); height:calc(var(--row) * 19); background:var(--grid), var(--empty);
      --row:var(--cell); --gap:round(var(--cell) * .15, 1px); --line:var(--deep) var(--gap), transparent 0;
      /* 横10×縦5ごとに、太いすき間と白い線。1かたまりが50杯 */
      --thick:var(--deep) calc(var(--gap) - 1px), #fff 0 calc(var(--gap) + 1px), var(--deep) 0 calc(var(--gap) * 2), transparent 0;
      --grid:linear-gradient(var(--line)) 0 0 / 100% var(--row), linear-gradient(90deg, var(--line)) 0 0 / var(--cell) 100%,
        linear-gradient(var(--thick)) 0 calc(var(--row) * 4) / 100% calc(var(--row) * 5), linear-gradient(90deg, var(--thick)) calc(var(--cell) * 10) 0 / var(--cell) 100% no-repeat;
    }
    .uu-stats .pool i{
      position:absolute; inset:0; background:var(--grid), var(--water);
      clip-path:polygon(0 100%, 0 calc(var(--up) + 1px), var(--x) calc(var(--up) + 1px), var(--x) calc(var(--y) + 1px), 100% calc(var(--y) + 1px), 100% 100%);
    }
    .uu-stats .pool b{
      position:absolute; left:var(--gap); top:calc(max(0, 18 - var(--full)) * var(--row) + var(--gap)); width:calc(var(--cell) - var(--gap));
      height:calc(var(--row) - var(--gap)); background:#fff; opacity:0;
    }
    .uu-stats .busy .pool b{ opacity:1; animation:uu-stats-walk 1.2s steps(19) infinite; }
    @keyframes uu-stats-walk{ to{ transform:translateX(calc(var(--cell) * 19)); } }
    @container (max-width:900px){
      .uu-stats .pool{ --cell:15px; }
      .uu-stats .box{ gap:0 28px; padding-left:28px; }
      .uu-stats .big b{ font-size:88px; }
    }
    @container (max-width:700px){
      .uu-stats .box{ grid-template:none / repeat(2, minmax(0, 1fr)); gap:0 20px; padding:0 16px 24px; } .uu-stats .pool{ grid-column:1 / 3; }
      .uu-stats .main{ display:contents; } .uu-stats .two{ order:1; padding-top:20px; }        /* ます目を、大きな数のすぐ下へ */
      .uu-stats .top{ padding:12px 0 8px; } .uu-stats h3{ font-size:18px; }
      .uu-stats label:first-of-type span{ margin-left:0; } .uu-stats .when{ min-height:3.3em; }
      .uu-stats .info{ position:relative; margin-bottom:20px; } .uu-stats .again{ position:absolute; z-index:1; right:0; top:100%; }   /* 「もう一度読む」は、見出しの右の空きに出す。下の物を動かさない */
      .uu-stats .big b{ font-size:min(76px, 22cqw); }
      .uu-stats .big span{ font-size:20px; }
      .uu-stats .mid b{ font-size:36px; }
      .uu-stats .none b{ font-size:18px; line-height:2.6; }
      .uu-stats .pool{ --cell:calc((100cqw - 32px) / 20); --row:round(var(--cell) * .7, 1px); }   /* 低くして、年度のボタンから水の底までを1つの画面に入れる */
    }
    @media (prefers-reduced-motion:reduce){ .uu-stats .box{ transition:none !important; } .uu-stats .busy .pool b{ animation:none !important; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), box = $('.box');
    // 本番では、ここをサーバーから受け取る
    const GOAL = 40, DATA = {
      2024:{ water:177600, rate:95.8, pipe:34.6, when:'2024年4月から2025年3月まで。水の量は、1日の平均です。', low:'0.3' },
      2025:{ water:182400, rate:96.4, pipe:38.2, when:'2025年4月から2026年3月まで。水の量は、1日の平均です。', low:'0.6' },
      now:{ water:96960, rate:null, pipe:27.5, when:'2027年1月20日（水）14時までの数です。管は、この年度の初めから数えています。' },
    };
    let year = '2025', timer = 0, tries = 0;
    const count = (d) => {                                           // 今出ている数から新しい数まで、CSS が数える
      for (const k of ['water', 'rate', 'pipe']) box.style.setProperty('--uu-stats-' + k, k === 'water' ? d[k] : Math.round(d[k] * 10));
    };

    function write(){                                                 // 説明の文と、読み上げに渡す終わりの数
      const d = DATA[year], none = d.rate === null, k = $('.when');
      k.textContent = d.when; k.classList.remove('ng'); box.classList.remove('busy');
      if ($('.again').matches(':focus')) $('input:checked').focus({ preventScroll:true }); $('.again').hidden = true;   // 消すボタンに焦点があれば、選んだ年度へ移す
      $('.name').textContent = year === 'now' ? '今日送った水' : '1日に送った水';
      $('[data-t="water"]').innerHTML = '25mプール <b>' + d.water / 480 + '杯分</b>。ます目1つが1杯、白い線で分けた1かたまりが50杯<i>（いちばん上は40杯）</i>です。';
      $('[data-t="rate"]').innerHTML = none ? '1年分がそろう、<i>2027年6月</i>に出します。' : 'もれた水は' + (100 - d.rate).toFixed(1) + '%。前の年度より' + d.low + 'ポイント減。';
      $('[data-t="pipe"]').innerHTML = '目標の' + GOAL + 'kmまで、<i>あと' + (GOAL - d.pipe).toFixed(1) + 'km。</i>';
      root.querySelectorAll('[data-k]').forEach((b) => {
        const v = d[b.dataset.k]; b.parentElement.classList.toggle('none', v === null);
        b.innerHTML = v === null ? 'まだ出ていません' : '<span class="say">' + v.toLocaleString('ja-JP') + '</span>';
      });
    }
    function load(){                                                  // 今日の数だけは、その場で読みに行く
      box.classList.add('busy'); $('.again').setAttribute('aria-disabled', 'true'); $('.when').classList.remove('ng'); $('.when').textContent = '今日の数を読んでいます。';
      timer = setTimeout(() => {
        if (tries++) { year = 'now'; write(); count(DATA.now); return; }      // 見本では、1回目だけ失敗させている
        box.classList.remove('busy'); $('.when').classList.add('ng'); $('.again').hidden = false; $('.again').removeAttribute('aria-disabled');
        $('.when').textContent = '今日の数を読めません。通信を確かめてください。下は' + year + '年度の数です。';
      }, 1200);
    }
    root.querySelectorAll('input').forEach((r) => r.addEventListener('change', () => {
      clearTimeout(timer); if (r.value === 'now'){ if (year === 'now') year = '2025'; return load(); }
      year = r.value; write(); count(DATA[year]);
    }));
    $('.again').addEventListener('click', () => { if (!box.classList.contains('busy')) load(); });   // 読んでいる間のボタンは、消さずに止めておく
    write(); box.style.transition = 'none'; count({ water:0, rate:0, pipe:0 }); box.offsetWidth; box.style.transition = '';   // JavaScript が動かない時は、本当の数が出たままになる
    new IntersectionObserver((e, io) => { if (e.some((x) => x.isIntersecting)){ io.disconnect(); count(DATA[year]); } }, { threshold:.3 }).observe($('.big'));   // 見える所に来たら、1回だけ数える
  },
  states:[
    { t:'数え終わった', do:async (u) => { await u.wait(1100); }, note:'見える所に来た時に1回だけ数えます。戻って来ても、数え直しません。' },
    { t:'数えている途中', note:'0.18秒の所。数字とます目と棒が、同じ割合で進みます。', do:async (u) => { for (let i = 0; i < 40; i++){ const c = u.$('.box').getAnimations(); if (c.length){ c.forEach((a) => { a.pause(); a.currentTime = 180; }); break; } await u.wait(25); } } },
    { t:'前の年度', note:'0には戻さず、今の数から減らします。ます目が10減るのが見えます。', do:async (u) => { await u.wait(60); u.click('[value="2024"]'); await u.wait(1100); } },
    { t:'読んでいる途中', note:'前の数をうすく残し、白います目を水面の上で歩かせます。', do:async (u) => { await u.wait(1000); u.click('[value="now"]'); hold(); } },
    { t:'読めない', note:'今日の数が読めない時は、どの年度の数が残っているかを書きます。', do:async (u) => { await u.wait(60); u.click('[value="now"]'); await u.wait(1300); } },
    { t:'まだ出ていない数がある', note:'0%とは書かず、いつ出るかを書きます。', do:async (u) => { await u.wait(60); u.click('[value="now"]'); await u.wait(1300); u.click('.again'); await u.wait(2400); } },
  ],
  from:[['motion-design/data', '灯台を何色にぬる？　票の紙が積もって、灯台になる', '1つずつ下から積もらせて、数を目で見える量にする']],
  recipe:[['数え上げ', '900ミリ秒、cubic-bezier(.2, .7, .2, 1)。見える所に来たら1回だけ'], ['ます目', '横20×縦19。1つがプール1杯（480m³）、横10×縦5の1かたまりが50杯'], ['読む間', '1.2秒で水面の上を1回歩く'], ['字の大きさ', '主役112px（スマホ約70px）・わき44px・説明14px'], ['色', '紺 #0a3450／水 #93d3f0／空のます目 #1b4d6e／知らせ #ffc978']],
  reduce:'数え上げず、数え終わった数とます目を、はじめから出します。',
  prompt:`市の水道局のサイトに、実績を数で見せる欄を、HTML・CSS・JavaScriptだけで作ってください。
【組み方】地は紺（#0a3450）。左に、1日に送った水「182,400m³」を112pxの細い数字で大きく。下に「もれずに届いた水 96.4%」「新しくした管 38.2km」を、短い棒グラフ付きで並べる。右には、横20×縦19のます目。1つが25mプール1杯で、下から水色（#93d3f0）でうまる。50杯ごとに白い線で分け、380杯をこえる数の時は、1つを2杯分にして、そう書く。
【動き】見える所に来たら1回だけ、0から0.9秒で数え上げる。はじめは速く、終わりはゆっくり。数字・ます目・棒は同じ割合で進める。年度を変えた時は、0に戻さず今の数から動かす。数は@propertyで整数の変数にして、CSSのtransitionで動かす。数字はtabular-numsで、横にゆれないようにする。
【文】どの数にも、何の数か、いつの数か、何とくらべるか（プール何杯分、前の年度との差、目標まであとどれだけ）を書く。
【状態】読んでいる間は前の数をうすく残す。読めない時は、理由と「もう一度読む」を出し、残っている数がいつの物かを書く。知らせが出ても、下の物は動かさない。読み直す間、ボタンは消さずに止める。まだ無い数は0にせず、いつ出るかを書く。
【使いやすさ】HTMLには、はじめから本当の数を書いておく。読み上げには、数えている途中の数を渡さず、終わりの数だけを渡す。スマホではます目を低くして、大きな数のすぐ下に置く。
【動きを減らす設定】数え上げず、終わりの数とます目をすぐに出す。`,
});

/* ---------- 9 行き止まりの案内（映画館） ---------- */
IT.dead = US.item({
  cls:'uu-dead', name:'行き止まりの画面を、次の行き先に変える案内', en:'Error, success and maintenance pages', tags:['404', '申し込み完了', '工事中'],
  desc:'席が30の小さな映画館のサイトです。「ページが無い」「予約ができた」「工事中」は、どれもその先が無くなりやすい画面です。<b>スクリーンに今の様子を大きく写し、客席の30のいすを、画面ごとに役に立つ図へ変えました。</b>だれもいない客席、席を選ぶ図、自分の席の場所、工事の残り時間です。画面が変わる時は赤い幕が閉じ、開いた時には次の言葉が写っています。',
  html:`
    <div class="box" data-now="lost">
      <div class="bar"><b>みどり座</b><p>スクリーン1つ、いす30</p></div>
      <div class="front">
        <div class="screen">
          <h3 data-s="lost" tabindex="-1">このページは、<br>上映を終えました</h3>
          <h3 data-s="film" tabindex="-1" hidden></h3><p data-s="film" class="when" hidden></p>
          <h3 data-s="done" tabindex="-1" hidden>席を、<br>取りました</h3>
          <h3 data-s="work" tabindex="-1" hidden>席を変える画面を、<br>直しています</h3>
        </div>
        <div class="curtain" aria-hidden="true"><i></i><i></i></div>
      </div>
      <div class="floor">
        <div class="hall"><div class="seats" role="group" aria-label="席。Aがいちばん前"></div>
          <p data-s="lost">白いいすが、1人残ったあなたです。</p>
          <p data-s="film" hidden>白が選んだ席、線だけの席は取れません。</p>
          <p data-s="done" hidden>白いいすが、あなたの席です。</p>
          <p data-s="work" hidden>白はすんだ分です。赤いいすは1つが4分で、<span>あと20こ、</span><span>1時間20分です。</span></p></div>
        <div class="next" data-s="lost"><p>アドレスが変わったか、作品の上映が終わっています。題名で探すと、次の上映日が分かります。</p>
          <form class="find" role="search" novalidate><label for="uu-dead-q">作品の題名</label><input id="uu-dead-q" type="search" autocomplete="off"><button>探す</button></form>
          <p class="hit" role="status"></p><ul class="list"></ul></div>
        <div class="next" data-s="film" hidden><p>図の席を、4つまで選べます。<span>1席1,500円です。</span></p>
          <p class="pay" role="status"></p><p class="err" role="alert"></p>
          <div class="acts"><button type="button" class="buy">この席を予約する</button><button type="button" class="line" data-go="lost">ほかの作品を見る</button></div></div>
        <div class="next" data-s="done" hidden><dl><div><dt>作品</dt><dd>灯台守の休日</dd></div><div><dt>日時</dt><dd>1月23日（土） 14:10から</dd></div><div><dt>席</dt><dd>C3・C4</dd></div><div><dt>代金</dt><dd>3,000円</dd></div><div><dt>予約番号</dt><dd class="code">MD 4082 17</dd></div></dl>
          <p>入口でこの番号を見せて、代金を払ってください。</p>
          <div class="acts"><button type="button" class="copy">番号をコピー</button><button type="button" class="line" data-go="work">席を変える</button><button type="button" class="line" data-go="lost">ほかの作品を見る</button></div><p class="say" role="status"></p></div>
        <div class="next" data-s="work" hidden><p>1月20日（水）の15:00に終わる予定です。取った席は、そのまま残っています。急ぐ時は、窓口でも変えられます。</p>
          <form class="mail" novalidate><label for="uu-dead-m">終わったら知らせるメール</label><input id="uu-dead-m" type="email" autocomplete="email" placeholder="name@example.com" aria-describedby="uu-dead-e"><button>知らせてもらう</button><p class="err" id="uu-dead-e" role="alert"></p><p class="sent" role="status"></p></form>
          <div class="acts"><button type="button" class="line" data-go="done">予約の内容へ戻る</button></div></div>
      </div>
    </div>`,
  css:`
    .uu-dead{
      --red:#b80f2a;         /* 幕と、いす */
      --fold:#8f0a1f;        /* 幕のひだと、いすの座る所 */
      --ink:#1d1113;         /* 客席の暗さと、スクリーンの字 */
      --focus:#fff;
      --rest:.085;           /* 開いた幕を、はしに寄せておく幅 */
      --w:52px; --h:42px;    /* いす1つの場所 */
      color:#fff; background:var(--ink);
    }
    .uu-dead h3, .uu-dead p, .uu-dead ul, .uu-dead dl, .uu-dead dd{ margin:0; padding:0; }
    .uu-dead [hidden]{ display:none !important; }
    .uu-dead :focus-visible{ outline:3px solid var(--focus); outline-offset:3px; }
    /* 上のかざり布。下のはしを、丸いひだにする */
    .uu-dead .bar{ position:relative; z-index:1; display:flex; justify-content:space-between; align-items:center; gap:16px; height:44px; padding:0 36px; background:var(--red); font-size:14px; }
    .uu-dead .bar b{ font-size:18px; }
    .uu-dead .bar::after{
      content:""; position:absolute; left:0; right:0; top:100%; height:14px;
      background:radial-gradient(ellipse 50% 100% at 50% 0, var(--red) 82%, var(--fold) 84% 98%, transparent 100%) 0 0 / calc(100% / 18) 100%;
    }
    /* スクリーンと幕。幕は、はしで細くちぢめておき、まん中まで広げて閉じる */
    .uu-dead .front{ position:relative; padding:24px 4.6cqw 0; }
    .uu-dead .screen{ display:grid; align-content:center; min-height:188px; box-sizing:border-box; padding:12px 28px; background:#fff; color:var(--ink); }
    .uu-dead h3{ font-size:min(68px, 9cqw); font-weight:800; line-height:1.2; letter-spacing:-.02em; word-break:auto-phrase; --focus:transparent; }   /* 題は読み上げのために焦点を受けるだけなので、枠は出さない */
    .uu-dead .when{ margin-top:8px; font-size:17px; font-weight:700; }
    .uu-dead .curtain i{
      position:absolute; top:0; bottom:0; left:0; width:50.2%; transform-origin:0 0; transform:scaleX(var(--rest));
      background:repeating-linear-gradient(90deg, var(--red) 0 24px, #a50d25 24px 36px, var(--fold) 36px 52px);
    }
    .uu-dead .curtain i + i{ left:auto; right:0; transform-origin:100% 0; }
    /* 客席。左右の列は、スクリーンの方へ少し曲げて置く */
    .uu-dead .floor{ display:grid; grid-template-columns:auto minmax(0, 1fr); gap:0 48px; min-height:312px; box-sizing:border-box; padding:32px 36px 16px; font-size:15px; line-height:1.75; }
    .uu-dead .floor p{ word-break:auto-phrase; text-wrap:pretty; } .uu-dead .floor p span{ display:inline-block; } .uu-dead .hall p{ contain:inline-size; margin-top:8px; font-size:14px; }   /* 文の長さで、図の列を広げない */
    .uu-dead .seats{ display:grid; grid-template-columns:repeat(3, var(--w)) 20px repeat(3, var(--w)); }
    .uu-dead .seats label{ position:relative; height:var(--h); cursor:pointer; }
    .uu-dead .seats label:nth-child(6n+4){ grid-column:5; }
    .uu-dead .seats label:is(:nth-child(6n+1), :nth-child(6n)){ top:-12px; }
    .uu-dead .seats label:is(:nth-child(6n+2), :nth-child(6n+5)){ top:-4px; }
    .uu-dead .seats input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:inherit; }
    .uu-dead .seats span{
      display:grid; place-items:center; height:calc(var(--h) - 6px); margin:0 3px; box-sizing:border-box; border-radius:12px 12px 3px 3px;
      background:var(--red); border-bottom:9px solid var(--fold); font-size:13px;
    }
    .uu-dead .seats label:hover span{ box-shadow:0 0 0 2px #fff; }
    .uu-dead .seats :checked + span{ background:#fff; border-color:#d9cfd0; color:var(--ink); font-weight:700; }
    .uu-dead .seats input:disabled + span{ background:none; border:2px solid var(--fold) !important; color:#b39a9e; box-shadow:none; cursor:default; }
    .uu-dead .seats :focus-visible + span{ outline:3px solid var(--focus); outline-offset:2px; }
    .uu-dead [data-now=lost] .seats span, .uu-dead [data-now=work] .seats span{ color:transparent; }   /* 選ばない画面では、席の名前を出さない */
    /* 次の行き先 */
    .uu-dead button, .uu-dead form input{ box-sizing:border-box; min-height:48px; border:2px solid #fff; border-radius:0; background:#fff; color:var(--ink); font-size:16px; }
    .uu-dead button{ padding:0 18px; font-size:15px; font-weight:700; cursor:pointer; }
    .uu-dead .line{ background:none; color:#fff; }
    .uu-dead button:hover{ border-color:var(--red); background:var(--red); color:#fff; }
    .uu-dead form{ display:grid; grid-template-columns:minmax(0, 1fr) auto; margin-top:8px; }
    .uu-dead form label, .uu-dead form p{ grid-column:1 / 3; font-size:14px; }
    .uu-dead form input{ width:100%; padding:0 12px; }
    .uu-dead form button{ border-color:var(--red); background:var(--red); color:#fff; } .uu-dead form button:hover{ border-color:var(--fold); background:var(--fold); }
    .uu-dead form input[aria-invalid=true]{ outline:3px solid #ffb3a7; outline-offset:-3px; }
    .uu-dead .err{ min-height:26px; overflow-wrap:anywhere; color:#ffb3a7; font-weight:700; }
    .uu-dead .sent:not(:empty){ padding:8px 12px; background:#fff; color:var(--ink); font-weight:700; overflow-wrap:anywhere; }   /* うまくいった知らせは、まちがいの赤い字と分け、白い札にする */
    .uu-dead .sent:not(:empty)::before{ content:""; display:inline-block; width:7px; height:13px; margin:0 12px 0 4px; border:solid; border-width:0 3px 3px 0; transform:rotate(45deg); }
    .uu-dead .hit:not(:empty){ margin-top:8px; overflow-wrap:anywhere; }
    .uu-dead .list{ margin-top:12px; list-style:none; }
    .uu-dead .list button{
      display:grid; grid-template-columns:minmax(0, 1fr) auto auto; align-items:center; gap:0 16px; width:100%; min-height:44px; padding:0;
      border:0; border-top:1px solid #6b5559; background:none; color:#fff; line-height:1.5; text-align:left;
    }
    .uu-dead .list button b{ font-size:16px; font-weight:700; } .uu-dead .list button span{ font-size:14px; font-weight:400; }
    .uu-dead .list button em{ font-style:normal; text-decoration:underline; text-underline-offset:4px; }
    .uu-dead .list button:hover{ background:var(--red); box-shadow:-8px 0 0 var(--red), 8px 0 0 var(--red); }
    .uu-dead .pay{ margin-top:8px; font-size:20px; font-weight:700; } .uu-dead .acts{ display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
    .uu-dead dl div{ display:flex; align-items:baseline; gap:16px; } .uu-dead dt{ width:64px; font-size:14px; } .uu-dead dd{ font-weight:700; }
    .uu-dead .code{ font-size:24px; line-height:1.4; font-variant-numeric:tabular-nums; }
    .uu-dead .say{ min-height:26px; } .uu-dead :is(.screen, .hall, .say, .sent, .mail, .err){ scroll-margin:16px; }
    @container (max-width:820px){
      .uu-dead .floor{ gap:0 28px; padding:32px 24px 20px; } .uu-dead .seats{ --w:46px; grid-template-columns:repeat(3, var(--w)) 12px repeat(3, var(--w)); }
      .uu-dead .list button{ grid-template-columns:minmax(0, 1fr) auto; min-height:56px; } .uu-dead .list button span{ grid-row:2; } .uu-dead .list button em{ grid-area:1 / 2 / 3 / 3; }
    }
    @container (max-width:640px){                 /* 客席を上、行き先を下に。席を選ぶ時だけ、いすを指で押せる大きさにする */
      .uu-dead .bar{ padding:0 16px; font-size:13px; } .uu-dead .bar::after{ background-size:calc(100% / 8) 100%; }
      .uu-dead .screen{ min-height:112px; padding:12px 16px; } .uu-dead .when{ font-size:14px; }
      .uu-dead .floor{ display:block; padding:28px 16px 24px; }
      .uu-dead .seats{ --w:30px; --h:22px; justify-content:center; } .uu-dead .seats span{ border-radius:7px 7px 2px 2px; border-bottom-width:5px; font-size:0; }
      .uu-dead [data-now=film] .seats{ --w:44px; --h:44px; grid-template-columns:repeat(6, var(--w)); margin:0 -10px; } .uu-dead [data-now=film] .seats label{ grid-column:auto; }
      .uu-dead [data-now=film] .seats span{ border-radius:12px 12px 3px 3px; border-bottom-width:9px; font-size:13px; }
      .uu-dead .hall{ margin-bottom:20px; } .uu-dead .hall p{ text-align:center; }
      .uu-dead .acts button{ flex:1 1 auto; }
      .uu-dead .mail{ grid-template-columns:1fr; gap:8px; } .uu-dead .mail > *{ grid-column:auto; }
    }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)], still = matchMedia('(prefers-reduced-motion:reduce)');
    // 本番では、上映と、もう取られた席をサーバーから受け取る
    const PRICE = 1500, FILM = [
      { name:'灯台守の休日', when:'1月23日（土） 14:10', read:'とうだいもりのきゅうじつ', taken:'B3 B4 C1 D2 D5 E6' },
      { name:'三丁目の指揮者', when:'1月24日（日） 10:30', read:'さんちょうめのしきしゃ', taken:'C2 C3 D3 D4' },
      { name:'つららが落ちるまで', when:'1月29日（金） 18:45', read:'つららがおちるまで', taken:'A6 B2 C4 C5 D4 D5 E1 E2' },
      { name:'父の自転車、母の地図', when:'2月6日（土） 13:00', read:'ちちのじてんしゃははのちず', taken:'D6' },
    ];
    let film = FILM[0], mine = ['C3', 'C4'], busy = false, code = 17;
    $('.seats').innerHTML = [...'ABCDE'].map((r) => [1, 2, 3, 4, 5, 6].map((n) =>
      '<label><input type="checkbox" value="' + r + n + '"><span>' + r + n + '</span></label>').join('')).join('');
    const seats = $$('.seats input'), rest = getComputedStyle($('.curtain i')).transform, err = (s) => { $('.err').textContent = s; };

    function draw(id){                                    // 画面の言葉を替え、30のいすの意味も替える
      $('.box').dataset.now = id; $$('[data-s]').forEach((e) => { e.hidden = e.dataset.s !== id; });
      $('.seats').inert = id !== 'film'; seats.forEach((e, i) => {
        e.disabled = (id === 'film' || id === 'done' && !mine.includes(e.value)) && film.taken.includes(e.value);
        e.checked = id === 'lost' ? e.value === 'D4' : id === 'done' ? mine.includes(e.value) : id === 'work' && i < 10;   // 工事は120分。いす1つが4分で、40分すんだ
      });
      if (id === 'film') pay();
    }
    // 画面の外にある時だけ、見える所まで送る。高さが変わった直後は、ブラウザが場所を直すので、その次に送る
    const see = (q) => requestAnimationFrame(() => setTimeout(() => $(q).scrollIntoView({ block:'nearest', behavior:still.matches ? 'auto' : 'smooth' })));
    const stop = async (e, y) => { const now = e.getBoundingClientRect().top; if (now !== y){ await new Promise((ok) => setTimeout(ok, 100)); await stop(e, now); } };
    // スクリーンが見える所まで送り、止まったら、幕を閉じる、かくれている間に中身を替える、幕を開く
    async function go(id){
      busy = true; see('.screen'); await stop($('.screen'));
      const swap = () => { draw(id); $('h3:not([hidden])').focus({ preventScroll:true }); };   // 読み上げは、新しい題から始める
      if (still.matches){ swap(); return setTimeout(() => { busy = false; }, 400); }
      const move = (to, duration, easing) => Promise.all($$('.curtain i').map((e) => {
        const from = getComputedStyle(e).transform; e.getAnimations().forEach((a) => a.cancel());
        return e.animate([{ transform:from }, { transform:to }], { duration, easing, fill:'forwards' }).finished;
      }));
      await move('none', 260, 'cubic-bezier(.5, 0, .9, .6)'); swap();
      await move(rest, 340, 'cubic-bezier(.2, .7, .3, 1)'); busy = false;
    }
    // 入れかわる間は、押しても受けない。予約した席が後から変わったり、替わったばかりのボタンを押したりさせないため
    let last = { timeStamp:-1e9 };                       // その間に押した分。続けて同じ所を押した分（前から0.4秒まで）も受けない
    ['mousedown', 'click'].forEach((t) => root.addEventListener(t, (e) => {
      if (busy || e.detail && e.timeStamp - last.timeStamp < 400 && Math.hypot(e.clientX - last.clientX, e.clientY - last.clientY) < 12){ e.preventDefault(); e.stopPropagation(); last = e; }
    }, true));
    $$('[data-go]').forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));

    // 探す。漢字でも、ひらがなでも、カタカナでも見つかる
    const plain = (s) => s.normalize('NFKC').replace(/[\s、]/g, '').replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
    function find(word){
      const w = plain(word), hit = FILM.filter((f) => plain(f.name).includes(w) || f.read.includes(w));
      $('.hit').textContent = !w ? '' : hit.length ? hit.length + '作品あります。' : '「' + word.trim() + '」に合う作品は、2月までの上映にありません。短い言葉にするか、下から選んでください。';
      $('.list').replaceChildren(...(hit.length ? hit : FILM).slice(0, 3).map((f) => {
        const li = document.createElement('li'); li.innerHTML = '<button type="button"><b>' + f.name + '</b><span>' + f.when + '</span><em>席を選ぶ</em></button>';
        li.firstChild.addEventListener('click', () => { film = f; $('h3[data-s=film]').textContent = f.name; $('.when').textContent = f.when + 'から'; go('film'); });
        return li;
      }));
    }
    $('.find').addEventListener('submit', (e) => {
      e.preventDefault(); const q = $('#uu-dead-q'); find(q.value);
      if (!plain(q.value)){ $('.hit').textContent = '作品の題名を入れてください。1文字でも探せます。'; q.focus({ preventScroll:true }); }
    });
    $('#uu-dead-q').addEventListener('input', (e) => { if (!e.target.value) find(''); });

    // 席を選ぶ。予約は、ボタンを押すまで決まらない
    const yen = () => (mine.length * PRICE).toLocaleString('ja-JP') + '円';
    function pay(){ mine = seats.filter((e) => e.checked).map((e) => e.value); $('.pay').textContent = mine.length ? mine.join('・') + '　' + yen() : 'まだ選んでいません'; err(''); }
    $('.seats').addEventListener('change', (e) => { pay(); if (mine.length > 4){ e.target.checked = false; pay(); err('1回に選べるのは、4席までです。'); see('.err'); } });
    $('.buy').addEventListener('click', () => {
      if (!mine.length){ err('図から、席を1つ以上選んでください。'); seats.find((e) => !e.disabled).focus({ preventScroll:true }); return see('.hall'); }
      [film.name, film.when + 'から', mine.join('・'), yen(), 'MD 4082 ' + code++].forEach((s, i) => { $$('dd')[i].textContent = s; });
      film.taken += ' ' + mine.join(' '); $('.say').textContent = ''; go('done');            // 自分の席も、もう一度は取れない
    });
    $('.copy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('.code').textContent); $('.say').textContent = '予約番号をコピーしました。'; }
      catch { $('.say').textContent = 'コピーできませんでした。番号を長押しして選んでください。'; }
      see('.say');
    });
    $('.mail').addEventListener('submit', (e) => {
      e.preventDefault(); const f = $('.mail input'), v = f.value = f.value.normalize('NFKC').trim();   // 全角の英数字や＠は、半角に直す
      const bad = !v ? 'メールアドレスを入れてください。' : !/^[^@\s]+@[^@\s.]+(\.[^@\s.]+)+$/.test(v) ? 'name@example.com のように、@の後ろまで入れてください。' : '';
      told(bad, bad ? '' : '登録しました。15:00に終わったら、' + v + 'へ1回だけ送ります。'); if (bad) f.focus({ preventScroll:true }); see(bad ? '.mail' : '.sent');
    });
    function told(bad, good){ $('.mail input').setAttribute('aria-invalid', !!bad); $('#uu-dead-e').hidden = !!good; $('#uu-dead-e').textContent = bad; $('.sent').textContent = good; }
    $('.mail input').addEventListener('input', () => told('', ''));                         // 直しはじめたら、前の知らせは消す
    find(''); draw('lost');
  },
  states:[
    { t:'ページが無い', note:'「404」とは書かず、何が起きたかと、近い上映を出します。暗い客席に残った白いいすが、あなたです。' },
    { t:'探しても無い', note:'0件の時も、行き先は消しません。', do:async (u) => { await u.wait(60); await u.type('.find input', '月の缶詰'); u.click('.find button'); } },
    { t:'幕が閉じる途中', note:'0.2秒の所。閉じきった時に、裏で言葉といすを替えます。', do:async (u) => { await u.wait(60); u.click('.list button'); for (let i = 0; i < 80; i++){ const c = u.root.getAnimations({ subtree:true }); if (c.length){ c.forEach((a) => { a.pause(); a.currentTime = 200; }); break; } await u.wait(10); } } },
    { t:'席を選ぶ', note:'作品を押しても、すぐに予約はしません。席と代金を見てから、「この席を予約する」で決まります。', do:async (u) => { await u.wait(60); u.click('.list button'); await u.wait(1200); u.click('[value=C3]'); u.click('[value=C4]'); } },
    { t:'予約ができた', note:'終わりの画面にも、番号・払う所・次にできる事を書きます。同じ図で、自分の席の場所も分かります。見本では、「席を変える」を押すと、いつも工事中の画面が出ます。', do:async (u) => { await u.wait(60); u.click('.list button'); await u.wait(1200); u.click('[value=C3]'); u.click('[value=C4]'); u.click('.buy'); await u.wait(1000); } },
    { t:'工事中', note:'いつ終わるかと、取った席がどうなるかを先に書きます。いすの白が、すんだ時間です。見本なので、「席を変える」からいつもここへ来ます。', do:async (u) => { await u.wait(60); u.click('[data-go=work]'); await u.wait(1000); } },
    { t:'メールのまちがい', note:'何が足りないかを、書き方の例と一緒に出します。', do:async (u) => { await u.wait(60); u.click('[data-go=work]'); await u.wait(1000); await u.type('.mail input', 'aoki@'); u.click('.mail button'); } },
  ],
  from:[['motion-design/hero', '劇場の幕：題字がひだに畳まれ、灯りの下に空いた椅子が残る', '場面の変わり目を幕でかくし、残ったいすに意味を持たせる']],
  recipe:[['幕が閉じる', '260ミリ秒、cubic-bezier(.5, 0, .9, .6)。はしで幅8.5%にちぢめた幕を、まん中まで広げる'], ['幕が開く', '340ミリ秒、cubic-bezier(.2, .7, .3, 1)'], ['題の大きさ', '68px・太さ800（せまい画面は幅の9%）'], ['いす', '横6×縦5。空きは赤、自分は白、取られた席は線だけ。工事中は1つが4分'], ['色', '赤 #b80f2a／ひだ #8f0a1f／黒 #1d1113／白']],
  reduce:'幕を使わず、画面をすぐに入れかえます。',
  prompt:`席が30の小さな映画館のサイトに、「ページが無い」「席を選ぶ」「予約ができた」「工事中」の4つの画面を、HTML・CSS・JavaScriptだけで作ってください。
【組み方】4つとも同じ形。地は黒（#1d1113）。上に白いスクリーン、両はしに赤い幕（#b80f2a）。スクリーンに、今の様子を68pxの太い字で写す。下の左に赤いいすを横6×縦5、右に次の行き先。
【いすの使い方】画面ごとに意味を変える。ページが無い時は1つだけ白（残ったあなた）、席を選ぶ時は座席の図、予約の後は自分の席、工事中は1つ4分の残り時間。色の意味を、いつも下に書く。
【流れ】ページが無い時は、作品を探す欄と近い上映を3つ。0件でも上映中の作品を出し、ひらがなでも探せる。作品を押したら席を選ぶ画面へ進み、席と代金を見せる。「この席を予約する」を押すまで、予約は決めない。予約の後は、番号のコピーと「席を変える」。
【工事中】終わる時刻、取った席は残っている事、知らせるメールの欄。登録できたら、まちがいの赤い字と分けて、白い札で知らせる（role="status"）。
【動き】スクリーンまで送ってから、赤い幕が左右から0.26秒で閉じ、かくれている間に中身を替え、0.34秒で開く。動いている間と、その続きの押しは受けない。
【使いやすさ】替わったら新しい題へ焦点を移す。席は本物のチェックボックス。まちがいはrole="alert"で読み上げる。
【動きを減らす設定】幕を使わず、すぐに替える。
【本番】画面ごとに別のページにし、ページが無い時は404、工事中は503を返す。空いた席は、予約の時にサーバーでも確かめる。`,
});

/* ---------- 10 記録（Cookie）の同意の帯（園芸用品の通販） ---------- */
IT.consent = US.item({
  cls:'uu-consent', name:'Cookie の記録を取ってよいか聞く帯', en:'Cookie consent bar', tags:['Cookie', '同意', '設定を変える'],
  desc:'種と苗の通販サイトです。帯は画面の下から出て、ページにかぶさらず、ページの方が縮んで場所をゆずります。「必要な分だけ」と「3つとも許す」は<b>同じ大きさ・同じ色</b>にして、断る方を小さくしていません。くわしく見たい人にだけ、折った紙を開くように帯が広がり、答えると1行にたたまれて、いつでも変えられます。',
  html:`
    <div class="box">
      <div class="page" tabindex="0" role="region" aria-label="ページの中身">
        <div class="shop"><b>土曜の畑</b><p>かご　2点　3,160円</p></div>
        <h3>春の苗と種、届く時期</h3>
        <div class="months" aria-hidden="true"><span>1月</span><span>2月</span><span>3月</span><span>4月</span><span>5月</span><span>6月</span></div>
        <ul>
          <li><p><b>種いも 1kg</b>680円</p><i style="--a:4;--b:6">2月中旬から<span>3月末</span></i></li>
          <li><p><b>ブルーベリーの苗木</b>2,480円</p><i style="--a:3;--b:6">2月初めから<span>3月末</span></i></li>
          <li><p><b>ねぎの苗 50本</b>1,180円</p><i style="--a:6;--b:9">3月中旬から<span>5月中旬</span></i></li>
          <li><p><b>ミニトマトの苗 3本</b>990円</p><i style="--a:8;--b:10">4月中旬から<span>5月末</span></i></li>
          <li><p><b>さつまいもの苗 10本</b>1,350円</p><i style="--a:9;--b:11">5月初めから<span>6月中旬</span></i></li>
          <li><p><b>バジルの種</b>260円</p><i style="--a:1;--b:12">1月から6月まで、いつでも</i></li>
        </ul>
      </div>
      <section class="ask" aria-label="記録の設定"><div class="in">
        <div class="q"><h4>買い物のほかに、使い方の記録も取ってよいですか</h4><p>かごの中身を覚える記録は、買い物に要るので使います。ほかの2つは、断っても同じように買えます。</p></div>
        <div class="pick" hidden>
          <div><b>買い物</b><p>かごの中身とログイン。30日で消えます。</p><span class="lock">いつも使います</span></div>
          <label><b>使い方の集計</b><p>読まれたページを数えます。名前とは結びつけません。1年で消えます。</p><span class="sw"><input type="checkbox" role="switch" value="使い方の集計"><em></em></span></label>
          <label><b>おすすめ</b><p>見た種や道具から、次の品を選びます。90日で消えます。</p><span class="sw"><input type="checkbox" role="switch" value="おすすめ"><em></em></span></label>
        </div>
        <p class="err" role="alert"></p>
        <div class="acts"><button type="button" class="min">必要な分だけ</button><button type="button" class="max">3つとも許す</button><button type="button" class="more">1つずつ選ぶ</button></div>
        <div class="acts last" hidden><button type="button" class="save">この内容で保存</button><button type="button" class="back">保存せず閉じる</button></div>
        <div class="row" hidden><p role="status"></p><button type="button" class="edit">変える</button></div>
      </div></section>
    </div>`,
  css:`
    .uu-consent{
      --green:#1c4429;       /* 帯 */
      --bar:#a9c94f;         /* 届く時期の棒と、入れたスイッチ */
      --ink:#16281b; --line:#cfd9c8; --focus:#0b63d6;
      --open:320ms;          /* 帯が広がる時間。たたむ時は 240ms */
      color:var(--ink); background:#fff;
    }
    .uu-consent h3, .uu-consent h4, .uu-consent p, .uu-consent ul{ margin:0; padding:0; }
    .uu-consent [hidden]{ display:none !important; }
    .uu-consent :focus-visible{ outline:3px solid var(--focus); outline-offset:2px; } .uu-consent .ask{ --focus:#fff; }
    /* 上がページ、下が帯。帯が高くなった分だけ、ページが縮む。自分のサイトでは height を 100dvh にする */
    .uu-consent .box{ display:grid; grid-template-rows:minmax(0, 1fr) auto; height:540px; overflow:hidden; }
    .uu-consent .page{ overflow:auto; padding:20px 36px 28px; } .uu-consent .page:focus-visible{ outline-offset:-3px; }
    .uu-consent .shop{ display:flex; justify-content:space-between; font-size:14px; } .uu-consent .shop b{ font-size:16px; }
    .uu-consent h3{ margin:24px 0 16px; font-size:32px; line-height:1.4; }
    .uu-consent .months{ display:grid; grid-template-columns:repeat(6, 1fr); margin-left:260px; font-size:13px; }
    .uu-consent .page ul{ list-style:none; border-top:1px solid var(--ink); }
    .uu-consent li{ display:grid; grid-template-columns:260px 1fr; align-items:center; border-bottom:1px solid var(--line); font-size:14px; }
    .uu-consent li p{ line-height:1.5; font-variant-numeric:tabular-nums; } .uu-consent li b{ display:block; font-size:15px; }
    /* 棒は、半月を1つと数える。--a は始まる半月、--b は終わる半月（1月の前半が1、6月の後半が12） */
    .uu-consent li i{
      margin:7px 0 7px calc((var(--a) - 1) / 12 * 100%); width:calc((var(--b) - var(--a) + 1) / 12 * 100%); box-sizing:border-box;
      padding:0 12px; background:var(--bar); font-style:normal; font-size:13px; line-height:40px; white-space:nowrap;
    }
    .uu-consent .ask{ position:relative; }
    /* border-image で帯の下を同じ緑でうめておく。たたむ時に、すき間が見えない */
    .uu-consent .in{
      padding:22px 36px; background:var(--green); border-image:linear-gradient(var(--green) 0 0) fill 0 / 0 / 0 0 500px;
      color:#fff; box-sizing:border-box; max-height:456px; overflow:auto;
    }
    .uu-consent .q{ display:grid; grid-template-columns:5fr 6fr; gap:4px 32px; }
    .uu-consent h4{ max-width:15em; font-size:20px; line-height:1.55; word-break:auto-phrase; }
    .uu-consent .ask p{ font-size:14px; line-height:1.75; word-break:auto-phrase; text-wrap:pretty; }
    .uu-consent .acts{ display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px; margin-top:16px; }
    .uu-consent .ask button{
      min-height:48px; padding:0 20px; border:2px solid #fff; border-radius:4px; background:#fff; color:var(--green);
      font-size:15px; font-weight:700; cursor:pointer;
    }
    .uu-consent .ask button:not([aria-disabled=true]):hover{ background:var(--bar); border-color:var(--bar); color:var(--ink); }
    .uu-consent .ask :is(.more, .back, .edit){ background:none; color:#fff; }
    .uu-consent .ask button[aria-disabled=true]{ opacity:.6; cursor:default; }
    .uu-consent .pick{ display:grid; grid-template-columns:repeat(3, 1fr); gap:0 24px; margin-top:16px; }
    .uu-consent .pick > *{ display:grid; grid-template-rows:auto 1fr auto; gap:4px; padding-top:12px; border-top:1px solid #7f9a86; }
    .uu-consent .pick label{ cursor:pointer; }
    .uu-consent .pick b{ font-size:16px; }
    .uu-consent .sw, .uu-consent .lock{ display:flex; align-items:center; gap:12px; min-height:44px; font-size:14px; }
    .uu-consent .sw input{
      appearance:none; position:relative; flex:none; width:52px; height:30px; margin:0; border:2px solid #fff; border-radius:15px;
      background:none; cursor:pointer;
    }
    .uu-consent .sw input::before{
      content:""; position:absolute; left:4px; top:4px; width:18px; height:18px; border-radius:50%; background:#fff;
      transition:transform .16s;
    }
    .uu-consent .sw input:checked{ background:var(--bar); border-color:var(--bar); }
    .uu-consent .sw input:checked::before{ background:var(--green); transform:translateX(22px); }
    .uu-consent .sw input:disabled{ opacity:.6; cursor:default; } .uu-consent .sw em{ font-style:normal; } .uu-consent .sw em::before{ content:"使わない"; } .uu-consent .sw input:checked + em::before{ content:"使う"; }
    .uu-consent .err:not(:empty){ margin-top:12px; padding:8px 12px; background:#fff; color:#a3200f; font-weight:700; word-break:auto-phrase; text-wrap:pretty; }
    .uu-consent .row{ display:flex; align-items:center; justify-content:space-between; gap:16px; margin:-14px 0; }
    .uu-consent .ask .edit{ min-height:44px; }
    @container (max-width:820px){                 /* 品名の列をつめて、棒の中の文が入る幅を残す */
      .uu-consent .page{ padding:20px 24px 28px; } .uu-consent .months{ margin-left:160px; }
      .uu-consent li{ grid-template-columns:160px 1fr; } .uu-consent li i{ padding:0 6px; }
    }
    @container (max-width:700px){
      .uu-consent .box{ height:680px; }
      .uu-consent .page{ padding:16px 16px 24px; }
      .uu-consent h3{ margin:16px 0 12px; font-size:24px; }
      .uu-consent .months{ margin-left:0; }
      .uu-consent li{ grid-template-columns:1fr; padding-top:8px; }
      .uu-consent li p{ display:flex; justify-content:space-between; align-items:baseline; }
      .uu-consent li i{ margin-top:4px; padding:4px 0 4px 4px; line-height:18px; font-size:12px; white-space:normal; word-break:auto-phrase; }
      .uu-consent .in{ max-height:616px; padding:16px; }
      .uu-consent .q{ grid-template-columns:1fr; }
      .uu-consent h4{ max-width:none; font-size:18px; }
      .uu-consent .acts{ grid-template-columns:1fr 1fr; gap:8px; margin-top:12px; }
      .uu-consent .acts .more{ grid-column:1 / 3; }
      .uu-consent .ask button{ padding:0 4px; } .uu-consent .pick:not([hidden]){ margin-top:4px; } .uu-consent .q.short p{ display:none; }   /* 選ぶ間は、説明をしまって帯を低くする */
      .uu-consent .pick{ grid-template-columns:1fr; margin-top:12px; }
      .uu-consent .pick > *{ grid-template:auto auto / 1fr auto; gap:0 12px; padding:8px 0; align-items:center; }
      .uu-consent .pick p{ grid-column:1; }
      .uu-consent .sw, .uu-consent .lock{
        grid-area:1 / 2 / 3 / 3; flex-direction:column; justify-content:center; gap:2px; font-size:12px; width:72px;
        text-align:center;
      }
      .uu-consent .row{ margin:-8px 0; } .uu-consent .ask .edit{ padding:0 20px; white-space:nowrap; }
    }
    @container (max-width:310px){                 /* 字は「から」の後で折る。棒より少し長い字は、右へ10pxまではみ出させる */
      .uu-consent li span{ display:block; }
      .uu-consent li:not(:last-child) i{ width:calc((var(--b) - var(--a) + 1) / 12 * 100% + 10px); padding-left:2px; background:linear-gradient(var(--bar) 0 0) 0 0 / calc(100% - 10px) 100% no-repeat; }
    }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), page = $('.page'), ask = $('.ask'), inn = $('.in'), send = $('.save');
    const boxes = [...root.querySelectorAll('.sw input')], still = matchMedia('(prefers-reduced-motion:reduce)');
    // 本番では、この2つを localStorage か Cookie の読み書きに替える。次に来た時は前の答えを読み戻し、聞かずに1行の帯だけを出す
    const read = () => null, keep = (list) => {};                        // 例：read は JSON.parse(localStorage.getItem('ask'))、keep は localStorage.setItem('ask', JSON.stringify(list))
    let saved = read(), busy = 0, tries = 0;                             // saved … 答えた内容。null の間は、買い物の記録だけで動かす
    // 同じ所を続けて押した分（前から0.4秒まで）は、受けない。答えた直後に、同じ場所の「変える」を押させないため
    let tap = { timeStamp:-1e9 };
    const once = (e) => {
      const near = e.detail ? Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) < 12 : e.isTrusted && !tap.detail;   // detail が 0 はキーボード。押した場所が無いので、間にほかのキーを押したかで見分ける
      const soon = (near || e.target === tap.target) && e.timeStamp - tap.timeStamp < 400; if (soon){ e.preventDefault(); e.stopPropagation(); }
      if (e.type === 'click' && (soon || e.target.closest('button'))) tap = e;
    };
    ['mousedown', 'click'].forEach((t) => root.addEventListener(t, once, true));
    root.addEventListener('keydown', (e) => {                     // Tab などで動いた後は、すぐでも別の押し。Enter の押しっぱなしは、1回と数える
      if (e.key !== 'Enter' && e.key !== ' ') tap = { timeStamp:-1e9 }; else if (e.key === 'Enter' && e.repeat) e.preventDefault();
    }, true);

    const see = (block = 'nearest') => ask.scrollIntoView({ block, behavior:still.matches ? 'auto' : 'smooth' });   // 広がった帯が画面からはみ出す時だけ、全部が見える所まで送る
    // 高さが変わる時の動き。先に新しい高さにしてから、差の分だけずらした所から戻す
    function change(fn){
      const y = new DOMMatrix(getComputedStyle(inn).transform).m42, h = ask.offsetHeight; fn(); const from = y + ask.offsetHeight - h;
      [inn, page].forEach((e) => e.getAnimations().forEach((a) => a.cancel())); if (still.matches || !from) return;
      const o = { duration:from > 0 ? 320 : 240, easing:'cubic-bezier(.2, .7, .2, 1)' };
      inn.animate([{ transform:'translateY(' + from + 'px)' }, { transform:'none' }], o);
      if (from > 0) page.animate([{ marginBottom:-from + 'px' }, { marginBottom:-from + 'px' }], o);   // 帯が上がりきるまで、ページは縮めない
    }
    function show(mode){                                                 // ask 聞く／pick 1つずつ選ぶ／done 答えた後の1行
      $('.q').hidden = mode === 'done'; $('.q').classList.toggle('short', mode === 'pick'); $('.acts').hidden = mode !== 'ask';
      $('.pick').hidden = $('.last').hidden = mode !== 'pick'; $('.row').hidden = mode !== 'done';
      $('.err').textContent = ''; send.textContent = 'この内容で保存'; inn.scrollTop = 0; boxes.forEach((b) => { b.checked = !!saved && saved.includes(b.value); });
      if (saved) $('.row p').textContent = '取っている記録：' + ['買い物', ...saved].join('・');
    }
    function lock(on){                                                   // 保存している間は、ボタンもスイッチも止める
      boxes.forEach((b) => { b.disabled = on; }); root.querySelectorAll('.last button').forEach((b) => b.setAttribute('aria-disabled', on));
    }
    function save(list, slow){
      if (busy) return; const end = () => { saved = list; keep(list); change(() => show('done')); $('.edit').focus({ preventScroll:true }); const r = ask.getBoundingClientRect(); if (r.top < 120 || r.bottom > innerHeight) see('center'); };      // 低い画面で、縮んだ帯がサイトの上の帯の裏に入った時は、まん中へ
      if (!slow) return end();
      $('.err').textContent = ''; send.textContent = '保存しています'; lock(true);
      busy = setTimeout(() => {
        busy = 0; lock(false);
        if (tries++) return end();                                       // 見本では、1回目だけ失敗させている
        change(() => {
          send.textContent = 'もう一度保存';
          $('.err').textContent = '選んだ内容を保存できませんでした。通信を確かめて、もう一度保存してください。今は、' + ['買い物', ...(saved || [])].join('・') + 'の記録だけを使っています。';
        });
        inn.scrollTop = inn.scrollHeight; see(ask.getBoundingClientRect().bottom > innerHeight ? 'end' : 'nearest');   // せまい画面でも、知らせとボタンが見える所まで送る
      }, 1000);
    }
    boxes.forEach((b) => b.addEventListener('change', () => {            // 選び直したら、前の「保存できない」の文は消す
      if ($('.err').textContent) change(() => { $('.err').textContent = ''; send.textContent = 'この内容で保存'; });
    }));
    function pick(){ change(() => show('pick')); boxes[0].focus({ preventScroll:true }); see(); }
    function close(){                                                    // 保存せずに閉じる。スイッチは、前に答えた形へ戻す
      if (busy) return; change(() => show(saved ? 'done' : 'ask')); $(saved ? '.edit' : '.more').focus({ preventScroll:true });
    }
    $('.min').addEventListener('click', () => save([])); $('.max').addEventListener('click', () => save(boxes.map((b) => b.value)));
    send.addEventListener('click', () => save(boxes.filter((b) => b.checked).map((b) => b.value), true));
    $('.more').addEventListener('click', pick); $('.edit').addEventListener('click', pick); $('.back').addEventListener('click', close);
    // Esc は、余白を押して、焦点が外がわの箱や body へ移った後も受ける
    const esc = (e) => { if (e.key === 'Escape' && !$('.pick').hidden && (root.contains(e.target) || e.target.contains(root))){ e.preventDefault(); close(); } };
    document.addEventListener('keydown', esc);
    ask.hidden = true; const h = () => change(() => { ask.hidden = false; show(saved ? 'done' : 'ask'); }); if (still.matches) h(); else setTimeout(h, 300);   // ページが見えてから、下から出す
    return () => document.removeEventListener('keydown', esc);
  },
  states:[
    { t:'聞いている', do:async (u) => { await u.wait(700); }, note:'断るボタンを先に、同じ大きさで置きます。答えるまでは、買い物の記録だけを使います。' },
    { t:'広がる途中', do:async (u) => { await u.wait(700); u.click('.more'); u.root.getAnimations({ subtree:true }).forEach((a) => { a.pause(); a.currentTime = 70; }); }, note:'0.07秒の所。帯が上がりきるまで、ページの文は動きません。' },
    { t:'1つずつ選ぶ', do:async (u) => { await u.wait(700); u.click('.more'); await u.wait(400); u.click('[value="使い方の集計"]'); }, note:'はじめは全部「使わない」です。何に使い、いつ消えるかを、それぞれに書きます。' },
    { t:'保存できない', do:async (u) => { await u.wait(700); u.click('.more'); await u.wait(400); u.click('[value="使い方の集計"]'); u.click('.save'); await u.wait(1500); }, note:'選んだ内容は残し、今どうなっているかも書きます。' },
    { t:'答えた後', do:async (u) => { await u.wait(700); u.click('.min'); await u.wait(400); }, note:'帯は1行にたたまれます。何を選んだかが見え、「変える」でいつでも戻れます。' },
    { t:'後から変える', do:async (u) => { await u.wait(700); u.click('.max'); await u.wait(400); u.click('.edit'); await u.wait(400); }, note:'前の答えが入った形で開きます。変えない時は「保存せず閉じる」か Esc キーで、元の1行へ戻ります。' },
  ],
  from:[['motion-design/layout', 'たたんだ新聞を開くたび、3秒・30秒・3分の紙面になる', 'はじめは短く見せ、くわしく知りたい人にだけ広げる']],
  recipe:[['帯が広がる', '320ミリ秒、cubic-bezier(.2, .7, .2, 1)'], ['帯がたたまれる', '240ミリ秒、同じ曲線'], ['出てくる時', 'ページが見えてから300ミリ秒後'], ['ボタン', '断る・許すとも、高さ48px・同じ幅・白'], ['色', '緑 #1c4429／黄緑 #a9c94f／文字 #16281b／白']],
  reduce:'帯をすべらせず、その場で出し、高さもすぐに変えます。',
  prompt:`種と苗の通販サイトに、Cookie の記録を取ってよいか聞く帯を、HTML・CSS・JavaScriptだけで作ってください。
【組み方】画面の下に濃い緑（#1c4429）の帯。左に「買い物のほかに、使い方の記録も取ってよいですか」、右に短い説明。その下に「必要な分だけ」「3つとも許す」を同じ大きさ・同じ色で並べ、断る方を先に置く。線だけのボタン「1つずつ選ぶ」も置く。
【場所】帯はページにかぶせず、帯の高さの分だけページを縮める。
【動き】ページが出て0.3秒後に、下から0.32秒で上がる。「1つずつ選ぶ」で帯が上へ広がり（全部が見える所まで送る）、買い物・使い方の集計・おすすめの3つが出る。それぞれに、何に使うかと、いつ消えるかを書く。はじめは、買い物のほかは「使わない」。
【答えた後】帯を1行にたたみ、「取っている記録：買い物」と「変える」のボタンを残す。変える時は前の答えを入れて開き、「保存せず閉じる」とEscキーでも戻れる。
【状態】保存している間は、ボタンもスイッチも止める。続けて押した分は1回と数える。保存できない時は、選んだ内容を残し、理由と、今はどの記録だけを使っているかを書く。
【使いやすさ】帯が出ても焦点は動かさない。スイッチはrole="switch"で、「使う・使わない」の文字も出す。
【動きを減らす設定】すべらせずに、すぐ出す。
【本番】答えるまで、買い物のほかの記録を始めない。答えはlocalStorageかCookieに保存し、次に来た時は読み戻して、聞かずに1行の帯だけを出す。帯はbodyの最後に置き、position:stickyで画面の下にとめる。`,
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
VD.annotate(TABS, { [IT.login.name]:{ checked:CK, source:[['OWASP：Authentication Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html']] }, [IT.dead.name]:{ checked:CK, source:[['MDN：404 Not Found', 'https://developer.mozilla.org/ja/docs/Web/HTTP/Reference/Status/404'], ['MDN：503 Service Unavailable', 'https://developer.mozilla.org/ja/docs/Web/HTTP/Reference/Status/503']] } });
})();
