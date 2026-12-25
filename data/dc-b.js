/* 文書・資料・図解づくり辞典 — B: Word・PDF / 数式 / AI に頼む */
(function(){
const { $, $$, esc, seg } = KIT;
const { S, C, T, verdict, sorter, live } = DCX;

/* ================= 5. Word・PDF ================= */
const SIZES = [['A4・40字×30行', 40, 30], ['A4・40字×36行', 40, 36], ['原稿用紙（20字×20行）', 20, 20]];
const ROUTES = [
  ['Markdown → Word', 'Pandoc で変える。見出しのスタイルが付いた Word になる。'],
  ['Markdown → Google ドキュメント', 'Markdown を有効にして貼りつけるか、.md のファイルを Google ドキュメントで開く。'],
  ['Word → PDF', 'Word の「名前を付けて保存」や「エクスポート」で PDF を選ぶ。見出しから PDF のしおりも作れる。'],
  ['Markdown → スライド・PDF', 'Marp で HTML・PDF・PowerPoint に書き出す。'],
  ['PDF → 文字', 'AI に PDF を渡して読ませる。画像だけの PDF は、文字の読み取り（OCR）が要る。'],
];
TABS.push({ id:'word-pdf', label:'Word・PDF', icon:'📄',
  intro:'提出する文書は、<b>見た目の決まり</b>（用紙・文字数・見出しのスタイル）があることが多いです。AI には中身を、体裁は<b>見出しのスタイル</b>や<b>ひな形</b>に任せると、あとで直すのが楽になります。',
  sections:[
    C('触って理解する', [
      { name:'何枚になる？', en:'Page estimate', h:330, wide:true, tags:['体験'],
        demo:'<div class="kt"><div class="kt-row"><b class="dc-k">用紙</b><span class="s1"></span></div><div class="dc-ctl"><b>文字数</b><input type="range" class="ch" min="400" max="12000" step="200" value="3000" aria-label="文字数"><em></em></div><div class="dc-pg pg"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { let sz = 0;
          const run = () => { const n = +$(el, '.ch').value; $(el, '.ch').nextElementSibling.textContent = n.toLocaleString() + ' 字'; const [, w, l] = SIZES[sz], r = DCC.pages(n, w, l);
            $(el, '.pg').style.setProperty('--n', Math.min(r.pages, 12)); $(el, '.pg').innerHTML = Array.from({ length:Math.min(r.pages, 12) }, (_, i) => { const f = Math.min(1, r.fill - i); return `<i style="--f:${Math.round(f * 100)}%"></i>`; }).join('') + (r.pages > 12 ? `<span>…ほか ${r.pages - 12} 枚</span>` : '');
            verdict($(el, '.res'), '', `1枚 <b>${r.per.toLocaleString()} 字</b>なので、<b>${r.pages} 枚</b>（最後の枚は ${Math.round((r.fill - Math.floor(r.fill - 1e-9)) * 100) || 100}%）。声に出して読むと、およそ <b>${Math.round(r.minutes)} 分</b>（1分 500 字の目安）。`); };
          $(el, '.ch').oninput = run; $(el, '.s1').replaceWith(seg(SIZES.map(s => s[0]), i => { sz = i; run(); }).el); },
        desc:'「A4で2枚まで」「2000字程度」のような決まりは、AI に<b>字数で</b>伝えます。ただし AI は字数を正確に数えるのが苦手なので、できあがったら文書の道具の文字カウントで確かめます。見出しや改行・空白の行があると、実際の枚数は増えます。',
        prompt:'この内容で、A4 で2枚（およそ2400字）の報告書を書いて。見出しは「目的・やったこと・結果・次にやること」。書き終えたら、各節のおよその字数も書いて。' },
    ], null, true),
    { title:'形を変える道', note:'道具の名前は例です。会社で決まった道具があれば、そちらを使います。', table:{ head:['変え方', 'やり方'], rows:ROUTES }},
    S('体裁の要点', [
      T('見出しのスタイルを使う', 'Heading styles', 'Word やドキュメントでは、文字を大きくするのではなく「見出し1」「見出し2」のスタイルを使います。目次・PDF のしおり・読み上げが、それで正しく作られます。', null, ['最重要']),
      T('ひな形に流しこむ', 'Templates', '会社や学校のひな形があるなら、AI には中身だけを頼み、ひな形に貼ります。体裁を AI に作らせると、決まりとずれることがあります。'),
      T('PDF にする前に', 'Before PDF', '題名・日付・ページ番号・図の番号・目次の更新を確かめます。PDF にした後は直しにくいので、元のファイルも残します。'),
      T('PDF を AI に読ませる', 'Reading PDFs', '長い PDF は、まず目次と要点をまとめてもらい、気になる所だけ詳しく聞きます。表や図の数字は、元の PDF と見比べます。'),
      T('Typst という選択', 'Typst', '文字で書いて PDF にする、新しい組版の道具。LaTeX より書き方がかんたんで、レポートや論文の体裁を整えるのに使われます。'),
    ]),
  ]});

/* ================= 6. 数式 ================= */
const TX = [['2次方程式の解', 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}'], ['合計', '\\sum_{i=1}^{n} i = \\frac{n(n+1)}{2}'], ['円の面積', 'S = \\pi r^2'], ['まちがいがある例', '\\frac{a}{b + c^']];
TABS.push({ id:'math', label:'数式', icon:'∑',
  intro:'レポートや資料の数式は、<b>LaTeX</b>（ラテック）という書き方で AI に出してもらうのが確実です。GitHub・多くのノートアプリ・Word などで、数式として表示できます。',
  sections:[
    C('触って理解する', [
      { name:'LaTeX を数式にする', en:'LaTeX to MathML', h:240, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="dc-k">例</b><span class="s1"></span></div><input class="kt-in mono src" spellcheck="false" aria-label="LaTeX の数式"><div class="dc-math mv kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const ta = $(el, '.src');
          const render = (v) => { const r = DCC.tex(v); if (r.error){ $(el, '.mv').innerHTML = ''; verdict($(el, '.res'), 'bad', '<b>数式にできません</b>：' + esc(r.error)); return; }
            $(el, '.mv').innerHTML = r.mathml; verdict($(el, '.res'), 'ok', '✓ ブラウザが MathML として表示しています。<code>\\frac{上}{下}</code> は分数、<code>^</code> は右上、<code>_</code> は右下、<code>\\sqrt{}</code> はルート。'); };
          ta.oninput = () => render(ta.value);
          $(el, '.s1').replaceWith(seg(TX.map(t => t[0]), i => { ta.value = TX[i][1]; render(ta.value); }).el); },
        desc:'<b>LaTeX</b> は、<code>\\frac{a}{b}</code> のような命令で数式を書く方法です。この見本は、よく使う書き方だけを、ブラウザが表示できる <b>MathML</b> に変える小さな再現です。GitHub の Markdown では <code>$…$</code>（文の中）や <code>$$…$$</code>（1行で大きく）で囲むと、数式として表示されます。',
        prompt:'次の式を LaTeX で書いて。GitHub の Markdown に貼るので、文の中の式は $…$、大きく見せる式は $$…$$ で囲んで。（式を言葉で書く）' },
    ], null, true),
    S('数式の要点', [
      T('式は言葉でも説明してもらう', 'Explain the formula', '「この式の意味を、記号ごとに説明して」と頼むと、まちがった式に気づきやすくなります。計算の結果は、表計算や電卓で確かめます（<a href="spreadsheet.html">スプレッドシート・Excel辞典</a>）。', null, ['最重要']),
      T('写真の式を LaTeX にする', 'Image to LaTeX', '手書きや教科書の式の写真を AI に渡すと、LaTeX に起こしてもらえます。添え字や符号の読みちがいがないか、元と見比べます。'),
      T('Word で使う', 'Word equations', 'Word の数式の入力欄は、LaTeX の書き方でも入力できます。AI が出した LaTeX を貼って、表示を確かめます。'),
      T('MathML', 'MathML', 'Web のページで数式を表す決まり。今の主なブラウザは、どれも表示できます（2023年から）。'),
    ]),
  ]});

/* ================= 7. AI に頼む ================= */
const AIQ = [
  ['AI が、元の資料にない数字を入れた表を作った', 1, 'もっともらしい数字を作ることがあります。元の資料と見比べ、出どころを書いてもらいます。'],
  ['AI に「Mermaid で」と頼み、Mermaid Live Editor に貼って図を確かめた', 0, '文字の図は、表示して初めてまちがいに気づけます。'],
  ['AI が、見出しを太字の文字だけで作った Word を出した', 1, '見出しのスタイルを使ってもらいます。目次や PDF のしおりが作れません。'],
  ['AI に、骨組みを先に出してもらい、直してから中身を頼んだ', 0, 'ずれたときの直す量が少なくて済みます。'],
  ['AI が書いた「〇〇によると」の引用を、出典を見ずにそのまま資料に入れた', 1, '引用の文や出典が、実際とちがうことがあります。元の資料で確かめます（<a href="licenses.html">著作権・ライセンス・AIのルール辞典</a>の引用の決まりも）。'],
];
const ERRS = [
  ['Mermaid の図が「Syntax error」になる', '矢印が -> になっている／かっこの中に、かっこや「"」がある／1行目の flowchart TD がない。ラベルの文字を " で囲むか、記号を減らします。'],
  ['Markdown の表が、表にならない', '2行目の |---| がない／列の数が行ごとにちがう／表の前に空の行がない。'],
  ['AI の答えを Word に貼ると、記号（# や **）がそのまま出る', 'Markdown が読めない場所に貼っている。Markdown を Word にする道具（Pandoc）を使うか、Google ドキュメントの Markdown の貼りつけを使います。'],
  ['PDF にすると、文字化けする・字体が変わる', '使っているフォントが PDF に入っていない。PDF にするときにフォントを埋めこむ設定にします。'],
  ['数式が $x^2$ のまま表示される', '数式を表示しない場所。表示できる道具（GitHub・数式に対応したノート・Word の数式）に貼ります。'],
];
TABS.push({ id:'ai', label:'AI に頼む', icon:'🤖',
  intro:'文書づくりでの AI の弱点は、<b>もっともらしい中身を作ってしまう</b>ことと、<b>見た目の決まりを守りきれない</b>ことです。中身は元の資料で、見た目は道具で確かめます。',
  sections:[
    C('触って理解する', [
      { name:'その答え、そのまま使う？', en:'Check AI answers', h:400, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="dc-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, AIQ, ['そのまま使う', '直してもらう・確かめる']),
        desc:'頼むときは、<b>読む人・目的・形式（Markdown・Mermaid・Marp・LaTeX）・量・元の資料</b>の5つを伝えます。できあがったら、<b>数字と固有名詞</b>は元の資料で、<b>見た目</b>は表示して確かめます。',
        prompt:'この議事録（貼る）から、上司への報告を A4 1枚で作って。形式は Markdown、見出しは「決まったこと・やること（担当と期限）・決まっていないこと」。議事録にないことは書かず、分からない所は「要確認」と書いて。' },
    ], null, true),
    { title:'よくあるつまずき', note:'表示がおかしいときは、まず「どこに貼ったか」（Markdown や数式が読める場所か）を確かめます。', table:{ head:['出たこと', 'よくある原因と直し方'], rows:ERRS }},
    S('頼み方', [
      T('形式を名前で言う', 'Name the format', '「表にして」より「Markdown の表で」、「図にして」より「Mermaid の flowchart で」と、形式の名前を言うと、そのまま使える形で出てきます。', null, ['最重要']),
      T('「要確認」と書いてもらう', 'Mark unknowns', '「分からない所は作らずに〈要確認〉と書いて」と頼むと、作り話がまぎれこみにくくなります。'),
      T('前の版と比べる', 'Diff', '直してもらったら「変えた所だけを一覧にして」と頼むと、知らない間に消えた文に気づけます。'),
      T('画像で見せる', 'Show screenshots', 'できあがったスライドや文書の見た目をスクリーンショットで AI に見せると、文字のはみ出しや詰めこみを指摘してもらえます。'),
    ]),
  ]});

VD.annotate(TABS, {
  'LaTeX を数式にする': { source:[['GitHub Docs：数式を書く', 'https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions']], checked:'2026年12月15日' },
  'MathML': { source:[['MDN：MathML', 'https://developer.mozilla.org/en-US/docs/Web/MathML']], checked:'2026年12月15日' },
  'Typst という選択': { source:[['Typst', 'https://typst.app/']], checked:'2026年12月15日' },
});
})();
