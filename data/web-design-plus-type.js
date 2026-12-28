/* Webデザイン・アニメーション辞典 — あとから足した項目：文字・スクロール（data/web-design-core.js の型で書く） */
(function(){
const SEEN = '2026年12月28日';   // 出典を確かめた日

/* ==================== テキストエフェクト ==================== */
WD.add('text', { title:'見出しと強調の字を作りこむ', note:'看板・チラシ・ポスター・本で見る字の見せ方を、画像にしないで文字のまま作ります。文字のままなので、検索にも読み上げにも伝わり、あとから文も直せます。', items:[

/* ---------- 1. 太さが波打つ文字 ---------- */
WD.item({
  cls:'wd-noren', name:'太さが波打つ文字（可変フォント）', en:'variable font weight animation', tags:['可変フォント','看板'], hint:'切り方を選ぶ',
  desc:'文字の<b>太さが、細い所から太い所までなめらかに変わる</b>。1つのファイルに全部の太さが入った「可変フォント」を使う。形は変えずに、店名やロゴへ表情を付けたい時に。',
  prompt:'うどん屋の店名「うどん」を1文字ずつ span に分けて、可変フォント（M PLUS 1 の 100..900）の font-weight を、細い100台から900まで3秒で往復させて。1文字ごとに0.9秒ずらして、波が通るように見せて。動きを減らす設定では止めて。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=M+PLUS+1:wght@100..900&display=swap&text=%E3%81%86%E3%81%A9%E3%82%93%E5%A4%AA%E3%81%84%E3%80%81%E7%B4%B0%E3%81%9D%E3%82%8C%E3%81%8C%E3%80%82">`,
  html:`
    <h5 class="cloth" aria-label="うどん"><span style="--i:0">う</span><span style="--i:1">ど</span><span style="--i:2">ん</span></h5>
    <p aria-label="太い、細い、それがいい。"></p>
    <fieldset>
      <legend>麺の切り方</legend>
      <label><input type="radio" name="wd-noren" value="hand" checked><span>手で切る</span></label>
      <label><input type="radio" name="wd-noren" value="machine"><span>機械で切る</span></label>
    </fieldset>`,
  css:`
    @property --wd-noren-swing{ syntax:"<number>"; inherits:true; initial-value:390; }
    .wd-noren{ --indigo:#13264d; --lamp:#ffc545; --beat:3s; background:var(--lamp); color:var(--indigo); font-family:"M PLUS 1", "Hiragino Sans", "Noto Sans JP", sans-serif; }

    /* ここが主役：太さ（font-weight）を、500 を真ん中に、細い方と太い方へ往復させる */
    .wd-noren :is(h5, p) span{ animation:wd-noren-weight var(--beat) ease-in-out calc(var(--i) * -.9s) infinite alternate; }
    @keyframes wd-noren-weight{
      from{ font-weight:calc(500 - var(--wd-noren-swing)); }
      to{ font-weight:calc(500 + var(--wd-noren-swing)); }
    }
    .wd-noren, .wd-noren p{ --wd-noren-swing:390; transition:--wd-noren-swing .5s; }
    .wd-noren.machine{ --wd-noren-swing:0; }   /* ふれ幅を0にすると、太さがそろう */

    /* のれん（棒・布・棒に掛ける輪） */
    .wd-noren .cloth{ position:relative; display:grid; grid-template-columns:repeat(3, 1fr); gap:4px; width:min(90%, 380px); height:138px; margin:0 auto; padding-top:18px; }
    .wd-noren .cloth::before{ content:""; position:absolute; left:-20%; right:-20%; top:8px; height:7px; background:#6b3a12; }
    .wd-noren .cloth::after{ content:""; position:absolute; left:0; right:0; top:4px; height:32px; background:linear-gradient(var(--indigo) 0 0) 0 100% / 100% 18px no-repeat, repeating-linear-gradient(90deg, var(--indigo) 0 calc(100% / 17), #0000 0 calc(200% / 17)); }
    .wd-noren .cloth span{ display:grid; place-items:center; padding-top:8px; background:var(--indigo); color:#fff; font-size:76px; line-height:1; }

    .wd-noren p{ --wd-noren-swing:260; display:flex; justify-content:center; margin:6px 0 4px; font-size:20px; line-height:1.4; }
    .wd-noren.machine p{ --wd-noren-swing:0; }
    .wd-noren fieldset{ display:flex; justify-content:center; gap:10px; margin:0; padding:0; border:0; }
    .wd-noren legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .wd-noren label{ position:relative; cursor:pointer; }
    .wd-noren input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .wd-noren label span{ display:grid; place-items:center; width:104px; height:44px; border:2px solid var(--indigo); font-size:14px; font-weight:700; }
    .wd-noren input:checked + span{ background:var(--indigo); color:#fff; }
    .wd-noren input:focus-visible + span{ outline:3px solid #fff; outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){
      .wd-noren :is(h5, p) span{ animation-play-state:paused; }
      .wd-noren, .wd-noren p{ transition:none; }
    }`,
  js:(root) => {
    // 下の1行も、1文字ずつに分ける
    const line = root.querySelector('p');
    [...line.getAttribute('aria-label')].forEach((ch, i) => {
      const s = document.createElement('span');
      s.textContent = ch;
      s.style.setProperty('--i', i * .4);
      line.append(s);
    });
    root.addEventListener('change', (e) => root.classList.toggle('machine', e.target.value === 'machine'));
  },
  source:[['Google Fonts（M PLUS 1）', 'https://fonts.google.com/specimen/M+PLUS+1'], ['MDN 可変フォントガイド', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Fonts/Variable_fonts']], checked:SEEN,
}),

/* ---------- 2. 帯が通った後に文字が出る ---------- */
WD.item({
  cls:'wd-obi', name:'帯が通った後に文字が出る', en:'block reveal text', tags:['見出し','切りかえ'], hint:'季節を押す',
  desc:'色の帯が左から右へ走り、<b>通りすぎた後に文字が残る</b>。1行ずつ少し遅らせると、読む順も伝わる。展覧会や設計事務所の見出し、次の題への切りかえに。長い本文には向かない。',
  prompt:'美術館の企画展の題を、色の帯が通って現れるようにして。行ごとに朱色の帯が左から0.35秒で伸び、文字を出してから右へ0.35秒で抜ける。次の行は0.1秒遅らせて。下の「冬・春・夏」を押すと、同じ動きで題と会期が替わるようにして。',
  html:`
    <article class="on">
      <h5><span>石のなか</span><span>の風</span></h5>
      <p><span>1月9日（土）から</span><span>3月14日（日）まで</span></p>
      <svg viewBox="0 0 130 160" aria-hidden="true"><path class="stand" d="M8 124h104v36H8z"/><path class="stand side" d="M112 124l12-8v44h-12z"/><path fill-rule="evenodd" d="M22 124C10 84 24 24 62 10c34-12 54 16 52 56-1 22-5 42-8 58zM56 90c13 5 28-7 30-26 2-18-10-26-23-17-14 10-20 37-7 43z"/><path class="side" d="M62 10c34-12 54 16 52 56-1 22-5 42-8 58H88c10-34 20-104-26-114z"/></svg>
    </article>
    <article>
      <h5><span>まがる紙</span><span>の家</span></h5>
      <p><span>3月27日（土）から</span><span>5月30日（日）まで</span></p>
      <svg viewBox="0 0 130 160" aria-hidden="true"><path class="stand" d="M8 124h104v36H8z"/><path class="stand side" d="M112 124l12-8v44h-12z"/><path d="M18 124V62l34-44v62z"/><path class="side" d="M52 80V18l28 40v66z"/><path d="M80 124V58l26-34v72z"/><path class="side" d="M18 124l34-44 28 44z"/></svg>
    </article>
    <article>
      <h5><span>木の耳で</span><span>聞く</span></h5>
      <p><span>6月12日（土）から</span><span>9月5日（日）まで</span></p>
      <svg viewBox="0 0 130 160" aria-hidden="true"><path class="stand" d="M8 124h104v36H8z"/><path class="stand side" d="M112 124l12-8v44h-12z"/><path d="M60 6c34 0 50 24 48 54-2 26-22 32-24 64H46c0-22-24-24-26-62C18 30 34 6 60 6z"/><path class="line" d="M38 72c-8-28 4-50 24-50s32 16 28 38c-4 18-20 20-22 44M50 70c-4-18 2-32 13-32 10 0 15 9 12 20-3 9-12 10-15 20"/></svg>
    </article>
    <nav aria-label="会期">
      <button type="button" aria-pressed="true">冬</button><button type="button" aria-pressed="false">春</button><button type="button" aria-pressed="false">夏</button>
    </nav>`,
  css:`
    .wd-obi{ --band:#e23b17; --ink:#15181a; --wall:#c8cfce; --run:.7s; background:var(--wall); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }

    /* ここが主役：帯は左から伸びて全部をかくし、右へ抜ける。文字は、帯がかくした瞬間（50%）に出す */
    .wd-obi .on span{ animation:wd-obi-text var(--run) calc(var(--n) * .1s) both; }
    .wd-obi .on span::after{ animation:wd-obi-band var(--run) calc(var(--n) * .1s) cubic-bezier(.7,0,.2,1) both; }
    @keyframes wd-obi-text{ from, 49.9%{ color:transparent; } 50%, to{ color:var(--ink); } }
    @keyframes wd-obi-band{ from{ clip-path:inset(0 100% 0 0); } 50%{ clip-path:inset(0); } to{ clip-path:inset(0 0 0 100%); } }

    .wd-obi span{ position:relative; display:block; width:max-content; }
    .wd-obi span::after{ content:""; position:absolute; inset:0 -6px; background:var(--band); clip-path:inset(0 0 0 100%); }
    .wd-obi h5 span:nth-child(1){ --n:0; } .wd-obi h5 span:nth-child(2){ --n:1; } .wd-obi p span:nth-child(1){ --n:2; } .wd-obi p span:nth-child(2){ --n:3; }

    .wd-obi article{ position:absolute; inset:0; padding:14px 18px 0; visibility:hidden; }
    .wd-obi article.on{ visibility:visible; }
    .wd-obi h5{ margin:0; font-size:42px; font-weight:900; line-height:1.18; letter-spacing:-.02em; }
    .wd-obi p{ margin:7px 0 0; font-size:14px; font-weight:700; line-height:1.45; }
    .wd-obi svg{ position:absolute; right:0; bottom:0; width:128px; fill:#8c9795; }
    .wd-obi .side{ fill:#6f7b79; } .wd-obi .stand{ fill:#f2f5f4; } .wd-obi .stand.side{ fill:#dbe1df; } .wd-obi .line{ fill:none; stroke:#5d6967; stroke-width:5; stroke-linecap:round; }
    .wd-obi .on svg{ animation:wd-obi-rise .6s .15s cubic-bezier(.2,.8,.2,1) both; }
    @keyframes wd-obi-rise{ from{ transform:translateY(100%); } }

    .wd-obi nav{ position:absolute; left:18px; bottom:12px; display:flex; }
    .wd-obi button{ width:44px; height:44px; padding:0; border:2px solid var(--ink); border-left-width:0; background:var(--wall); font-size:16px; font-weight:700; cursor:pointer; }
    .wd-obi button:first-child{ border-left-width:2px; }
    .wd-obi button[aria-pressed=true]{ background:var(--ink); color:#fff; }
    .wd-obi button:focus-visible{ position:relative; outline:3px solid var(--band); outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .wd-obi .on :is(span, svg), .wd-obi .on span::after{ animation:none; } }`,
  js:(root) => {
    const pages = [...root.querySelectorAll('article')], buttons = [...root.querySelectorAll('button')];
    buttons.forEach((b, i) => b.addEventListener('click', () => {
      buttons.forEach((x, k) => x.setAttribute('aria-pressed', String(k === i)));
      pages.forEach((p, k) => p.classList.toggle('on', k === i));
    }));
  },
}),

/* ---------- 3. 二重のふちの文字 ---------- */
WD.item({
  cls:'wd-fuchi', name:'二重のふちの文字（袋文字）', en:'double outlined text', tags:['チラシ','テロップ'], hint:'ふちを替える',
  desc:'文字のまわりに白、その外にもう1色と、<b>ふちを2本重ねる</b>。こみ入った写真の上でも字が沈まない。チラシの値段、動画のテロップ、ゲームの得点に。内側へ太らないよう、<code>paint-order</code> でふちを先に塗る。',
  prompt:'みかんの写真の上に「みかん 詰め放題」を、二重のふちの文字でのせて。字は赤、内側のふちは白、外側のふちは深緑。-webkit-text-stroke と paint-order: stroke fill を使い、外側のふちは ::before で同じ文字を後ろに重ねて。太さはCSS変数で変えられるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@800&display=swap&text=%E3%81%BF%E3%81%8B%E3%82%93%E8%A9%B0%E3%82%81%E6%94%BE%E9%A1%8C">`,
  html:`
    <svg class="pile" aria-hidden="true">
      <defs>
        <g id="wd-fuchi-m">
          <circle r="35" fill="#a84300"/><circle r="33" cy="-1" fill="#ee7d00"/><circle r="26" cx="-4" cy="-5" fill="#ff9d1c"/><ellipse cx="-14" cy="-16" rx="7" ry="5" fill="#ffd083" transform="rotate(-35 -14 -16)"/>
          <path d="M3-9l3 6 7-1-4 6 4 6-7-1-3 6-3-6-7 1 4-6-4-6 7 1z" fill="#2f6b2a"/>
        </g>
        <pattern id="wd-fuchi-p" width="64" height="92" patternUnits="userSpaceOnUse">
          <rect width="64" height="92" fill="#7c3000"/>
          <use href="#wd-fuchi-m" x="32" y="0"/><use href="#wd-fuchi-m" x="0" y="46"/><use href="#wd-fuchi-m" x="64" y="46"/><use href="#wd-fuchi-m" x="32" y="92"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#wd-fuchi-p)"/>
    </svg>
    <h5><b data-t="みかん">みかん</b><i data-t="詰め放題">詰め放題</i></h5>
    <fieldset>
      <legend>ふち</legend>
      <label><input type="radio" name="wd-fuchi" value="0"><span>なし</span></label>
      <label><input type="radio" name="wd-fuchi" value="1"><span>1本</span></label>
      <label><input type="radio" name="wd-fuchi" value="2" checked><span>2本</span></label>
    </fieldset>`,
  css:`
    .wd-fuchi{ --red:#d6000f; --white:#fff; --leaf:#0a4a26; --in:5px; --out:11px; }
    .wd-fuchi :is(b, i){ position:relative; z-index:0; display:block; width:max-content; color:var(--red); }

    /* ここが主役：ふちを先に塗り、その上に字を塗る。外側のふちは、同じ字を後ろに重ねて作る */
    .wd-fuchi :is(b, i){ -webkit-text-stroke:calc(var(--in) * 2) var(--white); paint-order:stroke fill; }
    .wd-fuchi :is(b, i)::before{ content:attr(data-t) / ""; position:absolute; z-index:-1; left:0; top:0; -webkit-text-stroke:calc(var(--out) * 2) var(--leaf); }

    .wd-fuchi.f1 :is(b, i)::before{ display:none; }
    .wd-fuchi.f0 :is(b, i){ -webkit-text-stroke-width:0; } .wd-fuchi.f0 :is(b, i)::before{ display:none; }

    .wd-fuchi .pile{ position:absolute; inset:0; width:100%; height:100%; }
    .wd-fuchi h5{ position:absolute; inset:0 10px 44px; display:grid; place-content:center; justify-items:center; margin:0; font-family:"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", "Zen Maru Gothic", sans-serif; font-weight:800; line-height:1; transform:rotate(-4deg); }
    .wd-fuchi b{ font-size:80px; font-weight:800; letter-spacing:.02em; }
    .wd-fuchi i{ margin-top:12px; font-size:48px; font-style:normal; letter-spacing:.06em; }

    .wd-fuchi fieldset{ position:absolute; inset:auto 0 0; display:flex; align-items:center; height:44px; margin:0; padding:0; border:0; background:var(--white); color:var(--leaf); font-size:15px; font-weight:700; }
    .wd-fuchi legend{ float:left; padding:0 14px; line-height:44px; }
    .wd-fuchi label{ position:relative; flex:1; cursor:pointer; }
    .wd-fuchi input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .wd-fuchi label span{ display:grid; place-items:center; height:44px; border-left:1px solid #a9c2b3; }
    .wd-fuchi input:checked + span{ background:var(--leaf); color:#fff; }
    .wd-fuchi input:focus-visible + span{ outline:3px solid var(--red); outline-offset:-5px; }`,
  js:(root) => {
    root.addEventListener('change', (e) => {
      root.classList.remove('f0', 'f1', 'f2');
      root.classList.add('f' + e.target.value);
    });
  },
  source:[['MDN paint-order', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/paint-order'], ['Web Platform Status（paint-order）', 'https://webstatus.dev/features/paint-order']], checked:SEEN,
  meta:[['使えるブラウザ', '文字のふちを先に塗る指定は、2024年3月から、主なブラウザの全部で使える']],
}),

/* ---------- 4. 版ずれの文字 ---------- */
WD.item({
  cls:'wd-zure', name:'版ずれの文字（2色刷りのずれ）', en:'misregistration print effect', tags:['レトロ','印刷物'], hint:'つまみを動かす',
  desc:'色の面と線を別々に重ね、<b>わざと数ミリずらす</b>。2色で刷った古い印刷物のような、手ざわりのある見出しになる。レコード店、催しのちらし、雑貨の紙袋に。ずれは字の太さの半分くらいまでなら読める。',
  prompt:'中古レコード市のちらしの見出しを、2色刷りの版ずれ風にして。1枚目の版は朱色で塗った字、2枚目の版は紺緑の線だけの字を同じ位置に重ね、mix-blend-mode: multiply で色が混ざるように。朱色の版だけ右下へ5pxずらし、ずれの量をつまみで0〜10pxに変えられるようにして。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@900&display=swap&text=%E3%83%AC%E3%82%B3%E3%83%BC%E3%83%89%E5%A4%A7%E6%94%BE%E5%87%BA">`,
  html:`
    <div class="paper">
      <div class="plate color" aria-hidden="true"><i class="disc"></i><b>レコード</b><b>大放出</b></div>
      <div class="plate line"><i class="disc"></i><h5><b>レコード</b><b>大放出</b></h5><p>2月11日（木・祝）</p></div>
    </div>
    <label><span>版のずれ</span><input type="range" min="0" max="10" step="1" value="5"><output>5px</output></label>`,
  css:`
    .wd-zure{ --vermilion:#ff5a36; --teal:#0b5560; --paper:#eef3f2; --gap:5px; background:var(--paper); color:var(--teal); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }

    /* ここが主役：同じ物を2枚重ね、色の版だけをずらす。multiply で、重なった所の色が混ざる */
    .wd-zure .plate{ position:absolute; inset:0; mix-blend-mode:multiply; }
    .wd-zure .color{ color:var(--vermilion); transform:translate(var(--gap), calc(var(--gap) * .7)); animation:wd-zure-print .7s .3s cubic-bezier(.3,1.4,.5,1) backwards; }
    .wd-zure .line b{ -webkit-text-fill-color:transparent; -webkit-text-stroke:2px var(--teal); }
    @keyframes wd-zure-print{ from{ transform:none; } }

    .wd-zure .paper{ position:absolute; inset:0 0 48px; overflow:hidden; isolation:isolate; background:var(--paper); }
    .wd-zure b{ position:relative; display:block; font-size:58px; font-weight:900; line-height:1.08; letter-spacing:-.02em; }
    .wd-zure h5{ margin:0; }
    .wd-zure .plate{ padding:14px 16px; }
    .wd-zure p{ position:absolute; left:18px; bottom:10px; margin:0; font-size:16px; font-weight:700; line-height:1.5; }

    /* レコード：色の版は面、線の版は溝 */
    .wd-zure .disc{ position:absolute; right:-26px; bottom:-18px; width:128px; height:128px; border-radius:50%; }
    .wd-zure .color .disc{ background:radial-gradient(circle, transparent 0 4px, currentColor 5px 22px, transparent 23px); }
    .wd-zure .line .disc{ background:repeating-radial-gradient(circle, var(--teal) 0 5px, #4d878f 6px 7px); -webkit-mask:radial-gradient(circle, transparent 0 23px, #000 24px); mask:radial-gradient(circle, transparent 0 23px, #000 24px); }

    .wd-zure label{ position:absolute; inset:auto 0 0; display:flex; align-items:center; gap:10px; height:48px; padding:0 16px; border-top:2px solid var(--teal); font-size:14px; font-weight:700; }
    .wd-zure input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--vermilion); cursor:pointer; }
    .wd-zure output{ width:36px; text-align:right; font-variant-numeric:tabular-nums; }
    .wd-zure input:focus-visible{ outline:3px solid var(--vermilion); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .wd-zure .color{ animation:none; } }`,
  js:(root) => {
    const range = root.querySelector('input'), out = root.querySelector('output');
    range.addEventListener('input', () => {
      root.style.setProperty('--gap', range.value + 'px');
      out.textContent = range.value + 'px';
    });
  },
  source:[['MDN mix-blend-mode', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/mix-blend-mode']], checked:SEEN,
}),

/* ---------- 5. 圏点 ---------- */
WD.item({
  cls:'wd-boten', name:'圏点（字のわきの点で強める）', en:'text-emphasis', tags:['小説','縦書き'], hint:'点の形を選ぶ',
  desc:'強めたい字の1つずつに、<b>小さな点を打つ</b>。太字や色を使わずに、静かに「ここ」と伝えられる。小説、説明書、法律の文に。点の分だけ行間が要るので、<code>line-height</code> は1.8以上に。',
  prompt:'推理小説の試し読みを縦書きにして、「内側から」と「濡れていた」にだけ圏点を付けて。CSSの text-emphasis を使い、形はゴマ（filled sesame）、色は黄色。読む順に、1字ずつ0.15秒おきに点が灯るようにして。行間は1.8に。',
  html:`
    <i class="window" aria-hidden="true"></i>
    <p>窓は閉まって<br>いた。鍵も、<br><em>内側から</em>。<br>なのに床は、<br><em>濡れていた</em>。</p>
    <fieldset>
      <legend>点の形</legend>
      <label><input type="radio" name="wd-boten" value="filled sesame" checked aria-label="ゴマ"><span>﹅</span></label>
      <label><input type="radio" name="wd-boten" value="filled dot" aria-label="点"><span>•</span></label>
      <label><input type="radio" name="wd-boten" value="open circle" aria-label="白丸"><span>○</span></label>
      <label><input type="radio" name="wd-boten" value="filled triangle" aria-label="三角"><span>▲</span></label>
    </fieldset>`,
  css:`
    .wd-boten{ --night:#17242a; --text:#e6ecea; --light:#f6c945; background:var(--night); color:var(--text); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }

    /* ここが主役：em の1字ずつに点を打つ。形と色を続けて書く */
    .wd-boten em{ font-style:normal; text-emphasis:var(--mark, filled sesame) var(--light); }
    /* 点だけを、あとから灯す */
    .wd-boten em span{ animation:wd-boten-lit .3s calc(.5s + var(--i) * .15s) backwards; }
    @keyframes wd-boten-lit{ from{ text-emphasis-color:transparent; } }

    .wd-boten p{ position:absolute; right:10px; top:18px; margin:0; writing-mode:vertical-rl; font-size:23px; line-height:1.8; white-space:nowrap; }
    /* 明かりのついた窓と、濡れた床への映りこみ */
    .wd-boten .window{ position:absolute; left:16px; top:26px; width:max(48px, 35cqi - 54px); height:74px; background:linear-gradient(var(--night) 0 0) 50% / 4px 100% no-repeat, linear-gradient(var(--night) 0 0) 0 40% / 100% 4px no-repeat, var(--light); }
    .wd-boten .window::after{ content:""; position:absolute; inset:calc(100% + 14px) -4px auto; height:46px; background:repeating-linear-gradient(var(--light) 0 3px, transparent 3px 9px); -webkit-mask:linear-gradient(rgb(0 0 0 / .6), transparent); mask:linear-gradient(rgb(0 0 0 / .6), transparent); }

    .wd-boten fieldset{ position:absolute; inset:auto 0 0; display:flex; height:46px; margin:0; padding:0 0 0 14px; border:0; border-top:1px solid #4d6169; font-size:14px; line-height:46px; }
    .wd-boten legend{ float:left; padding:0 12px 0 0; }
    .wd-boten label{ position:relative; flex:1; }
    .wd-boten input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .wd-boten label span{ display:grid; place-items:center; height:45px; color:var(--light); font-size:18px; }
    .wd-boten input:checked + span{ background:var(--light); color:var(--night); }
    .wd-boten input:focus-visible + span{ outline:3px solid var(--text); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .wd-boten em span{ animation:none; } }`,
  js:(root) => {
    // 点を1つずつ灯すために、em の中を1字ずつに分ける
    let i = 0;
    root.querySelectorAll('em').forEach((em) => {
      em.innerHTML = [...em.textContent].map((ch) => `<span style="--i:${i++}">${ch}</span>`).join('');
    });
    root.addEventListener('change', (e) => root.style.setProperty('--mark', e.target.value));
  },
  source:[['MDN text-emphasis', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/text-emphasis'], ['Web Platform Status（text-emphasis）', 'https://webstatus.dev/features/text-emphasis']], checked:SEEN,
  meta:[['使えるブラウザ', '2022年3月から、主なブラウザの全部で使える']],
}),

/* ---------- 6. 幅いっぱいに大きさが合う見出し ---------- */
WD.item({
  cls:'wd-fit', name:'幅いっぱいに大きさが合う見出し', en:'fit text to container width', tags:['ポスター','JS'], hint:'紙の幅を変える',
  desc:'字数の違う行を、<b>どれも同じ幅にぴったりそろえる</b>。短い行ほど字が大きくなり、木の活字を組んだポスターのような力強さが出る。幅が変わっても計算し直す。題や日付など、短い行だけに。',
  prompt:'町の丸太早切り大会のポスターで、「丸太早切り」「町民大会」「2月20日（土）朝9時」の3行を、どれも紙の幅いっぱいになる大きさにして。1行ずつ字の幅を測って font-size を計算し、ResizeObserver で紙の幅が変わるたびに合わせ直して。行間は詰めて。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@900&display=swap&text=%E4%B8%B8%E5%A4%AA%E6%97%A9%E5%88%87%E3%82%8A%E7%94%BA%E6%B0%91%E5%A4%A7%E4%BC%9A2%E6%9C%880%E6%97%A5%EF%BC%88%E5%9C%9F%EF%BC%89%E6%9C%9D9%E6%99%82">`,
  html:`
    <div class="paper">
      <h5><span>丸太早切り</span><span>町民大会</span><span>2月20日（土）朝9時</span></h5>
    </div>
    <label><span>紙の幅</span><input type="range" min="50" max="100" value="100"></label>`,
  css:`
    .wd-fit{ --paper:#9ccf7a; --ink:#141a10; --board:#6a4527; background:repeating-linear-gradient(transparent 0 44px, #57361c 45px 46px) var(--board); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }
    .wd-fit h5 span{ display:block; width:max-content; white-space:nowrap; font-weight:900; line-height:1.06; }

    .wd-fit .paper{ width:calc((100% - 28px) * var(--w, 1)); max-width:calc(272px * var(--w, 1)); margin:10px auto 0; padding:8px 10px 6px; background:var(--paper); box-shadow:0 3px 0 rgb(0 0 0 / .3); }
    .wd-fit .paper{ animation:wd-fit-open 1.1s .3s cubic-bezier(.3,0,.1,1) backwards; }
    @keyframes wd-fit-open{ from{ width:120px; } }
    .wd-fit h5{ margin:0; border-top:4px solid var(--ink); }
    .wd-fit h5::after{ content:""; display:block; height:11px; background:linear-gradient(var(--ink) 0 0) 0 0 / 100% 5px no-repeat, conic-gradient(from -45deg at bottom, var(--ink) 90deg, #0000 0) 50% 100% / 12px 6px repeat-x; }   /* のこぎりの刃 */
    .wd-fit label{ position:absolute; inset:auto 0 0; display:flex; align-items:center; gap:12px; height:44px; padding:0 16px; color:#fff; font-size:14px; font-weight:700; }
    .wd-fit input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--paper); cursor:pointer; }
    .wd-fit input:focus-visible{ outline:3px solid #fff; outline-offset:-6px; }
    @media (prefers-reduced-motion:reduce){ .wd-fit .paper{ animation:none; } }`,
  js:(root) => {
    const box = root.querySelector('h5'), range = root.querySelector('input');

    // ここが主役：いまの大きさでの字の幅を測り、枠の幅との比を掛ける
    const fit = () => [...box.children].forEach((line) => {
      const size = parseFloat(getComputedStyle(line).fontSize);
      line.style.fontSize = size * box.clientWidth / line.getBoundingClientRect().width + 'px';
    });

    // 幅が変わるたびに、合わせ直す（字の大きさで枠の高さも変わるので、次のコマまで待つ）
    const watch = new ResizeObserver(() => requestAnimationFrame(fit));
    watch.observe(box);
    document.fonts.ready.then(fit);          // 書体が届いたら、もう一度
    range.addEventListener('input', () => root.style.setProperty('--w', range.value / 100));
    return () => watch.disconnect();
  },
  source:[['MDN text-fit', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-fit'], ['Web Platform Status（text-fit）', 'https://webstatus.dev/features/text-fit']], checked:SEEN,
  meta:[['CSSだけの書き方', '<code>text-fit: grow per-line-all</code>。2026年12月の時点では Chrome と Edge だけで使える']],
}),
] });
})();
