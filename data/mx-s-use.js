/* 波・弦・信号の動き表現集 — 実務のUI
   静まる・越える・ならす・同期する、という波や計器の性格を、どの仕事の画面にもある部品へ移した見本。
   型の使い方は data/mx-use-core.js の先頭。 */
(function(){
const IT = {};

IT.save = US.item({
  cls:'uw-save', name:'自動保存の表示', en:'Autosave status', tags:['保存', 'フォーム', '失敗', '状態の表示'],
  desc:'新聞社の記者が、原稿を書く画面です。書いている間は、題の横の線が波打ちます。<b>手が止まって1.2秒で保存が始まり、波が静まって平らになったら、全部残っています。</b>「保存しました」を大きく出さなくても、線を見れば分かります。保存できない時は線が切れ、本文の下に理由と次にすることを出します。15秒ごとに、自分でもやり直します。書いている所は動かず、文も消えません。コピーして使うコードでは、保存していない文がある間だけ、閉じる前にブラウザが確かめます（この辞典の見本では、ページを閉じにくくしないよう、止めてあります）。',
  html:`
    <section class="page">
      <div class="bar">
        <p class="desk">社会面・2月6日（土）朝刊</p>
        <div class="state">
          <svg viewBox="0 0 56 20" aria-hidden="true"><path class="wave" d=""/><path class="gap" d="M0 10h20M36 10h20M24 4l8 12M32 4l-8 12"/></svg>
          <span role="status">13:05 に保存しました</span>
        </div>
      </div>
      <label class="name" for="uw-save-title">見出し</label>
      <input class="title" id="uw-save-title" type="text" autocomplete="off" value="港の朝市、10年ぶりに再開">
      <label class="name" for="uw-save-body">本文</label>
      <textarea class="body" id="uw-save-body" rows="6">潮見町の漁港で6日、朝市が10年ぶりに開かれる。地元の漁師と農家の23組が出店し、水揚げしたばかりのカレイやワカメ、冬野菜を並べる。

町によると、前の朝市は出店する人が減り、2017年に終わった。昨年の春、町の高校生が「もう一度見たい」と漁協に手紙を書いたのが、再開のきっかけになった。</textarea>
      <div class="alert" role="alert" hidden>
        <p><b>保存できていません。</b><span></span></p>
        <button type="button">いま保存する</button>
      </div>
      <div class="info">
        <p class="count"><b></b>（1行12字）<span></span></p>
        <p class="keys">Ctrl＋S ですぐ保存</p>
      </div>
    </section>`,
  css:`
    .uw-save{
      --ink:#16181b; --sub:#565c63; --line:#c9ced4;
      --desk:#e9ecef;        /* 机（画面の地） */
      --calm:#16181b;        /* 静まった線 */
      --bad:#b4141e; --focus:#0b57a4;
      --settle:.45s;         /* 波が平らになるまで */
      color:var(--ink); background:var(--desk);
    }
    .uw-save .page{ padding:0 0 20px; }
    .uw-save p{ margin:0; text-wrap:pretty; }
    .uw-save .bar{ display:flex; align-items:center; justify-content:space-between; gap:8px 24px; padding:12px 32px; background:var(--ink); color:#fff; font-size:14px; line-height:1.5; --calm:#fff; }
    .uw-save .desk{ font-weight:700; }
    .uw-save .state{ display:flex; align-items:center; gap:12px; font-variant-numeric:tabular-nums; }
    .uw-save .state svg{ flex:none; width:56px; height:20px; overflow:hidden; fill:none; stroke:var(--calm); stroke-width:2; }
    /* 線：書いている間は波が左へ流れ、保存が始まると高さが0になって平らに静まる */
    .uw-save .wave{ transform:scaleY(.01); transform-origin:0 10px; transition:transform var(--settle) cubic-bezier(.2, .7, .2, 1); vector-effect:non-scaling-stroke; }
    .uw-save .writing .wave{ transform:scaleY(1); transition-duration:.15s; }
    .uw-save .saving .wave{ transform:scaleY(.35); }
    .uw-save :is(.writing, .saving) .wave{ animation:uw-save-flow .6s linear infinite; }
    @keyframes uw-save-flow{ to{ translate:-28px 0; } }
    .uw-save .gap{ display:none; }
    .uw-save .failed .wave{ display:none; }
    .uw-save .failed .gap{ display:block; }
    .uw-save .alert{ display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px 24px; margin:16px 32px 4px; padding:12px 16px; background:#fff; border:2px solid var(--bad); border-radius:2px; font-size:15px; line-height:1.6; }
    .uw-save .alert p{ flex:1 1 320px; }
    .uw-save .alert b{ color:var(--bad); }
    .uw-save .alert button{ min-height:44px; padding:0 20px; border:0; border-radius:2px; background:var(--bad); color:#fff; font-size:15px; font-weight:700; cursor:pointer; }
    .uw-save .alert button[aria-disabled=true]{ background:#777d84; cursor:default; }
    .uw-save .name{ display:block; margin:16px 32px 4px; font-size:13px; color:var(--sub); }
    .uw-save .title, .uw-save .body{ display:block; width:calc(100% - 64px); margin:0 32px; padding:12px 16px; border:1px solid var(--line); border-radius:2px; background:#fff; }
    .uw-save .title{ font-size:22px; font-weight:700; line-height:1.4; }
    /* 上と下の余白は白い枠線で、灰色の枠は影で作る。余白（padding）だと、スクロールした時に、半分に切れた行がそこへ見えてしまう。高さは「行の高さ × 行の数 ＋ 余白」 */
    .uw-save .body{ width:calc(100% - 66px); height:calc(1.9em * 6 + 24px); margin-inline:33px; padding-block:0; border:solid #fff; border-width:12px 0; box-shadow:0 0 0 1px var(--line); font-size:16px; line-height:1.9; resize:vertical; }
    .uw-save :is(input, textarea, button):focus-visible{ outline:3px solid var(--focus); outline-offset:1px; }
    .uw-save .info{ display:flex; flex-wrap:wrap; justify-content:space-between; gap:0 24px; padding:12px 32px 0; font-size:14px; color:var(--sub); font-variant-numeric:tabular-nums; }
    .uw-save .count b{ font-size:16px; color:var(--ink); }
    .uw-save [hidden]{ display:none; }
    @container (max-width:600px){
      .uw-save .bar{ flex-direction:column; align-items:flex-start; padding:12px 16px; }
      .uw-save .alert{ margin-inline:16px; padding:12px; }
      .uw-save .alert button{ width:100%; }
      .uw-save .name{ margin-inline:16px; }
      .uw-save .title, .uw-save .body{ width:calc(100% - 32px); margin-inline:16px; padding-inline:12px; }
      .uw-save .title{ font-size:18px; }
      .uw-save .count span{ display:block; }
      .uw-save .body{ width:calc(100% - 34px); height:calc(1.8em * 9 + 24px); margin-inline:17px; line-height:1.8; }
      .uw-save .info{ padding-inline:16px; }
    }
    @media (prefers-reduced-motion:reduce){
      .uw-save .wave{ animation:none !important; transition:none; }   /* 波は流さず、形（波・低い波・平ら・切れ）だけで伝える */
    }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), state = $('.state'), word = state.querySelector('span'), alert = $('.alert'), again = alert.querySelector('button');
    const title = $('.title'), body = $('.body');
    // 保存する所。ここを、自分のサーバーへ送る fetch に替える。見本は0.9秒待つだけ（data-net="off" の時は失敗させる）
    const send = () => new Promise((ok, no) => setTimeout(() => root.dataset.net === 'off' ? no() : ok(), root.dataset.wait || 900));
    const text = () => title.value + '\n' + body.value;
    const AGAIN = 15;                          // 保存できなかった時に、自分でやり直すまでの秒
    let wait = 0, saved = text(), kana = false, busy = false, quiet = false, alive = true, minute = 13 * 60 + 8;   // 見本の時計。保存するたびに1分進める（本物は new Date()）
    const time = () => Math.floor(minute / 60) + ':' + String(minute % 60).padStart(2, '0');

    // 波の形：1つの波が28px。はみ出す分も描いておき、流してもとぎれないようにする
    let d = 'M0 10';
    for (let x = 2; x <= 88; x += 2) d += `L${x} ${(10 + 7 * Math.sin(x / 28 * 2 * Math.PI)).toFixed(2)}`;
    $('.wave').setAttribute('d', d);

    // 保存していない文がある間だけ、ページを閉じる前にブラウザに確かめてもらう。ずっと付けておくと、保存ずみでも聞かれてしまう
    const demo = root.classList.contains('us-root');        // 辞典の中の見本だけ true（辞典のページを閉じにくくしないため）。自分のページでは false のまま
    const guard = (e) => { e.preventDefault(); e.returnValue = ''; };
    const lock = () => (!demo && (busy || text() !== saved) ? addEventListener : removeEventListener)('beforeunload', guard);

    function show(name, say){
      lock();
      state.className = 'state ' + name;
      if (word.textContent !== say) word.textContent = say;
      if (name === 'failed'){
        alert.querySelector('span').textContent = `最後に保存できたのは ${last} です。書いた文はこの画面に残っています。閉じずに、つながりを確かめてください。`;
        alert.hidden = false;
      }
      if (name === 'saved'){ if (alert.contains(document.activeElement)) body.focus({ preventScroll:true }); alert.hidden = true; }   // ボタンが消えるので、焦点は本文へ
      alert.querySelector('b').textContent = name === 'saving' ? 'もう一度保存しています。' : '保存できていません。';
      again.setAttribute('aria-disabled', String(name === 'saving'));
    }
    let last = '13:05';
    function touched(){
      count(); clearTimeout(wait);
      if (text() === saved && !busy) return show('saved', last + ' に保存しました');   // 元の文に戻した時は、保存し直さない
      show('writing', '書いています');
      if (!kana) wait = setTimeout(save, 1200);           // 手が止まって1.2秒で保存する。日本語の変換の途中は待ち、決まってから数える
    }
    async function save(self){
      if (kana) return;                        // 変換の途中の、決まっていない字は送らない。決まった時に touched が呼ばれる
      if (busy){ if (self !== true && quiet){ quiet = false; show('saving', '保存しています'); } return; }     // 送っている間は重ねて送らない。終わった後に、変わっていればもう一度
      clearTimeout(wait); const now = text(); busy = true; quiet = self === true;
      if (quiet) lock(); else show('saving', '保存しています');       // 自分でやり直す時は、赤い枠を出したまま、だまって送る（15秒ごとに読み上げない）
      try{ await send(); if (!alive) return; busy = false; saved = now; last = time(); minute++; }
      catch(e){
        if (!alive) return; busy = false; if (quiet && text() !== now) return touched();    // だまって送る間に書き足した
        clearTimeout(wait); wait = setTimeout(save, AGAIN * 1000, true); return show('failed', '保存できていません');
      }
      if (text() === saved) show('saved', last + ' に保存しました'); else touched();
    }
    function count(){
      // 1行12字で数える。空の行は数えない
      const n = body.value.split('\n').reduce((a, p) => a + Math.ceil([...p].length / 12), 0), want = 15;
      $('.count b').textContent = n + '行';
      $('.count span').textContent = n === want ? `予定の${want}行ちょうど` : n < want ? `予定の${want}行まで、あと${want - n}行` : `予定の${want}行より${n - want}行多い`;
    }
    [title, body].forEach((e) => {
      e.addEventListener('input', touched);
      e.addEventListener('compositionstart', () => { kana = true; clearTimeout(wait); });
      e.addEventListener('compositionend', () => { kana = false; touched(); });
    });
    again.addEventListener('click', () => save());          // 焦点はボタンに残し、保存できてから本文へ移す（先に移すと、続けて押した Enter で改行が入る）
    const key = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's'){ e.preventDefault(); save(); } };
    const online = () => { if (text() !== saved) save(); };   // つながり直したら、待たずに保存する
    root.addEventListener('keydown', key); addEventListener('online', online);
    show('saved', last + ' に保存しました'); count();
    return () => { alive = false; clearTimeout(wait); removeEventListener('online', online); removeEventListener('beforeunload', guard); };
  },
  states:[
    { t:'保存ずみ', note:'線が平らなら、全部残っています。本文に何か書いてみてください。' },
    { t:'書いている', note:'波が流れている間は、まだ保存していない文があります。', do:async (u) => { const t = u.$('.body'); t.setSelectionRange(t.value.length, t.value.length); const go = async () => { for (let i = 0; i < 4; i++) await u.type('.body', '初日は午前6時から正午まで。雨の時は屋根のある荷さばき所で開く。', 110); }; go().catch(() => 0); await u.wait(900); } },
    { t:'保存している', note:'手が止まって1.2秒。波が低くなり、保存が終わると平らになります。', do:async (u) => { u.root.dataset.wait = 8000; await u.type('.body', '駐車場は80台。', 30); await u.wait(1250); } },
    { t:'保存した', note:'時刻が新しくなりました。', do:async (u) => { await u.type('.body', '駐車場は80台。', 30); await u.wait(2500); } },
    { t:'保存できない', note:'上の線が切れ、本文の下に理由と「いま保存する」が出ます。書いている所は動きません。そのままでも、15秒たつと自分でやり直します。', do:async (u) => { u.root.dataset.net = 'off'; await u.type('.body', '駐車場は80台。', 30); await u.wait(2300); u.root.dataset.net = 'on'; } },
    { t:'もう一度保存した', note:'「いま保存する」を押した後。赤い囲みが消え、線が平らに戻ります。', do:async (u) => { u.root.dataset.net = 'off'; await u.type('.body', '駐車場は80台。', 20); await u.wait(2200); u.root.dataset.net = 'on'; await u.wait(400); u.click('.alert button'); await u.wait(1100); } },
  ],
  from:[['motion-signals/ui', '水門で切り取る、待ち時間の平均', 'ゆれている間は答えを出さず、静まった時に「決まった」と伝える'], ['motion-signals/string', 'はじいた弦：角が2つに分かれて走る', '触った時だけ線がゆれ、手を離すと静まる']],
  recipe:[['保存を始める時', '最後の入力から1.2秒後。日本語の変換の途中は待ち、決まってから数える。Ctrl＋S なら、すぐ'], ['波', '1つの長さ28px・高さ14px。0.6秒で1つ分流れる'], ['静まる', '0.45秒、cubic-bezier(.2, .7, .2, 1) で高さを0へ'], ['送っている間の入力', '重ねて送らない。終わった後に、変わっていればもう一度'], ['保存できない時', '本文の下の赤い枠に、最後に保存できた時刻と、することを出す。15秒ごとに自分でもやり直す'], ['閉じる前の確かめ', 'beforeunload は、保存していない間だけ付け、保存できたら外す'], ['色', '地 #e9ecef／黒 #16181b／失敗 #b4141e']],
  reduce:'波を流しません。波の形・低い波・平らな線・切れた線の4つの形と、文だけで伝えます。',
  prompt:`文を書く画面に、自動保存の表示を付けてください。HTML・CSS・JavaScriptだけで作ります。
【場面】新聞社の原稿の画面。黒い帯の右はしに、幅56pxの線と「13:05 に保存しました」を並べる。下に見出しと本文の欄。欄の下に「13行（1行12字）予定の15行まで、あと2行」と出す。空の行は数えない。
【動き】書いている間は、線が小さな波になって左へ流れる（1つ28px、0.6秒）。最後の入力から1.2秒たったら保存を始め、波を低くする。保存が終わったら0.45秒で平らにして、新しい時刻を出す。
【状態】保存ずみ／書いている／保存している／保存できない。できない時は線の真ん中を切って×を出し、本文の下の赤い枠に「保存できていません。最後に保存できたのは13:05です。書いた文はこの画面に残っています」と「いま保存する」ボタンを出す。押した後は、枠の見出しを「もう一度保存しています。」に変え、ボタンを止める。
【決まり】日本語の変換の途中は保存せず、決まってから1.2秒を数える。送っている間は重ねて送らない。その間に書いた分は、終わってからもう一度保存する。元の文に戻した時は保存しない。Ctrl＋S ですぐ保存する。できない時は15秒ごと、つながり直した時はすぐ、自分でやり直す。保存していない間だけbeforeunloadで、閉じる前に確かめる。
【使いやすさ】状態の文は role="status"、失敗の枠は role="alert" にする。枠が出ても、書いている欄を動かさない。
【動きを減らす設定】波を流さず、線の形と文だけで伝える。`,
});

IT.offline = US.item({
  cls:'uw-off', name:'つながらない時の帯と、つなぎ直し', en:'Offline banner with backoff', tags:['通信', 'お知らせの帯', '再接続', '失敗'],
  desc:'食堂の人が持つ、注文の端末です。無線が切れても注文は止まりません。<b>端末に預かっておき、つながったら古い順に厨房へ送ります。</b>つなぎ直しは2・4・8・16・30秒と間をのばします。帯の線は、その間かくを同じ縮尺で描いた物。黒い線が次の目もりに届くと、もう一度つなぎます。「いつまで待つのか」が見えるので、同じボタンを何度も押さずにすみます。帯は注文の記録の上に開くので、「送る」ボタンの場所は動きません。',
  html:`
    <section class="page">
      <div class="top"><b>山ねこ食堂</b><span class="link"></span></div>
      <form class="order">
        <h3><b class="no"></b>番テーブル</h3>
        <ul class="items"></ul>
        <button type="submit" class="send">この注文を厨房へ送る</button>
      </form>
      <div class="band">
        <div class="in">
          <p class="msg" role="status" tabindex="-1"><b></b><span></span></p>
          <p class="next"><span>次のつなぎ直し<b></b></span><button type="button">今すぐつなぐ</button></p>
          <div class="line" aria-hidden="true"><i class="fill"></i></div>
        </div>
      </div>
      <div class="past">
        <h3 tabindex="-1">注文の記録</h3>
        <ol class="log"></ol>
      </div>
    </section>`,
  css:`
    .uw-off{
      --ink:#141414; --sub:#5b5b57; --line:#d9d9d4;
      --warn:#ffd21a;        /* つながらない時だけ使う色 */
      --focus:#0a58ca;
      color:var(--ink); background:#fff;
    }
    .uw-off :is(p, h3, ol, ul){ margin:0; padding:0; list-style:none; text-wrap:pretty; }
    /* 左に注文、右に帯と記録。帯が開いても、左の「送る」ボタンは動かない */
    .uw-off .page{ display:grid; grid-template:"top top" auto "order band" auto "order past" 1fr / minmax(0, 5fr) minmax(0, 7fr); }
    .uw-off .top{ grid-area:top; display:flex; align-items:center; justify-content:space-between; gap:16px; min-height:50px; padding:0 0 0 24px; background:var(--ink); color:#fff; font-size:15px; font-variant-numeric:tabular-nums; }
    .uw-off .link{ padding:0 24px; line-height:50px; transition:background .3s, color .3s; }
    .uw-off .link.cut{ background:var(--warn); color:var(--ink); font-weight:700; }      /* 黄色は、下に開く帯とひと続きに見せる */
    /* 帯：高さ0から開く。閉じている間は、中のボタンも押せなくする */
    .uw-off .band{ grid-area:band; display:grid; grid-template-rows:0fr; visibility:hidden; background:var(--warn); transition:grid-template-rows .3s cubic-bezier(.2, .7, .2, 1), visibility .3s; }
    .uw-off .band.on{ grid-template-rows:1fr; visibility:visible; }
    .uw-off .in{ min-height:0; overflow:hidden; display:grid; grid-template-columns:minmax(0, 1fr); padding:0 24px; }
    .uw-off .msg{ margin-left:-8px; padding:12px 8px; font-size:15px; line-height:1.6; }
    .uw-off .msg b{ display:block; font-size:19px; line-height:1.4; }
    .uw-off .next{ display:flex; align-items:center; justify-content:space-between; gap:20px; padding-bottom:12px; font-size:13px; line-height:1.4; font-variant-numeric:tabular-nums; }
    .uw-off .next b{ display:block; font-size:24px; line-height:1.25; }
    .uw-off .next button{ min-width:136px; min-height:48px; border:2px solid var(--ink); border-radius:4px; background:transparent; font-size:16px; font-weight:700; cursor:pointer; }
    .uw-off .next button:hover{ background:var(--ink); color:#fff; }
    .uw-off .next button[aria-disabled=true]{ border-color:transparent; background:transparent; color:var(--ink); cursor:default; }
    /* 間かくの線。目もりの場所は、本当の秒数に比べて置く */
    .uw-off .line{ position:relative; height:36px; margin-bottom:4px; font-size:12px; line-height:1; font-variant-numeric:tabular-nums; }
    .uw-off .line::before, .uw-off .fill{ content:""; position:absolute; left:0; right:0; top:6px; height:4px; background:rgb(0 0 0 / .18); }
    .uw-off .fill{ background:var(--ink); transform:scaleX(0); transform-origin:left; }
    .uw-off .line u{ position:absolute; top:6px; width:3px; height:12px; margin-left:-3px; background:var(--ink); opacity:.4; text-decoration:none; }
    .uw-off .line u.did{ opacity:1; }
    .uw-off .line span{ position:absolute; top:20px; transform:translateX(-50%); white-space:nowrap; }
    .uw-off .ok{ background:#e7e7e2; }
    .uw-off .ok :is(.next, .line){ display:none; }
    .uw-off .order{ grid-area:order; display:flex; flex-direction:column; padding:20px 24px 24px; border-right:1px solid var(--line); }
    .uw-off h3{ font-size:16px; line-height:40px; }
    .uw-off .no{ margin-right:4px; font-size:36px; font-weight:800; vertical-align:-2px; }
    .uw-off .items{ margin:8px 0 20px; }
    .uw-off .items li{ display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid var(--line); font-size:17px; }
    .uw-off .items b{ font-variant-numeric:tabular-nums; }
    .uw-off .send{ min-height:56px; border:0; border-radius:4px; background:var(--ink); color:#fff; font-size:17px; font-weight:700; cursor:pointer; }
    .uw-off .send:hover{ background:#3a3a38; }
    .uw-off .send[aria-disabled=true]{ background:#e7e7e2; color:var(--ink); cursor:default; }
    .uw-off .past{ grid-area:past; padding:20px 24px 24px; }
    .uw-off .past h3:focus-visible{ outline:none !important; }      /* 帯が閉じた時に、焦点を移すだけ */
    .uw-off .log{ margin-top:8px; }
    .uw-off .log li{ display:grid; grid-template-columns:52px 56px 1fr auto; align-items:center; gap:12px; min-height:48px; border-bottom:1px solid var(--line); font-size:15px; font-variant-numeric:tabular-nums; }
    .uw-off .log b{ font-size:17px; }
    .uw-off .log span{ color:var(--sub); }
    .uw-off .log em{ font-style:normal; font-size:14px; }
    .uw-off .log .hold em{ padding:4px 12px; background:var(--warn); font-weight:700; }
    .uw-off :is(.send, .msg, .next button):focus-visible{ outline:3px solid var(--focus); outline-offset:3px; }
    .uw-off .in .msg:focus-visible{ outline-offset:-3px; }    /* 帯は、はみ出した所を切るので、枠を内がわに出す */
    @container (max-width:640px){
      /* スマホでは、上から 注文・帯・記録 の順。帯は「送る」ボタンの下に開くので、ボタンは動かない */
      .uw-off .page{ grid-template:"top" auto "order" auto "band" auto "past" auto / minmax(0, 1fr); }
      .uw-off .top{ gap:8px; padding-left:16px; } .uw-off .link{ padding:0 16px; }
      .uw-off .in{ padding:0 16px; }
      .uw-off .order{ padding:12px 16px 20px; border-right:0; }
      .uw-off .past{ padding:12px 16px 16px; border-top:8px solid #ecece8; }
      .uw-off .log li{ grid-template-columns:44px 44px 1fr auto; gap:8px; }
    }
    @media (prefers-reduced-motion:reduce){ .uw-off :is(.band, .link){ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), band = $('.band'), line = $('.line'), fill = $('.fill'), again = $('.next button'), send = $('.send');
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    // つながるかを確かめる所。本物では、自分のサーバーの軽いページを fetch する（見本は data-net="off" の間、つながらない）
    const reach = () => new Promise((ok) => setTimeout(() => ok(navigator.onLine && root.dataset.net !== 'off'), 800));
    const GAP = [2, 4, 8, 16, 30];              // つなぎ直すまでの秒。30秒より先は、のばさない
    const at = GAP.reduce((a, s) => [...a, a.at(-1) + s], [0]), ALL = at.at(-1), pc = (s) => s / ALL * 100 + '%';
    at.forEach((s, i) => line.insertAdjacentHTML('beforeend', (i ? `<u style="left:${pc(s)}"></u>` : '') + (GAP[i] >= 8 ? `<span style="left:${pc(s + GAP[i] / 2)}">${GAP[i]}秒</span>` : '')));
    const ticks = [...line.querySelectorAll('u')];     // 1回目・2回目…に、つなぎ直す時刻。0秒の所には立てない
    let online = true, tries = 0, until = 0, timer = 0, clock = 0, run = null, alive = true, flow = false;

    /* ---- つながり ---- */
    function say(title, text){ $('.msg b').textContent = title; $('.msg span').textContent = text; }
    const held = () => log.filter((o) => o.state !== 'sent');
    const keep = () => say('つながっていません', !held().length ? '注文はそのまま取れます。端末に預かり、つながったら送ります。' : safe ? `注文${held().length}件を、この端末に預かっています。つながったら順に送ります。` : `注文${held().length}件を預かっていますが、端末に保存できません。つながるまで、この画面を閉じないでください。`);
    function lost(){
      if (!online) return keep();
      online = false; tries = 0; clearTimeout(clock); band.className = 'band on'; keep(); plan(); paint();
    }
    function plan(){                             // 次につなぐ時を決めて、線をそこまで伸ばす
      const k = Math.min(tries, GAP.length - 1); tries++;
      until = Date.now() + GAP[k] * 1000; clearTimeout(timer); timer = setTimeout(retry, GAP[k] * 1000);
      ticks.forEach((t, i) => t.classList.toggle('did', i < k));
      run?.cancel();
      run = fill.animate([{ transform:`scaleX(${at[k] / ALL})` }, { transform:`scaleX(${at[k + 1] / ALL})` }], { duration:GAP[k] * 1000, fill:'forwards', easing:calm ? `steps(${Math.min(GAP[k], 8)})` : 'linear' });
      again.removeAttribute('aria-disabled'); again.textContent = '今すぐつなぐ'; count();
    }
    const count = () => { if (!online && until) $('.next b').textContent = Math.max(1, Math.ceil((until - Date.now()) / 1000)) + '秒後'; };
    async function retry(){
      if (online || !until) return;
      clearTimeout(timer); until = 0; run.finish(); ticks[Math.min(tries, GAP.length) - 1].classList.add('did');
      again.setAttribute('aria-disabled', 'true'); again.textContent = 'ためしています'; $('.next b').textContent = 'いま';
      const ok = await reach(); if (!alive) return;
      ok ? back() : plan();
    }
    async function back(){
      online = true; band.classList.add('ok'); paint();
      if (document.activeElement === again) $('.msg').focus({ preventScroll:true });   // ボタンが消えるので、帯の文へ。「送る」へ移すと、続けて押した時に次の注文まで送ってしまう
      const n = held().length;
      say('つながりました', n ? `預かっていた注文${n}件を、古い順に送っています。` : '注文は、すぐ厨房へ届きます。');
      await flush(); if (!alive || !online) return;
      if (n) say('つながりました', `預かっていた注文${n}件を、厨房へ送りました。`);
      clock = setTimeout(() => { if (band.contains(document.activeElement)) $('.past h3').focus({ preventScroll:true }); band.className = 'band'; }, 3000);     // 帯が消えるので、焦点はすぐ下の記録へ
    }

    /* ---- 注文 ---- */
    const NEXT = [['5', '肉豆腐 2|ポテトサラダ 1|瓶ビール 2'], ['2', '焼きおにぎり 3|豚汁 3|冷やしトマト 1'], ['8', 'さばの塩焼き 1|ごはん 1|麦茶 2']].map(([no, s]) => ({ no, items:s.split('|').map((x) => x.split(' ')) }));
    const log = [['18:31', '1', 4], ['18:36', '7', 2], ['18:40', '3', 5]].map(([time, no, n]) => ({ time, no, n, state:'sent' }));
    // 預かった注文は、端末にも保存する（localStorage）。画面の中に持つだけだと、画面を閉じた時や、読み込み直した時に消える
    const demo = root.classList.contains('us-root'), KEY = 'uw-off-orders';        // demo は、辞典の中の見本だけ true（見る人の端末に、見本の注文を残さないため）。自分のページでは false のまま
    let safe = true, kept = [];
    if (!demo) try{ kept = JSON.parse(localStorage.getItem(KEY)) || []; }catch(e){}
    kept.forEach((o) => log.push({ ...o, state:'hold' }));       // 前に預かったままの注文
    const store = () => { if (!demo) try{ localStorage.setItem(KEY, JSON.stringify(held())); safe = true; }catch(e){ safe = false; } };      // 送れた注文は、held から外れるので消える
    let next = kept.length, still = 0, minute = 18 * 60 + 44 + kept.length;         // 見本の時計（本物は new Date()）
    const time = () => Math.floor(minute / 60) + ':' + String(minute % 60).padStart(2, '0');
    const WORD = { sent:'送った', going:'送っています', hold:'預かり中' };
    function paint(){
      store();
      const o = NEXT[next % NEXT.length];
      $('.no').textContent = o.no;
      $('.items').innerHTML = o.items.map(([name, n]) => `<li>${name}<b>${n}</b></li>`).join('');
      if (!still){ send.textContent = online ? 'この注文を厨房へ送る' : 'つながったら厨房へ送る'; send.removeAttribute('aria-disabled'); }
      $('.log').innerHTML = log.slice(-Math.max(5, held().length)).reverse()   /* 新しい5件。預かっている注文は、5件をこえても全部出す */.map((x) => `<li class="${x.state}">${x.time}<b>${x.no}番</b><span>${x.n}品</span><em>${WORD[x.state]}</em></li>`).join('');
      $('.link').textContent = online ? '厨房とつながっています' : '厨房とつながっていません'; $('.link').classList.toggle('cut', !online);
    }
    $('.order').addEventListener('submit', (e) => {
      e.preventDefault(); if (still) return;
      const o = NEXT[next % NEXT.length];
      send.textContent = `${o.no}番を${online ? '送りました' : '預かりました'}`; send.setAttribute('aria-disabled', 'true');
      still = setTimeout(() => { still = 0; next++; paint(); }, 700);      // 0.7秒は次の注文に変えない。続けて押しても、次の卓の分は送られない
      // id は、本物で注文と一緒に送る番号。返事が届く前に画面が閉じると、同じ注文をもう一度送るので、サーバーは同じ id を2回受けない
      log.push({ id:`${Date.now()}-${o.no}`, time:time(), no:o.no, n:o.items.reduce((a, x) => a + +x[1], 0), state:online ? 'going' : 'hold' }); minute++;
      paint(); online ? flush() : keep();
    });
    async function flush(){                      // 古い順に、1件ずつ送る。とちゅうで切れたら、残りは預かる
      if (flow) return; flow = true;
      for (let o; online && (o = held()[0]);){
        o.state = 'going'; paint();
        const ok = await reach(); if (!alive) return;
        o.state = ok ? 'sent' : 'hold'; paint();
        if (!ok){ held().forEach((x) => { x.state = 'hold'; }); lost(); }
      }
      flow = false;
    }
    again.addEventListener('click', () => { if (again.getAttribute('aria-disabled') !== 'true') retry(); });
    addEventListener('offline', lost); addEventListener('online', retry);
    const tick = setInterval(count, 250); paint();
    if (held().length) flush();                   // 開き直した時は、残っていた注文から送る。つながらなければ、また預かる
    return () => { alive = false; clearInterval(tick); clearTimeout(timer); clearTimeout(clock); clearTimeout(still); removeEventListener('offline', lost); removeEventListener('online', retry); };
  },
  states:[
    { t:'つながっている', note:'帯は出しません。右上に小さく「つながっています」とだけ書きます。' },
    { t:'切れた', note:'注文の記録の上に、黄色い帯が開きます。「送る」ボタンは動きません。黒い線が次の目もりに届くと、つなぎ直します。注文の続きも取れます。コピーしたコードでは、預かった注文を端末に保存するので、画面を閉じても消えません（この見本では保存しません）。', do:async (u) => { u.root.dataset.net = 'off'; u.click('.send'); await u.wait(2000); } },
    { t:'何度も失敗した', note:'2・4・8秒と失敗したあと。間がのび、注文は2件たまりました。', do:async (u) => { u.root.dataset.net = 'off'; u.click('.send'); await u.wait(850); u.click('.send'); for (let i = 0; i < 3; i++){ await u.wait(120); u.click('.next button'); await u.wait(850); } await u.wait(2500); } },
    { t:'ためしている', note:'「今すぐつなぐ」を押した所。結果が出るまでは、重ねて押せません。', do:async (u) => { u.root.dataset.net = 'off'; u.click('.send'); await u.wait(1700); u.click('.next button'); } },
    { t:'つながった', note:'預かっていた注文を、古い順に送ります。', do:async (u) => { u.root.dataset.net = 'off'; u.click('.send'); await u.wait(850); u.click('.send'); await u.wait(200); u.root.dataset.net = 'on'; u.click('.next button'); await u.wait(950); } },
    { t:'全部送った', note:'送り終えて3秒たつと、帯は閉じます。', do:async (u) => { u.root.dataset.net = 'off'; u.click('.send'); await u.wait(850); u.click('.send'); await u.wait(200); u.root.dataset.net = 'on'; u.click('.next button'); await u.wait(2700); } },
  ],
  from:[['motion-signals/sound', 'ホールの響き：1回の拍手が、折れて重なる', '届いた時刻を、時間の線の上に1本ずつ立てる'], ['motion-signals/meter', '船のレーダー：線が通った所だけ、新しくなる', '線が目もりに届いた時に、状態が新しくなる']],
  recipe:[['つなぎ直す間かく', '2・4・8・16・30秒。その後は30秒ごと'], ['線の目もり', '合計60秒を、帯の幅いっぱいに。2・6・14・30・60秒の所'], ['帯の開閉', '0.3秒、cubic-bezier(.2, .7, .2, 1)。場所は、記録の上（スマホは「送る」ボタンの下）'], ['預かる場所', '端末の localStorage。送れた分から消す。開き直した時は、残りから送る。保存できない時は「画面を閉じないでください」と出す'], ['送る順', '古い順に1件ずつ。途中で切れたら、残りは預かる'], ['続けて押した時', '押してから0.7秒は「5番を送りました」と出し、次の注文に変えない'], ['帯を閉じる', '送り終えて3秒後'], ['色', '黄 #ffd21a はつながらない時だけ。ほかは黒 #141414 と白']],
  reduce:'帯はすぐ出します。線はなめらかに伸ばさず、1目もり分を2〜8段で進めます。残りの秒数は同じように出ます。',
  prompt:`通信が切れた時に出る帯と、自動のつなぎ直しを作ってください。HTML・CSS・JavaScriptだけで作ります。
【場面】食堂の注文の端末。左にいまのテーブルの注文と「この注文を厨房へ送る」、右に注文の記録（時刻・テーブル・品数・「送った」）。
【切れた時】右の記録の上に黄色い帯（#ffd21a、黒い字）を0.3秒で開く。「つながっていません」「注文2件を、この端末に預かっています。つながったら順に送ります」「次のつなぎ直し 8秒後」と、「今すぐつなぐ」ボタンを置く。注文は止めず、記録に「預かり中」と全部出す。預かった注文は localStorage に保存し、画面を閉じても残す。開き直したら残りを送る。注文に id を付け、サーバーで二重に受けない。ボタンの字は「つながったら厨房へ送る」に変え、場所は動かさない。押した後の0.7秒は「5番を預かりました」と出し、次の一押しを受けない。
【つなぎ直し】2・4・8・16・30秒と間をのばし、その後は30秒ごと。帯に60秒分の線を引き、つなぐ秒数の所に目もりを立て、黒い線を同じ速さで伸ばす。
【つながった時】帯を灰色に変え、預かった注文を古い順に1件ずつ送る。途中で切れたら残りはまた預かる。全部送って3秒後に閉じる。
【スマホ】上から注文・帯・記録の順に並べる。
【使いやすさ】つながった時、焦点は帯の文へ、帯が閉じたら記録へ移す。帯の文だけを role="status" にし、秒数は読み上げない。ためしている間はボタンを止める。offline・online の出来事でも動かす。
【動きを減らす設定】帯はすぐ出し、線は段で進める。`,
});

IT.upload = US.item({
  cls:'uw-up', name:'大きなファイルの送信と残り時間', en:'Upload with steady time left', tags:['送信', '残り時間', '進み具合', '続きから'],
  desc:'印刷会社へ、1.8GBのデータを送る画面です。通信の速さは1秒ごとに大きくゆれるので、そのまま計算すると、残り時間が「1分」「4分」と飛びはねます。<b>20秒の平均で速さをならし、ふだんは1秒に1秒ずつ減らします。</b>ずれが3秒続いた時だけ、数字を直します。グラフの細い線がその時の速さ、太い線がならした速さです。止めても切れても、続きから送れます。',
  html:`
    <section class="page">
      <div class="job">
        <h3>展覧会図録・本文の入稿</h3>
        <p>A4・128ページ<span>締め切り 2月26日（金）17:00</span></p>
      </div>
      <div class="cols">
        <div class="main">
          <p class="file"><b>zuroku-honbun.pdf</b><span>1,800MB</span></p>
          <p class="left"><small></small><b></b></p>
          <div class="bar" role="progressbar" aria-label="送った量" aria-valuemin="0" aria-valuemax="100"><i></i></div>
          <p class="sum"><span class="sent"></span><span class="pct"></span></p>
          <p class="say" role="status"></p>
          <div class="btns">
            <button type="button" class="go">このデータを送る</button>
            <button type="button" class="quit" hidden>送るのをやめる</button>
            <button type="button" class="undo" hidden>やめたのを取り消す</button>
          </div>
        </div>
        <figure class="speed">
          <figcaption>通信の速さ<span>MB／秒</span></figcaption>
          <div class="plot">
            <svg viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true"><path class="rule" d="M0 0H600M0 40H600M0 80H600M0 120H600"/><g><path class="raw"/><path class="avg"/></g></svg>
            <u style="top:0">30</u><u style="top:33.33%">20</u><u style="top:66.67%">10</u><u style="top:100%">0</u>
            <em>60秒前</em><em>いま</em>
          </div>
          <p class="key"><span><i></i>1秒ごと</span><span><i class="thick"></i>20秒の平均</span></p>
        </figure>
      </div>
    </section>`,
  css:`
    .uw-up{
      --main:#b4005a;        /* 送った量と、いちばん大事なボタン */
      --ink:#1b1b1a; --sub:#5d5d5a; --line:#d8d8d4; --track:#e6e6e2; --focus:#0061a8;
      color:var(--ink); background:#fff; font-variant-numeric:tabular-nums;
    }
    .uw-up .page{ padding:28px 36px 32px; }
    .uw-up :is(h3, p, figure){ margin:0; text-wrap:pretty; }
    .uw-up .job{ display:flex; flex-wrap:wrap; justify-content:space-between; align-items:baseline; gap:4px 24px; padding-bottom:16px; border-bottom:3px solid var(--ink); }
    .uw-up h3{ font-size:20px; line-height:1.4; }
    .uw-up .job p{ font-size:14px; }
    .uw-up .job span{ margin-left:16px; font-weight:700; }
    .uw-up .cols{ display:grid; grid-template-columns:minmax(0, 7fr) minmax(0, 5fr); gap:48px; padding-top:20px; }
    .uw-up .file{ display:flex; justify-content:space-between; gap:16px; font-size:15px; overflow-wrap:anywhere; }
    .uw-up .file span{ white-space:nowrap; color:var(--sub); }
    .uw-up .left{ display:flex; align-items:baseline; gap:12px; min-height:68px; padding-top:12px; }
    .uw-up .left small{ font-size:15px; }
    .uw-up .left small:empty{ display:none; }
    .uw-up .left b{ font-size:44px; line-height:1.25; letter-spacing:-.01em; }
    .uw-up .left b i{ margin:0 2px; font-size:22px; font-style:normal; }
    .uw-up .bar{ height:12px; margin-top:4px; background:var(--track); overflow:hidden; }
    .uw-up .bar i{ display:block; height:100%; background:var(--main); transform:scaleX(0); transform-origin:left; transition:transform 1s linear; }
    .uw-up .hold .bar i{ background:var(--sub); transition-duration:.2s; }
    .uw-up .sum{ display:flex; justify-content:space-between; margin-top:6px; font-size:14px; color:var(--sub); }
    .uw-up .say{ min-height:52px; margin-top:12px; font-size:15px; line-height:1.7; }
    .uw-up .btns{ display:flex; flex-wrap:wrap; gap:12px; margin-top:8px; }
    .uw-up button{ min-width:168px; min-height:48px; padding:0 24px; border:2px solid var(--ink); border-radius:0; background:#fff; font-weight:700; cursor:pointer; }
    .uw-up button:hover{ background:#f1f1ee; }
    .uw-up .go.first{ border-color:var(--main); background:var(--main); color:#fff; }
    .uw-up .go.first:hover{ background:#8f0047; }
    .uw-up :is(.quit, .undo){ min-width:0; padding:0 8px; border-color:transparent; text-decoration:underline; text-underline-offset:4px; font-weight:400; }
    .uw-up button:focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .uw-up figcaption{ display:flex; justify-content:space-between; font-size:15px; font-weight:700; }
    .uw-up figcaption span{ font-size:13px; font-weight:400; color:var(--sub); }
    .uw-up .plot{ position:relative; height:168px; margin:16px 0 28px 28px; }
    .uw-up .plot svg{ display:block; width:100%; height:100%; overflow:hidden; fill:none; }
    .uw-up .plot path{ vector-effect:non-scaling-stroke; stroke-linejoin:round; }
    .uw-up .rule{ stroke:var(--line); stroke-width:1; }
    .uw-up .raw{ stroke:#8b8b86; stroke-width:1; }
    .uw-up .avg{ stroke:var(--main); stroke-width:3; }
    .uw-up .plot u{ position:absolute; right:calc(100% + 8px); font-size:12px; line-height:1; text-decoration:none; transform:translateY(-50%); color:var(--sub); }
    .uw-up .plot em{ position:absolute; top:calc(100% + 8px); left:0; font-size:12px; font-style:normal; line-height:1.4; color:var(--sub); }
    .uw-up .plot em + em{ left:auto; right:0; }
    .uw-up .key{ display:flex; gap:20px; margin-left:28px; font-size:13px; color:var(--sub); }
    .uw-up .key span{ display:flex; align-items:center; gap:8px; }
    .uw-up .key i{ width:20px; height:1px; background:#6f6f6b; }
    .uw-up .key .thick{ height:3px; background:var(--main); }
    .uw-up [hidden]{ display:none; }
    @container (max-width:680px){
      .uw-up .page{ padding:20px 16px 24px; }
      .uw-up .job span{ display:block; margin:0; }
      .uw-up .cols{ grid-template-columns:minmax(0, 1fr); gap:28px; padding-top:16px; }
      .uw-up .left b{ font-size:38px; }
      .uw-up .go{ width:100%; }
      .uw-up .plot{ height:120px; }
    }
    @media (prefers-reduced-motion:reduce){ .uw-up .bar i{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), page = $('.page'), go = $('.go'), quit = $('.quit'), undone = $('.undo'), say = $('.say'), left = $('.left b'), lead = $('.left small');
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const SIZE = 1800, WINDOW = 20, FIRST = 8;   // ファイルの大きさ（MB）、ならす長さ（秒）、残り時間を初めて出すまでの秒（早く出すと、すぐ直すことになる）
    let sent = 0, t = 0, speeds = [], means = [], shown = 0, off = 0, best = 0, state = 'ready', timer = 0, undo = null;     // undo は、やめる前の値。送り直しを始めたら消す（残すと、前の続きに戻した時に、新しく送った分が消えてしまう）
    const USUAL = 14;      // 前回の速さ（MB／秒）。送る前に、かかる時間の目安を出すため。初めて送る時は速さが分からないので、目安の代わりに大きさ（1,800MB）を出すとよい
    // ボタンの役目が入れかわった直後の0.6秒は、次の一押しを受けない（ダブルクリックや Enter の連打で、始めてすぐ止まったり、次が始まったりしないように）
    // after は「どのボタンの直後なら受けないか」。同じ場所で入れかわるボタンと、焦点が移る先のボタンだけを守る
    let last = 0, by = null;
    const twice = (e, ...after) => {
      const now = performance.now(), soon = e.isTrusted && now - last < 600 && after.includes(by) && !(e.pointerType === 'mouse' && e.detail === 1);     // isTrusted が false なのは台本からの click（見本の状態ボタン）、detail が1なのは別の場所を押した時
      last = now; if (!soon) by = e.currentTarget; return soon;
    };

    // 1秒で送れた量（MB）。本物では、送る処理の progress の出来事から、1秒ごとに求める
    function net(){
      if (root.dataset.net === 'off') return null;
      const v = 14 + 7 * Math.sin(t * 1.9) + 4 * Math.sin(t * .63 + 1) + 4 * Math.sin(t * 4.1 + 2);
      return Math.max(1, root.dataset.net === 'slow' ? v * .22 : v);
    }
    function step(){
      const v = net(); if (v === null) return halt('cut');
      t++; sent = Math.min(SIZE, sent + v); speeds.push(v);
      const last = speeds.slice(-WINDOW), avg = last.reduce((a, b) => a + b, 0) / last.length; means.push(avg); best = Math.max(best, avg);
      // 残り時間。ふだんは1秒ずつ減らし、計算とのずれ（15%か5秒）が3秒続いた時だけ直す
      const real = (SIZE - sent) / avg; shown = Math.max(0, shown - 1);
      off = Math.abs(real - shown) > Math.max(5, shown * .15) ? off + 1 : 0;
      if (off >= 3 || t === FIRST){ shown = real; off = 0; }
      if (sent >= SIZE){ state = 'done'; clearInterval(timer); }
    }
    // 読みやすい単位にまるめる：1分以上は10秒きざみ、1分より短い時は5秒きざみ
    const words = (s) => { const n = Math.ceil(s / (s > 60 ? 10 : 5)) * (s > 60 ? 10 : 5), m = Math.floor(n / 60), r = n % 60; return (m ? `${m}<i>分</i>` : '') + (r || !m ? `${r}<i>秒</i>` : ''); };
    const mb = (n) => Math.floor(n).toLocaleString('ja-JP') + 'MB';

    function draw(){
      const run = state === 'send', pct = Math.floor(sent / SIZE * 100), slow = run && means.at(-1) < best * .45;
      page.classList.toggle('hold', state === 'stop' || state === 'cut');
      lead.textContent = run && t >= FIRST && shown > 5 ? 'あと 約' : state === 'ready' && !undo ? '前回の速さで 約' : '';
      left.innerHTML = { ready:undo ? 'やめました' : words(SIZE / USUAL), send:t < FIRST ? '計算しています' : shown <= 5 ? 'あと少しです' : words(shown), stop:'止まっています', cut:'切れました', done:'受け付けました' }[state];
      $('.bar i').style.transform = `scaleX(${sent / SIZE})`;
      $('.bar').setAttribute('aria-valuenow', pct);
      $('.sent').textContent = `${mb(sent)} ／ ${mb(SIZE)}`; $('.pct').textContent = pct + '%';
      const text = { ready:undo ? `届いていた${mb(undo[0])}は、1時間だけ残します。はじめから送ると消えます。` : '送っている間も、画面のほかの所は使えます。途中で切れても、続きから送れます。',
        send:slow ? '通信が遅くなっています。待つか、いったん止めて、あとで続きから送れます。' : '',
        stop:`${mb(sent)}まで届いています。続きから送れます。`,
        cut:`通信が切れました。${mb(sent)}まで届いています。つながりを確かめてから、続きを送ってください。`,
        done:'受付番号 2-0318。2月25日（木）の正午までに、データを調べた結果をメールで知らせます。' }[state];
      if (say.textContent !== text) say.textContent = text;
      go.textContent = { ready:undo ? 'はじめから送る' : 'このデータを送る', send:'止める', stop:'続きから送る', cut:'続きから送る', done:'次のデータを送る' }[state];
      go.classList.toggle('first', !run && state !== 'done'); quit.hidden = state !== 'stop' && state !== 'cut'; undone.hidden = !undo;
      // グラフ：右はしが「いま」。1秒が10、1MB/秒が4
      const line = (a) => a.slice(-62).map((v, i, b) => `${i ? 'L' : 'M'}${600 - (b.length - 1 - i) * 10} ${(120 - v * 4).toFixed(1)}`).join('');
      $('.raw').setAttribute('d', line(speeds)); $('.avg').setAttribute('d', line(means));
      if (run && !calm) $('svg g').animate([{ transform:'translateX(10px)' }, { transform:'none' }], 1000);
    }
    function start(){
      state = 'send'; undo = null;
      for (let i = +root.dataset.skip || 0; i > 0 && state === 'send'; i--) step();   // 見本の早送り（本物では要らない）
      delete root.dataset.skip; clearInterval(timer);
      if (state === 'send') timer = setInterval(() => { step(); draw(); }, 1000);
      draw();
    }
    function halt(why){ state = why; clearInterval(timer); draw(); }
    function reset(){ sent = t = shown = off = best = 0; speeds = []; means = []; halt('ready'); }
    go.addEventListener('click', (e) => { if (twice(e, go, undone)) return; if (state === 'send') return halt('stop'); if (state === 'done') reset(); else start(); });
    quit.addEventListener('click', (e) => {
      if (twice(e, undone)) return;
      undo = [sent, t, speeds, means, shown, best, state]; reset(); undone.focus({ preventScroll:true });       // 押したボタンが消えるので、焦点は、取り消すボタンへ
    });
    undone.addEventListener('click', (e) => {
      if (twice(e, quit)) return;
      let was; [sent, t, speeds, means, shown, best, was] = undo; undo = null; off = 0; halt(was); go.focus({ preventScroll:true });
    });
    const cut = () => { if (state === 'send') halt('cut'); };
    addEventListener('offline', cut); draw();
    return () => { clearInterval(timer); removeEventListener('offline', cut); };
  },
  states:[
    { t:'送る前', note:'大きな字は、前回の速さから出した、かかる時間の目安です。「このデータを送る」を押すと始まります。' },
    { t:'送っている', note:'細い線は大きくゆれますが、残り時間は静かに減ります。', do:(u) => { u.root.dataset.skip = 52; u.click('.go'); } },
    { t:'遅くなった', note:'平均が下がったので、残り時間を直しました。待つか止めるかを選べます。', do:(u) => { u.root.dataset.skip = 40; u.click('.go'); u.click('.go'); u.root.dataset.net = 'slow'; u.root.dataset.skip = 26; u.click('.go'); } },
    { t:'止めた', note:'どこまで届いたかを出します。「送るのをやめる」は、止めた後だけに出します。', do:(u) => { u.root.dataset.skip = 66; u.click('.go'); u.click('.go'); } },
    { t:'やめた', note:'1回押すだけでやめられます。届いた分はすぐには消さず、「やめたのを取り消す」で元に戻せます。はじめから送り直すと消えるので、押す前にそう書いておきます。', do:(u) => { u.root.dataset.skip = 66; u.click('.go'); u.click('.go'); u.click('.quit'); } },
    { t:'切れた', note:'何が起きたか、どこまで届いたか、次にすることを書きます。', do:async (u) => { u.root.dataset.skip = 74; u.click('.go'); u.root.dataset.net = 'off'; await u.wait(1100); u.root.dataset.net = 'on'; } },
    { t:'届いた', note:'受付番号と、次に何が起きるかを書きます。', do:(u) => { u.root.dataset.skip = 400; u.click('.go'); } },
  ],
  from:[['motion-signals/ui', '水門で切り取る、待ち時間の平均', 'でこぼこの値を、選んだ長さで平らにならして読む'], ['motion-signals/meter', '地震計：動かない針が、ゆれを描く', '動く線と、動かない基準の線を重ねて見せる']],
  recipe:[['送る前の目安', 'ファイルの大きさを、前回の速さ（見本は14MB／秒）で割る'], ['ならす長さ', '20秒の平均。初めの8秒は「計算しています」と出し、数字は出さない'], ['残り時間の直し方', '1秒に1秒ずつ減らす。計算とのずれ（15%か5秒の、大きい方をこえた時）が3秒続いたら直す'], ['きざみ', '1分以上は10秒、1分より短い時は5秒。5秒以下は「あと少しです」'], ['「遅い」と言う線', '平均が、いちばん速かった時の45%より下'], ['棒とグラフの動き', '1秒ごとの値を、1秒かけて同じ速さでつなぐ'], ['続けて押した時', 'ボタンの役目が変わってから0.6秒は、次の一押しを受けない'], ['色', '赤紫 #b4005a は、進んだ量とならした線と大事なボタンだけ']],
  reduce:'棒とグラフは、1秒ごとに次の値へ切りかわります。残り時間の出し方は同じです。',
  prompt:`大きなファイルを送る画面に、ばたつかない残り時間を付けてください。HTML・CSS・JavaScriptだけで作ります。
【場面】印刷会社へ1.8GBのPDFを送る入稿の画面。左に残り時間（44pxの太字）、進み具合の棒、送った量。右に最近60秒の速さのグラフ（縦は0〜30MB／秒）。
【残り時間】直前の20秒の平均の速さで計算し、8秒たってから出す。画面の数字は1秒に1秒ずつ減らし、計算とのずれ（15%か5秒の、大きい方をこえた時）が3秒続いたら直す。1分以上は10秒きざみ、短い時は5秒きざみ、5秒以下は「あと少しです」。
【動き】棒は1秒ごとの値を1秒かけてつなぐ。グラフは左へ流す。細い灰色が1秒ごと、太い赤紫（#b4005a）が平均。
【状態】送る前（前回の速さで出した目安「約2分10秒」）／計算中／送っている／遅くなった（平均が、いちばん速かった時の45%より下。待つか止めるかを書く）／止めた／切れた／受け付けた（受付番号と次の連絡）。止めても切れても「続きから送る」で再開する。「送るのをやめる」は止めた後だけ出し、押したら「届いていた932MBは、1時間だけ残します。はじめから送ると消えます」と「やめたのを取り消す」を出す。送り直しを始めたら、取り消しは消す。
【続けて押した時】ボタンの役目が変わって0.6秒は、次の一押しを受けない。
【使いやすさ】棒は role="progressbar"、状態の文は role="status"。毎秒の数字は読み上げない。
【動きを減らす設定】棒とグラフは1秒ごとに切りかえる。`,
});

IT.voice = US.item({
  cls:'uw-voice', name:'音声メッセージの再生と波形', en:'Voice message player', tags:['音声', '再生', 'スライダー', '波形'],
  desc:'訪問看護の人が、次の担当へ声で残した申し送りです。<b>波形のくぼみは、話の切れ目。</b>聞いている間に押すと、その場所へ飛ぶので、聞きのがした1文へすぐ戻れます。止まっている時は針だけが動き、音は、丸いボタンを押すまで鳴りません。針が通った所だけ濃くなり、飛ばした所は薄いまま残るので、聞きのがしが残りません。音を出せない場所では、「文を読む」で、再生しないで話した文を開けます（見本は音を鳴らさず、時間だけを進めます）。',
  html:`
    <section class="page">
    <div class="top">
      <div><h3>柏木さんの申し送り</h3><p>1月12日（火）・音声3件</p></div>
      <fieldset class="speed">
        <legend>速さ</legend>
        <label><input type="radio" name="uw-voice-speed" value="1" checked><span>1倍</span></label>
        <label><input type="radio" name="uw-voice-speed" value="1.5"><span>1.5倍</span></label>
        <label><input type="radio" name="uw-voice-speed" value="2"><span>2倍</span></label>
      </fieldset>
    </div>
    <ul class="list">
      <li data-who="大谷">
        <p class="head"><b>大谷</b>9:20　朝の訪問</p>
        <p class="said"><span>朝の血圧は128と76でした。</span><span>脈は68、熱は36度4分です。</span><span>右足のむくみは、きのうより引いています。</span><span>昼の薬は、台所の青い箱に入れました。</span><span>飲んだかどうかを、昼の担当の人が確かめてください。</span></p>
      </li>
      <li data-who="進藤">
        <p class="head"><b>進藤</b>13:45　昼の訪問</p>
        <p class="said"><span>昼の薬は、13時10分に飲みました。</span><span>廊下を、手すりにつかまって2往復しています。</span><span>そのあと立ちくらみが1回ありました。</span><span>座って3分ほどで治まっています。</span></p>
      </li>
      <li data-who="久保">
        <p class="head"><b>久保</b>17:30　夕方の訪問</p>
        <p class="said"><span>夕食は7割ほど食べました。</span><span>立ちくらみは、夕方は出ていません。</span><span>次の訪問は、14日の木曜、朝の9時です。</span></p>
      </li>
    </ul>
    </section>`,
  css:`
    /* 再生の位置（0〜1）。針は、この数だけで動く */
    @property --uw-voice-at{ syntax:'<number>'; inherits:true; initial-value:0; }
    .uw-voice{
      --main:#0a6658;      /* 聞いた所・ボタン */
      --yet:#c6d6d1;       /* まだの所 */
      --ink:#152b27; --sub:#51655f; --line:#dde6e3; --bad:#a3281c; --focus:#c25a00;
      color:var(--ink); background:#fff;
    }
    .uw-voice .page{ padding:28px 32px 16px; }
    .uw-voice h3, .uw-voice p{ margin:0; text-wrap:pretty; }
    .uw-voice .top{ display:flex; flex-wrap:wrap; align-items:end; justify-content:space-between; gap:12px 24px; padding-bottom:16px; }
    .uw-voice h3{ font-size:22px; line-height:1.35; }
    .uw-voice .top p{ font-size:14px; color:var(--sub); }
    .uw-voice .speed{ display:flex; margin:0; padding:0; border:0; }
    .uw-voice legend{ float:left; padding:0 12px 0 0; font-size:14px; line-height:44px; color:var(--sub); }
    .uw-voice .speed label{ position:relative; min-width:52px; text-align:center; font-size:14px; line-height:44px; cursor:pointer; }
    .uw-voice .speed input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .uw-voice .speed span{ display:block; border-bottom:2px solid var(--line); line-height:42px; }
    .uw-voice .speed input:checked + span{ border-color:var(--main); color:var(--main); font-weight:700; }
    .uw-voice .speed input:focus-visible + span{ outline:3px solid var(--focus); outline-offset:-3px; }
    .uw-voice .list{ list-style:none; margin:0; padding:0; }
    .uw-voice li{ display:grid; grid-template-columns:48px 1fr auto auto; grid-template-areas:"play head info read" "play wave wave wave" ". err err err" ". said said said"; column-gap:16px; align-items:center; padding:12px 0; border-top:1px solid var(--line); }
    .uw-voice .play{ grid-area:play; position:relative; width:48px; height:48px; padding:0; border:0; border-radius:50%; background:var(--main); color:#fff; cursor:pointer; }
    .uw-voice .play:hover{ background:#084f44; }
    .uw-voice .play svg{ display:block; width:24px; height:24px; margin:auto; fill:currentColor; }
    .uw-voice .play .bars, .uw-voice :is(.playing, .loading) .tri{ display:none; }
    .uw-voice :is(.playing, .loading) .bars{ display:block; }
    .uw-voice .loading .play::after{ content:""; position:absolute; inset:-5px; border:2px solid var(--yet); border-top-color:var(--main); border-radius:50%; animation:uw-voice-turn .9s linear infinite; }
    @keyframes uw-voice-turn{ to{ transform:rotate(1turn); } }
    .uw-voice .head{ grid-area:head; font-size:14px; color:var(--sub); }
    .uw-voice .head b{ margin-right:12px; font-size:16px; color:var(--ink); }
    .uw-voice .read{ grid-area:read; }
    .uw-voice .info{ grid-area:info; display:flex; gap:16px; font-size:14px; color:var(--sub); font-variant-numeric:tabular-nums; }
    .uw-voice .info .new{ color:var(--main); font-weight:700; }
    .uw-voice .read{ min-height:32px; margin:-4px 0; padding:0; border:0; background:none; color:var(--ink); font-size:14px; text-decoration:underline; text-underline-offset:4px; cursor:pointer; }
    .uw-voice .wave{ grid-area:wave; position:relative; height:44px; cursor:pointer; touch-action:pan-y; border-radius:4px; }
    .uw-voice .wave svg{ display:block; width:100%; height:44px; padding:4px 0; overflow:visible; }
    .uw-voice .wave path{ stroke:var(--yet); stroke-width:3px; vector-effect:non-scaling-stroke; transition:stroke .15s; }
    .uw-voice .wave path.ok{ stroke:var(--main); }
    .uw-voice .wave i{ position:absolute; top:0; bottom:0; left:calc(var(--uw-voice-at) * 100%); width:2px; margin-left:-1px; background:var(--ink); opacity:0; }
    .uw-voice .used .wave i{ opacity:1; }
    .uw-voice .wave[aria-disabled=true]{ cursor:default; } .uw-voice .wave[aria-disabled=true] svg{ opacity:.45; }      /* 読み込めない間は、場所を動かせない。うすくするのは線だけで、焦点の枠はうすくしない */
    .uw-voice .said{ grid-area:said; display:none; padding:4px 0 8px; font-size:15px; line-height:1.8; color:var(--sub); }
    .uw-voice .open .said{ display:block; }
    .uw-voice .said .on{ color:var(--ink); background:#dcebe7; box-shadow:0 0 0 3px #dcebe7; }
    .uw-voice .err{ grid-area:err; display:flex; flex-wrap:wrap; align-items:center; gap:4px 16px; font-size:15px; color:var(--bad); }
    .uw-voice .err button{ min-height:44px; padding:0 16px; border:1px solid var(--bad); border-radius:8px; background:#fff; font-size:14px; font-weight:700; cursor:pointer; }
    .uw-voice :is(button, .wave):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .uw-voice [hidden]{ display:none; }
    @container (max-width:600px){
      .uw-voice .page{ padding:20px 16px 8px; }
      .uw-voice li{ grid-template-columns:48px 1fr; column-gap:12px; grid-template-areas:"play head" "play wave" "read info" "err err" "said said"; }
      .uw-voice .info{ justify-content:space-between; }
      .uw-voice .read{ min-height:44px; margin:0; font-size:12px; white-space:nowrap; }
      /* 細い画面では1本おきに見せる。96本のままだと、線どうしがくっついて塊に見える */
      .uw-voice .wave path{ stroke-width:2px; } .uw-voice .wave path:nth-child(even){ display:none; }
    }
    @media (prefers-reduced-motion:reduce){ .uw-voice .loading .play::after{ animation-timing-function:steps(4); animation-duration:4s; } }`,
  js:(root) => {
    // 本物では、ここで音のファイルを読みこむ。見本は0.7秒待つだけ（data-net="off" の時は失敗させる）
    const load = () => new Promise((ok, no) => setTimeout(() => root.dataset.net === 'off' ? no() : ok(), root.dataset.wait || 700));
    const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let speed = 1;
    const all = [...root.querySelectorAll('.list li')].map(player);
    const timer = setInterval(() => all.forEach((p) => p.draw()), 100);
    root.querySelectorAll('.speed input').forEach((r) => r.addEventListener('change', () => { speed = +r.value; all.forEach((p) => p.rate()); }));

    function player(li){
      const who = li.dataset.who, words = [...li.querySelectorAll('.said span')];
      li.querySelector('.head').insertAdjacentHTML('beforebegin', '<button type="button" class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="tri" d="M8 5l12 7-12 7z"/><path class="bars" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg></button>');
      li.querySelector('.head').insertAdjacentHTML('afterend', '<p class="info"><span class="mark"></span><span class="time"></span></p><button type="button" class="read" aria-expanded="false">文を読む</button><div class="wave" role="slider" tabindex="0" aria-valuemin="0"></div>');
      li.insertAdjacentHTML('beforeend', '<p class="err" role="alert" hidden>読み込めませんでした。電波のよい所で、もう一度ためしてください。<button type="button">もう一度読み込む</button></p>');
      const $ = (q) => li.querySelector(q), wave = $('.wave'), play = $('.play'), err = $('.err'), mark = $('.mark');

      // 押したボタンの役目が変わった直後の0.5秒は、次の一押しを受けない（ダブルクリックや Enter の連打で、始めた再生がすぐ止まらないように）。isTrusted が false なのは、台本からの click
      let last = -1e9;
      const twice = (e) => { if (!e.isTrusted) return false; const now = performance.now(), soon = now - last < 500; last = now; return soon; };

      // 話の長さ：1秒に7文字、文と文の間は0.6秒。波形も同じ長さから描く（本物では、録音の大きさを使う）
      let len = 0;
      const from = words.map((w) => { const t = len; len += w.textContent.length / 7 + .6; return t; });
      let bars = '';
      for (let i = 0; i < 96; i++){
        const t = (i + .5) / 96 * len, k = from.findLastIndex((s) => s <= t), u = (t - from[k]) / (words[k].textContent.length / 7);
        const h = u >= 1 ? 1 : 3 + 15 * Math.sin(Math.PI * Math.min(1, u * .9 + .1)) ** .5 * (.35 + .65 * Math.abs(Math.sin(i * 1.9) * Math.cos(i * .7 + k)));
        bars += `<path d="M${i * 10 + 5} ${(18 - h).toFixed(1)}v${(h * 2).toFixed(1)}"/>`;
      }
      wave.innerHTML = `<svg viewBox="0 0 960 36" preserveAspectRatio="none" aria-hidden="true">${bars}</svg><i></i>`;
      bars = [...wave.querySelectorAll('path')];
      wave.setAttribute('aria-label', who + 'さんの声の位置'); wave.setAttribute('aria-valuemax', Math.floor(len));

      // 位置は、1つのアニメーションに持たせる。止める・速さを変える・飛ぶが、そのまま時計になる
      const clip = wave.animate({ '--uw-voice-at':[0, 1] }, { duration:len * 1000, fill:'both', easing:calm ? `steps(${Math.round(len)})` : 'linear' });
      clip.pause();
      let state = '', ready = false, inked = 0;     // inked は、どこまで塗ったか（秒）。場所を飛ばした時だけ、飛んだ先に変える
      const now = () => (clip.currentTime || 0) / 1000;
      const set = (s) => {
        state = s; ['loading', 'playing'].forEach((c) => li.classList.toggle(c, c === s));
        err.hidden = s !== 'error'; wave.setAttribute('aria-disabled', String(s === 'error'));
        play.setAttribute('aria-label', who + 'さんの声を' + (s === 'playing' || s === 'loading' ? '止める' : s === 'done' ? 'もう一度聞く' : '再生する'));
        draw();
      };
      function draw(){
        const t = Math.min(len, now());
        // 前に見た時から、いままでに針が真ん中を通った棒だけを濃くする。飛ばした所は薄いまま
        if (state === 'playing'){ for (let i = Math.max(0, Math.ceil(inked / len * 96 - .5)); i < t / len * 96 - .5; i++) bars[i].classList.add('ok'); inked = t; }
        li.classList.toggle('used', t > 0 || state === 'playing' || state === 'loading');       // 針は、聞き始めた行だけに出す
        const rest = bars.filter((b) => !b.classList.contains('ok')).length;
        words.forEach((w, i) => w.classList.toggle('on', t > 0 && state !== 'done' && t >= from[i] && t < (from[i + 1] ?? len + 1)));
        const more = Math.max(1, Math.floor(len) - Math.floor((96 - rest) / 96 * len));      // まだの秒。横に出す「0:01 / 0:16」と、足し引きが合うように、どちらも切り捨てる
        mark.textContent = state === 'loading' ? '読み込み中' : !rest ? '聞いた' : rest === 96 ? '未再生' : 'まだの所 ' + clock(more);
        mark.classList.toggle('new', !!rest);
        $('.time').textContent = (t > 0 ? clock(t) + ' / ' : '') + clock(len);
        wave.setAttribute('aria-valuenow', Math.floor(t)); wave.setAttribute('aria-valuetext', `${clock(len)}のうち${clock(t)}`);
      }
      // 文は、その行の波形の下に開く。ほかの行の文は閉じない（上の行が閉じると、押した波形が上へ飛んでしまう）
      function open(on = true){ const b = $('.read'); li.classList.toggle('open', on); b.setAttribute('aria-expanded', String(on)); b.textContent = on ? '閉じる' : '文を読む'; }
      function pause(){ if (state === 'playing' || state === 'loading'){ draw(); clip.pause(); set('paused'); } }     // 止める前に、いまの針の所まで塗る。止まるまでのわずかな残りは、次に再生した時に inked から塗る
      const quiet = () => all.forEach((p) => p.li !== li && p.pause());                    // ほかの人の声を止める
      async function start(){
        quiet(); open();
        if (!ready){
          set('loading');
          try{ await load(); ready = true; }catch(e){ if (state === 'loading') set('error'); return; }
          if (state !== 'loading') return;   // 待っている間に止めた
        }
        if (now() >= len - .05) clip.currentTime = inked = 0;
        clip.playbackRate = speed; clip.play(); set('playing');
      }
      // 場所を動かす。止まっている時は、針だけを動かし、鳴らさない（音を出せない場所で、波形にさわっただけで鳴らないように）
      function seek(t){ if (state === 'error') return; draw(); quiet(); open(); clip.currentTime = Math.max(0, Math.min(len - .01, t)) * 1000; inked = now(); if (state === 'done') set('paused'); draw(); }

      clip.onfinish = () => { draw(); set('done'); };
      play.addEventListener('click', (e) => twice(e) ? undefined : state === 'playing' || state === 'loading' ? pause() : start());
      $('.read').addEventListener('click', () => open(!li.classList.contains('open')));
      err.querySelector('button').addEventListener('click', (e) => { twice(e); play.focus(); start(); });
      // 波形を押す・引っぱる。指の時は、画面を縦に流すつもりかもしれないので、横へ6px動くか、その場で離すまで待つ
      let grab = null;
      const point = (e) => { const r = wave.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * len); };
      wave.addEventListener('pointerdown', (e) => { if (e.button) return; try{ wave.setPointerCapture(e.pointerId); }catch(x){} grab = { x:e.clientX, y:e.clientY, go:e.pointerType !== 'touch' }; if (grab.go) point(e); });
      wave.addEventListener('pointermove', (e) => { if (!grab) return; const dx = Math.abs(e.clientX - grab.x); if (!grab.go && dx > 6 && dx > Math.abs(e.clientY - grab.y)) grab.go = true; if (grab.go) point(e); });
      wave.addEventListener('pointerup', (e) => { if (grab && !grab.go && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 10) point(e); grab = null; });
      wave.addEventListener('pointercancel', () => { grab = null; });
      wave.addEventListener('keydown', (e) => {
        const to = { ArrowRight:now() + 1, ArrowUp:now() + 1, ArrowLeft:now() - 1, ArrowDown:now() - 1, PageUp:now() + 5, PageDown:now() - 5, Home:0, End:len }[e.key];
        if (to !== undefined){ e.preventDefault(); seek(to); }
      });
      set('ready');
      return { li, draw, pause, rate:() => { clip.playbackRate = speed; }, off:() => clip.cancel() };
    }
    return () => { clearInterval(timer); all.forEach((p) => p.off()); };
  },
  states:[
    { t:'ふつう', note:'丸いボタンで再生します。波形を押すか、左右の矢印キーで、聞く場所を動かせます。止まっている時は、針だけが動きます。' },
    { t:'再生中', note:'針が通った所が濃くなり、いま話している文に色が付きます。', do:async (u) => { u.click('li .play'); await u.wait(760); u.root.querySelector('.wave').getAnimations()[0].currentTime = 0; u.click('.speed label:last-child input'); await u.wait(3300); } },
    { t:'先へ飛ばした', note:'飛ばした所は薄いまま。「まだの所」の秒数も残るので、聞きのがしに気づけます。', do:async (u) => { u.click('.speed label:last-child input'); u.click('li .play'); await u.wait(3300); const w = u.$('.wave'), r = w.getBoundingClientRect(); w.dispatchEvent(new PointerEvent('pointerdown', { bubbles:true, clientX:r.left + r.width * .7, clientY:r.top + 20, pointerId:1 })); u.up('.wave'); await u.wait(1100); u.click('li .play'); } },
    { t:'聞き終えた', note:'全部の所を聞くと「聞いた」に変わります。', do:async (u) => { u.click('li:last-child .play'); await u.wait(760); const c = u.$('li:last-child .wave').getAnimations()[0]; c.playbackRate = 6; await u.wait(2200); } },
    { t:'読み込み中', note:'押してすぐ、ボタンが「止める」に変わります。もう一度押せば、読み込みを取りやめます。', do:async (u) => { u.root.dataset.wait = 20000; u.click('li:nth-child(2) .play'); await u.wait(200); delete u.root.dataset.wait; } },
    { t:'読み込めない', note:'電波が切れた時。何が起きたかと、することを、その行の中に出します。波形は薄くして動かせなくし、話した文はそのまま読めるようにします。', do:async (u) => { u.root.dataset.net = 'off'; u.click('li:nth-child(2) .play'); await u.wait(800); u.root.dataset.net = 'on'; } },
  ],
  from:[['motion-signals/sound', 'うぐいすの声を、筆が書く', '声の強さを線の高さに、息つぎを線の切れ目にする'], ['motion-signals/meter', '日照計：太陽が自分で線を焼く', '通った所だけに跡が残り、とぎれた所はとぎれたまま残す']],
  recipe:[['波形', '96本。録音の長さを96に分け、その時の声の強さを高さにする'], ['色', 'まだ #c6d6d1／聞いた #0a6658。0.15秒で変わる'], ['矢印キー', '左右で1秒、PageUp・PageDown で5秒、Home・End で端へ'], ['速さ', '1倍・1.5倍・2倍。途中で変えても、場所はずれない'], ['「聞いた」の決まり', '針が通った棒だけを数える。96本そろうと「聞いた」'], ['細い画面の波形', '1本おきの48本。線の太さ2px'], ['指で波形にさわった時', '横へ6px動くか、その場で離した時だけ動かす。縦に流す指では動かさない'], ['ボタンの大きさ', '48×48px。波形の押せる高さは44px']],
  reduce:'針をなめらかに流さず、1秒ごとに1目もりずつ進めます。読み込み中の輪は、1秒に4分の1ずつ進めます。',
  prompt:`音声メッセージの一覧に、波形つきの再生の部品を作ってください。HTML・CSS・JavaScriptだけで作ります。
【場面】訪問看護の申し送り。名前、時刻、丸い再生ボタン（48px）、波形、時間、話した文を1行ずつ並べる。
【波形】録音の長さを96に分け、声の強さを縦の線の高さにする。まだの所は薄い灰緑、再生して針が通った棒だけを濃い緑にする。飛ばした所は薄いまま残す。
【動き】位置は1つのアニメーション（element.animate）に持たせ、再生・停止・速さ（1倍・1.5倍・2倍）・場所の移動を、そのアニメーションの操作で行う。再生中の文だけ背景に薄い色を付ける。
【決まり】波形を押すか引っぱると、そこへ移る。止まっている時は針だけ動かし、鳴らさない。指の時は、横へ6px動くか、その場で離すまで動かさない。1つを再生したら、ほかの人の声は止める。話した文は波形の下に開き、ほかの行の文は閉じない（押した行が動かない）。「文を読む」なら再生しないで開ける。まだの所が残っている間は「まだの所 0:07」、全部聞いたら「聞いた」と出す。
【状態】まだ／読み込み中／再生中／聞き終えた／読み込めない（理由と「もう一度読み込む」をその行に出し、波形は動かせなくする）。
【使いやすさ】波形は role="slider" にし、左右キーで1秒、PageUp・PageDownで5秒、Home・Endで端へ動かす。aria-valuetext は「0:24のうち0:05」の形にする。スマホでは時間を波形の下へ移し、縦の線を1本おきにする。
【動きを減らす設定】針は1秒ごとに進める。`,
});

IT.meet = US.item({
  cls:'uw-meet', name:'オンライン会議の参加者の一覧', en:'Meeting participants with voice tracks', tags:['会議', '話している人', 'マイク', '手をあげる'],
  desc:'スペイン語教室の、オンラインの授業です。1人に1本の線を引き、だれがいつ話したかが、右から左へ流れていきます。声の大きさだけで「話している」を決めると、言葉の切れ目やせきのたびに点いたり消えたりします。<b>大きい音が0.2秒続いたら帯を付け、静かな時が0.9秒続いてから止める。</b>付ける線と止める線を分けるので、声の線がくぼんでも、帯は切れません。黒板には、いまのやりとりが2つ残ります。マイクを切ったまま話すと、直すボタンのすぐ横で知らせます。流れる線が目にうるさい時は、「線を止める」で止められます（見本の声の大きさは、作り物です）。',
  html:`
    <section class="page">
      <div class="head">
        <h3>スペイン語入門　第4回<span>「何を食べた？」</span></h3>
        <p>2月10日（水）19:30〜20:15</p>
      </div>
      <ol class="board"></ol>
      <ul class="tracks"></ul>
      <div class="axis">
        <button type="button" class="stay"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="two" d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/><path class="go" d="M4 2l10 6-10 6z"/></svg><span>線を止める</span></button>
        <p aria-hidden="true"><b>20</b><b class="near">10</b>秒前</p><p class="end" aria-hidden="true">いま</p>
      </div>
      <div class="ctrl">
        <button type="button" class="mic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/><path class="cut" d="M4 3l16 18"/></svg><span></span></button>
        <button type="button" class="hand"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v18M6 4h12l-3 4 3 4H6"/></svg><span></span></button>
        <p class="tell" role="status"></p>
      </div>
    </section>`,
  css:`
    .uw-meet{
      --speak:#f07a1a;       /* 話している人と、気づいてほしい所だけ */
      --ink:#1f2a1c; --sub:#55614f; --board:#34432d; --pale:#dbe4d2; --line:#d5dccf;
      --in:.12s; --out:.45s; /* 名前の色は、すぐ付いて、ゆっくり消える */
      --who:216px;           /* 名前の列のはば */
      --focus:#0b5cad;
      color:var(--ink); background:#fff;
    }
    .uw-meet .page{ padding:20px 24px 24px; }
    .uw-meet :is(h3, p, ul, ol){ margin:0; padding:0; list-style:none; text-wrap:pretty; }
    .uw-meet .head{ display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:0 24px; }
    .uw-meet h3{ font-size:18px; line-height:1.5; } .uw-meet h3 span{ display:inline-block; }
    .uw-meet .head p{ font-size:14px; color:var(--sub); font-variant-numeric:tabular-nums; }
    /* 黒板：いちばん新しいやりとりを2つ。話している人の文だけ、はっきり出す */
    .uw-meet .board{ display:flex; flex-direction:column; justify-content:flex-end; min-height:104px; margin-top:12px; padding:12px 24px; background:var(--board); color:#b9c7ae; }
    .uw-meet .board li{ display:flex; align-items:baseline; gap:16px; font-size:24px; line-height:40px; transition:color var(--out); }
    .uw-meet .board .on{ color:#fff; transition-duration:var(--in); }
    .uw-meet .board b{ flex:none; width:80px; font-size:14px; }
    .uw-meet .board u{ text-underline-offset:6px; text-decoration-thickness:2px; }
    .uw-meet .board li:last-child{ animation:uw-meet-write .25s ease-out; }
    @keyframes uw-meet-write{ from{ opacity:0; transform:translateY(8px); } }
    /* 1人に1本の線。右はしが「いま」で、20秒前までを流す */
    .uw-meet .tracks li{ display:grid; grid-template-columns:var(--who) minmax(0, 1fr); height:42px; border-bottom:1px solid var(--line); }
    .uw-meet .who{ display:flex; align-items:center; justify-content:space-between; gap:8px; padding:0 12px 0 8px; font-size:16px; transition:background var(--out) ease-out; }
    .uw-meet .talk .who{ background:var(--speak); transition-duration:var(--in); }
    .uw-meet .who span{ font-size:13px; white-space:nowrap; }
    .uw-meet .up .who span{ padding:0 8px; background:var(--ink); color:#fff; line-height:24px; }
    .uw-meet .tracks svg{ display:block; width:100%; height:100%; overflow:hidden; fill:none; }
    .uw-meet .flow{ transform:translateX(calc(var(--k) * -1px)); transition:transform .1s linear; }
    .uw-meet .bands path{ stroke:var(--pale); stroke-width:40; transition:stroke var(--out) ease-out; }
    .uw-meet .bands .now{ stroke:var(--speak); }
    .uw-meet .wave{ stroke:var(--ink); stroke-width:1.5; stroke-linejoin:round; vector-effect:non-scaling-stroke; }
    .uw-meet .axis{ display:grid; grid-template-columns:var(--who) 1fr auto; font-size:12px; line-height:20px; color:var(--sub); }
    .uw-meet .axis b{ font-weight:400; } .uw-meet .axis .near{ display:none; }
    .uw-meet .axis .stay{ justify-self:start; min-width:0; min-height:44px; gap:8px; padding:0 8px; border:0; font-size:14px; font-weight:400; }
    .uw-meet .axis .stay svg{ width:14px; height:14px; fill:currentColor; stroke:none; }
    .uw-meet .stay .go, .uw-meet .still .two{ display:none; } .uw-meet .still .go{ display:block; }
    .uw-meet .ctrl{ display:flex; flex-wrap:wrap; align-items:center; gap:12px; margin-top:4px; }
    .uw-meet button{ display:flex; align-items:center; justify-content:center; gap:8px; min-width:168px; min-height:48px; padding:0 16px; border:2px solid var(--ink); border-radius:4px; background:#fff; font-size:16px; font-weight:700; white-space:nowrap; cursor:pointer; }
    .uw-meet button:hover{ background:var(--pale); }
    .uw-meet button.set{ background:var(--ink); color:#fff; }
    .uw-meet button.set:hover{ background:#38462f; }
    .uw-meet button svg{ width:24px; height:24px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
    .uw-meet .cut{ display:none; }
    .uw-meet .mic.set .cut{ display:block; }
    .uw-meet .mic.look{ box-shadow:0 0 0 4px var(--speak); }
    .uw-meet button:focus-visible{ outline:3px solid var(--focus); outline-offset:3px; }
    .uw-meet .tell{ flex:1 1 240px; min-height:27px; font-size:15px; line-height:1.6; }
    .uw-meet .tell.warn{ color:#a03f00; font-weight:700; }
    @container (max-width:640px){
      .uw-meet .page{ --who:92px; padding:16px 16px 20px; }
      .uw-meet .board{ min-height:140px; margin-inline:-16px; padding:12px 16px; }
      .uw-meet .board li{ display:block; margin-top:4px; font-size:17px; line-height:24px; }
      .uw-meet .board b{ display:block; width:auto; font-size:12px; line-height:18px; }
      .uw-meet .tracks li{ height:44px; } .uw-meet .wave{ stroke-width:1.25; }
      /* せまい画面では、右半分の10秒だけを見せる。20秒を入れると、声の波がつぶれて黒いかたまりに見える */
      .uw-meet .tracks svg{ width:200%; margin-left:-100%; clip-path:inset(0 0 0 50%); }
      .uw-meet .axis b{ display:none; } .uw-meet .axis .near{ display:inline; }
      .uw-meet .axis .stay{ gap:4px; padding:0 4px; font-size:13px; } .uw-meet .axis .stay svg{ width:12px; height:12px; }
      /* 名前の下に、ようすを書く。横に並べると「オルガ 通信が弱い」がつまる */
      .uw-meet .who{ flex-direction:column; align-items:flex-start; justify-content:center; gap:0; padding:0 4px; font-size:15px; line-height:20px; }
      .uw-meet .who span{ font-size:12px; line-height:16px; } .uw-meet .who span:empty{ display:none; }
      .uw-meet .up .who span{ padding:0 4px; line-height:18px; }
      .uw-meet .ctrl{ display:grid; grid-template-columns:7fr 6fr; gap:8px; }
      .uw-meet button{ min-width:0; padding:0 4px; gap:4px; font-size:14px; }
      .uw-meet button svg{ width:20px; height:20px; }
      .uw-meet .tell{ grid-column:1 / -1; min-height:48px; }
    }
    @media (prefers-reduced-motion:reduce){ .uw-meet :is(.who, .flow, .board li, .bands path){ transition:none; animation:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), page = $('.page'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const ON = .5, ON_FOR = 2, OFF = .3, OFF_FOR = 9;        // 付ける大きさと長さ、止める大きさと長さ（長さは0.1秒がいくつか）
    const SPAN = 200;                                         // 線に出す長さ（0.1秒が200個で、20秒）
    const PEOPLE = ['マリア先生', '小林', 'ハン', 'オルガ', '田口', 'わたし'], ME = 'わたし';
    // 見本の授業（30秒でくり返す）：[だれ, 始まり, 終わり, 言ったこと]。言ったことの無い短い音は、せき
    const TALK = [
      ['マリア先生', .5, 5, '¿Qué <u>comiste</u> ayer por la noche?'], ['ハン', 6, 9.6, '<u>Comí</u> sopa de miso y arroz.'], ['オルガ', 7.4, 7.5, ''],
      ['マリア先生', 10.4, 14, 'Muy bien. ¿Y tú, Kobayashi?'], ['小林', 13, 17, 'Yo <u>comí</u> curry con mi familia.'],
      ['わたし', 18.4, 22.6, 'Yo <u>comí</u> pescado.'], ['マリア先生', 23.6, 27, '¡Qué rico! Vamos a la página diez.'],
    ];
    const now = (who, t) => TALK.find((x) => x[0] === who && t >= x[1] && t < x[2]);
    // 声の大きさ（0〜1）。本物では、Web Audio の AnalyserNode で測った値を使う。言葉の切れ目では小さくなる
    const level = (who, t) => { const s = now(who, t); return !s ? .06 : (t - s[1]) % 1.3 > 1 ? .1 : .62 + .38 * Math.abs(Math.sin(t * 8 + who.length)); };
    const list = PEOPLE.map((name) => {
      const el = document.createElement('li');
      el.innerHTML = `<p class="who"><b>${name}</b><span></span></p><svg viewBox="0 0 ${SPAN} 40" preserveAspectRatio="none" aria-hidden="true"><g class="flow"><g class="bands"></g><path class="wave"/></g></svg>`;
      $('.tracks').append(el);
      return { name, el, bands:el.querySelector('.bands'), wave:el.querySelector('.wave'), v:[], run:0, talk:false, lit:false };
    });
    let t = 0, k = 0, mic = true, hands = [], warn = 0, said = [], onBoard, stay = false;     // 授業の時刻（秒）、始めからの数（0.1秒ごと）。stay は、線を止めているか

    function step(){                                                    // 0.1秒ぶん進める
      t = Math.round(t * 10 + 1) / 10 % 30; k++;
      for (const p of list){
        const v = level(p.name, t);
        p.run = (p.talk ? v < OFF : v > ON) ? p.run + 1 : 0;           // 帯がある時は「静か」、無い時は「大きい」を数える
        if (p.run >= (p.talk ? OFF_FOR : ON_FOR)){ p.talk = !p.talk; p.run = 0; }
        const lit = p.talk && (p.name !== ME || mic), last = p.bands.lastChild;
        if (lit && !p.lit){
          if (p.name === ME) hands = hands.filter((n) => n !== ME);    // 話し始めた時に、手をおろす。話している間にあげた手は、次に話し始めるまで残す
          p.from = k; p.bands.insertAdjacentHTML('beforeend', '<path class="now"/>');
          const s = now(p.name, t); if (s && s[3]) said = [...said, s].slice(-2);
        }
        if (!lit && p.lit){ last.classList.remove('now'); last.end = k; }
        if (lit) p.bands.lastChild.setAttribute('d', `M${SPAN + p.from} 20H${SPAN + k}`);
        while (!stay && p.bands.firstChild && k - p.bands.firstChild.end > SPAN + 12) p.bands.firstChild.remove();
        p.lit = lit;
        p.weak = p.name === 'オルガ' && t > 13 && t < 21;
        p.v.push(p.weak && t % 1 > .4 ? null : v); if (p.v.length > SPAN + 12) p.v.shift();      // 通信が弱い間は、線がとぎれる
      }
      const me = list.at(-1);
      warn = mic ? 0 : me.talk ? 30 : Math.max(0, warn - 1);           // 話し終えても3秒は知らせを残す
      if (t === 7 && !hands.includes('田口')) hands.push('田口');
      if (t === 25) hands = hands.filter((n) => n !== '田口');
    }
    const put = (q, s) => { const e = typeof q === 'string' ? $(q) : q; if (e.innerHTML !== s) e.innerHTML = s; };   // 変わった時だけ書く（読み上げをくり返さない）
    function draw(){
      if (!stay) page.style.setProperty('--k', calm ? k - k % 10 : k);  // 動きを減らす設定では、線を1秒ごとに進める。止めている間も、名前の色・黒板・知らせは動く
      list.forEach((p) => {
        const n = hands.indexOf(p.name) + 1; let pen = 'M', d = '';
        p.v.forEach((v, i) => { if (v === null) pen = 'M'; else { d += `${pen}${SPAN + k - p.v.length + 1 + i} ${(36 - v * 30).toFixed(1)}`; pen = 'L'; } });
        if (!stay) p.wave.setAttribute('d', d);
        p.el.classList.toggle('talk', p.lit); p.el.classList.toggle('up', n > 0);
        put(p.el.querySelector('.who span'), n ? `手をあげた ${n}` : p.weak ? '通信が弱い' : p.name === ME && !mic ? 'マイク切' : p.lit ? '話しています' : '');
      });
      if (onBoard !== said){ onBoard = said; $('.board').innerHTML = said.map((s) => `<li><b>${s[0]}</b><span lang="es">${s[3]}</span></li>`).join(''); }
      [...$('.board').children].forEach((e, i) => { const p = list.find((x) => x.name === said[i][0]); e.className = p.lit && said.findLast((x) => x[0] === p.name) === said[i] ? 'on' : ''; });
      const up = hands.indexOf(ME) + 1;
      $('.mic').classList.toggle('set', !mic); put('.mic span', mic ? 'マイクを切る' : 'マイクを入れる'); $('.mic').classList.toggle('look', warn > 0);
      $('.hand').classList.toggle('set', up > 0); put('.hand span', up ? '手をおろす' : '手をあげる');
      $('.tell').classList.toggle('warn', warn > 0);
      put('.tell', warn > 0 ? 'マイクが切れています。いまの声は、みんなに届いていません。' : up ? `手をあげました。あなたは${up}番目です。` + (list.at(-1).lit ? '話し終えた後も、あげたままにします。' : '') : '');
    }
    const jump = (to) => { t = (to + 10) % 30; for (let i = 0; i < SPAN; i++) step(); };       // 見本：20秒前から進めて、線を埋めておく（本物では要らない）
    $('.mic').addEventListener('click', () => { mic = !mic; warn = 0; draw(); });
    $('.hand').addEventListener('click', () => { hands = hands.includes(ME) ? hands.filter((n) => n !== ME) : [...hands, ME]; draw(); });
    $('.stay').addEventListener('click', () => { stay = !stay; $('.stay').classList.toggle('still', stay); $('.stay span').textContent = stay ? '線を動かす' : '線を止める'; $('.end').textContent = stay ? '止めた時' : 'いま'; draw(); });
    const timer = setInterval(() => { if (root.dataset.t){ jump(+root.dataset.t); delete root.dataset.t; } else step(); draw(); }, 100);
    jump(0); draw();
    return () => clearInterval(timer);
  },
  states:[
    { t:'話している', note:'言葉の切れ目で声の線がくぼんでも、帯は切れません。', do:async (u) => { u.root.dataset.t = 3; await u.wait(500); } },
    { t:'2人が重なった', note:'返事が重なる時は、2人とも色が付きます。先に話した人の帯は、声が止まって0.9秒後に終わります。', do:async (u) => { u.root.dataset.t = 13.2; await u.wait(500); } },
    { t:'マイクを切ったまま話した', note:'声を拾った時だけ、「マイクを入れる」ボタンの横で知らせます。線は動きますが、帯は付きません。', do:async (u) => { u.click('.mic'); u.root.dataset.t = 19.4; await u.wait(500); } },
    { t:'手をあげた', note:'先にあげた田口さんが1番、自分が2番。次に話し始めた時に、自動でおります。', do:async (u) => { u.root.dataset.t = 8; await u.wait(300); u.click('.hand'); await u.wait(200); } },
    { t:'通信が弱い人がいる', note:'オルガさんの線がとぎれ、名前のそばに文でも出します。', do:async (u) => { u.root.dataset.t = 16.4; await u.wait(500); } },
    { t:'だれも話していない', note:'色は全部消えます。黒板には、最後のやりとりが残ります。', do:async (u) => { u.root.dataset.t = 28.4; await u.wait(500); } },
  ],
  from:[['motion-signals/ui', '鳴りすぎない知らせの、幅決め', '付ける線と止める線を分けて、点いたり消えたりを防ぐ'], ['motion-signals/meter', '地震計：動かない針が、ゆれを描く', '右はしで書き、できた線を左へ流して残す']],
  recipe:[['帯を付ける', '声の大きさが0.5をこえて、0.2秒続いた時（せきでは付かない）'], ['帯を止める', '0.3より小さい時が、0.9秒続いた時'], ['線の流れ', '20秒分。0.1秒ごとに、1つ分を0.1秒かけて左へ送る'], ['せまい画面', '線は10秒分。波がつぶれない長さにする'], ['線を止める', '止めるのは線だけ。名前の色・黒板・知らせは、そのまま動く'], ['名前の色', '付く時0.12秒、消える時0.45秒'], ['マイク切の知らせ', '話している間と、話し終えて3秒'], ['色', '話している人と知らせ #f07a1a／黒板 #34432d／終わった帯 #dbe4d2']],
  reduce:'線はなめらかに流さず、1秒ごとに進めます。名前の色と、黒板の文は、すぐ切りかえます。',
  prompt:`オンライン会議の参加者の一覧を作ってください。HTML・CSS・JavaScriptだけで作ります。顔の丸や枠は並べず、1人に1本の線を引いて、だれがいつ話したかを見せます。
【場面】スペイン語教室の授業。上に黒板（#34432d）を置き、最新のやりとり2つを、名前と文で書く。下に6人の行。左に名前とようす、右に20秒分の線。右はしが「いま」で、左へ流れる。声の大きさは作り物で動かす。
【線と帯】声の大きさ（0〜1）を0.1秒ごとに調べ、細い線で描く。0.5をこえる時が0.2秒続いたら、後ろに橙（#f07a1a）の帯を付けて伸ばす。0.3より小さい時が0.9秒続いたら止め、うすい緑（#dbe4d2）に変える。話している間は、名前の所も橙にし「話しています」と書く。
【マイク】切ったまま話したら、帯は付けず、ボタンを橙で囲み、横に「マイクが切れています。いまの声は、みんなに届いていません。」と出す。話し終えて3秒で消す。
【手をあげる】あげた順に「手をあげた 1」「手をあげた 2」と付け、話し始めた時に自動でおろす。話している間にあげた手は、次に話し始めるまで残す。
【状態】話している／2人が重なった／マイク切で話した／手をあげた／通信が弱い（線がとぎれる）／だれも話していない。
【使いやすさ】ボタンの字は「マイクを切る」「マイクを入れる」と、押すと起きることを書く。知らせだけを role="status" にする。「線を止める」ボタンも置く。スマホでは線を10秒分にする。
【動きを減らす設定】線は1秒ごとに進める。`,
});

IT.volume = US.item({
  cls:'uw-vol', name:'音量の調節と消音', en:'Volume and mute', tags:['音量', 'スライダー', '消音', '再生'],
  desc:'町のラジオ局の、聴くための画面です。消音を押すと、<b>つまみは前の値に残ったまま、棒の色だけが右から順に抜けます。</b>「8だったのを、いま消している」が見えるので、解いた時に急に鳴って驚きません。消音中につまみを動かすと、その音量で鳴り始めます。0まで下げてから解いた時も、下げる前の音量へ戻ります。見本は音を鳴らしません。',
  html:`
    <section class="page">
      <div class="show">
        <p class="on">ラジオ汐見<span></span></p>
        <h3>夕方の便り</h3>
        <p class="who">16:00〜18:00　話し手 瀬戸なぎさ</p>
        <p class="song">いまの曲　葉山ノート「坂と自転車」</p>
        <div class="listen">
          <button type="button" class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="tri" d="M7 4l13 8-13 8z"/><path class="sq" d="M5 5h14v14H5z"/></svg><span></span></button>
          <p class="msg" role="status"></p>
        </div>
        <dl class="next"><dt>このあと</dt><dd>18:00　汐見の海の天気</dd><dd>18:10　夜の音楽室</dd></dl>
      </div>
      <div class="vol">
        <div class="cap"><label for="uw-vol-range">音量</label><output for="uw-vol-range"></output></div>
        <div class="slide">
          <div class="bars" aria-hidden="true"></div>
          <input type="range" id="uw-vol-range" min="0" max="20" step="1" value="8">
        </div>
        <button type="button" class="mute" aria-pressed="false" aria-keyshortcuts="m"><svg viewBox="0 0 28 24" aria-hidden="true"><path class="box" d="M3 9h4l6-5v16l-6-5H3z"/><path class="w1" d="M17 9q2 3 0 6"/><path class="w2" d="M20 6q4 6 0 12"/><path class="x" d="M17 9l7 6M24 9l-7 6"/></svg><span>消音</span><small aria-hidden="true">Mキー</small></button>
        <p class="tell"></p>
      </div>
    </section>`,
  css:`
    .uw-vol{
      --sky:#cfe4ec;         /* 地 */
      --ink:#0d2a3e;         /* 字と、鳴っている棒 */
      --go:#c2331f;          /* 聴くボタンだけに使う */
      --off:#a9c6d1;         /* 鳴っていない棒 */
      --step:12ms;           /* 棒1本ごとのずれ。20本でも0.24秒 */
      --focus:#c2331f;
      color:var(--ink); background:var(--sky);
    }
    .uw-vol .page{ display:grid; grid-template-columns:minmax(0, 1fr) 360px; }
    .uw-vol :is(h3, p){ margin:0; text-wrap:pretty; }
    .uw-vol .show{ display:flex; flex-direction:column; padding:32px 40px 28px; }
    .uw-vol .on{ display:flex; align-items:center; gap:16px; font-size:15px; font-weight:700; }
    .uw-vol .on span{ font-weight:400; }
    .uw-vol h3{ margin-top:20px; font-size:48px; font-weight:800; line-height:1.25; letter-spacing:.02em; }
    .uw-vol .who{ margin-top:8px; font-size:16px; font-variant-numeric:tabular-nums; }
    .uw-vol .song{ font-size:16px; }
    .uw-vol .listen{ display:flex; align-items:center; gap:20px; min-height:84px; margin:16px 0; }
    .uw-vol .next{ display:grid; grid-template-columns:auto 1fr; gap:0 20px; margin:auto 0 0; padding-top:12px; border-top:1px solid var(--ink); font-size:15px; line-height:1.8; font-variant-numeric:tabular-nums; }
    .uw-vol .next dt{ grid-row:1 / 3; font-weight:700; } .uw-vol .next dd{ grid-column:2; margin:0; }
    .uw-vol .play{ display:flex; align-items:center; justify-content:center; gap:12px; flex:none; width:148px; height:60px; border:0; border-radius:8px; background:var(--go); color:#fff; font-size:18px; font-weight:700; cursor:pointer; }
    .uw-vol .play:hover{ background:#a02715; }
    .uw-vol .play svg{ width:22px; height:22px; fill:currentColor; }
    .uw-vol .play .sq, .uw-vol .playing .play .tri, .uw-vol .joining .play .tri{ display:none; }
    .uw-vol :is(.playing, .joining) .play .sq{ display:block; }
    .uw-vol .msg{ font-size:15px; line-height:1.6; }
    .uw-vol .vol{ display:flex; flex-direction:column; padding:32px 32px 28px; background:#fff; }
    .uw-vol .cap{ display:flex; align-items:baseline; justify-content:space-between; }
    .uw-vol .cap label{ font-size:16px; font-weight:700; }
    .uw-vol output{ font-size:40px; font-weight:800; line-height:1.1; font-variant-numeric:tabular-nums; }
    .uw-vol .slide{ position:relative; margin:20px 0 16px; }
    /* 棒は20本。右へ行くほど高い。鳴っている棒だけ、下から色が入る */
    .uw-vol .bars{ display:flex; align-items:flex-end; gap:4px; height:72px; margin:0 12px; }
    .uw-vol .bars i{ position:relative; flex:1; height:calc(12% + var(--i) * 4.4%); background:var(--off); overflow:hidden; }
    .uw-vol .bars i::after{ content:""; position:absolute; inset:0; background:var(--ink); transform:scaleY(0); transform-origin:bottom; transition:transform .12s ease-out; }
    .uw-vol .bars i.on::after{ transform:none; }
    /* 消音を押した時だけ、1本ずつずらす：消す時は右から、戻す時は左から */
    .uw-vol .wave .bars i::after{ transition-delay:calc(var(--i) * var(--step)); }
    .uw-vol .wave.off .bars i::after{ transition-delay:calc((var(--top) - var(--i)) * var(--step)); }   /* --top は、いま鳴っているいちばん右の棒 */
    .uw-vol input{ display:block; width:100%; height:44px; margin:0; appearance:none; -webkit-appearance:none; background:linear-gradient(var(--ink), var(--ink)) center / calc(100% - 24px) 2px no-repeat; cursor:pointer; outline:none; }
    .uw-vol input::-webkit-slider-thumb{ -webkit-appearance:none; width:24px; height:24px; border:4px solid var(--ink); border-radius:50%; background:var(--ink); }
    .uw-vol input::-moz-range-thumb{ box-sizing:border-box; width:24px; height:24px; border:4px solid var(--ink); border-radius:50%; background:var(--ink); }
    .uw-vol .off input::-webkit-slider-thumb{ background:#fff; }
    .uw-vol .off input::-moz-range-thumb{ background:#fff; }
    .uw-vol .slide:has(input:focus-visible){ outline:3px solid var(--focus); outline-offset:4px; }
    .uw-vol .slide input:focus-visible{ outline:none !important; }      /* 枠は、棒とつまみをまとめて1つだけ */
    .uw-vol .mute{ position:relative; display:flex; align-items:center; justify-content:center; gap:12px; min-height:52px; border:2px solid var(--ink); border-radius:8px; background:#fff; font-size:16px; font-weight:700; cursor:pointer; }
    .uw-vol .mute svg{ width:28px; height:24px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
    .uw-vol .mute small{ position:absolute; right:16px; font-size:13px; font-weight:400; opacity:0; }
    .uw-vol .page:focus-within .mute small{ opacity:1; }      /* M キーが効くのは、この部品のどこかを選んでいる間だけ。印も、その間だけ出す */
    .uw-vol .mute .box{ fill:currentColor; }
    .uw-vol .mute .x, .uw-vol .off .mute :is(.w1, .w2), .uw-vol .low .mute .w2{ display:none; }
    .uw-vol .off .mute .x{ display:block; }
    .uw-vol .off .mute{ background:var(--ink); color:#fff; }
    .uw-vol button:focus-visible{ outline:3px solid var(--focus); outline-offset:3px; }
    .uw-vol .play:focus-visible{ outline-color:var(--ink); }
    .uw-vol .tell{ min-height:48px; margin-top:12px; font-size:14px; line-height:1.7; }
    @container (min-width:600px) and (max-width:800px){
      .uw-vol .page{ grid-template-columns:minmax(0, 1fr) 288px; }
      .uw-vol .show{ padding:28px 24px; }
      .uw-vol h3{ margin-top:16px; font-size:36px; }
      .uw-vol .vol{ padding:28px 24px 20px; }
    }
    @container (max-width:599px){
      .uw-vol .page{ grid-template-columns:minmax(0, 1fr); }
      .uw-vol .show{ padding:20px 16px 16px; }
      .uw-vol h3{ margin-top:12px; font-size:32px; }
      .uw-vol .next{ margin-top:16px; gap:0 12px; font-size:14px; }
      .uw-vol .listen{ flex-wrap:wrap; gap:8px 20px; margin-top:12px; }
      .uw-vol .fail .listen{ margin-top:20px; min-height:0; }
      .uw-vol .fail .msg{ flex-basis:100%; }
      .uw-vol .vol{ padding:20px 16px 16px; }
    }
    @media (prefers-reduced-motion:reduce){ .uw-vol .bars i::after{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), page = $('.page'), vol = $('.vol'), range = $('input'), mute = $('.mute'), play = $('.play');
    // 放送につなぐ所。本物では audio.play() を待つ（見本は1秒待つだけ。data-net="off" の時は失敗させる）
    const join = () => new Promise((ok, no) => setTimeout(() => root.dataset.net === 'off' ? no() : ok(), 1000));
    const MAX = 20;
    for (let i = 1; i <= MAX; i++) $('.bars').insertAdjacentHTML('beforeend', `<i style="--i:${i}"></i>`);
    const bars = [...root.querySelectorAll('.bars i')];
    let muted = false, before = +range.value, keep = 0, state = 'stop', alive = true, turn = 0, last = -1e9;

    function draw(){
      const v = +range.value, off = muted || v === 0;
      vol.style.setProperty('--top', v); vol.classList.toggle('off', off); vol.classList.toggle('low', v <= 8);
      bars.forEach((b, i) => b.classList.toggle('on', !off && i < v));
      $('output').textContent = off ? '0' : v;
      range.setAttribute('aria-valuetext', off ? (v ? `消音中。解くと${v}` : '0。音は出ていません') : `${v}／${MAX}`);
      mute.setAttribute('aria-pressed', String(off));
      $('.tell').textContent = off ? `解くと、${v || before}に戻ります。` + (state === 'play' ? '放送は続いています。' : '') : v >= 17 ? '大きな音です。ヘッドホンでは、下げて聴いてください。' : '';
      // 本物では、ここで audio.volume = off ? 0 : (v / MAX) ** 2。2乗すると、小さい音の側を細かく調節できる
    }
    function toggle(){
      const off = muted || +range.value === 0;
      if (off && +range.value === 0) range.value = before;
      muted = !off; vol.classList.add('wave'); draw();
    }
    range.addEventListener('input', () => {
      muted = false; vol.classList.remove('wave'); draw();
      clearTimeout(keep); keep = setTimeout(() => { if (+range.value) before = +range.value; }, 1000);   // 下げていく途中の値は覚えない
    });
    mute.addEventListener('click', toggle);
    // M キー。ページ全体で受けると、ほかの欄に字を打つ時にも消音してしまうので、この部品の中だけで受ける
    root.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'm' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) toggle(); });

    function show(s){
      state = s; page.classList.toggle('playing', s === 'play'); page.classList.toggle('joining', s === 'join'); page.classList.toggle('fail', s === 'fail');
      play.querySelector('span').textContent = { stop:'聴く', join:'止める', play:'止める', fail:'つなぎ直す' }[s];
      $('.on span').textContent = s === 'play' ? '放送中・17:20' : '17:20';
      $('.msg').textContent = { stop:'', join:'つないでいます', play:'', fail:'放送につながりません。電波の強い所で、もう一度つないでください。' }[s];
      draw();                                          // 消音の下の文は、放送が続いているかどうかで変わる
    }
    play.addEventListener('click', async (e) => {
      const now = performance.now(), twice = e.isTrusted && now - last < 500; last = now;
      if (twice) return;                               // 役目が「止める」に変わった直後の一押しは受けない（ダブルクリックで、つないですぐ止まらないように）
      const me = ++turn;
      if (state === 'join' || state === 'play') return show('stop');
      show('join');
      let ok = true; try{ await join(); }catch(e){ ok = false; }
      if (alive && me === turn) show(ok ? 'play' : 'fail');
    });
    show('stop');
    return () => { alive = false; clearTimeout(keep); };
  },
  states:[
    { t:'聴いている', note:'つまみは矢印キーで1つずつ、PageUp・PageDown で大きく動きます。この見本のどこかを選んでいる間は、M キーでも消音できます（その間だけ、ボタンに「Mキー」と出ます）。', do:async (u) => { u.click('.play'); await u.wait(1050); } },
    { t:'消音', note:'棒の色が右から抜けます。つまみは8の所に、白抜きで残ります。', do:async (u) => { u.click('.play'); await u.wait(1050); u.click('.mute'); } },
    { t:'消音を解いた', note:'左から色が戻り、前と同じ8で止まります。', do:async (u) => { u.click('.play'); await u.wait(1050); u.click('.mute'); await u.wait(700); u.click('.mute'); } },
    { t:'いちばん大きい', note:'17から上は、注意の文を出します。', do:async (u) => { u.click('.play'); await u.wait(1050); u.set('input', 20); } },
    { t:'0まで下げた', note:'消音と同じ扱いです。消音を解くと、下げる前の8に戻ります。', do:async (u) => { u.click('.play'); await u.wait(1050); for (const v of [6, 4, 2, 1, 0]){ u.set('input', v); await u.wait(60); } } },
    { t:'つないでいる', note:'押してすぐ「止める」に変わるので、待つのをやめられます。', do:async (u) => { u.click('.play'); } },
    { t:'つながらない', note:'理由と、次にすることを出します。ボタンは「つなぎ直す」に変わります。', do:async (u) => { u.root.dataset.net = 'off'; u.click('.play'); await u.wait(1050); u.root.dataset.net = 'on'; } },
  ],
  from:[['motion-signals/sound', 'ホールの響き：1回の拍手が、折れて重なる', '幕を下ろすと、並んだ棒が後ろから順に消える']],
  recipe:[['Mキー', 'この部品の中を選んでいる間だけ効く。ボタンの印も、その間だけ出す'], ['目もり', '0〜20。棒も20本で、高さは16〜100%'], ['消音の動き', '1本0.12秒。12ミリ秒ずつずらし、8なら0.2秒、20でも0.36秒。消す時は鳴っている右はしから、戻す時は左から'], ['つまみを動かした時', 'ずらさず、すぐ0.12秒で変える'], ['覚えておく音量', '0でなく、1秒より長くそのままだった、最後の音量'], ['実際の音の大きさ', '（目もり÷20）の2乗を audio.volume に渡す'], ['色', '地 #cfe4ec／字と棒 #0d2a3e／聴くボタン #c2331f']],
  reduce:'棒はずらさず、まとめて切りかえます。つまみが残ること、数と文は同じです。',
  prompt:`音量の調節と消音の部品を作ってください。HTML・CSS・JavaScriptだけで作ります。
【場面】町のラジオ局の聴く画面。水色の地（#cfe4ec）に番組名を大きく出し、その下に「聴く」とこのあとの番組、右の白い所に音量を置く。赤（#c2331f）は「聴く」ボタンだけに使う。
【音量】0〜20の本物の input type="range"。上に高さの違う棒を20本並べ、いまの値までを紺で塗る。数字も大きく出す。
【消音】ボタンかMキーで切りかえる。Mキーは、この部品の中を選んでいる間だけ効かせ、その間だけボタンに「Mキー」と出す。棒の色が、鳴っている右はしから1本12ミリ秒ずつずれて抜け、つまみは前の値に白抜きで残る。「解くと、8に戻ります」と書き、聴いている時だけ「放送は続いています」を足す。解くと左から色が戻る。
【決まり】消音中につまみを動かしたら、消音を解いてその音量にする。0まで下げた時も消音と同じ扱いにし、解いたら下げる前の音量（1秒より長くそのままだった、0でない値）へ戻す。17以上では、ヘッドホンの注意を出す。
【状態】聴いている／消音／最大／0／つないでいる／つながらない（「つなぎ直す」）。
【使いやすさ】aria-valuetext に「消音中。解くと8」を入れる。消音のボタンは aria-pressed を付ける。
【動きを減らす設定】棒をずらさず、まとめて切りかえる。`,
});

IT.pass = US.item({
  cls:'uw-pass', name:'新しいパスワードの強さの目もり', en:'Password strength meter', tags:['パスワード', 'フォーム', '目もり', '見せる・かくす'],
  desc:'図書館の利用者が、パスワードを決め直す画面です。1文字入れるたびに、目もりにますが1つ並び、針を右へ押します。<b>「1234」のような並びや、同じ言葉のくり返しは、その場で左へつぶれ、針も押し戻されます。</b>字を足しても進まない時と、ちがう言葉を足して進む時のちがいが、動きで分かります。しまのますは、縮んだ所です。「あと何文字で変えられるか」は、いつも文でも出します。記号や大文字を混ぜる決まりは付けません。',
  html:`
    <section class="page">
      <p class="place">月岡市立図書館　利用者のページ</p>
      <form class="form" novalidate>
        <h3>新しいパスワードを決める</h3>
        <p class="past"><span>いまのパスワードは、</span><span>前の画面で確かめました。</span></p>
        <label class="lab" for="uw-pass-id">利用者番号</label>
        <input class="who" id="uw-pass-id" name="username" autocomplete="username" value="2041-7736" readonly>
        <label class="lab" for="uw-pass-new">新しいパスワード</label>
        <div class="row">
          <input class="new" id="uw-pass-new" type="password" name="new-password" autocomplete="new-password" aria-describedby="uw-pass-say" autocapitalize="off" spellcheck="false">
          <button type="button" class="eye" aria-pressed="false">見せる</button>
        </div>
        <div class="scale" aria-hidden="true">
          <div class="tiles"></div><i class="needle"></i>
          <span class="z0">弱い<b>0〜14文字</b></span><span class="z1">ふつう<b>15〜19</b></span><span class="z2">強い<b>20〜</b></span>
        </div>
        <p class="say" id="uw-pass-say"></p>
        <p class="why"></p>
        <button type="submit" class="go">このパスワードに変える</button>
        <p class="fail" role="alert"></p>
        <p class="sr" role="status"></p>
      </form>
      <div class="done" hidden>
        <h3 tabindex="-1">パスワードを変えました</h3>
        <p>ほかの端末では、次に開いた時にもう一度ログインします。予約した本や借りている本は、そのまま残っています。</p>
        <button type="button">別のパスワードに変え直す</button>
      </div>
      <aside class="tips">
        <h4>覚えやすくて強い作り方</h4>
        <p>関係のない言葉を3つか4つ、続けて書きます。場所・食べ物・色・動きから1つずつ選ぶと、作りやすくなります。</p>
        <p>ほかのサイトで使っている物は、ここでは使わないでください。</p>
      </aside>
    </section>`,
  css:`
    .uw-pass{
      --main:#17509c;        /* ボタンと、足りている時の色 */
      --ink:#111; --sub:#4d4d4d; --rule:#b9bec6; --pale:#eef2f8; --bad:#b3190f; --focus:#c25b00;
      /* 5%だけ行き過ぎて、2回ゆれて止まる針 */
      --settle:.5s linear(0, .24 7%, .72 17%, 1 26%, 1.05 34%, 1.035 42%, .99 56%, .988 64%, 1.002 80%, 1);
      color:var(--ink); background:#fff; font-size:17px;
    }
    .uw-pass .page{ display:grid; grid-template-columns:minmax(0, 1fr) 264px; column-gap:56px; padding:0 40px 36px; }
    .uw-pass :is(h3, h4, p){ margin:0; text-wrap:pretty; }
    .uw-pass .place{ grid-column:1 / -1; margin:0 -40px; padding:12px 40px; border-bottom:4px solid var(--main); font-size:15px; font-weight:700; }
    .uw-pass .done{ min-height:280px; }
    .uw-pass .done:not([hidden]) + .tips{ display:none; }
    .uw-pass .tips{ align-self:start; margin-top:32px; padding:20px; background:var(--pale); font-size:15px; line-height:1.75; }
    .uw-pass .page aside.tips h4{ font-size:16px; font-weight:700; line-height:1.5; }
    .uw-pass .tips p{ margin-top:8px; }
    .uw-pass h3{ padding:24px 0 8px; font-size:28px; line-height:1.4; }
    .uw-pass .done h3:focus-visible{ outline:none !important; }   /* 読み上げのために焦点を移すだけなので、枠は出さない */
    .uw-pass .past{ font-size:15px; color:var(--sub); } .uw-pass .past span{ display:inline-block; }
    .uw-pass .lab{ display:block; margin-top:8px; font-weight:700; line-height:1.6; }
    .uw-pass .who{ width:100%; height:44px; padding:0; border:0; background:none; color:var(--sub); font-size:17px; font-variant-numeric:tabular-nums; }
    .uw-pass .row{ display:flex; margin-top:4px; }
    .uw-pass .new{ flex:1; min-width:0; height:52px; padding:0 12px; border:2px solid var(--ink); border-radius:0; background:#fff; font-size:19px; }
    .uw-pass .new::-ms-reveal{ display:none; }      /* Edge が欄の中に出す、標準の目の印。右の「見せる」と2つ並ぶので消す */
    .uw-pass .eye{ width:96px; border:2px solid var(--ink); border-left:0; background:var(--pale); font-size:16px; font-weight:700; cursor:pointer; }
    .uw-pass .new[aria-invalid=true]{ border-color:var(--bad); box-shadow:inset 0 0 0 1px var(--bad); }
    /* 目もり：左はしが0文字、右はしが24文字。15と20に線を引く */
    .uw-pass .scale{ position:relative; height:74px; margin-top:20px; }
    /* ます：強さ1文字ぶんが1つ。まだの所は、うすい灰色の目だけを見せる */
    .uw-pass .tiles{ position:absolute; inset:6px 0 auto; height:22px; display:flex; overflow:hidden; color:var(--sub); background:linear-gradient(90deg, #fff 0 2px, transparent 0) 0 / calc(100% / 24) 100% #dde1e8; }
    .uw-pass .enough .tiles{ color:var(--main); }
    .uw-pass .tiles i{ flex:none; width:calc(100% / 24); height:100%; border-left:2px solid #fff; background:currentColor; transition:background-color .15s; }
    /* 縮んだ所：何文字も入れたのに、1文字ぶんにしかならないます。下の文の印も、同じしま */
    .uw-pass :is(.tiles .packed, .mark){ background:repeating-linear-gradient(135deg, currentColor 0 2px, #fff 2px 5px); box-shadow:inset 0 0 0 2px currentColor; }
    .uw-pass .mark{ display:inline-block; width:18px; height:14px; margin-right:4px; vertical-align:-1px; }
    .uw-pass .needle{ position:absolute; left:calc(var(--at, 0) * 100%); top:0; width:4px; height:34px; margin-left:-1px; background:var(--ink); transition:left var(--settle); }
    .uw-pass .scale span{ position:absolute; top:34px; padding-left:8px; border-left:2px solid var(--rule); font-size:15px; line-height:1.4; color:var(--sub); }
    .uw-pass .scale b{ display:block; font-size:12px; font-weight:400; }
    .uw-pass .z0{ left:0; } .uw-pass .z1{ left:62.5%; } .uw-pass .z2{ left:83.33%; }
    .uw-pass .scale .on{ border-color:var(--ink); color:var(--ink); font-weight:700; }
    .uw-pass .say{ min-height:29px; margin-top:12px; line-height:1.7; }
    .uw-pass .ng .say{ color:var(--bad); font-weight:700; }
    .uw-pass .why{ min-height:51px; font-size:15px; line-height:1.7; color:var(--sub); }
    .uw-pass .eye[aria-disabled=true]{ color:#666; cursor:default; }
    .uw-pass .go, .uw-pass .done button{ min-height:52px; margin-top:12px; padding:0 28px; border:2px solid var(--main); border-radius:0; background:var(--main); color:#fff; font-size:17px; font-weight:700; cursor:pointer; }
    .uw-pass .go:hover{ background:#0f3b77; }
    .uw-pass .go[aria-disabled=true]{ border-color:#666; background:#666; cursor:default; }
    .uw-pass .done button{ background:#fff; color:var(--main); }
    .uw-pass .fail{ margin-top:12px; color:var(--bad); font-weight:700; }
    .uw-pass .fail:empty{ display:none; }
    .uw-pass :is(button, input):focus-visible{ position:relative; outline:4px solid var(--focus); outline-offset:1px; }
    .uw-pass .sr{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
    .uw-pass [hidden]{ display:none; }
    @container (max-width:860px){ .uw-pass .say{ min-height:58px; } }
    @container (max-width:680px){
      .uw-pass .page{ grid-template-columns:minmax(0, 1fr); padding:0 16px 24px; }
      .uw-pass .place{ margin:0 -16px; padding:12px 16px; }
      .uw-pass h3{ font-size:23px; }
      .uw-pass .new{ font-size:17px; }
      .uw-pass .eye{ width:76px; }
      .uw-pass .scale span{ padding-left:5px; font-size:14px; }
      .uw-pass .say{ min-height:58px; } .uw-pass .why{ min-height:77px; }      /* 文の長さが変わっても、下のボタンが動かない高さ */
      .uw-pass .go{ width:100%; padding:0 12px; }
      .uw-pass .done{ min-height:0; }
    }
    @media (prefers-reduced-motion:reduce){ .uw-pass{ --settle:0s linear; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), form = $('.form'), box = $('.new'), eye = $('.eye'), go = $('.go'), fail = $('.fail');
    // 変える所。ここを、自分のサーバーへ送る fetch に替える（見本は1.2秒待つだけ。data-net="off" の時は失敗させる）
    const send = () => new Promise((ok, no) => setTimeout(() => root.dataset.net === 'off' ? no() : ok(), 1200));
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const NEED = 15, STRONG = 20, MAX = 24;
    // よく使われる言葉。本物では、もっと長い一覧で調べる。同じ確かめは、サーバーの側でも必ずする（画面の確かめは、すり抜けられる）
    const COMMON = /(password|passw0rd|qwerty|asdfgh|zxcvbn|qazwsx|1q2w3e|letmein|welcome|library|tosyokan|toshokan)/;
    let busy = false, quiet = 0, alive = true, hush = 0;

    // 何文字ぶんの強さか。ますの列にして返す（1つが、強さ1文字ぶん。n は、そのますに入った字の数）
    function measure(s){
      const why = new Set(), t = [];
      // よくある言葉と、3文字以上の並び（1234・cba・aaa）は、1つのますにまとめる
      s.normalize('NFKC').toLowerCase().split(COMMON).forEach((part, k) => {
        if (k % 2){ why.add('よくある言葉'); return t.push({ s:part, n:part.length }); }
        const c = [...part], at = (i) => c[i]?.codePointAt(0);
        for (let i = 0, j; i < c.length; i = j){
          const step = at(i + 1) - at(i); j = i + 1;
          if (Math.abs(step) <= 1) while (at(j) - at(j - 1) === step) j++;
          if (j - i < 3) j = i + 1; else why.add(step ? '「1234」のような並び' : '「aaa」のような同じ文字');
          t.push({ s:c.slice(i, j).join(''), n:j - i });
        }
      });
      // 同じかたまりのくり返し（umiumi・sakura-sakura）は、2回目からを1回目のますに重ねる。4文字以上なら、はなれていても数える（sakura-umi-sakura）。2文字のかたまりは、3回続いた時だけ（koko・mama は、ふつうの言葉にも出る）
      for (let i = 0; i < t.length; i++) for (let len = 1; i + len < t.length; len++){
        let m = 0; while (i + len + m < t.length && t[i + len + m].s === t[i + m].s) m++;
        if (m < (len === 1 ? (t[i].s[1] ? 1 : Infinity) : len === 2 ? 4 : len < 5 ? 3 : 4)) continue;
        t.splice(i + len, m).forEach((x, q) => { t[i + q % len].n += x.n; }); why.add('同じ言葉のくり返し');
      }
      return { n:t.length, tiles:t.map((x) => x.n), raw:t.reduce((a, x) => a + x.n, 0), why:[...why] };
    }

    // ます。足した字は、いったん全部並べる。縮む分は、すぐ左へつぶれて消え、針を押し戻す
    const live = []; let was = 0;
    function tiles({ n, tiles:list, raw }){
      const row = $('.tiles'), unit = row.clientWidth / MAX, goal = Math.min(MAX, n), before = live.length, peak = Math.min(MAX, before + Math.max(0, raw - was)); was = raw;
      while (live.length < Math.max(goal, peak)){
        const el = document.createElement('i'); row.append(el); live.push(el);
        if (!calm) el.animate({ width:['0px', unit + 'px'] }, { duration:120, easing:'ease-out' });
      }
      while (live.length > goal){
        const el = live.pop(); if (calm){ el.remove(); continue; }
        el.className = raw && peak > goal ? 'packed' : '';
        el.animate({ width:[unit + 'px', '0px'] }, { duration:peak > goal ? 320 : 100, easing:'cubic-bezier(.5, 0, .6, 1)' }).onfinish = () => el.remove();
      }
      live.forEach((el, i) => {
        if (!calm && peak > goal && list[i] > 1 && +el.dataset.n !== list[i]) el.animate({ transform:['scaleY(.6)', 'none'] }, { duration:320, easing:'ease-out' });
        el.dataset.n = list[i]; el.className = list[i] > 1 ? 'packed' : '';
      });
      form.style.setProperty('--at', goal / MAX);
      if (!calm && peak > goal) $('.needle').animate({ translate:[`${(peak - before) * unit}px`, '0px'] }, { duration:420, easing:'cubic-bezier(.3, 0, .2, 1)' });
    }
    function draw(){
      const m = measure(box.value), { n, why } = m, k = n >= STRONG ? 2 : n >= NEED ? 1 : 0;
      tiles(m); form.classList.toggle('enough', k > 0);
      ['.z0', '.z1', '.z2'].forEach((q, i) => $(q).classList.toggle('on', !!n && i === k));
      const say = !n ? `${NEED}文字以上にしてください。記号や大文字は、入れなくてもかまいません。`
        : k === 0 ? `あと${NEED - n}文字で、変えられるようになります。`
        : k === 1 ? `変えられます。あと${STRONG - n}文字で「強い」になります。` : '変えられます。じゅうぶんに強いパスワードです。';
      $('.say').textContent = say;
      $('.why').innerHTML = why.length ? `${m.raw}文字が、${n}文字ぶんに縮みました。<i class="mark"></i>は、${why.join('と、')}。` : '「1234」や「aaa」、よくある言葉、同じ言葉のくり返しは、縮めて数えます。';
      clearTimeout(quiet); quiet = setTimeout(() => { $('.sr').textContent = n ? say + (why.length ? $('.why').textContent : '') : ''; }, 800);   // 読み上げは、手が止まってから
      return k > 0;
    }
    function hide(on){ box.type = on ? 'password' : 'text'; eye.textContent = on ? '見せる' : 'かくす'; eye.setAttribute('aria-pressed', String(!on)); }
    box.addEventListener('input', () => { fail.textContent = ''; form.classList.remove('ng'); box.removeAttribute('aria-invalid'); draw(); });
    // 指やマウスなら、すぐ続きを打てるように欄へ戻す。キーで押した時は、このボタンに残す（欄へ移すと、続けて押した Enter で送ってしまう）
    eye.addEventListener('click', (e) => { if (busy) return; const [a, b] = [box.selectionStart, box.selectionEnd]; hide(box.type === 'text'); if (e.detail){ box.focus({ preventScroll:true }); box.setSelectionRange(a, b); } });
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); if (busy || Date.now() < hush) return;
      if (!draw()){
        const n = NEED - measure(box.value).n;
        $('.say').textContent = $('.sr').textContent = box.value ? `まだ変えられません。あと${n}文字足りないので、関係のない言葉を足してください。` : '新しいパスワードを入れてください。';
        clearTimeout(quiet); form.classList.add('ng');
        box.setAttribute('aria-invalid', 'true'); return box.focus({ preventScroll:true });
      }
      busy = true; fail.textContent = ''; hide(true); box.readOnly = true; [go, eye].forEach((b) => b.setAttribute('aria-disabled', 'true')); go.textContent = '変えています';
      let ok = true; try{ await send(); }catch(x){ ok = false; }
      if (!alive) return;
      busy = false; box.readOnly = false; [go, eye].forEach((b) => b.removeAttribute('aria-disabled')); go.textContent = 'このパスワードに変える';
      if (!ok) return void (fail.textContent = '変えられませんでした。いまのパスワードは、前のままです。通信を確かめて、もう一度押してください。');
      box.value = ''; draw(); form.hidden = true; $('.done').hidden = false; $('.done h3').focus({ preventScroll:true });
    });
    $('.done button').addEventListener('click', () => { hush = Date.now() + 600; $('.done').hidden = true; form.hidden = false; box.focus({ preventScroll:true }); });
    draw();
    return () => { alive = false; clearTimeout(quiet); };
  },
  states:[
    { t:'書く前', note:'欄に文字を入れてみてください。貼り付けや、パスワードの管理アプリからの入力もできます。' },
    { t:'足りない', note:'1文字ごとに、ますが1つ並び、針が進みます。あと何文字かを文でも出します。', do:async (u) => { await u.type('.new', 'yuyake-de', 45); } },
    { t:'縮んだ', note:'17文字入れても、7文字ぶん。2回目の sakura と 12345 は、並んだとたんに左へつぶれ、針も戻ります。', do:async (u) => { u.click('.eye'); await u.type('.new', 'sakurasakura12345', 110); } },
    { t:'ふつう', note:'ちがう言葉をつなぐと、縮まずに進みます。15の線をこえると、ますが青に変わり、変えられるようになります。', do:async (u) => { u.click('.eye'); await u.type('.new', 'yuyake-densha-ko', 45); } },
    { t:'短いまま押した', note:'欄を赤い枠にし、足りない文字数を出して、欄へ戻します。', do:async (u) => { await u.type('.new', 'yuyake-de', 30); u.click('.go'); } },
    { t:'送れなかった', note:'通信の失敗。入れた文字は残るので、もう一度押すだけです。', do:async (u) => { u.root.dataset.net = 'off'; u.set('.new', 'yuyake-densha-koneko-7'); u.click('.go'); await u.wait(1300); u.root.dataset.net = 'on'; } },
    { t:'変えた', note:'次に何が起きるかを書きます。', do:async (u) => { u.set('.new', 'yuyake-densha-koneko-7'); u.click('.go'); await u.wait(1300); } },
  ],
  from:[['motion-signals/meter', '気圧計：たたくと針が飛んで追いつく', '針が少し行き過ぎ、ゆれながら本当の値で止まる']],
  recipe:[['目もり', '24ます。1ますが1文字ぶん。15から変えられ、20から「強い」'], ['針の動き', '0.5秒。5%行き過ぎて、2回ゆれて止まる（CSS の linear()）'], ['縮む動き', 'ますは0.12秒で並び、縮む分は0.32秒で左へつぶれる。針は、進んだ所から0.42秒で押し戻される'], ['数え方（この見本の決まり）', '3文字以上の並びと、よくある言葉は1文字ぶん。同じかたまりのくり返しは、1回ぶん。4文字以上なら、はなれていても数える（2文字のかたまりは、3回続いた時だけ）'], ['見せる・かくす', 'キーで押した時は、焦点をボタンに残す'], ['読み上げ', '手が止まって0.8秒後に、1回だけ'], ['文字の欄', '高さ52px、線2px、字19px'], ['色', '青 #17509c／足りない間のます #4d4d4d／まちがい #b3190f']],
  reduce:'ますと針は、つぶれる途中を見せず、その場所へすぐ移ります。縮んだ所のしまと、文と、数え方は同じです。',
  prompt:`新しいパスワードを決める画面に、強さの目もりを付けてください。HTML・CSS・JavaScriptだけで作ります。
【場面】市立図書館の利用者のページ。白地に黒い字、欄は2pxの黒い線で角は丸めない。青（#17509c）はボタンと、足りた時の目もりだけ。いまのパスワードは、前の画面で確かめた後とする。
【目もり】24ますの横の列と針。1ますが1文字ぶん。15（ふつう・変えられる）と20（強い）に線と名前を置く。
【数え方】同じ文字や1234のような3文字以上の並び、よくある言葉は1文字ぶん、sakurasakuraのような同じかたまりのくり返しは1回ぶん。大文字や記号の決まりは付けない。
【動き】1文字ごとにますが並び、針が進んで少し行き過ぎて止まる。縮む字は、並んですぐ左へつぶれ（0.32秒）、針も押し戻される。縮んだますはしまにし、下に「17文字が、7文字ぶんに縮みました」とわけを書く。
【文】「あと6文字で、変えられるようになります」のように書く。
【状態】書く前／足りない／縮んだ／ふつう／強い／短いまま押した（欄へ戻す）／変えている／送れなかった（文字を残す）／変えた。
【使いやすさ】見せる・かくすのボタンは、キーで押したら焦点を残す。貼り付けを止めない。autocomplete="new-password"。読み上げは手が止まってから1回。
【安全】同じ確認はサーバーでもする。
【動きを減らす設定】ますと針をすぐ移す。`,
});

IT.code = US.item({
  cls:'uw-code', name:'確認コードの6けたと残り時間', en:'One-time code input', tags:['確認コード', 'ログイン', '残り時間', '貼り付け'],
  desc:'信用金庫で、新しいスマホを登録する画面です。見た目は6つのますですが、中は1つの入力欄なので、<b>貼り付けも、全部消すのも、1回でできます。</b>スマホが届いた番号を見つけた時は、自動入力の候補も出せます。6けたそろうと、確かめに行く波が、ますを左から右へ通ります。<b>番号がちがえば、波は右はしではね返り、ますを順に押し戻して静まります。</b>残り時間の印は6本で1分。いまの1本が、下へ縮みながら減っていきます。見本の正しい番号は <b>482913</b> です。',
  html:`
    <section class="page">
      <p class="bank">つきはし信用金庫</p>
      <div class="sheet">
        <form class="form" novalidate>
          <h3>メールの番号を入れてください</h3>
          <p class="to"><b>h.mori@example.com</b> に、<span>6けたの番号を送りました。</span></p>
          <label class="sr" for="uw-code-in">6けたの番号</label>
          <div class="box">
            <div class="cells" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
            <input id="uw-code-in" type="text" inputmode="numeric" autocomplete="one-time-code" aria-describedby="uw-code-say">
          </div>
          <div class="ticks" aria-hidden="true"></div>
          <div class="time"><p role="timer" aria-live="off">残り <b></b></p><button type="button" class="clear">全部消す</button></div>
          <p class="say" id="uw-code-say" role="status"></p>
          <p class="again"><span><span>届かない時は、</span><span>迷惑メールの中も見てください。</span></span><button type="button"></button></p>
        </form>
        <div class="done" hidden>
          <h3 tabindex="-1">このスマホを登録しました</h3>
          <dl><dt>端末</dt><dd>森さんのスマホ</dd><dt>登録した日</dt><dd>2027年4月6日（火）</dd><dt>控え</dt><dd>h.mori@example.com に送りました</dd></dl>
          <p>次からは、番号を入れずにログインできます。登録をやめたい時は「設定」の「登録した端末」から消せます。</p>
        </div>
      </div>
    </section>`,
  css:`
    .uw-code{
      --main:#7b1f31;        /* 名前の帯・残り時間・いま入れるます */
      --ink:#222426; --sub:#5a5f63; --line:#b9bec2; --desk:#e8ebec; --bad:#b3190f; --focus:#1c5fae;
      color:var(--ink); background:var(--desk);
    }
    .uw-code :is(h3, p){ margin:0; text-wrap:pretty; }
    .uw-code .bank{ padding:12px 24px; background:var(--main); color:#fff; font-size:15px; font-weight:700; letter-spacing:.04em; }
    .uw-code .sheet{ max-width:560px; min-height:456px; margin:0 auto; padding:32px 56px 28px; background:#fff; }
    .uw-code h3{ font-size:22px; line-height:1.45; }
    .uw-code .to{ margin-top:8px; font-size:15px; overflow-wrap:anywhere; }
    .uw-code :is(.to, .again) span{ display:inline-block; }      /* 文の途中の1字だけが、次の行へ落ちないように */
    .uw-code .box{ position:relative; margin-top:20px; }
    .uw-code .cells{ display:grid; grid-template-columns:repeat(3, 1fr) 8px repeat(3, 1fr); gap:8px; }
    .uw-code .cells i{ display:grid; place-items:center; height:72px; border:1px solid var(--line); border-radius:4px; background:#fff; font-size:36px; font-style:normal; font-weight:700; line-height:1; font-variant-numeric:tabular-nums; }
    .uw-code .cells i:nth-child(4){ grid-column:5; }      /* 3けた目の後だけ、間を広げる */
    .uw-code .box:focus-within .now{ border-color:var(--main); box-shadow:inset 0 -4px 0 var(--main); }
    /* 本物の入力欄。ますの上に、透明にして重ねる */
    .uw-code input{ position:absolute; inset:0; width:100%; height:100%; padding:0; border:0; background:none; color:transparent; caret-color:transparent; font-size:16px; outline:none !important; cursor:text; }   /* 枠は、外がわの .box に出す */
    .uw-code input::selection{ background:none; }
    .uw-code .box:has(input:focus-visible){ outline:3px solid var(--focus); outline-offset:6px; border-radius:4px; }
    /* 確かめに行く波：1つのますが上がって戻る。左から70ミリ秒ずつおくれて、右へ通っていく */
    .uw-code .checking .cells i{ border-color:var(--main); animation:uw-code-go 1s calc(var(--i) * 70ms) infinite; }
    @keyframes uw-code-go{ 0%, 44%, 100%{ transform:none; } 18%{ transform:translateY(-6px); background:#f3e3e6; } }
    /* ちがう時：波が右はしではね返る。右から順に、左へ押し戻されて赤くなり、小さくゆれて止まる */
    .uw-code .wrong .cells i{ border-color:var(--bad); color:var(--bad); transition:color .1s calc((5 - var(--i)) * 45ms), border-color .1s calc((5 - var(--i)) * 45ms); animation:uw-code-back .32s ease-out calc((5 - var(--i)) * 45ms) backwards; }
    @keyframes uw-code-back{ 0%, 100%{ transform:none; } 25%{ transform:translateX(-10px); } 55%{ transform:translateX(5px); } 80%{ transform:translateX(-2px); } }
    /* 合った時：波のあとを追って、左から1つずつ塗る */
    .uw-code .right .cells i{ border-color:var(--main); background:var(--main); color:#fff; animation:uw-code-fill .12s linear calc(var(--i) * 45ms) backwards; }
    @keyframes uw-code-fill{ from{ background:#fff; color:var(--ink); } }
    .uw-code .over .cells i{ background:#f1f3f4; color:var(--sub); }
    /* 残り時間の印：1本が10秒、6本のまとまりが1分。--k は、その1本の残り（0〜1） */
    .uw-code .ticks{ display:flex; gap:3px; margin-top:20px; }
    .uw-code .ticks i{ flex:1; height:16px; background:linear-gradient(var(--main), var(--main)) bottom / 100% calc(var(--k, 0) * 100%) no-repeat, linear-gradient(var(--line), var(--line)) bottom / 100% 3px no-repeat; }
    .uw-code .ticks i:nth-child(6n + 1):not(:first-child){ margin-left:9px; }
    .uw-code .time{ display:flex; align-items:center; justify-content:space-between; min-height:44px; margin-top:4px; font-size:15px; font-variant-numeric:tabular-nums; }
    .uw-code .time b{ margin-left:4px; font-size:20px; }
    .uw-code button{ min-height:44px; padding:0 4px; border:0; background:none; color:var(--main); font-size:15px; font-weight:700; text-decoration:underline; text-underline-offset:4px; cursor:pointer; }
    .uw-code button:focus-visible{ outline:3px solid var(--focus); outline-offset:0; }
    .uw-code .say{ min-height:60px; margin-top:8px; font-size:15px; }
    .uw-code :is(.wrong, .over, .ng) .say{ color:var(--bad); font-weight:700; }
    .uw-code .again{ display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0 16px; padding-top:8px; border-top:1px solid #d9dde0; font-size:14px; color:var(--sub); }
    .uw-code .again button[aria-disabled=true]{ color:var(--sub); font-weight:400; text-decoration:none; cursor:default; }
    .uw-code .over .again button{ flex-basis:100%; min-height:52px; margin-top:8px; border-radius:4px; background:var(--main); color:#fff; font-size:16px; text-decoration:none; }
    .uw-code dl{ display:grid; grid-template-columns:auto 1fr; margin:20px 0 0; border-top:2px solid var(--main); font-size:15px; }
    .uw-code :is(dt, dd){ margin:0; padding:12px 24px 12px 0; border-bottom:1px solid #d9dde0; overflow-wrap:anywhere; }
    .uw-code dt{ color:var(--sub); } .uw-code dd{ padding-right:0; }
    .uw-code .done p{ margin-top:16px; font-size:15px; line-height:1.8; }
    .uw-code .done h3:focus-visible{ outline:none !important; }   /* 読み上げのために焦点を移すだけ */
    .uw-code .sr{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .uw-code [hidden]{ display:none; }
    @container (max-width:560px){
      .uw-code .bank{ padding:12px 16px; }
      .uw-code .sheet{ padding:24px 16px 20px; }
      .uw-code h3{ font-size:20px; }
      .uw-code .cells{ grid-template-columns:repeat(3, 1fr) 4px repeat(3, 1fr); gap:5px; } .uw-code .cells i{ height:60px; font-size:30px; }
      .uw-code .ticks{ gap:2px; } .uw-code .ticks i:nth-child(6n + 1):not(:first-child){ margin-left:6px; }
      .uw-code .form:not(.over) .again button{ margin-left:-4px; }
    }
    @media (prefers-reduced-motion:reduce){ .uw-code .form .cells i{ animation:none; transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), form = $('.form'), box = $('input'), say = $('.say'), again = $('.again button');
    const cells = [...root.querySelectorAll('.cells i')], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    cells.forEach((c, i) => c.style.setProperty('--i', i));
    // 確かめる所。本物では、入れた番号をサーバーへ送って調べる（正しい番号を画面の側に置かない）。見本は 482913
    const check = (code) => new Promise((ok) => setTimeout(() => ok(code === '482913'), 1000));
    const LIFE = 300, WAIT = 30, TRIES = 5;       // 番号が使える秒、送り直せるまでの秒、ためせる回数
    // 入った文字から番号を取り出す。全角の数字、「482-913」、文ごとの貼り付け（「番号は482913です」）も受ける
    const pick = (s) => { const d = s.normalize('NFKC').replace(/(\d)[\s‐–ー-]+(?=\d)/g, '$1'); return (d.match(/\d{6}/) || [d.replace(/\D/g, '').slice(0, 6)])[0]; };
    for (let i = 0; i < 30; i++) $('.ticks').append(document.createElement('i'));
    const ticks = [...root.querySelectorAll('.ticks i')];
    let end = Date.now() + LIFE * 1000, free = Date.now() + WAIT * 1000, tries = TRIES, state = 'enter', warned = false, alive = true, old = '', later = '', hush = 0;     // later は、確かめている間に打たれた数字

    const set = (s, text) => { state = s; form.className = 'form ' + s; say.textContent = text; box.readOnly = s === 'over' || s === 'right'; box.setAttribute('aria-invalid', String(s === 'wrong')); draw(); };
    function draw(){
      const v = box.value, now = Date.now(), rest = state === 'over' ? 0 : Math.max(0, (end - now) / 1000), left = Math.ceil(rest), wait = Math.ceil((free - now) / 1000);
      cells.forEach((c, i) => { if (c.textContent !== (v[i] || '')) c.textContent = v[i] || ''; c.classList.toggle('now', state === 'enter' && i === Math.min(v.length, 5)); });
      ticks.forEach((t, i) => { const k = Math.max(0, Math.min(1, rest / 10 - i)); t.style.setProperty('--k', (calm ? Math.ceil(k) : k).toFixed(3)); });
      $('.time p').hidden = state === 'over' && !tries;       // 5回ちがって使えなくなった時は、「残り 0:00」と出さない（時間切れに見えるため）
      $('.time b').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
      const clear = $('.clear'), had = document.activeElement === clear; clear.hidden = !v || box.readOnly || state === 'checking';
      if (had && clear.hidden) (state === 'over' ? again : box).focus({ preventScroll:true });       // 押せなくなったボタンに焦点があれば、次に使う所へ移す
      const can = state === 'over' || wait <= 0 && state !== 'checking' && state !== 'right';
      again.setAttribute('aria-disabled', String(!can)); again.textContent = state === 'over' ? '新しい番号を送る' : wait <= 0 ? '番号を送り直す' : `${wait}秒たつと送り直せます`;
      return left;
    }
    const idle = () => warned ? '残り1分を切りました。間に合わない時は、送り直せます。' : '';    // 打っている間に、下に出しておく文
    function tick(){
      if (root.dataset.left){ end = Date.now() + root.dataset.left * 1000; free = 0; delete root.dataset.left; }   // 見本の早送り
      const left = draw();
      if (['over', 'checking', 'right', 'done'].includes(state)) return;
      if (!left) return over('時間がたったので、この番号は使えなくなりました。');
      if (left <= 60 && !warned){ warned = true; if (state === 'enter') say.textContent = idle(); }
    }
    // 番号が使えなくなったら、欄には打てない。焦点が欄にあれば、次に押す「新しい番号を送る」へ移す
    const over = (text) => { set('over', text); hush = Date.now() + 600; if (document.activeElement === box) again.focus({ preventScroll:true }); };
    const fill = (v) => { box.value = old = v; };           // old は、1つ前の番号。足された分を見分けるために覚えておく
    // 左右の矢印や Home で、見えないカーソルが途中へ動いても、打つ時は必ず最後の後ろに戻す（1文字も動かさずに読み上げで聞くことはできる）
    box.addEventListener('keydown', (e) => { if (!e.ctrlKey && !e.metaKey && (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete') && box.selectionStart === box.selectionEnd) box.setSelectionRange(6, 6); });
    box.addEventListener('compositionstart', () => { if (state === 'wrong') fill(''); });
    const read = () => {
      const raw = box.value, add = raw.startsWith(old) ? raw.slice(old.length) : '';
      if (state === 'checking' || state === 'right'){ later = (later + pick(add)).slice(0, 6); box.value = old; return; }     // 確かめている番号は変えない。打った数字は覚えておき、番号がちがった時に次の番号として使う
      // 6けたがまとめて入った時（貼り付け・自動入力）と、ちがった後に打ち始めた時は、前の番号と入れかえる
      const v = pick(pick(add).length === 6 || state === 'wrong' && add ? add : raw);
      fill(v); set('enter', raw && !v ? '数字だけを入れてください。' : idle());
      if (v.length === 6) submit();
    };
    box.addEventListener('input', (e) => { if (!e.isComposing) read(); });             // 日本語入力の途中は待ち、決まってから読む
    box.addEventListener('compositionend', read);
    const tail = () => requestAnimationFrame(() => box.setSelectionRange(6, 6));       // 文字の入る所は、いつも最後
    box.addEventListener('focus', tail); box.addEventListener('click', tail);
    async function submit(text = '確かめています'){
      later = ''; set('checking', text);
      const ok = await check(box.value); if (!alive) return;
      if (ok){ set('right', '番号が合いました'); await new Promise((r) => setTimeout(r, calm ? 0 : 450)); if (!alive) return; state = 'done'; form.hidden = true; $('.done').hidden = false; return $('.done h3').focus({ preventScroll:true }); }
      tries--;
      if (tries && later){
        fill(later); if (later.length === 6) return submit('前の番号はちがいました。次の番号を確かめています');
        set('enter', `前の番号はちがいました。あと${tries}回ためせます。`); form.classList.add('ng');
      }
      else if (tries) set('wrong', `番号がちがいます。いちばん新しいメールを見てください。あと${tries}回ためせます。`);
      else return over(`${TRIES}回ちがったので、この番号は使えなくなりました。`);
      if (!root.contains(document.activeElement)) box.focus({ preventScroll:true });
    }
    form.addEventListener('submit', (e) => { e.preventDefault(); if (state === 'enter' && Date.now() > hush) say.textContent = `あと${6 - box.value.length}けた入れてください。`; });
    // 「全部消す」「送り直す」の後は、焦点を欄へ移す。焦点を移した直後の0.6秒は、続けて押した Enter を受けない（出したばかりの知らせが消えたり、次のボタンまで押したりしないように）
    $('.clear').addEventListener('click', () => { hush = Date.now() + 600; fill(''); set('enter', idle()); box.focus({ preventScroll:true }); });
    again.addEventListener('click', (e) => {
      if (again.getAttribute('aria-disabled') === 'true' || e.isTrusted && !e.detail && Date.now() < hush) return;       // detail が0なのは、キーで押した時
      hush = Date.now() + 600; end = Date.now() + LIFE * 1000; free = Date.now() + WAIT * 1000; tries = TRIES; warned = false; fill('');
      set('enter', '新しい番号を送りました。前の番号は使えません。'); box.focus({ preventScroll:true });
    });
    const timer = setInterval(tick, 250); draw();
    return () => { alive = false; clearInterval(timer); };
  },
  states:[
    { t:'入力の途中', note:'見本の番号は 482913 です。貼り付けや「482-913」の形でも入ります。', do:async (u) => { u.focus('input'); await u.type('input', '482', 90); } },
    { t:'確かめている', note:'6けたそろうと、ボタンを押さなくても確かめ始めます。確かめに行く波が、左から右へ通ります。この間に打った数字は、番号がちがった時の、次の番号になります。', do:async (u) => { u.focus('input'); u.set('input', '482913'); } },
    { t:'番号がちがう', note:'波が右はしではね返り、右のますから順に押し戻されて赤くなります。続けて打つと、新しい番号に入れかわります。5回ちがうと、残り時間を消して、新しい番号を送るボタンだけにします。', do:async (u) => { u.focus('input'); u.set('input', '482931'); await u.wait(1100); } },
    { t:'残り1分', note:'印のまとまりが、左はしの1つだけになります。文でも1回だけ知らせます。', do:async (u) => { u.focus('input'); await u.type('input', '48', 60); u.root.dataset.left = 58; await u.wait(300); } },
    { t:'時間切れ', note:'入力を止め、次にすることを大きなボタンにします。', do:async (u) => { await u.type('input', '4829', 40); u.root.dataset.left = 1; await u.wait(1500); } },
    { t:'送り直した', note:'5分に戻ります。前の番号が使えないことも書きます。', do:async (u) => { u.root.dataset.left = 1; await u.wait(1500); u.click('.again button'); } },
    { t:'登録できた', note:'次からどうなるかと、やめ方を書きます。', do:async (u) => { u.set('input', '482913'); await u.wait(1550); } },
  ],
  from:[['motion-signals/string', '振り子の列：波になり、分かれ、またそろう', '流れる時間を、同じ間かくの印に刻んで見せる'], ['motion-signals/string', 'はじいた弦：角が2つに分かれて走る', '走る波が、はしではね返り、だんだん小さくなって静まる']],
  recipe:[['残り時間', '5分。印は30本で、1本が10秒、6本のまとまりが1分。いまの1本は、0.25秒ごとに低くなる'], ['確かめる波', '1周1秒。ますが6px上がり、うすく色づいて戻るのを、左から70ミリ秒ずつずらす'], ['はね返る波', '右はしから45ミリ秒ずつずらす。左へ10px・右へ5px・左へ2px と小さくなり、全部で0.55秒'], ['ためせる回数', '5回。なくなったら、新しい番号を送る'], ['確かめている間に打った数字', '捨てずに覚えておき、番号がちがった時の、次の番号にする'], ['送り直し', '30秒たってから。前の番号は使えなくなる'], ['ます', '6つ・高さ72px・数字36px。3けた目の後だけ、間を広げる'], ['色', 'えんじ #7b1f31／地 #e8ebec／まちがい #b3190f']],
  reduce:'波は出さず、枠と字の色、文だけで伝えます。残り時間の印は、10秒ごとに1本ずつ消します。',
  prompt:`メールで届く6けたの確認コードを入れる画面を作ってください。HTML・CSS・JavaScriptだけで作ります。
【場面】信用金庫で、新しいスマホを登録する。えんじ（#7b1f31）の帯に名前、白い紙に見出しと送り先のメール。
【入力】見た目は6つのます（3けた目の後だけ間を広げる）。中は1つの input にし、inputmode="numeric" と autocomplete="one-time-code" を付けて、透明にしてますに重ねる。打った字は最後に足す。6けたの貼り付けは、前の字と入れかえる。全角や「482-913」も受ける。6けたで自動で確かめる。
【残り時間】5分。10秒を1本、6本で1分とする30本の印と「残り 4:32」。残り1分で1回だけ文で知らせ、毎秒は読み上げない。
【動き】確かめる間は、ますが1つずつ6px上がり、うすく色づいて戻る波を左から右へ1秒で通す。ちがう時は、右はしから順に左へ押し戻し、赤くして0.55秒で静める。合った時は、左から順に塗る。次に打ち始めたら前の番号を消す。確かめている間に打った数字は、ちがった時の次の番号にする。
【状態】入力中／確かめている／ちがう（ためせるのは5回。あと何回かを書く）／残り1分／時間切れと、5回ちがった時（入力を止め「新しい番号を送る」を大きく。5回の時は残り時間を消す）／送り直した／登録できた。送り直しは30秒たってから。
【使いやすさ】「全部消す」を置く。番号が使えなくなったら、焦点を「新しい番号を送る」へ移す。正しい番号は画面の側に置かない。
【動きを減らす設定】ゆらさず、色と文だけにする。`,
});

IT.table = US.item({
  cls:'uw-tab', name:'小さな折れ線つきの売り上げの表', en:'Table with sparklines', tags:['表', '折れ線', '並べかえ', '値なし'],
  desc:'パン屋の6店の、2週間の売り上げです。どれかの線を押すか、上のつまみを動かすと、<b>全部の行に同じ日の縦線が立ち、その日の値と、前の週の同じ曜日との差がそろって出ます。</b>「土曜だけ落ちた店」のような、ほかとちがう動きを見つけるための表です。休みの日は0円にせず、線を切って「休み」と書きます。まだ届いていない日は、別の言葉で出して、取りこみ直せるようにします。',
  html:`
    <section class="page">
      <div class="head">
        <div><h3>お店ごとの売り上げ</h3><p>ベーカリー山鳩　3月1日〜14日</p></div>
        <label class="sort">並べ方
          <select>
            <option value="shop">お店の番号順</option>
            <option value="day">選んだ日が多い順</option>
            <option value="diff">前の週より伸びた順</option>
            <option value="sum">2週間の合計が多い順</option>
          </select>
        </label>
      </div>
      <table role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" class="c1">お店</th>
            <th role="columnheader" class="c2">
              <input type="range" min="0" max="13" step="1" value="12" aria-label="見る日">
              <span class="days" aria-hidden="true"><u>1日</u><u>8日</u><u>14日</u></span>
            </th>
            <th role="columnheader" class="c3"><span class="day"></span></th>
            <th role="columnheader" class="c4">前の週<wbr>との差</th>
            <th role="columnheader" class="c5">2週間の<wbr>合計</th>
          </tr>
        </thead>
        <tbody role="rowgroup"></tbody>
      </table>
      <div class="late" hidden><p role="status"></p><button type="button">もう一度取りこむ</button></div>
      <p class="memo">金額は円。線の高さは、店ごとの最小〜最大です。丘の上店は4日に開いたので、合計は11日分です。</p>
    </section>`,
  css:`
    .uw-tab{
      --mark:#b5420a;        /* 選んだ日の線と点 */
      --ink:#2b1d13; --sub:#6b5a4d; --line:#e8dfd7; --focus:#1f5fa8;
      color:var(--ink); background:#fff; font-variant-numeric:tabular-nums;
    }
    .uw-tab .page{ padding:28px 32px 24px; }
    .uw-tab :is(h3, p){ margin:0; text-wrap:pretty; }
    .uw-tab .head{ display:flex; flex-wrap:wrap; align-items:end; justify-content:space-between; gap:12px 24px; }
    .uw-tab h3{ font-size:22px; line-height:1.4; }
    .uw-tab .head p{ font-size:14px; color:var(--sub); }
    .uw-tab .sort{ display:flex; align-items:center; gap:12px; font-size:14px; }
    .uw-tab select{ min-height:44px; padding:0 8px; border:1px solid var(--sub); border-radius:4px; background:#fff; font-size:15px; }
    .uw-tab table{ width:100%; margin-top:12px; border-collapse:collapse; }
    .uw-tab :is(th, td){ padding:0; border-bottom:1px solid var(--line); text-align:right; font-weight:400; white-space:nowrap; }
    .uw-tab thead th{ border-bottom:2px solid var(--ink); font-size:13px; line-height:1.4; color:var(--sub); vertical-align:bottom; padding-bottom:8px; }
    .uw-tab .c1{ width:104px; text-align:left; }
    .uw-tab tbody .c1{ font-size:16px; font-weight:700; }
    .uw-tab .c2{ width:auto; }
    .uw-tab .c3{ width:136px; font-size:17px; }
    .uw-tab .c4{ width:116px; }
    .uw-tab .c5{ width:128px; color:var(--sub); }
    .uw-tab .day{ font-size:16px; font-weight:700; color:var(--mark); }
    .uw-tab tbody tr{ position:relative; height:46px; background:#fff; }
    /* 折れ線。縦線と点は、全部の行で同じ --d（選んだ日）を見る */
    .uw-tab .spark{ --pad:7px; position:relative; height:46px; cursor:crosshair; touch-action:pan-y; user-select:none; -webkit-user-select:none; }
    .uw-tab .spark svg{ position:absolute; inset:var(--pad) 0; width:100%; height:calc(100% - 2 * var(--pad)); overflow:visible; fill:none; stroke:var(--ink); stroke-width:1.5; stroke-linejoin:round; stroke-linecap:round; }
    .uw-tab .spark path{ vector-effect:non-scaling-stroke; }
    .uw-tab .spark i{ position:absolute; top:0; bottom:-1px; left:calc(var(--d) / 13 * 100%); width:1px; background:var(--mark); transition:left .12s ease-out; }
    .uw-tab .spark b{ position:absolute; left:calc(var(--d) / 13 * 100%); top:var(--y); width:9px; height:9px; margin:-4.5px 0 0 -4px; border-radius:50%; background:var(--mark); transition:left .12s ease-out, top .12s ease-out; }
    .uw-tab .none{ font-size:14px; color:var(--sub); }
    /* 日を選ぶつまみ。左右を9pxずつ広げて、つまみの中心を線の点と合わせる */
    .uw-tab input{ display:block; width:calc(100% + 18px); height:44px; margin:0 -9px; appearance:none; -webkit-appearance:none; background:linear-gradient(var(--sub), var(--sub)) center / calc(100% - 18px) 1px no-repeat; cursor:ew-resize; }
    .uw-tab input::-webkit-slider-thumb{ -webkit-appearance:none; width:18px; height:24px; border:0; border-radius:3px; background:var(--mark); }
    .uw-tab input::-moz-range-thumb{ width:18px; height:24px; border:0; border-radius:3px; background:var(--mark); }
    .uw-tab .days{ position:relative; display:block; height:18px; }
    .uw-tab .days u{ position:absolute; left:0; text-decoration:none; }
    .uw-tab .days u:nth-child(2){ left:calc(7 / 13 * 100%); transform:translateX(-50%); }
    .uw-tab .days u:nth-child(3){ left:auto; right:0; }
    .uw-tab :is(select, button, input):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .uw-tab input:focus-visible{ outline-offset:-2px; }
    .uw-tab .late{ display:flex; flex-wrap:wrap; align-items:center; min-height:60px; gap:8px 20px; margin-top:16px; padding:8px 8px 8px 16px; background:#fbeee4; font-size:15px; }
    .uw-tab .late p{ flex:1 1 260px; }
    .uw-tab .late button{ min-height:44px; padding:0 16px; border:1px solid var(--ink); border-radius:4px; background:#fff; font-size:15px; font-weight:700; cursor:pointer; }
    .uw-tab .late button[aria-disabled=true]{ border-color:transparent; background:none; cursor:default; }
    .uw-tab .memo{ margin-top:12px; font-size:13px; line-height:1.7; color:var(--sub); }
    .uw-tab [hidden]{ display:none; }
    @container (max-width:680px){
      .uw-tab .page{ padding:20px 16px; }
      .uw-tab .sort{ width:100%; } .uw-tab select{ flex:1; min-width:0; }
      .uw-tab table, .uw-tab :is(thead, tbody){ display:block; }
      /* 1段目に店・合計・差・金額、2段目にはばいっぱいの折れ線 */
      .uw-tab tr{ display:grid; grid-template:"a e d c" auto "b b b b" auto / 60px 56px 48px minmax(0, 1fr); column-gap:8px; align-items:end; border-bottom:1px solid var(--line); }
      .uw-tab thead tr{ border-bottom:2px solid var(--ink); }
      .uw-tab tbody tr{ height:78px; align-content:center; align-items:baseline; }
      .uw-tab tr :is(.c1, .c2, .c3, .c4, .c5){ width:auto; padding:0; border:0; }
      .uw-tab .c1{ grid-area:a; } .uw-tab .c2{ grid-area:b; } .uw-tab .c3{ grid-area:c; font-size:16px; } .uw-tab .c4{ grid-area:d; font-size:13px; } .uw-tab .c5{ grid-area:e; font-size:12px; }
      .uw-tab thead :is(.c4, .c5){ font-size:12px; } .uw-tab thead th{ white-space:normal; word-break:keep-all; }      /* <wbr> の所だけで折る */
      .uw-tab tbody .c1{ font-size:15px; } .uw-tab .day{ font-size:13px; } .uw-tab .c4 .none{ font-size:12px; }
      .uw-tab .spark{ height:44px; }
    }
    @media (prefers-reduced-motion:reduce){ .uw-tab .spark :is(i, b){ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), body = $('tbody'), pick = $('input'), sort = $('select'), late = $('.late'), again = late.querySelector('button');
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    // 売り上げ（百円）。null は休みの日。3月1日（月）から14日分
    const SHOPS = [
      ['本店', [2000, 2169, 1952, 2040, 2471, 2983, 2714, 2274, 2168, 2067, 2228, 2492, 3166, 2737]],
      ['港町店', [1454, 1445, 1410, 1354, 1660, 1988, 1972, 1527, 1315, 1360, 1513, 1643, 2015, 1862]],
      ['大学前店', [2038, 2011, 1844, 1878, 1932, 1207, null, 1902, 1918, 1928, 1937, 2030, 1292, null]],
      ['丘の上店', [null, null, null, 1007, 1167, 1300, 1268, 1052, 1003, 981, 1011, 1268, 1405, 1388]],
      ['北口店', [1281, 1267, 1279, 1269, 1348, 1717, 1569, 1244, 1186, 1140, 1230, 1390, 1328, 1653]],
      ['市場店', [1183, 1190, null, 1194, 1342, 1635, 1526, 1235, 1215, null, 1167, 1370, 1691, 1560]],
    ].map(([name, v], no) => ({ name, v, no, wait:no === 1 ? 13 : -1 }));      // 見本：港町店の14日分だけ、まだ届いていない
    // 取りこむ所。本物では fetch に替える（見本は1秒待つだけ。data-net="off" の時は失敗させる）
    const load = () => new Promise((ok, no) => setTimeout(() => root.dataset.net === 'off' ? no() : ok(), 1000));
    const at = (s, i) => i === s.wait ? null : s.v[i] ?? null;
    const yen = (n) => (n * 100).toLocaleString('ja-JP');
    const date = (i) => `3月${i + 1}日（${'月火水木金土日'[i % 7]}）`;
    const sum = (s) => s.v.reduce((a, v, i) => a + (at(s, i) ?? 0), 0);
    const diff = (s, i) => i > 6 && at(s, i) && at(s, i - 7) ? Math.round((at(s, i) / at(s, i - 7) - 1) * 100) : null;
    let day = 12, busy = false, got = false, alive = true, rest = 0;

    for (const s of SHOPS){
      s.tr = document.createElement('tr'); s.tr.setAttribute('role', 'row');
      s.tr.innerHTML = `<th scope="row" role="rowheader" class="c1">${s.name}</th><td role="cell" class="c2"><div class="spark" aria-hidden="true"><svg viewBox="0 0 130 100" preserveAspectRatio="none"><path/></svg><i></i><b></b></div></td><td role="cell" class="c3"></td><td role="cell" class="c4"></td><td role="cell" class="c5"></td>`;
      body.append(s.tr);
    }
    function lines(){                                  // 線を描く。値の無い日で切る
      for (const s of SHOPS){
        const all = s.v.map((_, i) => at(s, i)).filter((v) => v !== null), min = Math.min(...all), max = Math.max(...all);
        s.up = (v) => (v - min) / (max - min);         // 0がいちばん少ない日、1がいちばん多い日
        let d = '', pen = 'M';
        s.v.forEach((_, i) => { const v = at(s, i); if (v === null) pen = 'M'; else { d += `${pen}${i * 10} ${(100 - s.up(v) * 100).toFixed(1)}`; pen = 'L'; } });
        s.tr.querySelector('path').setAttribute('d', d);
        s.tr.querySelector('.c5').textContent = yen(sum(s));
      }
    }
    function draw(){
      root.style.setProperty('--d', day); pick.value = day; pick.setAttribute('aria-valuetext', date(day)); $('.day').innerHTML = date(day).replace('（', '<wbr>（');
      for (const s of SHOPS){
        const v = at(s, day), k = diff(s, day), c3 = s.tr.querySelector('.c3'), dot = s.tr.querySelector('.spark b');
        c3.innerHTML = v === null ? `<span class="none">${day === s.wait ? '未着' : s.no === 3 && day < 3 ? '開店前' : '休み'}</span>` : yen(v);
        s.tr.querySelector('.c4').innerHTML = v === null ? '' : k === null ? '<span class="none">前週なし</span>' : (k > 0 ? '+' : k < 0 ? '−' : '±') + Math.abs(k) + '%';
        dot.hidden = v === null; if (v !== null) dot.style.setProperty('--y', `calc(var(--pad) + ${(1 - s.up(v)).toFixed(3)} * (100% - 2 * var(--pad)))`);
      }
      const w = SHOPS.find((s) => s.wait >= 0); late.hidden = !w && !got; again.hidden = !w;
      if (w && !busy && !late.dataset.failed) $('.late p').textContent = `${w.name}の${date(w.wait)}の分がまだ届かず、合計にも入っていません。`;
    }
    // 並べかえ。前の場所から0.4秒で動かす。追いこす行を手前にし、追いこされる行は、動き出す前に濃さ0.3まで薄くし、着くころに戻す（全部消すと、表が空になったように見える）
    function order(){
      const key = { shop:(s) => -s.no, day:(s) => at(s, day) ?? -1, diff:(s) => diff(s, day) ?? -999, sum }[sort.value];
      const was = new Map(SHOPS.map((s) => [s, s.tr.getBoundingClientRect().top])); SHOPS.forEach((s) => s.tr.getAnimations().forEach((a) => a.cancel()));
      [...SHOPS].sort((a, b) => key(b) - key(a) || a.no - b.no).forEach((s) => body.append(s.tr));
      if (calm) return;
      const now = new Map(SHOPS.map((s) => [s, s.tr.getBoundingClientRect().top]));
      for (const s of SHOPS){
        const dy = was.get(s) - now.get(s), z = 7 + Math.round(dy / s.tr.offsetHeight);        // 大きく上がる行ほど、手前に
        if (dy) s.tr.animate([{ transform:`translateY(${dy}px)`, zIndex:z }, { transform:'none', zIndex:z }], { duration:400, easing:'cubic-bezier(.6, 0, .2, 1)' });
        if (SHOPS.some((o) => was.get(o) > was.get(s) && now.get(o) < now.get(s))) s.tr.animate({ opacity:[1, .3, .3, 1], offset:[0, .15, .7, 1] }, 400);
      }
    }
    // 日を選ぶ。つまみ・矢印キー・線のどれで動かしても、手が止まって0.35秒たってから並べかえる。線を引っぱっている間は、離すまで行を動かさない
    let grab = null;
    const later = () => { clearTimeout(rest); if (sort.value === 'day' || sort.value === 'diff') rest = setTimeout(() => grab ? later() : order(), 350); };
    const choose = (i) => { i = Math.max(0, Math.min(13, i)); if (i === day) return; day = i; draw(); later(); };
    pick.addEventListener('input', () => choose(+pick.value));
    const point = (e) => { const r = grab.on.getBoundingClientRect(); choose(Math.round((e.clientX - r.left) / r.width * 13)); };
    // マウスは、押した時と、押したまま引っぱった時だけ変える（通っただけで変えると、見ていた日や行が動いてしまう）。指は、画面を縦に流すつもりかもしれないので、横へ6px動くか、その場で離すまで待つ
    body.addEventListener('pointerdown', (e) => {
      const on = e.target.closest('.spark'); if (!on || e.button) return; try{ on.setPointerCapture(e.pointerId); }catch(x){}
      grab = { on, x:e.clientX, y:e.clientY, go:e.pointerType !== 'touch' }; if (grab.go) point(e);
    });
    body.addEventListener('pointermove', (e) => {
      if (!grab) return;
      const dx = Math.abs(e.clientX - grab.x); if (dx > 6 && dx > Math.abs(e.clientY - grab.y)) grab.go = true; if (grab.go) point(e);
    });
    body.addEventListener('pointerup', (e) => { if (grab && !grab.go && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 10) point(e); grab = null; });
    body.addEventListener('pointercancel', () => { grab = null; });
    sort.addEventListener('change', order);
    again.addEventListener('click', async () => {
      if (busy) return; busy = true; again.setAttribute('aria-disabled', 'true'); again.textContent = '取りこんでいます';
      let ok = true; try{ await load(); }catch(e){ ok = false; } if (!alive) return;
      busy = false; again.removeAttribute('aria-disabled'); again.textContent = 'もう一度取りこむ';
      const w = SHOPS.find((s) => s.wait >= 0);
      if (ok){ got = true; $('.late p').textContent = `${w.name}の${date(w.wait)}の分が入りました。合計も新しくなりました。`; w.wait = -1; lines(); draw(); order(); pick.focus({ preventScroll:true }); }
      else { late.dataset.failed = 1; $('.late p').textContent = `取りこめませんでした。${w.name}のレジの電源と、つながりを確かめてください。`; }
    });
    lines(); draw();
    return () => { alive = false; clearTimeout(rest); };
  },
  states:[
    { t:'土曜を選んだ', note:'線を押すか引っぱるか、上のつまみを左右の矢印キーで動かしてください。北口店だけが、前の週より下がっています。' },
    { t:'休みの日', note:'大学前店は日曜が休み。0円とは書かず、線も切ります。', do:async (u) => { u.set('input', 6); } },
    { t:'まだ届かない日', note:'「休み」とは別に「未着」と出し、取りこみ直せるようにします。', do:async (u) => { u.set('input', 13); } },
    { t:'取りこめない', note:'何を確かめればよいかを書きます。', do:async (u) => { u.root.dataset.net = 'off'; u.set('input', 13); u.click('.late button'); await u.wait(1100); u.root.dataset.net = 'on'; } },
    { t:'取りこんだ', note:'線の続きと、差と、合計がそろって入ります。', do:async (u) => { u.set('input', 13); u.click('.late button'); await u.wait(1100); } },
    { t:'伸びた順に並べた', note:'上がる行は濃いまま、追いこされる行は薄くして動かすので、どの店が上がったかを目で追えます。', do:async (u) => { u.set('select', 'diff'); } },
  ],
  from:[['motion-signals/meter', '心電図：1本の矢印の影が、3本の波になる', '同じ時刻を、並んだいくつもの線の上で同時に指す'], ['motion-signals/ui', '字幕のずれを、しまで合わせる', '縦にそろえた1本の線で、ずれている行を見つける']],
  recipe:[['縦線と点', '選んだ日へ0.12秒で移る。全部の行が、同じ1つの変数（--d）を見る'], ['並べかえ', '0.4秒、cubic-bezier(.6, 0, .2, 1)。追いこされる行は、初めの0.06秒で濃さ0.3まで薄くし、着くころに戻す。日を選ぶ手が止まって、0.35秒たってから'], ['線をさわった時', 'マウスは、押すか引っぱった時だけ、日を変える。指は、横へ6px動くか、その場で離した時だけ。引っぱっている間は、並べかえない'], ['線の高さ', '店ごと。いちばん少ない日が下、いちばん多い日が上'], ['前の週との差', '7日前の同じ曜日とくらべ、1%にまるめる'], ['値が無い時', '「休み」「開店前」「未着」を分ける。線は切る'], ['行の高さ', '46px。スマホは2段の78pxにし、折れ線をはばいっぱいにする']],
  reduce:'縦線と点は、選んだ日へすぐ移ります。並べかえも動かさず、すぐ入れかえます。',
  prompt:`数の表に、小さな折れ線と、全部の行をそろえて指す縦線を付けてください。HTML・CSS・JavaScriptだけで作ります。
【場面】パン屋6店の、2週間の売り上げ。列は、お店・14日の折れ線・選んだ日の金額・前の週の同じ曜日との差（%）・2週間の合計。
【動き】折れ線の列の見出しに input type="range" を置き、線の点と横の位置を合わせる。動かすか、どれかの線を押すと、全部の行に同じ日の縦線（#b5420a、1px）と点が立ち、金額と差が変わる。移る動きは0.12秒。マウスは押すか引っぱった時だけ、指は横へ6px動くか、その場で離した時だけ変える。
【並べかえ】番号順／選んだ日が多い順／伸びた順／合計順。行は前の場所から0.4秒で動かし、追いこされる行は途中だけ濃さ0.3にして、後ろを通す。日を変えた時は、手が止まって0.35秒たってから並べかえる。取りこんだ後も並べ直す。
【線と差】線の高さは、店ごとの最小〜最大。最初の週は、差の所に「前週なし」と書く。
【値が無い日】0円にしない。線を切り、「休み」「開店前」「未着」を書き分ける。届いていない分は合計に入れず、表の下に「もう一度取りこむ」ボタンを出す。失敗したら、確かめる所を書く。
【スマホ】1行を2段にする。上に店名・合計・差・金額、下にはばいっぱいの折れ線。数は減らさない。
【使いやすさ】本物の table を使い、つまみの aria-valuetext は「3月13日（土）」にする。上がり下がりは＋と−で書く。
【動きを減らす設定】縦線も並べかえも、すぐ切りかえる。`,
});

IT.alarm = US.item({
  cls:'uw-alarm', name:'知らせる線を決めるグラフ', en:'Alert threshold chart', tags:['グラフ', 'しきい値', 'スライダー', '通知の設定'],
  desc:'いちご農家が、ハウスの冷えを知らせる温度を決める画面です。「何度にするか」だけ聞かれても、ちょうどよい値は分かりません。<b>先週の温度のグラフに線を重ね、「この線なら、先週は何回鳴ったか」をその場で数えます。</b>線を動かすと、線より冷えた所が赤くなり、鳴っている間だけ線が太くなって、曜日の下に回数が出ます。鳴ったあと、線より1℃上がるまでは同じ1回と数えるので、線のあたりで温度がゆれても、何度も鳴り直しません。',
  html:`
    <section class="page">
      <div class="head">
        <h3>2号ハウス　冷えの知らせ</h3>
        <p>先週の記録：2月1日（月）〜7日（日）</p>
      </div>
      <div class="chart">
        <div class="plot">
          <svg viewBox="0 0 336 300" preserveAspectRatio="none" aria-hidden="true"><path class="rule" d=""/><path class="temp" d=""/></svg>
          <svg class="cold" viewBox="0 0 336 300" preserveAspectRatio="none" aria-hidden="true"><path class="temp" d=""/></svg>
          <p class="was"><span></span></p>
          <div class="line">
            <div class="marks" aria-hidden="true"></div>
            <div class="grip" role="slider" tabindex="0" aria-label="知らせる線" aria-orientation="vertical"></div>
          </div>
          <div class="scale"></div>
        </div>
        <ol class="days" aria-hidden="true"></ol>
      </div>
      <div class="side">
        <p class="count">この線なら、先週は<b></b></p>
        <p class="tell"></p>
        <label class="num">知らせる温度<span><input type="number" step="0.5" inputmode="decimal">℃</span></label>
        <button type="button" class="save"></button>
        <button type="button" class="best">週3回までの線にする</button>
        <p class="say" role="status"></p>
      </div>
    </section>`,
  css:`
    .uw-alarm{
      --hot:#c01f35;         /* 知らせる線と、線より冷えた所 */
      --ink:#20301f; --sub:#5a6857; --line:#dde3d8; --leaf:#4f7a4a; --focus:#1b5fb0;
      color:var(--ink); background:#fff; font-variant-numeric:tabular-nums;
    }
    .uw-alarm .page{ display:grid; grid-template-columns:minmax(0, 1fr) 248px; grid-template-areas:"head head" "chart side"; gap:20px 32px; padding:28px 32px; }
    .uw-alarm :is(h3, p, ol){ margin:0; padding:0; text-wrap:pretty; }
    .uw-alarm .head{ grid-area:head; display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:0 24px; }
    .uw-alarm h3{ font-size:20px; line-height:1.5; }
    .uw-alarm .head p{ font-size:14px; color:var(--sub); }
    .uw-alarm .chart{ grid-area:chart; padding:10px 84px 0 40px; }
    .uw-alarm .plot{ --h:300px; position:relative; height:var(--h); }
    .uw-alarm svg{ position:absolute; inset:0; width:100%; height:100%; fill:none; }
    .uw-alarm path{ vector-effect:non-scaling-stroke; stroke-linejoin:round; }
    .uw-alarm .rule{ stroke:var(--line); stroke-width:1; }
    .uw-alarm .temp{ stroke:var(--leaf); stroke-width:1.5; }
    /* 赤い折れ線は、同じ線をもう1枚重ね、知らせる線より下だけを見せた物 */
    .uw-alarm .cold{ clip-path:inset(calc(var(--t) * 100%) 0 0 0); }
    .uw-alarm .cold .temp{ stroke:var(--hot); stroke-width:4; }
    .uw-alarm .line{ position:absolute; left:0; right:0; top:calc(var(--t) * 100%); height:0; border-top:2px solid var(--hot); margin-top:-1px; cursor:ns-resize; touch-action:none; }
    .uw-alarm .line::before{ content:""; position:absolute; inset:-16px 0; }
    .uw-alarm .glide :is(.line, .cold){ transition:top .2s ease-out, clip-path .2s ease-out; }
    .uw-alarm .grip{ position:absolute; left:100%; top:-1px; width:80px; height:44px; margin-top:-22px; padding-left:16px; background:var(--hot); color:#fff; font-size:16px; font-weight:700; line-height:44px; clip-path:polygon(0 50%, 12px 0, 100% 0, 100% 100%, 12px 100%); user-select:none; -webkit-user-select:none; }
    .uw-alarm .grip::before, .uw-alarm .grip::after{ content:""; position:absolute; left:calc(50% + 1px); top:5px; width:10px; height:5px; background:#fff; clip-path:polygon(50% 0, 100% 100%, 0 100%); }   /* 上下に引っぱれる印 */
    .uw-alarm .grip::after{ top:auto; bottom:5px; transform:scaleY(-1); }
    .uw-alarm .marks b{ position:absolute; top:-6px; min-width:3px; height:10px; background:var(--hot); }   /* 鳴っている間だけ、線を太くする */
    .uw-alarm .was{ position:absolute; left:0; right:0; border-top:2px dashed var(--sub); margin-top:-1px; font-size:13px; line-height:1; color:var(--sub); white-space:nowrap; }
    /* 「いま」の字は、赤い札と重ならない所まで、上か下へよける（--gap は2本の線のへだたり） */
    .uw-alarm .was span{ --gap:calc((var(--kept) - var(--t)) * var(--h)); position:absolute; left:calc(100% + 6px); top:min(-7px, calc(-43px - var(--gap))); }
    .uw-alarm .was.under span{ top:max(-7px, calc(30px - var(--gap))); }
    .uw-alarm .plot u{ position:absolute; right:calc(100% + 8px); font-size:12px; line-height:1; text-decoration:none; transform:translateY(-50%); color:var(--sub); white-space:nowrap; }
    .uw-alarm .days{ display:grid; grid-template-columns:repeat(7, 1fr); padding-top:8px; list-style:none; font-size:13px; line-height:1.4; text-align:center; color:var(--sub); }
    .uw-alarm .days b{ display:block; min-height:1.4em; color:var(--hot); }
    .uw-alarm .side{ grid-area:side; display:flex; flex-direction:column; }
    .uw-alarm .count{ font-size:15px; }
    .uw-alarm .count b{ display:block; font-size:48px; line-height:1.2; }
    .uw-alarm .count b i{ margin-left:4px; font-size:22px; font-style:normal; }
    .uw-alarm .tell{ min-height:72px; margin-top:4px; font-size:14px; line-height:1.7; }
    .uw-alarm .num{ display:flex; align-items:center; justify-content:space-between; margin:8px 0 12px; font-size:15px; }
    .uw-alarm input{ width:84px; height:44px; margin-right:6px; padding:0 8px; border:1px solid var(--sub); border-radius:6px; background:#fff; font-size:17px; text-align:right; }
    .uw-alarm input[aria-invalid=true]{ border:2px solid var(--hot); }
    .uw-alarm button{ min-height:48px; margin-bottom:8px; border:1px solid var(--ink); border-radius:6px; background:#fff; font-size:15px; font-weight:700; cursor:pointer; }
    .uw-alarm .save{ background:var(--ink); color:#fff; }
    .uw-alarm .save[aria-disabled=true]{ border-color:var(--line); background:#eef1ec; color:var(--sub); cursor:default; }
    .uw-alarm .say{ min-height:72px; font-size:14px; line-height:1.7; }
    .uw-alarm .say.bad{ color:var(--hot); font-weight:700; }
    .uw-alarm :is(button, input):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .uw-alarm .grip:focus-visible{ clip-path:none; outline:3px solid var(--focus); outline-offset:2px; }
    .uw-alarm [hidden]{ display:none; }
    @container (max-width:720px){
      .uw-alarm .page{ grid-template-columns:minmax(0, 1fr); grid-template-areas:"head" "chart" "side"; gap:12px; padding:20px 16px; }
      .uw-alarm .chart{ padding:10px 56px 0 28px; }
      .uw-alarm .plot{ --h:240px; } .uw-alarm .plot u{ right:calc(100% + 4px); }
      .uw-alarm .grip{ width:56px; padding-left:14px; font-size:14px; } .uw-alarm .was{ font-size:12px; }
      .uw-alarm .cold .temp{ stroke-width:2.5; }
      .uw-alarm .days{ font-size:12px; }
    }
    @container (min-width:520px) and (max-width:720px){      /* 中くらいのはば：グラフの下を、左に回数、右に決める所の2列にする */
      .uw-alarm .side{ display:grid; grid-template:"count num" auto "count save" auto "tell best" auto "tell say" auto / 1fr 1fr; gap:0 32px; }
      .uw-alarm .count{ grid-area:count; } .uw-alarm .tell{ grid-area:tell; } .uw-alarm .num{ grid-area:num; margin-top:0; }
      .uw-alarm .save{ grid-area:save; } .uw-alarm .best{ grid-area:best; } .uw-alarm .say{ grid-area:say; }
    }
    @media (prefers-reduced-motion:reduce){ .uw-alarm .glide :is(.line, .cold){ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), page = $('.page'), grip = $('.grip'), num = $('input'), save = $('.save'), say = $('.say');
    const TOP = 30, LOW = 0, MAX = 15, MIN = 0;      // グラフの上はしと下はし（℃）、線を動かせる上と下（℃）。氷点下まで使う時は、LOW と MIN を -10 などにする
    const BACK = 1, LONG = 24, WEEK = '月火水木金土日';      // 静まるまでの幅（℃）、「鳴りっぱなし」とみなす長さ（30分ごとの数。24で12時間）
    // 保存する所。本物では fetch に替える（見本は1秒待つだけ。data-net="off" の時は失敗させる）
    const send = () => new Promise((ok, no) => setTimeout(() => root.dataset.net === 'off' ? no() : ok(), 1000));

    // 見本の温度：30分ごとに7日分。朝6時がいちばん低く、14時がいちばん高い。暖房が入り切りする小さなゆれも足す
    const low = [6.4, 5.2, 7.6, 2.6, 4.1, 8.3, 5.4, 6.8], high = [22, 24.5, 19, 23, 25.5, 18.5, 21.5];
    const temp = Array.from({ length:336 }, (_, i) => {
      const d = Math.floor(i / 48), h = i / 2 % 24, night = h < 7 || h > 19;
      const fall = (from, to, u) => to + (from - to) * (1 - u) ** 2.2;
      const base = h < 6 ? fall(d ? high[d - 1] : 20, low[d], (h + 10) / 16) : h < 14 ? low[d] + (high[d] - low[d]) * (1 - Math.cos(Math.PI * (h - 6) / 8)) / 2 : fall(high[d], low[d + 1], (h - 14) / 16);
      return Math.round((base + (night ? .75 : .3) * Math.sin(i * 1.35) + .35 * Math.sin(i * 2.9 + 1)) * 10) / 10;
    });
    // 線に届いたら鳴り始め、線より1℃上がるまでを1回と数える
    function rings(line){
      const out = []; let on = false;
      temp.forEach((v, i) => { if (!on && v <= line){ on = true; out.push({ i, n:0 }); } else if (on && v >= line + BACK) on = false; if (on) out.at(-1).n++; });
      return out;
    }
    const at = (v) => (TOP - v) / (TOP - LOW), y = (v) => at(v) * 300, path = temp.map((v, i) => `${i ? 'L' : 'M'}${i} ${y(v).toFixed(0)}`).join('');
    root.querySelectorAll('.temp').forEach((p) => p.setAttribute('d', path));
    const tens = []; for (let v = Math.ceil(LOW / 10) * 10; v <= TOP; v += 10) tens.push(v);
    $('.scale').innerHTML = tens.map((v) => `<u style="top:${at(v) * 100}%">${v}${v === tens.at(-1) ? '℃' : ''}</u>`).join('');
    grip.setAttribute('aria-valuemin', num.min = MIN); grip.setAttribute('aria-valuemax', num.max = MAX);
    $('.rule').setAttribute('d', tens.map((v) => `M0 ${y(v)}H336`).join('') + [1, 2, 3, 4, 5, 6].map((d) => `M${d * 48} 0V300`).join(''));
    const least = temp.indexOf(Math.min(...temp)), when = (i) => `${Math.floor(i / 48) + 1}日（${WEEK[Math.floor(i / 48)]}）${Math.floor(i / 2 % 24)}:${i % 2 ? '30' : '00'}`;
    const span = (n) => (n >= 2 ? Math.floor(n / 2) + '時間' : '') + (n % 2 ? '30分' : '');
    let line = 5, kept = 5, busy = false, alive = true;
    let start = line, typed = false, wrong = false, skip = false;   // 温度の欄：打ち始める前の線、打ったか、使えない数か、次の一押しを見送るか

    function draw(){
      const r = rings(line), n = r.length, most = Math.max(0, ...r.map((x) => x.n)), t = line.toFixed(1) + '℃';
      root.style.setProperty('--t', at(line)); root.style.setProperty('--kept', at(kept));
      grip.textContent = t; grip.setAttribute('aria-valuenow', line); grip.setAttribute('aria-valuetext', `${t}。先週なら${n}回鳴ります`);
      if (document.activeElement !== num && !wrong) num.value = line.toFixed(1);
      num.setAttribute('aria-invalid', String(wrong));
      $('.marks').innerHTML = r.map((x) => `<b style="left:${x.i / 336 * 100}%; width:${x.n / 336 * 100}%"></b>`).join('');
      $('.days').innerHTML = [...WEEK].map((w, d) => { const k = r.filter((x) => Math.floor(x.i / 48) === d).length; return `<li>${d + 1}日<br>${w}<b>${k ? k + '回' : ''}</b></li>`; }).join('');
      $('.count b').innerHTML = `${n}<i>回</i>`;
      $('.tell').textContent = n === 0 ? `1回も鳴りません。いちばん冷えた${when(least)}は${temp[least].toFixed(1)}℃でした。もっと冷えるまで気づけません。`
        : `鳴っていた時間は合わせて${span(r.reduce((a, x) => a + x.n, 0))}。` + (n >= 7 ? 'ほぼ毎晩です。多すぎると、本当に危ない夜に気づきにくくなります。' : most > LONG ? `いちばん長い時は${span(most)}、鳴りっぱなしです。いつ冷えたのかが分からなくなります。` : `線より${BACK}℃上がるまでは同じ1回とし、鳴り始めた日に数えます。`);
      $('.was').style.top = at(kept) * 100 + '%'; $('.was').hidden = kept === line; $('.was span').textContent = `いま${kept.toFixed(1)}℃`; $('.was').classList.toggle('under', line > kept);
      const same = kept === line;
      save.setAttribute('aria-disabled', String(same || busy || wrong)); save.textContent = busy ? '保存しています' : wrong ? '温度を入れ直してください' : same ? `${kept.toFixed(1)}℃で知らせています` : `${t}で知らせる`;
    }
    function tell(text, bad = false){ say.textContent = text; say.classList.toggle('bad', bad); }
    function move(v, glide = true, bad = false){ wrong = bad; typed = false; line = Math.max(MIN, Math.min(MAX, Math.round(v * 2) / 2)); page.classList.toggle('glide', glide); tell(''); draw(); }

    let from = null;                                  // 線を引っぱる。つかんだ所とのずれを保つ
    $('.line').addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); from = { y:e.clientY, v:line }; try{ $('.line').setPointerCapture(e.pointerId); }catch(x){} grip.focus({ preventScroll:true }); });
    $('.line').addEventListener('pointermove', (e) => { if (from) move(from.v - (e.clientY - from.y) / $('.plot').clientHeight * (TOP - LOW), false); });
    ['pointerup', 'pointercancel'].forEach((n) => $('.line').addEventListener(n, () => { from = null; }));
    grip.addEventListener('keydown', (e) => {
      const to = { ArrowUp:line + .5, ArrowRight:line + .5, ArrowDown:line - .5, ArrowLeft:line - .5, PageUp:line + 2, PageDown:line - 2, Home:MIN, End:MAX }[e.key];
      if (to !== undefined){ e.preventDefault(); move(to); }
    });
    // 温度の欄：打つたびに線を動かす。動かせる所から外れた数や、0.5きざみでない数の間は、線を元の所に置いて保存を止める
    function read(done){
      const v = num.valueAsNumber, none = isNaN(v) && !num.validity.badInput, out = !none && !(v >= MIN && v <= MAX), odd = !none && !out && v * 2 % 1 !== 0, stop = out || odd && !done;
      move(none || stop ? start : v, true, stop); typed = !done;
      if (stop) tell(`知らせる温度は、${MIN}〜${MAX}℃の間の、0.5きざみで入れてください。`, true);
      else if (odd) tell(`0.5℃きざみなので、${line.toFixed(1)}℃に合わせました。`);
    }
    num.addEventListener('focus', () => { start = line; });
    num.addEventListener('input', () => read(false));
    num.addEventListener('keydown', (e) => { if (e.key === 'Enter' && typed){ read(true); if (!wrong) num.value = (start = line).toFixed(1); } });
    num.addEventListener('blur', () => { if (typed) read(true); draw(); });
    // 3回までにおさまる、いちばん高い線をさがす。寒い日が続くと、高い線は一度も静まらず「1回」になるので、鳴りっぱなしになる線は選ばない
    $('.best').addEventListener('click', () => {
      const good = (v) => { const r = rings(v); return r.length <= 3 && r.every((x) => x.n <= LONG); };
      let v = MAX; while (v > MIN && !good(v)) v -= .5;
      move(v); tell(good(v) ? `${v.toFixed(1)}℃なら、3回までにおさまります。` : '3回までにおさまる線は、ありませんでした。いちばん低い線にしています。', !good(v));
    });
    // 使えない数のまま押した時は、保存しないで欄へ戻す。4.3 が 4.5 に変わったのを見てから、もう一度押してもらう
    save.addEventListener('pointerdown', () => { skip = wrong; });
    save.addEventListener('click', async () => {
      if (skip || wrong){ skip = false; return wrong ? num.focus() : undefined; }
      if (busy || kept === line) return;
      const v = line; busy = true; tell(''); draw();
      let ok = true; try{ await send(); }catch(e){ ok = false; } if (!alive) return;
      busy = false; if (ok) kept = v; draw();
      tell(ok ? `保存しました。${v.toFixed(1)}℃まで冷えたら、スマホに知らせます。` : `保存できませんでした。いまも${kept.toFixed(1)}℃で知らせています。つながりを確かめて、もう一度押してください。`, !ok);
    });
    draw();
    return () => { alive = false; };
  },
  states:[
    { t:'いまの線', note:'赤い札を上下に引っぱるか、上下の矢印キーで0.5℃ずつ動かせます。' },
    { t:'動かしている', note:'点線は、いま使っている線。動かす前とくらべられます。', do:async (u) => { await u.drag('.grip', 0, 10, 350, false); } },
    { t:'0回', note:'鳴らない線の時は、いちばん冷えた時の温度を出して、低すぎると知らせます。', do:async (u) => { u.set('input', 1); } },
    { t:'多すぎる', note:'ほぼ毎晩鳴る線です。なぜ困るのかを書きます。', do:async (u) => { u.set('input', 9); } },
    { t:'週3回までにした', note:'3回までにおさまる線の中で、いちばん高い線へ動きます。何時間も鳴りっぱなしになる線は選びません。', do:async (u) => { u.set('input', 9); await u.wait(250); u.click('.best'); } },
    { t:'保存した', note:'何度になったら、どこへ知らせるかを書きます。', do:async (u) => { u.click('.best'); u.click('.save'); await u.wait(1100); } },
    { t:'保存できない', note:'いまはどの線で動いているかも書きます。', do:async (u) => { u.root.dataset.net = 'off'; u.click('.best'); u.click('.save'); await u.wait(1100); u.root.dataset.net = 'on'; } },
  ],
  from:[['motion-signals/ui', '鳴りすぎない知らせの、幅決め', '鳴り始める線と静まる線を分け、過去の記録で回数を数える'], ['motion-signals/meter', '地震計：動かない針が、ゆれを描く', '動く線のそばに、動かない基準の線を残す']],
  recipe:[['数え方', '線に届いたら鳴り始め、線より1℃上がるまでを1回'], ['線のきざみ', '0.5℃（0〜15℃）。PageUp・PageDown は2℃。氷点下まで使う時は、コードの LOW と MIN を変える'], ['選ばない線', '1回が12時間より長く続く線。一度も静まらないと「1回」に見えてしまうため'], ['線の動き', '引っぱる間は指と同じ。キーとボタンの時は0.2秒'], ['「多すぎる」の線', '週に7回から'], ['数字の欄', '0〜15℃の外や、4.3 のような半ぱな数の間は、線を動かさず、保存も止める'], ['見本の温度', '30分ごと・336個。いちばん低いのは4日（木）4:30 の1.8℃'], ['見本の回数', '5.0℃で5回、4.0℃で3回、9.0℃で8回、1.0℃で0回']],
  reduce:'線はすべらせず、すぐ次の場所へ移します。数え方と、赤くなる所は同じです。',
  prompt:`知らせる値（しきい値）を、過去の記録のグラフの上で決める画面を作ってください。HTML・CSS・JavaScriptだけで作ります。
【場面】いちご農家の、ハウスの冷えの知らせ。先週7日分・30分ごとの温度の折れ線（0〜30℃、横は日と曜日）。氷点下にも使えるように、上下のはしは1か所で決める。
【線】赤い横線（#c01f35）と、右はしに「5.0℃」の札。はじめは5.0℃。上下の三角を付けた札を引っぱると、0〜15℃の間を0.5℃ずつ動く。折れ線は、線より下の所だけ太い赤にする。鳴っている間は、横線を10pxに太くする。曜日の下に、その日の回数を書く。
【数え方】線に届いたら鳴り始め、線より1℃上がるまでを1回と数える。「この線なら、先週は3回」と大きく出し、鳴っていた時間の合計と「線より1℃上がるまでは同じ1回」も書く。
【動き】引っぱる間は指と同時、キーとボタンでは0.2秒で動かす。いま使っている線は、灰色の点線で残す。
【状態】0回（いちばん冷えた時の温度を出す）／7回以上（多すぎるわけを書く）／保存中／保存した／保存できない（いまの線を書く）。
【ボタン】「4.0℃で知らせる」。いまの線と同じ時は「5.0℃で知らせています」にして止める。「週3回までの線にする」は、3回までで、1回が12時間をこえない線の中で、いちばん高い線へ動かす。
【使いやすさ】札は role="slider"（縦向き）で、上下キー・PageUp・Home に対応する。数字の欄でも入れられる。20や4.3の間は線を動かさず、保存を止めて、わけを赤い字で出す。
【動きを減らす設定】線はすぐ移す。`,
});

TABS.push(US.tab({
  intro:'波や計器には、<b>静まる・越える・ならす・そろう</b>という性格があります。それを、保存の表示、残り時間、グラフの線など、毎日の画面にある部品へ1つずつ移しました。上のボタンで<b>途中・失敗・空などの状態</b>を見比べ、コードはそのまま1つのファイルとして使えます。',
  sections:[
    { title:'いまの状態を知らせる', items:[IT.save, IT.offline, IT.upload] },
    { title:'音と声をあつかう', items:[IT.voice, IT.meet, IT.volume] },
    { title:'確かめて入れる', items:[IT.pass, IT.code] },
    { title:'数を読んで決める', items:[IT.table, IT.alarm] },
  ],
}));
VD.annotate(TABS, {
  '新しいパスワードの強さの目もり':{ source:[['NIST SP 800-63B-4：パスワード（英語）', 'https://pages.nist.gov/800-63-4/sp800-63b.html']], checked:'2026年12月25日' },
  '確認コードの6けたと残り時間':{ source:[['web.dev：確認コードの入力欄の作り方（英語）', 'https://web.dev/articles/sms-otp-form'], ['MDN：autocomplete の one-time-code（英語）', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete']], checked:'2026年12月25日' },
  '知らせる線を決めるグラフ':{ source:[['W3C：スライダーの作り方とキーの決まり（英語）', 'https://www.w3.org/WAI/ARIA/apg/patterns/slider/']], checked:'2026年12月25日' },
});

})();
