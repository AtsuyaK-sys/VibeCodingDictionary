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
  prompt:'図書館のおはなし会のお知らせで、ふくろうの絵と見出しの線を、手描きのようにゆらして。SVGフィルターの feTurbulence と feDisplacementMap（scale 6）を、seed だけ変えて3つ用意し、CSSの animation で0.16秒ごとに切りかえて。日付など小さい字にはかけず、ボタンで、ゆれない線と比べられるようにして。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@800&display=swap&text=%E3%82%88%E3%82%8B%E3%81%AE%E3%81%8A%E3%81%AF%E3%81%AA%E3%81%97%E4%BC%9A">`,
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
] });
})();
