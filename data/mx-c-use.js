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
