/* 配色・タイポグラフィ辞典 — あとから足した項目（見本とコードを1つの元から作る。WD は data/web-design-core.js） */
(function(){
const SEEN = '2026-12-29';   // 出典を確かめた日

/* ==================== 文字組み ==================== */
WD.add('typo', { before:'用語集', title:'文字組みを、作りこむ', note:'雑誌・ポスター・値札・新聞で見る組み方を、CSSだけで作ります。どれも、ある・ないを切りかえて比べられます。', items:[

/* ---------- 1. ドロップキャップ ---------- */
WD.item({
  cls:'fe-dropcap', name:'最初の1字を大きくする（ドロップキャップ）', en:'drop cap', tags:['読み物','書き出し'], hint:'大きさを選ぶ',
  desc:'書き出しの1字を<b>2〜4行分の大きさ</b>にして、文を横に回りこませる。「ここから読む」がひと目で分かり、長い文の入口になる。使うのは1つの記事に1回だけ。字の上下を、行の上下に合わせるときれい。',
  prompt:'庭の会報の書き出しを、最初の1字だけ4行分の大きさにして（ドロップキャップ）。本文は14px・行の高さ26px。大きい字は float: left で置き、font-size を「行の高さ×3＋本文の1字分」にして、字の上を1行目、下を4行目にそろえて。字の中は、苔のような緑の点の模様で塗って。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@800&display=swap&text=%E8%8B%94%E3%81%AE%E5%BA%AD%E3%81%A0%E3%82%88%E3%82%8A">`,
  html:`
    <h5>苔の庭だより</h5>
    <p><span class="cap">苔</span>を見に行く朝は、長ぐつをはく。雨のあとがいい。石段は右はしだけが青く、しゃがむと、指の先ほどの森がある。</p>
    <fieldset>
      <legend>1字目</legend>
      <label><input type="radio" name="fe-dropcap" value="1"><span>そのまま</span></label>
      <label><input type="radio" name="fe-dropcap" value="2"><span>2行分</span></label>
      <label><input type="radio" name="fe-dropcap" value="3"><span>3行分</span></label>
      <label><input type="radio" name="fe-dropcap" value="4" checked><span>4行分</span></label>
    </fieldset>`,
  css:`
    .fe-dropcap{
      --n:4;            /* 何行分の大きさにするか */
      --size:14px;      /* 本文の字 */
      --line:26px;      /* 本文の行の高さ */
      --moss:#2f6a26; --ink:#1c2b17; --leaf:#e3eed2;
    }

    /* ここが主役：字の大きさ＝行の高さ×(行の数−1)＋本文の1字。上に、行のすき間の半分をあける */
    .fe-dropcap .cap{
      float:left;
      font-size:calc((var(--n) - 1) * var(--line) + var(--size));
      line-height:1;
      margin:calc((var(--line) - var(--size)) / 2) 10px 0 0;
      animation:fe-dropcap-grow .9s .2s cubic-bezier(.2,.8,.2,1) backwards;
    }
    @keyframes fe-dropcap-grow{ from{ font-size:var(--size); } }
    .fe-dropcap.n1 .cap{ float:none; margin:0; font-size:inherit; line-height:inherit; }

    /* 字の中だけに、苔の模様を見せる */
    .fe-dropcap .cap{
      color:var(--moss); font-weight:800; -webkit-text-fill-color:transparent; -webkit-background-clip:text; background-clip:text;
      background-image:radial-gradient(circle, #a9cc4c 0 1.2px, #0000 2.4px), radial-gradient(circle, #6fa737 0 2.4px, #0000 4px), radial-gradient(circle, #1f4f1d 0 2px, #0000 4px), linear-gradient(var(--moss) 0 0);
      background-size:11px 13px, 13px 9px, 17px 11px, auto;
      background-position:2px 5px, 6px 1px, 9px 7px;
    }

    .fe-dropcap{ display:grid; grid-template:1fr 44px / 1fr 40px; background:var(--leaf); color:var(--ink); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fe-dropcap p{ margin:0; padding:13px 14px 0 16px; font-size:var(--size); font-weight:500; line-height:var(--line); text-align:justify; }
    .fe-dropcap h5{ display:grid; place-items:center; grid-column:2; grid-row:1; margin:0; background:var(--moss); color:#fff; font-size:17px; font-weight:800; line-height:1; letter-spacing:.3em; writing-mode:vertical-rl; }
    .fe-dropcap fieldset{ grid-column:1 / -1; display:flex; min-width:0; margin:0; padding:0; border:0; background:var(--ink); color:#fff; font-size:14px; font-weight:500; }
    .fe-dropcap legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-dropcap label{ position:relative; flex:1; cursor:pointer; }
    .fe-dropcap input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-dropcap label span{ display:grid; place-items:center; height:44px; }
    .fe-dropcap input:checked + span{ background:#b9d85f; color:var(--ink); }
    .fe-dropcap input:focus-visible + span{ outline:3px solid #fff; outline-offset:-5px; }
    .fe-dropcap input:checked:focus-visible + span{ outline-color:var(--ink); }
    @container (min-width:400px){ .fe-dropcap p{ --size:17.5px; --line:31px; padding:15px 20px 0 22px; } }
    @media (prefers-reduced-motion:reduce){ .fe-dropcap .cap{ animation:none; } }`,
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
  desc:'縦書きにすると、14 や 30 のような半角の数字は<b>横に寝てしまう</b>。その数字だけを1字分の中に立てて並べる組み方で、日付や時刻が、首をかしげずに読める。1字分に押しこむので、2けたまでが読みやすい。',
  prompt:'盆踊りのお知らせを縦書き（writing-mode: vertical-rl）で作って。「8月14日（土）」「午後6時30分」の数字は span で囲み、text-combine-upright: all で、1字分の中に立てて並べて。開いた時は、寝ていた数字が1つずつ0.5秒で起き上がるように。右に、題を書いた赤と白の提灯を大きく置いて。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Yuji+Syuku&display=swap&text=%E7%9B%86%E8%B8%8A%E3%82%8A">`,
  html:`
    <div class="night">
      <h5>盆踊り</h5>
      <p><span class="n">8</span>月<span class="n">14</span>日（土）</p>
      <p>午後<span class="n">6</span>時<span class="n">30</span>分</p>
    </div>
    <fieldset>
      <legend>数字の向き</legend>
      <label><input type="radio" name="fe-tcy" value="up" checked><span>立てる</span></label>
      <label><input type="radio" name="fe-tcy" value="lie"><span>寝たまま</span></label>
    </fieldset>`,
  css:`
    .fe-tcy{ --night:#0e2c3d; --red:#d12c1a; --paper:#ffe8b8; --ink:#1d1712; }
    .fe-tcy .night{ writing-mode:vertical-rl; }

    /* ここが主役：囲んだ数字を、1字分の中に立てて並べる */
    .fe-tcy .n{ text-combine-upright:all; }
    .fe-tcy.lie .n{ text-combine-upright:none; }   /* 比べるため：何もしない縦書き */

    /* 開いた時に、寝ていた数字が起き上がる */
    .fe-tcy:not(.lie) .n{ display:inline-block; animation:fe-tcy-rise .5s calc(.5s + var(--i) * .2s) cubic-bezier(.3,1.5,.5,1) backwards; }
    .fe-tcy .n:nth-of-type(1){ --i:0; } .fe-tcy .n:nth-of-type(2){ --i:1; }
    .fe-tcy p + p .n:nth-of-type(1){ --i:2; } .fe-tcy p + p .n:nth-of-type(2){ --i:3; }
    @keyframes fe-tcy-rise{ from{ transform:rotate(90deg); } }

    .fe-tcy{ display:grid; grid-template-rows:1fr 44px; background:var(--night); color:#fff; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }
    .fe-tcy .night{ display:flex; flex-direction:column; justify-content:center; gap:14px; padding-top:14px; }
    .fe-tcy p{ margin:0; font-size:23px; font-weight:900; line-height:1.5; }

    /* 提灯：紙・赤い帯・竹の骨・上と下の輪 */
    .fe-tcy h5{
      position:relative; display:grid; place-items:center; width:112px; height:146px; margin:2px 0 0 4px; border-radius:50% / 34%;
      background:
        repeating-linear-gradient(#0000 0 9px, #7a3b1233 9px 10px),
        radial-gradient(closest-side, #fff8e6 30%, #0000 110%),
        linear-gradient(var(--red) 24px, var(--paper) 0 calc(100% - 24px), var(--red) 0);
      color:var(--ink); font:400 34px/1 "Yuji Syuku", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.04em;
    }
    .fe-tcy h5::before, .fe-tcy h5::after{ content:""; position:absolute; left:50%; width:52px; height:10px; margin-left:-26px; border-radius:3px; background:var(--ink); }
    .fe-tcy h5::before{ top:-5px; } .fe-tcy h5::after{ bottom:-5px; }

    .fe-tcy fieldset{ display:flex; min-width:0; margin:0; padding:0; border:0; background:var(--paper); color:var(--ink); font-size:14px; font-weight:700; }
    .fe-tcy legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-tcy label{ position:relative; flex:1; cursor:pointer; }
    .fe-tcy input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-tcy label span{ display:grid; place-items:center; height:44px; }
    .fe-tcy input:checked + span{ background:var(--red); color:#fff; }
    .fe-tcy input:focus-visible + span{ outline:3px solid var(--ink); outline-offset:-5px; }
    .fe-tcy input:checked:focus-visible + span{ outline-color:#fff; }
    @media (prefers-reduced-motion:reduce){ .fe-tcy .n{ animation:none !important; } }`,
  js:(root) => {
    root.addEventListener('change', (e) => root.classList.toggle('lie', e.target.value === 'lie'));
  },
  source:[['Web Platform Status（text-combine-upright）', 'https://webstatus.dev/features/text-combine-upright'], ['MDN text-combine-upright', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/text-combine-upright']], checked:SEEN,
  meta:[['使えるブラウザ', '2022年3月から、主なブラウザの全部で使える']],
}),

] });
})();
