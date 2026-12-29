/* Webデザイン・アニメーション辞典 — あとから足した項目：新しいCSSと、知っていると頼み方が変わるCSS（WD は data/web-design-core.js） */
(function(){
const SEEN = '2026-12-29';   // 出典と、使えるブラウザを確かめた日

WD.add('css', { title:'新しいCSSで、JavaScriptを減らす', note:'前は長い JavaScript を書いていた動きや見た目を、CSSの数行で済ませる新しい道具です。使えるブラウザが限られる物は、使えない時にどう見えるかも書いてあります。', items:[

/* ---------- 1. corner-shape ---------- */
WD.item({
  cls:'fe-corner', w:320, name:'corner-shape（角の形を選ぶ）', en:'corner-shape', tags:['角','ラベル'], hint:'角の形を選ぶ',
  desc:'<code>border-radius</code> で丸めた角を、<b>くぼみ・斜め・切り欠き・ふっくら</b>の形に変える。切り抜きと違い、枠の線や影も同じ形に付いてくる。まだ使えない Firefox では、ふつうの丸い角になる。',
  prompt:'ジャムのびんのラベルを、角が内側へ丸くくぼんだ形にして。border-radius: 26px と corner-shape: scoop を使い、外の太い枠線と、内側の細い線の両方が、同じ形に付いてくるようにして。斜め（bevel）・切り欠き（notch）・ふっくら（squircle）・丸（round）にも切りかえられ、0.45秒でなめらかに変わるように。使えないブラウザでは、ただの丸い角でよい。',
  html:`
    <div class="shelf">
      <p class="old">未対応なので、丸い角です</p>
      <svg viewBox="0 0 164 210" aria-hidden="true">
        <pattern id="fe-corner-cloth" width="14" height="14" patternUnits="userSpaceOnUse"><path fill="#fff" d="M0 0h14v14H0z"/><path fill="#c8233f" opacity=".55" d="M0 0h7v14H0z"/><path fill="#c8233f" opacity=".55" d="M0 0h14v7H0z"/></pattern>
        <path fill="#8f1229" d="M34 46h96c2 14 24 14 24 38v102q0 18-18 18H28q-18 0-18-18V84c0-24 22-24 24-38z"/>
        <path fill="#fff" opacity=".35" d="M34 46h96c1 8 8 11 14 17H20c6-6 13-9 14-17zM18 92h6v88h-6z"/>
        <path fill="url(#fe-corner-cloth)" d="M36 12q46-12 92 0l14 34q-7 8-14 0-8 9-16 0-7 9-15 0-8 9-15 0-8 9-15 0-8 9-16 0-7 9-15 0-7 8-14 0z"/>
        <path fill="none" stroke="#5a2b16" stroke-width="3" d="M31 31q51 9 102 0M82 35l-13 13M82 35l12 14"/>
      </svg>
      <div class="label"><b>ルバーブ</b><span>あまさひかえめ</span><em>680円</em></div>
    </div>
    <fieldset aria-label="ラベルの角の形">
      <label><input type="radio" name="fe-corner" value="scoop" checked><i></i><span>くぼみ<small>scoop</small></span></label>
      <label><input type="radio" name="fe-corner" value="bevel"><i></i><span>斜め<small>bevel</small></span></label>
      <label><input type="radio" name="fe-corner" value="notch"><i></i><span>切り欠き<small>notch</small></span></label>
      <label><input type="radio" name="fe-corner" value="squircle"><i></i><span>ふっくら<small>squircle</small></span></label>
      <label><input type="radio" name="fe-corner" value="round"><i></i><span>丸<small>round</small></span></label>
    </fieldset>`,
  css:`
    .fe-corner{ --berry:#a5182f; --ink:#3a1018; --wall:#b9dccf; display:grid; grid-template-columns:minmax(0, 1fr) 122px; background:var(--wall); color:var(--ink); }

    /* ここが主役：丸めた角（border-radius）を、どんな形にするか。枠の線も、内側の線も、影も付いてくる */
    .fe-corner .label{ border-radius:var(--size); corner-shape:var(--corner); border:3px solid var(--berry); outline:1px solid var(--berry); outline-offset:-9px; box-shadow:0 3px 0 #5c0a1a; transition:corner-shape .45s cubic-bezier(.3,.8,.3,1), border-radius .45s cubic-bezier(.3,.8,.3,1); }
    .fe-corner:has([value=scoop]:checked), .fe-corner [value=scoop] + i{ --corner:scoop; --size:26px; }
    .fe-corner:has([value=bevel]:checked), .fe-corner [value=bevel] + i{ --corner:bevel; --size:26px; }
    .fe-corner:has([value=notch]:checked), .fe-corner [value=notch] + i{ --corner:notch; --size:14px; }
    .fe-corner:has([value=squircle]:checked), .fe-corner [value=squircle] + i{ --corner:squircle; --size:48px; }
    .fe-corner:has([value=round]:checked), .fe-corner [value=round] + i{ --corner:round; --size:26px; }
    .fe-corner .old{ display:none; }
    @supports not (corner-shape:scoop){ .fe-corner .old{ display:block; } }

    .fe-corner .old{ margin:0; font-size:12px; text-align:center; }
    .fe-corner .shelf{ position:relative; justify-self:center; align-self:end; width:164px; height:222px; }
    .fe-corner svg{ position:absolute; left:0; bottom:0; width:164px; height:210px; }
    .fe-corner .label{ position:absolute; left:20px; bottom:14px; display:grid; place-content:center; justify-items:center; width:124px; height:106px; background:#fff; line-height:1.4; }
    .fe-corner b{ font:600 20px/1.4 "Klee One", "Hiragino Maru Gothic ProN", "Yu Gothic UI", sans-serif; }
    .fe-corner .label span{ font-size:12px; }
    .fe-corner em{ margin-top:2px; color:var(--berry); font-size:15px; font-style:normal; font-weight:700; }

    .fe-corner fieldset{ display:grid; grid-auto-rows:1fr; min-width:0; margin:0; padding:0; border:0; background:#fff; }
    .fe-corner label{ position:relative; display:flex; align-items:center; gap:10px; padding-left:12px; border-top:1px solid #cfe3dc; font-size:13px; font-weight:700; line-height:1.25; cursor:pointer; }
    .fe-corner label:first-child{ border-top:0; }
    .fe-corner small{ display:block; font-size:12px; font-weight:400; }
    .fe-corner input{ position:absolute; inset:0; appearance:none; margin:0; cursor:pointer; }
    .fe-corner i{ width:28px; height:28px; border:2px solid var(--berry); border-radius:calc(var(--size) * .36); corner-shape:var(--corner); }
    .fe-corner label:has(:checked){ background:var(--berry); color:#fff; }
    .fe-corner :checked + i{ border-color:#fff; background:#fff; }
    .fe-corner input:focus-visible{ outline:3px solid var(--ink); outline-offset:-3px; }
    .fe-corner input:checked:focus-visible{ outline-color:#fff; outline-offset:-6px; }
    @media (prefers-reduced-motion:reduce){ .fe-corner .label{ transition:none; } }`,
  source:[['Web Platform Status（corner-shape）', 'https://webstatus.dev/features/corner-shape'], ['MDN corner-shape', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/corner-shape']], checked:SEEN,
  meta:[['使えるブラウザ', 'Chrome と Edge は2025年8月から、Safari は2026年12月から。Firefox はまだ']],
}),

/* ---------- 2. scroll-state(stuck) ---------- */
WD.item({
  cls:'fe-stuck', w:360, name:'scroll-state（くっついた時だけ変わる見出し）', en:'container scroll-state queries (stuck)', tags:['見出し','スクロール'], hint:'枠の中を送る',
  desc:'<code>position: sticky</code> の見出しが<b>上に張り付いた時だけ</b>、色や大きさを変える。いま読んでいる所の見出しが、ひと目で分かる。まだ使えない Safari と Firefox では、見た目が変わらないだけで、見出しは上に残る。',
  prompt:'ラジオ局の番組表を「朝・昼・夜」に分けて縦に並べ、見出しは position: sticky で上に張り付くようにして。張り付いている間だけ、見出しを朱色の帯にして字を26pxから19pxに縮め、下に紺の線を出して。JavaScript は使わず、見出しに container-type: scroll-state、中身に @container scroll-state(stuck: top) で書いて。見出しの高さは変えないで。',
  html:`
    <div class="list" tabindex="0" role="region" aria-label="番組表">
      <header><b>みさきラジオ</b><span>1月18日（月）の番組</span></header>
      <section>
        <h5><span><b>朝</b>5時から</span></h5>
        <p><time>5:00</time>朝いちばんの海もよう</p><p><time>7:30</time>通学路リクエスト</p><p><time>9:00</time>となりの台所</p>
      </section>
      <section>
        <h5><span><b>昼</b>12時から</span></h5>
        <p><time>12:00</time>市場の食堂から</p><p><time>13:30</time>午後の長いレコード</p><p><time>15:00</time>放課後ミキサー</p>
      </section>
      <section>
        <h5><span><b>夜</b>19時から</span></h5>
        <p><time>19:00</time>しずかな本棚</p><p><time>21:00</time>月曜ジャズ便</p><p><time>23:00</time>おやすみの汽笛</p>
      </section>
    </div>`,
  css:`
    .fe-stuck{ --red:#cf3317; --navy:#14213d; background:#fff; color:var(--navy); }
    .fe-stuck .list{ height:100%; overflow-y:auto; }

    .fe-stuck h5{ position:sticky; top:0; z-index:1; height:48px; margin:0; font-weight:700; }
    .fe-stuck h5 span{ display:flex; align-items:center; gap:10px; height:100%; padding:0 16px; background:#fff; border-bottom:4px solid #fff; font-size:13px; transition:background .25s, color .25s, border-color .25s; }
    .fe-stuck h5 b{ width:28px; font-size:26px; font-weight:900; line-height:1; text-align:center; transition:font-size .25s; }

    /* ここが主役：上に張り付いたかどうかを、見出し（h5）が自分で知っていて、中身の見た目を変える */
    .fe-stuck h5{ container-type:scroll-state; }
    @container scroll-state(stuck: top){
      .fe-stuck h5 span{ background:var(--red); color:#fff; border-color:var(--navy); }
      .fe-stuck h5 b{ font-size:19px; }
    }

    .fe-stuck header{ display:grid; align-content:end; height:96px; padding:0 16px 12px; background:repeating-linear-gradient(90deg, #ffffff30 0 2px, #0000 2px 10px) 100% 14px / 58% 22px no-repeat, linear-gradient(var(--red) 0 0) 72% 10px / 3px 30px no-repeat, var(--navy); color:#fff; }
    .fe-stuck header b{ font-size:23px; font-weight:900; letter-spacing:.04em; line-height:1.4; }
    .fe-stuck header span{ font-size:13px; }
    .fe-stuck p{ display:grid; grid-template-columns:56px 1fr; align-items:center; min-height:38px; margin:0 16px; border-top:1px solid #c9d0de; font-size:14px; }
    .fe-stuck time{ font-weight:700; font-variant-numeric:tabular-nums; }
    .fe-stuck .list:focus-visible{ outline:3px solid var(--red); outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .fe-stuck h5 *{ transition:none; } }`,
  js:(root) => {
    // 見本のため：はじめに少しだけ送って、張り付いた時の色を見せる
    const list = root.querySelector('.list'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => {
      if (list.scrollTop === 0) list.scrollTo({ top:134, behavior:still ? 'auto' : 'smooth' });
    }, still ? 0 : 700);
    return () => clearTimeout(timer);
  },
  source:[['Web Platform Status（scroll-state queries）', 'https://webstatus.dev/features/container-scroll-state-queries'], ['MDN コンテナースクロール状態クエリー', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Conditional_rules/Container_scroll-state_queries']], checked:SEEN,
  meta:[['使えるブラウザ', 'Chrome と Edge だけ（2026年1月から）。Safari と Firefox はまだ']],
}),

/* ---------- 3. ::scroll-button と ::scroll-marker ---------- */
WD.item({
  cls:'fe-sky', w:360, name:'::scroll-marker（送りボタンと点を、CSSだけで付ける）', en:'CSS carousel (::scroll-button / ::scroll-marker)', tags:['カルーセル','横スクロール'], hint:'名前を押す',
  desc:'横に送る一覧に、<b>前へ・次へのボタンと、いまの位置の印</b>をCSSだけで付ける。端まで来たボタンは、ひとりでに押せなくなる。まだ使えない Safari と Firefox では、指で送るふつうの横並びになる。',
  prompt:'プラネタリウムの番組4つを、1つずつ横に送る一覧にして。JavaScript は使わず、前へ・次へのボタンは ::scroll-button()、下に並ぶ「月・土星・火星・彗星」の印は scroll-marker-group: after と ::scroll-marker で作って。いま見ている番組の印は黄色で塗り、scroll-snap で1つずつ止めて。使えないブラウザでは、となりの番組が少し見える横スクロールにして。',
  html:`
    <ul tabindex="0" aria-label="番組">
      <li data-name="月"><svg viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="62" fill="#f6e3a1"/><g fill="#d9bf72"><circle cx="54" cy="52" r="14"/><circle cx="96" cy="66" r="8"/><circle cx="62" cy="100" r="10"/><circle cx="100" cy="102" r="15"/><circle cx="84" cy="34" r="5"/></g><path fill="#101b3d" opacity=".5" d="M75 13a62 62 0 0 1 0 124 74 74 0 0 0 0-124z"/></svg><p><b>月の<wbr>うらがわ</b>11時から</p></li>
      <li data-name="土星"><svg viewBox="0 0 150 150" aria-hidden="true"><g transform="rotate(-18 75 75)"><circle cx="75" cy="75" r="42" fill="#e0a85a"/><path fill="#c5873b" d="M36 60h78v9H34zM34 84h82l-4 9H38z"/><path fill="none" stroke="#f6e3a1" stroke-width="9" d="M35 66C-6 84 6 100 75 96s86-28 40-36"/></g></svg><p><b>輪のある<wbr>星へ</b>13時から</p></li>
      <li data-name="火星"><svg viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="56" fill="#c9502e"/><path fill="#a33a1e" d="M22 62q26-12 48 0t58-6q4 14 2 24-30 14-56 4T20 88q-2-14 2-26zM52 112q22-12 50 0-24 24-50 0z"/><path fill="#fbe9dc" d="M52 24q22-11 46 0-22 12-46 0z"/></svg><p><b>赤い砂の<wbr>あらし</b>15時から</p></li>
      <li data-name="彗星"><svg viewBox="0 0 150 150" aria-hidden="true"><path fill="#4a6fb5" d="M34 124 146 6 60 138z"/><path fill="#a9c9f2" d="M34 118 132 22 54 132z"/><circle cx="42" cy="122" r="19" fill="#fff"/></svg><p><b>ほうき星を<wbr>追って</b>17時から</p></li>
    </ul>`,
  css:`
    .fe-sky{ --night:#101b3d; --moon:#ffd766; background:radial-gradient(1.5px 1.5px at 20px 30px, #fff, #0000) 0 0 / 97px 83px, radial-gradient(1px 1px at 60px 66px, #fff, #0000) 0 0 / 71px 109px, var(--night); color:#fff; }
    .fe-sky ul{ display:flex; height:calc(100% - 52px); margin:0; padding:0; overflow-x:auto; scroll-snap-type:x mandatory; scroll-behavior:smooth; list-style:none; }
    .fe-sky li{ flex:0 0 100%; scroll-snap-align:start; }

    /* ここが主役：content を書くだけで、本物のボタンと印ができる */
    .fe-sky ul::scroll-button(left){ content:"" / "前の番組"; left:4px; rotate:180deg; }
    .fe-sky ul::scroll-button(right){ content:"" / "次の番組"; right:4px; }
    .fe-sky ul{ scroll-marker-group:after; scrollbar-width:none; }
    .fe-sky li::scroll-marker{ content:attr(data-name); }
    .fe-sky li::scroll-marker:target-current{ background:var(--moon); color:var(--night); }

    .fe-sky ul::scroll-button(*){ position:absolute; bottom:4px; width:44px; height:44px; padding:0; border:0; background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M7 3l7 7-7 7' fill='none' stroke='white' stroke-width='3'/%3E%3C/svg%3E") center / 20px no-repeat; cursor:pointer; }
    .fe-sky ul::scroll-button(*):disabled{ opacity:.3; cursor:default; }
    .fe-sky ul::scroll-marker-group{ display:flex; gap:4px; height:52px; margin:0 52px; padding:4px 0; }
    .fe-sky li::scroll-marker{ flex:1; display:grid; place-items:center; height:44px; border-radius:22px; color:#fff; font-size:13px; font-weight:700; text-decoration:none; transition:background .2s, color .2s; }
    .fe-sky li::scroll-marker:focus-visible, .fe-sky ul::scroll-button(*):focus-visible{ outline:3px solid #fff; outline-offset:-1px; }
    .fe-sky ul:focus-visible{ outline:3px solid var(--moon); outline-offset:-4px; }

    .fe-sky li{ display:flex; justify-content:center; align-items:center; gap:12px; padding:0 12px; }
    .fe-sky svg{ flex:none; width:138px; height:138px; }
    .fe-sky p{ margin:0; font-size:14px; }
    .fe-sky p b{ display:block; margin-bottom:6px; font-size:21px; font-weight:900; line-height:1.4; word-break:keep-all; }

    /* 使えないブラウザ：となりを少し見せて、横に送れると分かるようにする */
    @supports not (scroll-marker-group:after){ .fe-sky ul{ height:100%; } .fe-sky li{ flex-basis:84%; } }
    @media (prefers-reduced-motion:reduce){ .fe-sky ul{ scroll-behavior:auto; } }`,
  source:[['Web Platform Status（scroll markers）', 'https://webstatus.dev/features/scroll-markers'], ['MDN CSS によるカルーセルの作成', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Overflow/Carousels']], checked:SEEN,
  meta:[['使えるブラウザ', 'Chrome と Edge だけ（2025年4月から）。Safari と Firefox はまだ']],
}),
] });
})();
