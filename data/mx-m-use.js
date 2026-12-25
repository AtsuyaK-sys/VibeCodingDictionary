/* 機械の動き表現集 — 実務のUI
   かみ合う・刻む・ためて放す・鍵がかかる、という機械の性格を、どの仕事の画面にもある部品へ移した見本。
   型の使い方は data/mx-use-core.js の先頭。 */
(function(){
const IT = {}, CK = '2026年12月25日';

IT.hold = US.item({
  cls:'um-hold', name:'長押しで消すボタン', en:'Hold to delete', tags:['ボタン', '確認', '取り消し'],
  desc:'請求書の下書きを消す場面です。<b>押し続けると、赤い二重線がその行を左から引いていき、1.2秒で右はしまで届くと消えます。</b>帳簿の訂正と同じ消し方なので、どの行が消えるのかが、押している間に見えます。途中で離すと線は戻り、何も起きません。消した行は8秒その場に残り、残りの秒を見ながら、1件ずつ元に戻せます。',
  html:`
    <div class="box">
      <div class="top"><h3>請求書の下書き</h3><p class="cnt"></p></div>
      <div class="hd" aria-hidden="true"><span>宛先</span><span>内容</span><span>金額</span></div>
      <ul class="list" data-keep="8"></ul>
      <div class="empty" hidden><p>下書きはありません</p><button type="button" class="copy">先月の3件を写して始める</button></div>
      <div class="total"><b>合計</b><span class="yen"></span></div>
      <div class="end"><p class="say" role="status"></p><label class="alt"><input type="checkbox">長押しをせず、1回押すだけで消す</label></div>
    </div>`,
  css:`
    .um-hold{
      --cancel:#c4161c;    /* 二重線と、消すボタン */
      --rule:#8fb6c7;      /* 帳簿の罫線 */
      --ink:#16262e; --sub:#4a616c; --base:#d5e6ee; --focus:#0a5fd0;
      --hold:1200ms;       /* 押し続ける長さ。0.8〜1.5秒の間で */
      --back:220ms;        /* 離した時に、線が戻る長さ */
      color:var(--ink); background:var(--base);
    }
    .um-hold button{ font:inherit; color:inherit; } .um-hold p{ margin:0; }
    /* とじ穴のある、請求書の控え */
    .um-hold .box{ max-width:920px; margin:0 auto; padding:20px 28px 12px 64px; background:radial-gradient(circle at 28px 34%, var(--base) 9px, transparent 10px), radial-gradient(circle at 28px 66%, var(--base) 9px, transparent 10px), #fff; }
    .um-hold .top{ display:flex; align-items:baseline; justify-content:space-between; gap:16px; padding-bottom:10px; } .um-hold h3{ margin:0; font-size:22px; font-weight:700; line-height:1.5; }
    .um-hold .list{ list-style:none; margin:0; padding:0; }
    .um-hold :is(.hd, .total, li){ display:grid; grid-template-columns:minmax(0, 1.1fr) minmax(0, 1fr) max(155px, var(--d, 7) * 18px) 148px; gap:0 20px; align-items:center; border-bottom:1px solid var(--rule); }
    .um-hold .hd{ border-top:2px solid var(--ink); font-size:14px; line-height:32px; color:var(--sub); } .um-hold li{ min-height:60px; }
    .um-hold li > *{ grid-row:1; } .um-hold li b{ grid-column:1; } .um-hold .what{ grid-column:2; font-size:15px; } .um-hold li :is(b, .what){ overflow-wrap:anywhere; } .um-hold li .yen{ grid-column:3; } .um-hold li button{ grid-column:4; }
    /* 金額は、1けたずつの枠に入れる。枠の数（--d）は、いちばん長い金額に合わせる。3けたごとの線だけ太い */
    .um-hold .yen{ align-self:stretch; display:grid; grid-template-columns:repeat(var(--d, 7), minmax(0, 1fr)); border-left:2px solid var(--rule); font-size:19px; font-variant-numeric:tabular-nums; }
    .um-hold .yen i{ display:grid; place-items:center; border-right:1px solid var(--rule); font-style:normal; } .um-hold .yen i:nth-last-child(3n + 4){ border-right-width:2px; }
    .um-hold .total{ min-height:52px; border-bottom:2px solid var(--ink); } .um-hold .total .yen{ grid-column:3; font-weight:700; }
    /* 二重線。押している間は1.2秒で右へ、離すと0.22秒で戻る */
    .um-hold .line{ z-index:1; grid-column:1 / 4; height:8px; margin:0 -8px; border:solid var(--cancel); border-width:2px 0; transform:scaleX(0); transform-origin:left; transition:transform var(--back) cubic-bezier(.2, .7, .3, 1); pointer-events:none; }
    .um-hold .on .line{ transform:none; transition:transform var(--hold) linear; }
    .um-hold .gone .line{ transform:none; } .um-hold .gone{ background:#eef4f7; color:var(--sub); } .um-hold .shut{ min-height:0; overflow:hidden; }
    .um-hold li button, .um-hold .copy{ min-height:44px; padding:0 8px; border:2px solid var(--cancel); border-radius:4px; background:#fff; color:var(--cancel); font-size:15px; font-weight:700; cursor:pointer; }
    .um-hold .del{ touch-action:none; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; } .um-hold .del:hover{ background:#fdeeee; }
    .um-hold .on .del{ background:var(--cancel); color:#fff; }
    .um-hold li .back, .um-hold .copy{ border-color:var(--ink); color:var(--ink); } .um-hold .back{ line-height:1.2; } .um-hold .back span, .um-hold .back small{ display:inline-block; margin:0 3px; font-variant-numeric:tabular-nums; } .um-hold .back small{ font-size:13px; font-weight:400; } .um-hold :is(.back, .copy):hover{ background:var(--base); }
    .um-hold .empty{ display:grid; justify-items:center; align-content:center; gap:12px; min-height:180px; border-bottom:1px solid var(--rule); } .um-hold .copy{ padding:0 20px; }
    .um-hold .end{ display:flex; align-items:center; justify-content:space-between; gap:4px 24px; min-height:64px; font-size:15px; } .um-hold .say{ flex:1; line-height:1.6; word-break:auto-phrase; }
    .um-hold .alt{ display:flex; align-items:center; gap:8px; min-height:44px; font-size:14px; cursor:pointer; } .um-hold .alt input{ flex:none; width:20px; height:20px; margin:0; accent-color:var(--ink); }
    .um-hold li:focus{ outline:none; } .um-hold :is(button, input, li):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .um-hold .sr{ position:absolute; width:1px; height:1px; white-space:nowrap; overflow:hidden; clip-path:inset(50%); } .um-hold [hidden]{ display:none; }
    @container (max-width:760px){ .um-hold .box{ padding-left:28px; background:#fff; } .um-hold .end{ flex-direction:column; align-items:stretch; } .um-hold .say{ min-height:56px; padding-top:8px; } }
    @container (max-width:640px){
      .um-hold .box{ padding:14px 16px 8px; } .um-hold :is(.hd, .total, li){ grid-template-columns:minmax(0, 1fr) max(128px, var(--d, 7) * 13px); gap:0 8px; } .um-hold .hd :nth-child(2){ display:none; }
      .um-hold li{ grid-template-rows:minmax(40px, auto) minmax(52px, auto); } .um-hold .yen{ font-size:16px; } .um-hold li .yen, .um-hold .total .yen{ grid-column:2; } .um-hold .line{ grid-column:1 / 3; }
      .um-hold .what{ grid-area:2 / 1; font-size:14px; line-height:1.4; } .um-hold li button{ grid-area:2 / 2; }
    }
    @media (prefers-reduced-motion:reduce){ .um-hold .line, .um-hold .on .line{ transition-timing-function:steps(4, end); } }      /* なめらかに引かず、4段で進みだけ伝える */`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), list = $('.list'), once = $('.alt input'), say = $('.say'), calm = matchMedia('(prefers-reduced-motion:reduce)'), timers = new Set();
    let keys = false; root.addEventListener('keydown', () => { keys = true; }, true); root.addEventListener('pointerdown', () => { keys = false; }, true);      // いま、キーで動かしているか
    const see = (e) => e.scrollIntoView({ block:'nearest' });      // 画面の外にある時だけ、見える所まで送る
    // 宛先・内容・金額。本番では、サーバーから受け取る
    const DRAFTS = [['小森製作所', '部品の加工 4件', 184800], ['みなと図書館', '什器の修理', 52300], ['喫茶ひなた', '看板の塗りかえ', 96000]];
    // 金額を1けたずつ、d 個の枠に入れる。読み上げには、ふつうの書き方で渡す
    const cells = (n, d = 7) => '<span class="sr">' + n.toLocaleString('ja-JP') + '円</span>' + ('¥' + n).padStart(d).split('').map((c) => '<i aria-hidden="true">' + c + '</i>').join('');
    const label = (b) => { b.textContent = once.checked ? '消す' : '長押しで消す'; b.setAttribute('aria-label', b.dataset.name + 'の下書きを' + b.textContent); };

    function add([name, what, price], late = 0){
      const li = document.createElement('li'); let timer = 0, from = performance.now() + late; li.tabIndex = -1;      // 焦点を置いておける行。「消す」に置くと、続けて押した Enter で消える
      li.innerHTML = '<b></b><span class="what"></span><span class="yen">' + cells(price) + '</span><i class="line"></i><button type="button" class="del"></button><button type="button" class="back"><span>元に戻す</span><small></small></button>';
      const [del, back] = li.querySelectorAll('button'), line = li.querySelector('.line');
      li.dataset.yen = price; li.children[0].textContent = name; li.children[1].textContent = what; back.remove(); back.setAttribute('aria-label', name + 'の下書きを元に戻す'); del.dataset.name = name; label(del); list.append(li);

      // ボタンが入れ替わってから0.4秒は受けない（続けて押している間は、のびる）。ダブルクリックの2打目が、同じ場所に出た次のボタンを押さないように
      const renew = () => { from = performance.now() + 400; }, early = () => { const no = performance.now() < from; if (no && from < Infinity) renew(); return no; };
      const start = () => { if (once.checked) return; li.classList.add('on'); del.textContent = '離すとやめる'; };
      const stop = () => { if (!li.classList.contains('on')) return; li.classList.remove('on'); label(del); say.textContent = name + 'は消していません。消す時は、線が右はしに届くまで押し続けてください'; see(say); };
      line.addEventListener('transitionend', () => { if (li.classList.contains('on')) cancel(); });          // 右はしまで届いた時だけ消す
      del.addEventListener('pointerdown', (e) => { if (e.button === 0) start(); });
      ['pointerup', 'pointerleave', 'pointercancel', 'blur', 'keyup'].forEach((n) => del.addEventListener(n, stop));
      del.addEventListener('keydown', (e) => { if (e.key === 'Escape') return stop(); if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (e.repeat) return; if (!once.checked) start(); else if (!early()) cancel(); });
      del.addEventListener('click', () => { if (once.checked && !early()) cancel(); });
      del.addEventListener('contextmenu', (e) => e.preventDefault());                                       // スマホの長押しメニューを出さない

      // 線を引いた行は、8秒だけその場に残す。キーで「元に戻す」を選んでいる間は、数えるのを止める
      function cancel(){
        li.classList.remove('on'); li.classList.add('gone'); del.replaceWith(back); renew(); back.focus({ preventScroll:true }); total();
        const n = list.querySelectorAll('.gone').length; say.textContent = (n > 1 ? n + '件を消しました。1件ずつ、' : name + 'の下書きを消しました。') + list.dataset.keep + '秒のあいだは元に戻せます';
        if (!calm.matches) li.animate({ transform:['none', 'translateY(4px)', 'none'] }, { duration:180, easing:'ease-out' });      // 届いた手ごたえ
        let rest = list.dataset.keep * 1000, last = performance.now(); const show = () => { const t = 'あと' + Math.ceil(rest / 1000) + '秒', s = back.lastChild; if (s.textContent !== t) s.textContent = t; }; show();
        timer = setInterval(() => { const at = performance.now(); if (!(keys && back === document.activeElement)) rest -= at - last; last = at; if (rest > 0) return show(); clearInterval(timer); shut(); }, 100); timers.add(timer);
      }
      back.addEventListener('keydown', (e) => { if (e.repeat) e.preventDefault(); });                       // 長押しのキーが、そのまま「元に戻す」を押さないように
      back.addEventListener('click', () => {
        if (early()) return; clearInterval(timer); li.classList.remove('gone'); back.replaceWith(del); renew(); label(del); total(); say.textContent = name + 'の下書きを元に戻しました'; li.focus({ preventScroll:true });
      });
      function shut(){
        const end = () => {
          const had = li.contains(document.activeElement), next = li.nextElementSibling || li.previousElementSibling; li.remove(); total();
          const left = list.querySelectorAll('.gone').length; say.textContent = name + 'の行を片づけました' + (left ? '。あと' + left + '件は、まだ元に戻せます' : '。元に戻せる時間が過ぎました');
          if (had) (next || $('.copy')).focus({ preventScroll:true });
        };
        from = Infinity;                               // 縮み始めたら、もう戻せない
        const h = li.offsetHeight; li.classList.add('shut'); if (calm.matches) return end();
        li.animate({ height:[h + 'px', '0px'] }, { duration:200, easing:'cubic-bezier(.4, 0, .2, 1)', fill:'forwards' }).onfinish = end;
      }
    }
    function total(){
      const live = [...list.querySelectorAll('li:not(.gone)')]; $('.cnt').textContent = live.length + '件'; $('.empty').hidden = !!list.children.length;
      const all = live.reduce((s, li) => s + +li.dataset.yen, 0), d = Math.max(7, ...[all, ...[...list.children].map((li) => li.dataset.yen)].map((n) => ('¥' + n).length));      // 枠の数
      $('.box').style.setProperty('--d', d); $('.total .yen').innerHTML = cells(all, d); [...list.children].forEach((li) => { const y = li.querySelector('.yen'); if (y.children.length !== d + 1) y.innerHTML = cells(+li.dataset.yen, d); });
    }
    once.addEventListener('change', () => list.querySelectorAll('.del').forEach(label));
    let copied = -1e9; root.addEventListener('mousedown', (e) => { if (performance.now() - copied < 400) e.preventDefault(); });      // 続けて押しても、焦点を外へ出さない
    $('.copy').addEventListener('click', () => { copied = performance.now(); DRAFTS.forEach((d) => add(d, 400)); total(); say.textContent = '先月の3件を写しました'; list.firstChild.focus({ preventScroll:true }); see(say); see(list.firstChild); });
    DRAFTS.forEach((d) => add(d)); total(); return () => timers.forEach(clearInterval);
  },
  states:[
    { t:'ふつう', note:'ボタンを押し続けてください。Enter キーかスペースキーの長押しでも動きます。' },
    { t:'押している途中', note:'0.7秒たった所。線の先は、内容の所まで来ています。ここで離せば、何も消えません。', do:async (u) => { u.down('.del'); await u.wait(700); u.$('.line').getAnimations().forEach((a) => a.pause()); } },
    { t:'途中で離した', note:'線は左へ戻り、消えていない事と、消し方が下に出ます。', do:async (u) => { u.down('.del'); await u.wait(500); u.up('.del'); await u.wait(300); } },
    { t:'2件を消した', note:'消した行は8秒その場に残り、1件ずつ元に戻せます。合計は、消えた時点で変わります。', do:async (u) => { u.down('.del'); await u.wait(1350); u.down('.del'); await u.wait(1450); } },
    { t:'全部消した', note:'3件とも、元に戻せる時間が過ぎた後です（見本では、8秒を0.3秒に縮めています）。', do:async (u) => { u.$('.list').dataset.keep = '.3'; u.check('.alt input'); for (let i = 0; i < 3; i++) u.click('.del'); u.check('.alt input', false); await u.wait(800); u.$('.list').dataset.keep = '8'; } },
  ],
  from:[['motion-machines/gear', '水車の時計：満ちて、外れて、1つ進む', '満ちるまでは何も起きず、満ちた時に1つだけ進む']],
  recipe:[['押し続ける長さ', '1,200ミリ秒（同じ速さで進む）'], ['離して戻る', '220ミリ秒、cubic-bezier(.2, .7, .3, 1)'], ['二重線', '太さ2pxの線を2本、間は4px。行の文字と金額の上に引く'], ['届いた時', '行が4px下がって、180ミリ秒で戻る'], ['元に戻せる時間', '8秒（行ごとに数え、残りをボタンに出す。キーで選んでいる間は止める）'], ['ボタンの大きさ', '148×44px'], ['色', '二重線 #c4161c／罫線 #8fb6c7／文字 #16262e']],
  reduce:'二重線をなめらかに引かず、4段に分けて進みだけを伝えます。押し続ける長さは同じです。',
  prompt:`請求書の下書きの一覧で、行を消すボタンを、確認の画面を出さない「長押しで消す」形にしてください。HTML・CSS・JavaScriptだけで作ります。
【組み方】帳簿のように、1行に宛先・内容・金額・ボタンを置く。金額は1けたずつ枠に入れ（枠の数は、いちばん長い金額に合わせる）、いちばん下に合計を出す。
【動き】押している間だけ、赤い二重線（#c4161c）がその行の文字の上を、左から右へ同じ速さで1.2秒かけて伸びる。右はしに届いたら消す。途中で離したら0.22秒で左へ戻り、「小森製作所は消していません」と書く。押している間、ボタンの字は「離すとやめる」にする。
【消した後】行は線を引いたまま8秒残し、ボタンを「元に戻す　あと8秒」に替える。8秒は行ごとに数え、キーボードで選んでいる間は止める。続けて何件消しても1件ずつ戻せるようにする。出てから0.4秒は押しても受けず、ダブルクリックで戻らないようにする。合計はすぐ直す。全部消えたら「下書きはありません」と「先月の3件を写して始める」ボタンを出す。
【使いやすさ】Enterキーとスペースキーの長押しでも同じに動かし、Escでやめる。「長押しをせず、1回押すだけで消す」のチェックを付ける。スマホで長押しメニューが出ないようにする。読み上げ用のボタンの名前に、宛先を入れる。「元に戻す」を押した後と、行が片づいた後の焦点は、「消す」ではなく行そのものに置く。続けて Enter を押しても消えないように。
【動きを減らす設定】線はなめらかに伸ばさず、4段で進める。
【中身】見出しは「請求書の下書き」、右に件数。小森製作所・部品の加工 4件・184,800円、みなと図書館・什器の修理・52,300円、喫茶ひなた・看板の塗りかえ・96,000円。合計は333,100円。
【色】紙は白で、左に水色のとじ穴を2つ。まわりの地 #d5e6ee、罫線 #8fb6c7、文字 #16262e、ボタンは白地に赤い枠。`,
});

IT.steps = US.item({
  cls:'um-steps', name:'段階に分けた申し込みフォーム', en:'Multi-step form', tags:['フォーム', '段階', '確かめ直し'],
  desc:'町の水道を使い始める申し込みです。<b>「次へ」を1回押すと、必ず1段だけ進み、着いた所でぴたりと止まります。</b>足りない欄がある時は、目印が少し動いて元へ戻り、どこを直すかが出ます。申し込む時は全部の段を調べ直すので、戻って消してしまった欄も見のがしません。',
  html:`
    <div class="box">
      <p class="org">みなも町 水道課</p>
      <h2 class="ttl">水道を使い始める申し込み</h2>
      <div class="body">
        <div class="rail">
          <i class="mark" aria-hidden="true"></i>
          <ol>
            <li><button type="button"><b>1</b><span>使う場所</span></button></li>
            <li><button type="button"><b>2</b><span>使う人</span></button></li>
            <li><button type="button"><b>3</b><span>始める日</span></button></li>
            <li><button type="button"><b>4</b><span>確かめる</span></button></li>
          </ol>
        </div>
        <form class="form" novalidate>
          <div class="film">
            <fieldset class="p" style="--n:0"><legend tabindex="-1">使う場所</legend>
              <div class="f w"><label for="um-steps-machi">町名</label>
                <select id="um-steps-machi" name="machi" aria-describedby="um-steps-machi-h"><option value="">選んでください</option><option>汐見</option><option>灯台前</option><option>港南</option><option>北浜</option></select>
                <p class="h" id="um-steps-machi-h">みなも町の中だけ受けつけます</p></div>
              <div class="f w"><label for="um-steps-banchi">番地</label>
                <input id="um-steps-banchi" name="banchi" autocomplete="off" aria-describedby="um-steps-banchi-h"><p class="h" id="um-steps-banchi-h">例：3-4-12</p></div>
              <div class="f"><label for="um-steps-heya">建物の名前と部屋（ある時だけ）</label>
                <input id="um-steps-heya" name="heya" autocomplete="off" aria-describedby="um-steps-heya-h"><p class="h" id="um-steps-heya-h">例：みどり荘 201</p></div>
            </fieldset>
            <fieldset class="p" style="--n:1"><legend tabindex="-1">使う人</legend>
              <div class="f"><label for="um-steps-namae">お名前</label>
                <input id="um-steps-namae" name="namae" autocomplete="off" aria-describedby="um-steps-namae-h"><p class="h" id="um-steps-namae-h">料金の紙に書く名前です</p></div>
              <div class="f"><label for="um-steps-mail">メールアドレス</label>
                <input id="um-steps-mail" name="mail" type="email" autocomplete="off" aria-describedby="um-steps-mail-h"><p class="h" id="um-steps-mail-h">控えを送ります。例：name@example.com</p></div>
            </fieldset>
            <fieldset class="p" style="--n:2"><legend tabindex="-1">始める日</legend>
              <div class="f w"><label for="um-steps-hi">水を出す日（2027年）</label>
                <select id="um-steps-hi" name="hi" aria-describedby="um-steps-hi-h"><option value="">選んでください</option><option>4月1日（木）</option><option>4月2日（金）</option><option>4月5日（月）</option><option>4月6日（火）</option></select>
                <p class="h" id="um-steps-hi-h">土曜・日曜は係の者がうかがえません</p></div>
              <div class="f" role="radiogroup" aria-labelledby="um-steps-tl"><span class="lb" id="um-steps-tl">立ち会い</span>
                <div class="rs"><label><input type="radio" name="tachi" value="午前に立ち会う" checked>午前</label><label><input type="radio" name="tachi" value="午後に立ち会う">午後</label><label><input type="radio" name="tachi" value="立ち会わない">立ち会わない</label></div>
                <p class="h">立ち会わない時は、家のじゃ口を全部しめておいてください</p></div>
            </fieldset>
            <fieldset class="p" style="--n:3"><legend tabindex="-1">確かめる</legend>
              <dl class="sum">
                <div><dt>使う場所</dt><dd data-k="0"></dd><button type="button" aria-label="使う場所を直す">直す</button></div>
                <div><dt>使う人</dt><dd data-k="1"></dd><button type="button" aria-label="使う人を直す">直す</button></div>
                <div><dt>始める日</dt><dd data-k="2"></dd><button type="button" aria-label="始める日を直す">直す</button></div>
              </dl>
            </fieldset>
          </div>
          <div class="nav"><button type="submit" class="next">次へ</button><button type="button" class="back">戻る</button><button type="button" class="undo" hidden>消した物を元に戻す</button><button type="button" class="keep">いったん閉じる</button></div>
        </form>
        <div class="end" hidden><h3 tabindex="-1"></h3><p></p><div class="nav"><button type="button" class="next go"></button><button type="button" class="keep re" hidden>消して、はじめから書く</button></div></div>
      </div>
      <p class="say" role="status"></p>
    </div>`,
  css:`
    .um-steps{
      --main:#00596b;      /* 目印と、進むボタン */
      --ink:#0b0c0c; --sub:#50565b; --bad:#b0002a; --focus:#c25a00;
      --step:400ms;        /* 1段送る長さ */
      /* 初めと終わりは止まりかけ、真ん中だけ速い（4つのみぞの、ジェネバの送り） */
      --geneva:linear(0, .009 10%, .045 20%, .125 30%, .276 40%, .5 50%, .724 60%, .875 70%, .955 80%, .991 90%, 1);
      color:var(--ink); background:#fff;
    }
    .um-steps :is(button, input, select){ font:inherit; color:inherit; }
    .um-steps .org{ margin:0; padding:9px 32px; background:var(--ink); color:#fff; font-size:15px; font-weight:700; }
    .um-steps .ttl{ margin:16px 32px 12px; font-size:28px; font-weight:700; line-height:1.35; }
    .um-steps .body{ display:grid; grid-template-columns:200px minmax(0, 600px); gap:0 48px; padding:0 32px 24px; }
    .um-steps .rail{ position:relative; align-self:start; border-left:2px solid var(--ink); overflow:clip; }
    .um-steps ol{ list-style:none; margin:0; padding:0; }
    .um-steps .rail button{ display:flex; align-items:center; gap:10px; width:100%; height:56px; padding:0 0 0 20px; border:0; background:none; font-size:17px; text-align:left; cursor:pointer; }
    .um-steps .rail button:disabled{ color:var(--sub); cursor:default; }
    .um-steps .rail button:not(:disabled):hover span{ text-decoration:underline; text-underline-offset:4px; }
    .um-steps .rail [aria-current]{ font-weight:700; }
    .um-steps .rail b{ width:20px; font-weight:700; font-variant-numeric:tabular-nums; }
    .um-steps .rail .ok b{ position:relative; visibility:hidden; }                     /* すんだ段は、番号を印に替える */
    .um-steps .rail .ok b::before{ content:""; visibility:visible; position:absolute; left:3px; top:50%; width:7px; height:13px; margin-top:-9px; border:solid var(--main); border-width:0 3px 3px 0; transform:rotate(42deg); }
    .um-steps .mark{ position:absolute; left:0; top:0; width:8px; height:56px; background:var(--main); transform:translateY(calc(var(--i, 0) * 100%)); transition:transform var(--step) var(--geneva); }
    /* 4段を同じ場所に重ね、目印と同じ向きの境目で、前の段から次の段へ入れかえる。紙ごと送らないので、途中で白く抜けない */
    .um-steps .film{ display:grid; margin:0 -8px; padding:0 8px; overflow:clip; }
    .um-steps .p{ grid-area:1 / 1; min-width:0; margin:0; padding:0; border:0; --in:calc(clamp(0, var(--n) - var(--i, 0), 1) * (100% + 16px) - 8px); --out:calc(clamp(0, var(--i, 0) - var(--n), 1) * (100% + 16px) - 8px); clip-path:inset(var(--out) -8px var(--in)); transition:clip-path var(--step) var(--geneva), visibility 0s; }
    .um-steps .p[inert]{ visibility:hidden; opacity:0; transition:clip-path var(--step) var(--geneva), opacity .08s linear .08s, visibility 0s var(--step); }      /* 前の段の字は、途中でうすくして消す。下の欄だけが残って見えないように */
    .um-steps legend{ --focus:transparent; padding:0; margin-bottom:8px; font-size:22px; font-weight:700; line-height:1.4; outline:0; }
    .um-steps .f{ margin-bottom:12px; }
    .um-steps .f label, .um-steps .lb{ display:block; font-size:17px; font-weight:700; }
    .um-steps .f > input, .um-steps select{ width:100%; height:46px; padding:0 12px; border:2px solid var(--ink); border-radius:0; background:#fff; font-size:17px; }
    .um-steps .w > input, .um-steps .w > select{ max-width:260px; }
    .um-steps .h{ margin:4px 0 0; font-size:14px; line-height:1.6; color:var(--sub); word-break:auto-phrase; }
    .um-steps .f.ng > input, .um-steps .f.ng > select{ border-color:var(--bad); box-shadow:inset 0 0 0 1px var(--bad); }
    .um-steps .f.ng .h{ color:var(--bad); font-weight:700; }
    .um-steps .rs{ display:flex; flex-wrap:wrap; gap:0 28px; }
    .um-steps .rs label{ display:flex; align-items:center; gap:10px; min-height:46px; font-weight:400; cursor:pointer; }
    .um-steps .rs input{ width:24px; height:24px; margin:0; accent-color:var(--ink); }
    .um-steps .sum{ margin:0; border-top:2px solid var(--ink); }
    .um-steps .sum > div{ display:grid; grid-template-columns:104px minmax(0, 1fr) auto; gap:0 12px; align-items:start; padding:10px 0; border-bottom:1px solid #b4babd; }
    .um-steps dt{ font-weight:700; } .um-steps dd{ margin:0; overflow-wrap:anywhere; white-space:pre-line; }
    .um-steps .sum button, .um-steps .keep, .um-steps .undo{ min-width:44px; min-height:44px; margin:-8px 0; padding:0 4px; border:0; background:none; color:var(--main); text-decoration:underline; text-underline-offset:4px; cursor:pointer; }
    .um-steps .nav{ display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin-top:12px; }
    .um-steps .next, .um-steps .back{ min-height:48px; padding:0 24px; border:2px solid var(--main); border-radius:0; background:var(--main); color:#fff; font-size:17px; font-weight:700; cursor:pointer; }
    .um-steps .next{ min-width:176px; }
    .um-steps .next:hover{ background:#00414e; border-color:#00414e; }
    .um-steps .back{ border-color:var(--ink); background:#fff; color:var(--ink); }
    .um-steps .back:disabled{ display:none; }
    .um-steps .undo{ margin:0; } .um-steps .keep{ margin:0 0 0 auto; }
    .um-steps .busy :is(.next, .back, .keep, .sum button), .um-steps .sending .rail button{ cursor:default; } .um-steps .busy :is(.back, .keep, .sum button), .um-steps .sending .rail button{ color:#6b7378; border-color:#b4babd; text-decoration:none; }      /* 送っている間は、ほかを押せない */
    .um-steps .end h3{ --focus:transparent; margin:0 0 8px; font-size:24px; font-weight:700; line-height:1.4; outline:0; }
    .um-steps .end p{ margin:0 0 20px; max-width:34em; white-space:pre-line; word-break:auto-phrase; overflow-wrap:anywhere; }
    .um-steps .end .keep{ margin:0; }
    .um-steps :is(button, input, select):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .um-steps .rail button:focus-visible{ outline-offset:-4px; }
    .um-steps .say{ position:absolute; width:1px; height:1px; white-space:nowrap; margin:0; overflow:hidden; clip-path:inset(50%); }
    .um-steps [hidden]{ display:none; }
    @container (max-width:720px){
      .um-steps .org{ padding:9px 16px; }
      .um-steps .ttl{ margin:16px 16px 12px; font-size:23px; }
      .um-steps .body{ grid-template-columns:minmax(0, 1fr); gap:20px; padding:0 16px 20px; }
      .um-steps .rail{ align-self:auto; border-left:0; border-top:2px solid var(--ink); }
      .um-steps ol{ display:grid; grid-template-columns:repeat(4, 1fr); }
      .um-steps .rail button{ flex-direction:column; align-items:flex-start; justify-content:center; gap:0; height:64px; padding:8px 0 0; font-size:14px; line-height:1.5; }
      .um-steps .mark{ width:25%; height:8px; transform:translateX(calc(var(--i, 0) * 100%)); }
      .um-steps .p{ clip-path:inset(-8px var(--in) -8px var(--out)); }
      .um-steps .sum > div{ grid-template-columns:minmax(0, 1fr) auto; } .um-steps dd{ grid-row:2; } .um-steps .sum button{ grid-row:1 / 3; grid-column:2; margin:0; }
    }
    @container (max-width:480px){ .um-steps .next{ flex:1 0 100%; padding:0 12px; } }
    @media (prefers-reduced-motion:reduce){ .um-steps .mark, .um-steps .p, .um-steps .p[inert]{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)];
    const box = $('.box'), form = $('.form'), end = $('.end'), panels = $$('.p'), tabs = $$('.rail button'), next = $('.form .next'), back = $('.back'), undo = $('.undo'), say = $('.say'), el = form.elements, YEAR = '2027年';
    const calm = matchMedia('(prefers-reduced-motion:reduce)'), hint = new Map($$('.h').map((h) => [h, h.textContent]));
    const see = (e) => e.scrollIntoView({ block:'nearest' });      // 画面の外にある時だけ、見える所まで送る
    const STEP = tabs.map((t) => t.querySelector('span').textContent);
    let now = 0, far = 0, fix = false, timer = 0, count = 182, busy = false, from = 0, gone = null;       // 今の段・いちばん先まで進んだ段・確かめる画面から直しに来たか・待ち時間・受けつけた数・送っている間か・ボタンを受け始める時刻・消した物の控え
    // 段が替わってから0.35秒は「次へ」と、マウスの2打目を受けない（続けて押している間は、のびる）。続けて押して、確かめる画面を飛ばさないように。何か書いたら、すぐ受ける
    const rest = () => { from = performance.now() + 350; }, early = (e) => { const no = performance.now() < from && (e.detail > 0 || e.type === 'submit'); if (no) rest(); return busy || no; };
    function lockup(on){ busy = on; form.classList.toggle('busy', on); box.classList.toggle('sending', on); [next, back, $('.form .keep'), ...$$('.sum button'), ...tabs].forEach((b) => b.setAttribute('aria-disabled', String(on))); }

    // 足りない時に出す文。何を書けばよいかまで言う
    const CHECK = [
      { machi:(v) => v ? '' : '町名を選んでください', banchi:(v) => !v ? '番地を書いてください。例：3-4-12' : /[0-9０-９]/.test(v) ? '' : '番地は数字で書いてください。例：3-4-12' },
      { namae:(v) => v ? '' : 'お名前を書いてください', mail:(v) => !v ? 'メールアドレスを書いてください' : /^[!-?A-~]+@[!-?A-~]+\.[a-z0-9-]+$/i.test(v) ? '' : '半角で、name@example.com の形に書いてください' },
      { hi:(v) => v ? '' : '水を出す日を選んでください' }, {},
    ];
    function mark(input, text){
      const f = input.closest('.f'), h = f.querySelector('.h');
      f.classList.toggle('ng', !!text); input.setAttribute('aria-invalid', String(!!text)); h.textContent = text || hint.get(h);
    }
    const lack = (n) => Object.entries(CHECK[n]).filter(([k, f]) => f(el[k].value.trim())).map(([k]) => k);      // その段の、足りない欄の名前
    // n 段目へ進む前に、手前の段を全部調べ直す。足りない段があれば、そこへ連れて行く
    function ready(n){
      const k = [0, 1, 2].find((x) => x < n && lack(x).length); if (k === undefined) return true;
      if (k !== now){ fix = far > 2; go(k, false); }
      const bad = lack(k); Object.entries(CHECK[k]).forEach(([x, f]) => mark(el[x], f(el[x].value.trim())));
      el[bad[0]].focus({ preventScroll:true }); see($('.rail')); see(el[bad[0]].closest('.f')); say.textContent = '「' + STEP[k] + '」に、足りない所が' + bad.length + 'つあります';
      // かみ合わず、少しだけ動いて戻る
      if (!calm.matches){ const m = $('.mark'), wide = m.offsetHeight > m.offsetWidth, d = wide ? '0 7px' : '9px 0'; m.animate({ translate:['0 0', d, '0 0'] }, { duration:280, easing:'cubic-bezier(.3, .7, .4, 1)' }); }
      return false;
    }
    function go(n, focus = true){
      [$('.mark'), ...panels].forEach((x) => x.getAnimations().forEach((a) => a.finish()));      // 続けて送った時は、前の送りを終わらせてから次を始める
      rest(); now = n; far = Math.max(far, n); box.style.setProperty('--i', n);
      panels.forEach((p, k) => { p.inert = k !== n; });
      tabs.forEach((t, k) => { t.disabled = k > far || n > 3; t.classList.toggle('ok', k < far && !lack(k).length); k === n ? t.setAttribute('aria-current', 'step') : t.removeAttribute('aria-current'); });
      back.disabled = n === 0; next.textContent = n === 3 ? 'この内容で申し込む' : fix ? '確かめるへ' : '次へ';
      if (n === 3) [[el.machi.value + ' ' + el.banchi.value, el.heya.value], [el.namae.value, el.mail.value], [YEAR + el.hi.value, el.tachi.value]].forEach((a, k) => { $('dd[data-k="' + k + '"]').textContent = a.filter(Boolean).join('\n'); });
      if (n < 4) say.textContent = '4つのうち ' + (n + 1) + 'つ目'; if (n < 4 && focus) lead();
    }
    function lead(){ const t = panels[now].querySelector('legend'); t.focus({ preventScroll:true }); see($('.rail')); if (!undo.hidden) see(undo); see(t); }      // 段の見出しから始める。目印が1段進むのも見えるように、段の名前から送る
    function finish(title, text, button, again){
      const h = form.offsetHeight; rest(); form.hidden = true; end.hidden = false;
      end.querySelector('h3').textContent = title; end.querySelector('p').textContent = text;
      $('.end .go').textContent = button; $('.re').hidden = !again; end.querySelector('h3').focus({ preventScroll:true }); see(end.querySelector('p')); see(end.querySelector('h3'));
      end.animate({ minHeight:[h + 'px', end.offsetHeight + 'px'] }, { duration:calm.matches ? 0 : 200, delay:400, fill:'backwards', easing:'ease-out' });      // 高さは0.4秒たってから縮める。続けて押した2打目が、画面の外の物に当たらないように
    }
    function reset(){ form.reset(); $$('.f').forEach((f) => { f.classList.remove('ng'); }); hint.forEach((t, h) => { h.textContent = t; }); far = 0; fix = false; open(0); }
    function open(n){ go(n, false); form.hidden = false; end.hidden = true; lead(); }      // 段を替えてから見せる。前の段が一瞬見えないように
    // 「消して、はじめから書く」の後、何か書くまでは、消した物を戻せる
    const drop = () => { gone = null; undo.hidden = true; };
    undo.addEventListener('click', (e) => { if (early(e) || !gone) return; const { v, now:n, far:f, fix:x } = gone; drop(); Object.entries(v).forEach(([k, t]) => { el[k].value = t; }); far = f; fix = x; go(n); });

    form.addEventListener('submit', (e) => {
      e.preventDefault(); if (early(e)) return; const to = fix ? 3 : now + 1; if (!ready(to)) return;
      if (now < 3){ fix = false; return go(to); }
      lockup(true); next.textContent = '送っています';                  // 本番では、ここでサーバーへ送る
      const id = 'M-' + el.hi.value.match(/\d+/g).map((x) => x.padStart(2, '0')).join('') + '-' + ++count;      // 選んだ日と、受けつけた順。本番では、サーバーが返す番号を使う
      timer = setTimeout(() => { lockup(false); far = 4; go(4); finish('申し込みを受けつけました', '受付番号　' + id + '\n' + YEAR + el.hi.value + '、' + el.tachi.value + '形でうかがいます。控えを ' + el.mail.value + ' に送りました。', '別の家の申し込みを書く', false); }, 1000);
    });
    form.addEventListener('input', (e) => { from = 0; if (gone) drop(); if (e.target.closest('.ng') && !CHECK[now][e.target.name]?.(e.target.value.trim())) mark(e.target, ''); });   // 直ったら、すぐ消す
    back.addEventListener('click', (e) => { if (!early(e)) go(now - 1); });
    tabs.forEach((t, k) => t.addEventListener('click', () => { if (form.hidden || busy) return; if (k <= now || ready(k)) go(k); }));
    $$('.sum button').forEach((b, k) => b.addEventListener('click', (e) => { if (early(e)) return; fix = true; go(k); }));
    $('.form .keep').addEventListener('click', (e) => { if (early(e)) return; finish('いったん閉じました', '「' + STEP[now] + '」まで書いた分は、この画面を開いている間だけ残ります。\n画面を閉じるか、読みこみ直すと消えます。', '続きから書く', true); });   // 日をまたいで残すなら、ここでサーバーへ送る
    $('.end .go').addEventListener('click', (e) => { if (early(e)) return; now > 3 ? reset() : open(now); });
    $('.re').addEventListener('click', (e) => { if (early(e)) return; gone = gone || { v:Object.fromEntries(new FormData(form)), now, far, fix }; undo.hidden = false; reset(); });
    // 段が替わった直後の2打目が、同じ所に出た次の段の欄を押さないようにする。何も無い所を押した時も、焦点を外へ出さない
    let spot = [0, 0]; const same = (e) => Math.hypot(e.clientX - spot[0], e.clientY - spot[1]) < 24;
    root.addEventListener('mousedown', (e) => { if (early(e) && (same(e) || !e.target.closest('button, label, input, select'))) e.preventDefault(); });
    root.addEventListener('click', (e) => { if (!e.detail) return; if (same(e) && !e.target.closest('button') && early(e)) return e.preventDefault(); spot = [e.clientX, e.clientY]; }, true);
    go(0, false);
    return () => clearTimeout(timer);
  },
  states:[
    { t:'1段目', note:'「次へ」を押すと、足りない欄を調べてから1段だけ進みます。' },
    { t:'足りない欄', note:'目印が少し動いて戻り、足りない欄へ移ります。説明の文が、直し方に替わります。', do:async (u) => { u.set('[name=machi]', '汐見'); await u.wait(300); u.click('.form .next'); } },
    { t:'3段目', note:'通った段には印が付き、押すと戻れます。書いた物は残っています。', do:async (u) => { u.set('[name=machi]', '汐見'); u.set('[name=banchi]', '3-4-12'); u.click('.form .next'); await u.wait(150); u.set('[name=namae]', '早瀬 みのり'); u.set('[name=mail]', 'hayase@example.com'); u.click('.form .next'); await u.wait(450); } },
    { t:'いったん閉じた', note:'いつまで残るかを書きます。「続きから書く」で、同じ段に戻ります。', do:async (u) => { u.set('[name=machi]', '汐見'); u.set('[name=banchi]', '3-4-12'); u.click('.form .next'); await u.wait(450); u.set('[name=namae]', '早瀬 みのり'); u.click('.form .keep'); await u.wait(700); } },
    { t:'確かめる', note:'「直す」で戻った後は、間の段を通らずにここへ帰ります。', do:async (u) => { u.set('[name=machi]', '汐見'); u.set('[name=banchi]', '3-4-12'); u.set('[name=heya]', 'みどり荘 201'); u.click('.form .next'); u.set('[name=namae]', '早瀬 みのり'); u.set('[name=mail]', 'hayase@example.com'); u.click('.form .next'); u.set('[name=hi]', '4月1日（木）'); u.click('.form .next'); await u.wait(450); } },
    { t:'消した欄が見つかった', note:'2段目の名前を消したまま、「確かめる」へ行こうとした所。その段へ連れて行きます。', do:async (u) => { u.set('[name=machi]', '汐見'); u.set('[name=banchi]', '3-4-12'); u.click('.form .next'); u.set('[name=namae]', '早瀬 みのり'); u.set('[name=mail]', 'hayase@example.com'); u.click('.form .next'); u.set('[name=hi]', '4月1日（木）'); u.click('.form .next'); const t = u.$$('.rail button'); u.click(t[1]); u.set('[name=namae]', ''); u.click(t[0]); await u.wait(450); u.click(t[3]); await u.wait(450); } },
    { t:'申し込んだ', note:'受付番号と、次に何が起きるかを書きます。', do:async (u) => { u.set('[name=machi]', '汐見'); u.set('[name=banchi]', '3-4-12'); u.click('.form .next'); u.set('[name=namae]', '早瀬 みのり'); u.set('[name=mail]', 'hayase@example.com'); u.click('.form .next'); u.set('[name=hi]', '4月1日（木）'); u.click('.form .next'); await u.wait(450); u.click('.form .next'); await u.wait(1700); } },
  ],
  from:[['motion-machines/linkage', 'ジェネバ機構の映写機（止まる・送る）', '1回で必ず1コマだけ送り、動いた後はしっかり止まる']],
  recipe:[['1段送る', '400ミリ秒。ジェネバの送りの速さを linear() で書いた物（20%までと80%からは、ほとんど動かない）'], ['足りない時', '目印だけが 7〜9px 動いて戻る。280ミリ秒'], ['入れかわる向き', '広い画面は上から下、720pxより狭い時は左から右。目印と同じ向きに clip-path の境目が動く'], ['前の段の字', '0.08秒から0.16秒の間に、うすくして消す（下の欄だけが残って見えないように）'], ['高さ', '4段を同じ場所に重ね、いちばん高い段にそろえる'], ['色', '目印とボタン #00596b／文字 #0b0c0c／まちがい #b0002a']],
  reduce:'入れかわる途中を見せず、すぐ次の段へ替えます。足りない欄がある時も、目印は動かさず、文と枠で伝えます。',
  prompt:`水道を使い始める申し込みのフォームを、4段階に分けて作ってください。HTML・CSS・JavaScriptだけで作ります。
【欄】使う場所（町名・番地・建物の名前と部屋（ある時だけ））、使う人（お名前・メールアドレス）、始める日（水を出す日・立ち会い）、確かめる。
【組み方】広い画面は左に段の名前を縦に並べ、右に欄。720pxより狭い時は、段の名前を上に横4つ。押した時は、段の名前と、次に見る欄の両方が入る所まで画面を送る。4段は同じ場所に重ね、高さが変わらないようにする。
【動き】「次へ」1回で1段だけ進む。目印は0.4秒で、初めと終わりはほとんど止まり、真ん中だけ速い。中身は clip-path で、目印と同じ向きに次の段へ入れかえ、途中を真っ白にしない。前の段の字は0.16秒で消す。足りない欄がある時は、目印が7px動いて戻る。
【状態】足りない欄は、下の説明を「番地を書いてください。例：3-4-12」のような直し方に替え、直ったらすぐ消す。送る前に全部の段を調べ直し、足りない段へ連れて行く。確かめる段の「直す」で直したら、確かめる段へ帰る。「いったん閉じる」と「続きから書く」。「消して、はじめから書く」の後は、何か書くまで「消した物を元に戻す」を出す。送る間は押せなくし、終わったら受付番号と次に起きることを書く。
【使いやすさ】通った段は押して戻れ、書いた物は消えない。見えない段は inert。段が替わったら見出しへ焦点を移す。長いメールアドレスも、はみ出さずに折る。
段が替わってから0.35秒は受けず、続けて押した2打目で申し込んだり、同じ所に出た次の段の欄を押したりしないようにする。送っている間は、ほかのボタンを灰色にして止める。
【動きを減らす設定】すぐ替える。
【中身】上の黒い帯に「みなも町 水道課」、見出しは「水道を使い始める申し込み」。町名は汐見・灯台前・港南・北浜。水を出す日は2027年4月1日（木）・2日（金）・5日（月）・6日（火）。立ち会いは午前・午後・立ち会わない。欄の下の説明は、上から「みなも町の中だけ受けつけます」「例：3-4-12」「例：みどり荘 201」「料金の紙に書く名前です」「控えを送ります。例：name@example.com」「土曜・日曜は係の者がうかがえません」「立ち会わない時は、家のじゃ口を全部しめておいてください」。最後のボタンは「この内容で申し込む」。受付番号は、4月6日を選んだら「M-0406-183」のように、選んだ日と受けつけた順から作る。
【色】目印とボタン #00596b、文字と欄の枠（2px・角は丸めない）#0b0c0c、まちがい #b0002a、地は白。`,
});

IT.qty = US.item({
  cls:'um-qty', name:'在庫の上限で止まる数量の欄', en:'Quantity stepper', tags:['数の入力', '通販', '上限'],
  desc:'お菓子の材料の通販で、かごの数を直す所です。<b>1回押すと、数字がちょうど1つ分だけ送られます。</b>残りの数まで来ると、窓の上に止め棒が出て、数字は少し動いてから押し戻され、理由の文が出ます。ボタンを灰色にするだけでは伝わらない「なぜ増えないか」が分かります。',
  html:`
    <div class="ttl"><h3>かご</h3><p>黒い棒は、そこで止まる印です</p></div>
    <ul class="list">
      <li class="row" data-name="発酵バター" data-price="1480" data-max="4" data-why="残りは4個です">
        <svg class="art" viewBox="0 0 72 72" aria-hidden="true"><path d="M12 30h48v24H12zM12 30l8-10h32l8 10M26 20v34M46 20v34"/></svg>
        <div class="who"><b>発酵バター（無塩）450g</b><span class="yen">1,480円</span><button type="button" class="out" aria-label="発酵バターをかごから出す">かごから出す</button></div>
        <div class="set" role="group" aria-label="発酵バターの数">
          <button type="button" class="less" aria-label="1つ減らす"><i></i></button><span class="win"><input type="text" inputmode="numeric" role="spinbutton" autocomplete="off" aria-valuemin="1" value="1" aria-label="発酵バターの数"></span><button type="button" class="more" aria-label="1つ増やす"><i></i></button>
          <p class="msg" role="status"></p></div>
        <b class="sum"></b>
      </li>
      <li class="row" data-name="強力粉" data-price="1120" data-max="5" data-why="お1人5袋までです">
        <svg class="art" viewBox="0 0 72 72" aria-hidden="true"><path d="M20 24h32l4 34H16zM20 24l3-10h26l3 10M23 14l4 4 4-4 5 4 5-4 4 4 4-4M26 38h20M29 46h14"/></svg>
        <div class="who"><b>北国の強力粉 2.5kg</b><span class="yen">1,120円</span><button type="button" class="out" aria-label="強力粉をかごから出す">かごから出す</button></div>
        <div class="set" role="group" aria-label="強力粉の数">
          <button type="button" class="less" aria-label="1つ減らす"><i></i></button><span class="win"><input type="text" inputmode="numeric" role="spinbutton" autocomplete="off" aria-valuemin="1" value="2" aria-label="強力粉の数"></span><button type="button" class="more" aria-label="1つ増やす"><i></i></button>
          <p class="msg" role="status"></p></div>
        <b class="sum"></b>
      </li>
      <li class="row sold" data-name="バニラビーンズ">
        <svg class="art" viewBox="0 0 72 72" aria-hidden="true"><path d="M26 16h20v44H26zM26 24h20M32 30c-2 9 3 15 1 24M39 30c2 9-3 15-1 24"/></svg>
        <div class="who"><b>バニラビーンズ 2本入り</b><span class="yen">1,780円</span><button type="button" class="out" aria-label="バニラビーンズをかごから出す">かごから出す</button></div>
        <div class="set"><button type="button" class="tell" aria-pressed="false">入ったら知らせる</button><p class="msg" role="status">次の入荷は3月上旬の予定です</p></div>
        <b class="sum">売り切れ</b>
      </li>
    </ul>
    <div class="pay">
      <dl><div><dt>小計</dt><dd class="s1"></dd></div><div><dt>送料<small>（8,000円から無料）</small></dt><dd class="s2"></dd></div><div class="all"><dt>合計</dt><dd class="s3"></dd></div></dl>
      <div class="act"><button type="button" class="buy">注文に進む</button><p class="ask" role="status"></p></div>
    </div>`,
  css:`
    .um-qty{
      --ink:#33190f;       /* 文字・線・ボタン（ココア色） */
      --butter:#ffd55c;    /* 絵の台と、合計の帯 */
      --line:#dccfc8; --sub:#6d5449; --focus:#0a62c9; --r:8px;
      --notch:240ms;       /* 数字が1つ送られる長さ */
      color:var(--ink); background:#fff;
    }
    .um-qty :is(button, input, select){ font:inherit; color:inherit; }
    .um-qty .ttl{ display:flex; flex-wrap:wrap; align-items:baseline; gap:0 20px; padding:20px 32px 12px; } .um-qty h3{ margin:0; font-size:26px; font-weight:700; line-height:1.3; } .um-qty .ttl p{ margin:0; font-size:14px; color:var(--sub); }
    .um-qty .list{ list-style:none; margin:0; padding:0 32px; }
    .um-qty .row{ display:grid; grid-template-columns:80px minmax(0, 1fr) 208px minmax(104px, auto); gap:0 20px; align-items:start; padding:12px 0; border-top:1px solid var(--line); }
    .um-qty .art{ width:80px; height:80px; border-radius:var(--r); background:var(--butter); fill:#fff; stroke:var(--ink); stroke-width:2; stroke-linejoin:round; stroke-linecap:round; }
    .um-qty .who b{ display:block; font-size:17px; line-height:1.5; overflow-wrap:anywhere; }
    .um-qty .yen{ display:block; font-size:15px; font-variant-numeric:tabular-nums; }
    .um-qty .out, .um-qty .back{ min-height:32px; padding:0; border:0; background:none; color:var(--sub); font-size:14px; text-decoration:underline; text-underline-offset:3px; cursor:pointer; } .um-qty .out{ min-height:44px; margin:-6px 0; }
    .um-qty .set{ display:grid; grid-template-columns:44px 64px 44px 1fr; align-content:start; }
    .um-qty .less, .um-qty .more{ position:relative; height:44px; padding:0; border:2px solid var(--ink); background:#fff; cursor:pointer; }
    .um-qty .less{ border-radius:var(--r) 0 0 var(--r); } .um-qty .more{ border-radius:0 var(--r) var(--r) 0; }
    .um-qty .less:hover, .um-qty .more:hover{ background:#fff3cf; }
    .um-qty .less:active, .um-qty .more:active{ background:var(--butter); }
    .um-qty .less i, .um-qty .more i, .um-qty .more i::after{ position:absolute; left:50%; top:50%; width:16px; height:2px; margin:-1px 0 0 -8px; background:currentColor; }
    .um-qty .more i::after{ content:""; left:0; top:0; margin:0; transform:rotate(90deg); }
    .um-qty [aria-disabled=true] i{ opacity:.32; }
    /* 数字の窓。はみ出した分は見えない */
    .um-qty .win{ position:relative; height:44px; box-shadow:inset 0 2px var(--ink), inset 0 -2px var(--ink); overflow:clip; }
    .um-qty .win input, .um-qty .old{ display:block; width:100%; height:44px; margin:0; padding:0; border:0; background:none; font-size:26px; font-weight:700; line-height:44px; text-align:center; font-variant-numeric:tabular-nums; }
    .um-qty .old{ position:absolute; left:0; top:0; }
    /* 止め棒。上限なら上、下限なら下に出る */
    .um-qty .win::before, .um-qty .win::after{ content:""; position:absolute; z-index:1; left:0; right:0; height:6px; background:var(--ink); transform:scaleX(0); transition:transform var(--notch) cubic-bezier(.2, .8, .3, 1); }
    .um-qty .win::before{ top:0; } .um-qty .win::after{ bottom:0; }
    .um-qty .at-max::before, .um-qty .at-min::after{ transform:none; }
    .um-qty .msg{ grid-column:1 / -1; min-height:44px; margin:6px 0 0; font-size:14px; line-height:1.55; color:var(--sub); word-break:auto-phrase; }
    .um-qty .msg.on{ color:var(--ink); font-weight:700; }
    .um-qty .sum{ padding-top:7px; font-size:18px; text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap; }
    .um-qty .sold .art{ background:#eee8e5; } .um-qty .sold .sum{ font-size:16px; }
    .um-qty .tell{ grid-column:1 / 4; min-height:44px; padding:0 12px; border:2px solid var(--ink); border-radius:var(--r); background:#fff; font-weight:700; cursor:pointer; }
    .um-qty .tell[aria-pressed=true]{ background:#fff3cf; }
    .um-qty .gone{ display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; align-content:center; gap:4px 16px; font-size:15px; }
    .um-qty .gone > :not(.undo){ display:none; } .um-qty .undo{ display:contents; } .um-qty .back{ min-height:44px; color:var(--ink); font-weight:700; }
    .um-qty .pay{ display:flex; justify-content:space-between; gap:24px 40px; padding:20px 32px 24px; background:var(--butter); }
    .um-qty dl{ flex:0 1 340px; margin:0; font-size:15px; }
    .um-qty dl > div{ display:flex; justify-content:space-between; gap:12px; } .um-qty dd{ margin:0; font-variant-numeric:tabular-nums; white-space:nowrap; } .um-qty small{ font-size:13px; }
    .um-qty .all{ align-items:baseline; margin-top:4px; font-size:16px; font-weight:700; } .um-qty .all dd{ font-size:24px; line-height:1.3; }
    .um-qty .act{ flex:0 0 332px; }
    .um-qty .buy{ width:100%; min-height:52px; border:0; border-radius:var(--r); background:var(--ink); color:#fff; font-size:17px; font-weight:700; cursor:pointer; }
    .um-qty .buy:hover{ background:#52301f; }
    .um-qty .ask{ min-height:44px; margin:6px 0 0; font-size:14px; line-height:1.55; word-break:auto-phrase; }
    .um-qty .row:focus{ outline:none; } .um-qty :is(button, input, .row):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .um-qty .win:has(:focus-visible){ outline:3px solid var(--focus); outline-offset:2px; z-index:1; } .um-qty .win input{ --focus:transparent; }   /* 枠は、窓のほうに出す */
    @container (max-width:700px){
      .um-qty .ttl{ padding:16px 16px 10px; } .um-qty h3{ font-size:23px; }
      .um-qty .list{ padding:0 16px; }
      .um-qty .row{ grid-template-columns:64px minmax(0, 1fr) auto; gap:8px 14px; padding:16px 0; }
      .um-qty .art{ width:64px; height:64px; }
      .um-qty .who{ grid-column:2 / -1; } .um-qty .set{ grid-area:2 / 1 / 3 / -1; } .um-qty .sum{ grid-area:2 / 3; }
      .um-qty .out{ margin:0; }
      .um-qty .pay{ flex-direction:column; padding:16px 16px 12px; } .um-qty dl, .um-qty .act{ flex:none; }
    }
    @container (max-width:300px){ .um-qty .sum{ font-size:16px; } }      /* 1,000万円台でも、増やすボタンに重ならない */
    @media (prefers-reduced-motion:reduce){ .um-qty .win::before, .um-qty .win::after{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), rows = [...root.querySelectorAll('.row:not(.sold)')], buy = $('.buy'), ask = $('.ask');
    const calm = matchMedia('(prefers-reduced-motion:reduce)'), yen = (n) => n.toLocaleString('ja-JP') + '円';
    const see = (e) => e.scrollIntoView({ block:'nearest' });      // 画面の外にある時だけ、見える所まで送る
    const NOTCH = { duration:240, easing:'cubic-bezier(.3, .7, .3, 1)' };
    let timer = 0, stage = '', note = '', fixed = -1e9, down = 0, pressing = false;      // 待ち時間・注文の様子（確かめている busy、取り置いた ok）・注文を止めて見直してもらう時の文・書いた数や在庫で数が直った時刻・押し始めた時刻・いま押している間か
    root.addEventListener('pointerdown', () => { down = performance.now(); pressing = true; }, true); ['pointerup', 'pointercancel'].forEach((n) => root.addEventListener(n, () => { pressing = false; }, true));

    // 続けて押した2打目が、字の替わったボタンや、同じ所に出た別のボタンを押さないようにする（最後に押してから0.4秒）。押している間に字が替わったボタンも、見ていた字と違うので受けない
    let tap = {}, hit = {};
    const twice = (e) => { const b = e.target.closest('button'); return performance.now() - tap.t < 400 && (b === tap.b ? !!b && b.textContent !== tap.word : !!e.detail && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8); };
    root.addEventListener('mousedown', (e) => { if (twice(e)) e.preventDefault(); }, true);      // 焦点も動かさない
    root.addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); hit = { b, word:b?.textContent }; }, true);
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (twice(e) || (e.detail && b && b === hit.b && b.textContent !== hit.word)){ tap.t = performance.now(); e.preventDefault(); return e.stopPropagation(); }
      tap = { b, t:performance.now(), x:e.clientX, y:e.clientY, word:b?.textContent };
    }, true);
    root.addEventListener('keydown', (e) => {                // 押しっぱなしの Enter と、焦点が移った先のボタンへ続けて押した Enter も受けない
      if (e.key === 'Tab') tap = {}; const b = e.target.closest('button'); if (!b || (e.key !== 'Enter' && e.key !== ' ')) return;
      if (e.repeat || (performance.now() - tap.t < 400 && (b !== tap.b || b.textContent !== tap.word))){ tap.t = performance.now(); e.preventDefault(); }
    }, true);

    const parts = (row) => ({ input:row.querySelector('input'), win:row.querySelector('.win'), msg:row.querySelector('.msg'), max:+row.dataset.max });
    // 欄の字を数にする。全角の数字も読む。type="number" は、選んだままホイールを回すと数が変わるので使わない
    const num = (input) => { const t = input.value.normalize('NFKC').trim(); return /^-?\d+(\.\d+)?$/.test(t) ? +t : NaN; };
    function tell(row, text, strong){ const { msg } = parts(row); msg.textContent = text || row.dataset.why; msg.classList.toggle('on', !!strong); if (strong && !pressing && document.activeElement !== buy) see(msg); }      // 押している間は画面を送らない。ボタンが指の下からずれて、押した事が消えるため

    // 数を n にする。上限と下限の間へ入れ、動いた向きへ数字を1つ分だけ送る
    function put(row, n, text){
      const { input, win, max } = parts(row), was = +row.dataset.n, now = Math.min(max, Math.max(1, n)), up = now > was ? 1 : -1;
      input.value = row.dataset.n = now; row.dataset.draft = '';
      if (now !== was && !calm.matches){
        win.querySelectorAll('.old').forEach((o) => o.remove());
        const old = document.createElement('span'); old.className = 'old'; old.textContent = was; old.setAttribute('aria-hidden', 'true'); win.append(old);
        old.animate({ transform:['none', 'translateY(' + -44 * up + 'px)'] }, { ...NOTCH, fill:'forwards' }).onfinish = () => old.remove();
        input.animate({ transform:['translateY(' + 44 * up + 'px)', 'none'] }, NOTCH);
        win.animate({ backgroundColor:['#ffd55c', '#ffd55c', 'transparent'] }, { duration:480, easing:'ease-out' });      // 変わった窓を、少しの間だけ塗る
      }
      tell(row, text, !!text); total(); if (now !== was) drop();
    }
    // かごが変わったら、在庫の確かめと取り置きをやめて、そう言う
    function drop(){
      clearTimeout(timer); ask.textContent = stage ? 'かごが変わったので、' + (stage === 'busy' ? '在庫を確かめるのをやめました' : '取り置きを外しました') + '。もう一度押してください' : ''; stage = ''; buy.textContent = '注文に進む';
    }
    // 止め棒に当たった時：1つ分の4分の1だけ動いて、押し戻される
    function knock(row, dir, text){
      const { input } = parts(row);
      if (!calm.matches) input.animate([{ transform:'none' }, { transform:'translateY(' + -11 * dir + 'px)', offset:.3, easing:'cubic-bezier(.3, 0, .4, 1)' }, { transform:'translateY(' + 2 * dir + 'px)', offset:.7 }, { transform:'none' }], { duration:240, easing:'ease-out' });
      tell(row, text, true);
    }
    function step(row, dir){
      const { max } = parts(row), n = +row.dataset.n + dir;
      if (n > max) return knock(row, 1, row.dataset.why + '。これ以上は入れられません');
      if (n < 1) return knock(row, -1, 'やめる時は「かごから出す」を押してください');
      put(row, n);
    }
    function total(){
      let sum = 0;
      rows.forEach((row) => {
        const { input, win, max } = parts(row), n = +(row.dataset.draft || row.dataset.n), price = n * row.dataset.price, live = !row.classList.contains('gone'); input.setAttribute('aria-valuenow', n); input.setAttribute('aria-valuemax', max);
        row.querySelector('.sum').textContent = yen(price); if (live) sum += price;
        win.classList.toggle('at-max', n >= max); win.classList.toggle('at-min', n <= 1);
        row.querySelector('.more').setAttribute('aria-disabled', String(n >= max)); row.querySelector('.less').setAttribute('aria-disabled', String(n <= 1));
      });
      const ship = sum && sum < 8000 ? 640 : 0;
      $('.s1').textContent = yen(sum); $('.s2').textContent = yen(ship); $('.s3').textContent = yen(sum + ship);
      return sum;
    }

    rows.forEach((row) => {
      const { input } = parts(row); row.dataset.n = input.value; tell(row);
      row.querySelector('.more').addEventListener('click', () => step(row, 1));
      row.querySelector('.less').addEventListener('click', () => step(row, -1));
      input.addEventListener('focus', () => input.select());
      input.addEventListener('keydown', (e) => { const d = { ArrowUp:1, ArrowDown:-1 }[e.key]; if (!d) return; e.preventDefault(); if (input.value !== row.dataset.n) settle(); step(row, d); });
      // 書いている途中は、金額だけを先に見せる。数が決まるのは、欄を出た時か Enter を押した時
      input.addEventListener('input', () => { const v = num(input); row.dataset.draft = Number.isInteger(v) && v >= 1 && v <= parts(row).max ? v : ''; total(); if (stage && row.dataset.draft !== row.dataset.n) drop(); });
      input.addEventListener('change', settle);
      function settle(){
        const n = Math.floor(num(input)), was = +row.dataset.n, { max } = parts(row), wrote = num(input) > 999 ? '大きすぎる数' : Math.round(num(input) * 100) / 100;
        if (Number.isNaN(n)) put(row, was, '数字で書いてください。' + was + 'に戻しました');
        else if (n > max) put(row, max, row.dataset.why.replace('です', 'なので、') + wrote + 'を' + max + 'に直しました');
        else if (n < 1) put(row, 1, '1より少なくできません。やめる時は「かごから出す」を押してください');
        else put(row, n, n === wrote ? '' : '1つずつなので、' + wrote + 'を' + n + 'に直しました');
        const now = +row.dataset.n; note = now !== was ? '数が変わりました' : n !== was || n !== wrote ? row.dataset.name + 'の数を' + now + 'に戻しました' : ''; if (note) fixed = performance.now();      // 全角の２のように、同じ数を書いただけなら、止めない
      }
    });
    root.querySelectorAll('.out').forEach((b) => b.addEventListener('click', () => {
      const row = b.closest('.row'), line = document.createElement('div'); if (row.classList.contains('gone')) return; line.className = 'undo';
      line.innerHTML = '<span></span><button type="button" class="back">元に戻す</button>'; line.firstChild.textContent = row.dataset.name + 'を、かごから出しました';
      const h = row.offsetHeight; row.append(line); row.classList.add('gone'); row.style.minHeight = h + 'px'; total(); if (row.dataset.n) drop(); line.lastChild.focus({ preventScroll:true }); see(line.lastChild); see(line.firstChild);      // 高さは変えない。下の物が動かないように
      line.lastChild.addEventListener('click', () => {                    // 出している間に在庫が減っていたら、戻す時に数を直す。焦点は行に置く（「かごから出す」に置くと、続けて押した Enter でまた出てしまう）
        line.remove(); row.classList.remove('gone'); row.style.minHeight = ''; row.tabIndex = -1; row.focus({ preventScroll:true }); see(row); if (!row.dataset.n) return; drop(); const n = +row.dataset.n, { max } = parts(row);
        put(row, n, n > max ? 'ほかの注文で残りが' + max + '個になり、' + n + '個から' + max + '個に減らしました' : '');
      });
    }));
    $('.tell').addEventListener('click', (e) => {
      const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(on));
      e.currentTarget.textContent = on ? '知らせるのをやめる' : '入ったら知らせる'; $('.sold .msg').textContent = on ? '入荷した日に、メールで知らせます' : '次の入荷は3月上旬の予定です';
    });
    // 注文の前に、もう一度在庫を確かめる（見本では、その間にバターが残り2個になる）
    const again = (what = note) => { ask.textContent = what + '。合計' + $('.s3').textContent + 'を確かめて、もう一度押してください'; if (document.activeElement === buy) see(ask); };
    buy.addEventListener('click', (e) => {
      see(ask);
      if (stage){ if (stage === 'ok') ask.textContent = 'もう取り置いています。数を直すと、取り置きは外れます'; return; }
      if (!total()){ ask.textContent = 'かごに何も入っていません'; return; }
      if (fixed > (e.detail ? down : performance.now()) - 600) return again();      // 数を書いたまま押した時や、数が直った直後は、進めずに見直してもらう
      stage = 'busy'; ask.textContent = ''; buy.textContent = '在庫を確かめています';
      timer = setTimeout(() => {
        stage = '';
        const row = rows[0], n = +row.dataset.n; row.dataset.max = 2; row.dataset.why = '残りは2個です';
        if (n > 2 && !row.classList.contains('gone')){ put(row, 2, 'ほかの注文で残りが2個になり、' + n + '個から2個に減らしました'); fixed = performance.now(); note = '数が変わりました'; again(row.dataset.name + 'が残り2個になり、数を減らしました'); }
        else{ tell(row); total(); stage = 'ok'; buy.textContent = '取り置きました'; ask.textContent = '合計' + $('.s3').textContent + 'の品を、15分のあいだ取り置きます。数を直すと、取り置きは外れます'; }
      }, 900);
    });
    total();
    return () => clearTimeout(timer);
  },
  states:[
    { t:'ふつう', note:'数字の窓の下の棒は「これより減らない」、上の棒は「これより増えない」の印です。' },
    { t:'上限で止まった', note:'数字が少し動いて押し戻され、増えない理由が下に出ます。', do:async (u) => { const b = u.$$('.more')[0]; for (let i = 0; i < 4; i++){ u.click(b); await u.wait(190); } } },
    { t:'下限で止まった', note:'1より減らそうとした時は、やめ方を伝えます。', do:async (u) => { u.click('.less'); } },
    { t:'20と書いた', note:'書いた数と、直した数の両方を言います。', do:async (u) => { const i = u.$$('.win input')[1]; u.focus(i); u.set(i, '20'); } },
    { t:'注文の前に減った', note:'だまって減らさず、どの品がいくつ減ったかを、その欄の下に書きます。', do:async (u) => { const b = u.$$('.more')[0]; u.click(b); u.click(b); await u.wait(250); u.click('.buy'); await u.wait(1000); } },
    { t:'かごから出した', note:'出した後も、同じ場所で元に戻せます。入荷の知らせは、もう一度押すとやめられます。', do:async (u) => { u.click('.tell'); u.click('.out'); } },
  ],
  from:[['motion-machines/gear', '振り子の刻み：止まる・押す・落ちる', '1回に1つ分だけ進み、止め面に当たるとぴたりと止まる']],
  recipe:[['1つ送る', '240ミリ秒、cubic-bezier(.3, .7, .3, 1)。増やすと上へ、減らすと下へ 44px。数字は26px'], ['変わった窓', '#ffd55c に塗り、480ミリ秒で消える'], ['止め棒に当たる', '11px（1つ分の4分の1）動いて、240ミリ秒で戻る'], ['ボタンと窓', '44×44px・64×44px'], ['在庫を確かめる', '0.9秒（見本の待ち時間）'], ['色', '文字と線 #33190f／合計の帯 #ffd55c／線 #dccfc8']],
  reduce:'数字をすべらせず、その場で替えます。止まった時は、止め棒と文だけで伝えます。',
  prompt:`お菓子の材料の通販の「かご」に、数を直す欄を作ってください。HTML・CSS・JavaScriptだけで作ります。
【部品】減らすボタン・数の窓・増やすボタンを横につなげる。44×44px、64×44px、44×44px。窓には数字を直接書ける。下に、残りの数を書く場所を2行分とっておく。
【動き】1回押すと、26pxの数字が0.24秒でちょうど1つ分（44px）だけ送られ、窓が黄色（#ffd55c）に塗られて0.48秒で消える。増やすと上へ、減らすと下へ。上限では、窓の上のふちに太い棒を出し、数字は11pxだけ動いて0.24秒で押し戻す。下限では、下のふちに棒を出す。
【状態】上限は「残りは4個です。これ以上は入れられません」、下限は「やめる時は「かごから出す」を押してください」。20と書かれたら上限の数に直し、「お1人5袋までなので、20を5に直しました」と両方の数を言う。数字でない時は「数字で書いてください。2に戻しました」、小数は「1つずつなので、1.5を1に直しました」、0の時は「1より少なくできません。やめる時は「かごから出す」を押してください」。全角の数字も読む。売り切れは「入ったら知らせる」に替え、押したら「入荷した日に、メールで知らせます」と書く。「注文に進む」を押すと「在庫を確かめています」、終わったら「取り置きました」に替え、「合計4,360円の品を、15分のあいだ取り置きます。数を直すと、取り置きは外れます」と書く。もう一度押されたら「もう取り置いています。数を直すと、取り置きは外れます」。何も無ければ「かごに何も入っていません」。注文の前に在庫が減っていたら「ほかの注文で残りが2個になり、3個から2個に減らしました」のように、いくつからいくつに減らしたかを書く。
【使いやすさ】矢印キーの上下でも同じに動かす。上限でもボタンは押せるままにして、押したら理由を出す（aria-disabled）。書いている間も金額を直す。書いたまま「注文に進む」を押されて数が変わったら、進めずに「数が変わりました。合計7,720円を確かめて、もう一度押してください」と書く。元の数に戻した時は「強力粉の数を2に戻しました」と書き、同じ数を書いただけの時は、そのまま進める。欄の数は、ホイールでは変えない。出した品は、同じ場所で元に戻せる。戻した後の焦点は、「かごから出す」ではなく、その品の行に置く。戻す時も、在庫の上限をこえないように直す。出したら「発酵バターを、かごから出しました」と書く。在庫を確かめている間や取り置いた後にかごが変わったら「かごが変わったので、取り置きを外しました。もう一度押してください」のように、やめたことを書く。続けて押した2打目で、入れかわったボタンを押さない。
【動きを減らす設定】数字はすぐ替え、棒と文だけで伝える。
【中身】見出し「かご」の横に「黒い棒は、そこで止まる印です」と書く。発酵バター（無塩）450g・1,480円・残り4個（はじめは1個）、北国の強力粉 2.5kg・1,120円・お1人5袋まで（はじめは2袋）、バニラビーンズ 2本入り・1,780円・売り切れ（次の入荷は3月上旬の予定）。下の帯に小計・送料・合計と「注文に進む」。送料は640円、小計が8,000円からは無料。注文に進むと0.9秒で在庫を確かめ、その間にバターは残り2個に減る。
【色】文字と線 #33190f、品の絵の台と下の帯 #ffd55c、品の絵は線だけで描く。地は白。`,
});

IT.send = US.item({
  cls:'um-send', name:'送信ボタン（送る・届いた・送り直す）', en:'Submit button with states', tags:['ボタン', '送信', '失敗'],
  desc:'保育園へ、朝の欠席を知らせる画面です。<b>ボタンの字が「園に送る」から「送っています」「届きました」へ、同じ大きさのまま入れ替わります。</b>下を流れる短い札は、送っている物です。届くと、その札がボタンいっぱいに広がり、失敗すると、その場で止まって先の道が途切れます。何回押しても、届くのは1通です。送っている間に書き直した時は、その分がまだ届いていないと伝えます。',
  html:`
    <div class="box">
      <form class="form" novalidate>
        <h2 class="ttl">きょうの連絡</h2>
        <p class="day">3月9日（火）　ひよこ組　そうた</p>
        <fieldset class="kind"><legend>連絡の種類</legend><div class="seg">
          <label><input type="radio" name="um-send-kind" value="休みます" checked>休む</label><label><input type="radio" name="um-send-kind" value="遅れます">遅れる</label><label><input type="radio" name="um-send-kind" value="早く帰ります">早く帰る</label></div></fieldset>
        <label class="lb" for="um-send-text">ようす</label>
        <textarea id="um-send-text" rows="3" aria-describedby="um-send-msg">夜から37.8度の熱があります。食欲はあります。</textarea>
        <button type="submit" class="go"><i class="fill"></i>
          <span class="tx"><span data-s="ready">園に送る</span><span data-s="busy">送っています</span><span data-s="done"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9"/></svg>届きました</span><span data-s="fail">もう一度送る</span></span><i class="road"><i class="load"></i></i></button>
        <p class="msg" id="um-send-msg" role="status"></p>
      </form>
      <section class="log" aria-labelledby="um-send-log"><h3 id="um-send-log">園に届いた連絡</h3><p class="none">まだありません</p><ol></ol></section>
      <fieldset class="net"><legend>見本の通信</legend><label><input type="radio" name="um-send-net" checked>つながっている</label><label><input type="radio" name="um-send-net" class="cut">切れている</label></fieldset>
    </div>`,
  css:`
    .um-send{
      --base:#ffd9cb;      /* 画面の地 */
      --ink:#2a2838;       /* 文字とボタン */
      --ok:#1b6a45; --bad:#a3142c; --focus:#0b5cad;
      --r:4px; --nose:28px;      /* 角。送る物だけ、進む向き（右）のはしを丸くする */
      --pass:240ms;        /* 字が入れ替わる長さ */
      color:var(--ink); background:var(--base);
    }
    .um-send :is(button, textarea){ font:inherit; color:inherit; }
    .um-send .box{ display:grid; grid-template-columns:minmax(0, 1fr) 316px; }
    .um-send .form{ padding:28px 40px 8px 32px; }
    .um-send .ttl{ margin:0; font-size:26px; font-weight:700; line-height:1.35; }
    .um-send .day{ margin:2px 0 16px; font-size:15px; }
    .um-send fieldset{ min-width:0; margin:0; padding:0; border:0; }
    .um-send .seg{ display:grid; grid-template-columns:repeat(3, 1fr); border-radius:var(--r); background:#fff; }
    .um-send .kind legend, .um-send .lb{ display:block; padding:0; margin:0 0 4px; font-size:15px; font-weight:700; }
    .um-send .kind label{ position:relative; display:grid; place-items:center; min-height:48px; border-radius:var(--r) 24px 24px var(--r); font-weight:700; cursor:pointer; }
    .um-send .kind input{ position:absolute; inset:0; margin:0; opacity:0; cursor:pointer; }
    .um-send .kind label:has(:checked){ background:var(--ink); color:#fff; }
    .um-send .lb{ margin-top:16px; }
    .um-send textarea{ display:block; width:100%; margin:0; padding:12px 16px; border:2px solid transparent; border-radius:var(--r); background:#fff; line-height:1.6; word-break:auto-phrase; resize:vertical; }
    .um-send textarea[aria-invalid=true]{ border-color:var(--bad); }
    /* 字を全部同じ場所に重ねるので、幅はいちばん長い字で決まり、途中で変わらない */
    .um-send .go{ position:relative; display:block; margin-top:16px; min-height:60px; padding:0 36px; border:0; border-radius:var(--r) var(--nose) var(--nose) var(--r); background:var(--ink); color:#fff; font-size:18px; font-weight:700; cursor:pointer; overflow:hidden; }
    .um-send .go:hover{ background:#3f3c55; } .um-send .go:active .tx{ transform:translateY(1px); }
    .um-send .go[aria-disabled=true]{ cursor:default; }
    .um-send .tx{ position:relative; display:grid; height:32px; line-height:32px; overflow:clip; }
    .um-send .tx span{ grid-area:1 / 1; display:flex; align-items:center; justify-content:center; gap:8px; white-space:nowrap; visibility:hidden; transform:translateY(100%); transition:transform var(--pass) cubic-bezier(.3, .7, .2, 1), visibility 0s var(--pass); }
    .um-send .tx .was{ transform:translateY(-100%); }
    .um-send .tx .on{ visibility:visible; transform:none; transition:transform var(--pass) cubic-bezier(.3, .7, .2, 1), visibility 0s; }
    .um-send .go svg{ width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:3; stroke-linecap:round; stroke-linejoin:round; }
    /* 送っている物。送る間だけ右へ流れ、失敗したらその場で止まる */
    .um-send .road{ position:absolute; left:24px; right:24px; bottom:5px; height:8px; border-radius:2px; background:linear-gradient(rgb(255 255 255 / .45), rgb(255 255 255 / .45)) 0 100% / 100% 1px no-repeat; overflow:hidden; opacity:0; }
    .um-send :is(.busy, .fail) .road{ opacity:1; }
    .um-send .load{ display:block; width:30%; height:100%; border-radius:2px 4px 4px 2px; background:#fff; transform:translateX(-100%); }
    .um-send :is(.busy, .fail) .load{ animation:um-send-load 1.2s linear infinite; }
    /* 失敗：札は止まって赤みがかり、その先の道が点々に途切れる。止まった絵でも、送っている時と見分けがつく */
    .um-send .fail .load{ background:#ff9f8f; animation-play-state:paused; }
    .um-send .fail .road{ background:repeating-linear-gradient(90deg, rgb(255 255 255 / .7) 0 4px, transparent 4px 12px) 0 100% / 100% 2px no-repeat; }
    @keyframes um-send-load{ to{ transform:translateX(334%); } }
    /* 届いたら、流れていた札が、その場からボタンいっぱいに広がる（広がり始めの場所は、JavaScript で測る） */
    .um-send .fill{ position:absolute; inset:0; background:var(--ok); clip-path:inset(100% 0 0 0); }
    .um-send .done .fill{ clip-path:inset(0); }
    .um-send .msg{ min-height:52px; margin:8px 0 0; font-size:15px; line-height:1.7; word-break:auto-phrase; }
    .um-send .msg.ng{ color:var(--bad); font-weight:700; }
    .um-send .log{ padding:36px 32px 24px 24px; background:#fbc3ae; }
    .um-send .log h3{ margin:0 0 8px; font-size:15px; font-weight:700; line-height:1.7; }
    .um-send ol{ list-style:none; margin:0; padding:0; }
    .um-send li{ margin-bottom:8px; padding:12px 24px 12px 16px; border-radius:var(--r) var(--nose) var(--nose) var(--r); background:#fff; animation:um-send-in .28s cubic-bezier(.2, .8, .3, 1) backwards; }
    @keyframes um-send-in{ from{ opacity:0; transform:translateX(-24px); } }
    .um-send li b{ display:block; } .um-send li p{ margin:0; font-size:15px; white-space:pre-line; word-break:auto-phrase; overflow-wrap:anywhere; } .um-send li small{ font-size:13px; font-variant-numeric:tabular-nums; }
    .um-send .none{ margin:0; font-size:15px; }
    .um-send .net{ grid-column:1 / -1; display:flex; flex-wrap:wrap; align-items:center; gap:0 20px; padding:6px 32px; border-top:1px solid rgb(42 40 56 / .3); font-size:14px; }
    .um-send .net legend{ float:left; padding:0; } .um-send .net label{ display:flex; align-items:center; gap:8px; min-height:44px; cursor:pointer; } .um-send .net input{ width:18px; height:18px; margin:0; accent-color:var(--ink); }
    .um-send :is(button, textarea, .net input):focus-visible, .um-send .kind label:has(:focus-visible){ outline:3px solid var(--focus); outline-offset:2px; }
    @container (max-width:680px){
      .um-send .box{ grid-template-columns:minmax(0, 1fr); } .um-send .form{ padding:20px 16px 8px; }
      .um-send .ttl{ font-size:23px; } .um-send .go{ width:100%; }
      .um-send .log{ padding:16px; } .um-send .net{ padding:6px 16px; } .um-send .net legend{ width:100%; }
    }
    @media (prefers-reduced-motion:reduce){
      .um-send .tx span{ transition:none; } .um-send li{ animation:none; }
      .um-send :is(.busy, .fail) .load{ width:50%; transform:none; animation:none; }   /* 流さず、札を半分まで出しておく */
    }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), form = $('.form'), go = $('.go'), text = $('textarea'), msg = $('.msg'), list = $('.log ol'), cut = $('.cut'), calm = matchMedia('(prefers-reduced-motion:reduce)');
    let state = '', timer = 0, sent = 0, last = '', note = '';      // 今の様子・待ち時間・送った数・届いた中身・届いた時の文

    function show(s, words = '', bad = false){
      if (s === 'done' && state === 'busy' && !calm.matches){              // 札の今の場所から、ボタンいっぱいに広げる
        const a = $('.load').getBoundingClientRect(), b = go.getBoundingClientRect(), in_ = (v) => Math.max(0, Math.round(v)) + 'px';
        $('.fill').animate({ clipPath:[`inset(${in_(a.top - b.top)} ${in_(b.right - a.right)} ${in_(b.bottom - a.bottom)} ${in_(a.left - b.left)} round 4px)`, 'inset(0 0 0 0 round 0px)'] }, { duration:360, easing:'cubic-bezier(.4, 0, .1, 1)' });
      }
      go.querySelectorAll('.tx span').forEach((x) => { x.classList.toggle('was', x.dataset.s === state); x.classList.toggle('on', x.dataset.s === s); });
      state = s; go.className = 'go ' + s; go.setAttribute('aria-disabled', String(s === 'busy' || s === 'done'));
      msg.textContent = words; msg.classList.toggle('ng', bad);
    }
    // 本番では、ここを fetch に替える。同じ連絡には同じ番号を付けておくと、送り直しても園では1通にまとめられる
    const post = (data) => new Promise((ok, ng) => { timer = setTimeout(() => cut.checked ? ng(new Error('offline')) : ok(data), 1800); });

    const read = () => ({ kind:form.querySelector('.kind :checked').value, text:text.value.trim() });

    form.addEventListener('submit', async (e) => {
      e.preventDefault(); msg.scrollIntoView({ block:'nearest' });         // 結果の文が出る所を、先に画面の中へ入れておく
      if (state === 'busy') return;                                    // 送っている間に押しても、2通目は出さない
      if (state === 'done'){ msg.textContent = note + '直して送る時は、上を書きかえてください。'; return; }
      if (!text.value.trim()){ text.setAttribute('aria-invalid', 'true'); show(state, 'ようすを書いてください。例：37.8度の熱があります', true); text.focus(); return; }
      const data = read(); show('busy');
      try{
        await post(data); const min = 12 + sent * 2, time = 8 + Math.floor(min / 60) + '時' + min % 60 + '分'; sent++; last = JSON.stringify(data); note = time + 'に届きました。';
        const li = document.createElement('li'); li.innerHTML = '<b></b><p></p><small></small>';
        li.children[0].textContent = data.kind; li.children[1].textContent = data.text; li.children[2].textContent = time + (sent > 1 ? '（直した連絡）' : '');
        list.prepend(li); $('.none').hidden = true;
        // 送っている間に書きかえていたら、「届きました」とは言わず、もう一度送れる形にする
        const next = read(); if (JSON.stringify(next) !== last) return show('ready', time + 'に届いたのは、直す前の分です。もう一度送ってください。', true);
        show('done', note + '先生が読むと、お知らせが出ます。');
      }catch{ show('fail', '電波が切れていて、まだ届いていません。書いた物は残っています。', true); }
    });
    // 書きかえたら、また送れる形に戻す。届いた中身と同じに戻したら、「届きました」に戻す（同じ物を2通送らない）
    form.addEventListener('input', () => { text.removeAttribute('aria-invalid'); const same = JSON.stringify(read()) === last; if (state === 'busy') return;
      if (state === 'fail' && !same) return show('fail', 'まだ届いていません。直した分を、もう一度送れます。');      // 赤い文は消し、届いていない事だけ残す
      same ? show('done', note + '先生が読むと、お知らせが出ます。') : show('ready'); });
    show('ready');
    return () => clearTimeout(timer);
  },
  states:[
    { t:'送る前', note:'下の「見本の通信」を「切れている」にすると、失敗を試せます。' },
    { t:'送っています', note:'字だけが入れ替わり、下を短い札が流れます。ボタンの大きさと場所は変わりません。', do:async (u) => { u.click('.go'); await u.wait(500); u.$('.load').getAnimations().forEach((a) => a.pause()); } },
    { t:'届いた', note:'ボタンの下の文に、届いた時刻と、次に起きることを書きます。', do:async (u) => { u.click('.go'); await u.wait(2100); } },
    { t:'届かなかった', note:'書いた物を残したまま、同じボタンが「もう一度送る」に替わります。', do:async (u) => { u.check('.cut'); u.click('.go'); await u.wait(2100); } },
    { t:'送る間に書き直した', note:'届いたのは、書き直す前の分です。右の「園に届いた連絡」と見くらべられます。', do:async (u) => { u.click('.go'); await u.wait(600); u.set('textarea', '熱が38.9度に上がりました。病院へ行きます。'); await u.wait(1500); } },
    { t:'3回続けて押した', note:'続けて押しても、園に届くのは1通です。', do:async (u) => { u.click('.go'); await u.wait(120); u.click('.go'); await u.wait(120); u.click('.go'); await u.wait(1900); } },
    { t:'書かずに押した', note:'送る前に、何を書けばよいかを例つきで伝えます。', do:async (u) => { u.set('textarea', ''); u.click('.go'); } },
  ],
  from:[['motion-machines/factory', '2台のロボットの受け渡し', '前の字と次の字が同じ速さで並んで動く間に入れ替わり、ボタンが空になる瞬間が無い']],
  recipe:[['字の入れ替え', '240ミリ秒、cubic-bezier(.3, .7, .2, 1)。前の字は上へ、次の字は下から'], ['送っている札', '高さ8px、長さは道の30%。1.2秒で左から右へ。失敗したら止まり、#ff9f8f に替わって、先の道が点々になる'], ['届いた時', '札のあった場所から、緑が360ミリ秒でボタンいっぱいに広がる'], ['見本の待ち時間', '1.8秒'], ['ボタン', '高さ60px。幅は、いちばん長い字に合わせて固定'], ['角', '4px。送る物（ボタン・選んだ種類・届いた連絡）だけ、進む向きの右はしを24〜28pxで丸くする'], ['色', '地 #ffd9cb／文字とボタン #2a2838／届いた #1b6a45／届かない #a3142c']],
  reduce:'字はすべらせずに、その場で替えます。送っている間は、札を流さず、半分まで出したままにします。',
  prompt:`保育園に欠席を知らせる画面の、送信ボタンを作ってください。HTML・CSS・JavaScriptだけで作ります。
【組み方】左に「連絡の種類」（休む・遅れる・早く帰る）と「ようす」の欄、その下に送信ボタン。右に「園に届いた連絡」の一覧。ボタンは「園に送る」「送っています」「届きました」「もう一度送る」の4つの字を同じ場所に重ね、幅が途中で変わらない。高さ60px。角は4pxで、送る物（ボタン・選んだ種類・届いた連絡の札）だけ、進む向きの右はしを28pxで丸くする。
【動き】押すと、前の字が上へ、次の字が下から、0.24秒で同時に入れ替わる。送っている間は、字の下を短い札（高さ8px）が1.2秒で左から右へ流れる。届いたら、札のあった場所から、緑（#1b6a45）が0.36秒でボタンいっぱいに広がる。失敗したら、札が止まって赤みがかり、先の道が点々に途切れる。
【状態】送っている間と届いた後は、押しても2通目を送らない（aria-disabled）。届いたら「8時12分に届きました。先生が読むと、お知らせが出ます。」と書く。送っている間に書き直されたら「届いたのは、直す前の分です」と言い、もう一度送れる形にする。失敗したら「電波が切れていて、まだ届いていません。書いた物は残っています。」と書き、同じボタンで送り直せる。書き直したら赤い文は消し、まだ届いていない事だけ残す。何も書いていない時は「ようすを書いてください。例：37.8度の熱があります」と伝えて欄へ移る。
【使いやすさ】結果の文は role="status" で読み上げる。文の場所は先に空けておく。
続けて押しても1通だけ送る。書きかえた物を、届いた中身と同じに戻したら「届きました」に戻す。
【動きを減らす設定】字はすぐ替え、札は流さずに出したままにする。
【中身】「きょうの連絡」、3月9日（火） ひよこ組 そうた。「ようす」には、はじめから「夜から37.8度の熱があります。食欲はあります。」と入れておく。いちばん下に、失敗を試すための「見本の通信」（つながっている・切れている）。一覧は、はじめ「まだありません」。送る間は1.8秒。
【色】地 #ffd9cb、右の一覧の地 #fbc3ae、文字とボタン #2a2838、欄は白、届かない時の文 #a3142c。`,
});

IT.import = US.item({
  cls:'um-import', name:'ファイルをまとめて取り込む一覧', en:'Batch upload queue', tags:['取り込み', '進み具合', 'やり直し'],
  desc:'橋の工事の写真を、台帳へまとめて入れる所です。上の枠が、1件ずつの行き先です。<b>1件が終わると黄色い札が自分の枠へ入り、0.2秒あけて次が動き出します。</b>枠が塗られるのは、札が着いた時です。1件が失敗しても列は止まりません。止めた物も切れた物も、続きから送るか、外すかを選べます。',
  html:`
    <div class="box">
      <div class="head"><h3>工事写真を台帳に入れる</h3><p>北川橋 補修工事　2027年2月分</p><p class="key">黄色い枠は、台帳に入った分です</p></div>
      <ol class="slots" aria-hidden="true"></ol>
      <div class="bar"><p class="sum" tabindex="-1">まだ選んでいません</p>
        <label class="pick">写真を選ぶ<input type="file" multiple accept="image/*,video/*"></label><button type="button" class="all" hidden></button></div>
      <div class="none"><p>写真をここへ落とすか、「写真を選ぶ」を押してください。</p><p class="lim">1件200MBまで。写真（jpg・png・heic・webp・gif）と動画（mp4・mov）</p><button type="button" class="demo">見本の6件を入れる</button></div>
      <ul class="list"></ul>
      <p class="say" role="status"></p>
    </div>`,
  css:`
    .um-import{
      --mark:#ffcb05;      /* 進んだ分と、枠に入った札 */
      --ink:#17191c; --base:#e9ebec; --line:#b9bfc3; --sub:#4d555b; --bad:#b01212; --focus:#0a5fd0;
      --fly:420ms;         /* 札が枠へ入る長さ */
      color:var(--ink); background:var(--base); font-variant-numeric:tabular-nums;
    }
    .um-import .head{ display:grid; grid-template-columns:auto 1fr auto; align-items:baseline; gap:0 20px; padding:18px 24px 12px; background:var(--ink); color:#fff; }
    .um-import h3{ margin:0; font-size:20px; font-weight:700; line-height:1.5; } .um-import .head p{ margin:0; font-size:14px; }
    /* 件数が少ない間は、横いっぱいに広げる。入りきらなければ次の行へ折り返す */
    .um-import .slots{ display:grid; grid-template-columns:repeat(auto-fit, minmax(28px, 1fr)); gap:4px; margin:0; padding:0 24px 16px; background:var(--ink); color:#fff; list-style:none; }
    /* 下の方の1行だけを続けた時は、行き先の枠を画面の上に貼り付ける。札が入るのが見えるように */
    .um-import .slots.stay{ position:sticky; top:calc(var(--lid, 0px) + 10px); z-index:1; box-shadow:0 -10px var(--ink); } .um-import :is(.bar, .list li, .list button){ scroll-margin-top:calc(var(--up, 0px) + 14px); }
    .um-import .slots li{ position:relative; height:36px; min-width:0; border:2px solid #6b7278; font-size:14px; font-weight:700; line-height:32px; text-align:center; }
    .um-import .slots:empty::before{ content:""; grid-column:1 / -1; height:32px; border:2px dashed #6b7278; }
    .um-import .slots .run{ border-color:var(--mark); }
    .um-import .slots .done{ border-color:var(--mark); background:var(--mark); color:var(--ink); }
    .um-import .slots :is(.fail, .bad){ border-color:#fff; } .um-import .slots :is(.fail, .bad)::after{ content:"！"; }
    /* 25件からは、番号をやめて細かい升目にする。入らなかった分は、白い升で見分ける */
    .um-import .many .slots{ grid-template-columns:repeat(auto-fill, minmax(12px, 1fr)); gap:2px; } .um-import .many .slots li{ height:12px; border-width:1px; font-size:0; } .um-import .many .slots :is(.fail, .bad){ background:#fff; } .um-import .many .slots .run{ border-width:3px; }
    .um-import .many .list li{ --no:28px; }
    .um-import .bar{ display:flex; flex-wrap:wrap; align-items:center; gap:8px; padding:10px 24px; border-bottom:2px solid var(--ink); }
    .um-import .sum{ flex:1 1 280px; margin:0; font-weight:700; }
    .um-import .pick, .um-import .all, .um-import .demo, .um-import .act{ position:relative; display:inline-grid; place-items:center; min-height:44px; padding:0 18px; border:2px solid var(--ink); border-radius:2px; background:transparent; font-size:15px; font-weight:700; white-space:nowrap; cursor:pointer; }
    .um-import .all, .um-import .demo{ background:var(--ink); color:#fff; }
    .um-import :is(.pick, .act):hover{ background:#fff; } .um-import :is(.all, .demo):hover{ background:#3a4046; }
    .um-import .pick input{ position:absolute; inset:0; width:100%; opacity:0; font-size:0; cursor:pointer; }
    .um-import .list{ margin:0; padding:0 24px 12px; list-style:none; }
    .um-import .list li{ display:grid; grid-template-columns:var(--no, 28px) minmax(0, 1fr) 200px 168px 96px 44px; align-items:center; gap:0 12px; min-height:56px; border-bottom:1px solid var(--line); }
    .um-import .no{ font-weight:700; } .um-import .nm b{ display:block; font-size:15px; line-height:1.4; overflow-wrap:anywhere; } .um-import .nm small{ font-size:13px; line-height:1.4; color:var(--sub); }
    .um-import .tr{ height:10px; background:#c9ced1; } .um-import .tr i{ display:block; height:100%; background:var(--mark); box-shadow:inset 0 0 0 1px rgb(23 25 28 / .55); transform-origin:left; transform:scaleX(var(--p, 0)); transition:transform .1s linear; }
    .um-import .st{ font-size:14px; line-height:1.5; }
    .um-import .act{ min-height:44px; padding:0 8px; border-width:1px; font-size:14px; }
    .um-import .out{ grid-column:-2; min-height:44px; padding:0; border:0; background:none; font-size:14px; text-decoration:underline; text-underline-offset:4px; cursor:pointer; } .um-import .out:hover{ background:#fff; }
    .um-import li.stop .tr i{ background:repeating-linear-gradient(-45deg, var(--mark) 0 6px, #fff 6px 10px); }   /* 止めた分は、しま模様 */
    .um-import .list .done .tr{ visibility:hidden; } .um-import li.done .out{ display:none; }
    .um-import .list :is(.fail, .bad) .st{ color:var(--bad); font-weight:700; }
    .um-import .list .bad .tr{ display:none; } .um-import .list .bad .st{ grid-column:3 / 6; word-break:auto-phrase; }
    .um-import .none{ display:grid; justify-items:center; align-content:center; gap:4px; min-height:300px; margin:16px 24px 24px; padding:16px; border:2px dashed #7b848a; text-align:center; }
    .um-import .none p{ margin:0; word-break:auto-phrase; } .um-import .lim{ font-size:14px; color:var(--sub); } .um-import .demo{ margin-top:16px; }
    .um-import .over .none{ border-style:solid; border-color:var(--ink); background:#fff; } .um-import .over .bar{ background:#fff; }
    .um-import .fly{ position:absolute; z-index:2; left:0; top:0; background:var(--mark); transform-origin:0 0; pointer-events:none; }
    .um-import .say{ position:absolute; width:1px; height:1px; white-space:nowrap; margin:0; overflow:hidden; clip-path:inset(50%); }
    .um-import :is(.list li, .sum):focus{ outline:none; } .um-import :is(button, .list li, .sum):focus-visible, .um-import .pick:has(:focus-visible){ outline:3px solid var(--focus); outline-offset:2px; }
    .um-import .box{ position:relative; } .um-import [hidden]{ display:none; }
    @container (max-width:760px){
      .um-import .head{ grid-template-columns:1fr; padding:14px 16px 12px; } .um-import .slots{ padding:0 16px 14px; } .um-import .bar{ padding:10px 16px; } .um-import .bar .pick, .um-import .bar .all{ flex:1 1 auto; padding:0 8px; }
      .um-import .list{ padding:0 16px 8px; } .um-import .none{ margin:16px; }
      .um-import .list li{ grid-template:minmax(21px, auto) 10px minmax(44px, auto) / var(--no, 18px) minmax(0, 1fr) 76px 44px; gap:4px 10px; padding:10px 0 6px; transition:grid-template-rows .2s; }
      .um-import .list li.done{ grid-template-rows:minmax(21px, auto) 21px 0; }      /* すんだ行は、次が始まるまでの0.2秒で縮める。押している途中のボタンは動かない */
      .um-import .no, .um-import .nm{ line-height:21px; } .um-import .no{ align-self:start; } .um-import .nm{ grid-column:2 / -1; } .um-import .nm b{ display:inline; margin-right:8px; }
      .um-import .tr{ grid-area:2 / 2 / 3 / -1; } .um-import .st{ grid-area:3 / 2; } .um-import .list .done .st{ grid-column:2 / 4; } .um-import .list .wait .st{ word-break:auto-phrase; } .um-import .list .run .st{ word-break:keep-all; overflow-wrap:anywhere; } .um-import .list .bad .st{ grid-area:2 / 2 / 4 / 4; } .um-import .list .done .st{ grid-row:2; } .um-import .act{ grid-area:3 / 3; } .um-import .out{ grid-area:3 / 4; }
    }
    @media (prefers-reduced-motion:reduce){ .um-import .tr i, .um-import .list li{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), box = $('.box'), list = $('.list'), slots = $('.slots'), sum = $('.sum'), all = $('.all'), none = $('.none'), say = $('.say');
    const calm = matchMedia('(prefers-reduced-motion:reduce)'), MAX = 200, GAP = 200;     // 1件の上限（MB）・次を始めるまでの間（ミリ秒）
    const DEMO = [['01_着工前_全景.jpg', 8.2], ['02_足場_北側.jpg', 7.6], ['03_ひび割れ_P2橋脚.jpg', 9.1, .58], ['04_断面修復_完了.jpg', 6.8], ['05_コンクリート打設.mp4', 1240], ['06_検査_立ち会い.jpg', 7.3]];
    const KIND = /\.(jpe?g|png|hei[cf]|webp|gif|mp4|mov)$/i, FIRST = 40;      // 受けつける形式・台帳にもう入っている枚数
    let jobs = [], turned = 0, rest = 0, page = FIRST, last = performance.now();

    // 続けて押した2打目が、字の替わったボタンや、同じ所に出た別のボタンを押さないようにする（最後に押してから0.4秒）。押している間に字が替わったボタンも、見ていた字と違うので受けない
    let tap = {}, hit = {};
    const twice = (e) => { const b = e.target.closest('button'); return performance.now() - tap.t < 400 && (b === tap.b ? !!b && b.textContent !== tap.word : !!e.detail && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8); };
    root.addEventListener('mousedown', (e) => { if (twice(e)) e.preventDefault(); }, true);      // 焦点も動かさない
    root.addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); hit = { b, word:b?.textContent }; }, true);
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (twice(e) || (e.detail && b && b === hit.b && b.textContent !== hit.word)){ tap.t = performance.now(); e.preventDefault(); return e.stopPropagation(); }
      tap = { b, t:performance.now(), x:e.clientX, y:e.clientY, word:b?.textContent };
    }, true);
    root.addEventListener('keydown', (e) => {                // 押しっぱなしの Enter と、焦点が移った先のボタンへ続けて押した Enter も受けない
      if (e.key === 'Tab') tap = {}; const b = e.target.closest('button'); if (!b || (e.key !== 'Enter' && e.key !== ' ')) return;
      if (e.repeat || (performance.now() - tap.t < 400 && (b !== tap.b || b.textContent !== tap.word))){ tap.t = performance.now(); e.preventDefault(); }
    }, true);

    const size = (mb) => !mb ? '0KB' : mb < 1 ? Math.max(1, Math.round(mb * 1000)) + 'KB' : mb >= 1000 ? (mb / 1000).toFixed(1) + 'GB' : mb.toFixed(1) + 'MB';
    const pct = (j) => Math.floor(j.p * 100 + .001) + '%', left = (j) => (1 - j.p) * (700 + j.mb * 60) / 1000;      // 進んだ割合・残りの秒
    // j.s（今の様子）ごとの、文とボタンの字
    const WORD = {
      wait:(j) => j.p ? pct(j) + 'の続きから' : '順番を待っています',
      run:(j) => pct(j) + '　あと' + Math.ceil(left(j)) + '秒', stop:(j) => j.p ? pct(j) + 'で止めた' : '止めています',
      fail:(j) => pct(j) + 'で通信が切れた', bad:(j) => j.why, done:(j) => '台帳の' + j.page + '枚目に入った',
    };
    const ACT = { wait:'止める', run:'止める', stop:'続ける', fail:'やり直す' };      // 順番待ちの行にも、同じ所にボタンを残す。続けて押しても、隣の「外す」に当たらないように

    const see = (e) => e.scrollIntoView({ block:'nearest' });      // 画面の外にある時だけ、見える所まで送る
    // 止める印は、1件ずつに付ける。全部止めた後に1件だけ続けても、ほかの行は止まったままになる
    const has = (...s) => jobs.some((j) => s.includes(j.s)), halted = () => has('stop') && !has('run', 'wait');
    function add(files){
      if (!files.length) return;
      const s = halted() ? 'stop' : 'wait'; stay(false);
      files.forEach(([name, mb, cut]) => {
        const j = { name, mb, cut, p:0, s, li:document.createElement('li'), slot:document.createElement('li') }; j.li.tabIndex = -1;      // ボタンが消えた時に、焦点を置いておける行
        if (mb > MAX){ j.s = 'bad'; j.why = MAX + 'MBまでです。短く切ってください'; }
        else if (!KIND.test(name)){ j.s = 'bad'; j.why = '使えるのは、jpg・png・heic・webp・gif・mp4・mov です'; }
        else if (!mb){ j.s = 'bad'; j.why = '中身がありません（0KB）'; }
        j.li.innerHTML = '<span class="no"></span><div class="nm"><b></b><small></small></div><div class="tr"><i></i></div>'
          + '<span class="st"></span><button type="button" class="act"></button><button type="button" class="out">外す</button>';
        j.li.querySelector('b').textContent = name; j.li.querySelector('small').textContent = size(mb);
        j.li.querySelector('.act').addEventListener('click', () => act(j)); const x = j.li.querySelector('.out'); x.addEventListener('click', () => out(j)); x.setAttribute('aria-label', name + 'を外す');
        jobs.push(j); list.append(j.li); slots.append(j.slot);
      });
      land(); draw(); say.textContent = files.length + '件を加えました';
    }
    // 枠を貼り付けるか、外すか。画面の上に固定した帯がある時は、その高さを html の scroll-padding-top に書いておく
    function stay(on){
      box.style.setProperty('--lid', (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 'px');
      box.style.setProperty('--up', (on ? slots.offsetHeight : 0) + 'px'); slots.classList.toggle('stay', on);
    }
    const top = () => { stay(false); see(slots); see($('.bar')); };      // 上のボタンを押した後は、枠と、合計の文を見せる
    function act(j){
      j.s = j.s === 'run' || j.s === 'wait' ? 'stop' : 'wait'; draw();      // 続きから。止まった所は j.p に残っている
      if (j.s === 'wait'){ stay(slots.offsetHeight < 150); see(j.li); }      // 枠が何段にもなる時は、貼り付けない
    }
    function out(j){
      const k = jobs.indexOf(j), next = jobs[k + 1] || jobs[k - 1]; if (k < 0) return; jobs.splice(k, 1); j.li.remove(); j.slot.remove(); land(); draw(); say.textContent = j.name + 'を外しました';
      const to = next ? next.li : $('.pick input'); to.focus({ preventScroll:true }); see(to);      // 次の行そのものへ。「外す」に置くと、続けて押した Enter で次々に外れる
    }
    const land = () => { jobs.forEach((j) => { j.fly = false; }); box.querySelectorAll('.fly').forEach((f) => f.remove()); };      // 枠の数が変わる時は、飛んでいる札をすぐ収める
    // 終わったら、札が一覧から自分の枠へ入る。枠は、札が着いてから塗る（j.fly の間は、次の1件が始まっても塗らない）
    function finish(j){
      j.p = 1; j.s = 'done'; j.page = ++page; say.textContent = j.name + 'を台帳に入れました';
      const B = box.getBoundingClientRect(), a = j.li.querySelector('.tr').getBoundingClientRect(), b = j.slot.getBoundingClientRect(); if (calm.matches || a.top - b.bottom > innerHeight) return draw(true);      // 件数が多くて、枠が遠すぎる時も飛ばさない
      const f = document.createElement('i');
      f.className = 'fly'; f.style.width = b.width + 'px'; f.style.height = b.height + 'px'; box.append(f); j.fly = true; draw(true);
      const from = `translate(${a.left - B.left}px, ${a.top - B.top}px) scale(${a.width / b.width}, ${a.height / b.height})`, to = `translate(${b.left - B.left}px, ${b.top - B.top}px)`;
      f.animate({ transform:[from, to] }, { duration:420, easing:'cubic-bezier(.45, 0, .2, 1)' }).onfinish = () => { f.remove(); j.fly = false; j.slot.className = j.s; };
    }
    const put = (e, t) => { if (e.textContent !== t) e.textContent = t; };      // 件数が多くても重くならないように、変わった字だけを書きかえる
    function draw(auto){
      const n = (s) => jobs.filter((j) => j.s === s).length, done = n('done'), live = n('run') + n('wait'), at = list.querySelector(':focus');
      const sec = jobs.filter((j) => j.s === 'run' || j.s === 'wait').reduce((t, j) => t + left(j) + GAP / 1000, 0);
      const many = jobs.length > 24; box.classList.toggle('many', many); put($('.key'), many ? '黄色い升は入った分、白い升は入らなかった分です' : '黄色い枠は、台帳に入った分です');
      jobs.forEach((j, k) => {
        const no = String(k + 1), b = j.li.querySelector('.act'), at = j.fly ? 'run' : j.s; if (j.li.className !== j.s) j.li.className = j.s; if (j.slot.className !== at) j.slot.className = at; if (j.s === 'run' || j.li.style.getPropertyValue('--p') !== String(j.p)) j.li.style.setProperty('--p', j.p);
        put(j.li.querySelector('.no'), no); put(j.slot, no); put(j.li.querySelector('.st'), WORD[j.s](j));
        b.hidden = !ACT[j.s];
        if (ACT[j.s] && b.textContent !== ACT[j.s]){ b.textContent = ACT[j.s]; b.setAttribute('aria-label', j.name + 'を' + ACT[j.s]); }
      });
      none.hidden = !!jobs.length; all.hidden = !jobs.length;
      const out = jobs.length - done, halt = halted(), of = jobs.length + '件のうち' + done + '件';
      put(sum, !jobs.length ? page > FIRST ? 'これまでに' + (page - FIRST) + '件を台帳に入れました' : 'まだ選んでいません'
        : !out ? done + '件を全部、台帳に入れました'
        : halt ? of + 'で止めています'
        : live ? of + 'がすみました。あと' + Math.ceil(sec) + '秒' + (n('stop') ? '（止めている' + n('stop') + '件をのぞく）' : '')
        : done + '件を入れました。' + out + '件は入っていません');
      const word = halt ? '続きから始める' : live ? '全部止める' : n('fail') ? '切れた物をやり直す' : '一覧を片づける';
      if (all.textContent !== word){      // ひとりでに字が替わった直後（0.3秒）は、押しても受けない。「一覧を片づける」に替わった時は、焦点を合計の文へ移す。止めようとして押した Enter で、入らなかった物の記録まで消えないように
        all.textContent = word; if (auto){ turned = performance.now(); if (word === '一覧を片づける' && document.activeElement === all) sum.focus({ preventScroll:true }); }
      }
      if (at && !at.getClientRects().length) at.closest('li').focus({ preventScroll:true });      // 終わってボタンが消えたら、焦点はその行に置く。場所が変わらず、続けて Enter を押しても何も外れない
    }
    all.addEventListener('click', () => {
      const w = all.textContent; if (performance.now() - turned < 300) return;
      if (w === '全部止める') jobs.forEach((j) => { if (j.s === 'run' || j.s === 'wait') j.s = 'stop'; });
      else if (w === '一覧を片づける'){ land(); jobs = []; list.replaceChildren(); slots.replaceChildren(); $('.pick input').focus({ preventScroll:true }); }
      else jobs.forEach((j) => { if (j.s === 'stop' || j.s === 'fail') j.s = 'wait'; });
      draw(); top();
    });

    // 1件ずつ送る。本番では、ここを fetch や XMLHttpRequest の進み具合に替える
    const timer = setInterval(() => {
      const now = performance.now(), dt = Math.min(200, now - last); last = now; if (!jobs.length) return;
      const j = jobs.find((x) => x.s === 'run');
      if (!j){                                          // 間をあけてから、次の1件を始める
        rest += dt; const next = jobs.find((x) => x.s === 'wait');
        if (next && rest >= GAP){ next.s = 'run'; draw(); } return;
      }
      rest = 0; j.p += dt / (700 + j.mb * 60);
      if (j.cut && j.p >= j.cut){ j.p = j.cut; j.cut = 0; j.s = 'fail'; say.textContent = j.name + 'は、通信が切れて止まりました'; }
      else if (j.p >= 1) return finish(j);
      draw(true);
    }, 100);

    const read = (files) => add([...files].map((f) => [f.name, f.size / 1e6]));
    $('.demo').addEventListener('click', () => { add(DEMO); all.focus({ preventScroll:true }); top(); });
    $('.pick input').addEventListener('change', (e) => { read(e.target.files); e.target.value = ''; });
    box.addEventListener('dragover', (e) => { e.preventDefault(); box.classList.add('over'); });
    box.addEventListener('dragleave', (e) => { if (!box.contains(e.relatedTarget)) box.classList.remove('over'); });
    box.addEventListener('drop', (e) => { e.preventDefault(); box.classList.remove('over'); read(e.dataTransfer.files); });
    // ねらいを外して枠の外に落とした時、ページが写真に替わって、送っている途中の物が消えないようにする
    const guard = (e) => { if (e.dataTransfer?.types.includes('Files')) e.preventDefault(); }; ['dragover', 'drop'].forEach((n) => document.addEventListener(n, guard));
    draw();
    return () => { clearInterval(timer); ['dragover', 'drop'].forEach((n) => document.removeEventListener(n, guard)); };
  },
  states:[
    { t:'何も無い', note:'手元の写真を選んでも動きます。写真はこの画面の中で数えるだけで、どこへも送りません。' },
    { t:'取り込み中', note:'動くのは1件だけ。上の枠の番号と、一覧の番号は同じです。', do:async (u) => { u.click('.demo'); await u.wait(2000); } },
    { t:'全部止めた', note:'止めた所の割合が残ります。「続きから始める」で全部、「続ける」でその1件だけが、同じ所から進みます。', do:async (u) => { u.click('.demo'); await u.wait(2300); u.click('.all'); } },
    { t:'1件失敗した', note:'3件目は途中で切れましたが、次の写真は進んでいます。切れた物は、やり直すか外すかを選べます。', do:async (u) => { u.click('.demo'); for (let i = 0; i < 150 && !u.$$('.list .fail').length; i++) await u.wait(100); await u.wait(700); } },
    { t:'終わった（2件残り）', note:'入らなかった物だけが赤い字で残り、1件ずつ直し方が出ています。', do:async (u) => { u.click('.demo'); for (let i = 0; i < 150 && u.$('.all').textContent !== '切れた物をやり直す'; i++) await u.wait(100); } },
    { t:'全部入った', note:'切れた物をやり直し、大きすぎる動画を外した所です。', do:async (u) => {      // 速さはPCで変わるので、秒ではなく、ボタンの字が替わるのを待つ
      const until = async (w) => { for (let i = 0; i < 150 && u.$('.all').textContent !== w; i++) await u.wait(100); };
      u.click('.demo'); await until('切れた物をやり直す'); await u.wait(400); u.click('.all'); u.click('.bad .out'); await until('一覧を片づける');
    } },
  ],
  from:[['motion-machines/factory', 'コンベヤの合流と間隔の調整', '行き先の枠を先に決め、間をあけて1つずつ入れる']],
  recipe:[['次を始めるまでの間', '0.2秒'], ['札が枠へ入る', '420ミリ秒、cubic-bezier(.45, 0, .2, 1)。枠は、着いた時に塗る'], ['進みの線', '0.1秒ごとに数え、その間を同じ速さでつなぐ'], ['見本の速さ', '1件につき、0.7秒＋1MBあたり0.06秒'], ['枠', '高さ36px、幅28px以上で折り返す。25件からは、番号なしの12pxの升目'], ['1件の上限', '200MB'], ['色', '進んだ分 #ffcb05／文字 #17191c／地 #e9ebec／直す物 #b01212']],
  reduce:'札は飛ばさず、枠の色をすぐ替えます。進みの線は、0.1秒ごとに伸びます。',
  prompt:`工事写真をまとめて台帳に取り込む一覧を作ってください。HTML・CSS・JavaScriptだけで作ります。
【組み方】上の黒い帯に、件数と同じ数の番号つきの枠を並べ、入りきらなければ折り返す。25件からは番号をやめて、12pxの升目にする。下の方の1行だけを続けた時は、枠を画面の上に貼り付けて、札が入るのを見せる。その下に、合計の文と「写真を選ぶ」「全部止める」。一覧の1行は、番号・名前と大きさ・進みの線・今の様子・「止める」などのボタン・「外す」。
【動き】1件ずつ進める。終わったら、黄色（#ffcb05）の札が線の場所から同じ番号の枠へ0.42秒で入る。枠は、札が着いてから塗る。次は0.2秒あけて始める。
【状態】待っている・42%とあと何秒・止めた・途中で切れた・大きすぎる・入った。1件が切れても、次へ進む。止めた物と切れた物は、続きから送るか、外すかを選べる。全部止めた後に1件だけ「続ける」を押したら、その1件だけ進める。200MBをこえる物は送る前に断り、「短く切ってください」と書く。使えない形式は「使えるのは、jpg・png・heic・webp・gif・mp4・mov です」、0KBの物は「中身がありません（0KB）」と書いて断る。合計の文は「6件のうち3件がすみました。あと2秒」。止めた物がある時は、秒にふくめず「（止めている2件をのぞく）」と付ける。終わったら「4件を入れました。2件は入っていません」のように、両方の数を言う。25件以上の時は、説明を「黄色い升は入った分、白い升は入らなかった分です」に替え、入らなかった升を白く塗る。
【使いやすさ】大きいボタンは「全部止める」「続きから始める」「切れた物をやり直す」「一覧を片づける」と、その時にすることへ字を替える。落としても、選ぶボタンでも入れられる。枠の外に落ちても、ページは替えない。順番待ちの行にも「止める」を出し、押すとその1件だけ止まる。終わってボタンが消えた時は、焦点をその行に置く。大きいボタンの字がひとりでに「一覧を片づける」へ替わった時は、焦点を合計の文へ移し、続けて押した Enter で一覧が消えないようにする。「外す」を押した後は、次の行に置く。続けて Enter を押しても、ほかの写真が外れないように。続けて押した2打目で、字の替わったボタンや次の行の「外す」を押さないように、0.4秒は受けない。読み上げは、1件が終わった時と切れた時だけ。
【動きを減らす設定】札は飛ばさず、枠の色をすぐ替える。
【中身】見出しは「工事写真を台帳に入れる」、北川橋 補修工事 2027年2月分。はじめは「まだ選んでいません」「写真をここへ落とすか、「写真を選ぶ」を押してください。」「1件200MBまで。写真（jpg・png・heic・webp・gif）と動画（mp4・mov）」と、「見本の6件を入れる」ボタン。見本の6件：01_着工前_全景.jpg 8.2MB、02_足場_北側.jpg 7.6MB、03_ひび割れ_P2橋脚.jpg 9.1MB（1回目は58%で切れる）、04_断面修復_完了.jpg 6.8MB、05_コンクリート打設.mp4 1.2GB、06_検査_立ち会い.jpg 7.3MB。1件は0.7秒＋1MBあたり0.06秒で進める。入ったら「台帳の41枚目に入った」と、41から数える。枠の上に「黄色い枠は、台帳に入った分です」と書く。
【色】地 #e9ebec、帯と文字 #17191c、直す物 #b01212。`,
});

IT.board = US.item({
  cls:'um-board', name:'カードを動かす進み具合の板', en:'Kanban board', tags:['並べて動かす', 'ドラッグ', 'キーボード'],
  desc:'靴の修理屋で、預かった靴がどの工程にあるかを見る板です。<b>札をつかむと、動かした向きと反対へ少し傾き、置くと傾きが消えてぴたりと収まります。</b>「修理中」は3足まで。いっぱいの列や、工程を飛ばす置き方は、置く前に理由が出ます。列の外で離すと、元の場所へ戻ります。押して選ぶ方法と、キーボードでも同じことができます。',
  html:`
    <div class="box">
      <h2 class="ttl">修理の進み具合</h2><p class="how">点の印を引くか、札を押して選んで動かします</p>
      <div class="cols">
        <section class="col" aria-labelledby="um-board-1"><h3 id="um-board-1">受けつけ</h3><span class="n"></span><ul>
          <li><button type="button" class="card"><b>214</b><span class="k">茶の革靴</span><span class="w">かかとの交換</span><span class="d">1月16日（土）</span><i class="grip"></i></button></li>
          <li><button type="button" class="card"><b>215</b><span class="k">白いスニーカー</span><span class="w">底のはり直し</span><span class="d">1月18日（月）</span><i class="grip"></i></button></li></ul></section>
        <section class="col" data-max="3" aria-labelledby="um-board-2"><h3 id="um-board-2">修理中</h3><span class="n"></span><ul>
          <li><button type="button" class="card"><b>208</b><span class="k">黒のブーツ</span><span class="w">ファスナーの交換</span><span class="d">1月15日（金）</span><i class="grip"></i></button></li>
          <li><button type="button" class="card"><b>211</b><span class="k">赤いパンプス</span><span class="w">かかとの交換</span><span class="d">1月15日（金）</span><i class="grip"></i></button></li>
          <li><button type="button" class="card"><b>212</b><span class="k">登山靴</span><span class="w">底の張りかえ</span><span class="d">1月20日（水）</span><i class="grip"></i></button></li></ul></section>
        <section class="col" aria-labelledby="um-board-3"><h3 id="um-board-3">仕上げ</h3><span class="n"></span><ul>
          <li><button type="button" class="card"><b>206</b><span class="k">紺のローファー</span><span class="w">ぬい直し</span><span class="d">1月14日（木）</span><i class="grip"></i></button></li></ul></section>
        <section class="col" aria-labelledby="um-board-4"><h3 id="um-board-4">お渡し</h3><span class="n"></span><ul></ul></section>
      </div>
      <div class="say"><p role="status"></p><button type="button" class="undo" hidden>元に戻す</button></div>
    </div>`,
  css:`
    .um-board{
      --held:#7b1e2e;      /* つかんでいる札と、断る時 */
      --ink:#1e2327; --base:#dfe4e6; --line:#a9b2b7; --sub:#4a555c; --focus:#0a5fd0;
      --settle:260ms;      /* 札が収まる長さ */
      color:var(--ink); background:var(--base);
    }
    .um-board:has(.ghost){ cursor:grabbing; }
    .um-board .box{ position:relative; }
    .um-board .ttl{ margin:0; padding:20px 24px 14px; font-size:22px; font-weight:700; line-height:1.4; }
    .um-board .how{ display:none; margin:0; padding:0 16px 10px; font-size:14px; line-height:1.55; color:var(--sub); }
    .um-board .cols{ display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); padding:0 12px; }
    .um-board .col{ display:grid; grid-template-columns:1fr auto; grid-template-rows:auto 1fr; min-height:404px; padding:0 12px 12px; border-left:1px solid var(--line); }
    .um-board .col:first-child{ border-left:0; }
    .um-board h3{ margin:0; font-size:16px; font-weight:700; line-height:32px; } .um-board .n{ font-size:14px; line-height:32px; font-variant-numeric:tabular-nums; }
    .um-board .col.full .n{ font-weight:700; }
    .um-board ul{ grid-column:1 / -1; display:grid; align-content:start; gap:8px; margin:0; padding:4px 0 0; list-style:none; }
    .um-board li{ min-width:0; scroll-margin-top:16px; }
    /* 札。左上の角を落とし、ひもの穴をあける */
    .um-board .card{ position:relative; display:grid; grid-template-columns:auto 1fr; gap:0 10px; width:100%; min-height:84px; padding:10px 8px 10px 28px;
      border:0; background:#fff; color:inherit; font:inherit; font-size:14px; line-height:1.5; text-align:left; cursor:grab; user-select:none; -webkit-user-select:none; }
    .um-board .card::before{ content:""; position:absolute; left:0; top:0; width:24px; height:30px;
      background:radial-gradient(circle at 14px 21px, var(--base) 4.5px, transparent 5px), linear-gradient(135deg, var(--base) 9px, transparent 9.5px); }
    .um-board .card b{ min-width:0; font-size:22px; line-height:24px; font-variant-numeric:tabular-nums; overflow-wrap:anywhere; } .um-board .d{ align-self:center; margin-right:22px; font-size:13px; }
    .um-board .k, .um-board .w{ grid-column:1 / -1; overflow-wrap:anywhere; } .um-board .k{ order:2; font-size:15px; font-weight:700; } .um-board .w{ order:3; }
    .um-board .grip{ position:absolute; right:0; top:0; width:44px; height:44px; padding:12px 15px 11px; background:radial-gradient(circle, var(--sub) 1.5px, transparent 2px) 0 0 / 7px 7px content-box content-box; touch-action:none; }   /* 指で引く時は、この点の所 */
    .um-board .card:hover{ box-shadow:0 0 0 1px var(--ink); }
    .um-board .card[aria-pressed=true], .um-board .ghost .card{ background:var(--held); color:#fff; }
    .um-board [aria-pressed=true] .grip, .um-board .ghost .grip{ --sub:#fff; }
    /* 引っぱっている間：元の札はかくし、行き先に同じ大きさの空きを作る */
    .um-board .away{ display:none; } .um-board .wait{ visibility:hidden; }
    .um-board .gap{ min-height:84px; border:2px dashed var(--held); }
    .um-board .ghost{ position:absolute; z-index:5; left:0; top:0; pointer-events:none; transform-origin:50% 0; }
    .um-board .ghost .card{ cursor:grabbing; box-shadow:0 8px 14px rgb(30 35 39 / .3); }
    .um-board .why{ margin:0; padding:10px; border:2px solid var(--held); color:var(--held); font-size:14px; font-weight:700; line-height:1.55; word-break:auto-phrase; }
    .um-board .here{ min-height:48px; width:100%; border:2px dashed var(--held); background:none; color:var(--held); font-weight:700; cursor:pointer; } .um-board .here:hover{ background:#fff; }
    .um-board .empty{ padding:12px 0; font-size:14px; color:var(--sub); }
    .um-board .say{ position:relative; display:flex; align-items:center; gap:16px; min-height:56px; padding:4px 24px; background:var(--ink); color:#fff; font-size:15px; --focus:#fff; }
    /* 札を選ぶか動かすかしたら、画面の下に付いてくる。上の16pxは、下をくぐる字をぼかす */
    .um-board .stay{ position:sticky; z-index:4; bottom:0; } .um-board .stay::before{ content:""; position:absolute; left:0; right:0; bottom:100%; height:16px; background:linear-gradient(transparent, var(--base)); pointer-events:none; }
    .um-board .say p{ flex:1; min-width:0; margin:0; overflow-wrap:anywhere; line-height:1.55; word-break:auto-phrase; }
    .um-board .undo{ min-height:44px; padding:0 16px; border:1px solid #fff; background:none; font-weight:700; white-space:nowrap; cursor:pointer; }
    .um-board button:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; } .um-board [hidden]{ display:none; }
    @container (max-width:920px){ .um-board .card b{ grid-column:1 / -1; margin-right:26px; } .um-board .d{ grid-column:1 / -1; order:4; margin-right:0; } .um-board .col{ min-height:484px; } }      /* せまい時は、日にちを下の行へ */
    @container (max-width:640px){
      .um-board .ttl{ padding:16px 16px 4px; } .um-board .how{ display:block; } .um-board .cols{ grid-template-columns:minmax(0, 1fr); padding:0 16px 16px; }
      .um-board .col{ min-height:0; padding:6px 0 14px; border-left:0; border-top:1px solid var(--line); }
      .um-board ul{ grid-template-columns:repeat(2, minmax(0, 1fr)); } .um-board .say{ padding:4px 16px; }
      .um-board .card{ padding:10px 4px 10px 26px; }
      .um-board .full-row{ grid-column:1 / -1; }
    }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), $$ = (q, e = root) => [...e.querySelectorAll(q)];
    const box = $('.box'), cols = $$('.col'), bar = $('.say'), say = $('.say p'), undo = $('.undo'), calm = matchMedia('(prefers-reduced-motion:reduce)');
    const NAME = cols.map((c) => c.querySelector('h3').textContent), HOW = '点の印を引くか、札を押して選んで動かします。スペースキーと矢印キーでも動かせます。';
    const at = (li) => cols.indexOf(li.closest('.col')), num = (li) => li.querySelector('b').textContent;
    const cards = (c) => $$('li:not(.gap, .away)', c).filter((x) => x.querySelector('.card'));       // その列に、いまある札
    let held = null, drag = null, last = null;        // 押して選んだ札・引っぱっている札・元に戻すための控え

    // 続けて押した2打目が、字の替わったボタンや、同じ所に出た別のボタンを押さないようにする（最後に押してから0.4秒）。押している間に字が替わったボタンも、見ていた字と違うので受けない
    let tap = {}, hit = {};
    const twice = (e) => { const b = e.target.closest('button'); return performance.now() - tap.t < 400 && (b === tap.b ? !!b && b.textContent !== tap.word : !!e.detail && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8); };
    root.addEventListener('mousedown', (e) => { if (twice(e)) e.preventDefault(); }, true);      // 焦点も動かさない
    root.addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); hit = { b, word:b?.textContent }; }, true);
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (twice(e) || (e.detail && b && b === hit.b && b.textContent !== hit.word)){ tap.t = performance.now(); e.preventDefault(); return e.stopPropagation(); }
      tap = { b, t:performance.now(), x:e.clientX, y:e.clientY, word:b?.textContent };
    }, true);
    root.addEventListener('keydown', (e) => {                // 押しっぱなしの Enter と、焦点が移った先のボタンへ続けて押した Enter も受けない
      if (e.key === 'Tab') tap = {}; const b = e.target.closest('button'); if (!b || (e.key !== 'Enter' && e.key !== ' ')) return;
      if (e.repeat || (performance.now() - tap.t < 400 && (b !== tap.b || b.textContent !== tap.word))){ tap.t = performance.now(); e.preventDefault(); }
    }, true);

    // 置けない理由。置けるなら空の文字
    function why(from, to){
      if (to === from) return '';
      if (to > from + 1) return '先に「' + NAME[from + 1] + '」へ動かしてください';
      const max = +cols[to].dataset.max; return max && cards(cols[to]).length >= max ? max + '足でいっぱいです。1足を先へ進めると置けます' : '';
    }
    // 並びを変える時、変わる前の場所から今の場所へすべらせる
    function flip(change){
      const all = $$('li'), was = new Map(all.map((e) => [e, e.getBoundingClientRect()])); change(); if (calm.matches) return;
      all.forEach((e) => {
        const a = was.get(e), b = e.getBoundingClientRect(), x = a.left - b.left, y = a.top - b.top; if (!a.width || !b.width || (!x && !y)) return;
        e.animate({ transform:[`translate(${x}px, ${y}px)`, 'none'] }, { duration:220, easing:'cubic-bezier(.2, .7, .3, 1)' });
      });
    }
    function draw(){
      $$('.why, .here, .empty').forEach((e) => (e.closest('li') || e).remove());
      cols.forEach((c, k) => {
        const n = cards(c).length, max = +c.dataset.max; c.querySelector('.n').textContent = n + (max ? '／' + max : '') + '足'; c.classList.toggle('full', !!max && n >= max);
        const no = (drag || (held && k !== at(held.li))) && why((drag || held).from, k);      // 選んだ札がいまある列には、理由を出さない（その札も数えて「いっぱい」になるため）
        if (no && (held || drag.over === k)) row(c, 'p', 'why', no);
        else if (held && k !== at(held.li)){
          const add = k > at(held.li) && cols[0].offsetTop !== cols[1].offsetTop ? 'prepend' : 'append', b = row(c, 'button', 'here', 'ここへ置く');      // 縦に積んだ時、先の列では、いちばん上に置く。前の列のボタンと、同じ画面に入るように
          b.parentNode.parentNode[add](b.parentNode); b.addEventListener('click', () => { flip(() => c.querySelector('ul')[add](held.li)); put(); });
        }
        else if (!n && !c.querySelector('.gap')) row(c, 'p', 'empty', k === 3 ? '渡せる靴はまだありません' : '靴はありません');
      });
    }
    function row(c, tag, cls, text){
      const li = document.createElement('li'), e = document.createElement(tag); if (tag === 'button') e.type = 'button';
      e.className = cls; e.textContent = text; li.className = 'full-row'; li.append(e); c.querySelector('ul').append(li); return e;
    }
    // 「戻す」は、次に札を動かすまで残す（選んでいる間と、引いている間だけかくす）
    const tell = (text) => { say.textContent = text; bar.classList.toggle('stay', text !== HOW); undo.hidden = !last || !!held || !!drag; if (last) undo.textContent = num(last.li).length > 6 ? '元に戻す' : num(last.li) + 'を戻す'; };      // 番号が長い時は、番号を書かない（せまい画面で切れるため）

    /* 押して選ぶ・キーボード */
    // 下の帯にかくれない所まで画面を送る。すべっている途中の札は、いったん着いた所に置いて測る（途中の場所で見ると、着いた時に画面の外へ出る）
    const see = (li) => {
      const A = li.getAnimations(), T = A.map((a) => a.currentTime); A.forEach((a) => { a.currentTime = 1e4; }); li.style.scrollMarginBottom = $('.say').offsetHeight + 12 + 'px'; li.scrollIntoView({ block:'nearest' }); A.forEach((a, k) => { a.currentTime = T[k]; });
    };
    // 札を選ぶ。ほかの札を選んでいたら、それは元の場所へ戻す。今押した札は、画面の中で動かさない
    function hold(li){
      const y = li.getBoundingClientRect().top, old = held, moved = old && at(old.li) !== old.from, swap = () => {
        if (old){ held = null; old.li.querySelector('.card').removeAttribute('aria-pressed'); back(old.li, old.from, old.next); draw(); }
        held = { li, from:at(li), next:li.nextElementSibling, t:performance.now() }; li.querySelector('.card').setAttribute('aria-pressed', 'true'); draw();
        scrollBy({ top:li.getBoundingClientRect().top - y, behavior:'instant' });
      };
      if (old) flip(swap); else swap();
      const k = held.from, can = cols.some((_, x) => x !== k && !why(k, x)), here = cols[k + 1]?.querySelector('.here') || $('.here');
      tell((moved ? num(old.li) + 'は元の場所に戻しました。' : '') + num(li) + (can ? 'を選びました。「ここへ置く」か矢印キーで動かせます。Escでやめます' : 'を置ける列がありません。先に「' + NAME[k + 1] + '」の1足を「' + NAME[k + 2] + '」へ動かしてください'));
      [cols[k - 1]?.querySelector('.here'), here].forEach((e) => { if (e) see(e.closest('li')); }); see(li);      // 行き先の「ここへ置く」も、帯にかくれない所まで送る
    }
    function put(){
      const { li, from, next } = held, to = at(li); held = null; li.querySelector('.card').removeAttribute('aria-pressed');
      if (to !== from){ last = { li, from, next }; tell(num(li) + 'を「' + NAME[from] + '」から「' + NAME[to] + '」へ動かしました'); } else tell(num(li) + 'を置きました');
      draw(); li.querySelector('.card').focus({ preventScroll:true }); see(li);
    }
    function cancel(focus = true){
      const { li, from, next } = held; held = null; li.querySelector('.card').removeAttribute('aria-pressed');
      flip(() => { back(li, from, next); draw(); }); tell(num(li) + 'を元の場所に戻しました'); if (focus){ li.querySelector('.card').focus({ preventScroll:true }); see(li); }
    }
    // 元の列の、元の順番へ戻す（next は、すぐ後ろにあった札）
    const back = (li, from, next) => { const ul = cols[from].querySelector('ul'); ul.insertBefore(li, next && next.parentNode === ul ? next : null); };
    root.addEventListener('keydown', (e) => {
      if (!held) return;                                 // 札から「ここへ置く」へ移った後も、同じキーで動かせる
      const { li, from } = held, k = at(li), side = { ArrowLeft:-1, ArrowRight:1 }[e.key], up = { ArrowUp:-1, ArrowDown:1 }[e.key];
      if (!side && !up) return; e.preventDefault(); held.t = 0;
      if (side && cols[k + side]){
        const no = why(from, k + side);
        if (no){                                         // 置けない列へは、少し動いて戻る
          if (!calm.matches) li.animate({ transform:['none', `translateX(${10 * side}px)`, 'none'] }, { duration:220, easing:'ease-out' });
          return tell('「' + NAME[k + side] + '」には置けません。' + no);
        }
        flip(() => { cols[k + side].querySelector('ul').append(li); draw(); }); tell('「' + NAME[k + side] + '」の' + cards(cols[k + side]).length + '番目。スペースで置きます');
      }
      const list = cards(cols[k]), i = list.indexOf(li) + up;
      if (up && list[i]){ flip(() => up < 0 ? list[i].before(li) : list[i].after(li)); tell('「' + NAME[k] + '」の' + (i + 1) + '番目。スペースで置きます'); }
      li.querySelector('.card').focus({ preventScroll:true }); see(li);
    });
    root.addEventListener('focusout', (e) => { if (held && e.relatedTarget && !root.contains(e.relatedTarget)) cancel(false); });      // 選んだまま板の外へ出たら、やめたことにする

    /* 引っぱる */
    function start(e, li){
      const r = li.getBoundingClientRect(), g = document.createElement('div'), gap = document.createElement('li'); if (held) cancel();
      g.className = 'ghost'; g.style.width = r.width + 'px'; g.setAttribute('aria-hidden', 'true');           // 指についてくる札（写し）
      g.append(li.querySelector('.card').cloneNode(true)); g.firstChild.tabIndex = -1; box.append(g);
      cols.forEach((c) => { c.style.minHeight = c.offsetHeight + 'px'; });       // 縦に積んだ時、札が抜けた列が縮んで、下の列が逃げないようにする
      gap.className = 'gap'; gap.style.height = r.height + 'px'; li.after(gap); li.classList.add('away');
      drag = { li, g, gap, from:at(li), next:gap.nextElementSibling, over:at(li), dx:e.clientX - r.left, dy:e.clientY - r.top,
        x:r.left, y:r.top, px:r.left, a:0, v:0, t:performance.now(), cx:e.clientX, cy:e.clientY, y0:e.clientY, h:r.height, touch:e.touch, lid:parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0 };      // 今の場所・1コマ前の横の場所・傾き・傾く速さ・時刻・指の場所・つかんだ高さ・画面の上に固定した帯の高さ（html の scroll-padding-top に書いてある時）
      try{ root.setPointerCapture(e.id); }catch{} drag.held = root.hasPointerCapture(e.id);      // 板の外や窓の外で離しても、分かるようにする
      tell(num(li) + 'を動かしています'); draw(); drag.raf = requestAnimationFrame(swing);
    }
    // 札の傾き。横の速さに遅れてついてくる、ばね（指についてくる動きなので、ここだけ毎コマ計算する）
    function swing(now){
      if (!drag) return;
      const d = drag, dt = Math.max(.004, Math.min(.032, (now - d.t) / 1000)), speed = (d.x - d.px) / dt; d.t = now; d.px = d.x;
      // 画面の上下のはし（56px）へ寄せたら、行き先の列が見えるまで画面を送る。寄せるほど速く、板のはしまで来たら止まる
      const top = box.getBoundingClientRect().top, low = Math.min(innerHeight, bar.getBoundingClientRect().top), far = d.cy - d.y0, by = far > 16 && box.getBoundingClientRect().bottom > innerHeight ? Math.max(0, d.cy - low + 56) : far < -16 && top < d.lid ? Math.min(0, d.cy - d.lid - 56) : 0;
      if (by) scrollBy({ top:Math.max(-60, Math.min(60, by)) * 12 * dt, behavior:'instant' });
      const B = box.getBoundingClientRect(); if (d.top !== undefined && d.top !== B.top) track(d.cx, d.cy); d.top = B.top;      // 画面が送られたら、指の下の列を見直す
      const y = d.touch ? Math.max(d.lid, Math.min(d.y, bar.getBoundingClientRect().top - d.h - 4)) : d.y, x = Math.max(4, Math.min(d.x, document.documentElement.clientWidth - d.g.offsetWidth - 4));      // 左右は画面のはしで止める。指の時は、札が下の帯や画面の外にもかくれないようにする
      const aim = calm.matches ? 0 : Math.max(-9, Math.min(9, -speed * .012));
      d.v += ((aim - d.a) * 190 - d.v * 17) * dt; d.a += d.v * dt;
      d.now = `translate(${x - B.left}px, ${y - B.top}px) rotate(${d.a.toFixed(2)}deg)`; d.g.style.transform = d.now; d.raf = requestAnimationFrame(swing);
    }
    function track(cx, y0){
      // 指が下の帯の上にある時は、札を帯のすぐ上に出しているので、行き先もそこで見る
      const d = drag, S = bar.getBoundingClientRect(), y = d.touch && y0 >= S.top && y0 <= S.bottom ? Math.min(S.top, cols[3].getBoundingClientRect().bottom) - 5 : y0, B = box.getBoundingClientRect(), x = Math.max(cols[0].getBoundingClientRect().left, Math.min(cols[3].getBoundingClientRect().right - 1, cx)); d.x = cx - d.dx; d.y = y0 - d.dy; d.cx = cx; d.cy = y0;
      // 列の上・下・横の外と、下の帯の上は「外」。行き先を元の場所に戻し、離したらやめたことにする
      const under = cx < B.left || cx > B.right || y >= S.top ? -1 : cols.findIndex((c) => { const r = c.getBoundingClientRect(); return x >= r.left && x < r.right && y >= r.top && y < r.bottom; }), out = under < 0, over = out ? d.from : under;
      const no = why(d.from, over), wide = cols[0].offsetTop === cols[1].offsetTop;           // wide：列が横に並んでいるか
      if (over !== d.over || out !== d.out){ d.over = over; d.out = out; tell(out ? 'ここで離すと、' + num(d.li) + 'は元の場所に戻ります' : no ? '「' + NAME[over] + '」には置けません。' + no : num(d.li) + 'を「' + NAME[over] + '」へ'); }
      const after = (c) => { const r = c.getBoundingClientRect(); return y < r.top || (y < r.bottom && (wide ? y < r.top + r.height / 2 : x < r.left + r.width / 2)); };
      const to = no ? d.from : over, before = no || out ? d.next : cards(cols[to]).find(after) || null;
      if (d.to === to && d.before === before && d.no === no) return;
      d.to = to; d.before = before; d.no = no; flip(() => { back(d.gap, to, before); draw(); });
    }
    function drop(ok){
      const d = drag, over = d.over, no = why(d.from, over); drag = null; cancelAnimationFrame(d.raf);
      if (!ok) back(d.gap, d.from, d.next);
      d.li.classList.remove('away'); d.gap.replaceWith(d.li); const to = at(d.li); cols.forEach((c) => { c.style.minHeight = ''; });
      if (ok && no) tell('「' + NAME[over] + '」には置けません。' + no);
      else if (ok && to !== d.from){ last = { li:d.li, from:d.from, next:d.next }; tell(num(d.li) + 'を「' + NAME[d.from] + '」から「' + NAME[to] + '」へ動かしました'); }
      else tell(num(d.li) + (ok ? 'を置きました' : 'を元の場所に戻しました'));
      draw(); const B = box.getBoundingClientRect(), r = d.li.getBoundingClientRect();
      const end = () => { d.g.remove(); d.li.classList.remove('wait'); d.li.querySelector('.card').focus({ preventScroll:true }); see(d.li); };
      if (calm.matches) return end(); d.li.classList.add('wait');
      const goal = `translate(${r.left - B.left}px, ${r.top - B.top}px) rotate(0deg)`;
      d.g.animate({ transform:[d.now || goal, goal] }, { duration:260, easing:'cubic-bezier(.2, .8, .3, 1)', fill:'forwards' }).onfinish = end;
    }
    let press = null, skip = false;
    root.addEventListener('pointerdown', (e) => {
      const card = e.target.closest('.card'); skip = false;
      if (!card || e.button || drag || (e.pointerType === 'touch' && !e.target.closest('.grip'))) return;      // 指の時は、点の印だけ引ける
      press = { li:card.closest('li'), x:e.clientX, y:e.clientY, touch:e.pointerType === 'touch', id:e.pointerId };
    });
    const onMove = (e) => {
      if (e.pointerType === 'mouse' && !e.buttons) return !drag || drag.held ? onStop() : undefined;      // 離した知らせが届かないまま、窓の外で離されていた時
      if (drag) return track(e.clientX, e.clientY); if (!press || Math.hypot(e.clientX - press.x, e.clientY - press.y) < 5) return;
      start({ clientX:press.x, clientY:press.y, touch:press.touch, id:press.id }, press.li); press = null; track(e.clientX, e.clientY);
    };
    const onUp = (e) => { press = null; if (drag){ track(e.clientX, e.clientY); skip = true; setTimeout(() => { skip = false; }, 50); drop(!drag.out); } }, onStop = () => { press = null; if (drag) drop(false); };
    const onKey = (e) => {
      if (drag && [' ', 'Enter', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return e.preventDefault();      // 引いている途中のキーで、画面が送られないように
      if (e.key !== 'Escape') return; if (held) cancel(root.contains(e.target)); onStop();
    };
    const outside = [['pointermove', onMove], ['pointerup', onUp], ['pointercancel', onStop], ['keydown', onKey]];
    outside.forEach(([n, f]) => document.addEventListener(n, f));
    root.addEventListener('click', (e) => {
      const card = e.target.closest('.card'); if (!card || skip){ skip = false; return; }                      // 引いて置いた直後の click は使わない
      const li = card.closest('li'); if (held && held.li === li){ const t = performance.now(); if (t - held.t >= 400) return put(); held.t = t; return; }      // 続けて押しただけなら、選んだまま
      hold(li); if (e.detail) card.focus({ preventScroll:true });      // 続けてスペースや矢印キーを押した時に、今押した札が動くように
    });

    undo.addEventListener('click', () => {
      if (held) cancel(false); const { li, from, next } = last; last = null; flip(() => { back(li, from, next); draw(); });
      tell(num(li) + 'を「' + NAME[from] + '」に戻しました'); li.querySelector('.card').focus({ preventScroll:true }); see(li);
    });
    tell(HOW); draw();
    return () => { if (drag) cancelAnimationFrame(drag.raf); outside.forEach(([n, f]) => document.removeEventListener(n, f)); };
  },
  states:[
    { t:'ふつう', note:'「修理中」は3足でいっぱい。「お渡し」はまだ空です。' },
    { t:'動かしている途中', note:'行き先に、札と同じ大きさの空きができます。離すと、そこへ収まります。', do:async (u) => { const c = u.$$('.card')[2], a = c.getBoundingClientRect(), b = u.$$('.col')[2].getBoundingClientRect(); await u.drag(c, b.left - a.left + 34, b.top - a.top + 30, 500, false); } },
    { t:'いっぱいの列', note:'重ねた時点で、置けない理由と、どうすれば置けるかが出ます。', do:async (u) => { const c = u.$$('.card')[0], a = c.getBoundingClientRect(), b = u.$$('.col')[1].getBoundingClientRect(); await u.drag(c, b.left - a.left + 40, b.top - a.top + 60, 500, false); } },
    { t:'置いた後', note:'どこからどこへ動かしたかを書き、「208を戻す」を出します。', do:async (u) => { const c = u.$$('.card')[2], a = c.getBoundingClientRect(), b = u.$$('.col')[2].getBoundingClientRect(); await u.drag(c, b.left - a.left + 14, b.top - a.top + 20, 400); await u.wait(350); } },
    { t:'押して選んだ', note:'引っぱれない人のための道です。置ける列に「ここへ置く」が出ます。', do:async (u) => { u.click(u.$$('.card')[5]); } },
    { t:'置ける列が無い', note:'「修理中」がいっぱいの間は、受けつけた靴を進められません。先に何をすればよいかを書きます。', do:async (u) => { u.click(u.$$('.card')[0]); } },
    { t:'キーボードで動かした', note:'スペースでつかみ、右の矢印で「仕上げ」へ動かした所。Esc で元に戻ります。', do:async (u) => { const c = u.$$('.card')[3]; u.focus(c); u.click(c); await u.wait(200); u.key(c, 'ArrowRight'); await u.wait(300); } },
  ],
  from:[['motion-machines/build', 'タワークレーンの荷振れと止め方', 'つった荷は遅れて傾き、止める時に揺れを残さない']],
  recipe:[['札の傾き', '横の速さの逆へ、最大9度。ばね 190・減衰 17（行きすぎは小さい）'], ['収まる', '260ミリ秒、cubic-bezier(.2, .8, .3, 1)。傾きも同時に0度へ'], ['ほかの札がよける', '220ミリ秒、cubic-bezier(.2, .7, .3, 1)'], ['置けない時', 'キーボードでは10px動いて220ミリ秒で戻る'], ['つかみ始め', '5px動いてから（ただ押しただけなら「選ぶ」になる）'], ['画面を送る', '上下のはしの56pxに入ったら、寄せるほど速く（1秒に720pxまで）'], ['色', 'つかんだ札 #7b1e2e／文字 #1e2327／地 #dfe4e6']],
  reduce:'札は傾けず、すべらせずに、すぐ場所を替えます。行き先の空きと、理由の文は同じに出ます。',
  prompt:`靴の修理屋の「進み具合の板」を作ってください。HTML・CSS・JavaScriptだけで作ります。
【組み方】列は「受けつけ」「修理中」「仕上げ」「お渡し」の4つ。札には番号・靴・直す所・渡す日を書く。640pxより狭い時は列を縦に積み、札を横2枚で並べる。
【動き】つかんだ札は指についてきて、動かした向きと反対へ最大9度傾く。行き先には同じ大きさの空きを作り、ほかの札は0.22秒でよける。離すと0.26秒で収まり、傾きも同時に消える。
【決まり】「修理中」は3足まで。工程は1つずつしか先へ進めない。置けない列に重ねたら、置く前に「3足でいっぱいです。1足を先へ進めると置けます」と理由を出し、離したら元へ戻す。列の外では「ここで離すと、208は元の場所に戻ります」と書き、離した時とEscは、元へ戻す。
【ほかの動かし方】札を押すと、置ける列に「ここへ置く」のボタンを出す。縦に積んだ時は、先の列ではいちばん上に出し、押したらそこへ置く。置ける列が1つも無い時は「先に「修理中」の1足を「仕上げ」へ動かしてください」と書く。キーボードは、スペースでつかみ、矢印で列と順番を変え、スペースで置き、Escでやめる。選んだまま板の外へ出た時も、元に戻す。1枚を選んだ後に別の札を選んだら、前の札は元の場所へ戻し、焦点は後から選んだ札に置く。
【使いやすさ】動かしたら「208を「修理中」から「仕上げ」へ動かしました」と書く。スマホでは、つかむ印だけを引っぱれるようにして、画面のスクロールをじゃましない。引いたまま画面の上下のはしへ寄せたら、画面を送る。文の帯は、札を選ぶか動かした後は、画面の下に付いてくるようにする。
動かした後は「208を戻す」を出し、次に札を動かすまで残す（番号が7字以上なら「元に戻す」）。札を続けて2回押しても、選んだままにする。
【動きを減らす設定】傾きとすべりを無くし、すぐ場所を替える。
【中身】見出しは「修理の進み具合」、狭い画面ではその下に「点の印を引くか、札を押して選んで動かします」。受けつけ：214 茶の革靴・かかとの交換・1月16日（土）、215 白いスニーカー・底のはり直し・1月18日（月）。修理中：208 黒のブーツ・ファスナーの交換・1月15日（金）、211 赤いパンプス・かかとの交換・1月15日（金）、212 登山靴・底の張りかえ・1月20日（水）。仕上げ：206 紺のローファー・ぬい直し・1月14日（木）。お渡しは空で「渡せる靴はまだありません」。はじめの文は「点の印を引くか、札を押して選んで動かします。スペースキーと矢印キーでも動かせます。」
【色】地 #dfe4e6、札は白（左上の角を落とし、ひもの穴をあける）、文字と下の帯 #1e2327、つかんだ札と断る文 #7b1e2e。`,
});

IT.range = US.item({
  cls:'um-range', name:'値段の範囲を決める2つのつまみ', en:'Price range slider', tags:['数の入力', 'しぼりこみ', 'スライダー'],
  desc:'賃貸の部屋さがしで、家賃の下と上を決める所です。<b>2つのつまみは平らな面が向き合っていて、いちばんせまい幅まで寄せると、かみ合って1つの塊になります。</b>それ以上は進みません。棒の高さで「どの家賃に何件あるか」が先に見えるので、0件の所へ動かす前に気づけます。数字を書いても決められます。',
  html:`
    <div class="box">
      <form class="pick" novalidate>
        <h3 class="ttl">家賃</h3>
        <p class="now"></p><p class="key">棒は、その家賃の部屋の数です</p>
        <div class="sl">
          <div class="bars" aria-hidden="true"></div>
          <div class="road"><i class="fill"></i>
            <input type="range" class="lo" min="3" max="15" step=".5" value="5" aria-label="家賃の下"><i class="th a"></i>
            <input type="range" class="hi" min="3" max="15" step=".5" value="7.5" aria-label="家賃の上"><i class="th b"></i></div>
          <div class="ends" aria-hidden="true"><span>3万円</span><span>9万円</span><span>15万円</span></div>
        </div>
        <div class="nums"><label>下<span><input type="text" inputmode="decimal" class="nlo" aria-label="下の家賃（万円）" autocomplete="off">万円</span></label><label>上<span><input type="text" inputmode="decimal" class="nhi" aria-label="上の家賃（万円）" autocomplete="off">万円</span></label><button type="button" class="wide">しぼらない</button></div>
        <p class="msg" role="status"></p>
      </form>
      <section class="res" aria-labelledby="um-range-n"><h3 class="num" id="um-range-n" role="status" tabindex="-1"></h3><ul class="list" aria-label="部屋の一覧"></ul>
        <div class="zero" hidden><p></p><button type="button" class="near"></button></div><button type="button" class="more" hidden></button></section>
    </div>`,
  css:`
    .um-range{
      --main:#c24600;      /* つまみと、選んだ範囲 */
      --ink:#1d2526; --sub:#566062; --line:#d5dadb; --off:#cfd5d6; --focus:#0a5fd0;
      --k:28px;            /* つまみの幅 */
      --meet:160ms;        /* かみ合う長さ */
      color:var(--ink); background:#fff; font-variant-numeric:tabular-nums;
    }
    .um-range :is(button, input){ font:inherit; color:inherit; }
    .um-range .box{ display:grid; grid-template-columns:minmax(0, 420px) minmax(0, 1fr); }
    .um-range .pick{ padding:24px 32px; border-right:1px solid var(--line); }
    .um-range h3{ margin:0; font-size:16px; font-weight:700; line-height:1.5; }
    .um-range .key{ margin:0 0 8px; font-size:14px; color:var(--sub); }
    .um-range .now{ margin:0; font-size:30px; font-weight:700; line-height:1.4; letter-spacing:-.01em; } .um-range .now small{ font-size:16px; letter-spacing:0; }
    .um-range .sl{ padding:0 var(--k); }
    .um-range .bars{ display:flex; align-items:flex-end; gap:2px; height:88px; }
    .um-range .bars i{ flex:1; height:calc(var(--h) * 20px + 2px); background:var(--off); transition:background var(--meet); }
    .um-range .bars .on{ background:var(--main); }
    .um-range .road{ position:relative; height:44px; }
    .um-range .road::before{ content:""; position:absolute; left:0; right:0; top:20px; height:4px; background:var(--off); }
    /* 選んだ範囲。ふだんは細い線、いちばんせまい時は、つまみと同じ高さになって1つにつながる */
    .um-range .fill{ position:absolute; inset:4px 0; background:var(--main); clip-path:inset(16px calc((1 - var(--b)) * 100%) 16px calc(var(--a) * 100%)); transition:clip-path 90ms; }
    .um-range .meet .fill{ clip-path:inset(0 calc((1 - var(--b)) * 100% - 1px) 0 calc(var(--a) * 100% - 1px)); transition:clip-path var(--meet) cubic-bezier(.2, .8, .3, 1); }
    /* つまみ。下は右の面、上は左の面が平らで、その面がちょうど値の場所 */
    .um-range .th{ position:absolute; top:4px; width:var(--k); height:36px; background:var(--main); pointer-events:none; }
    .um-range .th::after{ content:""; position:absolute; left:50%; top:11px; width:2px; height:14px; margin-left:-1px; background:#fff; }
    .um-range .th.a{ left:calc(var(--a) * 100% - var(--k)); border-radius:16px 0 0 16px; }
    .um-range .th.b{ left:calc(var(--b) * 100%); border-radius:0 16px 16px 0; }
    /* 本物のつまみは見えなくして、絵のつまみと同じ場所に重ねる。左右にずらすので、寄せても重ならない */
    .um-range .road input{ position:absolute; top:0; box-sizing:border-box; width:calc(100% + var(--k)); max-width:none; height:44px; margin:0; padding:0; opacity:0; pointer-events:none; appearance:none; -webkit-appearance:none; }
    .um-range .lo{ left:calc(var(--k) * -1); } .um-range .hi{ left:0; }
    .um-range .road input::-webkit-slider-thumb{ appearance:none; -webkit-appearance:none; width:var(--k); height:44px; pointer-events:auto; cursor:grab; touch-action:none; }
    .um-range .road input::-moz-range-thumb{ width:var(--k); height:44px; border:0; pointer-events:auto; cursor:grab; touch-action:none; }
    .um-range .road input:focus-visible + .th{ outline:3px solid var(--focus); outline-offset:2px; }
    .um-range .ends{ display:flex; justify-content:space-between; margin:0 calc(var(--k) * -.5); font-size:13px; color:var(--sub); }
    .um-range .nums{ display:flex; flex-wrap:wrap; align-items:flex-end; gap:12px; margin-top:16px; }
    .um-range .nums label{ font-size:14px; } .um-range .nums label span{ display:flex; align-items:center; gap:6px; font-size:16px; }
    .um-range .nums input{ width:72px; height:44px; padding:0 10px; border:1px solid #7b8587; border-radius:4px; text-align:right; }
    .um-range .wide, .um-range .near, .um-range .more{ min-height:44px; padding:0 14px; border:1px solid #7b8587; border-radius:4px; background:#fff; font-weight:700; cursor:pointer; } .um-range .wide{ margin-left:auto; } .um-range :is(.wide, .near, .more):hover{ background:#f0f2f2; }
    .um-range .msg{ min-height:66px; margin:10px 0 0; font-size:14px; line-height:1.55; word-break:auto-phrase; }
    .um-range .res{ min-height:392px; padding:24px 32px; }
    .um-range .num{ font-size:20px; line-height:1.4; }
    .um-range .list{ margin:12px 0 0; padding:0; list-style:none; border-top:1px solid var(--line); }
    .um-range .list li{ display:grid; grid-template-columns:72px 1fr; gap:0 16px; align-items:center; min-height:84px; padding:10px 0; border-bottom:1px solid var(--line); }
    .um-range svg{ width:72px; height:54px; margin-left:-7px; fill:none; stroke:var(--ink); stroke-width:2; }
    .um-range .list b{ display:block; font-size:20px; line-height:1.4; } .um-range .list span{ display:inline-block; margin-right:14px; font-size:14px; color:var(--sub); }
    .um-range .list.all{ height:296px; overflow-y:auto; }      /* 全部出した時は、この中で送る。4件目が半分見えて、続きがあると分かる */
    .um-range .more{ margin-top:12px; } .um-range .zero{ margin-top:12px; padding-top:16px; border-top:1px solid var(--line); } .um-range .zero p{ margin:0 0 12px; word-break:auto-phrase; }
    .um-range .near{ border-color:var(--main); background:var(--main); color:#fff; } .um-range .near:hover{ background:#a03a00; }
    .um-range :is(button, .nums input, .list):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; } .um-range [hidden]{ display:none; }
    @container (max-width:760px){
      .um-range .box{ grid-template-columns:minmax(0, 1fr); } .um-range .pick{ padding:16px 16px 4px; border-right:0; border-bottom:1px solid var(--line); }
      .um-range .now{ font-size:26px; } .um-range .list.all{ height:372px; } .um-range .res{ min-height:380px; padding:16px; } .um-range .nums input{ width:64px; padding:0 8px; } .um-range .wide{ margin-left:0; }
    }
    @media (prefers-reduced-motion:reduce){ .um-range :is(.fill, .bars i){ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), road = $('.road'), lo = $('.lo'), hi = $('.hi'), nlo = $('.nlo'), nhi = $('.nhi'), msg = $('.msg'), list = $('.list'), more = $('.more'), near = $('.near');
    const MIN = 3, MAX = 15, STEP = .5, calm = matchMedia('(prefers-reduced-motion:reduce)');
    // 家賃（万円）・間取り・広さ・駅から何分・築何年
    const ROOMS = [[3.8, '1R', 16, 18, 41], [4.3, '1R', 18, 12, 35], [4.7, '1K', 20, 15, 33], [4.9, '1K', 21, 9, 30], [5.2, '1K', 22, 13, 27], [5.4, '1K', 23, 7, 29], [5.7, '1K', 24, 10, 22], [5.8, '1K', 24, 6, 25], [5.9, '1DK', 28, 14, 26], [6.2, '1K', 25, 5, 18], [6.3, '1DK', 30, 11, 24], [6.4, '1K', 26, 8, 12],
      [6.8, '1DK', 31, 9, 19], [6.9, '1DK', 33, 12, 15], [7.2, '1LDK', 36, 15, 21], [7.4, '1DK', 32, 4, 14], [7.8, '1LDK', 38, 10, 17], [8.3, '1LDK', 40, 8, 11], [8.7, '1LDK', 41, 6, 9], [9.4, '2DK', 46, 13, 20], [9.8, '1LDK', 44, 5, 4], [11.6, '2DK', 52, 9, 10], [12.4, '2LDK', 58, 7, 6], [14.2, '2LDK', 62, 4, 3]];
    const PLAN = {                                     // 間取りの絵（外の壁と、中のしきり）
      '1R':'M8 4h48v40H8zM8 28h16v16M24 34v4', '1K':'M8 4h48v40H8zM26 4v22M26 34v10M8 24h18', '1DK':'M8 4h48v40H8zM34 4v14M34 28v16M8 30h14v14',
      '1LDK':'M6 4h52v40H6zM38 4v14M38 28v16M6 30h14v14M20 24h18', '2DK':'M6 4h52v40H6zM32 4v10M32 22v22M32 25h26M6 30h14v14', '2LDK':'M4 3h56v42H4zM36 3v8M36 19v26M36 24h24M4 32h14v13M18 3v14H4',
    };
    const yen = (v) => (+v).toFixed(1), num = (s) => { const t = String(s).normalize('NFKC').trim(); return /^-?\d*\.?\d+$/.test(t) ? +t : NaN; };      // 「6,5」のように読めない形は、直さずに聞き直す
    const see = (e) => e.scrollIntoView({ block:'nearest' });      // 画面の外にある時だけ、見える所まで送る
    // 続けて押した2打目が、字の替わったボタンや、同じ所に出た別のボタンを押さないようにする（最後に押してから0.4秒）。押している間に字が替わったボタンも、見ていた字と違うので受けない
    let tap = {}, hit = {};
    const twice = (e) => { const b = e.target.closest('button'); return performance.now() - tap.t < 400 && (b === tap.b ? !!b && b.textContent !== tap.word : !!e.detail && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8); };
    root.addEventListener('mousedown', (e) => { if (twice(e)) e.preventDefault(); }, true);      // 焦点も動かさない
    root.addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); hit = { b, word:b?.textContent }; }, true);
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (twice(e) || (e.detail && b && b === hit.b && b.textContent !== hit.word)){ tap.t = performance.now(); e.preventDefault(); return e.stopPropagation(); }
      tap = { b, t:performance.now(), x:e.clientX, y:e.clientY, word:b?.textContent };
    }, true);
    root.addEventListener('keydown', (e) => {                // 押しっぱなしの Enter と、焦点が移った先のボタンへ続けて押した Enter も受けない
      if (e.key === 'Tab') tap = {}; const b = e.target.closest('button'); if (!b || (e.key !== 'Enter' && e.key !== ' ')) return;
      if (e.repeat || (performance.now() - tap.t < 400 && (b !== tap.b || b.textContent !== tap.word))){ tap.t = performance.now(); e.preventDefault(); }
    }, true);

    let open = false, was = [], held = null, pressing = false;           // 全部見ているか・前のつまみの場所（0から1）・つかんだ時の値・いま押している間か
    root.addEventListener('pointerdown', () => { pressing = true; }, true); ['pointerup', 'pointercancel'].forEach((n) => root.addEventListener(n, () => { pressing = false; }, true));

    // 0.5万円ごとの部屋の数を、棒にする
    const bars = Array.from({ length:(MAX - MIN) / STEP }, (_, k) => {
      const i = document.createElement('i'); i.style.setProperty('--h', ROOMS.filter(([p]) => Math.floor((p - MIN) / STEP) === k).length);
      $('.bars').append(i); return i;
    });

    function draw(text = ''){
      const a = +lo.value, b = +hi.value, hit = ROOMS.filter(([p]) => p >= a && p <= b);
      [a, b].forEach((v, k) => {                       // つまみは新しい場所に置いてから、前の場所からすべらせる
        const to = (v - MIN) / (MAX - MIN), d = (was[k] - to) * road.clientWidth; was[k] = to; road.style.setProperty(k ? '--b' : '--a', to);
        if (d && !calm.matches) $(k ? '.th.b' : '.th.a').animate({ transform:[`translateX(${d}px)`, 'none'] }, { duration:90, easing:'ease' });
      });
      road.classList.toggle('meet', b - a <= STEP);
      bars.forEach((i, k) => i.classList.toggle('on', MIN + k * STEP >= a && MIN + (k + 1) * STEP <= b));
      nlo.value = yen(a); nhi.value = yen(b); lo.setAttribute('aria-valuetext', yen(a) + '万円'); hi.setAttribute('aria-valuetext', yen(b) + '万円');
      $('.now').innerHTML = yen(a) + '<small>万円から</small> ' + yen(b) + '<small>万円まで</small>'; msg.textContent = text;
      $('.num').textContent = hit.length ? hit.length + '件' : 'この家賃の部屋はありません';
      list.innerHTML = hit.slice(0, open ? 99 : 3).map(([p, type, m2, walk, age]) => '<li><svg viewBox="0 0 64 48" aria-hidden="true"><path d="' + PLAN[type] + '"/></svg>'
        + '<div><b>' + yen(p) + '万円</b><span>' + [type, m2 + '㎡', '駅から' + walk + '分', '築' + age + '年'].join('</span><span>') + '</span></div></li>').join('');
      list.classList.toggle('all', open && hit.length > 3); list.tabIndex = open && hit.length > 3 ? 0 : -1; list.hidden = !hit.length; more.hidden = hit.length <= 3; more.textContent = open ? '3件だけ見る' : 'ほかの' + (hit.length - 3) + '件も見る';
      // 0件の時は、いちばん近い部屋までの広げ方を出す
      $('.zero').hidden = !!hit.length; if (hit.length) return;
      const gap = ([p]) => p < a ? a - p : p - b, best = ROOMS.reduce((m, r) => gap(r) < gap(m) ? r : m), down = best[0] < a, me = down ? lo : hi;
      const to = (down ? Math.floor : Math.ceil)(best[0] / STEP) * STEP;
      $('.zero p').textContent = 'いちばん近いのは、' + yen(best[0]) + '万円の' + best[1] + 'です。'; near.textContent = (down ? '下を' : '上を') + yen(to) + '万円に広げる';
      near.onclick = () => { me.value = to; draw(); $('.num').focus({ preventScroll:true }); see($('.num')); };      // 結果の件数へ移る
    }
    // つまみを動かす。相手に当たったら、そこで止めて、かたまりごと少しだけ押す
    function slide(me){
      const a = +lo.value, b = +hi.value, text = b - a <= STEP ? 'これ以上はせまくできません（0.5万円の幅）' : ''; if (b - a >= STEP) return draw(text);
      if (me === lo) lo.value = b - STEP; else hi.value = a + STEP; draw(text);
      if (!calm.matches && !road.getAnimations().length) road.animate({ transform:['none', 'translateX(' + (me === lo ? 4 : -4) + 'px)', 'none'] }, { duration:200, easing:'ease-out' });
    }
    lo.addEventListener('input', () => slide(lo)); hi.addEventListener('input', () => slide(hi));
    // 引いている途中の Esc で、つかむ前の値へ戻す。いったん disabled にすると、つまみが手から離れる
    [lo, hi].forEach((me) => me.addEventListener('pointerdown', () => { held = { me, a:lo.value, b:hi.value }; }));
    const free = () => { held = null; }, onKey = (e) => {
      if (e.key !== 'Escape' || !held) return; const { me, a, b } = held; held = null; me.disabled = true; lo.value = a; hi.value = b; draw('動かすのをやめて、元に戻しました'); setTimeout(() => { me.disabled = false; me.focus({ preventScroll:true }); }, 50);
    };
    const outside = [['pointerup', free], ['pointercancel', free], ['keydown', onKey]]; outside.forEach(([n, f]) => document.addEventListener(n, f));
    // 線の上を押したら、近いほうのつまみが来る
    road.addEventListener('pointerdown', (e) => {
      if (e.target !== road && e.target !== $('.fill')) return; const r = road.getBoundingClientRect();
      const v = Math.round((MIN + (e.clientX - r.left) / r.width * (MAX - MIN)) / STEP) * STEP, me = Math.abs(v - lo.value) < Math.abs(v - hi.value) ? lo : hi;
      e.preventDefault(); me.value = v; slide(me); me.focus({ preventScroll:true });
    });
    const show = () => { if (!pressing) see(msg); };      // 押している間は画面を送らない。ボタンが指の下からずれて、押した事が消えるため
    // 数字で書いた時。書いた側の値を決め、ぶつかったら、もう片方を押し広げる（書いた値と入れかえない）
    [nlo, nhi].forEach((n) => n.addEventListener('change', () => {
      const low = n === nlo, wrote = num(n.value), say = [], big = Math.abs(wrote) > 999; if (Number.isNaN(wrote)){ draw('数字で書いてください。例：6.5'); return show(); }
      const v = Math.min(low ? MAX - STEP : MAX, Math.max(low ? MIN : MIN + STEP, Math.round(wrote / STEP) * STEP)); let a = low ? v : +lo.value, b = low ? +hi.value : v;
      if (v !== wrote) say.push((big ? (wrote > 0 ? '大きすぎる数' : '小さすぎる数') : Math.round(wrote * 100) / 100) + 'を' + yen(v) + 'に直しました（0.5万円ずつ、' + (low ? '下は3万〜14.5万円' : '上は3.5万〜15万円') + '）');
      if (b - a < STEP){ if (low) b = a + STEP; else a = b - STEP; say.push((low ? '上' : '下') + 'の家賃も、' + yen(low ? b : a) + '万円に動かしました'); }
      lo.value = a; hi.value = b; draw(say.join('。')); if (say.length) show();
    }));
    $('.pick').addEventListener('submit', (e) => e.preventDefault());
    $('.wide').addEventListener('click', () => { lo.value = MIN; hi.value = MAX; draw('全部の部屋を出しています'); see(msg); });
    // 一覧の高さが変わっても、押したボタンが画面の中で動かないように、その分だけ画面を送る
    more.addEventListener('click', () => { const y = more.getBoundingClientRect().top; open = !open; draw(); list.scrollTop = 0; scrollBy({ top:more.getBoundingClientRect().top - y, behavior:'instant' }); });
    draw();
    return () => outside.forEach(([n, f]) => document.removeEventListener(n, f));
  },
  states:[
    { t:'ふつう', note:'灰色の棒は、いまの範囲に入らない部屋の数です。' },
    { t:'上へ広げた', note:'棒と件数が、動かすのと同時に変わります。', do:async (u) => { for (const v of [8, 8.5, 9, 9.5, 10]){ u.set('.hi', v); await u.wait(60); } u.focus('.hi'); } },
    { t:'つまみが当たった', note:'間の線がつまみと同じ高さになり、1つの塊に見えます。ここから先は動きません。', do:async (u) => { for (const v of [5.5, 6, 6.5, 7, 7.5]){ u.set('.lo', v); await u.wait(60); } } },
    { t:'0件', note:'「ありません」で終わらせず、いちばん近い部屋と、そこまで広げるボタンを出します。', do:async (u) => { u.set('.hi', 11.5); u.set('.lo', 10); } },
    { t:'下に20と書いた', note:'14.5に直した事と、上の家賃も動かした事を、両方とも文で伝えます。', do:async (u) => { u.set('.nlo', '20'); } },
    { t:'全部見る', note:'「しぼらない」と「ほかの21件も見る」を押した所。24件は、右の枠の中で送れます。', do:async (u) => { u.click('.wide'); u.click('.more'); } },
  ],
  from:[['motion-machines/everyday', '端から順にかみ合うファスナー', '左右の形が向き合い、寄せるとすき間なくはまる']],
  recipe:[['つまみ', '幅28px・高さ36px（押せる高さは44px）。片側だけ角を丸くし、平らな面が値の場所'], ['かみ合う', '間の線が高さ4pxから36pxへ、160ミリ秒、cubic-bezier(.2, .8, .3, 1)'], ['当たった時', '4pxだけ押して、200ミリ秒で戻る'], ['刻み', '0.5万円。いちばんせまい幅も0.5万円'], ['棒', '1件につき20px'], ['色', 'つまみ #c24600／範囲の外 #cfd5d6／文字 #1d2526']],
  reduce:'つまみは目盛りから目盛りへすぐ移り、かみ合う時も、すぐ1つの塊になります。',
  prompt:`賃貸の部屋さがしに、家賃の下と上を決めるつまみを作ってください。HTML・CSS・JavaScriptだけで作ります。
【組み方】選べるのは3万〜15万円、0.5万円ずつ。上に、0.5万円ごとの部屋の数を棒で並べる。その下に線を1本引き、つまみを2つ置く。左のつまみは右の面が平ら、右のつまみは左の面が平ら。平らな面が値の場所になる。目もりは3万円・9万円・15万円。「下」「上」の数字の欄と、「しぼらない」ボタンも付ける。右に、部屋の一覧と件数。
【動き】動かすと、範囲の中の棒だけ色（#c24600）が付き、件数もすぐ変わる。0.5万円まで寄せたら止め、間の線を0.16秒でつまみと同じ高さにして、1つの塊に見せる。まだ押したら、4pxだけ動いて戻り、「これ以上はせまくできません（0.5万円の幅）」と書く。
【状態】0件の時は「この家賃の部屋はありません」「いちばん近いのは、9.8万円の1LDKです」と書き、「下を9.5万円に広げる」ボタンを出す。数字の欄で、下に20と書かれたら「20を14.5に直しました」。書いた値がもう片方をこえたら、入れかえずに、もう片方を0.5万円先へ動かし、「上の家賃も、8.5万円に動かしました」と書く。
【使いやすさ】中身は本物の input type="range" を2つ使い、矢印キーで動かせるようにする。引いている途中のEscで、元の値へ戻す。2つを左右にずらして重ねず、どちらもつかめるようにする。線を押したら、近いほうのつまみが来る。読み上げは「6.5万円」のように単位を付ける。
「棒は、その家賃の部屋の数です」と、絵の意味も書く。
【動きを減らす設定】すべらせずに、すぐ移す。
【中身】部屋は24件。家賃は3.8・4.3・4.7・4.9・5.2・5.4・5.7・5.8・5.9・6.2・6.3・6.4・6.8・6.9・7.2・7.4・7.8・8.3・8.7・9.4・9.8・11.6・12.4・14.2万円で、安い順に1R・1K・1DK・1LDK・2DK・2LDKと、広さ（16〜62㎡）・駅からの分・築年数を付ける。はじめは5.0万〜7.5万円の12件。3件だけ見せて「ほかの9件も見る」。各行の左に、外の壁と中のしきりだけを太い線で描いた間取りの絵。
【色】つまみと選んだ範囲 #c24600、範囲の外 #cfd5d6、文字 #1d2526、地は白。`,
});

IT.cols = US.item({
  cls:'um-cols', name:'列の幅の変更と、列の固定ができる表', en:'Resizable and pinned table columns', tags:['表', '列', 'ドラッグ'],
  desc:'野菜の卸の出荷表です。<b>見出しの右はしを引くと列の幅が変わり、いちばんせまい所では、線が太くなって手応えが返ります。</b>固定した列は左へすべって集まり、横へ送っても残ります。固定した列は、見えている幅の4分の3まで（せまい画面では、横に動く所を140px残します）。引っぱらずに、見出しを押して列を選び、上のボタンでも全部できます。',
  html:`
    <div class="box">
      <div class="top"><h3>6月8日（火）の出荷</h3><p>7品・296箱</p><p class="key">太い線より左は、横に送っても残ります</p><button type="button" class="reset">はじめの形に戻す</button></div>
      <div class="tool"><p class="who" id="um-cols-who"><b></b>の列を</p>
        <div class="btns" role="group" aria-labelledby="um-cols-who"><button type="button" data-do="narrow">せまく</button><button type="button" data-do="widen">広く</button><button type="button" data-do="fit">字に合わせる</button><button type="button" data-do="pin">左に固定する</button></div><p class="say" role="status"></p></div>
      <div class="scr" role="region" aria-label="出荷表。横に動かせます" tabindex="0"><table></table><i class="tail"></i><i class="rail" hidden><b></b></i></div>
    </div>`,
  css:`
    .um-cols{
      --main:#1f5a2b;      /* 見出しの行 */
      --pick:#e6f0e2;      /* 選んだ列 */
      --ink:#16211a; --line:#c6d0c4; --sub:#4f5d52; --stop:#a8420c; --focus:#0a5fd0;
      --side:24px;         /* 左右の余白 */
      --ease:cubic-bezier(.2, .7, .3, 1);
      color:var(--ink); background:#fff; font-size:14px; font-variant-numeric:tabular-nums;
    }
    .um-cols button{ font:inherit; color:inherit; }
    .um-cols .top{ display:flex; flex-wrap:wrap; align-items:baseline; gap:0 16px; padding:16px var(--side) 8px; } .um-cols h3{ margin:0; font-size:20px; font-weight:700; line-height:1.5; } .um-cols p{ margin:0; } .um-cols .key{ color:var(--sub); }
    .um-cols .reset{ margin-left:auto; min-height:44px; padding:0; border:0; background:none; text-decoration:underline; text-underline-offset:4px; cursor:pointer; }
    .um-cols .tool{ display:flex; align-items:center; gap:8px 16px; min-height:60px; padding:8px var(--side); border-top:1px solid var(--line); }
    .um-cols .who{ white-space:nowrap; } .um-cols .who b{ display:inline-block; margin-right:4px; padding:1px 8px; background:var(--pick); box-shadow:inset 0 -2px var(--main); font-size:15px; }
    .um-cols .say{ flex:1; min-width:0; line-height:1.55; word-break:auto-phrase; } .um-cols .say.ng{ color:var(--stop); font-weight:700; }
    .um-cols .btns{ display:flex; } .um-cols .btns button{ min-height:44px; margin-left:-1px; padding:0 14px; border:1px solid var(--main); background:#fff; color:var(--main); font-weight:700; white-space:nowrap; cursor:pointer; } .um-cols .btns button:hover{ background:var(--pick); }
    .um-cols .btns [data-do=pin]{ min-width:124px; }
    .um-cols .scr{ position:relative; overflow-x:auto; border-top:2px solid var(--main); scroll-snap-type:x mandatory; }      /* 列の切れ目で止める。半分かくれた列が、空の列に見えないように */
    .um-cols thead th:not(.pin){ scroll-snap-align:start; }
    /* 表の右の空き。名前の無い列に見えないように、線を引かず、表の外の色にする */
    .um-cols .tail{ position:absolute; top:0; bottom:0; background:#e9ebe9; } .um-cols .soft + .tail{ transition:left .22s var(--ease), width .22s var(--ease); }
    .um-cols .more:not(:focus-visible){ -webkit-mask-image:linear-gradient(to left, rgb(0 0 0 / .3), #000 32px); mask-image:linear-gradient(to left, rgb(0 0 0 / .3), #000 32px); }      /* 右に続きがある間は、はしをうすくする */
    .um-cols table{ width:0; table-layout:fixed; border-collapse:separate; border-spacing:0; line-height:1.4;
      background:repeating-linear-gradient(var(--pick) 0 43px, var(--line) 43px 44px); }      /* 列が動く間の空きは、選んだ列の色で埋まって見える */
    .um-cols th, .um-cols td{ position:relative; height:44px; padding:0 12px; border-right:1px solid var(--line); border-bottom:1px solid var(--line); background:#fff; text-align:left; font-weight:400; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .um-cols .r{ text-align:right; }
    .um-cols thead th{ padding:0; border-color:#52805b; background:var(--main); color:#fff; overflow:visible; }
    .um-cols .soft thead th{ transition:width .22s var(--ease); }
    .um-cols .nm{ display:block; width:100%; height:44px; padding:0 12px; border:0; background:none; font-weight:700; text-align:inherit; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; cursor:pointer; } .um-cols .nm:hover{ text-decoration:underline; text-underline-offset:4px; }
    .um-cols tbody tr > :first-child, .um-cols th:first-child .nm{ padding-left:var(--side); }      /* いちばん左の字を、上の見出しとそろえる */
    .um-cols .on{ background:var(--pick); } .um-cols thead .on{ background:var(--pick); color:var(--ink); }
    /* 引く所。見た目は細い線、つかめる幅は24px */
    .um-cols .rz{ position:absolute; z-index:1; top:0; right:-12px; width:24px; height:44px; cursor:col-resize; touch-action:none; }
    .um-cols .rz::after{ content:""; position:absolute; left:11px; top:12px; width:2px; height:20px; background:#fff; } .um-cols .on .rz::after{ background:var(--main); }
    .um-cols .rz:hover::after{ top:0; height:44px; }
    .um-cols tr :last-child .rz{ right:0; } 
    /* 固定した列。横へ送っても左に残る */
    .um-cols .pin{ position:sticky; z-index:2; } .um-cols thead .pin{ z-index:3; } .um-cols .edge{ border-right:3px solid var(--main); }
    /* 引いている間の、縦の線と、幅の札 */
    .um-cols .rail{ position:absolute; z-index:4; top:0; bottom:0; left:0; width:2px; margin-left:-2px; background:var(--ink); pointer-events:none; }
    .um-cols .rail b{ position:absolute; top:52px; left:10px; padding:2px 8px; background:var(--ink); color:#fff; font-size:13px; font-style:normal; white-space:nowrap; } .um-cols .rail.left b{ left:auto; right:10px; }
    .um-cols .rail.hit{ width:6px; margin-left:-4px; background:var(--stop); } .um-cols .rail.hit b{ background:var(--stop); }
    .um-cols .scr:focus-visible{ outline:3px solid var(--focus); outline-offset:-3px; } .um-cols button:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; } .um-cols .nm:focus-visible{ outline-offset:-4px; --focus:#fff; } .um-cols .on .nm:focus-visible{ --focus:#0a5fd0; }
    .um-cols [hidden]{ display:none; }
    @container (max-width:760px){
      .um-cols .box{ --side:16px; } .um-cols .top{ padding-top:12px; } .um-cols .tool{ flex-direction:column; align-items:stretch; } .um-cols .say{ min-height:44px; }
      .um-cols .btns{ display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; } .um-cols .btns button{ margin:0; }
    }
    @container (max-width:560px){ .um-cols .btns{ grid-template-columns:1fr 1fr; } } @container (max-width:340px){ .um-cols .key{ order:1; flex-basis:100%; } }
    @media (prefers-reduced-motion:reduce){ .um-cols .soft thead th, .um-cols .soft + .tail{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)], table = $('table'), wrap = $('.scr'), rail = $('.rail'), say = $('.say'), calm = matchMedia('(prefers-reduced-motion:reduce)');
    // 列の名前・はじめの幅・1なら右にそろえる
    const MIN = 72, MAX = 360, COLS = [['品名', 132], ['産地', 104], ['規格', 112], ['箱', 72, 1], ['1箱の値段', 104, 1], ['出荷先', 160], ['積みこみ', 104], ['備考', 236]];
    const DATA = [
      ['トマト', '日向沢', 'M・4kg', 62, '1,480円', '中央市場 東棟', '4:30', '赤みの強い物を上の段に'],
      ['きゅうり', '高瀬', 'A・5kg', 48, '1,150円', '中央市場 東棟', '4:30', ''],
      ['なす', '西の谷', 'L・4kg', 35, '1,320円', '中央市場 西棟', '5:00', ''],
      ['レタス', '北の原', '16玉', 54, '1,680円', '港の青果センター', '3:50', '保冷車。下に重い箱を置かない'],
      ['とうもろこし', '北の原', '2L・20本', 40, '2,240円', '港の青果センター', '3:50', '朝どり。昼までに届ける'],
      ['枝豆', '砂丘', '200g・20袋', 36, '3,100円', '駅前の直売所', '6:15', ''],
      ['メロン', '砂丘', '2L・5玉', 21, '4,800円', '駅前の直売所', '6:15', '1箱ずつ緩衝材を入れる'],
    ];
    let w, pins, W, P, now, drag = null, seen = false, stops = [], max = 0;      // 使う人が決めた幅と固定・いま見せている幅と固定・選んでいる列・引いている列・枠の幅を1度見たか・列の切れ目・いちばん右まで送った所

    // 続けて押した2打目が、字の替わったボタンや、同じ所に出た別のボタンを押さないようにする（最後に押してから0.4秒）。押している間に字が替わったボタンも、見ていた字と違うので受けない
    let tap = {}, hit = {};
    const twice = (e) => { const b = e.target.closest('button'); return performance.now() - tap.t < 400 && (b === tap.b ? !!b && b.textContent !== tap.word : !!e.detail && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8); };
    root.addEventListener('mousedown', (e) => { if (twice(e)) e.preventDefault(); }, true);      // 焦点も動かさない
    root.addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); hit = { b, word:b?.textContent }; }, true);
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (twice(e) || (e.detail && b && b === hit.b && b.textContent !== hit.word)){ tap.t = performance.now(); e.preventDefault(); return e.stopPropagation(); }
      tap = { b, t:performance.now(), x:e.clientX, y:e.clientY, word:b?.textContent };
    }, true);
    root.addEventListener('keydown', (e) => {                // 押しっぱなしの Enter と、焦点が移った先のボタンへ続けて押した Enter も受けない
      if (e.key === 'Tab') tap = {}; const b = e.target.closest('button'); if (!b || (e.key !== 'Enter' && e.key !== ' ')) return;
      if (e.repeat || (performance.now() - tap.t < 400 && (b !== tap.b || b.textContent !== tap.word))){ tap.t = performance.now(); e.preventDefault(); }
    }, true);

    const attr = (k) => ' data-c="' + k + '"' + (COLS[k][2] ? ' class="r"' : '');
    table.innerHTML = '<thead><tr>' + COLS.map(([n], k) => '<th scope="col"' + attr(k) + '><button type="button" class="nm" aria-pressed="false">' + n + '</button><span class="rz" aria-hidden="true"></span></th>').join('') + '</tr></thead>'
      + '<tbody>' + DATA.map((d) => '<tr>' + d.map((v, k) => k ? '<td' + attr(k) + ' title="' + v + '">' + v + '</td>' : '<th scope="row"' + attr(k) + ' title="' + v + '">' + v + '</th>').join('') + '</tr>').join('') + '</tbody>';
    const cells = (k) => $$('[data-c="' + k + '"]'), head = (k) => cells(k)[0], tell = (t, bad) => { say.textContent = t; say.classList.toggle('ng', !!bad); };
    const see = (e) => e.scrollIntoView({ block:'nearest' });      // 画面の外にある時だけ、見える所まで送る
    const tail = $('.tail'), more = () => wrap.classList.toggle('more', !drag && wrap.scrollLeft < max - 1);
    const order = () => [...P, ...COLS.map((_, k) => k).filter((k) => !P.includes(k))];

    function draw(){
      let left = 0, at = 0;
      COLS.forEach((_, k) => {
        head(k).style.width = W[k] + 'px'; head(k).firstChild.setAttribute('aria-pressed', String(k === now));
        cells(k).forEach((c) => { c.classList.toggle('on', k === now); c.classList.toggle('pin', P.includes(k)); c.classList.toggle('edge', k === P.at(-1)); c.style.left = ''; });
      });
      P.forEach((k) => { cells(k).forEach((c) => { c.style.left = left + 'px'; }); left += W[k]; }); wrap.style.scrollPaddingLeft = left + 'px';
      stops = order().slice(P.length).map((k) => { at += W[k]; return at - W[k]; });
      const over = left + at - wrap.clientWidth; max = over > 0 ? stops.find((s) => s >= over) || over : 0;      // 右のはしでも列の切れ目で止まるように、足りない分だけ、表の右に空きを足す
      tail.style.left = left + at + 'px'; tail.style.width = max - over + 'px'; more();
      $('.who b').textContent = COLS[now][0]; $('[data-do=pin]').textContent = P.includes(now) ? '固定を外す' : '左に固定する';
    }
    // 固定できる幅。見えている幅の4分の3まで。せまい画面では、横に動く所を140px残す
    const room = () => Math.floor(Math.min(wrap.clientWidth * .75, wrap.clientWidth - 140)), sum = (but) => P.reduce((s, k) => s + (k === but ? 0 : W[k]), 0), limit = (k) => P.includes(k) ? Math.max(MIN, Math.min(MAX, room() - sum(k))) : MAX;
    const most = (k) => limit(k) < MAX ? '横に動く所を残すため、固定した列はここまでです' : 'いちばん広い幅です';
    // 使う人が決めた幅と固定（w・pins）は変えずに、見せる分（W・P）だけを枠の幅に合わせる。後から固定した列から外す
    function trim(){
      const V = room(); W = [...w]; P = [...pins]; if (V < MIN) return;      // 枠がまだ無い時と、ごく細い時は、減らさない
      while (P.length > 1 && sum() > V) P.pop(); P.forEach((k) => { W[k] = Math.max(MIN, Math.min(W[k], V - sum(k))); });
    }
    const line = () => $$('tr').forEach((tr) => tr.append(...order().map((k) => tr.querySelector('[data-c="' + k + '"]')))), put = (k, v) => { if (v !== W[k]) w[k] = W[k] = v; };
    // 幅をなめらかに替える（ボタンから替えた時だけ。引いている間は、指にそのままついていく）
    function size(k, v){ const to = Math.round(Math.min(limit(k), Math.max(MIN, v))); table.classList.add('soft'); put(k, to); draw(); return to; }
    // 列の並びを替えて、前の場所からすべらせる
    function sort(change){
      const was = COLS.map((_, k) => head(k).getBoundingClientRect().left); change(); trim(); line(); draw(); if (calm.matches) return;
      COLS.forEach((_, k) => {
        const d = was[k] - head(k).getBoundingClientRect().left; if (!d) return;
        cells(k).forEach((c) => c.animate({ transform:[`translateX(${d}px)`, 'none'] }, { duration:320, easing:'cubic-bezier(.3, .7, .2, 1)' }));
      });
    }
    function show(k){                                      // 半分かくれた列を、全部見せる
      if (P.includes(k)) return; const a = stops[order().indexOf(k) - P.length], room = wrap.clientWidth - sum(), end = a + W[k] - room;
      if (a < wrap.scrollLeft) wrap.scrollLeft = a; else if (end > wrap.scrollLeft) wrap.scrollLeft = W[k] > room ? a : stops.find((s) => s >= end);
    }
    function choose(k, see){
      now = k; draw(); if (see) show(k); tell('「' + COLS[k][0] + '」の列　幅' + W[k] + 'px' + (P.includes(k) ? '・固定中' : ''));
    }
    function pin(){
      const name = COLS[now][0];
      if (P.includes(now)){ sort(() => { pins = P.filter((k) => k !== now); }); return tell('「' + name + '」の固定を外し、元の場所に戻しました'); }
      const last = P.at(-1); if (sum() + W[now] > room()){        // 横に動く所が足りなくなるなら、断る
        if (!calm.matches) cells(now).forEach((c) => c.animate({ transform:['none', 'translateX(-9px)', 'none'] }, { duration:240, easing:'ease-out' }));
        return tell('横に動く所が足りなくなります。先に「' + COLS[last ?? now][0] + '」' + (!P.length ? 'をせまくしてください' : sum(last) + MIN + W[now] <= room() ? 'をせまくするか、固定を外してください' : 'の固定を外してください'), true);
      }
      sort(() => { pins = [...P, now]; }); tell('「' + name + '」を左に固定しました。横へ送っても残ります');
    }
    // その列でいちばん長い字の幅を測る
    function fit(k){
      const r = document.createRange();
      return Math.max(...cells(k).map((c, i) => { r.selectNodeContents(i ? c : c.firstChild); return Math.ceil(r.getBoundingClientRect().width); })) + (order()[0] === k ? 40 : 28);      // 足す分は、左右の余白と線
    }

    [$('.btns'), $('.reset')].forEach((x) => x.addEventListener('click', () => { see(say); see($('.who')); }));
    $('.btns').addEventListener('click', (e) => {
      const d = e.target.dataset.do, name = '「' + COLS[now][0] + '」'; if (!d) return; show(now); if (d === 'pin'){ pin(); return show(now); }      // 画面の外の列でも、変わるのが見えるように、表を送る
      const was = W[now], to = size(now, d === 'fit' ? fit(now) : was + (d === 'widen' ? 24 : -24)), stuck = to === was && d !== 'fit';
      tell(stuck ? name + 'は' + to + 'px。' + (to === MIN && d === 'narrow' ? 'いちばんせまい幅です' : most(now)) : name + 'の幅を' + to + 'pxにしました', stuck); show(now);
    });
    table.addEventListener('click', (e) => { const b = e.target.closest('.nm'); if (b){ choose(+b.parentNode.dataset.c, true); see(say); } });
    wrap.addEventListener('scroll', more); table.addEventListener('focusin', (e) => { if (e.target.matches('.nm:focus-visible')) show(+e.target.parentNode.dataset.c); });
    table.addEventListener('dblclick', (e) => {
      const z = e.target.closest('.rz'); if (!z) return;
      choose(+z.parentNode.dataset.c); tell('「' + COLS[now][0] + '」の幅を、字に合わせて' + size(now, fit(now)) + 'pxにしました');
    });

    // 見出しの右はしを引く
    const rule = () => {                                  // 縦の線を、列の右はしに合わせる。札は、はみ出す側なら左に出す
      const r = head(drag.k).getBoundingClientRect(), W = wrap.getBoundingClientRect();
      rail.style.transform = `translateX(${r.right - W.left + wrap.scrollLeft}px)`; rail.classList.toggle('left', r.right - W.left > wrap.clientWidth - 150);
    };
    table.addEventListener('pointerdown', (e) => {
      const z = e.target.closest('.rz'); if (!z || e.button) return; e.preventDefault();
      const k = +z.parentNode.dataset.c; table.classList.remove('soft'); choose(k); drag = { k, x:e.clientX, w:W[k], own:w[k], hit:false }; try{ z.setPointerCapture(e.pointerId); }catch{} drag.held = z.hasPointerCapture(e.pointerId);
      more(); rail.hidden = false; rail.className = 'rail'; rail.firstChild.textContent = W[k] + 'px'; rule();
    });
    table.addEventListener('pointermove', (e) => {
      if (!drag) return; if (e.pointerType === 'mouse' && !e.buttons) return drag.held ? end() : undefined;      // 窓の外で離されていた時
      const want = drag.w + e.clientX - drag.x, max = limit(drag.k), v = Math.round(Math.min(max, Math.max(MIN, want))), hit = want < MIN || want > max;
      put(drag.k, v); draw(); rule(); rail.classList.toggle('hit', hit);
      say.textContent = '「' + COLS[drag.k][0] + '」の列　幅' + v + 'px' + (hit ? want < MIN ? '（いちばんせまい）' : '（ここまで）' : ''); rail.firstChild.textContent = v + 'px';
      if (hit && !drag.hit && !calm.matches) rail.animate({ translate:['0', (want < MIN ? '-7px' : '7px'), '0'] }, { duration:200, easing:'ease-out' });   // 当たった瞬間だけ、少し行きすぎて戻る
      drag.hit = hit;
    });
    const end = () => {
      if (!drag) return; const { k, hit } = drag; drag = null; rail.hidden = true; more();
      tell('「' + COLS[k][0] + '」の幅を' + W[k] + 'pxにしました' + (hit ? '。' + (W[k] === MIN ? 'いちばんせまい幅です' : most(k)) : '')); sync();      // 引いている間に枠の幅が変わっていたら、ここで合わせる
    };
    // 引いている途中の Esc と、指が取り上げられた時は、引く前の幅へ戻す
    const undo = () => {
      if (!drag) return; const { k, w:was, own } = drag; drag = null; W[k] = was; w[k] = own; rail.hidden = true; draw(); tell('引くのをやめて、「' + COLS[k][0] + '」を' + was + 'pxに戻しました'); sync();
    }, onKey = (e) => { if (e.key === 'Escape') undo(); };
    table.addEventListener('pointerup', end); table.addEventListener('pointercancel', undo); document.addEventListener('keydown', onKey);
    $('.reset').addEventListener('click', () => {
      table.classList.add('soft'); sort(() => { w = COLS.map((c) => c[1]); pins = [0]; });
      wrap.scrollTo({ left:0, behavior:calm.matches ? 'auto' : 'smooth' }); tell('幅と固定を、はじめの形に戻しました');
    });

    // 画面の幅が変わったら、固定した列を見せる分だけ合わせ直す。開いた時は、何も言わない
    const sync = () => {
      if (wrap.clientWidth < 240 || drag) return; if (!seen && now === 5 && wrap.clientWidth < 560) now = 1;      // はじめに選んでおく列。せまい画面では、幅が変わるのが見える「産地」にする
      const key = () => P + '/' + P.map((k) => W[k]), was = key(); trim(); table.classList.remove('soft');
      if (key() !== was) line(); draw(); if (seen && key() !== was){
        const t = P.length < pins.length || W.some((v, k) => v < w[k]) ? '画面がせまい間は、固定した列を減らします。広げると元に戻ります' : '画面が広がったので、固定した列を元に戻しました'; if (say.textContent !== t) tell(t);
      }
      seen = true;
    }, watch = new ResizeObserver(sync);
    w = COLS.map((c) => c[1]); pins = [0]; now = 5; trim(); draw(); watch.observe(wrap); tell('見出しを押すと、変える列を選べます。見出しの右はしを引いても、幅が変わります'); return () => { watch.disconnect(); document.removeEventListener('keydown', onKey); };
  },
  states:[
    { t:'ふつう', note:'「品名」は固定してあります。色の付いた列が、上のボタンで変える相手です。' },
    { t:'引いている途中', note:'縦の線と幅の数が出て、下の行まで同時に動きます。', do:async (u) => { await u.drag(u.$$('.rz')[1], 44, 0, 400, false); } },
    { t:'いちばんせまい', note:'72pxで止まります。線が太くなり、指がその先へ行っても、列は動きません。', do:async (u) => { await u.drag(u.$$('.rz')[1], -64, 0, 400, false); } },
    { t:'字に合わせた', note:'いちばん長い字が、ちょうど入る幅です。見出しの右はしを2回押しても同じです。', do:async (u) => { u.click(u.$$('.nm')[7]); u.click('[data-do=fit]'); await u.wait(300); } },
    { t:'2列を固定して送った', note:'「品名」と「箱」が左に残ります。ほかの列は下をくぐり、いつも列の切れ目で止まります。', do:async (u) => { if (u.$('.scr').clientWidth < 430){ u.click(u.$$('.nm')[0]); for (let i = 0; i < 3; i++) u.click('[data-do=narrow]'); }      // せまい画面では、先に「品名」をせまくする
      u.click(u.$$('.nm')[3]); u.click('[data-do=pin]'); await u.wait(350); u.$('.scr').scrollLeft = 260; } },
    { t:'固定しすぎ', note:'横に動く所が足りなくなる時は、列が少し動いて戻り、先にすることを書きます。', do:async (u) => { for (const n of ['出荷先', '備考', '産地', '規格']){ u.click(u.$$('.nm').find((b) => b.textContent === n)); u.click('[data-do=pin]'); await u.wait(60); } } },
  ],
  from:[['motion-machines/vehicle', '貨物列車の連結の遊び', '1つを引くと、つながった先まで順にずれ、遊びが無くなった所で止まる']],
  recipe:[['列の幅', 'いちばんせまい72px・いちばん広い360px。ボタンは24pxずつ'], ['引く所', '見た目は2pxの線、つかめる幅は24px'], ['止まった時', '線を2pxから6pxに太くし、7px行きすぎて200ミリ秒で戻す'], ['ボタンで幅を替える', '220ミリ秒、cubic-bezier(.2, .7, .3, 1)'], ['固定する列が集まる', '320ミリ秒、cubic-bezier(.3, .7, .2, 1)'], ['固定できる量', '固定した列の幅の合計が、見えている幅の4分の3まで。横に動く所は、140pxより少なくしない。画面がせまい間だけ減らし、広げると戻す'], ['横に送る', 'scroll-snap-type:x mandatory で、列の切れ目に止める。右に続きがある間は、はしの32pxをうすくする'], ['色', '見出し #1f5a2b／選んだ列 #e6f0e2／止まった線 #a8420c']],
  reduce:'幅も列の並びも、すべらせずにすぐ替えます。引いている間は、指と同じに動きます。',
  prompt:`野菜の出荷表で、列の幅を変えたり、列を左に固定したりできるようにしてください。HTML・CSS・JavaScriptだけで作ります。
【組み方】本物の table を table-layout:fixed で作り、横に動かせる枠に入れる。見出しを押すと、その列が選ばれる。表の上に「出荷先の列を」と、選んだ列の名前を書き、すぐ右に「せまく」「広く」「字に合わせる」「左に固定する」のボタンを置く。
【動き】見出しの右はしを引くと、幅が指についてくる。縦の線と「148px」の札を出す。72pxで止め、線を太く（2pxから6px）して7pxだけ行きすぎて0.2秒で戻す。途中のEscで元の幅へ。固定した列は0.32秒で左へすべって集まり、position:sticky で残る。列がよけた跡は、選んだ列の色（#e6f0e2）で埋める。
【状態】いちばんせまい・いちばん広い時は、そのことを文で伝える。固定した列の合計は、見えている幅の4分の3までで、横に動く所を140px残す。こえる時は断り、「先に「品名」の固定を外してください」と書く。画面がせまい間は見せる幅だけを縮め、使う人が決めた幅は別に持って、広げたら戻す。「はじめの形に戻す」を付ける。
【使いやすさ】横に送ったら、列の切れ目で止める。右に続きがある間は、はしをうすくする。引っぱらなくても、上のボタンで全部できるようにし、選んだ列が画面の外なら、見える所まで表を送ってから替える。引く所の幅は24px。切れた字は title で読めるようにし、右はしを2回押すと字に合わせる。「太い線より左は、横に送っても残ります」と、画面にも書く。続けて2回押しても、1回と数える。
【動きを減らす設定】すべらせずに、すぐ替える。
【中身】見出しは「6月8日（火）の出荷」、7品・296箱。列とはじめの幅：品名132・産地104・規格112・箱72・1箱の値段104・出荷先160・積みこみ104・備考236px。いちばん広い幅は360px。はじめは品名を固定し、出荷先（狭い画面では、見えている産地）を選んでおく。中身は「トマト／日向沢／M・4kg／62／1,480円／中央市場 東棟／4:30／赤みの強い物を上の段に」「きゅうり／高瀬／A・5kg／48／1,150円／中央市場 東棟／4:30」「なす／西の谷／L・4kg／35／1,320円／中央市場 西棟／5:00」「レタス／北の原／16玉／54／1,680円／港の青果センター／3:50／保冷車。下に重い箱を置かない」「とうもろこし／北の原／2L・20本／40／2,240円／港の青果センター／3:50／朝どり。昼までに届ける」「枝豆／砂丘／200g・20袋／36／3,100円／駅前の直売所／6:15」「メロン／砂丘／2L・5玉／21／4,800円／駅前の直売所／6:15／1箱ずつ緩衝材を入れる」。
【色】見出しの行 #1f5a2b、線 #c6d0c4、文字 #16211a、止まった線 #a8420c、地は白。`,
});

IT.guard = US.item({
  cls:'um-guard', name:'公開の2段スイッチ（守りを外してから押す）', en:'Two-step publish switch', tags:['公開', '確認', 'まちがいを防ぐ'],
  desc:'大学の合格発表を公開する、やり直しのきかない場面です。公開のボタンは、ふだんは板の下にあります。<b>確かめる印を1つ付けると留め金が1本抜け、2本とも抜けた時だけ、守りの板が開きます。</b>開いても、8秒で自動で閉じます。Esc でも閉じます。板が閉じるたびに印は外れ、留め金も戻るので、取り下げる時も同じ2段です。',
  html:`
    <div class="box">
      <p class="org">入試課</p>
      <div class="top"><h3>2027年度 一般選抜の合格発表</h3><p class="now"></p></div>
      <dl><div><dt>発表の予定</dt><dd>2月19日（金）10時00分</dd></div><div><dt>いまの時刻</dt><dd class="clock"></dd></div><div><dt>受験番号</dt><dd>1,284件</dd></div><div><dt>見られる人</dt><dd>ページを開いた全員</dd></div></dl>
      <fieldset class="two"><legend data-swap="取り下げる前に確かめる">公開の前に確かめる</legend>
        <label><input type="checkbox"><span data-swap="取り下げる理由を課長に伝えた">合格者の名簿と件数が同じ</span></label><label><input type="checkbox"><span data-swap="受験生への知らせを用意した">発表の文を2人で読み合わせた</span></label></fieldset>
      <div class="lock">
        <button type="button" class="guard">守りを外す</button>
        <div class="slot"><button type="button" class="fire" data-swap="公開を取り下げる" disabled>いま公開する</button><i class="post" aria-hidden="true"></i><div class="plate" aria-hidden="true"><span data-swap="公開中です">守りがかかっています</span><i class="bolt"></i><i class="bolt"></i></div></div>
        <i class="left" aria-hidden="true"></i>
      </div>
      <div class="under"><p class="msg" role="status"></p><label class="set">守りが戻るまで<select><option value="5">5秒</option><option value="8" selected>8秒</option><option value="20">20秒</option><option value="0">戻さない</option></select></label></div>
    </div>`,
  css:`
    .um-guard{
      --navy:#1b2a4f;      /* 守りの板と文字 */
      --fire:#b52a12;      /* 公開のボタン */
      --bolt:#f3c64e;      /* 留め金 */
      --base:#eef0f4; --line:#b9c0cd; --sub:#4c566c; --focus:#0a62d6;
      --open:300ms;        /* 板が開く長さ */
      color:var(--navy); background:var(--base);
    }
    .um-guard :is(button, select){ font:inherit; color:inherit; }
    .um-guard .box{ padding:20px 32px 20px; }
    .um-guard p{ margin:0; } .um-guard .org{ font-size:14px; }
    .um-guard .top{ display:flex; flex-wrap:wrap; justify-content:space-between; align-items:baseline; gap:0 24px; padding-bottom:10px; border-bottom:2px solid var(--navy); }
    .um-guard h3{ margin:0; font:700 26px/1.45 "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif JP", serif; word-break:auto-phrase; } .um-guard .now{ font-weight:700; }
    .um-guard dl{ display:grid; grid-template-columns:auto auto auto 1fr; gap:0 40px; margin:0; padding:10px 0; border-bottom:1px solid var(--line); } .um-guard dt{ font-size:13px; color:var(--sub); } .um-guard dd{ margin:0; font-variant-numeric:tabular-nums; }
    .um-guard .two{ display:flex; flex-wrap:wrap; gap:0 32px; min-width:0; margin:12px 0; padding:0; border:0; } .um-guard legend{ padding:0; font-size:15px; font-weight:700; }
    .um-guard .two label{ display:flex; align-items:center; gap:10px; min-height:44px; cursor:pointer; } .um-guard .two input{ flex:none; width:22px; height:22px; margin:0; accent-color:var(--navy); }
    /* 左が守りのボタン、右が公開のボタン。右には板がかぶさっている */
    .um-guard .lock{ position:relative; display:grid; grid-template-columns:220px minmax(0, 1fr); border:3px solid var(--navy); border-radius:6px; background:#fff; overflow:hidden; }
    .um-guard .guard{ position:relative; z-index:2; min-height:80px; border:0; border-right:3px solid var(--navy); background:#fff; font-size:17px; font-weight:700; cursor:pointer; } .um-guard .guard:hover{ background:#dfe5f2; }
    .um-guard .slot{ position:relative; min-height:80px; padding-right:37px; }
    .um-guard .fire{ display:block; width:100%; height:100%; min-height:80px; border:0; background:var(--fire); color:#fff; font-size:20px; font-weight:700; cursor:pointer; } .um-guard .fire:hover{ background:#94200c; } .um-guard .fire:disabled{ cursor:default; } .um-guard .guard[aria-disabled=true]{ color:#66708a; cursor:default; }
    /* 右の柱と、留め金がはまる2つの穴。抜けると、穴が空いて見える */
    .um-guard .post{ position:absolute; right:0; top:0; bottom:0; width:37px; border-left:3px solid var(--navy); background:#fff; }
    .um-guard .post::before, .um-guard .post::after{ content:""; position:absolute; left:0; top:18px; width:22px; height:14px; border:2px solid var(--navy); border-left:0; border-radius:0 2px 2px 0; background:#cfd6e4; } .um-guard .post::after{ top:auto; bottom:18px; }
    .um-guard .plate{ position:absolute; inset:0 34px 0 0; display:grid; place-items:center; background:repeating-linear-gradient(-45deg, transparent 0 14px, rgb(255 255 255 / .07) 14px 28px), var(--navy); color:#fff; transition:transform var(--open) cubic-bezier(.5, 0, .2, 1); }
    .um-guard .plate span{ padding:2px 12px; background:var(--navy); font-weight:700; }
    .um-guard .open .plate{ transform:translateX(calc(-100% - 34px)); }
    /* 留め金。確かめた数だけ、柱の穴から抜ける */
    .um-guard .bolt{ position:absolute; right:-20px; top:18px; width:46px; height:14px; border-radius:2px; background:var(--bolt); transition:transform 180ms cubic-bezier(.3, .7, .3, 1) var(--after, 0ms); } .um-guard .bolt + .bolt{ top:auto; bottom:18px; }
    .um-guard .bolt.off{ transform:translateX(-32px); }
    .um-guard .left{ position:absolute; z-index:3; left:0; right:0; bottom:0; height:6px; background:var(--bolt); transform:scaleX(0); transform-origin:left; }
    .um-guard .under{ display:flex; justify-content:space-between; align-items:flex-start; gap:8px 24px; margin-top:10px; } .um-guard .msg{ flex:1; min-height:60px; padding-top:8px; line-height:1.6; word-break:auto-phrase; } .um-guard .msg.ng{ color:#9c1f0a; font-weight:700; }
    .um-guard .set{ display:flex; align-items:center; gap:10px; font-size:14px; white-space:nowrap; } .um-guard select{ height:44px; padding:0 8px; border:1px solid var(--sub); border-radius:4px; background:#fff; }
    .um-guard :is(button, input, select):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; } .um-guard .lock button:focus-visible{ outline-offset:-7px; } .um-guard .fire:focus-visible{ --focus:#fff; }
    @container (max-width:640px){
      .um-guard .box{ padding:14px 16px; } .um-guard h3{ font-size:22px; } .um-guard dl{ grid-template-columns:1fr; } .um-guard dl div{ display:grid; grid-template-columns:72px 1fr; align-items:baseline; } .um-guard .two{ flex-direction:column; }
      .um-guard .lock{ grid-template-columns:minmax(0, 1fr); } .um-guard .guard{ min-height:56px; border-right:0; border-bottom:3px solid var(--navy); } .um-guard .under{ flex-direction:column; } .um-guard .set{ order:-1; } .um-guard .msg{ min-height:78px; padding:0; }
      .um-guard .plate{ justify-content:start; } .um-guard .plate span{ padding:2px 8px 2px 14px; font-size:15px; }
    }
    @media (prefers-reduced-motion:reduce){ .um-guard :is(.plate, .bolt){ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)], lock = $('.lock'), guard = $('.guard'), fire = $('.fire'), plate = $('.plate'), left = $('.left'), msg = $('.msg'), wait = $('select'), checks = $$('.two input'), bolts = $$('.bolt');
    const calm = matchMedia('(prefers-reduced-motion:reduce)'), START = '2つとも確かめると、守りを外せます', clock = () => '10時0' + min + '分';      // 本番では、サーバーの時刻を使う
    let live = false, now = 'まだ公開していません', min = 0, timer = 0, run = null, soon = 0;             // 公開中か・右上の文・いまの分・待ち時間・残り時間の線・「守りを外す」「守りをかける」を受け始める時刻
    const tell = (t, bad) => { msg.textContent = t; msg.classList.toggle('ng', !!bad); };
    const see = (e) => e.scrollIntoView({ block:'nearest' });      // 画面の外にある時だけ、見える所まで送る

    function draw(){
      bolts.forEach((b, k) => b.classList.toggle('off', checks[k].checked));
      $('.now').textContent = now; $('.clock').textContent = clock(); guard.textContent = lock.classList.contains('open') ? '守りをかける' : '守りを外す';
    }
    const swap = () => $$('[data-swap]').forEach((e) => { const t = e.textContent; e.textContent = e.dataset.swap; e.dataset.swap = t; });      // 公開の前と後で、字を入れかえる
    // 板が閉じたら、印を外して留め金も戻す。次に開ける時も、はじめから確かめる
    function shut(text){
      const had = document.activeElement === fire; clearTimeout(timer); if (run){ run.onfinish = null; run.cancel(); run = null; }
      lock.style.setProperty('--after', lock.classList.contains('open') ? '300ms' : '0ms'); lock.classList.remove('open'); fire.disabled = true; checks.forEach((c) => { c.checked = false; }); draw(); tell(text); soon = performance.now() + 400; if (had){ guard.focus({ preventScroll:true }); see(msg); see(guard); }
    }
    function open(){
      const rest = checks.filter((c) => !c.checked).map((c) => '「' + c.nextElementSibling.textContent + '」');
      if (rest.length){                                  // 留め金が残っていると、板は少し動いて引っかかる
        if (!calm.matches) plate.animate({ transform:['none', 'translateX(-10px)', 'translateX(-7px)', 'translateX(-10px)', 'none'] }, { duration:320, easing:'ease-out' });
        return tell('先に' + rest.join('と') + 'に印を付けてください', true);
      }
      lock.classList.add('open'); draw(); soon = performance.now() + 400; const sec = +wait.value;
      timer = setTimeout(() => { fire.disabled = false; }, 300);       // 開ききるまで押せない。続けて2回押しても、公開にはならない
      tell('守りを外しました。' + (sec ? sec + '秒で自動で戻ります。Escでも戻せます' : '使い終わったら「守りをかける」かEscで戻してください'));
      if (!sec) return;
      run = left.animate({ transform:['scaleX(1)', 'scaleX(0)'] }, { duration:sec * 1000, easing:calm.matches ? 'steps(' + sec + ')' : 'linear' });
      run.onfinish = () => shut(sec + '秒たったので、守りを戻しました。' + (live ? '公開は続いています' : '公開はしていません') + '。印も外れています');
    }
    guard.addEventListener('click', () => { const t = performance.now(); if (t < soon) soon = t + 400; if (fire.dataset.busy || t < soon) return;      // 続けて押した2打目で、開いてすぐ閉じたり、閉じてすぐ「印を付けて」と出たりしないように
      lock.classList.contains('open') ? shut('守りをかけました') : open(); see(msg); });
    guard.addEventListener('keydown', (e) => { if (e.repeat && e.key === 'Enter') e.preventDefault(); });      // Enter の押しっぱなしで、開いてすぐ閉じないように
    const onKey = (e) => { if (e.key === 'Escape' && lock.classList.contains('open') && !fire.dataset.busy) shut('守りをかけました'); }; document.addEventListener('keydown', onKey);
    const still = (on) => { [...checks, wait].forEach((x) => { x.disabled = on; }); guard.setAttribute('aria-disabled', String(on)); };      // 送っている間は、ほかを変えられない
    fire.addEventListener('click', () => {
      if (fire.dataset.busy) return; fire.dataset.busy = '1'; see(msg); still(true); run?.pause(); const word = fire.textContent; fire.textContent = live ? '取り下げています' : '公開しています'; tell('終わるまで、そのままお待ちください' + (run ? '。残り時間は止めています' : ''));     // 本番では、ここでサーバーへ送る
      timer = setTimeout(() => {
        delete fire.dataset.busy; still(false); fire.textContent = word; live = !live; now = live ? '公開中（' + clock() + 'から）' : clock() + 'に取り下げました'; min = Math.min(9, min + 1); swap();
        shut(live ? '公開しました。取り下げる時も、2つ確かめてから守りを外します' : '取り下げました。受験生のページからは、もう見えません');
      }, 1100);
    });
    checks.forEach((c) => c.addEventListener('change', () => {
      soon = 0;
      if (!c.checked && lock.classList.contains('open')) return shut('印を外したので、守りを戻しました。はじめから確かめてください');
      lock.style.setProperty('--after', '0ms'); draw(); tell(checks.every((x) => x.checked) ? '留め金が2本とも抜けました。守りを外せます' : START);
      const y = guard.getBoundingClientRect().top; see(lock); if (guard.getBoundingClientRect().top !== y) soon = performance.now() + 400;      // 留め金が抜けるのを見せる。画面が動いた時は、次の印をねらった指が「守りを外す」に当たっても受けない
    }));
    wait.addEventListener('change', () => { if (lock.classList.contains('open')) shut('時間を変えたので、守りを戻しました'); });
    draw(); tell(START); return () => { document.removeEventListener('keydown', onKey); clearTimeout(timer); if (run){ run.onfinish = null; run.cancel(); } };
  },
  states:[
    { t:'ふつう', note:'黄色い2本が留め金で、右の柱の穴にはまっています。上の印と、1本ずつ対になっています。' },
    { t:'確かめずに外そうとした', note:'1つ目だけ確かめた所。残った留め金に引っかかり、足りない物が文で出ます。', do:async (u) => { u.click(u.$$('.two input')[0]); await u.wait(250); u.click('.guard'); await u.wait(350); } },
    { t:'守りを外した', note:'下の黄色い線が残り時間です。開いてから0.3秒は押せないので、続けて2回押しても公開になりません。', do:async (u) => { u.$$('.two input').forEach((c) => u.click(c)); await u.wait(200); u.click('.guard'); await u.wait(1800); } },
    { t:'時間切れ', note:'何もしなければ、板が閉じ、印も留め金も元に戻ります。「戻さない」も選べます。', do:async (u) => { u.$$('.two input').forEach((c) => u.click(c)); u.set('select', '5'); u.click('.guard'); await u.wait(5500); } },
    { t:'公開した', note:'板がかぶさり、右上に公開した時刻が出ます。印は外れ、確かめる物が、取り下げる時の2つに替わります。', do:async (u) => { u.$$('.two input').forEach((c) => u.click(c)); u.click('.guard'); await u.wait(450); u.click('.fire'); await u.wait(1500); } },
    { t:'取り下げる前', note:'取り下げるのも大きなことなので、同じ2段です。2つ確かめ直して、守りを外した所。', do:async (u) => { u.$$('.two input').forEach((c) => u.click(c)); u.click('.guard'); await u.wait(450); u.click('.fire'); await u.wait(1500); u.$$('.two input').forEach((c) => u.click(c)); u.click('.guard'); await u.wait(900); } },
  ],
  from:[['motion-machines/everyday', 'かぎで一直線にそろうピン錠', '条件が全部そろうまでは、少し動いて引っかかる']],
  recipe:[['留め金が抜ける', '180ミリ秒、cubic-bezier(.3, .7, .3, 1)。32px'], ['板が開く・閉じる', '300ミリ秒、cubic-bezier(.5, 0, .2, 1)'], ['引っかかる', '10px動いて、320ミリ秒で戻る'], ['板が閉じた後', '300ミリ秒待ってから、留め金がはまる。印も外れる'], ['守りが戻るまで', '8秒（5秒・20秒・戻さない、も選べる）。Esc ならすぐ'], ['開いた直後', '300ミリ秒は公開のボタンを押せない'], ['色', '板と文字 #1b2a4f／公開 #b52a12／留め金 #f3c64e']],
  reduce:'板と留め金はすべらせず、すぐ替えます。残り時間の線は、1秒ごとに1段ずつ短くなります。',
  prompt:`大学の合格発表を公開する画面に、2段のスイッチを作ってください。HTML・CSS・JavaScriptだけで作ります。
【組み方】上に発表の予定・いまの時刻・受験番号の件数。次に「合格者の名簿と件数が同じ」「発表の文を2人で読み合わせた」のチェック。下の横長の枠は、左が「守りを外す」、右が赤い「いま公開する」。右には紺色の板をかぶせ、黄色い留め金2本を、右の柱の穴にはめておく。
【動き】チェック1つごとに、留め金が1本、0.18秒で抜ける。2本とも抜けていれば、板が0.3秒で左へ開く。残っていれば、10px動いて引っかかり、0.32秒で戻る。板が閉じたら、留め金がはまる。狭い画面では、印を付けた時に、留め金が見える所まで画面を送る。
【状態】はじめは「2つとも確かめると、守りを外せます」。足りない時は、どれに印を付けるのかを書く。開いたら、下のふちの線で残り8秒を見せ、過ぎたら閉じる。公開した後・取り下げた後・時間切れの後は、印を外して留め金も戻す。公開したら「公開中（10時00分から）」と、いまの時刻で書き、確かめる2つを取り下げ用に替える。
【使いやすさ】板がかぶっている間、公開のボタンは disabled。開いてから0.3秒も押せなくして、続けて2回押しても公開しない。「守りを外す」「守りをかける」は、続けて2回押しても、Enterを押しっぱなしにしても、1回と数える。Escでも守りを戻す。公開を送っている間は、残り時間を止めてそう書き、印と秒を変えられなくする。戻るまでの秒は、5秒・8秒・20秒・戻さないから選べる。
【動きを減らす設定】板はすぐ替え、残り時間の線は1秒ごとに短くする。
【中身】「入試課」「2027年度 一般選抜の合格発表」。発表の予定は2月19日（金）10時00分、受験番号は1,284件、見られる人は「ページを開いた全員」。右上に「まだ公開していません」、チェックの見出しは「公開の前に確かめる」、板の字は「守りがかかっています」、秒の欄は「守りが戻るまで」。取り下げる時のチェックは「取り下げる理由を課長に伝えた」「受験生への知らせを用意した」、赤いボタンは「公開を取り下げる」。
【色】板と文字 #1b2a4f（板には、うすいななめのしま）、公開 #b52a12、留め金 #f3c64e、地 #eef0f4。見出しだけ明朝体。`,
});

IT.drum = US.item({
  cls:'um-drum', name:'満席を飛ばして止まる、時刻のドラム', en:'Time wheel picker', tags:['時刻', '予約', 'ドラッグ'],
  desc:'床屋の予約で、始まる時刻を選ぶ所です。<b>回して手を離すと、空いている時刻にだけ止まります。</b>満席の時刻は見えていますが、止まり木が無いので通りすぎます。矢印のボタン、キーボード、「1830」と書く方法でも選べます。書いた時刻が満席なら、前後の空きを2つ出します。取れた予約は、選び直している間も下に出しておきます。',
  html:`
    <div class="box">
      <div class="side">
        <h3 class="ttl">散髪の予約</h3><p class="menu">カットと顔そり　60分　4,800円</p>
        <fieldset class="days"><legend>日にち</legend>
          <label><input type="radio" name="um-drum-day" value="0" checked><span>1/21<small>木</small></span></label><label><input type="radio" name="um-drum-day" value="1"><span>1/22<small>金</small></span></label><label><input type="radio" name="um-drum-day" value="2"><span>1/23<small>土</small></span></label><label><input type="radio" name="um-drum-day" value="3"><span>1/24<small>日</small></span></label></fieldset>
        <form class="write" novalidate><label for="um-drum-in">時刻を4けたで書く（例：1830）</label><div><input id="um-drum-in" type="text" inputmode="numeric" autocomplete="off" placeholder="1830" aria-describedby="um-drum-msg"><button type="submit">合わせる</button></div></form>
        <div class="help"><p class="msg" id="um-drum-msg" role="status"></p><div class="alt"></div></div>
      </div>
      <div class="pick">
        <div class="win"><div class="drum" role="listbox" tabindex="0" aria-label="始まる時刻"></div><i class="bar" aria-hidden="true"></i></div>
        <div class="step"><button type="button" class="up" aria-label="1つ前の空き"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 13l6-6 6 6"/></svg></button><button type="button" class="down" aria-label="1つ後の空き"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 7l6 6 6-6"/></svg></button></div>
      </div>
      <div class="end"><p class="mine"></p><button type="button" class="go"></button></div>
    </div>`,
  css:`
    .um-drum{
      --base:#12372f;      /* 画面の地 */
      --deep:#0c2822;      /* ドラムと欄 */
      --gold:#f0c14b;      /* 選んだ時刻と、予約のボタン */
      --ink:#f3f6f2; --sub:#b5cac2; --focus:#fff;
      --row:56px;          /* 1つの時刻の高さ */
      --n:7;               /* 見える時刻の数（奇数） */
      color:var(--ink); background:var(--base); font-variant-numeric:tabular-nums;
    }
    .um-drum :is(button, input){ font:inherit; color:inherit; }
    .um-drum .box{ display:grid; grid-template-columns:minmax(0, 1fr) 372px; gap:16px 48px; padding:28px 32px; }
    .um-drum p{ margin:0; } .um-drum .ttl{ margin:0; font-size:28px; font-weight:700; line-height:1.35; letter-spacing:.04em; } .um-drum .menu{ color:var(--sub); }
    .um-drum .days{ display:grid; grid-template-columns:repeat(4, 1fr); min-width:0; margin:20px 0 0; padding:0; border:0; } .um-drum legend, .um-drum .write label{ padding:0; margin-bottom:6px; font-size:14px; color:var(--sub); }
    .um-drum .days label{ position:relative; cursor:pointer; } .um-drum .days input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .um-drum .days span{ display:flex; align-items:baseline; justify-content:center; gap:6px; padding:9px 0; border-bottom:3px solid #40675d; font-size:18px; font-weight:700; } .um-drum .days small{ font-size:14px; }
    .um-drum .days :checked + span{ border-color:var(--gold); color:var(--gold); }
    .um-drum .write{ margin-top:20px; } .um-drum .write > label{ display:block; } .um-drum .write div{ display:flex; gap:8px; }
    .um-drum .write input{ width:112px; height:46px; padding:0 14px; border:1px solid #7fa196; border-radius:4px; background:var(--deep); font-size:18px; } .um-drum .write input::placeholder{ color:#9db5ac; opacity:1; }
    .um-drum .write button, .um-drum .alt button{ min-height:46px; padding:0 16px; border:1px solid #7fa196; border-radius:4px; background:none; font-weight:700; cursor:pointer; } .um-drum :is(.write, .alt) button:hover{ background:#1c4a40; }
    .um-drum .help{ min-height:92px; margin-top:12px; } .um-drum .msg{ font-size:15px; line-height:1.6; word-break:auto-phrase; } .um-drum .alt{ display:flex; flex-wrap:wrap; gap:8px; margin-top:8px; }
    .um-drum .pick{ display:grid; grid-template-columns:minmax(0, 1fr) 52px; gap:12px; align-items:center; grid-row:span 2; }
    .um-drum .win{ position:relative; border-radius:4px; background:var(--deep); }
    /* 1行ずつ、まん中に止まり木（snap）がある。満席の行には付けない */
    .um-drum .drum{ height:calc(var(--row) * var(--n)); padding:calc(var(--row) * (var(--n) - 1) / 2) 0; overflow-y:auto; scroll-snap-type:y mandatory; scrollbar-width:none; overscroll-behavior:contain; cursor:grab; user-select:none; -webkit-user-select:none; }
    .um-drum .drum::-webkit-scrollbar{ display:none; } .um-drum .drum.loose{ scroll-snap-type:none; } .um-drum .drum.held{ cursor:grabbing; }
    .um-drum .t{ height:var(--row); font-size:26px; font-weight:700; scroll-snap-align:center; }
    .um-drum .t > span{ display:grid; grid-template-columns:72px 32px; place-content:center; align-items:center; gap:16px; height:100%; } .um-drum .t b{ font-weight:700; text-align:right; } .um-drum .t small{ font-size:14px; font-weight:400; color:var(--sub); }
    .um-drum .full{ scroll-snap-align:none; color:#9db5ac; font-weight:400; } .um-drum .full b{ font-weight:400; text-decoration:line-through; text-decoration-thickness:1px; }
    .um-drum .sel{ color:var(--gold); } .um-drum .sel small{ color:var(--gold); }
    .um-drum .bar{ position:absolute; left:0; right:0; top:calc(var(--row) * (var(--n) - 1) / 2); height:var(--row); border:solid var(--gold); border-width:2px 0; pointer-events:none; }
    /* 上下へ行くほど、奥へ回りこんで見える（スクロールの場所で進む動き） */
    @supports (animation-timeline:view()){ .um-drum .t > span{ animation:um-drum-turn linear both; animation-timeline:view(block); } }
    @keyframes um-drum-turn{ 0%{ transform:perspective(420px) rotateX(-40deg); } 50%{ transform:perspective(420px) rotateX(0deg); } 100%{ transform:perspective(420px) rotateX(40deg); } }
    .um-drum .step{ display:grid; gap:12px; } .um-drum .step button{ width:52px; height:52px; padding:0; border:1px solid #7fa196; border-radius:4px; background:none; cursor:pointer; } .um-drum .step button:hover{ background:#1c4a40; }
    .um-drum .step button:disabled{ color:#6f8f85; border-color:#3f6157; background:none; cursor:default; } .um-drum svg{ display:block; width:20px; margin:auto; fill:none; stroke:currentColor; stroke-width:2.5; }
    .um-drum .mine{ min-height:26px; padding-bottom:4px; font-size:15px; line-height:22px; }      /* いまの予約。まだ無い時も、場所だけ空けておく */
    .um-drum .end{ align-self:end; } .um-drum .go{ width:100%; min-height:56px; padding:8px 12px; border:0; border-radius:4px; background:var(--gold); color:#1d1a08; font-size:17px; font-weight:700; line-height:1.4; cursor:pointer; } .um-drum .go:hover{ background:#ffd774; }
    .um-drum :is(button, .write input, .drum):focus-visible, .um-drum .days input:focus-visible + span{ outline:3px solid var(--focus); outline-offset:2px; }
    @container (max-width:760px){ .um-drum .box{ --n:5; grid-template-columns:minmax(0, 1fr); gap:20px; padding:20px 16px; } .um-drum .ttl{ font-size:24px; } .um-drum .days span{ gap:4px; font-size:16px; } .um-drum .pick{ grid-row:auto; } .um-drum .help{ min-height:80px; } }
    @media (prefers-reduced-motion:reduce){ .um-drum .t > span{ animation:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)], drum = $('.drum'), msg = $('.msg'), alt = $('.alt'), go = $('.go'), input = $('.write input'), calm = matchMedia('(prefers-reduced-motion:reduce)');
    const DAYS = ['1月21日（木）', '1月22日（金）', '1月23日（土）', '1月24日（日）'], TIMES = Array.from({ length:20 }, (_, k) => Math.floor(9 + k / 2) + (k % 2 ? ':30' : ':00'));      // 9:00から18:30まで、30分ごと
    const FULL = [[0, 1, 4, 8, 9, 11, 12, 17], [2, 3, 6, 7, 13, 14, 15], TIMES.map((_, k) => k), [0, 1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 16, 18]];       // 満席の番号（日ごと）
    let day = 0, now = 10, mine = '', ask = '', note = '', done = '';               // 選んだ日・時刻の番号・予約した枠・送っている枠・取りやめの知らせ・合わせずみの書いた時刻
    let timer = 0, book = 0, lock = 0, hold = null, moving = 0, picked = 0;       // 3つの待ち時間・つかんでいる所・自分で動いている間・時刻を押した時

    // 続けて押した2打目が、字の替わったボタンや、同じ所に出た別のボタンを押さないようにする（最後に押してから0.4秒）。押している間に字が替わったボタンも、見ていた字と違うので受けない
    let tap = {}, hit = {};
    const twice = (e) => { const b = e.target.closest('button'); return performance.now() - tap.t < 400 && (b === tap.b ? !!b && b.textContent !== tap.word : !!e.detail && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8); };
    root.addEventListener('mousedown', (e) => { if (twice(e)) e.preventDefault(); }, true);      // 焦点も動かさない
    root.addEventListener('pointerdown', (e) => { const b = e.target.closest('button'); hit = { b, word:b?.textContent }; }, true);
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (twice(e) || (e.detail && b && b === hit.b && b.textContent !== hit.word)){ tap.t = performance.now(); e.preventDefault(); return e.stopPropagation(); }
      tap = { b, t:performance.now(), x:e.clientX, y:e.clientY, word:b?.textContent };
    }, true);
    root.addEventListener('keydown', (e) => {                // 押しっぱなしの Enter と、焦点が移った先のボタンへ続けて押した Enter も受けない
      if (e.key === 'Tab') tap = {}; const b = e.target.closest('button'); if (!b || (e.key !== 'Enter' && e.key !== ' ')) return;
      if (e.repeat || (performance.now() - tap.t < 400 && (b !== tap.b || b.textContent !== tap.word))){ tap.t = performance.now(); e.preventDefault(); }
    }, true);

    const see = (e) => e.scrollIntoView({ block:'nearest' });      // 画面の外にある時だけ、見える所まで送る
    const look = () => { see(drum); if (msg.textContent) see($('.help')); };      // 時刻と、文（出ている時だけ）を見せる
    const free = (k) => k >= 0 && k < TIMES.length && !FULL[day].includes(k), ROW = () => drum.firstChild.offsetHeight, mid = () => Math.round(drum.scrollTop / ROW());
    // dir の向きで、k から先にある空きを探す（無ければ -1）
    const seek = (k, dir) => { while (k >= 0 && k < TIMES.length){ if (free(k)) return k; k += dir; } return -1; };
    const around = (k) => { const a = seek(k - 1, -1), b = seek(k + 1, 1); return a < 0 ? b : b < 0 || k - a <= b - k ? a : b; };

    const slot = () => day + ':' + now, stop = () => { if (ask) note = ask + 'は、取りやめました。'; ask = ''; clearTimeout(book); };      // 送っている途中で選び直したら、前の分は取りやめる
    function tell(text, times = []){
      msg.textContent = note + text; note = ''; alt.replaceChildren(...times.map((k) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = TIMES[k] + 'にする';
        b.onclick = () => { turn(k); drum.focus({ preventScroll:true }); look(); }; return b;
      }));
    }
    // 選んだ時刻を1つに決めて、字と読み上げをそろえる
    function choose(k, quiet, text = ''){
      if (ask && k === now) return text && tell(text); stop(); now = k; if (input.value === done) input.value = done = '';      // ほかの方法で選び直したら、前に書いた時刻は消す
      $$('.t').forEach((t, i) => { t.classList.toggle('sel', i === k); t.setAttribute('aria-selected', String(i === k)); });
      drum.setAttribute('aria-activedescendant', 'um-drum-' + k); if (!quiet || note || text) tell(text);
      go.textContent = mine === slot() ? '予約しました' : DAYS[day] + TIMES[k] + (mine ? 'に変える' : 'で予約する');
    }
    function slide(k){ moving = Date.now() + 700; drum.scrollTo({ top:k * ROW(), behavior:calm.matches ? 'auto' : 'smooth' }); }
    function turn(k, quiet, text){ choose(k, quiet, text); slide(k); }
    function step(k, dir){ const n = seek(k, dir); if (n >= 0) return turn(n); tell(dir < 0 ? 'これより前に空きはありません' : 'これより後に空きはありません'); look(); }      // 続けて押すボタンなので、動いた時は画面を送らない

    function build(want){
      stop();
      drum.innerHTML = TIMES.map((t, k) => '<div class="t' + (free(k) ? '"' : ' full" aria-disabled="true"') + ' role="option" id="um-drum-' + k + '" aria-selected="false">'
        + '<span><b>' + t + '</b><small>' + (free(k) ? '空き' : '満席') + '</small></span></div>').join('');
      const none = !TIMES.some((_, k) => free(k)); $$('.step button').forEach((b) => { b.disabled = none; });
      if (none){
        now = -1; drum.scrollTop = want * ROW(); drum.removeAttribute('aria-activedescendant'); go.textContent = '1月24日（日）の空きを見る';
        return tell(DAYS[day] + 'は、全部の時刻が満席です。ほかの日を選んでください');
      }
      const k = free(want) ? want : around(want); choose(k, false, k === want ? '' : TIMES[want] + 'は満席なので、' + TIMES[k] + 'に合わせました'); drum.scrollTop = k * ROW();
    }

    // 回している間と、止まった時
    const settle = () => {
      const k = mid(), rest = moving - Date.now(), off = Math.abs(drum.scrollTop - k * ROW()) > 1; if (hold || now < 0 || (k === now && !off)) return;
      if (rest > 0){ timer = setTimeout(settle, rest); return; }         // ボタンやキーで動かしている途中
      if (!free(k)) return turn(around(k));                              // 満席に止まりかけたら、近い空きへ
      if (k !== now) choose(k); if (off) slide(k);                       // まん中からずれて止まったら、そろえる
    };
    drum.addEventListener('scroll', () => { clearTimeout(timer); timer = setTimeout(settle, 110); });
    drum.addEventListener('keydown', (e) => {
      const to = { ArrowUp:[now - 1, -1], ArrowDown:[now + 1, 1], PageUp:[Math.max(0, now - 4), -1], PageDown:[Math.min(19, now + 4), 1], Home:[0, 1], End:[19, -1] }[e.key];
      if (!to || now < 0) return; e.preventDefault(); step(...to);
    });
    $('.up').addEventListener('click', () => step(now - 1, -1)); $('.down').addEventListener('click', () => step(now + 1, 1));

    // マウスで回す（指は、もとのスクロールがそのまま使える）
    drum.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button || now < 0 || (performance.now() - tap.t < 400 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 8)) return;
      hold = { y:e.clientY, top:drum.scrollTop, last:e.clientY, at:performance.now(), v:0, moved:false, held:false }; clearTimeout(lock);
    });
    const move = (e) => {
      if (!hold) return; if (e.pointerType === 'mouse' && !e.buttons) return hold.held ? up(e) : undefined;      // 窓の外で離されていた時
      const t = performance.now(), d = e.clientY - hold.y;
      if (Math.abs(d) > 4 && !hold.moved){ hold.moved = true; drum.classList.add('held', 'loose'); try{ drum.setPointerCapture(e.pointerId); }catch{} hold.held = drum.hasPointerCapture(e.pointerId); }           // つかんでいる間は、止まり木を外す
      if (!hold.moved) return;
      hold.v = hold.v * .6 + (e.clientY - hold.last) / Math.max(1, t - hold.at) * .4; hold.last = e.clientY; hold.at = t; drum.scrollTop = hold.top - d;
    };
    const up = (e) => {
      if (!hold) return; const h = hold; hold = null; drum.classList.remove('held');
      if (!h.moved){ const t = e.target.closest?.('.t'), at = performance.now(); if (!t || at - picked < 400) return; picked = at; const k = $$('.t').indexOf(t); return free(k) ? turn(k) : full(k); }
      if (performance.now() - h.at > 80) h.v = 0;                                                               // 止めてから離したら、勢いは無し
      const k = Math.max(0, Math.min(19, Math.round((drum.scrollTop - h.v * 160) / ROW()))); turn(free(k) ? k : around(k));
      lock = setTimeout(() => drum.classList.remove('loose'), 700);                                             // 着いてから、止まり木を戻す
    };
    // 回している途中の Esc は、選んでいた時刻へ戻す
    const quit = () => { if (!hold) return; const h = hold; hold = null; drum.classList.remove('held'); if (!h.moved || now < 0) return; slide(now); lock = setTimeout(() => drum.classList.remove('loose'), 700); }, onKey = (e) => { if (e.key === 'Escape') quit(); };
    const outside = [['pointermove', move], ['pointerup', up], ['pointercancel', quit], ['keydown', onKey]]; outside.forEach(([n, f]) => document.addEventListener(n, f));

    function full(k, why = ''){ const a = seek(k - 1, -1), b = seek(k + 1, 1); tell(why + TIMES[k] + 'は満席です。近い空きを選べます', [a, b].filter((x) => x >= 0)); }
    // 書いた時刻に合わせる。ちょうどの時刻に合わせられたら true
    function adjust(){
      done = input.value; if (now < 0) return tell(DAYS[day] + 'は全部満席なので、合わせられません。ほかの日を選んでください');
      const m = input.value.normalize('NFKC').match(/^\s*(\d{1,2})\s*[:時]?\s*([0-5]\d)?\s*分?\s*$/); if (!m) return tell('時刻を4けたの数字で書いてください。例：1830');
      const k = (+m[1] - 9) * 2 + (+(m[2] || 0)) / 30, near = Math.round(k); if (k < 0 || k > 19) return tell('受けつけは9:00から18:30までです');
      if (!free(near)) return full(near, near === k ? '' : '30分ごとなので、' + TIMES[near] + 'で見ました。'); turn(near, false, near === k ? '' : '30分ごとなので、' + TIMES[near] + 'に合わせました'); input.value = done = m[0]; return near === k;
    }
    $('.write').addEventListener('submit', (e) => { e.preventDefault(); adjust(); look(); });
    $$('.days input').forEach((d) => d.addEventListener('change', () => { const want = now < 0 ? 10 : now; day = +d.value; build(want); look(); }));
    go.addEventListener('click', () => { if (!reserve() && msg.textContent) look(); });
    function reserve(){                                                       // 送り始めたら true
      if (now < 0){ day = 3; $$('.days input')[day].checked = true; build(10); return drum.focus({ preventScroll:true }); }      // 焦点はドラムへ。ボタンに残すと、続けて押した Enter で予約してしまう
      if (ask) return; if (mine === slot()) return tell(DAYS[day] + TIMES[now] + 'で受けつけずみです。変える時は、時刻を選び直してください');
      if (input.value.trim() && input.value !== done){                   // 書いたまま「合わせる」を押していない時は、先に合わせて、見直してもらう
        const was = now, hit = adjust(); if (!hit) return; if (now !== was) return tell('書いた' + TIMES[now] + 'に合わせました。よければ、もう一度押してください');
      }
      const k = now; ask = DAYS[day] + TIMES[k] + (mine ? 'への変更' : 'の予約'); go.textContent = '予約しています';                     // 本番では、ここでサーバーへ送る
      book = setTimeout(() => {
        ask = ''; mine = slot(); $('.mine').textContent = 'いまの予約：' + DAYS[day] + TIMES[k]; choose(k); tell(DAYS[day] + TIMES[k] + 'にお待ちしています。変える時は、時刻を選び直してください'); see($('.end'));
      }, 1000); return true;
    }
    build(now);
    return () => {
      [timer, book, lock].forEach(clearTimeout);
      outside.forEach(([n, f]) => document.removeEventListener(n, f));
    };
  },
  states:[
    { t:'ふつう', note:'線を引いた時刻は満席です。回しても、そこには止まりません。' },
    { t:'回している途中', note:'つかんでいる間は自由に動き、離すと空いている時刻へ寄ります。', do:async (u) => { await u.drag('.drum', 0, 78, 400, false); } },
    { t:'満席を飛ばした', note:'14:00から下を1回押した所。14:30と15:00は満席なので、15:30へ進みます。', do:async (u) => { u.click('.down'); await u.wait(700); } },
    { t:'書いた時刻が満席', note:'断るだけでなく、近い空きをボタンで出します。', do:async (u) => { u.$('.write input').value = '1330'; u.click('.write button'); } },
    { t:'1日全部が満席', note:'矢印は押せなくなり、予約のボタンは、空きのある日へ移るボタンに替わります。', do:async (u) => { u.click(u.$$('.days input')[2]); } },
    { t:'予約した', note:'時刻を回すと、ボタンが「～に変える」に替わります。いまの予約は、ボタンの上に残ります。', do:async (u) => { u.click('.up'); await u.wait(600); u.click('.go'); await u.wait(1100); } },
  ],
  from:[['motion-machines/ui', 'はずみ車つきの選局つまみ', 'はじくと勢いで回り、いい所のくぼみに落ちて止まる']],
  recipe:[['1つの時刻の高さ', '56px。7つ分の窓（せまい画面では5つ分）'], ['止まる所', 'scroll-snap-align:center。満席の行だけ none'], ['はじいた勢い', '離した時の速さの160ミリ秒分だけ先へ進めてから、近い空きに寄せる（マウスの時）'], ['奥への傾き', '上下のはしで40度（字がつぶれない所まで）。animation-timeline:view() で、場所に合わせて進む'], ['止まったと見なす時間', '動きが無くなって110ミリ秒'], ['色', '地 #12372f／ドラム #0c2822／選んだ時刻 #f0c14b']],
  reduce:'奥への傾きを無くして平らな一覧にし、選んだ時刻へはすぐ移ります。',
  prompt:`床屋の予約に、始まる時刻を選ぶドラムを作ってください。HTML・CSS・JavaScriptだけで作ります。
【組み方】9:00から18:30まで30分ごとの時刻を縦に並べ、7つ分だけ見える窓に入れる（スマートフォンでは5つ分）。まん中の1つを、上下の金色の線（#f0c14b）で示す。満席の時刻は、うすい字に線を引いて「満席」と書く。横に「1つ前の空き」「1つ後の空き」のボタンを付ける。
【動き】scroll-snap-type:y mandatory を使い、空いている行だけに scroll-snap-align:center を付ける。回して離すと、満席を飛ばして空きに止まる。上下のはしは、奥へ40度回りこんで見せる。
【状態】時刻を「1830」と4けたで書く欄も付け、満席なら「13:30は満席です。近い空きを選べます」と書いて前後の空きを2つボタンで出す。1日全部が満席なら、合わせられない理由を書き、予約のボタンを「1月24日（日）の空きを見る」に替える（押したら、焦点はドラムへ移す）。日にちを替えて同じ時刻が満席なら、近い空きに合わせて、そのことを書く。予約を送る1秒の間に選び直したら、前の分は取りやめて知らせる。予約したら「1月21日（木）14:00にお待ちしています。変える時は、時刻を選び直してください」と書く。その後はボタンを「…に変える」とし、「いまの予約：1月21日（木）14:00」をいつも出しておく。はしでは「これより後に空きはありません」。同じ枠を2度は受けない。時刻を書いたまま予約を押されたら、先に合わせて、もう一度押してもらう。続けて押した2打目は受けない（0.4秒）。
【使いやすさ】role="listbox" にし、上下の矢印・PageUp・PageDown・Home・End で動かす。ボタンの字には、いつも日にちと時刻を入れる。
【動きを減らす設定】傾きを無くし、すぐ移す。
【中身】見出しは「散髪の予約」、カットと顔そり・60分・4,800円。欄の上に「時刻を4けたで書く（例：1830）」、横に「合わせる」ボタン。はじめは1月21日の14:00。満席：21日（木）は9:00・9:30・11:00・13:00・13:30・14:30・15:00・17:30、22日（金）は10:00・10:30・12:00・12:30・15:30・16:00・16:30、23日（土）は全部、24日（日）は9:00〜11:30・12:30・13:00・14:00〜15:30・17:00・18:00。
【色】地 #12372f、ドラム #0c2822、文字 #f3f6f2。`,
});

const has = (...k) => k.map((n) => IT[n]).filter(Boolean);
TABS.push(US.tab({
  intro:'どのサイトやアプリにもある部品に、機械の動きを1つずつ移しました。上のボタンで<b>途中・失敗・空などの状態</b>を見比べ、コードはそのまま1つのファイルとして使えます。',
  sections:[
    { title:'まちがいを防ぐ', items:has('hold', 'steps', 'guard') },
    { title:'待っている間を伝える', items:has('send', 'import') },
    { title:'数・値段・時刻を決める', items:has('qty', 'range', 'drum') },
    { title:'仕事の画面を整える', items:has('board', 'cols') },
  ].filter((s) => s.items.length),
}));
})();
