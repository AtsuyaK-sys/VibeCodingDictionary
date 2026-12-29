/* realtime — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT, { verdict, sorter, fmt } = RTX;
const D = '2026年12月29日';

/* ---------- 計算（画面に依存しない。node でも試せる） ---------- */
const calc = {
  // 届いた番号の並び → 画面に出す物・待たせる物・捨てた重なり・次に欲しい番号
  order(arr){ const got = [...new Set(arr)].sort((a, b) => a - b), show = [], wait = []; let next = 1; got.forEach((n) => { if (n === next){ show.push(n); next++; } else wait.push(n); }); return { show, wait, dup:arr.length - got.length, next }; },
  resume(sec, perMin, keep){ const missed = Math.floor(sec * perMin / 60); return { missed, ok:missed <= keep, lost:Math.max(0, missed - keep) }; },
  queue(make, send, sec){ const left = Math.max(0, (make - send) * sec); return { left, delay:left / send }; },
  // WebSocket の1通に付く見出しの大きさ（RFC 6455 5.2 節）。ブラウザから送る時は、目かくしの4バイトが加わる
  frame(len, fromBrowser){ return (len <= 125 ? 2 : len <= 65535 ? 4 : 10) + (fromBrowser ? 4 : 0); },
  // 1秒に n 通（1通 size バイト）を、ms ごとに JSON の配列へまとめる
  batch(n, size, ms){ if (!ms) return { frames:n, per:1, bytes:n * (size + calc.frame(size)), wait:0 }; const frames = Math.min(n, 1000 / ms), per = n / frames, len = per * size + per + 1; return { frames, per, bytes:frames * (len + calc.frame(len)), wait:ms / 2 }; },
  // 時計のずれの見つけ方（RFC 5905 8 節）。shift:相手の時計のずれ go:行き back:帰り（ミリ秒）
  clock(shift, go, back){ const t1 = 0, t2 = go + shift, t3 = t2 + 20, t4 = go + 20 + back; return { t1, t2, t3, t4, est:((t2 - t1) + (t3 - t4)) / 2, trip:(t4 - t1) - (t3 - t2) }; },
  call(n, m){ return m === 0 ? { up:n - 1, down:n - 1, lines:n * (n - 1) / 2 } : m === 1 ? { up:1, down:n - 1, lines:n } : { up:1, down:1, lines:n }; },
  rooms(all, room, perMin){ const r = Math.min(room, all); return { r, count:Math.ceil(all / r), one:all * (all - 1) * perMin / 60, split:all * (r - 1) * perMin / 60 }; },
  keep(every, limit){ return every >= limit ? 'bad' : every * 2 > limit ? 'warn' : 'ok'; },
};
window.NXRT = calc;

/* ---------- 見本の部品 ---------- */
const CSS = `<style>
.nx-realtime-w .kt-btn, .nx-realtime-w .kt-seg button, .nx-realtime-w .rt-qb button{ min-height:44px; }
.nx-realtime-w .rt-ctl input[type=range]{ min-height:44px; }
.nx-realtime-w .rt-hist em{ font-size:12px; letter-spacing:0; } .nx-realtime-w .rt-bk > div{ grid-template-columns:4.6em minmax(0, 1fr) 5.4em; }
.nx-realtime-w .rt-chk label{ min-height:44px; align-items:center; } .nx-realtime-w .rt-chk input{ margin:0; }
.nx-realtime-w :is(button, input):focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
.nx-realtime-chips{ display:flex; flex-wrap:wrap; gap:6px; margin:0; padding:0; list-style:none; }
.nx-realtime-chips li{ min-width:40px; padding:6px 10px; border-radius:4px; background:var(--surface); color:var(--text); font:700 14px/1.5 var(--mono); text-align:center; }
.nx-realtime-chips li.dup{ background:var(--warn); color:var(--surface); } .nx-realtime-chips li.late{ box-shadow:inset 0 0 0 2px var(--accent); }
.nx-realtime-chat{ display:grid; gap:4px; margin:0; padding:0; list-style:none; }
.nx-realtime-chat li{ display:grid; grid-template-columns:2.4em minmax(0, 1fr) auto; gap:10px; align-items:baseline; padding:8px 14px; border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.6; }
.nx-realtime-chat li b{ font-family:var(--mono); color:var(--muted); } .nx-realtime-chat li small{ font-size:12.5px; font-weight:700; }
.nx-realtime-chat li.bad small{ color:var(--bad); } .nx-realtime-chat li.wait{ background:none; box-shadow:inset 0 0 0 2px var(--border-strong); color:var(--stage-ink); }
.nx-realtime-tape{ display:flex; gap:2px; height:44px; padding:6px; border-radius:4px; background:var(--surface); }
.nx-realtime-tape i{ flex:0 0 auto; min-width:0; border-radius:2px; background:var(--accent); } .nx-realtime-tape i.no{ background:repeating-linear-gradient(135deg, var(--bad) 0 6px, transparent 6px 11px); box-shadow:inset 0 0 0 2px var(--bad); }
.nx-realtime-key{ display:flex; flex-wrap:wrap; gap:4px 18px; font-size:13px; line-height:1.6; } .nx-realtime-key span::before{ content:""; display:inline-block; width:13px; height:13px; margin-right:7px; border-radius:2px; vertical-align:-1px; background:var(--accent); } .nx-realtime-key span.no::before{ background:var(--bad); }
.nx-realtime-lane{ display:grid; grid-template-columns:9em minmax(0, 1fr); gap:6px 14px; align-items:center; font-size:13.5px; font-weight:700; line-height:1.5; }
@container (max-width:480px){ .nx-realtime-lane{ grid-template-columns:minmax(0, 1fr); } }
.nx-realtime-lane div{ position:relative; height:44px; border-radius:4px; background:var(--surface); overflow:hidden; }
.nx-realtime-lane s{ position:absolute; top:14px; width:2px; height:16px; margin-left:-1px; background:var(--border-strong); }
.nx-realtime-lane i{ position:absolute; top:11px; width:22px; height:22px; margin-left:-11px; border-radius:50%; background:var(--accent); } .nx-realtime-lane i.raw{ background:var(--bad); } .nx-realtime-lane i.real{ background:none; border:4px solid var(--text); }
.nx-realtime-net{ display:block; width:min(300px, 100%); margin:0 auto; } .nx-realtime-net line{ stroke:var(--border-strong); stroke-width:1.5; } .nx-realtime-net line.me{ stroke:var(--accent); stroke-width:3.5; }
.nx-realtime-net circle{ fill:var(--surface); stroke:var(--stage-ink); stroke-width:2; } .nx-realtime-net circle.me, .nx-realtime-net rect{ fill:var(--accent); stroke:none; } .nx-realtime-net text{ fill:var(--accent-ink); font:700 15px var(--font); text-anchor:middle; dominant-baseline:central; }
.nx-realtime-desk{ display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:4px; } @container (max-width:600px){ .nx-realtime-desk{ grid-template-columns:minmax(0, 1fr); } }
.nx-realtime-desk > div{ padding:12px 16px 14px; border-radius:4px; background:var(--surface); color:var(--text); font-size:15px; line-height:1.7; } .nx-realtime-desk .hd{ display:block; font-size:13px; font-weight:700; color:var(--muted); } .nx-realtime-desk mark{ padding:1px 6px; border-radius:3px; background:var(--accent); color:var(--accent-ink); }
.nx-realtime-w .kt-tblwrap{ overflow-x:auto; } .nx-realtime-w .kt-tbl{ font-size:13.5px; } .nx-realtime-w .kt-tbl :is(th, td){ padding:8px 12px; }
</style>`;
const wrap = (html) => CSS + `<div class="kt nx-realtime-w">${html}</div>`;
const ctl = (rows) => `<div class="rt-ctl">${rows.map(([c, l, a, b, s, v]) => `<b>${l}</b><input type="range" class="${c}" min="${a}" max="${b}" step="${s}" value="${v}" aria-label="${l}"><em></em>`).join('')}</div>`;
const val = (el, c, f) => { const x = $(el, '.' + c); x.nextElementSibling.textContent = f(+x.value); x.setAttribute('aria-valuetext', f(+x.value)); return +x.value; };
const live = (el, run) => { $$(el, 'input[type=range]').forEach((x) => { x.oninput = run; }); run(); };
const big = (rows) => rows.map(([l, v]) => `<div><small>${l}</small><b>${v}</b></div>`).join('');
const kb = (n) => n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + ' KB' : Math.round(n) + ' バイト';
const RES = '<div class="kt-verdict res" aria-live="polite"></div>';

/* ================= はじめる ================= */
NX.add('start', { before:'言葉', title:'届け方を選ぶ前に決める事', note:'この4つを先に決めると、AIの提案が作りすぎになりません。', layout:'rows', items:[
  { name:'何秒までの遅れなら困らないか', en:'Freshness target', tags:['最重要'],
    desc:'まず<b>遅れてよい時間</b>を数字で決めます。会話なら1秒より短く、売り場の在庫なら10秒、日報の新着なら5分でも困りません。5分でよい物に、つなぎっぱなしの仕組みは大げさです。画面ごとに分けて決めます。',
    prompt:'このアプリの画面を一覧にして、それぞれ「何秒まで遅れてよいか」の案を表にして。1秒より短い物だけ WebSocket か SSE、10秒以上でよい物はポーリングにする前提で、作る量と費用も書いて。' },
  { name:'1通も落とせないか、最新だけでよいか', en:'Delivery guarantee',
    desc:'カーソルの位置は<b>最新の1つ</b>が届けば十分です。注文やチャットは、<b>1通も落とせません</b>。落とせない物は「1回以上届ける」形にして、番号で重なりを捨てます。MQTT という決まりでも、届け方を「多くて1回」「1回以上」「ちょうど1回」の3段に分けています。',
    prompt:'このアプリで送るメッセージを種類ごとに並べて、「落ちてもよい」「1回以上届ける」に分けて。1回以上の物には、メッセージの番号、受け取りの返事、送り直し、番号での重なり捨てを付けて。',
    source:[['OASIS MQTT 5.0（届け方の3段）', 'https://docs.oasis-open.org/mqtt/mqtt/v5.0/os/mqtt-v5.0-os.html']], checked:D },
  { name:'保存は HTTP、知らせは WebSocket', en:'Write over HTTP, notify over WebSocket', tags:['おすすめ'],
    desc:'書きこみまで全部 WebSocket に乗せると、失敗の扱いを自分で作る事になります。<b>保存はふつうの API（HTTP）</b>で行い、成功したら<b>「変わった」という知らせだけ</b>を WebSocket や SSE で配ります。知らせが落ちても、読み直せば正しい中身に戻ります。',
    prompt:'チャットの送信は POST の API で保存し、保存できたら同じ部屋の人へ WebSocket で知らせる形にして。知らせには部屋の番号とメッセージの番号だけを入れ、受け取った側は、足りない番号を API で取りに行くようにして。' },
  { name:'ページを閉じた人にも知らせるか', en:'Push when the page is closed',
    desc:'SSE も WebSocket も、<b>ページを開いている間だけ</b>届きます。閉じた人へ届けるには Web Push を使います。本人の許可と、裏で動くプログラム（Service Worker）が要ります。iPhone と iPad では、ホーム画面に追加した Web アプリで使えます。くわしくは<a href="app-distribution.html">アプリ化の辞典</a>。',
    prompt:'新しい返信を、ページを開いている人には WebSocket で、開いていない人には Web Push で知らせて。同じ知らせが2つ出ないように、開いている間は Web Push の表示をページの中の表示に置きかえて。許可は、最初の返信を送った後にだけ聞いて。',
    source:[['MDN Push API', 'https://developer.mozilla.org/en-US/docs/Web/API/Push_API'], ['WebKit：iPhone と iPad の Web Push', 'https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/']], checked:D },
] });

/* ================= ポーリング ================= */
NX.into('poll', 'ポーリングの工夫', [
  { name:'増えた分だけ受け取る', en:'Incremental fetch (cursor)',
    desc:'毎回100件を全部もらうと、変わっていない98件も送られてきます。<b>「この番号より後をください」</b>と最後の番号を付けて聞けば、増えた分だけで済みます。消えた物や直した物も知りたい時は、番号でなく<b>更新の通し番号</b>を使います。',
    prompt:'新着を取る API に after（最後に受け取った番号）を付けて、それより後だけを最大50件返すようにして。50件を超える時は続きがある印も返して。画面側は、番号で並べて重なりを捨てて。' },
  { name:'「何秒待って」に従う', en:'Honoring Retry-After', tags:['注意'],
    desc:'聞きすぎると、サーバーは 429（多すぎます）や 503（今は無理です）を返します。その時に<b>Retry-After</b> という見出しがあれば、書かれた秒数か日時まで待ちます。無視して聞き続けると、直るのがさらに遅れます。',
    prompt:'このポーリングの処理で、429 と 503 が返ったら Retry-After を読んで、その時刻まで聞くのを止めて。秒数と日時の両方の書き方に対応して。見出しが無い時は30秒から始めて倍にし、最大5分にして。',
    source:[['MDN Retry-After', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After']], checked:D },
  { name:'数秒だけ、中継にためて返す', en:'Short shared cache (s-maxage)',
    desc:'1万人が5秒ごとに同じ物を聞くなら、答えも同じです。<code>Cache-Control: s-maxage=5</code> を付けると、途中の中継（CDN）が5秒間は同じ答えを返します。サーバーに届く回数が大きく減ります。<b>人によって中身が違う答えには付けません</b>。',
    prompt:'全員に同じ物を返す /api/score に、中継で5秒だけためる設定（s-maxage=5）を付けて。ログインが要る API には private, no-store を付けて、まちがえて共有されないようにして。どの API に何を付けたかを表にして。',
    source:[['MDN Cache-Control', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control']], checked:D },
  { name:'裏のタブでは、間隔が勝手にのびる', en:'Background timer throttling', tags:['注意'],
    desc:'ブラウザは電池のために、見えていないタブの<code>setTimeout</code> を遅くします。Chrome では、かくれて5分を過ぎるなどの条件がそろうと、<b>1分に1回</b>まで減ります。裏でも正しく動く前提で作らず、<b>戻ってきた時にすぐ1回</b>聞き直します。',
    prompt:'タブが裏にある間はタイマーが遅くなる前提で、このページを直して。見えるようになったら（visibilitychange）すぐに1回取り直し、最後に更新した時刻も画面に出して。経過時間は、タイマーの回数でなく時刻の引き算で出して。',
    source:[['Chrome：タイマーを遅くする条件', 'https://developer.chrome.com/blog/timer-throttling-in-chrome-88'], ['MDN Page Visibility API', 'https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API']], checked:D },
]);

/* ================= SSE ================= */
NX.into('sse', 'SSE の要点', [
  { name:'「もう来なくてよい」を 204 で伝える', en:'Stop reconnecting with 204',
    desc:'EventSource は、サーバーが閉じてもまたつなぎに来ます。終わった処理に何度も来るのを止めるには、サーバーが <b>204 No Content</b> を返します。ブラウザ側で終わりを知っているなら、<code>close()</code> を呼びます。',
    prompt:'変換の進み具合を SSE で送っている。終わったら done のイベントを送り、ブラウザ側は受け取ったら close() を呼んで。終わった処理へもう一度つなぎに来た時は、サーバーが 204 を返して、つなぎ直しを止めて。',
    source:[['HTML Standard（Server-sent events）', 'https://html.spec.whatwg.org/multipage/server-sent-events.html']], checked:D },
  { name:'つながり具合を画面に出す', en:'EventSource readyState',
    desc:'<code>readyState</code> は、0が「つなぎ中」、1が「つながった」、2が「閉じた」です。<code>onerror</code> が来ても、0なら<b>自動でつなぎ直している途中</b>。2になったら、もう戻りません。画面では「再接続中」と「つながりません」を分けて見せます。',
    prompt:'SSE のつながり具合を画面の上に小さく出して。つなぎ中・つながった・切れたの3つを、色だけでなく文字でも分けて。切れて戻らない時は「もう一度つなぐ」ボタンを出して、押したら EventSource を作り直して。',
    source:[['HTML Standard（Server-sent events）', 'https://html.spec.whatwg.org/multipage/server-sent-events.html']], checked:D },
  { name:'SSE でログインを確かめる', en:'EventSource with cookies',
    desc:'EventSource に付けられる設定は <code>withCredentials</code> だけです。同じ住所（オリジン）なら <b>Cookie がそのまま送られる</b>ので、ログインの Cookie をサーバーで確かめます。別の住所へつなぐ時は、これを <code>true</code> にします。トークンをURLに書くと記録に残るので、さけます。',
    prompt:'/events の SSE で、つないだ時に Cookie のログインを確かめて。ログインしていなければ 401 を返し、本人あてのイベントだけを送って。トークンをURLに付ける作りになっていたら、Cookie に直して。',
    source:[['HTML Standard（Server-sent events）', 'https://html.spec.whatwg.org/multipage/server-sent-events.html']], checked:D },
  { name:'nginx に「ためないで」と頼む', en:'X-Accel-Buffering: no',
    desc:'nginx は、返事をいったんためてから送ります。そのままだと SSE が最後にまとめて届きます。サーバーの返事に <code>X-Accel-Buffering: no</code> を付けると、<b>その返事だけ</b>ためずに流せます。nginx 全体の設定を変えなくて済みます。',
    prompt:'手元では少しずつ出る AI の返事が、公開した場所では最後にまとめて出る。SSE の返事に X-Accel-Buffering: no と Cache-Control: no-cache を付けて。圧縮がかかっていないかも見て、直したら curl -N で少しずつ届く事を確かめて。',
    source:[['nginx：proxy_buffering', 'https://nginx.org/en/docs/http/ngx_http_proxy_module.html']], checked:D },
]);

/* ================= WebSocket ================= */
const TALK = { 1:'駅に着いた', 2:'北口にいる？', 3:'ううん、南口', 4:'わかった。南口に行く', 5:'あと3分で着く', 6:'赤い看板の前ね', 7:'見えた' };
const COME = [1, 2, 4, 3, 3, 5, 7];
NX.into('ws', '触って理解する', [
  { name:'順番の入れかわりと重なりを直す', en:'Ordering & dedupe by sequence number', h:420, wide:true, tags:['体験','最重要'],
    demo:wrap(`<div class="kt-row"><b class="rt-k">画面に出す決まり</b><span class="s1"></span></div><div class="kt-lbl">届いた順（番号）</div><ul class="nx-realtime-chips in"></ul><div class="kt-lbl">画面</div><ul class="nx-realtime-chat out"></ul><div class="kt-row"><button type="button" class="kt-btn pri nx">次の1通を届ける</button><button type="button" class="kt-btn rs">最初から</button></div>${RES}`),
    init:(el) => { let k = COME.length, m = 0;
      const run = () => { const got = COME.slice(0, k), seen = new Set(); let top = 0;
        $(el, '.in').innerHTML = got.map((n) => { const c = seen.has(n) ? 'dup' : n < top ? 'late' : ''; seen.add(n); top = Math.max(top, n); return `<li class="${c}">${n}</li>`; }).join('') || '<li>まだ</li>';
        const r = calc.order(got), li = (n, c, t) => `<li class="${c}"><b>${n}</b><span>${TALK[n]}</span><small>${t}</small></li>`; let bad = 0;
        if (m){ $(el, '.out').innerHTML = r.show.map((n) => li(n, '', '')).join('') + r.wait.map((n) => li(n, 'wait', `${r.next}番を待つ`)).join(''); }
        else { const s2 = new Set(); let t2 = 0; $(el, '.out').innerHTML = got.map((n) => { const w = s2.has(n) ? '2回目' : n < t2 ? '順番が逆' : ''; if (w) bad++; s2.add(n); t2 = Math.max(t2, n); return li(n, w ? 'bad' : '', w); }).join(''); }
        $(el, '.nx').disabled = k >= COME.length;
        verdict($(el, '.res'), m ? (r.wait.length ? 'warn' : 'ok') : bad || r.wait.length ? 'bad' : '', m ? (r.wait.length ? `重なり ${r.dup} 通を捨て、番号順に並べました。<b>${r.next} 番がまだ</b>なので、サーバーに「${r.next - 1} 番の後をください」と頼みます。` : `✓ 番号のとおりに出せました。重なり ${r.dup} 通は捨てています。`) : bad ? `届いた順のまま出すと、話の順番が変わり、同じ文が2回出ます。${r.wait.length ? `<b>${r.next} 番が抜けている事にも気づけません</b>。` : ''}` : `ここまでは、${got.length} 通とも正しい順です。`); };
      $(el, '.s1').replaceWith(seg(['届いた順のまま', '番号で直す'], (i) => { m = i; if ($(el, '.out')) run(); }, 0).el);
      $(el, '.nx').onclick = () => { k = Math.min(COME.length, k + 1); run(); }; $(el, '.rs').onclick = () => { k = 0; run(); }; run(); },
    desc:'1本の WebSocket の中では、送った順に届きます。それでも、<b>つなぎ直し・取り直し・サーバーが2台</b>の時は、順番の入れかわりと重なりが起きます。サーバーで<b>部屋ごとの通し番号</b>を付け、受け取った側が「並べる・捨てる・抜けを頼む」の3つを行います。',
    prompt:'チャットのメッセージに、部屋ごとの通し番号（seq）をサーバーで付けて。ブラウザ側は、①番号順に並べる ②同じ番号は捨てる ③番号が飛んだら、足りない所だけ API で取る、を入れて。1・2・4・3・3・5・7 の順に届くテストも書いて。' },
  { name:'切れていた間の分を、埋められる？', en:'Replay buffer size', h:330, wide:true, tags:['体験'],
    demo:wrap(`${ctl([['sec', '切れていた時間', 10, 900, 10, 120], ['per', '1分に届く数', 1, 60, 1, 20], ['kp', 'サーバーが残す数', 0, 300, 10, 100]])}<div class="nx-realtime-tape tp"></div><div class="nx-realtime-key"><span>残っていて、送り直せる</span><span class="no">もう消えている</span></div><div class="rt-big bg"></div>${RES}`),
    init:(el) => live(el, () => { const s = val(el, 'sec', (v) => v >= 60 ? Math.floor(v / 60) + '分' + (v % 60 ? v % 60 + '秒' : '') : v + '秒'), p = val(el, 'per', (v) => v + ' 通'), k = val(el, 'kp', (v) => v + ' 通'), r = calc.resume(s, p, k), max = Math.max(1, r.missed), has = Math.min(r.missed, k);
      $(el, '.tp').innerHTML = (r.lost ? `<i class="no" style="width:${r.lost / max * 100}%"></i>` : '') + (has ? `<i style="width:calc(${has / max * 100}% - ${r.lost ? 2 : 0}px)"></i>` : '');
      $(el, '.bg').innerHTML = big([['届いていない数', r.missed + ' 通'], ['送り直せる', has + ' 通'], ['埋められない', r.lost + ' 通']]);
      verdict($(el, '.res'), r.ok ? 'ok' : 'warn', r.missed === 0 ? '✓ 切れていた間に、新しいメッセージはありませんでした。' : r.ok ? `✓ 「1000 番まで受け取りました」と伝えれば、1001〜${1000 + r.missed} 番の ${r.missed} 通を送り直してもらえます。` : `残している数を ${r.lost} 通こえました。差を埋めるのはあきらめて、<b>いまの状態を丸ごと取り直します</b>。`); }),
    desc:'つなぎ直した人へ続きを送るには、サーバーが<b>少し前のメッセージを残しておく</b>必要があります。残す数には限りがあるので、長く切れた人には<b>丸ごと取り直す道</b>も用意します。2つの道の両方を作って、はじめて「取りこぼしが無い」と言えます。',
    prompt:'WebSocket のサーバーで、部屋ごとに最後の200通を残して。つなぎ直した人が最後の番号を送ってきたら、残っている分はそこから送り直して。もう残っていない時は resync を返し、ブラウザ側は最新50件を API で取り直して。両方の場合のテストも書いて。' },
  { name:'送る量が、回線をこえたら？', en:'Backpressure', h:470, wide:true, tags:['体験','注意'],
    demo:wrap(`${ctl([['mk', '1秒に作る数', 10, 200, 10, 120], ['sd', '1秒に送れる数', 10, 200, 10, 80]])}<div class="kt-row"><b class="rt-k">あふれた時</b><span class="s1"></span></div><div class="kt-lbl">手元にたまっている数（2〜10秒後）</div><div class="rt-hist hs" role="img"></div>${RES}`),
    init:(el) => { let m = 0;
      const run = () => { const a = val(el, 'mk', (v) => v + ' 通'), b = val(el, 'sd', (v) => v + ' 通'), q = [2, 4, 6, 8, 10].map((t) => m ? 0 : calc.queue(a, b, t).left), top = Math.max(1, ...q), e = calc.queue(a, b, 10), over = Math.max(0, a - b);
        $(el, '.hs').innerHTML = q.map((n, i) => `<div><em>${n || 0}</em><i style="height:${n / top * 100}%"></i><small>${i * 2 + 2}秒</small></div>`).join(''); $(el, '.hs').setAttribute('aria-label', `10秒後にたまる数は ${q[4]} 通`);
        verdict($(el, '.res'), !over ? 'ok' : m ? 'ok' : 'bad', !over ? '✓ 作る数より送れる数が多いので、たまりません。' : m === 0 ? `毎秒 ${over} 通ずつたまります。10秒後には、<b>${e.delay.toFixed(1)} 秒前</b>の情報を送っている事になります。メモリーも増え続けます。` : m === 1 ? `✓ 新しい位置が来たら、送る前の古い位置を捨てます。毎秒 ${over} 通を捨てますが、<b>いつも最新</b>が届きます。` : `✓ 作る側を毎秒 ${b} 通まで下げます。1通も捨てないので、<b>落とせない記録</b>に向きます。`); };
      $(el, '.s1').replaceWith(seg(['全部ためる', '古い物を捨てる', '作る側を遅くする'], (i) => { m = i; run(); }, 0).el); live(el, run); },
    desc:'回線が細い相手に送り続けると、手元に<b>送り残し</b>がたまります。位置や点数のように最新だけでよい物は<b>古い物を捨て</b>、記録のように全部要る物は<b>作る側を遅くします</b>。ブラウザの WebSocket には、これを自動で行うしくみがありません。',
    prompt:'カーソルの位置を送る処理で、bufferedAmount が 64KB を超えている間は、新しい位置を1つだけ手元に持ち、減ったらその最新だけを送って。注文の記録は捨てずに、画面の「送信」ボタンを一時的に止めて。遅い回線のまねで確かめて。',
    source:[['MDN WebSocket API（あふれた時の注意）', 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API'], ['MDN bufferedAmount', 'https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/bufferedAmount']], checked:D },
  { name:'小さなメッセージをまとめて送る', en:'Batching', h:350, wide:true, tags:['体験'],
    demo:wrap(`${ctl([['n', '1秒に起きる数', 5, 300, 5, 120], ['sz', '1通の大きさ', 10, 300, 10, 40]])}<div class="kt-row"><b class="rt-k">まとめる間隔</b><span class="s1"></span></div><div class="rt-big bg"></div>${RES}`),
    init:(el) => { const MS = [0, 50, 100, 250, 1000]; let m = 2;
      const run = () => { const n = val(el, 'n', (v) => v + ' 通'), z = val(el, 'sz', (v) => v + ' バイト'), a = calc.batch(n, z, 0), r = calc.batch(n, z, MS[m]);
        $(el, '.bg').innerHTML = big([['1秒に送る回数', Math.round(r.frames) + ' 回'], ['1秒に流れる量', kb(r.bytes)], ['増える待ち（平均）', r.wait + ' ミリ秒']]);
        verdict($(el, '.res'), m === 0 ? (n > 60 ? 'warn' : 'ok') : MS[m] > 250 ? 'warn' : 'ok', m === 0 ? (n > 60 ? `1通ずつ送ると、1秒に ${n} 回の仕事になります。中身が小さくても、受け取る側とサーバーが忙しくなります。` : '✓ この数なら、1通ずつ送っても困りません。') : MS[m] > 250 ? `回数は ${Math.round(a.frames)} 回から ${Math.round(r.frames)} 回に減りますが、最大で1秒おくれます。会話や操作には向きません。` : `✓ 回数は ${Math.round(a.frames)} 回から ${Math.round(r.frames)} 回に減ります。おくれは最大 ${MS[m]} ミリ秒です。`); };
      $(el, '.s1').replaceWith(seg(['まとめない', '50ミリ秒', '100ミリ秒', '250ミリ秒', '1秒'], (i) => { m = i; run(); }, 2).el); live(el, run); },
    desc:'小さなメッセージが多い時は、<b>50〜100ミリ秒ぶんを1通にまとめて</b>配列で送ります。効くのは、量よりも<b>回数</b>です。Cloudflare の公式の説明も、小さな物をたくさん送るより、まとめて少なく送るようすすめています。計算は、WebSocket の1通に付く見出し（2〜10バイト）だけを足した目安です。',
    prompt:'サーバーから配る更新を、部屋ごとに100ミリ秒ためて、1つの配列にまとめて送って。同じ人の位置が何回も入っていたら、最後の1つだけにして。ためている間に何も無ければ送らないで。まとめる前と後で、1秒に送る回数を記録して比べて。',
    source:[['Cloudflare Durable Objects：メッセージをまとめる', 'https://developers.cloudflare.com/durable-objects/best-practices/websockets/'], ['RFC 6455（5.2 節 1通の形）', 'https://www.rfc-editor.org/rfc/rfc6455#section-5.2']], checked:D },
  { name:'合図の間隔は、途中の機器より短く', en:'Keepalive vs idle timeout', h:330, tags:['体験'],
    demo:wrap(`${ctl([['ev', '合図の間隔', 5, 120, 5, 25], ['us', 'つないでいる人', 100, 20000, 100, 2000]])}<div class="kt-row"><b class="rt-k">途中の機器が切るまで</b><span class="s1"></span></div><div class="rt-big bg"></div>${RES}`),
    init:(el) => { const L = [30, 60, 300]; let m = 1;
      const run = () => { const e = val(el, 'ev', (v) => v + ' 秒'), u = val(el, 'us', (v) => v.toLocaleString('ja-JP') + ' 人'), k = calc.keep(e, L[m]);
        $(el, '.bg').innerHTML = big([['1秒に受ける合図', (u / e >= 10 ? fmt(u / e) : (u / e).toFixed(1).replace(/\.0$/, '')) + ' 通'], ['1日', fmt(86400 / e * u) + ' 通']]);
        verdict($(el, '.res'), k, k === 'bad' ? `合図より先に、途中の機器が ${L[m]} 秒で切ります。静かな部屋の人から順に落ちます。` : k === 'warn' ? '間に合いますが、合図が1回落ちると切れます。もう少し短くします。' : `✓ 1回落ちても、次の合図が ${e * 2} 秒までに届くので切れません。`); };
      $(el, '.s1').replaceWith(seg(['30秒', '60秒', '5分'], (i) => { m = i; run(); }, 1).el); live(el, run); },
    desc:'何も流れない通信は、途中の機器が切ります。nginx も、AWS の Application Load Balancer も、<b>初めの設定は60秒</b>です。合図は、その<b>半分より短く</b>します。短すぎると、人数の分だけ仕事と料金が増えます。',
    prompt:'WebSocket のサーバーから25秒ごとに ping を送り、2回続けて返事が無い相手は閉じて。途中の nginx や負荷分散の、何も流れない時に切る秒数を調べて、合図の間隔がその半分より短いかを確かめて。',
    source:[['nginx：WebSocket の中継', 'https://nginx.org/en/docs/http/websocket.html'], ['AWS：Application Load Balancer の設定', 'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/edit-load-balancer-attributes.html']], checked:D },
]);
NX.add('ws', { title:'つなぐ時・閉じる時の決まり', note:'動いてから足すと直す所が増える物です。最初の指示に入れておきます。', layout:'rows', items:[
  { name:'どのページから来たかを確かめる', en:'Origin check', tags:['最重要','注意'],
    desc:'WebSocket は、ほかのサイトのページからもつなげます。Cookie も自動で送られるので、<b>本人のふりをしたつなぎ</b>が通るおそれがあります。サーバーは、つなぐ時に <code>Origin</code> を見て、<b>許したサイトの一覧にある時だけ</b>受けます。一部が合えばよい、という比べ方はしません。',
    prompt:'WebSocket のサーバーで、つなぐ時の Origin を許可の一覧と丸ごと比べて、無い時は 403 で断って。一覧は環境変数で持ち、開発用の localhost は本番に入れないで。許した Origin と、許していない Origin の両方のテストを書いて。',
    source:[['RFC 6455（10.2 節 Origin）', 'https://www.rfc-editor.org/rfc/rfc6455#section-10.2'], ['OWASP WebSocket Security Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html']], checked:D },
  { name:'本人の証明をどう渡すか', en:'Passing credentials to a WebSocket',
    desc:'ブラウザの <code>new WebSocket()</code> に渡せるのは、住所とサブプロトコルだけ。<b>Authorization の見出しは付けられません</b>。ログインの Cookie を使うか、つないだ直後の<b>最初の1通でトークンを送ります</b>。URLに付けると、サーバーの記録に残ります。',
    prompt:'WebSocket につないだら、5秒以内に最初の1通で認証を送る形にして。5秒を過ぎたか、まちがっていたら閉じて。認証が終わるまでは、ほかのメッセージを受けつけないで。トークンをURLに付けている所が無いかも調べて。',
    source:[['MDN WebSocket() の引数', 'https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/WebSocket'], ['OWASP WebSocket Security Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html']], checked:D },
  { name:'ログアウトしたら、つながりも切る', en:'Close sockets on logout', tags:['注意'],
    desc:'ログインを確かめるのがつなぐ時だけだと、ログアウトした後も<b>メッセージが届き続けます</b>。サーバーに「この人のつながり」の表を持ち、ログアウト・停止・権限の変更の時にまとめて閉じます。長くつなぐ物は、30分ごとなど決まった間隔でも確かめ直します。',
    prompt:'人ごとに、いま開いている WebSocket の一覧をサーバーで持って。ログアウト・パスワードの変更・利用停止の時は、その人のつながりを全部閉じて。30分ごとにログインが有効かも確かめて。2つのタブで試すテストを書いて。',
    source:[['OWASP WebSocket Security Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html']], checked:D },
  { name:'自分で決める、閉じた番号', en:'Private close codes (4000–4999)',
    desc:'<b>4000〜4999</b> は、アプリが自由に意味を決めてよい番号です。「4001＝ログインが切れた」「4003＝部屋が無くなった」のように決めると、ブラウザ側で次の動きを分けられます。<code>close()</code> で渡せるのは 1000 か 3000〜4999、理由の文は123バイトまでです。',
    prompt:'WebSocket を閉じる番号を決めて。4001はログイン切れでログイン画面へ、4003は部屋が無いので一覧へ、4008は送りすぎなので60秒後につなぎ直す、にして。番号と動きの表をコードの1か所に置き、知らない番号ならつなぎ直して。',
    code:'const NEXT = {\n  4001: () => goLogin(),        // ログインが切れた\n  4003: () => goList(),         // 部屋が無い\n  4008: () => retryAfter(60),   // 送りすぎ\n};\nws.onclose = (e) => (NEXT[e.code] || reconnect)();', codeLabel:'JavaScript',
    source:[['RFC 6455（7.4.2 節 番号の範囲）', 'https://www.rfc-editor.org/rfc/rfc6455#section-7.4.2'], ['MDN WebSocket.close()', 'https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/close']], checked:D },
  { name:'再起動の番号と、混雑の番号', en:'1012 Service Restart / 1013 Try Again Later',
    desc:'登録された番号の表には、<b>1012（再起動）</b>と<b>1013（後でもう一度）</b>もあります。サーバーを入れかえる時に 1012 で閉じると、ブラウザ側は「少し待ってつなぎ直せばよい」と分かります。<b>1006 で突然切れるのとは、扱いを分けられます</b>。',
    prompt:'新しい版を出す時、WebSocket のサーバーが 1012 で閉じてから止まるようにして。ブラウザ側は、1012 なら1〜10秒のばらばらな時間を待ってつなぎ直し、1013 なら30秒以上待って。画面には「更新中です」と出して。',
    source:[['IANA：WebSocket の番号の一覧', 'https://www.iana.org/assignments/websocket/websocket.xhtml']], checked:D },
  { name:'メッセージの形を先に決める', en:'Message envelope', tags:['おすすめ'],
    desc:'種類の違う物が1本の通信に流れます。全部を<b>同じ入れ物</b>にそろえます。<code>type</code>（種類）・<code>v</code>（形の版）・<code>id</code>（番号）・<code>data</code>（中身）の4つがあれば、後から種類を足せます。知らない種類は、止まらずに読み飛ばします。',
    prompt:'WebSocket で流すメッセージの形を、type・v・id・data の4つにそろえて。種類ごとの data の型を1つのファイルにまとめ、サーバーとブラウザの両方で同じ確かめを使って。知らない type は記録だけして読み飛ばすようにして。',
    code:'{ "type": "message.new", "v": 1, "id": 1042,\n  "data": { "room": "r1", "text": "着いた" } }', codeLabel:'JSON' },
  { name:'1通の大きさと、送る回数に上限', en:'Message size & rate limits', tags:['注意'],
    desc:'上限が無いと、1人が大きな物を送り続けるだけで全員が止まります。OWASP は、1通の大きさは<b>64KB以下がよくある上限</b>とし、送る回数の制限も合わせて付けるようすすめています。画像などの大きな物は、別にアップロードして<b>住所だけ</b>を流します。',
    prompt:'WebSocket のサーバーに上限を付けて。1通は64KBまで、1人あたり1秒に20通まで、1人が同時に開けるのは5本まで。超えたら1回目は警告を返し、続いたら閉じて。上限の数は設定ファイルの1か所に置いて。',
    source:[['OWASP WebSocket Security Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html']], checked:D },
  { name:'圧縮は、要る時だけ', en:'permessage-deflate',
    desc:'WebSocket には、1通ごとに縮める <b>permessage-deflate</b> があります。長い JSON では効きますが、つながりごとに<b>メモリーを使います</b>。OWASP は、秘密の情報といっしょに縮めると手がかりがもれるおそれがあるため、特に要る時以外は切るようすすめています。',
    prompt:'いま流れている WebSocket のメッセージの大きさを、種類ごとに測って表にして。平均が1KBより小さいなら圧縮を切って。大きい種類があれば、圧縮の前に、送らなくてよい項目を減らす案を出して。',
    source:[['RFC 7692（permessage-deflate）', 'https://www.rfc-editor.org/rfc/rfc7692'], ['OWASP WebSocket Security Cheat Sheet', 'https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html']], checked:D },
  { name:'文字でない物を送る', en:'Binary frames / binaryType',
    desc:'WebSocket は、文字だけでなく<b>バイトの並び</b>も送れます。音声のかけらや、位置を小さく詰めた物に使います。受け取る形は <code>binaryType</code> で選び、初めは <code>blob</code>、その場で読むなら <code>arraybuffer</code> にします。まずは JSON で作り、量が問題になってから変えます。',
    prompt:'マイクの音を0.1秒ずつ WebSocket で送りたい。binaryType を arraybuffer にして、先頭に4バイトの通し番号を付けて送って。文字のメッセージ（開始・終了）と、音のかけらを、受け取る側で分けて扱って。',
    source:[['MDN binaryType', 'https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/binaryType']], checked:D },
  { name:'「戻る」で戻ったページのつながり', en:'bfcache and open sockets',
    desc:'ブラウザは、離れたページを丸ごと取っておき、「戻る」で一瞬で見せます（bfcache）。開いたままの WebSocket があると、<b>取っておかないブラウザがあります</b>。<code>pagehide</code> で閉じ、<code>pageshow</code> でつなぎ直して、取りこぼしも埋めます。',
    prompt:'pagehide で WebSocket を閉じ、pageshow の persisted が true の時につなぎ直して、離れていた間の分を取り直して。DevTools の Application にある Back/forward cache の検査で、取っておける事を確かめて。',
    source:[['web.dev：bfcache', 'https://web.dev/articles/bfcache']], checked:D },
  { name:'短い切断を、道具に埋めてもらう', en:'Socket.IO connection state recovery',
    desc:'Socket.IO には、短く切れた人の<b>部屋と、届かなかったメッセージ</b>を戻す機能があります。サーバーで <code>connectionStateRecovery</code> を入れると使えます。戻せたかは <code>socket.recovered</code> で分かります。いつも戻せるとは限らないので、<b>取り直しの道も残します</b>。',
    prompt:'Socket.IO のサーバーで connectionStateRecovery を2分で入れて。ブラウザ側は connect の時に socket.recovered を見て、true ならそのまま、false なら最新の状態を API で取り直して。わざと切って、両方の動きを確かめて。',
    source:[['Socket.IO：Connection state recovery', 'https://socket.io/docs/v4/connection-state-recovery']], checked:D },
] });

/* ================= WebRTC ================= */
NX.into('webrtc', '触って理解する', [
  { name:'人数が増えた時の、線の数', en:'Mesh vs SFU vs MCU', h:480, wide:true, tags:['体験','最重要'],
    demo:wrap(`${ctl([['n', '通話の人数', 2, 12, 1, 6]])}<div class="kt-row"><b class="rt-k">つなぎ方</b><span class="s1"></span></div><div class="pic"></div><div class="rt-big bg"></div>${RES}`),
    init:(el) => { let m = 0; const MID = ['', 'SFU', 'MCU'];
      const run = () => { const n = val(el, 'n', (v) => v + ' 人'), r = calc.call(n, m), P = Array.from({ length:n }, (_, i) => { const a = Math.PI / 2 + i * 2 * Math.PI / n; return [120 + 88 * Math.cos(a), 108 + 82 * Math.sin(a)].map((v) => +v.toFixed(1)); }); let ln = '';
        const line = (a, b, me) => `<line class="${me ? 'me' : ''}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
        if (m) ln = P.slice(1).map((p) => line(p, [120, 108])).join('') + line(P[0], [120, 108], 1); else { for (let i = 1; i < n; i++) for (let j = i + 1; j < n; j++) ln += line(P[i], P[j]); for (let i = 1; i < n; i++) ln += line(P[0], P[i], 1); }
        $(el, '.pic').innerHTML = `<svg class="nx-realtime-net" viewBox="0 0 240 216" role="img" aria-label="${n}人の通話。自分は ${r.up} 本送り、${r.down} 本受ける">${ln}${m ? `<rect x="90" y="90" width="60" height="36" rx="4"/><text x="120" y="109">${MID[m]}</text>` : ''}${P.map((p, i) => `<circle class="${i ? '' : 'me'}" cx="${p[0]}" cy="${p[1]}" r="${i ? 13 : 19}"/>`).join('')}<text x="${P[0][0]}" y="${P[0][1] + 1}" style="font-size:14px">自分</text></svg>`;
        $(el, '.bg').innerHTML = big([['自分が送る映像', r.up + ' 本'], ['自分が受ける映像', r.down + ' 本'], ['送る量（1本1.5Mbpsなら）', (r.up * 1.5).toFixed(1).replace(/\.0$/, '') + ' Mbps']]);
        verdict($(el, '.res'), m === 0 && n > 4 ? 'bad' : 'ok', m === 0 ? (n > 4 ? `全員に同じ映像を ${r.up} 本送ります。家の回線の「送り」は細い事が多いので、苦しくなります。` : '✓ 中継のサーバーが要らないので安く済みます。少人数向けです。') : m === 1 ? `✓ 送るのは1本だけ。中継の SFU が、ほかの ${n - 1} 人に配ります。並べ方も、見る人ごとに変えられます。` : '✓ 送るのも受けるのも1本。中継の MCU が、全員の映像を1枚に合成します。そのぶん、サーバーの計算と費用が大きくなります。'); };
      $(el, '.s1').replaceWith(seg(['直接つなぐ（メッシュ）', 'SFU（配る）', 'MCU（合成する）'], (i) => { m = i; run(); }, 0).el); live(el, run); },
    desc:'<b>メッシュ</b>は、全員が全員へ直接送ります。人数が増えると、送る本数も増えます。<b>SFU</b> は1本受け取って配る中継、<b>MCU</b> は1枚に混ぜて返す中継です。混ぜないぶん、SFU の方がサーバーの計算は軽く済みます。1.5 Mbps は例えの数字です。',
    prompt:'最大8人のビデオ通話を作りたい。メッシュ・SFU・MCU で、1人が送る量、サーバーの費用、作る手間を表で比べて。1本1.5Mbpsで計算して。8人なら SFU のサービスを使う前提で、始め方と、1時間あたりの費用の出し方も書いて。',
    source:[['RFC 7667（つなぎ方の種類）', 'https://www.rfc-editor.org/rfc/rfc7667']], checked:D },
]);
NX.into('webrtc', 'WebRTC の言葉', [
  { name:'同時に話しかけた時の、ゆずる役', en:'Perfect negotiation',
    desc:'2人が同時に「カメラを足したい」と言うと、相談がぶつかって止まります。先に<b>ゆずる役とゆずらない役</b>を決めておくと、ぶつかっても必ず進みます。MDN が書き方の型を公開しています。役は、先に部屋へ入った人をゆずる役にする、などで決めます。',
    prompt:'WebRTC のつなぎの相談を、MDN の Perfect negotiation の型に直して。先に部屋へ入った人をゆずる役（polite）にして。通話の途中で、2人が同時に画面共有を始めても止まらない事を、2つの窓で確かめて。',
    source:[['MDN Perfect negotiation', 'https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Perfect_negotiation']], checked:D },
  { name:'Wi-Fi から携帯回線へ移った時', en:'ICE restart',
    desc:'家を出て回線が変わると、それまでの道が使えなくなります。<code>restartIce()</code> を呼ぶと、<b>通話を切らずに、つながる道だけを探し直せます</b>。シグナリングのつながりが生きている事が前提なので、WebSocket のつなぎ直しとセットで作ります。',
    prompt:'WebRTC の接続の状態を見て、disconnected が5秒続くか failed になったら restartIce() を呼んで。その間は画面に「つなぎ直しています」と出して。スマホで Wi-Fi を切って、10秒以内に通話が戻るかを確かめる手順も書いて。',
    source:[['MDN restartIce()', 'https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/restartIce']], checked:D },
  { name:'データチャンネルの届け方を選ぶ', en:'ordered / maxRetransmits',
    desc:'データチャンネルは、初めは<b>順番どおりに、全部届ける</b>設定です。対戦ゲームの位置のように、古い物を待つ方が困る時は <code>ordered:false</code> と <code>maxRetransmits:0</code> にします。落ちた物は送り直さず、次を届けます。チャットの文字には使いません。',
    prompt:'WebRTC のデータチャンネルを2本に分けて。位置用は ordered:false・maxRetransmits:0、チャットと得点用は初めの設定のままにして。位置には通し番号を付け、古い番号が後から来たら捨てて。',
    code:"const pos  = pc.createDataChannel('pos',  { ordered: false, maxRetransmits: 0 });\nconst chat = pc.createDataChannel('chat');   // 順番どおり・全部届く", codeLabel:'JavaScript',
    source:[['MDN createDataChannel()', 'https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/createDataChannel']], checked:D },
  { name:'通話の調子を、数字で見る', en:'getStats()',
    desc:'「映像がカクカクする」と言われても、原因は見えません。<code>getStats()</code> を使うと、落ちた数・往復の時間・画面の大きさなどを読めます。数秒ごとに記録し、<b>悪い時は利用者にも「回線が弱いです」と知らせます</b>。',
    prompt:'WebRTC の getStats() を5秒ごとに読んで、往復の時間・落ちた割合・1秒のコマ数を記録して。落ちた割合が5%を超えたら、画面に「回線が弱くなっています」と出し、自分の映像の大きさを下げて。',
    source:[['MDN getStats()', 'https://developer.mozilla.org/en-US/docs/Web/API/RTCPeerConnection/getStats']], checked:D },
  { name:'通話中に、自分の画面を見せる', en:'getDisplayMedia()',
    desc:'画面の共有は <code>getDisplayMedia()</code> で始めます。<b>どの窓を見せるかは、毎回かならず本人が選びます</b>。許可を覚えさせる事はできません。ボタンを押した時にだけ呼べます。使えないブラウザもあるので、先に確かめてからボタンを出します。',
    prompt:'通話に画面共有のボタンを付けて。getDisplayMedia が無いブラウザではボタンを出さないで。共有中は枠と「共有を止める」を大きく出し、ブラウザ側の停止ボタンで止められた時（ended）も、元のカメラに戻して。',
    source:[['MDN getDisplayMedia()', 'https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getDisplayMedia']], checked:D },
  { name:'大・中・小の映像を同時に送る', en:'Simulcast',
    desc:'同じカメラの映像を、<b>大きさを変えて2〜3本</b>送る方法です。中継の SFU が、相手の回線や、表示の大きさに合う1本を選んで配ります。1人だけ回線が細くても、全員の画質を下げずに済みます。SFU のサービスなら、設定だけで使える物が多いです。',
    prompt:'使っている SFU のサービスで、サイマルキャストを有効にして。1280×720・640×360・320×180 の3段にし、小さく並んだ人には小さい映像、話している人には大きい映像が届くようにして。1人の回線を遅くして、ほかの人の画質が落ちない事を確かめて。',
    source:[['LiveKit：映像の設定', 'https://docs.livekit.io/transport/media/advanced/'], ['RFC 7667（つなぎ方の種類）', 'https://www.rfc-editor.org/rfc/rfc7667']], checked:D },
  { name:'映像と音声は、必ず暗号になる', en:'DTLS-SRTP', tags:['セキュリティ'],
    desc:'WebRTC では、暗号にしないで映像や音声を送る事が、決まりで<b>禁じられています</b>。自分で設定する物ではありません。ただし、中継のサーバー（SFU や MCU）を通すと、ふつうは<b>そこで一度、中身が開かれます</b>。人に聞かれて困る通話では、信頼できる中継かを確かめます。',
    prompt:'この通話アプリで、映像と音声がどこを通り、どこで暗号が開かれるかを図にして。中継のサービスの会社・置いてある国・録画の有無も一覧にして。利用者向けの説明文の案も、専門の言葉を使わずに書いて。',
    source:[['RFC 8827（WebRTC の安全の決まり）6.5 節', 'https://www.rfc-editor.org/rfc/rfc8827'], ['RFC 7667（6 節 中継と安全）', 'https://www.rfc-editor.org/rfc/rfc7667']], checked:D },
]);

/* ================= 同時編集 ================= */
NX.into('sync', '触って理解する', [
  { name:'版の番号で、上書きを止める', en:'Compare-and-set save', h:420, wide:true, tags:['体験','最重要'],
    demo:wrap(`<div class="rt-chk"><label><input type="checkbox" class="ck"> サーバーで版の番号を確かめる</label></div><div class="nx-realtime-desk ds"></div><div class="kt-row"><button type="button" class="kt-btn pri sb">Bさんが保存する</button><button type="button" class="kt-btn rl">Bさんが最新を読み直す</button><button type="button" class="kt-btn rs">最初から</button></div>${RES}`),
    init:(el) => { let s, b, msg;
      const reset = () => { s = { v:4, time:'11時', place:'南口' }; b = { v:3, time:'10時', place:'北口' }; msg = ['', 'Aさんは時間を11時に変えて、もう保存しました（版4）。Bさんの画面は<b>版3のまま</b>で、場所だけを北口に変えています。Bさんが保存すると、どうなるでしょう。']; };
      const run = () => { $(el, '.ds').innerHTML = `<div><span class="hd">Aさんが変えた所</span>時間を <mark>11時</mark> に</div><div><span class="hd">サーバーの予定（版${s.v}）</span>${s.time}・${s.place}</div><div><span class="hd">Bさんの画面（元は版${b.v}）</span>${b.time}・<mark>${b.place}</mark></div>`; verdict($(el, '.res'), msg[0], msg[1]); };
      $(el, '.sb').onclick = () => { if ($(el, '.ck').checked && b.v !== s.v) msg = ['warn', `<b>409（ぶつかりました）</b>。Bさんの元は版${b.v}ですが、サーバーは版${s.v}です。保存せずに断り、「先に変えた人がいます」と伝えます。次は、最新を読み直します。`];
        else { const lost = b.time === '10時'; s = { v:s.v + 1, time:b.time, place:b.place }; b.v = s.v; msg = lost ? ['bad', 'Bさんの画面の<b>古い10時</b>まで書きこまれ、Aさんの変更が消えました。だれにも知らせは出ません。'] : ['ok', `✓ ${s.time}・${s.place} で保存できました。2人の変更がどちらも残っています。`]; } run(); };
      $(el, '.rl').onclick = () => { b = { v:s.v, time:s.time, place:'北口' }; msg = ['', `最新の ${s.time} を読み、自分の変更（北口）を重ねました。これで保存できます。`]; run(); };
      $(el, '.rs').onclick = $(el, '.ck').onchange = () => { reset(); run(); }; reset(); run(); },
    desc:'保存する時に「<b>版3を元に変えました</b>」と送ります。サーバーの版が進んでいたら、保存せずに断ります。1つのメモや予定を、たまに2人で変えるくらいなら、これで足ります。断った時に<b>書いた文を消さない</b>事が大事です。',
    prompt:'予定の保存に、版の番号（version）の確かめを入れて。更新の SQL の条件に version を入れ、変わった行が0なら 409 を返して。画面では、自分の書いた文を残したまま、最新との違いを並べて見せて。2人が同時に保存するテストも書いて。' },
  { name:'相手の時計との、ずれを測る', en:'Clock offset (NTP-style)', h:430, wide:true, tags:['体験'],
    demo:wrap(`${ctl([['sf', 'サーバーの時計のずれ', -2000, 2000, 50, 800], ['go', '行きにかかる時間', 10, 500, 10, 60], ['bk', '帰りにかかる時間', 10, 500, 10, 140]])}<div class="kt-tblwrap" tabindex="0" role="region" aria-label="4つの時刻"><table class="kt-tbl"><tbody class="tb"></tbody></table></div><div class="rt-big bg"></div>${RES}`),
    init:(el) => live(el, () => { const ms = (v) => (v > 0 ? '+' : '') + v + ' ms', s = val(el, 'sf', ms), g = val(el, 'go', (v) => v + ' ms'), b = val(el, 'bk', (v) => v + ' ms'), r = calc.clock(s, g, b), er = r.est - s;
      $(el, '.tb').innerHTML = [['T1 自分が送った', '自分の時計', r.t1], ['T2 サーバーが受けた', 'サーバーの時計', r.t2], ['T3 サーバーが返した', 'サーバーの時計', r.t3], ['T4 自分が受けた', '自分の時計', r.t4]].map((x) => `<tr><td>${x[0]}</td><td>${x[1]}</td><td class="num">${x[2]}</td></tr>`).join('');
      $(el, '.bg').innerHTML = big([['計算で出したずれ', ms(r.est) + ''], ['往復の時間', r.trip + ' ms'], ['本当のずれとの差', ms(er)]]);
      verdict($(el, '.res'), Math.abs(er) <= 50 ? 'ok' : 'warn', er === 0 ? '✓ 行きと帰りが同じ時間なら、ずれはぴったり出ます。' : `行きと帰りの差（${Math.abs(g - b)} ms）の<b>半分</b>だけ、答えがずれます。何回か測って、往復がいちばん短かった回の答えを使います。`); }),
    desc:'スマホの時計は、人によって数秒ずれている事があります。だから<b>並び順は、サーバーが付けた時刻か番号</b>で決めます。残り時間の表示などで時計を合わせたい時は、4つの時刻から<code>((T2−T1)+(T3−T4))÷2</code> で、ずれを出します。',
    prompt:'オークションの残り時間を、全員の画面で同じに見せたい。サーバーの時刻との差を5回測り、往復がいちばん短い回の差を使って。残り時間はその差を足して出し、終わりの判定は必ずサーバーで行って。スマホの時計を5分ずらして確かめて。',
    source:[['RFC 5905（NTP）8 節', 'https://www.rfc-editor.org/rfc/rfc5905#section-8']], checked:D },
]);
NX.into('sync', '合わせ方の言葉', [
  { name:'最後に決めるのはサーバー', en:'Server authority', tags:['最重要'],
    desc:'得点・所持金・在庫のように大事な値は、<b>サーバーの答えだけを正しいとします</b>。ブラウザから受け取るのは「撃った」「1個買う」という<b>やりたい事</b>だけ。結果の数字は受け取りません。ずるを防げて、全員の画面もそろいます。',
    prompt:'この対戦ゲームで、ブラウザから得点や体力の数字を送っている所を全部さがして。送るのは操作だけにし、結果はサーバーで計算して配るように直して。ありえない速さの操作は、サーバーで断って。',
    source:[['Unity Netcode：遅れへの対処', 'https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.7/manual/learn/dealing-with-latency.html']], checked:D },
  { name:'先に動かして、後で答え合わせ', en:'Client-side prediction & reconciliation',
    desc:'サーバーの答えを待つと、押してから動くまでが遅く感じます。そこで<b>自分の画面だけ先に動かし</b>、答えが届いたら比べて、違っていれば直します。急に飛ばすと気持ち悪いので、短い時間でなめらかに寄せます。<b>直せる物にだけ</b>使います。',
    prompt:'自分のキャラクターは、押したらすぐ動かして。操作に番号を付けて送り、サーバーから位置が届いたら、その後の操作を重ねて計算し直して。ずれが小さい時は0.1秒で寄せ、大きい時はすぐ直して。往復200ミリ秒のまねで確かめて。',
    source:[['Unity Netcode：遅れへの対処', 'https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.7/manual/learn/dealing-with-latency.html']], checked:D },
  { name:'自分の変更だけを元に戻す', en:'Collaborative undo (Y.UndoManager)',
    desc:'同時編集で「元に戻す」を押した時、<b>ほかの人が書いた文まで消えては困ります</b>。Yjs の <code>Y.UndoManager</code> は、手元の変更だけを覚えて戻します。続けて打った文字は、初めの設定では0.5秒以内をひとまとめにします。',
    prompt:'Yjs の共同編集に、元に戻す・やり直すを付けて。Y.UndoManager で自分の変更だけを対象にし、Ctrl+Z と Ctrl+Shift+Z、画面のボタンの両方で動くようにして。2つの窓で、相手の文が消えない事を確かめて。',
    source:[['Yjs：Y.UndoManager', 'https://docs.yjs.dev/api/undo-manager']], checked:D },
  { name:'文書を手元にも置いておく', en:'y-indexeddb',
    desc:'共同編集の文書を、ブラウザの中の保存場所（IndexedDB）にも置く方法です。次に開いた時は<b>手元からすぐ表示</b>でき、電波が無くても書けます。つながったら、足りない差だけをやりとりします。共用のPCでは、ログアウトの時に消します。',
    prompt:'Yjs の文書を y-indexeddb で手元にも保存して。開いたら手元の内容をすぐ出し、つながったら差だけを合わせて。「手元に保存済み」「全員に届いた」を分けて表示し、ログアウトの時は手元の分を消して。',
    source:[['Yjs：Offline Support', 'https://docs.yjs.dev/getting-started/allowing-offline-editing']], checked:D },
  { name:'送れなかった物の、置き場所', en:'Outbox queue',
    desc:'電波が無い時に送信を押されたら、<b>送信待ちの箱</b>に入れて手元に保存します。つながったら、入れた順に送ります。同じ物が2回送られても困らないように、<b>ブラウザで作った番号</b>を付けます。画面では「送信待ち」と「送った」を見分けられるようにします。',
    prompt:'オフラインで書いたコメントを、IndexedDB の送信待ちの箱に入れて。つながったら古い順に1件ずつ送り、サーバーは送り側の番号で重なりを捨てて。送信待ち・送信中・失敗を文字で出し、失敗には「もう一度送る」と「消す」を付けて。' },
  { name:'まだ届いていない印', en:'Pending writes',
    desc:'手元の変更をすぐ画面に出す作りでは、<b>本当に保存されたかが見えません</b>。Firestore では <code>hasPendingWrites</code> が true の間、まだサーバーに届いていないと分かります。自分で作る時も、薄い色だけでなく「保存中」と文字で出します。',
    prompt:'Firestore の onSnapshot で metadata.hasPendingWrites を見て、届くまでは「保存中」、届いたら「保存しました」と出して。10秒たっても届かない時は「電波を確かめてください」に変えて。機内モードで確かめて。',
    source:[['Firebase：Firestore の更新を受け取る', 'https://firebase.google.com/docs/firestore/query-data/listen']], checked:D },
  { name:'丸ごとと、差分の組み合わせ', en:'Snapshot + deltas',
    desc:'後から入った人に、最初からの変更を全部流すと、時間がかかります。まず<b>いまの状態を丸ごと1回</b>（スナップショット）送り、その後は<b>変わった所だけ</b>（差分）を送ります。丸ごとに「何番まで入っているか」を書いておくと、間が抜けません。',
    prompt:'ホワイトボードの部屋に入った人へ、いまの状態を丸ごと送り、その状態が含む最後の番号も付けて。それより後の差分だけを続けて流して。差分が500件たまるごとに、サーバーで丸ごとを作り直して。' },
]);

/* ================= プレゼンス ================= */
const POS = (t) => 50 - 42 * Math.cos(t * 2 * Math.PI / 5);
NX.into('presence', '触って理解する', [
  { name:'とびとびの位置を、なめらかに見せる', en:'Interpolation', h:360, wide:true, tags:['体験','動き'],
    demo:wrap(`${ctl([['hz', '1秒に届く回数', 2, 20, 1, 4]])}<div class="nx-realtime-lane"><span>相手の本当の動き</span><div class="l0"></div><span>届いた位置に置くだけ</span><div class="l1"></div><span>前の位置からつなぐ</span><div class="l2"></div></div>${RES}`),
    init:(el) => { const still = matchMedia('(prefers-reduced-motion: reduce)').matches, L = [0, 1, 2].map((i) => $(el, '.l' + i)); let raf = 0, hz = 4;
      L.forEach((l, i) => { l.innerHTML = (i ? '<s></s>'.repeat(6) : '') + `<i class="${['real', 'raw', ''][i]}"></i>`; });
      const draw = (t) => { const k = Math.floor(t * hz), f = t * hz - k, a = POS((k - 1) / hz), b = POS(k / hz); [POS(t), b, a + (b - a) * f].forEach((x, i) => { $(L[i], 'i').style.left = x + '%'; }); [1, 2].forEach((i) => $$(L[i], 's').forEach((s, j) => { s.style.left = POS((k - j) / hz) + '%'; })); };
      const run = () => { hz = val(el, 'hz', (v) => v + ' 回'); const d = Math.round(1000 / hz); verdict($(el, '.res'), hz >= 8 ? 'ok' : 'warn', `届くのは ${d} ミリ秒ごと。つないで見せる方は、次の位置が届くまで待つので、<b>${d} ミリ秒おくれて</b>動きます。${hz >= 8 ? 'この回数なら、おくれはほとんど気になりません。' : '少ない回数でも、つなげばなめらかに見えます。'}`); if (still) draw(1.38); };
      live(el, run); if (still) return; const t0 = performance.now(); const tick = () => { draw(6 + (performance.now() - t0) / 1000); raf = requestAnimationFrame(tick); }; tick(); return () => cancelAnimationFrame(raf); },
    desc:'ほかの人のカーソルやキャラクターは、1秒に10回ほどしか届きません。届いた所に置くだけだと、カクカクします。<b>1つ前の位置から、いま届いた位置へ、少しおくれて動かす</b>と、なめらかになります。自分の操作には使いません。',
    prompt:'ほかの人のカーソルを、届いた位置の間をつないで動かして。1つ前と今の位置を時刻つきで持ち、100ミリ秒おくれの時刻で間を計算して。500ミリ秒より長く届かない時は、つながずにその場で止めて。動きを減らす設定では、つながずに置くだけにして。',
    source:[['Unity Netcode：つなぎの説明', 'https://docs.unity3d.com/Packages/com.unity.netcode.gameobjects@2.7/manual/learn/clientside-interpolation.html']], checked:D },
]);
NX.into('presence', 'プレゼンスの要点', [
  { name:'「3人が見ています」を正しく数える', en:'Count people, not connections',
    desc:'1人が PC とスマホで開くと、つながりは2本です。本数をそのまま出すと、人数が多くなります。<b>人の番号でまとめて</b>数えます。ログインしていない人は、ブラウザごとに作った番号で数えます。1本が切れても、ほかが残っていれば「いる」とします。',
    prompt:'「○人が見ています」の数を、つながりの数でなく人の数にして。1人が3つのタブで開いたら1人、2つ閉じても1人、全部閉じて10秒たったら0人になるようにして。この3つの場合のテストも書いて。' },
  { name:'30秒の決まりを借りる', en:'Yjs Awareness',
    desc:'Yjs には、カーソルの場所や名前を分け合う <b>Awareness</b> があります。文書とは別に扱われ、保存されません。<b>30秒、相手の更新が届かないと、いないとみなします</b>。名前と色とカーソルなら、自分で作らずにこれを使えます。',
    prompt:'Yjs の Awareness を使って、共同編集の画面に、相手の名前・色・カーソルの場所を出して。色は背景とのくっきりさを確かめて選び、名前も並べて。ページを閉じる時は setLocalState(null) で、すぐ消えるようにして。',
    source:[['Yjs：Awareness', 'https://docs.yjs.dev/api/about-awareness']], checked:D },
  { name:'切れた時にする事を、先に預ける', en:'onDisconnect',
    desc:'切れた後のブラウザには、もう何も頼めません。Firebase の Realtime Database では、つながっている間に<b>「切れたらこう書いて」とサーバーに預けておけます</b>。オンラインの印を消す、最後にいた時刻を書く、といった片づけに向きます。',
    prompt:'Firebase Realtime Database で在席の表示を作って。つながったら online を true にし、onDisconnect で false と最後の時刻（サーバーの時刻）を書く予約をして。タブを2つ開いて1つ閉じても、オフラインにならない作りにして。',
    source:[['Firebase：切れた時の機能（Web）', 'https://firebase.google.com/docs/database/web/offline-capabilities']], checked:D },
  { name:'タブが何枚でも、つながりは1本', en:'Shared connection across tabs (SharedWorker)',
    desc:'同じサイトを5枚のタブで開くと、WebSocket も5本になります。<b>SharedWorker</b> は、同じサイトの複数のタブが共同で使う裏のプログラムです。ここに1本だけ開き、届いた物を各タブへ配ります。主なブラウザの最新版で使えるのは2026年5月からなので、<b>使えない時は今までどおり</b>つなぎます。',
    prompt:'WebSocket を SharedWorker の中に1本だけ開いて、全部のタブで使い回して。SharedWorker が無いブラウザでは、タブごとにつなぐ形に切りかえて。最後のタブを閉じたらつながりも閉じて。タブ5枚で、サーバー側の本数が1本になる事を確かめて。',
    source:[['MDN SharedWorker', 'https://developer.mozilla.org/en-US/docs/Web/API/SharedWorker']], checked:D },
]);

/* ================= 動かす場所と規模 ================= */
NX.into('run', '触って理解する', [
  { name:'部屋に分けると、どれだけ減る？', en:'Rooms & fan-out', h:380, wide:true, tags:['体験'],
    demo:wrap(`${ctl([['al', '全員の人数', 10, 2000, 10, 500], ['rm', '1部屋の人数', 2, 200, 1, 20], ['mn', '1人が1分に送る数', 1, 60, 1, 6]])}<div class="rt-bk bk"></div><div class="rt-big bg"></div>${RES}`),
    init:(el) => live(el, () => { const a = val(el, 'al', (v) => v.toLocaleString('ja-JP') + ' 人'), b = val(el, 'rm', (v) => v + ' 人'), n = val(el, 'mn', (v) => v + ' 通'), r = calc.rooms(a, b, n), w = r.split / r.one * 100;
      $(el, '.bk').innerHTML = `<div><small>分けない</small><i style="width:100%"></i><b>${fmt(r.one)}</b></div><div><small>分ける</small><i style="width:${Math.max(.6, w)}%"></i><b>${fmt(r.split)}</b></div>`;
      $(el, '.bg').innerHTML = big([['部屋の数', r.count + ' 部屋'], ['1秒に配る数（分けた時）', fmt(r.split) + ' 通'], ['1か月（分けた時）', fmt(r.split * 86400 * 30) + ' 通']]);
      verdict($(el, '.res'), r.split > 5000 ? 'warn' : 'ok', a <= b ? '全員が1つの部屋に入るので、配る数は変わりません。' : `配る数は、全員に配る時の <b>${w < 1 ? w.toFixed(1) : Math.round(w)}%</b> です。${r.split > 5000 ? 'それでも多めです。まとめ送りと、間引きも足します。' : '人が増えても、部屋の大きさが同じなら、増え方はゆるやかです。'}`); }),
    desc:'全員に配ると、数は<b>人数の2乗</b>で増えます。<b>部屋（ルーム・チャンネル）</b>に分け、関係のある人にだけ配れば、大きく減ります。部屋は会話だけの物ではありません。「この注文を見ている人」「この地図の範囲を見ている人」も部屋です。',
    prompt:'WebSocket のサーバーに部屋の仕組みを入れて。入る・出る・部屋の中だけに配る、の3つを作って。部屋に入る時は、その人に見る権利があるかをサーバーで確かめて。空になった部屋は消して。1秒に配った数を部屋ごとに記録して。' },
]);
NX.into('run', '規模の言葉', [
  { name:'その場で消える配り方と、残る配り方', en:'Redis Pub/Sub vs Streams',
    desc:'Redis の Pub/Sub は<b>多くて1回</b>しか届けません。受け手が切れていた間の物は、<b>二度と届きません</b>。取りこぼしを埋めたいなら、番号つきで残る <b>Redis Streams</b> を使います。カーソルは Pub/Sub、会話は Streams、のように分けられます。',
    prompt:'いま Redis の Pub/Sub で配っているメッセージを、種類ごとに見直して。カーソルと入力中は Pub/Sub のまま、会話と通知は Redis Streams にして。つなぎ直した人は最後の番号から XREAD で読み、残す数は部屋ごとに最大1000件にして。',
    source:[['Redis：Pub/Sub', 'https://redis.io/docs/latest/develop/pubsub/'], ['Redis：Streams', 'https://redis.io/docs/latest/develop/data-types/streams/']], checked:D },
  { name:'データベースから知らせてもらう', en:'PostgreSQL LISTEN / NOTIFY',
    desc:'PostgreSQL には、「変わったよ」と知らせる <code>NOTIFY</code> と、待つ <code>LISTEN</code> があります。Redis を足さずに、小さく始められます。送れる文は<b>8000バイトより短く</b>が初めの設定です。中身は送らず、<b>行の番号だけ</b>を知らせて、読み直してもらいます。',
    prompt:'注文の表に行が増えたら、PostgreSQL のトリガーで注文の番号だけを NOTIFY して。サーバーは専用の接続1本で LISTEN し、番号で読み直してから SSE で配って。LISTEN の接続が切れたら、つなぎ直して未処理の分も読み直して。',
    source:[['PostgreSQL：NOTIFY', 'https://www.postgresql.org/docs/current/sql-notify.html']], checked:D },
  { name:'置き場所ごとの、つながりの寿命', en:'Connection lifetime limits', tags:['注意'],
    desc:'サーバーレスの置き場所では、つながりにも<b>終わりの時間</b>があります。Google の Cloud Run は初めの設定が5分、最長60分。Vercel の関数も、最大時間が来ると切れます。こわれたのではなく<b>決まりどおりの切断</b>なので、つなぎ直しと取り直しを必ず入れます。',
    prompt:'このアプリの WebSocket を Cloud Run に置く。リクエストの最大時間を60分にし、それでも切れる前提で、つなぎ直しと取りこぼしの取り直しを入れて。全員が同時に切れないように、サーバーから50〜58分の間でばらばらに閉じて。',
    source:[['Google Cloud Run：WebSocket', 'https://docs.cloud.google.com/run/docs/triggering/websockets'], ['Vercel：Functions と WebSocket', 'https://vercel.com/docs/functions/websockets']], checked:D },
  { name:'つないだまま眠らせる', en:'WebSocket hibernation',
    desc:'静かな部屋のために、サーバーを起こしたままにするとお金がかかります。Cloudflare の Durable Objects は、<b>つながりを保ったまま眠り</b>、メッセージが来た時だけ起きます。眠ると<b>メモリーの中身は消える</b>ので、残したい物は保存しておきます。',
    prompt:'Cloudflare の Durable Objects で、1部屋1つのチャットを作って。Hibernation WebSocket API を使い、人の情報は serializeAttachment で、会話は保存場所に残して。眠って起きた後も、名前と会話が正しく出る事を確かめて。',
    source:[['Cloudflare Durable Objects と WebSocket', 'https://developers.cloudflare.com/durable-objects/best-practices/websockets/']], checked:D },
  { name:'Supabase の2つの届け方', en:'Postgres Changes vs Broadcast',
    desc:'<b>Postgres Changes</b> は、表の変更をそのまま届けます。手軽ですが、変更1回ごとに<b>見ている人数分の権限の確かめ</b>が走ります。同じ変更を約3,000人より多くが見るなら、公式は <b>Broadcast</b> をすすめています。1回送れば、全員に配られるからです。',
    prompt:'Supabase の Postgres Changes で作ったライブの画面を、同時に5,000人が見る前提で見直して。データベースのトリガーから Broadcast で配る形に変え、送る中身は番号と変わった項目だけにして。変える前と後で、1回の変更で起きる処理の数を比べて。',
    source:[['Supabase：Postgres Changes', 'https://supabase.com/docs/guides/realtime/postgres-changes']], checked:D },
  { name:'部屋に入ってよい人を決める', en:'Realtime Authorization (Supabase)', tags:['セキュリティ'],
    desc:'部屋の名前を知っていれば誰でも入れる、では困ります。Supabase では、<code>realtime.messages</code> の表に<b>行ごとの権限（RLS）</b>を書いて、受け取る・送る・在席を出す、を別々に許せます。設定の「Allow public access」を切ると、許した人だけの部屋になります。',
    prompt:'Supabase Realtime の部屋を private にして、realtime.messages に RLS の決まりを書いて。部屋の参加者だけが受け取れて、書きこみの権利がある人だけが送れるようにして。参加していない人の鍵で入れない事を、テストで確かめて。',
    source:[['Supabase：Realtime Authorization', 'https://supabase.com/docs/guides/realtime/authorization']], checked:D },
  { name:'止める前に、順番に帰ってもらう', en:'Graceful shutdown / connection draining',
    desc:'新しい版を出すたびにサーバーが急に止まると、全員が同時に切れて、同時に戻ってきます。先に<b>新しいつなぎを断り</b>、いる人を<b>30秒ほどかけて少しずつ</b>閉じ、残りの保存を終えてから止めます。入れかえは、人の少ない時間に行います。',
    prompt:'WebSocket のサーバーが終了の合図（SIGTERM）を受けたら、新しいつなぎを断り、いまの人を30秒かけて均等に閉じて。書きかけの保存が終わるまで待ち、最大60秒で終わって。1000本つないだ状態で、最大何本が同時に戻るかを測って。' },
  { name:'見張っておく5つの数字', en:'Realtime metrics',
    desc:'①いまの<b>つながりの数</b> ②1秒に<b>配った数</b> ③送ってから<b>届くまでの時間</b> ④1分の<b>つなぎ直しの回数</b> ⑤<b>送り残し</b>の量。④が急に増えたら、どこかで切れています。平均だけでなく、遅い方から5%の人の時間も見ます。',
    prompt:'WebSocket のサーバーに、つながりの数・配った数・届くまでの時間・つなぎ直しの回数・送り残しの量の記録を入れて。1分ごとにまとめ、届くまでの時間は中央の値と遅い5%の値を出して。つなぎ直しがふだんの3倍になったら知らせて。' },
]);

/* ================= AI に頼む ================= */
const TESTQ = [
  ['トンネルに入って切れた後、続きが正しく届くか', 0, '「オフライン」にして30秒待ち、戻します。抜けと重なりが無いかを、番号で見ます。'],
  ['電波の弱い場所で、位置の表示がどんどん遅れないか', 1, '遅い回線にすると、送り残しがたまる様子が分かります。'],
  ['2人が同じメモを同時に変えた時、片方の文が消えないか', 2, 'ふつうの窓と、シークレットの窓で、別の人としてログインします。'],
  ['返事に3秒かかる時、ボタンが二重に押されないか', 1, '遅くすると、押した後の「送信中」の見せ方も確かめられます。'],
  ['1人が2枚のタブで開いた時、「2人」と数えないか', 2, '同じ人で2枚開き、1枚ずつ閉じて、人数の変わり方を見ます。'],
];
NX.into('ai', '触って理解する', [
  { name:'どの試し方で見つかる？', en:'Match the test to the bug', h:380, wide:true, tags:['クイズ'],
    demo:wrap(`<div class="rt-qs qz"></div>${RES}`),
    init:(el) => sorter(el, TESTQ, ['オフラインにする', '回線を遅くする', '窓を2つ開く']),
    desc:'リアルタイムの不具合は、自分の机の速い回線では<b>まず出ません</b>。ブラウザの開発者ツールには、「オフライン」と「遅い回線」のまねがあります。<b>切る・遅くする・2人で使う</b>。この3つを、公開の前に1回ずつ行います。',
    prompt:'このリアルタイム機能の試し方を、「オフライン30秒」「遅い回線」「窓を2つ」の3つに分けて、手順と正しい結果を表にして。ブラウザの自動テストにできる物は、テストのコードも書いて。',
    source:[['Chrome DevTools：Network の機能', 'https://developer.chrome.com/docs/devtools/network/reference']], checked:D },
]);
NX.into('ai', '頼み方', [
  { name:'WebSocket も遅くして試す', en:'Throttle WebSockets in DevTools',
    desc:'Chrome の開発者ツールは、99版から <b>WebSocket にも回線の遅さのまね</b>が効きます。Network の欄で Throttling を「3G」などに変え、WebSocket を選んで「Messages」を開くと、1通ずつ届く様子が見えます。',
    prompt:'Chrome の開発者ツールで、WebSocket を遅い回線のまねで試す手順を、初めての人向けに番号つきで書いて。どの表示が何秒以内に変われば合格か、画面ごとの基準も付けて。',
    source:[['Chrome 99 の開発者ツール', 'https://developer.chrome.com/blog/new-in-devtools-99']], checked:D },
  { name:'切断を、自動テストで起こす', en:'Playwright routeWebSocket',
    desc:'ブラウザの自動テストの道具 Playwright には <code>routeWebSocket</code> があります。サーバーの代わりに返事をしたり、<b>途中のメッセージを止めたり、書きかえたり</b>できます。手では起こしにくい「3通目だけ届かない」も、毎回同じように試せます。',
    prompt:'Playwright の routeWebSocket で、3通目だけを捨てるテストを書いて。画面が抜けに気づき、足りない分を取り直して、最後に5通が番号順に並ぶ事を確かめて。つながりを途中で閉じるテストも足して。',
    source:[['Playwright：WebSocket のまね', 'https://playwright.dev/docs/mock']], checked:D },
  { name:'たくさんの人のまねをする', en:'Load testing with k6',
    desc:'自分の2つの窓では、500人の時の動きは分かりません。k6 という道具は、<b>たくさんの利用者のまね</b>をして WebSocket につなげます。必ず<b>自分のサーバーの、試し用の環境</b>に向けて使います。サービスの料金と利用の決まりも、先に確かめます。',
    prompt:'k6 の k6/websockets で、試し用のサーバーに100人から500人まで5分かけて増やすテストを書いて。1人は10秒に1通送る。届くまでの時間の遅い5%が500ミリ秒を超えるか、つなぐ失敗が1%を超えたら不合格にして。本番の住所には向けないで。',
    source:[['Grafana k6：WebSockets', 'https://grafana.com/docs/k6/latest/using-k6/protocols/websockets/']], checked:D },
]);
})();
