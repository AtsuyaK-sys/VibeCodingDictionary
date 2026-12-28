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
        <path class="route" d="M134 122C136 84 206 74 256 78S360 48 386 82 366 160 316 158 236 170 200 166 132 162 134 122Z"/>
        <g class="port"><circle cx="134" cy="122" r="5"/><circle cx="386" cy="82" r="5"/><circle cx="316" cy="158" r="5"/></g>
      </svg>
      <span style="left:250px; top:107px">小梅島</span>
      <div class="ship">
        <svg width="52" height="26" viewBox="-26 -13 52 26">
          <path class="wake" d="M-13-6-36-11Q-30 0-36 11L-13 6Z"/>
          <path class="hull" d="M-15-7H6Q17-6 22 0 17 6 6 7H-15Q-18 0-15-7Z"/>
          <path class="cabin" d="M-10-4H4V4H-10Z"/>
        </svg>
      </div>
    </div>
    <h5>島めぐり航路<small>1周 45分　800円</small></h5>
    <button type="button" aria-pressed="true">船の向きを道に合わせる</button>`,
  css:`
    .wd-ferry{ --sea:#0f6474; --shoal:#3d8f98; --red:#e8492b; background:var(--sea); color:#fff; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .wd-ferry .sea{ position:absolute; left:50%; top:0; width:520px; height:230px; margin-left:-260px; }

    /* ここが主役：点線と同じ線を offset-path に入れ、offset-distance（どこまで進んだか）を動かす */
    .wd-ferry .ship{
      position:absolute; left:0; top:0;
      offset-path:path("M134 122C136 84 206 74 256 78S360 48 386 82 366 160 316 158 236 170 200 166 132 162 134 122Z");
      offset-rotate:auto;
      animation:wd-ferry-go 12s ease-in-out infinite;
    }
    .wd-ferry.flat .ship{ offset-rotate:0deg; }   /* 比べるため：いつも右を向いたまま */
    @keyframes wd-ferry-go{
      0%{ offset-distance:0%; }
      40%, 45%{ offset-distance:43%; }     /* 同じ値を2回書くと、その間は止まる（港） */
      65%, 70%{ offset-distance:64%; }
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
    .wd-ferry button{ position:absolute; left:14px; bottom:12px; min-height:44px; padding:0 14px 0 38px; border:0; border-radius:4px; background:#fff; color:#0b4a57; font-size:13px; font-weight:700; cursor:pointer; }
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
  prompt:'水族館のお知らせに、6コマのペンギンの歩きを入れて。6コマを横1列に並べた画像を、1コマ分の窓から見せ、animation-timing-function: steps(6) で1.2秒かけて左へ送り、くり返して。下に6コマの一覧も置き、いま出ているコマに印を付けて。',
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
      <button type="button" aria-label="1コマ目で止める"></button><button type="button" aria-label="2コマ目で止める"></button><button type="button" aria-label="3コマ目で止める"></button><button type="button" aria-label="4コマ目で止める"></button><button type="button" aria-label="5コマ目で止める"></button><button type="button" aria-label="6コマ目で止める"></button>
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
        var(--translate, wd-lift-translate) 3s ease-in-out infinite alternate,
        var(--rotate, wd-lift-rotate) 1.7s ease-in-out infinite alternate,
        var(--scale, wd-lift-scale) 1.1s ease-in-out infinite alternate;
    }
    @keyframes wd-lift-translate{ from{ translate:0 16px; } to{ translate:0 -14px; } }
    @keyframes wd-lift-rotate{ from{ rotate:-5deg; } to{ rotate:5deg; } }
    @keyframes wd-lift-scale{ from{ scale:1; } to{ scale:1.05; } }

    .wd-lift .place{ position:absolute; left:calc(50% + 10px); top:24px; }
    .wd-lift .balloon{ display:block; transform-origin:50% 90%; }
    .wd-lift .hill{ position:absolute; left:0; bottom:0; width:100%; height:112px; }
    .wd-lift h5{ position:absolute; left:18px; top:16px; margin:0; font-size:29px; font-weight:800; line-height:1.15; }
    .wd-lift p{ position:absolute; left:18px; top:88px; margin:0; font-size:14px; font-weight:800; line-height:1.45; }
    .wd-lift fieldset{ position:absolute; inset:auto 0 0; display:grid; grid-template-columns:repeat(3, 1fr); min-width:0; margin:0; padding:0 8px 2px; border:0; background:var(--night); color:#fff; }
    .wd-lift legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .wd-lift label{ display:grid; grid-template-columns:24px 1fr; align-content:center; min-height:46px; padding-left:6px; font-size:12px; line-height:1.35; cursor:pointer; }
    .wd-lift label b{ font-size:13.5px; font-weight:800; }
    .wd-lift input{ grid-row:span 2; align-self:center; width:18px; height:18px; margin:0; accent-color:#ffb08f; }
    .wd-lift label:has(:not(:checked)){ opacity:.75; }
    .wd-lift input:focus-visible{ outline:3px solid #ffd76b; outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .wd-lift .balloon{ animation:none; rotate:4deg; } }`,
  js:(root) => {
    const balloon = root.querySelector('.balloon'), base = { translate:'0 0', rotate:'0deg', scale:'1' };
    root.addEventListener('change', (e) => {
      const key = e.target.value, now = getComputedStyle(balloon)[key];
      if (e.target.checked) root.style.removeProperty('--' + key);
      else {                                   // 外した動きだけ、いまの所から元の形へもどす
        root.style.setProperty('--' + key, 'none');
        balloon.animate({ [key]:[now === 'none' ? base[key] : now, base[key]] }, { duration:400, easing:'ease-out' });
      }
    });
  },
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
      <svg style="--i:0; --dish:#c8322b" viewBox="0 0 100 74"><use href="#wd-lane-dish"/><g fill="#a81e2d"><use href="#wd-lane-fish" x="14" y="16"/><use href="#wd-lane-fish" x="36" y="27"/></g></svg>
      <svg style="--i:1; --dish:#1d4e9e" viewBox="0 0 100 74"><use href="#wd-lane-dish"/><g fill="#f6c52c"><use href="#wd-lane-fish" x="14" y="16"/><use href="#wd-lane-fish" x="36" y="27"/></g><path d="M34 14h9v24h-9zM56 25h9v24h-9z" fill="#1c2b22"/></svg>
      <svg style="--i:2; --dish:#1d4e9e" viewBox="0 0 100 74"><use href="#wd-lane-dish"/><g fill="#f5793a"><use href="#wd-lane-fish" x="14" y="16"/><use href="#wd-lane-fish" x="36" y="27"/></g><path d="M24 25l7-10M34 25l7-10M44 25l7-10M46 36l7-10M56 36l7-10M66 36l7-10" stroke="#ffd9bd" stroke-width="2.4"/></svg>
      <svg style="--i:3; --dish:#c8322b" viewBox="0 0 100 74"><use href="#wd-lane-dish"/><g fill="#1c2b22"><path d="M18 20h22v17a11 5 0 0 1-22 0zM46 28h22v17a11 5 0 0 1-22 0z"/></g><g fill="#ff8a1f"><ellipse cx="29" cy="20" rx="11" ry="5.5"/><ellipse cx="57" cy="28" rx="11" ry="5.5"/></g></svg>
    </div>
    <div class="how">
      <button type="button" aria-pressed="true">マイナスでずらす</button>
      <button type="button" aria-pressed="false">プラスでずらす</button>
    </div>
    <svg width="0" height="0" aria-hidden="true">
      <defs>
        <g id="wd-lane-dish"><path d="M34 60h32l-4 11H38z" fill="var(--dish)"/><ellipse cx="50" cy="50" rx="49" ry="16" fill="var(--dish)"/><ellipse cx="50" cy="48" rx="41" ry="12" fill="#dce5eb"/></g>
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
    .wd-lane button:focus-visible{ outline:3px solid #f5793a; outline-offset:2px; }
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
    .wd-hang button:focus-visible{ outline:3px solid #fff; outline-offset:2px; }
    .wd-hang .bar{ position:absolute; inset:auto 0 0; display:grid; grid-template-columns:30% 1fr; height:28px; background:#fff; font-size:12px; font-weight:700; line-height:28px; text-align:center; }
    .wd-hang .bar span:nth-child(2){ background:#ffcf33; }
    .wd-hang.busy .bar{ grid-template-columns:1fr 0; }
    .wd-hang.busy .bar span:last-child{ visibility:hidden; }
    .wd-hang .bar i{ position:absolute; inset:0 100% 0 0; width:100%; border-left:3px solid var(--green); animation:wd-hang-now var(--time) linear infinite; }
    @keyframes wd-hang-now{ to{ transform:translateX(100%); } }
    @media (prefers-reduced-motion:reduce){ .wd-hang .shirt{ animation:none; rotate:8deg; } .wd-hang .bar i{ animation:none; } }`,
  js:(root) => {
    const button = root.querySelector('button');
    button.addEventListener('click', () => {
      const busy = root.classList.toggle('busy');
      button.setAttribute('aria-pressed', String(!busy));
    });
  },
}),

/* ---------- 6. 図形から図形へ変わる ---------- */
WD.item({
  cls:'wd-fold', name:'図形から図形へ変わる（clip-path）', en:'clip-path polygon morph', tags:['折り紙','polygon'], hint:'形を選ぶ',
  desc:'<code>polygon()</code> の<b>頂点を動かして、別の形に変える</b>。前と後で頂点の数をそろえるのが条件。面を何枚か重ねると、折り紙のように折れて見える。アイコンの切りかえや、章の始まりに。',
  prompt:'折り紙教室の見出しに、舟・魚・きつね・鶴と形が変わる絵を入れて。三角と四角の面を6枚重ね、どの形でも1枚を4つの頂点の clip-path: polygon() で書いて、0.7秒で移して。面ごとに0.05秒ずつ遅らせて、折れていくように。',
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
    // 触るまでは、ひとりでに変わる
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const timer = still ? 0 : setInterval(() => show((at + 1) % shapes.length), 2400);
    buttons.forEach((b, i) => b.addEventListener('click', () => { clearInterval(timer); show(i); }));
    return () => clearInterval(timer);
  },
  source:[['Web Platform Status（clip-path）', 'https://webstatus.dev/features/clip-path'], ['MDN polygon()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/basic-shape/polygon']], checked:SEEN,
}),
] });

})();
