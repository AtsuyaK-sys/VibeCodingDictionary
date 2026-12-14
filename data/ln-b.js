/* 多言語対応辞典 — B: 翻訳ファイル / 言語の選び方と URL / 翻訳の進め方 / AI に頼む */
(function(){
const { $, $$, esc, seg } = KIT;
const { S, C, T, verdict, sorter, checklist } = LNX;

/* ================= 6. 翻訳ファイル ================= */
const JA = '{\n  "home": {\n    "title": "ようこそ",\n    "hello": "こんにちは、{name}さん"\n  },\n  "cart": {\n    "count": "{count, plural, other {# 個の商品}}",\n    "buy": "購入する",\n    "empty": "カートは空です"\n  }\n}';
const EN = '{\n  "home": {\n    "title": "Welcome",\n    "hello": "Hello, {user}"\n  },\n  "cart": {\n    "count": "",\n    "buy": "購入する"\n  },\n  "footer": "© Example"\n}';
const KIND = { missing:['ない', 'bad', '元の言語にあるキーが、ありません。画面に キー名 か元の言語がそのまま出ます。'], empty:['空', 'bad', '中身が空です。'], holes:['穴がずれた', 'bad', '{名前} が元の文と合いません。値が入らず {user} のまま表示されます。'], same:['訳し忘れ？', 'warn', '元の言語と同じ文のままです。'], extra:['余り', 'warn', '元の言語にないキーです。消し忘れか、キーの打ちまちがいです。'] };
TABS.push({ id:'files', label:'翻訳ファイル', icon:'{ }',
  intro:'翻訳ファイルは、言語が増えるほど<b>抜けやずれ</b>が起きます。キーの抜け・空の訳・<code>{name}</code> の打ちまちがいは、画面を見て探すより<b>機械で比べる</b>ほうが確実です。',
  sections:[
    C('触って理解する', [
      { name:'2つの翻訳ファイルを比べる', en:'Missing keys', h:470, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="ln-two"><label><b>ja.json（元）</b><textarea class="kt-in mono a" spellcheck="false" aria-label="ja.json"></textarea></label><label><b>en.json</b><textarea class="kt-in mono b" spellcheck="false" aria-label="en.json"></textarea></label></div><div class="ln-diff df kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const a = $(el, '.a'), b = $(el, '.b'); a.value = JA; b.value = EN;
          const run = () => { let A, B; try { A = JSON.parse(a.value); B = JSON.parse(b.value); } catch (e){ $(el, '.df').innerHTML = ''; verdict($(el, '.res'), 'bad', 'JSON の書き方がまちがっています：' + esc(e.message)); return; }
            const r = LNC.diffKeys(A, B);
            $(el, '.df').innerHTML = r.rows.map(x => `<div class="${KIND[x.kind][1]}"><code>${esc(x.key)}</code><b>${KIND[x.kind][0]}</b><small>${KIND[x.kind][2]}${x.kind === 'holes' ? `（元：${x.want.map(esc).join('・') || 'なし'} ／ 訳：${x.got.map(esc).join('・') || 'なし'}）` : ''}</small></div>`).join('');
            const bad = r.rows.filter(x => KIND[x.kind][1] === 'bad').length;
            verdict($(el, '.res'), bad ? 'bad' : r.rows.length ? 'warn' : 'ok', r.rows.length ? `${r.total} 個のキーのうち、直す所が <b>${bad} 個</b>、確かめる所が ${r.rows.length - bad} 個。` : '✓ 抜けもずれもありません。'); };
          a.oninput = run; b.oninput = run; run(); },
        desc:'元の言語（ここでは日本語）を正として、ほかの言語のファイルと<b>キーの一覧</b>と <code>{名前}</code> を比べます。抜けたキーは、画面にキー名や日本語がそのまま出てしまいます。この確かめは、保存のたびやプルリクエストのたびに自動で走らせます。',
        prompt:'翻訳ファイル（locales/*.json）を ja.json と比べて、キーの抜け・余り・空の訳・{名前} のずれを一覧にするスクリプトを書いて。GitHub Actions で、プルリクエストのたびに走らせて、問題があれば失敗させて。' },
    ], null, true),
    S('ファイルの要点', [
      T('キーは意味で名付ける', 'Key naming', '<code>"button1"</code> ではなく <code>"cart.buy"</code> のように、画面と役割が分かる名前にします。同じ「保存」でも、場所で訳が変わることがあるので、使い回しすぎないようにします。', null, ['最重要']),
      T('翻訳する人へのメモ', 'Context for translators', '「この Order は注文の意味（並べ替えではない）」「ボタンなので短く」のような説明を、キーと一緒に残します。AI に訳してもらうときも効きます。'),
      T('足りない時の代わり', 'Fallback', '訳がない時に、キー名ではなく決めておいた言語（英語など）を出す設定にします。ただし代わりが出ていることに気づけるよう、開発中は警告を出します。'),
      T('翻訳管理のサービス', 'TMS', 'Crowdin・Lokalise・Phrase などは、翻訳ファイルを読みこんで、翻訳する人や機械翻訳と一緒に管理し、GitHub に戻せます。言語や人が増えたら考えます。'),
      T('型で抜けを防ぐ', 'Typed keys', 'TypeScript で翻訳キーに型を付けると、存在しないキーを書いた時点でエディタが教えてくれます。next-intl や i18next には、そのための設定があります。'),
    ]),
  ]});

/* ================= 7. 言語の選び方と URL ================= */
const SUP = ['ja', 'en', 'zh-TW', 'ko'];
const URLQ = [
  ['ブラウザの言語を見て、最初から英語のページに飛ばす（戻れない）', 1, 'Google は、言語で自動的に飛ばすことを避けるよう勧めています。検索エンジンも人も、見たい言語に行けなくなります。'],
  ['example.com/ja/ と example.com/en/ のように、言語ごとに URL を分ける', 0, '言語ごとに URL があると、共有も検索もできます。サブディレクトリは管理もかんたんです。'],
  ['example.com?lang=en のように、言語を URL の後ろの値で切り替える', 1, 'Google は URL パラメータでの言語の切り替えを勧めていません。'],
  ['どのページにも、言語を切り替えるメニューを置く', 0, '自動で選んだ言語がちがったときにも、自分で直せます。'],
];
TABS.push({ id:'locale', label:'言語の選び方と URL', icon:'🌐',
  intro:'最初にどの言語を見せるか、言語ごとのページをどの URL に置くか。<b>人が選び直せること</b>と、<b>検索エンジンが言語ごとのページを見つけられること</b>の2つが大事です。',
  sections:[
    C('触って理解する', [
      { name:'ブラウザの言語から選ぶ', en:'Accept-Language', h:265, tags:['体験'],
        demo:'<div class="kt"><input class="kt-in mono al" value="fr-CH, fr;q=0.9, en;q=0.8, ko;q=0.5" aria-label="Accept-Language" spellcheck="false"><div class="kt-row ln-chips ex"></div><div class="ln-pick pk kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const al = $(el, '.al');
          $(el, '.ex').innerHTML = ['ja,en-US;q=0.9,en;q=0.8', 'en-GB,en;q=0.9', 'zh-TW,zh;q=0.9', 'de-DE,de;q=0.9'].map(x => `<button type="button" class="kt-btn sm">${x}</button>`).join('');
          $$(el, '.ex button').forEach(b => b.onclick = () => { al.value = b.textContent; run(); });
          const run = () => { const r = LNC.negotiate(al.value, SUP, 'ja'), w = LNC.parseAL(al.value);
            $(el, '.pk').innerHTML = `<div>${w.map(x => `<span>${esc(x.tag)} <small>${x.q}</small></span>`).join('')}</div><p>対応している言語：${SUP.join('・')}</p><b>→ ${esc(r.pick)}</b>`;
            verdict($(el, '.res'), 'ok', `${esc(r.why)}。ただし<b>自動で選ぶのは最初だけ</b>にして、利用者が選んだ言語は覚えておきます。`); };
          al.oninput = run; run(); },
        desc:'ブラウザは、利用者の好きな言語を <code>Accept-Language</code> という見出しで送ってきます。<code>q</code> は好きな度合い（1 が一番）。対応している言語と比べ、<b>ぴったり → 言語の部分だけ → 決めておいた言語</b>の順に選びます。',
        prompt:null },
      { name:'どちらが良い？', en:'URL strategy', h:330, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="ln-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, URLQ, ['良い', 'さける']),
        desc:'言語ごとに<b>別の URL</b>を持たせ（<code>/ja/</code>・<code>/en/</code> など）、どのページにも<b>言語の切り替え</b>を置きます。最初に言語を推測してもよいですが、<b>勝手に飛ばして戻れなくする</b>のはさけます。',
        prompt:null },
      { name:'hreflang を作る', en:'hreflang', h:190, wide:true, tags:['体験'],
        demo:'<div class="kt"><div class="kt-row"><b class="ln-k">言語</b><span class="ln-opt op"></span></div><pre class="ln-code hc kt-grow"></pre><div class="kt-verdict res"></div></div>',
        init:(el) => { const L = [['ja', 'https://example.com/ja/'], ['en', 'https://example.com/en/'], ['en-GB', 'https://example.com/en-gb/'], ['zh-TW', 'https://example.com/zh-tw/']]; const on = { ja:true, en:true };
          $(el, '.op').innerHTML = L.map(([l]) => `<label><input type="checkbox" data-l="${l}" ${on[l] ? 'checked' : ''}> ${l}</label>`).join('') + '<label><input type="checkbox" class="xd" checked> x-default</label>';
          const run = () => { $$(el, '.op [data-l]').forEach(x => on[x.dataset.l] = x.checked); const pages = L.filter(([l]) => on[l]).map(([lang, url]) => ({ lang, url })), r = LNC.hreflang(pages, $(el, '.xd').checked ? 'https://example.com/' : '');
            $(el, '.hc').textContent = r.tags.join('\n');
            verdict($(el, '.res'), pages.length < 2 ? 'warn' : 'ok', pages.length < 2 ? '言語ちがいのページが2つ以上あるときに使います。' : `この ${r.tags.length} 行を、<b>どの言語のページにも同じように</b>入れます。自分自身の行も入れ、お互いに指し合っていないと無視されます。`); };
          $$(el, '.op input').forEach(x => x.onchange = run); run(); },
        desc:'<code>hreflang</code> は、「このページには、ほかの言語版がここにある」と Google に伝えるタグです。<b>どの言語のページにも、自分を含む全部の言語版</b>を書き、お互いに指し合うようにします。<code>x-default</code> は、どの言語にも合わない人に見せるページです。なお Google は、ページの言語を <code>lang</code> 属性ではなく中身から判断します。',
        prompt:'Next.js のサイトで /ja/ と /en/ のページを作った。各ページの head に hreflang（x-default を含む）を自動で出し、sitemap.xml にも言語ごとの URL を入れるようにして。' },
    ], null, true),
    S('URL と検索の要点', [
      T('URL の分け方', 'URL structure', '国ごとのドメイン（example.de）・サブドメイン（de.example.com）・サブディレクトリ（example.com/de/）の3つ。初めてなら、ひとつのドメインで管理できるサブディレクトリがかんたんです（<a href="marketing.html">集客・SEO辞典</a>）。', null, ['最重要']),
      T('選んだ言語を覚える', 'Remember choice', '利用者が言語を選んだら、Cookie などに覚えておき、次からはそれを優先します。ブラウザの言語より、本人の選択が大事です。'),
      T('言語の名前は、その言語で', 'Endonyms', '切り替えのメニューは「English」「日本語」「한국어」のように、その言語自身の名前で書きます。国旗は、言語と国が一致しない（英語は多くの国の言葉）ので、使わないほうが無難です。'),
      T('地域ごとのちがい', 'Regional variants', '同じ中国語でも、台湾（zh-TW・繁体字）と中国本土（zh-CN・簡体字）で字がちがいます。スペイン語やポルトガル語も、国で言葉づかいが変わります。'),
    ]),
  ]});

/* ================= 8. 翻訳の進め方 ================= */
const FLOW = [
  '<b>用語集を作る</b><br>商品名・機能名・訳さない言葉（ブランド名など）と、決まった訳を表にします。',
  '<b>文体を決める</b><br>「です・ます」か、敬語の強さ、英語なら you の距離感など、言語ごとの話し方を決めます。',
  '<b>AI・機械翻訳で下訳</b><br>用語集・文体・画面の説明（キーのメモ）を渡して、まとめて訳してもらいます。',
  '<b>その言語が分かる人が見る</b><br>とくに、お金・法律・安全・医療にかかわる文は、必ず人が確かめます。',
  '<b>画面で確かめる</b><br>実際の画面で、はみ出し・切れ・おかしな改行・文脈のずれを見ます。',
  '<b>直したら用語集に戻す</b><br>直した訳を用語集とメモに足して、次の翻訳に生かします。',
];
const TQ = [
  ['アプリのボタンや説明の下訳を、AI にまとめて頼む', 0, '用語集と画面の説明を渡せば、速くて質も高くなります。最後は人と画面で確かめます。'],
  ['利用規約や返金の決まりを、AI の訳だけで公開する', 1, 'お金や法律の文は、まちがうと実害があります。その言語と分野が分かる人に確かめてもらいます。'],
  ['ブログ記事を何千本も機械翻訳して、確かめずに公開する', 1, 'Google のスパムに関する方針は、自動の翻訳などで、利用者にとって価値の少ないページを大量に作ることを問題としています。'],
  ['利用者が書いた投稿を、読む人の言語にその場で翻訳して表示する（「翻訳」と分かる表示つき）', 0, '機械翻訳だと分かるように表示し、元の文も見られるようにすれば、便利な機能です。'],
];
TABS.push({ id:'translate', label:'翻訳の進め方', icon:'✎',
  intro:'今は AI で、<b>速く・安く・かなり自然に</b>訳せます。それでも、<b>用語のばらつき</b>・<b>文脈の取りちがえ</b>・<b>お金や法律のまちがい</b>は起きます。AI の下訳と、人と画面での確かめを組み合わせます。',
  sections:[
    C('触って理解する', [
      { name:'翻訳の流れ', en:'Translation workflow', h:480, tags:['手順','最重要'],
        init:(el) => KIT.stepper(el, FLOW, { title:'AI と人で訳す6つの手順' }),
        desc:'AI の訳がばらつく一番の原因は、<b>用語と文脈が伝わっていない</b>ことです。用語集・文体・画面の説明を毎回いっしょに渡すと、ばらつきが大きく減ります。',
        prompt:'このアプリの翻訳ファイル（ja.json を貼る）を英語に訳して。次の用語集と文体を守って：（用語集を貼る）。ボタンは短く、エラーは責めない言い方で。訳しにくかった所と、確かめてほしい所を最後に一覧にして。' },
      { name:'AI の訳だけでよい？', en:'When to review', h:330, tags:['クイズ'],
        demo:'<div class="kt"><div class="ln-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, TQ, ['AI 中心でよい', '人の確かめが要る']),
        desc:'まちがっても困りにくい所（画面の説明・下書き）は AI 中心で、まちがうと実害がある所（お金・法律・安全・医療）や、大量に公開する文章は、<b>その言語と分野が分かる人</b>が確かめます。',
        prompt:null },
    ], null, true),
    S('翻訳の言葉', [
      T('用語集', 'Glossary', '「カート → cart」「訳さない：Vibe Coding」のような決まりの表。AI に毎回渡すと、訳のばらつきが減ります。', null, ['最重要']),
      T('翻訳メモリ', 'Translation memory', '前に訳した文と訳の組をためておき、同じ文や似た文に使い回す仕組み。翻訳管理のサービスに入っています。'),
      T('トランスクリエーション', 'Transcreation', 'キャッチコピーや冗談は、そのまま訳すと伝わりません。その国の人に同じ気持ちが伝わるよう、作り直します。'),
      T('逆に訳して確かめる', 'Back-translation', 'AI の訳を、別の AI や別の会話で元の言語に訳し戻すと、意味のずれに気づきやすくなります。完全ではないので、大事な文は人が見ます。'),
      T('利用者の文の翻訳', 'UGC translation', '利用者の投稿をその場で訳すときは、「自動翻訳」と表示し、元の文に戻せるようにします。翻訳の API の料金と、送った文の扱い（学習に使われないか）を確かめます。'),
    ]),
  ]});

/* ================= 9. AI に頼む ================= */
const AIQ = [
  ['AI が「' + '`${count}件`' + '」のように、数と文をつないだ翻訳キーを作った', 1, '複数形と語順のため、{count, plural, …} の文まるごとにしてもらいます。'],
  ['AI に、用語集と「ボタンは短く」の決まりを渡して訳を頼んだ', 0, '用語と文脈を渡すと、訳がそろいます。'],
  ['AI が日付を toLocaleDateString() で表示し、時間帯を指定していない', 1, 'サーバーとブラウザで時間帯がちがうと、日付がずれます。時間帯を決めて渡します。'],
  ['AI が CSS を margin-inline-start で書いた', 0, '右から左の言語にも、そのまま対応できます。'],
];
const ERRS = [
  ['画面に <code>cart.buy</code> のようなキーがそのまま出る', '翻訳ファイルにキーがない／読みこむ前に表示した。抜けを比べるスクリプトで探します。'],
  ['<code>{name}</code> がそのまま表示される', '訳の中の穴の名前が、元の文とちがう（{user} など）。名前をそろえます。'],
  ['日付が1日ずれる', 'サーバー（UTC）とブラウザ（日本時間）で時間帯がちがう。保存は UTC、表示で時間帯を指定します。'],
  ['サーバーとブラウザで表示がちがい、警告が出る（hydration）', 'サーバーで作った HTML と、ブラウザで作った日付や数の表示がちがう。ロケールと時間帯を両方で同じにします。'],
  ['ドイツ語でボタンからはみ出す', '幅を決めている。中身に合わせて伸ばすか、折り返します。疑似翻訳で先に探します。'],
  ['検索で英語のページが出てこない', 'hreflang がお互いを指していない／言語で自動的に飛ばしていて、検索エンジンが英語のページを見られない。'],
];
TABS.push({ id:'ai', label:'AI に頼む', icon:'🤖',
  intro:'多言語対応は、<b>AI が得意な作業</b>です。文字を翻訳ファイルに移す・ICU の書き方に直す・CSS を論理プロパティに置きかえる・下訳をする。ただし<b>最初の設計を伝えないと、あとで全部やり直し</b>になります。',
  sections:[
    C('触って理解する', [
      { name:'その答え、そのまま使う？', en:'Check AI answers', h:330, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="ln-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, AIQ, ['そのまま使う', '直してもらう']),
        desc:'AI に頼むときは、最初に<b>対応する言語・ライブラリ・ICU の書き方・時間帯の扱い・論理プロパティ</b>を決めて伝えます。途中から言うと、作り直しが増えます。',
        prompt:'このアプリを日本語・英語・アラビア語に対応させたい。ライブラリは（名前）、文は ICU MessageFormat、日付と数は Intl、保存は UTC、CSS は論理プロパティ、URL は /ja/ /en/ /ar/。この決まりで、まず作りの変更点を一覧にして。' },
    ], null, true),
    { title:'よくあるつまずき', note:'エラーや表示のずれは、言語と時間帯を変えて試すと見つかります。ブラウザの開発者ツールで、言語（ロケール）と時間帯を切り替えられます。',
      table:{ head:['出たこと', 'よくある原因と直し方'], rows:ERRS }},
    S('頼み方', [
      T('決まりを最初に書く', 'Conventions first', '対応言語・ライブラリ・キーの名付け方・ICU・時間帯・CSS の書き方を、CLAUDE.md などのプロジェクトの決まりに書いておくと、毎回伝えなくて済みます（<a href="ai-workflow.html">AIワークフロー辞典</a>）。', null, ['最重要']),
      T('文字の取り出しを任せる', 'Extract strings', '「画面の日本語を全部キーに移して」は、AI の得意な作業です。抜けがないか、最後に比べるスクリプトで確かめます。'),
      T('言語を変えて画面を見る', 'Test each locale', '言語ごと（特にドイツ語・アラビア語・疑似翻訳）に画面を開いて、はみ出しと向きを見ます。スクリーンショットを撮って AI に見てもらうのも効きます。'),
      T('ほかの辞典', 'Related', '画面の言葉づかいは <a href="ux-writing.html">UXライティング辞典</a>、検索は <a href="marketing.html">集客・SEO辞典</a>、読み上げや lang は <a href="accessibility.html">アクセシビリティ辞典</a>。'),
    ]),
  ]});

VD.annotate(TABS, {
  'hreflang を作る': { source:[['Google 検索セントラル：ローカライズ版のページを Google に伝える', 'https://developers.google.com/search/docs/specialty/international/localized-versions']], checked:'2026年12月15日' },
  'どちらが良い？': { source:[['Google 検索セントラル：多地域・多言語のサイトの管理', 'https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites']], checked:'2026年12月15日' },
  'AI の訳だけでよい？': { source:[['Google 検索のスパムに関するポリシー（大量生成コンテンツの不正使用）', 'https://developers.google.com/search/docs/essentials/spam-policies']], checked:'2026年12月15日' },
});
})();
