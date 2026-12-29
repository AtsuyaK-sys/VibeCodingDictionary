/* 配色・タイポグラフィ辞典 — あとから足した項目（見本とコードを1つの元から作る。WD は data/web-design-core.js） */
(function(){
const SEEN = '2026-12-29';   // 出典を確かめた日

/* ==================== 文字組み ==================== */
WD.add('typo', { before:'用語集', title:'文字組みを、作りこむ', note:'雑誌・ポスター・値札・新聞で見る組み方を、CSSだけで作ります。どれも、ある・ないを切りかえて比べられます。', items:[

/* ---------- 1. ドロップキャップ ---------- */
WD.item({
  cls:'fe-dropcap', name:'最初の1字を大きくする（ドロップキャップ）', en:'drop cap', tags:['読み物','書き出し'], hint:'行の数を選ぶ',
  desc:'書き出しの1字を<b>2〜4行分の大きさ</b>にして、文を横に回りこませる。「ここから読む」がひと目で分かり、長い文の入口になる。使うのは1つの記事に1回だけ。字の上下を、行の上下に合わせるときれい。',
  prompt:'文芸誌の短編の書き出しを、最初の1字だけ4行分の大きさにして（ドロップキャップ）。本文は明朝で13.5px・行の高さ25px。大きい字は float: left で置き、font-size を「行の高さ×3＋本文の1字分」にして、字の上を1行目、下を4行目にそろえて。大きい字だけ深い緑にして、ほかの飾りは付けないで。',
  html:`
    <header><h5>石段の青</h5><span>118</span></header>
    <p><span class="cap">苔</span>を見に行く朝は、長ぐつをはく。雨のあとがいい。石段は右はしだけが青く、しゃがむと、指の先ほどの森がある。</p>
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
      --line:25px;      /* 本文の行の高さ */
      --paper:#e3e9e5; --ink:#17211d; --moss:#1d5a41;
    }

    /* ここが主役：字の大きさ＝行の高さ×(行の数−1)＋本文の1字。上に、行のすき間の半分をあける */
    .fe-dropcap .cap{
      float:left;
      font-size:calc((var(--n) - 1) * var(--line) + var(--size));
      line-height:1;
      margin:calc((var(--line) - var(--size)) / 2) 11px 0 0;
      color:var(--moss);
      animation:fe-dropcap-grow 1s .3s cubic-bezier(.2,.7,.1,1) backwards;
    }
    @keyframes fe-dropcap-grow{ from{ font-size:var(--size); color:var(--ink); } }
    .fe-dropcap.n1 .cap{ float:none; margin:0; font-size:inherit; line-height:inherit; }

    .fe-dropcap{ padding:0 22px; background:var(--paper); color:var(--ink); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; font-weight:500; }
    .fe-dropcap header{ display:flex; justify-content:space-between; padding:11px 0 6px; border-bottom:1px solid #17211d40; font-size:12px; line-height:1.4; }
    .fe-dropcap h5{ margin:0; font:inherit; letter-spacing:.16em; }
    .fe-dropcap p{ margin:9px 0 0; font-size:var(--size); line-height:var(--line); text-align:justify; }

    .fe-dropcap fieldset{ position:absolute; left:22px; bottom:0; display:flex; align-items:center; margin:0; padding:0; border:0; font-size:13px; }
    .fe-dropcap legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-dropcap label{ position:relative; cursor:pointer; } .fe-dropcap legend + label{ margin-left:-18px; }
    .fe-dropcap input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-dropcap label span{ display:grid; place-items:center; width:44px; height:44px; background:linear-gradient(var(--moss) 0 0) 50% 32px / 0 1px no-repeat; transition:background-size .3s cubic-bezier(.2,.7,.1,1); }
    .fe-dropcap input:checked + span{ background-size:18px 1px; color:var(--moss); }
    .fe-dropcap input:focus-visible + span{ outline:2px solid var(--moss); outline-offset:-7px; }
    .fe-dropcap i{ font-style:normal; }
    @container (min-width:400px){ .fe-dropcap :is(header, p){ --size:16px; --line:29px; margin-inline:16px; } .fe-dropcap fieldset{ left:38px; } }
    @media (prefers-reduced-motion:reduce){ .fe-dropcap .cap{ animation:none; } .fe-dropcap label span{ transition:none; } }`,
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
  prompt:'弦楽四重奏の演奏会のちらしを、縦書き（writing-mode: vertical-rl）で作って。右に小さく題、真ん中に「3月14日」を枠の高さいっぱいの大きな明朝、左に「（日）午後6時30分」を小さく。数字は span で囲み、text-combine-upright: all で、1字分の中に立てて並べて。地は深いワイン色、字はうすい桃色で。',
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
    .fe-tcy, .fe-tcy article{ writing-mode:vertical-rl; }

    /* ここが主役：囲んだ数字を、1字分の中に立てて並べる */
    .fe-tcy .n{ text-combine-upright:all; }
    .fe-tcy.lie .n{ text-combine-upright:none; }   /* 比べるため：何もしない縦書き */

    /* 開いた時に、寝ていた数字が起き上がる */
    .fe-tcy:not(.lie) .n{ display:inline-block; animation:fe-tcy-rise .7s .5s cubic-bezier(.65,0,.35,1) backwards; }
    .fe-tcy:not(.lie) .n + .n{ animation-delay:.7s; }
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
    root.addEventListener('change', (e) => root.classList.toggle('lie', e.target.value === 'lie'));
  },
  source:[['Web Platform Status（text-combine-upright）', 'https://webstatus.dev/features/text-combine-upright'], ['MDN text-combine-upright', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/text-combine-upright']], checked:SEEN,
  meta:[['使えるブラウザ', '2022年3月から、主なブラウザの全部で使える']],
}),

/* ---------- 3. 助詞を小さく ---------- */
WD.item({
  cls:'fe-joshi', name:'「の」「は」だけ小さくする見出し', en:'smaller Japanese particles in headings', tags:['見出し','ポスター'], hint:'つまみを動かす',
  desc:'大きな見出しの中の「の・は・を・に」などの<b>助詞だけを、少し小さくする</b>。伝えたい言葉が先に目に入り、行も引きしまる。下の線は、ほかの字とそろえる。短い見出しやポスター向きで、長い文や本文には使わない。',
  prompt:'建築誌の特集の扉を作って。「屋根の下は森」を2行、枠の幅いっぱいの太いゴシックで置き、助詞の「の」と「は」だけを60%の大きさに。助詞は span で囲み、font-size を em で書いて、下の線をほかの字とそろえて。開いた時は、同じ大きさから0.9秒で小さくなるように。地は深い緑、字は白に近い緑の2色だけで。',
  html:`
    <h5>屋根<span>の</span><br>下<span>は</span>森</h5>
    <label>助詞<input type="range" min="50" max="100" value="60"><output>60%</output></label>`,
  css:`
    .fe-joshi{ --small:60; --cedar:#0f3a2d; --fog:#dfeae0; }

    /* ここが主役：助詞だけを小さくする。em で書くので、見出しの大きさを変えても比率が残る */
    .fe-joshi h5 span{ font-size:calc(var(--small) * .01em); animation:fe-joshi-small .9s .6s cubic-bezier(.65,0,.35,1) backwards; }
    @keyframes fe-joshi-small{ from{ font-size:1em; } }

    .fe-joshi{ background:var(--cedar); color:var(--fog); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }
    .fe-joshi h5{ margin:0; padding:6px 0 0 14px; font-size:min(31cqw, 96px); font-weight:900; line-height:1; letter-spacing:-.05em; white-space:nowrap; }

    .fe-joshi label{ position:absolute; inset:auto 18px 0; display:flex; align-items:center; gap:14px; font-size:13px; font-weight:500; white-space:nowrap; }
    .fe-joshi output{ min-width:34px; text-align:right; font-variant-numeric:tabular-nums; }
    .fe-joshi input{ flex:1; min-width:0; height:44px; margin:0; appearance:none; background:linear-gradient(#dfeae080 0 0) center / 100% 1px no-repeat; cursor:pointer; }
    .fe-joshi input::-webkit-slider-thumb{ appearance:none; width:13px; height:13px; border-radius:50%; background:var(--fog); }
    .fe-joshi input::-moz-range-thumb{ width:13px; height:13px; border:0; border-radius:50%; background:var(--fog); }
    .fe-joshi input:focus-visible{ outline:2px solid var(--fog); outline-offset:-6px; }
    @media (prefers-reduced-motion:reduce){ .fe-joshi h5 span{ animation:none; } }`,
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
  desc:'「1970年のLPを」のように、日本語と英語・数字が混ざる文で、<b>境目に1字の8分の1だけ、すき間を入れる</b>。半角の空白を打たなくてよいので、文を写しても空白が残らない。何も書かないと、詰まったまま。使えない古いブラウザでも、詰まって出るだけで読める。',
  prompt:'真空管アンプの商品ページの大きな見出し「1970年のLPを30Wで。」で、日本語と英数字の間に、少しだけすき間をあけて。文の中に空白は打たず、CSSの text-autospace: normal を使って。ページ全体の本文に効くように、body に書いて。',
  html:`
    <h5>真空管アンプ<span>M-30</span></h5>
    <p>1970年のLPを<br>30Wで。</p>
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
    .fe-aki p{ position:relative; margin:12px 0 0 18px; font-size:min(12.6cqw, 56px); line-height:1.62; letter-spacing:-.02em; white-space:nowrap; }

    /* 見本のため：すき間の両はしに、細い線を下ろす */
    .fe-aki mark{ position:absolute; box-sizing:border-box; width:.125em; height:12px; margin:-6px 0 0 -.125em; border:solid var(--glow); border-width:0 1px; background:none; animation:fe-aki-open .6s .5s cubic-bezier(.65,0,.35,1) backwards; }
    @keyframes fe-aki-open{ from{ width:1px; margin-left:-1px; } }

    .fe-aki fieldset{ position:absolute; inset:auto 20px 0; display:flex; gap:22px; min-width:0; margin:0; padding:0; border:0; border-top:1px solid #11191d40; font-size:13px; }
    .fe-aki legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-aki label{ position:relative; cursor:pointer; }
    .fe-aki input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-aki label span{ display:grid; place-items:center; height:44px; margin-top:-1px; border-top:2px solid transparent; }
    .fe-aki input:checked + span{ border-color:var(--ink); font-weight:700; }
    .fe-aki input:focus-visible + span{ outline:2px solid var(--glow); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fe-aki mark{ animation:none; } }`,
  js:(root) => {
    const p = root.querySelector('p');

    // 見本のため：日本語と英数字の境目をさがして、線を置く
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
          mark.style.left = box.left - base.left + 'px';
          mark.style.top = box.bottom - base.top + 'px';
          marks.push(mark);
        }
      });
      p.append(...marks);
    };
    root.addEventListener('change', (e) => { root.classList.toggle('tight', e.target.value === 'tight'); show(); });
    addEventListener('resize', show);
    document.fonts.ready.then(show);
    return () => removeEventListener('resize', show);
  },
  source:[['MDN text-autospace（英語）', 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/text-autospace'], ['CSS Text Level 4（すき間の幅）', 'https://drafts.csswg.org/css-text-4/']], checked:SEEN,
  meta:[['使えるブラウザ', 'normal は、Safari 18.4、Chrome・Edge 140、Firefox 145 から（2025年11月に、主なブラウザの全部がそろった）']],
}),


] });
})();
