/* spreadsheet — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT, { grid, cells } = SSH, { Sheet, shift, addr } = SSE;
const D = '2026年12月29日', by = (...source) => ({ source, checked:D });
const GO = (id, t) => [`Google ドキュメント エディタ ヘルプ（${t}）`, `https://support.google.com/docs/answer/${id}?hl=ja`], MS = (p, t) => [`Microsoft サポート（${t}）`, `https://support.microsoft.com/en-us/excel/functions/${p}-function`];
const I = (name, en, desc, prompt, more) => Object.assign({ name, en, desc, prompt }, more || {});
const CSS = `<style>
.nx-spreadsheet-w .kt-btn, .nx-spreadsheet-w .kt-seg button, .nx-spreadsheet-w .ss-ctl :is(select, input):not(#_){ min-height:44px; font-size:13px; }
.nx-spreadsheet-w .kt-btn, .nx-spreadsheet-w .kt-seg button{ padding:6px 14px; }
.nx-spreadsheet-w :is(select, input, button):focus-visible{ outline:2px solid var(--focus); outline-offset:2px; }
.nx-spreadsheet-w .ss-ctl label{ display:contents; }
.nx-spreadsheet-two{ display:flex; flex-wrap:wrap; gap:12px 20px; align-items:flex-start; }
.nx-spreadsheet-two > div{ min-width:0; max-width:100%; }
.nx-spreadsheet-ar{ align-self:center; font:700 18px/1 var(--mono); color:var(--stage-ink); }
@media (max-width:640px){ .nx-spreadsheet-w .ss-kv:not(.kv){ grid-template-columns:minmax(0, 1fr); } .nx-spreadsheet-w .ss-kv:not(.kv) > b{ padding-top:0; border-top:0; } }
</style>`;
const box = (el, html) => { el.innerHTML = `<div class="kt nx-spreadsheet-w">${html}</div>${CSS}`; };
const say = (v, k, h) => { v.className = 'kt-verdict nt' + (k ? ' ' + k : ''); v.innerHTML = h; };
// 小さな表（見るだけ）
const sheet = (rows, cls = () => '', head = true) => `<div class="ss-w"><table class="ss-t"><thead><tr><th></th>${rows[0].map((_, c) => `<th>${String.fromCharCode(65 + c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr><th>${i + 1}</th>${r.map((v, c) => `<td class="${head && i === 0 ? 'h' : ''} ${typeof v === 'number' ? 'n' : ''} ${/^#(N\/A|REF!|VALUE!)$/.test(v) ? 'e' : ''} ${cls(i, c, v) || ''}">${esc(v ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

/* ================= 表を引く：そろえる・くらべる ================= */
NX.add('lookup', { before:'関連する技', title:'引いた表で、そろえる・くらべる', layout:'cards lg', note:'本当に計算する表です。青い所や式を書き換えて、確かめられます。', items:[
  I('表記のゆれを、直し表でそろえる', 'Normalize names with a mapping table',
    '同じ会社が「(株)」「㈱」「株式会社」とばらばらだと、集計が分かれます。<b>「ゆれた形 → 正しい形」の表</b>を作り、引いて直します。見つからない時は元の名前を返すので、<b>新しいゆれは、そのまま目に付きます</b>。D列とE列に行を足すと、直せる形が増えます。',
    'A列の取引先の名前に、表記のゆれがある。D列に「ゆれた形」、E列に「正しい形」の直し表を作って。B列には、D列にあれば E列を、無ければ元の名前を返す式を1つ書いて（Google スプレッドシート）。直し表に無い名前の一覧と件数を出す式も付けて。会社を勝手に同じと決めないで、迷う物は聞いて。',
    Object.assign({ h:430, tags:['体験'], hint:'A5 を「みどり(株)」に変えてみる', init:(el) => { box(el, '<div class="gr"></div><div class="kt-verdict nt"></div>'); const V = $(el, '.nt');
      const f = (sh) => { const n = [2, 3, 4, 5].filter((r) => sh.val('B' + r) != null).map((r) => sh.val('B' + r)), k = new Set(n).size; say(V, k === 1 ? 'ok' : 'warn', `B列は <b>${k}種類</b>です。${k === 1 ? '4行とも、同じ会社として数えられます。' : '直し表に無い形が残っています。D列とE列に足してください。'}`); };
      const g = grid($(el, '.gr'), { cols:5, rows:6, sel:'B2', w:{ A:110, B:110, D:110, E:110 }, onChange:f, data:cells([['入力された名前', 'そろえた名前', '', 'ゆれた形', '正しい形'], ['みどり(株)', '=XLOOKUP(A2,D$2:D$6,E$2:E$6,A2)', '', 'みどり(株)', '株式会社みどり'], ['株式会社みどり', '=XLOOKUP(A3,D$2:D$6,E$2:E$6,A3)', '', '㈱みどり', '株式会社みどり'], ['㈱みどり', '=XLOOKUP(A4,D$2:D$6,E$2:E$6,A4)'], ['みどり株式会社', '=XLOOKUP(A5,D$2:D$6,E$2:E$6,A5)']]) }); f(g.sh); } }, by(MS('xlookup', 'XLOOKUP')))),
  I('先月とくらべる（0の時も、エラーにしない）', 'Month-over-month change',
    '増えた割合は <b>今月 ÷ 先月 − 1</b> です。先月が0だと、0で割るので <code>#DIV/0!</code> になります。<b>0の時だけ「—」を出す</b>と、本当のまちがいは隠れません。<code>IFERROR</code> で全部を包むと、番地の打ちまちがいも見えなくなります。',
    '商品ごとの先月と今月の売上から、増減の金額と割合（%・小数1けた）を出す式を書いて。先月が0の時は割合を「—」、先月が空の時は「新しい商品」にして。IFERROR は使わないで。先月0・今月0・両方空の3つの行で、答えを確かめて。',
    { h:430, tags:['体験'], hint:'B4 を 100 に変えてみる', init:(el) => { box(el, '<div class="gr"></div><div class="kt-verdict nt"></div>'); const V = $(el, '.nt');
      const f = (sh) => { const e = [2, 3, 4, 5].filter((r) => SSE.isE(sh.val('E' + r))).length; say(V, e ? 'bad' : 'ok', e ? `E列（守りなし）に、エラーが <b>${e}つ</b>あります。D列は、同じ行を「—」にしています。` : '先月が0の行が無くなったので、E列のエラーも消えました。'); };
      const g = grid($(el, '.gr'), { cols:5, rows:5, sel:'D4', fmt:{ B:'#,##0', C:'#,##0', D:'0.0%', E:'0.0%' }, onChange:f, data:cells([['商品', '先月', '今月', '割合（守りあり）', '割合（守りなし）'], ...[['お茶', 1200, 1500], ['コーヒー', 3000, 2700], ['新しい紅茶', 0, 800], ['お菓子', 500, 500]].map((r, i) => [...r, `=IF(B${i + 2}=0,"—",C${i + 2}/B${i + 2}-1)`, `=C${i + 2}/B${i + 2}-1`])]) }); f(g.sh); } }),
] });
NX.into('lookup', '関連する技', [
  I('最後に出てくる物を引く', 'XLOOKUP from last to first', '表引きは、上から探して初めの1件を返します。<b>いちばん新しい記録</b>がほしい時は、<code>XLOOKUP</code> の6つ目を <code>-1</code> にして、下から探します。日付の順に並んでいる事が前提です。並んでいない表では、先に並べ替えます。',
    '点検の記録（A列：日付、B列：機械の番号、C列：結果）から、機械ごとの最新の結果を引く式を書いて。XLOOKUP の探す向きを「後ろから」にして。日付が順に並んでいない時に気づけるように、並びを確かめる式も1つ付けて。', Object.assign({ code:'=XLOOKUP(E2, B2:B100, C2:C100, "記録なし", 0, -1)', codeLabel:'式' }, by(MS('xlookup', 'XLOOKUP')))),
  I('番地を文字で作る式は、こわれやすい', 'INDIRECT', '<code>=INDIRECT("B"&A5)</code> のように、<b>番地を文字でつないで</b>見に行く関数です。シートの名前を切り替える時に便利です。ただし、列を足しても<b>文字の中の番地は直りません</b>。どこを見ているかも追いにくくなります。まず、表を1つにまとめて FILTER で引けないかを考えます。',
    'このファイルの INDIRECT を全部探して、何を見ているかを表にして。月ごとのシートを切り替えるために使っている所は、月の列を足した1枚の表にまとめて、FILTER か QUERY に直す案を出して。直す前と後の答えが同じか、3か月分でくらべて。', by(MS('indirect', 'INDIRECT'))),
]);
NX.into('grid', '参照の書き方', [
  I('IMPORTRANGE の #REF! は、許可を待っている', 'IMPORTRANGE access', '別のファイルを初めて読む時は、<b>つなぐ許可</b>が要ります。<code>#REF!</code> のマスを選ぶと「アクセスを許可」が出ます。許可すると、<b>読む側のファイルを編集できる人は全員、元のファイルのどこでも読めます</b>。見せたくない列があるファイルとは、つなぎません。',
    '売上のファイルから、店と合計だけを別のファイルに出したい。元の側に「渡す用」の別ファイルを作り、そこに必要な列だけを出してから、IMPORTRANGE でつなぐ形にして。だれがどのファイルを見られるようになるかを、表にして教えて。', by(GO(3093340, 'IMPORTRANGE'))),
]);

/* ================= 文字と日付：取り出す・時間の計算 ================= */
const RX = [['はじめの数字', '[0-9]+'], ['注文番号', '[A-Z]-[0-9]+'], ['日付', '[0-9]{4}/[0-9]{1,2}/[0-9]{1,2}'], ['金額（かっこ付き）', '([0-9,]+)円']];
const mins = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s); return m ? +m[1] * 60 + +m[2] : null; }, hm = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
NX.add('text', { before:'文字の関数', title:'取り出す・時間を計算する', layout:'cards lg', note:'AIに頼む事が多く、ソフトのちがいで答えが変わりやすい所です。', items:[
  I('文の中から、形で取り出す（正規表現）', 'REGEXEXTRACT playground',
    '「数字が続く所」「A-と数字」のように、<b>文字の並び方</b>で取り出します。<code>( )</code> を使うと差が出ます。<b>Google は ( ) の中だけ</b>、<b>Excel は当てはまった全体</b>を返します。Excel で中だけがほしい時は、3つ目に <code>2</code> を付けます。Excel は Microsoft 365 で使えます。',
    'A列の文から、注文番号（英大文字1つ・ハイフン・数字4けた）を取り出す式を書いて（Google スプレッドシート）。番号が無い行は空にして。番号が2つある行は、先頭だけを取り、別の列に「2つあり」と出して。当てはまる例を3つ、当てはまらない例を3つ作って、答えを表で見せて。',
    Object.assign({ h:430, tags:['体験'], init:(el) => { box(el, `<div class="ss-ctl"><label><b>文</b><input class="t" value="注文 A-1024：3個で 2,400円（2026/12/29）"></label><label><b>パターン</b><input class="p" spellcheck="false" style="font-family:var(--mono)"></label></div><div class="sg"></div><div class="ss-kv"></div><div class="kt-verdict nt" role="status"></div>`);
      const run = () => { const t = $(el, '.t').value, p = $(el, '.p').value, k = $(el, '.ss-kv'), v = $(el, '.nt'); let m; try{ m = p ? new RegExp(p).exec(t) : null; }catch(e){ k.innerHTML = ''; return say(v, 'bad', 'パターンの形が正しくありません。かっこの閉じ忘れなどを見てください。'); }
        const g = m ? (m.length > 1 ? m.slice(1).map((x) => x ?? '').join(' ｜ ') : m[0]) : '#N/A', x = m ? m[0] : '#N/A'; k.innerHTML = `<code>${esc(`Google：=REGEXEXTRACT(A2,"${p}")`)}</code><b>${esc(g)}</b><code>${esc(`Excel：=REGEXEXTRACT(A2,"${p}")`)}</code><b>${esc(x)}</b>`;
        say(v, !m ? 'bad' : g === x ? 'ok' : 'warn', !m ? '当てはまる所がありません。' : g === x ? 'どちらも同じ答えです。取り出した物は<b>文字</b>なので、計算する時は <code>VALUE</code> で数字に直します。' : '答えがちがいます。Excel で同じにするには <code>=REGEXEXTRACT(A2,"…",2)</code> と書きます。'); };
      $$(el, 'input').forEach((x) => { x.oninput = run; }); $(el, '.sg').append(seg(RX.map((r) => r[0]), (i) => { $(el, '.p').value = RX[i][1]; run(); }).el); } }, by(GO(3098244, 'REGEXEXTRACT'), MS('regexextract', 'REGEXEXTRACT')))),
  I('働いた時間と、時給を計算する', 'Hours × hourly wage',
    '表計算の時間は<b>1日が1</b>なので、7時間30分は 0.3125 です。そのまま時給を掛けると、とても小さい金額になります。<b>24を掛けて「時間」に直して</b>から時給を掛けます。夜をまたぐ日は、引き算が負になるので <code>MOD(…,1)</code> で直します。深夜や残業の割増は、入っていません。',
    '勤務表を作って。A列：日付、B列：始まり、C列：終わり、D列：休けい（0:45 の形）。E列に働いた時間、F列に時給1,200円の金額を出す式を書いて。22:00〜5:00 のように夜をまたぐ日も正しくして。1か月の合計は24時間を超えても 162:30 のように見える表示形式にして。割増の計算は、まだ入れないで。',
    { h:460, tags:['体験', '計算'], init:(el) => { box(el, '<div class="ss-ctl two"><label><b>始まり</b><input class="a" type="time" value="22:00"></label><label><b>終わり</b><input class="b" type="time" value="05:30"></label><label><b>休けい（分）</b><input class="c" type="number" inputmode="numeric" min="0" max="300" value="45"></label><label><b>時給（円）</b><input class="d" type="number" inputmode="numeric" min="0" max="20000" value="1200"></label></div><div class="ss-kv"></div><div class="kt-verdict nt" role="status"></div>');
      const run = () => { const a = mins($(el, '.a').value), b = mins($(el, '.b').value), c = +$(el, '.c').value, w = +$(el, '.d').value, v = $(el, '.nt'), k = $(el, '.ss-kv'); if (a == null || b == null || !(c >= 0) || !(w >= 0)){ k.innerHTML = ''; return say(v, 'bad', '時刻と数字を入れてください。'); }
        const n = ((b - a) % 1440 + 1440) % 1440 - c; if (n < 0){ k.innerHTML = ''; return say(v, 'bad', '休けいが、働いた時間より長くなっています。'); }
        k.innerHTML = [['=B2-A2', b - a < 0 ? '######（負の時間）' : hm(b - a)], ['=MOD(B2-A2,1)-C2', hm(n)], ['=D2*1200 のように、そのまま', `${(Math.round(n / 1440 * w * 100) / 100).toLocaleString('ja-JP')}円`], ['=ROUND(D2*24*時給,0)', `${Math.round(n / 60 * w).toLocaleString('ja-JP')}円`]].map(([x, y]) => `<code>${esc(x)}</code><b>${esc(y)}</b>`).join('');
        say(v, 'ok', `働いた時間は <b>${hm(n)}（${Math.round(n / 60 * 100) / 100}時間）</b>です。表計算の中の値は ${Math.round(n / 1440 * 1e6) / 1e6} です。${b < a ? '日をまたいでいるので、MOD が要ります。' : ''}`); };
      $$(el, 'input').forEach((x) => { x.oninput = run; }); run(); } }),
] });
NX.into('text', '日付の注意', [
  I('休みの曜日が、土日でない時', 'WORKDAY.INTL / NETWORKDAYS.INTL', '<code>WORKDAY</code> は土日が休みと決まっています。水曜が定休の店などは <code>WORKDAY.INTL</code> を使い、<b>月曜から日曜までの7文字</b>で休みを書きます。1が休み、0が仕事の日です。水曜だけ休みなら <code>"0010000"</code> です。',
    '注文日から5営業日後の発送日を出す式を書いて。休みは毎週水曜と、「休みの日」シートのA列の日付。WORKDAY.INTL を使って。水曜の注文、休みの前の日の注文、年をまたぐ注文の3つで、カレンダーと合うか確かめて。', Object.assign({ code:'=WORKDAY.INTL(A2, 5, "0010000", 休みの日!A2:A30)', codeLabel:'式' }, by(MS('workday-intl', 'WORKDAY.INTL')))),
]);

/* ================= 並べる・しぼる：新しい関数 ================= */
const LM = { MAP:['=MAP(A2:A4,LAMBDA(x,x*2))', '1つずつ変えて、<b>同じ数だけ</b>返します。', (a) => a.map((x) => [x * 2])], SCAN:['=SCAN(0,A2:A4,LAMBDA(a,x,a+x))', '足した<b>とちゅうの答え</b>を、全部返します。累計になります。', (a) => { let s = 0; return a.map((x) => [s += x]); }], REDUCE:['=REDUCE(0,A2:A4,LAMBDA(a,x,a+x))', '順に足して、<b>最後の1つだけ</b>返します。', (a) => [[a.reduce((x, y) => x + y, 0)]]], BYROW:['=BYROW(A2:B4,LAMBDA(r,MAX(r)))', '<b>1行ごと</b>に計算して、行の数だけ返します。', (a, b) => a.map((x, i) => [Math.max(x, b[i])])] };
const SH = [['TOCOL', '=TOCOL(A1:C2)', '1列にのばす', [[1, 2, 3], [4, 5, 6]], [[1], [2], [3], [4], [5], [6]]], ['WRAPROWS', '=WRAPROWS(A1:F1,4)', '1行を、4つずつで折り返す。足りない所は #N/A', [[1, 2, 3, 4, 5, 6]], [[1, 2, 3, 4], [5, 6, '#N/A', '#N/A']]], ['CHOOSECOLS', '=CHOOSECOLS(A1:C2,3,1)', 'えらんだ列だけを、書いた順に出す', [[1, 2, 3], [4, 5, 6]], [[3, 1], [6, 4]]], ['VSTACK', '=VSTACK(A1:C1,A2:C2,A1:C1)', '下につなぐ', [[1, 2, 3], [4, 5, 6]], [[1, 2, 3], [4, 5, 6], [1, 2, 3]]], ['TRANSPOSE', '=TRANSPOSE(A1:C2)', 'たてと横を入れかえる', [[1, 2, 3], [4, 5, 6]], [[1, 4], [2, 5], [3, 6]]]];
NX.add('spill', { before:'使える版の早見', title:'新しい関数の動きを見る', layout:'cards lg', note:'Excel 2024 以降・Microsoft 365・Google スプレッドシートの関数です。', items:[
  I('MAP・SCAN・REDUCE・BYROW のちがい', 'LAMBDA helper functions',
    'どれも、<b>自分で決めた計算（LAMBDA）を、順に当てる</b>関数です。ちがいは、答えがいくつ返るかです。下に式をコピーしなくてよいので、行が増えても直す所は1か所です。長くて読めない時は、ふつうの列に分けた方が、あとの人が直せます。',
    'A列の売上から、累計・前の行との差・3行の合計を、それぞれ1つの式で出して（Google スプレッドシート）。累計は SCAN を使って。同じ事を、ふつうの式を下にコピーする方法でも書いて、答えが同じか確かめて。どちらが直しやすいかも教えて。',
    Object.assign({ h:430, tags:['体験'], init:(el) => { box(el, '<div class="sg"></div><div class="ss-ctl two">' + [3, 5, 2].map((v, i) => `<label><b>A${i + 2}</b><input type="number" inputmode="numeric" value="${v}"></label>`).join('') + '</div><pre class="ss-f"></pre><div class="nx-spreadsheet-two"><div class="x"></div><span class="nx-spreadsheet-ar" aria-hidden="true">→</span><div class="y"></div></div><div class="kt-verdict nt" role="status"></div>'); let k = 'MAP'; const B = [4, 1, 6];
      const run = () => { const a = $$(el, 'input').map((x) => +x.value || 0), [f, n, g] = LM[k], r = g(a, B); $(el, '.ss-f').textContent = f; $(el, '.x').innerHTML = sheet([['数', '数2'], ...a.map((x, i) => [x, B[i]])], (i, c) => i && (c === 0 || k === 'BYROW') ? 'rf0' : ''); $(el, '.y').innerHTML = sheet([['答え'], ...r], (i) => i ? 'sp' : ''); say($(el, '.nt'), '', n); };
      $$(el, 'input').forEach((x) => { x.oninput = run; }); $(el, '.sg').append(seg(Object.keys(LM), (i) => { k = Object.keys(LM)[i]; run(); }).el); } }, by(MS('map', 'MAP'), MS('scan', 'SCAN'), MS('reduce', 'REDUCE'), GO(12568985, 'MAP'), GO(12570930, 'BYROW')))),
  I('表の形を変える関数', 'TOCOL / WRAPROWS / CHOOSECOLS / VSTACK',
    '中身は変えずに、<b>並び方だけ</b>を変えます。横に広がった表を1列にのばすと、<code>UNIQUE</code> や <code>COUNTIF</code> で数えやすくなります。月ごとの表を <code>VSTACK</code> で下につなぐと、1枚の表として集計できます。<code>WRAPROWS</code> は、足りない所が <code>#N/A</code> になります。',
    '4月・5月・6月のシート（列は同じで、1行目が見出し）を、1つの表につなぐ式を書いて（Google スプレッドシート）。見出しは1回だけ出し、空の行は除いて。どの月の行かが分かる列も足して。つないだ行の数が、3つのシートの合計と同じか確かめる式も付けて。',
    Object.assign({ h:430, tags:['体験'], init:(el) => { box(el, '<div class="sg"></div><pre class="ss-f"></pre><div class="nx-spreadsheet-two"><div class="x"></div><span class="nx-spreadsheet-ar" aria-hidden="true">→</span><div class="y"></div></div><div class="kt-verdict nt" role="status"></div>');
      $(el, '.sg').append(seg(SH.map((s) => s[0]), (i) => { const s = SH[i]; $(el, '.ss-f').textContent = s[1]; $(el, '.x').innerHTML = sheet(s[3], () => 'rf0', false); $(el, '.y').innerHTML = sheet(s[4], () => 'sp', false); say($(el, '.nt'), '', `<b>${s[0]}</b>：${s[2]}`); }).el); } }, by(MS('tocol', 'TOCOL'), MS('wraprows', 'WRAPROWS'), GO(13197914, 'CHOOSECOLS'), GO(13191461, 'VSTACK')))),
] });
NX.into('spill', 'しぼる・並べるの技', [
  I('広がった答えを、まるごと指す（#）', 'Spilled range operator', 'E1 の式が下に何行広がっても、Excel では <code>E1#</code> と書くと<b>広がった所を全部</b>指せます。<code>=COUNTA(E1#)</code> で件数、プルダウンの元の範囲にも使えます。Google スプレッドシートには同じ記号が無いので、<code>E1:E</code> のように列で書きます。',
    'E1 に UNIQUE で作った店の一覧がある（Excel for Microsoft 365）。店が増えても自動で変わるプルダウンを、G2 に作って。元の値の欄に書く式と、設定の手順を、画面の言葉どおりに順番に書いて。', by(['Microsoft サポート（演算子）', 'https://support.microsoft.com/en-us/excel/calculation-operators-and-precedence-in-excel'])),
  I('空の行を除いて、列全体を指す（TRIMRANGE）', 'TRIMRANGE / trim references', '列全体を指すと、下の空の行まで計算して遅くなる事があります。Microsoft 365 の Excel では、<code>TRIMRANGE</code> で<b>まわりの空の行と列を落とせます</b>。短く <code>A1.:.E10</code> と、点を付けて書く形もあります。会社に古い Excel の人がいる時は使いません。',
    '列全体（A:A）を見ている式が多くて、ファイルが重い（Excel for Microsoft 365）。重い式を探して、TRIMRANGE かテーブルの列名に直す案を出して。古い Excel で開く人がいるので、使えない式が残らないように、どちらがよいか理由も付けて。', by(MS('trimrange', 'TRIMRANGE'))),
  I('長い式に名前を付けて、関数にする', 'Named functions / LAMBDA', '何度も使う計算は、<b>自分の関数</b>にできます。Google は「データ」→「名前付き関数」で作り、ほかのファイルにも取りこめます。Excel は、名前の定義に <code>LAMBDA</code> を書きます。計算の決まりが変わった時に、直す所が1か所で済みます。',
    '税ぬきの金額と税率から、端数を切り捨てた税こみの金額を返す、名前付き関数 ZEIKOMI を作って（Google スプレッドシート）。引数の名前・説明・式を、設定の画面に入れる順に書いて。0円・空・文字が入った時の答えも決めて。', by(GO(12504534, '名前付き関数'), MS('lambda', 'LAMBDA'))),
]);

/* ================= 入力と色 ================= */
const LIST = [['分類', '品名'], ['文具', 'ノート'], ['文具', 'ペン'], ['文具', 'のり'], ['食品', 'お茶'], ['食品', 'お菓子'], ['道具', 'はさみ']];
const TASK = [['仕事', '締め切り', '状態'], ['見積もり', '2026/12/25', '済'], ['写真をとる', '2026/12/26', ''], ['文を直す', '2026/12/28', '途中'], ['写真をとる', '2027/1/9', '途中'], ['公開する', '2027/1/12', ''], ['お知らせ', '2027/1/15', '途中']];
const RULE = [['重なり', '=COUNTIF($A$2:$A$7,$A2)>1', '同じ名前が2つ以上ある行です。はじめの範囲は <code>$A$2:$A$7</code> と全部止め、くらべる側は列だけ止めます。'], ['締め切りを過ぎた', '=AND($B2<DATE(2026,12,29),$C2<>"済")', '今日を2026年12月29日として計算しています。本番では <code>DATE(…)</code> を <code>TODAY()</code> に変えます。「済」の行には色を付けません。'], ['土曜と日曜', '=WEEKDAY($B2,2)>5', '2つ目を <code>2</code> にすると、月曜が1、日曜が7です。6と7が土日になります。'], ['状態が空', '=$C2=""', '書き忘れに気づくための色です。']];
NX.add('pivot', { before:'集計しやすい表の作り方', title:'入力と色で、まちがいを減らす', layout:'cards lg', note:'選ばせ方と、色の付け方の式を試します。', items:[
  I('連動するプルダウン（分類を選ぶと、品名が変わる）', 'Dependent dropdown',
    '別の場所に <code>FILTER</code> で<b>「選んだ分類の品名」だけの一覧</b>を作り、2つ目のプルダウンは、その一覧を見に行きます。分類を後から変えると、<b>前に選んだ品名がそのまま残ります</b>。合わない組を見つける式や色も、いっしょに作ります。',
    '分類を選ぶと、品名の候補が変わるプルダウンを作って（Google スプレッドシート・入力は100行）。候補は「一覧」シートから FILTER で作って。分類を変えたのに古い品名が残った行は、赤くして。行ごとに候補の場所が要るので、その置き方も図で説明して。',
    Object.assign({ h:470, tags:['体験'], init:(el) => { box(el, '<div class="ss-ctl two"><label><b>分類</b><select class="a"><option>文具</option><option>食品</option><option>道具</option></select></label><label><b>品名</b><select class="b"></select></label></div><div class="gr"></div><div class="kt-verdict nt" role="status"></div>');
      const g = grid($(el, '.gr'), { cols:4, rows:7, sel:'D2', edit:false, data:Object.assign(cells(LIST), { D1:'文具', D2:'=FILTER(B2:B7,A2:A7=D1)' }) }); let pick = 'ペン';
      const run = () => { const a = $(el, '.a').value; g.sh.set('D1', a); g.paint(); const l = []; for (let r = 2; r <= 7; r++){ const v = g.sh.val('D' + r); if (v != null) l.push(v); } const ok = l.includes(pick); $(el, '.b').innerHTML = (ok ? '' : `<option value="${esc(pick)}">${esc(pick)}（前の選び方）</option>`) + l.map((x) => `<option value="${esc(x)}"${x === pick ? ' selected' : ''}>${esc(x)}</option>`).join(''); $(el, '.b').value = pick;
        say($(el, '.nt'), ok ? 'ok' : 'bad', ok ? `候補は <b>${l.length}つ</b>です。D2 の式が、分類に合う品名だけを出しています。` : `<b>✗「${a}」に「${esc(pick)}」はありません。</b>分類を変えても、前の品名は残ります。選び直してください。`); };
      $(el, '.a').onchange = run; $(el, '.b').onchange = () => { pick = $(el, '.b').value; run(); }; run(); } }, by(GO(186103, 'プルダウン')))),
  I('条件付き書式の数式を選ぶ', 'Custom formula recipes',
    'よく使う4つの式です。<b>表の先頭の行（2行目）の番地で1つだけ書く</b>と、下の行は自動でずれます。行全体に色を付ける時は、<code>$A2</code> のように列を止めます。色だけでなく、文字でも分かる列を作ると、印刷しても伝わります。',
    '予定の表（A列：仕事、B列：締め切り、C列：状態）に、条件付き書式を付けて。①締め切りを過ぎて「済」でない行は赤 ②3日以内は黄 ③「済」は灰色の文字。上から順に効くように並べて、範囲と式を表にして。締め切りが空の行が赤くならないようにして。',
    Object.assign({ h:470, tags:['体験'], init:(el) => { box(el, '<div class="sg"></div><pre class="ss-f"></pre><div class="gr"></div><div class="kt-verdict nt" role="status"></div>'); const base = cells(TASK);
      $(el, '.sg').append(seg(RULE.map((r) => r[0]), (i) => { const f = RULE[i][1], hit = TASK.map((_, k) => k > 0 && new Sheet(Object.assign({}, base, { Z99:shift(f, k - 1, 0) })).val('Z99') === true); $(el, '.ss-f').textContent = f; $(el, '.gr').innerHTML = sheet(TASK, (r) => hit[r] ? 'miss' : ''); say($(el, '.nt'), '', `<b>${hit.filter(Boolean).length}行</b>に色が付きました。${RULE[i][2]}`); }).el); } }, by(GO(78413, '条件付き書式')))),
] });
NX.into('pivot', '集計しやすい表の作り方', [
  I('選ぶと、表もグラフも変わる（スライサー）', 'Slicer', '画面の上に置ける、<b>しぼり込みのボタン</b>です。店や月を選ぶと、同じデータの表・ピボット・グラフがまとめて変わります。Google は「データ」→「スライサーを追加」です。報告を見る人が、式にさわらずに切り替えられます。',
    '売上の表から、店と月で切り替えられる報告のシートを作る手順を教えて（Google スプレッドシート）。ピボットを2つ、グラフを1つ置き、スライサーは店と月の2つにして。データのシートは見る人がさわれないように分けて。', by(GO(9245556, 'スライサー'))),
  I('チェックボックスで、終わった数を数える', 'Checkbox and COUNTIF', 'チェックを入れると <code>TRUE</code>、外すと <code>FALSE</code> が入ります。だから <code>=COUNTIF(A2:A20,TRUE)</code> で<b>終わった数</b>が数えられます。割合は、全部の数で割ります。Google は「挿入」→「チェックボックス」です。',
    '持ち物リストを作って（Google スプレッドシート）。A列はチェックボックス、B列は品名、C列は担当。上に「12個のうち7個・58%」のように出す式を書いて。チェックした行は、文字を灰色にして線を引く条件付き書式も付けて。', by(GO(7684717, 'チェックボックス'))),
  I('1つのマスで、2つ以上選べるプルダウン', 'Multi-select dropdown', 'Google のプルダウンは「複数選択できるようにする」を選べます（チップの形の時だけ）。便利ですが、<b>1マスに2つの値が入るので、そのままでは集計がしにくく</b>なります。数える予定がある列は、1行に1つにするか、チェックの列を分けます。',
    'アンケートの「好きな色（いくつでも）」が、1つのマスにカンマ区切りで入っている。色ごとの人数を数える式を書いて（Google スプレッドシート）。「青」と「水色」のように、名前の一部が重なる色を数えまちがえないようにして。', by(GO(186103, 'プルダウン'))),
]);
NX.into('calc', '条件の書き方', [
  I('はばごとに人数を数える（FREQUENCY）', 'FREQUENCY bins', '「0〜59点・60〜79点・80点以上」のように、<b>区切りごとの数</b>を1つの式で出します。区切りの数字は、そのはばの<b>いちばん上の値</b>です。答えは、区切りの数より1つ多く返ります。最後の1つは「それより大きい数」です。',
    'B列の点数（40人分）を、59点以下・60〜69・70〜79・80〜89・90点以上の5つに分けて人数を数える式を書いて。FREQUENCY と COUNTIFS の両方で書き、答えが同じか確かめて。合計が40人になる事も見て。', Object.assign({ code:'=FREQUENCY(B2:B41, {59;69;79;89})', codeLabel:'式' }, by(MS('frequency', 'FREQUENCY')))),
]);

/* ================= 自動化・共有・AI ================= */
NX.into('auto', '自動化の注意', [
  I('Webの表を、式で取りこむ', 'IMPORTHTML', 'Google の <code>IMPORTHTML</code> は、ページの中の<b>何番目の表か</b>を数字で書いて取りこみます。ページの作りが変わると、番号がずれて<b>別の表が入る事があります</b>。取りこんだ見出しが合っているかを、式で確かめます。サイトの決まりで禁止されていないかも、先に見ます。',
    '公開されている統計のページの表を、IMPORTHTML で取りこんで（Google スプレッドシート）。取りこみは「元データ」シートだけに置き、計算は別のシートにして。見出しが前と変わったら「形が変わりました」と出す式も付けて。先に、そのサイトの利用の決まりを読むべき所を教えて。', by(GO(3093339, 'IMPORTHTML'))),
]);
NX.into('ai', '安全に共有する', [
  I('さわってよい所と、だめな所を分ける', 'Protected ranges', 'Google の「シートと範囲を保護」は、2つから選びます。<b>「警告を表示する」は確かめの画面が出るだけ</b>で、書きかえは止まりません。止めるには「編集できるユーザーを制限する」にします。どちらも、コピーや印刷は止められません。',
    '10人で使う入力の表を守りたい（Google スプレッドシート）。入力してよい列はA〜D、式が入ったE〜H列と見出しは、私だけが直せるようにして。設定の順番と、できているかを別の人の目で確かめるやり方を書いて。', by(GO(1218656, '範囲の保護'))),
  I('このマスだけ、だれが変えたかを見る', 'Cell edit history', '数字が変わっていた時に、ファイル全部の履歴を追わなくても、<b>マスを右クリック →「編集履歴を表示」</b>で見られます（Google）。前の値と、変えた人が出ます。以前の版に戻すと、そのあとのマスの履歴は消えるので、先にコピーを作ります。',
    '共同で使う表で、だれがいつ何を変えたかを後から分かるようにしたい。マスの編集履歴でできる事と、できない事を分けて。大事な列（金額・状態）だけは、変更の日時・人・前の値・後の値を「記録」シートに残す GAS も書いて。', by(GO(190843, '変更の確認'))),
]);
NX.into('ai', 'AIに頼むときのこつ', [
  { name:'表は、番地が分かる形で渡す', en:'Give cell addresses', desc:'表をそのまま貼ると、<b>何行目の何列目か</b>がAIに伝わりません。「1行目が見出し、データは A2:E200、合計は E201」と書きそえます。見出しと、はじめの3行、特別な行（空・0・文字）を1つずつ渡すと、式のずれが減ります。',
    prompt:'次の表の形を、まず言葉でくり返して。見出しは何行目か、データは何行目から何行目か、空の列はあるかを答えて。合っていたら、式を書いて。\nシート名：売上／見出し：1行目／データ：A2:E200／A 日付・B 店・C 商品・D 数・E 単価\nはじめの3行：（貼る）\n特別な行：（空のマスがある行を貼る）' },
  { name:'答えの分かる小さな表で、式を試す', en:'Test a formula on a tiny table', desc:'本番の表に入れる前に、<b>手で計算できる5行</b>で確かめます。ふつうの行・0の行・空の行・文字がまじった行・いちばん大きい行を入れます。AIには「この5行なら答えはいくつか」を先に言わせ、式の答えとくらべます。',
    prompt:'この式を確かめるための、5行の見本の表を作って。ふつう・0・空・文字がまじった行・とても大きい数を1行ずつ入れて。それぞれの答えを、式を使わずに先に書いて。その後で、式を入れた時の答えと並べて、ちがう行を教えて：（式を貼る）' },
  { name:'長い式は、列に分けてもらう', en:'Split into helper columns', desc:'かっこが何重にもなった式は、合っていても<b>あとの人が直せません</b>。とちゅうの答えを出す列を2〜3本作り、最後の列で合わせます。確かめ終わったら、その列は隠さずに、色や「計算用」の見出しで分けておきます。',
    prompt:'この長い式を、計算用の列に分けて。1つの列でする事は1つにし、列の見出しも付けて。分けた後の答えが、元の式と同じか確かめる列も作って。行数が1万行の時に重くならないかも教えて：（式を貼る）' },
]);
})();
