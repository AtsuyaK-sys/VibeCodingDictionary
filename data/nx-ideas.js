/* ideas — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT;
const { verdict } = IDX;
const DAY = '2026年12月29日';
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const num = (el, d) => { const v = parseFloat(String(el.value).normalize('NFKC')); return Number.isFinite(v) ? v : d; };

/* 見本の見た目。.kt・.kt-in・.id-out は、前からある見本と同じ物を使う */
const CSS = `<style>
.nx-ideas button{ min-height:44px; }
.nx-ideas .kt-seg button{ padding:4px 14px; font-size:13px; }
.nx-ideas .kt-in{ min-height:44px; font-size:14px; }
.nx-ideas textarea.kt-in{ min-height:230px; line-height:1.8; resize:vertical; }
.nx-ideas .kt-btn{ padding:4px 16px; font-size:13px; }
.nx-ideas .kt-verdict{ padding:10px 14px; font-size:14px; line-height:1.7; }
.nx-ideas label{ min-width:0; font-size:13px; font-weight:700; }
.nx-ideas label > .kt-in{ display:block; margin-top:4px; }
.nx-ideas input[type=range]{ display:block; width:100%; height:44px; margin:0; accent-color:var(--accent); }
.nx-ideas-2{ display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px 20px; align-items:start; }
.nx-ideas-3{ display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:10px 16px; align-items:start; }
.nx-ideas-2 > *, .nx-ideas-3 > *{ min-width:0; }
.nx-ideas-p{ margin:0; border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.65; }
.nx-ideas-p > *{ padding:9px 14px; } .nx-ideas-p > * + *{ border-top:1px solid var(--border); }
.nx-ideas-p small{ display:block; font-size:13px; color:var(--muted); }
.nx-ideas-p b{ font-weight:700; }
.nx-ideas-big{ font-size:22px; font-weight:700; line-height:1.5; }
.nx-ideas-ck{ display:grid; grid-template-columns:24px minmax(0, 1fr); gap:0 6px; }
.nx-ideas-ck::before{ content:"○"; font-weight:700; color:var(--ok); } .nx-ideas-ck.no::before{ content:"×"; color:var(--bad); }
.nx-ideas-ck small{ grid-column:2; }
.nx-ideas-line{ padding:20px 0 4px; } .nx-ideas-line .ln{ position:relative; display:flex; height:44px; }
.nx-ideas-line i{ display:flex; align-items:center; justify-content:center; min-width:0; overflow:hidden; white-space:nowrap; color:var(--text); font:700 13px var(--font); }
.nx-ideas-line .ng{ background:color-mix(in srgb, var(--bad) 22%, var(--surface)); } .nx-ideas-line .mid{ background:color-mix(in srgb, var(--warn) 22%, var(--surface)); } .nx-ideas-line .go{ background:color-mix(in srgb, var(--ok) 24%, var(--surface)); }
.nx-ideas-line b{ position:absolute; top:-6px; bottom:-4px; width:4px; margin-left:-2px; background:var(--stage-ink); } .nx-ideas-line b::before{ content:""; position:absolute; left:-7px; top:-10px; border:9px solid transparent; border-top:12px solid var(--stage-ink); border-bottom:0; }
.nx-ideas-bar{ display:grid; grid-template-columns:minmax(0, 9em) minmax(0, 1fr) 3.4em; gap:10px; align-items:center; }
.nx-ideas-bar i{ display:block; height:16px; min-width:2px; border-radius:2px; background:var(--accent); }
.nx-ideas-bar em{ font-style:normal; font-weight:700; text-align:right; font-variant-numeric:tabular-nums; }
@media (max-width:760px){ .nx-ideas-2{ grid-template-columns:minmax(0, 1fr); } }
@media (max-width:600px){ .nx-ideas-3{ grid-template-columns:minmax(0, 1fr); } }
</style>`;
const box = (html) => CSS + `<div class="kt nx-ideas">${html}<div class="kt-verdict res" aria-live="polite"></div></div>`;
const off = (el) => () => { $$(el, 'button, input, textarea, select').forEach((x) => { x.onclick = x.oninput = x.onchange = null; }); };
const demo = (name, en, html, init, desc, prompt, more) => Object.assign({ name, en, wide:true, tags:['体験'], demo:box(html), init:(el) => { init(el); return off(el); }, desc, prompt }, more || {});

/* ================= はじめる：問いを立てる ================= */
const QS = ['図書館をもっとよくするには？', '中学生のために、宿題アプリを作るには？', 'どうすれば、放課後に家で集中できない中学生が、図書館に寄りたくなるか？'];
const ASK = [
  ['「どうすれば〜か」の形', (q) => /(どうすれば|どうしたら|どうやって).*(か|？|\?)\s*[？?]?$/.test(q), '「どうすれば、〜できるか？」の形にすると、答えがいくつも出せます。'],
  ['だれの話か', (q) => /(人|者|客|家族|親|子ども|小学生|中学生|高校生|大学生|学生|店員|新人|社員|住民|利用者|高齢)/.test(q), '「だれが」を1つ入れます。みんなのため、では案がぼやけます。'],
  ['どんな場面・困りごとか', (q) => /(とき|時に|前に|後に|中に|朝|夜|昼|放課後|休日|はじめて|初めて|できない|困|忘れ|待|苦手|迷|不安|面倒)/.test(q), '時間・場所・困っている事のどれかを入れます。'],
  ['答えがまだ入っていない', (q) => !/(アプリ|サイト|SNS|カフェ|AI|ロボット|ポスター|チラシ|イベント|講座|システム|動画|キャンペーン)/i.test(q), '作る物の名前が入っています。それは答えの1つなので、問いからは外します。'],
];
NX.add('start', { title:'問いを立てる', note:'案の良し悪しは、問いの良し悪しで決まる所が大きいです。広げる前に、問いを1文にします。', layout:'cards lg', items:[
  demo('問いの大きさを整える', 'How might we…?',
    '<div class="kt-row s1"></div><label>問い<input class="kt-in q" aria-label="問い"></label><div class="nx-ideas-2"><div class="nx-ideas-p ck"></div><pre class="id-out out"></pre></div>',
    (el) => {
      const run = () => { const q = $(el, '.q').value.trim(), r = ASK.map(([l, f, how]) => [l, !!q && f(q), how]), ng = r.filter((x) => !x[1]);
        $(el, '.ck').innerHTML = r.map(([l, ok, how]) => `<div class="nx-ideas-ck${ok ? '' : ' no'}"><b>${l}</b>${ok ? '' : `<small>${how}</small>`}</div>`).join('');
        $(el, '.out').textContent = ng.length || !q ? '（4つそろうと、ここに頼み方が出ます）' : `次の問いに、ちがう方向の案を15個出して。\n「${q}」\n案は1行ずつ。似た案は1つにまとめて。まだ評価はしないで。`;
        verdict($(el, '.res'), !q ? 'warn' : ng.length > 1 ? 'bad' : ng.length ? 'warn' : 'ok', !q ? '問いを1文で書きます。' : ng.length ? `あと <b>${ng.length} つ</b>：${ng.map((x) => x[0]).join('・')}。` : 'だれの・どんな場面の話かが分かり、答えはまだ決まっていません。このまま案を広げられます。'); };
      $(el, '.q').oninput = run;
      $(el, '.s1').append(seg(['大きすぎる問い', '答えが入った問い', 'ちょうどよい問い'], (i) => { $(el, '.q').value = QS[i]; run(); }).el); },
    '「もっとよくするには？」は大きすぎ、「アプリを作るには？」は<b>もう答えが入っています</b>。<b>だれの・どんな場面の・何が困るか</b>まで書き、作る物は書かないのが、ちょうどよい大きさです。英語の頭の字から HMW とも呼ばれます。見本は、言葉が入っているかだけを見ます。',
    '次の困りごと（貼る）を、「どうすれば、〜できるか？」の問いに直して。大きさのちがう物を3つ（広い・中くらい・せまい）。だれの話かと場面を入れ、作る物の名前は入れないで。',
    { tags:['体験', '最重要'], source:[['IDEO.org Design Kit：How Might We', 'https://www.designkit.org/methods/how-might-we.html']], checked:DAY }),
] });
NX.add('start', { title:'考え始める前にする事', note:'AI に案を頼む前に、5分だけ使うと、出てくる案が変わります。', layout:'rows', items:[
  T('2つのひし形（ダブルダイヤモンド）', 'Double Diamond', '1つ目のひし形で<b>困りごとを広く調べて1つに決め</b>、2つ目のひし形で<b>答えを広げて試し、しぼる</b>という進め方の図です。英国のデザイン・カウンシルが広めました。案をすぐ出したくなった時に、「今は、問題を決める前か、後か」を見直せます。',
    '「（困りごと）」について、ダブルダイヤモンドの4つの段階（調べる・決める・広げる・届ける）のうち、私は今どこにいるかを、下のメモから判断して。足りない段階と、次にする事を3つ挙げて。', ['進め方'], { source:[['Design Council：The Double Diamond', 'https://www.designcouncil.org.uk/resources/the-double-diamond/']], checked:DAY }),
  T('困った場面を1つだけ書く', 'One concrete scene', '「使いにくい」のような感想でなく、<b>いつ・どこで・だれが・何をしようとして・どうなったか</b>を3行で書きます。実際に見た場面を1つ渡すと、AI の案が、ふんわりした物から使える物に変わります。想像で書いた所には「想像」と付けます。',
    '次の場面（3行で書いた物を貼る）を読んで、困っている原因の候補を5つ挙げて。私が書いた事実と、あなたの推測を分けて書いて。まだ解決の案は出さないで。', ['最重要']),
  T('なぜを重ねて、元の困りごとに戻る', 'Ask why', '「自習席を増やしたい」に「なぜ？」と聞くと、「家で集中できないから」に戻れます。<b>やりたい事の後ろにある困りごと</b>まで戻ると、席を増やす以外の案も出てきます。答えが人のせいや性格の話になったら、しくみの話に戻します。',
    '私は「（やりたい事）」をしたい。「なぜ？」と1つずつ、最大5回まで質問して。私が答えたら次を聞いて。最後に、元の困りごとを1文にまとめ、別の解き方を5つ出して。'),
  T('事実・想像・願いを分ける', 'Facts, guesses, wishes', 'メモを3つに分けてから考え始めます。<b>事実</b>は見た物・数えた物、<b>想像</b>は「たぶん」、<b>願い</b>は「こうなってほしい」。混ざったまま渡すと、AI は願いまで事実として扱い、それを土台に案を作ります。',
    '次のメモを、事実・想像・願いの3つに分けて表にして。迷う物は「どちらか」と書き、どうすれば事実だと確かめられるかを1行で添えて。'),
] });

/* ================= 広げる ================= */
const SAME = '宿題カフェ\n放課後の宿題カフェ\n夜の図書館ツアー\n図書館の夜ツアー\n本の福袋\n本の福袋を配る\n司書さんに1日弟子入り\n部活の道具を貸し出す\n雨の日だけのスタンプ\n雨の日スタンプ2倍';
const grams = (s) => { const t = s.normalize('NFKC').replace(/[\s・、。「」のをにでとがはも]/g, ''), r = new Set(); for (let i = 0; i < t.length - 1; i++) r.add(t.slice(i, i + 2)); return r.size ? r : new Set([t]); };
const near = (a, b) => { const A = grams(a), B = grams(b); let n = 0; A.forEach((x) => { if (B.has(x)) n++; }); return n / Math.min(A.size, B.size); };   // 短いほうの案の言葉が、どれだけ長いほうに入っているか
const groupIdeas = (list) => { const g = list.map((_, i) => i), top = (i) => (g[i] === i ? i : top(g[i])); list.forEach((a, i) => { for (let j = 0; j < i; j++) if (near(a, list[j]) >= 0.5) g[top(i)] = top(j); }); const m = new Map(); list.forEach((a, i) => { const k = top(i); m.set(k, [...(m.get(k) || []), a]); }); return [...m.values()]; };
const MIX = [['だれ', '放課後の中学生、小さい子の親、夜おそい会社員、ひとりぐらしの高齢者'], ['いつ・どこ', '雨の日、閉まる前の30分、駅の待合室、入口の前'], ['何を', '本を交換する、10分だけ教わる、静かに作業する、おすすめを1枚書く']];
const parts = (s) => String(s).split(/[、,\n]+/).map((x) => x.trim()).filter(Boolean).slice(0, 12);
NX.add('diverge', { title:'数えて、混ぜて、もっと広げる', note:'「たくさん出た」を、数で確かめる見本と、案を機械的に増やす見本です。', layout:'cards lg', items:[
  demo('似た案をまとめて、方向の数を数える', 'Count directions, not ideas',
    '<div class="nx-ideas-2"><label>案（1行に1つ）<textarea class="kt-in ta" spellcheck="false"></textarea></label><div><div class="nx-ideas-big cnt"></div><div class="nx-ideas-p gr"></div></div></div>',
    (el) => { const ta = $(el, '.ta'); ta.value = SAME;
      const run = () => { const a = ta.value.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 40), g = groupIdeas(a), dup = g.filter((x) => x.length > 1);
        $(el, '.cnt').textContent = `${a.length} 案 → ${g.length} 方向`;
        $(el, '.gr').innerHTML = g.map((x) => `<div><b>${esc(x[0])}</b>${x.length > 1 ? `<small>似ている：${x.slice(1).map(esc).join('、')}</small>` : ''}</div>`).join('');
        verdict($(el, '.res'), a.length < 2 ? 'warn' : dup.length ? 'warn' : 'ok', a.length < 2 ? '案を2つ以上書きます。' : dup.length ? `言葉の近い案が <b>${dup.length} 組</b>あります。数は ${a.length} でも、方向は ${g.length} です。「この ${g.length} 方向とはちがう向きで」と頼み直します。` : `${a.length} 案とも、言葉の重なりは小さめです。意味が同じ物が無いかは、自分で読んで確かめます。`); };
      ta.oninput = run; run(); },
    '案が10個あっても、言いかえただけの物が混ざっていれば、考えた方向はもっと少ないです。この見本は<b>字の重なり</b>だけで似た案をまとめます。言葉がちがって中身が同じ案は見つけられないので、そこは人か AI が読みます。',
    '次の案の一覧（貼る）を、中身が同じ物どうしでまとめて。まとまりごとに短い名前を付け、いくつの方向があるかを数えて。そのあと、どのまとまりにも入らない新しい方向を5つ出して。', { tags:['体験', '最重要'] }),
  demo('3つの欄を掛け合わせる', 'Morphological box',
    `<div class="nx-ideas-3">${MIX.map(([l, v], i) => `<div><label>${l}（「、」で区切る）<textarea class="kt-in ax" style="min-height:112px" data-i="${i}" spellcheck="false">${v}</textarea></label><label style="display:flex;gap:8px;align-items:center;min-height:44px"><input type="checkbox" class="lk" data-i="${i}" style="width:22px;height:22px;accent-color:var(--accent)">${l}は変えない</label></div>`).join('')}</div><div class="nx-ideas-p"><div class="nx-ideas-big now"></div></div><div class="kt-row"><button type="button" class="kt-btn pri go">次の組み合わせ</button></div>`,
    (el) => { let cur = [0, 0, 0], seen = new Set();
      const ax = () => $$(el, '.ax').map((x) => parts(x.value));
      const show = () => { const a = ax(), all = a.reduce((n, x) => n * x.length, 1);
        if (!all){ $(el, '.now').textContent = '—'; verdict($(el, '.res'), 'warn', '3つの欄に、1つずつは書きます。'); return; }
        cur = cur.map((c, i) => c % a[i].length); const s = cur.map((c, i) => a[i][c]); seen.add(s.join('／'));
        $(el, '.now').textContent = s.join(' × ');
        verdict($(el, '.res'), seen.size >= all ? 'ok' : '', `組み合わせは全部で ${a.map((x) => x.length).join(' × ')} = <b>${all} 通り</b>。見たのは ${Math.min(seen.size, all)} 通りです。変に見える組ほど、「どうすれば成り立つか」を1分だけ考えます。`); };
      const next = () => { const a = ax(), lk = $$(el, '.lk').map((x) => x.checked); if (a.some((x) => !x.length)) return show();
        const pool = []; a[0].forEach((_, i) => a[1].forEach((_, j) => a[2].forEach((_, k) => { const c = [i, j, k]; if (c.every((v, n) => !lk[n] || v === cur[n] % a[n].length) && !seen.has(c.map((v, n) => a[n][v]).join('／'))) pool.push(c); })));
        if (!pool.length){ verdict($(el, '.res'), 'ok', '変えない欄を決めたままで出せる組み合わせは、全部見ました。チェックを外すか、言葉を足します。'); return; }
        cur = pool[Math.floor(Math.random() * pool.length)]; show(); };
      $(el, '.go').onclick = next; $$(el, '.ax').forEach((x) => { x.oninput = () => { seen = new Set(); show(); }; }); show(); },
    '題材を<b>3つの欄に分け</b>、それぞれの候補を掛け合わせて案を作る方法です。形態分析と呼ばれ、天文学者のフリッツ・ツビッキーが広めました。4×4×4 でも64通りになります。気に入った欄は「変えない」にして、残りだけを回します。',
    '「（テーマ）」を考えるための軸を3つ決め、それぞれに候補を6つずつ出して表にして。次に、ふつうは組み合わせない3組を選び、それぞれ「成り立つとしたら、どんな形か」を2行で書いて。',
    { source:[['Swedish Morphological Society：General Morphological Analysis', 'https://www.swemorph.com/ma.html']], checked:DAY }),
] });
NX.add('diverge', { title:'広げるやり方の名前', note:'名前を知っていると、「〇〇のやり方で」と短く頼めます。', layout:'rows', items:[
  T('書いて回す（ブレインライティング）', 'Brainwriting 6-3-5', '<b>6人が3つずつ、5分で</b>紙に書き、となりへ回して、前の人の案に足していく方法です。6回まわすと 6×6×3＝108 の案になる計算です。ベルント・ローバッハが考えました。声の大きい人に流されにくく、ひとりの時は AI に5人分の役を頼めます。',
    '「（テーマ）」で6・3・5法をします。あなたは、立場のちがう5人の役。まず私が3つ書きます。次に5人が、前の人の案に足すか変えるかして、3つずつ書いて。1周ごとに表で見せて、そこで止まって。', ['手法'], { source:[['ペンシルベニア州立大学：Brainwriting', 'https://creativity.psu.edu/project/brainwriting']], checked:DAY }),
  T('8分で8つ描く（クレイジー・エイト）', 'Crazy Eights', '紙を8つに折り、<b>1つ1分、合わせて8分</b>で、ちがう案を8つ描きます。短い時間で考えを変えるデザインスプリントの方法です。画面や売り場のように、形のある物を考える時に向きます。絵は丸と四角と線で十分です。描いた紙を写真に撮れば、AI に説明を渡せます。',
    'この写真は、8分で描いた8つの案です（貼る）。1つずつ、何をしようとした絵かを1行で説明して。読み取れない物は「分からない」と書いて。最後に、8つに出てこなかった向きを3つ教えて。', ['手法'], { source:[['Clearleft：Crazy Eights', 'https://clearleft.com/posts/crazy-eights']], checked:DAY }),
  T('わざと最悪の案を出す', 'Worst possible idea', '「いちばん人が来ない図書館は？」のように、<b>最悪の案を先に出して、ひっくり返す</b>方法です。良い案を出そうとすると手が止まる時や、周りに気をつかう場で使えます。笑える案の中に、今やってしまっている事が見つかることもあります。',
    '「（テーマ）」を、わざと失敗させる案を10個出して。次に、それぞれを逆にした良い案を1行ずつ並べて表にして。最後に、最悪の案のうち、実際の現場で起きていそうな物に印を付けて。'),
  T('9つのマスで広げる', '3 × 3 grid', '3×3 のまん中にテーマ、<b>周りの8マスに言葉</b>を書きます。次に、8つの言葉をそれぞれ別の表のまん中に置いて、また8つ書きます。マスを全部うめる決まりなので、7つ目や8つ目に、ふだん出ない言葉が出ます。',
    'まん中が「（テーマ）」の3×3のマスを作って。周りの8マスは、人・場所・時間・お金・道具・気持ち・じゃまする物・終わった後、の見方で1つずつうめて。表の形で。私が1つ選んだら、それをまん中にして、もう1枚作って。'),
  T('みんなの案が似てくるのを防ぐ', 'Collective sameness', '短い物語を書く実験では、AI の案を使った人の作品は評価が上がりましたが、<b>作品どうしは似てきました</b>。同じ聞き方をすれば、ほかの人も似た案を受け取ります。自分だけが見た場面・土地の事情・失敗談を渡すと、よそと重なりにくくなります。',
    '「（テーマ）」の案を10個。ただし、だれが頼んでも出そうな案を先に5つ書き、それは使わないで。残りは、下の私だけの事情（貼る）から出発した案にして。どの事情を使ったかも書いて。', ['最重要'],
    { source:[['Doshi & Hauser（2024）Science Advances：Generative AI enhances individual creativity but reduces the collective diversity of novel content', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11244532/']], checked:DAY }),
] });

/* ================= しぼる ================= */
const PAIR = '宿題カフェ、夜の図書館ツアー、本の福袋、雨の日スタンプ、司書さんに弟子入り';
const VOTE = [['宿題カフェ', [[4, 2], [4, 2], [3, 2]]], ['夜の図書館ツアー', [[4, 2], [2, 4], [3, 4]]], ['本の福袋', [[3, 1], [2, 1], [3, 2]]], ['全館の改装', [[2, 4], [1, 4], [2, 4]]]];
const WHO = ['司書', '学生', '館長'];
NX.add('converge', { title:'迷いをほどく', note:'物差しで点を付けにくい時と、人によって点がちがう時の見本です。', layout:'cards lg', items:[
  demo('2つずつ比べて、順位を決める', 'Pairwise comparison',
    '<label>案（「、」で区切る。3〜6つ）<input class="kt-in ls" aria-label="比べる案"></label><div class="kt-lbl pg" style="color:var(--stage-ink)"></div><div class="nx-ideas-2 vs"></div><div class="nx-ideas-p rk"></div><div class="kt-row"><button type="button" class="kt-btn bk">1つ戻る</button><button type="button" class="kt-btn re">最初から</button></div>',
    (el) => { let it = [], pairs = [], ans = [];
      const start = () => { it = [...new Set(parts($(el, '.ls').value))].slice(0, 6); pairs = []; for (let d = 1; d < it.length; d++) for (let i = 0; i + d < it.length; i++) pairs.push([i, i + d]); ans = []; draw(); };
      const draw = () => { const win = it.map(() => 0); ans.forEach((a) => { win[a]++; }); const left = pairs.length - ans.length, vs = $(el, '.vs');
        $(el, '.pg').textContent = it.length < 3 ? '案を3つ以上書きます' : left ? `どちらを先にやりたい？（${ans.length + 1} / ${pairs.length} 回目）` : `${pairs.length} 回、全部くらべました`;
        vs.innerHTML = left && it.length > 2 ? pairs[ans.length].map((i) => `<button type="button" class="kt-btn" style="min-height:64px;font-size:16px;white-space:normal" data-i="${i}">${esc(it[i])}</button>`).join('') : '';
        $$(vs, 'button').forEach((b) => { b.onclick = () => { ans.push(+b.dataset.i); draw(); const n = $(el, '.vs button'); if (n) n.focus({ preventScroll:true }); }; });
        const order = it.map((n, i) => [n, win[i]]).sort((a, b) => b[1] - a[1]);
        $(el, '.rk').innerHTML = order.map(([n, w]) => `<div class="nx-ideas-bar"><span>${esc(n)}</span><i style="width:${it.length > 1 ? w / (it.length - 1) * 100 : 0}%"></i><em>${w} 勝</em></div>`).join('');
        const N = it.length, loop = N * (N - 1) * (N - 2) / 6 - win.reduce((s, w) => s + w * (w - 1) / 2, 0), top = order.filter((x) => x[1] === order[0][1]);
        verdict($(el, '.res'), it.length < 3 ? 'warn' : left ? '' : loop || top.length > 1 ? 'warn' : 'ok', it.length < 3 ? '比べるには、案が3つ以上要ります。' : left ? 'むずかしく考えず、すぐ選びます。迷った組は、あとで理由を話します。' : top.length > 1 ? `1番が <b>${top.map((x) => esc(x[0])).join('・')}</b> で並びました。この中だけで、もう一度くらべます。` : loop ? `1番は <b>${esc(order[0][0])}</b>。ただし「AはBより、BはCより、CはAより上」という三すくみが <b>${loop} 組</b>あります。途中で物差しが変わったしるしです。` : `1番は <b>${esc(order[0][0])}</b>。選び方に矛盾はありません。勝った理由を1行で書いて残します。`); };
      $(el, '.ls').value = PAIR; $(el, '.ls').oninput = start; $(el, '.re').onclick = start; $(el, '.bk').onclick = () => { ans.pop(); draw(); }; start(); },
    '5つの案に1番から5番を付けるのはむずかしくても、<b>2つから1つを選ぶ</b>のは簡単です。全部の組をくらべ、勝った数で並べます。5案なら10回です。<b>三すくみ</b>が出たら、途中で大事にする事が変わっています。物差しを1つに決めて、やり直します。',
    '次の5つの案（貼る）を、2つずつ全部くらべます。あなたは1組ずつ「どちらを先にやりますか」と聞くだけにして、意見は言わないで。私の答えを記録し、最後に勝った数の表と、答えに矛盾がある組を見せて。', { tags:['体験', '最重要'] }),
  demo('点の割れた案を見つける', 'Where the team disagrees',
    `<div class="nx-ideas-2"><div><div class="s1"></div><div class="wr"></div></div><div class="nx-ideas-p all"></div></div>`,
    (el) => { const v = VOTE.map(([n, p]) => [n, p.map((x) => [...x])]); let k = 1;
      const kind = (p) => IDC.IE[IDC.ie(p[0], p[1])][0];
      const sum = () => { const r = v.map(([n, ps]) => { const ks = ps.map(kind); return { n, ks, one:new Set(ks).size === 1 }; });
        $(el, '.all').innerHTML = r.map((x, i) => `<div${i === k ? ' style="background:var(--accent-soft)"' : ''}><b>${esc(x.n)}</b>：${x.one ? `3人とも「${x.ks[0]}」` : '<b style="color:var(--bad)">割れている</b>'}<small>${x.one ? '話し合いは短くてよい' : WHO.map((w, j) => `${w}＝${x.ks[j]}`).join('、')}</small></div>`).join('');
        const sp = r.filter((x) => !x.one); verdict($(el, '.res'), sp.length ? 'warn' : 'ok', sp.length ? `話し合うのは <b>${sp.map((x) => esc(x.n)).join('・')}</b>。平均の点を出す前に、「どんな場面を思いうかべて付けた？」と聞きます。` : '4つとも、分け方が3人でそろいました。すぐ決められます。'); };
      const row = () => { $(el, '.wr').innerHTML = `<p style="margin:10px 0 4px;font-size:14px;font-weight:700">${esc(v[k][0])}</p>` + WHO.map((w, j) => `<div class="nx-ideas-2" style="grid-template-columns:3em repeat(2, minmax(0, 1fr));align-items:center;gap:0 12px"><b>${w}</b>${['効果', '手間'].map((l, f) => `<label>${l} <span>${v[k][1][j][f]}</span><input type="range" min="1" max="4" value="${v[k][1][j][f]}" data-j="${j}" data-f="${f}" aria-label="${w}が付けた${l}"></label>`).join('')}</div>`).join('');
        $$(el, '.wr input').forEach((x) => { x.oninput = () => { v[k][1][+x.dataset.j][+x.dataset.f] = Math.min(4, Math.max(1, num(x, 1))); x.parentElement.querySelector('span').textContent = v[k][1][+x.dataset.j][+x.dataset.f]; sum(); }; }); sum(); };
      $(el, '.s1').append(seg(v.map((x) => x[0]), (i) => { k = i; row(); }, 1).el); },
    '3人が別々に付けた点から、<b>意見の割れた案</b>だけを見つけます。同じ「夜の図書館ツアー」でも、手間を小さいと見る人と大きいと見る人では、分け方が変わります。平均すると、その食いちがいが消えます。点は<b>見せ合う前に、別々に</b>付けます。',
    '3人が付けた効果と手間の点（表を貼る）を見て、点が2つ以上はなれている案を選んで。それぞれ、なぜ差が出たかの見立てを2つと、その場で聞く質問を1つ書いて。平均の点は出さないで。'),
] });
NX.add('converge', { title:'選び方の道具', note:'人数や時間に合わせて選びます。どれも、AI には準備とまとめを頼めます。', layout:'rows', items:[
  T('近い案を集めて、見出しを付ける（KJ法）', 'KJ method / affinity grouping', '1枚に1つの案を書いたカードを広げ、<b>近い物を数枚ずつ重ね、まとまりに短い見出し</b>を付けます。文化人類学者の川喜田二郎が考え、頭文字から KJ法 と呼ばれます。先に分類の箱を作らず、カードから組み立てるのが大事です。1枚だけ残る案も、無理に入れません。',
    '次の案（1行に1つ、貼る）を、近い物どうしで数個ずつまとめて。先に分類を決めず、案の中身から組み立てて。まとまりごとに、中身が分かる短い見出しを付けて。どこにも入らない物は「1枚だけ」として残して。', ['手法', '最重要'], { source:[['立命館大学：ブレーンストーミングとKJ法', 'https://www.ritsumei.ac.jp/~yamai/kj.htm']], checked:DAY }),
  T('シールで投票する（ドット投票）', 'Dot voting', '1人に同じ数のシールを配り、よいと思う案に貼って、<b>多く集まった案に話をしぼる</b>方法です。人数が多く、案が10を超える時に向きます。人の貼った後に貼ると引きずられるので、先に心の中で決めてから、いっせいに貼ります。投票は決定ではなく、話す順番を決める物です。',
    'ドット投票の説明文を、はじめての人向けに120字で書いて。1人3票、同じ案に2票まで、貼る前に1分だけ黙って決める、という決まりを入れて。司会が読む言葉と、票が並んだ時の進め方も付けて。', ['手法'], { source:[['Nielsen Norman Group：Dot Voting', 'https://www.nngroup.com/articles/dot-voting/']], checked:DAY }),
  T('決める人と、決める日を先に書く', 'Decider and deadline', '話し合いの前に、<b>最後に決める人を1人</b>、<b>決める日を1つ</b>書きます。これが無いと、意見を集めるほど決まらなくなります。みんなで決める時も、票が割れたらどうするかを先に決めます。AI は決める人になれません。',
    '次の企画会議の始めに配る、決め方のメモを作って。決める人・決める日・意見を出せる人・割れた時の決め方、の4行。空いている所は私への質問にして。'),
  T('2番目の案も、形にして残す', 'Keep a runner-up', '1番の案が進まなくなる事はよくあります。<b>2番目の案と、切りかえる合図</b>（「10日までに場所が取れなければ」など）を一緒に書いておくと、考え直しの時間が要りません。1番と似すぎた案は、同じ理由で止まるので選びません。',
    '1番の案「（A）」と、残りの案（貼る）があります。Aが止まる理由を3つ考え、同じ理由では止まらない案を1つ選んで。切りかえる合図を、日付か数字で書いて。'),
  T('選んだ理由と、見直す日を1行で', 'One-line decision note', '「宿題カフェにした。理由は、机と人が今ある物で足りるから。3月10日に見直す」のように、<b>選んだ案・理由・見直す日</b>を1行で残します。あとで事情が変わった時、理由がくずれたかどうかだけを見れば、続けるか決め直すかが分かります。',
    '次の話し合いのメモから、「決めた事・理由・見直す日」を1行ずつにまとめて。理由がメモに書かれていない物は、理由の欄を「書かれていない」として、私に聞いて。'),
] });

/* ================= 壁打ち ================= */
const ASM = ['中学生は放課後に来られる', '宿題を見る大人が3人集まる', 'にぎやかでも、ほかの人は困らない', '館長は場所を貸してくれる'];
const HURT = ['困らない', '直せる', '企画が止まる'], KNOW = ['思いこみ', '人から聞いた', '数や約束で確かめた'];
const TEST = ['当てはまる人3人に、今週聞く', '1日だけ小さく試して、数える', '確かめ済み。変わったら見直す'];
NX.add('spar', { title:'思いこみをさがす', note:'企画には、「たぶんそうだろう」が必ず混ざります。先に見つけて、確かめる順番を決めます。', layout:'cards lg', items:[
  demo('思いこみを、確かめる順に並べる', 'Assumption mapping',
    `<div class="nx-ideas-2"><div class="nx-ideas-p in">${ASM.map((a, i) => `<div><input class="kt-in nm" data-i="${i}" value="${esc(a)}" aria-label="思いこみ${i + 1}"><div class="nx-ideas-2" style="grid-template-columns:repeat(2, minmax(0, 1fr));gap:8px;margin-top:6px"><label>外れたら<select class="kt-in h" data-i="${i}">${HURT.map((h, j) => `<option value="${j}"${j === [2, 2, 1, 2][i] ? ' selected' : ''}>${h}</option>`).join('')}</select></label><label>今の根拠<select class="kt-in k" data-i="${i}">${KNOW.map((h, j) => `<option value="${j}"${j === [0, 1, 0, 2][i] ? ' selected' : ''}>${h}</option>`).join('')}</select></label></div></div>`).join('')}</div><div class="nx-ideas-p out2"></div></div>`,
    (el) => { const run = () => { const r = $$(el, '.nm').map((x, i) => ({ n:x.value.trim(), h:+$$(el, '.h')[i].value || 0, k:+$$(el, '.k')[i].value || 0 })).filter((x) => x.n).map((x) => ({ ...x, p:x.h * 2 + (2 - x.k) * 2 - (x.k === 2 ? 4 : 0) - (x.h === 0 ? 4 : 0) })).sort((a, b) => b.p - a.p);
        $(el, '.out2').innerHTML = r.map((x, i) => `<div><b>${i + 1}. ${esc(x.n)}</b><small>外れたら「${HURT[x.h]}」・根拠は「${KNOW[x.k]}」</small><small style="color:var(--text)">${x.h === 0 ? '確かめなくてよい' : TEST[x.k]}</small></div>`).join('') || '<div>思いこみを書きます。</div>';
        const hot = r.filter((x) => x.h === 2 && x.k === 0); verdict($(el, '.res'), hot.length ? 'bad' : r.some((x) => x.h === 2 && x.k === 1) ? 'warn' : 'ok', hot.length ? `まず <b>${hot.map((x) => esc(x.n)).join('・')}</b>。外れたら止まるのに、まだ思いこみのままです。ほかの準備より先に確かめます。` : r.some((x) => x.h === 2 && x.k === 1) ? '止まる理由になる物は、人から聞いた所まで来ています。次は、小さく試して数えます。' : '企画を止める思いこみは、残っていません。準備を進められます。'); };
      $$(el, '.nm').forEach((x) => { x.oninput = run; }); $$(el, 'select').forEach((x) => { x.onchange = run; }); run(); },
    '企画の中の「〜のはず」を書き出し、<b>外れたら困る度合い</b>と<b>今の根拠</b>で並べます。上に来た物から、安く早く確かめます。楽しい準備（名前・ポスター）は後回しにできます。AI の「たぶん大丈夫です」は、根拠に数えません。',
    'この企画（貼る）が成り立つために、暗に正しいと決めている事を10個書き出して。それぞれ「外れたら：困らない／直せる／企画が止まる」に分けて。止まる物には、1週間以内にお金をかけずに確かめる方法を1つずつ付けて。', { tags:['体験', '最重要'] }),
] });
NX.add('spar', { title:'突いてもらう聞き方', note:'「どう思う？」では、よい返事が返ってきがちです。聞き方を決めて突いてもらいます。', layout:'rows', items:[
  T('6つの帽子で順番に見る', 'Six Thinking Hats', '<b>白＝事実、赤＝気持ち、黒＝心配、黄＝よい所、緑＝新しい案、青＝進め方</b>と、帽子を1つずつかぶりかえて考える方法です。デ・ボノ・グループが教えています。同じ時に同じ帽子をかぶるので、賛成と反対の言い合いになりにくいです。',
    '企画（貼る）を、6つの帽子の順に見て。白・赤・黄・黒・緑・青の順で、各2行。白の所は、私が渡した事実だけを使い、足りない事実は「無い」と書いて。最後に、次に決める事を1つだけ書いて。', ['手法'], { source:[['de Bono Group：Six Thinking Hats', 'https://www.debonogroup.com/services/core-programs/six-thinking-hats/']], checked:DAY }),
  T('作った人を隠して、2回聞く', 'Blind double-check', 'AI には、<b>正しさより相手の考えに合わせる</b>傾きがあると研究で報告されています。「私の企画です」と「ほかの人の企画です。採用するか迷っています」の2通りで、別の会話で聞きます。答えがちがう所が、おせじの混ざった所です。',
    'ほかの部署から来た企画（貼る）です。採用するか迷っています。採用しない理由を大事な順に5つ、採用する理由を3つ。どちらも、企画の中の文を引いて示して。', ['最重要'], { source:[['Sharma ほか：Towards Understanding Sycophancy in Language Models', 'https://arxiv.org/abs/2310.13548']], checked:DAY }),
  T('反対の意見を、いちばん強い形にする', 'Steelman', '反対する人の意見を、<b>本人が「そのとおり」と言うくらい良い形</b>で書いてから、答えを考えます。弱い反対に勝っても、企画は強くなりません。会議で反対しそうな人の立場を1人ずつ書いてもらうと、当日あわてません。',
    '私の企画（貼る）に反対する立場から、いちばん説得力のある意見を200字で書いて。皮肉や決めつけは入れないで。次に、その意見のうち、私が認めたほうがよい所を2つ挙げて。'),
  T('AI の「お客さん役」に頼りすぎない', 'Simulated users are not users', '「60歳の利用者になりきって感想を」と頼むと、もっともらしい声が返ります。ですがそれは、<b>聞き取りの結果ではありません</b>。質問を練習したり、聞き忘れを見つけたりするのに使い、人数や割合の根拠には使いません。',
    '図書館をあまり使わない60代の役で、私の質問に答えて。これは聞き取りの練習です。3問終わったら役をやめて、私の質問のうち、答えを誘っていた物・はい／いいえで終わってしまう物を直して。'),
  T('渡す前に、外に出してよい所だけにする', 'Strip confidential parts', '企画には、取引先の名前・売上・まだ発表していない物が混ざります。AI に渡す前に、<b>会社や学校の決まりを見て</b>、名前は「A社」、数字は「約100」のように置きかえます。置きかえの表は手元だけに残し、あとで自分で戻します。',
    '次の企画書（名前と数字を置きかえた物を貼る）で、まだ会社や人が分かってしまいそうな言葉があれば、場所と言いかえ案を表にして。中身への意見は、まだ書かないで。'),
] });

/* ================= まとめる ================= */
const GOALS = ['利用者を増やす', '月に100人くらい来てもらう', '3月末までに、宿題カフェに来た中学生を数えて、月に延べ40人から100人にする'];
const GC = [
  ['数', (g) => /\d/.test(g), 'いくつになれば、うまくいったと言えるかを書きます。'],
  ['いつまで', (g) => /(\d+\s*月|\d+\s*日|\d+\s*週|年内|年度|末)まで|(\d+)\s*(か月|ヶ月|カ月|週間|日)(後|で|以内)/.test(g), '日にちが無いと、だめだったと分かる日が来ません。'],
  ['何を数えるか', (g) => /(延べ|来た|使った|申し込|買った|借りた|件|冊|回答|数え|続けた|開いた)/.test(g), '「来た人を数える」「申し込みを数える」のように、数える物を決めます。'],
  ['今はいくつか', (g) => /\d+\s*[^\d\s、。]{0,4}\s*から|今は|いまは|現在/.test(g), '今の数が無いと、増えたかどうかが分かりません。0でもよいので書きます。'],
];
NX.add('plan', { title:'うまくいった・いかなかったを決めておく', note:'始める前に数字と線を決めます。始めた後だと、結果に合わせて線を動かしてしまいます。', layout:'cards lg', items:[
  demo('目安を、数えられる文にする', 'Make the goal measurable',
    '<div class="kt-row s1"></div><label>うまくいった目安<input class="kt-in g" aria-label="うまくいった目安"></label><div class="nx-ideas-2"><div class="nx-ideas-p ck"></div><pre class="id-out out"></pre></div>',
    (el) => { const run = () => { const g = $(el, '.g').value.trim().normalize('NFKC'), r = GC.map(([l, f, how]) => [l, !!g && f(g), how]), ng = r.filter((x) => !x[1]);
        $(el, '.ck').innerHTML = r.map(([l, ok, how]) => `<div class="nx-ideas-ck${ok ? '' : ' no'}"><b>${l}</b>${ok ? '' : `<small>${how}</small>`}</div>`).join('');
        $(el, '.out').textContent = IDC.plan({ idea:'図書館で宿題カフェを開く', who:'放課後に居場所がない中学生', pain:'家で宿題に集中できない', goal:g }).outline.split('\n## なぜ今')[0] + `\n## うまくいった目安\n${g || '（未定）'}`;
        verdict($(el, '.res'), !g ? 'bad' : ng.length > 1 ? 'bad' : ng.length ? 'warn' : 'ok', !g ? '目安が空です。' : ng.length ? `あと <b>${ng.length} つ</b>：${ng.map((x) => x[0]).join('・')}。` : '数・日にち・数える物・今の数がそろいました。だれが見ても、できたかどうかを同じように答えられます。'); };
      $(el, '.g').oninput = run; $(el, '.s1').append(seg(['願いだけ', '数を入れた', '全部入れた'], (i) => { $(el, '.g').value = GOALS[i]; run(); }).el); },
    '「利用者を増やす」では、1人増えても成功になってしまいます。<b>数・いつまで・何を数えるか・今はいくつか</b>の4つを入れると、終わった時に話がもめません。見本は言葉が入っているかだけを見ます。数字そのものが高すぎないかは、自分たちの人数と時間で決めます。',
    'この目安「（貼る）」を、数・いつまで・何を数えるか・今の数の4つがそろった文に直して。私が書いていない数字は作らず、（　）で空けて質問して。毎週数えるのにかかる手間も、1行で書いて。', { tags:['体験', '最重要'] }),
  demo('続ける・直す・やめるの線を引く', 'Go / fix / stop lines',
    '<div class="nx-ideas-3"><label>目標（月の延べ人数）<input class="kt-in n" type="number" min="0" max="999" value="100"></label><label>これより下ならやめる<input class="kt-in n" type="number" min="0" max="999" value="40"></label><label>実際の結果<input class="kt-in n" type="number" min="0" max="999" value="62"></label></div><div class="nx-ideas-line" role="img" aria-label="やめる線・目標と、実際の結果の位置"><div class="ln"></div></div><pre class="id-out out"></pre>',
    (el) => { const run = () => { const [g, s, r] = $$(el, '.n').map((x) => Math.max(0, Math.min(9999, num(x, 0)))), bad = s >= g, top = Math.max(g, s, r, 1) * 1.15, W = (v) => (v / top * 100).toFixed(1) + '%';
        $(el, '.ln').innerHTML = bad ? '' : `<i class="ng" style="width:${W(s)}">やめる</i><i class="mid" style="width:${W(g - s)}">直す</i><i class="go" style="flex:1">続ける</i><b style="left:${W(r)}"></b>`;
        $(el, '.out').textContent = `始める前の約束：月に延べ ${g} 人で続ける。${s} 人より少なければやめる。間なら、1つだけ直してもう1回試す。`;
        verdict($(el, '.res'), bad ? 'bad' : r >= g ? 'ok' : r < s ? 'bad' : 'warn', bad ? '線の順番が逆です。' : r >= g ? '<b>続ける</b>。次は、同じ結果をもっと少ない手間で出せるかを見ます。' : r < s ? '<b>やめる</b>。約束どおりにやめて、分かった事を3行で残します。やめた時間は、次の案に使えます。' : `<b>1つだけ直して、もう1回</b>。目標まで ${g - r} 人です。いくつも直すと、何が効いたか分からなくなります。`); };
      $$(el, '.n').forEach((x) => { x.oninput = run; }); run(); },
    '始める前に、<b>続ける線</b>と<b>やめる線</b>を数字で決めます。間に落ちた時は「1つだけ直して、もう1回」と決めておきます。始めた後は、かけた時間が惜しくなり、やめにくくなるからです。数字を動かして、判断が変わる所を確かめてください。',
    'この企画（貼る）を2か月だけ試します。始める前に決めておく、続ける線・やめる線・間の時にする事を、数字で提案して。根拠にした私の情報を書き、情報が足りない所は質問にして。'),
] });
NX.add('plan', { title:'人に伝わる形にする', note:'企画書のほかにも、考えをはっきりさせる書き方があります。', layout:'rows', items:[
  T('先に「お知らせ」を書いてみる', 'Working backwards', '作る前に、<b>できあがった日のお知らせ文と、よくある質問</b>を書いてしまう方法です。アマゾンの技術責任者が、自社の進め方として紹介しています。1枚に書いてもわくわくしない物は、作っても伝わりません。書けない所が、まだ決めていない所です。',
    '図書館の宿題カフェが始まった日の、地域向けのお知らせ文を200字で書いて。だれの・何が・どう変わるかを先に。次に、読んだ人が聞きそうな質問を5つ。私が決めていない事は、答えを作らず「未定」と書いて。', ['手法'], { source:[['Werner Vogels：Working Backwards（All Things Distributed）', 'https://www.allthingsdistributed.com/2006/11/working_backwards.html']], checked:DAY }),
  T('最初の1歩を、今日できる大きさにする', 'Smallest next step', '企画書の最後に、<b>30分以内で終わる最初の1つ</b>を書きます。「関係者と調整する」では動けません。「佐藤さんに、机を8台借りられるか聞くメールを書く」なら、今日できます。だれが・いつするかも、同じ行に書きます。',
    'この企画（貼る）の最初の2週間でする事を、1つ30分以内の大きさに分けて。だれが・何を・終わったと分かるしるし、の表にして。順番を入れかえられない物には印を付けて。'),
  T('似た物が、もう無いかを調べる', 'Prior art check', '企画を出す前に、<b>同じ名前・同じしくみの物</b>が無いかを調べます。先にあれば、だめという事ではありません。ちがう所を1文で言えるか、うまくいった点と困った点から学べるかを見ます。AI の「ほかに例はありません」は、調べた結果ではないことがあります。',
    '「（企画の1行の説明）」と似た取り組みを、Webで探して5つ挙げて。名前・していた事・今も続いているか・出どころのURLを表にして。開いて確かめられなかった物は「未確認」と書いて。'),
] });
NX.add('plan', { title:'アイデアを人に見せる前に', note:'ここは、おおまかな入口です。実際に出願や契約をする時は、弁理士・弁護士や公的な窓口に相談します。', layout:'rows', items:[
  T('守られるのは「表現」。アイデアは別', 'Idea vs. expression', '著作権が守るのは、文章や絵のように<b>表現された物</b>です。頭の中のアイデアや、やり方そのものは、著作物に入りません。だから「宿題カフェ」という思いつきを話しただけでは、著作権では守れません。逆に、人の企画書の<b>文章や図をそのまま写す</b>のは、問題になりえます。',
    '次の企画書（貼る）を読んで、ほかの資料から写したように見える文や図の説明があれば、場所を挙げて。法律の判断はしなくてよいので、私が出どころを確かめる一覧にして。', ['権利', '最重要'], { source:[['文化庁：著作権テキスト（令和7年度版）', 'https://www.bunka.go.jp/seisaku/chosakuken/seidokaisetsu/pdf/94283401_01.pdf']], checked:DAY }),
  T('発明かもと思ったら、発表は待つ', 'Patent before publishing', '新しいしくみの発明は、<b>発表した後では特許を取りにくく</b>なります。自分で公開した時は、1年以内に出願して決められた書類を出せば、例外として扱われる制度があります。SNS・学校の発表会・展示も公開に入りえます。迷ったら、見せる前に弁理士か、INPIT の知財総合支援窓口（相談は無料）に聞きます。',
    '私の企画（公開してよい所だけ貼る）について、特許の相談に行く前に整理する事を一覧にして。新しいと思う点・いつだれに見せたか・見せる予定の日を、私に質問する形で。特許が取れるかどうかの判断はしないで。', ['権利'],
    { source:[['特許庁：発明の新規性喪失の例外規定の適用を受けるための手続について（手引き）', 'https://www.jpo.go.jp/system/laws/rule/guideline/patent/document/hatumei_reigai/h30_tebiki.pdf'], ['INPIT：知財ポータルサイト（知財総合支援窓口）', 'https://chizai-portal.inpit.go.jp/']], checked:DAY }),
  T('名前を決める前に、同じ読みの商標を探す', 'Trademark search', '商品やサービスの名前は、印刷する前に、<b>J-PlatPat</b> という無料のサイトで調べます。字がちがっても<b>読み方が似ている</b>商標は探せます。見つからなくても、使ってよいと決まったわけではありません。大事な名前は、弁理士に確かめます。',
    '名前の候補（貼る）それぞれについて、読み方をカタカナで書き、似た読みになりそうな言いかえを3つずつ挙げて。私が J-PlatPat で1つずつ調べます。使ってよいかの判断はしないで。', ['権利'], { source:[['特許庁：商標を検索してみましょう', 'https://www.jpo.go.jp/support/startup/shohyo_search.html'], ['J-PlatPat（特許情報プラットフォーム）', 'https://www.j-platpat.inpit.go.jp/']], checked:DAY }),
] });

/* ================= AI に頼む ================= */
NX.add('ai', { before:'よくあるつまずき', title:'会話の組み立て方', note:'1回で「よい企画を考えて」と頼むより、段階ごとに区切ると、自分で選びながら進められます。', layout:'rows', items:[
  T('1つの企画を、4回に分けて頼む', 'Four-step prompt', '1回目は<b>案を出すだけ</b>、2回目は<b>まとめて方向を数える</b>、3回目は<b>私の物差しで表にする</b>、4回目は<b>選んだ案を突く</b>。1回ごとに止めてもらうのがこつです。全部を1回で頼むと、AI が選んだ1つの案だけを、くわしく語り始めます。',
    '「（テーマ）」の企画を、4回に分けて進めます。1回目：案を20個、評価なし。2回目：似た案をまとめる。3回目：私が言う物差しで表にする。4回目：私が選んだ1つの弱い所を5つ。1回終わるごとに止まって、私の返事を待って。', ['最重要']),
  T('広げる会話と、しぼる会話を分ける', 'Separate chats', 'しぼった後の会話で「もっと案を」と頼むと、<b>それまでの話に引っぱられた案</b>が出ます。広げ直す時は、新しい会話を開き、テーマと事情だけを渡します。前の案は「これ以外で」と言う時だけ貼ります。',
    '（新しい会話で）テーマは「（　）」、事情は「（　）」。次の案は、もう出た物です（貼る）。これらと、対象の人・場所・お金の出どころのどれかがちがう案を10個出して。どこがちがうかも1行で。'),
  T('案は、同じ列の表で受け取る', 'Ideas as a table', '長い説明つきの案は、くらべにくく、文のうまい案がよく見えます。<b>名前・だれの・何をする・最初に要る物</b>の4列にそろえると、中身でくらべられます。最後に「抜けている列は？」と聞くと、物差しの見落としに気づけます。',
    '案を10個、表にして。列は「10字以内の名前／だれの／何をする（30字まで）／始めるのに要る物」だけ。ほめ言葉と、おすすめは書かないで。順番は五十音にして。'),
  T('断る人の質問に、先に答えておく', 'Answer the skeptic', '企画を出す相手の立場を伝え、<b>聞かれそうな質問</b>を先に出してもらいます。答えは AI に作らせず、自分の言葉で1行ずつ書きます。答えられない物は「調べて、〇日までに返します」と書けば、その場で止まりません。',
    'あなたは、予算を決める立場の人。この企画（貼る）に、いいと言う前に聞きたい質問を7つ、厳しい順に出して。答えは書かないで。私が答えたら、数字の根拠が無い答えだけを指摘して。'),
] });
})();
