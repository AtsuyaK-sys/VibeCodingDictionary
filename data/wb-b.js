/* Webのしくみ辞典 — B: キャッシュとCDN / 通信とCORS / ブラウザの中 / 調べ方 */
(function(){
const { $, $$, esc, seg, seq, tbl } = KIT;
const W = WBC;
const { S, C, T, verdict, opts, fall } = WBX;
const CK = (name, en, desc, tags) => ({ name, en, desc, tags, check:true });

/* ================= 6. キャッシュとCDN ================= */
const CC = [['max-age=60', '60秒はそのまま使う'], ['no-cache', '毎回たずねる（変わってなければ使う）'], ['no-store', '保存しない'], ['max-age=31536000, immutable', '1年間そのまま使う'], ['max-age=60, stale-while-revalidate=120', '60秒＋猶予120秒']];
const CITY = [['大阪', 400], ['シンガポール', 5300], ['サンフランシスコ', 8300], ['バージニア（米国東部）', 10900], ['ロンドン', 9600]];
TABS.push({ id:'cache', label:'キャッシュとCDN', icon:'📦',
  intro:'<b>キャッシュ</b>は「一度もらったものを覚えておいて使い回す」しくみ。速くなる代わりに、<b>古いものが出る</b>ことがあります。<b>CDN</b> は、世界中の近い場所に写しを置くしくみです。「更新したのに変わらない」は、ほとんどがこの2つの話です。',
  sections:[
    C('触って理解する', [
      { name:'いつ、サーバーに聞きに行く？', en:'Cache-Control simulator', h:430, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="wb-ctl"><b>Cache-Control</b><select class="c" aria-label="Cache-Control"></select><b>前回から</b><input type="range" class="t" min="0" max="300" step="10" value="30" aria-label="前回からの秒数"></div><div class="kt-row"><span class="wb-big tt"></span><span class="kt-lbl">（サーバーの中身は 100秒 のときに新しくなる）</span></div><div class="kt-flow ic"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { $(el, '.c').innerHTML = opts(CC.map(c => [c[0], c[0] + '　' + c[1]])); const draw = () => { const t = +$(el, '.t').value, r = W.cache($(el, '.c').value, t); $(el, '.tt').textContent = t + '秒'; const N = { none:'通信なし', small:'短い確認だけ', full:'ぜんぶ受け取る', back:'裏で受け取る' }; $(el, '.ic').innerHTML = `<div class="kt-box on">🌐<small>ブラウザ</small></div><span class="kt-arrow">${r.net === 'none' ? '✕' : '⇄'} ${N[r.net]}</span><div class="kt-box ${r.net === 'none' ? '' : 'on'}">🖥<small>サーバー</small></div><div class="kt-box ${r.old ? 'bad' : 'ok'}">${r.old ? '古い中身' : '新しい中身'}<small>が表示される</small></div>`; verdict($(el, '.nt'), r.old ? 'warn' : 'ok', (r.code ? `<b>${r.code}</b>　` : '') + r.why); }; $(el, '.c').onchange = draw; $(el, '.t').oninput = draw; draw(); },
        desc:'<code>no-cache</code> は「使わない」ではなく「<b>毎回たずねてから使う</b>」。使わせないのは <code>no-store</code> です。指定がないときは、ブラウザが自分の判断で少し覚えることがあります。',
        prompt:'このサイトのキャッシュ設定を見直して。①HTML は毎回確認（no-cache）、②名前に指紋（ハッシュ）が付いた CSS・JS・画像は1年（immutable）、③ログイン後のページと個人情報を含む API は no-store、になるように、【ホスティング名】の設定ファイルを書いて。' },
      { name:'名前を変えれば、古いものは出ない', en:'Fingerprinting', h:390, tags:['体験','定番'],
        demo:'<div class="kt"><div class="sg"></div><div class="kt-row"><button type="button" class="kt-btn pri sm up">CSS を直して公開する</button><span class="kt-lbl n"></span></div><pre class="wb-raw out"></pre><div class="kt-verdict nt"></div></div>',
        init:(el) => { let m = 0, v = 1; const H = ['', 'a1f3c9', '7be204', 'd09e51', '52c8fa']; const draw = () => { const f = m ? `style.${H[v]}.css` : 'style.css'; $(el, '.n').textContent = `第 ${v} 版を公開中`; $(el, '.out').innerHTML = `<i>HTML（毎回確認）</i>\n&lt;link rel="stylesheet" href="<b>${f}</b>"&gt;\n\n<i>利用者のブラウザが覚えているもの（1年）</i>\n${m ? Array.from({ length:v }, (_, i) => `style.${H[i + 1]}.css`).join('\n') : 'style.css（第1版の中身）'}`; verdict($(el, '.nt'), m || v === 1 ? 'ok' : 'bad', m ? (v === 1 ? '中身から作った指紋が名前に入っています。' : '名前が変わったので、<b>必ず新しいものを取りに行きます</b>。覚えたものは古い名前のまま残るだけ。') : v === 1 ? '第1版を表示しています。' : '名前が同じなので、ブラウザは<b>第1版を使い続けます</b>。利用者には直ったように見えません。'); $(el, '.up').disabled = v >= 4; };
          $(el, '.up').onclick = () => { v = Math.min(4, v + 1); draw(); }; $(el, '.sg').append(seg(['style.css のまま', '名前に指紋を付ける'], (i) => { m = i; v = 1; draw(); }, 0).el); },
        desc:'Vite や Next.js などのビルドは、自動で指紋を付けます。手で書くサイトなら <code>style.css?v=2</code> のように変える方法もあります。' },
      { name:'距離は縮められない', en:'Latency & distance', h:400, tags:['体験'],
        demo:'<div class="kt"><div class="wb-ctl"><b>東京からの相手</b><select class="c" aria-label="相手の場所"></select><b>往復の回数</b><input type="range" class="n" min="1" max="10" value="4" aria-label="往復の回数"></div><div class="wb-wf out"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { $(el, '.c').innerHTML = opts(CITY.map(c => c[0]), 'バージニア（米国東部）'); const draw = () => { const c = CITY.find(x => x[0] === $(el, '.c').value), n = +$(el, '.n').value, one = c[1] * 2 / 200; const tot = one * n; $(el, '.out').innerHTML = fall([{ n:'往復1回（最短）', s:0, ms:one, k:'tcp' }, { n:`往復${n}回`, s:0, ms:tot, k:'ttfb' }, { n:'近くのCDN（100km）', s:0, ms:1 * n, k:'dl' }], Math.max(tot, 1 * n)); $(el, '.nt').innerHTML = `約 ${c[1].toLocaleString()}km。光ファイバーの中の光は1秒に約20万km なので、<b>どんなに良い機械でも</b>1往復 ${Math.round(one)}ms より速くなりません（実際は回り道と機器でもっと長くなります）。`; }; $(el, '.c').onchange = draw; $(el, '.n').oninput = draw; draw(); },
        desc:'距離はおおよその直線距離です。<b>往復の回数を減らす</b>（まとめる・キャッシュする）か、<b>近くに置く</b>（CDN・地域の選択）かのどちらかです。',
        prompt:'利用者は日本が中心です。ホスティング・データベース・API の地域（リージョン）を確認して、離れている所がないか調べて。1ページで何往復しているかも数え、まとめられる通信を提案して。' },
    ], null, true),
    { title:'どれくらい覚えさせる？',
      table:{ head:['もの', 'おすすめの指定', '理由'], rows:[['HTML', '<code>no-cache</code>', '新しい CSS・JS の名前をすぐ知らせるため'], ['指紋つきの CSS・JS・画像', '<code>public, max-age=31536000, immutable</code>', '中身が変われば名前も変わる'], ['指紋のない画像', '<code>max-age=86400</code> など', '更新の待ち時間と速さの釣り合い'], ['公開の API（天気など）', '<code>max-age=60, stale-while-revalidate=300</code> など', '少し古くてもよい'], ['ログイン後のページ・個人の API', '<code>private, no-store</code>', 'ほかの人に見せないため'], ['エラーの返事', '短く、または <code>no-store</code>', '直ったのに失敗が残るのを防ぐ']] } },
    S('キャッシュの事故', [
      T('他人のページが見えた', 'Shared cache leak', 'ログイン後のページを CDN が覚えてしまい、<b>別の人に表示する</b>事故。個人の情報には <code>private, no-store</code>。CDN の設定も確認します。', 'ログイン後のページや API の返事が、CDN や共有キャッシュに保存されないかを点検して。Cache-Control、Set-Cookie との組み合わせ、CDN の設定を確認し、危ない所を直して。', ['最重要']),
      T('更新したのに変わらない', 'Stale content', '①強制再読み込み（<kbd>Ctrl</kbd>＋<kbd>Shift</kbd>＋<kbd>R</kbd>）→ ②シークレットウィンドウ → ③CDN のキャッシュを削除 → ④Service Worker を確認、の順に。', null, ['よくある失敗']),
      T('Service Worker が古いまま', 'Service worker', 'オフライン対応のしくみが、古いファイルを返し続けることがあります。DevTools の Application → Service Workers で確認・登録解除。', null, ['注意']),
      T('ETag', 'ETag', '中身の指紋。「この指紋と同じなら送らなくていい」と聞けるので、変わっていなければ <code>304</code> で済みます。'),
      T('Vary', 'Vary', '「言語や圧縮方式によって返事が違う」と知らせます。ないと、英語版が日本語の人に出ることがあります。'),
      T('CDN の削除（パージ）', 'Purge', '全部消すとサーバーに一気に負荷がかかります。変わった URL だけ消すのが基本です。'),
    ]),
  ]});

/* ================= 7. 通信とCORS ================= */
const ORG = [['https://example.com/a', 'https://example.com/b?x=1'], ['http://example.com', 'https://example.com'], ['https://app.example.com', 'https://api.example.com'], ['http://localhost:5173', 'http://localhost:3000'], ['https://a.github.io', 'https://b.github.io']];
const PUSH = { poll:['ポーリング', '「変わった？」と<b>何度も聞く</b>。簡単。むだな通信が多く、気づくのが遅れる。'], sse:['SSE', 'つなぎっぱなしで、<b>サーバーから一方通行</b>に流す。AIの返事が少しずつ出るのはこの形が多い。'], ws:['WebSocket', 'つなぎっぱなしで、<b>両方から</b>いつでも送れる。チャット・ゲーム・共同編集に。'] };
TABS.push({ id:'api', label:'通信とCORS', icon:'🔌',
  intro:'ページの JavaScript から、別のサーバーの API を呼ぶときの決まりです。ブラウザは、<b>よそのサイトの返事を勝手に読めない</b>ように守っています（同一オリジンポリシー）。許可を出すしくみが <b>CORS</b>。<b>許可を出すのはサーバー側</b>で、呼ぶ側だけでは直せません。',
  sections:[
    C('触って理解する', [
      { name:'同じオリジン？ 同じサイト？', en:'Origin vs site', h:420, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="sg"></div><div class="wb-ctl"><b>A</b><input type="text" class="a" aria-label="URL A" spellcheck="false"><b>B</b><input type="text" class="b" aria-label="URL B" spellcheck="false"></div><div class="wb-list out"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const draw = () => { let r; try{ r = W.compare($(el, '.a').value, $(el, '.b').value); }catch(e){ $(el, '.out').innerHTML = ''; verdict($(el, '.nt'), 'bad', '<code>https://</code> から始まる URL を2つ入れてください。'); return; } const row = (n, ok) => `<div class="${ok ? 'ok' : 'ng'}"><b>${ok ? '同じ' : '違う'}</b>　${n}</div>`; $(el, '.out').innerHTML = row('スキーム（http / https）', r.scheme) + row('ホスト名', r.host) + row('ポート番号', r.port); verdict($(el, '.nt'), r.origin ? 'ok' : r.site ? 'warn' : 'bad', `<b>${r.origin ? '同じオリジン' : '別のオリジン'}</b>（3つ全部が同じか）／<b>${r.site ? '同じサイト' : '別のサイト'}</b>（<code>${esc(r.sa)}</code> と <code>${esc(r.sb)}</code>）<br>${r.origin ? 'CORS の設定なしで、返事を読めます。' : 'JavaScript で返事を読むには、B のサーバーの <b>CORS の許可</b>が必要です。' + (r.site ? '<code>SameSite=Lax</code> の Cookie は、同じサイトなので送れます（fetch では credentials の指定も必要）。' : '<code>SameSite=Lax</code> の Cookie は送られません。')}`); };
          $$(el, 'input').forEach(i => i.oninput = draw); $(el, '.sg').append(seg(['同じ', 'http と https', 'サブドメイン', 'ポート違い', 'github.io'], (i) => { $(el, '.a').value = ORG[i][0]; $(el, '.b').value = ORG[i][1]; draw(); }, 2).el); },
        desc:'<b>オリジン</b>は CORS や保存場所の区切り、<b>サイト</b>は Cookie の <code>SameSite</code> の区切りです。<code>github.io</code> のように、下の名前ごとに持ち主が違う所は、別サイトとして扱われます（この見本は代表的な名前だけ判定します）。' },
      { name:'CORS：許可の出し方を試す', en:'CORS simulator', h:480, wide:true, tags:['体験','エラー頻出'],
        demo:'<div class="kt"><div class="kt-lbl">呼ぶ側（https://app.example.com のページ）</div><div class="wb-ctl two"><b>メソッド</b><select class="m" aria-label="メソッド"></select><b>送るもの</b><span class="wb-chk"><label><input type="checkbox" class="js">JSON</label><label><input type="checkbox" class="au">Authorization</label><label><input type="checkbox" class="cr">Cookie</label></span></div><div class="kt-lbl">API のサーバー（https://api.example.net）の返事</div><div class="wb-ctl two"><b>Allow-Origin</b><select class="o" aria-label="Allow-Origin"></select><b>Allow-Methods</b><select class="am" aria-label="Allow-Methods"></select><b>Allow-Headers</b><select class="ah" aria-label="Allow-Headers"></select><b>その他</b><span class="wb-chk"><label><input type="checkbox" class="ac">Allow-Credentials</label></span></div><div class="wb-list out kt-grow"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { $(el, '.m').innerHTML = opts(['GET', 'POST', 'PUT', 'DELETE']); $(el, '.o').innerHTML = opts([['', '（なし）'], ['*', '*'], ['https://app.example.com', 'https://app.example.com'], ['https://other.example', 'https://other.example']]); $(el, '.am').innerHTML = opts([['', '（なし）'], ['GET,POST', 'GET, POST'], ['GET,POST,PUT,DELETE', 'GET, POST, PUT, DELETE']]); $(el, '.ah').innerHTML = opts([['', '（なし）'], ['Content-Type', 'Content-Type'], ['Content-Type,Authorization', 'Content-Type, Authorization']]);
          const draw = () => { const r = W.cors({ origin:'https://app.example.com', method:$(el, '.m').value, json:$(el, '.js').checked, auth:$(el, '.au').checked, cred:$(el, '.cr').checked }, { origin:$(el, '.o').value, methods:$(el, '.am').value.split(','), headers:$(el, '.ah').value.split(','), cred:$(el, '.ac').checked }); $(el, '.out').innerHTML = r.steps.map((s, i) => `<div class="${s[0] === true ? 'ok' : s[0] === false ? 'ng' : ''}">${i + 1}. ${s[1]}</div>`).join(''); verdict($(el, '.nt'), r.ok ? 'ok' : 'bad', r.ok ? '返事を読めます。' : r.reached ? '<b>CORS エラー</b>。ただし<b>サーバーの処理は済んでいます</b>。CORS は攻撃を全部防ぐものではありません。' : '<b>CORS エラー</b>。事前確認で止まったので、サーバーの処理は行われていません。'); };
          $$(el, 'select, input').forEach(x => x.onchange = draw); draw(); },
        desc:'<b>事前確認（プリフライト）</b>は、ブラウザが自動で送る <code>OPTIONS</code> です。エラーが出たら、Network でこの <code>OPTIONS</code> の返事を見ます。直す場所は<b>サーバー側</b>です。',
        prompt:'ブラウザの Console に次の CORS エラーが出ています。原因を1つに特定し、サーバー側【Express／FastAPI／Hono など】で直す最小の設定を書いて。許可するオリジンは一覧で持ち、* と Cookie を組み合わせないで。OPTIONS の返事も確認する方法を教えて。\n【エラー文】【OPTIONS と本番の応答ヘッダー】' },
      { name:'新しい知らせの受け取り方', en:'Polling / SSE / WebSocket', h:430, tags:['体験'],
        demo:'<div class="kt"><div class="sg"></div><div class="wb-ctl"><b>聞く間隔</b><input type="range" class="n" min="2" max="20" value="10" aria-label="聞く間隔（秒）"></div><div class="wb-lanes ln" style="gap:8px"></div><div class="wb-kv kv"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { let k = 'poll'; const EV = [7, 23, 24, 48], M = 60; const draw = () => { const n = +$(el, '.n').value; $(el, '.n').disabled = k !== 'poll'; const mark = (t, c, w = 1.2) => `<i style="left:${t / M * 100}%;width:${w}%;background:${c}"></i>`; let ask = [], got; if (k === 'poll'){ for (let t = n; t <= M; t += n) ask.push(t); got = EV.map(e => ask.find(t => t >= e)); } else got = EV; const delay = got.map((g, i) => g == null ? null : g - EV[i]).filter(x => x != null); const avg = delay.length ? delay.reduce((a, b) => a + b, 0) / delay.length : 0;
            $(el, '.ln').innerHTML = `<div class="kt-lbl">起きたこと（1分間に4回）</div><div class="tk">${EV.map(e => mark(e, 'var(--warn)')).join('')}</div><div class="kt-lbl">${k === 'poll' ? '聞きに行った' : 'つながっている時間'}</div><div class="tk">${k === 'poll' ? ask.map(t => mark(t, 'var(--accent)')).join('') : '<i style="left:0;width:100%;opacity:.35"></i>'}</div><div class="kt-lbl">届いた</div><div class="tk">${[...new Set(got.filter(x => x != null))].map(t => mark(t, 'var(--ok)')).join('')}</div>`;
            $(el, '.kv').innerHTML = `<b>通信の数</b><span>${k === 'poll' ? ask.length + ' 回（うち ' + ask.filter(t => !got.includes(t)).length + ' 回は空振り）' : '接続1本＋知らせ 4 回'}</span><b>平均の遅れ</b><span>${k === 'poll' ? avg.toFixed(1) + ' 秒' + (delay.length < 4 ? '（1分の間に届かないものあり）' : '') : 'ほぼ 0 秒'}</span>`; $(el, '.nt').innerHTML = PUSH[k][1]; };
          $(el, '.n').oninput = draw; $(el, '.sg').append(seg(Object.values(PUSH).map(p => p[0]), (i) => { k = Object.keys(PUSH)[i]; draw(); }, 0).el); },
        desc:'まず<b>ポーリングで足りるか</b>を考えます。1分遅れてよい画面に WebSocket は大げさです。切れたときの<b>つなぎ直し</b>と、取りこぼした分の読み直しも必要です。',
        prompt:'【画面：例 注文の状況】を自動で更新したい。更新の頻度は【例：1分に1回】、遅れは【例：30秒】まで許せます。ポーリング・SSE・WebSocket のどれが合うか理由付きで選び、切断時のつなぎ直しと、画面を閉じている間の停止も含めて実装して。' },
    ], null, true),
    S('API のことば', [
      T('REST', 'REST', '「もの（URL）＋メソッド」で表す作り方。<code>GET /orders/42</code>。いちばん一般的です。', null, ['基本']),
      T('GraphQL', 'GraphQL', '1つの URL に「ほしい項目」を書いて送る方式。必要な分だけもらえる代わりに、キャッシュや権限の設計に工夫が要ります。'),
      T('JSON', 'JSON', 'データの書き方。キーも文字も <code>"</code> で囲み、最後のカンマは付けません。日付の型はなく、文字（<code>2026-04-01T09:00:00+09:00</code>）で送ります。'),
      T('Webhook', 'Webhook', '何かが起きたら、<b>向こうのサーバーから</b>こちらの URL に知らせてもらう方法。本物からの通知か、<b>署名を確かめます</b>。', 'この Webhook の受け口に、署名の検証、同じ通知の二重処理の防止、5秒以内に返事をして重い処理は後で行う、の3つを足して。', ['重要']),
      T('CORS はサーバーの守りではない', 'CORS is not auth', '止められるのは<b>ブラウザの中の JavaScript が返事を読むこと</b>だけ。curl や別のサーバーからは普通に呼べます。<b>ログインと権限の確認</b>は別に必要です。', null, ['最重要']),
      T('<code>mode: "no-cors"</code> は解決にならない', 'no-cors trap', 'エラーは消えますが、<b>返事を読めません</b>。AIがよく出す誤った直し方です。', null, ['よくある失敗']),
      T('開発中はプロキシで避ける', 'Dev proxy', 'Vite などの開発サーバーのプロキシを使うと、同じオリジンに見えます。<b>本番では別の設定</b>が必要なことを忘れずに。'),
      T('自分のサーバーを経由する', 'Backend for frontend', '外部 API の鍵を隠したいとき、CORS を許可していない API を使いたいときは、自分のサーバーから呼びます。', null, ['おすすめ']),
    ]),
  ]});

/* ================= 8. ブラウザの中 ================= */
const CH = [['文字の色を変える', 'color', '並びは変わらないので、描き直しだけ。'], ['幅を変える', 'width', '<b>まわりの位置も計算し直し</b>。いちばん重い。'], ['動かす', 'transform', '描いた絵を<b>ずらすだけ</b>。アニメーションはこれが基本。'], ['透けさせる', 'opacity', '重ね方を変えるだけ。']];
const STG = ['スタイル計算', '配置（レイアウト）', '塗り（ペイント）', '重ね（合成）'];
const CHG = { color:[1, 0, 1, 1], width:[1, 1, 1, 1], transform:[1, 0, 0, 1], opacity:[1, 0, 0, 1] };
const SCR = { none:['<script src="app.js">', [[0, 30, 'p'], [30, 25, 'd'], [55, 15, 'x'], [70, 40, 'p']], 'HTML を読むのが<b>止まります</b>。ダウンロードと実行が終わるまで、続きが表示されません。'], async:['<script async src="app.js">', [[0, 55, 'p'], [30, 25, 'd'], [55, 15, 'x'], [70, 15, 'p']], '並行してダウンロードし、<b>届いたらすぐ</b>実行（その間は止まる）。順番は保証されません。分析タグなど、独立したもの向き。'], defer:['<script defer src="app.js">', [[0, 70, 'p'], [30, 25, 'd'], [70, 15, 'x']], '並行してダウンロードし、<b>HTML を読み終えてから</b>、書いた順に実行。<b>ふつうはこれ</b>。'], module:['<script type="module" src="app.js">', [[0, 70, 'p'], [30, 25, 'd'], [70, 15, 'x']], '<code>import</code> が使えて、実行の時期は <code>defer</code> と同じです。'] };
TABS.push({ id:'browser', label:'ブラウザの中', icon:'🖼',
  intro:'届いた HTML・CSS・JavaScript が、<b>どうやって画面の絵になるか</b>です。HTML は<b>木（DOM）</b>になり、CSS と合わせて位置を計算し、塗って、重ねます。「動きがカクカクする」「最初の表示が遅い」は、この流れのどこかが詰まっています。',
  sections:[
    C('触って理解する', [
      { name:'HTML は木になる（DOM）', en:'DOM tree', h:420, wide:true, tags:['体験','基本'],
        demo:'<div class="kt"><div class="wb-2"><div><span class="kt-lbl">HTML（書き換えられます）</span><textarea class="wb-raw ta kt-grow" spellcheck="false" aria-label="HTML" style="resize:none"></textarea></div><div><span class="kt-lbl">ブラウザが作った木</span><pre class="wb-tree kt-grow out"></pre></div></div><div class="kt-note">閉じ忘れや、足りないタグを<b>ブラウザが直す</b>様子も見えます。<code>&lt;/li&gt;</code> を消してみてください。</div></div>',
        init:(el) => { const ta = $(el, '.ta'); ta.value = '<h1>買い物</h1>\n<ul>\n  <li>牛乳\n  <li>パン</li>\n</ul>\n<p>合計 <b>2</b> 品'; const draw = () => { const d = new DOMParser().parseFromString(ta.value, 'text/html'); const L = []; (function w(n, p){ const ks = [...n.childNodes].filter(x => x.nodeType === 1 || (x.nodeType === 3 && x.textContent.trim())); ks.forEach((k, i) => { const last = i === ks.length - 1; L.push(p + (last ? '└ ' : '├ ') + (k.nodeType === 1 ? k.tagName.toLowerCase() : '"' + k.textContent.trim().slice(0, 24) + '"')); if (k.nodeType === 1) w(k, p + (last ? '   ' : '│  ')); }); })(d.documentElement, ''); $(el, '.out').textContent = 'html\n' + L.join('\n'); }; ta.oninput = draw; draw(); },
        desc:'JavaScript が操作するのは、HTML の文字ではなく<b>この木</b>です。<code>head</code> や <code>body</code> を書かなくても、ブラウザが補います。（入力した HTML は木の形を調べるだけで、スクリプトは実行しません。）' },
      { name:'何を変えると、どこからやり直す？', en:'Rendering pipeline', h:350, tags:['体験','重要'],
        demo:'<div class="kt"><div class="sg"></div><div class="wb-pipe pp"></div><div class="kt-row"><span class="kt-lbl">やり直す段階</span><span class="wb-big n"></span></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { $(el, '.sg').append(seg(CH.map(c => c[1]), (i) => { const on = CHG[CH[i][1]]; $(el, '.pp').innerHTML = STG.map((s, j) => `<span class="${on[j] ? 'on' : ''}">${s}</span>${j < 3 ? '<i>→</i>' : ''}`).join(''); $(el, '.n').textContent = on.reduce((a, b) => a + b, 0) + ' / 4'; verdict($(el, '.nt'), on[1] ? 'bad' : on[2] ? 'warn' : 'ok', `<b>${CH[i][0]}</b>：${CH[i][2]}`); }, 0).el); },
        desc:'なめらかなアニメーションは、<code>transform</code> と <code>opacity</code> を使います（<a href="motion.html">モーション辞典</a>・<a href="web-design.html">Webデザイン辞典</a>）。ブラウザによって細かい動きは変わります。',
        prompt:'このアニメーションがカクカクします。width・height・top・left を変えている所を transform に置き換えて。見た目が変わらないこと、動きを減らす設定（prefers-reduced-motion）にも対応することを確認して。' },
      { name:'script の置き方', en:'async / defer', h:380, tags:['体験','定番'],
        demo:'<div class="kt"><div class="sg"></div><pre class="wb-raw cd"></pre><div class="wb-wf out"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { $(el, '.sg').append(seg(Object.keys(SCR).map(k => k === 'none' ? 'なし' : k), (i) => { const s = SCR[Object.keys(SCR)[i]]; const row = (n, k, c) => `<div class="r"><span>${n}</span><div class="tk">${s[1].filter(x => x[2] === k).map(x => `<i class="${c}" style="left:${x[0] / 110 * 100}%;width:${x[1] / 110 * 100}%"></i>`).join('')}</div><em></em></div>`; $(el, '.cd').textContent = s[0]; $(el, '.out').innerHTML = row('HTML を読む', 'p', 'dl') + row('JS を受け取る', 'd', 'tcp') + row('JS を実行', 'x', 'tls'); $(el, '.nt').innerHTML = s[2]; }, 0).el); },
        desc:'昔は <code>&lt;/body&gt;</code> の直前に置きました。今は <code>&lt;head&gt;</code> に <code>defer</code> で置くのが定番です。' },
      { name:'このページの本物の読み込みを見る', en:'Real waterfall', h:460, wide:true, tags:['体験'],
        demo:'<div class="kt"><div class="kt-row"><button type="button" class="kt-btn pri sm go">いま計測されたものを表示</button><span class="kt-lbl sm"></span></div><div class="wb-wf out kt-grow"></div><div class="kt-note">左端が読み込みの開始、棒の長さがかかった時間です。よそのサイトのファイルは、詳しい時間が隠されることがあります。</div></div>',
        init:(el) => { const draw = () => { const nav = performance.getEntriesByType('navigation')[0], rs = performance.getEntriesByType('resource'); const a = (nav ? [{ n:'このページ（HTML）', s:0, ms:nav.responseEnd || 0, k:'ttfb' }] : []).concat(rs.map(r => { let n = r.name; try{ const u = new URL(r.name); n = (u.pathname.split('/').pop() || u.hostname) + (u.host === location.host ? '' : '（' + u.host + '）'); }catch(e){} return { n, s:r.startTime, ms:r.duration, k:{ css:'dl', link:'dl', script:'tls', img:'res', fetch:'tcp', xmlhttprequest:'tcp' }[r.initiatorType] || 'dl' }; })).slice(0, 24); const M = Math.max(1, ...a.map(x => x.s + x.ms)); $(el, '.out').innerHTML = fall(a, M); $(el, '.sm').textContent = `${a.length} 件・全体 ${Math.round(M)}ms`; }; $(el, '.go').onclick = draw; draw(); },
        desc:'ブラウザの計測機能（Performance API）の本物の値です。開発者ツールの Network では、待ち時間の内訳まで見られます。' },
    ], null, true),
    S('表示の速さのことば', [
      T('LCP', 'Largest Contentful Paint', 'いちばん大きな中身（見出し画像など）が見えるまで。良い目安は <b>2.5秒以内</b>。', null, ['基本']),
      T('INP', 'Interaction to Next Paint', '押してから画面が反応するまで。良い目安は <b>0.2秒以内</b>。'),
      T('CLS', 'Cumulative Layout Shift', '読み込みの途中で<b>ずれた量</b>。良い目安は 0.1 以下。画像に <code>width</code> と <code>height</code> を書くと減ります。', 'このページの LCP・INP・CLS を悪くしている原因を、コードから推測できるものと、計測しないと分からないものに分けて挙げて。すぐ直せる順に、変更内容と確認方法を書いて。'),
      T('メインスレッド', 'Main thread', 'JavaScript も、配置も、クリックの反応も、<b>1本の列</b>で順番に処理されます。重い計算をすると、その間ボタンが効きません。分割するか Web Worker へ。', null, ['重要']),
      T('先に知らせる', 'preload / preconnect', '<code>preload</code>（必ず使うファイル）、<code>preconnect</code>（よそのサイトへの接続）を先に始めさせます。付けすぎると逆効果。'),
      T('あとで読む', 'Lazy loading', '画面の外の画像に <code>loading="lazy"</code>。<b>最初に見える大きな画像には付けない</b>（LCP が悪くなります）。', null, ['よくある失敗']),
      T('サーバーで作るか、ブラウザで作るか', 'SSR / CSR / SSG', 'SSG は前もって作る、SSR は毎回サーバーで作る、CSR はブラウザで作る。空の HTML が届いて後から描く CSR は、最初の表示と検索に注意（<a href="tech-stack.html">技術スタック辞典</a>）。'),
    ]),
  ]});

/* ================= 9. 調べ方 ================= */
const SY = [
  ['サイトが見つからない（DNS）', ['名前の打ち間違いはないか', '<code>nslookup 名前</code> で番号が返るか', '別の回線（スマホの電波）では開けるか', '設定直後なら、TTL の分だけ待つ', 'ドメインの期限が切れていないか'], 'DNS の問題。サーバーまで届いていません。'],
  ['つながらない・時間切れ', ['サーバーは動いているか', 'ポート番号は合っているか（<code>localhost:3000</code> など）', 'ファイアウォール・会社のプロキシで止められていないか', 'サーバーが <code>127.0.0.1</code> だけで待っていないか（別の端末から開くなら <code>0.0.0.0</code>）'], '名前は分かったが、相手が出ません。'],
  ['証明書の警告', ['期限切れではないか', 'ドメイン名が証明書と合っているか（www の有無）', 'パソコンの時計は合っているか', '会社のネットワークだけで出るか'], '暗号化の準備で失敗しています。'],
  ['404', ['URL の大文字・小文字', 'SPA の再読み込みなら、リライトの設定', 'デプロイに含まれているか', 'API のパスの先頭や末尾の <code>/</code>'], 'サーバーには届いています。URL か設定の問題。'],
  ['401・403', ['ログインしているか、期限切れではないか', 'Cookie が送られているか（Network の Request Headers）', '<code>Authorization</code> の書き方（<code>Bearer </code> の空白）', 'その人に権限があるか'], '401 は「だれ？」、403 は「だめ」。'],
  ['500・502・503', ['サーバーの<b>ログ</b>を見る（画面には出ない）', '環境変数・データベースの接続', '直前のデプロイを戻すと直るか', '外部のサービスの障害情報'], 'サーバー側の問題。ブラウザを見ても原因は分かりません。'],
  ['CORS エラー', ['Network で <code>OPTIONS</code> の返事を見る', '本当は 500 で、CORS のヘッダーが付いていないだけではないか', 'オリジン（http/https・ポート）が許可と一致しているか', '直す場所はサーバー側'], '<b>別のエラーが CORS に見えている</b>ことがよくあります。'],
  ['更新が反映されない', ['シークレットウィンドウではどうか', 'Network の「Disable cache」を入れて再読み込み', 'Service Worker', 'CDN のキャッシュ', 'そもそもデプロイが終わっているか'], 'キャッシュの問題。'],
  ['遅い', ['Network を時間順に見て、<b>いちばん長い棒</b>を探す', 'TTFB が長い → サーバー・距離', 'ダウンロードが長い → ファイルが大きい', '通信は終わっているのに遅い → JavaScript（Performance タブ）'], 'まず<b>どこが遅いか</b>を決めてから直します。'],
];
TABS.push({ id:'debug', label:'調べ方', icon:'🔍',
  intro:'うまくいかないときは、<b>旅のどこで止まったか</b>を決めるのが近道です。「DNS → 接続 → 暗号化 → サーバーの返事 → 表示」の順に確かめます。開発者ツールは <kbd>F12</kbd>（Mac は <kbd>⌘</kbd>＋<kbd>Option</kbd>＋<kbd>I</kbd>）。公開した後のトラブルは <a href="deploy.html">公開のしかた辞典</a>、エラー文は <a href="errors.html">エラー辞典</a> にもあります。',
  sections:[
    C('触って理解する', [
      { name:'症状から、確かめる順番を出す', en:'Where did it stop?', h:440, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="wb-ctl"><b>症状</b><select class="s" aria-label="症状"></select></div><div class="wb-pipe pp"></div><div class="wb-list out"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { $(el, '.s').innerHTML = opts(SY.map((s, i) => [String(i), s[0]])); const ST = ['DNS', '接続', '暗号化', 'サーバーの返事', 'ブラウザの表示'], AT = [0, 1, 2, 3, 3, 3, 4, 4, -1]; const draw = () => { const i = +$(el, '.s').value; $(el, '.pp').innerHTML = ST.map((s, j) => `<span class="${AT[i] === j || AT[i] < 0 ? 'on' : ''}">${s}</span>${j < 4 ? '<i>→</i>' : ''}`).join(''); $(el, '.out').innerHTML = SY[i][1].map((x, j) => `<div>${j + 1}. ${x}</div>`).join(''); $(el, '.nt').innerHTML = SY[i][2]; }; $(el, '.s').onchange = draw; draw(); },
        desc:'色の付いた段階が、止まっている場所の候補です。<b>その前の段階は通っている</b>と分かれば、調べる範囲がぐっと狭くなります。',
        prompt:'Webサイトで次の症状が出ています。DNS・接続・暗号化・サーバーの返事・ブラウザの表示のどこで止まっているかを、1つずつ確かめる手順（使う画面やコマンドと、正常ならどう見えるか）を順番に教えて。確かめた結果を私が返すので、次に進む形にして。\n【症状】【URL の形】【試したこと】' },
      { name:'Network の1行を読む', en:'Reading the Network tab', h:400, tags:['体験'],
        demo:'<div class="kt"><div class="kt-tblwrap t"></div><div class="sg"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const R = [['index.html', '200', 'document', '12 kB', '140 ms', 'ふつうの成功。'], ['style.css', '304', 'stylesheet', '0.2 kB', '35 ms', '前にもらったものと同じなので、中身は送られていません。'], ['app.js', '200', 'script', '(disk cache)', '2 ms', '<b>通信していません</b>。手元のコピーです。更新が反映されないときはここを疑います。'], ['todos', '(pending)', 'fetch', '—', '…', '返事を待っています。ずっとこのままなら、サーバーが止まっているか、処理が終わっていません。'], ['api/me', '401', 'fetch', '0.4 kB', '60 ms', 'ログインの確認。Request Headers に <code>Cookie</code> や <code>Authorization</code> があるか見ます。'], ['api/save', 'CORS error', 'fetch', '0 B', '80 ms', 'すぐ上か下にある <code>preflight</code> の行の返事を見ます。']]; let i = 0; $(el, '.sg').append(seg(R.map(r => r[0]), (k) => { i = k; $(el, '.t').innerHTML = tbl(['名前', '状態', '種類', '大きさ', '時間'], R.map(r => r.slice(0, 5)), { cls:(r, j) => j === i ? 'hl' : '' }); $(el, '.nt').innerHTML = `<b>${R[i][0]}</b>：${R[i][5]}`; }, 0).el); },
        desc:'「<b>Preserve log</b>（ログを保持）」を入れると、ページを移っても消えません。「<b>Disable cache</b>」は開発者ツールを開いている間だけ効きます。' },
    ], null, true),
    { title:'コマンドで確かめる', note:'相手のサーバーに負担をかけない範囲で。Windows は PowerShell でも <code>curl.exe</code> と書くと同じ動きになります。',
      table:{ head:['確かめること', 'Windows', 'Mac・Linux'], rows:[['名前 → 番号', '<code>nslookup example.com</code>', '<code>dig +short example.com</code>'], ['別の DNS で調べる', '<code>nslookup example.com 1.1.1.1</code>', '<code>dig @1.1.1.1 example.com</code>'], ['返事のヘッダー', '<code>curl.exe -I https://example.com</code>', '<code>curl -I https://example.com</code>'], ['転送を追う', '<code>curl.exe -IL http://example.com</code>', '<code>curl -IL http://example.com</code>'], ['つながる所まで', '<code>Test-NetConnection example.com -Port 443</code>', '<code>nc -vz example.com 443</code>'], ['途中の道', '<code>tracert example.com</code>', '<code>traceroute example.com</code>'], ['ポートを使っている相手', '<code>netstat -ano | findstr :3000</code>', '<code>lsof -i :3000</code>']] } },
    { title:'AIに相談する前にそろえるもの', note:'チェックはこのブラウザにだけ保存されます。', layout:'rows', items:[
      CK('URL と、した操作の順番', 'Steps', '個人情報や鍵が入った部分は ××× に置き換える。', ['最重要']),
      CK('Console の赤いエラーの全文', 'Console', '最初の1つが原因のことが多い。'),
      CK('Network の、失敗した行の状態番号・メソッド・URL', 'Network', '赤い行を選び、状態番号（404 など）と送った先を書き写す。'),
      CK('その行の Response（返ってきた中身）', 'Response', 'エラーの理由が JSON に書いてあることが多い。'),
      CK('Cookie・Authorization の値を消したか', 'Redact', '「Copy as cURL」には<b>ログインの鍵がそのまま</b>入ります。貼る前に必ず消す。', ['最重要']),
      CK('ほかのブラウザ・シークレットウィンドウ・別の回線ではどうか', 'Narrow down', '自分の環境だけの問題か、サーバーの問題かを分けられる。'),
      CK('いつから・直前に何を変えたか', 'What changed', '最後にうまく動いた時からの変更に、原因があることが多い。'),
    ] },
    S('覚えておくと便利', [
      T('最初のエラーから直す', 'First error first', '1つの失敗が、たくさんのエラーを連れてきます。上から順に、最初のものを直して読み込み直します。', null, ['基本']),
      T('HAR ファイル', 'HAR export', '通信の記録を丸ごと保存できます。<b>Cookie や入力内容も入る</b>ので、人に渡すときは消してから。', null, ['注意']),
      T('遅い回線を試す', 'Throttling', 'Network の「No throttling」を「Slow 4G」などに。読み込み中の見た目の確認に使います。'),
      T('スマホの実機で見る', 'Remote debugging', 'Android は Chrome の <code>chrome://inspect</code>、iPhone は Mac の Safari から、パソコンの画面で調べられます。'),
      T('状況を全部渡して頼む', 'Ask with evidence', '「動きません」ではなく、上のチェックリストの中身を渡します。', '次の情報から、原因の候補を可能性の高い順に3つ挙げ、それぞれを確かめる1手順を書いて。まだコードは直さないで。\n【した操作】【Console の最初のエラー】【失敗した通信の番号・メソッド・URL】【返ってきた中身】【直前に変えたこと】'),
    ]),
  ]});
})();
