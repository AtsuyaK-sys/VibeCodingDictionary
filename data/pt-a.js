/* Python・自動化スクリプト辞典 — A: はじめる / 環境とライブラリ / コードを読む要点 / ファイルとフォルダ / CSV・Excel */
(function(){
const { $, $$, esc, seg } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
// 「答えを選ぶ」形の小さなクイズ。rows:[[問い, 正解の番号, 解説]]
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="pt-q" data-i="${i}"><span>${q}</span><div class="pt-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.pt-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
// 点検リスト。items:[[文, 重い=true]]
function checklist(el, items, msgs){
  $(el, '.ck').innerHTML = items.map(([t], i) => `<label><input type="checkbox" data-i="${i}"> ${t}</label>`).join('');
  const run = () => { const off = $$(el, '.ck input').filter(x => !x.checked).map(x => items[+x.dataset.i]), heavy = off.filter(x => x[1]);
    verdict($(el, '.res'), heavy.length ? 'bad' : off.length ? 'warn' : 'ok', heavy.length ? msgs[0](heavy[0][0], heavy.length) : off.length ? msgs[1] : msgs[2]); };
  $$(el, '.ck input').forEach(x => x.onchange = run); run();
}
// 端末ふうの表示。lines:[[cls, text]]  cls: '$'＝打った命令 / 'err' / 'ok' / ''
const term = (el, lines) => { el.innerHTML = lines.map(([c, t]) => `<div class="${c === '$' ? 'cmd' : c}">${c === '$' ? '<b>&gt;</b> ' : ''}${esc(t)}</div>`).join(''); };
window.PYX = { S, C, T, verdict, sorter, checklist, term };

/* ================= 1. はじめる ================= */
const FIT = ['Python', '表計算の関数', 'Apps Script', 'ノーコード'];
const FQ = [
  ['フォルダの写真500枚の名前を、撮った日の順にそろえる', 0, 'パソコンの中のファイルを扱うのは Python の得意分野です。'],
  ['毎朝 Gmail に届く請求書を、Google ドライブに保存する', 2, 'Google のサービスどうしなら Apps Script（GAS）が近道です。ノーコードの道具でもできます。'],
  ['表の中で、売上が10万円を超えた行に色を付ける', 1, '条件付き書式や関数で足ります。プログラムは要りません。'],
  ['30個の CSV をまとめて、1つの集計表にする', 0, '多くのファイルをまとめて読む・集計するのは Python（pandas）が得意です。'],
  ['フォームに回答が来たら、Slack に知らせる', 3, 'サービスどうしをつなぐだけなら、Zapier などのノーコードが早くて壊れにくいです。'],
  ['公開されているデータを毎週取ってきて、グラフにする', 0, '取得・整形・グラフ化を1本のスクリプトにまとめられます。'],
];
const RUN = {
  win:[['', '① Microsoft Store か python.org から「Python install manager」を入れる'], ['$', 'py install 3.15'], ['', 'Python 3.15 を入れる（すでにあれば不要）'], ['$', 'py --version'], ['ok', 'Python 3.15.3'], ['$', 'py hello.py'], ['ok', 'こんにちは']],
  mac:[['', '① python.org の Mac 用インストーラーか、uv で入れる（Mac に最初から入っている物は古いことがある）'], ['$', 'python3 --version'], ['ok', 'Python 3.15.3'], ['$', 'python3 hello.py'], ['ok', 'こんにちは']],
  uv:[['', '① uv を入れる（下の「uv」の項目）。Python 本体も uv が用意してくれる'], ['$', 'uv run hello.py'], ['ok', 'こんにちは'], ['', 'Windows でも Mac でも同じ命令で動く']],
  colab:[['', '① ブラウザで Google Colab を開く（Google アカウントが要る）'], ['', '② セルにコードを書いて ▶ を押す'], ['ok', 'こんにちは'], ['', 'Google のサーバーで動く。自分のパソコンのファイルは、アップロードするかドライブを経由して使う']],
};
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'<b>Python</b> は、ファイルの整理・表の集計・Web からのデータ取得など、<b>パソコンの手作業を自動にする</b>のが得意な言語です。この辞典では、AI に書いてもらった Python のスクリプトを、自分のパソコンで<b>安全に動かし、直し、使い回す</b>ための言葉を集めます。（2026年12月時点の最新は Python 3.15）',
  sections:[
    C('触って理解する', [
      { name:'これは何で自動化する？', en:'Pick the right tool', h:500, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="pt-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, FQ, FIT),
        desc:'Python は何でもできますが、いつも一番早いとは限りません。<b>パソコンの中のファイル・たくさんのデータ・くり返しの処理</b>なら Python。Google のサービスの中なら Apps Script、サービスをつなぐだけならノーコード、表の中で済むなら関数。くわしくは <a href="automation.html#basics">自動化・Bot辞典</a>。',
        prompt:'毎週やっている作業（内容を書く）を自動にしたい。Python・Google Apps Script・ノーコード・表計算の関数のどれが向いているか、理由と手間の目安を表にして。' },
      { name:'動かすまでの道', en:'Run your first script', h:430, tags:['体験','手順'],
        demo:'<div class="kt"><span class="s1"></span><div class="pt-term tm kt-grow"></div></div>',
        init:(el) => { const K = ['win', 'mac', 'uv', 'colab']; $(el, '.s1').replaceWith(seg(['Windows', 'Mac', 'uv', 'ブラウザ（Colab）'], i => term($(el, '.tm'), RUN[K[i]])).el); },
        desc:'<b>Windows</b> は「Python install manager」を入れ、<code>py</code> という命令で動かすのが今の公式のやり方です（昔のインストーラーは 3.14 から非推奨）。<b>Mac</b> は <code>python3</code>。<b>uv</b> を使えば、どちらでも同じ命令で動きます。入れずに試すなら、ブラウザで動く <b>Google Colab</b> もあります。',
        prompt:'Python を初めて使う。私のパソコン（Windows 11 / Mac）で、Python を入れて hello.py を動かすまでの手順を、打つ命令と、出るはずの表示つきで教えて。' },
    ], null, true),
    S('最初に知っておく言葉', [
      T('スクリプト', 'Script / .py file', '上から順に実行される、Python のコードを書いたファイル（<code>.py</code>）。アプリを作るより小さく、「この作業を1回やる」ための道具です。'),
      T('ターミナル', 'Terminal', '命令を文字で打ってパソコンを動かす画面。Windows はターミナル（PowerShell）、Mac はターミナル。基本は <a href="git-terminal.html#terminal">Git・ターミナル辞典</a>。'),
      T('py と python3', 'py / python3', 'Python を動かす命令の名前は、Windows では <code>py</code>、Mac では <code>python3</code> が基本です。AI の説明が <code>python</code> と書いていたら、自分の環境の名前に読み替えます。', null, ['最重要']),
      T('Python のバージョン', 'Python 3.x', '2026年12月時点の最新は 3.15。少し古い 3.13・3.14 でも、ふつうのスクリプトはほぼ同じに動きます。<b>Python 2 の書き方</b>（<code>print "…"</code>）のコードは古いので使いません。'),
      T('Jupyter と Colab', 'Notebook', 'コードを小さな「セル」に分けて、1つずつ動かして結果を見る道具。データを試しながら調べるのに向きます。Colab は、ブラウザで動く無料の Jupyter です。'),
      T('Excel の中の Python', 'Python in Excel', 'Microsoft 365 の Excel のセルに Python を書ける機能。計算は Microsoft のクラウドで行われ、インターネットが必要です。くわしくは <a href="spreadsheet.html#auto">スプレッドシート・Excel辞典</a>。'),
    ]),
  ]});

/* ================= 2. 環境とライブラリ ================= */
TABS.push({ id:'env', label:'環境とライブラリ', icon:'📦',
  intro:'<b>ライブラリ</b>（requests・pandas など、人が作った便利な部品）は、Python の<b>環境</b>に入れて使います。一番多いつまずきは「<b>入れた環境と、動かした環境がちがう</b>」こと。今は <b>uv</b> という道具を使うと、この食いちがいが起きにくくなります。',
  sections:[
    C('触って理解する', [
      { name:'入れた場所と動かした場所', en:'Environment mismatch', h:470, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="pt-k">入れた場所</b><span class="s1"></span></div><div class="kt-row"><b class="pt-k">動かし方</b><span class="s2"></span></div><div class="pt-term tm kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { let a = 'venv', b = 'uvrun';
          const IN = [['none', '入れていない'], ['global', 'pip install requests（全体）'], ['venv', 'uv add requests（プロジェクト）']], RW = [['global', 'py app.py'], ['venv', '.venv を有効にして python app.py'], ['uvrun', 'uv run app.py']];
          const run = () => { const r = PYC.envRun(a, b), cmd = RW.find(x => x[0] === b)[1];
            term($(el, '.tm'), (a === 'none' ? [] : [['$', IN.find(x => x[0] === a)[1].replace(/（.*/, '')]]).concat([['$', cmd]], r.ok ? [['ok', '取得できました：200']] : [['err', 'Traceback (most recent call last):'], ['err', '  File "app.py", line 1, in <module>'], ['err', '    import requests'], ['err', "ModuleNotFoundError: No module named 'requests'"]]));
            verdict($(el, '.res'), r.ok ? (a === 'global' ? 'warn' : 'ok') : 'bad', (r.ok ? '✓ ' : '✗ ') + r.why); };
          $(el, '.s1').replaceWith(seg(IN.map(x => x[1]), i => { a = IN[i][0]; run(); }, 2).el);
          $(el, '.s2').replaceWith(seg(RW.map(x => x[1]), i => { b = RW[i][0]; run(); }, 2).el); },
        desc:'<code>ModuleNotFoundError</code> の多くは、ライブラリが<b>今動かしている環境に入っていない</b>ことが原因です。プロジェクトごとの環境（<b>仮想環境</b>、<code>.venv</code> フォルダ）に入れ、同じ環境で動かします。<code>uv add</code> で入れて <code>uv run</code> で動かせば、いつも同じ環境が使われます。エラーごとの対処は <a href="errors.html#python">エラー・トラブル辞典</a>。',
        prompt:'ModuleNotFoundError: No module named \'requests\' が出た。今どの Python で動いているか・requests がどこに入っているかを確かめる命令を教えて。直したあとは uv を使うやり方にそろえたい。' },
      { name:'1ファイルで完結するスクリプト', en:'Inline script metadata', h:480, tags:['体験','uv'],
        demo:'<div class="kt"><div class="pt-f"><b>使うライブラリ（import で書く名前でも可）</b><input class="kt-in mono pk" value="requests bs4" aria-label="使うライブラリ"></div><pre class="pt-code out kt-grow"></pre><div class="kt-verdict res"></div></div>',
        init:(el) => { const run = () => { const r = PYC.pkgList($(el, '.pk').value);
            $(el, '.out').textContent = PYC.scriptBlock(r.pkgs) + '\n\nimport requests\n…\n\n# 動かす：\n#   uv add --script fetch.py ' + (r.pkgs.join(' ') || '…') + '\n#   uv run fetch.py';
            verdict($(el, '.res'), r.fixed.length ? 'warn' : 'ok', r.fixed.length ? r.fixed.map(([a, b]) => `⚠ <code>import ${esc(a)}</code> のライブラリは、入れるときの名前が <b>${esc(b)}</b> です。`).join('<br>') + '<br>名前を直して書きました。' : '✓ ファイルの先頭に、使うライブラリが書かれました。<code>uv run</code> がこれを読んで、必要な物を用意してから動かします。'); };
          $(el, '.pk').oninput = run; run(); },
        desc:'スクリプトの先頭に <code># /// script</code> から始まる決まった書き方で<b>使うライブラリ</b>を書いておくと、<code>uv run</code> がそれを読んで、そのスクリプト専用の環境を自動で用意します。<b>1ファイルを渡すだけで、ほかの人のパソコンでも動く</b>ようになります。<code>uv add --script</code> で書き足せます。',
        prompt:'この Python スクリプトの先頭に、uv で動かすための inline script metadata（# /// script のブロック）を付けて。使っているライブラリを import から調べて、入れるときの正しい名前で書いて。' },
    ], null, true),
    S('道具と言葉', [
      T('uv', 'uv', 'Python 本体・ライブラリ・環境をまとめて扱う、速い道具（Astral 社）。入れ方：Windows は PowerShell で <code>powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"</code>、Mac は <code>curl -LsSf https://astral.sh/uv/install.sh | sh</code>。', 'uv を使って、このフォルダを Python のプロジェクトにして。uv init でひな形を作り、requests と pandas を uv add で入れ、main.py を uv run で動かすまでの命令を順に教えて。', ['最重要']),
      T('uv init・uv add・uv run', 'uv commands', '<code>uv init</code>＝プロジェクトを作る、<code>uv add pandas</code>＝ライブラリを足す（環境 <code>.venv</code> も作られる）、<code>uv run main.py</code>＝その環境で動かす。'),
      T('仮想環境', 'venv / .venv', 'プロジェクトごとに分けた、ライブラリの置き場所。ほかのプロジェクトと混ざらず、消して作り直せます。<a href="git-terminal.html#packages">Git・ターミナル辞典</a>にも説明があります。'),
      T('pip', 'pip', 'Python に昔からある、ライブラリを入れる道具。<code>pip install</code> は「今有効な環境」に入れるので、どこに入ったかを意識します。uv を使うなら <code>uv add</code> か <code>uv pip install</code>。'),
      T('部品表のファイル', 'pyproject.toml / requirements.txt', '使っているライブラリの一覧。<code>pyproject.toml</code> が今の標準で、uv も使います。古いプロジェクトでは <code>requirements.txt</code>。'),
      T('import 名と入れる名前', 'Import name ≠ package name', '<code>import bs4</code> は <b>beautifulsoup4</b>、<code>import PIL</code> は <b>pillow</b>、<code>import cv2</code> は <b>opencv-python</b> のように、名前がちがう物があります。似た名前の偽物もあるので、公式の名前を確かめます。', null, ['注意']),
      T('externally-managed-environment', 'PEP 668', 'Mac や Linux で <code>pip install</code> がこのエラーで止まるのは、OS の Python を守る仕組みです。仮想環境を使えば解決します（<a href="errors.html#python">エラー・トラブル辞典</a>）。'),
    ]),
  ]});

/* ================= 3. コードを読む要点 ================= */
const IND = {
  in:{ code:'prices = [120, 300, 80]\ntotal = 0\nfor p in prices:\n    total = total + p\n    print("合計", total)', out:[['ok', '合計 120'], ['ok', '合計 420'], ['ok', '合計 500']], msg:'<code>print</code> が字下げされて<b>くり返しの中</b>にあるので、毎回表示されます。' },
  out:{ code:'prices = [120, 300, 80]\ntotal = 0\nfor p in prices:\n    total = total + p\nprint("合計", total)', out:[['ok', '合計 500']], msg:'<code>print</code> の字下げを戻すと<b>くり返しの外</b>になり、最後に1回だけ表示されます。' },
  bad:{ code:'prices = [120, 300, 80]\ntotal = 0\nfor p in prices:\n    total = total + p\n      print("合計", total)', out:[['err', '  File "sum.py", line 5'], ['err', '    print("合計", total)'], ['err', 'IndentationError: unexpected indent']], msg:'字下げの幅がそろっていないと、動く前にエラーになります。' },
};
const TYPES = ['文字 str', '整数 int', '小数 float', 'リスト list', '辞書 dict', '真偽 bool', 'なし None'];
const TQ = [['<code>"300"</code>', 0, '引用符で囲むと文字です。<code>"300" + 1</code> は TypeError。<code>int("300")</code> で数にします。'], ['<code>300</code>', 1, '小数点のない数です。'], ['<code>3.5</code>', 2, '小数点のある数です。お金の計算の誤差に注意します。'], ['<code>[120, 300, 80]</code>', 3, '[ ] は順番のある並び（リスト）。<code>prices[0]</code> で最初の 120。'], ['<code>{"name": "まめ", "price": 300}</code>', 4, '{ } は名前と値の組（辞書）。<code>item["price"]</code> で 300。'], ['<code>True</code>', 5, '「はい・いいえ」の値。最初は大文字です。'], ['<code>None</code>', 6, '「何もない」の値。関数が何も返さないときもこれです。']];
TABS.push({ id:'read', label:'コードを読む要点', icon:'👁',
  intro:'全部の文法を覚える必要はありません。AI が書いたコードを読んで「何をするか」が分かれば十分です。ここでは <b>Python ならではの点</b>だけを扱います。どの言語にも共通する読み方は <a href="code-reading.html">コードの読み方辞典</a>にあります。',
  sections:[
    C('触って理解する', [
      { name:'字下げで意味が変わる', en:'Indentation is syntax', h:430, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><span class="s1"></span><pre class="pt-code cd"></pre><div class="pt-term tm"></div><div class="kt-verdict res kt-grow"></div></div>',
        init:(el) => { const K = ['in', 'out', 'bad']; $(el, '.s1').replaceWith(seg(['くり返しの中', 'くり返しの外', 'ずれている'], i => { const v = IND[K[i]]; $(el, '.cd').textContent = v.code; term($(el, '.tm'), v.out); verdict($(el, '.res'), K[i] === 'bad' ? 'bad' : '', v.msg); }).el); },
        desc:'Python は <code>{ }</code> を使わず、<b>行の先頭の字下げ</b>で「どこまでが中身か」を決めます。字下げ1つで、動きが変わったりエラーになったりします。字下げは<b>空白4つ</b>にそろえ、タブと混ぜません。',
        prompt:'このコードの字下げを確かめて。くり返しや if の中に入るべき行・外に出すべき行がずれていないか、意図と合わせて説明して。' },
      { name:'値の種類', en:'Types', h:470, wide:true, tags:['クイズ'],
        demo:'<div class="kt"><div class="pt-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, TQ, TYPES),
        desc:'値には種類（型）があります。特に<b>文字の "300" と数の 300</b> の区別が大事です。CSV や入力欄から読んだ値は、数字に見えても文字のことがよくあります。',
        prompt:'このコードの各変数に、どんな種類の値（str・int・list・dict など）が入るかを表にして。文字と数がまざって TypeError になりそうな所も教えて。' },
    ], null, true),
    S('Python でよく見る書き方', [
      T('import', 'import', 'ライブラリを読み込む行。ファイルの先頭に並びます。<code>import pandas as pd</code> は「pandas を pd という短い名前で使う」。'),
      T('f 文字列', 'f-string', '<code>f"{name}さんの合計は{total}円"</code> のように、文字の中に { } で値を埋めこむ書き方。'),
      T('def と return', 'Function', '<code>def 名前(引数):</code> で処理に名前を付け、<code>return</code> で結果を返します。'),
      T('with open(…) as f', 'Context manager', 'ファイルを開き、ブロックを抜けると<b>自動で閉じる</b>書き方。日本語のファイルは <code>encoding="utf-8"</code> を付けます。'),
      T('try と except', 'Exception handling', '<code>try:</code> の中でエラーが起きたら <code>except</code> に進みます。何でも黙って握りつぶす <code>except: pass</code> は、問題を隠すので避けます。', null, ['注意']),
      T('if __name__ == "__main__":', 'Main guard', '「このファイルを直接動かしたときだけ実行する」という決まり文句。ほかのファイルから import されたときは、この中は動きません。'),
      T('型ヒント', 'Type hints', '<code>def total(prices: list[int]) -> int:</code> の <code>: list[int]</code> や <code>-> int</code> は「どんな値か」のメモ。動きは変わりませんが、AI や道具がまちがいを見つけやすくなります。'),
      T('コメント', 'Comment', '<code>#</code> から行の終わりまではメモで、実行されません。'),
    ]),
  ]});

/* ================= 4. ファイルとフォルダ ================= */
const MODES = [['prefix', '前に付ける'], ['number', '連番にする'], ['replace', '置き換える'], ['lower', '拡張子を小文字']];
TABS.push({ id:'files', label:'ファイルとフォルダ', icon:'📁',
  intro:'Python の自動化で一番多いのが、ファイルの整理です。名前の変更・移動・コピーは、<b>一度に何百個も変わる</b>ので、まちがえると元に戻すのが大変です。<b>試し運転（表示だけ）→ 確かめる → 本番</b>の順で動かします。',
  sections:[
    C('触って理解する', [
      { name:'ファイル名の一括変更（試し運転つき）', en:'Batch rename with dry run', h:600, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><span class="s1"></span><div class="kt-row pt-opt"><label>文字 <input class="kt-in mono tx" value="kyoto_" aria-label="付ける文字" style="width:90px"></label><label>探す <input class="kt-in mono fd" value="IMG_" aria-label="探す文字" style="width:70px"></label><label>置き換え <input class="kt-in mono rp" value="" aria-label="置き換える文字" style="width:70px"></label></div><div class="kt-row pt-rr"><textarea class="kt-in mono fl" rows="6" aria-label="フォルダの中のファイル" style="flex:1 1 140px;min-width:0">IMG_0012.JPG\nIMG_0013.jpg\nIMG_0014.JPG\nkyoto_002.jpg\n旅行 メモ.txt</textarea><div class="pt-ren pl" style="flex:2 1 220px"></div></div><div class="kt-verdict res"></div><details class="pt-det"><summary>このとおりに動く Python のコード</summary><pre class="pt-code out"></pre></details></div>',
        init:(el) => { let mode = 'number';
          const run = () => { const files = $(el, '.fl').value.split('\n').map(s => s.trim()).filter(Boolean).sort(), rule = { mode, text:$(el, '.tx').value, find:$(el, '.fd').value, repl:$(el, '.rp').value, start:1, pad:3 }, r = PYC.renamePlan(files, rule);
            $(el, '.pl').innerHTML = r.list.map(o => `<div class="${o.bad || o.conflict ? 'bad' : o.same ? 'same' : ''}"><span>${esc(o.from)}</span><i>→</i><span>${esc(o.to)}</span>${o.conflict ? '<em>ぶつかる</em>' : o.bad ? '<em>使えない名前</em>' : ''}</div>`).join('');
            $(el, '.out').textContent = PYC.renameCode(rule);
            verdict($(el, '.res'), r.conflicts || r.bad ? 'bad' : r.changes ? 'ok' : 'warn', r.conflicts ? `<b>${r.conflicts} 個の名前がぶつかります</b>。そのまま実行すると、ファイルが上書きされたりエラーで止まったりします（Windows は大文字と小文字を区別しません）。` : r.bad ? '<b>使えない名前</b>があります。Windows では <code>\\ / : * ? " &lt; &gt; |</code> は名前に使えません。' : r.changes ? `✓ ${r.changes} 個の名前が変わります。<b>これが試し運転の結果</b>です。確かめてから本番にします。` : '変わるファイルがありません。'); };
          $(el, '.s1').replaceWith(seg(MODES.map(m => m[1]), i => { mode = MODES[i][0]; run(); }, 1).el);
          $$(el, 'input, textarea').forEach(x => x.oninput = run); run(); },
        desc:'まず<b>変更前 → 変更後の一覧を表示するだけ</b>（試し運転、dry run）にして、ぶつかる名前がないかを確かめます。「連番にする」で、すでにある <code>kyoto_002.jpg</code> とぶつかる様子を見てください。見本のコードも、<code>DRY_RUN = True</code> の間は表示だけで、ファイルは変わりません。',
        prompt:'photos フォルダの画像の名前を「kyoto_001.jpg」のような連番に変える Python スクリプトを書いて。最初は変更前と変更後を表示するだけの試し運転にして、名前がぶつかるファイルは飛ばして知らせて。' },
      { name:'Windows のパスの落とし穴', en:'Backslash escapes', h:420, tags:['体験','注意'],
        demo:'<div class="kt"><div class="kt-row"><b class="pt-k">"</b><input class="kt-in mono lt kt-grow" value="C:\\new\\table\\photo.png" aria-label="文字列の中身"><b class="pt-k">"</b></div><span class="s1"></span><div class="pt-esc es"></div><div class="kt-verdict res kt-grow"></div></div>',
        init:(el) => { let raw = false;
          const run = () => { const r = PYC.pyStr($(el, '.lt').value, raw);
            $(el, '.es').innerHTML = r.parts.map(p => p.t === 'text' ? esc(p.s) : `<mark class="${p.t}" title="${esc(p.label)}">${esc(p.s)}<small>${esc(p.label)}</small></mark>`).join('');
            verdict($(el, '.res'), r.changed ? 'bad' : r.warn ? 'warn' : 'ok', r.changed ? '<b>パスが壊れています</b>。<code>\\n</code> は改行、<code>\\t</code> はタブとして読まれ、そんな名前のファイルは見つかりません（FileNotFoundError）。' : r.warn ? '今は動きますが、警告（SyntaxWarning）が出ます。将来はエラーになる予定です。' : '✓ 書いたとおりの文字として読まれます。'); };
          $(el, '.s1').replaceWith(seg(['ふつうの "…"', 'r"…"（raw 文字列）'], i => { raw = i === 1; run(); }).el);
          $(el, '.lt').oninput = run; run(); },
        desc:'Python の文字列の中では、<code>\\</code> のあとの文字が特別な意味を持ちます（<code>\\n</code>＝改行、<code>\\t</code>＝タブ）。Windows のパスをそのまま書くと壊れることがあります。<b><code>r"C:\\…"</code></b> と前に r を付けるか、<code>/</code> で書くか（Windows でも動く）、<code>Path</code> を使います。',
        prompt:'このスクリプトの中のファイルのパスを、Windows でも Mac でも動くように pathlib の Path を使った書き方に直して。' },
    ], null, true),
    S('ファイル操作の言葉', [
      T('pathlib の Path', 'pathlib', 'ファイルの場所を扱う標準の道具。<code>Path("photos") / "a.jpg"</code> のように / でつなぐと、Windows でも Mac でも正しい形になります。', 'このスクリプトの os.path を使っている所を、pathlib の Path に書き直して。動きは変えないで。', ['最重要']),
      T('glob で探す', 'Path.glob', '<code>folder.glob("*.jpg")</code> でその場所の jpg を、<code>folder.rglob("*.csv")</code> で下のフォルダまで含めて探します。大文字の <code>.JPG</code> は別扱いになることがあります。'),
      T('フォルダを作る', 'Path.mkdir', '<code>Path("out").mkdir(parents=True, exist_ok=True)</code> で、途中のフォルダもまとめて作り、すでにあってもエラーにしません。'),
      T('コピーと移動', 'shutil', '<code>shutil.copy2(元, 先)</code> は日時も保ってコピー、<code>shutil.move(元, 先)</code> は移動。先に同じ名前があると上書きされることがあります。', null, ['注意']),
      T('消すとゴミ箱に入らない', 'unlink / remove', '<code>Path.unlink()</code> や <code>os.remove()</code> は<b>完全に削除</b>します。ゴミ箱に送りたいなら <code>send2trash</code> というライブラリを使います。', null, ['注意']),
      T('どこから動かしたか', 'Current directory', '<code>Path("data.csv")</code> のような書き方は、<b>ターミナルで今いるフォルダ</b>が基準です。スクリプトの隣のファイルなら <code>Path(__file__).parent / "data.csv"</code>。'),
      T('先にコピーで試す', 'Backup first', '本番のフォルダで試す前に、フォルダごとコピーした物で試します。Git で管理しているなら、先にコミットしておきます。'),
    ]),
  ]});

/* ================= 5. CSV・Excel ================= */
const ROWS = [{ date:'4/1', store:'渋谷', item:'コーヒー', sales:1200 }, { date:'4/1', store:'梅田', item:'ケーキ', sales:980 }, { date:'4/1', store:'渋谷', item:'ケーキ', sales:760 }, { date:'4/2', store:'渋谷', item:'コーヒー', sales:1500 }, { date:'4/2', store:'梅田', item:'コーヒー', sales:1100 }, { date:'4/2', store:'渋谷', item:'サンド', sales:640 }, { date:'4/3', store:'梅田', item:'サンド', sales:820 }];
const HEAD = { date:'日付', store:'店舗', item:'商品', sales:'売上' };
const SJIS = [0x93,0xfa,0x95,0x74,0x2c,0x93,0x58,0x95,0xdc,0x2c,0x94,0x84,0x8f,0xe3,0xa,0x34,0x2f,0x31,0x2c,0x8f,0x61,0x92,0x4a,0x2c,0x31,0x32,0x30,0x30,0xa,0x34,0x2f,0x31,0x2c,0x94,0x7e,0x93,0x63,0x2c,0x39,0x38,0x30];
// Python で実際に試した結果（2026年12月、Python 3.13）
const DEC = {
  'sjis|utf-8':[0, "UnicodeDecodeError: 'utf-8' codec can't decode byte 0x93 in position 0: invalid start byte"],
  'sjis|cp932':[1, '日付'],
  'sjis|utf-8-sig':[0, "UnicodeDecodeError: 'utf-8' codec can't decode byte 0x93 in position 0: invalid start byte"],
  'bom|utf-8':[2, '\\ufeff日付'],
  'bom|cp932':[0, "UnicodeDecodeError: 'cp932' codec can't decode byte 0xef in position 0: illegal multibyte sequence"],
  'bom|utf-8-sig':[1, '日付'],
};
TABS.push({ id:'data', label:'CSV・Excel', icon:'▦',
  intro:'表のデータは、<b>pandas</b>（パンダス）というライブラリで扱うのが定番です。たくさんの CSV をまとめる・集計する・Excel に書き出す、といった作業が数行で書けます。日本語のファイルでは<b>文字コード</b>のつまずきが多いので、その見分け方も扱います。（pandas は 2026年1月に 3.0 になりました）',
  sections:[
    C('触って理解する', [
      { name:'表をしぼる・まとめる・並べる', en:'pandas basics', h:540, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="pt-chk ck"><label><input type="checkbox" data-k="filter"> 渋谷だけ</label><label><input type="checkbox" data-k="group"> 商品ごとに合計</label><label><input type="checkbox" data-k="sort"> 売上の多い順</label><label><input type="checkbox" data-k="head"> 上から3行</label></div><div class="pt-tbl tb kt-scroll"></div><pre class="pt-code out kt-grow"></pre></div>',
        init:(el) => { const run = () => { const o = {}; $$(el, '.ck input').forEach(x => o[x.dataset.k] = x.checked); if (o.filter) o.filter = '渋谷';
            const r = PYC.table(ROWS, o);
            $(el, '.tb').innerHTML = `<table><thead><tr>${r.cols.map(c => `<th>${HEAD[c]}</th>`).join('')}</tr></thead><tbody>${r.rows.map(x => `<tr>${r.cols.map(c => `<td${c === 'sales' ? ' class="n"' : ''}>${c === 'sales' ? x[c].toLocaleString('ja-JP') : esc(x[c])}</td>`).join('')}</tr>`).join('')}</tbody></table><small>${r.rows.length} 行</small>`;
            $(el, '.out').textContent = r.code; };
          $$(el, '.ck input').forEach(x => x.onchange = run); run(); },
        desc:'pandas では、表を <b>DataFrame</b>（データフレーム）と呼び、<b>しぼる（行を選ぶ）・まとめる（groupby）・並べる（sort_values）</b>を1行ずつ重ねていきます。チェックを入れると、表と、そのとおりの pandas のコードが変わります。Excel のピボットテーブルと同じ考え方です。',
        prompt:'sales フォルダにある月ごとの CSV（日付・店舗・商品・売上）を全部読んでまとめ、店舗ごと・商品ごとの売上の合計を Excel に書き出す Python スクリプトを pandas で書いて。日本語の CSV なので文字コードにも気をつけて。' },
      { name:'文字化けの正体', en:'Encoding', h:480, wide:true, tags:['体験','注意'],
        demo:'<div class="kt"><div class="kt-row"><b class="pt-k">ファイル</b><span class="s1"></span></div><div class="kt-row"><b class="pt-k">encoding=</b><span class="s2"></span></div><div class="pt-bytes by"></div><div class="pt-term tm"></div><div class="kt-verdict res kt-grow"></div></div>',
        init:(el) => { let f = 'sjis', e = 'utf-8';
          const U8 = [0xef, 0xbb, 0xbf].concat([...new TextEncoder().encode('日付,店舗,売上\n4/1,渋谷,1200\n4/1,梅田,980')]);
          const run = () => { const bytes = f === 'sjis' ? SJIS : U8, d = DEC[f + '|' + e];
            $(el, '.by').innerHTML = '<small>ファイルの先頭の中身（バイト）</small>' + bytes.slice(0, 12).map((b, i) => `<code class="${f === 'bom' && i < 3 ? 'bom' : ''}">${b.toString(16).padStart(2, '0')}</code>`).join('') + '…';
            const ok = d[0] > 0, text = ok ? (f === 'sjis' ? new TextDecoder('shift_jis') : new TextDecoder('utf-8', { ignoreBOM:true })).decode(new Uint8Array(bytes)).replace(e === 'utf-8-sig' ? /^\ufeff/ : /$^/, '') : '';
            term($(el, '.tm'), [['$', `open("sales.csv", encoding="${e}")`]].concat(ok ? text.split('\n').slice(0, 2).map(l => ['ok', l.replace(/^\ufeff/, '\\ufeff')]) : [['err', d[1]]]));
            verdict($(el, '.res'), d[0] === 1 ? 'ok' : d[0] === 2 ? 'warn' : 'bad', (d[0] === 1 ? '✓ 正しく読めました。' : d[0] === 2 ? `読めましたが、最初の列名が <code>${esc(d[1])}</code> になっています（目に見えない BOM という印が残る）。<code>row["日付"]</code> が <b>KeyError</b> になります。<code>utf-8-sig</code> で読みます。` : '<b>読めません</b>。ファイルの文字コードと encoding が合っていません。') + '<br><small>pandas の <code>read_csv</code> は、utf-8 で読むと BOM を自動で取り除きます（ほかは同じ）。</small>'); };
          $(el, '.s1').replaceWith(seg(['Excel の「CSV（コンマ区切り）」', 'Excel の「CSV UTF-8」'], i => { f = i ? 'bom' : 'sjis'; run(); }).el);
          $(el, '.s2').replaceWith(seg(['"utf-8"', '"cp932"', '"utf-8-sig"'], i => { e = ['utf-8', 'cp932', 'utf-8-sig'][i]; run(); }).el); },
        desc:'日本語の Windows の Excel で「CSV（コンマ区切り）」として保存すると <b>Shift_JIS（Python では cp932）</b>、「CSV UTF-8」だと先頭に <b>BOM</b> という印が付いた UTF-8 になります。読むときの <code>encoding=</code> がファイルと合わないと、エラーや文字化けになります。書き出すときは <code>encoding="utf-8-sig"</code> にすると、Excel で開いても化けません。',
        prompt:'この CSV を Python で読むと UnicodeDecodeError が出る。ファイルの文字コードを調べる方法と、cp932・utf-8-sig のどちらで読むべきかの見分け方、読んだあと UTF-8（BOM 付き）で保存し直すコードを教えて。' },
    ], null, true),
    S('表のデータの言葉', [
      T('pandas', 'pandas', '表のデータを扱う定番のライブラリ。CSV・Excel の読み書き、集計、結合ができます。<code>import pandas as pd</code> と書くのが決まりです。', null, ['最重要']),
      T('read_csv と to_csv', 'pd.read_csv', '<code>pd.read_csv("a.csv", encoding="cp932")</code> で読み、<code>df.to_csv("b.csv", index=False, encoding="utf-8-sig")</code> で書きます。<code>index=False</code> を付けないと、行番号の列が増えます。'),
      T('Excel の読み書き', 'read_excel / openpyxl', '<code>pd.read_excel("a.xlsx", sheet_name="4月")</code> で読み、<code>df.to_excel("b.xlsx", index=False)</code> で書きます。<b>openpyxl</b> も入れておきます。色や罫線まで整えるなら openpyxl を直接使います。'),
      T('Excel を開いたまま書かない', 'PermissionError', 'Excel で開いているファイルに書きこもうとすると、Windows では <code>PermissionError</code> になります。閉じてから動かします。', null, ['注意']),
      T('日付として読む', 'parse_dates', '日付の列は、そのままだと文字として読まれます。<code>pd.to_datetime(df["日付"])</code> で日付にすると、月ごとの集計や並べ替えが正しくなります。'),
      T('pandas 3 の変化', 'pandas 3.0', '文字の列の型が <code>str</code> になり、<code>df["列"][0] = 1</code> のような<b>2段の代入が効かなく</b>なりました（<code>df.loc[0, "列"] = 1</code> と書く）。古い書き方の AI のコードは、ここで動きが変わることがあります。', 'このスクリプトを pandas 3 で動くように確かめて。チェーン代入（df["a"][i] = …）など、pandas 3 で動きが変わる書き方があれば直して。', ['注意']),
      T('正規表現', 're', '「4けたの数字-2けた-2けた」のような<b>文字の形</b>で探す・置き換える書き方。<code>re.sub(r"\\s+", " ", text)</code> は空白の連続を1つにします。パターンは r"…" で書きます。', '会議メモのテキストファイルから、「2026-12-15」の形の日付と「〇〇さん」の名前を全部取り出して CSV にする Python スクリプトを書いて。使う正規表現の意味も1つずつ説明して。'),
      T('PDF・Word・画像', 'pypdf / python-docx / Pillow', 'PDF の文字を取り出す・ページを分ける（pypdf）、Word を作る（python-docx）、画像を縮める・形式を変える（Pillow）など、たいていの事務作業にライブラリがあります。'),
      T('グラフ', 'matplotlib', 'グラフは matplotlib で作るのが定番です。日本語が □ になるときは <a href="errors.html#python">エラー・トラブル辞典</a>へ。どの形のグラフにするかは <a href="dataviz.html">グラフ・データ可視化辞典</a>。'),
      T('もっと分析する', 'Analysis', '平均・ばらつき・比べ方などの考え方は <a href="data-analysis.html#tools">データ分析・統計の基本辞典</a>にあります。'),
    ]),
  ]});

VD.annotate(TABS, {
  '動かすまでの道': { source:[['Python ドキュメント（Windows で使う）', 'https://docs.python.org/3/using/windows.html'], ['python.org ダウンロード', 'https://www.python.org/downloads/']], checked:'2026年12月15日', verify:'Python 3.15.3（2026年12月8日）が最新。昔の Windows 用インストーラーは 3.14 から非推奨で、3.16 からは作られない予定と書かれています。' },
  '1ファイルで完結するスクリプト': { source:[['uv のドキュメント（スクリプト）', 'https://docs.astral.sh/uv/guides/scripts/']], checked:'2026年12月15日' },
  'uv': { source:[['uv のドキュメント', 'https://docs.astral.sh/uv/']], checked:'2026年12月15日' },
  'Excel の中の Python': { source:[['Microsoft サポート（Python in Excel の提供状況）', 'https://support.microsoft.com/en-us/office/python-in-excel-availability-781383e6-86b9-4156-84fb-93e786f7cab0']], checked:'2026年12月15日', verify:'Enterprise・Business 向けはプレビューが終了、Family・Personal はプレビュー中と書かれています。' },
  'フォルダを作る': { source:[['Python ドキュメント（pathlib）', 'https://docs.python.org/3/library/pathlib.html']], checked:'2026年12月15日' },
  '文字化けの正体': { verify:'表示している結果は、Python 3.13 と pandas 3.0.5 で実際に試したものです（2026年12月15日）。' },
  'pandas 3 の変化': { source:[['pandas 3.0.0 の変更点', 'https://pandas.pydata.org/docs/whatsnew/v3.0.0.html']], checked:'2026年12月15日' },
});
})();
