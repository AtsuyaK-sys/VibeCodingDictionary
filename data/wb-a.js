/* Webのしくみ辞典 — A: 表示までの旅 / DNS / HTTP / HTTPS / Cookieと保存 */
(function(){
const { $, $$, esc, seg, seq, tbl } = KIT;
const W = WBC;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
const opts = (a, v) => a.map(x => Array.isArray(x) ? `<option value="${esc(x[0])}" ${x[0] === v ? 'selected' : ''}>${esc(x[1])}</option>` : `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('');
const fall = (list, total) => list.map(x => `<div class="r"><span title="${esc(x.n)}">${esc(x.n)}</span><div class="tk"><i class="${x.k || ''}" style="left:${x.s / total * 100}%;width:${x.ms / total * 100}%"></i></div><em>${Math.round(x.ms)}ms</em></div>`).join('');
window.WBX = { S, C, T, verdict, opts, fall };

/* ================= 1. 表示までの旅 ================= */
const UC = { protocol:['#7c3aed', '約束ごと（スキーム）', 'どの方式で話すか。<code>https</code> は暗号化された HTTP。'], host:['#0d9488', 'ホスト名', 'どのサーバーか。DNS で番号（IPアドレス）に変わる。'], port:['#ea580c', 'ポート', 'サーバーの「窓口の番号」。https は 443、http は 80 なら省略できる。'], path:['#2563eb', 'パス', 'サーバーの中の、どのページ・データか。'], query:['#db2777', 'クエリ', '<code>?</code> から後ろの追加の条件。<code>&amp;</code> で区切る。'], hash:['#64748b', 'ハッシュ', 'ページの中の位置。<b>サーバーには送られない</b>。'] };
const URLS = ['https://shop.example.com:8443/items/42?color=red&size=M#review', 'https://example.com/', 'http://localhost:3000/api/todos?done=true', 'https://example.com/検索?q=りんご ジャム'];
TABS.push({ id:'journey', label:'表示までの旅', icon:'🧭',
  intro:'URL を入れて Enter を押してから、ページが見えるまでの<b>1秒足らずの旅</b>を追います。途中で何が起きているかを知ると、「遅い」「つながらない」「表示がおかしい」ときに、<b>どこを見ればよいか</b>が分かります。用語だけ知りたいときは <a href="glossary.html#web">開発用語辞典</a>、公開の手順は <a href="deploy.html">公開のしかた辞典</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'URL を押してから見えるまで', en:'From URL to pixels', h:380, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="wb-chk"><label><input type="checkbox" data-k="again"> 2回目の訪問</label><label><input type="checkbox" data-k="cdn"> 近くの CDN から届ける</label><label><input type="checkbox" data-k="h3"> HTTP/3 でつなぐ</label></div><div class="wb-wf out"></div><div class="kt-row"><span class="kt-lbl">見えるまで</span><span class="wb-big tt"></span><span class="kt-lbl df"></span></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const base = W.journey({}).total; const draw = () => { const o = {}; $$(el, 'input').forEach(i => o[i.dataset.k] = i.checked); const j = W.journey(o); $(el, '.out').innerHTML = fall(j.list, base); $(el, '.tt').textContent = j.total + 'ms'; $(el, '.df').textContent = j.total < base ? `最初より ${base - j.total}ms 短い` : ''; $(el, '.nt').innerHTML = o.again ? '2回目は、名前の番号もつなぎ目もファイルも<b>覚えている</b>ので、多くの手順を飛ばせます。' : o.cdn ? '近い場所から届くと、<b>往復の時間</b>が短くなります。往復は何度もあるので効果が大きくなります。' : o.h3 ? 'HTTP/3 は、接続と暗号化の準備を<b>1往復でまとめて</b>済ませます。' : '上から順に進みます。<b>前が終わらないと次に進めない</b>手順が多いので、1つ遅いと全部が遅れます。'; }; $$(el, 'input').forEach(i => i.onchange = draw); draw(); },
        desc:'数字は、しくみを見るための例です。実際の時間は、次のタブ以降の「本物を見る」や、開発者ツールの Network で確かめられます。',
        prompt:'このサイトの表示が遅いです。DNS・接続・最初の返事（TTFB）・ファイルの受け取り・描画のどこに時間がかかっているかを切り分ける手順を、開発者ツールの画面のどこを見るかまで含めて教えて。それぞれの場合の直し方も書いて。' },
      { name:'URL を分解する', en:'Anatomy of a URL', h:430, wide:true, tags:['体験','基本'],
        demo:'<div class="kt"><div class="wb-ctl"><b>URL</b><input type="text" class="u" aria-label="URL" spellcheck="false"></div><div class="sg"></div><div class="wb-url v"></div><div class="wb-kv kv"></div></div>',
        init:(el) => { const draw = () => { let u; try{ u = new URL($(el, '.u').value); if (!/^https?:$/.test(u.protocol)) throw 0; }catch(e){ $(el, '.v').innerHTML = ''; $(el, '.kv').innerHTML = '<b>—</b><span>URL の形になっていません。<code>https://</code> から書いてください。</span>'; return; }
            const part = [['protocol', u.protocol + '//'], ['host', u.hostname], ['port', u.port ? ':' + u.port : ''], ['path', u.pathname], ['query', u.search], ['hash', u.hash]];
            $(el, '.v').innerHTML = part.filter(p => p[1]).map(([k, t]) => `<span style="--c:${UC[k][0]}">${esc(t)}</span>`).join('');
            const q = [...u.searchParams].map(([a, b]) => `${esc(a)} ＝ ${esc(b)}`).join('、');
            $(el, '.kv').innerHTML = part.map(([k, t]) => `<b style="--c:${UC[k][0]}"><i></i>${UC[k][1]}</b><span>${t ? `<code>${esc(t)}</code>` : k === 'port' ? `<small>省略（${u.protocol === 'https:' ? 443 : 80}）</small>` : '<small>なし</small>'} ${k === 'query' && q ? `<small>（${q}）</small>` : ''}<br><small>${UC[k][2]}</small></span>`).join(''); };
          $(el, '.u').oninput = draw; $(el, '.sg').append(seg(['買い物サイト', '省略した形', '自分のPC', '日本語入り'], (i) => { $(el, '.u').value = URLS[i]; draw(); }, 0).el); },
        desc:'日本語や空白は、<code>%E6%A4%9C…</code> のような記号に変わって送られます（URL エンコード）。クエリにパスワードや個人情報を入れると、<b>履歴やサーバーの記録に残る</b>ので避けます。',
        prompt:'検索画面の条件（キーワード・分類・ページ番号）を URL のクエリに入れて、URL を共有すると同じ結果が開けるようにして。日本語や & を含む値も正しく扱い（URLSearchParams を使う）、個人情報は URL に入れないで。' },
      { name:'クライアントとサーバー', en:'Client & server', h:380, tags:['基本'],
        demo:'<div class="sx" style="position:absolute;inset:0"></div>',
        init:(el) => seq($(el, '.sx'), { actors:[{ icon:'🧑', label:'あなた' }, { icon:'🌐', label:'ブラウザ' }, { icon:'🖥', label:'サーバー' }, { icon:'🗄', label:'データベース' }], steps:[{ f:0, t:1, label:'URL を入れる' , note:'あなたが頼むのは<b>ブラウザ</b>。ブラウザが代わりに通信します。' }, { f:1, t:2, label:'GET /items', note:'ブラウザ（クライアント）が、サーバーに<b>お願い（リクエスト）</b>を送ります。' }, { f:2, t:3, label:'商品を探す', note:'サーバーが、必要ならデータベースに聞きます。<b>ブラウザは直接データベースに触りません</b>。' }, { f:3, t:2, label:'商品の一覧', dash:true, note:'データベースの返事。' }, { f:2, t:1, label:'200 OK＋HTML', dash:true, good:true, note:'サーバーが<b>返事（レスポンス）</b>を返します。番号 200 は「成功」。' }, { f:1, t:2, label:'GET /style.css', note:'HTML の中に書かれた CSS・JS・画像を、<b>追加で</b>お願いします。1ページで何十回も通信します。' }, { f:2, t:1, label:'200 OK＋CSS', dash:true, note:'返事。' }, { f:1, t:0, label:'画面に表示', good:true, note:'HTML・CSS・画像がそろって、画面に描かれます。' }] }),
        desc:'いつも<b>ブラウザから話しかけ、サーバーが答える</b>のが基本です。サーバーから先に話しかけることは（特別な方法を除いて）できません。' },
    ], null, true),
    S('旅の登場人物', [
      T('IPアドレス', 'IP address', 'コンピューターの番号。<code>203.0.113.10</code>（IPv4）や <code>2001:db8::1</code>（IPv6）。名前（ドメイン）を DNS でこの番号に変えてから通信します。', null, ['基本']),
      T('ポート番号', 'Port', '1台の中の窓口。Web は 443（https）・80（http）。開発中の <code>localhost:3000</code> の 3000 もこれです。「ポートが使用中」は、別のプログラムが同じ窓口を使っている状態。'),
      T('localhost', 'localhost', '自分のパソコン自身（<code>127.0.0.1</code>）。ほかの人の画面で <code>localhost</code> を開いても、<b>その人のパソコン</b>を見に行くだけです。', null, ['よくある失敗']),
      T('往復の時間（RTT）', 'Round-trip time', '信号が行って戻る時間。光の速さにも限界があるので、遠いサーバーほど長くなります。日本とアメリカ東海岸の間なら、数字を聞かなくても<b>0.1秒以上</b>は見込みます。'),
      T('TTFB', 'Time to first byte', '最初の1文字が届くまでの時間。長ければ、<b>サーバーの処理</b>か<b>距離</b>が原因です。'),
      T('ルーター・プロキシ・CDN', 'In between', 'ブラウザとサーバーの間には、家のルーター、会社のプロキシ、CDN などが入ります。「会社からだけ開けない」は、この途中が原因のことがあります。', '会社のネットワークからだけこのサイトが開けません。プロキシ・DNS・ファイアウォール・証明書のどれが原因かを、設定を変えずに切り分ける確認手順を教えて。'),
      T('TCP と UDP', 'TCP / UDP', 'TCP は届いたか確かめながら送る（書留）。UDP は確かめずに速く送る（はがき）。HTTP/3 は UDP の上に、新しい確かめ方（QUIC）を載せています。'),
      T('リダイレクト', 'Redirect', '「こちらへ移りました」という返事（301・302・307・308）。何度も続くと、その分だけ往復が増えます。'),
    ]),
  ]});

/* ================= 2. DNS ================= */
const TTLS = [[60, '1分'], [300, '5分'], [3600, '1時間'], [86400, '1日']];
const dur = (s) => s < 60 ? s + '秒' : s < 3600 ? Math.round(s / 60) + '分' : (Math.round(s / 360) / 10) + '時間';
const A4 = [{ icon:'🌐', label:'ブラウザ' }, { icon:'📒', label:'DNSリゾルバー' }, { icon:'🗺', label:'ルート・.com' }, { icon:'🏢', label:'example.com の DNS' }];
const DNSQ = [
  [{ f:0, t:0, label:'覚えている？', note:'まず自分（ブラウザとパソコン）の記憶を見ます。ありません。' }, { f:0, t:1, label:'www.example.com は？', note:'プロバイダーなどの「リゾルバー」に聞きます。' }, { f:1, t:2, label:'.com の担当は？', note:'リゾルバーは、世界の入口（ルート）から順に聞きます。' }, { f:2, t:1, label:'example.com はあちら', dash:true, note:'「その名前の担当はこの DNS サーバーです」と教わります。' }, { f:1, t:3, label:'www の番号は？', note:'担当の DNS サーバー（あなたが設定した所）に聞きます。' }, { f:3, t:1, label:'203.0.113.10（TTL 300）', dash:true, note:'番号と、<b>覚えておいてよい秒数（TTL）</b>が返ります。' }, { f:1, t:0, label:'203.0.113.10', dash:true, good:true, note:'リゾルバーもブラウザも、TTL の間これを覚えます。' }],
  [{ f:0, t:0, label:'覚えている？', note:'まず自分の記憶を見ます。期限切れでした。' }, { f:0, t:1, label:'www.example.com は？', note:'リゾルバーに聞きます。' }, { f:1, t:0, label:'203.0.113.10（記憶から）', dash:true, good:true, note:'リゾルバーが覚えていたので、<b>世界中に聞かずに</b>すぐ返ります。ほかの人が先に聞いていても同じです。' }],
  [{ f:0, t:1, label:'ww.example.com は？', note:'打ち間違えた名前を聞きます。' }, { f:1, t:3, label:'ww の番号は？', note:'担当の DNS サーバーまで聞きに行きます。' }, { f:3, t:1, label:'そんな名前はない（NXDOMAIN）', dash:true, bad:true, note:'「ない」という答えが返ります。' }, { f:1, t:0, label:'NXDOMAIN', dash:true, bad:true, note:'ブラウザは「サーバーの IP アドレスが見つかりません」と表示します。<b>「ない」という答えもしばらく覚えられる</b>ので、設定直後は少し待ちます。' }],
];
TABS.push({ id:'dns', label:'DNS', icon:'📒',
  intro:'<b>DNS</b> は、<code>example.com</code> のような<b>名前を、コンピューターの番号（IPアドレス）に変える電話帳</b>です。世界中に分散していて、答えは<b>しばらく覚えておかれます</b>。「設定を変えたのに反映されない」のは、この記憶（キャッシュ）のためです。設定する値の具体例は <a href="deploy.html#domain">公開のしかた辞典「ドメインとDNS」</a> にあります。',
  sections:[
    C('触って理解する', [
      { name:'名前から番号を調べる道のり', en:'DNS resolution', h:440, wide:true, tags:['体験','最重要'],
        demo:'<div style="position:absolute;inset:0;display:flex;flex-direction:column"><div class="sg" style="padding:10px 44px 0 12px"></div><div class="sx" style="position:relative;flex:1;min-height:0"></div></div>',
        init:(el) => { let stop; $(el, '.sg').append(seg(['はじめて', '覚えているとき', '名前の打ち間違い'], (i) => { if (stop) stop(); stop = seq($(el, '.sx'), { actors:A4, steps:DNSQ[i] }); }, 0).el); return () => stop && stop(); },
        desc:'あなたが設定するのは、いちばん右の「example.com の DNS」です。そこを変えても、途中で覚えている人には、<b>期限（TTL）が切れるまで</b>古い番号が返ります。',
        prompt:'ドメイン【example.com】の DNS を【移行元】から【移行先】に変えます。メール（MX・SPF・DKIM）を止めずに移す手順を、①事前に TTL を短くする、②レコードの一覧を控える、③切り替え、④確認、⑤元に戻す方法、の順に書いて。' },
      { name:'変更が行き渡るまで', en:'TTL & propagation', h:400, tags:['体験','よくある失敗'],
        demo:'<div class="kt"><div class="kt-row"><span class="kt-lbl">TTL（覚えておく時間）</span><span class="sg"></span></div><div class="wb-ctl"><b>変更してから</b><input type="range" class="t" min="0" max="100" value="20" aria-label="変更してからの時間"></div><div class="wb-big tt"></div><div class="wb-res rs"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { let k = 2; const P = [['Aさん', .1], ['Bさん', .5], ['Cさん', .9]]; const draw = () => { const ttl = TTLS[k][0], e = +$(el, '.t').value / 100 * ttl; $(el, '.tt').textContent = dur(Math.round(e)) + ' 後'; const n = P.map(p => W.seesNew(ttl, p[1], e)); $(el, '.rs').innerHTML = P.map((p, i) => `<div class="${n[i] ? 'n' : 'o'}"><b>${p[0]}</b>${n[i] ? '新しいサーバー' : '古いサーバー'}</div>`).join(''); const c = n.filter(Boolean).length; verdict($(el, '.nt'), c === 3 ? 'ok' : 'warn', c === 3 ? '全員が新しいサーバーを見ています。ここまで待ってから、古いサーバーを止めます。' : '人によって<b>見える先が違います</b>。前に覚えた時刻が違うからです。この間は、古いサーバーも動かしたままにします。'); };
          $(el, '.t').oninput = draw; $(el, '.sg').append(seg(TTLS.map(t => t[1]), (i) => { k = i; draw(); }, 2).el); },
        desc:'切り替えの<b>前の日までに TTL を短く</b>（例：5分）しておくと、当日は早く切り替わります。TTL を短くする変更そのものも、<b>元の TTL の間は</b>行き渡りません。' },
      { name:'本物の DNS を調べる', en:'Live DNS lookup', h:400, tags:['体験','通信あり'],
        demo:'<div class="kt"><div class="wb-ctl"><b>名前</b><input type="text" class="d" value="example.com" aria-label="ドメイン名" spellcheck="false" autocapitalize="off"><b>種類</b><select class="y" aria-label="レコードの種類"></select></div><div class="kt-row"><button type="button" class="kt-btn pri sm go">調べる</button><span class="kt-lbl">Google の公開 DNS に問い合わせます</span></div><div class="kt-tblwrap out"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { $(el, '.y').innerHTML = opts(['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS']); let dead = false, run = 0; const nt = $(el, '.nt'); verdict(nt, '', '「調べる」を押すと、<b>入力した名前が Google に送られます</b>。社内だけの名前は入れないでください。');
          $(el, '.go').onclick = async () => { const id = ++run, n = $(el, '.d').value.trim().replace(/^https?:\/\//, '').replace(/[/?#:].*$/, ''), y = $(el, '.y').value; if (!/^[^\s]+\.[^\s]+$/.test(n)){ verdict(nt, 'bad', '<code>example.com</code> のようなドメイン名を入れてください。'); return; } verdict(nt, '', '調べています…'); $(el, '.out').innerHTML = '';
            try{ const c = new AbortController(), tm = setTimeout(() => c.abort(), 8000); const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(n)}&type=${y}`, { signal:c.signal }); clearTimeout(tm); if (!r.ok) throw new Error(r.status); const j = await r.json(); if (dead || id !== run) return;
              const a = j.Answer || []; const TY = { 1:'A', 2:'NS', 5:'CNAME', 15:'MX', 16:'TXT', 28:'AAAA' }; $(el, '.out').innerHTML = a.length ? tbl(['種類', '値', '残り秒数'], a.map(x => [TY[x.type] || String(x.type), x.data.length > 60 ? x.data.slice(0, 60) + '…' : x.data, x.TTL])) : ''; verdict(nt, j.Status === 0 && a.length ? 'ok' : 'warn', j.Status === 3 ? '<b>NXDOMAIN</b>：その名前はありません。' : j.Status !== 0 ? `うまく調べられませんでした（コード ${j.Status}）。` : a.length ? `${a.length} 件の答え。残り秒数は、<b>もう一度調べると減っていく</b>ことがあります。` : 'この種類のレコードはありません（名前そのものはあります）。');
            }catch(e){ if (!dead && id === run) verdict(nt, 'bad', '調べられませんでした。オフラインか、ネットワークで止められている可能性があります。'); } };
          return () => { dead = true; }; },
        desc:'自分のパソコンで調べるなら <code>nslookup example.com</code>（Windows）や <code>dig example.com</code>（Mac・Linux）。値を見比べると「DNS が変わったか」「サーバーの問題か」を切り分けられます。' },
    ], null, true),
    { title:'レコードの種類', note:'設定する値は、使うサービスの管理画面の表示を優先してください。',
      table:{ head:['種類', '意味', '例', '使う場面'], rows:[
        ['A', '名前 → IPv4 の番号', '<code>203.0.113.10</code>', 'サーバーの番号が決まっているとき'], ['AAAA', '名前 → IPv6 の番号', '<code>2001:db8::10</code>', '古い値が残ると「一部の人だけ開けない」原因に'], ['CNAME', '名前 → 別の名前', '<code>site.example.net</code>', '<code>www</code> などのサブドメイン（ルートには使えない）'], ['MX', 'メールの受け取り先', '<code>10 mail.example.com</code>', '独自ドメインのメール'], ['TXT', '文字のメモ', '<code>v=spf1 …</code>', '所有の確認、なりすましメール対策（SPF・DKIM・DMARC）'], ['NS', '担当の DNS サーバー', '<code>ns1.example.net</code>', 'DNS の管理を別の会社に移すとき'], ['CAA', '証明書を出してよい会社', '<code>0 issue "letsencrypt.org"</code>', '証明書の発行が失敗するときに確認'], ['HTTPS（SVCB）', 'つなぎ方の案内', '<code>1 . alpn="h3,h2"</code>', 'HTTP/3 を使えることなどを先に知らせる'],
      ] } },
    S('DNS のこつ', [
      T('ネームサーバーを移すと全部が移る', 'Moving NS', 'NS を変えると、<b>メールの設定も含めて全部</b>の管理が移ります。先にすべてのレコードを新しい側へ写します。', null, ['最重要']),
      T('hosts ファイル', 'hosts file', '自分のパソコンだけの電話帳。移行の前に新しいサーバーを確かめるのに使えますが、<b>消し忘れ</b>が「自分だけ開けない」原因になります。', null, ['注意']),
      T('パソコンの記憶を消す', 'Flush cache', 'Windows は <code>ipconfig /flushdns</code>。それでも途中のリゾルバーの記憶は消せません。'),
      T('暗号化した DNS', 'DoH / DoT', 'DNS の問い合わせも暗号化できます（DNS over HTTPS など）。会社や学校では、決まりで使えないことがあります。'),
      T('なりすましメールを防ぐ', 'SPF / DKIM / DMARC', '独自ドメインでメールを送るなら、3つの TXT レコードを設定します。未設定だと、迷惑メールに入りやすくなります。', '独自ドメイン【example.com】から【送信サービス名】でメールを送ります。SPF・DKIM・DMARC の設定手順と、DMARC を様子見（p=none）から始めて強める段階を教えて。既にある SPF を2つにしない書き方も。'),
    ]),
  ]});

/* ================= 3. HTTP ================= */
const RQ = [['GET', '/todos', ''], ['GET', '/todos/1', ''], ['GET', '/todos/99', ''], ['POST', '/todos', '{"title":"牛乳を買う"}'], ['PUT', '/todos/1', '{"title":"パンを買う","done":true}'], ['PATCH', '/todos/1', '{"done":true}'], ['DELETE', '/todos/1', ''], ['POST', '/todos', '{title:牛乳}'], ['GET', '/me', '']];
const RQN = ['一覧を見る', '1番を見る', '99番を見る', '新しく作る', '1番を丸ごと置き換える', '1番の一部だけ変える', '1番を消す', '壊れた JSON を送る', '自分の情報を見る'];
const CODE = [['1xx', '途中経過', '101 Switching Protocols（WebSocket へ切り替え）、103 Early Hints'], ['2xx', '成功', '200 OK、201 Created（作った）、204 No Content（中身なしで成功）'], ['3xx', '別の場所・変更なし', '301・308（ずっと移転）、302・307（一時的に移転）、304 Not Modified'], ['4xx', 'お願いする側の問題', '400・401（未ログイン）・403（権限なし）・404（ない）・409（ぶつかった）・422（内容が不正）・429（多すぎ）'], ['5xx', 'サーバー側の問題', '500・502・503（混雑・停止中）・504（時間切れ）']];
TABS.push({ id:'http', label:'HTTP', icon:'⇄',
  intro:'<b>HTTP</b> は、ブラウザとサーバーの<b>会話の決まり</b>です。「メソッド（何をしたいか）＋URL」でお願いし、「番号（結果）＋中身」で返ってきます。AIに API を作らせるときも、この決まりに沿っているかを見ると、出来のよしあしが分かります。番号ごとの対処は <a href="errors.html#http">エラー辞典「HTTPステータス」</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'見本のサーバーと会話する', en:'Talk to an API', h:540, wide:true, resize:false, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="wb-ctl"><b>お願い</b><select class="q" aria-label="お願い"></select></div><div class="wb-chk"><label><input type="checkbox" class="au"> ログイン済み（Authorization を付ける）</label></div><div class="wb-2"><div><span class="kt-lbl">リクエスト</span><pre class="wb-raw rq"></pre></div><div><span class="kt-lbl">レスポンス</span><pre class="wb-raw rs"></pre></div></div><div class="kt-row"><button type="button" class="kt-btn pri sm go">送る</button><button type="button" class="kt-btn sm rst">サーバーを最初に戻す</button><span class="kt-lbl cn"></span></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { let sv = W.server(), last = null; $(el, '.q').innerHTML = RQ.map((r, i) => `<option value="${i}">${r[0]} ${r[1]} — ${RQN[i]}</option>`).join('');
          const cur = () => RQ[+$(el, '.q').value]; const show = () => { const [m, p, b] = cur(); $(el, '.rq').innerHTML = `<b>${m}</b> ${p} HTTP/1.1\nHost: api.example.com\n<i>Accept: application/json</i>${$(el, '.au').checked ? '\nAuthorization: Bearer (省略)' : ''}${b ? `\nContent-Type: application/json\n\n${esc(b)}` : ''}`; $(el, '.cn').textContent = `サーバーの中：${sv.todos.length} 件`; };
          const clear = () => { last = null; $(el, '.rs').textContent = '「送る」を押してください。'; verdict($(el, '.nt'), '', '同じお願いを<b>2回</b>送って、結果が変わるかどうかも試してください。'); show(); };
          $(el, '.q').onchange = clear; $(el, '.au').onchange = clear; $(el, '.rst').onclick = () => { sv = W.server(); clear(); };
          $(el, '.go').onclick = () => { const i = +$(el, '.q').value, [m, p, b] = cur(), r = sv.send(m, p, b, $(el, '.au').checked); $(el, '.rs').innerHTML = `HTTP/1.1 <span class="${r.code < 400 ? 'ok' : 'ng'}">${r.code} ${r.text}</span>${Object.entries(r.headers).map(([k, v]) => `\n<i>${k}: ${esc(v)}</i>`).join('')}${r.body ? '\n\n' + esc(r.body) : ''}`; const again = last === i; last = i; show();
            verdict($(el, '.nt'), r.code < 400 ? 'ok' : 'warn', r.code === 201 ? (again ? '<b>もう1件増えました</b>。POST は送るたびに結果が変わるので、二重送信に注意します。' : '<code>201</code> は「新しく作った」。<code>Location</code> に新しい URL が入ります。') : r.code === 204 ? '<code>204</code> は「成功したが、返す中身はない」。もう一度送ると 404 になります。' : r.code === 404 && m === 'DELETE' ? 'もう消えているので 404。<b>サーバーの状態は1回目と同じ</b>です（何度送っても結果の状態が同じ＝べき等）。' : m === 'PUT' && again ? '何度送っても<b>同じ状態</b>になります（べき等）。だから失敗時に安心して送り直せます。' : r.code === 400 ? 'JSON のキーと文字は <code>"</code> で囲みます。形が壊れているので 400。' : r.code === 401 ? '<code>401</code> は「だれだか分からない」。ログインのチェックを入れて送り直してください。' : r.code === 404 ? 'その番号の項目がないので 404。' : 'うまくいきました。<code>GET</code> は<b>見るだけ</b>で、何度送ってもサーバーの中身は変わりません。'); };
          clear(); },
        desc:'この見本は、このページの中だけで動く小さなサーバーです（外には送りません）。<b>メソッドとパスの組み合わせ</b>で意味が決まります。',
        prompt:'【扱うもの：例 予約】の API を設計して。一覧・1件・作成・更新・削除について、メソッド・URL・成功と失敗のステータス番号・リクエストとレスポンスの JSON 例を表にして。エラーの形は全部そろえ、二重送信の防ぎ方も書いて。' },
      { name:'番号の意味（ステータスコード）', en:'Status codes', h:340, tags:['基本'],
        demo:'<div class="kt"><div class="sg"></div><div class="wb-big b"></div><div class="kt-verdict nt"></div><div class="kt-note">最初の1けたで、<b>だれの問題か</b>が分かります。</div></div>',
        init:(el) => { $(el, '.sg').append(seg(CODE.map(c => c[0]), (i) => { $(el, '.b').textContent = `${CODE[i][0]}：${CODE[i][1]}`; verdict($(el, '.nt'), ['', 'ok', '', 'warn', 'bad'][i], CODE[i][2]); }, 3).el); },
        desc:'4xx なら<b>送り方・URL・ログイン</b>を、5xx なら<b>サーバーの記録（ログ）</b>を見ます。「エラーなのに 200 を返す API」は、失敗に気づけないので避けます。' },
      { name:'HTTP/1.1・2・3 の違い', en:'Versions of HTTP', h:470, tags:['体験'],
        demo:'<div class="kt"><div class="sg"></div><div class="wb-chk"><label><input type="checkbox" class="ls"> 途中で荷物が1つ迷子になる</label></div><div class="wb-lanes ln"></div><div class="kt-row"><span class="kt-lbl">24個のファイルがそろうまで</span><span class="wb-big tt"></span></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { let v = 1; const N = { 1:'<b>6本</b>ずつしか同時に頼めず、<b>順番待ち</b>ができます。', 2:'1本の接続で<b>全部を同時に</b>頼めます。ただし荷物が1つ迷子になると、届き直すまで<b>うしろの荷物も全部</b>待ちます。', 3:'1本で同時に頼めて、迷子になっても<b>その荷物だけ</b>が待ちます。電波の悪い所で差が出ます。' }; const draw = () => { const r = W.load(v, 24, $(el, '.ls').checked), M = 400; $(el, '.ln').innerHTML = r.list.map(x => `<div class="tk"><i style="left:${x.s / M * 100}%;width:${x.w / M * 100}%"></i>${x.stall ? `<i class="stall" style="left:${(x.s + x.w) / M * 100}%;width:${x.stall / M * 100}%"></i>` : ''}</div>`).join(''); $(el, '.tt').textContent = r.total + 'ms'; $(el, '.nt').innerHTML = N[v]; };
          $(el, '.ls').onchange = draw; $(el, '.sg').append(seg(['HTTP/1.1', 'HTTP/2', 'HTTP/3'], (i) => { v = i + 1; draw(); }, 0).el); },
        desc:'しくみを見るための単純な計算です（斜線は待ち時間）。多くのホスティングや CDN は、HTTP/2・HTTP/3 を<b>自動で</b>使います。自分で書き換えるコードはほとんどありません。' },
      { name:'本物の返事（ヘッダー）を見る', en:'Real response headers', h:380, tags:['体験','通信あり'],
        demo:'<div class="kt"><div class="kt-row"><button type="button" class="kt-btn pri sm go">このページ自身に HEAD を送る</button></div><pre class="wb-raw out kt-grow"></pre><div class="kt-note">ブラウザの JavaScript から読めるヘッダーだけが出ます（<code>Set-Cookie</code> などは読めません）。</div></div>',
        init:(el) => { let dead = false; const o = $(el, '.out'); o.textContent = 'ボタンを押すと、このページを置いているサーバーの返事を表示します。'; $(el, '.go').onclick = async () => { if (!/^https?:$/.test(location.protocol)){ o.textContent = 'ファイルを直接開いている（file://）ため、サーバーがありません。公開したページか、開発用サーバーで開くと試せます。'; return; } try{ const r = await fetch(location.pathname, { method:'HEAD', cache:'no-store' }); if (dead) return; o.innerHTML = `<span class="${r.ok ? 'ok' : 'ng'}">${r.status} ${esc(r.statusText)}</span>\n` + [...r.headers].map(([k, v]) => `<b>${esc(k)}</b>: ${esc(v)}`).join('\n'); }catch(e){ if (!dead) o.textContent = '返事を受け取れませんでした（オフラインの可能性があります）。'; } }; return () => { dead = true; }; },
        desc:'<code>HEAD</code> は「中身はいらないので、ヘッダーだけください」というメソッドです。<code>server</code>・<code>cache-control</code>・<code>content-type</code> などが見えます。' },
    ], null, true),
    { title:'メソッドの使い分け', note:'「べき等」は、同じお願いを何度送っても、サーバーの状態が1回のときと同じになること。',
      table:{ head:['メソッド', 'すること', 'サーバーが変わる？', 'べき等', '中身を送る？'], rows:[['GET', '見る', '変わらない', '○', '送らない'], ['HEAD', 'ヘッダーだけ見る', '変わらない', '○', '送らない'], ['POST', '作る・実行する', '変わる', '×', '送る'], ['PUT', '丸ごと置き換える', '変わる', '○', '送る'], ['PATCH', '一部を変える', '変わる', '場合による', '送る'], ['DELETE', '消す', '変わる', '○', 'ふつう送らない'], ['OPTIONS', '何ができるか聞く（CORS の事前確認）', '変わらない', '○', '送らない']] } },
    { title:'よく見るヘッダー',
      table:{ head:['ヘッダー', '向き', '意味'], rows:[['<code>Host</code>', '送る', 'どのサイトあてか（1台に何サイトもあるため）'], ['<code>User-Agent</code>', '送る', 'ブラウザの名乗り（正確とは限らない）'], ['<code>Accept</code> / <code>Accept-Language</code>', '送る', 'ほしい形式・言葉'], ['<code>Authorization</code>', '送る', 'だれかを示す鍵'], ['<code>Cookie</code>', '送る', '覚えている Cookie'], ['<code>Referer</code>', '送る', 'どこから来たか'], ['<code>Content-Type</code>', '両方', '中身の種類（<code>text/html</code>・<code>application/json</code> など）'], ['<code>Set-Cookie</code>', '返る', 'この Cookie を覚えて'], ['<code>Location</code>', '返る', '移動先・作ったものの URL'], ['<code>Cache-Control</code> / <code>ETag</code>', '返る', '覚え方の指示 / 中身の指紋'], ['<code>Retry-After</code>', '返る', '何秒後にまた来て（429・503 で）'], ['<code>Content-Security-Policy</code>', '返る', '読み込んでよい相手の指定（<a href="security.html">セキュリティ辞典</a>）']] } },
    S('HTTP のこつ', [
      T('GET で変更しない', 'Safe methods', '「削除」をリンク（GET）で作ると、検索ロボットや先読みが<b>勝手に削除してしまう</b>ことがあります。', 'このアプリの中に、GET リクエストで作成・更新・削除をしている所がないか調べて、あれば POST・PUT・DELETE に直して。CSRF 対策も確認して。', ['最重要']),
      T('二重送信を防ぐ', 'Idempotency key', '「注文」は、ボタンの連打や通信のやり直しで2回届くことがあります。<b>注文ごとの番号</b>を付けて、同じ番号は1回だけ処理します。', '注文の POST が2回届いても1件だけになるように、Idempotency-Key を使って直して。画面側のボタンの無効化だけに頼らないで。', ['最重要']),
      T('429 のときは待つ', 'Backoff', '「多すぎます」と言われたら、<code>Retry-After</code> の秒数か、1→2→4秒のように<b>間隔を延ばして</b>やり直します。'),
      T('文字コードを書く', 'charset', '<code>Content-Type: text/html; charset=utf-8</code>。ないと文字化けすることがあります。'),
      T('圧縮する', 'gzip / br / zstd', '文字のファイルは圧縮して送ると小さくなります。<code>Content-Encoding</code> で確認。多くのホスティングは自動です。'),
      T('HTTP は覚えていない', 'Stateless', '1回ごとに<b>初対面</b>です。ログイン状態を続けるには、Cookie などで毎回名乗ります（「Cookieと保存」のタブ）。'),
    ]),
  ]});

/* ================= 4. HTTPS ================= */
const SEE = [['通信している時刻と量', 1, 1], ['相手の IP アドレス', 1, 1], ['ドメイン名（example.com）', 1, 2], ['どのページか（/mypage/orders）', 1, 0], ['検索した言葉（?q=…）', 1, 0], ['Cookie・ログインの鍵', 1, 0], ['送った文字・パスワード', 1, 0], ['返ってきたページの中身', 1, 0], ['途中での書き換え', 1, 0]];
const CERT = [['2026年3月15日より前', 398], ['2026年3月15日から', 200], ['2027年3月15日から', 100], ['2029年3月15日から', 47]];
TABS.push({ id:'https', label:'HTTPS', icon:'🔒',
  intro:'<b>HTTPS</b> は、HTTP を<b>暗号化</b>して運ぶ方法です。守ってくれるのは ①<b>のぞき見</b>、②<b>途中での書き換え</b>、③<b>相手のなりすまし</b>の3つ。ただし「HTTPS＝安全なサイト」ではありません。<b>詐欺サイトも鍵マークは付けられます</b>。',
  sections:[
    C('触って理解する', [
      { name:'途中の人には何が見える？', en:'What eavesdroppers see', h:430, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="sg"></div><div class="wb-list out"></div><div class="kt-note nt"></div></div>',
        init:(el) => { $(el, '.sg').append(seg(['http://（暗号化なし）', 'https://（暗号化あり）'], (i) => { $(el, '.out').innerHTML = SEE.map(s => { const v = s[1 + i]; return `<div class="${v === 1 ? 'ng' : v === 2 ? 'wr' : 'ok'}">${v === 1 ? '見える' : v === 2 ? '見えることが多い' : '見えない'}　<b>${s[0]}</b></div>`; }).join('').replace('見える　<b>途中での書き換え', 'できる　<b>途中での書き換え').replace('見えない　<b>途中での書き換え', 'できない（気づける）　<b>途中での書き換え'); $(el, '.nt').innerHTML = i ? 'ドメイン名は、DNS や接続の最初のあいさつ（SNI）から分かることが多いです。これも隠す新しい技術（ECH）もあります。' : '同じ Wi-Fi の人、途中の機器の管理者などに、<b>全部読まれ、書き換えられます</b>。'; }, 0).el); },
        desc:'HTTPS でも、<b>サーバーの持ち主には全部見えます</b>。また、会社のパソコンでは、会社が中身を確認できるように設定していることがあります。' },
      { name:'暗号化が始まるまで（TLS）', en:'TLS 1.3 handshake', h:440, tags:['体験'],
        demo:'<div class="sx" style="position:absolute;inset:0"></div>',
        init:(el) => seq($(el, '.sx'), { actors:[{ icon:'🌐', label:'ブラウザ' }, { icon:'🖥', label:'サーバー' }, { icon:'🏛', label:'認証局' }], steps:[{ f:2, t:1, label:'証明書を発行（事前に）', dash:true, note:'サーバーの持ち主は、前もって<b>認証局</b>（Let\'s Encrypt など）から証明書をもらいます。「このドメインの持ち主です」という証明です。' }, { f:0, t:1, label:'あいさつ＋鍵の材料', note:'使える暗号の方式と、鍵を作るための材料を送ります。' }, { f:1, t:0, label:'鍵の材料＋証明書', dash:true, note:'サーバーも材料と<b>証明書</b>を返します。材料がそろうと、2人だけの<b>同じ鍵</b>が作れます。鍵そのものは送りません。' }, { f:0, t:0, label:'証明書を確認', note:'①信頼できる認証局か、②<b>ドメイン名が合うか</b>、③<b>期限内か</b>、を確かめます。だめなら警告画面。' }, { f:0, t:1, label:'🔒 GET /', good:true, note:'ここからの会話はすべて暗号化されます。' }, { f:1, t:0, label:'🔒 200 OK', dash:true, good:true, note:'返事も暗号化されています。' }] }),
        desc:'TLS 1.3 では、あいさつの<b>1往復</b>で準備が終わります。' },
      { name:'証明書の期限はどんどん短くなる', en:'Certificate lifetimes', h:370, tags:['2026年','重要'],
        demo:'<div class="kt"><div class="wb-wf out"></div><div class="kt-verdict warn">手で更新していると、年に何回も作業が必要になり、<b>更新忘れでサイトが止まります</b>。自動更新（ACME）が前提になっています。</div></div>',
        init:(el) => { $(el, '.out').innerHTML = CERT.map(c => `<div class="r"><span>${c[0]}</span><div class="tk"><i style="left:0;width:${c[1] / 398 * 100}%"></i></div><em>${c[1]}日</em></div>`).join(''); },
        desc:'業界団体（CA/Browser Forum）が決めた上限です。Let\'s Encrypt は、標準の期限を 2027年2月10日に64日、2028年2月16日に45日へ短くすると案内しています（2026年12月に確認）。',
        prompt:'このサーバーの証明書の更新が自動になっているか確かめる手順と、期限の残り日数を毎日調べて14日を切ったら知らせる仕組みを作って。更新後に Web サーバーが新しい証明書を読み直すことも確認して。' },
    ], null, true),
    S('警告とその意味', [
      T('「保護されていない通信」', 'Not secure', 'http のページです。フォームに入力しないのが安全。Chrome は、公開サイトへ http でつなぐときに<b>先に許可を求める</b>ようになりました（2026年10月に全員へ展開済みと発表）。社内の機器（<code>192.168.…</code> など）は対象外です。', 'このサイトを全ページ HTTPS にしたい。http から https への転送、混在コンテンツの修正、HSTS を段階的に有効にする順番を教えて。', ['2026年']),
      T('「この接続ではプライバシーが保護されません」', 'Certificate error', '証明書の期限切れ、ドメイン名の不一致、パソコンの時計のずれなど。<b>知らないサイトでは進まない</b>。自分のサイトなら、まず期限とドメイン名を確認。', null, ['注意']),
      T('混在コンテンツ', 'Mixed content', 'https のページの中で http の画像やスクリプトを読むこと。スクリプトは<b>止められます</b>。URL を https に直します。', 'このプロジェクトの中で http:// から始まる読み込み（画像・スクリプト・API・フォント）を全部探して、https に直せるものを直し、直せないものを一覧にして。', ['よくある失敗']),
      T('HSTS', 'Strict-Transport-Security', '「このサイトは必ず https で」とブラウザに覚えさせます。<b>期間を短く始める</b>。長くすると、https をやめたときに開けなくなります。', null, ['注意']),
      T('鍵マーク＝安全、ではない', 'Padlock myth', '分かるのは「通信が暗号化され、そのドメインと話している」ことだけ。<code>examp1e.com</code> のような<b>似た名前の詐欺サイト</b>でも鍵は付きます。', null, ['最重要']),
      T('localhost は特別', 'Secure context', 'カメラ・位置情報などは https でないと使えませんが、<code>http://localhost</code> は例外で使えます。<b>スマホから <code>http://192.168.…</code> で開くと使えない</b>のはこのためです。', null, ['よくある失敗']),
      T('家の中の機器への通信', 'Local Network Access', '公開サイトから、家や会社の中の機器（<code>192.168.…</code>・<code>localhost</code>）へ通信するとき、Chrome は<b>許可を求めます</b>（Chrome 142 から順次）。「手元では動いたのに公開したら動かない」の原因になります。', null, ['2025年〜']),
    ]),
  ]});

/* ================= 5. Cookie と保存 ================= */
const CKQ = [['アドレスバーに入力して開く', 'https://app.example.com/mypage', 'typed'], ['http:// で開く', 'http://app.example.com/mypage', 'typed'], ['別のサブドメインを開く', 'https://www.example.com/', 'same'], ['別のパスを開く', 'https://app.example.com/news', 'same'], ['よそのサイトのリンクから来る', 'https://app.example.com/mypage', 'link'], ['よそのサイトのフォームから POST', 'https://app.example.com/mypage', 'post'], ['よそのサイトに埋め込まれる・fetch される', 'https://app.example.com/mypage', 'embed']];
TABS.push({ id:'state', label:'Cookieと保存', icon:'🍪',
  intro:'HTTP は<b>1回ごとに初対面</b>です。それでもログインが続くのは、サーバーが渡した<b>Cookie（小さな札）</b>を、ブラウザが毎回見せているからです。札をいつ・だれに見せるかは、<b>属性</b>で決まります。ログインの方式の違いは <a href="security.html">セキュリティ・認証辞典</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'この Cookie は送られる？', en:'Cookie attributes', h:560, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="wb-ctl two"><b>Domain</b><select class="d" aria-label="Domain"></select><b>Path</b><select class="p" aria-label="Path"></select><b>SameSite</b><select class="s" aria-label="SameSite"></select><b>その他</b><span class="wb-chk"><label><input type="checkbox" class="sc" checked>Secure</label><label><input type="checkbox" class="ho" checked>HttpOnly</label></span></div><pre class="wb-raw hd"></pre><div class="wb-list out kt-grow"></div></div>',
        init:(el) => { $(el, '.d').innerHTML = opts([['', 'なし（app だけ）'], ['example.com', 'example.com']]); $(el, '.p').innerHTML = opts(['/', '/mypage']); $(el, '.s').innerHTML = opts([['Lax', 'Lax'], ['Strict', 'Strict'], ['None', 'None'], ['', '（指定しない）']]);
          const draw = () => { const c = { domain:$(el, '.d').value, path:$(el, '.p').value, samesite:$(el, '.s').value, secure:$(el, '.sc').checked }, ho = $(el, '.ho').checked; $(el, '.hd').innerHTML = `<i>app.example.com からの返事</i>\n<b>Set-Cookie</b>: sid=8f3a; Path=${c.path}${c.domain ? '; Domain=' + c.domain : ''}${c.secure ? '; Secure' : ''}${ho ? '; HttpOnly' : ''}${c.samesite ? '; SameSite=' + c.samesite : ''}; Max-Age=604800`;
            const rows = CKQ.map(q => { const r = W.cookie(c, 'app.example.com', { url:q[1], from:q[2] }); return `<div class="${r.send ? (r.maybe ? 'wr' : 'ok') : 'ng'}"><b>${r.send ? (r.maybe ? '△ ブラウザしだい' : '○ 送られる') : '× 送られない'}</b>　${q[0]}<br><small>${r.why}</small></div>`; }); const dead = c.samesite === 'None' && !c.secure; rows.push(`<div class="${dead ? 'ng' : ho ? 'ok' : 'wr'}"><b>${dead ? '× 保存されない' : ho ? '○ 守られる' : '△ 読める'}</b>　ページの JavaScript（document.cookie）から読む<br><small>${dead ? '保存されていないので読めません' : ho ? '<code>HttpOnly</code> なので、スクリプトからは読めません（盗まれにくい）' : '悪いスクリプトが混ざると、札を盗まれます'}</small></div>`); $(el, '.out').innerHTML = rows.join(''); };
          $$(el, 'select, input').forEach(x => x.onchange = draw); draw(); },
        desc:'ログインの札は <code>Secure; HttpOnly; SameSite=Lax; Path=/</code>、<code>Domain</code> なし、が出発点です。名前を <code>__Host-</code> で始めると、<code>Secure</code>・<code>Path=/</code>・<code>Domain</code> なしを<b>ブラウザが強制</b>してくれます。',
        prompt:'このアプリのログイン用 Cookie の属性（Secure・HttpOnly・SameSite・Path・Domain・期限）を確認して、安全な設定に直して。__Host- の接頭辞が使えるかも判断して。別ドメインの API に Cookie を送る必要がある場合は、その理由と代わりの構成も示して。' },
      { name:'ログインが続くしくみ', en:'Stateless + cookie', h:420, tags:['体験','基本'],
        demo:'<div style="position:absolute;inset:0;display:flex;flex-direction:column"><div class="sg" style="padding:10px 44px 0 12px"></div><div class="sx" style="position:relative;flex:1;min-height:0"></div></div>',
        init:(el) => { let stop; const A = [{ icon:'🌐', label:'ブラウザ' }, { icon:'🖥', label:'サーバー' }]; const Q = [[{ f:0, t:1, label:'POST /login', note:'ID とパスワードを送ります。' }, { f:1, t:0, label:'200 OK（札なし）', dash:true, note:'成功。でも札を渡していません。' }, { f:0, t:1, label:'GET /mypage', note:'次のお願い。' }, { f:1, t:0, label:'401 だれですか？', dash:true, bad:true, note:'サーバーにとっては<b>初対面</b>。さっきの人だと分かりません。' }], [{ f:0, t:1, label:'POST /login', note:'ID とパスワードを送ります。' }, { f:1, t:0, label:'Set-Cookie: sid=8f3a', dash:true, note:'「この札を次から見せて」と渡します。' }, { f:0, t:1, label:'GET /mypage＋Cookie: sid=8f3a', note:'ブラウザが<b>自動で</b>札を見せます。' }, { f:1, t:1, label:'8f3a は さくらさん', note:'サーバーが札から人を調べます。' }, { f:1, t:0, label:'200 さくらさんのページ', dash:true, good:true, note:'ログインが続いて見えます。' }, { f:0, t:1, label:'POST /logout', note:'ログアウト。' }, { f:1, t:0, label:'札を無効にする', dash:true, note:'サーバー側で札を<b>無効</b>にし、ブラウザの Cookie も消します。片方だけだと、盗まれた札が使えてしまいます。' }]]; $(el, '.sg').append(seg(['Cookie なし', 'Cookie あり'], (i) => { if (stop) stop(); stop = seq($(el, '.sx'), { actors:A, steps:Q[i] }); }, 0).el); return () => stop && stop(); },
        desc:'札（セッションID）は、<b>推測できない長い乱数</b>にします。パスワードや個人情報そのものを Cookie に入れてはいけません。' },
      { name:'ブラウザに保存してみる', en:'Web storage, live', h:400, tags:['体験'],
        demo:'<div class="kt"><div class="wb-ctl"><b>メモ</b><input type="text" class="v" value="こんにちは" aria-label="メモ" maxlength="40"></div><div class="wb-btns"><button type="button" class="kt-btn pri sm a">localStorage に保存</button><button type="button" class="kt-btn pri sm b">sessionStorage に保存</button><button type="button" class="kt-btn sm c">両方消す</button></div><div class="wb-kv out"></div><div class="kt-verdict nt">保存したら、<b>このページを再読み込み</b>、<b>別のタブで開く</b>、を試してください。localStorage だけが別のタブでも残ります。</div></div>',
        init:(el) => { const K = 'wb-demo-memo'; const get = (s) => { try{ return window[s].getItem(K); }catch(e){ return null; } }; const draw = () => { $(el, '.out').innerHTML = ['localStorage', 'sessionStorage'].map(s => { const v = get(s); return `<b>${s}</b><span>${v === null ? '<small>なし</small>' : esc(v)}</span>`; }).join(''); }; const put = (s) => { try{ window[s].setItem(K, $(el, '.v').value); }catch(e){ verdict($(el, '.nt'), 'bad', 'このブラウザの設定では保存できませんでした（プライベートモードなど）。保存できない場合も止まらない作りにします。'); } draw(); };
          $(el, '.a').onclick = () => put('localStorage'); $(el, '.b').onclick = () => put('sessionStorage'); $(el, '.c').onclick = () => { ['localStorage', 'sessionStorage'].forEach(s => { try{ window[s].removeItem(K); }catch(e){} }); draw(); }; draw(); },
        desc:'保存先はこのブラウザの中だけです。<b>ページのスクリプトなら誰でも読める</b>ので、ログインの鍵や個人情報は入れません。' },
    ], null, true),
    { title:'どこに保存する？', note:'容量は MDN で確認（2026年12月）。ブラウザや空き容量で変わります。',
      table:{ head:['', 'Cookie', 'localStorage', 'sessionStorage', 'IndexedDB'], rows:[['サーバーに送られる', '<b>自動で送られる</b>', '送られない', '送られない', '送られない'], ['いつまで', '指定した期限', '消すまで（下の注意も）', 'タブを閉じるまで', '消すまで（下の注意も）'], ['大きさの目安', '1つ 4KB ほど', '5MB ほど', '5MB ほど', '大きい（空き容量しだい）'], ['入れるもの', '文字', '文字', '文字', 'データ・ファイルも'], ['スクリプトから読む', '<code>HttpOnly</code> なら読めない', '読める', '読める', '読める'], ['向いている用途', 'ログインの札', '表示の設定・下書き', '入力途中の内容', 'オフライン用のデータ']] } },
    S('Cookie と保存の注意', [
      T('サードパーティ Cookie', 'Third-party cookies', 'いま開いているサイト<b>以外</b>が置く Cookie。Safari などは止めています。Chrome は、廃止の計画をやめて<b>利用者が設定で選ぶ形を続ける</b>と2025年4月に発表しました（シークレットモードでは標準で停止）。<b>使えない前提で作る</b>のが安全です。', '別ドメインの API とログインを共有している構成です。サードパーティ Cookie が使えないブラウザでも動くように、同じサイトのサブドメインにまとめる案と、サーバー経由にする案を比べて。', ['2025年〜']),
      T('Safari の7日', '7-day cap', 'Safari では、追跡防止が有効のとき、7日間さわられなかったサイトの<b>スクリプトで作ったデータ</b>（localStorage など）が消されます。サーバーが設定した Cookie は対象外です。大事なデータはサーバーにも保存を。', null, ['注意']),
      T('同意のバナー', 'Consent', '広告や分析の Cookie は、国や地域の法律で<b>同意や公表</b>が必要な場合があります（<a href="licenses.html">著作権・ライセンス・AIのルール辞典</a>）。'),
      T('CSRF', 'Cross-site request forgery', 'Cookie が自動で送られることを悪用し、よそのサイトから操作させる攻撃。<code>SameSite</code> と CSRF トークンで防ぎます。', null, ['注意']),
      T('消えて困るものを置かない', 'Data loss', 'ブラウザの保存は、利用者が消したり、容量不足で消えたりします。'),
      T('保存できない場合も考える', 'Storage may fail', 'プライベートモードや設定で失敗することがあります。<code>try/catch</code> で囲み、使えなくても止まらないようにします。', 'localStorage を使っている所を全部探して、使えない場合でも画面が止まらないように try/catch で囲んで。個人情報やログインの鍵を入れている所があれば指摘して。'),
    ]),
  ]});
// 出典・確認日・確認の程度
VD.annotate(TABS, {"証明書の期限はどんどん短くなる": {"source": [["DigiCert", "https://www.digicert.com/blog/tls-certificate-lifetimes-will-officially-reduce-to-47-days"], ["Let's Encrypt", "https://letsencrypt.org/2025/12/02/from-90-to-45"]], "checked": "2026年12月2日", "verify": "業界団体の決定と各社の発表で確認。予定の日付は変わることがあります。"}, "「保護されていない通信」": {"source": [["Google のブログ", "https://blog.google/security/chrome-now-warns-before-insecure-http-connections/"]], "checked": "2026年12月2日"}, "家の中の機器への通信": {"source": [["Chrome for Developers", "https://developer.chrome.com/blog/local-network-access"]], "checked": "2026年12月2日"}, "サードパーティ Cookie": {"source": [["Privacy Sandbox", "https://privacysandbox.google.com/blog/privacy-sandbox-next-steps"]], "checked": "2026年12月2日"}, "URL を押してから見えるまで": {"verify": "数字はしくみを見るための例で、実際に測った値ではありません。"}, "HTTP/1.1・2・3 の違い": {"verify": "数字はしくみを見るための例で、実際に測った値ではありません。"}});
})();
