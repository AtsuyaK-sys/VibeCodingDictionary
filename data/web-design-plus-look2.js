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
);
WD_STYLE_ROWS.push(
  ['アールヌーヴォー','長くうねる植物の線、花の脈','花屋、香水、劇場、レストラン','whiplash curves, line bundles, lily'],
  ['北欧','窓の光、草花の布、白木','家具、食器、カフェ、住まい','winter light, botanical textile, birch'],
);
})();
