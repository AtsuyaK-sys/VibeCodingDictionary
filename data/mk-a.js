/* 集客・SEO・アクセス解析辞典 — A: 集客の全体像 / 検索結果に出る / 構造化データと共有の見た目 / 表示の速さ */
(function(){
const { $, $$, esc, seg } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
const fmt = (n) => Math.round(n).toLocaleString('ja-JP');
const list = (el, arr) => { el.innerHTML = arr.map(([c, t]) => `<div class="${c}">${t}</div>`).join(''); };
// 「答えを選ぶ」形の小さなクイズ。rows:[[問い, 正解の番号, 解説]]
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="mk-q" data-i="${i}"><span>${q}</span><div class="mk-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.mk-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
// スライダーの組。defs:[[key, 名前, min, max, 初期値, step, 単位]]
const sliders = (defs) => `<div class="mk-ctl">${defs.map(([k, n, mn, mx, v, st]) => `<b>${n}</b><input type="range" data-k="${k}" min="${mn}" max="${mx}" step="${st || 1}" value="${v}" aria-label="${n}"><em></em>`).join('')}</div>`;
const readS = (el, defs) => { const o = {}; $$(el, '.mk-ctl input').forEach((x, i) => { o[x.dataset.k] = +x.value; x.nextElementSibling.textContent = (defs[i][7] ? defs[i][7](+x.value) : x.value) + (defs[i][6] || ''); }); return o; };
window.MKX = { S, C, T, verdict, fmt, list, sorter, sliders, readS };

/* ================= 1. 集客の全体像 ================= */
const FN = [['imp', '検索や SNS で見られた回数', 1000, 100000, 20000, 1000, '回', fmt], ['ctr', 'クリックされる率', 0.5, 10, 3, 0.5, '%'], ['cv', '登録してくれる率', 0.5, 20, 4, 0.5, '%']];
TABS.push({ id:'map', label:'集客の全体像', icon:'🧭',
  intro:'作ったものは、公開しただけでは人が来ません。<b>見つけてもらう → 来てもらう → 使ってもらう → また来てもらう</b>の、どこで人が減っているかを数字で見つけ、そこを直すのが集客の基本です。この辞典は、公開したあとの集め方と測り方を扱います。公開前の点検は <a href="release.html#seo">公開・品質チェック辞典</a>にあります。',
  sections:[
    C('触って理解する', [
      { name:'集客の漏斗（ろうと）', en:'Funnel', h:470, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt">' + sliders(FN) + '<div class="mk-fn fn kt-grow"></div><div class="kt-row"><button type="button" class="kt-btn sm" data-t="imp">見られる回数を ＋20%</button><button type="button" class="kt-btn sm" data-t="ctr">クリック率を ＋1 ポイント</button><button type="button" class="kt-btn sm" data-t="cv">登録率を ＋1 ポイント</button></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const run = (extra) => { const v = readS(el, FN), [a, b, c] = MKC.funnel([v.imp, v.ctr, v.cv]), mx = a;
            $(el, '.fn').innerHTML = [['見られた', a], ['来た', b], ['登録した', c]].map(([n, x]) => `<div class="r"><span>${n}</span><div class="tk"><i style="width:${Math.max(.6, Math.sqrt(x / mx) * 100)}%"></i></div><em>${fmt(x)} 人</em></div>`).join('');
            if (extra){ const w = { imp:[v.imp * 1.2, v.ctr, v.cv], ctr:[v.imp, v.ctr + 1, v.cv], cv:[v.imp, v.ctr, v.cv + 1] }[extra], n = MKC.funnel(w)[2];
              verdict($(el, '.res'), 'ok', `<b>${{ imp:'見られる回数を ＋20%', ctr:'クリック率を ＋1 ポイント', cv:'登録率を ＋1 ポイント' }[extra]}</b> にすると、登録は <b>${fmt(c)} → ${fmt(n)} 人</b>（${n >= c ? '＋' : ''}${fmt(n - c)}）。3つのボタンを押し比べて、どこを直すのが一番効くかを見てください。`); }
            else verdict($(el, '.res'), '', `見られた ${fmt(a)} 回のうち、登録したのは <b>${fmt(c)} 人</b>。率の低い段ほど、少し上げるだけで結果が大きく変わります。`); };
          $$(el, '.mk-ctl input').forEach(x => x.oninput = () => run()); $$(el, '[data-t]').forEach(b => b.onclick = () => run(b.dataset.t)); run(); },
        desc:'人は段ごとに減っていきます（漏斗）。<b>率がいちばん低い段</b>を見つけて直すと、少ない手間で結果が変わります。「もっと宣伝しよう」と入口を広げる前に、来た人が登録しない理由（ページの分かりにくさ・遅さ）を直す方が効くことはよくあります。（棒の長さは差が見やすいように縮めています）',
        prompt:'このサイトの集客の漏斗を作りたい。「検索で見られた回数 → 来た人 → 登録した人 → 1週間後も使っている人」の数字を、Search Console と GA4 のどこで見ればよいか、表にして教えて。' },
      { name:'どこから人が来る？（集客の道）', en:'Channels', h:420, tags:['比較'],
        demo:'<div class="kt"><span class="s1"></span><div class="kt-verdict res kt-grow"></div></div>',
        init:(el) => { const CH = [['🔍 検索', '効き始めは遅い（数か月）が、お金をかけずに長く続く。<b>調べて探される物</b>（使い方・比較・悩みの答え）に向く。'], ['📱 SNS', 'すぐに届くが、投稿をやめると止まる。<b>見た目で伝わる物</b>・作る過程を見せられる物に向く。'], ['📣 広告', 'お金を払えば今日から人が来る。止めると止まる。<b>売れるかを早く確かめる</b>ときに向く。'], ['✉ メール・LINE', '一度来た人を<b>呼び戻す</b>道。登録してもらうところから始まる。'], ['🗣 紹介・口コミ', '満足した人が広めてくれる。広げる仕組み（紹介のリンク・共有のボタン）を用意する。']];
          $(el, '.s1').replaceWith(seg(CH.map(c => c[0]), i => verdict($(el, '.res'), '', CH[i][1])).el); },
        desc:'集客の道には、それぞれ得意・不得意があります。最初から全部はできないので、<b>作った物に合う道を1つか2つ</b>選んで、数字を見ながら続けます。',
        prompt:'このアプリ（説明を書く）の集客の道を、検索・SNS・広告・メール・紹介のそれぞれで、向き不向き・最初の1か月にやること・見る数字の表にして。予算はほぼ0円。' },
    ], null, true),
    S('集客の考え方', [
      T('誰に・何を約束するか', 'Target & promise', '「誰の・どんな困りごとを・どう解決するか」を一文にします。ここがあいまいだと、どの道でも言葉が刺さりません。', 'このサービスの「誰の・どんな困りごとを・どう解決するか」を一文で3案出して。それぞれ、検索されそうな言葉も添えて。', ['最重要']),
      T('最初の100人', 'First 100 users', '最初は検索やSNSに頼らず、知り合い・コミュニティ・自分で探した人に直接使ってもらい、感想を聞きます。直すべき所が一番早く分かります。'),
      T('測る準備を先に', 'Measure first', '人を集める前に、解析（GA4 など）と Search Console を入れておきます。あとから「どこから来たか」は分かりません。'),
      T('AARRR（5つの段）', 'Acquisition, Activation, Retention, Referral, Revenue', '獲得（来る）→ 活性化（使い始める）→ 継続（また来る）→ 紹介（広める）→ 収益（お金になる）。<b>継続しない物に人を集めても残りません</b>。集める前に、継続を確かめます。'),
      T('続けられる量にする', 'Sustainable pace', '毎日の投稿より、週に1回を半年続ける方が効きます。続けられる量を先に決めます。'),
    ]),
  ]});

/* ================= 2. 検索結果に出る（SEO） ================= */
const IDX = [['login', 'ログインしないと見られない'], ['robots', 'robots.txt で止めている'], ['noindex', 'noindex が付いている'], ['canonicalOther', 'canonical が別の URL'], ['found', 'リンクかサイトマップから見つけられる', true], ['thin', '中身が薄い・ほかとほぼ同じ']];
const INTENT = ['知りたい', '特定のサイトへ', '比べたい', '今すぐしたい'];
const IQ = [['「家計簿 つけ方 簡単」', 0, '方法を知りたい人。手順を分かりやすく書いた記事が合います。'], ['「〇〇家計簿 ログイン」', 1, 'もう決まったサイトへ行きたい人。ログインのページが出るのが正解です。'], ['「家計簿アプリ おすすめ 比較」', 2, '選びたい人。比べる表・ちがい・向いている人を書いたページが合います。'], ['「家計簿アプリ ダウンロード」', 3, '今すぐ使いたい人。迷わず始められるページ（ボタンが目立つ）が合います。'], ['「家計簿 続かない」', 0, '悩みの答えを知りたい人。原因と対策を書いた記事が合います。']];
TABS.push({ id:'seo', label:'検索結果に出る（SEO）', icon:'⌕',
  intro:'<b>SEO</b>（検索エンジン最適化）は、検索した人に見つけてもらうための工夫です。小手先の技より、<b>検索した人の知りたいことに、一番よく答えるページ</b>を作ることが基本です。そのうえで、検索エンジンがページを見つけて読めるようにします。（Google の公式ドキュメント「Google 検索セントラル」の説明によります）',
  sections:[
    C('触って理解する', [
      { name:'検索結果での見え方', en:'Title link & snippet', h:520, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="mk-f"><b>タイトル（title）</b><input class="kt-in ti" value="家計簿アプリ「まめ帳」｜1日10秒、レシートを撮るだけで自動で記録" aria-label="タイトル"><b>説明文（meta description）</b><textarea class="kt-in ds" rows="2" aria-label="説明文">レシートを撮るだけで、日付・お店・金額を自動で読み取る無料の家計簿アプリ。続かない人のために、1日1回のお知らせと週ごとのふり返りを用意しました。</textarea><b>URL</b><input class="kt-in mono ur" value="https://mamecho.example/features/receipt" aria-label="URL"></div><div class="mk-serp sp"></div><div class="kt-verdict res kt-grow"></div></div>',
        init:(el) => { const run = () => { const ti = $(el, '.ti').value, ds = $(el, '.ds').value, ur = $(el, '.ur').value, a = MKC.clip(ti, 30), b = MKC.clip(ds, 120);
            let host = ur, path = ''; try{ const u = new URL(ur); host = u.hostname; path = u.pathname.split('/').filter(Boolean).join(' › '); }catch(e){}
            $(el, '.sp').innerHTML = `<small>${esc(host)}${path ? ' › ' + esc(path) : ''}</small><b>${esc(a.text)}</b><p>${esc(b.text)}</p>`;
            const w = []; if (a.cut) w.push(`タイトルが長め（全角で約 ${Math.round(MKC.width(ti))} 字）。<b>大事な言葉を前に</b>置くと、省略されても伝わります。`); if (MKC.width(ti) < 10) w.push('タイトルが短すぎます。何のページかが分かる言葉を入れます。');
            if (b.cut) w.push(`説明文が長め（約 ${Math.round(MKC.width(ds))} 字）。後ろは省略されます。`); if (!ds.trim()) w.push('説明文がないと、本文から自動で作られます。');
            verdict($(el, '.res'), w.length ? 'warn' : 'ok', (w.length ? w.map(x => '⚠ ' + x).join('<br>') : '✓ 長さはちょうどよい目安です。') + '<br><small>Google は、タイトルを見出しや og:title から、説明文を本文から<b>書き換えて表示することがあります</b>。長さは画面の幅で変わる目安です。</small>'); };
          $$(el, 'input, textarea').forEach(x => x.oninput = run); run(); },
        desc:'検索結果に出るのは、主に<b>タイトル</b>（<code>&lt;title&gt;</code>）と<b>説明文</b>（<code>meta description</code>）とURLです。タイトルはページごとに変え、<b>何のページかと、探している言葉を前に</b>。説明文は「このページで何が分かる・できるか」を書きます。Google はページの内容から説明を作り直すこともあるので、本文の最初の段落も大事です。',
        prompt:'このサイトの全ページの title と meta description を一覧にして。重なっている物・長すぎる物・何のページか分からない物を直す案を、ページごとに出して。タイトルは全角30字前後、説明文は80〜120字を目安に。' },
      { name:'検索結果に出ない理由を探す', en:'Indexing diagnosis', h:480, wide:true, tags:['体験','診断'],
        demo:'<div class="kt"><div class="kt-row"><b class="mk-k">ページの状態</b><select class="kt-in stt" aria-label="ページの状態"><option value="200">200（ふつうに表示）</option><option value="404">404（見つからない）</option><option value="500">500（サーバーのエラー）</option></select></div><div class="mk-chk ck"></div><div class="mk-list ls kt-grow"></div></div>',
        init:(el) => { $(el, '.ck').innerHTML = IDX.map(([k, t, on]) => `<label><input type="checkbox" data-k="${k}" ${on ? 'checked' : ''}> ${t}</label>`).join('');
          const run = () => { const st = { status:+$(el, '.stt').value }; $$(el, '.ck input').forEach(x => st[x.dataset.k] = x.checked); list($(el, '.ls'), MKC.indexable(st).list); };
          $$(el, 'input, select').forEach(x => x.onchange = run); run(); },
        desc:'検索結果に出るには、<b>見つけてもらう（クロール）→ 読んで登録してもらう（インデックス）→ 選ばれる</b>の3段があります。よくあるまちがいは、<b>robots.txt で止めれば検索結果から消える</b>と思うこと。消したいページは noindex を使い、robots.txt では止めません（止めると noindex が読まれない）。「robots.txt で止める」と「noindex」を両方付けて試してみてください。',
        prompt:'Search Console で「クロール済み - インデックス未登録」と出ているページがある。考えられる原因を、このサイトの robots.txt・noindex・canonical・内部リンク・中身の重なりの順に調べて、直し方を教えて。' },
      { name:'検索した人の気持ち（検索意図）', en:'Search intent', h:470, tags:['クイズ'],
        demo:'<div class="kt"><div class="mk-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, IQ, INTENT),
        desc:'同じ「家計簿」でも、<b>知りたい・特定のサイトへ行きたい・比べたい・今すぐしたい</b>で、合うページの形がちがいます。狙う言葉で実際に検索して、上に出ているページの形（記事・比較表・公式ページ）を見ると、求められている物が分かります。',
        prompt:'「（狙う言葉）」で検索する人が知りたいことを、検索意図ごとに分けて挙げて。そのうえで、このサイトで作るべきページの形と見出しの構成を提案して。' },
    ], null, true),
    S('見つけて読んでもらう', [
      T('Search Console', 'Google Search Console', 'Google の検索での見え方を知る無料の道具。サイトの持ち主であることを確かめて登録します。<b>検索パフォーマンス</b>で、クリック数・表示回数・クリック率（CTR）・平均掲載順位が見られます。<b>URL 検査</b>で、1つのページが登録されているかを確かめられます。', 'Search Console の検索パフォーマンスで、「表示回数は多いのにクリック率が低い」検索語とページを見つける手順を教えて。見つけたら、タイトルと説明文を直す案も出して。', ['最重要']),
      T('サイトマップ', 'sitemap.xml', '公開しているページの URL の一覧。Search Console から送ると、見つけてもらいやすくなります。新しいページを足したら更新します。'),
      T('robots.txt', 'robots.txt', '「ここは読みに来ないで」と伝えるファイル。<b>検索結果から消す仕組みではありません</b>。管理画面など、読ませる必要のない場所に使います。'),
      T('noindex', 'noindex', '<code>&lt;meta name="robots" content="noindex"&gt;</code> を付けたページは検索結果に出ません。テスト用のページ・お礼のページなどに。robots.txt で止めていると読まれません。'),
      T('canonical（代表の URL）', 'rel="canonical"', '同じ中身に複数の URL がある（? の付いた URL・印刷用など）とき、代表を <code>&lt;link rel="canonical" href="https://…"&gt;</code> で伝えます。完全な URL で書きます。'),
      T('見出しと本文', 'Headings & content', '1ページに1つのテーマ。見出し（h1〜h3）で中身の地図を作り、答えを先に書きます。画像には何が写っているかを alt で。'),
      T('ページどうしのリンク', 'Internal links', '関係するページどうしをリンクでつなぐと、読む人も検索エンジンも次のページを見つけやすくなります。リンクの文字は「こちら」でなく、行き先が分かる言葉に。'),
      T('AI による概要と検索', 'AI features in Search', 'Google の検索の AI による概要なども、ふつうの検索と同じく、登録されたページを元に作られます。特別な技より、<b>正確で、ほかにない情報</b>を、読める形で公開することが基本です。'),
      T('「1位を約束」に注意', 'No guarantees', '検索の順位は誰にも約束できません。「必ず1位に」とうたう業者や、隠しリンク・言葉の詰め込みなどの小手先は、かえって評価を下げる原因になります。'),
    ]),
  ]});

/* ================= 3. 構造化データ・共有の見た目 ================= */
const LD = {
  Article:[['headline', '記事の題名', 'レシートを撮るだけで家計簿が続く3つの理由'], ['datePublished', '公開日', '2026-12-15'], ['author', '書いた人', '田中 はる'], ['image', '画像の URL', 'https://mamecho.example/og/article.png']],
  Product:[['name', '商品名', 'まめ帳 プレミアム（年額）'], ['image', '画像の URL', 'https://mamecho.example/og/premium.png'], ['price', '価格（数字）', '3600'], ['availability', '在庫', 'InStock']],
  Event:[['name', 'イベント名', '家計簿をはじめる オンライン説明会'], ['startDate', '開始の日時', '2027-01-20T19:00+09:00'], ['location', '場所（URL）', 'https://mamecho.example/live'], ['image', '画像の URL', 'https://mamecho.example/og/event.png']],
  BreadcrumbList:[['items', 'パンくず（> で区切る）', 'ホーム > 使い方 > レシートの読み取り'], ['base', 'サイトの URL', 'https://mamecho.example']],
};
function ldOf(type, v){
  const o = { '@context':'https://schema.org', '@type':type };
  if (type === 'Article') Object.assign(o, { headline:v.headline, datePublished:v.datePublished, author:{ '@type':'Person', name:v.author }, image:[v.image] });
  if (type === 'Product') Object.assign(o, { name:v.name, image:[v.image], offers:{ '@type':'Offer', price:v.price, priceCurrency:'JPY', availability:'https://schema.org/' + v.availability } });
  if (type === 'Event') Object.assign(o, { name:v.name, startDate:v.startDate, eventAttendanceMode:'https://schema.org/OnlineEventAttendanceMode', location:{ '@type':'VirtualLocation', url:v.location }, image:[v.image] });
  if (type === 'BreadcrumbList') o.itemListElement = String(v.items).split('>').map((s, i) => ({ '@type':'ListItem', position:i + 1, name:s.trim() }));
  return o;
}
TABS.push({ id:'rich', label:'構造化データ・共有の見た目', icon:'✦',
  intro:'<b>構造化データ</b>は、ページの中身（記事・商品・イベント）を、機械が読める形で書き添える物です。検索結果に、値段や日付などが付いた<b>リッチリザルト</b>として出ることがあります。SNS で共有されたときのカードの見た目（<b>OGP</b>）もここで扱います。',
  sections:[
    C('触って理解する', [
      { name:'構造化データをつくる', en:'JSON-LD builder', h:560, wide:true, tags:['体験','コード'],
        demo:'<div class="kt"><span class="s1"></span><div class="mk-f fm"></div><pre class="mk-code out kt-grow"></pre><div class="kt-verdict res"></div></div>',
        init:(el) => { let type = 'Article';
          const run = () => { const v = {}; $$(el, '.fm input').forEach(x => v[x.dataset.k] = x.value.trim()); const o = ldOf(type, v);
            $(el, '.out').textContent = '<script type="application/ld+json">\n' + JSON.stringify(o, null, 2) + '\n</script>';
            const miss = LD[type].filter(([k]) => !v[k]).map(f => f[1]), w = [];
            if (miss.length) w.push('空の欄：' + miss.join('・')); if (type === 'Product' && !/^\d+(\.\d+)?$/.test(v.price || '')) w.push('価格は数字だけで書きます（円の記号やカンマは付けない）。');
            if (/Date/.test(LD[type].map(f => f[0]).join()) && !/^\d{4}-\d{2}-\d{2}/.test(v.datePublished || v.startDate || '')) w.push('日付は 2026-12-15 の形（ISO 8601）で書きます。');
            verdict($(el, '.res'), w.length ? 'warn' : 'ok', (w.length ? w.map(x => '⚠ ' + x).join('<br>') : '✓ 形はそろいました。') + '<br><small>書いた内容は<b>ページに見えている内容と同じ</b>にします。仕上げは Google の「リッチリザルト テスト」で確かめます。</small>'); };
          const form = () => { $(el, '.fm').innerHTML = LD[type].map(([k, n, d]) => `<b>${n}</b><input class="kt-in" data-k="${k}" value="${esc(d)}" aria-label="${n}">`).join(''); $$(el, '.fm input').forEach(x => x.oninput = run); run(); };
          $(el, '.s1').replaceWith(seg(['記事', '商品', 'イベント', 'パンくず'], i => { type = Object.keys(LD)[i]; form(); }).el); },
        desc:'構造化データは、<b>JSON-LD</b> という形で <code>&lt;script type="application/ld+json"&gt;</code> の中に書くのが、Google のおすすめです。書いても表示が約束されるわけではなく、<b>表示される種類は変わります</b>（下の表）。ページに書いていないこと（ない口コミ・ちがう値段）を書くのは禁止です。',
        prompt:'この記事ページに、schema.org の Article の構造化データを JSON-LD で追加して。題名・公開日・更新日・書いた人・画像は、ページに表示している内容と合わせて。追加したら、リッチリザルト テストで確かめる手順も教えて。' },
      { name:'共有されたときのカード', en:'OGP & share card', h:540, wide:true, tags:['体験','見た目'],
        demo:'<div class="kt"><div class="kt-row kt-split" style="align-items:stretch;flex-wrap:wrap;gap:10px;flex:1;min-height:0"><div class="mk-f" style="flex:1 1 220px"><b>og:title</b><input class="kt-in ti" value="まめ帳｜レシートを撮るだけの家計簿" aria-label="og:title"><b>og:description</b><input class="kt-in ds" value="1日10秒。続かない人のための無料の家計簿アプリ。" aria-label="og:description"><b>画像の大きさ（横 × 縦）</b><div class="kt-row"><input class="kt-in mono iw" value="1200" aria-label="画像の横" style="width:70px"> × <input class="kt-in mono ih" value="630" aria-label="画像の縦" style="width:70px"></div></div><div style="flex:1 1 220px;display:flex;flex-direction:column;gap:6px;min-width:0"><div class="mk-card cd"><div class="im"></div><div class="tx"><small>mamecho.example</small><b></b><p></p></div></div><div class="kt-verdict res"></div></div></div><details class="mk-det"><summary>&lt;head&gt; に書くタグ</summary><pre class="mk-code out"></pre></details></div>',
        init:(el) => { const run = () => { const ti = $(el, '.ti').value, ds = $(el, '.ds').value, w = +$(el, '.iw').value || 0, h = +$(el, '.ih').value || 0, r = h ? w / h : 0;
            $(el, '.cd .im').style.aspectRatio = w && h ? `${w} / ${h}` : '1.91 / 1'; $(el, '.cd b').textContent = ti; $(el, '.cd p').textContent = ds;
            const v = []; if (w < 1200 || h < 630) v.push(`画像が小さめです（${w}×${h}）。<b>1200×630 以上</b>がおすすめ（最小は 600×315）。`); if (r && Math.abs(r - 1.91) > .15) v.push(`縦横の比が ${r.toFixed(2)}:1。<b>1.91:1</b> から離れると、上下か左右が切られます。`);
            verdict($(el, '.res'), v.length ? 'warn' : 'ok', v.length ? v.map(x => '⚠ ' + x).join('<br>') : '✓ よく使われる大きさと比です。文字は画像の真ん中に寄せると、切られても読めます。');
            $(el, '.out').textContent = `<meta property="og:title" content="${ti}">\n<meta property="og:description" content="${ds}">\n<meta property="og:image" content="https://mamecho.example/og.png">\n<meta property="og:url" content="https://mamecho.example/">\n<meta property="og:type" content="website">\n<meta name="twitter:card" content="summary_large_image">`; };
          $$(el, 'input').forEach(x => x.oninput = run); run(); },
        desc:'SNS やチャットに URL を貼ると、<b>OGP</b>（<code>og:title</code>・<code>og:description</code>・<code>og:image</code>）からカードが作られます。画像は <b>1200×630（1.91:1）</b>が目安。X では <code>twitter:card</code> を <code>summary_large_image</code> にすると大きな画像で出ます。画像の URL は <code>https://</code> からの完全な形で書きます。',
        prompt:'このサイトの各ページに OGP のタグを付けて。og:image は 1200×630 で、ページの題名を大きく入れた画像を作る方法も提案して。X 用の twitter:card も付けて。' },
    ], null, true),
    { title:'Google の検索結果での表示の種類（2026年12月時点）', note:'Google は表示の種類を増やしたり終わらせたりします。今の対象は、Google 検索セントラルの<b>検索ギャラリー</b>で確かめます。',
      table:{ head:['種類', '例', '今の状態'], rows:[
        ['記事 Article', 'ニュース・ブログの題名・日付・画像', '表示される'],
        ['商品 Product', '値段・在庫・評価', '表示される'],
        ['パンくず BreadcrumbList', 'URL の代わりに「ホーム › 使い方」', '表示される'],
        ['イベント Event', '日時・場所', '表示される'],
        ['お店 LocalBusiness', '営業時間・場所', '表示される'],
        ['レシピ・動画・求人など', '調理時間・再生時間・給与', '表示される'],
        ['よくある質問 FAQPage', '質問と答えの折りたたみ', '<b>2026年5月に終了</b>（書いても表示されない）'],
        ['手順 HowTo', '手順の一覧', '<b>2023年に終了</b>'],
      ]}},
    S('確かめ方と注意', [
      T('リッチリザルト テスト', 'Rich Results Test', 'Google の無料の道具。URL かコードを入れると、構造化データが読めるか、表示の対象かが分かります。公開後は Search Console の「拡張」の報告で見ます。'),
      T('ページと同じことを書く', 'Match visible content', '構造化データにだけ書いた評価・値段・口コミは、ガイドライン違反です。手動の対策（表示の取り消し）を受けることがあります。', null, ['注意']),
      T('共有カードの確かめ方', 'Share preview', 'SNS はカードの情報をしばらく覚えています（キャッシュ）。画像を変えたのに古いままなら、各サービスの確認ツールで取り直すか、画像の URL を変えます。'),
      T('くわしい点検', 'Release checklist', '公開前の SEO・OGP の点検表は <a href="release.html#share">公開・品質チェック辞典</a>にあります。'),
    ]),
  ]});

/* ================= 4. 表示の速さ ================= */
const VS = [['lcp', 'LCP（秒）', 0.5, 8, 2.1, 0.1], ['inp', 'INP（ミリ秒）', 50, 1000, 180, 10], ['cls', 'CLS', 0, 0.5, 0.05, 0.01]];
const LAB = { good:['良い', 'ok'], ni:['改善が必要', 'warn'], poor:['悪い', 'bad'] };
TABS.push({ id:'speed', label:'表示の速さ', icon:'⚡',
  intro:'遅いページは、来た人が待たずに帰ってしまいます。Google は、利用者の体験を3つの数字（<b>Core Web Vitals</b>）で測っています。数字の意味と、遅いときに直す場所を扱います。画像やフォントの細かい点検は <a href="release.html#perf">公開・品質チェック辞典</a>にあります。',
  sections:[
    C('触って理解する', [
      { name:'Core Web Vitals の判定', en:'LCP / INP / CLS', h:470, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt">' + sliders(VS) + '<div class="mk-cwv cw kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const run = () => { const v = readS(el, VS), K = [['LCP', v.lcp], ['INP', v.inp], ['CLS', v.cls]];
            $(el, '.cw').innerHTML = K.map(([k, x]) => { const t = MKC.CWV[k], r = MKC.cwv(k, x), mx = t.poor * 2; return `<div class="r ${LAB[r][1]}"><span><b>${k}</b><small>${t.name}</small></span><div class="tk"><i class="g" style="width:${t.good / mx * 100}%"></i><i class="n" style="width:${(t.poor - t.good) / mx * 100}%"></i><i class="p" style="width:${(mx - t.poor) / mx * 100}%"></i><u style="left:${Math.min(99, x / mx * 100)}%"></u></div><em>${LAB[r][0]}</em></div>`; }).join('');
            const rs = K.map(([k, x]) => MKC.cwv(k, x)), all = rs.every(r => r === 'good');
            verdict($(el, '.res'), all ? 'ok' : rs.includes('poor') ? 'bad' : 'warn', all ? '✓ 3つとも「良い」。合格です。' : `「良い」の基準：LCP ${MKC.CWV.LCP.good} 秒以内・INP ${MKC.CWV.INP.good} ミリ秒以下・CLS ${MKC.CWV.CLS.good} 以下。<b>3つとも良い</b>で合格です。`); };
          $$(el, '.mk-ctl input').forEach(x => x.oninput = run); run(); },
        desc:'<b>LCP</b>＝いちばん大きな部分（大きな画像や見出し）が出るまでの時間。<b>INP</b>＝押したり打ったりしてから画面が反応するまでの時間（2024年に FID に代わった）。<b>CLS</b>＝読み込み中に表示がずれる量。良い基準は <b>LCP 2.5秒以内・INP 200ミリ秒以下・CLS 0.1以下</b>です。',
        prompt:'PageSpeed Insights でこのページの LCP が 4.2 秒と出た。LCP の要素が何かを調べて、画像の形式・大きさ・読み込みの順番・サーバーの応答のどこを直すべきか、効く順に教えて。' },
      { name:'遅い人に合わせて測る', en:'75th percentile', h:440, tags:['体験','仕組み'],
        demo:'<div class="kt"><div class="kt-row"><button type="button" class="kt-btn sm fa">＋ 速いパソコンの人（1.2秒）</button><button type="button" class="kt-btn sm sl">＋ 遅いスマホの人（5.5秒）</button><button type="button" class="kt-btn sm rs">戻す</button></div><div class="mk-dots dt kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const START = [1.4, 1.6, 1.8, 2.0, 2.1, 2.3, 2.6, 3.1]; let a = START.slice();
          const run = () => { const avg = a.reduce((x, y) => x + y, 0) / a.length, p = MKC.p75(a), s = a.slice().sort((x, y) => x - y);
            $(el, '.dt').innerHTML = s.map(x => `<i class="${MKC.cwv('LCP', x)}" style="left:${Math.min(98, x / 8 * 100)}%" title="${x}秒"></i>`).join('') + `<u class="av" style="left:${avg / 8 * 100}%"><span>平均 ${avg.toFixed(1)}</span></u><u class="p7" style="left:${p / 8 * 100}%"><span>75% ${p.toFixed(1)}</span></u><b style="left:${2.5 / 8 * 100}%">2.5秒</b>`;
            const r = MKC.cwv('LCP', p); verdict($(el, '.res'), LAB[r][1], `${a.length} 人のうち、<b>遅い方から4分の1の人</b>の速さ（75パーセンタイル）は <b>${p.toFixed(1)} 秒</b>で「${LAB[r][0]}」。平均は ${avg.toFixed(1)} 秒。速い人が増えても、遅い人がいる限り、判定はあまり良くなりません。`); };
          $(el, '.fa').onclick = () => { a.push(1.2); run(); }; $(el, '.sl').onclick = () => { a.push(5.5); run(); }; $(el, '.rs').onclick = () => { a = START.slice(); run(); }; run(); },
        desc:'Core Web Vitals は、平均ではなく<b>75パーセンタイル</b>（100人を速い順に並べた75人目）で判定します。つまり<b>遅い方の4分の1の人</b>まで快適かが問われます。自分の速いパソコンで速くても、古いスマホや遅い回線の人には遅いことがあります。',
        prompt:'このサイトの実際の利用者の速さ（Search Console の「ウェブに関する主な指標」か PageSpeed Insights の実データ）を見て、スマホとパソコンで LCP・INP・CLS の75パーセンタイルを表にして。悪いページから直す順番も。' },
    ], null, true),
    S('遅いときに直す場所', [
      T('大きな画像を軽く（LCP）', 'Optimize images', 'WebP や AVIF に変え、表示する大きさに縮めます。一番上の大きな画像は遅延読み込みにせず、<code>fetchpriority="high"</code> で先に読みます。', '一番上の大きな画像を WebP に変えて、表示サイズに合わせた srcset を付けて。この画像だけ fetchpriority="high" にして、ほかの画像は loading="lazy" にして。'),
      T('重い JavaScript を減らす（INP）', 'Reduce JS', '押したときに長い処理が走ると反応が遅れます。使っていないライブラリを外し、重い処理は分けて後回しにします。'),
      T('表示のずれを防ぐ（CLS）', 'Reserve space', '画像や広告の枠に、あらかじめ幅と高さを指定します。あとから差し込むお知らせの帯は、上に押し込まずに場所を空けておきます。'),
      T('実データとその場の測定', 'Field vs lab', '<b>実データ</b>（実際の利用者の記録、CrUX）と、<b>その場の測定</b>（Lighthouse）は数字がちがいます。合否は実データで見ます。PageSpeed Insights で両方見られます。'),
      T('フォント', 'Web fonts', '日本語のフォントは大きいので、使う太さを絞ります。読み込み中も文字を出す <code>font-display: swap</code> を使います。'),
    ]),
  ]});

VD.annotate(TABS, {
  '検索結果での見え方': { source:[['Google 検索セントラル（タイトルリンク）', 'https://developers.google.com/search/docs/appearance/title-link'], ['Google 検索セントラル（スニペット）', 'https://developers.google.com/search/docs/appearance/snippet']], checked:'2026年12月15日', verify:'省略される長さは、画面の幅で変わる目安です。' },
  '検索結果に出ない理由を探す': { source:[['robots.txt の説明', 'https://developers.google.com/search/docs/crawling-indexing/robots/intro'], ['noindex の説明', 'https://developers.google.com/search/docs/crawling-indexing/block-indexing']], checked:'2026年12月15日' },
  'canonical（代表の URL）': { source:[['Google 検索セントラル', 'https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls']], checked:'2026年12月15日' },
  '構造化データをつくる': { source:[['Google 検索セントラル（検索ギャラリー）', 'https://developers.google.com/search/docs/appearance/structured-data/search-gallery'], ['Google 検索セントラルの更新履歴', 'https://developers.google.com/search/updates']], checked:'2026年12月15日', verify:'FAQ の表示は2026年5月7日に終了と、更新履歴に書かれています。' },
  '共有されたときのカード': { source:[['Meta for Developers（共有の画像）', 'https://developers.facebook.com/docs/sharing/webmasters/images']], checked:'2026年12月15日', verify:'X のカードの比は公式ページを開けず、確かめていません。' },
  'Core Web Vitals の判定': { source:[['web.dev（Web Vitals）', 'https://web.dev/articles/vitals'], ['Google 検索セントラル', 'https://developers.google.com/search/docs/appearance/core-web-vitals']], checked:'2026年12月15日' },
  '遅い人に合わせて測る': { source:[['web.dev（Web Vitals）', 'https://web.dev/articles/vitals']], checked:'2026年12月15日' },
  'Search Console': { source:[['Search Console ヘルプ（検索パフォーマンス）', 'https://support.google.com/webmasters/answer/7576553']], checked:'2026年12月15日' },
});
})();
