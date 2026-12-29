/* i18n — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT;
const { verdict } = LNX;
const DAY = '2026年12月29日', TOUCH = '触って理解する', M = 'https://developer.mozilla.org/en-US/docs/Web/', JSI = M + 'JavaScript/Reference/Global_Objects/Intl/';
const F = (name, en, desc, prompt, source, tags, code) => Object.assign({ name, en, desc, prompt, tags }, source ? { source, checked:DAY } : {}, code ? { code, codeLabel:'JavaScript' } : {});
const D = (name, en, o) => Object.assign({ name, en, wide:true, checked:DAY }, o);
// ロケールごとの結果を、前からある表の形で並べる
const table = (heads, rows) => `<table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><th><code>${esc(r[0])}</code></th>${r.slice(1).map(c => `<td dir="auto">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const tryDo = (f, alt = '（このブラウザは未対応）') => { try { return f(); } catch (e){ return alt; } };
const CHIP = '<style>.nx-i18n-chips{display:flex;flex-wrap:wrap;gap:6px;min-width:0;padding:12px 14px;border-radius:4px;background:var(--surface);color:var(--text);font-size:16px;line-height:1.7}.nx-i18n-chips span{max-width:100%;padding:2px 10px;border:1px solid var(--border-strong);border-radius:4px;overflow-wrap:anywhere}.nx-i18n-chips span.pt{border-style:dashed;color:var(--muted)}.nx-i18n-in{width:100%;min-height:44px;font-size:16px}</style>';

/* ================= 1. はじめる ================= */
NX.add('start', { title:'対応する言語を決める前に', note:'いくつの言語を、どこまで訳すか。先に決めておくと、後の手直しが減ります。', layout:'rows', items:[
  { name:'言語の選び方と、訳す範囲', en:'Choosing languages', tags:['最重要'], desc:'「使う人がいるか」「質問に答えられるか」「直し続けられるか」で選びます。<b>全部を訳す必要はありません</b>。画面・料金・問い合わせ・規約の順に、大事な所から始めます。訳していない所は、元の言語のままだと書いておきます。', prompt:'このサービスを、日本語のほかに1〜2の言語へ広げたい。アクセス解析の国と言語、問い合わせの数をもとに候補を比べて。画面・料金・ヘルプ・規約のうち、最初に訳す範囲と、訳さない時の見せ方も提案して。' },
  F('EUの公用語は24', 'EU official languages', 'EUには<b>24の公用語</b>があります。「ヨーロッパ向け＝英語」ではありません。どの国の人に売るかを決めてから、言語を選びます。物を売る時の説明や契約の言葉には、国ごとの決まりもあるので、売る前にその国の決まりを確かめます。', 'ドイツとフランスの人にも、小さなアプリを売りたい。まず訳す言語、値段の見せ方、申し込みの確認画面で必要な言葉を挙げて。法律で確かめるべき所は「要確認」とし、調べる公式の窓口も書いて。', [['EU の言語（欧州連合・英語）', 'https://european-union.europa.eu/principles-countries-history/languages_en']]),
  F('アプリだけ別の言語にする設定', 'Per-app language', '端末は英語、あるアプリだけ日本語、という使い方があります。Android 13 からは、<b>端末の設定でアプリごとの言語</b>を選べます。アプリの側で、対応する言語の一覧を用意しておくと、そこに出ます。', 'この Android アプリを、端末の設定の「アプリの言語」に対応させて。対応言語は日本語・英語・韓国語です。変える設定ファイルと、言語を変えた後に画面が正しく変わるかの確かめ方も書いて。', [['Per-app language preferences（Android Developers・英語）', 'https://developer.android.com/guide/topics/resources/app-languages']]),
  F('訳さない所の印', 'translate="no"', '商品名・コード・人の名前が、ブラウザの自動翻訳で変わってしまう事があります。HTML に <code>translate="no"</code> を付けると、<b>「ここは訳さない」</b>と伝えられます。Google 翻訳などの自動翻訳が、この印を見ます。', 'このページで、自動翻訳されると困る所（商品名・コード・注文番号・人名）を探して、translate="no" を付けて。付けすぎると読めなくなるので、付けた理由も一覧にして。', [['translate 属性（MDN・英語）', M + 'HTML/Reference/Global_attributes/translate']]),
] });

/* ================= 2. 文字と長さ ================= */
const SORTS = [['ja', '日本語', ['バナナ', 'いちご', 'りんご', 'ばなな', 'アボカド', 'ぶどう']], ['ja', '番号つき', ['写真10', '写真2', '写真1', '写真20', '写真3']], ['de', 'ドイツ語', ['Zoo', 'Öl', 'Apfel', 'Äpfel', 'Ofen']], ['sv', 'スウェーデン語', ['Zoo', 'Öl', 'Apfel', 'Äpfel', 'Ofen']]];
const WORDS = [['ja', '日本語', '明日は東京で会議があります。資料を忘れずに。'], ['th', 'タイ語', 'สวัสดีครับ ยินดีต้อนรับ'], ['en', '英語', "Let's meet at 9:30. Don't be late!"]];
NX.into('text', TOUCH, [
  D('並べかえを、言語に任せる', 'Intl.Collator', { h:330, tags:['体験'], source:[['Intl.Collator（MDN・英語）', JSI + 'Collator']],
    demo:'<div class="kt"><div class="sg"></div><div class="ln-fm fm"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => { $(el, '.sg').append(seg(SORTS.map(x => x[1]), (i) => { const [l, , w] = SORTS[i], a = [...w].sort(), b = [...w].sort(new Intl.Collator(l, { numeric:true }).compare);
        $(el, '.fm').innerHTML = table(['順番', 'ふつうの sort()', 'Intl.Collator'], w.map((_, k) => [String(k + 1), a[k], b[k]]));
        const n = w.filter((_, k) => a[k] !== b[k]).length; verdict($(el, '.res'), n ? 'warn' : 'ok', n ? `${n}か所で順番がちがいます。ふつうの <code>sort()</code> は、文字の番号の順に並べるためです。` : 'この言語では、同じ順になりました。同じ単語でも、言語が変わると正しい順が変わります。'); }, 0).el); },
    desc:'ふつうの <code>sort()</code> だと、ひらがなとカタカナが分かれ、「写真10」が「写真2」より前に来ます。<code>Intl.Collator</code> に<b>言語</b>と <code>numeric:true</code> を渡すと、人が期待する順になります。同じ Ä でも、ドイツ語とスウェーデン語で場所がちがいます。',
    prompt:'一覧の並べかえを、Intl.Collator に置きかえて。言語は画面の言語、番号は数の大きさで比べて。ひらがな・カタカナ・漢字・英字・空の名前が混ざった10件で、前と後の順番を見せて。漢字は読み方の順にならない事も説明して。' }),
  D('文を、単語で区切る', 'Intl.Segmenter', { h:300, tags:['体験'], hint:'文を書きかえてみる', source:[['Intl.Segmenter（MDN・英語）', JSI + 'Segmenter']],
    demo:CHIP + '<div class="kt"><div class="sg"></div><input class="kt-in nx-i18n-in tx" aria-label="区切る文" spellcheck="false"><div class="nx-i18n-chips cs"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => { let l = 'ja'; const tx = $(el, '.tx'), run = () => { if (!Intl.Segmenter){ verdict($(el, '.res'), 'warn', 'このブラウザは未対応です。'); return; }
        const s = [...new Intl.Segmenter(l, { granularity:'word' }).segment(tx.value)], w = s.filter(x => x.isWordLike), st = [...new Intl.Segmenter(l, { granularity:'sentence' }).segment(tx.value)].length;
        $(el, '.cs').innerHTML = s.filter(x => x.segment.trim()).map(x => `<span class="${x.isWordLike ? '' : 'pt'}">${esc(x.segment)}</span>`).join('') || '（文を入れてください）'; verdict($(el, '.res'), '', `言葉 <b>${w.length}</b>・文 <b>${tx.value ? st : 0}</b>。空白で分けただけだと <b>${tx.value.split(/\s+/).filter(Boolean).length}</b> 個になります。`); };
      tx.oninput = run; $(el, '.sg').append(seg(WORDS.map(x => x[1]), (i) => { l = WORDS[i][0]; tx.value = WORDS[i][2]; run(); }, 0).el); },
    desc:'日本語やタイ語は、単語の間に空白がありません。<code>Intl.Segmenter</code> の <code>granularity:"word"</code> を使うと、<b>ブラウザが持つ辞書で区切れます</b>。単語の数・検索の言葉の強調・ダブルクリックの選択に使えます。区切り方は、ブラウザの版で少し変わります。',
    prompt:'日本語の記事の「言葉の数」と「読む時間の目安」を出したい。Intl.Segmenter で単語を数える関数を書いて。記号は数えず、対応していないブラウザでは文字数で代わりに出して。例文3つで結果を見せて。' }),
  D('全角と半角を、そろえてから比べる', 'Unicode normalization', { h:330, tags:['体験'], hint:'文字を書きかえてみる', source:[['String.prototype.normalize()（MDN・英語）', M + 'JavaScript/Reference/Global_Objects/String/normalize']],
    demo:'<style>.nx-i18n-nf{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.nx-i18n-nf label{display:grid;gap:4px;font-size:13.5px;font-weight:700}.nx-i18n-nf input{min-height:44px;width:100%;font-size:16px}@container (max-width:420px){.nx-i18n-nf{grid-template-columns:minmax(0,1fr)}}</style><div class="kt"><div class="nx-i18n-nf"><label>登録した文字<input class="kt-in a" value="ＡＢＣ－１２３ ガム" spellcheck="false"></label><label>検索した文字<input class="kt-in b" value="ABC-123 ｶﾞﾑ" spellcheck="false"></label></div><div class="ln-fm fm"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => { const run = () => { const a = $(el, '.a').value, b = $(el, '.b').value, R = [['そのまま', (s) => s], ['NFC', (s) => s.normalize('NFC')], ['NFKC', (s) => s.normalize('NFKC')]];
        $(el, '.fm').innerHTML = table(['そろえ方', '登録', '検索', '同じ？'], R.map(([n, f]) => [n, f(a), f(b), f(a) === f(b) ? '○ 同じ' : '× ちがう'])); const ok = a.normalize('NFKC') === b.normalize('NFKC');
        verdict($(el, '.res'), ok ? 'ok' : 'warn', ok ? 'NFKC でそろえると、同じ文字として見つかります。' : 'NFKC でも、まだちがいます。長音「ー」とハイフン「-」、大文字と小文字、ひらがなとカタカナは、別にそろえます。'); };
      $$(el, 'input').forEach(i => i.oninput = run); run(); },
    desc:'見た目が似ていても、全角と半角は別の文字です。<code>normalize("NFKC")</code> で<b>全角の英数字は半角に、半角のカナは全角に</b>そろいます。「㈱」が「(株)」になるなど、元にもどせない変化もあるので、元の文字は残し、検索用に別の列を作ります。',
    prompt:'商品の検索で、全角・半角・大文字・小文字のちがいを気にせず探せるようにして。元の名前は変えず、検索用の列に NFKC と小文字にした物を入れて。ひらがなとカタカナもそろえる関数と、確かめの例を8つ書いて。' }),
]);
NX.add('text', { title:'日本語と、世界の文字の決まり', note:'折り返し・引用符・ローマ字など、文字の見た目に関わる決まりです。', layout:'rows', items:[
  F('ローマ字のつづり方（2025年に改定）', 'Romanization of Japanese', '国のローマ字の決まりが、<b>2025年12月22日に新しくなりました</b>。1954年の決まりは廃止です。し→shi、つ→tsu のような、ヘボン式に近い書き方が基本になりました。人の名前や会社の名前は、本人が決めた書き方を大事にします。', '日本の地名と駅名の英語表記を、2025年の「ローマ字のつづり方」に合わせて見直したい。今の一覧から、変わりそうな物だけを抜き出して、前・後・理由を表にして。人名と会社名は変えないで。', [['ローマ字のつづり方 令和7年内閣告示第4号（文化庁）', 'https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/roma/index2.html']], ['新しい']),
  F('日本語の行の決まり（禁則）', 'line-break: strict', '「、」「。」や小さい「っ」「ゃ」が、行の先頭に来ると読みにくくなります。CSS の <code>line-break: strict</code> で、<b>行の頭と終わりの決まりを厳しめ</b>にできます。見出しは <code>word-break: auto-phrase</code> と合わせると、言葉の途中で切れにくくなります。', '日本語の本文と見出しの折り返しを整えて。本文は line-break: strict、見出しは文節で折り返し、長い英単語とURLははみ出さないようにして。幅320pxと1000pxで確かめる手順も書いて。', [['line-break（MDN・英語）', M + 'CSS/Reference/Properties/line-break']]),
  F('長い単語をハイフンで折る', 'hyphens: auto', 'ドイツ語のような長い単語は、せまい画面ではみ出します。CSS の <code>hyphens: auto</code> で、<b>その言語の決まりに合わせてハイフンを入れて</b>折れます。言語は <code>lang</code> 属性で決まるので、lang がまちがっていると働きません。', 'ドイツ語と英語のページで、長い単語がカードからはみ出さないようにして。lang 属性を正しくした上で hyphens: auto を使い、商品名とURLには入れないで。幅320pxで見る例文も3つ作って。', [['hyphens（MDN・英語）', M + 'CSS/Reference/Properties/hyphens']]),
  F('引用符も、言語で変わる', 'quotes: auto', '日本語は「 」、英語は “ ”、フランス語は « » のように、引用の印がちがいます。HTML の <code>&lt;q&gt;</code> を使うと、<b>ブラウザが lang に合わせて</b>印を付けます。翻訳の文に直接書く時は、訳す人へのメモに残します。', '翻訳ファイルの中の引用符を調べて、言語ごとの書き方とちがう所を一覧にして。日本語は「 」、英語は “ ”、フランス語は « » とし、コードの中の " は変えないで。', [['quotes（MDN・英語）', M + 'CSS/Reference/Properties/quotes']]),
  F('短い言葉ほど、長くなる', 'Text expansion rates', 'W3C が紹介している IBM の目安では、英語からヨーロッパの言葉に訳すと、<b>10文字までの短い言葉は2〜3倍</b>、70文字をこえる文は1.3倍ほどになります。ボタンやタブのような短い言葉ほど、余裕がいります。タイ語のように、背の高い字もあります。', 'ボタン・タブ・見出し・本文を、英語から訳した時に伸びる割合で点検して。短い言葉は3倍、本文は1.3倍の仮の文を入れ、切れる所とはみ出す所を一覧にして。', [['Text size in translation（W3C・英語）', 'https://www.w3.org/International/articles/article-text-size']]),
  F('大文字・小文字・記号を気にせず探す', 'Collator sensitivity', '検索で「café」を「cafe」でも見つけたい時は、<code>Intl.Collator</code> の <code>sensitivity:"base"</code> で比べられます。<b>どの記号を同じと見るかは、言語で変わります</b>。ä と a は、ドイツ語では同じ、スウェーデン語では別の文字です。', '人の名前の検索で、アクセント記号と大文字・小文字のちがいを気にしないようにして。Intl.Collator の sensitivity: "base" を使い、ドイツ語とスウェーデン語で結果が変わる例を見せて。', [['Intl.Collator（MDN・英語）', JSI + 'Collator']], null, 'const same = new Intl.Collator("de", { sensitivity: "base" });\nsame.compare("ä", "a") === 0;   // true（ドイツ語）'),
] });

/* ================= 3. 日付・数・お金 ================= */
const NUMK = [['短い数', { notation:'compact' }, 1234567], ['短い数（言葉）', { notation:'compact', compactDisplay:'long' }, 1234567], ['速さ', { style:'unit', unit:'kilometer-per-hour' }, 50], ['量', { style:'unit', unit:'liter', unitDisplay:'long' }, 1.5], ['割合', { style:'percent', maximumFractionDigits:1 }, 0.256], ['増えた・減った', { signDisplay:'exceptZero' }, 12]];
const NL = ['ja-JP', 'en-US', 'de-DE', 'fr-FR', 'pt-BR', 'hi-IN'];
const UNITS = [['日', 'day'], ['時間', 'hour'], ['週', 'week'], ['月', 'month']];
const CALS = [['ja-JP-u-ca-japanese', '和暦'], ['ja-JP', '西暦'], ['zh-TW-u-ca-roc', '台湾（民国）'], ['th-TH-u-ca-buddhist', 'タイ（仏暦）'], ['ar-SA-u-ca-islamic-umalqura', 'イスラム暦'], ['he-IL-u-ca-hebrew', 'ユダヤ暦']];
const WK = [['ja-JP', '日本'], ['en-GB', 'イギリス'], ['fr-FR', 'フランス'], ['ar-EG', 'エジプト']], WKB = { 'ja-JP':[7, [6, 7]], 'en-GB':[1, [6, 7]], 'fr-FR':[1, [6, 7]], 'ar-EG':[6, [5, 6]] };
NX.into('format', TOUCH, [
  D('単位・短い数を、言語で書く', 'Intl.NumberFormat', { h:390, tags:['体験'], source:[['Intl.NumberFormat のオプション（MDN・英語）', JSI + 'NumberFormat/NumberFormat']],
    demo:'<div class="kt"><div class="sg"></div><div class="ln-fm fm"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => { $(el, '.sg').append(seg(NUMK.map(x => x[0]), (i) => { const [, o, v] = NUMK[i]; $(el, '.fm').innerHTML = table(['ロケール', `${v} の表示`], NL.map(l => [l, tryDo(() => new Intl.NumberFormat(l, o).format(v))])); verdict($(el, '.res'), '', `渡した設定：<code>${esc(JSON.stringify(o))}</code>`); }, 0).el); },
    desc:'「123万」「1.2M」「50 km/h」のような書き方も、<code>Intl.NumberFormat</code> が言語に合わせて作ります。<b>「万」と「M」は区切る桁がちがう</b>ので、自分で割り算をして文字を付けないようにします。小数点の「.」と「,」も言語で変わります。',
    prompt:'再生回数・距離・重さ・割合の表示を、Intl.NumberFormat に置きかえて。再生回数は短い数、距離と重さは単位つき、割合は小数1桁まで。日本語・英語・ドイツ語の結果を表で見せて。' }),
  D('「3日前」「明日」を作る', 'Intl.RelativeTimeFormat', { h:360, tags:['体験'], hint:'つまみを動かす', source:[['Intl.RelativeTimeFormat（MDN・英語）', JSI + 'RelativeTimeFormat']],
    demo:'<div class="kt"><div class="sg"></div><div class="ln-ctl"><b>今から</b><input type="range" class="rg" min="-10" max="10" step="1" value="1" style="min-height:44px" aria-label="今からの差"><em></em></div><div class="ln-fm fm"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => { let u = 0; const r = $(el, '.rg'), run = () => { const n = +r.value, x = UNITS[u][1]; $(el, '.ln-ctl em').textContent = (n > 0 ? '+' : '') + n;
        $(el, '.fm').innerHTML = table(['ロケール', '言葉で（auto）', '数で（always）'], ['ja-JP', 'en-US', 'pl-PL', 'ar-EG'].map(l => [l, ...['auto', 'always'].map(m => new Intl.RelativeTimeFormat(l, { numeric:m }).format(n, x))]));
        verdict($(el, '.res'), '', `<code>numeric:"auto"</code> だと「昨日」「明日」のような言葉になり、<code>"always"</code> だと必ず数で出ます。`); };
      r.oninput = run; $(el, '.sg').append(seg(UNITS.map(x => x[0]), (i) => { u = i; run(); }, 0).el); run(); },
    desc:'「何日の差か」は自分で計算し、<b>言葉にする所を Intl に任せます</b>。ポーランド語のように、数で形が変わる言語も正しく出ます。古い投稿は「3か月前」より日付の方が分かりやすいので、7日をこえたら日付にする、などの境目も決めます。',
    prompt:'投稿の時刻を、1分以内は「たった今」、24時間以内は「◯時間前」、7日以内は「◯日前」、それより古い時は日付で出す関数を書いて。言葉は Intl.RelativeTimeFormat、日付は Intl.DateTimeFormat を使い、時間帯は引数で受け取って。境目の値で確かめて。' }),
  D('和暦と、世界の暦', 'Calendars', { h:390, tags:['体験'], hint:'日付を選ぶ', source:[['Intl.supportedValuesOf()（MDN・英語）', JSI + 'supportedValuesOf']],
    demo:'<div class="kt"><label class="kt-lbl" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">日付<input type="date" class="kt-in dt" value="2019-05-01" min="1900-01-01" max="2100-12-31" style="min-height:44px"></label><div class="ln-fm fm"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => { const d = $(el, '.dt'), run = () => { if (!d.value) return; const [y, m, x] = d.value.split('-').map(Number), t = new Date(Date.UTC(y, m - 1, x, 3)); if (isNaN(t)) return;
        $(el, '.fm').innerHTML = table(['ロケールと暦', '名前', '表示'], CALS.map(([l, n]) => [l, n, tryDo(() => new Intl.DateTimeFormat(l, { dateStyle:'long', timeZone:'UTC' }).format(t))]));
        verdict($(el, '.res'), '', `保存する値はどれも同じ <b>${esc(d.value)}</b> です。変えるのは、見せ方だけにします。`); };
      d.oninput = run; run(); },
    desc:'ロケールの後ろに <code>-u-ca-japanese</code> を付けると、<b>和暦</b>で出ます。2019年5月1日は「令和元年」になります。保存は西暦にし、見せる時だけ変えます。元号の表を自分で持たないので、新しい元号ができた時は、ブラウザの更新で変わります。',
    prompt:'申込書の日付を、画面では和暦（令和8年12月29日）、データでは 2026-12-29 で持つようにして。表示は Intl.DateTimeFormat の ja-JP-u-ca-japanese を使って。2019年4月30日と5月1日、1989年1月7日と8日で正しいかを確かめて。' }),
  D('週の始まりと、休みの曜日', 'Intl.Locale getWeekInfo', { h:340, tags:['体験'], source:[['Intl.Locale.prototype.getWeekInfo()（MDN・英語）', JSI + 'Locale/getWeekInfo']],
    demo:'<style>.nx-i18n-wk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;padding:10px;border-radius:4px;background:var(--surface);color:var(--text);font-size:14px;text-align:center;font-variant-numeric:tabular-nums}.nx-i18n-wk b,.nx-i18n-wk span{padding:7px 0;border-radius:3px}.nx-i18n-wk b{font-size:13px}.nx-i18n-wk .off{background:var(--surface-2);color:var(--accent);font-weight:700}</style><div class="kt"><div class="sg"></div><div class="nx-i18n-wk"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => { $(el, '.sg').append(seg(WK.map(x => x[1]), (i) => { const l = WK[i][0], L = new Intl.Locale(l), w = L.getWeekInfo ? L.getWeekInfo() : L.weekInfo, first = w ? w.firstDay : WKB[l][0], off = w ? w.weekend : WKB[l][1], order = [...Array(7)].map((_, k) => (first - 1 + k) % 7 + 1), nm = new Intl.DateTimeFormat(l, { weekday:'short', timeZone:'UTC' }), name = (d) => nm.format(new Date(Date.UTC(2024, 0, d)));   // 2024年1月1日は月曜日
        const f1 = new Date(Date.UTC(2026, 11, 1)).getUTCDay() || 7, pad = order.indexOf(f1), cls = (d) => off.includes(d) ? 'off' : '';
        $(el, '.nx-i18n-wk').innerHTML = order.map(d => `<b class="${cls(d)}">${esc(name(d))}</b>`).join('') + '<span></span>'.repeat(pad) + [...Array(31)].map((_, k) => `<span class="${cls((f1 - 1 + k) % 7 + 1)}">${k + 1}</span>`).join('');
        verdict($(el, '.res'), '', `${WK[i][1]}（<code>${l}</code>）は、週の始まりが <b>${esc(name(first))}</b>、休みは <b>${off.map(d => esc(name(d))).join('・')}</b> です。2026年12月のカレンダーです。`); }, 0).el); },
    desc:'カレンダーを日曜から始めるか、月曜から始めるかは、<b>地域で変わります</b>。土日が休みとも限りません。<code>getWeekInfo()</code> で調べられます。主なブラウザの最新版がそろったのは2026年7月なので、古いブラウザのために、代わりの値も用意します。',
    prompt:'このカレンダーの部品を、週の始まりと休みの曜日が地域で変わるようにして。Intl.Locale の getWeekInfo() を使い、無いブラウザでは日本は日曜始まり、ヨーロッパは月曜始まりの代わりの表を使って。利用者が自分で選べる設定も付けて。' }),
  D('一覧を「と」「または」でつなぐ', 'Intl.ListFormat', { h:300, tags:['体験'], source:[['Intl.ListFormat（MDN・英語）', JSI + 'ListFormat']],
    demo:'<div class="kt"><div class="sg"></div><input class="kt-in tx" value="A4, B5, はがき" style="min-height:44px;width:100%" aria-label="つなぐ物（カンマで区切る）" spellcheck="false"><div class="ln-fm fm"></div></div>',
    init:(el) => { let t = 'conjunction'; const x = $(el, '.tx'), run = () => { const a = x.value.split(/[,、]/).map(s => s.trim()).filter(Boolean); $(el, '.fm').innerHTML = table(['ロケール', 'つないだ文'], ['ja-JP', 'en-US', 'en-GB', 'de-DE', 'ar-EG'].map(l => [l, new Intl.ListFormat(l, { type:t }).format(a) || '（なし）'])); };
      x.oninput = run; $(el, '.sg').append(seg(['と（全部）', 'または（どれか）'], (i) => { t = ['conjunction', 'disjunction'][i]; run(); }, 0).el); },
    desc:'「A、B、またはC」「A, B, or C」のつなぎ方は、言語でちがいます。英語は、アメリカとイギリスで最後のカンマもちがいます。<code>join("、")</code> で作らず、<code>Intl.ListFormat</code> に<b>配列をそのまま</b>渡します。',
    prompt:'「参加者：◯さん、◯さん、ほか3人」の文を、言語ごとに自然に作る関数を書いて。Intl.ListFormat と複数形を使い、0人・1人・2人・5人の例を日本語と英語で見せて。' }),
  D('時間の長さを書く', 'Intl.DurationFormat', { h:320, tags:['体験'], hint:'つまみを動かす', source:[['Intl.DurationFormat（MDN・英語）', JSI + 'DurationFormat']],
    demo:'<div class="kt"><div class="ln-ctl"><b>秒数</b><input type="range" class="rg" min="5" max="9000" step="5" value="3905" style="min-height:44px" aria-label="秒数"><em></em></div><div class="ln-fm fm"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => { const r = $(el, '.rg'), run = () => { const s = +r.value, d = { hours:Math.floor(s / 3600), minutes:Math.floor(s % 3600 / 60), seconds:s % 60 }; $(el, '.ln-ctl em').textContent = s; const has = typeof Intl.DurationFormat === 'function';
        $(el, '.fm').innerHTML = table(['ロケール', '言葉で', '短く', '時計の形'], ['ja-JP', 'en-US', 'fr-FR'].map(l => [l, ...['long', 'narrow', 'digital'].map(st => has ? new Intl.DurationFormat(l, { style:st }).format(d) : '—')]));
        verdict($(el, '.res'), has ? '' : 'warn', has ? `渡したのは <code>${esc(JSON.stringify(d))}</code>。秒の合計を、先に時・分・秒へ分けてから渡します。` : 'このブラウザは未対応です。代わりのライブラリか、自分で作った文を使います。'); };
      r.oninput = run; run(); },
    desc:'動画の長さやタイマーの「1時間5分」を、言語に合わせて書く道具です。<code>digital</code> にすると「1:05:05」の形になります。主なブラウザがそろったのは2025年です。<b>「いつ」を表す時刻とは別の物</b>なので、日付の道具で代わりにしないようにします。',
    prompt:'学習の記録で、合計の秒数を「1時間5分」の形で出したい。Intl.DurationFormat を使い、0の単位は出さず、60秒より短い時は秒で出して。対応していないブラウザ用の代わりも書いて。' }),
]);
NX.add('format', { title:'日付・暦・入力の、もう一歩', note:'見せる時だけでなく、入れてもらう時と、しまう時の決まりです。', layout:'rows', items:[
  F('期間の表示（12月29日〜31日）', 'formatRange', '「12月29日〜31日」のような期間は、<code>formatRange()</code> に<b>始まりと終わりを渡す</b>と、同じ月や年を省いて書いてくれます。つなぐ記号も言語に合います。自分で「〜」を入れると、英語や右から左の言語でおかしくなります。', '予約の期間の表示を formatRange に置きかえて。同じ日・同じ月・年をまたぐ場合の3つを、日本語・英語・アラビア語で見せて。時間帯は宿の場所に合わせて。', [['Intl.DateTimeFormat.prototype.formatRange()（MDN・英語）', JSI + 'DateTimeFormat/formatRange']], null, 'new Intl.DateTimeFormat("en", { dateStyle: "medium" })\n  .formatRange(new Date(2026, 11, 29), new Date(2026, 11, 31));\n// "Dec 29 – 31, 2026"'),
  F('祝日は、国の公式データで', 'Public holidays', 'ブラウザは祝日を知りません。日本の祝日は、<b>内閣府が CSV で公開</b>しています。2026年12月の時点で、2027年の分まであります。2028年の分は、2027年2月に出る予定です。計算だけで作ると、振替休日や法律の変更でずれます。', '内閣府の祝日CSVを読みこんで、営業日を数える機能を作って。CSVの文字コードを確かめ、日付の形をそろえて。来年分が無い時は、推測せずに警告を出して。年に1回、新しいCSVに変える手順も書いて。', [['国民の祝日について（内閣府）', 'https://www8.cao.go.jp/chosei/shukujitsu/gaiyou.html']], ['実践']),
  F('時間帯は、名前で持つ', 'IANA time zone', '「+9時間」のような差ではなく、<code>Asia/Tokyo</code> のような<b>時間帯の名前</b>で持ちます。夏の時間（サマータイム）や、国が決まりを変えた時の差は、この名前のデータベースが知っています。データは、国の決定に合わせて更新されます。', '海外の人と会う予定を保存する形を設計して。時刻、時間帯の名前（America/New_York など）、作った人の時間帯を分けて持って。夏時間の切りかわりの日に、時刻がずれないかを確かめる例も作って。', [['Time Zone Database（IANA・英語）', 'https://www.iana.org/time-zones']]),
  F('Temporal の型の選び方', 'Temporal types', '<code>Temporal</code> は、目的ごとに型が分かれています。<b>誕生日は PlainDate</b>（日付だけ）、<b>会議は ZonedDateTime</b>（時間帯つき）、<b>記録の時刻は Instant</b>（世界で1つの瞬間）。2026年12月に主なブラウザの最新版がそろいました。古い端末のために、代わりの部品も考えます。', 'このアプリの Date を使っている所を調べ、誕生日・締め切り・予約・記録の時刻に分けて。それぞれ Temporal のどの型が合うかと、今変えるべきか、古いブラウザのために待つべきかを表にして。', [['Temporal（MDN・英語）', M + 'JavaScript/Reference/Global_Objects/Temporal']], ['新しい'], 'const birthday = Temporal.PlainDate.from("2010-04-01");\nconst today = Temporal.Now.plainDateISO("Asia/Tokyo");\nbirthday.until(today, { largestUnit: "year" }).years;'),
  F('まぎらわしくない日付の書き方', 'ISO 8601 and month names', '04/05/26 は、国によって4月5日にも5月4日にも読めます。W3C は、<b>月を文字で書く</b>か、<b>2026-04-05 の順</b>で書く方法を紹介しています。ファイル名や表では 2026-04-05、人が読む文では「5 April 2026」のような形が向いています。', 'このページの日付の書き方を調べて、国によって読みちがえる物を一覧にして。表とファイル名は 2026-04-05 の形、本文は Intl の dateStyle: "long" に直して。', [['Date formats（W3C・英語）', 'https://www.w3.org/International/questions/qa-date-format']]),
  { name:'数の入力は、読み取りがむずかしい', en:'Parsing localized numbers', tags:['注意'], desc:'「1.234」は、英語では1より少し大きい数、ドイツ語では千二百三十四です。<b>Intl は表示の道具</b>で、入力された文字を数に直す働きはありません。金額の欄は <code>inputmode="decimal"</code> にし、読み取った結果を「1,234円」と見せて確かめてもらいます。', prompt:'金額の入力欄を、日本・アメリカ・ドイツの書き方に対応させて。読み取れない時は、勝手に直さずに聞き返して。入力の下に、読み取った数を大きく見せて。「1.234」「1,234」「１２３４」「1 234」の例で確かめて。' },
  F('名前の欄は、1つから考える', 'Personal names', '世界には、名字がない人、名前が3つ以上の人、名字が先の人がいます。W3C は、<b>名と姓を分ける必要が本当にあるか</b>を考え、できれば「氏名」の1つの欄にする事を勧めています。呼び方が要る時は、「何とお呼びすればよいですか」と別に聞きます。', '会員登録の名前の欄を、海外の人も使える形に直して。氏名は1つの欄、呼び方の欄は任意にして。文字の種類と長さの制限をゆるめ、日本向けに要る「ふりがな」は、日本を選んだ時だけ出して。', [['Personal names around the world（W3C・英語）', 'https://www.w3.org/International/questions/qa-personal-names']]),
  F('電話番号の欄', 'Telephone input', '電話番号の形は国でちがうので、<code>type="tel"</code> は<b>形の正しさを自動では調べません</b>。国番号を選ぶ欄を付けるか、「+81」から書いてもらいます。先頭の0が消えるので、数ではなく文字としてしまいます。', '電話番号の欄を、国番号の選択つきで作って。type="tel" と autocomplete を正しく付け、空白とハイフンは入れても受け付けて。しまう形は「+」と数字だけの文字にし、確かめ用の例を5つ書いて。', [['input type="tel"（MDN・英語）', M + 'HTML/Reference/Elements/input/tel']]),
] });

/* ================= 4. 複数形と語順 ================= */
const ORD = { en:{ one:'st', two:'nd', few:'rd', other:'th' } }, OL = [['en', '英語'], ['fr', 'フランス語'], ['sv', 'スウェーデン語'], ['it', 'イタリア語'], ['ja', '日本語']];
NX.into('plural', TOUCH, [
  D('1st・2nd・3rd を正しく付ける', 'Ordinal plural rules', { h:350, tags:['体験'], hint:'つまみを動かす', source:[['Intl.PluralRules（MDN・英語）', JSI + 'PluralRules'], ['Language Plural Rules（Unicode CLDR・英語）', 'https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html']],
    demo:'<div class="kt"><div class="ln-ctl"><b>順位</b><input type="range" class="rg" min="1" max="113" step="1" value="11" style="min-height:44px" aria-label="順位"><em></em></div><div class="ln-out out" lang="en"></div><div class="ln-fm fm"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => { const r = $(el, '.rg'), run = () => { const n = +r.value, c = new Intl.PluralRules('en', { type:'ordinal' }).select(n); $(el, '.ln-ctl em').textContent = n; $(el, '.out').textContent = n + ORD.en[c] + ' place';
        $(el, '.fm').innerHTML = table(['言語', '名前', '個数の形', '順番の形'], OL.map(([l, nm]) => [l, nm, new Intl.PluralRules(l).select(n), new Intl.PluralRules(l, { type:'ordinal' }).select(n)]));
        verdict($(el, '.res'), [11, 12, 13, 111, 112, 113].includes(n) ? 'warn' : '', [11, 12, 13, 111, 112, 113].includes(n) ? '11・12・13で終わる数は、1・2・3で終わっていても <b>th</b> です。最後の1文字だけを見る自作の計算は、ここでまちがえます。' : `英語で ${n} は「<b>${c}</b>」の形なので、<b>${ORD.en[c]}</b> を付けます。`); };
      r.oninput = run; run(); },
    desc:'「何個」と「何番目」では、言葉の形の決まりがちがいます。<code>Intl.PluralRules</code> に <code>type:"ordinal"</code> を渡すと、<b>順番の形</b>が分かります。英語は st・nd・rd・th の4つ、日本語は1つだけです。21は 21st、11は 11th になります。',
    prompt:'ランキングの順位を、英語では 1st・2nd・3rd・11th・21st、日本語では「1位」と出す関数を書いて。Intl.PluralRules の ordinal を使い、1〜30と111〜113の結果を表で見せて。' }),
]);
NX.add('plural', { title:'数と人を入れる文の注意', note:'日本語では気づきにくい、数・人・範囲の書き方です。', layout:'rows', items:[
  { name:'0件の時の文は、別に書く', en:'Zero state message', tags:['基本'], desc:'「0件の結果」と出すより、<b>「見つかりませんでした。言葉を短くしてみてください」</b>の方が、次にする事が分かります。ICU では <code>=0 {…}</code> と書きます。英語には zero の形がないので、<code>zero</code> ではなく <code>=0</code> を使います。', prompt:'検索・カート・通知・履歴の「0件」の文を、日本語と英語で作って。それぞれ、何もない事と、次にできる事を1つ入れて。ICU MessageFormat の =0 と other で書いて。' },
  F('範囲の数（1〜2個）', 'selectRange', '「1〜2 items」のように、範囲にも形があります。<code>Intl.PluralRules</code> の <code>selectRange(1, 2)</code> で、<b>その言語で正しい形</b>が分かります。最後の数だけを見て決めると、まちがう言語があります。', '「残り1〜3席」のような範囲の文を、日本語・英語・フランス語で作って。Intl.PluralRules の selectRange と、NumberFormat の formatRange を使って、端の値（0〜1、1〜1、1〜2）で確かめて。', [['Intl.PluralRules（MDN・英語）', JSI + 'PluralRules']]),
  { name:'日本語の数え方（人・枚・本）', en:'Japanese counters', desc:'日本語は形が変わらない代わりに、<b>「人・枚・本・台」の言葉が物で変わります</b>。英語の「{count} items」を訳すと「3アイテム」になりがちです。訳す人に、何を数えるかを伝えます。物の種類が変わる所は、文ごと分けます。', prompt:'英語の翻訳ファイルの {count} の入った文を全部探して、日本語で合う数え方（人・枚・本・台・件）を付けて。何を数えるか分からないキーは、勝手に決めずに質問の一覧にして。' },
  { name:'「さん」と、名前の順', en:'Honorifics and name order', desc:'日本語の「さん」は、英語では付けません。<code>{name}さん</code> を訳す時は、<b>「さん」も文の一部</b>として、言語ごとに消したり変えたりします。姓と名の順もデータの側で決めつけず、見せる名前を1つの値で渡します。', prompt:'翻訳ファイルの中で、名前が入る文を全部見直して。日本語は「さん」、英語は敬称なし、韓国語は「님」とし、名前の前後の空白と句読点も言語に合わせて。変えた所を表で見せて。' },
] });

/* ================= 5. 右から左 ================= */
NX.into('rtl', '右から左の要点', [
  { name:'電話番号・注文番号が、並びかわる', en:'Bidi isolation in RTL text', tags:['注意'], desc:'アラビア語の文の中に、番号や英語の商品名を入れると、<b>記号の場所が入れかわって</b>見える事があります。入る値を <code>&lt;bdi&gt;</code> で囲むと、まわりの文と分けて並べられます。利用者の名前のように、何語か分からない値にも使います。', prompt:'アラビア語の画面で、注文番号・電話番号・英語の商品名・利用者の名前が正しく並ぶようにして。値を bdi で囲み、「(+81) 3-1234-5678」「No.12-34」の例で、前と後の見え方を比べて。' },
  { name:'アラビア語がなくても、向きを試す', en:'RTL smoke test', tags:['手順'], desc:'読めなくても、崩れは見つけられます。開発者ツールで <code>&lt;html dir="rtl"&gt;</code> に変えて、<b>左右が鏡のように入れかわるか</b>を見ます。もどる矢印は向きを変え、再生ボタン・時計・ロゴは変えません。', prompt:'dir="rtl" に変えた時の崩れを調べて。left・right を使ったCSS、向きを変えるべき矢印、変えてはいけないアイコンを3つに分けて一覧にし、直した後の確かめ方も書いて。' },
]);

/* ================= 6. 翻訳ファイル ================= */
NX.add('files', { title:'ほかの道具と、やり取りする形', note:'翻訳する人やサービスに渡す時は、道具ごとに決まった形のファイルを使います。', layout:'rows', items:[
  F('XLIFF（翻訳を渡すための形）', 'XLIFF', '翻訳の道具どうしで、<b>元の文と訳を組にして渡す</b>ための、XML の決まりです。訳の状態やメモも入れられます。翻訳会社に頼む時や、iPhone アプリの翻訳のやり取りで見かけます。', 'この ja.json を、翻訳会社に渡す XLIFF 2.1 に変えて。元の言語は日本語、訳す先は英語とドイツ語。キーごとのメモを入れ、もどってきた XLIFF から JSON に直すスクリプトも書いて。', [['XLIFF 2.1（OASIS・英語）', 'https://docs.oasis-open.org/xliff/xliff-core/v2.1/xliff-core-v2.1.html']]),
  F('PO ファイル（gettext）', 'PO files', '元の文 <code>msgid</code> と、訳 <code>msgstr</code> を並べる、昔からある形です。Python や PHP の道具でよく使われます。<b>元の文そのものがキー</b>になるので、元の文を直すと、訳も見直しになります。<code>fuzzy</code> の印は「確かめが要る」の意味です。', 'この PO ファイルを読んで、訳が空の物・fuzzy の物・穴の名前がちがう物を一覧にして。直す順番を、画面でよく見る所から並べて。', [['PO Files（GNU gettext・英語）', 'https://www.gnu.org/software/gettext/manual/html_node/PO-Files.html']]),
  F('ARB ファイル（Flutter）', 'Application Resource Bundle', 'Flutter のアプリで使う、JSON に似た翻訳ファイルです。<code>app_en.arb</code> のように言語ごとに置きます。<code>@キー名</code> の所に、<b>説明と、入る値の型</b>を書けます。ここから、アプリで使うコードを自動で作れます。', 'この Flutter アプリを日本語と英語に対応させて。lib/l10n に app_ja.arb と app_en.arb を作り、画面の文字を移して。複数形の文には説明と型を付け、作られたコードの使い方も見せて。', [['Internationalizing Flutter apps（英語）', 'https://docs.flutter.dev/ui/internationalization']]),
] });

/* ================= 7. 言語の選び方と URL ================= */
const TAGS_ = ['zh-Hant-TW', 'en-GB', 'sr-Cyrl', 'ja-JP-u-ca-japanese', 'en-UK', 'jp', 'zh_TW'];
NX.into('locale', TOUCH, [
  D('言語タグを分解する', 'BCP 47 / Intl.Locale', { h:380, tags:['体験'], hint:'タグを書きかえてみる', source:[['Choosing a Language Tag（W3C・英語）', 'https://www.w3.org/International/questions/qa-choosing-language-tags'], ['Intl.Locale（MDN・英語）', JSI + 'Locale']],
    demo:'<div class="kt"><input class="kt-in mono tg" style="min-height:44px;width:100%" aria-label="言語タグ" spellcheck="false" autocomplete="off"><div class="kt-row ln-chips ex"></div><div class="ln-fm fm"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => { const t = $(el, '.tg'), dn = (type, v) => { const n = tryDo(() => new Intl.DisplayNames('ja', { type }).of(v), v); return n === v ? '' : n; };
      const run = () => { const v = t.value.trim(); let L; try { L = new Intl.Locale(v); } catch (e){ $(el, '.fm').innerHTML = ''; verdict($(el, '.res'), 'bad', /_/.test(v) ? '「_」は使えません。<b>「-」でつなぎます</b>（zh-TW）。' : 'タグの形になっていません。'); return; }
          const ln = dn('language', L.language), fix = L.toString();
          $(el, '.fm').innerHTML = table(['部品', '値', '意味'], [['言語', L.language, ln || '（知らない言語）'], ['文字', L.script || 'なし', L.script ? dn('script', L.script) : '書かなくてよい'], ['地域', L.region || 'なし', L.region ? dn('region', L.region) : '決めない'], ['追加', L.calendar ? `ca-${L.calendar}` : 'なし', L.calendar ? '暦の指定' : '']]);
          if (!ln) verdict($(el, '.res'), 'bad', `「${esc(L.language)}」という言語は見つかりません。${L.language === 'jp' ? '<b>日本語は ja、日本は JP</b> です。' : ''}`);
          else if (fix !== v) verdict($(el, '.res'), 'warn', `正しい書き方は <b>${esc(fix)}</b> です。${/-UK\b/i.test(v) ? 'イギリスの地域コードは GB です。' : ''}`);
          else verdict($(el, '.res'), 'ok', `<b>${esc(dn('language', L.baseName) || ln)}</b>。このタグは使えます。`); };
      $(el, '.ex').innerHTML = TAGS_.map(x => `<button type="button" class="kt-btn">${x}</button>`).join(''); $$(el, '.ex button').forEach(b => b.onclick = () => { t.value = b.textContent; run(); }); t.value = TAGS_[0]; t.oninput = run; run(); },
    desc:'言語タグは、<b>言語-文字-地域</b>の順に「-」でつなぎます。短く書くのが基本で、区別が要る時だけ足します。まちがいが多いのは、<code>jp</code>（正しくは ja）と <code>en-UK</code>（正しくは en-GB）です。<code>lang</code>・<code>hreflang</code>・Intl の全部で使います。',
    prompt:'このサイトの lang 属性・hreflang・翻訳ファイルの名前に使っている言語タグを全部集めて、BCP 47 に合わない物を探して。jp・en-UK・zh_TW のようなまちがいと、直した時に変わるURLも一覧にして。' }),
]);
NX.add('locale', { title:'言語と地域を、まちがえないために', note:'言語・文字・地域は別の物です。国が分かっても、読める言葉は分かりません。', layout:'rows', items:[
  F('hreflang で使えるコード', 'hreflang codes', 'Google が読む hreflang は、<b>2文字の言語コード</b>と、付けるなら<b>2文字の国コード</b>です。国だけは書けません。<code>es-419</code>（中南米のスペイン語）のような番号の地域は使えません。イギリスは <code>UK</code> でなく <code>GB</code> です。', 'サイトの全ページの hreflang を集めて、使えないコード・自分自身の行の抜け・お互いに指していない組を一覧にして。直した後のタグも、ページごとに出して。', [['ローカライズ版のページを Google に伝える（Google 検索セントラル）', 'https://developers.google.com/search/docs/specialty/international/localized-versions']], ['最重要']),
  F('文字の種類のタグ（zh-Hant・sr-Cyrl）', 'Script subtag', '同じ言語でも、使う文字がちがう事があります。中国語の繁体字は <code>zh-Hant</code>、簡体字は <code>zh-Hans</code>。セルビア語には、キリル文字とラテン文字があります。<b>区別が要る時だけ</b>書き、日本語のように決まっている時は書きません。', '中国語のページを、簡体字と繁体字で用意します。lang・hreflang・URL・翻訳ファイル名・フォントの指定に使うタグをそろえて、表にして。香港の人に見せるページの考え方も書いて。', [['Choosing a Language Tag（W3C・英語）', 'https://www.w3.org/International/questions/qa-choosing-language-tags']]),
  { name:'今いる国で、言語を決めない', en:'Do not infer language from location', tags:['注意'], desc:'旅行中の人や、海外でくらす人には、<b>今いる国の言葉が読めない</b>事があります。言語はブラウザの設定と本人の選択で決めます。国が要るのは、通貨・送料・法律の表示です。2つの設定は、別々に選べるようにします。', prompt:'言語と国（通貨・配送先）を別々に選べる設定画面を作って。最初の値はブラウザの言語から選び、国は聞くだけにして。「日本に住む英語の人」「ドイツを旅行中の日本の人」の2つの場合で、表示を確かめて。' },
  F('リンクの先が別の言語の時', 'Link language', '押した先が読めない言葉だと、もどる手間がかかります。リンクの後に「<b>（英語）</b>」と書くと、押す前に決められます。色や国旗だけで伝えず、文字で書きます。<code>hreflang="en"</code> を付けると、機械にも伝わります。', 'このサイトの外へのリンクで、行き先が英語の物を探して、「（英語）」と hreflang を付けて。同じ言語の物には付けないで。行き先の言語が分からない物は一覧に分けて。', [['Indicating the language of a link destination（W3C・英語）', 'https://www.w3.org/International/questions/qa-link-lang']]),
] });

/* ================= 8. 翻訳の進め方 ================= */
NX.into('translate', '翻訳の言葉', [
  F('ブラウザの中で訳す（Translator API）', 'Translator API', '文を外のサービスに送らず、<b>ブラウザの中のAIで訳す</b>ための新しい道具です。2026年12月の時点では、使えないブラウザがあり、試しの段階です。無い時のために、元の文を見せるか、別の翻訳サービスを使う道も作ります。', 'コメントの横に「翻訳」ボタンを付けて。Translator API が使える時だけブラウザの中で訳し、使えない時はボタンを出さないで。訳した文に「自動翻訳」と書き、元の文にもどせるようにして。', [['Translator（MDN・英語）', M + 'API/Translator']], ['新しい']),
  { name:'言葉の強さと、呼びかけ', en:'Formality and address', desc:'ドイツ語やフランス語には、<b>親しい「あなた」と、ていねいな「あなた」</b>があります。日本語の「です・ます」と同じで、混ざると読みにくくなります。訳を頼む前に、どちらにするかを決めて、用語集に書きます。', prompt:'ドイツ語・フランス語・韓国語の訳で、呼びかけのていねいさをそろえたい。学生向けの学習アプリに合う方を選んで理由を書き、今の訳で混ざっている文を一覧にして。' },
  { name:'訳の直しを、受け付ける窓口', en:'Translation feedback', desc:'読む人が、訳のまちがいに一番早く気づきます。<b>「この訳を報告」</b>のリンクを付けて、画面・キー・言語が自動で入るようにします。直したら用語集にも足し、同じまちがいが次の訳で出ないようにします。', prompt:'各ページの下に「訳のまちがいを知らせる」を付けて。送る内容は、ページ・言語・気になった文・直しの案だけにし、名前とメールは求めないで。届いた物を、キーごとにまとめる表も作って。' },
]);

/* ================= 9. AI に頼む ================= */
NX.add('ai', { before:'頼み方', title:'自動で、全部の言語を確かめる', note:'人の目だけでは、言語の数だけ手間が増えます。機械に任せられる所から自動にします。', layout:'rows', items:[
  F('言語と時間帯を変えてテストする', 'Locale emulation', 'テストの道具 Playwright では、<b>ブラウザの言語と時間帯</b>を設定で変えられます。日本時間の朝9時は、アメリカでは前の日です。日付をまたぐ画面を、東京・ニューヨーク・ロンドンの3つで動かすと、1日のずれが見つかります。', 'Playwright の設定に、ja-JP と Asia/Tokyo、en-US と America/New_York、de-DE と Europe/Berlin の3つを足して。予約の日付と金額の表示を確かめるテストを書き、失敗した時は写真を残して。', [['Emulation（Playwright・英語）', 'https://playwright.dev/docs/emulation']], ['実践']),
  { name:'画面を、言語ごとに並べて見る', en:'Screenshot matrix', tags:['手順'], desc:'同じ画面を、日本語・ドイツ語・アラビア語・疑似翻訳で撮って並べます。<b>言葉が読めなくても</b>、切れ・重なり・向きのまちがいは見つかります。幅は320pxと1000pxの2つで撮ると、折り返しの崩れも見えます。', prompt:'主な5画面を、4つの言語と2つの幅（320px・1000px）で撮って、1枚の表に並べるスクリプトを書いて。はみ出した要素があれば、画面・言語・要素の名前を一覧にして。' },
  { name:'直書きの文字を、入る前に止める', en:'No hard-coded strings', desc:'翻訳ファイルに移した後も、新しい画面で文字の直書きが増えます。保存の前やプルリクエストで、<b>コードの中の日本語を探して止める</b>しくみを入れます。コメントとテストは除き、例外は理由を書いて残します。', prompt:'src フォルダの中で、画面に出る日本語の直書きを探すチェックを作って。コメント・テスト・翻訳ファイルは除いて。見つかったら、ファイルと行と、キーの名前の案を出し、CI では失敗にして。' },
] });
})();
