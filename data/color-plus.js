/* 配色・タイポグラフィ辞典 — あとから足した項目（見本とコードを1つの元から作る。WD は data/web-design-core.js） */
(function(){
const SEEN = '2026年12月29日';   // 出典を確かめた日

/* ==================== 文字組み ==================== */
WD.add('typo', { before:'用語集', title:'文字組みを、作りこむ', note:'雑誌・ちらし・新聞で見る組み方を、CSSだけで作ります。どれも、ある・ないを切りかえて比べられます。', items:[

/* ---------- 1. ドロップキャップ ---------- */
WD.item({
  cls:'fe-dropcap', name:'最初の1字を大きくする（ドロップキャップ）', en:'drop cap', tags:['読み物','書き出し'], hint:'行の数を選ぶ',
  desc:'書き出しの1字を<b>2〜4行分の大きさ</b>にして、文を横に回りこませる。「ここから読む」がひと目で分かり、長い文の入口になる。使うのは1つの記事に1回だけ。字の上を1行目の字に、下を最後の行の字に合わせるときれい。',
  prompt:'文芸誌の短編の書き出しを、最初の1字だけ4行分の大きさにして（ドロップキャップ）。本文は明朝で13.5px・行の高さ24px。大きい字は、高さが「行の高さ×4」の枠に入れて float: left で置き、font-size を「行の高さ×3÷0.92＋本文の1字分」にして、字の上を1行目、下を4行目の字にそろえて。5行目からは、大きい字の下に回りこませて。大きい字だけ深い緑にして、ほかの飾りは付けないで。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500&display=swap&text=%E7%9F%B3%E6%AE%B5%E3%81%AE%E9%9D%9218%E8%8B%94%E3%82%92%E8%A6%8B%E3%81%AB%E8%A1%8C%E3%81%8F%E6%9C%9D%E3%81%AF%E3%80%81%E9%95%B7%E3%81%90%E3%81%A4%E3%80%82%E9%9B%A8%E3%81%82%E3%81%A8%E3%81%8C%E3%81%84%E5%8F%B3%E3%81%97%E3%81%A0%E3%81%91%E3%82%83%E3%82%80%E6%8C%87%E5%85%88%E3%81%BB%E3%81%A9%E6%A3%AE%E3%82%8B%E8%91%89%E3%81%8B%E3%82%89%E3%81%BE%E5%B0%8F%E3%81%95%E3%81%AA%E8%90%BD%E3%81%A1234%E5%88%86">`,
  html:`
    <header><h5>石段の青</h5><span>118</span></header>
    <p><span class="cap"><b>苔</b></span>を見に行く朝は、長ぐつをはく。雨のあとがいい。石段は右はしだけが青く、しゃがむと、指の先ほどの森がある。葉の先から、まだ小さな雨が落ちる。</p>
    <fieldset>
      <legend>1字目</legend>
      <label><input type="radio" name="fe-dropcap" value="1" aria-label="1行分"><span>1</span></label>
      <label><input type="radio" name="fe-dropcap" value="2" aria-label="2行分"><span>2</span></label>
      <label><input type="radio" name="fe-dropcap" value="3" aria-label="3行分"><span>3</span></label>
      <label><input type="radio" name="fe-dropcap" value="4" aria-label="4行分" checked><span>4</span></label>
      <i aria-hidden="true">行分</i>
    </fieldset>`,
  css:`
    .fe-dropcap{
      --n:4;            /* 何行分の大きさにするか */
      --size:13.5px;    /* 本文の字 */
      --line:24px;      /* 本文の行の高さ */
      --paper:#e3e9e5; --ink:#17211d; --moss:#1d5a41;
    }

    /* ここが主役：左に置く枠の高さは、本文の「行の数」と同じ */
    .fe-dropcap .cap{ float:left; height:calc(var(--n) * var(--line)); margin-right:9px; font-size:0; line-height:calc(var(--n) * var(--line)); }

    /* 字の絵は、字の枠より少し小さい（約0.92）ので、その分だけ大きくする。top は、字のまん中を、枠のまん中に合わせる分 */
    .fe-dropcap .cap b{
      position:relative; top:.38em;
      font-size:calc((var(--n) - 1) * var(--line) / .92 + var(--size));
      font-weight:500;
      line-height:0;
      color:var(--moss);
      animation:fe-dropcap-grow 1s .3s cubic-bezier(.2,.7,.1,1) backwards;
    }
    @keyframes fe-dropcap-grow{ from{ top:calc((1 - var(--n)) * var(--line) / 2 + .38em); font-size:var(--size); color:var(--ink); } }   /* 1行目の、ふつうの字から始める */
    .fe-dropcap.n1 :is(.cap, .cap b){ float:none; top:0; margin:0; font-size:var(--size); line-height:inherit; }

    .fe-dropcap{ padding:0 22px; background:var(--paper); color:var(--ink); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; font-weight:500; }
    .fe-dropcap header{ display:flex; justify-content:space-between; padding:11px 0 6px; border-bottom:1px solid #17211d40; font-size:12px; line-height:1.4; }
    .fe-dropcap h5{ margin:0; font:inherit; letter-spacing:.16em; }
    .fe-dropcap p{ margin:6px 0 0; font-size:var(--size); line-height:var(--line); text-align:justify; line-break:strict; }

    .fe-dropcap fieldset{ position:absolute; left:22px; bottom:0; display:flex; align-items:center; margin:0; padding:0; border:0; font-size:13px; }
    .fe-dropcap legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-dropcap label{ position:relative; cursor:pointer; } .fe-dropcap legend + label{ margin-left:-18px; }
    .fe-dropcap input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-dropcap label span{ display:grid; place-items:center; width:44px; height:44px; background:linear-gradient(var(--moss) 0 0) 50% 32px / 0 1px no-repeat; transition:background-size .3s cubic-bezier(.2,.7,.1,1); }
    .fe-dropcap input:checked + span{ background-size:18px 1px; color:var(--moss); }
    .fe-dropcap input:focus-visible + span{ outline:2px solid var(--moss); outline-offset:-7px; }
    .fe-dropcap i{ font-style:normal; }
    @container (min-width:400px){ .fe-dropcap :is(header, p){ --size:17px; --line:29px; margin-inline:calc((100cqw - 400px) / 2); } .fe-dropcap fieldset{ left:calc((100cqw - 400px) / 2 + 22px); } }
    @media (prefers-reduced-motion:reduce){ .fe-dropcap .cap b{ animation:none; } .fe-dropcap label span{ transition:none; } }`,
  js:(root) => {
    root.addEventListener('change', (e) => {
      root.style.setProperty('--n', e.target.value);
      root.classList.toggle('n1', e.target.value === '1');
    });
  },
}),

/* ---------- 2. 縦中横 ---------- */
WD.item({
  cls:'fe-tcy', name:'縦書きの中の数字を、立てて読ませる（縦中横）', en:'text-combine-upright', tags:['縦書き','日付'], hint:'向きを選ぶ',
  desc:'縦書きにすると、14 や 30 のような半角の数字は<b>横に寝てしまう</b>。その数字だけを1字分の中に立てて並べる組み方で、日付や時刻が、首をかしげずに読める。1字分に押しこむので、2けたまで。ここでは、ちらしの日付を大きく組む。縦書きの始め方は <a href="web-design.html#text">Webデザイン辞典の「縦書き」</a>に。',
  prompt:'弦楽四重奏の演奏会のちらしを、縦書き（writing-mode: vertical-rl）で作って。右に小さく題、真ん中に「3月14日」を枠の高さいっぱいの大きな明朝、左に「（日）午後6時30分」を小さく。数字は span で囲み、text-combine-upright: all で、1字分の中に立てて並べて。地は深いワイン色、字はうすい桃色で。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500&display=swap&text=%E5%BC%A6%E6%A5%BD%E5%9B%9B%E9%87%8D%E5%A5%8F%E3%81%AE%E5%A4%9C3%E6%9C%8814%E6%97%A5%EF%BC%88%EF%BC%89%E5%8D%88%E5%BE%8C6%E6%99%820%E5%88%86%E7%AB%8B%E3%81%A6%E3%82%8B%E5%AF%9D%E3%81%9F%E3%81%BE">`,
  html:`
    <article>
      <h5>弦楽四重奏の夜</h5>
      <p class="day"><span class="n">3</span>月<span class="n">14</span>日</p>
      <p>（日）午後<span class="n">6</span>時<span class="n">30</span>分</p>
    </article>
    <fieldset>
      <legend>数字の向き</legend>
      <label><input type="radio" name="fe-tcy" value="up" checked><span>立てる</span></label>
      <label><input type="radio" name="fe-tcy" value="lie"><span>寝たまま</span></label>
    </fieldset>`,
  css:`
    .fe-tcy{ --wine:#2b0f17; --skin:#f2d9cf; --copper:#d8906f; }
    .fe-tcy :is(article, fieldset){ writing-mode:vertical-rl; }

    /* ここが主役：囲んだ数字を、1字分の中に立てて並べる */
    .fe-tcy .n{ text-combine-upright:all; }
    .fe-tcy.lie .n{ text-combine-upright:none; }   /* 比べるため：何もしない縦書き */

    /* 開いた時に、寝ていた数字が起き上がる */
    .fe-tcy:not(.lie) .n{ display:inline-block; animation:fe-tcy-rise .7s var(--wait, .5s) cubic-bezier(.65,0,.35,1) backwards; }
    .fe-tcy:not(.lie) .n + .n{ animation-delay:calc(var(--wait, .5s) + .2s); }
    @keyframes fe-tcy-rise{ from{ transform:rotate(90deg); } }

    .fe-tcy{ background:var(--wine); color:var(--skin); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; font-weight:500; }
    .fe-tcy article{ position:absolute; inset:18px 24px 14px 60px; }
    .fe-tcy h5{ margin:4px 0 0; font:inherit; font-size:14px; line-height:1.5; letter-spacing:.3em; }
    .fe-tcy p{ margin:4px 18px 0 0; font-size:15px; line-height:1.5; }
    .fe-tcy .day{ margin:0 20px 0 0; font-size:49px; line-height:1.15; }

    .fe-tcy fieldset{ position:absolute; left:0; top:0; bottom:0; display:flex; margin:0; padding:0; border:0; border-right:1px solid #f2d9cf38; font-size:13px; line-height:1; letter-spacing:.12em; }
    .fe-tcy legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-tcy label{ position:relative; flex:1; cursor:pointer; }
    .fe-tcy input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-tcy label span{ display:grid; place-items:center; width:44px; height:100%; }
    .fe-tcy label + label{ border-top:1px solid #f2d9cf38; }
    .fe-tcy input:checked + span{ background:var(--skin); color:var(--wine); }
    .fe-tcy input:focus-visible + span{ outline:2px solid var(--copper); outline-offset:-5px; }
    .fe-tcy input:checked:focus-visible + span{ outline-color:var(--wine); }
    @container (min-width:400px){ .fe-tcy article{ right:56px; } .fe-tcy .day{ margin-right:44px; } .fe-tcy .day + p{ margin-right:36px; } }
    @media (prefers-reduced-motion:reduce){ .fe-tcy .n{ animation:none !important; } }`,
  js:(root) => {
    root.addEventListener('change', (e) => {
      root.style.setProperty('--wait', '0s');   // 押した時は、待たずに起き上がる
      root.classList.toggle('lie', e.target.value === 'lie');
    });
  },
  source:[['Web Platform Status（text-combine-upright）', 'https://webstatus.dev/features/text-combine-upright'], ['MDN text-combine-upright', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/text-combine-upright']], checked:SEEN,
  meta:[['使えるブラウザ', '2022年3月から、主なブラウザの全部で使える']],
}),

/* ---------- 3. 助詞を小さく ---------- */
WD.item({
  cls:'fe-joshi', name:'「の」「は」だけ小さくする見出し', en:'smaller Japanese particles in headings', tags:['見出し','ポスター'], hint:'つまみを動かす',
  desc:'大きな見出しの中の「の・は・を・に」などの<b>助詞だけを、少し小さくする</b>。伝えたい言葉が先に目に入り、空いた分だけ、漢字を大きくできる。下の線は、ほかの字とそろえる。短い見出しやポスター向きで、長い文や本文には使わない。',
  prompt:'建築誌の特集の扉を作って。「木の家は／森の続き」を2行、枠の幅いっぱいの太いゴシックで置き、助詞の「の」と「は」だけを60%の大きさに。助詞は span で囲み、font-size を em で書いて、下の線をほかの字とそろえて。助詞を小さくした分だけ、見出し全体を大きくして、いつも幅いっぱいに。広い枠では1行に。開いた時は、同じ大きさから0.9秒で変わるように。地は深い緑、字は白に近い緑の2色だけで。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@900&display=swap&text=%E6%9C%A8%E3%81%AE%E5%AE%B6%E3%81%AF%E6%A3%AE%E7%B6%9A%E3%81%8D">`,
  html:`
    <h5><b>木<span>の</span>家<span>は</span><br>森<span>の</span>続き</b></h5>
    <label>助詞<input type="range" min="50" max="100" value="60"><output>60%</output></label>`,
  css:`
    @property --fe-joshi-small{ syntax:"<number>"; inherits:true; initial-value:60; }   /* 助詞の大きさ（%）。数として動かせるようにする */
    .fe-joshi{ --cedar:#0f3a2d; --fog:#dfeae0; animation:fe-joshi-small .9s .6s cubic-bezier(.65,0,.35,1) backwards; }
    @keyframes fe-joshi-small{ from{ --fe-joshi-small:100; } }

    /* ここが主役：助詞だけを小さくする。em で書くので、見出しの大きさを変えても比率が残る */
    .fe-joshi h5 span{ font-size:calc(var(--fe-joshi-small) * .01em); }

    /* 幅いっぱいに：枠の幅 ÷ 2行目の字数（ふつうの字が3つ＋助詞が1つ。字間をつめて、1字は .95） */
    .fe-joshi h5{ font-size:min((100cqw - 30px) / (2.85 + .0095 * var(--fe-joshi-small)), 91px); }
    @container (min-width:440px){ .fe-joshi br{ display:none; } .fe-joshi h5{ font-size:calc((100cqw - 36px) / (4.75 + .0285 * var(--fe-joshi-small))); } }   /* 広い時は1行 */

    .fe-joshi{ background:var(--cedar); color:var(--fog); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }
    .fe-joshi h5{ display:grid; align-content:center; height:186px; margin:0; padding-left:14px; font-weight:900; line-height:1; letter-spacing:-.05em; white-space:nowrap; }

    .fe-joshi label{ position:absolute; inset:auto 18px 0; display:flex; align-items:center; gap:4px; font-size:13px; font-weight:500; white-space:nowrap; }
    .fe-joshi output{ min-width:34px; text-align:right; font-variant-numeric:tabular-nums; }
    .fe-joshi input{ flex:1; min-width:0; height:44px; margin:0; appearance:none; padding:0 12px; background:linear-gradient(#dfeae080 0 0) center / calc(100% - 24px) 1px no-repeat; cursor:pointer; }
    .fe-joshi input::-webkit-slider-thumb{ appearance:none; width:13px; height:13px; border-radius:50%; background:var(--fog); }
    .fe-joshi input::-moz-range-thumb{ width:13px; height:13px; border:0; border-radius:50%; background:var(--fog); }
    .fe-joshi input:focus-visible{ outline:2px solid var(--fog); outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fe-joshi{ animation:none; } }`,
  js:(root) => {
    const input = root.querySelector('input'), output = root.querySelector('output');
    input.addEventListener('input', () => {
      root.style.setProperty('--fe-joshi-small', input.value);
      output.textContent = input.value + '%';
    });
  },
}),

/* ---------- 4. 日本語と英数字の間 ---------- */
WD.item({
  cls:'fe-aki', name:'日本語と英語の間を、少しあける（text-autospace）', en:'text-autospace', tags:['和欧混植','新しめ'], hint:'あける・詰める',
  desc:'「1970年のLPを」のように、日本語と英語・数字が混ざる文で、<b>境目に1字の8分の1だけ、すき間を入れる</b>。半角の空白を打たなくてよいので、文を写しても空白が残らない。何も書かないと、詰まったまま。使えない古いブラウザでも、詰まって出るだけで読める。',
  prompt:'真空管アンプの商品ページの大きな見出し「1970年のLPを30Wで。」で、日本語と英数字の間に、少しだけすき間をあけて。文の中に空白は打たず、CSSの text-autospace: normal を使って。ページ全体の本文に効くように、body に書いて。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap&text=%E7%9C%9F%E7%A9%BA%E7%AE%A1%E3%82%A2%E3%83%B3%E3%83%97M-30197%E5%B9%B4%E3%81%AELP%E3%82%92W%E3%81%A7%E3%80%82%E5%B0%91%E3%81%97%E3%81%82%E3%81%91%E3%82%8B%E8%A9%B0%E3%81%BE%E3%81%A3%E3%81%9F">`,
  html:`
    <h5>真空管アンプ<span>M-30</span></h5>
    <p>1970年のLPを30Wで。</p>
    <fieldset>
      <legend>和文と英数字の間</legend>
      <label><input type="radio" name="fe-aki" value="open" checked><span>少しあける</span></label>
      <label><input type="radio" name="fe-aki" value="tight"><span>詰まったまま</span></label>
    </fieldset>`,
  css:`
    .fe-aki{ --metal:#c3cdd1; --ink:#11191d; --glow:#b3401a; }

    /* ここが主役：日本語と英数字の境目に、すき間を入れる（何も書かないと、詰まったまま） */
    .fe-aki p{ text-autospace:normal; }
    .fe-aki.tight p{ text-autospace:no-autospace; }

    .fe-aki{ background:var(--metal); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; font-weight:500; }
    .fe-aki h5{ display:flex; justify-content:space-between; margin:0; padding:14px 20px 0; font:inherit; font-size:12px; line-height:1.5; }
    .fe-aki p{ position:relative; margin:8px 0 0 18px; font-size:12.6cqw; line-height:1.54; letter-spacing:-.02em; }

    /* 見本のため：すき間の両はしに、細い線を下ろす */
    .fe-aki mark{ position:absolute; box-sizing:border-box; width:.125em; height:12px; margin:-6px 0 0 -.125em; border:solid var(--glow); border-width:0 1px; background:none; animation:fe-aki-line .4s cubic-bezier(.2,.7,.1,1) backwards; }
    @keyframes fe-aki-line{ from{ height:0; } }

    .fe-aki fieldset{ position:absolute; inset:auto 20px 0; display:flex; gap:22px; min-width:0; margin:0; padding:0; border:0; border-top:1px solid #11191d40; font-size:13px; }
    .fe-aki legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-aki label{ position:relative; margin:0 -8px; cursor:pointer; }
    .fe-aki input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-aki label span{ display:grid; place-items:center; height:44px; margin-top:-1px; padding:0 8px; }
    .fe-aki input:checked + span{ background:linear-gradient(var(--ink) 0 0) 8px 0 / calc(100% - 16px) 2px no-repeat; font-weight:700; }
    .fe-aki input:focus-visible + span{ outline:2px solid var(--glow); outline-offset:-4px; }
    @container (min-width:380px){ .fe-aki p{ margin-top:32px; font-size:8.6cqw; } }
    @media (prefers-reduced-motion:reduce){ .fe-aki mark{ animation:none; } }`,
  js:(root) => {
    const p = root.querySelector('p'), TEXT = p.textContent, JA = 'ぁ-んァ-ヶ一-龠', EDGE = `(?<=[${JA}])(?=[A-Za-z0-9])|(?<=[A-Za-z0-9])(?=[${JA}])`;
    const works = CSS.supports('text-autospace', 'normal'), quiet = matchMedia('(prefers-reduced-motion:reduce)').matches;

    // 見本のため：日本語と英数字の境目に、線を置く
    const lines = () => {
      root.querySelectorAll('mark').forEach((m) => m.remove());
      if (root.classList.contains('tight') || !works || p.children.length) return;
      const base = p.getBoundingClientRect(), range = document.createRange();
      p.append(...[...TEXT.matchAll(new RegExp(EDGE, 'g'))].map(({ index }) => {
        range.setStart(p.firstChild, index);
        range.setEnd(p.firstChild, index + 1);
        const box = range.getBoundingClientRect(), mark = document.createElement('mark');
        mark.hidden = box.left - base.left < 2;   // 行の頭には、すき間が付かない
        mark.style.left = box.left - base.left + 'px';
        mark.style.top = box.bottom - base.top + 'px';
        return mark;
      }));
    };

    // 見本のため：すき間が開く所を、ゆっくり見せる（終わったら元の文にもどして、text-autospace にまかせる）
    let turn = 0;
    const set = async (open) => {
      const now = ++turn, from = root.classList.contains('tight') ? 0 : .125;
      root.querySelector(`[value=${open ? 'open' : 'tight'}]`).checked = true;
      if (works && !quiet){
        const parts = TEXT.split(new RegExp(EDGE)).map((text) => Object.assign(document.createElement('span'), { textContent:text }));
        root.classList.add('tight');
        p.replaceChildren(...parts);
        await Promise.all(parts.slice(0, -1).map((part, i) => part.animate({ marginRight:[from + 'em', open ? '.125em' : '0em'] }, { duration:500, delay:i * 90, fill:'both', easing:'cubic-bezier(.65,0,.35,1)' }).finished));
        if (now !== turn) return;
        p.textContent = TEXT;
      }
      root.classList.toggle('tight', !open);
      lines();
    };
    let timer = 0;
    root.addEventListener('change', (e) => { clearTimeout(timer); set(e.target.value === 'open'); });

    // 見本のため：開いた時は「詰まったまま」から始めて、すき間を開く
    if (works && !quiet){
      root.classList.add('tight');
      root.querySelector('[value=tight]').checked = true;
      timer = setTimeout(set, 900, true);
    }
    addEventListener('resize', lines);
    document.fonts.ready.then(lines);
    return () => { clearTimeout(timer); removeEventListener('resize', lines); };
  },
  source:[['MDN text-autospace（英語）', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-autospace'], ['CSS Text Level 4（すき間の幅）', 'https://drafts.csswg.org/css-text-4/']], checked:SEEN,
  meta:[['使えるブラウザ', 'normal は、Safari 18.4、Chrome・Edge 140、Firefox 145 から（2025年11月に、主なブラウザの全部がそろった）']],
}),

/* ---------- 5. 数字の形 ---------- */
WD.item({
  cls:'fe-suuji', name:'数字の形をそろえる（font-variant-numeric）', en:'font-variant-numeric', tags:['数字','表'], hint:'左の3つを押す',
  desc:'同じ書体のまま、<b>数字の形だけを切りかえる</b>。分数の形にする、0とOを見分ける、けたの幅をそろえる、の3つがよく使う形。値段・時刻・記録の列は、けたをそろえると比べやすい。書体がその形を持っている時だけ効く。',
  prompt:'写真展の撮影記録を、数字を主役に組んで。シャッターの「1/60」は font-variant-numeric: diagonal-fractions で分数の形に、時刻の列は tabular-nums でけたの幅をそろえて。フィルム番号は slashed-zero で0に斜線を付け、Oと見分けられるように。書体は、この3つの形を全部持っている Work Sans を、作者の公開ファイル（jsDelivr の WOFF2）から @font-face で読んで。',
  html:`
    <section class="cut on"><button type="button" aria-pressed="true">分数</button><p>1/60<small>秒</small></p></section>
    <section class="zero on"><button type="button" aria-pressed="true">0とO</button><p>KO-0O8</p></section>
    <section class="even on"><button type="button" aria-pressed="true">けた</button><p>05:11:17<br>16:48:20</p></section>`,
  css:`
    .fe-suuji{ --ochre:#cb9b3c; --ink:#1b1407; }

    /* 書体。Google Fonts から読む Work Sans には「0に斜線」の形が入っていないので、作者が公開しているファイルを CDN から読む */
    @font-face{ font-family:"Work Sans Full"; font-weight:300; font-display:swap; src:url("https://cdn.jsdelivr.net/gh/weiweihuanghuang/Work-Sans@2.010/fonts/static/WOFF2/WorkSans-Light.woff2") format("woff2"); }

    /* ここが主役：数字の形を選ぶ */
    .fe-suuji .cut.on p{ font-variant-numeric:diagonal-fractions; }   /* 分数の形にする */
    .fe-suuji .even.on p{ font-variant-numeric:tabular-nums; }        /* けたの幅をそろえる */
    .fe-suuji .zero.on p{ font-variant-numeric:slashed-zero; }        /* 0に斜線を付ける */

    .fe-suuji{ display:grid; grid-template-rows:88px 58px 1fr; padding:0 20px; background:var(--ochre); color:var(--ink); font-family:"Work Sans Full", "Work Sans", "Helvetica Neue", Arial, "Noto Sans JP", sans-serif; font-weight:300; }
    .fe-suuji section{ display:grid; grid-template-columns:78px 1fr; align-items:center; }
    .fe-suuji section + section{ border-top:1px solid #1b140755; }
    .fe-suuji p{ margin:0; line-height:1; letter-spacing:-.02em; white-space:nowrap; }
    .fe-suuji .cut p{ font-size:82px; letter-spacing:-.05em; } .fe-suuji .zero p{ font-size:41px; } .fe-suuji .even p{ font-size:32px; line-height:1.14; }
    .fe-suuji small{ margin-left:6px; font:500 13px/1 "Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }

    /* 左の列：細い線の上を、点が動く切りかえ */
    .fe-suuji button{ position:relative; height:100%; min-height:44px; margin:0 10px 0 -10px; padding:0 0 8px 10px; border:0; background:none; color:inherit; font:500 13px/1 "Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; text-align:left; cursor:pointer; }
    .fe-suuji button::before{ content:""; position:absolute; left:10px; top:calc(50% + 13px); width:26px; height:1px; background:currentColor; }
    .fe-suuji button::after{ content:""; position:absolute; left:10px; top:calc(50% + 10px); width:7px; height:7px; border-radius:50%; background:currentColor; transition:transform .3s cubic-bezier(.2,.7,.1,1); }
    .fe-suuji button[aria-pressed=true]::after{ transform:translateX(19px); }
    .fe-suuji button:focus-visible{ outline:2px solid var(--ink); outline-offset:-2px; }
    @container (min-width:400px){ .fe-suuji{ padding:0 36px; } .fe-suuji section{ grid-template-columns:130px 1fr; } }
    @media (prefers-reduced-motion:reduce){ .fe-suuji button::after{ transition:none; } }`,
  js:(root) => {
    const rows = [...root.querySelectorAll('section')], timers = [];
    const set = (row, on) => { row.classList.toggle('on', on); row.firstElementChild.setAttribute('aria-pressed', String(on)); };
    const stop = () => { timers.forEach(clearTimeout); timers.length = 0; };
    root.addEventListener('click', (e) => {
      const row = e.target.closest('button')?.parentElement;
      if (!row) return;
      const on = !row.classList.contains('on');
      if (timers.length){ stop(); rows.forEach((x) => set(x, true)); }   // 見せている途中なら、ほかの行は終わりの形へ
      set(row, on);
    });

    // 見本のため：開いた時に1回だけ、なしの形から順に替える
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    rows.forEach((row, i) => { set(row, false); timers.push(setTimeout(() => { set(row, true); if (i === rows.length - 1) stop(); }, 700 + i * 500)); });
    return stop;
  },
  meta:[['0の斜線', '持っている書体が少ない。同じ Work Sans でも、Google Fonts から読むと、この形が入っていない（2026年12月に確かめた）。見本は、作者が公開しているファイルを読んでいる']],
  source:[['MDN font-variant-numeric', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/font-variant-numeric'], ['Web Platform Status（font-variant-numeric）', 'https://webstatus.dev/features/font-variant-numeric']], checked:SEEN,
}),

/* ---------- 6. 段組み ---------- */
WD.item({
  cls:'fe-dan', name:'新聞のように、段に分ける（段組み）', en:'multi-column layout', tags:['columns','読み物'], hint:'段の数を選ぶ',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@300&display=swap&text=%E3%81%82%E3%81%8B%E3%82%8A%E3%82%92%E6%B8%9B%E3%82%89%E3%81%99">`,
  desc:'1つの文を<b>2つ以上の細い段に分けて流す</b>。1行が短くなり、広い画面でも目が行を見失わない。題は段をまたいで置き、かこみは途中で割れないようにする。段を増やしすぎると、1行が数文字になって読みにくい。スマホでは1段か2段に。',
  prompt:'建築誌の短い記事を、2段に組んで。columns: 2、段の間は20pxあけて、真ん中に column-rule で細い線を1本。題は column-span: all で段をまたいで、大きく細い字で。灯りの黄色から、1字ずつ暗くして。引用のかこみは break-inside: avoid で途中で割れないように。枠の幅が400pxより広い時は、自動で3段にして、行の終わりはそろえない。地は夜の紺で。',
  html:`
    <article>
      <h5><i>あ</i><i>か</i><i>り</i><i>を</i><i>減</i><i>ら</i><i>す</i></h5>
      <p>天井の照明を、みんな消した。残したのは、机の上と、廊下の足もとだけ。</p>
      <blockquote>暗いから、見える。</blockquote>
      <p>窓の月が、壁に木の影をつくる。その夜から、部屋は少し広くなった。朝が来るのも、前より早い。</p>
    </article>
    <fieldset>
      <legend>段の数</legend>
      <label><input type="radio" name="fe-dan" value="1"><span style="--k:1">1段</span></label>
      <label><input type="radio" name="fe-dan" value="2" checked><span style="--k:2">2段</span></label>
      <label><input type="radio" name="fe-dan" value="3"><span style="--k:3">3段</span></label>
    </fieldset>`,
  css:`
    .fe-dan{ --night:#141c28; --text:#dfe2df; --lamp:#e9c46b; --gap:20px; }

    /* ここが主役：段の数・段の間・間の線 */
    .fe-dan article{ columns:var(--cols, 2); column-gap:min(var(--gap), 5cqw); column-rule:1px solid #dfe2df4d; orphans:1; widows:1; }
    .fe-dan h5{ column-span:all; }               /* 題は、段をまたぐ */
    .fe-dan blockquote{ break-inside:avoid; }    /* かこみは、段の境目で割らない */

    /* 題の灯りを、1字ずつ減らす */
    .fe-dan h5 i{ --k:0; color:color-mix(in oklab, #ffdf98, #78808d calc(var(--k) * 16.6%)); text-shadow:0 0 .5em rgb(255 190 90 / calc(.5 - var(--k) * .11)); font-style:normal; animation:fe-dan-dim .7s calc(.5s + var(--k) * .13s) cubic-bezier(.65,0,.35,1) backwards; }
    .fe-dan h5 :nth-child(2){ --k:1; } .fe-dan h5 :nth-child(3){ --k:2; } .fe-dan h5 :nth-child(4){ --k:3; } .fe-dan h5 :nth-child(5){ --k:4; } .fe-dan h5 :nth-child(6){ --k:5; } .fe-dan h5 :nth-child(7){ --k:6; }
    @keyframes fe-dan-dim{ from{ color:#ffdf98; text-shadow:0 0 .5em rgb(255 190 90 / .5); } }

    .fe-dan{ padding:10px 20px 0; background:radial-gradient(70% 90% at 10% 0, #2d3038, #0000), var(--night); color:var(--text); font-family:"Noto Sans JP", "Hiragino Sans", "Yu Gothic UI", sans-serif; font-weight:400; }
    .fe-dan h5{ margin:0 0 8px; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; font-size:min(12.8cqw, 58px); font-weight:300; line-height:1.12; letter-spacing:-.04em; white-space:nowrap; }
    .fe-dan :is(p, blockquote){ margin:0; font-size:12px; line-height:18px; line-break:strict; }
    .fe-dan p{ text-align:var(--align, justify); }
    .fe-dan blockquote{ margin:5px 0; padding:3px 0; border:solid; border-width:1px 0; color:var(--lamp); word-break:keep-all; }

    .fe-dan fieldset{ position:absolute; inset:auto 12px 0; display:flex; gap:6px; min-width:0; margin:0; padding:0; border:0; font-size:13px; }
    .fe-dan legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-dan label{ position:relative; cursor:pointer; }
    .fe-dan input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-dan label span{ display:flex; align-items:center; gap:7px; height:44px; padding:0 8px; }
    .fe-dan label span::before{ content:""; width:calc(var(--k) * 6px - 2px); height:14px; background:repeating-linear-gradient(90deg, currentColor 0 4px, #0000 4px 6px); opacity:.55; }   /* 段の形の印 */
    .fe-dan input:checked + span{ color:var(--lamp); text-decoration:underline 1px; text-underline-offset:7px; }
    .fe-dan input:checked + span::before{ opacity:1; }
    .fe-dan input:focus-visible + span{ outline:2px solid var(--lamp); outline-offset:-5px; }
    @container (min-width:400px){ .fe-dan article{ columns:var(--cols, 3); } .fe-dan :is(p, blockquote){ font-size:14px; line-height:22px; } .fe-dan p{ text-align:var(--align, start); } }
    @media (prefers-reduced-motion:reduce){ .fe-dan h5 i{ animation:none; } }`,
  js:(root) => {
    const inputs = [...root.querySelectorAll('input')];
    root.addEventListener('change', (e) => {
      root.style.setProperty('--cols', e.target.value);
      root.style.setProperty('--align', e.target.value === '3' ? 'start' : 'justify');   // 3段は1行が短いので、そろえると字の間があく
    });

    // 今の段の数を、ボタンにも出す（はじめの数は、CSSが幅で決めるため）
    const now = getComputedStyle(root.querySelector('article')).columnCount;
    inputs.forEach((x) => { x.checked = x.value === now; });
  },
  source:[['MDN 段組みレイアウト', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Multicol_layout'], ['Web Platform Status（段組み）', 'https://webstatus.dev/features/multi-column']], checked:SEEN,
}),

] });

/* ==================== 色 ==================== */
WD.add('theory', { title:'色を、画面の中で働かせる', note:'色は、1色だけで見る時と、画面に置いた時で、見え方が変わります。明るさ・写真・となりの色・見る人の目まで入れて、決め方を6つの場面で試せます。', items:[

/* ---------- 7. OKLCH ---------- */
WD.item({
  cls:'fe-oklch', name:'明るさをそろえて、色を選ぶ（OKLCH）', en:'OKLCH perceptual lightness', tags:['OKLCH','色数の多い画面'], hint:'左下を押す',
  desc:'HSL の「明るさ」は、数字が同じでも、<b>黄や水色は明るく、青は暗く見える</b>。OKLCH の1つ目の数字は、見た目の明るさに近い。そろえておけば、色を何色に増やしても、上の白い字が同じように読める。小さい本文をのせる時は、明るさ55%以下・あざやかさ0.1以下が目安。分類の色や、色ちがいの商品に。',
  prompt:'絹糸の色見本を、24色ならべて。上の段は hsl(色相 60% 60%)、下の段は oklch(60% 0.1 色相) で、色相だけを15度ずつ変えて。どちらの段にも、同じ大きな白い字を重ねて、読みやすさを比べられるようにして。ボタンを押すと、色を抜いて「明るさだけ」にして見せて。',
  html:`
    <section class="one"><h5>HSL<span>明るさ 60%</span></h5><p>きぬいと</p></section>
    <section class="two"><h5>OKLCH<span>明るさ 60%</span></h5><p>きぬいと</p></section>
    <button type="button" aria-pressed="false">明るさだけ</button>`,
  css:`
    .fe-oklch{ --ground:#16171b; --text:#e4e4de; }

    /* ここが主役：色相（--h）だけを変える。1つ目の数字（明るさ）は、全部同じ */
    .fe-oklch .one i{ --c:hsl(var(--h) 60% 60%); }
    .fe-oklch .two i{ --c:oklch(60% .1 var(--h)); }

    .fe-oklch i{ background-color:var(--c); transition:background-color .7s cubic-bezier(.65,0,.35,1); }
    .fe-oklch.gray i{ background-color:oklch(from var(--c) l 0 0); }   /* 色を抜いて、明るさだけ残す */

    /* 巻いた絹糸：まるみの陰と、ななめの細い糸 */
    .fe-oklch i{ flex:1; background-image:repeating-linear-gradient(6deg, #0000002e 0 .6px, #0000 .6px 2.2px), linear-gradient(90deg, #00000052, #0000 34%, #ffffff30 50%, #0000 66%, #0000005c); }
    .fe-oklch p{ position:relative; display:flex; height:64px; margin:0; overflow:hidden; }
    .fe-oklch p b{ position:absolute; inset:0; display:grid; place-items:center; color:#fff; font:500 56px/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.06em; }

    .fe-oklch{ background:var(--ground); color:var(--text); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; font-weight:500; }
    .fe-oklch h5{ display:flex; justify-content:space-between; margin:0; padding:0 18px; font:inherit; font-size:12px; line-height:28px; }
    .fe-oklch button{ position:absolute; left:8px; bottom:0; height:44px; padding:0 10px; border:0; background:none; color:inherit; font-size:13px; font-weight:500; cursor:pointer; }
    .fe-oklch button::before{ content:""; display:inline-block; width:12px; height:12px; margin-right:9px; border:1px solid; border-radius:50%; vertical-align:-1px; background:linear-gradient(90deg, currentColor 50%, #0000 0); transition:transform .4s cubic-bezier(.2,.7,.1,1); }
    .fe-oklch button[aria-pressed=true]::before{ transform:rotate(180deg); }
    .fe-oklch button:focus-visible{ outline:2px solid var(--text); outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fe-oklch :is(i, button::before){ transition:none; } }`,
  js:(root) => {
    const button = root.querySelector('button'), COLORS = 24;
    root.querySelectorAll('p').forEach((p) => {
      const word = document.createElement('b');
      word.textContent = p.textContent;
      const bars = Array.from({ length:COLORS }, (_, k) => {
        const bar = document.createElement('i');
        bar.style.setProperty('--h', k * 360 / COLORS);
        return bar;
      });
      p.replaceChildren(...bars, word);
    });
    const gray = (on) => { root.classList.toggle('gray', on); button.setAttribute('aria-pressed', String(on)); };

    // 見本のため：開いた時に1回だけ、色を抜いて、もどす
    const quiet = matchMedia('(prefers-reduced-motion:reduce)').matches, timers = quiet ? [] : [setTimeout(gray, 900, true), setTimeout(gray, 2700, false)];
    const stop = () => timers.forEach(clearTimeout);
    button.addEventListener('click', () => { stop(); gray(button.getAttribute('aria-pressed') !== 'true'); });
    return stop;
  },
  source:[['MDN oklch()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/color_value/oklch'], ['Web Platform Status（Oklab と OkLCh）', 'https://webstatus.dev/features/oklab']], checked:SEEN,
  meta:[['使えるブラウザ', 'oklch() は、2023年5月から、主なブラウザの全部で使える。色を抜くのに使った oklch(from …) は、2024年9月から']],
}),

/* ---------- 8. 写真の上の字 ---------- */
WD.item({
  cls:'fe-scrim', name:'写真の上の字を、読めるようにする', en:'text over image, scrim', tags:['写真','コントラスト'], hint:'方法を選ぶ',
  desc:'明るい雲の上に白い字を置くと、字が溶ける。<b>写真と字の間に、暗い色をうすくはさむ</b>と読めるようになる。はさみ方は、全体・下から・ぼかした帯・色の帯の4つ。写真の良さがいちばん残るのは、字のある高さだけを暗くする「ぼかし」。大きい字は3:1、本文は4.5:1を、いちばん明るい所で確かめる。',
  prompt:'山の宿のトップの写真に、白い大きな字「雲の上で眠る」を重ねて、どこでも読めるようにして。字のある高さにだけ、上をぼかした暗い紺の帯を、写真と字の間にはさんで（linear-gradient で、上から48%の所まで濃さ0、64%から94%まで0.62、いちばん下で0.4）。字のうしろのいちばん明るい所とのコントラスト比を計算して、3:1以上になっているか確かめて。',
  html:`
    <div class="photo">
      <canvas width="780" height="279" role="img" aria-label="飛行機の窓から見たような、朝の光が当たる雲の海の写真"></canvas>
      <h5>雲の上で眠る</h5>
      <p role="status"><b></b><span></span></p>
    </div>
    <fieldset>
      <legend>写真と字の間に、はさむ物</legend>
      <label><input type="radio" name="fe-scrim" value="none"><span>なし</span></label>
      <label><input type="radio" name="fe-scrim" value="all"><span>全体</span></label>
      <label><input type="radio" name="fe-scrim" value="up"><span>下から</span></label>
      <label><input type="radio" name="fe-scrim" value="soft" checked><span>ぼかし</span></label>
      <label><input type="radio" name="fe-scrim" value="band"><span>帯</span></label>
    </fieldset>`,
  css:`
    .fe-scrim{ --night:#101d2b; background:var(--night); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; font-weight:500; }
    .fe-scrim .photo{ position:relative; height:186px; overflow:hidden; background:#2f5a86; color:#fff; }   /* 写真が届く前も、白い字が読める色 */
    .fe-scrim canvas{ position:absolute; left:50%; top:0; width:520px; height:186px; margin-left:-260px; }

    /* ここが主役：写真と字の間にはさむ、暗い色（濃さは、下の JavaScript の WAYS で決める） */
    .fe-scrim .photo i{ position:absolute; inset:0; opacity:0; transition:opacity .5s cubic-bezier(.2,.7,.1,1); }
    .fe-scrim .photo i.on{ opacity:1; }

    .fe-scrim h5{ position:absolute; left:17px; bottom:13px; margin:0; font-size:min(14.4cqw, 52px); font-weight:500; line-height:1; letter-spacing:-.04em; white-space:nowrap; }
    .fe-scrim p{ position:absolute; left:18px; right:18px; top:12px; display:flex; align-items:baseline; justify-content:space-between; margin:0; font-size:12.5px; line-height:1; white-space:nowrap; }
    .fe-scrim b{ font-size:27px; font-weight:500; font-variant-numeric:tabular-nums; letter-spacing:-.02em; }
    .fe-scrim fieldset{ display:grid; grid-template-columns:repeat(5, 1fr); min-width:0; margin:0; padding:0 8px; border:0; font-size:13px; }
    .fe-scrim legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-scrim label{ position:relative; cursor:pointer; }
    .fe-scrim input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-scrim label span{ display:grid; place-items:center; height:44px; color:#a9b6c0; }
    .fe-scrim input:checked + span{ color:#fff; }
    .fe-scrim input:checked + span::after{ content:""; position:absolute; bottom:0; width:26px; height:2px; background:#fff; }
    .fe-scrim input:focus-visible + span{ outline:2px solid #fff; outline-offset:-6px; }
    @media (prefers-reduced-motion:reduce){ .fe-scrim .photo i{ transition:none; } }`,
  js:(root) => {
    // はさむ色と、[上からの位置, 濃さ] の並び（どちらも 0〜1）
    const SHADE = [12, 28, 44], WAYS = {
      none:[[0, 0], [1, 0]],
      all:[[0, .5], [1, .5]],
      up:[[0, 0], [.4, .05], [.64, .56], [1, .82]],
      soft:[[.48, 0], [.64, .62], [.94, .62], [1, .4]],
      band:[[.62, 0], [.62, .86], [1, .86]],
    };
    const canvas = root.querySelector('canvas'), g = canvas.getContext('2d'), title = root.querySelector('h5'), W = 780, H = 279;

    // 絵：自分のサイトでは、ここを写真に替える（雲の海。まるいこぶを大小重ねて高さを決め、手前から奥へ見て、左の奥の低い太陽で照らす）
    const seed = Array.from({ length:4096 }, (_, i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); });
    const at = (x, y) => seed[(x * 57 + y * 131) & 4095], ease = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * Math.max(0, Math.min(1, t)));
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
    const cloud = (x, z, count) => { let h = 2.1 * noise(x * .2 + 5, z * .2), a = .66; for (; count--; a *= .5){ h += a * Math.abs(2 * noise(x, z) - 1); x = x * 1.93 + 17; z = z * 1.93 + 9; } return h; };
    const image = g.createImageData(W, H), data = image.data, HORIZON = 108, NEAR = 345, EYE = 3.1;
    const dot = (x, y, c) => { const k = (y * W + x) * 4; data[k] = c[0]; data[k + 1] = c[1]; data[k + 2] = c[2]; data[k + 3] = 255; };
    for (let x = 0; x < W; x++){
      let low = H;
      for (let z = 1.6; z < 70 && low > 0; z += Math.max(.012, z * z / 1340)){
        const X = (x - W * .42) / NEAR * z + 30, Z = z + 3, count = z > 14 ? 3 : 6, h = cloud(X, Z, count), y = Math.max(0, Math.round(HORIZON + (EYE - h * .78) * NEAR / z * .55));
        if (y >= low) continue;   // 手前の雲にかくれている
        const e = .05 + z * .006, lit = .56 + Math.atan((h - cloud(X - e * 1.2, Z + e * .9, count)) / e * .9) * .4 + (h - 1.75) * .3;
        const c = mix(lit < .5 ? mix([70, 92, 126], [164, 178, 198], lit * 2) : mix([164, 178, 198], [255, 247, 232], lit * 2.2 - 1.1), [226, 218, 206], (z / 62) ** 1.1);
        while (low > y) dot(x, --low, c);
      }
      while (low > 0) dot(x, --low, mix([44, 82, 122], [232, 222, 206], (low / HORIZON) ** 2.6));
    }
    g.putImageData(image, 0, 0);

    // はさむ物を、1つずつ重ねて置いておく
    const layers = Object.entries(WAYS).map(([name, stops]) => {
      const layer = document.createElement('i');
      layer.dataset.way = name;
      layer.style.background = `linear-gradient(${stops.map(([y, a]) => `rgb(${SHADE.join(' ')} / ${a}) ${y * 100}%`).join(', ')})`;
      title.before(layer);
      return layer;
    });

    // 字のうしろで、いちばん明るい点とのコントラスト比（WCAG の式）
    const linear = (v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
    const ratio = (stops) => {
      const a = title.getBoundingClientRect(), b = canvas.getBoundingClientRect(), scale = W / b.width, [left, top, wide, tall] = [a.left - b.left, a.top - b.top, a.width, a.height].map((v) => Math.round(v * scale));
      let light = 0;
      for (let y = top; y < Math.min(H, top + tall); y++){
        const at = y / H, i = Math.max(1, stops.findIndex((s) => s[0] > at)), [y0, a0] = stops[i - 1], [y1, a1] = stops[i], alpha = a0 + (a1 - a0) * Math.max(0, Math.min(1, (at - y0) / (y1 - y0)));
        for (let x = left; x < left + wide; x++){
          const k = (y * W + x) * 4, c = SHADE.map((s, n) => linear(data[k + n] * (1 - alpha) + s * alpha));
          light = Math.max(light, .2126 * c[0] + .7152 * c[1] + .0722 * c[2]);
        }
      }
      return 1.05 / (light + .05);
    };
    const show = (way) => {
      layers.forEach((x) => x.classList.toggle('on', x.dataset.way === way));
      root.querySelector(`[value=${way}]`).checked = true;
      const r = Math.floor(ratio(WAYS[way]) * 10) / 10;
      root.querySelector('b').textContent = r.toFixed(1) + ':1';
      root.querySelector('p span').textContent = r < 3 ? '3に足りない。字が溶ける' : r < 4.5 ? '大きい字なら読める' : '本文の大きさでも読める';
    };
    root.addEventListener('change', (e) => { clearTimeout(timer); show(e.target.value); });

    // 見本のため：開いた時は「なし」から始めて、ぼかしの帯をはさむ
    const quiet = matchMedia('(prefers-reduced-motion:reduce)').matches;
    show(quiet ? 'soft' : 'none');
    const timer = quiet ? 0 : setTimeout(show, 1100, 'soft');
    return () => clearTimeout(timer);
  },
  source:[['WCAG 2.2 日本語訳（コントラスト 最低限）', 'https://waic.jp/translations/WCAG22/']], checked:SEEN,
}),

/* ---------- 9. 地の色で、字の色が決まる ---------- */
WD.item({
  cls:'fe-utsuwa', name:'地の色で、字の色が決まる（contrast-color）', en:'contrast-color()', tags:['contrast-color','色を選べる画面'], hint:'明るさを動かす',
  desc:'地の色を変えると、<b>字が白か黒に、自動で入れかわる</b>。決めているのは、CSS の <code>contrast-color(地の色)</code> の1行だけで、色ごとに字の色を書いておかなくてよい。お客さんが色を選べる商品ページや、分類ごとに色がちがうカードに。',
  prompt:'焼き物の店の商品ページを作って。釉薬の名前を選ぶと、画面の地と壺が同じ色に、0.7秒でなめらかに変わるようにして。字の色は、CSS の contrast-color(地の色) で白か黒に自動で決めて。使えないブラウザには、oklch(from …) の式で、ほぼ同じになる代わりを書いて。明るさのつまみも付けて。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Antique+Soft&text=%E7%91%A0%E7%92%83%E7%B9%94%E9%83%A8%E9%BB%84%E7%80%AC%E6%88%B8%E7%B2%89%E5%BC%95%E8%A9%A6%E4%BD%9C&display=swap">',
  html:`
    <div class="photo"><canvas width="620" height="372" role="img" aria-label="口の開いた、丸い壺の写真"></canvas></div>
    <h5>瑠璃</h5>
    <p></p>
    <i></i>
    <form>
      <fieldset><legend>釉薬を選ぶ</legend></fieldset>
      <input type="range" min="20" max="95" value="38" aria-label="地の色の明るさ">
    </form>`,
  css:`
    /* 明るさ・あざやかさ・色相を、CSS が「数」として動かせるようにする */
    @property --fe-utsuwa-l{ syntax:"<number>"; inherits:true; initial-value:.38; }
    @property --fe-utsuwa-c{ syntax:"<number>"; inherits:true; initial-value:.12; }
    @property --fe-utsuwa-h{ syntax:"<number>"; inherits:true; initial-value:262; }

    /* ここが主役：字の色は、地の色から決まる */
    .fe-utsuwa{
      --ground:oklch(var(--fe-utsuwa-l) var(--fe-utsuwa-c) var(--fe-utsuwa-h));
      background-color:var(--ground);
      color:oklch(from var(--ground) clamp(0, (.57 - l) * 1000, 1) 0 0);   /* 使えないブラウザの代わり：暗い地なら白、明るい地なら黒 */
      transition:--fe-utsuwa-l .7s, --fe-utsuwa-c .7s, --fe-utsuwa-h .7s;
    }
    @supports (color:contrast-color(red)){ .fe-utsuwa{ color:contrast-color(var(--ground)); } }

    .fe-utsuwa{ position:relative; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; font-size:13px; font-weight:500; }
    .fe-utsuwa > i{ position:absolute; width:calc(var(--fe-utsuwa-l) * 100%); }   /* 明るさを幅にした、見えない棒。幅が変わるたびに、JavaScript が数字を書く */
    .fe-utsuwa.drag{ transition:none; }
    .fe-utsuwa .photo{ position:absolute; inset:0; overflow:hidden; }
    .fe-utsuwa canvas{ position:absolute; left:calc(100% - 240px - clamp(0px, 35cqw - 119px, 68px)); top:0; width:310px; height:186px; }
    .fe-utsuwa h5{ position:absolute; left:14px; top:16px; margin:0; writing-mode:vertical-rl; font:400 54px/1 "Zen Antique Soft", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; }
    .fe-utsuwa p{ position:absolute; left:82px; top:18px; margin:0; font-size:12.5px; line-height:1.6; font-variant-numeric:tabular-nums; }
    .fe-utsuwa form{ position:absolute; inset:auto 0 0; display:flex; padding:0 4px 0 8px; }
    .fe-utsuwa fieldset{ display:flex; flex:none; min-width:0; margin:0; padding:0; border:0; }
    .fe-utsuwa legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-utsuwa label{ position:relative; cursor:pointer; }
    .fe-utsuwa label input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-utsuwa label span{ display:grid; place-items:center; height:44px; padding:0 7px; }
    .fe-utsuwa label input:checked + span{ text-decoration:underline 2px; text-underline-offset:7px; }
    .fe-utsuwa input:focus-visible + span, .fe-utsuwa [type=range]:focus-visible{ outline:2px solid; outline-offset:-5px; }
    .fe-utsuwa [type=range]{ flex:1; min-width:0; max-width:220px; height:44px; margin:0 0 0 auto; padding:0 12px; box-sizing:border-box; appearance:none; background:linear-gradient(currentColor 0 0) center / calc(100% - 24px) 1px no-repeat; color:inherit; cursor:pointer; }
    .fe-utsuwa [type=range]::-webkit-slider-thumb{ appearance:none; width:9px; height:26px; background:currentColor; }
    .fe-utsuwa [type=range]::-moz-range-thumb{ width:9px; height:26px; border:0; border-radius:0; background:currentColor; }
    @media (prefers-reduced-motion:reduce){ .fe-utsuwa{ transition:none; } }`,
  js:(root) => {
    // 釉薬の名前と、[明るさ, あざやかさ, 色相]
    const GLAZES = { '瑠璃':[.38, .12, 262], '織部':[.47, .08, 155], '黄瀬戸':[.79, .11, 82], '粉引':[.91, .015, 85] };
    const range = root.querySelector('[type=range]'), title = root.querySelector('h5'), note = root.querySelector('p');
    const quiet = matchMedia('(prefers-reduced-motion:reduce)').matches, set = (key, value) => root.style.setProperty('--fe-utsuwa-' + key, value);
    let glaze, timer = 0;

    // 今の色を読んで、明るさと、字の色を書く（色が変わっている間も、見えない棒の幅が変わるたびに書き直す）
    const show = () => {
      const now = getComputedStyle(root), white = Number(now.color.match(/[\d.]+/)[0]) > .5, light = Math.round(now.getPropertyValue('--fe-utsuwa-l') * 100);
      note.innerHTML = `明るさ ${light}%<br>字は${white ? '白' : '黒'}`;
      range.setAttribute('aria-valuetext', `${light}%、字は${white ? '白' : '黒'}`);
    };
    const pick = (name) => {
      const [l, c, h] = GLAZES[glaze = name];
      root.classList.remove('drag');
      set('l', l); set('c', c); set('h', h);
      range.value = l * 100;
      title.textContent = name;
      root.querySelector(`[value="${name}"]`).checked = true;
      show();
    };
    root.querySelector('fieldset').insertAdjacentHTML('beforeend', Object.keys(GLAZES).map((name) => `<label><input type="radio" name="fe-utsuwa" value="${name}"><span>${name}</span></label>`).join(''));
    root.addEventListener('input', (e) => {
      clearTimeout(timer);
      if (e.target !== range) return pick(e.target.value);
      const same = Math.abs(range.value / 100 - GLAZES[glaze][0]) < .05;   // 明るさを大きく変えたら、もう元の釉薬ではない
      title.textContent = same ? glaze : '試作';
      root.querySelector(`[value="${glaze}"]`).checked = same;
      root.classList.add('drag');
      set('l', range.value / 100);
      show();
    });

    const watch = new ResizeObserver(show);
    watch.observe(root.querySelector('i'));

    // 見本のため：開いた時に1回だけ、暗い色から明るい色へ替える
    pick('瑠璃');
    if (!quiet) timer = setTimeout(pick, 1100, '黄瀬戸');

    // 絵：自分のサイトでは、背景をぬいた写真に替える（壺の陰と光だけを、すける黒と白で描く。だから、地の色を変えるだけで壺の色も変わる）
    const canvas = root.querySelector('canvas'), g = canvas.getContext('2d'), W = 620, H = 372, SIZE = 158, TILT = .27, TOP = 1.76, sin = Math.sin(TILT), cos = Math.cos(TILT);
    const radius = (h) => Math.log(Math.exp(16 * Math.sqrt(Math.max(0, 1 - ((h - .88) / (h < .88 ? 1 : .7)) ** 2))) + Math.exp(16 * (.36 + 4 * Math.max(0, h - 1.58) ** 2))) / 16;
    const R = Array.from({ length:401 }, (_, i) => radius(i / 200)), at = (h) => R[Math.round(h * 200)];
    const unit = (v) => { const m = Math.hypot(...v); return v.map((x) => x / m); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const LIGHT = unit([-.62, .7, .5]), HALF = unit([LIGHT[0], LIGHT[1] + sin, LIGHT[2] + cos]);
    const image = g.createImageData(W, H);
    const look = (i, j) => {   // 1点の [暗さ, つや]
      const X = (i - 326) / SIZE, Y = (330 - j) / SIZE;
      let dark = 0, shine = 0, inside = false, hit = false;
      for (let s = Math.min(1.5, (TOP - Y * cos) / sin), end = Math.max(-1.1, -Y * cos / sin); s > end && Math.abs(X) < 1.04; s -= .012){
        const h = Y * cos + s * sin, z = s * cos - Y * sin;
        const d = Math.hypot(X, z), r = at(h);
        if (d < r - .06){ inside = true; continue; }
        if (d > r) continue;
        const slope = (at(Math.min(TOP, h + .02)) - at(Math.max(0, h - .02))) / .04, turn = Math.atan2(X, z), n = h > TOP - .025 ? [0, 1, 0] : unit([X / d, -slope + .05 * Math.sin(h * 62 + Math.sin(turn * 2)), z / d]);
        const lit = Math.max(0, dot(n, LIGHT)), face = Math.max(0, n[1] * sin + n[2] * cos);
        const light = inside && h < TOP - .025 ? .1 + Math.max(0, h - 1.35) * (.7 + X) : (.2 + .86 * lit ** .9 + .14 * Math.max(0, n[0]) * (1 - face)) * (.72 + .28 * Math.min(1, h * 3)) * (h < .06 ? .6 : 1);
        dark = 1 - Math.min(1, light + (Math.random() - .5) * .035);
        if (!inside) shine = Math.max(0, dot(n, HALF)) ** 90 * .75 + Math.max(0, dot(n, HALF)) ** 9 * .16;
        hit = true;
        break;
      }
      if (!hit){   // 床に落ちる影：高い所の影ほど、遠くで、ぼける
        const z = -Y / sin;
        for (let h = Math.random() * .1; X > -1 && z > -3 && h < TOP; h += .1){ const d = Math.hypot(X + h * LIGHT[0] / LIGHT[1], z + h * LIGHT[2] / LIGHT[1]) - at(h), blur = .05 + h * .5; dark = Math.max(dark, .5 * Math.min(1, Math.max(0, .5 - d / blur)) / (1 + h * .5)); }
      }
      return [dark, shine];
    };
    const points = Array.from({ length:W * H }, (_, k) => look(k % W, Math.floor(k / W)));
    for (let k = 0; k < W * H; k++){
      let [dark, shine] = points[k];
      if (k >= W && Math.abs(points[k - 1][0] - dark) + Math.abs(points[k - W][0] - dark) > .16){   // 輪かくの点だけ、4か所の平均にして、なめらかに
        dark = shine = 0;
        for (let n = 0; n < 4; n++){ const p = look(k % W + (n % 2) / 2 - .25, Math.floor(k / W) + (n >> 1) / 2 - .25); dark += p[0] / 4; shine += p[1] / 4; }
      }
      const alpha = 1 - (1 - dark) * (1 - shine), white = alpha ? 255 * shine / alpha : 0;
      for (let i = 0; i < 3; i++) image.data[k * 4 + i] = white;
      image.data[k * 4 + 3] = alpha * 255;
    }
    g.putImageData(image, 0, 0);
    return () => { clearTimeout(timer); watch.disconnect(); };
  },
  source:[['MDN contrast-color()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/color_value/contrast-color'], ['Web Platform Status（contrast-color）', 'https://webstatus.dev/features/contrast-color']], checked:SEEN,
  meta:[['使えるブラウザ', '2026年4月に、主なブラウザの最新版がそろったばかり。前の版のために、代わりの式をいっしょに書いておく']],
}),

/* ---------- 10. 写真から色を拾う ---------- */
WD.item({
  cls:'fe-hiroi', name:'写真から色を拾って、まわりの色を決める', en:'palette from image', tags:['写真','配色'], hint:'写真をかえる',
  desc:'写真の中の色だけで、<b>まわりの地・題・本文の色</b>を決める。いちばん多い色を地に、あざやかな色を題に、地といちばん明るさがちがう色を本文に。地にする時、明るくも暗くもない色は、上の字が読みにくいので外す。写真と画面が1枚にまとまり、写真を差しかえても合う。読める明るさの差（4.5:1以上）になるまで、字の色だけを少し寄せる。',
  prompt:'写真を1枚わたしたら、まわりの色が自動で決まるページを作って。canvas で写真の画素を数えて、いちばん多い色（明るくも暗くもない色は外す）を地の色、あざやかな色を題の色、地とのコントラストがいちばん高い色を本文の色にして。題は4.5:1、本文は7:1に足りなければ、白か黒に少しずつ寄せて。拾った場所から、3つの色の丸が、0.8秒で色見本の場所へ動くようにして。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+JP:wght@300&text=%E6%B5%B7%E3%81%B8%E9%9C%A7%E3%81%AE%E8%B0%B7%E8%8A%B1%E4%B8%AD&display=swap">',
  html:`
    <div class="photo"><canvas width="390" height="345" role="img"></canvas></div>
    <article>
      <h5></h5>
      <p></p>
      <ul><li><i></i>題<span></span></li><li><i></i>本文<span></span></li><li><i></i>地<span></span></li></ul>
      <fieldset><legend>写真を選ぶ</legend></fieldset>
    </article>`,
  css:`
    /* ここが主役：3つの色は、JavaScript が写真から拾って入れる */
    .fe-hiroi{ --ground:#3f4560; --title:#f4c69a; --ink:#fff; background:var(--ground); color:var(--ink); transition:background-color .8s, color .8s; }
    .fe-hiroi h5{ color:var(--title); transition:color .8s; }

    .fe-hiroi{ display:grid; grid-template-columns:46% 1fr; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; font-size:12.5px; font-weight:500; }
    .fe-hiroi .photo{ position:relative; overflow:hidden; }
    .fe-hiroi canvas{ position:absolute; left:0; top:0; width:260px; height:230px; }
    .fe-hiroi article{ position:relative; padding:14px 0 0 min(6cqw, 28px); }
    .fe-hiroi h5{ margin:0 0 0 -2px; font:300 min(14.4cqw, 60px)/1.15 "IBM Plex Sans JP", "Hiragino Sans", "Noto Sans JP", sans-serif; letter-spacing:-.04em; white-space:nowrap; }
    .fe-hiroi p{ margin:3px 0 0; line-height:1.5; white-space:nowrap; }
    .fe-hiroi ul{ position:absolute; bottom:50px; margin:0; padding:0; list-style:none; line-height:21px; }
    .fe-hiroi li{ display:grid; grid-template-columns:23px 36px auto; align-items:center; }
    .fe-hiroi i{ position:relative; width:13px; height:13px; border:1px solid var(--ink); border-radius:50%; }
    .fe-hiroi li:nth-child(1) i{ background:var(--title); }
    .fe-hiroi li:nth-child(2) i{ background:var(--ink); }
    .fe-hiroi li:nth-child(3) i{ background:var(--ground); }
    .fe-hiroi fieldset{ position:absolute; bottom:0; display:flex; min-width:0; margin:0 0 0 -15px; padding:0; border:0; font-size:14px; }
    .fe-hiroi legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-hiroi label{ position:relative; cursor:pointer; }
    .fe-hiroi input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-hiroi label span{ display:grid; place-items:center; width:44px; height:44px; }
    .fe-hiroi input:checked + span{ text-decoration:underline 2px; text-underline-offset:7px; }
    .fe-hiroi input:focus-visible + span{ outline:2px solid; outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fe-hiroi, .fe-hiroi h5{ transition:none; } }`,
  js:(root) => {
    const canvas = root.querySelector('canvas'), g = canvas.getContext('2d', { willReadFrequently:true }), W = 390, H = 345, SHOWN = 1.5;   // SHOWN：画面の1px が、画素いくつ分か
    const quiet = matchMedia('(prefers-reduced-motion:reduce)').matches;

    const light = (c) => { const [r, g, b] = c.map((v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
    const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
    const vivid = (c) => Math.max(...c) - Math.min(...c);
    const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

    // 足りない時は、白か黒（地と反対の方）へ、少しずつ寄せる
    const readable = (color, ground, need) => {
      const goal = light(ground) < .18 ? 255 : 0;
      for (let n = 0; n < 60 && contrast(color, ground) < need; n++) color = color.map((v) => v + (goal - v) * .08);
      return color;
    };

    // 写真の色を数えて、3つ決める
    const palette = () => {
      const { data } = g.getImageData(0, 0, W, H), boxes = new Map();
      for (let k = 0; k < data.length; k += 12){
        const key = (data[k] >> 5) * 64 + (data[k + 1] >> 5) * 8 + (data[k + 2] >> 5), box = boxes.get(key) || boxes.set(key, { n:0, sum:[0, 0, 0] }).get(key);
        box.n++;
        for (let i = 0; i < 3; i++) box.sum[i] += data[k + i];
      }
      const all = [...boxes.values()].filter((b) => b.n > data.length / 12 * .006).map((b) => ({ n:b.n, color:b.sum.map((v) => v / b.n) }));
      // 地は、いちばん多い色。ただし、明るくも暗くもない色は、字が読みにくいので外す
      const best = (score) => all.reduce((a, b) => score(b) > score(a) ? b : a).color;
      const far = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) > 100;
      const ground = best((b) => b.n * (light(b.color) < .1 || light(b.color) > .3 ? 1 : .01)), ink = best((b) => contrast(b.color, ground)), title = best((b) => far(b.color, ink) * vivid(b.color) * Math.min(3, contrast(b.color, ground)) ** 1.5);
      const place = (color) => {   // 写真の、見えている所から、その色にいちばん近い点をさがす
        let near = 1e9, spot = [0, 0];
        for (let y = 24; y < H - 24; y += 3) for (let x = 24; x < 170; x += 3){
          const k = (y * W + x) * 4, d = Math.abs(data[k] - color[0]) + Math.abs(data[k + 1] - color[1]) + Math.abs(data[k + 2] - color[2]);
          if (d < near){ near = d; spot = [x / SHOWN, y / SHOWN]; }
        }
        return spot;
      };
      return [[readable(title, ground, 4.5), place(title)], [readable(ink, ground, 7), place(ink)], [ground, place(ground)]];
    };

    const show = (name, move) => {
      const [title, text, label, paint] = PHOTOS[name];
      paint();
      canvas.setAttribute('aria-label', label);
      root.querySelector('h5').textContent = title;
      root.querySelector('p').textContent = text;
      root.querySelector(`[value="${name}"]`).checked = true;
      const base = root.getBoundingClientRect(), names = ['title', 'ink', 'ground'];
      root.querySelectorAll('li i').forEach((dot) => dot.getAnimations().forEach((a) => a.cancel()));   // 動いている途中で替えた時も、もとの場所から測る
      palette().forEach(([color, [x, y]], k) => {
        const row = root.querySelectorAll('li')[k], dot = row.firstChild, at = dot.getBoundingClientRect();
        root.style.setProperty('--' + names[k], hex(color));
        row.lastChild.textContent = hex(color);
        if (move && !quiet) dot.animate([{ transform:`translate(${x - (at.left - base.left)}px, ${y - (at.top - base.top)}px) scale(1.7)` }, { transform:'none' }], { duration:800, delay:350 + k * 140, fill:'backwards', easing:'cubic-bezier(.65,0,.35,1)' });
      });
    };

    // 絵：自分のサイトでは、ここを写真に替える（g.drawImage(写真, 0, 0, W, H)。点ごとに色を決めて、光と霧を描いている）
    const seed = Array.from({ length:4096 }, (_, i) => { const v = Math.sin(i * 91.7 + 4.1) * 43758.5453; return v - Math.floor(v); });
    const at = (x, y) => seed[(x * 57 + y * 131) & 4095], ease = (t) => t * t * (3 - 2 * t), clamp = (t) => Math.max(0, Math.min(1, t)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * clamp(t));
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
    const cloud = (x, y, n = 5) => { let sum = 0, a = .5; for (; n--; a *= .5){ sum += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; } return sum; };
    const plot = (pixel) => () => {
      const image = g.createImageData(W, H);
      for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k += 4){ const c = pixel(x / SHOWN, y / SHOWN), grain = (at(x * 3, y * 5) - .5) * 8; for (let i = 0; i < 3; i++) image.data[k + i] = c[i] + grain; image.data[k + 3] = 255; }
      g.putImageData(image, 0, 0);
    };
    const sea = plot((x, y) => {
      const line = 118, sun = Math.exp(-(((x - 78) / 95) ** 2) - ((y - line) / 46) ** 2);
      if (y < line){
        const t = y / line, sky = mix(mix([52, 62, 96], [150, 116, 132], t * 1.5), [240, 170, 122], (t - .55) * 2.2);
        return mix(mix(sky, [92, 74, 104], (cloud(x / 74, y / 9) - .5) * 3.4 * t), [255, 224, 168], sun * .9);
      }
      const d = y - line, wave = cloud(x / (7 + d * .3) + d * .1, d / (1.1 + d * .045) + 3, 3), road = Math.exp(-(((x - 78 - (wave - .4) * 26) / (13 + d * .42)) ** 2));
      return mix(mix(mix([146, 112, 124], [30, 38, 66], (d / 88) ** .6), [20, 26, 48], (wave - .4) * 1.6), [255, 206, 148], (road * (wave - .24) * 4.4) * (1 - d / 190));
    });
    const ridges = Array.from({ length:6 }, (_, k) => Array.from({ length:262 }, (_, x) => 62 + k * 27 - (46 + k * 9) * (cloud(x / (96 - k * 6) + k * 7.3, k * 3.1, 6) - .42)));
    const valley = plot((x, y) => {
      let c = mix([214, 222, 206], [246, 240, 214], y / 110);
      ridges.forEach((r, k) => { const top = r[Math.floor(x)] * (1 - x % 1) + r[Math.floor(x) + 1] * (x % 1), t = k / 5; if (y > top - 1) c = mix(c, mix(mix([176, 194, 172], [24, 42, 26], t ** .8), mix([232, 232, 208], [92, 116, 82], t), (y - top) / (46 + 26 * t) + (cloud(x / 60 + k, y / 26, 3) - .45) * .5), y - top + 1); });
      return c;
    });
    const petal = plot((x, y) => {
      const dx = x + 26, dy = 262 - y, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) + .06 * Math.sin(r / 38), fold = cloud(a * 9, r / 230 + 2, 3), vein = cloud(a * 74, r / 120, 3), slope = fold - cloud(a * 9 + .16, r / 230 + 2, 3);
      const c = mix(mix([86, 6, 26], [214, 44, 40], (r - 30) / 170 + (fold - .45) * .9), [255, 152, 112], (r - 190) / 210 + slope * 3.2 + (vein - .5) * .34);
      return mix(c, [58, 2, 22], -slope * 3 + (vein - .55) * .4);
    });
    const PHOTOS = { '海':['海へ', '日没まで、あと十分', '夕日が光の道をのばす、海の写真', sea], '霧':['霧の谷', '谷から、霧が上がる', '霧の中に山が重なる、朝の写真', valley], '花':['花の中', '花びら一枚の、内がわ', '赤い花びらを、すぐ近くで見た写真', petal] };

    root.querySelector('fieldset').insertAdjacentHTML('beforeend', Object.keys(PHOTOS).map((name) => `<label><input type="radio" name="fe-hiroi" value="${name}"><span>${name}</span></label>`).join(''));
    root.addEventListener('change', (e) => show(e.target.value, true));
    show('海', true);
  },
  source:[['MDN getImageData()', 'https://developer.mozilla.org/ja/docs/Web/API/CanvasRenderingContext2D/getImageData'], ['WCAG 2.2 日本語訳（コントラスト 最低限）', 'https://waic.jp/translations/WCAG22/']], checked:SEEN,
  meta:[['気をつける事', 'ほかのサイトにある写真は、画素を読めないことがある。写真を自分のサイトに置いておく']],
}),

/* ---------- 11. となりの色 ---------- */
WD.item({
  cls:'fe-tonari', name:'となりの色で、同じ色が違って見える', en:'simultaneous contrast', tags:['色の見え方'], hint:'丸を動かす',
  desc:'「昼」と「夜」は、<b>まったく同じ灰色</b>。明るい所では暗く、暗い所では明るく見える。色は、いつもとなりの色と比べて見えるから。色見本だけで決めずに、置く場所の地の色の上で見て決める。ライトとダークの両方で使うロゴや、うすい灰色の字を決める時に。',
  prompt:'同じ色が、まわりの色で違って見えることを、体験できる画面を作って。左は明るく右は暗い、カーテンの写真の上に、大きな「昼」と「夜」を、どちらも #858585 で置いて。同じ灰色の丸を、つまみで左から右へ動かせるようにして。「まわりを消す」を押すと、写真が1秒で消えて、全部が同じ色だと分かるようにして。色の番号も出して、ボタンは「まわりをもどす」に変えて。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Murecho:wght@900&text=%E6%98%BC%E5%A4%9C&display=swap">',
  html:`
    <canvas width="780" height="345" role="img" aria-label="左から光が当たる、カーテンの写真。右へ行くほど暗い"></canvas>
    <h5><span>昼</span><span>夜</span></h5>
    <input type="range" min="0" max="100" value="0" step=".5" aria-label="灰色の丸の位置（左が明るい所、右が暗い所）">
    <button type="button">まわりを消す</button>
    <p>どれも #858585</p>`,
  css:`
    /* ここが主役：字も丸も、この1色だけ */
    .fe-tonari{ --gray:#858585; }
    .fe-tonari h5{ color:var(--gray); }
    .fe-tonari [type=range]::-webkit-slider-thumb{ background-color:var(--gray); }
    .fe-tonari [type=range]::-moz-range-thumb{ background-color:var(--gray); }

    /* 見本のため：開いた時に1回だけ、丸が左から右へ動く（動いた数を、JavaScript がつまみに写す） */
    @property --fe-tonari-x{ syntax:"<number>"; inherits:false; initial-value:0; }
    .fe-tonari .glide{ animation:fe-tonari-glide 2.2s .5s cubic-bezier(.45,0,.55,1) both; }
    @keyframes fe-tonari-glide{ to{ --fe-tonari-x:100; } }

    /* まわりを消す */
    .fe-tonari canvas{ transition:opacity 1s cubic-bezier(.65,0,.35,1); }
    .fe-tonari.plain canvas{ opacity:0; }

    .fe-tonari{ position:relative; background:#f0eee8; color:#17181c; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; font-size:13px; font-weight:500; }
    .fe-tonari canvas{ position:absolute; inset:0; width:100%; height:100%; }
    .fe-tonari h5{ position:relative; display:flex; justify-content:space-between; margin:0; padding:12px min(5cqw, 28px) 0; font:900 min(37cqw, 112px)/1 "Murecho", "Hiragino Sans", "Noto Sans JP", sans-serif; }
    .fe-tonari [type=range]{ position:absolute; left:0; right:0; bottom:48px; width:100%; height:44px; margin:0; padding:0 min(5cqw, 28px); box-sizing:border-box; appearance:none; background:none; cursor:grab; }
    .fe-tonari [type=range]::-webkit-slider-thumb{ appearance:none; width:44px; height:44px; border:0; border-radius:50%; background-image:var(--arrows); }
    .fe-tonari [type=range]::-moz-range-thumb{ width:44px; height:44px; border:0; border-radius:50%; background-image:var(--arrows); }
    .fe-tonari{ --arrows:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 44' fill='none' stroke='%23000' stroke-width='1.5'%3E%3Cpath d='M17 17l-5 5 5 5M27 17l5 5-5 5'/%3E%3C/svg%3E"); }
    .fe-tonari button{ position:absolute; left:calc(min(5cqw, 28px) - 10px); bottom:0; height:44px; padding:0 10px; border:0; background:none; color:inherit; font:inherit; text-decoration:underline 1px; text-underline-offset:6px; cursor:pointer; }
    .fe-tonari p{ position:absolute; right:min(5cqw, 28px); bottom:0; margin:0; line-height:44px; opacity:0; visibility:hidden; transition:opacity .6s .5s; }
    .fe-tonari.plain p{ opacity:1; visibility:visible; }
    .fe-tonari button:focus-visible{ outline:2px solid; outline-offset:-5px; }
    .fe-tonari [type=range]:focus-visible{ outline:2px solid transparent; }   /* 枠は、丸のほうに出す */
    .fe-tonari [type=range]:focus-visible::-webkit-slider-thumb{ outline:2px solid #fff; box-shadow:0 0 0 4px #17181c; }
    .fe-tonari [type=range]:focus-visible::-moz-range-thumb{ outline:2px solid #fff; box-shadow:0 0 0 4px #17181c; }
    @media (prefers-reduced-motion:reduce){ .fe-tonari :is(canvas, p){ transition:none; } }`,
  js:(root) => {
    const range = root.querySelector('input'), button = root.querySelector('button');
    const plain = (on) => { root.classList.toggle('plain', on); button.textContent = on ? 'まわりをもどす' : 'まわりを消す'; };

    // 見本のため：丸が右へ着いたら、1回だけまわりを消して、種明かしをする
    let timers = [];
    const stop = () => { timers.forEach(clearTimeout); range.classList.remove('glide'); };
    const follow = () => { range.value = getComputedStyle(range).getPropertyValue('--fe-tonari-x'); timers = [setTimeout(follow, 16)]; };
    range.addEventListener('animationend', () => {
      stop();
      range.value = 100;
      timers = [setTimeout(plain, 500, true), setTimeout(plain, 3000, false)];
    });
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) range.value = 100;
    else { range.classList.add('glide'); follow(); }

    button.addEventListener('click', () => { stop(); plain(!root.classList.contains('plain')); });
    ['pointerdown', 'keydown'].forEach((type) => range.addEventListener(type, stop));

    // 絵：自分のサイトでは、ここを写真に替える（カーテンのひだ。面のかたむきで、日なたと日かげを付ける）
    const canvas = root.querySelector('canvas'), g = canvas.getContext('2d'), W = 780, H = 345, image = g.createImageData(W, H);
    const ease = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const slope = (x) => .5 * Math.sin(x * 38 + 2.2 * Math.sin(x * 9)) + .32 * Math.sin(x * 83 + 1.7 * Math.sin(x * 21 + 1)) + .18 * Math.sin(x * 171 + 2 * Math.sin(x * 34));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      const u = x / W, v = y / H, fold = slope(u + .012 * Math.sin(v * 2.6 + u * 11) + .01 * v * Math.sin(u * 40)), dusk = ease(.3, .72, u + .03 * v + fold * .035);
      const deep = .07 + .42 * Math.exp(-(((u - .5) / .17) ** 2)), weave = ((x + y) % 2 - .5) * .012 + (Math.random() - .5) * .03, k = (y * W + x) * 4;
      const lit = 1 + fold * deep * (1 + dusk) + weave * (1 + dusk * 2);
      [[238, 20], [235, 21], [226, 27]].forEach(([day, night], i) => { image.data[k + i] = (day + (night - day) * dusk) * lit + fold * 11 * dusk; });
      image.data[k + 3] = 255;
    }
    g.putImageData(image, 0, 0);
    return stop;
  },
  source:[['Wikipedia：Contrast effect（英語）', 'https://en.wikipedia.org/wiki/Contrast_effect']], checked:SEEN,
}),

/* ---------- 12. 成功・注意・エラーの色 ---------- */
WD.item({
  cls:'fe-shirase', name:'成功・注意・エラーの色を、形といっしょに決める', en:'status color and shape', tags:['アクセシビリティ','管理画面'], hint:'見え方をかえる',
  desc:'緑・黄・赤だけで伝えると、<b>色の見え方がちがう人や、白黒の印刷では、見分けにくい</b>。この緑と赤も、白黒にすると、よく似た灰色になる。状態ごとに、輪かく（丸・三角・四角）と、中の印と、短い言葉を変える。下の字を押すと、見え方を試せる。くわしくは <a href="accessibility.html#color">アクセシビリティ辞典の「色だけに頼らない」</a>と、<a href="dataviz.html#rules">グラフ・データ可視化辞典の「色覚の多様性で見てみる」</a>に。',
  prompt:'美術館の収蔵庫3室の湿度を、暗い計器の盤に並べて。1室に1つ、中から光るガラスの表示灯と、大きな数字を置いて。状態は、良い（緑）・注意（黄）・要確認（赤）の3つ。色だけにしないで、表示灯の形を、丸・三角・四角に変えて、中に、チェック・「！」・「×」の印を入れ、下に言葉も出して。SVG の feColorMatrix で、1型・2型の見え方と白黒を切りかえて、確かめられるようにして。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300&text=0123456789%25&display=swap">',
  html:`
    <dl>
      <div><dt>第一室の湿度</dt><dd class="lamp"><canvas width="176" height="176" aria-hidden="true"></canvas></dd><dd>52<small>%</small></dd><dd class="state">良い</dd></div>
      <div><dt>第二室の湿度</dt><dd class="lamp"><canvas width="176" height="176" aria-hidden="true"></canvas></dd><dd>58<small>%</small></dd><dd class="state">注意</dd></div>
      <div><dt>第三室の湿度</dt><dd class="lamp"><canvas width="176" height="176" aria-hidden="true"></canvas></dd><dd>67<small>%</small></dd><dd class="state">要確認</dd></div>
    </dl>
    <form>
      <fieldset>
        <legend>見え方</legend>
        <label><input type="radio" name="fe-shirase" value="none" checked><span>ふつう</span></label>
        <label><input type="radio" name="fe-shirase" value="p"><span>1型</span></label>
        <label><input type="radio" name="fe-shirase" value="d"><span>2型</span></label>
        <label><input type="radio" name="fe-shirase" value="g"><span>白黒</span></label>
      </fieldset>
      <button type="button" aria-pressed="true">形と言葉</button>
    </form>
    <svg width="0" height="0" aria-hidden="true">
      <filter id="fe-shirase-p"><feColorMatrix values=".152286 1.052583 -.204868 0 0  .114503 .786281 .099216 0 0  -.003882 -.048116 1.051998 0 0  0 0 0 1 0"/></filter>
      <filter id="fe-shirase-d"><feColorMatrix values=".367322 .860646 -.227968 0 0  .280085 .672501 .047413 0 0  -.01182 .04294 .968881 0 0  0 0 0 1 0"/></filter>
      <filter id="fe-shirase-g"><feColorMatrix type="saturate" values="0"/></filter>
    </svg>`,
  css:`
    /* ここが主役：0 なら、どれも同じ丸で、色だけ。1 なら、状態ごとの形（丸・三角・四角）と印と言葉 */
    @property --fe-shirase-shape{ syntax:"<number>"; inherits:true; initial-value:1; }
    .fe-shirase dl{ --fe-shirase-shape:1; transition:--fe-shirase-shape .8s cubic-bezier(.65,0,.35,1); }
    .fe-shirase.bare dl{ --fe-shirase-shape:0; }
    .fe-shirase .state{ opacity:var(--fe-shirase-shape); }

    /* 見え方を試す：画面の色を、まとめて変える */
    .fe-shirase dl{ filter:var(--view, none); }

    /* 暗い金属の盤 */
    .fe-shirase{ background:repeating-linear-gradient(90deg, #ffffff06 0 1px, #0000 1px 3px), linear-gradient(168deg, #34393a, #1a1d1e 70%), #1f2324; color:#eceeea; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; font-size:13px; font-weight:500; }
    .fe-shirase dl{ display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); height:186px; margin:0; }
    .fe-shirase dl > div{ display:grid; justify-items:center; align-content:start; padding-top:10px; }
    .fe-shirase dl > div + div{ box-shadow:-1px 0 #0009, inset 1px 0 #ffffff14; }
    .fe-shirase dt{ font-size:12px; line-height:16px; }
    .fe-shirase dd{ margin:0; font:300 44px/38px "Barlow Condensed", "Arial Narrow", sans-serif; letter-spacing:-.01em; white-space:nowrap; }
    .fe-shirase small{ margin-left:.1em; font-size:.45em; }
    .fe-shirase canvas{ display:block; width:92px; height:92px; }
    .fe-shirase .state{ font:inherit; font-weight:700; line-height:20px; letter-spacing:0; }
    .fe-shirase > svg{ position:absolute; }
    .fe-shirase form{ display:flex; justify-content:space-between; padding:0 6px; box-shadow:0 -1px #0009, inset 0 1px #ffffff14; }
    .fe-shirase fieldset{ display:flex; min-width:0; margin:0; padding:0; border:0; }
    .fe-shirase legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-shirase label{ position:relative; cursor:pointer; }
    .fe-shirase input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-shirase label span{ display:grid; place-items:center; min-width:28px; height:44px; padding:0 6px; }
    .fe-shirase input:checked + span{ text-decoration:underline 2px; text-underline-offset:7px; }
    .fe-shirase button{ height:44px; padding:0 8px; border:0; background:none; color:inherit; font:inherit; cursor:pointer; }
    .fe-shirase button::before{ content:""; display:inline-block; width:9px; height:9px; margin-right:7px; border:1.5px solid; }
    .fe-shirase button[aria-pressed=true]::before{ background:currentColor; }
    .fe-shirase :is(button:focus-visible, input:focus-visible + span){ outline:2px solid; outline-offset:-5px; }
    @container (min-width:440px){   /* 広い時は、表示灯の右に数字 */
      .fe-shirase dl > div{ grid-template-columns:104px auto; justify-content:start; justify-items:start; padding:20px 0 0 8px; }
      .fe-shirase dt{ grid-column:1 / 3; margin-left:12px; }
      .fe-shirase .lamp{ grid-row:2 / 4; } .fe-shirase canvas{ width:106px; height:106px; margin:8px 0 0 -4px; }
      .fe-shirase dd:nth-of-type(2){ align-self:end; line-height:44px; }
    }
    @media (prefers-reduced-motion:reduce){ .fe-shirase dl{ transition:none; } }`,
  js:(root) => {
    const button = root.querySelector('button'), panel = root.querySelector('dl');
    const view = (name) => {
      root.style.setProperty('--view', name === 'none' ? 'none' : `url(#fe-shirase-${name})`);
      root.querySelector(`[value=${name}]`).checked = true;
    };
    const marks = (on) => {
      root.classList.toggle('bare', !on);
      button.setAttribute('aria-pressed', String(on));
      follow();
    };

    // 絵：表示灯。形は「ふちまでの近さ」（0がふち、マイナスが内がわ）で決めて、丸から、三角・四角へ混ぜていく
    const N = 176, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
    const circle = (x, y) => Math.hypot(x, y) - .84;
    const triangle = (x, y) => { const k = Math.sqrt(3), s = .73; x = Math.abs(x) - s; y = .2 - y + s / k; if (x + k * y > 0) [x, y] = [(x - k * y) / 2, (-k * x - y) / 2]; x -= clamp(x, -2 * s, 0); return -Math.hypot(x, y) * Math.sign(y) - .2; };
    const square = (x, y) => { const a = Math.abs(x) - .62, b = Math.abs(y) - .62; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - .16; };
    const line = (x, y, [a, b, c, d]) => { const t = clamp(((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)); return Math.hypot(x - a - (c - a) * t, y - b - (d - b) * t); };
    const LAMPS = [   // [ガラスの色, まん中の光の色, 形, 印の線]
      [[4, 106, 68], [100, 212, 162], circle, [[-.27, .02, -.07, .22], [-.07, .22, .3, -.2]]],
      [[232, 138, 8], [255, 228, 132], triangle, [[0, -.24, 0, .16], [0, .37, 0, .38]]],
      [[226, 38, 20], [255, 148, 106], square, [[-.22, -.22, .22, .22], [.22, -.22, -.22, .22]]],
    ].map(([color, hot, shape, lines], k) => {
      const field = (f) => Float32Array.from({ length:N * N }, (_, p) => f((p % N - N / 2 + .5) * 2.3 / N, (Math.floor(p / N) - N / 2 + .5) * 2.3 / N));
      const g = root.querySelectorAll('canvas')[k].getContext('2d');
      return { color, hot, g, image:g.createImageData(N, N), from:field(circle), to:field(shape), mark:field((x, y) => Math.min(...lines.map((l) => line(x, y, l)))) };
    });
    const paint = (t) => LAMPS.forEach(({ color, hot, g, image, from, to, mark }) => {
      const near = from.map((d, p) => d + (to[p] - d) * t);
      for (let p = N; p < N * N - N; p++){
        const d = near[p], x = (p % N - N / 2) * 2.3 / N, y = (Math.floor(p / N) - N / 2) * 2.3 / N, out = image.data, q = p * 4;
        let nx = near[p + 1] - near[p - 1], ny = near[p + N] - near[p - N];
        const m = Math.hypot(nx, ny) || 1, lamp = [0, 0, 0];
        nx /= m; ny /= m;
        let alpha = 1;
        if (d > 0){   // 盤にもれる光と、ふちの影
          const shade = Math.exp(-((d / .03) ** 2)) * .8;
          alpha = Math.max(shade, Math.exp(-d / .16) * .5 * ease(0, .3, 1.15 - Math.max(Math.abs(x), Math.abs(y))));
          for (let i = 0; i < 3; i++) lamp[i] = alpha === shade ? 4 : color[i];
        } else if (d > -.085){   // 金属のふち
          const r = (d + .0425) / .0425, l = -nx * r * .5 - ny * r * .75 + Math.sqrt(1 - r * r) * .42, gray = 16 + 135 * ease(.1, 1, l) ** 1.8 + 90 * ease(.9, 1, l), c = ease(.2, 1, -r) * .6;
          for (let i = 0; i < 3; i++) lamp[i] = gray + (color[i] - gray) * c;
        } else {   // ガラス：まん中の電球の光と、形にそった細いみぞ
          const deep = -d - .085, rib = Math.sin(deep * 78), glow = Math.exp(-(x * x + y * y) / .3), body = (.3 + .62 * clamp(deep / .75) + .3 * glow) * (1 + rib * .085);
          const shine = Math.exp(-(((deep - .05) / .016) ** 2)) * ease(.35, 1, -nx * .5 - ny * .86) * .75, ink = ease(.058, .034, mark[p]) * t * .95;
          for (let i = 0; i < 3; i++){ const c = color[i] * body, v = (c + (hot[i] - c) * glow * (.8 + rib * .1)) * (.35 + .65 * ease(0, .1, deep)), w = v + (255 - v) * shine; lamp[i] = w + (13 - w) * ink; }
        }
        out[q] = lamp[0]; out[q + 1] = lamp[1]; out[q + 2] = lamp[2]; out[q + 3] = alpha * 255;
      }
      g.putImageData(image, 0, 0);
    });

    // CSS が動かしている数（0〜1）を読んで、表示灯を描く
    let wait = 0;
    const follow = () => {
      clearTimeout(wait);
      paint(Number(getComputedStyle(panel).getPropertyValue('--fe-shirase-shape')));
      if (panel.getAnimations().length) wait = setTimeout(follow, 16);
    };

    // 見本のため：開いた時は、色だけで始める。2型の見え方にして、形と言葉を足して、もどす
    let timers = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) follow();
    else {
      marks(false);
      timers = [setTimeout(view, 1100, 'd'), setTimeout(marks, 2400, true), setTimeout(() => { view('none'); stop(); }, 4400)];
    }
    root.addEventListener('change', (e) => {
      if (timers.length){ stop(); marks(true); }   // 見せている途中で押されたら、形と言葉を出しておく
      view(e.target.value);
    });
    button.addEventListener('click', () => { stop(); marks(root.classList.contains('bare')); });
    return () => { stop(); clearTimeout(wait); };
  },
  source:[['WCAG 2.1 解説書の日本語訳（色の使用）', 'https://waic.jp/translations/WCAG21/Understanding/use-of-color.html'], ['Machado ほか：色覚の見え方の計算（英語）', 'https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html']], checked:SEEN,
  meta:[['試す時の注意', '見え方は、計算したおおよその色。人によって、見え方の強さはちがう']],
}),

] });
})();
