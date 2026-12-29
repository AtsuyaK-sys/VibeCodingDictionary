/* ブラウザ拡張辞典 — B: AI を使う拡張 / 公開 / AI に頼む */
(function(){
const { $, $$, esc } = KIT;
const { S, C, T, verdict, sorter, checklist } = EXX;

/* ================= 6. AI を使う拡張 ================= */
const KEYQ = [
  ['AI の API キーを、拡張の JavaScript に直接書いてストアに出す', 2, '拡張のファイルは、だれでも取り出して読めます。キーを盗まれ、料金を使われます。'],
  ['自分だけで使う拡張で、自分のキーを設定画面から入れて chrome.storage.local に保存する', 1, '自分の端末だけなら現実的です。ただし同じ端末の人や、ほかの拡張の不具合で漏れる心配はゼロではありません。'],
  ['みんなに配る拡張から、自分のサーバーを呼び、サーバーが AI の API を呼ぶ', 0, 'キーはサーバーにだけ置きます。サーバー側で、使いすぎの制限もかけられます。'],
  ['ページの本文を、何も確かめずに全部 AI に送る', 2, 'ページには、メールや個人の情報が入っていることがあります。送る範囲を決め、利用者に分かるようにします。'],
];
TABS.push({ id:'ai-ext', label:'AI を使う拡張', icon:'✨',
  intro:'「選んだ文を AI で直す」「ページを要約する」は、拡張と相性の良い使い方です。気をつけるのは<b>API キーの置き場所</b>と、<b>ページの中身を外に送ること</b>の2つです。',
  sections:[
    C('触って理解する', [
      { name:'キーと中身、どう扱う？', en:'API keys & page data', h:330, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="ex-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, KEYQ, ['良い', '注意して', 'さける']),
        desc:'拡張は、中のファイルをだれでも読めます。<b>配る拡張に API キーを入れてはいけません</b>。自分のサーバーを間にはさむか、利用者に自分のキーを入れてもらいます。また、ページの中身を AI に送るときは、<b>何を送るか</b>を利用者に分かるようにします。',
        prompt:'この拡張から AI を呼ぶ部分を、キーを拡張に入れない形に直して。小さな中継のサーバー（Cloudflare Workers など）を作り、拡張はそこを呼ぶだけにして。使いすぎを防ぐ制限も入れて。' },
    ], null, true),
    S('AI と組み合わせる', [
      T('選んだ文に使う', 'Selection + context menu', '右クリックのメニューに「AI で直す」を足し、選んだ文だけを送ります。送る量が少なく、利用者にも分かりやすい形です。', null, ['最重要']),
      T('ページを要約する', 'Summarize page', 'ボタンを押したら、activeTab と scripting で今のページの本文を取り出して送ります。広告やメニューを除いて、本文だけにすると安く正確になります。'),
      T('横で話す', 'Side panel chat', 'サイドパネルに AI との会話の画面を出すと、ページを見ながら質問できます。'),
      T('送る前に見せる', 'Consent', '送る文を利用者に見せてから送る、送らないサイトを決められる、などの作りにすると安心されます。ストアでも、利用者のデータの扱いを説明する必要があります。'),
      T('料金の上限', 'Cost limits', '利用者がボタンを何回も押すと、そのたびに料金がかかります。中継のサーバーで、1人あたりの回数に上限をかけます（<a href="ai-integration.html">AI組み込み辞典</a>）。'),
    ]),
  ]});

/* ================= 7. 公開 ================= */
const SHIP = [
  ['自分の Chrome で、読みこんで試した', true],
  ['使う権限を、いちばん弱い物にした', true],
  ['外のサーバーから JavaScript を読みこんでいない', true],
  ['アイコン（128px）と、スクリーンショットを用意した', false],
  ['何をする拡張かを、ひとことで説明できる（目的はひとつ）', true],
  ['利用者のデータを扱うなら、プライバシーポリシーを書いた', true],
  ['manifest の version を上げてから、zip にした', false],
];
const STORES = [
  ['Chrome ウェブストア', '開発者の登録に、1回だけ登録料がかかる。審査は多くが数日、長いと数週間。目的がひとつの拡張であることが求められる。'],
  ['Microsoft Edge アドオン', '開発者の登録料はかからない。Chrome 向けの拡張が、ほぼそのまま出せる。'],
  ['Firefox（AMO）', '正式版の Firefox に入れるには、Mozilla の署名が要る。ストアに出さない配り方でも、署名は受ける。'],
  ['Safari', 'アプリの形に包んでから出す。Mac の Xcode を使う方法と、Mac なしで App Store Connect に送って包んでもらう方法がある。Apple の開発者の登録が要る。'],
  ['自分やチームだけで使う', 'ストアに出さず「読み込む」で使うか、Chrome ウェブストアの「限定公開」（リンクを知っている人だけ）にする。'],
];
TABS.push({ id:'publish', label:'公開', icon:'🚀',
  intro:'できた拡張は、<b>ストアに出す</b>と、だれでもかんたんに入れられます。出す前に、権限・説明・プライバシーをそろえておくと、審査で戻されにくくなります。',
  sections:[
    C('触って理解する', [
      { name:'ストアに出す前に', en:'Before you publish', h:290, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="ex-chk col ck kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => checklist(el, SHIP, [(t, n) => `まず「${t}」を済ませます${n > 1 ? `（ほか ${n - 1} 件）` : ''}。ここが欠けると、審査で戻されやすくなります。`, '大事な所はそろいました。残りも済ませると、ストアで選ばれやすくなります。', '✓ 出す準備ができました。']),
        desc:'Chrome ウェブストアは、<b>目的がはっきりしたひとつの拡張</b>であること、<b>要る分だけの権限</b>であること、<b>外からコードを読みこまない</b>ことなどを見ます。審査は多くが数日で終わりますが、数週間かかることもあります。',
        prompt:'この拡張を Chrome ウェブストアに出したい。ストアの説明文（短い説明と詳しい説明）、権限ごとの理由、プライバシーの説明の下書きを作って。審査で聞かれそうな所も教えて。' },
    ], null, true),
    { title:'出す場所', note:'登録料や審査の決まりは変わることがあります。出す前に、それぞれの公式のページで確かめます。',
      table:{ head:['出す場所', '要点'], rows:STORES }},
    S('公開の要点', [
      T('更新の出し方', 'Updates', 'manifest の <code>version</code> を上げて、zip にしてアップロードします。審査が終わると、利用者のブラウザに自動で届きます。', null, ['最重要']),
      T('ひとつのコードで何か所にも', 'Cross-browser', 'WXT などの作りの道具を使うと、Chrome・Firefox・Edge 向けを、ひとつのコードから作れます。'),
      T('作りの道具', 'WXT / Plasmo', 'WXT や Plasmo は、拡張づくりを速くする道具です。ファイルを保存すると自動で読みこみ直す、TypeScript や React を使える、などの機能があります。Plasmo は、2025年5月の版の後、新しい版が出ていません（2026年12月の時点）。これから作るなら、更新の続いている WXT が無難です。'),
      T('利用者の声を見る', 'Reviews', 'ストアの評価やレビューに、動かないサイトの報告が来ます。サイトの変更で壊れやすいので、定期的に確かめます。'),
    ]),
  ]});

/* ================= 8. AI に頼む ================= */
const AIQ = [
  ['AI が manifest に "manifest_version": 2 と書いた', 1, 'Chrome では Manifest V2 はもう動きません。V3 で書き直してもらいます。'],
  ['AI が background に "persistent": true を書いた', 1, 'V2 の書き方です。V3 は service_worker で、止まる前提で作ります。'],
  ['AI が「ボタンを押したタブだけで動けばよい」ので activeTab を使った', 0, '警告が出ない、いちばん弱い権限です。'],
  ['AI が CDN の &lt;script src="https://…"&gt; でライブラリを読みこんだ', 1, 'V3 では外のコードを読みこめません。ライブラリを拡張の中に入れます。'],
  ['AI が、止まっても困らないよう、数えた回数を chrome.storage に保存した', 0, 'service worker が止まっても、値が残ります。'],
];
const ERRS = [
  ['「Manifest version 2 is deprecated」などと出て読みこめない', 'manifest_version を 3 にし、background を service_worker に書きかえます。'],
  ['ポップアップのボタンが反応しない', 'ポップアップの HTML の中に、直接 &lt;script&gt; を書いている（インラインのスクリプトは止められる）。JavaScript は別のファイルにして読みこみます。'],
  ['「Could not establish connection. Receiving end does not exist.」', '送った先（コンテンツスクリプトなど）がまだ読みこまれていない、またはそのページに入れない。送る相手と、マッチパターンを確かめます。'],
  ['しばらくすると、数えた値が 0 に戻る', 'service worker が止まり、変数が消えた。chrome.storage に保存します。'],
  ['コンテンツスクリプトが動かないページがある', 'chrome:// やストアのページには入れない／マッチパターンが合っていない／読みこみ後に中身ができるサイト。'],
  ['ほかの所から読みこんだライブラリが動かない', '外のコードは読みこめない。ファイルを拡張の中に入れます。'],
];
TABS.push({ id:'ai', label:'AI に頼む', icon:'🤖',
  intro:'拡張づくりは、AI に頼みやすい作業です。ただ、<b>古い Manifest V2 の書き方</b>が、今でも AI からよく出てきます。最初に「Manifest V3 で」と伝え、出てきた物を見分けます。',
  sections:[
    C('触って理解する', [
      { name:'その答え、そのまま使う？', en:'Check AI answers', h:380, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="ex-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, AIQ, ['そのまま使う', '直してもらう']),
        desc:'頼むときは、<b>Manifest V3</b>・<b>使うブラウザ</b>・<b>やりたい事</b>・<b>使ってよい権限</b>をはじめに伝えます。動かないときは、chrome://extensions の「エラー」と、それぞれの部品の開発者ツールのコンソールを AI に貼ります。',
        prompt:'Manifest V3 の Chrome 拡張を作りたい。やりたい事：（書く）。権限はできるだけ弱く、外のコードは読みこまず、値は chrome.storage に保存して。ファイルの構成・各ファイルの中身・読みこんで試す手順を出して。' },
    ], null, true),
    { title:'よくあるつまずき', note:'エラーは chrome://extensions の拡張のカードにある「エラー」に出ます。ポップアップは右クリックの「検証」、service worker はカードの「service worker」のリンクから、開発者ツールを開けます。',
      table:{ head:['出たこと', 'よくある原因と直し方'], rows:ERRS }},
    S('頼み方', [
      T('V3 と書いて頼む', 'Say MV3', '「Manifest V3 で」「service worker で」「activeTab で」と、はじめに書くだけで、古い書き方が出にくくなります。', null, ['最重要']),
      T('エラーを貼る', 'Paste errors', 'chrome://extensions のエラーと、開発者ツールのコンソールの赤い文を、そのまま AI に貼ります。どの部品で出たか（ポップアップ・ページ・裏）も伝えます。'),
      T('少しずつ足す', 'Small steps', 'まずボタンで「こんにちは」を出す → ページの文字を読む → 保存する、のように、ひとつずつ動かしてから足します。'),
      T('ほかの辞典', 'Related', '権限と安全の考え方は <a href="security.html">セキュリティ辞典</a>、AI の API の使い方は <a href="ai-integration.html">AI組み込み辞典</a>、言葉の翻訳は <a href="i18n.html">多言語対応辞典</a>。'),
    ]),
  ]});

VD.annotate(TABS, {
  'ストアに出す前に': { source:[['Chrome for Developers：審査の流れ', 'https://developer.chrome.com/docs/webstore/review-process'], ['Chrome ウェブストア：品質のガイドライン（目的はひとつ）', 'https://developer.chrome.com/docs/webstore/program-policies/quality-guidelines']], checked:'2026年12月15日' },
  '作りの道具': { source:[['WXT', 'https://wxt.dev/'], ['Plasmo', 'https://docs.plasmo.com/'], ['Plasmo の公開の記録', 'https://github.com/PlasmoHQ/plasmo/releases'], ['WXT の公開の記録', 'https://github.com/wxt-dev/wxt/releases']], checked:'2026年12月29日' },
});
})();
