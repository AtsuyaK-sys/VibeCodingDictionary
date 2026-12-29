/* app-distribution — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT;
const { T, verdict, bars } = APH;
const D = '2026年12月29日';
const by = (...source) => ({ source, checked:D });
const GP = (t, n) => ['Google Play Console ヘルプ：' + t, `https://support.google.com/googleplay/android-developer/answer/${n}?hl=en`];
const AP = (t, p) => ['Apple Developer：' + t, 'https://developer.apple.com/' + p];
// 押す所は44px以上。せまい幅では、枠の中を縦に動かせる
const CSS = `<style>
.nx-app-distribution-w{ overflow-y:auto; font-size:13px; }
.nx-app-distribution-w > *{ flex:none; }
.nx-app-distribution-w .kt-verdict{ font-size:13.5px; line-height:1.65; }
.nx-app-distribution-w .kt-seg button{ min-height:44px; padding:6px 14px; font-size:13px; white-space:normal; }
.nx-app-distribution-w .kt-in{ min-height:44px; }
.nx-app-distribution-w button:focus-visible, .nx-app-distribution-w input:focus-visible{ outline:2px solid var(--focus); outline-offset:2px; }
.nx-app-distribution-g{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap:10px 16px; }
.nx-app-distribution-g label{ display:flex; flex-direction:column; gap:4px; font-size:13px; font-weight:700; }
.nx-app-distribution-g input[type=range]{ width:100%; height:44px; margin:0; accent-color:var(--accent); }
.nx-app-distribution-g output{ font:700 14px/1.5 var(--mono); }
.nx-app-distribution-c{ display:grid; padding:0 14px; border-radius:4px; background:var(--surface); color:var(--text); }
.nx-app-distribution-c label{ display:flex; align-items:center; gap:10px; min-height:44px; font-size:13.5px; line-height:1.5; cursor:pointer; }
.nx-app-distribution-d{ display:grid; grid-template-columns:repeat(14, minmax(0, 1fr)); gap:3px; }
.nx-app-distribution-d i{ height:26px; border-radius:3px; background:var(--surface); font:700 12px/26px var(--mono); text-align:center; color:var(--muted); } .nx-app-distribution-d i.on{ background:var(--ok); color:var(--surface); } .nx-app-distribution-d i.ng{ background:var(--bad); color:var(--surface); }
</style>`;
const box = (el, html) => { el.innerHTML = `<div class="kt nx-app-distribution-w">${html}</div>${CSS}`; };

/* ================= 形の選び方 ================= */
NX.add('choose', { title:'だれに・どこまで配るか', note:'「公開」の前に、配る相手の数で道が変わります。', layout:'cards', items:[
  { name:'何人に配る？ 道を選ぶ', en:'Choose a distribution path', tags:['体験'], h:480, hw:380, wide:true,
    init:(el) => { const v = { os:0, n:0 }; const M = [
        [['自分の Mac からつなぐ', 'Xcode を使い、自分の iPhone に直接入れて試します。'], ['TestFlight', 'App Store Connect の仲間は100人まで、外の人は1万人まで試せます。1つのビルドは90日で切れます。'], ['限定公開（Unlisted）', 'App Store に出しますが、検索に出ません。リンクを知る人だけが入れられます。審査は受けます。'], ['App Store', '普通の公開です。審査を受けます。']],
        [['USB か APK で入れる', '自分の端末なら、ストアなしで入れられます。'], ['内部テスト', 'メールで選んだ100人まで、すばやく配れます。'], ['クローズドテスト', '決めた人だけに配ります。個人の新しいアカウントは、ここで条件を満たしてから本番です。'], ['Google Play の本番', '普通の公開です。']]];
      box(el, '<div class="os"></div><div class="nn"></div><div class="kt-verdict res" aria-live="polite"></div>');
      const run = () => { const r = $(el, '.res'); if (!r) return; const [t, d] = M[v.os][v.n]; verdict(r, 'ok', `向いている道：<b>${t}</b><br>${d}`); };
      $(el, '.os').append(seg(['iPhone', 'Android'], (i) => { v.os = i; run(); }).el); $(el, '.nn').append(seg(['自分だけ', '知り合い・社内', '決まった人・取引先', 'だれでも'], (i) => { v.n = i; run(); }).el); run(); },
    desc:'配る相手が数人なら、ストアの公開は要りません。<b>自分だけ → 試す人 → 決まった人 → だれでも</b>の順に、手間が増えます。まず小さく配って、直してから広げます。iPhone と Android では、使える道の名前がちがいます。',
    prompt:'作ったアプリを、まず知り合い20人に試してもらいたい。iPhone と Android のそれぞれで、配る方法・入れる手順・期限・人数の上限を表にして。相手に送る案内文も、専門の言葉を使わずに書いて。',
    ...by(AP('TestFlight の概要', 'help/app-store-connect/test-a-beta-version/testflight-overview/'), AP('限定公開のアプリ', 'support/unlisted-app-distribution/'), GP('テストの設定', '9845334')) },
  T('限定公開のアプリ', 'Unlisted app distribution', 'App Store に出しますが、検索・ランキング・おすすめに出ません。<b>直接のリンクを知る人だけ</b>が入れられます。社内の人、取引先、催しの参加者向けです。審査は必要で、テスト版のままでは申しこめません。リンクが広まれば、だれでも入れられます。', 'お店のスタッフだけが使う iPhone アプリを、限定公開で出したい。申しこみの条件、審査のメモに書く文、リンクが広まった時のためのログインの作り方を、順番に書いて。', null, by(AP('限定公開のアプリ', 'support/unlisted-app-distribution/'))),
  T('Webを包んだだけのアプリ', 'Minimum functionality', 'App Store の決まりには、<b>サイトを包み直しただけの物を超える内容</b>が要る、とあります。通知・カメラ・オフラインなど、アプリならではの良さが無いと落ちます。ストアに出すだけが目的なら、Web のままの方が早い事も多くあります。', '今のサイトを、審査に通るアプリにしたい。アプリならではの機能の案を5つ、作る手間と役に立つ度合いで並べて。どれも要らないなら、アプリにしない方がよい理由を正直に書いて。', ['注意'], by(AP('審査の決まり 4.2', 'app-store/review/guidelines/'))),
  T('アプリをやめる時の準備', 'Sunset plan', '出したアプリは、OS の更新や決まりの変更に合わせて、直し続ける必要があります。やめる時は、<b>知らせる日・データの持ち出し方・返金・消す日</b>を先に決めます。止めても、利用者の端末にはアプリが残ります。', 'このアプリを3か月後に終わらせたい。知らせる文、データを書き出すボタン、課金を止める順番、サーバーを消す日を並べた予定表を作って。知らせを見ずに開いた人向けの画面の文も書いて。'),
] });

/* ================= スマホアプリ ================= */
NX.add('native', { title:'毎年やって来る、更新の期限', note:'アプリは出して終わりではありません。古い作りのままだと、更新を出せなくなります。', layout:'cards', items:[
  T('対象 API レベルの期限', 'Target API level', 'Android アプリは、「どの Android 向けに作ったか」を数で書きます。2026年8月31日から、<b>新しいアプリと更新は、API レベル36（Android 16）以上</b>でないと Google Play に出せません（時計やテレビなどは別の数）。35 より古いままの公開中のアプリは、新しい Android の人に出なくなります。', 'このアプリの targetSdkVersion を調べて、Google Play の今の条件に合うかを見て。合わないなら36に上げて、動きが変わる所（画面の端まで広がる表示・戻る操作・権限）を一覧にし、確かめる手順も書いて。', ['最重要', '期限'], by(GP('対象 API レベルの条件', '11926878'))),
  T('iPhone の SDK の期限', 'Minimum SDK (Xcode)', '2026年4月28日から、App Store に送るアプリは、<b>Xcode 26 以上と iOS 26 の SDK</b> で作る必要があります。古い iPhone で動かす事とは別の話です。古い iOS を支える数は、別に決められます。毎年のように上がるので、年の予定に入れます。', 'App Store に出しているアプリを、今の条件を満たす Xcode と SDK で作り直したい。上げる前に見る所、使っている部品の対応、動かなくなりそうな所、古い iOS をどこまで支えるかの決め方を順に書いて。', ['期限'], by(AP('これからの条件', 'news/upcoming-requirements/'))),
  T('16 KB ページへの対応', '16 KB page size', '新しい Android 端末は、メモリを 16 KB ずつ扱う物があります。C++ などの部品（.so）を含むアプリは、合わせて作り直さないと動きません。<b>2027年2月1日から、対応していない更新は Google Play に出せなくなります</b>。React Native や Flutter でも、入れた部品が古いと当てはまります。', 'このアプリに入っている .so ファイルを調べて、16 KB ページに合っていない物を一覧にして。どの部品の、どの版に上げれば直るかを書いて。エミュレーターで確かめる手順も出して。', ['期限'], by(['Android Developers：16 KB ページのサポート', 'https://developer.android.com/guide/practices/page-sizes'])),
  T('AAB と APK', 'App bundle / APK', '<b>AAB</b> は Google Play に送る形で、Play が端末ごとに小さな APK を作ってくれます。<b>APK</b> は端末にそのまま入る形です。2021年8月から、新しいアプリは AAB で出す決まりです。知り合いに直接渡して試す時は、APK を作ります。', 'Expo のアプリで、Google Play に出す AAB と、友だちに渡して試す APK の両方を作りたい。eas.json の書き方を分けて示し、どちらを、いつ、だれに渡すかも表にして。', null, by(['Android Developers：Android App Bundle', 'https://developer.android.com/guide/app-bundle'])),
] });

/* ================= ストア公開 ================= */
NX.add('store', { title:'Google Play に出す前の条件', note:'2026年12月29日に、公式のヘルプで確かめた内容です。', layout:'cards', items:[
  { name:'12人・14日のテスト、足りている？', en:'Closed test for new personal accounts', tags:['体験','最重要'], h:480, hw:390, wide:true,
    init:(el) => { box(el, `<div class="nx-app-distribution-g"><label>参加している人 <output class="no"></output><input type="range" class="n" aria-label="参加している人" min="1" max="30" value="15"></label><label>途中でやめた人 <output class="qo"></output><input type="range" class="q" aria-label="途中でやめた人" min="0" max="15" value="4"></label><label>始めてからの日数 <output class="do"></output><input type="range" class="d" aria-label="始めてからの日数" min="0" max="20" value="10"></label></div><div class="nx-app-distribution-d" aria-hidden="true"></div><div class="kt-verdict res" aria-live="polite"></div>`);
      const n = $(el, '.n'), q = $(el, '.q'), d = $(el, '.d');
      const run = () => { const left = Math.max(0, n.value - q.value), day = +d.value, ok = left >= 12; $(el, '.no').textContent = n.value + ' 人'; $(el, '.qo').textContent = q.value + ' 人'; $(el, '.do').textContent = day + ' 日';
        $(el, '.nx-app-distribution-d').innerHTML = Array.from({ length:14 }, (_, i) => `<i class="${i < day ? ok ? 'on' : 'ng' : ''}">${i + 1}</i>`).join('');
        verdict($(el, '.res'), ok && day >= 14 ? 'ok' : ok ? 'warn' : 'bad', !ok ? `続けている人は <b>${left} 人</b>。12人に <b>${12 - left} 人</b>足りません。新しく入った人の14日は、その日から数え直しです。` : day < 14 ? `続けている人は <b>${left} 人</b>で足りています。あと <b>${14 - day} 日</b>続けます。やめる人が ${left - 12} 人を超えると、足りなくなります。` : `<b>本番の公開を申しこめます。</b>テストで分かった事と、直した事を聞かれるので、記録を用意します。`); };
      [n, q, d].forEach((x) => x.oninput = run); run(); },
    desc:'2023年11月13日より後に作った<b>個人のアカウント</b>は、クローズドテストで<b>12人以上に、14日続けて</b>参加してもらわないと、本番に出せません。途中でやめた人は数えません。余裕を見て、15人から20人に声をかけます。会社などの組織のアカウントには、この条件はありません。',
    prompt:'Google Play のクローズドテストを始めたい。12人以上が14日続けるための予定を作って。頼む文、入れ方の案内、3日ごとに送る短いお礼と質問、直した事の記録の表も用意して。',
    ...by(GP('個人の新しいアカウントのテストの条件', '14151465')) },
  { name:'Google Play の新しい手数料（日本）', en:'Google Play service fees', tags:['体験','手数料'], h:480, hw:450, wide:true,
    init:(el) => { let sub = 0; box(el, `<div class="nx-app-distribution-g"><label>1年の売上（万円）<input class="kt-in pr" type="number" min="0" step="10" value="300" inputmode="numeric"></label></div><div class="sw"></div><div class="ap-bars br"></div><div class="kt-verdict res" aria-live="polite"></div>`);
      const run = () => { const r = $(el, '.res'); if (!r) return; const y = Math.max(0, +$(el, '.pr').value || 0) * 10000, big = y > 150000000;
        if (big) return verdict(r, 'warn', '売上が100万ドル（ここでは1億5千万円と置きました）を超える分は、別の率です。この見本では、超えない人の目安だけを出します。');
        const fee = Math.round(y * 0.10), bill = Math.round(y * 0.05); $(el, '.br').innerHTML = bars([['売上', y, y || 1], ['サービス料', fee, y || 1, 'var(--warn)'], [sub ? '決済の手数料' : 'Play の決済料', sub ? 0 : bill, y || 1, 'var(--warn)'], ['残る金額', y - fee - (sub ? 0 : bill), y || 1, 'var(--ok)']], '円');
        verdict(r, 'ok', sub ? `サービス料は <b>10%</b>。別の決済会社の手数料は、ここに入れていません。自分で足して、くらべます。` : `サービス料 <b>10%</b> と決済料 <b>5%</b> で、合わせて15%です。税金は入れていません。`); };
      $(el, '.sw').append(seg(['Google Play の決済', '別の決済'], (i) => { sub = i; run(); }).el); $(el, '.pr').oninput = run; run(); },
    desc:'Google Play は2026年に、手数料の形を変えました。日本では9月30日に始まりました。<b>1年の売上が100万ドルまでの分は10％</b>、Google Play の決済を使うと<b>5％が別に足されます</b>。100万ドルを超える分は、入れた時期や売り方で率が変わります。',
    prompt:'日本向けの Android アプリで、月480円のサブスクを売りたい。Google Play の決済と、別の決済をくらべて。今の公式の手数料・決済会社の手数料・返金の手間・消費税の扱いを表にして、1000人の時の手取りも出して。',
    ...by(GP('サービス手数料', '112622'), GP('手数料の変更と、地域ごとの開始日', '16954621'), GP('別の決済を選べる仕組み', '13821247')) },
  T('データの扱いを申告する', 'Data safety form', 'Google Play では、集めるデータ・分け合う相手・暗号化・消し方を、フォームで答えます。<b>入れた部品（解析や広告の SDK）が送る分も、自分の責任</b>です。実際の動きとちがう答えは、直すまで更新を止められる事があります。', 'このアプリの依存ライブラリと通信先を調べて、Google Play のデータ セーフティの答えの下書きを作って。集める物・分ける相手・目的・必須かどうかを表にし、自信の無い所には印を付けて。', null, by(GP('データ セーフティの情報', '10787469'))),
  T('アカウントを消すページ', 'Account deletion link', 'アプリの中で登録できるなら、<b>アプリの中から消せる道</b>が要ります。Google Play では、アプリを消した人のために、<b>Web のページのリンク</b>も要ります。App Store でも、一時停止だけでは足りず、記録ごと消せる必要があります。', 'アカウントを消す機能を作って。アプリの設定からと、Web のページからの両方で始められるようにして。消える物・法律で残す物・かかる日数を先に見せ、課金中の人には、止め方も案内して。', ['最重要'], by(GP('アカウントの削除の条件', '13327111'), AP('アカウントの削除', 'support/offering-account-deletion-in-your-app/'))),
  T('ストア画像の大きさ（Android）', 'Play listing assets', 'Google Play で要るのは、<b>512×512 のアイコン</b>、<b>1024×500 の横長の絵</b>、画面の写真です。写真は端末の種類ごとに8枚まで。横長の絵は、一番目立つ所に出ます。小さくなっても読めるよう、文字は少なくします。', 'Google Play の掲載画像の一覧を作って。種類・大きさ・枚数・見せる内容を表にして。横長の絵は、文字なしの案と、短い言葉だけの案を出して。スマホとタブレットの写真の順番も決めて。', null, by(GP('掲載の画像', '9866151'))),
] });
NX.add('store', { title:'App Store と、2026年の変更', note:'数や率は変わります。出す前に、公式のページを開いて確かめます。', layout:'cards', items:[
  T('審査にかかる時間', 'App review time', 'Apple は、<b>半分以上を24時間以内、9割を48時間以内</b>に見ている、と書いています。ただし、落ちて出し直すと、その分のびます。大きなバグや、日の決まった催しなど、理由があれば急ぎを頼めます。毎回は使えません。', '来週の金曜に、新しい機能を公開したい。審査で1回落ちても間に合う予定を作って。提出の前に見る項目、審査の人に渡すログイン用の情報、手動で公開する設定も入れて。', null, by(AP('App Review', 'distribute/app-review/'))),
  T('年齢の区分の答え直し', 'Age rating questions', 'App Store の年齢の区分は、<b>4+・9+・13+・16+・18+</b>になりました。会話の機能や、利用者が書きこむ所があるかなどの、新しい質問に答えます。2026年1月31日までに答えていないアプリは、更新を送る時に止まります。', 'このアプリの機能（会話・投稿・AI の返事・広告）を並べて、App Store の年齢の区分の質問に、どう答えるかの下書きを作って。区分を下げるために直せる所と、直さない方がよい所も分けて。', ['期限'], by(AP('これからの条件', 'news/upcoming-requirements/'), AP('年齢の区分', 'help/app-store-connect/reference/age-ratings-values-and-definitions/'))),
  T('画面の写真の決まり', 'App Store screenshots', '写真は、端末の大きさごとに<b>1枚から10枚</b>。少なくとも、上に丸い切り欠きのある iPhone の大きさで1枚が要ります。iPad でも動くなら、13インチの写真も要ります。ほかの大きさは、自動で縮めた物が使われます。実際の画面とちがう絵は、落ちる理由になります。', 'App Store の写真6枚の筋書きを作って。1枚目は一番の良さ、2〜4枚目は使い方、5枚目は安心できる点、6枚目は始め方。写真に入れる文は12字以内にして。要る大きさも、公式の表から書き出して。', null, by(AP('画面の写真の仕様', 'help/app-store-connect/reference/screenshot-specifications/'))),
  T('外の購入ページは7日間数える', 'Out-of-app offers in Japan', '日本の iPhone アプリから、Web の購入ページへ案内できます。Apple の手数料がかかるのは、<b>リンクを押してから7日以内</b>の、デジタルの物の売上です。率は15％、条件に合う小さな事業者は10％。売上を、自分で記録して報告します。<b>Apple の決済も、並べて出す</b>必要があります。', '日本向けの iPhone アプリに、Web の購入ページへのリンクを付けたい。並べて出す Apple の決済、出す前の説明の画面、7日の記録、報告する項目、18歳未満の人への決まりを、作る順にまとめて。', ['日本', '手数料'], by(AP('日本での iOS の変更', 'support/app-distribution-in-japan/'))),
  T('App Store の外のお店', 'Alternative app marketplace', '日本では iOS 26.2 から、App Store とは別のアプリの店からも配れます。それでも、Apple の<b>公証（安全の点検）</b>は受けます。App Store の課金は使えず、デジタルの物の売上には5％の手数料がかかります。個人の最初の1本には、手間が大きめです。', '日本で、App Store の外のアプリの店から配る事を考えている。App Store とくらべて、審査・手数料・課金・更新・見つけてもらう方法のちがいを表にして。個人が選ぶ意味がある場合も、具体的に書いて。', ['日本'], by(AP('日本での iOS の変更', 'support/app-distribution-in-japan/'))),
  T('EU に出すなら、事業者の申告', 'EU trader status', 'EU の国にも出すなら、<b>商売として出しているか</b>を申告します。商売なら、住所・電話番号・メールアドレスが、EU のストアのページに出ます。家の住所を出したくない人は、先に、出す国と連絡先の用意を考えます。', 'App Store で EU にも出すかを迷っている。事業者の申告が要る場合と要らない場合、ストアに出る情報、出さない国を選ぶ手順をまとめて。最後の判断は自分でするので、確かめる公式のページも付けて。', null, by(AP('EU のデジタルサービス法と事業者の条件', 'help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/'))),
] });

/* ================= デスクトップアプリ ================= */
const SIGN = [['Microsoft Store に MSIX で出す', 'ok', '署名は Microsoft が無料で付けます。入れる時の警告も出ません。'], ['Microsoft Store に EXE・MSI で出す', 'warn', '署名は自分で用意します。店から入れる時の警告は出ません。'], ['自分のサイトで、クラウドの署名を使う', 'warn', 'Azure の署名は月に約10ドル。使えるのは、決まった国の会社と、アメリカ・カナダの個人だけです。はじめは警告が出ます。'], ['自分のサイトで、証明書を買う', 'warn', '1年で150〜300ドルほど。はじめは警告が出て、使う人が増えると減ります。高い EV の証明書でも、すぐには消えません。'], ['署名しないで配る', 'bad', '新しい版を出すたびに、信用がゼロからです。警告で、多くの人がやめます。']];
NX.add('desktop', { title:'Windows で警告を減らす', note:'Windows の「WindowsによってPCが保護されました」の画面は、名前の知られていないファイルに出ます。', layout:'cards', items:[
  { name:'配り方と署名で、警告が変わる', en:'Windows signing options', tags:['体験','最重要'], h:520, hw:350, wide:true,
    init:(el) => { box(el, '<div class="sw"></div><div class="kt-verdict res" aria-live="polite"></div>'); const r = $(el, '.res');
      $(el, '.sw').append(seg(SIGN.map((x) => x[0]), (i) => verdict(r, SIGN[i][1], `<b>${SIGN[i][0]}</b><br>${SIGN[i][2]}`)).el); },
    desc:'署名は「だれが作ったか」を示す印です。<b>署名をしても、はじめは警告が出ます</b>。使う人が増えて、信用がたまると消えます。前は高い EV の証明書ならすぐ消えましたが、<b>2024年から同じ扱い</b>になりました。いちばん簡単なのは、Microsoft Store に出す方法です。',
    prompt:'個人で作った Windows アプリを、日本から配りたい。Microsoft Store と、自分のサイトで配る方法をくらべて。費用・警告の出方・更新の手間・用意する物を表にして、最初に選ぶ1つを、理由と一緒に決めて。',
    ...by(['Microsoft Learn：コード署名の選び方', 'https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options'], ['Microsoft Learn：SmartScreen の評判', 'https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/smartscreen-reputation']) },
  T('Microsoft Store の登録', 'Microsoft Store account', '新しい登録の流れでは、<b>個人も会社も、登録料はかかりません</b>。個人から会社への切りかえはできないので、屋号や会社で出すなら、最初に選びます。店に出すと、更新を自動で配れて、警告の心配も減ります。', 'Tauri で作ったアプリを Microsoft Store に出したい。個人のアカウントで進める時の手順、用意する画像と文、MSIX にする方法、審査の前に確かめる事を、順番のある一覧にして。', null, by(['Microsoft Learn：開発者アカウントを開く', 'https://learn.microsoft.com/en-us/windows/apps/publish/partner-center/open-a-developer-account'])),
  T('MSIX', 'MSIX package', 'Windows の新しいアプリの包み方です。入れる・消す・更新するがきれいにでき、ゴミが残りにくくなります。店に出す時は、この形だと<b>署名を Microsoft が付けてくれます</b>。古い作りのアプリは、少し直しが要る事があります。', '今の Electron アプリを MSIX の形でも作れるようにして。今の EXE の配り方は残し、作るコマンドを分けて。設定ファイルの保存場所や、自動で起動する機能が変わらないかも確かめて。', null, by(['Microsoft Learn：MSIX の概要', 'https://learn.microsoft.com/en-us/windows/msix/overview'])),
  T('Mac で「開けません」と出る', 'Gatekeeper', 'Mac は、App Store の外のアプリに、<b>開発者の署名と公証</b>を求めます。どちらも無いと、利用者に「開けない」と出ます。システム設定で許す方法を案内するのは、最後の手段です。相手の安全の設定を弱める事を、すすめる形になるからです。', 'Mac 用のアプリを、サイトから配りたい。署名と公証を、組み立ての作業に入れて自動にして。失敗した時の見方と、公証が通ったかを別の Mac で確かめる手順も書いて。証明書は、秘密の値として扱って。', null, by(['Apple サポート：Mac でアプリを安全に開く', 'https://support.apple.com/ja-jp/102445'])),
  T('更新を届ける仕組みの選び方', 'Auto update options', '店に出すなら、更新は店が配ります。自分のサイトで配るなら、アプリの中に更新の仕組みを入れます。Electron の無料の更新サービスは、<b>Mac では署名したアプリだけ</b>を扱います。更新のファイルを置く場所と、失敗した時に古い版へもどる道も決めます。', 'Electron アプリに自動の更新を入れて。更新は起動の後に静かに調べ、終わる時に入れかえて。作業中に再起動しない事、更新に失敗しても今の版で使える事を、確かめる手順も書いて。', null, by(['Electron：アプリの更新', 'https://www.electronjs.org/docs/latest/tutorial/updates'])),
] });

/* ================= LINEミニアプリ ================= */
NX.add('line', { title:'認証と、これからの LIFF', note:'LINE の公式の文書で確かめた内容です。', layout:'cards', items:[
  T('未認証と認証済', 'Verified / unverified', 'LINEミニアプリは、審査を受けなくても作って開けます。これが<b>未認証</b>です。審査に通ると<b>認証済</b>になり、名前の横に印が付き、LINE の中の検索にも出せます。使える機能も増えます。まず未認証で試し、形ができてから審査に進みます。', '飲食店の順番待ちを LINEミニアプリで作りたい。未認証のままでできる事と、認証済でないとできない事を分けて。最初の1か月は未認証で試す予定を作り、審査に進む目安の数字も決めて。', null, by(['LINE Developers：LINEミニアプリとは', 'https://developers.line.biz/ja/docs/line-mini-app/discover/introduction/'])),
  T('LIFF は、ミニアプリにまとまる', 'LIFF brand integration', 'LINE は、LIFF を LINEミニアプリにまとめる予定で、<b>新しく作るなら、LINEミニアプリとして作る</b>事をすすめています。画面の大きさは全面だけ、1つのチャネルに入れられるアプリは1つ、などのちがいがあります。今ある LIFF は、ちがいを調べてから移します。', '今の LIFF アプリを、LINEミニアプリとして作り直すかを決めたい。できなくなる事（画面の大きさ・1つのチャネルに複数のアプリなど）を、今のコードと照らして一覧にし、移す順番を書いて。', null, by(['LINE Developers：LINEミニアプリとは', 'https://developers.line.biz/ja/docs/line-mini-app/discover/introduction/'])),
  T('審査の後の30日', 'After approval', '初めての審査に通っても、すぐには検索に出ません。<b>「検索可能にする」ボタン</b>を押した時に出ます。押さなくても、30日たつと自動で出ます。お店の開店に合わせるなら、この日数の中で押します。変更の公開も、同じように自分で押せます。', 'LINEミニアプリの審査に通った後、新しいお店の開店日に合わせて検索に出したい。審査を出す日・ボタンを押す日・自動で出てしまう日を、開店日から逆に数えて予定にして。', null, by(['LINE Developers：審査を依頼する', 'https://developers.line.biz/ja/docs/line-mini-app/submit/submission-guide/'])),
  T('ミニアプリの中の課金', 'In-app purchase (LINE)', 'LINEミニアプリの中でデジタルの物を売る時は、専用の課金の仕組みを使います。先に<b>利用の申請</b>をし、試しの支払いをしてから、認証の審査を受けます。手数料の率は、申請する画面に出ます。物の販売や予約とは、分けて考えます。', 'LINEミニアプリの中で、デジタルの商品（占いの詳しい結果など）を売りたい。申請・設定・試しの支払い・審査の順番と、サーバー側で支払いを確かめる作り方を書いて。率は、管理の画面で確かめる物として空けておいて。', null, by(['LINE Developers：アプリ内課金', 'https://developers.line.biz/ja/docs/line-mini-app/in-app-purchase/overview/'])),
] });

/* ================= 配布と更新 ================= */
NX.add('release', { title:'Android：作った人の確認が始まる', note:'Google Play の外で配る人にも関わる、新しい決まりです。', layout:'cards', items:[
  { name:'その配り方、確認が要る？', en:'Android developer verification', tags:['体験','最重要'], h:440, hw:320, wide:true,
    init:(el) => { const A = [['Google Play だけで配る', 'ok', 'Play Console で本人の確認をしていれば、ほとんどのアプリは自動で登録されます。管理の画面で、登録の済んでいないアプリがないかを見ます。'], ['自分のサイトで APK を配る', 'warn', '本人の確認と、アプリの名前（パッケージ名）の登録が要ります。日本を含む世界へ広がるのは、2027年からの予定です。'], ['友だちや教室で、少しだけ配る', 'ok', '限定の配布用アカウントなら、身分証と登録料なしで、50台まで配れます。'], ['確認せずに配る', 'bad', '利用者が、危なさの説明を読んで特別な設定をした時だけ入れられます。初めての人には、すすめられません。']];
      box(el, '<div class="sw"></div><div class="kt-verdict res" aria-live="polite"></div>'); const r = $(el, '.res'); $(el, '.sw').append(seg(A.map((x) => x[0]), (i) => verdict(r, A[i][1], `<b>${A[i][0]}</b><br>${A[i][2]}`)).el); },
    desc:'Google は、<b>作った人が確かめられたアプリだけ</b>を、普通の手順で入れられる形に変えています。2026年9月30日に、ブラジル・インドネシア・シンガポール・タイで始まり、<b>2027年に世界へ広げる予定</b>です。ストアの外で APK を配る人は、早めに準備します。',
    prompt:'自分のサイトで APK を配っている。Android の開発者の確認に向けて、する事を予定にして。登録するアプリの名前、署名の鍵の保管、利用者への知らせ方、Google Play に移す場合とのちがいを書いて。',
    ...by(['Android Developers：開発者の確認', 'https://developer.android.com/developer-verification'], ['Android Developers：開発者の確認の FAQ', 'https://developer.android.com/developer-verification/guides/faq']) },
  T('署名の鍵をなくさない', 'Signing key backup', 'アプリの署名の鍵をなくすと、<b>同じアプリとして更新を出せなくなる</b>事があります。鍵とパスワードは、Git に入れず、別々の安全な場所に2つ控えます。だれが持っているかも書いておきます。作業を頼んだ人が持ったまま、という失敗がよくあります。', 'Android と Mac の署名の鍵が、今どこにあるかを調べる手順を作って。Git に入っていないかの確かめ方、控えの取り方、なくした時にできる事、引き継ぎの時に渡す物の一覧も書いて。', ['最重要']),
  T('更新の説明を、人に向けて書く', 'What’s new text', '「バグを直しました」だけでは、何が良くなったか伝わりません。<b>困っていた事 → どう変わったか</b>の順に、1〜3行で書きます。使い方が変わる時は、どこを押すかも書きます。直っていない問題も、分かっていれば正直に書きます。', '今回の変更（コミットの一覧を貼る）から、ストアの「新機能」の文を日本語で3案書いて。1案は60字以内。専門の言葉を使わず、使い方が変わる所を先に書いて。宣伝の言葉は入れないで。'),
] });
})();
