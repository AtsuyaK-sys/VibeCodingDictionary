/* Webデザイン・アニメーション辞典 — あとから足した項目：CSSの道具箱（data/web-design-core.js の型で書く） */
(function(){
const SEEN = '2026年12月28日';

WD.add('css', { title:'そろえる・くっつける・知らせる', note:'前は JavaScript や手作業が要ったことを、CSSだけで済ませる道具です。見本を押すと、何が変わるかをその場で確かめられます。', items:[

/* ---------- 1. subgrid ---------- */
WD.item({
  cls:'wd-sub', w:320, name:'subgrid（中身の段をそろえる）', en:'subgrid', tags:['Grid','カード一覧'], hint:'ボタンを押す',
  desc:'横に並んだカードの<b>中身どうしの高さ</b>をそろえる。名前が2行のカードが混ざっても、説明と値段が同じ線に並ぶ。ふつうの Grid でそろうのは、カードの外側だけ。',
  prompt:'商品カードを3枚、CSS Grid で横に並べて。商品名の行数が違っても、「名前・説明・値段」の段が3枚でそろうように、カードを grid-row: span 3、grid-template-rows: subgrid にして。',
  html:`
    <ul class="shelf">
      <li><b>塩パン</b><span>有塩バター<wbr>を包む</span><em>180円</em></li>
      <li><b>いちじくの<wbr>バゲット</b><span>赤ワインで<wbr>煮た実</span><em>620円</em></li>
      <li><b>あんパン</b><span>粒あん</span><em>240円</em></li>
    </ul>
    <button type="button" aria-pressed="true">段をそろえる</button>`,
  css:`
    .wd-sub{ --ink:#3b2314; --crust:#b4561b; --flour:#f3dfbf; display:grid; align-content:space-between; justify-items:start; padding:12px 12px 10px; background:var(--flour); color:var(--ink); }
    .wd-sub .shelf{ display:grid; width:100%; grid-template-columns:repeat(3, minmax(0, 1fr)); grid-template-rows:auto auto auto; column-gap:8px; margin:0; padding:0; list-style:none; }

    /* ここが主役：カードは3段ぶんの高さを取り、段の線を親からもらう */
    .wd-sub li{ display:grid; grid-row:span 3; grid-template-rows:subgrid; row-gap:0; }
    /* 比べるため：段を親からもらわず、カードごとに決める */
    .wd-sub .shelf.own li{ grid-template-rows:auto auto 1fr; }

    .wd-sub li{ background:#fffaf0; border-top:5px solid var(--crust); }
    .wd-sub li > *{ padding:7px 7px; line-height:1.45; word-break:keep-all; overflow-wrap:anywhere; }
    .wd-sub b{ font-size:13px; }
    .wd-sub span{ font-size:12px; border-top:1px solid #d9b98a; }
    .wd-sub em{ font-size:15px; font-style:normal; font-weight:700; line-height:1.4; border-top:1px solid #d9b98a; font-variant-numeric:tabular-nums; }
    .wd-sub button{ position:relative; min-height:44px; padding:0 14px 0 34px; border:0; border-radius:3px; background:var(--ink); color:#fff; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-sub button::before{ content:""; position:absolute; left:12px; top:50%; width:14px; height:14px; margin-top:-7px; border:2px solid #fff; border-radius:2px; }
    .wd-sub button[aria-pressed=true]::before{ background:linear-gradient(#fff 0 0) center / 6px 6px no-repeat; }
    .wd-sub button:focus-visible{ outline:3px solid var(--crust); outline-offset:2px; }`,
  js:(root) => {
    const shelf = root.querySelector('.shelf'), button = root.querySelector('button');
    button.addEventListener('click', () => {
      const own = shelf.classList.toggle('own');
      button.setAttribute('aria-pressed', String(!own));
    });
  },
  source:[['Web Platform Status（subgrid）', 'https://webstatus.dev/features/subgrid'], ['MDN サブグリッド', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Grid_layout/Subgrid']], checked:SEEN,
  meta:[['使えるブラウザ', '2023年9月から、主なブラウザの全部で使える']],
}),

/* ---------- 2. shape-outside ---------- */
WD.item({
  cls:'wd-nigiri', w:320, name:'shape-outside（形に沿って文を流す）', en:'shape-outside', tags:['float','雑誌の紙面'], hint:'ボタンを押す',
  desc:'三角や丸の切り抜きの<b>形に沿って、文が回りこむ</b>。ふつうは絵のまわりが四角くあくが、これなら角のすき間にも文が入り、雑誌のような紙面になる。<code>float</code> した要素にだけ効く。',
  prompt:'記事の左に三角のおにぎりの絵を float: left で置いて、本文が右の斜めの線に沿って回りこむようにして。絵の形と同じ polygon() を shape-outside に書き、文との間は shape-margin で10pxあけて。',
  html:`
    <svg class="nigiri" viewBox="0 0 148 136" role="img" aria-label="海苔を巻いたおにぎり">
      <path d="M74 4c10 0 15 6 20 14l46 86c8 16 0 28-16 28H24C8 132 0 120 8 104l46-86C59 10 64 4 74 4z" fill="#fff"/>
      <path d="M46 78h56v54H46z" fill="#1d2320"/>
    </svg>
    <p>おにぎりは、にぎりすぎない。手のひらで転がし、かどを三つ付ける。ほろりとほどければいい。海苔は、食べる時に。</p>
    <button type="button" aria-pressed="true">形に沿わせる</button>`,
  css:`
    .wd-nigiri{ --nori:#1d2320; padding:14px 14px 0; background:#f4b92e; color:var(--nori); }

    /* ここが主役：文がよける形を、絵の形と同じにする */
    .wd-nigiri .nigiri{
      float:left; width:160px; height:147px;
      shape-outside:polygon(38% 0, 62% 0, 100% 76%, 100% 100%, 0 100%, 0 76%);
      shape-margin:10px;
      transition:shape-outside .5s cubic-bezier(.3,.7,.2,1);
    }
    /* 比べるため：よける形を四角にする（点の数が同じなら、なめらかに変わる） */
    .wd-nigiri.box .nigiri{ shape-outside:polygon(0 0, 100% 0, 100% 76%, 100% 100%, 0 100%, 0 76%); }

    .wd-nigiri p{ margin:0; font-size:13px; font-weight:700; line-height:1.62; }
    .wd-nigiri button{ position:absolute; right:12px; bottom:10px; min-height:44px; padding:0 14px 0 34px; border:0; border-radius:4px; background:var(--nori); color:#fff; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-nigiri button::before{ content:""; position:absolute; left:13px; top:50%; margin-top:-6px; border:solid transparent; border-width:0 7px 12px; border-bottom-color:#fff; opacity:.35; }
    .wd-nigiri button[aria-pressed=true]::before{ opacity:1; }
    .wd-nigiri button:focus-visible{ outline:3px solid var(--nori); outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .wd-nigiri .nigiri{ transition:none; } }`,
  js:(root) => {
    const button = root.querySelector('button');
    button.addEventListener('click', () => {
      const box = root.classList.toggle('box');
      button.setAttribute('aria-pressed', String(!box));
    });
  },
  source:[['Web Platform Status（shapes）', 'https://webstatus.dev/features/shapes'], ['MDN shape-outside', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/shape-outside']], checked:SEEN,
  meta:[['使えるブラウザ', '2020年1月から、主なブラウザの全部で使える']],
}),

/* ---------- 3. カウンター ---------- */
WD.item({
  cls:'wd-count', name:'CSSカウンター（番号を自動で付ける）', en:'CSS counters', tags:['手順','漢数字'], hint:'印を外す',
  desc:'手順や章の番号を、文に書かずに<b>CSSで数えて付ける</b>。途中の1つを足しても外しても、後ろの番号がひとりでに直る。漢数字や「其の三」のような形も選べる。',
  prompt:'作り方の手順リストに、CSSカウンターで「一、二、三…」の漢数字の番号を付けて。counter-increment と counter(step, cjk-ideographic) を使い、手順を足したり消したりしても番号が自動で直るようにして。',
  html:`
    <h5>だし巻き卵</h5>
    <ol>
      <li>卵3個に、だしを大さじ4</li>
      <li class="extra">青ねぎを、小口に切って混ぜる</li>
      <li>油をひき、3回に分けて流す</li>
      <li>巻きすで包み、5分おく</li>
    </ol>
    <label><input type="checkbox" checked> 青ねぎを入れる</label>`,
  css:`
    .wd-count{ --egg:#f2b705; --ink:#1f2a44; padding:14px 16px; background:#fff; color:var(--ink); }
    .wd-count ol{ counter-reset:step; margin:0; padding:0; list-style:none; }

    /* ここが主役：li が1つ来るたびに1つ数え、その数を漢数字で出す */
    .wd-count li{ counter-increment:step; }
    .wd-count li::before{ content:counter(step, cjk-ideographic); }

    .wd-count h5{ margin:0 0 6px; padding-bottom:6px; border-bottom:3px solid var(--egg); font:700 17px/1.4 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .wd-count li{ display:grid; grid-template-columns:36px 1fr; align-items:baseline; padding:7px 0; border-bottom:1px solid #d5d9e2; font-size:14.5px; line-height:1.6; }
    .wd-count li[hidden]{ display:none; }
    .wd-count li::before{ padding-left:6px; font:600 17px/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .wd-count .extra{ background:#fff3c2; animation:wd-count-in .35s cubic-bezier(.2,.8,.2,1); }
    .wd-count label{ position:absolute; right:14px; top:4px; display:flex; gap:6px; align-items:center; min-height:44px; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-count input{ width:18px; height:18px; margin:0; accent-color:var(--ink); }
    .wd-count input:focus-visible{ outline:3px solid var(--ink); outline-offset:2px; }
    @keyframes wd-count-in{ from{ opacity:0; transform:translateY(-10px); } }
    @media (prefers-reduced-motion:reduce){ .wd-count .extra{ animation:none; } }`,
  js:(root) => {
    const extra = root.querySelector('.extra');
    root.querySelector('input').addEventListener('change', (e) => { extra.hidden = !e.target.checked; });
  },
  source:[['MDN CSSカウンターの使用', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Counter_styles/Using_counters'], ['Web Platform Status（counters）', 'https://webstatus.dev/features/counters']], checked:SEEN,
  meta:[['使えるブラウザ', '2015年7月から、主なブラウザの全部で使える']],
}),

/* ---------- 4. アンカー配置 ---------- */
WD.item({
  cls:'wd-tie', w:320, name:'アンカー配置（吹き出しをくっつける）', en:'CSS anchor positioning', tags:['吹き出し','新しめ'], hint:'小鉢と棚を押す',
  desc:'吹き出しやメニューを、<b>元のボタンに結び付けて置く</b>。ボタンが動けば付いてきて、場所が無ければ、ひとりでに反対の側へ出る。前は JavaScript で測っていた仕事。',
  prompt:'食堂の小鉢を3つ並べ、押すと、使っている材料の吹き出しがその小鉢にくっついて出るようにして。CSSのアンカー配置（anchor-name / position-anchor / position-area: block-end）で結び付け、下に場所が無い時は position-try-fallbacks: flip-block で上に出して。ほかの小鉢の名前と値段はかくさず、外を押すか Esc で閉じて。使えないブラウザでは、空いている側に固定して出して。',
  html:`
    <div class="case">
      <ul>
        <li><button type="button" aria-expanded="false" data-a="大豆、小麦">
          <svg viewBox="0 0 76 46" aria-hidden="true"><path d="M20 12l14-7 24 5-14 8z" fill="#fff"/><path d="M20 12v16l24 7V18z" fill="#f1efe6"/><path d="M44 18v17l14-8V10z" fill="#dcd9cc"/><path d="M33 10l6-3 7 2-6 4z" fill="#d9a93f"/><path d="M27 13h3M46 12h3M38 15h3" stroke="#3f8a3a" stroke-width="3"/><path class="dish" d="M4 27h68c-3 11-14 16-34 16S7 38 4 27z"/></svg>
          <b>冷奴</b><span>180円</span></button></li>
        <li><button type="button" aria-expanded="false" data-a="卵、小麦、大豆">
          <svg viewBox="0 0 76 46" aria-hidden="true"><g fill="#f7cb4d" stroke="#d6962a" stroke-width="2"><rect x="13" y="8" width="26" height="23" rx="8"/><rect x="36" y="10" width="26" height="23" rx="8"/></g><g fill="none" stroke="#d6962a" stroke-width="2" stroke-linecap="round"><path d="M32 20c0-7-12-7-12 0 0 5 8 5 8 0"/><path d="M55 22c0-7-12-7-12 0 0 5 8 5 8 0"/></g><path class="dish" d="M4 31h68c-3 8-12 12-34 12S7 39 4 31z"/></svg>
          <b>だし巻き</b><span>260円</span></button></li>
        <li><button type="button" aria-expanded="false" data-a="えび、卵、小麦">
          <svg viewBox="0 0 76 46" aria-hidden="true"><g fill="#ef7f4f"><circle cx="24" cy="21" r="10"/><circle cx="52" cy="21" r="10"/><circle cx="38" cy="14" r="11"/></g><g fill="none" stroke="#ffd2b8" stroke-width="2.5" stroke-linecap="round"><path d="M32 11c1-3 4-4 7-4M18 19c0-3 2-5 5-5M46 19c0-3 2-5 5-5"/></g><path class="dish" d="M6 24h64c-1 13-12 19-32 19S7 37 6 24z"/></svg>
          <b>えび団子</b><span>340円</span></button></li>
      </ul>
      <p class="tip" role="status" hidden></p>
    </div>
    <footer><h5>きょうの小鉢</h5><button type="button" class="move">棚を上げる</button></footer>`,
  css:`
    .wd-tie{ --ai:#1d3557; --beni:#b3202c; --wall:#c4d3db; display:grid; grid-template-rows:minmax(0, 1fr) 48px; background:var(--wall); color:var(--ai); }

    /* ここが主役：開いている小鉢に名前を付け、吹き出しをその名前に結び付ける */
    .wd-tie li button[aria-expanded=true]{ anchor-name:--wd-tie; }
    .wd-tie .tip{ position:absolute; inset:0 12px auto; }                 /* 使えないブラウザでは、棚の無い側に固定 */
    .wd-tie .up + .tip{ inset:auto 12px 0; }
    @supports (position-area:block-end){
      .wd-tie .tip, .wd-tie .up + .tip{ inset:auto; margin-inline:12px; position-anchor:--wd-tie; position-area:block-end; position-try-fallbacks:flip-block; }
    }

    .wd-tie .case{ position:relative; overflow:hidden; }              /* この枠からはみ出す時に、反対の側へ出る */
    .wd-tie ul{ display:grid; grid-template-columns:repeat(3, 1fr); margin:70px 0 0; padding:0 12px; border-bottom:8px solid #7b4a25; list-style:none; transition:margin .6s cubic-bezier(.4,0,.2,1); }
    .wd-tie ul.up{ margin-top:0; }
    .wd-tie li button{ display:grid; justify-items:center; align-content:end; width:100%; height:104px; padding:0 0 6px; border:0; background:none; color:inherit; font-size:13px; line-height:1.4; cursor:pointer; font-variant-numeric:tabular-nums; }
    .wd-tie li button[aria-expanded=true]{ background:var(--beni); color:#fff; }
    .wd-tie svg{ width:76px; height:46px; margin-bottom:5px; } .wd-tie .dish{ fill:var(--ai); } .wd-tie [aria-expanded=true] .dish{ fill:#fff; }
    .wd-tie .tip{ z-index:1; margin-block:0; padding:9px 14px; background:var(--beni); color:#fff; font-size:13.5px; font-weight:700; line-height:1.5; white-space:nowrap; }
    .wd-tie .tip[hidden]{ display:none; }

    .wd-tie footer{ display:flex; justify-content:space-between; align-items:center; padding:0 2px 0 14px; background:var(--ai); color:#fff; }
    .wd-tie h5{ margin:0; font:700 16px/1.5 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.1em; }
    .wd-tie .move{ min-height:44px; padding:0 14px; border:0; background:#fff; color:var(--ai); font-size:13px; font-weight:700; cursor:pointer; }
    .wd-tie button:focus-visible{ outline:3px solid var(--ai); outline-offset:-4px; }
    .wd-tie li button[aria-expanded=true]:focus-visible{ outline-color:#fff; }
    @media (prefers-reduced-motion:reduce){ .wd-tie ul{ transition:none; } }`,
  js:(root) => {
    const tip = root.querySelector('.tip'), shelf = root.querySelector('ul'), move = root.querySelector('.move'), dishes = [...root.querySelectorAll('li button')];
    const open = (b) => {
      dishes.forEach((x) => x.setAttribute('aria-expanded', String(x === b)));
      tip.hidden = !b;
      if (b) tip.textContent = `${b.dataset.a}を使っています`;
    };
    dishes.forEach((b) => b.addEventListener('click', () => open(b.getAttribute('aria-expanded') === 'true' ? null : b)));
    // 外を押すか、Esc で閉じる
    const outside = (e) => { if (!root.contains(e.target) || !e.target.closest('button')) open(null); };
    const esc = (e) => { if (e.key === 'Escape') open(null); };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', esc);

    // 見本のため：棚を動かして、吹き出しが付いてくる所と、反対の側へ出る所を見せる
    move.addEventListener('click', () => { move.textContent = shelf.classList.toggle('up') ? '棚を下げる' : '棚を上げる'; });
    open(dishes[1]);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', esc); };
  },
  source:[['Web Platform Status（anchor positioning）', 'https://webstatus.dev/features/anchor-positioning'], ['MDN CSS アンカー位置指定', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Anchor_positioning/Using']], checked:SEEN,
  meta:[['使えるブラウザ', '2026年12月に、主なブラウザの全部がそろった。まだ新しいので、使えない時の置き場所も書いておく']],
}),

/* ---------- 5. color-mix ---------- */
WD.item({
  cls:'wd-mix', name:'color-mix()（1色から色をそろえる）', en:'color-mix()', tags:['配色','テーマ'], hint:'色を選ぶ',
  desc:'もとの色を1つ決めれば、<b>うすい地・線・乗せた時の濃い色</b>を混ぜて作れる。色を替えたい時に直すのは1か所だけ。店ごと・季節ごとに色が変わる画面に。',
  prompt:'予約カードの色を、CSS変数 --main の1色だけから作って。地は color-mix(in oklab, var(--main) 14%, white)、線は 45%、ボタンはそのまま、ボタンに乗せた時は黒を25%、文字は黒を65%混ぜて。--main を替えると全部の色が変わるようにして。',
  html:`
    <article>
      <h5>陶芸の体験教室</h5>
      <p>1月16日（土）10時から　残り3席</p>
      <button type="button">席をとる</button>
      <ul aria-label="混ぜて作った色"><li>地<b>14%</b></li><li>線<b>45%</b></li><li>濃<b>75%</b></li></ul>
    </article>
    <fieldset>
      <legend>もとの色</legend>
      <label style="--c:#a63a1e"><input type="radio" name="wd-mix" value="#a63a1e" checked><span>鉄赤</span></label>
      <label style="--c:#1f5f5b"><input type="radio" name="wd-mix" value="#1f5f5b"><span>織部</span></label>
      <label style="--c:#2c4a8a"><input type="radio" name="wd-mix" value="#2c4a8a"><span>呉須</span></label>
      <label style="--c:#6b5310"><input type="radio" name="wd-mix" value="#6b5310"><span>飴釉</span></label>
    </fieldset>`,
  css:`
    /* ここが主役：決める色は --main の1つだけ。ほかは混ぜて作る */
    .wd-mix{
      --main:#a63a1e;
      --pale:color-mix(in oklab, var(--main) 14%, white);
      --line:color-mix(in oklab, var(--main) 45%, white);
      --deep:color-mix(in oklab, var(--main) 75%, black);
      --text:color-mix(in oklab, var(--main) 35%, black);
    }
    .wd-mix{ display:grid; grid-template-rows:1fr auto; background:#fff; color:var(--text); }
    .wd-mix article{ padding:15px 18px 14px; background:var(--pale); border-bottom:2px solid var(--line); transition:background .3s, border-color .3s; }
    /* 混ぜて作った3色を、色見本にして並べる */
    .wd-mix ul{ float:right; display:flex; margin:0; padding:0; list-style:none; border:1px solid var(--line); }
    .wd-mix li{ display:grid; align-content:center; width:42px; height:42px; background:var(--pale); font-size:12px; line-height:1.35; text-align:center; transition:background .3s; }
    .wd-mix li b{ font-variant-numeric:tabular-nums; }
    .wd-mix li:nth-child(2){ background:var(--line); } .wd-mix li:nth-child(3){ background:var(--deep); color:#fff; }

    .wd-mix h5{ margin:0; font-size:20px; line-height:1.4; }
    .wd-mix p{ margin:4px 0 14px; font-size:13.5px; font-variant-numeric:tabular-nums; }
    .wd-mix button{ min-height:44px; padding:0 22px; border:0; border-radius:6px; background:var(--main); color:#fff; font-size:14px; font-weight:700; cursor:pointer; transition:background .2s; }
    .wd-mix button:hover{ background:var(--deep); }
    .wd-mix button:focus-visible{ outline:3px solid var(--deep); outline-offset:3px; }

    .wd-mix fieldset{ display:flex; align-items:center; gap:0 4px; min-width:0; margin:0; padding:7px 18px 6px; border:0; font-size:12.5px; }
    .wd-mix legend{ float:left; margin-right:4px; padding:0; font-weight:700; white-space:nowrap; }
    .wd-mix label{ display:grid; justify-items:center; gap:9px; min-width:44px; padding-top:4px; cursor:pointer; white-space:nowrap; }
    .wd-mix input{ appearance:none; width:30px; height:30px; margin:0; border-radius:50%; background:var(--c); box-shadow:0 0 0 0 #fff, 0 0 0 0 var(--c); transition:box-shadow .2s; cursor:pointer; }
    .wd-mix input:checked{ box-shadow:0 0 0 2px #fff, 0 0 0 4px var(--c); }
    .wd-mix input:focus-visible{ outline:3px solid #111; outline-offset:6px; }
    @media (prefers-reduced-motion:reduce){ .wd-mix *{ transition:none !important; } }`,
  js:(root) => {
    root.addEventListener('change', (e) => root.style.setProperty('--main', e.target.value));
  },
  source:[['Web Platform Status（color-mix）', 'https://webstatus.dev/features/color-mix'], ['MDN color-mix()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/color_value/color-mix']], checked:SEEN,
  meta:[['使えるブラウザ', '2023年5月から、主なブラウザの全部で使える']],
}),

/* ---------- 6. :user-invalid ---------- */
WD.item({
  cls:'wd-late', name:':user-invalid（打ち終わってから知らせる）', en:':user-invalid', tags:['入力チェック','フォーム'], hint:'欄に入って、打ってみる',
  desc:'入力のまちがいを、<b>打ち終わって欄を離れた後</b>に知らせる。前からある <code>:invalid</code> は、まだ何もしていない欄まで最初から赤くしてしまう。',
  prompt:'お届け先の郵便番号の入力欄で、ページを開いた時や打っている途中は赤くせず、欄を離れた後にまちがっていれば赤い枠と「半角の数字7けたで入れてください」を出して。CSSの :user-invalid を使って。直したらすぐに消えるようにして。',
  html:`
    <form>
    <fieldset>
    <legend>お届け先の郵便番号</legend>
    <div class="field old">
      <label for="wd-late-a">開いた時から赤い <small>:invalid</small></label>
      <input id="wd-late-a" inputmode="numeric" autocomplete="off" pattern="[0-9]{3}-?[0-9]{4}" required aria-describedby="wd-late-am">
      <p id="wd-late-am">半角の数字7けたで入れてください</p>
    </div>
    <div class="field new">
      <label for="wd-late-b">離れてから赤くなる <small>:user-invalid</small></label>
      <input id="wd-late-b" inputmode="numeric" autocomplete="off" pattern="[0-9]{3}-?[0-9]{4}" required aria-describedby="wd-late-bm">
      <p id="wd-late-bm">半角の数字7けたで入れてください</p>
    </div>
    </fieldset>
    </form>`,
  css:`
    .wd-late{ --post:#b3122a; --ink:#23262b; padding:7px 14px; background:#cfa873; color:var(--ink); }
    .wd-late form{ height:100%; margin:0; padding:11px 16px 0; background:linear-gradient(#1c4f8f 0 0) 0 0 / 100% 8px no-repeat, #fff; }
    .wd-late p{ visibility:hidden; }

    /* はじめから赤い：まだ何も打っていない欄も「まちがい」と数える */
    .wd-late .old input:invalid{ border-color:var(--post); background:#fdecee; }
    .wd-late .old input:invalid + p{ visibility:visible; }

    /* ここが主役：打って、欄を離れた後で、まちがっている時だけ */
    .wd-late .new input:user-invalid{ border-color:var(--post); background:#fdecee; }
    .wd-late .new input:user-invalid + p{ visibility:visible; }

    .wd-late fieldset{ min-width:0; margin:0; padding:0; border:0; }
    .wd-late legend{ padding:0; font-size:15px; font-weight:700; line-height:1.5; }
    .wd-late .field + .field{ margin-top:5px; }
    .wd-late label{ display:block; margin:1px 0 2px; font-size:13px; font-weight:700; }
    .wd-late small{ margin-left:4px; color:#5b616b; font-size:12px; font-weight:400; }
    .wd-late input{ width:100%; max-width:220px; height:44px; padding:0 12px; border:2px solid #767d88; border-radius:4px; background:#fff; font-size:16px; letter-spacing:.08em; font-variant-numeric:tabular-nums; }
    .wd-late input:focus-visible{ outline:3px solid #2f6fd6; outline-offset:1px; }
    .wd-late p{ margin:1px 0 0; color:var(--post); font-size:12px; font-weight:700; line-height:1.45; }`,
  js:(root) => {
    root.querySelector('form').addEventListener('submit', (e) => e.preventDefault());   // 見本なので、送らない
  },
  source:[['Web Platform Status（:user-valid と :user-invalid）', 'https://webstatus.dev/features/user-pseudos'], ['MDN :user-invalid', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Selectors/:user-invalid']], checked:SEEN,
  meta:[['使えるブラウザ', '2023年11月から、主なブラウザの全部で使える']],
}),
] });
})();
