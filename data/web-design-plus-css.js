/* Webデザイン・アニメーション辞典 — あとから足した項目：CSSの道具箱（data/web-design-core.js の型で書く） */
(function(){
const SEEN = '2026年12月28日';

WD.add('css', { title:'そろえる・くっつける・知らせる', note:'前は JavaScript や手作業が要ったことを、CSSだけで済ませる新しめの道具です。見本を押して、ある時とない時を見比べられます。', items:[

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
    .wd-sub{ --ink:#3b2314; --crust:#b4561b; --flour:#f3dfbf; display:grid; align-content:space-between; justify-items:start; padding:16px 12px 14px; background:var(--flour); color:var(--ink); }
    .wd-sub .shelf{ display:grid; width:100%; grid-template-columns:repeat(3, minmax(0, 1fr)); grid-template-rows:auto auto auto; column-gap:8px; margin:0; padding:0; list-style:none; }

    /* ここが主役：カードは3段ぶんの高さを取り、段の線を親からもらう */
    .wd-sub li{ display:grid; grid-row:span 3; grid-template-rows:subgrid; row-gap:0; }
    /* 比べるため：段を親からもらわず、カードごとに決める */
    .wd-sub .shelf.own li{ grid-template-rows:auto auto 1fr; }

    .wd-sub li{ background:#fffaf0; border-top:5px solid var(--crust); }
    .wd-sub li > *{ padding:7px 7px; line-height:1.45; word-break:keep-all; overflow-wrap:anywhere; }
    .wd-sub b{ font-size:13px; }
    .wd-sub span{ font-size:12px; border-top:1px solid #d9b98a; }
    .wd-sub em{ font:700 15px/1.4 inherit; font-style:normal; font-weight:700; border-top:1px solid #d9b98a; font-variant-numeric:tabular-nums; }
    .wd-sub button{ position:relative; min-height:36px; padding:0 14px 0 34px; border:0; border-radius:3px; background:var(--ink); color:#fff; font-size:13px; font-weight:700; cursor:pointer; }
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
  desc:'三角や丸の切り抜きの<b>形に沿って、文が回りこむ</b>。ふつうは四角くあく写真の角まで文が入り、雑誌のような紙面になる。<code>float</code> した要素にだけ効く。',
  prompt:'記事の左に三角のおにぎりの絵を float: left で置いて、本文が右の斜めの線に沿って回りこむようにして。絵の形と同じ polygon() を shape-outside に書き、文との間は shape-margin で10pxあけて。',
  html:`
    <svg class="nigiri" viewBox="0 0 148 136" role="img" aria-label="海苔を巻いたおにぎり">
      <path d="M74 4c10 0 15 6 20 14l46 86c8 16 0 28-16 28H24C8 132 0 120 8 104l46-86C59 10 64 4 74 4z" fill="#fff"/>
      <path d="M46 78h56v54H46z" fill="#1d2320"/>
    </svg>
    <p>おにぎりは、にぎりすぎない。手のひらで転がして、かどを三つ付けるだけ。ほろりとほどけるくらいがいい。海苔は、食べる時に巻く。</p>
    <button type="button" aria-pressed="true">形に沿わせる</button>`,
  css:`
    .wd-nigiri{ --nori:#1d2320; padding:16px; background:#f4b92e; color:var(--nori); }

    /* ここが主役：文がよける形を、絵の形と同じにする */
    .wd-nigiri .nigiri{
      float:left; width:148px; height:136px;
      shape-outside:polygon(38% 0, 62% 0, 100% 76%, 100% 100%, 0 100%, 0 76%);
      shape-margin:10px;
      transition:shape-outside .5s cubic-bezier(.3,.7,.2,1);
    }
    /* 比べるため：よける形を四角にする（点の数が同じなら、なめらかに変わる） */
    .wd-nigiri.box .nigiri{ shape-outside:polygon(0 0, 100% 0, 100% 76%, 100% 100%, 0 100%, 0 76%); }

    .wd-nigiri p{ margin:0; font-size:13.5px; font-weight:700; line-height:1.75; }
    .wd-nigiri button{ position:absolute; right:14px; bottom:12px; min-height:36px; padding:0 14px 0 34px; border:0; border-radius:4px; background:var(--nori); color:#fff; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-nigiri button::before{ content:""; position:absolute; left:13px; top:50%; margin-top:-6px; border:solid transparent; border-width:0 7px 12px; border-bottom-color:#fff; opacity:.35; }
    .wd-nigiri button[aria-pressed=true]::before{ opacity:1; }
    .wd-nigiri button:focus-visible{ outline:3px solid #fff; outline-offset:2px; }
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
    .wd-count label{ position:absolute; right:14px; top:12px; display:flex; gap:6px; align-items:center; min-height:28px; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-count input{ width:18px; height:18px; margin:0; accent-color:var(--ink); }
    .wd-count input:focus-visible{ outline:3px solid var(--egg); outline-offset:2px; }
    @keyframes wd-count-in{ from{ opacity:0; transform:translateY(-10px); } }
    @media (prefers-reduced-motion:reduce){ .wd-count .extra{ animation:none; } }`,
  js:(root) => {
    const extra = root.querySelector('.extra');
    root.querySelector('input').addEventListener('change', (e) => { extra.hidden = !e.target.checked; });
  },
  source:[['MDN CSSカウンターの使用', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Counter_styles/Using_counters']], checked:SEEN,
}),

/* ---------- 4. アンカー配置 ---------- */
WD.item({
  cls:'wd-tie', name:'アンカー配置（吹き出しをくっつける）', en:'CSS anchor positioning', tags:['吹き出し','新しめ'], hint:'品名を押す',
  desc:'吹き出しやメニューを、<b>元のボタンに結び付けて置く</b>。位置の計算はブラウザがする。下に場所が無い時は、ひとりでに上へ出る。前は JavaScript で測っていた仕事。',
  prompt:'お品書きの品名を押すと、アレルギーの吹き出しがその品のすぐ下に出るようにして。CSSのアンカー配置（anchor-name / position-anchor / position-area）で結び付け、下に場所が無い時は position-try-fallbacks: flip-block で上に出して。使えないブラウザでは、画面の下に固定して出して。',
  html:`
    <h5>昼の膳</h5>
    <ul>
      <li><button type="button" aria-expanded="false" data-a="小麦、大豆、さば">さばの味噌煮</button><span>980円</span></li>
      <li><button type="button" aria-expanded="false" data-a="えび、小麦、卵">海老と茄子の天ぷら</button><span>1,180円</span></li>
      <li><button type="button" aria-expanded="false" data-a="卵、鶏肉、大豆">親子丼</button><span>900円</span></li>
      <li><button type="button" aria-expanded="false" data-a="そば、小麦、大豆">鴨せいろ</button><span>1,250円</span></li>
    </ul>
    <p class="tip" role="status" hidden></p>`,
  css:`
    .wd-tie{ --ai:#1d3557; --beni:#b3202c; padding:11px 18px; background:#e4e9ee; color:var(--ai); }

    /* ここが主役：開いている品に名前を付け、吹き出しをその名前に結び付ける */
    .wd-tie button[aria-expanded=true]{ anchor-name:--wd-tie; }
    .wd-tie .tip{ position:absolute; left:12px; right:12px; bottom:10px; }   /* 使えないブラウザでは、下に固定 */
    @supports (position-area:block-end){
      .wd-tie .tip{ inset:auto; position-anchor:--wd-tie; position-area:block-end span-inline-end; position-try-fallbacks:flip-block; }
    }

    .wd-tie h5{ margin:0 0 4px; font:700 18px/1.5 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.2em; }
    .wd-tie ul{ margin:0; padding:0; list-style:none; }
    .wd-tie li{ display:flex; justify-content:space-between; align-items:center; border-top:1px solid #9fb0c2; font-size:14px; font-variant-numeric:tabular-nums; }
    .wd-tie button{ min-height:42px; padding:0; border:0; background:none; color:inherit; font-weight:700; text-decoration:underline dotted 1.5px; text-underline-offset:5px; cursor:pointer; }
    .wd-tie button[aria-expanded=true]{ color:var(--beni); text-decoration-style:solid; }
    .wd-tie button:focus-visible{ outline:3px solid var(--beni); outline-offset:1px; }
    .wd-tie .tip{ z-index:1; margin:0; padding:7px 12px; background:var(--beni); color:#fff; font-size:13px; font-weight:700; line-height:1.5; animation:wd-tie-in .18s ease-out; }
    .wd-tie .tip[hidden]{ display:none; }
    @keyframes wd-tie-in{ from{ opacity:0; transform:scale(.94); } }
    @media (prefers-reduced-motion:reduce){ .wd-tie .tip{ animation:none; } }`,
  js:(root) => {
    const tip = root.querySelector('.tip'), buttons = [...root.querySelectorAll('button')];
    const open = (b) => {
      buttons.forEach((x) => x.setAttribute('aria-expanded', String(x === b)));
      tip.hidden = true;
      if (b){ b.parentElement.append(tip); tip.textContent = `${b.dataset.a}を使っています`; tip.hidden = false; }
    };
    buttons.forEach((b) => b.addEventListener('click', () => open(b.getAttribute('aria-expanded') === 'true' ? null : b)));
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(null); });
    open(buttons[1]);
  },
  source:[['Web Platform Status（anchor positioning）', 'https://webstatus.dev/features/anchor-positioning'], ['MDN CSS アンカー位置指定', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Anchor_positioning/Using']], checked:SEEN,
  meta:[['使えるブラウザ', '2026年12月に、主なブラウザの全部がそろった。まだ新しいので、使えない時の置き場所も書いておく']],
}),

/* ---------- 5. color-mix ---------- */
WD.item({
  cls:'wd-mix', name:'color-mix()（1色から色をそろえる）', en:'color-mix()', tags:['配色','テーマ'], hint:'色を選ぶ',
  desc:'もとの色を1つ決めれば、<b>うすい地・線・乗せた時の濃い色</b>を混ぜて作れる。色を替えたい時に直すのは1か所だけ。店ごと・季節ごとに色が変わる画面に。',
  prompt:'予約カードの色を、CSS変数 --main の1色だけから作って。地は color-mix(in oklab, var(--main) 14%, white)、線は 45%、ボタンはそのまま、ボタンに乗せた時は黒を25%混ぜて。--main を替えると全部の色が変わるようにして。',
  html:`
    <article>
      <h5>陶芸の体験教室</h5>
      <p>1月16日（土）10時から　残り3席</p>
      <button type="button">席をとる</button>
    </article>
    <fieldset>
      <legend>もとの色</legend>
      <label style="--c:#a63a1e"><input type="radio" name="wd-mix" value="#a63a1e" checked><span>鉄赤</span></label>
      <label style="--c:#1f5f5b"><input type="radio" name="wd-mix" value="#1f5f5b"><span>織部</span></label>
      <label style="--c:#2c4a8a"><input type="radio" name="wd-mix" value="#2c4a8a"><span>呉須</span></label>
      <label style="--c:#6b5310"><input type="radio" name="wd-mix" value="#6b5310"><span>黄瀬戸</span></label>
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
    .wd-mix article{ padding:18px 18px 16px; background:var(--pale); border-bottom:2px solid var(--line); transition:background .3s, border-color .3s; }
    .wd-mix h5{ margin:0; font-size:20px; line-height:1.4; }
    .wd-mix p{ margin:4px 0 14px; font-size:13.5px; font-variant-numeric:tabular-nums; }
    .wd-mix button{ min-height:40px; padding:0 22px; border:0; border-radius:6px; background:var(--main); color:#fff; font-size:14px; font-weight:700; cursor:pointer; transition:background .2s; }
    .wd-mix button:hover{ background:var(--deep); }
    .wd-mix button:focus-visible{ outline:3px solid var(--deep); outline-offset:3px; }

    .wd-mix fieldset{ display:flex; align-items:center; gap:2px 15px; min-width:0; margin:0; padding:10px 18px 12px; border:0; font-size:12.5px; }
    .wd-mix legend{ float:left; padding:0; font-weight:700; }
    .wd-mix label{ display:grid; justify-items:center; gap:3px; cursor:pointer; white-space:nowrap; }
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
  prompt:'お届け先の郵便番号の入力欄で、ページを開いた時や打っている途中は赤くせず、欄を離れた後にまちがっていれば赤い枠と「数字7けたで入れてください」を出して。CSSの :user-invalid を使って。直したらすぐに消えるようにして。',
  html:`
    <form>
    <div class="field old">
      <label for="wd-late-a">お届け先の郵便番号 <small>:invalid</small></label>
      <input id="wd-late-a" inputmode="numeric" autocomplete="off" pattern="[0-9]{3}-?[0-9]{4}" required aria-describedby="wd-late-am">
      <p id="wd-late-am">数字7けたで入れてください</p>
    </div>
    <div class="field new">
      <label for="wd-late-b">お届け先の郵便番号 <small>:user-invalid</small></label>
      <input id="wd-late-b" inputmode="numeric" autocomplete="off" pattern="[0-9]{3}-?[0-9]{4}" required aria-describedby="wd-late-bm">
      <p id="wd-late-bm">数字7けたで入れてください</p>
    </div>
    </form>`,
  css:`
    .wd-late{ --post:#b3122a; --ink:#23262b; padding:12px 14px; background:#cfa873; color:var(--ink); }
    .wd-late form{ display:grid; align-content:center; gap:4px; height:100%; margin:0; padding:0 16px; background:linear-gradient(#1c4f8f 0 0) 0 0 / 100% 8px no-repeat, #fff; }
    .wd-late p{ visibility:hidden; }

    /* はじめから赤い：まだ何も打っていない欄も「まちがい」と数える */
    .wd-late .old input:invalid{ border-color:var(--post); background:#fdecee; }
    .wd-late .old input:invalid + p{ visibility:visible; }

    /* ここが主役：打って、欄を離れた後で、まちがっている時だけ */
    .wd-late .new input:user-invalid{ border-color:var(--post); background:#fdecee; }
    .wd-late .new input:user-invalid + p{ visibility:visible; }

    .wd-late label{ display:block; margin-bottom:3px; font-size:13px; font-weight:700; }
    .wd-late small{ margin-left:4px; color:#5b616b; font-size:12px; font-weight:400; }
    .wd-late input{ width:100%; max-width:220px; height:40px; padding:0 12px; border:2px solid #767d88; border-radius:4px; background:#fff; font-size:16px; letter-spacing:.08em; font-variant-numeric:tabular-nums; }
    .wd-late input:focus-visible{ outline:3px solid #2f6fd6; outline-offset:1px; }
    .wd-late p{ margin:2px 0 0; color:var(--post); font-size:12.5px; font-weight:700; line-height:1.5; }`,
  js:(root) => {
    root.querySelector('form').addEventListener('submit', (e) => e.preventDefault());   // 見本なので、送らない
  },
  source:[['Web Platform Status（:user-valid と :user-invalid）', 'https://webstatus.dev/features/user-pseudos'], ['MDN :user-invalid', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Selectors/:user-invalid']], checked:SEEN,
  meta:[['使えるブラウザ', '2023年11月から、主なブラウザの全部で使える']],
}),
] });
})();
