/* 学習・語学辞典 — A: はじめる / 思い出して覚える / 教えてもらう */
(function(){
const { $, $$, esc, seg } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="lg-q" data-i="${i}"><span>${q}</span><div class="lg-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.lg-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
window.LGX = { S, C, T, verdict, sorter };

/* ================= 1. はじめる ================= */
const USE = [
  ['数学の宿題の答えを AI に出してもらい、そのまま写して出す', 1, '自分の力になりません。学校の決まりで禁止されていることも多いです。'],
  ['分からない問題の、最初のヒントだけを出してもらう', 0, '自分で考える部分が残ります。「答えは言わないで」と付けます。'],
  ['自分で書いた説明を AI に読ませ、まちがいを指摘してもらう', 0, '自分の言葉で説明するのは、いちばん身につく勉強の1つです。'],
  ['教科書の範囲から、確認テストを10問作ってもらう', 0, '思い出す練習になります。答えは教科書で確かめます。'],
  ['英語の作文を AI に全部書いてもらい、自分の名前で出す', 1, '自分の作文ではありません。直してもらうなら、自分で書いた文を渡します。'],
];
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'AI は、<b>いつでも質問できる先生</b>や<b>練習の相手</b>になります。ただし、答えを出してもらうだけでは、<b>自分の力にはなりません</b>。考える・思い出す・説明する部分を、自分に残すのがこつです。',
  sections:[
    C('触って理解する', [
      { name:'その使い方、力になる？', en:'Learning or outsourcing', h:380, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="lg-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, USE, ['力になる', '力にならない']),
        desc:'<b>ヒントをもらう・自分の説明を直してもらう・問題を作ってもらう</b>は、勉強の力になります。<b>答えや作文を丸ごと出してもらう</b>のは、勉強ではなく「代わりにやってもらう」ことです。学校や試験の決まりも、先に確かめます。',
        prompt:'（教科・単元）を勉強している。答えはすぐに言わず、ヒントを1つずつ出して、私が考えるのを手伝って。私がまちがえたら、どこがちがうかを質問で気づかせて。' },
    ], null, true),
    S('勉強で AI ができること', [
      T('説明してもらう', 'Explain', '教科書の分かりにくい所を、別の言い方・たとえ・図で説明してもらいます。「中学生にも分かるように」など、自分に合う深さを伝えます。', null, ['最重要']),
      T('問題を作ってもらう', 'Make quizzes', '範囲を伝えて、確認テストや単語のクイズを作ってもらいます。答えのまちがいもあるので、教科書で確かめます。'),
      T('直してもらう', 'Feedback', '自分で書いた作文・説明・解き方を読んでもらい、まちがいと直し方を教えてもらいます。'),
      T('練習の相手', 'Practice partner', '英会話の相手・面接の練習・討論の反対役など、人に頼みにくい練習を何度でもできます。'),
      T('まちがいもある', 'AI makes mistakes', '計算・年号・文法の説明をまちがえることがあります。大事な所は教科書や先生で確かめます（<a href="ai-basics.html">AI・機械学習のしくみ辞典</a>）。', null, ['最重要']),
    ]),
  ]});

/* ================= 2. 思い出して覚える ================= */
const CARDS = [['apple', 'りんご'], ['borrow', '借りる'], ['decide', '決める'], ['improve', 'よくする・上達する'], ['weather', '天気']];
const NOTE = '光合成は、植物が【光】のエネルギーを使って、水と【二酸化炭素】から【デンプン】などの養分を作るはたらき。このとき【酸素】もできる。';
TABS.push({ id:'remember', label:'思い出して覚える', icon:'🔁',
  intro:'読み返すより、<b>思い出す練習</b>（自分でテストする）のほうが、長く覚えていられます。さらに、<b>忘れかけたころにくり返す</b>と効きます。AI は、この練習の問題を作るのが得意です。',
  sections:[
    C('触って理解する', [
      { name:'単語カードの箱', en:'Leitner boxes', h:250, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="lg-card cd"><b class="w"></b><span class="a"></span><div class="kt-row"><button type="button" class="kt-btn sm show">答えを見る</button><button type="button" class="kt-btn sm yes" hidden>覚えていた</button><button type="button" class="kt-btn sm no" hidden>まだ</button></div></div><div class="lg-box bx kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const box = CARDS.map(() => 0); let k = 0;
          const draw = (msg) => { const [w] = CARDS[k]; $(el, '.w').textContent = w; $(el, '.a').textContent = ''; $(el, '.show').hidden = false; $(el, '.yes').hidden = $(el, '.no').hidden = true;
            $(el, '.bx').innerHTML = LGC.DAYS.map((d, b) => `<div><small>箱${b + 1}・${d}日後</small>${CARDS.map((c, i) => box[i] === b ? `<span class="${i === k ? 'now' : ''}">${esc(c[0])}</span>` : '').join('')}</div>`).join('');
            if (msg) verdict($(el, '.res'), msg[0], msg[1]); };
          $(el, '.show').onclick = () => { $(el, '.a').textContent = CARDS[k][1]; $(el, '.show').hidden = true; $(el, '.yes').hidden = $(el, '.no').hidden = false; };
          const ans = (ok) => { const r = LGC.next(box[k], ok), w = CARDS[k][0]; box[k] = r.box; k = (k + 1) % CARDS.length;
            draw([ok ? 'ok' : 'warn', ok ? `「${esc(w)}」は箱${r.box + 1}へ。次は <b>${r.days} 日後</b>に出します。覚えているほど、間をあけます。` : `「${esc(w)}」は箱1にもどります。<b>明日</b>また出します。忘れた物ほど、すぐにくり返します。`]); };
          $(el, '.yes').onclick = () => ans(true); $(el, '.no').onclick = () => ans(false);
          draw(['', '答えを思い出してから「答えを見る」を押し、覚えていたかを選びます。']); },
        desc:'これは<b>ライトナー方式</b>という、紙の単語カードでもできるくり返し方です。覚えていたカードは次の箱へ進んで出る間が長くなり、忘れたカードは最初の箱にもどります。<b>Anki</b> のような単語カードのアプリは、この間の決め方を自動でしてくれます。',
        prompt:'次の単語の一覧（貼る）から、Anki に読みこめる形（表の1列目に英語、2列目に日本語の意味と例文）を作って。例文は中学生にも分かる短い文にして。' },
      { name:'ノートから穴埋め問題', en:'Cloze from notes', h:290, wide:true, tags:['体験'],
        demo:'<div class="kt"><textarea class="kt-in src lg-src" spellcheck="false" aria-label="ノート（【 】で囲んだ言葉が穴になる）"></textarea><div class="lg-cz cz kt-grow kt-scroll"></div><div class="kt-row"><button type="button" class="kt-btn sm go">答え合わせ</button></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const ta = $(el, '.src'); ta.value = NOTE; let cur;
          const build = () => { cur = LGC.cloze(ta.value); const out = esc(cur.template).replace(/\u0000(\d+)\u0000/g, (_, i) => `<input class="kt-in" data-i="${i}" aria-label="穴 ${+i + 1}" size="${Math.max(3, cur.answers[i].length + 1)}">`);
            $(el, '.cz').innerHTML = out; verdict($(el, '.res'), cur.answers.length ? '' : 'warn', cur.answers.length ? `穴が <b>${cur.answers.length} つ</b>できました。うめてから「答え合わせ」を押します。` : '覚えたい言葉を【 】で囲むと、穴になります。'); };
          $(el, '.go').onclick = () => { const g = $$(el, '.cz input').map(x => x.value), r = LGC.grade(cur.answers, g); $$(el, '.cz input').forEach((x, i) => { x.classList.toggle('ok', r[i].ok); x.classList.toggle('bad', !r[i].ok); });
            const n = r.filter(x => x.ok).length; verdict($(el, '.res'), n === r.length ? 'ok' : 'warn', n === r.length ? '✓ 全部うまりました。数日後に、もう一度やると効きます。' : `${n} / ${r.length} 問。まちがえた所の答え：${r.filter(x => !x.ok).map(x => `<b>${esc(x.a)}</b>`).join('・')}`); };
          ta.oninput = build; build(); },
        desc:'自分のノートの、覚えたい言葉を<b>【 】で囲む</b>と、穴埋め問題になります。AI に「このノートから穴埋め問題を作って」と頼むと、どこを穴にするかも選んでもらえます。うめる前に答えを見ないのがこつです。',
        prompt:'このノート（貼る）から、大事な言葉を穴にした穴埋め問題を10問作って。答えは最後にまとめて書いて。教科書の内容とちがう所があれば、教えて。' },
    ], null, true),
    S('覚え方の要点', [
      T('読み返すより、思い出す', 'Retrieval practice', 'ノートを何度も読むと「分かった気」になりますが、閉じて思い出すと、本当に覚えているかが分かり、記憶にも残ります。', null, ['最重要']),
      T('間をあけてくり返す', 'Spaced repetition', '一度にまとめて何回もやるより、日をあけて何回かに分けるほうが、長く覚えていられます。'),
      T('Anki', 'Anki', '単語カードのアプリ。パソコン版は無料です。答えた結果から、次に出す日を自動で決めます（FSRS という決め方も選べます）。'),
      T('自分の言葉で説明する', 'Explain it yourself', '習ったことを、何も見ずに人に説明するつもりで書きます。書けなかった所が、まだ分かっていない所です。'),
    ]),
  ]});

/* ================= 3. 教えてもらう ================= */
const WAYS = [
  ['答えだけ', '<p class="u">x² − 5x + 6 = 0 を解いて。</p><p class="ai">x = 2, 3 です。</p>', 'warn', '速いですが、次に同じような問題が出ても解けません。'],
  ['ヒントから', '<p class="u">x² − 5x + 6 = 0 を解きたい。答えは言わずにヒントだけ。</p><p class="ai">かけて 6、足して −5 になる2つの数を考えてみてください。</p><p class="u">−2 と −3？</p><p class="ai">そうです。それを使うと、左の式はどう書けますか？</p>', 'ok', '自分で考える所が残るので、解き方が身につきます。'],
  ['自分で説明', '<p class="u">因数分解で2次方程式を解く手順を、私が説明するので、まちがいを直して。「① 0 にする ② かけて c、足して b の数をさがす…」</p><p class="ai">① と ② は正しいです。③ で、x − 2 = 0 と x − 3 = 0 の両方を書くのをわすれないようにしましょう。</p>', 'ok', '自分の説明の穴が見つかります。いちばん身につく使い方です。'],
];
TABS.push({ id:'tutor', label:'教えてもらう', icon:'🧑‍🏫',
  intro:'同じ問題でも、<b>AI への頼み方</b>で、身につくかどうかが変わります。答えをもらう・ヒントをもらう・自分の説明を直してもらう、の3つを比べます。',
  sections:[
    C('触って理解する', [
      { name:'頼み方で変わる', en:'Ways to ask', h:300, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="lg-k">頼み方</b><span class="s1"></span></div><div class="lg-chat ch kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { $(el, '.s1').replaceWith(seg(WAYS.map(w => w[0]), i => { const w = WAYS[i]; $(el, '.ch').innerHTML = w[1]; verdict($(el, '.res'), w[2], w[3]); }).el); },
        desc:'<b>ヒントから</b>や<b>自分で説明</b>は、答えをもらうより時間がかかりますが、そのぶん身につきます。テスト前に解き方を確かめたいときは「答えは最後に。まず私に解かせて」と頼みます。',
        prompt:'これから私が問題を解く。答えはすぐ言わず、私が止まったら、ヒントを1つだけ出して。最後に、私の解き方のよかった所と直す所を教えて。' },
    ], null, true),
    S('教えてもらうときの要点', [
      T('学習用のモード', 'Study modes', 'ChatGPT の「学習モード」（study mode）や Gemini の「ガイド付き学習」（Guided Learning）のように、答えをすぐ出さず、質問やヒントで一歩ずつ導く使い方が用意された AI もあります。ほかの AI でも、上の頼み方で同じように使えます。', null, ['最重要']),
      T('自分のレベルを伝える', 'Your level', '「中学2年」「英検3級くらい」「数学が苦手」など、自分のレベルを伝えると、説明の深さが合います。'),
      T('分からない所を言う', 'Say what you don’t get', '「全部わからない」より、「3行目から4行目になる所が分からない」と言うほうが、ぴったりの説明が返ってきます。'),
      T('写真で質問する', 'Ask with a photo', '問題や図の写真を見せて質問できる AI もあります。字が読みとれているか、最初に確かめます（<a href="images.html">画像の読み取り・編集辞典</a>）。'),
    ]),
  ]});

VD.annotate(TABS, {
  'Anki': { source:[['Anki 公式サイト', 'https://apps.ankiweb.net/'], ['Anki マニュアル：FSRS', 'https://docs.ankiweb.net/deck-options.html#fsrs']], checked:'2026年12月15日' },
  '学習用のモード': { source:[['OpenAI：Introducing study mode', 'https://openai.com/index/chatgpt-study-mode/'], ['Google：Guided Learning in Gemini', 'https://blog.google/products/gemini/new-gemini-tools-students-august-2025/']], checked:'2026年12月15日' },
});
})();
