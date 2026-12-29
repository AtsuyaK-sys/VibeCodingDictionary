/* Webデザイン・アニメーション辞典 — あとから足した項目：SVGで描く（WD は data/web-design-core.js） */
TABS.splice(TABS.findIndex((t) => t.id === 'loading'), 0, { id:'svg', label:'SVG・Canvas', icon:'✒',
  intro:'写真や普通のCSSだけでは作れない絵を、コードで描くタブです。<b>SVG</b>は、線や形を1つずつ持っている絵で、拡大してもぼけず、色や形を後から変えられます。<b>Canvas</b>は、JavaScriptで1こまずつ塗る紙で、数が多い絵や、指の動きに合わせて変わる絵に向いています。',
  sections:[] });

(function(){
WD.add('svg', { title:'絵と字に、手ざわりを出す（SVGフィルター）', note:'SVGの <code>&lt;filter&gt;</code> は、絵の上に「ゆがめる・色を置きかえる・光を当てる」を順に重ねる道具です。CSSから <code>filter:url(#名前)</code> と書けば、文字や写真にもかけられます。', items:[

/* ---------- 1. ふちがゆれる線 ---------- */
WD.item({
  cls:'fe-boil', name:'手で描いたように、ふちがゆれる線', en:'line boil (feTurbulence + feDisplacementMap)', tags:['SVGフィルター','手描き'], hint:'ボタンで比べる',
  desc:'まっすぐな線や字のふちを、細かい模様でずらして<b>手描きの線</b>にし、ずれ方を1秒に6回ほど替える。紙に何枚も描いたアニメのように、線が生きて見える。展覧会や絵本、手仕事の店に。',
  prompt:'陶芸展のトップで、細い線だけで描いた壺と大きな題字「ろくろ」を、手描きのようにゆらして。SVGフィルターの feTurbulence と feDisplacementMap（scale 7）を seed だけ変えて3つ作り、CSSで0.16秒ごとに切りかえる。日付など小さい字にはかけず、ゆれない線ともボタンで比べられるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@600&display=swap&text=%E3%82%8D%E3%81%8F">`,
  html:`
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <!-- ずらし方だけがちがう、3枚のフィルター（seed が模様の番号） -->
      <filter id="fe-boil-1"><feTurbulence type="fractalNoise" baseFrequency=".024" numOctaves="1" seed="3"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
      <filter id="fe-boil-2"><feTurbulence type="fractalNoise" baseFrequency=".024" numOctaves="1" seed="11"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
      <filter id="fe-boil-3"><feTurbulence type="fractalNoise" baseFrequency=".024" numOctaves="1" seed="27"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
    </svg>
    <div class="drawn">
      <svg viewBox="0 0 200 230" role="img" aria-label="細い線を重ねて描いた、口のせまい壺"><path/></svg>
      <h5>ろくろ</h5>
    </div>
    <p>冬の陶芸展<br>1月9日（土）から<br>2月14日（日）</p>
    <button type="button">定規の線にする</button>`,
  css:`
    .fe-boil{ --ground:#d5dcd8; --ink:#1c2b2d; background:var(--ground); color:var(--ink); }

    /* ここが主役：3枚のフィルターを、ぱらぱらまんがのように順に当てる */
    .fe-boil .drawn{ animation:fe-boil-turn .48s step-end infinite; }
    @keyframes fe-boil-turn{
      0%{ filter:url(#fe-boil-1); }
      33.3%{ filter:url(#fe-boil-2); }
      66.6%{ filter:url(#fe-boil-3); }
    }
    /* 比べるため：フィルターを外すと、機械で引いたような線にもどる */
    .fe-boil.still .drawn{ animation:none; filter:none; }

    .fe-boil .drawn{ position:absolute; inset:0; }
    .fe-boil .drawn svg{ position:absolute; right:-30px; top:14px; width:200px; height:230px; overflow:visible; }
    .fe-boil path{ fill:none; stroke:var(--ink); stroke-width:1.15; }
    .fe-boil h5{ position:absolute; left:14px; top:12px; margin:0; font:600 clamp(50px, 18.4cqi, 92px)/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.06em; }
    .fe-boil p{ position:absolute; left:18px; bottom:68px; margin:0; font-size:12px; line-height:1.6; }
    .fe-boil button{ position:absolute; left:18px; bottom:14px; min-height:44px; padding:0; border:0; border-bottom:1px solid var(--ink); background:none; font-size:13px; cursor:pointer; }
    .fe-boil button:focus-visible{ outline:2px solid var(--ink); outline-offset:4px; }
    @media (prefers-reduced-motion:reduce){ .fe-boil .drawn{ animation:none; filter:url(#fe-boil-1); } }`,
  js:(root) => {
    // 壺を、手前がわの弧を44本重ねて描く。radius は、上から t（0〜1）の所の半径
    const radius = (t) => 24 + 5 * Math.exp(-t * 26) + 60 * Math.sin(Math.PI * Math.max(0, (t - .1) / .9) ** .82) ** 1.5 + 6 * t;
    let d = 'M71 22a29 6.4 0 0 1 58 0';
    for (let i = 0; i <= 44; i++){
      const t = i / 44, r = radius(t), y = 22 + t * 182;
      d += 'M' + (100 - r) + ' ' + y + 'a' + r + ' ' + r * .22 + ' 0 0 0 ' + r * 2 + ' 0';
    }
    root.querySelector('path').setAttribute('d', d);

    const button = root.querySelector('button');
    button.addEventListener('click', () => {
      const still = root.classList.toggle('still');
      button.textContent = still ? '手描きの線にする' : '定規の線にする';
    });
  },
}),

/* ---------- 2. デュオトーン ---------- */
WD.item({
  cls:'fe-duo', w:420, name:'写真を2色にそろえる（デュオトーン）', en:'duotone (feColorMatrix + feComponentTransfer)', tags:['SVGフィルター','写真'], hint:'色の組を選ぶ',
  desc:'写真を白黒にしてから、<b>暗い所と明るい所を、決めた2色に置きかえる</b>。色のばらばらな写真が、ひと組に見える。催しや作品集で、写真を店の色にそろえたい時に。料理や服など、色が大事な写真には向かない。',
  prompt:'建材の展示のページで、水面・木目・土壁の3枚の写真を、デュオトーンで2色にそろえて。SVGフィルターの feColorMatrix で白黒にし、feComponentTransfer の tableValues で、暗い所と明るい所を指定の2色へ。色の組は3つと「もとの色」から選べ、左から0.6秒で塗りかわる。文字と地も同じ2色で。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@400&display=swap&text=%E6%B0%B4%E6%9C%A8%E5%9C%9F">`,
  html:`
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <!-- ここが主役：白黒にして、暗い所と明るい所を2色に置きかえる。色の数字は、下のJavaScriptが入れる -->
      <filter id="fe-duo-0" color-interpolation-filters="sRGB">
        <feColorMatrix type="saturate" values="0"/>
        <feComponentTransfer><feFuncR type="table"/><feFuncG type="table"/><feFuncB type="table"/></feComponentTransfer>
      </filter>
      <filter id="fe-duo-1" color-interpolation-filters="sRGB">
        <feColorMatrix type="saturate" values="0"/>
        <feComponentTransfer><feFuncR type="table"/><feFuncG type="table"/><feFuncB type="table"/></feComponentTransfer>
      </filter>

      <!-- 絵：自分のサイトでは、ここを写真（<img>）に替える。ノイズに光を当てて、水面・木目・土壁を作っている -->
      <linearGradient id="fe-duo-deep" x2="0" y2="1"><stop stop-color="#3f7f86"/><stop offset="1" stop-color="#0d2c36"/></linearGradient>
      <filter id="fe-duo-water" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".009 .05" numOctaves="3" seed="12"/>
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.4 .8 0 0 -.6"/><feGaussianBlur stdDeviation=".7"/>
        <feSpecularLighting surfaceScale="8" specularConstant=".9" specularExponent="20" lighting-color="#d7efe9"><feDistantLight azimuth="265" elevation="40"/></feSpecularLighting>
        <feBlend in2="SourceGraphic" mode="screen"/>
      </filter>
      <filter id="fe-duo-wood" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <!-- 1つのノイズを、こい・うすい・こい…と何度も折り返すと、年輪になる -->
        <feTurbulence type="fractalNoise" baseFrequency=".017 .0035" numOctaves="2" seed="31"/>
        <feColorMatrix values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1"/>
        <feComponentTransfer result="ring">
          <feFuncR type="table" tableValues=".78 .5 .8 .56 .82 .46 .78 .5 .84 .48 .78 .52 .82 .46 .8 .5 .82 .48 .78"/>
          <feFuncG type="table" tableValues=".52 .29 .54 .33 .56 .25 .52 .29 .58 .27 .52 .3 .56 .25 .54 .29 .56 .27 .52"/>
          <feFuncB type="table" tableValues=".32 .15 .33 .18 .35 .12 .32 .15 .36 .14 .32 .16 .35 .12 .33 .15 .35 .14 .32"/>
        </feComponentTransfer>
        <feTurbulence type="fractalNoise" baseFrequency=".5 .014" numOctaves="3" seed="4"/>
        <feColorMatrix values="0 0 0 0 .18  0 0 0 0 .08  0 0 0 0 .03  1.8 0 0 0 -.72"/><feBlend in2="ring"/>
      </filter>
      <filter id="fe-duo-wall" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".028 .04" numOctaves="5" seed="9"/>
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0"/>
        <feDiffuseLighting surfaceScale="6" diffuseConstant="1.25" lighting-color="#d9a68c"><feDistantLight azimuth="235" elevation="46"/></feDiffuseLighting>
      </filter>
      <symbol id="fe-duo-1st"><rect x="-4%" y="-4%" width="108%" height="108%" fill="url(#fe-duo-deep)" filter="url(#fe-duo-water)"/></symbol>
      <symbol id="fe-duo-2nd"><rect x="-4%" y="-4%" width="108%" height="108%" filter="url(#fe-duo-wood)"/></symbol>
      <symbol id="fe-duo-3rd"><rect x="-4%" y="-4%" width="108%" height="108%" filter="url(#fe-duo-wall)"/></symbol>
    </svg>
    <ul>
      <li><div><svg role="img" aria-label="光る水面"><use href="#fe-duo-1st"/></svg><svg aria-hidden="true"><use href="#fe-duo-1st"/></svg></div><b>水</b></li>
      <li><div><svg role="img" aria-label="けやきの木目"><use href="#fe-duo-2nd"/></svg><svg aria-hidden="true"><use href="#fe-duo-2nd"/></svg></div><b>木</b></li>
      <li><div><svg role="img" aria-label="ざらついた土壁"><use href="#fe-duo-3rd"/></svg><svg aria-hidden="true"><use href="#fe-duo-3rd"/></svg></div><b>土</b></li>
    </ul>
    <fieldset>
      <legend>写真の色</legend>
      <label style="--a:#12294a; --b:#f4d3c6"><input type="radio" name="fe-duo" checked>藍</label>
      <label style="--a:#17362d; --b:#ece3a4"><input type="radio" name="fe-duo">松</label>
      <label style="--a:#2a2523; --b:#dfe2e1"><input type="radio" name="fe-duo">墨</label>
      <label class="own" style="--a:#efece8; --b:#2a2826"><input type="radio" name="fe-duo">もとの色</label>
    </fieldset>`,
  css:`
    .fe-duo{ --dark:#efece8; --light:#2a2826; display:grid; grid-template-rows:1fr 44px; padding:0 14px; background:var(--dark); color:var(--light); transition:background .6s, color .6s; }

    /* 同じ写真を2枚重ねておき、新しい色の1枚を、左から広げる */
    .fe-duo ul{ display:grid; grid-template-columns:5fr 3fr 4fr; gap:6px; min-height:0; margin:0; padding:0; list-style:none; }
    .fe-duo li{ display:grid; grid-template-rows:1fr 46px; min-height:0; }
    .fe-duo li div{ position:relative; min-height:0; }
    .fe-duo li svg{ position:absolute; inset:0; width:100%; height:100%; }
    .fe-duo b{ align-self:end; font:400 40px/1 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }

    .fe-duo fieldset{ display:flex; justify-content:space-between; min-width:0; margin:0; padding:0; border:0; }
    .fe-duo legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-duo label{ display:flex; align-items:center; gap:7px; min-width:44px; min-height:44px; font-size:13px; cursor:pointer; }
    .fe-duo input{ appearance:none; width:22px; height:12px; margin:0; background:linear-gradient(90deg, var(--a) 50%, var(--b) 50%); outline:1px solid var(--light); cursor:pointer; }
    .fe-duo .own input{ background:linear-gradient(90deg, #2f6f78 33%, #b8763f 0 66%, #d9a68c 0); }
    .fe-duo label:has(:checked){ text-decoration:underline; text-underline-offset:5px; }
    .fe-duo input:focus-visible{ outline:2px solid var(--light); outline-offset:3px; }
    @media (prefers-reduced-motion:reduce){ .fe-duo{ transition:none; } }`,
  js:(root) => {
    const photos = [...root.querySelectorAll('li div')], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    let turn = 0;
    const paint = (label) => {
      const own = label.classList.contains('own'), [a, b] = ['--a', '--b'].map((k) => label.style.getPropertyValue(k).trim());
      const dark = rgb(a), light = rgb(b);
      turn = 1 - turn;   // 2つのフィルターを、かわりばんこに使う
      // 暗い所（左）から明るい所（右）へ、5つの明るさごとの色。真ん中を急にすると、写真がくっきりする
      root.querySelectorAll('#fe-duo-' + turn + ' feComponentTransfer > *').forEach((f, i) => f.setAttribute('tableValues', [0, .1, .5, .9, 1].map((m) => (dark[i] + (light[i] - dark[i]) * m).toFixed(3)).join(' ')));
      root.style.setProperty('--dark', a);
      root.style.setProperty('--light', b);
      photos.forEach((box, i) => {
        const next = box.children[0];
        box.append(next);   // 下の1枚を上に出して、新しい色にする
        next.style.filter = own ? 'none' : 'url(#fe-duo-' + turn + ')';
        if (!calm) next.animate({ clipPath:['inset(0 100% 0 0)', 'inset(0 0% 0 0)'] }, { duration:600, delay:i * 90, easing:'cubic-bezier(.65,0,.35,1)', fill:'backwards' });
      });
    };
    root.addEventListener('change', (e) => { clearTimeout(first); paint(e.target.closest('label')); });
    // 開いた時は、もとの色を少し見せてから塗る
    const first = setTimeout(() => paint(root.querySelector('label')), calm ? 0 : 900);
    return () => clearTimeout(first);
  },
}),

/* ---------- 3. 水の中のゆらぎ ---------- */
WD.item({
  cls:'fe-pool', name:'水の中のように、絵がゆらぐ', en:'underwater ripple (feDisplacementMap)', tags:['SVGフィルター','水'], hint:'波の強さを変える',
  desc:'大きな波の模様で絵をずらし、その<b>模様だけをゆっくり動かす</b>と、水の底を見ているようにゆらぐ。水面の上にある文字は、ずらさずに重ねる。プールや海、温泉のページの、最初の1枚に。',
  prompt:'ホテルのプールのページで、タイルの底に書いた大きな「ゆらぎ」の字を、水ごしに見たようにゆらして。SVGフィルターの feTurbulence（横に長い波）と feDisplacementMap を底の絵全体にかけ、模様だけを8秒ほどかけて動かす。光の網の目も重ねて。水温など小さい字はゆらさず、波の強さはつまみで変えられるように。',
  html:`
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <filter id="fe-pool-wave" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <!-- 大きな波の模様で、底の絵をずらす -->
        <feTurbulence type="fractalNoise" baseFrequency=".011 .026" numOctaves="1" seed="4" result="wave"/>
        <feDisplacementMap in="SourceGraphic" in2="wave" scale="34" xChannelSelector="R" yChannelSelector="G" result="floor"/>
        <!-- 底に映る、光の網の目 -->
        <feTurbulence type="turbulence" baseFrequency=".012 .021" numOctaves="1" seed="8"/>
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 .94  -7 0 0 0 .62"/><feGaussianBlur stdDeviation=".8" result="light"/>
        <feMerge><feMergeNode in="floor"/><feMergeNode in="light"/></feMerge>
      </filter>
    </svg>
    <div class="water"><div class="wave"><div class="floor"><h5>ゆらぎ</h5></div></div></div>
    <p>ホテル汀　屋内プール<span>水温30度　6時—22時</span></p>
    <label>波の強さ<input type="range" min="0" max="70" value="34"></label>`,
  css:`
    .fe-pool{ --tile:rgb(226 246 242/.42); --ink:#083a45; --pale:#e6f0ee; background:var(--pale); color:var(--ink); }
    .fe-pool .water{ position:absolute; inset:0 0 72px; overflow:hidden; }

    /* ここが主役：模様の付いた外側を動かし、中の絵は反対へ同じだけ動かす。絵は止まったまま、波だけが流れる */
    .fe-pool .wave{ position:absolute; inset:-70px; filter:url(#fe-pool-wave); animation:fe-pool-x 8s ease-in-out infinite alternate, fe-pool-y 5s ease-in-out -2s infinite alternate; }
    .fe-pool .floor{ position:absolute; inset:0; --way:-1; animation:fe-pool-x 8s ease-in-out infinite alternate, fe-pool-y 5s ease-in-out -2s infinite alternate; }
    @keyframes fe-pool-x{ from{ translate:calc(var(--way, 1) * -48px); } to{ translate:calc(var(--way, 1) * 48px); } }
    @keyframes fe-pool-y{ from{ transform:translateY(calc(var(--way, 1) * -40px)); } to{ transform:translateY(calc(var(--way, 1) * 40px)); } }

    /* 底のタイルと、大きな字 */
    .fe-pool .floor{ background:linear-gradient(var(--tile) 1.5px, #0000 0) 0 0 / 23px 23px, linear-gradient(90deg, var(--tile) 1.5px, #0000 0) 0 0 / 23px 23px, linear-gradient(170deg, #2f7f88 25%, #7cc4c2 70%); }
    .fe-pool h5{ position:absolute; left:86px; right:70px; top:calc(50% - min(15.5cqi, 68px)); margin:0; font:500 min(30cqi, 132px)/1 "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; letter-spacing:-.05em; white-space:nowrap; }

    .fe-pool p{ position:absolute; inset:auto 14px 44px; display:flex; justify-content:space-between; margin:0; font-size:12px; line-height:20px; white-space:nowrap; }
    .fe-pool label{ position:absolute; inset:auto 0 0; display:flex; align-items:center; gap:14px; height:44px; padding:0 14px; font-size:12px; }
    .fe-pool input{ appearance:none; flex:1; min-width:0; height:44px; margin:0; background:linear-gradient(var(--ink) 0 0) center / 100% 1px no-repeat; cursor:pointer; }
    .fe-pool input::-webkit-slider-thumb{ appearance:none; width:16px; height:16px; border-radius:50%; background:var(--ink); }
    .fe-pool input::-moz-range-thumb{ width:16px; height:16px; border:0; border-radius:50%; background:var(--ink); }
    .fe-pool input:focus-visible{ outline:2px solid var(--ink); outline-offset:-6px; }
    @media (prefers-reduced-motion:reduce){ .fe-pool *{ animation:none !important; } }`,
  js:(root) => {
    const map = root.querySelector('feDisplacementMap');
    root.querySelector('input').addEventListener('input', (e) => map.setAttribute('scale', e.target.value));
  },
}),

/* ---------- 4. 凹凸に光を当てる ---------- */
WD.item({
  cls:'fe-emboss', name:'紙や布の凹凸に、光を当てる', en:'lighting a texture (feDiffuseLighting)', tags:['SVGフィルター','素材'], hint:'光を動かす',
  desc:'絵の<b>濃さを高さとみなして、横から光を当てる</b>。インクを使わずに押した字や、布の織り目が、影だけで浮き上がる。光の向きを動かすと、影の付く側も変わる。紙や布の手ざわりを見せたい時に。',
  prompt:'紙に型押しをする工房のトップで、白い紙に、インクなしで押した大きな「余白」の字を、光と影だけで見せて。SVGフィルターの feTurbulence で紙の目を作り、字の形を少しぼかして重ね、それを高さとして feDiffuseLighting で照らす。つまみと、紙に乗せたカーソルで光の向きが変わるように。麻布にも替えられるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@800&display=swap&text=%E4%BD%99%E7%99%BD">`,
  html:`
    <svg class="sheet" role="img" aria-label="余白、という字を型押しした白い紙">
      <filter id="fe-emboss-light" filterUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <!-- 素材の細かい凹凸。2枚を重ねると、麻布ではたて糸とよこ糸になる -->
        <feTurbulence class="warp" type="fractalNoise" baseFrequency=".05" numOctaves="4" seed="2" result="warp"/>
        <feTurbulence class="weft" type="fractalNoise" baseFrequency=".4" numOctaves="2" seed="7" result="weft"/>
        <feComposite in="warp" in2="weft" operator="arithmetic" k2=".5" k3=".5" result="grain"/>
        <!-- 型押しの形。ふちをぼかすと、丸みのある段になる -->
        <feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="press"/>
        <feComposite in="press" in2="grain" operator="arithmetic" k2=".6" k3=".2" result="height"/>
        <!-- ここが主役：濃さを高さとみなして、azimuth の向きから照らす -->
        <feDiffuseLighting in="height" surfaceScale="7" diffuseConstant="1.18" lighting-color="#eceae4"><feDistantLight azimuth="300" elevation="52"/></feDiffuseLighting>
      </filter>
      <text x="50%" y="54%" filter="url(#fe-emboss-light)">余白</text>
    </svg>
    <i class="shade"></i>
    <p>型押しの工房</p>
    <form>
      <label><input type="radio" name="fe-emboss" value="paper" checked>紙</label>
      <label><input type="radio" name="fe-emboss" value="linen">麻布</label>
      <label class="turn">光の向き<input type="range" min="0" max="360" value="300"></label>
      <i class="angle"></i>
    </form>`,
  css:`
    .fe-emboss{ --ink:#24292b; --light:300; background:#e7e6e1; color:var(--ink); }
    .fe-emboss .sheet, .fe-emboss .shade{ position:absolute; inset:0; width:100%; height:calc(100% - 44px); }
    .fe-emboss text{ font:800 min(41cqi, 160px)/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; text-anchor:middle; dominant-baseline:central; }
    /* 光から遠い側を、少し暗くする */
    .fe-emboss .shade{ background:linear-gradient(calc(var(--light) * 1deg - 90deg), rgb(255 255 255/.28), rgb(255 255 255/0) 45%, rgb(30 36 40/.3)); pointer-events:none; }

    .fe-emboss p{ position:absolute; left:14px; top:9px; margin:0; font-size:12px; font-weight:700; line-height:1.5; pointer-events:none; }
    .fe-emboss form{ position:absolute; inset:auto 14px 0; display:flex; align-items:center; gap:10px; margin:0; font-size:12px; }
    .fe-emboss label{ display:flex; align-items:center; gap:6px; min-width:44px; min-height:44px; white-space:nowrap; cursor:pointer; }
    .fe-emboss input[type=radio]{ appearance:none; width:10px; height:10px; margin:0; border:1px solid var(--ink); border-radius:50%; }
    .fe-emboss input:checked{ background:var(--ink); }
    .fe-emboss .turn{ flex:1; gap:10px; }
    .fe-emboss .turn input{ appearance:none; flex:1; min-width:0; height:44px; margin:0; background:linear-gradient(var(--ink) 0 0) center / 100% 1px no-repeat; cursor:pointer; }
    .fe-emboss .turn input::-webkit-slider-thumb{ appearance:none; width:16px; height:16px; border-radius:50%; background:var(--ink); }
    .fe-emboss .angle{ position:absolute; width:75px; height:1px; visibility:hidden; }   /* 見えない棒。幅の4倍が、光の角度 */
    .fe-emboss .turn input::-moz-range-thumb{ width:16px; height:16px; border:0; border-radius:50%; background:var(--ink); }
    .fe-emboss input:focus-visible{ outline:2px solid var(--ink); outline-offset:4px; }
    .fe-emboss .turn input:focus-visible{ outline-offset:-6px; }`,
  js:(root) => {
    const sun = root.querySelector('feDistantLight'), range = root.querySelector('.turn input'), sheet = root.querySelector('.sheet');
    const grain = { paper:['.05', '.4'], linen:['.55 .04', '.04 .55'] };   // 素材ごとの、凹凸の細かさ（横 たて）
    const bar = root.querySelector('.angle');
    // 棒の幅が変わるたびに、光の向きを合わせる
    const size = new ResizeObserver(() => {
      const deg = Math.round(bar.getBoundingClientRect().width * 4);
      sun.setAttribute('azimuth', deg);
      root.style.setProperty('--light', deg);
      range.value = deg;
    });
    size.observe(bar);
    // 開いた時に1回だけ、光を左から右上へ回して見せる。さわったら、すぐやめて手に合わせる
    const intro = matchMedia('(prefers-reduced-motion:reduce)').matches ? null
      : bar.animate({ width:['42.5px', '75px'] }, { duration:1800, easing:'cubic-bezier(.65,0,.35,1)' });
    const shine = (deg) => { bar.style.width = deg / 4 + 'px'; intro?.cancel(); };
    ['pointerdown', 'keydown', 'input'].forEach((type) => range.addEventListener(type, () => shine(+range.value)));

    // 紙の上では、カーソル（指）のある側から照らす
    sheet.addEventListener('pointermove', (e) => {
      const r = sheet.getBoundingClientRect(), deg = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI;
      shine(Math.round((deg + 360) % 360));
    });
    root.querySelectorAll('[type=radio]').forEach((x) => x.addEventListener('change', () => {
      ['.warp', '.weft'].forEach((k, i) => root.querySelector(k).setAttribute('baseFrequency', grain[x.value][i]));
    }));

    return () => size.disconnect();
  },
}),

/* ---------- 5. スタンプのかすれ ---------- */
WD.item({
  cls:'fe-stamp', name:'押すたびにちがう、スタンプのかすれ', en:'worn stamp ink (feTurbulence mask)', tags:['SVGフィルター','印刷'], hint:'つぎの日付を押す',
  desc:'字の形から、細かい模様で<b>インクの付かない所を抜く</b>。模様の番号を1回ごとに替えるので、同じかすれは2度と出ない。インクが減るほど抜ける所が増える。受付の印や、回数券、古い印刷物の感じに。',
  prompt:'図書館の返却日カードに、2週間おきの日付をゴム印で押す見本を作って。「日付を押す」で次の行に大きな青い数字が出て、押すたびにインクが減り、かすれていく。SVGフィルターの feTurbulence の模様で字を抜き、seed を毎回替えて。傾きも少しずつ変え、「インクを付ける」で元の濃さにもどして。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@600&display=swap&text=0123456789.">`,
  html:`
    <p>返却日<span>2週間かしだし</span></p>
    <ol aria-live="polite"></ol>
    <footer>
      <button type="button" class="press">日付を押す</button>
      <button type="button" class="ink">インクを付ける</button>
      <i></i>
    </footer>`,
  css:`
    .fe-stamp{ --paper:#e4e8ea; --ink:#1c3fae; --text:#1f2a33; --line:#aab4ba; background:var(--paper); color:var(--text); }
    .fe-stamp p{ display:flex; justify-content:space-between; margin:0 14px; font-size:12px; line-height:32px; }
    .fe-stamp ol{ height:153px; margin:0 14px; padding:0; border-top:1px solid var(--line); overflow:hidden; list-style:none; }
    .fe-stamp li{ height:51px; border-bottom:1px solid var(--line); }
    .fe-stamp b{ display:inline-block; margin-left:var(--shift); color:var(--ink); font:600 50px/55px Oswald, "Arial Narrow", "Yu Gothic UI", sans-serif; letter-spacing:-.01em; rotate:var(--lean); transform-origin:30% 50%; }

    .fe-stamp footer{ display:flex; align-items:center; gap:4px; height:45px; padding:0 14px 0 6px; }
    .fe-stamp button{ height:44px; padding:0 8px; border:0; background:none; font-size:13px; font-weight:700; cursor:pointer; }
    .fe-stamp .press{ color:var(--ink); }
    .fe-stamp button:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    /* インクの残り */
    .fe-stamp footer i{ flex:1; height:3px; margin-left:8px; background:linear-gradient(var(--ink) 0 0) 0 0 / calc(var(--left, 1) * 100%) 100% no-repeat, var(--line); transition:background-size .4s cubic-bezier(.2,.7,.1,1); }`,
  js:(root) => {
    const list = root.querySelector('ol'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, timers = [];
    const day = new Date(2027, 0, 9);
    let ink = 1, count = 0;

    const press = () => {
      count++;
      day.setDate(day.getDate() + 14);
      const id = 'fe-stamp-' + count, row = document.createElement('li');
      // ここが主役：大きなむらと細かい粒を混ぜ、しきい値より濃い所だけ、インクを抜く。ink が減るほど、しきい値が下がる
      row.innerHTML =
        '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="' + id + '" x="-5%" y="0" width="110%" height="100%" color-interpolation-filters="sRGB">' +
          '<feTurbulence type="fractalNoise" baseFrequency=".03 .05" numOctaves="2" seed="' + count * 7 + '" result="blot"/>' +
          '<feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="' + count * 3 + '" result="grit"/>' +
          '<feComposite in="blot" in2="grit" operator="arithmetic" k2=".5" k3=".5"/>' +
          '<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -14 0 0 0 ' + 14 * (.43 + .23 * ink) + '" result="touch"/>' +
          '<feDisplacementMap in="SourceGraphic" in2="grit" scale="3" xChannelSelector="R" yChannelSelector="G"/>' +
          '<feComposite in2="touch" operator="in"/>' +
        '</filter></svg>' +
        '<b style="filter:url(#' + id + '); --lean:' + (Math.sin(count * 5) * 2.2).toFixed(1) + 'deg; --shift:' + Math.round(20 + Math.sin(count * 3) * 16) + 'px">' +
        String(day.getFullYear()).slice(2) + '. ' + (day.getMonth() + 1) + '. ' + day.getDate() + '</b>';
      list.append(row);
      ink = Math.max(0, ink - .3);
      root.style.setProperty('--left', ink);
      if (!calm) row.querySelector('b').animate([{ opacity:0, scale:1.16 }, { opacity:1, scale:.985, offset:.55 }, { opacity:1, scale:1 }], { duration:260, easing:'cubic-bezier(.5,0,.8,.4)' });
      // 4行目からは、いちばん上の行を送り出す
      if (list.children.length > 3){
        list.firstElementChild.remove();
        if (!calm) [...list.children].slice(0, 2).forEach((x) => x.animate({ transform:['translateY(51px)', 'none'] }, { duration:300, easing:'cubic-bezier(.2,.7,.1,1)' }));
      }
    };
    root.querySelector('.press').addEventListener('click', press);
    root.querySelector('.ink').addEventListener('click', () => { ink = 1; root.style.setProperty('--left', 1); });

    // 開いた時に、3回押して見せる
    press();
    [700, 1300].forEach((ms) => calm ? press() : timers.push(setTimeout(press, ms)));
    return () => timers.forEach(clearTimeout);
  },
}),

/* ---------- 6. 筆で出てくる絵 ---------- */
WD.item({
  cls:'fe-brush', name:'筆でぬった所から、絵が出てくる', en:'brush reveal (SVG mask + stroke-dashoffset)', tags:['mask','写真の出し方'], hint:'下のボタンを押す',
  desc:'写真に太い線の形の<b>窓（mask）</b>をかけ、その線を筆のように端から描いていく。線の通った所だけ写真が見え、ふちには筆のかすれが残る。写真を、手仕事のような始まり方で見せたい時に。',
  prompt:'植物園のダリア展のトップで、写真が、4本の太い筆の線で塗ったように現れるようにして。SVGの mask に太さ66pxの線を4本置き、stroke-dashoffset を1から0へ。左右交互に0.5秒ずつ、0.3秒の時間差で描く。feTurbulence と feDisplacementMap で、筆のかすれも付ける。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@400&display=swap&text=%E3%83%80%E3%83%AA%E3%82%A2">`,
  html:`
    <svg class="photo" viewBox="0 0 240 230" preserveAspectRatio="xMidYMid slice" role="img" aria-label="幾重にも重なる、ダリアの花びら">
      <filter id="fe-brush-dry" filterUnits="userSpaceOnUse" x="-20" y="-20" width="290" height="270">
        <!-- 横に長い模様でずらすと、線のふちが筆の毛のようにほどける -->
        <feTurbulence type="fractalNoise" baseFrequency=".008 .16" numOctaves="3" seed="5" result="hair"/>
        <feDisplacementMap in="SourceGraphic" in2="hair" scale="44" xChannelSelector="R" yChannelSelector="B" result="line"/>
        <feColorMatrix in="hair" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 14 0 0 -4.4"/>
        <feComposite in="line" operator="in"/>
      </filter>
      <mask id="fe-brush-mask" maskUnits="userSpaceOnUse" x="-20" y="-20" width="290" height="270">
        <g class="strokes" filter="url(#fe-brush-dry)">
          <path pathLength="1" d="M36 34c70-10 140 8 224-4"/>
          <path pathLength="1" d="M260 88C180 100 100 78 24 92"/>
          <path pathLength="1" d="M40 146c70-12 150 8 220-6"/>
          <path pathLength="1" d="M150 198c-30 4-60-4-100 4"/>
        </g>
      </mask>
      <image width="240" height="230" preserveAspectRatio="xMidYMid slice" mask="url(#fe-brush-mask)"/>
    </svg>
    <h5>ダリア</h5>
    <p>植物園　秋の展示<br>9月18日（土）から</p>
    <button type="button">塗り直す</button>`,
  css:`
    .fe-brush{ --ground:#f1ebe9; --ink:#3a1420; background:var(--ground); color:var(--ink); }
    .fe-brush .photo{ position:absolute; inset:0 0 0 72px; width:calc(100% - 72px); height:100%; }

    /* ここが主役：窓の中の太い線を、端から端まで描く */
    .fe-brush .strokes path{ fill:none; stroke:#fff; stroke-width:66; stroke-dasharray:1; animation:fe-brush-draw .5s cubic-bezier(.5,.1,.4,1) both; }
    @keyframes fe-brush-draw{ from{ stroke-dashoffset:1; } to{ stroke-dashoffset:0; } }
    .fe-brush .strokes path:nth-child(1){ animation-delay:.2s; }
    .fe-brush .strokes path:nth-child(2){ animation-delay:.5s; }
    .fe-brush .strokes path:nth-child(3){ animation-delay:.8s; }
    .fe-brush .strokes path:nth-child(4){ animation-delay:1.1s; }

    .fe-brush h5{ position:absolute; left:14px; top:14px; margin:0; font:400 46px/1 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.06em; writing-mode:vertical-rl; }
    .fe-brush p{ position:absolute; right:0; bottom:0; margin:0; padding:8px 12px 8px 14px; background:var(--ground); font-size:12px; line-height:1.6; }
    .fe-brush button{ position:absolute; left:8px; bottom:4px; min-height:44px; padding:0 6px; border:0; background:none; font-size:13px; font-weight:700; text-decoration:underline; text-underline-offset:5px; cursor:pointer; }
    .fe-brush button:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fe-brush .strokes path{ animation:none; } .fe-brush button{ display:none; } }`,
  js:(root) => {
    // 動きをはじめからやり直す
    root.querySelector('button').addEventListener('click', () => root.querySelectorAll('.strokes path').forEach((p) => p.getAnimations().forEach((a) => { a.currentTime = 0; a.play(); })));

    // 絵：自分のサイトでは、ここを消して <image href="写真.jpg"> にする。花びらを外から内へ、少しずつ回して重ねている
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = 720; c.height = 690;
    g.scale(3, 3); g.fillStyle = '#2b0713'; g.fillRect(0, 0, 240, 230); g.translate(150, 104);
    for (let i = 0; i < 190; i++){
      const t = i / 190, size = 190 * (1 - t) ** .8 + 5, w = size * (.42 + .1 * Math.sin(i * 7.3)), f = g.createRadialGradient(-size * .3, 0, size * .05, 0, 0, size * .8);
      f.addColorStop(0, 'rgb(' + [74 + 60 * t, 8 + 20 * t, 26 + 10 * t] + ')');
      f.addColorStop(.7, 'rgb(' + [176 + 40 * t, 34 + 60 * t, 48 + 30 * t] + ')');
      f.addColorStop(1, 'rgb(' + [236, 130 + 40 * t, 112 + 30 * t] + ')');
      g.save(); g.rotate(i * 2.39996 + Math.sin(i * 3.1) * .12); g.translate(size * .36, 0);
      g.shadowColor = 'rgba(30,2,12,.6)'; g.shadowBlur = 20; g.shadowOffsetX = -6;
      g.beginPath(); g.moveTo(-size * .4, 0); g.bezierCurveTo(-size * .1, -w * .9, size * .5, -w * .7, size * .68, 0); g.bezierCurveTo(size * .5, w * .7, -size * .1, w * .9, -size * .4, 0);
      g.fillStyle = f; g.fill(); g.restore();
    }
    root.querySelector('image').setAttribute('href', c.toDataURL('image/jpeg', .9));
  },
}),
] });

WD.add('svg', { title:'図・印・しくみを、SVGで組む', note:'SVGの絵は、線や字の1つずつが、色を替えたり押したりできる部品です。図を1枚の画像にしないで、触れる物・使い回せる物にします。', items:[

/* ---------- 7. 曲線に沿う文字 ---------- */
WD.item({
  cls:'fe-river', name:'曲線に沿って並ぶ文字', en:'text on a path (SVG textPath)', tags:['SVG','文字'], hint:'つまみで曲げる',
  desc:'見えない曲線を1本引いて、<b>その上に文字を並べる</b>。線を曲げれば、文字も1字ずつ向きを変えて付いてくる。催しの題字、丸い印のふち、地図の川や道の名前に。画像とちがい、字は選んで写せる。',
  prompt:'川の芸術祭のトップで、題の「川に沿って、歩く。」と小さい文10行を、同じ川の形に沿って並べて。SVGの textPath を使い、真ん中の線から上下へ16pxずつずらした道を、JavaScriptで作る。開いた時は、まっすぐな行が1.4秒で川の形に曲がる。曲がり方はつまみで変えられるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@500&display=swap&text=%E5%B7%9D%E3%81%AB%E6%B2%BF%E3%81%A3%E3%81%A6%E3%80%81%E6%AD%A9%E3%81%8F%E3%80%82">`,
  html:`
    <svg class="river"></svg><i class="bend"></i>
    <p>川の芸術祭　5月1日（土）—3日（月）</p>
    <label>川の曲がり<input type="range" min="0" max="100" value="70"></label>`,
  css:`
    .fe-river{ --ground:#20352d; --water:#cbdccf; background:var(--ground); color:var(--water); }
    .fe-river .river{ position:absolute; inset:0 0 66px; width:100%; height:calc(100% - 66px); }
    .fe-river path{ fill:none; }
    .fe-river .bend{ position:absolute; width:70px; height:1px; visibility:hidden; }   /* 見えない棒。幅が、曲がりの強さ（0〜100） */
    .fe-river text{ fill:var(--water); font-size:12px; letter-spacing:.06em; }
    .fe-river .title{ fill:#fff; font:500 clamp(29px, 10cqi, 48px)/1 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.02em; }

    .fe-river p{ position:absolute; left:14px; bottom:42px; margin:0; font-size:12px; line-height:20px; white-space:nowrap; }
    .fe-river label{ position:absolute; inset:auto 14px 0; display:flex; align-items:center; gap:14px; height:44px; font-size:12px; }
    .fe-river input{ appearance:none; flex:1; min-width:0; height:44px; margin:0; background:linear-gradient(var(--water) 0 0) center / 100% 1px no-repeat; cursor:pointer; }
    .fe-river input::-webkit-slider-thumb{ appearance:none; width:16px; height:16px; border-radius:50%; background:#fff; }
    .fe-river input::-moz-range-thumb{ width:16px; height:16px; border:0; border-radius:50%; background:#fff; }
    .fe-river input:focus-visible{ outline:2px solid #fff; outline-offset:-6px; }`,
  js:(root) => {
    const svg = root.querySelector('svg'), range = root.querySelector('input'), bar = root.querySelector('.bend');
    const lines = ['上の橋から河口まで、十二の作品をめぐる。', '柳の土手で、靴をぬいで休む。', '水車の跡に、音だけの部屋がある。', '石の上に、夜だけ見える詩を置いた。', '中州の舞台は、潮が引くと現れる。'];

    // ここが主役：道（path）を書き、文字（textPath）に、その道の名前をわたす
    let html = '<path id="fe-river-0"/><text class="title" text-anchor="middle"><textPath href="#fe-river-0" startOffset="50%">川に沿って、歩く。</textPath></text>';
    for (let i = 1; i <= 10; i++){
      const text = [0, 2, 4, 1].map((k) => lines[(i + k) % 5]).join('');
      html += '<path id="fe-river-' + i + '"/><text opacity="' + (1 - Math.ceil(i / 2) * .13) + '" aria-hidden="' + (i > 5) + '"><textPath href="#fe-river-' + i + '" startOffset="' + (i * 37 % 60) + '">' + text + '</textPath></text>';
    }
    svg.innerHTML = html;
    const paths = [...svg.querySelectorAll('path')];

    // i 番目の行の道。bend は曲がりの強さ（0〜1）。真ん中の線から、上下へ gap だけずらす
    const line = (i, bend) => {
      const w = svg.clientWidth, h = svg.clientHeight, big = parseFloat(getComputedStyle(svg.querySelector('.title')).fontSize);
      const y = (x) => h / 2 + Math.sin(x / w * 5.6 + .5) * h * .3 * bend;
      const side = i % 2 ? -1 : 1, step = Math.ceil(i / 2);
      const gap = i ? side * (step - 1) * 16 + (side < 0 ? -big * .66 : big * .84) : big * .33;
      let d = '';
      for (let x = -60; x <= w + 60; x += 6){
        const slope = (y(x + 1) - y(x - 1)) / 2;   // 急な所ほど広くずらすと、行と行の間が同じ広さに見える
        d += (d ? 'L' : 'M') + x + ' ' + (y(x) + gap * Math.hypot(1, slope)).toFixed(1);
      }
      return d;
    };
    // 棒の幅か、絵の大きさが変わるたびに、道を書き直す（文字は、書き直した道に並び直す）
    const size = new ResizeObserver(() => {
      const bend = bar.getBoundingClientRect().width;
      range.value = bend;
      paths.forEach((path, i) => path.setAttribute('d', line(i, bend / 100)));
    });
    size.observe(svg);
    size.observe(bar);

    // 開いた時に1回だけ、まっすぐな行が川の形に曲がる
    const intro = matchMedia('(prefers-reduced-motion:reduce)').matches ? null
      : bar.animate({ width:['0px', '70px'] }, { duration:1400, delay:400, fill:'backwards', easing:'cubic-bezier(.65,0,.35,1)' });
    // つまみにさわったら、開いた時の動きはすぐやめて、手に合わせる
    const follow = () => { bar.style.width = range.value + 'px'; intro?.cancel(); };
    ['pointerdown', 'keydown', 'input'].forEach((type) => range.addEventListener(type, follow));
    return () => size.disconnect();
  },
}),

/* ---------- 8. 押すと説明が出る図 ---------- */
WD.item({
  cls:'fe-parts', name:'押すと説明が出る図', en:'interactive diagram (clickable SVG parts)', tags:['SVG','図解'], hint:'部品を押す',
  desc:'図の<b>部品の1つずつを、押せるようにする</b>。選んだ部品だけ色が付いて持ち上がり、名前と説明が出る。文で「首軸の…」と言うより、ずっと早い。修理の受付、製品のしくみ、体や建物の案内に。',
  prompt:'万年筆の修理のページで、分解図を細い線のSVGで描いて。部品はペン先・ペン芯・首軸・吸入器・胴軸の5つ。押すと、その部品だけ朱色になって少し上がり、引き出し線の先に、名前・役目・修理代が出る。部品の選びは radio で作り、Tab と矢印キーでも回れるように。開いた時は、組んだ形から0.9秒で左右にほどける。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@500&display=swap&text=%E3%83%9A%E3%83%B3%E5%85%88%E5%85%A5%E5%90%B8%E5%99%A8%E8%83%B4%E8%8A%AF%E8%BB%B8%E9%A6%96">`,
  html:`
    <div class="say" aria-live="polite"><h5></h5><p></p><span></span></div>
    <i class="lead"></i>
    <fieldset>
      <legend>万年筆の部品</legend>
      <svg viewBox="0 -18 280 36" aria-hidden="true">
      <g class="pen" transform="scale(1 1.4)">
        <g class="feed"><path class="body" d="M49 0C53-1.6 56-2.4 58-2.6L68-6.3H80V-4H90V4H80V6.3H68L58 2.6C56 2.4 53 1.6 49 0z"/><path d="M58 -2.6V2.6M60 -3.4V3.4M62 -4.1V4.1M64 -4.8V4.8M66 -5.6V5.6M68 -6.3V6.3M70 -6.3V6.3M72 -6.3V6.3M74 -6.3V6.3M76 -6.3V6.3M78 -6.3V6.3M50 0H57M82 -1.4H89M82 1.4H89M82 2.7H89"/></g>
        <g class="pump"><path class="body" d="M146-4.4H150V-6.2H178V-7H184V-4.8H198Q200-4.8 200-3V3Q200 4.8 198 4.8H184V7H178V6.2H150V4.4H146z"/><path d="M150 -4.4V4.4M178 -6.2V6.2M184 -4.8V4.8M164 -6.2V6.2M167 -6.2V6.2M168.5-2L167.7 2M170.3-2L169.5 2M172.1-2L171.3 2M173.9-2L173.1 2M175.7-2L174.9 2M177.5-2L176.7 2M167 -2H178M167 2H178M186 -3H199M186 -1.5H199M186 0H199M186 1.5H199M186 3H199M152 4.8H163M152 3.6H163"/></g>
        <g class="nib"><path class="body" d="M3 0C12-2 18-9 26-9.5C33-9.6 34-7 42-6.6V6.6C34 7 33 9.6 26 9.5C18 9 12 2 3 0z"/><path d="M3 0H23M26.6 0a1.9 1.9 0 1 1-3.8 0a1.9 1.9 0 1 1 3.8 0zM12-1.4C19-4 23-6.6 28-6.6S35-4.6 42-4.4M12 1.4C19 4 23 6.6 28 6.6S35 4.6 42 4.4M31 0H38M32 -1.8H37M32 1.8H37"/></g>
        <g class="grip"><path class="body" d="M98-8.4Q99.5-9.6 101-9.4Q110-7.8 122-10.2V-8.4H136V8.4H122V10.2Q110 7.8 101 9.4Q99.5 9.6 98 8.4z"/><path d="M101 -9.4V9.4M122 -8.4V8.4M125-8.4L124 8.4M127.2-8.4L126.2 8.4M129.4-8.4L128.4 8.4M131.6-8.4L130.6 8.4M133.8-8.4L132.8 8.4M136-8.4L135 8.4M102 3.6H121M102 5.4H121M103 6.8H120M105 7.8H118"/></g>
        <g class="tube"><path class="body" d="M206-10.6H210V-12.2L268-9.4Q277-8.4 278 0Q277 8.4 268 9.4L210 12.2V10.6H206z"/><path d="M210 -10.6V10.6M214 -12V12M216 -11.9V11.9M212 4.1L269.3 3.1M212 6.1L268 4.6M212 7.6L267 5.7M212 8.8L266.2 6.6M212 9.8L265.6 7.4M212 10.6L265 8M212 11.3L264.6 8.6"/></g>
      </g></svg>
      <label style="--w:49"><input type="radio" name="fe-parts" value="nib" checked aria-label="ペン先"></label>
      <label style="--w:49"><input type="radio" name="fe-parts" value="feed" aria-label="ペン芯"></label>
      <label style="--w:49"><input type="radio" name="fe-parts" value="grip" aria-label="首軸"></label>
      <label style="--w:58"><input type="radio" name="fe-parts" value="pump" aria-label="吸入器"></label>
      <label style="--w:74"><input type="radio" name="fe-parts" value="tube" aria-label="胴軸"></label>
    </fieldset>
    <small>万年筆の修理室　部品ごとの修理代</small>`,
  css:`
    .fe-parts{ --ground:#ebe9e6; --ink:#25282d; --pick:#c03f17; background:var(--ground); color:var(--ink); }
    .fe-parts .say{ position:absolute; left:14px; right:14px; top:12px; display:grid; grid-template-columns:1fr auto; align-items:baseline; }
    .fe-parts h5{ margin:0; font:500 36px/1.2 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; }
    .fe-parts p{ grid-row:2; grid-column:1 / 3; margin:4px 0 0; font-size:13px; line-height:1.6; }
    .fe-parts .say span{ font-size:12px; font-variant-numeric:tabular-nums; }
    /* 説明から部品へ下りる、引き出し線 */
    .fe-parts .lead{ position:absolute; left:14px; top:92px; width:1px; height:30px; background:var(--pick); translate:var(--x, 22px) 0; transition:translate .45s cubic-bezier(.2,.7,.1,1); }

    .fe-parts fieldset{ position:absolute; inset:auto 14px 34px; display:flex; min-width:0; margin:0; padding:0; border:0; }
    .fe-parts legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-parts svg{ position:absolute; left:0; top:50%; width:100%; overflow:visible; translate:0 -50%; pointer-events:none; }
    .fe-parts label{ flex:var(--w); height:72px; cursor:pointer; }
    .fe-parts label input{ appearance:none; display:block; width:100%; height:100%; margin:0; cursor:pointer; }
    .fe-parts input:focus-visible{ outline:2px solid var(--ink); outline-offset:-2px; }

    .fe-parts small{ position:absolute; left:14px; bottom:10px; font-size:12px; line-height:1.4; white-space:nowrap; }

    /* ここが主役：1つの部品＝1つの <g>。選んだ物だけ、線の色を替えて持ち上げる */
    .fe-parts .pen g{ stroke:var(--ink); transition:translate .45s cubic-bezier(.2,.7,.1,1), stroke .2s; animation:fe-parts-open .9s cubic-bezier(.65,0,.35,1) .35s backwards; }
    .fe-parts .pen g.on{ stroke:var(--pick); translate:0 -7px; }
    .fe-parts path{ fill:none; stroke-width:1; stroke-linecap:round; stroke-linejoin:round; vector-effect:non-scaling-stroke; }
    .fe-parts path:not(.body){ stroke-width:.7; }
    .fe-parts .body{ fill:var(--ground); }

    /* 組んだ形から、左右へほどく */
    @keyframes fe-parts-open{ from{ transform:translateX(var(--shut)); } }
    .fe-parts .nib{ --shut:0; } .fe-parts .feed{ --shut:-38px; } .fe-parts .grip{ --shut:-58px; } .fe-parts .pump{ --shut:-118px; } .fe-parts .tube{ --shut:-132px; }
    @media (prefers-reduced-motion:reduce){ .fe-parts *{ transition:none !important; animation:none !important; } }`,
  js:(root) => {
    const parts = {
      nib:['ペン先', '字の太さを決める、紙にふれる所。', '曲がり直し　4,400円'],
      feed:['ペン芯', 'ためたインクを、少しずつ先へ送る。', '洗い　2,200円'],
      grip:['首軸', '指でつまむ所。先の2つを支える。', 'ひび直し　5,500円'],
      pump:['吸入器', 'つまみを回して、インクを吸い上げる。', '取りかえ　1,650円'],
      tube:['胴軸', '吸入器をおさめる、いちばん長い筒。', 'みがき直し　2,750円'],
    };
    const pick = () => {
      const input = root.querySelector('input:checked'), box = input.getBoundingClientRect(), left = root.querySelector('fieldset').getBoundingClientRect().left;
      ['h5', 'p', '.say span'].forEach((k, i) => { root.querySelector(k).textContent = parts[input.value][i]; });
      root.querySelectorAll('.pen g').forEach((g) => g.classList.toggle('on', g.classList.contains(input.value)));
      root.style.setProperty('--x', box.left + box.width / 2 - left + 'px');
    };
    root.addEventListener('change', pick);
    const size = new ResizeObserver(pick);   // 幅が変わったら、引き出し線の位置を合わせ直す
    size.observe(root);
    return () => size.disconnect();
  },
}),

/* ---------- 9. アイソメトリック ---------- */
WD.item({
  cls:'fe-iso', name:'ななめ上から見た立体の絵（アイソメトリック）', en:'isometric illustration (SVG symbol + use)', tags:['SVG','図解'], hint:'階を選ぶ',
  desc:'遠くの物も小さくしない、<b>建築の図のような立体の描き方</b>。1階ぶんの絵を1つ描き、<code>&lt;use&gt;</code> で同じ絵を積めば建物になる。どの階も同じ形なので、数や色を後から替えられる。館内の案内、製品の中身、しくみの説明に。',
  prompt:'図書館の館内案内で、6階建ての建物を、ななめ上から見た細い線の図（アイソメトリック）で描いて。1階ぶんの床・間取り・ガラスを symbol に1回だけ描き、use で16pxずつ上へ6つ積む。階を選ぶと、それより上が0.6秒で持ち上がり、選んだ階だけ明るい色になって、大きな階の数字と部屋の名前が出る。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300&display=swap&text=123456">`,
  html:`
    <svg class="house" viewBox="-12 -34 176 226" role="img" aria-label="6階建ての図書館を、ななめ上から見た図">
      <!-- 1階ぶんの絵。描くのは、この1回だけ -->
      <symbol id="fe-iso-floor" overflow="visible">
        <path class="fe-iso-line fe-iso-slab" d="M66 0L138.7 42L86.8 72L14 30zM138.7 42L86.8 72L14 30L14 32.4L86.8 74.4L138.7 44.4zM86.8 72L86.8 74.4"/>
        <path class="fe-iso-line fe-iso-thin" d="M67.7 7L93.7 22L81.6 29L55.6 14zM71.2 9L59.1 16M74.3 10.8L62.2 17.8M77.4 12.6L65.3 19.6M80.5 14.4L68.4 21.4M83.7 16.2L71.5 23.2M86.8 18L74.7 25M89.9 19.8L77.8 26.8M65.1 12.5L87.7 25.5M40 15L64.3 29M74.7 35L85.1 41M111 26L95.4 35M86.8 40L85.1 41M111 34L119.7 39L114.5 42L105.8 37zM100.6 40L109.3 45L104.1 48L95.4 43zM40 25L48.7 30L43.5 33L34.8 28zM53.9 33L62.5 38L57.3 41L48.7 36zM69.5 42L78.1 47L72.9 50L64.3 45zM85.1 51L93.7 56L88.5 59L79.9 54zM66 0L66 -17M66 -17L138.7 25M66 -17L14 13"/>
        <path class="fe-iso-line fe-iso-glass" d="M138.7 42L86.8 72L86.8 55L138.7 25zM86.8 72L14 30L14 13L86.8 55z"/>
        <path class="fe-iso-line fe-iso-thin" d="M138.7 42L138.7 25M134.4 44.5L134.4 27.5M130.1 47L130.1 30M125.8 49.5L125.8 32.5M121.4 52L121.4 35M117.1 54.5L117.1 37.5M112.8 57L112.8 40M108.4 59.5L108.4 42.5M104.1 62L104.1 45M99.8 64.5L99.8 47.5M95.4 67L95.4 50M91.1 69.5L91.1 52.5M86.8 72L86.8 55M14 30L14 13M19.2 33L19.2 16M24.4 36L24.4 19M29.6 39L29.6 22M34.8 42L34.8 25M40 45L40 28M45.2 48L45.2 31M50.4 51L50.4 34M55.6 54L55.6 37M60.8 57L60.8 40M66 60L66 43M71.2 63L71.2 46M76.4 66L76.4 49M81.6 69L81.6 52M138.7 36.9L86.8 66.9M86.8 66.9L14 24.9"/>
      </symbol>
      <path class="fe-iso-line fe-iso-thin" transform="translate(0 100)" d="M133.5 47L86.8 74M134.7 48.6L88.7 75.1M135.8 50.1L90.6 76.2M136.9 51.6L92.5 77.3M138.1 53.2L94.4 78.4M139.2 54.8L96.3 79.5M140.3 56.3L98.2 80.6M141.4 57.9L100.1 81.7M142.6 59.4L102 82.8M143.7 61L103.9 83.9M144.8 62.5L105.8 85M145.9 64L107.7 86.1M147.1 65.6L109.6 87.2M148.2 67.2L111.6 88.3M149.3 68.7L113.5 89.4M150.4 70.2L115.4 90.5"/>
      <g class="floors"></g>
    </svg>
    <div class="say" aria-live="polite"><b></b><p></p></div>
    <fieldset><legend>階</legend></fieldset>`,
  css:`
    .fe-iso{ --brick:#a4442d; --cream:#fbeee3; background:var(--brick); color:var(--cream); }
    .fe-iso .house{ position:absolute; left:0; top:0; width:178px; height:230px; }

    /* ここが主役：use は同じ絵を置くだけ。色は CSS変数で、置いた所ごとに替えられる */
    .fe-iso .floor{ --fill:var(--brick); --line:var(--cream); cursor:pointer; transition:translate .6s cubic-bezier(.65,0,.35,1); animation:fe-iso-pile .5s cubic-bezier(.2,.7,.1,1) calc(var(--i) * 90ms) backwards; }
    .fe-iso .floor.on{ --fill:var(--cream); --line:var(--brick); }
    .fe-iso .floor.up{ translate:0 -30px; }
    @keyframes fe-iso-pile{ from{ opacity:0; transform:translateY(-26px); } }

    /* use の中の絵には「.fe-iso path」のような、親をたどる書き方は届かない。1つの名前だけで指す */
    .fe-iso-line{ fill:none; stroke:var(--line, var(--cream)); stroke-width:.8; stroke-linejoin:round; vector-effect:non-scaling-stroke; }
    .fe-iso-thin{ stroke-width:.5; }
    .fe-iso-slab{ fill:var(--fill); }
    .fe-iso-glass{ fill:var(--fill); fill-opacity:.45; }

    .fe-iso .say{ position:absolute; left:min(182px, 62%); top:10px; }
    .fe-iso .say b{ display:block; font:300 112px/1 Jost, "Century Gothic", "Yu Gothic UI", sans-serif; letter-spacing:-.05em; }
    .fe-iso .say p{ margin:2px 0 0 4px; font-size:13px; line-height:1.6; white-space:nowrap; }
    .fe-iso fieldset{ position:absolute; left:calc(min(182px, 62%) - 4px); right:8px; bottom:6px; display:grid; grid-template-columns:repeat(3, 1fr); min-width:0; max-width:170px; margin:0; padding:0; border:0; }
    .fe-iso legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-iso label{ position:relative; display:grid; place-items:center start; padding-left:8px; height:38px; font-size:13px; cursor:pointer; }
    .fe-iso input{ appearance:none; position:absolute; inset:0; margin:0; cursor:pointer; }
    .fe-iso label:has(:checked) span{ border-bottom:1px solid; }
    .fe-iso input:focus-visible{ outline:2px solid var(--cream); outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .fe-iso *{ transition:none !important; animation:none !important; } }`,
  js:(root) => {
    const rooms = ['受付・喫茶', '雑誌・新聞', '小説・詩', '学習室', '音の資料', '眺めのいい席'];
    const NS = 'http://www.w3.org/2000/svg', box = root.querySelector('.floors'), list = root.querySelector('fieldset');
    // 同じ絵を、16ずつ上へずらして積む（下の階から順に）
    const floors = rooms.map((name, i) => {
      const g = document.createElementNS(NS, 'g'), use = document.createElementNS(NS, 'use');
      use.setAttribute('href', '#fe-iso-floor');
      use.setAttribute('y', 100 - i * 16);
      g.setAttribute('class', 'floor');
      g.style.setProperty('--i', i);
      g.append(use);
      box.append(g);
      list.insertAdjacentHTML('beforeend', '<label><input type="radio" name="fe-iso" value="' + (i + 1) + '" aria-label="' + (i + 1) + '階　' + name + '"><span>' + (i + 1) + '階</span></label>');
      g.addEventListener('click', () => pick(i));
      return g;
    });
    const pick = (n) => {
      root.querySelectorAll('input')[n].checked = true;
      floors.forEach((g, i) => { g.classList.toggle('on', i === n); g.classList.toggle('up', i > n); });
      root.querySelector('.say b').textContent = n + 1;
      root.querySelector('.say p').textContent = rooms[n];
    };
    list.addEventListener('change', (e) => { clearTimeout(first); pick(e.target.value - 1); });

    // 開いた時は、積み上がってから3階を開いて見せる
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    pick(5);
    const first = setTimeout(() => pick(2), calm ? 0 : 1200);
    return () => clearTimeout(first);
  },
}),

/* ---------- 10. 流れる点線 ---------- */
WD.item({
  cls:'fe-wire', name:'流れる点線で、つながりを見せる', en:'animated connector lines (stroke-dashoffset)', tags:['SVG','図解'], hint:'左の3つを選ぶ',
  desc:'名前と名前を細い線で結び、その上に<b>小さな点を流して、向きを見せる</b>。矢印を並べるより静かで、いま動いている道が一目で分かる。サービスのつながり、注文から届くまで、機械の配線の図に。',
  prompt:'オーディオの説明ページで、レコード・ラジオ・テープから、アンプを通って左右のスピーカーへ行く音の道を見せて。名前は字だけで置き、SVGの細い線を5本ずつの束にして結ぶ。選んだ道だけ、だいだい色の小さな点が左から右へ流れ続ける。選び直すと、0.9秒で左から点が満ちていく。幅が変わったら、線を引き直して。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=M+PLUS+1p:wght@100&display=swap&text=%E5%A2%97%E5%B9%85%E5%B7%A6%E5%8F%B3">`,
  html:`
    <svg class="rest" aria-hidden="true"></svg>
    <svg class="live" aria-hidden="true"></svg>
    <fieldset>
      <legend>音のもと</legend>
      <label><input type="radio" name="fe-wire" value="レコード" checked><span>レコード</span></label>
      <label><input type="radio" name="fe-wire" value="ラジオ"><span>ラジオ</span></label>
      <label><input type="radio" name="fe-wire" value="テープ"><span>テープ</span></label>
    </fieldset>
    <b class="amp">増<br>幅</b>
    <b class="out">左</b>
    <b class="out">右</b>
    <p aria-live="polite"></p>`,
  css:`
    .fe-wire{ --ground:#2c212b; --ink:#eadfe0; --signal:#f5a77f; background:var(--ground); color:var(--ink); }
    .fe-wire svg{ position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
    .fe-wire path{ fill:none; }
    .fe-wire .rest path{ stroke:var(--ink); stroke-width:.6; opacity:.38; }

    /* ここが主役：長さ0の点線＋丸い端＝小さな点。点線の始まりをずらし続けると、流れて見える */
    .fe-wire .live path{ stroke:var(--signal); stroke-width:2.4; stroke-linecap:round; stroke-dasharray:0 9; animation:fe-wire-flow 1.2s linear infinite; }
    @keyframes fe-wire-flow{ to{ stroke-dashoffset:-45; } }   /* 点の間かく（9）の倍数にすると、つぎ目が出ない */

    .fe-wire b{ position:absolute; font:100 58px/1 "M PLUS 1p", "Yu Gothic UI", "Hiragino Sans", sans-serif; }
    .fe-wire .amp{ left:52%; top:24px; line-height:1.24; translate:-50% 0; }
    .fe-wire .out{ right:14px; top:39px; font-size:42px; }
    .fe-wire .out ~ .out{ top:111px; }

    .fe-wire fieldset{ position:absolute; left:14px; top:21px; min-width:0; margin:0; padding:0; border:0; }
    .fe-wire legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-wire label{ position:relative; display:flex; align-items:center; height:50px; font-size:13px; cursor:pointer; }
    .fe-wire input{ appearance:none; position:absolute; inset:2px -6px; width:auto; margin:0; cursor:pointer; }
    .fe-wire input:checked + span{ color:var(--signal); }
    .fe-wire input:focus-visible{ outline:2px solid var(--ink); }
    .fe-wire p{ position:absolute; left:14px; bottom:14px; margin:0; font-size:12px; line-height:1.5; white-space:nowrap; }
    @media (prefers-reduced-motion:reduce){ .fe-wire .live path{ animation:none; } }`,
  js:(root) => {
    const rest = root.querySelector('.rest'), live = root.querySelector('.live'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const inputs = [...root.querySelectorAll('input')], outs = [...root.querySelectorAll('.out')], amp = root.querySelector('.amp');
    let wires = [];

    // 字の置かれた所を測り、端から端へ、なめらかな線を引く
    const box = (el) => { const a = el.getBoundingClientRect(), b = root.getBoundingClientRect(); return { left:a.left - b.left, right:a.right - b.left, top:a.top - b.top, h:a.height }; };
    const curve = (x1, y1, x2, y2) => '<path d="M' + x1 + ' ' + y1 + 'C' + (x1 + x2) / 2 + ' ' + y1 + ' ' + (x1 + x2) / 2 + ' ' + y2 + ' ' + x2 + ' ' + y2 + '"/>';
    // 細い線を5本ずつの束にして、アンプの側だけ広げる（線は、音が進む向きに引く）
    const five = (line) => [0, 1, 2, 3, 4].map(line).join('');

    const draw = () => {
      const m = box(amp);
      wires = inputs.map((el, i) => {
        const a = box(el.parentNode);
        return five((k) => curve(a.right + 9, a.top + a.h / 2 + (k - 2) * 1.9, m.left - 5, m.top + m.h * (i + (k + .5) / 5) / 3));
      });
      wires.out = outs.map((el, i) => {
        const a = box(el);
        return five((k) => curve(m.right + 5, m.top + m.h * (i + (k + .5) / 5) / 2, a.left - 4, a.top + a.h / 2 + (k - 2) * 1.9));
      }).join('');
      rest.innerHTML = wires.join('') + wires.out;
      show();
    };
    const show = () => {
      const i = inputs.findIndex((el) => el.checked);
      live.innerHTML = wires[i] + wires.out;
      root.querySelector('p').textContent = inputs[i].value + 'の音を、アンプで大きくして、左右へ。';
    };
    const fill = () => calm || live.animate({ clipPath:['inset(0 100% 0 0)', 'inset(0)'] }, { duration:900, easing:'cubic-bezier(.65,0,.35,1)' });

    root.addEventListener('change', () => { show(); fill(); });
    const size = new ResizeObserver(draw);
    size.observe(root);
    size.observe(inputs[0].parentNode);   // 書体が後から入って字の幅が変わった時も、引き直す
    draw();
    fill();
    return () => size.disconnect();
  },
}),

/* ---------- 11. 1つの絵を色ちがいで ---------- */
WD.item({
  cls:'fe-dye', name:'1つの絵を、色ちがいで使い回す', en:'reusable SVG (symbol + use, inherited color)', tags:['SVG','配色'], hint:'下の葉を押す',
  desc:'絵は1回だけ描き、<code>&lt;use&gt;</code> で何枚でも置く。絵の中に色を書かないでおくと、<b>置いた所ごとに、CSSで色を決められる</b>。柄、アイコン、季節ごとの色替えに。形を直す時も、1か所で済む。',
  prompt:'手ぬぐいの柄のページで、いちょうの葉を、葉脈まで細い線で SVG の symbol に1枚だけ描いて。use で向きと大きさを変えて一面に散らし、色の組は「朝・夜・紅・墨」の4つ。symbol には色を書かず、use の fill と stroke を CSS変数で替える。選ぶと左から右へ順に染まる。選ぶボタンにも同じ葉を使う。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Antique&display=swap&text=%E3%81%84%E3%81%A1%E3%82%87%E3%81%86">`,
  html:`
    <svg class="cloth" role="img" aria-label="いちょうの葉を散らした柄">
      <symbol id="fe-dye-leaf" overflow="visible"><path class="fe-dye-shape"/><path class="fe-dye-vein"/></symbol>
    </svg>
    <h5>いちょう</h5>
    <p aria-live="polite"></p>
    <fieldset>
      <legend>色の組</legend>
      <label class="asa"><input type="radio" name="fe-dye" value="朝" checked aria-label="朝"><svg viewBox="-29 -28 58 58" aria-hidden="true"><use href="#fe-dye-leaf"/></svg></label>
      <label class="yoru"><input type="radio" name="fe-dye" value="夜" aria-label="夜"><svg viewBox="-29 -28 58 58" aria-hidden="true"><use href="#fe-dye-leaf"/></svg></label>
      <label class="beni"><input type="radio" name="fe-dye" value="紅" aria-label="紅"><svg viewBox="-29 -28 58 58" aria-hidden="true"><use href="#fe-dye-leaf"/></svg></label>
      <label class="sumi"><input type="radio" name="fe-dye" value="墨" aria-label="墨"><svg viewBox="-29 -28 58 58" aria-hidden="true"><use href="#fe-dye-leaf"/></svg></label>
    </fieldset>`,
  css:`
    /* 色の組。全体にも、ボタン1つずつにも、同じ組を使う */
    .fe-dye .asa,  .fe-dye:has([value="朝"]:checked){ --cloth:#d5dfe1; --ground:#bccbcf; --text:#1d353b; --a:#2d5a60; --b:#a87a1c; --c:#7d99a1; }
    .fe-dye .yoru, .fe-dye:has([value="夜"]:checked){ --cloth:#16323a; --ground:#0e252c; --text:#e6ddc4; --a:#d6ae45; --b:#e6ddc4; --c:#6f9a92; }
    .fe-dye .beni, .fe-dye:has([value="紅"]:checked){ --cloth:#5b1f2c; --ground:#451520; --text:#f3d9cd; --a:#e39680; --b:#f3d9cd; --c:#a94a55; }
    .fe-dye .sumi, .fe-dye:has([value="墨"]:checked){ --cloth:#d0cfcb; --ground:#b9b7b2; --text:#2a292c; --a:#38373a; --b:#a84a26; --c:#8d8a86; }

    .fe-dye{ background:var(--ground); color:var(--text); transition:background 1s, color .6s; }
    .fe-dye .cloth{ position:absolute; left:0; top:0; width:calc(100% - 82px); height:178px; background:var(--cloth); transition:background 1s; }

    /* ここが主役：絵（symbol）には色を書かない。置いた use の fill と stroke が、中の線へ受けつがれる */
    .fe-dye use{ fill:var(--a); stroke:var(--cloth); transition:fill .5s var(--d, 0s), stroke .5s var(--d, 0s); }
    .fe-dye use.line{ fill:var(--cloth); stroke:var(--b); }
    .fe-dye use.pale{ fill:var(--c); }
    .fe-dye-shape{ stroke-width:.8; stroke-linejoin:round; vector-effect:non-scaling-stroke; }
    .fe-dye-vein{ fill:none; stroke-width:.6; stroke-linecap:round; vector-effect:non-scaling-stroke; }

    .fe-dye h5{ position:absolute; right:22px; top:14px; margin:0; font:400 41px/1 "Zen Antique", "Hiragino Mincho ProN", "Yu Mincho", serif; writing-mode:vertical-rl; letter-spacing:-.06em; }
    .fe-dye p{ position:absolute; right:14px; bottom:14px; margin:0; font-size:12px; line-height:1.5; text-align:right; }
    .fe-dye fieldset{ position:absolute; left:8px; bottom:3px; display:flex; min-width:0; margin:0; padding:0; border:0; }
    .fe-dye legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-dye label{ position:relative; display:grid; place-items:center; width:46px; height:46px; cursor:pointer; }
    .fe-dye label svg{ width:34px; height:34px; border-radius:50%; background:var(--cloth); }
    .fe-dye label use{ stroke:var(--a); }   /* 小さい時は、葉脈を同じ色にして影の形だけ見せる */
    .fe-dye input{ appearance:none; position:absolute; inset:0; margin:0; border-radius:50%; cursor:pointer; }
    .fe-dye input:checked{ box-shadow:inset 0 0 0 1px var(--ring); }
    .fe-dye input:focus-visible{ outline:2px solid var(--ring); outline-offset:-1px; }
    .fe-dye fieldset{ --ring:var(--text); }
    @media (prefers-reduced-motion:reduce){ .fe-dye, .fe-dye .cloth, .fe-dye use{ transition:none; } }`,
  js:(root) => {
    const cloth = root.querySelector('.cloth'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    // 絵：いちょうの葉を1枚だけ描く。付け根から、向き a の先までの長さが reach
    const reach = (a) => 22 + 3 * Math.cos(a * 2) + .7 * Math.sin(a * 19) + .4 * Math.sin(a * 41) - 9 * Math.exp(-((a / .07) ** 2));
    const at = (a, r) => (Math.sin(a) * r).toFixed(1) + ' ' + (4 - Math.cos(a) * r).toFixed(1);
    const wide = 1.32;
    let edge = '', vein = '';
    for (let a = -wide; a <= wide; a += .03) edge += 'L' + at(a, reach(a));
    for (let i = 0; i <= 44; i++){
      const a = (i / 22 - 1) * wide * .97, r = reach(a) - 1.2;
      // 1本おきに、とちゅうから枝分かれさせる
      vein += i % 2 ? 'M' + at(a * .93, r * .5) + 'L' + at(a, r) : 'M' + at(a * .6, 1.5) + 'Q' + at(a * .86, r * .4) + ' ' + at(a, r);
    }
    root.querySelector('.fe-dye-shape').setAttribute('d', 'M-.7 4Q-9 3 ' + at(-wide, reach(-wide)) + edge + 'Q9 3 .7 4Q1 12 4.6 19L3.4 19.6Q-.6 12 -.7 4z');
    root.querySelector('.fe-dye-vein').setAttribute('d', vein);

    // 同じ葉を、向き・大きさ・色の役を変えて散らす（毎回同じ並びになる、決まったでたらめ）
    const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
    let html = '';
    for (let n = 0; n < 50; n++){
      const col = n % 10, row = Math.floor(n / 10);
      const x = col * 48 + (row % 2) * 24 + rnd(n) * 12 - 4, y = row * 43 + rnd(n + 60) * 12 - 2;
      html += '<use href="#fe-dye-leaf" class="' + ['', 'line', 'pale'][Math.floor(rnd(n + 7) * 3)] + '" style="--d:' + (x / 700).toFixed(2) + 's" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + Math.round(rnd(n + 30) * 360) + ') scale(' + (.86 + rnd(n + 90) * .36).toFixed(2) + ')"/>';
    }
    cloth.insertAdjacentHTML('beforeend', html);

    const say = () => { root.querySelector('p').textContent = root.querySelector('input:checked').value + 'の組'; };
    root.addEventListener('change', () => { clearTimeout(first); say(); });
    // 開いた時に1回だけ、朝から夜へ染めかえて見せる
    const night = () => { root.querySelector('[value="夜"]').checked = true; say(); };
    say();
    const first = setTimeout(night, calm ? 0 : 900);
    return () => clearTimeout(first);
  },
}),

/* ---------- 12. 大きさで変わる印 ---------- */
WD.item({
  cls:'fe-logo', name:'大きさで、細かさが変わる印', en:'responsive logo (container queries)', tags:['SVG','印・ロゴ'], hint:'つまみを動かす',
  desc:'看板用の細かい印を、そのまま小さくすると、線も字もつぶれる。<b>置き場所の幅を見て、細かい所から順に省く</b>。大きな表紙からブラウザのタブまで、つぶれずに、同じ店だと分かる形を保てる。',
  prompt:'和紙の工房「朝霧」の印を、置く幅で細かさが変わるようにして。細い横線を重ねた朝日のSVG、名前、ローマ字、小さい説明の4つで組む。幅が210pxより狭いと説明、190pxより狭いとローマ字、100pxより狭いと名前が消える。線の数も25本→13本→6本と減らす。切りかえは @container で。つまみで32〜232pxまで試せるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaisei+Tokumin:wght@500&display=swap&text=%E6%9C%9D%E9%9C%A7AGIRS">`,
  html:`
    <div class="place">
      <div class="logo" role="img" aria-label="朝霧">
        <svg viewBox="-50 -50 100 100"><path class="n25"/><path class="n13"/><path class="n6"/></svg>
        <b>朝霧</b><i>ASAGIRI</i><small>手すき和紙と製本</small>
      </div>
    </div>
    <p></p>
    <label>印の幅<input type="range" min="32" max="232" value="232"></label>`,
  css:`
    .fe-logo{ --ground:#c8c7d6; --ink:#28264d; background:var(--ground); color:var(--ink); }
    /* 印を置く場所。この幅を、中の印が見ている */
    .fe-logo .place{ container-type:inline-size; position:absolute; left:20px; top:18px; width:232px; height:124px; border-bottom:1px solid; }
    .fe-logo .place::before, .fe-logo .place::after{ content:""; position:absolute; bottom:-4px; left:0; height:7px; border-left:1px solid; }
    .fe-logo .place::after{ left:auto; right:0; }

    .fe-logo .logo{ --size:104px; position:absolute; left:0; bottom:14px; display:flex; height:var(--size); white-space:nowrap; }
    .fe-logo .logo svg{ flex:none; width:var(--size); height:var(--size); }
    .fe-logo path{ fill:var(--ink); transition:opacity .25s; }
    .fe-logo b, .fe-logo i, .fe-logo small{ writing-mode:vertical-rl; line-height:1; transition:opacity .25s, visibility .25s; }
    .fe-logo b, .fe-logo i{ font-family:"Kaisei Tokumin", "Hiragino Mincho ProN", "Yu Mincho", serif; font-weight:500; font-style:normal; }
    .fe-logo b{ margin-left:calc(var(--size) * .1); font-size:calc(var(--size) * .49); }
    .fe-logo i{ margin-left:10px; font-size:12px; letter-spacing:.36em; }
    .fe-logo small{ margin-left:8px; font-size:12px; letter-spacing:.06em; }

    /* ここが主役：場所がせまくなるほど、細かい所から順に消す */
    .fe-logo .n13, .fe-logo .n6{ opacity:0; }
    @container (width < 210px){ .fe-logo small{ opacity:0; visibility:hidden; } }
    @container (width < 190px){ .fe-logo i{ opacity:0; visibility:hidden; } }
    @container (width < 166px){ .fe-logo .logo{ --size:calc(100cqw / 1.6); } }   /* 縦書きの中では cqi が高さになるので、cqw を使う */
    @container (width < 150px){ .fe-logo .n25{ opacity:0; } .fe-logo .n13{ opacity:1; } }
    @container (width < 100px){
      .fe-logo b{ opacity:0; visibility:hidden; }
      .fe-logo .logo{ --size:min(100cqw, 62px); }
      .fe-logo .n13{ opacity:0; } .fe-logo .n6{ opacity:1; }
    }

    .fe-logo p{ position:absolute; left:20px; top:152px; margin:0; font-size:13px; line-height:1.5; font-variant-numeric:tabular-nums; }
    .fe-logo label{ position:absolute; inset:auto 20px 2px; display:flex; align-items:center; gap:14px; height:44px; font-size:12px; }
    .fe-logo input{ appearance:none; flex:1; min-width:0; height:44px; margin:0; background:linear-gradient(var(--ink) 0 0) center / 100% 1px no-repeat; cursor:pointer; }
    .fe-logo input::-webkit-slider-thumb{ appearance:none; width:16px; height:16px; border-radius:50%; background:var(--ink); }
    .fe-logo input::-moz-range-thumb{ width:16px; height:16px; border:0; border-radius:50%; background:var(--ink); }
    .fe-logo input:focus-visible{ outline:2px solid var(--ink); outline-offset:-6px; }`,
  js:(root) => {
    const place = root.querySelector('.place'), range = root.querySelector('input'), note = root.querySelector('p');
    // 絵：n 本の横線で、霧の中の朝日を描く。下ほど太く、2か所だけ円からはみ出させる
    [25, 13, 6].forEach((n) => {
      let d = '';
      for (let i = 0; i < n; i++){
        const y = (i + .5) / n * 2 - 1, half = Math.sqrt(1 - y * y) * 43, h = 86 / n * (.14 + .56 * (i / n));
        const left = -half - (y > .46 && y < .68 ? 9 : 0), right = half + (y > .1 && y < .34 ? 7 : 0);
        d += 'M' + left.toFixed(1) + ' ' + (y * 43 - h / 2).toFixed(1) + 'H' + right.toFixed(1) + 'v' + h.toFixed(1) + 'H' + left.toFixed(1) + 'z';
      }
      root.querySelector('.n' + n).setAttribute('d', d);
    });

    const use = (w) => w >= 210 ? '看板や表紙に' : w >= 150 ? 'ページの見出しに' : w >= 100 ? '名刺や封筒に' : w >= 48 ? '箱のふたに' : 'ブラウザのタブに';
    const size = new ResizeObserver(() => {
      const w = Math.round(place.clientWidth);
      note.textContent = w + 'px　' + use(w);
      range.value = w;
      range.setAttribute('aria-valuetext', note.textContent);
    });
    size.observe(place);

    // 開いた時に1回だけ、せまくして、もとへもどして見せる
    const show = matchMedia('(prefers-reduced-motion:reduce)').matches ? null
      : place.animate({ width:['232px', '36px', '36px', '232px'], offset:[0, .45, .6, 1] }, { duration:4200, delay:500, easing:'linear' });
    // つまみにさわったら、その動きはすぐやめて、手に合わせる
    const follow = () => { place.style.width = range.value + 'px'; show?.cancel(); };
    ['pointerdown', 'keydown', 'input'].forEach((type) => range.addEventListener(type, follow));
    return () => size.disconnect();
  },
}),
] });
})();
