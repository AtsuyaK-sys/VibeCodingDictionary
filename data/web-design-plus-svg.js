/* Webデザイン・アニメーション辞典 — あとから足した項目：SVGで描く（WD は data/web-design-core.js） */
TABS.splice(TABS.findIndex((t) => t.id === 'loading'), 0, { id:'svg', label:'SVG・Canvas', icon:'✒',
  intro:'写真や普通のCSSだけでは作れない絵を、コードで描くタブです。<b>SVG</b>は、線や形を1つずつ持っている絵で、拡大してもぼけず、色や形を後から変えられます。<b>Canvas</b>は、JavaScriptで1こまずつ塗る紙で、数が多い絵や、指の動きに合わせて変わる絵に向いています。',
  sections:[] });

(function(){
WD.add('svg', { title:'絵と字に、手ざわりを出す（SVGフィルター）', note:'SVGの <code>&lt;filter&gt;</code> は、絵の上に「ゆがめる・色を置きかえる・光を当てる」を順に重ねる道具です。CSSから <code>filter:url(#名前)</code> と書けば、文字や写真にもかけられます。', items:[

/* ---------- 1. ふちがゆれる線 ---------- */
WD.item({
  cls:'fe-boil', name:'手で描いたように、ふちがゆれる線', en:'line boil (feTurbulence + feDisplacementMap)', tags:['SVGフィルター','手描き'], hint:'ボタンで比べる',
  desc:'まっすぐな線や丸のふちを、細かい模様でずらして<b>手描きの線</b>にし、ずれ方を1秒に6回ほど替える。紙に何枚も描いたアニメのように、線が生きて見える。絵本や子ども向けの催しに。',
  prompt:'図書館のおはなし会のお知らせで、ふくろうの絵と見出しの線を、手描きのようにゆらして。SVGフィルターの feTurbulence と feDisplacementMap（scale 6）を、seed だけ変えて3つ作り、CSSの animation で0.16秒ごとに切りかえて。日付など小さい字にはかけず、ゆれない線ともボタンで比べられるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@800&display=swap&text=%E3%82%88%E3%82%8B%E3%81%AE%E3%81%8A%E3%81%AF%E3%81%AA%E3%81%97%E4%BC%9A">`,
  html:`
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <!-- ずらし方だけがちがう、3枚のフィルター（seed が模様の番号） -->
      <filter id="fe-boil-1"><feTurbulence type="fractalNoise" baseFrequency=".024" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>
      <filter id="fe-boil-2"><feTurbulence type="fractalNoise" baseFrequency=".024" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>
      <filter id="fe-boil-3"><feTurbulence type="fractalNoise" baseFrequency=".024" numOctaves="2" seed="27"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter>
    </svg>
    <div class="drawn">
      <svg viewBox="0 0 150 200" role="img" aria-label="枝にとまって本を読む、ふくろう">
        <g stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="ink">
          <path d="M-200 183h350" fill="none"/><path d="M14 183q-12-18-32-18 4 18 32 18z" class="yellow"/>
          <path d="M34 46l-4-30 27 13M116 46l4-30-27 13" class="white"/>
          <path d="M75 22c-36 0-52 32-52 76 0 46 20 78 52 78s52-32 52-78c0-44-16-76-52-76z" class="white"/>
          <circle cx="54" cy="66" r="19" class="white"/><circle cx="96" cy="66" r="19" class="white"/>
          <path d="M69 84h12l-6 11z" class="yellow"/>
          <path d="M75 122q-22-13-46-5v36q24-8 46 5 22-13 46-5v-36q-24-8-46 5zM75 122v36" class="yellow"/>
          <path d="M22 100q-12 22 6 40M128 100q12 22-6 40M40 130l22 4M40 141l22 4M88 134l22-4M88 145l22-4" fill="none"/>
          <path d="M50 174v14M58 173v16M66 174v14M84 174v14M92 173v16M100 174v14" fill="none"/>
        </g>
        <circle cx="57" cy="71" r="7"/><circle cx="93" cy="71" r="7"/>
      </svg>
      <h5>よるの<br>おはなし会</h5>
    </div>
    <p>1月23日（土）<br>18時　絵本の部屋</p>
    <button type="button">定規の線にする</button>`,
  css:`
    .fe-boil{ --ground:#ef7058; --ink:#1c1a1a; --book:#ffd447; --title:clamp(22px, 7.6cqi, 34px); background:var(--ground); color:var(--ink); }

    /* ここが主役：3枚のフィルターを、ぱらぱらまんがのように順に当てる */
    .fe-boil .drawn{ animation:fe-boil-turn .48s step-end infinite; }
    @keyframes fe-boil-turn{
      0%{ filter:url(#fe-boil-1); }
      33.3%{ filter:url(#fe-boil-2); }
      66.6%{ filter:url(#fe-boil-3); }
    }
    /* 比べるため：フィルターを外すと、定規で引いたような線にもどる */
    .fe-boil.still .drawn{ animation:none; filter:none; }

    .fe-boil .drawn{ position:absolute; inset:0; }
    .fe-boil .drawn svg{ position:absolute; left:calc(25% - 62px); bottom:0; width:156px; height:208px; overflow:visible; }
    .fe-boil .ink{ stroke:var(--ink); } .fe-boil .white{ fill:#fff; } .fe-boil .yellow{ fill:var(--book); }
    .fe-boil h5{ position:absolute; left:calc(50% + 24px); top:20px; margin:0; font:800 var(--title)/1.35 "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "BIZ UDGothic", sans-serif; white-space:nowrap; }
    .fe-boil p{ position:absolute; left:calc(50% + 24px); top:calc(30px + var(--title) * 2.7); margin:0; font-size:13px; font-weight:700; line-height:1.6; white-space:nowrap; }
    .fe-boil button{ position:absolute; right:12px; bottom:12px; min-height:44px; padding:0 14px; border:0; border-radius:22px; background:var(--ink); color:#fff; font-size:13px; font-weight:700; cursor:pointer; }
    .fe-boil button:focus-visible{ outline:3px solid #fff; outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .fe-boil .drawn{ animation:none; filter:url(#fe-boil-1); } }`,
  js:(root) => {
    const button = root.querySelector('button');
    button.addEventListener('click', () => {
      const still = root.classList.toggle('still');
      button.textContent = still ? '手描きの線にする' : '定規の線にする';
    });
  },
}),

/* ---------- 2. デュオトーン ---------- */
WD.item({
  cls:'fe-duo', w:360, name:'写真を2色にそろえる（デュオトーン）', en:'duotone (feColorMatrix + feComponentTransfer)', tags:['SVGフィルター','写真'], hint:'色の組を選ぶ',
  desc:'写真を白黒にしてから、<b>暗い所と明るい所を、決めた2色に置きかえる</b>。撮った日も色もばらばらな写真が、ひと組に見える。催しや音楽のページで、写真を店の色にそろえたい時に。料理や服など、色が大事な写真には向かない。',
  prompt:'山を走る大会のトップに、色のちがう写真を3枚並べ、デュオトーンで2色にそろえて。SVGフィルターの feColorMatrix で白黒にし、feComponentTransfer の tableValues で、暗い所と明るい所を指定の2色へ。色の組は3つと「もとの色」から選べて、替わる時は左から0.5秒で塗りかわる。文字と地も同じ2色で。',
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

      <!-- 写真の代わりの絵。本物では <img> を使う -->
      <linearGradient id="fe-duo-a" x2="0" y2="1"><stop stop-color="#e8693a"/><stop offset=".6" stop-color="#ffc46b"/><stop offset="1" stop-color="#ffe9b8"/></linearGradient>
      <linearGradient id="fe-duo-b" x2="0" y2="1"><stop stop-color="#eaf3c4"/><stop offset=".6" stop-color="#9cc48a"/><stop offset="1" stop-color="#47733f"/></linearGradient>
      <linearGradient id="fe-duo-c" x2="0" y2="1"><stop stop-color="#5fa9df"/><stop offset="1" stop-color="#d9eefb"/></linearGradient>
      <linearGradient id="fe-duo-d" x2="0" y2="1"><stop stop-color="#cfe6f5"/><stop offset=".45" stop-color="#4f93c4"/><stop offset="1" stop-color="#123f66"/></linearGradient>
      <symbol id="fe-duo-ridge" viewBox="0 0 100 120" preserveAspectRatio="xMidYMid slice">
        <path fill="url(#fe-duo-a)" d="M0 0h100v120H0z"/><circle cx="70" cy="42" r="10" fill="#fff6da"/>
        <path fill="#f0a869" d="M0 62l14-9 12 7 16-15 13 12 15-8 14 10 16-7v68H0z"/>
        <path fill="#c96f4e" d="M0 76l18-10 16 9 20-14 18 13 12-6 16 8v44H0z"/>
        <path fill="#7a3a38" d="M0 96l22-7 24 3 26-11 28 7v32H0z"/>
        <path fill="#2e1a24" d="M0 112l30-9 26-12 20 5 24-9v33H0z"/>
        <g fill="none" stroke="#2e1a24" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M51 75l-3 9 5 4-1 6M48 84l-3 5-6 1M51 76l5 4 4-3M50 76l-6 2-1 4"/></g><circle cx="53" cy="70.5" r="2.7" fill="#2e1a24"/>
      </symbol>
      <symbol id="fe-duo-wood" viewBox="0 0 100 120" preserveAspectRatio="xMidYMid slice">
        <path fill="url(#fe-duo-b)" d="M0 0h100v120H0z"/>
        <path fill="#a3c78c" d="M6 36L7.9 47.5 6.9 46.6 9.8 59 7.9 58.1 11.6 70.5 8.8 69.6 13.5 82 -1.5 82 3.2 69.6 0.4 70.5 4.1 58.1 2.2 59 5.1 46.6 4.1 47.5zM18 28L19.9 41.5 18.9 40.4 21.8 55 19.9 53.9 23.6 68.5 20.8 67.4 25.5 82 10.5 82 15.2 67.4 12.4 68.5 16.1 53.9 14.2 55 17.1 40.4 16.1 41.5zM31 38L32.9 49 31.9 48.1 34.8 60 32.9 59.1 36.6 71 33.8 70.1 38.5 82 23.5 82 28.2 70.1 25.4 71 29.1 59.1 27.2 60 30.1 48.1 29.1 49zM42 32L43.9 44.5 42.9 43.5 45.8 57 43.9 56 47.6 69.5 44.8 68.5 49.5 82 34.5 82 39.2 68.5 36.4 69.5 40.1 56 38.2 57 41.1 43.5 40.1 44.5zM55 40L56.9 50.5 55.9 49.7 58.8 61 56.9 60.2 60.6 71.5 57.8 70.7 62.5 82 47.5 82 52.2 70.7 49.4 71.5 53.1 60.2 51.2 61 54.1 49.7 53.1 50.5zM67 30L68.9 43 67.9 42 70.8 56 68.9 55 72.6 69 69.8 68 74.5 82 59.5 82 64.2 68 61.4 69 65.1 55 63.2 56 66.1 42 65.1 43zM80 36L81.9 47.5 80.9 46.6 83.8 59 81.9 58.1 85.6 70.5 82.8 69.6 87.5 82 72.5 82 77.2 69.6 74.4 70.5 78.1 58.1 76.2 59 79.1 46.6 78.1 47.5zM93 28L94.9 41.5 93.9 40.4 96.8 55 94.9 53.9 98.6 68.5 95.8 67.4 100.5 82 85.5 82 90.2 67.4 87.4 68.5 91.1 53.9 89.2 55 92.1 40.4 91.1 41.5zM0 80h100v20H0z"/>
        <path fill="#5f9160" d="M10 32L12.4 45.2 11.2 43.9 14.8 58.4 12.4 57.1 17.2 71.6 13.6 70.3 19.6 84.8 14.8 83.5 22 98 -2 98 5.2 83.5 0.4 84.8 6.4 70.3 2.8 71.6 7.6 57.1 5.2 58.4 8.8 43.9 7.6 45.2zM29 44L31.4 54.8 30.2 53.7 33.8 65.6 31.4 64.5 36.2 76.4 32.6 75.3 38.6 87.2 33.8 86.1 41 98 17 98 24.2 86.1 19.4 87.2 25.4 75.3 21.8 76.4 26.6 64.5 24.2 65.6 27.8 53.7 26.6 54.8zM73 40L75.4 51.6 74.2 50.4 77.8 63.2 75.4 62 80.2 74.8 76.6 73.6 82.6 86.4 77.8 85.2 85 98 61 98 68.2 85.2 63.4 86.4 69.4 73.6 65.8 74.8 70.6 62 68.2 63.2 71.8 50.4 70.6 51.6zM92 28L94.4 42 93.2 40.6 96.8 56 94.4 54.6 99.2 70 95.6 68.6 101.6 84 96.8 82.6 104 98 80 98 87.2 82.6 82.4 84 88.4 68.6 84.8 70 89.6 54.6 87.2 56 90.8 40.6 89.6 42zM0 96h100v24H0z"/>
        <path fill="#f0e2ac" d="M50 82q9 8 0 16-14 10-16 22h38q0-12-10-22-8-8-6-16z"/>
        <path fill="#17402d" d="M2 22L5.3 39.3 3.7 37.3 8.7 56.7 5.3 54.6 12 74 7 71.9 15.3 91.3 8.7 89.3 18.7 108.7 10.3 106.6 22 126 -18 126 -6.3 106.6 -14.7 108.7 -4.7 89.3 -11.3 91.3 -3 71.9 -8 74 -1.3 54.6 -4.7 56.7 0.3 37.3 -1.3 39.3zM99 14L102.3 32.7 100.7 30.4 105.7 51.3 102.3 49.1 109 70 104 67.8 112.3 88.7 105.7 86.4 115.7 107.3 107.3 105.1 119 126 79 126 90.7 105.1 82.3 107.3 92.3 86.4 85.7 88.7 94 67.8 89 70 95.7 49.1 92.3 51.3 97.3 30.4 95.7 32.7z"/>
      </symbol>
      <symbol id="fe-duo-lake" viewBox="0 0 100 120" preserveAspectRatio="xMidYMid slice">
        <path fill="url(#fe-duo-c)" d="M0 0h100v70H0z"/>
        <path fill="#5b7fa3" d="M0 56l16-14 12 9L56 18l22 27 9-7 13 12v22H0z"/>
        <path fill="#fff" d="M56 18l16 20-7-1-5 7-6-8-6 6-8-2z"/><path fill="#fff" d="M16 42l7 5-5 1-3 4-4-4-4 1z"/>
        <path fill="url(#fe-duo-d)" d="M0 68h100v52H0z"/>
        <path fill="#17324a" d="M0 60l4-9 4 9 4-12 5 14 4-7 4 9h75v6H0zM74 64l4-12 4 9 5-15 5 13 4-7 4 12v6H74z"/>
        <path fill="#fff" opacity=".55" d="M44 76h26v1.6H44zM36 84h38v1.8H36zM48 93h20v2H48z"/>
        <path fill="#c43d2b" d="M20 97h30q-4 8-8 8H28q-5 0-8-8z"/><path stroke="#f3e2c0" stroke-width="1.8" d="M46 90L31 108"/>
      </symbol>
    </svg>
    <h5>稜線トレイル<span>5月16日（日）</span></h5>
    <ul>
      <li><div><svg><use href="#fe-duo-ridge"/></svg><svg><use href="#fe-duo-ridge"/></svg></div>尾根 50km</li>
      <li><div><svg><use href="#fe-duo-wood"/></svg><svg><use href="#fe-duo-wood"/></svg></div>森 30km</li>
      <li><div><svg><use href="#fe-duo-lake"/></svg><svg><use href="#fe-duo-lake"/></svg></div>湖 10km</li>
    </ul>
    <fieldset>
      <legend>写真の色</legend>
      <label style="--a:#5e0f1e; --b:#ffd39a"><input type="radio" name="fe-duo" checked><span>朝焼け</span></label>
      <label style="--a:#0d3a2c; --b:#e2f28e"><input type="radio" name="fe-duo"><span>若葉</span></label>
      <label style="--a:#14265a; --b:#ffbeaa"><input type="radio" name="fe-duo"><span>夜明け</span></label>
      <label class="own" style="--a:#2b2f2e; --b:#ffffff"><input type="radio" name="fe-duo"><span>もとの色</span></label>
    </fieldset>`,
  css:`
    .fe-duo{ --dark:#2b2f2e; --light:#fff; display:grid; grid-template-rows:auto 1fr auto; background:var(--dark); color:var(--light); transition:background .5s, color .5s; }
    .fe-duo h5{ display:flex; justify-content:space-between; align-items:baseline; margin:0; padding:9px 14px 7px; font:900 21px/1.4 "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; letter-spacing:.04em; }
    .fe-duo h5 span{ font-size:13px; letter-spacing:0; }

    /* 同じ写真を2枚重ねておき、新しい色の1枚を、左から広げる */
    .fe-duo ul{ display:grid; grid-template-columns:repeat(3, 1fr); gap:3px; min-height:0; margin:0; padding:0; list-style:none; }
    .fe-duo li{ display:grid; grid-template-rows:1fr auto; min-height:0; font-size:13px; font-weight:700; line-height:26px; text-align:center; }
    .fe-duo li div{ position:relative; min-height:0; }
    .fe-duo li svg{ position:absolute; inset:0; width:100%; height:100%; }

    .fe-duo fieldset{ display:grid; grid-template-columns:repeat(4, 1fr); min-width:0; margin:0; padding:2px 6px 6px; border:0; }
    .fe-duo legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-duo label{ display:grid; justify-items:center; align-content:center; gap:3px; min-height:50px; color:#fff; font-size:12px; font-weight:700; line-height:1.4; cursor:pointer; }
    .fe-duo input{ appearance:none; width:26px; height:26px; margin:0; border:2px solid #fff; border-radius:50%; background:linear-gradient(135deg, var(--a) 50%, var(--b) 50%); cursor:pointer; }
    .fe-duo .own input{ background:conic-gradient(#f0a04b 0 33%, #6fa05e 0 66%, #5fa9df 0); }
    .fe-duo input:checked{ outline:2px solid #fff; outline-offset:2px; }
    .fe-duo input:focus-visible{ outline:5px solid #fff; outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .fe-duo{ transition:none; } }`,
  js:(root) => {
    const photos = [...root.querySelectorAll('li div')], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    let turn = 0;
    const paint = (label) => {
      const own = label.classList.contains('own'), [dark, light] = ['--a', '--b'].map((k) => label.style.getPropertyValue(k).trim());
      const from = rgb(dark), to = rgb(light);
      turn = 1 - turn;   // 2つのフィルターを、かわりばんこに使う
      // 暗い所（左）から明るい所（右）へ、5つの明るさごとの色。真ん中を急にすると、写真がくっきりする
      root.querySelectorAll('#fe-duo-' + turn + ' feComponentTransfer > *').forEach((f, i) => f.setAttribute('tableValues', [0, .1, .5, .9, 1].map((m) => (from[i] + (to[i] - from[i]) * m).toFixed(3)).join(' ')));
      root.style.setProperty('--dark', dark);
      root.style.setProperty('--light', light);
      photos.forEach((box, i) => {
        const next = box.children[0];
        box.append(next);   // 下の1枚を上に出して、新しい色にする
        next.style.filter = own ? 'none' : 'url(#fe-duo-' + turn + ')';
        if (!calm) next.animate({ clipPath:['inset(0 100% 0 0)', 'inset(0 0% 0 0)'] }, { duration:500, delay:i * 90, easing:'cubic-bezier(.3,.7,.2,1)', fill:'backwards' });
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
  cls:'fe-koi', name:'水の中のように、絵がゆらぐ', en:'underwater ripple (feDisplacementMap)', tags:['SVGフィルター','水'], hint:'波の強さを変える',
  desc:'大きな波の模様で絵をずらし、その<b>模様だけをゆっくり動かす</b>と、水の底を見ているようにゆらぐ。水面にうかぶ物や文字は、ずらさずに上へ重ねる。池・海・プールの場面や、夢のような場面に。',
  prompt:'錦鯉の品評会のページで、池の底の石と泳ぐ鯉を、水面ごしに見たようにゆらして。SVGフィルターの feTurbulence（横に長い波）と feDisplacementMap を絵全体にかけ、模様だけを8秒ほどかけて動かす。水面の葉と文字はゆらさず、その上に置いて。波の強さはつまみで変えられるように。',
  html:`
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <filter id="fe-koi-wave" x="0" y="0" width="100%" height="100%">
        <!-- 大きな波の模様で、絵をずらす -->
        <feTurbulence type="fractalNoise" baseFrequency=".012 .032" numOctaves="1" seed="4" result="wave"/>
        <feDisplacementMap in="SourceGraphic" in2="wave" scale="30" xChannelSelector="R" yChannelSelector="G" result="water"/>
        <!-- 水面で光る、細い網の目 -->
        <feTurbulence type="turbulence" baseFrequency=".014 .03" numOctaves="1" seed="8"/>
        <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -5 0 0 0 .3" result="light"/>
        <feMerge><feMergeNode in="water"/><feMergeNode in="light"/></feMerge>
      </filter>
    </svg>
    <div class="pond"><div class="wave"><div class="under">
      <svg class="bed" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="#0b4a50"><ellipse cx="60" cy="70" rx="34" ry="22"/><ellipse cx="150" cy="240" rx="42" ry="24"/><ellipse cx="300" cy="60" rx="46" ry="26"/><ellipse cx="350" cy="210" rx="38" ry="26"/><ellipse cx="230" cy="150" rx="30" ry="18"/></g>
        <g fill="#1d7472"><ellipse cx="100" cy="96" rx="22" ry="14"/><ellipse cx="38" cy="200" rx="30" ry="18"/><ellipse cx="210" cy="50" rx="26" ry="15"/><ellipse cx="270" cy="236" rx="34" ry="18"/><ellipse cx="340" cy="130" rx="20" ry="13"/><ellipse cx="110" cy="180" rx="18" ry="11"/></g>
        <g fill="#2f8d84"><ellipse cx="178" cy="108" rx="13" ry="8"/><ellipse cx="68" cy="140" rx="12" ry="8"/><ellipse cx="300" cy="180" rx="14" ry="9"/><ellipse cx="222" cy="206" rx="11" ry="7"/></g>
      </svg>
      <svg class="koi one" viewBox="0 0 200 80" role="img" aria-label="紅白の鯉">
        <g fill="#fff" opacity=".78"><path d="M42 40C28 33 14 20 2 18c7 9 9 16 9 22s-2 13-9 22c12-2 26-15 40-22zM142 22C134 6 118-2 106 1c4 10 14 19 24 23zM142 58c-8 16-24 24-36 21 4-10 14-19 24-23zM92 22c-6-9-16-13-24-11 4 7 10 13 17 15zM92 58c-6 9-16 13-24 11 4-7 10-13 17-15z"/></g>
        <path fill="#fff" d="M190 40c-5-13-26-21-56-22-34-1-68 8-98 19v6c30 11 64 20 98 19 30-1 51-9 56-22z"/>
        <path fill="#e23a1e" d="M176 27c-10-5-22-7-30-7-6 8-7 14-6 20s0 12 6 20c8 0 20-2 30-7-5-8-6-18 0-26zM128 18c-12 0-25 2-34 4-3 10 4 14 2 24-2 8 6 12 14 15 7 1 13 1 18 1 5-9-6-14-3-24 2-8 7-12 3-20zM74 27c-8 2-17 5-24 7-2 6 0 9 5 11 10 3 21 0 23-7 1-4-1-8-4-11z"/>
        <path fill="none" stroke="#c9c2b8" stroke-width="2" stroke-linecap="round" d="M128 40H72"/>
        <circle cx="173" cy="25" r="3" fill="#1a1a1a"/><circle cx="173" cy="55" r="3" fill="#1a1a1a"/>
      </svg>
      <svg class="koi two" viewBox="0 0 200 80" role="img" aria-label="黄金の鯉">
        <g fill="#ffd98a" opacity=".78"><path d="M42 40C28 33 14 20 2 18c7 9 9 16 9 22s-2 13-9 22c12-2 26-15 40-22zM142 22C134 6 118-2 106 1c4 10 14 19 24 23zM142 58c-8 16-24 24-36 21 4-10 14-19 24-23zM92 22c-6-9-16-13-24-11 4 7 10 13 17 15zM92 58c-6 9-16 13-24 11 4-7 10-13 17-15z"/></g>
        <path fill="#f3a71f" d="M190 40c-5-13-26-21-56-22-34-1-68 8-98 19v6c30 11 64 20 98 19 30-1 51-9 56-22z"/>
        <path fill="none" stroke="#c87b0c" stroke-width="2" stroke-linecap="round" d="M128 40H72"/>
        <circle cx="173" cy="25" r="3" fill="#1a1a1a"/><circle cx="173" cy="55" r="3" fill="#1a1a1a"/>
      </svg>
    </div></div></div>
    <svg class="leaf" viewBox="0 0 120 90" aria-hidden="true"><path fill="#08363a" opacity=".5" d="M66 50l44-12a46 30 0 1 1-16-18z"/><path fill="#8fc24a" d="M60 40l44-12a46 30 0 1 1-16-18z"/><path fill="none" stroke="#5f9430" stroke-width="2" d="M60 40L18 32M60 40L28 58M60 40l2 26M60 40l30 14M60 40L46 14"/></svg>
    <h5>錦鯉の品評会<span>十月二十四日　日曜</span></h5>
    <label>波の強さ<input type="range" min="0" max="60" value="30"></label>`,
  css:`
    .fe-koi{ --deep:#0f5f60; --shade:#08363a; --leaf:#8fc24a; background:var(--deep); color:#fff; }

    /* ここが主役：模様の付いた外側を動かし、中の絵は反対へ同じだけ動かす。絵は止まったまま、波だけが流れる */
    .fe-koi .pond{ position:absolute; inset:0; overflow:hidden; }
    .fe-koi .wave{ position:absolute; inset:-70px; filter:url(#fe-koi-wave); animation:fe-koi-x 8s ease-in-out infinite alternate, fe-koi-y 5s ease-in-out -2s infinite alternate; }
    .fe-koi .under{ position:absolute; inset:0; animation:fe-koi-x 8s ease-in-out infinite alternate, fe-koi-y 5s ease-in-out -2s infinite alternate; --x:-1; }
    @keyframes fe-koi-x{ from{ translate:calc(var(--x, 1) * -48px); } to{ translate:calc(var(--x, 1) * 48px); } }
    @keyframes fe-koi-y{ from{ transform:translateY(calc(var(--x, 1) * -40px)); } to{ transform:translateY(calc(var(--x, 1) * 40px)); } }

    .fe-koi .bed{ position:absolute; inset:0; width:100%; height:100%; }
    .fe-koi .koi{ position:absolute; width:190px; overflow:visible; filter:drop-shadow(6px 12px 3px rgb(3 34 38/.45)); }
    .fe-koi .one{ left:calc(50% - 142px); top:168px; rotate:-14deg; animation:fe-koi-swim 9s ease-in-out infinite alternate; }
    .fe-koi .two{ left:calc(50% - 90px); top:92px; width:134px; rotate:172deg; animation:fe-koi-swim 11s ease-in-out -4s infinite alternate; }
    @keyframes fe-koi-swim{ to{ transform:translateX(58px) rotate(-7deg); } }

    .fe-koi .leaf{ position:absolute; left:-26px; top:-16px; width:120px; }
    .fe-koi h5{ position:absolute; right:0; top:0; bottom:0; margin:0; padding:16px 14px; background:var(--shade); font:600 23px/1.3 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.1em; writing-mode:vertical-rl; }
    .fe-koi h5 span{ display:block; font-size:13px; letter-spacing:.12em; }
    .fe-koi label{ position:absolute; left:0; bottom:0; display:flex; align-items:center; gap:10px; width:100%; height:44px; padding:0 14px; background:var(--shade); font-size:13px; font-weight:700; }
    .fe-koi input{ width:120px; height:44px; margin:0; accent-color:var(--leaf); cursor:pointer; }
    .fe-koi input:focus-visible{ outline:3px solid #fff; outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .fe-koi *{ animation:none !important; } }`,
  js:(root) => {
    const map = root.querySelector('feDisplacementMap');
    root.querySelector('input').addEventListener('input', (e) => map.setAttribute('scale', e.target.value));
  },
}),
] });
})();
