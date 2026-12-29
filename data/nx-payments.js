/* payments — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, seg } = KIT, { verdict, yen, form } = PYH, D = '2026年12月29日';
const SRC = {
  hiki:['国税庁：消費税率引下げ特設サイト', 'https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/zeiritsuhikisage.htm'],
  leaf:['国税庁：飲食料品に係る2年間の消費税率引下げ（リーフレット）', 'https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/pdf/0026008-127_leaflet.pdf'],
  inv:['国税庁：No.6498 インボイス制度', 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6498.htm'],
  inv8:['国税庁：令和8年度税制改正特集', 'https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/invoice-review/index.htm'],
  fee:['Stripe：料金', 'https://stripe.com/jp/pricing'],
  card6:['日本クレジット協会：ガイドライン6.0版の改訂ポイント', 'https://www.j-credit.or.jp/security/pdf/Creditcardsecurityguidelines_6.0_revisionpoint.pdf'],
  cardd:['日本クレジット協会：関連資料（最新は6.1版）', 'https://www.j-credit.or.jp/security/document/index.html'],
  tori:['e-Gov：中小受託取引適正化法', 'https://laws.e-gov.go.jp/law/331AC0000000120'],
  free:['e-Gov：フリーランス・事業者間取引適正化等法', 'https://laws.e-gov.go.jp/law/505AC0000000025'],
};

/* ================= 収益モデル ================= */
NX.add('models', { before:'サブスクの大事な数字', title:'もう一歩くわしい収入の形', note:'前からある6つの型に、組み合わせて使う形を足します。どれも「先にお金を受け取る」ので、<b>後で何を約束したか</b>を書き残します。', items:[
  { name:'クレジット制（回数券のように先に買う）', en:'Prepaid credits', tags:['体験', 'AI機能'],
    desc:'先に「100回分」などを買ってもらい、使うたびに減らす形。AIの機能のように、<b>1回ごとに原価がかかる物</b>と相性がよいです。1回あたりの売値から、原価と決済の手数料を引いて残るかを見ます。お金で買う残高は、資金決済法の対象になる場合があります（「日本の法律とルール」タブ）。',
    prompt:'AI要約アプリに、クレジット制を入れたい。100回分・500回分・1,000回分の3つの束を作り、1回の原価と決済の手数料3.6%を引いた粗利を、束ごとの表で出して。残高は増減を1行ずつ記録する台帳のテーブルで持ち、同じ処理が2回来ても二重に減らないようにして。',
    h:400, demo:'<div class="kt"><div class="fm"></div><div class="py-big bg"></div><div class="kt-verdict res"></div></div>',
    init:(el) => { form($(el, '.fm'), [['p', '1束の値段（税込・円）', 1100], ['n', '1束の回数（回）', 100], ['c', '1回の原価（円）', 4], ['f', '決済の手数料（%）', 3.6]], (s) => {
      const net = s.p / 1.1, fee = s.p * s.f / 100, cost = s.n * s.c, left = net - fee - cost, rate = net > 0 ? left / net * 100 : 0;
      $(el, '.bg').innerHTML = `<div><small>1回の売値（税抜）</small><b>${(net / Math.max(1, s.n)).toFixed(1)}円</b></div><div><small>全部使われた時の原価</small><b>${yen(cost)}</b></div><div><small>手数料</small><b>${yen(fee)}</b></div><div><small>残り（粗利）</small><b>${left < 0 ? '−' : ''}${yen(Math.abs(left))}</b></div>`;
      verdict($(el, '.res'), left <= 0 ? 'bad' : rate < 40 ? 'warn' : 'ok', left <= 0 ? '使われるほど<b>赤字</b>です。値段を上げるか、回数を減らすか、安いモデルに替えます。' : `税抜の売上の <b>${rate.toFixed(0)}%</b> が残ります。${rate < 40 ? '原価が上がると赤字に近づきます。余裕を見ておきましょう。' : '問い合わせやサーバー代も、ここから出します。'}`); }); },
    source:[SRC.fee], checked:D },
  { name:'生涯プラン（一度払いでずっと使える）', en:'Lifetime deal', tags:['注意'],
    desc:'サブスクの代わりに、一度の支払いで「ずっと使える」と約束する売り方。始めにお金が集まりますが、<b>サーバー代やAIの費用は、その人が使う間ずっと続きます</b>。売る人数を決める、AIの機能は毎月の回数を決める、「ずっと」が何を指すかを規約に書く、の3つを先に決めます。',
    prompt:'サブスクのメモアプリで、発売記念の生涯プランを200人だけに売りたい。月額980円の何か月分の値段なら、5年使われても赤字にならないかを、1人の月の費用を50円・150円・300円として計算して。サービスを終える時の扱いを、規約に書く文の下書きも作って。' },
  { name:'先行販売（できる前に売る）', en:'Pre-order / Early access', tags:['順番'],
    desc:'完成の前に、安い値段や先に使える権利を付けて売る形。<b>本当に買う人がいるか</b>を、作りこむ前に確かめられます。届ける時期、間に合わない時の返金、今できている範囲を、申込みの画面に書きます。引渡しの時期は、通信販売で表示が要る事項の1つです。',
    prompt:'開発中のツールを先行販売するページを作って。今できている機能・これから作る機能・お渡しの予定日・間に合わない時は全額返金する事を、申込みボタンの上に並べて。申込みが30件に届いたら受付を止める仕組みと、予定日が変わった時に全員へ知らせるメールの下書きも。',
    source:[['消費者庁：最終確認画面のチラシ', 'https://www.caa.go.jp/notice/assets/consumer_transaction_cms203_241223_02.pdf']], checked:D },
  { name:'見積もりから始まる法人契約', en:'Sales-led / Invoiced plan', tags:['BtoB'],
    desc:'会社が相手だと、「見積書 → 注文書 → 納品や利用の開始 → 請求書 → 振込」の順で進み、カードを使わない事も多いです。料金表に<b>「法人の方はお問い合わせください」</b>の道を1つ作り、見積書と請求書を同じ番号でつなぎます。入金の前に使い始めるので、支払いの期限と、払われない時の止め方も決めておきます。',
    prompt:'料金ページに法人プランの欄を足して。問い合わせフォームは会社名・人数・使い始めたい月・支払い方法（カード／請求書）の4つだけ。管理画面では、見積もり中・契約済み・請求済み・入金済みの4つの状態を1つの一覧で見られるようにし、入金の期限を過ぎた行に印を付けて。' },
] });

/* ================= 価格の決め方 ================= */
const RATE = { food:(d) => d >= '2027-04-01' && d <= '2029-03-31' ? 1 : 8, news:() => 8, other:() => 10 };
NX.add('pricing', { before:'価格の見せ方の手法', title:'税率が変わる時の備え', note:'2027年4月1日から2年間、飲食料品の消費税が<b>1%</b>になります。税率をコードに直接書いていると、この日に困ります。', items:[
  { name:'飲食料品の税率が1%になる2年間', en:'Temporary 1% rate on food', tags:['税', '体験', '2027年4月〜'],
    desc:'2027年4月1日から2029年3月31日まで、今8%の飲食料品は<b>1%</b>になります。定期購読の新聞は8%、店内での飲食やお酒は10%のままです。どの税率かは、申し込んだ日でなく<b>商品を引き渡した日</b>で決まります（一定の定期契約や通信販売には、8%のままの経過措置があります）。最後は税務署や税理士に確かめましょう。',
    prompt:'このネットショップは食品と雑貨を売っている。2027年4月1日から2029年3月31日まで、飲食料品の消費税が1%になる事に対応して。税率は「区分・税率・始まる日・終わる日」の表で持ち、引渡し日で選ぶ。3月31日と4月1日、2029年の3月31日と4月1日の4つの日で、金額が正しいテストを書いて。',
    h:420, demo:'<div class="kt"><span class="s1"></span><div class="kt-row"><span class="kt-lbl">引渡しの日</span><input type="date" class="kt-in dt" value="2027-04-01" min="2026-01-01" max="2030-12-31" aria-label="引渡しの日"><span class="kt-lbl">税抜の値段</span><input type="number" class="kt-in pr" value="1000" aria-label="税抜の値段（円）"></div><div class="py-big bg"></div><div class="kt-verdict res"></div></div>',
    init:(el) => { let k = 'food'; const K = ['food', 'other', 'news'], run = () => { const d = $(el, '.dt').value || '2027-04-01', p = Math.max(0, +$(el, '.pr').value || 0), r = RATE[k](d), t = Math.floor(p * r / 100);
        $(el, '.bg').innerHTML = `<div><small>この日の税率</small><b>${r}%</b></div><div><small>消費税（切り捨て）</small><b>${yen(t)}</b></div><div><small>税込の値段</small><b>${yen(p + t)}</b></div>`;
        verdict($(el, '.res'), r === 1 ? 'ok' : '', r === 1 ? '引下げの期間の中なので<b>1%</b>です。2029年4月1日には<b>8%に戻ります</b>。戻す日も、今のうちに表へ入れておきます。' : k === 'food' ? '期間の外なので<b>8%</b>です。引渡しの日を2027年4月1日に変えてみましょう。' : 'この区分の税率は、引下げの対象ではありません。食品と同じ「軽減税率」の印でまとめていると、まちがえます。'); };
      $(el, '.s1').replaceWith(seg(['飲食料品', '雑貨・お酒・店内飲食', '定期購読の新聞'], (i) => { k = K[i]; if ($(el, '.bg')) run(); }).el); $$(el, 'input').forEach((i) => { i.oninput = run; }); run(); },
    source:[SRC.hiki, SRC.leaf], checked:D },
  { name:'税率は、期間つきの表で持つ', en:'Effective-dated tax rates', tags:['実装'],
    desc:'税率を <code>0.08</code> のようにコードへ直接書かず、<b>区分・税率・始まる日・終わる日</b>の表で持つ作り方です。日付で選ぶだけで切りかわり、昔の注文を開いても当時の税率のまま。注文には、計算に使った税率と税額もいっしょに保存します。後で計算し直すと、過去の領収書とずれるからです。',
    prompt:'コードの中で 0.08・0.1・1.08・1.1 を直接かけている所を全部探して、一覧にして。その後、tax_rates 表（区分・税率・開始日・終了日）から引渡し日で選ぶ関数1つに置きかえて。注文の行には税率と税額を保存し、過去の注文は再計算しない。',
    code:'const RATES = [\n  { kind:"food", rate:8, from:"2019-10-01", to:"2027-03-31" },\n  { kind:"food", rate:1, from:"2027-04-01", to:"2029-03-31" },\n  { kind:"food", rate:8, from:"2029-04-01", to:null },\n];\nconst pick = (kind, day) => RATES.find(\n  (r) => r.kind === kind && r.from <= day && (!r.to || day <= r.to));', codeLabel:'JavaScript',
    source:[SRC.leaf], checked:D },
  { name:'値札の切りかえ期間の特例', en:'Price display transition', tags:['税', '表示'],
    desc:'飲食料品の総額表示には、2027年<b>2月1日から5月31日まで</b>の特例があります。すぐに直せない事情があり、実際に払う額をまちがえさせない案内をしていれば、8%か1%のどちらの表示でもよいとされます。Webなら値段は自動で変えられるので、印刷物やチラシと食いちがう時の<b>お知らせの文</b>を用意します。',
    prompt:'食品のネットショップに、税率が変わる前後のお知らせを出したい。2027年2月1日から5月31日までだけ商品ページの上に帯を出し、「お支払い額はカートの金額です」と、どの日の引渡しからいくらになるかを短く書いて。期間が過ぎたら自動で消えるように。',
    source:[SRC.leaf], checked:D },
  { name:'おまけ・抽選の上限', en:'Premium limits', tags:['法律', '体験'],
    desc:'買った人に付けるおまけや抽選の景品には、景品表示法で<b>上限の額</b>があります。全員にもれなく付ける物は、取引が1,000円未満なら200円まで、1,000円以上なら2割まで。抽選は、5,000円未満なら20倍まで、5,000円以上なら10万円までで、総額は売上の予定の2%までです。扱いは、消費者庁の資料や窓口で確かめます。',
    prompt:'新規の登録キャンペーンで景品を付けたい。買う金額と付け方（全員・抽選）を入れると、景品1つの上限と総額の上限を出す計算の画面を作って。計算の根拠として消費者庁のページへのリンクを置き、「最終の判断は窓口や専門家に確認」と書いて。',
    h:380, demo:'<div class="kt"><span class="s1"></span><div class="fm"></div><div class="py-big bg"></div><div class="kt-verdict res"></div></div>',
    init:(el) => { let k = 0, st = null; const run = (s) => { st = s; const one = k ? (s.p < 5000 ? s.p * 20 : 100000) : (s.p < 1000 ? 200 : Math.floor(s.p * .2)), tot = k ? s.sale * .02 : null;
        $(el, '.bg').innerHTML = `<div><small>景品1つの上限</small><b>${yen(one)}</b></div><div><small>景品の総額の上限</small><b>${k ? yen(tot) : '決まりなし'}</b></div>`;
        verdict($(el, '.res'), '', k ? `一般の抽選は、<b>1つの額と総額の両方</b>を守ります。総額は、抽選に関わる売上の予定の2%です。${s.p < 5000 ? '' : '5,000円以上は、いくら高くても10万円までです。'}` : '先着の順で全員に渡す物も、こちらの決まりに入ります。自分の企画がどちらに当たるか迷う時は、消費者庁の窓口へ。'); };
      const bar = seg(['全員にもれなく', '抽選で当たる'], (i) => { k = i; if (st) run(st); }); $(el, '.s1').replaceWith(bar.el); form($(el, '.fm'), [['p', '買う金額（円）', 3000], ['sale', '売上の予定（円）', 2000000]], run); },
    source:[['消費者庁：景品規制の概要', 'https://www.caa.go.jp/policies/policy/representation/fair_labeling/premium_regulation/']], checked:D },
] });

/* ================= 決済の仕組み ================= */
NX.add('stripe', { before:'決済の仕組みの用語', title:'作る前に知っておくと早い部品', note:'Stripe の商品の名前と動きです。画面と条件は変わるので、作る日に公式の文書を開いて確かめます。', items:[
  { name:'決済用リンク（コードなしで売る）', en:'Payment Links', tags:['Stripe', 'はじめて'],
    desc:'管理画面で商品と値段を決めると、<b>支払いのページのURL</b>ができます。SNS・メール・サイトのボタンに貼るだけで、サーバーのコードは要りません。1つ売れるかを確かめる段階に向きます。買った人にだけ機能を開くなら、支払い完了の通知（Webhook）を受ける作りが後で要ります。',
    prompt:'テンプレート1点（1,980円）を売りたい。まず Stripe の決済用リンクを使い、サイトには「購入する」ボタンだけ置く案にして。管理画面で決める項目を順番に並べ、購入後の案内ページに書く文と、10件売れた後に Webhook へ進む時の手順も書いて。',
    source:[['Stripe：Payment Links', 'https://docs.stripe.com/payment-links']], checked:D },
  { name:'Managed Payments（Stripe の販売代理）', en:'Stripe Managed Payments', tags:['Stripe', '海外'],
    desc:'Stripe が<b>売り手（MoR）</b>になり、80か国以上の間接税・不正の対策・申し立てへの対応・購入の問い合わせまで受け持つ商品です。対象はソフトやデジタルの品で、日本の事業者も条件に合えば使えます。料金は、カードの手数料に<b>3.5%が上乗せ</b>されます。買った人の明細には Link の名前が出ます。',
    prompt:'個人で作ったSaaSを海外にも売りたい。Stripe の普通の決済＋Stripe Tax、Stripe Managed Payments、別の会社の販売代理の3つを、税の手続き・手数料・使える支払い方法・日本の事業者の条件でくらべる表にして。数字は今日の公式ページで確かめ、URLと確認日を付けて。',
    source:[['Stripe：Managed Payments', 'https://docs.stripe.com/payments/managed-payments'], ['Stripe：利用資格', 'https://docs.stripe.com/payments/managed-payments/eligibility'], SRC.fee], checked:D },
  { name:'円は「そのままの数」で送る', en:'Zero-decimal currency', tags:['体験', 'よくある失敗'],
    desc:'決済のAPIに渡す金額は、その通貨の<b>一番小さい単位の整数</b>です。ドルは1セントが単位なので10ドルは1000、円は1円が単位なので500円は<b>500</b>。ドルの見本のコードをまねて円に100をかけると、100倍の請求になります。',
    prompt:'決済に渡す金額を作る関数 toMinorUnit(金額, 通貨) を1つ作り、全部の呼び出しをこれに置きかえて。円は100をかけない。500円 → 500、10ドル → 1000、19.99ドル → 1999 のテストを付け、小数の円が来たらエラーにして。',
    h:360, demo:'<div class="kt"><span class="s1"></span><div class="kt-row"><span class="kt-lbl">請求したい金額</span><input type="number" class="kt-in am" value="500" min="0" aria-label="請求したい金額"></div><div class="kt-code cd"></div><div class="kt-verdict res"></div></div>',
    init:(el) => { let c = 0; const am = $(el, '.am'), run = () => { const v = Math.max(0, +am.value || 0), ok = c ? Math.round(v * 100) : Math.round(v); $(el, '.cd').textContent = `正しい：  { amount: ${ok}, currency: "${c ? 'usd' : 'jpy'}" }\nよくある失敗： { amount: ${c ? Math.round(v) : Math.round(v * 100)}, currency: "${c ? 'usd' : 'jpy'}" }`;
        verdict($(el, '.res'), 'warn', c ? `失敗の方は <b>${(v / 100).toFixed(2)}ドル</b> の請求になります。1ドルは100セントなので、100をかけます。` : `失敗の方は <b>${yen(v * 100)}</b> の請求になります。円には小数の単位がないので、100をかけません。`); };
      $(el, '.s1').replaceWith(seg(['日本円', '米ドル'], (i) => { c = i; if ($(el, '.cd')) { am.value = i ? 10 : 500; run(); } }).el); am.oninput = run; run(); },
    source:[['Stripe：サポートされている通貨', 'https://docs.stripe.com/currencies']], checked:D },
  { name:'返金しても、手数料は戻らない', en:'Refund fees', tags:['手数料'],
    desc:'Stripe では、支払いの後に返金しても、<b>元の取引でかかった処理の手数料は返りません</b>。10,000円を返金すると、3.6%の360円は自分の負担です。返金が多い売り方では、この分も原価に入れます。まだ確定していない支払いなら「キャンセル」にでき、手数料はかかりません。',
    prompt:'返金の処理を見直して。発送や確定の前なら PaymentIntent をキャンセル、確定の後なら返金、と分けて。管理画面では、返金のボタンの横に「お客様へ戻る額」と「戻らない手数料」を出し、返金の理由を必ず選ばせて、月ごとの返金の額を集計して。',
    source:[['Stripe：返金とキャンセル', 'https://docs.stripe.com/refunds'], SRC.fee], checked:D },
  { name:'日本の入金は、初期設定が「手動」', en:'Payout schedule in Japan', tags:['入金', 'よくある失敗'],
    desc:'Stripe の日本のアカウントは、毎日の自動入金が使えず、<b>初めの設定は手動</b>です。売上があっても、自分で入金の指示を出すか、毎週・毎月の予定に変えるまで、銀行口座には入りません。開業してすぐ「お金が来ない」と困りやすい所です。',
    prompt:'Stripe の入金について、初めにやる設定を手順にして。銀行口座の登録、入金の予定を手動から毎週に変える場所、入金された時の通知、会計ソフトへ渡す明細の出し方の順で。画面の名前は今日の公式の文書で確かめて、URLを付けて。',
    source:[['Stripe：入金の受け取り', 'https://docs.stripe.com/payouts']], checked:D },
  { name:'権限をしぼったキー', en:'Restricted API key', tags:['セキュリティ'],
    desc:'Stripe のサーバー用のキーには、全部の操作ができる <code>sk_</code> と、<b>選んだ操作だけ</b>できる <code>rk_</code> があります。売上の集計だけをするプログラムやAIの道具には、読み取りだけの rk_ を渡します。もれても、返金や送金はできません。',
    prompt:'月の売上を集計するスクリプトに渡す Stripe のキーを、制限付きキーに替えたい。このコードが呼んでいるAPIを調べ、要る権限（読み取り・書き込み）を一覧にして。キーは環境変数から読み、画面・ログ・Gitに出ない事を確かめて。',
    source:[['Stripe：APIキー', 'https://docs.stripe.com/keys']], checked:D },
] });

/* ================= サブスク ================= */
NX.add('subscription', { before:'サブスク管理の用語', title:'続けてもらうための仕組み', note:'自分で作りこむ前に、決済サービスが用意している機能で足りるかを見ます。', items:[
  { name:'割引が続く期間を決める', en:'Coupon duration', tags:['Stripe'],
    desc:'Stripe のクーポンは、割引が続く長さを選びます。<b>1回だけ（once）・決めた月数（repeating）・ずっと（forever）</b>の3つで、選ばないと初回だけです。「3か月半額」のつもりが初回だけ、という失敗が起きやすいので、2回目と4回目の請求額を画面とテストで確かめます。',
    prompt:'サブスクの「最初の3か月は半額」を Stripe のクーポンで作って。duration は repeating で3か月。申込みの画面に、1〜3か月目と4か月目からの金額を税込で並べて。テスト用の時計（test clock）で4か月進め、請求額が切りかわる事を確かめて。',
    source:[['Stripe：クーポンとプロモーションコード', 'https://docs.stripe.com/billing/subscriptions/coupons']], checked:D },
  { name:'プランと機能の対応表を、決済側に置く', en:'Stripe Entitlements', tags:['Stripe', '実装'],
    desc:'商品に「機能」を結び付けておくと、契約や解約に合わせて、<b>その人が今使える機能の一覧</b>を Stripe が出してくれます。コードに「プロなら使える」と書いて回らずに済み、プランの中身を替えてもコードを直しません。結果は自分のDBにも写し、毎回聞きに行かない作りにします。',
    prompt:'今は if (plan === "pro") が8か所にある。機能の名前（ai_summary・team_share・export）で判定する can(user, feature) に置きかえて。使える機能は Stripe のエンタイトルメントの変更の通知を受けて users の表に写し、通信が切れても最後の状態で動くように。',
    source:[['Stripe：エンタイトルメント', 'https://docs.stripe.com/billing/entitlements']], checked:D },
  { name:'解約の前に「お休み」を見せる', en:'Pause instead of cancel', tags:['UX'],
    desc:'忙しい月だけ使わない人には、解約より<b>一時停止</b>が合います。Stripe のカスタマーポータルでは、お客さんが自分で止め、決めた期間の後に自動で再開できます。ただし、解約のボタンを隠したり、何度も引き止めたりはしません。「解約する」と「1か月お休みする」を同じ大きさで並べます。',
    prompt:'解約の画面に「お休みする（1か月・2か月・3か月）」を足して。解約のボタンと同じ大きさで並べ、どちらも1回の確認で終わるように。お休み中は請求しない・データは残る・再開の日を画面とメールに書いて。再開の3日前にもお知らせを送って。',
    source:[['Stripe：カスタマーポータル', 'https://docs.stripe.com/customer-management']], checked:D },
  { name:'失敗した支払いを、自動でやり直す', en:'Smart Retries', tags:['Stripe', '売上'],
    desc:'支払いに失敗した時、Stripe が<b>成功しやすい時間を選んで自動でやり直す</b>機能です。新しいアカウントでは初めから入っています。カード会社が「このカードは使えない」と返した時はやり直されないので、カードの更新をお願いするメールと組み合わせます。',
    prompt:'支払いの失敗を減らしたい。Stripe の自動の再試行の設定が今どうなっているかを確かめる手順と、やり直されない失敗（使えないカード）の時だけ送るメールの文を作って。メールにはカード更新のページへのボタンを1つだけ置き、責める言い方にしない。',
    source:[['Stripe：Smart Retries', 'https://docs.stripe.com/billing/revenue-recovery/smart-retries']], checked:D },
] });

/* ================= 法律 ================= */
const KEIKA = [['2023-10-01', 80], ['2026-10-01', 70], ['2028-10-01', 50], ['2030-10-01', 30], ['2031-10-01', 0]];
NX.add('law', { before:'お金を扱うサービスに関係する主な法律', title:'2026年に変わった決まり', note:'2026年は、インボイス・送金・下請けの決まりが続けて変わりました。<b>この辞典は法律の助言ではありません。</b>実際の扱いは、税務署・弁護士・税理士・各省庁の窓口で確かめてください。', items:[
  { name:'登録していない人への支払い（7割・5割・3割）', en:'Invoice transitional measure', tags:['税', '体験', '2026年10月〜'],
    desc:'インボイスを出せない人に払った消費税は、全部は差し引けません。差し引ける割合は、2026年9月までが8割、<b>2026年10月から7割</b>、2028年10月から5割、2030年10月から3割、2031年10月からは0です。2026年の改正で、前の予定より下がり方がゆるくなりました。ネットの古い記事に注意し、扱いは税務署や税理士に確かめます。',
    prompt:'外注費の一覧（CSV：日付・相手・税込の額・登録番号。日付は仕事や品物を受けた日）から、消費税のうち差し引ける額の見こみを出して。登録番号がない行は、日付で 80%・70%・50%・30%・0% を選ぶ。割合と始まる日は設定の表に分け、国税庁のページのURLをコメントに書いて。最後は税理士に見せる前提で。',
    h:400, demo:'<div class="kt"><div class="kt-row"><span class="kt-lbl">仕事を受けた日</span><input type="date" class="kt-in dt" value="2027-01-15" min="2023-10-01" max="2032-12-31" aria-label="仕事や品物を受けた日"><span class="kt-lbl">税込の額</span><input type="number" class="kt-in pr" value="110000" aria-label="税込の額（円）"></div><div class="py-bars br"></div><div class="py-big bg"></div><div class="kt-verdict res"></div></div>',
    init:(el) => { const run = () => { const d = $(el, '.dt').value || '2027-01-15', p = Math.max(0, +$(el, '.pr').value || 0), i = KEIKA.reduce((a, [f], k) => d >= f ? k : a, 0), r = KEIKA[i][1], tax = p * 10 / 110, ok = Math.floor(tax * r / 100);
        $(el, '.br').innerHTML = KEIKA.map(([f, v], k) => `<span${k === i ? ' style="font-weight:900"' : ''}>${f.slice(0, 7).replace('-0', '-').replace('-', '年')}月〜</span><i style="width:${v}%;${k === i ? '' : 'opacity:.35'}"></i><b>${v}%</b>`).join('');
        $(el, '.bg').innerHTML = `<div><small>含まれる消費税（10%）</small><b>${yen(tax)}</b></div><div><small>差し引ける分</small><b>${yen(ok)}</b></div><div><small>自分の負担になる分</small><b>${yen(tax - ok)}</b></div>`;
        verdict($(el, '.res'), '', `この日の仕事は <b>${r}%</b> の期間です。相手に登録を求める・値段を下げる話は、一方的に決めると別の法律の問題になる事があります。税務署や公正取引委員会の案内を見てから話しましょう。`); };
      $$(el, 'input').forEach((i) => { i.oninput = run; }); run(); },
    source:[SRC.inv, SRC.inv8, ['国税庁：経過措置が変わります（令和8年度改正）', 'https://www.nta.go.jp/taxes/shiraberu/zeimokubetsu/shohi/keigenzeiritsu/pdf/0026004-066_02.pdf']], checked:D },
  { name:'2割特例の終わりと、個人の3割特例', en:'20% / 30% special calculation', tags:['税', '個人'],
    desc:'インボイスのために免税から課税へ変わった人は、納める税を「売上の税の2割」にできました。これは<b>2026年9月30日を含む課税期間</b>で終わりです（個人なら2026年分まで）。個人事業者には、2027年分と2028年分に<b>3割</b>にできる特例ができました。会社にはありません。使えるかは税務署や税理士に確かめます。',
    prompt:'個人事業の2026年分から2028年分までの消費税を、本則・簡易課税・2割または3割の特例の3つで試算する表を作って。売上と経費は年ごとに入力でき、どの特例がどの年に使えるかを国税庁のページで確かめて注に書いて。申告の判断は税理士に聞く前提の下書きとして。',
    source:[SRC.inv], checked:D },
  { name:'国をまたぐ収納代行の規制', en:'Cross-border collection service', tags:['法律', '2026年6月〜'],
    desc:'買い手からお金を預かって売り手へ渡す仕組みのうち、<b>国をまたぐ物の一部</b>が、2026年6月1日に施行された資金決済法の改正で送金の規制の対象になりました。対象外になる型も内閣府令で決まっています。海外の売り手と日本の買い手をつなぐサービスを作る時は、作り始める前に財務局や弁護士へ相談します。',
    prompt:'海外の作家と日本の買い手をつなぐ販売サイトを考えている。お金の流れを「誰から誰へ、どの国からどの国へ、いつ、誰の口座を通るか」の図と表にして。財務局や弁護士に相談する時に持っていく資料として使うので、自分では決められない点を質問の形で10個並べて。',
    source:[['金融庁：令和7年資金決済法改正に係る政令の公布等', 'https://www.fsa.go.jp/news/r7/sonota/20260522/20260522.html']], checked:D },
  { name:'取適法（下請法の新しい名前）', en:'Subcontract transactions act (2026)', tags:['法律', '2026年1月〜'],
    desc:'下請法は、2026年1月1日から<b>取適法</b>（中小受託取引適正化法）になりました。資本金に加えて<b>従業員の数</b>でも対象が決まり、手形で払う事や、値段の相談に応じず一方的に決める事が禁じられました。支払いの日は、受け取ってから60日以内です。アプリやデザインを外へ頼む会社にも関わります。対象かは公正取引委員会などの窓口で確かめます。',
    prompt:'外注の発注書のひな形を見直して。頼む内容・代金・支払いの日・支払い方法を必ず書く欄にし、支払いの日は受取日から60日以内かを自動で調べて。値段の相談を受けた日と返事を残す欄も足して。取適法とフリーランス法の対象かを確かめる質問の表も付けて。',
    source:[SRC.tori, ['公正取引委員会：取適法', 'https://www.jftc.go.jp/partnership_package/toritekihou.html']], checked:D },
  { name:'フリーランスに頼む時の日付', en:'Freelance act deadlines', tags:['法律', '体験'],
    desc:'個人に仕事を頼む会社は、頼んだら<b>すぐに内容・報酬・支払いの日を文字で伝えます</b>。人を雇っている側は、受け取った日から60日以内のできるだけ早い日に払い、続けて頼んでいる契約をやめる時は<b>30日前まで</b>に知らせます。受ける側として契約を読む時にも使えます。細かい条件は公正取引委員会や労働局へ。',
    prompt:'フリーランスへの発注を管理する表を作って。列は、頼んだ日・内容・報酬・受け取った日・支払いの日・状態。受け取った日を入れると60日の期限を出し、10日前に色を変えて。条件を文字で伝えたかの印がない行は「発注済み」にできないように。',
    h:380, demo:'<div class="kt"><div class="kt-row"><span class="kt-lbl">受け取った日</span><input type="date" class="kt-in a" value="2027-01-20" aria-label="成果を受け取った日"><span class="kt-lbl">払う予定の日</span><input type="date" class="kt-in b" value="2027-03-31" aria-label="払う予定の日"></div><div class="py-big bg"></div><div class="kt-verdict res"></div></div>',
    init:(el) => { const day = 864e5, f = (d) => `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`, run = () => { const a = Date.parse($(el, '.a').value), b = Date.parse($(el, '.b').value); if (isNaN(a) || isNaN(b)) return verdict($(el, '.res'), '', '日付を2つ入れてください。');
        const lim = new Date(a + 59 * day), n = Math.round((b - a) / day) + 1; $(el, '.bg').innerHTML = `<div><small>受け取った日から数えて</small><b>${n}日目</b></div><div><small>60日の期限</small><b>${f(lim)}</b></div>`;
        verdict($(el, '.res'), n > 60 || n < 1 ? 'warn' : '', n < 1 ? '払う日が、受け取った日より前です。前払いなら、この数え方は要りません。' : n > 60 ? '<b>60日を過ぎる予定</b>です。「月末締め・翌々月払い」は越えやすい形です。日を早めて、公正取引委員会の資料で確かめましょう。' : '60日の中です。ただし法律は「<b>できるだけ短い期間</b>」を求めています。受け取った日も1日目に数えます。'); };
      $$(el, 'input').forEach((i) => { i.oninput = run; }); run(); },
    source:[SRC.free], checked:D },
] });
NX.add('law', { before:'お金を扱うサービスに関係する主な法律', title:'お金を受け取った後の書類と税', note:'作るのは売る仕組みだけではありません。領収書・控え・申告まで、データの形で残る作りにします。', items:[
  { name:'紙の領収書と収入印紙', en:'Revenue stamp on receipts', tags:['税'],
    desc:'紙で出す売上の領収書は、<b>5万円以上</b>なら収入印紙が要ります（100万円までは200円）。消費税の額を分けて書いてあれば、税抜の額で見ます。たとえば「48,000円、消費税4,800円」と書いた領収書は、印紙が要りません。画面の設計では、税抜・税額・税込を分けて印刷します。迷う時は税務署へ。',
    prompt:'管理画面から出す領収書の印刷の形を直して。税抜の額・消費税の額・税込の額を分けて書き、税抜が5万円以上の時は「収入印紙」の枠を出す。4万9,999円・5万円・税込5万2,800円の3つの例で、枠が出るかをテストして。',
    source:[['国税庁：No.7105 金銭の受取書、領収書', 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/inshi/7105.htm'], ['国税庁：No.7124 消費税額等が区分記載された契約書等の記載金額', 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/inshi/7124.htm']], checked:D },
  { name:'副業の売上と、20万円の線', en:'Side income and tax return', tags:['税', '個人'],
    desc:'1つの会社から給料をもらい年末調整を受けている人は、<b>給料と退職金のほかの所得が合わせて20万円を超える</b>と、確定申告が要ります。売上でなく、経費を引いた後の「所得」で見ます。サーバー代や手数料の記録が要るのはこのためです。これは所得税の話で、住民税や自分の場合は税務署や市区町村に確かめます。',
    prompt:'個人で売っているアプリの収支をつける表を作って。日付・内容・入金・手数料・経費・証拠のファイル名を1行ずつ。月ごとと1年の「売上−経費」を出し、20万円に近づいたら知らせる。Stripe の明細CSVを読みこむ欄も。税の判断は税務署に聞く前提で。',
    source:[['国税庁：No.1900 給与所得者で確定申告が必要な人', 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1900.htm']], checked:D },
  { name:'売上1,000万円と、消費税を納める人', en:'Tax-exempt threshold', tags:['税'],
    desc:'消費税は、<b>前々年の課税売上高が1,000万円以下</b>なら、原則として納める義務が免除されます。ただし、インボイスの登録をした人は、売上が少なくても免除されません。前の年の1月から6月の売上などで決まる場合もあります。登録する前に、増える手間と税を税理士や税務署に相談します。',
    prompt:'今の売上（年300万円・お客は会社が半分）で、インボイスに登録する場合としない場合の違いを表にして。納める税の見こみ、事務の手間、お客の会社の負担の3つでくらべて。計算の前に置いた仮定を全部書き、国税庁のページのURLを付けて。最後に税理士へ聞く質問を5つ。',
    source:[['国税庁：No.6501 納税義務の免除', 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6501.htm']], checked:D },
  { name:'海外のアプリストアと消費税', en:'Platform taxation', tags:['税', '海外'],
    desc:'海外の会社がストアなどを通して日本の消費者にアプリやゲームを売る時、2025年4月からは、国税庁の指定を受けた<b>大きなストアの側が消費税を納めます</b>。日本の事業者が自分の売上の税を納める決まりは、これまでと同じです。ストアの明細で「誰が税を納めたか」を見分け、二重に数えないようにします。',
    prompt:'アプリストアの売上の明細から、日本の消費税の集計に使う表を作って。国・税込の額・ストアの手数料・入金の額を分け、税をストアが納めた分と自分が納める分を別の列に。どちらか分からない行は「要確認」にして、税理士に渡せる形のCSVで出して。',
    source:[['国税庁：No.6118 国境を越えて行われる役務の提供', 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6118.htm']], checked:D },
  { name:'メールやWebで届いた請求書の保存', en:'Electronic transaction data', tags:['税', '保存'],
    desc:'メールの添付やWebの画面で受け取った請求書・領収書は、2024年1月から、<b>紙に印刷したものだけでなく電子データのまま</b>、決まった要件で保存します。決済サービスやクラウドの明細も対象になり得ます。「日付・相手・金額」で探せる名前を付ける作りが、一番始めやすいです。要件は国税庁の資料で確かめます。',
    prompt:'受け取った請求書のPDFを整理するスクリプトを作って。ファイル名を「20270115_会社名_110000.pdf」の形にそろえ、年と月のフォルダへ入れる。元のファイルは消さずに写し、日付・相手・金額の一覧をCSVで作る。初めは動かさずに、変える予定の一覧だけを見せて。',
    source:[['国税庁：電子取引・デジタルシームレス保存関係', 'https://www.nta.go.jp/law/joho-zeikaishaku/sonota/jirei/tokusetsu/01.htm']], checked:D },
  { name:'キャンセル料の決め方', en:'Cancellation fee limits', tags:['法律', '規約'],
    desc:'消費者との契約で決めたキャンセル料のうち、<b>その会社に生じる平均的な損害を超える部分は無効</b>とされています（消費者契約法 第9条）。お客さんに根拠を聞かれたら、おおよその説明をする努力も求められます。「当日は100%」と書く前に、時期ごとの損害を書き出します。規約は弁護士や消費生活センターの情報で確かめます。',
    prompt:'予約サービスのキャンセル料の表を下書きして。7日前まで・3日前まで・前日・当日の4段階で、それぞれ実際にかかる損（仕入れ・人件費・空いた枠）を並べ、料率の案と根拠の説明の文を書いて。弁護士に見せる前の下書きと分かるようにして。',
    source:[['e-Gov：消費者契約法', 'https://laws.e-gov.go.jp/law/412AC0000000061']], checked:D },
] });

/* ================= 支払い方法 ================= */
NX.into('methods', '支払い方法と決済代行の用語', [
  { name:'コンビニ払いの返金', en:'Konbini refunds', tags:['Stripe', '返金'],
    desc:'コンビニで払ったお金は、レジでは返せません。Stripe では、お客さんに<b>返金先の口座を聞くメール</b>が届き、入力されてから銀行へ振り込まれます。振込の後は、ふつう3〜10日です。カードの返金より時間も手間もかかるので、返金の案内の文に日数を書いておきます。',
    prompt:'返金の案内メールを、支払い方法ごとに分けて。カード・コンビニ・PayPay の3つで、お客さんがする事と届くまでの日数を変える。コンビニは「口座を聞くメールが Stripe から届きます」と書き、だましのメールと区別できるよう、差出人の見分け方も入れて。',
    source:[['Stripe：コンビニ決済', 'https://docs.stripe.com/payments/konbini']], checked:D },
  { name:'毎月の支払いに使えるかを先に見る', en:'Recurring support', tags:['サブスク'],
    desc:'支払い方法には、<b>1回だけの物と、毎月の自動の支払いに使える物</b>があります。たとえば Stripe の PayPay は、継続課金に対応していません（返金は365日以内）。サブスクに足してから気付くと作り直しになるので、「継続・返金の期限・入金の確認」の3つを、決める前に表にします。',
    prompt:'月額サービスで使う支払い方法を選びたい。カード・Apple Pay・Google Pay・PayPay・コンビニ・銀行振込について、使う決済サービスの公式の文書で「継続課金・返金の期限・入金が分かる時」を調べ、表にして。使えない物は理由を書き、サブスクの画面には出さないようにして。',
    source:[['Stripe：PayPay', 'https://docs.stripe.com/payments/paypay']], checked:D },
]);

/* ================= セキュリティ ================= */
const VUL = ['管理画面に入れる場所をしぼり、IDとパスワードを管理する', '見せてはいけないフォルダが外から見えないようにする', 'Webアプリの弱点を直す（入力の処理・更新）', 'ウイルス対策のソフトを入れて動かす', 'カード番号を総当たりで試す攻撃を止める'];
NX.add('security', { before:'決済のセキュリティ用語', title:'カードのガイドラインで求められる事', note:'日本のネットショップが見る指針は「クレジットカード・セキュリティガイドライン」。2025年3月の6.0版で大きく増え、今は<b>6.1版</b>です。割賦販売法の実務の指針とされています。', items:[
  { name:'ネットショップの弱点対策5つ', en:'Vulnerability measures for EC', tags:['体験', '点検'],
    desc:'カード番号を持たない店でも、管理画面が破られると、入力の画面を書きかえられて番号を盗まれます。そこでガイドラインの6.0版から、<b>5つの弱点対策を全部行う</b>事が求められました。作るのを外へ頼む時も、この5つを相手に伝えます。詳しい基準は、契約しているカード会社や決済代行に確かめます。',
    prompt:'このECサイトを、クレジットカード・セキュリティガイドラインの弱点対策5つ（管理画面の制限・公開フォルダの設定・Webアプリの弱点・ウイルス対策・総当たり対策）で点検して。項目ごとに、確かめたファイルや設定・結果・直し方を表に。コードから分からない物は「決済代行に質問」として分けて。',
    h:430, demo:'<div class="kt"><span class="kt-lbl">できている物に印を付ける</span><div class="py-cks col cks"></div><div class="kt-verdict res"></div></div>',
    init:(el) => { $(el, '.cks').innerHTML = VUL.map((v, i) => `<label><input type="checkbox"${i === 3 ? ' checked' : ''}>${v}</label>`).join(''); const bs = $$(el, '.cks input'), run = () => { const no = VUL.filter((v, i) => !bs[i].checked);
        verdict($(el, '.res'), no.length ? 'warn' : '', no.length ? `あと <b>${no.length}つ</b>。次に見る所：<b>${no[0]}</b>` : '5つとも印が付きました。<b>いつ・誰が・何で確かめたか</b>を書き残し、カード会社や決済代行の質問票と合わせます。'); }; bs.forEach((b) => { b.onchange = run; }); run(); },
    source:[SRC.card6, SRC.cardd], checked:D },
  { name:'買う前の「なりすましログイン」対策', en:'Account takeover prevention', tags:['セキュリティ'],
    desc:'不正は支払いの時だけでなく、<b>会員登録・ログイン・住所の変更</b>の時に始まります。ガイドラインは、この場面ごとに合う対策を1つ以上入れるよう求めています。例は、怪しい場所からの接続の制限、2段階の本人確認、ログインの回数の制限、変更した時のメールのお知らせです。',
    prompt:'会員登録・ログイン・メールや住所の変更の3つの場面に、なりすまし対策を入れて。ログインは5回失敗で15分待たせる、住所とメールの変更は確認コードを求める、変更したら前のメールアドレスにも知らせる。普通の人が困らないかも、手順にして確かめて。',
    source:[SRC.card6], checked:D },
  { name:'3Dセキュアは、原則「毎回」', en:'3DS on every payment', tags:['セキュリティ'],
    desc:'ガイドラインでは、EMV 3-Dセキュアを入れた上で、<b>原則として支払いのたびに認証</b>します。ほかの対策があるなら、カードの登録の時だけ認証する・店の判断で行う形も認められています。毎回でも、危なくないと判定されれば追加の入力は出ません。自分の店の形は、決済代行に確かめます。',
    prompt:'今の決済で、3Dセキュアの認証がいつ走るかを調べて。初めての支払い・保存したカード・サブスクの2回目からの3つで、Stripe の設定とコードの両方を見て表にして。原則は毎回、変える時は理由を書き残す形にし、決済代行に聞く質問も3つ作って。',
    source:[SRC.card6], checked:D },
  { name:'PCI DSS の今の版', en:'PCI DSS v4.0.1', tags:['規格'],
    desc:'カードの情報を扱う会社のための国際的な基準で、今の版は <b>v4.0.1</b> です。番号を自分のサーバーに通さない作りなら、守る範囲をずっと小さくできます。古い記事の「3.2.1」の説明を、AIがそのまま書く事があるので、版の番号を見て読みます。',
    prompt:'このサービスが PCI DSS のどの範囲に入るかを調べる質問の表を作って。カード番号が、画面・サーバー・ログ・メール・表計算のどこかを通るかを1つずつ確かめる形で。PCI DSS は v4.0.1 の資料を使い、最後の判断は決済代行に聞く前提にして。',
    source:[['PCI Security Standards Council：文書の一覧', 'https://www.pcisecuritystandards.org/document_library/']], checked:D },
] });
})();
