/* 調べもの・リサーチ辞典 — B: 出典を確かめる / 比べて決める / AI に頼む */
(function(){
const { $, $$, esc } = KIT;
const { S, C, T, verdict, sorter } = RSX;

/* ================= 4. 出典を確かめる ================= */
const URLS = 'https://www.stat.go.jp/data/jyutaku/2023/tyousake.html\nhttps://ja.wikipedia.org/wiki/空き家問題\nhttps://note.com/someone/n/nxxx\nhttps://www.nikkei.com/article/2021/xxx\nhttps://x.com/someone/status/xxx';
const SIFT = [
  '<b>Stop（止まる）</b><br>おどろく話・腹が立つ話ほど、広める前に止まります。自分が何を知りたかったかを思い出します。',
  '<b>Investigate the source（出どころを調べる）</b><br>だれが書いたか、どんな立場の人や団体かを、そのサイトの外で調べます。',
  '<b>Find better coverage（よりよい情報を探す）</b><br>同じ話を、ほかの信頼できる出どころがどう伝えているかを探します。',
  '<b>Trace（元までたどる）</b><br>引用・数字・写真を、いちばん元の資料や発言までたどり、切り取られていないかを見ます。',
];
TABS.push({ id:'sources', label:'出典を確かめる', icon:'🔗',
  intro:'AI の答えに出典が付いていても、<b>開いて、本当にそう書いてあるか</b>を確かめるまでが調べものです。出どころの種類で、確かめ方が変わります。',
  sections:[
    C('触って理解する', [
      { name:'出どころの種類を見分ける', en:'Source types', h:465, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><textarea class="kt-in mono src rs-urls" spellcheck="false" aria-label="URL（1行に1つ）"></textarea><div class="rs-src sv kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const ta = $(el, '.src'); ta.value = URLS;
          const run = () => { const rows = ta.value.split('\n').map(s => s.trim()).filter(Boolean).map(u => Object.assign({ u }, RSC.source(u)));
            $(el, '.sv').innerHTML = rows.map(r => r.error ? `<div class="r3"><code>${esc(r.u)}</code><small>${esc(r.error)}</small></div>` : `<div class="r${r.rank}"><code>${esc(r.host)}</code><b>${esc(r.kind)}</b>${r.old ? `<em>${r.year} 年の URL：新しい情報がないか見る</em>` : ''}<small>${esc(r.note)}</small></div>`).join('');
            const ok = rows.filter(r => !r.error && r.rank === 0).length;
            verdict($(el, '.res'), ok ? 'ok' : 'warn', ok ? `元の資料に近い出どころが <b>${ok} 件</b>あります。数字や引用は、そこで確かめます。` : '元の資料（国の統計・論文・公式の発表など）が入っていません。AI に「元の資料の URL を」と頼みます。'); };
          ta.oninput = run; run(); },
        desc:'この見本は、URL のドメイン（<code>go.jp</code> など）から<b>出どころのおおよその種類</b>を出します。ドメインだけでは正しさは決まりませんが、<b>どう確かめるか</b>の目安になります。URL に古い年が入っていたら、新しい版がないかも見ます。',
        prompt:'さっきの答えの主張を、1つずつ表にして。列は「主張」「出典の URL」「その出典のどこに書いてあるか（引用）」「出典の日付」。出典に書いていない主張は「出典なし」と書いて。' },
      { name:'SIFT：4つの動き', en:'SIFT', h:380, tags:['手順'],
        init:(el) => KIT.stepper(el, SIFT, { title:'うわさや話題の情報を確かめる4つの動き' }),
        desc:'<b>SIFT</b> は、Mike Caulfield さんがまとめた、ネットの情報を確かめる4つの動きです。1つのページを深く読みこむより、<b>そのページの外で</b>確かめるほうが速く確かだ、という考え方です。',
        prompt:null },
    ], null, true),
    S('確かめ方の要点', [
      T('リンクを開く', 'Open the link', 'AI の出典のリンクが、ちがうページ・ない URL・別のことを書いたページのこともあります。開いて、その主張が書いてある場所を見つけます。', null, ['最重要']),
      T('参考文献は実在を確かめる', 'Verify references', '論文の題名・著者・年は、CiNii Research や Google Scholar で1本ずつ検索します。見つからない文献は使いません。'),
      T('2つ以上の出どころ', 'Corroborate', '大事な事実は、立場のちがう2つ以上の出どころで確かめます。同じ元の記事を書き写しただけのページは、1つと数えます。'),
      T('数字の単位と定義', 'Units & definitions', '「空き家」の数は、調べ方（どの統計か）で定義がちがいます。比べるときは、同じ調べ方の数字どうしにします。'),
    ]),
  ]});

/* ================= 5. 比べて決める ================= */
const OPT = ['A社', 'B社', 'C社'], CRIT = [['値段', 3], ['使いやすさ', 2], ['サポート', 1]], SC = [[4, 3, 2], [3, 5, 3], [5, 2, 1]];
TABS.push({ id:'compare', label:'比べて決める', icon:'⚖',
  intro:'調べた結果を<b>比べて決める</b>ときは、決め手（基準）と、その大事さ（重み）を先に決めます。AI に「どれがよい？」と聞くより、<b>自分の決め手で点を付ける</b>ほうが、納得して決められます。',
  sections:[
    C('触って理解する', [
      { name:'重みを付けて比べる', en:'Decision matrix', h:260, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="rs-mx mx kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const w = CRIT.map(c => c[1]), sc = SC.map(r => r.slice());
          const draw = () => { const r = RSC.matrix(OPT, CRIT.map((c, j) => ({ n:c[0], w:w[j] })), sc), best = r.rank[0].name;
            $(el, '.mx').innerHTML = `<table><thead><tr><th>決め手</th><th>重み</th>${OPT.map(o => `<th>${o}</th>`).join('')}</tr></thead><tbody>${CRIT.map((c, j) => `<tr><th>${c[0]}</th><td><input type="number" min="0" max="5" value="${w[j]}" data-w="${j}" aria-label="${c[0]}の重み"></td>${OPT.map((o, i) => `<td><input type="number" min="0" max="5" value="${sc[i][j]}" data-i="${i}" data-j="${j}" aria-label="${o}の${c[0]}の点"></td>`).join('')}</tr>`).join('')}</tbody><tfoot><tr><th colspan="2">合計</th>${r.tot.map(t => `<td class="${t.name === best ? 'best' : ''}">${t.total}</td>`).join('')}</tr></tfoot></table>`;
            $$(el, '.mx input').forEach(x => x.onchange = () => { const v = Math.max(0, Math.min(5, +x.value || 0)); if (x.dataset.w != null) w[+x.dataset.w] = v; else sc[+x.dataset.i][+x.dataset.j] = v; draw(); });
            verdict($(el, '.res'), r.tie || r.close ? 'warn' : 'ok', r.tie ? '同じ点です。決め手を足すか、重みを見直します。' : r.close ? `<b>${best}</b> が上ですが、差はわずかです。重みを少し変えると順位が入れかわるかを試します。` : `<b>${best}</b> がいちばん高い点です（${r.rank[0].total} / ${r.max} 点）。重みを変えると、順位が変わるかも試します。`); };
          draw(); },
        desc:'点は 0〜5、重みは 0〜5 で入れます。<b>重み × 点</b>の合計で順位が出ます。「値段」の重みを下げると、順位が入れかわるのを試してみてください。AI には、各社の情報を集めて<b>点を付ける根拠</b>をまとめてもらい、重みは自分で決めます。',
        prompt:'次の3つのサービスを、「値段・使いやすさ・サポート」で比べる表を作って。点は付けず、それぞれの決め手についての事実と出典だけを書いて。点と重みは、私が付けます。' },
    ], null, true),
    S('比べるときの要点', [
      T('決め手は先に決める', 'Criteria first', '調べてから決め手を決めると、気に入った物に有利な決め手を選びがちです。調べる前に決め手と重みを書いておきます。', null, ['最重要']),
      T('事実と意見を分ける', 'Facts vs opinions', '「月額 1,000 円」は事実、「安い」は意見です。表には事実を書き、点を付けるときに意見を入れます。'),
      T('ほめる記事に気をつける', 'Affiliate content', '「おすすめ10選」の記事には、紹介料をもらって書かれたものもあります。公式の情報と、利用者の声の両方を見ます。'),
      T('表を AI に作らせる', 'AI-built tables', 'AI が作った比較表の数字（料金など）は、公式のページで確かめます。古い料金のことがよくあります。'),
    ]),
  ]});

/* ================= 6. AI に頼む ================= */
const AIQ = [
  ['AI の答えの出典リンクを開いたら、その数字はどこにも書いていなかった', 1, 'その数字は使いません。元の資料をさがし直すか、「出典なし」として扱います。'],
  ['自分で集めた5つの記事を渡し、「この中だけから答えて」と頼んだ', 0, '作り話が混ざりにくくなります。'],
  ['「最新の」と頼んだので、答えの数字が今年のものだと思った', 1, 'AI の知っている時点や、検索した記事の日付は、今とはかぎりません。日付を必ず見ます。'],
  ['答えの主張ごとに、出典と日付を付けてもらった', 0, '確かめる所がはっきりします。'],
  ['反対の意見も出して、と頼んだ', 0, '片方だけの見方に偏るのを防げます。'],
];
const ERRS = [
  ['出典のリンクが開けない・別のページになる', 'URL がまちがっているか、作られた URL。サイトの中で題名を検索するか、別の出どころをさがします。'],
  ['論文が見つからない', 'ない論文のことがあります。題名・著者で CiNii Research や Google Scholar を検索し、なければ使いません。'],
  ['数字が出典ごとにちがう', '調べた年・調べ方（定義）・単位がちがう。同じ統計の同じ表で比べます。'],
  ['答えが古い', 'AI が学んだ時点の情報。Web を調べる機能を使うか、日付を指定して調べ直してもらいます。'],
  ['どれも同じような答えになる', '同じ元の記事を書き写したページばかり。元の資料と、立場のちがう出どころを足します。'],
];
TABS.push({ id:'ai', label:'AI に頼む', icon:'🤖',
  intro:'調べもので AI を上手に使うこつは、<b>答えではなく、確かめやすい形</b>で出してもらうことです。主張ごとの出典・日付・「分からない」の印があれば、確かめる時間がぐっと減ります。',
  sections:[
    C('触って理解する', [
      { name:'その答え、そのまま使う？', en:'Check AI answers', h:370, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="rs-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, AIQ, ['よい使い方', '確かめ直す']),
        desc:'頼むときは、<b>問い（何を・何のために）・範囲・出どころ・形</b>を伝え、<b>主張ごとの出典と日付</b>と、<b>分からないことは分からないと書く</b>ことを頼みます。確かめるときは、リンクを開いて元の資料を見ます。',
        prompt:'（問い）について調べて。主張ごとに出典の URL・その出典の日付・出典の中の該当する文を付けて。出典が見つからない主張は書かないで。最後に、確かめきれなかった点を一覧にして。' },
    ], null, true),
    { title:'よくあるつまずき', note:'「AI が言っていた」は出典になりません。元の資料にたどり着けたものだけを使います。', table:{ head:['出たこと', 'よくある原因と直し方'], rows:ERRS }},
    S('頼み方', [
      T('「分からない」を許す', 'Allow uncertainty', '「分からなければ分からないと書いて」と頼むと、むりに答えを作りにくくなります。', null, ['最重要']),
      T('調べた道のりを残す', 'Research log', '何をどこで調べたか（検索の言葉・見たページ・日付）を残しておくと、あとで確かめ直したり、人に説明したりできます。'),
      T('まとめを資料にする', 'Write it up', '調べた結果は、出典付きで1枚にまとめます（<a href="documents.html">文書・資料・図解づくり辞典</a>）。数字はグラフにすると伝わります（<a href="dataviz.html">グラフ・データ可視化辞典</a>）。'),
      T('引用の決まり', 'Quoting', '調べた文を資料に使うときは、引用の決まりを守ります（<a href="licenses.html">著作権・ライセンス・AIのルール辞典</a>）。'),
    ]),
  ]});

VD.annotate(TABS, {
  'SIFT：4つの動き': { source:[['Mike Caulfield：SIFT (The Four Moves)', 'https://hapgood.us/2019/06/19/sift-the-four-moves/']], checked:'2026年12月15日' },
  '参考文献は実在を確かめる': { source:[['CiNii Research', 'https://cir.nii.ac.jp/'], ['Google Scholar について', 'https://scholar.google.com/intl/en/scholar/about.html']], checked:'2026年12月15日' },
});
})();
