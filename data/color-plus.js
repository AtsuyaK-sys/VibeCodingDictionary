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
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500&display=swap&text=%E7%9F%B3%E6%AE%B5%E3%81%AE%E9%9D%9218%E8%8B%94%E3%82%92%E8%A6%8B%E3%81%AB%E8%A1%8C%E3%81%8F%E6%9C%9D%E3%81%AF%E3%80%81%E9%95%B7%E3%81%90%E3%81%A4%E3%80%82%E9%9B%A8%E3%81%82%E3%81%A8%E3%81%8C%E3%81%84%E5%8F%B3%E3%81%97%E3%81%A0%E3%81%91%E3%82%83%E3%82%80%E6%8C%87%E5%85%88%E3%81%BB%E3%81%A9%E6%A3%AE%E3%82%8B234%E5%88%86">`,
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
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@900&display=swap&text=%E5%B1%8B%E6%A0%B9%E3%81%AE%E4%B8%8B%E3%81%AF%E6%A3%AE">`,
  html:`
    <h5>屋根<span>の</span><br>下<span>は</span>森</h5>
    <label>助詞<input type="range" min="50" max="100" value="60"><output>60%</output></label>`,
  css:`
    .fe-joshi{ --small:60; --cedar:#0f3a2d; --fog:#dfeae0; }

    /* ここが主役：助詞だけを小さくする。em で書くので、見出しの大きさを変えても比率が残る */
    .fe-joshi h5 span{ font-size:calc(var(--small) * .01em); animation:fe-joshi-small .9s .6s cubic-bezier(.65,0,.35,1) backwards; }
    @keyframes fe-joshi-small{ from{ font-size:1em; } }

    .fe-joshi{ background:var(--cedar); color:var(--fog); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }
    .fe-joshi h5{ margin:0; padding:6px 0 0 14px; font-size:min(31cqw, 88px); font-weight:900; line-height:1; letter-spacing:-.05em; white-space:nowrap; }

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
    .fe-aki mark{ position:absolute; box-sizing:border-box; width:.125em; height:12px; margin:-6px 0 0 -.125em; border:solid var(--glow); border-width:0 1px; background:none; animation:fe-aki-open .6s .5s cubic-bezier(.65,0,.35,1) backwards; }
    @keyframes fe-aki-open{ from{ width:1px; margin-left:-1px; } }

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
          if (box.left - base.left < 2) continue;   // 行の頭には、すき間が付かない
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

/* ---------- 5. 数字の形 ---------- */
WD.item({
  cls:'fe-suuji', name:'数字の形をそろえる（font-variant-numeric）', en:'font-variant-numeric', tags:['数字','表'], hint:'左の3つを押す',
  desc:'同じ書体のまま、<b>数字の形だけを切りかえる</b>。分数の形にする、0とOを見分ける、けたの幅をそろえる、の3つがよく使う形。値段・時刻・記録の列は、けたをそろえると比べやすい。書体がその形を持っている時だけ効く。',
  prompt:'写真展の撮影記録を、数字を主役に組んで。シャッターの「1/60」は font-variant-numeric: diagonal-fractions で分数の形に、時刻の列は tabular-nums でけたの幅をそろえて。フィルム番号は slashed-zero で0に斜線を付け、Oと見分けられるように（持っていない書体なら、はじめから0に斜線がある書体に替えて）。書体は Work Sans で。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Work+Sans:wght@300&display=swap&text=0123456789%2F%3A-KO">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@300&display=swap&text=0123456789-KO">`,
  html:`
    <section class="cut on"><button type="button" aria-pressed="true">分数</button><p>1/60<small>秒</small></p></section>
    <section class="zero on"><button type="button" aria-pressed="true">0とO</button><p>KO-0O8</p></section>
    <section class="even on"><button type="button" aria-pressed="true">けた</button><p>05:11:17<br>16:48:20</p></section>`,
  css:`
    .fe-suuji{ --ochre:#cb9b3c; --ink:#1b1407; }

    /* ここが主役：数字の形を選ぶ */
    .fe-suuji .cut.on p{ font-variant-numeric:diagonal-fractions; }   /* 分数の形にする */
    .fe-suuji .even.on p{ font-variant-numeric:tabular-nums; }        /* けたの幅をそろえる */
    .fe-suuji .zero.on p{ font-variant-numeric:slashed-zero; font-family:"Atkinson Hyperlegible Next", "JetBrains Mono", monospace; font-weight:300; }   /* 0に斜線。持っていない書体なら、持っている書体へ */

    .fe-suuji{ display:grid; grid-template-rows:88px 58px 1fr; padding:0 20px; background:var(--ochre); color:var(--ink); font-family:"Work Sans", "Helvetica Neue", Arial, "Noto Sans JP", sans-serif; font-weight:300; }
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
  meta:[['0の斜線', '持っている書体が少ない。Google Fonts から読む書体では効かない物が多かったので、見本の番号は、はじめから0に斜線がある Atkinson Hyperlegible Next に替えている']],
  source:[['MDN font-variant-numeric', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/font-variant-numeric'], ['Web Platform Status（font-variant-numeric）', 'https://webstatus.dev/features/font-variant-numeric']], checked:SEEN,
}),

/* ---------- 6. 段組み ---------- */
WD.item({
  cls:'fe-dan', name:'新聞のように、段に分ける（段組み）', en:'multi-column layout', tags:['columns','読み物'], hint:'段の数を選ぶ',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@300&display=swap&text=%E3%81%82%E3%81%8B%E3%82%8A%E3%82%92%E6%B8%9B%E3%82%89%E3%81%99">`,
  desc:'1つの文を<b>2つ以上の細い段に分けて流す</b>。1行が短くなり、広い画面でも目が行を見失わない。題は段をまたいで置き、かこみは途中で割れないようにする。段を増やしすぎると、1行が数文字になって読みにくい。スマホでは1段か2段に。',
  prompt:'建築誌の短い記事を、2段に組んで。columns: 2、段の間は20pxあけて、真ん中に column-rule で細い線を1本。題は column-span: all で段をまたいで、大きく細い字で。引用のかこみは break-inside: avoid で途中で割れないように。枠の幅が400pxより広い時は、自動で3段にして。地は夜の紺で。',
  html:`
    <article>
      <h5>あかりを減らす</h5>
      <p>天井の照明を、みんな消した。残したのは、机の上と、廊下の足もとだけ。</p>
      <blockquote>暗いから、見える。</blockquote>
      <p>窓の月が、壁に木の影をつくる。その夜から、部屋は少し広くなった。</p>
    </article>
    <fieldset>
      <legend>段の数</legend>
      <label><input type="radio" name="fe-dan" value="1"><span>1段</span></label>
      <label><input type="radio" name="fe-dan" value="2" checked><span>2段</span></label>
      <label><input type="radio" name="fe-dan" value="3"><span>3段</span></label>
    </fieldset>`,
  css:`
    .fe-dan{ --night:#141c28; --text:#dfe2df; --lamp:#e9c46b; --gap:20px; }

    /* ここが主役：段の数・段の間・間の線 */
    .fe-dan article{ columns:var(--cols, 2); column-gap:min(var(--gap), 5cqw); column-rule:1px solid #dfe2df4d; }
    .fe-dan h5{ column-span:all; }               /* 題は、段をまたぐ */
    .fe-dan blockquote{ break-inside:avoid; }    /* かこみは、段の境目で割らない */

    .fe-dan{ padding:13px 20px 0; background:var(--night); color:var(--text); font-family:"Noto Sans JP", "Hiragino Sans", "Yu Gothic UI", sans-serif; font-weight:400; }
    .fe-dan h5{ margin:0 0 10px; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; font-size:min(12.8cqw, 60px); font-weight:300; line-height:1.12; letter-spacing:-.04em; white-space:nowrap; }
    .fe-dan p{ margin:0; font-size:12px; line-height:20px; text-align:justify; }
    .fe-dan blockquote{ margin:6px 0; padding:5px 0; border:solid; border-width:1px 0; color:var(--lamp); font-size:12px; line-height:20px; word-break:keep-all; }

    .fe-dan fieldset{ position:absolute; inset:auto 12px 0; display:flex; gap:6px; min-width:0; margin:0; padding:0; border:0; font-size:13px; }
    .fe-dan legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fe-dan label{ position:relative; cursor:pointer; }
    .fe-dan input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-dan label span{ display:flex; align-items:center; gap:7px; height:44px; padding:0 8px; }
    .fe-dan label span::before{ content:""; width:11px; height:11px; border:1px solid var(--text); border-radius:50%; }
    .fe-dan input:checked + span::before{ border-color:var(--lamp); background:var(--lamp); box-shadow:inset 0 0 0 2px var(--night); }
    .fe-dan input:focus-visible + span{ outline:2px solid var(--lamp); outline-offset:-5px; }
    @container (min-width:400px){ .fe-dan article{ columns:var(--cols, 3); } }`,
  js:(root) => {
    const inputs = [...root.querySelectorAll('input')];
    root.addEventListener('change', (e) => root.style.setProperty('--cols', e.target.value));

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
  desc:'HSL の「明るさ」は、数字が同じでも、<b>黄や水色は明るく、青は暗く見える</b>。OKLCH の1つ目の数字は、見た目の明るさに近い。そろえておけば、色を何色に増やしても、上の白い字が同じように読める。分類の色や、色ちがいの商品に。',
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
  desc:'明るい雲の上に白い字を置くと、字が溶ける。<b>写真と字の間に、暗い色をうすくはさむ</b>と読めるようになる。はさみ方は、全体・下から・ぼかした帯・色の帯の4つ。写真の良さが残るのは、字のまわりだけを暗くする方法。大きい字は3:1、本文は4.5:1を、いちばん明るい所で確かめる。',
  prompt:'山の宿のトップの写真に、白い大きな字「雲の上で眠る」を重ねて、どこでも読めるようにして。字のある高さにだけ、上下をぼかした暗い紺の帯（linear-gradient で、濃さを0→0.62→0.62→0.5）を写真と字の間にはさんで。字のうしろのいちばん明るい所とのコントラスト比を計算して、3:1以上になっているか確かめて。',
  html:`
    <div class="photo">
      <canvas width="520" height="150" role="img" aria-label="朝の光が当たる、雲の海の写真"></canvas>
      <h5>雲の上で眠る</h5>
    </div>
    <p role="status"><b></b><span></span></p>
    <fieldset>
      <legend>写真と字の間に、はさむ物</legend>
      <label><input type="radio" name="fe-scrim" value="none"><span>なし</span></label>
      <label><input type="radio" name="fe-scrim" value="all"><span>全体</span></label>
      <label><input type="radio" name="fe-scrim" value="up"><span>下から</span></label>
      <label><input type="radio" name="fe-scrim" value="soft" checked><span>ぼかし</span></label>
      <label><input type="radio" name="fe-scrim" value="band"><span>帯</span></label>
    </fieldset>`,
  css:`
    .fe-scrim{ --night:#101d2b; --text:#e6ebee; display:grid; grid-template-rows:150px 36px 44px; background:var(--night); color:var(--text); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; font-weight:500; }
    .fe-scrim .photo{ position:relative; overflow:hidden; background:#4d6f92; }   /* 写真が届く前も、白い字が読める色 */
    .fe-scrim canvas{ position:absolute; left:50%; top:0; width:520px; height:150px; margin-left:-260px; }

    /* ここが主役：写真と字の間にはさむ、暗い色（濃さは、下の JavaScript の WAYS で決める） */
    .fe-scrim .photo i{ position:absolute; inset:0; opacity:0; transition:opacity .5s cubic-bezier(.2,.7,.1,1); }
    .fe-scrim .photo i.on{ opacity:1; }

    .fe-scrim h5{ position:absolute; left:17px; bottom:15px; margin:0; color:#fff; font-size:min(14.6cqw, 58px); font-weight:500; line-height:1.1; letter-spacing:-.04em; white-space:nowrap; }
    .fe-scrim p{ display:flex; align-items:baseline; gap:12px; margin:0; padding:4px 18px 0; font-size:12.5px; line-height:1; white-space:nowrap; }
    .fe-scrim b{ min-width:74px; font-size:27px; font-weight:500; font-variant-numeric:tabular-nums; letter-spacing:-.02em; }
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
      up:[[0, 0], [.2, .06], [.46, .54], [1, .82]],
      soft:[[.18, 0], [.46, .62], [.9, .62], [1, .5]],
      band:[[.44, 0], [.44, .86], [1, .86]],
    };
    const canvas = root.querySelector('canvas'), g = canvas.getContext('2d'), title = root.querySelector('h5'), W = 520, H = 150;

    // 絵：自分のサイトでは、ここを写真に替える（雲の海。ノイズの高さの差で、日なたと日かげを付ける）
    const seed = Array.from({ length:4096 }, (_, i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); });
    const at = (x, y) => seed[(x * 57 + y * 131) & 4095];
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = (t) => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
    const cloud = (x, y) => { let sum = 0, a = .5; for (let k = 0; k < 5; k++){ sum += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return sum; };
    const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * Math.max(0, Math.min(1, t)));
    const image = g.createImageData(W, H), data = image.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      const sky = mix([62, 98, 134], [232, 222, 204], (y / 62) ** 1.6);
      const far = 330 / (y - 26), u = (x - 210) * far / 130 + 40, v = far * 1.9, h = cloud(u, v), edge = 50 + 34 * (.5 - cloud(x / 46, 3));
      const lit = .6 + (h - cloud(u - .3, v + .24)) * 3.2 + (h - .5) * 1.1;
      let c = y > edge ? mix([134, 153, 176], [255, 250, 240], lit) : sky;
      if (y > edge) c = mix(sky, c, (y - edge) / 16);
      const grain = (seed[(x * 7 + y * 613) & 4095] - .5) * 7, k = (y * W + x) * 4;
      data[k] = c[0] + grain; data[k + 1] = c[1] + grain; data[k + 2] = c[2] + grain; data[k + 3] = 255;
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
      const a = title.getBoundingClientRect(), b = canvas.getBoundingClientRect(), left = Math.round(a.left - b.left), top = Math.round(a.top - b.top);
      let light = 0;
      for (let y = top; y < top + a.height; y++){
        const at = y / H, i = Math.max(1, stops.findIndex((s) => s[0] > at)), [y0, a0] = stops[i - 1], [y1, a1] = stops[i], alpha = a0 + (a1 - a0) * Math.max(0, Math.min(1, (at - y0) / (y1 - y0)));
        for (let x = left; x < left + a.width; x++){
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

] });
})();
