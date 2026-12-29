/* Webデザイン・アニメーション辞典 — あとから足した項目：新しいCSSと、知っていると頼み方が変わるCSS（WD は data/web-design-core.js） */
(function(){
const SEEN = '2026年12月29日';   // 出典と、使えるブラウザを確かめた日

WD.add('css', { title:'新しいCSSで、JavaScriptを減らす', note:'前は長い JavaScript を書いていた動きや見た目を、CSSの数行で済ませる新しい道具です。使えるブラウザが限られる物は、使えない時にどう見えるかも書いてあります。', items:[

/* ---------- 1. corner-shape ---------- */
WD.item({
  cls:'fe-corner', w:460, name:'corner-shape（角の形を選ぶ）', en:'corner-shape', tags:['角','ラベル'], hint:'角の形を選ぶ',
  desc:'<code>border-radius</code> で丸めた角を、<b>くぼみ・斜め・切り欠き・ふっくら</b>の形に変える。切り抜きと違い、枠の線も影も同じ形に付いてくる。まだ使えない Firefox では、ふつうの丸い角になる。',
  prompt:'香水のラベルを、四すみが内側へ丸くくぼんだ形にして。border-radius: 34px と corner-shape: scoop を使い、外の細い線と8px内側の細い線も、同じ形に。斜め（bevel、34px）・切り欠き（notch、22px）・ふっくら（squircle、72px）にも、0.6秒でなめらかに切りかえて。使えないブラウザでは、ただの丸い角でよい。',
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
    .fe-corner:has([value=round]:checked), .fe-corner [value=round] + i{ --corner:round; --size:75px; }

    .fe-corner .plate{ position:relative; height:150px; background:linear-gradient(115deg, #eef2ea, var(--paper) 45%, #c4cec2); color:var(--ink); }
    .fe-corner b{ position:absolute; left:calc(50% - 102px); top:50%; translate:0 -53%; font:400 88px/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fe-corner h5{ position:absolute; left:calc(50% + 2px); top:34px; margin:0; font:400 30px/1 "Cormorant Garamond", "Times New Roman", serif; letter-spacing:-.01em; }
    .fe-corner p{ position:absolute; left:calc(50% + 3px); bottom:33px; margin:0; font-size:12px; line-height:1.7; white-space:nowrap; }

    .fe-corner fieldset{ display:grid; grid-template-columns:repeat(5, 1fr); min-width:0; height:64px; margin:0 -8px; padding:0; border:0; }
    .fe-corner label{ position:relative; display:grid; align-content:center; justify-items:center; gap:5px; color:#a9b8ae; font-size:12px; line-height:1.3; white-space:nowrap; cursor:pointer; }
    .fe-corner input{ position:absolute; inset:6px 2px; appearance:none; margin:0; cursor:pointer; }
    .fe-corner i{ width:28px; height:20px; border:1px solid currentColor; border-radius:calc(var(--size) * .24); corner-shape:var(--corner); transition:background .2s; }
    .fe-corner label:has(:checked), .fe-corner label:hover{ color:#fff; }
    .fe-corner :checked + i{ background:#fff; }
    .fe-corner input:focus-visible{ outline:2px solid #fff; outline-offset:0; }
    @media (prefers-reduced-motion:reduce){ .fe-corner .plate, .fe-corner i{ transition:none; } }`,
  source:[['Web Platform Status（corner-shape）', 'https://webstatus.dev/features/corner-shape'], ['MDN corner-shape', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/corner-shape']], checked:SEEN,
  meta:[['使えるブラウザ', 'Chrome と Edge は2025年8月から、Safari は2026年12月から。Firefox はまだ']],
}),

/* ---------- 2. scroll-state(stuck) ---------- */
WD.item({
  cls:'fe-stuck', w:460, name:'scroll-state（くっついた時だけ変わる見出し）', en:'container scroll-state queries (stuck)', tags:['見出し','スクロール'], hint:'枠の中を送る',
  desc:'<code>position: sticky</code> の見出しが<b>上に張り付いた時だけ</b>、大きさや色を変える。流れている間は大きな題、張り付いたら細い帯になる。まだ使えない Safari と Firefox では、大きい見出しのまま残る。',
  prompt:'番組表を朝・昼・夜に分け、大きな時刻の見出しを position: sticky で上に張り付けて。張り付いている間だけ、見出しを高さ84pxから38pxの朱色の帯に、0.35秒で縮めて。JavaScript は使わず、見出しに container-type: scroll-state、中身は @container scroll-state(stuck: top) で。',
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
    .fe-stuck section:last-child{ min-height:calc(100% + 32px); }   /* 最後の見出しも、上まで来て張り付けるように */
    .fe-stuck .list:focus-visible{ outline:2px solid var(--ink); outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .fe-stuck h5 span, .fe-stuck h5 b{ transition:none; } }`,
  js:(root) => {
    // 見本のため：はじめに少しだけ送って、張り付いた時の姿を見せる
    const list = root.querySelector('.list'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => {
      if (list.scrollTop === 0) list.scrollTo({ top:118, behavior:still ? 'auto' : 'smooth' });
    }, still ? 0 : 900);
    return () => clearTimeout(timer);
  },
  source:[['MDN @container（使えるブラウザの表）', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/At-rules/@container'], ['MDN コンテナースクロール状態クエリー', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Conditional_rules/Container_scroll-state_queries']], checked:SEEN,
  meta:[['使えるブラウザ', 'Chrome と Edge だけ。張り付きの判定（stuck）は2025年2月から。Safari と Firefox はまだ']],
}),

/* ---------- 3. ::scroll-button と ::scroll-marker ---------- */
WD.item({
  cls:'fe-sky', w:460, name:'::scroll-marker（送りボタンと印を、CSSだけで付ける）', en:'CSS carousel (::scroll-button / ::scroll-marker)', tags:['カルーセル','横スクロール'], hint:'横に送る',
  desc:'横に送る一覧に、<b>前へ・次へのボタンと、いまの位置の印</b>をCSSだけで付ける。端まで来たボタンは、ひとりでに押せなくなる。まだ使えない Safari と Firefox では、指で送るふつうの横並びになる。',
  prompt:'番組4つを、星の写真と大きな題で、1つずつ横に送る一覧にして。JavaScript は使わず、前へ・次へは ::scroll-button()、下の名前は scroll-marker-group: after と ::scroll-marker で作って。いま見ている名前だけ白く。使えないブラウザでは、となりが少し見える横スクロールに。',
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
    .fe-sky ul::scroll-marker-group{ position:absolute; left:12px; bottom:0; display:flex; height:48px; }
    .fe-sky li::scroll-marker{ min-width:28px; padding:0 8px; border-top:1px solid #ffffff40; color:#a6abb5; font-size:13px; line-height:47px; text-decoration:none; transition:color .3s, border-color .3s; }
    .fe-sky li::scroll-marker:focus-visible, .fe-sky ul::scroll-button(*):focus-visible{ outline:2px solid #fff; outline-offset:-3px; }
    .fe-sky ul:focus-visible{ outline:0; }
    .fe-sky ul:focus-visible li::after{ outline:2px solid #fff; outline-offset:-3px; }

    .fe-sky li::after{ content:""; position:absolute; inset:0; background:linear-gradient(68deg, #05070b 12%, #05070bb0 34%, #05070b00 58%); }
    .fe-sky li svg{ position:absolute; right:-62px; top:-46px; width:270px; height:270px; }
    .fe-sky li svg.wide{ right:-118px; top:-122px; width:350px; height:350px; }
    .fe-sky li:has(.wide)::after{ background:radial-gradient(150px 90px at 84px 112px, #05070bd9 40%, #05070b00), linear-gradient(68deg, #05070b 12%, #05070bb0 34%, #05070b00 58%); }   /* 題の後ろの輪だけ、暗くする */
    .fe-sky h5{ position:absolute; z-index:1; left:18px; bottom:84px; margin:0; font:400 68px/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; }
    .fe-sky li p{ position:absolute; z-index:1; left:20px; bottom:58px; margin:0; font-size:13px; line-height:1.4; }

    /* 使えないブラウザ：となりを少し見せて、横に送れると分かるようにする */
    @supports not (scroll-marker-group:after){ .fe-sky ul{ scrollbar-width:auto; } .fe-sky li{ flex-basis:86%; } .fe-sky li svg{ right:-14px; } .fe-sky li svg.wide{ right:-80px; } }
    @media (prefers-reduced-motion:reduce){ .fe-sky ul{ scroll-behavior:auto; } .fe-sky li::scroll-marker{ transition:none; } }`,
  source:[['Web Platform Status（scroll markers）', 'https://webstatus.dev/features/scroll-markers'], ['MDN CSS によるカルーセルの作成', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Overflow/Carousels']], checked:SEEN,
  meta:[['使えるブラウザ', 'Chrome と Edge だけ（2025年4月から）。Safari と Firefox はまだ']],
}),

/* ---------- 4. appearance: base-select ---------- */
WD.item({
  cls:'fe-ink', w:460, name:'base-select（プルダウンの中身を着せ替える）', en:'customizable select (appearance: base-select)', tags:['プルダウン','フォーム'], hint:'「朝の藍」を押す',
  desc:'本物の <code>&lt;select&gt;</code> のまま、開いた中身を<b>色見本や写真の並び</b>に変える。上下の矢印キー・Esc・送信のしくみは、ブラウザの物がそのまま使える。まだ使えない Firefox では、ふつうのプルダウンになる。',
  prompt:'インクの色をえらぶプルダウンを作って。本物の select と ::picker(select) に appearance: base-select を付け、開いた中身は、縦長に塗った色の見本を4つ横に並べて（display:grid は、開いている時の :popover-open だけに付ける）。選んだ名前は閉じた欄（selectedcontent）に出し、下の「拝啓」の字の色も変えて。使えないブラウザでは、ふつうのプルダウンで選べるように。',
  html:`
    <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="fe-ink-edge" x="-10%" y="-5%" width="120%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03 .06" numOctaves="4" seed="9"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="fe-ink-dab" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".05 .12" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
    <label for="fe-ink-color">インクの色</label>
    <select id="fe-ink-color">
      <button><selectedcontent></selectedcontent></button>
      <option value="sumi"><i></i><span>雨の墨</span></option>
      <option value="ai" selected><i></i><span>朝の藍</span></option>
      <option value="koke"><i></i><span>庭の苔</span></option>
      <option value="budo"><i></i><span>夜の葡萄</span></option>
    </select>
    <p class="letter">拝啓</p>
    <small>万年筆インク　30 ml　2,200円</small>`,
  css:`
    .fe-ink{ --text:#23282b; color-scheme:light; padding:12px 20px; background:#f1f4f3; color:var(--text); }
    .fe-ink select{ position:relative; display:flex; align-items:center; width:100%; height:44px; padding:0; border:0; border-bottom:1px solid var(--text); border-radius:0; background:none; color:var(--text); font-size:17px; font-weight:500; text-align:left; cursor:pointer; }

    /* ここが主役：閉じた欄と、開いた中身（::picker）の両方を、自分のCSSで描く */
    @supports (appearance:base-select){
      .fe-ink select, .fe-ink ::picker(select){ appearance:base-select; }
      .fe-ink ::picker(select){ grid-template-columns:repeat(4, 1fr); gap:0 10px; width:anchor-size(width); padding:14px 0 0; border:0; background:#f1f4f3; opacity:0; transition:opacity .25s, display .25s allow-discrete, overlay .25s allow-discrete; }
      .fe-ink ::picker(select):popover-open{ display:grid; opacity:1; }   /* display は、開いている時だけ。いつも付けると、透明な中身が欄をふさぐ */
      @starting-style{ .fe-ink ::picker(select):popover-open{ opacity:0; } }
      .fe-ink ::picker-icon{ content:""; width:9px; height:9px; margin:0 4px 5px 0; border:solid var(--text); border-width:0 1px 1px 0; rotate:45deg; }
      .fe-ink option::checkmark{ display:none; }
    }

    /* インクを塗った見本。上は濃く、下へ行くほどかすれる */
    .fe-ink option{ display:grid; gap:0; min-height:0; padding:0 0 8px; background:none; color:var(--text); font-size:13px; font-weight:500; line-height:28px; letter-spacing:-.04em; text-align:center; white-space:nowrap; cursor:pointer; }
    .fe-ink option i{ display:block; height:106px; background:linear-gradient(176deg, var(--ink) 8%, color-mix(in oklab, var(--ink) 74%, #f1f4f3) 46%, color-mix(in oklab, var(--ink) 38%, #f1f4f3) 92%, color-mix(in oklab, var(--ink) 80%, #f1f4f3)); clip-path:inset(0); filter:url(#fe-ink-edge); transform-origin:bottom; transition:scale .35s cubic-bezier(.2,.7,.1,1); }
    .fe-ink option:is(:hover, :focus-visible) i{ scale:1 1.06; }
    .fe-ink option:checked{ box-shadow:inset 0 -1px var(--text); font-weight:700; }
    .fe-ink option:focus-visible{ outline:0; }
    .fe-ink option:focus-visible span{ outline:2px solid var(--text); outline-offset:-1px; }   /* 枠は、名前の所だけに出す */
    .fe-ink selectedcontent{ display:flex; flex:1; align-items:center; gap:14px; }
    .fe-ink selectedcontent i{ width:46px; height:15px; background:linear-gradient(94deg, var(--ink) 30%, color-mix(in oklab, var(--ink) 45%, #f1f4f3)); filter:url(#fe-ink-dab); }

    .fe-ink [value=sumi], .fe-ink:has([value=sumi]:checked){ --ink:#2b2f36; }
    .fe-ink [value=ai], .fe-ink:has([value=ai]:checked){ --ink:#123f73; }
    .fe-ink [value=koke], .fe-ink:has([value=koke]:checked){ --ink:#3d5423; }
    .fe-ink [value=budo], .fe-ink:has([value=budo]:checked){ --ink:#5a1f4c; }

    .fe-ink label{ display:block; font-size:12px; line-height:1.5; }
    .fe-ink .letter{ margin:14px 0 -4px; padding-bottom:10px; background:linear-gradient(100deg, var(--ink), color-mix(in oklab, var(--ink) 62%, #f1f4f3) 42%, var(--ink) 70%); background-clip:text; -webkit-background-clip:text; color:var(--ink); -webkit-text-fill-color:transparent; font:600 88px/1.05 "Klee One", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; }
    .fe-ink small{ font-size:12px; }
    .fe-ink select:focus-visible{ outline:2px solid var(--text); outline-offset:0; }
    @media (prefers-reduced-motion:reduce){ .fe-ink option i, .fe-ink ::picker(select){ transition:none; } }`,
  source:[['Web Platform Status（customizable select）', 'https://webstatus.dev/features/customizable-select'], ['MDN カスタマイズ可能な select 要素', 'https://developer.mozilla.org/ja/docs/Learn_web_development/Extensions/Forms/Customizable_select']], checked:SEEN,
  meta:[['使えるブラウザ', 'Chrome と Edge は2025年4月から、Safari は2026年9月から。Firefox はまだ']],
}),

/* ---------- 5. ::highlight() ---------- */
WD.item({
  cls:'fe-find', w:520, name:'::highlight()（見つかった言葉に、色を付ける）', en:'CSS Custom Highlight API', tags:['ページ内検索','目印'], hint:'次を押す、書きかえる',
  desc:'探した言葉の場所だけに、<b>文章のHTMLを書きかえずに色を付ける</b>。前は、言葉を1つずつタグで囲み直す必要があった。説明書・議事録・台本など、長い文の中を探す画面に。付けられるのは、色・地の色・下線など。',
  prompt:'縦書きの台本に、言葉を探す欄を付けて。見つかった所は全部黄色に、いま見ている1か所だけ墨色の地に白い字にして、「1/5」と件数も出して。「次」「前」で、その場所まで横に送って。文のHTMLは書きかえず、CSS Custom Highlight API（CSS.highlights と ::highlight()）で色を付けて。',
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
    .fe-find h5{ margin:0; padding-left:12px; font:400 36px/1.55 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; }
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
      count.textContent = hits.length ? `${at + 1}/${hits.length}` : input.value.trim() ? 'なし' : '';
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
  prompt:'演奏会の告知に、細い線を放射状に並べた輪を作って。24・72・180本のどれでも1周に等しく並び、1.2秒で、真下から時計回りに1本ずつのびるように。向きと遅れは sibling-index() ÷ sibling-count() から、CSSだけで決めて。線の長さは78pxに、sin() の波で1周に3回、22pxずつ足し引きし、色も同じ波で桃色から金色に。',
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
    .fe-string li{ --part:calc(sibling-index() / sibling-count()); --turn:calc(180deg + 360deg * var(--part)); rotate:var(--turn); }
    .fe-string li::before{ animation:fe-string-draw .9s cubic-bezier(.2,.7,.1,1) backwards; animation-delay:calc(1.2s * var(--part)); }
    @keyframes fe-string-draw{ from{ transform:scaleY(0); opacity:0; } }

    /* 線の長さと色も、向き（--turn）から。sin() で、1周に3回の波を付ける */
    .fe-string li{ --wave:sin(3 * var(--turn)); position:absolute; left:50%; bottom:50%; width:1px; height:calc(104px + 22px * var(--wave)); transform-origin:50% 100%; }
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

WD.add('css', { title:'知っていると、頼み方が変わるCSS', note:'名前を知っているだけで、AIへの頼み方が短くなるCSSです。見本を触ると、書いた1行が何をしているかが分かります。', items:[

/* ---------- 7. light-dark() ---------- */
WD.item({
  cls:'fe-lamp', w:460, name:'light-dark()（明るい画面と暗い画面の色を、1行で書く）', en:'light-dark()', tags:['ダークモード','配色'], hint:'画面の色を選ぶ',
  desc:'明るい時の色と暗い時の色を、<b><code>light-dark(明, 暗)</code> の1行に並べて書く</b>。端末の設定（ダークモード）に合わせて、どちらかが選ばれる。同じ指定を <code>@media</code> で2回書かずに済む。',
  prompt:'読書室のトップを、明るい画面と暗い画面の両方で作って。壁・窓からさす光・文字の色を、全部 light-dark(明るい時の色, 暗い時の色) の1行で書いて、color-scheme: light dark で端末の設定に合わせて。昼は壁に日ざし、夜は壁に月の光がさして見える色に。「明るい・暗い・端末に合わせる」を、本人が選べるボタンも付けて。',
  html:`
    <!-- 絵：壁にさす窓の光。自分のサイトでは、ここを写真（img）に替えてもよい -->
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <filter id="fe-lamp-blur" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="fe-lamp-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .2 0"/></filter>
      <linearGradient id="fe-lamp-fade" x2="1" y2="1"><stop stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
      <symbol id="fe-lamp-room" viewBox="0 0 300 230" preserveAspectRatio="xMidYMid slice">
        <g filter="url(#fe-lamp-blur)" transform="matrix(1 .3 -.16 1 62 -34)"><path d="M8 0h48v74H8zM62 0h48v74H62zM116 0h48v74h-48zM8 80h48v92H8zM62 80h48v92H62zM116 80h48v92h-48z"/></g>
        <path fill="url(#fe-lamp-fade)" d="M0 0h300v230H0z"/><path filter="url(#fe-lamp-grain)" d="M0 0h300v230H0z"/>
      </symbol>
    </svg>
    <article>
      <svg aria-hidden="true"><use href="#fe-lamp-room"/></svg>
      <h5>昼と夜</h5>
      <p>読書室　9:00 – 23:00</p>
    </article>
    <fieldset aria-label="画面の色">
      <label><input type="radio" name="fe-lamp" value="light"><span>明るい</span></label>
      <label><input type="radio" name="fe-lamp" value="half" checked><span>半分ずつ</span></label>
      <label><input type="radio" name="fe-lamp" value="dark"><span>暗い</span></label>
      <label><input type="radio" name="fe-lamp" value="auto"><span>端末に合わせる</span></label>
    </fieldset>`,
  css:`
    /* ここが主役：左が明るい時、右が暗い時の色。書くのは1回だけ */
    .fe-lamp article{ background:light-dark(#bdb5a4, #10161d); color:light-dark(#1f211d, #e3e8ea); }
    .fe-lamp article svg{ fill:light-dark(#fdf3da, #4a6782); }   /* 窓からさす光 */

    /* どちらの色にするか。自分のサイトでは、:root に color-scheme: light dark と書くだけで、端末に合う */
    .fe-lamp article{ color-scheme:light; }
    .fe-lamp article.night{ color-scheme:dark; clip-path:inset(0 0 0 50%); transition:clip-path .8s cubic-bezier(.65,0,.35,1); }
    .fe-lamp:has([value=light]:checked) .night{ clip-path:inset(0 0 0 100%); }
    .fe-lamp:has([value=dark]:checked) .night{ clip-path:inset(0); }
    .fe-lamp:has([value=auto]:checked) article{ color-scheme:light dark; clip-path:inset(0); }

    .fe-lamp article{ position:absolute; inset:0 0 46px; overflow:hidden; }
    .fe-lamp article svg{ position:absolute; inset:0; width:100%; height:100%; }
    .fe-lamp h5{ position:absolute; left:50%; top:34px; translate:-50% 0; margin:0; font:400 82px/1.1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.05em; white-space:nowrap; }
    .fe-lamp p{ position:absolute; left:0; right:0; bottom:14px; margin:0; font-size:13px; text-align:center; }

    .fe-lamp fieldset{ position:absolute; inset:auto 0 0; display:grid; grid-template-columns:1fr 1.2fr 1fr 1.8fr; height:46px; min-width:0; margin:0; padding:0 6px; border:0; background:#1d2024; color:#c9ced1; }
    .fe-lamp label{ position:relative; display:grid; place-items:center; font-size:13px; cursor:pointer; }
    .fe-lamp input{ position:absolute; inset:0; appearance:none; margin:0; cursor:pointer; }
    .fe-lamp label span{ border-bottom:1px solid #0000; line-height:1.7; }
    .fe-lamp :checked + span{ border-color:currentColor; color:#fff; font-weight:700; }
    .fe-lamp input:focus-visible{ outline:2px solid #fff; outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fe-lamp article.night{ transition:none; } }`,
  js:(root) => {
    // 見本のため：同じ中身をもう1枚重ね、右の半分だけを「暗い時」にして見くらべる
    const day = root.querySelector('article'), night = day.cloneNode(true);
    night.className = 'night';
    night.setAttribute('aria-hidden', 'true');
    day.after(night);
  },
  source:[['Web Platform Status（light-dark）', 'https://webstatus.dev/features/light-dark'], ['MDN light-dark()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/color_value/light-dark']], checked:SEEN,
  meta:[['使えるブラウザ', '2024年5月から、主なブラウザの全部で使える']],
}),

/* ---------- 8. :has() で数える ---------- */
WD.item({
  cls:'fe-count', w:460, name:'件数で、並び方が変わる（:has() で数える）', en:'quantity queries with :has()', tags:['写真の一覧','並び'], hint:'枚数を選ぶ',
  desc:'写真が<b>1枚なら大きく、2枚なら半分ずつ、5枚なら1枚を大きく残りを小さく</b>。何枚あるかをCSSが数えて、並べ方を変える。投稿によって枚数が違うお知らせや日記に。クラスを付け分ける手間がいらない。',
  prompt:'写真の投稿欄を、枚数で並べ方が変わるように作って。1枚なら全面、2枚なら半分ずつ、3枚なら左に大きく1枚と右に2枚、4枚なら2列2段、5枚なら左に大きく1枚と右に2列2段。クラスは付けず、ul:has(> li:nth-child(5):last-child) のように、:has() で枚数を数えて。すき間は2px、0.6秒でふわっと替えて。',
  html:`
    <!-- 絵：海の写真の代わり。自分のサイトでは、li の中を写真（img）に替える -->
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <filter id="fe-count-wave" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".012 .15" numOctaves="3" seed="11"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .88  3.2 0 0 0 -1.55"/><feComposite in2="SourceGraphic" operator="in"/></filter>
      <linearGradient id="fe-count-path"><stop offset=".12" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#fff"/><stop offset=".88" stop-color="#fff" stop-opacity=".12"/></linearGradient>
      <symbol id="fe-count-sea" viewBox="0 0 300 100" preserveAspectRatio="none"><path fill="url(#fe-count-path)" filter="url(#fe-count-wave)" d="M0 0h300v100H0z"/></symbol>
    </svg>
    <ul>
      <li style="--top:#2b3854; --mid:#b98a86; --glow:#ffd9a4; --near:#4a5166; --deep:#141c2c; --line:56%; --sun:62%"><h5>北の海で</h5><svg aria-hidden="true"><use href="#fe-count-sea"/></svg><time>17:48</time></li>
      <li style="--top:#7d95a1; --mid:#bccbcc; --glow:#f2efe2; --near:#7f9aa0; --deep:#2d4a54; --line:44%; --sun:30%"><svg aria-hidden="true"><use href="#fe-count-sea"/></svg><time>6:12</time></li>
      <li style="--top:#0b1220; --mid:#22324a; --glow:#93a8bd; --near:#1c2a3d; --deep:#060a12; --line:62%; --sun:48%"><svg aria-hidden="true"><use href="#fe-count-sea"/></svg><time>21:30</time></li>
      <li style="--top:#4d7f98; --mid:#a5c8cf; --glow:#e8f0ea; --near:#3f8a90; --deep:#0f4450; --line:36%; --sun:70%"><svg aria-hidden="true"><use href="#fe-count-sea"/></svg><time>11:05</time></li>
      <li style="--top:#4a4a5e; --mid:#d08c6c; --glow:#ffc48a; --near:#7a5a58; --deep:#221a26; --line:66%; --sun:36%"><svg aria-hidden="true"><use href="#fe-count-sea"/></svg><time>18:20</time></li>
    </ul>
    <fieldset aria-label="枚数">
      <label><input type="radio" name="fe-count" value="1"><span>1枚</span></label>
      <label><input type="radio" name="fe-count" value="2"><span>2枚</span></label>
      <label><input type="radio" name="fe-count" value="3"><span>3枚</span></label>
      <label><input type="radio" name="fe-count" value="4"><span>4枚</span></label>
      <label><input type="radio" name="fe-count" value="5" checked><span>5枚</span></label>
    </fieldset>`,
  css:`
    .fe-count{ display:grid; grid-template-rows:minmax(0, 1fr) 48px; background:#f3f5f5; color:#182227; }
    .fe-count ul{ display:grid; gap:2px; margin:0; padding:0; list-style:none; }

    /* ここが主役：「最後の1枚が、何番目か」で、枚数が分かる */
    .fe-count ul:has(> li:nth-child(2):last-child){ grid-template-columns:1fr 1fr; }
    .fe-count ul:has(> li:nth-child(3):last-child){ grid-template:1fr 1fr / 2fr 1fr; }
    .fe-count ul:has(> li:nth-child(4):last-child){ grid-template:1fr 1fr / 1fr 1fr; }
    .fe-count ul:has(> li:nth-child(5):last-child){ grid-template:1fr 1fr / 2fr 1fr 1fr; }
    .fe-count ul:has(> li:nth-child(6)){ grid-template-columns:repeat(3, 1fr); }   /* 6枚以上は、3列でくり返す */
    .fe-count ul:has(> li:is(:nth-child(3), :nth-child(5)):last-child) li:first-child{ grid-row:span 2; }

    /* 海の写真に見える絵：空・水平線の光・海を重ねる */
    .fe-count li{
      position:relative; isolation:isolate; overflow:hidden;
      background:radial-gradient(70% 26% at var(--sun) var(--line), var(--glow), #0000), linear-gradient(var(--top), var(--mid) calc(var(--line) - 4%), var(--glow) var(--line), var(--near) var(--line), var(--deep)) var(--deep);
      animation:fe-count-in .6s cubic-bezier(.2,.7,.1,1) backwards;
    }
    .fe-count li svg{ position:absolute; left:calc(var(--sun) - 100%); top:var(--line); width:200%; height:calc(100% - var(--line)); opacity:.6; mix-blend-mode:screen; }
    .fe-count li::after{ content:""; position:absolute; inset:auto 0 0; height:48px; background:linear-gradient(#0000, #000a); }
    .fe-count time{ position:absolute; z-index:1; left:9px; bottom:6px; color:#fff; font-size:12px; line-height:1.4; font-variant-numeric:tabular-nums; }
    @keyframes fe-count-in{ from{ opacity:0; scale:1.04; } }

    .fe-count li:first-child::before{ content:""; position:absolute; z-index:1; inset:0 0 auto; height:66px; background:linear-gradient(#141c2ca6, #141c2c00); }
    .fe-count h5{ position:absolute; z-index:1; left:14px; top:12px; margin:0; color:#fff; font-size:19px; font-weight:700; line-height:1.2; letter-spacing:.02em; }
    .fe-count fieldset{ display:grid; grid-template-columns:repeat(5, 1fr); align-items:center; min-width:0; margin:0; padding:0 4px; border:0; }
    .fe-count label{ position:relative; display:grid; place-items:center; height:44px; font-size:13px; font-variant-numeric:tabular-nums; cursor:pointer; }
    .fe-count input{ position:absolute; inset:0; appearance:none; margin:0; cursor:pointer; }
    .fe-count label span{ border-bottom:1px solid #0000; line-height:1.7; }
    .fe-count :checked + span{ border-color:currentColor; font-weight:700; }
    .fe-count input:focus-visible{ outline:2px solid #182227; outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fe-count li{ animation:none; } }`,
  js:(root) => {
    // 見本のため：写真を、選んだ枚数だけ入れる。並べ方は、CSSが枚数を数えて決める
    const list = root.querySelector('ul'), photos = [...list.children];
    root.addEventListener('change', (e) => list.replaceChildren(...photos.slice(0, +e.target.value)));
  },
  source:[['Web Platform Status（:has）', 'https://webstatus.dev/features/has'], ['MDN :has()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Selectors/:has']], checked:SEEN,
  meta:[['使えるブラウザ', '2023年12月から、主なブラウザの全部で使える']],
}),

/* ---------- 9. details name ---------- */
WD.item({
  cls:'fe-ask', w:460, name:'1つだけ開く、よくある質問（details の name）', en:'exclusive accordion (details name)', tags:['よくある質問','開閉'], hint:'別の質問を押す',
  desc:'<code>&lt;details&gt;</code> に<b>同じ <code>name</code> を付けると、1つ開いた時に、ほかがひとりでに閉じる</b>。JavaScript は要らず、キーボードでも開ける。見くらべたい内容なら、name を付けずに、いくつも開けるようにする。',
  prompt:'建築事務所の「よくある質問」を3つ、details と summary で作って。同じ name を付けて、1つ開いたら前のが閉じるように。閉じた質問は16px、開いた質問は枠の幅の9%ほど（大きくても36px）の太い字に、0.4秒で大きくして、答えの高さも同じ速さで。箱や影は使わず、細い線だけで区切って。はじめは1つ目を開けて。',
  html:`
    <details name="fe-ask" open><summary>相談だけでもいい？</summary><p>はい。最初の1時間は無料です。図面も、決まった予算も、まだ要りません。</p></details>
    <details name="fe-ask"><summary>何か月かかる？</summary><p>家1軒なら、最初の相談から住みはじめるまで、およそ18か月です。</p></details>
    <details name="fe-ask"><summary>遠くても頼める？</summary><p>船か電車で行ける所なら、どこへでも。はじめの1回は、こちらが伺います。</p></details>`,
  css:`
    .fe-ask{ --ink:#2b1610; interpolate-size:allow-keywords; padding:8px 20px 0; background:#d8a189; color:var(--ink); }

    /* ここが主役は HTML：3つの details に、同じ name を付ける。CSSは、開いた時の見た目だけ */
    .fe-ask details + details{ border-top:1px solid #2b161066; }
    .fe-ask summary{ position:relative; display:flex; align-items:center; min-height:48px; margin:0 -8px; padding:0 30px 0 8px; font:500 16px/1.2 "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; letter-spacing:-.01em; list-style:none; cursor:pointer; transition:font-size .4s cubic-bezier(.2,.7,.1,1); }
    .fe-ask summary::-webkit-details-marker{ display:none; }
    .fe-ask [open] > summary{ font-size:min(8.8cqi, 36px); font-weight:900; letter-spacing:-.04em; }

    /* 右の細い十字。開くと、たての線が寝て横線になる */
    .fe-ask summary::before, .fe-ask summary::after{ content:""; position:absolute; right:8px; top:50%; width:15px; height:1px; background:var(--ink); transition:rotate .4s cubic-bezier(.2,.7,.1,1); }
    .fe-ask summary::after{ rotate:90deg; }
    .fe-ask [open] > summary::after{ rotate:180deg; }

    .fe-ask p{ max-width:30em; margin:0; padding:0 0 16px; font-size:13px; line-height:1.75; word-break:auto-phrase; }
    .fe-ask ::details-content{ height:0; overflow:clip; transition:height .4s cubic-bezier(.2,.7,.1,1), content-visibility .4s allow-discrete; }
    .fe-ask [open]::details-content{ height:auto; }
    .fe-ask summary:focus-visible{ outline:2px solid var(--ink); outline-offset:-2px; }
    @media (prefers-reduced-motion:reduce){ .fe-ask summary, .fe-ask summary::before, .fe-ask summary::after, .fe-ask ::details-content{ transition:none; } }`,
  source:[['Web Platform Status（details name）', 'https://webstatus.dev/features/details-name'], ['MDN details 要素', 'https://developer.mozilla.org/ja/docs/Web/HTML/Reference/Elements/details']], checked:SEEN,
  meta:[['使えるブラウザ', '2024年9月に、主なブラウザの全部がそろった。古いブラウザでは、いくつも開けるだけ']],
}),

/* ---------- 10. scrollbar-color ---------- */
WD.item({
  cls:'fe-bar', w:460, name:'scrollbar-color（スクロールバーを、店の色にする）', en:'scrollbar-color / scrollbar-gutter', tags:['スクロール','配色'], hint:'「ふつう」を押す',
  desc:'枠の中を送る帯を、<b>つまみと溝の2色で、店の色にそろえる</b>。<code>scrollbar-gutter: stable</code> も足すと、帯が出たり消えたりしても、中身の幅が動かない。スマホのように、帯が浮いて出る画面では、場所は取らない。',
  prompt:'織物工房の糸見本の一覧で、枠の中のスクロールバーを、つまみを麦わら色 #d9bf82、溝を濃い紺 #101d2a にして。scrollbar-color で書いて。「青だけ」でしぼって帯が消えた時も、右の番号の位置が動かないように、scrollbar-gutter: stable で帯の場所をいつも空けておいて。',
  html:`
    <ul tabindex="0" aria-label="糸見本">
      <li class="blue" style="--c:#16283c">夜の海<span>101</span></li>
      <li class="blue" style="--c:#21415a">雨雲<span>104</span></li>
      <li class="blue" style="--c:#325e74">深い井戸<span>108</span></li>
      <li style="--c:#3b6a6a">古い瓦<span>212</span></li>
      <li style="--c:#466b57">松の葉<span>215</span></li>
      <li style="--c:#566a3e">苔<span>219</span></li>
      <li style="--c:#6f6a37">枯れ草<span>303</span></li>
      <li style="--c:#7d6330">麦わら<span>307</span></li>
      <li style="--c:#7a4d2c">土かべ<span>311</span></li>
      <li style="--c:#6a3a2c">柿しぶ<span>316</span></li>
    </ul>
    <!-- 見本のため：上の一覧の帯を、大きくかいた図。帯が見えないスマホでも、色と場所がくらべられる。自分のサイトには要らない -->
    <figure>
      <figcaption>パソコンの帯の図<small></small></figcaption>
      <div class="bar"><i></i></div>
      <p class="thumb"><b>つまみ</b><span></span></p>
      <p class="track"><b></b><span></span></p>
    </figure>
    <fieldset aria-label="糸の数"><label><input type="radio" name="fe-bar-n" value="all" checked><span>全部</span></label><label><input type="radio" name="fe-bar-n" value="blue"><span>青だけ</span></label></fieldset>
    <fieldset aria-label="スクロールバー"><label><input type="radio" name="fe-bar-c" value="shop" checked><span>店の色</span></label><label><input type="radio" name="fe-bar-c" value="plain"><span>ふつう</span></label></fieldset>`,
  css:`
    .fe-bar{ --thumb:#d9bf82; --track:#101d2a; color-scheme:light; display:grid; grid-template:minmax(0, 1fr) 46px / minmax(0, 1fr) clamp(136px, 45%, 200px); background:var(--track); color:#fff; }

    /* ここが主役：つまみの色、溝の色の順。2行目は、帯の場所をいつも空けておく */
    .fe-bar ul{ scrollbar-color:var(--thumb) var(--track); scrollbar-gutter:stable; }
    /* 比べるため：何も書かない時 */
    .fe-bar:has([value=plain]:checked) ul{ scrollbar-color:auto; scrollbar-gutter:auto; }

    .fe-bar ul{ margin:0; padding:0; overflow-y:auto; list-style:none; }
    .fe-bar:has([value=blue]:checked) li:not(.blue){ display:none; }

    /* 糸を並べて織ったような、細かいたて線とよこ線 */
    .fe-bar li{ display:flex; justify-content:space-between; align-items:end; height:58px; padding:0 12px 9px 18px; font-size:20px; font-weight:500; line-height:1; letter-spacing:-.02em; white-space:nowrap; background:repeating-linear-gradient(90deg, #0003 0 1px, #0000 1px 3px), repeating-linear-gradient(#ffffff14 0 1px, #0000 1px 3px), linear-gradient(100deg, #ffffff1c, #0000 40%, #0003), var(--c); }
    .fe-bar li span{ font-size:13px; letter-spacing:0; font-variant-numeric:tabular-nums; }

    /* 帯の拡大図：--at は送った割合、--long はつまみの長さ（どちらも 0〜1。下の JavaScript が測る） */
    .fe-bar figure{ --ink:#1a2932; --wide:25%; position:relative; margin:0; overflow:hidden; background:#dde4e6; color:var(--ink); }
    .fe-bar:has([value=plain]:checked) figure{ --thumb:#8b8b8b; --track:#fcfcfc; }
    .fe-bar figcaption{ position:absolute; left:14px; top:9px; font-size:12px; font-weight:700; line-height:1.4; white-space:nowrap; }
    .fe-bar small{ display:block; font-size:12px; font-weight:400; }
    .fe-bar .bar{ position:absolute; left:14px; top:50px; bottom:0; width:var(--wide); background:var(--track); border-left:1px solid #1a293259; box-shadow:inset -1px 0 #1a293233, inset 0 1px #1a293233; transition:width .4s cubic-bezier(.65,0,.35,1); }
    .fe-bar i{ position:absolute; left:26%; right:26%; top:calc(100% * var(--at) * (1 - var(--long))); height:calc(100% * var(--long)); border-radius:99px; background:var(--thumb); }
    .fe-bar p{ position:absolute; left:calc(var(--wide) + 36px); top:calc(50px + (100% - 50px) * var(--y)); translate:0 -50%; margin:0; font-size:12px; line-height:1.4; white-space:pre; transition:left .4s cubic-bezier(.65,0,.35,1); }
    .fe-bar p b, .fe-bar p span{ display:block; }
    .fe-bar p span{ font-variant-numeric:tabular-nums; }
    .fe-bar p::before{ content:""; position:absolute; right:calc(100% + 5px); top:50%; width:16px; height:1px; background:var(--ink); }   /* 引き出し線 */
    .fe-bar .thumb{ --y:calc(var(--at) * (1 - var(--long)) + var(--long) / 2); }
    .fe-bar .track{ --y:var(--free); }
    .fe-bar .fit i, .fe-bar .fit .thumb{ display:none; }                              /* 送る物が無い時は、つまみが消える */
    .fe-bar:has([value=plain]:checked) .fit{ --wide:0%; }

    .fe-bar fieldset{ display:flex; min-width:0; margin:0; padding:0 6px; border:0; }
    .fe-bar fieldset + fieldset{ justify-content:end; padding:0 4px 0 0; }
    .fe-bar label{ position:relative; display:grid; place-items:center; min-width:52px; padding:0 6px; color:#c3cbd1; font-size:13px; white-space:nowrap; cursor:pointer; }
    .fe-bar input{ position:absolute; inset:0; appearance:none; margin:0; cursor:pointer; }
    .fe-bar label span{ border-bottom:1px solid #0000; line-height:1.7; }
    .fe-bar :checked + span{ border-color:var(--thumb); color:var(--thumb); font-weight:700; }
    .fe-bar :is(input, ul):focus-visible{ outline:2px solid #fff; outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fe-bar .bar, .fe-bar p{ transition:none; } }`,
  js:(root) => {
    const list = root.querySelector('ul'), sheet = root.querySelector('figure'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const put = (at, text) => { sheet.querySelector(at).textContent = text; };
    const real = list.offsetWidth - list.clientWidth;   // この端末の帯の幅。0なら、浮いて出る帯

    // 見本のため：いま送った所と、つまみの長さを測って、拡大図に写す
    const draw = () => {
      const shop = root.querySelector('[value=shop]').checked, long = Math.min(1, list.clientHeight / list.scrollHeight), fit = long > .99;
      const at = fit ? 0 : list.scrollTop / (list.scrollHeight - list.clientHeight), top = at * (1 - long);
      const free = fit ? .5 : at < .5 ? (top + long + 1) / 2 : top / 2;   // 溝の名前は、つまみの無い広い方に置く
      Object.entries({ '--at':at, '--long':long, '--free':free }).forEach(([k, v]) => sheet.style.setProperty(k, v));
      sheet.classList.toggle('fit', fit);
      put('small', real ? `実物は幅${real}px` : fit ? 'ここでは動かない' : '実物は浮いて出る');   // 帯の幅が0の端末では、番号も動かない
      put('.thumb span', shop ? '#d9bf82' : '端末の灰色');
      put('.track b', fit ? (shop ? '場所は残る' : '場所も消える') : '溝');
      put('.track span', fit ? (shop ? '番号は\n動かない' : '番号が右へ動く') : shop ? '#101d2a' : '端末の白');
    };
    list.addEventListener('scroll', draw);
    root.addEventListener('change', draw);
    const watch = new ResizeObserver(draw);
    watch.observe(list);

    // はじめに2段だけ送って、帯が動く所を見せる
    const timer = setTimeout(() => { if (list.scrollTop === 0) list.scrollTo({ top:116, behavior:still ? 'auto' : 'smooth' }); }, still ? 0 : 700);
    return () => { clearTimeout(timer); watch.disconnect(); };
  },
  source:[['Web Platform Status（scrollbar-color）', 'https://webstatus.dev/features/scrollbar-color'], ['MDN scrollbar-gutter', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/scrollbar-gutter']], checked:SEEN,
  meta:[['使えるブラウザ', '色は2025年12月に、場所を空ける指定は2024年12月に、主なブラウザの全部がそろった']],
}),

/* ---------- 11. @media print ---------- */
WD.item({
  cls:'fe-print', w:460, name:'@media print（印刷すると、紙向きに変わる）', en:'print stylesheet (@media print)', tags:['印刷','案内ページ'], hint:'「紙」を押す',
  desc:'印刷する時だけ効くCSSで、<b>写真・ボタン・お知らせの帯を消し、白い紙に黒い字で、要る事だけを出す</b>。紙では押せないリンクは、住所を字で書き出す。道順・レシピ・申込書のページに。写したコードは、本当に印刷しても同じ形になる。',
  prompt:'蒸留所の「見学の道順」に、印刷用のCSSを付けて。@media print の中で、写真・予約ボタン・お知らせの帯を消し、地を白、字を黒にして、道順の字を13pxから14pxに。リンクの後ろには a::after と attr(href) で住所を字で出して。1つの手順がページの境目で切れないように、break-inside: avoid も付けて。',
  html:`
    <article>
      <p class="news">冬の限定びん、1月25日（月）から</p>
      <canvas role="img" aria-label="緑のガラスびん"></canvas>
      <h5>見学の道順</h5>
      <ol><li>沢口駅の北口を出る</li><li>川にそって12分歩く</li><li>赤い橋の手前を右へ</li></ol>
      <p class="link"><a href="https://example.com/map">くわしい地図</a></p>
      <button type="button">予約する</button>
    </article>
    <fieldset aria-label="見え方">
      <label><input type="radio" name="fe-print" value="screen" checked><span>画面</span></label>
      <label><input type="radio" name="fe-print" value="paper"><span>紙</span></label>
    </fieldset>`,
  css:`
    .fe-print{ background:#99a6ac; color:#14211d; }
    .fe-print article{ position:relative; height:calc(100% - 46px); overflow:hidden; }
    .fe-print .news{ position:relative; z-index:1; margin:0; padding:0 18px; background:#14211d; color:#e9efec; font-size:12px; line-height:26px; }
    .fe-print canvas{ position:absolute; right:-12px; top:26px; width:300px; height:158px; mask-image:linear-gradient(90deg, #0000, #000 45%); }
    .fe-print h5{ position:relative; margin:8px 0 6px 17px; font:900 31px/1.1 "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; letter-spacing:-.05em; }
    .fe-print ol{ position:relative; margin:0; padding:0 0 0 36px; font-size:13px; line-height:1.5; }
    .fe-print .link{ position:absolute; left:18px; bottom:5px; margin:0; font-size:13px; }
    .fe-print a{ display:inline-block; color:inherit; line-height:44px; text-underline-offset:4px; }
    .fe-print article button{ position:absolute; left:108px; bottom:5px; min-height:44px; padding:0 12px; border:solid transparent; border-width:6px 0; border-radius:2px / 8px; background:#14211d padding-box; color:#fff; font-size:13px; font-weight:700; cursor:pointer; }

    /* ここが主役：印刷する時だけ効く。消す物・黒い字・リンクの住所 */
    @media print{
      .fe-print{ height:auto; max-width:none; overflow:visible; background:#fff; }
      .fe-print article{ height:auto; color:#000; }
      .fe-print :is(.news, canvas, article button, fieldset){ display:none; }
      .fe-print h5{ margin:0 0 2px 17px; font-size:30px; }
      .fe-print ol{ font-size:14px; }
      .fe-print li{ break-inside:avoid; }
      .fe-print .link{ position:static; margin:4px 0 0 18px; }
      .fe-print a{ line-height:1.9; text-decoration:none; }
      .fe-print a::after{ content:"　" attr(href); }
    }

    /* 見本のため：「紙」を押した時の、机と紙 */
    .fe-print.paper{ height:230px; overflow:hidden; background:linear-gradient(120deg, #7d888d, #59646a); }
    .fe-print.paper article{ height:176px; margin:8px auto 0; width:min(86%, 340px); padding:12px 0 0; background:#fdfdfc; box-shadow:0 14px 26px -8px #0007; animation:fe-print-out .6s cubic-bezier(.2,.7,.1,1); }
    .fe-print.paper fieldset{ display:flex; }
    @keyframes fe-print-out{ from{ transform:translateY(-184px); } }

    .fe-print fieldset{ position:absolute; inset:auto 0 0; display:flex; height:46px; min-width:0; margin:0; padding:0 8px; border:0; background:#eef1f1; }
    .fe-print label{ position:relative; display:grid; place-items:center; min-width:56px; font-size:13px; cursor:pointer; }
    .fe-print input{ position:absolute; inset:0; appearance:none; margin:0; cursor:pointer; }
    .fe-print label span{ border-bottom:1px solid #0000; line-height:1.7; }
    .fe-print :checked + span{ border-color:currentColor; font-weight:700; }
    .fe-print :is(input, a, button):focus-visible{ outline:2px solid #14211d; outline-offset:-3px; }
    .fe-print button:focus-visible{ outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .fe-print.paper article{ animation:none; } }`,
  js:(root) => {
    // 見本のため：「紙」の間だけ、上の印刷用のCSSを画面にも効かせる
    const rules = [...document.styleSheets].filter((s) => s.ownerNode?.tagName === 'STYLE').flatMap((s) => [...s.cssRules])
      .filter((r) => r.media && r.cssText.includes('.fe-print') && /^(print|all)$/.test(r.media.mediaText));
    const show = (paper) => {
      root.classList.toggle('paper', paper);
      rules.forEach((r) => { r.media.mediaText = paper ? 'all' : 'print'; });
      root.querySelector(paper ? '[value=paper]' : '[value=screen]').checked = true;
    };
    const back = () => show(false);
    root.addEventListener('change', (e) => show(e.target.value === 'paper'));
    root.querySelector('a').addEventListener('click', (e) => e.preventDefault());   // 見本なので、開かない
    addEventListener('beforeprint', back);

    // 絵：緑のガラスびん。自分のサイトでは、canvas を写真（img）に替える
    const canvas = root.querySelector('canvas'), W = 600, H = 316, pen = canvas.getContext('2d');
    canvas.width = W; canvas.height = H;
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const ease = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const bump = (x, at, w) => Math.exp(-(((x - at) / w) ** 2));
    const radius = (y) => y < 24 ? 0 : y < 34 ? 17 : y < 100 ? 13 + ease(66, 100, y) * 5 : 18 + 42 * ease(98, 156, y) ** .8 - 9 * ease(272, 294, y) ** 2;   // びんの輪かく
    const image = pen.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      const light = bump(x, 330, 250) * bump(y, 120, 170);   // 後ろの壁に当たる光
      let c = mix(mix([112, 126, 133], [198, 207, 209], light), mix([92, 104, 110], [168, 178, 180], bump(x, 330, 190)), ease(262, 274, y));
      c = mix(c, [44, 84, 60], bump(x, 372, 92) * bump(y, 290, 11) * .62);                 // 床に落ちた、緑の影
      c = mix(c, [150, 206, 134], bump(x, 352, 44) * bump(y, 289, 4) * .7);                // その中を通る光
      c = mix(c, [18, 28, 26], bump(x, 466, 62) * bump(y, 295, 6) * .85);                  // びんのすぐ下の影
      const r = radius(y), n = (x - 470) / r, e = Math.abs(n), round = Math.sqrt(1 - Math.min(1, e) ** 2) * 7;   // round＝手前ほど下がる、筒の丸み
      if (r && e < 1 && y < 288 + round){
        const Y = y - round, body = ease(104, 170, y);
        let g = mix([52, 112, 66], [5, 20, 14], e ** 2.6);
        g = mix(g, [168, 214, 132], bump(n, -.36, .3) * (.18 + .6 * body) * (1 - ease(262, 280, Y) * .8));   // 向こうから通る光
        g = mix(g, [8, 30, 20], bump(n, .2, .3) * .5 * body + ease(276, 284, Y) * .55);                        // 中の濃い所と、厚い底
        g = mix(g, [186, 226, 160], bump(Y, 280, 2.2) * bump(n, -.3, .5) * .8);                                // 底のふちの光
        g = mix(g, [226, 240, 232], bump(n, .66, .07) * .8 * (1 - ease(258, 282, Y)) + bump(n, -.86, .04) * .35);   // 窓の映りこみ
        let paper = mix([236, 235, 224], [70, 78, 74], e ** 2.4 * .8 + ease(-.1, 1, n) * .28);                // ラベルの紙と、細い字の線
        paper = mix(paper, [28, 40, 34], bump(Y, 207, 1.3) * ease(.44, .4, e) * .8 + bump(Y, 226, .9) * ease(.27, .23, e) * .7);
        g = mix(g, paper, ease(183, 185, Y) * ease(251, 249, Y));
        g = mix(g, mix(mix([24, 26, 25], [128, 124, 114], bump(n, .5, .22) + bump(n, -.6, .16) * .5), [8, 10, 10], bump(Y, 27, 1.6) * .7), ease(61, 59, Y));   // 封
        c = mix(c, g, Math.min((1 - e) * r * .9, (288 + round - y) / 2));
      }
      const k = (y * W + x) * 4, grain = (Math.random() - .5) * 7;
      for (let i = 0; i < 3; i++) image.data[k + i] = c[i] + grain;
      image.data[k + 3] = 255;
    }
    pen.putImageData(image, 0, 0);
    return () => { removeEventListener('beforeprint', back); back(); };
  },
  source:[['MDN 印刷', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Media_queries/Printing'], ['MDN break-inside', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/break-inside']], checked:SEEN,
}),

/* ---------- 12. border-image ---------- */
WD.item({
  cls:'fe-frame', w:460, name:'border-image（ふち飾りを、1枚の絵から作る）', en:'border-image', tags:['枠','飾り'], hint:'幅を動かす',
  desc:'正方形の飾り絵を1枚用意すると、CSSが<b>四すみ・辺・真ん中の9つに切り分けて、枠にはる</b>。箱がどんな大きさでも、すみの形は変わらず、辺の模様だけが数を増やす。真ん中の絵は、<code>fill</code> と書いた時だけ出る。賞状やメニューの枠に。',
  prompt:'蔵書票の枠を、細い線の唐草の絵1枚（120×120pxのSVG）から作って。border: 38px solid transparent と border-image: url(…) 40 round で、四すみはのばさず、辺の波の模様だけをくり返して。幅は200pxから枠いっぱいまで、つまみで変えて。同じ絵を、背景としてのばした時とも見くらべられるように。',
  html:`
    <article><h5>Ex Libris</h5><p>みぎわ文庫　第284冊</p></article>
    <form>
      <label class="wide">幅<input type="range" min="0" max="100" value="100"></label>
      <label class="way"><input type="checkbox" checked><span>すみを守る</span></label>
    </form>`,
  css:`
    @property --fe-frame-w{ syntax:"<number>"; inherits:true; initial-value:100; }   /* 幅のつまみの値。0〜100 */
    .fe-frame{
      --ink:#17324a;
      --art:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' width='120' height='120' fill='none' stroke='%2317324a' stroke-width='.8'%3E%3Cg id='c'%3E%3Cpath d='M2.5 40V2.5H40M11.5 40V32C5 31 5 23 11.5 22.500C11.500 15 15 11.500 22.500 11.500C23 5 31 5 32 11.500H40'/%3E%3Cpath d='M15 40C15 25 25 15 40 15M18.500 38C19 30 22 24 27 26.500C31.500 29 28.500 34.500 25 33C22.500 31.800 23.500 29 25.500 29.800M38 18.500C30 19 24 22 26.500 27C29 31.500 34.500 28.500 33 25C31.800 22.500 29 23.500 29.800 25.500'/%3E%3Cpath d='M15.800 33C12.500 32 11.800 29.500 12.500 27M17.500 28C14 26.500 13.500 24 14.500 21.500M20.500 23.500C17.500 21.500 17.300 18.500 18 17.500M33 15.800C32 12.500 29.500 11.800 27 12.500M28 17.500C26.500 14 24 13.500 21.500 14.500M23.500 20.500C21.500 17.500 18.500 17.300 17.500 18' stroke-width='.6'/%3E%3Cpath d='M5 5L20 20M5 8.500L14 17.500M8.500 5L17.500 14M5 12L10 17M12 5L17 10' stroke-width='.4'/%3E%3C/g%3E%3Cuse xlink:href='%23c' transform='matrix(-1 0 0 1 120 0)'/%3E%3Cuse xlink:href='%23c' transform='matrix(1 0 0 -1 0 120)'/%3E%3Cuse xlink:href='%23c' transform='matrix(-1 0 0 -1 120 120)'/%3E%3Cpath d='M40 2.500H80M40 11.500H80M40 117.500H80M40 108.500H80M2.500 40V80M11.500 40V80M117.500 40V80M108.500 40V80M40 15H80M40 105H80M15 40V80M105 40V80'/%3E%3Cpath d='M40 7q5-4 10 0t10 0 10 0 10 0M40 7q5 4 10 0t10 0 10 0 10 0M40 113q5-4 10 0t10 0 10 0 10 0M40 113q5 4 10 0t10 0 10 0 10 0M7 40q-4 5 0 10t0 10 0 10 0 10M7 40q4 5 0 10t0 10 0 10 0 10M113 40q-4 5 0 10t0 10 0 10 0 10M113 40q4 5 0 10t0 10 0 10 0 10' stroke-width='.6'/%3E%3C/svg%3E");
    }

    /* ここが主役：絵のはしから 40 の所で切り分け、すみはそのまま、辺はくり返す（round） */
    .fe-frame article{ border:38px solid transparent; border-image:var(--art) 40 round; }
    /* 比べるため：同じ絵を、背景としてのばす */
    .fe-frame:has([type=checkbox]:not(:checked)) article{ border-image:none; background:var(--art) border-box 0 0 / 100% 100% no-repeat; }

    .fe-frame{ background:#ccd8de; color:var(--ink); }
    .fe-frame article{ display:grid; align-content:center; justify-items:center; width:calc(200px + (100% - 228px) * var(--fe-frame-w) / 100); height:162px; margin:12px auto 0; white-space:nowrap; }
    .fe-frame h5{ margin:0; font:italic 400 calc(28px + 10px * var(--fe-frame-w) / 100)/1.1 "Playfair Display", "Times New Roman", serif; letter-spacing:-.03em; }
    .fe-frame p{ margin:6px 0 0; font-size:12px; line-height:1.4; }

    /* 見本のため：はじめに1回だけ、せまい幅から広げて見せる */
    .fe-frame{ animation:fe-frame-open 1.4s .4s cubic-bezier(.65,0,.35,1) backwards; }
    @keyframes fe-frame-open{ from{ --fe-frame-w:0; } }
    @media (prefers-reduced-motion:reduce){ .fe-frame{ animation:none; } }

    .fe-frame form{ position:absolute; inset:auto 0 0; display:flex; align-items:center; gap:14px; height:46px; margin:0; padding:0 14px 0 18px; font-size:13px; }
    .fe-frame .wide{ display:flex; flex:1; align-items:center; gap:12px; min-width:0; }
    /* つまみは、枠と同じ --fe-frame-w の所に、背景としてかく。だから、はじめの動きにも付いていく */
    .fe-frame [type=range]{ flex:1; min-width:0; height:44px; margin:0; appearance:none; background:linear-gradient(var(--ink) 0 0) calc(1% * var(--fe-frame-w)) 50% / 9px 24px no-repeat, linear-gradient(var(--ink) 0 0) center / 100% 1px no-repeat; cursor:pointer; }
    .fe-frame [type=range]::-webkit-slider-thumb{ appearance:none; width:9px; height:24px; background:none; }
    .fe-frame [type=range]::-moz-range-thumb{ width:9px; height:24px; border:0; background:none; }
    .fe-frame .way{ position:relative; display:flex; align-items:center; height:44px; white-space:nowrap; cursor:pointer; }
    .fe-frame [type=checkbox]{ appearance:none; width:14px; height:14px; margin:0 8px 0 0; border:1px solid var(--ink); background:linear-gradient(var(--ink) 0 0) center / 0 0 no-repeat; cursor:pointer; }
    .fe-frame [type=checkbox]:checked{ background-size:8px 8px; }
    .fe-frame input:focus-visible{ outline:2px solid var(--ink); outline-offset:3px; }
    .fe-frame [type=range]:focus-visible{ outline-offset:-2px; }`,
  js:(root) => {
    root.querySelector('[type=range]').addEventListener('input', (e) => {
      root.style.animation = 'none';
      root.style.setProperty('--fe-frame-w', e.target.value);
    });
  },
  source:[['Web Platform Status（border-image）', 'https://webstatus.dev/features/border-image'], ['MDN border-image', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/border-image']], checked:SEEN,
  meta:[['使えるブラウザ', '2017年2月から、主なブラウザの全部で使える']],
}),
] });
})();
