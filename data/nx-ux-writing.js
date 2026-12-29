/* ux-writing — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT, { verdict } = UXH, DAY = '2026年12月29日';
const T = (name, en, desc, prompt, source, more) => Object.assign({ name, en, desc, prompt }, source ? { source, checked:DAY } : {}, more || {});
const MY = (n) => Number(n).toLocaleString('ja-JP');
/* どの見本にも使う土台：押す所は44px。画面の見本は1枚の紙として見せ、線で区切る */
const BASE = `<style>
.nx-ux-writing-w .kt-btn, .nx-ux-writing-w .kt-seg button{ min-height:44px; min-width:44px; }
.nx-ux-writing-w .kt-in{ min-height:44px; font-size:16px; }
.nx-ux-writing-w .kt-row{ gap:10px 14px; }
.nx-ux-writing-p{ min-width:0; padding:18px 18px 20px; border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.7; overflow:hidden; }
.nx-ux-writing-p h5{ margin:0 0 6px; font-size:19px; font-weight:900; line-height:1.4; letter-spacing:-.01em; text-wrap:balance; }
.nx-ux-writing-p p{ margin:0; }
.nx-ux-writing-p .bt{ display:flex; flex-wrap:wrap; gap:8px; margin-top:14px; }
.nx-ux-writing-p hr{ margin:14px 0; border:0; border-top:1px solid var(--border); }
.nx-ux-writing-c{ font-size:12.5px; line-height:1.6; color:var(--muted); }
.nx-ux-writing-n{ font:700 44px/1.05 var(--mono); letter-spacing:-.04em; font-variant-numeric:tabular-nums; }
.nx-ux-writing-n small{ margin-inline-start:4px; font:700 13px/1 var(--font); letter-spacing:0; }
.nx-ux-writing-k{ display:grid; gap:0; }
.nx-ux-writing-k label{ display:flex; gap:12px; align-items:center; min-height:44px; font-size:14px; line-height:1.5; cursor:pointer; }
.nx-ux-writing-k label + label{ border-top:1px solid var(--border); }
.nx-ux-writing-k input{ flex:none; width:20px; height:20px; margin:0; accent-color:var(--accent); }
.nx-ux-writing-g{ display:grid; grid-template-columns:minmax(0, 1fr) minmax(0, 1fr); gap:14px 20px; align-items:start; }
@container (max-width:560px){ .nx-ux-writing-g{ grid-template-columns:minmax(0, 1fr); } }
</style>`;
const W = (html) => `${BASE}<div class="kt nx-ux-writing-w">${html}</div>`;
const CAA = [['消費者庁 特定商取引法の改正（最終確認画面）', 'https://www.caa.go.jp/policies/policy/consumer_transaction/amendment/2021/'], ['消費者庁 最終確認画面のちらし', 'https://www.caa.go.jp/notice/assets/consumer_transaction_cms203_261223_03.pdf']];
const DARK = [['消費者庁 ダークパターンの消費者意識調査（2026年6月）', 'https://www.caa.go.jp/notice/entry/046575/']];
const MAIL = [['総務省 特定電子メール法のポイント', 'https://www.soumu.go.jp/main_sosiki/joho_tsusin/d_syohi/pdf/m_mail_pamphlet.pdf']];

/* ================= お金・解約・配信停止 ================= */
const QUIT = [['電話でしか受け付けない', 3, '受付時間に電話をかけ、つながるのを待つ'], ['引き止めの画面を出す', 1, '「本当にやめますか」を読んで、次へ進む'], ['理由を書かないと進めない', 1, '必須のアンケートに答える'], ['入口を「よくある質問」の奥に置く', 2, 'メニューとよくある質問の中をさがす']];
const FOOT = [['送った人の名前（会社やお店の名前）', 'みなと文具店'], ['配信を止められる、という一言', '配信を止めたい時は、次のリンクから手続きできます。'], ['止めるためのリンクかメールアドレス', '配信を止める'], ['送った人の住所', '〇〇県〇〇市〇〇町1-2-3'], ['問い合わせの受付先', 'お問い合わせフォーム']];
NX.add('notices', { before:'通知・メール・案内の用語', title:'お金・解約・配信停止を、だまさずに書く', layout:'cards lg', note:'あとで「聞いていない」と言われやすい場面です。売る側に都合の悪いことほど、ボタンの近くに、同じ大きさの字で書きます。', items:[
  { name:'定期購入の最終確認画面を組み立てる', en:'Final confirmation copy', wide:true, h:560, replay:false, tags:['体験', '計算'],
    demo:W(`<style>
.nx-ux-writing-pr{ display:grid; grid-template-columns:minmax(0, 1fr) minmax(0, 1fr); gap:10px 14px; } .nx-ux-writing-pr label{ font-size:13px; font-weight:700; } .nx-ux-writing-pr .kt-in{ margin-top:4px; }
.nx-ux-writing-fin dl{ display:grid; grid-template-columns:6.5em minmax(0, 1fr); gap:0 14px; margin:0; } .nx-ux-writing-fin :is(dt, dd){ margin:0; padding:7px 0; border-top:1px solid var(--border); } .nx-ux-writing-fin dt{ font-size:13px; color:var(--muted); } .nx-ux-writing-fin dd{ font-weight:700; }
.nx-ux-writing-fin .tiny{ margin-top:22px; font-size:12px; line-height:1.5; color:var(--muted); }
</style><div class="kt-row"><span class="sg"></span></div><div class="nx-ux-writing-g"><div class="nx-ux-writing-pr"><label>初回（税込・円）<input class="kt-in a" type="number" inputmode="numeric" min="0" step="10" value="500"></label><label>2回目から（税込・円）<input class="kt-in b" type="number" inputmode="numeric" min="0" step="10" value="4980"></label><label>続ける約束（回）<input class="kt-in c" type="number" inputmode="numeric" min="1" max="24" value="4"></label><label>送料（毎回・円）<input class="kt-in d" type="number" inputmode="numeric" min="0" step="10" value="600"></label></div><div class="nx-ux-writing-p nx-ux-writing-fin fin"></div></div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { let good = 0; const v = (k, m) => Math.max(0, Math.min(m, Math.round(+$(root, k).value) || 0));
      const run = () => { const a = v('.a', 999999), b = v('.b', 999999), n = Math.max(1, v('.c', 24)), d = v('.d', 99999), sum = a + b * (n - 1) + d * n;
        $(root, '.fin').innerHTML = good ? `<h5>ご注文内容の確認</h5><dl><dt>届く回数</dt><dd>${n > 1 ? `毎月1回・最低${n}回` : '毎月1回・回数のしばりなし'}</dd><dt>代金</dt><dd>初回 ${MY(a)}円、2回目から ${MY(b)}円（税込）</dd><dt>送料</dt><dd>${d ? `毎回 ${MY(d)}円` : '無料'}</dd><dt>${n}回分の合計</dt><dd><span class="nx-ux-writing-n">${MY(sum)}<small>円</small></span></dd><dt>やめ方</dt><dd>${n > 1 ? `${n}回目を受け取った後、` : ''}次に届く日の5日前までに、マイページから</dd></dl><div class="bt"><button type="button" class="kt-btn pri">この内容で定期購入を申し込む</button></div>` : `<h5>今だけの特別価格</h5><p class="nx-ux-writing-n" style="font-size:64px">${MY(a)}<small>円</small></p><div class="bt"><button type="button" class="kt-btn pri">今すぐ試す</button></div><p class="tiny">※定期コースです。2回目以降は通常価格となります。${n > 1 ? `最低${n}回の継続が条件です。` : ''}送料別。</p>`;
        verdict($(root, '.note'), good ? 'ok' : 'bad', good ? 'ボタンのすぐ上に、回数・合計・やめ方がそろいました。後から「聞いていない」になりません。' : `見えるのは「${MY(a)}円」だけ。本当に払う<b>${n}回分の ${MY(sum)}円</b>は、どこにも書いてありません。`); };
      ['.a', '.b', '.c', '.d'].forEach((k) => { $(root, k).oninput = run; }); $(root, '.sg').append(seg(['安い所だけ見せる', '全部をボタンの上に'], (i) => { good = i; run(); }, 0).el); },
    desc:'通信販売では、申し込みの最後の画面に、<b>分量・代金・支払いの時期と方法・届く時期・やめ方・申込の期限（ある時）</b>を示すことが、特定商取引法で決まっています。定期購入なら、2回目からの代金や総額も要ります。数字を変えると、かくれていた合計が分かります。',
    prompt:'定期購入の最終確認画面の文を作って。1回の分量と届く回数、初回と2回目からの代金（税込）、送料、約束の回数分の合計、支払いの時期と方法、届く時期、やめ方と締め切りを、申し込みボタンのすぐ上に同じ大きさの字で並べる。ボタンは「この内容で定期購入を申し込む」。書けない所は私に聞いて。',
    source:CAA, checked:DAY },
  { name:'申し込みと解約の、手数をくらべる', en:'Cancellation friction', h:500, replay:false, tags:['体験', '判定'],
    demo:W(`<style>
.nx-ux-writing-st{ display:flex; gap:3px; margin-top:8px; } .nx-ux-writing-st i{ flex:1 1 0; height:6px; max-width:44px; background:var(--accent); } .nx-ux-writing-st.q i{ background:var(--text); } .nx-ux-writing-st.q i:nth-child(n+4){ background:var(--bad); }
</style><div class="nx-ux-writing-p"><div class="nx-ux-writing-g"><div><span class="nx-ux-writing-c">申し込む</span><br><span class="nx-ux-writing-n">3<small>手</small></span><div class="nx-ux-writing-st"><i></i><i></i><i></i></div></div><div><span class="nx-ux-writing-c">やめる</span><br><span class="nx-ux-writing-n q"></span><div class="nx-ux-writing-st q bar"></div></div></div></div><div class="nx-ux-writing-k">${QUIT.map((q, i) => `<label><input type="checkbox" data-i="${i}"${i === 1 || i === 3 ? ' checked' : ''}>${q[0]}</label>`).join('')}</div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { const run = () => { const on = $$(root, '[data-i]').filter((x) => x.checked).map((x) => QUIT[+x.dataset.i]), n = 3 + on.reduce((s, q) => s + q[1], 0); $(root, '.q').innerHTML = `${n}<small>手</small>`; $(root, '.bar').innerHTML = '<i></i>'.repeat(n);
        verdict($(root, '.note'), on.length ? 'bad' : 'ok', on.length ? `申し込みより<b>${n - 3}手多い</b>解約です。増えた分：${on.map((q) => q[2]).join('／')}。` : 'マイページ → 解約する → 確認、の3手。申し込みと同じ手数でやめられます。'); };
      $$(root, '[data-i]').forEach((x) => { x.onchange = run; }); run(); },
    desc:'入る時は3手、やめる時は10手。こういう作りは、人をだます画面（<b>ダークパターン</b>）の代表です。消費者庁も、解約をじゃまする画面が人の行動をどう変えるかを調べ、2026年6月に結果を出しました。やめやすさは、また入ってもらう理由にもなります。',
    prompt:'解約の画面と文を作って。マイページの1階層目に「解約する」を置き、手数は申し込みと同じ3手まで。確認画面には、いつまで使えるか・返金の有無・データが消える日を書く。引き止めの案内は1回だけ、同じ画面の中に小さく。理由のアンケートは任意で、解約が終わった後に出して。',
    source:DARK, checked:DAY },
  { name:'お知らせメールの足もとを点検する', en:'Email footer & unsubscribe', h:520, replay:false, tags:['体験', '判定'],
    demo:W(`<div class="nx-ux-writing-k">${FOOT.map((f, i) => `<label><input type="checkbox" data-i="${i}"${i === 0 || i === 4 ? ' checked' : ''}>${f[0]}</label>`).join('')}</div><div class="nx-ux-writing-p"><p>冬のノートが入荷しました。20日まで、2冊で送料が無料になります。</p><hr><div class="ft" style="display:grid;gap:4px;font-size:13px"></div></div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { const run = () => { const on = $$(root, '[data-i]').map((x) => x.checked); $(root, '.ft').innerHTML = [on[1] && `<span>${FOOT[1][1]}</span>`, on[2] && `<span style="color:var(--accent);font-weight:700;text-decoration:underline">${FOOT[2][1]}</span>`, on[0] && `<span>${FOOT[0][1]}</span>`, on[3] && `<span>${FOOT[3][1]}</span>`, on[4] && `<span>${FOOT[4][1]}</span>`].filter(Boolean).join('') || '<span class="nx-ux-writing-c">（足もとに何もありません）</span>'; const miss = FOOT.filter((_, i) => !on[i]).map((f) => f[0]);
        verdict($(root, '.note'), miss.length ? 'bad' : 'ok', miss.length ? `足りない物：<b>${miss.join('、')}</b>` : '5つそろいました。止めるリンクは、「止められる」という一言のすぐ隣に置きます。'); };
      $$(root, '[data-i]').forEach((x) => { x.onchange = run; }); run(); },
    desc:'宣伝のメールには、法律（特定電子メール法）で<b>名前・止められる事・止める先</b>をメールの中に書く決まりがあります。住所と問い合わせ先は、リンク先に書く形でもかまいません。止めてほしいと言われたら、その後は送れません。リンクの字を小さく薄くするのは、迷惑メールに入れられる近道です。',
    prompt:'お知らせメールの足もとの文を作って。会社名、「配信を止めたい時は次のリンクから」の一言、そのすぐ下に「配信を止める」のリンク、住所、問い合わせ先を入れる。リンクを押したらログインなしで止まり、「配信を止めました。もう届きません」と出す。理由は聞かない。1通だけ止めるか全部止めるかも選べるようにして。',
    source:MAIL, checked:DAY },
] });
NX.add('notices', { title:'お金と約束の、ひとこと', layout:'rows', items:[
  T('断る人を責めないボタン', 'No confirmshaming', '「いいえ、損をしてもかまいません」のように、断る側を<b>はずかしい気持ちにさせる文</b>は使いません。「登録しない」「今はしない」と、そのままの言葉で書きます。大きさや色も、断るボタンだけ見えにくくしないようにします。', 'サイトの中の、断る側のボタンとリンクを全部書き出して。気持ちをゆさぶる言い方、極端に小さい字、うすい色を見つけて、「登録しない」「あとで」のような中立の言葉に直して。並んだ2つのボタンの大きさもそろえて。'),
  T('値段は、税込の合計で見せる', 'Tax-inclusive price', 'お客さん（消費者）に見せる値段は、<b>税込の総額</b>を書く決まりです（総額表示）。「11,000円（税込）」のほか、「11,000円（税抜価格10,000円）」のような書き方もできます。税抜きだけを大きく見せて、最後の画面で増えると信用を失います。', '料金ページの値段の書き方をそろえて。全部「1,100円（税込）」の形にし、税抜きだけの所を無くす。送料や手数料がかかる物は、値段のすぐ下に「送料600円が別にかかります」と金額で書いて。「〜」だけの値段には、いちばん多い人の例を1つ足して。', [['国税庁 No.6902 総額表示の義務付け', 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shohi/6902.htm']]),
  T('無料期間の終わりを、先に知らせる', 'Free trial ending notice', '「無料で始める」と書くなら、<b>いつ・いくら・何もしないとどうなるか</b>を、ボタンの近くに並べます。終わる3日前のメールも役に立ちます。「1月31日までに解約すれば、0円です。2月1日から月980円がかかります」と、日付で書くのがこつです。', '14日間の無料体験の文を3つ作って。①申し込みボタンの下の説明、②終わる3日前のメール、③有料に変わった日のメール。どれも、日付・金額（税込）・やめる方法へのリンクを入れる。「自動更新されます」だけで済ませず、何日に何円かを書いて。'),
  T('作り話の「残りわずか」を出さない', 'Fake scarcity', '本当の在庫と関係ない「残り3点」や、読みこみ直すと戻る「あと10分」は、うその表示です。<b>数字は、データから出す物だけ</b>にします。AIに画面を作らせると、見栄えのためにこうした文を足すことがあるので、公開前にさがします。', 'この画面から、急がせる文と数字（残り〇点、〇人が見ています、あと〇分）を全部さがして。それぞれ、本当のデータから出ているかコードで確かめ、決め打ちの数字なら消して。残す場合は、どのデータを、いつの時点で見せているかを書いて。', DARK),
] });

/* ================= ボタン・ラベル ================= */
const PERM = { '通知':['届け物が着いたら、すぐ知らせます', '届いた時と、受け取れなかった時だけ送ります。宣伝は送りません。', '通知を受け取る'], '位置情報':['近くのお店を、近い順に並べます', '地図を開いている間だけ使います。場所の記録は残しません。', '今いる場所を使う'], 'カメラ':['バーコードを写して、入力を省けます', '写した画像は、読み取りが終わると消えます。', 'カメラを使う'] };
NX.add('buttons', { before:'ボタン・ラベルの用語', title:'聞く前と、消す前のことば', layout:'cards lg', items:[
  { name:'権限を頼む前の、ひとこと', en:'Permission priming copy', h:500, replay:false, tags:['体験'],
    demo:W(`<style>
.nx-ux-writing-os{ position:relative; display:grid; align-content:center; min-height:210px; background:var(--surface); }
.nx-ux-writing-os .sys{ justify-self:center; width:min(270px, 100%); padding:16px; border:1px solid var(--border-strong); border-radius:12px; text-align:center; font-size:14px; line-height:1.6; }
.nx-ux-writing-os .sys b{ display:block; } .nx-ux-writing-os .sys span{ display:flex; justify-content:space-around; margin-top:10px; padding-top:10px; border-top:1px solid var(--border); font-weight:700; color:var(--accent); }
</style><div class="kt-row"><span class="s1"></span></div><div class="kt-row"><span class="s2"></span></div><div class="nx-ux-writing-p nx-ux-writing-os sc"></div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { let k = '通知', m = 0, step = 0, ready = 0; const K = Object.keys(PERM);
      const sys = () => `<div class="sys"><b>「みなと便」が${k}を求めています</b><span aria-hidden="true"><i style="font-style:normal">許可しない</i><i style="font-style:normal">許可</i></span></div>`;
      const run = () => { if (!ready) return; const [h, d, b] = PERM[k], sc = $(root, '.sc');
        if (!m){ sc.innerHTML = sys(); verdict($(root, '.note'), 'bad', '開いたとたんに聞かれました。<b>何に使うのか分からない</b>ので、断られやすくなります。一度断られると、もう一度この窓は出せないのがふつうです。'); return; }
        if (step === 1){ sc.innerHTML = sys(); verdict($(root, '.note'), 'ok', '理由が分かった後で、端末の本物の窓が出ます。'); return; } if (step === 2){ sc.innerHTML = `<h5>あとでも使えます</h5><p>${k}は、設定の画面からいつでもオンにできます。</p>`; verdict($(root, '.note'), 'ok', '端末の窓を出さずに引きました。<b>後でもう一度頼めます</b>。'); return; }
        sc.innerHTML = `<div><h5>${h}</h5><p>${d}</p><div class="bt"><button type="button" class="kt-btn pri y">${b}</button><button type="button" class="kt-btn n">今はしない</button></div></div>`; verdict($(root, '.note'), '', '自分の画面で、使い道と、しない事を先に書きます。ボタンを押してみてください。'); $(sc, '.y').onclick = () => { step = 1; run(); }; $(sc, '.n').onclick = () => { step = 2; run(); }; };
      $(root, '.s1').append(seg(K, (i) => { k = K[i]; step = 0; run(); }, 0).el); $(root, '.s2').append(seg(['いきなり聞く', '先に、ひとこと書く'], (i) => { m = i; step = 0; run(); }, 0).el); ready = 1; run(); },
    desc:'端末の「許可しますか」の窓は、<b>断られると、アプリからは二度と出せない</b>のがふつうです。その前に自分の画面で、得になる事・使う時・しない事の3つを短く書きます。頼むのは、開いた直後でなく、その機能を使う直前にします。',
    prompt:'通知の許可を頼む前に出す画面の文を作って。見出しは相手の得になる事を20字以内、本文は「いつ送るか」と「送らない物」を2文で。ボタンは「通知を受け取る」と「今はしない」。「今はしない」なら端末の窓は出さず、30日は聞かない。注文を終えた直後に1回だけ出して。',
    source:[['web.dev 通知の許可の頼み方', 'https://web.dev/articles/push-notifications-permissions-ux'], ['Apple HIG Privacy', 'https://developer.apple.com/design/human-interface-guidelines/privacy']], checked:DAY },
  { name:'消す前の確認を、重さで変える', en:'Risk-based confirmation', h:520, replay:false, tags:['体験', '判定'],
    demo:W(`<div class="nx-ux-writing-k"><label><input type="checkbox" class="a" checked>30日の間、元に戻せる</label><label><input type="checkbox" class="b">ほかの人の画面からも消える</label><label><input type="checkbox" class="c">お金か契約がかかわる</label></div><div class="nx-ux-writing-p out" style="min-height:150px"></div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { const run = () => { const undo = $(root, '.a').checked, team = $(root, '.b').checked, pay = $(root, '.c').checked, lv = undo && !team && !pay ? 0 : !undo && (team || pay) ? 2 : 1, x = [team && 'メンバー8人の画面からも消えます。', pay && '今月分の代金は戻りません。', undo ? '30日の間は、ごみ箱から戻せます。' : '元には戻せません。'].filter(Boolean).join('');
        $(root, '.out').innerHTML = lv === 0 ? '<p><b>「冬の予定」を消しました</b></p><div class="bt"><button type="button" class="kt-btn">元に戻す</button></div>' : `<h5>「冬の予定」を消しますか</h5><p>${x}</p>${lv === 2 ? '<label class="nx-ux-writing-c" style="display:block;margin-top:12px">確認のため「冬の予定」と入れてください<input class="kt-in tx" style="margin-top:4px" autocomplete="off"></label>' : ''}<div class="bt"><button type="button" class="kt-btn bad go"${lv === 2 ? ' disabled' : ''}>消す</button><button type="button" class="kt-btn">やめる</button></div>`;
        const tx = $(root, '.tx'); if (tx) tx.oninput = () => { $(root, '.go').disabled = tx.value.trim() !== '冬の予定'; };
        verdict($(root, '.note'), lv === 0 ? 'ok' : lv === 2 ? 'bad' : 'warn', ['<b>軽い</b>：聞かずに消して、「元に戻す」を出します。毎回聞くと、だれも読まなくなります。', '<b>ふつう</b>：消える物の名前と、何が起きるかを書いて1回だけ聞きます。', '<b>重い</b>：名前を打ってもらい、手を止めて考える時間を作ります。使うのは、年に数回の操作だけにします。'][lv]); };
      ['.a', '.b', '.c'].forEach((k) => { $(root, k).onchange = run; }); run(); },
    desc:'何でも同じ窓で聞くと、読まずに押すくせが付きます。<b>戻せるか・ほかの人に効くか・お金がかかわるか</b>の3つで、「聞かない・1回聞く・名前を打つ」の3段に分けます。文には、消える物の名前と、起きる事を必ず入れます。',
    prompt:'このアプリの「消す・取り消す・公開をやめる」の操作を表にして。列は、戻せるか、ほかの人に影響するか、お金がかかわるか。3つとも軽ければ確認をやめて「元に戻す」を8秒出す。1つでも当たれば名前入りの確認を1回、戻せないうえに影響もある物だけ名前を打つ形にして、それぞれの文も書いて。' },
] });
NX.into('buttons', 'ボタン・ラベルの用語', [
  T('断られた後の案内文', 'After permission denied', '権限を断られた人が、後で使いたくなった時の文です。責めずに、<b>設定のどこを変えるか</b>を順番で書きます。「カメラが使えません。設定 → みなと便 → カメラ をオンにすると使えます」のように書き、使わない方法（番号を手で打つ）も並べます。', 'カメラの許可を断った人に出す文を作って。1文目で今できない事、2文目で設定の場所を「設定 → アプリ名 → カメラ」の形で。iPhone・Android・パソコンのブラウザの3通り。最後に、カメラを使わずに番号を手で入れるボタンも付けて。'),
  T('権限の窓に出る説明文', 'Purpose string', 'iPhone のアプリでは、許可の窓の中に<b>使い道の1文</b>を出せます。Apple は、短くてはっきりした文で、なぜ要るのかを書くよう勧めています。「サービス向上のため」ではなく、「荷物のバーコードを読み取るために、カメラを使います」と場面で書きます。', 'iPhone アプリの Info.plist に入れる権限の説明文を書いて。カメラ・写真・位置情報（使用中のみ）・マイクの4つ。どれも「〇〇するために、〇〇を使います」の1文、40字以内。「サービス向上」「より良い体験」という言葉は使わないで。', [['Apple HIG Privacy', 'https://developer.apple.com/design/human-interface-guidelines/privacy']]),
]);

/* ================= エラー ================= */
const USERS = ['aki@example.com'];
NX.add('errors', { before:'エラーメッセージの用語', title:'番号と、本人確認のことば', layout:'cards lg', items:[
  { name:'再発行のメールは、登録の有無を言わない', en:'Password reset message', h:470, replay:false, tags:['体験', '安全'],
    demo:W(`<div class="kt-row"><span class="sg"></span></div><div class="nx-ux-writing-p"><h5>パスワードを作り直す</h5><label style="font-size:13px;font-weight:700">メールアドレス<input class="kt-in tx" type="text" inputmode="email" autocomplete="off" value="sora@example.com" style="margin-top:4px"></label><div class="bt"><button type="button" class="kt-btn pri go">案内のメールを送る</button></div><p class="ans" role="status" style="margin-top:14px;min-height:3.4em;font-weight:700"></p></div><div class="kt-row"><button type="button" class="kt-btn u1">登録のある人で試す</button><button type="button" class="kt-btn u2">登録のない人で試す</button></div><div class="kt-verdict note"></div>`),
    init:(root) => { let good = 0; const tx = $(root, '.tx'), go = () => { const has = USERS.includes(tx.value.trim().toLowerCase()); $(root, '.ans').textContent = good ? '登録のあるアドレスなら、案内のメールを送りました。10分たっても届かない時は、迷惑メールの中と、つづりを確かめてください。' : has ? '案内のメールを送りました。' : 'このメールアドレスは登録されていません。'; verdict($(root, '.note'), good ? 'ok' : 'bad', good ? 'どのアドレスでも<b>同じ文</b>です。他人が登録しているかどうかは分かりません。' : `知らない人が打っても、<b>登録が${has ? 'ある' : 'ない'}と分かってしまいます</b>。アドレスを次々に試せば、使っている人の一覧が作れます。`); };
      $(root, '.go').onclick = go; $(root, '.u1').onclick = () => { tx.value = 'aki@example.com'; go(); }; $(root, '.u2').onclick = () => { tx.value = 'sora@example.com'; go(); }; tx.onkeydown = (e) => { if (e.key === 'Enter') go(); };
      $(root, '.sg').append(seg(['正直に答える', 'いつも同じ文にする'], (i) => { good = i; go(); }, 0).el); },
    desc:'親切に「登録されていません」と答えると、<b>だれが使っているか</b>を外から調べられます。安全の手引き（OWASP）は、登録があってもなくても同じ文を返すよう勧めています。届かない時にどうするかまで書いておくと、同じ文でも不親切になりません。',
    prompt:'パスワードの作り直しの画面の文と、届くメールの文を作って。画面は、登録の有無にかかわらず同じ文と同じ速さで返す。メールには、リンクが使える時間（30分）、1回だけ使える事、心当たりが無ければ何もしなくてよい事を書く。リンクの文字は「新しいパスワードを決める」。',
    source:[['OWASP パスワード再発行の手引き', 'https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html']], checked:DAY },
  { name:'エラーの番号を、役に立つ形で出す', en:'Error reference number', h:440, replay:false, tags:['体験'],
    demo:W(`<div class="kt-row"><span class="sg"></span></div><div class="nx-ux-writing-p out" style="min-height:190px"></div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { const V = [['<p class="nx-ux-writing-n" style="font-size:38px">ERR_0x4F21</p><p style="margin-top:10px">予期しないエラーが発生しました。</p>', 'bad', '大きな番号だけ。使う人には意味が無く、<b>注文が通ったのかも分かりません</b>。'], ['<h5>注文を送れませんでした</h5><p>代金はかかっていません。少し待ってから、もう一度お試しください。</p><div class="bt"><button type="button" class="kt-btn pri">もう一度送る</button></div>', 'warn', '分かりやすい文です。ただ、問い合わせた時に、<b>作る側がどの失敗かをさがせません</b>。'], ['<h5>注文を送れませんでした</h5><p>代金はかかっていません。少し待ってから、もう一度お試しください。</p><div class="bt"><button type="button" class="kt-btn pri">もう一度送る</button></div><hr><div class="kt-row"><span class="nx-ux-writing-c">問い合わせる時の番号<br><b style="font:700 16px var(--mono);color:var(--text)">K7-3F9Q</b></span><button type="button" class="kt-btn cp">番号を写す</button></div>', 'ok', '文が主役で、番号は下に小さく。短くて読み上げやすく、写すボタンもあります。']];
      $(root, '.sg').append(seg(['番号だけ', '文だけ', '文と、小さな番号'], (i) => { $(root, '.out').innerHTML = V[i][0]; verdict($(root, '.note'), V[i][1], V[i][2]); const c = $(root, '.cp'); if (c) c.onclick = () => { const ok = () => { c.textContent = '写しました'; }; navigator.clipboard ? navigator.clipboard.writeText('K7-3F9Q').then(ok, () => { c.textContent = '番号を長押ししてください'; }) : ok(); }; }, 0).el); },
    desc:'番号は、使う人のためでなく<b>問い合わせを受けた人が記録をさがすため</b>の物です。まず文で、何が起きたか・お金や入力はどうなったか・次にする事を書き、番号は下に小さく置きます。0とO、1とIのような、まちがえやすい字は番号に使いません。',
    prompt:'エラー画面の部品を作って。上から、何が起きたか（見出し）、お金と入力がどうなったか、次にするボタン、区切り線、問い合わせ番号と「番号を写す」ボタン。番号は6文字で、0・O・1・I・L は使わない。同じ番号をサーバーの記録にも書き、API の答えは RFC 9457 の形（type・title・detail）にそろえて。',
    source:[['RFC 9457（API のエラーの形）', 'https://www.rfc-editor.org/rfc/rfc9457.html']], checked:DAY },
] });
NX.into('errors', 'エラーメッセージの用語', [
  T('確認番号（2段階認証）のメッセージ', 'One-time code message', '<b>番号を先に、使い道を次に、注意を最後に</b>書きます。「123456 は、みなと便の確認番号です。10分使えます。だれにも教えないでください」。最後の行を「@サイトの名前 #番号」の形にすると、番号がそのサイトの欄だけに自動で入り、にせのサイトへの入力を防ぐ助けになります。', '確認番号を送る SMS の文を70字以内で作って。順番は、番号・サービス名・使える時間・「だれにも教えないでください」。最後の行は「@example.com #123456」の形にする。入力画面の説明文と、「届かない時」（1分たったら送り直す・別の方法）の文も書いて。', [['web.dev SMS の確認番号の作り方', 'https://web.dev/articles/sms-otp-form']]),
  T('パスワードの決まりは、打つ前に見せる', 'Password hint copy', '打った後で「記号を入れてください」と怒るのをやめ、<b>欄のすぐ上に長さを1行</b>で書きます。米国の NIST の手引きは、記号や数字を混ぜる決まりを強いないこと、貼り付けを許すことを求めています。「15文字以上。文でもかまいません」のように書けます。', '新規登録のパスワード欄の文を作って。欄の上に「15文字以上。好きな文でもかまいません」、打っている間は「あと3文字」と残りだけを出す。大文字・記号を必須にする文は消す。よく使われるパスワードだった時の文と、貼り付けできる事も確かめて。', [['NIST SP 800-63B-4', 'https://pages.nist.gov/800-63-4/sp800-63b.html']]),
]);

/* ================= 空・読み込み・完了 ================= */
const GOODS = ['えんぴつ 10本', '消しゴム', 'ノート A5', 'ノート B5', '万年筆', '万年筆のインク 青', '付せん', '封筒 長形3号', '便せん', 'はさみ', 'のり', '定規 15cm'], NEAR = { 'ボールペン':'万年筆', 'ペン':'万年筆', '鉛筆':'えんぴつ', 'ポストイット':'付せん', '手帳':'ノート', '手紙':'便せん', 'ものさし':'定規', '糊':'のり', 'メモ':'付せん' };
NX.add('states', { before:'状態ごとの用語', title:'見つからない時と、待つ時のことば', layout:'cards lg', items:[
  { name:'0件の検索から、次の一歩を出す', en:'Zero results', h:490, replay:false, tags:['体験'],
    demo:W(`<div class="kt-row"><span class="sg"></span></div><label class="kt-lbl">文具をさがす<input class="kt-in tx" type="text" autocomplete="off" value="ボールペン" style="margin-top:4px"></label><div class="nx-ux-writing-p out" style="min-height:190px" role="status"></div>`),
    init:(root) => { let good = 0; const tx = $(root, '.tx'), norm = (s) => s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/\s/g, '');
      const run = () => { const q = tx.value.trim(), hit = q ? GOODS.filter((g) => norm(g).includes(norm(q))) : GOODS, out = $(root, '.out');
        if (hit.length){ out.innerHTML = `<p class="nx-ux-writing-c">${hit.length}件</p>${hit.slice(0, 5).map((g) => `<p style="padding:6px 0;border-top:1px solid var(--border)">${esc(g)}</p>`).join('')}`; return; }
        if (!good){ out.innerHTML = '<p>検索結果が0件です。条件を変えて再度検索してください。</p>'; return; }
        const k = Object.keys(NEAR).find((x) => norm(q).includes(norm(x)) || norm(x).includes(norm(q))), near = k ? NEAR[k] : '';
        out.innerHTML = `<h5>「${esc(q)}」は見つかりませんでした</h5><p>${near ? 'お店では、別の名前で置いている物があります。' : 'つづりを確かめるか、短い言葉でさがしてみてください。'}</p><div class="bt">${near ? `<button type="button" class="kt-btn pri" data-q="${near}">「${near}」を見る（${GOODS.filter((g) => g.includes(near)).length}件）</button>` : ''}<button type="button" class="kt-btn" data-q="">全部の商品を見る</button></div>`;
        $$(out, '[data-q]').forEach((b) => { b.onclick = () => { tx.value = b.dataset.q; run(); tx.focus(); }; }); };
      tx.oninput = run; $(root, '.sg').append(seg(['0件とだけ書く', '次の一歩を出す'], (i) => { good = i; run(); }, 0).el); },
    desc:'0件の画面は行き止まりになりやすい所です。<b>さがした言葉をそのまま見せ</b>、つづりの確認、近い言葉、条件をゆるめる、全部を見る、のうち2つほどを出します。「鉛筆」「手帳」「ものさし」でも試せます。0件だった言葉の記録は、商品名の見直しにも使えます。',
    prompt:'検索が0件の時の画面を作って。見出しは「『〇〇』は見つかりませんでした」。ひらがな・カタカナ・全角半角のちがいは先に同じ物として扱う。言いかえの表を見て、あれば「△△を見る（3件）」のボタンを出す。しぼりこみ中なら、「色：青」を外すと何件になるかも書いて。' },
  { name:'残り時間の、言い方を変える', en:'Remaining time wording', h:440, replay:false, tags:['体験', '計算'],
    demo:W(`<label class="kt-lbl">本当の残り時間<input class="r" type="range" min="1" max="24" value="17" style="width:100%;height:44px;margin:0;accent-color:var(--accent)"></label><div class="nx-ux-writing-p"><span class="nx-ux-writing-c">計算どおり</span><p class="a" style="font:700 17px/1.5 var(--mono)"></p><hr><span class="nx-ux-writing-c">人に伝える</span><p class="b" role="status" style="font-size:clamp(22px,6vw,32px);font-weight:900;line-height:1.35;letter-spacing:-.02em"></p></div><div class="kt-verdict note"></div>`),
    init:(root) => { const S = [2, 5, 8, 12, 20, 28, 40, 55, 70, 90, 110, 140, 167, 200, 260, 340, 430, 560, 700, 900, 1300, 2000, 2700, 4200], r = $(root, '.r');
      const run = () => { const s = S[+r.value - 1], m = s / 60; $(root, '.a').textContent = `残り ${m >= 1 ? Math.floor(m) + '分' : ''}${s % 60}秒（${s}秒）`;
        const t = s < 10 ? 'まもなく終わります' : s < 60 ? `あと${Math.ceil(s / 10) * 10}秒ほど` : m < 10 ? `あと${Math.ceil(m)}分ほど` : m < 50 ? `あと${Math.ceil(m / 5) * 5}分ほど。画面を閉じても続きます` : '1時間以上かかります。終わったらメールで知らせます'; $(root, '.b').textContent = t;
        verdict($(root, '.note'), '', s < 10 ? '10秒より短いなら、数字を出さない方が落ち着きます。' : m < 10 ? '<b>少し長めに丸めます</b>。早く終わる分には、だれも困りません。' : '長い時は、待たせずに<b>ほかの事をしてよい</b>と伝えます。'); }; r.oninput = run; run(); },
    desc:'「残り2分47秒」が3分10秒に増えると、人はがっかりします。<b>長めに丸めて「ほど」を付け</b>、短い時は数字を出さず、10分をこえるなら離れてよい事を伝えます。数字が読めない処理では、「3件目／8件」のように進み具合を見せます。',
    prompt:'残り秒数を、人に伝える文に変える関数を作って。10秒未満は「まもなく終わります」、1分未満は10秒きざみ、10分未満は1分きざみで切り上げ、それ以上は5分きざみで「画面を閉じても続きます」を付ける。表示が増える方向に変わる時は、5秒たつまで書きかえない。例を10個、表で見せて。' },
] });
NX.into('states', '状態ごとの用語', [
  T('電波が無い時の、3つの文', 'Offline copy', '<b>①今どうなっているか、②書いた物は無事か、③次に何が起きるか</b>の順に書きます。「電波がありません。下書きは、この端末に残っています。つながったら自動で送ります」。ブラウザの <code>navigator.onLine</code> は、つながっているように見えて通じない時もあるので、送れたかどうかで文を決めます。', 'オフラインの時の文を3つ作って。①入力中に切れた、②送信を押したが送れず端末にためた、③つながって送り終えた。どれも30字前後で、書いた物が無事かを必ず入れる。③は3秒で消す。navigator.onLine だけで決めず、送信が成功したかどうかで切りかえて。', [['MDN navigator.onLine', 'https://developer.mozilla.org/ja/docs/Web/API/Navigator/onLine']]),
  T('自動保存の、ひとこと', 'Autosave status', '「保存」ボタンの無い画面では、<b>いつの分まで残っているか</b>が不安の元です。「保存しています」「14:32 に保存しました」「まだ保存できていません」の3つを、いつも同じ場所に小さく出します。「自動保存は有効です」では、今の分が残ったのか分かりません。', '自動保存の状態の表示を作って。「保存しています」「14:32 に保存しました」「まだ保存できていません。もう一度ためす」の3つ。題名の横に置き、色だけでなく文で分かるようにする。失敗の時だけ、画面を閉じる前に知らせて。'),
]);

/* ================= 日本語の表記 ================= */
const WORDS = [['以上', (n) => n >= 10, '10を含む'], ['以下', (n) => n <= 10, '10を含む'], ['未満', (n) => n < 10, '10を含まない'], ['超', (n) => n > 10, '10を含まない']];
const LIMIT = [['12月31日まで', 0, '31日の夜12時まで、と読む人が多い一方、「31日の仕事が終わる時間まで」と読む人もいます。', 'warn'], ['12月31日中', 0, '31日の終わりまでです。ただ、受付の時間がある仕事では、やはり迷います。', 'warn'], ['12月31日 0:00まで', -1, '31日が<b>始まった瞬間</b>に終わります。31日の夜までと読まれ、1日のずれが起きます。', 'bad'], ['12月31日（木）23:59まで', 0, '日付・曜日・時刻がそろい、読み方は1つです。', 'ok']];
NX.add('japanese', { before:'表記ルールの例', title:'数と締め切りの、読みちがいを防ぐ', layout:'cards lg', items:[
  { name:'以上・以下・未満・超を、数でたしかめる', en:'Boundary words', h:420, replay:false, tags:['体験', '判定'],
    demo:W(`<style>
.nx-ux-writing-bw{ display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); } .nx-ux-writing-bw div{ padding:4px 0 4px 12px; border-inline-start:1px solid var(--border); } .nx-ux-writing-bw div:first-child{ border:0; padding-inline-start:0; }
.nx-ux-writing-bw b{ display:block; font-size:clamp(17px, 5vw, 24px); font-weight:900; line-height:1.4; } .nx-ux-writing-bw div:not(.on) b{ color:var(--muted); font-weight:500; text-decoration:line-through; text-decoration-thickness:1px; }
</style><div class="nx-ux-writing-p"><span class="nx-ux-writing-c">注文の数</span><br><span class="nx-ux-writing-n n" style="font-size:72px"></span><input class="r" type="range" min="7" max="13" value="10" aria-label="注文の数" style="width:100%;height:44px;margin:4px 0 10px;accent-color:var(--accent)"><div class="nx-ux-writing-bw bw"></div></div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { const r = $(root, '.r'), run = () => { const n = +r.value; $(root, '.n').innerHTML = `${n}<small>個</small>`; $(root, '.bw').innerHTML = WORDS.map(([w, f, t]) => `<div class="${f(n) ? 'on' : ''}"><b>10個${w}</b><span class="nx-ux-writing-c">${f(n) ? '入る' : '入らない'}<br>${t}</span></div>`).join(''); verdict($(root, '.note'), n === 10 ? 'warn' : '', n === 10 ? 'ちょうど<b>10個</b>の時に、答えが分かれます。料金や割引の境目は、ここで食いちがいます。' : `${n}個に当てはまるのは「${WORDS.filter((w) => w[1](n)).map((w) => '10個' + w[0]).join('」「')}」です。`); }; r.oninput = run; run(); },
    desc:'「以上・以下」は境目の数を<b>含み</b>、「未満・超」は<b>含みません</b>。送料無料や年れいの条件では、ちょうどの時の答えを文に足すと安心です。「10個以上（10個を含みます）」と書くか、「1〜9個／10個から」のように、数の表で見せます。',
    prompt:'料金表と条件文の、以上・以下・未満・超・「から」・「まで」を全部さがして。それぞれ、境目の数がどちらに入るかを書き出し、プログラムの >= や > と合っているか確かめて。食いちがいは直し、画面の文は「10個以上（10個を含みます）」の形にそろえて。' },
  { name:'「31日まで」は、いつまで？', en:'Deadline wording', h:460, replay:false, tags:['体験', '判定'],
    demo:W(`<style>
.nx-ux-writing-dl{ position:relative; height:76px; margin:4px 6px 0; } .nx-ux-writing-dl::before{ content:""; position:absolute; left:0; right:0; top:26px; border-top:1px solid var(--border-strong); }
.nx-ux-writing-dl i{ position:absolute; top:18px; height:17px; border-inline-start:1px solid var(--border-strong); } .nx-ux-writing-dl span{ position:absolute; top:42px; font-size:12.5px; line-height:1.4; transform:translateX(-50%); white-space:nowrap; color:var(--muted); }
.nx-ux-writing-dl u{ position:absolute; left:0; top:24px; height:5px; background:var(--accent); text-decoration:none; transition:width .35s cubic-bezier(.2,.7,.1,1); } @media (prefers-reduced-motion:reduce){ .nx-ux-writing-dl u{ transition:none; } }
</style><div class="kt-row"><span class="sg"></span></div><div class="nx-ux-writing-p"><p class="ph" style="font-size:clamp(22px,6.4vw,34px);font-weight:900;line-height:1.35;letter-spacing:-.02em"></p><div class="nx-ux-writing-dl"><u></u><i style="left:20%"></i><i style="left:60%"></i><i style="left:100%"></i><span style="left:40%">12月31日</span><span style="left:9%">30日</span><span style="left:80%">1月1日</span></div></div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { $(root, '.sg').append(seg(LIMIT.map((x) => x[0]), (i) => { const [t, k, w, c] = LIMIT[i]; $(root, '.ph').textContent = t; $(root, 'u').style.width = k ? '20%' : '60%'; verdict($(root, '.note'), c, w); }, 0).el); },
    desc:'締め切りは、<b>日付・曜日・時刻</b>の3つで書きます。「24:00」と「0:00」は1日ずれて読まれやすいので、「23:59まで」が無難です。海外の人も使うなら「日本時間」と足します。「本日中」「来週の月曜」は、後から読むと、いつの話か分からなくなります。',
    prompt:'締め切りと期間の文を全部さがして、「12月31日（木）23:59まで」の形にそろえて。0:00・24:00・本日中・来週・月末・「〇日以内」は、実際の日時を計算して書きかえる。サーバーの判定の時刻とも同じか確かめ、海外からも使う画面には「日本時間」を付けて。' },
] });

/* ================= AI ================= */
const AIS = { 'おすすめの本':['この3冊が合いそうです。', 0, '中身や在庫は、変わっていることがあります。', '本のページを見る'], '薬ののみ合わせ':['いっしょにのんでも、問題は少ないとされています。', 2, '体に関わる答えです。のむ前に、薬剤師に確かめてください。', '薬局の相談先を見る'], '契約書の要約':['解約は、1か月前までに書面で知らせる必要があります。', 1, '要約では、条件が抜けることがあります。', '元の第8条を開く'] };
NX.add('ai', { before:'AIと多言語の用語', title:'AIの答えに、そえることば', layout:'cards lg', items:[
  { name:'AIの注意書きを、答えのそばに置く', en:'AI disclaimer placement', h:500, replay:false, tags:['体験', 'AI'],
    demo:W(`<div class="kt-row"><span class="s1"></span></div><div class="kt-row"><span class="s2"></span></div><div class="nx-ux-writing-p out" style="min-height:200px;display:flex;flex-direction:column"></div><div class="kt-verdict note" role="status"></div>`),
    init:(root) => { const K = Object.keys(AIS); let k = K[1], m = 0, ready = 0; const run = () => { if (!ready) return; const [a, risk, warn, act] = AIS[k];
        $(root, '.out').innerHTML = `<p class="nx-ux-writing-c">質問：${k}</p><h5 style="margin-top:6px">${a}</h5>${m ? `<p style="margin-top:6px;padding-inline-start:12px;border-inline-start:2px solid var(--${risk === 2 ? 'bad' : 'accent'})">${warn}</p><div class="bt"><button type="button" class="kt-btn">${act}</button></div>` : '<p class="nx-ux-writing-c" style="margin-top:auto;padding-top:60px">AIは間違えることがあります。</p>'}`;
        verdict($(root, '.note'), m ? 'ok' : risk ? 'bad' : 'warn', m ? '<b>この答えの、どこに気をつけるか</b>と、確かめる行き先がそろいました。' : risk === 2 ? '体に関わる答えなのに、注意はいつも同じ1行だけ。<b>読まれずに信じられます</b>。' : 'どの答えにも同じ1行。すぐに見慣れて、目に入らなくなります。'); };
      $(root, '.s1').append(seg(K, (i) => { k = K[i]; run(); }, 1).el); $(root, '.s2').append(seg(['画面の下に、いつもの1行', '答えのそばに、行き先つき'], (i) => { m = i; run(); }, 0).el); ready = 1; run(); },
    desc:'「AIは間違えることがあります」だけでは、<b>どこを、どう確かめればよいか</b>が分かりません。答えの種類ごとに注意を変え、元の資料や相談先へのボタンを隣に置きます。健康・お金・法律の答えは、注意を先に、強く書きます。',
    prompt:'AIの答えにそえる注意書きを、答えの種類ごとに作って。買い物・文章の要約・健康・お金・法律の5つ。どれも、①この答えで間違いやすい所、②確かめる行き先のボタン、の2つを40字以内で。健康とお金は答えの上に、ほかは答えの下に置く。「AIは間違えることがあります」だけの文は使わないで。' },
] });
NX.into('ai', 'AIと多言語の用語', [
  T('「分かりません」の書き方', 'AI refusal & unknown copy', 'AIが答えられない時の文です。<b>①何が分からなかったか、②分かっている所まで、③次にできる事</b>を書きます。「お答えできません」で切ると、使う人は言い方を変えて何度も試すことになります。あやまる言葉は1回だけにします。', 'AIが答えられない時の文を3通り作って。①資料に書いていない、②質問があいまい、③決まりで答えられない。どれも「分からなかった事」「分かる所まで」「次にできる事」の順で3文まで。③では、人に相談できる窓口を必ず出す。同じ文をくり返さないよう、言い方を2つずつ用意して。'),
  T('元の資料を、文の横に付ける', 'Citation copy', 'まとめの最後に「参考：5件」と並べるより、<b>その文のすぐ後ろ</b>に元のページを付けます。リンクの文字は番号だけにせず、「利用規約 第8条（2026年4月版）」のように、名前と時点を書きます。元の資料と答えが合っているかは、AIでなく、開いて確かめます。', 'AIの答えに出典を付ける形を作って。文ごとに、元の資料の名前・見出し・日付を短い札で付け、押すと元の文の場所が開く。資料に無い内容は「資料には書かれていません」と別の行に分ける。札は12px以上、押す所は44px以上にして。'),
]);
})();
