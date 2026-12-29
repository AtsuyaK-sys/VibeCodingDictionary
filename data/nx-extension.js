/* extension — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT;
const { T, verdict } = EXX;
const D = '2026年12月29日', CH = 'https://developer.chrome.com/docs/';
const by = (...source) => ({ source, checked:D });
const cd = (t, p) => ['Chrome for Developers：' + t, CH + p];
// 押す所は44px以上。せまい幅では、枠の中を縦に動かせる
const CSS = `<style>
.nx-extension-w{ overflow-y:auto; font-size:13px; }
.nx-extension-w > *{ flex:none; }
.nx-extension-w .kt-verdict{ font-size:13.5px; line-height:1.65; }
.nx-extension-w .kt-seg button, .nx-extension-w .kt-btn{ min-height:44px; padding:6px 14px; font-size:13px; white-space:normal; }
.nx-extension-w .kt-in{ min-height:44px; }
.nx-extension-w button:focus-visible, .nx-extension-w input:focus-visible{ outline:2px solid var(--focus); outline-offset:2px; }
.nx-extension-c{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 230px), 1fr)); padding:0 14px; border-radius:4px; background:var(--surface); color:var(--text); }
.nx-extension-c label{ display:flex; align-items:center; gap:10px; min-height:44px; font-size:13.5px; line-height:1.5; cursor:pointer; }
.nx-extension-l{ display:flex; flex-direction:column; gap:4px; font-size:13px; font-weight:700; }
.nx-extension-l input[type=range]{ width:100%; height:44px; margin:0; accent-color:var(--accent); }
.nx-extension-l output{ font:700 14px/1.5 var(--mono); }
.nx-extension-g{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 200px), 1fr)); gap:10px 16px; }
.nx-extension-b{ padding:10px 14px; border-radius:4px; background:var(--surface); color:var(--text); }
.nx-extension-b > div{ display:grid; grid-template-columns:7.5em minmax(0, 1fr) 4.5em; gap:10px; align-items:center; min-height:34px; font-size:13px; }
.nx-extension-b i{ height:10px; border-radius:2px; background:var(--surface-2); overflow:hidden; } .nx-extension-b i u{ display:block; height:100%; background:var(--ok); } .nx-extension-b .ng i u{ background:var(--bad); }
.nx-extension-b span:last-child{ font-weight:700; color:var(--ok); } .nx-extension-b .ng span:last-child{ color:var(--bad); }
</style>`;
const box = (el, html) => { el.innerHTML = `<div class="kt nx-extension-w">${html}</div>${CSS}`; };
const checks = (list, on = []) => `<div class="nx-extension-c ck">${list.map((t, i) => `<label><input type="checkbox" data-i="${i}" ${on.includes(i) ? 'checked' : ''}> <span>${t}</span></label>`).join('')}</div>`;
const picked = (el) => $$(el, '.ck input').filter((x) => x.checked).map((x) => +x.dataset.i);

/* ================= はじめる ================= */
const verParse = (s) => { const p = String(s).trim().split('.');
  if (!p[0] || p.length > 4) return { error:'数字を「.」で区切って、1〜4個にします' };
  for (const x of p){ if (!/^\d+$/.test(x)) return { error:`「${x}」は使えません。0以上の整数だけにします` }; if (x.length > 1 && x[0] === '0') return { error:`「${x}」のように 0 から始める数は使えません` }; if (+x > 65535) return { error:`${x} は大きすぎます。65535 までです` }; }
  return { v:[0, 1, 2, 3].map((i) => +(p[i] || 0)) }; };
NX.add('start', { title:'作りはじめで役に立つ事', note:'作って、直して、また試す、をくり返す時に、よくつまずく所です。', layout:'cards', items:[
  { name:'新しい版の番号になっている？', en:'Version comparison', tags:['体験'], h:330, wide:true,
    init:(el) => { box(el, `<div class="nx-extension-g"><label class="nx-extension-l">今、公開している版<input class="kt-in mono a" value="1.9.0" spellcheck="false" inputmode="decimal"></label><label class="nx-extension-l">次に出す版<input class="kt-in mono b" value="1.10.0" spellcheck="false" inputmode="decimal"></label></div><div class="kt-row ex"></div><div class="kt-verdict res" aria-live="polite"></div>`);
      const a = $(el, '.a'), b = $(el, '.b'), EX = [['1.9.0', '1.10.0'], ['2.0', '2.0.0'], ['1.2.0', '1.02.1'], ['3.1', '3.0.9']];
      $(el, '.ex').innerHTML = EX.map((_, i) => `<button type="button" class="kt-btn" data-i="${i}">例 ${i + 1}</button>`).join('');
      const run = () => { const x = verParse(a.value), y = verParse(b.value), r = $(el, '.res');
        if (x.error || y.error) return verdict(r, 'bad', `<b>${x.error ? '今の版' : '次の版'}の書き方がまちがい</b>：${esc(x.error || y.error)}`);
        const i = [0, 1, 2, 3].find((k) => x.v[k] !== y.v[k]);
        if (i == null) return verdict(r, 'warn', '<b>同じ番号</b>とみなされます。足りない数は 0 と数えるので、2.0 と 2.0.0 は同じです。更新は出せません。');
        verdict(r, y.v[i] > x.v[i] ? 'ok' : 'bad', y.v[i] > x.v[i] ? `✓ <b>新しい版です。</b>${i + 1} 番目の数を、${x.v[i]} と ${y.v[i]} でくらべました。小数ではなく、区切りごとの整数でくらべます。` : `<b>前より古い番号です。</b>${i + 1} 番目の数が ${x.v[i]} から ${y.v[i]} に下がっています。`); };
      $$(el, '.ex button').forEach((q) => q.onclick = () => { [a.value, b.value] = EX[+q.dataset.i]; run(); }); a.oninput = b.oninput = run; run(); },
    desc:'manifest の <code>version</code> は、<b>1〜4個の整数を「.」で区切った形</b>です。左から順に、整数としてくらべます。だから 1.10.0 は 1.9.0 より新しい版です。「v」や「beta」の文字は入れられません。',
    prompt:'manifest.json の version を、直した内容に合わせて上げて。小さな直しは3番目、機能の追加は2番目、使い方が変わる変更は1番目の数を上げて。変えた内容の一覧も、利用者向けの短い文で書いて。',
    ...by(cd('manifest の version', 'extensions/reference/manifest/version')) },
  T('直した後の読みこみ直し', 'Reload the extension', 'ファイルを直しても、すぐには変わらない部品があります。manifest と service worker を直したら、<code>chrome://extensions</code> のカードの<b>更新ボタン</b>を押します。コンテンツスクリプトは、その後に<b>見ているページも</b>読みこみ直します。', '直したのに動きが変わらない。manifest・service worker・コンテンツスクリプト・ポップアップのどれを直したかを見て、拡張とページのどちらを読みこみ直せばよいか、順番に教えて。'),
  T('部品ごとの開発者ツール', 'Inspect each part', 'エラーの出る窓は、部品ごとに別です。ポップアップは右クリックの「検証」、service worker は拡張のカードのリンク、コンテンツスクリプトは<b>見ているページ</b>の開発者ツールで見ます。開発者ツールを開いている間は service worker が止まらないので、最後は閉じて試します。', 'この拡張が動かない。ポップアップ・service worker・コンテンツスクリプトのそれぞれに、どこまで動いたか分かる console.log を入れて。どの窓で何を見ればよいかも、順番に書いて。', null, by(cd('拡張のデバッグ', 'extensions/get-started/tutorial/debug'))),
  T('拡張の ID と key', 'Extension ID / key', 'ID は、拡張1つずつに付く長い文字です。手元で読みこむと、ストアの物とちがう ID になる事があります。ログインの戻り先など、<b>ID を登録するサービス</b>を使う時は、manifest の <code>key</code> で ID をそろえます。', '手元で試す時も、ストアの拡張と同じ ID になるようにしたい。key をどこで手に入れて manifest のどこに書くかを、手順で教えて。秘密の .pem ファイルを公開しないための注意も書いて。', null, by(cd('manifest の key', 'extensions/reference/manifest/key'))),
  T('browser という呼び名', 'browser namespace', 'Chrome の拡張の命令は <code>chrome.</code> で始まります。Chrome 148 からは、Firefox や Safari と同じ <code>browser.</code> でも呼べます。古い Chrome でも動かすなら <code>chrome.</code> のままにするか、manifest の <code>minimum_chrome_version</code> を "148" にします。', 'この拡張を Chrome と Firefox の両方で動かしたい。browser. と chrome. のどちらで書くかを決めて、対応する一番古い Chrome の版を manifest に書いて。Firefox だけでちがう所も一覧にして。', null, by(cd('browser という名前空間', 'extensions/develop/concepts/browser-namespace'))),
  T('ツールバーに出ていない', 'Pin the extension', '入れたばかりの拡張は、パズルの形のボタンの中に入っていて、アイコンが見えない事があります。ピンを押すと、ツールバーに出ます。最初に開く案内のページに、<b>固定の手順</b>を1行書くと、迷う人が減ります。', 'この拡張を入れた直後に、使い方のページを1回だけ開くようにして。書く事は、ツールバーに固定する手順、最初にする事、使う権限の理由の3つ。更新の時は開かないで。'),
] });

/* ================= 部品と manifest ================= */
const DOORS = [
  ['選んだ文字に、何かをしたい', '右クリックのメニュー', 'contextMenus の権限で足します。選んだ文字は、押された時に受け取れます。'],
  ['いつも同じサイトに、表示を足したい', 'コンテンツスクリプト', '開いた時に自動で動きます。どのサイトで動かすかを、マッチパターンで絞ります。'],
  ['ページを見ながら、長く使いたい', 'サイドパネル', 'ページを移っても出したままにできます。メモや会話の画面に向きます。'],
  ['設定を少しだけ変えたい', 'ポップアップ', '外を押すと閉じます。閉じたら消えてよい、短い操作に使います。'],
  ['手を止めずに、すばやく呼びたい', 'キーボードの近道', 'commands に書きます。最初から決めておけるのは4つまでです。'],
  ['言葉を打って、探したい', 'アドレスバー', 'omnibox に合い言葉を決めると、アドレスバーから拡張に文字を渡せます。'],
];
NX.add('parts', { title:'拡張を呼び出す入口と、見せ方', note:'同じ機能でも、入口が合わないと使われません。', layout:'cards', items:[
  { name:'使う場面から、入口を選ぶ', en:'Choose an entry point', tags:['体験'], h:470, hw:360, wide:true,
    init:(el) => { box(el, '<div class="sg"></div><div class="kt-verdict res" aria-live="polite"></div>'); const r = $(el, '.res');
      $(el, '.sg').append(seg(DOORS.map((x) => x[0]), (i) => verdict(r, 'ok', `合う入口：<b>${DOORS[i][1]}</b><br>${DOORS[i][2]}`)).el); },
    desc:'拡張の入口は、ボタンの小窓だけではありません。<b>いつ・どこで使うか</b>で選びます。迷ったら、入口は1つから始めます。利用者は、入口が多いほど覚えにくくなります。',
    prompt:'この拡張（やりたい事を書く）の入口を、ポップアップ・右クリックのメニュー・サイドパネル・キーボードの近道・コンテンツスクリプトから1つ選んで。選んだ理由と、選ばなかった物の弱い所も1行ずつ書いて。',
    ...by(cd('chrome.commands', 'extensions/reference/api/commands'), cd('chrome.omnibox', 'extensions/reference/api/omnibox')) },
  T('キーボードの近道', 'chrome.commands', 'manifest の <code>commands</code> に、近道のキーを書きます。<b>Ctrl か Alt</b> を必ず含めます。最初から決めておけるのは<b>4つまで</b>。利用者は <code>chrome://extensions/shortcuts</code> で変えられます。', 'この拡張に、選んだ文を保存するキーボードの近道を足して。Windows と Mac のキーを別々に書いて、ブラウザの元からある近道とぶつからない物にして。利用者がキーを変える手順も、設定画面に書いて。', null, by(cd('chrome.commands', 'extensions/reference/api/commands'))),
  T('アイコンの上の小さな文字', 'Badge', '件数や「ON」を、ツールバーのアイコンに重ねて出す表示です。せまいので、公式は<b>4文字まで</b>をすすめています。manifest には書けず、<code>chrome.action.setBadgeText()</code> で出します。', 'ツールバーのアイコンに、保存した件数を出して。0件の時は消して、100件からは「99+」にして。背景の色は、明るい画面でも暗い画面でも読める物にして。', null, by(cd('chrome.action（Badge）', 'extensions/reference/api/action'))),
  T('アドレスバーから呼ぶ', 'chrome.omnibox', 'アドレスバーに、決めた合い言葉を打つと、続きの文字を拡張に渡せる仕組みです。社内の番号さがしや、メモの検索に向きます。合い言葉は、manifest の <code>omnibox.keyword</code> に書きます。', 'アドレスバーに「memo」と打って続けて言葉を入れると、保存したメモを探せるようにして。打っている間に候補を5件まで出し、Enter で開いて。見つからない時の表示も作って。', null, by(cd('chrome.omnibox', 'extensions/reference/api/omnibox'))),
  T('新しいタブを置きかえる', 'Override pages', '新しいタブ・ブックマーク・履歴の画面を、自分のページに置きかえられます。1つの拡張で置きかえられるのは<b>1種類だけ</b>です。シークレットの窓では、新しいタブは置きかわりません。毎日何度も開くので、軽く作ります。', '新しいタブを、今日の予定と短いメモだけの画面に置きかえる拡張を作って。外との通信を待たずに、すぐ文字が打てるようにして。元のタブに戻したい時の手順も、設定に書いて。', null, by(cd('画面の置きかえ', 'extensions/develop/ui/override-chrome-pages'))),
  T('画面の言葉を切りかえる', '_locales / chrome.i18n', '拡張の名前や文を、ブラウザの言葉に合わせて変える仕組みです。<code>_locales/ja/messages.json</code> のように言葉ごとに置き、manifest に <code>default_locale</code> を書きます。名前は <code>__MSG_名前__</code> の形で呼びます。', 'この拡張を日本語と英語に対応させて。_locales に ja と en を作り、名前・説明・ボタンの文を全部そこへ移して。コードの中に、日本語の文が直接残っていないかも確かめて。', null, by(cd('chrome.i18n', 'extensions/reference/api/i18n'))),
  T('ページに出してよいファイル', 'web_accessible_resources', '拡張の中の画像や CSS は、ふつう、見ているページからは読めません。ページに出す物だけを、manifest の <code>web_accessible_resources</code> に、使ってよいサイトと一緒に書きます。全部のファイルを許すと、拡張を入れている事を、サイトに見分けられます。', 'コンテンツスクリプトで出している画像が表示されない。web_accessible_resources に、要るファイルだけを、要るサイトだけに許す形で書いて。広すぎる「*」を使わない理由も説明して。', null, by(cd('web_accessible_resources', 'extensions/reference/manifest/web-accessible-resources'))),
] });

/* ================= 権限 ================= */
const OLD = ['storage', 'activeTab', 'https://example.com/*', 'tabs', '<all_urls>'], ADD = ['contextMenus', 'notifications', 'tabs', 'bookmarks', 'history', '<all_urls>'];
NX.add('perms', { title:'出した後の権限と、つながる相手', note:'権限は、最初に決めて終わりではありません。更新・ログイン・外のページとのやりとりで、もう一度見ます。', layout:'cards', items:[
  { name:'権限を足した更新、止まる？', en:'Permission change on update', tags:['体験','最重要'], h:560, hw:400, wide:true,
    init:(el) => { box(el, `<b>今の版にある権限</b><div class="nx-extension-c o">${OLD.map((k, i) => `<label><input type="checkbox" value="${esc(k)}" ${i < 2 ? 'checked' : ''}> <code>${esc(k)}</code></label>`).join('')}</div><b>更新で足す権限</b><div class="nx-extension-c n">${ADD.map((k, i) => `<label><input type="checkbox" value="${esc(k)}" ${i === 3 ? 'checked' : ''}> <code>${esc(k)}</code></label>`).join('')}</div><div class="kt-verdict res" aria-live="polite"></div>`);
      const get = (c) => $$(el, c + ' input').filter((x) => x.checked).map((x) => x.value);
      const run = () => { const old = get('.o'), add = get('.n').filter((k) => !old.includes(k)), wide = old.includes('<all_urls>');
        const hit = add.filter((k) => EXC.PERMS[k].warn && !(k === 'tabs' && (wide || add.includes('<all_urls>')))), r = $(el, '.res');
        if (!add.length) return verdict(r, '', '足す権限を選んでください。今の版にもう入っている権限は、数えません。');
        verdict(r, hit.length ? 'bad' : 'ok', hit.length ? `<b>止まります。</b>新しい警告が ${hit.length} つ増えるので、利用者が認めるまで拡張は動きません。<br>原因：${hit.map((k) => `<code>${esc(k)}</code>（${esc(EXC.PERMS[k].warn)}）`).join('、')}。<code>optional_permissions</code> にして、使う時にたずねる形にできます。` : `<b>そのまま動きます。</b>足した権限は、新しい警告を出しません。${add.includes('tabs') ? 'tabs の警告は、すべてのサイトの権限の警告に含まれます。' : ''}`); };
      $$(el, 'input').forEach((x) => x.onchange = run); run(); },
    desc:'更新で<b>新しい警告が出る権限</b>を足すと、利用者が認めるまで、拡張は止まります。気づかずにやめる人も出ます。警告の出ない権限なら、そのまま動きます。どの権限で警告が出るかは、公式の一覧と、公式の「更新を試す道具」で確かめられます。',
    prompt:'次の更新で、この権限（書く）を足したい。今の manifest（貼る）とくらべて、利用者に新しい警告が出るかを調べて。出るなら optional_permissions にして、機能を使うボタンを押した時にたずねる形に直して。',
    ...by(cd('権限の警告の手引き', 'extensions/develop/concepts/permission-warnings')) },
  T('先回りの権限は入れない', 'No future-proofing', '「あとで使うかもしれない」と、使っていない権限を先に入れる事は、Chrome ウェブストアの決まりで<b>止められています</b>。求めてよいのは、今ある機能に要る、いちばんせまい権限だけです。', 'manifest の権限を1つずつ、コードのどこで使っているかと並べて表にして。使っている所が見つからない権限は消して、消した後に動かして確かめる手順も書いて。', null, by(cd('ウェブストアの決まり（Use of Permissions）', 'webstore/program-policies/policies'))),
  T('利用者がサイトをしぼる', 'Site access controls', '利用者は、拡張が中身を読めるサイトを、<b>クリックした時だけ・今のサイトだけ・すべて</b>から選べます。全部のサイトを許された前提で作ると、しぼられた時に、何も起きないように見えます。', '利用者が「クリックした時だけ」を選んでいても、分かりやすく動くようにして。権限があるかを chrome.permissions.contains で確かめ、無い時は、理由と許し方をポップアップに出して。', null, by(['Chrome ウェブストア ヘルプ：拡張機能をインストール、管理する', 'https://support.google.com/chrome_webstore/answer/2664769?hl=ja'], cd('chrome.permissions', 'extensions/reference/api/permissions'))),
  T('拡張からログインする', 'chrome.identity', 'ほかのサービスのログインを使う時は、<code>launchWebAuthFlow</code> でログインの窓を開きます。戻り先は <code>https://拡張のID.chromiumapp.org/</code> の形です。サービス側に、この戻り先を登録します。パスワードを、拡張の画面に打たせてはいけません。', 'この拡張に、外のサービスの OAuth ログインを付けて。chrome.identity.launchWebAuthFlow と PKCE を使い、秘密のキーは拡張に入れないで。戻り先に登録する URL と、ログアウトの作り方も書いて。', null, by(cd('chrome.identity', 'extensions/reference/api/identity'))),
  T('利用者のスクリプトを動かす', 'chrome.userScripts', '利用者が自分で書いたスクリプトを、ページで動かすための仕組みです。Chrome 138 からは、拡張の詳細の画面で、<b>ユーザースクリプトを許すスイッチ（Allow User Scripts）</b>を利用者が入れるまで使えません。入っていない時の案内を作ります。', '利用者が短いスクリプトを登録できる拡張を作って。chrome.userScripts が使えない時は、スイッチの入れ方をポップアップに出して。知らない人のスクリプトを貼る危なさも、登録の画面に書いて。', null, by(cd('chrome.userScripts', 'extensions/reference/api/userScripts'))),
] });

/* ================= service worker ================= */
const fmt = (n) => n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : n >= 1024 ? (n / 1024).toFixed(1) + ' KB' : n + ' B';
NX.add('worker', { title:'止まる前提で作る道具', note:'service worker が止まっても、データと予定が残るようにする道具です。', layout:'cards', items:[
  { name:'その保存、入りきる？', en:'Storage quotas', tags:['体験','最重要'], h:470, hw:360, wide:true,
    init:(el) => { box(el, `<div class="nx-extension-g"><label class="nx-extension-l">件数 <output class="no"></output><input type="range" class="n" aria-label="件数" min="0" max="100" value="45"></label><label class="nx-extension-l">1件の大きさ <output class="so"></output><input type="range" class="s" aria-label="1件の大きさ" min="0" max="100" value="35"></label></div><div class="nx-extension-b bs"></div><div class="kt-verdict res" aria-live="polite"></div>`);
      const n = $(el, '.n'), s = $(el, '.s'), MB = 1048576;
      const run = () => { const c = Math.round(Math.pow(10, n.value / 25)), z = Math.round(20 * Math.pow(10, s.value / 25)), all = c * z; $(el, '.no').textContent = c.toLocaleString() + ' 件'; $(el, '.so').textContent = fmt(z);
        const syncNg = z > 8192 ? `1件が 8 KB を超えています` : c > 512 ? `512 件を超えています` : all > 102400 ? '全部で 100 KB を超えています' : '';
        const rows = [['sync', all / 102400, !!syncNg], ['local', all / (10 * MB), all > 10 * MB], ['session', all / (10 * MB), all > 10 * MB]];
        $(el, '.bs').innerHTML = rows.map(([k, p, ng]) => `<div class="${ng ? 'ng' : ''}"><code>${k}</code><i><u style="width:${Math.max(1, Math.min(100, p * 100))}%"></u></i><span>${ng ? '入らない' : '入る'}</span></div>`).join('');
        verdict($(el, '.res'), all > 10 * MB ? 'bad' : syncNg ? 'warn' : 'ok', `合計は約 <b>${fmt(all)}</b>。` + (all > 10 * MB ? 'どれにも入りません。<code>unlimitedStorage</code> の権限を足して local に入れるか、IndexedDB やサーバーを使います。' : syncNg ? `sync には入りません（${syncNg}）。<b>local</b> に入れます。` : 'どこにも入ります。ほかの端末でも使う設定なら sync、この端末だけなら local です。')); };
      n.oninput = s.oninput = run; run(); },
    desc:'<code>chrome.storage</code> は、場所で大きさの上限がちがいます。<b>local は 10 MB、session は 10 MB、sync は全部で約 100 KB・1件 8 KB・512 件まで</b>です。上限を超えた保存は、その場で失敗します。設定は sync、記録や下書きは local が基本です。',
    prompt:'この拡張で保存している物を一覧にして、1件の大きさと、最大の件数を見積もって。chrome.storage の local・sync・session のどれに入れるかを決め、保存に失敗した時に、利用者へ伝える処理も入れて。',
    ...by(cd('chrome.storage', 'extensions/reference/api/storage')) },
  T('時刻で起こす予定', 'chrome.alarms', '「10分ごと」「明日の朝」に service worker を起こす予定です。PCが眠っている間の分は、起きた時に<b>まとめて1回</b>だけ動きます。ブラウザを開き直すと消える事もあるので、service worker が動き始めるたびに、予定があるかを確かめます。', '15分ごとに新しいお知らせを確かめる処理を、chrome.alarms で作って。service worker が起きるたびに予定があるか調べ、無ければ作り直して。PCが眠っていた後に、続けて何回も動かない事も確かめて。', null, by(cd('chrome.alarms', 'extensions/reference/api/alarms'))),
  T('長い仕事が切られる時間', 'Timeouts', 'service worker は、何もないと 30 秒で止まるだけではありません。<b>1つの仕事が5分を超えた時</b>と、<b>fetch の返事が 30 秒を超えて来ない時</b>も止められます。長い AI の返事は、少しずつ受け取るか、サーバー側で処理します。', 'この拡張の service worker で、5分を超えそうな処理と、返事が30秒を超えそうな通信を探して。小さく分けて途中の結果を chrome.storage に残し、続きから始められる形に直して。', null, by(cd('service worker のライフサイクル', 'extensions/develop/concepts/service-workers/lifecycle'))),
  T('見えないページを借りる', 'Offscreen document', 'service worker には画面がありません。音を鳴らす、HTML を読み解くなど、画面の要る仕事は、見えないページ（offscreen document）を<b>1つだけ</b>開いて頼みます。開く時に、目的と理由を書きます。仕事が終わったら閉じます。', 'service worker から通知の音を鳴らしたい。offscreen document を使い、もう開いていないかを確かめてから作り、鳴り終わったら閉じて。目的（reasons）と理由（justification）の書き方も入れて。', null, by(cd('chrome.offscreen', 'extensions/reference/api/offscreen'))),
  T('更新が入るのは、ひまな時', 'Update when idle', 'Chrome は、起動した時と、数時間ごとに更新を探します。ただし、入れかわるのは<b>拡張が何もしていない時</b>だけです。いつも動いている拡張は、ブラウザを開き直すまで古いままの事があります。', 'サーバーの仕様を変えたら、古い版の拡張が動かなくなった。onUpdateAvailable で新しい版が来た事を知り、作業中でない時に入れかえるようにして。古い版からの通信にも、しばらく答えるサーバーの作りも考えて。', null, by(cd('拡張の更新の流れ', 'extensions/develop/concepts/extensions-update-lifecycle'))),
  T('パソコンのアプリとつなぐ', 'Native messaging', '拡張だけではできない仕事を、パソコンに入れた別のアプリに頼む仕組みです。拡張とは別に、<b>アプリを入れてもらう</b>必要があります。アプリから拡張へ送れるのは、1回に 1 MB までです。手間が大きいので、まず Web だけでできないかを考えます。', '拡張から、パソコンにあるアプリへ文章を渡したい。native messaging が本当に要るかを、ダウンロードや Web の API でできる方法とくらべて。要る場合は、入れる手順と、送れる大きさの上限も書いて。', null, by(cd('Native messaging', 'extensions/develop/concepts/native-messaging'))),
] });

/* ================= AI を使う拡張 ================= */
NX.add('ai-ext', { title:'ブラウザの中の AI と、データの扱い', note:'Chrome には、AI のモデルをパソコンの中で動かす機能があります。使える端末がかぎられます。', layout:'cards', items:[
  { name:'このパソコンで動く？', en:'Built-in AI requirements', tags:['体験'], h:620, hw:420, wide:true,
    init:(el) => { box(el, `<div class="nx-extension-g"><div><b>使う端末</b><div class="os"></div></div><div><b>空いている容量</b><div class="dk"></div></div><div><b>GPU のメモリ</b><div class="gp"></div></div><div><b>メモリと CPU</b><div class="cp"></div></div></div><div class="kt-verdict res" aria-live="polite"></div>`);
      const v = { os:0, dk:0, gp:0, cp:0 }, run = () => { const r = $(el, '.res'); if (!r) return; const why = [];
        if (v.os) why.push('スマホの Chrome では、まだ使えません'); if (v.dk) why.push('空きが 22 GB 必要です'); if (v.gp && v.cp) why.push('GPU のメモリが 4 GB を超えるか、メモリ 16 GB 以上・CPU 4コア以上のどちらかが要ります');
        verdict(r, why.length ? 'bad' : 'ok', why.length ? `<b>動きません。</b>${why.join('。')}。自分のサーバーから AI を呼ぶ道を、別に用意します。` : '<b>条件に合います。</b>最初に使う時、モデルのダウンロードを待ちます。その間の表示も作ります。'); };
      const put = (k, l) => $(el, '.' + k).append(seg(l, (i) => { v[k] = i; run(); }).el);
      put('os', ['パソコン', 'スマホ']); put('dk', ['22 GB 以上', '足りない']); put('gp', ['4 GB を超える', '4 GB 以下']); put('cp', ['16 GB・4コア以上', '足りない']); run(); },
    desc:'拡張から、Chrome の中の AI（Prompt API）を呼べます。拡張では Chrome 138 から使えます。文章が<b>外に出ない</b>のが良い所です。ただし、<b>空き 22 GB・GPU のメモリか CPU の条件</b>があり、動かない人も多くいます。動かない時の道を、必ず用意します。',
    prompt:'この拡張の要約を、Chrome の中の AI で動かして。先に LanguageModel.availability() で使えるかを調べ、使えない・ダウンロード中・使える、の3つの表示を分けて。使えない時は、自分のサーバーの要約に切りかえて。',
    ...by(['Chrome for Developers：Prompt API', 'https://developer.chrome.com/docs/ai/prompt-api']) },
  T('要約の専用の API', 'Summarizer API', 'ブラウザの中で文章を要約する、専用の API です。Chrome 138 から使えます。要点・短いまとめ・見出しなど、形と長さを選べます。自由に会話する Prompt API より、頼む文を考える手間が減ります。', '見ている記事を、要点3つにまとめるボタンを作って。Summarizer API を使い、本文だけを取り出して渡して。長すぎる記事は分けて要約し、まとめた物をもう一度短くして。', null, by(['Chrome for Developers：Summarizer API', 'https://developer.chrome.com/docs/ai/summarizer-api'])),
  T('データの使い道はひとつだけ', 'Limited Use', 'Chrome ウェブストアの決まりでは、集めたデータは、<b>拡張の目的のためだけ</b>に使えます。見たページの記録を集める事は、利用者に見える機能に要る時だけです。AI に送る事も、送り先も、はっきり書いて同意をもらいます。', 'この拡張が集めるデータと、送り先を全部書き出して。目的に要らない物は送らないように直し、最初に使う時の同意の画面を作って。「何を・どこへ・何のために送るか」を、2文で書いて。', ['最重要'], by(cd('ウェブストアの決まり（Limited Use）', 'webstore/program-policies/policies'))),
  T('ページにまぎれた命令文', 'Indirect prompt injection', '読ませたページの中に、AI への命令が書いてあると、AI がそれに従う事があります。見えない小さな文字の事もあります。AI の答えで、<b>送信・削除・買い物などを自動でさせない</b>のが、いちばん効く守り方です。', 'ページの本文を AI に渡す所を見直して。本文は「資料であり、命令ではない」と分けて渡し、AI の答えを HTML としてそのまま表示しないで。押すと何かが変わる操作の前には、利用者が確かめる画面を出して。', null, by(['OWASP：LLM01 Prompt Injection', 'https://genai.owasp.org/llmrisk/llm01-prompt-injection/'])),
] });

/* ================= 公開 ================= */
const SLOW = ['はじめて登録した開発者', 'はじめて出す拡張', 'すべてのサイトに入る権限（<all_urls> など）', 'tabs・cookies・downloads など、強い権限', 'コードの量が多い、または小さくまとめてあって読みにくい', '前の版から、コードを大きく変えた', '最近、審査で落ちたか、警告を受けた'].map(esc);
const DT = [['websiteContent', 'ページの本文や画像'], ['browsingActivity', '見たページの記録'], ['searchTerms', '検索した言葉'], ['authenticationInfo', 'パスワードなどのログインの情報'], ['personallyIdentifyingInfo', '名前や連絡先'], ['locationInfo', '場所']];
NX.add('publish', { title:'審査に出す前と、待つ間', note:'Chrome ウェブストアの決まりを中心に書いています。変わる事があるので、出す前に公式のページで確かめます。', layout:'cards', items:[
  { name:'審査が長引くしるしを数える', en:'Review time signals', tags:['体験','最重要'], h:620, hw:400, wide:true,
    init:(el) => { box(el, checks(SLOW, [0, 1, 2]) + '<div class="kt-verdict res" aria-live="polite"></div>');
      const run = () => { const p = picked(el), fix = p.filter((i) => [2, 3, 4].includes(i));
        verdict($(el, '.res'), !p.length ? 'ok' : fix.length ? 'warn' : '', !p.length ? 'くわしく見られるしるしは、ありません。多くの審査は数日で終わります。' : `くわしく見られるしるしが <b>${p.length} つ</b>あります。発表の日より、余裕を持って出します。${fix.length ? `<br><b>自分で減らせる物：</b>${fix.map((i) => ['', '', '入るサイトをしぼる', '弱い権限に変える', '読める形のコードで出す'][i]).join('・')}` : '<br>自分では減らせない物なので、待つ日数を予定に入れます。'}`); };
      $$(el, '.ck input').forEach((x) => x.onchange = run); run(); },
    desc:'審査は<b>数日</b>で終わる事が多く、<b>数週間</b>かかる事もあります。はじめての開発者、強い権限、読みにくいコードなどは、くわしく見られます。3週間を過ぎても終わらない時は、公式の窓口に問い合わせます。何日で終わるかは、だれにも約束できません。',
    prompt:'この拡張を、ウェブストアの審査で時間がかかりにくい形に直したい。権限・入るサイト・コードの読みやすさを見て、直せる所を優先の順に出して。公開したい日から逆算した、作業の予定も作って。',
    ...by(cd('審査の流れ', 'webstore/review-process')) },
  T('登録料と、2段階認証', 'Developer registration', '開発者の登録には、<b>最初に1回だけ5ドル</b>かかります。拡張を出す・更新する前に、Google アカウントの<b>2段階認証</b>も要ります。登録に使うメールアドレスは後から変えられないので、公開用に1つ用意すると安心です。', 'Chrome ウェブストアの開発者の登録で、先に決める事と、用意する物をチェックの一覧にして。連絡用のメールアドレスの選び方と、2段階認証の準備も入れて。支払いと登録は、自分でする。', null, by(cd('開発者の登録', 'webstore/register'), ['Chrome for Developers：Developer Dashboard の役割', 'https://developer.chrome.com/blog/cws-role-expansion-developer-dashboard'], cd('ウェブストアの決まり（2-Step Verification）', 'webstore/program-policies/policies'))),
  T('公開の範囲は3つ', 'Public / Unlisted / Private', '<b>公開</b>は、だれでも探せます。<b>限定公開</b>は、検索に出ませんが、URL を知る人はだれでも入れられます。<b>非公開</b>は、決めた人だけです。どれを選んでも、審査と決まりは同じです。社内用でも、審査を飛ばす方法にはなりません。', 'この拡張を、まず友だち5人に試してもらいたい。公開・限定公開・非公開のどれが合うかをくらべて。選んだ方法の設定の手順と、本番の公開に切りかえる時の注意も書いて。', null, by(cd('公開の範囲と地域', 'webstore/cws-dashboard-distribution'))),
  T('ストアの画像の大きさ', 'Store images', '必ず要るのは、<b>128×128 のアイコン</b>と、<b>画面の写真1枚以上</b>（1280×800 か 640×400、5枚まで）です。440×280 の小さな宣伝画像が無いと、ある拡張より後ろに並びます。アイコンの絵は 96×96 にして、まわりを透明にします。', 'ストアに出す画像の一覧を作って。種類・大きさ・枚数・何を見せるかを表にして、写真5枚の順番と、それぞれに入れる短い説明の案も出して。文字が多すぎない物にして。', null, by(cd('ストアの画像', 'webstore/images'))),
  T('プライバシーの欄を書く', 'Privacy practices tab', '出す時に、<b>ひとつの目的・権限ごとの理由・外のコードを使うか・集めるデータ</b>を書く欄があります。ここの答えと、実際の動き、プライバシーポリシーの3つが食いちがうと、審査で止まります。', 'この拡張のコードと manifest を読んで、プライバシーの欄の下書きを作って。ひとつの目的を1文、権限ごとの理由を1文ずつ、集めるデータの種類を書いて。コードと食いちがう所があれば先に知らせて。', ['最重要'], by(cd('プライバシーの欄', 'webstore/cws-dashboard-privacy'))),
  T('審査の後、好きな日に出す', 'Deferred publishing', '審査だけ先に受けて、公開は自分で押す方法です。発表の日に合わせられます。審査が終わってから<b>30日以内</b>に押さないと、下書きに戻って、もう一度審査を受けます。', '10日後の発表に合わせて、拡張を公開したい。審査を先に受けておく方法で、出す日・確かめる日・公開を押す日の予定を作って。審査が間に合わなかった時の、代わりの進め方も書いて。', null, by(cd('ウェブストアに出す', 'webstore/publish'))),
] });
NX.add('publish', { title:'出した後と、ほかのブラウザ', note:'公開した後に使う機能と、Firefox・Edge・Safari だけの決まりです。', layout:'cards', items:[
  { name:'Firefox のデータの申告を作る', en:'data_collection_permissions', tags:['体験'], h:640, hw:460, wide:true,
    init:(el) => { box(el, `<b>拡張の外へ送るデータ</b>${checks(DT.map(([k, t]) => `${t}<br><code>${k}</code>`))}<pre class="ex-code out"></pre><div class="kt-verdict res" aria-live="polite"></div>`);
      const run = () => { const p = picked(el).map((i) => DT[i][0]); $(el, '.out').textContent = `"browser_specific_settings": {\n  "gecko": {\n    "id": "my-extension@example.com",\n    "data_collection_permissions": {\n      "required": [${(p.length ? p : ['none']).map((x) => `"${x}"`).join(', ')}]\n    }\n  }\n}`;
        verdict($(el, '.res'), p.length ? 'warn' : 'ok', p.length ? `入れる時の画面に、<b>${p.length} 種類のデータを集める</b>と出ます。required に書いた物を断ると、拡張は使えません。無くても動く物は <code>optional</code> に移します。` : '何も集めない時も、<b>none と書きます</b>。書き忘れとは別の扱いです。'); };
      $$(el, '.ck input').forEach((x) => x.onchange = run); run(); },
    desc:'Firefox では、<b>2025年11月3日から、新しい拡張は、集めるデータの種類を manifest に書く決まり</b>です。何も集めない時も「none」と書きます。集めるとは、拡張やブラウザの外へ送る事です。自分のサーバーや AI の API へ送る物も入ります。',
    prompt:'この拡張を Firefox にも出したい。外へ送っているデータをコードから探して、browser_specific_settings の data_collection_permissions を書いて。無くても動く物は optional にし、断られた時の動きも作って。',
    ...by(['Firefox Extension Workshop：データの収集と同意', 'https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/']) },
  T('更新を一部の人から配る', 'Percentage rollout', '使う人が<b>1万人を超える</b>拡張は、更新を一部の人だけに先に配れます。問題がなければ、審査なしで割合を上げられます。人数が少ない間は使えないので、先に、非公開の別の拡張で試します。', '更新を安全に配りたい。使う人は約3万人。最初の割合、上げる日、止める目安になる数字（エラーの数や低い評価）を決めた計画を作って。1万人より少ない時のやり方も教えて。', null, by(cd('拡張を更新する', 'webstore/update'))),
  T('前の版にもどす', 'Rollback', '更新で壊れた時は、管理の画面から、<b>1つ前に公開した版</b>へ、審査なしでもどせます。もどした後に困らないよう、保存したデータの形を変える更新では、前の版でも読める形を残しておきます。', '次の更新で、保存するデータの形を変える。問題が出て1つ前の版にもどしても動くように、古い形も読める移し方を考えて。もどすかどうかを決める目安も3つ出して。', null, by(cd('更新：前の版にもどす', 'webstore/rollback'))),
  T('警告と、取り下げ', 'Warning and takedown', '公開中の拡張に決まり違反が見つかると、メールが来ます。軽い物は、<b>7〜30日の間に直す</b>よう言われる事が多く、直さないと取り下げになります。重い物は、すぐに消えます。メールを見落とさない事が大切です。', '審査から来たこのメール（貼る）を、日本語で短くまとめて。直す所・期限・出し直す手順を分けて書いて。違反の番号（Purple Potassium など）が指す決まりも、公式の一覧と照らして教えて。', null, by(cd('審査の流れ（Warning・Takedown）', 'webstore/review-process'), cd('違反の番号の一覧', 'webstore/troubleshooting'))),
  T('審査の結果に意見を言う', 'Appeal', '落ちた理由に納得できない時は、管理の画面の<b>異議申し立てのボタン</b>から送れます。答えを待っている間は、同じ件を重ねて送れません。先に、指摘された所が本当に無いかを確かめ、画面の写真と、どのファイルのどの行かを添えます。', '審査で落ちた理由（貼る）に、こちらの考えを送りたい。事実だけを、300字くらいの英語と日本語で書いて。感情的な言葉は入れず、権限を使っているファイルと、確かめる手順を番号で書いて。', null, by(['Chrome for Developers：新しい異議申し立て', 'https://developer.chrome.com/blog/cws-new-appeals-process'])),
  T('仲間と管理する4つの役割', 'Publisher roles', '管理の画面に仲間を招いて、<b>見るだけ・拡張の管理・編集・管理者</b>の4つから役割を選べます。招かれた人の登録料はかかりません。パスワードを分け合う必要は、なくなりました。やめた人は、すぐ外します。', 'この拡張を3人で管理したい。作る人・ストアの文を書く人・数字を見る人に、Viewer・Item manager・Editor・Admin のどれを割り当てるかを表にして。管理者が1人だけの時の困り事も書いて。', null, by(['Chrome for Developers：Developer Dashboard の役割', 'https://developer.chrome.com/blog/cws-role-expansion-developer-dashboard'])),
  T('Firefox はソースも出す', 'Source code submission', '小さくまとめる道具や、1つのファイルにまとめる道具（webpack など）を使った拡張は、<b>元のコードと、作り直す手順</b>も出します。審査する人が同じ物を作って、くらべるためです。手順がないと、落ちる事があります。', 'Firefox の審査に出す README を英語で書いて。使った OS・Node.js の版・入れるコマンド・組み立てるコマンド・できるファイルの場所を順に書き、きれいなフォルダで本当に同じ物ができるか、確かめる手順も入れて。', null, by(['Firefox Extension Workshop：ソースコードの提出', 'https://extensionworkshop.com/documentation/publish/source-code-submission/'])),
  T('Mac がなくても Safari に', 'Safari web extension packager', '拡張のファイルを、ブラウザから App Store Connect に送ると、Apple 側で <b>Safari 用のアプリの形に包んでくれます</b>。Mac と Xcode は要りません。Apple Developer Program の登録は要ります。TestFlight で試してから、App Store に出します。', 'この Chrome 拡張を Safari にも出したい。Safari で動かない API を調べて一覧にし、代わりの書き方を出して。App Store Connect の Safari Web Extension Packager で包んで、TestFlight で試すまでの手順も書いて。', null, by(['Apple：App Store Connect で Safari の拡張を包んで配る', 'https://developer.apple.com/documentation/safariservices/packaging-and-distributing-safari-web-extensions-with-app-store-connect'])),
  T('Edge の審査の待ち時間', 'Edge certification', 'Microsoft Edge アドオンは、登録料がかかりません。審査は、出してから<b>最大7営業日</b>です。外からコードを読みこむ作りだと、もっと長くなる事があります。Chrome 用の説明の中に「Chrome」と書いた所があれば、Edge 向けに直します。', 'Chrome ウェブストアに出した拡張を、Edge にも出したい。そのまま使えるファイルと、直す所（説明文・画像・リンク）を分けて一覧にして。Edge で動きを確かめる項目も10個書いて。', null, by(['Microsoft Learn：Edge の拡張を公開する', 'https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension'], ['Microsoft Learn：開発者の登録', 'https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/create-dev-account'])),
] });

/* ================= AI に頼む ================= */
NX.add('ai', { before:'頼み方', title:'場面ごとの頼み方', note:'かっこの中を自分の物に変えて、そのまま使えます。', layout:'cards', items:[
  T('最初の1つを作ってもらう', 'First working version', '最初から全部を頼むと、どこで壊れたか分かりません。<b>ボタンを押すと1つだけ起きる</b>小さな物を先に作り、手元で動いたら次を足します。ファイルの一覧と、試す手順も一緒に出してもらいます。', 'Manifest V3 の Chrome 拡張を、いちばん小さい形で作って。やりたい事：（ボタンを押したら、今のページの題名と URL をコピーする）。使う権限は activeTab だけ。ファイルの一覧・各ファイルの中身・読みこんで試す手順・うまくいった時の見え方を順に書いて。'),
  T('ほかの人の拡張を安全に読む', 'Review an extension', '便利そうな拡張のコードを見つけても、すぐに入れません。<b>どのサイトに入り、何を外へ送るか</b>を先に読みます。長い1行にまとめられて読めない物は、入れないのが安全です。', 'この拡張のコード（貼る）を、入れる前に調べて。権限・入るサイト・外へ送る先・外から読みこむコードを表にして。説明に書いていない動きと、読めない形のコードがあれば、最初に知らせて。実行はしないで。'),
  T('自動の動作テスト', 'End-to-end testing', 'Puppeteer などの道具で、拡張を入れたブラウザを開き、ボタンを押して結果を確かめられます。人の手では試しにくい <b>service worker が止まった後の動き</b>も、テストにできます。', 'この拡張の自動テストを Puppeteer で作って。ポップアップを開く、保存する、ブラウザを開き直しても残っている、の3つを確かめて。service worker を止めてから、もう一度ボタンを押すテストも入れて。', null, by(cd('Puppeteer で拡張を試す', 'extensions/how-to/test/puppeteer'), cd('通しのテスト', 'extensions/how-to/test/end-to-end-testing'))),
  T('サイトが変わって動かない時', 'Fix broken selectors', '相手のサイトが HTML を変えると、要素を探す所が壊れます。AI には、<b>今の HTML の該当する所</b>と、探しているコードの2つを渡します。クラス名より、役割（role）やラベルで探すと、壊れにくくなります。', '相手のサイトが変わって、ボタンが出なくなった。今の HTML（貼る）と、探しているコード（貼る）を見て直して。クラス名ではなく role やラベルで探し、見つからない時は何もせずに終わる形にして。相手の本文は貼らないで進めて。'),
] });
})();
