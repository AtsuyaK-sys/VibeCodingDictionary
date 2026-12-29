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
  prompt:'陶芸展のトップで、細い線の壺と大きな題字「ろくろ」を、手描きのようにゆらして。SVGフィルターの feTurbulence と feDisplacementMap を seed だけ変えて3つ作り、CSSで0.16秒ごとに切りかえる。線が段にならないよう、少しぼかして濃さを締め直す。小さい字にはかけず、ゆれない線とも比べられるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@600&display=swap&text=%E3%82%8D%E3%81%8F">`,
  html:`
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <!-- ずらし方だけがちがう、3枚のフィルター（seed が模様の番号）。ずらすと線が段になるので、少しぼかしてから、濃さを締め直す -->
      <filter id="fe-boil-1"><feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="11" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".8"/><feComponentTransfer><feFuncA type="linear" slope="2.3" intercept="-.42"/></feComponentTransfer></filter>
      <filter id="fe-boil-2"><feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="11" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".8"/><feComponentTransfer><feFuncA type="linear" slope="2.3" intercept="-.42"/></feComponentTransfer></filter>
      <filter id="fe-boil-3"><feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="2" seed="27"/><feDisplacementMap in="SourceGraphic" scale="11" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".8"/><feComponentTransfer><feFuncA type="linear" slope="2.3" intercept="-.42"/></feComponentTransfer></filter>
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
    .fe-boil path{ fill:none; stroke:var(--ink); stroke-width:1.7; }
    .fe-boil h5{ position:absolute; left:14px; top:12px; margin:0; font:600 clamp(50px, 18.4cqi, 92px)/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.06em; }
    .fe-boil p{ position:absolute; left:18px; bottom:68px; margin:0; font-size:12px; line-height:1.6; }
    .fe-boil button{ position:absolute; left:18px; bottom:14px; min-height:44px; padding:0; border:0; border-bottom:1px solid var(--ink); background:none; font-size:13px; cursor:pointer; }
    .fe-boil button:focus-visible{ outline:2px solid var(--ink); outline-offset:4px; }
    @media (prefers-reduced-motion:reduce){ .fe-boil .drawn{ animation:none; filter:url(#fe-boil-1); } }`,
  js:(root) => {
    // 壺を、手前がわの弧を36本重ねて描く。radius は、上から t（0〜1）の所の半径
    const radius = (t) => 24 + 5 * Math.exp(-t * 26) + 60 * Math.sin(Math.PI * Math.max(0, (t - .1) / .9) ** .82) ** 1.5 + 6 * t;
    let d = 'M71 22a29 6.4 0 0 1 58 0';
    for (let i = 0; i <= 36; i++){
      const t = i / 36, r = radius(t), y = 22 + t * 182;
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
  prompt:'建材の展示のページで、水面・木目・土壁の3枚の写真を、デュオトーンで2色にそろえて。feColorMatrix で白黒にし、feComponentTransfer の tableValues で、暗い所を #12294a、明るい所を #f4d3c6 に。色の組は3つと「もとの色」から選べ、左から0.6秒で塗りかわる。文字と地も同じ色で。',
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
        box.children[1].getAnimations().forEach((a) => a.finish());   // 塗りかけのまま下になると、地が見えてしまう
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
  desc:'大きな波の模様で絵をずらし、その<b>模様だけをゆっくり動かす</b>と、水の底を見ているようにゆらぐ。背景の「水の底でゆれる光の網」は光だけを描く物で、こちらは写真や字そのものがゆがむ。プールや海、温泉のページに。',
  prompt:'ホテルのプールのページで、タイルの底に書いた大きな「ゆらぎ」の字を、水ごしに見たようにゆらして。SVGフィルターの feTurbulence（横に長い波）と feDisplacementMap を底の絵全体にかけ、模様だけを8秒ほどかけて動かす。光の網の目も重ねて。水温など小さい字はゆらさず、波の強さはつまみで変えられるように。',
  html:`
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <filter id="fe-pool-wave" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <!-- 大きな波の模様で、底の絵をずらす。ずれ目が段にならないよう、ほんの少しぼかす -->
        <feTurbulence type="fractalNoise" baseFrequency=".011 .026" numOctaves="1" seed="4" result="wave"/>
        <feDisplacementMap in="SourceGraphic" in2="wave" scale="28" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".7" result="floor"/>
        <!-- 底に映る、光の網の目 -->
        <feTurbulence type="turbulence" baseFrequency=".012 .021" numOctaves="1" seed="8"/>
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 .94  -7 0 0 0 .62"/><feGaussianBlur stdDeviation=".8" result="light"/>
        <feMerge><feMergeNode in="floor"/><feMergeNode in="light"/></feMerge>
      </filter>
    </svg>
    <div class="water"><div class="wave"><div class="floor"><h5>ゆらぎ</h5></div></div></div>
    <p>ホテル汀　屋内プール<span>水温30度　6時—22時</span></p>
    <label>波の強さ<input type="range" min="0" max="50" value="28"></label>`,
  css:`
    .fe-pool{ --tile:rgb(226 246 242/.36); --ink:#083a45; --pale:#e6f0ee; background:var(--pale); color:var(--ink); }
    .fe-pool .water{ position:absolute; inset:0 0 72px; overflow:hidden; }

    /* ここが主役：模様の付いた外側を動かし、中の絵は反対へ同じだけ動かす。絵は止まったまま、波だけが流れる */
    .fe-pool .wave{ position:absolute; inset:-70px; filter:url(#fe-pool-wave); animation:fe-pool-x 8s ease-in-out infinite alternate, fe-pool-y 5s ease-in-out -2s infinite alternate; }
    .fe-pool .floor{ position:absolute; inset:0; --way:-1; animation:fe-pool-x 8s ease-in-out infinite alternate, fe-pool-y 5s ease-in-out -2s infinite alternate; }
    @keyframes fe-pool-x{ from{ translate:calc(var(--way, 1) * -48px); } to{ translate:calc(var(--way, 1) * 48px); } }
    @keyframes fe-pool-y{ from{ transform:translateY(calc(var(--way, 1) * -40px)); } to{ transform:translateY(calc(var(--way, 1) * 40px)); } }

    /* 底のタイルと、大きな字 */
    .fe-pool .floor{ background:linear-gradient(var(--tile) 2.5px, #0000 0) 0 0 / 26px 26px, linear-gradient(90deg, var(--tile) 2.5px, #0000 0) 0 0 / 26px 26px, linear-gradient(170deg, #2f7f88 25%, #7cc4c2 70%); }
    .fe-pool h5{ position:absolute; left:88px; right:88px; top:calc(50% - min(15.5cqi, 68px)); margin:0; font:500 min(30cqi, 132px)/1 "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; letter-spacing:-.05em; white-space:nowrap; text-align-last:justify; }   /* 幅が変わっても、3文字を端から端へ広げる */

    .fe-pool p{ position:absolute; inset:auto 14px 44px; display:flex; justify-content:space-between; margin:0; font-size:12px; line-height:20px; white-space:nowrap; }
    .fe-pool label{ position:absolute; inset:auto 0 0; display:flex; align-items:center; gap:14px; height:44px; padding:0 14px; font-size:12px; }
    .fe-pool input{ appearance:none; flex:1; min-width:0; height:44px; box-sizing:border-box; margin:0 -12px; padding:0 12px; background:linear-gradient(var(--ink) 0 0) center / 100% 1px no-repeat content-box; cursor:pointer; }
    .fe-pool input::-webkit-slider-thumb{ appearance:none; width:16px; height:16px; border-radius:50%; background:var(--ink); }
    .fe-pool input::-moz-range-thumb{ width:16px; height:16px; border:0; border-radius:50%; background:var(--ink); }
    .fe-pool input:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fe-pool *{ animation:none !important; } }`,
  js:(root) => {
    const map = root.querySelector('feDisplacementMap');
    root.querySelector('input').addEventListener('input', (e) => map.setAttribute('scale', e.target.value));
  },
}),

/* ---------- 4. 凹凸に光を当てる ---------- */
WD.item({
  cls:'fe-emboss', name:'紙や布の凹凸に、光を当てる', en:'lighting a texture (feDiffuseLighting)', tags:['SVGフィルター','素材'], hint:'光を動かす',
  desc:'絵の<b>濃さを高さとみなして、横から光を当てる</b>。インクを使わずに押した字や、布の織り目が、うすい影だけで浮き上がる。光の向きを動かすと、影の付く側も変わる。紙や布の手ざわりを見せたい時に。',
  prompt:'紙に型押しをする工房のトップで、白い紙に、インクなしで押した大きな「余白」の字を、うすい影だけで見せて。SVGの feTurbulence で紙の目を作り、ぼかした字の形を重ね、高さとして feDiffuseLighting で照らす。影は黒くせず、うすい灰色で止める。つまみとカーソルで光の向きが変わり、麻布にも替えられるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@700&display=swap&text=%E4%BD%99%E7%99%BD">`,
  html:`
    <svg class="sheet" role="img" aria-label="余白、という字を型押しした白い紙">
      <filter id="fe-emboss-light" filterUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <!-- 素材の細かい凹凸。2枚を重ねると、麻布ではたて糸とよこ糸になる -->
        <feTurbulence class="warp" type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="2" result="warp"/>
        <feTurbulence class="weft" type="fractalNoise" baseFrequency=".6" numOctaves="3" seed="7" result="weft"/>
        <feComposite in="warp" in2="weft" operator="arithmetic" k2=".5" k3=".5" result="grain"/>
        <!-- 型押しの形。立ち上がりのきつい段と、なだらかな盛り上がりを混ぜる -->
        <feGaussianBlur in="SourceAlpha" stdDeviation="1" result="edge"/>
        <feGaussianBlur in="SourceAlpha" stdDeviation="4.5" result="swell"/>
        <feComposite in="edge" in2="swell" operator="arithmetic" k2=".5" k3=".5" result="press"/>
        <feComposite in="press" in2="grain" operator="arithmetic" k2=".7" k3=".26" result="height"/>
        <!-- ここが主役：濃さを高さとみなして、azimuth の向きから照らす -->
        <feDiffuseLighting in="height" surfaceScale="4.6" diffuseConstant="1" lighting-color="#fff"><feDistantLight azimuth="300" elevation="56"/></feDiffuseLighting>
        <!-- いちばん暗い所を、黒ではなく、うすい灰色で止める -->
        <feComponentTransfer>
          <feFuncR type="table" tableValues=".5 .73 .985"/><feFuncG type="table" tableValues=".52 .745 .98"/><feFuncB type="table" tableValues=".56 .765 .965"/>
        </feComponentTransfer>
      </filter>
      <text x="8" y="47%" filter="url(#fe-emboss-light)">余白</text>
    </svg>
    <i class="shade"></i>
    <p>型押しの工房<span>名刺・封筒・賞状</span></p>
    <form>
      <label><input type="radio" name="fe-emboss" value="paper" checked><span>紙</span></label>
      <label><input type="radio" name="fe-emboss" value="linen"><span>麻布</span></label>
      <label class="turn">光の向き<input type="range" min="0" max="360" value="300"></label>
      <i class="angle"></i>
    </form>`,
  css:`
    .fe-emboss{ --ink:#33383b; --light:300; background:#f1f0ec; color:var(--ink); }
    .fe-emboss .sheet, .fe-emboss .shade{ position:absolute; inset:0; width:100%; height:100%; }
    .fe-emboss .sheet{ touch-action:pan-y; }   /* 指で横になでても、途中で切れない */
    .fe-emboss text{ font:700 min(39cqi, 144px)/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.03em; dominant-baseline:central; }
    /* 光から遠い側を、ほんの少し暗くする */
    .fe-emboss .shade{ background:linear-gradient(calc(var(--light) * 1deg - 90deg), rgb(255 255 255/.4), rgb(255 255 255/0) 50%, rgb(60 68 80/.12)); pointer-events:none; }

    .fe-emboss p{ position:absolute; inset:12px 16px auto; display:flex; justify-content:space-between; margin:0; font-size:12px; line-height:1.5; pointer-events:none; }
    .fe-emboss form{ position:absolute; inset:auto 0 2px; display:flex; margin:0; font-size:12px; }
    .fe-emboss label{ position:relative; display:flex; align-items:center; justify-content:center; min-width:44px; height:44px; white-space:nowrap; cursor:pointer; }
    .fe-emboss [type=radio]{ appearance:none; position:absolute; inset:0; margin:0; cursor:pointer; }
    .fe-emboss :checked + span{ border-bottom:1px solid; }
    .fe-emboss .turn{ flex:1; gap:12px; margin-left:8px; padding:0 18px 0 12px; }
    .fe-emboss .turn input{ appearance:none; flex:1; min-width:0; height:44px; box-sizing:border-box; margin:0 -12px; padding:0 12px; background:linear-gradient(var(--ink) 0 0) center / 100% 1px no-repeat content-box; cursor:pointer; }
    .fe-emboss .turn input::-webkit-slider-thumb{ appearance:none; width:14px; height:14px; border-radius:50%; background:var(--ink); }
    .fe-emboss .turn input::-moz-range-thumb{ width:14px; height:14px; border:0; border-radius:50%; background:var(--ink); }
    .fe-emboss input:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    .fe-emboss .angle{ position:absolute; width:75px; height:1px; visibility:hidden; }   /* 見えない棒。幅の4倍が、光の角度 */`,
  js:(root) => {
    const sun = root.querySelector('feDistantLight'), range = root.querySelector('.turn input'), sheet = root.querySelector('.sheet');
    const grain = { paper:['.035', '.6'], linen:['.5 .03', '.03 .5'] };   // 素材ごとの、凹凸の細かさ（横 たて）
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
  desc:'字の形から、細かい模様で<b>インクの付かない所を抜く</b>。模様の番号（seed）を、押すたびにでたらめな数へ替えるので、かすれ方が毎回ちがう。インクが減るほど、抜ける所が増える。受付の印や、回数券、古い印刷物の感じに。',
  prompt:'図書館の返却日カードに、2週間おきの日付をゴム印で押す見本を作って。「日付を押す」で次の行に大きな青い数字が出て、押すたびにインクが減り、かすれていく。SVGフィルターの feTurbulence の模様で字を抜き、seed は毎回でたらめな数にして。傾きも少しずつ変え、「インクを付ける」で元の濃さにもどして。',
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
    .fe-stamp ol{ height:153px; margin:0 14px; padding:0; background:repeating-linear-gradient(var(--line) 0 1px, #0000 0 51px) 0 0 / 100% 154px; overflow:hidden; list-style:none; }
    .fe-stamp li{ display:flex; align-items:center; justify-content:space-between; height:51px; }
    .fe-stamp li::after{ content:"土曜　18時まで"; font-size:12px; white-space:nowrap; }
    .fe-stamp b{ margin-left:var(--shift); color:var(--ink); font:600 43px/50px Oswald, "Arial Narrow", "Yu Gothic UI", sans-serif; letter-spacing:-.01em; rotate:var(--lean); transform-origin:30% 50%; }

    .fe-stamp footer{ display:flex; align-items:center; gap:4px; height:45px; padding:0 14px 0 6px; }
    .fe-stamp button{ height:44px; padding:0 8px; border:0; background:none; font-size:13px; font-weight:700; cursor:pointer; }
    .fe-stamp .press{ color:var(--ink); }
    .fe-stamp button:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    /* インクの残り */
    .fe-stamp footer i{ flex:1; height:3px; margin-left:8px; background:linear-gradient(var(--ink) 0 0) 0 0 / calc(var(--left, 1) * 100%) 100% no-repeat, var(--line); transition:background-size .4s cubic-bezier(.2,.7,.1,1); }`,
  js:(root) => {
    const list = root.querySelector('ol'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, timers = [];
    const rnd = (max) => Math.random() * max, day = new Date(2027, 0, 9);
    let ink = 1, count = 0;

    const press = () => {
      count++;
      day.setDate(day.getDate() + 14);
      const id = 'fe-stamp-' + count, row = document.createElement('li');
      // ここが主役：大きなむらと細かい粒を混ぜ、しきい値より濃い所だけ、インクを抜く。ink が減るほど、しきい値が下がる
      row.innerHTML =
        '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="' + id + '" x="-5%" y="0" width="110%" height="100%" color-interpolation-filters="sRGB">' +
          '<feTurbulence type="fractalNoise" baseFrequency=".03 .05" numOctaves="2" seed="' + Math.floor(rnd(999)) + '" result="blot"/>' +
          '<feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="' + Math.floor(rnd(999)) + '" result="grit"/>' +
          '<feComposite in="blot" in2="grit" operator="arithmetic" k2=".5" k3=".5"/>' +
          '<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -14 0 0 0 ' + 14 * (.515 + .145 * ink) + '" result="touch"/>' +
          '<feDisplacementMap in="SourceGraphic" in2="grit" scale="3" xChannelSelector="R" yChannelSelector="G"/>' +
          '<feComposite in2="touch" operator="in"/>' +
        '</filter></svg>' +
        '<b style="filter:url(#' + id + '); --lean:' + (rnd(3) - 1.5).toFixed(1) + 'deg; --shift:' + Math.round(rnd(24)) + 'px">' +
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
  prompt:'植物園のダリア展のトップで、写真が、4本の太い筆の線で塗ったように現れるようにして。SVGの mask に太さ60pxの線を4本置き、stroke-dashoffset を1から0へ。左右交互に0.5秒ずつ、0.3秒の時間差で描く。feTurbulence と feDisplacementMap で筆のかすれも付け、日付は写真の外に置く。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@400&display=swap&text=%E3%83%80%E3%83%AA%E3%82%A2">`,
  html:`
    <svg class="photo" viewBox="0 0 240 184" preserveAspectRatio="xMidYMid slice" role="img" aria-label="幾重にも重なる、ダリアの花びら">
      <filter id="fe-brush-dry" filterUnits="userSpaceOnUse" x="-20" y="-20" width="290" height="230">
        <!-- 横に長い模様でずらすと、線のふちが筆の毛のようにほどける -->
        <feTurbulence type="fractalNoise" baseFrequency=".008 .16" numOctaves="3" seed="5" result="hair"/>
        <feDisplacementMap in="SourceGraphic" in2="hair" scale="44" xChannelSelector="R" yChannelSelector="B" result="line"/>
        <feColorMatrix in="hair" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 14 0 0 -4.2"/>
        <feComposite in="line" operator="in"/>
      </filter>
      <mask id="fe-brush-mask" maskUnits="userSpaceOnUse" x="-20" y="-20" width="290" height="230">
        <g class="strokes" filter="url(#fe-brush-dry)">
          <path pathLength="1" d="M34 22c70-8 140 6 230-4"/>
          <path pathLength="1" d="M264 66C180 76 100 58 22 70"/>
          <path pathLength="1" d="M40 112c70-10 150 8 224-4"/>
          <path pathLength="1" d="M264 143C190 151 110 137 30 147"/>
        </g>
        <!-- 花の真ん中だけは、かすれを出さない -->
        <ellipse class="heart" cx="150" cy="84" rx="58" ry="46" filter="url(#fe-brush-soft)"/>
      </mask>
      <filter id="fe-brush-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>
      <image width="240" height="184" preserveAspectRatio="xMidYMid slice" mask="url(#fe-brush-mask)"/>
    </svg>
    <h5>ダリア</h5>
    <p>植物園　9月18日（土）から</p>
    <button type="button">塗り直す</button>`,
  css:`
    .fe-brush{ --ground:#f1ebe9; --ink:#3a1420; background:var(--ground); color:var(--ink); }
    .fe-brush .photo{ position:absolute; inset:0 0 46px 72px; width:calc(100% - 72px); height:calc(100% - 46px); }

    /* ここが主役：窓の中の太い線を、端から端まで描く */
    .fe-brush .strokes path{ fill:none; stroke:#fff; stroke-width:60; stroke-dasharray:1 2; animation:fe-brush-draw .5s cubic-bezier(.5,.1,.4,1) both; }
    @keyframes fe-brush-draw{ from{ stroke-dashoffset:1.02; } to{ stroke-dashoffset:0; } }
    .fe-brush .strokes path:nth-child(1){ animation-delay:.2s; }
    .fe-brush .strokes path:nth-child(2){ animation-delay:.5s; }
    .fe-brush .strokes path:nth-child(3){ animation-delay:.8s; }
    .fe-brush .strokes path:nth-child(4){ animation-delay:1.1s; }
    .fe-brush .heart{ fill:#fff; animation:fe-brush-heart .5s 1s both; }
    @keyframes fe-brush-heart{ from{ opacity:0; } }

    .fe-brush h5{ position:absolute; left:14px; top:14px; margin:0; font:400 46px/1 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.06em; writing-mode:vertical-rl; }
    .fe-brush p{ position:absolute; right:14px; bottom:0; margin:0; font-size:12px; line-height:46px; white-space:nowrap; }
    .fe-brush button{ position:absolute; left:8px; bottom:1px; min-height:44px; padding:0 6px; border:0; background:none; font-size:13px; font-weight:700; text-decoration:underline; text-underline-offset:5px; cursor:pointer; }
    .fe-brush button:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    /* 横に広い時は、写真を右のふちいっぱいに。日付は左の列へ */
    @container (width > 420px){
      .fe-brush .photo{ inset:0 0 0 178px; width:calc(100% - 178px); height:100%; }
      .fe-brush p{ right:auto; left:14px; bottom:46px; line-height:1.5; }
    }
    @media (prefers-reduced-motion:reduce){ .fe-brush .strokes path, .fe-brush .heart{ animation:none; } }`,
  js:(root) => {
    // 動きをはじめからやり直す。動きを減らす設定では、写真をうすい所からゆっくり出すだけにする
    const moves = [...root.querySelectorAll('.strokes path, .heart')].flatMap((el) => el.getAnimations());
    root.querySelector('button').addEventListener('click', () => {
      moves.forEach((a) => { a.currentTime = 0; a.play(); });
      if (!moves.length) root.querySelector('.photo').animate({ opacity:[0, 1] }, 800);
    });

    // 絵：自分のサイトでは、ここを消して <image href="写真.jpg"> にする。花びらを外から内へ、少しずつ回して重ねている
    const c = document.createElement('canvas'), g = c.getContext('2d'), rnd = (n) => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
    const tone = (a, b, t, k) => 'rgb(' + a.map((v, i) => Math.round((v + (b[i] - v) * t) * k)) + ')';
    c.width = 960; c.height = 736;
    g.scale(4, 4); g.fillStyle = '#16040a'; g.fillRect(0, 0, 240, 184); g.translate(150, 84);
    for (let i = 0; i < 210; i++){
      const t = i / 210, turn = i * 2.39996 + (rnd(i) - .5) * .16, L = (150 * (1 - t) ** .9 + 7) * (.92 + rnd(i + 500) * .16), W = L * (.2 + .05 * rnd(i + 900));
      const lit = .72 + .34 * Math.cos(turn + 2.2) + rnd(i + 300) * .1;   // 左上からの光。向きによって、花びらの明るさが変わる
      g.save(); g.rotate(turn); g.translate(L * .12, 0);
      const leaf = new Path2D('M0 0C' + [L * .2, -W * 1.1, L * .72, -W * 1.25, L * .93, -W * .34] + 'Q' + [L * 1.01, -W * .06, L * .94, W * .16] + 'C' + [L * .74, W * 1.2, L * .2, W * 1.1, 0, 0] + 'z');
      const long = g.createLinearGradient(0, 0, L, 0), wide = g.createLinearGradient(0, -W, 0, W);
      [[0, [38, 2, 12]], [.42, [92, 8, 26]], [.74, [158, 28, 46]], [.93, [206, 84, 84]], [1, [226, 132, 122]]].forEach(([p, k]) => long.addColorStop(p, tone(k, [255, 190, 170], t * .1, lit)));
      g.shadowColor = 'rgba(14,0,5,.75)'; g.shadowBlur = 26; g.shadowOffsetX = 5; g.shadowOffsetY = 8;
      g.fillStyle = long; g.fill(leaf); g.shadowColor = 'transparent'; g.clip(leaf);
      // 花びらの筋：付け根から先へ、細い線を何十本も
      for (let k = -11; k <= 11; k++){
        const y = k / 11, on = rnd(i * 31 + k);
        g.strokeStyle = on > .5 ? 'rgba(255,186,170,' + (on - .5) * .34 * lit + ')' : 'rgba(40,0,12,' + (.5 - on) * .5 + ')';
        g.lineWidth = L * .006 + .12; g.beginPath(); g.moveTo(L * .04, 0); g.bezierCurveTo(L * .3, y * W * .95, L * .7, y * W * 1.05, L * .97, y * W * .3); g.stroke();
      }
      // 真ん中のくぼみと、片側だけの影で、丸まりを出す
      [[0, 'rgba(255,170,160,.2)'], [.2, 'rgba(255,170,160,0)'], [.5, 'rgba(30,0,10,.42)'], [.6, 'rgba(30,0,10,.1)'], [1, 'rgba(30,0,10,.5)']].forEach(([p, k]) => wide.addColorStop(p, k));
      g.fillStyle = wide; g.fillRect(0, -W * 1.2, L, W * 2.4);
      g.strokeStyle = 'rgba(255,196,184,' + .3 * lit + ')'; g.lineWidth = .7; g.stroke(leaf);
      g.restore();
    }
    // 全体の光：左上を明るく、すみを暗く
    const air = g.createRadialGradient(-34, -30, 10, 0, 0, 170);
    [[0, 'rgba(255,214,196,.2)'], [.4, 'rgba(255,200,190,0)'], [1, 'rgba(12,0,6,.62)']].forEach(([p, k]) => air.addColorStop(p, k));
    g.fillStyle = air; g.fillRect(-150, -84, 240, 184);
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
    .fe-river .river{ mask:linear-gradient(#0000, #000 15% 82%, #0000); }   /* 上下のふちで切れる行は、うすれて消す */
    .fe-river path{ fill:none; }
    .fe-river .bend{ position:absolute; width:70px; height:1px; visibility:hidden; }   /* 見えない棒。幅が、曲がりの強さ（0〜100） */
    .fe-river text{ fill:var(--water); font-size:12px; letter-spacing:.06em; }
    .fe-river .title{ fill:#fff; font:500 clamp(29px, 10cqi, 48px)/1 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.02em; }

    .fe-river p{ position:absolute; left:14px; bottom:42px; margin:0; font-size:12px; line-height:20px; white-space:nowrap; }
    .fe-river label{ position:absolute; inset:auto 0 0; display:flex; align-items:center; gap:14px; height:44px; padding:0 14px; font-size:12px; }
    .fe-river input{ appearance:none; flex:1; min-width:0; height:44px; box-sizing:border-box; margin:0 -12px; padding:0 12px; background:linear-gradient(var(--water) 0 0) center / 100% 1px no-repeat content-box; cursor:pointer; }
    .fe-river input::-webkit-slider-thumb{ appearance:none; width:16px; height:16px; border-radius:50%; background:#fff; }
    .fe-river input::-moz-range-thumb{ width:16px; height:16px; border:0; border-radius:50%; background:#fff; }
    .fe-river input:focus-visible{ outline:2px solid #fff; outline-offset:-4px; }`,
  js:(root) => {
    const svg = root.querySelector('svg'), range = root.querySelector('input'), bar = root.querySelector('.bend');
    const lines = ['上の橋から河口まで、十二の作品をめぐる。', '柳の土手で、靴をぬいで休む。', '水車の跡に、音だけの部屋がある。', '石の上に、夜だけ見える詩を置いた。', '中州の舞台は、潮が引くと現れる。'];

    // ここが主役：道（path）を書き、文字（textPath）に、その道の名前をわたす
    let html = '<path id="fe-river-0"/><text class="title" text-anchor="middle"><textPath href="#fe-river-0" startOffset="50%"><tspan dy=".35em">川に沿って、歩く。</tspan></textPath></text>';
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
      const gap = i ? side * (step - 1) * 16 + (side < 0 ? -big * .66 : big * .84) : 0;   // 題は、字の真ん中の高さに線を通す。谷でも山でも、字の間がそろう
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
  desc:'図の<b>部品の1つずつを、押せるようにする</b>。選んだ部品だけ色が付いて持ち上がり、引き出し線の先に名前と説明が出る。文で「首軸の…」と言うより、ずっと早い。修理の受付、製品のしくみ、体や建物の案内に。',
  prompt:'万年筆の修理のページで、分解図を細い線のSVGで描いて。部品はペン先・ペン芯・首軸・吸入器・胴軸の5つ。押すと、その部品だけ朱色になって少し上がり、部品から上へのびた引き出し線の先に、名前・役目・修理代が出る。radio で作り、矢印キーでも回れるように。開いた時は、組んだ形から0.9秒で左右にほどける。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@500&display=swap&text=%E3%83%9A%E3%83%B3%E5%85%88%E5%85%A5%E5%90%B8%E5%99%A8%E8%83%B4%E8%8A%AF%E8%BB%B8%E9%A6%96">`,
  html:`
    <div class="say" aria-live="polite"><h5></h5><p></p><span></span></div>
    <i class="string"></i>
    <fieldset>
      <legend>万年筆の部品</legend>
      <svg viewBox="0 -18 244 36" aria-hidden="true">
      <g class="pen" transform="scale(1 1.4)">
        <g class="feed"><path class="body" d="M46 0C49.4 -1.6 52 -2.4 53.7 -2.6L62.3 -6.3L72.7 -6.3L72.7 -4L81.3 -4L81.3 4L72.7 4L72.7 6.3L62.3 6.3L53.7 2.6C52 2.4 49.4 1.6 46 0z"/><path d="M53.7 -2.6V2.6M55.5 -3.4V3.4M57.2 -4.1V4.1M58.9 -4.8V4.8M60.6 -5.6V5.6M62.3 -6.3V6.3M64.1 -6.3V6.3M65.8 -6.3V6.3M67.5 -6.3V6.3M69.2 -6.3V6.3M70.9 -6.3V6.3M46.9 0H52.9M74.4 -1.4H80.4M74.4 1.4H80.4M74.4 2.7H80.4"/></g>
        <g class="pump"><path class="body" d="M125 -4.4L128.2 -4.4L128.2 -6.2L150.6 -6.2L150.6 -7L155.4 -7L155.4 -4.8L166.6 -4.8C167.7 -4.8 168.2 -4 168.2 -3L168.2 3C168.2 4 167.7 4.8 166.6 4.8L155.4 4.8L155.4 7L150.6 7L150.6 6.2L128.2 6.2L128.2 4.4L125 4.4z"/><path d="M128.2 -4.4V4.4M150.6 -6.2V6.2M155.4 -4.8V4.8M139.4 -6.2V6.2M141.8 -6.2V6.2M143 -2L142.4 2M144.4 -2L143.8 2M145.9 -2L145.2 2M147.3 -2L146.7 2M148.8 -2L148.1 2M150.2 -2L149.6 2M141.8 -2H150.6M141.8 2H150.6M157 -3H167.4M157 -1.5H167.4M157 0H167.4M157 1.5H167.4M157 3H167.4M129.8 4.8H138.6M129.8 3.6H138.6"/></g>
        <g class="nib"><path class="body" d="M3 0C12 -2 18 -9 26 -9.5C33 -9.6 34 -7 42 -6.6L42 6.6C34 7 33 9.6 26 9.5C18 9 12 2 3 0z"/><path d="M3 0H23M26.6 0a1.9 1.9 0 1 1-3.8 0a1.9 1.9 0 1 1 3.8 0zM12 -1.4C19 -4 23 -6.6 28 -6.6C31 -6.6 35 -4.6 42 -4.4M12 1.4C19 4 23 6.6 28 6.6C31 6.6 35 4.6 42 4.4M31 0H38M32 -1.8H37M32 1.8H37"/></g>
        <g class="grip"><path class="body" d="M85 -8.4C85.7 -9.2 86.7 -9.6 87.9 -9.4C94.6 -7.9 100.4 -8.2 108 -10.2L108 -8.4L121.5 -8.4L121.5 8.4L108 8.4L108 10.2C100.4 8.2 94.6 7.9 87.9 9.4C86.7 9.6 85.7 9.2 85 8.4z"/><path d="M87.9 -9.4V9.4M108 -8.4V8.4M110.9 -8.4L110 8.4M113 -8.4L112.1 8.4M115.1 -8.4L114.2 8.4M117.3 -8.4L116.3 8.4M119.4 -8.4L118.4 8.4M121.5 -8.4L120.5 8.4M88.8 3.6H107.1M88.8 5.4H107.1M89.8 6.8H106.1M91.7 7.8H104.2"/></g>
        <g class="tube"><path class="body" d="M172 -10.6L176 -10.6L176 -12.2L234 -9.4C241 -8.8 244 -5 244 0C244 5 241 8.8 234 9.4L176 12.2L176 10.6L172 10.6z"/><path d="M176 -10.6V10.6M180 -12V12M182 -11.9V11.9M178 4.1L235.3 3.1M178 6.1L234 4.6M178 7.6L233 5.7M178 8.8L232.2 6.6M178 9.8L231.6 7.4M178 10.6L231 8M178 11.3L230.6 8.6"/></g>
      </g></svg>
      <label style="--w:44"><input type="radio" name="fe-parts" value="nib" checked aria-label="ペン先"></label>
      <label style="--w:39"><input type="radio" name="fe-parts" value="feed" aria-label="ペン芯"></label>
      <label style="--w:40"><input type="radio" name="fe-parts" value="grip" aria-label="首軸"></label>
      <label style="--w:46"><input type="radio" name="fe-parts" value="pump" aria-label="吸入器"></label>
      <label style="--w:46"><input type="radio" name="fe-parts" value="tube" aria-label="胴軸"></label>
    </fieldset>
    <small>万年筆の修理室　部品ごとの修理代</small>`,
  css:`
    .fe-parts{ --ground:#ebe9e6; --ink:#25282d; --pick:#c03f17; background:var(--ground); color:var(--ink); }
    .fe-parts .say{ position:absolute; left:14px; right:14px; top:9px; display:grid; grid-template-columns:1fr auto; align-items:baseline; }
    .fe-parts h5{ margin:0; font:500 38px/1.15 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; }
    .fe-parts p{ grid-row:2; grid-column:1 / 3; margin:3px 0 0; font-size:13px; line-height:1.5; }
    .fe-parts .say span{ font-size:12px; font-variant-numeric:tabular-nums; }
    /* 引き出し線：説明の下の横線から、選んだ部品の上端まで下りる */
    .fe-parts .string{ position:absolute; left:14px; right:14px; top:84px; height:1px; background:var(--pick); }
    .fe-parts .string::after{ content:""; position:absolute; left:0; top:0; width:1px; height:var(--y, 44px); background:var(--pick); translate:var(--x, 28px) 0; transition:translate .45s cubic-bezier(.2,.7,.1,1), height .45s cubic-bezier(.2,.7,.1,1); }

    .fe-parts fieldset{ position:absolute; inset:112px 0 30px 10px; display:flex; min-width:0; margin:0; padding:0; border:0; }
    .fe-parts legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-parts svg{ position:absolute; left:0; top:50%; width:113.5%; overflow:visible; translate:0 -50%; pointer-events:none; }   /* 胴軸の先は、枠の外へ出す */
    .fe-parts label{ flex:var(--w); cursor:pointer; }
    .fe-parts label input{ appearance:none; display:block; width:100%; height:100%; margin:0; cursor:pointer; }
    .fe-parts input:focus-visible{ outline:2px solid var(--ink); outline-offset:-2px; }

    .fe-parts small{ position:absolute; left:14px; bottom:10px; font-size:12px; line-height:1.4; white-space:nowrap; }

    /* ここが主役：1つの部品＝1つの <g>。選んだ物だけ、線の色を替えて持ち上げる */
    .fe-parts .pen g{ stroke:var(--ink); transition:translate .45s cubic-bezier(.2,.7,.1,1), stroke .2s; animation:fe-parts-open .9s cubic-bezier(.65,0,.35,1) .35s backwards; }
    .fe-parts .pen g.on{ stroke:var(--pick); translate:0 -5px; }
    .fe-parts path{ fill:none; stroke-width:1; stroke-linecap:round; stroke-linejoin:round; vector-effect:non-scaling-stroke; }
    .fe-parts path:not(.body){ stroke-width:.7; }
    .fe-parts .body{ fill:var(--ground); }

    /* 組んだ形から、左右へほどく */
    @keyframes fe-parts-open{ from{ transform:translateX(var(--shut)); } }
    .fe-parts .nib{ --shut:0; } .fe-parts .feed{ --shut:-35px; } .fe-parts .grip{ --shut:-45px; } .fe-parts .pump{ --shut:-95px; } .fe-parts .tube{ --shut:-98px; }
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
      const input = root.querySelector('input:checked'), string = root.querySelector('.string').getBoundingClientRect();
      const part = root.querySelector('.pen .' + input.value + ' .body').getBBox(), m = root.querySelector('svg').getScreenCTM();   // 部品の大きさと、絵の倍率
      ['h5', 'p', '.say span'].forEach((k, i) => { root.querySelector(k).textContent = parts[input.value][i]; });
      root.querySelectorAll('.pen g').forEach((g) => g.classList.toggle('on', g.classList.contains(input.value)));
      const right = Math.min(m.e + (part.x + part.width / 2) * m.a, string.right - 20);
      root.style.setProperty('--x', right - string.left + 'px');
      root.style.setProperty('--y', m.f + (part.y * 1.4 - 5) * m.d - string.top + 'px');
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
    .fe-iso .house{ position:absolute; left:0; top:0; width:min(178px, 56cqi); height:230px; }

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

    .fe-iso .say{ position:absolute; left:min(182px, 57cqi); top:8px; }
    .fe-iso .say b{ display:block; font:300 clamp(112px, 34cqi, 180px)/1 Jost, "Century Gothic", "Yu Gothic UI", sans-serif; letter-spacing:-.05em; }
    .fe-iso .say p{ margin:2px 0 0 4px; font-size:12px; line-height:1.6; white-space:nowrap; }
    /* エレベーターのボタンのように、上の階ほど上に並べる */
    .fe-iso fieldset{ position:absolute; right:4px; top:4px; min-width:0; margin:0; padding:0; border:0; }
    .fe-iso legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-iso label{ position:relative; display:grid; place-items:center; width:46px; height:37px; font-size:13px; cursor:pointer; }
    .fe-iso input{ appearance:none; position:absolute; inset:0; margin:0; cursor:pointer; }
    .fe-iso label:has(:checked) span{ border-bottom:1px solid; }
    .fe-iso input:focus-visible{ outline:2px solid var(--cream); outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .fe-iso *{ transition:none !important; animation:none !important; } }`,
  js:(root) => {
    const rooms = ['受付・喫茶', '雑誌・新聞', '小説・詩', '学習室', '音の資料', '眺めのいい席'];
    const NS = 'http://www.w3.org/2000/svg', box = root.querySelector('.floors'), list = root.querySelector('fieldset');
    let first;
    // 同じ絵を、16ずつ上へずらして積む（下の階から順に）
    const floors = rooms.map((name, i) => {
      const g = document.createElementNS(NS, 'g'), use = document.createElementNS(NS, 'use');
      use.setAttribute('href', '#fe-iso-floor');
      use.setAttribute('y', 100 - i * 16);
      g.setAttribute('class', 'floor');
      g.style.setProperty('--i', i);
      g.append(use);
      box.append(g);
      list.firstElementChild.insertAdjacentHTML('afterend', '<label><input type="radio" name="fe-iso" value="' + (i + 1) + '" aria-label="' + (i + 1) + '階　' + name + '"><span>' + (i + 1) + '階</span></label>');
      g.addEventListener('click', () => { clearTimeout(first); pick(i); });
      return g;
    });
    const pick = (n) => {
      root.querySelector('[value="' + (n + 1) + '"]').checked = true;
      floors.forEach((g, i) => { g.classList.toggle('on', i === n); g.classList.toggle('up', i > n); });
      root.querySelector('.say b').textContent = n + 1;
      root.querySelector('.say p').textContent = rooms[n];
    };
    list.addEventListener('change', (e) => { clearTimeout(first); pick(e.target.value - 1); });

    // 開いた時は、積み上がってから3階を開いて見せる
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    pick(5);
    first = setTimeout(() => pick(2), calm ? 0 : 1200);
    return () => clearTimeout(first);
  },
}),

/* ---------- 10. 流れる点線 ---------- */
WD.item({
  cls:'fe-wire', name:'流れる点線で、つながりを見せる', en:'animated connector lines (stroke-dashoffset)', tags:['SVG','図解'], hint:'左の3つを選ぶ',
  desc:'名前と名前を細い線で結び、その上に<b>小さな点を流して、向きを見せる</b>。矢印を並べるより静かで、いま動いている道が一目で分かる。サービスのつながり、注文から届くまで、機械の配線の図に。',
  prompt:'オーディオの説明ページで、レコード・ラジオ・テープから、アンプを通って左右のスピーカーへ行く音の道を見せて。名前は字だけで置き、SVGの細い線を5本ずつの束にして結ぶ。選んだ道だけ、だいだい色の小さな点が左から右へ流れ続ける。選び直すと、0.9秒で左から点が満ちていく。幅が変わったら、線を引き直して。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=M+PLUS+1p:wght@100&display=swap&text=%E3%82%A2%E3%83%B3%E3%83%97%E5%B7%A6%E5%8F%B3">`,
  html:`
    <svg class="rest" aria-hidden="true"></svg>
    <svg class="live" aria-hidden="true"></svg>
    <fieldset>
      <legend>音のもと</legend>
      <label><input type="radio" name="fe-wire" value="レコード" checked><span>レコード</span></label>
      <label><input type="radio" name="fe-wire" value="ラジオ"><span>ラジオ</span></label>
      <label><input type="radio" name="fe-wire" value="テープ"><span>テープ</span></label>
    </fieldset>
    <b class="amp">アンプ</b>
    <div class="out"><b>左</b>スピーカー</div>
    <div class="out"><b>右</b>スピーカー</div>
    <p aria-live="polite"></p>`,
  css:`
    .fe-wire{ --ground:#2c212b; --ink:#eadfe0; --signal:#f5a77f; background:var(--ground); color:var(--ink); }
    .fe-wire svg{ position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
    .fe-wire path{ fill:none; }
    .fe-wire .rest path{ stroke:var(--ink); stroke-width:.6; opacity:.38; }

    /* ここが主役：長さ0の点線＋丸い端＝小さな点。点線の始まりをずらし続けると、流れて見える */
    .fe-wire .live path{ stroke:var(--signal); stroke-width:2.4; stroke-linecap:round; stroke-dasharray:0 9; animation:fe-wire-flow 1.2s linear infinite; }
    @keyframes fe-wire-flow{ to{ stroke-dashoffset:-45; } }   /* 点の間かく（9）の倍数にすると、つぎ目が出ない */

    .fe-wire b{ font:100 46px/1 "M PLUS 1p", "Yu Gothic UI", "Hiragino Sans", sans-serif; }
    .fe-wire .amp{ position:absolute; left:47%; top:26px; writing-mode:vertical-rl; translate:-50% 0; }
    .fe-wire .out{ position:absolute; right:14px; top:36px; display:grid; justify-items:end; font-size:12px; line-height:18px; }
    .fe-wire .out ~ .out{ top:107px; }
    .fe-wire .out b{ font-size:38px; }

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
    const inputs = [...root.querySelectorAll('input')], outs = [...root.querySelectorAll('.out b')], amp = root.querySelector('.amp');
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
    const fill = () => calm || live.animate({ clipPath:['inset(0 100% 0 0)', 'inset(0)'] }, { duration:900, easing:'cubic-bezier(.3,.4,.4,1)' });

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
    let count = 0;
    const grow = () => {   // 布の幅が広がったら、広がった分だけ葉を足す
      let html = '';
      for (; count < Math.ceil((cloth.clientWidth + 40) / 48) * 5; count++){
        const n = count, col = Math.floor(n / 5), row = n % 5;
        const x = col * 48 + (row % 2) * 24 + rnd(n) * 12 - 4, y = row * 43 + rnd(n + 60) * 12 - 2;
        html += '<use href="#fe-dye-leaf" class="' + ['', 'line', 'pale'][Math.floor(rnd(n + 7) * 3)] + '" style="--d:' + Math.min(x / 700, .8).toFixed(2) + 's" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + Math.round(rnd(n + 30) * 360) + ') scale(' + (.86 + rnd(n + 90) * .36).toFixed(2) + ')"/>';
      }
      cloth.insertAdjacentHTML('beforeend', html);
    };
    const size = new ResizeObserver(grow);
    size.observe(cloth);
    grow();

    const say = () => { root.querySelector('p').textContent = root.querySelector('input:checked').value + 'の組'; };
    root.addEventListener('change', () => { clearTimeout(first); say(); });
    // 開いた時に1回だけ、朝から夜へ染めかえて見せる
    const night = () => { root.querySelector('[value="夜"]').checked = true; say(); };
    say();
    const first = setTimeout(night, calm ? 0 : 900);
    return () => { clearTimeout(first); size.disconnect(); };
  },
}),

/* ---------- 12. 大きさで変わる印 ---------- */
WD.item({
  cls:'fe-logo', name:'大きさで、細かさが変わる印', en:'responsive logo (container queries)', tags:['SVG','印・ロゴ'], hint:'つまみを動かす',
  desc:'看板用の細かい印を、そのまま小さくすると、線も字もつぶれる。<b>置き場所の幅を見て、細かい所から順に省く</b>。大きな表紙からブラウザのタブまで、つぶれずに、同じ店だと分かる形を保てる。',
  prompt:'和紙の工房「朝霧」の印を、置く幅で細かさが変わるようにして。横線を重ねた朝日のSVG、名前、ローマ字、小さい説明で組み、幅210px未満で説明、190px未満でローマ字、100px未満で名前を消す。線も25本→13本→6本に。切りかえは @container。つまみで32〜232pxまで試せて、名刺・封筒・タブに置いた姿も細い線で見せる。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaisei+Tokumin:wght@500&display=swap&text=%E6%9C%9D%E9%9C%A7AGIRS">`,
  html:`
    <div class="scene as-sign" aria-hidden="true"><span></span></div>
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

    /* 印を置いた姿。1つの細い枠が、ページ・名刺・封筒・タブに形を変える */
    .fe-logo .scene{ position:absolute; left:10px; top:10px; width:calc(100% - 20px); height:122px; box-sizing:border-box; border:1px solid rgb(40 38 77/.5); transition:top .35s, width .35s, height .35s, opacity .35s; }
    .fe-logo .scene span{ position:absolute; right:12px; bottom:12px; font-size:12px; line-height:1; white-space:nowrap; writing-mode:vertical-rl; }
    .fe-logo .as-sign{ opacity:0; }
    .fe-logo .as-page{ border-radius:8px 8px 0 0; }
    .fe-logo .as-card{ width:198px; }
    .fe-logo .as-post{ width:226px; }
    .fe-logo .as-post span{ bottom:auto; top:12px; padding:5px 3px; border:1px solid; }
    .fe-logo .as-tab{ top:82px; width:206px; height:50px; border-bottom:0; border-radius:10px 10px 0 0; }
    .fe-logo .as-tab span{ inset:auto auto 15px 60px; writing-mode:horizontal-tb; }
    .fe-logo .as-tab::before{ content:"×"; position:absolute; right:12px; bottom:14px; font-size:15px; line-height:1; }
    .fe-logo .as-tab::after{ content:""; position:absolute; left:100%; bottom:0; width:100cqi; border-bottom:1px solid rgb(40 38 77/.5); }

    /* ここが主役：場所がせまくなるほど、細かい所から順に消す */
    .fe-logo .n13, .fe-logo .n6{ opacity:0; }
    @container (width < 210px){ .fe-logo small{ opacity:0; visibility:hidden; } }
    @container (width < 190px){ .fe-logo i{ opacity:0; visibility:hidden; } }
    @container (width < 166px){ .fe-logo .logo{ --size:calc(100cqw / 1.6); } }   /* 縦書きの中では cqi が高さになるので、cqw を使う */
    @container (width < 150px){ .fe-logo .n25{ opacity:0; } .fe-logo .n13{ opacity:1; } }
    @container (width < 100px){
      .fe-logo b{ opacity:0; visibility:hidden; }
      .fe-logo .logo{ --size:min(100cqw, 84px); }
      .fe-logo .n13{ opacity:0; } .fe-logo .n6{ opacity:1; }
    }

    .fe-logo p{ position:absolute; left:20px; top:152px; margin:0; font-size:13px; line-height:1.5; font-variant-numeric:tabular-nums; }
    .fe-logo label{ position:absolute; inset:auto 0 0; display:flex; padding:0 20px; align-items:center; gap:14px; height:44px; font-size:12px; }
    .fe-logo input{ appearance:none; flex:1; min-width:0; height:44px; box-sizing:border-box; margin:0 -12px; padding:0 12px; background:linear-gradient(var(--ink) 0 0) center / 100% 1px no-repeat content-box; cursor:pointer; }
    .fe-logo input::-webkit-slider-thumb{ appearance:none; width:16px; height:16px; border-radius:50%; background:var(--ink); }
    .fe-logo input::-moz-range-thumb{ width:16px; height:16px; border:0; border-radius:50%; background:var(--ink); }
    .fe-logo input:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fe-logo *{ transition:none !important; } }`,
  js:(root) => {
    const place = root.querySelector('.place'), range = root.querySelector('input'), note = root.querySelector('p'), scene = root.querySelector('.scene');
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

    // 幅ごとの置き場所：［この幅から、枠の形、使い道、枠の中の字］
    const uses = [[210, 'sign', '看板や表紙に', ''], [150, 'page', 'ページの見出しに', '和紙　製本　工房'], [100, 'card', '名刺に', '水曜定休'], [48, 'post', '封筒のすみに', '見本在中'], [0, 'tab', 'ブラウザのタブに', '朝霧　手すき和紙']];
    const size = new ResizeObserver(() => {
      const w = Math.round(place.clientWidth);
      const [, shape, where, text] = uses.find(([from]) => w >= from);
      scene.className = 'scene as-' + shape;
      scene.firstElementChild.textContent = text;
      note.textContent = w + 'px　' + where;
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
