/* 調べもの・リサーチ辞典 — A: はじめる / 問いを立てる / 探す */
(function(){
const { $, $$, esc, seg } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="rs-q" data-i="${i}"><span>${q}</span><div class="rs-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.rs-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
window.RSX = { S, C, T, verdict, sorter };

/* ================= 1. はじめる ================= */
const GOOD = [
  ['知らない分野の、言葉と全体の地図をつかむ', 0, 'AI は、調べ始めの地図づくりが得意です。出てきた言葉で、さらに調べます。'],
  ['最新の統計の数字を、会議の資料に書く', 1, '数字は、AI の答えではなく、元の統計（e-Stat など）で確かめてから書きます。'],
  ['10個の記事の主張を比べて、ちがう点を表にする', 0, '読んで比べるのは AI の得意な作業です。記事は自分で選び、本文を渡します。'],
  ['薬の飲み合わせが安全かを決める', 1, '健康にかかわることは、医師や薬剤師に確かめます。AI の答えは質問を整理するのに使います。'],
  ['論文の参考文献の一覧を、AI に作ってもらってそのまま使う', 1, 'ない論文や、ずれた情報が混ざることがあります。1本ずつ、実在するかを確かめます。'],
];
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'AI は、<b>調べものの道のりを短く</b>してくれます。言葉の意味を知る・地図をつかむ・たくさん読んで比べる、は得意です。一方で、<b>もっともらしいまちがい</b>や<b>古い情報</b>も出すので、大事な所は<b>元の資料</b>で確かめます。',
  sections:[
    C('触って理解する', [
      { name:'AI に任せてよい？', en:'What to delegate', h:380, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="rs-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, GOOD, ['AI で速くなる', '元で確かめる']),
        desc:'<b>地図をつかむ・読んで比べる・まとめる</b>は AI に、<b>数字・引用・出典・命や健康やお金にかかわること</b>は元の資料や専門家で確かめます。AI の答えは「どこを確かめればよいか」の案内として使うと安全です。',
        prompt:'「（調べたいこと）」について、はじめて調べる人向けに、知っておくべき言葉を10個と、調べる順番の案を出して。それぞれ、どんな資料で確かめられるかも書いて。' },
    ], null, true),
    S('調べるときの AI の機能', [
      T('Web を調べる', 'Web search', '多くの AI は、質問に合わせて Web を検索し、出典のリンクを付けて答えられます。リンクを開いて、本当にそう書いてあるかを確かめます。', null, ['最重要']),
      T('ディープリサーチ', 'Deep research', 'ChatGPT・Gemini・Claude などには、何回も検索を重ねて、長い報告書にまとめる機能があります。時間はかかりますが、出典付きでまとまります。使える契約は道具で変わります。'),
      T('自分の資料を渡す', 'Your own documents', 'PDF・記事・メモを渡して「この中から答えて」と頼むと、作り話が混ざりにくくなります。'),
      T('作り話', 'Hallucination', 'AI は、ない論文・ない統計・言っていない発言を、もっともらしく作ることがあります。出典が付いていても、開いて確かめます（<a href="ai-basics.html">AI・機械学習のしくみ辞典</a>）。', null, ['最重要']),
    ]),
  ]});

/* ================= 2. 問いを立てる ================= */
TABS.push({ id:'ask', label:'問いを立てる', icon:'?',
  intro:'調べものの質は、<b>問いの立て方</b>でほとんど決まります。「空き家について教えて」より、<b>何のために・どこの・いつの・どんな出どころで</b>を足すと、AI の答えも、自分の検索も、ずっとしぼれます。',
  sections:[
    C('触って理解する', [
      { name:'問いを組み立てる', en:'Build a research question', h:400, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="rs-form fm"></div><pre class="rs-out out kt-grow"></pre><div class="kt-verdict res"></div></div>',
        init:(el) => { const ex = { topic:'日本の空き家の数', purpose:'市の会議で、空き家が増えているかを説明する', area:'', period:'', sources:'', form:'' };
          const ph = { topic:'例：日本の空き家の数', purpose:'例：市の会議で説明する', area:'例：日本全国と、〇〇市', period:'例：2013年から今まで', sources:'例：国の統計（e-Stat）', form:'例：年ごとの表と、3行の要点' };
          $(el, '.fm').innerHTML = RSC.PARTS.map(([k, l, need]) => `<label><b>${l}${need ? '<i>必須</i>' : ''}</b><input class="kt-in" data-k="${k}" value="${esc(ex[k])}" placeholder="${esc(ph[k])}"></label>`).join('');
          const run = () => { const p = {}; $$(el, '.fm input').forEach(x => p[x.dataset.k] = x.value); const r = RSC.ask(p);
            $(el, '.out').textContent = r.prompt || '（「何を」を書くと、ここに頼み方ができます）';
            const need = r.missing.filter(m => m.need), opt = r.missing.filter(m => !m.need);
            verdict($(el, '.res'), need.length ? 'bad' : opt.length > 2 ? 'warn' : 'ok', need.length ? `<b>${need.map(m => m.label).join('・')}</b> を書きます。` : opt.length ? `足すと、もっとしぼれます：${opt.map(m => m.label).join('・')}` : '✓ 調べる範囲がはっきりした問いです。'); };
          $$(el, '.fm input').forEach(x => x.oninput = run); run(); },
        desc:'<b>何を・何のために</b>は必ず書きます。目的が分かると、AI は必要な深さと形を選べます。<b>地域・期間・出どころ・形</b>を足すほど、答えがしぼれ、確かめやすくなります。できた頼み方の最後の行（出典と日付を付ける）は、どの調べものでも付けておくと安心です。',
        prompt:null },
    ], null, true),
    S('問いの要点', [
      T('大きな問いを分ける', 'Break it down', '「空き家問題をどうするか」は大きすぎます。「数は増えているか」「なぜ増えるか」「ほかの市は何をしているか」のように、確かめられる小さな問いに分けます。', null, ['最重要']),
      T('先に AI に問いを直してもらう', 'Refine with AI', '「この問いを、調べやすい小さな問いに分けて。足りない条件があれば質問して」と頼むと、自分が何を知りたいかがはっきりします。'),
      T('答えの形を決める', 'Output format', '「表で」「賛成と反対の両方の意見を」「3行の要点と、詳しい説明」など、使う場面に合わせて形を決めます。'),
      T('知りたくないこと', 'Exclusions', '「広告やランキングのまとめ記事は除いて」のように、要らない出どころを伝えるのも効きます。'),
    ]),
  ]});

/* ================= 3. 探す ================= */
const PRIMARY = [
  ['統計（数字）', '<b>e-Stat</b>（政府統計の総合窓口）。国の統計の元の表をさがせる。'],
  ['法律', '<b>e-Gov 法令検索</b>。今の法令の本文を読める。'],
  ['日本の論文', '<b>CiNii Research</b>（学術情報ナビゲータ）・<b>J-STAGE</b>。日本の論文や学会誌をさがせる。'],
  ['世界の論文', '<b>Google Scholar</b>。学術の文献を広くさがせる。'],
  ['会社の情報', 'その会社の公式サイトの発表（プレスリリース・決算の資料）。'],
  ['ニュース', '報道のもとになった発表や資料があれば、そちらを読む。'],
];
TABS.push({ id:'search', label:'探す', icon:'🔍',
  intro:'AI の答えを確かめるにも、自分で探すにも、<b>検索の小さな技</b>と<b>元の資料がある場所</b>を知っていると速くなります。',
  sections:[
    C('触って理解する', [
      { name:'検索の文を組み立てる', en:'Search operators', h:390, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="rs-form rs-q2 fm"></div><div class="rs-qr"><code class="out"></code><a class="kt-btn sm go" target="_blank" rel="noopener">Google で開く</a></div><div class="rs-ops ops kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const F = [['words', 'ふつうの言葉', '空き家 推移'], ['exact', 'この言葉そのまま', '住宅・土地統計調査'], ['minus', 'ふくめない言葉', 'まとめ ランキング'], ['site', 'このサイトの中だけ', 'stat.go.jp'], ['filetype', 'ファイルの種類', 'pdf']];
          $(el, '.fm').innerHTML = F.map(([k, l, v]) => `<label><b>${l}</b><input class="kt-in" data-k="${k}" value="${esc(v)}"></label>`).join('');
          const run = () => { const o = {}; $$(el, '.fm input').forEach(x => o[x.dataset.k] = x.value); const q = RSC.query(o);
            $(el, '.out').textContent = q || '（空）'; $(el, '.go').href = 'https://www.google.com/search?q=' + encodeURIComponent(q);
            const used = [o.exact, o.minus, o.site, o.filetype].filter(v => v && v.trim()).length;
            $(el, '.ops').innerHTML = [['"…"', 'その言葉のまま', '"住宅・土地統計調査"', o.exact], ['-言葉', 'ふくめない', '-まとめ', o.minus], ['site:', 'そのサイトの中だけ', 'site:go.jp', o.site], ['filetype:', 'ファイルの種類', 'filetype:pdf', o.filetype]].map(([k, d, ex, v]) => `<div class="${v && v.trim() ? 'on' : ''}"><code>${esc(k)}</code><span>${d}</span><small>${esc(ex)}</small></div>`).join('');
            verdict($(el, '.res'), used ? 'ok' : '', used ? `記号を <b>${used} つ</b>使っています。結果が少なすぎたら、記号を1つずつ外します。` : 'ふつうの言葉だけの検索です。下の記号を足すと、しぼれます。'); };
          $$(el, '.fm input').forEach(x => x.oninput = run); run(); },
        desc:'Google の検索では、<b>言葉の前後に記号</b>を付けると、結果をしぼれます。<code>site:go.jp</code> で国の機関のサイトだけ、<code>filetype:pdf</code> で資料の PDF だけ、のように使います。「Google で開く」は、新しいタブで検索の結果を開きます。',
        prompt:null },
    ], null, true),
    { title:'元の資料がある場所', note:'AI の答えの数字や法律は、ここで元を確かめます。', table:{ head:['知りたいこと', 'さがす場所'], rows:PRIMARY }},
    S('探すときの要点', [
      T('一次情報', 'Primary source', '統計の元の表・法律の本文・会社の発表・論文そのもののように、<b>いちばん元の資料</b>。まとめ記事や AI の答えは、それを読んだ人や機械の「まとめ」です。', null, ['最重要']),
      T('日付を見る', 'Check dates', '統計・法律・料金・サービスの仕様は変わります。いつの情報かを必ず見て、新しいものがないかを確かめます。'),
      T('外国語で探す', 'Search in English', '技術や研究の情報は、英語のほうが多く新しいことがあります。AI に英語で検索の言葉を作ってもらい、結果を日本語でまとめてもらえます。'),
    ]),
  ]});

VD.annotate(TABS, {
  'ディープリサーチ': { source:[['OpenAI：Deep research FAQ', 'https://help.openai.com/en/articles/10500283-deep-research-faq'], ['Claude ヘルプ：Research を使う', 'https://support.claude.com/en/articles/11088861-using-research-on-claude'], ['Gemini Deep Research', 'https://gemini.google/overview/deep-research/']], checked:'2026年12月15日' },
  '検索の文を組み立てる': { source:[['Google 検索ヘルプ：検索結果を絞り込む', 'https://support.google.com/websearch/answer/2466433']], checked:'2026年12月15日' },
});
})();
