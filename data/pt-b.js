/* Python・自動化スクリプト辞典 — B: Web と API / 道具にする・定期実行 / エラーを読む / AI に頼む */
(function(){
const { $, $$, esc, seg } = KIT;
const { S, C, T, verdict, sorter, checklist, term } = window.PYX;

/* ================= 6. Web と API ================= */
const SAMPLE = { city:'東京', daily:{ date:['2026-12-15', '2026-12-16', '2026-12-17'], max:[12.4, 10.8, 13.1], rain:[0, 60, 10] }, alerts:[{ type:'乾燥', level:'注意報' }] };
const CODES = [
  [200, 'ok', 'うまくいきました。<code>r.json()</code> で中身を取り出します。'],
  [401, 'bad', '<b>認証の失敗</b>。API キーがない・まちがっている・期限切れ。キーを確かめます（コードに直接書かず、環境変数から読む）。'],
  [404, 'bad', '<b>見つからない</b>。URL の綴り・パラメータを確かめます。'],
  [429, 'warn', '<b>呼びすぎ</b>。回数の上限を超えました。<code>time.sleep()</code> で間を空け、返事の <code>Retry-After</code> の秒数だけ待ってからやり直します。'],
  [500, 'warn', '<b>相手のサーバーのエラー</b>。こちらのせいとは限りません。少し待ってやり直し、続くなら相手の障害情報を見ます。'],
];
TABS.push({ id:'web', label:'Web と API', icon:'🌐',
  intro:'Python で Web からデータを取るときは、まず<b>API</b>（データを渡すための窓口）があるかを探します。<b>requests</b> というライブラリで頼み、返ってきた <b>JSON</b> から必要な値を取り出します。画面を読み取るスクレイピングは最後の手段です（<a href="automation.html#scraping">自動化・Bot辞典</a>）。',
  sections:[
    C('触って理解する', [
      { name:'JSON から値を取り出す', en:'Navigate JSON', h:500, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="pt-json js kt-grow kt-scroll"></div><pre class="pt-code out"></pre><div class="kt-verdict res"></div></div>',
        init:(el) => { const node = (v, path) => {
            if (Array.isArray(v)) return '[' + v.map((x, i) => `<div class="in">${key(i, path.concat(i))}${node(x, path.concat(i))}${i < v.length - 1 ? ',' : ''}</div>`).join('') + ']';
            if (v && typeof v === 'object') return '{' + Object.keys(v).map((k, i, a) => `<div class="in">${key(k, path.concat(k))}${node(v[k], path.concat(k))}${i < a.length - 1 ? ',' : ''}</div>`).join('') + '}';
            return `<span class="v" data-p='${esc(JSON.stringify(path))}' tabindex="0" role="button">${esc(JSON.stringify(v))}</span>`; };
          const key = (k, p) => typeof k === 'number' ? `<i class="ix">${k}:</i> ` : `<b data-p='${esc(JSON.stringify(p))}' tabindex="0" role="button">"${esc(k)}"</b>: `;
          $(el, '.js').innerHTML = node(SAMPLE, []);
          const pick = (t) => { const p = JSON.parse(t.dataset.p); $$(el, '.js .on').forEach(x => x.classList.remove('on')); t.classList.add('on');
            const v = PYC.jsonGet(SAMPLE, p), s = PYC.jsonPath(p);
            $(el, '.out').textContent = `value = ${s}\nprint(value)  # → ${JSON.stringify(v)}`;
            verdict($(el, '.res'), 'ok', `[ ] を外側から順に重ねると、どんなに深い場所でも取り出せます。数字は<b>0から</b>数えます。`); };
          $$(el, '.js [data-p]').forEach(t => { t.onclick = () => pick(t); t.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pick(t); } }; });
          pick($$(el, '.js .v')[4] || $(el, '.js .v')); },
        desc:'API の返事は、ほとんどが <b>JSON</b>（{ } と [ ] の入れ子）です。Python では辞書とリストになるので、<code>data["daily"]["max"][0]</code> のように<b>外側から順に</b>たどります。中の値や名前を押して、取り出す書き方を見てください。',
        prompt:'この API の返事（JSON を貼る）から、日付と最高気温を取り出して CSV に書き出す Python のコードを書いて。キーがない場合でも止まらないように .get() を使って。' },
      { name:'返事の状態で分ける', en:'HTTP status', h:440, tags:['体験'],
        demo:'<div class="kt"><span class="s1"></span><pre class="pt-code cd kt-grow">import requests\n\nr = requests.get(URL, params={"city": "東京"}, timeout=10)\nr.raise_for_status()  # 400 番台・500 番台ならここでエラーにする\ndata = r.json()</pre><div class="kt-verdict res"></div></div>',
        init:(el) => $(el, '.s1').replaceWith(seg(CODES.map(c => String(c[0])), i => verdict($(el, '.res'), CODES[i][1], `<b>${CODES[i][0]}</b>：${CODES[i][2]}`)).el),
        desc:'返事には<b>状態コード</b>（200＝成功、400番台＝こちらの頼み方の問題、500番台＝相手の問題）が付いています。<code>raise_for_status()</code> を書くと、失敗したときにそこで止まり、壊れたデータを先に進めずに済みます。くわしくは <a href="errors.html#http">エラー・トラブル辞典</a>。',
        prompt:'requests で API を呼ぶ部分に、timeout・raise_for_status・429 のときに Retry-After だけ待って3回までやり直す処理を足して。' },
    ], null, true),
    S('Web からデータを取る言葉', [
      T('requests', 'requests', 'Web に頼みごとをする定番のライブラリ。<code>requests.get(URL, params=…, timeout=10)</code>。<b>timeout を付けないと、相手が返事をしないとき永遠に待つ</b>ことがあります。', null, ['最重要']),
      T('API キーをコードに書かない', 'Secrets', 'API キーは <code>.env</code> ファイルや環境変数に置き、<code>os.environ["API_KEY"]</code> で読みます。コードを共有・公開したときに漏れないようにします（<a href="security.html#secrets">セキュリティ・認証辞典</a>）。', null, ['注意']),
      T('間を空ける', 'time.sleep', '何度も続けて頼むときは、<code>time.sleep(1)</code> のように間を空けます。相手のサーバーに負担をかけず、止められにくくなります。'),
      T('まず API と公開データを探す', 'API first', '欲しいデータが API やオープンデータで配られていないかを先に探します。無料で使える API は <a href="free-api.html">無料API辞典</a>。'),
      T('Beautiful Soup', 'beautifulsoup4', 'Web ページの HTML から、見出しや表の中身を取り出すライブラリ（<code>import bs4</code>）。'),
      T('Playwright', 'Playwright', '本物のブラウザを動かして、ボタンを押す・ログインするなどの操作を自動にする道具。JavaScript で中身が作られるページにも使えます。'),
      T('取ってよいかを確かめる', 'Rules', '利用規約・robots.txt・相手の負担・個人情報・著作権を確かめます。robots.txt は「許可の仕組み」ではなく、守るべきお願いです（RFC 9309）。くわしくは <a href="automation.html#scraping">自動化・Bot辞典</a>。', null, ['注意']),
    ]),
  ]});

/* ================= 7. 道具にする・定期実行 ================= */
const ARGS = [
  { k:'folder', on:true, a:{ name:'folder', kind:'pos', help:'対象のフォルダ' } },
  { k:'dry', on:true, a:{ name:'dry-run', short:'n', kind:'flag', help:'表示だけで変更しない' } },
  { k:'prefix', on:false, a:{ name:'prefix', kind:'value', help:'名前の前に付ける文字' } },
  { k:'limit', on:false, a:{ name:'limit', kind:'value', help:'変える数の上限' } },
];
const MSGS = [{ level:'DEBUG', t:'photos/IMG_0012.JPG を読みました' }, { level:'INFO', t:'120 個のファイルを処理します' }, { level:'WARNING', t:'kyoto_002.jpg はすでにあるので飛ばしました' }, { level:'ERROR', t:'旅行メモ.txt を開けません（PermissionError）' }, { level:'INFO', t:'終わりました（119 個を変更）' }];
TABS.push({ id:'run', label:'道具にする・定期実行', icon:'⏱',
  intro:'一度動いたスクリプトを、<b>何度でも安心して使える道具</b>にします。動かすたびにコードを書き換えずに済む<b>引数</b>、あとから何が起きたかを追える<b>ログ</b>、決まった時間に自動で動かす<b>定期実行</b>の3つです。',
  sections:[
    C('触って理解する', [
      { name:'引数で使い回せる道具にする', en:'argparse', h:560, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="pt-chk ck"></div><div class="pt-term tm kt-grow kt-scroll"></div><details class="pt-det"><summary>このとおりに動く Python のコード</summary><pre class="pt-code out"></pre></details></div>',
        init:(el) => { $(el, '.ck').innerHTML = ARGS.map((x, i) => `<label><input type="checkbox" data-i="${i}" ${x.on ? 'checked' : ''}> <code>${x.a.kind === 'pos' ? x.a.name : '--' + x.a.name}</code> ${x.a.help}</label>`).join('');
          const run = () => { const on = ARGS.filter((x, i) => $(el, `.ck input[data-i="${i}"]`).checked).map(x => x.a), d = '写真の名前をそろえる';
            term($(el, '.tm'), [['$', 'py rename.py -h']].concat(PYC.argHelp('rename.py', on, d).split('\n').map(l => ['', l])));
            $(el, '.out').textContent = PYC.argCode('rename.py', on, d); };
          $$(el, '.ck input').forEach(x => x.onchange = run); run(); },
        desc:'<b>argparse</b>（標準の道具）で受け取る値を書いておくと、<code>py rename.py photos --dry-run</code> のように<b>動かすときに指定</b>できます。使い方の説明（<code>-h</code>）も自動で作られます。見本の表示は、Python 3.13 の実際の表示と同じ形です（3.14 からは色が付きます）。',
        prompt:'このスクリプトの中に直接書いてあるフォルダ名と設定を、argparse の引数にして。--dry-run を付けたときは表示だけにして、-h の説明も日本語で書いて。' },
      { name:'ログのレベル', en:'logging levels', h:420, tags:['体験'],
        demo:'<div class="kt"><span class="s1"></span><div class="pt-log lg kt-grow"></div><pre class="pt-code cd"></pre></div>',
        init:(el) => { const run = (lv) => { $(el, '.lg').innerHTML = PYC.logShow(lv, MSGS).map(m => `<div class="${m.shown ? '' : 'off'} l-${m.level}"><b>${m.level}</b> ${esc(m.t)}</div>`).join('');
            $(el, '.cd').textContent = `import logging\n\nlogging.basicConfig(\n    level=logging.${lv},\n    filename="rename.log", encoding="utf-8",\n    format="%(asctime)s %(levelname)s %(message)s",\n)\nlogging.info("120 個のファイルを処理します")`; };
          $(el, '.s1').replaceWith(seg(PYC.LEVELS.slice(0, 4), i => run(PYC.LEVELS[i]), 1).el); },
        desc:'<code>print</code> の代わりに <b>logging</b> を使うと、記録に<b>重さ（レベル）</b>と時刻を付けてファイルに残せます。ふだんは INFO 以上、調べるときだけ DEBUG まで出す、と切り替えられます。定期実行のスクリプトは、ログがないと失敗に気づけません。',
        prompt:'このスクリプトの print を logging に置き換えて。日時つきで rename.log に残し、ふつうは INFO 以上、--verbose を付けたら DEBUG も出るようにして。' },
    ], null, true),
    S('定期実行と、続けて使うために', [
      T('定期実行', 'Task Scheduler / cron', 'Windows は「タスク スケジューラ」、Mac・Linux は cron で、決まった時刻にスクリプトを動かします。設定の考え方は <a href="automation.html#schedule">自動化・Bot辞典</a>。パソコンの電源が切れていると動きません。'),
      T('GitHub Actions で動かす', 'Scheduled workflow', 'パソコンを付けておけないなら、GitHub Actions の schedule で、GitHub のサーバー上で定期的に動かせます。秘密の値は Secrets に置きます。'),
      T('失敗を知らせる', 'Notify on failure', '失敗したら Slack・Discord・メールに知らせると、止まったままに気づけます（<a href="automation.html#webhook">Webhook</a>）。'),
      T('何度動かしても同じ結果', 'Idempotent', '2回動いても二重にならないように作ります（もう処理したファイルは飛ばす、など）。定期実行では、同じ物を2回処理してしまう事故が起きやすいです。'),
      T('フルパスで書く', 'Absolute paths', '定期実行では「今いるフォルダ」が手で動かすときとちがいます。ファイルの場所は <code>Path(__file__).parent</code> を基準に書きます。'),
      T('配る', 'Share the tool', 'ほかの人に使ってもらうなら、inline script metadata 付きの1ファイルと <code>uv run</code> の手順を渡すのが手軽です。'),
    ]),
  ]});

/* ================= 8. エラーを読む ================= */
const TB = [
  ['ファイルがない', `Traceback (most recent call last):
  File "C:\\Users\\hana\\tools\\report.py", line 12, in <module>
    df = load("sales.csv")
  File "C:\\Users\\hana\\tools\\report.py", line 6, in load
    return pd.read_csv(path, encoding="cp932")
  File "C:\\Users\\hana\\tools\\.venv\\Lib\\site-packages\\pandas\\io\\parsers\\readers.py", line 1026, in read_csv
    return _read(filepath_or_buffer, kwds)
FileNotFoundError: [Errno 2] No such file or directory: 'sales.csv'`],
  ['列の名前がない', `Traceback (most recent call last):
  File "/Users/hana/tools/report.py", line 15, in <module>
    total = df["売上"].sum()
            ~~^^^^^^^^
  File "/Users/hana/tools/.venv/lib/python3.15/site-packages/pandas/core/frame.py", line 4113, in __getitem__
    indexer = self.columns.get_loc(key)
KeyError: '売上'`],
  ['文字と数を足した', `Traceback (most recent call last):
  File "/Users/hana/tools/price.py", line 4, in <module>
    total = total + row["price"]
            ~~~~~~^~~~~~~~~~~~~~
TypeError: unsupported operand type(s) for +: 'int' and 'str'`],
];
TABS.push({ id:'trouble', label:'エラーを読む', icon:'⚠',
  intro:'Python のエラーは <b>Traceback</b>（トレースバック）という記録で出ます。長くて怖く見えますが、読む場所は決まっています。<b>一番下の行</b>（何が起きたか）と、<b>自分のファイルの一番下の行</b>（どこで起きたか）です。エラーごとの対処は <a href="errors.html#python">エラー・トラブル辞典</a>にあります。',
  sections:[
    C('触って理解する', [
      { name:'Traceback を下から読む', en:'Reading a traceback', h:580, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><span class="s1"></span><textarea class="kt-in mono tx" rows="6" aria-label="Traceback" spellcheck="false"></textarea><div class="pt-tb tb kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const run = () => { const r = PYC.parseTb($(el, '.tx').value), base = r.type.split('.').pop();
            $(el, '.tb').innerHTML = r.frames.length || r.type ? r.frames.map(f => `<div class="${f.mine ? 'mine' : 'lib'}${f === r.mine ? ' here' : ''}"><small>${f.mine ? (f === r.mine ? '◀ ここで起きた（自分のコード）' : '自分のコード') : 'ライブラリの中（ふつうは直さない）'}</small><code>${esc(f.file.split(/[\\/]/).pop())} ${f.line} 行目${f.func && f.func !== '<module>' ? '（' + esc(f.func) + ' の中）' : ''}</code>${f.code ? `<span>${esc(f.code)}</span>` : ''}</div>`).join('') + (r.type ? `<div class="last"><small>何が起きたか（一番下の行）</small><b>${esc(r.type)}</b>${r.msg ? `<span>${esc(r.msg)}</span>` : ''}</div>` : '') : '<p>Traceback を貼ってください。</p>';
            const hint = PYC.HINT[r.type] || PYC.HINT[base];
            verdict($(el, '.res'), r.type ? 'warn' : '', r.type ? `${r.mine ? `<b>${esc(r.mine.file.split(/[\\/]/).pop())} の ${r.mine.line} 行目</b>を見ます。` : ''}${hint ? hint : 'このエラーの名前で、エラー・トラブル辞典を探します。'}${r.lib ? '<br><small>一番下がライブラリの中でも、原因はたいてい自分のコードが渡した値です。</small>' : ''}` : ''); };
          $(el, '.s1').replaceWith(seg(TB.map(t => t[0]), i => { $(el, '.tx').value = TB[i][1]; run(); }).el); $(el, '.tx').oninput = run; },
        desc:'Traceback は、上から順に「どこからどこを呼んだか」の記録で、<b>一番下が実際に起きた場所</b>です。<code>site-packages</code> などライブラリの中の行は飛ばし、<b>自分のファイルの一番下の行</b>を見ます。自分のエラーを貼って試すこともできます（この画面の外には送られません）。',
        prompt:'このエラー（Traceback を全部貼る）の原因を、Traceback のどの行から分かるかを示しながら説明して。直し方と、同じことが起きないための確かめ方も。' },
    ], null, true),
    { title:'よく出るエラーと、最初に見る所', note:'ひとつずつの詳しい直し方は <a href="errors.html#python">エラー・トラブル辞典</a>。',
      table:{ head:['エラー', '意味', '最初に見る所'], rows:[
        ['<code>ModuleNotFoundError</code>', 'ライブラリがない', '入れた環境と動かした環境が同じか（<a href="#env">環境とライブラリ</a>）'],
        ['<code>FileNotFoundError</code>', 'ファイルがない', 'ターミナルで今いるフォルダ・パスの <code>\\</code>（<a href="#files">ファイルとフォルダ</a>）'],
        ['<code>UnicodeDecodeError</code>', '文字コードがちがう', '<code>encoding=</code> を cp932 か utf-8-sig に（<a href="#data">CSV・Excel</a>）'],
        ['<code>KeyError</code>', 'その名前の列・キーがない', '名前の綴り・全角半角・BOM（<code>\\ufeff</code>）'],
        ['<code>TypeError</code>', '値の種類がちがう', '文字の "300" と数の 300（<a href="#read">コードを読む要点</a>）'],
        ['<code>PermissionError</code>', '書きこめない', 'Excel などでファイルを開いたままにしていないか'],
        ['<code>IndentationError</code>', '字下げのずれ', 'タブと空白がまざっていないか'],
      ]}},
    S('調べ方', [
      T('print で確かめる', 'Print debugging', 'あやしい場所の前で <code>print(type(x), x)</code> と、値と種類を表示します。思っていた値かどうかが一番早く分かります。'),
      T('小さく試す', 'REPL', 'ターミナルで <code>py</code>（Mac は <code>python3</code>）とだけ打つと、1行ずつ試せる画面になります。<code>exit()</code> で終わります。'),
      T('デバッガ', 'Debugger', 'VS Code などで止めたい行に印（ブレークポイント）を付けて動かすと、その時点の変数の中身を全部見られます。'),
      T('AI にエラーを渡す', 'Ask AI with context', '<b>Traceback 全文・そのコード・やったこと・Python のバージョン</b>の4つを渡します。一部だけ貼ると、ちがう原因を答えられがちです（<a href="errors.html#howto">エラー・トラブル辞典</a>）。', 'このエラーを直して。Traceback の全文・該当するコード・実行した命令・Python のバージョン（py --version の結果）を貼ります。原因の候補を確からしい順に挙げて。'),
    ]),
  ]});

/* ================= 9. AI に頼む ================= */
const CK = [['本物ではなく、コピーしたフォルダで試す', true], ['ファイルを消す・上書きする処理がないか読んだ', true], ['試し運転（表示だけ）で結果を確かめた', true], ['パスワードや API キーを AI に貼っていない', true], ['入れるライブラリの名前を確かめた', false], ['何をするコードか、AI に説明させて納得した', false]];
TABS.push({ id:'ai', label:'AI に頼む', icon:'🤖',
  intro:'Python のスクリプトは、AI が特に上手に書ける物のひとつです。ただし、<b>自分のパソコンのファイルを直接さわる</b>ので、まちがいの影響も大きくなります。頼み方と、動かす前の点検をまとめます。',
  sections:[
    C('触って理解する', [
      { name:'動かす前の点検', en:'Before you run', h:440, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="pt-chk col ck kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => checklist(el, CK, [(t, n) => `<b>まだ動かさない</b>：「${esc(t)}」が済んでいません${n > 1 ? `（ほか ${n - 1} 件）` : ''}。`, '大事な点は済みました。残りも確かめると、さらに安心です。', '✓ 動かしてよい状態です。']),
        desc:'AI のコードは、たいてい動きます。怖いのは<b>思ったのとちがう動き</b>をしたときです。消す・上書きする処理は特に、<b>コピーで試す・試し運転を付ける</b>の2つで、取り返しのつかない失敗を防げます。',
        prompt:'このスクリプトを動かす前に点検して。ファイルを消す・上書きする・外に送る処理を全部挙げて、それぞれ何が起きるかを説明して。試し運転のオプションがなければ足して。' },
    ], null, true),
    S('頼み方', [
      T('入力と出力の例を渡す', 'Show examples', '「こういうファイルが、こうなってほしい」を、実物に近い例（数行）で渡すと、一度で合うコードが返ってきやすくなります。', 'この CSV（先頭5行を貼る）を、こういう表（できあがりの例を貼る）にする Python スクリプトを書いて。日本語の列名・文字コードにも気をつけて。', ['最重要']),
      T('動かし方まで書かせる', 'Ask for run steps', '「どこに保存して、何という命令で動かすか」まで書かせます。uv を使うなら、inline script metadata も付けてもらいます。', 'このスクリプトを、uv run でそのまま動くように inline script metadata 付きで書いて。保存する場所と、動かす命令も書いて。'),
      T('試し運転を付けさせる', 'Ask for dry run', 'ファイルを変える物は、必ず「表示だけ」の動き方を付けてもらいます。', 'ファイルを変更する処理には、--dry-run を付けたら変更せずに予定だけ表示する動きを付けて。'),
      T('今のバージョンに合わせる', 'Current versions', 'AI は古い書き方（pandas 2 以前・Python 2）で書くことがあります。使っているバージョンを伝えます。', '私の環境は Python 3.15・pandas 3.1。このバージョンで非推奨・動かない書き方を使っていないか確かめて。'),
      T('小さく分けて頼む', 'Small steps', '「読む」「整える」「書き出す」を1つずつ作り、毎回動かして確かめます。一度に全部頼むより、まちがいの場所が分かりやすくなります。'),
      T('テストを書かせる', 'Tests', '計算や名前の作り方などは、pytest のテストを書いてもらうと、あとで直しても壊れていないかを確かめられます（<a href="testing.html">テスト・品質辞典</a>）。'),
      T('AI エージェントに動かしてもらう', 'Agents', 'Claude Code などのエージェントは、コードを書いて動かし、エラーを見て直すところまでできます。ファイルを変える命令の許可は慎重に（<a href="ai-agents.html#perm">AIエージェント活用辞典</a>）。'),
    ]),
  ]});

VD.annotate(TABS, {
  '引数で使い回せる道具にする': { source:[['Python ドキュメント（argparse）', 'https://docs.python.org/3/library/argparse.html']], checked:'2026年12月15日', verify:'表示は Python 3.13.7 の実際の出力と比べて確かめました。' },
  '取ってよいかを確かめる': { source:[['RFC 9309（robots.txt）', 'https://www.rfc-editor.org/rfc/rfc9309']], checked:'2026年12月15日' },
  'Traceback を下から読む': { verify:'見本の Traceback は、実際の Python の形に合わせて作った例です。' },
});
})();
