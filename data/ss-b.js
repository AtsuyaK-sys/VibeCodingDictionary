/* スプレッドシート・Excel辞典 — B: 並べる・しぼる / ピボットと整形 / エラーと失敗 / 自動化 / AIと共有 */
(function(){
const { $, $$, esc, seg, stepper, tbl } = KIT;
const { grid, cells } = SSH;
const { calc1, Sheet, addr } = SSE;
const { S, C, T, verdict, opts, SALES } = SSX;
const CK = (name, en, desc, tags) => ({ name, en, desc, tags, check:true });
const sumBy = (a) => a.reduce((x, y) => x + y, 0);

/* ================= 5. 並べる・しぼる ================= */
const SPD = cells(SALES.map(r => [r[1], r[2], r[3]]));
const SPP = [
  ['しぼる', '=FILTER(A2:C9,A2:A9="東京")', '店が東京の行だけが、E1 から下に<b>自動で広がります</b>。'],
  ['2つの条件', '=FILTER(A2:C9,(A2:A9="東京")*(C2:C9>=10))', '条件を <code>( )*( )</code> で掛けると「かつ」、<code>( )+( )</code> で足すと「または」。'],
  ['並べる', '=SORT(A2:C9,3,-1)', '3列目（数）の大きい順。<code>-1</code> が降順、<code>1</code> が昇順。Google スプレッドシートでは <code>FALSE</code> が降順です。'],
  ['重複をなくす', '=UNIQUE(A2:A9)', '店の一覧ができます。新しい店の行が範囲に入れば、一覧も自動で増えます。'],
  ['重ねる', '=SORT(FILTER(A2:C9,B2:B9="りんご"),3,-1)', '「りんごだけ」を「数の多い順」に。関数は<b>内側から</b>働きます。'],
  ['見つからないとき', '=FILTER(A2:C9,A2:A9="札幌","該当なし")', '3つ目に、1件もないときの文字を書けます（Excel）。Google スプレッドシートの FILTER には3つ目の指定がないので、<code>IFERROR</code> で包みます。'],
];
TABS.push({ id:'spill', label:'並べる・しぼる', icon:'⇅',
  intro:'1つの式が<b>複数のセルに自動で広がる</b>のが、新しい表計算の書き方（スピル・動的配列）です。<code>FILTER</code>・<code>SORT</code>・<code>UNIQUE</code> を使うと、元の表を触らずに「しぼった表」「並べた表」を作れます。元データが変われば、結果も変わります。',
  sections:[
    C('触って理解する', [
      { name:'1つの式が広がる', en:'Dynamic arrays', h:480, wide:true, resize:false, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="sg"></div><div class="gr"></div><div class="kt-row"><button type="button" class="kt-btn sm bl">広がる先（F2）に文字を置く</button></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { let k = 0, b = false, g; const draw = () => { const d = Object.assign({}, SPD, { E1:SPP[k][1] }); if (b) d.F2 = 'メモ'; const x = $(el, '.gr'); x.innerHTML = ''; g = grid(x, { cols:7, rows:9, data:d, sel:'E1', hl:(a) => /^[EFG]1$/.test(a) ? '' : '' }); const e = g.sh.val('E1'); $(el, '.bl').textContent = b ? 'F2 の文字を消す' : '広がる先（F2）に文字を置く'; const isE = SSE.isE(e); verdict($(el, '.nt'), isE ? 'bad' : 'ok', isE ? 'F2 に文字があるため広がれず、<code>#SPILL!</code>（Google スプレッドシートでは <code>#REF!</code>）になりました。じゃまなセルを空にすれば直ります。' : b && k === 3 ? 'この式は E 列にしか広がらないので、F2 に文字があっても困りません。' : b && k === 5 ? '結果が1つだけなので、F2 に文字があっても困りません。' : SPP[k][2]); };
          $(el, '.bl').onclick = () => { b = !b; draw(); }; $(el, '.sg').append(seg(SPP.map(p => p[0]), (i) => { k = i; b = false; draw(); }, 0).el); },
        desc:'青いセルが「広がった結果」です。式があるのは E1 だけなので、<b>直すのも1か所</b>。A〜C列の値を書き換えると、結果も変わります。',
        prompt:'この表から、【条件：状態が「未対応」】の行だけを、【期限】の早い順に別シートへ自動で表示する式を書いて。FILTER と SORT が使える前提と、使えない古い Excel での代わりの方法を、分けて書いて。\n【シート名・列の名前】' },
      { name:'並べ替えで行がこわれる失敗', en:'Sorting one column only', h:420, tags:['体験','よくある失敗'],
        demo:'<div class="kt"><div class="sg"></div><div class="gr"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const R = [['青木', '営業', 92], ['井上', '開発', 78], ['上田', '総務', 85], ['江口', '営業', 60]], H = ['名前', '部署', '点'];
          const draw = (i) => { let d = R; if (i === 1){ const s = R.map(r => r[2]).sort((a, b) => a - b); d = R.map((r, j) => [r[0], r[1], s[j]]); } if (i === 2) d = R.slice().sort((a, b) => a[2] - b[2]); const g = $(el, '.gr'); g.innerHTML = ''; grid(g, { cols:3, rows:5, data:cells([H, ...d]), edit:false, sel:'A1', hl:(k, r, c) => i === 1 && r > 1 && c === 3 ? (R[r - 2][2] !== d[r - 2][2] ? 'miss' : '') : i === 2 && r > 1 ? 'hit' : '' });
            verdict($(el, '.nt'), ['', 'bad', 'ok'][i], ['元の表です。青木さんは 92 点。', '「点」の列だけを選んで並べ替えると、<b>点数が別の人のもの</b>になります。エラーは出ません。気づいたらすぐ <kbd>Ctrl</kbd>＋<kbd>Z</kbd>。', '表全体を選んで並べ替えれば、行がそろったまま動きます。'][i]); };
          $(el, '.sg').append(seg(['元の表', '点の列だけ並べ替え', '表全体を並べ替え'], draw, 0).el); },
        desc:'Excel は「選択範囲を拡張する」かどうかを聞いてくれることがあります。<b>テーブル</b>や<b>フィルター</b>の ▼ から並べ替えると、行がこわれにくくなります。' },
      { name:'QUERY（Google スプレッドシート）', en:'QUERY', h:360, tags:['Google'],
        demo:'<div class="kt"><div class="sg"></div><pre class="ss-f f"></pre><div class="kt-tblwrap out"></div></div>',
        init:(el) => { const R = SALES.slice(1).map(r => [r[1], r[2], r[3]]); const g = (k) => { const m = new Map(); R.forEach(r => m.set(r[k], (m.get(r[k]) || 0) + r[2])); return [...m]; };
          const Q = [['しぼる', '=QUERY(A1:C9,"select A, B, C where A = \'東京\'",1)', ['店', '商品', '数'], R.filter(r => r[0] === '東京')], ['集計する', '=QUERY(A1:C9,"select A, sum(C) group by A order by sum(C) desc",1)', ['店', 'sum 数'], g(0).sort((a, b) => b[1] - a[1])], ['上から3件', '=QUERY(A1:C9,"select * order by C desc limit 3",1)', ['店', '商品', '数'], R.slice().sort((a, b) => b[2] - a[2]).slice(0, 3)]];
          $(el, '.sg').append(seg(Q.map(q => q[0]), (i) => { $(el, '.f').textContent = Q[i][1]; $(el, '.out').innerHTML = tbl(Q[i][2], Q[i][3]); }, 0).el); },
        desc:'SQL に似た言葉で、しぼる・並べる・集計するを1つの式で書けます（Excel にはない関数です）。言葉の意味は <a href="database.html">データベース辞典</a> の SQL と同じ考え方です。',
        prompt:'Google スプレッドシートの QUERY 関数で、【シート：回答】の【部署】ごとに【件数】と【満足度の平均】を出し、平均の高い順に並べる式を書いて。各部分の意味も説明して。' },
    ], null, true),
    { title:'使える版の早見', note:'Excel の版は Microsoft の関数一覧ページ、Google は関数一覧ページで確認（2026年12月）。<b>※</b> は一覧の一部を自動要約で読んだため、使う前に手元の版で確かめてください。',
      table:{ head:['関数', 'Excel', 'Google', 'すること'], rows:[
        ['FILTER', '2021 以降', '○', '条件でしぼる'], ['SORT / UNIQUE ※', '2021 以降', '○', '並べる / 重複をなくす'], ['XLOOKUP ※', '2021 以降', '○', '表を引く'], ['LET', '2021 以降', '○', '式の途中に名前を付ける'], ['LAMBDA', '2024 以降', '○', '自分で関数を作る'], ['VSTACK / HSTACK ※', '2024 以降', '○ ※', '表を縦・横につなぐ'], ['TEXTSPLIT / TEXTBEFORE ※', '2024 以降', '× ※（SPLIT などで代用）', '文字を分ける'], ['GROUPBY', 'Microsoft 365', '× ※（QUERY で代用）', 'グループごとに集計'], ['PIVOTBY ※', 'Microsoft 365', '× ※', '縦横に集計'], ['REGEXEXTRACT ※', 'Microsoft 365', '○ ※', 'パターンで取り出す'], ['QUERY', '×', '○', 'SQL 風に集計'], ['ARRAYFORMULA', '不要（自動で広がる）', '○', '式を範囲全体に広げる'],
      ] } },
    S('しぼる・並べるの技', [
      T('フィルター表示', 'Filter views', '共同編集中に自分だけしぼり込みたいときは、Google は「フィルタ表示」、Excel（共有中）は「シートビュー」。ほかの人の画面を変えません。', null, ['おすすめ']),
      T('LET で式を読みやすく', 'LET', '<code>=LET(合計, SUM(B2:B9), 合計*1.1)</code>。長い式に名前を付けて、同じ計算をくり返さずに済みます。', '次の長い式を、LET を使って読みやすく書き直して。計算結果が変わらないことを確かめる例も3つ付けて。\n【式】'),
      T('範囲の行が増える前提で書く', 'Grow-proof ranges', '<code>A2:A9</code> と書くと、10行目は入りません。テーブルにするか、<code>A2:A</code>（Google）や余裕のある範囲にします。', null, ['よくある失敗']),
      T('元の順番に戻せる列', 'Index column', '並べ替える前に 1, 2, 3… の番号の列を付けておくと、いつでも元の順に戻せます。'),
      T('重複の削除', 'Remove duplicates', '「データ」メニューの機能は<b>元の行を消します</b>。先にコピーを取るか、<code>UNIQUE</code> で別の場所に作るのが安全です。', null, ['注意']),
    ]),
  ]});

/* ================= 6. ピボットと整形 ================= */
const PV = SALES.slice(1).map(r => ({ 店:r[1], 商品:r[2], 日付:r[0].slice(5), 数:r[3], 売上:r[3] * r[4] }));
const WIDE = [['店', '4月', '5月', '6月'], ['東京', 120, 135, 150], ['大阪', 90, 110, 95], ['福岡', 60, 72, 80]];
TABS.push({ id:'pivot', label:'ピボットと整形', icon:'⊞',
  intro:'<b>ピボットテーブル</b>は、式を書かずに「店ごと」「商品×月」などの集計表を作る機能です。きれいに作るには、<b>元の表の形</b>が大切です。集計しやすい表の形、条件付き書式、入力のルールもここで扱います。',
  sections:[
    C('触って理解する', [
      { name:'ピボットテーブルを組み立てる', en:'Pivot builder', h:430, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="ss-ctl two"><b>行</b><select class="r" aria-label="行"></select><b>列</b><select class="c" aria-label="列"></select><b>値</b><select class="v" aria-label="値"></select><b>集計</b><select class="a" aria-label="集計"></select></div><div class="kt-tblwrap kt-grow out" style="flex:0 1 auto"></div><div class="kt-note nt"></div></div>',
        init:(el) => { $(el, '.r').innerHTML = opts(['店', '商品', '日付']); $(el, '.c').innerHTML = opts(['（なし）', '店', '商品', '日付'], '商品'); $(el, '.v').innerHTML = opts(['売上', '数']); $(el, '.a').innerHTML = opts(['合計', '平均', '件数', '最大']);
          const draw = () => { const r = $(el, '.r').value, c = $(el, '.c').value, v = $(el, '.v').value, a = $(el, '.a').value; const rs = [...new Set(PV.map(x => x[r]))].sort(), cs = c === '（なし）' ? [] : [...new Set(PV.map(x => x[c]))].sort();
            const f = (rows) => { if (!rows.length) return ''; const n = rows.map(x => x[v]), k = { 合計:sumBy(n), 平均:sumBy(n) / n.length, 件数:n.length, 最大:Math.max(...n) }[a]; return (Math.round(k * 10) / 10).toLocaleString(); };
            const body = rs.map(x => [x, ...cs.map(y => f(PV.filter(p => p[r] === x && p[c] === y))), f(PV.filter(p => p[r] === x))]); body.push(['総計', ...cs.map(y => f(PV.filter(p => p[c] === y))), f(PV)]);
            $(el, '.out').innerHTML = tbl([r, ...cs, '総計'], body, { cls:(row, i) => i === body.length - 1 ? 'hl' : '' }); $(el, '.nt').innerHTML = r === c ? '行と列に同じ項目を置くと、斜めにしか数字が入りません。片方を別の項目にします。' : `「<b>${r}</b>」ごと${cs.length ? `×「<b>${c}</b>」ごと` : ''}に、「${v}」の<b>${a}</b>を出しました。空欄は、その組み合わせのデータがないことを表します。`; };
          $$(el, 'select').forEach(s => s.onchange = draw); draw(); },
        desc:'元の表（日付・店・商品・数・単価、8行）から作っています。<b>行・列・値</b>に何を置くかを決めるだけです。Excel は「挿入」、Google は「挿入 → ピボット テーブル」から。',
        prompt:'次の列を持つ表から、【知りたいこと：例 店ごとの月別売上と前月比】を出すピボットテーブルの設定を、「行・列・値・フィルター・集計方法」に分けて教えて。先に直しておくべき元データの問題も指摘して。\n【列の名前と最初の5行】' },
      { name:'横に広い表と、縦に長い表', en:'Wide vs long', h:400, wide:true, tags:['体験','重要'],
        demo:'<div class="kt"><div class="sg"></div><div class="kt-tblwrap out"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const long = []; WIDE.slice(1).forEach(r => WIDE[0].slice(1).forEach((m, j) => long.push([r[0], m, r[j + 1]])));
          const draw = (i) => { $(el, '.out').innerHTML = i ? tbl(['店', '月', '売上'], long) : tbl(WIDE[0], WIDE.slice(1)); verdict($(el, '.nt'), i ? 'ok' : 'warn', i ? '<b>1行に1つの事実</b>。7月が増えても<b>行が増えるだけ</b>。ピボット・フィルター・グラフ・データベースにそのまま使えます。' : '人が見るには分かりやすい形。でも7月が増えると<b>列が増え</b>、式もグラフも直すことになります。「完成した報告書」の形です。'); };
          $(el, '.sg').append(seg(['横に広い（見る用）', '縦に長い（ためる用）'], draw, 0).el); },
        desc:'<b>ためる表は縦に長く、見せる表はピボットで横に広く</b>。横の表を縦に直すには、Excel は Power Query の「列のピボット解除」が便利です。',
        prompt:'次の横に広い表を、「店・月・売上」のような縦に長い形に直したい。Excel なら Power Query の手順、Google スプレッドシートなら式か GAS の例で教えて。\n【表】' },
      { name:'条件付き書式', en:'Conditional formatting', h:410, tags:['体験','定番'],
        demo:'<div class="kt"><div class="sg"></div><div class="ss-ctl"><b>基準</b><input type="range" class="t" min="0" max="50" step="5" value="20" aria-label="基準"></div><pre class="ss-f f"></pre><div class="gr"></div></div>',
        init:(el) => { let m = 0; const R = MSTK; const draw = () => { const t = +$(el, '.t').value; $(el, '.f').textContent = ['セルの値 ＜ ' + t, '=$C2<' + t, '=AND($C2>=' + t + ',$B2="果物")'][m]; const g = $(el, '.gr'); g.innerHTML = ''; grid(g, { cols:3, rows:6, data:cells(R), edit:false, sel:'A1', hl:(k, r, c) => { if (r === 1 || !R[r - 1]) return ''; const v = R[r - 1][2], kind = R[r - 1][1]; if (m === 0) return c === 3 && v < t ? 'lr' : ''; if (m === 1) return v < t ? 'lr' : ''; return v >= t && kind === '果物' ? 'lg' : ''; } }); };
          $(el, '.t').oninput = draw; $(el, '.sg').append(seg(['そのセルだけ', '行全体に色', '2つの条件'], (i) => { m = i; draw(); }, 0).el); },
        desc:'行全体に色を付けるこつは、式の<b>列だけ $ で固定</b>すること（<code>=$C2&lt;20</code>）。範囲の<b>いちばん上の行</b>の番地で書きます。色だけに頼らず、列に「要発注」などの文字も出すと親切です。',
        prompt:'【A2:F200】の範囲で、【F列が「完了」】の行を薄い灰色に、【E列の期限が今日より前で未完了】の行を赤にする、条件付き書式の式と設定の順番を教えて。' },
      { name:'入力のルール（ドロップダウン）', en:'Data validation', h:350, tags:['体験','重要'],
        demo:'<div class="kt"><div class="sg"></div><div class="ss-ctl"><b>店の名前</b><span class="in"></span></div><div class="kt-row"><button type="button" class="kt-btn pri sm ad">追加</button><button type="button" class="kt-btn sm cl">消す</button></div><div class="kt-tblwrap out"></div><div class="kt-note nt"></div></div>',
        init:(el) => { let m = 0, list = []; const draw = () => { const c = new Map(); list.forEach(x => c.set(x, (c.get(x) || 0) + 1)); $(el, '.out').innerHTML = c.size ? tbl(['店', '件数'], [...c].map(([a, b]) => [a.replace(/ /g, '␣').replace(/　/g, '□'), b])) : ''; $(el, '.nt').innerHTML = m ? '選ぶだけなので、表記がそろいます。' : '「東京」「東京店」「東京 」「とうきょう」と入れてみてください。<b>別の店</b>として集計されます。'; };
          $(el, '.ad').onclick = () => { const i = $(el, '.in > *'); if (i.value){ list.push(i.value); if (!m) i.value = ''; draw(); } }; $(el, '.cl').onclick = () => { list = []; draw(); };
          $(el, '.sg').append(seg(['自由に入力', 'リストから選ぶ'], (i) => { m = i; list = i ? [] : ['東京', '東京店', '東京 ', 'トウキョウ']; $(el, '.in').innerHTML = i ? `<select aria-label="店">${opts(['東京', '大阪', '福岡'])}</select>` : '<input aria-label="店">'; draw(); }, 0).el); },
        desc:'「データの入力規則」で、リスト・数の範囲・日付だけ、などに制限できます。<b>あとで掃除するより、入口で防ぐ</b>ほうがずっと楽です。' },
    ], null, true),
    S('集計しやすい表の作り方', [
      T('1行目は列の名前、1つだけ', 'One header row', '見出しを2段にしない。空の列名を作らない。同じ列名を2つ作らない。', null, ['最重要']),
      T('1つのセルに1つの値', 'One value per cell', '「りんご3個、みかん2個」を1セルに入れない。単位（円・個）は列名に書き、セルには数字だけ。', 'この表を、集計しやすい形（1行に1つの事実、1セルに1つの値）に直す案を出して。どの列をどう分けるか、直した後の最初の3行も見せて。\n【表】'),
      T('セルを結合しない', 'No merged cells', '並べ替え・フィルター・ピボットがうまく動かなくなります。見た目をそろえたいだけなら「選択範囲内で中央」。', null, ['よくある失敗']),
      T('途中に空行・小計行を入れない', 'No blank rows', '空行で表が切れたと判断され、小計は二重に数えられます。小計はピボットに任せます。'),
      T('色で意味を表さない', 'Not by color alone', '「黄色は要確認」は集計できず、見分けにくい人もいます。「状態」の列を作ります（<a href="accessibility.html">アクセシビリティ辞典</a>）。'),
      T('入力・計算・見せるを分ける', 'Separate sheets', '「データ」「計算」「報告」のシートに分けると、直す場所が分かりやすくなります。'),
      T('ピボットは更新が必要', 'Refresh', 'Excel のピボットは、元の表を直しても<b>自動では変わらない</b>のが基本です。右クリック →「更新」。範囲が足りているかも確かめます。', null, ['注意']),
      T('グラフを選ぶ', 'Charts', '比べるなら棒、変化なら線、割合は円より横棒が読みやすいことも。詳しくは <a href="dataviz.html">グラフ・データ可視化辞典</a>。'),
    ]),
  ]});

/* ================= 7. エラーと失敗 ================= */
const ER = [
  ['#DIV/0!', cells([['目標', '実績', '達成率'], [100, 80, '=B2/A2'], ['', 50, '=B3/A3']]), 'C3', '=IF(A3=0,"—",B3/A3)', '<b>0 または空のセルで割りました。</b>目標がまだ入っていない行です。<code>IF</code> で「0なら —」にします。'],
  ['#N/A', cells([['コード', '名前', '探す', '結果'], ['A1', '青木', 'A9', '=VLOOKUP(C2,A2:B3,2,FALSE)'], ['A2', '井上']]), 'D2', '=IFNA(VLOOKUP(C2,A2:B3,2,FALSE),"未登録")', '<b>探したものが見つかりません。</b>本当にないのか、空白や数字・文字の違いなのかを先に確かめます。'],
  ['#VALUE!', cells([['数', '単価', '金額'], [3, 100, '=A2*B2'], ['2個', 100, '=A3*B3']]), 'C3', null, '<b>数字でないものを計算しました。</b>「2個」は文字です。セルには <code>2</code> だけを入れ、単位は列名か表示形式（<code>0"個"</code>）で付けます。', { A3:2 }],
  ['#REF!', cells([['商品', '単価', '引いた値'], ['りんご', 150, '=VLOOKUP("りんご",A2:B3,3,FALSE)'], ['みかん', 80]]), 'C2', '=VLOOKUP("りんご",A2:B3,2,FALSE)', '<b>存在しない場所を見ています。</b>2列の表の3列目を指定しました。参照していた行や列を<b>削除した</b>ときにも出ます（すぐ <kbd>Ctrl</kbd>＋<kbd>Z</kbd>）。'],
  ['#NAME?', cells([['数'], [10], [20], ['=SAM(A2:A3)']]), 'A4', '=SUM(A2:A3)', '<b>関数の名前が違います。</b>打ち間違いのほか、その版にない関数、文字を " で囲み忘れたときにも出ます。'],
  ['#NUM!', cells([['開始', '終了', '年数'], ['2026/4/1', '2020/4/1', '=DATEDIF(A2,B2,"Y")']]), 'C2', '=DATEDIF(B2,A2,"Y")', '<b>計算できない数</b>です。開始日と終了日が逆でした。大きすぎる数でも出ます。'],
  ['#SPILL!', cells([['店', '', '一覧'], ['東京', '', '=UNIQUE(A2:A4)'], ['大阪', '', 'メモ'], ['東京']]), 'C2', null, '<b>広がる先がふさがっています。</b>C3 の「メモ」を動かせば直ります。結合したセルがあるときも出ます。', { C3:'' }],
  ['循環', cells([['数'], [10], [20], ['=SUM(A2:A4)']]), 'A4', '=SUM(A2:A3)', '<b>合計が、自分自身を足しています。</b>この見本では <code>#CIRC!</code> と表示していますが、実際は Excel なら警告、Google スプレッドシートなら <code>#REF!</code> です。'],
];
const MSTK = [['品名', '種類', '在庫'], ['りんご', '果物', 40], ['みかん', '果物', 15], ['紙袋', '資材', 8], ['ぶどう', '果物', 25], ['箱', '資材', 30]];
TABS.push({ id:'errors', label:'エラーと失敗', icon:'⚠',
  intro:'<code>#N/A</code> や <code>#REF!</code> は、<b>「ここがおかしい」と教えてくれる親切な表示</b>です。本当にこわいのは、<b>エラーが出ないのに答えがまちがっている</b>こと。両方の見つけ方をまとめました。',
  sections:[
    C('触って理解する', [
      { name:'エラーの意味と直し方', en:'Error explorer', h:430, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="sg"></div><div class="gr"></div><div class="kt-row"><button type="button" class="kt-btn pri sm bfix"></button></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { let k = 0, fixed = false; const draw = () => { const [, d, at, f, n, alt] = ER[k]; const data = Object.assign({}, d); if (fixed){ if (f) data[at] = f; if (alt) Object.entries(alt).forEach(([a, v]) => { if (v === '') delete data[a]; else data[a] = v; }); } const g = $(el, '.gr'); g.innerHTML = ''; grid(g, { cols:4, rows:4, data, sel:at, edit:false, fmt:{} }); $(el, '.bfix').textContent = fixed ? '元に戻す' : '直してみる'; verdict($(el, '.nt'), fixed ? 'ok' : 'bad', n); };
          $(el, '.bfix').onclick = () => { fixed = !fixed; draw(); }; $(el, '.sg').append(seg(ER.map(e => e[0]), (i) => { k = i; fixed = false; draw(); }, 0).el); },
        desc:'選んだセルの式と、式が見ている範囲（色付き）を確かめてから「直してみる」を押してください。<b>いきなり IFERROR で隠さない</b>のが大切です。',
        prompt:'次の式が【#N/A】になります。考えられる原因を可能性の高い順に挙げ、それぞれ「確かめる式」と「直し方」を書いて。IFERROR で隠すだけの解決はしないで。\n【式】【関係するセルの値】【使っているソフトと版】' },
      { name:'数字に見える文字', en:'Numbers stored as text', h:420, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="sg"></div><div class="gr"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const draw = (i) => { const v = i ? 300 : "'300"; const g = $(el, '.gr'); g.innerHTML = ''; const x = grid(g, { cols:3, rows:6, data:cells([['品名', '金額', '数字？'], ['りんご', 100, '=ISNUMBER(B2)'], ['みかん', 200, '=ISNUMBER(B3)'], ['ぶどう', v, '=ISNUMBER(B4)'], ['合計', '=SUM(B2:B4)', ''], ['足し算', '=B2+B3+B4', '']]), sel:'B4', edit:false }); void x;
            verdict($(el, '.nt'), i ? 'ok' : 'bad', i ? '数字に直すと、合計も足し算も 600 になりました。' : 'B4 は<b>文字列の</b> 300。<code>SUM</code> は文字を<b>無視する</b>ので 300、<code>+</code> は数字に直して足すので 600。エラーが出ないのに答えが割れました。'); };
          $(el, '.sg').append(seg(['文字のまま', '数字に直す'], draw, 0).el); },
        desc:'見分け方：<b>左に寄っている</b>（数字は右に寄る）、セルの角に三角の印が付く、<code>ISNUMBER</code> が FALSE。直し方：<code>VALUE</code>、または「数値に変換」。',
        prompt:'A〜F列のうち、数字の列に文字列の数字が混ざっていないかを数える式を、列ごとに書いて。見つかった場合に、元の列を残したまま数字に直す手順も書いて。' },
      { name:'勝手に変わる値', en:'Auto-conversion', h:400, tags:['体験','よくある失敗'],
        demo:'<div class="kt"><div class="sg"></div><div class="ss-kv"><span>入力</span><b class="a"></b><span>表示されるもの</span><b class="b"></b></div><div class="kt-verdict bad nt"></div></div>',
        init:(el) => { const R = [['0120-…の先頭0', '09012345678', '9012345678', '数字とみなされ、<b>先頭の 0 が消えました</b>。電話番号・郵便番号・社員番号は、先に表示形式を「文字列／書式なしテキスト」にします。'], ['1-2', '1-2', '1月2日', '<b>日付とみなされました</b>。番地・型番・サイズなどで起きます。元の「1-2」は残っていません。'], ['16桁の番号', '1234567890123456', '1234567890123450', '数字は<b>15桁まで</b>しか正確に持てません。16桁目は 0 になります。長い番号は文字列で。'], ['3E5', '3E5', '300000', '<b>指数</b>（3×10の5乗）とみなされました。商品コードで起きます。'], ['MARCH1', 'MARCH1', '1-Mar', '遺伝子の名前が日付になる問題で、名前のほうが改められた例もあります。']];
          $(el, '.sg').append(seg(R.map(r => r[0]), (i) => { $(el, '.a').textContent = R[i][1]; $(el, '.b').textContent = R[i][2]; $(el, '.nt').innerHTML = R[i][3]; }, 0).el); },
        desc:'入力や CSV を開いたときの動きの例です（版や設定で変わります）。CSV は<b>ダブルクリックで開かず</b>、「データの取り込み」から列の種類を「文字列」に指定して読み込むと防げます。' },
    ], null, true),
    S('エラーの出ない失敗', [
      T('範囲が足りない', 'Short range', '行を足したのに、合計の範囲が <code>C2:C9</code> のまま。<b>最後の行の次に足した行</b>は含まれないことがあります。', null, ['最重要']),
      T('一部だけ式が違う', 'Hard-coded value', '列の途中の1つだけ、式ではなく数字が直接入っている。<kbd>Ctrl</kbd>＋<kbd>`</kbd>（バッククォート）で式を表示すると見つかります。', 'この列の式の中に、1つだけ違う形の式や、直接入力された数字がないか調べて、番地の一覧にして。\n【式の一覧】'),
      T('見せ方だけ丸めている', 'Display rounding', '表示は「33%」でも中身は 33.333…。報告の数字が足し算と合わなくなります。'),
      T('小数のわずかなずれ', 'Floating point', '小数を2進数で持つため、計算の結果がごくわずかにずれることがあります。<code>=A2=B2</code> が FALSE になるときは <code>ROUND</code> してから比べます。'),
      T('手動計算になっている', 'Manual calculation', '値を変えても計算されない。Excel の「数式 → 計算方法の設定」が手動になっています。<kbd>F9</kbd> で再計算。'),
      T('##### と出る', 'Column too narrow', '列の幅が足りないだけです。幅を広げると見えます（負の日付でも出ます）。', null, ['基本']),
      T('文字化けした CSV', 'Garbled CSV', '文字コードの違い（UTF-8 と Shift_JIS）です。Excel は「データ → テキストまたはCSVから」で文字コードを選びます。Excel 用に書き出すなら「UTF-8（BOM付き）」。'),
      T('非表示の行・列・シート', 'Hidden data', '隠した行も合計に入り、<b>ファイルを渡すと相手も見られます</b>。', null, ['注意']),
    ]),
    { title:'人に渡す前の点検', note:'チェックはこのブラウザにだけ保存されます。', layout:'rows', items:[
      CK('合計を別の方法でも出して一致したか', 'Cross-check', 'ピボットの総計と SUM、件数と COUNTA を比べる。', ['最重要']),
      CK('最後の行まで範囲に入っているか', 'Range to the end', '合計・グラフ・ピボットの範囲を確かめる。'),
      CK('エラーの表示が残っていないか', 'No errors left', 'Excel は「条件を選択してジャンプ → 数式 → エラー値」で探せる。'),
      CK('1件だけ手で計算して確かめたか', 'Spot check', '普通の行、0の行、空の行、いちばん大きい行。'),
      CK('隠したシート・列・コメントに見せてはいけないものがないか', 'Hidden info', '元の個人情報、単価、メモ、変更履歴。', ['最重要']),
      CK('単位・期間・出どころを書いたか', 'Units & source', '「千円」「税込」「2026年4〜6月」「○○システムから出力」。'),
      CK('上書きする前にコピーを取ったか', 'Backup', '「ファイル名_日付」や版の履歴。'),
    ] },
  ]});

/* ================= 8. 自動化 ================= */
const WAYS = [
  { n:'関数・テーブル・ピボットを組む', k:['x', 'g'], j:['same', 'once'], s:'まずはこれ。コードがいらず、だれでも直せる。', w:'元データの形がそろっていることが前提。' },
  { n:'Power Query（データの取得と変換）', k:['x'], j:['same', 'merge'], s:'取り込み・掃除・結合の手順を記録し、次からは「更新」を押すだけ。', w:'複雑な処理は手順が長くなる。Mac 版は使える機能が少なめ。' },
  { n:'マクロの記録・VBA', k:['x'], j:['same', 'merge', 'btn'], s:'Excel の操作をそのまま自動化。デスクトップ版 Excel で動く。', w:'ブラウザ版では動かない。知らない人のマクロ付きファイルは開かない。' },
  { n:'Office スクリプト', k:['x'], j:['same', 'btn', 'mail'], s:'TypeScript で書く新しい自動化。ブラウザ版でも動き、Power Automate とつなげられる。', w:'主に職場・学校向けの Microsoft 365 が必要。管理者の設定による。' },
  { n:'Google Apps Script（GAS）', k:['g'], j:['same', 'merge', 'btn', 'mail', 'form'], s:'JavaScript で、シート・Gmail・カレンダー・フォームをつなぐ。時刻や送信をきっかけに動かせる。', w:'実行時間やメール数に上限がある。' },
  { n:'ノーコードの自動化（Power Automate・Zapier・Make など）', k:['x', 'g'], j:['mail', 'form'], s:'「行が増えたら通知」などを、画面の操作だけで作れる。', w:'回数による料金や上限を確かめる。' },
  { n:'Python（pandas・openpyxl）', k:['x', 'g'], j:['merge', 'once'], s:'大きなデータ、たくさんのファイルの処理に強い。', w:'動かす環境の準備が必要。元のファイルは必ずコピーしてから。' },
  { n:'AIチャットにファイルを渡して、一度だけ処理してもらう', k:['x', 'g'], j:['once', 'merge'], s:'急ぎの1回なら早い。使ったコードも見せてもらう。', w:'社外秘・個人情報は渡さない。件数と合計を必ず確かめる。' },
];
const PQ = [['元の表', ['日付', '店', '売上', 'メモ'], [['2026/4/1', ' 東京', '1,200', ''], ['', '', '', ''], ['2026/4/2', '大阪 ', '800', '返品あり'], ['合計', '', '2,000', '']]], ['空の行を消す', ['日付', '店', '売上', 'メモ'], [['2026/4/1', ' 東京', '1,200', ''], ['2026/4/2', '大阪 ', '800', '返品あり'], ['合計', '', '2,000', '']]], ['合計の行を除く', ['日付', '店', '売上', 'メモ'], [['2026/4/1', ' 東京', '1,200', ''], ['2026/4/2', '大阪 ', '800', '返品あり']]], ['店の前後の空白を取る', ['日付', '店', '売上', 'メモ'], [['2026/4/1', '東京', '1,200', ''], ['2026/4/2', '大阪', '800', '返品あり']]], ['列の型を決める（日付・文字・数字）', ['日付', '店', '売上', 'メモ'], [['2026-04-01', '東京', 1200, ''], ['2026-04-02', '大阪', 800, '返品あり']]], ['いらない列を消す', ['日付', '店', '売上'], [['2026-04-01', '東京', 1200], ['2026-04-02', '大阪', 800]]]];
TABS.push({ id:'auto', label:'自動化', icon:'⟳',
  intro:'毎月くり返す作業は自動化の候補です。ただし<b>方法は1つではありません</b>。関数だけで済むこともあれば、Power Query、VBA、GAS、ノーコードの道もあります。自分の環境と目的から選んでください。GAS の詳しい見本は <a href="automation.html">自動化・Bot辞典</a> にあります。',
  sections:[
    C('触って理解する', [
      { name:'自分に合う方法を選ぶ', en:'Choose your path', h:520, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="ss-ctl two"><b>使うもの</b><select class="k" aria-label="使うもの"><option value="x">Excel</option><option value="g">Google スプレッドシート</option></select><b>やりたいこと</b><select class="j" aria-label="やりたいこと"><option value="same">毎月、同じ形に整える</option><option value="merge">複数のファイルをまとめる</option><option value="btn">ボタン1つで処理する</option><option value="mail">決まった時刻・条件で知らせる</option><option value="form">フォームの回答を処理する</option><option value="once">今回だけ、急いで処理する</option></select></div><div class="ss-cards kt-grow out"></div></div>',
        init:(el) => { const draw = () => { const k = $(el, '.k').value, j = $(el, '.j').value; const ok = (w) => w.k.includes(k) && w.j.includes(j); const a = WAYS.filter(ok), b = WAYS.filter(w => !ok(w)); $(el, '.out').innerHTML = `<div class="kt-lbl">合いそうな道（${a.length}）— 上からコードの少ない順</div>` + a.map(w => `<div class="ss-card"><h5>${w.n}</h5>${w.s}<br><small>注意：${w.w}</small></div>`).join('') + `<div class="kt-lbl">ほかの道（状況によっては選べます）</div>` + b.map(w => `<div class="ss-card off"><h5>${w.n}</h5>${w.s}</div>`).join(''); $(el, '.out').scrollTop = 0; };
          $$(el, 'select').forEach(s => s.onchange = draw); draw(); },
        desc:'目安は<b>「いちばん簡単で、後の人も直せる方法」から</b>。作る時間と、節約できる時間（1回の時間 × 回数）も比べます。',
        prompt:'次のくり返し作業を自動化したい。①関数・ピボットだけ、②Power Query または GAS、③コード（VBA・Python）の3つの道で、できること・手間・後で直しやすさを比べて、私の場合のおすすめと理由を教えて。\n【作業の手順】【頻度と1回の時間】【使えるソフト】【直す人のスキル】' },
      { name:'Power Query の手順を1つずつ', en:'Power Query steps', h:400, tags:['体験','Excel'],
        demo:'<div class="kt"><div class="kt-row"><button type="button" class="kt-btn sm pv">◀ 戻る</button><button type="button" class="kt-btn pri sm nx">次の手順 ▶</button><span class="kt-lbl pg"></span></div><pre class="ss-f f"></pre><div class="kt-tblwrap out"></div><div class="kt-note">手順は記録されるので、来月は<b>元のファイルを差し替えて「更新」</b>を押すだけです。</div></div>',
        init:(el) => { let i = 0; const draw = () => { $(el, '.f').textContent = PQ.slice(0, i + 1).map((p, k) => `${k === i ? '▶' : '✓'} ${p[0]}`).join('\n'); $(el, '.out').innerHTML = tbl(PQ[i][1], PQ[i][2].map(r => r.map(x => typeof x === 'string' ? x.replace(/ /g, '␣') : x))); $(el, '.pg').textContent = `${i + 1} / ${PQ.length}`; $(el, '.pv').disabled = i === 0; $(el, '.nx').disabled = i === PQ.length - 1; }; $(el, '.nx').onclick = () => { i = Math.min(PQ.length - 1, i + 1); draw(); }; $(el, '.pv').onclick = () => { i = Math.max(0, i - 1); draw(); }; draw(); },
        desc:'Excel の「データ → データの取得」から。元のファイルは<b>書き換えられません</b>。フォルダの中の全ファイルを縦につなぐのも得意です。',
        prompt:'毎月届く【店舗別の売上CSV】を、Power Query で1つの表にまとめる手順を、画面の操作の順番で教えて。途中で確認すべき件数と、列の名前が変わったときの対処も書いて。' },
      { name:'GAS が遅い原因：1セルずつの読み書き', en:'Batch read & write', h:400, tags:['体験','Google'],
        demo:'<div class="kt"><div class="ss-ctl"><b>行の数</b><input type="range" class="n" min="100" max="2000" step="100" value="500" aria-label="行の数"></div><div class="kt-note nn"></div><div class="kt-lbl">1セルずつ（getValue / setValue）</div><div class="ss-bar a"></div><b class="at kt-mono"></b><div class="kt-lbl">まとめて（getValues / setValues）</div><div class="ss-bar b" style="background:var(--ok)"></div><b class="bt kt-mono"></b></div>',
        init:(el) => { const draw = () => { const n = +$(el, '.n').value; $(el, '.nn').innerHTML = `<b>${n}</b> 行を読んで、2倍にして隣の列に書く場合の、シートへの命令の回数です。`; $(el, '.a').style.width = Math.max(2, n / 2000 * 100) + '%'; $(el, '.b').style.width = '2px'; $(el, '.at').textContent = `${(n * 2).toLocaleString()} 回（読む ${n}＋書く ${n}）`; $(el, '.bt').textContent = '2 回（まとめて読む 1＋まとめて書く 1）'; }; $(el, '.n').oninput = draw; draw(); },
        desc:'シートへの命令は1回ずつ時間がかかるので、<b>まとめて読み、配列で計算し、まとめて書く</b>のが基本です。1回の実行は6分までなので、遅いと途中で止まります。',
        code:'function doubleValues() {\n  const sheet = SpreadsheetApp.getActive().getSheetByName("データ");\n  const last = sheet.getLastRow();\n  if (last < 2) return;                          // データがないとき\n  const values = sheet.getRange(2, 1, last - 1, 1).getValues();  // まとめて読む\n  const result = values.map(([v]) => [typeof v === "number" ? v * 2 : ""]);\n  sheet.getRange(2, 2, result.length, 1).setValues(result);       // まとめて書く\n}', codeLabel:'GAS',
        prompt:'この GAS を、getValues と setValues でまとめて読み書きする形に直して。結果が変わらないこと、空のデータでも止まらないことを確かめて。6分を超えそうな場合の分割のしかたも教えて。\n【コード】' },
    ], null, true),
    { title:'GAS の上限', note:'Google の公式ページで確認（2026年12月）。予告なく変わることがあります。',
      table:{ head:['項目', '無料の Google アカウント', 'Google Workspace'], rows:[['1回の実行時間', '6分', '6分'], ['自作の関数（セルから呼ぶ）', '30秒', '30秒'], ['メールの宛先の数（1日）', '100', '1,500'], ['トリガーの合計実行時間（1日）', '90分', '6時間'], ['トリガーの数', '1つのスクリプト・1ユーザーにつき 20', '同じ']] } },
    S('自動化の注意', [
      T('最初はコピーで試す', 'Test on a copy', '自動処理は<b>元に戻せない</b>ことがあります。ファイルをコピーし、10行くらいで試してから本番へ。', 'このマクロ（またはスクリプト）が、どのセル・シート・ファイルを書き換え、何を削除・送信するかを、実行する前に一覧にして。元に戻せない操作には印を付けて。\n【コード】', ['最重要']),
      T('本当に送る前に下書きで', 'Draft first', 'メールの自動送信は、まず<b>自分あて</b>か<b>下書き作成</b>で。宛先の列がずれると事故になります。', null, ['最重要']),
      T('2回動いても大丈夫に', 'Idempotent', '「処理済み」の列に日時を書き、次は飛ばす。二重送信・二重登録を防げます。', 'このスクリプトを、途中で止まって再実行しても二重に処理しないように、「処理済み」の列を使う形に直して。'),
      T('列は番号でなく名前で探す', 'Find columns by name', '列を1つ挿入しただけで壊れるのを防げます。見出し行から位置を調べてから使います。'),
      T('マクロ付きファイルの危険', 'Macro malware', '知らない人から届いた <code>.xlsm</code> の「コンテンツの有効化」を押さない。マクロはパソコンの中のことが何でもできます。', null, ['注意']),
      T('鍵をコードに書かない', 'Secrets', 'APIキーは、GAS なら「スクリプト プロパティ」に。シートのセルに書くと、共有した全員に見えます（<a href="security.html">セキュリティ辞典</a>）。', null, ['注意']),
      T('Excel で Python', 'Python in Excel', '対象の Microsoft 365 では、セルに <code>=PY(</code> と書いて Python を使えます。計算はクラウドで行われます。会社の決まりと、使えるプランを確かめてから。'),
    ]),
  ]});

/* ================= 9. AIと共有 ================= */
const QZ = [
  ['「東京」の売上だけ合計したい（データは 2〜50行目）', ['=SUMIFS(C2:C50,A2:A50,"東京")', '=SUMIFS(A2:A50,C2:C50,"東京")', '=SUMIFS(C2:C40,A2:A50,"東京")'], 0, '2つ目は「合計する列」と「条件の列」が逆（0 になる）。3つ目は範囲の長さが違う（<code>#VALUE!</code>）。'],
  ['単価（B列）に、E1 の税率を掛けて下にコピーしたい', ['=B2*E1', '=B2*(1+$E$1)', '=B2*$E$1'], 2, '1つ目はコピーすると E2, E3…にずれる。2つ目は「税込の金額」で、聞いていること（税額）と違う。<b>式が正しくても、意味が違う</b>ことがあります。'],
  ['コードから商品名を引きたい', ['=VLOOKUP(A2,商品!A:B,2)', '=VLOOKUP(A2,商品!A:B,2,FALSE)', '=VLOOKUP(A2,商品!B:C,1,FALSE)'], 1, '1つ目は完全一致の指定がなく、違う答えが出ることがある。3つ目は探す列（コード）が範囲に入っていない。'],
];
TABS.push({ id:'ai', label:'AIと使う・共有', icon:'✧',
  intro:'式づくりはAIの得意分野です。ただし<b>AIは表そのものを見ていない</b>ことが多いので、列の名前・例・使っているソフトを伝えるほど当たります。最後に、AIの答えの確かめ方と、安全な共有のしかたもまとめます。',
  sections:[
    C('触って理解する', [
      { name:'式の依頼文を組み立てる', en:'Formula request builder', h:500, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="ss-split"><div><div class="ss-ctl"><b>ソフト</b><select class="a"></select><b>列と例</b><input class="c" value="A:日付 B:店 C:商品 D:金額（2行目：2026/4/1, 東京, りんご, 1500）"><b>やりたいこと</b><input class="g" value="店ごとの4月の金額の合計"><b>置く場所</b><input class="p" value="H2。店の名前は G2 から下に書いてある"></div><div class="ss-chk ck"></div></div><div><textarea class="ss-out" readonly aria-label="依頼文"></textarea><div class="kt-row"><button type="button" class="kt-btn pri sm cp">依頼文をコピー</button></div></div></div></div>',
        init:(el) => { $(el, '.a').innerHTML = opts(['Google スプレッドシート', 'Excel（Microsoft 365）', 'Excel 2021', 'Excel 2019 以前']); $$(el, '.ss-ctl select, .ss-ctl input').forEach((x, i) => x.setAttribute('aria-label', ['ソフト', '列と例', 'やりたいこと', '置く場所'][i]));
          const K = [['下にコピーしてもずれないように', '下の行にコピーしてもずれないように $ を付けてください。'], ['見つからない・空のとき', '該当がないときは 0（または空欄）にしてください。'], ['行が増える', 'データの行は今後増えます。増えても直さなくてよい形にしてください。'], ['1つずつ説明', '式を部分ごとに分けて、それぞれ何をしているか説明してください。'], ['確かめ方', '正しいかを手で確かめるための例を2つ（普通の場合と、0件の場合）付けてください。']];
          $(el, '.ck').innerHTML = K.map((k, i) => `<label><input type="checkbox" data-i="${i}" ${i !== 2 ? 'checked' : ''}>${k[0]}</label>`).join('');
          const draw = () => { $(el, '.ss-out').value = [`${$(el, '.a').value} で使う式を作ってください。この版で使える関数だけを使ってください。`, '', `【列と例】${$(el, '.c').value}`, `【やりたいこと】${$(el, '.g').value}`, `【式を置く場所】${$(el, '.p').value}`, '', ...K.filter((_, i) => $(el, `[data-i="${i}"]`).checked).map(k => '・' + k[1]), '・分からない点は推測せず、先に質問してください。'].join('\n'); };
          $$(el, 'input, select').forEach(x => x.oninput = draw); $(el, '.cp').onclick = () => VD.copyText($(el, '.ss-out').value); draw(); },
        desc:'とくに効くのは<b>「ソフトと版」「列の名前と実際の例」「置く場所」</b>の3つです。個人名や金額は、架空のものに置き換えてから渡します。',
        prompt:'Google スプレッドシートで使う式を作ってください。A:日付 B:店 C:金額（例：2026/4/1, 東京, 1500）。H1 に書いた月（2026/4/1）の、G2 の店の合計を H2 に出したい。下にコピーしてもずれないようにして、式の説明と確かめ方も付けてください。' },
      { name:'AIの式を見抜く', en:'Spot the bug', h:400, tags:['体験','練習'],
        demo:'<div class="kt"><div class="sg"></div><div class="kt-lbl q"></div><div class="ss-qz"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { $(el, '.sg').append(seg(['1問目', '2問目', '3問目'], (i) => { const [q, a, k, n] = QZ[i]; $(el, '.q').textContent = '正しい式はどれ？　' + q; const z = $(el, '.ss-qz'); z.innerHTML = a.map(x => `<button type="button">${esc(x)}</button>`).join(''); verdict($(el, '.nt'), '', '選んでください。'); $$(z, 'button').forEach((b, j) => b.onclick = () => { $$(z, 'button').forEach((c, m) => { c.className = m === k ? 'ok' : m === j ? 'ng' : ''; }); verdict($(el, '.nt'), j === k ? 'ok' : 'bad', (j === k ? '正解です。' : '惜しい。') + n); }); }, 0).el); },
        desc:'見る順番は、①<b>範囲</b>（行の数・列の位置）、②<b>$</b>、③<b>完全一致</b>、④<b>聞いたことと意味が合っているか</b>。' },
    ], null, true),
    { title:'表計算に入っているAI（2026年12月の時点）', note:'公式ページで確認した内容です。プラン・管理者の設定・言語で変わります。',
      table:{ head:['機能', 'できること', '注意'], rows:[
        ['Excel の Copilot（画面のパネル）', '言葉で、式・グラフ・要約・整形を頼む', '対象のプランが必要。出てきた式と結果を確かめる'],
        ['Excel の <code>COPILOT</code> 関数', '（<b>2026年9月14日に終了</b>）', '保存済みの結果は残るが、再計算すると <code>#NAME?</code> になる。今後は Copilot のパネルを使う'],
        ['Google の <code>AI</code> 関数（<code>=AI("指示",範囲)</code>）', 'セルごとに、分類・要約・下書き', '対象の Workspace／Google AI プランが必要。文字だけを返す。シート全体は見えないので範囲を渡す。一度に作れるのは選んだ最初の350セルまで。ほかの関数の中には入れられない'],
        ['Google スプレッドシートの Gemini（パネル）', '言葉で、表や式を作る・直す', '対象のプランが必要。出てきたものを確かめる'],
        ['AIチャットにファイルを渡す', '分析・整形・グラフ', '渡してよい情報か先に確かめる。使ったコードと件数を見せてもらう'],
      ] } },
    S('AIに頼むときのこつ', [
      T('計算はAIにさせず、式にさせる', 'Formula, not mental math', 'AIの文章の中の合計は間違うことがあります。<b>式をもらって、表計算に計算させる</b>。', 'この表の集計は、あなたが計算せず、私が貼り付けて使える式を書いて。式の答えを確かめる方法も1つ付けて。', ['最重要']),
      T('AI関数の結果は値で固める', 'Freeze AI results', 'AIの関数は、作り直すと答えが変わることがあります。確かめた後に「値だけ貼り付け」で固定し、いつの結果か書いておきます。'),
      T('分類は選択肢を決めて渡す', 'Fixed labels', '「『要望・不具合・質問・その他』のどれか1つだけで答えて」のように。自由に書かせると表記がゆれます。', '各行の問い合わせを「要望・不具合・質問・その他」のどれか1つに分類して。判断に迷うものは「その他」とし、理由を短く書いて。一覧の言葉以外は使わないで。'),
      T('式の説明を頼む', 'Explain a formula', '引き継いだ長い式は、<b>内側から順に</b>説明してもらうと読めるようになります。', '次の式を、内側から順に、1つずつ「何を受け取り、何を返すか」で説明して。見つかった危うい点（範囲の不足、エラーを隠している所）も指摘して。\n【式】'),
      T('版の違いを言う', 'Say your version', '古い Excel に <code>XLOOKUP</code> や <code>FILTER</code> を貼ると <code>#NAME?</code> になります。', null, ['よくある失敗']),
      T('Excel と Google の言いかえ', 'Translate', '<code>QUERY</code> → ピボットや GROUPBY、<code>TEXTSPLIT</code> → <code>SPLIT</code>、VBA → GAS。', '次の Excel の式（または VBA）を、Google スプレッドシートの式（または GAS）に書き換えて。完全に同じにできない所は、違いを書いて。\n【式またはコード】'),
    ]),
    S('安全に共有する', [
      T('「リンクを知っている全員」にしない', 'Link sharing', 'URL が広まると、だれでも見られます。相手を指定し、<b>閲覧だけ</b>から始めます。', null, ['最重要']),
      T('シートの保護は「鍵」ではない', 'Protection is not security', 'シートの保護や非表示は<b>うっかり書き換えを防ぐ</b>ためのもの。見せたくない情報は、別のファイルに分けます。', null, ['最重要']),
      T('開くのにパスワードを付ける', 'Encrypt', 'Excel は「ファイル → 情報 → ブックの保護 → パスワードを使用して暗号化」。忘れると開けなくなります。'),
      T('CSV インジェクション', 'Formula injection', '外から届いたデータが <code>=</code>・<code>+</code>・<code>-</code>・<code>@</code> で始まると、開いたときに<b>式として動く</b>ことがあります。CSV を作る側は、先頭に <code>\'</code> を付けるなどして防ぎます。', 'ユーザーの入力を CSV に書き出す処理で、= + - @ などで始まる値が式として動かないように直して。電話番号や負の数の扱いも説明して。', ['注意']),
      T('版の履歴', 'Version history', 'Google は「ファイル → 変更履歴」、Excel（OneDrive 上）は「バージョン履歴」。大きな変更の前に名前を付けておきます。'),
      T('個人情報の列を先に消す', 'Strip personal data', '渡す相手に必要な列だけの表を作り、<b>値だけ貼り付け</b>で別ファイルへ。ピボットには元データが残っていることがあります。', null, ['注意']),
    ]),
  ]});
})();
