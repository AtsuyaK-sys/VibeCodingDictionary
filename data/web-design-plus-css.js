/* Webデザイン・アニメーション辞典 — あとから足した項目：CSSの道具箱（data/web-design-core.js の型で書く） */
(function(){
const SEEN = '2026年12月28日';

WD.add('css', { title:'そろえる・くっつける・知らせる', note:'前は JavaScript や手作業が要ったことを、CSSだけで済ませる新しめの道具です。見本を押して、ある時とない時を見比べられます。', items:[

/* ---------- 1. subgrid ---------- */
WD.item({
  cls:'wd-sub', name:'subgrid（中身の段をそろえる）', en:'subgrid', tags:['Grid','カード一覧'], hint:'ボタンを押す',
  desc:'横に並んだカードの<b>中身どうしの高さ</b>をそろえる。名前が2行のカードがあっても、説明と値段が同じ線に並ぶ。ふつうの Grid でそろうのは、カードの外側だけ。',
  prompt:'商品カードを3枚、CSS Grid で横に並べて。商品名の行数が違っても、「名前・説明・値段」の段が3枚でそろうように、カードを grid-row: span 3、grid-template-rows: subgrid にして。',
  html:`
    <ul class="shelf">
      <li><b>塩パン</b><span>有塩バターを包む</span><em>180円</em></li>
      <li><b>くるみといちじくのカンパーニュ</b><span>1日寝かせた生地</span><em>620円</em></li>
      <li><b>クリームパン</b><span>卵の味が濃いカスタードクリーム</span><em>240円</em></li>
    </ul>
    <button type="button" aria-pressed="true">段をそろえる</button>`,
  css:`
    .wd-sub{ --ink:#3b2314; --crust:#b4561b; --flour:#f3dfbf; padding:14px 12px; background:var(--flour); color:var(--ink); }
    .wd-sub .shelf{ display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); grid-template-rows:auto auto auto; column-gap:8px; margin:0; padding:0; list-style:none; }

    /* ここが主役：カードは3段ぶんの高さを取り、段の線を親からもらう */
    .wd-sub li{ display:grid; grid-row:span 3; grid-template-rows:subgrid; row-gap:0; }
    /* 比べるため：段を親からもらわず、カードごとに決める */
    .wd-sub .shelf.own li{ grid-template-rows:auto auto 1fr; }

    .wd-sub li{ background:#fffaf0; border-top:5px solid var(--crust); }
    .wd-sub li > *{ padding:7px 8px; line-height:1.45; }
    .wd-sub b{ font-size:13px; }
    .wd-sub span{ font-size:12px; border-top:1px solid #d9b98a; }
    .wd-sub em{ font:700 15px/1.4 inherit; font-style:normal; font-weight:700; border-top:1px solid #d9b98a; font-variant-numeric:tabular-nums; }
    .wd-sub button{ position:absolute; left:12px; bottom:12px; min-height:32px; padding:0 14px 0 34px; border:0; border-radius:3px; background:var(--ink); color:#fff; font-size:13px; font-weight:700; cursor:pointer; }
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
  cls:'wd-pear', name:'shape-outside（形に沿って文を流す）', en:'shape-outside', tags:['float','雑誌の紙面'], hint:'ボタンを押す',
  desc:'丸い写真や切り抜きの<b>形に沿って、文が回りこむ</b>。ふつうは四角くあく写真の角まで文が入り、雑誌のような紙面になる。<code>float</code> した要素にだけ効く。',
  prompt:'記事の左に丸く切り抜いた写真を float: left で置いて、本文が円に沿って回りこむようにして。shape-outside: circle(50%) と clip-path: circle(50%) を同じ形にして、文との間は shape-margin で12pxあけて。',
  html:`
    <div class="pear" role="img" aria-label="切り口を上にした梨"></div>
    <p>梨は、しりの側がいちばん甘い。日の当たる下の方から先に熟すためだ。だから切り分ける時は、横でなく縦に。どのひと切れにも、甘い所が入る。むいた皮は、水に放して冷蔵庫へ。夕方には、ほのかに香る水になっている。</p>
    <button type="button" aria-pressed="true">形に沿わせる</button>`,
  css:`
    .wd-pear{ --skin:#c9a227; --leaf:#20472f; padding:16px 14px; background:#eef2d6; color:var(--leaf); }

    /* ここが主役：見える形（clip-path）と、文がよける形（shape-outside）を同じにする */
    .wd-pear .pear{ float:left; width:132px; height:132px; clip-path:circle(50%); shape-outside:circle(50%); shape-margin:12px; transition:shape-outside .5s cubic-bezier(.3,.7,.2,1); }
    /* 比べるため：文がよける形を、四角にもどす（circle から circle へなら、なめらかに変わる） */
    .wd-pear.box .pear{ shape-outside:circle(72%); }

    .wd-pear .pear{ background:
      radial-gradient(ellipse 5px 9px at 44% 43%, #4a3216 96%, transparent), radial-gradient(ellipse 5px 9px at 56% 43%, #4a3216 96%, transparent),
      radial-gradient(ellipse 5px 9px at 44% 58%, #4a3216 96%, transparent), radial-gradient(ellipse 5px 9px at 56% 58%, #4a3216 96%, transparent),
      radial-gradient(circle at 50% 50%, #f0e6b4 0 21%, #fdfbe9 22% 61%, #f3edc4 62% 64%, var(--skin) 65%); }
    .wd-pear p{ margin:0; font:500 13px/1.75 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; text-align:justify; }
    .wd-pear button{ position:absolute; right:12px; bottom:10px; min-height:32px; padding:0 14px 0 34px; border:0; border-radius:16px; background:var(--leaf); color:#fff; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-pear button::before{ content:""; position:absolute; left:13px; top:50%; width:13px; height:13px; margin-top:-6.5px; border:2px solid #fff; border-radius:50%; }
    .wd-pear button[aria-pressed=true]::before{ background:#fff; box-shadow:inset 0 0 0 2px var(--leaf); }
    .wd-pear button:focus-visible{ outline:3px solid var(--skin); outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .wd-pear .pear{ transition:none; } }`,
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
  cls:'wd-count', name:'CSSカウンター（番号を自動で付ける）', en:'CSS counters', tags:['手順','漢数字'], hint:'手順を足す・外す',
  desc:'手順や章の番号を、文に書かずに<b>CSSで数えて付ける</b>。途中の1つを足しても外しても、後ろの番号がひとりでに直る。漢数字や「其の三」のような形も選べる。',
  prompt:'作り方の手順リストに、CSSカウンターで「一、二、三…」の漢数字の番号を付けて。counter-increment と counter(step, cjk-ideographic) を使い、手順を足したり消したりしても番号が自動で直るようにして。',
  html:`
    <h5>だし巻き卵</h5>
    <ol>
      <li>卵3個に、だしを大さじ4</li>
      <li class="extra" hidden>青ねぎを、小口に切って混ぜる</li>
      <li>油をひき、3回に分けて流す</li>
      <li>巻きすで包み、5分おく</li>
    </ol>
    <label><input type="checkbox"> 青ねぎを入れる</label>`,
  css:`
    .wd-count{ --egg:#f2b705; --ink:#1f2a44; padding:14px 16px; background:#fff; color:var(--ink); }
    .wd-count ol{ counter-reset:step; margin:0; padding:0; list-style:none; }

    /* ここが主役：li が1つ来るたびに1つ数え、その数を漢数字で出す */
    .wd-count li{ counter-increment:step; }
    .wd-count li::before{ content:counter(step, cjk-ideographic); }

    .wd-count h5{ margin:0 0 6px; padding-bottom:6px; border-bottom:3px solid var(--egg); font:700 17px/1.4 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .wd-count li{ display:grid; grid-template-columns:30px 1fr; align-items:baseline; padding:4px 0; border-bottom:1px solid #d5d9e2; font-size:13.5px; line-height:1.6; }
    .wd-count li[hidden]{ display:none; }
    .wd-count li::before{ font:700 17px/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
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
    .wd-tie{ --ai:#1d3557; --beni:#b3202c; padding:14px 18px; background:#e4e9ee; color:var(--ai); }

    /* ここが主役：開いている品に名前を付け、吹き出しをその名前に結び付ける */
    .wd-tie button[aria-expanded=true]{ anchor-name:--wd-tie; }
    .wd-tie .tip{ position:absolute; left:12px; right:12px; bottom:10px; }   /* 使えないブラウザでは、下に固定 */
    @supports (position-area:block-end){
      .wd-tie .tip{ inset:auto; position-anchor:--wd-tie; position-area:block-end span-inline-end; position-try-fallbacks:flip-block; }
    }

    .wd-tie h5{ margin:0 0 4px; font:700 18px/1.5 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.2em; }
    .wd-tie ul{ margin:0; padding:0; list-style:none; }
    .wd-tie li{ display:flex; justify-content:space-between; align-items:center; border-top:1px solid #9fb0c2; font-size:14px; font-variant-numeric:tabular-nums; }
    .wd-tie button{ min-height:38px; padding:0; border:0; background:none; color:inherit; font-weight:700; text-decoration:underline dotted 1.5px; text-underline-offset:5px; cursor:pointer; }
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
      tip.hidden = true;                       // 出るときの動きを、毎回はじめから
      if (b){ void tip.offsetWidth; tip.textContent = `${b.dataset.a}を使っています`; tip.hidden = false; }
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

    .wd-mix fieldset{ display:flex; align-items:center; gap:2px 14px; min-width:0; margin:0; padding:10px 18px 12px; border:0; font-size:12.5px; }
    .wd-mix legend{ float:left; padding:0; font-weight:700; }
    .wd-mix label{ display:grid; justify-items:center; gap:3px; cursor:pointer; white-space:nowrap; }
    .wd-mix input{ appearance:none; width:26px; height:26px; margin:0; border-radius:50%; background:var(--c); box-shadow:0 0 0 0 #fff, 0 0 0 0 var(--c); transition:box-shadow .2s; cursor:pointer; }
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
  prompt:'郵便番号の入力欄で、ページを開いた時や打っている途中は赤くせず、欄を離れた後にまちがっていれば赤い枠と「数字7けたで入れてください」を出して。CSSの :user-invalid を使って。直したらすぐに消えるようにして。',
  html:`
    <div class="field old">
      <label for="wd-late-a">郵便番号 <small>:invalid の場合</small></label>
      <input id="wd-late-a" inputmode="numeric" autocomplete="off" pattern="[0-9]{3}-?[0-9]{4}" required aria-describedby="wd-late-am">
      <p id="wd-late-am">数字7けたで入れてください</p>
    </div>
    <div class="field new">
      <label for="wd-late-b">郵便番号 <small>:user-invalid の場合</small></label>
      <input id="wd-late-b" inputmode="numeric" autocomplete="off" pattern="[0-9]{3}-?[0-9]{4}" required aria-describedby="wd-late-bm">
      <p id="wd-late-bm">数字7けたで入れてください</p>
    </div>`,
  css:`
    .wd-late{ --post:#c8102e; --ink:#23262b; display:grid; align-content:center; gap:10px; padding:12px 18px; background:#fff; color:var(--ink); }
    .wd-late p{ visibility:hidden; }

    /* はじめから赤い：まだ何も打っていない欄も「まちがい」と数える */
    .wd-late .old input:invalid{ border-color:var(--post); background:#fdecee; }
    .wd-late .old input:invalid + p{ visibility:visible; }

    /* ここが主役：打って、欄を離れた後で、まちがっている時だけ */
    .wd-late .new input:user-invalid{ border-color:var(--post); background:#fdecee; }
    .wd-late .new input:user-invalid + p{ visibility:visible; }

    .wd-late label{ display:block; margin-bottom:4px; font-size:13.5px; font-weight:700; }
    .wd-late small{ margin-left:6px; color:#5b616b; font-size:12px; font-weight:400; }
    .wd-late input{ width:100%; max-width:200px; height:38px; padding:0 10px; border:2px solid #767d88; border-radius:4px; background:#fff; font-size:16px; letter-spacing:.08em; font-variant-numeric:tabular-nums; }
    .wd-late input:focus-visible{ outline:3px solid #2f6fd6; outline-offset:1px; }
    .wd-late p{ margin:3px 0 0; color:var(--post); font-size:12.5px; font-weight:700; line-height:1.5; }`,
  source:[['Web Platform Status（:user-valid と :user-invalid）', 'https://webstatus.dev/features/user-pseudos'], ['MDN :user-invalid', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Selectors/:user-invalid']], checked:SEEN,
  meta:[['使えるブラウザ', '2023年11月から、主なブラウザの全部で使える']],
}),
] });
})();
