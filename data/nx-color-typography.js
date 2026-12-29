/* color-typography — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭。見本は WD（data/web-design-core.js）で、画面とコードを1つの元から作る */
(function(){
const H = 280;                   // 見本の高さ（12件とも同じ）
const SEEN = '2026年12月29日';   // 出典を確かめた日

/* ==================== 前からある項目の出典 ==================== */
NX.cite({
  'コントラスト比（読みやすさ）':{ source:[['WCAG 2.2 日本語訳（大きな文字）', 'https://waic.jp/translations/WCAG22/']], checked:SEEN },
  'Tailwind CSS のカラーパレット':{ source:[['Tailwind CSS：Colors（英語）', 'https://tailwindcss.com/docs/colors']], checked:SEEN },
});

NX.add('theory', { title:'決める色をへらして、残りは CSS に計算させる', note:'昼と夜、うすい地、線、相手の色。1つ決めたら、あとは割合や角度で作れます。どの見本も、使えない古いブラウザでの見え方まで書いてあります。', items:[

/* ---------- light-dark() ---------- */
WD.item({
  cls:'nx-color-typography-hiruyoru', h:H, name:'昼と夜の色を、1行に2つ書く（light-dark）', en:'light-dark()', tags:['light-dark','夜の画面'], hint:'昼と夜を替える',
  desc:'<code>color: light-dark(昼の色, 夜の色)</code> と書くと、画面の設定に合わせて<b>どちらかが自動で選ばれる</b>。昼用と夜用の CSS を2か所に分けなくてよく、書き忘れがへる。使うには、親に <code>color-scheme: light dark</code> が要る。ボタンで切りかえる時も、この <code>color-scheme</code> だけを替える。',
  prompt:'図書室の案内のページを、昼と夜の2色で作って。地・題・線の色は、変数にして light-dark(昼の色, 夜の色) で1行ずつ書き、いちばん外側に color-scheme: light dark を付ける。「昼・夜・機械に合わせる」のボタンは、color-scheme の値だけを替える。light-dark() が使えない古いブラウザでは、昼の色で出るように、先に昼の色だけを書いておいて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@500&display=swap&text=海辺の図書室">`,
  html:`
    <p>開室　10:00 – 21:00</p>
    <h5>海辺の<br>図書室</h5>
    <code>light-dark(<b class="day">#0d3440</b>, <b class="night">#f0dfae</b>)</code>
    <div class="way"><button type="button" value="light">昼</button><button type="button" value="dark">夜</button><button type="button" value="light dark">機械に合わせる</button></div>`,
  css:`
    .nx-color-typography-hiruyoru{ --ground:#dbe7e6; --ink:#0d3440; --soft:#48656c; --line:#a9c0c1; }   /* 使えないブラウザは、昼の色 */

    /* ここが主役：1行に、昼の色と夜の色 */
    @supports (color:light-dark(red, red)){
      .nx-color-typography-hiruyoru{ color-scheme:light dark; --ground:light-dark(#dbe7e6, #0a1a24); --ink:light-dark(#0d3440, #f0dfae); --soft:light-dark(#48656c, #93a7ad); --line:light-dark(#a9c0c1, #2b4450); }
    }
    .nx-color-typography-hiruyoru{ padding:18px 20px 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; transition:background-color .7s, color .7s; }
    .nx-color-typography-hiruyoru p{ margin:0 0 10px; color:var(--soft); font-size:12.5px; font-weight:500; line-height:1.5; letter-spacing:.04em; }
    .nx-color-typography-hiruyoru h5{ margin:0; font:500 clamp(50px, 20cqw, 68px)/1.08 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.05em; }
    .nx-color-typography-hiruyoru code{ position:absolute; left:20px; bottom:54px; padding:0; border:0; background:none; color:var(--soft); font:400 12px/1.5 "JetBrains Mono", Consolas, monospace; white-space:nowrap; }
    .nx-color-typography-hiruyoru code b{ font-weight:400; }
    .nx-color-typography-hiruyoru code .on{ color:var(--ink); font-weight:600; text-decoration:underline; text-underline-offset:4px; }
    .nx-color-typography-hiruyoru .way{ position:absolute; inset:auto 12px 0; display:flex; gap:4px; border-top:1px solid var(--line); }
    .nx-color-typography-hiruyoru button{ min-width:44px; height:44px; padding:0 8px; border:0; background:none; color:var(--soft); font-size:13px; font-weight:500; white-space:nowrap; cursor:pointer; }
    .nx-color-typography-hiruyoru button[aria-pressed=true]{ color:var(--ink); font-weight:700; }
    .nx-color-typography-hiruyoru button:focus-visible{ outline:2px solid var(--ink); outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .nx-color-typography-hiruyoru{ transition:none; } }`,
  js:(root) => {
    const buttons = [...root.querySelectorAll('button')], dark = matchMedia('(prefers-color-scheme: dark)');
    let way = 'light';
    const show = () => {
      root.style.colorScheme = way;                                    // 替えるのは、ここだけ
      const night = way === 'dark' || (way !== 'light' && dark.matches);
      root.querySelector('.day').classList.toggle('on', !night); root.querySelector('.night').classList.toggle('on', night);
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === way)));
    };
    buttons.forEach((b) => b.addEventListener('click', () => { way = b.value; show(); }));
    dark.addEventListener('change', show); show();
    return () => dark.removeEventListener('change', show);
  },
  source:[['MDN light-dark()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/color_value/light-dark'], ['Web Platform Status（light-dark）', 'https://webstatus.dev/features/light-dark']], checked:SEEN,
  meta:[['使えるブラウザ', '2024年5月から、主なブラウザの全部で使える']],
}),

/* ---------- color-mix() ---------- */
WD.item({
  cls:'nx-color-typography-maze', h:H, name:'決める色は1つだけ。残りは、まぜて作る（color-mix）', en:'color-mix()', tags:['color-mix','色数をへらす'], hint:'色を替える',
  desc:'<code>color-mix(in oklab, 色 12%, white)</code> は、<b>2つの色を決めた割合でまぜる</b>書き方。うすい地、線、濃い字、押した時の色を、もとの1色から作れる。もとの色を替えると全部がついてくるので、色ちがいのページもすぐできる。まぜた後の字の濃さは、かならず確かめる。',
  prompt:'染めの工房の予約ページを、色を1つだけ決めて作って。もとの色は変数 --c。地は color-mix(in oklab, var(--c) 12%, white)、線は 35%と white、字は 45%と black、ボタンはもとの色、押した時は 78%と black。つまみで --c の色みを変えると、全部が一度に変わるように。まぜた割合を、それぞれの場所の横に小さく書いて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Klee+One:wght@600&display=swap&text=染める日を、えらぶ">`,
  html:`
    <h5>染める日を、<br>えらぶ</h5>
    <ul><li>地<i>12% ＋ 白</i></li><li>線<i>35% ＋ 白</i></li><li>字<i>45% ＋ 黒</i></li></ul>
    <button type="button">予約する<i>もとの色 100%</i></button>
    <label>もとの色<input type="range" min="0" max="359" value="155"></label>`,
  css:`
    .nx-color-typography-maze{
      --h:155;
      --c:oklch(48% .1 var(--h));                        /* 決める色は、これだけ */
      --pale:color-mix(in oklab, var(--c) 12%, white);
      --line:color-mix(in oklab, var(--c) 35%, white);
      --ink:color-mix(in oklab, var(--c) 45%, black);
      --push:color-mix(in oklab, var(--c) 78%, black);
    }
    .nx-color-typography-maze{ padding:20px 20px 0; background:var(--pale); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-color-typography-maze h5{ margin:0; font:600 clamp(28px, 11cqw, 42px)/1.25 "Klee One", "Hiragino Sans", "Yu Gothic UI", sans-serif; letter-spacing:-.05em; }
    .nx-color-typography-maze ul{ position:absolute; right:20px; top:24px; width:104px; margin:0; padding:0; list-style:none; }
    .nx-color-typography-maze li{ display:flex; justify-content:space-between; margin:0; padding:5px 0; border-top:1px solid var(--line); font-size:12px; font-weight:700; line-height:1.5; }
    .nx-color-typography-maze i{ font-style:normal; font-weight:500; }
    .nx-color-typography-maze button{ position:absolute; inset:auto 20px 58px; display:flex; align-items:center; justify-content:space-between; height:54px; padding:0 18px; border:0; border-radius:2px; background:var(--c); color:#fff; font-size:16px; font-weight:700; cursor:pointer; transition:background-color .2s; }
    .nx-color-typography-maze button i{ font-size:12px; }
    .nx-color-typography-maze button:is(:hover, :active){ background:var(--push); }
    .nx-color-typography-maze label{ position:absolute; inset:auto 20px 0; display:flex; align-items:center; gap:12px; border-top:1px solid var(--line); font-size:13px; font-weight:500; white-space:nowrap; }
    .nx-color-typography-maze input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--c); cursor:pointer; }
    .nx-color-typography-maze :is(button, input):focus-visible{ outline:2px solid var(--ink); outline-offset:2px; }
    .nx-color-typography-maze input:focus-visible{ outline-offset:-6px; }
    @container (max-width:380px){ .nx-color-typography-maze h5{ font-size:clamp(28px, 10cqw, 34px); } .nx-color-typography-maze ul{ position:static; width:auto; display:flex; gap:12px; margin-top:10px; } .nx-color-typography-maze li{ flex:1; display:block; } .nx-color-typography-maze li i{ display:block; } }
    @media (prefers-reduced-motion:reduce){ .nx-color-typography-maze button{ transition:none; } }`,
  js:(root) => {
    const range = root.querySelector('input'), button = root.querySelector('button');
    range.addEventListener('input', () => root.style.setProperty('--h', range.value));
    const say = (on) => { button.querySelector('i').textContent = on ? '78% ＋ 黒' : 'もとの色 100%'; };   // 触れている間は、まぜた割合を出す
    button.addEventListener('pointerenter', () => say(true)); button.addEventListener('pointerleave', () => say(false));
  },
  source:[['MDN color-mix()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/color_value/color-mix'], ['Web Platform Status（color-mix）', 'https://webstatus.dev/features/color-mix']], checked:SEEN,
  meta:[['使えるブラウザ', '2023年5月から、主なブラウザの全部で使える']],
}),

/* ---------- 相対色 ---------- */
WD.item({
  cls:'nx-color-typography-kaku', h:H, name:'もとの色から、角度をずらして相手の色を出す（相対色）', en:'relative color syntax', tags:['oklch(from …)','配色'], hint:'角度を変える',
  desc:'<code>oklch(from もとの色 l c calc(h + 150))</code> と書くと、<b>明るさとあざやかさはそのまま、色みだけをずらした色</b>になる。もとの色を替えれば、相手の色も自動で変わる。角度は、30くらいでとなりの色、180で向かいの色。3色をそろえた明るさで出せるので、上の白い字の読みやすさもそろう。',
  prompt:'音楽会の3日分の色を、もとの1色から作って。1日目がもとの色、2日目は oklch(from var(--c) l c calc(h + var(--turn)))、3日目は、その2倍ずらした色。3つを縦長の面にして、それぞれに曜日を大きな白い字で書き、下に「+40°」のように角度を書く。つまみで角度を0〜120度に変えられるように。相対色が使えないブラウザ用に、先に決まった3色を書いておいて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Syne:wght@700&display=swap&text=FRISATUN">`,
  html:`
    <div class="day"><b>FRI</b><span></span></div><div class="day"><b>SAT</b><span></span></div><div class="day"><b>SUN</b><span></span></div>
    <label>ずらす角度<input type="range" min="0" max="120" step="5" value="40"><output></output></label>`,
  css:`
    .nx-color-typography-kaku{ --c:#9a3324; --turn:40; --second:#75501a; --third:#3f6227; }   /* 使えないブラウザは、決まった3色 */

    /* ここが主役：明るさ l と、あざやかさ c はそのまま。色みの角度 h だけを足す */
    @supports (color:oklch(from red l c h)){
      .nx-color-typography-kaku{ --second:oklch(from var(--c) l c calc(h + var(--turn))); --third:oklch(from var(--c) l c calc(h + var(--turn) * 2)); }
    }
    .nx-color-typography-kaku{ display:grid; grid-template:minmax(0, 1fr) 45px / repeat(3, 1fr); background:#171412; color:#fff; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-color-typography-kaku .day{ position:relative; overflow:hidden; background:var(--c); }
    .nx-color-typography-kaku .day:nth-child(2){ background:var(--second); }
    .nx-color-typography-kaku .day:nth-child(3){ background:var(--third); }
    .nx-color-typography-kaku b{ position:absolute; left:calc(50% - .5em); top:12px; font:700 clamp(60px, 22cqw, 84px)/1 Syne, "Arial Black", sans-serif; letter-spacing:-.05em; writing-mode:vertical-rl; }
    .nx-color-typography-kaku span{ position:absolute; left:10px; bottom:8px; font-size:13px; font-weight:700; line-height:1.4; }
    .nx-color-typography-kaku label{ grid-column:1 / -1; display:flex; align-items:center; gap:12px; padding:0 16px; font-size:13px; font-weight:500; white-space:nowrap; }
    .nx-color-typography-kaku input{ flex:1; min-width:0; height:44px; margin:0; accent-color:#fff; cursor:pointer; }
    .nx-color-typography-kaku output{ min-width:36px; text-align:right; }
    .nx-color-typography-kaku input:focus-visible{ outline:2px solid #fff; outline-offset:-6px; }`,
  js:(root) => {
    const range = root.querySelector('input'), notes = root.querySelectorAll('.day span');
    const show = () => {
      root.style.setProperty('--turn', range.value); root.querySelector('output').textContent = `${range.value}°`;
      notes.forEach((n, i) => { n.textContent = i ? `＋${range.value * i}°` : 'もと'; });
    };
    range.addEventListener('input', show); show();
  },
  source:[['MDN 相対色の使用', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Colors/Using_relative_colors'], ['Web Platform Status（Relative colors）', 'https://webstatus.dev/features/relative-color']], checked:SEEN,
  meta:[['使えるブラウザ', '2024年9月から、主なブラウザの全部で使える']],
}),

/* ---------- 色みのある灰色 ---------- */
WD.item({
  cls:'nx-color-typography-hai', h:H, name:'まっ白・まっ黒をやめて、少しだけ色をまぜる', en:'tinted neutrals', tags:['灰色','地の色'], hint:'色みを変える',
  desc:'地の白と字の黒に、<b>気づかないくらいの色</b>を同じ向きで入れると、ページに空気が出る。黄みなら紙や木のように、青みなら金属や朝のように感じる。<code>oklch(95% .012 80)</code> のまん中の数字が色の濃さで、.01〜.02 くらいで足りる。地・線・字の3つを、同じ角度でそろえるのがこつ。',
  prompt:'家具の工房のページを、色みのある灰色だけで作って。地は oklch(94% .014 var(--h))、線は oklch(80% .02 var(--h))、字は oklch(26% .025 var(--h))。--h をつまみで0〜359に変えられるようにして、「色なし」を押すと、まん中の数字を0にする。題は椅子の名前を大きく、値段と寸法は小さく。写真やほかの色は使わないで。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@300;500&display=swap&text=No.70123456789WDH">`,
  html:`
    <h5>No.7</h5>
    <p>背もたれの低い椅子<br>なら材、油仕上げ</p>
    <dl><div><dt>W</dt><dd>480</dd></div><div><dt>D</dt><dd>510</dd></div><div><dt>H</dt><dd>690</dd></div></dl>
    <div class="set"><label><span></span><input type="range" min="0" max="359" value="75" aria-label="色みの角度"></label><button type="button" aria-pressed="false">色なし</button></div>`,
  css:`
    .nx-color-typography-hai{ --h:75; --k:1; }   /* 色みの角度と、入れるか（1）入れないか（0） */

    /* ここが主役：明るさだけを変えて、色みの角度はそろえる */
    .nx-color-typography-hai{ background:oklch(93.5% calc(.016 * var(--k)) var(--h)); color:oklch(26% calc(.028 * var(--k)) var(--h)); --rule:oklch(78% calc(.024 * var(--k)) var(--h)); }

    .nx-color-typography-hai{ padding:16px 20px 0; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-color-typography-hai h5{ margin:0 0 0 -.05em; font:300 clamp(86px, 34cqw, 132px)/.92 Figtree, "Helvetica Neue", Arial, sans-serif; letter-spacing:-.075em; }
    .nx-color-typography-hai p{ margin:12px 0 0; font-size:13px; font-weight:500; line-height:1.65; }
    .nx-color-typography-hai dl{ position:absolute; right:20px; bottom:58px; width:76px; margin:0; font:500 13px/1.75 Figtree, "Helvetica Neue", Arial, sans-serif; }
    .nx-color-typography-hai dl div{ display:flex; justify-content:space-between; border-top:1px solid var(--rule); }
    .nx-color-typography-hai :is(dt, dd){ margin:0; font:inherit; color:inherit; }
    .nx-color-typography-hai .set{ position:absolute; inset:auto 20px 0; display:flex; align-items:center; gap:10px; border-top:1px solid var(--rule); font-size:13px; font-weight:500; }
    .nx-color-typography-hai label{ flex:1; display:flex; align-items:center; gap:10px; min-width:0; white-space:nowrap; } .nx-color-typography-hai label span{ min-width:5.2em; }
    .nx-color-typography-hai input{ flex:1; min-width:0; height:44px; margin:0; accent-color:currentColor; cursor:pointer; }
    .nx-color-typography-hai button{ height:44px; padding:0 4px; border:0; background:none; color:inherit; font-size:13px; font-weight:500; white-space:nowrap; cursor:pointer; }
    .nx-color-typography-hai button[aria-pressed=true]{ font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-color-typography-hai :is(input, button):focus-visible{ outline:2px solid currentColor; outline-offset:-5px; }`,
  js:(root) => {
    const range = root.querySelector('input'), button = root.querySelector('button');
    const names = [[25, '赤みの灰'], [110, '黄みの灰'], [170, '緑みの灰'], [270, '青みの灰'], [330, '紫みの灰'], [360, '赤みの灰']];
    const show = () => {
      const off = button.getAttribute('aria-pressed') === 'true';
      root.style.setProperty('--h', range.value); root.style.setProperty('--k', off ? 0 : 1);
      root.querySelector('label span').textContent = off ? 'ただの灰' : names.find(([h]) => range.value <= h)[1];
    };
    range.addEventListener('input', () => { button.setAttribute('aria-pressed', 'false'); show(); });
    button.addEventListener('click', () => { button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true')); show(); });
    show();
  },
  source:[['MDN oklch()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/color_value/oklch'], ['Web Platform Status（Oklab と OkLCh）', 'https://webstatus.dev/features/oklab']], checked:SEEN,
}),

/* ---------- グラデーションの通り道 ---------- */
WD.item({
  cls:'nx-color-typography-michi', h:H, name:'青から黄へ、どの道を通るか（グラデーションの色空間）', en:'gradient color interpolation', tags:['グラデーション','in oklch'], hint:'道を選ぶ',
  desc:'2色のグラデーションは、<b>途中でどの色を通るか</b>を選べる。何も書かないと、青と黄の間が灰色っぽくにごる。<code>in oklab</code> は明るさがなめらか、<code>in oklch</code> は色の輪を回るので、あざやかなまま緑を通る。<code>longer hue</code> と足すと、遠回りして赤や紫を通る。',
  prompt:'青 #1d3fd0 から黄 #ffd400 への横向きのグラデーションを、4つの道で上から並べて見くらべられるようにして。何も書かない（sRGB）、in oklab、in oklch、in oklch longer hue。選んだ1本だけを高く広げ、ほかは細い帯にする。広がる動きは0.6秒。選んだ道の書き方を、下に等幅の字で「to right in oklch」のように出して。',
  html:`
    <div class="roads"></div>
    <code></code>
    <div class="pick"></div>`,
  css:`
    .nx-color-typography-michi{ --a:#1d3fd0; --b:#ffd400; display:grid; grid-template-rows:minmax(0, 1fr) 34px 45px; background:#17171b; color:#f1f0ea; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-color-typography-michi .roads{ display:flex; flex-direction:column; gap:2px; min-height:0; }
    .nx-color-typography-michi .roads i{ flex:1 1 0; min-height:0; background:linear-gradient(to right, var(--a), var(--b)); transition:flex-grow .6s cubic-bezier(.65, 0, .35, 1); }

    /* ここが主役：「to right」のうしろに、通る道を書く */
    .nx-color-typography-michi .roads i:nth-child(2){ background-image:linear-gradient(to right in oklab, var(--a), var(--b)); }
    .nx-color-typography-michi .roads i:nth-child(3){ background-image:linear-gradient(to right in oklch, var(--a), var(--b)); }
    .nx-color-typography-michi .roads i:nth-child(4){ background-image:linear-gradient(to right in oklch longer hue, var(--a), var(--b)); }
    .nx-color-typography-michi .roads .on{ flex-grow:11; }

    .nx-color-typography-michi code{ align-self:end; padding:0 16px; border:0; background:none; color:#c9c7bd; font:400 12px/1.6 "JetBrains Mono", Consolas, monospace; white-space:nowrap; }
    .nx-color-typography-michi .pick{ display:grid; grid-template-columns:repeat(4, 1fr); padding:0 8px; }
    .nx-color-typography-michi button{ padding:0; border:0; background:none; color:#a9a79d; font-size:13px; font-weight:500; white-space:nowrap; cursor:pointer; }
    .nx-color-typography-michi button[aria-pressed=true]{ color:#fff; font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-color-typography-michi button:focus-visible{ outline:2px solid #fff; outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .nx-color-typography-michi .roads i{ transition:none; } }`,
  js:(root) => {
    const roads = [['そのまま', ''], ['oklab', 'in oklab'], ['oklch', 'in oklch'], ['遠回り', 'in oklch longer hue']];
    const box = root.querySelector('.roads'), pick = root.querySelector('.pick');
    box.innerHTML = roads.map(() => '<i></i>').join(''); pick.innerHTML = roads.map(([n], i) => `<button type="button" value="${i}">${n}</button>`).join('');
    const show = (i) => {
      [...box.children].forEach((r, n) => r.classList.toggle('on', n === i)); [...pick.children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
      root.querySelector('code').textContent = `to right ${roads[i][1] || '（何も書かない）'}`;
    };
    pick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(+b.value); });
    show(0);
  },
  source:[['MDN linear-gradient()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/gradient/linear-gradient'], ['CSS Images Level 4（色のつなぎ方。英語）', 'https://www.w3.org/TR/css-images-4/']], checked:SEEN,
  meta:[['使えない時', '古いブラウザでは、何も書かない時と同じ色になるように、先に普通の書き方を置いてある']],
}),

/* ---------- 色の広い画面 ---------- */
WD.item({
  cls:'nx-color-typography-hiroi', h:H, name:'新しい画面だけが出せる、あざやかな色（Display P3）', en:'wide gamut color, Display P3', tags:['P3','あざやかさ'], hint:'色を選ぶ',
  desc:'今のスマホやノートPCには、<code>#ff0000</code> の書き方（sRGB）では書けない、<b>もっとあざやかな色</b>を出せる物が多い。<code>color(display-p3 1 0.2 0)</code> のように書く。出せない画面では、近い色に置きかわる。左右の差が見えない時は、その画面が広い色に対応していない。目立たせる1か所だけに使う。',
  prompt:'新しいスニーカーの発表のページで、主役の色だけを Display P3 で書いて。先に普通の #ff4b00 を書き、@media (color-gamut: p3) の中で color(display-p3 1 0.33 0.06) に上書きする。左半分に P3、右半分に普通の色を、境目の線なしで並べ、下に「この画面は、広い色を出せます／出せません」と、matchMedia で調べた結果を書いて。',
  html:`
    <div class="wide"><b>P3</b></div><div class="usual"><b>sRGB</b></div>
    <p></p>
    <div class="pick"><button type="button" value="0">橙</button><button type="button" value="1">緑</button><button type="button" value="2">赤</button></div>`,
  css:`
    .nx-color-typography-hiroi{ --usual:#ff4b00; --wide:var(--usual); --ink:#1b0a04; display:grid; grid-template:minmax(0, 1fr) 45px / 1fr 1fr; background:#150f0d; color:#f6ece6; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-color-typography-hiroi .usual{ background:var(--usual); }
    .nx-color-typography-hiroi .wide{ background:var(--usual); }

    /* ここが主役：広い色を出せる画面だけ、上書きする */
    @media (color-gamut:p3){ .nx-color-typography-hiroi .wide{ background:var(--wide); } }

    .nx-color-typography-hiroi b{ position:absolute; top:14px; margin-left:14px; color:var(--ink); font:600 13px/1.3 "JetBrains Mono", Consolas, monospace; }
    .nx-color-typography-hiroi p{ position:absolute; left:14px; right:14px; bottom:56px; margin:0; color:var(--ink); font-size:clamp(23px, 8.6cqw, 36px); font-weight:900; line-height:1.25; letter-spacing:-.05em; }
    .nx-color-typography-hiroi .pick{ grid-column:1 / -1; display:flex; gap:4px; padding:0 6px; }
    .nx-color-typography-hiroi button{ min-width:44px; padding:0 8px; border:0; background:none; color:inherit; font-size:14px; font-weight:500; cursor:pointer; }
    .nx-color-typography-hiroi button[aria-pressed=true]{ font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-color-typography-hiroi button:focus-visible{ outline:2px solid #fff; outline-offset:-5px; }`,
  js:(root) => {
    const colors = [['#ff4b00', 'color(display-p3 1 .33 .06)'], ['#00d63c', 'color(display-p3 0 .85 .2)'], ['#ff2a2a', 'color(display-p3 1 .16 .13)']];   // 普通の書き方、広い書き方
    const wide = matchMedia('(color-gamut: p3)'), buttons = [...root.querySelectorAll('button')];
    const show = (i) => {
      root.style.setProperty('--usual', colors[i][0]); root.style.setProperty('--wide', colors[i][1]);
      buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    };
    const say = () => { root.querySelector('p').innerHTML = wide.matches ? '左の方が、<br>あざやかです。' : 'この画面では、<br>同じ色に見えます。'; };
    buttons.forEach((b, i) => b.addEventListener('click', () => show(i)));
    wide.addEventListener('change', say); say(); show(0);
    return () => wide.removeEventListener('change', say);
  },
  source:[['MDN color-gamut', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/At-rules/@media/color-gamut'], ['Web Platform Status（color-gamut）', 'https://webstatus.dev/features/color-gamut']], checked:SEEN,
  meta:[['使えるブラウザ', '調べる書き方（color-gamut）は、2023年2月から主なブラウザの全部で使える']],
}),

] });

NX.add('typo', { before:'用語集', title:'すき間と行を、目で見てそろえる', note:'同じ書体のままでも、約物、単位、字の上下のすき間、行の高さをそろえると、見ちがえます。どれも、直す前と後を切りかえられます。', items:[

/* ---------- 約物の詰め ---------- */
WD.item({
  cls:'nx-color-typography-yaku', h:H, name:'かっこや句点のまわりの、あきすぎを詰める（約物の詰め）', en:'text-spacing-trim', tags:['約物','見出し'], hint:'詰める前と後',
  desc:'「」や、。は、字の半分が空白でできている。続けて並ぶと、<b>見出しの中に穴があいたように見える</b>。行の頭と、約物どうしが並んだ所だけ、半字ぶん詰める。Chrome と Edge では <code>text-spacing-trim</code> で自動になるが、書体が対応していない時や、ほかのブラウザのために、見出しだけは手で詰めておく。',
  prompt:'本の帯の文句「朝」、「夕」。（旅先で）を、大きな明朝の見出しにして、約物のあきを詰めて。行の頭の「や（は、左へ0.5字、約物の後ろに約物が続く時は間を0.5字詰める。JavaScript で約物を span に分け、margin をマイナスにする。本文には使わず、見出しだけに。「そのまま」と「詰める」を切りかえて、読み上げが字ごとに切れないように、元の文を aria-label に入れて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500&display=swap&text=「朝」、夕。（旅先で）">`,
  html:`
    <h5 aria-label="「朝」、「夕」。（旅先で）"><span>「朝」、</span><span>「夕」。</span><span>（旅先で）</span></h5>
    <div class="way"><button type="button" value="">そのまま</button><button type="button" value="tight">詰める</button></div>`,
  css:`
    .nx-color-typography-yaku{ --ground:#a5341d; --ink:#fff6ec; padding:20px 24px 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-color-typography-yaku h5{ margin:0; border-left:1px solid #ffffff80; font:500 clamp(40px, 15cqw, 60px)/1.16 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; text-spacing-trim:space-all; }   /* 自動の詰めは止めて、手で詰める */
    .nx-color-typography-yaku h5 > span{ display:block; white-space:nowrap; }
    .nx-color-typography-yaku h5 i{ display:inline-block; font-style:normal; transition:margin .6s cubic-bezier(.65, 0, .35, 1); }

    /* ここが主役：行の頭の始めかっこは左へ、続いた約物は半字ぶん詰める */
    .nx-color-typography-yaku.tight .head{ margin-left:-.5em; }
    .nx-color-typography-yaku.tight .next{ margin-left:-.5em; }

    .nx-color-typography-yaku .way{ position:absolute; left:16px; bottom:0; display:flex; gap:4px; }
    .nx-color-typography-yaku button{ min-width:44px; height:44px; padding:0 8px; border:0; background:none; color:var(--ink); font-size:13px; font-weight:500; cursor:pointer; }
    .nx-color-typography-yaku button[aria-pressed=true]{ font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-color-typography-yaku button:focus-visible{ outline:2px solid #fff; outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .nx-color-typography-yaku h5 i{ transition:none; } }`,
  js:(root) => {
    const OPEN = '「『（【〈《', CLOSE = '」』）】〉》、。', buttons = [...root.querySelectorAll('button')];
    root.querySelectorAll('h5 > span').forEach((line) => {   // 1字ずつに分けて、詰める所に印を付ける
      const chars = [...line.textContent];
      line.setAttribute('aria-hidden', 'true');
      line.innerHTML = chars.map((c, i) => {
        const head = i === 0 && OPEN.includes(c), next = i > 0 && CLOSE.includes(chars[i - 1]) && (OPEN + CLOSE).includes(c);
        return `<i${head ? ' class="head"' : next ? ' class="next"' : ''}>${c}</i>`;
      }).join('');
    });
    const show = (tight) => { root.classList.toggle('tight', tight); buttons.forEach((b) => b.setAttribute('aria-pressed', String((b.value === 'tight') === tight))); };
    buttons.forEach((b) => b.addEventListener('click', () => show(b.value === 'tight')));
    show(true);
  },
  source:[['MDN text-spacing-trim（英語）', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-spacing-trim'], ['Web Platform Status（text-spacing-trim）', 'https://webstatus.dev/features/text-spacing-trim'], ['日本語組版処理の要件', 'https://www.w3.org/TR/jlreq/']], checked:SEEN,
  meta:[['使えるブラウザ', 'text-spacing-trim は Chrome・Edge 123 から。ほかのブラウザでは、詰まらないだけで読める']],
}),

/* ---------- 数字と単位 ---------- */
WD.item({
  cls:'nx-color-typography-tani', h:H, name:'数字は大きく、単位は小さく組む', en:'number and unit sizing', tags:['値段','数字'], hint:'つまみを動かす',
  desc:'「1,280円」の全部を同じ大きさにすると、円の字がいちばん黒く見えて、数がぼやける。<b>単位と「約」「税込」を、数字の35〜45%</b>にすると、数だけが先に目に入る。下の線はそろえ、数字と単位の間は、ほんの少しだけあける。値段、部屋の広さ、駅からの時間、記録の数に。',
  prompt:'貸し部屋の案内の数字を3つ（家賃 8.4万円、広さ 42㎡、駅から 6分）、数字は大きな細い欧文書体、単位は小さなゴシックで組んで。単位の大きさは数字の40%で、font-size: .4em と書き、下の線は数字とそろえる。間は .08em。つまみで単位の大きさを20〜100%に変えて、見くらべられるように。地は濃い青緑、字は白に近い色だけで。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@200&display=swap&text=0123456789.">`,
  html:`
    <p><small>家賃</small><b>8.4</b><i>万円</i></p>
    <div><p><small>広さ</small><b>42</b><i>㎡</i></p><p><small>駅から</small><b>6</b><i>分</i></p></div>
    <label>単位の大きさ<input type="range" min="20" max="100" step="5" value="40"><output>40%</output></label>`,
  css:`
    .nx-color-typography-tani{ --unit:.4; --ground:#0b3d46; --ink:#eaf4ef; --soft:#a5c4c2; padding:14px 20px 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-color-typography-tani p{ position:relative; margin:0; padding-top:18px; font-size:clamp(76px, 29cqw, 116px); line-height:.92; white-space:nowrap; }
    .nx-color-typography-tani small{ position:absolute; left:2px; top:0; color:var(--soft); font-size:12.5px; font-weight:500; line-height:1.5; }
    .nx-color-typography-tani b{ font-family:"Hanken Grotesk", "Helvetica Neue", Arial, sans-serif; font-weight:200; letter-spacing:-.055em; }

    /* ここが主役：単位は、数字の何倍かで書く。数字の大きさを変えても、つり合いは同じ */
    .nx-color-typography-tani i{ margin-left:.12em; font-size:calc(var(--unit) * 1em); font-style:normal; font-weight:500; }

    .nx-color-typography-tani div{ display:flex; gap:clamp(24px, 12cqw, 64px); margin-top:14px; padding-top:9px; border-top:1px solid #ffffff38; }
    .nx-color-typography-tani div p{ font-size:clamp(38px, 14cqw, 54px); }
    .nx-color-typography-tani label{ position:absolute; inset:auto 20px 0; display:flex; align-items:center; gap:12px; font-size:13px; font-weight:500; white-space:nowrap; }
    .nx-color-typography-tani input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--ink); cursor:pointer; }
    .nx-color-typography-tani output{ min-width:40px; text-align:right; }
    .nx-color-typography-tani input:focus-visible{ outline:2px solid var(--ink); outline-offset:-6px; }`,
  js:(root) => {
    const range = root.querySelector('input');
    range.addEventListener('input', () => { root.style.setProperty('--unit', range.value / 100); root.querySelector('output').textContent = `${range.value}%`; });
  },
}),

/* ---------- 均等割り付け ---------- */
WD.item({
  cls:'nx-color-typography-kinto', h:H, name:'「住所」と「電話番号」の幅をそろえる（均等割り付け）', en:'text-align-last: justify', tags:['表','会社の案内'], hint:'そろえ方を替える',
  desc:'2字の「住所」と4字の「電話番号」を、<b>同じ幅に字間を広げてそろえる</b>。名刺、会社の案内、申込書で見る、日本語ならではの組み方。空白を打って広げると、写した時や読み上げで「住　所」と切れてしまう。<code>text-align-last: justify</code> なら、元の文はそのままで、見た目だけが広がる。',
  prompt:'設計事務所の会社案内の表を、dl・dt・dd で作って。項目は、名前・所在地・電話番号・開いている日・受付の時間。項目の列は5.2em の幅にして、text-align-last: justify で字間を広げ、左右の端をそろえる。空白の字は打たない。行の間は細い線だけ。左ぞろえと切りかえて見くらべられるように。せまい画面でも、1行に収まる字の大きさで。',
  html:`
    <h5>水野設計室</h5>
    <dl><div><dt>名前</dt><dd>株式会社 水野設計室</dd></div><div><dt>所在地</dt><dd>海辺市 坂町 2-14</dd></div><div><dt>電話番号</dt><dd>000-0000-0000</dd></div><div><dt>受付の時間</dt><dd>10時から17時まで</dd></div></dl>
    <div class="way"><button type="button" value="even">幅をそろえる</button><button type="button" value="left">左ぞろえ</button></div>`,
  css:`
    .nx-color-typography-kinto{ --ground:#cfd3d1; --ink:#16201f; --soft:#46524f; --line:#9ba4a1; padding:18px 20px 0; background:var(--ground); color:var(--ink); font-family:"Noto Sans JP", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-color-typography-kinto h5{ margin:0 0 14px; font-size:20px; font-weight:300; line-height:1.3; letter-spacing:.24em; }
    .nx-color-typography-kinto dl{ margin:0; border-bottom:1px solid var(--line); }
    .nx-color-typography-kinto dl div{ display:flex; gap:22px; padding:8px 0; border-top:1px solid var(--line); font-size:13px; line-height:1.6; }
    .nx-color-typography-kinto :is(dt, dd){ margin:0; padding:0; font-size:13px; }
    .nx-color-typography-kinto dt{ flex:none; width:5.2em; color:var(--soft); font-weight:500; }
    .nx-color-typography-kinto dd{ color:var(--ink); font-weight:500; white-space:nowrap; }

    /* ここが主役：1行だけの字を、枠の両端までのばす */
    .nx-color-typography-kinto.even dt{ text-align-last:justify; }

    .nx-color-typography-kinto .way{ position:absolute; left:12px; bottom:0; display:flex; gap:4px; }
    .nx-color-typography-kinto button{ min-width:44px; height:44px; padding:0 8px; border:0; background:none; color:var(--soft); font-size:13px; font-weight:400; cursor:pointer; }
    .nx-color-typography-kinto button[aria-pressed=true]{ color:var(--ink); font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-color-typography-kinto button:focus-visible{ outline:2px solid var(--ink); outline-offset:-5px; }`,
  js:(root) => {
    const buttons = [...root.querySelectorAll('button')];
    const show = (v) => { root.classList.toggle('even', v === 'even'); buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === v))); };
    buttons.forEach((b) => b.addEventListener('click', () => show(b.value))); show('even');
  },
  source:[['MDN text-align-last', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/text-align-last'], ['Web Platform Status（text-align-last）', 'https://webstatus.dev/features/text-align-last']], checked:SEEN,
  meta:[['使えるブラウザ', '2022年9月から、主なブラウザの全部で使える']],
}),

/* ---------- 行の線をそろえる ---------- */
WD.item({
  cls:'nx-color-typography-gyo', h:H, name:'となりの段と、行の高さをそろえる（ベースライングリッド）', en:'baseline grid', tags:['行の高さ','段組み'], hint:'ずらしてみる',
  desc:'見出しや余白が入っても、<b>左右の段の行が、同じ線の上に並ぶ</b>ようにする組み方。こつは1つだけで、行の高さ・見出しの高さ・余白を、全部「本文の行の高さ」の倍数で決める。たとえば本文22pxなら、見出しは44px、すき間は22px。並んだ文章や、2か国語を左右に置くページで、整って見える。',
  prompt:'小さな美術館の案内を2段で組んで、左右の行をぴったりそろえて。本文は13px・行の高さ22px。左の段の見出しは行の高さ44px、見出しの下のすき間は22px。全部を --line: 22px の倍数で書く。22pxごとの細い線を地に引く。「ずらす」を押すと、見出しの下を13pxにして、くずれた例を見せて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Antique+Soft&display=swap&text=冬の庭">`,
  html:`
    <div class="cols"><section><h5>冬の庭</h5><p>雪の日は、入口を30分おそく開けます。長ぐつは、かし出しもあります。</p></section><section><p>池のまわりは、氷がはる日があります。手すりのある右の道を、ゆっくり歩いてください。温かいお茶は、奥の小屋で。</p></section></div>
    <div class="way"><button type="button" value="fit">そろえる</button><button type="button" value="off">ずらす</button></div>`,
  css:`
    .nx-color-typography-gyo{ --line:22px; --ground:#e9ebf0; --ink:#1c2233; --soft:#535b70; --rule:#9fb0dc; padding:22px 20px 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-color-typography-gyo .cols{ display:grid; grid-template-columns:1fr 1fr; gap:20px; height:calc(var(--line) * 9); overflow:hidden; background:repeating-linear-gradient(transparent 0 calc(var(--line) - 1px), var(--rule) calc(var(--line) - 1px) var(--line)); }

    /* ここが主役：高さと余白は、全部 --line の倍数 */
    .nx-color-typography-gyo p{ margin:0; font-size:13px; font-weight:500; line-height:var(--line); text-align:justify; line-break:strict; }
    .nx-color-typography-gyo h5{ margin:0 0 var(--line); font:400 clamp(30px, 11.5cqw, 40px)/calc(var(--line) * 2) "Zen Antique Soft", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; white-space:nowrap; transition:margin .5s cubic-bezier(.65, 0, .35, 1); }
    .nx-color-typography-gyo.off h5{ margin-bottom:13px; }

    .nx-color-typography-gyo .way{ position:absolute; left:12px; bottom:0; display:flex; gap:4px; }
    .nx-color-typography-gyo button{ min-width:44px; height:44px; padding:0 8px; border:0; background:none; color:var(--soft); font-size:13px; font-weight:500; cursor:pointer; }
    .nx-color-typography-gyo button[aria-pressed=true]{ color:var(--ink); font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-color-typography-gyo button:focus-visible{ outline:2px solid var(--ink); outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .nx-color-typography-gyo h5{ transition:none; } }`,
  js:(root) => {
    const buttons = [...root.querySelectorAll('button')];
    const show = (v) => { root.classList.toggle('off', v === 'off'); buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === v))); };
    buttons.forEach((b) => b.addEventListener('click', () => show(b.value))); show('fit');
  },
}),

/* ---------- 字の上下のすき間を切る ---------- */
WD.item({
  cls:'nx-color-typography-sukima', h:H, name:'字の上下にある、見えないすき間を切る（text-box）', en:'text-box: trim-both cap alphabetic', tags:['text-box','まん中'], hint:'切る前と後',
  desc:'字の箱には、<b>目に見えない上下のすき間</b>が付いている。だから、上下を同じ余白にしたボタンでも、字が下にずれて見える。<code>text-box: trim-both cap alphabetic</code> と書くと、大文字の頭と足の線で箱を切り、余白が数字どおりになる。英字と数字の大きな題、ボタン、札に。日本語の字は、頭の線の決まりがちがうので、目で見て直す。',
  prompt:'宿の部屋の番号札「B-207」を作って。上下左右の余白を、全部24pxにする。text-box: trim-both cap alphabetic で、字の上下のすき間を切って、見た目も24pxにそろえて。「切る前」と「切った後」を切りかえられるように、箱のふちと、字の頭と足に細い線を引く。使えないブラウザでは、line-height: .72 で近い見た目にして。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@500&display=swap&text=B-207">`,
  html:`
    <div class="plate"><b>B-207</b></div>
    <p>余白は、上下左右とも 24px</p>
    <div class="way"><button type="button" value="cut">切った後</button><button type="button" value="raw">切る前</button></div>`,
  css:`
    .nx-color-typography-sukima{ --ground:#ded3e0; --ink:#2c1633; --soft:#614a68; --main:#8d1f5b; display:grid; justify-items:center; align-content:start; padding-top:22px; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-color-typography-sukima .plate{ display:grid; align-items:center; box-sizing:content-box; padding:24px; background:var(--ink); color:var(--ground); }
    .nx-color-typography-sukima b{ display:block; box-shadow:0 0 0 1px #ff8fc0; font:500 clamp(60px, 22cqw, 92px)/1.25 "Instrument Sans", "Helvetica Neue", Arial, sans-serif; letter-spacing:-.05em; }

    /* ここが主役：大文字の頭（cap）と、足の線（alphabetic）で箱を切る */
    .nx-color-typography-sukima.cut b{ line-height:.72; }                                   /* 使えないブラウザ用の、近い見た目 */
    @supports (text-box:trim-both cap alphabetic){
      .nx-color-typography-sukima.cut b{ line-height:1.25; text-box:trim-both cap alphabetic; }
    }

    .nx-color-typography-sukima p{ margin:12px 0 0; color:var(--soft); font-size:13px; font-weight:500; line-height:1.5; }
    .nx-color-typography-sukima .way{ position:absolute; left:12px; bottom:0; display:flex; gap:4px; }
    .nx-color-typography-sukima button{ min-width:44px; height:44px; padding:0 8px; border:0; background:none; color:var(--soft); font-size:13px; font-weight:500; cursor:pointer; }
    .nx-color-typography-sukima button[aria-pressed=true]{ color:var(--ink); font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-color-typography-sukima button:focus-visible{ outline:2px solid var(--ink); outline-offset:-5px; }`,
  js:(root) => {
    const buttons = [...root.querySelectorAll('button')];
    const show = (v) => { root.classList.toggle('cut', v === 'cut'); root.querySelector('p').textContent = v === 'cut' ? '余白24pxが、見た目も24px' : '同じ24pxでも、上下が広く見える'; buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === v))); };
    buttons.forEach((b) => b.addEventListener('click', () => show(b.value))); show('cut');
  },
  source:[['MDN text-box（英語）', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-box'], ['Web Platform Status（text-box）', 'https://webstatus.dev/features/text-box']], checked:SEEN,
  meta:[['使えるブラウザ', '2026年8月に、主なブラウザの全部でそろったばかり。古い版のために、代わりの行の高さも書く']],
}),

/* ---------- 字の読みこみ中 ---------- */
WD.item({
  cls:'nx-color-typography-machi', h:H, name:'書体が届くまで、画面に何を出すか（font-display）', en:'font-display', tags:['読みこみ','Webフォント'], hint:'時間を進める',
  desc:'Webの書体は、届くまでに時間がかかる。その間、<b>字を見せないか、代わりの書体で見せるか</b>を決めるのが <code>font-display</code>。<code>swap</code> はすぐ読めるが、届いた時に字が入れかわる。<code>optional</code> は間に合わなければ、その回は代わりのまま。<code>block</code> は、最初の数秒、字が消える。本文は swap、飾りの字は optional が目安。',
  prompt:'font-display の block・swap・optional のちがいを、時間のつまみで見せるページを作って。書体が2秒で届くと決めて、0〜4秒のつまみを動かすと、題の「灯台守の朝食」が、block は2秒まで空白、swap は0秒から代わりのゴシックで2秒で明朝へ、optional はずっと代わりのゴシックになるように。今どの状態かを、題の下に文字で書いて。本当の通信はしないで、見た目だけ再現して。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaisei+Decol:wght@500&display=swap&text=灯台守の朝食">`,
  html:`
    <h5>灯台守の<br>朝食</h5>
    <p role="status"></p>
    <div class="way"><button type="button" value="block">block</button><button type="button" value="swap">swap</button><button type="button" value="optional">optional</button></div>
    <label>開いてから<input type="range" min="0" max="4" step=".1" value="1"><output></output></label>`,
  css:`
    .nx-color-typography-machi{ --ground:#f0dc6e; --ink:#262207; --soft:#5a5212; padding:20px 20px 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-color-typography-machi h5{ margin:0; font:500 clamp(42px, 16cqw, 56px)/1.18 sans-serif; letter-spacing:-.03em; }

    /* 届いた後の書体。本物では @font-face の中に font-display: swap; と書く（Google Fonts は、リンクに &display=swap） */
    .nx-color-typography-machi.ready h5{ font-family:"Kaisei Decol", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .nx-color-typography-machi.blank h5{ color:transparent; }

    .nx-color-typography-machi p{ margin:8px 0 0; color:var(--soft); font-size:13px; font-weight:700; line-height:1.5; }
    .nx-color-typography-machi .way{ position:absolute; left:12px; bottom:44px; display:flex; gap:2px; }
    .nx-color-typography-machi button{ min-width:44px; height:44px; padding:0 8px; border:0; background:none; color:var(--soft); font:400 13px "JetBrains Mono", Consolas, monospace; cursor:pointer; }
    .nx-color-typography-machi button[aria-pressed=true]{ color:var(--ink); font-weight:600; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-color-typography-machi label{ position:absolute; inset:auto 20px 0; display:flex; align-items:center; gap:12px; border-top:1px solid #b9a640; font-size:13px; font-weight:500; white-space:nowrap; }
    .nx-color-typography-machi input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--ink); cursor:pointer; }
    .nx-color-typography-machi output{ min-width:42px; text-align:right; font-variant-numeric:tabular-nums; }
    .nx-color-typography-machi :is(button, input):focus-visible{ outline:2px solid var(--ink); outline-offset:-5px; }`,
  js:(root) => {
    const ARRIVE = 2, range = root.querySelector('input'), buttons = [...root.querySelectorAll('button')];   // 書体は2秒で届く、と決めておく
    let way = 'swap';
    const show = () => {
      const t = +range.value, ready = t >= ARRIVE && way !== 'optional', blank = (way === 'block' && t < ARRIVE) || (way === 'optional' && t < .1);   // optional は、ごく短い間だけ待つ
      root.classList.toggle('ready', ready); root.classList.toggle('blank', blank);
      root.querySelector('p').textContent = blank ? '字が見えない（場所だけある）' : ready ? '届いた書体に、入れかわった' : way === 'optional' && t >= ARRIVE ? '届いても、この回は代わりのまま' : '代わりの書体で、もう読める';
      root.querySelector('output').textContent = `${t.toFixed(1)}秒`;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === way)));
    };
    range.addEventListener('input', show); buttons.forEach((b) => b.addEventListener('click', () => { way = b.value; show(); })); show();
  },
  source:[['MDN font-display', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/At-rules/@font-face/font-display'], ['Web Platform Status（font-display）', 'https://webstatus.dev/features/font-display']], checked:SEEN,
  meta:[['使えるブラウザ', '2020年1月から、主なブラウザの全部で使える']],
}),

] });

})();
