/* 多言語対応辞典 — A: はじめる / 文字と長さ / 日付・数・お金 / 複数形と語順 / 右から左 */
(function(){
const { $, $$, esc, seg } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="ln-q" data-i="${i}"><span>${q}</span><div class="ln-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.ln-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
function checklist(el, items, msgs){
  $(el, '.ck').innerHTML = items.map(([t], i) => `<label><input type="checkbox" data-i="${i}"> ${t}</label>`).join('');
  const run = () => { const off = $$(el, '.ck input').filter(x => !x.checked).map(x => items[+x.dataset.i]), heavy = off.filter(x => x[1]);
    verdict($(el, '.res'), heavy.length ? 'bad' : off.length ? 'warn' : 'ok', heavy.length ? msgs[0](heavy[0][0], heavy.length) : off.length ? msgs[1] : msgs[2]); };
  $$(el, '.ck input').forEach(x => x.onchange = run); run();
}
window.LNX = { S, C, T, verdict, sorter, checklist };

/* ================= 1. はじめる ================= */
const BAD = [
  ['画面の文字を、コードに直接書いている', true],
  ['数と言葉を + でつないで文を作っている', true],
  ['日付を自分で「2026/12/15」と組み立てている', true],
  ['ボタンの幅を、日本語の長さで決めている', false],
  ['余白を margin-left / right で書いている', false],
  ['&lt;html lang&gt; を言語ごとに変えていない', true],
];
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'<b>多言語対応</b>（i18n）は、<b>翻訳する前の準備</b>がほとんどです。画面の文字をコードから出して翻訳ファイルに移し、日付や数を言語に合わせて表示し、長い言葉や右から左の文字でも崩れない画面にします。準備ができていれば、翻訳そのものは AI にも頼めます。',
  sections:[
    C('触って理解する', [
      { name:'翻訳の前に、直すところ', en:'Readiness check', h:255, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="ln-chk col ck"></div><div class="kt-verdict res"></div></div>',
        init:(el) => checklist(el, BAD.map(([t, h]) => ['直した：' + t, h]), [(t, n) => `まず「${t.replace('直した：', '')}」を直します${n > 1 ? `（ほか ${n - 1} 件）` : ''}。翻訳はその後です。`, '大事な所は直りました。残りは、崩れが見つかったときに。', '✓ 翻訳を始められる状態です。']),
        desc:'言語を足すたびにコードを書き換えるのは大変です。<b>文字は翻訳ファイルへ</b>・<b>文は丸ごと翻訳する</b>・<b>日付や数は Intl に任せる</b>・<b>幅と向きに余裕を持たせる</b>。この4つを先に済ませておくと、2つ目以降の言語はファイルを足すだけになります。',
        prompt:'このアプリ（フォルダ構成を貼る）を多言語対応にしたい。まず日本語の文字を全部翻訳ファイル（ja.json）に移して、コードからはキーで読むようにして。使うライブラリは、私のフレームワーク（名前）に合う物を選んで理由も書いて。' },
    ], null, true),
    S('言葉', [
      T('i18n と l10n', 'Internationalization / Localization', 'i18n（国際化）は、どの言語にも対応できるように<b>作りを整える</b>こと。l10n（地域化）は、ある言語・地域に合わせて<b>訳して合わせる</b>こと。i と n の間が18文字なので i18n と書きます。', null, ['最重要']),
      T('ロケール', 'Locale', '言語と地域の組。<code>ja-JP</code>（日本の日本語）・<code>en-US</code>（アメリカの英語）・<code>pt-BR</code>（ブラジルのポルトガル語）のように書きます（BCP 47）。同じ英語でも、日付の順や通貨がちがいます。'),
      T('翻訳ファイル', 'Message catalog', '言語ごとに「キー → 文」を並べたファイル。<code>ja.json</code> の <code>"cart.buy": "購入する"</code> と <code>en.json</code> の <code>"cart.buy": "Buy"</code> のように、同じキーで言語を切り替えます。'),
      T('lang 属性', 'lang attribute', '<code>&lt;html lang="ja"&gt;</code> は、読み上げソフトの発音や、ブラウザが選ぶ字の形（日本語と中国語の漢字のちがい）に効きます。言語ごとに必ず変えます。'),
      T('Intl', 'Intl API', 'ブラウザと Node.js に入っている、日付・数・お金・複数形・並べ替え・文字の区切りを言語に合わせる道具。ライブラリを入れなくても、多くのことができます。', null, ['最重要']),
      T('i18next・next-intl', 'Libraries', '翻訳ファイルの読みこみと切り替えをしてくれるライブラリ。i18next（React なら react-i18next）や、Next.js 向けの next-intl がよく使われます。'),
    ]),
  ]});

/* ================= 2. 文字と長さ ================= */
const LEN = [['保存', 'Save', 'Speichern', 'Enregistrer'], ['設定', 'Settings', 'Einstellungen', 'Paramètres'], ['ログアウト', 'Log out', 'Abmelden', 'Se déconnecter'], ['お気に入りに追加', 'Add to favorites', 'Zu Favoriten hinzufügen', 'Ajouter aux favoris']];
TABS.push({ id:'text', label:'文字と長さ', icon:'Aa',
  intro:'日本語は短く、ドイツ語やフランス語は長くなりがちです。また、絵文字や「が」と「か＋゛」のように、<b>見た目の1文字が、コンピュータでは何文字にもなる</b>ことがあります。',
  sections:[
    C('触って理解する', [
      { name:'言語で長さが変わる', en:'Text expansion', h:260, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="ln-k">言語</b><span class="s1"></span></div><div class="ln-btns bt"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const run = (i) => {
            $(el, '.bt').innerHTML = LEN.map(r => `<div><button type="button" tabindex="-1" class="fix">${i === 4 ? esc(LNC.pseudo(r[1])) : esc(r[i])}</button><button type="button" tabindex="-1" class="flex">${i === 4 ? esc(LNC.pseudo(r[1])) : esc(r[i])}</button></div>`).join('');
            const over = $$(el, '.bt .fix').filter(b => b.scrollWidth > b.clientWidth + 1).length;
            verdict($(el, '.res'), over ? 'bad' : 'ok', (over ? `左の<b>幅を決めたボタン</b>で、${over} 個がはみ出しました。` : '✓ どちらのボタンにも収まっています。') + '<small>右は、中身に合わせて伸びる・折り返すボタンです。' + (i === 4 ? '疑似翻訳は、英語を約1.4倍に伸ばして、崩れを先に見つける方法です。' : '') + '</small>'); };
          $(el, '.s1').replaceWith(seg(['日本語', '英語', 'ドイツ語', 'フランス語', '疑似翻訳'], i => run(i)).el); },
        desc:'翻訳すると、文の長さは大きく変わります。英語から見て、ドイツ語やフランス語は<b>3割ほど長く</b>なることがあります。ボタンや見出しは幅を決めず、<b>伸びる・折り返す</b>作りにします。翻訳が届く前に、<b>疑似翻訳</b>（文字を少し変えて長くした仮の言語）で崩れを探せます。',
        prompt:'このアプリに、英語を元に「文字を変えて 40% 長くした」疑似翻訳の言語（例：en-XA）を足して。開発中だけ選べるようにし、はみ出す・切れる・訳し忘れの場所を見つけやすくして。' },
      { name:'見た目の1文字を数える', en:'Grapheme clusters', h:330, tags:['体験'],
        demo:'<div class="kt"><input class="kt-in tx" value="家族👨‍👩‍👧に👋🏽！" aria-label="数える文字" spellcheck="false"><div class="ln-cnt ct"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const tx = $(el, '.tx'); const run = () => { const v = tx.value, c = LNC.chars(v), cut = LNC.cut(v, 3);
            $(el, '.ct').innerHTML = `<div><small>見た目の文字</small><b>${c.graphemes}</b></div><div><small>コードポイント</small><b>${c.codePoints}</b></div><div><small>.length</small><b>${c.length}</b></div><p>3文字で切ると：ふつう <code>${esc(v.slice(0, 3))}</code> ／ 正しく <code>${esc(cut.safe)}</code></p>`;
            verdict($(el, '.res'), c.length !== c.graphemes ? 'warn' : 'ok', c.length !== c.graphemes ? `<code>.length</code> は <b>${c.length}</b> ですが、見た目は <b>${c.graphemes}</b> 文字です。文字数の上限や切り取りは <code>Intl.Segmenter</code> で数えます。` : '✓ この文字なら、どの数え方でも同じです。'); };
          tx.oninput = run; run(); },
        desc:'家族の絵文字 👨‍👩‍👧 は、見た目は1文字でも、中では5つの文字をつないでいます。JavaScript の <code>.length</code> で数えたり切ったりすると、<b>絵文字が壊れたり、上限の数がずれたり</b>します。<code>Intl.Segmenter</code> を使うと、見た目の1文字（書記素）ごとに分けられます。',
        prompt:'このプロフィールの「名前は20文字まで」の判定を、絵文字や結合文字でも見た目の文字数で数えるように、Intl.Segmenter で直して。サーバー側の判定も同じ数え方にして。' },
    ], null, true),
    S('文字の要点', [
      T('UTF-8 で統一する', 'UTF-8', 'ファイル・データベース・通信を全部 UTF-8 にします。データベースは絵文字が入る設定か確かめます（MySQL なら utf8mb4）。', null, ['最重要']),
      T('フォントの用意', 'Font fallback', '日本語のフォントには、タイ語やアラビア語の字が入っていません。言語ごとに合うフォントを並べ、なければ端末のフォントに任せます。'),
      T('漢字の字形', 'Han unification', '同じ漢字でも、日本語・中国語（簡体・繁体）・韓国語で形が少しちがいます。<code>lang</code> 属性が正しいと、ブラウザが合う形を選びます。'),
      T('並べ替え', 'Collation', '五十音順やアルファベット順は、<code>Intl.Collator</code> か <code>localeCompare</code> で並べます。文字コードの順で並べると、言語によっておかしな順になります。'),
      T('大文字と小文字', 'Case mapping', 'トルコ語の i の大文字は İ など、言語で変わります。<code>toLocaleUpperCase("tr")</code> のように言語を渡します。'),
      T('改行の位置', 'Line breaking', 'タイ語などは単語の間に空白がありません。日本語では <code>word-break: auto-phrase</code> で、文節で折り返せるブラウザもあります。'),
    ]),
  ]});

/* ================= 3. 日付・数・お金 ================= */
const LOCS = ['ja-JP', 'en-US', 'en-GB', 'de-DE', 'fr-FR', 'ar-EG', 'hi-IN'];
const AT = new Date('2026-12-15T09:30:00Z');
TABS.push({ id:'format', label:'日付・数・お金', icon:'¥',
  intro:'「12/01/2026」は、アメリカでは12月1日、イギリスでは1月12日です。日付・時刻・数・お金の書き方は国によってちがうので、<b>自分で組み立てず、Intl に任せます</b>。',
  sections:[
    C('触って理解する', [
      { name:'同じ値を、言語ごとに表示', en:'Intl formatting', h:380, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="ln-k">時間帯</b><span class="s1"></span></div><div class="ln-fm fm"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const TZ = ['Asia/Tokyo', 'America/New_York', 'UTC'];
          const run = (z) => { const tz = TZ[z];
            $(el, '.fm').innerHTML = `<table><thead><tr><th>ロケール</th><th>日付と時刻</th><th>数</th><th>お金</th></tr></thead><tbody>${LOCS.map(l => `<tr><th><code>${l}</code></th><td dir="auto">${new Intl.DateTimeFormat(l, { dateStyle:'medium', timeStyle:'short', timeZone:tz }).format(AT)}</td><td dir="auto">${new Intl.NumberFormat(l).format(1234567.891)}</td><td dir="auto">${new Intl.NumberFormat(l, { style:'currency', currency:l === 'ja-JP' ? 'JPY' : l === 'en-GB' ? 'GBP' : l === 'en-US' ? 'USD' : l === 'ar-EG' ? 'EGP' : l === 'hi-IN' ? 'INR' : 'EUR' }).format(12345.6)}</td></tr>`).join('')}</tbody></table>`;
            verdict($(el, '.res'), '', `同じ「2026年12月15日 09:30（UTC）」でも、<b>時間帯</b>（${tz}）で日付や時刻が変わり、<b>ロケール</b>で並び順・区切り・数字の字が変わります。インドでは <b>12,34,567</b> のように区切ります。`); };
          $(el, '.s1').replaceWith(seg(['東京', 'ニューヨーク', 'UTC'], run).el); },
        desc:'<code>Intl.DateTimeFormat</code> と <code>Intl.NumberFormat</code> に、ロケールと時間帯を渡すだけで、その国の書き方になります。<b>保存は UTC</b>（世界共通の時刻）か、時間帯付きで行い、<b>表示のときだけ</b>見る人の時間帯にします。この表は、今あなたのブラウザが計算しています。',
        prompt:'このアプリの日付・時刻・金額の表示を、全部 Intl.DateTimeFormat と Intl.NumberFormat に置きかえて。データベースには UTC で保存し、表示は利用者の時間帯とロケールにして。' },
    ], null, true),
    S('書式の要点', [
      T('時間帯を必ず持つ', 'Time zones', '「12月15日 9時」だけでは、どこの9時か分かりません。予約や締め切りは、時間帯を一緒に保存します（<a href="automation.html">自動化辞典</a>の cron とタイムゾーンも参照）。', null, ['最重要']),
      T('相対的な時刻', 'RelativeTimeFormat', '「3分前」「明日」は <code>Intl.RelativeTimeFormat</code> で言語に合わせます。'),
      T('並べるときの「と」', 'ListFormat', '「りんご、みかん、ぶどう」「apples, oranges, and grapes」の区切りと最後の「and」は、<code>Intl.ListFormat</code> で作れます。'),
      T('お金は通貨を決めて', 'Currency', '表示の言語と、払うお金の種類（通貨）は別です。英語で表示しても円で払うなら <code>currency:"JPY"</code>。小数点以下の桁も通貨で変わります（円は0桁）。'),
      T('Temporal', 'Temporal', '日付と時刻を正しく扱うための新しい JavaScript の道具。2026年12月に、<b>主なブラウザの最新版で使えるように</b>なりました。古い端末やブラウザには、まだありません。長く使う人が多いサイトでは、代わりの部品（polyfill）か date-fns などのライブラリも用意します。'),
      T('名前と住所の形', 'Names & addresses', '「姓・名」の順や、ふりがなの有無、住所の書く順は国でちがいます。入力欄を「姓」「名」に分けるかは、使う国に合わせて決めます。'),
    ]),
  ]});

/* ================= 4. 複数形と語順 ================= */
const MSG = {
  ja:'{name} さんが {count, plural, =0 {まだ写真を追加していません} other {写真を # 枚追加しました}}',
  en:'{name} {count, plural, =0 {hasn\'t added any photos yet} one {added # photo} other {added # photos}}',
  ar:'{count, plural, zero {لا صور} one {صورة واحدة} two {صورتان} few {# صور} many {# صورة} other {# صورة}} — {name}',
};
TABS.push({ id:'plural', label:'複数形と語順', icon:'#',
  intro:'日本語は「1枚」も「5枚」も同じ形ですが、英語は photo と photos、アラビア語は<b>6つ</b>の形を使い分けます。また語順も言語でちがうので、<b>文をつなぎ合わせて作ってはいけません</b>。',
  sections:[
    C('触って理解する', [
      { name:'数で変わる文を作る', en:'ICU MessageFormat', h:255, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="ln-k">言語</b><span class="s1"></span></div><textarea class="kt-in mono ln-src src" spellcheck="false" aria-label="翻訳の文（ICU MessageFormat）"></textarea><div class="ln-ctl"><b>count</b><input type="range" class="ct" min="0" max="25" step="1" value="1" aria-label="count"><em></em></div><div class="ln-out out" dir="auto"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { let loc = 'ja'; const src = $(el, '.src');
          const run = () => { const n = +$(el, '.ct').value; $(el, '.ct').nextElementSibling.textContent = n;
            try { const r = LNC.icu(src.value, { name:'Ana', count:n }, loc), cat = new Intl.PluralRules(loc).select(n);
              $(el, '.out').textContent = r.out; $(el, '.out').setAttribute('lang', loc);
              verdict($(el, '.res'), r.missing.length ? 'warn' : 'ok', `${loc} では ${n} は「<b>${cat}</b>」の形（この言語の形：${new Intl.PluralRules(loc).resolvedOptions().pluralCategories.join('・')}）。${r.missing.length ? `<br>値のない名前：${r.missing.map(esc).join('・')}` : ''}`); }
            catch (e){ $(el, '.out').textContent = '—'; verdict($(el, '.res'), 'bad', '書き方のまちがい：' + esc(e.message)); } };
          $(el, '.s1').replaceWith(seg(['日本語', '英語', 'アラビア語'], i => { loc = ['ja', 'en', 'ar'][i]; src.value = MSG[loc]; run(); }).el);
          src.oninput = run; $(el, '.ct').oninput = run; },
        desc:'<b>ICU MessageFormat</b> は、数や性別で変わる文を、<b>文まるごと</b>翻訳ファイルに書く書き方です。<code>{count, plural, one {…} other {…}}</code> の <code>one</code>・<code>few</code> などの区分は、言語ごとに Unicode の CLDR で決まっていて、<code>Intl.PluralRules</code> で調べられます。<code>#</code> の所に数が入ります。',
        prompt:'このアプリの「〇件」「〇人」のような、数とつないで作っている文を全部探して、ICU MessageFormat の複数形で書き直して。英語の one/other と、=0 の時の文も用意して。' },
    ], null, true),
    S('語順の要点', [
      T('文をつないで作らない', 'No concatenation', '<code>"ようこそ、" + name + "さん"</code> は、英語では <code>"Welcome, " + name</code>、ほかの言語では名前が前に来ることもあります。<code>{name}</code> の入った文をまるごと翻訳します。', 'コードの中で + や文字列テンプレートで文をつないでいる所を探して、{name} などの名前付きの穴を持つ翻訳キーに書き直して。', ['最重要']),
      T('名前付きの穴', 'Named placeholders', '<code>{0}</code> ではなく <code>{name}</code>・<code>{count}</code> のように名前を付けると、翻訳する人が意味を分かり、言語ごとに順番を入れかえられます。'),
      T('性別で変わる言葉', 'select', 'フランス語などは、人の性別で形容詞の形が変わります。<code>{gender, select, female {…} male {…} other {…}}</code> で書き分けます。性別が分からないときの <code>other</code> も必ず用意します。'),
      T('数の区分は言語で決まる', 'CLDR plural rules', '英語は one と other、ロシア語やポーランド語は one・few・many、アラビア語は zero から many と other まで。フランス語では 0 も one（単数）です。自分で if 文を書かず、ライブラリと CLDR に任せます。'),
      T('MessageFormat 2', 'MessageFormat 2.0', 'Unicode が決めた、ICU MessageFormat の次の書き方。2026年には仕様が安定版になりました。JavaScript に入れる提案（Intl.MessageFormat）は、まだ初めの段階です。'),
    ]),
  ]});

/* ================= 5. 右から左 ================= */
TABS.push({ id:'rtl', label:'右から左', icon:'⇆',
  intro:'アラビア語・ヘブライ語・ペルシャ語などは、<b>右から左</b>に書きます。文字だけでなく、<b>画面の並びも左右が反対</b>になります。CSS を「左・右」ではなく「始まり・終わり」で書いておくと、自動で入れかわります。',
  sections:[
    C('触って理解する', [
      { name:'左右ではなく、始まりと終わり', en:'Logical properties', h:270, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row ln-two2"><b class="ln-k">向き</b><span class="s1"></span><b class="ln-k">CSS</b><span class="s2"></span></div><div class="ln-rtl rv"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { let rtl = false, logical = true;
          const run = () => { const tx = rtl ? { t:'الإعدادات', s:'تغيير اللغة والإشعارات', b:'حفظ' } : { t:'Settings', s:'Change language and notifications', b:'Save' };
            $(el, '.rv').innerHTML = `<div class="card ${logical ? 'lg' : 'ph'}" dir="${rtl ? 'rtl' : 'ltr'}" lang="${rtl ? 'ar' : 'en'}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" d="M3 7h18M3 17h18"/><circle cx="8" cy="7" r="3.6" fill="currentColor"/><circle cx="16" cy="17" r="3.6" fill="currentColor"/></svg><div><b>${tx.t}</b><small>${tx.s}</small></div><span class="ar">${logical ? '›' : '→'}</span><button type="button" tabindex="-1">${tx.b}</button></div><code>${logical ? '.icon { margin-inline-end: 12px; }\n.text { text-align: start; }' : '.icon { margin-right: 12px; }\n.text { text-align: left; }'}</code>`;
            const bad = rtl && !logical; verdict($(el, '.rv').nextElementSibling, bad ? 'bad' : 'ok', bad ? '<b>左右で書いた CSS</b> は入れかわらないので、絵の後ろの余白や文字のそろえが反対側に残り、矢印も逆を向いたままです。' : rtl ? '✓ 始まり・終わりで書いたので、<code>dir="rtl"</code> だけで並びが自然に入れかわりました。矢印などの向きのある絵は、別に反転させます。' : '左から右の言語では、どちらの書き方でも同じに見えます。'); };
          $(el, '.s1').replaceWith(seg(['左から右（英語）', '右から左（アラビア語）'], i => { rtl = i === 1; run(); }).el);
          $(el, '.s2').replaceWith(seg(['始まり・終わり', '左・右'], i => { logical = i === 0; run(); }).el); run(); },
        desc:'<code>&lt;html dir="rtl"&gt;</code> を付けると、文字も並びも右から左になります。CSS は <code>margin-left</code> ではなく <code>margin-inline-start</code>、<code>left</code> ではなく <code>inset-inline-start</code> のような<b>論理プロパティ</b>で書くと、向きに合わせて自動で入れかわります。flex や grid の並びも自動で反対になります。',
        prompt:'このサイトの CSS で、margin-left・padding-right・left・text-align: left などの左右の指定を、論理プロパティ（margin-inline-start など）に置きかえて。矢印などの向きのある絵は、[dir=rtl] のときに反転させて。' },
    ], null, true),
    S('右から左の要点', [
      T('dir は HTML に書く', 'dir attribute', '向きは CSS の direction ではなく、<code>&lt;html dir="rtl"&gt;</code> のように HTML で指定します。利用者が書いた文には <code>dir="auto"</code> を付けると、中身から向きを決めてくれます。', null, ['最重要']),
      T('数字とまざった文', 'Bidi text', '右から左の文に英語や数字がまざると、並びが入れかわって見えることがあります。名前や数字を差しこむ所は <code>&lt;bdi&gt;</code> で囲むと、まわりと混ざりません。'),
      T('反転させる絵・させない絵', 'Mirroring icons', '「戻る」「次へ」の矢印や進み具合は反転させます。時計・再生ボタン・ロゴ・チェックの印は、ふつう反転させません。'),
      T('Tailwind の書き方', 'Tailwind logical', 'Tailwind CSS では <code>ml-4</code> の代わりに <code>ms-4</code>（start）、<code>pr-2</code> の代わりに <code>pe-2</code>（end）を使います。'),
    ]),
  ]});

VD.annotate(TABS, {
  '見た目の1文字を数える': { source:[['MDN Intl.Segmenter', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter']], checked:'2026年12月15日' },
  '数の区分は言語で決まる': { source:[['Unicode CLDR 複数形の決まり', 'https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html']], checked:'2026年12月15日' },
  'MessageFormat 2': { source:[['Unicode UTS #35 Part 9（MessageFormat）', 'https://unicode.org/reports/tr35/tr35-messageFormat.html'], ['TC39 Intl.MessageFormat の提案', 'https://github.com/tc39/proposal-intl-messageformat']], checked:'2026年12月15日' },
  'Temporal': { source:[['MDN Temporal', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal'], ['Temporal の提案（TC39）', 'https://github.com/tc39/proposal-temporal']], checked:'2026年12月29日' },
  '左右ではなく、始まりと終わり': { source:[['MDN CSS logical properties', 'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values']], checked:'2026年12月15日' },
  'dir は HTML に書く': { source:[['W3C Structural markup and right-to-left text in HTML', 'https://www.w3.org/International/questions/qa-html-dir']], checked:'2026年12月15日' },
});
})();
