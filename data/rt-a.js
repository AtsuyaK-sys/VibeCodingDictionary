/* リアルタイム通信辞典 — A: はじめる / ポーリング / SSE / WebSocket / WebRTC */
(function(){
const { $, $$, esc, seg } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="rt-q" data-i="${i}"><span>${q}</span><div class="rt-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.rt-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
function checklist(el, items, msgs){
  $(el, '.ck').innerHTML = items.map(([t], i) => `<label><input type="checkbox" data-i="${i}"> ${t}</label>`).join('');
  const run = () => { const off = $$(el, '.ck input').filter(x => !x.checked).map(x => items[+x.dataset.i]), heavy = off.filter(x => x[1]);
    verdict($(el, '.res'), heavy.length ? 'bad' : off.length ? 'warn' : 'ok', heavy.length ? msgs[0](heavy[0][0], heavy.length) : off.length ? msgs[1] : msgs[2]); };
  $$(el, '.ck input').forEach(x => x.onchange = run); run();
}
const fmt = (n) => n >= 1e8 ? (n / 1e8).toFixed(1).replace(/\.0$/, '') + ' 億' : n >= 1e4 ? Math.round(n / 1e4).toLocaleString('ja-JP') + ' 万' : Math.round(n).toLocaleString('ja-JP');
window.RTX = { S, C, T, verdict, sorter, checklist, fmt };

/* ================= 1. はじめる ================= */
const WAYS = ['ポーリング', 'SSE', 'WebSocket', 'WebRTC'];
const WQ = [
  ['ChatGPT のように、AI の返事を1文字ずつ画面に出したい', 1, 'サーバーから届くだけの流れなら SSE が簡単。多くの AI の API も、この形で返事を少しずつ送ります。'],
  ['チャットで、送ったメッセージがすぐ相手に届くようにしたい', 2, '両方向にこまめに送り合うので WebSocket が向いています。'],
  ['ブラウザどうしで、ビデオ通話をしたい', 3, '映像と音声は、サーバーを通さずブラウザどうしで送る WebRTC を使います。'],
  ['1日に数回しか変わらない「お知らせ」が、新しく出たか知りたい', 0, 'めったに変わらないなら、数分ごとに聞きに行くポーリングで十分。仕組みが一番かんたんです。'],
  ['株価や試合の点数を、変わったらすぐ画面に出したい（見るだけ）', 1, 'サーバーから一方向に届けば足りるので SSE。切れても自動でつなぎ直してくれます。'],
];
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'チャット・通知・同時編集・ビデオ通話。<b>画面を読みこみ直さなくても、新しい情報がすぐ届く</b>仕組みを、まとめて<b>リアルタイム通信</b>と呼びます。届け方は大きく4つ。<b>どれを選ぶかで、作りやすさと費用が大きく変わります</b>。',
  sections:[
    C('触って理解する', [
      { name:'どの届け方にする？', en:'Pick a transport', h:360, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="rt-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, WQ, WAYS),
        desc:'迷ったら、<b>ポーリング → SSE → WebSocket</b> の順に、足りるかを考えます。後ろほど速くて自由ですが、サーバーの準備と、切れたときの手当てが増えます。<b>映像・音声</b>だけは WebRTC です。',
        prompt:'作りたい物（内容を書く）で、画面の情報をすぐ新しくしたい。ポーリング・SSE・WebSocket・WebRTC のどれが合うか、理由・費用・置き場所（ホスティング）まで比べて提案して。' },
    ], null, true),
    { title:'4つの届け方', note:'どれも、ふつうの Web の仕組み（HTTP）の上に作られています。',
      table:{ head:['届け方', '向き', '向いている物', 'ひとこと'], rows:[
        ['<b>ポーリング</b>', 'ブラウザ → 聞きに行く', 'お知らせ・処理の終わり待ち', '一番かんたん。間隔の分だけ遅れ、聞く回数の分だけお金がかかる'],
        ['<b>SSE</b>（Server-Sent Events）', 'サーバー → ブラウザ', 'AI の返事・通知・株価', 'ふつうの HTTP。切れても自動でつなぎ直す'],
        ['<b>WebSocket</b>', '両方向', 'チャット・ゲーム・同時編集', 'つなぎっぱなしにする。切れたときの手当ては自分で'],
        ['<b>WebRTC</b>', 'ブラウザ ⇄ ブラウザ', 'ビデオ通話・画面共有', '映像や音声を直接送る。つなぐ準備にサーバーが要る'],
      ]}},
    S('言葉', [
      T('リアルタイム', 'Real-time', 'Web では「人が待たされたと感じないくらい速く」届くことを指します。0.1〜1秒くらいが目安で、ミリ秒単位の正確さではありません。'),
      T('プッシュ', 'Push', 'サーバーの方から知らせを送ること。ブラウザが聞きに行く「プル（ポーリング）」の反対です。アプリを閉じていても届く「プッシュ通知」は、また別の仕組みです。'),
      T('つなぎっぱなし', 'Persistent connection', 'SSE や WebSocket は、1本の通信を開けたままにします。サーバーは<b>つないでいる人数分</b>の通信を持ち続けるので、置き場所選びが大事です（「動かす場所と規模」）。', null, ['最重要']),
      T('リアルタイムのサービス', 'Managed realtime', 'Supabase Realtime・Firebase・Ably・Pusher など、つなぎっぱなしの部分を引き受けてくれるサービス。初めてなら、自分でサーバーを持つより安全で早いことが多いです。'),
    ]),
  ]});

/* ================= 2. ポーリング ================= */
TABS.push({ id:'poll', label:'ポーリング', icon:'⟳',
  intro:'<b>ポーリング</b>は、ブラウザが決まった間隔で「新しいのある？」と聞きに行く方法です。仕組みは一番かんたんですが、<b>間隔を短くするほど、聞く回数（＝サーバーの費用）が増えます</b>。',
  sections:[
    C('触って理解する', [
      { name:'間隔と回数のつり合い', en:'Polling cost', h:270, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="rt-ctl"><b>聞く間隔</b><input type="range" class="iv" min="0" max="7" step="1" value="3" aria-label="聞く間隔"><em></em><b>見ている人数</b><input type="range" class="us" min="0" max="5" step="1" value="2" aria-label="見ている人数"><em></em></div><div class="rt-big bg kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const IV = [1, 2, 5, 10, 30, 60, 300, 900], US = [1, 10, 100, 1000, 10000, 100000];
          const run = () => { const iv = IV[+$(el, '.iv').value], us = US[+$(el, '.us').value], p = RTC.poll(iv, us);
            $(el, '.iv').nextElementSibling.textContent = iv >= 60 ? iv / 60 + ' 分' : iv + ' 秒'; $(el, '.us').nextElementSibling.textContent = us.toLocaleString('ja-JP') + ' 人';
            $(el, '.bg').innerHTML = `<div><small>1日に聞く回数</small><b>${fmt(p.perDay)} 回</b></div><div><small>1か月</small><b>${fmt(p.perMonth)} 回</b></div><div><small>届くまでの待ち（平均）</small><b>${p.avgDelay >= 60 ? (p.avgDelay / 60).toFixed(1).replace(/\.0$/, '') + ' 分' : p.avgDelay + ' 秒'}</b></div>`;
            verdict($(el, '.res'), p.perMonth > 1e8 ? 'bad' : p.perMonth > 1e7 ? 'warn' : 'ok', p.perMonth > 1e8 ? `1か月に ${fmt(p.perMonth)} 回。ほとんどの答えは「変わっていません」なのに、無料の枠をすぐ超えます。<b>SSE か WebSocket</b> を考えます。` : p.perMonth > 1e7 ? `1か月に ${fmt(p.perMonth)} 回。サービスの無料の枠や料金を確かめます。間隔を広げるか、届け方を変えます。` : `✓ この程度なら、ポーリングで十分です。仕組みがかんたんで、こわれにくいのが強みです。`); };
          $$(el, 'input').forEach(x => x.oninput = run); run(); },
        desc:'聞く回数は <b>1日の秒数 ÷ 間隔 × 人数</b>。届くまでの待ちは、平均で<b>間隔の半分</b>です。「速く知りたい」と「回数を減らしたい」はつり合いで、人数が増えると一気に苦しくなります。',
        prompt:'このページは今、5秒ごとに新しい注文を取りに行っている（コードを貼る）。見ている人が増えても費用が増えにくいように、間隔の見直しか、SSE への切り替えを提案して。' },
    ], null, true),
    S('ポーリングの工夫', [
      T('見ていないときは止める', 'Page Visibility', '別のタブを見ている間は聞きに行かないようにします（<code>document.visibilityState</code>）。それだけで回数が大きく減ります。', 'このポーリングを、タブが見えていない間は止めて、戻ってきたらすぐ1回聞くようにして。', ['最重要']),
      T('変わっていなければ中身を返さない', 'ETag / 304', 'サーバーが「前と同じ」なら 304（変わりなし）だけ返すと、通信の量が減ります。'),
      T('ロングポーリング', 'Long polling', '聞きに行ったら、新しい物が出るまでサーバーが答えを待ってくれる方式。WebSocket が使えなかった時代の工夫で、今は SSE で足りることが多いです。'),
      T('処理の終わりを待つ', 'Job status', '動画の変換や AI の重い処理など「終わったら知りたい」だけなら、ポーリングがかんたんで確実です。間隔は、だんだん広げます（1秒 → 2秒 → 5秒）。'),
      T('TanStack Query などの再取得', 'refetchInterval', 'React なら TanStack Query・SWR の「何秒ごとに取り直す」設定で、ポーリングを数行で書けます。'),
    ]),
  ]});

/* ================= 3. SSE ================= */
const SSE0 = ': つながりを保つための注釈\nevent: price\ndata: {"code":"7203","yen":2841}\nid: 101\n\ndata: こんにちは\ndata: 2行目もつながります\nid: 102\n\nretry: 5000\n\nevent: done\ndata: 終わり\n';
TABS.push({ id:'sse', label:'SSE', icon:'⇣',
  intro:'<b>SSE（Server-Sent Events）</b>は、サーバーからブラウザへ、<b>文字の流れ</b>で知らせを送り続ける仕組みです。ふつうの HTTP なので作りやすく、<b>切れても自動でつなぎ直します</b>。AI の返事が少しずつ表示されるのも、多くがこの形です。',
  sections:[
    C('触って理解する', [
      { name:'イベントの流れを読む', en:'Event stream format', h:390, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="rt-two"><textarea class="kt-in mono rt-src src" spellcheck="false" aria-label="サーバーが送る文字（text/event-stream）"></textarea><div class="rt-evs ev kt-scroll"></div></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const src = $(el, '.src'); src.value = SSE0;
          const run = () => { const r = RTC.sseParse(src.value);
            $(el, '.ev').innerHTML = (r.events.map((e, i) => `<div><span class="nm">${esc(e.event)}</span>${e.id ? `<span class="id">id ${esc(e.id)}</span>` : ''}<pre>${esc(e.data)}</pre></div>`).join('') || '<p>まだイベントはありません。</p>') + r.notes.map(n => `<div class="${n.kind}"><small>${n.line} 行目：${n.kind === 'comment' ? '注釈（無視される）' : esc(n.text)}</small></div>`).join('');
            verdict($(el, '.res'), r.pending ? 'warn' : 'ok', `<b>${r.events.length} 件</b>のイベントを受け取りました。${r.lastId ? `つなぎ直すときは <code>Last-Event-ID: ${esc(r.lastId)}</code> を付けて、続きから送ってもらえます。` : ''}${r.retry != null ? `つなぎ直すまで ${r.retry / 1000} 秒待ちます。` : ''}${r.pending ? '<br>最後のイベントは、<b>空行がまだ来ていない</b>ので届いていません。' : ''}`); };
          src.oninput = run; run(); },
        desc:'1つのイベントは <code>data:</code> などの行の集まりで、<b>空行</b>で区切ります。<code>event:</code> は種類、<code>id:</code> は番号、<code>retry:</code> はつなぎ直すまでの待ち（ミリ秒）、<code>:</code> で始まる行は注釈です。サーバーは <code>Content-Type: text/event-stream</code> で返します。左の文字を書きかえて試せます。',
        prompt:'Node.js（Express）で SSE のエンドポイントを作って。15秒ごとに注釈の行を送って切れないようにし、id を付けて、つなぎ直したときは Last-Event-ID の続きから送るようにして。ブラウザ側の EventSource のコードも書いて。' },
    ], null, true),
    S('SSE の要点', [
      T('EventSource', 'EventSource', 'ブラウザで SSE を受け取る道具。<code>new EventSource("/events")</code> と書くだけで、切れたときも自動でつなぎ直します。', null, ['最重要']),
      T('Last-Event-ID', 'Last-Event-ID', 'つなぎ直すとき、ブラウザは最後に受け取った id をこの見出しで送ります。サーバーがそれを見て続きから送れば、取りこぼしがなくなります。'),
      T('同時につなげる数の上限', 'HTTP/1.1 limit', 'HTTP/2 を使っていないと、1つのブラウザから同じサイトへは<b>6本まで</b>しか開けません。タブをたくさん開くと、つながらないタブが出ます。今のホスティングの多くは HTTP/2 以上です。'),
      T('AI の返事の流し方', 'Streaming responses', 'Claude などの AI の API は、返事を SSE の形で少しずつ返せます。そのまま画面に流すと、待ち時間が短く感じられます（<a href="ai-integration.html">AI組み込み辞典</a>）。'),
      T('fetch で読む', 'fetch + ReadableStream', 'EventSource は GET しか使えず、見出し（Authorization など）も付けられません。POST で送って SSE で受けたいときは、<code>fetch</code> で少しずつ読みます。'),
      T('途中のプロキシがためこむ', 'Buffering', 'サーバーの前の中継（nginx など）が返事をためこむと、少しずつ届きません。中継の設定でためこみを切ります。'),
    ]),
  ]});

/* ================= 4. WebSocket ================= */
const CODES = Object.keys(RTC.CLOSE);
TABS.push({ id:'ws', label:'WebSocket', icon:'⇅',
  intro:'<b>WebSocket</b> は、1本の通信をつなぎっぱなしにして、<b>両方向から好きなときに</b>送り合う仕組みです。速くて自由ですが、<b>切れたときにつなぎ直す</b>・<b>切れている間のメッセージを取り戻す</b>のは、自分で作る必要があります。',
  sections:[
    C('触って理解する', [
      { name:'つなぎ直す間隔をずらす', en:'Backoff & jitter', h:360, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="rt-k">間隔</b><span class="s1"></span></div><div class="rt-bk bk"></div><div class="kt-row"><b class="rt-k">1000 人が同時に切れたら、1回目はいつ来る？</b></div><div class="rt-hist hs kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const MODES = ['毎回1秒', '倍にしていく', '倍＋ゆらぎ'];
          const run = (m) => { const d = m === 0 ? [1, 1, 1, 1, 1, 1] : RTC.backoff(6, 1, 30, m === 2, 3), h = RTC.herd(1000, 1, m === 2, 11, 0.1), mx = Math.max(...d);
            $(el, '.bk').innerHTML = d.map((x, i) => `<div><small>${i + 1}回目</small><i style="width:${Math.max(4, x / mx * 100)}%"></i><b>${x} 秒</b></div>`).join('');
            $(el, '.hs').innerHTML = h.hist.map((n, i) => `<div title="${(i / 10).toFixed(1)} 秒：${n} 人"><em>${n || ''}</em><i style="height:${n / 10}%"></i><small>${i % 5 === 0 ? (i / 10).toFixed(1) + '秒' : ''}</small></div>`).join('');
            verdict($(el, '.res'), m === 2 ? 'ok' : 'bad', m === 0 ? 'サーバーが落ちている間も、全員が<b>毎秒</b>つなぎに来ます。直った瞬間に 1000 人が殺到し、また落ちます。' : m === 1 ? '間隔は広がりますが、<b>全員が同じ時刻</b>につなぎ直すので、山は残ります。' : `✓ 間隔を倍にしながら<b>少しずつずらす</b>と、山が平らになります（一番高い所が ${h.peak} 人）。`); };
          $(el, '.s1').replaceWith(seg(MODES, run, 2).el); },
        desc:'切れたらすぐつなぎ直すのは、まちがいの元です。<b>指数バックオフ</b>（1秒・2秒・4秒…と倍にして、上限で止める）に、<b>ゆらぎ（ジッター）</b>を加えて、みんなの時刻をずらします。そうしないと、サーバーが直った瞬間に全員が殺到して、また落ちます。',
        prompt:'このWebSocket のクライアント（コードを貼る）に、切れたときのつなぎ直しを付けて。指数バックオフ（上限30秒）とゆらぎを入れ、つながったら回数を0に戻し、ページが見えていない間は試さないようにして。' },
      { name:'閉じたときの番号', en:'Close codes', h:300, tags:['体験'],
        demo:'<div class="kt"><div class="kt-row"><span class="s1"></span></div><div class="rt-code cd kt-grow"></div></div>',
        init:(el) => { $(el, '.s1').replaceWith(seg(CODES, i => { const [n, cls, t] = RTC.CLOSE[CODES[i]]; $(el, '.cd').innerHTML = `<b class="${cls}">${CODES[i]}</b><div><strong>${n}</strong><p>${t}</p></div>`; }).el); },
        desc:'WebSocket が閉じると、<code>close</code> のイベントで<b>番号（code）</b>が分かります。1006 は「何も言わずに切れた」で、ネットの切断やサーバーの落ちのときに出ます。<b>1008 のように、つなぎ直しても同じ結果になる番号</b>では、つなぎ直しをやめてログインし直してもらいます。',
        prompt:null },
    ], null, true),
    S('WebSocket の要点', [
      T('ハンドシェイク', 'Upgrade handshake', '最初はふつうの HTTP で「WebSocket に切り替えたい（Upgrade）」と頼み、サーバーが <code>101 Switching Protocols</code> と答えると切り替わります。'),
      T('wss:// を使う', 'wss://', 'HTTPS のページからは、暗号化した <code>wss://</code> でないとつながりません。<code>ws://</code> は手元の試しだけにします。', null, ['最重要']),
      T('合図で生きているか確かめる', 'Ping / heartbeat', '何も送らない時間が続くと、途中の機器が通信を切ることがあります。数十秒ごとに小さな合図を送り合い、返事がなければ切れたとみなします。'),
      T('取りこぼしを取り戻す', 'Resume', '切れている間のメッセージは届きません。各メッセージに番号を付け、つなぎ直したら「何番から後をください」と頼む仕組みにします。'),
      T('つないだ時にログインを確かめる', 'Auth on connect', 'つなぐときにトークンを確かめ、届いたメッセージも毎回「この人が送ってよいか」を確かめます。ブラウザから来たメッセージは信用しません（<a href="security.html">セキュリティ辞典</a>）。', null, ['注意']),
      T('Socket.IO', 'Socket.IO', 'つなぎ直し・部屋分け・合図をまとめた人気のライブラリ（4.x）。<b>WebSocket そのものではない</b>ので、Socket.IO のクライアントはふつうの WebSocket サーバーにはつながりません。両方をそろえます。'),
      T('WebTransport', 'WebTransport', 'HTTP/3 を使う新しい双方向の仕組み。2026年に主なブラウザがそろって対応しましたが、サーバーの準備がまだ少ないので、今は WebSocket が無難です。'),
    ]),
  ]});

/* ================= 5. WebRTC ================= */
const NAT = [['open', '直接届く'], ['nat', '家のルーター'], ['sym', '厳しい NAT'], ['block', 'UDP 禁止']];
TABS.push({ id:'webrtc', label:'WebRTC', icon:'🎥',
  intro:'<b>WebRTC</b> は、ブラウザどうしが<b>直接</b>映像・音声・データを送り合う仕組みです。ただし「直接つながる」までに、<b>相手の住所を教え合うサーバー（シグナリング）</b>と、ルーターを越えるための <b>STUN・TURN</b> が必要です。',
  sections:[
    C('触って理解する', [
      { name:'どの道でつながる？', en:'NAT traversal', h:330, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="rt-k">Aさんの場所</b><span class="s1"></span></div><div class="kt-row"><b class="rt-k">Bさんの場所</b><span class="s2"></span></div><div class="rt-path pt kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { let a = 'nat', b = 'nat';
          const run = () => { const r = RTC.natPath(a, b), L = { direct:'直接', stun:'STUN で住所を調べて直接', maybe:'直接（失敗したら TURN）', turn:'TURN サーバーが中継' };
            $(el, '.pt').innerHTML = `<div class="p ${r.path}"><span>👤 A</span><i>${r.path === 'turn' ? '── 🛰 TURN ──' : r.path === 'maybe' ? '─ ─ ─ ─ ─' : '────────'}</i><span>B 👤</span></div><b>${L[r.path]}</b>`;
            verdict($(el, '.res'), r.path === 'turn' ? 'warn' : 'ok', r.note + (r.path !== 'direct' ? '<small>どの場合も、最初に住所を教え合う<b>シグナリング</b>のサーバーは要ります。</small>' : '')); };
          $(el, '.s1').replaceWith(seg(NAT.map(x => x[1]), i => { a = NAT[i][0]; run(); }, 1).el);
          $(el, '.s2').replaceWith(seg(NAT.map(x => x[1]), i => { b = NAT[i][0]; run(); }, 1).el); run(); },
        desc:'家や会社のネットは、ルーターの <b>NAT</b> の内側にあり、外から直接は届きません。<b>STUN</b> で「外から見た自分の住所」を調べて交換すれば、多くは直接つながります。会社や携帯回線の<b>厳しい NAT</b> では直接つながらず、<b>TURN</b> サーバーが中継します。TURN は映像を全部通すので、<b>通信の費用がかかります</b>。',
        prompt:'WebRTC で1対1のビデオ通話を作りたい。シグナリングには WebSocket を使い、STUN と TURN の設定も入れて。TURN の認証情報はサーバーで短い期限付きに発行して、ブラウザのコードに直接書かないようにして。' },
    ], null, true),
    S('WebRTC の言葉', [
      T('シグナリング', 'Signaling', 'つながる前に「どんな映像を送れるか（SDP）」と「住所の候補（ICE）」を交換する段階。WebRTC 自体は方法を決めていないので、WebSocket などで自分で作ります。', null, ['最重要']),
      T('ICE', 'ICE', 'つながる道の候補を集めて、順に試して、つながる道を選ぶ仕組み。候補には、手元の住所・STUN で調べた住所・TURN の中継があります。'),
      T('STUN と TURN', 'STUN / TURN', 'STUN は住所を調べるだけで軽い。TURN は通信を全部中継するので重く、費用がかかります。公開の無料 STUN はありますが、TURN は自分で用意するかサービスを使います。'),
      T('3人以上なら SFU', 'SFU', '全員が全員に送ると、人数が増えると回線が足りません。中継のサーバー（SFU）に1本送り、SFU が配る形にします。LiveKit などのサービスや、オープンソースがあります。'),
      T('データチャンネル', 'RTCDataChannel', '映像だけでなく、文字やファイルもブラウザどうしで送れます。対戦ゲームなどに使えます。'),
      T('カメラとマイクの許可', 'getUserMedia', 'HTTPS のページで、利用者の許可があるときだけ使えます。許可を断られたときの画面も用意します。'),
    ]),
  ]});

VD.annotate(TABS, {
  'イベントの流れを読む': { source:[['MDN Using server-sent events', 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events'], ['HTML Standard（Server-sent events）', 'https://html.spec.whatwg.org/multipage/server-sent-events.html']], checked:'2026年12月15日' },
  '同時につなげる数の上限': { source:[['MDN Using server-sent events', 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events']], checked:'2026年12月15日' },
  '閉じたときの番号': { source:[['RFC 6455（The WebSocket Protocol）7.4.1 節', 'https://www.rfc-editor.org/rfc/rfc6455#section-7.4.1']], checked:'2026年12月15日' },
  'Socket.IO': { source:[['Socket.IO の説明（v4）', 'https://socket.io/docs/v4/']], checked:'2026年12月15日' },
  'WebTransport': { source:[['MDN WebTransport API', 'https://developer.mozilla.org/en-US/docs/Web/API/WebTransport_API']], checked:'2026年12月15日' },
  'どの道でつながる？': { source:[['MDN Introduction to WebRTC protocols', 'https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols']], checked:'2026年12月15日', verify:'NAT の種類と結果は、考え方をつかむための単純な見本です。実際は TURN を用意しておくのが安全です。' },
});
})();
