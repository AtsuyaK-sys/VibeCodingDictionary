/* 生き物と自然の動き表現集 — 実務のUI
   間をあける・息をする・引っこむ・寄ってくる、という生き物の性格を、どの仕事の画面にもある部品へ移した見本。
   型の使い方は data/mx-use-core.js の先頭。 */
(function(){
const IT = {}, CK = '2026年12月25日';

IT.toast = US.item({
  cls:'uc-toast', name:'お知らせが重なるトースト', en:'Stacked toast notifications', tags:['お知らせ', '取り消し', '失敗'],
  desc:'花屋の「今日の配達」の画面です。<b>知らせは3件まで重なり、触ると8pxずつ間をあけて開きます。</b>開いている間は、消えるまでの時間も止まるので、読み終える前に消えません。できた知らせは6秒で消え、失敗の知らせだけは、直すか閉じるまで残ります。',
  html:`
    <div class="app">
      <header>
        <h3>母の日の配達</h3>
        <p>5月9日（日）　4件</p>
        <button type="button" class="print">伝票をまとめて印刷</button>
      </header>
      <ul class="jobs">
        <li data-to="水野さま"><span class="time">10時〜12時</span><b>水野さま</b><span class="what">カーネーションの花束、赤15本</span><span class="now">準備ずみ</span><button type="button">出発にする</button></li>
        <li data-to="高橋さま"><span class="time">10時〜12時</span><b>高橋さま</b><span class="what">あじさいの鉢植え、青</span><span class="now">準備ずみ</span><button type="button">出発にする</button></li>
        <li data-to="大野さま"><span class="time">14時〜16時</span><b>大野さま</b><span class="what">季節の花かご、カード付き</span><span class="now">準備ずみ</span><button type="button">出発にする</button></li>
        <li data-to="平井さま"><span class="time">14時〜16時</span><b>平井さま</b><span class="what">カーネーションの花束、桃20本</span><span class="now">準備ずみ</span><button type="button">出発にする</button></li>
      </ul>
      <ol class="stack" aria-label="お知らせ" aria-live="polite"></ol>
    </div>`,
  css:`
    .uc-toast{
      --main:#1f5d42;        /* 店の色 */
      --ink:#18261f;         /* 文字と、知らせの板 */
      --bad:#a3271b;         /* 失敗の板 */
      --soft:#57655d; --line:#d3dbd5; --focus:#1a5fb4;
      --r:4px;
      --life:6s;             /* できた知らせが消えるまで */
      --move:420ms;          /* 間をあける動き */
      --next:40ms;           /* となりが動いてから、次が動くまで */
      --spring:linear(0, .3 10%, .72 23%, .95 35%, 1.03 47%, 1.04 57%, 1.01 75%, 1);
      color:var(--ink); background:#fff;
    }
    .uc-toast .app{ position:relative; padding:28px 32px 104px; }
    .uc-toast header{ display:flex; flex-wrap:wrap; align-items:center; gap:4px 16px; padding-bottom:16px; border-bottom:2px solid var(--main); }
    .uc-toast h3{ margin:0; font-size:22px; line-height:1.3; }
    .uc-toast header p{ margin:0; font-size:15px; color:var(--soft); }
    .uc-toast button{ min-height:44px; border-radius:var(--r); font-size:15px; font-weight:700; cursor:pointer; }
    .uc-toast button:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .uc-toast .print{ min-width:176px; margin-left:auto; padding:0 16px; border:1px solid var(--main); background:#fff; color:var(--main); }
    .uc-toast .print:hover{ background:#eef4f0; }

    .uc-toast .jobs{ list-style:none; margin:0; padding:0; }
    .uc-toast .jobs li{ display:grid; grid-template-columns:104px 88px 1fr auto 120px; align-items:center; gap:0 16px; min-height:64px; border-bottom:1px solid var(--line); }
    .uc-toast .time{ font-size:15px; font-variant-numeric:tabular-nums; }
    .uc-toast .jobs b{ font-size:17px; }
    .uc-toast .what, .uc-toast .now{ font-size:14px; color:var(--soft); word-break:auto-phrase; }
    .uc-toast .jobs button{ border:1px solid var(--main); background:var(--main); color:#fff; }
    .uc-toast .jobs button:hover{ background:#17492f; }
    .uc-toast .jobs .go button{ background:#fff; color:var(--main); }
    .uc-toast .jobs .go .now{ color:var(--main); font-weight:700; }
    .uc-toast [hidden]{ display:none; }

    /* 知らせの束。写した先で画面の右下に置く時は、absolute を fixed に替える */
    .uc-toast .stack{ position:absolute; right:32px; bottom:24px; width:min(420px, 100% - 24px); margin:0; padding:0; list-style:none; }
    .uc-toast .slip{
      position:absolute; inset:auto 0 0; z-index:calc(9 - var(--i)); overflow:hidden;
      border:1px solid rgb(255 255 255 / .34); border-radius:var(--r); background:var(--ink); color:#fff; font-size:15px; line-height:1.5;
      transform:translateY(var(--up, 0px)) scale(var(--s, 1)); transform-origin:50% 0;
      clip-path:inset(0 0 var(--cut, 0px) 0 round var(--r));
      transition:transform var(--move) var(--spring), clip-path var(--move) var(--spring), opacity 160ms;
      transition-delay:calc(var(--i) * var(--next));       /* 手前から順に、となりを見て動く */
    }
    @starting-style{ .uc-toast .slip{ opacity:0; transform:translateY(32px); } }
    .uc-toast .slip.bad{ background:var(--bad); }
    .uc-toast .in{ display:grid; grid-template-columns:20px 1fr auto 44px; align-items:center; gap:0 12px; min-height:54px; padding:4px 4px 4px 16px; transition:opacity 160ms; }
    .uc-toast .back .in{ opacity:0; }                       /* 後ろの板は、ふちだけ見せる */
    .uc-toast .slip p{ margin:0; padding:6px 0; }
    .uc-toast .slip svg{ display:block; width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
    .uc-toast .slip button{ --focus:#fff; padding:0 8px; border:0; background:none; color:#fff; white-space:nowrap; }
    .uc-toast .slip button:focus-visible{ outline-offset:-4px; }
    .uc-toast .act{ text-decoration:underline; text-underline-offset:4px; }
    .uc-toast .close{ display:grid; place-items:center; }
    /* 残り時間の線。この線の動きが終わった時に消すので、止めれば時間も止まる */
    .uc-toast .life{ position:absolute; inset:auto 0 0; height:3px; background:#8fc7a8; transform-origin:left; animation:uc-toast-life var(--life) linear forwards; }
    .uc-toast .open .life{ animation-play-state:paused; }
    @keyframes uc-toast-life{ to{ transform:scaleX(0); } }

    @container (max-width:640px){
      .uc-toast .app{ padding:20px 16px 144px; }
      .uc-toast .print{ width:100%; margin:8px 0 0; }
      .uc-toast .jobs li{ grid-template-columns:auto 1fr 112px; gap:0 8px; padding:12px 0; }
      .uc-toast .time, .uc-toast .now{ font-size:14px; white-space:nowrap; }
      .uc-toast .time{ grid-area:1 / 1; } .uc-toast .now{ grid-area:1 / 2; }
      .uc-toast .jobs b{ grid-area:2 / 1 / 3 / 3; } .uc-toast .what{ grid-area:3 / 1 / 4 / 3; }
      .uc-toast .jobs button{ grid-area:1 / 3 / 4 / 4; }
      .uc-toast .stack{ right:12px; bottom:12px; }
      .uc-toast .in{ grid-template-columns:20px 1fr 44px; gap:0 8px; padding-left:12px; }
      .uc-toast .act{ grid-area:2 / 2; justify-self:start; margin-left:-8px; } .uc-toast .close{ grid-area:1 / 3; }
    }
    @media (prefers-reduced-motion:reduce){
      .uc-toast .slip, .uc-toast .in{ transition:none; }
      .uc-toast .life{ opacity:0; }                         /* 線は見せず、時間だけ数える */
    }`,
  js:(root) => {
    const box = root.querySelector('.stack'), print = root.querySelector('.print');
    const MAX = 3, GAP = 8, PEEK = 10;
    const STEP = [['準備ずみ', '出発にする'], ['配達中', '届いた'], ['届け終えた', '']];
    const ICON = { ok:'M4 10.5l4 4 8-9', bad:'M10 2a8 8 0 1 0 0 16a8 8 0 0 0 0-16zM10 6v5M10 14v.2', close:'M5 5l10 10M15 5L5 15' };
    const icon = (k) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
    const live = () => [...box.children].filter((t) => !t.dataset.out);
    let timer = 0, tried = false;

    // 重なり方を決める。閉じている時は10pxずつのぞかせ、開いた時は8pxずつ間をあける
    function layout(){
      const list = live(), open = box.classList.contains('open'), front = list[0] ? list[0].offsetHeight : 0;
      let y = 0;
      list.forEach((t, i) => {
        const h = t.offsetHeight, up = open ? y : front + PEEK * i - h;
        t.style.setProperty('--i', i);
        t.style.setProperty('--up', `${-up}px`);
        t.style.setProperty('--s', open ? 1 : 1 - i * .05);
        t.style.setProperty('--cut', `${open ? 0 : Math.max(0, -up)}px`);
        t.classList.toggle('back', !open && i > 0);
        y += h + GAP;
      });
      box.style.height = `${open ? y - GAP : front + PEEK * Math.max(0, list.length - 1)}px`;
    }
    function setOpen(on){ box.classList.toggle('open', on && live().length > 0); layout(); }

    function toast(text, { bad = false, act } = {}){
      const t = document.createElement('li');
      t.className = bad ? 'slip bad' : 'slip';
      t.innerHTML = `<div class="in">${icon(bad ? 'bad' : 'ok')}<p></p>${act ? '<button type="button" class="act"></button>' : ''}<button type="button" class="close" aria-label="この知らせを閉じる">${icon('close')}</button></div>${bad ? '' : '<i class="life"></i>'}`;
      t.querySelector('p').textContent = text;
      if (act) t.querySelector('.act').textContent = act[0];
      if (act) t.querySelector('.act').addEventListener('click', () => { leave(t); act[1](); });
      t.querySelector('.close').addEventListener('click', () => leave(t));
      t.addEventListener('animationend', () => leave(t));    // 残り時間の線が無くなった
      box.prepend(t);
      const list = live();
      if (list.length > MAX) leave(list.filter((x) => !x.matches('.bad')).pop());   // 4件目が来たら、いちばん古い「できた」を下げる
      layout();
      return t;
    }
    async function leave(t){
      if (!t || t.dataset.out) return;
      const focused = t.contains(document.activeElement);
      t.dataset.out = '1';
      setOpen(box.classList.contains('open'));
      if (focused) (box.querySelector('.slip:not([data-out]) .close') || print).focus({ preventScroll:true });
      await t.animate({ opacity:0 }, { duration:160, fill:'forwards' }).finished;
      t.remove();
    }

    // 触っている間だけ開く。マウス・指・キーボードのどれでも同じ
    box.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') setOpen(true); });
    box.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') setOpen(false); });
    box.addEventListener('click', (e) => { if (!e.target.closest('button')) setOpen(true); });
    root.addEventListener('pointerdown', (e) => { if (!box.contains(e.target)) setOpen(false); });
    box.addEventListener('focusin', () => setOpen(true));
    box.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget)) setOpen(false); });
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') leave(e.target.closest('.slip')); });

    root.querySelectorAll('.jobs li').forEach((row) => {
      const btn = row.querySelector('button'), name = row.dataset.to;
      let step = 0, mine = null;
      const show = (n) => {
        step = n;
        row.querySelector('.now').textContent = STEP[n][0];
        row.classList.toggle('go', n > 0);
        btn.textContent = STEP[n][1];
        btn.hidden = !STEP[n][1];
      };
      btn.addEventListener('click', () => {
        const before = step;
        leave(mine);                                          // 同じ行の古い知らせは、入れかえる
        show(before + 1);
        mine = toast(before ? `${name}に届きました` : `${name}を出発にしました`, { act:['取り消す', () => { show(before); btn.focus({ preventScroll:true }); }] });
      });
    });

    // 印刷：1回目は用紙が切れている、という場面
    print.addEventListener('click', () => {
      if (print.getAttribute('aria-busy') === 'true') return;
      print.setAttribute('aria-busy', 'true');
      print.textContent = '印刷しています';
      timer = setTimeout(() => {
        print.removeAttribute('aria-busy');
        print.textContent = '伝票をまとめて印刷';
        leave(box.querySelector('.bad'));
        if (tried) toast('伝票4枚を印刷しました');
        else toast('印刷できませんでした。A5の用紙を入れてください。', { bad:true, act:['もう一度印刷', () => print.click()] });
        tried = true;
      }, 1000);
    });
    return () => clearTimeout(timer);
  },
  states:[
    { t:'ふつう', note:'「出発にする」を続けて押すと、知らせが重なります。' },
    { t:'1件', note:'下の線は、消えるまでの6秒です。「取り消す」で、行も元に戻ります。', do:async (u) => { u.click('.jobs li:nth-child(1) button'); await u.wait(500); } },
    { t:'3件が重なる', note:'いちばん新しい知らせが手前です。後ろは、ふちだけ10pxずつのぞきます。', do:async (u) => { for (const n of [1, 2, 3]){ u.click(`.jobs li:nth-child(${n}) button`); await u.wait(260); } } },
    { t:'触って開いた', note:'触っている間は開いたままで、残り時間の線も止まります。', do:async (u) => { for (const n of [1, 2, 3]){ u.click(`.jobs li:nth-child(${n}) button`); await u.wait(120); } u.$('.stack').dispatchEvent(new PointerEvent('pointerenter', { pointerType:'mouse' })); await u.wait(500); } },
    { t:'失敗（消えない）', note:'失敗には残り時間の線がありません。「もう一度印刷」を押すと、できた知らせに替わります。', do:async (u) => { u.click('.jobs li:nth-child(1) button'); u.click('.print'); await u.wait(1500); } },
  ],
  from:[['motion-creatures/fly', 'ムクドリの群れを走る暗い帯', 'となりが動いたのを見てから、0.04秒おくれて次が動く']],
  recipe:[['開く・閉じる', '420ミリ秒。ばねで、少しだけ行きすぎて止まる'], ['となりとの遅れ', '40ミリ秒ずつ、手前から奥へ'], ['重なり', '後ろの板は10pxずつ上、大きさは5%ずつ小さく'], ['開いた時の間', '8px'], ['消えるまで', 'できた知らせは6秒。失敗は消えない'], ['重ねる数', '3件。4件目が来たら、いちばん古い「できた」を下げる'], ['色', '板 #18261f／失敗 #a3271b／店の色 #1f5d42']],
  reduce:'重なりは、動かさずにすぐ入れかえます。残り時間の線は見せず、消えるまでの6秒だけ数えます。',
  prompt:`画面の右下に、重なるお知らせ（トースト）を作ってください。HTML・CSS・JavaScriptだけで作ります。場面は、花屋の「今日の配達」の一覧です。「出発にする」を押すと行の状態が変わり、知らせが出ます。
【重なり方】新しい物を手前に、3件まで。後ろの板は10pxずつ上にずらし、大きさを5%ずつ小さくして、ふちだけ見せる。4件目が来たら、いちばん古い「できた」の知らせを下げる。
【動き】マウスを乗せる・指で触る・キーボードで入ると、8pxずつ間をあけて開く。420ミリ秒のばねで、手前から40ミリ秒ずつおくれて動かす。離れると、また重なる。
【時間】できた知らせは6秒で消す。残り時間は板の下の細い線で見せ、線のCSSアニメーションが終わった時に消す。開いている間は、線も時間も止める。失敗の知らせは自動では消さず、起きたことと、することを書いて「もう一度」を付ける。
【使いやすさ】できた知らせには「取り消す」を付け、押したら行も元に戻す。aria-live="polite" で読み上げる。Escで閉じる。一覧のボタンにかぶらないよう、下に余白をとる。
【動きを減らす設定】位置をすぐ入れかえ、線は見せない。`,
});

IT.chat = US.item({
  cls:'uc-chat', name:'チャットの送信・既読・入力中', en:'Chat message status and typing indicator', tags:['チャット', '送信', '失敗'],
  desc:'部屋の困りごとを、賃貸の管理会社に相談する画面です。<b>送った言葉は、押したその時に並び、「送信中・送信ずみ・既読」は吹き出しの横で変わります。</b>相手が入力している間の3つの点は、動いた後に同じ長さだけ休むので、急かされません。送れなかった言葉は消えず、もう一度送るか、書き直せます。',
  html:`
    <div class="app">
      <section class="about">
        <h3>台所の水もれ</h3>
        <dl>
          <div class="visit"><dt>うかがう日</dt><dd>1月21日（木）<br>10時〜12時</dd></div>
          <div><dt>お部屋</dt><dd>さくら荘 203</dd></div>
          <div><dt>担当</dt><dd>設備係 木原</dd></div>
          <div><dt>返事の時間</dt><dd>平日9時〜18時</dd></div>
        </dl>
      </section>
      <section class="talk">
        <ol class="log" role="log" aria-label="木原さんとのやりとり" tabindex="0">
          <li class="day">1月18日（月）</li>
          <li class="me"><p>台所の水道の下から、水がたれています。</p></li>
          <li class="you"><p>設備係の木原です。いつからですか。</p></li>
          <li class="me"><p>昨日の夜からです。</p></li>
          <li class="you"><p>水の量は、1時間でどのくらいですか。</p></li>
          <li class="me"><p>コップに半分くらいです。</p></li>
          <li class="you"><p>21日（木）の10時〜12時にうかがいます。それまでは、流しの下の止水栓を右に回して、閉めておいてください。</p></li>
        </ol>
        <button type="button" class="fresh" hidden>新しい返事を見る</button>
        <form>
          <label for="uc-chat-text">木原さんに送る</label>
          <textarea id="uc-chat-text" rows="1" placeholder="木原さんに送る"></textarea>
          <button type="submit" disabled>送る</button>
          <p class="keys">Enterで送る、Shift＋Enterで改行</p>
        </form>
      </section>
    </div>`,
  css:`
    .uc-chat{
      --main:#0f6b74;        /* 会社の色 */
      --mine:#d3ecea;        /* 自分の吹き出し */
      --yours:#eff1f1;       /* 相手の吹き出し */
      --ink:#12292b; --soft:#56676a; --line:#d5dcdc; --bad:#b3261e; --focus:#1a5fb4;
      --r:16px;
      --move:260ms;          /* 吹き出しが場所をあける動き */
      --breath:1.6s;         /* 3つの点の、1回の息。半分は休む */
      color:var(--ink); background:#fff;
    }
    .uc-chat .app{ display:grid; grid-template-columns:264px 1fr; height:500px; }
    .uc-chat .about{ padding:28px 24px; background:var(--main); color:#fff; }
    .uc-chat h3{ margin:0 0 24px; font-size:20px; line-height:1.4; }
    .uc-chat dl{ display:grid; gap:16px; margin:0; }
    .uc-chat dt{ font-size:13px; }
    .uc-chat dd{ margin:0; font-size:16px; font-weight:700; }
    .uc-chat .visit dd{ font-size:22px; line-height:1.45; }

    .uc-chat .talk{ position:relative; display:grid; grid-template-rows:1fr auto; min-width:0; min-height:0; }
    .uc-chat .log{ display:flex; flex-direction:column; gap:12px; margin:0; padding:20px 24px; list-style:none; overflow:auto; overscroll-behavior:contain; }
    .uc-chat .log:focus-visible{ outline:3px solid var(--focus); outline-offset:-3px; }
    .uc-chat .day{ margin:auto auto 0; font-size:13px; color:var(--soft); }
    .uc-chat .log li:not(.day){ display:flex; align-items:flex-end; flex-wrap:wrap; gap:4px 8px; }
    .uc-chat .log p{ max-width:min(420px, 100%); margin:0; padding:9px 16px; border-radius:var(--r); font-size:15px; line-height:1.65; white-space:pre-wrap; overflow-wrap:anywhere; word-break:auto-phrase; text-wrap:pretty; }
    .uc-chat .you p{ background:var(--yours); border-bottom-left-radius:4px; }
    .uc-chat .log .me{ justify-content:flex-end; }
    .uc-chat .me p{ order:1; background:var(--mine); border-bottom-right-radius:4px; }
    .uc-chat .mark{ font-size:13px; line-height:1.4; color:var(--soft); }

    /* 送れなかった言葉。色だけでなく、線と文でも分かるように */
    .uc-chat .ng p{ background:#fff; box-shadow:inset 0 0 0 2px var(--bad); }
    .uc-chat .ng .mark{ order:2; flex-basis:100%; display:flex; flex-wrap:wrap; align-items:center; justify-content:flex-end; gap:0 4px; color:var(--bad); font-weight:700; }
    .uc-chat .mark button{ min-height:44px; padding:0 8px; border:0; border-radius:6px; background:none; color:var(--ink); font-size:14px; font-weight:700; text-decoration:underline; text-underline-offset:4px; cursor:pointer; }

    /* 入力中。縮む・ゆるむ・休む の3つに分けた、ゆっくりした息 */
    .uc-chat .typing p{ display:flex; align-items:center; gap:6px; height:43px; }
    .uc-chat .typing i{ width:8px; height:8px; border-radius:50%; background:var(--ink); opacity:.35; transform:scale(.7); animation:uc-chat-breath var(--breath) ease-in-out infinite; }
    .uc-chat .typing i:nth-child(2){ animation-delay:160ms; }
    .uc-chat .typing i:nth-child(3){ animation-delay:320ms; }
    @keyframes uc-chat-breath{
      0%, 50%, 100%{ opacity:.35; transform:scale(.7); }
      17%{ opacity:1; transform:scale(1); }
    }

    .uc-chat .fresh{ position:absolute; left:50%; bottom:112px; min-height:44px; padding:0 20px; border:0; border-radius:22px; background:var(--ink); color:#fff; font-size:14px; font-weight:700; transform:translateX(-50%); cursor:pointer; }
    .uc-chat form{ display:grid; grid-template-columns:1fr 88px; gap:4px 8px; padding:12px 24px 12px; border-top:1px solid var(--line); }
    .uc-chat label{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .uc-chat textarea{ field-sizing:content; min-height:48px; max-height:104px; padding:10px 14px; border:1px solid #7d8c8e; border-radius:10px; background:#fff; font-size:16px; line-height:1.6; resize:none; }
    .uc-chat textarea::placeholder{ color:#66757a; }
    .uc-chat form button{ align-self:end; min-height:48px; border:0; border-radius:10px; background:var(--main); color:#fff; font-weight:700; cursor:pointer; }
    .uc-chat form button:disabled{ background:#e3e8e8; color:#6b797b; cursor:default; }
    .uc-chat .keys{ margin:0; font-size:13px; color:var(--soft); }
    .uc-chat button:focus-visible, .uc-chat textarea:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .uc-chat [hidden]{ display:none; }

    @container (max-width:680px){
      .uc-chat .app{ grid-template-columns:1fr; grid-template-rows:auto 1fr; height:600px; }
      .uc-chat .about{ padding:14px 16px; }
      .uc-chat h3{ margin:0 0 4px; font-size:18px; }
      .uc-chat dl{ display:flex; flex-wrap:wrap; gap:0 16px; }
      .uc-chat dl div{ display:flex; align-items:baseline; gap:6px; }
      .uc-chat dd, .uc-chat .visit dd{ font-size:14px; }
      .uc-chat dd br{ display:none; }
      .uc-chat .log{ padding:16px; }
      .uc-chat .me:not(.ng) p{ max-width:calc(100% - 64px); }   /* 横に、印を置く場所を残す */
      .uc-chat form{ grid-template-columns:1fr 72px; padding:12px 16px; }
      .uc-chat .keys{ display:none; }
      .uc-chat .fresh{ bottom:88px; }
    }
    @media (prefers-reduced-motion:reduce){
      .uc-chat .typing i{ animation:none; opacity:.8; transform:none; }
    }`,
  js:(root) => {
    const log = root.querySelector('.log'), form = root.querySelector('form'), text = form.querySelector('textarea');
    const button = form.querySelector('button'), fresh = root.querySelector('.fresh');
    const calm = matchMedia('(prefers-reduced-motion:reduce)'), touch = matchMedia('(pointer:coarse)');
    const MOVE = { duration:260, easing:'cubic-bezier(.2, .8, .2, 1)' };
    const ANSWERS = ['ありがとうございます。当日は、木原がうかがいます。', 'わかりました。ほかに困っていることがあれば、ここに書いてください。'];
    const timers = new Set();
    const later = (f, ms) => { const t = setTimeout(f, ms); timers.add(t); return t; };
    let next = 0, turn = 0, typing = null;

    // ここを、本物の送信（fetch など）に替える。試す時は data-fail で次の1回が失敗し、data-post・data-answer で待つ長さが変わる
    const post = () => new Promise((ok, ng) => later(() => {
      if (root.dataset.fail) { delete root.dataset.fail; ng(); } else ok();
    }, +root.dataset.post || 700));

    function line(who, words){
      const li = document.createElement('li'), p = document.createElement('p');
      li.className = who; p.textContent = words; li.append(p);
      if (who === 'me') li.insertAdjacentHTML('beforeend', '<span class="mark"></span>');
      return li;
    }
    const atEnd = () => log.scrollHeight - log.scrollTop - log.clientHeight < 48;

    // 新しい吹き出しを足す。下はしを見ている時だけ、ほかの行が上へよけて場所をあける
    function add(li, old){
      const follow = atEnd() || li.matches('.me'), before = old ? old.offsetHeight + 12 : 0;
      if (old) old.replaceWith(li); else if (typing) typing.before(li); else log.append(li);
      if (!follow){ fresh.hidden = li.matches('.typing') && fresh.hidden; return; }
      log.scrollTop = log.scrollHeight;
      if (calm.matches) return;
      const gap = li.offsetHeight + 12 - before;
      for (const x of log.children) if (x !== li && x !== typing) x.animate({ transform:[`translateY(${gap}px)`, 'none'] }, MOVE);
      li.querySelector('p').animate({ opacity:[.2, 1], transform:[li.matches('.me') ? 'translateY(28px)' : 'scale(.7)', 'none'], transformOrigin:['0 100%', '0 100%'] }, MOVE);
    }
    function mark(li, words){
      root.querySelectorAll('.me:not(.ng) .mark').forEach((m) => { m.textContent = ''; });   // 印は、いちばん新しい言葉だけに付ける
      li.classList.remove('ng');
      li.querySelector('.mark').textContent = words;
    }

    async function deliver(li){
      mark(li, '送信中');
      try{ await post(); }catch(e){ return failed(li); }
      mark(li, '送信ずみ');
      const me = ++turn;                       // 続けて送った時は、最後の言葉のあとに1回だけ返事が来る
      later(() => { if (me === turn) seen(li, me); }, 900);
    }
    function seen(li, me){
      mark(li, '既読');
      if (!typing){
        const t = line('you typing', '');
        t.querySelector('p').innerHTML = '<i></i><i></i><i></i>';
        t.querySelector('p').setAttribute('aria-label', '木原さんが入力しています');
        add(t); typing = t;
      }
      later(() => {
        if (me !== turn) return;
        const t = typing; typing = null;
        add(line('you', ANSWERS[next++ % ANSWERS.length]), t);
      }, +root.dataset.answer || 2400);
    }
    function failed(li){
      li.classList.add('ng');
      const m = li.querySelector('.mark');
      m.innerHTML = '<span>送れませんでした</span><button type="button">もう一度送る</button><button type="button">書き直す</button>';
      const [again, edit] = m.querySelectorAll('button');
      again.addEventListener('click', () => { deliver(li); text.focus({ preventScroll:true }); });
      edit.addEventListener('click', () => { text.value = li.querySelector('p').textContent; button.disabled = false; li.remove(); text.focus({ preventScroll:true }); });
      if (li === log.lastElementChild) log.scrollTop = log.scrollHeight;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const words = text.value.trim();
      if (!words) return;
      if (!root.querySelector('.today')){ const d = line('day today', ''); d.textContent = '今日'; d.style.margin = '0 auto'; log.append(d); }
      const li = line('me', words);
      add(li); deliver(li);
      text.value = ''; button.disabled = true; text.focus({ preventScroll:true });
    });
    text.addEventListener('input', () => { button.disabled = !text.value.trim(); });
    text.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.shiftKey || touch.matches) return;
      if (e.isComposing || e.keyCode === 229) return;       // 漢字に変えるためのEnterでは送らない
      e.preventDefault(); form.requestSubmit();
    });
    log.addEventListener('scroll', () => { if (atEnd()) fresh.hidden = true; });
    fresh.addEventListener('click', () => { log.scrollTo({ top:log.scrollHeight, behavior:calm.matches ? 'auto' : 'smooth' }); log.focus({ preventScroll:true }); });
    log.scrollTop = log.scrollHeight;
    return () => timers.forEach(clearTimeout);
  },
  states:[
    { t:'ふつう', note:'何か書いて送ってください。Enterで送れますが、漢字に変えるためのEnterでは送りません。' },
    { t:'送っている', note:'返事を待たずに並べ、横に「送信中」と出します。', do:async (u) => { u.root.dataset.post = 5000; u.set('textarea', '止水栓を閉めました。水は止まりました。'); u.click('form button'); await u.wait(300); } },
    { t:'相手が入力中', note:'点は0.8秒で3つ動き、0.8秒休みます。返事が来たら、同じ場所で吹き出しに替わります。', do:async (u) => { u.root.dataset.answer = 9000; u.set('textarea', '止水栓を閉めました。水は止まりました。'); u.click('form button'); await u.wait(2000); } },
    { t:'返事が来た', do:async (u) => { u.root.dataset.answer = 900; u.set('textarea', '止水栓を閉めました。水は止まりました。'); u.click('form button'); await u.wait(3000); } },
    { t:'送れなかった', note:'言葉は消さずに残します。「書き直す」を押すと、下の欄へ戻ります。', do:async (u) => { u.root.dataset.fail = 1; u.set('textarea', '止水栓を閉めました。水は止まりました。'); u.click('form button'); await u.wait(900); } },
    { t:'上を読んでいる時の返事', note:'前の話を読んでいる間は、勝手に下へ動かしません。', do:async (u) => { u.root.dataset.answer = 700; u.set('textarea', '止水栓を閉めました。水は止まりました。'); u.click('form button'); await u.wait(1000); u.scroll('.log', 0); await u.wait(1700); } },
  ],
  from:[['motion-creatures/swim', 'クラゲの拍動と、二度目のひと押し', '縮む・ゆるむ・待つ、の3つに分け、1周の半分を休みにする']],
  recipe:[['3つの点', '1周1.6秒。明るくなる0.27秒・戻る0.53秒・休む0.8秒。となりとは0.16秒ずらす'], ['吹き出しが場所をあける', '260ミリ秒、cubic-bezier(.2, .8, .2, 1)'], ['印の順', '送信中、送信ずみ、既読。いちばん新しい言葉だけに付ける'], ['返事を追いかける条件', '下はしから48px以内を見ている時だけ'], ['大きさ', '吹き出しは420pxまで、角16px。相手側・自分側の下の角だけ4px'], ['色', '会社の色 #0f6b74／自分 #d3ecea／相手 #eff1f1／失敗 #b3261e']],
  reduce:'吹き出しは動かさずに並べ、入力中の3つの点も止めて見せます。',
  prompt:`賃貸の管理会社に、部屋の困りごとを相談するチャット画面を作ってください。HTML・CSS・JavaScriptだけで作ります。広い画面では左に相談の内容（うかがう日・部屋・担当）、右に会話と入力欄。せまい画面では上に短くまとめます。
【送る】押したらすぐ右側に吹き出しを並べ、ほかの行は260ミリ秒で上へよける。吹き出しの左に「送信中」「送信ずみ」「既読」を順に出す。印は、いちばん新しい言葉だけに付け、行の高さは変えない。
【入力中】相手の側に3つの点。1.6秒で1周し、前の半分だけ順に明るくして、後の半分は休む。返事が来たら、同じ場所で吹き出しに替える。
【失敗】言葉は消さず、赤い枠と「送れませんでした」を付け、「もう一度送る」「書き直す」を出す。書き直すと入力欄へ戻す。
【追いかけ方】下はしを見ている時だけ自動で下へ送る。上を読んでいる時は動かさず、「新しい返事を見る」ボタンを出す。
【使いやすさ】Enterで送り、Shift＋Enterで改行。漢字の変換中のEnterでは送らない（isComposing）。指で使う端末ではEnterを改行にする。会話は role="log" にする。
【動きを減らす設定】吹き出しも点も動かさない。`,
});

TABS.push(US.tab({
  intro:'どのサイトやアプリにもある部品に、生き物の動きを1つずつ移しました。上のボタンで<b>途中・失敗・空などの状態</b>を見比べ、コードはそのまま1つのファイルとして使えます。',
  sections:[
    { title:'返事をすぐ返す', items:[IT.toast, IT.chat, IT.save] },
    { title:'書く人をじゃましない', items:[IT.form, IT.tags, IT.find] },
    { title:'待っている間を伝える', items:[IT.skel] },
    { title:'場所をゆずる・並び直す', items:[IT.sheet, IT.filter, IT.bar] },
  ].map((s) => ({ ...s, items:s.items.filter(Boolean) })).filter((s) => s.items.length),
}));
})();
