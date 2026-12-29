/* errors — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT, DAY = '2026年12月29日';
const MJ = (p) => [['MDN（JavaScript エラーの参照）', 'https://developer.mozilla.org/ja/docs/Web/JavaScript/Reference/Errors/' + p]], NODE = (p) => [['Node.js ドキュメント', 'https://nodejs.org/api/' + p]], PY = (n, p) => [['Python ドキュメント（' + n + '）', 'https://docs.python.org/3/' + p]], GIT = (p) => [['Git ドキュメント（' + p + '）', 'https://git-scm.com/docs/' + p]];
const TS = [['TypeScript のエラー文の一覧（公式リポジトリ）', 'https://github.com/microsoft/TypeScript/blob/v5.9.3/src/compiler/diagnosticMessages.json']];
const V = { js:'文面は Node.js 24.14.0 で出した物です。Chrome も同じしくみ（V8）を使います。', node:'文面は Windows 11 の Node.js 24.14.0 で出した物です。', py:'文面は Python 3.14.3 で出した物です。', git:'文面は git 2.51 で出した物です。' };
// エラー文 → 意味 → まず見る所 → 直し方の順
const E = (name, en, mean, look, fix, prompt, source, verify, tags) => ({ name:`<code class="err">${esc(name)}</code>`, en, tags, search:name,
  desc:`<b>意味：</b>${mean}<br><b>まず見る所：</b>${look}<br><b>直し方：</b><ol>${fix.map(x => `<li>${x}</li>`).join('')}</ol>`, prompt, source, checked:DAY, verify });

const CSS = `<style>
.stage:has(> .stage-inner > .nx-errors){ height:auto; min-height:0; display:grid; }
.stage:has(> .stage-inner > .nx-errors) > .stage-inner{ position:static; min-width:0; place-items:stretch; }
.nx-errors.kt{ position:relative; min-width:0; gap:12px; padding:16px; font-size:13px; overflow:visible; }
.nx-errors .kt-seg button, .nx-errors .kt-in{ min-height:44px; }
.nx-errors .kt-seg button{ min-width:44px; padding:6px 12px; font-size:13px; line-height:1.4; white-space:normal; }
.nx-errors .kt-verdict{ font-size:13px; line-height:1.7; }
.nx-errors label{ display:grid; gap:6px; font-size:13px; font-weight:700; }
.nx-errors textarea.kt-in{ font-size:13px; line-height:1.7; }
.nx-errors input[type=range]{ width:100%; height:44px; margin:0; accent-color:var(--accent); }
.nx-errors-rows{ border-radius:4px; background:var(--surface); color:var(--text); }
.nx-errors-rows > div{ display:grid; grid-template-columns:minmax(6em, 1fr) minmax(0, 3.4fr); gap:4px 12px; padding:9px 14px; font-size:13px; line-height:1.7; }
.nx-errors-rows > div + div{ border-top:1px solid var(--border); }
.nx-errors-rows code, .nx-errors .kt-verdict code{ font:13px/1.6 var(--mono); overflow-wrap:anywhere; }
.nx-errors-rows .bad{ background:color-mix(in srgb, var(--bad) 9%, var(--surface)); }
.nx-errors-rows .good{ background:color-mix(in srgb, var(--ok) 10%, var(--surface)); }
.nx-errors pre.nx-errors-term{ max-height:none; margin:0; padding:12px 16px; border-radius:4px; background:#1f2328; color:#e8ebee; font:13px/1.75 var(--mono); white-space:pre-wrap; overflow-wrap:anywhere; }
.nx-errors-term mark{ background:#efbb35; color:#1f2328; border-radius:2px; padding:0 3px; }
@media (max-width:480px){ .nx-errors.kt{ padding:12px; } .nx-errors-rows > div{ grid-template-columns:minmax(0, 1fr); } }
</style>`;
const box = (h) => CSS + '<div class="kt nx-errors">' + h + '</div>', RES = '<div class="kt-verdict res" aria-live="polite"></div>';
const say = (el, cls, html) => { const r = $(el, '.res'); r.classList.remove('ok', 'bad', 'warn'); if (cls) r.classList.add(cls); r.innerHTML = html; };
const put = (el, labels, fn, at) => $(el, '.s1').replaceWith(seg(labels, fn, at || 0).el);
const rows = (el, list) => { $(el, '.rows').innerHTML = list.map(([k, v, c]) => `<div class="${c || ''}"><b>${k}</b><span>${v}</span></div>`).join(''); };

/* ================= その場で調べる ================= */
// [形, 種類, 意味, まず見る所, 直し方の順]
const RULES = [
  [/ERESOLVE|peer dep/i, 'npm（ライブラリの組）', '入れようとした物どうしの、使える版が合いません。', '「peer」と書かれた行の、求めている版', '版をそろえる → だめなら古い組を外す → 最後に --legacy-peer-deps'],
  [/Missing script/i, 'npm（命令の名前）', 'package.json に、その名前の命令がありません。', 'package.json の scripts', '今いるフォルダを確かめる → scripts にある名前で動かす'],
  [/EADDRINUSE/i, 'Node.js（番号の重なり）', 'その番号（ポート）を、ほかの物がもう使っています。', '前に動かした開発サーバー', '前の画面で Ctrl+C → 番号を変える'],
  [/ECONNREFUSED/i, 'つながらない（相手が動いていない）', '相手の場所まで届きましたが、受け取る物が動いていません。', 'サーバーやデータベースが動いているか', '動かす → 番号を合わせる → 場所の名前を確かめる'],
  [/ENOTFOUND|ERR_NAME_NOT_RESOLVED/, 'つながらない（名前がまちがい）', 'サイトの名前から、場所を見つけられませんでした。', 'URL の綴りと、ネットの接続', '綴りを直す → ほかのサイトが開くか見る'],
  [/ENOENT|FileNotFoundError|No such file/i, 'ファイルが無い', '書いてある場所に、ファイルがありません。', 'エラー文の最後の場所と、今いるフォルダ', '名前の綴り → 今いるフォルダ → 場所の書き方'],
  [/EACCES|EPERM|PermissionError|Permission denied/i, '権限・使用中', '書きこむ権限が無いか、ほかのアプリが使っています。', 'そのファイルを開いているアプリ', 'アプリを閉じる → 場所を変える → 権限を見る'],
  [/ModuleNotFoundError|ERR_MODULE_NOT_FOUND|Cannot find module|Can't resolve/i, '部品が見つからない', '読みこもうとした部品やファイルがありません。', '引用符の中の名前', '自分のファイルなら場所と拡張子 → ライブラリなら入れ直す'],
  [/CORS/i, 'ブラウザの守り（CORS）', '相手のサーバーが、このサイトからの読み取りを許していません。', 'Network タブの返事の番号', '番号が500なら先にサーバーを直す → 許す設定をサーバーに足す'],
  [/non-fast-forward|fetch first|\[rejected\]/i, 'Git（先に進んでいる）', 'GitHub の側に、手元に無い記録があります。', 'git status の「ahead」「behind」', '取りこむ（pull）→ ぶつかりを直す → 送る（push）'],
  [/CONFLICT|unmerged/i, 'Git（ぶつかり）', '同じ所を両方で変えたので、どちらにするかを決めます。', '「both modified」のファイル', '印の所を直す → git add → git commit'],
  [/UnicodeDecodeError|codec can't/i, '文字コード', '読む時の文字コードが、ファイルと合っていません。', 'ファイルの出どころ（Excel か Web か）', 'encoding を cp932 か utf-8-sig にする'],
  [/IndentationError|TabError/i, 'Python（字下げ）', '行の先頭の空白が、そろっていません。', 'エラーに出た行と、その1つ上の行', '空白4つにそろえる → タブをやめる'],
  [/SyntaxError|Unexpected token|was never closed/i, '書きまちがい', '文の形がくずれていて、読めません。', '^ の場所と、その少し前', 'かっこ・引用符・コンマ → 全角の記号'],
  [/Cannot (read|set) properties of (undefined|null)|'NoneType'/i, '中身が無い', '「無い」物の中身を使おうとしました。', 'その値を作った行', 'データが届いているか → 名前の綴り → 無い時の動きを決める'],
  [/is not a function|is not callable/i, '関数ではない', '動かせない物に ( ) を付けました。', '( ) の直前の名前', '綴り → 読みこみ方 → 値の種類'],
  [/is not defined/i, '名前が無い', 'その名前の物が、まだ作られていません。', '引用符の中の名前', '綴り → 読みこみ忘れ → 書いた順番'],
  [/TS\d{4}|is not assignable/i, 'TypeScript（型）', '動かす前の点検で、値の種類が合いませんでした。', '「type」の後の2つの名前', 'どちらが正しいかを決める → 片方を直す'],
  [/hydrat/i, 'React（表示の食いちがい）', 'サーバーが作った画面と、ブラウザの画面がちがいます。', '日付・乱数・window を使う所', '表示が毎回変わる部分を、読みこんだ後に回す'],
  [/\b50[0234]\b|Internal Server Error|Bad Gateway/i, 'サーバーの中の失敗', '画面ではなく、サーバーの側で失敗しました。', 'サーバーの記録（ログ）', 'ログの最初のエラー → 直前に変えた所'],
  [/\b404\b|Not Found/i, '場所がちがう', '相手には届きましたが、その場所に何もありません。', 'Network タブの、実際の URL', '綴り → 先頭の / → 置き場所の設定'],
  [/\b40[13]\b|Unauthorized|Forbidden/i, '許されていない', '誰かが分からない（401）か、見てよい人ではありません（403）。', 'キーやログインの状態', 'キーを確かめる → 権限を確かめる'],
];
const SAMPLES = [
  ['ブラウザ', "Uncaught TypeError: Cannot read properties of undefined (reading 'map')\n    at ItemList (ItemList.jsx:12:18)"],
  ['npm', 'npm error Missing script: "dev"\nnpm error\nnpm error To see a list of scripts, run:\nnpm error   npm run'],
  ['Python', "Traceback (most recent call last):\n  File \"app.py\", line 1, in <module>\n    open(\"nai.txt\")\nFileNotFoundError: [Errno 2] No such file or directory: 'nai.txt'"],
  ['Git', " ! [rejected]        main -> main (fetch first)\nerror: failed to push some refs to 'origin'"],
];
// [形, 置き換え, 何か]
const MASK = [
  [/\b(\w+:\/\/[^\s:/@]+:)[^\s@]+@/g, '$1［パスワード］@', 'つなぐ文字の中のパスワード'],
  [/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '［メール］', 'メールアドレス'],
  [/(\b(?:api[_-]?key|secret|token|password|passwd|authorization)\b["']?\s*[:=]\s*["']?(?:Bearer\s+)?)[^\s"',;]+/gi, '$1［秘密］', 'キー・パスワード'],
  [/\b(?:sk|pk|rk|gh[pousr]|xox[abp]|AKIA|AIza)[-_]?[A-Za-z0-9_-]{12,}/g, '［キー］', 'キーらしい長い文字'],
  [/([A-Z]:[\\/]Users[\\/])[^\\/\s"']+/gi, '$1［名前］', 'Windows のユーザー名'],
  [/(\/(?:Users|home)\/)[^/\s"']+/g, '$1［名前］', 'Mac・Linux のユーザー名'],
  [/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, (m) => /^(127\.|0\.0\.)/.test(m) ? m : '［IPアドレス］', 'IPアドレス'],
];
const LEAK = 'Error: connect ECONNREFUSED 203.0.113.24:5432\n    at C:' + '\\Users\\hana\\shop\\db.js:12:9\nDATABASE_URL=postgres://admin:himitsu@db.example.com/shop\napi_key="ここにキー"\nuser: hana@example.com';
const BADJSON = [['最後のコンマ', '{\n  "name": "まめ",\n  "price": 300,\n}'], ['一重の引用符', "{'name': 'まめ'}"], ['全角の引用符', '{“name”: "まめ"}'], ['コメント', '{\n  "price": 300 // 税こみ\n}'], ['HTML が来た', '<!doctype html>\n<title>404</title>'], ['正しい', '{"name": "まめ", "price": 300}']];
const WHY = [
  [(s) => !s.trim(), '中身が<b>空</b>です。相手が何も返していないか、読む前に終わっています。'],
  [(s) => /^\s*</.test(s), 'JSON ではなく <b>HTML</b> です。404 やエラーのページが返っています。URL と返事の番号を見ます。'],
  [(s) => /[“”‘’]/.test(s), '<b>全角の引用符</b>（“ ”）があります。半角の " に直します。文章のアプリから写すと、よく変わります。'],
  [(s) => /,\s*[}\]]/.test(s), '<b>最後のコンマ</b>が余っています。JSON では、最後の値の後にコンマを付けられません。'],
  [(s) => /(^|[^:"'])\/\/|\/\*/.test(s), '<b>コメント</b>があります。JSON にはメモを書けません。'],
  [(s) => /[{,]\s*'/.test(s), '<b>一重の引用符</b>です。JSON では、名前も文字も " で囲みます。Python の辞書をそのまま写すと、こうなります。'],
  [(s) => /[{,]\s*[A-Za-z_]\w*\s*:/.test(s), '<b>名前に引用符</b>がありません。JSON では "name" のように囲みます。'],
  [(s) => /:\s*(True|False|None|undefined|NaN)\b/.test(s), 'JSON に無い値です。使えるのは <code>true</code>・<code>false</code>・<code>null</code> です。'],
];
NX.add('howto', { title:'その場で調べる', note:'はり付けた文字は、この画面の外には送られません。', layout:'cards', items:[
  { name:'エラー文をはって、見る所を知る', en:'Error triage', wide:true, tags:['体験','まずはここ'], h:560,
    demo:box('<span class="s1"></span><label>エラー文<textarea class="kt-in mono tx" rows="6" spellcheck="false" aria-label="エラー文"></textarea></label><div class="nx-errors-rows rows"></div>' + RES),
    init:(el) => { const X = $(el, '.tx');
      const run = () => { const t = X.value, hit = RULES.filter(r => r[0].test(t)), r = hit[0]; if (!r){ rows(el, []); return say(el, t.trim() ? 'warn' : '', t.trim() ? '決まった形では見分けられませんでした。<b>一番下（Python）か一番上（JavaScript）の行</b>を、そのまま検索します。' : 'エラー文を入れてください。'); }
        rows(el, [['種類', r[1]], ['意味', r[2]], ['まず見る所', r[3], 'good'], ['直し方の順', r[4]]]);
        say(el, 'ok', `合った言葉：<code>${esc(t.match(r[0])[0])}</code>${hit.length > 1 ? `。ほかに「${hit.slice(1, 3).map(h => h[1]).join('」「')}」の形もあります。` : '。この言葉で、この辞典の中も探せます。'}`); };
      put(el, SAMPLES.map(s => s[0]), (i) => { X.value = SAMPLES[i][1]; run(); }); X.oninput = run; },
    desc:'長いエラー文でも、手がかりになる言葉は1つか2つです。はり付けると、よくある22の形とくらべて、<b>種類・意味・まず見る所・直し方の順</b>を出します。決まった言葉を探すだけなので、外れる事もあります。合った言葉が文のどこにあるかも見てください。',
    prompt:'このエラー文から、手がかりになる言葉を1つ選び、種類・意味・最初に見る所・直す順番を、それぞれ1行で書いて。まだ直さずに、原因を確かめる命令を1つだけ教えて。\n\n【エラー全文をここに貼る】' },
  { name:'AI に渡す前に、秘密を隠す', en:'Redact before sharing', wide:true, tags:['体験','注意'], h:520,
    demo:box('<label>はり付ける前の文<textarea class="kt-in mono tx" rows="6" spellcheck="false" aria-label="隠す前の文"></textarea></label><b class="kt-lbl">隠した文</b><pre class="nx-errors-term out"></pre>' + RES),
    init:(el) => { const X = $(el, '.tx'); X.value = LEAK;
      const run = () => { let s = X.value; const found = []; MASK.forEach(([re, to, what]) => { const b = s; s = s.replace(re, to); if (b !== s) found.push(what); });
        $(el, '.out').innerHTML = esc(s).replace(/［[^］]+］/g, '<mark>$&</mark>') || '　'; say(el, found.length ? 'warn' : 'ok', found.length ? `隠した物：<b>${found.join('・')}</b>。会社名やお客さんの名前は見つけられないので、目でも確かめます。` : '決まった形の秘密は見つかりませんでした。名前や社内の言葉は、目で確かめます。'); };
      X.oninput = run; run(); },
    desc:'エラー文や記録には、<b>メールアドレス・キー・パソコンのユーザー名・データベースのパスワード</b>が混ざる事があります。AI や掲示板にはる前に隠します。見つけられるのは決まった形だけです。もう外に出したキーは、隠すのでは足りません。作り直します。',
    prompt:'これからエラーの記録を渡すので、その前に隠すべき物の一覧を作って。メール、キー、ユーザー名、IPアドレス、お客さんの名前について、置き換える言葉の例も付けて。隠しても原因を調べられるように、残す部分も教えて。',
    source:[['OWASP（Logging Cheat Sheet）', 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html']], checked:DAY },
  { name:'JSON のこわれた所を見つける', en:'JSON syntax check', wide:true, tags:['体験'], h:500,
    demo:box('<span class="s1"></span><label>JSON<textarea class="kt-in mono tx" rows="5" spellcheck="false" aria-label="調べる JSON"></textarea></label><pre class="nx-errors-term out" aria-label="ブラウザが出したエラー文"></pre>' + RES),
    init:(el) => { const X = $(el, '.tx');
      const run = () => { const s = X.value; try{ JSON.parse(s); $(el, '.out').textContent = 'JSON.parse(text)  // うまく読めた'; say(el, 'ok', '正しい JSON です。'); }catch(e){ $(el, '.out').textContent = `${e.name}: ${e.message}`; const w = WHY.find(x => x[0](s)); say(el, 'bad', w ? w[1] : 'かっこの数、引用符の閉じ忘れ、コンマの抜けを、上から順に見ます。'); } };
      put(el, BADJSON.map(b => b[0]), (i) => { X.value = BADJSON[i][1]; run(); }); X.oninput = run; },
    desc:'設定ファイルや API の返事の <b>JSON</b> は、記号が1つちがうだけで読めません。黒い所は、今のブラウザが本当に出した文です（ブラウザで文がちがいます）。<code>position 7</code> のような数字は、<b>先頭から数えた文字の場所</b>で、0から数えます。',
    prompt:'この JSON が読めない。こわれている所を全部見つけて、何行目の何がまちがいかを表にして。直した JSON も出して。値は変えないで。設定ファイルにメモを書きたい時の、別の方法も教えて。',
    source:MJ('JSON_bad_parse'), checked:DAY },
  { name:'どの変更でこわれたかを、半分ずつ探す', en:'Bisect', wide:true, tags:['体験'], h:520,
    demo:box('<span class="s1"></span><label><span class="lb"></span><input type="range" class="bad" min="1" max="64" value="23" aria-label="こわれた変更の番号"></label><div class="nx-errors-rows rows"></div>' + RES),
    init:(el) => { let n = 64; const B = $(el, '.bad');
      const run = () => { const bad = +B.value; $(el, '.lb').textContent = `こわれた変更（本当は分からない）：${bad} 番目`; let lo = 0, hi = n; const list = [];
        while (hi - lo > 1){ const m = (lo + hi) >> 1, ng = m >= bad; list.push([`${list.length + 1} 回目`, `${m} 番目を試す → ${ng ? 'こわれている。前の半分を探す' : '動く。後ろの半分を探す'}`, ng ? 'bad' : 'good']); if (ng) hi = m; else lo = m; }
        rows(el, list); say(el, 'ok', `<b>${list.length} 回</b>で、${hi} 番目だと分かりました。古い順に1つずつ試すと ${bad} 回かかります。`); };
      put(el, ['16個', '64個', '256個'], (i) => { n = [16, 64, 256][i]; B.max = n; if (+B.value > n) B.value = n; run(); }, 1); B.oninput = run; },
    desc:'「前は動いていたのに」という時は、記録の<b>まん中を試し、残りを半分にしていきます</b>。64個の変更でも、6回で見つかります。<code>git bisect</code> は、この手順を案内してくれる命令です。細かく記録していると、見つかった変更が小さくて、原因がすぐに分かります。',
    prompt:'昨日までは動いていたのに、今日は画面が出ない。git bisect を使って、こわれた変更を見つける手順を案内して。動くと分かっている記録は（ここに書く）。1回ごとに何を確かめるかを先に決め、終わったら元の状態に戻す所まで教えて。',
    source:GIT('git-bisect'), checked:DAY },
] });

/* ================= ブラウザ・JavaScript ================= */
NX.add('js', { before:'読み込み・通信のエラー', title:'もう少しくわしい、値と書き方のエラー', layout:'rows', items:[
  E("TypeError: Cannot set properties of null (setting 'textContent')", 'JavaScript', '画面から部品を探したのに、見つからない（null）まま書きかえようとしました。', '<code>querySelector</code> の中の名前と、script を読む場所。', ['HTML の id や class と、綴りを合わせる', 'script に <code>defer</code> を付けて、画面ができてから動かす', '無い事もある部品なら、<code>if (el)</code> で分ける'], 'Cannot set properties of null が出ます。探している部品の名前が HTML にあるか、script が画面より先に動いていないかを調べて直して。無い時に止まらない書き方にもして。', MJ('Unexpected_type'), V.js, ['よくある']),
  E('TypeError: Assignment to constant variable.', 'JavaScript', '<code>const</code> で作った名前に、別の値を入れようとしました。', 'その名前を作った行が <code>const</code> かどうか。', ['後で変える値なら <code>let</code> にする', '変えないつもりなら、別の名前で新しく作る', '配列やオブジェクトの中身を変えるだけなら、const のままでよい'], 'Assignment to constant variable が出ます。その値を本当に変える必要があるかを考えて、let にするか、新しい名前で作るかを選んで直して。選んだ理由も1行で書いて。', MJ('Invalid_const_assignment'), V.js),
  E("ReferenceError: Cannot access 'x' before initialization", 'JavaScript', '<code>let</code> や <code>const</code> の行に着く前に、その名前を使いました。', 'その名前を作る行と、使う行の順番。', ['作る行を、使う行より前に移す', '同じ名前を内側でも作っていないかを見る', 'ファイルどうしが読み合っているなら、共通の部分を別のファイルに出す'], "Cannot access before initialization が出ます。作る前に使っている所か、ファイルどうしの読み合い（循環 import）かを見分けて、直して。", MJ('Cant_access_lexical_declaration_before_init'), V.js),
  E("SyntaxError: Identifier 'x' has already been declared", 'JavaScript', '同じ範囲の中で、同じ名前を2回作りました。', '同じファイルの中の <code>let x</code>・<code>const x</code>。', ['2回目の <code>let</code> や <code>const</code> を取る', '別の物なら、名前を変える', '同じ script を2回読んでいないかを見る'], 'already been declared が出ます。同じ名前を2回作っている所を探して。AI が前のコードを残したまま足した可能性もあるので、古いほうが要るかどうかも確かめて。', MJ('Redeclared_parameter'), V.js),
  E('TypeError: xxx is not iterable', 'JavaScript', '順番に取り出せない物を、<code>for…of</code> や <code>[...x]</code> で使いました。', '<code>console.log(x)</code> で見た、実際の形。', ['返事が <code>{ items: [...] }</code> の形なら <code>x.items</code> を使う', 'オブジェクトを回すなら <code>Object.entries(x)</code>', 'まだ届いていない時は、初めの値を <code>[]</code> にする'], 'is not iterable が出ます。API の返事の実際の形を表示して、配列がどこにあるかを確かめてから直して。返事が空の時も止まらないようにして。', MJ('is_not_iterable'), V.js),
  E("TypeError: Cannot destructure property 'name' of 'undefined' as it is undefined.", 'JavaScript', '<code>{ name }</code> と中身を取り出す相手が、ありませんでした。', '呼び出す側が、値を渡しているか。', ['呼ぶ所で、渡し忘れが無いかを見る', '渡さない事もあるなら <code>function f({ name } = {})</code> にする', 'React なら、親が props を渡しているかを見る'], 'Cannot destructure property が出ます。この関数を呼んでいる所を全部探して、値を渡していない所を直して。渡さない場合の初めの値も決めて。', MJ('Unexpected_type'), V.js),
  E('TypeError: Converting circular structure to JSON', 'JavaScript', '自分を指す値が中にあり、文字に直すと終わりません。', 'エラー文の <code>closes the circle</code> の前の名前。', ['保存したい項目だけを選んで、新しいオブジェクトを作る', 'イベントや画面の部品を、そのまま渡していないかを見る', '記録に出すだけなら <code>console.log</code> にする'], 'Converting circular structure to JSON が出ます。JSON にする値の中に、イベントや DOM の部品が混ざっていないか調べて。必要な項目だけを取り出して送る形に直して。', MJ('Cyclic_object_value'), V.js),
  E('SyntaxError: missing ) after argument list', 'JavaScript', '関数に渡す値の区切りか、閉じかっこがありません。', '^ が指す所の、すぐ前。', ['値と値の間のコンマを見る', '文字の中の <code>"</code> が、途中で閉じていないかを見る', 'かっこの数を合わせる'], 'missing ) after argument list が出ます。^ の付近だけを見て、コンマ・引用符・かっこのどれが抜けているかを教えて。ほかの所は変えずに、その1か所だけを直して。', MJ('Missing_parenthesis_after_argument_list'), V.js),
  E('RangeError: Invalid time value', 'JavaScript', '日付として読めなかった値を、文字に直そうとしました。', '<code>new Date( )</code> に渡している元の文字。', ['元の文字を <code>console.log</code> で見る', '<code>2026-04-07T09:00:00+09:00</code> の形にそろえる', '読めない時の表示（「日付なし」など）を決める'], 'Invalid time value が出ます。日付の元の文字を表示して、読めない物がどれかを一覧にして。形をそろえて読み、空の時は「日付なし」と出すように直して。', MJ('Invalid_date'), V.js),
  E('SyntaxError: "undefined" is not valid JSON', 'JavaScript', '「undefined」という文字を、JSON として読もうとしました。', '<code>localStorage</code> などに保存した時の値。', ['保存する前に、値があるかを確かめる', '前に保存した、こわれた値を消す', '読む時に失敗したら、初めの値で始める'], '"undefined" is not valid JSON が出ます。localStorage に undefined を保存している所を探して直して。もうこわれた値を持っている人でも、画面が開くようにして。', MJ('JSON_bad_parse'), V.js),
] });
NX.into('js', '読み込み・通信のエラー', [
  E("SyntaxError: The requested module './a.js' does not provide an export named 'xxx'", 'ブラウザ・Node', '読みこんだファイルが、その名前を外に出していません。', '相手のファイルの <code>export</code> の行。', ['<code>export default</code> なら <code>import x from</code>、名前つきなら <code>import { x } from</code>', '名前の綴りと、大文字・小文字を合わせる', '型だけの import なら <code>import type</code> にする'], 'does not provide an export named が出ます。相手のファイルが default と名前つきのどちらで出しているかを確かめ、import の書き方を合わせて。同じまちがいが、ほかの所に無いかも調べて。', [['MDN（import）', 'https://developer.mozilla.org/ja/docs/Web/JavaScript/Reference/Statements/import']], V.js),
  { name:'CORS の本当の理由を、Firefox で見る', en:'Reason: CORS …', tags:['調べ方'],
    desc:'CORS のエラーは、Firefox の開発者ツールだと <b>「Reason:」の後に理由</b>が付きます。<code>header ‘Access-Control-Allow-Origin’ missing</code> は許す印が無い、<code>request did not succeed</code> は通信そのものの失敗、<code>preflight channel did not succeed</code> は先に送る確認が通らない、という意味です。ほとんどは<b>サーバーの側でしか直せません</b>。',
    prompt:'CORS のエラーが出ています。Firefox の Reason の文を貼るので、サーバーのどの設定を直すかを教えて。許すサイトは自分のサイトだけにして、「*」で全部を許す直し方は使わないで。\n\n【Reason の文をここに貼る】',
    source:[['MDN（CORS のエラー）', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS/Errors']], checked:DAY },
]);

/* ================= React・TypeScript ================= */
NX.into('framework', 'React', [
  E('A component is changing an uncontrolled input to be controlled', 'React', '入力欄の <code>value</code> が、初めは無し（undefined）で、後から文字になりました。', '<code>useState( )</code> の初めの値。', ['初めの値を <code>""</code> にする', 'データが無い時は <code>value={name ?? ""}</code> にする', '途中で <code>value</code> と <code>defaultValue</code> を入れかえない'], '入力欄で uncontrolled から controlled に変わったという警告が出ます。value に undefined や null が入る瞬間を探して、初めの値を空の文字にして直して。', [['React（input）', 'https://react.dev/reference/react-dom/components/input']]),
  E('You provided a `value` prop to a form field without an `onChange` handler.', 'React', '<code>value</code> だけを決めたので、打っても文字が変わりません。', 'その入力欄に <code>onChange</code> があるか。', ['打てるようにするなら <code>onChange</code> で値を更新する', '初めの値だけ決めるなら <code>defaultValue</code> にする', '見せるだけなら <code>readOnly</code> を付ける'], '入力欄に文字を打てません。value と onChange の組を確かめて直して。この欄は「打てる・初めだけ決める・見せるだけ」のどれにするべきかも、理由と一緒に教えて。', [['React（input）', 'https://react.dev/reference/react-dom/components/input']], undefined, ['よくある']),
  E('Rendered more hooks than during the previous render.', 'React', '前の表示の時より、多くのフックが呼ばれました。', '<code>if</code> や早めの <code>return</code> の後ろにある <code>use…</code>。', ['フックを全部、部品の一番上に集める', '条件は、フックの後ろか中に書く', '数が変わるくり返しの中なら、部品を分ける'], 'Rendered more hooks が出ます。if・return・くり返しの後ろにある useState や useEffect を探して、いつも同じ順で呼ばれる形に直して。動きは変えないで。', [['React（フックのルール）', 'https://ja.react.dev/reference/rules/rules-of-hooks']]),
  E('Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: undefined.', 'React', '部品として使った物が、読みこめていません（undefined）。', '<code>import</code> の { } の有無と、相手の <code>export</code>。', ['default なら { } を付けない。名前つきなら付ける', '部品の名前の綴りを合わせる', 'ライブラリの版が変わり、名前が無くなっていないかを見る'], 'Element type is invalid（undefined）が出ます。画面で使っている部品の import を1つずつ確かめ、どれが undefined かを特定して直して。', [['React のエラー文の一覧（公式リポジトリ）', 'https://github.com/facebook/react/blob/main/scripts/error-codes/codes.json']]),
]);
NX.into('ts', '型のエラー', [
  E("Property 'xxx' is missing in type 'A' but required in type 'B'. (TS2741)", 'TypeScript', '必ず要る項目が、足りません。', '「required in type」の後の型の、作り方。', ['足りない項目を渡す', '無くてもよい項目なら、型に <code>?</code> を付ける', '前からある呼び出しを全部直すか、初めの値を決める'], 'TS2741 が出ます。足りない項目が本当に必ず要る物かを考えて、渡す側を直すか、型に ? を付けるかを選んで。as で黙らせないで。', TS),
  E("Object literal may only specify known properties, and 'xxx' does not exist in type 'A'. (TS2353)", 'TypeScript', '型に無い項目を書きました。', '項目の名前の綴り。', ['綴りを直す（<code>colour</code> と <code>color</code> など）', '新しい項目なら、型のほうに足す', 'ライブラリの設定なら、今の版の説明で名前を確かめる'], 'TS2353 が出ます。綴りのまちがいか、型に足すべき新しい項目か、ライブラリの版で名前が変わったのかを見分けて直して。', TS),
  E("Element implicitly has an 'any' type because expression of type 'string' can't be used to index type 'A'. (TS7053)", 'TypeScript', '何でも入る文字を使って、決まった名前の項目を取り出そうとしました。', '<code>obj[key]</code> の key の型。', ['key の型を <code>keyof typeof obj</code> にする', '名前が増えていく表なら <code>Record&lt;string, 値の型&gt;</code> にする', '外から来た文字なら、ある名前かを先に確かめる'], 'TS7053 が出ます。key に入る文字が決まった物だけなのか、何でも入るのかを確かめて、それに合う型に直して。any は使わないで。', TS),
  E('No overload matches this call. (TS2769)', 'TypeScript', '何通りかある呼び方の、どれにも合いません。', 'エラーの<b>一番下</b>の行。本当の食いちがいが書いてある。', ['一番下の「is not assignable」を読む', '渡す値の数と順番を確かめる', '値を1つずつ変数に出して、どれが合わないかを見る'], 'TS2769 が出ます。長い文の一番下から読んで、どの値のどこが合わないかを日本語で1文にして。それから、その1か所だけを直して。\n\n【エラー全文をここに貼る】', TS),
  E("'e' is of type 'unknown'. (TS18046)", 'TypeScript', '<code>catch</code> で受け取った物の種類が、まだ分かっていません。', '<code>catch (e)</code> の中の <code>e.message</code>。', ['<code>if (e instanceof Error)</code> で確かめてから使う', 'そうでない時は <code>String(e)</code> にする', 'fetch の返事なら、形を確かめてから使う'], "TS18046 が出ます。catch の中を、Error かどうかを確かめてから message を使う形に直して。Error でない物が投げられた時の表示も決めて。", TS),
]);
NX.into('ts', '設定・読み込みのエラー', [
  E("Could not find a declaration file for module 'xxx'. (TS7016)", 'TypeScript', 'ライブラリはありますが、型の説明書が入っていません。', 'そのライブラリに <code>@types/名前</code> があるか。', ['<code>npm i -D @types/名前</code> を試す', '無ければ、型の付いた代わりのライブラリを探す', '小さな物なら <code>declare module</code> を自分で書く'], 'TS7016 が出ます。このライブラリに公式の型か @types があるかを調べて、あれば入れて。無い時は、使っている部分だけの型を自分で書いて。', TS),
]);

/* ================= Node.js・npm ================= */
NX.add('node', { title:'npm・ファイル・通信のエラー', layout:'rows', items:[
  E('npm error Missing script: "dev"', 'npm', 'package.json に「dev」という命令がありません。', '今いるフォルダと、package.json の <code>scripts</code>。', ['<code>npm run</code> とだけ打って、使える命令の一覧を見る', '1つ中のフォルダへ移る（作った直後に多い）', '<code>start</code> など、ある名前で動かす'], 'npm run dev で Missing script が出ます。今いるフォルダに正しい package.json があるかを確かめる命令を教えて。scripts に dev が無いなら、このプロジェクトの種類に合う命令を足して。', [['npm ドキュメント（npm run）', 'https://docs.npmjs.com/cli/v11/commands/npm-run']], V.node, ['よくある']),
  E("Error: ENOENT: no such file or directory, open 'data.json'", 'Node.js', '開こうとしたファイルが、その場所にありません。', 'エラー文の最後に出る、<b>省略しない場所</b>。', ['その場所を、エクスプローラーで開いてみる', '<code>import.meta.dirname</code> を基準にして場所を書く', '作られるはずのファイルなら、作る処理が先に動いているかを見る'], 'ENOENT が出ます。動かすフォルダによって場所が変わらないように、このファイルの隣を基準にした書き方へ直して。ファイルが無い時は、どうすればよいかが分かる文を出して。', NODE('errors.html#common-system-errors'), V.node),
  E("Error [ERR_MODULE_NOT_FOUND]: Cannot find module '…' … Did you mean to import \"./c.js\"?", 'Node.js', '自分のファイルを読む時に、拡張子がありません。', '<code>import</code> の文の最後。', ['<code>"./c"</code> を <code>"./c.js"</code> にする', '名前の大文字と小文字を、ファイルと合わせる', 'まとめる道具（Vite など）を使うなら、その設定に合わせる'], 'ERR_MODULE_NOT_FOUND が出ます。拡張子の無い import を全部探して直して。サーバーは大文字と小文字を区別するので、ファイル名との食いちがいも一緒に調べて。', NODE('esm.html#mandatory-file-extensions'), V.node),
  E('ReferenceError: require is not defined in ES module scope, you can use import instead', 'Node.js', '新しい読みこみ方（ESM）のファイルで、古い <code>require</code> を使いました。', 'package.json の <code>"type": "module"</code> と、拡張子。', ['<code>import fs from "node:fs"</code> の形に直す', '古い書き方のままにするなら、拡張子を <code>.cjs</code> にする', '1つのファイルの中で、2つの書き方を混ぜない'], 'require is not defined が出ます。このプロジェクトを import の書き方にそろえて。直すファイルを先に一覧にして、設定ファイルのように .cjs のままがよい物は、理由を付けて残して。', NODE('esm.html'), V.node),
  E('ReferenceError: __dirname is not defined in ES module scope', 'Node.js', '今のファイルの場所を表す古い名前が、ESM には無いためです。', '使っている Node.js の版。', ['<code>import.meta.dirname</code> に置きかえる（20.11 から）', '古い版なら <code>fileURLToPath(import.meta.url)</code> から作る'], '__dirname is not defined が出ます。Node.js の版を確かめて、import.meta.dirname に直して。画面で動くコードに混ざっていたら、ファイルの場所を使わない方法に変えて。', NODE('esm.html#importmetadirname'), V.node),
  E('Error: connect ECONNREFUSED 127.0.0.1:5432', 'Node.js', '相手の場所には届きましたが、その番号で受け取る物がいません。', '数字の番号。5432 は PostgreSQL の決まりの番号。', ['データベースやサーバーを先に動かす', '設定の番号と、動いている番号を合わせる', 'Docker の中から見る時は、<code>localhost</code> が自分自身を指す事に気をつける'], 'ECONNREFUSED が出ます。どの番号に、何がつながろうとしているかを説明して。それが今動いているかを確かめる Windows の命令と、動かし方を順に教えて。', NODE('errors.html#common-system-errors'), V.node),
  E('Error: getaddrinfo ENOTFOUND xxx', 'Node.js', '相手の名前から、場所を見つけられませんでした。', '最後に出ている名前。<code>https://</code> まで入っていないか。', ['名前の綴りを直す', '名前だけを書く設定に、URL 全部を入れていないかを見る', 'ほかのサイトが開くか、社内のネットの決まりが無いかを見る'], 'getaddrinfo ENOTFOUND が出ます。環境変数の値に、余分な https:// や空白、引用符が入っていないかを、値そのものは表示せずに確かめる方法を教えて。', NODE('errors.html#common-system-errors'), V.node),
  E('Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent to the client', 'Node.js', '1回の頼みに、2回返事をしようとしました。', '<code>res.json( )</code> などの後に、<code>return</code> があるか。', ['返事をした行に <code>return</code> を付ける', '<code>if</code> の後に、下の返事まで進んでいないかを見る', '同じ頼みの中で、待っていない処理が後から返事をしていないかを見る'], 'ERR_HTTP_HEADERS_SENT が出ます。1つの頼みに2回返事をする道すじを全部見つけて、return を足して直して。エラーの時の返事が1回だけになる事も確かめて。', NODE('errors.html#err_http_headers_sent'), V.node),
] });

/* ================= Python ================= */
NX.add('python', { title:'書きまちがいと、名前・場所のエラー', layout:'rows', items:[
  E("NameError: name 'totl' is not defined. Did you mean: 'total'?", 'Python', 'その名前の物がありません。似た名前があると、教えてくれます。', '「Did you mean」の後の名前。', ['綴りを直す', '<code>import</code> を忘れていないかを見る', '作る行が、使う行より前にあるかを見る'], 'NameError が出ます。綴り・import 忘れ・順番のどれが原因かを見分けて直して。同じ綴りのまちがいが、ほかに無いかも調べて。', PY('NameError', 'library/exceptions.html#NameError'), V.py),
  E("SyntaxError: '(' was never closed", 'Python', '開いたかっこが、閉じられていません。', '^ が指す、開いたほうのかっこ。', ['その行の最後まで見て、<code>)</code> を足す', '何行にも分かれているなら、中の <code>[ ]</code> と <code>{ }</code> も数える', 'AI のコードが、途中で切れていないかを見る'], "'(' was never closed が出ます。どのかっこに相手が無いかを示して、1か所だけ直して。コードが途中で切れているなら、続きを書いて。", PY('チュートリアル：構文エラー', 'tutorial/errors.html#syntax-errors'), V.py),
  E("SyntaxError: invalid character '（' (U+FF08)", 'Python', 'コードの中に、<b>全角の記号</b>が混ざっています。', '^ が指す1文字。U+3000 と出たら全角の空白。', ['半角の <code>( )</code> や空白に直す', 'エディタの検索で、全角の記号をまとめて探す', '" " で囲んだ文章の中なら、全角のままでよい'], 'invalid character が出ます。コードの部分に混ざった全角のかっこ・コンマ・空白・引用符を全部半角に直して。引用符の中の日本語の文章は変えないで。', PY('字句解析', 'reference/lexical_analysis.html'), V.py, ['日本語でよくある']),
  E('TypeError: can only concatenate str (not "int") to str', 'Python', '文字と数を <code>+</code> でつなごうとしました。', '<code>+</code> の両側の値の種類。', ['表示するだけなら <code>f"合計{n}"</code> にする', '計算したいなら、文字のほうを <code>int( )</code> で数にする', 'CSV や入力から来た値は、全部文字だと考える'], 'can only concatenate str が出ます。つなげて表示したいのか、足し算をしたいのかを、前後から判断して直して。どちらに直したかも教えて。', PY('TypeError', 'library/exceptions.html#TypeError'), V.py),
  E("FileNotFoundError: [Errno 2] No such file or directory: 'data.csv'", 'Python', 'その場所に、ファイルがありません。', 'ターミナルで<b>今いるフォルダ</b>。', ['名前の綴りと拡張子を見る（<code>data.csv.csv</code> になっていないか）', 'スクリプトの隣を基準に <code>Path(__file__).parent / "data.csv"</code> と書く', 'Windows の場所は <code>r"…"</code> で書く'], 'FileNotFoundError が出ます。今いるフォルダと、探している場所を省略せずに表示する行を足して原因を示して。それから、どこから動かしても見つかる書き方に直して。', PY('FileNotFoundError', 'library/exceptions.html#FileNotFoundError'), V.py, ['最頻出']),
  E("AttributeError: module 'random' has no attribute 'randint' (consider renaming '…random.py' …)", 'Python', '自分のファイルに、標準の道具と<b>同じ名前</b>を付けました。', '自分のフォルダにある <code>random.py</code> や <code>csv.py</code>。', ['自分のファイルの名前を変える（<code>dice.py</code> など）', '同じ名前の <code>__pycache__</code> の中の古い物も消す', 'ライブラリの名前（<code>requests.py</code> など）も使わない'], 'has no attribute と consider renaming が出ます。標準の道具やライブラリと同じ名前のファイルが、このフォルダにないか調べて。あれば、安全な名前の案を出して、読みこんでいる所も直して。', PY('モジュール', 'tutorial/modules.html'), V.py),
  E("ImportError: cannot import name 'x' from 'a'", 'Python', '相手のファイルから、その名前を読めませんでした。', '2つのファイルが、<b>おたがいを import</b> していないか。', ['名前の綴りと、相手にその名前があるかを見る', '読み合っているなら、共通の部分を3つ目のファイルに出す', 'ライブラリなら、版が変わって名前が無くなっていないかを見る'], 'cannot import name が出ます。綴り・循環 import・ライブラリの版のどれが原因かを見分けて。循環なら、どのファイルがどれを読んでいるかを矢印で書いてから直して。', PY('ImportError', 'library/exceptions.html#ImportError'), V.py),
  E('ValueError: not enough values to unpack (expected 2, got 1)', 'Python', '2つに分けて受け取るはずが、1つしかありませんでした。', '分ける前の、その行の中身。', ['うまくいかない行を <code>print(repr(line))</code> で見る', '空の行や、区切りの無い行を飛ばす', '区切りの記号（コンマかタブか）を確かめる'], 'not enough values to unpack が出ます。何行目のどんな中身で起きるかを表示して。その行を飛ばすか、直すか、止めるかの案を出してから、コードを直して。', PY('ValueError', 'library/exceptions.html#ValueError'), V.py),
  E("UnboundLocalError: cannot access local variable 'n' where it is not associated with a value", 'Python', '関数の中で値を入れる名前を、入れる前に使いました。', '関数の外にも、同じ名前があるか。', ['値を引数で受け取り、<code>return</code> で返す形にする', '<code>if</code> の片方でしか作られない名前に、初めの値を決める', '<code>global</code> は、できるだけ使わない'], 'UnboundLocalError が出ます。関数の外の値を中で変えようとしている所を、引数と return を使う形に直して。if のどの道を通っても値が決まるかも確かめて。', PY('FAQ', 'faq/programming.html#why-am-i-getting-an-unboundlocalerror-when-the-variable-has-a-value'), V.py),
  E("ValueError: could not convert string to float: '1,200'", 'Python', '数に直せない文字が入っていました。', '引用符の中。コンマ・円・空白・全角の数字など。', ['<code>.replace(",", "")</code> でコンマを取ってから直す', '空の時の扱いを決める', 'pandas なら <code>read_csv(…, thousands=",")</code> を使う'], 'could not convert string to float が出ます。この列にある、数に直せない値の種類を一覧にして。コンマ・円記号・空らんの扱いを決めてから直すコードにして。', PY('float', 'library/functions.html#float'), V.py),
  E('json.decoder.JSONDecodeError: Expecting value: line 1 column 1 (char 0)', 'Python', 'JSON のはずの中身が、1文字目から JSON ではありません。', '返事の中身の先頭。<b>空か、HTML</b>の事が多い。', ['<code>print(r.status_code, r.text[:200])</code> で見る', '先に <code>r.raise_for_status()</code> で、失敗を止める', 'ファイルなら、空でないかを見る'], 'JSONDecodeError が出ます。r.json() の前に、状態の番号と中身の先頭200文字を表示して原因を調べて。HTML が返っていたら、URL とキーを確かめる手順も教えて。', PY('json', 'library/json.html#json.JSONDecodeError'), V.py),
] });

/* ================= Git ================= */
const ST = [
  ['記録していない', "On branch main\nUntracked files:\n  (use \"git add <file>...\" to include in what will be committed)\n\tnew.txt", 'warn', '新しいファイルを、Git がまだ知りません。', 'git add new.txt\ngit commit -m "メモを足す"', 'キーやパスワードの入ったファイルなら、add せずに <code>.gitignore</code> に書きます。'],
  ['送っていない', "On branch main\nYour branch is ahead of 'origin/main' by 1 commit.\n  (use \"git push\" to publish your local commits)\n\nnothing to commit, working tree clean", 'ok', '手元の記録が、GitHub より1つ進んでいます。', 'git push', 'こわれてはいません。送れば同じになります。'],
  ['両方が進んだ', "On branch main\nYour branch and 'origin/main' have diverged,\nand have 1 and 1 different commits each, respectively.", 'warn', '手元と GitHub の両方に、相手の知らない記録があります。', 'git pull --no-rebase\n# ぶつかったら直して\ngit push', '<code>--force</code> で送ると、相手の記録が消えます。先に取りこみます。'],
  ['ぶつかった', "You have unmerged paths.\n  (fix conflicts and run \"git commit\")\n  (use \"git merge --abort\" to abort the merge)\n\nUnmerged paths:\n\tboth modified:   f", 'bad', '同じ所を両方で変えたので、どちらにするかを決めます。', '# ファイルを直してから\ngit add f\ngit commit\n\n# やめる時\ngit merge --abort', '<code>--abort</code> で、合わせる前に戻れます。分からない時は、いったん戻します。'],
  ['枝の外にいる', 'HEAD detached at 517e063\nnothing to commit, working tree clean', 'warn', '昔の記録を直接見ていて、どの枝の上にもいません。', '# 見るだけなら\ngit switch -\n\n# ここから作るなら\ngit switch -c try-old', 'このまま記録して別の枝へ移ると、その記録が見つけにくくなります。'],
];
NX.add('git', { before:'よくあるエラー', title:'今の状態を知る', layout:'cards', items:[
  { name:'git status から、次の1手を決める', en:'Read git status', wide:true, tags:['体験','最重要'], h:520,
    demo:box('<span class="s1"></span><pre class="nx-errors-term out"></pre><div class="nx-errors-rows rows" aria-live="polite"></div>' + RES),
    init:(el) => put(el, ST.map(s => s[0]), (i) => { const [, out, cls, mean, cmd, note] = ST[i]; $(el, '.out').textContent = '> git status\n' + out; rows(el, [['意味', mean], ['次に打つ命令', `<code>${esc(cmd).replace(/\n/g, '<br>')}</code>`, 'good']]); say(el, cls, note); }),
    desc:'Git で困ったら、何かを打つ前に <code>git status</code> を見ます。<b>今どの枝にいるか・記録していない物・GitHub との差</b>の3つが分かり、次に打つ命令の案まで書いてあります。よく出る5つの状態を切り替えて、読み方をくらべてください。',
    prompt:'git status の結果を貼るので、今の状態を日本語で3行で説明して。次に打つ命令を1つだけ選び、それで消える物が無いかも教えて。reset --hard と push --force は、私が頼むまで使わないで。\n\n【git status の結果をここに貼る】',
    source:GIT('git-status'), checked:DAY, verify:V.git + '一部の行を省いています。' },
] });
NX.add('git', { title:'枝・送り先・記録のエラー', layout:'rows', items:[
  E("You are in 'detached HEAD' state.", 'Git', '昔の記録を直接開いていて、どの枝の上にもいません。エラーではなく、お知らせです。', 'ここで新しい記録を作ったかどうか。', ['見るだけなら <code>git switch -</code> で戻る', '続きを作るなら <code>git switch -c 新しい枝の名前</code>', '記録した後に離れたなら <code>git reflog</code> で探す'], 'detached HEAD になりました。ここで作った記録があるかを確かめ、あれば新しい枝に残してから元の枝へ戻る手順を、1つずつ教えて。', GIT('git-checkout'), V.git, ['よくある']),
  E('error: Your local changes to the following files would be overwritten by checkout:', 'Git', '枝を変えると、まだ記録していない直しが消えるので、止めてくれました。', '下に出ているファイルの、今の直しが要るか。', ['要るなら、先に <code>git commit</code> する', '途中なら <code>git stash push -m "途中"</code> でよけておく', '要らないと確かめてから <code>git restore ファイル</code>'], 'would be overwritten by checkout が出ます。記録していない直しの中身を見せて、残す物と要らない物を分けて。私が決めるまで、消す命令は打たないで。', GIT('git-switch'), V.git),
  E('fatal: The current branch work has no upstream branch.', 'Git', '新しい枝の送り先が、まだ決まっていません。', 'エラー文の下に出ている命令。', ['書いてある <code>git push --set-upstream origin work</code> を打つ', '次からは <code>git push</code> だけでよい', '毎回出るなら <code>push.autoSetupRemote</code> を true にする'], 'has no upstream branch が出ます。この枝を同じ名前で GitHub に送る命令を教えて。次からこの命令が要らなくなる設定と、その意味も説明して。', GIT('git-push'), V.git),
  E('error: src refspec main does not match any', 'Git', '送ろうとした枝が、手元にありません。', '<code>git branch</code> に出る枝の名前と、記録が1つでもあるか。', ['1つも記録が無いなら、先に <code>git commit</code> する', '枝が <code>master</code> なら、名前を合わせる', '枝の名前の綴りを直す'], 'src refspec main does not match any が出ます。記録がまだ無いのか、枝の名前がちがうのかを確かめる命令を教えて。その結果ごとの直し方も書いて。', GIT('git-push'), V.git),
  E("error: pathspec 'xxx' did not match any file(s) known to git", 'Git', 'その名前の枝やファイルを、Git が知りません。', '綴りと、GitHub にだけある枝かどうか。', ['<code>git fetch</code> で、GitHub の新しい枝を知る', '<code>git branch -a</code> で名前を探す', '新しく作るなら <code>git switch -c 名前</code>'], 'pathspec did not match が出ます。GitHub にはある枝なのに手元で見えないのか、綴りのまちがいなのかを確かめて、その枝へ移る所まで案内して。', GIT('git-checkout'), V.git),
  E('error: remote origin already exists.', 'Git', '「origin」という送り先が、もう登録されています。', '<code>git remote -v</code> に出る、今の送り先。', ['正しい場所なら、そのまま <code>git push</code> へ進む', 'ちがう場所なら <code>git remote set-url origin 新しいURL</code>', 'ひな形を写した時は、元の人の場所のままの事がある'], 'remote origin already exists が出ます。今の送り先を確かめて、自分のリポジトリでなければ変更する手順を教えて。まちがえて他の人の場所へ送らないための確かめ方も付けて。', GIT('git-remote'), V.git),
  E('hint: You have divergent branches and need to specify how to reconcile them.', 'Git', '両方に新しい記録があり、合わせ方がまだ決まっていません。', 'ひとりで使うか、何人かで使うか。', ['ふつうは <code>git config pull.rebase false</code>（合わせた記録を作る）', '決めてから、もう一度 <code>git pull</code>', 'ぶつかったら直して、記録する'], 'divergent branches が出ます。merge と rebase のちがいを初心者向けに3行ずつで説明して。ひとりで使うこのリポジトリに合うほうを1つ選び、設定と、次に打つ命令を教えて。', GIT('git-pull'), V.git),
  E("fatal: Unable to create '….git/index.lock': File exists.", 'Git', 'ほかの Git が動いている途中か、前の Git が途中で止まりました。', 'エディタや AI の道具が、今 Git を使っていないか。', ['少し待って、もう一度打つ', 'ほかの画面とエディタを閉じる', '何も動いていないと確かめてから、<code>index.lock</code> を消す'], 'index.lock: File exists が出ます。今動いている Git が無いかを確かめる Windows の命令を教えて。無いと分かった時だけ、lock を消す手順に進んで。', GIT('git'), V.git),
  E('Author identity unknown  *** Please tell me who you are.', 'Git', '記録に付ける、名前とメールがまだ決まっていません。', '公開する記録に、どのメールを出すか。', ['<code>git config --global user.name "名前"</code>', 'メールは、GitHub が用意する <code>noreply</code> の物が安全', '決めた後に、もう一度 <code>git commit</code>'], 'Please tell me who you are が出ます。名前とメールを決める命令を教えて。公開の記録に本当のメールを出したくないので、GitHub の noreply のアドレスの調べ方も書いて。', [['GitHub Docs（コミットのメールアドレス）', 'https://docs.github.com/ja/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address']], V.git),
  E('warning: adding embedded git repository: xxx', 'Git', '中のフォルダにも <code>.git</code> があり、<b>中身が送られません</b>。', 'そのフォルダの中の、隠れた <code>.git</code>。', ['<code>git rm --cached フォルダ</code> で、いったん外す', '中の記録が要らないなら、中の <code>.git</code> を消してから足し直す', '別々に管理したいなら、submodule を使う'], 'adding embedded git repository が出て、GitHub でフォルダが開けません。中の .git に大事な記録が無いかを確かめてから、ふつうのフォルダとして足し直す手順を教えて。', GIT('git-submodule'), V.git),
] });

/* ================= デプロイ ================= */
NX.into('deploy', 'デプロイ', [
  E('504 FUNCTION_INVOCATION_TIMEOUT', 'Vercel', 'サーバーの処理が、決められた時間の中に終わりませんでした。', 'その処理が、AI や外の API の返事を待っていないか。', ['外の呼び出しに時間の上限を付ける', 'AI の返事は、少しずつ返す（ストリーミング）', '長い仕事は、受け付けだけ先に返して後で動かす'], '本番で 504 FUNCTION_INVOCATION_TIMEOUT が出ます。どの処理に時間がかかっているかを測る記録を足して。上限を延ばす前に、短くする・少しずつ返す・後で動かすの3つをくらべて。', [['Vercel（エラーの一覧）', 'https://vercel.com/docs/errors']]),
]);
})();
