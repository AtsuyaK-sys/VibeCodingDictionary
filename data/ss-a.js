/* スプレッドシート・Excel辞典 — A: 表と参照 / 集計と条件 / 表を引く / 文字と日付 */
(function(){
const { $, $$, esc, seg } = KIT;
const { grid, cells } = SSH;
const { calc1, shift, Sheet, addr } = SSE;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
const opts = (a, v) => a.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
// 売上の見本（日付・店・商品・数・単価）
const SALES = [['日付', '店', '商品', '数', '単価'], ['2026/4/1', '東京', 'りんご', 10, 150], ['2026/4/1', '大阪', 'みかん', 20, 80], ['2026/4/2', '東京', 'みかん', 15, 80], ['2026/4/2', '福岡', 'りんご', 8, 150], ['2026/4/3', '大阪', 'りんご', 12, 150], ['2026/4/3', '東京', 'ぶどう', 5, 400], ['2026/4/4', '福岡', 'みかん', 30, 80], ['2026/4/4', '大阪', 'ぶどう', 6, 400]];
window.SSX = { S, C, T, verdict, opts, SALES };

/* ================= 1. 表と参照 ================= */
const PRE = [
  ['見積もり', { cols:4, rows:8, fmt:{ B:'#,##0', D:'#,##0' }, data:cells([['品名', '単価', '数', '金額'], ['デザイン', 50000, 1, '=B2*C2'], ['ページ制作', 20000, 5, '=B3*C3'], ['写真撮影', 30000, 2, '=B4*C4'], ['小計', '', '', '=SUM(D2:D4)'], ['消費税(10%)', '', '', '=D5*10%'], ['合計', '', '', '=D5+D6']]), sel:'D7' }, 'ページ制作の数（C3）を 5 から 8 に変えると、金額・小計・合計が<b>全部いっしょに</b>変わります。'],
  ['テストの点', { cols:5, rows:7, data:cells([['名前', '国語', '数学', '合計', '判定'], ['青木', 78, 92, '=B2+C2', '=IF(D2>=150,"合格","再挑戦")'], ['井上', 65, 70, '=B3+C3', '=IF(D3>=150,"合格","再挑戦")'], ['上田', 88, 61, '=B4+C4', '=IF(D4>=150,"合格","再挑戦")'], ['平均', '=AVERAGE(B2:B4)', '=AVERAGE(C2:C4)', '=AVERAGE(D2:D4)', '']]), sel:'E2' }, 'E2 の式の <code>150</code> を <code>140</code> に変えてみてください。E2 だけが変わります（下の行は別の式だからです）。「↓コピー」で下の行にも写せます。'],
  ['家計簿', { cols:4, rows:8, fmt:{ B:'#,##0', C:'#,##0', D:'#,##0' }, data:cells([['内容', '入金', '出金', '残高'], ['給料', 220000, '', '=B2-C2'], ['家賃', '', 65000, '=D2+B3-C3'], ['食費', '', 32000, '=D3+B4-C4'], ['副業', 18000, '', '=D4+B5-C5'], ['光熱費', '', 14000, '']]), sel:'D5' }, 'D5 を選んで「↓コピー」を押すと、D6 に残高の式が入ります。式の中の番地が<b>1つずつ下にずれる</b>のを確かめてください。'],
];
const FM = [['標準', null], ['#,##0', '#,##0'], ['0.0', '0.0'], ['0%', '0%'], ['¥#,##0', '¥#,##0'], ['yyyy/mm/dd', 'yyyy/mm/dd'], ['m月d日(aaa)', 'm月d日(aaa)']];
const DOL = ['B1', '$B1', 'B$1', '$B$1'];
TABS.push({ id:'grid', label:'表と参照', icon:'▦',
  intro:'表計算は、<b>セル（マス目）に値や式を入れると、つながった所が自動で計算し直される</b>道具です。ここでは<b>本当に計算する小さな表</b>を動かしながら、「式」「参照」「$（ドル記号）」を身につけます。Excel と Google スプレッドシートの共通の基本です。統計の考え方は <a href="data-analysis.html">データ分析・統計の基本辞典</a>、グラフの選び方は <a href="dataviz.html">グラフ・データ可視化辞典</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'動かせる表計算', en:'Live spreadsheet', h:440, wide:true, resize:false, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="sg"></div><div class="gr"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const s = (i) => { const g = $(el, '.gr'); g.innerHTML = ''; grid(g, Object.assign({ fill:true }, PRE[i][1])); $(el, '.nt').innerHTML = PRE[i][2]; }; $(el, '.sg').append(seg(PRE.map(p => p[0]), s, 0).el); },
        desc:'セルを押すと、上の欄（数式バー）に<b>本当の中身</b>が出ます。書き換えて Enter で確定。式が見に行っているセルには色が付きます。矢印キーで移動、Delete で消去もできます。',
        prompt:'次の表について、どの列が入力で、どの列が計算かを分けて説明して。そのうえで【やりたいこと：例 数量が10以上なら1割引きの金額を出す】ための式を、先頭の行の1つだけ書いて、下にコピーしてもずれないようにして。\n【列の名前と最初の3行】' },
      { name:'$ を付けると、コピーしてもずれない', en:'Absolute & relative', h:400, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="sg"></div><div class="gr"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const N = ['<b>相対参照</b>：行も列も、コピーした分だけずれます。', '<b>列だけ固定</b>：右にコピーしても B 列のまま。行はずれます。', '<b>行だけ固定</b>：下にコピーしても 1 行目のまま。列はずれます。', '<b>絶対参照</b>：どこへコピーしても、ずっと B1 を見ます。税率や基準値に使います。'];
          const draw = (i) => { const f = '=' + DOL[i], rows = []; for (let r = 0; r < 4; r++){ const o = []; for (let c = 0; c < 4; c++) o.push(`<td class="${r + c === 0 ? 'sel' : ''}" style="font-family:var(--mono)">${shift(f, r, c)}</td>`); rows.push(`<tr><th>${r + 3}</th>${o.join('')}</tr>`); }
            $(el, '.gr').innerHTML = `<div class="ss-w"><table class="ss-t"><thead><tr><th></th><th>C</th><th>D</th><th>E</th><th>F</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`; $(el, '.nt').innerHTML = `C3 に <code>=${DOL[i]}</code> と書いて、右と下へコピーした結果です。<br>${N[i]}`; };
          $(el, '.sg').append(seg(DOL, draw, 0).el); },
        desc:'式の中の番地を選んで <kbd>F4</kbd> を押すと、<code>B1 → $B$1 → B$1 → $B1</code> と切り替わります（Mac の Excel は <kbd>⌘</kbd>＋<kbd>T</kbd> も）。$ は「そこを<b>動かさない</b>」という印です。',
        prompt:'この式を下と右にコピーしたいので、どの番地に $ を付けるべきか、理由と一緒に教えて。\n【式】【コピーする範囲】【固定したいセル】' },
      { name:'税率のセルがずれる失敗', en:'Why the total is 0', h:400, tags:['よくある失敗'],
        demo:'<div class="kt"><div class="sg"></div><div class="gr"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const draw = (i) => { const f = i ? '=B2*$E$1' : '=B2*E1'; const d = cells([['品名', '税抜', '税', '税率→', 0.1], ['りんご', 150, f], ['みかん', 80, shift(f, 1, 0)], ['ぶどう', 400, shift(f, 2, 0)]]); const g = $(el, '.gr'); g.innerHTML = ''; grid(g, { cols:5, rows:5, data:d, sel:'C3', edit:false, fmt:{ E1:'0%' }, w:{ A:60 } });
            verdict($(el, '.nt'), i ? 'ok' : 'bad', i ? 'どの行も <code>$E$1</code> を見るので、正しく計算できています。' : 'C3 は <code>=B3*E2</code>、C4 は <code>=B4*E3</code> に<b>ずれて</b>、空のセルを掛けたので 0 になりました。エラーにならないので気づきにくい失敗です。'); };
          $(el, '.sg').append(seg(['=B2*E1 をコピー', '=B2*$E$1 をコピー'], draw, 0).el); },
        desc:'税率・手数料率・目標値など、<b>1か所にだけ書いて全部の行から見る</b>セルには $ を付けます。数字を式の中に直接書かず（<code>=B2*0.1</code>）、セルに出しておくと、変わったときに1か所直すだけで済みます。' },
      { name:'値と「見せ方」は別もの', en:'Value vs format', h:370, tags:['基本'],
        demo:'<div class="kt"><div class="ss-ctl"><b>本当の値</b><input class="v" value="46113" aria-label="本当の値" inputmode="decimal"></div><div class="sg"></div><div class="ss-big out"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { let i = 0; const draw = () => { const v = parseFloat($(el, '.v').value) || 0; $(el, '.out').textContent = FM[i][1] ? SSE.fmtText(v, FM[i][1]) : String(v); $(el, '.nt').innerHTML = `表示形式を変えても、セルの値は <code>${v}</code> のままです。計算には<b>いつも本当の値</b>が使われます。` + (i > 4 ? '<br>日付の正体は「1900年を起点にした通し番号」なので、日付の形で見せると日付になります。' : i === 3 ? '<br><code>0.1</code> を「0%」で見せると 10%。10 のままだと 1000% です。' : ''); };
          $(el, '.v').oninput = draw; $(el, '.sg').append(seg(FM.map(f => f[0]), (k) => { i = k; draw(); }, 0).el); },
        desc:'「表示は 33% なのに、足すと 100% にならない」「1,235 に見えるのに計算すると 1234.5」は、見せ方だけを丸めているからです。値そのものを丸めたいときは <code>ROUND</code> を使います。' },
    ], '色の付いたセルは、選んだ式が見に行っている場所です。', true),
    S('参照の書き方', [
      T('範囲', 'Range', '<code>A1:B10</code> で四角形の範囲。<code>A:A</code> なら列全体。列全体の指定は行が増えても安心ですが、大きな表では遅くなることがあります。', null, ['基本']),
      T('別シートの参照', 'Other sheet', '<code>=売上!B2</code>。シート名に空白や記号があれば <code>=\'2026 売上\'!B2</code> のように <code>\'</code> で囲みます。'),
      T('別ファイルの参照', 'Other file', 'Excel は <code>=[売上.xlsx]Sheet1!A1</code>、Google スプレッドシートは <code>=IMPORTRANGE("URL","シート1!A1:C")</code>。元のファイルの移動や権限の変更で切れるので、使いすぎに注意。'),
      T('名前付き範囲', 'Named range', '範囲に「税率」「商品一覧」のような名前を付けると、<code>=B2*税率</code> と書けます。$ を付け忘れる失敗も減ります。', 'この表の固定で参照しているセルを探して、名前付き範囲にする案を出して。名前・範囲・置き換えた後の式を表にして。'),
      T('テーブル', 'Table', 'Excel は <kbd>Ctrl</kbd>＋<kbd>T</kbd>。行が増えると範囲も自動で広がり、<code>=SUM(売上[金額])</code> のように列の名前で書けます。Google スプレッドシートにも「テーブルに変換」があります。', 'この表をテーブルにした前提で、列名を使った式（構造化参照）に書き直して。\n【今の式】【列の名前】', ['おすすめ']),
      T('循環参照', 'Circular reference', '式が自分自身を見てしまうこと。合計の行を合計の範囲に入れた、などが原因です。Excel は警告、Google スプレッドシートは <code>#REF!</code> になります。'),
      T('固定して見せる', 'Freeze panes', '見出しの行・列を画面に固定する機能。「表示」メニューから。下にスクロールしても列の意味が分かります。'),
    ]),
    { title:'覚えると早いショートカット', note:'Windows の場合。Mac は Ctrl を ⌘ に読み替える操作が多くあります。',
      table:{ head:['やりたいこと', 'Excel', 'Google スプレッドシート'], rows:[
        ['下に同じ式を入れる', '<kbd>Ctrl</kbd>＋<kbd>D</kbd>', '<kbd>Ctrl</kbd>＋<kbd>D</kbd>'],
        ['参照の $ を切り替える', '<kbd>F4</kbd>', '<kbd>F4</kbd>'],
        ['データの端まで移動', '<kbd>Ctrl</kbd>＋矢印', '<kbd>Ctrl</kbd>＋矢印'],
        ['データの端まで選ぶ', '<kbd>Ctrl</kbd>＋<kbd>Shift</kbd>＋矢印', '<kbd>Ctrl</kbd>＋<kbd>Shift</kbd>＋矢印'],
        ['値だけ貼り付け', '<kbd>Ctrl</kbd>＋<kbd>Alt</kbd>＋<kbd>V</kbd> → <kbd>V</kbd>', '<kbd>Ctrl</kbd>＋<kbd>Shift</kbd>＋<kbd>V</kbd>'],
        ['今日の日付を入れる', '<kbd>Ctrl</kbd>＋<kbd>;</kbd>', '<kbd>Ctrl</kbd>＋<kbd>;</kbd>'],
        ['セルの中で改行', '<kbd>Alt</kbd>＋<kbd>Enter</kbd>', '<kbd>Alt</kbd>＋<kbd>Enter</kbd>（<kbd>Ctrl</kbd>＋<kbd>Enter</kbd> も）'],
        ['しぼり込み（フィルター）', '<kbd>Ctrl</kbd>＋<kbd>Shift</kbd>＋<kbd>L</kbd>', '「データ」→「フィルタを作成」'],
      ] } },
    { title:'Excel と Google スプレッドシートの選び方', note:'上限の数字は 2026年12月に公式ページで確認。契約や環境で使える機能は変わります。',
      table:{ head:['', 'Excel', 'Google スプレッドシート'], rows:[
        ['向いていること', '大きな表、細かい印刷、社内の既存ファイル、重い計算', '同時に編集、共有、フォームや Gmail との連携、自動化（GAS）'],
        ['大きさの上限', '1シート 1,048,576 行 × 16,384 列', '1ファイル 2,000万セル（または 100MB）'],
        ['1セルの文字数', '32,767 文字', '変換時、5万文字を超えるセルは取り込まれない'],
        ['数字の正確さ', '有効 15 桁', '長い番号は文字列で持つのが安全（Excel も同じ）'],
        ['料金', '買い切り版と Microsoft 365（月・年払い）。ブラウザ版は無料でも使える', 'Google アカウントがあれば無料'],
        ['自動化の言葉', 'VBA・Office スクリプト・Power Query', 'Google Apps Script（GAS）'],
      ] } },
  ]});

/* ================= 2. 集計と条件 ================= */
const AGG = { '合計':['SUMIFS', 'SUM'], '件数':['COUNTIFS', 'COUNTA'], '平均':['AVERAGEIFS', 'AVERAGE'] };
const RK = [['名前', '点', '判定'], ['青木', 92], ['井上', 78], ['上田', 60], ['江口', 45]];
TABS.push({ id:'calc', label:'集計と条件', icon:'Σ',
  intro:'「東京の店の、りんごの売上だけ合計したい」。表計算でいちばんよく使うのが、<b>条件に合うものだけを集計する</b>関数です。<code>SUMIFS</code>・<code>COUNTIFS</code>・<code>IF</code> の3つが分かれば、日常の集計の大半は作れます。',
  sections:[
    C('触って理解する', [
      { name:'条件つき集計を組み立てる', en:'SUMIFS builder', h:500, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="ss-ctl two"><b>何を</b><select class="a"></select><b>店</b><select class="s"></select><b>商品</b><select class="p"></select><b>数が</b><select class="q"></select></div><pre class="ss-f f"></pre><div class="kt-row"><span class="kt-lbl">答え</span><span class="ss-big out"></span></div><div class="gr"></div></div>',
        init:(el) => { const d = SALES.map(r => [r[1], r[2], r[3]]); $(el, '.a').innerHTML = opts(Object.keys(AGG)); $(el, '.s').innerHTML = opts(['すべて', '東京', '大阪', '福岡']); $(el, '.p').innerHTML = opts(['すべて', 'りんご', 'みかん', 'ぶどう']); $(el, '.q').innerHTML = opts(['すべて', '10以上', '10未満']);
          $$(el, '.ss-ctl select').forEach((s, i) => s.setAttribute('aria-label', ['何を', '店', '商品', '数の条件'][i]));
          let test = () => true; const g = grid($(el, '.gr'), { cols:3, rows:9, data:cells(d), edit:false, sel:'C2', hl:(k, r) => r > 1 ? (test(d[r - 1]) ? 'hit' : 'dim') : '' });
          const draw = () => { const a = $(el, '.a').value, s = $(el, '.s').value, p = $(el, '.p').value, q = $(el, '.q').value; const c = []; if (s !== 'すべて') c.push(`A2:A9,"${s}"`); if (p !== 'すべて') c.push(`B2:B9,"${p}"`); if (q !== 'すべて') c.push(`C2:C9,"${q === '10以上' ? '>=10' : '<10'}"`);
            const f = c.length ? `=${AGG[a][0]}(${(a === '件数' ? [] : ['C2:C9']).concat(c).join(', ')})` : `=${AGG[a][1]}(C2:C9)`;
            test = (r) => (s === 'すべて' || r[0] === s) && (p === 'すべて' || r[1] === p) && (q === 'すべて' || (q === '10以上') === (r[2] >= 10));
            $(el, '.f').textContent = f; $(el, '.out').textContent = calc1(f, cells(d)); g.paint(); };
          $$(el, '.ss-ctl select').forEach(s => s.onchange = draw); draw(); },
        desc:'<code>SUMIFS(合計する範囲, 条件の範囲1, 条件1, 条件の範囲2, 条件2, …)</code>。条件は<b>すべてに合う行だけ</b>（かつ）になります。平均は、合う行が1つもないと <code>#DIV/0!</code> です。',
        prompt:'次の表で【合計したい列】を、【条件1】かつ【条件2】に合う行だけ合計する式を書いて。条件は式に直接書かず、セル【H1】【H2】を見るようにして。条件に合う行がないときは 0 を出して。\n【列の名前と最初の3行】' },
      { name:'IF で分ける', en:'IF / IFS', h:400, tags:['体験','基本'],
        demo:'<div class="kt"><div class="ss-ctl"><b>合格点</b><input type="range" class="a" min="40" max="90" step="5" value="80" aria-label="優の境"><b>再試験</b><input type="range" class="b" min="20" max="80" step="5" value="60" aria-label="可の境"></div><pre class="ss-f f"></pre><div class="gr"></div><div class="kt-note nt"></div></div>',
        init:(el) => { const draw = () => { const a = +$(el, '.a').value, b = +$(el, '.b').value; const f = `=IF(B2>=${a},"合格",IF(B2>=${b},"再試験","補習"))`; $(el, '.f').textContent = f + `\n=IFS(B2>=${a},"合格", B2>=${b},"再試験", TRUE,"補習")  ← 同じ意味`; const d = cells(RK); for (let i = 0; i < 4; i++) d['C' + (i + 2)] = shift(f, i, 0); const g = $(el, '.gr'); g.innerHTML = ''; grid(g, { cols:3, rows:5, data:d, edit:false, sel:'C2' });
            $(el, '.nt').innerHTML = b > a ? '<b>注意：</b>再試験の点が合格点より高いので、「再試験」になる人がいません。条件は<b>上から順に</b>判定され、最初に合ったところで止まります。' : `上から順に判定します。${a}点以上 → 合格、残りのうち ${b}点以上 → 再試験、それ以外 → 補習。`; };
          $$(el, 'input[type=range]').forEach(i => i.oninput = draw); draw(); },
        desc:'条件は<b>上から順に</b>調べて、最初に合ったものが採用されます。3つ以上に分けるなら <code>IFS</code> や、境目を表にして引く方法（次のタブ）が読みやすくなります。',
        prompt:'次の分け方を、IF と IFS の両方で書いて。境目ちょうどの値（例：80点）がどちらに入るかも書いて。境目を別の表に出して引く方法も教えて。\n【分け方】' },
      { name:'しぼり込んでも合計が変わらない？', en:'SUM vs SUBTOTAL', h:430, tags:['体験','よくある失敗'],
        demo:'<div class="kt"><div class="kt-row"><span class="kt-lbl">フィルターで見せる店</span><span class="sg"></span></div><div class="gr"></div><div class="ss-kv"><code>=SUM(B2:B9)</code><b class="x"></b><code>=SUBTOTAL(109,B2:B9)</code><b class="y"></b></div></div>',
        init:(el) => { const d = SALES.map(r => [r[1], r[3]]); let s = 'すべて'; const hide = (r) => r > 1 && r <= 9 && s !== 'すべて' && d[r - 1][0] !== s;
          const draw = () => { const g = $(el, '.gr'); g.innerHTML = ''; const x = grid(g, { cols:2, rows:9, data:cells(d), edit:false, sel:'A1', hide }); const sh = x.sh; sh.set('Z1', '=SUM(B2:B9)'); sh.set('Z2', '=SUBTOTAL(109,B2:B9)'); $(el, '.x').textContent = sh.show('Z1'); $(el, '.y').textContent = sh.show('Z2'); };
          $(el, '.sg').append(seg(['すべて', '東京', '大阪', '福岡'], (i, l) => { s = ['すべて', '東京', '大阪', '福岡'][i]; draw(); }, 0).el); },
        desc:'<code>SUM</code> は<b>隠れている行も足します</b>。見えている行だけを足すなら <code>SUBTOTAL(109, 範囲)</code>（件数は 103、平均は 101）。報告の数字が合わないときの定番の原因です。',
        prompt:'この表はフィルターでしぼり込んで使います。見えている行だけの合計・件数・平均を出す式を書いて、SUM との違いも1行で説明して。' },
      { name:'累計と構成比', en:'Running total & share', h:400, tags:['定番'],
        demo:'<div class="kt"><div class="gr"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const d = [['月', '売上', '累計', '構成比']]; [['1月', 120], ['2月', 90], ['3月', 150], ['4月', 140]].forEach((r, i) => d.push([...r, `=SUM(B$2:B${i + 2})`, `=B${i + 2}/SUM(B$2:B$5)`])); d.push(['合計', '=SUM(B2:B5)', '', '=SUM(D2:D5)']); grid($(el, '.gr'), { cols:4, rows:6, data:cells(d), sel:'C3', fill:true, fmt:{ D:'0.0%' } }); $(el, '.nt').innerHTML = '累計は <code>=SUM(B$2:B2)</code>。<b>始まりだけ $ で固定</b>すると、下にコピーするたびに範囲が1行ずつ伸びます。構成比は合計の範囲を両方固定します。'; },
        desc:'構成比を見た目だけ小数第1位に丸めると、足して 99.9% や 100.1% に見えることがあります。注記を付けるのが一般的です。' },
    ], null, true),
    { title:'よく使う集計・条件の関数', note:'Excel と Google スプレッドシートの両方で使えます。',
      table:{ head:['関数', 'すること', '例'], rows:[
        ['SUM / AVERAGE', '合計 / 平均（文字は無視）', '<code>=SUM(C2:C100)</code>'],
        ['COUNT / COUNTA', '数字のセルの数 / 空でないセルの数', '<code>=COUNTA(A2:A100)</code>'],
        ['MAX / MIN', '最大 / 最小', '<code>=MAX(C2:C100)</code>'],
        ['MAXIFS / MINIFS', '条件に合う中での最大・最小', '<code>=MAXIFS(C2:C9,A2:A9,"東京")</code>'],
        ['SUMIFS / COUNTIFS / AVERAGEIFS', '条件に合うものの合計 / 件数 / 平均', '<code>=SUMIFS(C2:C9,A2:A9,"東京")</code>'],
        ['IF / IFS', '条件で分ける', '<code>=IF(B2&gt;=80,"合格","")</code>'],
        ['AND / OR / NOT', 'かつ / または / でない', '<code>=IF(AND(B2&gt;=60,C2&gt;=60),"合格","")</code>'],
        ['SUMPRODUCT', '掛けて足す', '<code>=SUMPRODUCT(B2:B9,C2:C9)</code>'],
        ['ROUND / ROUNDUP / ROUNDDOWN', '四捨五入 / 切り上げ / 切り捨て', '<code>=ROUND(B2*0.1,0)</code>'],
        ['LARGE / SMALL', '上から・下から何番目', '<code>=LARGE(C2:C100,3)</code>'],
        ['RANK.EQ', '順位', '<code>=RANK.EQ(C2,C$2:C$100)</code>'],
        ['SUBTOTAL', '見えている行だけの集計', '<code>=SUBTOTAL(109,C2:C100)</code>'],
      ] } },
    S('条件の書き方', [
      T('「以上」の条件は文字で書く', 'Criteria as text', '<code>"&gt;=100"</code> のように、記号ごと " " で囲みます。セルの値を使うなら <code>"&gt;="&amp;H1</code> と & でつなぎます。', null, ['最重要']),
      T('一部に含む', 'Wildcard', '<code>"*店"</code>（店で終わる）、<code>"東*"</code>（東で始まる）、<code>"*京*"</code>（京を含む）。<code>?</code> は1文字です。'),
      T('空でない', 'Not blank', '<code>"&lt;&gt;"</code> で「空でない」。<code>""</code> で「空」。'),
      T('日付の範囲', 'Date range', '4月分なら <code>"&gt;="&amp;DATE(2026,4,1)</code> と <code>"&lt;"&amp;DATE(2026,5,1)</code> の2つの条件。<b>翌月1日より前</b>と書くと、月末の日数を気にせずに済みます。', '日付の列【A】が【2026年4月】の行だけ、【C列】を合計する式を書いて。月を書いたセル【H1】を変えると、その月に切り替わるようにして。'),
      T('「または」の集計', 'OR criteria', '<code>SUMIFS</code> は「かつ」だけ。「東京または大阪」は、<code>SUMIFS</code> を2つ足すのが読みやすい方法です。'),
      T('端数はどこで丸める？', 'Where to round', '1行ずつ丸めて足すのと、足してから丸めるのでは、合計が変わることがあります。<b>インボイス（適格請求書）に書く消費税額は、1枚につき、税率ごとに1回だけ丸めます</b>。商品ごとに丸めて足した額を書くことは、認められていません。切り捨て・四捨五入などの丸め方は選べます。', '請求書の消費税を、税率ごとに合計してから1回だけ丸める式を書いて。税率が10%と8%の行がまじっていても、それぞれ1回にして。1行ごとに丸めた時との差が出る例も示して。丸め方（切り捨て・四捨五入）は、先に私に聞いて。', ['注意'], { source:[['国税庁 No.6371 端数計算', 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6371.htm']], checked:'2026年12月29日' }),
    ]),
  ]});

/* ================= 3. 表を引く ================= */
const MST = [['コード', '商品', '単価', '在庫'], ['A01', 'りんご', 150, 40], ['B02', 'みかん', 80, 120], ['C03', 'ぶどう', 400, 15], ['D04', 'もも', 300, 22]];
const LKF = ['VLOOKUP', 'XLOOKUP', 'INDEX＋MATCH'];
const LFS = {
  'VLOOKUP':(r) => `=VLOOKUP(F2, A2:D5, ${r + 1}, FALSE)`, 'XLOOKUP':(r) => `=XLOOKUP(F2, A2:A5, ${'ABCD'[r]}2:${'ABCD'[r]}5, "見つかりません")`, 'INDEX＋MATCH':(r) => `=INDEX(${'ABCD'[r]}2:${'ABCD'[r]}5, MATCH(F2, A2:A5, 0))`,
};
const LER = [
  ['完全一致を忘れた', cells([['コード', '商品', '', '探す', '結果'], ['C03', 'ぶどう', '', 'B02', '=VLOOKUP(D2,A2:B5,2)'], ['A01', 'りんご'], ['D04', 'もも'], ['B02', 'みかん']]), '=VLOOKUP(D2,A2:B5,2,FALSE)', 'E2', '最後の <code>FALSE</code>（完全一致）を省くと「近い値」を探します。並び順がそろっていない表では、この表の B02 は「みかん」なのに<b>違う答え</b>が出ました（<code>#N/A</code> になることもあります）。違う答えはエラーが出ないので特に危険です。'],
  ['余分な空白', cells([['コード', '商品', '', '探す', '結果'], ['A01', 'りんご', '', 'B02 ', '=VLOOKUP(D2,A2:B5,2,FALSE)'], ['B02', 'みかん'], ['C03', 'ぶどう'], ['D04', 'もも']]), '=VLOOKUP(TRIM(D2),A2:B5,2,FALSE)', 'E2', '探す値が <code>"B02 "</code>（うしろに空白）。目では見えません。<code>TRIM</code> で取り除くか、元のデータを掃除します。'],
  ['数字と文字', cells([['番号', '商品', '', '探す', '結果'], ["'101", 'りんご', '', 102, '=VLOOKUP(D2,A2:B5,2,FALSE)'], ["'102", 'みかん'], ["'103", 'ぶどう'], ["'104", 'もも']]), '=VLOOKUP(D2&"",A2:B5,2,FALSE)', 'E2', '表の番号は<b>文字列の</b> 102、探す値は<b>数字の</b> 102。見た目が同じでも別の値です。<code>&amp;""</code> で文字にそろえるか、<code>VALUE</code> で数字にそろえます。'],
  ['左の列を引きたい', cells([['商品', 'コード', '', '探す', '結果'], ['りんご', 'A01', '', 'C03', '=VLOOKUP(D2,A2:B5,1,FALSE)'], ['みかん', 'B02'], ['ぶどう', 'C03'], ['もも', 'D04']]), '=XLOOKUP(D2,B2:B5,A2:A5)', 'E2', '<code>VLOOKUP</code> は範囲の<b>いちばん左の列</b>しか探せません。探す列が右にあるなら <code>XLOOKUP</code> か <code>INDEX＋MATCH</code> を使います。'],
  ['列を1つ挿入した', cells([['コード', '産地', '商品', '探す', '結果'], ['A01', '青森', 'りんご', 'B02', '=VLOOKUP(D2,A2:C5,2,FALSE)'], ['B02', '愛媛', 'みかん'], ['C03', '山梨', 'ぶどう'], ['D04', '岡山', 'もも']]), '=XLOOKUP(D2,A2:A5,C2:C5)', 'E2', '「産地」の列を挿入したので、<b>2列目</b>が商品から産地に変わりました。列番号を数字で書く VLOOKUP の弱点です。<code>XLOOKUP</code> なら列を直接指すので、ずれません。'],
];
TABS.push({ id:'lookup', label:'表を引く', icon:'🔎',
  intro:'「商品コードから単価を持ってくる」ように、<b>別の表から値を探してくる</b>のが表引きです。有名な <code>VLOOKUP</code> のほか、新しい <code>XLOOKUP</code>、昔から使える <code>INDEX＋MATCH</code> があります。<b>まちがった答えがエラーなしで出る</b>ことがあるので、失敗の型を知っておくのが大切です。',
  sections:[
    C('触って理解する', [
      { name:'どうやって探しているか', en:'Lookup, step by step', h:470, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="sg"></div><div class="ss-ctl two"><b>探すコード</b><select class="k" aria-label="探すコード"></select><b>ほしい列</b><select class="r" aria-label="ほしい列"></select></div><pre class="ss-f f"></pre><div class="gr"></div><div class="kt-row"><button type="button" class="kt-btn pri sm nx">次へ ▶</button><span class="kt-lbl pg"></span></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { let m = 0, st = 0; $(el, '.k').innerHTML = opts(['C03', 'A01', 'B02', 'D04', 'Z99']); $(el, '.r').innerHTML = opts(['単価', '商品', '在庫']);
          const g = grid($(el, '.gr'), { cols:4, rows:5, data:cells(MST), edit:false, sel:'A1', hl:(k, r, c) => { if (r === 1) return ''; const key = $(el, '.k').value, ri = MST[0].indexOf($(el, '.r').value), hit = MST.findIndex(x => x[0] === key), upto = hit < 0 ? 4 : hit; if (c === 1 && st > 0 && r - 1 <= Math.min(st, upto)) return r - 1 === hit ? 'hit' : 'look'; if (st > upto && hit > 0 && r - 1 === hit && c - 1 === ri) return 'hit'; return ''; } });
          const draw = () => { const key = $(el, '.k').value, ri = MST[0].indexOf($(el, '.r').value), hit = MST.findIndex(x => x[0] === key), upto = hit < 0 ? 4 : hit, max = upto + 1; st = Math.min(st, max); const f = LFS[LKF[m]](ri); $(el, '.f').textContent = f; g.paint();
            $(el, '.pg').textContent = `${st} / ${max}`; $(el, '.nx').textContent = st >= max ? '最初から ↺' : '次へ ▶'; const nt = $(el, '.nt');
            if (st === 0) verdict(nt, '', `F2 に <code>${key}</code> が入っています。「次へ」で、A列（コード）を上から順に見ていきます。`);
            else if (st <= upto && st !== hit) verdict(nt, 'warn', `${st}行目は <code>${MST[st][0]}</code>。<code>${key}</code> ではないので次へ。`);
            else if (st === hit) verdict(nt, 'ok', `${st}行目で <code>${key}</code> が見つかりました。${m === 2 ? `ここまでが <code>MATCH</code> の仕事で、答えは <b>${hit}</b>（何番目か）。` : ''}`);
            else verdict(nt, hit < 0 ? 'bad' : 'ok', hit < 0 ? `最後まで見ても <code>${key}</code> がありません。結果は <b>${esc(calc1(f, Object.assign(cells(MST), { F2:key })))}</b>${m === 1 ? '（4つ目に書いた文字）' : '。<code>IFERROR</code> や <code>IFNA</code> で包むと、好きな文字にできます'}。` : `同じ行の「${MST[0][ri]}」を取り出します。結果は <b>${esc(calc1(f, Object.assign(cells(MST), { F2:key })))}</b>。`); };
          $(el, '.nx').onclick = () => { const hit = MST.findIndex(x => x[0] === $(el, '.k').value), max = (hit < 0 ? 4 : hit) + 1; st = st >= max ? 0 : st + 1; draw(); };
          $$(el, 'select').forEach(s => s.onchange = () => { st = 0; draw(); }); $(el, '.sg').append(seg(LKF, (i) => { m = i; st = 0; draw(); }, 0).el); },
        desc:'3つとも「<b>探す値 → 探す列 → 返す列</b>」という同じ考え方です。<code>VLOOKUP</code> だけは返す列を「左から何列目か」の<b>数字</b>で書きます。',
        prompt:'【シート：商品一覧】の【コード】を探して、【単価】を持ってくる式を書いて。見つからないときは「未登録」と出して。使っているのは【Excel 2019／Microsoft 365／Google スプレッドシート】です。その版で使える関数だけを使って。' },
      { name:'表引きの失敗 5つ', en:'Five lookup failures', h:440, wide:true, tags:['体験','よくある失敗'],
        demo:'<div class="kt"><div class="sg"></div><div class="gr"></div><div class="kt-row"><button type="button" class="kt-btn pri sm bfix">直した式にする</button></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { let k = 0, fixed = false; const draw = () => { const [, d, f, at, n] = LER[k]; const g = $(el, '.gr'); g.innerHTML = ''; const data = Object.assign({}, d); if (fixed) data[at] = f; grid(g, { cols:5, rows:5, data, sel:at, w:{ B:60 }, edit:false }); $(el, '.bfix').textContent = fixed ? '元の式に戻す' : '直した式にする'; verdict($(el, '.nt'), fixed ? 'ok' : 'bad', n); };
          $(el, '.bfix').onclick = () => { fixed = !fixed; draw(); }; $(el, '.sg').append(seg(LER.map(x => x[0]), (i) => { k = i; fixed = false; draw(); }, 0).el); },
        desc:'E2 を選んだ状態です。数式バーの式と、色の付いた範囲を見比べてください。<b>エラーが出ない失敗</b>（1つ目と5つ目）がいちばん危険です。',
        prompt:'この表引きの式の結果が合いません。①完全一致の指定、②空白や全角・半角の違い、③数字と文字列の違い、④範囲と列番号のずれ、の順に疑わしい所を調べる手順と、確認用の式を書いて。\n【式】【探す値】【探す表の最初の3行】' },
    ], null, true),
    { title:'どれを使う？', note:'使える版は Microsoft のサポートページで確認（2026年12月）。印のないものは古い版でも使えます。',
      table:{ head:['', 'VLOOKUP', 'INDEX＋MATCH', 'XLOOKUP'], rows:[
        ['使える環境', 'ほぼ全部', 'ほぼ全部', 'Excel 2021 以降・Microsoft 365・Google スプレッドシート'],
        ['左の列を返す', '×', '○', '○'],
        ['列の挿入に強い', '×（数字がずれる）', '○', '○'],
        ['見つからないとき', '<code>IFERROR</code> で包む', '<code>IFERROR</code> で包む', '4つ目に書ける'],
        ['初期の探し方', '近い値（<b>FALSE が必要</b>）', '近い値（<b>0 が必要</b>）', '完全一致'],
        ['おすすめの人', '古いファイルを読む人', '古い版も使う職場', 'これから覚える人'],
      ] } },
    S('関連する技', [
      T('境目の表を引く', 'Approximate match', '点数 → 評価、金額 → 送料のような「<b>〜以上</b>」は、境目を小さい順に並べた表を作り、近似一致（<code>VLOOKUP(…, TRUE)</code>）で引きます。IF を何重にも書かずに済みます。', '次の区分を IF の入れ子ではなく、境目の表を引く形にして。境目の表の作り方と式を書いて。\n【0〜59 C、60〜79 B、80〜 A】'),
      T('エラーを言葉にする', 'IFNA / IFERROR', '<code>IFNA</code> は「見つからない」だけ、<code>IFERROR</code> は<b>どんなエラーも</b>隠します。関数名の打ち間違いまで隠れるので、まず <code>IFNA</code> を。', null, ['注意']),
      T('重複があると最初だけ', 'First match only', '表引きは<b>最初に見つかった1件</b>だけを返します。全部ほしいなら <code>FILTER</code>（次の次のタブ）。先に <code>COUNTIF</code> で重複を数えます。', 'コードの列【A】に重複がないか調べる式と、重複した行に色を付ける条件付き書式の式を書いて。'),
      T('2つの条件で引く', 'Two keys', '「店」と「商品」の両方で引くなら、両方をつないだ列（<code>=A2&amp;"|"&amp;B2</code>）を作るのが分かりやすい方法です。'),
      T('縦横の交わりを引く', 'Two-way lookup', '<code>=INDEX(表, MATCH(行の見出し,…,0), MATCH(列の見出し,…,0))</code>。料金表・距離表に。'),
      T('2つの表を見比べる', 'Compare lists', '片方にしかないものは <code>=COUNTIF(もう一方の列, A2)</code> が 0 の行です。', '2つの名簿（A列とB列）を見比べて、①両方にいる、②Aだけ、③Bだけ、を判定する式を書いて。空白や全角・半角の違いも吸収して。'),
    ]),
  ]});

/* ================= 4. 文字と日付 ================= */
const CLD = [[0, 1], [1, 2], [2, 3], [1, 4]]; // 見本ごとに最初に入れておく手順
const CLN = [['全角の空白を半角に', (f) => `SUBSTITUTE(${f},"　"," ")`], ['余分な空白を取る（TRIM）', (f) => `TRIM(${f})`], ['全角の英数字を半角に（ASC）', (f) => `ASC(${f})`], ['ハイフンを取る', (f) => `SUBSTITUTE(${f},"-","")`], ['小文字にそろえる', (f) => `LOWER(${f})`]];
const CLV = ['　山田　 太郎 ', ' ＡＢＣ-１２３', '０９０-1234-５６７８', 'Info@Example.COM '];
const FMT = ['yyyy/mm/dd', 'yyyy年m月d日', 'm/d(aaa)', 'yyyymm', '#,##0', '0.0%', '00000'];
TABS.push({ id:'text', label:'文字と日付', icon:'あ',
  intro:'集計が合わない原因の多くは、<b>文字と日付の「ゆれ」</b>です。見えない空白、全角と半角、文字列になった日付。ここでは、それを式で掃除する方法と、日付の計算のしくみを見ます。',
  sections:[
    C('触って理解する', [
      { name:'文字の掃除', en:'Text cleaning', h:440, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="sg"></div><div class="ss-ctl"><b>元の文字</b><input class="v" aria-label="元の文字"></div><div class="ss-chk ck"></div><pre class="ss-f f"></pre><div class="ss-kv"><span>元</span><b class="a"></b><span>結果</span><b class="b"></b><span>文字数</span><b class="n"></b></div><div class="kt-note">空白は <b>␣</b>（半角）・<b>□</b>（全角）で見えるようにしています。</div></div>',
        init:(el) => { const vis = (s) => s.replace(/ /g, '␣').replace(/　/g, '□'); const ck = $(el, '.ck'); ck.innerHTML = CLN.map((c, i) => `<label><input type="checkbox" data-i="${i}" ${i < 2 ? 'checked' : ''}>${c[0]}</label>`).join('');
          const draw = () => { const v = $(el, '.v').value; let f = 'A2'; CLN.forEach((c, i) => { if ($(ck, `[data-i="${i}"]`).checked) f = c[1](f); }); f = '=' + f; const out = calc1(f, { A2:"'" + v }); $(el, '.f').textContent = f; $(el, '.a').textContent = vis(v) || '（空）'; $(el, '.b').textContent = vis(out) || '（空）'; $(el, '.n').textContent = `${v.length} → ${out.length}`; };
          $(el, '.v').oninput = draw; ck.onchange = draw; $(el, '.sg').append(seg(['氏名', '型番', '電話', 'メール'], (i) => { $(el, '.v').value = CLV[i]; $$(ck, 'input').forEach((c, j) => { c.checked = CLD[i].includes(j); }); draw(); }, 0).el); },
        desc:'式は<b>内側から順に</b>働きます。元の列は残して、隣の列に掃除した結果を作り、確かめてから「値だけ貼り付け」で置き換えるのが安全です。',
        prompt:'【A列】の【氏名／電話番号／メール】を、次のルールでそろえる式を書いて：前後の空白を取る、全角の空白と英数字を半角に、【ハイフンなし】。元の列は残して B 列に作る前提で。想定外の形の行を見つける式も付けて。' },
      { name:'日付の正体は通し番号', en:'Dates are numbers', h:420, tags:['体験','基本'],
        demo:'<div class="kt"><div class="ss-ctl"><b>日付</b><input type="date" class="d" value="2026-04-01" aria-label="日付"></div><div class="ss-kv kv"></div></div>',
        init:(el) => { const rows = [['=A1+0', '通し番号', '0'], ['=A1+30', '30日後', 'yyyy/mm/dd'], ['=EDATE(A1,1)', '1か月後', 'yyyy/mm/dd'], ['=EOMONTH(A1,0)', '月末', 'yyyy/mm/dd'], ['=EOMONTH(A1,-1)+1', '月初', 'yyyy/mm/dd'], ['=TEXT(A1,"aaa")', '曜日', null], ['=WEEKDAY(A1,2)', '曜日の番号（月=1）', null], ['=DATEDIF(A1,TODAY(),"Y")', '今日までの満年数', null]];
          const draw = () => { const [y, m, d] = $(el, '.d').value.split('-').map(Number); if (!y) return; const dt = { A1:SSE.serial(y, m, d) }; $(el, '.kv').innerHTML = rows.map(([f, l, fm]) => { const s = new Sheet(Object.assign({ B1:f }, dt)); return `<span>${l}<br><code>${f}</code></span><b>${esc(s.show('B1', fm))}</b>`; }).join(''); }; $(el, '.d').oninput = draw; draw(); },
        desc:'日付は「1900年を起点にした日数」として保存されています。だから<b>足し算・引き算</b>ができます。「満年数」が <code>#NUM!</code> なら、今日より先の日付を選んでいます。',
        prompt:'【開始日のセル】から、①翌月末の支払日、②支払日が土日なら直前の金曜、を出す式を書いて。祝日も除く場合の書き方（WORKDAY と祝日の表）も教えて。' },
      { name:'TEXT で見せ方を文字にする', en:'TEXT function', h:340, wide:true, tags:['基本'],
        demo:'<div class="kt"><div class="ss-ctl"><b>値</b><input class="v" value="2026/4/1" aria-label="値"><b>書式</b><select class="s" aria-label="書式"></select></div><pre class="ss-f f"></pre><div class="ss-big out"></div><div class="kt-note nt"></div></div>',
        init:(el) => { $(el, '.s').innerHTML = opts(FMT); const draw = () => { const v = $(el, '.v').value, f = `=TEXT(A1,"${$(el, '.s').value}")`; $(el, '.f').textContent = f; $(el, '.out').textContent = calc1(f, { A1:v }) || '（空）'; $(el, '.nt').innerHTML = '結果は<b>文字列</b>になります。<code>SUM</code> で足せず、日付の計算にも使えません（見せる場所だけで使います）。'; }; $(el, '.v').oninput = draw; $(el, '.s').onchange = draw; draw(); },
        desc:'<code>="作成日："&amp;TEXT(A1,"yyyy年m月d日")</code> のように、文章の中に日付や金額を入れるときに使います。' },
    ], null, true),
    { title:'文字の関数', note:'<b>MS365</b> の印は、Excel では Microsoft 365 が必要なものです。',
      table:{ head:['やりたいこと', '関数', '例'], rows:[
        ['つなぐ', '& / TEXTJOIN', '<code>=TEXTJOIN("、",TRUE,A2:C2)</code>'],
        ['左・右・途中を取る', 'LEFT / RIGHT / MID', '<code>=LEFT(A2,3)</code>'],
        ['位置を探す', 'FIND / SEARCH', '<code>=FIND("@",A2)</code>'],
        ['区切り文字より前・後（Excel 2024 以降）', 'TEXTBEFORE / TEXTAFTER', '<code>=TEXTBEFORE(A2,"@")</code>'],
        ['区切り文字で列に分ける（Excel 2024 以降）', 'TEXTSPLIT', '<code>=TEXTSPLIT(A2,",")</code>'],
        ['区切り文字で列に分ける（Google）', 'SPLIT', '<code>=SPLIT(A2,",")</code>'],
        ['置き換える', 'SUBSTITUTE', '<code>=SUBSTITUTE(A2,"株式会社","")</code>'],
        ['余分な空白を取る', 'TRIM', '<code>=TRIM(A2)</code>'],
        ['見えない文字を取る', 'CLEAN', '<code>=CLEAN(A2)</code>'],
        ['全角 ⇔ 半角', 'ASC / JIS（Excel は DBCS の名前の版も）', '<code>=ASC(A2)</code>'],
        ['ふりがな', 'PHONETIC（Excel）', '<code>=PHONETIC(A2)</code>'],
        ['パターンで取り出す（MS365・Google）', 'REGEXEXTRACT', '<code>=REGEXEXTRACT(A2,"[0-9]+")</code>'],
      ] } },
    S('日付の注意', [
      T('文字列になった日付', 'Text dates', '左に寄っている日付は文字列の可能性があります。<code>=ISNUMBER(A2)</code> が FALSE なら文字列。<code>DATEVALUE</code> や「区切り位置」で日付に直します。', 'A列に、本物の日付と文字列の日付（2026.4.1、R8.4.1、4月1日 など）が混ざっています。種類ごとに数える方法と、すべて本物の日付に直す手順を教えて。年が書かれていない行は推測せず、一覧にして。', ['最重要']),
      T('年を省くと今年になる', 'Missing year', '「4/1」と入れると<b>今年の</b>4月1日になります。去年の分を入力するときは年まで書きます。', null, ['注意']),
      T('2月31日はない', 'Month end', '1月31日の1か月後は、<code>EDATE</code> なら2月の末日。<code>DATE(y,m+1,d)</code> だと3月にずれます。'),
      T('営業日', 'WORKDAY / NETWORKDAYS', '<code>WORKDAY(開始,日数,祝日の範囲)</code> で営業日後の日付、<code>NETWORKDAYS</code> で営業日の数。祝日の一覧は自分で用意します。'),
      T('時間の合計が24時間で戻る', '[h]:mm', '時間も数字（1日＝1）です。25時間が「1:00」に見えるときは、表示形式を <code>[h]:mm</code> にします。', null, ['よくある失敗']),
      T('日付は年-月-日の順で', 'ISO order', '<code>2026-04-01</code> の順なら、どの国の設定でも取り違えにくく、文字のままでも正しく並びます。'),
    ]),
  ]});
})();
