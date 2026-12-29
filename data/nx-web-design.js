/* web-design — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const SEEN = '2026年12月29日', H = 300;   // 出典を確かめた日、見本の高さ
const status = (name, id) => [`Web Platform Status（${name}）`, 'https://webstatus.dev/features/' + id];
const mdn = (name, path) => ['MDN ' + name, 'https://developer.mozilla.org/ja/docs/Web/' + path];

/* ==================== CSSの道具箱 ==================== */
NX.add('css', { before:'知っていると、頼み方が変わるCSS', title:'形・すき間・並びを、CSSだけで決める', note:'「字が真ん中に見えない」「高さのちがう写真を、すき間なく積みたい」。よくある困りごとに、名前の付いたCSSがあります。使えるブラウザが限られる物は、使えない時の見え方も書いてあります。', items:[

/* ---------- 1. text-box ---------- */
WD.item({
  cls:'nx-web-design-textbox', h:H, name:'text-box（字の上下の、見えないすき間を切る）', en:'text-box (text-box-trim / text-box-edge)', tags:['文字','余白'], hint:'「切る」「切らない」を押す',
  desc:'文字の箱には、字の上と下に<b>目に見えないすき間</b>が付いている。余白を同じ数にしたのに、字が真ん中に見えないのは、このため。<code>text-box</code> で英字の頭と足もとまで切ると、数どおりの余白になる。使えないブラウザでは、すき間が残るだけ。',
  prompt:'英字の見出しとボタンに、text-box: trim-both cap alphabetic を付けて、字の上下の見えないすき間を切って。ボタンの余白は上下とも16pxにして、字が上下の真ん中に見えるか、線を引いた図で確かめて。使えない古いブラウザでは、そのままの見た目でよい。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif&text=HumListen0123456789&display=swap">',
  html:`
    <h5>Hum</h5>
    <p><b></b><span>px<br>箱の高さ</span></p>
    <fieldset aria-label="字の上下のすき間">
      <label><input type="radio" name="nx-web-design-textbox" value="trim" checked>切る</label>
      <label><input type="radio" name="nx-web-design-textbox" value="normal">切らない</label>
    </fieldset>
    <button type="button">Listen</button>`,
  css:`
    .nx-web-design-textbox{ --ground:#dde4ea; --ink:#0d2036; --line:#2747d6; background:var(--ground); color:var(--ink); }

    /* ここが主役：上は大文字の頭（cap）まで、下は字の足もと（alphabetic）まで切る */
    .nx-web-design-textbox:has([value=trim]:checked) :is(h5, button){ text-box:trim-both cap alphabetic; }

    .nx-web-design-textbox h5{ position:absolute; left:20px; top:108px; translate:0 -50%; margin:0; padding:0 .06em 0 .02em; border-block:1px solid var(--line); background:rgb(39 71 214 / .09); font:400 clamp(84px, 30cqi, 146px)/1.22 "Instrument Serif", "Times New Roman", serif; letter-spacing:-.04em; }
    .nx-web-design-textbox p{ position:absolute; right:20px; top:20px; display:grid; justify-items:end; gap:6px; margin:0; font-size:12px; line-height:1.5; text-align:right; }
    .nx-web-design-textbox p b{ color:var(--line); font:400 44px/.9 "Instrument Serif", "Times New Roman", serif; }

    .nx-web-design-textbox fieldset{ position:absolute; left:20px; bottom:20px; display:flex; gap:20px; min-width:0; margin:0; padding:0; border:0; }
    .nx-web-design-textbox label{ position:relative; display:grid; place-items:center; min-width:44px; height:48px; border-bottom:1px solid transparent; font-size:14px; cursor:pointer; }
    .nx-web-design-textbox label:has(:checked){ border-color:currentColor; }
    .nx-web-design-textbox input{ position:absolute; inset:0; margin:0; opacity:0; cursor:pointer; }
    .nx-web-design-textbox label:has(:focus-visible){ outline:2px solid var(--line); outline-offset:2px; }

    .nx-web-design-textbox button{ position:absolute; right:20px; bottom:20px; min-width:112px; min-height:48px; padding:16px 24px; border:0; border-radius:0; background:var(--ink); color:#fff; font:400 24px/1.3 "Instrument Serif", "Times New Roman", serif; cursor:pointer; }
    .nx-web-design-textbox button:focus-visible{ outline:2px solid var(--line); outline-offset:3px; }`,
  js:(root) => {
    const word = root.querySelector('h5'), size = root.querySelector('b');
    const measure = () => { size.textContent = Math.round(word.getBoundingClientRect().height); };
    root.addEventListener('change', measure);
    const watch = new ResizeObserver(measure); watch.observe(word);
    if (document.fonts) document.fonts.ready.then(measure);   // 書体が届くと、高さが変わる
    return () => watch.disconnect();
  },
  source:[status('text-box', 'text-box'), mdn('text-box', 'CSS/Reference/Properties/text-box')], checked:SEEN,
  meta:[['使えるブラウザ', '2026年8月に、主なブラウザの全部がそろった']],
}),

/* ---------- 2. grid-lanes ---------- */
WD.item({
  cls:'nx-web-design-lanes', h:H, name:'grid-lanes（高さのちがう写真を、順番どおりに積む）', en:'display: grid-lanes (CSS masonry)', tags:['写真','並べ方'], hint:'並べ方を選ぶ',
  desc:'高さのちがう写真を、<b>いちばん短い列へ1枚ずつ入れて、すき間なく積む</b>並べ方。段組みで同じ見た目にすると、順番が縦に進んでしまう。時刻を見ると、読む順のちがいが分かる。まだ Safari だけなので、ほかでは短いJavaScriptで同じ場所へ置く。',
  prompt:'空の写真9枚を、高さはそのままで3列にすき間なく積んで。順番は左から右へ進むように、display: grid-lanes を使う。使えないブラウザでは、いちばん短い列をさがして1枚ずつ置く JavaScript にして。写真の間は6px。画面の幅が600pxより小さい時は2列に。キーボードで進む順も、見た目と同じに。',
  html:`
    <div class="view"><ol class="lanes">
      <li style="--h:70px; background:linear-gradient(#1b2438, #4a4a63 60%, #b98a78)">4:40</li>
      <li style="--h:104px; background:linear-gradient(#3d4a68, #a98b93 62%, #f0b78f)">5:10</li>
      <li class="day" style="--h:58px; background:linear-gradient(#86a4bd, #cfd3cb 60%, #f3dcb8)">6:30</li>
      <li class="day" style="--h:92px; background:linear-gradient(#5f96c3, #b4d2df)">9:00</li>
      <li style="--h:66px; background:linear-gradient(#25639f, #7fb0d2)">12:00</li>
      <li class="day" style="--h:88px; background:linear-gradient(#6298be, #d4e2e4)">15:30</li>
      <li class="day" style="--h:130px; background:linear-gradient(#8aa1b4, #e2c49b 62%, #e79f63)">17:20</li>
      <li style="--h:130px; background:linear-gradient(#3a3f63, #9c5a6c 58%, #ee8a54)">18:10</li>
      <li style="--h:90px; background:linear-gradient(#0e1526, #2b3350 60%, #6b4a5c)">19:30</li>
    </ol></div>
    <fieldset aria-label="並べ方">
      <label><input type="radio" name="nx-web-design-lanes" value="lanes" checked>積む</label>
      <label><input type="radio" name="nx-web-design-lanes" value="columns">段組み</label>
      <label><input type="radio" name="nx-web-design-lanes" value="grid">ふつうの格子</label>
    </fieldset>`,
  css:`
    .nx-web-design-lanes{ --gap:6px; background:#f0f1ef; color:#131c28; }
    .nx-web-design-lanes .view{ height:248px; overflow:hidden; }
    .nx-web-design-lanes ol{ margin:0; padding:0; list-style:none; }

    /* ここが主役：3列を決めて、積み方は grid-lanes にまかせる */
    .nx-web-design-lanes .lanes{ display:grid; grid-template-columns:repeat(3, 1fr); gap:var(--gap); }
    @supports (display:grid-lanes){ .nx-web-design-lanes .lanes{ display:grid-lanes; } }

    .nx-web-design-lanes .lanes.by-hand{ grid-auto-rows:1px; row-gap:0; }   /* 使えない時：1pxの行を作り、JavaScript が置く場所を決める */
    .nx-web-design-lanes .columns{ columns:3; column-gap:var(--gap); }
    .nx-web-design-lanes .columns li{ margin-bottom:var(--gap); break-inside:avoid; }
    .nx-web-design-lanes .grid{ display:grid; grid-template-columns:repeat(3, 1fr); align-items:start; gap:var(--gap); }

    .nx-web-design-lanes li{ height:var(--h); padding:9px 10px; color:#fff; font:500 13px/1 "Space Grotesk", system-ui, sans-serif; font-variant-numeric:tabular-nums; }
    .nx-web-design-lanes .day{ color:#0b1622; }

    .nx-web-design-lanes fieldset{ position:absolute; inset:auto 0 0; display:flex; height:52px; min-width:0; margin:0; padding:0 4px; border:0; background:#f0f1ef; }
    .nx-web-design-lanes label{ position:relative; display:flex; align-items:center; gap:8px; padding:0 12px; font-size:13px; white-space:nowrap; cursor:pointer; }
    .nx-web-design-lanes label::before{ content:""; width:7px; height:7px; border:1px solid currentColor; border-radius:50%; }
    .nx-web-design-lanes label:has(:checked)::before{ background:currentColor; }
    .nx-web-design-lanes input{ position:absolute; inset:0; margin:0; opacity:0; cursor:pointer; }
    .nx-web-design-lanes label:has(:focus-visible){ outline:2px solid #25639f; outline-offset:-4px; }`,
  js:(root) => {
    const list = root.querySelector('ol'), tiles = [...list.children], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ready = CSS.supports('display', 'grid-lanes');
    const place = (mode) => {
      list.className = mode; tiles.forEach((t) => { t.style.gridArea = ''; });
      if (mode !== 'lanes' || ready) return;
      list.classList.add('by-hand');
      const bottom = [1, 1, 1];   // 3つの列の、いまの下のはし
      tiles.forEach((t) => {
        const lane = bottom.indexOf(Math.min(...bottom)), rows = t.offsetHeight + 6;   // いちばん短い列へ入れる
        t.style.gridArea = `${bottom[lane]} / ${lane + 1} / span ${rows} / auto`; bottom[lane] += rows;
      });
    };
    root.addEventListener('change', (e) => {
      const before = tiles.map((t) => t.getBoundingClientRect());
      place(e.target.value);
      if (calm) return;
      tiles.forEach((t, i) => { const now = t.getBoundingClientRect(); t.animate([{ transform:`translate(${before[i].left - now.left}px, ${before[i].top - now.top}px)` }, { transform:'none' }], { duration:600, easing:'cubic-bezier(.65,0,.2,1)' }); });
    });
    place('lanes');
  },
  source:[status('Grid lanes', 'grid-lanes'), ['WebKit「Introducing CSS Grid Lanes」', 'https://webkit.org/blog/17660/introducing-css-grid-lanes/']], checked:SEEN,
  meta:[['使えるブラウザ', 'Safari は2026年10月から。Chrome・Edge・Firefox はまだ']],
}),

/* ---------- 3. shape() ---------- */
WD.item({
  cls:'nx-web-design-shape', h:H, name:'shape()（ふちがしなって開く、曲線の切り抜き）', en:'clip-path: shape() (elastic drawer edge)', tags:['切り抜き','メニュー'], hint:'右上のボタンを押す',
  desc:'<code>clip-path</code> に、<b>％や calc() を使って曲線を書ける</b>関数。画面の幅が変わっても、曲がりが付いてくる。点の数が同じなら、形から形へなめらかに変わる。ここでは、メニューのふちが弓のようにしなってから落ち着く。使えない時は、まっすぐなふちになる。',
  prompt:'左から出るメニューの右のふちを、CSS の clip-path: shape() で曲線にして。開く0.8秒の間に、ふちが外へ大きくふくらみ、少しもどって、ゆるい弓の形で止まるように。曲がりの大きさは @property で登録した変数1つで動かして。Esc でも閉じ、閉じている間は中の項目に Tab で入れないようにして。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Antique&text=露煎茶玉ほうじ紅番&display=swap">',
  html:`
    <span class="ghost" aria-hidden="true">露</span>
    <nav aria-label="お茶の種類">
      <a href="#nx-web-design-shape">玉露<small>覆いの下で育てる</small></a>
      <a href="#nx-web-design-shape">煎茶<small>朝の1ぱい</small></a>
      <a href="#nx-web-design-shape">ほうじ茶<small>強い火で煎る</small></a>
      <a href="#nx-web-design-shape">番茶<small>夏に摘んだ葉</small></a>
    </nav>
    <button type="button" aria-expanded="true">とじる</button>`,
  css:`
    @property --nx-web-design-shape-bow{ syntax:"<length>"; inherits:true; initial-value:42px; }
    .nx-web-design-shape{ --ground:#2b1a2c; --panel:#dbe4bd; --ink:#1c2412; background:radial-gradient(90% 120% at 92% 20%, #54324f, var(--ground) 62%); color:#f0e6ee; }
    .nx-web-design-shape .ghost{ position:absolute; right:-.08em; bottom:-.12em; color:#7b5474; font:400 clamp(190px, 58cqi, 270px)/1 "Zen Antique", "Hiragino Mincho ProN", serif; }

    /* ここが主役：右のふちだけを曲線にした四角。--nx-web-design-shape-bow が大きいほど、外へふくらむ */
    .nx-web-design-shape nav{
      --edge:calc(100% - 60px); --pull:calc(var(--edge) + var(--nx-web-design-shape-bow));
      position:absolute; inset:0 auto 0 0; display:grid; align-content:center; width:min(82%, 330px); padding:0 76px 0 22px; background:var(--panel); color:var(--ink);
      clip-path:shape(from 0 0, hline to var(--edge), curve to var(--edge) 100% with var(--pull) 32% / var(--pull) 68%, hline to 0, close);
      animation:nx-web-design-shape-open .8s cubic-bezier(.2,.7,.1,1) both;
    }
    .nx-web-design-shape nav.shut{ translate:-102% 0; visibility:hidden; transition:translate .45s cubic-bezier(.6,0,.7,.2), visibility 0s .45s; animation:nx-web-design-shape-shut .45s both; }
    @keyframes nx-web-design-shape-open{ 0%{ translate:-102% 0; --nx-web-design-shape-bow:0px; } 34%{ --nx-web-design-shape-bow:78px; } 68%{ --nx-web-design-shape-bow:22px; } 100%{ translate:0 0; --nx-web-design-shape-bow:42px; } }
    @keyframes nx-web-design-shape-shut{ to{ --nx-web-design-shape-bow:-60px; } }

    .nx-web-design-shape nav a{ display:flex; flex-wrap:wrap; align-items:baseline; gap:0 12px; min-height:56px; padding:9px 0 7px; border-bottom:1px solid rgb(28 36 18 / .28); color:inherit; font:400 27px/1.35 "Zen Antique", "Hiragino Mincho ProN", serif; text-decoration:none; }
    .nx-web-design-shape nav a:last-child{ border:0; }
    .nx-web-design-shape small{ font:500 12px/1.4 "Zen Kaku Gothic New", system-ui, sans-serif; }
    .nx-web-design-shape nav a:hover small{ text-decoration:underline; text-underline-offset:4px; }
    .nx-web-design-shape nav a:focus-visible{ outline:2px solid var(--ink); outline-offset:-3px; }

    .nx-web-design-shape button{ position:absolute; right:12px; top:12px; min-width:64px; height:44px; padding:0 8px; border:0; background:none; color:inherit; font-size:13px; text-decoration:underline; text-underline-offset:6px; cursor:pointer; }
    .nx-web-design-shape button:focus-visible{ outline:2px solid #f0e6ee; outline-offset:0; }
    @media (prefers-reduced-motion:reduce){ .nx-web-design-shape nav, .nx-web-design-shape nav.shut{ animation:none; transition:none; } }`,
  js:(root) => {
    const menu = root.querySelector('nav'), button = root.querySelector('button');
    const set = (open) => { menu.classList.toggle('shut', !open); menu.inert = !open; button.setAttribute('aria-expanded', open); button.textContent = open ? 'とじる' : 'お品書き'; };
    button.addEventListener('click', () => set(menu.inert));
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.inert){ set(false); button.focus(); } });
    menu.addEventListener('click', (e) => e.preventDefault());   // 見本なので、移らない
  },
  source:[status('shape()', 'shape-function'), mdn('shape()', 'CSS/Reference/Values/basic-shape/shape')], checked:SEEN,
  meta:[['使えるブラウザ', '2026年2月に、主なブラウザの全部がそろった']],
}),

/* ---------- 4. gap decorations ---------- */
WD.item({
  cls:'nx-web-design-gap', h:H, name:'すき間の線（row-rule と column-rule）', en:'CSS gap decorations', tags:['罫線','格子'], hint:'線の引き方を選ぶ',
  desc:'格子に並べた物の<b>「間」にだけ線を引く</b>書き方。物の1つ1つに枠線を付けると、外側にも線が出たり、二重になったりする。すき間に引けば、列の数が変わっても線が付いてくる。まだ Chrome と Edge だけなので、ほかでは疑似要素の線で同じ形にする。',
  prompt:'宿の案内の6つの数字を、3列2段の格子に並べて、間にだけ細い線を引いて。CSS の row-rule と column-rule を使い、線が交わる所は10px手前で切る（rule-break: intersection、rule-inset-junction: 10px）。外側には線を出さない。使えないブラウザでは、::before と ::after の線で近い見た目に。幅が狭い時は2列3段に。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300&text=0123456789%3A%2C&display=swap">',
  html:`
    <dl>
      <div><dt>標高</dt><dd>1,204<small>m</small></dd></div>
      <div><dt>客室</dt><dd>8<small>室</small></dd></div>
      <div><dt>湯の温度</dt><dd>42<small>℃</small></dd></div>
      <div><dt>夕食</dt><dd>18:30</dd></div>
      <div><dt>駅から</dt><dd>25<small>分</small></dd></div>
      <div><dt>最後の客</dt><dd>21<small>時</small></dd></div>
    </dl>
    <fieldset aria-label="線の引き方">
      <label><input type="radio" name="nx-web-design-gap" value="cut" checked>手前で切る</label>
      <label><input type="radio" name="nx-web-design-gap" value="join">つなぐ</label>
      <label><input type="radio" name="nx-web-design-gap" value="row">横だけ</label>
    </fieldset>`,
  css:`
    .nx-web-design-gap{ --gap:32px; --line:#5f7668; --ink:#16241c; padding:20px 20px 0; background:linear-gradient(160deg, #d3ddd4, #bccabf); color:var(--ink); }
    .nx-web-design-gap dl{ display:grid; grid-template-columns:repeat(3, 1fr); gap:var(--gap); height:216px; margin:0; overflow:clip; }

    /* ここが主役：すき間の真ん中に引く線。交わる所で切るか、つなぐかも選べる */
    @supports (row-rule:1px solid red){
      .nx-web-design-gap dl{ column-rule:1px solid var(--line); row-rule:1px solid var(--line); }
      .nx-web-design-gap:has([value=cut]:checked) dl{ rule-break:intersection; rule-inset-cap:0px; rule-inset-junction:10px; }
      .nx-web-design-gap:has([value=join]:checked) dl{ rule-break:none; rule-inset:0px; }
      .nx-web-design-gap:has([value=row]:checked) dl{ column-rule:none; rule-break:none; }
    }
    /* 使えない時：左と上に線を1本ずつ置く。いちばん外の線は、dl の overflow:clip で見えなくなる */
    @supports not (row-rule:1px solid red){
      .nx-web-design-gap dl div{ position:relative; --over:0px; }
      .nx-web-design-gap:has([value=join]:checked) dl div{ --over:calc(var(--gap) / -2); }
      .nx-web-design-gap dl div::before{ content:""; position:absolute; left:calc(var(--gap) / -2); block-size:auto; top:var(--over); bottom:var(--over); border-left:1px solid var(--line); }
      .nx-web-design-gap dl div::after{ content:""; position:absolute; top:calc(var(--gap) / -2); left:var(--over); right:var(--over); border-top:1px solid var(--line); }
      .nx-web-design-gap:has([value=row]:checked) dl div{ --over:calc(var(--gap) / -2); }
      .nx-web-design-gap:has([value=row]:checked) dl div::before{ display:none; }
    }

    .nx-web-design-gap dl div{ display:flex; flex-direction:column; justify-content:space-between; min-width:0; }
    .nx-web-design-gap dt{ font-size:12.5px; line-height:1.4; }
    .nx-web-design-gap dd{ margin:0; font:300 clamp(28px, 9cqi, 46px)/.9 Jost, "Helvetica Neue", Arial, sans-serif; letter-spacing:-.05em; white-space:nowrap; }
    .nx-web-design-gap small{ margin-left:4px; font:500 12.5px/1 "Zen Kaku Gothic New", system-ui, sans-serif; letter-spacing:0; }
    @container (max-width:380px){
      .nx-web-design-gap dl{ --gap:22px; grid-template-columns:repeat(2, 1fr); }
      .nx-web-design-gap dl div{ flex-direction:row; align-items:end; gap:8px; }
      .nx-web-design-gap dt{ align-self:start; white-space:nowrap; }
    }

    .nx-web-design-gap fieldset{ display:flex; gap:22px; height:56px; min-width:0; margin:6px 0 0; padding:0; border:0; }
    .nx-web-design-gap label{ position:relative; display:grid; place-items:center; min-width:44px; font-size:13px; white-space:nowrap; cursor:pointer; }
    .nx-web-design-gap label:has(:checked){ background:linear-gradient(currentColor, currentColor) 0 calc(50% + 14px) / 100% 1px no-repeat; }
    .nx-web-design-gap input{ position:absolute; inset:0; margin:0; opacity:0; cursor:pointer; }
    .nx-web-design-gap label:has(:focus-visible){ outline:2px solid var(--ink); outline-offset:-2px; }`,
  source:[['Chrome for Developers「Gap decorations」', 'https://developer.chrome.com/blog/gap-decorations-stable'], status('Gap decorations', 'gap-decorations')], checked:SEEN,
  meta:[['使えるブラウザ', 'Chrome と Edge は2026年6月から。Safari と Firefox はまだ']],
}),

/* ---------- 5. command / commandfor ---------- */
WD.item({
  cls:'nx-web-design-command', h:H, name:'commandfor（ボタンだけで、窓を開け閉めする）', en:'Invoker Commands (command / commandfor)', tags:['HTML','ダイアログ'], hint:'「あらすじ」を押す',
  desc:'ボタンに <code>commandfor="窓のid"</code> と <code>command="show-modal"</code> を書くだけで、<b>JavaScriptなしで窓が開く</b>。閉じる方は <code>command="close"</code>。Esc で閉じる事も、キーの位置がボタンへもどる事も、ブラウザがやってくれる。外側を押して閉じるには <code>closedby="any"</code> を足す。',
  prompt:'映画の紹介ページに「あらすじ」のボタンを付け、押すと dialog の窓が右から出るようにして。JavaScript は書かず、button の commandfor と command="show-modal"、閉じるボタンは command="close" を使う。窓の外を押しても閉じるように closedby="any" も。出る時は @starting-style で0.5秒すべらせ、動きを減らす設定では、すぐ出して。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaisei+Opti&text=沈む庭&display=swap">',
  html:`
    <div class="beam" aria-hidden="true"></div>
    <p>みずうみ座　冬の3本</p>
    <h5>沈む庭</h5>
    <p class="data">1時間52分　字幕つき</p>
    <button type="button" class="open" commandfor="nx-web-design-command-story" command="show-modal">あらすじ</button>
    <dialog id="nx-web-design-command-story" closedby="any" aria-labelledby="nx-web-design-command-title">
      <h6 id="nx-web-design-command-title">あらすじ</h6>
      <p>ダムの底へ沈む村に、庭師が1人だけ残った。水が来る朝まで、あと40日。だれも見ない庭に、毎日はさみを入れつづける。</p>
      <p>ある日、村を出たはずの子どもが、苗を1本かかえてもどってくる。</p>
      <button type="button" commandfor="nx-web-design-command-story" command="close">とじる</button>
    </dialog>`,
  css:`
    .nx-web-design-command{ --ink:#e9ebe6; padding:22px 24px; background:#0c1216; color:var(--ink); }
    /* 映写機の光：1点から広がる、うすいくさび形 */
    .nx-web-design-command .beam{ position:absolute; inset:-20%; background:conic-gradient(from 232deg at 96% 12%, transparent, rgb(214 226 222 / .34) 9deg 26deg, transparent 39deg); mask:linear-gradient(250deg, #000 20%, #0004 80%); filter:blur(7px); }
    .nx-web-design-command > :not(.beam, dialog){ position:relative; }
    .nx-web-design-command > p{ margin:0; font-size:12.5px; line-height:1.6; }
    .nx-web-design-command h5{ margin:22px 0 12px -.04em; font:400 clamp(76px, 25cqi, 112px)/1 "Kaisei Opti", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.06em; }
    .nx-web-design-command .open{ position:absolute; left:24px; bottom:22px; height:48px; padding:0 26px; border:1px solid var(--ink); border-radius:0; background:none; color:inherit; font-size:14px; cursor:pointer; transition:background-color .3s, color .3s; }
    .nx-web-design-command .open:hover{ background:var(--ink); color:#0c1216; }
    .nx-web-design-command button:focus-visible{ outline:2px solid #8fc4c0; outline-offset:3px; }

    /* 窓：画面の右はしから出る1枚の紙 */
    .nx-web-design-command dialog{ box-sizing:border-box; width:min(88vw, 400px); height:100dvh; max-height:none; margin:0 0 0 auto; padding:64px 36px 32px; border:0; background:#e6e9e4; color:#12191c; translate:100% 0; transition:translate .5s cubic-bezier(.2,.7,.1,1), overlay .5s allow-discrete, display .5s allow-discrete; }
    .nx-web-design-command dialog[open]{ translate:0 0; }
    @starting-style{ .nx-web-design-command dialog[open]{ translate:100% 0; } }
    .nx-web-design-command dialog::backdrop{ background:rgb(12 18 22 / .62); }
    .nx-web-design-command h6{ margin:0 0 24px; font:400 34px/1.2 "Shippori Mincho", "Hiragino Mincho ProN", serif; }
    .nx-web-design-command dialog p{ margin:0 0 1.2em; font-size:15px; line-height:2; }
    .nx-web-design-command dialog button{ min-width:88px; height:48px; padding:0; border:0; border-bottom:1px solid; background:none; color:#12191c; font-size:14px; text-align:left; cursor:pointer; }
    .nx-web-design-command dialog button:focus-visible{ outline-color:#1d6a66; }
    @media (prefers-reduced-motion:reduce){ .nx-web-design-command dialog{ transition:none; } }`,
  js:(root) => {
    // 使えるブラウザでは、ここは何もしない。古いブラウザのためだけの、開け閉め
    if ('commandForElement' in HTMLButtonElement.prototype) return;
    const story = root.querySelector('dialog');
    root.addEventListener('click', (e) => { const b = e.target.closest('[command]'); if (b) b.getAttribute('command') === 'close' ? story.close() : story.showModal(); });
  },
  source:[status('Invoker commands', 'invoker-commands'), mdn('Invoker Commands API', 'API/Invoker_Commands_API'), status('dialog closedby', 'dialog-closedby')], checked:SEEN,
  meta:[['使えるブラウザ', 'commandfor は2025年12月、closedby は2026年12月に、主なブラウザの全部がそろった']],
}),

/* ---------- 6. sin() / cos() ---------- */
WD.item({
  cls:'nx-web-design-cos', h:H, name:'円の上に、等しく並べる輪（sin() と cos()）', en:'CSS trigonometric functions, radial layout', tags:['円','並べ方'], hint:'月を押す。矢印キーでも回る',
  desc:'CSS の三角関数で、<b>角度と半径から置き場所を計算</b>して、物を円の上に並べる。場所だけを決めるので、字はまっすぐ立ったまま。角度の変数を1つ動かせば、輪がまるごと回る。月・時刻・色の見本など、くり返す物を選ばせる時に。',
  prompt:'12か月の数字を、CSS の cos() と sin() で円の上に等しく並べて。押した月が、近い方へ回っていちばん上に来るように。回る角度は @property で登録した変数1つにして、0.9秒でなめらかに。字はいつもまっすぐに。上に来た月だけ大きく、その月の野菜を真ん中に出して。左右の矢印キーでも選べるように。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@144,300&text=0123456789&display=swap">',
  html:`
    <div class="ring" aria-hidden="true"></div>
    <div class="months" role="radiogroup" aria-label="月"></div>
    <p role="status"><b></b><span></span></p>`,
  css:`
    @property --nx-web-design-cos-turn{ syntax:"<number>"; inherits:true; initial-value:0; }
    .nx-web-design-cos{ --ink:#241a3e; --hot:#b3261e; --r:clamp(122px, 42cqi, 196px); --y:calc(var(--r) + 58px); background:linear-gradient(#e4e1ec, #d2cfe0); color:var(--ink); }

    /* 60本の細い目盛り。輪の外側だけを残す */
    .nx-web-design-cos .ring{ position:absolute; left:50%; top:var(--y); width:calc(var(--r) * 2 - 62px); aspect-ratio:1; translate:-50% -50%; border-radius:50%; background:repeating-conic-gradient(from -.35deg, var(--ink) 0 .7deg, transparent 0 6deg); mask:radial-gradient(closest-side, transparent calc(100% - 9px), #000 calc(100% - 8px)); rotate:calc(var(--nx-web-design-cos-turn) * 30deg); transition:--nx-web-design-cos-turn .9s cubic-bezier(.65,0,.2,1); }

    .nx-web-design-cos .months{ position:absolute; left:50%; top:var(--y); transition:--nx-web-design-cos-turn .9s cubic-bezier(.65,0,.2,1); }
    .nx-web-design-cos button{
      --angle:calc((var(--i) + var(--nx-web-design-cos-turn)) * 30deg - 90deg);
      position:absolute; left:-24px; top:-24px; width:48px; height:48px; padding:0; border:0; border-radius:50%; background:none; color:inherit;
      font:300 19px/48px Fraunces, "Times New Roman", serif; font-variant-numeric:lining-nums; cursor:pointer;
      /* ここが主役：横は cos、縦は sin。半径 --r をかける */
      translate:calc(cos(var(--angle)) * var(--r)) calc(sin(var(--angle)) * var(--r));
      transition:font-size .5s, color .3s;
    }
    .nx-web-design-cos button[aria-checked=true]{ color:var(--hot); font-size:54px; letter-spacing:-.05em; }
    .nx-web-design-cos button:hover{ color:var(--hot); }
    .nx-web-design-cos button:focus-visible{ outline:2px solid var(--hot); outline-offset:-2px; }

    .nx-web-design-cos p{ position:absolute; left:50%; top:calc(var(--r) * .46 + 58px); display:grid; justify-items:center; gap:8px; width:70%; margin:0; translate:-50% 0; text-align:center; pointer-events:none; }
    .nx-web-design-cos p b{ font:400 clamp(38px, 13cqi, 56px)/1.1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; white-space:nowrap; }
    .nx-web-design-cos p span{ font-size:12.5px; line-height:1.6; }
    @media (prefers-reduced-motion:reduce){ .nx-web-design-cos :is(.ring, .months, button){ transition:none; } }`,
  js:(root) => {
    const foods = [['小松菜', '霜にあたって、甘くなる'], ['芽キャベツ', '1本の茎に、50こ'], ['菜の花', 'つぼみのうちに摘む'], ['たけのこ', '掘った日に、ゆでる'], ['そら豆', 'さやが上を向く'], ['新しょうが', 'つけ根が桃色'], ['きゅうり', '朝、いぼの痛いうちに'], ['とうもろこし', '湯をわかしてから、もぐ'], ['里いも', '洗わず、土のまま'], ['かぼちゃ', '収穫して、1か月ねかせる'], ['れんこん', '水の中から、手で掘る'], ['大根', '葉のついたまま届く']];
    const box = root.querySelector('.months'), [name, note] = root.querySelectorAll('p > *');
    box.innerHTML = foods.map((f, i) => `<button type="button" role="radio" style="--i:${i}" aria-label="${i + 1}月、${f[0]}">${i + 1}</button>`).join('');
    const all = [...box.children]; let now = 0, turn = 0;
    const pick = (i, focus) => {
      let step = (i - now + 18) % 12 - 6;   // 近い方へ回る（−6〜5）
      now = i; turn -= step;
      for (const el of [box, root.querySelector('.ring')]) el.style.setProperty('--nx-web-design-cos-turn', turn);
      all.forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; });
      name.textContent = foods[i][0]; note.textContent = foods[i][1];
      if (focus) all[i].focus({ preventScroll:true });
    };
    box.addEventListener('click', (e) => { const i = all.indexOf(e.target.closest('button')); if (i >= 0) pick(i); });
    box.addEventListener('keydown', (e) => { const go = { ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1 }[e.key]; if (go){ e.preventDefault(); pick((now + go + 12) % 12, true); } });
    pick(9);
  },
  source:[status('CSS の三角関数', 'trig-functions'), mdn('cos()', 'CSS/Reference/Values/cos')], checked:SEEN,
  meta:[['使えるブラウザ', '2023年3月から、主なブラウザの全部で使える']],
}),

/* ---------- 7. ミシン目の付いたチケット ---------- */
WD.item({
  cls:'nx-web-design-ticket', h:H, name:'切り欠きとミシン目のチケット（丸い穴のマスク）', en:'ticket shape with notches and perforation (radial-gradient mask)', tags:['切り抜き','券'], hint:'「もぎる」を押す',
  desc:'<code>radial-gradient</code> で作った丸い穴を <code>mask</code> に重ねると、<b>両はしの切り欠きと、点線の穴が本当に抜ける</b>。白い丸を上に置く作り方とちがい、後ろの色や写真が透けて見え、影も穴の形に付く。入場券・クーポン・予約の控えに。',
  prompt:'公演の入場券を、CSSだけで本物のチケットの形にして。本体と半券の境目に、上下の半径12pxの丸い切り欠きと、10pxおきの小さなミシン穴を、radial-gradient の mask で抜く。3つの穴は mask-composite: intersect で重ねる。「もぎる」を押すと、半券が0.9秒で少し傾いて離れ、「入場済み」に替わるように。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@800&text=0123456789BSATURD%3A.-&display=swap">',
  html:`
    <div class="ticket">
      <div class="main"><small>みなと公会堂　大ホール</small><h5>音のない<br>動物園</h5><time datetime="2027-04-17T18:30">4.17 SAT 18:30</time></div>
      <button type="button" class="stub"><small>1階 B列</small><b>14</b><span>もぎる</span></button>
    </div>
    <p role="status"></p>`,
  css:`
    .nx-web-design-ticket{ --paper:#f4eef4; --ink:#34102f; --hole:12px; display:grid; place-items:center; padding:0 14px; background:radial-gradient(120% 90% at 20% 0, #f3a27c, transparent 60%), radial-gradient(120% 110% at 90% 100%, #40205c, transparent 70%), #b2486a; color:var(--ink); }
    .nx-web-design-ticket .ticket{ display:flex; width:100%; max-width:430px; height:196px; filter:drop-shadow(0 16px 18px rgb(52 16 47 / .38)); }
    .nx-web-design-ticket :is(.main, .stub){ background:var(--paper); mask-composite:intersect; }

    /* ここが主役：とう明な丸を3種類重ねて、紙に穴をあける。上の角・下の角・10pxおきの小さな穴 */
    .nx-web-design-ticket .main{ flex:1; display:flex; flex-direction:column; min-width:0; padding:18px 14px 16px 20px; mask-image:radial-gradient(circle var(--hole) at 100% 0, #0000 97%, #000), radial-gradient(circle var(--hole) at 100% 100%, #0000 97%, #000), radial-gradient(circle 2px at 100% 50%, #0000 80%, #000); mask-size:100% 100%, 100% 100%, 100% 10px; }
    .nx-web-design-ticket .stub{ flex:0 0 92px; display:flex; flex-direction:column; align-items:center; padding:20px 6px 0; border:0; border-radius:0; color:inherit; font:inherit; cursor:pointer; transform-origin:0 100%; mask-image:radial-gradient(circle var(--hole) at 0 0, #0000 97%, #000), radial-gradient(circle var(--hole) at 0 100%, #0000 97%, #000), radial-gradient(circle 2px at 0 50%, #0000 80%, #000); mask-size:100% 100%, 100% 100%, 100% 10px; }
    .nx-web-design-ticket .stub{ transition:translate .9s cubic-bezier(.3,.7,.2,1), rotate .9s cubic-bezier(.3,.7,.2,1); }
    .nx-web-design-ticket .torn .stub{ translate:14px 12px; rotate:7deg; }

    .nx-web-design-ticket small{ font-size:12px; line-height:1.4; }
    .nx-web-design-ticket h5{ margin:10px 0 auto; font:700 clamp(30px, 9.4cqi, 42px)/1.12 "Noto Serif JP", "Hiragino Mincho ProN", serif; letter-spacing:-.04em; }
    .nx-web-design-ticket time{ font:800 23px/1 "Big Shoulders Display", Impact, sans-serif; letter-spacing:.02em; }
    .nx-web-design-ticket b{ margin-top:8px; font:800 78px/.9 "Big Shoulders Display", Impact, sans-serif; }
    .nx-web-design-ticket .stub span{ display:grid; place-items:center; flex:1; font-size:13px; text-decoration:underline; text-underline-offset:5px; }
    .nx-web-design-ticket .stub:focus-visible b{ outline:2px solid var(--ink); outline-offset:3px; }   /* 外側の枠は mask で切れるので、中の数字を囲む */
    .nx-web-design-ticket p{ position:absolute; clip-path:inset(50%); }
    @container (max-width:330px){ .nx-web-design-ticket .stub{ flex-basis:78px; } .nx-web-design-ticket .main{ padding-left:15px; } }
    @media (prefers-reduced-motion:reduce){ .nx-web-design-ticket .stub{ transition:none; } }`,
  js:(root) => {
    const ticket = root.querySelector('.ticket'), stub = root.querySelector('.stub');
    stub.addEventListener('click', () => {
      const torn = ticket.classList.toggle('torn');
      stub.querySelector('span').textContent = torn ? '入場済み' : 'もぎる';
      root.querySelector('p').textContent = torn ? '半券をもぎりました' : '元にもどしました';
    });
  },
  source:[status('Masks', 'masks'), mdn('mask-composite', 'CSS/Reference/Properties/mask-composite')], checked:SEEN,
  meta:[['使えるブラウザ', 'mask は2023年12月から、主なブラウザの全部で使える']],
}),
] });

/* ==================== スクロール演出 ==================== */
NX.add('scroll', { title:'奥行きの中を、送って進む', note:'平らな画面に、回る・抜ける・重なるという奥行きを足します。どれも、指とキーボードで送った分だけ動き、手を止めると止まります。', items:[

/* ---------- 1. カバーフロー ---------- */
WD.item({
  cls:'nx-web-design-flow', h:H, name:'カバーフロー（左右の表紙が、斜めに立つ）', en:'cover flow (scroll-driven 3D carousel)', tags:['横スクロール','表紙'], hint:'横に送る。下の矢印でも動く',
  desc:'真ん中の1枚だけが正面を向き、<b>左右の表紙は斜めに立って重なる</b>並べ方。せまい幅に、たくさんの表紙を見せられる。音楽・本・映画の棚に。1枚ずつの傾きは、横に送った位置とつながるので、指を止めれば途中でも止まる。題は真ん中の1枚だけに出す。',
  prompt:'レコード7枚を、カバーフローで横に並べて。真ん中は正面、左右は rotateY で58度かたむけ、前の物ほど手前に重ねる。傾きは CSS の view-timeline（横向き）で、送った位置とつなげて。scroll-snap で1枚ずつ真ん中に止め、前へ・次への44pxのボタンも付ける。使えないブラウザと、動きを減らす設定では、平らに並べて。',
  html:`
    <ul tabindex="0" aria-label="レコード7枚。横に送れます">
      <li><div class="a"><b>凪</b></div></li>
      <li><div class="b"><b>Orbit</b></div></li>
      <li><div class="c"><b>0</b></div></li>
      <li><div class="d"><b>霧笛</b></div></li>
      <li><div class="e"><b>Fan</b></div></li>
      <li><div class="f"><b>十一月</b></div></li>
      <li><div class="g"><b>8号室</b></div></li>
    </ul>
    <footer><button type="button" aria-label="前のレコード">←</button><p role="status"><b></b><span></span></p><button type="button" aria-label="次のレコード">→</button></footer>`,
  css:`
    .nx-web-design-flow{ --size:168px; background:linear-gradient(#cdd0d4, #eceded 58%, #b9bcc2 74%, #d6d8db); color:#15181c; }
    .nx-web-design-flow ul{ display:flex; align-items:start; gap:14px; height:228px; margin:0; padding:26px calc(50% - var(--size) / 2) 0; overflow:auto hidden; scroll-snap-type:x mandatory; scrollbar-width:none; list-style:none; }
    .nx-web-design-flow li{ flex:0 0 var(--size); scroll-snap-align:center; }
    .nx-web-design-flow li div{ position:relative; width:var(--size); height:var(--size); padding:14px; overflow:hidden; box-shadow:0 18px 20px -14px rgb(10 14 20 / .55); }
    .nx-web-design-flow ul:focus-visible{ outline:2px solid #15181c; outline-offset:-4px; }

    @media (prefers-reduced-motion:no-preference){ @supports (animation-timeline:view()){
      .nx-web-design-flow ul{ gap:0; padding-inline:calc(50% - 41px); }
      .nx-web-design-flow li{ flex-basis:82px; view-timeline:--nx-web-design-flow inline; animation:nx-web-design-flow-order linear both; animation-timeline:view(inline); }
      /* ここが主役：横に送った位置（右はし 0% → 真ん中 50% → 左はし 100%）で、傾きを決める */
      .nx-web-design-flow li div{ margin-left:calc((82px - var(--size)) / 2); animation:nx-web-design-flow-turn linear both; animation-timeline:--nx-web-design-flow; }
      @keyframes nx-web-design-flow-order{ 50%{ z-index:20; } }
      @keyframes nx-web-design-flow-turn{
        0%, 36%{ transform:perspective(620px) translate3d(38px, 0, -70px) rotateY(-58deg); }
        50%{ transform:perspective(620px); }
        64%, 100%{ transform:perspective(620px) translate3d(-38px, 0, -70px) rotateY(58deg); }
      }
    } }

    /* 表紙：自分のサイトでは、ここを写真（<img>）に替える */
    .nx-web-design-flow li b{ position:relative; display:block; font:600 34px/1.1 "Shippori Mincho", "Hiragino Mincho ProN", serif; letter-spacing:-.03em; }
    .nx-web-design-flow .a{ background:linear-gradient(#e7ebe9 30%, transparent 30%), repeating-linear-gradient(#20576b 0 1px, #cfdedd 1px 6px); color:#12303c; }
    .nx-web-design-flow .b{ background:repeating-radial-gradient(circle at 78% 86%, transparent 0 5px, #c9b78d 5px 6px) #17181b; color:#f0e7d2; }
    .nx-web-design-flow .b b{ font:500 27px/1 "Space Grotesk", sans-serif; }
    .nx-web-design-flow .c{ background:#bb3418; color:#fbe9dc; }
    .nx-web-design-flow .c b{ margin:-30px 0 0 -10px; font:500 230px/1 "Space Grotesk", sans-serif; letter-spacing:-.08em; }
    .nx-web-design-flow .d{ background:radial-gradient(70% 34% at 34% 66%, #f4f1e8, transparent), linear-gradient(#5f7780, #b8c2c0 60%, #83949a); color:#fff; }
    .nx-web-design-flow .d b{ font-size:58px; writing-mode:vertical-rl; color:#0f2027; }
    .nx-web-design-flow .e{ background:repeating-conic-gradient(from 0deg at 0 100%, #e6dcc6 0 .5deg, #274a3d .5deg 3deg); color:#f4ecd9; }
    .nx-web-design-flow .e b{ width:max-content; padding:2px 6px; background:#274a3d; font:500 27px/1.2 "Space Grotesk", sans-serif; }
    .nx-web-design-flow .f{ background:linear-gradient(100deg, #d9a93a, #c48a1e); color:#2a1b04; }
    .nx-web-design-flow .f b{ position:absolute; right:10px; bottom:6px; font-size:50px; writing-mode:vertical-rl; }
    .nx-web-design-flow .g{ background:radial-gradient(circle, #b9a7dc 1.1px, transparent 1.5px) 0 0 / 8px 8px, #2b2142; color:#efe9fb; }
    .nx-web-design-flow .g::before{ content:""; position:absolute; inset:0; background:linear-gradient(#2b2142 34%, transparent); }

    .nx-web-design-flow footer{ display:flex; align-items:center; justify-content:space-between; height:72px; padding:0 14px 8px; }
    .nx-web-design-flow footer button{ width:48px; height:48px; padding:0; border:0; background:none; color:inherit; font-size:20px; cursor:pointer; }
    .nx-web-design-flow footer button:focus-visible{ outline:2px solid; outline-offset:-4px; }
    .nx-web-design-flow footer p{ display:grid; justify-items:center; margin:0; }
    .nx-web-design-flow footer b{ font:600 20px/1.3 "Shippori Mincho", "Hiragino Mincho ProN", serif; }
    .nx-web-design-flow footer span{ font-size:12px; }`,
  js:(root) => {
    const list = root.querySelector('ul'), items = [...list.children], [title, band] = root.querySelectorAll('footer p > *'), [prev, next] = root.querySelectorAll('footer button');
    const names = [['凪', '港の弦楽四重奏'], ['Orbit', '夜の実験室'], ['0', '零番の合唱'], ['霧笛', '灯台守の歌'], ['Fan', '風の打楽器'], ['十一月', '落ち葉の三重奏'], ['8号室', '古い宿のピアノ']];
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let now = -1;
    const step = () => items[1].offsetLeft - items[0].offsetLeft;
    const read = () => { const i = Math.max(0, Math.min(6, Math.round(list.scrollLeft / step()))); if (i === now) return; now = i; [title.textContent, band.textContent] = names[i]; };
    const go = (i, behavior) => list.scrollTo({ left:Math.max(0, Math.min(6, i)) * step(), behavior:calm ? 'instant' : behavior });
    list.addEventListener('scroll', read, { passive:true });
    prev.addEventListener('click', () => go(now - 1, 'smooth')); next.addEventListener('click', () => go(now + 1, 'smooth'));
    go(3, 'instant'); read();
  },
  source:[status('scroll-driven animations', 'scroll-driven-animations'), mdn('view-timeline', 'CSS/Reference/Properties/view-timeline')], checked:SEEN,
  meta:[['使えるブラウザ', '2026年10月に、主なブラウザの全部がそろった。古いブラウザでは、平らに並ぶ']],
}),

/* ---------- 2. 円筒 ---------- */
WD.item({
  cls:'nx-web-design-drum', h:H, name:'円筒に巻いた一覧（送ると回る）', en:'3D cylinder list (scroll-driven rotateX)', tags:['一覧','3D'], hint:'枠の中を、縦に送る',
  desc:'字の行を<b>見えない筒に巻きつけ</b>、送ると筒が回って、次の行が下から起き上がる。真ん中の行だけが正面を向くので、目が自然にそこへ行く。作品名・人名・言葉の一覧など、短い語を大きく見せたい時に。長い文や、早くさがしたい一覧には向かない。',
  prompt:'風の名前18個を、大きな明朝で円筒に巻いた一覧にして。1行20度ずつ rotateX で回し、translateZ で半径150pxの筒の表に置く。縦に送ると CSS の scroll-timeline で筒が回る。裏側の字は backface-visibility で消し、上下は地の色へとかして。1行ごとに scroll-snap で止める。動きを減らす設定では、ふつうの縦の一覧に。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@700&text=東風春一番貝寄花嵐薫青黒南白山背涼野分雁渡し金木枯ら空っ隙間朔北&display=swap">',
  html:`<div class="view" tabindex="0" role="region" aria-label="風の名前。縦に送れます"><div class="stage"><ul></ul></div></div>`,
  css:`
    .nx-web-design-drum{ --ground:#c7dbe2; --ink:#0c2836; background:var(--ground); color:var(--ink); }
    .nx-web-design-drum .view{ position:relative; height:100%; overflow:hidden auto; scrollbar-width:none; }
    .nx-web-design-drum .view:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    .nx-web-design-drum ul{ margin:0; padding:0; list-style:none; }
    .nx-web-design-drum li{ display:grid; grid-template-columns:80px 1fr auto; align-items:center; height:54px; padding:0 22px; font-size:12.5px; }
    .nx-web-design-drum li b{ font:700 clamp(34px, 10cqi, 44px)/1 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; white-space:nowrap; }

    @media (prefers-reduced-motion:no-preference){ @supports (animation-timeline:scroll()){
      .nx-web-design-drum .view{ scroll-timeline:--nx-web-design-drum block; scroll-snap-type:y proximity; }
      .nx-web-design-drum .view::after{ content:""; display:block; height:918px; }              /* 17行 × 54px。送れる長さ */
      .nx-web-design-drum .stop{ position:absolute; top:calc(var(--i) * 54px); height:54px; scroll-snap-align:start; }
      .nx-web-design-drum .stage{ position:sticky; top:0; height:300px; overflow:hidden; perspective:760px; mask:linear-gradient(transparent 2%, #000 38% 62%, transparent 98%); }
      .nx-web-design-drum .stage::before{ content:""; position:absolute; inset:calc(50% - 33px) 22px; border-block:1px solid rgb(12 40 54 / .4); }
      .nx-web-design-drum ul{ position:absolute; inset:50% 0 auto; height:0; transform-style:preserve-3d; animation:nx-web-design-drum-spin linear both; animation-timeline:--nx-web-design-drum; }
      /* ここが主役：1行ずつ20度まわしてから、手前へ150px。これで、筒の表に貼りつく */
      .nx-web-design-drum li{ position:absolute; inset:-27px 0 auto; transform:rotateX(calc(var(--i) * -20deg)) translateZ(150px); backface-visibility:hidden; }
      @keyframes nx-web-design-drum-spin{ from{ transform:translateZ(-150px) rotateX(0deg); } to{ transform:translateZ(-150px) rotateX(340deg); } }
    } }`,
  js:(root) => {
    const winds = [['こち', '東風', '春'], ['はるいちばん', '春一番', '早春'], ['かいよせ', '貝寄風', '春'], ['はなあらし', '花嵐', '桜のころ'], ['くんぷう', '薫風', '5月'], ['あおあらし', '青嵐', '初夏'], ['くろはえ', '黒南風', '梅雨'], ['しろはえ', '白南風', '梅雨明け'], ['やませ', '山背', '夏'], ['すずかぜ', '涼風', '晩夏'], ['のわき', '野分', '秋'], ['かりわたし', '雁渡し', '秋'], ['きんぷう', '金風', '秋'], ['こがらし', '木枯らし', '晩秋'], ['からっかぜ', '空っ風', '冬'], ['すきまかぜ', '隙間風', '冬'], ['さくふう', '朔風', '冬'], ['きたかぜ', '北風', '冬']];
    const view = root.querySelector('.view');
    root.querySelector('ul').innerHTML = winds.map(([kana, name, when], i) => `<li style="--i:${i}"><span>${kana}</span><b>${name}</b><span>${when}</span></li>`).join('');
    view.insertAdjacentHTML('beforeend', winds.map((w, i) => `<i class="stop" style="--i:${i}"></i>`).join(''));   // 1行ごとに止まる印
    view.scrollTop = 54 * 6;
  },
  source:[status('scroll-driven animations', 'scroll-driven-animations'), mdn('animation-timeline', 'CSS/Reference/Properties/animation-timeline')], checked:SEEN,
  meta:[['使えるブラウザ', '2026年10月に、主なブラウザの全部がそろった。古いブラウザでは、ふつうの縦の一覧になる']],
}),

/* ---------- 3. 字の穴を通りぬける ---------- */
WD.item({
  cls:'nx-web-design-through', h:H, name:'字の穴を通りぬけて、次の場面へ', en:'text mask zoom (scroll through the letters)', tags:['オープニング','切り抜き'], hint:'枠の中を、縦に送る',
  desc:'題の字が<b>窓になっていて、送ると字がどんどん大きくなり、その中を通りぬける</b>と、向こうの写真が画面いっぱいになる。旅・映画・新しい街のサイトの入口に。通りぬける1点は、線の太い字の真ん中に合わせる。字の細い所をねらうと、最後に枠が残る。',
  prompt:'サイトの最初の画面を、桃色の地に「TIDE」の字の形の穴があき、海の写真が見えるようにして。縦に送ると、「I」の縦線の真ん中へ向かって字が1倍から40倍まで大きくなり、字の中を通りぬけたら写真が画面いっぱいになる。Canvas の destination-out でくりぬき、大きさは送った割合の指数で決める。動きを減らす設定では、拡大せずに切りかえて。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&text=TIDE&display=swap">',
  html:`
    <div class="view" tabindex="0" role="region" aria-label="縦に送ると、字の中を通りぬけます"><div class="stage">
      <canvas class="photo" role="img" aria-label="空から見た、砂浜へ寄せる波"></canvas>
      <p class="after">引き潮　14:20<b>島まで、歩いて渡れます</b></p>
      <canvas class="cut" role="img" aria-label="TIDE"></canvas>
      <p class="before"><span>しおさい町の、潮の案内</span><span>3月</span></p>
    </div></div>`,
  css:`
    .nx-web-design-through{ --ground:#edd3c8; --ink:#3a1c18; background:var(--ground); color:var(--ink); }
    .nx-web-design-through .view{ height:100%; overflow:hidden auto; scrollbar-width:none; }
    .nx-web-design-through .view::after{ content:""; display:block; height:900px; }
    .nx-web-design-through .view:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    .nx-web-design-through .stage{ position:sticky; top:0; height:100%; min-height:300px; overflow:hidden; }
    .nx-web-design-through canvas{ position:absolute; inset:0; width:100%; height:100%; }
    .nx-web-design-through .photo{ object-fit:cover; }
    .nx-web-design-through p{ position:absolute; margin:0; font-size:12.5px; }
    .nx-web-design-through .before{ inset:18px 20px auto; display:flex; justify-content:space-between; }
    .nx-web-design-through .after{ left:20px; top:18px; color:#fff; opacity:0; }
    .nx-web-design-through .after b{ display:block; margin-top:4px; font:600 clamp(21px, 6.6cqi, 30px)/1.4 "Shippori Mincho", "Hiragino Mincho ProN", serif; }`,
  js:(root) => {
    const view = root.querySelector('.view'), photo = root.querySelector('.photo'), cut = root.querySelector('.cut'), g = cut.getContext('2d');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x) => Math.max(0, Math.min(1, x)), soft = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    let w = 0, h = 0;
    const draw = () => {
      let p = clamp(view.scrollTop / (view.scrollHeight - view.clientHeight || 1)); if (calm) p = p < .5 ? 0 : 1;
      const zoom = 40 ** clamp(p / .8);   // かけ算で大きくすると、同じ速さで近づいて見える
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = getComputedStyle(root).backgroundColor; g.clearRect(0, 0, cut.width, cut.height);
      if (p < .8){
        g.fillRect(0, 0, cut.width, cut.height);
        g.font = '100px Anton, Impact, sans-serif'; g.textBaseline = 'alphabetic';
        const size = Math.min(w * .9 / g.measureText('TIDE').width, h * .72 / 86), start = (w - g.measureText('TIDE').width * size) / 2;
        const aimX = start + (g.measureText('T').width + g.measureText('I').width / 2) * size, aimY = h * .56, foot = aimY + 43 * size, d = cut.width / w;
        // ここが主役：「I」の真ん中（aimX, aimY）を動かさずに、字だけを大きくして、地の色をくりぬく
        g.setTransform(d * zoom, 0, 0, d * zoom, d * aimX * (1 - zoom), d * aimY * (1 - zoom));
        g.globalCompositeOperation = 'destination-out'; g.translate(start, foot); g.scale(size, size); g.fillText('TIDE', 0, 0);
      }
      root.querySelector('.before').style.opacity = 1 - clamp(p * 5);
      root.querySelector('.after').style.opacity = soft(.74, .95, p);
      photo.style.transform = calm ? 'none' : `scale(${1.25 - .25 * p})`;
    };
    const fit = () => { w = cut.clientWidth; h = cut.clientHeight; const d = Math.min(2, devicePixelRatio); cut.width = w * d; cut.height = h * d; if (w) draw(); };
    const watch = new ResizeObserver(fit); watch.observe(cut);
    view.addEventListener('scroll', draw, { passive:true });
    document.fonts.load('100px Anton', 'TIDE').then(draw);

    // 絵：自分のサイトでは、ここを写真（<img>）に替える。岸からの長さで、砂・白い泡・浅い海・深い海の色を決める
    const W = photo.width = 640, D = photo.height = 400, c = photo.getContext('2d'), image = c.createImageData(W, D), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const dot = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = soft(0, 1, x - i), v = soft(0, 1, y - j); return (dot(i, j) * (1 - u) + dot(i + 1, j) * u) * (1 - v) + (dot(i, j + 1) * (1 - u) + dot(i + 1, j + 1) * u) * v; };
    const cloud = (x, y) => noise(x, y) * .5 + noise(x * 2.1, y * 2.1) * .27 + noise(x * 4.3, y * 4.3) * .15 + noise(x * 8.7, y * 8.7) * .08;
    for (let y = 0; y < D; y++) for (let x = 0; x < W; x++){
      const deep = 292 - x * .3 - y + 90 * (cloud(x / 150, 3 + y / 400) - .5) + 26 * (cloud(x / 34, y / 34) - .5), lace = cloud(x / 11, y / 11), grain = dot(x, y) * 10 - 5;
      let k = deep < 0 ? mix([150, 126, 104], [221, 201, 172], soft(8, 74, -deep)) : mix(mix([176, 214, 203], [44, 134, 138], soft(0, 90, deep)), [10, 58, 76], soft(70, 270, deep));
      for (const [at, wide, power] of [[3, 7, 1.1], [54, 17, 1], [118, 13, .8], [196, 8, .55]]){ const off = deep - at - 16 * (noise(x / 60, at) - .5); k = mix(k, [247, 248, 243], soft(.42, .8, Math.exp(-((off / (off > 0 ? wide : wide * 2.4)) ** 2)) * power + (lace - .5) * .9)); }
      image.data.set([k[0] + grain, k[1] + grain, k[2] + grain, 255], (y * W + x) * 4);
    }
    c.putImageData(image, 0, 0);
    return () => watch.disconnect();
  },
  source:[mdn('globalCompositeOperation', 'API/CanvasRenderingContext2D/globalCompositeOperation')], checked:SEEN,
}),

/* ---------- 4. 差の絶対値 ---------- */
WD.item({
  cls:'nx-web-design-diff', h:H, name:'下の色で、白黒が入れかわる固定の字', en:'mix-blend-mode: difference (inverting fixed header)', tags:['ヘッダー','描画モード'], hint:'枠の中を、縦に送る',
  desc:'画面に止めた字の<b>下を明るい場面と暗い場面が流れると、重なった所だけ色が逆になる</b>。境目では、1つの字が上下で白と黒に分かれる。白い字に <code>mix-blend-mode: difference</code> を付けるだけ。下がちょうど中くらいの明るさだと字が消えて見えるので、地は明るいか暗いかのどちらかに。',
  prompt:'画面の上に止めた店の名前と「予約」、真ん中の大きな字に、白い字と mix-blend-mode: difference を付けて。明るい場面（#f1efe8）と暗い場面（#101512）が下を流れ、重なった所だけ色が逆になるように。中くらいの明るさの地や写真は、下に置かない。固定の字は、押せる所だけを押せるようにして、ほかはスクロールのじゃまをしないで。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gloock&text=Halfway&display=swap">',
  html:`
    <div class="view" tabindex="0" role="region" aria-label="縦に送ると、字の色が入れかわります">
      <section><p>1階　朝の部屋<br>東の窓から、7時の光。</p></section>
      <section class="dark"><p>2階　夜の部屋<br>明かりは、机の上に1つ。</p></section>
      <section><p>3階　図書室<br>4,200冊。貸し出しは宿の中だけ。</p></section>
      <section class="dark"><p>屋上　星の席<br>毛布は、階段の下に。</p></section>
    </div>
    <div class="over"><header><b>Halfway</b><a href="#nx-web-design-diff">予約</a></header><h5 aria-hidden="true">Half<br>way</h5></div>`,
  css:`
    .nx-web-design-diff{ background:#f1efe8; }
    .nx-web-design-diff .view{ height:100%; overflow:hidden auto; scrollbar-width:none; }
    .nx-web-design-diff section{ display:flex; align-items:end; justify-content:end; height:300px; padding:20px; background:#f1efe8; color:#101512; }
    .nx-web-design-diff .dark{ background:#101512; color:#f1efe8; }
    .nx-web-design-diff section p{ width:8.6em; margin:0; font-size:12.5px; line-height:1.8; }
    .nx-web-design-diff .view:focus-visible{ outline:2px solid #101512; outline-offset:-4px; }

    /* ここが主役：白い字と、下の色との「差」を出す。明るい地では黒に、暗い地では白になる */
    .nx-web-design-diff .over{ position:absolute; inset:0; color:#fff; mix-blend-mode:difference; pointer-events:none; }
    .nx-web-design-diff header{ display:flex; align-items:center; justify-content:space-between; padding:8px 20px; }
    .nx-web-design-diff header b{ font:400 19px/1 Gloock, "Playfair Display", serif; }
    .nx-web-design-diff header a{ display:grid; place-items:center; min-width:48px; height:48px; color:inherit; font-size:13px; text-underline-offset:6px; pointer-events:auto; }
    .nx-web-design-diff header a:focus-visible{ outline:2px solid #fff; outline-offset:-2px; }
    .nx-web-design-diff h5{ position:absolute; left:14px; top:50%; translate:0 -44%; margin:0; font:400 clamp(76px, 26.5cqi, 124px)/.8 Gloock, "Playfair Display", serif; letter-spacing:-.05em; }`,
  js:(root) => {
    root.querySelector('.view').scrollTop = 150;   // はじめから、境目が字の真ん中に来るように
    root.querySelector('a').addEventListener('click', (e) => e.preventDefault());
  },
  source:[status('mix-blend-mode', 'mix-blend-mode'), mdn('mix-blend-mode', 'CSS/Reference/Properties/mix-blend-mode')], checked:SEEN,
  meta:[['使えるブラウザ', '2020年1月から、主なブラウザの全部で使える']],
}),
] });

/* ==================== ホバー・操作 ==================== */
NX.add('hover', { title:'手の動きに、画面が付いてくる', note:'カーソルや指が通った道、つかんで引いた量、近づいた場所を、そのまま画面に返します。マウスが無い人にも、同じ中身がとどくようにしてあります。', items:[

/* ---------- 1. イメージトレイル ---------- */
WD.item({
  cls:'nx-web-design-trail', h:H, name:'通った道に、写真が残る（イメージトレイル）', en:'image trail effect', tags:['カーソル','写真'], hint:'画面の上を、なぞる',
  desc:'カーソルや指を動かすと、<b>通った道に写真が1枚ずつ置かれ、古い物から消えていく</b>。写真が主役の展覧会・ファッション・撮影者のサイトの、最初の画面に。飾りなので、大事な情報はここにだけ置かない。次の1枚は、時間でなく動いた長さで出すと、ゆっくり動かしても重なりすぎない。',
  prompt:'展覧会の最初の画面に、イメージトレイルを付けて。カーソルが58px動くたびに、その場所へ写真を1枚置き、0.25秒でふくらんで出て、0.9秒後に小さくなって消える。写真5枚をくり返し使い、画面に出るのは8枚まで。指でも横になぞれば同じ動きに。動きを減らす設定では、はじめに並べた写真を止めたまま見せて。',
  html:`
    <h5>瑪瑙</h5>
    <p>石の年輪をよむ　2月6日〜5月9日</p>
    <div class="trail" aria-hidden="true"></div>`,
  css:`
    .nx-web-design-trail{ --ink:#1c2633; background:#c4ced8; color:var(--ink); touch-action:pan-y; user-select:none; -webkit-user-select:none; }
    .nx-web-design-trail h5{ position:absolute; left:16px; bottom:44px; margin:0; font:600 clamp(112px, 38cqi, 178px)/.9 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.09em; }
    .nx-web-design-trail p{ position:absolute; left:20px; bottom:16px; margin:0; font-size:12.5px; }
    .nx-web-design-trail .trail{ position:absolute; inset:0; pointer-events:none; }
    .nx-web-design-trail canvas{ position:absolute; left:0; top:0; width:92px; height:118px; margin:-59px 0 0 -46px; box-shadow:0 10px 18px -10px rgb(28 38 51 / .6); }`,
  js:(root) => {
    const layer = root.querySelector('.trail'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, ease = 'cubic-bezier(.2,.7,.1,1)';
    // 絵：自分のサイトでは、ここを写真（<img>）5枚に替える。ゆがめた輪の中心からの長さで、石のしまの色を決める
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), soft = (t) => t * t * (3 - 2 * t);
    const stones = [[[250, 240, 226], [214, 128, 74], [132, 48, 28], [238, 196, 150], [92, 30, 24]], [[236, 240, 240], [126, 160, 172], [40, 74, 96], [196, 212, 214], [18, 38, 58]], [[246, 234, 214], [176, 150, 92], [74, 84, 50], [220, 206, 160], [38, 50, 34]], [[250, 232, 232], [206, 130, 142], [112, 38, 66], [240, 204, 200], [62, 18, 44]], [[244, 240, 232], [150, 140, 132], [62, 56, 56], [214, 204, 192], [28, 26, 30]]].map((colors, n) => {
      const c = document.createElement('canvas'), g = c.getContext('2d'), W = c.width = 184, D = c.height = 236, image = g.createImageData(W, D);
      const wave = (x, y) => Math.sin(x * 1.3 + n * 5 + Math.sin(y * 1.7 + n)) + .6 * Math.sin(y * 2.3 - x + n * 3) + .35 * Math.sin(x * 4.1 + y * 3.3 + n);
      for (let y = 0; y < D; y++) for (let x = 0; x < W; x++){
        const u = (x - W * (.3 + n * .1)) / 100, v = (y - D * (.62 - n * .07)) / 100, r = Math.hypot(u, v * .8) * 3.4 + .42 * wave(u * 2, v * 2) + .05 * wave(u * 9, v * 9), at = Math.abs(r) % 5, i = Math.floor(at);
        const k = mix(colors[i], colors[(i + 1) % 5], soft(Math.min(1, (at - i) * 1.5))), line = Math.sin(r * 34) * 9 + Math.sin(r * 71 + n) * 5 + Math.random() * 8 - 4;
        image.data.set([k[0] + line, k[1] + line, k[2] + line, 255], (y * W + x) * 4);
      }
      g.putImageData(image, 0, 0); return c;
    });
    let count = 0, last = null, still = [];
    const put = (x, y) => {
      const stone = stones[count++ % 5], c = document.createElement('canvas'); c.width = stone.width; c.height = stone.height; c.getContext('2d').drawImage(stone, 0, 0);
      c.style.transform = `translate(${x}px, ${y}px) rotate(${(count * 37) % 13 - 6}deg)`; layer.append(c); return c;
    };
    const drop = (c) => c.animate([{ scale:1, opacity:1 }, { scale:.3, opacity:0 }], { duration:450, easing:'cubic-bezier(.6,0,.8,.3)', fill:'both' }).finished.then(() => c.remove(), () => {});
    // はじめは、ゆるい曲線の上に5枚を置いておく
    const w = root.clientWidth; [.4, .53, .66, .79, .9].forEach((t, i) => still.push(put(w * t, 212 - 128 * Math.sin((t - .3) * 2.6) + i * 4)));
    const move = (e) => {
      const box = root.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
      // ここが主役：前の1枚から58px動いたら、次の1枚を置く
      if (last && Math.hypot(x - last[0], y - last[1]) < 58) return;
      last = [x, y]; still.forEach(drop); still = [];
      const c = put(x, y);
      c.animate([{ scale:.6, opacity:0 }, { scale:1, opacity:1 }], { duration:250, easing:ease });
      setTimeout(() => drop(c), 900);
      if (layer.children.length > 8) layer.firstChild.remove();
    };
    if (!calm){ root.addEventListener('pointermove', move); root.addEventListener('pointerdown', move); }
  },
  source:[mdn('touch-action', 'CSS/Reference/Properties/touch-action')], checked:SEEN,
}),

/* ---------- 2. 端の無い面 ---------- */
WD.item({
  cls:'nx-web-design-plane', h:H, name:'つかんで動かす、端の無い面（インフィニットキャンバス）', en:'infinite canvas / draggable endless grid', tags:['ドラッグ','一覧'], hint:'つかんで、どの向きへも引く',
  desc:'地図のように、<b>上下左右のどこまで引いても続く</b>一覧。端まで行った物を反対側へ回すので、20こでも終わりが無い。作品集・写真集・書体の見本など、目当てを決めずに見て回る所に。さがす人のために、ふつうの一覧や検索も別に用意する。',
  prompt:'魚へんの漢字20字を、1ます132pxの格子に並べ、つかんでどの向きへも動かせる、終わりの無い面にして。位置は割り算の余りで計算し、画面の外へ出たますは反対側へ回す。離したら勢いで少しすべり、近いますが真ん中で止まる。真ん中の字の読みを下に出し、矢印キーで1ますずつ、ますを押すとその字が真ん中へ来るように。',
  html:`
    <div class="plane" tabindex="0" role="application" aria-label="魚へんの漢字。矢印キーで1ますずつ動きます"></div>
    <p role="status"><b></b><span>魚へんの字　20</span></p>`,
  css:`
    .nx-web-design-plane{ --cell:132px; --hot:#ff9d7e; background:#0c2a3d; color:#bfd8e2; }
    .nx-web-design-plane .plane{ position:absolute; inset:0; overflow:hidden; cursor:grab; touch-action:none; user-select:none; -webkit-user-select:none; }
    .nx-web-design-plane .plane:active{ cursor:grabbing; }
    .nx-web-design-plane .plane i{ position:absolute; left:calc(50% - var(--cell) / 2); top:calc(50% - var(--cell) / 2 - 16px); display:grid; place-items:center; width:var(--cell); height:var(--cell); border:solid rgb(191 216 226 / .2); border-width:1px 0 0 1px; font:700 74px/1 "Noto Serif JP", "Hiragino Mincho ProN", "Yu Mincho", serif; transition:color .3s; will-change:transform; }
    .nx-web-design-plane .plane i.on{ color:var(--hot); }
    .nx-web-design-plane .plane:focus-visible{ outline:2px solid var(--hot); outline-offset:-4px; }
    .nx-web-design-plane p{ position:absolute; inset:auto 0 0; display:flex; align-items:baseline; justify-content:space-between; margin:0; padding:26px 20px 14px; background:linear-gradient(transparent, #0c2a3d 46%); font-size:12.5px; pointer-events:none; }
    .nx-web-design-plane p b{ color:#fff; font:400 26px/1.2 "Shippori Mincho", "Hiragino Mincho ProN", serif; letter-spacing:.06em; }`,
  js:(root) => {
    const fish = ['鮎あゆ', '鯛たい', '鯖さば', '鰯いわし', '鰹かつお', '鱈たら', '鮭さけ', '鯉こい', '鰻うなぎ', '鱚きす', '鰆さわら', '鮫さめ', '鯨くじら', '鮪まぐろ', '鰤ぶり', '鱧はも', '鰈かれい', '鯵あじ', '鮑あわび', '鱗うろこ'];
    const plane = root.querySelector('.plane'), read = root.querySelector('b'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, CELL = 132, COLS = 5, ROWS = 4;
    plane.innerHTML = fish.map((f) => `<i>${f[0]}</i>`).join(''); const tiles = [...plane.children];
    let x = -CELL * 2, y = -CELL * 2, goalX = x, goalY = y, frame = 0, grab = null, shown = -1;
    const draw = () => tiles.forEach((t, n) => {
      // ここが主役：余りを取って、端から出たますを反対側へ回す。真ん中のますが 0 になるように、半分ずらす
      const wrap = (v, all) => ((v + all / 2) % all + all) % all - all / 2;
      const left = wrap(n % COLS * CELL + x, COLS * CELL), top = wrap(Math.floor(n / COLS) * CELL + y, ROWS * CELL);
      t.style.transform = `translate(${left}px, ${top}px)`;
      const on = Math.abs(left) < CELL / 2 && Math.abs(top) < CELL / 2; t.classList.toggle('on', on);
      if (on && !grab && n !== shown && Math.hypot(goalX - x, goalY - y) < 4){ shown = n; read.textContent = fish[n].slice(1); }
    });
    const glide = () => { x += (goalX - x) * (calm ? 1 : .14); y += (goalY - y) * (calm ? 1 : .14); const far = Math.hypot(goalX - x, goalY - y) > .3; if (!far){ x = goalX; y = goalY; } draw(); frame = far ? requestAnimationFrame(glide) : 0; };
    const go = (toX, toY) => { goalX = Math.round(toX / CELL) * CELL; goalY = Math.round(toY / CELL) * CELL; if (!frame) frame = requestAnimationFrame(glide); };
    plane.addEventListener('pointerdown', (e) => { cancelAnimationFrame(frame); frame = 0; grab = { x:e.clientX - x, y:e.clientY - y, fromX:e.clientX, fromY:e.clientY, vx:0, vy:0 }; plane.setPointerCapture(e.pointerId); });
    plane.addEventListener('pointermove', (e) => { if (!grab) return; const nx = e.clientX - grab.x, ny = e.clientY - grab.y; grab.vx = nx - x; grab.vy = ny - y; x = nx; y = ny; draw(); });
    plane.addEventListener('pointerup', (e) => {
      if (!grab) return; const { vx, vy, fromX, fromY } = grab; grab = null;
      if (Math.hypot(e.clientX - fromX, e.clientY - fromY) > 5) return go(x + vx * 7, y + vy * 7);   // 勢いの分だけ、先へ
      const box = plane.getBoundingClientRect(); go(x - (e.clientX - box.left - box.width / 2), y - (e.clientY - box.top - box.height / 2 + 16));   // 押しただけなら、そのますを真ん中へ
    });
    plane.addEventListener('pointercancel', () => { grab = null; go(x, y); });
    plane.addEventListener('keydown', (e) => { const d = { ArrowLeft:[1, 0], ArrowRight:[-1, 0], ArrowUp:[0, 1], ArrowDown:[0, -1] }[e.key]; if (d){ e.preventDefault(); go(goalX + d[0] * CELL, goalY + d[1] * CELL); } });
    draw(); return () => cancelAnimationFrame(frame);
  },
  source:[mdn('setPointerCapture()', 'API/Element/setPointerCapture')], checked:SEEN,
}),

/* ---------- 3. 定規の目次 ---------- */
WD.item({
  cls:'nx-web-design-ruler', h:H, name:'定規の目盛りの目次（ミニマップ）', en:'ruler minimap navigation (proximity tick marks)', tags:['目次','長いページ'], hint:'右の目盛りに近づく・押す',
  desc:'長いページの横に細い目盛りを立て、<b>近づいた所の線だけが長くのびる</b>目次。いま読んでいる所の線にも、色が付く。本文のじゃまをせずに、全体の長さと、いまの場所が分かる。年表・長い記事・旅の記録に。細い線は押しにくいので、押せる所は見えない44px以上の帯にする。',
  prompt:'川の源流から河口までの長い記事の右はしに、49本の目盛りの目次を付けて。ふだんの線は10px、章の線は20px。カーソルが近い線ほど46pxまでのび、離れるとなめらかにもどる。いま読んでいる所の線は朱色に。章ごとに高さ50pxの見えないボタンを重ね、押すとその章へ送る。ボタンには「47km 渡し場へ」と読み上げの名前を付けて。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@300&text=0123456789km&display=swap">',
  html:`<div class="view" tabindex="0" role="region" aria-label="川の記事"></div><nav aria-label="川の目次"><div aria-hidden="true"></div></nav>`,
  css:`
    .nx-web-design-ruler{ --ink:#1f2a12; --hot:#b8360c; background:#dfe5c6; color:var(--ink); }
    .nx-web-design-ruler .view{ height:100%; overflow:hidden auto; scrollbar-width:none; }
    .nx-web-design-ruler .view:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    .nx-web-design-ruler section{ height:300px; padding:20px 112px 0 20px; }
    .nx-web-design-ruler section b{ display:block; margin-left:-.05em; font:300 clamp(92px, 32cqi, 148px)/.86 "Host Grotesk", "Helvetica Neue", Arial, sans-serif; letter-spacing:-.07em; }
    .nx-web-design-ruler section small{ font-size:13px; }
    .nx-web-design-ruler section h5{ margin:22px 0 4px; font:700 21px/1.4 "Zen Kaku Gothic New", system-ui, sans-serif; }
    .nx-web-design-ruler section p{ margin:0; font-size:13px; line-height:1.75; }

    .nx-web-design-ruler nav{ position:absolute; inset:0 0 0 auto; width:84px; }
    .nx-web-design-ruler nav i{ position:absolute; right:0; top:calc((var(--n) + .5) / 49 * 100%); width:46px; height:1px; background:currentColor; transform:scaleX(var(--long, .22)); transform-origin:100% 0; transition:transform .25s cubic-bezier(.2,.7,.1,1); }
    .nx-web-design-ruler nav i.now{ height:2px; background:var(--hot); }
    .nx-web-design-ruler nav button{ position:relative; z-index:1; display:block; width:100%; height:calc(100% / 6); padding:0 0 0 4px; border:0; background:none; color:inherit; font-size:12px; text-align:left; opacity:0; cursor:pointer; transition:opacity .2s; }
    .nx-web-design-ruler nav button:is(:hover, :focus-visible){ opacity:1; }
    .nx-web-design-ruler nav button:focus-visible{ outline:2px solid var(--ink); outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .nx-web-design-ruler nav i, .nx-web-design-ruler nav button{ transition:none; } }`,
  js:(root) => {
    const parts = [[0, '源流', '岩のすき間から、指の太さの水が出る。'], [18, '一の滝', '高さ31m。冬は、半分だけ凍る。'], [47, '渡し場', '綱をたぐる舟が、いまも朝に1便。'], [80, '中の瀬', '川はばが、はじめて100mをこえる。'], [126, '大橋', '橋げたに、過去の水の高さの線が残る。'], [173, '河口', '潮がのぼり、しょっぱい水とまざる。']];
    const view = root.querySelector('.view'), nav = root.querySelector('nav'), scale = nav.firstChild, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    view.innerHTML = parts.map(([km, name, text]) => `<section><b>${km}</b><small>km</small><h5>${name}</h5><p>${text}</p></section>`).join('');
    scale.innerHTML = Array.from({ length:49 }, (_, n) => `<i style="--n:${n}"></i>`).join(''); const ticks = [...scale.children];
    let near = null;   // カーソルの場所（0〜1）。無い時は、いま読んでいる所
    const draw = () => {
      const now = view.scrollTop / (view.scrollHeight - view.clientHeight || 1), at = (near ?? now) * 48;
      // ここが主役：近い線ほど長く。つりがね形の山を、近づいた所に置く
      ticks.forEach((t, n) => { t.style.setProperty('--long', Math.max(n % 8 === 0 ? .44 : .22, Math.exp(-(((n - at) / 3.2) ** 2)))); t.classList.toggle('now', n === Math.round(now * 48)); });
    };
    parts.forEach(([km, name], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = km + 'km'; b.setAttribute('aria-label', `${km}km ${name}へ`); b.addEventListener('click', () => view.scrollTo({ top:i * view.clientHeight, behavior:calm ? 'instant' : 'smooth' })); nav.append(b); });
    nav.addEventListener('pointermove', (e) => { const box = nav.getBoundingClientRect(); near = Math.max(0, Math.min(1, (e.clientY - box.top) / box.height)); draw(); });
    nav.addEventListener('pointerleave', () => { near = null; draw(); });
    view.addEventListener('scroll', draw, { passive:true });
    view.scrollTop = 600; draw();
  },
}),

/* ---------- 4. 形の変わるカーソル ---------- */
WD.item({
  cls:'nx-web-design-morph', h:H, name:'カーソルの丸が、乗せた物の枠になる', en:'morphing cursor (cursor snaps to element shape)', tags:['カーソル','メニュー'], hint:'字や印の上へ、動かす',
  desc:'小さな丸が付いて回り、<b>押せる物に近づくと、その大きさ・角の丸みまで広がって枠になる</b>。どこからどこまでが押せるのかが、文字の説明なしで伝わる。ふだんの矢印は消さずに残すと、細かい所もねらえる。キーで選んだ時も、同じ枠がそこへ移る。',
  prompt:'メニューの画面で、直径14pxの丸をカーソルに付いて回らせて。リンクやボタンに乗ったら、丸を0.35秒でその物の大きさ・角の丸みの枠に変え、中へ3pxだけカーソルの方へ引き寄せる。離れたら丸にもどす。元の矢印は消さない。Tab キーで選んだ時も同じ枠を出し、指だけの端末では、押した物にだけ枠を出して。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Condensed&text=SeasonFilmLetters&display=swap">',
  html:`
    <span class="blob" aria-hidden="true"></span>
    <a href="#nx-web-design-morph">Season</a>
    <a href="#nx-web-design-morph" class="on">Films</a>
    <a href="#nx-web-design-morph">Letters</a>
    <div><button type="button">日本語</button><button type="button" class="round" aria-label="音を出す">♪</button></div>`,
  css:`
    .nx-web-design-morph{ --ground:#7a1524; --ink:#f8dfd6; display:flex; flex-direction:column; align-items:flex-start; justify-content:center; padding:0 0 0 14px; background:radial-gradient(110% 120% at 100% 100%, #4c0c1c, var(--ground) 70%); color:var(--ink); }
    .nx-web-design-morph a{ position:relative; padding:7px 14px 11px 12px; border-radius:2px; color:inherit; font:400 clamp(64px, 19cqi, 84px)/.86 "Libre Caslon Condensed", "Times New Roman", serif; letter-spacing:-.035em; text-decoration:none; }
    .nx-web-design-morph div{ position:absolute; right:16px; bottom:16px; display:flex; flex-direction:column; align-items:flex-end; gap:8px; }
    .nx-web-design-morph button{ position:relative; min-width:48px; height:48px; padding:0 14px; border:0; border-radius:24px; background:none; color:inherit; font-size:13px; cursor:pointer; }
    .nx-web-design-morph .round{ padding:0; border-radius:50%; font-size:18px; }
    .nx-web-design-morph :is(a, button):focus-visible{ outline:2px solid transparent; }   /* 枠は、下の .blob が見せる */

    /* ここが主役：場所・大きさ・角の丸みを、いっしょに変える1枚の板 */
    .nx-web-design-morph .blob{ position:absolute; left:0; top:0; width:14px; height:14px; border:1px solid var(--ink); border-radius:7px; background:rgb(248 223 214 / .14); pointer-events:none; transition:width .35s cubic-bezier(.2,.7,.1,1), height .35s cubic-bezier(.2,.7,.1,1), border-radius .35s, translate .35s cubic-bezier(.2,.7,.1,1); }
    .nx-web-design-morph .blob.free{ transition-duration:.35s, .35s, .35s, .08s; background:var(--ink); }
    @media (prefers-reduced-motion:reduce){ .nx-web-design-morph .blob{ transition:none; } }`,
  js:(root) => {
    const blob = root.querySelector('.blob'), box = () => root.getBoundingClientRect(); let on = null;
    const set = (x, y, w, h, round) => { Object.assign(blob.style, { translate:`${x}px ${y}px`, width:w + 'px', height:h + 'px', borderRadius:round }); };
    // ここが主役：物の場所と大きさを読んで、板をその形に。カーソルの方へ、少しだけ寄せる
    const hold = (target, e) => {
      const b = box(), t = target.getBoundingClientRect(), pull = (a, from, size) => e ? ((a - from) / size - .5) * 6 : 0; on = target; blob.classList.remove('free');
      set(t.left - b.left + pull(e && e.clientX, t.left, t.width), t.top - b.top + pull(e && e.clientY, t.top, t.height), t.width, t.height, getComputedStyle(target).borderRadius);
    };
    const move = (e) => {
      const target = e.target.closest('a, button');
      if (target) return hold(target, e);
      if (e.pointerType === 'touch') return;
      const b = box(); on = null; blob.classList.add('free'); set(e.clientX - b.left - 7, e.clientY - b.top - 7, 14, 14, '7px');
    };
    root.addEventListener('pointermove', move); root.addEventListener('pointerdown', move);
    root.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) hold(e.target); });
    root.addEventListener('click', (e) => { if (e.target.closest('a')) e.preventDefault(); });   // 見本なので、移らない
    const first = root.querySelector('.on'), rest = () => hold(on || first);
    const watch = new ResizeObserver(rest); watch.observe(root); document.fonts.ready.then(rest);
    return () => watch.disconnect();
  },
}),
] });

/* ==================== テキストエフェクト ==================== */
NX.add('text', { title:'読む所を、もう1段よくする', note:'大きな題だけでなく、品書き・下線・長い文・かぎかっこのような、毎日読まれる所にも名前の付いた作り方があります。', items:[

/* ---------- 1. リーダー罫 ---------- */
WD.item({
  cls:'nx-web-design-leader', h:H, name:'品名と値段を、点線でつなぐ（リーダー罫）', en:'dot leaders (menu / table of contents)', tags:['お品書き','目次'], hint:'行に乗せる・選ぶ',
  desc:'品名と値段、題とページ番号のように、<b>離れた2つを点線でつないで、目を横へ案内する</b>組み方。はなれた数字を、となりの行と読みまちがえない。点を文字で打つと長さがそろわず、読み上げでも「てん、てん」と読まれるので、余った幅いっぱいに背景の点を引く。',
  prompt:'そば屋のお品書きを、品名と値段の間を点線でつないだ組み方にして。点は文字で打たず、間の要素を flex: 1 でのばして、radial-gradient の1.5pxの点を7pxおきに並べて。点の列は、字の足もとの高さにそろえる。値段は右ぞろえで、数字の幅をそろえて。品名が長い時は2行に折り返し、点線は最後の行に付くように。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Yuji+Syuku&text=せいろ鴨南ばんとろ天そ湯葉冷かけ&display=swap">',
  html:`
    <ul>
      <li><b>せいろ</b><i></i><span>950</span></li>
      <li><b>とろろ</b><i></i><span>1,200</span></li>
      <li><b>鴨南ばん</b><i></i><span>1,850</span></li>
      <li><b>湯葉の冷かけ</b><i></i><span>1,480</span></li>
    </ul>
    <p>そばは、毎朝十割で打っています。売り切れたら、のれんを下ろします。</p>`,
  css:`
    .nx-web-design-leader{ --ink:#ece7d6; --dot:#8fa597; padding:16px 22px 0; background:linear-gradient(170deg, #24443a, #16302a); color:var(--ink); }
    .nx-web-design-leader ul{ margin:0; padding:0; list-style:none; }
    .nx-web-design-leader li{ display:flex; align-items:last baseline; gap:12px; padding:9px 0; transition:translate .4s cubic-bezier(.2,.7,.1,1); }
    .nx-web-design-leader b{ font:400 clamp(24px, 7.6cqi, 31px)/1.3 "Yuji Syuku", "Hiragino Mincho ProN", "Yu Mincho", serif; }

    /* ここが主役：余った幅いっぱいにのびて、足もとの高さに点を並べる */
    .nx-web-design-leader i{ flex:1; min-width:28px; height:4px; background:radial-gradient(circle, currentColor .8px, transparent 1.2px) 100% 0 / 7px 4px repeat-x; color:var(--dot); transition:color .3s; }

    .nx-web-design-leader span{ font:400 21px/1 "Cormorant Garamond", "Times New Roman", serif; font-weight:600; font-variant-numeric:lining-nums tabular-nums; }
    .nx-web-design-leader li:hover i{ color:var(--ink); }
    .nx-web-design-leader li:hover{ translate:6px 0; }
    .nx-web-design-leader p{ margin:8px 0 0; color:#c3d0c6; font-size:12.5px; line-height:1.7; }
    @media (prefers-reduced-motion:reduce){ .nx-web-design-leader li{ transition:none; } }`,
}),

/* ---------- 2. 下線 ---------- */
WD.item({
  cls:'nx-web-design-under', h:H, name:'下線の位置と太さを、字に合わせる', en:'text-underline-offset / text-decoration-thickness / skip-ink', tags:['リンク','下線'], hint:'2つのつまみを動かす',
  desc:'ふつうの下線は、字にくっつきすぎて「g」や「y」のしっぽとぶつかる。<b>離す量・太さ・しっぽをよけるか</b>は、CSSで別々に決められる。離して細くすると静かに、太くして字に重ねるとマーカーのようになる。リンクの下線は、色だけで見分けにくい人のためにも残しておく。',
  prompt:'本文のリンクの下線を、text-underline-offset: 0.18em、text-decoration-thickness: 1px にして、字のしっぽは skip-ink: auto でよけて。マウスを乗せたら太さを0.5emにし、位置を-0.35emに上げて、0.3秒でマーカーのように字の下へ重ねる。文字との明るさの差が足りるかも確かめて。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@1,72,300&text=Slowly&display=swap">',
  html:`
    <a href="#nx-web-design-under">Slowly</a>
    <label>はなす<input class="gap" type="range" min="-40" max="30" value="12"><output></output></label>
    <label>太さ<input class="thick" type="range" min="1" max="50" value="3"><output></output></label>`,
  css:`
    .nx-web-design-under{ --ink:#23180a; --line:#e06a1f; padding:0 22px; background:#f6dfa9; color:var(--ink); }
    .nx-web-design-under a{
      display:block; height:186px; padding-top:6px; color:inherit; font:italic 300 clamp(98px, 33cqi, 156px)/1.1 Newsreader, "Times New Roman", serif; letter-spacing:-.045em; white-space:nowrap;
      /* ここが主役：線の色・太さ・字からの離れ方・しっぽをよけるか */
      text-decoration:underline var(--line); text-decoration-thickness:var(--thick); text-underline-offset:var(--gap); text-decoration-skip-ink:auto;
    }
    .nx-web-design-under a:focus-visible{ outline:2px solid var(--ink); outline-offset:-2px; }
    .nx-web-design-under label{ display:grid; grid-template-columns:4em 1fr 5em; align-items:center; gap:10px; height:46px; font-size:13px; }
    .nx-web-design-under output{ font-family:"JetBrains Mono", ui-monospace, monospace; font-size:12.5px; text-align:right; }
    .nx-web-design-under input{ appearance:none; width:100%; height:44px; margin:0; background:linear-gradient(var(--ink), var(--ink)) 50% / 100% 1px no-repeat; cursor:ew-resize; }
    .nx-web-design-under input::-webkit-slider-thumb{ appearance:none; width:22px; height:22px; border:0; border-radius:50%; background:var(--ink); }
    .nx-web-design-under input::-moz-range-thumb{ width:22px; height:22px; border:0; border-radius:50%; background:var(--ink); }
    .nx-web-design-under input:focus-visible{ outline:2px solid var(--ink); outline-offset:-2px; }`,
  js:(root) => {
    const word = root.querySelector('a'), show = () => ['gap', 'thick'].forEach((name) => { const input = root.querySelector('.' + name), em = (input.value / 100).toFixed(2) + 'em'; word.style.setProperty('--' + name, em); input.nextElementSibling.textContent = em; });
    root.addEventListener('input', show); word.addEventListener('click', (e) => e.preventDefault()); show();
  },
  source:[status('text-underline-offset', 'text-underline-offset'), mdn('text-underline-offset', 'CSS/Reference/Properties/text-underline-offset'), mdn('text-decoration-skip-ink', 'CSS/Reference/Properties/text-decoration-skip-ink')], checked:SEEN,
  meta:[['使えるブラウザ', '離す量は2020年11月、しっぽをよける指定は2022年3月から、主なブラウザの全部で使える']],
}),

/* ---------- 3. 続きを読む ---------- */
WD.item({
  cls:'nx-web-design-more', h:H, name:'つづきを読む（終わりが、うすれて消える）', en:'read more with fade-out mask', tags:['長い文','開閉'], hint:'「つづきを読む」を押す',
  desc:'長い文の<b>はじめの数行だけを見せ、終わりをうすくして「まだ続きがある」と伝える</b>作り方。ぷつんと切るより、続きに気づきやすい。うすくするのは、上に白い板を重ねず、文そのものに <code>mask</code> を付ける。地に色や写真があっても、きれいに消える。',
  prompt:'プロフィールの長い文を、はじめの5行だけ見せて、下の2行ぶんを mask-image の linear-gradient でうすく消して。「つづきを読む」を押すと、0.6秒で全部の高さまで開き、うすい所も同時にはっきりする。もう一度押すとたたむ。ボタンは aria-expanded で状態を伝え、文が5行より短い時は、ボタンもうすい所も出さないで。',
  html:`
    <h5>古い楽譜の<br>なおし方</h5>
    <div class="text" id="nx-web-design-more-text">
      <p>紙がやぶれた所には、うすい和紙を当てる。のりは、小麦粉を水でのばして、ひと晩おいた物。強いのりは、あとではがせないので使わない。なおした人の仕事が、次になおす人のじゃまをしないように、いつでも元へもどせる道を残しておく。</p>
      <p>いちばん時間がかかるのは、よごれを落とす前に、よごれを読む仕事だ。鉛筆の丸、指のあと、こぼれたお茶。どこで息をついだのか、だれが間違えたのか。全部消してしまうと、その楽譜は、だれも弾いた事のない紙になる。</p>
    </div>
    <button type="button" aria-expanded="false" aria-controls="nx-web-design-more-text">つづきを読む</button>`,
  css:`
    @property --nx-web-design-more-end{ syntax:"<number>"; inherits:false; initial-value:1; }
    .nx-web-design-more{ overflow:hidden auto !important; scrollbar-width:none; padding:22px 24px 0; background:linear-gradient(120deg, #e9dcef, #cfd9f0); color:#231c3a; }
    .nx-web-design-more h5{ margin:0 0 14px; font:700 clamp(27px, 8cqi, 36px)/1.18 "Noto Serif JP", "Hiragino Mincho ProN", serif; letter-spacing:-.04em; }

    /* ここが主役：下の62pxで、文がとう明になる。--nx-web-design-more-end が1になると、終わりまで見える */
    .nx-web-design-more .text{ --nx-web-design-more-end:0; height:126px; overflow:hidden; mask:linear-gradient(to top, rgb(0 0 0 / var(--nx-web-design-more-end)), #000 62px); transition:height .6s cubic-bezier(.65,0,.2,1), --nx-web-design-more-end .6s; }
    .nx-web-design-more .text.open{ --nx-web-design-more-end:1; }
    .nx-web-design-more p{ margin:0 0 12px; font-size:14px; line-height:1.8; text-align:justify; }

    .nx-web-design-more button{ display:block; height:48px; margin:0 0 8px; padding:0; border:0; background:none; color:inherit; font-size:14px; font-weight:700; text-decoration:underline; text-underline-offset:7px; cursor:pointer; }
    .nx-web-design-more button:focus-visible{ outline:2px solid; outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .nx-web-design-more .text{ transition:none; } }`,
  js:(root) => {
    const text = root.querySelector('.text'), button = root.querySelector('button'), SHORT = 126;
    button.addEventListener('click', () => {
      const open = text.classList.toggle('open');
      text.style.height = (open ? text.scrollHeight : SHORT) + 'px';   // 中身の高さを測って、そこまで開く
      button.setAttribute('aria-expanded', open); button.textContent = open ? 'たたむ' : 'つづきを読む';
      if (!open) root.scrollTo({ top:0 });
    });
    const watch = new ResizeObserver(() => { if (text.classList.contains('open')) text.style.height = [...text.children].reduce((sum, p) => sum + p.offsetHeight + 12, 0) + 'px'; });
    watch.observe(root); return () => watch.disconnect();
  },
  source:[status('Masks', 'masks'), mdn('mask-image', 'CSS/Reference/Properties/mask-image')], checked:SEEN,
  meta:[['使えるブラウザ', 'mask は2023年12月から、主なブラウザの全部で使える']],
}),

/* ---------- 4. ぶら下げ ---------- */
WD.item({
  cls:'nx-web-design-hang', h:H, name:'行の頭のかぎかっこを、外へ出す（ぶら下げ）', en:'hanging punctuation / optical alignment', tags:['日本語組版','見出し'], hint:'「外へ」「そのまま」を押す',
  desc:'「で始まる見出しは、かっこの左が空いているので、<b>その行だけ右へずれて見える</b>。かっこの分だけ行を左へ出すと、字の左はしが1本の線にそろう。大きな字ほど、ちがいが目立つ。専用のCSSはまだ Safari だけなので、<code>text-indent</code> で半字ぶん左へ出すのが確実。',
  prompt:'「で始まる大きな見出しを、かぎかっこだけ左の外へ出して、字の頭を下の行とそろえて。見出しに text-indent: -0.5em を付け、かっこが画面の外へ切れないように、左の余白を0.5字ぶんより広く取って。font-feature-settings: "halt" で、かっこの幅を半分にする。左はしに1pxの線を引いて、そろったかを見せてから、線を消して。',
  html:`
    <h5>「急がない」<br>と決めた日の、<br>道のり。</h5>
    <p>歩く旅の手帖　第7号</p>
    <button type="button" role="switch" aria-checked="true">かっこを外へ</button>`,
  css:`
    .nx-web-design-hang{ --ink:#0f2420; --line:#d23c1e; padding:26px 0 0 46px; background:#e3eceb; color:var(--ink); }
    .nx-web-design-hang::before{ content:""; position:absolute; left:46px; top:0; height:calc(100% - 76px); border-left:1px solid var(--line); }

    /* ここが主役：かっこの幅を半分に詰め（halt）、その半字ぶんを左へ出す */
    .nx-web-design-hang h5{ margin:0 0 0 -.035em; font:900 clamp(33px, 10.4cqi, 49px)/1.3 "Noto Sans JP", "Hiragino Sans", sans-serif; font-feature-settings:"halt"; letter-spacing:0; white-space:nowrap; transition:text-indent .5s cubic-bezier(.65,0,.2,1); }
    .nx-web-design-hang.out h5{ text-indent:-.5em; }

    .nx-web-design-hang p{ position:absolute; left:46px; bottom:28px; margin:0; font-size:12.5px; }
    .nx-web-design-hang button{ position:absolute; right:16px; bottom:14px; display:flex; align-items:center; gap:10px; height:48px; padding:0 4px; border:0; background:none; color:inherit; font-size:13px; cursor:pointer; }
    .nx-web-design-hang button::before{ content:""; width:34px; height:18px; border:1px solid; border-radius:9px; background:radial-gradient(circle at 8px 50%, currentColor 5px, transparent 5.6px); transition:background-position .3s; }
    .nx-web-design-hang.out button::before{ background:radial-gradient(circle at 24px 50%, var(--line) 5px, transparent 5.6px); }
    .nx-web-design-hang button:focus-visible{ outline:2px solid; outline-offset:0; }
    @media (prefers-reduced-motion:reduce){ .nx-web-design-hang h5{ transition:none; } }`,
  js:(root) => {
    const button = root.querySelector('button'); root.classList.add('out');
    button.addEventListener('click', () => button.setAttribute('aria-checked', root.classList.toggle('out')));
  },
  source:[status('Hanging punctuation', 'hanging-punctuation'), mdn('text-indent', 'CSS/Reference/Properties/text-indent')], checked:SEEN,
  meta:[['専用のCSS', '<code>hanging-punctuation</code>。2026年12月の時点では Safari だけで使える']],
}),
] });
})();
