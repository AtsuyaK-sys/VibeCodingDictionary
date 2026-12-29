/* ブラウザ拡張辞典 — A: はじめる / 部品と manifest / 権限 / コンテンツスクリプト / service worker */
(function(){
const { $, $$, esc, seg } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="ex-q" data-i="${i}"><span>${q}</span><div class="ex-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.ex-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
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
window.EXX = { S, C, T, verdict, sorter, checklist };

/* ================= 1. はじめる ================= */
const CAN = [
  ['見ているページの文字を、ボタンひとつで要約する', 0, 'ボタン（ポップアップ）と、ページを読むスクリプトで作れます。要約は AI の API を呼びます。'],
  ['いつも使うサイトに、自分用のボタンや表示を足す', 0, 'コンテンツスクリプトで、そのサイトのページに要素を足せます。'],
  ['ブラウザを閉じている間も、ずっと動き続けて見張る', 1, '拡張は、ブラウザが開いている間だけ動きます。止まらない見張りは、サーバーや自動化の仕事です。'],
  ['パソコンの中のどのファイルでも、勝手に読み書きする', 1, '拡張は、ブラウザの中の決まった範囲でしか動けません。ファイルは、利用者が選んだ物だけです。'],
  ['右クリックのメニューに「選んだ文字を翻訳」を足す', 0, 'contextMenus の権限で、右クリックのメニューに項目を足せます。'],
];
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'<b>ブラウザ拡張</b>は、Chrome や Edge などに機能を足す小さなプログラムです。中身は <b>HTML・CSS・JavaScript</b> と、設定を書いた <b>manifest.json</b>。ふだん見ているサイトに、自分用の便利な機能を足せます。',
  sections:[
    C('触って理解する', [
      { name:'拡張で作れる？', en:'What extensions can do', h:380, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="ex-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, CAN, ['作れる', '作れない']),
        desc:'拡張は、<b>ブラウザが開いている間</b>に、<b>許された範囲</b>（権限）でだけ動きます。ページを読む・書きかえる・ボタンやメニューを足す・横に画面を出す、が得意です。',
        prompt:'見ているページの本文を、ツールバーのボタンを押したら3行で要約する Chrome 拡張を、Manifest V3 で作って。権限は activeTab と scripting だけにして、ファイルの構成と、読みこんで試す手順も書いて。' },
    ], null, true),
    S('言葉', [
      T('Manifest V3', 'MV3', '今の拡張の決まり（第3版）。Chrome では古い Manifest V2 の拡張は、2025年に止められ、2026年8月にはウェブストアからも全部消えました。AI が V2 の書き方を出したら、V3 に直してもらいます。', null, ['最重要']),
      T('manifest.json', 'Manifest', '拡張の名前・版・使う部品・権限を書くファイル。拡張のフォルダの一番上に置きます。'),
      T('権限', 'Permissions', '拡張ができることの範囲。入れるときに、利用者に警告として見せられます。少ないほど安心されます。'),
      T('Chromium の仲間', 'Chromium browsers', 'Chrome・Edge・Brave・Opera などは同じ仕組み（Chromium）なので、同じ拡張がほぼそのまま動きます。Firefox も多くは同じ書き方で動きます。'),
      T('読みこんで試す', 'Load unpacked', 'chrome://extensions で「デベロッパー モード」をオンにして「パッケージ化されていない拡張機能を読み込む」からフォルダを選ぶと、ストアに出さずに試せます。', null, ['最重要']),
    ]),
  ]});

/* ================= 2. 部品と manifest ================= */
const PARTS = [['popup', 'ボタンの小窓'], ['content', 'ページに入る'], ['background', '裏で待つ'], ['menu', '右クリック'], ['storage', '保存'], ['panel', '横の画面']];
TABS.push({ id:'parts', label:'部品と manifest', icon:'🧩',
  intro:'拡張は、いくつかの<b>部品</b>の組み合わせです。ボタンを押すと開く<b>ポップアップ</b>、ページの中で動く<b>コンテンツスクリプト</b>、裏で出来事を待つ <b>service worker</b>。使う部品を manifest.json に書きます。',
  sections:[
    C('触って理解する', [
      { name:'部品を選んで manifest を作る', en:'Build a manifest', h:420, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="ex-opt op"></div><pre class="ex-code mf kt-grow"></pre><div class="kt-verdict res"></div></div>',
        init:(el) => { const on = { popup:true, content:true };
          $(el, '.op').innerHTML = PARTS.map(([k, t]) => `<label><input type="checkbox" data-k="${k}" ${on[k] ? 'checked' : ''}> ${t}</label>`).join('');
          const run = () => { $$(el, '.op input').forEach(x => on[x.dataset.k] = x.checked); const json = EXC.manifest(Object.assign({ name:'ページ要約' }, on)), m = JSON.parse(json);
            $(el, '.mf').textContent = json;
            const files = ['manifest.json'].concat(m.action && m.action.default_popup ? ['popup.html'] : [], m.content_scripts ? ['content.js'] : [], m.background ? ['background.js'] : [], m.side_panel ? ['panel.html'] : []);
            verdict($(el, '.res'), 'ok', `作るファイル：<b>${files.join('・')}</b>${m.permissions ? `<br>使う権限：${m.permissions.join('・')}` : ''}`); };
          $$(el, '.op input').forEach(x => x.onchange = run); run(); },
        desc:'<b>action</b> はツールバーのボタン（<code>default_popup</code> で小窓）、<b>content_scripts</b> は決まったページで動くスクリプト、<b>background</b> は裏で動く service worker、<b>side_panel</b> は横の画面です。右クリックのメニューは、裏の service worker で作ります。',
        prompt:'この拡張（やりたいことを書く）に要る部品を選んで、Manifest V3 の manifest.json と各ファイルのひな形を作って。部品ごとに、何をするファイルかをコメントで書いて。' },
    ], null, true),
    S('部品', [
      T('ポップアップ', 'Action popup', 'ツールバーのボタンを押すと開く小さな画面。閉じると中の変数は消えるので、残したい物は保存します。', null, ['最重要']),
      T('コンテンツスクリプト', 'Content script', '見ているページの中で動くスクリプト。ページの文字を読んだり、ボタンを足したりできます（次の次のタブ）。', null, ['最重要']),
      T('service worker', 'Background', '裏で、クリック・メニュー・時刻などの出来事を待つスクリプト。しばらく何もないと止まります（「service worker」のタブ）。'),
      T('サイドパネル', 'Side panel', 'ブラウザの横に出す、自分の画面。ページを見ながら使うメモや AI のチャットに向いています。Chrome 114 から使えます。'),
      T('オプションページ', 'Options page', '拡張の設定画面。<code>options_page</code> に HTML を書きます。'),
      T('アイコン', 'Icons', '16・32・48・128 ピクセルの PNG を用意して、<code>icons</code> に書きます。ストアに出すときは 128 が要ります。'),
      T('外のコードは読みこめない', 'No remote code', 'Manifest V3 では、外のサーバーから JavaScript を読みこんで動かせません。使うコードは全部、拡張の中に入れます。CDN の &lt;script&gt; も同じです。', 'この拡張で CDN から読みこんでいるライブラリを、拡張の中にファイルとして入れる形に直して。', ['最重要']),
    ]),
  ]});

/* ================= 3. 権限 ================= */
const PL = ['activeTab', 'storage', 'scripting', 'contextMenus', 'notifications', 'tabs', 'bookmarks', 'history', 'https://example.com/*', '<all_urls>'];
const LV = ['警告なし', '弱い', '中くらい', '強い'];
TABS.push({ id:'perms', label:'権限', icon:'🔑',
  intro:'拡張は、<b>権限</b>で許された事しかできません。強い権限ほど、入れるときに強い警告が出て、ストアの審査でも理由を聞かれます。<b>やりたい事に足りる、いちばん弱い権限</b>を選びます。',
  sections:[
    C('触って理解する', [
      { name:'権限を選ぶと、警告が変わる', en:'Permission warnings', h:370, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="ex-opt ex-perm op"></div><div class="ex-warn wn kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const on = { storage:true, tabs:true, '<all_urls>':true };
          $(el, '.op').innerHTML = PL.map(k => `<label><input type="checkbox" data-k="${esc(k)}" ${on[k] ? 'checked' : ''}> <code>${esc(k)}</code></label>`).join('');
          const run = () => { const list = $$(el, '.op input').filter(x => x.checked).map(x => x.dataset.k), r = EXC.review(list);
            $(el, '.wn').innerHTML = `<b>入れるときに見える警告（おおよその意味）</b>${r.warns.length ? '<ul>' + r.warns.map(w => `<li class="l${w.level}">${esc(w.warn)}</li>`).join('') + '</ul>' : '<p>警告は出ません。</p>'}${r.tips.length ? '<b>減らし方</b><ul class="tip">' + r.tips.map(t => `<li>${esc(t)}</li>`).join('') + '</ul>' : ''}`;
            verdict($(el, '.res'), r.max >= 3 ? 'bad' : r.max === 2 ? 'warn' : 'ok', `警告の強さ：<b>${LV[r.max]}</b>。${r.max >= 3 ? '入れるのをためらわれ、審査でも理由を聞かれやすくなります。' : r.max === 2 ? 'なぜ要るかを、ストアの説明に書きます。' : '利用者が安心して入れられます。'}`); };
          $$(el, '.op input').forEach(x => x.onchange = run); run(); },
        desc:'<code>&lt;all_urls&gt;</code>（どのサイトでも）や <code>history</code>（閲覧の履歴）は、とても強い権限です。<b>ボタンを押したときのタブだけ</b>で足りるなら <code>activeTab</code> にすると、警告なしで、そのタブに一時的に入れます。警告の実際の文は、ブラウザの版や言語で変わります。',
        prompt:'この拡張の manifest.json（貼る）の権限を見直して。やっている事に足りる、いちばん弱い権限にして、activeTab や optional_permissions で置きかえられる物を教えて。残す権限には、ストアの審査に書く理由も付けて。' },
    ], null, true),
    S('権限の要点', [
      T('activeTab', 'activeTab', '拡張のボタン・右クリックのメニュー・キーボードの近道などで<b>利用者が拡張を使ったとき</b>だけ、今のタブに一時的に入れる権限。入れるときの警告が出ません。', null, ['最重要']),
      T('host_permissions', 'Host permissions', '「どのサイトに入れるか」を、マッチパターンで書く権限。必要なサイトだけに絞ります。'),
      T('後から求める権限', 'Optional permissions', '<code>optional_permissions</code> や <code>optional_host_permissions</code> に書くと、入れるときではなく、使うときに利用者にたずねられます。'),
      T('通信を止める・変える', 'declarativeNetRequest', '広告を止めるなど、通信を止めたり変えたりするには、決まりを先に書いておく <code>declarativeNetRequest</code> を使います。'),
      T('権限を増やすと止まる', 'Permission increase', '更新で強い権限を足すと、利用者が新しい権限を認めるまで、拡張が止まることがあります。最初から必要な分を考えておきます。'),
    ]),
  ]});

/* ================= 4. コンテンツスクリプト ================= */
const PAT = [['https://*.example.com/*', 'https://shop.example.com/cart'], ['https://example.com/docs/*', 'https://example.com/blog/1'], ['*://example.com/*', 'http://example.com/'], ['https://example.com', 'https://example.com/'], ['<all_urls>', 'chrome://settings']];
TABS.push({ id:'content', label:'コンテンツスクリプト', icon:'📄',
  intro:'<b>コンテンツスクリプト</b>は、見ているページの中で動くスクリプトです。どのページで動かすかは<b>マッチパターン</b>で決めます。ページと同じ画面を触れますが、<b>ページの JavaScript とは別の世界</b>で動きます。',
  sections:[
    C('触って理解する', [
      { name:'マッチパターンを試す', en:'Match patterns', h:190, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row ex-chips ex"></div><label class="ex-lb"><b>パターン</b><input class="kt-in mono pt" spellcheck="false" aria-label="マッチパターン"></label><label class="ex-lb"><b>URL</b><input class="kt-in mono ur" spellcheck="false" aria-label="URL"></label><div class="kt-verdict res"></div></div>',
        init:(el) => { const pt = $(el, '.pt'), ur = $(el, '.ur');
          $(el, '.ex').innerHTML = PAT.map((p, i) => `<button type="button" class="kt-btn sm" data-i="${i}">例 ${i + 1}</button>`).join('');
          $$(el, '.ex button').forEach(b => b.onclick = () => { [pt.value, ur.value] = PAT[+b.dataset.i]; run(); });
          const run = () => { const r = EXC.match(pt.value, ur.value);
            verdict($(el, '.res'), r.error ? 'bad' : r.ok ? 'ok' : 'warn', r.error ? '<b>パターンの書き方がまちがい</b>：' + esc(r.error) : r.ok ? '✓ <b>このページで動きます。</b>' + esc(r.why) : '<b>このページでは動きません。</b>' + esc(r.why)); };
          pt.oninput = run; ur.oninput = run; [pt.value, ur.value] = PAT[0]; run(); },
        desc:'マッチパターンは <code>スキーム://ホスト/パス</code> の形です。スキームの <code>*</code> は http と https、ホストの <code>*.example.com</code> は example.com とそのサブドメイン、パスの <code>*</code> は何でも。<code>chrome://</code> のページや、ストアのページには入れません。',
        prompt:null },
    ], null, true),
    S('コンテンツスクリプトの要点', [
      T('別の世界で動く', 'Isolated world', 'ページの画面（DOM）は同じ物を触れますが、JavaScript の変数や関数はページと分かれています。ページの変数を読みたいときは、別の方法（world: "MAIN"）が要ります。', null, ['最重要']),
      T('使える API は少し', 'Limited APIs', 'コンテンツスクリプトから直接使えるのは、storage・i18n・runtime の一部などです。タブの操作などは、service worker にメッセージを送って頼みます。'),
      T('画面の変化を待つ', 'MutationObserver', 'あとから中身が変わるサイト（SNS など）では、読みこみ直後には目的の要素がありません。MutationObserver で変化を見張ります。'),
      T('スタイルがぶつかる', 'Style conflicts', '足したボタンにページの CSS が効いて、見た目が崩れることがあります。Shadow DOM に入れると、ページの CSS から守れます。'),
      T('サイトの変更で壊れる', 'Fragile selectors', 'サイトの HTML が変わると、要素を探す部分が動かなくなります。見つからないときに、静かにあきらめる作りにします。'),
      T('サイトの決まりを守る', 'Terms of service', '画面を自動で操作したり、データを集めたりすることを、利用規約で禁じているサイトもあります。作る前に確かめます。'),
    ]),
  ]});

/* ================= 5. service worker ================= */
TABS.push({ id:'worker', label:'service worker', icon:'⏱',
  intro:'Manifest V3 の裏の仕事は、<b>service worker</b> がします。ずっと動いているのではなく、<b>出来事が来ると起き、しばらく何もないと止まります</b>。止まると、変数に入れた値は消えます。',
  sections:[
    C('触って理解する', [
      { name:'止まると、変数は消える', en:'Worker lifecycle', h:330, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><button type="button" class="kt-btn sm ev">ボタンを押す（出来事）</button><button type="button" class="kt-btn sm w10">10 秒たつ</button><button type="button" class="kt-btn sm w40">40 秒たつ</button><button type="button" class="kt-btn sm rs">最初から</button></div><div class="ex-sw sw"><div><small>状態</small><b class="st"></b></div><div><small>変数 count</small><b class="mv"></b></div><div><small>chrome.storage</small><b class="sv"></b></div></div><ol class="ex-log lg kt-grow kt-scroll"></ol><div class="kt-verdict res"></div></div>',
        init:(el) => { let w;
          const draw = () => { $(el, '.st').textContent = w.alive ? '動いている' : '止まっている'; $(el, '.st').className = 'st ' + (w.alive ? 'on' : 'off'); $(el, '.mv').textContent = w.mem; $(el, '.sv').textContent = w.store;
            $(el, '.lg').innerHTML = w.log.map(l => `<li class="${l.kind}"><code>${l.t} 秒</code> ${esc(l.text)}</li>`).join('') || '<li>まだ何も起きていません。</li>'; const lg = $(el, '.lg'); lg.scrollTop = lg.scrollHeight;
            const lost = w.store > w.mem;
            verdict($(el, '.res'), lost ? 'bad' : w.store ? 'ok' : '', lost ? `押した回数は <b>${w.store} 回</b>なのに、変数は <b>${w.mem}</b>。止まったときに消えました。残したい値は <code>chrome.storage</code> に入れます。` : w.store ? 'まだ止まっていないので、変数も合っています。「40 秒たつ」を押してから、もう一度押してみてください。' : 'ボタンを押すと、service worker が起きて数えます。'); };
          $(el, '.ev').onclick = () => { w.event('ボタンが押された'); draw(); };
          $(el, '.w10').onclick = () => { w.wait(10); draw(); };
          $(el, '.w40').onclick = () => { w.wait(40); draw(); };
          $(el, '.rs').onclick = () => { w = new EXC.Worker(); draw(); };
          w = new EXC.Worker(); draw(); },
        desc:'Chrome の service worker は、<b>30 秒ほど何もない</b>と止まり、次の出来事で起き直します。起き直すと、変数は最初の値に戻ります。数えた回数や設定は <code>chrome.storage</code> に保存し、<code>setTimeout</code> での長い待ちではなく <code>chrome.alarms</code> を使います。',
        prompt:'この拡張の background.js（貼る）で、変数に入れている値のうち、service worker が止まると消えて困る物を探して、chrome.storage に移して。setTimeout や setInterval で長く待っている所は chrome.alarms にして。' },
    ], null, true),
    S('裏の仕事の要点', [
      T('出来事の登録は一番上に', 'Top-level listeners', '<code>chrome.runtime.onMessage.addListener</code> などは、ファイルの一番上で、すぐに登録します。await の後や関数の中で登録すると、起き直したときに出来事を取りこぼします。', null, ['最重要']),
      T('部品どうしのやりとり', 'Messaging', 'ポップアップ・コンテンツスクリプト・service worker は、<code>chrome.runtime.sendMessage</code> で、メッセージを送り合います。'),
      T('保存の場所', 'chrome.storage', '<code>local</code> は端末の中、<code>sync</code> は同じアカウントのブラウザどうしで共有（小さな量だけ）、<code>session</code> はブラウザを閉じるまで。'),
      T('画面がない', 'No DOM', 'service worker には画面（DOM）がありません。HTML を読み解くなどの画面が要る処理は、offscreen document か、コンテンツスクリプトで行います。'),
      T('Firefox のちがい', 'Event pages', 'Firefox の拡張の裏の仕事は、service worker ではなく「イベントページ」という形で動きます。どちらでも動かしたいときは、作りの道具（WXT など）に任せると楽です。'),
    ]),
  ]});

VD.annotate(TABS, {
  'Manifest V3': { source:[['Chrome for Developers：Manifest V2 の終了の予定', 'https://developer.chrome.com/docs/extensions/develop/migrate/mv2-deprecation-timeline']], checked:'2026年12月29日' },
  '外のコードは読みこめない': { source:[['Chrome for Developers：Remote hosted code', 'https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code']], checked:'2026年12月15日' },
  'サイドパネル': { source:[['Chrome for Developers：chrome.sidePanel', 'https://developer.chrome.com/docs/extensions/reference/api/sidePanel']], checked:'2026年12月15日' },
  '権限を選ぶと、警告が変わる': { source:[['Chrome for Developers：権限の宣言', 'https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions']], checked:'2026年12月15日', verify:'警告の文はブラウザの版と言語で変わるため、ここでは意味だけを書いています。' },
  'activeTab': { source:[['Chrome for Developers：activeTab', 'https://developer.chrome.com/docs/extensions/develop/concepts/activeTab']], checked:'2026年12月15日' },
  '通信を止める・変える': { source:[['Chrome for Developers：chrome.declarativeNetRequest', 'https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest']], checked:'2026年12月15日' },
  '別の世界で動く': { source:[['Chrome for Developers：Content scripts', 'https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts']], checked:'2026年12月15日' },
  '止まると、変数は消える': { source:[['Chrome for Developers：service worker のライフサイクル', 'https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle']], checked:'2026年12月15日' },
  'Firefox のちがい': { source:[['Firefox Extension Workshop：Manifest V3 への移行', 'https://extensionworkshop.com/documentation/develop/manifest-v3-migration-guide/']], checked:'2026年12月15日' },
});
})();
