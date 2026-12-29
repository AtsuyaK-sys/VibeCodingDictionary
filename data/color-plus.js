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

/* ---------- 3. 助詞を小さく ---------- */
WD.item({
  cls:'fe-joshi', name:'「の」「は」だけ小さくする見出し', en:'smaller Japanese particles in headings', tags:['見出し','ポスター'], hint:'つまみを動かす',
  desc:'大きな見出しの中の「の・は・を・に」などの<b>助詞だけを、少し小さくする</b>。伝えたい言葉が先に目に入り、行も引きしまる。下の線は、ほかの字とそろえる。短い見出しやポスター向きで、長い文や本文には使わない。',
  prompt:'朝市のポスターの見出し「港の朝は早い。」で、助詞の「の」と「は」だけを64%の大きさにして。助詞は span で囲み、font-size を em で書き、下の線はほかの字とそろえて。開いた時は、同じ大きさから0.6秒で小さくなるように。つまみで50〜100%に変えられて、右に赤い鯛の絵を大きく置いて。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&display=swap&text=%E6%B8%AF%E3%81%AE%E6%9C%9D%E3%81%AF%E6%97%A9%E3%81%84%E3%80%82">`,
  html:`
    <svg viewBox="0 0 220 130" aria-hidden="true">
      <path class="fin" d="M52 34C74 2 128-4 160 30l-6 16-90 2zM92 104l6 24 40-22zM182 60l38-44c-8 30-8 62 2 96l-42-34z"/>
      <path class="body" d="M4 74C22 34 76 14 128 30c26 8 46 20 66 34-18 20-38 34-66 42C76 120 26 108 4 74z"/>
      <path class="belly" d="M10 82c22 26 70 32 112 22 20-5 34-12 48-22-34 10-70 14-104 10-22-3-40-6-56-10z"/>
      <path class="line" d="M62 38c14 20 14 44 2 66M4 74c8 2 14 3 22 2M88 52q8 6 0 12M108 48q8 6 0 12M128 50q8 6 0 12M98 66q8 6 0 12M118 66q8 6 0 12M138 66q8 6 0 12"/>
      <path class="fin" d="M74 78c12-6 26-4 34 6-10 6-24 6-34-6z"/>
      <circle cx="38" cy="58" r="9" fill="#fff"/><circle cx="37" cy="58" r="5"/>
    </svg>
    <h5>港<i>の</i>朝<i>は</i><br>早い。</h5>
    <p>日曜の朝市　5時30分から</p>
    <label>助詞の大きさ<input type="range" min="50" max="100" value="64"><output>64%</output></label>`,
  css:`
    .fe-joshi{ --small:64; --sea:#a4dbe0; --navy:#0a2342; --tai:#e8402a; background:var(--sea); color:var(--navy); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }

    /* ここが主役：助詞だけを小さくする。em で書くので、見出しの大きさを変えても比率が残る */
    .fe-joshi i{ font-size:calc(var(--small) * .01em); font-style:normal; animation:fe-joshi-small .6s .7s cubic-bezier(.3,1.3,.5,1) backwards; }
    @keyframes fe-joshi-small{ from{ font-size:1em; } }

    .fe-joshi h5{ position:relative; margin:0; padding:8px 0 0 15px; font:400 60px/1.16 "Dela Gothic One", "Hiragino Sans", "Noto Sans JP", sans-serif; white-space:nowrap; }
    .fe-joshi p{ position:absolute; left:17px; bottom:53px; margin:0; font-size:13px; font-weight:900; line-height:1.4; }

    .fe-joshi svg{ position:absolute; left:max(168px, 100% - 146px); bottom:52px; width:172px; }
    .fe-joshi .body{ fill:var(--tai); } .fe-joshi .fin{ fill:#b92a1b; } .fe-joshi .belly{ fill:#ffd9c7; }
    .fe-joshi .line{ fill:none; stroke:#b92a1b; stroke-width:4; stroke-linecap:round; }

    .fe-joshi label{ position:absolute; inset:auto 0 0; display:flex; align-items:center; gap:10px; height:44px; padding:0 15px; background:var(--navy); color:#fff; font-size:13px; font-weight:700; white-space:nowrap; }
    .fe-joshi input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--tai); cursor:pointer; }
    .fe-joshi input:focus-visible{ outline:3px solid #fff; outline-offset:-6px; }
    .fe-joshi output{ min-width:38px; text-align:right; font-variant-numeric:tabular-nums; }
    @container (min-width:400px){ .fe-joshi h5{ font-size:66px; line-height:1.1; } .fe-joshi svg{ left:calc(100% - 206px); width:212px; } }
    @media (prefers-reduced-motion:reduce){ .fe-joshi i{ animation:none; } }`,
  js:(root) => {
    const input = root.querySelector('input'), output = root.querySelector('output');
    input.addEventListener('input', () => {
      root.style.setProperty('--small', input.value);
      output.textContent = input.value + '%';
    });
  },
}),

/* ---------- 4. 日本語と英数字の間 ---------- */
WD.item({
  cls:'fe-aki', name:'日本語と英語の間を、少しあける（text-autospace）', en:'text-autospace', tags:['和欧混植','新しめ'], hint:'あける・詰める',
  desc:'「USB-Cで充電」のように、日本語と英語・数字が混ざる文で、<b>境目に1字の8分の1だけ、すき間を入れる</b>。半角の空白を打たなくてよいので、文を写しても空白が残らない。何も書かないと、詰まったまま。使えない古いブラウザでも、詰まって出るだけで読める。',
  prompt:'ランタンの商品ページの説明文「LEDが40時間、USB-Cで充電、重さは390g。」で、日本語と英数字の間に、少しだけすき間をあけて。文の中に空白は打たず、CSSの text-autospace: normal を使って。ページ全体の本文に効くように、body に書いて。',
  html:`
    <svg viewBox="0 0 100 170" aria-hidden="true">
      <path d="M22 62C10 8 90 8 78 62" fill="none" stroke="#1f3a2e" stroke-width="5"/>
      <path class="dark" d="M30 40h40l8 16H22zM42 30h16v12H42zM24 128h52l8 16v16H16v-16z"/>
      <path fill="#fff7dc" d="M27 58h46l5 68H22z"/>
      <path fill="#ffd64a" d="M50 70c14 18 16 26 16 34a16 16 0 0 1-32 0c0-8 2-16 16-34z"/><path fill="#fff" d="M50 88c6 8 7 12 7 16a7 7 0 0 1-14 0c0-4 1-8 7-16z"/>
      <path d="M39 58l-3 68M61 58l3 68" stroke="#1f3a2e" stroke-width="2.5"/><circle cx="50" cy="150" r="5" fill="#f28a1f"/>
    </svg>
    <h5>夜ふかしランタン</h5>
    <p>LEDが40時間、<br>USB-Cで充電、<br>重さは390g。</p>
    <fieldset>
      <legend>和文と英数字の間</legend>
      <label><input type="radio" name="fe-aki" value="open" checked><span>少しあける</span></label>
      <label><input type="radio" name="fe-aki" value="tight"><span>詰まったまま</span></label>
    </fieldset>`,
  css:`
    .fe-aki{ --tent:#f28a1f; --pine:#1f3a2e; --ink:#23150a; background:var(--tent); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }

    /* ここが主役：日本語と英数字の境目に、すき間を入れる（何も書かないと、詰まったまま） */
    .fe-aki p{ text-autospace:normal; }
    .fe-aki.tight p{ text-autospace:no-autospace; }

    .fe-aki h5{ margin:0; padding:15px 0 0 16px; font-size:15px; font-weight:900; line-height:1.5; }
    .fe-aki p{ position:relative; width:max-content; margin:4px 0 0 16px; font-size:26px; font-weight:700; line-height:44px; }

    /* 見本のため：できたすき間の下に、白い三角を置く */
    .fe-aki mark{ position:absolute; width:12px; height:8px; margin:36px 0 0 -8px; background:#fff; clip-path:polygon(50% 0, 100% 100%, 0 100%); animation:fe-aki-in .4s calc(.5s + var(--i) * .1s) cubic-bezier(.3,1.6,.5,1) backwards; }
    @keyframes fe-aki-in{ from{ opacity:0; transform:translateY(8px); } }

    .fe-aki svg{ position:absolute; right:3px; bottom:44px; height:150px; }
    .fe-aki .dark{ fill:var(--pine); }
    .fe-aki fieldset{ position:absolute; inset:auto 0 0; display:flex; min-width:0; margin:0; padding:0; border:0; background:var(--pine); color:#fff; font-size:14px; font-weight:700; }
    .fe-aki legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-aki label{ position:relative; flex:1; cursor:pointer; }
    .fe-aki input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-aki label span{ display:grid; place-items:center; height:44px; }
    .fe-aki input:checked + span{ background:#fff; color:var(--pine); box-shadow:inset 0 0 0 4px var(--pine); }
    .fe-aki input:focus-visible + span{ outline:3px solid var(--tent); outline-offset:-4px; }
    @container (min-width:400px){ .fe-aki h5{ font-size:17px; padding-left:24px; } .fe-aki p{ margin-left:24px; font-size:33px; } .fe-aki svg{ right:24px; } }
    @media (prefers-reduced-motion:reduce){ .fe-aki mark{ animation:none; } }`,
  js:(root) => {
    const p = root.querySelector('p');

    // 見本のため：日本語と英数字の境目をさがして、三角を置く
    const show = () => {
      root.querySelectorAll('mark').forEach((m) => m.remove());
      if (root.classList.contains('tight') || !CSS.supports('text-autospace', 'normal')) return;
      const base = p.getBoundingClientRect(), range = document.createRange(), marks = [];
      [...p.childNodes].filter((n) => n.nodeType === 3).forEach((node) => {
        const edge = /[ぁ-んァ-ヶ一-龠](?=[A-Za-z0-9])|[A-Za-z0-9](?=[ぁ-んァ-ヶ一-龠])/g;
        for (let hit; (hit = edge.exec(node.data));){
          range.setStart(node, hit.index + 1);
          range.setEnd(node, hit.index + 2);
          const box = range.getBoundingClientRect(), mark = document.createElement('mark');
          mark.style.cssText = `left:${box.left - base.left}px; top:${Math.round((box.top + box.height / 2 - base.top - 22) / 44) * 44}px; --i:${marks.length}`;
          marks.push(mark);
        }
      });
      p.append(...marks);
    };
    root.addEventListener('change', (e) => { root.classList.toggle('tight', e.target.value === 'tight'); show(); });
    document.fonts.ready.then(show);
  },
  source:[['MDN text-autospace（英語）', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-autospace'], ['CSS Text Level 4（すき間の幅）', 'https://drafts.csswg.org/css-text-4/']], checked:SEEN,
  meta:[['使えるブラウザ', 'normal は、Safari 18.4、Chrome・Edge 140、Firefox 145 から（2025年11月に、主なブラウザの全部がそろった）']],
}),

] });
})();
