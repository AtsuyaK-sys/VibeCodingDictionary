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
      <h5><span>石の</span><span>なかの風</span></h5>
      <p><span>1月9日（土）から</span><span>3月14日（日）まで</span></p>
      <svg viewBox="0 0 130 160" aria-hidden="true"><path class="stand" d="M8 124h104v36H8z"/><path class="stand side" d="M112 124l12-8v44h-12z"/><path fill-rule="evenodd" d="M22 124C10 84 24 24 62 10c34-12 54 16 52 56-1 22-5 42-8 58zM56 90c13 5 28-7 30-26 2-18-10-26-23-17-14 10-20 37-7 43z"/><path class="side" d="M62 10c34-12 54 16 52 56-1 22-5 42-8 58H88c10-34 20-104-26-114z"/></svg>
    </article>
    <article>
      <h5><span>まがる</span><span>紙の家</span></h5>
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

    /* 替わる時：前の題は、帯がかくすまで残しておく */
    .wd-obi .off{ animation:wd-obi-off .7s both; }
    .wd-obi .off span{ animation:wd-obi-gone var(--run) calc(var(--n) * .1s) both; }
    .wd-obi .off span::after{ animation:wd-obi-band var(--run) calc(var(--n) * .1s) cubic-bezier(.7,0,.2,1) both; }
    .wd-obi .off svg{ animation:wd-obi-sink .3s cubic-bezier(.6,0,.9,.5) both; }
    @keyframes wd-obi-off{ from{ visibility:visible; } to{ visibility:hidden; } }
    @keyframes wd-obi-gone{ from, 49.9%{ color:var(--ink); } 50%, to{ color:transparent; } }
    @keyframes wd-obi-sink{ to{ transform:translateY(100%); } }

    .wd-obi span{ position:relative; display:block; width:max-content; }
    .wd-obi span::after{ content:""; position:absolute; inset:0 -6px; background:var(--band); clip-path:inset(0 0 0 100%); }
    .wd-obi h5 span:nth-child(1){ --n:0; } .wd-obi h5 span:nth-child(2){ --n:1; } .wd-obi p span:nth-child(1){ --n:2; } .wd-obi p span:nth-child(2){ --n:3; }

    .wd-obi article{ position:absolute; inset:0; padding:14px 18px 0; visibility:hidden; }
    .wd-obi article.on{ visibility:visible; }
    .wd-obi h5{ margin:0; font-size:42px; font-weight:900; line-height:1.18; letter-spacing:-.02em; }
    .wd-obi p{ margin:7px 0 0; font-size:14px; font-weight:700; line-height:1.45; }
    .wd-obi svg{ position:absolute; right:0; bottom:0; width:128px; fill:#8c9795; }
    .wd-obi .side{ fill:#6f7b79; } .wd-obi .stand{ fill:#f2f5f4; } .wd-obi .stand.side{ fill:#dbe1df; } .wd-obi .line{ fill:none; stroke:#5d6967; stroke-width:5; stroke-linecap:round; }
    .wd-obi .on svg{ animation:wd-obi-rise .6s .3s cubic-bezier(.2,.8,.2,1) both; }
    @keyframes wd-obi-rise{ from{ transform:translateY(100%); } }

    .wd-obi nav{ position:absolute; left:18px; bottom:12px; display:flex; }
    .wd-obi button{ width:44px; height:44px; padding:0; border:2px solid var(--ink); border-left-width:0; background:var(--wall); font-size:16px; font-weight:700; cursor:pointer; }
    .wd-obi button:first-child{ border-left-width:2px; }
    .wd-obi button[aria-pressed=true]{ background:var(--ink); color:#fff; }
    .wd-obi button:focus-visible{ position:relative; outline:3px solid var(--ink); outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .wd-obi :is(article, span, svg), .wd-obi span::after{ animation:none !important; } }`,
  js:(root) => {
    const pages = [...root.querySelectorAll('article')], buttons = [...root.querySelectorAll('button')];
    buttons.forEach((b, i) => b.addEventListener('click', () => {
      if (pages[i].classList.contains('on')) return;
      buttons.forEach((x, k) => x.setAttribute('aria-pressed', String(k === i)));
      // 動いている途中で次を押された時は、出かけの題を残さない
      const settled = (p) => p.classList.contains('on') && p.getAnimations({ subtree:true }).every((a) => a.playState === 'finished');
      const next = pages.map((p, k) => k === i ? 'on' : p.className === 'on' ? (settled(p) ? 'off' : '') : p.className);
      pages.forEach((p, k) => { p.className = next[k]; });
    }));
  },
}),

/* ---------- 3. 二重のふちの文字 ---------- */
WD.item({
  cls:'wd-fuchi', name:'二重のふちの文字（袋文字）', en:'double outlined text', tags:['チラシ','テロップ'], hint:'ふちを替える',
  desc:'文字のまわりに白、その外にもう1色と、<b>ふちを2本重ねる</b>。こみ入った写真の上でも字が沈まない。チラシの値段、動画のテロップ、ゲームの得点に。内側へ太らないよう、<code>paint-order</code> でふちを先に塗る。',
  prompt:'みかんの写真の上に「みかん 詰め放題」を、丸みのある太い書体の、二重のふちの文字でのせて。字は赤、内側のふちは白、外側のふちは深緑。-webkit-text-stroke と paint-order: stroke fill を使い、外側のふちは ::before で同じ文字を後ろに重ねて。太さはCSS変数で変えられるように。',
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
    .wd-fuchi input:focus-visible + span{ outline:3px solid var(--red); outline-offset:-5px; }
    .wd-fuchi input:checked:focus-visible + span{ outline-color:#fff; }`,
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
  desc:'色の面と線を別々に重ね、<b>わざと少しずらす</b>。2色で刷った古い印刷物のような、手ざわりのある見出しになる。レコード店、催しのちらし、雑貨の紙袋に。大きくずらすほど読みにくくなる。',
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
    .wd-zure .disc{ position:absolute; left:max(196px, 100% - 102px); bottom:-18px; width:128px; height:128px; border-radius:50%; }
    .wd-zure .color .disc{ background:radial-gradient(circle, transparent 0 4px, currentColor 5px 22px, transparent 23px); }
    .wd-zure .line .disc{ background:repeating-radial-gradient(circle, var(--teal) 0 5px, #4d878f 6px 7px); -webkit-mask:radial-gradient(circle, transparent 0 23px, #000 24px); mask:radial-gradient(circle, transparent 0 23px, #000 24px); }

    .wd-zure label{ position:absolute; inset:auto 0 0; display:flex; align-items:center; gap:10px; height:48px; padding:0 16px; border-top:2px solid var(--teal); font-size:14px; font-weight:700; }
    .wd-zure input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--vermilion); cursor:pointer; }
    .wd-zure output{ width:36px; text-align:right; font-variant-numeric:tabular-nums; }
    .wd-zure input:focus-visible{ outline:3px solid var(--teal); outline-offset:0; }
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
    .wd-boten input:checked:focus-visible + span{ outline-color:var(--night); }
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
    .wd-fit h5::after{ content:""; display:block; height:11px; margin-top:4px; background:linear-gradient(var(--ink) 0 0) 0 0 / 100% 5px no-repeat, conic-gradient(from -45deg at bottom, var(--ink) 90deg, #0000 0) 50% 100% / 12px 6px repeat-x; }   /* のこぎりの刃 */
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

/* ==================== スクロール演出 ==================== */
WD.add('scroll', { title:'読む人を助ける・見せ場を作る', note:'長いページで「いまどこか」「続きがあるか」を伝える物と、スクロールそのものを楽しくする物です。見本はどれも枠の中で動き、枠の終わりまで来たら、いつものようにページが動きます。', items:[

/* ---------- 1. 目次が、いま読んでいる章を示す ---------- */
WD.item({
  cls:'wd-mokuji', h:250, name:'目次が、いま読んでいる章を示す', en:'scrollspy table of contents', tags:['目次','説明書'], hint:'中をスクロール',
  desc:'本文を読み進めると、<b>横の目次の印が、いまの章へ移る</b>。長い説明書や記事で、どこにいるかと、あとどれだけあるかが分かる。目次を押せば、その章へ飛ぶ。',
  prompt:'炊飯器のWEB説明書で、左に目次（名前・炊く・保温・手入れ）、右に本文を置いて。本文をスクロールすると、いま読んでいる章の目次だけ黒く塗り、黒い四角が0.25秒ですべって移るように。IntersectionObserver で、画面の上から40%の線を通った章を「いまの章」にして。目次を押したらその章へなめらかに移動して。',
  html:`
    <nav aria-label="目次">
      <b>炊飯器</b>
      <i class="now" aria-hidden="true"></i>
      <a href="#wd-mokuji-1" aria-current="true">名前</a><a href="#wd-mokuji-2">炊く</a><a href="#wd-mokuji-3">保温</a><a href="#wd-mokuji-4">手入れ</a>
    </nav>
    <div class="view" tabindex="0" role="region" aria-label="説明書の本文">
      <section id="wd-mokuji-1">
        <h5>各部の名前</h5>
        <svg viewBox="0 0 170 128" role="img" aria-label="炊飯器の絵。ふた、ボタン、本体"><path d="M22 60v36c0 14 10 20 24 20h48c14 0 24-6 24-20V60"/><path class="on" d="M18 60c0-26 18-36 52-36s52 10 52 36z"/><path d="M54 24c0-10 32-10 32 0"/><rect x="50" y="78" width="40" height="22" rx="4"/><path d="M58 89h10M76 89h6"/><path class="lead" d="M106 36h16M92 89h30"/><text x="126" y="41">ふた</text><text x="126" y="94">ボタン</text></svg>
        <p>ふたは、カチッと鳴るまで押す。</p>
      </section>
      <section id="wd-mokuji-2">
        <h5>炊く</h5>
        <svg viewBox="0 0 170 128" role="img" aria-label="内がまの絵。3の線まで水が入っている"><path class="fill" d="M23 62h94l-3 34c-1 12-8 18-20 18H46c-12 0-19-6-20-18z"/><path d="M12 24h116M20 24l6 72c1 12 8 18 20 18h48c12 0 19-6 20-18l6-72"/><path class="on" d="M23 62h94"/><path d="M58 46h12M58 78h12M58 94h12"/><path class="lead" d="M118 62h12"/><text x="134" y="67">3の線</text></svg>
        <p>米を3合入れたら、水は「3」の線まで。</p>
      </section>
      <section id="wd-mokuji-3">
        <h5>保温</h5>
        <svg viewBox="0 0 170 128" role="img" aria-label="操作パネルの絵。保温のランプがついている"><rect x="12" y="20" width="146" height="92" rx="10"/><rect x="28" y="34" width="70" height="38" rx="3"/><text class="time" x="63" y="62">6:30</text><circle class="dot" cx="112" cy="46" r="6"/><text x="122" y="51">保温</text><rect class="on" x="106" y="78" width="38" height="20" rx="10"/><rect x="28" y="84" width="24" height="14" rx="7"/><rect x="62" y="84" width="24" height="14" rx="7"/></svg>
        <p>炊けると、ひとりでに保温へ替わる。</p>
      </section>
      <section id="wd-mokuji-4">
        <h5>手入れ</h5>
        <svg viewBox="0 0 170 128" role="img" aria-label="内ぶたを外す絵"><path d="M22 84v16c0 10 8 14 20 14h56c12 0 20-4 20-14V84z"/><path class="on" d="M28 60c0-10 18-16 42-16s42 6 42 16-18 14-42 14-42-4-42-14z"/><path d="M60 58c0-3 4-5 10-5s10 2 10 5-4 5-10 5-10-2-10-5z"/><path class="on" d="M70 34V10M60 20l10-11 10 11"/><path class="lead" d="M113 60h12"/><text x="129" y="65">内ぶた</text></svg>
        <p>使うたびに外して、ぬるま湯で洗う。</p>
      </section>
    </div>`,
  css:`
    .wd-mokuji{ --ink:#1b1d1f; --mark:#f26a00; --side:#e3e6e8; display:grid; grid-template-columns:86px 1fr; background:#fff; color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }

    /* 目次。黒い四角（.now）を、いまの章（--i 番目）へすべらせる */
    .wd-mokuji nav{ position:relative; background:repeating-linear-gradient(transparent 0 49px, #b4bbbf 49px 50px) var(--side); }
    .wd-mokuji nav b{ display:grid; place-items:center; height:50px; font-size:15px; font-weight:900; }
    .wd-mokuji nav a{ position:relative; display:grid; align-items:center; height:50px; padding-left:16px; color:inherit; font-size:14px; font-weight:700; text-decoration:none; transition:color .2s; }
    .wd-mokuji nav a[aria-current]{ background:var(--ink); color:#fff; transition:color .2s, background 0s .25s; }
    .wd-mokuji .now{ position:absolute; left:0; right:-8px; top:50px; height:50px; background:var(--ink); clip-path:polygon(0 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 0 100%); transform:translateY(calc(var(--i, 0) * 100%)); transition:transform .25s cubic-bezier(.3,0,.1,1); }
    .wd-mokuji nav a:focus-visible, .wd-mokuji .view:focus-visible{ outline:3px solid #c94f00; outline-offset:-3px; }

    .wd-mokuji .view{ position:relative; min-width:0; overflow-y:auto; }
    .wd-mokuji section{ min-height:214px; padding:14px 14px 0 22px; }
    .wd-mokuji section:last-child{ min-height:250px; }   /* 最後の章も、上まで来られる高さに */
    .wd-mokuji h5{ margin:0; font-size:19px; font-weight:900; line-height:1.4; }
    .wd-mokuji p{ margin:4px 0 0; font-size:13px; line-height:1.6; word-break:auto-phrase; }
    .wd-mokuji svg{ display:block; width:100%; max-width:192px; fill:none; stroke:var(--ink); stroke-width:2.5; stroke-linecap:round; stroke-linejoin:round; }
    .wd-mokuji svg .on{ stroke:var(--mark); stroke-width:4; } .wd-mokuji svg .dot{ fill:var(--mark); stroke:none; } .wd-mokuji svg .fill{ fill:#ffe3cc; stroke:none; }
    .wd-mokuji svg .lead{ stroke-width:1.5; }
    .wd-mokuji svg text{ fill:var(--ink); stroke:none; font-size:14px; font-weight:700; } .wd-mokuji svg .time{ font:700 25px "JetBrains Mono", Consolas, monospace; text-anchor:middle; }
    @container (min-width:420px){
      .wd-mokuji section{ display:grid; grid-template-columns:200px 1fr; align-content:start; align-items:center; column-gap:16px; }
      .wd-mokuji h5{ grid-column:1 / -1; }
    }
    @media (prefers-reduced-motion:reduce){ .wd-mokuji .now, .wd-mokuji nav a{ transition:none; } }`,
  js:(root) => {
    const view = root.querySelector('.view'), links = [...root.querySelectorAll('nav a')], sections = [...root.querySelectorAll('section')];

    // ここが主役：上から40%の所に見えない線を引き、その線の上にある章を「いまの章」にする
    const watch = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const now = sections.indexOf(e.target);
      root.style.setProperty('--i', now);
      links.forEach((a, i) => i === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    }), { root:view, rootMargin:'-40% 0px -60% 0px' });
    sections.forEach((s) => watch.observe(s));

    // 目次を押したら、枠の中だけを動かす
    links.forEach((a, i) => a.addEventListener('click', (e) => {
      e.preventDefault();
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      view.scrollTo({ top:sections[i].offsetTop, behavior:calm ? 'auto' : 'smooth' });
    }));
    return () => watch.disconnect();
  },
  source:[['MDN 交差オブザーバー API', 'https://developer.mozilla.org/ja/docs/Web/API/Intersection_Observer_API']], checked:SEEN,
}),

/* ---------- 2. 図を固定して、横の文だけが進む ---------- */
WD.item({
  cls:'wd-kasa', h:250, name:'図を固定して、横の文だけが進む', en:'sticky scrollytelling', tags:['position: sticky','物語'], hint:'中をスクロール',
  desc:'図は画面に<b>とどまり、横の文だけが流れる</b>。文が真ん中に来るたびに、図が次の段へ変わる。物ができるまで、仕組みの説明、数字の移り変わりに。図を何枚も並べずに済む。',
  prompt:'傘の工房のページで、左に傘の絵を position: sticky で固定し、右に「骨を組む・布を張る・手元を付ける・雨をかける」の4つの文を縦に並べて。文が画面の真ん中に来たら、左の絵に骨・布・持ち手・雨が0.5秒ずつで足されるように。上へ戻したら、逆の順に外れるようにして。',
  html:`
    <div class="view" tabindex="0" role="region" aria-label="傘ができるまで">
      <svg viewBox="0 0 140 250" data-step="1" role="img" aria-label="作りかけの傘">
        <g class="rain"><path d="M16 6v18M50 -4v18M84 4v18M118 -6v18"/><path d="M32 0v18M66 8v18M100 -2v18M132 6v18"/></g>
        <g class="bone"><path d="M70 52v132"/><path d="M70 60C44 62 20 84 10 116M70 60C56 66 44 88 40 116M70 60c14 6 26 28 30 56M70 60c26 2 50 24 60 56"/></g>
        <g class="cloth"><path d="M70 58C40 58 14 80 6 118c10-9 24-9 34 0 9-9 21-9 30 0z"/><path class="deep" d="M70 58c30 0 56 22 64 60-10-9-24-9-34 0-9-9-21-9-30 0z"/><path class="seam" d="M70 58C56 66 44 88 40 118M70 58c14 8 26 30 30 60"/></g>
        <path class="tip" d="M70 44v14"/>
        <path class="grip" d="M70 176v28c0 22 26 22 26 2"/>
      </svg>
      <div class="steps">
        <section class="now"><h5>骨を組む</h5><p>しなりの合う骨を、8本組む。</p></section>
        <section><h5>布を張る</h5><p>三角の布を縫い、骨の先にとめる。</p></section>
        <section><h5>手元を付ける</h5><p>曲げた桜の木を、手になじむ形に。</p></section>
        <section><h5>雨をかける</h5><p>最後に水をかけ、もれが無いか見る。</p></section>
      </div>
    </div>`,
  css:`
    .wd-kasa{ --sky:#b5c6cf; --cloth:#b0122d; --deep:#8a0c22; --ink:#182630; background:var(--sky); color:var(--ink); }
    .wd-kasa .view{ display:grid; grid-template-columns:minmax(0, 5fr) minmax(0, 6fr); height:100%; overflow-y:auto; }

    /* ここが主役：図だけが、枠の上にはり付いたまま残る */
    .wd-kasa svg{ position:sticky; top:0; width:100%; height:250px; }

    .wd-kasa section{ padding:30px 14px 30px 4px; opacity:.55; transition:opacity .3s; }
    .wd-kasa section:first-child{ padding-top:82px; } .wd-kasa section:last-child{ padding-bottom:86px; }   /* はじめと終わりの文も、真ん中に来るように */
    .wd-kasa section.now{ opacity:1; }
    .wd-kasa h5{ margin:0 0 6px; font:700 21px/1.4 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .wd-kasa p{ margin:0; font-size:14px; line-height:1.75; word-break:auto-phrase; }
    .wd-kasa .view:focus-visible{ outline:3px solid var(--cloth); outline-offset:-3px; }

    /* 図の部品。段が進むと、1つずつ足される */
    .wd-kasa svg path{ fill:none; stroke:var(--ink); stroke-width:3.5; stroke-linecap:round; stroke-linejoin:round; }
    .wd-kasa .cloth path{ fill:var(--cloth); stroke:none; } .wd-kasa .cloth .deep{ fill:var(--deep); } .wd-kasa .cloth .seam{ fill:none; stroke:#6d071a; stroke-width:1.5; }
    .wd-kasa svg .grip{ stroke:#6a3d17; stroke-width:8; }
    .wd-kasa svg .rain path{ stroke:#fff; stroke-width:3; }
    .wd-kasa .cloth{ clip-path:circle(0 at 70px 58px); transition:clip-path .5s cubic-bezier(.3,.7,.2,1); }
    .wd-kasa .grip{ opacity:0; transform:translateY(30px); transition:opacity .2s, transform .5s cubic-bezier(.3,.7,.2,1); }
    .wd-kasa .rain{ opacity:0; transition:opacity .4s; }
    .wd-kasa svg:is([data-step="2"], [data-step="3"], [data-step="4"]) .cloth{ clip-path:circle(100px at 70px 58px); }
    .wd-kasa svg:is([data-step="3"], [data-step="4"]) .grip{ opacity:1; transform:none; }
    .wd-kasa svg[data-step="4"] .rain{ opacity:1; }
    .wd-kasa svg[data-step="4"] .rain path{ animation:wd-kasa-fall 1s linear infinite; } .wd-kasa .rain path + path{ animation-delay:-.5s !important; }
    @keyframes wd-kasa-fall{ from{ transform:translateY(-30px); } to{ transform:translateY(94px); } }
    @media (prefers-reduced-motion:reduce){ .wd-kasa *{ transition:none !important; animation:none !important; } }`,
  js:(root) => {
    const view = root.querySelector('.view'), drawing = root.querySelector('svg'), steps = [...root.querySelectorAll('section')];
    // 枠の真ん中の線に来た文を「いまの段」にする
    const watch = new IntersectionObserver((entries) => entries.forEach((e) => {
      e.target.classList.toggle('now', e.isIntersecting);
      if (e.isIntersecting) drawing.dataset.step = steps.indexOf(e.target) + 1;
    }), { root:view, rootMargin:'-50% 0px -50% 0px' });
    steps.forEach((s) => watch.observe(s));
    return () => watch.disconnect();
  },
  source:[['MDN position', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/position'], ['MDN 交差オブザーバー API', 'https://developer.mozilla.org/ja/docs/Web/API/Intersection_Observer_API']], checked:SEEN,
}),

/* ---------- 3. 左右の列が逆に流れる ---------- */
WD.item({
  cls:'wd-gyaku', h:250, name:'左右の列が逆に流れる', en:'opposing scroll columns', tags:['一覧','CSSだけ'], hint:'中をスクロール',
  desc:'スクロールすると、<b>左の列は上へ、右の列は下へ</b>流れる。1回の操作で2倍の数とすれ違うので、模様や表紙をたくさん見せる一覧がにぎやかになる。読ませる文には使わない。',
  prompt:'タイルの見本帳を2列に並べ、スクロールすると左の列は上へ、右の列は逆に下へ流れるようにして。CSSの scroll-timeline で、右の列を translateY(-100% + 枠の高さ) から translateY(100% - 枠の高さ) まで動かして（枠の高さは、枠を container-type: size にして 100cqh で書く）。使えないブラウザと、動きを減らす設定では、ふつうに流して。',
  html:`
    <h5>タイルの見本帳</h5>
    <div class="view" tabindex="0" role="region" aria-label="タイルの一覧">
      <div class="cols">
        <ul>
          <li><i class="t1"></i><span>花びら<b>320円</b></span></li>
          <li><i class="t2"></i><span>風ぐるま<b>280円</b></span></li>
          <li><i class="t3"></i><span>おはじき<b>360円</b></span></li>
          <li><i class="t4"></i><span>ひし<b>300円</b></span></li>
          <li><i class="t5"></i><span>扇<b>340円</b></span></li>
        </ul>
        <ul class="down">
          <li><i class="t6"></i><span>砂時計<b>300円</b></span></li>
          <li><i class="t7"></i><span>半月<b>320円</b></span></li>
          <li><i class="t8"></i><span>しま<b>260円</b></span></li>
          <li><i class="t9"></i><span>窓<b>380円</b></span></li>
          <li><i class="t10"></i><span>星<b>340円</b></span></li>
        </ul>
      </div>
    </div>`,
  css:`
    .wd-gyaku{ --g:#17573f; --p:#f3aca4; --w:#fbfcfa; --m:#dd9e1b; display:grid; grid-template-rows:auto minmax(0, 1fr); background:var(--w); color:var(--g); font-family:"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif; }
    .wd-gyaku .view{ overflow-y:auto; container-type:size; scroll-timeline:--wd-gyaku-t block; }
    .wd-gyaku .cols{ display:grid; grid-template-columns:1fr 1fr; gap:10px; padding:0 12px; overflow:clip; }

    /* ここが主役：右の列だけ、スクロールした分の2倍を下へ動かす（ふつうの流れと合わせて、逆向きに見える） */
    @supports (animation-timeline:scroll()){
      .wd-gyaku .down{ animation:wd-gyaku-down linear both; animation-timeline:--wd-gyaku-t; }
    }
    @keyframes wd-gyaku-down{
      from{ transform:translateY(calc(-100% + 100cqh)); }
      to{ transform:translateY(calc(100% - 100cqh)); }
    }

    .wd-gyaku h5{ margin:0; padding:9px 14px; background:var(--g); color:#fff; font-size:15px; font-weight:800; line-height:1.4; }
    .wd-gyaku ul{ margin:0; padding:0; list-style:none; }
    .wd-gyaku li{ padding-top:10px; }
    .wd-gyaku span{ display:flex; justify-content:space-between; padding:5px 2px 0; font-size:13px; font-weight:500; line-height:1.5; }
    .wd-gyaku b{ font-weight:800; }
    .wd-gyaku .view:focus-visible{ outline:3px solid var(--m); outline-offset:-3px; }

    /* タイルの柄。1枚は40px角で、白い目地を引く */
    .wd-gyaku i{ display:block; position:relative; height:120px; background-size:40px 40px; background-repeat:round; }
    .wd-gyaku i::after{ content:""; position:absolute; inset:0; background:linear-gradient(90deg, var(--w) 1.5px, #0000 0), linear-gradient(var(--w) 1.5px, #0000 0); background-size:40px 40px; background-repeat:round; }
    .wd-gyaku .t1{ background-color:var(--g); background-image:radial-gradient(circle, var(--m) 5px, #0000 6px), radial-gradient(circle at 50% 26%, var(--p) 8px, #0000 9px), radial-gradient(circle at 50% 74%, var(--p) 8px, #0000 9px), radial-gradient(circle at 26% 50%, var(--p) 8px, #0000 9px), radial-gradient(circle at 74% 50%, var(--p) 8px, #0000 9px); }
    .wd-gyaku .t2{ background-image:conic-gradient(from 45deg, var(--g) 12.5%, var(--p) 0 25%, var(--g) 0 37.5%, var(--p) 0 50%, var(--g) 0 62.5%, var(--p) 0 75%, var(--g) 0 87.5%, var(--p) 0); }
    .wd-gyaku .t3{ background-color:var(--p); background-image:radial-gradient(circle, var(--w) 5px, var(--g) 6px 13px, #0000 14px); }
    .wd-gyaku .t4{ background-color:var(--m); background-image:linear-gradient(45deg, var(--g) 25%, #0000 0 75%, var(--g) 0), linear-gradient(-45deg, var(--g) 25%, #0000 0 75%, var(--g) 0); }
    .wd-gyaku .t5{ background-image:radial-gradient(circle at 0 100%, var(--m) 12px, var(--w) 13px 20px, var(--g) 21px 30px, var(--p) 31px); }
    .wd-gyaku .t6{ background-image:conic-gradient(from -45deg, var(--m) 25%, var(--g) 0 50%, var(--m) 0 75%, var(--g) 0); }
    .wd-gyaku .t7{ background-color:var(--p); background-image:radial-gradient(circle at 50% 0, var(--g) 17px, #0000 18px); }
    .wd-gyaku .t8{ background-image:linear-gradient(90deg, var(--g) 25%, var(--p) 0 50%, var(--g) 0 75%, var(--p) 0); }
    .wd-gyaku .t9{ background-color:var(--g); background-image:conic-gradient(from 90deg at 70% 70%, var(--m) 25%, #0000 0), conic-gradient(from 90deg at 30% 30%, var(--p) 25%, #0000 0); background-position:-14px -14px, -6px -6px; }
    .wd-gyaku .t10{ background-color:var(--g); background-image:radial-gradient(circle at 0 0, var(--m) 17px, #0000 18px), radial-gradient(circle at 100% 0, var(--m) 17px, #0000 18px), radial-gradient(circle at 0 100%, var(--m) 17px, #0000 18px), radial-gradient(circle at 100% 100%, var(--m) 17px, #0000 18px), radial-gradient(circle, var(--p) 5px, #0000 6px); }
    @media (prefers-reduced-motion:reduce){ .wd-gyaku .down{ animation:none; } }`,
  source:[['Web Platform Status（scroll-driven animations）', 'https://webstatus.dev/features/scroll-driven-animations'], ['MDN CSS スクロール駆動アニメーション', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Scroll-driven_animations']], checked:SEEN,
  meta:[['使えるブラウザ', '2026年10月に、主なブラウザの全部がそろった。古いブラウザでは、ふつうに流れる']],
}),

/* ---------- 4. 真ん中に来た1枚だけ大きくなる ---------- */
WD.item({
  cls:'wd-manaka', h:250, name:'真ん中に来た1枚だけ大きくなる', en:'scale on center scroll', tags:['商品選び','CSSだけ'], hint:'中をスクロール',
  desc:'並んだ物のうち、<b>真ん中に来た1つだけが大きく、はっきり見える</b>。前後の物も小さく見えるので、まだ続きがあると分かる。数の少ない商品を、1つずつ見せたい時に。',
  prompt:'釣具店のルアー5つを縦に並べて、枠の真ん中に来た1つだけ等倍ではっきり、上下のものは半分の大きさでうすく見せて。CSSの animation-timeline: view() で、スクロールに合わせて連続して変わるように。品名と重さと値段は、真ん中の時だけ出して。scroll-snap で、止めると1つが真ん中に来るように。',
  html:`
    <svg class="parts" aria-hidden="true">
      <defs>
        <clipPath id="wd-manaka-c"><path d="M14 40C34 14 104 6 158 27c14 6 24 9 32 13-8 6-20 10-32 13C104 70 36 66 14 40z"/></clipPath>
        <symbol id="wd-manaka-s" viewBox="-6 0 232 92">
          <g fill="none" stroke="#3a3f42" stroke-width="2.5" stroke-linecap="round"><path d="M190 40h14a5 5 0 1 1 0 .1"/><path d="M84 63v7c0 14-14 14-14 3M84 70c0 14 14 14 14 3M164 51v9c0 14-14 14-14 3M164 60c0 14 14 14 14 3"/><path d="M14 40H6a4 4 0 1 0 0 .1"/></g>
          <path d="M26 50L2 74c-3 4 1 8 6 6l34-20z" fill="#fff" opacity=".8"/>
          <g clip-path="url(#wd-manaka-c)">
            <rect width="220" height="92" fill="var(--belly)"/>
            <path d="M0 0h220v36c-50-6-150-10-220 10z" fill="var(--back)"/>
            <g fill="var(--spot)"><circle cx="78" cy="38" r="5"/><circle cx="98" cy="42" r="5"/><circle cx="118" cy="38" r="5"/><circle cx="138" cy="42" r="4.5"/><circle cx="156" cy="39" r="4"/></g>
            <path d="M58 14c-10 16-10 34 2 52" fill="none" stroke="rgb(0 0 0 / .35)" stroke-width="2.5"/>
          </g>
          <circle cx="40" cy="36" r="8" fill="#fff"/><circle cx="39" cy="36" r="4.5" fill="#111"/>
        </symbol>
      </defs>
    </svg>
    <ul tabindex="0" aria-label="ルアーの一覧">
      <li style="--back:#1f6b46; --belly:#fff8dc; --spot:#123f2a"><svg><use href="#wd-manaka-s"/></svg><p><b>苔むし</b>4.5g　1,280円</p></li>
      <li style="--back:#20262b; --belly:#f1f5f6; --spot:#7d919b"><svg><use href="#wd-manaka-s"/></svg><p><b>朝もや</b>5g　1,320円</p></li>
      <li style="--back:#d5300c; --belly:#fff; --spot:#d5300c"><svg><use href="#wd-manaka-s"/></svg><p><b>夕やけ</b>4.5g　1,280円</p></li>
      <li style="--back:#fff; --belly:#c9152a; --spot:#c9152a"><svg><use href="#wd-manaka-s"/></svg><p><b>紅白</b>6g　1,400円</p></li>
      <li style="--back:#5a3a18; --belly:#f0dcb8; --spot:#5a3a18"><svg><use href="#wd-manaka-s"/></svg><p><b>どんぐり</b>5g　1,320円</p></li>
    </ul>`,
  css:`
    .wd-manaka{ --yellow:#f8c724; --ink:#1b1a14; background:var(--yellow); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }
    .wd-manaka ul{ height:100%; margin:0; padding:55px 0; overflow-y:auto; scroll-snap-type:y mandatory; list-style:none; }
    .wd-manaka li{ height:140px; scroll-snap-align:center; text-align:center; }

    /* ここが主役：枠に入ってから出るまでを 0〜100% とし、真ん中（50%）でいちばん大きくする */
    @supports (animation-timeline:view()){
      .wd-manaka li{ animation:wd-manaka-grow linear both; animation-timeline:view(); view-timeline:--wd-manaka-t; }
      .wd-manaka li + li{ margin-top:-48px; }   /* 小さくなった分、前後を寄せる */
      .wd-manaka p{ animation:wd-manaka-show linear both; animation-timeline:--wd-manaka-t; }
    }
    @keyframes wd-manaka-grow{
      0%, 27%{ transform:scale(.5); opacity:.4; }
      50%{ transform:none; opacity:1; }
      73%, 100%{ transform:scale(.5); opacity:.4; }
    }
    @keyframes wd-manaka-show{ 0%, 42%{ opacity:0; } 50%{ opacity:1; } 58%, 100%{ opacity:0; } }

    .wd-manaka .parts{ position:absolute; width:0; height:0; }
    .wd-manaka li svg{ display:block; width:min(250px, 84%); height:104px; margin:0 auto; }
    .wd-manaka p{ margin:0; font-size:14px; line-height:1.6; font-variant-numeric:tabular-nums; }
    .wd-manaka b{ margin-right:12px; font-size:19px; font-weight:900; }
    .wd-manaka ul:focus-visible{ outline:3px solid #c9152a; outline-offset:-3px; }
    /* 動きを減らす設定では、大きさは変えず、濃さだけで示す */
    @media (prefers-reduced-motion:reduce){ .wd-manaka li{ animation-name:wd-manaka-dim; } .wd-manaka li + li{ margin-top:0; } }
    @keyframes wd-manaka-dim{ 0%, 27%, 73%, 100%{ opacity:.4; } 50%{ opacity:1; } }`,
  js:(root) => {
    // 見本のため：3つ目を真ん中にして始める
    const list = root.querySelector('ul'), third = list.children[2];
    list.scrollTop = third.offsetTop - list.offsetTop - (list.clientHeight - third.offsetHeight) / 2;
  },
  source:[['MDN view()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/animation-timeline/view'], ['Web Platform Status（scroll-driven animations）', 'https://webstatus.dev/features/scroll-driven-animations']], checked:SEEN,
  meta:[['使えるブラウザ', '2026年10月に、主なブラウザの全部がそろった。古いブラウザでは、どれも同じ大きさで並ぶ']],
}),

/* ---------- 5. 本文がめくれて、下からフッターが出る ---------- */
WD.item({
  cls:'wd-mekuri', h:250, name:'本文がめくれて、下からフッターが出る', en:'footer reveal on scroll', tags:['フッター','CSSだけ'], hint:'中をスクロール',
  desc:'読み終えると本文が上へめくれ、<b>後ろにかくれていたフッターが現れる</b>。フッターは動かず、本文がどくだけ。ページの終わりに余韻を残せる。フッターの高さは、画面より低くしておく。',
  prompt:'水族館のページで、白い本文を最後まで送ると上へめくれて、後ろから深い海のフッター（高さ200px、くじらと開館時間）が見えるようにして。フッターは position: sticky; bottom: 0、本文は背景色を付けて z-index で上に重ねて。キーボードでフッターのボタンに移った時も、最後まで送って見せて。',
  html:`
    <div class="view" tabindex="0" role="region" aria-label="水族館のページ">
      <main>
        <h5>きょうの水族館</h5>
        <dl>
          <div><dt>10:30</dt><dd>ペンギンの朝ごはん</dd></div>
          <div><dt>13:00</dt><dd>いわしの群れ、1万匹</dd></div>
          <div><dt>15:30</dt><dd>大水槽の窓ふき</dd></div>
          <div><dt>16:40</dt><dd>くじらの部屋、消灯</dd></div>
        </dl>
      </main>
      <footer>
        <svg viewBox="0 0 300 120" aria-hidden="true"><path class="body" d="M8 66C10 34 60 18 122 22c62 4 104 22 128 34 8-6 12-18 26-22-2 12-4 18-6 24 8 4 18 8 24 20-16 0-28-4-36-10-34 18-92 32-150 28C50 92 6 92 8 66z"/><path class="belly" d="M10 72c30 12 74 16 120 8-6 8-14 12-26 16C54 94 14 92 10 72z"/><path class="line" d="M24 80c26 6 50 7 74 4M34 87c22 4 42 4 58 1"/><path class="body" d="M118 82c6 14 18 24 34 26-2-12-8-22-16-30z"/><circle cx="44" cy="62" r="3.5"/></svg>
        <p><b>また、海の底で。</b>9時〜17時（水曜はお休み）</p>
        <button type="button">上へ戻る</button>
      </footer>
    </div>`,
  css:`
    .wd-mekuri{ --sea:#07394f; --whale:#4f8ea6; --sun:#ffd34d; background:var(--sea); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }
    .wd-mekuri .view{ height:100%; overflow-y:auto; }

    /* ここが主役：フッターは枠の下にはり付けておき、その上に、背景を塗った本文を重ねる */
    .wd-mekuri footer{ position:sticky; bottom:0; }
    .wd-mekuri main{ position:relative; z-index:1; background:#fff; }

    .wd-mekuri main{ padding:16px 18px 20px; color:#10252e; }
    .wd-mekuri main::after{ content:""; position:absolute; left:0; right:0; top:100%; height:12px; background:radial-gradient(circle at 50% -5px, #fff 16px, #0000 17px) 50% 0 / 28px 12px repeat-x; }   /* 波の形のふち */
    .wd-mekuri h5{ margin:0 0 8px; font-size:23px; font-weight:900; line-height:1.4; }
    .wd-mekuri dl{ margin:0; }
    .wd-mekuri dl div{ display:flex; gap:14px; padding:10px 0; border-top:2px solid #10252e; font-size:15px; font-weight:700; line-height:1.6; }
    .wd-mekuri dt{ width:48px; font-variant-numeric:tabular-nums; } .wd-mekuri dd{ margin:0; }

    .wd-mekuri footer{ height:206px; padding:0 18px; color:#fff; }
    .wd-mekuri svg{ position:absolute; right:-14px; top:12px; width:min(84%, 300px); animation:wd-mekuri-swim 5s ease-in-out infinite alternate; }
    .wd-mekuri .body{ fill:var(--whale); } .wd-mekuri .belly{ fill:#c9dfe6; } .wd-mekuri .line{ fill:none; stroke:#7fa9b8; stroke-width:1.5; }
    @keyframes wd-mekuri-swim{ from{ transform:translate(10px, 4px); } to{ transform:translate(-14px, -4px); } }
    .wd-mekuri footer p{ position:absolute; left:18px; bottom:14px; margin:0; font-size:13px; line-height:1.6; }
    .wd-mekuri footer b{ display:block; font-size:20px; font-weight:900; }
    .wd-mekuri button{ position:absolute; right:16px; bottom:16px; min-height:44px; padding:0 12px; border:0; background:var(--sun); color:#10252e; font-size:13px; font-weight:700; cursor:pointer; }
    .wd-mekuri button:focus-visible{ outline:3px solid #fff; outline-offset:2px; }

    /* 本文が上に重なって枠がかくれるので、いちばん上に、紺と黄の二重の枠を出す */
    .wd-mekuri .view:focus-visible{ outline:none; }
    .wd-mekuri:has(.view:focus-visible)::after{ content:""; position:absolute; inset:0; z-index:2; border:3px solid var(--sea); box-shadow:inset 0 0 0 3px var(--sun); pointer-events:none; }
    @media (prefers-reduced-motion:reduce){ .wd-mekuri svg{ animation:none; } }`,
  js:(root) => {
    const view = root.querySelector('.view'), button = root.querySelector('button');
    button.addEventListener('click', () => {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      view.scrollTo({ top:0, behavior:calm ? 'auto' : 'smooth' });
      view.focus({ preventScroll:true });
    });
    // キーボードで移った時、本文の後ろにかくれたままにしない
    button.addEventListener('focus', () => { if (button.matches(':focus-visible')) view.scrollTop = view.scrollHeight; });
    view.scrollTop = 170;   // 見本のため：少しめくれた所から始める
  },
  source:[['MDN position', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/position']], checked:SEEN,
}),

/* ---------- 6. 続きがある側だけ影が付く ---------- */
WD.item({
  cls:'wd-tsuzuki', h:250, name:'続きがある側だけ影が付く', en:'scroll shadows', tags:['一覧','確認画面'], hint:'中をスクロール',
  desc:'枠の中の一覧で、<b>まだ見えていない側のふちにだけ影</b>を付ける。下に続きがあると気づけるので、見落としが減る。いちばん下まで来ると、下の影は消える。注文の確認、長い選択肢、横に長い表に。',
  prompt:'クリーニング店の預かり票で、品物の一覧だけを枠の中でスクロールさせて。上にも続きがある時は上のふち、下に続きがある時は下のふちに、高さ18pxの影を0.2秒で出して。端まで来たら、その側の影を消して。合計金額は枠の下に固定。影は pointer-events: none にして、下の行を押せるようにして。',
  html:`
    <header><h5>お預かり票</h5><span>1月20日（水）仕上がり</span></header>
    <div class="frame below">
      <ul tabindex="0" aria-label="お預かりの品">
        <li><svg viewBox="0 0 32 32"><path d="M11 4L3 9l3 7 3-1v13h14V15l3 1 3-7-8-5-5 5zM16 9v19"/></svg>ワイシャツ　3点<b>540円</b></li>
        <li><svg viewBox="0 0 32 32"><path d="M9 4h14l2 24h-7l-2-15-2 15H7z"/></svg>ズボン<b>480円</b></li>
        <li><svg viewBox="0 0 32 32"><path d="M11 3L5 7 3 21l4 1 1-6v13h16V16l1 6 4-1-2-14-6-4-5 9z"/></svg>コート<b>1,650円</b></li>
        <li><svg viewBox="0 0 32 32"><path d="M11 4h10l2 5 5 17H4L9 9z"/></svg>スカート<b>520円</b></li>
        <li><svg viewBox="0 0 32 32"><path d="M13 3h6l1 5-2 3 3 13-5 5-5-5 3-13-2-3z"/></svg>ネクタイ　2本<b>700円</b></li>
        <li><svg viewBox="0 0 32 32"><path d="M5 6h22v20H5zM5 10h22M5 22h22"/></svg>ひざ掛け<b>880円</b></li>
      </ul>
    </div>
    <footer><span>合計　9点</span><b>4,770円</b></footer>`,
  css:`
    .wd-tsuzuki{ --navy:#123a6b; --blue:#d3e4f4; --shade:rgb(10 35 70 / .4); display:grid; grid-template-rows:auto minmax(0, 1fr) auto; background:#fff; color:var(--navy); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }

    /* ここが主役：影は一覧の外側（.frame）に付ける。続きがある側の印（above・below）がある時だけ見せる */
    .wd-tsuzuki .frame{ position:relative; min-height:0; }
    .wd-tsuzuki .frame::before, .wd-tsuzuki .frame::after{ content:""; position:absolute; z-index:1; left:0; right:0; height:18px; opacity:0; transition:opacity .2s; pointer-events:none; }
    .wd-tsuzuki .frame::before{ top:0; background:linear-gradient(var(--shade), transparent); }
    .wd-tsuzuki .frame::after{ bottom:0; background:linear-gradient(transparent, var(--shade)); }
    .wd-tsuzuki .above::before, .wd-tsuzuki .below::after{ opacity:1; }

    .wd-tsuzuki ul{ height:100%; margin:0; padding:0; overflow-y:auto; list-style:none; }
    .wd-tsuzuki ul:focus-visible{ outline:3px solid #f08a00; outline-offset:-3px; }
    .wd-tsuzuki li{ display:flex; align-items:center; gap:10px; height:44px; padding:0 16px; border-bottom:1px solid #a9c4df; font-size:15px; font-weight:700; }
    .wd-tsuzuki li svg{ width:26px; height:26px; fill:var(--blue); stroke:var(--navy); stroke-width:2; stroke-linejoin:round; }
    .wd-tsuzuki b{ margin-left:auto; font-variant-numeric:tabular-nums; }
    .wd-tsuzuki header{ display:flex; justify-content:space-between; align-items:center; height:48px; padding:0 16px; background:var(--navy); color:#fff; font-size:13px; font-weight:700; }
    .wd-tsuzuki h5{ margin:0; font-size:19px; font-weight:900; letter-spacing:.06em; }
    .wd-tsuzuki footer{ display:flex; align-items:center; height:52px; padding:0 16px; background:var(--blue); font-size:15px; font-weight:700; }
    .wd-tsuzuki footer b{ font-size:23px; font-weight:900; }
    @media (prefers-reduced-motion:reduce){ .wd-tsuzuki .frame::before, .wd-tsuzuki .frame::after{ transition:none; } }`,
  js:(root) => {
    const frame = root.querySelector('.frame'), list = root.querySelector('ul');
    const mark = () => {
      const left = list.scrollHeight - list.clientHeight - list.scrollTop;   // 下に残っている長さ
      frame.classList.toggle('above', list.scrollTop > 1);
      frame.classList.toggle('below', left > 1);                             // 端数があるので、1px は大目に見る
    };
    list.addEventListener('scroll', mark, { passive:true });
    const watch = new ResizeObserver(mark);                                  // 幅や品数が変わった時も
    watch.observe(list);
    return () => watch.disconnect();
  },
}),
] });
})();
