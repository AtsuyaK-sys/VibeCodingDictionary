/* Webデザイン・アニメーション辞典 — さらに足した項目：スタイルと背景（WD は data/web-design-core.js） */
(function(){
/* ==================== デザインスタイル 6件（見た目は data/web-design-skins-more.css の終わり） ==================== */
WD_STYLES.push(
  { label:'アールヌーヴォー', en:'Art Nouveau', cls:'skin-nouveau', tags:['植物の線','束ねた曲線','くすんだ緑'],
    desc:'<b>茎やつるのように、うねって長くのびる線</b>で画面をつなぐ。19世紀の終わりから20世紀の初めに広まった様式で、直線と幾何学の形を組むアールデコとは、植物の曲線が主役なところがちがう。束の線は1種類の太さにそろえ、花のふちだけ少し太く。花屋、香水、劇場、レストランに。',
    prompt:'アールヌーヴォー風の画面にして。地はくすんだ若草色（#d3dab9から#aebf94へ）、線と文字は深緑 #17352b の1色。右に大きなカラー（海芋）の花を1輪、細い線の脈とやわらかいグラデーションで描く。茎は約30本の細い線の束にして、ねじれながら画面の下を左の端まで流し、その下を深緑で塗って機能の3つを白っぽい字で。見出しは Kaisei Decol で大きく。',
    code:`h1    { font:700 46px/1.16 "Kaisei Decol", serif; letter-spacing:-.05em; }   /* 払いの先が丸まる書体 */\n.flow { fill:none; stroke:#17352b; stroke-width:.8; stroke-linecap:round; }\n.btn  { background:#17352b; color:#f6f1d8; border-radius:0 21px 0 21px; }     /* 葉の形のボタン */\n\n/* 束ねた線：はしの2本 a・b だけを決めて、間を等分する（JavaScript）*/\nconst a = [0, 120, 150, 20, 300, 190, 560, 20], b = [0, 180, 200, 190, 280, 40, 560, 120];\nconst mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);\nconst d = Array.from({ length:30 }, (_, i) => {\n  const [x, y, ...c] = mix(a, b, i / 29);   // a と b は [始点x, y, 曲げ方x, y, x, y, 終点x, y]\n  return \`M\${x} \${y}C\${c}\`;\n}).join('');` },
  { label:'北欧', en:'Scandinavian / Nordic', cls:'skin-nordic', tags:['窓の光','草花の布','白木'],
    desc:'<b>白い壁に入る冬の光、草花を染めた布、明るい木</b>。飾りは布の柄1つに集めて、ほかは広くあけておく。家具、食器、雑貨、カフェ、住まいのサービスに。色は、木の色のほかに、白・深い青・からし色の3つまで。真っ白でなく、少し青みのある白にすると光が感じられる。',
    prompt:'北欧の部屋のような画面にして。左は少し青みのある白い壁（#e2e7e8）に、窓からの光がななめに入る。右の4割に、深い青 #1d4a5e の布をたらし、花火のように開く草花の柄を白とからし色 #e8b24a の細い線と点で大きくくり返す。布にはたてのひだの影と織り目を付ける。下は白木の棚板で、機能の3つをのせる。文字は丸みのあるゴシックを細めの太さで。',
    code:`body   { background:#e2e7e8; color:#1b3440; font:500 14px/1.8 "Zen Maru Gothic", sans-serif; }\n.cloth { background:                       /* 上から：ひだの影 → 柄 → 布の色 */\n  linear-gradient(90deg, #06202c80, #d8ecf233 7%, #06202c57 20%, #d8ecf238 33%, #06202c66 47%, #d8ecf233 60%, #06202c5c 76%, #d8ecf22e 90%, #06202c4d),\n  url(flowers.svg) 0 0/240px, #1d4a5e; }      /* flowers.svg は、線と点で描いた草花 */\n.light { width:90px; height:140%; background:#fffd; filter:blur(9px); transform:skewX(-32deg); }   /* 窓の光 */\n.btn   { background:#1d4a5e; color:#fff; border-radius:21px; }` },
  { label:'工業デザイン', en:'Industrial Design / Control Panel', cls:'skin-industrial', tags:['計器盤','みがいた金属','差し色は1つ'],
    desc:'計器盤（操作パネル）風。<b>本物の機械の、つまみ・目もり・キー</b>を画面に持ちこみ、みがいた金属の面に、大きなつまみを1つ置く。見てほしい所だけをだいだい色にする。音響機器、カメラ、道具、計測のアプリに。影の向きは、全部そろえる。見本は、ボタンに乗せるとつまみが回る。',
    prompt:'音響機器の操作パネル（計器盤）のような画面にして（配管やれんがの内装風ではない）。地は横にみがいたアルミ（#cfd0cc に細い横すじ）。右に直径190pxほどの金属のつまみを1つ。面は conic-gradient の扇形の光、まわりに0〜10の目もり（細い線61本）、指す線だけ #ea5a12。ボタンは押しこめるキーの形で、乗せるとつまみが0.5秒で回る。下は黒いガラスの帯に、受信機のような目もりと機能の3つ。光は左上から当たるようにそろえて。',
    code:`.panel  { background:repeating-linear-gradient(#0000 0 1px, #0000000d 1px 2px), #cfd0cc; }   /* 横のみがき跡 */\n.knob   { width:170px; aspect-ratio:1; border-radius:50%;\n  background:repeating-radial-gradient(circle, #0000 0 1.2px, #0000001a 1.2px 2.1px),       /* けずり跡の輪 */\n    conic-gradient(from -38deg, #fbfbf8, #a3a5a1 11%, #dcddd9 21%, #8c8e8a 33%, #e9eae6 46%,\n      #b0b2ae 55%, #f4f4f1 62%, #90928e 76%, #d2d3cf 88%, #fbfbf8); }                        /* 扇形の光 */\n.needle { background:#ea5a12; transform-origin:50% 100%; rotate:32deg; transition:rotate .5s; }\n.key    { border-radius:2px; background:linear-gradient(#eeefeb, #cfd0cc);\n  box-shadow:inset 0 1px #fff, inset 0 -2px #0000001f, 0 0 0 1px #55575380, 0 3px 5px #0000003d; }\n.key:active { translate:0 2px; }` },
  { label:'植物図譜', en:'Botanical Plate / Engraving', cls:'skin-herbal', tags:['細い線','線で陰を付ける','a・b・c の注'],
    desc:'<b>昔の図鑑の図版のように、細い線だけで植物を描く</b>。陰はぬらずに、線をこませて付ける。図の a・b・c と、下の説明の a・b・c を対にすると、商品の部分の説明にも使える。茶葉、薬草、化粧品、植物園に。線が細いので、絵は大きく置く。',
    prompt:'植物図鑑の図版のような画面にして。地は少し青みのある白 #edf0eb、線と文字は青黒い #1d2c31。右に大きなシダの葉を1枚、0.5pxほどの線で描く。軸の左右に枝を17本ずつ、枝ごとに小さな葉を左右18枚ずつ付け、葉脈とななめの線で陰を付けて、うすい緑を重ねる。小さな先の枝は、線を間引いて黒くつぶさない。となりに、うずを巻いた芽。図に a・b・c の字と引き出し線を付け、下の機能の3つと対にする。まわりは二重の細い枠、見出しは細い明朝で。',
    code:`/* 枝を1本だけ <symbol class="leaf" id="leaf" viewBox=…> の中に描き、\n   <use href="#leaf"> で大きさと向きを変えて並べる（class は、<symbol> の方に付ける） */\n.leaf path { fill:none; stroke:#1d2c31; stroke-width:.5;\n  vector-effect:non-scaling-stroke; }        /* 縮めて使っても、線の太さが変わらない */\n.plate { background:#edf0eb; border:1px solid #1d2c318c;\n  outline:1px solid #1d2c3140; outline-offset:-5px; }   /* 内がわに、もう1本 */\nh1 { font:400 42px/1.26 "Shippori Mincho", serif; letter-spacing:-.06em; }\n.note { border-top:1px solid; padding:10px 0 0 20px; position:relative; }\n.note::before { content:attr(data-mark); position:absolute; left:2px;   /* data-mark="a" */\n  font:italic 18px "Playfair Display", serif; }` },
  { label:'サイケデリック', en:'Psychedelic Poster', cls:'skin-psyche', tags:['うねる字','補色','くり返すふち'],
    desc:'1960年代のポスターのような、<b>うねってふくらんだ字と、そのふちを何重にもくり返す補色の線</b>。文字そのものが絵になる。音楽、フェス、古着、レコード店に。目が疲れやすいので、読ませる小さい字は、もようの無い所に置く。',
    prompt:'1960年代のサイケデリックなポスターのような画面にして。色は深い青緑 #0a5a54・朱 #c92c16・だいだい #f39a1e・うすい黄 #ffd98c の4色だけ。題字は丸くふくらんだ極太の書体（Cherry Bomb One）を94pxで、SVGフィルター（feTurbulence と feDisplacementMap）で大きくうねらせ、ぼかして濃い所だけを残し、液体のように角を丸く。ふちを feMorphology で5〜8pxずつ太らせ、朱・青緑・だいだいを替えながら5重に重ねる。下は同じ色の波の帯。小さい字は、もようの無い所に。',
    code:`h1 { font:400 94px/.96 "Cherry Bomb One"; letter-spacing:.01em; color:#ffd98c; filter:url(#echo); }\n\n<svg width="0" height="0" style="position:absolute" aria-hidden="true">   <!-- HTML のどこかに、1つ置く -->\n<filter id="echo" x="-30%" y="-60%" width="160%" height="220%">\n  <feTurbulence type="fractalNoise" baseFrequency=".005" numOctaves="1" result="n"/>\n  <feDisplacementMap in="SourceGraphic" in2="n" scale="125" yChannelSelector="G"/>   <!-- 字をうねらせる -->\n  <feGaussianBlur stdDeviation="1.5"/>      <!-- ぼかして、濃い所だけ残すと、角が丸くふくらむ -->\n  <feComponentTransfer result="t"><feFuncA type="linear" slope="14" intercept="-6.8"/></feComponentTransfer>\n  <feMorphology in="t" operator="dilate" radius="5" result="a1"/>      <!-- 太らせて、色をぬる。輪の数だけくり返す -->\n  <feFlood flood-color="#c92c16"/><feComposite in2="a1" operator="in" result="c1"/>\n  <feMerge><feMergeNode in="c1"/><feMergeNode in="t"/></feMerge>\n</filter>\n</svg>` },
  { label:'グランジ', en:'Grunge / 90s Magazine', cls:'skin-grunge', tags:['ずれた組み','かすれ','黒と灰色'],
    desc:'1990年代の雑誌のような、<b>大きさのばらばらな字、ずれた組み、荒れた刷り</b>。わざと整えないことで、勢いと手ざわりを出す。バンド、スケートボード、古着、映画に。くずすのは題と飾りだけ。説明とボタンは、まっすぐ読めるようにする。',
    prompt:'1990年代の音楽雑誌のような、荒れた画面にして。コピー機で何度も写したような灰色の紙に、右はふちの欠けた黒い面、下はからし色 #c9ab2c の帯。題は1行目を44pxの明朝、2行目を80pxの極太ゴシックで詰めて組み、mix-blend-mode: difference で、黒い面に入った所だけ明るく反転させる。feTurbulence で作った mask で、題をところどころ欠けさせる。小さい見出しは黒い札にして1〜2度かたむけ、説明とボタンは読みやすく。',
    code:`h1 { font:900 80px/.96 "Zen Kaku Gothic New", sans-serif; letter-spacing:-.11em; color:#cdd0c8;\n  padding:4px 0;                         /* 字の下が、mask で切れないように */\n  mix-blend-mode:difference;             /* 灰色の紙の上では黒く、黒い面の上では明るく見える */\n  mask:var(--wear); }                    /* ところどころ欠ける */\nh1::first-line { font:700 44px/1 "Noto Serif JP", serif; }   /* 1行目だけ、別の書体 */\n.label { background:#151613; color:#cdd0c8; rotate:-1.6deg; }\n:root { --wear:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='.05 .07' numOctaves='6'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -10 0 0 0 7.7'/></filter><rect width='600' height='400' filter='url(%23f)'/></svg>"); }` },
);
WD_STYLE_ROWS.push(
  ['アールヌーヴォー','長くうねる植物の線、花の脈','花屋、香水、劇場、レストラン','whiplash curves, line bundles, lily'],
  ['北欧','窓の光、草花の布、白木','家具、食器、カフェ、住まい','winter light, botanical textile, birch'],
  ['工業デザイン','つまみ・目もり・キー、みがいた金属','音響機器、カメラ、計測のアプリ','brushed aluminium, dial, knob, one orange accent'],
  ['植物図譜','細い線の植物、a・b・c の注','茶葉、薬草、化粧品、植物園','copperplate engraving, hatching, figure labels'],
  ['サイケデリック','うねる字、補色の輪、波の帯','音楽、フェス、古着、レコード店','warped lettering, echo outlines, vibrating colors'],
  ['グランジ','ずれた組み、かすれ、黒い面','バンド、スケートボード、古着、映画','distressed type, photocopy texture, 90s magazine'],
);

/* ==================== 背景エフェクト 6件 ==================== */
WD.add('bg', { title:'素材と光で、写真のような地を作る', note:'布・石・霧・水・線・砂。どれも画像のファイルを使わず、式とノイズで描いた背景です。<b>文字を置く所だけ、もようを静かにする</b>のが、読みやすく見せるこつです。', items:[

/* ---------- 1. 布のひだ ---------- */
WD.item({
  cls:'fx-silk', name:'布のひだ（光が動く絹）', en:'draped fabric background, movable light', tags:['Canvas','質感'], hint:'カーソルを動かす',
  desc:'つまんだ布のひだを、画像を使わずに描いた背景。<b>面のかたむきから明るさを決める</b>ので、カーソルを動かすと光の当たる所が変わり、絹のつやが流れる。服、寝具、化粧品のページに。文字は、ひだの無い平らな所に置く。',
  prompt:'生地の店の商品ページで、背景いっぱいに絹のひだを canvas で描いて。右上の1点でつまんだように、ひだが放射状に広がり、左下は平らにして文字を置く。1点ごとに高さの式から面のかたむきを出し、光の向きとの角度で明るさと、するどいつやを付ける。カーソルを動かすと光の向きが変わる。色は山吹・葡萄・松葉から選べ、0.6秒でとけ替わり、文字の色は途中で一気に替わるように。',
  html:`
    <canvas role="img" aria-label="右上でつまんだ、絹の布のひだ"></canvas><canvas class="old" aria-hidden="true"></canvas>
    <h5>絹</h5>
    <p>無地<br>はば112cm<br>1m 4,620円</p>
    <fieldset>
      <legend>色</legend>
      <label><input type="radio" name="fx-silk" value="gold" checked aria-label="山吹"></label>
      <label><input type="radio" name="fx-silk" value="grape" aria-label="葡萄"></label>
      <label><input type="radio" name="fx-silk" value="pine" aria-label="松葉"></label>
      <output>山吹</output>
    </fieldset>`,
  css:`
    .fx-silk{ --ink:#2b1603; --cloth:#dba23c; background:var(--cloth); color:var(--ink); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; font-weight:600; transition:color 0s .3s; touch-action:pan-y; }   /* 字の色は、地がとけ替わる真ん中（0.3秒）で一気に替える */
    .fx-silk canvas{ position:absolute; inset:0; width:100%; height:100%; }
    .fx-silk .old{ opacity:0; }
    .fx-silk h5{ position:absolute; left:12px; top:62px; margin:0; font-size:92px; font-weight:400; line-height:1; pointer-events:none; }
    .fx-silk p{ position:absolute; left:112px; top:99px; margin:0; font-size:12.5px; line-height:1.6; pointer-events:none; }
    .fx-silk fieldset{ position:absolute; left:10px; bottom:10px; display:flex; align-items:center; margin:0; padding:0; border:0; }
    .fx-silk legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fx-silk label{ display:grid; place-items:center; width:44px; height:44px; cursor:pointer; }
    .fx-silk input{ color:inherit; width:30px; height:30px; margin:0; appearance:none; cursor:pointer; background:linear-gradient(125deg, #f6d17c, #c98a22 60%, #7a470c); }
    .fx-silk input[value=grape]{ background:linear-gradient(125deg, #b57fa6, #6b2d57 60%, #2d1030); }
    .fx-silk input[value=pine]{ background:linear-gradient(125deg, #8fb8a4, #2f6656 60%, #0c2c27); }
    .fx-silk input:checked{ outline:1px solid currentColor; outline-offset:4px; }
    .fx-silk input:focus-visible{ outline:3px solid currentColor; outline-offset:3px; }
    .fx-silk output{ margin-left:8px; font-size:14px; }
    @media (prefers-reduced-motion:reduce){ .fx-silk{ transition:none; } }`,
  js:(root) => {
    const [canvas, old] = root.querySelectorAll('canvas'), pen = canvas.getContext('2d'), out = root.querySelector('output'), calm = matchMedia('(prefers-reduced-motion:reduce)');
    // 色：[かげ, 地の色, つや, 文字]
    const DYE = { gold:[[70, 36, 5], [208, 145, 42], [255, 234, 176], '#2b1603'], grape:[[24, 8, 28], [80, 26, 64], [238, 194, 220], '#fbe9f4'], pine:[[5, 24, 22], [22, 68, 58], [202, 232, 214], '#ecf7ef'] };
    let W, H, K, slopeX, slopeY, dye = DYE.gold, sun = [-.55, -.5], wait = 0;
    const ramp = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    // 布の高さ：右上の1点から放射状にのびる波。遠くなるほど平らに
    const height = (x, y) => {
      const dx = W + 26 - x, dy = y + 78, far = Math.hypot(dx, dy), q = Math.atan2(dy, dx) * 15, wave = q + 1.1 * Math.sin(far / 58 + q / 5) + .6 * Math.sin(q * .6 + far / 90);
      return far * (.13 * Math.sin(wave) + .056 * Math.sin(wave * 2.1 + far / 70) + .025 * Math.sin(wave * 4.3 + 1)) * ramp(Math.min(304, W * .92), 100, far) + 5 * Math.sin((x * .7 + y) / 64);
    };
    const fold = () => {                                       // 1点ごとのかたむきを、先に計算しておく（大きさが変わった時だけ）
      W = root.clientWidth; H = root.clientHeight;
      K = Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e5 / (W * H)));                        // 大きい画面では、90万点までにして引きのばす
      const w = canvas.width = Math.round(W * K), h = canvas.height = Math.round(H * K);
      slopeX = new Float32Array(w * h); slopeY = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++){ const x = i % w / K, y = Math.floor(i / w) / K, z = height(x, y); slopeX[i] = height(x + .5, y) - z; slopeY[i] = height(x, y + .5) - z; }
    };
    const paint = () => {
      const img = pen.createImageData(canvas.width, canvas.height), px = img.data, [shade, cloth, gloss] = dye;
      const [lx, ly] = sun, lz = .7, l = Math.hypot(lx, ly, lz), half = Math.hypot(lx / l, ly / l, lz / l + 1);
      for (let i = 0; i < slopeX.length; i++){
        // ここが主役：面の向きと光の向きが近いほど明るい。ぴったり合う所だけ、つやを足す
        const a = -slopeX[i] * 2, b = -slopeY[i] * 2, n = Math.hypot(a, b, 1), facing = (a * lx + b * ly + lz) / l / n;
        const lit = ramp(-.45, 1.05, facing) + Math.max(0, -facing) * .12, shine = Math.max(0, (a * lx / l + b * ly / l + lz / l + 1) / half / n) ** 26 * .8, grain = Math.random() * 5;
        for (let c = 0; c < 3; c++){ const v = lit < .6 ? shade[c] + (cloth[c] - shade[c]) * lit / .6 : cloth[c] + (gloss[c] - cloth[c]) * (lit - .6) * .8; px[i * 4 + c] = v + (gloss[c] - v) * shine + grain; }
        px[i * 4 + 3] = 255;
      }
      pen.putImageData(img, 0, 0);
    };
    root.addEventListener('change', (e) => {
      old.width = canvas.width; old.height = canvas.height; old.getContext('2d').drawImage(canvas, 0, 0);
      dye = DYE[e.target.value]; out.textContent = e.target.getAttribute('aria-label'); root.style.setProperty('--ink', dye[3]); root.style.setProperty('--cloth', `rgb(${dye[1]})`); paint();
      if (!calm.matches) old.animate({ opacity:[1, 0] }, { duration:600, easing:'cubic-bezier(.75,0,.25,1)' });      // 前の色を上に重ねて、消す
    });
    root.addEventListener('pointermove', (e) => {
      if (calm.matches) return;
      const b = root.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 1.9 - 1.15, y = (e.clientY - b.top) / b.height * 1.5 - 1;
      const far = Math.hypot(x, y) || 1, tilt = Math.max(.72, far); sun = [x / far * tilt, y / far * tilt];                 // 真上から当てると、平らな所まで白く光るので、いつもななめに
      cancelAnimationFrame(wait); wait = requestAnimationFrame(paint);
    });
    const ro = new ResizeObserver(() => { fold(); paint(); }); ro.observe(root);
    return () => { ro.disconnect(); cancelAnimationFrame(wait); };
  },
}),

/* ---------- 2. 大理石 ---------- */
WD.item({
  cls:'fx-marble', name:'石の肌（みがいた大理石）', en:'procedural marble texture background', tags:['Canvas','ノイズ'], hint:'ボタンを押す',
  desc:'みがいた大理石のすじを、<b>ゆがめたノイズ</b>で描いた背景。番号（種の数）を変えるたびに、1枚ずつちがう石になる。石材店、ホテル、化粧品、レストランに。文字の下だけ、すじをうすくしておくと読みやすい。',
  prompt:'石材店の画面で、深い緑の大理石を canvas で背景いっぱいに描いて。なめらかなノイズを5段重ね、別のノイズで場所をゆがめて、値が真ん中（0.48）に近い所だけを白いすじにする。すじのふちは、光らせず、かたく。文字の下は、すじを8割うすく。ななめの光を重ねて、みがいた面に。「次の板」を押すと、今の板が0.8秒で左へすべり、ちがうもようの板が出るように。',
  html:`
    <canvas role="img" aria-label="白いすじの入った、深い緑の大理石"></canvas><canvas class="old" aria-hidden="true"></canvas>
    <h5><small>板の番号</small><output>10</output></h5>
    <p>深緑の大理石<br>2.4 × 1.2m　286,000円</p>
    <button type="button">次の板</button>`,
  css:`
    .fx-marble{ --stone:#12332b; --ivory:#f3f1e4; background:var(--stone); color:var(--ivory); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fx-marble canvas{ position:absolute; inset:0; width:100%; height:100%; }
    .fx-marble .old{ visibility:hidden; }
    .fx-marble::before{ content:""; position:absolute; z-index:1; inset:0; pointer-events:none; background:linear-gradient(112deg, #fff0 34%, #ffffff1f 47%, #ffffff0a 63%, #fff0 63.4%); }   /* みがいた面に映る光 */
    .fx-marble h5{ position:absolute; z-index:1; left:16px; top:14px; margin:0; font-weight:500; }
    .fx-marble small{ display:block; font-size:12.5px; line-height:1.4; }
    .fx-marble output{ display:block; margin-left:-5px; font:400 118px/.82 "Cormorant Garamond", "Times New Roman", serif; letter-spacing:-.05em; font-variant-numeric:lining-nums; }
    .fx-marble p{ position:absolute; z-index:1; left:16px; bottom:14px; margin:0; font-size:13px; font-weight:500; line-height:1.6; text-shadow:0 0 6px var(--stone), 0 0 6px var(--stone); }
    .fx-marble button{ position:absolute; z-index:1; right:0; bottom:0; min-width:92px; min-height:52px; padding:0 18px; border:0; background:var(--ivory); color:#0d2620; font-size:14px; font-weight:700; cursor:pointer; }
    .fx-marble button:focus-visible{ outline:3px solid #0d2620; outline-offset:-7px; }`,
  js:(root) => {
    const [canvas, old] = root.querySelectorAll('canvas'), pen = canvas.getContext('2d'), out = root.querySelector('output'), calm = matchMedia('(prefers-reduced-motion:reduce)');
    const SLABS = [10, 14, 15, 4, 8], DARK = [7, 24, 21], CLOUD = [36, 80, 66], VEIN = [214, 224, 209];     // 板の番号＝もようの種
    let turn = 0;
    const mix = (a, b, t) => a + (b - a) * t, ramp = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    // ます目の角に置いた乱数を、なめらかにつなぐノイズ。細かさを倍、強さを半分にしながら、n 段重ねる
    const noiseOf = (seed) => {
      const at = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(seed, 1442695041); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
      return (x, y, n = 5) => {
        let sum = 0;
        for (let a = .5; n--; a /= 2){
          const i = Math.floor(x), j = Math.floor(y), u = ramp(0, 1, x - i), v = ramp(0, 1, y - j);
          sum += a * mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
          [x, y] = [x * 1.6 + y * 1.2 + 7.3, y * 1.6 - x * 1.2 + 3.1];
        }
        return sum;
      };
    };
    const draw = () => {
      const K = Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e5 / (root.clientWidth * root.clientHeight)));     // 大きい画面では、90万点までにして引きのばす
      const w = canvas.width = Math.round(root.clientWidth * K), h = canvas.height = Math.round(root.clientHeight * K);
      const noise = noiseOf(SLABS[turn]), img = pen.createImageData(w, h), px = img.data;
      for (let i = 0; i < w * h; i++){
        const X = i % w / K, Y = Math.floor(i / w) / K, x = X / 120, y = Y / 120;
        const dx = noise(x + 1.7, y + 9.2, 4) - .5, dy = noise(x + 8.3, y + 2.8, 4) - .5;                   // 場所をゆがめる分
        const p = x * .8 + y * .5 + dx * 1.8, q = y * 1.7 - x * .7 + dy * 1.8, cloud = noise(p * 1.1 + 20, q * 1.1);
        // ここが主役：ノイズが真ん中の値に近い所だけが、すじになる（太いすじと、細いすじ）
        const wide = Math.abs(noise(p, q) - .48), thin = Math.abs(noise(p * 1.7 + 4, q * 1.7 + dx * 2, 3) - .47);
        const grit = .35 + 1.25 * noise(p * 7 + 3, q * 7, 3), power = .15 + 1.6 * Math.max(0, noise(x * .8 + 30, y * .8, 2) - .2);   // すじのかすれと、場所ごとの強さ
        const chip = (noise(x * 13, y * 13, 2) - .37) * .016;                                               // ふちの細かな欠け
        let vein = (ramp(.022 * grit, .006, wide + chip) + Math.exp(-wide * 30) * .1 * grit) * power * (.45 + .6 * grit) + ramp(.02, .002, thin + chip * .4) * .5 * Math.max(0, cloud * 2 - .7);
        const top = Math.hypot(Math.max(0, X - 120), Math.max(0, Y - 100)), bottom = Math.hypot(Math.max(0, X - 160), Math.max(0, h / K - 54 - Y)) * 2.4;
        vein *= 1 - .84 * ramp(130, 20, Math.min(top, bottom));                                             // 文字の所（左上と左下）は、すじをうすく
        for (let c = 0; c < 3; c++) px[i * 4 + c] = mix(mix(DARK[c], CLOUD[c], ramp(.22, .75, cloud)), VEIN[c], Math.min(.94, vein)) + Math.random() * 4;
        px[i * 4 + 3] = 255;
      }
      pen.putImageData(img, 0, 0);
    };
    root.querySelector('button').addEventListener('click', () => {
      old.width = canvas.width; old.height = canvas.height; old.getContext('2d').drawImage(canvas, 0, 0);
      turn = (turn + 1) % SLABS.length; out.textContent = String(SLABS[turn]).padStart(2, '0'); draw();
      if (!calm.matches) old.animate({ transform:['none', 'translateX(-101%)'], visibility:['visible', 'visible'] }, { duration:800, easing:'cubic-bezier(.65,0,.35,1)' });
    });
    const ro = new ResizeObserver(draw); ro.observe(root);
    return () => ro.disconnect();
  },
}),

/* ---------- 3. 流れる霧 ---------- */
WD.item({
  cls:'fx-fog', name:'ゆっくり流れる霧', en:'drifting fog layers background', tags:['重ねる','ゆっくり'], hint:'霧を晴らす',
  desc:'木立の間に、<b>うすい霧を何枚もはさんで、ちがう速さで流す</b>背景。奥の木ほど白くかすむので、写真のような奥行きが出る。山の宿、森の散策、香りの商品に。1周に1分ほどかけ、動いていると気づかないくらいがちょうどよい。',
  prompt:'森の散策の案内で、朝の霧が流れる背景を作って。canvas で杉の木立を3列、奥ほど白く、手前ほど黒く描き、どの列も根元を白くかすませる。列の間に、SVGの feTurbulence で作った霧をはさみ、transform で40〜90秒かけて横へ流し、つなぎ目なくくり返す。大きな時刻は手前の列の後ろに。霧が晴れるボタンも付け、晴れても霧を3割残して。',
  html:`
    <canvas aria-hidden="true"></canvas><i aria-hidden="true"></i>
    <canvas aria-hidden="true"></canvas><b>5:40</b><i aria-hidden="true"></i>
    <canvas aria-hidden="true"></canvas><i aria-hidden="true"></i>
    <h5>霧の朝を歩く</h5>
    <p>10月16日（土）の集合時刻</p>
    <button type="button">霧を晴らす</button>`,
  css:`
    .fx-fog{ --ink:#1b2d2e; background:radial-gradient(70% 60% at 74% 44%, #f6f1e4, #f6f1e400), linear-gradient(#c6d2d3, #e3e8e4 62%); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fx-fog canvas{ position:absolute; inset:0; width:100%; height:100%; }
    .fx-fog canvas:first-child{ filter:blur(.6px); }                                       /* いちばん奥は、ピントを少し外す */

    /* ここが主役：つなぎ目の無い霧の絵（はば900px）を横にならべ、1枚ぶん動いたら元へもどす */
    .fx-fog i{ position:absolute; left:0; top:0; width:calc(100% + 900px); height:100%; pointer-events:none; opacity:.95; transition:opacity 1.2s;
      background:url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='900' height='230'><filter id='f' x='0' y='0' width='100%25' height='100%25' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='.0045 .013' numOctaves='5' seed='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .9 0 0 0 0 .93 0 0 0 0 .92 2.8 0 0 0 -.95'/></filter><rect width='900' height='230' filter='url(%23f)'/></svg>") 0 0 / 900px 100%;
      mask:linear-gradient(transparent 22%, #000 62%); animation:fx-fog-drift 90s linear infinite; }
    .fx-fog i:nth-of-type(2){ animation-duration:62s; animation-direction:reverse; animation-delay:-20s; opacity:.45; }   /* 重ねる1枚はうすくして、字を読めるまま残す */
    .fx-fog i:nth-of-type(3){ animation-duration:40s; animation-delay:-9s; mask:linear-gradient(transparent 55%, #000 96%); }
    @keyframes fx-fog-drift{ to{ transform:translateX(-900px); } }
    .fx-fog.clear i{ opacity:.3; }                                                         /* 晴れても、うすく残す */

    .fx-fog b{ position:absolute; left:10px; top:66px; font:400 clamp(104px, 38cqi, 158px)/1 "Poppins", "Helvetica Neue", Arial, sans-serif; letter-spacing:-.08em; color:#1b2d2e; }
    .fx-fog h5{ position:absolute; left:16px; top:12px; margin:0; font-size:22px; font-weight:700; line-height:1.4; letter-spacing:.02em; }
    .fx-fog p{ position:absolute; left:16px; top:44px; margin:0; font-size:13px; font-weight:500; line-height:1.5; }
    .fx-fog button{ position:absolute; right:12px; bottom:12px; min-height:44px; padding:0 16px; border:0; background:#f2f5f3; color:var(--ink); font-size:13px; font-weight:700; cursor:pointer; }
    .fx-fog button:focus-visible{ outline:3px solid var(--ink); outline-offset:-6px; }
    @media (prefers-reduced-motion:reduce){ .fx-fog i{ animation-play-state:paused; transition:none; } }`,
  js:(root) => {
    const button = root.querySelector('button'), sheets = [...root.querySelectorAll('canvas')];
    // 絵：杉の木立。自分のサイトでは、切りぬいた木の写真（<img>）に替えてもよい
    // [木の数, 高さ, 根元の高さ（下から）, かげの色, 光の当たる色, かすみの始まる高さ, かすみの濃さ, 左の木の低さ]。奥から手前へ
    const ROWS = [[26, 88, 74, [138, 160, 161], [176, 191, 187], 150, 1, 1], [14, 116, 34, [66, 92, 92], [126, 150, 141], 118, 1, .9], [8, 186, -46, [12, 25, 26], [72, 95, 84], 92, .95, .76]];
    const draw = () => sheets.forEach((canvas, row) => {
      const K = Math.min(devicePixelRatio || 1, 2), W = root.clientWidth, H = root.clientHeight, S = Math.max(1, H / 290), pen = canvas.getContext('2d');      // 高い画面では、木も大きく
      const [count, tall, foot, shade, light, haze, thick, low] = ROWS[row];
      canvas.width = W * K; canvas.height = H * K; pen.scale(K, K); pen.lineCap = 'round';
      let seed = 23 + row * 7; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;       // いつも同じ森になる乱数
      const color = (t) => `rgb(${shade.map((v, c) => v + (light[c] - v) * t)})`, base = H - foot * S;
      const hill = (x) => base - 7 * Math.sin(x / 47 + row * 2) - 4 * Math.sin(x / 19 + row);                    // 地面のうねり
      pen.fillStyle = color(.1); pen.beginPath(); pen.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) pen.lineTo(x, hill(x)); pen.lineTo(W + 8, H); pen.fill();

      const trees = Math.round(count * W / 300 / S);
      for (let k = 0; k < trees; k++){
        const x = (k + .15 + .7 * random()) / trees * W, size = tall * S * (.62 + .5 * random()) * (x < W * .8 ? low : 1), bottom = hill(x) + 4, top = bottom - size;       // 左は低くして、時刻を見せる
        const lean = (random() - .5) * size * .03, full = .13 + .05 * random(), steps = Math.min(72, size * .55);
        pen.fillStyle = color(.05); pen.beginPath(); pen.moveTo(x + lean, top); pen.lineTo(x + size / 75, bottom); pen.lineTo(x - size / 75, bottom); pen.fill();      // 幹
        for (let y = size * .985; y > size * .015; y -= size / steps){                                         // 枝：下から上へ重ねる
          const t = y / size, wide = size * full * Math.min(1.25 * t ** .8, (1.04 - t) * 5) * (.6 + .6 * random());        // 上は細く、いちばん下はまばらに
          for (const side of [-1, 1]){
            const long = wide * (.65 + .5 * random()), fall = long * (.3 + .35 * random()), x0 = x + lean * (1 - t), y0 = top + y, x1 = x0 + side * long, deep = size / 22 + long * .1;
            pen.fillStyle = color(.12 * random()); pen.beginPath(); pen.moveTo(x0, y0 - deep * .3); pen.quadraticCurveTo(x0 + side * long * .5, y0 - long * .1, x1, y0 + fall); pen.quadraticCurveTo(x0 + side * long * .5, y0 + fall + deep, x0, y0 + deep); pen.fill();      // 枝のかげ
            // 右の奥から朝の光。右の枝の上がわほど明るい
            pen.strokeStyle = color(Math.max(0, (side > 0 ? .42 : .1) + .5 * random() - .2)); pen.lineWidth = Math.max(.35, size / 190); pen.beginPath();
            for (let n = 0; n <= 6; n++){ const u = n / 6, px = x0 + side * long * u, py = y0 + fall * u * u - long * .16 * Math.sin(u * 3); pen.moveTo(px, py); pen.lineTo(px + side * long * .1, py + size / 28 * (1.1 - u) * (.4 + .8 * random())); }     // たれた葉
            pen.moveTo(x0, y0); pen.quadraticCurveTo(x0 + side * long * .5, y0 - long * .1, x1, y0 + fall); pen.stroke();
          }
        }
      }
      // 根元ほど、朝もやにとけこませる（描いた所だけに重ねる）
      const mist = pen.createLinearGradient(0, H - haze * S, 0, Math.min(H, base - 8 * S)); mist.addColorStop(0, 'rgb(226 232 228 / 0)'); mist.addColorStop(1, `rgb(226 232 228 / ${thick})`);
      pen.globalCompositeOperation = 'source-atop'; pen.fillStyle = mist; pen.fillRect(0, 0, W, H); pen.globalCompositeOperation = 'source-over';
    });
    button.addEventListener('click', () => {
      const clear = root.classList.toggle('clear');
      button.textContent = clear ? '霧をもどす' : '霧を晴らす';
    });
    const ro = new ResizeObserver(draw); ro.observe(root);
    return () => ro.disconnect();
  },
}),

/* ---------- 4. 水の底の光 ---------- */
WD.item({
  cls:'fx-sea', name:'水の底でゆれる光の網', en:'underwater caustics background', tags:['重ねる','光'], hint:'深さを変える',
  desc:'浅い海の底にできる、ゆれる光の網の背景。波で曲がった光が<b>どこに集まるかを数えて</b>1枚の絵にし、2枚を逆向きに流して重ねる。スライダーで深くすると、網がぼやけて青が濃くなる。海、プール、水のサービスに。',
  prompt:'海の体験の画面で、浅い海の底にゆれる光の網を背景に作って。canvas で、波のある水面を通った光が底のどこに集まるかを数えて、つなぎ目の無い1枚の絵にする。大きさを変えて2枚重ね、mix-blend-mode:screen で、逆の向きに30〜40秒かけて流す。光は題の字の上も通る。深さのスライダーで、ぼかしと水の色を変えて。',
  html:`
    <h5>入り江</h5>
    <i aria-hidden="true"></i><i aria-hidden="true"></i>
    <div>
      <p>素潜りの教室　8月7日（土）9時</p>
      <label><span>深さ</span><input type="range" min="1" max="12" value="2" step="1" aria-label="深さ（メートル）"><output>2m</output></label>
    </div>`,
  css:`
    .fx-sea{ --deep:0; overflow:clip; background:linear-gradient(160deg, #0f7d8b, #0a6b7f 45%, #075469); color:#fff; font-family:"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif; }
    .fx-sea::before{ content:""; position:absolute; inset:0; background:linear-gradient(170deg, #0a4a78, #052a4e); opacity:var(--deep); transition:opacity .4s; }

    /* ここが主役：同じ光の網を、大きさと向きを変えて2枚重ねる。動きがずれて、網が生きて見える */
    .fx-sea i{ position:absolute; left:-380px; top:-380px; right:-380px; bottom:-380px; pointer-events:none; background:var(--net) 0 0 / 380px 380px; mix-blend-mode:screen;
      opacity:calc(.95 - .55 * var(--deep)); filter:blur(calc(6px * var(--deep))); transition:opacity .4s, filter .4s; animation:fx-sea-one 32s linear infinite; }
    .fx-sea i + i{ background-size:253.33px 253.33px; opacity:calc(.5 - .3 * var(--deep)); animation:fx-sea-two 41s linear infinite; }
    @keyframes fx-sea-one{ to{ transform:translate(380px, 380px); } }
    @keyframes fx-sea-two{ from{ transform:translate(253.33px, 253.33px); } to{ transform:none; } }

    .fx-sea h5{ position:absolute; left:14px; top:24px; margin:0; font-size:clamp(84px, 30cqi, 116px); font-weight:800; line-height:1; letter-spacing:-.06em; white-space:nowrap; color:#d9f6f0; }
    .fx-sea div{ position:absolute; left:0; right:0; bottom:0; padding:11px 16px 2px; background:#04303f; }
    .fx-sea p{ margin:0; font-size:14px; font-weight:500; line-height:1.4; }
    .fx-sea label{ display:flex; align-items:center; gap:12px; font-size:14px; font-weight:500; }
    .fx-sea output{ min-width:36px; font-size:18px; font-weight:800; text-align:right; }
    .fx-sea input{ flex:1; min-width:0; height:44px; margin:0; accent-color:#9fe6dc; cursor:pointer; }
    .fx-sea input:focus-visible{ outline:3px solid #fff; outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fx-sea i, .fx-sea i + i{ animation:none; transition:none; } }`,
  js:(root) => {
    const SIZE = 512, DEPTH = 9, canvas = document.createElement('canvas'), pen = canvas.getContext('2d'), sum = new Float32Array(SIZE * SIZE);
    canvas.width = canvas.height = SIZE;
    let seed = 77; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647, TURN = Math.PI * 2;
    // 水面の波16本：横の数 a、縦の数 b、ずれ、強さ。数が整数なので、端と端がぴったりつながる
    const waves = Array.from({ length:16 }, () => { const way = random() * TURN, n = 2 + random() * 7, a = Math.round(Math.cos(way) * n), b = Math.round(Math.sin(way) * n); return { a, b, shift:random(), power:1 / Math.max(1, Math.hypot(a, b)) ** 1.25 }; });
    const RAYS = SIZE * 1.5, COS = Float32Array.from({ length:4096 }, (_, i) => Math.cos(i / 4096 * TURN));      // cos の値は先に表にしておくと、速い
    for (let j = 0; j < RAYS; j++) for (let i = 0; i < RAYS; i++){
      let x = i / 1.5, y = j / 1.5, dx = 0, dy = 0;
      for (let k = 0; k < 16; k++){ const w = waves[k], c = COS[((x * w.a + y * w.b) / SIZE + w.shift) * 4096 & 4095] * w.power; dx += c * w.a; dy += c * w.b; }
      x = (x + dx * DEPTH + SIZE * 9) % SIZE; y = (y + dy * DEPTH + SIZE * 9) % SIZE;                       // 曲がった光が、底に当たる所
      const l = x | 0, t = y | 0, r = (l + 1) % SIZE, b = (t + 1) % SIZE, u = x - l, v = y - t;
      sum[t * SIZE + l] += (1 - u) * (1 - v); sum[t * SIZE + r] += u * (1 - v); sum[b * SIZE + l] += (1 - u) * v; sum[b * SIZE + r] += u * v;
    }
    const img = pen.createImageData(SIZE, SIZE);
    for (let i = 0; i < sum.length; i++){ const v = Math.max(0, Math.min(1, sum[i] * .1 - .08)); img.data.set([150 * v + 100 * v * v, 235 * v + 15 * v * v, 215 * v + 15 * v * v, 255], i * 4); }
    pen.putImageData(img, 0, 0); root.style.setProperty('--net', `url(${canvas.toDataURL()})`);

    const range = root.querySelector('input'), out = root.querySelector('output');
    range.addEventListener('input', () => { out.textContent = range.value + 'm'; root.style.setProperty('--deep', ((range.value - 1) / 11).toFixed(2)); });
    root.style.setProperty('--deep', '.09');
  },
}),

/* ---------- 5. 線のうねり ---------- */
WD.item({
  cls:'fx-strings', name:'細い線のうねり', en:'flowing line wave background', tags:['SVG','ゆっくり'], hint:'強さを選ぶ',
  desc:'細い線を何十本も並べ、少しずつ形をずらして、<b>風にゆれる布のような面</b>に見せる背景。2組の線が逆に流れ、重なった所にもようが生まれる。音楽、音声、通信のサービスに。線は1pxより細く、1色にすると上品。',
  prompt:'弦楽四重奏の演奏会のページで、細い線のうねりを背景に作って。SVGで0.6pxの紺の線を34本ずつ2組、波の位置を少しずつずらして描き、面がねじれて見えるように。左右の端がつながる形にして、18秒と27秒で逆向きに流し続ける。pp・mf・ff のボタンで、波の高さが0.9秒で変わるように。',
  html:`
    <svg viewBox="0 0 640 230" preserveAspectRatio="none" aria-hidden="true"><g class="tall"><g class="one"></g></g><g class="tall"><g class="two"></g></g></svg>
    <h5>弦の四人</h5>
    <p>12月4日（土）19時<br>丘の上ホール</p>
    <fieldset>
      <legend>音の強さ</legend>
      <label><input type="radio" name="fx-strings" value=".35"><span>pp</span></label>
      <label><input type="radio" name="fx-strings" value=".9" checked><span>mf</span></label>
      <label><input type="radio" name="fx-strings" value="1.25"><span>ff</span></label>
    </fieldset>`,
  css:`
    .fx-strings{ --ink:#10245c; --tall:.9; background:#eceff3; color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fx-strings svg{ position:absolute; left:0; top:0; width:max(100%, 640px); height:100%; fill:none; stroke:var(--ink); }
    .fx-strings path{ stroke-width:calc(.2px + .45px * var(--tall)); vector-effect:non-scaling-stroke; transition:stroke-width .9s; }
    .fx-strings .tall{ transform-origin:0 80px; transform:translateY(max(0px, (var(--tall) - 1) * 72px)) scaleY(var(--tall)); transition:transform .9s cubic-bezier(.3,1.2,.5,1); }   /* 強い時は、波の頭が切れないように少し下げる */

    /* ここが主役：波1つぶん（640）動くと、始めとまったく同じ形にもどる */
    .fx-strings .one{ animation:fx-strings-flow 18s linear infinite; }
    .fx-strings .two{ animation:fx-strings-flow 27s linear infinite reverse; }
    @keyframes fx-strings-flow{ to{ transform:translateX(-640px); } }

    .fx-strings h5{ position:absolute; left:14px; bottom:50px; margin:0; font-size:34px; font-weight:900; line-height:1.1; letter-spacing:-.02em; -webkit-text-stroke:9px #eceff3; paint-order:stroke fill; }     /* 字のまわりを地の色でふち取り、線をよけて見せる */
    .fx-strings p{ position:absolute; left:16px; bottom:10px; margin:0; font-size:12.5px; font-weight:500; line-height:1.5; }
    .fx-strings fieldset{ position:absolute; right:8px; bottom:4px; display:flex; margin:0; padding:0; border:0; }
    .fx-strings legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fx-strings label{ position:relative; display:grid; place-items:center; width:44px; height:48px; cursor:pointer; font:italic 400 23px/1 "Playfair Display", Georgia, serif; }
    .fx-strings input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fx-strings span{ padding:0 2px 5px; border-bottom:2px solid #0000; }
    .fx-strings input:checked + span{ border-color:var(--ink); }
    .fx-strings input:focus-visible + span{ outline:2px solid var(--ink); outline-offset:3px; }
    @media (prefers-reduced-motion:reduce){ .fx-strings g, .fx-strings path{ animation:none !important; transition:none !important; } }`,
  js:(root) => {
    const TURN = Math.PI * 2 / 640;                              // 640 でちょうど1周
    const lines = (count, shape) => Array.from({ length:count }, (_, i) => {
      let d = '';
      for (let x = 0; x <= 1280; x += 8) d += (d ? 'L' : 'M') + x + ' ' + shape(x * TURN, i / (count - 1)).toFixed(1);
      return `<path d="${d}"/>`;
    }).join('');
    // t は横の位置、k は何本目か（0〜1）。k で波をずらすと、面がねじれて見える
    root.querySelector('.one').innerHTML = lines(34, (t, k) => 78 + 40 * Math.sin(t + k * 2.6) * (.55 + .45 * Math.sin(t * 2 + 1)) + (k - .5) * 62 * Math.sin(t + .6));
    root.querySelector('.two').innerHTML = lines(34, (t, k) => 80 + 34 * Math.sin(t * 2 + k * 1.9 + 2) + (k - .5) * 70 * Math.cos(t - .4));
    root.addEventListener('change', (e) => root.style.setProperty('--tall', e.target.value));
  },
}),

/* ---------- 6. 砂の波紋 ---------- */
WD.item({
  cls:'fx-garden', name:'砂に引いた波紋（枯山水）', en:'raked sand zen garden background', tags:['Canvas','光とかげ'], hint:'砂を押す',
  desc:'熊手で引いた砂のすじと、石をかこむ波紋の背景。<b>石からの距離で、すじの形を決める</b>ので、砂を押して石を動かすと、波紋も引き直される。寺、旅館、お茶のページに。もようの強い背景なので、文字は軒のかげの中に置く。',
  prompt:'寺の拝観の案内で、白い砂の庭を真上から見た背景を canvas で描いて。8pxおきの横のすじを引き、こけの付いた石のまわりだけ、石の形にそった波紋を6本。左上からの低い光で明暗を付け、石のかげも、先ほどぼかして落とす。右の3分の1は軒のかげにして、縦書きの題を置く。砂を押すと石がそこへ動き、1.1秒で左から砂を引き直すように。',
  html:`
    <canvas role="img" aria-label="白い砂の庭。こけの付いた石を、波紋がかこんでいる"></canvas><canvas class="new" aria-hidden="true"></canvas>
    <h5>石を見る朝</h5>
    <p>十一月二十日（土）<br>朝七時から　本堂前</p>
    <button type="button">石を動かす</button>`,
  css:`
    .fx-garden{ --ivory:#f4f0e6; background:#33312d; color:var(--ivory); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; font-weight:600; cursor:crosshair; }
    .fx-garden canvas{ position:absolute; inset:0; width:100%; height:100%; }
    .fx-garden .new{ visibility:hidden; }
    .fx-garden h5, .fx-garden p{ position:absolute; margin:0; writing-mode:vertical-rl; pointer-events:none; white-space:nowrap; }
    .fx-garden h5{ right:10px; top:14px; font-size:31px; line-height:1.2; letter-spacing:.02em; }
    .fx-garden p{ right:52px; top:18px; font-size:12.5px; line-height:1.6; letter-spacing:.06em; }
    .fx-garden button{ position:absolute; right:6px; bottom:6px; min-height:44px; padding:0 8px; border:0; background:none; color:inherit; font:inherit; font-size:13.5px; text-decoration:underline; text-underline-offset:6px; cursor:pointer; }
    .fx-garden button:hover{ text-decoration-thickness:2px; }
    .fx-garden button:focus-visible{ outline:2px solid var(--ivory); outline-offset:-5px; }`,
  js:(root) => {
    const [canvas, fresh] = root.querySelectorAll('canvas'), pen = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)');
    const GAP = 8, SUN = [-.66, -.5, .44], SPOTS = [[.52, .56], [.72, .28], [.34, .7]];        // すじの間隔、光の来る向き、ボタンで動かす先
    let spot = 0, place = SPOTS[0], sweep;
    const mix = (a, b, t) => a + (b - a) * t, ramp = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const dot = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const noise = (x, y, n = 4) => {                                                            // なめらかなノイズを n 段重ねる
      let sum = 0;
      for (let a = .5; n--; a /= 2){ const i = Math.floor(x), j = Math.floor(y), u = ramp(0, 1, x - i), v = ramp(0, 1, y - j); sum += a * mix(mix(dot(i, j), dot(i + 1, j), u), mix(dot(i, j + 1), dot(i + 1, j + 1), u), v); [x, y] = [x * 1.6 + y * 1.2 + 7.3, y * 1.6 - x * 1.2 + 3.1]; }
      return sum;
    };

    // 石：8つの面で切り出した形。[向き（度）, 真ん中からの距離]
    const FACES = [[0, 42], [52, 34], [95, 25], [148, 38], [190, 45], [238, 31], [290, 28], [328, 38]].map(([deg, far]) => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180), far]);
    const away = (x, y) => { let sum = 0; for (const [a, b, far] of FACES) sum += Math.exp((a * x + b * y - far) / 9); return 9 * Math.log(sum); };      // 石のふちからの距離（中はマイナス）
    const stone = (x, y) => {
      const deep = (noise(x / 11 + 9, y / 11, 3) - .45) * 9 - away(x, y); if (deep <= 0) return 0;
      const top = 27 + x * .16 - y * .22 + (noise(x / 24 + 2, y / 18, 2) - .4) * 22, side = deep * 2.1;
      return Math.max(.01, Math.min(side, top) - Math.max(0, 4 - Math.abs(side - top)) ** 2 / 16 + (noise(x / 6, y / 9) - .45) * 9 * Math.min(1, deep / 7));
    };

    const draw = () => {
      const W = root.clientWidth, H = root.clientHeight, K = Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e5 / (W * H)));      // 大きい画面では、90万点までにして引きのばす
      const w = Math.round(W * K), h = Math.round(H * K), shade = W - Math.min(122, W * .38);
      const X = Math.max(46, Math.min(shade - 34, shade * place[0])), Y = Math.max(44, Math.min(H - 42, H * place[1])), up = new Float32Array(w * h), rock = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++){
        const x = i % w / K - X, y = Math.floor(i / w) / K - Y, far = Math.max(Math.abs(x), Math.abs(y)) < 108 ? away(x, y) - 3 : 999, high = far < 6 ? stone(x, y) : 0, wave = (noise((x + X) / 60, (y + Y) / 60, 2) - .4) * 2;
        // ここが主役：石に近い所は「石からの距離」で、遠い所は「縦の位置」で、すじの山と谷を決める
        const line = far < GAP * 6 ? far + wave * .3 : y + Y + wave;
        rock[i] = high > 0; up[i] = high || 2.1 * (.5 - .5 * Math.cos(line / GAP * Math.PI * 2)) ** .7 * (far < GAP * 6 ? 1 : ramp(0, 4, far - GAP * 6));
      }
      const img = pen.createImageData(w, h), px = img.data, [lx, ly, lz] = SUN;
      for (let i = 0; i < w * h; i++){
        const c = i % w, r = Math.floor(i / w), x = c / K, y = r / K, sx = x - X, sy = y - Y, isRock = rock[i], grain = dot(c, r) - .5, rough = isRock ? .25 : .55;
        const a = ((up[i - 1] ?? up[i]) - (up[i + 1] ?? up[i])) * K / 2 + grain * rough, b = ((up[i - w] ?? up[i]) - (up[i + w] ?? up[i])) * K / 2 + (dot(c + 999, r) - .5) * rough;
        const lit = Math.max(0, (a * lx + b * ly + lz) / Math.hypot(a, b, 1));                    // 面のかたむきと光の向きから、明るさ
        let soft = 0;
        if (sx > -50 && sx < 110 && sy > -45 && sy < 95) for (let s = 2; s < 66; s += 2){        // 光の来る方へたどり、石に当たればかげ。遠いほど、ふちをぼかす
          const cc = Math.round(c + lx / .83 * s * K), rr = Math.round(r + ly / .83 * s * K), j = rr * w + cc;
          if (cc >= 0 && cc < w && rr >= 0 && rock[j]) soft = Math.max(soft, (up[j] - (isRock ? up[i] : 0) - s * .55) / (2.5 + s * .14));
        }
        const dark = Math.max(.5 * ramp(0, 1, soft), .77 * ramp(-24, 8, x - shade - (y - H / 2) * .12 + (noise(x / 30, y / 30, 2) - .4) * 5));      // 軒のかげ
        let color;
        if (isRock){ const t = lit * (.62 + .75 * noise(sx / 7 + 40, sy / 7)), moss = ramp(.5, .62, noise(sx / 14 + 70, sy / 14) + sy / 130) * .9, rim = .5 + .5 * ramp(0, 9, up[i]); color = [mix(mix(34, 190, t), mix(22, 128, t), moss) * rim, mix(mix(36, 184, t), mix(31, 130, t), moss) * rim, mix(mix(38, 172, t), mix(16, 58, t), moss) * rim]; }
        else { const t = ramp(.05, .95, lit), near = Math.abs(sx) < 70 && Math.abs(sy) < 70 ? .6 + .4 * ramp(-2, 12, away(sx, sy)) : 1; color = [mix(118, 240, t) * near + grain * 15, mix(114, 235, t) * near + grain * 15, mix(106, 224, t) * near + grain * 15]; }
        px[i * 4] = color[0] * (1 - dark); px[i * 4 + 1] = color[1] * (1 - dark * .98); px[i * 4 + 2] = color[2] * (1 - dark * .96); px[i * 4 + 3] = 255;
      }
      return img;
    };
    const show = (img) => { canvas.width = img.width; canvas.height = img.height; pen.putImageData(img, 0, 0); };
    const move = (to) => {
      if (sweep) sweep.finish();                                                                  // 引き直しの途中なら、先に終わらせる
      place = to; const img = draw(); if (calm.matches) return show(img);
      fresh.width = img.width; fresh.height = img.height; fresh.getContext('2d').putImageData(img, 0, 0);
      const run = sweep = fresh.animate({ clipPath:['inset(0 100% 0 0)', 'inset(0)'], visibility:['visible', 'visible'] }, { duration:1100, easing:'cubic-bezier(.6,0,.3,1)' });
      run.onfinish = () => { show(img); if (sweep === run) sweep = null; };
    };
    root.addEventListener('click', (e) => {
      if (e.target.closest('button')) return move(SPOTS[spot = (spot + 1) % SPOTS.length]);
      const b = root.getBoundingClientRect(); move([(e.clientX - b.left) / (b.width - Math.min(122, b.width * .38)), (e.clientY - b.top) / b.height]);
    });
    const ro = new ResizeObserver(() => { if (sweep) sweep.cancel(); sweep = null; show(draw()); }); ro.observe(root);
    return () => ro.disconnect();
  },
}),
] });
})();
