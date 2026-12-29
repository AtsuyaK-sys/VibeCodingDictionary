/* Webデザイン・アニメーション辞典 — さらに足した項目：スタイルと背景（WD は data/web-design-core.js） */
(function(){
/* ==================== デザインスタイル 6件（見た目は data/web-design-skins-more.css の終わり） ==================== */
WD_STYLES.push(
  { label:'アールヌーヴォー', en:'Art Nouveau', cls:'skin-nouveau', tags:['植物の線','束ねた曲線','くすんだ緑'],
    desc:'<b>茎やつるのように、うねって長くのびる線</b>で画面をつなぐ。花の茎が30本の細い線にほどけ、ねじれながら左の端まで流れる。花屋、香水、劇場、レストランに。線の太さは1種類にそろえ、文字の下には通さない。',
    prompt:'アールヌーヴォー風の画面にして。地はくすんだ若草色（#d3dab9から#aebf94へ）、線と文字は深緑 #17352b の1色。右に大きなカラー（海芋）の花を1輪、細い線の脈とやわらかいグラデーションで描く。茎は約30本の細い線の束にして、ねじれながら画面の下を左の端まで流し、その下を深緑で塗って機能の3つを白っぽい字で。見出しは Kaisei Decol で大きく。',
    code:`h1    { font:700 46px/1.16 "Kaisei Decol", serif; letter-spacing:-.05em; }   /* 払いの先が丸まる書体 */\n.flow { fill:none; stroke:#17352b; stroke-width:.8; stroke-linecap:round; }\n.btn  { background:#17352b; color:#f6f1d8; border-radius:0 21px 0 21px; }     /* 葉の形のボタン */\n\n/* 束ねた線：はしの2本 a・b だけを決めて、間を等分する（JavaScript）*/\nconst mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);\nconst d = Array.from({ length:30 }, (_, i) => {\n  const [x, y, ...c] = mix(a, b, i / 29);   // a と b は [始点x, y, 曲げ方x, y, x, y, 終点x, y]\n  return \`M\${x} \${y}C\${c}\`;\n}).join('');` },
  { label:'北欧', en:'Scandinavian / Nordic', cls:'skin-nordic', tags:['窓の光','草花の布','白木'],
    desc:'<b>白い壁に入る冬の光、草花を染めた布、明るい木</b>。飾りは布の柄1つに集めて、ほかは広くあけておく。家具、食器、雑貨、カフェ、住まいのサービスに。色は白・深い青・からし色の3つまで。真っ白でなく、少し青みのある白にすると光が感じられる。',
    prompt:'北欧の部屋のような画面にして。左は少し青みのある白い壁（#e2e7e8）に、窓からの光がななめに入る。右の4割に、深い青 #1d4a5e の布をたらし、花火のように開く草花の柄を白とからし色 #e8b24a の細い線と点で大きくくり返す。布にはたてのひだの影と織り目を付ける。下は白木の棚板で、機能の3つをのせる。文字は丸みのあるゴシックを細めの太さで。',
    code:`body   { background:#e2e7e8; color:#1b3440; font:500 14px/1.8 "Zen Maru Gothic", sans-serif; }\n.cloth { background:                       /* 上から：ひだの影 → 柄 → 布の色 */\n  linear-gradient(90deg, #06202c80, #d8ecf233 7%, #06202c57 20%, #d8ecf238 33%, #06202c66 47%, #d8ecf233 60%, #06202c5c 76%, #d8ecf22e 90%, #06202c4d),\n  url(flowers.svg) 0 0/240px, #1d4a5e; }      /* flowers.svg は、線と点で描いた草花 */\n.light { width:90px; height:140%; background:#fffd; filter:blur(9px); transform:skewX(-32deg); }   /* 窓の光 */\n.btn   { background:#1d4a5e; color:#fff; border-radius:21px; }` },
  { label:'工業デザイン', en:'Industrial Design / Control Panel', cls:'skin-industrial', tags:['計器','みがいた金属','差し色は1つ'],
    desc:'<b>本物の機械の、つまみ・目もり・キー</b>を画面に持ちこむ。みがいた金属の面に、大きなつまみを1つ。見てほしい所だけをだいだい色にする。音響機器、カメラ、道具、計測のアプリに。影の向きは、全部そろえる。見本は、ボタンに乗せるとつまみが回る。',
    prompt:'音響機器の前面のような画面にして。地は横にみがいたアルミ（#cfd0cc に細い横すじ）。右に直径190pxほどの金属のつまみを1つ。面は conic-gradient の扇形の光、まわりに0〜10の目もり（細い線61本）、指す線だけ #ea5a12。ボタンは押しこめるキーの形で、乗せるとつまみが0.5秒で回る。下は黒いガラスの帯に、受信機のような目もりと機能の3つ。光は左上から当たるようにそろえて。',
    code:`.panel  { background:repeating-linear-gradient(#0000 0 1px, #0000000d 1px 2px), #cfd0cc; }   /* 横のみがき跡 */\n.knob   { width:170px; aspect-ratio:1; border-radius:50%;\n  background:repeating-radial-gradient(circle, #0000 0 1.2px, #0000001a 1.2px 2.1px),       /* けずり跡の輪 */\n    conic-gradient(from -38deg, #fbfbf8, #a3a5a1 11%, #dcddd9 21%, #8c8e8a 33%, #e9eae6 46%,\n      #b0b2ae 55%, #f4f4f1 62%, #90928e 76%, #d2d3cf 88%, #fbfbf8); }                        /* 扇形の光 */\n.needle { background:#ea5a12; transform-origin:50% 100%; rotate:32deg; transition:rotate .5s; }\n.key    { border-radius:2px; background:linear-gradient(#eeefeb, #cfd0cc);\n  box-shadow:inset 0 1px #fff, inset 0 -2px #0000001f, 0 0 0 1px #55575380, 0 3px 5px #0000003d; }\n.key:active { translate:0 2px; }` },
  { label:'植物図譜', en:'Botanical Plate / Engraving', cls:'skin-herbal', tags:['細い線','線で陰を付ける','a・b・c の注'],
    desc:'<b>昔の図鑑の図版のように、細い線だけで植物を描く</b>。陰はぬらずに、線をこませて付ける。図の a・b・c と、下の説明の a・b・c を対にすると、商品の部分の説明にも使える。茶葉、薬草、化粧品、植物園に。線が細いので、絵は大きく置く。',
    prompt:'植物図鑑の図版のような画面にして。地は少し青みのある白 #edf0eb、線と文字は青黒い #1d2c31。右に大きなシダの葉を1枚、0.5pxほどの線で描く。軸の左右に枝を19本ずつ、枝ごとに小さな葉を左右18枚ずつ付け、葉脈とななめの線で陰を付けて、うすい緑を重ねる。となりに、うずを巻いた芽。図に a・b・c の字と引き出し線を付け、下の機能の3つと対にする。まわりは二重の細い枠、見出しは細い明朝で。',
    code:`/* 枝を1本だけ描いて <symbol> にし、<use> で大きさと向きを変えて並べる */\n.leaf path { fill:none; stroke:#1d2c31; stroke-width:.5;\n  vector-effect:non-scaling-stroke; }        /* 縮めて使っても、線の太さが変わらない */\n.plate { background:#edf0eb; border:1px solid #1d2c318c;\n  outline:1px solid #1d2c3140; outline-offset:-5px; }   /* 内がわに、もう1本 */\nh1 { font:400 42px/1.26 "Shippori Mincho", serif; letter-spacing:-.06em; }\n.note { border-top:1px solid; padding:10px 0 0 20px; position:relative; }\n.note::before { content:attr(data-mark); position:absolute; left:2px;   /* data-mark="a" */\n  font:italic 18px "Playfair Display", serif; }` },
  { label:'サイケデリック', en:'Psychedelic Poster', cls:'skin-psyche', tags:['うねる字','補色','くり返すふち'],
    desc:'1960年代のポスターのような、<b>うねってふくらんだ字と、そのふちを何重にもくり返す補色の線</b>。文字そのものが絵になる。音楽、フェス、古着、レコード店に。目が疲れやすいので、読ませる小さい字は、もようの無い所に置く。',
    prompt:'1960年代のサイケデリックなポスターのような画面にして。色は深い青緑 #0a5a54・朱 #c92c16・だいだい #f39a1e・うすい黄 #ffd98c の4色だけ。題字は極太の書体を78pxで、SVGフィルターの feTurbulence と feDisplacementMap で大きくうねらせる。字のふちを feMorphology で5〜12pxずつ太らせ、色を替えながら9重に重ねて、画面の端で切れるほど広げる。下は同じ色の波の帯。小さい字は、もようの無い所に。',
    code:`h1 { font:400 78px/1.04 "Dela Gothic One"; letter-spacing:-.07em; color:#ffd98c; filter:url(#echo); }\n\n<filter id="echo" x="-30%" y="-60%" width="160%" height="220%">\n  <feTurbulence type="fractalNoise" baseFrequency=".004 .006" numOctaves="1" result="n"/>\n  <feDisplacementMap in="SourceGraphic" in2="n" scale="130"\n    xChannelSelector="R" yChannelSelector="G" result="t"/>             <!-- 字をうねらせる -->\n  <feMorphology in="t" operator="dilate" radius="5" result="a1"/>      <!-- 太らせて -->\n  <feFlood flood-color="#c92c16"/>\n  <feComposite in2="a1" operator="in" result="c1"/>                    <!-- 色をぬる -->\n  <!-- a1 をまた太らせて a2、色を替えて c2 … と、輪の数だけくり返す -->\n  <feMerge><feMergeNode in="c1"/><feMergeNode in="t"/></feMerge>\n</filter>` },
  { label:'グランジ', en:'Grunge / 90s Magazine', cls:'skin-grunge', tags:['ずれた組み','かすれ','黒と灰色'],
    desc:'1990年代の雑誌のような、<b>大きさのばらばらな字、ずれた組み、荒れた刷り</b>。わざと整えないことで、勢いと手ざわりを出す。バンド、スケートボード、古着、映画に。くずすのは題と飾りだけ。説明とボタンは、まっすぐ読めるようにする。',
    prompt:'1990年代の音楽雑誌のような、荒れた画面にして。コピー機で何度も写したような灰色の紙に、右はふちの欠けた黒い面、下はからし色 #c9ab2c の帯。題は1行目を44pxの明朝、2行目を80pxの極太ゴシックで詰めて組み、mix-blend-mode: difference で、黒い面に入った所だけ明るく反転させる。feTurbulence で作った mask で、題をところどころ欠けさせる。小さい見出しは黒い札にして1〜2度かたむけ、説明とボタンは読みやすく。',
    code:`h1 { font:900 80px/.96 "Zen Kaku Gothic New", sans-serif; letter-spacing:-.11em; color:#cdd0c8;\n  mix-blend-mode:difference;             /* 灰色の紙の上では黒く、黒い面の上では明るく見える */\n  mask:var(--wear); }                    /* ところどころ欠ける */\nh1::first-line { font:700 44px/1 "Noto Serif JP", serif; }   /* 1行目だけ、別の書体 */\n.label { background:#151613; color:#cdd0c8; rotate:-1.6deg; }\n:root { --wear:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='.05 .07' numOctaves='6'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -10 0 0 0 7.7'/></filter><rect width='600' height='400' filter='url(%23f)'/></svg>"); }` },
);
WD_STYLE_ROWS.push(
  ['アールヌーヴォー','長くうねる植物の線、花の脈','花屋、香水、劇場、レストラン','whiplash curves, line bundles, lily'],
  ['北欧','窓の光、草花の布、白木','家具、食器、カフェ、住まい','winter light, botanical textile, birch'],
  ['工業デザイン','つまみ・目もり・キー、みがいた金属','音響機器、カメラ、計測のアプリ','brushed aluminium, dial, knob, one orange accent'],
  ['植物図譜','細い線の植物、a・b・c の注','茶葉、薬草、化粧品、植物園','copperplate engraving, hatching, figure labels'],
  ['サイケデリック','うねる字、補色の輪、波の帯','音楽、フェス、古着、レコード店','warped lettering, echo outlines, vibrating colors'],
  ['グランジ','ずれた組み、かすれ、黒い面','バンド、スケートボード、古着、映画','distressed type, photocopy texture, 90s magazine'],
);
})();
