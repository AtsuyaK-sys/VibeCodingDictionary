/* 文書・資料・図解づくり辞典 — A: はじめる / Markdown / 図解 / スライド */
(function(){
const { $, $$, esc, seg } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="dc-q" data-i="${i}"><span>${q}</span><div class="dc-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.dc-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
// 書いた文を、その場で見せる（左に入力・右に表示）
function live(el, value, render){
  const ta = $(el, '.src'); ta.value = value;
  const run = () => render(ta.value); ta.oninput = run; run();
}
window.DCX = { S, C, T, verdict, sorter, live };

/* ================= 1. はじめる ================= */
const FMT = [
  ['チームの手順書を、みんなで書き足していく', 0, '同時に書けて、変えた記録が残る共有の文書（Google ドキュメントなど）か、Markdown を GitHub に置く形が向いています。'],
  ['会社に出す、体裁が決まった報告書', 1, '見出しのスタイルや余白が決まっているなら Word（または指定のひな形）。最後に PDF にして出します。'],
  ['10分の発表で、画面に映す', 2, 'スライドです。1枚に1つの言いたいことを置きます。'],
  ['印刷して配る、変えられたくない資料', 3, 'PDF は、どの端末でも同じ見た目で、書きかえられにくい形です。'],
  ['AI に書いてもらって、そのまま GitHub の README にする', 0, 'README は Markdown です。AI は Markdown で書くのが得意です。'],
];
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'AI は、文書・スライド・図解の<b>下書きをまとめて作る</b>のが得意です。ただ、AI が直接きれいなファイルを作るより、<b>Markdown や Mermaid などの「文字で書く形」</b>で出してもらい、道具で仕上げるほうが、直しやすく確かです。',
  sections:[
    C('触って理解する', [
      { name:'どの形で作る？', en:'Choose a format', h:390, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="dc-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, FMT, ['共有の文書・Markdown', 'Word', 'スライド', 'PDF']),
        desc:'<b>みんなで書き足す</b>なら共有の文書か Markdown、<b>体裁が決まっている</b>なら Word、<b>映す</b>ならスライド、<b>配って変えられたくない</b>なら PDF。どの形でも、まず AI に<b>骨組み（見出しの並び）</b>を作ってもらい、確かめてから中身を書いてもらいます。',
        prompt:'次の内容で、社内向けの手順書を作りたい。まず見出しの並び（骨組み）だけを Markdown で出して。読む人は（だれ）、目的は（何）。中身はまだ書かないで。' },
    ], null, true),
    S('進め方', [
      T('骨組み → 中身 → 体裁', 'Outline first', 'いきなり全文を頼まず、①見出しの並び、②各節の中身、③見た目の順に頼むと、ずれたときに直す量が少なくて済みます。', null, ['最重要']),
      T('文字で書く形にしてもらう', 'Text-based formats', 'Markdown（文書）・Mermaid（図）・Marp（スライド）・LaTeX（数式）は、どれも「文字で書いた物を、道具が絵にする」形です。AI が書きやすく、少しだけ直すのもかんたんです。', null, ['最重要']),
      T('読む人を伝える', 'Audience', '「上司向けに1枚で」「はじめての人向けに手順を細かく」など、読む人と目的で、量も言葉も変わります。'),
      T('元の資料を渡す', 'Source material', 'メモ・議事録・数字の表を貼ってから頼むと、AI が中身を作り話で埋めにくくなります。数字や固有名詞は、最後に元と見比べます。'),
      T('考え方の全体', 'Related', '頼み方の基本は <a href="ai-daily.html">AIの使い方辞典</a>、文の言葉づかいは <a href="ux-writing.html">UXライティング辞典</a>、グラフは <a href="dataviz.html">グラフ・データ可視化辞典</a>。'),
    ]),
  ]});

/* ================= 2. Markdown ================= */
const MD0 = '# 新人向けの手順書\n\n## はじめに\nこの手順書は、**最初の1週間**でやることをまとめたものです。\n\n### 1日目\n- [x] パソコンを受け取る\n- [ ] アカウントを作る\n\n#### 連絡先\n| 用事 | 相手 |\n|---|---|\n| パソコン | 情報システム |\n| 勤怠 | 総務 | 内線 12 |\n\n> 困ったら、`#help` のチャンネルで聞いてください。';
TABS.push({ id:'markdown', label:'Markdown', icon:'#',
  intro:'<b>Markdown</b> は、<code>#</code> や <code>-</code> などの記号で、見出しや箇条書きを書く書き方です。ふつうの文字だけなので、AI が書きやすく、GitHub・Google ドキュメント・多くのメモアプリで読めます。',
  sections:[
    C('触って理解する', [
      { name:'書くと、すぐに見た目になる', en:'Markdown preview', h:470, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="dc-two"><textarea class="kt-in mono src" spellcheck="false" aria-label="Markdown"></textarea><div class="dc-md pv"></div></div><div class="kt-verdict res"></div></div>',
        init:(el) => live(el, MD0, (v) => { $(el, '.pv').innerHTML = DCC.md(v); $$(el, '.pv ul > li').forEach(li => { if (/^[☐☑]/.test(li.textContent)) li.style.cssText = 'list-style:none; margin-inline-start:-20px'; }); const o = DCC.outline(v);
          verdict($(el, '.res'), o.issues.length ? 'warn' : 'ok', o.issues.length ? '<b>直すとよい所</b>：' + o.issues.map(esc).join(' ／ ') : `✓ 見出し ${o.heads.length} 個の並びに、飛びはありません。`); }),
        desc:'<code>#</code> の数が見出しの深さです（<code>#</code> が題名、<code>##</code> が章、<code>###</code> が節）。<b>深さを飛ばさない</b>と、目次や読み上げで正しく伝わります。表は <code>|</code> で列を区切り、2行目に <code>---</code> を置きます（GitHub で広まった書き方です）。',
        prompt:'この Markdown（貼る）の見出しの深さの飛びと、表の列のずれを直して。中身の言葉は変えないで。' },
    ], null, true),
    { title:'よく使う書き方', note:'ここにあるのは、多くの場所で共通に使える書き方です。表やチェックボックスは、使う場所によって表示されないこともあります。',
      table:{ head:['書き方', '意味'], rows:[
        ['<code># 題名</code>・<code>## 章</code>・<code>### 節</code>', '見出し（# の数が深さ）'],
        ['<code>**太字**</code>・<code>*斜体*</code>', '強調'],
        ['<code>- 項目</code>・<code>1. 項目</code>', '箇条書き・番号付きの並び'],
        ['<code>- [ ] やること</code>・<code>- [x] 済み</code>', 'チェックボックス'],
        ['<code>[文字](https://…)</code>', 'リンク'],
        ['<code>`コード`</code>・<code>```</code> で囲む', 'コード（そのまま表示）'],
        ['<code>&gt; 文</code>', '引用'],
        ['<code>| 列 | 列 |</code> と <code>|---|---|</code>', '表'],
        ['<code>---</code>（1行だけ）', '区切り線（Marp ではスライドの区切り）'],
      ]}},
    S('Markdown の要点', [
      T('Google ドキュメントで使う', 'Google Docs', '「ツール → 設定」で Markdown を有効にすると、Markdown を貼りつけて見出しや箇条書きにしたり、「ファイル → ダウンロード → Markdown（.md）」で書き出したりできます。', null, ['最重要']),
      T('Word にする', 'Pandoc', '<b>Pandoc</b> は、Markdown を Word（.docx）などに変える道具です。見出しのスタイルが付いた Word になるので、あとの体裁直しが楽です。'),
      T('AI の答えをそのまま貼る', 'Copy as Markdown', '多くの AI の答えは、中身が Markdown です。コピーして、Markdown が読める場所に貼ると、見出しや表がそのまま生きます。'),
      T('書き方の流派', 'Flavors', 'Markdown には少しずつちがう流派があります。基本の決まり（CommonMark）に、GitHub が表などを足した物（GFM）がよく使われます。'),
    ]),
  ]});

/* ================= 3. 図解 ================= */
const FL = [
  ['申しこみの流れ（上から下）', 'flowchart TD\n  A[申しこみ] --> B{書類はそろった？}\n  B -->|はい| C(受付)\n  B -->|いいえ| D[連絡する]\n  D --> A'],
  ['仕事の段取り（左から右）', 'flowchart LR\n  A[依頼] --> B[下書き] --> C[確認]\n  C -->|直す| B\n  C -->|よし| D(公開)'],
  ['まちがいがある例', 'flowchart TD\n  A[開始] -> B[次へ]\n  B --> '],
];
TABS.push({ id:'diagram', label:'図解', icon:'◇',
  intro:'流れ図や関係の図は、<b>Mermaid</b> という「文字で書く図」で AI に作ってもらうのが便利です。文字なので直しやすく、GitHub の Markdown の中にそのまま書くと、図になって表示されます。',
  sections:[
    C('触って理解する', [
      { name:'文字で書いた図が、絵になる', en:'Mermaid flowchart', h:440, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="dc-k">例</b><span class="s1"></span></div><div class="dc-two"><textarea class="kt-in mono src" spellcheck="false" aria-label="Mermaid の flowchart"></textarea><div class="dc-fl fv"></div></div><div class="kt-verdict res"></div></div>',
        init:(el) => {
          const render = (v) => { const g = DCC.flow(v);
            if (g.errors.length){ verdict($(el, '.res'), 'bad', '<b>図にできません</b>：' + g.errors.map(esc).join(' ／ ')); if (!g.order.length) $(el, '.fv').innerHTML = ''; return; }
            const r = DCC.svg(g, { id:'dcf' }); $(el, '.fv').innerHTML = r.svg;
            verdict($(el, '.res'), 'ok', `✓ 箱 ${g.order.length} 個・矢印 ${g.edges.length} 本。向きは <code>${g.dir}</code>（${{ TD:'上から下', BT:'下から上', LR:'左から右', RL:'右から左' }[g.dir]}）。`); };
          const ta = $(el, '.src'); ta.oninput = () => render(ta.value);
          $(el, '.s1').replaceWith(seg(FL.map(f => f[0]), i => { ta.value = FL[i][1]; render(ta.value); }).el); },
        desc:'1行目に <code>flowchart TD</code>（上から下）か <code>flowchart LR</code>（左から右）。<code>A[文字]</code> は四角、<code>A(文字)</code> は丸い角、<code>A{文字}</code> はひし形（分かれ道）。<code>--&gt;</code> が矢印で、<code>--&gt;|はい|</code> のように矢印に文字を付けられます。この見本は、よく使う書き方だけを読む小さな再現です。',
        prompt:'次の手順を、Mermaid の flowchart（上から下）で図にして。分かれ道はひし形にして、矢印に「はい」「いいえ」を付けて。（手順を書く）' },
    ], null, true),
    S('図の種類と道具', [
      T('Mermaid の図の種類', 'Diagram types', '流れ図のほかに、やりとりの順番（sequenceDiagram）、予定の棒グラフ（gantt）、円グラフ（pie）、考えの広がり（mindmap）、年表（timeline）なども書けます。', null, ['最重要']),
      T('Mermaid Live Editor', 'mermaid.live', 'ブラウザで Mermaid を書いて、すぐに図を見られる公式の道具。画像（PNG・SVG）として保存できます。AI の出した図を貼って確かめるのに使います。'),
      T('GitHub で表示する', 'GitHub', 'Markdown の中に <code>```mermaid</code> で囲んで書くと、GitHub が図にして表示します。README や Issue の説明に使えます。'),
      T('文字が多すぎる図', 'Keep it small', '箱が15個を超えると、読みにくくなります。大きな流れの図と、細かい図に分けてもらいます。'),
      T('絵として描く図', 'Drawing tools', '見た目にこだわる図は、draw.io（diagrams.net）・Figma・PowerPoint などで描きます。Mermaid で骨組みを作り、それを見ながら描くと速くなります。'),
    ]),
  ]});

/* ================= 4. スライド ================= */
const SL0 = '# 新しい予約システム\n来月から、予約が Web でできます\n\n---\n\n# 今の困りごと\n- 電話が集中して、つながらない\n- 受付の人が、手で台帳に書いている\n- 予約のまちがいが、月に10件ある\n\n---\n\n# 変わること\n- 24時間、Web で予約できる\n- 予約の確認メールが自動で届く\n- 受付は、台帳ではなく画面を見る\n- 電話の予約も、これまでどおり受ける\n- 来月の1日から始める\n- 最初の1か月は、紙の台帳も並べて使う\n- 困ったときは、総務の田中さんへ\n\n---\n\nお知らせの説明です。予約のシステムは来月から始まり、受付の仕事の流れが変わります。最初は慣れないと思いますが、少しずつ使っていくと、電話が減って受付の人の手が空くので、ほかの仕事に時間を使えるようになります。分からないことがあれば、いつでも総務の窓口に聞いてください。';
TABS.push({ id:'slides', label:'スライド', icon:'▭',
  intro:'スライドは、<b>読む物ではなく、話を助ける物</b>です。AI に頼むと、1枚に文字を詰めこみがちなので、<b>1枚に1つの言いたいこと</b>になっているかを確かめます。',
  sections:[
    C('触って理解する', [
      { name:'1枚の文字の量を確かめる', en:'Slide density', h:440, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="dc-two"><textarea class="kt-in mono src" spellcheck="false" aria-label="スライドの原稿（--- で区切る）"></textarea><ol class="dc-sl sv"></ol></div><div class="kt-verdict res"></div></div>',
        init:(el) => live(el, SL0, (v) => { const ss = DCC.slides(v);
          $(el, '.sv').innerHTML = ss.map(s => `<li class="${s.warn.length ? 'warn' : 'ok'}"><b>${esc(s.title || '（見出しなし）')}</b><small>${s.chars} 字・箇条書き ${s.bullets} 個</small>${s.warn.length ? `<em>${s.warn.map(esc).join('・')}</em>` : ''}</li>`).join('');
          const bad = ss.filter(s => s.warn.length).length;
          verdict($(el, '.res'), bad ? 'warn' : 'ok', bad ? `${ss.length} 枚のうち <b>${bad} 枚</b>に直すとよい所があります。2枚に分けるか、話す言葉（ノート）に移します。` : `✓ ${ss.length} 枚とも、ほどよい量です。`); }),
        desc:'<code>---</code> の行でスライドを分けて書く形は、<b>Marp</b> などの道具がそのまま読めます。この見本は、1枚の文字が <b>120字</b>、箇条書きが <b>5個</b> を超えたら知らせます（目安で、決まりではありません）。文字が多い所は、話すときのメモ（スピーカーノート）に移します。',
        prompt:'この原稿（貼る）を、10分の発表のスライドにして。1枚に言いたいことは1つ、箇条書きは5個まで、細かい説明はスピーカーノートに分けて。Marp の Markdown（--- で区切る）で出して。' },
    ], null, true),
    S('スライドの道具と要点', [
      T('1枚1メッセージ', 'One idea per slide', '見出しを「〇〇について」ではなく「電話の予約が月に10件まちがう」のような<b>言い切りの文</b>にすると、見出しだけで話の流れが伝わります。', null, ['最重要']),
      T('Marp', 'Marp', 'Markdown をスライドにする道具。<code>---</code> でページを分け、HTML・PDF・PowerPoint に書き出せます。AI の出した Markdown をそのまま使えます。'),
      T('PowerPoint・Google スライド', 'Slide apps', 'AI に「各スライドの見出し・本文・ノート」を表で出してもらい、ひな形に流しこむと、会社のデザインを保てます。'),
      T('図と写真', 'Visuals', '文字の代わりに、図（前のタブ）・グラフ・写真を置くと伝わりやすくなります。画像を生成するときの言葉は <a href="image-prompts.html">画像・イラスト表現辞典</a>。'),
      T('文字の大きさ', 'Font size', '会議室の後ろからも読めるよう、本文は大きめ（目安として 24pt 以上）にします。小さくしないと入らないなら、量が多すぎます。'),
      T('数字の出どころ', 'Check numbers', 'AI が作ったスライドの数字やグラフは、元の資料と見比べます。もっともらしい数字を作ってしまうことがあります。'),
    ]),
  ]});

VD.annotate(TABS, {
  'Google ドキュメントで使う': { source:[['Google ドキュメント ヘルプ：Markdown を使う', 'https://support.google.com/docs/answer/12014036']], checked:'2026年12月15日' },
  'Word にする': { source:[['Pandoc', 'https://pandoc.org/']], checked:'2026年12月15日' },
  '書き方の流派': { source:[['GitHub Flavored Markdown Spec', 'https://github.github.com/gfm/']], checked:'2026年12月15日' },
  '文字で書いた図が、絵になる': { source:[['Mermaid：Flowcharts', 'https://mermaid.js.org/syntax/flowchart.html']], checked:'2026年12月15日' },
  'Mermaid Live Editor': { source:[['Mermaid Live Editor', 'https://mermaid.live']], checked:'2026年12月15日' },
  'GitHub で表示する': { source:[['GitHub Docs：図を作る', 'https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams']], checked:'2026年12月15日' },
  'Marp': { source:[['Marp', 'https://marp.app/']], checked:'2026年12月15日' },
});
})();
