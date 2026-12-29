/* python — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT, { verdict, term } = PYX;
const DAY = '2026年12月29日', PD = (t, u) => [['Python ドキュメント（' + t + '）', 'https://docs.python.org/3/library/' + u]];
// 見本に共通の見た目。押す所は44px以上、文字は12px以上
const CSS = `<style>
.nx-python .kt-seg button, .nx-python .kt-in{ min-height:44px; }
.nx-python .kt-seg button{ min-width:44px; padding:6px 12px; font-size:13px; }
.nx-python label.nx-python-f{ display:flex; flex-wrap:wrap; gap:6px 10px; align-items:center; font-size:13px; font-weight:700; }
.nx-python label.nx-python-f .kt-in{ flex:1 1 150px; }
.nx-python textarea.kt-in{ resize:vertical; font-size:13px; line-height:1.8; }
.nx-python input[type=range]{ width:100%; height:44px; margin:0; accent-color:var(--accent); }
.nx-python .pt-chk label{ min-height:44px; align-items:center; }
.nx-python .pt-chk input{ margin:0; }
.nx-python-rows{ border-radius:4px; background:var(--surface); color:var(--text); }
.nx-python-rows > *{ display:grid; grid-template-columns:minmax(6.5em, 1fr) minmax(0, 2.4fr); gap:4px 12px; align-items:baseline; padding:9px 14px; font-size:13px; line-height:1.6; }
.nx-python-rows > * + *{ border-top:1px solid var(--border); }
.nx-python-rows b{ font-weight:700; } .nx-python-rows code{ padding:0; background:none; font:13px/1.6 var(--mono); overflow-wrap:anywhere; }
.nx-python-rows .hot{ background:color-mix(in srgb, var(--bad) 10%, var(--surface)); }
.nx-python-rows .good{ background:color-mix(in srgb, var(--ok) 10%, var(--surface)); }
.nx-python-big{ padding:14px; border-radius:4px; background:var(--surface); color:var(--text); font:700 20px/1.5 var(--mono); overflow-wrap:anywhere; }
.nx-python-big small{ display:block; font:500 13px/1.6 var(--font); color:var(--muted); }
.nx-python-src{ margin:0; border-radius:4px; background:var(--surface); color:var(--text); overflow:hidden; }
.nx-python-src > div{ padding:2px 14px; font:13px/1.8 var(--mono); white-space:pre-wrap; overflow-wrap:anywhere; }
.nx-python-src > .on{ background:color-mix(in srgb, var(--accent) 16%, var(--surface)); box-shadow:inset 4px 0 0 var(--accent); }
.nx-python-src > .off{ color:var(--muted); }
.nx-python-bars{ display:grid; gap:8px; }
.nx-python-bars > div{ display:grid; grid-template-columns:3.4em minmax(0, 1fr) 7.4em; gap:10px; align-items:center; font-size:13px; }
.nx-python-bars i{ display:block; position:relative; height:18px; border-radius:3px; background:color-mix(in srgb, var(--stage-ink) 12%, transparent); overflow:hidden; }
.nx-python-bars i > u{ position:absolute; inset:0 auto 0 0; background:var(--ok); }
.nx-python-bars .end i > u{ background:var(--bad); }
.nx-python-bars i > s{ position:absolute; top:0; bottom:0; width:3px; background:var(--stage-ink); }
.nx-python-tries{ display:grid; gap:6px; }
.nx-python-tries > div{ display:flex; flex-wrap:wrap; gap:4px 12px; justify-content:space-between; padding:8px 14px; border-radius:4px; background:var(--surface); color:var(--text); font-size:13px; line-height:1.6; }
.nx-python-tries .good{ background:color-mix(in srgb, var(--ok) 14%, var(--surface)); }
.nx-python-tries .bad{ background:color-mix(in srgb, var(--bad) 9%, var(--surface)); }
</style>`;
const box = (h) => CSS + '<div class="kt nx-python">' + h + '</div>', RES = '<div class="kt-verdict res" aria-live="polite"></div>';
const put = (el, sel, labels, fn, at) => { const s = seg(labels, fn, at || 0); $(el, sel).replaceWith(s.el); return s; };

/* ---------- 数の表示（Python の書式と round と同じ結果にする。実際の Python 3.14.3 の出力と比べた） ---------- */
// x を小数 d けたにする。ちょうど真ん中なら偶数へ（Python と同じ）。JS の toFixed(100) は誤差のない値を返す
function pyFix(x, d){ const b = BigInt(Math.abs(x).toFixed(100).replace('.', '')), p = 10n ** BigInt(100 - d), h = p / 2n; let q = b / p; const r = b % p; if (r > h || (r === h && q % 2n === 1n)) q++; const t = q.toString().padStart(d + 1, '0'); return (x < 0 ? '-' : '') + (d ? t.slice(0, -d) + '.' + t.slice(-d) : t); }
// 書いてある十進の数字のまま四捨五入（Decimal の ROUND_HALF_UP）
function halfUp(s, d){ const m = String(s).match(/^(-?)(\d+)(?:\.(\d*))?$/), f = (m[3] || '').padEnd(d + 1, '0'); let q = BigInt(m[2] + f.slice(0, d)); if (+f[d] >= 5) q++; const t = q.toString().padStart(d + 1, '0'); return m[1] + (d ? t.slice(0, -d) + '.' + t.slice(-d) : t); }
const comma = (s) => s.replace(/^(-?)(\d+)/, (m, a, b) => a + b.replace(/\B(?=(\d{3})+$)/g, ','));

/* ================= 環境 ================= */
// [版, 最初に出た年月, 終わりの年月] devguide の表
const REL = [['3.15', 2026, 10, 2031, 10], ['3.14', 2025, 10, 2030, 10], ['3.13', 2024, 10, 2029, 10], ['3.12', 2023, 10, 2028, 10], ['3.11', 2022, 10, 2027, 10], ['3.10', 2021, 10, 2026, 10]];
NX.into('env', '触って理解する', [
  { name:'その Python は、いつまで使える？', en:'Python version lifecycle', wide:true, tags:['体験'], h:470,
    demo:box('<label class="nx-python-f"><span class="at"></span><input type="range" class="when" min="0" max="60" step="1" value="0" aria-label="調べる年月"></label><div class="nx-python-bars bars"></div>' + RES),
    init:(el) => { const W = $(el, '.when'), M0 = 2021 * 12 + 9, M1 = 2031 * 12 + 10;
      const run = () => { const now = 2026 * 12 + 11 + +W.value, y = Math.floor(now / 12), m = now % 12 + 1, label = `${y}年${m}月`; $(el, '.at').textContent = `調べる年月：${label}`; W.setAttribute('aria-valuetext', label);
        const rows = REL.map(([v, y0, m0, y1, m1]) => { const a = y0 * 12 + m0 - 1, z = y1 * 12 + m1 - 1, left = z - now; return { v, a, z, left }; });
        $(el, '.bars').innerHTML = rows.map(r => `<div class="${r.left < 0 ? 'end' : ''}"><b>${r.v}</b><i aria-hidden="true"><u style="left:${(r.a - M0) / (M1 - M0) * 100}%;width:${(r.z - r.a) / (M1 - M0) * 100}%"></u><s style="left:calc(${(now - M0) / (M1 - M0) * 100}% - 1px)"></s></i><span>${r.left < 0 ? '終わった' : r.left < 12 ? `あと${r.left}か月` : `あと約${Math.floor(r.left / 12)}年`}</span></div>`).join('');
        const end = rows.filter(r => r.left < 0).map(r => r.v), near = rows.filter(r => r.left >= 0 && r.left < 12).map(r => r.v);
        verdict($(el, '.res'), near.length ? 'warn' : 'ok', `${label}：${end.length ? `<b>${end.join('・')}</b> は、安全の直しも出ません。` : ''}${near.length ? `<b>${near.join('・')}</b> は1年以内に終わります。新しい版へ移す準備をします。` : end.length === rows.length ? 'この表の版は、全部終わっています。' : '残りの版は、まだ1年以上あります。'}`); };
      W.oninput = run; run(); },
    desc:'Python の1つの版は、出てから<b>約5年</b>で終わります。終わった版には、安全の直しも出ません。棒の右の端が終わりの時期、たての線が選んだ年月です。3.10 は2026年10月に終わりました。会社のパソコンや借りているサーバーの版を、ときどき確かめます。',
    prompt:'このプロジェクトが使っている Python の版を調べて。サポートがいつ終わるかを公式の表で確かめ、1年以内に終わるなら、新しい版へ上げる手順と、動かなくなりそうな所を挙げて。',
    source:[['Python Developer’s Guide（Status of Python versions）', 'https://devguide.python.org/versions/']], checked:DAY },
]);
NX.add('env', { title:'版と環境で迷わないために', layout:'rows', items:[
  { name:'今どの Python が動いているか', en:'sys.executable', tags:['最重要'],
    desc:'パソコンに Python がいくつも入っていると、思っていない物が動く事があります。<code>sys.executable</code> は<b>今動いている Python の場所</b>です。<code>sys.prefix != sys.base_prefix</code> が True なら、仮想環境の中で動いています。「入れたのに無いと言われる」時に、まず見ます。',
    prompt:'入れたはずのライブラリが見つからない。今動いている Python の場所と版、仮想環境の中かどうか、requests が入っているかを1回で表示する短いスクリプトを書いて、結果の読み方も教えて。',
    code:'import sys\n\nprint(sys.version)\nprint(sys.executable)\nprint("仮想環境の中:", sys.prefix != sys.base_prefix)', codeLabel:'Python', source:PD('venv', 'venv.html'), checked:DAY },
  { name:'3.15 で変わった、文字コードの初めの設定', en:'UTF-8 by default', tags:['注意'],
    desc:'3.15 から、<code>encoding=</code> を書かずに <code>open()</code> すると、どの OS でも <b>UTF-8</b> で読み書きします。3.14 までの日本語の Windows では cp932 でした。<b>同じスクリプトが、版を上げると文字化けやエラーになる</b>事があります。いつも <code>encoding=</code> を書けば、どちらの版でも同じに動きます。',
    prompt:'このスクリプトを Python 3.14 と 3.15 の両方で同じように動かしたい。open・read_text・write_text のうち encoding が書かれていない所を全部挙げ、読むファイルに合う文字コードを書き足して。',
    code:'# どの版でも同じ動きになる\ntext = Path("memo.txt").read_text(encoding="utf-8")\nold = Path("old.csv").read_text(encoding="cp932")', codeLabel:'Python', source:[['What’s New In Python 3.15', 'https://docs.python.org/3/whatsnew/3.15.html']], checked:DAY },
  { name:'道具を1回だけ借りる', en:'uvx',
    desc:'<code>uvx 道具の名前</code> は、道具を<b>別の小さな環境</b>に用意して動かします。プロジェクトのライブラリとは混ざりません。コードの点検やファイルの変換など、たまに使う道具に向きます。似た名前の偽物があるので、名前は公式の説明から写します。',
    prompt:'uvx で ruff を動かして、このフォルダの Python のコードを点検して。直す前に、見つかった事を「まちがい」と「書き方の好み」に分けて説明して。',
    code:'uvx ruff check .', codeLabel:'ターミナル', source:[['uv のドキュメント（道具を使う）', 'https://docs.astral.sh/uv/guides/tools/']], checked:DAY },
  { name:'プロジェクトの Python の版を決める', en:'uv python pin',
    desc:'<code>uv python pin 3.14</code> と打つと、<code>.python-version</code> というファイルに版が書かれ、次からその版で動きます。無い版は uv が用意します。<b>自分のパソコンとサーバーで版がちがって動かない</b>、という失敗を防げます。このファイルは Git に入れます。',
    prompt:'このプロジェクトの Python を 3.14 にそろえたい。uv python pin と pyproject.toml の requires-python の書き方、GitHub Actions でも同じ版を使う設定を教えて。',
    code:'uv python pin 3.14\nuv run python --version', codeLabel:'ターミナル', source:[['uv のドキュメント（Python を入れる）', 'https://docs.astral.sh/uv/guides/install-python/']], checked:DAY },
  { name:'書き方の点検と、形の整え', en:'Ruff', tags:['道具'],
    desc:'Ruff は、使っていない import やまちがいやすい書き方を見つけ（<code>ruff check</code>）、字下げや空白をそろえる（<code>ruff format</code>）道具です。AI が書いたコードを受け取った時、<b>動かす前に1回通す</b>と、よくある見落としが減ります。計算の中身が正しいかまでは分かりません。',
    prompt:'このフォルダの Python のコードに ruff check と ruff format をかけて。自動で直した所と、自分で決める必要がある所を分けて報告して。動きが変わる直しは、先に知らせて。',
    code:'uvx ruff check --fix .\nuvx ruff format .', codeLabel:'ターミナル', source:[['Ruff のドキュメント', 'https://docs.astral.sh/ruff/']], checked:DAY },
] });

/* ================= コードを読む要点 ================= */
const TRY = [
  ['"120"', 'value = int("120")', [0, 1, 4, 5, 6, 7, 8], [['ok', '読めました: 120'], ['', '終わりの片づけ'], ['', '次の処理へ']], 'ok', 'エラーが無いので <code>except</code> は通らず、<code>else</code> に進みます。<code>finally</code> はいつも通ります。'],
  ['"120円"', 'value = int("120円")', [0, 1, 2, 3, 6, 7, 8], [['', "数字ではありません: invalid literal for int() with base 10: '120円'"], ['', '終わりの片づけ'], ['', '次の処理へ']], 'warn', '<code>ValueError</code> を <code>except</code> が受け止めたので、止まらずに次の処理へ進みます。'],
  ['None', 'value = int(None)', [0, 1, 6, 7], [['', '終わりの片づけ'], ['err', "TypeError: int() argument must be a string, a bytes-like object or a real number, not 'NoneType'"]], 'bad', '起きたのは <code>TypeError</code> で、<code>except ValueError</code> の相手ではありません。片づけだけをして、<b>そこで止まります</b>。'],
];
const NUMS = [['1234567.891', 'total'], ['0.0834', 'rate'], ['7', 'n'], ['2.5', 'x']];
NX.into('read', '触って理解する', [
  { name:'f 文字列の書式を組み立てる', en:'Format spec', wide:true, tags:['体験'], h:430,
    demo:box('<span class="s1"></span><div class="kt-row"><b class="pt-k">小数</b><span class="s2"></span></div><div class="pt-chk"><label><input type="checkbox" class="cm" checked> 3けたごとにコンマ</label><label><input type="checkbox" class="pc"> ％にする</label><label><input type="checkbox" class="zp"> 8けたになるまで 0 で埋める</label></div><div class="nx-python-big" aria-live="polite"><small class="sp"></small><span class="out"></span></div>' + RES),
    init:(el) => { let i = 0, d = 0; const on = (c) => $(el, c).checked;
      const run = () => { const [raw, name] = NUMS[i], x = +raw, pct = on('.pc'), cm = on('.cm'), zp = on('.zp'), int = !/\./.test(raw) && !pct && d === 0;
        const spec = (zp ? '08' : '') + (cm ? ',' : '') + (int ? '' : '.' + d) + (pct ? '%' : int ? '' : 'f');
        let s = pyFix(pct ? x * 100 : x, d); if (cm) s = comma(s); if (pct) s += '%';
        if (zp && s.length < 8){ if (cm){ let k = pyFix(pct ? x * 100 : x, d); while ((comma(k) + (pct ? '%' : '')).length < 8) k = '0' + k; s = comma(k) + (pct ? '%' : ''); } else s = s.padStart(8, '0'); }
        $(el, '.sp').textContent = `${name} = ${raw}　→　f"{${name}${spec ? ':' + spec : ''}}"`; $(el, '.out').textContent = s;
        verdict($(el, '.res'), pct && x > 1 ? 'warn' : '', pct && x > 1 ? '％の書式は<b>100倍してから</b>記号を付けます。もう％の数になっている値に使うと、けたがずれます。' : x === 2.5 && d === 0 && !pct ? '2.5 が 3 ではなく 2 になりました。ちょうど真ん中は偶数のほうへ丸めるためです（下の「丸めると1円ずれる」）。' : '「:」の後ろが書式です。元の値は変わらず、<b>見せ方だけ</b>が変わります。'); };
      put(el, '.s1', NUMS.map(n => n[0]), (k) => { i = k; run(); }); put(el, '.s2', ['0けた', '1けた', '2けた'], (k) => { d = k; run(); });
      $$(el, 'input').forEach(x => x.onchange = run); },
    desc:'<code>{total:,.0f}</code> のように、{ } の中の<b>「:」の後ろ</b>に見せ方を書きます。<code>,</code> はコンマ、<code>.2f</code> は小数2けた、<code>.1%</code> は％、<code>03</code> は 007 のような0埋めです。連番のファイル名や金額の表示で、よく使います。',
    prompt:'この集計結果の表示を整えて。金額は 1,234,567円、割合は 8.3%、連番は 001 の形にする。f 文字列の書式で書き、それぞれの記号の意味をコメントで1行ずつ付けて。',
    source:PD('書式指定', 'string.html#formatspec'), checked:DAY, verify:'表示の規則は、Python 3.14.3 の実際の出力と比べて確かめました。' },
  { name:'丸めると1円ずれる', en:'round() vs ROUND_HALF_UP', wide:true, tags:['体験','注意'], h:430,
    demo:box('<label class="nx-python-f">丸める数 <input class="kt-in mono num" value="2.5" inputmode="decimal" aria-label="丸める数"></label><span class="s1"></span><div class="nx-python-rows rows"></div>' + RES),
    init:(el) => { let d = 0; const N = $(el, '.num');
      const run = () => { const s = N.value.trim(); if (!/^-?\d{1,9}(\.\d{1,9})?$/.test(s)){ $(el, '.rows').innerHTML = ''; return verdict($(el, '.res'), 'warn', '2.5 のような、半角の数字を入れてください。'); }
        const a = pyFix(+s, d), b = halfUp(s, d), rep = d ? String(+a) + (Number.isInteger(+a) ? '.0' : '') : String(BigInt(a)), same = +a === +b, q = ['1', '0.1', '0.01'][d];
        $(el, '.rows').innerHTML = `<div class="${same ? '' : 'hot'}"><b>round</b><span><code>round(${esc(s)}${d ? ', ' + d : ''})</code> → <b>${rep}</b></span></div><div class="good"><b>四捨五入</b><span><code>Decimal("${esc(s)}").quantize(Decimal("${q}"), ROUND_HALF_UP)</code> → <b>${b}</b></span></div>`;
        verdict($(el, '.res'), same ? 'ok' : 'bad', same ? 'この数では、どちらも同じです。2.5・1.005・2.675 でも試してください。' : '<b>結果がちがいます。</b>お金の計算は <code>Decimal</code> を使い、丸め方を自分で決めます。'); };
      put(el, '.s1', ['整数に', '小数1けた', '小数2けた'], (k) => { d = k; run(); }, 0); N.oninput = run; },
    desc:'<code>round()</code> は、学校で習う四捨五入とちがいます。ちょうど真ん中の時は<b>偶数のほう</b>へ丸め、<code>round(2.5)</code> は 2 です。さらに、小数は中でわずかにずれて記録されるので、<code>round(2.675, 2)</code> は 2.67 になります。<b>税や請求の計算</b>では <code>Decimal</code> を文字から作ります。',
    prompt:'請求書の計算をする Python のコードを点検して。float と round() を使っている所を挙げ、Decimal と ROUND_HALF_UP を使う形に直して。2.5、1.005、2.675 の3つで、直す前と後の結果をくらべて。',
    source:[['Python ドキュメント（round）', 'https://docs.python.org/3/library/functions.html#round'], ['Python ドキュメント（decimal）', 'https://docs.python.org/3/library/decimal.html']], checked:DAY },
  { name:'try の中を、どの順に通る？', en:'try / except / else / finally', wide:true, tags:['体験'], h:520,
    demo:box('<div class="kt-row"><b class="pt-k">int( ) に渡す値</b><span class="s1"></span></div><div class="nx-python-src src"></div><div class="pt-term tm" aria-live="polite"></div>' + RES),
    init:(el) => put(el, '.s1', TRY.map(t => esc(t[0])), (k) => { const [, line, on, out, cls, msg] = TRY[k];
      const L = ['try:', '    ' + line, 'except ValueError as e:', '    print("数字ではありません:", e)', 'else:', '    print("読めました:", value)', 'finally:', '    print("終わりの片づけ")', 'print("次の処理へ")'];
      $(el, '.src').innerHTML = L.map((t, i) => `<div class="${on.includes(i) ? 'on' : 'off'}">${esc(t)}${on.includes(i) ? '<span class="sr-only">（通る）</span>' : ''}</div>`).join(''); term($(el, '.tm'), out); verdict($(el, '.res'), cls, msg); }),
    desc:'色の付いた行が、実際に通った行です。<code>except</code> は<b>名前を書いたエラーだけ</b>を受け止めます。<code>else</code> は、うまくいった時だけ。<code>finally</code> は、どちらでも必ず通ります。受け止めるエラーを広げすぎると本当の原因が隠れるので、名前をはっきり書きます。',
    prompt:'このスクリプトの except を点検して。except: や except Exception: で広く受け止めている所を、起こりうるエラーの名前に直して。飛ばしたファイルの名前と理由は、最後にまとめて表示して。',
    source:[['Python チュートリアル（エラーと例外）', 'https://docs.python.org/3/tutorial/errors.html']], checked:DAY, verify:'3つの結果は、Python 3.14.3 で動かして確かめました。' },
]);
NX.add('read', { title:'つまずきやすい書き方', note:'エラーが出ないのに結果がおかしい時は、この中に原因がある事が多いです。', layout:'rows', items:[
  { name:'代入しても、コピーにはならない', en:'Shared reference', tags:['注意','最重要'],
    desc:'<code>b = a</code> は、同じリストに<b>2つ目の名札を付けるだけ</b>です。b に足すと、a も変わります。別の物にしたい時は <code>a.copy()</code>、中にもリストが入っているなら <code>copy.deepcopy(a)</code> を使います。元のデータを残して加工する時に大事です。',
    prompt:'元のリストを変えないつもりのコードなのに、元のデータまで変わってしまう。同じリストを指している代入を探して、copy か deepcopy のどちらが要るかを理由つきで直して。',
    code:'a = [1, 2]\nb = a\nb.append(3)\nprint(a)       # [1, 2, 3]  a も変わった\n\nc = a.copy()\nc.append(4)\nprint(a)       # [1, 2, 3]  a は変わらない', codeLabel:'Python', source:PD('copy', 'copy.html'), checked:DAY },
  { name:'引数の初めの値に [] を書かない', en:'Mutable default argument', tags:['注意'],
    desc:'<code>def add(x, items=[])</code> の <code>[]</code> は、<b>最初に1回だけ作られ、使い回されます</b>。2回目に呼ぶと、前の中身が残っています。初めの値は <code>None</code> にして、関数の中で新しく作ります。AI のコードでも、ときどき見つかります。',
    prompt:'このコードの関数で、引数の初めの値に [] や {} を使っている所を探して。None を使う形に直し、2回続けて呼んで中身が混ざらない事を確かめるテストも書いて。',
    code:'def add(x, items=None):\n    if items is None:\n        items = []\n    items.append(x)\n    return items', codeLabel:'Python', source:[['Python チュートリアル（引数のデフォルト値）', 'https://docs.python.org/3/tutorial/controlflow.html#default-argument-values']], checked:DAY },
  { name:'「0」と「無い」は、別の物', en:'Truthiness / is None', tags:['注意'],
    desc:'<code>if not stock:</code> は、<b>0・空の文字・空のリスト・None の全部</b>で成り立ちます。「在庫が0個」と「在庫の記録が無い」を分けたい時は、<code>if stock is None:</code> と書きます。反対に、文字の <code>"0"</code> や空白だけの文字は「ある」と見なされます。',
    prompt:'このコードの if 文で、0 と「データが無い」を同じに扱ってしまう所を探して。is None で分けるべき所を直し、0・空の文字・None の3つで動きをくらべて。',
    code:'stock = 0\nif stock is None:\n    print("記録が無い")\nelif stock == 0:\n    print("在庫が0個")', codeLabel:'Python', source:PD('真理値の判定', 'stdtypes.html#truth-value-testing'), checked:DAY },
  { name:'番号つき・2つ同時のくり返し', en:'enumerate / zip',
    desc:'番号が要る時は <code>enumerate(names, start=1)</code>、2つの並びを組にする時は <code>zip(names, scores)</code> です。zip は、数がちがうと<b>短いほうに合わせて、だまって終わります</b>。<code>strict=True</code> を付けると、数がちがう時に ValueError で止まります。',
    prompt:'名前のリストと点数のリストを組にして、1から始まる番号つきで表示する Python のコードを書いて。2つの数がちがう時は、気づけるように止めて。',
    code:'for i, name in enumerate(names, start=1):\n    print(i, name)\n\nfor name, score in zip(names, scores, strict=True):\n    print(name, score)', codeLabel:'Python', source:PD('zip', 'functions.html#zip'), checked:DAY },
  { name:'ひとまとまりの値に、名前を付ける', en:'dataclass',
    desc:'商品名・値段・在庫のように、いつも一緒に使う値は <code>@dataclass</code> でまとめます。<code>item[1]</code> ではなく <code>item.price</code> と書けるので、<b>どの値かを読みまちがえません</b>。必要な値を忘れると、作る時にエラーで分かります。型は注意書きで、ちがう型を入れても止まりません。',
    prompt:'商品のデータを辞書のリストで持っているこのコードを、dataclass に書き直して。名前・値段・在庫（初めは0）を持たせ、print した時の見え方も例で示して。',
    code:'from dataclasses import dataclass\n\n@dataclass\nclass Item:\n    name: str\n    price: int\n    stock: int = 0\n\nprint(Item("ペン", 120))\n# Item(name=\'ペン\', price=120, stock=0)', codeLabel:'Python', source:PD('dataclasses', 'dataclasses.html'), checked:DAY },
  { name:'数をかぞえる専用の道具', en:'Counter',
    desc:'同じ物がいくつあるかは、<code>collections.Counter</code> で1行で数えられます。<code>most_common(3)</code> で多い順の上から3つを取れます。アンケートの答え、ファイルの拡張子、メモの中の言葉など、<b>まず全体の内訳を見たい時</b>に便利です。',
    prompt:'このフォルダの下にあるファイルを拡張子ごとに数えて、多い順に表示する Python スクリプトを、pathlib と Counter で書いて。拡張子の大文字と小文字は同じ物として数えて。',
    code:'from collections import Counter\nfrom pathlib import Path\n\nkinds = Counter(p.suffix.lower() for p in Path("photos").rglob("*") if p.is_file())\nfor ext, n in kinds.most_common():\n    print(ext, n)', codeLabel:'Python', source:PD('Counter', 'collections.html#collections.Counter'), checked:DAY },
] });

/* ================= ファイルとフォルダ ================= */
const RULES = { '画像':['.jpg', '.png', '.webp'], '書類':['.pdf', '.txt', '.docx'], '表':['.csv', '.xlsx'] };
const NORM = [['半角カナ', 'ｶﾞｲﾄﾞ'], ['全角の英数字', 'ＡＢＣ１２３'], ['Mac の濁点', 'か\u3099いと\u3099'], ['丸数字・記号', '①㈱㎝'], ['全角の空白', 'まめ　商店']];
NX.into('files', '触って理解する', [
  { name:'拡張子ごとに仕分ける', en:'Sort files into folders', wide:true, tags:['体験','最重要'], h:560,
    demo:box('<label class="nx-python-f">フォルダの中のファイル（1行に1つ）</label><textarea class="kt-in mono fl" rows="6" aria-label="フォルダの中のファイル">請求書.pdf\n写真1.JPG\n写真2.png\n売上.csv\nメモ.txt\n動画.mp4</textarea><div class="pt-chk"><label><input type="checkbox" class="lw" checked> <span>拡張子を小文字にしてからくらべる（<code>.lower()</code>）</span></label></div><div class="nx-python-rows rows" aria-live="polite"></div>' + RES),
    init:(el) => { const run = () => { const low = $(el, '.lw').checked, files = $(el, '.fl').value.split('\n').map(s => s.trim()).filter(Boolean), g = { '画像':[], '書類':[], '表':[], 'その他':[] };
        files.forEach(f => { const i = f.lastIndexOf('.'), e = i > 0 ? f.slice(i) : '', k = Object.keys(RULES).find(n => RULES[n].includes(low ? e.toLowerCase() : e)) || 'その他'; g[k].push(f); });
        const miss = low ? [] : g['その他'].filter(f => Object.values(RULES).flat().includes((f.match(/\.[^.]+$/) || [''])[0].toLowerCase()));
        $(el, '.rows').innerHTML = Object.entries(g).map(([k, v]) => `<div class="${k === 'その他' && miss.length ? 'hot' : ''}"><b>${k}</b><span>${v.length ? v.map(esc).join('<br>') : '（なし）'}</span></div>`).join('');
        verdict($(el, '.res'), miss.length ? 'bad' : 'ok', miss.length ? `<b>${esc(miss.join('・'))}</b> が「その他」に入りました。<code>.JPG</code> と <code>.jpg</code> は、別の文字としてくらべられます。` : `${files.length} 個のファイルの行き先です。この一覧を見て確かめてから、動かします。`); };
      $(el, '.fl').oninput = run; $(el, '.lw').onchange = run; run(); },
    desc:'ダウンロードのフォルダを、画像・書類・表に分ける定番の自動化です。スマホやカメラの写真は <code>.JPG</code> と大文字の事があるので、<b>小文字にそろえてからくらべます</b>。チェックを外すと、もれる様子が見られます。移す先に同じ名前がある時は、上書きせずに飛ばします。',
    prompt:'downloads フォルダのファイルを、拡張子で「画像・書類・表・その他」のフォルダに分ける Python スクリプトを書いて。大文字の拡張子も同じに扱い、同じ名前があれば飛ばして知らせる。初めは表示だけの試し運転にして。',
    code:'from pathlib import Path\n\nfolder = Path("downloads")\nRULES = {"画像": {".jpg", ".png"}, "書類": {".pdf", ".txt"}, "表": {".csv", ".xlsx"}}\nDRY_RUN = True  # 一覧を確かめてから False にする\n\nfor p in sorted(folder.iterdir()):\n    if not p.is_file():\n        continue\n    name = next((k for k, exts in RULES.items() if p.suffix.lower() in exts), "その他")\n    target = folder / name / p.name\n    if target.exists():\n        print("同じ名前があるので飛ばす:", p.name)\n        continue\n    print(p.name, "→", name)\n    if not DRY_RUN:\n        target.parent.mkdir(exist_ok=True)\n        p.rename(target)', codeLabel:'Python', source:PD('pathlib', 'pathlib.html'), checked:DAY },
  { name:'見た目が同じなのに、別の文字', en:'Unicode normalization', wide:true, tags:['体験','注意'], h:440,
    demo:box('<span class="s1"></span><label class="nx-python-f">調べる文字 <input class="kt-in tx" aria-label="調べる文字"></label><div class="nx-python-rows rows" aria-live="polite"></div>' + RES),
    init:(el) => { const X = $(el, '.tx'), code = (s) => [...s].slice(0, 8).map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')).join(' ') + ([...s].length > 8 ? ' …' : '');
      const run = () => { const s = X.value, a = s.normalize('NFC'), b = s.normalize('NFKC'), row = (n, t) => `<div class="${t !== s ? 'good' : ''}"><b>${n}</b><span>「${esc(t)}」 len は ${[...t].length}<br><code>${code(t)}</code></span></div>`;
        $(el, '.rows').innerHTML = row('そのまま', s) + row('NFC', a) + row('NFKC', b);
        verdict($(el, '.res'), a !== s ? 'bad' : b !== s ? 'warn' : 'ok', a !== s ? '濁点が別の文字になっています。見た目は同じでも、<code>==</code> でくらべると False です。<b>NFC</b> でくっつきます。' : b !== s ? '<b>NFKC</b> にすると、半角カナや全角の英数字がふつうの形にそろいます。丸数字などは形が変わるので、元の文字も残しておきます。' : 'どの形でも同じです。上のボタンで、変わる例を見られます。'); };
      put(el, '.s1', NORM.map(n => n[0]), (k) => { X.value = NORM[k][1]; run(); }, 2); X.oninput = run; },
    desc:'同じに見える文字でも、中の番号がちがう事があります。古い Mac などから来たファイル名では、「が」が<b>「か」と濁点の2文字</b>に分かれている事があります。探す・くらべる・まとめる前に <code>unicodedata.normalize()</code> でそろえます。NFC はくっつけるだけ、NFKC は全角と半角もそろえます。',
    prompt:'2つの名簿を名前で突き合わせたいのに、同じ人が一致しない。unicodedata.normalize の NFKC と前後の空白の削除でそろえてからくらべるコードにして。そろえた事で変わった名前は、元の表記と並べて一覧にして。',
    code:'import unicodedata\n\ndef clean(text):\n    return unicodedata.normalize("NFKC", text).strip()\n\nprint(clean("ＡＢＣ１２３ "))  # ABC123\nprint(clean("ｶﾞｲﾄﾞ"))        # ガイド', codeLabel:'Python', source:PD('unicodedata', 'unicodedata.html'), checked:DAY },
]);
NX.add('files', { before:'ファイル操作の言葉', title:'ファイル整理の、よくある作業', note:'どれも、先に<b>コピーしたフォルダ</b>で試してから使います。', layout:'rows', items:[
  { name:'更新した月のフォルダに分ける', en:'Group by modified date',
    desc:'<code>p.stat().st_mtime</code> で、ファイルが最後に変わった日時が分かります。これを「2026-04」の形にすれば、月ごとに分けられます。<b>コピーや編集で日時が変わる</b>ので、写真を撮った日で分けたい時は、写真の中の撮影日（Exif）を読みます。',
    prompt:'photos フォルダの写真を、撮影した年と月（2026-04 の形）のフォルダに分ける Python スクリプトを書いて。撮影日は Exif から読み、無い時だけ更新日を使う。どちらを使ったかも表示して、初めは試し運転にして。',
    code:'from datetime import datetime\nfrom pathlib import Path\n\nfor p in sorted(Path("photos").glob("*.jpg")):\n    day = datetime.fromtimestamp(p.stat().st_mtime)\n    print(p.name, "→", f"{day:%Y-%m}/{p.name}")', codeLabel:'Python', source:PD('Path.stat', 'pathlib.html#pathlib.Path.stat'), checked:DAY },
  { name:'中身が同じファイルを見つける', en:'Find duplicates by hash', tags:['便利'],
    desc:'名前がちがっても、中身が同じかは<b>ハッシュ</b>（中身から計算する短い指紋）でくらべられます。<code>hashlib.file_digest()</code> は 3.11 から使えます。まず大きさでしぼってから計算すると速くなります。<b>自動で消さず</b>、一覧を見て決めます。',
    prompt:'photos フォルダの下から、中身がまったく同じファイルの組を見つけて CSV に書き出す Python スクリプトを書いて。先に大きさでしぼって、同じ大きさの物だけ SHA-256 を計算して。消す処理は入れないで。',
    code:'import hashlib\nfrom collections import defaultdict\nfrom pathlib import Path\n\ngroups = defaultdict(list)\nfor p in Path("photos").rglob("*"):\n    if p.is_file():\n        with p.open("rb") as f:\n            groups[hashlib.file_digest(f, "sha256").hexdigest()].append(p)\n\nfor same in groups.values():\n    if len(same) > 1:\n        print("同じ中身:", [p.name for p in same])', codeLabel:'Python', source:PD('hashlib', 'hashlib.html#hashlib.file_digest'), checked:DAY },
  { name:'空いている名前を探して保存', en:'Avoid overwriting',
    desc:'<code>report.xlsx</code> がすでにあれば <code>report_2.xlsx</code>、それもあれば <code>report_3.xlsx</code> に保存します。<b>前の結果を上書きで失わない</b>ための、小さな関数です。Windows の <code>rename</code> は、同じ名前があると FileExistsError で止まりますが、Mac や Linux ではだまって置き換わります。',
    prompt:'結果を保存する時に、同じ名前のファイルがあれば _2、_3 と番号を付けて保存する関数を足して。元のファイルは変えない。3回続けて動かして、3つのファイルができる事を確かめて。',
    code:'def free_name(path):\n    if not path.exists():\n        return path\n    n = 2\n    while (new := path.with_name(f"{path.stem}_{n}{path.suffix}")).exists():\n        n += 1\n    return new', codeLabel:'Python', source:PD('Path.rename', 'pathlib.html#pathlib.Path.rename'), checked:DAY },
  { name:'日付つきの控えを取ってから始める', en:'Timestamped backup', tags:['最重要'],
    desc:'ファイルを変えるスクリプトの最初に、フォルダごと ZIP にして控えを取ります。<code>shutil.make_archive()</code> なら1行です。名前に日時を入れると、前の控えを上書きしません。控えは<b>変えるフォルダの外</b>に置き、1回は開いて、中身がある事を確かめます。',
    prompt:'このスクリプトの最初に、対象のフォルダを backup フォルダへ日時つきの ZIP で控える処理を足して。控えに失敗したら、先へ進まずに止める。控えの中のファイルの数が元と同じかも確かめて。',
    code:'import shutil\nfrom datetime import datetime\n\nstamp = datetime.now().strftime("%Y%m%d_%H%M%S")\npath = shutil.make_archive(f"backup/photos_{stamp}", "zip", "photos")\nprint("控え:", path)', codeLabel:'Python', source:PD('make_archive', 'shutil.html#shutil.make_archive'), checked:DAY },
  { name:'古い ZIP の、日本語の名前が化ける', en:'metadata_encoding', tags:['注意'],
    desc:'古い Windows の道具で作った ZIP を開くと、<code>写真.txt</code> が <code>Ä╩É^.txt</code> のようになる事があります。3.11 からは、開く時に <code>metadata_encoding="cp932"</code> と書けば直ります。<b>読む時だけ</b>の設定で、ファイルの中身の文字化けとは別の話です。',
    prompt:'この ZIP を Python で開くと、日本語のファイル名が文字化けする。metadata_encoding を使って正しい名前で取り出すコードを書いて。取り出す前に、名前の一覧だけを表示して確かめられるようにして。',
    code:'import zipfile\n\nwith zipfile.ZipFile("old.zip", metadata_encoding="cp932") as z:\n    print(z.namelist())\n    z.extractall("out")', codeLabel:'Python', source:PD('zipfile', 'zipfile.html'), checked:DAY },
  { name:'場所を取っているファイルを探す', en:'Largest files',
    desc:'<code>p.stat().st_size</code> は大きさ（バイト）です。大きい順に並べて上から20個を見ると、パソコンの空きを増やす手がかりになります。ここでも<b>探すだけ</b>にして、消すかどうかは自分で決めます。アプリやシステムのフォルダは対象にしません。',
    prompt:'指定したフォルダの下で、大きいファイルの上位20個を「大きさ（MB）・更新日・場所」の表で表示する Python スクリプトを書いて。読めないフォルダは飛ばして数を知らせる。消す処理は入れないで。',
    code:'from pathlib import Path\n\nfiles = [p for p in Path("photos").rglob("*") if p.is_file()]\nfor p in sorted(files, key=lambda p: p.stat().st_size, reverse=True)[:20]:\n    print(f"{p.stat().st_size / 1024 / 1024:,.1f} MB", p)', codeLabel:'Python', source:PD('Path.stat', 'pathlib.html#pathlib.Path.stat'), checked:DAY },
  { name:'使い終わると消える作業場所', en:'TemporaryDirectory',
    desc:'途中のファイルは <code>tempfile.TemporaryDirectory()</code> の中に作ります。<code>with</code> を抜けると<b>フォルダごと自動で消える</b>ので、片づけ忘れがありません。残したい結果は、抜ける前に外へ移します。スクリプトを試す時の、にせのファイル置き場にも向きます。',
    prompt:'このスクリプトが途中で作るファイルを、tempfile の一時フォルダに置くように直して。最後の結果だけを out フォルダへ移し、途中でエラーになっても余分なファイルが残らない事を確かめて。',
    code:'import tempfile\nfrom pathlib import Path\n\nwith tempfile.TemporaryDirectory() as d:\n    work = Path(d)\n    (work / "test.csv").write_text("a,b\\n1,2\\n", encoding="utf-8")\n    # ここで使う\n# with を抜けると、フォルダごと消えている', codeLabel:'Python', source:PD('tempfile', 'tempfile.html'), checked:DAY },
  { name:'Path だけでコピーと移動', en:'Path.copy / Path.move', tags:['新しい'],
    desc:'3.14 から、<code>Path("photos").copy("photos_copy")</code> のように、<b>Path だけでフォルダごとコピーや移動</b>ができます。<code>copy_into</code> と <code>move_into</code> は、あるフォルダの中へ入れる形です。3.13 までの Python では動かないので、その時は <code>shutil</code> を使います。',
    prompt:'このスクリプトの shutil.copytree と shutil.move を、Python 3.14 から使える Path.copy と Path.move に書き直せるか調べて。動かす予定の Python の版を先に確かめ、3.13 以前なら shutil のままにして。',
    code:'from pathlib import Path\n\nPath("photos").copy("photos_copy")\nPath("report.pdf").move_into("done")  # done フォルダは先に作っておく', codeLabel:'Python 3.14 から', source:PD('Path.copy', 'pathlib.html#pathlib.Path.copy'), checked:DAY },
] });

/* ================= CSV・Excel ================= */
const WD1 = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], FM = ['%Y-%m-%d', '%Y年%m月%d日', '%Y%m%d_%H%M%S', '%m/%d (%a)', '%Y-%M-%d'];
const MEAN = { Y:'年（4けた）', y:'年（下2けた）', m:'月', d:'日', H:'時（24時間）', M:'分', S:'秒', a:'曜日（英語の短い形）', j:'1月1日から何日目' };
NX.into('data', '触って理解する', [
  { name:'日付の書式を組み立てる', en:'strftime', wide:true, tags:['体験'], h:470,
    demo:box('<label class="nx-python-f">日付と時刻 <input type="datetime-local" class="kt-in dt" value="2026-04-07T09:05" aria-label="日付と時刻"></label><span class="s1"></span><label class="nx-python-f">書式 <input class="kt-in mono fm" aria-label="書式" spellcheck="false"></label><div class="nx-python-big" aria-live="polite"><small class="sp"></small><span class="out"></span></div>' + RES),
    init:(el) => { const F = $(el, '.fm'), D = $(el, '.dt'), p2 = (n) => String(n).padStart(2, '0');
      const run = () => { const m = D.value.match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/), f = F.value; if (!m) return verdict($(el, '.res'), 'warn', '日付と時刻を入れてください。');
        const u = Date.UTC(+m[1], m[2] - 1, +m[3]), V = { Y:m[1], y:m[1].slice(2), m:m[2], d:m[3], H:m[4], M:m[5], S:'00', a:WD1[(new Date(u).getUTCDay() + 6) % 7], j:String((u - Date.UTC(+m[1], 0, 1)) / 864e5 + 1).padStart(3, '0'), '%':'%' }, no = [], used = [];
        const out = f.replace(/%(.)/g, (t, c) => { if (V[c] == null){ no.push(t); return t; } if (c !== '%') used.push(c); return V[c]; });
        $(el, '.sp').textContent = `d.strftime("${f}")`; $(el, '.out').textContent = out || '（空）';
        const trap = used.includes('M') && !used.includes('H') && !used.includes('S'), bad = /[\\/:*?"<>|]/.test(out);
        verdict($(el, '.res'), trap ? 'bad' : no.length ? 'warn' : bad ? 'warn' : 'ok', trap ? '<b>%M は「分」</b>です。月は小文字の <code>%m</code>。まちがえてもエラーは出ません。' : no.length ? `この見本では ${esc(no.join(' '))} を扱っていません。公式の表で確かめてください。` : (used.length ? [...new Set(used)].map(c => `<code>%${c}</code>＝${MEAN[c]}`).join('、') : '% から始まる記号を入れてください') + '。' + (bad ? '<br><code>/</code> や <code>:</code> は、Windows のファイル名には使えません。' : '')); };
      put(el, '.s1', FM.map(esc), (k) => { F.value = FM[k]; run(); }, 1); F.oninput = run; D.oninput = run; },
    desc:'日付を文字にする時は <code>strftime()</code>、文字を日付にする時は <code>strptime()</code> で、どちらも同じ記号を使います。大文字と小文字で意味が変わり、<b>%m は月、%M は分</b>です。ファイル名には <code>%Y%m%d_%H%M%S</code> の形にすると、名前の順がそのまま日時の順になります。',
    prompt:'ログのファイル名に、動かした日時を 20260407_090503 の形で入れて。あわせて、CSV の「2026/4/7」という文字を日付として読み、「4月7日」と表示するコードも書いて。0が付かない書き方も教えて。',
    code:'from datetime import datetime\n\nd = datetime.strptime("2026/4/7 9:05", "%Y/%m/%d %H:%M")\nprint(d.strftime("%Y-%m-%d"))     # 2026-04-07\nprint(f"{d.month}月{d.day}日")     # 4月7日（0 が付かない）', codeLabel:'Python', source:PD('書式の記号の表', 'datetime.html#format-codes'), checked:DAY },
]);
NX.add('data', { before:'表のデータの言葉', title:'表をまとめる・整える', layout:'rows', items:[
  { name:'先頭の 0 が消えるのを防ぐ', en:'dtype=str', tags:['注意','最重要'],
    desc:'電話番号 <code>0312345678</code> や郵便番号 <code>0600001</code> を pandas で読むと、数として扱われ、<b>先頭の 0 が消えます</b>。計算しない番号の列は <code>dtype=str</code> で文字として読みます。一度消えて保存した 0 は戻せないので、読む時に決めておきます。',
    prompt:'この CSV を pandas で読むと、電話番号と郵便番号の先頭の 0 が消える。番号の列を文字として読むように直して。社員番号や商品コードなど、ほかにも同じ事が起きる列がないかを見て知らせて。',
    code:'df = pd.read_csv("名簿.csv", encoding="cp932",\n                 dtype={"電話": str, "郵便番号": str})', codeLabel:'Python', source:[['pandas（read_csv）', 'https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html']], checked:DAY },
  { name:'何十個もの CSV を1つにする', en:'concat', tags:['定番'],
    desc:'フォルダの CSV を順に読んでリストにため、最後に <code>pd.concat()</code> で1つにします。<b>どのファイルから来た行か</b>が分かる列を足しておくと、おかしな値を見つけた時に元へ戻れます。列の名前がファイルごとにちがうと、空らんの列が増えるので、行数と列の名前を確かめます。',
    prompt:'sales フォルダの CSV を全部読んで1つにまとめる Python スクリプトを書いて。元のファイル名の列を足す。列の名前がほかとちがうファイルがあれば、まとめずに名前を知らせる。最後に、元の行数の合計と結果の行数をくらべて。',
    code:'from pathlib import Path\nimport pandas as pd\n\nframes = []\nfor p in sorted(Path("sales").glob("*.csv")):\n    df = pd.read_csv(p, encoding="utf-8-sig")\n    df["ファイル"] = p.stem\n    frames.append(df)\n\nall_sales = pd.concat(frames, ignore_index=True)', codeLabel:'Python', source:[['pandas（concat）', 'https://pandas.pydata.org/docs/reference/api/pandas.concat.html']], checked:DAY },
  { name:'2つの表を、番号でつなぐ', en:'merge',
    desc:'売上の表に商品名を足すような作業です。Excel の XLOOKUP に当たります。<code>how="left"</code> は左の表の行を全部残します。<code>indicator=True</code> を付けると、<b>相手が見つからなかった行</b>が分かります。<code>validate</code> を書くと、番号の重なりで行が増える失敗を止められます。',
    prompt:'売上の表と商品の表を、商品番号でつないで。売上の行は全部残し、商品の表に無い番号は一覧で知らせる。商品の表に同じ番号が2回あれば止まるようにして、つなぐ前と後の行数も表示して。',
    code:'df = sales.merge(items, on="商品番号", how="left",\n                 validate="many_to_one", indicator=True)\nprint(df[df["_merge"] == "left_only"]["商品番号"].tolist())', codeLabel:'Python', source:[['pandas（merge）', 'https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.merge.html']], checked:DAY },
  { name:'空らんを 0 にする前に', en:'isna / fillna', tags:['注意'],
    desc:'「1200・空らん・800」の平均は、空らんのままなら 1000、<b>0 で埋めると約667</b> です。空らんは「0だった」のか「記録が無い」のかで、扱いが変わります。まず <code>isna().sum()</code> で数え、理由を確かめてから、埋める・除く・残すを決めます。',
    prompt:'この表の列ごとに、空らんの数と割合を出して。空らんを 0 で埋めた時、行ごと除いた時、そのままの時で、売上の合計と平均がどう変わるかを表にして。どれにするかは私が決めるので、勝手に埋めないで。',
    code:'print(df.isna().sum())            # 列ごとの空らんの数\nprint(df["売上"].mean())           # 空らんは数えない\nprint(df["売上"].fillna(0).mean()) # 0 として数える', codeLabel:'Python', source:[['pandas（欠損データ）', 'https://pandas.pydata.org/docs/user_guide/missing_data.html']], checked:DAY },
  { name:'シートを分けて書き出す', en:'ExcelWriter',
    desc:'<code>pd.ExcelWriter()</code> を使うと、1つの Excel ファイルに<b>何枚ものシート</b>を書けます。「4月」「5月」「合計」のように分けて渡す時に使います。読む時は <code>sheet_name=None</code> で、全部のシートを一度に読めます。同じ名前のファイルは置き換わるので、日付を入れた名前にします。',
    prompt:'まとめた売上の表を、店舗ごとにシートを分けた1つの Excel に書き出して。最初のシートは店舗ごとの合計にする。シートの名前に使えない文字がある時は置き換えて、置き換えた名前を知らせて。',
    code:'with pd.ExcelWriter("売上.xlsx", engine="openpyxl") as w:\n    april.to_excel(w, sheet_name="4月", index=False)\n    may.to_excel(w, sheet_name="5月", index=False)', codeLabel:'Python', source:[['pandas（ExcelWriter）', 'https://pandas.pydata.org/docs/reference/api/pandas.ExcelWriter.html']], checked:DAY },
  { name:'見出しに色を付け、列の幅を決める', en:'openpyxl styles',
    desc:'pandas で書いた表は、見た目が素のままです。<b>openpyxl</b> で見出しを太字にし、色を付け、列の幅を決め、見出しの行を固定できます。人に渡す表は、この4つだけでも読みやすくなります。数の列には <code>#,##0</code> の表示形式を付けます。',
    prompt:'この Excel の1行目を太字と薄い青の背景にして、見出しを固定し、列の幅を中身に合わせて。金額の列は 1,234 の形で表示する。元のファイルは残し、別の名前で保存して。',
    code:'from openpyxl import load_workbook\nfrom openpyxl.styles import Font, PatternFill\n\nwb = load_workbook("売上.xlsx")\nws = wb["4月"]\nfor cell in ws[1]:\n    cell.font = Font(bold=True)\n    cell.fill = PatternFill("solid", fgColor="DDEBF7")\nws.column_dimensions["A"].width = 16\nws.freeze_panes = "A2"\nwb.save("売上_整えた.xlsx")', codeLabel:'Python', source:[['openpyxl（スタイル）', 'https://openpyxl.readthedocs.io/en/stable/styles.html']], checked:DAY },
  { name:'Excel の式は、計算されずに読まれる', en:'data_only', tags:['注意'],
    desc:'openpyxl は計算をしません。ふつうに読むと、合計のセルからは <code>=SUM(B2:B3)</code> という<b>式の文字</b>が返ります。<code>data_only=True</code> なら、Excel が最後に保存した結果が返ります。Python で作ったばかりの式は、まだ結果が無いので <code>None</code> です。図形は、開いて保存すると消えます。',
    prompt:'openpyxl で Excel を読むと、数字のはずのセルが =SUM(...) になる。data_only の使い分けを説明して、計算の結果がほしい時のコードに直して。図形やグラフの入ったファイルなら、上書きせずに別の名前で保存して。',
    code:'wb = load_workbook("売上.xlsx", data_only=True)\nprint(wb["4月"]["B4"].value)', codeLabel:'Python', source:[['openpyxl（使い方）', 'https://openpyxl.readthedocs.io/en/stable/tutorial.html']], checked:DAY },
] });
NX.add('data', { before:'表のデータの言葉', title:'日付・JSON・画像・PDF', layout:'rows', items:[
  { name:'標準の道具だけで CSV を書く', en:'csv module',
    desc:'小さな CSV なら、pandas を入れなくても標準の <b>csv</b> で足ります。書く時は <code>newline=""</code> を付けます。忘れると、Windows では<b>1行おきに空の行</b>が入ります。読んだ値は全部文字なので、計算の前に <code>int()</code> で数にします。',
    prompt:'pandas を使わず、標準の csv だけで、この辞書のリストを CSV に書き出して。Excel で開いても文字化けせず、空の行も入らないようにする。書いた後に読み直して、件数が同じかを確かめて。',
    code:'import csv\n\nwith open("out.csv", "w", encoding="utf-8-sig", newline="") as f:\n    w = csv.DictWriter(f, fieldnames=["日付", "商品", "売上"])\n    w.writeheader()\n    w.writerows(rows)', codeLabel:'Python', source:PD('csv', 'csv.html'), checked:DAY },
  { name:'何日後・何日間を計算する', en:'timedelta',
    desc:'日付どうしの引き算や、<code>timedelta(days=30)</code> の足し算ができます。月の長さもうるう年も正しく数えます。「1か月後」は <b>30日後と同じではありません</b>。1月31日の1か月後のように、決まりが要る時は、どうするかを言葉で決めてから頼みます。',
    prompt:'締め切りの日付の一覧から、今日までの残り日数を出して、7日以内の物だけを表示する Python のコードを書いて。過ぎた物は「3日過ぎています」と出す。今日の日付を変えて試せるように、引数で渡せるようにして。',
    code:'from datetime import date, timedelta\n\nprint(date(2026, 1, 31) + timedelta(days=30))           # 2026-03-02\nprint((date(2026, 12, 31) - date(2026, 4, 7)).days)     # 268', codeLabel:'Python', source:PD('datetime', 'datetime.html'), checked:DAY },
  { name:'時差つきの日時にする', en:'zoneinfo', tags:['注意'],
    desc:'<code>ZoneInfo("Asia/Tokyo")</code> を付けると、「どこの10時か」が決まり、ほかの国の時刻に正しく直せます。夏時間も自動で入ります。Windows では、<b>tzdata</b> も入れておきます。時差の付いた日時と付いていない日時をくらべると、TypeError で止まります。',
    prompt:'東京で7月1日10時に始まる会議を、ロンドンとニューヨークの時刻で表示する Python のコードを zoneinfo で書いて。1月の同じ時刻も並べ、夏時間でずれる事が分かるようにして。Windows でも動くように、要るライブラリも教えて。',
    code:'from datetime import datetime\nfrom zoneinfo import ZoneInfo\n\nstart = datetime(2026, 7, 1, 10, 0, tzinfo=ZoneInfo("Asia/Tokyo"))\nprint(start.astimezone(ZoneInfo("Europe/London")))     # 02:00\nprint(start.astimezone(ZoneInfo("America/New_York")))  # 6月30日 21:00', codeLabel:'Python', source:PD('zoneinfo', 'zoneinfo.html'), checked:DAY },
  { name:'日本語のまま JSON で保存する', en:'ensure_ascii=False',
    desc:'そのまま <code>json.dumps()</code> すると、日本語が <code>\\u5e97</code> のような記号になります。壊れてはいませんが、人には読めません。<b><code>ensure_ascii=False</code></b> で日本語のまま、<code>indent=2</code> で段を付けて保存します。日付はそのままでは入らないので、文字に直します。',
    prompt:'この設定と結果を JSON に保存して、次に動かした時に読みこむようにして。日本語は読める形で、段を付けて書く。日付は 2026-04-07 の形の文字にする。ファイルが無い時は、初めの値で始めて。',
    code:'import json\nfrom pathlib import Path\n\ntext = json.dumps(data, ensure_ascii=False, indent=2)\nPath("data.json").write_text(text, encoding="utf-8")\n\ndata = json.loads(Path("data.json").read_text(encoding="utf-8"))', codeLabel:'Python', source:PD('json', 'json.html'), checked:DAY },
  { name:'くり返し足していく記録は SQLite に', en:'sqlite3',
    desc:'毎日少しずつ足すデータは、CSV より <b>SQLite</b> が向きます。1つのファイルのデータベースで、標準の道具だけで使えます。書きこみの途中で止まっても、中途半端な状態が残りにくいのが良い点です。値は <code>?</code> で渡し、文をつなげて作りません。',
    prompt:'毎朝取る気温の記録を SQLite にためる Python スクリプトを書いて。同じ日を2回動かしても重ならないようにする。月ごとの平均を出す命令と、Excel で見るために CSV へ書き出す命令も付けて。',
    code:'import sqlite3\n\ncon = sqlite3.connect("shop.db")\ncon.execute("CREATE TABLE IF NOT EXISTS sales (day TEXT, item TEXT, price INTEGER)")\ncon.execute("INSERT INTO sales VALUES (?, ?, ?)", ("4/1", "コーヒー", 1200))\ncon.commit()', codeLabel:'Python', source:PD('sqlite3', 'sqlite3.html'), checked:DAY },
  { name:'写真をまとめて小さくする', en:'Pillow thumbnail', tags:['便利'],
    desc:'<code>thumbnail((1600, 1600))</code> は、<b>縦横の割合を守ったまま</b>、長い辺が1600までになるように縮めます。先に <code>exif_transpose()</code> を通すと、スマホの写真が横に倒れません。元の写真は残し、別のフォルダに保存します。Web に載せるなら WebP の形にすると軽くなります。',
    prompt:'photos フォルダの JPG を全部、長い辺1600px・WebP・品質80にして small フォルダへ保存する Python スクリプトを Pillow で書いて。写真の向きも直す。元のファイルは変えず、縮める前と後の合計の大きさを表示して。',
    code:'from pathlib import Path\nfrom PIL import Image, ImageOps\n\nout = Path("small")\nout.mkdir(exist_ok=True)\nfor p in Path("photos").glob("*.jpg"):\n    with Image.open(p) as im:\n        im = ImageOps.exif_transpose(im)\n        im.thumbnail((1600, 1600))\n        im.save(out / f"{p.stem}.webp", quality=80)', codeLabel:'Python', source:[['Pillow（Image.thumbnail）', 'https://pillow.readthedocs.io/en/stable/reference/Image.html#PIL.Image.Image.thumbnail'], ['Pillow（ImageOps）', 'https://pillow.readthedocs.io/en/stable/reference/ImageOps.html']], checked:DAY },
  { name:'PDF をつなぐ・必要なページだけ抜く', en:'pypdf',
    desc:'<b>pypdf</b> で、何個かの PDF を1つにしたり、先頭の2ページだけを抜いたりできます。ページの番号は<b>0から</b>数え、<code>pages=(0, 2)</code> は1ページ目と2ページ目です。紙を読み取っただけの PDF は、中身が画像なので、文字を取り出しても空になります。',
    prompt:'invoices フォルダの PDF を名前の順につないで、1つの PDF にする Python スクリプトを pypdf で書いて。パスワード付きや壊れた物は飛ばして名前を知らせる。元のページ数の合計と、できた PDF のページ数をくらべて。',
    code:'from pypdf import PdfWriter\n\nout = PdfWriter()\nfor name in ["表紙.pdf", "本文.pdf"]:\n    out.append(name)\nout.append("付録.pdf", pages=(0, 2))\nout.write("まとめ.pdf")', codeLabel:'Python', source:[['pypdf（PDF をつなぐ）', 'https://pypdf.readthedocs.io/en/stable/user/merging-pdfs.html']], checked:DAY },
  { name:'取りすぎる正規表現を直す', en:'Greedy / non-greedy', tags:['注意'],
    desc:'<code>&lt;b&gt;.+&lt;/b&gt;</code> で2つの太字を探すと、最初から最後までが<b>1つにつながって</b>取れます。<code>.+</code> は、できるだけ長く取ろうとするためです。<code>.+?</code> と <code>?</code> を付けると、短く区切って取れます。ほしい部分だけなら ( ) で囲みます。',
    prompt:'この文章から「4/7 会議 参加費 1,200円」の形の、日付・題名・金額を全部取り出す正規表現を Python で書いて。各部分の意味を1つずつ説明し、当てはまらない行があれば、その行も表示して。',
    code:'import re\n\ntext = "<b>赤</b>と<b>青</b>"\nprint(re.findall(r"<b>.+</b>", text))    # [\'<b>赤</b>と<b>青</b>\']\nprint(re.findall(r"<b>(.+?)</b>", text)) # [\'赤\', \'青\']', codeLabel:'Python', source:PD('re', 're.html'), checked:DAY },
] });

/* ================= Web と API ================= */
NX.into('web', '触って理解する', [
  { name:'待つ時間を倍にして、やり直す', en:'Exponential backoff', wide:true, tags:['体験'], h:500,
    demo:box('<span class="s1"></span><label class="nx-python-f"><span class="lb"></span><input type="range" class="fix" min="0" max="60" step="1" value="12" aria-label="相手が直るまでの秒数"></label><div class="nx-python-tries tr"></div>' + RES),
    init:(el) => { let mode = 0; const F = $(el, '.fix');
      const run = () => { const fix = +F.value; $(el, '.lb').textContent = `相手が直るまで：${fix} 秒`; F.setAttribute('aria-valuetext', fix + '秒'); let t = 0, ok = false; const out = [];
        for (let i = 0; i < 6 && !ok; i++){ ok = t >= fix; const w = ok || i === 5 ? 0 : mode ? 2 ** i : 1; out.push(`<div class="${ok ? 'good' : 'bad'}"><b>${i + 1} 回目</b><span>始めから ${t} 秒</span><span>${ok ? '成功' : w ? `失敗 → ${w} 秒待つ` : '失敗 → あきらめる'}</span></div>`); t += w; }
        $(el, '.tr').innerHTML = out.join('');
        verdict($(el, '.res'), ok ? 'ok' : 'bad', ok ? `${out.length} 回目で成功しました。` : mode ? '6回で31秒ねばりましたが、間に合いません。<b>エラーとして知らせ</b>、あとで動かし直します。' : '6回のやり直しが、5秒で終わりました。相手が直る前に使い切っています。「倍にする」とくらべてください。'); };
      put(el, '.s1', ['1秒ずつ待つ', '倍にする（1, 2, 4, 8, 16秒）'], (k) => { mode = k; run(); }, 1); F.oninput = run; },
    desc:'相手のサーバーが混んでいる時は、<b>待つ時間を倍々に延ばして</b>やり直します。少ない回数で長くねばれて、相手の負担も増やしません。429 の返事に <code>Retry-After</code> があれば、その秒数を優先します。400・401・404 は、待っても直らないのでやり直しません。',
    prompt:'この API を呼ぶ所に、429・500・502・503・504 の時だけ、1・2・4・8秒と待って最大4回やり直す処理を足して。Retry-After があればそれに従う。401 と 404 はすぐに止める。やり直した回数もログに残して。',
    code:'import requests\nfrom requests.adapters import HTTPAdapter\nfrom urllib3.util import Retry\n\nretry = Retry(total=4, backoff_factor=1, status_forcelist=[429, 500, 502, 503, 504])\nsession = requests.Session()\nsession.mount("https://", HTTPAdapter(max_retries=retry))\nr = session.get(URL, timeout=10)\n# 1回目のやり直しはすぐ。そのあと 2、4、8秒と待つ', codeLabel:'Python', source:[['urllib3（Retry）', 'https://urllib3.readthedocs.io/en/stable/reference/urllib3.util.html']], checked:DAY },
]);
NX.add('web', { title:'うまく取れない時の、次の手', layout:'rows', items:[
  { name:'requests とよく似た、新しめの道具', en:'httpx',
    desc:'<code>httpx.get()</code> は、requests とほぼ同じ書き方で使えます。ちがうのは、<b>何も書かなくても5秒で時間切れ</b>になる事と、別のページへの転送を<b>自動では追わない</b>事です（<code>follow_redirects=True</code> を付けます）。たくさんの頼みごとを同時に待つ書き方にも対応しています。',
    prompt:'このスクリプトの requests を httpx に置き換えて。転送を追う設定と timeout のちがいで動きが変わる所を先に挙げ、同じ動きになるように書いて。置き換える良い点が無ければ、requests のままで良いと言って。',
    code:'import httpx\n\nr = httpx.get(URL, params={"page": 1}, timeout=10, follow_redirects=True)\nr.raise_for_status()\ndata = r.json()', codeLabel:'Python', source:[['HTTPX（QuickStart）', 'https://www.python-httpx.org/quickstart/']], checked:DAY },
  { name:'何ページにも分かれた返事を集める', en:'Pagination',
    desc:'API は、一度に全部を返さず、20件や100件ずつに分ける事があります。<b>1ページ目だけで「全部取れた」と思いこむ</b>のが、よくある失敗です。次があるかを表す値を見て、無くなるまでくり返します。止まらなくなる事故を防ぐため、ページ数の上限も決めます。',
    prompt:'この API は1回に100件までしか返さない。次のページの印を見て、最後まで集めるコードを書いて。1ページごとに1秒空け、上限は50ページにする。最後に、返事に書かれた全体の件数と、集めた件数が同じかを確かめて。',
    code:'items, page = [], 1\nwhile True:\n    data = get_page(page)\n    items += data["items"]\n    if not data["has_next"] or page >= 50:\n        break\n    page += 1', codeLabel:'Python' },
  { name:'大きなファイルを、少しずつ保存する', en:'stream=True',
    desc:'そのまま受け取ると、全部をいったんメモリに置きます。<code>stream=True</code> と <code>iter_content()</code> で<b>少しずつ書けば</b>、大きなファイルでも安心です。途中の名前（.part）で書き、終わってから本当の名前に変えると、途中で切れたファイルを完成品とまちがえません。',
    prompt:'この URL から大きな ZIP を保存する Python のコードを書いて。少しずつ書き、進み具合を表示する。途中の名前で書いて、終わったら本当の名前に変える。大きさが Content-Length と合うかも確かめて。',
    code:'with requests.get(URL, stream=True, timeout=30) as r:\n    r.raise_for_status()\n    with open("data.part", "wb") as f:\n        for chunk in r.iter_content(chunk_size=1024 * 1024):\n            f.write(chunk)\nPath("data.part").replace("data.zip")', codeLabel:'Python', source:[['Requests（Body Content Workflow）', 'https://requests.readthedocs.io/en/latest/user/advanced/#body-content-workflow']], checked:DAY },
  { name:'待ち時間の多い仕事を、同時に進める', en:'ThreadPoolExecutor',
    desc:'返事を待つだけの時間は、<code>ThreadPoolExecutor</code> で重ねられます。0.3秒かかる仕事を6つ、3つずつ進めると、1.8秒が約0.7秒になりました。<b>相手のサーバーの決まりを守り</b>、同時の数は2〜5に抑えます。計算ばかりの仕事は、この方法ではあまり速くなりません。',
    prompt:'50個の URL を順番に取っているこのコードを、同時に3つまでにして速くして。1つ失敗しても残りは続け、失敗した URL を最後に一覧で出す。相手の利用規約に回数の決まりがあれば、それに合わせて。',
    code:'from concurrent.futures import ThreadPoolExecutor\n\nwith ThreadPoolExecutor(max_workers=3) as ex:\n    results = list(ex.map(fetch, urls))', codeLabel:'Python', source:PD('concurrent.futures', 'concurrent.futures.html'), checked:DAY, verify:'かかった時間は、Python 3.14.3 で、待つだけの見本を動かして測った物です。' },
] });

/* ================= 道具にする・定期実行 ================= */
const WHEN = [['毎日', '/sc daily', (h, m) => `${m} ${h} * * *`], ['平日だけ', '/sc weekly /d MON,TUE,WED,THU,FRI', (h, m) => `${m} ${h} * * 1-5`], ['毎週 月曜', '/sc weekly /d MON', (h, m) => `${m} ${h} * * 1`], ['毎月1日', '/sc monthly /d 1', (h, m) => `${m} ${h} 1 * *`]];
NX.into('run', '触って理解する', [
  { name:'決まった時刻に動かす命令を作る', en:'schtasks / crontab', wide:true, tags:['体験'], h:470,
    demo:box('<span class="s1"></span><label class="nx-python-f">時刻 <input type="time" class="kt-in tm2" value="07:30" aria-label="動かす時刻"></label><div class="pt-f"><b>Windows（1行で打つ）</b><pre class="pt-code w"></pre></div><div class="pt-f"><b>Mac・Linux（crontab -e に書く）</b><pre class="pt-code c"></pre></div>' + RES),
    init:(el) => { let k = 0; const Tm = $(el, '.tm2');
      const run = () => { const m = Tm.value.match(/^(\d\d):(\d\d)/); if (!m) return verdict($(el, '.res'), 'warn', '時刻を入れてください。'); const [n, sc, cr] = WHEN[k];
        $(el, '.w').textContent = `schtasks /create /tn "report" ${sc} /st ${m[1]}:${m[2]} /tr "C:\\tools\\.venv\\Scripts\\python.exe C:\\tools\\report.py"`;
        $(el, '.c').textContent = `${cr(+m[1], +m[2])} /home/hana/tools/.venv/bin/python /home/hana/tools/report.py`;
        verdict($(el, '.res'), +m[1] < 6 ? 'warn' : 'ok', `<b>${n} ${+m[1]}時${m[2]}分</b>に動きます。${+m[1] < 6 ? '夜中は、パソコンが眠っていて動かない事があります。' : 'Python もスクリプトも、<b>省略しない場所</b>で書いています。'}`); };
      put(el, '.s1', WHEN.map(w => w[0]), (i) => { k = i; run(); }, 1); Tm.oninput = run; },
    desc:'Windows では <code>schtasks</code>、Mac や Linux では <code>crontab</code> で登録します。一番多い失敗は、<b>手では動くのに自動では動かない</b>事です。仮想環境の中の Python とスクリプトの場所を、省略せずに書きます。登録した後は、一度手で動かして、ログが残るかを確かめます。',
    prompt:'C:\\tools\\report.py を、平日の7時30分に Windows で自動で動かしたい。schtasks の命令、登録できたかの確かめ方、今すぐ試しに動かす命令、消す命令を順に教えて。うまくいったかが分かるログの残し方も足して。',
    source:[['Microsoft Learn（schtasks create）', 'https://learn.microsoft.com/windows-server/administration/windows-commands/schtasks-create'], ['man7.org（crontab の書き方）', 'https://man7.org/linux/man-pages/man5/crontab.5.html']], checked:DAY },
]);
NX.add('run', { title:'長く使うための部品', layout:'rows', items:[
  { name:'設定をコードの外に出す', en:'tomllib / settings.toml',
    desc:'フォルダの場所や上限の数は、<code>settings.toml</code> に分けると、<b>コードをさわらずに変えられます</b>。読む道具の <code>tomllib</code> は、3.11 から標準で入っています。開く時は <code>"rb"</code> です。パスワードやキーは、ここではなく環境変数に置きます。',
    prompt:'このスクリプトに直接書いてあるフォルダ名・件数・宛先を settings.toml に出して、tomllib で読む形に直して。足りない設定があれば、どの項目かを日本語で知らせて止まるようにして。キーとパスワードは入れないで。',
    code:'import tomllib\n\nwith open("settings.toml", "rb") as f:\n    conf = tomllib.load(f)\nprint(conf["folder"], conf["limit"])\n\n# settings.toml の中身\n# folder = "photos"\n# limit = 100', codeLabel:'Python', source:PD('tomllib', 'tomllib.html'), checked:DAY },
  { name:'進み具合を棒で見せる', en:'tqdm',
    desc:'<code>for p in tqdm(files):</code> と、くり返しを包むだけで、<b>何件目か・あと何分か</b>が出ます。何百個も処理する時に、止まっているのか進んでいるのかが分かります。中で <code>print</code> すると表示がくずれるので、<code>tqdm.write()</code> を使います。',
    prompt:'500枚の写真を変換するこのくり返しに、tqdm で進み具合を付けて。途中の知らせは tqdm.write で出し、最後に成功と失敗の数を表示して。定期実行でログに残す時は、棒を出さないようにして。',
    code:'from tqdm import tqdm\n\nfor p in tqdm(files, desc="変換中"):\n    convert(p)', codeLabel:'Python', source:[['tqdm のドキュメント', 'https://tqdm.github.io/']], checked:DAY },
  { name:'Python から、ほかの命令を動かす', en:'subprocess.run',
    desc:'git や ffmpeg などの命令は <code>subprocess.run()</code> で動かします。<code>check=True</code> を付けると、失敗した時に CalledProcessError で止まります。命令は<b>リストで</b>渡します。外から来た文字を1つの文につないで <code>shell=True</code> で動かすと、別の命令まで実行される危険があります。',
    prompt:'この subprocess の使い方を安全に直して。shell=True をやめてリストで渡し、失敗したら止まり、エラーの文も表示する。ファイル名に空白や日本語があっても動く事を、試すファイルを作って確かめて。',
    code:'import subprocess\n\nr = subprocess.run(["git", "status", "--short"], check=True,\n                   capture_output=True, text=True, encoding="utf-8")\nprint(r.stdout)', codeLabel:'Python', source:PD('subprocess', 'subprocess.html'), checked:DAY },
  { name:'失敗した事を、外に伝える番号', en:'sys.exit(1)',
    desc:'スクリプトは、終わる時に番号を返します。0 は成功、<b>それ以外は失敗</b>です。タスク スケジューラや GitHub Actions は、この番号で成功か失敗かを決めます。エラーを <code>except</code> で受け止めて表示だけすると、番号は 0 のままなので、失敗に気づけません。',
    prompt:'このスクリプトは、1件でも失敗したら終了コード1で終わるようにして。全部の件を試してから、失敗の一覧を出して終わる。成功の時は0になる事を、Windows の PowerShell で確かめる命令も教えて。',
    code:'import sys\n\nif errors:\n    print(f"{len(errors)} 件が失敗しました", file=sys.stderr)\n    sys.exit(1)', codeLabel:'Python', source:PD('sys.exit', 'sys.html#sys.exit'), checked:DAY },
  { name:'Python の無いパソコンでも動く形にする', en:'PyInstaller', tags:['配る'],
    desc:'PyInstaller は、スクリプトと Python をまとめて、Windows なら .exe にします。できた物は<b>作ったのと同じ種類の OS でだけ</b>動きます。Mac 用は Mac の上で作ります。中のコードは取り出せるので、キーやパスワードは入れません。会社のパソコンでは、使う前に管理する人へ確かめます。',
    prompt:'この1ファイルのスクリプトを、Python の入っていない Windows でも動く exe にしたい。PyInstaller の手順と、画像や設定ファイルを一緒に入れる方法を教えて。uv で渡す方法とくらべて、どちらが楽かも教えて。',
    code:'uv add --dev pyinstaller\nuv run pyinstaller --onefile report.py\n# dist フォルダに report.exe ができる', codeLabel:'ターミナル', source:[['PyInstaller（What PyInstaller Does）', 'https://pyinstaller.org/en/stable/operating-mode.html']], checked:DAY },
] });

/* ================= AI に頼む ================= */
// [見つける形, 何が起きるか, 重い=1]
const RISK = [
  [/shutil\.rmtree|\.rmdir\(|os\.(remove|unlink|rmdir)|\.unlink\(/, 'ファイルやフォルダを消します。ゴミ箱には入りません。', 1],
  [/open\([^)]*,\s*(mode=)?["'][wx]|\.write_(text|bytes)\(/, 'ファイルを書きます。同じ名前があれば、中身が置き換わる事があります。', 0],
  [/\.(rename|replace|move)\(|shutil\.move/, '名前や場所を変えます。行き先に同じ名前がある時の動きを確かめます（文字の replace なら問題ありません）。', 0],
  [/\b(eval|exec)\(/, '文字を命令として動かします。外から来た文字に使うと危険です。', 1],
  [/shell\s*=\s*True|os\.system\(/, '文字をつないで命令を動かします。リストで渡す形に直します。', 1],
  [/verify\s*=\s*False/, '通信の相手を確かめていません。盗み見や偽物に気づけません。', 1],
  [/(requests|httpx)\.(post|put|patch|delete)\(|smtplib/, '外へデータを送るか、外のデータを変えます。送る中身と相手を確かめます。', 0],
  [/(api_?key|password|secret|token)\s*=\s*["'][^"']+["']/i, 'キーやパスワードが、コードに直接書かれています。環境変数へ移します。', 1],
  [/except\s*(Exception\s*)?:\s*(pass)?\s*$/, 'エラーを広く受け止めます。失敗が見えなくなります。', 0],
];
const SAMPLE = 'import requests, shutil\nfrom pathlib import Path\n\nAPI_KEY = "ここにキー"\nfor p in Path("photos").glob("*.tmp"):\n    p.unlink()\nshutil.rmtree("old")\ntry:\n    r = requests.post(URL, json=data, verify=False)\nexcept:\n    pass';
NX.into('ai', '触って理解する', [
  { name:'動かす前に、気をつける行を探す', en:'Risky line scan', wide:true, tags:['体験','最重要'], h:560,
    demo:box('<label class="nx-python-f">Python のコード（はり付けられます）</label><textarea class="kt-in mono cd" rows="10" spellcheck="false" aria-label="調べる Python のコード"></textarea><div class="nx-python-rows rows"></div>' + RES),
    init:(el) => { const C = $(el, '.cd'); C.value = SAMPLE;
      const run = () => { const hit = []; C.value.split('\n').forEach((l, i) => { const t = l.replace(/^\s*#.*/, ''); RISK.forEach(([re, why, heavy]) => { if (re.test(t)) hit.push({ n:i + 1, l:l.trim(), why, heavy }); }); });
        $(el, '.rows').innerHTML = hit.map(h => `<div class="${h.heavy ? 'hot' : ''}"><b>${h.n} 行目${h.heavy ? '（重い）' : ''}</b><span><code>${esc(h.l)}</code><br>${h.why}</span></div>`).join('');
        const n = hit.filter(h => h.heavy).length; verdict($(el, '.res'), n ? 'bad' : hit.length ? 'warn' : 'ok', !C.value.trim() ? 'コードを入れてください。' : n ? `重い所が <b>${n} か所</b>あります。何のための行かを AI に説明させ、納得するまで動かしません。` : hit.length ? `気をつける所が ${hit.length} か所あります。` : '決まった形では見つかりませんでした。<b>安全の証明ではありません</b>。コピーしたフォルダで試します。'); };
      C.oninput = run; run(); },
    desc:'AI のコードを全部読めなくても、<b>消す・上書きする・外へ送る・キーが直接書いてある</b>行だけは見つけられます。この見本は決まった形をさがすだけなので、見落としもあります。はり付けたコードは、この画面の外には送られません。見つけた行は、理由を聞いてから動かします。',
    prompt:'このコードを動かす前に点検して。ファイルを消す・上書きする行、外へ送る行、キーが書いてある行を、行番号つきの表にして。それぞれ、最悪の時に何が起きるかと、安全な書き方を付けて。まだ直さないで。' },
]);
NX.into('ai', '頼み方', [
  { name:'困った時の動きを、先に決めて渡す', en:'Specify edge cases', tags:['最重要'],
    desc:'「まとめて」だけだと、空のファイル・同じ名前・列が足りない CSV の扱いは AI 任せになります。<b>飛ばす・止まる・知らせる</b>のどれにするかを、先に1行ずつ書きます。迷ったら「変えずに飛ばして、最後に一覧で知らせる」が安全です。',
    prompt:'CSV をまとめるスクリプトを書いて。困った時の動きは次のとおり。空のファイル：飛ばす。列の名前がちがう：止まって名前を出す。同じ行：両方残して数を知らせる。文字コードが読めない：飛ばして一覧に出す。各場合を試す小さなファイルも作って確かめて。' },
  { name:'小さな見本のファイルも作らせる', en:'Generate test fixtures',
    desc:'本物のデータを AI に渡さずに試すため、<b>同じ形の、にせのファイル</b>を作ってもらいます。日本語の名前・空らん・とても長い名前・0件のように、つまずきやすい物を混ぜます。本物で動かす前に、これで1回通します。個人の情報を外に出さずに済みます。',
    prompt:'このスクリプトを試すための、にせの CSV を5つ作るコードを書いて。ふつうの物、0件、空らんあり、列の順番がちがう物、cp932 の物。中の名前と電話番号は、実在しない物にして。5つを通した結果を表で見せて。' },
]);
})();
