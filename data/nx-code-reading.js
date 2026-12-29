/* code-reading — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT, { L, verdict, hl, codeList, fmt, tracer, anat } = window.CRH, checked = '2026年12月29日';
const mdn = (label, path) => [`MDN：${label}`, `https://developer.mozilla.org/ja/docs/Web/JavaScript/Reference/${path}`];
const css = (more = '') => `<style>.nx-code-reading{ min-width:0; } .nx-code-reading .kt-btn, .nx-code-reading .kt-seg button{ min-height:44px; }${more}</style>`;

/* ================= 条件とくり返し ================= */
NX.add('flow', { before:'条件（もし〜なら）', title:'さわって確かめる：空の値と、くり返しの回数', note:'AIのコードで、見ただけでは気づきにくい2つです。', layout:'cards lg', items:[
  { name:'値を変えて、|| と ?? と ?. をくらべる', en:'|| vs ?? vs ?. vs ternary', wide:true, h:380, tags:['体験', 'まちがえやすい'],
    demo:css(`.nx-code-reading-nul{ display:grid; gap:4px; } .nx-code-reading-nul > div{ display:grid; grid-template-columns:minmax(0, 1.4fr) minmax(0, 1fr); gap:12px; align-items:center; padding:9px 14px; border-radius:4px; background:var(--surface); color:var(--text); font:13px/1.6 var(--mono); overflow-wrap:anywhere; } .nx-code-reading-nul b{ color:var(--accent); } .nx-code-reading-nul .warn b{ color:var(--bad); }`) + '<div class="kt nx-code-reading"><div class="kt-lbl">count に入っている値を選ぶ</div><div class="sg"></div><div class="nx-code-reading-nul tb"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => { const V = [0, '', false, null, undefined, 5];
      $(el, '.sg').append(seg(V.map((v) => `<code>${esc(fmt(v))}</code>`), (i) => { const c = V[i], R = [['count || 10', c || 10], ['count ?? 10', c ?? 10], ['count ? \'ある\' : \'ない\'', c ? 'ある' : 'ない'], ['count?.toFixed(1)', typeof c === 'string' || c === false ? 'エラー' : c?.toFixed(1)]];
        const lost = (c === 0 || c === '' || c === false); $(el, '.tb').innerHTML = R.map(([e, r], j) => `<div class="${lost && j === 0 || r === 'エラー' ? 'warn' : ''}"><span>${hl(e)}</span><b>→ ${r === 'エラー' ? 'TypeError' : esc(fmt(r))}</b></div>`).join('');
        verdict($(el, '.res'), lost ? 'warn' : 'ok', lost ? `<code>${esc(fmt(c))}</code> は<b>きちんと入っている値</b>なのに、<code>||</code> は10に置きかえます。「0件」「空の文字」「いいえ」を残したい時は <code>??</code> です。` : c == null ? '<code>null</code> と <code>undefined</code> の時は、<code>||</code> も <code>??</code> も同じ結果です。<code>?.</code> は、エラーにせず undefined を返します。' : '普通の値が入っている時は、どれも同じように動きます。ちがいは、<b>空に近い値</b>で出ます。'); }).el); },
    desc:'「無い時は10を使う」という行に、<code>||</code> と <code>??</code> のどちらが書かれているかで、<b>0 や空の文字の時だけ</b>結果が変わります。AIのコードは <code>||</code> になっている事が多いので、数や真偽値の所では、0を入れて確かめます。<code>?.</code> が守るのは、null と undefined だけです。',
    prompt:'このコードの || を全部挙げて、左に 0・空の文字・false が入る可能性がある所を教えて。その所だけ ?? に直して、直す前と後で結果が変わる例を、入力の値つきで表にして。', source:[mdn('Null 合体演算子', 'Operators/Nullish_coalescing'), mdn('オプショナルチェーン', 'Operators/Optional_chaining')], checked },
  { name:'この行は、何回動く？', en:'Counting iterations / N+1', wide:true, h:420, tags:['体験', '速さ'],
    demo:css(`.nx-code-reading-cnt{ display:grid; gap:10px; } .nx-code-reading-cnt input{ width:100%; min-height:44px; accent-color:var(--accent); } .nx-code-reading-cnt output{ font:700 26px/1.4 var(--mono); color:var(--accent); }`) + '<div class="kt nx-code-reading"><div class="sg"></div><div class="cb"></div><div class="nx-code-reading-cnt"><label class="kt-lbl">データの数：<b class="nv"></b> 件<input type="range" min="0" max="3" step="1" value="1" class="n" aria-label="データの数"></label><output class="out" aria-live="polite"></output></div><div class="kt-verdict res"></div></div>',
    init:(el) => { const N = [10, 100, 1000, 10000], P = [
        ['1重のくり返し', L('for (const user of users) {', '  show(user);', '}'), 1, (n) => n, 'show の回数', '件数が10倍なら、回数も10倍。ふつうは心配ありません。', 'ok'],
        ['2重のくり返し', L('for (const user of users) {', '  const mine = orders.filter(o => o.userId === user.id);', '  show(user, mine);', '}'), 2, (n) => n * n, 'くらべる回数（注文も同じ件数の時）', '<code>filter</code> の中でも、全部の注文を見ています。件数が10倍なら、回数は<b>100倍</b>です。', 'warn'],
        ['先に表を作る', L('const byUser = Map.groupBy(orders, o => o.userId);', 'for (const user of users) {', '  show(user, byUser.get(user.id) ?? []);', '}'), 1, (n) => n * 2, 'さわる回数（注文も同じ件数の時）', '先に1回だけ分けておくと、2重のくり返しが消えます。', 'ok'],
        ['くり返しの中で通信', L('const users = await db.query(\'SELECT * FROM users\');', 'for (const user of users) {', '  user.orders = await db.query(\'… WHERE user_id = $1\', [user.id]);', '}'), 3, (n) => n + 1, 'データベースへの問い合わせ', '一覧で1回、1人ずつでN回。<b>N+1 問題</b>と呼びます。手元の10件では気づかず、公開してから遅くなります。', 'bad']]; let p = 0, ready = false;
      const run = () => { const n = N[+$(el, '.n').value], q = P[p], c = q[3](n); $(el, '.cb').innerHTML = codeList(q[1], 'js', (l, i) => i + 1 === q[2] ? 'cur' : ''); $(el, '.nv').textContent = n.toLocaleString(); $(el, '.out').innerHTML = `${c.toLocaleString()} 回 <span class="kt-lbl">${q[4]}</span>`; verdict($(el, '.res'), n < 100 && q[6] !== 'ok' ? '' : q[6], q[5]); };
      $(el, '.sg').append(seg(P.map((x) => x[0]), (i) => { p = i; if (ready) run(); }).el); $(el, '.n').oninput = run; ready = true; run(); },
    desc:'くり返しの中に、もう1つのくり返し・<code>filter</code>・<code>find</code>・通信があると、回数がかけ算で増えます。手元の10件では速く、<b>データが増えてから急に遅くなります</b>。「この行は、1000件の時に何回動く？」と数えるのが、一番簡単な確かめ方です。',
    prompt:'このファイルのくり返しを全部挙げて、データが1万件の時に中の行が何回動くかを表にして。通信やデータベースの問い合わせがくり返しの中にあれば、まとめて1回で取る形に直して。直す前と後の問い合わせの回数も書いて。', source:[mdn('Map.groupBy()', 'Global_Objects/Map/groupBy')], checked },
] });

/* ================= 関数 ================= */
NX.add('func', { title:'関数の、少しむずかしい書き方', note:'見なれない形でも、「いつ動くか」「何を返すか」の2つだけを見れば読めます。', layout:'rows', items:[
  { name:'this は、呼び方で決まる', en:'this binding', tags:['ハマりどころ'], desc:'<code>this</code> は、<b>書いた場所ではなく「どう呼んだか」</b>で決まります。<code>user.greet()</code> なら user ですが、<code>const f = user.greet; f()</code> と取り出して呼ぶと、中身が消えてエラーになります。アロー関数は自分の this を持たず、外側の物を使います。',
    prompt:'「Cannot read properties of undefined」が、クラスのメソッドをボタンに渡した所で出ます。this が消えているのかを調べて。アロー関数で包む形に直して、なぜ直るのかを3行で説明して。', code:"button.onclick = user.greet;          // × this が user でなくなる\nbutton.onclick = () => user.greet();  // ○ user. を付けて呼ぶ", codeLabel:'JavaScript', source:[mdn('this', 'Operators/this')], checked },
  { name:'関数を返す関数', en:'Higher-order function / currying', tags:['読み方'], desc:'<code>const add = a =&gt; b =&gt; a + b</code> のように、矢印が2つ続く形です。1回目の呼び出しで<b>設定を受け取り</b>、2回目で本当の仕事をします。<code>onClick={handle(id)}</code> と書いてあったら、handle が関数を返しているかを見ます。返さないなら、表示した時に動いてしまいます。',
    prompt:'このコードの「=> … =>」と矢印が続く関数を、普通の function で書き直した物と並べて。1回目と2回目の呼び出しで、それぞれ何が決まるのかを説明して。', code:"const onlyOver = min => item => item.price >= min;\nitems.filter(onlyOver(1000));   // min に 1000 が入った関数を渡す", codeLabel:'JavaScript' },
  { name:'その場ですぐ動く関数', en:'IIFE', tags:['読み方'], desc:'<code>(() =&gt; { … })()</code> や <code>(async () =&gt; { … })()</code> は、<b>作ってすぐ1回だけ動かす</b>書き方です。最後の <code>()</code> が「今すぐ呼ぶ」の印です。中の変数を外に出さないためや、await を使える場所を作るために使います。今は、モジュールの中なら外で直接 await できます。',
    prompt:'このファイルの (async () => { … })() を、モジュール（type="module"）で動かす前提で、いちばん外側の await に書き直せるか教えて。直せない理由があれば、それも書いて。', source:[mdn('await（モジュールの最上位）', 'Operators/await')], checked },
  { name:'少しずつ値を出す関数（function* と yield）', en:'Generator', tags:['読み方'], desc:'<code>yield</code> は「値を1つ出して、そこで<b>止まる</b>」という命令です。次をたのまれると、続きから動きます。全部を作ってから渡すのではなく、必要な分だけ作るので、長い一覧や、AIの返事を少しずつ受け取る所で見かけます。<code>for...of</code> で受け取ります。',
    prompt:'この function* の動きを、「呼ぶ側」と「出す側」が交代で動く順番の表にして。普通の配列を返す書き方に直した場合の、使うメモリのちがいも教えて。', code:"function* pages(){ let n = 1; while (n <= 3) yield n++; }\nfor (const p of pages()) console.log(p);   // 1 2 3", codeLabel:'JavaScript', source:[mdn('function*', 'Statements/function*')], checked },
  { name:'同じ入力なら、いつも同じ答えの関数', en:'Pure function', tags:['読みやすさ'], desc:'外の変数・今の時刻・乱数・通信にたよらず、<b>引数だけで答えが決まる</b>関数です。読む時は、その関数の中だけを見れば済みます。テストも簡単です。AIに「計算は純粋な関数に分けて、画面の書き換えと分けて」と頼むと、読みやすいコードになります。',
    prompt:'この処理を、「計算だけをする純粋な関数」と「画面や保存をさわる関数」に分けて。動きは変えないで。分けた計算の関数には、入力と答えの例を3つずつ付けて。' },
] });

/* ================= 配列とオブジェクト ================= */
NX.add('data', { title:'さわって読む：正規表現', note:'暗号に見えますが、左から1つずつ区切ると読めます。', layout:'cards lg', items:[
  { name:'正規表現を、1つずつ区切って読む', en:'Reading a regular expression', wide:true, h:420, tags:['体験', '記号'],
    demo:css(`.nx-code-reading-re{ display:flex; flex-wrap:wrap; gap:4px; } .nx-code-reading-re > div{ flex:1 1 130px; padding:8px 12px; border-radius:4px; background:var(--surface); color:var(--text); font-size:13px; line-height:1.6; } .nx-code-reading-re code{ display:block; padding:0; background:none; color:var(--accent); font:700 16px/1.6 var(--mono); }
.nx-code-reading-hit{ min-height:44px; padding:10px 14px; border-radius:4px; background:var(--surface); color:var(--text); font:14px/1.7 var(--mono); overflow-wrap:anywhere; } .nx-code-reading-hit mark{ padding:1px 2px; border-radius:2px; background:color-mix(in srgb, var(--ok) 30%, var(--surface)); color:inherit; }`) + '<div class="kt nx-code-reading"><div class="sg"></div><div class="nx-code-reading-re ps"></div><label class="kt-lbl">ためす文字（書き換えられる）<input class="kt-in mono tx" style="min-height:44px" autocomplete="off" spellcheck="false"></label><div class="nx-code-reading-hit hit"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => { const P = [
        ['郵便番号', '^\\d{3}-\\d{4}$', '', '123-4567', [['^', 'ここが始まり'], ['\\d{3}', '数字が3つ'], ['-', 'そのままの「-」'], ['\\d{4}', '数字が4つ'], ['$', 'ここで終わり']]],
        ['日付', '(\\d{4})-(\\d{2})-(\\d{2})', 'g', '開始 2026-12-29、終了 2027-01-05', [['(\\d{4})', '数字4つ。( ) は、あとで取り出す印'], ['-', 'そのままの「-」'], ['(\\d{2})', '数字2つを取り出す'], ['-', 'そのままの「-」'], ['(\\d{2})', '数字2つを取り出す']]],
        ['画像の名前', '\\.(png|jpe?g|webp)$', 'i', 'photo.JPG', [['\\.', '本物の点。\\ が無い点は「何でも1文字」'], ['png|', 'png、または'], ['jpe?g|', 'e は、あってもなくてもよい'], ['webp', 'webp'], ['$', 'ここで終わり'], ['i', '大文字と小文字を同じに見る']]],
        ['「」の中（短く）', '「.*?」', 'g', '「はい」と「いいえ」を選ぶ', [['「', 'そのままの「'], ['.', '何でも1文字'], ['*', '0回以上くり返す'], ['?', 'できるだけ短く'], ['」', 'そのままの」']]],
        ['「」の中（長く）', '「.*」', 'g', '「はい」と「いいえ」を選ぶ', [['「', 'そのままの「'], ['.', '何でも1文字'], ['*', '0回以上。できるだけ長く取る'], ['」', 'そのままの」']]]]; let p = P[0];
      const run = () => { const t = $(el, '.tx').value, re = new RegExp(p[1], p[2].includes('g') ? p[2] : p[2] + 'g'), ms = [...t.matchAll(re)]; let out = '', at = 0; ms.forEach((m) => { out += esc(t.slice(at, m.index)) + `<mark>${esc(m[0])}</mark>`; at = m.index + m[0].length; }); $(el, '.hit').innerHTML = out + esc(t.slice(at)) || '（空）';
        verdict($(el, '.res'), ms.length ? 'ok' : 'bad', ms.length ? `<b>${ms.length} か所</b>が合いました。${ms[0].length > 1 ? `取り出した物：${ms[0].slice(1).map((x) => `<code>${esc(x)}</code>`).join(' ')}` : ''}` : `合う所がありません。<code>/${esc(p[1])}/${p[2]}</code> の、どの部分で外れたかを、左から順に見てください。`); };
      $(el, '.tx').oninput = run; $(el, '.sg').append(seg(P.map((x) => x[0]), (i) => { p = P[i]; $(el, '.ps').innerHTML = p[4].map(([a, b]) => `<div><code>${esc(a)}</code>${esc(b)}</div>`).join(''); $(el, '.tx').value = p[3]; run(); }).el); },
    desc:'文字の並び方の決まりを書いた物です。<code>\\d</code> は数字、<code>{3}</code> は3回、<code>^</code> と <code>$</code> は始まりと終わり。<b>^ と $ が無いと、途中に合う所があるだけで合格</b>になります。入力の検査では、ここの抜けがよくあるまちがいです。',
    prompt:'次の正規表現を、左から1つずつ区切って、記号と意味の表にして。合う例を5つ、合わない例を5つ挙げて、その中に「うっかり合ってしまう例」があれば印を付けて。\n【正規表現】', source:[mdn('量指定子', 'Regular_expressions/Quantifier')], checked },
] });

NX.add('data', { title:'短い書き方の、落とし穴', note:'どれもAIのコードによく出ます。見た目が短い分、見落としやすい所です。', layout:'rows', items:[
  { name:'分割代入の「= 初期値」は、null には効かない', en:'Destructuring defaults & renaming', tags:['ハマりどころ'], desc:'<code>const { tags = [] } = post</code> の初期値が使われるのは、<b>undefined の時だけ</b>です。APIやデータベースは「無い」を null で返す事が多く、その時は null のまま入ります。<code>{ name: userName }</code> と書いてあったら、<b>右側が新しい名前</b>です。',
    prompt:'APIの返事を分割代入で受けている所を全部見て、null が来た時にエラーになる所を挙げて。?? を使って安全にする形に直して、null・undefined・空の配列の3つで確かめて。', code:"const { tags = [], name: userName } = { tags: null, name: 'アキ' };\ntags;       // null（[] にはならない）\nuserName;   // 'アキ'", codeLabel:'JavaScript', source:[mdn('分割代入', 'Operators/Destructuring')], checked },
  { name:'残り全部をまとめる「...rest」', en:'Rest properties', tags:['記号'], desc:'同じ <code>...</code> でも、<b>左辺と引数にあれば「残りを集める」</b>、右辺にあれば「広げる」です。<code>const { password, ...safe } = user</code> は、パスワードを除いた残りを safe に入れる書き方です。画面へ返す前に、見せない物を外す所で使われます。',
    prompt:'APIで返しているオブジェクトから、外に出してはいけない項目（password、token など）が除かれているかを確かめて。「除く物を書く」形ではなく「返す物だけを書く」形に直して。', code:"const { password, ...safe } = user;   // 残りを集める\nconst copy = { ...safe, role: 'member' }; // 広げる", codeLabel:'JavaScript', source:[mdn('分割代入', 'Operators/Destructuring')], checked },
  { name:'変数の中身をキーにする「[key]」', en:'Computed property name', tags:['記号'], desc:"<code>{ [key]: value }</code> の角かっこは配列ではなく、<b>「key という変数の中身を、項目の名前にする」</b>という印です。<code>{ key: value }</code> だと、名前は文字どおり「key」になります。入力欄の名前に合わせて状態を更新する <code>{ ...form, [e.target.name]: e.target.value }</code> でよく見ます。",
    prompt:'フォームの入力を1つの関数で受けて、{ ...form, [name]: value } の形で更新するように直して。[name] と name のちがいを、結果のオブジェクトを並べて説明して。', source:[mdn('オブジェクト初期化子', 'Operators/Object_initializer')], checked },
  { name:'重なりを消す Set・名前で引く Map', en:'Set / Map', tags:['データ'], desc:'<b>Set</b> は同じ値を1つしか持たない入れ物。<code>[...new Set(list)]</code> は「重なりを消した配列」と読みます。<b>Map</b> はキーで値を引く表で、<code>map.get(id)</code> のように使います。くり返しの中の <code>find</code> を Map に変えると、件数が多い時に速くなります。',
    prompt:'このコードの、くり返しの中で find や includes を使っている所を探して。Map か Set を先に作る形に直して。1万件のデータで、直す前と後の時間を測って見せて。', code:"[...new Set(['赤', '青', '赤'])]          // ['赤', '青']\nconst byId = new Map(users.map(u => [u.id, u]));\nbyId.get(42)?.name", codeLabel:'JavaScript', source:[mdn('Set', 'Global_Objects/Set'), mdn('Map', 'Global_Objects/Map')], checked },
  { name:'元を変えない並べかえ（toSorted）', en:'toSorted / toReversed / toSpliced / with', tags:['新しい書き方'], desc:'<code>sort</code> や <code>reverse</code> は元の配列を書き換えますが、<code>toSorted</code>・<code>toReversed</code>・<code>toSpliced</code> は<b>新しい配列を返します</b>。React の状態のように、元を変えてはいけない所で使います。前からある <code>[...list].sort()</code> も、同じ目的の書き方です。',
    prompt:'React の状態の配列を、sort や reverse や push で直接書き換えている所を探して。元を変えない書き方に直し、画面が更新されなかった理由を説明して。', source:[mdn('toSorted()', 'Global_Objects/Array/toSorted')], checked },
  { name:'保存して戻すと、日付が文字になる', en:'JSON round trip', tags:['ハマりどころ'], desc:'<code>JSON.stringify</code> で保存して <code>JSON.parse</code> で戻すと、<b>日付は文字に変わり</b>、undefined と関数の項目は消えます。「保存した後だけ <code>getTime is not a function</code> と出る」時の原因です。読みこんだ後に <code>new Date(文字)</code> で戻します。',
    prompt:'localStorage に保存したデータを読みこむと、日付の計算でエラーになります。保存の時と読みこみの時の形のちがいを調べて、読みこんだ直後に日付へ戻す関数を1つにまとめて。', source:[mdn('JSON.stringify()', 'Global_Objects/JSON/stringify')], checked },
] });

/* ================= 待つ処理 ================= */
NX.add('async', { title:'失敗した時の道すじを追う', note:'うまくいく時だけでなく、失敗した時にどの行を通るかを読みます。', layout:'cards lg', items:[
  { name:'try・catch・finally の、どこを通る？', en:'try / catch / finally flow', wide:true, h:520, tags:['体験', 'エラー'],
    demo:css() + '<div class="t nx-code-reading"></div>',
    init:(el) => tracer($(el, '.t'), { inputs:{ label:'通信の結果', opts:[['うまくいく', 'ok'], ['404 が返る', '404'], ['つながらない', 'net']] },
      code:L('async function load() {', '  setLoading(true);', '  try {', "    const res = await fetch('/api/items');", "    if (!res.ok) throw new Error('状態 ' + res.status);", '    show(await res.json());', '  } catch (err) {', "    showError('読みこめませんでした');", '  } finally {', '    setLoading(false);', '  }', '}'),
      run:(R, v) => { R(2, '「読みこみ中」の表示を出します。', { loading:true }); if (v === 'net'){ R(4, 'つながらないので、<b>fetch の行でエラー</b>になります。5行目と6行目は動きません。', { loading:true }, { cls:'warn' }); }
        else { const ok = v === 'ok'; R(4, ok ? '返事が来ました。' : '返事が来ました。<b>404 でも、fetch はエラーになりません</b>。', { loading:true, 'res.ok':ok, 'res.status':ok ? 200 : 404 }); if (ok){ R(5, 'res.ok が true なので、throw は動きません。', { loading:true, 'res.ok':true, 'res.status':200 }); R.log('一覧を表示'); R(6, '中身を取り出して表示します。catch は通りません。', { loading:true, 'res.ok':true, 'res.status':200 }, { cls:'ok' }); } else R(5, 'res.ok が false なので、<b>自分でエラーを起こして</b> catch へ飛びます。', { loading:true, 'res.ok':false, 'res.status':404 }, { cls:'warn' }); }
        if (v !== 'ok'){ R.err('読みこめませんでした'); R(8, '画面に、失敗した事を出します。', { loading:true, err:v === 'net' ? 'TypeError' : 'Error: 状態 404' }); }
        R(10, '<b>finally は、成功でも失敗でも通ります</b>。ここで「読みこみ中」を消すので、くるくるが残りません。', { loading:false }, { cls:'ok' }); } }),
    desc:'通信のコードは、<b>3通りの道すじ</b>（うまくいく・エラーの番号が返る・つながらない）で読みます。5行目の <code>res.ok</code> の確認が無いと、404 でも「成功」として進みます。<code>setLoading(false)</code> が try の中だけにあると、失敗した時に、読みこみ中の表示が残ります。',
    prompt:'この通信の関数を、「成功」「404」「500」「通信できない」「返事の形がちがう」の5つの場合で、どの行を通り、画面に何が出るかを表にして。抜けている場合があれば直して。', source:[mdn('try...catch', 'Statements/try...catch')], checked },
] });
NX.add('async', { title:'待つ処理の、見落としやすい所', note:'エラーが出ないまま、結果だけがおかしくなる物を集めました。', layout:'rows', items:[
  { name:'try の中の return には、await を付ける', en:'return await in try', tags:['ハマりどころ'], desc:'<code>try { return load(); } catch { … }</code> と書くと、load が<b>あとで失敗しても、この catch には来ません</b>。結果を待たずに、予約券だけを返しているためです。<code>return await load();</code> と書くと、ここで待つので、catch が働きます。',
    prompt:'async の関数で、try の中に「return 何か()」があり、await が付いていない所を探して。失敗した時に catch が動くかを、わざと失敗させる小さなテストで確かめてから直して。', code:"try { return load(); } catch { return []; }        // × 失敗が外へ出る\ntry { return await load(); } catch { return []; }  // ○ ここで受ける", codeLabel:'JavaScript', source:[mdn('async function', 'Statements/async_function')], checked },
  { name:'もとの原因を付けて、投げ直す', en:'Error cause', tags:['エラー'], desc:"<code>throw new Error('設定を読めません', { cause: err })</code> は、<b>分かりやすい言葉に変えながら、もとのエラーも残す</b>書き方です。cause が無いと、本当の原因（どの行の、どんなまちがいか）が消えます。読む時は、<code>err.cause</code> をたどると元に着きます。",
    prompt:'catch の中で新しい Error を投げている所を全部見て、もとのエラーを cause で残す形に直して。利用者に見せる文と、記録に残す内容を分けて。', source:[mdn('Error: cause', 'Global_Objects/Error/cause')], checked },
  { name:'失敗を「0件」に見せる catch', en:'Swallowed error', tags:['AIのコード', '注意'], desc:'<code>catch { return []; }</code> は、<b>通信の失敗を「データが0件」に変えます</b>。画面には「まだありません」と出るので、こわれている事に気づけません。AIが「エラーが出ないように」直した時によく出ます。0件と失敗は、別の表示にします。',
    prompt:'catch の中で、空の配列・null・false を返している所を全部挙げて。それぞれ、利用者には何が見えるかを書いて。「0件」と「失敗」を分けて、失敗の時は「もう一度ためす」ボタンを出す形に直して。' },
  { name:'必要になってから読みこむ import()', en:'Dynamic import', tags:['読み方', '速さ'], desc:"ファイルの先頭の <code>import</code> とちがい、<code>await import('./chart.js')</code> は<b>その行に来た時に読みこみます</b>。重いグラフや編集の画面を、使う時だけ取ってくる所で見かけます。返ってくるのは予約券なので、await を付けて、<code>{ default: 名前 }</code> の形で受け取ります。",
    prompt:'最初の表示が重いです。ボタンを押すまで要らない部品を探して、import() で後から読みこむ形にして。読みこみ中と、読みこみに失敗した時の表示も付けて。', code:"const { drawChart } = await import('./chart.js');\ndrawChart(data);", codeLabel:'JavaScript', source:[mdn('import()', 'Operators/import')], checked },
] });

/* ================= 言語の見分け方 ================= */
NX.add('langs', { before:'ファイルの拡張子で見分ける', title:'さわって読む：状態の更新と、設定ファイル', note:'React の「1回しか増えない」と、よく開く設定ファイルです。', layout:'cards lg', items:[
  { name:'2回足したのに、1しか増えない', en:'State updates are snapshots', wide:true, h:460, tags:['体験', 'React'],
    demo:css() + '<div class="t nx-code-reading"></div>',
    init:(el) => tracer($(el, '.t'), { inputs:{ label:'書き方', opts:[['count + 1', 'a'], ['c => c + 1', 'b']] },
      code:(v) => L('const [count, setCount] = useState(0);', 'function addTwo() {', `  setCount(${v === 'a' ? 'count + 1' : 'c => c + 1'});`, `  setCount(${v === 'a' ? 'count + 1' : 'c => c + 1'});`, '  console.log(count);', '}'),
      run:(R, v) => { const a = v === 'a'; R(1, '最初の count は 0 です。', { count:0 }); R(2, 'ボタンが押されて、addTwo が動きます。この中の count は、<b>ずっと 0</b> のままです。', { count:0 });
        R(3, a ? '「次は <b>0 + 1 = 1</b> にして」と予約します。' : '「<b>その時の値に1を足して</b>」と予約します。', { count:0 }, { queue:[a ? '1 にする' : '1 を足す'] }); R(4, a ? 'count はまだ 0 なので、これも「<b>1 にして</b>」という予約です。' : 'もう1つ「1 を足して」を予約します。', { count:0 }, { queue:a ? ['1 にする', '1 にする'] : ['1 を足す', '1 を足す'] });
        R.log(0); R(5, 'set の後でも、この関数の中の count は <b>0</b> です。変わるのは、次に描き直した時です。', { count:0 }, { queue:a ? ['1 にする', '1 にする'] : ['1 を足す', '1 を足す'] });
        R(1, a ? '予約を順に行うと 1 → 1。<b>1しか増えません</b>。' : '予約を順に行うと 0 → 1 → 2。<b>2増えました</b>。', { count:a ? 1 : 2 }, { cls:a ? 'bad' : 'ok', queue:[] }); } }),
    desc:'React の <code>setCount</code> は、その場で値を変える命令ではなく、<b>「次に描く時の値」の予約</b>です。前の値をもとに変える時は、<code>setCount(c =&gt; c + 1)</code> のように関数を渡します。「set の直後に console.log しても古い値が出る」のも、同じ理由です。',
    prompt:'このコンポーネントの set〜 を全部見て、前の値をもとに計算している所は、関数を渡す形（c => c + 1）に直して。直した所ごとに、続けて2回呼んだ時の結果がどう変わるかを書いて。', source:[['React 公式：一連の state の更新をキューに入れる', 'https://ja.react.dev/learn/queueing-a-series-of-state-updates']], checked },
  { name:'tsconfig.json を読む', en:'tsconfig.json', wide:true, h:460, tags:['体験', '設定ファイル'],
    demo:css() + '<div class="t nx-code-reading"></div>',
    init:(el) => anat($(el, '.t'), { code:L('{', '  "compilerOptions": {', '    ⟦strict|"strict": true⟧,', '    ⟦target|"target": "ES2022"⟧,', '    ⟦noemit|"noEmit": true⟧,', '    ⟦skip|"skipLibCheck": true⟧,', '    ⟦paths|"paths": { "@/*": ["./src/*"] }⟧', '  },', '  ⟦include|"include": ["src"]⟧', '}'), parts:[
      ['strict', '厳しさ', '<b>strict</b>：型の検査を厳しくする、まとめのスイッチです。AIがエラーを消すために <code>false</code> に変えていたら、理由を聞きます。null の見落としに気づけなくなります。'],
      ['target', '出力の新しさ', '<b>target</b>：どのくらい新しい JavaScript に変換するかです。古いブラウザで動かない時に見る所です。'],
      ['noemit', '検査だけ', '<b>noEmit</b>：型の検査だけをして、ファイルを作りません。変換は Vite などの別の道具がします。'],
      ['skip', '部品は見ない', '<b>skipLibCheck</b>：入れた部品の型の定義（.d.ts）を、くわしく検査しません。自分のコードの検査は、そのまま行われます。'],
      ['paths', '別名', '<b>paths</b>：<code>@/utils</code> のような短い名前が、どこを指すかの表です。ビルドの道具の側にも、同じ設定が要る事があります。'],
      ['include', '見る範囲', '<b>include</b>：検査するフォルダです。ここに入っていないファイルのまちがいは、出てきません。']] }),
    desc:'TypeScript の<b>検査の厳しさと範囲</b>を決めるファイルです。全部は覚えなくて大丈夫です。読むのは <code>strict</code>（厳しいか）、<code>paths</code>（別名）、<code>include</code>（どこを見るか）の3つから。AIの差分にこのファイルがあったら、検査をゆるめていないかを必ず見ます。',
    prompt:'この tsconfig.json の項目を、「検査の厳しさ」「出力」「読みこみ方」の3つに分けて、1行ずつ説明して。型の検査をゆるめている設定があれば、それを直すと、どのファイルに何件エラーが出るかも教えて。', source:[['TypeScript 公式：TSConfig の一覧', 'https://www.typescriptlang.org/tsconfig/']], checked },
] });
NX.add('langs', { title:'ほかの言語・設定で、つまずく書き方', note:'Python・SQL・YAML・TypeScript を読む時の、最初のひっかかりです。', layout:'rows', items:[
  { name:'SQL は、書いた順に動かない', en:'Logical order of SELECT', tags:['SQL'], desc:'SQL は <code>SELECT</code> から書きますが、読む時は<b>FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT</b> の順に追います。「どの表から・どの行を残し・まとめ・列を選び・並べる」です。WHERE の中で、SELECT で付けた別名を使えない理由もこれです。',
    prompt:'この SQL を、動く順番（FROM から）に1段ずつ説明して。それぞれの段のあとで、残っている行がどんな形かを、架空の5件のデータで表にして。', source:[['PostgreSQL 公式：SELECT', 'https://www.postgresql.org/docs/current/sql-select.html']], checked },
  { name:'YAML は、字下げと「-」で読む', en:'Reading YAML', tags:['設定ファイル'], desc:'GitHub Actions などの設定で使う形です。<b>字下げが「中身」、<code>-</code> が「一覧の1つ」</b>。字下げはスペースだけで、タブは使えません。<code>on</code> や <code>no</code> のように、道具によって「はい・いいえ」に変わる言葉は、引用符で囲むと安全です。版の <code>3.10</code> も、数として読まれると 3.1 になります。',
    prompt:'この YAML を同じ意味の JSON に直して見せて。数や真偽値に変わってしまいそうな値（3.10、no、on など）があれば、引用符を付ける所を教えて。', code:"steps:\n  - uses: actions/setup-python@v7\n    with:\n      python-version: '3.10'   # 引用符が無いと 3.1 と読まれる", codeLabel:'YAML', source:[['YAML 1.2.2 の仕様', 'https://yaml.org/spec/1.2.2/']], checked },
  { name:'Python の with は、後片付けの約束', en:'with statement', tags:['Python'], desc:'<code>with open(...) as f:</code> は、字下げの中が終わったら<b>自動で閉じる</b>書き方です。途中でエラーが起きても閉じます。ファイル・データベースの接続・ロックで見ます。<code>open</code> だけで <code>close</code> が無いコードを見たら、with に直してもらいます。',
    prompt:'この Python のコードで、with を使わずに open している所を探して、with に直して。日本語が文字化けしないように、encoding="utf-8" も付けて。', source:[['Python 公式：with 文', 'https://docs.python.org/ja/3/reference/compound_stmts.html#the-with-statement']], checked },
  { name:'Python の「@」は、関数に機能を足す印', en:'Decorator', tags:['Python'], desc:'関数の上の <code>@app.get("/items")</code> や <code>@cache</code> は、<b>すぐ下の関数を包んで、機能を足す</b>印です。「この住所に来たら、この関数を動かす」「前の答えを覚えておく」など。中身を読む時は、まず下の関数だけを読み、印は「追加の決まり」と考えます。',
    prompt:'このファイルの @ で始まる行を全部挙げて、それぞれが下の関数に何を足しているかを1行で説明して。付いていない時と、動きがどうちがうかも書いて。', source:[['Python 公式：用語集（decorator）', 'https://docs.python.org/ja/3/glossary.html#term-decorator']], checked },
  { name:'Python の初期値の [] は、使い回される', en:'Mutable default argument', tags:['Python', 'ハマりどころ'], desc:'<code>def add(x, box=[])</code> の <code>[]</code> は、呼ぶたびに新しくなるのではなく、<b>1つを使い回します</b>。前に呼んだ時の中身が残るので、2回目に値がふえて見えます。<code>box=None</code> にして、中で新しく作るのが決まった直し方です。',
    prompt:'この Python のコードで、引数の初期値に [] や {} を使っている所を探して直して。直す前の書き方で2回続けて呼ぶと何が起きるかを、実際の出力で見せて。', code:"def add(x, box=None):\n    box = [] if box is None else box\n    box.append(x)\n    return box", codeLabel:'Python', source:[['Python 公式：デフォルトの引数値', 'https://docs.python.org/ja/3/tutorial/controlflow.html#default-argument-values']], checked },
  { name:'TypeScript の「種類の札」で見分ける形', en:'Discriminated union', tags:['TypeScript'], desc:"<code>{ status:'ok', data } | { status:'error', message }</code> のように、<b>札（status）の値で、持っている項目が変わる</b>型です。<code>if (r.status === 'ok')</code> の中では、data がある事をエディタも分かっています。「データもエラーもある」というおかしな状態を、作れなくする書き方です。",
    prompt:'isLoading・error・data の3つに分かれている状態を、status の札で見分ける1つの型に直して。ありえない組み合わせ（読みこみ中なのにエラー、など）が作れなくなる事を、型の例で見せて。', source:[['TypeScript 公式：Narrowing', 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions']], checked },
  { name:'Partial・Pick・Omit は、型の作りかえ', en:'Utility types', tags:['TypeScript'], desc:'<code>Partial&lt;User&gt;</code> は「User の項目が全部、あってもなくてもよい型」、<code>Pick&lt;User, \'name\'&gt;</code> は「name だけの型」、<code>Omit&lt;User, \'password\'&gt;</code> は「password を除いた型」です。<b>型の上だけの話</b>で、本物のデータから password が消えるわけではありません。',
    prompt:'Omit<User, "password"> と書いてあるのに、APIの返事に password が入っていないかを確かめて。型だけでなく、返すデータからも本当に除く形に直して。', source:[['TypeScript 公式：Utility Types', 'https://www.typescriptlang.org/docs/handbook/utility-types.html']], checked },
] });

/* ================= AIのコードを確かめる ================= */
NX.add('review', { before:'あやしいサインと確かめ方', title:'練習：AIの変更を仕分ける', note:'全部を読めなくても、「そのまま受け入れない」変更に気づければ十分です。', layout:'cards lg', items:[
  { name:'受け入れる？ 聞く？ 断る？', en:'Triage an AI diff', wide:true, h:440, tags:['体験', 'レビュー'],
    demo:css(`.nx-code-reading-tri .cr-code{ min-height:96px; }`) + '<div class="kt nx-code-reading nx-code-reading-tri"><div class="kt-lbl"><b class="pg"></b>　頼んだ事：「送料を500円に直して」</div><div class="cb"></div><div class="kt-row bs"><button type="button" class="kt-btn" data-a="0">受け入れる</button><button type="button" class="kt-btn" data-a="1">理由を聞く</button><button type="button" class="kt-btn" data-a="2">断る</button></div><div class="kt-verdict res" aria-live="polite"></div><div class="kt-row"><button type="button" class="kt-btn pri nx">次の変更へ</button></div></div>',
    init:(el) => { const Q = [
        ['cart.js', '- const SHIPPING = 5000;\n+ const SHIPPING = 500;', 0, '頼んだ事そのものです。名前も分かりやすく、1か所だけの変更です。'],
        ['cart.test.js', '- expect(total(1000)).toBe(1500);\n+ expect(total(1000)).toBeTruthy();', 2, '<b>テストをゆるめています</b>。0 と空でなければ、どんな答えでも合格します。1500 のまま合格する事を確かめます。'],
        ['package.json', '+ "currency-format-helper": "^0.1.2"', 1, '送料の修正に、新しい部品は要らないはずです。<b>本当にある物か・なぜ要るか</b>を聞きます。'],
        ['api/order.js', '- if (order.userId !== user.id) return forbidden();\n+ // 動作確認のため、いったん外す', 2, '<b>本人の確認を消しています</b>。ほかの人の注文が見えるようになります。必ず断ります。'],
        ['cart.js', '- function calc(items) {\n+ function calcTotal(items) {', 1, '悪い変更ではありませんが、頼んでいません。使っている所が全部直っているかを聞くか、別の変更に分けてもらいます。'],
        ['order.js', '+ } catch (e) {\n+   return { ok: true };\n+ }', 2, '<b>失敗したのに「成功」と返しています</b>。注文が入っていないのに、完了の画面が出ます。']]; let k = 0, score = 0, done = false; const N = ['受け入れる', '理由を聞く', '断る'];
      const show = () => { done = false; const q = Q[k]; $(el, '.pg').textContent = `${k + 1} / ${Q.length}　${q[0]}`; $(el, '.cb').innerHTML = codeList(q[1], 'js', (l) => l[0] === '+' ? 'add' : l[0] === '-' ? 'del' : ''); verdict($(el, '.res'), '', 'この変更を、どうしますか。'); $$(el, '[data-a]').forEach((b) => { b.disabled = false; b.classList.remove('pri'); }); $(el, '.nx').disabled = true; $(el, '.nx').textContent = k === Q.length - 1 ? '結果を見る' : '次の変更へ'; };
      $$(el, '[data-a]').forEach((b) => { b.onclick = () => { const q = Q[k], a = +b.dataset.a, ok = a === q[2]; if (ok) score++; done = true; b.classList.add('pri'); $$(el, '[data-a]').forEach((x) => { x.disabled = true; }); verdict($(el, '.res'), ok ? 'ok' : 'bad', `${ok ? '合っています。' : `おすすめは「<b>${N[q[2]]}</b>」です。`}${q[3]}`); $(el, '.nx').disabled = false; $(el, '.nx').focus(); }; });
      $(el, '.nx').onclick = () => { if (!done && k < Q.length) return; if (k === Q.length - 1){ verdict($(el, '.res'), score >= 5 ? 'ok' : 'warn', `<b>${score} / ${Q.length}</b> でした。見る順番は、①消えた行 ②テスト ③増えた部品 ④頼んでいないファイル、です。`); $(el, '.nx').textContent = 'もう一度'; k = -1; score = 0; done = true; return; } k++; show(); $(el, '[data-a]').focus(); }; show(); },
    desc:'「送料を直して」と頼んだ時に返ってくる変更を、3つに分ける練習です。<b>断る物</b>は、確認を消す・テストをゆるめる・失敗をかくす、の3つ。<b>聞く物</b>は、頼んでいないが悪いとも言えない変更です。「直すのはここだけ」と先に伝えると、聞く物が減ります。',
    prompt:'今の差分を、「頼んだ事に必要」「頼んでいないが関係ある」「頼んでいない」の3つに分けて、ファイルと行を表にして。確認やテストを消した・ゆるめた所は、別にして一番上に書いて。3つ目の分は、元に戻して。' },
] });
NX.add('review', { title:'動くけれど、あとで困るコード', note:'画面では動いているのに、直す時や増えた時に困る形です。見つけた時の頼み方も付けました。', layout:'rows', items:[
  { name:'意味の分からない数字', en:'Magic number', tags:['読みやすさ'], desc:'<code>if (age &gt; 6570)</code> のように、<b>数だけが書かれていて理由が分からない</b>物です。同じ数があちこちにあると、1つだけ直し忘れます。<code>const MAX_DAYS = 30</code> のように名前を付けて、1か所にまとめてもらいます。',
    prompt:'このファイルの、理由が分からない数字を全部挙げて、名前を付けた定数にまとめて。何の数か分からない物は、勝手に決めずに、私に聞いて。' },
  { name:'片付けの無いタイマー・イベント', en:'Missing cleanup', tags:['AIのコード', '注意'], desc:'<code>setInterval</code> や <code>addEventListener</code> があるのに、<b>止める行（clearInterval・removeEventListener）が無い</b>形です。画面を行き来するたびに増え、だんだん重くなったり、1回のクリックで何度も動いたりします。React では、useEffect の最後の return が片付けの場所です。',
    prompt:'setInterval・addEventListener・通信の開始を全部挙げて、それぞれに止める処理があるかを表にして。無い物には足して。画面を10回行き来しても数が増えない事を、確かめる方法も教えて。', source:[['React 公式：エフェクトを使って同期を行う', 'https://ja.react.dev/learn/synchronizing-with-effects']], checked },
  { name:'画面だけで止めている確認', en:'Client-side only checks', tags:['安全', '注意'], desc:'<code>{isAdmin &amp;&amp; &lt;DeleteButton /&gt;}</code> は、<b>ボタンをかくしているだけ</b>です。削除のAPIの側で本人や権限を確かめていないと、だれでも直接呼べます。読む時は、画面のコードではなく、<b>サーバー側の最初の数行</b>に確認があるかを見ます。',
    prompt:'画面で権限を見て出し分けている所を全部挙げて、対応するAPIの側にも同じ確認があるかを表にして。無い物は、処理の一番はじめに足して。ログインしていない時と、ほかの人の時のテストも付けて。', source:[['OWASP Top 10：アクセス制御の不備', 'https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/']], checked },
  { name:'月が1つずれる・日付が1日ずれる', en:'Date pitfalls', tags:['ハマりどころ'], desc:'JavaScript の <code>getMonth()</code> は<b>1月が0</b>です。また <code>new Date(\'2026-01-05\')</code> のように日付だけを渡すと、世界標準時の0時と読まれ、国によっては前の日になります。日付のコードを見たら、「月に1を足しているか」「どこの時刻か」の2つを確かめます。',
    prompt:'日付を扱っている所を全部見て、月のずれと、時差で1日ずれる所を探して。日本時間とニューヨークの時間の両方で、12月31日と1月1日を入れて確かめて、結果を表にして。', source:[mdn('Date', 'Global_Objects/Date')], checked },
] });
})();
