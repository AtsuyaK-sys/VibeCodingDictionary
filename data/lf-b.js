/* 暮らしの用事辞典 — B: お金 / 読み解く / 相談先と頼み方 */
(function(){
const { $, $$, esc } = KIT;
const { S, C, T, verdict, sorter } = LFX;

/* ================= 4. お金 ================= */
const SUBS = [['動画', 990, 'm', true], ['音楽', 1080, 'm', false], ['写真の保存', 3800, 'y', true], ['ニュース', 1500, 'm', false], ['ゲーム', 850, 'm', true]];
TABS.push({ id:'money', label:'お金', icon:'💰',
  intro:'毎月お金がかかる<b>定額のサービス（サブスク）</b>は、1つずつは小さくても、合わせると大きな金額になります。AI に一覧を整理してもらい、<b>使っていない物</b>を見直します。',
  sections:[
    C('触って理解する', [
      { name:'サブスクを見直す', en:'Review subscriptions', h:330, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="lf-sub sb kt-grow kt-scroll"></div><div class="lf-est es"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const list = SUBS.map(([name, price, cycle, used]) => ({ name, price, cycle, used }));
          $(el, '.sb').innerHTML = `<table><thead><tr><th>サービス</th><th>料金</th><th>使っている</th></tr></thead><tbody>${list.map((s, i) => `<tr><td>${esc(s.name)}</td><td><input class="kt-in" type="number" min="0" step="10" value="${s.price}" data-i="${i}" aria-label="${esc(s.name)}の料金"> 円 / ${s.cycle === 'y' ? '年' : '月'}</td><td><input type="checkbox" data-i="${i}" ${s.used ? 'checked' : ''} aria-label="${esc(s.name)}を使っている"></td></tr>`).join('')}</tbody></table>`;
          const run = () => { $$(el, '.sb input[type=number]').forEach(x => list[+x.dataset.i].price = +x.value || 0); $$(el, '.sb input[type=checkbox]').forEach(x => list[+x.dataset.i].used = x.checked);
            const r = LFC.subs(list);
            $(el, '.es').innerHTML = `<div><small>1か月</small><b>${r.month.toLocaleString()} 円</b></div><div><small>1年</small><b>${r.year.toLocaleString()} 円</b></div><div><small>使っていない分（1年）</small><b>${r.unusedYear.toLocaleString()} 円</b></div>`;
            verdict($(el, '.res'), r.unusedYear ? 'warn' : 'ok', r.unusedYear ? `「${r.unusedNames.join('・')}」を使っていなければ、1年で <b>${r.unusedYear.toLocaleString()} 円</b>です。やめ方と、次の更新日を確かめます。` : '✓ 全部使っています。年払いにすると安くなる物がないかも見ます。'); };
          $$(el, '.sb input').forEach(x => x.onchange = run); run(); },
        desc:'年払いの物は 12 で割って、月の金額にそろえて合計します。「使っている」の印を外すと、<b>使っていない分の1年の金額</b>が出ます。カードの明細を AI に整理してもらうときは、<b>カード番号は消してから</b>渡します。',
        prompt:'次の毎月の支払いの一覧（貼る。カード番号は消してある）を、サービスごとに表にして。月払いと年払いを月の金額にそろえて、合計も出して。最近使っていない物を見つける質問も3つして。' },
    ], null, true),
    S('お金の要点', [
      T('やめ方を先に調べる', 'How to cancel', '無料の期間のあとに自動でお金がかかるサービスは、申しこむ前に、やめ方と期限を確かめます。', null, ['最重要']),
      T('お金の判断は自分で', 'Your decision', '投資・保険・ローンのような判断は、AI の答えだけで決めません。AI は質問の整理や、言葉の意味を知るのに使います。'),
      T('番号を渡さない', 'Never paste card numbers', 'カード番号・口座番号・暗証番号は、AI に入れません。明細を整理するときは、番号を消してから渡します。'),
      T('表で管理する', 'Use a spreadsheet', '毎月の出費を表にすると、合計やグラフが作れます（<a href="spreadsheet.html">スプレッドシート・Excel辞典</a>）。'),
    ]),
  ]});

/* ================= 5. 読み解く ================= */
const CONTRACT = '本サービスは、無償期間の終了後、自動更新により有料プランへ移行します。最低利用期間は12か月とし、期間内の中途解約には違約金が発生します。月の途中で解約した場合でも、日割り計算は行いません。';
TABS.push({ id:'read', label:'読み解く', icon:'📄',
  intro:'契約・説明書・役所からの書類は、むずかしい言葉が多く、読みとばしがちです。AI に<b>やさしい言葉に言いかえて</b>もらうと、<b>お金がかかる所</b>や<b>期限</b>に気づけます。',
  sections:[
    C('触って理解する', [
      { name:'むずかしい言葉を見つける', en:'Plain-language terms', h:410, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><textarea class="kt-in src lf-src" spellcheck="false" aria-label="契約などの文"></textarea><div class="lf-gl gl kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const ta = $(el, '.src'); ta.value = CONTRACT;
          const run = () => { const hits = LFC.terms(ta.value);
            $(el, '.gl').innerHTML = hits.length ? hits.map(([w, d]) => `<div><b>${esc(w)}</b><span>${esc(d)}</span></div>`).join('') : '<p>この見本の言葉の一覧には、当てはまる言葉がありません。</p>';
            const money = hits.filter(([w]) => /自動更新|違約金|解約手数料|日割り|無償期間|定期購入|最低利用期間/.test(w));
            verdict($(el, '.res'), money.length ? 'warn' : hits.length ? 'ok' : '', money.length ? `<b>お金にかかわる言葉</b>が ${money.length} つあります（${money.map(x => x[0]).join('・')}）。申しこむ前に、いつ・いくらかかるかを確かめます。` : hits.length ? 'むずかしい言葉の意味が分かりました。' : '契約の文を貼ると、むずかしい言葉を探します。'); };
          ta.oninput = run; run(); },
        desc:'この見本は、決まった言葉の一覧（自動更新・違約金・最低利用期間など）から探す小さな再現です。AI に頼むと、もっと多くの言葉を、文の流れに合わせて説明してくれます。ただし、<b>言いかえは目安</b>です。大事な契約は、元の文を読み、分からなければ会社や相談窓口に聞きます。',
        prompt:'次の契約の文（貼る）を、中学生にも分かる言葉に言いかえて。とくに「お金がかかること」「やめられない期間」「期限」を、表にまとめて。元の文のどこに書いてあるかも示して。' },
    ], null, true),
    S('読み解くこつ', [
      T('元の文で確かめる', 'Check the original', 'AI の言いかえで分かったつもりにならず、大事な所（金額・期限・やめ方）は、元の文のどこに書いてあるかを確かめます。', null, ['最重要']),
      T('役所の書類', 'Official letters', '「何をすればいいか」「いつまでに」「何が要るか」の3つに分けてもらうと、やることが分かります。分からなければ、書類に書いてある問い合わせ先に聞きます。'),
      T('説明書', 'Manuals', '家電の説明書の写真や PDF を渡して、「〇〇のやり方だけ」と聞くと速いです。'),
      T('個人の情報を消す', 'Remove personal info', '名前・住所・マイナンバー・口座の番号が書いてある書類は、その部分を消してから渡します。'),
    ]),
  ]});

/* ================= 6. 相談先と頼み方 ================= */
const HELP = [
  ['契約・買い物のトラブル', '<b>消費者ホットライン 188</b>（近くの消費生活センターなどにつながる）'],
  ['急な病気やけがで、救急車を呼ぶか迷う', '<b>救急安心センター #7119</b>（実施している地域）。命が危ないときは迷わず 119'],
  ['子どもの急な病気（夜・休日）', '<b>こども医療電話相談 #8000</b>（時間は都道府県で変わる）'],
  ['薬の飲み合わせ', '薬剤師（薬局）・医師'],
  ['法律のこと', '役所の相談窓口・法律の専門家'],
];
const AIQ = [
  ['夜に熱が出た子どものことを、AI ではなく #8000 に相談した', 0, '子どもの急な病気は、医療の相談窓口に聞きます。'],
  ['クレジットカードの明細を、番号ごと AI に貼った', 1, '番号は消してから渡します。'],
  ['AI が教えてくれた美術館の休館日を、公式のページで確かめた', 0, '休館日や料金は変わるので、公式で確かめます。'],
  ['AI の言いかえだけを読んで、契約を申しこんだ', 1, '金額・期限・やめ方は、元の文で確かめます。'],
  ['献立を頼むとき、家族のアレルギーを最初に伝えた', 0, '最初に伝えると、合わない案が出にくくなります。'],
];
TABS.push({ id:'ai', label:'相談先と頼み方', icon:'🤖',
  intro:'暮らしの AI は、<b>案・計算・言いかえ</b>に使い、<b>命・健康・お金・法律</b>の判断は、専門の窓口に聞きます。困ったときの相談先を知っておくと、AI の答えに頼りすぎずにすみます。',
  sections:[
    { title:'困ったときの相談先', note:'番号や受付時間は、それぞれの公式のページで確かめます。', table:{ head:['こんなとき', '相談先'], rows:HELP }},
    S('相談先の要点', [
      T('相談の電話番号', 'Helplines', '<b>188</b> は、近くの消費生活センターなどにつながる番号です（消費者庁そのものにはつながりません）。<b>#7119</b> は、2026年12月時点で全国42地域で行われていて、ほかの番号の地域もあります。<b>#8000</b> は全国で行われ、受付時間は都道府県で変わります。', null, ['最重要']),
      T('AI は質問の整理に', 'Prepare your questions', '窓口に電話する前に、AI に「伝えることを3行にまとめて」と頼むと、落ち着いて話せます。'),
    ]),
    C('触って理解する', [
      { name:'その使い方、だいじょうぶ？', en:'Check your use', h:380, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="lf-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, AIQ, ['だいじょうぶ', '直したほうがよい']),
        desc:'頼むときは、<b>条件（人数・予算・苦手な物・期限）</b>を伝え、<b>番号や個人の情報は消して</b>渡します。答えのうち、<b>時間・料金・制度・健康</b>にかかわる所は、公式の情報や窓口で確かめます。',
        prompt:'（用事）を手伝って。条件は（人数・予算・期限・苦手な物）。時間や料金など、変わりやすい情報には「要確認」と書いて。' },
    ], null, true),
  ]});

VD.annotate(TABS, {
  '相談の電話番号': { source:[['消費者庁：消費者ホットライン', 'https://www.caa.go.jp/policies/policy/local_cooperation/local_consumer_administration/hotline/'], ['総務省消防庁：救急安心センター事業（#7119）', 'https://www.fdma.go.jp/mission/enrichment/appropriate/appropriate007.html'], ['厚生労働省：子ども医療電話相談事業（#8000）', 'https://www.mhlw.go.jp/topics/2006/10/tp1010-3.html']], checked:'2026年12月15日' },
});
})();
