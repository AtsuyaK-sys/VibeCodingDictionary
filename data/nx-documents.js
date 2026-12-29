/* documents — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT;
const { T, verdict, sorter } = DCX;
const ON = '2026年12月29日';
const BUNKA = ['文化庁：公用文作成の考え方（建議と解説）', 'https://www.bunka.go.jp/seisaku/bunkashingikai/kokugo/hokoku/pdf/93651301_01.pdf'];
const GHB = ['GitHub Docs：Markdown の基本の書き方', 'https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax'];
const src = (...s) => ({ source:s, checked:ON });
// 部品が無い時は何もしない。外す時は、付けた操作を外す
const mount = (fn) => (root) => { const el = root && $(root, '.kt'); if (!el) return () => {}; fn(el); return () => $$(el, 'input, textarea, button').forEach(x => { x.oninput = x.onchange = x.onclick = null; }); };
const CSS = `<style>
.nx-documents-w button{ min-height:44px !important; }
.nx-documents-w input[type=range]{ height:44px; }
.nx-documents-w .kt-code{ margin:0; max-height:17lh; overflow:auto; }
.nx-documents-chk{ display:inline-flex; align-items:center; gap:8px; min-height:44px; color:var(--stage-ink); font-size:13.5px; cursor:pointer; }
.nx-documents-chk input{ width:20px; height:20px; accent-color:var(--accent); }
.nx-documents-pane{ display:grid; align-content:start; gap:12px; }
.nx-documents-two{ display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px; }
.nx-documents-two > label{ display:grid; grid-template-rows:auto 1fr; gap:6px; min-width:0; color:var(--stage-ink); font-size:13px; font-weight:700; }
.nx-documents-two textarea{ min-height:150px; font:13px/1.8 var(--font); resize:vertical; }
.nx-documents-paper{ padding:14px 18px; border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.8; white-space:pre-wrap; overflow-wrap:anywhere; }
.nx-documents-paper mark{ padding:1px 5px; border-radius:3px; background:color-mix(in srgb, var(--accent) 18%, var(--surface)); color:var(--text); }
.nx-documents-paper mark.no{ background:color-mix(in srgb, var(--bad) 18%, var(--surface)); outline:1px solid var(--bad); }
.nx-documents-list{ display:grid; gap:0; margin:0; padding:0; list-style:none; border-radius:4px; background:var(--surface); color:var(--text); font-size:13.5px; line-height:1.65; }
.nx-documents-list li{ display:grid; grid-template-columns:5.6em minmax(0, 1fr); gap:10px; padding:9px 14px; overflow-wrap:anywhere; }
.nx-documents-list li + li{ border-top:1px solid var(--border); }
.nx-documents-list b{ color:var(--muted); font-size:13px; }
.nx-documents-list li.bad b{ color:var(--bad); } .nx-documents-list li.warn b{ color:var(--warn); } .nx-documents-list li.ok b{ color:var(--ok); }
@media (max-width:600px){ .nx-documents-two{ grid-template-columns:minmax(0, 1fr); } }
</style>`;
const kt = (html) => CSS + `<div class="kt nx-documents-w">${html}</div>`;

/* ---------- はじめる：文書の骨組み ---------- */
NX.add('start', { title:'文書の骨組みと管理', note:'型を1つ知っていると、AI への頼み方が「いい感じの報告書」から「この順で5節」に変わります。', layout:'rows', items:[
  T('報告書の骨組み', 'Report outline', '<b>結論 → 理由 → 事実（数字と日付）→ 次にやること</b>の順に並べる型です。忙しい人は最初の数行しか読まないので、結論を後ろに置きません。経緯は長くなりやすいため、最後か別紙に回します。',
    'このメモ（貼る）を報告書にして。見出しは「結論」「理由」「確かめた事実」「次にやること」の4つで、この順番。結論は2文以内、事実には日付と出どころを付けて。経緯は最後に「参考」として3行まで。', ['最重要','型']),
  T('提案書の骨組み', 'Proposal outline', '<b>困りごと → 案 → 効果と費用 → 進め方 → 決めてほしいこと</b>の順で書く型です。最後の「決めてほしいこと」が抜けると、読んだ人が何を返せばよいか分かりません。案は2つ以上並べ、選ばなかった理由も1行書きます。',
    '受付の順番待ちを減らす提案書の骨組みを作って。見出しは「困りごと・案（2つ）・効果と費用・進め方・決めてほしいこと」。金額や人数は私が入れるので、数字の所は【数字を入れる】と書いて。', ['型']),
  T('要約を先頭に置く', 'Executive summary', '長い文書の1ページ目に置く、本文を読まなくても判断できる短いまとめです。<b>本文に書いた事だけ</b>を入れ、新しい話や数字を足しません。本文が決まってから最後に書くと、ずれません。',
    'この報告書（貼る）の先頭に置く要約を、200字以内で書いて。結論・いちばん大事な数字1つ・お願いしたいことの順。本文に無い事は書かないで。使った数字が本文のどの節にあるかも、最後に一覧で出して。', ['型']),
  T('題名に、文書の種類を入れる', 'Descriptive title', '「予約システムについて」より「予約システムの変更（お知らせ）」のほうが、開く前に用件が分かります。国の公用文の手引でも、題名では<b>主題と文書の性格</b>（報告・提案・回答・依頼など）を示すとしています。',
    'この文書（貼る）の題名を5案出して。どれも「何の話か」と「報告・提案・依頼・お知らせのどれか」が分かる形で、30字以内。いまの題名のどこが分かりにくいかも、1行で書いて。', ['言葉'], src(BUNKA)),
  T('三つ以上は、箇条書きにする', 'Use a list for 3+ items', '文の中に物が3つ以上並ぶと、読む人は数えながら読むことになります。国の公用文の手引も、<b>三つ以上の情報を並べるときは箇条書を利用する</b>としています。逆に、理由と結果のつながりがある話は、箇条書きにすると筋が見えなくなります。',
    'この文章（貼る）の中で、3つ以上の物を並べている文だけを箇条書きに直して。理由や流れを説明している文は、文章のまま残して。直した所を、前と後で並べて見せて。', ['言葉'], src(BUNKA)),
  T('ファイル名と版の付け方', 'File naming & versioning', '「最新」「最終」「最終2」は、どれが新しいか分からなくなる名前です。<b>2027-01-15_受付手順_v2</b> のように、日付（年-月-日）・中身・版の番号で付けると、名前の順に並べるだけで古い順になります。',
    'この資料のファイル名の決まりを作って。日付は 2027-01-15 の形、中身は15字以内、版は v1・v2。下書きと確定版の区別の付け方と、よくある悪い名前を直した例を5つ、表で出して。', ['整理']),
  T('版の履歴から戻す', 'Version history', '共有の文書は、前の状態が自動で残ります。Google ドキュメントでは、編集できる人が<b>だれがどこを変えたか</b>を見て、前の版に戻せます。AI に大きく書きかえてもらう前に、今の版に名前を付けておくと、戻す先に迷いません。',
    'この文書を AI で書き直す前にやる準備を、手順にして。版に名前を付ける・元の文書を残す・変えた所を一覧にする・確かめてから共有する、の順で、1手順1文。', ['整理'], src(['Google ドキュメント エディタ ヘルプ：ファイルの変更内容を確認する', 'https://support.google.com/docs/answer/190843?hl=ja'])),
  T('AI に、ファイルそのものを作らせる', 'File creation', '文字で書く形のほかに、Word・PowerPoint・Excel・PDF の<b>ファイルを直接作れる AI</b> もあります。例えば Claude は、会話の中でこの4種類のファイルを作り、ダウンロードできます。体裁の細かい指定は、見本のファイルを一緒に渡すと伝わります。',
    'この原稿（貼る）を、Word のファイルにして。見出しは「見出し1・見出し2」のスタイルを使い、文字の大きさだけで見出しに見せないで。A4 縦、ページ番号は下の中央。できたら、使ったスタイルの一覧も書いて。', ['AI'], src(['Claude ヘルプ：ファイルの作成と編集', 'https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude'])),
] });

/* ---------- Markdown ---------- */
const KATA = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ';
const NUMS = [
  ['第1 → 1 → （1）→ ア', (c, lv) => [`第${c[0]}`, `${c[1]}`, `（${c[2]}）`, KATA[c[3] - 1] || String(c[3]), `（${KATA[c[4] - 1] || c[4]}）`][lv]],
  ['1 → 1.1 → 1.1.1', (c, lv) => c.slice(0, lv + 1).join('.')],
  ['番号なし', () => ''],
];
// GitHub の見出しへのリンクの決まり：小文字にする・空白は - ・記号は消す・同じ名前は -1, -2
const slug = (t, used) => { const s = t.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}_\- ]/gu, '').replace(/ /g, '-'), n = used[s] = (used[s] ?? -1) + 1; return n ? `${s}-${n}` : s; };
const TOC0 = '# 受付の手引き\n\n## 目的\nこの手引きで決めること。\n\n## 朝の準備\n### 機械を立ち上げる\n### 札を出す\n\n## 受付の流れ\n### 予約がある人\n### 予約がない人\n#### 満員のとき\n\n## 困ったとき';
const TB0 = '品名\t個数\t単価\t備考\nノート\t12\t180\t方眼\nペン\t30\t95\t黒\nファイル\t8\t240';
function parseTable(text){
  const t = text.replace(/\r/g, '').replace(/\n+$/, ''); if (!t.trim()) return [];
  if (t.includes('\t')) return t.split('\n').map(l => l.split('\t').map(x => x.trim()));
  const rows = [[]]; let cell = '', q = false;
  for (let i = 0; i < t.length; i++){ const c = t[i];
    if (q){ if (c === '"' && t[i + 1] === '"'){ cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true; else if (c === ','){ rows.at(-1).push(cell.trim()); cell = ''; } else if (c === '\n'){ rows.at(-1).push(cell.trim()); cell = ''; rows.push([]); } else cell += c; }
  rows.at(-1).push(cell.trim()); return rows;
}
const isNum = (s) => /^[-−+]?[¥$]?[\d,]+(\.\d+)?%?$/.test(s);
NX.into('markdown', '触って理解する', [
  { name:'見出しから、番号と目次を作る', en:'Numbered headings & table of contents', h:470, wide:true, tags:['体験'],
    demo:kt('<div class="kt-row"><b class="dc-k">番号</b><span class="s1"></span></div><div class="dc-two"><textarea class="kt-in mono src" spellcheck="false" aria-label="見出しのある Markdown"></textarea><div class="dc-md"><b class="dc-k">目次</b><div class="toc"></div></div></div><pre class="kt-code out" aria-label="目次の Markdown"></pre><div class="kt-verdict res"></div><style>.nx-documents-w .toc p{ margin:.35em 0; }</style>'),
    init:mount((el) => { let k = 0; const ta = $(el, '.src'); ta.value = TOC0;
      const run = () => { const o = DCC.outline(ta.value), c = [0, 0, 0, 0, 0], used = {};
        const heads = o.heads.map(h => { if (h.lv === 1){ slug(h.text, used); return null; } const lv = h.lv - 2; c[lv]++; for (let i = lv + 1; i < 5; i++) c[i] = 0; for (let i = 0; i < lv; i++) c[i] = c[i] || 1;
          const no = NUMS[k][1](c, lv), text = (no ? no + ' ' : '') + h.text; return { lv, text, link:slug(text, used) }; }).filter(Boolean);
        $(el, '.toc').innerHTML = heads.map(h => `<p style="padding-inline-start:${h.lv * 1.3}em">${esc(h.text)}</p>`).join('') || '<p>「## 」の見出しがありません。</p>';
        $(el, '.out').textContent = heads.map(h => `${'  '.repeat(h.lv)}- [${h.text}](#${h.link})`).join('\n');
        verdict($(el, '.res'), o.issues.length ? 'warn' : 'ok', o.issues.length ? '<b>番号がおかしくなる所</b>：' + o.issues.map(esc).join(' ／ ') : `✓ 見出し ${heads.length} 個から、番号と目次を作りました。見出しを足したり並べかえたりすると、番号も付け直されます。`); };
      ta.oninput = run; $(el, '.s1').replaceWith(seg(NUMS.map(n => n[0]), i => { k = i; run(); }).el); }),
    desc:'番号と目次は、<b>見出しの深さから自動で作る</b>物です。手で書くと、節を1つ足しただけで後ろが全部ずれます。「第1 → 1 →（1）→ ア」は、国の公用文の手引が例に挙げる順序です。下の枠は、GitHub で押すと飛べる形の目次です。',
    prompt:'この Markdown（貼る）の見出しに番号を付けて、先頭に目次を入れて。番号は 1 → 1.1 → 1.1.1 の形、題名（#）には付けない。目次は「###」までで、押すと見出しへ飛ぶリンクにして。本文の言葉は変えないで。', ...src(BUNKA, GHB) },
  { name:'表計算の表を、Markdown の表にする', en:'Spreadsheet to Markdown table', h:420, wide:true, tags:['体験'],
    demo:kt('<div class="kt-row"><b class="dc-k">例</b><span class="s1"></span></div><div class="dc-two"><textarea class="kt-in mono src" spellcheck="false" aria-label="表計算から貼りつけた表か、CSV"></textarea><div class="dc-md pv"></div></div><pre class="kt-code out" aria-label="できた Markdown の表"></pre><div class="kt-verdict res"></div>'),
    init:mount((el) => { const ta = $(el, '.src');
      const run = () => { const R = parseTable(ta.value); if (!R.length){ $(el, '.pv').innerHTML = ''; $(el, '.out').textContent = ''; return verdict($(el, '.res'), '', '表計算のセルを選んでコピーし、左の欄に貼ります。'); }
        const w = Math.max(...R.map(r => r.length)), body = R.slice(1), short = body.map((r, i) => r.length < R[0].length ? i + 2 : 0).filter(Boolean), over = R[0].length < w;
        const num = Array.from({ length:w }, (_, j) => body.some(r => r[j]) && body.every(r => !r[j] || isNum(r[j]))), cell = (s) => (s || '').replace(/\|/g, '\\|').replace(/\n/g, '<br>');
        const line = (r) => '| ' + Array.from({ length:w }, (_, j) => cell(r[j])).join(' | ') + ' |', md = [line(R[0]), '|' + num.map(n => n ? ' ---: ' : ' --- ').join('|') + '|', ...body.map(line)].join('\n');
        $(el, '.out').textContent = md; $(el, '.pv').innerHTML = DCC.md(md.replace(/\\\|/g, '｜').replace(/<br>/g, ' '));
        $$(el, '.pv tr').forEach(tr => [...tr.children].forEach((c, j) => { if (num[j]) c.style.textAlign = 'end'; }));
        verdict($(el, '.res'), short.length || over ? 'warn' : 'ok', `${body.length} 行 × ${w} 列。数字だけの列（${num.filter(Boolean).length} 列）は <code>---:</code> で右にそろえました。` + (short.length ? `<br><b>${short.join('・')} 行目</b>は列が足りないので、空のマスを足しています。元の表を確かめます。` : '') + (over ? '<br><b>見出しの行</b>の列が足りません。1行目が列の名前になっているか確かめます。' : '')); };
      ta.oninput = run; const EX = [TB0, '品名,個数,備考\n"ノート（A4, 方眼）",12,"青|赤"\nペン,30,黒', '商品,一月,二月\nりんご,120,98,75\nみかん,80,110'];
      $(el, '.s1').replaceWith(seg(['コピーした表', 'カンマ入りの CSV', '列がずれた表'], i => { ta.value = EX[i]; run(); }).el); }),
    desc:'表計算のセルをコピーすると、列は<b>タブ</b>、行は改行で区切られた文字になります。それを <code>|</code> で囲み直すと Markdown の表です。文の中にある <code>|</code> は、列の区切りとまちがわれないように <code>\\|</code> と書きます。行が多い表は、貼るより表計算のまま渡すほうが読みやすくなります。',
    prompt:'この表（表計算から貼る）を Markdown の表にして。1行目は列の名前、数字の列は右ぞろえ（---:）。空のマスは空のまま残し、勝手に 0 や「なし」を入れないで。行と列の数も最後に書いて。', ...src(['GitHub Flavored Markdown Spec：表', 'https://github.github.com/gfm/#tables-extension-']) },
]);
NX.add('markdown', { before:'Markdown の要点', title:'もう一歩進んだ書き方（GitHub）', note:'ここの書き方は GitHub で確かめた物です。ほかの場所では、記号のまま出ることがあります。', layout:'rows', items:[
  T('脚注を付ける', 'Footnotes', '本文に <code>[^1]</code>、離れた所に <code>[^1]: 説明</code> と書くと、番号付きの注になります。説明をどこに書いても、<b>表示はページの一番下</b>にまとまります。出典を付ける時に便利ですが、GitHub の Wiki では使えません。',
    'この文章（貼る）の中の、数字と引用の全部に脚注を付けて。形は GitHub の [^1] で、注には出典の題名・URL・見た日を書いて。出典が分からない物は、注に「出典を確かめる」と書いて。', ['書き方'], src(GHB)),
  T('注意書きの枠', 'Alerts / Callouts', '<code>&gt; [!NOTE]</code> の次の行から <code>&gt; 文</code> と書くと、色と印の付いた枠になります。種類は <b>NOTE・TIP・IMPORTANT・WARNING・CAUTION</b> の5つ。GitHub は、1つの記事に1〜2個まで、続けて置かないことをすすめています。',
    'この README（貼る）で、読み飛ばすと失敗する所を1つか2つだけ選び、GitHub の注意書きの枠（> [!WARNING] か > [!IMPORTANT]）にして。どうしてそこを選んだかも説明して。', ['書き方'], src(GHB)),
  T('押すと開く、折りたたみ', 'Collapsed section', '長い記録や、一部の人だけが読む手順をしまっておく書き方です。<code>&lt;details&gt;</code> で囲み、<code>&lt;summary&gt;</code> に<b>中身が分かる見出し</b>を書きます。全員が読む大事な事は、しまわずに外へ出します。',
    'この手順書（貼る）で、Windows だけの手順と Mac だけの手順を、それぞれ GitHub の折りたたみ（<details> と <summary>）にして。見出しは「Windows の場合」のように、開く前に中身が分かる言葉で。共通の手順は外に残して。', ['書き方'], src(['GitHub Docs：折りたたみの区切りを作る', 'https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/organizing-information-with-collapsed-sections'])),
  T('表示されないメモを残す', 'HTML comment', '<code>&lt;!-- メモ --&gt;</code> と書いた所は、GitHub の表示には出ません。「この表は毎月直す」のような<b>書く人どうしの申し送り</b>に使います。隠れるのは見た目だけで、元のファイルを開けば読めるので、秘密は書きません。',
    'この README（貼る）に、次に直す人のための表示されないメモ（<!-- -->）を付けて。場所は、数字が古くなりやすい所と、ほかのファイルとそろえる必要がある所。1つ30字以内で。', ['書き方'], src(GHB)),
  T('自動で出る目次を使う', 'Outline menu', 'GitHub は、見出しから目次を自動で作り、文書の右上の一覧のしるし（Outline）から開けます。<b>手で書く目次は、直し忘れると食いちがいます</b>。短い README なら、自動の目次だけで足ります。',
    'この README（貼る）の見出しだけを抜き出して、目次として読んで意味が通るかを見て。「その他」「補足」のような、中身の分からない見出しは、具体的な言葉に直す案を出して。', ['整理'], src(['GitHub Docs：README について', 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes'])),
  T('先頭の設定欄', 'YAML front matter', 'ファイルの1行目から <code>---</code> で囲んだ所に、題名・作者・日付などを書く書き方です。Pandoc では、ここに書いた題名や日付が、できあがる文書に入ります。GitHub の本文とは別に、<b>道具が読む欄</b>だと考えます。',
    'この Markdown（貼る）の先頭に、Pandoc で使う設定欄（--- で囲む YAML）を付けて。入れるのは title・author・date・lang。日付は 2027-01-15 の形、lang は ja。本文は変えないで。', ['書き方'], src(['Pandoc User’s Guide：YAML metadata blocks', 'https://pandoc.org/MANUAL.html#extension-yaml_metadata_block'])),
] });

/* ---------- 図解 ---------- */
const TREE0 = ['- 予約センター\n  - 受付係\n    - 電話\n    - 窓口\n  - 案内係\n  - 記録係\n    - 台帳\n    - 集計', '- 待ち時間が長い\n  - 来る人が多い\n    - 朝に集中する\n    - 案内が足りない\n  - 1人にかかる時間が長い\n    - 書く欄が多い\n    - 確認が2回ある'];
function treeFlow(text, dir){
  const L = text.replace(/\r/g, '').replace(/\t/g, '  ').split('\n').filter(l => l.trim()), stack = [], edges = [], nodes = []; let skip = 0;
  L.forEach((l) => { const ind = l.match(/^\s*/)[0].length, label = l.trim().replace(/^([-*+・]|\d+\.)\s*/, '').replace(/[\[\](){}|"]/g, ''); if (!label) return;
    while (stack.length && stack.at(-1).ind >= ind) stack.pop(); const id = 'n' + (nodes.length + 1), up = stack.at(-1); if (up && nodes.length > 1 && ind - up.ind > 4) skip++;
    nodes.push({ id, label, depth:stack.length }); if (up) edges.push([up.id, id]); stack.push({ ind, id }); });
  const lab = Object.fromEntries(nodes.map(n => [n.id, n.label])), said = new Set(), w = (id) => said.has(id) ? id : (said.add(id), `${id}[${lab[id]}]`);
  return { nodes, edges, skip, code:`flowchart ${dir}\n` + (edges.length ? edges.map(([a, b]) => `  ${w(a)} --> ${w(b)}`) : nodes.map(n => '  ' + w(n.id))).join('\n') };
}
const DOW = '日月火水木金土', DAY = 864e5, G0 = Date.UTC(2027, 0, 12), DUE = Date.UTC(2027, 0, 29);   // 2027年1月12日（火）に始め、29日（金）が締め切り
const GT = [['a', '原稿を集める', 3, []], ['b', '本文を書く', 4, ['a']], ['c', '図を作る', 5, ['a']], ['d', '上司の確認', 2, ['b', 'c']], ['e', '直しと印刷', 3, ['d']]];
const md = (t) => { const d = new Date(t); return `${d.getUTCMonth() + 1}/${d.getUTCDate()}（${DOW[d.getUTCDay()]}）`; }, iso = (t) => new Date(t).toISOString().slice(0, 10);
// 作業の始まりと終わりを出す。rest なら土日を数えない。前の作業が全部終わった次の日から始める
function schedule(days, rest){
  const off = (t) => rest && [0, 6].includes(new Date(t).getUTCDay()), out = {};
  GT.forEach(([id, , , pre], i) => { let t = pre.length ? Math.max(...pre.map(p => out[p].last)) + DAY : G0; while (off(t)) t += DAY; const from = t; let n = days[i] - 1; while (n > 0){ t += DAY; if (!off(t)) n--; } out[id] = { from, last:t }; });
  out.end = Math.max(...GT.map(g => out[g[0]].last)); return out;
}
NX.into('diagram', '触って理解する', [
  { name:'箇条書きを、枝分かれの図にする', en:'Outline to tree diagram', h:440, wide:true, tags:['体験'],
    demo:kt('<div class="kt-row"><b class="dc-k">例</b><span class="s1"></span><span class="s2"></span></div><div class="dc-two"><textarea class="kt-in mono src" spellcheck="false" aria-label="字下げした箇条書き"></textarea><div class="dc-fl fv"></div></div><pre class="kt-code out" aria-label="できた Mermaid の文"></pre><div class="kt-verdict res"></div>'),
    init:mount((el) => { let dir = 'LR'; const ta = $(el, '.src');
      const run = () => { const t = treeFlow(ta.value, dir), g = DCC.flow(t.code), deep = Math.max(0, ...t.nodes.map(n => n.depth)) + 1;
        $(el, '.out').textContent = t.code; $(el, '.fv').innerHTML = t.nodes.length && !g.errors.length ? DCC.svg(g, { id:'nxdtree' }).svg : '';
        const roots = t.nodes.filter(n => !n.depth).length, lone = t.nodes.filter(n => t.edges.filter(e => e[0] === n.id).length === 1);
        const w = []; if (t.nodes.length > 15) w.push(`箱が ${t.nodes.length} 個あります。図を2つに分けます`); if (roots > 1) w.push(`いちばん上が ${roots} つに分かれています。まとめる言葉を1つ足します`); if (lone.length) w.push(`「${lone.map(n => n.label).join('」「')}」は枝が1本だけです。分ける意味があるか見直します`);
        verdict($(el, '.res'), !t.nodes.length ? '' : w.length ? 'warn' : 'ok', !t.nodes.length ? '1行に1つ、「- 」で書きます。' : w.length ? '<b>見直す所</b>：' + w.map(esc).join(' ／ ') : `✓ 箱 ${t.nodes.length} 個、深さ ${deep} 段。空白2つの字下げが、枝の1段になります。`); };
      ta.oninput = run; ta.value = TREE0[0];
      $(el, '.s2').replaceWith(seg(['左から右', '上から下'], i => { dir = i ? 'TD' : 'LR'; run(); }).el);
      $(el, '.s1').replaceWith(seg(['組織の図', '原因を分ける図'], i => { ta.value = TREE0[i]; run(); }).el); }),
    desc:'字下げした箇条書きは、そのまま<b>枝分かれの図</b>（組織図・ロジックツリー）の元になります。先に箇条書きで抜けと重なりを直し、図にするのは最後にすると早く終わります。枝が1本しかない箱は、分ける意味が無いしるしです。',
    prompt:'「待ち時間が長い」原因を、字下げした箇条書きで3段まで分けて。同じ段の中で、重なりと抜けが無いようにして。まず箇条書きだけを出し、私が直してから、Mermaid の flowchart LR に変えて。', ...src(['Mermaid：Flowcharts', 'https://mermaid.js.org/syntax/flowchart.html']) },
  { name:'予定表の図で、遅れの広がりを見る', en:'Gantt chart', h:500, wide:true, tags:['体験'],
    demo:kt(`<style>
.nx-documents-gt{ display:grid; gap:4px; padding:12px 14px; border-radius:4px; background:var(--surface); color:var(--text); }
.nx-documents-gt > div{ display:grid; grid-template-columns:7em 130px minmax(0, 1fr); gap:4px 14px; align-items:center; font-size:13.5px; }
.nx-documents-gt .step{ display:grid; grid-template-columns:44px 1fr 44px; align-items:center; text-align:center; font-weight:700; }
.nx-documents-gt .step button{ width:44px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:700 16px var(--font); cursor:pointer; }
.nx-documents-gt .step button:disabled{ opacity:.4; cursor:default; }
.nx-documents-gt .lane{ position:relative; height:30px; border-radius:3px; background:var(--surface-2); overflow:hidden; }
.nx-documents-gt .lane i{ position:absolute; top:0; bottom:0; } .nx-documents-gt .lane .off{ background:color-mix(in srgb, var(--text) 9%, transparent); }
.nx-documents-gt .lane .bar{ top:5px; bottom:5px; border-radius:3px; background:var(--accent); } .nx-documents-gt .lane .bar.key{ background:var(--warn); }
.nx-documents-gt .lane .due{ width:2px; background:var(--bad); }
.nx-documents-gt .lg{ display:flex; flex-wrap:wrap; gap:4px 16px; padding-top:6px; color:var(--muted); font-size:13px; } .nx-documents-gt .lg i{ display:inline-block; width:12px; height:12px; margin-inline-end:5px; border-radius:2px; vertical-align:-1px; }
@media (max-width:600px){ .nx-documents-gt > div:not(.lg){ grid-template-columns:minmax(0, 1fr) 130px; padding-bottom:6px; } .nx-documents-gt .lane{ grid-column:1 / -1; } }
</style><label class="nx-documents-chk"><input type="checkbox" class="rest" checked>土日は休む</label><div class="nx-documents-gt"></div><div class="kt-verdict res"></div><pre class="kt-code out" aria-label="できた Mermaid の文"></pre>`),
    init:mount((el) => { const days = GT.map(g => g[2]), box = $(el, '.nx-documents-gt'), rest = $(el, '.rest'), SPAN = 31;
      box.innerHTML = GT.map(([, name], i) => `<div><span>${name}</span><span class="step"><button type="button" data-i="${i}" data-d="-1" aria-label="${name}を1日へらす">−</button><output></output><button type="button" data-i="${i}" data-d="1" aria-label="${name}を1日ふやす">＋</button></span><span class="lane"></span></div>`).join('') + '<div class="lg"><span><i style="background:var(--warn)"></i>1日遅れると、終わりも遅れる作業</span><span><i style="background:var(--accent)"></i>少し余裕がある作業</span><span><i style="background:var(--bad)"></i>締め切り</span></div>';
      const run = () => { const s = schedule(days, rest.checked), pct = (n) => (n / SPAN * 100).toFixed(2) + '%';
        const key = GT.map((_, i) => schedule(days.map((d, j) => d + (i === j ? 1 : 0)), rest.checked).end > s.end);
        $$(box, '.lane').forEach((ln, i) => { const p = s[GT[i][0]]; let h = '';
          if (rest.checked) for (let d = 0; d < SPAN; d++) if ([0, 6].includes(new Date(G0 + d * DAY).getUTCDay())) h += `<i class="off" style="left:${pct(d)};width:${pct(1)}"></i>`;
          ln.innerHTML = h + `<i class="bar${key[i] ? ' key' : ''}" style="left:${pct((p.from - G0) / DAY)};width:${pct((p.last - p.from) / DAY + 1)}"></i><i class="due" style="left:${pct((DUE - G0) / DAY + 1)}"></i>`; ln.setAttribute('role', 'img'); ln.setAttribute('aria-label', `${md(p.from)}から${md(p.last)}まで`); });
        $$(box, 'output').forEach((o, i) => { o.textContent = days[i] + '日'; }); $$(box, 'button').forEach(b => { b.disabled = +b.dataset.d < 0 ? days[b.dataset.i] <= 1 : days[b.dataset.i] >= 6; });
        const late = Math.round((s.end - DUE) / DAY);
        verdict($(el, '.res'), late > 0 ? 'bad' : 'ok', `終わるのは <b>${md(s.end)}</b>。` + (late > 0 ? `締め切りの ${md(DUE)} を <b>${late} 日</b>すぎます。` : late ? `締め切りの ${md(DUE)} まで、あと ${-late} 日あります。` : `締め切りの ${md(DUE)} ちょうどで、余裕がありません。`) + `縮めるなら、「${GT.filter((_, i) => key[i]).map(g => g[1]).join('」「')}」から考えます。`);
        $(el, '.out').textContent = 'gantt\n  dateFormat YYYY-MM-DD\n' + (rest.checked ? '  excludes weekends\n' : '') + '  section 冊子づくり\n' + GT.map(([id, name, , pre], i) => `  ${name} :${id}, ${pre.length ? 'after ' + pre.join(' ') : iso(G0)}, ${days[i]}d`).join('\n'); };
      $$(box, 'button').forEach(b => { b.onclick = () => { const i = +b.dataset.i; days[i] = Math.max(1, Math.min(6, days[i] + +b.dataset.d)); run(); }; }); rest.onchange = run; run(); }),
    desc:'<b>ガントチャート</b>は、作業を横の棒で並べ、いつからいつまでかを見せる図です。棒が長い作業ではなく、<b>遅れると終わりの日まで動く作業</b>（オレンジの棒）に気をつけます。Mermaid では <code>after a</code> と書くと、前の作業が動いた時に、後ろの日付も自動で動きます。',
    prompt:'次の作業を Mermaid の gantt にして。始まりは 2027-01-12、土日は休み（excludes weekends）。前の作業を待つ物は日付ではなく after で書いて。（作業名・日数・何を待つかを並べる）。終わりの日と、遅れると全体が遅れる作業も教えて。', ...src(['Mermaid：Gantt diagrams', 'https://mermaid.js.org/syntax/gantt.html']) },
  { name:'どの図で描く？', en:'Choose a diagram', h:400, wide:true, tags:['クイズ'],
    demo:kt('<div class="dc-qs qz"></div><div class="kt-verdict res"></div>'),
    init:mount((el) => sorter(el, [
      ['申しこみを受けて、書類がそろっていれば受付、足りなければ連絡する', 0, '「もし〜なら」で道が分かれる話は、流れ図が向いています。'],
      ['お客さんの画面・サーバー・メールの係が、だれからだれへ何を送るか', 1, '出てくる人や機械が3つ以上あり、順番に送り合う話です。縦の線で相手を、横の矢印で送る物を表します。'],
      ['「受付待ち・対応中・完了・取り消し」と、注文の様子が変わっていく', 2, '1つの物の様子（状態）が、何をきっかけに変わるかを描く図です。'],
      ['「会員」と「予約」と「部屋」の表が、どうつながっているか', 3, '1人の会員に予約がいくつも付く、のような「1つに、いくつ」を描く図です。'],
      ['注文を取り消せるのは、どの時点までか', 2, '「対応中」から「取り消し」へ矢印があるか無いかで、答えが見えます。'],
    ], ['流れ図', '順番の図', '状態の図', 'つながりの図'])),
    desc:'同じ仕事でも、<b>何を確かめたいか</b>で図の種類が変わります。Mermaid の名前は、流れ図が <code>flowchart</code>、順番の図が <code>sequenceDiagram</code>、状態の図が <code>stateDiagram-v2</code>、つながりの図が <code>erDiagram</code>。AI には、図の名前と「この図で確かめたい事」を一緒に伝えます。',
    prompt:'この仕組みの説明（貼る）を図にしたい。流れ図・順番の図・状態の図・つながりの図のうち、どれが向いているかを、理由と一緒に1つ選んで。選んだ図を Mermaid で書き、図から読み取れない事も3つ挙げて。', ...src(['Mermaid：Sequence diagrams', 'https://mermaid.js.org/syntax/sequenceDiagram.html'], ['Mermaid：State diagrams', 'https://mermaid.js.org/syntax/stateDiagram.html'], ['Mermaid：Entity Relationship Diagrams', 'https://mermaid.js.org/syntax/entityRelationshipDiagram.html']) },
]);
NX.add('diagram', { title:'図の種類を、名前で頼む', note:'図の名前を言うと、AI の答えが安定します。どれも Mermaid で書ける図です。', layout:'rows', items:[
  T('順番の図（シーケンス図）', 'Sequence diagram', '相手を縦の線で並べ、送る物を<b>上から順に</b>横の矢印で描く図です。送る時は実線の <code>-&gt;&gt;</code>、返事は点線の <code>--&gt;&gt;</code> で書き分けると、どこで返事を待つかが見えます。失敗した時の道も1本入れると、抜けに気づけます。',
    '予約の申しこみを Mermaid の sequenceDiagram にして。出てくるのは「お客さん・予約の画面・サーバー・メール」の4つ。送るのは ->>、返事は -->>。満室だった時の道も alt で書いて。', ['図の種類'], src(['Mermaid：Sequence diagrams', 'https://mermaid.js.org/syntax/sequenceDiagram.html'])),
  T('4つに分ける図（象限の図）', 'Quadrant chart', '縦と横に1つずつものさしを置き、物を4つの場所に分ける図です。Mermaid では <code>quadrantChart</code> と書き、位置は0から1の数で決めます。<b>両方のものさしが似ていると、斜めに1列に並ぶだけ</b>になるので、別々の見方を選びます。',
    'この8つの作業（貼る）を、Mermaid の quadrantChart にして。横は「かかる手間」、縦は「効果」。位置の数字は仮なので、なぜその位置にしたかを表で並べて。私が直した数字で、もう一度描いて。', ['図の種類'], src(['Mermaid：Quadrant Chart', 'https://mermaid.js.org/syntax/quadrantChart.html'])),
  T('図に、言い切りの題名を付ける', 'Figure title & caption', '図や表には、<b>示している内容を一言で表す題名</b>を付けます。「図1 受付の流れ」より「図1 確認が2回あるため、受付に時間がかかる」のほうが、見る所が伝わります。国の公用文の手引も、分かりやすい位置に標題や短い説明を付けるとしています。',
    'この資料の図と表（一覧を貼る）に、題名を付けて。形は「図1 〜」「表1 〜」で、見て分かってほしい事を30字以内の文で言い切って。本文から参照されていない図があれば、教えて。', ['言葉'], src(BUNKA)),
  T('色だけで分けない図', 'Not by color alone', '白黒で印刷すると、赤い箱と緑の箱は同じ灰色になります。<b>形・線の種類・文字</b>も一緒に変えると、色が見分けにくい人にも、白黒の紙でも伝わります。例えば「止まる所」は、赤くするだけでなく「停止」と書きます。',
    'この Mermaid の図（貼る）で、色だけで区別している所を見つけて。形（四角・丸・ひし形）、線（実線・点線）、文字を使って、白黒で印刷しても分かる図に直して。', ['見やすさ']),
] });

/* ---------- スライド ---------- */
const TALK0 = '# 受付の待ち時間を半分にします\n<!-- おはようございます。今日は、受付の待ち時間を半分にする案をお話しします。先に結論です。確認を2回から1回に減らします。 -->\n\n---\n\n# 確認が2回あり、1人に8分かかる\n- 受付で1回\n- 窓口でもう1回\n<!-- 先週、受付の横で時間を計りました。1人にかかる時間は、平均で8分です。そのうち3分は、同じ書類を2回見ている時間でした。朝の9時から10時までは、待つ人が12人まで増えます。立って待つ人も多く、案内の係が声をかけて回っています。 -->\n\n---\n\n# 窓口の確認だけにする\n- 受付は、番号札を渡すだけ\n<!-- そこで、受付での確認をやめて、番号札を渡すだけにします。書類は窓口で1回だけ見ます。 -->\n\n---\n\n# 来月の1週間だけ、試させてください\n<!-- お願いは1つです。来月の最初の1週間だけ、この形を試させてください。待った時間を毎日記録し、次の会議で結果を報告します。 -->';
const mmss = (min) => { const s = Math.round(min * 60); return `${Math.floor(s / 60)}分${String(s % 60).padStart(2, '0')}秒`; };
NX.into('slides', '触って理解する', [
  { name:'話す時間を、1枚ずつ計算する', en:'Talk timing', h:480, wide:true, tags:['体験'],
    demo:kt(`<style>
.nx-documents-tk{ display:grid; align-content:start; } .nx-documents-tk > div{ display:grid; gap:5px; padding:10px 14px; font-size:13.5px; line-height:1.55; } .nx-documents-tk > div + div{ border-top:1px solid var(--border); }
.nx-documents-tk span{ display:flex; justify-content:space-between; gap:10px; color:var(--muted); font-size:13px; } .nx-documents-tk u{ display:block; height:8px; border-radius:2px; background:var(--accent); text-decoration:none; } .nx-documents-tk .long u{ background:var(--warn); }
</style><div class="dc-ctl"><b>持ち時間</b><input type="range" class="lim" min="1" max="20" step="1" value="1" aria-label="発表の持ち時間（分）"><em></em><b>1分に話す量</b><input type="range" class="wpm" min="200" max="400" step="10" value="300" aria-label="1分に話す字数"><em></em></div><div class="dc-two"><textarea class="kt-in mono src" spellcheck="false" aria-label="スライドの原稿と、話す言葉"></textarea><div class="nx-documents-tk"></div></div><div class="kt-verdict res"></div>`),
    init:mount((el) => { const ta = $(el, '.src'), lim = $(el, '.lim'), wpm = $(el, '.wpm'); ta.value = TALK0;
      const run = () => { const L = +lim.value, S = +wpm.value; lim.nextElementSibling.textContent = L + '分'; wpm.nextElementSibling.textContent = S + '字';
        const list = ta.value.replace(/\r/g, '').split(/^\s*---\s*$/m).filter(s => s.trim()).map(s => { const note = [...s.matchAll(/<!--([\s\S]*?)-->/g)].map(m => m[1]).join('').replace(/\s/g, ''), d = DCC.slides(s.replace(/<!--[\s\S]*?-->/g, '') || '#')[0] || { title:'' }; return { title:d.title, n:[...note].length }; });
        const total = list.reduce((a, s) => a + s.n, 0), min = total / S, max = Math.max(1, ...list.map(s => s.n)), none = list.filter(s => !s.n).length, ave = total / (list.length || 1);
        $(el, '.nx-documents-tk').innerHTML = list.map((s, i) => `<div class="${s.n > ave * 1.8 ? 'long' : ''}"><b>${i + 1}. ${esc(s.title || '（見出しなし）')}</b><u style="width:${Math.max(1, s.n / max * 100)}%"></u><span><em style="font-style:normal">話す言葉 ${s.n}字</em><em style="font-style:normal">${mmss(s.n / S)}</em></span></div>`).join('');
        const room = L - min; verdict($(el, '.res'), room < 0 ? 'bad' : room < L * .1 || none ? 'warn' : 'ok', `合わせて <b>${mmss(min)}</b>。` + (room < 0 ? `持ち時間を <b>${mmss(-room)}</b> すぎます。およそ ${Math.ceil(-room * S)} 字へらします。` : room < L * .1 ? '時間ぎりぎりです。スライドを送る間や言い直しの分が入りません。' : `あと ${mmss(room)} あります。質問の時間に使えます。`) + (none ? ` 話す言葉が無いスライドが ${none} 枚あります。` : '')); };
      ta.oninput = lim.oninput = wpm.oninput = run; run(); }),
    desc:'<code>&lt;!-- 話す言葉 --&gt;</code> は、Marp で<b>発表者のノート</b>になる書き方です。この見本は、ノートの字数を「1分に話す量」で割ります。300字は計算の出発点にすぎないので、自分の声で1分読んで測った字数に変えます。オレンジの棒は、ほかの枚よりずっと長い所です。',
    prompt:'この発表の原稿（貼る）を、持ち時間5分に収めて。私は1分に280字話す。スライドごとに、話す言葉の字数と秒数を表にして。長すぎる枚は、言葉を減らす案と2枚に分ける案の両方を出して。最後の30秒は質問用に空けて。', ...src(['Marp CLI：発表者のノートの書き出し', 'https://github.com/marp-team/marp-cli#readme']) },
]);
NX.add('slides', { title:'作る・映す・配る', note:'作った後に困りやすい所を、先に知っておくための項目です。', layout:'rows', items:[
  T('Marp の PowerPoint は、文字を直せない', 'Marp PPTX export', 'Marp で書き出した PowerPoint は、ふつう<b>各ページが絵</b>になっていて、開いても文字を直せません。直せる形で出す <code>--pptx-editable</code> は試験中の機能で、LibreOffice が要り、見た目の再現が落ち、発表者のノートも付きません。人に直してもらう資料には、最初から PowerPoint で作るほうが向いています。',
    'このスライドは、あとで同僚が PowerPoint で文字を直す。Marp で作ってよいか、PowerPoint のファイルとして作るべきかを、直しやすさ・見た目・手間の3つで比べて。すすめる方を1つ選んで。', ['気をつける'], src(['Marp CLI：PowerPoint への変換', 'https://github.com/marp-team/marp-cli#readme'])),
  T('全部のスライドを一度に直す', 'Slide master', '<b>スライドマスター</b>は、書体・色・ロゴの位置などをまとめて決めておく、大元のスライドです。1か所直すと、それを使う全部の枚に効きます。枚を作り始める前に決めておくと、あとの手直しが減ります。AI には「マスターで変えて」と頼みます。',
    'この PowerPoint の見た目をそろえて。見出しと本文の書体・大きさ・色は、1枚ずつではなくスライドマスターで変えて。マスターを使っていない枚と、個別に色を変えてある所の一覧も出して。', ['道具'], src(['Microsoft サポート：スライド マスターとは', 'https://support.microsoft.com/ja-jp/office/b9abb2a0-7aef-4257-a14e-4329c904da54'])),
  T('16:9 と 4:3', 'Slide size', 'スライドの横と縦の比です。いまの PowerPoint の新しい資料は <b>16:9</b>（横長）で始まり、古い投影機や印刷が中心なら 4:3 も選べます。途中で変えると、文字や図の位置がずれるので、作り始める前に会場の画面を聞きます。',
    'この発表は、会場の投影機が 4:3 だと分かった。16:9 で作ったスライドを 4:3 に変える時に、ずれやすい所の確認リストを作って。図・表・端に置いたロゴ・写真の4つに分けて。', ['大きさ'], src(['Microsoft サポート：スライドのサイズを変更する', 'https://support.microsoft.com/ja-jp/office/040a811c-be43-40b9-8d04-0de5ed79987e'])),
  T('自分にだけノートを見せる', 'Presenter view', '<b>発表者ツール</b>は、会場の画面にはスライドだけ、手元の画面にはノートを出す機能です。細かい数字や話す言葉は、スライドではなくノートに書きます。画面を丸ごと共有すると手元まで見えることがあるので、オンラインでは共有する画面を先に確かめます。',
    'このスライド（貼る）の本文から、読み上げるだけの文を全部ノートへ移して。スライドに残すのは、見出しの1文と、図か3つまでの箇条書き。1枚ごとに「スライド」と「ノート」に分けて出して。', ['話す'], src(['Microsoft サポート：ノートを発表者ツールで見る', 'https://support.microsoft.com/ja-jp/office/4de90e28-487e-435c-9401-eb49a3801257'])),
  T('1枚ずつ、ちがう題名を付ける', 'Unique slide titles', '画面を見ずに音で聞く人は、スライドの<b>題名をたよりに移動</b>します。「結果」が3枚続くと、区別が付きません。「結果（1）待ち時間」のように変えます。画面に出したくない時も、題名を消さずに見えない設定にします。',
    'このスライドの題名の一覧（貼る）を見て、同じ題名と、題名の無い枚を見つけて。題名だけを続けて読んで話が通るように、全部を1文の言い切りに直して。', ['見やすさ'], src(['Microsoft サポート：障碍のある方も利用しやすい PowerPoint', 'https://support.microsoft.com/ja-jp/office/6f7772b2-2f33-4bd2-8ca7-dae3b2b3ef25'])),
  T('配る資料は、別に作る', 'Handout', '映すスライドは文字を減らすほど伝わり、あとで読む資料は文字が無いと分かりません。<b>1つで両方をやろうとすると、どちらにも合わなくなります</b>。スライドの順番はそのままで、ノートを本文にした文書を1つ作ると、手間が少なく済みます。',
    'このスライドとノート（貼る）から、来られなかった人が読む配布資料を A4 で2枚作って。順番はスライドと同じ。「ご覧のとおり」のような、画面が無いと分からない言い方は直して。質問されそうな事を3つ、最後に足して。', ['配る']),
  T('コードを見せるスライド', 'Slidev', '<b>Slidev</b> は、Markdown で書く、開発者向けのスライドの道具です。コードの色分けや、Web の部品を中に置くのが得意で、PDF などに書き出せます。使うには Node.js が要ります。ふだんの会議の資料なら、PowerPoint や Marp で足ります。',
    'プログラミングの勉強会で使うスライドを Slidev で作りたい。始める手順と、コードを1行ずつ目立たせる見本を1枚。発表は10分、枚数は8枚まで。PDF で配る手順も書いて。', ['道具'], src(['Slidev：Getting Started', 'https://sli.dev/guide/'])),
] });

/* ---------- Word・PDF ---------- */
const TPL0 = '{{宛先}} 様\n\nこのたびは「{{講座名}}」にお申しこみいただき、ありがとうございます。\n日時：{{日時}}\n会場：{{会場}}\n持ち物：{{持ち物}}\n\n受講料は {{受講料}} 円です。{{締め切り}} までにお願いします。';
const DAT0 = '宛先: 見本 花子\n講座名: はじめての製本\n日時: 2027年1月20日（水）14時\n会場: 3階の工作室\n受講料: 2,000\n電話: 内線12';
NX.into('word-pdf', '触って理解する', [
  { name:'余白と文字の大きさで、1枚に入る量が変わる', en:'Page setup', h:430, wide:true, tags:['体験'],
    demo:kt(`<style>
.nx-documents-pg{ display:grid; grid-template-columns:minmax(0, 1fr) 190px; gap:16px; align-items:center; }
.nx-documents-a4{ justify-self:center; width:170px; aspect-ratio:210 / 297; border-radius:2px; background:var(--surface); box-shadow:0 0 0 1px var(--border); container-type:inline-size; }
.nx-documents-a4 i{ display:block; width:100%; height:100%; padding:var(--m); background:repeating-linear-gradient(to bottom, color-mix(in srgb, var(--accent) 62%, var(--surface)) 0 var(--f), transparent var(--f) var(--l)) content-box; box-sizing:border-box; }
.nx-documents-pg .kt-row{ grid-column:1 / -1; }
@media (max-width:600px){ .nx-documents-pg{ grid-template-columns:minmax(0, 1fr); } }
</style><div class="nx-documents-pg"><div class="dc-ctl"><b>余白</b><input type="range" class="m" min="10" max="40" step="1" value="30" aria-label="上下左右の余白（ミリ）"><em></em><b>文字</b><input type="range" class="p" min="9" max="14" step="0.5" value="10.5" aria-label="文字の大きさ（ポイント）"><em></em><b>行の間</b><input type="range" class="l" min="1.2" max="2.4" step="0.1" value="1.8" aria-label="行の間（文字の何倍か）"><em></em><b>本文</b><input type="range" class="c" min="400" max="8000" step="200" value="3000" aria-label="本文の字数"><em></em></div><div class="nx-documents-a4" aria-hidden="true"><i></i></div></div><div class="kt-verdict res"></div>`),
    init:mount((el) => { const [m, p, l, c] = ['.m', '.p', '.l', '.c'].map(s => $(el, s)), PT = 25.4 / 72, pg = $(el, '.nx-documents-a4 i');
      const run = () => { const M = +m.value, P = +p.value * PT, H = P * +l.value, n = +c.value; m.nextElementSibling.textContent = M + 'mm'; p.nextElementSibling.textContent = (+p.value) + 'pt'; l.nextElementSibling.textContent = (+l.value).toFixed(1) + '倍'; c.nextElementSibling.textContent = n.toLocaleString() + '字';
        const w = Math.floor((210 - 2 * M) / P + 1e-6), h = Math.floor((297 - 2 * M) / H + 1e-6), r = DCC.pages(n, w, h); const q = (mm) => (mm / 210 * 100).toFixed(2) + 'cqw';
        pg.style.setProperty('--m', q(M)); pg.style.setProperty('--f', q(P)); pg.style.setProperty('--l', q(H));
        const long = w > 45, tight = +l.value < 1.5; verdict($(el, '.res'), long || tight ? 'warn' : 'ok', `1行 <b>${w} 字</b> × <b>${h} 行</b> ＝ 1枚 ${r.per.toLocaleString()} 字。${n.toLocaleString()} 字は <b>${r.pages} 枚</b>に入ります。` + (long ? '<br>1行が長く、次の行の頭を見失いやすい形です。余白を広げるか、2段に分けます。' : '') + (tight ? '<br>行がつまっています。枚数を減らすなら、行の間より先に、文を減らします。' : '')); };
      [m, p, l, c].forEach(x => { x.oninput = run; }); run(); }),
    desc:'A4 は 210mm × 297mm、文字の <b>1pt は 1/72 インチ（約0.35mm）</b>です。余白を引いた幅を文字の大きさで割ると、1行の字数が出ます。この見本は全角の文字だけが並ぶ時の計算で、見出し・図・改行がある本物の文書では、枚数がふえます。',
    prompt:'A4 縦、余白は上下左右 25mm、本文 10.5pt の Word を作りたい。1行が40字くらい、1枚が36行くらいになるように、行の間の設定を決めて。計算の途中も見せて。できたら、実際に何字×何行になったかを数えて教えて。' },
  { name:'ひな形の穴うめと、入れ忘れ探し', en:'Mail merge', h:470, wide:true, tags:['体験'],
    demo:kt('<div class="nx-documents-two"><label>ひな形（{{ }} が穴）<textarea class="kt-in tpl" spellcheck="false"></textarea></label><label>入れる中身（名前: 値）<textarea class="kt-in dat" spellcheck="false"></textarea></label></div><div class="nx-documents-paper out"></div><div class="kt-verdict res"></div>'),
    init:mount((el) => { const a = $(el, '.tpl'), b = $(el, '.dat'); a.value = TPL0; b.value = DAT0;
      const run = () => { const d = {}; b.value.split('\n').forEach(l => { const m = l.match(/^\s*([^:：]+?)\s*[:：]\s*(.+?)\s*$/); if (m) d[m[1]] = m[2]; });
        const used = new Set(), miss = new Set(); let html = '', at = 0; for (const m of a.value.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g)){ const k = m[1], ok = Object.hasOwn(d, k); html += esc(a.value.slice(at, m.index)) + `<mark class="${ok ? '' : 'no'}">${ok ? esc(d[k]) : `入れ忘れ：${esc(k)}`}</mark>`; (ok ? used : miss).add(k); at = m.index + m[0].length; }
        $(el, '.out').innerHTML = html + esc(a.value.slice(at)); const extra = Object.keys(d).filter(k => !used.has(k));
        verdict($(el, '.res'), miss.size ? 'bad' : extra.length ? 'warn' : 'ok', (miss.size ? `<b>中身が無い穴が ${miss.size} つ</b>：${[...miss].map(esc).join('・')}。このまま送ると、読む人が困ります。` : `✓ ${used.size} つの穴が、全部うまりました。`) + (extra.length ? `<br>ひな形で使っていない中身：${extra.map(esc).join('・')}。名前の書きちがいが無いか見ます。` : '')); };
      a.oninput = b.oninput = run; run(); }),
    desc:'同じ文面を大勢に送る時は、変わる所だけを <code>{{宛先}}</code> のような<b>穴</b>にして、表の値を流しこみます（差しこみ印刷）。こわいのは、空のまま送ることと、前の人の名前が残ることです。穴の名前と表の列の名前を、機械で突き合わせると防げます。',
    prompt:'このひな形（貼る）の穴 {{ }} に、表（貼る）の1行ずつを入れて文書を作って。値が空の穴があったら文書を作らず、何行目の何が空かを一覧で出して。金額と日付は、表の文字をそのまま使い、書きかえないで。' },
]);
NX.add('word-pdf', { title:'提出する前に知っておく機能', note:'操作の名前は Microsoft のヘルプで確かめた物です。使っている版によって、場所が少しちがうことがあります。', layout:'rows', items:[
  T('黒く塗っても、文字は残る', 'Redaction', '図形の黒い四角を重ねた PDF は、下の文字がそのまま残り、検索や AI の読み取りで出てくることがあります。消すには、中身ごと取り除く<b>墨消し</b>の機能を使います。元のファイルは別に残し、出す前に、消した言葉で検索して出てこないかを確かめます。個人情報や契約の書類は、社内の担当にも見てもらいます。',
    '社外へ渡す PDF から、名前と金額を消したい。黒い図形を重ねる方法がだめな理由と、墨消しの手順、消えたかを確かめる方法（検索・コピー・文書の情報）を、チェックリストにして。', ['最重要','気をつける'], src(['Adobe Blog：「黒塗り」と「墨消し」は大違い', 'https://blog.adobe.com/jp/publish/2026/11/09/dc-redact-pdf-before-using-ai'])),
  T('出す前に、隠れた情報を消す', 'Document Inspector', 'Word・Excel・PowerPoint のファイルには、書いた人の名前・コメント・変更の記録・隠した文字が残っていることがあります。「ファイル → 情報 → 問題のチェック → <b>ドキュメントの検査</b>」で見つけて消せます。戻せない物もあるので、<b>コピーに対して</b>行います。',
    'Word の報告書を社外へ送る前の確認リストを作って。コメント・変更の記録・作成者の名前・隠し文字・文書の題名の5つを、どこで見てどう消すか。元のファイルを残す手順を最初に入れて。', ['最重要','気をつける'], src(['Microsoft サポート：ドキュメントを検査して非表示のデータと個人情報を削除する', 'https://support.microsoft.com/ja-jp/office/356b7b5d-77af-44fe-a07f-9aa4d085966f'])),
  T('直した跡を残して渡す', 'Track changes', 'Word の「校閲」にある<b>変更履歴の記録</b>を入れてから直すと、消した文字と足した文字が、人ごとの色で残ります。受け取った人は、1つずつ認めるか戻すかを選べます。AI に直してもらう時も、この形で頼むと、どこが変わったかを探さずに済みます。',
    'この Word の文書を直して。変更履歴を記録した状態で、誤字と、60字を超える文だけを直すこと。意味が変わりそうな所は直さず、コメントで質問して。最後に、直した数と、コメントの数を書いて。', ['共同作業'], src(['Microsoft サポート：Word で変更履歴を記録する', 'https://support.microsoft.com/ja-jp/office/197ba630-0f5f-4a8e-9a77-3712475e806a'])),
  T('目次は、自分で打たない', 'Automatic table of contents', '見出しのスタイルを付けておくと、「参照設定 → 目次」で目次が自動でできます。文を直した後は、目次を右クリックして<b>フィールドの更新</b>をします。更新を忘れると、ページ番号が古いまま残ります。出す直前にもう一度更新します。',
    'この Word に自動の目次を入れて。手で打ってある目次は消して。見出しに見えるのに、見出しのスタイルが付いていない行があれば、一覧にしてからスタイルを付けて。目次に出すのは見出し2まで。', ['道具'], src(['Microsoft サポート：目次を挿入する', 'https://support.microsoft.com/ja-jp/office/882e8564-0edb-435e-84b5-1d8552ccf0c0'])),
  T('図と表の番号を、自動で振る', 'Captions', '「参照設定 → <b>図表番号の挿入</b>」で付けた番号は、図を足したり消したりした後に、まとめて更新できます。手で「図3」と打つと、1つ増えるだけで後ろが全部ずれます。本文の「図3のとおり」も、相互参照で入れると一緒に直せます。',
    'この Word の図と表に、図表番号の機能で番号を付けて。手で打ってある「図1」「表1」は置きかえて。本文の「図〇」は相互参照にし、参照先が見つからない物は一覧で教えて。', ['道具'], src(['Microsoft サポート：図表番号を追加、書式設定、または削除する', 'https://support.microsoft.com/ja-jp/office/82fa82a4-f0f3-438f-a422-34bb5cef9c81'])),
  T('文字の形を、ファイルに入れて渡す', 'Embed fonts', '相手のパソコンに同じ書体が無いと、別の書体に置きかわって、改行や枚数が変わります。Word と PowerPoint は、保存の設定で<b>フォントを埋めこむ</b>ことができます。書体によっては作った人が埋めこみを許していないため、急ぐ時は PDF で渡すほうが確かです。',
    'この PowerPoint を、別のパソコンで発表する。書体が変わってくずれるのを防ぐ方法を、フォントの埋めこみ・PDF で持っていく・標準の書体に変える、の3つで比べて。それぞれの弱点と、前の日に確かめる事も書いて。', ['気をつける'], src(['Microsoft サポート：カスタム フォントを埋め込む利点', 'https://support.microsoft.com/ja-jp/office/cb3982aa-ea76-4323-b008-86670f222dbc'])),
  T('長く残すための PDF', 'PDF/A', '<b>PDF/A</b> は、何年たっても同じ見た目で開けるように決めた PDF の規格（ISO 19005）です。書体は全部ファイルの中に入れ、音・動画・プログラム・暗号化は使えません（PDF/A-1〜3 の決まり）。役所や学校の提出先が指定していることがあるので、募集の案内を先に読みます。',
    '提出先から「PDF/A で」と言われた。この Word を PDF/A で保存する手順と、ふつうの PDF とのちがい、パスワードを付けられない理由を、はじめての人向けに説明して。保存した後に、PDF/A になっているかを確かめる方法も書いて。', ['規格'], src(['米国議会図書館：PDF/A Family', 'https://www.loc.gov/preservation/digital/formats/fdd/fdd000318.shtml'])),
  T('読み上げられる PDF', 'Tagged PDF', '見出しや表の<b>しるし（タグ）</b>が入った PDF は、画面を見ない人にも、読み上げで構造が伝わります。Word から作る時は、アクセシビリティ チェックを済ませ、保存のオプションで「アクセシビリティのドキュメント構造タグ」を入れます。紙に印刷してスキャンした PDF には、しるしが入りません。',
    'この Word を、読み上げでも分かる PDF にしたい。保存する前に直す所（見出しのスタイル・図の説明・表の見出しの行・リンクの言葉）を点検して、直した所を一覧にして。保存の時に入れる設定も教えて。', ['見やすさ'], src(['Microsoft サポート：アクセシビリティの高い PDF ファイルを作成する', 'https://support.microsoft.com/ja-jp/office/064625e0-56ea-4e16-ad71-3aa33bb4b7ed'])),
  T('会社の体裁のまま、Word に変える', 'Pandoc reference doc', 'Pandoc は、見本の Word を1つ渡すと、その<b>スタイル・余白・上下の飾り</b>を使って変換します。見本の中の文章は使われません。Pandoc が作った Word を元に、スタイルだけを直して見本にするのが、いちばんうまくいく方法です。',
    'report.md を、会社の体裁の Word に変えたい。Pandoc で見本（custom-reference.docx）を作り、見出し1・見出し2・本文のスタイルを直して使う手順を書いて。私は黒い画面に慣れていないので、打つ文字と、出るはずの物を並べて。', ['道具'], Object.assign({ code:'pandoc -o custom-reference.docx --print-default-data-file reference.docx\n# できた docx のスタイルを Word で直してから\npandoc report.md --reference-doc=custom-reference.docx -o report.docx', codeLabel:'ターミナル' }, src(['Pandoc User’s Guide：--reference-doc', 'https://pandoc.org/MANUAL.html#option--reference-doc']))),
] });

/* ---------- 数式 ---------- */
NX.add('math', { title:'よく使う形の名前', note:'形の名前を知っていると、AI に「その形で」と頼めます。', layout:'rows', items:[
  T('＝ をそろえて、何行も書く', 'aligned equations', '式の変形を何行も続ける時は、<b>等号の位置を縦にそろえる</b>と、どこが変わったかを追えます。LaTeX では、そろえたい所に <code>&amp;</code>、行の終わりに <code>\\\\</code> を置きます。1行に1つだけ変形させると、まちがいも見つけやすくなります。',
    'この計算（貼る）を、LaTeX の aligned で、＝ をそろえて1行に1つずつ変形して。行の右に、何をしたか（両辺を2で割る、など）を日本語で書いて。暗算で飛ばした行を作らないで。', ['書き方'], Object.assign({ code:'\\begin{aligned}\n2x + 6 &= 10 \\\\\n2x &= 4 \\\\\nx &= 2\n\\end{aligned}', codeLabel:'LaTeX' }, src(['KaTeX：Supported Functions', 'https://katex.org/docs/supported.html']))),
  T('場合分けの大かっこ', 'cases', '「6時間以上なら1000円、それより短ければ500円」のように、<b>条件で答えが変わる式</b>を、大きなかっこ1つでまとめる形です。条件に抜けや重なりがあると式として成り立たないので、境目（ちょうど6時間の時）がどちらに入るかを確かめます。',
    'この料金の決まり（貼る）を、LaTeX の cases で1つの式にして。境目の値がどちらに入るかを、以上・未満で書き分けて。条件に抜けや重なりがあれば、式にする前に教えて。', ['書き方'], Object.assign({ code:'f(t) = \\begin{cases}\n1000 & (t \\ge 6) \\\\\n500 & (t < 6)\n\\end{cases}', codeLabel:'LaTeX' }, src(['KaTeX：Supported Functions', 'https://katex.org/docs/supported.html']))),
  T('行列のかっこ', 'matrix', '数を縦と横に並べた<b>行列</b>は、かっこの形で名前が変わります。丸いかっこが <code>pmatrix</code>、角のかっこが <code>bmatrix</code>、縦の線が <code>vmatrix</code>。写真から起こしてもらった時は、行と列の数が元と同じかを最初に数えます。',
    'この写真の行列を LaTeX の bmatrix にして。何行・何列かを先に書き、写真の数と合っているか確かめてから式を出して。読みにくい数があれば、推測せずに「？」と書いて。', ['書き方'], Object.assign({ code:'\\begin{bmatrix}\n1 & 2 \\\\\n3 & 4\n\\end{bmatrix}', codeLabel:'LaTeX' }, src(['KaTeX：Supported Functions', 'https://katex.org/docs/supported.html']))),
  T('単位は立てて、すき間を空ける', 'Units in roman type', '数式では、<b>文字で表す量（m や t）は斜め、単位（m や s）は立てた文字</b>で書き分けます。同じ m でも、重さの記号と、長さの単位の区別が付くからです。数と単位の間は少し空けます。LaTeX では <code>5\\,\\mathrm{kg}</code> と書きます。',
    'この LaTeX の式（貼る）で、単位が斜めの字になっている所を \\mathrm で直して。数と単位の間には \\, を入れて。量の記号（m・t・v）は斜めのまま残し、直した所を一覧にして。', ['決まり'], src(['NIST：SI Unit rules and style conventions', 'https://physics.nist.gov/cuu/Units/checklist.html'])),
  T('GitHub で、式を1つの枠に書く', 'Math code block', '<code>$$</code> のほかに、<code>```math</code> で囲む書き方があります。中の記号が Markdown の強調などとぶつかりにくく、何行もある式に向いています。GitHub は、MathJax という道具で式を表示しています。',
    'この README の式を、GitHub の ```math の枠に直して。文の中の短い式は $…$ のまま。貼った時に表示がくずれやすい記号（_ や *）が残っていないかも見て。', ['道具'], src(['GitHub Docs：数式を書く', 'https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions'])),
] });

/* ---------- AI に頼む ---------- */
const CHK0 = '# 新しい受付の進め方（案）\n\n**目的**：受付の待ち時間を短くします。\n説明会は、2027年1月20日（火）に行います。\n申しこみは2月30日までである。\n流れは図2のとおりです。\n図1 受付の流れ\n担当は〇〇さん、費用は（要確認）です。';
function lastCheck(text){
  const out = [], add = (n, k, t) => out.push({ n, k, t }), L = text.replace(/\r/g, '').split('\n'), caps = new Set(), refs = [];
  L.forEach((l, i) => { const n = i + 1;
    for (const m of l.matchAll(/〇〇|○○|××|XX+|TODO|要確認|確認中|\{\{[^}]*\}\}|【[^】]*(?:入れる|記入|未定)[^】]*】/g)) add(n, 'bad', `「${m[0]}」が残っています`);
    for (const m of l.matchAll(/(?:(\d{4})年)?(\d{1,2})月(\d{1,2})日(?:[（(]([日月火水木金土])[）)])?/g)){ const y = +(m[1] || 2028), d = new Date(Date.UTC(y, m[2] - 1, +m[3])); if (d.getUTCMonth() !== m[2] - 1 || d.getUTCDate() !== +m[3]) add(n, 'bad', `「${m[0]}」は、こよみに無い日です`); else if (m[1] && m[4] && DOW[d.getUTCDay()] !== m[4]) add(n, 'bad', `「${m[0]}」の曜日がちがいます。正しくは（${DOW[d.getUTCDay()]}）です`); }
    if (/\*\*[^*]+\*\*|^#{1,6}\s|^\s*\|.*\|\s*$/.test(l)) add(n, 'warn', 'Markdown の記号があります。Word やメールに貼ると、そのまま出ます');
    const c = l.match(/^\s*([図表])\s*(\d+)[\s　：:．.]/); if (c) caps.add(c[1] + c[2]); else for (const m of l.matchAll(/([図表])\s*(\d+)/g)) refs.push([n, m[1] + m[2]]);
  });
  refs.forEach(([n, r]) => { if (!caps.has(r)) add(n, 'bad', `「${r}」が、文書の中に見つかりません`); });
  const s = L.map((l, i) => [i + 1, l.trim()]), pol = s.filter(([, l]) => /(です|ます|ません|ました|でした|ください)。?$/.test(l)), pla = s.filter(([, l]) => /(である|だ|った|ない)。?$/.test(l) && !/(です|ます)。?$/.test(l));
  if (pol.length && pla.length) (pol.length >= pla.length ? pla : pol).forEach(([n]) => add(n, 'warn', pol.length >= pla.length ? 'ここだけ「だ・である」の文です' : 'ここだけ「です・ます」の文です'));
  return out.sort((a, b) => a.n - b.n);
}
const V1 = '受付は9時に始めます。\n番号札は1人1枚です。\n書類は3種類そろえてください。\n足りない書類は、7日以内に出せば受け付けます。\n受付の後、2階の窓口へ進みます。';
const V2 = '受付は9時に始まります。\n番号札は1人1枚です。\n必要な書類をそろえてください。\n受付の後、3階の窓口へ進みます。\nご不明な点は、係におたずねください。';
const sents = (t) => t.replace(/\r/g, '').split(/(?<=。)|\n/).map(x => x.trim()).filter(Boolean), nums = (t) => (t.match(/\d[\d,.]*/g) || []).map(x => x.replace(/[,.]+$/, ''));
const near = (a, b) => { const g = (s) => { const o = new Set(); for (let i = 0; i < s.length - 1; i++) o.add(s.slice(i, i + 2)); return o; }, A = g(a), B = g(b); let n = 0; A.forEach(x => { if (B.has(x)) n++; }); return 2 * n / ((A.size + B.size) || 1); };
function compare(a, b){
  const A = sents(a), B = sents(b), left = A.filter(x => !B.includes(x)), right = B.filter(x => !A.includes(x)), pairs = [];
  left.slice().forEach(x => { let best = -1, s = .45; right.forEach((y, i) => { const v = near(x, y); if (v > s){ s = v; best = i; } }); if (best >= 0){ pairs.push([x, right[best]]); right.splice(best, 1); left.splice(left.indexOf(x), 1); } });
  return { gone:left, born:right, pairs, same:A.filter(x => B.includes(x)).length };
}
NX.into('ai', '触って理解する', [
  { name:'出す前の、うっかり探し', en:'Preflight check', h:470, wide:true, tags:['体験'],
    demo:kt('<textarea class="kt-in src" rows="8" spellcheck="false" aria-label="確かめる文書" style="font-size:13.5px;line-height:1.8"></textarea><ul class="nx-documents-list out"></ul><div class="kt-verdict res"></div>'),
    init:mount((el) => { const ta = $(el, '.src'); ta.value = CHK0;
      const run = () => { const r = lastCheck(ta.value), bad = r.filter(x => x.k === 'bad').length; $(el, '.out').innerHTML = r.map(x => `<li class="${x.k}"><b>${x.n} 行目</b><span>${esc(x.t)}</span></li>`).join('') || '<li class="ok"><b>✓</b><span>この見本で探せるうっかりは、見つかりません。</span></li>';
        verdict($(el, '.res'), bad ? 'bad' : r.length ? 'warn' : 'ok', bad ? `<b>${bad} か所</b>は、このまま出すと困ります。直すと、一覧から消えます。` : r.length ? 'まちがいとは限りません。出す場所に合わせて決めます。' : '✓ 次は人の目で、中身（数字・名前・約束）を読みます。機械は、内容の正しさまでは見ていません。'); };
      ta.oninput = run; run(); }),
    desc:'曜日のまちがい、こよみに無い日、うめ忘れの「〇〇」、無い図への参照は、<b>機械のほうが確実に見つけます</b>。読み返しは中身に使い、形の点検は道具に任せます。AI にも同じ項目を渡せますが、曜日は計算をまちがえることがあるので、カレンダーでも見ます。',
    prompt:'この文書（貼る）を、出す前に点検して。見るのは①うめ忘れ（〇〇・要確認）②日付と曜日の食いちがい③本文にある図表の番号と、実際の図表④文の終わり方の混ざり。直さずに、行・見つけた事・直す案の表で出して。曜日はプログラムで計算して。' },
  { name:'書き直しで消えた文を見つける', en:'Compare two versions', h:480, wide:true, tags:['体験'],
    demo:kt('<div class="nx-documents-two"><label>前の版<textarea class="kt-in a" spellcheck="false"></textarea></label><label>AI が直した版<textarea class="kt-in b" spellcheck="false"></textarea></label></div><ul class="nx-documents-list out"></ul><div class="kt-verdict res"></div>'),
    init:mount((el) => { const a = $(el, '.a'), b = $(el, '.b'); a.value = V1; b.value = V2;
      const run = () => { const r = compare(a.value, b.value), li = (k, t, x) => `<li class="${k}"><b>${t}</b><span>${x}</span></li>`;
        const diff = (x, y) => { const p = nums(x), q = nums(y), lost = p.filter(n => !q.includes(n)), got = q.filter(n => !p.includes(n)); return lost.length || got.length ? `<br><b style="color:var(--bad)">数字：${lost.map(esc).join('・') || 'なし'} → ${got.map(esc).join('・') || 'なし'}</b>` : ''; };
        const hot = r.pairs.filter(([x, y]) => diff(x, y));
        $(el, '.out').innerHTML = r.gone.map(x => li('bad', '消えた', esc(x))).join('') + r.pairs.map(([x, y]) => li(diff(x, y) ? 'bad' : 'warn', '変わった', esc(x) + ' → ' + esc(y) + diff(x, y))).join('') + r.born.map(x => li('warn', '足された', esc(x))).join('') || li('ok', '同じ', '文は1つも変わっていません。');
        verdict($(el, '.res'), r.gone.length || hot.length ? 'bad' : r.pairs.length + r.born.length ? 'warn' : 'ok', `そのままの文 ${r.same}・変わった文 ${r.pairs.length}・消えた文 ${r.gone.length}・足された文 ${r.born.length}。` + (r.gone.length || hot.length ? '<b>消えた文と、変わった数字</b>は、わざとかどうかを1つずつ確かめます。' : '')); };
      a.oninput = b.oninput = run; run(); }),
    desc:'「読みやすくして」と頼むと、AI は言葉だけでなく、<b>条件や数字まで落とす</b>ことがあります。この見本は、2つの版を文ごとに比べ、消えた文と変わった数字を先に出します。「7日以内なら受け付ける」のような例外は、短くする時にいちばん消えやすい所です。',
    prompt:'この文書（貼る）を読みやすく直して。ただし、数字・日付・条件（〜の場合、〜以内）は1つも減らさないこと。直した後に、前の版と比べて「消えた文」「変わった数字」「足した文」を表にして。どれも無ければ「なし」と書いて。' },
]);
NX.into('ai', '頼み方', [
  T('良い見本を1つ渡す', 'Give an example', '「丁寧に」「見やすく」と言うより、<b>前に通った報告書を1つ渡す</b>ほうが、長さ・見出しの細かさ・言葉の硬さが一度に伝わります。中の名前と金額は消してから渡します。「形だけまねて、中身は使わないで」と書き足すと、古い数字の混ざりを防げます。',
    '前の報告書（名前と金額は消してある）を貼るので、見出しの並び・1節の長さ・文の終わり方をまねて、今回のメモから新しい報告書を作って。前の報告書の事実や数字は、1つも使わないで。', ['最重要']),
  T('読む人の役で、質問してもらう', 'Reader role-play', '書いた本人は、説明が足りない所に気づけません。「はじめて読む新人として」「お金を決める部長として」と役を決め、<b>直させずに質問だけ</b>を出してもらうと、抜けている話が見つかります。答えられなかった質問が、次に書き足す所です。',
    'あなたは、この手順書（貼る）をはじめて読む新人です。文章は直さず、「ここで手が止まる」という所を、行の場所と質問の形で10個出して。答えが別の行に書いてある物は、その行も教えて。', ['確かめる']),
  T('文に、元の資料の番号を付けさせる', 'Trace to source', '渡した資料に [1] [2] と番号を付け、<b>書いた文ごとに、どの資料から取ったか</b>を書いてもらう頼み方です。番号の無い文は、AI が足した文だとすぐ分かります。番号が付いていても、中身が合っているかは元を開いて確かめます。',
    '資料を3つ、[1][2][3] の番号を付けて貼る。これだけを使って A4 1枚の報告を書いて。1文ごとに、終わりに資料の番号を付けて。資料に無い事を書く時は [推測] と付けて。最後に、使わなかった資料の内容も3行で。', ['確かめる']),
]);
})();
