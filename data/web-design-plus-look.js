/* Webデザイン・アニメーション辞典 — あとから足した項目：デザインスタイル・背景（data/web-design-core.js の型で書く） */
(function(){
const SEEN = '2026年12月28日';   // 出典を確かめた日

/* ==================== デザインスタイル 8件（見た目は data/web-design-skins-more.css） ==================== */
WD_STYLES.push(
  { label:'バウハウス', en:'Bauhaus', cls:'skin-bauhaus', tags:['丸・三角・四角','三原色','太い線'],
    desc:'<b>円・三角・四角と、赤・青・黄・黒</b>だけで画面を組む。飾りを足すのでなく、大きな形を重ねて目を引く。美術展、建築、デザイン学校、家具に。形は2〜3個にしぼり、1つを思いきり大きく。',
    prompt:'バウハウス風のページにして。色は赤 #dc3021・青 #1f4ea1・黄 #f2b417・黒・うすいグレーだけ。右側に大きな赤い円を1つ置き、青い長方形と重なる右半分は黒にする。その下に黄色い三角と、黒い斜めの棒。メニューは左端の黒い帯に縦書き。文字は太いゴシック。丸めるのは円と半円だけで、ボタンも四角と半円に。影は使わないで。',
    code:`.circle   { width:190px; aspect-ratio:1; border-radius:50%;\n  background:linear-gradient(90deg, #dc3021 50%, #141414 50%); }   /* 重なった半分だけ黒 */\n.square   { background:#1f4ea1; }\n.triangle { background:#f2b417; clip-path:polygon(100% 0, 100% 100%, 0 100%); }\n.nav      { writing-mode:vertical-rl; background:#141414; color:#fff; }` },
  { label:'昭和レトロ', en:'Japanese Showa Retro', cls:'skin-showa', tags:['純喫茶','ふち付き文字','クリームソーダ'],
    desc:'純喫茶や古い看板の、<b>こっくりした赤・緑・からし色と、ふちの付いた丸い文字</b>。角をえぐった札や、点線でつなぐお品書きが合う。喫茶店、銭湯、菓子、展示会に。明るい白を使わず、少し黄色い白にすると落ち着く。',
    prompt:'昭和の純喫茶のような画面にして。地はワインレッド #87202a で、ソファのようなひし形のステッチ模様。見出しは丸みのある太い書体をからし色 #ffc533 にして、濃い茶のふちを7px。右に、同じ茶色の太いふちのクリームソーダの絵を大きく。お品書きは四すみを丸くえぐった黄色みの白い札に、品名と値段を点線でつないで。差し色は緑。',
    code:`h1 { font-family:"Tsukimi Rounded", serif; color:#ffc533;\n  -webkit-text-stroke:7px #340a0e; paint-order:stroke fill;   /* ふちを文字の後ろに */\n  text-shadow:0 5px 0 #340a0e; }\n.menu li { display:flex; align-items:baseline; gap:8px; }\n.menu li i { flex:1; border-bottom:2.5px dotted #b5762a; }   /* 品名と値段の間 */` },
  { label:'リソグラフ印刷', en:'Risograph Print', cls:'skin-riso', tags:['2色刷り','かけ合わせ','ざらつき'],
    desc:'<b>2〜3色のインクを重ねて刷った</b>ような、手作りの冊子の見た目。色が重なった所は濃くなり、面はざらつき、文字は少しずれる。イベントのちらし、本屋、個人の作品に。細い文字までずらすと読めないので、ずらすのは見出しだけ。',
    prompt:'リソグラフ印刷のような画面にして。インクは朱色に近いピンク #ff6a6a と青 #0b5a94 の2色だけ、地はうすいグレーの紙。大きな円と葉の形を mix-blend-mode: multiply で重ね、重なった所を濃くする。面には細かい白い粒でかすれを入れ、見出しは青い文字の後ろに、ピンクを右下へ4pxずらして。',
    code:`.ink   { mix-blend-mode:multiply; }                 /* 重なった所が濃くなる */\n.pink  { background:#ff6a6a; }\n.blue  { background:#0b5a94; }\nh1     { color:#0b5a94; text-shadow:4px 3px 0 #ff6a6a; }   /* 版がずれた感じ */\n.tint  { background:radial-gradient(#ff6a6a 1px, transparent 1.4px) 0 0/6px 6px; }   /* うすい色は網点で */` },
  { label:'ドット絵', en:'Pixel Art / 8-bit', cls:'skin-pixel', tags:['昔のゲーム機','ぼかさない','段々の角'],
    desc:'<b>四角い点の集まりで描いた、昔のゲーム機</b>のような見た目。角は丸めずに段にし、影もぼかさない。ゲーム、子ども向けの学習、遊びのあるお知らせに。猫と雲の点は、見出しと枠の点のちょうど2倍。本文は16pxのまま。',
    prompt:'昔の8ビットゲームのような画面にして。文字は DotGothic16 で、見出しは48px（1ドットが3px）、本文は16px。角丸とぼかしは無し。枠は box-shadow を四方に3pxずつ出し、角が1段欠けた形に。絵は1ドット6px。下に草と土、その上で猫が足踏み（steps(2)）。画像は pixelated で拡大。',
    code:`h1   { font:400 48px/1.25 DotGothic16; }             /* 16の倍数にすると、字の1ドットが3pxちょうど */\n.btn { border:0; background:#ffd23f;                /* 角が1段欠けた、1ドット（3px）の枠 */\n  box-shadow:0 -3px 0 #251a3a, 0 3px 0 #251a3a, -3px 0 0 #251a3a, 3px 0 0 #251a3a,\n    inset 0 -3px 0 #d98a12; }\n.cat { width:96px; height:96px; background:url(cat.png) 0 0/192px 96px; image-rendering:pixelated;\n  animation:walk .56s steps(2) infinite; }          /* 2コマを切りかえる */\n@keyframes walk { to { background-position:-192px 0; } }` },
  { label:'青図', en:'Blueprint', cls:'skin-blueprint', tags:['設計図','方眼','寸法線'],
    desc:'<b>青い地に白い線だけで描いた設計図</b>の見た目。方眼、両はしに矢印の付いた寸法線、下の欄がそれらしさを作る。建築、家具、機械、作り方を見せるページに。線の太さは、外形を太く、寸法を細く、の2種類に分ける。',
    prompt:'設計図（青図）のような画面にして。地は #17529c、12pxと60pxの2種類の方眼を白のうすい線で敷く。商品は写真でなく白い線画で、外形は2.4px、寸法線と中心線は1pxに。見出しの下にも両はしが矢印の寸法線を引く。機能の説明は、図面の下にある表のように線で区切って。白と青の2色だけで。',
    code:`body { color:#fff; background:\n  linear-gradient(rgb(255 255 255/.2) 1px, transparent 1px) 0 0/60px 60px,\n  linear-gradient(90deg, rgb(255 255 255/.2) 1px, transparent 1px) 0 0/60px 60px,\n  linear-gradient(rgb(255 255 255/.09) 1px, transparent 1px) 0 0/12px 12px,\n  linear-gradient(90deg, rgb(255 255 255/.09) 1px, transparent 1px) 0 0/12px 12px, #17529c; }\nh1 { position:relative; width:fit-content; }\nh1::after { content:""; position:absolute; left:0; right:0; bottom:-15px; height:9px;   /* 見出しの下の寸法線 */\n  border:solid #fff; border-width:0 1px;                                        /* 両はしの縦線 */\n  background:linear-gradient(#fff 0 0) center/100% 1px no-repeat,               /* 横の線 */\n    conic-gradient(from 69deg at 0 50%, #fff 42deg, transparent 0) 0 50%/8px 9px no-repeat,           /* 左の矢印 */\n    conic-gradient(from 249deg at 100% 50%, #fff 42deg, transparent 0) 100% 50%/8px 9px no-repeat; }  /* 右の矢印 */\n.ghost { border:1.5px dashed #fff; }` },
  { label:'アールデコ', en:'Art Deco', cls:'skin-deco', tags:['左右対称','放射線','段々の形'],
    desc:'<b>真ん中から広がる光の線、段々の形、左右対称</b>。古い劇場や高いビルの入口のような華やかさ。ホテル、バー、チョコレート、記念の催しに。飾りが多いので、色は地・金・白の3つにしぼる。',
    prompt:'アールデコ風の画面にして。深い緑 #0c3a37 の地に、下の中央から放射状の線（12度ごと）を少し明るい緑で広げ、金の細い二重枠を付ける（角は段々に）。すべて左右対称で中央ぞろえ。機能の3つは、上が階段の形になった金の塔として下に並べ、真ん中を高く。ボタンは両はしがとがった形に。',
    code:`body   { min-height:100vh; background:repeating-conic-gradient(from -93deg at 50% 100%,\n  #14514b 0 6deg, #0c3a37 0 12deg); color:#f6e6cd; text-align:center; }\n.btn   { background:#e2bb74; clip-path:polygon(14px 0, calc(100% - 14px) 0, 100% 50%,\n  calc(100% - 14px) 100%, 14px 100%, 0 50%); }\n.tower { clip-path:polygon(0 24px, 14% 24px, 14% 16px, 28% 16px, 28% 8px, 42% 8px, 42% 0,\n  58% 0, 58% 8px, 72% 8px, 72% 16px, 86% 16px, 86% 24px, 100% 24px, 100% 100%, 0 100%); }` },
  { label:'切り絵', en:'Layered Paper Cut', cls:'skin-papercut', tags:['重ねた紙','影で奥行き','風景'],
    desc:'<b>切り抜いた色紙を何枚も重ねた</b>ような奥行き。ペーパーカットとも言う。1枚ずつは平らな単色で、重なりの影だけで立体に見せる。絵本、季節の催し、山や海の宿に。色は1つの系統で、奥を明るく、手前を濃くすると遠近が出る。',
    prompt:'切り絵（重ねた紙）のような画面にして。夕方の山の景色を、うすいだいだい色から濃い赤紫まで5枚の紙で重ねる。奥ほど明るく、手前ほど濃く。どの紙も単色で、模様やグラデーションは付けず、紙のふちにだけ影（ぼかし6px）を落とす。太陽、鳥、木も紙の切り抜きに。説明の3つは、穴のあいた紙の札にして。',
    code:`.layer { filter:drop-shadow(0 -5px 6px rgb(58 10 28/.42)); }   /* 影は、紙の形に沿って付く */\n.far   { fill:#f9a978; }\n.mid   { fill:#e8705c; }\n.near  { fill:#b53a4d; }\n.front { fill:#5a1a33; }\n.title { filter:drop-shadow(1px 3px 1.5px rgb(58 10 28/.45)); }` },
  { label:'黒板とチョーク', en:'Chalkboard', cls:'skin-chalk', tags:['手書き','かすれ','木の枠'],
    desc:'<b>深い緑の板に、かすれたチョークの字と図</b>。消し跡のむら、木の枠、置いてあるチョークまで描くと、ひと目で伝わる。学習塾、カフェの日替わり、子ども向けの説明に。小さい字までかすれさせると読めないので、かすれは見出しと絵だけに。',
    prompt:'学校の黒板のような画面にして。地は深い緑 #28503f に、うすい白で黒板消しの跡を2か所。まわりは木の枠、下にチョークと黒板消しを置く。見出しは手書き風の書体を白で、細かい粒のマスクをかけてチョークのかすれを出し、黄色い線を下に引く。図は豆電球と電池の回路。色は白・黄・ピンク・水色のチョークだけで。',
    code:`body { background:#28503f; color:#f8f7ee; border:12px solid #a87040; }\nh1   { font-family:"Yusei Magic", "Klee One", cursive;\n  border-bottom:4px solid #ffe066;\n  mask:var(--dust); }                   /* ところどころ抜けて、かすれる */\n:root { --dust:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='d'><feTurbulence type='fractalNoise' baseFrequency='.75 .55' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 -7 5.15'/></filter><rect width='220' height='220' filter='url(%23d)'/></svg>"); }` },
);
WD_STYLE_ROWS.push(
  ['バウハウス','丸・三角・四角と三原色','美術展、建築、デザイン学校','primary colors, geometric shapes'],
  ['昭和レトロ','こっくりした赤と緑、ふち付き文字','喫茶店、銭湯、菓子、展示会','Showa retro, kissaten, outlined lettering'],
  ['リソグラフ印刷','2色の重なり、ざらつき、版ずれ','ちらし、本屋、個人の作品','two-color riso, overprint, grain'],
  ['ドット絵','四角い点、段々の角、2コマの動き','ゲーム、学習、遊びのお知らせ','8-bit, pixelated, stepped corners'],
  ['青図','青い地に白い線、方眼と寸法線','建築、家具、機械、作り方','blueprint grid, dimension lines'],
  ['アールデコ','放射線、段々の形、左右対称','ホテル、バー、チョコレート','sunburst, stepped shapes, symmetry'],
  ['切り絵','単色の紙の重なりと影','絵本、季節の催し、山や海の宿','layered paper cut, soft shadow'],
  ['黒板とチョーク','深い緑、かすれた手書き','学習塾、カフェ、子ども向け','chalk texture, wooden frame'],
);

/* ==================== 背景エフェクト 6件 ==================== */
WD.add('bg', { title:'柄・光・時刻で、場所の空気を出す', note:'どんな店の、いつの画面なのかを、背景だけで伝える6つです。どれも画像を使わず、CSSと少しのコードで描いています。', items:[

/* ---------- 1. 和柄 ---------- */
WD.item({
  cls:'wd-wagara', name:'和柄（青海波・麻の葉・七宝）', en:'Japanese traditional patterns (seigaiha, asanoha, shippo)', tags:['くり返し模様','和雑貨'], hint:'柄を選ぶ',
  desc:'波の<b>青海波</b>、星のような<b>麻の葉</b>、輪が重なる<b>七宝</b>を、CSSの小さな1ますのくり返しで敷く。和食、和雑貨、年賀のページに。文字は柄の上に直接のせず、無地の帯に置く。',
  prompt:'手ぬぐい屋の商品ページで、背景に和柄を敷いて。青海波・麻の葉・七宝の3つをボタンで切りかえ、上から0.55秒で布が下りるように替わる。柄は白い線、地は藍・茜・緑の単色。青海波と七宝は radial-gradient、麻の葉は小さなSVGのくり返しで。商品名は無地の白い帯に縦書きでのせて。',
  html:`
    <div class="cloth">
      <i class="seigaiha on"></i><i class="asanoha"></i><i class="shippo"></i>
      <p class="band"><b>青海波</b><span>手ぬぐい　千三百二十円</span></p>
    </div>
    <fieldset>
      <legend>柄</legend>
      <label style="--c:#1f4373"><input type="radio" name="wd-wagara" value="seigaiha" checked><span>青海波</span></label>
      <label style="--c:#a5303f"><input type="radio" name="wd-wagara" value="asanoha"><span>麻の葉</span></label>
      <label style="--c:#2b6553"><input type="radio" name="wd-wagara" value="shippo"><span>七宝</span></label>
    </fieldset>`,
  css:`
    .wd-wagara{ --line:#fff; --r:30px; display:grid; grid-template-rows:1fr 54px; background:#fff; color:#1c2230; font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }

    /* ここが主役：1ますだけ描いて、くり返す（--r が模様の大きさ） */
    .wd-wagara .seigaiha{
      --base:#1f4373;
      --wave:var(--base) 24%, var(--line) 27% 36%, var(--base) 39% 58%, var(--line) 61% 69%, var(--base) 72% 90%, var(--line) 93% 99%, transparent 100%;
      background:                                                    /* 下の列の輪ほど、手前に重ねる */
        radial-gradient(circle var(--r) at 50% 150%, var(--wave)),
        radial-gradient(circle var(--r) at 0 100%, var(--wave)), radial-gradient(circle var(--r) at 100% 100%, var(--wave)),
        radial-gradient(circle var(--r) at 50% 50%, var(--wave)), var(--base);
      background-size:calc(var(--r) * 2) var(--r);
    }
    .wd-wagara .asanoha{
      --leaf:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 45 26'><path fill='none' stroke='white' stroke-width='1.1' d='M0 0v26M22.5 0v26M45 0v26M0 0l45 26M0 26 45 0M0 0l7.5 13L0 26M45 0l-7.5 13L45 26M7.5 13h30M0 0h15l7.5 13L15 26H0M45 0H30l-7.5 13L30 26h15'/></svg>");
      background:var(--leaf) 0 0 / calc(var(--r) * 3) auto #a5303f;
    }
    .wd-wagara .shippo{
      --ring:transparent calc(100% - 3px), var(--line) calc(100% - 2px) calc(100% - .5px), transparent;
      --dot:radial-gradient(circle, var(--line) 3px, transparent 4px);
      background:radial-gradient(circle closest-side, var(--ring)), radial-gradient(circle closest-side, var(--ring)), var(--dot), var(--dot), #2b6553;
      background-size:calc(var(--r) * 2) calc(var(--r) * 2);
      background-position:0 0, var(--r) var(--r);                    /* 半分ずらして重ねると、花びらの形ができる */
    }

    .wd-wagara .cloth{ position:relative; overflow:hidden; background:#dfe1e6; }
    .wd-wagara .cloth i{ position:absolute; inset:0; visibility:hidden; }
    .wd-wagara .cloth .was, .wd-wagara .cloth .on{ visibility:visible; }
    .wd-wagara .on{ z-index:2; animation:wd-wagara-down .55s cubic-bezier(.3,.8,.3,1); }
    .wd-wagara .cloth::after{ content:""; position:absolute; inset:0; z-index:3; background:linear-gradient(90deg, rgb(0 0 0 / .22), transparent 3% 32%, rgb(0 0 0 / .16) 33.2%, rgb(255 255 255 / .1) 33.6%, transparent 38% 65%, rgb(0 0 0 / .16) 66.4%, rgb(255 255 255 / .1) 66.8%, transparent 72% 97%, rgb(0 0 0 / .22)); }
    .wd-wagara .band{ position:absolute; z-index:4; right:14%; top:0; bottom:0; width:84px; margin:0; padding:14px 0 0; display:flex; flex-direction:column; justify-content:center; writing-mode:vertical-rl; background:#fff; box-shadow:0 0 5px rgb(0 0 0 / .35); }
    .wd-wagara .band b{ font-size:28px; line-height:1.3; letter-spacing:.16em; }
    .wd-wagara .band span{ font-size:13.5px; font-weight:600; line-height:1.6; }
    .wd-wagara fieldset{ display:grid; grid-template-columns:repeat(3, 1fr); min-width:0; margin:0; padding:0; border:0; }
    .wd-wagara legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .wd-wagara label{ position:relative; display:grid; place-items:center; font-size:16px; font-weight:600; cursor:pointer; }
    .wd-wagara input{ position:absolute; inset:0; width:100%; height:100%; margin:0; appearance:none; cursor:pointer; border-top:0 solid var(--c); }
    .wd-wagara label:has(:checked){ background:var(--c); color:#fff; }
    .wd-wagara input:focus-visible{ --focus:#1c2230; outline:3px solid var(--focus); outline-offset:-5px; }
    .wd-wagara input:checked:focus-visible{ --focus:#fff; }
    @keyframes wd-wagara-down{ from{ clip-path:inset(0 0 100% 0); } to{ clip-path:inset(0); } }
    @media (prefers-reduced-motion:reduce){ .wd-wagara .on{ animation:none; } }`,
  js:(root) => {
    const cloth = root.querySelector('.cloth'), title = root.querySelector('.band b');
    root.addEventListener('change', (e) => {
      cloth.querySelector('.was')?.classList.remove('was');
      cloth.querySelector('.on').classList.replace('on', 'was');      // 前の柄は、下に残しておく
      cloth.querySelector('.' + e.target.value).classList.add('on');
      title.textContent = e.target.nextElementSibling.textContent;
    });
  },
}),

/* ---------- 2. 網点 ---------- */
WD.item({
  cls:'wd-ami', name:'網点（点の大きさで濃淡を作る）', en:'halftone', tags:['印刷風','contrast()'], hint:'つまみを動かす',
  desc:'新聞やちらしの印刷のように、<b>1色の点の大きさだけで明るい所と暗い所を作る</b>。ぼけた点とぼけた絵を重ね、コントラストを強く上げると、くっきりした点になる。催しのちらし、市場、音楽のページに。',
  prompt:'朝市のちらしのような画面で、トマトの絵を網点（ハーフトーン）で描いて。白黒のグラデーションで描いた絵に、ぼけた点の模様を半分の濃さで重ね、親に filter: contrast(20) をかけて点に変える。色は赤1色にして、黄色い地に multiply で刷ったように重ねる。点の大きさはつまみで5〜18pxに変えられるように。',
  html:`
    <div class="plate" role="img" aria-label="網点で刷ったトマト">
      <div class="print"><div class="tone"><i class="tomato"></i><i class="dots"></i></div></div>
      <svg class="leaf" viewBox="0 0 120 80" aria-hidden="true"><path d="M58 34C54 20 58 8 68 0l8 5c-8 8-10 17-7 27 14-9 30-11 45-4-12 1-22 6-29 14 12 4 19 13 21 26-10-9-21-13-33-13-1 11-7 19-17 25 2-10 0-19-6-26-12 1-22 7-30 17-1-13 4-23 15-30C27 32 14 32 0 38 12 22 32 18 58 34z"/></svg>
    </div>
    <h5><small>畑の前の</small>トマト市</h5>
    <p>6月19日（土）<br>朝7時から</p>
    <label>点の大きさ<input type="range" min="5" max="18" value="9"></label>`,
  css:`
    .wd-ami{ --dot:9px; --red:#dd2a1b; --paper:#ffd33d; --ink:#153a22; padding:16px 18px; background:var(--paper); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }

    /* ここが主役：ぼけた絵と、ぼけた点を半分ずつ混ぜ、コントラストを上げて白黒に分ける */
    .wd-ami .tone{ position:absolute; inset:0; overflow:hidden; background:#fff; filter:contrast(20); }
    .wd-ami .dots{ position:absolute; inset:-50%; rotate:45deg; opacity:.46; background:radial-gradient(#000, #fff) 50% 50% / var(--dot) var(--dot); }
    .wd-ami .tomato{ position:absolute; inset:14% 3% 3%; border-radius:47% 53% 48% 52% / 50% 52% 48% 50%; background:
      radial-gradient(ellipse 15% 11% at 27% 30%, #fff 30%, transparent),
      radial-gradient(ellipse 34% 20% at 52% 4%, #000, transparent),
      radial-gradient(circle at 33% 34%, #a8a8a8, #666 34%, #333 62%, #000 88%); }

    /* 白黒を、赤いインクに変えて紙に重ねる */
    .wd-ami .plate{ position:absolute; inset:0; overflow:hidden; }
    .wd-ami .print{ position:absolute; right:-40px; bottom:-34px; width:214px; height:206px; mix-blend-mode:multiply; }
    .wd-ami .print::after{ content:""; position:absolute; inset:0; background:var(--red); mix-blend-mode:screen; }

    .wd-ami .leaf{ position:absolute; right:9px; bottom:118px; width:104px; fill:var(--ink); }
    .wd-ami h5{ position:relative; margin:0; font-size:39px; font-weight:900; line-height:1.1; letter-spacing:-.05em; }
    .wd-ami small{ display:block; margin-bottom:4px; font-size:14px; letter-spacing:0; }
    .wd-ami p{ position:relative; margin:8px 0 0; font-size:14px; font-weight:700; line-height:1.5; }
    .wd-ami label{ position:absolute; left:18px; bottom:12px; font-size:12.5px; font-weight:700; }
    .wd-ami input{ display:block; width:88px; height:32px; margin:3px 0 0; accent-color:var(--ink); cursor:pointer; }
    .wd-ami input:focus-visible{ --focus:var(--ink); outline:3px solid var(--focus); outline-offset:-1px; }
    @container (min-width:400px){
      .wd-ami .print{ right:4px; bottom:-46px; width:250px; height:236px; }
      .wd-ami .leaf{ right:58px; bottom:126px; width:140px; }
      .wd-ami h5{ font-size:48px; }
      .wd-ami input{ width:120px; }
    }`,
  js:(root) => {
    root.querySelector('input').addEventListener('input', (e) => root.style.setProperty('--dot', e.target.value + 'px'));
  },
  source:[['MDN contrast()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/filter-function/contrast'], ['MDN mix-blend-mode', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/mix-blend-mode']], checked:SEEN,
}),

/* ---------- 3. 等高線 ---------- */
WD.item({
  cls:'wd-depth', name:'等高線（同じ高さを結ぶ線）', en:'topographic contour lines', tags:['地図','canvas'], hint:'海にさわる',
  desc:'山の高さや海の深さを、<b>同じ値の所を結んだ線と、段ごとの色</b>で見せる（海では「等深線」とも言う）。線がこみ合う所ほど急になる。登山、釣り、海の宿の背景に。文字の下では、線をうすくするか無地の板を敷く。',
  prompt:'釣り船の予約ページの背景に、海の深さの等高線を canvas で描いて。画像は使わず、いくつかの山の式を足して深さを決め、5mごとに線を引いて段ごとに色を変える。20mごとの線は太く。海を押すとその場所の深さを出し、同じ深さの線だけを別の canvas に赤紫で重ねて。陸は砂色、浅い所は水色、深い所は白に。',
  html:`
    <canvas class="sea" aria-hidden="true"></canvas><canvas class="mark" aria-hidden="true"></canvas>
    <h5>ゆうなぎ丸<small>1月23日（土）のねらい目</small></h5>
    <div class="pin"><output>水深 0m</output></div>
    <div class="spots">
      <button type="button" data-at=".3 .66" aria-pressed="false">カサゴ</button>
      <button type="button" data-at=".82 .36" aria-pressed="true">アジ</button>
      <button type="button" data-at="1.12 .58" aria-pressed="false">マダイ</button>
    </div>`,
  css:`
    .wd-depth{ --navy:#0f3148; --mark:#b0106e; background:#fff; color:var(--navy); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .wd-depth canvas{ position:absolute; inset:0; width:100%; height:100%; cursor:crosshair; }
    .wd-depth h5{ position:absolute; left:14px; top:10px; margin:0; font-size:22px; font-weight:900; line-height:1.3; pointer-events:none; }
    .wd-depth small{ display:block; font-size:12.5px; font-weight:700; }
    .wd-depth .pin{ position:absolute; left:0; top:0; width:0; height:0; pointer-events:none; }
    .wd-depth .pin.glide{ transition:transform .45s cubic-bezier(.3,.8,.3,1); }
    .wd-depth .pin::before{ content:""; position:absolute; left:-9px; top:-9px; width:18px; height:18px; border:4px solid var(--mark); border-radius:50%; background:#fff; }
    .wd-depth output{ position:absolute; left:0; top:0; padding:0 9px; background:var(--mark); color:#fff; font-size:15px; font-weight:900; line-height:30px; white-space:nowrap; font-variant-numeric:tabular-nums; }
    .wd-depth .spots{ position:absolute; left:12px; right:12px; bottom:12px; display:grid; grid-template-columns:repeat(3, 1fr); background:#fff; border:2px solid var(--navy); }
    .wd-depth button{ min-height:44px; padding:0; border:0; background:none; font-size:14.5px; font-weight:900; cursor:pointer; }
    .wd-depth button + button{ border-left:2px solid var(--navy); }
    .wd-depth button[aria-pressed=true]{ background:var(--navy); color:#fff; }
    .wd-depth button:focus-visible{ position:relative; z-index:1; --focus:var(--mark); outline:3px solid var(--focus); outline-offset:3px; box-shadow:0 0 0 3px #fff; }
    @media (prefers-reduced-motion:reduce){ .wd-depth .pin.glide{ transition:none; } }`,
  js:(root) => {
    const [sea, mark] = root.querySelectorAll('canvas'), ink = mark.getContext('2d'), title = root.querySelector('h5'), pin = root.querySelector('.pin'), out = root.querySelector('output'), buttons = [...root.querySelectorAll('button')];
    const STEP = 5, LAND = [236, 216, 160], LINE = [70, 128, 156];
    const SEA = [[142, 203, 224], [168, 216, 232], [194, 228, 239], [216, 238, 245], [234, 246, 250], [255, 255, 255]];   // 浅い所から、深い所へ
    // 海の底の形：[よこ, たて, 広がり, 深さに足すm]。よこ・たては、枠の高さを1とした場所
    const HILLS = [[.32, 0, .6, -33], [.5, .72, .22, -15], [1.12, .66, .3, 14], [1.02, .18, .2, 9], [1.8, .4, .42, -18]];
    const depthAt = (x, y) => HILLS.reduce((d, [hx, hy, r, m]) => d + m * Math.exp(-((x - hx) ** 2 + (y - hy) ** 2) / r ** 2), 24 * x + 34 * y - 6);

    let W, H, map, spot = [.82, .36];
    const drawSea = () => {                                  // 地図は、開いた時と大きさが変わった時だけ描く
      const k = Math.min(devicePixelRatio || 1, 2);
      W = sea.width = mark.width = Math.round(root.clientWidth * k); H = sea.height = mark.height = Math.round(root.clientHeight * k);
      map = new Float32Array(W * H);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) map[y * W + x] = depthAt(x / H, y / H);
      const pen = sea.getContext('2d'), img = pen.createImageData(W, H), thin = H / 230 * .55;
      for (let i = 0; i < map.length; i++){
        const d = map[i], right = i % W < W - 1 ? 1 : -1, down = i + W < map.length ? W : -W;
        const slope = Math.hypot(map[i + right] - d, map[i + down] - d) || 1;   // となりの点との差＝坂の急さ
        // ここが主役：深さを STEP ごとの段に分け、段の境目に近い点だけを線の色にする
        const near = Math.round(d / STEP) * STEP, thick = near === 0 ? 1.6 : near % 20 ? 1 : 1.9;
        let color = d < 0 ? LAND : SEA[Math.min(SEA.length - 1, Math.floor(d / 10))];
        const a = near < 0 ? 0 : Math.max(0, Math.min(1, thin * thick + .5 - Math.abs(d - near) / slope));
        color = color.map((c, j) => c + (LINE[j] - c) * a);
        img.data.set(color, i * 4); img.data[i * 4 + 3] = 255;
      }
      pen.putImageData(img, 0, 0);
    };
    const drawMark = (here) => {                             // 赤紫の線だけ。10ドットのます目ごとに、深さが here になる所を結ぶ
      const G = 10, at = (x, y) => map[Math.min(y, H - 1) * W + Math.min(x, W - 1)] - here;
      ink.clearRect(0, 0, W, H); ink.beginPath();
      for (let y = 0; y < H; y += G) for (let x = 0; x < W; x += G){
        const c = [[x, y], [x + G, y], [x + G, y + G], [x, y + G]], d = c.map((p) => at(...p)), hits = [];
        d.forEach((a, i) => { const j = (i + 1) % 4, t = a / (a - d[j]); if (a < 0 !== d[j] < 0) hits.push([c[i][0] + (c[j][0] - c[i][0]) * t, c[i][1] + (c[j][1] - c[i][1]) * t]); });
        hits.forEach((p, i) => ink[i % 2 ? 'lineTo' : 'moveTo'](...p));
      }
      Object.assign(ink, { strokeStyle:'#b0106e', lineWidth:H / 230 * 3.4, lineCap:'round' }).stroke();
    };
    const go = (x, y, button, glide) => {
      const h = root.clientHeight; spot = [x, y];
      pin.classList.toggle('glide', !!glide);
      pin.style.transform = `translate(${x * h}px, ${y * h}px)`;
      out.textContent = `水深 ${Math.round(depthAt(x, y))}m`;
      const w = out.offsetWidth, room = root.clientWidth - 6 - x * h;            // 札は印の右。入らなければ左。題にかかるなら真下
      let [dx, dy] = 15 + w <= room ? [15, -15] : [-15 - w, -15];
      if (x * h + dx < title.offsetLeft + title.offsetWidth + 6 && y * h + dy < title.offsetTop + title.offsetHeight + 4) [dx, dy] = [Math.min(-9, room - w), 17];
      out.style.transform = `translate(${dx}px, ${dy}px)`;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      drawMark(depthAt(x, y));
    };
    let wait = 0;
    const point = (e) => {
      const b = mark.getBoundingClientRect(), keep = (v, min, max) => Math.min(max, Math.max(min, v)) / b.height;
      const x = keep(e.clientX - b.left, 12, b.width - 12), y = keep(e.clientY - b.top, 19, b.height - 79);   // 札が、枠とボタンにかからない範囲
      const clear = x * b.height > title.offsetLeft + title.offsetWidth + 11 || y * b.height > title.offsetTop + title.offsetHeight + 11;
      cancelAnimationFrame(wait);
      if (clear && depthAt(x, y) >= 0) wait = requestAnimationFrame(() => go(x, y));      // 陸の上と、題のすぐそばでは動かさない
    };
    mark.addEventListener('pointermove', point);
    mark.addEventListener('click', point);
    buttons.forEach((b) => b.addEventListener('click', () => go(...b.dataset.at.split(' ').map(Number), b, true)));
    const ro = new ResizeObserver(() => { drawSea(); go(...spot, buttons.find((b) => b.getAttribute('aria-pressed') === 'true')); }); ro.observe(root);
    return () => { ro.disconnect(); cancelAnimationFrame(wait); };
  },
}),

/* ---------- 4. 木漏れ日 ---------- */
WD.item({
  cls:'wd-komorebi', name:'木漏れ日（ゆれる葉の影）', en:'dappled light, leaf shadow overlay', tags:['影','ゆっくり'], hint:'ボタンを押す',
  desc:'明るい壁に、<b>外の木の葉の影</b>がゆっくりゆれる。近い枝はくっきり、遠い枝は大きくぼかすと奥行きが出る。宿、カフェ、ヨガ教室の見出しの背景に。ゆれは2〜3度まで。文字の下に来るのは、いちばん奥のうすい影だけにする。',
  prompt:'宿のトップの背景に、木漏れ日を作って。明るい壁に、SVGで描いた枝と葉の影を3枚、multiply で重ねる。奥の枝は blur 9px で大きく、手前は 1.5px でくっきり。右上の付け根を中心に、7〜11秒で3度ほどゆらす。見出しに重ねるのは奥の1枚だけ。ボタンを押すと、風が吹いたように1回大きくゆれるように。',
  html:`
    <svg width="0" height="0" aria-hidden="true"><defs>
      <path id="wd-komorebi-leaf" d="M0 0C9-17 34-20 56-2 35 15 12 15 0 0z"/>
      <g id="wd-komorebi-branch">
        <path d="M312-14C262 26 214 38 122 66M246 30C222 62 206 92 200 138" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
        <g fill="currentColor">
          <use href="#wd-komorebi-leaf" transform="translate(124 65) rotate(166)"/><use href="#wd-komorebi-leaf" transform="translate(148 58) rotate(222)"/>
          <use href="#wd-komorebi-leaf" transform="translate(152 58) rotate(118)"/><use href="#wd-komorebi-leaf" transform="translate(184 47) rotate(236)"/>
          <use href="#wd-komorebi-leaf" transform="translate(188 46) rotate(104) scale(1.1)"/><use href="#wd-komorebi-leaf" transform="translate(222 37) rotate(246)"/>
          <use href="#wd-komorebi-leaf" transform="translate(200 138) rotate(98) scale(1.1)"/><use href="#wd-komorebi-leaf" transform="translate(203 116) rotate(158)"/>
          <use href="#wd-komorebi-leaf" transform="translate(204 112) rotate(38) scale(1.1)"/><use href="#wd-komorebi-leaf" transform="translate(218 76) rotate(24) scale(1.15)"/>
          <use href="#wd-komorebi-leaf" transform="translate(258 24) rotate(60) scale(1.1)"/><use href="#wd-komorebi-leaf" transform="translate(280 10) rotate(84)"/>
        </g>
      </g>
    </defs></svg>
    <svg class="shade far" viewBox="0 0 300 230" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><use href="#wd-komorebi-branch" transform="translate(-150 -60) scale(1.5)"/></svg>
    <svg class="shade mid" viewBox="0 0 300 230" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><use href="#wd-komorebi-branch" transform="translate(160 -80) rotate(30) scale(1.1)"/></svg>
    <svg class="shade near" viewBox="0 0 300 230" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><use href="#wd-komorebi-branch" transform="translate(100 -60) rotate(10)"/></svg>
    <h5>朝ごはんは、<br>縁側で。</h5>
    <p>山あいの宿　とちの木</p>
    <button type="button">風を入れる</button>`,
  css:`
    .wd-komorebi{ --wall:#f9dcb6; --leaf:#55734f; --ink:#1f3527; padding:0 20px; display:flex; flex-direction:column; justify-content:flex-end; align-items:flex-start; background:linear-gradient(205deg, #fff3da 10%, var(--wall) 75%); color:var(--ink); }

    /* ここが主役：同じ枝の影を3枚。奥ほど大きく、ぼかして、うすく */
    .wd-komorebi .shade{ position:absolute; inset:0; width:100%; height:100%; overflow:visible; color:var(--leaf); mix-blend-mode:multiply; transform-origin:100% 0; animation:wd-komorebi-sway 9s ease-in-out infinite alternate; }
    .wd-komorebi .far{ filter:blur(9px); opacity:.42; animation-duration:11s; animation-delay:-4s; }
    .wd-komorebi .mid{ filter:blur(4px); opacity:.45; animation-duration:9s; animation-delay:-6s; }
    .wd-komorebi .near{ filter:blur(1.5px); opacity:.62; animation-duration:7s; animation-delay:-2s; }
    @keyframes wd-komorebi-sway{ from{ transform:rotate(-1.6deg); } to{ transform:rotate(1.6deg); } }

    .wd-komorebi h5{ position:relative; margin:0; font:700 27px/1.4 "Zen Kaku Gothic New", "Hiragino Sans", sans-serif; letter-spacing:.04em; }
    .wd-komorebi p{ position:relative; margin:4px 0 12px; font-size:13.5px; font-weight:700; }
    .wd-komorebi button{ position:relative; min-height:44px; margin-bottom:14px; padding:0 18px; border:0; background:var(--ink); color:#fff6e6; font-size:14px; font-weight:700; cursor:pointer; }
    .wd-komorebi button:focus-visible{ --focus:var(--ink); outline:3px solid var(--focus); outline-offset:3px; }
    @media (prefers-reduced-motion:reduce){ .wd-komorebi .shade{ animation:none; } .wd-komorebi.gust .shade{ rotate:7deg; } }`,
  js:(root) => {
    const shades = [...root.querySelectorAll('.shade')], calm = matchMedia('(prefers-reduced-motion:reduce)');
    root.querySelector('button').addEventListener('click', () => {
      if (calm.matches) return root.classList.toggle('gust');               // 動きを減らす設定の時は、葉の位置だけを変える
      if (shades[0].getAnimations().length > 1) return;                     // ゆれている間は、重ねない（文字に影がかかるため）
      // いつものゆれ（transform）は止めずに、rotate を別に動かして重ねる
      shades.forEach((s, i) => s.animate(
        { rotate:['0deg', '8deg', '-2deg', '5deg', '-1deg', '0deg'], easing:'ease-in-out' },
        { duration:2800 + i * 200, delay:i * 90, composite:'add' }
      ));
    });
  },
  source:[['MDN rotate', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/rotate'], ['MDN mix-blend-mode', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/mix-blend-mode']], checked:SEEN,
}),

/* ---------- 5. 時刻で変わる空 ---------- */
WD.item({
  cls:'wd-sora', name:'時刻で変わる空', en:'time-of-day sky background', tags:['@property','つまみ'], hint:'つまみを動かす',
  desc:'朝・昼・夕・夜で、<b>空の色、日と月の場所、窓の明かり</b>が変わる背景。1日ぶんの色を1つのアニメーションに書いて止めておき、時刻の分だけ進める。宿、天気、睡眠の記録に。見ている人の今の時刻に合わせてもよい。',
  prompt:'海辺のホテルの画面で、0〜24時のつまみに合わせて空の色を変えて。@property で登録した上・中・下の3色を、24秒のCSSアニメーションに1日ぶん書いて止めておき、animation-delay: calc(var(--t) * -1s) で時刻の所を出す。太陽と月は弧を描き、月は暗くなってから出す。夜は星と窓と灯台が光るように。',
  html:`
    <div class="stars"></div><i class="sun"></i><i class="moon"></i>
    <div class="sea"></div>
    <svg class="town" viewBox="0 0 100 120" aria-hidden="true">
      <path class="dark" d="M0 120V66h62v54zM66 120V82h34v38z"/>
      <path class="lit" d="M18 74h7v8h-7zM32 74h7v8h-7zM46 74h7v8h-7zM18 90h7v8h-7zM46 90h7v8h-7zM32 90h7v8h-7zM32 106h7v8h-7zM74 90h6v7h-6zM86 90h6v7h-6zM86 104h6v7h-6z"/>
    </svg>
    <svg class="light" viewBox="0 0 100 120" aria-hidden="true">
      <linearGradient id="wd-sora-beam"><stop offset=".1" stop-color="#ffeeb0" stop-opacity="0"/><stop offset="1" stop-color="#ffeeb0"/></linearGradient>
      <path class="beam" fill="url(#wd-sora-beam)" d="M62 27-110 0v44z"/>
      <path class="dark" d="M55 120l3-90h8l3 90zM56 30h12v-7l-6-5-6 5zM36 120c14-14 46-18 64-12v12z"/>
      <path class="lit" d="M58 23h8v6h-8z"/>
    </svg>
    <h5><small>海側の部屋から</small><output>17:30</output></h5>
    <label><input type="range" aria-label="時刻" min="0" max="24" step="0.25" value="17.5"><b aria-hidden="true"><i>夜</i><i>朝</i><i>昼</i><i>夕</i><i>夜</i></b></label>`,
  css:`
    /* 色を「色」として登録すると、とちゅうの色まで計算してくれる */
    @property --wd-sora-top{ syntax:'<color>'; inherits:true; initial-value:#2f6fae; }
    @property --wd-sora-mid{ syntax:'<color>'; inherits:true; initial-value:#7fb6d9; }
    @property --wd-sora-low{ syntax:'<color>'; inherits:true; initial-value:#dcecef; }
    @property --wd-sora-night{ syntax:'<number>'; inherits:true; initial-value:0; }

    /* ここが主役：24秒＝24時間のアニメーションを止めておき、--t の秒だけ進んだ所を出す */
    .wd-sora{ --t:17.5; --m:5.5; animation:wd-sora-day 24s linear infinite paused; animation-delay:calc(var(--t) * -1s); }
    @keyframes wd-sora-day{
      0%, 15%, 88%, 100%{ --wd-sora-top:#0a1730; --wd-sora-mid:#12294a; --wd-sora-low:#1f4262; --wd-sora-night:1; }
      19%{ --wd-sora-top:#173259; --wd-sora-mid:#5d6880; --wd-sora-low:#cf9478; --wd-sora-night:.6; }
      25%{ --wd-sora-top:#2f5c88; --wd-sora-mid:#f0b9a0; --wd-sora-low:#ffdf9e; --wd-sora-night:.1; }              /* 6時 */
      29%, 66.5%{ --wd-sora-top:#25568f; --wd-sora-mid:#dcb5c6; --wd-sora-low:#ffe3b8; --wd-sora-night:.03; }     /* 7時と16時：桃色をはさむと、青とだいだいの間がにごらない */
      35%, 63%{ --wd-sora-top:#135f9e; --wd-sora-mid:#5fa9d6; --wd-sora-low:#cfe9f0; --wd-sora-night:0; }
      69%{ --wd-sora-top:#2a5a8c; --wd-sora-mid:#ecae8c; --wd-sora-low:#ffe0a4; --wd-sora-night:.05; }
      74%{ --wd-sora-top:#1f4670; --wd-sora-mid:#ee7c4a; --wd-sora-low:#ffd07a; --wd-sora-night:.25; }              /* 17時45分 */
      80%{ --wd-sora-top:#142a4c; --wd-sora-mid:#4b5a7a; --wd-sora-low:#d9825c; --wd-sora-night:.8; }
    }

    .wd-sora{ background:linear-gradient(var(--wd-sora-top) 14%, var(--wd-sora-mid) 48%, var(--wd-sora-low) 64%) var(--wd-sora-top); color:#fff; }
    .wd-sora > *{ position:absolute; }
    .wd-sora .stars{ inset:0 0 45%; opacity:var(--wd-sora-night); background:
      radial-gradient(circle at 12% 62%, #fff 1.2px, transparent 1.8px), radial-gradient(circle at 34% 78%, #fff 1px, transparent 1.6px), radial-gradient(circle at 47% 22%, #fff 1.3px, transparent 1.9px),
      radial-gradient(circle at 61% 58%, #fff 1px, transparent 1.6px), radial-gradient(circle at 72% 14%, #fff 1.4px, transparent 2px), radial-gradient(circle at 83% 44%, #fff 1px, transparent 1.6px), radial-gradient(circle at 94% 20%, #fff 1.2px, transparent 1.8px); }
    .wd-sora .sun, .wd-sora .moon{ left:57%; top:148px; width:44px; height:44px; margin:-22px; border-radius:50%; background:#fff3c4; box-shadow:0 0 26px 8px rgb(255 226 150 / .7); transform:translate(calc((var(--t) - 12) * 7px), calc(cos((var(--t) - 12) * 15deg) * -112px)); transition:transform .25s; }
    .wd-sora .moon{ width:30px; height:30px; margin:-15px; background:#f3efdc; box-shadow:none; opacity:calc((var(--wd-sora-night) - .5) * 3); transform:translate(calc((var(--m) - 12) * 7px), calc(cos((var(--m) - 12) * 15deg) * -112px)); }   /* 暗くなってから出る。--m は昼の12時から数えた時間 */
    .wd-sora .sea{ inset:64% 0 0; background:linear-gradient(rgb(255 255 255 / .3), transparent 3px), linear-gradient(rgb(6 32 52 / .5), rgb(6 32 52 / .78)), var(--wd-sora-mid); }
    .wd-sora .town, .wd-sora .light{ bottom:62px; width:100px; height:120px; overflow:visible; }
    .wd-sora .town{ left:0; }
    .wd-sora .light{ right:0; }
    .wd-sora .dark{ fill:color-mix(in srgb, var(--wd-sora-top) 45%, #0a1a2a); }
    .wd-sora .lit{ fill:#ffd36b; opacity:var(--wd-sora-night); }
    .wd-sora .beam{ opacity:calc(var(--wd-sora-night) * .5); }
    .wd-sora h5{ left:16px; top:12px; margin:0; }
    .wd-sora output{ display:block; font:700 38px/1 Poppins, "Helvetica Neue", Arial, sans-serif; letter-spacing:-.02em; font-variant-numeric:tabular-nums; }
    .wd-sora small{ font-size:13px; font-weight:700; }
    .wd-sora label{ left:0; right:0; bottom:0; height:62px; padding:4px 18px 0; background:#0b2237; }
    .wd-sora input{ display:block; width:100%; height:34px; margin:0; accent-color:#ffd36b; cursor:pointer; }
    .wd-sora b{ display:block; position:relative; font-size:13px; line-height:1.4; }
    .wd-sora b i{ position:absolute; font-style:normal; transform:translateX(-50%); }
    .wd-sora b i:nth-child(1){ left:6%; } .wd-sora b i:nth-child(2){ left:26%; } .wd-sora b i:nth-child(3){ left:50%; } .wd-sora b i:nth-child(4){ left:72%; } .wd-sora b i:nth-child(5){ left:92%; }
    .wd-sora input:focus-visible{ --focus:#ffd36b; outline:3px solid var(--focus); outline-offset:-2px; }
    @media (prefers-reduced-motion:reduce){ .wd-sora .sun, .wd-sora .moon{ transition:none; } }`,
  js:(root) => {
    const input = root.querySelector('input'), out = root.querySelector('output');
    const show = () => {
      const t = Number(input.value), h = Math.floor(t), text = `${h}:${String((t - h) * 60).padStart(2, '0')}`;
      root.style.setProperty('--t', t); root.style.setProperty('--m', (t + 12) % 24);
      out.textContent = text; input.setAttribute('aria-valuetext', text);
    };
    input.addEventListener('input', show); show();
  },
  source:[['Web Platform Status（@property）', 'https://webstatus.dev/features/registered-custom-properties'], ['MDN @property', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/At-rules/@property']], checked:SEEN,
  meta:[['使えるブラウザ', '2024年7月から、主なブラウザの全部で使える']],
}),

/* ---------- 6. 節の区切り ---------- */
WD.item({
  cls:'wd-kugiri', name:'節の区切りの形（波・斜め・山形）', en:'section divider shapes (wave, slant, zigzag)', tags:['mask','clip-path'], hint:'形を選ぶ',
  desc:'色のちがう2つの節の境目を、まっすぐな線でなく<b>波・斜め・山形</b>に切る。同じタブの「波」は動く背景で、こちらは動かない境目の形。波はやわらかく、斜めは速そうに、山形はにぎやかに見える。1ページで1種類に。',
  prompt:'スキー場のトップで、青い空と白い雪の節の境目を、波・斜め・山形から選べるようにして。下の節の上のふち28pxを切り抜く。波はSVGのくり返しの mask、斜めは clip-path: polygon()、山形は conic-gradient の mask。選ぶと、雪が下から0.5秒でせり上がる。すき間に線が出ないよう1px重ねて。',
  html:`
    <h5><small>とどまつ高原スキー場</small>積雪 145cm</h5>
    <svg class="trees" viewBox="0 0 120 94" aria-hidden="true"><path d="M38 2 58 34H50l14 22H54l16 26H43v10H33V82H6l16-26H12l14-22H18z"/><path d="m88 24 15 24h-6l11 17h-7l12 19H92v9h-8v-9H63l12-19h-7l11-17h-6z"/></svg>
    <section class="snow wave">
      <button type="button" data-shape="wave" aria-pressed="true">波</button>
      <button type="button" data-shape="slant" aria-pressed="false">斜め</button>
      <button type="button" data-shape="zigzag" aria-pressed="false">山形</button>
    </section>`,
  css:`
    .wd-kugiri{ --sky:#1c6fb5; --snow:#fff; --edge:28px; --ink:#0e2c49; --red:#d9281f; background:var(--sky); color:#fff; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .wd-kugiri .snow{ position:absolute; z-index:0; inset:55% 0 -1px; padding:calc(var(--edge) + 12px) 16px 0; display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; align-content:start; color:var(--ink); }
    .wd-kugiri .snow::before{ content:""; position:absolute; z-index:-1; inset:0; background:var(--snow); }   /* 節の地だけを切る（中の文字は切らない） */

    /* ここが主役：上のふち（--edge の高さ）だけを、形に切り抜く */
    .wd-kugiri .wave::before{
      --wave:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 28' preserveAspectRatio='none'><path d='M0 14C20 0 40 0 60 14s40 14 60 0v14H0z'/></svg>");
      mask:var(--wave) 0 0 / 120px var(--edge) repeat-x, linear-gradient(#000 0 0) 0 calc(var(--edge) - 1px) / 100% 100% no-repeat;
    }
    .wd-kugiri .slant::before{ clip-path:polygon(0 var(--edge), 100% 0, 100% 100%, 0 100%); }
    .wd-kugiri .zigzag::before{
      mask:conic-gradient(from 135deg at 50% 0, #000 90deg, transparent 0) 0 0 / calc(var(--edge) * 2) var(--edge) repeat-x, linear-gradient(#000 0 0) 0 calc(var(--edge) - 1px) / 100% 100% no-repeat;
    }

    .wd-kugiri h5{ margin:0; padding:16px 18px; font-size:33px; font-weight:900; line-height:1.2; letter-spacing:-.02em; }
    .wd-kugiri small{ display:block; font-size:14px; font-weight:700; letter-spacing:0; }
    .wd-kugiri .trees{ position:absolute; z-index:1; right:4px; top:54px; width:130px; fill:var(--ink); }
    .wd-kugiri button{ min-height:44px; padding:0; border:2px solid var(--ink); border-radius:4px; background:#fff; font-size:15px; font-weight:900; cursor:pointer; }
    .wd-kugiri button[aria-pressed=true]{ border-color:var(--red); background:var(--red); color:#fff; }
    .wd-kugiri button:focus-visible{ --focus:var(--sky); outline:3px solid var(--focus); outline-offset:2px; }`,
  js:(root) => {
    const snow = root.querySelector('.snow'), trees = root.querySelector('.trees'), buttons = [...root.querySelectorAll('button')], calm = matchMedia('(prefers-reduced-motion:reduce)');
    root.addEventListener('click', (e) => {
      const button = e.target.closest('button'); if (!button) return;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      snow.className = 'snow ' + button.dataset.shape;
      if (calm.matches) return;
      const rise = { transform:['translateY(12px)', 'none'] }, time = { duration:500, easing:'cubic-bezier(.2,.9,.3,1)' };
      snow.animate(rise, { ...time, pseudoElement:'::before' }); trees.animate(rise, time);      // 木も、雪といっしょに上がる
    });
  },
  source:[['Web Platform Status（mask）', 'https://webstatus.dev/features/masks'], ['MDN clip-path', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/clip-path']], checked:SEEN,
  meta:[['使えるブラウザ', 'mask は2023年12月から、主なブラウザの全部で使える']],
}),
] });
})();
