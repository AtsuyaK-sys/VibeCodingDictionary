/* 波・弦・信号の動き表現集 — 実務のUI
   静まる・越える・ならす・同期する、という波や計器の性格を、どの仕事の画面にもある部品へ移した見本。
   型の使い方は data/mx-use-core.js の先頭。 */
(function(){
const IT = {};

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
    .uw-voice li{ display:grid; grid-template-columns:48px 1fr auto; grid-template-areas:"play head meta" "play wave wave" ". said said"; column-gap:16px; align-items:center; padding:12px 0; border-top:1px solid var(--line); }
    .uw-voice .play{ grid-area:play; position:relative; width:48px; height:48px; padding:0; border:0; border-radius:50%; background:var(--main); color:#fff; cursor:pointer; }
    .uw-voice .play:hover{ background:#084f44; }
    .uw-voice .play svg{ display:block; width:24px; height:24px; margin:auto; fill:currentColor; }
    .uw-voice .play .bars, .uw-voice :is(.playing, .loading) .tri{ display:none; }
    .uw-voice :is(.playing, .loading) .bars{ display:block; }
    .uw-voice .loading .play::after{ content:""; position:absolute; inset:-5px; border:2px solid var(--yet); border-top-color:var(--main); border-radius:50%; animation:uw-voice-turn .9s linear infinite; }
    @keyframes uw-voice-turn{ to{ transform:rotate(1turn); } }
    .uw-voice .head{ grid-area:head; font-size:14px; color:var(--sub); }
    .uw-voice .head b{ margin-right:12px; font-size:16px; color:var(--ink); }
    .uw-voice .meta{ grid-area:meta; display:flex; gap:16px; font-size:14px; color:var(--sub); font-variant-numeric:tabular-nums; }
    .uw-voice .meta .new{ color:var(--main); font-weight:700; }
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
      .uw-voice li{ grid-template-columns:48px 1fr; column-gap:12px; grid-template-areas:"play head" "play wave" ". meta" "said said"; }
      .uw-voice .meta{ justify-content:space-between; }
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
      li.querySelector('.head').insertAdjacentHTML('afterend', '<p class="meta"><span class="mark"></span><span class="time"></span></p><div class="wave" role="slider" tabindex="0" aria-valuemin="0"></div>');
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
    { title:'音と声をあつかう', items:[IT.voice] },
  ],
}));
})();
