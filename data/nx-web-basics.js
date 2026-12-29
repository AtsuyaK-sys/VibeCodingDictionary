/* web-basics — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT, { verdict } = WBX, ED = '2026年12月29日';
const M = (path, name) => ['MDN：' + name, 'https://developer.mozilla.org/en-US/docs/Web/' + path];
const ST = `<style>
.kt.nx-web-basics-w .kt-seg button{ min-height:44px; padding:6px 12px; }
.kt.nx-web-basics-w .wb-ctl :is(select, input[type=text]){ min-height:44px; font-size:16px; }
.kt.nx-web-basics-w .wb-ctl input[type=range]{ height:44px; }
.nx-web-basics-w .wb-raw{ font-size:13px; }
.nx-web-basics-big{ font:700 22px/1.4 var(--mono); }
</style>`;
const W = (html) => ST + '<div class="kt nx-web-basics-w">' + html + '</div>';
const V = '<div class="kt-verdict v" role="status" aria-live="polite"></div>';

/* ================= 表示までの旅 ================= */
const RELS = [['cake.png', '同じ場所'], ['./cake.png', '同じ場所（./）'], ['../cake.png', '1つ上'], ['/cake.png', 'いちばん上から'], ['?page=2', '条件だけ'], ['//cdn.example.net/cake.png', '別のサーバー']];
const ENC = ['りんご & バナナ', 'C# の入門書', 'https://example.com/?a=1&b=2'];
const safe = (f) => { try{ return f(); }catch(e){ return null; } };
NX.into('journey', '触って理解する', [
  { name:'相対パスの行き先を確かめる', en:'Relative URL resolution', wide:true, h:340, tags:['体験','よくある失敗'],
    demo:W('<div class="wb-ctl"><b>いまのページ</b><select class="b" aria-label="いまのページ"><option>https://example.com/shop/cakes/</option><option>https://example.com/shop/cakes</option><option>https://example.com/shop/cakes/index.html</option><option>https://atelier.example.io/my-site/</option></select><b>書いたパス</b><input type="text" class="r" aria-label="書いたパス" spellcheck="false" autocapitalize="off"></div><div class="sg"></div><pre class="wb-raw out"></pre>' + V),
    init:(el) => { const b = $(el, '.b'), r = $(el, '.r');
      const run = () => { const u = safe(() => new URL(r.value, b.value)); if (!u){ $(el, '.out').textContent = '—'; return verdict($(el, '.v'), 'bad', 'URL として読めません。'); } $(el, '.out').innerHTML = `読みに行く先\n<b>${esc(u.href)}</b>`;
        const root = /^\/(?!\/)/.test(r.value), sub = b.value.includes('my-site'), noSlash = b.value.endsWith('/cakes');
        verdict($(el, '.v'), root && sub || noSlash ? 'warn' : '', root && sub ? '<b>my-site が消えました。</b>「/」で始めると、ドメインのいちばん上から数えます。サイトが下の階層に置かれていると、画像や CSS が 404 になります。' : noSlash && !root && !/^(\/\/|\?)/.test(r.value) ? '<b>cakes が消えました。</b>最後に「/」が無いと、cakes は「ファイルの名前」とみなされ、その1つ上が元の場所になります。' : root ? '「/」で始めると、いまどのページにいても、ドメインのいちばん上から数えます。' : '「/」で始めない時は、いまのページの場所から数えます。'); };
      b.onchange = run; r.oninput = run; $(el, '.sg').append(seg(RELS.map((x) => x[1]), (i) => { r.value = RELS[i][0]; run(); }, 0).el); },
    desc:'「手元では出たのに、公開したら画像が 404」の多くは、パスの数え方が原因です。<b>「/」で始めるか</b>と、<b>いまの URL の最後に「/」があるか</b>で、行き先が変わります。計算は、このブラウザの本物のしくみで行っています。',
    prompt:'GitHub Pages の https://<名前>.github.io/<サイト名>/ に公開したら、画像と CSS が 404 になる。HTML・CSS・JavaScript の中の「/」で始まるパスを一覧にして、サイト名の付いた場所でも、手元でも動く書き方に直して。ビルドの道具の base の設定が要るなら、それも教えて。',
    source:[M('API/URL/URL', 'URL() のしくみ')], checked:ED },
  { name:'日本語と記号を、URL に入れられる形にする', en:'Percent-encoding', wide:true, h:340, tags:['体験'],
    demo:W('<div class="wb-ctl"><b>入れたい言葉</b><input type="text" class="t" aria-label="入れたい言葉" spellcheck="false" value="りんご &amp; バナナ"></div><div class="sg"></div><div class="wb-2"><div><span class="kt-lbl">そのままつなぐ</span><pre class="wb-raw a"></pre></div><div><span class="kt-lbl">変えてからつなぐ</span><pre class="wb-raw b"></pre></div></div>' + V),
    init:(el) => { const t = $(el, '.t'), run = () => { const v = t.value, B = 'https://example.com/search?q=', p = new URL(B + v).searchParams, e = safe(() => encodeURIComponent(v)) || '', got = p.get('q') || '', ok = got === v && [...p].length === 1;
        $(el, '.a').innerHTML = `${esc(B + v)}\n\n<i>サーバーに届く q</i>\n<span class="${ok ? 'ok' : 'ng'}">${esc(got) || '（空）'}</span>${[...p].slice(1).map(([k, x]) => `\n<span class="ng">余計な項目：${esc(k)}＝${esc(x)}</span>`).join('')}`; $(el, '.b').innerHTML = `${esc(B + e)}\n\n<i>サーバーに届く q</i>\n<span class="ok">${esc(v)}</span>`;
        verdict($(el, '.v'), ok ? 'ok' : 'bad', ok ? 'この言葉は、そのままつないでも同じ値が届きます。でも、人が入れる言葉は選べないので、いつも変えてからつなぎます。' : '<b>そのままつなぐと、値がこわれます。</b><code>&amp;</code> は項目の区切り、<code>#</code> から後ろは送られない、という決まりがあるためです。'); };
      t.oninput = run; $(el, '.sg').append(seg(['& を含む', '# を含む', 'URL の中に URL'], (i) => { t.value = ENC[i]; run(); }, 0).el); },
    desc:'URL の中では <code>&amp;</code>・<code>?</code>・<code>#</code>・<code>%</code> に特別な役目があります。人が入れた言葉は、<code>encodeURIComponent()</code> か <code>URLSearchParams</code> で<b>記号を別の書き方に変えて</b>からつなぎます。2回変えると <code>%25E3…</code> のようにこわれます。',
    prompt:'検索のURLを、文字の足し算で作っている所を探して、URLSearchParams で作るように直して。「りんご & バナナ」「50%」「#1」を入れても、同じ言葉がサーバーに届くことをテストで確かめて。2回変換している所が無いかも見て。',
    source:[M('JavaScript/Reference/Global_Objects/encodeURIComponent', 'encodeURIComponent()'), M('URI/Reference/Fragment', 'フラグメント（# から後ろ）')], checked:ED },
]);
NX.into('journey', '旅の登場人物', [
  { name:'リバースプロキシ', en:'Reverse proxy', desc:'サイトの<b>入口に立つ受付役のサーバー</b>です。1つのドメインで受けて、<code>/api</code> は A、画像は B、のように後ろの担当へ回します。暗号化・圧縮・キャッシュもここで引き受けます。代表的な物に Nginx や Caddy があります。', prompt:'1台のサーバーで、example.com の / は静的なファイル、/api は localhost:3000 のアプリに回したい。リバースプロキシの設定を、Caddy で書いて。HTTPS の証明書の自動更新、WebSocket の通し方、アプリが止まっている時の画面も入れて。', tags:['構成'] },
  { name:'X-Forwarded-For（本当の相手の番号）', en:'X-Forwarded-For', desc:'間にプロキシや CDN が入ると、アプリから見える相手の IP は<b>プロキシの番号</b>になります。元の番号は <code>X-Forwarded-For</code> などのヘッダーで渡されます。ただし<b>だれでもうその値を書ける</b>ので、自分が管理するプロキシが足した分だけを信じます。', prompt:'回数の制限が、全員まとめて効いてしまう。CDN の後ろにいるので、同じ IP に見えているのが原因か確かめて。直す時は、信用するプロキシの範囲を決めて、利用者が書いたうその X-Forwarded-For を使わないようにして。', source:[M('HTTP/Reference/Headers/X-Forwarded-For', 'X-Forwarded-For')], checked:ED },
]);

/* ================= HTTP ================= */
const RD = (move, keep, form) => form ? [303, 'See Other', '送信のあと、結果のページへ移す時の番号です。次は<b>必ず GET</b> になるので、再読み込みしても二重に送られません。'] : move ? keep ? [308, 'Permanent Redirect', '<b>ずっと</b>移す番号です。POST は POST のまま、中身も一緒に送り直されます。API の引っこしに向きます。'] : [301, 'Moved Permanently', '<b>ずっと</b>移す番号です。ページの引っこしの定番です。POST で来た人は、GET に変わることがあります。'] : keep ? [307, 'Temporary Redirect', '<b>いまだけ</b>移す番号です。POST は POST のまま送り直されます。'] : [302, 'Found', '<b>いまだけ</b>移す番号です。ログイン画面へ送る時などに。POST で来た人は、GET に変わることがあります。'];
const CASES = [
  ['ログインしていない人が、注文の一覧を開いた', 401, '<b>まず名乗ってほしい</b>時は 401 です。ログインの画面へ案内します。'], ['ログイン済みの人が、管理者だけの画面を開いた', 403, '<b>だれかは分かったが、許可が無い</b>時は 403 です。ログインし直しても変わりません。'],
  ['消した商品の URL を開いた。もう戻さない', 410, '<b>ずっと無い</b>と決まっているなら 410 です。戻すかもしれない・分からない時は 404 にします。'], ['ほかの人が先に書きかえた文書を、古いまま保存しようとした', 409, '<b>いまの状態とぶつかる</b>時は 409 です。新しい内容を見せて、選び直してもらいます。'],
  ['JSON の形は正しいが、個数が -3 だった', 422, '読めたけれど<b>中身がおかしい</b>時は 422 です（400 にまとめる作りもあります）。どの項目かも返します。'], ['1分に100回も同じ API を呼んできた', 429, '<b>多すぎる</b>時は 429 です。<code>Retry-After</code> で、いつ来てよいかも伝えます。'],
];
const CODES = [401, 403, 409, 410, 422, 429];
NX.into('http', '触って理解する', [
  { name:'リダイレクトの番号を選ぶ', en:'301 / 302 / 303 / 307 / 308', wide:true, h:320, tags:['体験'],
    demo:W('<div class="kt-lbl">いつまで移す？</div><div class="s1"></div><div class="kt-lbl">どんな場面？</div><div class="s2"></div><div class="nx-web-basics-big n" role="status" aria-live="polite"></div>' + V + '<pre class="wb-raw out"></pre>'),
    init:(el) => { let a = 0, b = 0; const run = () => { const [n, t, w] = RD(a === 0, b === 1, b === 2); $(el, '.n').textContent = `${n} ${t}`; verdict($(el, '.v'), '', w + (n === 301 || n === 308 ? ' <b>ブラウザが覚えるので、まちがえると直しにくい</b>番号です。はじめは 302 か 307 で試します。' : '')); $(el, '.out').innerHTML = `<b>HTTP/1.1 ${n} ${t}</b>\nLocation: ${b === 2 ? '/orders/42/thanks' : b === 1 ? 'https://api.example.com/v2/orders' : '/new-page'}`; };
      $(el, '.s2').append(seg(['ページの引っこし', 'API（POST のまま送ってほしい）', 'フォームの送信のあと'], (i) => { b = i; run(); }, 0).el); $(el, '.s1').append(seg(['ずっと', 'いまだけ'], (i) => { a = i; run(); }, 0).el); },
    desc:'ちがいは2つだけです。<b>ずっとか、いまだけか</b>。そして<b>送り方（POST など）を保つか</b>。301 と 302 は昔からの作りで、POST が GET に変わることがあります。それを無くしたのが 308 と 307 です。',
    prompt:'古いページ20個を新しい URL へ移したい。古い → 新しいの対応表を作り、301 で1回で着くように設定して（2段・3段の転送にしない）。全部トップページへ送るのはやめて、近い内容のページへ。公開後に curl -I で確かめる手順も書いて。',
    source:[M('HTTP/Guides/Redirections', 'リダイレクト'), M('HTTP/Reference/Status/303', '303'), M('HTTP/Reference/Status/308', '308')], checked:ED },
  { name:'この時、何番を返す？（6問）', en:'Choosing a 4xx status', wide:true, h:300, tags:['体験'],
    demo:W('<div class="kt-lbl q"></div><div class="nx-web-basics-big c" style="font-family:var(--font);font-size:17px"></div><div class="kt-row bs"></div>' + V + '<div class="kt-row"><button type="button" class="kt-btn nx" style="min-height:44px">次の場面 ▶</button></div>'),
    init:(el) => { let k = 0; const bs = $(el, '.bs'); bs.innerHTML = CODES.map((c) => `<button type="button" class="kt-btn" style="min-height:44px;min-width:60px">${c}</button>`).join('');
      const draw = () => { $(el, '.q').textContent = `場面 ${k + 1} / ${CASES.length}`; $(el, '.c').textContent = CASES[k][0]; verdict($(el, '.v'), '', '返す番号を選びます。'); };
      $$(bs, 'button').forEach((b, i) => { b.onclick = () => { const ok = CODES[i] === CASES[k][1]; verdict($(el, '.v'), ok ? 'ok' : 'bad', ok ? `<b>${CODES[i]}。</b>${CASES[k][2]}` : `<b>${CODES[i]} ではありません。</b>だれが、何を直せば通るのかを考えて、もう一度。`); }; });
      $(el, '.nx').onclick = () => { k = (k + 1) % CASES.length; draw(); }; draw(); },
    desc:'番号を正しく分けると、画面の側で<b>「ログインへ送る」「権限が無いと出す」「少し待つ」</b>を自動で選べます。全部を 400 や 500 で返す API は、失敗した時に何をすればよいかが分かりません。',
    prompt:'この API の失敗の返し方を見直して。401・403・404・409・422・429 を使い分け、本文は {"error":{"code":"…","message":"…","field":"…"}} の形にそろえて。画面の側で、番号ごとに何を出すかの表も作って。サーバーの中のエラー文は、そのまま返さないで。\n【コード】',
    source:[M('HTTP/Reference/Status/401', '401'), M('HTTP/Reference/Status/409', '409'), M('HTTP/Reference/Status/410', '410')], checked:ED },
]);
NX.add('http', { title:'中身の受けわたし', note:'「開くはずが保存された」「途中で切れた」の時に出てくる言葉です。', layout:'rows', items:[
  { name:'中身の種類（MIME タイプ）', en:'Media type', desc:'<code>Content-Type: image/png</code> のように、<b>中身が何か</b>を伝える札です。ブラウザはファイル名の最後ではなく、この札を見て動きます。JavaScript のファイルが <code>text/html</code> で届いた時は、たいてい 404 のページが返っています。', prompt:'「MIME タイプが text/html のため読み込めない」と出る。そのファイルの URL を直接開いた時の番号と Content-Type を確かめて、404 のページや index.html が返っていないか調べて。パスと転送の設定のどちらを直すかを決めて。\n【エラー全文】', tags:['よくある失敗'], source:[M('HTTP/Guides/MIME_types', 'MIME タイプ')], checked:ED },
  { name:'開かずに、保存させる（Content-Disposition）', en:'Content-Disposition', desc:'<code>attachment</code> を付けると、ブラウザは<b>画面に開かずに保存</b>します。<code>inline</code>（初期値）なら画面に出します。日本語の名前は <code>filename*=UTF-8\'\'…</code> の形で送らないと、化けることがあります。', prompt:'CSV の書き出しを押すと、画面に文字が並んでしまう。Content-Type を text/csv にし、Content-Disposition: attachment を付けて「注文一覧_2026-12.csv」の名前で保存させて。日本語の名前が化けない書き方（filename*）にして。', code:"Content-Type: text/csv; charset=utf-8\nContent-Disposition: attachment; filename=\"orders.csv\"; filename*=UTF-8''%E6%B3%A8%E6%96%87.csv", source:[M('HTTP/Reference/Headers/Content-Disposition', 'Content-Disposition')], checked:ED },
  { name:'途中から受け取る（Range と 206）', en:'Range requests', desc:'<code>Range: bytes=1000-</code> で、<b>ファイルの一部だけ</b>を頼めます。返事は <code>206 Partial Content</code>。動画のつまみを動かす時や、切れたダウンロードの続きに使います。サーバーが <code>Accept-Ranges: bytes</code> を返すかで、使えるかが分かります。', prompt:'自分のサーバーから出している動画が、つまみを動かすと最初に戻ってしまう。Range のリクエストに 206 で答えているかを curl で確かめて。答えていなければ、置き場所のサービスを変える案と、コードを直す案を比べて。', source:[M('HTTP/Guides/Range_requests', 'Range requests')], checked:ED },
  { name:'サーバーの時間の内わけを見る（Server-Timing）', en:'Server-Timing', desc:'サーバーが <code>Server-Timing: db;dur=320, render;dur=45</code> と返すと、開発者ツールの Network で<b>どの処理に何ミリ秒</b>かかったかが見えます。最初の返事が遅い時に、データベースか、計算かを分けられます。だれでも見られるので、細かい中身は書きません。', prompt:'この API の返事が遅い。データベース・外の API・組み立ての3つの時間を測って、Server-Timing ヘッダーで返して。本番では名前を短くし、SQL やサーバーの名前は出さないで。測った結果から、最初に直す所を1つ決めて。\n【コード】', source:[M('HTTP/Reference/Headers/Server-Timing', 'Server-Timing')], checked:ED },
] });

/* ================= キャッシュとCDN ================= */
const GZ = [['HTML のような文', () => '<li class="item"><a href="/items/1">季節の焼き菓子</a><span class="price">320円</span></li>\n'.repeat(120).replace(/items\/1/g, () => 'items/' + Math.floor(Math.random() * 900 + 100))], ['同じ字のくり返し', () => 'あ'.repeat(4000)], ['ばらばらの値（写真や zip に近い）', () => crypto.getRandomValues(new Uint8Array(12000))]];
NX.into('cache', '触って理解する', [
  { name:'圧縮すると、どれだけ小さくなる？', en:'gzip in your browser', wide:true, h:300, tags:['体験','本物'],
    demo:W('<div class="sg"></div><div class="wb-wf bars"></div><div class="nx-web-basics-big n"></div>' + V),
    init:(el) => { let live = true; const kb = (n) => (n / 1024).toFixed(1) + 'KB';
      const run = async (i) => { const d = GZ[i][1](), raw = typeof d === 'string' ? new TextEncoder().encode(d) : d; if (typeof CompressionStream === 'undefined') return verdict($(el, '.v'), 'warn', 'このブラウザでは、圧縮を試せません。');
        const z = await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(); if (!live) return; const p = z.byteLength / raw.length * 100;
        $(el, '.bars').innerHTML = [['元の大きさ', 100, raw.length], ['gzip のあと', Math.min(100, p), z.byteLength]].map(([n, w, s]) => `<div class="r"><span>${n}</span><div class="tk"><i style="left:0;width:${w}%"></i></div><em>${kb(s)}</em></div>`).join(''); $(el, '.n').textContent = p < 100 ? `元の ${p.toFixed(p < 10 ? 1 : 0)}%` : '小さくならない';
        verdict($(el, '.v'), p < 90 ? 'ok' : 'warn', i === 2 ? '<b>もう詰まっている物は、小さくなりません。</b>写真（JPEG・WebP）や zip は、圧縮の対象から外すのがふつうです。' : i === 1 ? '同じ形のくり返しは、いちばんよく縮みます。' : '<b>HTML・CSS・JavaScript・JSON は、同じ書き方が何度も出る</b>ので、よく縮みます。'); };
      $(el, '.sg').append(seg(GZ.map((x) => x[0]), run, 0).el); return () => { live = false; }; },
    desc:'文字のファイルは、送る前に圧縮すると小さくなります。この見本は<b>本物の gzip</b> を、このブラウザで動かしています。実際は、もっと縮む Brotli（br）や zstd もあり、ブラウザが <code>Accept-Encoding</code> で「使えるよ」と伝えます。',
    prompt:'このサイトの返事が圧縮されているか、curl と Network の画面で確かめる手順を教えて。HTML・CSS・JS・JSON・SVG は br か gzip で送り、写真・動画・zip は圧縮しない設定にして。圧縮の前と後の大きさを表にして。',
    source:[M('HTTP/Guides/Compression', 'HTTP の圧縮'), M('API/CompressionStream', 'CompressionStream'), ['webstatus.dev：Zstandard', 'https://webstatus.dev/features/zstd']], checked:ED },
]);
NX.into('cache', 'キャッシュの事故', [
  { name:'CDN だけ長く覚えさせる（s-maxage）', en:'s-maxage', desc:'<code>s-maxage</code> は、<b>CDN のような皆で使うキャッシュだけ</b>の期限です。<code>max-age=0, s-maxage=600</code> なら、ブラウザは毎回たずね、CDN は10分覚えます。CDN の方は自分で消せるので、更新をすぐ出したいページに向きます。', prompt:'お知らせのページを、CDN では10分覚えさせ、ブラウザには毎回たずねさせて。Cache-Control に s-maxage を使い、更新した時はその URL だけ CDN から消して。ログインした人のページには付けないで。', source:[M('HTTP/Reference/Headers/Cache-Control', 'Cache-Control')], checked:ED },
  { name:'戻るボタンで、前のまま出る（bfcache）', en:'Back/forward cache', desc:'「戻る」を押すと、ブラウザは<b>ページを丸ごと覚えた写し</b>を出すことがあります。速い代わりに、カートの数やログインの状態が古いままになります。<code>pageshow</code> の <code>event.persisted</code> が true なら、写しから戻った印です。', prompt:'商品をカートに入れてから「戻る」を押すと、カートの数が古いまま。bfcache で戻った時だけ（pageshow の event.persisted が true）、数を取り直して。速さを残したいので、bfcache を止める方法（unload や no-store）は使わないで。', code:"addEventListener('pageshow', (e) => {\n  if (e.persisted) refreshCartCount();\n});", source:[['web.dev：bfcache', 'https://web.dev/articles/bfcache']], checked:ED },
]);

/* ================= 通信とCORS / ブラウザの中 / DNS ================= */
NX.into('api', 'API のことば', [
  { name:'返事が来ない時に、あきらめる', en:'AbortSignal.timeout()', desc:'<code>fetch</code> は、決めておかないと長く待ち続けます。<code>signal: AbortSignal.timeout(8000)</code> を付けると、<b>8秒で打ち切り</b>、<code>TimeoutError</code> になります。画面には「時間がかかっています」と「もう一度」を出します。Baseline では広く使える機能です。', prompt:'この fetch に8秒の時間切れを付けて。AbortSignal.timeout を使い、時間切れ・通信できない・サーバーのエラーの3つを分けて、画面の文を変えて。注文の送信は、時間切れでも届いている事があるので、同じ番号（冪等キー）で送り直して。\n【コード】', code:"const res = await fetch('/api/items', {\n  signal: AbortSignal.timeout(8000),\n});\nif (!res.ok) throw new Error(res.status);", source:[M('API/AbortSignal/timeout_static', 'AbortSignal.timeout()'), ['webstatus.dev：AbortSignal.timeout()', 'https://webstatus.dev/features/abortsignal-timeout']], checked:ED },
  { name:'事前確認の回数を減らす', en:'Access-Control-Max-Age', desc:'別のオリジンの API を呼ぶたびに <code>OPTIONS</code> の確認が走ると、往復が2倍になります。サーバーが <code>Access-Control-Max-Age: 600</code> を返すと、<b>10分の間は確認をくり返しません</b>。上限はブラウザごとに決まっています。', prompt:'API を呼ぶたびに OPTIONS が1回ずつ増えて遅い。Access-Control-Max-Age を付けて回数を減らして。許可するメソッドとヘッダーは、実際に使う物だけにして。ブラウザごとの上限も調べて、効く長さにして。', source:[M('HTTP/Reference/Headers/Access-Control-Max-Age', 'Access-Control-Max-Age')], checked:ED },
]);
NX.into('browser', '表示の速さのことば', [
  { name:'大事な画像を先に取る（fetchpriority）', en:'fetchpriority="high"', desc:'ブラウザは、取る順番を自分で決めます。最初に見える大きな写真に <code>fetchpriority="high"</code> を付けると、<b>先に取ってほしい</b>と伝えられます。付けるのは1ページに1つか2つ。全部に付けると、意味がなくなります。', prompt:'最初に見える大きな写真が出るのが遅い。その1枚だけに fetchpriority="high" を付け、loading="lazy" が付いていれば外して。2枚目からのスライドの写真は後回しにして。変える前と後の LCP を、同じ条件で3回ずつ測って。', code:'<img src="top.avif" alt="焼き上がったパン"\n  width="1200" height="675" fetchpriority="high">', source:[['web.dev：Fetch Priority', 'https://web.dev/articles/fetch-priority'], ['webstatus.dev：Fetch priority', 'https://webstatus.dev/features/fetch-priority']], checked:ED },
]);
NX.into('dns', 'DNS のこつ', [
  { name:'証明書のための「持ち主の確認」', en:'HTTP-01 / DNS-01', desc:'無料の証明書を自動でもらう時、<b>そのドメインの持ち主か</b>を確かめられます。決まったファイルを置く方法（HTTP-01）は 80 番の窓口が要ります。TXT レコードを置く方法（DNS-01）は、<code>*.example.com</code> のような<b>まとめた証明書</b>にも使えます。', prompt:'app.example.com と、お客さんごとの *.example.com の証明書を自動で更新したい。HTTP-01 と DNS-01 のどちらが要るかを決めて、手順を書いて。DNS を書きかえる鍵は、証明書用の TXT だけを変えられる権限にして、保存場所も決めて。', source:[["Let's Encrypt：確認の種類", 'https://letsencrypt.org/docs/challenge-types/']], checked:ED },
]);
})();
