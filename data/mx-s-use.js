/* 波・弦・信号の動き表現集 — 実務のUI
   静まる・越える・ならす・同期する、という波や計器の性格を、どの仕事の画面にもある部品へ移した見本。
   型の使い方は data/mx-use-core.js の先頭。 */
(function(){
const IT = {};

IT.save = US.item({
  cls:'uw-save', name:'自動保存の表示', en:'Autosave status', tags:['保存', 'フォーム', '失敗', '状態の表示'],
  desc:'新聞社の記者が、原稿を書く画面です。書いている間は、題の横の線が波打ちます。<b>手が止まって1.2秒で保存が始まり、波が静まって平らになったら、全部残っています。</b>「保存しました」を大きく出さなくても、線を見れば分かります。保存できない時は線が切れ、本文の下に理由と次にすることを出します。書いている所は動かず、文も消えません。',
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
    .uw-save p{ margin:0; }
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
    .uw-save .alert button:disabled{ background:#777d84; cursor:default; }
    .uw-save .name{ display:block; margin:16px 32px 4px; font-size:13px; color:var(--sub); }
    .uw-save .title, .uw-save .body{ display:block; width:calc(100% - 64px); margin:0 32px; padding:12px 16px; border:1px solid var(--line); border-radius:2px; background:#fff; }
    .uw-save .title{ font-size:22px; font-weight:700; line-height:1.4; }
    .uw-save .body{ font-size:16px; line-height:1.9; resize:vertical; }
    .uw-save :is(input, textarea, button):focus-visible{ outline:3px solid var(--focus); outline-offset:1px; }
    .uw-save .info{ display:flex; flex-wrap:wrap; justify-content:space-between; gap:0 24px; padding:12px 32px 0; font-size:14px; color:var(--sub); font-variant-numeric:tabular-nums; }
    .uw-save .count b{ font-size:16px; color:var(--ink); }
    .uw-save [hidden]{ display:none; }
    @container (max-width:600px){
      .uw-save .bar{ flex-direction:column; align-items:flex-start; padding:12px 16px; }
      .uw-save .alert{ margin-inline:16px; padding:12px; }
      .uw-save .alert button{ width:100%; }
      .uw-save .name{ margin-inline:16px; }
      .uw-save .title, .uw-save .body{ width:calc(100% - 32px); margin-inline:16px; padding:12px; }
      .uw-save .title{ font-size:19px; }
      .uw-save .body{ height:264px; line-height:1.8; }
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
    let wait = 0, saved = text(), busy = false, minute = 13 * 60 + 8;   // 見本の時計（本物は new Date()）
    const time = () => Math.floor(minute / 60) + ':' + String(minute % 60).padStart(2, '0');

    // 波の形：1つの波が28px。はみ出す分も描いておき、流してもとぎれないようにする
    let d = 'M0 10';
    for (let x = 2; x <= 88; x += 2) d += `L${x} ${(10 + 7 * Math.sin(x / 28 * 2 * Math.PI)).toFixed(2)}`;
    $('.wave').setAttribute('d', d);

    function show(name, say){
      state.className = 'state ' + name;
      if (word.textContent !== say) word.textContent = say;
      if (name === 'failed'){
        alert.querySelector('span').textContent = `最後に保存できたのは ${last} です。書いた文はこの画面に残っています。閉じずに、つながりを確かめてください。`;
        alert.hidden = false;
      }
      if (name === 'saved') alert.hidden = true;
      again.disabled = name === 'saving'; again.textContent = name === 'saving' ? '保存しています' : 'いま保存する';
    }
    let last = '13:05';
    function touched(){
      count(); clearTimeout(wait);
      if (text() === saved && !busy) return show('saved', last + ' に保存しました');   // 元の文に戻した時は、保存し直さない
      show('writing', '書いています');
      wait = setTimeout(save, 1200);           // 手が止まって1.2秒で保存する
    }
    async function save(){
      clearTimeout(wait); if (busy) return;    // 送っている間は重ねて送らない。終わった後に、変わっていればもう一度
      const now = text(); busy = true; show('saving', '保存しています');
      try{ await send(); busy = false; saved = now; last = time(); }
      catch(e){ busy = false; return show('failed', '保存できていません'); }
      if (text() === saved) show('saved', last + ' に保存しました'); else touched();
    }
    function count(){
      // 1行12字で数える。空の行は数えない
      const n = body.value.split('\n').reduce((a, p) => a + Math.ceil([...p].length / 12), 0), want = 15;
      $('.count b').textContent = n + '行';
      $('.count span').textContent = n === want ? `予定の${want}行ちょうど` : n < want ? `予定の${want}行まで、あと${want - n}行` : `予定の${want}行より${n - want}行多い`;
    }
    [title, body].forEach((e) => e.addEventListener('input', touched));
    again.addEventListener('click', () => { save(); body.focus({ preventScroll:true }); });
    const key = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's'){ e.preventDefault(); save(); } };
    const online = () => { if (text() !== saved) save(); };   // つながり直したら、自分で保存する
    root.addEventListener('keydown', key); addEventListener('online', online);
    show('saved', last + ' に保存しました'); count();
    return () => { clearTimeout(wait); removeEventListener('online', online); };
  },
  states:[
    { t:'保存ずみ', note:'線が平らなら、全部残っています。本文に何か書いてみてください。' },
    { t:'書いている', note:'波が流れている間は、まだ保存していない文があります。', do:async (u) => { const t = u.$('.body'); t.setSelectionRange(t.value.length, t.value.length); const go = async () => { for (let i = 0; i < 4; i++) await u.type('.body', '初日は午前6時から正午まで。雨の時は屋根のある荷さばき所で開く。', 110); }; go().catch(() => 0); await u.wait(900); } },
    { t:'保存している', note:'手が止まって1.2秒。波が低くなり、保存が終わると平らになります。', do:async (u) => { u.root.dataset.wait = 8000; await u.type('.body', '駐車場は80台。', 30); await u.wait(1250); } },
    { t:'保存した', note:'時刻が新しくなりました。', do:async (u) => { await u.type('.body', '駐車場は80台。', 30); await u.wait(2500); } },
    { t:'保存できない', note:'上の線が切れ、本文の下に理由と「いま保存する」が出ます。書いている所は動きません。', do:async (u) => { u.root.dataset.net = 'off'; await u.type('.body', '駐車場は80台。', 30); await u.wait(2300); u.root.dataset.net = 'on'; } },
    { t:'もう一度保存した', note:'「いま保存する」を押した後。赤い囲みが消え、線が平らに戻ります。', do:async (u) => { u.root.dataset.net = 'off'; await u.type('.body', '駐車場は80台。', 20); await u.wait(2200); u.root.dataset.net = 'on'; await u.wait(400); u.click('.alert button'); await u.wait(1100); } },
  ],
  from:[['motion-signals/ui', '水門で切り取る、待ち時間の平均', 'ゆれている間は答えを出さず、静まった時に「決まった」と伝える'], ['motion-signals/string', 'はじいた弦：角が2つに分かれて走る', '触った時だけ線がゆれ、手を離すと静まる']],
  recipe:[['保存を始める時', '最後の入力から1.2秒後。Ctrl＋S なら、すぐ'], ['波', '1つの長さ28px・高さ14px。0.6秒で1つ分流れる'], ['静まる', '0.45秒、cubic-bezier(.2, .7, .2, 1) で高さを0へ'], ['送っている間の入力', '重ねて送らない。終わった後に、変わっていればもう一度'], ['保存できない時', '本文の下の赤い枠に、最後に保存できた時刻と、することを出す'], ['色', '地 #e9ecef／黒 #16181b／失敗 #b4141e']],
  reduce:'波を流しません。波の形・低い波・平らな線・切れた線の4つの形と、文だけで伝えます。',
  prompt:`文を書く画面に、自動保存の表示を付けてください。HTML・CSS・JavaScriptだけで作ります。
【場面】新聞社の原稿の画面。黒い帯の右はしに、幅56pxの線と「13:05 に保存しました」を並べる。下に見出しと本文の欄。
【動き】書いている間は、線が小さな波になって左へ流れる（1つ28px、0.6秒）。最後の入力から1.2秒たったら保存を始め、波を低くする。保存が終わったら0.45秒で平らにして、新しい時刻を出す。
【状態】保存ずみ／書いている／保存している／保存できない。できない時は線の真ん中を切って×を出し、本文の下の赤い枠に「保存できていません。最後に保存できたのは13:05です。書いた文はこの画面に残っています」と「いま保存する」ボタンを出す。
【決まり】送っている間は重ねて送らない。その間に書いた分は、終わってからもう一度保存する。元の文に戻した時は保存しない。Ctrl＋S ですぐ保存する。つながり直したら自分で保存する。
【使いやすさ】状態の文は role="status"、失敗の枠は role="alert" にする。枠が出ても、書いている欄の位置を動かさない。
【動きを減らす設定】波を流さず、線の形と文だけで伝える。`,
});

IT.offline = US.item({
  cls:'uw-off', name:'つながらない時の帯と、つなぎ直し', en:'Offline banner with backoff', tags:['通信', 'お知らせの帯', '再接続', '失敗'],
  desc:'食堂の人が持つ、注文の端末です。無線が切れても注文は止まりません。<b>端末に預かっておき、つながったら古い順に厨房へ送ります。</b>つなぎ直しは2・4・8・16・30秒と間をのばします。帯の線は、その間かくを同じ縮尺で描いた物。黒い線が次の目もりに届くと、もう一度つなぎます。「いつまで待つのか」が見えるので、同じボタンを何度も押さずにすみます。',
  html:`
    <section class="page">
      <div class="top"><b>山ねこ食堂</b><span class="link"></span></div>
      <div class="band">
        <div class="in">
          <p class="msg" role="status"><b></b><span></span></p>
          <p class="next"><span>次のつなぎ直し<b></b></span><button type="button">今すぐつなぐ</button></p>
          <div class="line" aria-hidden="true"><i class="fill"></i></div>
        </div>
      </div>
      <div class="cols">
        <form class="order">
          <h3><b class="no"></b>番テーブル</h3>
          <ul class="items"></ul>
          <button type="submit" class="send">この注文を厨房へ送る</button>
        </form>
        <div class="past">
          <h3>送った注文</h3>
          <ol class="log"></ol>
        </div>
      </div>
    </section>`,
  css:`
    .uw-off{
      --ink:#141414; --sub:#5b5b57; --line:#d9d9d4;
      --warn:#ffd21a;        /* つながらない時だけ使う色 */
      --focus:#0a58ca;
      color:var(--ink); background:#fff;
    }
    .uw-off :is(p, h3, ol, ul){ margin:0; padding:0; list-style:none; }
    .uw-off .top{ display:flex; justify-content:space-between; gap:16px; padding:12px 24px; background:var(--ink); color:#fff; font-size:15px; font-variant-numeric:tabular-nums; }
    /* 帯：高さ0から開く。閉じている間は、中のボタンも押せなくする */
    .uw-off .band{ display:grid; grid-template-rows:0fr; visibility:hidden; background:var(--warn); transition:grid-template-rows .3s cubic-bezier(.2, .7, .2, 1), visibility .3s; }
    .uw-off .band.on{ grid-template-rows:1fr; visibility:visible; }
    .uw-off .in{ min-height:0; overflow:hidden; display:grid; grid-template-columns:1fr auto; gap:0 24px; align-items:center; padding:0 24px; }
    .uw-off .msg{ padding:12px 0; font-size:15px; line-height:1.6; }
    .uw-off .msg b{ display:block; font-size:19px; line-height:1.4; }
    .uw-off .next{ display:flex; align-items:center; gap:20px; font-size:13px; line-height:1.4; font-variant-numeric:tabular-nums; }
    .uw-off .next b{ display:block; font-size:24px; line-height:1.25; }
    .uw-off .next button{ min-width:136px; min-height:48px; border:2px solid var(--ink); border-radius:4px; background:transparent; font-size:16px; font-weight:700; cursor:pointer; }
    .uw-off .next button:hover{ background:var(--ink); color:#fff; }
    .uw-off .next button[aria-disabled=true]{ border-color:transparent; background:transparent; color:var(--ink); cursor:default; }
    /* 間かくの線。目もりの場所は、本当の秒数に比べて置く */
    .uw-off .line{ grid-column:1 / -1; position:relative; height:36px; margin-bottom:4px; font-size:12px; line-height:1; font-variant-numeric:tabular-nums; }
    .uw-off .line::before, .uw-off .fill{ content:""; position:absolute; left:0; right:0; top:6px; height:4px; background:rgb(0 0 0 / .18); }
    .uw-off .fill{ background:var(--ink); transform:scaleX(0); transform-origin:left; }
    .uw-off .line u{ position:absolute; top:0; width:3px; height:16px; margin-left:-3px; background:var(--ink); opacity:.4; text-decoration:none; }
    .uw-off .line u:first-of-type{ margin-left:0; }
    .uw-off .line u.did{ opacity:1; }
    .uw-off .line span{ position:absolute; top:20px; transform:translateX(-50%); white-space:nowrap; }
    .uw-off .ok{ background:#e7e7e2; }
    .uw-off .ok :is(.next, .line){ display:none; }
    .uw-off .cols{ display:grid; grid-template-columns:minmax(0, 5fr) minmax(0, 7fr); }
    .uw-off .order{ display:flex; flex-direction:column; padding:20px 24px 24px; border-right:1px solid var(--line); }
    .uw-off h3{ font-size:16px; line-height:40px; }
    .uw-off .no{ margin-right:4px; font-size:36px; font-weight:800; vertical-align:-2px; }
    .uw-off .items{ margin:8px 0 20px; }
    .uw-off .items li{ display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid var(--line); font-size:17px; }
    .uw-off .items b{ font-variant-numeric:tabular-nums; }
    .uw-off .send{ min-height:56px; border:0; border-radius:4px; background:var(--ink); color:#fff; font-size:17px; font-weight:700; cursor:pointer; }
    .uw-off .send:hover{ background:#3a3a38; }
    .uw-off .past{ padding:20px 24px 24px; }
    .uw-off .log{ margin-top:8px; }
    .uw-off .log li{ display:grid; grid-template-columns:52px 56px 1fr auto; align-items:center; gap:12px; min-height:48px; border-bottom:1px solid var(--line); font-size:15px; font-variant-numeric:tabular-nums; }
    .uw-off .log b{ font-size:17px; }
    .uw-off .log span{ color:var(--sub); }
    .uw-off .log em{ font-style:normal; font-size:14px; }
    .uw-off .log .hold em{ padding:4px 12px; background:var(--warn); font-weight:700; }
    .uw-off :is(.send, .next button):focus-visible{ outline:3px solid var(--focus); outline-offset:3px; }
    @container (max-width:640px){
      .uw-off .top{ padding:12px 16px; }
      .uw-off .in{ grid-template-columns:1fr; padding:0 16px; }
      .uw-off .next{ justify-content:space-between; padding-bottom:12px; }
      .uw-off .cols{ grid-template-columns:1fr; }
      .uw-off .order{ padding:12px 16px 20px; border-right:0; border-bottom:8px solid #ecece8; }
      .uw-off .past{ padding:12px 16px 16px; }
      .uw-off .log li{ grid-template-columns:44px 44px 1fr auto; gap:8px; }
    }
    @media (prefers-reduced-motion:reduce){ .uw-off .band{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), band = $('.band'), line = $('.line'), fill = $('.fill'), again = $('.next button');
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    // つながるかを確かめる所。本物では、自分のサーバーの軽いページを fetch する（見本は data-net="off" の間、つながらない）
    const reach = () => new Promise((ok) => setTimeout(() => ok(navigator.onLine && root.dataset.net !== 'off'), 800));
    const GAP = [2, 4, 8, 16, 30];              // つなぎ直すまでの秒。30秒より先は、のばさない
    const at = GAP.reduce((a, s) => [...a, a.at(-1) + s], [0]), ALL = at.at(-1), pc = (s) => s / ALL * 100 + '%';
    at.forEach((s, i) => line.insertAdjacentHTML('beforeend', `<u style="left:${pc(s)}"></u>` + (GAP[i] >= 8 ? `<span style="left:${pc(s + GAP[i] / 2)}">${GAP[i]}秒</span>` : '')));
    const ticks = [...line.querySelectorAll('u')];
    let online = true, tries = 0, until = 0, timer = 0, clock = 0, run = null, alive = true, flow = false;

    /* ---- つながり ---- */
    function say(title, text){ $('.msg b').textContent = title; $('.msg span').textContent = text; }
    const held = () => log.filter((o) => o.state !== 'sent');
    const keep = () => say('つながっていません', held().length ? `注文${held().length}件を、この端末に預かっています。つながったら順に送ります。` : '注文はそのまま取れます。端末に預かり、つながったら送ります。');
    function lost(){
      if (!online) return keep();
      online = false; tries = 0; clearTimeout(clock); band.className = 'band on'; keep(); plan(); paint();
    }
    function plan(){                             // 次につなぐ時を決めて、線をそこまで伸ばす
      const k = Math.min(tries, GAP.length - 1); tries++;
      until = Date.now() + GAP[k] * 1000; clearTimeout(timer); timer = setTimeout(retry, GAP[k] * 1000);
      ticks.forEach((t, i) => t.classList.toggle('did', i <= k));
      run?.cancel();
      run = fill.animate([{ transform:`scaleX(${at[k] / ALL})` }, { transform:`scaleX(${at[k + 1] / ALL})` }], { duration:GAP[k] * 1000, fill:'forwards', easing:calm ? `steps(${Math.min(GAP[k], 8)})` : 'linear' });
      again.removeAttribute('aria-disabled'); again.textContent = '今すぐつなぐ'; count();
    }
    const count = () => { if (!online && until) $('.next b').textContent = Math.max(1, Math.ceil((until - Date.now()) / 1000)) + '秒後'; };
    async function retry(){
      if (online || !until) return;
      clearTimeout(timer); until = 0; run.finish(); ticks[Math.min(tries, GAP.length)].classList.add('did');
      again.setAttribute('aria-disabled', 'true'); again.textContent = 'ためしています'; $('.next b').textContent = 'いま';
      const ok = await reach(); if (!alive) return;
      ok ? back() : plan();
    }
    async function back(){
      online = true; band.classList.add('ok'); paint();
      if (band.contains(document.activeElement)) $('.send').focus({ preventScroll:true });
      const n = held().length;
      say('つながりました', n ? `預かっていた注文${n}件を、古い順に送っています。` : '注文は、すぐ厨房へ届きます。');
      await flush(); if (!alive || !online) return;
      if (n) say('つながりました', `預かっていた注文${n}件を、厨房へ送りました。`);
      clock = setTimeout(() => { band.className = 'band'; }, 3000);
    }

    /* ---- 注文 ---- */
    const NEXT = [['5', '肉豆腐 2|ポテトサラダ 1|瓶ビール 2'], ['2', '焼きおにぎり 3|豚汁 3|冷やしトマト 1'], ['8', 'さばの塩焼き 1|ごはん 1|麦茶 2']].map(([no, s]) => ({ no, items:s.split('|').map((x) => x.split(' ')) }));
    const log = [['18:31', '1', 4], ['18:36', '7', 2], ['18:40', '3', 5]].map(([time, no, n]) => ({ time, no, n, state:'sent' }));
    let next = 0, minute = 18 * 60 + 44;         // 見本の時計（本物は new Date()）
    const time = () => Math.floor(minute / 60) + ':' + String(minute % 60).padStart(2, '0');
    const WORD = { sent:'送った', going:'送っています', hold:'預かり中' };
    function paint(){
      const o = NEXT[next % NEXT.length];
      $('.no').textContent = o.no;
      $('.items').innerHTML = o.items.map(([name, n]) => `<li>${name}<b>${n}</b></li>`).join('');
      $('.log').innerHTML = log.slice(-5).reverse().map((x) => `<li class="${x.state}">${x.time}<b>${x.no}番</b><span>${x.n}品</span><em>${WORD[x.state]}</em></li>`).join('');
      $('.link').textContent = online ? '厨房とつながっています' : '厨房とつながっていません';
    }
    $('.order').addEventListener('submit', (e) => {
      e.preventDefault(); const o = NEXT[next++ % NEXT.length];
      log.push({ time:time(), no:o.no, n:o.items.reduce((a, x) => a + +x[1], 0), state:online ? 'going' : 'hold' }); minute++;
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
    return () => { alive = false; clearInterval(tick); clearTimeout(timer); clearTimeout(clock); removeEventListener('offline', lost); removeEventListener('online', retry); };
  },
  states:[
    { t:'つながっている', note:'帯は出しません。右上に小さく「つながっています」とだけ書きます。' },
    { t:'切れた', note:'黄色い帯が出ます。黒い線が次の目もりに届くと、つなぎ直します。注文の続きも取れます。', do:async (u) => { u.root.dataset.net = 'off'; u.click('.send'); await u.wait(2000); } },
    { t:'何度も失敗した', note:'2・4・8秒と失敗したあと。間がのび、注文は2件たまりました。', do:async (u) => { u.root.dataset.net = 'off'; u.click('.send'); await u.wait(850); u.click('.send'); for (let i = 0; i < 3; i++){ await u.wait(120); u.click('.next button'); await u.wait(850); } await u.wait(2500); } },
    { t:'ためしている', note:'「今すぐつなぐ」を押した所。結果が出るまでは、重ねて押せません。', do:async (u) => { u.root.dataset.net = 'off'; u.click('.send'); await u.wait(1700); u.click('.next button'); } },
    { t:'つながった', note:'預かっていた注文を、古い順に送ります。', do:async (u) => { u.root.dataset.net = 'off'; u.click('.send'); await u.wait(850); u.click('.send'); await u.wait(200); u.root.dataset.net = 'on'; u.click('.next button'); await u.wait(950); } },
    { t:'全部送った', note:'送り終えて3秒たつと、帯は閉じます。', do:async (u) => { u.root.dataset.net = 'off'; u.click('.send'); await u.wait(850); u.click('.send'); await u.wait(200); u.root.dataset.net = 'on'; u.click('.next button'); await u.wait(2700); } },
  ],
  from:[['motion-signals/sound', 'ホールの響き：1回の拍手が、折れて重なる', '届いた時刻を、時間の線の上に1本ずつ立てる'], ['motion-signals/meter', '船のレーダー：線が通った所だけ、新しくなる', '線が目もりに届いた時に、状態が新しくなる']],
  recipe:[['つなぎ直す間かく', '2・4・8・16・30秒。その後は30秒ごと'], ['線の目もり', '合計60秒を帯の幅いっぱいに。0・2・6・14・30・60秒の所'], ['帯の開閉', '0.3秒、cubic-bezier(.2, .7, .2, 1)'], ['送る順', '古い順に1件ずつ。途中で切れたら、残りは預かる'], ['帯を閉じる', '送り終えて3秒後'], ['色', '黄 #ffd21a はつながらない時だけ。ほかは黒 #141414 と白']],
  reduce:'帯はすぐ出します。線はなめらかに伸ばさず、1目もり分を2〜8段で進めます。残りの秒数は同じように出ます。',
  prompt:`通信が切れた時に出る帯と、自動のつなぎ直しを作ってください。HTML・CSS・JavaScriptだけで作ります。
【場面】食堂の注文の端末。左にいまのテーブルの注文と「この注文を厨房へ送る」、右に送った注文の一覧。
【切れた時】画面の上に黄色い帯（#ffd21a、黒い字）を0.3秒で開く。「つながっていません」「注文2件を、この端末に預かっています。つながったら順に送ります」「次のつなぎ直し 8秒後」と、「今すぐつなぐ」ボタンを置く。注文は止めず、一覧で「預かり中」と出す。
【つなぎ直し】2・4・8・16・30秒と間をのばし、その後は30秒ごと。帯の下に60秒分の線を引き、つなぐ時刻に目もりを立て、黒い線を同じ速さで伸ばす。目もりの場所は本当の秒数に合わせる。
【つながった時】帯を灰色に変え、預かった注文を古い順に1件ずつ送る。途中で切れたら残りはまた預かる。全部送って3秒後に閉じる。
【使いやすさ】帯の文だけを role="status" にし、秒数は読み上げない。ためしている間はボタンを重ねて押せなくする。offline・online の出来事でも動かす。
【動きを減らす設定】帯はすぐ出し、線は段で進める。`,
});

IT.voice = US.item({
  cls:'uw-voice', name:'音声メッセージの再生と波形', en:'Voice message player', tags:['音声', '再生', 'スライダー', '波形'],
  desc:'訪問看護の人が、次の担当へ声で残した申し送りです。<b>波形のくぼみは、話の切れ目。</b>押すとその場所から聞けるので、聞きのがした1文へすぐ戻れます。針が通った所だけ濃くなり、飛ばした所は薄いまま残るので、聞きのがしが残りません。音を出せない場所のために、話した文も一緒に進みます（見本は音を鳴らさず、時間だけを進めます）。',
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
    .uw-voice h3, .uw-voice p{ margin:0; }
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
    .uw-voice li{ display:grid; grid-template-columns:48px 1fr auto; grid-template-areas:"play head info" "play wave wave" ". said said"; column-gap:16px; align-items:center; padding:12px 0; border-top:1px solid var(--line); }
    .uw-voice .play{ grid-area:play; position:relative; width:48px; height:48px; padding:0; border:0; border-radius:50%; background:var(--main); color:#fff; cursor:pointer; }
    .uw-voice .play:hover{ background:#084f44; }
    .uw-voice .play svg{ display:block; width:24px; height:24px; margin:auto; fill:currentColor; }
    .uw-voice .play .bars, .uw-voice :is(.playing, .loading) .tri{ display:none; }
    .uw-voice :is(.playing, .loading) .bars{ display:block; }
    .uw-voice .loading .play::after{ content:""; position:absolute; inset:-5px; border:2px solid var(--yet); border-top-color:var(--main); border-radius:50%; animation:uw-voice-turn .9s linear infinite; }
    @keyframes uw-voice-turn{ to{ transform:rotate(1turn); } }
    .uw-voice .head{ grid-area:head; font-size:14px; color:var(--sub); }
    .uw-voice .head b{ margin-right:12px; font-size:16px; color:var(--ink); }
    .uw-voice .info{ grid-area:info; display:flex; gap:16px; font-size:14px; color:var(--sub); font-variant-numeric:tabular-nums; }
    .uw-voice .info .new{ color:var(--main); font-weight:700; }
    .uw-voice .wave{ grid-area:wave; position:relative; height:44px; cursor:pointer; touch-action:pan-y; border-radius:4px; }
    .uw-voice .wave svg{ display:block; width:100%; height:44px; padding:4px 0; overflow:visible; }
    .uw-voice .wave path{ stroke:var(--yet); stroke-width:3px; vector-effect:non-scaling-stroke; transition:stroke .15s; }
    .uw-voice .wave path.ok{ stroke:var(--main); }
    .uw-voice .wave i{ position:absolute; top:0; bottom:0; left:calc(var(--uw-voice-at) * 100%); width:2px; margin-left:-1px; background:var(--ink); opacity:0; }
    .uw-voice .open .wave i{ opacity:1; }
    .uw-voice .said{ grid-area:said; display:none; padding:4px 0 8px; font-size:15px; line-height:1.8; color:var(--sub); }
    .uw-voice .open .said{ display:block; }
    .uw-voice .said .on{ color:var(--ink); background:#dcebe7; box-shadow:0 0 0 3px #dcebe7; }
    .uw-voice .err{ grid-area:said; display:flex; flex-wrap:wrap; align-items:center; gap:4px 16px; font-size:15px; color:var(--bad); }
    .uw-voice .err button{ min-height:44px; padding:0 16px; border:1px solid var(--bad); border-radius:8px; background:#fff; font-size:14px; font-weight:700; cursor:pointer; }
    .uw-voice :is(button, .wave):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
    .uw-voice [hidden], .uw-voice .open .said[hidden]{ display:none; }
    @container (max-width:600px){
      .uw-voice .page{ padding:20px 16px 8px; }
      .uw-voice li{ grid-template-columns:48px 1fr; column-gap:12px; grid-template-areas:"play head" "play wave" ". info" "said said"; }
      .uw-voice .info{ justify-content:space-between; }
      .uw-voice .wave path{ stroke-width:1.5px; }
    }
    @media (prefers-reduced-motion:reduce){ .uw-voice .loading .play::after{ animation-timing-function:steps(4); animation-duration:4s; } }`,
  js:(root) => {
    // 本物では、ここで音のファイルを読みこむ。見本は0.7秒待つだけ（data-net="off" の時は失敗させる）
    const load = () => new Promise((ok, no) => setTimeout(() => root.dataset.net === 'off' ? no() : ok(), root.dataset.wait || 700));
    const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let speed = 1;
    const all = [...root.querySelectorAll('.list li')].map(player);
    const timer = setInterval(() => all.forEach((p) => p.draw()), 200);
    root.querySelectorAll('.speed input').forEach((r) => r.addEventListener('change', () => { speed = +r.value; all.forEach((p) => p.rate()); }));

    function player(li){
      const who = li.dataset.who, words = [...li.querySelectorAll('.said span')];
      li.querySelector('.head').insertAdjacentHTML('beforebegin', '<button type="button" class="play"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="tri" d="M8 5l12 7-12 7z"/><path class="bars" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg></button>');
      li.querySelector('.head').insertAdjacentHTML('afterend', '<p class="info"><span class="mark"></span><span class="time"></span></p><div class="wave" role="slider" tabindex="0" aria-valuemin="0"></div>');
      li.insertAdjacentHTML('beforeend', '<p class="err" role="alert" hidden>読み込めませんでした。電波のよい所で、もう一度ためしてください。<button type="button">もう一度読み込む</button></p>');
      const $ = (q) => li.querySelector(q), wave = $('.wave'), play = $('.play'), err = $('.err'), mark = $('.mark');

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
      let state = '', ready = false, last = 0;
      const now = () => (clip.currentTime || 0) / 1000;
      const set = (s) => {
        state = s; ['loading', 'playing'].forEach((c) => li.classList.toggle(c, c === s));
        err.hidden = s !== 'error'; $('.said').hidden = s === 'error';
        play.setAttribute('aria-label', who + 'さんの声を' + (s === 'playing' || s === 'loading' ? '止める' : s === 'done' ? 'もう一度聞く' : '再生する'));
        draw();
      };
      function draw(){
        const t = Math.min(len, now());
        // 前に見た時から、いままでに針が通った棒だけを濃くする。飛ばした所は薄いまま
        if (state === 'playing') for (let i = Math.floor(last / len * 96); i < t / len * 96 - .5; i++) bars[i].classList.add('ok');
        last = t;
        const rest = bars.filter((b) => !b.classList.contains('ok')).length;
        words.forEach((w, i) => w.classList.toggle('on', t > 0 && state !== 'done' && t >= from[i] && t < (from[i + 1] ?? len + 1)));
        mark.textContent = state === 'loading' ? '読み込み中' : !rest ? '聞いた' : rest === 96 ? '未再生' : 'まだの所 ' + clock(Math.ceil(rest / 96 * len));
        mark.classList.toggle('new', !!rest);
        $('.time').textContent = (t > 0 ? clock(t) + ' / ' : '') + clock(len);
        wave.setAttribute('aria-valuenow', Math.floor(t)); wave.setAttribute('aria-valuetext', `${clock(len)}のうち${clock(t)}`);
      }
      function open(){ all.forEach((p) => p.li.classList.toggle('open', p.li === li)); }
      function pause(){ if (state === 'playing' || state === 'loading'){ clip.pause(); set('paused'); } }
      async function start(){
        all.forEach((p) => p.li !== li && p.pause()); open();
        if (!ready){
          set('loading');
          try{ await load(); ready = true; }catch(e){ if (state === 'loading') set('error'); return; }
          if (state !== 'loading') return;   // 待っている間に止めた
        }
        if (now() >= len - .05) clip.currentTime = 0;
        last = now(); clip.playbackRate = speed; clip.play(); set('playing');
      }
      function seek(t){ open(); clip.currentTime = Math.max(0, Math.min(len - .01, t)) * 1000; last = now(); if (state === 'done') set('paused'); draw(); }

      clip.onfinish = () => { draw(); set('done'); };
      play.addEventListener('click', () => state === 'playing' || state === 'loading' ? pause() : start());
      err.querySelector('button').addEventListener('click', () => { play.focus(); start(); });
      const point = (e) => { const r = wave.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * len); };
      wave.addEventListener('pointerdown', (e) => { if (e.button) return; try{ wave.setPointerCapture(e.pointerId); }catch(x){} wave.dataset.drag = 1; point(e); });
      wave.addEventListener('pointermove', (e) => { if (wave.dataset.drag) point(e); });
      ['pointerup', 'pointercancel'].forEach((n) => wave.addEventListener(n, () => { delete wave.dataset.drag; }));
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
    { t:'ふつう', note:'丸いボタンで再生します。波形を押すか、左右の矢印キーで、聞く場所を動かせます。' },
    { t:'再生中', note:'針が通った所が濃くなり、いま話している文に色が付きます。', do:async (u) => { u.click('li .play'); await u.wait(760); u.root.querySelector('.wave').getAnimations()[0].currentTime = 0; u.click('.speed label:last-child input'); await u.wait(3300); } },
    { t:'先へ飛ばした', note:'飛ばした所は薄いまま。「まだの所」の秒数も残るので、聞きのがしに気づけます。', do:async (u) => { u.click('.speed label:last-child input'); u.click('li .play'); await u.wait(3300); const w = u.$('.wave'), r = w.getBoundingClientRect(); w.dispatchEvent(new PointerEvent('pointerdown', { bubbles:true, clientX:r.left + r.width * .7, clientY:r.top + 20, pointerId:1 })); u.up('.wave'); await u.wait(1100); u.click('li .play'); } },
    { t:'聞き終えた', note:'全部の所を聞くと「聞いた」に変わります。', do:async (u) => { u.click('li:last-child .play'); await u.wait(760); const c = u.$('li:last-child .wave').getAnimations()[0]; c.playbackRate = 6; await u.wait(2200); } },
    { t:'読み込み中', note:'押してすぐ、ボタンが「止める」に変わります。もう一度押せば、読み込みを取りやめます。', do:(u) => { u.root.dataset.wait = 20000; u.click('li:nth-child(2) .play'); } },
    { t:'読み込めない', note:'電波が切れた時。何が起きたかと、することを、その行の中に出します。', do:async (u) => { u.root.dataset.net = 'off'; u.click('li:nth-child(2) .play'); await u.wait(800); u.root.dataset.net = 'on'; } },
  ],
  from:[['motion-signals/sound', 'うぐいすの声を、筆が書く', '声の強さを線の高さに、息つぎを線の切れ目にする'], ['motion-signals/meter', '日照計：太陽が自分で線を焼く', '通った所だけに跡が残り、とぎれた所はとぎれたまま残す']],
  recipe:[['波形', '96本。録音の長さを96に分け、その時の声の強さを高さにする'], ['色', 'まだ #c6d6d1／聞いた #0a6658。0.15秒で変わる'], ['矢印キー', '左右で1秒、PageUp・PageDown で5秒、Home・End で端へ'], ['速さ', '1倍・1.5倍・2倍。途中で変えても、場所はずれない'], ['「聞いた」の決まり', '針が通った棒だけを数える。96本そろうと「聞いた」'], ['ボタンの大きさ', '48×48px。波形の押せる高さは44px']],
  reduce:'針をなめらかに流さず、1秒ごとに1目もりずつ進めます。読み込み中の輪は、1秒に4分の1ずつ進めます。',
  prompt:`音声メッセージの一覧に、波形つきの再生の部品を作ってください。HTML・CSS・JavaScriptだけで作ります。
【場面】訪問看護の申し送り。名前、時刻、丸い再生ボタン（48px）、波形、時間、話した文を1行ずつ並べる。
【波形】録音の長さを96に分け、声の強さを縦の線の高さにする。まだの所は薄い灰緑、再生して針が通った棒だけを濃い緑にする。飛ばした所は薄いまま残す。
【動き】位置は1つのアニメーション（element.animate）に持たせ、再生・停止・速さ（1倍・1.5倍・2倍）・場所の移動を、そのアニメーションの操作で行う。再生中の文だけ背景に薄い色を付ける。
【決まり】1つを再生したら、ほかは止める。まだの所が残っている間は「まだの所 0:07」、全部聞いたら「聞いた」と出す。
【状態】まだ／読み込み中／再生中／聞き終えた／読み込めない（理由と「もう一度読み込む」ボタンをその行に出す）。
【使いやすさ】波形は role="slider" にし、左右キーで1秒、PageUp・PageDownで5秒、Home・Endで端へ動かす。aria-valuetext は「0:24のうち0:05」の形にする。スマホでは時間を波形の下へ移す。
【動きを減らす設定】針は1秒ごとに進める。`,
});

TABS.push(US.tab({
  intro:'波や計器には、<b>静まる・越える・ならす・そろう</b>という性格があります。それを、保存の表示、残り時間、グラフの線など、毎日の画面にある部品へ1つずつ移しました。上のボタンで、途中・失敗・空などの状態を見比べられます。',
  sections:[
    { title:'いまの状態を知らせる', items:[IT.save, IT.offline] },
    { title:'音と声をあつかう', items:[IT.voice] },
  ],
}));
})();
