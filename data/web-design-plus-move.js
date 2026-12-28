/* Webデザイン・アニメーション辞典 — あとから足した項目：アニメーション・ホバー（data/web-design-core.js の型で書く） */
(function(){
const SEEN = '2026年12月28日';   // 出典を確かめた日

WD.add('anim', { title:'動きを組み立てる', note:'名前の付いた動きを1つ使うだけでなく、道・コマ・重ね方・始まる所・休み方・形を自分で決めるための6つです。どれも、CSSの1行を替えるだけで見え方が大きく変わります。', items:[

/* ---------- 1. 道に沿って進む ---------- */
WD.item({
  cls:'wd-ferry', name:'道に沿って進む（offset-path）', en:'CSS motion path (offset-path)', tags:['地図','案内図'], hint:'向きを切りかえる',
  desc:'曲がった線を1本決めて、その<b>道の上を物に進ませる</b>。向きも、道に合わせてひとりでに曲がる。船やバスの路線図、配達の道のり、手順の案内に。',
  prompt:'島めぐりの航路図を作って。点線の航路の上を、上から見た船が12秒で1周し、3つの港で少しずつ止まるようにして。CSSの offset-path に点線と同じ path() を入れ、offset-distance を0%から100%へ動かして。船の向きは offset-rotate: auto で航路に合わせて。',
  html:`
    <div class="sea" aria-hidden="true">
      <svg width="520" height="230" viewBox="0 0 520 230">
        <g class="land">
          <path d="M214 122c6-18 34-24 58-20s52-4 58 14-22 26-48 22-28 12-46 6-28-8-22-22z"/>
          <path d="M392-10c-6 24 2 40 20 52s16 44 40 52 40 30 80 26V-10z"/>
          <path d="M-10 92c30-10 48 0 58 18s34 22 38 44-14 30-20 50 0 20 0 40H-10z"/>
          <path d="M346 212c12-12 40-10 52 0s10 40 10 40h-70s-4-28 8-40z"/>
        </g>
        <path class="route" d="M149 122C151 84 212 74 256 78S348 48 371 82 353 160 309 158 239 170 207 166 147 162 149 122Z"/>
        <g class="port"><circle cx="149" cy="122" r="5"/><circle cx="371" cy="82" r="5"/><circle cx="309" cy="158" r="5"/></g>
      </svg>
      <span style="left:250px; top:107px">小梅島</span>
      <div class="ship">
        <svg width="52" height="26" viewBox="-26 -13 52 26">
          <path class="wake" d="M-13-6-31-10Q-26 0-31 10L-13 6Z"/>
          <path class="hull" d="M-15-7H6Q17-6 22 0 17 6 6 7H-15Q-18 0-15-7Z"/>
          <path class="cabin" d="M-10-4H4V4H-10Z"/>
        </svg>
      </div>
    </div>
    <h5>島めぐり航路<small>1周 45分　800円</small></h5>
    <button type="button" aria-pressed="true">船の向きを道に合わせる</button>`,
  css:`
    .wd-ferry{ --sea:#0f6474; --shoal:#3d8f98; --red:#e8492b; background:var(--sea); color:#fff; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .wd-ferry .sea{ position:absolute; left:50%; top:-8px; width:520px; height:230px; margin-left:-260px; }

    /* ここが主役：点線と同じ線を offset-path に入れ、offset-distance（どこまで進んだか）を動かす */
    .wd-ferry .ship{
      position:absolute; left:0; top:0;
      offset-path:path("M149 122C151 84 212 74 256 78S348 48 371 82 353 160 309 158 239 170 207 166 147 162 149 122Z");
      offset-rotate:auto;
      animation:wd-ferry-go 12s ease-in-out infinite;
    }
    .wd-ferry.flat .ship{ offset-rotate:0deg; }   /* 比べるため：いつも右を向いたまま */
    @keyframes wd-ferry-go{
      0%{ offset-distance:0%; }
      40%, 45%{ offset-distance:45%; }     /* 同じ値を2回書くと、その間は止まる（港） */
      65%, 70%{ offset-distance:66%; }
      96%, 100%{ offset-distance:100%; }
    }

    .wd-ferry svg{ display:block; overflow:visible; }
    .wd-ferry .land path{ fill:#dfe5b4; stroke:var(--shoal); stroke-width:12; paint-order:stroke; stroke-linejoin:round; }
    .wd-ferry .route{ fill:none; stroke:#fff; stroke-width:2; stroke-dasharray:1 7; stroke-linecap:round; }
    .wd-ferry .port circle{ fill:var(--sea); stroke:#fff; stroke-width:2.5; }
    .wd-ferry .sea span{ position:absolute; color:#26430f; font-size:13px; font-weight:700; }
    .wd-ferry .hull{ fill:#fff; stroke:var(--red); stroke-width:3; }
    .wd-ferry .cabin{ fill:var(--red); }
    .wd-ferry .wake{ fill:#fff; opacity:.35; }
    .wd-ferry h5{ position:absolute; left:14px; top:10px; margin:0; font-size:19px; font-weight:900; line-height:1.4; }
    .wd-ferry small{ display:block; font-size:12.5px; font-weight:700; }
    .wd-ferry button{ position:absolute; left:14px; bottom:8px; min-height:44px; padding:0 14px 0 38px; border:0; border-radius:4px; background:#fff; color:#0b4a57; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-ferry button::before{ content:""; position:absolute; left:13px; top:50%; width:15px; height:15px; margin-top:-7.5px; border:2px solid currentColor; }
    .wd-ferry button[aria-pressed=true]::before{ background:linear-gradient(var(--red) 0 0) center / 7px 7px no-repeat; }
    .wd-ferry button:focus-visible{ outline:3px solid #ffd23f; outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .wd-ferry .ship{ animation:none; offset-distance:24%; } }`,
  js:(root) => {
    const button = root.querySelector('button');
    button.addEventListener('click', () => {
      const flat = root.classList.toggle('flat');
      button.setAttribute('aria-pressed', String(!flat));
    });
  },
  source:[['Web Platform Status（motion path）', 'https://webstatus.dev/features/motion-path'], ['MDN offset-path', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/offset-path']], checked:SEEN,
  meta:[['使えるブラウザ', '2022年9月から、主なブラウザの全部で使える']],
}),

/* ---------- 2. コマ送り ---------- */
WD.item({
  cls:'wd-koma', name:'コマ送り（steps）', en:'sprite animation with steps()', tags:['スプライト','キャラクター'], hint:'下のコマを押す',
  desc:'少しずつ違う絵を横に並べ、<b>1コマずつパッと送って</b>歩かせる。ぱらぱら漫画と同じ仕組み。キャラクターの歩きや、手描きの味を残したい動きに。',
  prompt:'水族館のお知らせに、6コマのペンギンの歩きを入れて。絵はSVGで描き、体の傾きと足の上げ方だけを1コマずつ変えて。6コマを横1列に並べ、1コマ分の窓から見せて、animation-timing-function: steps(6) で1.2秒かけて左へ送って。下に6コマの一覧と、いまのコマの印も。',
  html:`
    <svg width="0" height="0" aria-hidden="true">
      <defs>
        <path id="wd-koma-foot" d="M-13 0Q0-13 13 0 11 6 0 6T-13 0Z" fill="#e8641b"/>
        <g id="wd-koma-body">
          <path d="M23 50C9 60 5 78 9 90 20 86 27 72 27 58ZM77 50C91 60 95 78 91 90 80 86 73 72 73 58Z"/>
          <path d="M50 12C73 12 82 40 82 68 82 96 69 109 50 109S18 96 18 68C18 40 27 12 50 12Z"/>
          <path d="M50 31C56 21 69 26 68 38 67 47 63 50 65 58 71 76 67 103 50 103S29 76 35 58C37 50 33 47 32 38 31 26 44 21 50 31Z" fill="#fff"/>
          <circle cx="41" cy="38" r="3"/><circle cx="59" cy="38" r="3"/>
          <path d="M43 45Q50 40 57 45L50 54Z" fill="#e8641b"/>
        </g>
        <g id="wd-koma-all">
          <use href="#wd-koma-foot" x="37" y="112"/><use href="#wd-koma-foot" x="66" y="104"/><use href="#wd-koma-body" transform="rotate(-9 37 112)"/>
          <use href="#wd-koma-foot" x="137" y="112"/><use href="#wd-koma-foot" x="165" y="107"/><use href="#wd-koma-body" transform="translate(100) rotate(-4 37 112)"/>
          <use href="#wd-koma-foot" x="237" y="112"/><use href="#wd-koma-foot" x="263" y="112"/><use href="#wd-koma-body" transform="translate(200 3)"/>
          <use href="#wd-koma-foot" x="334" y="104"/><use href="#wd-koma-foot" x="363" y="112"/><use href="#wd-koma-body" transform="translate(300) rotate(9 63 112)"/>
          <use href="#wd-koma-foot" x="435" y="107"/><use href="#wd-koma-foot" x="463" y="112"/><use href="#wd-koma-body" transform="translate(400) rotate(4 63 112)"/>
          <use href="#wd-koma-foot" x="537" y="112"/><use href="#wd-koma-foot" x="563" y="112"/><use href="#wd-koma-body" transform="translate(500 3)"/>
        </g>
      </defs>
    </svg>
    <div class="window"><svg class="film" viewBox="0 0 600 122" role="img" aria-label="歩くペンギン"><use href="#wd-koma-all"/></svg></div>
    <div class="text">
      <h5>ペンギンの<br>行進</h5>
      <p>毎日 11時と14時</p>
      <button type="button" aria-pressed="true">コマ送り</button><button type="button" aria-pressed="false">なめらか</button>
    </div>
    <div class="list">
      <svg viewBox="0 0 600 122" aria-hidden="true"><use href="#wd-koma-all"/></svg>
      <i class="now"></i>
      <button type="button" aria-label="1コマ目で止める"></button><button type="button" aria-label="2コマ目で止める"></button><button type="button" aria-label="3コマ目で止める">
        </button><button type="button" aria-label="4コマ目で止める"></button><button type="button" aria-label="5コマ目で止める"></button>
        <button type="button" aria-label="6コマ目で止める"></button>
    </div>`,
  css:`
    .wd-koma{ --yellow:#f9c623; --ink:#15181c; --time:1.2s; background:var(--yellow); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .wd-koma .window{ position:absolute; left:calc(50% - 138px); top:6px; width:132px; height:161px; overflow:hidden; }
    .wd-koma .film{ width:600%; }

    /* ここが主役：6コマの帯を、6回に分けてパッと送る。なめらかに流すと、帯がずれて見えるだけ */
    .wd-koma .film{ animation:wd-koma-film var(--time) steps(6) infinite; }
    .wd-koma .now{ animation:wd-koma-now var(--time) steps(6) infinite; }
    .wd-koma.smooth :is(.film, .now){ animation-timing-function:linear; }
    @keyframes wd-koma-film{ to{ transform:translateX(-100%); } }
    @keyframes wd-koma-now{ to{ transform:translateX(600%); } }

    /* コマを押した時：動きを止めて、そのコマ（--at）を出す */
    .wd-koma.still .film{ animation:none; transform:translateX(calc(var(--at) * -100% / 6)); }
    .wd-koma.still .now{ animation:none; transform:translateX(calc(var(--at) * 100%)); }

    .wd-koma svg{ display:block; fill:var(--ink); }
    .wd-koma .text{ position:absolute; left:calc(50% + 4px); top:16px; }
    .wd-koma h5{ margin:0; font-size:25px; font-weight:900; line-height:1.25; }
    .wd-koma p{ margin:5px 0 8px; font-size:14px; font-weight:700; line-height:1.5; }
    .wd-koma .text button{ min-height:44px; padding:0 5px; border:2px solid var(--ink); border-radius:0; background:none; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-koma .text button + button{ border-left:0; }
    .wd-koma .text button[aria-pressed=true]{ background:var(--ink); color:#fff; }
    .wd-koma .list{ position:absolute; left:50%; bottom:0; display:grid; grid-template-columns:repeat(6, 1fr); width:min(100%, 330px); aspect-ratio:600 / 122; translate:-50%; }
    .wd-koma .list::before{ content:""; position:absolute; inset:0 -100cqw; background:#fff; }
    .wd-koma .list svg{ position:absolute; left:0; top:0; width:100%; height:100%; }
    .wd-koma .list button{ position:relative; padding:0; border:0; border-left:1px solid var(--ink); background:none; cursor:pointer; }
    .wd-koma .now{ position:absolute; left:0; top:0; width:calc(100% / 6); height:100%; box-shadow:inset 0 0 0 4px #e8641b; }
    .wd-koma button:focus-visible{ z-index:1; outline:3px solid #0a57c2; outline-offset:-3px; }
    .wd-koma .text button[aria-pressed=true]:focus-visible{ outline-color:#fff; outline-offset:-6px; }   /* 黒いボタンの上では白 */
    @media (prefers-reduced-motion:reduce){ .wd-koma :is(.film, .now){ animation:none; } }`,
  js:(root) => {
    const modes = [...root.querySelectorAll('.text button')], frames = [...root.querySelectorAll('.list button')];
    modes.forEach((b) => b.addEventListener('click', () => {
      modes.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      root.classList.toggle('smooth', b === modes[1]);
      root.classList.remove('still');
    }));
    frames.forEach((b, i) => b.addEventListener('click', () => {
      const same = root.classList.contains('still') && root.style.getPropertyValue('--at') === String(i);
      root.style.setProperty('--at', i);
      root.classList.toggle('still', !same);   // 同じコマをもう一度押すと、また歩く
    }));
  },
  source:[['Web Platform Status（steps）', 'https://webstatus.dev/features/steps-easing'], ['MDN steps()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/easing-function/steps']], checked:SEEN,
}),

/* ---------- 3. 動きを重ねる ---------- */
WD.item({
  cls:'wd-lift', name:'動きを重ねる（translate・rotate・scale）', en:'individual transform properties', tags:['組み合わせ','keyframes'], hint:'動きを足す・外す',
  desc:'上下・ゆれ・ふくらみを、<b>別々の長さの動きとして1つの物に重ねる</b>。周期がそろわないので、生き物や風のように見える。<code>transform</code> 1つに書くと、後の動きが前の動きを消してしまう。',
  prompt:'夕焼けの空に気球を1つ浮かべて、3つの動きを重ねて。translate で上下に30px（往復6秒）、rotate で左右に5度（往復3.4秒）、scale で1.05倍（往復2.2秒）。transform にまとめず、別々の@keyframesを1つの要素に付けて。',
  html:`
    <svg class="hill" viewBox="0 0 520 90" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 22 60 34 150 40 208 30 262 38 340 8 392 30 440 18 520 36V90H0Z" fill="#7d5a78"/>
      <path d="M0 50Q90 30 200 42T400 36 520 44V90H0Z" fill="#2b2d4a"/>
    </svg>
    <h5>夕焼け<br>気球</h5>
    <p>5月2日（日）<br>17時半から</p>
    <div class="place">
      <svg class="balloon" width="106" height="138" viewBox="-56 -62 112 146" role="img" aria-label="空にうかぶ気球">
        <path d="M-11 46-8 66M11 46 8 66" stroke="#2b2d4a" stroke-width="1.5"/>
        <path d="M0-60C38-60 58-32 52-4 47 18 24 32 12 48H-12C-24 32-47 18-52-4-58-32-38-60 0-60Z" fill="#c4302b"/>
        <path d="M0-60C25-60 37-32 34-4 31 18 16 32 8 48H-8C-16 32-31 18-34-4-37-32-25-60 0-60Z" fill="#fff3e2"/>
        <path d="M0-60C9-60 13-32 12-4 11 18 6 32 3 48H-3C-6 32-11 18-12-4-13-32-9-60 0-60Z" fill="#c4302b"/>
        <path d="M-10 64H10L8 80H-8Z" fill="#2b2d4a"/>
      </svg>
    </div>
    <fieldset>
      <legend>重ねる動き</legend>
      <label><input type="checkbox" value="translate" checked><b>上がる</b>translate</label>
      <label><input type="checkbox" value="rotate" checked><b>ゆれる</b>rotate</label>
      <label><input type="checkbox" value="scale" checked><b>ふくらむ</b>scale</label>
    </fieldset>`,
  css:`
    .wd-lift{ --sky:#f3a886; --night:#2b2d4a; background:var(--sky); color:var(--night); font-family:"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif; }

    /* ここが主役：3つの動きを、長さを変えて1つの物に付ける。別々の性質なので、消し合わない */
    .wd-lift .balloon{
      animation:
        wd-lift-translate 6s ease-in-out infinite,
        wd-lift-rotate 3.4s ease-in-out infinite,
        wd-lift-scale 2.2s ease-in-out infinite;
    }
    @keyframes wd-lift-translate{ 0%, 100%{ translate:0 calc(13px * var(--wd-lift-up)); } 50%{ translate:0 calc(-13px * var(--wd-lift-up)); } }
    @keyframes wd-lift-rotate{ 0%, 100%{ rotate:calc(-5deg * var(--wd-lift-tilt)); } 50%{ rotate:calc(5deg * var(--wd-lift-tilt)); } }
    @keyframes wd-lift-scale{ 0%, 100%{ scale:1; } 50%{ scale:calc(1 + .08 * var(--wd-lift-puff)); } }

    /* 動きの大きさ（0〜1）。外す・足す時は、ここを 0.4秒でなめらかに変える（@property が無い古いブラウザでは、すぐに変わる） */
    @property --wd-lift-up{ syntax:"<number>"; inherits:true; initial-value:1; }
    @property --wd-lift-tilt{ syntax:"<number>"; inherits:true; initial-value:1; }
    @property --wd-lift-puff{ syntax:"<number>"; inherits:true; initial-value:1; }
    .wd-lift{ --wd-lift-up:1; --wd-lift-tilt:1; --wd-lift-puff:1; transition:--wd-lift-up .4s, --wd-lift-tilt .4s, --wd-lift-puff .4s; }
    .wd-lift:has([value=translate]:not(:checked)){ --wd-lift-up:0; }
    .wd-lift:has([value=rotate]:not(:checked)){ --wd-lift-tilt:0; }
    .wd-lift:has([value=scale]:not(:checked)){ --wd-lift-puff:0; }

    .wd-lift .place{ position:absolute; left:calc(50% + 10px); top:28px; }
    .wd-lift .balloon{ display:block; transform-origin:50% 90%; }
    .wd-lift .hill{ position:absolute; left:0; bottom:0; width:100%; height:112px; }
    .wd-lift h5{ position:absolute; left:18px; top:16px; margin:0; font-size:29px; font-weight:800; line-height:1.15; }
    .wd-lift p{ position:absolute; left:18px; top:88px; margin:0; font-size:14px; font-weight:800; line-height:1.45; }
    .wd-lift fieldset{ position:absolute; inset:auto 0 0; display:grid; grid-template-columns:repeat(3, 1fr); min-width:0; margin:0; padding:0 8px 2px; border:0; background:var(--night); color:#fff; }
    .wd-lift legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .wd-lift label{ display:grid; grid-template-columns:24px 1fr; align-content:center; min-height:46px; padding-left:6px; font-size:12px; line-height:1.35; cursor:pointer; }
    .wd-lift label b{ font-size:13.5px; font-weight:800; }
    .wd-lift input{ grid-row:span 2; align-self:center; width:18px; height:18px; margin:0; accent-color:#ffb08f; }
    .wd-lift label:has(input:not(:checked)){ opacity:.75; }
    .wd-lift input:focus-visible{ outline:3px solid #ffd76b; outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){
      .wd-lift{ transition:none; }
      .wd-lift .balloon{ animation:none; translate:0 calc(-10px * var(--wd-lift-up)); rotate:calc(4deg * var(--wd-lift-tilt)); scale:calc(1 + .08 * var(--wd-lift-puff)); }
    }`,
  source:[['Web Platform Status（個別の変形）', 'https://webstatus.dev/features/individual-transforms'], ['MDN translate', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/translate']], checked:SEEN,
  meta:[['使えるブラウザ', '2022年8月から、主なブラウザの全部で使える']],
}),

/* ---------- 4. 途中から始める ---------- */
WD.item({
  cls:'wd-lane', name:'途中から始める（マイナスの delay）', en:'negative animation-delay', tags:['ループ','ずらし'], hint:'2つを比べる',
  desc:'<code>animation-delay</code> をマイナスにすると、<b>もう何秒も動いていた所から始まる</b>。開いた時から皿が流れ、間もそろう。プラスでずらすと、初めの数秒は空っぽになる。',
  prompt:'回転寿司のレーンを作って。4枚の皿が、右から左へ8秒で流れてくり返すように。animation-delay を 0秒・-2秒・-4秒・-6秒にして、ページを開いた時から皿が同じ間隔で流れているようにして。',
  html:`
    <h5>まわる寿司　潮どき</h5>
    <p><span>さびは別添え</span><i style="--c:#1d4e9e"></i>150円<i style="--c:#c8322b"></i>290円</p>
    <div class="lane" role="img" aria-label="レーンを流れる4枚の皿">
      <svg style="--i:0; --dish:#c8322b" viewBox="0 0 100 74"><use href="#wd-lane-dish"/><g fill="#a81e2d"><use href="#wd-lane-fish" x="14" y="16"/>
        <use href="#wd-lane-fish" x="36" y="27"/></g></svg>
      <svg style="--i:1; --dish:#1d4e9e" viewBox="0 0 100 74"><use href="#wd-lane-dish"/><g fill="#f6c52c"><use href="#wd-lane-fish" x="14" y="16"/>
        <use href="#wd-lane-fish" x="36" y="27"/></g><path d="M34 14h9v24h-9zM56 25h9v24h-9z" fill="#1c2b22"/></svg>
      <svg style="--i:2; --dish:#1d4e9e" viewBox="0 0 100 74"><use href="#wd-lane-dish"/><g fill="#f5793a"><use href="#wd-lane-fish" x="14" y="16"/>
        <use href="#wd-lane-fish" x="36" y="27"/></g>
        <path d="M24 25l7-10M34 25l7-10M44 25l7-10M46 36l7-10M56 36l7-10M66 36l7-10" stroke="#ffd9bd" stroke-width="2.4"/></svg>
      <svg style="--i:3; --dish:#c8322b" viewBox="0 0 100 74"><use href="#wd-lane-dish"/><g fill="#1c2b22">
        <path d="M18 20h22v17a11 5 0 0 1-22 0zM46 28h22v17a11 5 0 0 1-22 0z"/></g><g fill="#ff8a1f"><ellipse cx="29" cy="20" rx="11" ry="5.5"/>
        <ellipse cx="57" cy="28" rx="11" ry="5.5"/></g></svg>
    </div>
    <div class="how">
      <button type="button" aria-pressed="true">マイナスでずらす</button>
      <button type="button" aria-pressed="false">プラスでずらす</button>
    </div>
    <svg width="0" height="0" aria-hidden="true">
      <defs>
        <g id="wd-lane-dish"><path d="M34 60h32l-4 11H38z" fill="var(--dish)"/><ellipse cx="50" cy="50" rx="49" ry="16" fill="var(--dish)"/>
          <ellipse cx="50" cy="48" rx="41" ry="12" fill="#dce5eb"/></g>
        <g id="wd-lane-fish"><path d="M4 6H46Q52 21 43 24H7Q-2 21 4 6Z" fill="#fff"/><path d="M0 9Q1-1 13-3H38Q50-1 50 9 47 13 42 11H8Q3 13 0 9Z"/></g>
      </defs>
    </svg>`,
  css:`
    .wd-lane{ --navy:#122a4d; --steel:#c3cdd4; --time:8s; --step:-2s; background:#fff; color:var(--navy); }

    /* ここが主役：1枚ごとに 0秒・-2秒・-4秒・-6秒。始まった時には、もう途中まで進んでいる */
    .wd-lane .lane svg{ animation:wd-lane-go var(--time) linear infinite both; animation-delay:calc(var(--i) * var(--step)); }
    @keyframes wd-lane-go{ from{ transform:translateX(100cqw); } to{ transform:translateX(-92px); } }

    .wd-lane .lane{ position:absolute; left:0; right:0; top:68px; height:92px; background:var(--steel); border-block:7px solid #8e9ba5; }
    .wd-lane .lane svg{ position:absolute; left:0; bottom:8px; width:92px; }
    .wd-lane h5{ position:absolute; left:0; right:0; top:0; margin:0; padding:0 14px; background:var(--navy); color:#fff; font:700 17px/38px "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.08em; }
    .wd-lane p{ position:absolute; inset:42px 14px auto; display:flex; align-items:center; margin:0; font-size:13px; font-weight:700; line-height:22px; }
    .wd-lane p span{ margin-right:auto; font-weight:400; }
    .wd-lane i{ width:18px; height:9px; margin:0 4px 0 12px; border-radius:50%; background:var(--c); }
    .wd-lane .how{ position:absolute; inset:auto 14px 10px; display:grid; grid-template-columns:1fr 1fr; border:2px solid var(--navy); }
    .wd-lane button{ min-height:44px; padding:0; border:0; background:none; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-lane button[aria-pressed=true]{ background:var(--navy); color:#fff; }
    .wd-lane button:focus-visible{ position:relative; z-index:1; outline:3px solid #f5793a; outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .wd-lane .lane svg{ animation-play-state:paused; } }`,
  js:(root) => {
    const lane = root.querySelector('.lane'), buttons = [...root.querySelectorAll('button')];
    buttons.forEach((b, i) => b.addEventListener('click', () => {
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      root.style.setProperty('--step', i ? '2s' : '-2s');
      lane.getAnimations({ subtree:true }).forEach((a) => { a.currentTime = 0; });   // 初めから見せる
    }));
  },
  source:[['MDN animation-delay', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/animation-delay']], checked:SEEN,
}),

/* ---------- 5. くり返しの間に休む ---------- */
WD.item({
  cls:'wd-hang', name:'くり返しの間に休む', en:'pause between animation loops', tags:['お知らせ','ループ'], hint:'休みを外してみる',
  desc:'<b>数秒に1回だけ動いて、あとは止まっている</b>くり返し。気づいてほしいけれど、読むのをじゃましたくないお知らせに。動きを @keyframes の初めの3割に詰めると、残りが休みになる。',
  prompt:'クリーニング店の「仕上がりました」のお知らせで、ハンガーにかけたシャツを4.5秒に1回だけ揺らして。揺れは@keyframesの0〜30%に入れ、残りの70%は止めておいて。支点はハンガーの上の端にして。',
  html:`
    <svg class="shirt" width="124" height="141" viewBox="-66 0 132 150" role="img" aria-label="ハンガーにかかったシャツ">
      <path d="M0 22V16C9 14 9 3 0 3-5 3-7 6-7 9M-44 42 0 22 44 42" fill="none" stroke="#0a5a40" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M-15 32-46 44-62 92-40 99-36 86V142H36V86L40 99 62 92 46 44 15 32 0 46Z" fill="#fff" stroke="#0a5a40" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M0 46V142M-15 32-19 47-7 56 0 46 7 56 19 47 15 32M10 70H27V88H10Z" fill="none" stroke="#0a5a40" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M20 106h34v24H20z" fill="#ffcf33"/><text x="37" y="124" text-anchor="middle">27</text>
    </svg>
    <div class="text">
      <h5>仕上がり<br>ました</h5>
      <p>シャツ 3点<br>3月12日（金）から</p>
      <button type="button" aria-pressed="true">間に休む</button>
    </div>
    <div class="bar" aria-hidden="true"><i></i><span>揺れる</span><span>休み</span></div>`,
  css:`
    .wd-hang{ --green:#0a5a40; --time:4.5s; background:#bfe3d0; color:var(--green); }

    /* ここが主役：動きは 0〜30% だけ。30% から後ろは同じ値なので、止まって見える */
    .wd-hang .shirt{ transform-origin:50% 4px; animation:wd-hang-swing var(--time) ease-in-out infinite; }
    @keyframes wd-hang-swing{
      0%{ rotate:0deg; } 5%{ rotate:10deg; } 11%{ rotate:-9deg; } 17%{ rotate:7deg; } 23%{ rotate:-3deg; }
      30%, 100%{ rotate:0deg; }
    }
    /* 比べるため：休みが無いと、ずっと揺れている */
    .wd-hang.busy{ --time:1.35s; }
    .wd-hang.busy .shirt{ animation-name:wd-hang-busy; }
    @keyframes wd-hang-busy{ 0%, 100%{ rotate:0deg; } 17%{ rotate:10deg; } 37%{ rotate:-9deg; } 57%{ rotate:7deg; } 77%{ rotate:-3deg; } }

    .wd-hang .shirt{ position:absolute; left:calc(50% - 128px); top:12px; }
    .wd-hang text{ fill:var(--green); font-size:16px; font-weight:800; }
    .wd-hang::before{ content:""; position:absolute; inset:12px 0 auto; height:5px; background:var(--green); }
    .wd-hang .text{ position:absolute; left:calc(50% + 14px); top:30px; }
    .wd-hang h5{ margin:0; font-size:25px; font-weight:800; line-height:1.25; }
    .wd-hang p{ margin:4px 0 8px; font-size:13px; font-weight:600; line-height:1.5; }
    .wd-hang button{ min-height:44px; padding:0 18px 0 38px; border:0; border-radius:22px; background:var(--green); color:#fff; font-size:13px; font-weight:700; cursor:pointer; position:relative; }
    .wd-hang button::before{ content:""; position:absolute; left:14px; top:50%; width:14px; height:14px; margin-top:-7px; border:2px solid #fff; border-radius:50%; }
    .wd-hang button[aria-pressed=true]::before{ background:#ffcf33; }
    .wd-hang button:focus-visible{ outline:3px solid #06281c; outline-offset:3px; }
    .wd-hang .bar{ position:absolute; inset:auto 0 0; display:grid; grid-template-columns:30% 1fr; height:32px; background:#fff; font-size:12px; font-weight:700; line-height:21px; text-align:center; }
    .wd-hang .bar span{ border-top:10px solid #d2e2d9; }
    .wd-hang .bar span:nth-child(2){ border-color:#ffcf33; }
    .wd-hang.busy .bar{ grid-template-columns:1fr 0; }
    .wd-hang.busy .bar span:last-child{ visibility:hidden; }
    .wd-hang .bar i{ position:absolute; left:0; top:0; width:100%; height:10px; border-left:5px solid var(--green); animation:wd-hang-now var(--time) linear infinite; }
    @keyframes wd-hang-now{ to{ transform:translateX(100%); } }
    @media (prefers-reduced-motion:reduce){ .wd-hang .shirt{ animation:none; rotate:8deg; } .wd-hang .bar i{ animation:none; transform:translateX(5%); } }`,
  js:(root) => {
    const button = root.querySelector('button');
    button.addEventListener('click', () => {
      const busy = root.classList.toggle('busy');
      button.setAttribute('aria-pressed', String(!busy));
      // シャツと下の帯を、同じ時に初めからやり直す（片方だけ続くと、ずれていく）
      root.getAnimations({ subtree:true }).forEach((a) => { a.cancel(); a.play(); });
    });
  },
}),

/* ---------- 6. 図形から図形へ変わる ---------- */
WD.item({
  cls:'wd-fold', name:'図形から図形へ変わる（clip-path）', en:'clip-path polygon morph', tags:['折り紙','polygon'], hint:'形を選ぶ',
  desc:'<code>polygon()</code> の<b>頂点を動かして、別の形に変える</b>。前と後で頂点の数をそろえるのが条件。面を何枚か重ねると、折り紙のように折れて見える。アイコンの切りかえや、章の始まりに。',
  prompt:'折り紙教室の見出しに、舟・魚・きつね・鶴の順に、2.4秒おきに変わる絵を入れて。名前を押したら、その形で止めて。三角と四角の面を6枚重ね、どの形も1枚を頂点4つの clip-path: polygon() で書き、座標もそれぞれの形に見えるまで決めて。0.7秒で移し、面ごとに0.05秒ずつ遅らせて。',
  html:`
    <h5>折り紙の会<small>毎月　第四日曜</small></h5>
    <div class="paper" role="img" aria-label="形の変わる折り紙"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <div class="names">
      <button type="button">舟</button><button type="button">魚</button><button type="button">狐</button><button type="button">鶴</button>
    </div>`,
  css:`
    .wd-fold{ --wall:#561a2c; --time:.7s; background:var(--wall); color:#fff; font-family:"Klee One", "Hiragino Mincho ProN", "Yu Mincho", serif; }

    /* ここが主役：1枚ごとに頂点4つの形。頂点の数が同じなので、なめらかに変わる */
    .wd-fold .paper i{
      position:absolute; inset:0;
      transition:clip-path var(--time) cubic-bezier(.6,0,.2,1), background var(--time);
      transition-delay:calc(var(--i) * .05s);
    }

    .wd-fold .paper{ position:absolute; left:calc(50% - 44px); top:4px; width:176px; height:176px; }
    .wd-fold h5{ position:absolute; left:16px; top:14px; margin:0; font-size:22px; font-weight:600; line-height:1.4; writing-mode:vertical-rl; letter-spacing:.12em; }
    .wd-fold small{ display:block; font-size:13.5px; font-weight:400; line-height:2; }
    .wd-fold .names{ position:absolute; inset:auto 0 0; display:grid; grid-template-columns:repeat(4, 1fr); border-top:1px solid #9d6a78; }
    .wd-fold button{ min-height:46px; padding:0; border:0; background:none; font-size:19px; font-weight:600; cursor:pointer; }
    .wd-fold button[aria-pressed=true]{ background:#fff; color:var(--wall); }
    .wd-fold button:focus-visible{ outline:3px solid #ffd76b; outline-offset:-4px; }
    .wd-fold button[aria-pressed=true]:focus-visible{ outline-color:var(--wall); }   /* 白いボタンの上では濃い枠 */
    @media (prefers-reduced-motion:reduce){ .wd-fold .paper i{ transition:none; } }`,
  js:(root) => {
    const a = '#f7b6bf', b = '#ee8c9b', c = '#d9637a', w = '#fff4f1';   // 紙の表の3つの明るさと、裏の白
    const shapes = [
      [['4 50, 50 66, 50 86, 26 86', a], ['50 66, 96 50, 74 86, 50 86', b], ['50 16, 50 66, 30 50, 30 50', w], ['50 16, 70 50, 50 66, 50 66', a], ['4 50, 30 50, 50 66, 50 66', c], ['96 50, 70 50, 50 66, 50 66', c]],
      [['4 50, 40 20, 40 50, 40 50', a], ['4 50, 40 50, 40 80, 40 80', b], ['40 20, 74 50, 40 50, 40 50', b], ['40 50, 74 50, 40 80, 40 80', c], ['74 50, 97 26, 88 50, 88 50', a], ['74 50, 88 50, 97 74, 97 74', b]],
      [['14 8, 42 34, 14 52, 14 52', b], ['86 8, 86 52, 58 34, 58 34', c], ['14 52, 42 34, 50 48, 50 90', w], ['86 52, 58 34, 50 48, 50 90', a], ['42 34, 58 34, 50 48, 50 48', b], ['44 79, 56 79, 50 90, 50 90', c]],
      [['42 56, 58 50, 30 8, 30 8', c], ['44 60, 68 56, 72 6, 72 6', a], ['36 52, 70 54, 54 84, 44 72', b], ['44 72, 36 52, 14 26, 14 26', w], ['14 26, 22 36, 2 40, 2 40', c], ['54 84, 70 54, 98 30, 98 30', c]],
    ];
    const faces = [...root.querySelectorAll('i')], buttons = [...root.querySelectorAll('button')];
    faces.forEach((f, i) => f.style.setProperty('--i', i));
    let at = 0;
    const show = (n) => {
      at = n;
      shapes[n].forEach(([p, color], i) => {
        faces[i].style.clipPath = `polygon(${p.replace(/(\d+) (\d+)/g, '$1% $2%')})`;
        faces[i].style.background = color;
      });
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    };
    show(2);
    // 触るまでは、ひとりでに変わる。待ち時間も空の動きで計るので、一時停止すれば、字も絵もいっしょに止まる
    let turn = null;
    const next = (ms) => {
      turn = root.animate(null, ms);
      turn.onfinish = () => { show((at + 1) % shapes.length); next(2400); };
    };
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) next(1000);
    const stop = () => { if (turn) turn.cancel(); };
    buttons.forEach((b, i) => b.addEventListener('click', () => { stop(); show(i); }));
    return stop;
  },
  source:[['Web Platform Status（clip-path）', 'https://webstatus.dev/features/clip-path'], ['MDN basic-shape（図形の補間）', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/basic-shape']], checked:SEEN,
}),
] });

WD.add('hover', { title:'選ぶ・比べる・たどる', note:'一覧から選ぶ、2つを見比べる、キーボードでたどる。どれも、マウスを乗せた時だけでなく、指で押した時とキーボードで移った時にも同じ事が起きるように作ってあります。', items:[

/* ---------- 1. ほかをうすくする ---------- */
WD.item({
  cls:'wd-chair', name:'選んだ物だけ残して、ほかをうすくする', en:'dim siblings on hover (:has)', tags:[':has()','一覧'], hint:'椅子に乗せる',
  desc:'一覧の1つに乗せると、<b>ほかの全部がすっとうすくなる</b>。大きくしたり色を付けたりしなくても、目がそこへ行く。商品・作品・メンバーの一覧に。何も選んでいない時は、全部をはっきり見せる。',
  prompt:'家具店の椅子6脚の一覧で、1脚にマウスを乗せると、ほかの5脚が0.25秒で opacity 0.18 までうすくなるようにして。CSSの :has() で書いて。押した椅子は選んだまま残し、何も選んでいない時は全部はっきり出して。矢印キーでも選べるようにラジオボタンで作り、枠の間にすき間は空けないで。',
  html:`
    <fieldset class="room">
      <legend>椅子</legend>
      <label data-price="18,000円"><input type="radio" name="wd-chair" value="スツール" aria-label="スツール"><svg viewBox="0 0 80 70">
        <path d="M26 34 18 66M54 34l8 32M22 52h36" class="oak"/><path d="M17 26h46q4 0 4 4t-4 4H17q-4 0-4-4t4-4z" fill="#2f3438"/></svg></label>
      <label data-price="32,000円"><input type="radio" name="wd-chair" value="食卓の椅子" aria-label="食卓の椅子"><svg viewBox="0 0 80 70">
        <path d="M25 4v36L21 66M55 4v36l4 26M23 55h34" class="oak"/>
        <path d="M24 7h32v11H24zM24 23h32v5H24zM21 36h38q4 0 4 4t-4 4H21q-4 0-4-4t4-4z" fill="#c9402c"/></svg></label>
      <label data-price="148,000円"><input type="radio" name="wd-chair" value="二人がけのソファ" aria-label="二人がけのソファ"><svg viewBox="0 0 80 70">
        <path d="M14 60v7M66 60v7" class="oak"/><path d="M12 26q0-8 8-8h40q8 0 8 8v20H12z" fill="#23605c"/>
        <path d="M4 36q0-5 5-5t5 5v8h52v-8q0-5 5-5t5 5v20q0 5-5 5H9q-5 0-5-5z" fill="#2f7d77"/><path d="M40 19v25" stroke="#1b4a47" stroke-width="1.5"/></svg>
        </label>
      <label data-price="64,000円"><input type="radio" name="wd-chair" value="ゆり椅子" aria-label="ゆり椅子"><svg viewBox="0 0 80 70">
        <path d="M8 58Q38 72 74 56M20 4l10 38-6 21M56 42l4 20M29 30h26l2 12M22 12h-1" class="oak"/>
        <path d="M17 5l8-2 11 37-8 2zM28 38h30q4 0 4 3t-4 3H30z" fill="#e0a81e"/></svg></label>
      <label data-price="52,000円"><input type="radio" name="wd-chair" value="仕事の椅子" aria-label="仕事の椅子"><svg viewBox="0 0 80 70">
        <path d="M40 42v14M22 62l18-7 18 7M40 55v8M56 24v14" stroke="#2f3438" stroke-width="3.5"/>
        <path d="M24 4h26q6 0 6 6v14q0 6-6 6H30q-6 0-6-6zM20 35h38q5 0 5 4t-5 4H20q-4 0-4-4t4-4z" fill="#3f5d8c"/><g fill="#2f3438">
        <circle cx="22" cy="64" r="3"/><circle cx="40" cy="65" r="3"/><circle cx="58" cy="64" r="3"/></g></svg></label>
      <label data-price="76,000円"><input type="radio" name="wd-chair" value="長椅子" aria-label="長椅子"><svg viewBox="0 0 80 70">
        <path d="M12 14 14 66M68 14l-2 52M12 14v28M68 14v28" class="oak"/><path d="M8 14h64v6H8zM8 25h64v6H8zM4 40h72v7H4z" fill="#c58448"/></svg></label>
    </fieldset>
    <p role="status"></p>`,
  css:`
    .wd-chair{ --wall:#dfe4e6; --ink:#24292d; display:grid; grid-template-rows:1fr 42px; background:var(--wall); color:var(--ink); }

    /* ここが主役：どれか1つに乗っている時だけ、乗っていないほうをうすくする */
    .wd-chair .room:not(.no-mouse):has(label:hover) label:not(:hover) svg,
    /* 乗っていない時と、指やキーで使っている時（.no-mouse）は、選んだ1つを残す */
    .wd-chair .room:is(.no-mouse, :not(:has(label:hover))):has(:checked) label:not(:has(:checked)) svg,
    /* 開いた時の手本 */
    .wd-chair .room.demo label:not(:nth-of-type(2)) svg{ opacity:.18; }

    .wd-chair .room{ display:grid; grid-template:repeat(2, 1fr) / repeat(3, 1fr); min-width:0; min-height:0; margin:0; padding:0; border:0; }
    .wd-chair legend, .wd-chair input{ position:absolute; width:1px; height:1px; margin:0; overflow:hidden; clip-path:inset(50%); }
    .wd-chair label{ position:relative; display:grid; align-items:end; justify-items:center; min-height:0; padding:12px 6px 0; border-bottom:2px solid #aeb8bd; cursor:pointer; }
    .wd-chair svg{ display:block; height:78px; max-width:100%; fill:none; stroke-linecap:round; stroke-linejoin:round; transition:opacity .25s; }
    .wd-chair .oak{ stroke:#c58448; stroke-width:4; }
    .wd-chair label:has(:focus-visible){ outline:3px solid #1d5fd1; outline-offset:-4px; }
    .wd-chair p{ display:flex; justify-content:space-between; align-items:center; margin:0; padding:0 16px; background:var(--ink); color:#fff; font-size:14px; font-weight:700; font-variant-numeric:tabular-nums; }
    @media (prefers-reduced-motion:reduce){ .wd-chair svg{ transition:none; } }`,
  js:(root) => {
    const room = root.querySelector('.room'), line = root.querySelector('p'), labels = [...root.querySelectorAll('label')];
    let chosen = null, used = false;
    // 下の帯に、いま残っている椅子の名前と値段を出す
    const write = (l) => { line.innerHTML = l ? `<span>${l.control.value}</span><span>${l.dataset.price}</span>` : '<span>椅子 6脚</span><span>18,000円から</span>'; };
    const show = () => write((!room.classList.contains('no-mouse') && labels.find((l) => l.matches(':hover'))) || (chosen && chosen.closest('label')));
    // 最後に使ったのがマウスなら乗せた椅子、指やキーなら選んだ椅子を見る
    const by = (mouse) => { used = true; room.classList.remove('demo'); room.classList.toggle('no-mouse', !mouse); show(); };
    // pointerover は、スクロールで見本のほうがマウスの下に来た時のため
    ['pointerover', 'pointermove', 'pointerdown'].forEach((type) => root.addEventListener(type, (e) => by(e.pointerType === 'mouse')));
    root.addEventListener('keydown', () => by(false));
    labels.forEach((l) => {
      ['pointerenter', 'pointerleave'].forEach((type) => l.addEventListener(type, show));
      l.control.addEventListener('click', () => {      // 選んだ椅子をもう一度押すと、選ぶ前にもどる
        l.control.checked = chosen !== l.control;
        chosen = l.control.checked ? l.control : null;
        show();
      });
    });
    show();
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return void labels[1].control.click();   // 1つを選んだ形で見せる
    // 画面に出た時に1回だけ、乗せた時の見え方を見せる
    const wait = (ms) => root.animate(null, ms).finished;
    const seen = new IntersectionObserver(async (list) => {
      if (!list.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      await wait(700);
      if (used) return;
      room.classList.add('demo'); write(labels[1]);
      await wait(1400);
      if (!used){ room.classList.remove('demo'); show(); }
    }, { threshold:.7 });
    seen.observe(root);
    return () => seen.disconnect();
  },
  source:[['Web Platform Status（:has()）', 'https://webstatus.dev/features/has'], ['MDN :has()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Selectors/:has']], checked:SEEN,
  meta:[['使えるブラウザ', '2023年12月から、主なブラウザの全部で使える']],
}),

/* ---------- 2. 入ってきた側から塗る ---------- */
WD.item({
  cls:'wd-studio', name:'入ってきた側から塗る（向きを知るホバー）', en:'direction-aware hover', tags:['予約表','JS'], hint:'枠の上を動かす',
  desc:'カーソルが<b>入ってきた側から色が入り、出ていく側へぬける</b>。となりの枠へ動かすと、色がカーソルに付いて流れるように見える。予約の空き枠・メニュー・料金表など、枠が並んだ所に。',
  prompt:'音楽スタジオの空き時間を3列×3段の枠で並べて。枠にカーソルが入ったら、いちばん近い辺を調べて、その側からオレンジが0.28秒で入り、出た時は出た側へぬけるようにして。押した枠は塗ったままにして、上に合計の時間と料金を出して。予約ずみの枠は灰色の地に取り消し線で、塗らないで。キーボードで移った時も同じに。',
  html:`
    <h5>Aスタジオ</h5>
    <p role="status">2月6日（土）</p>
    <div class="slots">
      <button type="button">10:00</button><button type="button">11:00</button><button type="button">12:00</button>
      <button type="button">13:00</button><button type="button" disabled>14:00</button><button type="button">15:00</button>
      <button type="button">16:00</button><button type="button">17:00</button><button type="button" disabled>18:00</button>
    </div>`,
  css:`
    .wd-studio{ --ink:#141414; --hot:#ff6a2b; --time:.28s; display:grid; grid-template:46px 1fr / 1fr auto; align-items:center; background:#fff; color:var(--ink); }

    /* ここが主役：塗りの板を、枠の外（--x・--y の側）から中へすべらせる */
    .wd-studio button::before{
      content:""; position:absolute; inset:0; z-index:-1; background:var(--hot);
      transform:translate(var(--x, -101%), var(--y, 0));
      transition:transform var(--time) cubic-bezier(.3,.7,.2,1);
    }
    .wd-studio button.jump::before{ transition:none; }   /* 入る側へ、先に置いておく */

    .wd-studio h5{ margin:0; padding-left:16px; font-size:19px; font-weight:800; }
    .wd-studio p{ margin:0; padding-right:16px; font-size:13.5px; font-weight:700; font-variant-numeric:tabular-nums; }
    .wd-studio .slots{ grid-column:1 / -1; align-self:stretch; display:grid; grid-template:repeat(3, 1fr) / repeat(3, 1fr); gap:2px; padding-top:2px; background:var(--ink); }
    .wd-studio button{ position:relative; z-index:0; clip-path:inset(0); min-height:0; padding:0; border:0; background:#fff; font:700 21px/1 "JetBrains Mono", Consolas, monospace; letter-spacing:-.04em; cursor:pointer; }
    .wd-studio button[aria-pressed=true]{ text-decoration:underline 3px; text-underline-offset:6px; }
    .wd-studio button:disabled{ background:#e6e6e6; color:#5c5c5c; font-weight:400; text-decoration:line-through; cursor:default; }
    .wd-studio button:disabled::before{ display:none; }
    .wd-studio button:focus-visible{ outline:3px solid var(--ink); outline-offset:-7px; }
    @media (prefers-reduced-motion:reduce){ .wd-studio button::before{ transition:none; } }`,
  js:(root) => {
    const status = root.querySelector('p'), day = status.textContent, buttons = [...root.querySelectorAll('button:enabled')];
    // カーソルの場所から、いちばん近い辺を調べる
    const side = (b, x, y) => {
      const r = b.getBoundingClientRect(), left = x - r.left, top = y - r.top;
      const d = [left, r.width - left, top, r.height - top], i = d.indexOf(Math.min(...d));
      return [['-101%', '0'], ['101%', '0'], ['0', '-101%'], ['0', '101%']][i];
    };
    const put = (b, [x, y]) => { b.style.setProperty('--x', x); b.style.setProperty('--y', y); };
    const enter = (b, from) => {
      if (b.dataset.on) return;
      b.dataset.on = '1';
      if (!b.getAnimations({ subtree:true }).length){ b.classList.add('jump'); put(b, from); void b.offsetWidth; b.classList.remove('jump'); }
      put(b, ['0', '0']);
    };
    const leave = (b, to) => {
      if (!b.dataset.on || b.ariaPressed === 'true') return;
      delete b.dataset.on;
      put(b, to);
    };
    const center = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    let over = null;   // いまカーソルが乗っている枠（指は、離すと乗っていないことになる）
    buttons.forEach((b) => {
      b.ariaPressed = 'false';
      b.addEventListener('pointerenter', (e) => { over = b; enter(b, side(b, e.clientX, e.clientY)); });
      b.addEventListener('pointerleave', (e) => { over = null; leave(b, side(b, e.clientX, e.clientY)); });
      // キーボード：前にいた枠の側から入り、次の枠の側へ出る
      b.addEventListener('focus', (e) => { if (b.matches(':focus-visible')) enter(b, e.relatedTarget && root.contains(e.relatedTarget) ? side(b, ...center(e.relatedTarget)) : ['-101%', '0']); });
      b.addEventListener('blur', (e) => { if (over !== b) leave(b, e.relatedTarget && root.contains(e.relatedTarget) ? side(b, ...center(e.relatedTarget)) : ['101%', '0']); });
      b.addEventListener('click', () => {
        b.ariaPressed = String(b.ariaPressed !== 'true');
        if (b.ariaPressed === 'true') enter(b, ['0', '101%']);
        else if (over !== b && !b.matches(':focus-visible')) leave(b, ['0', '101%']);
        const n = buttons.filter((x) => x.ariaPressed === 'true').length;
        status.textContent = n ? `${n}時間　${(n * 1800).toLocaleString()}円` : day;
      });
    });
    // 触るまでの手本：4つの枠を通りぬける
    const tour = [buttons[0], buttons[1], buttons[2], buttons[4]], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const wait = (ms) => root.animate(null, ms).finished;
    let used = false;
    const stop = () => {
      if (used) return;
      used = true;
      if (still && !tour[0].dataset.on) put(tour[0], ['-101%', '0']);
      tour.forEach((b) => { if (over !== b && !b.matches(':focus')) leave(b, ['101%', '0']); });
    };
    root.addEventListener('pointerover', stop);
    root.addEventListener('focusin', stop);
    if (still) put(tour[0], ['-45%', '0']);   // 動きを減らす設定：左から入ってきた途中を見せておく
    else (async () => {
      await wait(500);
      for (const [i, b] of tour.entries()){
        if (used) return;
        if (i) leave(tour[i - 1], side(tour[i - 1], ...center(b)));
        enter(b, i ? side(b, ...center(tour[i - 1])) : ['-101%', '0']);
        await wait(i < 3 ? 380 : 760);
      }
      if (!used) leave(tour[3], ['101%', '0']);
    })();
  },
}),

/* ---------- 3. 2枚目の写真に替わる商品 ---------- */
WD.item({
  cls:'wd-lamp', name:'2枚目の写真に替わる商品', en:'product image swap on hover', tags:['通販','重ねる'], hint:'写真に乗せる',
  desc:'商品に乗せると、<b>使っている所の2枚目</b>にふわっと替わる。開かなくても、大きさや雰囲気まで分かる。服なら着た所、箱なら開けた所を2枚目に。2枚とも先に読みこんでおくと、替わる時に白くならない。この見本は、名前を押しても写真が替わる。',
  prompt:'あかりの通販の商品一覧で、写真にマウスを乗せると、消えているランプの写真から、暗い部屋でともった写真へ0.45秒で替わるようにして。2枚を同じ場所に重ねて opacity で替えて。スマホでは、写真を押すたびに2枚を行き来させ、商品名を押すと商品ページへ進むように分けて。',
  html:`
    <button type="button" aria-pressed="false">
      <span class="photo">
        <svg class="one" viewBox="0 0 130 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-40 0h210v150H-40z" fill="#cfd6d8"/>
          <path d="M-40 122h210v28H-40z" fill="#b3bdc0"/><use href="#wd-lamp-hang" color="#22262a"/>
          <path d="M47 112h36q-2 14-12 14H59q-10 0-12-14z" fill="#fff"/></svg>
        <svg class="two" viewBox="0 0 130 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-40 0h210v150H-40z" fill="#2a1a17"/>
          <path d="M32 68h66l44 82H-12z" fill="#ffc56b" opacity=".32"/><path d="M-40 122h210v28H-40z" fill="#6b3f22"/>
          <ellipse cx="65" cy="128" rx="58" ry="11" fill="#ffd48a" opacity=".75"/><use href="#wd-lamp-hang" color="#8d6a52"/>
          <ellipse cx="65" cy="68" rx="33" ry="5" fill="#fff1c9"/><path d="M47 112h36q-2 14-12 14H59q-10 0-12-14z" fill="#fff8e8"/>
          <path d="M58 106q-3-5 0-9t0-9M71 106q-3-5 0-9t0-9" fill="none" stroke="#fff1c9" stroke-width="1.6" opacity=".7"/></svg>
      </span>
      <b>銅のつり灯り</b><em>24,200円</em>
    </button>
    <button type="button" aria-pressed="false">
      <span class="photo">
        <svg class="one" viewBox="0 0 130 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-40 0h210v150H-40z" fill="#dcd3cf"/>
          <path d="M-40 122h210v28H-40z" fill="#c3b6b0"/><use href="#wd-lamp-desk" color="#fdfbf7"/></svg>
        <svg class="two" viewBox="0 0 130 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-40 0h210v150H-40z" fill="#1c2430"/>
          <circle cx="65" cy="64" r="72" fill="#ffc56b" opacity=".16"/><circle cx="65" cy="64" r="52" fill="#ffc56b" opacity=".22"/>
          <path d="M-40 122h210v28H-40z" fill="#4c3528"/><ellipse cx="65" cy="127" rx="52" ry="8" fill="#ffd48a" opacity=".55"/>
          <path d="M94 119h36v8H94z" fill="#a33b2b"/><path d="M98 111h29v8H98z" fill="#e9dcc0"/><use href="#wd-lamp-desk" color="#ffe3a3"/></svg>
      </span>
      <b>枕もとの灯り</b><em>16,500円</em>
    </button>
    <svg class="parts" width="0" height="0" aria-hidden="true">
      <defs>
        <g id="wd-lamp-hang"><path d="M65 0v30" stroke="currentColor" stroke-width="2"/><path d="M58 28h14v9H58z" fill="currentColor"/>
          <path d="M57 36h16q24 8 26 32H31q2-24 26-32z" fill="#b86a3c"/><path d="M57 36h8q-20 8-24 32H31q2-24 26-32z" fill="#d68b58"/></g>
        <g id="wd-lamp-desk"><path d="M60 70h10l3 48H57z" fill="#b58a3a"/><path d="M44 117h42q4 0 4 5v2H40v-2q0-5 4-5z" fill="#b58a3a"/>
          <path d="M27 76q0-38 38-38t38 38q0 4-4 4H31q-4 0-4-4z" fill="currentColor"/></g>
      </defs>
    </svg>`,
  css:`
    .wd-lamp{ --time:.45s; display:grid; grid-template-columns:repeat(2, minmax(0, 190px)); justify-content:center; gap:12px; padding:12px 12px 10px; background:#fff; color:#2b2320; font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }

    /* ここが主役：2枚を同じ場所に重ねておき、上の1枚の濃さだけを変える */
    .wd-lamp .photo svg{ position:absolute; inset:0; width:100%; height:100%; }
    .wd-lamp .two{ opacity:0; transition:opacity var(--time); }
    .wd-lamp:not(.touch) button:hover .two,          /* マウス：乗せている間 */
    .wd-lamp button:focus-visible .two,              /* キーボード：移ってきた時 */
    .wd-lamp button[aria-pressed=true] .two{ opacity:1; }   /* 指：押すたびに行き来 */

    .wd-lamp button:first-child .two{ animation:wd-lamp-hint 2.4s .5s; }   /* はじめに1回だけ、替わる所を見せる */
    @keyframes wd-lamp-hint{ 20%, 80%{ opacity:1; } }

    .wd-lamp button{ display:grid; grid-template-rows:1fr auto auto; min-width:0; padding:0; border:0; background:none; font:inherit; text-align:left; cursor:pointer; }
    .wd-lamp .parts{ position:absolute; }
    .wd-lamp .photo{ position:relative; overflow:hidden; margin-bottom:7px; }
    .wd-lamp b{ font-size:15px; font-weight:600; line-height:1.4; }
    .wd-lamp em{ font-size:13.5px; font-style:normal; line-height:1.4; }
    .wd-lamp button:focus-visible{ outline:3px solid #a8561f; outline-offset:3px; }
    @media (prefers-reduced-motion:reduce){ .wd-lamp .two, .wd-lamp button:first-child .two{ transition:none; animation:none; } }`,
  js:(root) => {
    const buttons = [...root.querySelectorAll('button')];
    root.addEventListener('pointerover', (e) => {
      const mouse = e.pointerType === 'mouse';
      root.classList.toggle('touch', !mouse);
      if (mouse) buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));   // 指でともした物は、マウスに替わったら消す
    });
    buttons.forEach((b) => b.addEventListener('click', () => {
      if (root.classList.contains('touch')) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    }));
    // 動きを減らす設定：はじめから1つをともしておき、2枚のちがいを見せる
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) buttons[0].setAttribute('aria-pressed', 'true');
  },
}),

/* ---------- 4. 横に並んだ写真が伸びる ---------- */
WD.item({
  cls:'wd-lake', name:'横に並んだ写真が伸びる', en:'expanding image accordion', tags:['写真','宿・観光'], hint:'季節に乗せる',
  desc:'細く並んだ写真の<b>1枚だけが横に広がり、ほかは細くなる</b>。せまい場所で何枚も見せられ、選んだ1枚は大きく見える。季節・部屋・コースの紹介に。広げても写真が横にのびないよう、中の絵の幅は変えない。',
  prompt:'湖畔の宿の春夏秋冬の写真4枚を横に並べて。乗せた1枚が0.55秒で5倍の幅に広がり、ほかは細くなるように。flex-grow で動かして、写真は幅を固定して真ん中を見せて、ゆがまないようにして。細い時は季節の1字だけ、広い時は催しの名前も出して。指で押しても、Tab キーで移っても広がるように。',
  html:`
    <button type="button" class="haru"><svg viewBox="0 0 440 230" aria-hidden="true"><use href="#wd-lake-view"/><g fill="#f7b9c6">
      <circle cx="150" cy="4" r="30"/><circle cx="196" cy="12" r="24"/><circle cx="238" cy="0" r="26"/><circle cx="276" cy="10" r="16"/>
      <circle cx="104" cy="16" r="30"/><circle cx="318" cy="2" r="20"/><circle cx="188" cy="70" r="3"/><circle cx="262" cy="58" r="3"/>
      <circle cx="236" cy="104" r="3"/><circle cx="160" cy="96" r="3"/></g><path d="M196 160h48l-7 12h-34z" fill="#5b3a2c"/>
      <path d="M212 160v-14h16v14" fill="none" stroke="#5b3a2c" stroke-width="3"/></svg><b>春</b><span>桜の舟遊び</span></button>
    <button type="button" class="natsu"><svg viewBox="0 0 440 230" aria-hidden="true"><use href="#wd-lake-view"/>
      <path d="M88 66q-22 0-22-17t20-17q4-22 28-20 12-14 30-4 24-4 24 15 20 2 18 23-2 20-22 20z" fill="#fff"/><path d="M208 162h36l-7 10h-22z" fill="#e8472f"/>
      <path d="M227 159v-44q22 22 20 42zM223 159v-36q-15 18-15 34z" fill="#fff"/></svg><b>夏</b><span>朝凪と帆船</span></button>
    <button type="button" class="aki"><svg viewBox="0 0 440 230" aria-hidden="true"><use href="#wd-lake-view"/>
      <path d="M20 139V124q14-18 24 2q11-16 22 -2q13-17 26 -2q11-15 22 3q14-18 28 -4q12-16 24 2q11-15 22 -3q14-18 28 4q11-15 22 -4q13-17 26 2q12-16 24 -2q14-18 28 4q11-15 22 -3q13-17 26 3q12-16 24 -2q13-17 28 2V139z" fill="#c93f1c"/>
      <path d="M50 139V135q11-15 22 -2q10-14 20 1q9-13 18 1q11-15 22 -2q8-12 16 2q10-14 20 -1q9-13 18 2q12-16 24 -3q8-12 16 2q10-14 20 1q11-15 22 -2q9-13 18 2q10-14 20 -1q11-15 22 1q11-15 24 2q10-14 22 -2q8-12 14 1V139z" fill="#f0a22a"/>
      </svg><b>秋</b><span>紅葉と新そば</span></button>
    <button type="button" class="fuyu"><svg viewBox="0 0 440 230" aria-hidden="true"><use href="#wd-lake-view"/><g fill="#fff">
      <path d="M90 138l60-16 70 12 66-12 70 16z"/><circle cx="214" cy="30" r="3"/><circle cx="236" cy="62" r="2.5"/><circle cx="196" cy="84" r="2.5"/>
      <circle cx="170" cy="40" r="3"/><circle cx="262" cy="22" r="3"/><circle cx="282" cy="78" r="3"/><circle cx="140" cy="78" r="2.5"/>
      <circle cx="316" cy="46" r="3"/><circle cx="224" cy="104" r="2"/><circle cx="120" cy="24" r="3"/></g></svg><b>冬</b><span>雪見風呂</span></button>
    <svg class="parts" width="0" height="0" aria-hidden="true">
      <defs>
        <g id="wd-lake-view">
          <path d="M0 0h440v230H0z" fill="var(--sky)"/>
          <path d="M60 138 164 62 190 78 222 40 262 82 284 70 390 138Z" fill="var(--far)"/>
          <path d="M222 40 194 74 208 70 220 80 232 68 252 72Z" fill="var(--cap)"/>
          <path d="M0 116Q60 92 124 118T250 124 356 112 440 122V142H0Z" fill="var(--near)"/>
          <path d="M0 138h440v92H0z" fill="var(--lake)"/>
          <path d="M120 150h96M236 158h84M170 170h70M96 178h60M260 184h90" stroke="var(--sky)" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>
        </g>
      </defs>
    </svg>`,
  css:`
    .wd-lake{ --time:.55s; display:flex; gap:3px; background:#fff; }

    /* ここが主役：広さの割合（flex-grow）を 1 から 5 へ。残りの写真は、ひとりでにゆずる */
    .wd-lake button{ flex:1 1 0; transition:flex-grow var(--time) cubic-bezier(.3,.8,.2,1); }
    .wd-lake button[aria-expanded=true]{ flex-grow:5; }
    /* 写真の幅は変えずに、真ん中を見せる */
    .wd-lake button > svg{ position:absolute; left:50%; top:0; width:440px; height:230px; margin-left:-220px; }

    .wd-lake .haru{ --sky:#d5e8ea; --far:#8fb0b8; --cap:#fff; --near:#7da06a; --lake:#a9cdd2; --band:#3c6670; }
    .wd-lake .natsu{ --sky:#4d9fc9; --far:#2f6d8f; --cap:#2f6d8f; --near:#23643f; --lake:#2b7fa3; --band:#124c6b; }
    .wd-lake .aki{ --sky:#f2d9a8; --far:#8c6a5a; --cap:#8c6a5a; --near:#a8432a; --lake:#5f7f86; --band:#6f2a1b; }
    .wd-lake .fuyu{ --sky:#8b9bab; --far:#c5d0d9; --cap:#fff; --near:#5d6f7c; --lake:#4b5f70; --band:#28363f; }
    .wd-lake .parts{ position:absolute; }
    .wd-lake button{ position:relative; min-width:44px; padding:0; border:0; overflow:hidden; background:var(--band); color:#fff; font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; cursor:pointer; }
    .wd-lake button::after{ content:""; position:absolute; inset:auto 0 0; height:52px; background:var(--band); }
    .wd-lake b, .wd-lake span{ position:absolute; bottom:0; z-index:1; line-height:52px; white-space:nowrap; }
    .wd-lake b{ left:0; width:44px; font-size:23px; font-weight:600; text-align:center; }
    .wd-lake span{ left:46px; font-size:15px; opacity:0; transition:opacity .2s; }
    .wd-lake [aria-expanded=true] span{ opacity:1; transition:opacity .3s .25s; }
    .wd-lake button:focus-visible{ outline:4px solid #ffd23f; outline-offset:-4px; }
    .wd-lake button:focus-visible::before{ content:""; position:absolute; inset:0; z-index:2; border:4px solid #ffd23f; box-shadow:inset 0 0 0 3px #14202b; }   /* 枠は写真の上に。明るい空でも見えるよう、内側に濃い線 */
    @media (prefers-reduced-motion:reduce){ .wd-lake *{ transition:none !important; } }`,
  js:(root) => {
    const buttons = [...root.querySelectorAll('button')];
    const open = (b) => buttons.forEach((x) => x.setAttribute('aria-expanded', String(x === b)));
    buttons.forEach((b) => ['pointerenter', 'focus', 'click'].forEach((type) => b.addEventListener(type, () => open(b))));
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return open(buttons[0]);
    // はじめは同じ幅で並べ、画面に出たら1枚目を広げて見せる（先に触られたら、何もしない）
    open(null);
    const seen = new IntersectionObserver((list) => {
      if (!list.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      root.animate(null, 700).onfinish = () => { if (!root.querySelector('[aria-expanded=true]')) open(buttons[0]); };
    }, { threshold:.7 });
    seen.observe(root);
    return () => seen.disconnect();
  },
}),

/* ---------- 5. 前と後を比べるつまみ ---------- */
WD.item({
  cls:'wd-paint', name:'前と後を比べるつまみ', en:'before / after comparison slider', tags:['リフォーム','range'], hint:'線を左右に引く',
  desc:'同じ所で撮った2枚を重ね、<b>境目の線を左右に引いて</b>見比べる。塗りかえ・片づけ・写真の補正など、変わったことが売りの仕事に。2枚は、立つ所と向きをそろえて撮るのが大事。',
  prompt:'外壁の塗りかえの、前と後の写真を重ねて、線を左右に引くと見比べられるようにして。上の写真を clip-path: inset() で切り、位置は透明にした input type="range" から取って、矢印キーでも動くように。開いた時に1回だけ線が左右に動いて、引けることを知らせて。',
  html:`
    <div class="photo" aria-hidden="true">
      <svg class="before" viewBox="0 0 520 184" preserveAspectRatio="xMidYMid slice"><use href="#wd-paint-house"/>
        <path d="M176 84l9 16-6 12 10 18M330 96l-8 14 8 10-6 16M250 78l5 12-5 8" fill="none" stroke="#6f6350" stroke-width="2"/>
        <path d="M172 74h20v26q-3 9-7 0-4 12-8 0-3 6-5 0zM318 74h26v20q-4 12-8 2-5 14-10 0-4 6-8 0z" fill="#8f8168"/>
          <path d="M212 38h24v8h10v8h-24v8h-20v-8h6v-8h4zM296 46h20v8h12v8h-24v-8h-8z" fill="#5c5145"/></svg>
      <svg class="after" viewBox="0 0 520 184" preserveAspectRatio="xMidYMid slice"><use href="#wd-paint-house"/></svg>
    </div>
    <i class="line" aria-hidden="true"></i>
    <b class="was">前</b><b class="now">後</b>
    <input type="range" min="0" max="100" value="50" aria-label="前と後の境目">
    <p>築28年の家　外壁と屋根<b>14日間</b></p>
    <svg width="0" height="0" aria-hidden="true">
      <defs>
        <g id="wd-paint-house">
          <path d="M0 0h520v184H0z" fill="#b9dcec"/><path d="M0 158h520v26H0z" fill="var(--grass)"/>
          <path d="M40 158v-34q0-22 20-22t20 22v34zM434 158v-46q0-26 24-26t24 26v46z" fill="var(--tree)"/>
          <path d="M172 72h176v88H172z" fill="var(--wall)"/><path d="M150 76 212 28h96l62 48z" fill="var(--roof)"/>
          <path d="M238 104h38v56h-38z" fill="var(--door)"/><path d="M190 96h34v32h-34zM292 96h40v32h-40z" fill="#5f7f92" stroke="var(--trim)" stroke-width="5"/>
          <path d="M207 96v32M312 96v32" stroke="var(--trim)" stroke-width="3"/><path d="M230 98h54v6h-54z" fill="var(--roof)"/>
            <circle cx="269" cy="134" r="2.5" fill="#ffd23f"/>
        </g>
      </defs>
    </svg>`,
  css:`
    @property --wd-paint-at{ syntax:"<number>"; inherits:true; initial-value:50; }
    .wd-paint{ --navy:#12336b; --edge:calc(22px + (100% - 44px) * var(--wd-paint-at) / 100); background:var(--navy); color:#fff; }

    /* ここが主役：後の写真を、境目より右だけ見せる。境目の値は range のつまみと同じ */
    .wd-paint .after{ clip-path:inset(0 0 0 var(--edge)); }
    .wd-paint .line{ left:var(--edge); }

    /* 開いた時に1回だけ、引けることを知らせる */
    .wd-paint.hint{ animation:wd-paint-hint 2s .5s ease-in-out; }
    @keyframes wd-paint-hint{ 30%{ --wd-paint-at:78; } 70%{ --wd-paint-at:22; } }

    .wd-paint .before{ --wall:#c3b392; --roof:#857a6d; --door:#7a6a55; --trim:#a39678; --grass:#a9a878; --tree:#7f8d62; }
    .wd-paint .after{ --wall:#fff; --roof:#12336b; --door:#c93f23; --trim:#12336b; --grass:#79a94f; --tree:#3f7d49; }
    .wd-paint .photo, .wd-paint input{ position:absolute; inset:0 0 46px; width:100%; height:184px; margin:0; }
    .wd-paint .photo svg{ position:absolute; inset:0; width:100%; height:100%; }
    .wd-paint .line{ position:absolute; top:0; width:4px; height:184px; margin-left:-2px; background:#fff; }
    .wd-paint .line::before{ content:""; position:absolute; left:50%; top:50%; width:44px; height:44px; margin:-22px; border-radius:50%; background:#fff; }
    .wd-paint .line::after{ content:""; position:absolute; left:50%; top:50%; width:22px; height:12px; margin:-6px -11px; background:var(--navy); clip-path:polygon(0 50%, 36% 0, 36% 100%, 0 50%, 100% 50%, 64% 0, 64% 100%, 100% 50%); }
    .wd-paint .was, .wd-paint .now{ position:absolute; left:0; top:0; padding:3px 12px; background:var(--navy); font-size:15px; }
    .wd-paint .now{ left:auto; right:0; background:#c93f23; }
    .wd-paint .photo{ cursor:ew-resize; touch-action:pan-y; }                 /* 縦の指の動きは、ページのスクロールに使う */
    .wd-paint :is(input, .line, .was, .now){ pointer-events:none; }      /* 押す・引くは .photo で受ける。input はキーボードと読み上げのため */
    .wd-paint input{ appearance:none; background:none; }
    .wd-paint input::-webkit-slider-thumb{ appearance:none; width:44px; height:184px; background:transparent; }
    .wd-paint input::-moz-range-thumb{ width:44px; height:184px; border:0; background:transparent; }
    .wd-paint input:focus-visible{ outline:4px solid #ffd23f; outline-offset:-4px; box-shadow:inset 0 0 0 7px var(--navy); }
    .wd-paint p{ position:absolute; inset:auto 0 0; display:flex; justify-content:space-between; margin:0; padding:0 14px; font-size:14px; font-weight:700; line-height:46px; }
    .wd-paint p b{ font-size:17px; }
    @media (prefers-reduced-motion:reduce){ .wd-paint.hint{ animation:none; } }`,
  js:(root) => {
    const input = root.querySelector('input'), photo = root.querySelector('.photo');
    root.classList.add('hint');
    const put = (v) => { root.classList.remove('hint'); root.style.setProperty('--wd-paint-at', v); };
    input.addEventListener('input', () => put(input.value));
    // 押した所・引いた所へ、境目を動かす
    const to = (e) => {
      const r = photo.getBoundingClientRect(), v = Math.min(100, Math.max(0, (e.clientX - r.left - 22) / (r.width - 44) * 100));
      input.value = v;
      put(v);
    };
    // 引いた後に続けて矢印キーでも動かせる。指やマウスの時は、枠は出さない
    const focus = () => input.focus({ preventScroll:true, focusVisible:false });
    let from = null, drag = false;
    photo.addEventListener('pointerdown', (e) => {
      from = e.clientX; drag = e.pointerType === 'mouse';
      photo.setPointerCapture(e.pointerId);
      if (drag) to(e);
    });
    photo.addEventListener('pointermove', (e) => {
      if (from === null) return;
      if (Math.abs(e.clientX - from) > 6) drag = true;   // 指は、横に動いてから付いてくる
      if (drag) to(e);
    });
    photo.addEventListener('pointerup', (e) => { if (from !== null) to(e); from = null; focus(); });
    photo.addEventListener('pointercancel', () => { from = null; });   // 縦のスクロールになった時
    photo.addEventListener('click', focus);
  },
}),

/* ---------- 6. キーボードの枠が、すべって移る ---------- */
WD.item({
  cls:'wd-frame', name:'キーボードの枠が、すべって移る', en:'sliding focus ring', tags:['キーボード','使いやすさ'], hint:'「次へ」を押す',
  desc:'<kbd>Tab</kbd> キーで次のボタンへ移る時、<b>枠が大きさを変えながらすべって付いていく</b>。どこから来て、いまどこにいるかを見失わない。券売機やテレビの画面に。見本では、券を1枚押した後に Tab キーも使える。',
  prompt:'美術館の券売機の画面で、Tab キーで券のボタンを移ると、黄色い太い枠が次のボタンの位置と大きさまで0.22秒ですべって移るようにして。枠は1つだけ作り、:focus-visible の時だけ出して。ボタンの大きさがまちまちでも合うようにして。',
  html:`
    <h5>観覧券<small role="status">券を選ぶ</small></h5>
    <div class="tickets">
      <button type="button" class="big" data-yen="1400"><b>一般</b>1,400円</button>
      <button type="button" data-yen="900"><b>大学生</b>900円</button>
      <button type="button" data-yen="500"><b>高校生</b>500円</button>
      <button type="button" class="wide" data-yen="600"><b>音声ガイド</b>600円</button>
    </div>
    <div class="bottom"><button type="button" class="key"><kbd>Tab</kbd>次へ</button><span>中学生までは無料</span></div>
    <i class="ring" aria-hidden="true"></i>`,
  css:`
    .wd-frame{ --wall:#123d34; --ring:#ffcf2e; --time:.22s; background:var(--wall); color:#fff; }

    /* ここが主役：枠は1つだけ。いまのボタンの位置と大きさを受け取って、そこまで移る */
    .wd-frame .ring{
      position:absolute; left:0; top:0; z-index:1; pointer-events:none;
      width:var(--w); height:var(--h); transform:translate(var(--x), var(--y));
      border:5px solid var(--ring); opacity:0;
      transition:transform var(--time) cubic-bezier(.3,.8,.2,1), width var(--time), height var(--time), opacity .15s;
    }
    .wd-frame .ring.on{ opacity:1; }
    .wd-frame button:focus-visible{ outline:none; }   /* すべる枠が代わりをする */

    .wd-frame h5{ display:flex; justify-content:space-between; align-items:baseline; margin:0; padding:9px 16px 7px; font:600 19px/1.4 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.1em; }
    .wd-frame small{ font:700 14px/1.4 system-ui, -apple-system, "Yu Gothic UI", sans-serif; letter-spacing:0; }
    .wd-frame .tickets{ display:grid; grid-template:66px 56px / 1.15fr 1fr 1fr; gap:8px; padding:0 16px; }
    .wd-frame .big{ grid-row:span 2; }
    .wd-frame .wide{ grid-column:span 2; }
    .wd-frame .tickets button{ display:grid; align-content:center; justify-items:start; min-width:0; padding:0 10px; border:0; background:#fff; color:var(--wall); font-size:13.5px; line-height:1.45; font-variant-numeric:tabular-nums; cursor:pointer; }
    .wd-frame .tickets b{ font-size:15px; }
    .wd-frame .big b{ font-size:26px; }
    .wd-frame .tickets button[aria-pressed=true]{ background:#f0785a; color:#1d120e; }
    .wd-frame .bottom{ position:absolute; inset:auto 16px 6px; display:flex; justify-content:space-between; align-items:center; font-size:12.5px; }
    .wd-frame .key{ min-height:44px; padding:0 10px 0 0; border:0; background:none; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-frame kbd{ margin-right:8px; padding:4px 9px 6px; border-radius:4px; background:#fff; box-shadow:inset 0 -3px #b9c9c4; color:var(--wall); font:700 13px/1.4 inherit; }
    @media (prefers-reduced-motion:reduce){ .wd-frame .ring{ transition:none; } }`,
  js:(root) => {
    const ring = root.querySelector('.ring'), next = root.querySelector('.key'), total = root.querySelector('small');
    const tickets = [...root.querySelectorAll('.tickets button')];
    let at = null, used = false;
    const put = (b) => {
      const a = root.getBoundingClientRect(), r = b.getBoundingClientRect(), pad = 7;   // 7px 外側を囲む
      ring.style.setProperty('--x', `${r.left - a.left - pad}px`);
      ring.style.setProperty('--y', `${r.top - a.top - pad}px`);
      ring.style.setProperty('--w', `${r.width + pad * 2}px`);
      ring.style.setProperty('--h', `${r.height + pad * 2}px`);
    };
    const move = (b) => {
      if (!ring.classList.contains('on')){                 // かくれていた時は、前にいた所に置いてから
        ring.style.transition = 'opacity .15s';
        put(at || b); void ring.offsetWidth;
        ring.style.transition = '';
      }
      put(b);
      ring.classList.add('on');
      at = b;
    };
    root.addEventListener('focusin', (e) => {
      used = true;
      if (e.target.matches(':focus-visible')) return move(e.target);
      if (e.target !== next){ ring.classList.remove('on'); at = e.target; }   // マウスで押した時は出さない
    });
    root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget)) ring.classList.remove('on'); });
    // 指やマウスの人のために、Tab キーの代わり
    next.addEventListener('click', (e) => {
      used = true;
      const to = tickets[(tickets.indexOf(at) + 1) % tickets.length];
      if (e.detail === 0) to.focus();   // キーで押した時は、本当の位置もいっしょに移す
      else move(to);
    });
    tickets.forEach((b) => b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      const yen = tickets.filter((x) => x.getAttribute('aria-pressed') === 'true').reduce((n, x) => n + +x.dataset.yen, 0);
      total.textContent = yen ? `合計 ${yen.toLocaleString()}円` : '券を選ぶ';
    }));
    const size = new ResizeObserver(() => { if (ring.classList.contains('on')) put(at); });
    size.observe(root);
    // 触るまでは、枠がひと回りして見せる
    move(tickets[0]);
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) (async () => {
      for (const b of [...tickets.slice(1), tickets[0]]){
        await root.animate(null, 800).finished;
        if (used) return;
        move(b);
      }
    })();
    return () => size.disconnect();
  },
  source:[['MDN :focus-visible', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Selectors/:focus-visible']], checked:SEEN,
}),
] });

})();
