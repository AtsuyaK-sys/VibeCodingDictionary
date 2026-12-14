/* 集客・SEO・アクセス解析辞典 — B: アクセス解析 / 流入元を知る（UTM） / 改善とA/Bテスト / メール・SNS・口コミ / AIと集客 */
(function(){
const { $, $$, esc, seg, stepper } = KIT;
const { S, C, T, verdict, fmt, list, sorter, sliders, readS } = window.MKX;

/* ================= 5. アクセス解析 ================= */
const ACT = [
  ['ページを開く', 'page_view', { page_location:'/features', page_title:'機能の紹介' }, '自動'],
  ['最後までスクロール', 'scroll', { percent_scrolled:90 }, '自動'],
  ['外のサイトへのリンクを押す', 'click', { link_url:'https://apps.apple.com/…', outbound:true }, '自動'],
  ['無料で登録する', 'sign_up', { method:'email' }, '自分で送る', true],
  ['プレミアムを買う', 'purchase', { value:3600, currency:'JPY', transaction_id:'T-1042' }, '自分で送る', true],
];
const WQ = [['同じ人が、1週間に3回来た。「1」と数えるのは？', 0, 'ユーザーは「人」の数です（同じブラウザなら同じ人として数えます）。'], ['1回の訪問のまとまり（しばらく何もしないと区切られる）', 1, 'セッションは「訪問」の数です。'], ['ページが表示された回数', 2, '表示回数（ページビュー）は、同じ人が何回見ても数えます。'], ['10秒より長くいた・2ページ以上見た・キーイベントがあった訪問の割合', 3, 'エンゲージメント率です。すぐ帰った訪問が多いと下がります。'], ['登録や購入など、ビジネスで大事な行動', 4, 'キーイベント（以前の呼び名は「コンバージョン」）です。']];
const WORDS = ['ユーザー', 'セッション', '表示回数', 'エンゲージメント率', 'キーイベント'];
TABS.push({ id:'measure', label:'アクセス解析', icon:'📊',
  intro:'<b>アクセス解析</b>は、サイトに来た人が何をしたかを数える道具です。ここでは無料で広く使われている <b>Google アナリティクス 4（GA4）</b>を例にします。Search Console が「検索結果の中」を見る道具なら、GA4 は「サイトに来てから」を見る道具です。',
  sections:[
    C('触って理解する', [
      { name:'行動はすべて「イベント」', en:'GA4 events', h:470, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="mk-chips as"></div><div class="mk-log lg kt-grow"></div><div class="kt-row"><button type="button" class="kt-btn sm cl">記録を消す</button></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const log = [];
          $(el, '.as').innerHTML = ACT.map(([n], i) => `<button type="button" class="kt-btn sm" data-i="${i}">${n}</button>`).join('');
          const draw = () => { $(el, '.lg').innerHTML = log.length ? log.map(([n, p, how, key]) => `<div class="${key ? 'key' : ''}"><code>${n}</code>${key ? ' <b>★ キーイベント</b>' : ''} <small>${esc(how)}</small><span>${esc(JSON.stringify(p))}</span></div>`).join('') : '<p>上のボタンで、来た人の行動をまねてください。</p>';
            const k = log.filter(x => x[3]).length; verdict($(el, '.res'), k ? 'ok' : '', `イベント ${log.length} 件、うちキーイベント ${k} 件。GA4 では、ページを見たことも買ったことも、すべて「名前＋くわしい情報」のイベントとして記録されます。`); };
          $$(el, '.as button').forEach(b => b.onclick = () => { const a = ACT[+b.dataset.i]; log.unshift([a[1], a[2], a[3], a[4]]); if (log.length > 8) log.pop(); draw(); });
          $(el, '.cl').onclick = () => { log.length = 0; draw(); }; draw(); },
        desc:'GA4 は、来た人の行動をすべて<b>イベント</b>として記録します。ページの表示・スクロール・外へのリンクなどは<b>自動</b>で、登録（<code>sign_up</code>）や購入（<code>purchase</code>）は、決まった名前で<b>自分で送ります</b>。大事なイベントに印を付けると<b>キーイベント</b>になり、集計の中心になります。',
        prompt:'このサイトに GA4 を入れて、登録が終わったときに sign_up、購入が終わったときに purchase（value・currency・transaction_id 付き）のイベントを送るようにして。sign_up と purchase をキーイベントにする手順も教えて。' },
      { name:'数字の名前', en:'Metrics vocabulary', h:470, tags:['クイズ'],
        demo:'<div class="kt"><div class="mk-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, WQ, WORDS),
        desc:'解析の画面には似た数字が並びます。<b>人（ユーザー）・訪問（セッション）・表示（ページビュー）</b>の3つを区別できると、「人は増えていないのに表示だけ増えた」のような変化が読めるようになります。',
        prompt:'GA4 の画面で、先月と今月の「ユーザー・セッション・表示回数・エンゲージメント率・キーイベント」を比べる手順を教えて。変わった数字があったら、原因を探す順番も。' },
    ], null, true),
    S('入れるときと見るときに', [
      T('タグを入れる', 'Install the tag', 'GA4 で「データストリーム」を作り、測定 ID（<code>G-</code> で始まる）のタグを全ページの &lt;head&gt; に入れます。タグを管理する道具（Google タグ マネージャー）を使う方法もあります。'),
      T('最初に保持期間を確かめる', 'Data retention', 'くわしいデータを残す期間は <b>2か月か14か月</b>から選べます。短いままだと、あとで去年と比べられないので、最初に確かめます。'),
      T('自分のアクセスを除く', 'Exclude internal traffic', '作っている自分の確認のアクセスが混ざると、数字がずれます。自分の場所を「内部トラフィック」として除きます。'),
      T('同意とプライバシー', 'Consent & privacy', '解析のタグは、利用者の情報を外の会社に送ります。プライバシーポリシーに書き、必要なら同意の画面を出します。日本の法律（外部送信規律など）は <a href="licenses.html#people">著作権・ライセンス辞典</a>にあります。', null, ['注意']),
      T('ほかの解析の道具', 'Alternatives', 'Cookie を使わない、軽い解析の道具もあります（Cloudflare Web Analytics・Plausible など）。見たい数字が少ないなら、そちらで足りることもあります。'),
      T('見る数字を絞る', 'Pick a few metrics', '画面の数字を全部追うと迷います。漏斗の段ごとに1つ（来た人・登録・1週間後も使っている人）を決め、毎週同じ曜日に見ます。グラフの作り方は <a href="dataviz.html">グラフ・データ可視化辞典</a>。'),
    ]),
  ]});

/* ================= 6. 流入元を知る（UTM） ================= */
const RAW = ['Twitter', 'twitter', 'X', 'x.com', 't.co', 'Instagram', 'instagram ', 'newsletter', 'Newsletter', 'news letter'];
TABS.push({ id:'utm', label:'流入元を知る（UTM）', icon:'🔗',
  intro:'SNS・メール・チラシの QR コードなど、<b>どこから来た人か</b>を区別するには、URL の後ろに <b>UTM</b> という目印を付けます。名前の付け方をそろえないと、同じ所から来た人がばらばらに数えられます。',
  sections:[
    C('触って理解する', [
      { name:'UTM 付きの URL をつくる', en:'UTM builder', h:520, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="mk-f"><b>行き先の URL</b><input class="kt-in mono bs" value="https://mamecho.example/lp" aria-label="行き先の URL"><b>utm_source（どこから）</b><input class="kt-in mono s" value="newsletter" aria-label="utm_source"><b>utm_medium（どんな手段）</b><input class="kt-in mono m" value="email" aria-label="utm_medium"><b>utm_campaign（何の企画）</b><input class="kt-in mono c" value="2027-newyear" aria-label="utm_campaign"><b>utm_content（どのリンク。任意）</b><input class="kt-in mono t" value="header-button" aria-label="utm_content"></div><pre class="mk-code out"></pre><div class="kt-verdict res kt-grow"></div></div>',
        init:(el) => { const run = () => { const r = MKC.utm($(el, '.bs').value, { utm_source:$(el, '.s').value, utm_medium:$(el, '.m').value, utm_campaign:$(el, '.c').value, utm_content:$(el, '.t').value });
            $(el, '.out').textContent = r.url || '—'; verdict($(el, '.res'), r.warn.length ? 'warn' : 'ok', r.warn.length ? r.warn.map(x => '⚠ ' + esc(x)).join('<br>') : '✓ そろった目印です。この URL をメールのリンクに使うと、GA4 で「newsletter / email」から来た人として数えられます。'); };
          $$(el, 'input').forEach(x => x.oninput = run); run(); },
        desc:'<b>source</b>＝どこから（newsletter・x・instagram）、<b>medium</b>＝どんな手段（email・social・cpc）、<b>campaign</b>＝何の企画、の3つは必ずそろえます。<b>大文字と小文字は別の物</b>として数えられるので、小文字にそろえます。試しに source を「Newsletter」に変えてみてください。',
        prompt:'来月のキャンペーンで使う UTM の表をスプレッドシートで作って。列は 置く場所・行き先の URL・utm_source・utm_medium・utm_campaign・utm_content・完成した URL。すべて小文字で、medium は email・social・cpc・referral から選ぶ決まりにして。' },
      { name:'名前がばらばらだと', en:'Inconsistent naming', h:420, tags:['体験','注意'],
        demo:'<div class="kt"><span class="s1"></span><div class="mk-fn tb kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const draw = (norm) => { const m = new Map(); RAW.forEach(s => { const k = norm ? MKC.normSource(s).replace(/^news-letter$/, 'newsletter') : s; m.set(k, (m.get(k) || 0) + 12); });
            const mx = Math.max(...m.values()); $(el, '.tb').innerHTML = [...m].sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div class="r"><span>${esc(JSON.stringify(k))}</span><div class="tk"><i style="width:${n / mx * 100}%"></i></div><em>${n} 人</em></div>`).join('');
            verdict($(el, '.res'), norm ? 'ok' : 'bad', norm ? `<b>${m.size} 行</b>にまとまりました。どこから来た人が多いかが、ひと目で分かります。` : `同じ所から来た人が <b>${m.size} 行</b>に分かれています。「X から来た人は何人？」に答えられません。`); };
          $(el, '.s1').replaceWith(seg(['付けたまま', '名付けの決まりでそろえる'], i => draw(i === 1)).el); },
        desc:'人によって「Twitter」「twitter」「X」と付けると、解析では<b>別々の行</b>になります。あとから直すのは大変なので、<b>名付けの決まりを表にして</b>、みんながそこからコピーして使います。',
        prompt:'GA4 の「セッションの参照元 / メディア」に、同じ所なのに名前がちがう行がたくさんある。まとめるための名付けの決まりと、これからの UTM の表のひな形を作って。' },
    ], null, true),
    S('UTM の決まり', [
      T('サイトの中のリンクには付けない', 'Not on internal links', 'サイトの中のリンクに UTM を付けると、来た道の記録が上書きされ、本当の流入元が分からなくなります。UTM は<b>外から来る入口</b>にだけ付けます。', null, ['注意']),
      T('QR コード・チラシ', 'Offline', 'チラシの QR コードにも UTM を付けると、紙から来た人を数えられます（utm_medium=print など、決まりに入れておく）。'),
      T('広告は自動の目印', 'Auto-tagging', 'Google 広告などは、自動で目印を付ける設定があります。自分で UTM を付けるのと二重にならないように確かめます。'),
      T('長い URL を短く', 'Short links', 'UTM 付きの URL は長いので、SNS では短縮 URL を使うことがあります。短縮の先で UTM が消えないか、一度開いて確かめます。'),
    ]),
  ]});

/* ================= 7. 改善と A/B テスト ================= */
const AB = [['p', 'いまの登録率', 0.5, 20, 3, 0.5, '%'], ['lift', '見つけたい差（今の何%増し）', 5, 100, 20, 5, '%'], ['daily', '1日に来る人', 50, 5000, 400, 50, '人']];
TABS.push({ id:'test', label:'改善と A/B テスト', icon:'🆚',
  intro:'<b>A/B テスト</b>は、来た人を2つに分けて、ちがう見せ方（A と B）を比べる方法です。たしかめる前に「何人必要か」を計算しないと、偶然の差を見て判断してしまいます。p 値などのしくみは <a href="data-analysis.html#test">データ分析・統計の基本辞典</a>にあります。',
  sections:[
    C('触って理解する', [
      { name:'何人で比べればいい？', en:'Sample size', h:450, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt">' + sliders(AB) + '<div class="mk-big bg kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const run = () => { const v = readS(el, AB), n = MKC.sampleSize(v.p / 100, v.lift / 100), days = Math.ceil(n * 2 / v.daily);
            $(el, '.bg').innerHTML = `<div><small>A・B それぞれ</small><b>${fmt(n)} 人</b></div><div><small>合わせて</small><b>${fmt(n * 2)} 人</b></div><div><small>かかる日数</small><b>${fmt(days)} 日</b></div>`;
            verdict($(el, '.res'), days > 56 ? 'bad' : days > 28 ? 'warn' : 'ok', `登録率 ${v.p}% を ${(v.p * (1 + v.lift / 100)).toFixed(2)}% に上げる差を見つけるには、片方 ${fmt(n)} 人。${days > 56 ? '<b>2か月以上かかります</b>。来る人が少ないうちは、A/B テストより、大きく作り直す・利用者に話を聞く方が早く学べます。' : days > 28 ? '1か月以上かかります。見つけたい差を大きくする（大きな変更を試す）と、人数は減ります。' : '現実的な期間です。<b>決めた日数は、途中で結果が良く見えても止めずに</b>続けます。'}<br><small>有意水準5%・検出力80%で計算。</small>`); };
          $$(el, '.mk-ctl input').forEach(x => x.oninput = run); run(); },
        desc:'必要な人数は、<b>今の率</b>と<b>見つけたい差の大きさ</b>で決まります。小さな差（ボタンの色）を見つけるには、とても多くの人が要ります。来る人が少ないサイトでは、<b>大きな変更</b>で比べるか、テストの代わりに利用者の話を聞きます。',
        prompt:'登録率 3% のページで、登録ボタンまわりを A/B テストしたい。1日400人来る。見つけたい差を 20%・50% にしたときの、必要な人数と日数を計算して。期間中に気をつけることも。' },
      { name:'改善の進め方', en:'Improvement loop', h:420, tags:['手順'],
        init:(el) => stepper(el, ['<b>数字で、問題の場所を見つける</b><br>漏斗のどの段で減っているか（例：料金ページで8割が帰る）。', '<b>なぜかを調べる</b><br>画面の録画・ヒートマップを見る、5人に使ってもらって話を聞く。', '<b>仮説を一文で書く</b><br>「料金が分かりにくいので、月額を先に見せれば、登録が増える」。', '<b>1か所だけ変える</b><br>一度に何か所も変えると、何が効いたか分かりません。', '<b>期間と人数を先に決める</b><br>曜日の差をならすため、最低1〜2週間。途中で止めない。', '<b>結果と学びを記録する</b><br>勝っても負けても、次の仮説の材料になります。'], { title:'改善の6つの手順' }),
        desc:'改善は「思いつきで変える」ではなく、<b>場所を見つける → 理由を調べる → 仮説 → 1か所変える → 決めた期間で確かめる</b>のくり返しです。',
        prompt:'GA4 のデータから、登録までに一番人が減っているページを見つけて。そのページの改善の仮説を3つ、「〇〇なので、△△すれば、□□が増える」の形で出して。' },
    ], null, true),
    S('テストの落とし穴', [
      T('途中で見て止めない', 'No peeking', '途中で何度も結果を見て、良く見えた所で止めると、偶然の差を「勝ち」と思いこみます。期間は先に決めます。', null, ['注意']),
      T('曜日をまたぐ', 'Full weeks', '平日と休日で来る人がちがうので、1週間単位で区切ります。'),
      T('ヒートマップ・録画', 'Heatmaps & recordings', 'どこが押され、どこで止まったかが見えます。入力欄の中身が録画されないよう、隠す設定を必ず確かめます。', null, ['注意']),
      T('少ない人数なら話を聞く', 'Talk to users', '5人に画面を使ってもらうだけで、大きな問題の多くは見つかります。テストより早く、お金もかかりません。'),
      T('ページの型', 'Landing page structure', '登録してもらうページの基本の順番（約束 → 困りごと → 解決 → 証拠 → 料金 → よくある質問 → 行動）は <a href="web-design.html">Webデザイン辞典</a>のLPの項目を参考に。'),
    ]),
  ]});

/* ================= 8. メール・SNS・口コミ ================= */
const LAW = [['受け取ることに、前もって同意をもらっている（オプトイン）', true], ['同意をもらった記録を残している', true], ['本文に、送った人の名前（会社名）がある', true], ['本文に、配信停止の連絡先（メールアドレスか URL）がある', true], ['その近くに、配信停止できることを書いている', true], ['苦情や問い合わせの連絡先を書いている', true]];
TABS.push({ id:'mail', label:'メール・SNS・口コミ', icon:'✉',
  intro:'一度来た人を呼び戻すメール、広く届ける SNS、使った人が広める口コミ。どれも<b>届けたい相手に嫌われないこと</b>が出発点です。メールには、届くための技術の決まりと、日本の法律の決まりがあります。',
  sections:[
    C('触って理解する', [
      { name:'Gmail に届くための決まり', en:'Gmail sender requirements', h:520, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="mk-k">1日に送る数</b><span class="s1"></span></div><div class="mk-chk ck"><label><input type="checkbox" data-k="spf" checked> SPF</label><label><input type="checkbox" data-k="dkim"> DKIM</label><label><input type="checkbox" data-k="dmarc"> DMARC</label><label><input type="checkbox" data-k="oneClick"> ワンクリックで配信停止</label><label><input type="checkbox" data-k="marketing" checked> お知らせ・宣伝のメール</label></div><div class="kt-row"><b class="mk-k">迷惑メールと報告される率</b><input type="range" class="sp" min="0" max="0.6" step="0.05" value="0.15" aria-label="迷惑メールの率" style="flex:1;min-width:120px;accent-color:var(--accent)"><b class="mk-k sv"></b></div><div class="mk-list ls kt-grow"></div></div>',
        init:(el) => { let per = 300; const run = () => { const st = { perDay:per, spam:+$(el, '.sp').value }; $(el, '.sv').textContent = st.spam.toFixed(2) + '%'; $$(el, '.ck input').forEach(x => st[x.dataset.k] = x.checked); const r = MKC.gmail(st); list($(el, '.ls'), [['', r.bulk ? '<b>1日5,000通以上</b>の送信者の決まりで判定しています。' : '<b>すべての送信者</b>の決まりで判定しています。']].concat(r.list)); };
          $(el, '.s1').replaceWith(seg(['300通', '8,000通'], i => { per = i ? 8000 : 300; run(); }).el);
          $$(el, 'input').forEach(x => x.oninput = x.onchange = run); run(); },
        desc:'Gmail は2024年2月から、送る側に決まりを求めています。<b>すべての送信者</b>は SPF か DKIM の設定と、迷惑メールの率を 0.3% 未満に。<b>1日5,000通以上</b>なら、SPF と DKIM の両方・DMARC・宣伝メールのワンクリックでの配信停止も必要です。SPF・DKIM・DMARC は、送った人がなりすましでないことを示す DNS の設定です（<a href="web-basics.html">Webのしくみ辞典</a>）。',
        prompt:'このドメイン（例：mamecho.example）からお知らせメールを送りたい。使っている配信サービス（〇〇）に合わせて、SPF・DKIM・DMARC の DNS の設定と、ワンクリックで配信停止できるヘッダーの付け方を教えて。' },
      { name:'宣伝メールの法律の点検', en:'Japan anti-spam law', h:440, tags:['体験','法律'],
        demo:'<div class="kt"><div class="mk-chk col ck kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { $(el, '.ck').innerHTML = LAW.map(([t], i) => `<label><input type="checkbox" data-i="${i}"> ${t}</label>`).join('');
          const run = () => { const miss = $$(el, '.ck input').filter(x => !x.checked).map(x => LAW[+x.dataset.i][0]);
            verdict($(el, '.res'), miss.length ? (miss.length > 2 ? 'bad' : 'warn') : 'ok', miss.length ? `<b>まだ送れません</b>：${esc(miss[0])}${miss.length > 1 ? ` ほか ${miss.length - 1} 件` : ''}。` : '✓ 主な決まりを満たしています。'); };
          $$(el, '.ck input').forEach(x => x.onchange = run); run(); },
        desc:'日本で宣伝のメールを送るには、<b>特定電子メール法</b>の決まりがあります。原則として<b>前もって同意をもらった人にだけ</b>送り（オプトイン）、同意の記録を残します。本文には送った人の名前と、配信停止の連絡先などを書きます。（くわしくは 迷惑メール相談センター の説明を確かめてください）',
        prompt:'このサービスのお知らせメールの登録フォームと、メールの末尾のひな形を作って。同意のチェック（最初から付けない）、同意の記録の保存、送信者名・配信停止の URL・問い合わせ先を入れて。' },
    ], null, true),
    S('SNS と口コミ', [
      T('プロフィールと固定の投稿', 'Profile & pinned post', '初めて来た人が見るのは、プロフィールと固定の投稿です。「誰の・何のための物か」と、使い始めるリンクを置きます。'),
      T('作る過程を見せる', 'Build in public', '完成品の宣伝より、作っている途中の工夫や失敗の方が見てもらえることがあります。AI と作っている様子そのものが話題になることも。'),
      T('「広告」とはっきり書く', 'Disclose ads', '人に頼んで紹介してもらうときは、<b>広告であることが分かるように</b>（「PR」「広告」など）表示します。隠すとステルスマーケティングとして景品表示法の違反になります（<a href="payments.html#ads">決済・収益化辞典</a>）。', null, ['注意']),
      T('紹介の仕組み', 'Referral', '「友だちを招待すると、2人とも1か月無料」のような仕組み。招待のリンクに目印を付けて、誰からの紹介かを数えます。'),
      T('コミュニティ', 'Community', 'Discord やオープンチャットで使っている人どうしをつなぐと、質問への答え・要望・口コミが生まれます。運営の決まり（禁止事項）を先に書きます。'),
      T('プレスリリース・掲載', 'Press', '新しいサービスを、ニュースサイトやまとめサイトに知らせる方法。「誰の・何が・なぜ今」を短く書き、画像をそろえて送ります。'),
      T('送りすぎない', 'Frequency', 'メールも投稿も、多すぎると配信停止・ミュートされます。最初に頻度を約束し、それを守ります。'),
    ]),
  ]});

/* ================= 9. AI と集客 ================= */
const QC = [['自分で使った・調べた、ほかにない情報がある', 2], ['書いた人（運営者）が分かる', 1], ['数字や事実を、元の資料で確かめた', 2], ['検索した人の質問に、最初に答えている', 1], ['AI の文をそのまま大量に載せていない', 2], ['古くなった情報を直す予定がある', 1]];
TABS.push({ id:'ai', label:'AI と集客', icon:'🤖',
  intro:'AI は、言葉の候補出し・ページの構成・コードの追加・数字の読み取りなど、集客の作業を大きく助けます。一方で、<b>AI に記事を大量に書かせて並べる</b>ことは、Google のスパムに関する方針に当たり、かえって評価を落とします。任せ方と注意をまとめます。',
  sections:[
    C('触って理解する', [
      { name:'載せる前の記事の点検', en:'Content quality check', h:440, wide:true, tags:['体験','注意'],
        demo:'<div class="kt"><div class="mk-chk col ck kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { $(el, '.ck').innerHTML = QC.map(([t], i) => `<label><input type="checkbox" data-i="${i}"> ${t}</label>`).join('');
          const run = () => { const miss = $$(el, '.ck input').filter(x => !x.checked && QC[+x.dataset.i][1] === 2).map(x => QC[+x.dataset.i][0]), all = $$(el, '.ck input').every(x => x.checked);
            verdict($(el, '.res'), miss.length ? 'bad' : all ? 'ok' : 'warn', miss.length ? `<b>まだ載せない方がよい</b>：「${esc(miss[0])}」が済んでいません。` : all ? '✓ 載せてよい状態です。' : '大事な点は済みました。残りも整えると、さらに信頼されます。'); };
          $$(el, '.ck input').forEach(x => x.onchange = run); run(); },
        desc:'Google は、<b>AI で作ったかどうかより、役に立つかどうか</b>を見ると説明しています。ただし、検索の順位を上げる目的で、中身の薄いページを大量に作ることは、作り方にかかわらずスパムとして扱われます。<b>体験・一次情報・確かめた事実</b>が、AI にはまねできない価値です。',
        prompt:'この記事の下書きを点検して。事実として書いている所に、元の資料（URL）があるかを一覧にし、確かめられない所には印を付けて。私の体験として書けそうな所も提案して。' },
    ], null, true),
    S('AI に頼める集客の作業', [
      T('探される言葉を洗い出す', 'Keyword ideas', 'サービスの説明から、検索されそうな言葉を、検索意図ごとに出してもらいます。実際に検索して、上に出るページを見て確かめます。', 'このサービス（説明を書く）を探している人が検索しそうな言葉を、「知りたい・比べたい・今すぐしたい」に分けて20個出して。それぞれ、合うページの形も添えて。'),
      T('タイトルと説明文の案', 'Titles & descriptions', '1ページにつき案を複数出してもらい、自分で選んで直します。', 'このページの title を全角30字前後で5案、meta description を80〜120字で3案出して。大事な言葉を前に置いて。'),
      T('構造化データ・OGP を足す', 'Add markup', 'コードを足す作業は AI が得意です。ページに見えている内容と合っているかは、自分で確かめます。', 'このサイトの全ページに、ページに合う構造化データ（JSON-LD）と OGP のタグを足して。足したページと種類を表にして。'),
      T('解析の数字を読む', 'Read the numbers', 'GA4 や Search Console から書き出した表を渡して、変化と原因の候補を挙げてもらいます。結論は、元の画面で確かめます。', 'Search Console から書き出したこの表（検索語・クリック・表示回数・CTR・順位）を読んで、伸ばせそうな検索語を5つと、それぞれ直すページを提案して。'),
      T('メールや投稿の下書き', 'Drafts', '下書きは任せ、言い回しと事実は自分の言葉で整えます。宣伝なら「PR」の表示も。', '新しい機能のお知らせメールを書いて。件名は3案、本文は300字以内、最後に配信停止の案内を入れて。誇張した言い方はしないで。'),
      T('AI で大量に記事を作らない', 'Scaled content abuse', '順位を上げる目的で、中身の薄いページを大量に作ることは、Google のスパムに関する方針（大量生成されたコンテンツの不正使用）に当たります。', null, ['注意']),
    ]),
  ]});

VD.annotate(TABS, {
  '行動はすべて「イベント」': { source:[['アナリティクス ヘルプ（キーイベント）', 'https://support.google.com/analytics/answer/13965727']], checked:'2026年12月15日' },
  '最初に保持期間を確かめる': { source:[['アナリティクス ヘルプ（データ保持）', 'https://support.google.com/analytics/answer/7667196']], checked:'2026年12月15日' },
  'UTM 付きの URL をつくる': { source:[['アナリティクス ヘルプ（URL のパラメータ）', 'https://support.google.com/analytics/answer/10917952']], checked:'2026年12月15日' },
  'Gmail に届くための決まり': { source:[['Google Workspace 管理者ヘルプ（メール送信者のガイドライン）', 'https://support.google.com/a/answer/81126']], checked:'2026年12月15日' },
  '宣伝メールの法律の点検': { source:[['迷惑メール相談センター（特定電子メール法）', 'https://www.dekyo.or.jp/soudan/contents/taisaku/1-2.html']], checked:'2026年12月15日', verify:'表示の義務の細かい条件は、法律の本文と総務省の説明で確かめてください。' },
  '何人で比べればいい？': { verify:'2つの割合を比べる、よく使われる式で計算しています（有意水準5%・検出力80%・両側）。' },
});
})();
