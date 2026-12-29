/* Webデザイン・アニメーション辞典 — あとから足した項目：新しいCSSと、知っていると頼み方が変わるCSS（WD は data/web-design-core.js） */
(function(){
const SEEN = '2026-12-29';   // 出典と、使えるブラウザを確かめた日

WD.add('css', { title:'新しいCSSで、JavaScriptを減らす', note:'前は長い JavaScript を書いていた動きや見た目を、CSSの数行で済ませる新しい道具です。使えるブラウザが限られる物は、使えない時にどう見えるかも書いてあります。', items:[

/* ---------- 1. corner-shape ---------- */
WD.item({
  cls:'fe-corner', w:460, name:'corner-shape（角の形を選ぶ）', en:'corner-shape', tags:['角','ラベル'], hint:'角の形を選ぶ',
  desc:'<code>border-radius</code> で丸めた角を、<b>くぼみ・斜め・切り欠き・ふっくら</b>の形に変える。切り抜きと違い、枠の線も影も同じ形に付いてくる。まだ使えない Firefox では、ふつうの丸い角になる。',
  prompt:'香水のラベルを、四すみが内側へ丸くくぼんだ形にして。border-radius: 34px と corner-shape: scoop を使い、外の細い線と、7px内側の細い線の両方が、同じ形に付いてくるように。斜め（bevel）・切り欠き（notch）・ふっくら（squircle）・丸（round）にも切りかえられ、0.6秒でなめらかに変わるように。使えないブラウザでは、ただの丸い角でよい。',
  html:`
    <article class="plate">
      <b>霧</b>
      <h5>Kiri</h5>
      <p>香水　50 ml<br>苔、雨、杉の皮</p>
    </article>
    <fieldset aria-label="ラベルの角の形">
      <label><input type="radio" name="fe-corner" value="scoop" checked><i></i>くぼみ</label>
      <label><input type="radio" name="fe-corner" value="bevel"><i></i>斜め</label>
      <label><input type="radio" name="fe-corner" value="notch"><i></i>切り欠き</label>
      <label><input type="radio" name="fe-corner" value="squircle"><i></i>ふっくら</label>
      <label><input type="radio" name="fe-corner" value="round"><i></i>丸</label>
    </fieldset>`,
  css:`
    .fe-corner{ --ink:#1b2721; --paper:#dfe5dc; padding:16px 16px 0; background:radial-gradient(130% 120% at 12% -10%, #55695d, #26332c 46%, #131b17) #1a241f; color:#dfe5dc; }

    /* ここが主役：丸めた角（border-radius）を、どんな形にするか。外の線も、内側の線も、影も付いてくる */
    .fe-corner .plate{ border-radius:var(--size); corner-shape:var(--corner); border:1px solid #fff; outline:1px solid #1b272188; outline-offset:-8px; box-shadow:0 18px 30px -12px #000a; transition:corner-shape .6s cubic-bezier(.65,0,.35,1), border-radius .6s cubic-bezier(.65,0,.35,1); }
    .fe-corner:has([value=scoop]:checked), .fe-corner [value=scoop] + i{ --corner:scoop; --size:34px; }
    .fe-corner:has([value=bevel]:checked), .fe-corner [value=bevel] + i{ --corner:bevel; --size:34px; }
    .fe-corner:has([value=notch]:checked), .fe-corner [value=notch] + i{ --corner:notch; --size:22px; }
    .fe-corner:has([value=squircle]:checked), .fe-corner [value=squircle] + i{ --corner:squircle; --size:72px; }
    .fe-corner:has([value=round]:checked), .fe-corner [value=round] + i{ --corner:round; --size:34px; }

    .fe-corner .plate{ position:relative; height:150px; background:linear-gradient(115deg, #eef2ea, var(--paper) 45%, #c4cec2); color:var(--ink); }
    .fe-corner b{ position:absolute; left:42px; top:50%; translate:0 -53%; font:400 88px/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fe-corner h5{ position:absolute; left:148px; top:34px; margin:0; font:400 30px/1 "Cormorant Garamond", "Times New Roman", serif; letter-spacing:-.01em; }
    .fe-corner p{ position:absolute; left:149px; bottom:33px; margin:0; font-size:12px; line-height:1.7; white-space:nowrap; }

    .fe-corner fieldset{ display:grid; grid-template-columns:repeat(5, 1fr); min-width:0; height:64px; margin:0 -8px; padding:0; border:0; }
    .fe-corner label{ position:relative; display:grid; align-content:center; justify-items:center; gap:5px; color:#a9b8ae; font-size:12px; line-height:1.3; white-space:nowrap; cursor:pointer; }
    .fe-corner input{ position:absolute; inset:6px 2px; appearance:none; margin:0; cursor:pointer; }
    .fe-corner i{ width:24px; height:20px; border:1px solid currentColor; border-radius:calc(var(--size) * .24); corner-shape:var(--corner); transition:background .2s; }
    .fe-corner label:has(:checked), .fe-corner label:hover{ color:#fff; }
    .fe-corner :checked + i{ background:#fff; }
    .fe-corner input:focus-visible{ outline:2px solid #fff; outline-offset:0; }
    @media (prefers-reduced-motion:reduce){ .fe-corner .plate{ transition:none; } }`,
  source:[['Web Platform Status（corner-shape）', 'https://webstatus.dev/features/corner-shape'], ['MDN corner-shape', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/corner-shape']], checked:SEEN,
  meta:[['使えるブラウザ', 'Chrome と Edge は2025年8月から、Safari は2026年12月から。Firefox はまだ']],
}),

/* ---------- 2. scroll-state(stuck) ---------- */
WD.item({
  cls:'fe-stuck', w:460, name:'scroll-state（くっついた時だけ変わる見出し）', en:'container scroll-state queries (stuck)', tags:['見出し','スクロール'], hint:'枠の中を送る',
  desc:'<code>position: sticky</code> の見出しが<b>上に張り付いた時だけ</b>、大きさや色を変える。流れている間は大きな題、張り付いたら細い帯、と使い分けられる。まだ使えない Safari と Firefox では、大きい見出しのまま上に残る。',
  prompt:'ラジオ局の番組表を「朝・昼・夜」に分けて縦に並べ、大きな時刻の見出しは position: sticky で上に張り付くようにして。張り付いている間だけ、見出しを高さ84pxから38pxの朱色の帯に縮め、時刻の字も64pxから19pxにして、0.35秒でなめらかに。JavaScript は使わず、見出しに container-type: scroll-state、中身に @container scroll-state(stuck: top) で書いて。',
  html:`
    <div class="list" tabindex="0" role="region" aria-label="番組表">
      <header>みさきラジオ<span>1月18日（月）</span></header>
      <section>
        <h5><span><b>5:00</b>朝</span></h5>
        <p><time>5:00</time>朝いちばんの海もよう</p><p><time>7:30</time>通学路リクエスト</p><p><time>9:00</time>となりの台所</p>
      </section>
      <section>
        <h5><span><b>12:00</b>昼</span></h5>
        <p><time>12:00</time>市場の食堂から</p><p><time>13:30</time>午後の長いレコード</p><p><time>15:00</time>放課後ミキサー</p>
      </section>
      <section>
        <h5><span><b>19:00</b>夜</span></h5>
        <p><time>19:00</time>しずかな本棚</p><p><time>21:00</time>月曜ジャズ便</p><p><time>23:00</time>おやすみの汽笛</p>
      </section>
    </div>`,
  css:`
    .fe-stuck{ --ink:#161a1d; --ground:#dfe3e4; --red:#c53a12; background:var(--ground); color:var(--ink); }
    .fe-stuck .list{ height:100%; overflow-y:auto; }
    .fe-stuck h5{ position:sticky; top:0; z-index:1; height:84px; margin:0; font-weight:500; pointer-events:none; }
    .fe-stuck h5 span{ display:flex; align-items:baseline; gap:10px; height:100%; padding:0 18px; background:var(--ground); font-size:14px; line-height:84px; transition:height .35s cubic-bezier(.2,.7,.1,1), line-height .35s cubic-bezier(.2,.7,.1,1), background .2s, color .2s; }
    .fe-stuck h5 b{ font:500 64px/1 "Space Grotesk", "Helvetica Neue", Arial, sans-serif; letter-spacing:-.05em; transition:font-size .35s cubic-bezier(.2,.7,.1,1), letter-spacing .35s; }

    /* ここが主役：上に張り付いたかどうかを、見出し（h5）が自分で知っていて、中身の見た目を変える */
    .fe-stuck h5{ container-type:scroll-state; }
    @container scroll-state(stuck: top){
      .fe-stuck h5 span{ height:38px; line-height:38px; background:var(--red); color:#fff; }
      .fe-stuck h5 b{ font-size:19px; letter-spacing:0; }
    }

    .fe-stuck header{ display:flex; justify-content:space-between; padding:14px 18px 4px; font-size:13px; font-weight:700; }
    .fe-stuck header span{ font-weight:400; }
    .fe-stuck p{ display:grid; grid-template-columns:58px 1fr; align-items:center; min-height:36px; margin:0 18px; border-top:1px solid #161a1d38; font-size:14px; }
    .fe-stuck time{ font:500 13px/1 "Space Grotesk", "Helvetica Neue", Arial, sans-serif; }
    .fe-stuck section{ padding-bottom:14px; }
    .fe-stuck .list:focus-visible{ outline:2px solid var(--ink); outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .fe-stuck h5 *{ transition:none; } }`,
  js:(root) => {
    // 見本のため：はじめに少しだけ送って、張り付いた時の姿を見せる
    const list = root.querySelector('.list'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => {
      if (list.scrollTop === 0) list.scrollTo({ top:118, behavior:still ? 'auto' : 'smooth' });
    }, still ? 0 : 900);
    return () => clearTimeout(timer);
  },
  source:[['Web Platform Status（scroll-state queries）', 'https://webstatus.dev/features/container-scroll-state-queries'], ['MDN コンテナースクロール状態クエリー', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Conditional_rules/Container_scroll-state_queries']], checked:SEEN,
  meta:[['使えるブラウザ', 'Chrome と Edge だけ（2026年1月から）。Safari と Firefox はまだ']],
}),

/* ---------- 3. ::scroll-button と ::scroll-marker ---------- */
WD.item({
  cls:'fe-sky', w:460, name:'::scroll-marker（送りボタンと印を、CSSだけで付ける）', en:'CSS carousel (::scroll-button / ::scroll-marker)', tags:['カルーセル','横スクロール'], hint:'横に送る',
  desc:'横に送る一覧に、<b>前へ・次へのボタンと、いまの位置の印</b>をCSSだけで付ける。端まで来たボタンは、ひとりでに押せなくなる。まだ使えない Safari と Firefox では、指で送るふつうの横並びになる。',
  prompt:'プラネタリウムの番組4つ（月・火星・木星・土星）を、画面いっぱいの星の写真と大きな題で、1つずつ横に送る一覧にして。JavaScript は使わず、前へ・次へのボタンは ::scroll-button()、下に並ぶ星の名前は scroll-marker-group: after と ::scroll-marker で作って。いま見ている番組の名前だけ白くして、上に細い線を引いて。scroll-snap で1つずつ止めて。使えないブラウザでは、となりの番組が少し見える横スクロールにして。',
  html:`
    <!-- 絵：星の表面を、SVGのノイズと光で作っている。自分のサイトでは、下の svg を写真（img）に替える -->
    <svg width="0" height="0" style="position:absolute" aria-hidden="true" color-interpolation-filters="sRGB">
      <radialGradient id="fe-sky-shade" cx=".3" cy=".3" r=".8"><stop offset=".1" stop-color="#05070b" stop-opacity="0"/><stop offset=".55" stop-color="#05070b" stop-opacity=".45"/><stop offset=".86" stop-color="#05070b" stop-opacity=".97"/></radialGradient>
      <radialGradient id="fe-sky-edge"><stop offset=".86" stop-color="#05070b" stop-opacity="0"/><stop offset="1" stop-color="#05070b" stop-opacity=".75"/></radialGradient>
      <radialGradient id="fe-sky-ring"><stop offset=".6" stop-color="#e9d3a8" stop-opacity="0"/><stop offset=".61" stop-color="#e9d3a8" stop-opacity=".3"/><stop offset=".67" stop-color="#cbb287" stop-opacity=".45"/><stop offset=".69" stop-color="#f3e2bf" stop-opacity=".95"/><stop offset=".76" stop-color="#d8bf92" stop-opacity=".8"/><stop offset=".81" stop-color="#f3e2bf" stop-opacity=".95"/><stop offset=".84" stop-color="#f3e2bf" stop-opacity=".8"/><stop offset=".85" stop-color="#000" stop-opacity=".1"/><stop offset=".875" stop-color="#000" stop-opacity=".1"/><stop offset=".885" stop-color="#e2cba0" stop-opacity=".75"/><stop offset=".98" stop-color="#cdb68c" stop-opacity=".55"/><stop offset="1" stop-color="#cdb68c" stop-opacity="0"/></radialGradient>
      <clipPath id="fe-sky-ball"><circle cx="135" cy="135" r="120"/></clipPath>
      <filter id="fe-sky-moon" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".013" numOctaves="5" seed="23"/><feColorMatrix result="sea" values="2.2 0 0 0 -.38  2.2 0 0 0 -.4  2.1 0 0 0 -.38  0 0 0 0 1"/><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="5" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0"/><feDiffuseLighting surfaceScale="2" diffuseConstant="1.3" lighting-color="#f7f2e8"><feDistantLight azimuth="215" elevation="52"/></feDiffuseLighting><feBlend in2="sea" mode="multiply"/></filter>
      <filter id="fe-sky-mars" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".008 .014" numOctaves="6" seed="31"/><feColorMatrix values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1"/><feComponentTransfer><feFuncR type="table" tableValues=".2 .3 .52 .8 .93 .98"/><feFuncG type="table" tableValues=".09 .13 .24 .42 .58 .74"/><feFuncB type="table" tableValues=".07 .08 .14 .24 .38 .56"/></feComponentTransfer></filter>
      <filter id="fe-sky-jupiter" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0015 .028" numOctaves="4" seed="12" result="band"/><feTurbulence type="fractalNoise" baseFrequency=".02 .05" numOctaves="3" seed="5"/><feDisplacementMap in="band" scale="22" xChannelSelector="R" yChannelSelector="G"/><feColorMatrix values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1"/><feComponentTransfer><feFuncR type="table" tableValues=".3 .42 .62 .93 .7 .96 .86 1"/><feFuncG type="table" tableValues=".2 .28 .44 .84 .5 .9 .72 .95"/><feFuncB type="table" tableValues=".14 .2 .32 .7 .36 .78 .56 .86"/></feComponentTransfer></filter>
      <filter id="fe-sky-saturn" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0005 .03" numOctaves="3" seed="7"/><feColorMatrix values=".5 0 0 0 .56  .48 0 0 0 .44  .4 0 0 0 .28  0 0 0 0 1"/></filter>
      <g id="fe-sky-dark"><circle cx="135" cy="135" r="121" fill="url(#fe-sky-edge)"/><circle cx="135" cy="135" r="121" fill="url(#fe-sky-shade)"/></g>
      <g id="fe-sky-disc" transform="matrix(.96 -.27 .076 .27 135 135)"><circle r="250" fill="url(#fe-sky-ring)"/></g>
    </svg>
    <ul tabindex="0" aria-label="番組">
      <li data-name="月"><svg viewBox="0 0 270 270" role="img" aria-label="月の表面"><g clip-path="url(#fe-sky-ball)"><rect width="270" height="270" filter="url(#fe-sky-moon)"/></g><use href="#fe-sky-dark"/></svg><h5>月</h5><p>11:00　うらがわの海</p></li>
      <li data-name="火星"><svg viewBox="0 0 270 270" role="img" aria-label="火星の表面"><g clip-path="url(#fe-sky-ball)"><rect width="270" height="270" filter="url(#fe-sky-mars)"/></g><use href="#fe-sky-dark"/></svg><h5>火星</h5><p>13:00　赤い砂のあらし</p></li>
      <li data-name="木星"><svg viewBox="0 0 270 270" role="img" aria-label="木星のしま模様"><g clip-path="url(#fe-sky-ball)" transform="rotate(-10 135 135)"><rect width="270" height="270" filter="url(#fe-sky-jupiter)"/></g><use href="#fe-sky-dark"/></svg><h5>木星</h5><p>15:00　止まない雲</p></li>
      <li data-name="土星"><svg class="wide" viewBox="-115 -115 500 500" role="img" aria-label="土星と、その輪"><use href="#fe-sky-disc"/><g clip-path="url(#fe-sky-ball)" transform="rotate(-16 135 135)"><rect width="270" height="270" filter="url(#fe-sky-saturn)"/></g><use href="#fe-sky-dark"/><use href="#fe-sky-disc" clip-path="polygon(0 64.3%, 100% 35.7%, 100% 100%, 0 100%)"/></svg><h5>土星</h5><p>17:00　輪の中を通る</p></li>
    </ul>`,
  css:`
    .fe-sky{ background:#05070b; color:#fff; }
    .fe-sky ul{ display:flex; height:100%; margin:0; padding:0; overflow-x:auto; scroll-snap-type:x mandatory; scroll-behavior:smooth; list-style:none; }
    .fe-sky li{ position:relative; flex:0 0 100%; overflow:hidden; scroll-snap-align:start; }

    /* ここが主役：content を書くだけで、本物のボタンと印ができる */
    .fe-sky ul::scroll-button(left){ content:"" / "前の番組"; right:52px; rotate:180deg; }
    .fe-sky ul::scroll-button(right){ content:"" / "次の番組"; right:8px; }
    .fe-sky ul{ scroll-marker-group:after; scrollbar-width:none; }
    .fe-sky li::scroll-marker{ content:attr(data-name); }
    .fe-sky li::scroll-marker:target-current{ border-color:#fff; color:#fff; }

    .fe-sky ul::scroll-button(*){ position:absolute; bottom:0; width:44px; height:48px; padding:0; border:0; background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M2 12h19M15 6l6 6-6 6' fill='none' stroke='white' stroke-width='1.2'/%3E%3C/svg%3E") center / 22px no-repeat; cursor:pointer; }
    .fe-sky ul::scroll-button(*):disabled{ opacity:.3; cursor:default; }
    .fe-sky ul::scroll-marker-group{ position:absolute; left:20px; bottom:0; display:flex; height:48px; }
    .fe-sky li::scroll-marker{ min-width:44px; border-top:1px solid #ffffff40; color:#a6abb5; font-size:13px; line-height:47px; text-decoration:none; transition:color .3s, border-color .3s; }
    .fe-sky li::scroll-marker:focus-visible, .fe-sky ul::scroll-button(*):focus-visible{ outline:2px solid #fff; outline-offset:-3px; }
    .fe-sky ul:focus-visible{ outline:2px solid #fff; outline-offset:-3px; }

    .fe-sky li::after{ content:""; position:absolute; inset:0; background:linear-gradient(68deg, #05070b 12%, #05070bb0 34%, #05070b00 58%); }
    .fe-sky li svg{ position:absolute; right:-62px; top:-46px; width:270px; height:270px; }
    .fe-sky li svg.wide{ right:-92px; top:-84px; width:350px; height:350px; }
    .fe-sky h5{ position:absolute; z-index:1; left:18px; bottom:84px; margin:0; font:400 68px/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; }
    .fe-sky li p{ position:absolute; z-index:1; left:20px; bottom:58px; margin:0; font-size:13px; line-height:1.4; }

    /* 使えないブラウザ：となりを少し見せて、横に送れると分かるようにする */
    @supports not (scroll-marker-group:after){ .fe-sky ul{ scrollbar-width:auto; } .fe-sky li{ flex-basis:86%; } }
    @media (prefers-reduced-motion:reduce){ .fe-sky ul{ scroll-behavior:auto; } }`,
  source:[['Web Platform Status（scroll markers）', 'https://webstatus.dev/features/scroll-markers'], ['MDN CSS によるカルーセルの作成', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Overflow/Carousels']], checked:SEEN,
  meta:[['使えるブラウザ', 'Chrome と Edge だけ（2025年4月から）。Safari と Firefox はまだ']],
}),

/* ---------- 4. appearance: base-select ---------- */
WD.item({
  cls:'fe-ink', w:460, name:'base-select（プルダウンの中身を着せ替える）', en:'customizable select (appearance: base-select)', tags:['プルダウン','フォーム'], hint:'色の名前を押す',
  desc:'本物の <code>&lt;select&gt;</code> のまま、開いた中身を<b>色見本や写真の並び</b>に変える。矢印キー・Esc・送信のしくみは、ブラウザの物がそのまま使える。まだ使えない Firefox では、ふつうのプルダウンになる。',
  prompt:'万年筆のインクの店で、色をえらぶプルダウンを作って。本物の select を使い、select と ::picker(select) に appearance: base-select を付けて、開いた中身を、縦長に塗ったインクの見本が4つ横に並ぶ一覧にして。選んだ色の名前は、閉じた欄（selectedcontent）に出て、下の「拝啓」の字の色も変わるように。使えないブラウザでは、ふつうのプルダウンのまま選べるようにして。',
  html:`
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="fe-ink-edge" x="-10%" y="-5%" width="120%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03 .06" numOctaves="4" seed="9"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
    <label for="fe-ink-color">インクの色</label>
    <select id="fe-ink-color">
      <button><selectedcontent></selectedcontent></button>
      <option value="sumi"><i></i>雨の墨</option>
      <option value="ai" selected><i></i>朝の藍</option>
      <option value="koke"><i></i>庭の苔</option>
      <option value="budo"><i></i>夜の葡萄</option>
    </select>
    <p class="letter">拝啓</p>
    <small>万年筆インク　30 ml　2,200円</small>`,
  css:`
    .fe-ink{ --text:#23282b; color-scheme:light; padding:12px 20px; background:#f1f4f3; color:var(--text); }
    .fe-ink select{ display:flex; align-items:center; width:100%; height:44px; padding:0; border:0; border-bottom:1px solid var(--text); border-radius:0; background:none; color:var(--text); font-size:17px; font-weight:500; cursor:pointer; }

    /* ここが主役：閉じた欄と、開いた中身（::picker）の両方を、自分のCSSで描く */
    @supports (appearance:base-select){
      .fe-ink select, .fe-ink ::picker(select){ appearance:base-select; }
      .fe-ink ::picker(select){ display:grid; grid-template-columns:repeat(4, 1fr); gap:0 10px; width:anchor-size(width); padding:14px 0 0; border:0; background:#f1f4f3; opacity:0; transition:opacity .25s, display .25s allow-discrete, overlay .25s allow-discrete; }
      .fe-ink ::picker(select):popover-open{ opacity:1; }
      @starting-style{ .fe-ink ::picker(select):popover-open{ opacity:0; } }
      .fe-ink ::picker-icon{ content:""; width:9px; height:9px; margin:0 4px 5px 0; border:solid var(--text); border-width:0 1px 1px 0; rotate:45deg; }
      .fe-ink option::checkmark{ display:none; }
    }

    /* インクを塗った見本。上は濃く、下へ行くほどかすれる */
    .fe-ink option{ display:grid; gap:0; min-height:0; padding:0 0 8px; background:none; color:var(--text); font-size:13px; font-weight:500; line-height:28px; text-align:center; white-space:nowrap; cursor:pointer; }
    .fe-ink option i{ display:block; height:106px; background:linear-gradient(176deg, var(--ink) 8%, color-mix(in oklab, var(--ink) 74%, #f1f4f3) 46%, color-mix(in oklab, var(--ink) 38%, #f1f4f3) 92%, color-mix(in oklab, var(--ink) 80%, #f1f4f3)); clip-path:inset(0); filter:url(#fe-ink-edge); transform-origin:top; transition:scale .35s cubic-bezier(.2,.7,.1,1); }
    .fe-ink option:is(:hover, :focus-visible) i{ scale:1 1.06; }
    .fe-ink option:checked{ box-shadow:inset 0 -1px var(--text); font-weight:700; }
    .fe-ink option:focus-visible{ outline:2px solid var(--text); outline-offset:-2px; }
    .fe-ink selectedcontent{ flex:1; }
    .fe-ink selectedcontent i{ display:none; }

    .fe-ink [value=sumi], .fe-ink:has([value=sumi]:checked){ --ink:#2b2f36; }
    .fe-ink [value=ai], .fe-ink:has([value=ai]:checked){ --ink:#123f73; }
    .fe-ink [value=koke], .fe-ink:has([value=koke]:checked){ --ink:#3d5423; }
    .fe-ink [value=budo], .fe-ink:has([value=budo]:checked){ --ink:#5a1f4c; }

    .fe-ink label{ display:block; font-size:12px; line-height:1.5; }
    .fe-ink .letter{ margin:14px 0 6px -4px; background:linear-gradient(100deg, var(--ink), color-mix(in oklab, var(--ink) 62%, #f1f4f3) 42%, var(--ink) 70%); background-clip:text; -webkit-background-clip:text; color:transparent; font:600 88px/1.05 "Klee One", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; }
    .fe-ink small{ font-size:12px; }
    .fe-ink select:focus-visible{ outline:2px solid var(--text); outline-offset:0; }
    @media (prefers-reduced-motion:reduce){ .fe-ink *, .fe-ink ::picker(select){ transition:none; } }`,
  source:[['Web Platform Status（customizable select）', 'https://webstatus.dev/features/customizable-select'], ['MDN カスタマイズ可能な select 要素', 'https://developer.mozilla.org/ja/docs/Learn_web_development/Extensions/Forms/Customizable_select']], checked:SEEN,
  meta:[['使えるブラウザ', 'Chrome と Edge は2025年4月から、Safari は2026年9月から。Firefox はまだ']],
}),

/* ---------- 5. ::highlight() ---------- */
WD.item({
  cls:'fe-find', w:520, name:'::highlight()（見つかった言葉に、色を付ける）', en:'CSS Custom Highlight API', tags:['ページ内検索','目印'], hint:'次を押す、書きかえる',
  desc:'探した言葉の場所だけに、<b>文章のHTMLを書きかえずに色を付ける</b>。前は、言葉を1つずつタグで囲み直す必要があった。説明書・議事録・台本など、長い文の中を探す画面に。付けられるのは、色・地の色・下線など。',
  prompt:'縦書きの台本に、言葉を探す欄を付けて。打った言葉と同じ所を全部黄色に、いま見ている1か所だけ墨色の地に白い字にして、「1/5」のように件数も出して。「次」と「前」で順に移り、その場所まで横に送って。文のHTMLは書きかえず、CSS Custom Highlight API（Range・Highlight・CSS.highlights と ::highlight()）で色を付けて。',
  html:`
    <form>
      <label for="fe-find-word">探す</label><input id="fe-find-word" type="text" value="月" autocomplete="off" enterkeyhint="search">
      <output for="fe-find-word"></output>
      <button type="button" data-step="-1">前</button><button type="button" data-step="1">次</button>
    </form>
    <div class="script" tabindex="0" role="region" aria-label="台本">
      <h5>月は船に<br>乗って</h5>
      <p><b>灯台守</b>今夜は、月が出ないね。</p>
      <p><b>少女</b>月なら、さっき船に乗ったよ。</p>
      <p><b>灯台守</b>どの船に。</p>
      <p><b>少女</b>白い船。窓ぎわの席で、手をふってた。</p>
      <p><b>灯台守</b>それじゃ、明日の月は。</p>
      <p><b>少女</b>朝の船で、もどってくるって。その次の月も。</p>
    </div>`,
  css:`
    /* ここが主役：JavaScript で登録した場所に、色を付ける */
    .fe-find ::highlight(fe-find){ background-color:#f5d638; color:#1d2322; }
    .fe-find ::highlight(fe-find-now){ background-color:#1d2322; color:#fff; }

    .fe-find{ --ink:#1d2322; display:grid; grid-template:46px minmax(0, 1fr) / minmax(0, 1fr); background:#d3dad8; color:var(--ink); }
    .fe-find form{ display:flex; align-items:center; margin:0 0 0 18px; padding-right:6px; border-bottom:1px solid var(--ink); font-size:13px; }
    .fe-find input{ flex:1; min-width:0; height:44px; padding:0 10px; border:0; border-radius:0; background:none; color:var(--ink); font-size:16px; font-weight:700; }
    .fe-find output{ min-width:36px; text-align:center; font-variant-numeric:tabular-nums; }
    .fe-find button{ width:44px; height:44px; padding:0; border:0; background:none; font-size:14px; font-weight:700; cursor:pointer; }
    .fe-find button:hover{ text-decoration:underline; text-underline-offset:5px; }
    .fe-find button:disabled{ opacity:.45; cursor:default; text-decoration:none; }
    .fe-find :is(input, button):focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }

    .fe-find .script{ padding:16px 18px 14px; overflow-x:auto; writing-mode:vertical-rl; font:400 14px/1.95 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fe-find .script:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    .fe-find h5{ margin:0; padding-left:22px; font:400 36px/1.15 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; }
    .fe-find p{ display:grid; grid-template-columns:46px minmax(0, 1fr); margin:0; padding-left:10px; }
    .fe-find p b{ font-size:12px; font-weight:600; }`,
  js:(root) => {
    const input = root.querySelector('input'), count = root.querySelector('output'), text = root.querySelector('.script');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // 色を付ける場所の入れ物。使えないブラウザでは、件数と移動だけが動く
    const all = window.Highlight ? new Highlight() : new Set(), now = window.Highlight ? new Highlight() : new Set();
    CSS.highlights?.set('fe-find', all);
    CSS.highlights?.set('fe-find-now', now);
    now.priority = 1;
    let hits = [], at = 0;

    const show = (move) => {
      now.clear();
      count.textContent = hits.length ? `${at + 1}/${hits.length}` : 'なし';
      root.querySelectorAll('button').forEach((b) => { b.disabled = hits.length < 2; });
      if (!hits.length) return;
      now.add(hits[at]);
      const a = hits[at].getBoundingClientRect(), b = text.getBoundingClientRect();
      if (move) text.scrollBy({ left:a.left + a.width / 2 - b.left - b.width / 2, behavior:still ? 'auto' : 'smooth' });
    };
    const find = (move) => {
      const word = input.value.trim(), walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
      all.clear(); hits = []; at = 0;
      while (word && walker.nextNode()){
        const node = walker.currentNode;
        for (let i = node.data.indexOf(word); i >= 0; i = node.data.indexOf(word, i + word.length)){
          const range = new Range();
          range.setStart(node, i); range.setEnd(node, i + word.length);
          hits.push(range); all.add(range);
        }
      }
      show(move);
    };
    const step = (n) => { if (hits.length){ at = (at + n + hits.length) % hits.length; show(true); } };
    input.addEventListener('input', () => find(true));
    root.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); step(1); });
    root.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => step(+b.dataset.step)));
    find(false);
    return () => { if (CSS.highlights?.get('fe-find') === all){ CSS.highlights.delete('fe-find'); CSS.highlights.delete('fe-find-now'); } };
  },
  source:[['Web Platform Status（custom highlights）', 'https://webstatus.dev/features/highlight'], ['MDN CSS カスタムハイライト API', 'https://developer.mozilla.org/ja/docs/Web/API/CSS_Custom_Highlight_API']], checked:SEEN,
  meta:[['使えるブラウザ', '2026年3月に、主なブラウザの全部がそろった']],
}),

/* ---------- 6. sibling-index() ---------- */
WD.item({
  cls:'fe-string', w:460, name:'sibling-index()（順番のずれを、自動で付ける）', en:'sibling-index() / sibling-count()', tags:['時間差','並び'], hint:'本数を選ぶ',
  desc:'自分が<b>兄弟の中で何番目か、全部で何個か</b>をCSSが数えてくれる。少しずつ遅らせる動きも、向きや色のふり分けも、番号を1つずつ書かずに済む。数が増えても減っても、式はそのまま。',
  prompt:'弦楽の演奏会の告知に、細い線を放射状に並べた輪を作って。24本・72本・180本を切りかえても、いつも1周に等しく並び、1.2秒かけて時計回りに、1本ずつ順にのびるように。向きは 360度 × sibling-index() ÷ sibling-count()、遅れは 1.2秒 × sibling-index() ÷ sibling-count() と、CSSだけで決めて。番号を1つずつ書いたり、JavaScript で遅れを付けたりしないで。',
  html:`
    <ul aria-hidden="true"></ul>
    <h5>弦の夜</h5>
    <p>2月19日（金）19時　小ホール</p>
    <fieldset aria-label="線の本数">
      <label><input type="radio" name="fe-string" value="24"><span>24本</span></label>
      <label><input type="radio" name="fe-string" value="72"><span>72本</span></label>
      <label><input type="radio" name="fe-string" value="180" checked><span>180本</span></label>
    </fieldset>`,
  css:`
    .fe-string{ background:radial-gradient(90% 110% at 84% 32%, #5b1c30, #2f0d1b 70%) #2f0d1b; color:#f6e6de; }

    /* ここが主役：何番目か（index）と全部の数（count）から、向きと遅れを決める */
    .fe-string li{ --part:calc(sibling-index() / sibling-count()); rotate:calc(360deg * var(--part)); }
    .fe-string li::before{ animation:fe-string-draw .9s cubic-bezier(.2,.7,.1,1) backwards; animation-delay:calc(1.2s * var(--part)); }
    @keyframes fe-string-draw{ from{ transform:scaleY(0); opacity:0; } }

    /* 線の長さと色も、同じ --part から。sin() で、ゆるい波を付ける */
    .fe-string li{ --wave:sin(1080deg * var(--part)); position:absolute; left:50%; bottom:50%; width:1px; height:calc(104px + 22px * var(--wave)); transform-origin:50% 100%; }
    .fe-string li::before{ content:""; position:absolute; inset:0 0 26px; background:linear-gradient(to top, #f6e6de00, oklch(.86 .08 calc(48deg + 26deg * var(--wave)))); transform-origin:50% 100%; }
    .fe-string ul{ position:absolute; right:-80px; top:-54px; width:256px; height:256px; margin:0; padding:0; list-style:none; }

    .fe-string h5{ position:absolute; left:18px; bottom:76px; margin:0; font:400 58px/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; }
    .fe-string p{ position:absolute; left:20px; bottom:46px; margin:0; font-size:13px; line-height:1.5; }
    .fe-string fieldset{ position:absolute; left:10px; bottom:0; display:flex; min-width:0; margin:0; padding:0; border:0; }
    .fe-string label{ position:relative; display:grid; place-items:center; min-width:52px; height:44px; font-size:13px; font-variant-numeric:tabular-nums; cursor:pointer; }
    .fe-string input{ position:absolute; inset:0; appearance:none; margin:0; cursor:pointer; }
    .fe-string label span{ border-bottom:1px solid #0000; line-height:1.6; }
    .fe-string :checked + span{ border-color:currentColor; font-weight:700; }
    .fe-string input:focus-visible{ outline:2px solid #f6e6de; outline-offset:-5px; }

    /* 使えない古いブラウザでは、輪を出さない */
    @supports not (z-index:sibling-index()){ .fe-string ul, .fe-string fieldset{ display:none; } }
    @media (prefers-reduced-motion:reduce){ .fe-string li::before{ animation:none; } }`,
  js:(root) => {
    const ring = root.querySelector('ul');
    // 本数だけ li を入れる。何番目かは、どこにも書かない
    const fill = (n) => ring.replaceChildren(...Array.from({ length:n }, () => document.createElement('li')));
    root.addEventListener('change', (e) => fill(+e.target.value));
    fill(+root.querySelector(':checked').value);
  },
  source:[['Web Platform Status（sibling-index）', 'https://webstatus.dev/features/sibling-count'], ['MDN sibling-index()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/sibling-index']], checked:SEEN,
  meta:[['使えるブラウザ', '2026年8月に、主なブラウザの全部がそろった。使えない古いブラウザでは、線の輪を出さず、字だけにしてある']],
}),
] });
})();
