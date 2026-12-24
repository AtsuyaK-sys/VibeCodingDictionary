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

IT.steps = US.item({
  cls:'um-steps', name:'段階に分けた申し込みフォーム', en:'Multi-step form', tags:['フォーム', '段階', '途中保存'],
  desc:'町の水道を使い始める申し込みです。<b>「次へ」を1回押すと、必ず1段だけ進み、着いた所でぴたりと止まります。</b>足りない欄がある時は、目印が少し動いて元へ戻り、どこを直すかが出ます。通った段へは、いつでも戻れます。',
  html:`
    <div class="box">
      <p class="org">みなも町 水道課</p>
      <h3 class="ttl">水道を使い始める申し込み</h3>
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
              <div class="f w"><label for="um-steps-hi">水を出す日</label>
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
          <div class="nav"><button type="submit" class="next">次へ</button><button type="button" class="back">戻る</button><button type="button" class="keep">保存して閉じる</button></div>
        </form>
        <div class="end" hidden><h4 tabindex="-1"></h4><p></p><div class="nav"><button type="button" class="next go"></button><button type="button" class="keep re" hidden>消して、はじめから書く</button></div></div>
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
    .um-steps .org{ margin:0; padding:9px 32px; background:var(--ink); color:#fff; font-size:15px; font-weight:700; }
    .um-steps .ttl{ margin:24px 32px 20px; font-size:28px; line-height:1.35; }
    .um-steps .body{ display:grid; grid-template-columns:200px minmax(0, 600px); gap:0 48px; padding:0 32px 28px; }
    .um-steps .rail{ position:relative; align-self:start; border-left:2px solid var(--ink); overflow:clip; }
    .um-steps ol{ list-style:none; margin:0; padding:0; }
    .um-steps .rail button{ display:flex; align-items:center; gap:10px; width:100%; height:56px; padding:0 0 0 20px; border:0; background:none; font-size:17px; text-align:left; cursor:pointer; }
    .um-steps .rail button:disabled{ color:var(--sub); cursor:default; }
    .um-steps .rail button:not(:disabled):hover span{ text-decoration:underline; text-underline-offset:4px; }
    .um-steps .rail [aria-current]{ font-weight:700; }
    .um-steps .rail b{ width:20px; font-variant-numeric:tabular-nums; }
    .um-steps .rail .ok b{ position:relative; visibility:hidden; }                     /* すんだ段は、番号を印に替える */
    .um-steps .rail .ok b::before{ content:""; visibility:visible; position:absolute; left:3px; top:50%; width:7px; height:13px; margin-top:-9px; border:solid var(--main); border-width:0 3px 3px 0; transform:rotate(42deg); }
    .um-steps .mark{ position:absolute; left:0; top:0; width:8px; height:56px; background:var(--main); transform:translateY(calc(var(--i, 0) * 100%)); transition:transform var(--step) var(--geneva); }
    /* 4段を同じ場所に重ね、番号の差の分だけずらす。高さは、いちばん高い段にそろう */
    .um-steps .film{ display:grid; margin:0 -8px; padding:0 8px; overflow:clip; }
    .um-steps .p{ grid-area:1 / 1; min-width:0; margin:0; padding:0 0 8px; border:0; transform:translateY(calc((var(--n) - var(--i, 0)) * 100%)); transition:transform var(--step) var(--geneva), visibility 0s; }
    .um-steps .p[inert]{ visibility:hidden; transition:transform var(--step) var(--geneva), visibility 0s var(--step); }
    .um-steps legend{ --focus:transparent; padding:0; margin-bottom:12px; font-size:22px; font-weight:700; line-height:1.4; outline:0; }
    .um-steps .f{ margin-bottom:12px; }
    .um-steps .f label, .um-steps .lb{ display:block; font-size:17px; font-weight:700; }
    .um-steps .f > input, .um-steps select{ width:100%; height:46px; padding:0 12px; border:2px solid var(--ink); border-radius:0; background:#fff; font-size:17px; }
    .um-steps .w > input, .um-steps .w > select{ max-width:260px; }
    .um-steps .h{ margin:4px 0 0; font-size:14px; line-height:1.6; color:var(--sub); }
    .um-steps .f.ng > input, .um-steps .f.ng > select{ border-color:var(--bad); box-shadow:inset 0 0 0 1px var(--bad); }
    .um-steps .f.ng .h{ color:var(--bad); font-weight:700; }
    .um-steps .rs{ display:flex; flex-wrap:wrap; gap:0 28px; }
    .um-steps .rs label{ display:flex; align-items:center; gap:10px; min-height:46px; font-weight:400; cursor:pointer; }
    .um-steps .rs input{ width:24px; height:24px; margin:0; accent-color:var(--ink); }
    .um-steps .sum{ margin:0; border-top:2px solid var(--ink); }
    .um-steps .sum > div{ display:grid; grid-template-columns:104px minmax(0, 1fr) auto; gap:0 12px; align-items:start; padding:10px 0; border-bottom:1px solid #b4babd; }
    .um-steps dt{ font-weight:700; } .um-steps dd{ margin:0; overflow-wrap:anywhere; white-space:pre-line; }
    .um-steps .sum button, .um-steps .keep{ min-width:44px; min-height:44px; margin:-8px 0; padding:0 4px; border:0; background:none; color:var(--main); text-decoration:underline; text-underline-offset:4px; cursor:pointer; }
    .um-steps .nav{ display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin-top:12px; }
    .um-steps .next, .um-steps .back{ min-height:48px; padding:0 24px; border:2px solid var(--main); border-radius:0; background:var(--main); color:#fff; font-size:17px; font-weight:700; cursor:pointer; }
    .um-steps .next{ min-width:176px; }
    .um-steps .next:hover{ background:#00414e; border-color:#00414e; }
    .um-steps .back{ border-color:var(--ink); background:#fff; color:var(--ink); }
    .um-steps .back:disabled{ display:none; }
    .um-steps .keep{ margin:0 0 0 auto; }
    .um-steps .end h4{ --focus:transparent; margin:0 0 8px; font-size:24px; line-height:1.4; outline:0; }
    .um-steps .end p{ margin:0 0 20px; max-width:34em; white-space:pre-line; }
    .um-steps .end .keep{ margin:0; }
    .um-steps :is(button, input, select):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .um-steps .rail button:focus-visible{ outline-offset:-4px; }
    .um-steps .say{ position:absolute; width:1px; height:1px; margin:0; overflow:hidden; clip-path:inset(50%); }
    .um-steps [hidden]{ display:none; }
    @container (max-width:720px){
      .um-steps .org{ padding:9px 16px; }
      .um-steps .ttl{ margin:16px 16px 12px; font-size:23px; }
      .um-steps .body{ grid-template-columns:minmax(0, 1fr); gap:20px; padding:0 16px 20px; }
      .um-steps .rail{ align-self:auto; border-left:0; border-top:2px solid var(--ink); }
      .um-steps ol{ display:grid; grid-template-columns:repeat(4, 1fr); }
      .um-steps .rail button{ flex-direction:column; align-items:flex-start; justify-content:center; gap:0; height:64px; padding:8px 0 0; font-size:14px; line-height:1.5; }
      .um-steps .mark{ width:25%; height:8px; transform:translateX(calc(var(--i, 0) * 100%)); }
      .um-steps .p{ transform:translateX(calc((var(--n) - var(--i, 0)) * 100%)); }
      .um-steps .sum > div{ grid-template-columns:minmax(0, 1fr) auto; } .um-steps dd{ grid-row:2; } .um-steps .sum button{ grid-row:1 / 3; grid-column:2; margin:0; }
      .um-steps .next{ flex:1 0 100%; padding:0 12px; }
    }
    @media (prefers-reduced-motion:reduce){ .um-steps .mark, .um-steps .p, .um-steps .p[inert]{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), $$ = (q) => [...root.querySelectorAll(q)];
    const box = $('.box'), form = $('.form'), end = $('.end'), panels = $$('.p'), tabs = $$('.rail button'), next = $('.form .next'), back = $('.back'), say = $('.say'), el = form.elements;
    const calm = matchMedia('(prefers-reduced-motion:reduce)'), hint = new Map($$('.h').map((h) => [h, h.textContent]));
    let now = 0, far = 0, fix = false, timer = 0;       // 今の段・いちばん先まで進んだ段・確かめる画面から直しに来たか

    // 足りない時に出す文。何を書けばよいかまで言う
    const CHECK = [
      { machi:(v) => v ? '' : '町名を選んでください', banchi:(v) => !v ? '番地を書いてください。例：3-4-12' : /[0-9０-９]/.test(v) ? '' : '番地は数字で書いてください。例：3-4-12' },
      { namae:(v) => v ? '' : 'お名前を書いてください', mail:(v) => !v ? 'メールアドレスを書いてください' : /^\S+@\S+\.\S+$/.test(v) ? '' : '「@」とその後ろが足りません。例：name@example.com' },
      { hi:(v) => v ? '' : '水を出す日を選んでください' }, {},
    ];
    function mark(input, text){
      const f = input.closest('.f'), h = f.querySelector('.h');
      f.classList.toggle('ng', !!text); input.setAttribute('aria-invalid', String(!!text)); h.textContent = text || hint.get(h);
    }
    function check(){
      const bad = Object.entries(CHECK[now]).filter(([k, f]) => { const t = f(el[k].value.trim()); mark(el[k], t); return t; }).map(([k]) => el[k]);
      if (!bad.length) return true;
      bad[0].focus(); say.textContent = '足りない所が' + bad.length + 'つあります';
      // かみ合わず、少しだけ動いて戻る
      if (!calm.matches){ const m = $('.mark'), wide = m.offsetHeight > m.offsetWidth, d = wide ? '0 7px' : '9px 0'; m.animate({ translate:['0 0', d, '0 0'] }, { duration:280, easing:'cubic-bezier(.3, .7, .4, 1)' }); }
      return false;
    }
    function go(n, focus = true){
      now = n; far = Math.max(far, n); box.style.setProperty('--i', n);
      panels.forEach((p, k) => { p.inert = k !== n; });
      tabs.forEach((t, k) => { t.disabled = k > far || n > 3; t.classList.toggle('ok', k < far); k === n ? t.setAttribute('aria-current', 'step') : t.removeAttribute('aria-current'); });
      back.disabled = n === 0; next.textContent = n === 3 ? 'この内容で申し込む' : fix ? '確かめるへ' : '次へ';
      if (n === 3) [[el.machi.value + ' ' + el.banchi.value, el.heya.value], [el.namae.value, el.mail.value], [el.hi.value, el.tachi.value]].forEach((a, k) => { $('dd[data-k="' + k + '"]').textContent = a.filter(Boolean).join('\n'); });
      if (n < 4){ say.textContent = '4つのうち ' + (n + 1) + 'つ目'; if (focus) panels[n].querySelector('legend').focus({ preventScroll:true }); }
    }
    function finish(title, text, button, again){
      form.hidden = true; end.hidden = false; end.querySelector('h4').textContent = title; end.querySelector('p').textContent = text;
      $('.end .go').textContent = button; $('.re').hidden = !again; end.querySelector('h4').focus({ preventScroll:true });
    }
    function reset(){ form.reset(); $$('.f').forEach((f) => { f.classList.remove('ng'); }); hint.forEach((t, h) => { h.textContent = t; }); far = 0; fix = false; next.disabled = false; open(0); }
    function open(n){ form.hidden = false; end.hidden = true; go(n); }

    form.addEventListener('submit', (e) => {
      e.preventDefault(); if (next.disabled || !check()) return;
      if (now < 3){ const to = fix ? 3 : now + 1; fix = false; return go(to); }
      next.disabled = true; next.textContent = '送っています';                  // 本番では、ここでサーバーへ送る
      timer = setTimeout(() => { far = 4; go(4); finish('申し込みを受けつけました', '受付番号　M-0401-183\n' + el.hi.value + '、' + el.tachi.value + '形でうかがいます。控えを ' + el.mail.value + ' に送りました。', '別の家の申し込みを書く', false); }, 1000);
    });
    form.addEventListener('input', (e) => { if (e.target.closest('.ng') && !CHECK[now][e.target.name]?.(e.target.value.trim())) mark(e.target, ''); });   // 直ったら、すぐ消す
    back.addEventListener('click', () => { if (!next.disabled) go(now - 1); });
    tabs.forEach((t, k) => t.addEventListener('click', () => { if (form.hidden || next.disabled) return; if (k <= now || check()) go(k); }));
    $$('.sum button').forEach((b, k) => b.addEventListener('click', () => { if (next.disabled) return; fix = true; go(k); }));
    $('.form .keep').addEventListener('click', () => { if (next.disabled) return; finish('途中まで保存しました', '「' + tabs[now].querySelector('span').textContent + '」まで書いた分を、4月30日（金）まで残します。', '続きから書く', true); });   // 本番では localStorage かサーバーに残す
    $('.end .go').addEventListener('click', () => { now > 3 ? reset() : open(now); });
    $('.re').addEventListener('click', reset);
    go(0, false);
    return () => clearTimeout(timer);
  },
  states:[
    { t:'1段目', note:'「次へ」を押すと、足りない欄を調べてから1段だけ進みます。' },
    { t:'足りない欄', note:'目印が少し動いて戻り、足りない欄へ移ります。説明の文が、直し方に替わります。', do:async (u) => { u.set('[name=machi]', '汐見'); await u.wait(300); u.click('.form .next'); } },
    { t:'3段目', note:'通った段には印が付き、押すと戻れます。書いた物は残っています。', do:async (u) => { u.set('[name=machi]', '汐見'); u.set('[name=banchi]', '3-4-12'); u.click('.form .next'); await u.wait(150); u.set('[name=namae]', '早瀬 みのり'); u.set('[name=mail]', 'hayase@example.com'); u.click('.form .next'); await u.wait(450); } },
    { t:'保存して閉じた', note:'「続きから書く」で、同じ段に戻ります。', do:async (u) => { u.set('[name=machi]', '汐見'); u.set('[name=banchi]', '3-4-12'); u.click('.form .next'); await u.wait(450); u.set('[name=namae]', '早瀬 みのり'); u.click('.form .keep'); } },
    { t:'確かめる', note:'「直す」で戻った後は、間の段を通らずにここへ帰ります。', do:async (u) => { u.set('[name=machi]', '汐見'); u.set('[name=banchi]', '3-4-12'); u.set('[name=heya]', 'みどり荘 201'); u.click('.form .next'); u.set('[name=namae]', '早瀬 みのり'); u.set('[name=mail]', 'hayase@example.com'); u.click('.form .next'); u.set('[name=hi]', '4月1日（木）'); u.click('.form .next'); await u.wait(450); } },
    { t:'申し込んだ', note:'受付番号と、次に何が起きるかを書きます。', do:async (u) => { u.set('[name=machi]', '汐見'); u.set('[name=banchi]', '3-4-12'); u.click('.form .next'); u.set('[name=namae]', '早瀬 みのり'); u.set('[name=mail]', 'hayase@example.com'); u.click('.form .next'); u.set('[name=hi]', '4月1日（木）'); u.click('.form .next'); await u.wait(200); u.click('.form .next'); await u.wait(1450); } },
  ],
  from:[['motion-machines/linkage', 'ジェネバ機構の映写機（止まる・送る）', '1回で必ず1コマだけ送り、動いた後はしっかり止まる']],
  recipe:[['1段送る', '400ミリ秒。ジェネバの送りの速さを linear() で書いた物（20%までと80%からは、ほとんど動かない）'], ['足りない時', '目印だけが 7〜9px 動いて戻る。280ミリ秒'], ['送る向き', '広い画面は縦、720pxより狭い時は横（段の並びと同じ向き）'], ['高さ', '4段を同じ場所に重ね、いちばん高い段にそろえる'], ['色', '目印とボタン #00596b／文字 #0b0c0c／まちがい #b0002a']],
  reduce:'すべらせずに、すぐ次の段へ替えます。足りない欄がある時も、目印は動かさず、文と枠で伝えます。',
  prompt:`水道を使い始める申し込みのフォームを、4段階（使う場所・使う人・始める日・確かめる）に分けて作ってください。HTML・CSS・JavaScriptだけで作ります。
【組み方】広い画面は左に段の名前を縦に並べ、右に欄を置く。720pxより狭い時は、段の名前を上に横4つで並べる。4段は同じ場所に重ねて、画面の高さが段ごとに変わらないようにする。
【動き】「次へ」1回で1段だけ進む。目印と中身を同じ0.4秒で動かし、初めと終わりはほとんど止まり、真ん中だけ速くする。足りない欄がある時は、目印が7pxだけ動いて0.28秒で戻る。
【状態】足りない欄は、欄の下の説明を「番地を書いてください。例：3-4-12」のような直し方に替え、最初の欄へ移る。直ったら、すぐ消す。「保存して閉じる」と「続きから書く」。確かめる段には「直す」を付け、直したら確かめる段へ帰る。送る間はボタンを押せなくし、終わったら受付番号と次に起きることを書く。
【使いやすさ】通った段は押して戻れ、書いた物は消えない。見えていない段は inert にする。段が替わったら見出しへ焦点を移す。
【動きを減らす設定】すべらせずに、すぐ替える。`,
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
