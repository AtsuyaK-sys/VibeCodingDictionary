/* 機械の動き表現集 — 実務のUI
   かみ合う・刻む・ためて放す・鍵がかかる、という機械の性格を、どの仕事の画面にもある部品へ移した見本。
   型の使い方は data/mx-use-core.js の先頭。 */
(function(){
const IT = {}, CK = '2026年12月25日';

IT.hold = US.item({
  cls:'um-hold', name:'長押しで消すボタン', en:'Hold to delete', tags:['ボタン', '確認', '取り消し'],
  desc:'請求書の下書きを消す場面です。<b>1.2秒押し続けると、赤い帯が右はしまで届いて消えます。</b>途中で離すと、帯はすぐ戻って何も起きません。「本当に消しますか？」の画面を1枚減らしながら、うっかり押した時は守れます。消した後も8秒は元に戻せます。',
  html:`
    <h3 class="ttl">請求書の下書き</h3>
    <ul class="list">
      <li><div class="who"><b>小森製作所</b><span>12月分・4件</span></div><span class="yen">184,800円</span>
        <button type="button" class="del" aria-label="小森製作所の下書きを、長押しで消す"><i></i><span class="t">長押しで消す</span></button></li>
      <li><div class="who"><b>みなと図書館</b><span>什器の修理</span></div><span class="yen">52,300円</span>
        <button type="button" class="del" aria-label="みなと図書館の下書きを、長押しで消す"><i></i><span class="t">長押しで消す</span></button></li>
      <li><div class="who"><b>喫茶ひなた</b><span>看板の塗りかえ</span></div><span class="yen">96,000円</span>
        <button type="button" class="del" aria-label="喫茶ひなたの下書きを、長押しで消す"><i></i><span class="t">長押しで消す</span></button></li>
    </ul>
    <p class="empty" hidden>下書きはありません。新しい請求書は「作成」から始められます。</p>
    <label class="alt"><input type="checkbox"> 長押しをせず、1回押すだけで消す</label>
    <div class="undo" role="status" hidden><span></span><button type="button">元に戻す</button></div>`,
  css:`
    .um-hold{
      --danger:#b3261e;      /* 消す時の色 */
      --ink:#20242b; --line:#dcdfe4; --focus:#1a5fb4;
      --hold:1200ms;         /* 押し続ける長さ。0.8〜1.5秒の間で */
      --back:220ms;          /* 離した時に戻る速さ */
      padding:28px 28px 76px; color:var(--ink); background:#fff;
    }
    .um-hold .ttl{ margin:0 0 10px; font-size:18px; line-height:1.4; }
    .um-hold .list{ list-style:none; margin:0; padding:0; border-top:1px solid var(--line); }
    .um-hold li{ display:grid; grid-template-columns:1fr auto 148px; align-items:center; gap:20px; padding:12px 0; border-bottom:1px solid var(--line); }
    .um-hold .who b{ display:block; font-size:16px; line-height:1.5; }
    .um-hold .who span{ font-size:14px; color:#5a616b; }
    .um-hold .yen{ font-size:16px; font-variant-numeric:tabular-nums; }
    .um-hold .del{ position:relative; min-height:44px; padding:0 14px; border:1px solid #c9a5a2; border-radius:6px; background:#fff; color:var(--danger); font-size:14px; font-weight:700; cursor:pointer; overflow:hidden; touch-action:none; user-select:none; -webkit-user-select:none; -webkit-touch-callout:none; }
    .um-hold .del:hover{ border-color:var(--danger); }
    .um-hold .del:focus-visible, .um-hold .undo button:focus-visible, .um-hold .alt input:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    /* 赤い帯。押している間は1.2秒で右へ、離すと0.22秒で戻る */
    .um-hold .del i{ position:absolute; inset:0; background:var(--danger); transform:scaleX(0); transform-origin:left; transition:transform var(--back) cubic-bezier(.2, .7, .3, 1); }
    .um-hold .del .t{ position:relative; display:inline-block; }
    .um-hold .del.on i{ transform:scaleX(1); transition:transform var(--hold) linear; }
    /* 帯の上の字は、帯が来た所から白にする（同じ字を重ねて切りぬく） */
    .um-hold .del .t::after{ content:attr(data-t); position:absolute; inset:0; color:#fff; clip-path:inset(0 100% 0 0); transition:clip-path var(--back) cubic-bezier(.2, .7, .3, 1); }
    .um-hold .del.on .t::after{ clip-path:inset(0 0 0 0); transition:clip-path calc(var(--hold) * .72) linear calc(var(--hold) * .14); }
    .um-hold .empty{ margin:16px 0 0; font-size:15px; color:#5a616b; }
    .um-hold .alt{ display:inline-flex; align-items:center; gap:8px; min-height:44px; margin-top:8px; font-size:14px; cursor:pointer; }
    .um-hold .alt input{ width:20px; height:20px; margin:0; accent-color:var(--ink); }
    .um-hold .undo{ position:absolute; left:28px; right:28px; bottom:16px; display:flex; align-items:center; justify-content:space-between; gap:16px; padding:4px 6px 4px 18px; border-radius:6px; background:var(--ink); color:#fff; font-size:14px; }
    .um-hold .undo button{ min-height:44px; padding:0 14px; border:0; background:none; color:#ffd9a0; font-weight:700; white-space:nowrap; cursor:pointer; }
    .um-hold .undo{ --focus:#ffd9a0; }
    .um-hold [hidden]{ display:none; }
    @container (max-width:560px){
      .um-hold .ttl{ margin-top:-8px; }
      .um-hold li{ grid-template-columns:1fr auto; gap:4px 12px; }
      .um-hold .del{ grid-column:1 / -1; }
      .um-hold .undo{ left:12px; right:12px; bottom:14px; }
    }
    @media (prefers-reduced-motion:reduce){
      .um-hold .del i, .um-hold .del .t::after{ transition-timing-function:steps(4, end); }  /* なめらかに伸ばさず、4段で進みだけ伝える */
    }`,
  js:(root) => {
    const list = root.querySelector('.list'), undo = root.querySelector('.undo'), empty = root.querySelector('.empty'), once = root.querySelector('.alt input');
    let last = null, timer = 0;
    root.querySelectorAll('.del').forEach((b) => {
      const t = b.querySelector('.t'); t.dataset.t = t.textContent;
      const start = () => { if (!once.checked) b.classList.add('on'); };
      const stop = () => b.classList.remove('on');
      b.addEventListener('pointerdown', (e) => { if (e.button === 0) start(); });
      ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((n) => b.addEventListener(n, stop));
      b.addEventListener('keydown', (e) => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (once.checked) remove(b); else if (!e.repeat) start(); });
      b.addEventListener('keyup', stop);
      b.addEventListener('click', () => { if (once.checked) remove(b); });
      b.addEventListener('contextmenu', (e) => e.preventDefault());                       // スマホの長押しメニューを出さない
      b.querySelector('i').addEventListener('transitionend', () => { if (b.classList.contains('on')) remove(b); });   // 右はしまで届いた時だけ消す
    });
    once.addEventListener('change', () => root.querySelectorAll('.t').forEach((t) => { t.textContent = t.dataset.t = once.checked ? '消す' : '長押しで消す'; }));
    function remove(b){
      const li = b.closest('li'), next = li.nextElementSibling || li.previousElementSibling;
      b.classList.remove('on'); last = { li, after:li.previousElementSibling }; li.remove(); empty.hidden = !!list.children.length;
      undo.querySelector('span').textContent = li.querySelector('b').textContent + 'の下書きを消しました'; undo.hidden = false;
      (next ? next.querySelector('.del') : undo.querySelector('button')).focus({ preventScroll:true });
      clearTimeout(timer); timer = setTimeout(() => { undo.hidden = true; last = null; }, 8000);
    }
    undo.querySelector('button').addEventListener('click', () => {
      if (!last) return; last.after ? last.after.after(last.li) : list.prepend(last.li);
      empty.hidden = true; undo.hidden = true; clearTimeout(timer); last.li.querySelector('.del').focus({ preventScroll:true }); last = null;
    });
    return () => clearTimeout(timer);
  },
  states:[
    { t:'ふつう', note:'ボタンを押し続けてください。Enter キーかスペースキーの長押しでも動きます。' },
    { t:'押している途中', note:'0.7秒たった所。ここで離せば、何も消えません。', do:async (u) => { u.down('.del'); await u.wait(700); u.$('.del i').getAnimations().forEach((a) => a.pause()); u.$('.del .t').getAnimations({ subtree:true }).forEach((a) => a.pause()); } },
    { t:'消した後', note:'8秒のあいだは「元に戻す」で、同じ場所に戻ります。', do:async (u) => { u.down('.del'); await u.wait(1350); } },
    { t:'全部消した', note:'空になった時は、次にすることを書きます。', do:async (u) => { u.check('.alt input'); for (let i = 0; i < 3; i++) u.click('.del'); u.check('.alt input', false); } },
  ],
  from:[['motion-machines/gear', '水車の時計：満ちて、外れて、1つ進む', '満ちるまでは何も起きず、満ちた時に1つだけ進む']],
  recipe:[['押し続ける長さ', '1,200ミリ秒（同じ速さで進む）'], ['離して戻る', '220ミリ秒、cubic-bezier(.2, .7, .3, 1)'], ['元に戻せる時間', '8秒'], ['ボタンの大きさ', '148×44px（スマホは横いっぱい）'], ['色', '消す #b3261e／文字 #20242b／線 #dcdfe4']],
  reduce:'帯をなめらかに伸ばさず、4段に分けて進みだけを伝えます。押し続ける長さは同じです。',
  prompt:`一覧の行を消すボタンを、確認の画面を出さずに「長押しで消す」形にしてください。HTML・CSS・JavaScriptだけで作ります。
【動き】押している間だけ、ボタンの中を赤い帯（#b3261e）が左から右へ同じ速さで1.2秒かけて伸びる。右はしまで届いたら消す。途中で離したら、0.22秒で左へ戻り、何も起きない。帯が通った所の文字だけ白くする。
【消した後】行を消し、画面の下に「○○の下書きを消しました　元に戻す」を8秒出す。元に戻すと、同じ場所に戻す。全部消えたら、次にすることを1文で出す。
【使いやすさ】Enterキーとスペースキーの長押しでも同じに動かす。長押しができない人のために「1回押すだけで消す」に切りかえるチェックを付ける。スマホで長押しメニューが出ないようにする。ボタンの高さは44px以上。読み上げ用の名前に、消す相手の名前を入れる。
【動きを減らす設定】帯はなめらかに伸ばさず、4段で進める。`,
});

TABS.push(US.tab({
  intro:'どのサイトやアプリにもある部品に、機械の動きを1つずつ移しました。上のボタンで<b>途中・失敗・空などの状態</b>を見比べ、コードはそのまま1つのファイルとして使えます。',
  sections:[{ title:'まちがいを防ぐ', items:[IT.hold] }],
}));
})();
