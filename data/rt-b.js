/* リアルタイム通信辞典 — B: 同時編集 / プレゼンス / 動かす場所と規模 / AI に頼む */
(function(){
const { $, $$, esc, seg } = KIT;
const { S, C, T, verdict, sorter, checklist, fmt } = RTX;

/* ================= 6. 同時編集 ================= */
const BASE = ['パン', '牛乳', 'バター'];
const OPS = { a:{ add:['卵'], del:['バター'] }, b:{ add:['りんご'], del:['パン'] } };
TABS.push({ id:'sync', label:'同時編集', icon:'✎',
  intro:'2人が同じ物を同時に、あるいは電波のない場所で変えたら、<b>どちらの変更を残すか</b>を決めなければなりません。何も考えないと、<b>あとから保存した人の内容で、前の人の変更が消えます</b>。',
  sections:[
    C('触って理解する', [
      { name:'2人の変更を合わせる', en:'Merging edits', h:430, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="rt-who"><div><b>最初の買い物リスト</b><span>' + BASE.join('・') + '</span></div><div><b>Aさん（電車の中）</b><span>＋卵　−バター</span></div><div><b>Bさん（家）</b><span>＋りんご　−パン</span></div></div><div class="kt-row"><b class="rt-k">合わせ方</b><span class="s1"></span></div><div class="rt-list ls kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const run = (m) => { const out = m === 2 ? RTC.mergeSet(BASE, OPS.a, OPS.b) : RTC.mergeLWW(BASE, OPS.a, OPS.b, m === 0 ? 'a' : 'b'), lost = RTC.lost(BASE, OPS.a, OPS.b, out);
            $(el, '.ls').innerHTML = out.map(x => lost.revived.includes(x) ? `<span class="rev">${x}（消したのに残った）</span>` : `<span>${x}</span>`).join('') + lost.missing.map(x => `<span class="miss">${x}（足したのに消えた）</span>`).join('');
            verdict($(el, '.res'), lost.missing.length || lost.revived.length ? 'bad' : 'ok', lost.missing.length || lost.revived.length ? `リスト<b>まるごと</b>を「あとの人の勝ち」で上書きしたので、${m === 0 ? 'B' : 'A'}さんの変更が消えました。` : '✓ 「何を足したか・何を消したか」の<b>操作</b>を合わせたので、2人の変更がどちらも残りました。CRDT の考え方です。'); };
          $(el, '.s1').replaceWith(seg(['あとの人の勝ち（Aがあと）', 'あとの人の勝ち（Bがあと）', '操作を合わせる（CRDT）'], run, 0).el); },
        desc:'一番かんたんなのは<b>あとの人の勝ち（Last Write Wins）</b>ですが、まるごと上書きすると前の人の変更が消えます。<b>「何を足したか・消したか」を記録して合わせる</b>と、どちらも残せます。これを、どの順に届いても同じ結果になるよう作った物が <b>CRDT</b> です。文章の同時編集なら、自分で作らず Yjs などを使います。',
        prompt:'複数の人が同時に編集できるメモアプリを作りたい。Yjs を使って、文章の同時編集・電波がないときの編集・つなぎ直したときの合わせ込みができるようにして。サーバーと保存の仕組みも提案して。' },
    ], null, true),
    S('合わせ方の言葉', [
      T('あとの人の勝ち', 'Last write wins', '最後に保存した内容を採る。設定の項目など、1つの値を丸ごと決める物には十分です。リストや文章に使うと、ほかの人の変更が消えます。'),
      T('楽観的な更新', 'Optimistic update', '送ったら返事を待たずに画面を変え、失敗したら元に戻す方法。速く感じますが、「戻した」ことを利用者に伝えます。'),
      T('版の番号で確かめる', 'Version check', '保存のときに「この版を元に変えた」と送り、サーバーの版が進んでいたら断る方法。断られたら最新を読み直してもらいます。'),
      T('CRDT', 'CRDT', 'どの順で届いても、全員が同じ結果になるように作ったデータの形。電波がない間の編集も、あとで合わせられます。Yjs が代表的な実装です。', null, ['最重要']),
      T('OT', 'Operational transformation', '届いた操作を、ほかの人の操作に合わせて書き換える方法。Google ドキュメントなどで使われてきました。サーバーが順番を決めます。'),
      T('ローカルファースト', 'Local-first', '手元に全部のデータを持ち、ネットがなくても使え、つながったら合わせる、という作り方。Automerge などがこの考えの道具です。'),
    ]),
  ]});

/* ================= 7. プレゼンス ================= */
TABS.push({ id:'presence', label:'プレゼンス', icon:'●',
  intro:'「今オンライン」「入力中…」「ほかの人のカーソル」。<b>誰が今いるか</b>を見せることを<b>プレゼンス</b>と呼びます。人は黙って去るので、<b>合図が途切れたら去ったとみなす</b>のが基本です。',
  sections:[
    C('触って理解する', [
      { name:'合図が途切れたら？', en:'Heartbeat timeout', h:285, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="rt-ctl"><b>最後の合図から</b><input type="range" class="sn" min="0" max="120" step="5" value="10" aria-label="最後の合図からの秒数"><em></em></div><div class="rt-pr pr kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const run = () => { const s = +$(el, '.sn').value, st = RTC.presence(s, 15), L = { online:['オンライン', '🟢'], away:['離れているかも', '🟡'], offline:['オフライン', '⚪'] };
            $(el, '.sn').nextElementSibling.textContent = s + ' 秒';
            $(el, '.pr').innerHTML = `<div class="${st}"><span>${L[st][1]}</span><b>山田さん</b><small>${L[st][0]}</small></div><p>合図は <b>15 秒</b>ごと。22 秒までは「オンライン」、60 秒までは「離れているかも」。</p>`;
            verdict($(el, '.res'), st === 'online' ? 'ok' : 'warn', st === 'online' ? '✓ 合図が届いているので、いると表示します。' : st === 'away' ? '合図が1〜2回届いていません。電波が悪いだけかもしれないので、すぐには消しません。' : '合図が何回も届かないので、去ったとみなして表示を消します。'); };
          $(el, '.sn').oninput = run; run(); },
        desc:'タブを閉じた・電池が切れた・電車がトンネルに入った。人は「さようなら」を言わずに消えます。<b>決まった間隔で合図（ハートビート）</b>を送り、<b>何回か途切れたら</b>いないとみなします。1回の途切れで消すと、表示がちらつきます。',
        prompt:null },
      { name:'カーソルを送りすぎない', en:'Fan-out', h:265, tags:['体験'],
        demo:'<div class="kt"><div class="rt-ctl"><b>同じ部屋の人数</b><input type="range" class="us" min="2" max="50" step="1" value="10" aria-label="同じ部屋の人数"><em></em><b>1秒に送る回数</b><input type="range" class="hz" min="1" max="60" step="1" value="60" aria-label="1秒に送る回数"><em></em></div><div class="rt-big bg kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const run = () => { const u = +$(el, '.us').value, hz = +$(el, '.hz').value, f = RTC.fanout(u, hz);
            $(el, '.us').nextElementSibling.textContent = u + ' 人'; $(el, '.hz').nextElementSibling.textContent = hz + ' 回';
            $(el, '.bg').innerHTML = `<div><small>サーバーが配る数（1秒）</small><b>${fmt(f.outMsg)}</b></div><div><small>1時間</small><b>${fmt(f.perHour)}</b></div>`;
            verdict($(el, '.res'), hz > 20 ? 'bad' : f.outMsg > 2000 ? 'warn' : 'ok', hz > 20 ? `マウスが動くたび（1秒に ${hz} 回）送ると、人数の2乗で増えます。<b>1秒に 10〜20 回</b>にまとめ、受け取った側でなめらかにつなぎます。` : f.outMsg > 2000 ? '人数が多いので、まだ多めです。従量課金のサービスなら料金を確かめます。' : '✓ この程度なら、ほとんどのサービスで問題ありません。'); };
          $$(el, 'input').forEach(x => x.oninput = run); run(); },
        desc:'1人が送った物は、<b>ほかの全員</b>に配られます。人数が倍になると、配る数は<b>約4倍</b>。カーソルや入力中の表示は、<b>回数を間引いて（スロットル）</b>送り、受け取った側でなめらかに動かします。',
        prompt:'ほかの人のカーソルを表示する機能で、送る回数を1秒に15回までに間引き、受け取った側では位置をなめらかに動かすようにして。人が去ったら5秒でカーソルを消して。' },
    ], null, true),
    S('プレゼンスの要点', [
      T('入力中…の表示', 'Typing indicator', '文字を打ったら「入力中」を送り、数秒何も打たなければ自動で消します。送信したら、すぐ消します。'),
      T('既読', 'Read receipts', '「どこまで読んだか」の番号を送ります。全部のメッセージに1つずつ印を付けるより、軽くて正確です。'),
      T('見せたくない人もいる', 'Privacy', 'オンラインかどうかや既読は、人によっては知られたくない情報です。表示を切れる設定を用意します。'),
      T('Supabase の Presence', 'Supabase Presence', 'Supabase Realtime には、部屋に誰がいるかを同期する Presence の機能があります。自分で合図の仕組みを作らずに済みます。'),
    ]),
  ]});

/* ================= 8. 動かす場所と規模 ================= */
const RUNQ = [
  ['Vercel や Netlify の関数で、WebSocket のサーバーを作りたい', 1, 'Vercel は 2026年から関数で WebSocket を受けられるようになりました（公開ベータ）。ほかのサービスでは、つなぎっぱなしができない物が多いので、確かめてから選びます。'],
  ['チャットのサーバーを2台に増やしたら、別の台につないだ人にメッセージが届かない', 2, '台の間でメッセージを配る仕組み（Redis の Pub/Sub など）か、配る部分をサービスに任せます。'],
  ['初めてのチャット機能を、なるべく早く安全に作りたい', 0, 'Supabase Realtime・Firebase・Ably などのサービスなら、つなぎっぱなし・規模・合図を任せられます。'],
];
const CK = [['wss://（暗号化）でつないでいる', true], ['つなぐときにログインを確かめている', true], ['届いたメッセージの中身と権限を、サーバーで毎回確かめている', true], ['切れたら、ゆらぎ付きでつなぎ直す', true], ['つなぎ直したら、取りこぼしを取り戻す', false], ['1人が送れる回数と大きさに上限がある', false], ['つないでいる人数と、料金の上限を見ている', false]];
TABS.push({ id:'run', label:'動かす場所と規模', icon:'☁',
  intro:'つなぎっぱなしの通信は、<b>置き場所を選びます</b>。リクエストごとに起きて終わるサーバーレスの関数は、もともと苦手です。また<b>サーバーを2台にした瞬間</b>、台をまたいで配る仕組みが要ります。',
  sections:[
    C('触って理解する', [
      { name:'どうする？', en:'Where to run', h:330, tags:['クイズ'],
        demo:'<div class="kt"><div class="rt-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, RUNQ, ['サービスに任せる', '置き場所を確かめる', '台の間で配る']),
        desc:'初めてなら、<b>リアルタイムのサービスに任せる</b>のが近道です。自分で持つなら、つなぎっぱなしができる場所（ふつうのサーバー・コンテナ・Cloudflare の Durable Objects・WebSocket に対応した関数）を選びます。',
        prompt:null },
      { name:'公開する前の点検', en:'Launch checklist', h:330, tags:['体験','注意'],
        demo:'<div class="kt"><div class="rt-chk col ck kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => checklist(el, CK, [(t, n) => `<b>まだ公開しない</b>：「${esc(t)}」${n > 1 ? `ほか ${n - 1} 件` : ''}。`, '大事な点は済みました。残りも、人が増える前に。', '✓ 公開してよい状態です。']),
        desc:'リアルタイムの機能は、<b>誰でもつないで、好きなだけ送れる窓</b>でもあります。ログイン・権限・回数の上限がないと、いたずらや料金の暴走が起きます。',
        prompt:'このチャットの WebSocket サーバー（コードを貼る）を、公開前に点検して。ログインの確かめ・部屋ごとの権限・送る回数と大きさの上限・つなぎ直しの扱いが足りているかを、直し方と一緒に挙げて。' },
    ], null, true),
    { title:'リアルタイムを任せられるサービス（例）', note:'料金と無料の枠は変わります。つなぐ人数・メッセージ数・データ量のどれで数えるかを確かめます。',
      table:{ head:['サービス', '得意なこと', 'ひとこと'], rows:[
        ['Supabase Realtime', 'Broadcast・Presence・データベースの変更', 'Postgres の変更をそのまま画面に届けられる'],
        ['Firebase（Firestore・Realtime Database）', 'データの同期', 'データを変えると、見ている全員の画面が変わる'],
        ['Ably・Pusher', '配信（Pub/Sub）', 'つなぎっぱなしと規模を丸ごと任せる'],
        ['Cloudflare Durable Objects', '部屋ごとの状態と WebSocket', '使わない間は眠らせて（ハイバネーション）費用を下げられる'],
        ['Vercel Functions', 'WebSocket（公開ベータ）', '2026年から関数で WebSocket を受けられる'],
        ['LiveKit など', 'WebRTC の映像・音声', '3人以上の通話や配信の中継（SFU）'],
      ]}},
    S('規模の言葉', [
      T('Pub/Sub', 'Publish / Subscribe', '送る人は「話題」に送り、受け取る人は話題を選んで受け取る形。台が増えても、Redis などを通して全部の台に配れます。'),
      T('スティッキーセッション', 'Sticky sessions', '同じ人を、いつも同じ台につなぐ設定。Socket.IO を複数台で動かすときなどに要ります。'),
      T('つなぐ人数の上限', 'Connection limits', '1台が持てるつなぎっぱなしの数には限りがあり、サービスのプランにも上限があります。上限に来たときの表示も用意します。'),
      T('料金の暴走', 'Runaway costs', 'メッセージ数で払うサービスでは、送りすぎのバグが料金に直結します。使用量の通知と上限を設定します（<a href="deploy.html">公開・デプロイ辞典</a>）。', null, ['注意']),
    ]),
  ]});

/* ================= 9. AI に頼む ================= */
const ERRS = [
  ['<code>WebSocket connection to \'ws://…\' failed</code>（HTTPS のページで）', '暗号化していない ws:// は、HTTPS のページからは使えません。<code>wss://</code> にします。'],
  ['つないだ直後に 1006 で切れる', 'サーバーの前の中継（プロキシ・ロードバランサー）が Upgrade を通していない／サーバーが落ちている。中継の WebSocket の設定を確かめます。'],
  ['しばらく何もしないと切れる', '途中の機器が、何も流れない通信を切っています。数十秒ごとに合図（ping）を送ります。'],
  ['SSE が少しずつ届かず、最後にまとめて届く', '途中の中継や圧縮が返事をためこんでいます。ためこみと圧縮を切ります。'],
  ['同じメッセージが2回表示される', 'つなぎ直したときに、前の受け取り（リスナー）を外していない／取り戻しで重なった。メッセージの番号で重なりを捨てます。'],
  ['ビデオ通話が、ある人とだけつながらない', '厳しい NAT や UDP の禁止。TURN サーバーを用意します。'],
];
const AIQ = [
  ['AI が、つなぎ直しの処理なしで WebSocket のチャットを書いた', 1, 'つなぎ直しは必ず要ります。ゆらぎ付きのバックオフで頼みます。'],
  ['AI が「メッセージの送り主は、ブラウザから届いた userId を使います」と書いた', 1, 'ブラウザから来た値は偽れます。送り主は、サーバーがログインの情報から決めます。'],
  ['AI に、使うホスティングの名前を伝えてから WebSocket のサーバーを頼んだ', 0, '置き場所によって、つなぎっぱなしができるかが変わるので、最初に伝えるのが正解です。'],
  ['AI が、カーソルの位置をマウスが動くたびに全員へ送るコードを書いた', 1, '回数を間引きます。人数の2乗で増えます。'],
];
TABS.push({ id:'ai', label:'AI に頼む', icon:'🤖',
  intro:'リアルタイムの機能は、<b>うまくいっている間は AI のコードでも動きます</b>。問題が出るのは、<b>切れたとき・人が増えたとき・いたずらされたとき</b>です。最初からその3つを頼むと、作り直しが減ります。',
  sections:[
    C('触って理解する', [
      { name:'その答え、そのまま使う？', en:'Check AI answers', h:330, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="rt-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, AIQ, ['そのまま進める', '直してもらう']),
        desc:'AI は「つながっている間」の動きは上手に書きますが、<b>つなぎ直し・取りこぼし・権限・回数の上限</b>を省きがちです。頼むときに、この4つを最初から書きます。',
        prompt:'リアルタイムのチャットを作って。ホスティングは（名前）。次の4つを必ず入れて：①切れたらゆらぎ付きの指数バックオフでつなぎ直す ②つなぎ直したら取りこぼしを番号で取り戻す ③送り主と部屋の権限はサーバーで決める ④1人が送れる回数と大きさに上限を付ける。' },
    ], null, true),
    { title:'よくあるつまずき', note:'ブラウザの開発者ツールの「ネットワーク」で、WebSocket は「WS」、SSE は「EventStream」の欄から、流れたメッセージを見られます。',
      table:{ head:['出たこと', 'よくある原因と直し方'], rows:ERRS }},
    S('頼み方', [
      T('置き場所と人数を最初に伝える', 'Give constraints', '「Vercel で動かす」「同時に最大 100 人」のように伝えると、つなぎっぱなしができるか・サービスを使うべきかから考えてくれます。', 'リアルタイムの通知を付けたい。ホスティングは（名前）、同時に見ている人は最大（人数）。ポーリング・SSE・WebSocket・外部サービスから、費用と手間で選んで。', ['最重要']),
      T('切れる場面を試す', 'Test disconnects', '開発者ツールで「オフライン」にしたり、サーバーを止めて動かしたりして、つなぎ直しと取り戻しが動くかを確かめます。'),
      T('2つのブラウザで試す', 'Two windows', '同時編集やプレゼンスは、ふつうのウィンドウとシークレットウィンドウで別の人としてログインして試します。'),
      T('ほかの辞典', 'Related', 'つなぎ先のサーバーやデータは <a href="database.html">データベース辞典</a>、AI の返事を流すのは <a href="ai-integration.html">AI組み込み辞典</a>、ログインや権限は <a href="security.html">セキュリティ辞典</a>。'),
    ]),
  ]});

VD.annotate(TABS, {
  '2人の変更を合わせる': { source:[['Yjs ドキュメント', 'https://docs.yjs.dev/']], checked:'2026年12月15日' },
  'ローカルファースト': { source:[['Automerge', 'https://automerge.org/']], checked:'2026年12月15日' },
  'Supabase の Presence': { source:[['Supabase Realtime', 'https://supabase.com/docs/guides/realtime']], checked:'2026年12月15日' },
  'どうする？': { source:[['Vercel：Functions と WebSocket', 'https://vercel.com/kb/guide/do-vercel-serverless-functions-support-websocket-connections'], ['Cloudflare Durable Objects と WebSocket', 'https://developers.cloudflare.com/durable-objects/best-practices/websockets/']], checked:'2026年12月15日', verify:'Vercel の WebSocket は 2026年12月時点で公開ベータです。料金と上限は公式の案内で確かめてください。' },
});
})();
