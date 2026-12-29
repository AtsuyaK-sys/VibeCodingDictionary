/* html-css — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT, { L, verdict, page, sliders } = HCH, ED = '2026年12月29日';
const M = (path, name) => ['MDN：' + name, 'https://developer.mozilla.org/en-US/docs/' + path];   // 仕様と使い方
const B = (id, name) => ['webstatus.dev：' + name, 'https://webstatus.dev/features/' + id];           // どのブラウザで使えるか（Baseline）
const ST = `<style>
.kt.nx-html-css-w .kt-seg button, .kt.nx-html-css-w .kt-btn, .kt.nx-html-css-w .hc-tags button, .kt.nx-html-css-w .hc-chips button{ min-height:44px; padding:6px 12px; }
.kt.nx-html-css-w .hc-ctl input[type=range]{ min-height:44px; }
.kt.nx-html-css-w .hc-in{ min-height:44px; font-size:16px; }
.nx-html-css-ta{ width:100%; min-height:150px; resize:vertical; font:13px/1.6 var(--mono); padding:8px 10px; border-radius:4px; border:1px solid var(--border-strong); background:var(--surface); color:var(--text); }
.nx-html-css-ck{ display:flex; align-items:center; gap:8px; min-height:44px; line-height:1.5; cursor:pointer; }
.nx-html-css-ck input{ width:20px; height:20px; margin:0; flex:none; accent-color:var(--accent); }
.nx-html-css-f{ display:grid; gap:4px 16px; grid-template-columns:repeat(auto-fit, minmax(min(100%, 220px), 1fr)); }
.nx-html-css-field{ display:grid; gap:4px; font-weight:700; }
.nx-html-css-field input:not([type=checkbox]):not([type=range]):not([type=color]), .nx-html-css-field select{ width:100%; min-height:44px; font:16px var(--font); padding:6px 10px; border-radius:4px; border:1px solid var(--border-strong); background:var(--surface); color:var(--text); }
.nx-html-css-field input[type=range]{ width:100%; min-height:44px; margin:0; accent-color:var(--accent); }
.nx-html-css-field input[type=color]{ width:88px; height:44px; padding:2px; }
.nx-html-css-field input:disabled{ opacity:.6; }
.nx-html-css-list{ list-style:none; margin:0; padding:0; display:grid; gap:4px; font-size:13px; line-height:1.6; }
.nx-html-css-list li{ display:grid; grid-template-columns:4.6em minmax(0, 1fr); gap:8px; padding:5px 10px; border-radius:4px; background:var(--surface); }
.nx-html-css-list li > b{ color:var(--ok); } .nx-html-css-list li.ng > b{ color:var(--bad); } .nx-html-css-list li.mid > b{ color:var(--warn); }
.nx-html-css-area{ position:relative; min-width:0; overflow:auto; padding:12px; border:1px dashed var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.6; }
.nx-html-css-p{ padding:8px 10px; border-radius:4px; background:var(--accent); color:var(--accent-ink); font:700 13px/1.5 var(--font); }
.nx-html-css-p.sub{ background:var(--surface-2); color:var(--text); box-shadow:inset 0 0 0 1px var(--border-strong); }
.nx-html-css-w .hc-show{ color-scheme:light; } .nx-html-css-w .hc-show :is(code, kbd){ background:#eef0f3; color:#222; border-color:#888; }
</style>`;
const W = (html) => ST + '<div class="kt nx-html-css-w">' + html + '</div>';
const V = '<div class="kt-verdict v" role="status" aria-live="polite"></div>';
let uid = 0;

/* ================= しくみとエディタ ================= */
const HEADS = [
  ['直す前', L('<html>', '<head>', '  <title>Document</title>', '  <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">', '  <meta property="og:image" content="img/cover.png">', '</head>', '<body>…</body>', '</html>')],
  ['直した後', L('<!doctype html>', '<html lang="ja">', '<head>', '  <meta charset="utf-8">', '  <meta name="viewport" content="width=device-width, initial-scale=1">', '  <title>焼き菓子の一覧 | こむぎ工房</title>', '  <meta name="description" content="毎朝焼く、12種類の焼き菓子。電話と店頭で予約できます。">', '  <link rel="icon" href="/icon.svg" type="image/svg+xml">', '  <meta property="og:title" content="焼き菓子の一覧">', '  <meta property="og:image" content="https://example.com/cover.png">', '</head>', '<body>…</body>', '</html>')],
];
function headCheck(src){
  const d = new DOMParser().parseFromString(src, 'text/html'), q = (s) => d.querySelector(s), at = (s, a) => (q(s) ? q(s).getAttribute(a) || '' : '').trim(), out = [];
  const add = (ok, t, why) => out.push([ok, t, why]);
  add(/^\s*<!doctype html>/i.test(src), '&lt;!doctype html&gt;', '先頭に無いと、古いブラウザに合わせた表示（互換モード）になります。');
  add(!!d.documentElement.getAttribute('lang'), 'lang', '読み上げの声や、翻訳の案内に使われます。日本語なら ja。');
  add(!!q('meta[charset]'), 'charset', '無いと、文字化けの原因になります。utf-8 を head のはじめの方に。');
  const vp = at('meta[name=viewport]', 'content'); add(/width\s*=\s*device-width/.test(vp) ? !/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\D|$)/.test(vp) : false, 'viewport', /width\s*=\s*device-width/.test(vp) ? '拡大を禁止する指定（user-scalable=no など）は外します。小さい文字を読めない人がいます。' : '無いと、スマホで小さく縮んで表示されます。');
  const ti = (q('title') ? q('title').textContent : '').trim(); add(!!ti && !/^(document|untitled|無題|vite app|react app)$/i.test(ti), 'title', ti ? `いまは「${esc(ti)}」。ひな形のままだと、タブと検索結果で中身が分かりません。` : 'ブラウザのタブと、検索結果の見出しに使われます。');
  add(!!at('meta[name=description]', 'content'), 'description', '検索結果の説明文に使われることがあります。ページごとに書きます。');
  add(!!q('link[rel~=icon]'), 'icon', 'タブに出る小さな絵（ファビコン）です。');
  const og = at('meta[property="og:image"]', 'content'); add(/^https:\/\//.test(og), 'og:image', og ? `いまは「${esc(og)}」。https:// から始まる全部のURLで書くと、ほかのサービスから絵を見つけられます。` : 'SNSやチャットで共有された時に出る絵です。');
  return out;
}
const VOID = 'area base br col embed hr img input link meta source track wbr'.split(' '), OPT = 'li p td th tr dt dd option thead tbody tfoot'.split(' ');
function tagCheck(src){
  const s = src.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' ')), st = [], out = [], line = (i) => s.slice(0, i).split('\n').length;
  for (const m of s.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)){
    const n = m[2].toLowerCase(), l = line(m.index); if (VOID.includes(n)){ if (m[1]) out.push([l, `&lt;/${n}&gt; は書きません。終了タグの無い要素です。`]); continue; }
    if (!m[1]){ st.push([n, l]); continue; }
    const k = st.map((x) => x[0]).lastIndexOf(n);
    if (k < 0){ out.push([l, `&lt;/${n}&gt; に合う開始タグがありません（1つ多く閉じています）。`]); continue; }
    st.splice(k).slice(1).forEach(([t, tl]) => out.push([tl, `&lt;${t}&gt; が、外側の &lt;/${n}&gt;（${l}行目）より先に閉じられていません。`, OPT.includes(t)]));
  }
  st.forEach(([t, l]) => out.push([l, `&lt;${t}&gt; が、最後まで閉じられていません。`, OPT.includes(t)]));
  return out.sort((a, b) => a[0] - b[0]);
}
const TAGSRC = [
  ['1つ足りない', L('<div class="card">', '  <div class="text">', '    <h2>レモンケーキ</h2>', '    <p>1個 320円</p>', '</div>', '<footer>また来てください</footer>')],
  ['順番が逆', L('<p>今日の<b><i>おすすめ</b></i>です。</p>')],
  ['1つ多い', L('<section>', '  <h2>営業時間</h2>', '  <p>10時から18時</p>', '  </div>', '</section>')],
  ['合っている', L('<section>', '  <h2>営業時間</h2>', '  <img src="map.png" alt="店の地図">', '  <p>10時から18時</p>', '</section>')],
];
const WS = [['normal', '改行も、続いた空白も、<b>1つの空白にまとまります</b>（初期値）。HTML を読みやすく字下げしても、画面に空白が出ないのはこのためです。'], ['pre-line', '<b>改行だけ残し</b>、続いた空白はまとめます。フォームで書かれた感想や住所を、そのまま見せる時に向きます。'], ['pre-wrap', '改行も空白も<b>書いたとおり</b>に残し、はしまで来たら折り返します。コードや、字下げのある文に向きます。'], ['nowrap', '改行をまとめたうえで、<b>折り返しません</b>。長い文だと、横へはみ出します。']];
NX.into('how', '触って理解する', [
  { name:'head の点検機（貼って確かめる）', en:'Document head checker', wide:true, h:420, tags:['体験'],
    demo:W('<div class="sg"></div><label class="nx-html-css-field">ページの HTML<textarea class="nx-html-css-ta" spellcheck="false"></textarea></label>' + V + '<ul class="nx-html-css-list r"></ul>'),
    init:(el) => { const t = $(el, 'textarea');
      const run = () => { const r = headCheck(t.value), ng = r.filter((x) => !x[0]).length; verdict($(el, '.v'), ng ? 'bad' : 'ok', ng ? `<b>足りない・直したい所が ${ng} 個</b>あります（${r.length} 個中）。` : `<b>${r.length} 個とも、そろっています。</b>`); $(el, '.r').innerHTML = r.map(([ok, n, w]) => `<li class="${ok ? '' : 'ng'}"><b>${ok ? 'ある' : '直す'}</b><span><code>${n}</code>${ok ? '' : '<br>' + w}</span></li>`).join(''); };
      t.oninput = run; $(el, '.sg').append(seg(HEADS.map((x) => x[0]), (i) => { t.value = HEADS[i][1]; run(); }, 0).el); },
    desc:'<code>&lt;head&gt;</code> は画面に出ないので、<b>忘れても気づきにくい</b>所です。自分のページの HTML を貼ると、よくある8つの忘れ物を調べます。調べるのはこのブラウザの中だけで、どこにも送りません。',
    prompt:'このページの <head> を点検して。doctype、lang、charset、viewport（拡大を禁止しない）、ページごとの title と description、favicon、og:title・og:image（https から始まる全部のURL）があるかを表にして、足りない物だけ追加して。body は変えないで。\n【HTML】',
    source:[M('Web/HTML/Reference/Elements/meta/name', 'meta の name'), ['Google 検索セントラル：タイトルリンク', 'https://developers.google.com/search/docs/appearance/title-link'], ['The Open Graph protocol', 'https://ogp.me/']], checked:ED },
  { name:'タグの閉じ忘れを見つける', en:'Unclosed tag finder', wide:true, h:380, tags:['体験','よくあるミス'],
    demo:W('<div class="sg"></div><label class="nx-html-css-field">HTML<textarea class="nx-html-css-ta" spellcheck="false"></textarea></label>' + V + '<ul class="nx-html-css-list r"></ul>'),
    init:(el) => { const t = $(el, 'textarea');
      const run = () => { const r = tagCheck(t.value), ng = r.filter((x) => !x[2]).length; verdict($(el, '.v'), ng ? 'bad' : r.length ? 'warn' : 'ok', ng ? `<b>${ng} か所</b>、開くタグと閉じるタグが合っていません。` : r.length ? '省略しても動くタグだけです。書いておくと読みやすくなります。' : '<b>開くタグと閉じるタグが、全部合っています。</b>'); $(el, '.r').innerHTML = r.map(([l, w, o]) => `<li class="${o ? 'mid' : 'ng'}"><b>${l}行目</b><span>${w}</span></li>`).join(''); };
      t.oninput = run; $(el, '.sg').append(seg(TAGSRC.map((x) => x[0]), (i) => { t.value = TAGSRC[i][1]; run(); }, 0).el); },
    desc:'閉じ忘れがあっても、ブラウザは<b>エラーを出さず、自分で補って</b>表示します。そのため「フッターがカードの中に入った」「急に全部が太字になった」という形で表れます。見つけ方は簡易版なので、公開前は検査サービスでも確かめます。',
    prompt:'この HTML に、閉じ忘れ・閉じすぎ・入れ子の順番のまちがいがないか調べて。行番号と、どのタグの相手が無いのかを一覧にして。直した後は、字下げをそろえて、親子の関係が目で分かるようにして。\n【HTML】',
    source:[['WHATWG HTML：書き方の決まり', 'https://html.spec.whatwg.org/multipage/syntax.html']], checked:ED },
  { name:'改行したのに、改行されない（white-space）', en:'white-space', h:330, tags:['体験','よくあるミス'],
    demo:W('<label class="nx-html-css-field">HTML に書いた文<textarea class="nx-html-css-ta" style="min-height:104px" spellcheck="false"></textarea></label><div class="sg"></div><div class="nx-html-css-area a"></div>' + V),
    init:(el) => { const t = $(el, 'textarea'), a = $(el, '.a'); t.value = '10時　受付\n11時　　　焼き菓子の教室\n\n    持ち物：エプロン'.replace(/　/g, '   '); t.oninput = () => { a.textContent = t.value; }; t.oninput();
      $(el, '.sg').append(seg(WS.map((x) => x[0]), (i) => { a.style.whiteSpace = WS[i][0]; verdict($(el, '.v'), '', WS[i][1]); }, 0).el); },
    desc:'HTML の中で改行しても、画面では<b>空白1つ</b>になります。改行を見せたい時は、段落に分ける、<code>&lt;br&gt;</code> を入れる、または CSS の <code>white-space</code> を使います。',
    prompt:'お客さんが書いた感想を表示する所で、改行が消えてしまう。保存した文はそのままで、表示だけ white-space: pre-line にして、改行を残して。文字をHTMLとして読み込まないで（textContent を使って）。長い英数字がはみ出さないようにして。',
    source:[M('Web/CSS/Reference/Properties/white-space', 'white-space')], checked:ED },
]);
NX.into('how', 'HTML の言葉', [
  { name:'data- 属性（自分で決めた名前）', en:'data-* attributes', desc:'<code>data-</code> で始めれば、<b>自分で決めた名前の属性</b>を付けられます。商品の番号や、いまの状態を要素に持たせて、CSS と JavaScript の両方から読めます。だれでも見られる場所なので、秘密の値は入れません。', prompt:'商品カードの各要素に data-id と data-stock（"あり" か "なし"）を付けて。CSS では [data-stock="なし"] のカードをうすくし、JavaScript では dataset.id で番号を読んで。見た目だけでなく「在庫なし」の文字も出して。', code:'<li data-id="a12" data-stock="なし">レモンケーキ</li>\n\n[data-stock="なし"] { opacity: .6; }\n\nitem.dataset.stock   // "なし"', source:[M('Web/HTML/Reference/Global_attributes/data-*', 'data-*')], checked:ED },
  { name:'hidden 属性', en:'hidden attribute', desc:'<code>&lt;p hidden&gt;</code> と書くと、その要素は<b>画面にも読み上げにも出ません</b>。JavaScript で付け外しすると、出し入れが1行で書けます。CSS で <code>display:flex</code> などを指定していると、そちらが勝って隠れないことがあります。', prompt:'「もっと見る」を押すまで、4つ目からの項目を hidden 属性で隠して。押したら hidden を外し、出てきた1つ目へフォーカスを移して。CSS の display 指定に負けないように [hidden] { display: none !important; } も入れて。', tags:['基本'], source:[M('Web/HTML/Reference/Global_attributes/hidden', 'hidden')], checked:ED },
  { name:'HTML の検査サービス', en:'Nu Html Checker', desc:'W3C の <b>Nu Html Checker</b> に URL かコードを渡すと、閉じ忘れ、id の重なり、使えない組み合わせを行番号つきで教えてくれます。画面では気づけないまちがいを、公開前に見つけられます。', prompt:'この Nu Html Checker の結果を読んで、直す順に並べて。画面の崩れや読み上げに関わる物を先に、書き方の好みに近い物は後に。1つずつ、どの行をどう直すかを教えて。\n【結果】\n【HTML】', source:[['Nu Html Checker について', 'https://validator.w3.org/nu/about.html']], checked:ED },
]);
NX.into('how', 'CSS の言葉', [
  { name:'ブラウザの最初の見た目', en:'User agent stylesheet', desc:'CSS を書かなくても、見出しが大きく、リンクが青いのは、<b>ブラウザが自分の CSS を持っている</b>からです。開発者ツールでは「ユーザーエージェント スタイルシート」と出ます。覚えのない余白の多くは、ここから来ています。', prompt:'body のまわりと、見出し・段落・リストに、覚えのない余白がある。ブラウザの最初の CSS から来ている物を一覧にして、このページで消した方がよい物だけ、短い CSS で消して。\n【HTML】\n【CSS】', tags:['基本'], source:[M('Web/CSS/Guides/Cascade/Introduction', 'カスケードの紹介')], checked:ED },
  { name:'リセット CSS', en:'CSS reset', desc:'ブラウザの最初の見た目をそろえるために、<b>いちばん先に読み込む短い CSS</b> です。余白を消し、<code>box-sizing</code> をそろえ、画像がはみ出さないようにします。見出しやリストの印まで消えるので、あとで付け直す所も出てきます。', prompt:'このプロジェクトに、10行ほどの短いリセット CSS を作って。box-sizing、body の余白、画像の max-width、ボタンと入力欄の書体の引き継ぎだけにして。フォーカスの枠線（outline）は消さないで。各行に、何のためかコメントを付けて。', code:'*, *::before, *::after { box-sizing: border-box; }\nbody { margin: 0; line-height: 1.7; }\nimg, svg, video { max-width: 100%; height: auto; display: block; }\nbutton, input, select, textarea { font: inherit; }' },
  { name:'ボタンと入力欄の書体をそろえる', en:'font: inherit', desc:'ボタンや入力欄は、何も書かないと<b>親の書体と大きさを引き継がない</b>ことがあります。「ここだけ字が小さい・書体がちがう」の原因です。<code>font: inherit;</code> を1回書けばそろいます。iPhone での勝手な拡大をさけるため、入力欄は16px以上にします。', prompt:'フォームの入力欄とボタンだけ、本文と書体がちがう。button, input, select, textarea に font: inherit を付けてそろえて。入力欄の文字は 16px より小さくしないで。', tags:['よくあるミス'], source:[M('Learn_web_development/Core/Styling_basics/Images_media_forms', '画像・フォームの見た目')], checked:ED },
  { name:'inherit・initial・unset・revert', en:'CSS-wide keywords', desc:'どのプロパティにも書ける、4つの「戻す」言葉です。<code>inherit</code> は<b>親と同じ</b>、<code>initial</code> は仕様の初期値、<code>unset</code> は継承する物なら親・しない物なら初期値、<code>revert</code> は<b>自分の CSS を書く前</b>（ブラウザの見た目）に戻します。', prompt:'記事の本文だけ、サイト全体の見出しとリストの装飾を外して、ブラウザの標準の見た目に戻したい。all: revert を使う案と、必要なプロパティだけ revert する案を、影響の広さで比べて、安全な方で書いて。', code:'.article :is(h2, ul) { all: revert; }\n.menu a { color: inherit; }', source:[M('Web/CSS/Reference/Values/revert', 'revert'), B('revert-value', 'revert')], checked:ED },
  { name:'currentColor（いまの文字の色）', en:'currentColor', desc:'その要素の<b>文字の色と同じ色</b>を表す言葉です。枠線やアイコンの色に使うと、文字の色を変えるだけで全部がそろって変わります。SVG のアイコンは <code>fill="currentColor"</code> にしておくと、ボタンの色に付いてきます。', prompt:'このボタンのアイコン（SVG）と枠線を、文字の色と連動させて。fill や border の色を currentColor に置き換え、ホバーと暗い表示では、文字の色だけを変えれば全部変わるようにして。\n【HTML】\n【CSS】', code:'.btn { color: #1971c2; border: 1px solid currentColor; }\n.btn svg { fill: currentColor; }', source:[M('Web/CSS/Reference/Values/color_value', 'color の値')], checked:ED },
]);

/* ================= よく使うタグ ================= */
const TYPES = [
  ['text', 'お名前', '', '1行の文字。迷ったらこれです。'], ['email', 'メール', 'placeholder="name@example.com"', '@ があるかをブラウザが見ます。スマホでは @ のあるキーボードが出ます。'], ['tel', '電話番号', '', '数字のキーボードが出ます。<b>形の判定はしません</b>（国で形がちがうため）。'],
  ['url', 'ホームページ', 'placeholder="https://"', 'https:// などから始まっているかを見ます。'], ['number', '個数', 'min="1" max="9"', '増減のボタンが付きます。個数のような<b>数える数だけ</b>に使い、郵便番号やカード番号には使いません。'], ['range', '明るさ', 'min="0" max="100"', 'およその値を選ぶつまみ。いくつかを文字でも出します。'],
  ['date', '受け取り日', '', '日付を選ぶ画面が出ます。値は必ず 2026-12-29 の形です。'], ['time', '受け取り時刻', 'step="900"', '時刻を選びます。step は秒で、900 は15分きざみです。'], ['color', '色', 'value="#1971c2"', '色を選ぶ画面が出ます。値は #1971c2 の形です。'], ['file', '写真', 'accept="image/*"', '端末のファイルを選びます。<code>accept</code> は目安で、別の種類も選べてしまいます。'],
];
const INL = [
  ['mark', '<p>注文の締め切りは<mark>金曜の17時</mark>です。</p>', '目立たせたい所。検索で見つかった言葉に色を付ける時などに。'], ['del・ins', '<p><del>980円</del> <ins>780円</ins></p>', '消した所と、足した所。値引きや、文章の直しに。'], ['kbd・code', '<p><kbd>Ctrl</kbd>＋<kbd>S</kbd> で <code>index.html</code> を保存</p>', 'kbd は押すキー、code はコードやファイル名。'],
  ['sub・sup', '<p>H<sub>2</sub>O と 25m<sup>2</sup></p>', '下に付く小さな字と、上に付く小さな字。'], ['time', '<p>次は<time datetime="2027-01-09T10:00">1月9日 10時</time>です。</p>', '日時。<code>datetime</code> に、機械が読める形で書きます。'], ['small', '<p>送料無料 <small>（一部の地域を除く）</small></p>', '注意書きや著作権の表示。字を小さくしたいだけなら CSS で。'],
  ['abbr', '<p><abbr title="Cascading Style Sheets">CSS</abbr>の話</p>', '略語。title はスマホで見られないので、はじめの1回は本文にも書きます。'], ['wbr', '<p>とても<wbr>長い<wbr>https://example.com/<wbr>shop/<wbr>cakes/<wbr>lemon</p>', '「ここで折り返してもよい」という印。長い URL に。'],
];
NX.into('tags', '触って理解する', [
  { name:'input の type をさわって選ぶ', en:'Input types', wide:true, h:380, tags:['体験','基本'],
    demo:W('<div class="hc-tags"></div><div class="nx-html-css-area"><label class="nx-html-css-field"><span class="lb"></span><span class="ip"></span></label></div>' + V + '<pre class="hc-code cd"></pre><div class="kt-note ds"></div>'),
    init:(el) => { const box = $(el, '.hc-tags'); box.innerHTML = TYPES.map((t) => `<button type="button">${t[0]}</button>`).join('');
      const show = (k) => { const [t, lb, at, ds] = TYPES[k]; $$(box, 'button').forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', i === k); }); $(el, '.lb').textContent = lb; $(el, '.ip').innerHTML = `<input type="${t}" ${at}>`; const ip = $(el, '.ip input');
        const say = () => { const v = t === 'file' ? (ip.files[0] ? ip.files[0].name : '') : ip.value; verdict($(el, '.v'), !v ? '' : ip.checkValidity() ? 'ok' : 'bad', !v ? 'まだ空です。何か入れると、ブラウザの判定が出ます。' : ip.checkValidity() ? `ブラウザの判定は <b>OK</b>。値は「${esc(v)}」` : `<b>このままでは送れません。</b>${esc(ip.validationMessage)}`); };
        ip.oninput = ip.onchange = say; say(); $(el, '.cd').textContent = `<label>${lb}\n  <input type="${t}" name="…"${at ? ' ' + at : ''}>\n</label>`; $(el, '.ds').innerHTML = ds; };
      $$(box, 'button').forEach((b, i) => { b.onclick = () => show(i); }); show(1); },
    desc:'<code>type</code> を変えるだけで、<b>出る画面・スマホのキーボード・入力の判定</b>が変わります。判定の文はブラウザが出している本物です。見た目はブラウザごとにちがうので、細かい着せ替えが要るかは先に決めます。',
    prompt:'予約フォームの入力欄に、合った type を選び直して。お名前、メール、電話番号、受け取り日、受け取り時刻、個数（1〜9）。それぞれに label、name、autocomplete を付けて。郵便番号には type="number" を使わず、inputmode="numeric" にして。',
    source:[M('Web/HTML/Reference/Elements/input', 'input'), M('Web/HTML/Guides/Constraint_validation', '入力の判定')], checked:ED },
  { name:'フォームで、何が送られる？', en:'What a form submits', wide:true, h:420, tags:['体験','よくあるミス'],
    demo:W('<form class="nx-html-css-f"><label class="nx-html-css-field">お名前<input type="text" name="onamae" value="山田" autocomplete="off"></label><label class="nx-html-css-field">大きさ<select name="size"><option value="s">小</option><option value="l">大</option></select></label><label class="nx-html-css-ck"><input type="checkbox" name="news" value="yes"> お知らせを受け取る</label></form><div class="kt-lbl">お名前の欄を、こう変えると</div><div class="sg"></div><div class="kt-lbl">送り方</div><div class="sm"></div><pre class="hc-code out" aria-live="polite"></pre>' + V),
    init:(el) => { const f = $(el, 'form'), n = $(el, 'input[type=text]'); let k = 0, m = 0; f.onsubmit = (e) => e.preventDefault();
      const N = ['名前・大きさ・チェックが、<b>name=値</b> の組で送られます。チェックを入れていない時は、チェックの組そのものがありません。', '<b>name が無い欄は、入力してあっても送られません。</b>エラーも出ないので、気づきにくいミスです。', '<b>disabled の欄は送られません。</b>押すことも、選ぶこともできません。', '<b>readonly の欄は、書きかえられないだけで、送られます。</b>'];
      const run = () => { if (k === 1) n.removeAttribute('name'); else n.setAttribute('name', 'onamae'); n.disabled = k === 2; n.readOnly = k === 3; const q = new URLSearchParams(new FormData(f)).toString();
        $(el, '.out').textContent = m ? `POST /order\nContent-Type: application/x-www-form-urlencoded\n\n${q}` : `GET /order?${q}`; verdict($(el, '.v'), k === 1 || k === 2 ? 'warn' : '', N[k] + (m ? '' : ' GET では、中身が URL に見えます。')); };
      f.oninput = run; $(el, '.sm').append(seg(['GET（検索など）', 'POST（注文など）'], (i) => { m = i; run(); }, 0).el); $(el, '.sg').append(seg(['そのまま', 'name を消す', 'disabled', 'readonly'], (i) => { k = i; run(); }, 0).el); },
    desc:'フォームは、<code>name</code> の付いた欄だけを<b>「名前＝値」の組</b>にして送ります。<code>method="get"</code> は URL の後ろに付くので検索向き、<code>post</code> は中に入れて送るので注文や登録に向きます。ここでは送らずに、中身だけを見せています。',
    prompt:'この注文フォームで、サーバーに届かない項目がある。name の付け忘れ、disabled、フォームの外にある入力欄を調べて直して。名前や住所を送るので method は post にし、サーバー側でも空と長さを確かめて。\n【HTML】',
    source:[M('Web/HTML/Reference/Elements/form', 'form'), M('Web/HTML/Reference/Attributes/readonly', 'readonly'), M('Web/HTML/Reference/Attributes/disabled', 'disabled')], checked:ED },
  { name:'文の中で使う、小さなタグ', en:'Inline text semantics', wide:true, h:300, tags:['体験'],
    demo:W('<div class="hc-tags"></div><div class="hc-show" style="min-height:96px;font-size:16px" aria-live="polite"></div><pre class="hc-code cd"></pre><div class="kt-note ds"></div>'),
    init:(el) => { const box = $(el, '.hc-tags'); box.innerHTML = INL.map((t) => `<button type="button">${t[0]}</button>`).join('');
      const show = (k) => { $$(box, 'button').forEach((b, i) => { b.classList.toggle('on', i === k); b.setAttribute('aria-pressed', i === k); }); $(el, '.hc-show').innerHTML = INL[k][1]; $(el, '.cd').textContent = INL[k][1]; $(el, '.ds').innerHTML = INL[k][2]; };
      $$(box, 'button').forEach((b, i) => { b.onclick = () => show(i); }); show(0); },
    desc:'文の一部に<b>意味を付ける</b>タグです。全部を span にして色を付けるより、あとから読む人にも、読み上げソフトや検索にも、何の文字かが伝わります。見た目は CSS で自由に変えられます。',
    prompt:'この記事の本文で、日付・値引き・キーの操作・注意書き・略語が全部 span になっている。time、del と ins、kbd、small、abbr に置き換えて。見た目は今の CSS と同じになるように、セレクタも直して。\n【HTML】\n【CSS】',
    source:[M('Web/HTML/Reference/Elements/time', 'time'), M('Web/HTML/Reference/Elements/wbr', 'wbr')], checked:ED },
  { name:'表のセルをつなぐ（colspan・rowspan）', en:'colspan / rowspan', wide:true, h:420, tags:['体験'],
    demo:W('<div class="hc-ctl sl"></div><label class="nx-html-css-ck"><input type="checkbox" checked> かくれた分のセルを、HTML から消す</label><div class="hc-show" style="min-height:0"></div>' + V + '<pre class="hc-code cd"></pre>'),
    init:(el) => { const ck = $(el, 'input[type=checkbox]'); let s = { c:2, r:1 };
      const D = [['月曜 仕込み', '焼き菓子', '販売'], ['火曜', '食パン', '販売'], ['水曜', '休み', '休み']];
      const run = () => { const { c, r } = s, cut = ck.checked, rows = D.map((row, y) => row.map((t, x) => (y || x) && y < r && x < c && cut ? null : `<td${!y && !x ? (c > 1 ? ` colspan="${c}"` : '') + (r > 1 ? ` rowspan="${r}"` : '') : ''}>${t}</td>`).filter(Boolean));
        const html = '<table>\n' + rows.map((x) => '  <tr>' + x.join('') + '</tr>').join('\n') + '\n</table>'; $(el, '.hc-show').innerHTML = html; $(el, '.cd').textContent = html; const span = c * r > 1;
        verdict($(el, '.v'), !span ? '' : cut ? 'ok' : 'bad', !span ? '3行×3列の、ふつうの表です。' : cut ? `左上のセルが <b>横${c}つ・たて${r}つ</b>分に広がり、残りのセルもそろっています。` : '<b>セルが余って、右へはみ出しました。</b>広げた分だけ、ほかのセルを HTML から消します。'); };
      ck.onchange = run; sliders($(el, '.sl'), [['c', 'colspan', 1, 3, 1, 2, ''], ['r', 'rowspan', 1, 3, 1, 1, '']], (v) => { s = v; run(); }); },
    desc:'<code>colspan</code> は<b>横に何列ぶん</b>、<code>rowspan</code> は<b>たてに何行ぶん</b>使うかの指定です。広げたセルの下にかくれる分は、自分で書かないようにします。つなぎすぎると、スマホの幅や読み上げで分かりにくくなります。',
    prompt:'この料金表を HTML の table で作って。1行目に「平日」（2列分）と「休日」（2列分）、2行目に「午前」「午後」を2回。見出しは th と scope（col・colgroup）、表の題は caption に。スマホでは表だけを横にスクロールさせて。',
    source:[M('Web/HTML/Reference/Elements/td', 'td'), M('Web/HTML/Reference/Elements/table', 'table')], checked:ED },
]);
NX.add('tags', { title:'フォームの部品の言葉', note:'入力の画面を頼む時に、名前が分かると伝わりやすい物です。', layout:'rows', items:[
  { name:'button の type', en:'submit / button / reset', desc:'フォームの中の <code>&lt;button&gt;</code> は、何も書かないと<b>送信ボタン</b>（<code>submit</code>）になります。「住所を検索」を押しただけでページが切り替わるのは、このためです。送信しないボタンには <code>type="button"</code> を付けます。', prompt:'フォームの中の「追加」「閉じる」「住所を検索」のボタンを押すと、送信されてしまう。送信用の1つだけを type="submit" にし、ほかは type="button" にして。Enter キーで送信できる動きは残して。\n【HTML】', tags:['最重要','よくあるミス'], source:[M('Web/HTML/Reference/Elements/button', 'button')], checked:ED },
  { name:'disabled と readonly', en:'disabled / readonly', desc:'<code>disabled</code> は<b>押せない・選べない・送られない</b>。<code>readonly</code> は書きかえられないだけで、<b>選べて、送られます</b>。計算した合計のように、見せて送る欄は readonly です。押せない理由は、文字でも書きます。', prompt:'合計金額の欄を、書きかえはできないけれどサーバーに送られる形（readonly）にして。送信ボタンは、必要な欄が空の間も押せるようにして、押したら足りない欄を文字で知らせて。金額はサーバー側で計算し直して。', source:[M('Web/HTML/Reference/Attributes/readonly', 'readonly'), M('Web/HTML/Reference/Attributes/disabled', 'disabled')], checked:ED },
  { name:'ラジオボタンは name をそろえる', en:'Radio group', desc:'「どれか1つ」を選ぶラジオボタンは、<b>同じ <code>name</code></b> を付けた物どうしで1つの組になります。name がばらばらだと、全部選べてしまいます。何を選ぶ質問なのかは、<code>fieldset</code> と <code>legend</code> で書きます。', prompt:'配送方法（店で受け取る・宅配・置き配）のラジオボタンを作って。name を全部 delivery にそろえ、fieldset と legend で「配送方法」と付けて。文字の部分を押しても選べるようにし、押せる高さは44px以上にして。', source:[M('Web/HTML/Reference/Elements/input', 'input')], checked:ED },
  { name:'datalist（候補の出る入力欄）', en:'datalist', desc:'入力欄に<b>候補の一覧</b>を付けるタグです。select とちがい、候補に無い言葉も入れられます。見た目は変えにくく、使える範囲がブラウザでちがう（webstatus.dev の Baseline は「一部だけ」）ので、大事な選択には select を使います。', prompt:'都道府県ではなく「最寄り駅」の入力欄に、よく使う駅10個の候補を datalist で出して。候補に無い駅も入れられるようにして。候補が出ないブラウザでも、ふつうの入力欄として使えることを確かめて。', code:'<input name="eki" list="ekis">\n<datalist id="ekis">\n  <option value="みどり台">\n  <option value="港南口">\n</datalist>', source:[M('Web/HTML/Reference/Elements/datalist', 'datalist'), B('datalist', 'datalist')], checked:ED },
  { name:'ファイルを選ぶ欄（accept・multiple）', en:'File input attributes', desc:'<code>accept="image/*"</code> で選ぶ種類をしぼり、<code>multiple</code> で何枚も選べます。ただし accept は<b>案内であって、守りではありません</b>。種類と大きさは、受け取るサーバーの側で必ず確かめます。', prompt:'写真を5枚まで選べる欄を作って。accept は image/jpeg と image/png、multiple を付けて。選んだ写真の小さな一覧と、1枚ずつ外すボタンも出して。1枚5MBを超えたら、送る前に文字で知らせて。サーバーでも種類・枚数・大きさを確かめて。', source:[M('Web/HTML/Reference/Elements/input', 'input')], checked:ED },
  { name:'progress と meter', en:'progress / meter', desc:'<code>&lt;progress&gt;</code> は<b>作業の進み具合</b>、<code>&lt;meter&gt;</code> は<b>決まった範囲の中の量</b>（空き容量・点数など）です。progress の <code>value</code> を外すと、終わりが分からない「処理中」の動きになります。', prompt:'書き出しの進み具合を progress で、保存場所の使った量を meter で表示して。どちらも label と「42%」のような文字を付け、色だけに頼らないで。残り時間が分からない間は、progress の value を外して。', code:'<progress max="100" value="42">42%</progress>\n<meter min="0" max="10" low="3" high="8" value="9">9 / 10 GB</meter>', source:[M('Web/HTML/Reference/Elements/progress', 'progress'), M('Web/HTML/Reference/Elements/meter', 'meter')], checked:ED },
  { name:'中身に合わせて伸びる入力欄（field-sizing）', en:'field-sizing: content', desc:'<code>field-sizing: content;</code> を付けると、入力欄が<b>書いた量に合わせて大きく</b>なります。今まで JavaScript で高さを計算していた所が、CSS の1行で済みます。2026年6月に、主なブラウザの最新版がそろいました。', prompt:'問い合わせの本文欄を、書いた行数に合わせて伸びるようにして。field-sizing: content を使い、最小3行・最大12行にして、超えたら中でスクロール。使えない古いブラウザでは、rows="5" のふつうの欄で表示して。', tags:['新しめ'], code:'textarea {\n  field-sizing: content;\n  min-height: 3lh;\n  max-height: 12lh;\n}', source:[B('field-sizing', 'field-sizing'), M('Web/CSS/Reference/Properties/field-sizing', 'field-sizing')], checked:ED },
  { name:'search タグ（検索とふるい分けの場所）', en:'<search>', desc:'検索欄や、しぼりこみの欄を囲むタグです。読み上げソフトで「検索」の場所として見つけられます。<b>検索の結果は中に入れず</b>、main の中に置きます。見た目は div と同じです。', prompt:'商品一覧の上にある検索欄としぼりこみを、search タグで囲んで。結果の件数は、その下の main の中に置き、件数が変わったら読み上げで伝わるように role="status" を付けて。', source:[M('Web/HTML/Reference/Elements/search', 'search'), B('search', 'search')], checked:ED },
] });
NX.add('tags', { title:'知っておくと便利なタグ', layout:'rows', items:[
  { name:'dl・dt・dd（項目と説明の組）', en:'Description list', desc:'<b>「項目：説明」の組</b>を並べるリストです。営業時間・住所・電話のような店の情報、用語集、商品の仕様に向きます。<code>dt</code> が項目、<code>dd</code> が説明。表にするほどではない時に使います。', prompt:'店の情報（住所・営業時間・定休日・電話）を dl で作って。広い画面では項目と説明を横に並べ、スマホでは縦に積んで。Grid を使い、項目の列は中身に合わせた幅（max-content）にして。', code:'<dl>\n  <dt>営業時間</dt><dd>10時〜18時</dd>\n  <dt>定休日</dt><dd>水曜</dd>\n</dl>', source:[M('Web/HTML/Reference/Elements/dl', 'dl')], checked:ED },
  { name:'figure と figcaption（図と、その説明）', en:'figure / figcaption', desc:'写真・図・グラフ・コードを、<b>説明の文とひとまとまり</b>にするタグです。figcaption は画面に出る説明、alt は絵が見えない人への代わりの文なので、<b>同じ文にしません</b>。', prompt:'記事の写真3枚を figure で囲み、figcaption に「どこで、いつ撮ったか」を書いて。alt には写っている物を書き、figcaption と同じ文にしないで。写真と説明の間は 8px、説明は 14px にして。', source:[M('Web/HTML/Reference/Elements/figure', 'figure')], checked:ED },
  { name:'iframe（ほかのページをはめこむ）', en:'iframe', desc:'地図や動画など、<b>別のページを枠の中に表示</b>するタグです。何の枠かを <code>title</code> に書き、画面の下の方なら <code>loading="lazy"</code>、信用できない中身なら <code>sandbox</code> を付けます。相手のサイトが禁止していると表示されません。', prompt:'店の地図の iframe を入れて。title に「店の場所の地図」と書き、loading="lazy" を付け、縦横比 16:9 で幅いっぱいにして。地図が出ない時のために、住所の文字と、地図を開くリンクも下に置いて。', code:'<iframe src="…" title="店の場所の地図"\n  loading="lazy" style="width:100%; aspect-ratio:16/9; border:0"></iframe>', source:[M('Web/HTML/Reference/Elements/iframe', 'iframe'), B('loading-lazy', 'loading="lazy"')], checked:ED },
  { name:'video と audio', en:'video / audio', desc:'<code>controls</code> を付けると、再生のボタンが出ます。<b>音の出る自動再生は、多くのブラウザが止めます</b>。背景に流すなら <code>muted autoplay loop playsinline</code> をそろえ、止めるボタンも置きます。<code>autoplay="false"</code> と書いても、止まりません。', prompt:'作業の様子の短い動画を入れて。controls を付け、自動再生はしないで。はじめに出す絵（poster）、字幕の track、幅と高さを指定して、読み込み中に下の文が動かないようにして。動画が使えない時の説明文も入れて。', source:[M('Web/HTML/Reference/Elements/video', 'video')], checked:ED },
  { name:'br を、余白のために使わない', en:'br is not spacing', desc:'<code>&lt;br&gt;</code> は<b>詩や住所のように、改行そのものに意味がある</b>時のタグです。間を空けるために何個も続けると、幅によって崩れ、読み上げでも空の行が並びます。余白は CSS の margin か gap で作ります。', prompt:'この HTML で、余白のために br を続けている所を全部探して、段落（p）か CSS の margin に置き換えて。住所の改行の br は残して。変えた後の見た目の間隔は、今とだいたい同じにして。\n【HTML】\n【CSS】', tags:['よくあるミス'], source:[M('Web/HTML/Reference/Elements/br', 'br')], checked:ED },
] });

/* ================= セレクタと優先順位 ================= */
const NTHS = ['odd', '3n', '3n+1', '-n+3', 'n+8', '4'];
const LINES = ['width: 100', 'width: 100px', 'colour: red', 'color: 1971c2', 'padding: 8 px', 'margin： 0', 'display: flex'];
function lineCheck(src){
  if (/[：；，　]/.test(src)) return ['bad', '<b>全角の記号が入っています。</b>「：」「；」や全角の空白は、半角に直します。'];
  const m = src.trim().replace(/;\s*$/, '').match(/^([-\w]+)\s*:\s*(.+)$/); if (!m) return ['bad', '<b>「プロパティ: 値」の形になっていません。</b>間に「:」を入れます。'];
  const p = m[1], v = m[2].replace(/\s*!important\s*$/, '').trim(); if (p.startsWith('--')) return ['ok', '自分で決めた変数です。どんな値でも入ります。'];
  if (CSS.supports(p, v)) return ['ok', `<b>ブラウザは、この1行が分かります。</b>それでも見た目が変わらない時は、セレクタか優先順位を疑います。`];
  if (!CSS.supports(p, 'inherit')) return ['bad', `<b>「${esc(p)}」というプロパティを、このブラウザは知りません。</b>つづりを確かめます。`];
  const why = /^-?\d+(\.\d+)?$/.test(v) ? '数字に<b>単位がありません</b>（px や rem を付けます）。' : /\d\s+(px|rem|em|%|vw|vh)/.test(v) ? '数字と単位の間に<b>空白</b>があります。' : /^[0-9a-f]{3,8}$/i.test(v) ? '色の先頭に <b>#</b> がありません。' : `「${esc(p)}」に使えない値です。`;
  return ['bad', `<b>この1行は、だまって飛ばされます。</b>${why}`];
}
const LAY = [
  ['レイヤーなし', '#buy { background: gray; }   /* 部品集の CSS */\n.btn { background: blue; }   /* 自分の CSS */', '#buy{background:#5c636a}.btn{background:#1864ab}', '<b>部品集（灰色）の勝ち。</b>id の方が class より強いので、自分の CSS をあとに書いても負けます。'],
  ['部品 → 自分', '@layer parts, mine;   /* あとの名前ほど強い */\n@layer parts { #buy { background: gray; } }\n@layer mine  { .btn { background: blue; } }', '@layer parts, mine;@layer parts{#buy{background:#5c636a}}@layer mine{.btn{background:#1864ab}}', '<b>自分の CSS（青）の勝ち。</b>セレクタの強さより先に、<b>レイヤーの順番</b>で決まります。'],
  ['自分 → 部品', '@layer mine, parts;   /* 順番を逆にすると */\n@layer parts { #buy { background: gray; } }\n@layer mine  { .btn { background: blue; } }', '@layer mine, parts;@layer parts{#buy{background:#5c636a}}@layer mine{.btn{background:#1864ab}}', '<b>部品集（灰色）の勝ち。</b>1行目で、あとに並べた parts の方が強くなりました。'],
  ['自分だけ外に出す', '@layer parts { #buy { background: gray; } }\n.btn { background: blue; }   /* レイヤーの外 */', '@layer parts{#buy{background:#5c636a}}.btn{background:#1864ab}', '<b>自分の CSS（青）の勝ち。</b>レイヤーに入れていない CSS は、入れた物より強くなります。'],
];
const NEST = [
  ['中の要素', '.card {\n  padding: 16px;\n\n  h2 {\n    font-size: 20px;\n  }\n  .price {\n    font-weight: 700;\n  }\n}', '.card { padding: 16px; }\n.card h2 { font-size: 20px; }\n.card .price { font-weight: 700; }', '中に書いたセレクタは、<b>「親の中の」</b>が付いたのと同じ意味になります。'],
  ['自分の状態（&）', '.btn {\n  background: navy;\n\n  &:hover {\n    background: blue;\n  }\n  &.is-main {\n    font-weight: 700;\n  }\n}', '.btn { background: navy; }\n.btn:hover { background: blue; }\n.btn.is-main { font-weight: 700; }', '<code>&amp;</code> は<b>親のセレクタそのもの</b>です。付け忘れて <code>:hover</code> だけにすると、「中の何かに乗った時」の意味に変わります。'],
  ['画面の幅', '.cards {\n  display: grid;\n\n  @media (width >= 600px) {\n    grid-template-columns: 1fr 1fr;\n  }\n}', '.cards { display: grid; }\n@media (width >= 600px) {\n  .cards { grid-template-columns: 1fr 1fr; }\n}', 'メディアクエリも中に書けます。<b>同じ部品の指定が、1か所にまとまります。</b>'],
];
NX.into('selector', '触って理解する', [
  { name:'何番目に当たる？（nth-child の式）', en:':nth-child(An+B)', wide:true, h:330, tags:['体験'],
    demo:'<style>.nx-html-css-nth{ list-style:none; margin:0; padding:0; display:grid; grid-template-columns:repeat(auto-fill, minmax(44px, 1fr)); gap:6px; } .nx-html-css-nth li{ height:44px; display:grid; place-items:center; border-radius:4px; background:var(--surface); box-shadow:inset 0 0 0 1px var(--border-strong); font:700 14px var(--mono); } .nx-html-css-nth li.on{ background:var(--accent); color:var(--accent-ink); box-shadow:none; }</style>' + W('<label class="nx-html-css-field">li:nth-child( … ) の中<input class="hc-in" value="3n+1" spellcheck="false" autocapitalize="off"></label><div class="hc-chips"></div><ol class="nx-html-css-nth">' + Array.from({ length:12 }, (_, i) => `<li>${i + 1}</li>`).join('') + '</ol>' + V),
    init:(el) => { const ip = $(el, 'input'), li = $$(el, 'li'); $(el, '.hc-chips').innerHTML = NTHS.map((x) => `<button type="button">${x}</button>`).join('');
      const run = () => { const v = ip.value.trim(); let hit = []; try{ hit = $$(el, `.nx-html-css-nth > li:nth-child(${v || 'x'})`); }catch(e){ li.forEach((x) => x.classList.remove('on')); return verdict($(el, '.v'), 'bad', '<b>式の書き方が正しくありません。</b>例：<code>odd</code>、<code>3n+1</code>、<code>4</code>'); }
        li.forEach((x) => x.classList.toggle('on', hit.includes(x))); const m = v.replace(/\s/g, '').match(/^([+-]?\d*)n([+-]\d+)?$/), a = m ? (m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : +m[1]) : 0, b = m && m[2] ? +m[2] : 0;
        verdict($(el, '.v'), hit.length ? 'ok' : 'warn', (hit.length ? `当たるのは <b>${hit.map((x) => x.textContent).join('・')}</b> 番目。` : '当たる物がありません。') + (m ? `<br>n に 0、1、2 を入れると、${[0, 1, 2].map((n) => `${a}×${n}${b < 0 ? '−' + -b : '＋' + b}＝${a * n + b}`).join('、')}` : '')); };
      ip.oninput = run; $$(el, '.hc-chips button').forEach((x) => { x.onclick = () => { ip.value = x.textContent; run(); }; }); run(); },
    desc:'<code>3n+1</code> は「3個おきに、1番目から」、<code>-n+3</code> は「はじめの3個」です。表のしま模様や、列のはしだけ余白を変える時に使います。数えるのは<b>同じ親の中の順番</b>で、ほかの種類の要素も1つに数えます。',
    prompt:'商品の一覧で、はじめの3個だけ「人気」の印を付け、表は1行おきにうすい地色を付けて。class を1つずつ書かず、:nth-child を使って。商品の数が変わっても正しいことを、2個・3個・10個で確かめて。',
    source:[M('Web/CSS/Reference/Selectors/:nth-child', ':nth-child()')], checked:ED },
  { name:'CSS の1行、ブラウザは分かる？', en:'CSS.supports()', wide:true, h:300, tags:['体験','よくあるミス'],
    demo:W('<label class="nx-html-css-field">CSS を1行<input class="hc-in" value="width: 100" spellcheck="false" autocapitalize="off"></label><div class="hc-chips"></div>' + V),
    init:(el) => { const ip = $(el, 'input'), run = () => verdict($(el, '.v'), ...lineCheck(ip.value)); $(el, '.hc-chips').innerHTML = LINES.map((x) => `<button type="button">${x}</button>`).join(''); ip.oninput = run; $$(el, '.hc-chips button').forEach((x) => { x.onclick = () => { ip.value = x.textContent; run(); }; }); run(); },
    desc:'CSS は、分からない1行を<b>エラーを出さずに飛ばします</b>。「書いたのに変わらない」の一番目の原因です。判定は、いま使っているブラウザに聞いています。開発者ツールでは、飛ばされた行に<b>取り消し線と注意の印</b>が付きます。',
    prompt:'この CSS で、ブラウザに無視されている行を探して。単位の付け忘れ、つづりのまちがい、全角の記号、セミコロンの抜けを順に調べて、行番号と直し方を表にして。見た目の好みは変えないで。\n【CSS】',
    source:[M('Web/CSS/Guides/Syntax/Error_handling', 'CSS のエラーの扱い'), M('Web/API/CSS/supports_static', 'CSS.supports()')], checked:ED },
  { name:'カスケードレイヤー（@layer）で勝ち負けを決める', en:'Cascade layers', wide:true, h:400, tags:['体験'],
    demo:W('<div class="sg"></div><iframe class="hc-frame" style="height:76px;min-height:76px;flex:none" sandbox="allow-same-origin" title="ボタンの色の見本"></iframe>' + V + '<pre class="hc-code cd"></pre>'),
    init:(el) => { const f = $(el, 'iframe'); $(el, '.sg').append(seg(LAY.map((x) => x[0]), (i) => { f.srcdoc = page('<button id="buy" class="btn">カートに入れる</button>', 'button{border:0;border-radius:4px;color:#fff;font:700 15px system-ui;min-height:44px;padding:8px 20px}' + LAY[i][2]); $(el, '.cd').textContent = LAY[i][1]; verdict($(el, '.v'), i === 1 || i === 3 ? 'ok' : 'warn', LAY[i][3]); }, 0).el); },
    desc:'CSS を<b>名前の付いた層</b>に分け、層の順番で強さを決める仕組みです。部品集の強いセレクタに、<code>!important</code> なしで勝てます。<code>!important</code> を付けた物どうしは、順番が逆になります。Baseline では広く使える機能です。',
    prompt:'外から入れた部品集の CSS に、自分の CSS が負けて色が変わらない。@layer で reset・parts・mine の順に分け、部品集は parts に入れて、!important を全部外して。変わる見た目があれば、直す前と後を一覧にして。',
    source:[M('Web/CSS/Reference/At-rules/@layer', '@layer'), B('cascade-layers', 'Cascade layers')], checked:ED },
  { name:'CSS の入れ子（ネスト）を、ほどいて見る', en:'CSS nesting', wide:true, h:400, tags:['体験'],
    demo:W('<div class="sg"></div><div class="hc-split"><div><span class="hc-lbl">入れ子で書く</span><pre class="hc-code a"></pre></div><div><span class="hc-lbl">同じ意味の、ふつうの書き方</span><pre class="hc-code b"></pre></div></div>' + V),
    init:(el) => { $(el, '.sg').append(seg(NEST.map((x) => x[0]), (i) => { $(el, '.a').textContent = NEST[i][1]; $(el, '.b').textContent = NEST[i][2]; verdict($(el, '.v'), '', NEST[i][3]); }, 0).el); },
    desc:'CSS のルールの中に、別のルールを書ける仕組みです。前は Sass などの道具が必要でしたが、今は<b>ブラウザだけで動きます</b>（Baseline で広く使える）。深くすると強さが分かりにくくなるので、<b>2段まで</b>を目安にします。',
    prompt:'この CSS を、部品ごとに入れ子（CSS nesting）でまとめ直して。深さは2段まで。:hover や .is-open には & を付けて。ブラウザの標準の書き方だけを使い、Sass の書き方（&__title のような名前のつなぎ）は使わないで。\n【CSS】',
    source:[M('Web/CSS/Guides/Nesting', 'CSS の入れ子'), B('nesting', 'Nesting')], checked:ED },
]);
NX.into('selector', '効く・効かないの仕組み', [
  { name:':is() と :where()', en:':is() / :where()', desc:'<code>:is(h1, h2, h3) a</code> のように、<b>「どれか」をまとめて</b>書けます。ちがいは強さだけです。<code>:is()</code> は中のいちばん強い物に合わせ、<code>:where()</code> は<b>いつも強さ 0</b> です。あとで上書きしてほしい最初の指定には :where() が向きます。', prompt:'リセット CSS の h1, h2, h3, ul, ol の指定を :where() でまとめて、あとから書く class 1つで必ず上書きできるようにして。:is() にした場合と、強さがどう変わるかも1行で説明して。\n【CSS】', code:':where(ul, ol) { padding: 0; }   /* 強さ 0 */\n.article ul { padding-left: 1.5em; }', source:[M('Web/CSS/Reference/Selectors/:where', ':where()'), B('where', ':where()')], checked:ED },
  { name:'@scope（この範囲だけに効かせる）', en:'@scope', desc:'<code>@scope (.card) { … }</code> の中の CSS は、<b>.card の中だけ</b>に効きます。<code>to (.content)</code> を足すと、そこから先を外せます。2026年3月に主なブラウザの最新版がそろった新しい仕組みで、まだ「広く使える」までは進んでいません。', prompt:'カードの見出しと画像の CSS を、@scope (.card) to (.card-body) で書いて、カードの本文の中には効かないようにして。@scope が使えない古いブラウザのために、.card > h2 のような今までの書き方も先に置いて。', tags:['新しめ'], source:[M('Web/CSS/Reference/At-rules/@scope', '@scope'), B('scope', '@scope')], checked:ED },
]);
NX.add('selector', { title:'覚えると、書く量が減るセレクタ', note:'class を足さずに選べる書き方です。', layout:'rows', items:[
  { name:'となりと、後ろの兄弟（+ と ~）', en:'Sibling combinators', desc:'<code>A + B</code> は A の<b>すぐ次の</b> B、<code>A ~ B</code> は A より<b>後ろにある全部の</b> B です。「見出しのすぐ次の段落だけ余白を減らす」「2つ目からの項目に線を引く」が、class なしで書けます。', prompt:'リストの項目と項目の間だけに線を入れて。最初の上と最後の下には入れないで。li + li を使って書いて。項目が1つだけの時に線が出ないことも確かめて。', code:'li + li { border-top: 1px solid #ddd; }\nh2 + p  { margin-top: 0; }', source:[M('Web/CSS/Reference/Selectors/Subsequent-sibling_combinator', '後ろの兄弟')], checked:ED },
  { name:':not()（〜ではない物）', en:':not()', desc:'かっこの中に<b>当たらない物</b>を選びます。「最後以外に余白」「無効でないボタンだけホバーで色を変える」のように使います。続けて並べすぎると読みにくくなるので、1つか2つまでにします。', prompt:'ボタンのホバーの色を、無効（disabled）のボタンには効かないようにして。button:not(:disabled):hover の形で書いて。指で使う端末でホバーの色が残らないように、@media (hover: hover) の中に入れて。', code:'.item:not(:last-child) { margin-bottom: 16px; }' },
  { name:':focus-within（中のどれかを選んでいる時）', en:':focus-within', desc:'要素の<b>中のどれかにフォーカスがある</b>間、親の見た目を変えられます。入力中のフォームの枠を目立たせる、メニューを開いたままにする、などに使います。Baseline では広く使える機能です。', prompt:'検索欄の外側の枠（.search）を、中の入力欄を選んでいる間だけ濃い枠線にして。:focus-within を使って。入力欄そのもののフォーカスの枠を消す場合は、外側の枠が同じくらい目立つようにして。', source:[M('Web/CSS/Reference/Selectors/:focus-within', ':focus-within'), B('focus-within', ':focus-within')], checked:ED },
  { name:'属性の一部で選ぶ（^= $= *=）', en:'Attribute selectors', desc:'<code>[href^="https"]</code> は<b>始まり</b>、<code>[href$=".pdf"]</code> は<b>終わり</b>、<code>[href*="shop"]</code> は<b>どこかに含む</b>、という選び方です。PDF や外のサイトへのリンクだけに印を付けられます。', prompt:'本文のリンクのうち、PDF には「（PDF）」、外のサイトには右上の小さな矢印を付けて。class は足さず、属性セレクタ（[href$=".pdf"] など）で書いて。印は読み上げの邪魔にならないようにして。', code:'a[href$=".pdf"]::after { content: "（PDF）"; }', source:[M('Web/CSS/Reference/Selectors/Attribute_selectors', '属性セレクタ')], checked:ED },
  { name:':checked で、選んだ物の見た目を変える', en:':checked', desc:'チェックボックスやラジオボタンが<b>選ばれている間</b>だけ当たります。となりの <code>+ label</code> や、親の <code>:has()</code> と組み合わせると、JavaScript なしで「選んだカードに枠」が作れます。元の入力欄は消さずに残します。', prompt:'配送方法を選ぶ3枚のカードを作って。中身は本物のラジオボタンにし、選んだカードだけ太い枠とチェックの印を付けて（label:has(:checked)）。矢印キーで選べること、選んだ事が色だけでなく印でも分かることを確かめて。', code:'label:has(:checked) {\n  outline: 2px solid currentColor;\n}', source:[B('has', ':has()')], checked:ED },
  { name:'::marker（リストの印の色と文字）', en:'::marker', desc:'箇条書きの「・」や番号だけを選びます。変えられるのは<b>色・書体・中身の文字</b>など一部で、余白や位置は変えられません。印を絵にしたい時は <code>list-style-type: "→ "</code> でも足ります。', prompt:'手順の番号付きリスト（ol）で、番号だけを太字の青にして。::marker を使い、ol は本物の番号付きリストのまま残して。番号と文の間隔は li の padding-left で調整して。', code:'li::marker { color: #1971c2; font-weight: 700; }', source:[M('Web/CSS/Reference/Selectors/::marker', '::marker')], checked:ED },
  { name:'::placeholder と ::selection', en:'::placeholder / ::selection', desc:'<code>::placeholder</code> は入力欄の<b>うすい見本の文字</b>、<code>::selection</code> は<b>なぞって選んだ所</b>の色です。見本の文字はうすくしすぎると読めないので、背景との差（4.5:1 以上）を保ちます。', prompt:'入力欄の見本の文字が、うすくて読めない。::placeholder の色を、背景とのコントラスト比が4.5:1以上になるように直して。暗い表示でも同じように確かめて。大事な説明は、見本の文字ではなく欄の上に書いて。', source:[M('Web/CSS/Reference/Selectors/::placeholder', '::placeholder')], checked:ED },
] });

/* ================= ボックスモデル ================= */
const HIDE = [['見えている', '', ['ある', '押せる', '読まれる'], ''], ['display: none', 'display:none', ['なくなる', '押せない', '読まれない'], '場所ごと消え、右の箱が詰めてきました。ふだんの「消す」はこれです。'], ['visibility: hidden', 'visibility:hidden', ['残る', '押せない', '読まれない'], '場所を空けたまま消えます。出し入れで、まわりを動かしたくない時に。'], ['opacity: 0', 'opacity:0', ['残る', '<b>押せる</b>', '<b>読まれる</b>'], '<b>見えないだけで、そこにあります。</b>まん中を押すと、回数が増えます。じわっと消した後の「見えないボタン」に注意します。']];
const FITS = [['auto', '親の幅いっぱいに広がります（block の初期値）。'], ['max-content', '<b>1回も折り返さない幅</b>。親がせまいと、はみ出します。'], ['min-content', '<b>いちばん細く折り返した幅</b>。日本語はどこでも折れるので、1文字の幅になります。'], ['fit-content', '<b>中身に合わせ、親より大きくはならない幅</b>。小さな札やボタンに向きます。']];
NX.into('box', '触って理解する', [
  { name:'4つの消し方をくらべる', en:'display / visibility / opacity / hidden', wide:true, h:330, tags:['体験','よくあるミス'],
    demo:W('<div class="sg"></div><div class="nx-html-css-area" style="display:flex;gap:8px"><div class="nx-html-css-p sub">左</div><button type="button" class="nx-html-css-p m" style="border:0;min-height:44px;cursor:pointer">まん中を押す</button><div class="nx-html-css-p sub">右</div></div><div class="nx-html-css-list kt-tblwrap"></div>' + V),
    init:(el) => { const m = $(el, '.m'); let n = 0, k = 0; const run = () => { m.style.cssText = 'border:0;min-height:44px;cursor:pointer;' + HIDE[k][1]; const [a, b, c] = HIDE[k][2]; $(el, '.nx-html-css-list').innerHTML = KIT.tbl(['場所', '押す', '読み上げ', '回数'], []).replace('</table>', `<tr><td>${a}</td><td>${b}</td><td>${c}</td><td class="num">${n}</td></tr></table>`); verdict($(el, '.v'), k === 3 ? 'bad' : '', HIDE[k][3] || '上のボタンで、まん中の箱の消し方を選びます。'); };
      m.onclick = () => { n++; run(); }; $(el, '.sg').append(seg(HIDE.map((x) => x[0]), (i) => { k = i; run(); }, 0).el); },
    desc:'どれも画面からは消えますが、<b>場所が残るか・押せるか・読み上げられるか</b>がちがいます。「何も無い所を押したら反応した」「消したのに、すき間が残る」は、消し方の選びまちがいです。',
    prompt:'メニューを閉じた後も、見えないメニューが下のボタンを押すのをじゃましている。opacity だけで消している所を探して、閉じ終わったら visibility: hidden（または hidden 属性）も付くように直して。開く時のじわっと出る動きは残して。\n【CSS】\n【JavaScript】',
    source:[M('Web/CSS/Reference/Properties/visibility', 'visibility'), M('Web/CSS/Reference/Properties/display', 'display')], checked:ED },
  { name:'中身で決まる幅（max-content・fit-content）', en:'Intrinsic sizing', wide:true, h:400, tags:['体験'],
    demo:W('<div class="sg"></div><div class="hc-ctl sl"></div><div class="nx-html-css-area" style="max-width:420px"><div class="o" style="border:1px dashed var(--muted);padding:6px"><div class="nx-html-css-p t" style="box-sizing:border-box">送料は無料です</div></div></div>' + V + '<pre class="hc-code cd"></pre>'),
    init:(el) => { const o = $(el, '.o'), t = $(el, '.t'); let k = 3, w = 60; const run = () => { o.style.width = w + '%'; t.style.width = FITS[k][0]; const over = t.offsetWidth > o.clientWidth - 12; verdict($(el, '.v'), over ? 'bad' : '', `いまの幅は <b>${t.offsetWidth}px</b>。${FITS[k][1]}${over ? ' <b>いま、親からはみ出しています。</b>' : ''}`); $(el, '.cd').innerHTML = `.tag { width: <b>${FITS[k][0]}</b>; }`; };
      sliders($(el, '.sl'), [['w', '親の幅', 15, 100, 5, 60, '%']], (s) => { w = s.w; run(); }); $(el, '.sg').append(seg(FITS.map((x) => x[0]), (i) => { k = i; run(); }, 3).el); },
    desc:'数字ではなく<b>「中身に合わせて」</b>と幅を指定する言葉です。背景色の付いた札が横いっぱいに広がってしまう時は、<code>width: fit-content;</code> の1行で中身の大きさになります。Baseline では3つとも広く使えます。',
    prompt:'見出しの上の小さな札（「新作」など）が、背景色ごと横いっぱいに広がってしまう。width: fit-content で文字の幅に合わせて。文字が長くなった時は、画面からはみ出さずに折り返すようにして。',
    source:[M('Web/CSS/Reference/Values/fit-content', 'fit-content'), B('fit-content', 'fit-content'), B('min-max-content', 'min-content と max-content')], checked:ED },
]);
NX.into('box', '箱と大きさの言葉', [
  { name:'画像の下にできる、すき間', en:'Inline image gap', desc:'画像は文字と同じ並び（inline）なので、<b>文字の下の部分の高さ</b>だけ、下に数pxのすき間ができます。<code>img { display: block; }</code> で消えます。枠や背景色を付けた時に気づくことが多いミスです。', prompt:'カードの写真の下に、数pxの覚えのないすき間がある。img に display: block を付けて消して。文の途中に置いた小さなアイコンまで改行されないように、カードの写真だけに当てて。', tags:['よくあるミス'], code:'.card img { display: block; }', source:[M('Web/HTML/Reference/Elements/img', 'img')], checked:ED },
  { name:'height: 100% が効かない', en:'Percentage height', desc:'割合の高さは<b>親の高さが決まっている時だけ</b>効きます。親が中身まかせ（auto）だと、計算の元が無いので無視されます。画面いっぱいなら <code>min-height: 100dvh</code>、となりと高さをそろえるなら親を flex か grid にします。', prompt:'左の色の付いた列が、右の長い本文と同じ高さにならない。height: 100% をやめて、親を grid にして高さをそろえて。画面より短いページでは、min-height: 100dvh で下まで届くようにして。\n【HTML】\n【CSS】', tags:['よくあるミス'], source:[M('Web/CSS/Reference/Properties/height', 'height')], checked:ED },
  { name:'outline と border のちがい', en:'outline vs border', desc:'<code>border</code> は箱の一部なので、付けると大きさが変わり、まわりが動きます。<code>outline</code> は<b>場所を取らない、外側の線</b>です。選んだ時だけ枠を付けるなら outline が向きます。キーボードで選んだ印でもあるので、消しません。', prompt:'カードを選ぶと枠線の分だけ、となりが動いてしまう。選んだ時の枠を border から outline（2px、outline-offset: 2px）に変えて。キーボードで選んだ時の枠と、見分けがつくようにして。', source:[M('Web/CSS/Reference/Properties/outline', 'outline')], checked:ED },
  { name:'scrollbar-gutter（スクロールバーの場所を空けておく）', en:'scrollbar-gutter', desc:'中身が増えてスクロールバーが出た時に、<b>画面が横にガタッと動く</b>のを防ぎます。<code>scrollbar-gutter: stable;</code> で、いつも場所を空けておきます。主なブラウザの最新版で使えます（2024年12月にそろいました）。', prompt:'モーダルを開いた時に、後ろの画面が横に少し動く。スクロールバーが消えるのが原因か確かめて、そうなら html に scrollbar-gutter: stable を付けて。スクロールバーが重なって出る環境では、変わらないことも確かめて。', source:[M('Web/CSS/Reference/Properties/scrollbar-gutter', 'scrollbar-gutter'), B('scrollbar-gutter', 'scrollbar-gutter')], checked:ED },
]);

/* ================= Flexbox ================= */
const LONG = 'kaigi-no-shiryou-2026-12-29-saishuu-no-saishuu-ban-hontou-ni-kore-de-owari.pdf';
const MW = [['そのまま', '', '子は、<b>中のいちばん長い言葉より細くなれません</b>（min-width の初期値が auto のため）。'], ['min-width: 0', 'min-width:0;', '箱は縮みました。でも、文字が箱から出て、ボタンに重なっています。'], ['＋ 省略記号', 'min-width:0;overflow:hidden;text-overflow:ellipsis;', '箱が縮み、入らない分は「…」になりました。全部の名前は、別の所で見られるようにします。'], ['＋ 折り返す', 'min-width:0;white-space:normal;overflow-wrap:anywhere;', '箱が縮み、長い言葉も途中で折り返します。全部を読ませたい時はこちらです。']];
NX.into('flex', '触って理解する', [
  { name:'長い文字で、横にはみ出す（min-width: 0）', en:'Flex item overflow', wide:true, h:380, tags:['体験','よくあるミス'],
    demo:W('<div class="sg"></div><div class="nx-html-css-area a" style="max-width:380px"><div class="r" style="display:flex;gap:8px;align-items:center"><div class="nx-html-css-p sub" style="flex:none">PDF</div><div class="t" style="flex:1"></div><div class="nx-html-css-p" style="flex:none">開く</div></div></div>' + V + '<pre class="hc-code cd"></pre>'),
    init:(el) => { const t = $(el, '.t'), a = $(el, '.a'); t.textContent = LONG;
      $(el, '.sg').append(seg(MW.map((x) => x[0]), (i) => { t.style.cssText = 'flex:1;white-space:nowrap;' + MW[i][1]; const over = a.scrollWidth - a.clientWidth; verdict($(el, '.v'), i > 1 ? 'ok' : 'bad', (over > 0 ? `<b>${over}px はみ出しています。</b>` : '') + MW[i][2]); $(el, '.cd').textContent = `.name {\n  flex: 1;\n${MW[i][1].split(';').filter(Boolean).map((x) => '  ' + x.replace(':', ': ') + ';\n').join('')}}`; }, 0).el); },
    desc:'ファイル名・URL・メールアドレスのような<b>切れ目の無い文字</b>が入ると、flex の列が画面からはみ出します。縮んでほしい子に <code>min-width: 0;</code> を付けるのが直し方です。見本のデータが短いと気づけないので、長い文字で試します。',
    prompt:'ファイル一覧の行で、名前が長いと「開く」ボタンが画面の外に出る。名前の要素に min-width: 0 と省略記号を付けて。80文字の英数字、日本語の長い名前、短い名前の3つで、幅320pxでもボタンが見えることを確かめて。\n【HTML】\n【CSS】',
    source:[M('Web/CSS/Reference/Properties/min-width', 'min-width')], checked:ED },
  { name:'flex の3つの数字（伸びる・縮む・元の幅）', en:'flex: grow shrink basis', wide:true, h:420, tags:['体験'],
    demo:W('<div class="hc-ctl sl"></div><div class="nx-html-css-area" style="max-width:520px"><div class="r" style="display:flex;gap:6px;border:1px dashed var(--muted);padding:6px"><div class="nx-html-css-p" style="min-width:0;overflow:hidden"></div><div class="nx-html-css-p sub" style="flex:1 1 80px;min-width:0;overflow:hidden"></div><div class="nx-html-css-p sub" style="flex:1 1 80px;min-width:0;overflow:hidden"></div></div></div>' + V + '<pre class="hc-code cd"></pre>'),
    init:(el) => { const r = $(el, '.r'), [x, y, z] = [...r.children];
      sliders($(el, '.sl'), [['g', '伸びる', 0, 4, 1, 2, ''], ['s', '縮む', 0, 4, 1, 1, ''], ['b', '元の幅', 20, 200, 10, 80, 'px'], ['w', '親の幅', 30, 100, 5, 100, '%']], (s) => { r.style.width = s.w + '%'; x.style.flex = `${s.g} ${s.s} ${s.b}px`; [x, y, z].forEach((d) => { d.textContent = d.offsetWidth; }); const room = r.clientWidth - 24 - (s.b + 160), a = x.offsetWidth;
        verdict($(el, '.v'), '', room > 0 ? `元の幅を並べても <b>${Math.round(room)}px 余る</b>ので、「伸びる」の割合（${s.g}：1：1）で分けます。左は ${a}px です。` : `<b>${Math.round(-room)}px 足りない</b>ので、「縮む」の割合と元の幅で、分けて減らします。左は ${a}px です。${s.s ? '' : '縮むを 0 にした左だけは、元の幅のままです。'}`);
        $(el, '.cd').innerHTML = `.left { flex: <b>${s.g} ${s.s} ${s.b}px</b>; }\n.others { flex: 1 1 80px; }`; }); },
    desc:'<code>flex: 1 1 80px</code> は、<b>余ったら伸びる割合・足りない時に縮む割合・元の幅</b>の順です。<code>flex: 1</code> は <code>1 1 0%</code> の略で、元の幅を0と考えて等分します。<code>flex: none</code> は、伸びも縮みもしません。',
    prompt:'3つの列を、左は200pxで固定、まん中は余りを全部、右は中身に合わせて縮まない形にして。それぞれの flex の値を3つの数字で書き、画面を320pxまで細くした時にどれが縮むかも説明して。',
    source:[M('Web/CSS/Reference/Properties/flex', 'flex')], checked:ED },
]);
NX.into('flex', 'よく使う Flexbox の型', [
  { name:'縮ませない（flex-shrink: 0）', en:'flex-shrink: 0', desc:'アイコンや丸い写真が、長い文のとなりで<b>細くつぶれる</b>のは、flex の子が縮んでいるからです。つぶれて困る方に <code>flex-shrink: 0;</code>（または <code>flex: none;</code>）を付けます。', prompt:'一覧の丸い写真が、名前の長い行だけ、たてに細長くつぶれる。写真に flex: none と、幅・高さ・object-fit: cover を付けて直して。名前の方が縮んで折り返すようにして。', tags:['よくあるミス'], source:[M('Web/CSS/Reference/Properties/flex', 'flex')], checked:ED },
  { name:'1つだけ、そろえ方を変える（align-self）', en:'align-self', desc:'親の <code>align-items</code> を、<b>その子だけ上書き</b>します。横に並べた中でボタンだけ下にそろえる、縦に並べた中でボタンだけ左に寄せて伸ばさない、という時に使います。', prompt:'縦に並べた flex のカードで、ボタンだけ横いっぱいに伸びてしまう。ボタンに align-self: flex-start を付けて、文字に合った幅で左に寄せて。スマホの幅では、横いっぱいに戻して。', source:[M('Web/CSS/Reference/Properties/align-self', 'align-self')], checked:ED },
  { name:'見た目の順番だけ変える（order）', en:'order', desc:'<code>order</code> で並び順を変えられますが、変わるのは<b>見た目だけ</b>です。Tab キーの順番と読み上げは、HTML の順のままです。読む順番に意味がある時は、HTML の方を並べかえます。', prompt:'スマホの幅だけ、写真を文の上に出したい。order で見た目を変える方法と、HTML の順番を変える方法を、Tab キーと読み上げの順で比べて。ずれが出ない方で書いて。\n【HTML】', tags:['注意'], source:[M('Web/CSS/Reference/Properties/order', 'order')], checked:ED },
]);

/* ================= Grid ================= */
const FR = [['1fr 1fr 1fr', '', '<b>左の列だけ広くなりました。</b><code>1fr</code> は「最低でも、中身の幅」という意味なので、長い言葉があると等分になりません。'], ['minmax(0, 1fr)', 'x', '列は<b>同じ幅</b>になりました。でも、長い言葉がとなりに重なっています。'], ['＋ 折り返し', 'y', '列は同じ幅で、長い言葉も中で折り返しました。']];
NX.into('grid', '触って理解する', [
  { name:'格子の線の番号で、置く場所を決める', en:'Grid line numbers', wide:true, h:470, tags:['体験'],
    demo:'<style>.nx-html-css-g{ display:grid; grid-template-columns:18px repeat(4, minmax(0, 1fr)); grid-template-rows:18px repeat(3, 44px); position:relative; } .nx-html-css-g > i{ font:700 12px/18px var(--mono); color:var(--muted); font-style:normal; } .nx-html-css-g > i.c{ transform:translateX(-4px); } .nx-html-css-g > i.r{ transform:translateY(-9px); } .nx-html-css-g > .k{ box-shadow:0 0 0 .5px var(--border-strong); background:var(--surface-2); } .nx-html-css-g > .it{ margin:4px; display:grid; place-items:center; z-index:1; border-radius:4px; background:var(--accent); color:var(--accent-ink); font-weight:700; }</style>' + W('<div class="hc-ctl sl"></div><div class="nx-html-css-area" style="padding:10px 14px 14px 8px"><div class="nx-html-css-g"></div></div><pre class="hc-code cd" aria-live="polite"></pre>'),
    init:(el) => { const g = $(el, '.nx-html-css-g'); let h = ''; for (let c = 1; c <= 5; c++) h += `<i class="c" style="grid-area:1/${c + 1 > 5 ? 5 : c + 1};${c === 5 ? 'justify-self:end;transform:translateX(4px)' : ''}">${c}</i>`; for (let r = 1; r <= 4; r++) h += `<i class="r" style="grid-area:${r + 1 > 4 ? 4 : r + 1}/1;${r === 4 ? 'align-self:end;transform:translateY(9px)' : ''}">${r}</i>`; for (let r = 2; r <= 4; r++) for (let c = 2; c <= 5; c++) h += `<span class="k" style="grid-area:${r}/${c}"></span>`; g.innerHTML = h + '<div class="it">箱</div>'; const it = $(g, '.it');
      sliders($(el, '.sl'), [['a', '横の始まり', 1, 4, 1, 2, ''], ['b', '横の終わり', 2, 5, 1, 5, ''], ['c', '縦の始まり', 1, 3, 1, 1, ''], ['d', '縦の終わり', 2, 4, 1, 3, '']], (s) => { const [a, b] = s.a < s.b ? [s.a, s.b] : s.a > s.b ? [s.b, s.a] : [s.a, s.a + 1], [c, d] = s.c < s.d ? [s.c, s.d] : s.c > s.d ? [s.d, s.c] : [s.c, s.c + 1]; it.style.gridColumn = `${a + 1} / ${b + 1}`; it.style.gridRow = `${c + 1} / ${d + 1}`;
        $(el, '.cd').innerHTML = `.box {\n  grid-column: <b>${s.a} / ${s.b}</b>;   /* 横：${b - a}列分${s.a === 1 && s.b === 5 ? '。1 / -1 でも同じ' : ''} */\n  grid-row: <b>${s.c} / ${s.d}</b>;      /* 縦：${d - c}行分 */\n}`; }); },
    desc:'番号が付いているのは、マスではなく<b>線</b>です。4列なら線は5本あり、<code>2 / 5</code> は2本目の線から5本目の線まで、つまり3列分です。後ろからは <code>-1</code> と数えるので、<code>1 / -1</code> で<b>はしからはしまで</b>になります。',
    prompt:'4列の Grid で、大きな写真を左の2列×2行に置き、右の2列に小さな写真を4枚並べて。見出しは grid-column: 1 / -1 で横いっぱいに。どの線からどの線までかをコメントに書いて。スマホでは2列に組み直して。',
    source:[M('Web/CSS/Reference/Properties/grid-column', 'grid-column')], checked:ED },
  { name:'1fr なのに、列の幅がそろわない', en:'1fr vs minmax(0, 1fr)', wide:true, h:360, tags:['体験','よくあるミス'],
    demo:W('<div class="sg"></div><div class="nx-html-css-area a" style="max-width:420px"><div class="g" style="display:grid;gap:6px"><div class="nx-html-css-p">nagai-namae-no-file-2026-12-29-saishuu-ban-kakunin-zumi.pdf</div><div class="nx-html-css-p sub">短い</div><div class="nx-html-css-p sub">短い</div></div></div>' + V + '<pre class="hc-code cd"></pre>'),
    init:(el) => { const g = $(el, '.g'), a = $(el, '.a'); $(el, '.sg').append(seg(FR.map((x) => x[0]), (i) => { const c = i ? 'repeat(3, minmax(0, 1fr))' : 'repeat(3, 1fr)'; g.style.gridTemplateColumns = c; g.children[0].style.overflowWrap = i === 2 ? 'anywhere' : 'normal'; const w = [...g.children].map((x) => x.offsetWidth), over = a.scrollWidth - a.clientWidth;
        verdict($(el, '.v'), i === 2 ? 'ok' : 'bad', `列の幅は <b>${w.join('px・')}px</b>。${FR[i][2]}${i === 0 && over > 0 ? ` 右へ ${over}px はみ出しています。` : ''}`); $(el, '.cd').textContent = `grid-template-columns: ${c};${i === 2 ? '\n/* 中の子に */ overflow-wrap: anywhere;' : ''}`; }, 0).el); },
    desc:'<code>1fr</code> は <code>minmax(auto, 1fr)</code> の略で、<b>中身より細くはなりません</b>。どんな中身でも等分にしたい時は <code>minmax(0, 1fr)</code> と書きます。画像・表・長い URL が入る一覧で起きやすい崩れです。',
    prompt:'3列のカード一覧で、長い URL の入ったカードの列だけ広くなる。grid-template-columns を repeat(3, minmax(0, 1fr)) にして、長い文字は overflow-wrap: anywhere で折り返して。画像も列の幅を超えないようにして。\n【CSS】',
    source:[M('Web/CSS/Reference/Values/minmax', 'minmax()')], checked:ED },
]);
NX.into('grid', 'Grid の言葉と型', [
  { name:'同じマスに重ねる', en:'Stack in one cell', desc:'子を<b>全部同じマス</b>（<code>grid-area: 1 / 1</code>）に置くと重なります。position: absolute とちがい、<b>いちばん大きい子に合わせて箱が伸びる</b>ので、写真の上の文字が増えてもはみ出しません。', prompt:'写真の上に題と短い説明を重ねたカードを作って。position: absolute ではなく、Grid の同じマス（grid-area: 1 / 1）に重ねて。文が長くなったらカードが伸びるようにし、文字の後ろに暗いぼかしを敷いて読めるようにして。', code:'.card { display: grid; }\n.card > * { grid-area: 1 / 1; }\n.card .text { align-self: end; }', source:[M('Web/CSS/Reference/Properties/grid-column', 'grid-column')], checked:ED },
  { name:'place-items（縦横のそろえを1行で）', en:'place-items', desc:'<code>align-items</code> と <code>justify-items</code> をまとめて書く形です。<code>display: grid; place-items: center;</code> の<b>2行で、まん中に置けます</b>。子が1つだけの箱（アイコンの丸など）に向きます。', prompt:'44pxの丸いボタンの中で、アイコンを上下左右のまん中に置いて。display: grid と place-items: center で書いて。行の高さの影響で上下にずれないことを、拡大して確かめて。', code:'.icon-btn {\n  display: grid;\n  place-items: center;\n  width: 44px; height: 44px;\n}', source:[M('Web/CSS/Reference/Properties/place-items', 'place-items')], checked:ED },
  { name:'自動でできる行の高さ（grid-auto-rows）', en:'grid-auto-rows', desc:'子の数が分からない一覧では、行はブラウザが<b>自動で作ります</b>。その高さを決めるのが <code>grid-auto-rows</code> です。<code>minmax(120px, auto)</code> なら「最低120px、中身が多ければ伸びる」になります。', prompt:'数が変わる写真の一覧で、行の高さを最低160pxにそろえて、説明が長い行だけ伸びるようにして。grid-auto-rows: minmax(160px, auto) を使って。写真は object-fit: cover で切り抜いて。', source:[M('Web/CSS/Reference/Properties/grid-auto-rows', 'grid-auto-rows')], checked:ED },
  { name:'空いたマスを後ろの子で埋める（dense）', en:'grid-auto-flow: dense', desc:'大小のマスを混ぜると、<b>途中に空きマス</b>ができることがあります。<code>grid-auto-flow: dense;</code> は、後ろの小さい子を前の空きに入れます。HTML の順番と見た目がずれるので、順番に意味のある一覧では使いません。', prompt:'大きい写真（2×2マス）と小さい写真を混ぜた作品集で、途中の空きマスを埋めて。grid-auto-flow: dense を使って。Tab キーの順番が見た目と大きくずれないかを確かめ、ずれるなら大きい写真の置き場所を決め打ちにして。', tags:['注意'], source:[M('Web/CSS/Reference/Properties/grid-auto-flow', 'grid-auto-flow')], checked:ED },
]);

/* ================= 位置と重なり ================= */
const ZX = [['何も付けない', '', 'メニュー（9999）と帯 B（2）が<b>同じグループ</b>で比べられ、メニューが手前に出ました。'], ['opacity: 0.99', 'opacity:.99;', '<b>メニューが帯の後ろに隠れました。</b>カードAが1つのグループになり、9999 は「カードAの中での順番」になったためです。'], ['transform', 'transform:translate(0);', '<b>こちらも隠れます。</b>動きのために付けた transform で、急に起きることがあります。'], ['直す：A を上げる', 'opacity:.99;z-index:3;', 'グループの代表である<b>カードAの方を、帯より手前（3）</b>にすると直ります。中の数字は大きくしなくて済みます。']];
NX.into('position', '触って理解する', [
  { name:'z-index: 9999 なのに、後ろに隠れる', en:'Stacking context trap', wide:true, h:430, tags:['体験','よくあるミス'],
    demo:W('<div class="sg"></div><div class="nx-html-css-area" style="height:178px;overflow:hidden"><div class="nx-html-css-p sub a" style="position:relative;width:78%;height:60px">カードA<div class="nx-html-css-p" style="position:absolute;z-index:9999;left:12px;top:36px;width:76%;height:92px;box-shadow:0 0 0 2px var(--surface)">メニュー<br>z-index: 9999</div></div><div class="nx-html-css-p" style="position:relative;z-index:2;margin:20px 0 0 26%;height:52px;text-align:right;background:var(--stage-ink);color:var(--stage)">帯 B　z-index: 2</div></div>' + V + '<pre class="hc-code cd"></pre>'),
    init:(el) => { const a = $(el, '.a'); $(el, '.sg').append(seg(ZX.map((x) => x[0]), (i) => { a.style.cssText = 'position:relative;width:78%;height:60px;' + ZX[i][1]; verdict($(el, '.v'), i % 3 ? 'bad' : 'ok', ZX[i][2]); $(el, '.cd').textContent = `.card-a {\n  position: relative;\n${ZX[i][1].split(';').filter(Boolean).map((x) => '  ' + x.replace(':', ': ') + ';\n').join('')}}\n.card-a .menu { z-index: 9999; }\n.bar-b { z-index: 2; }`; }, 0).el); },
    desc:'z-index の数字は、<b>同じグループ（重ね合わせコンテキスト）の中だけ</b>で比べられます。<code>opacity</code>（1未満）・<code>transform</code>・<code>filter</code>・<code>will-change</code> などを親に付けると、そこで新しいグループができます。数字を大きくする前に、親を調べます。',
    prompt:'メニューに z-index: 9999 を付けても、下の帯に隠れる。メニューの親を順にたどって、重ね合わせコンテキストを作っている指定（opacity・transform・filter・isolation など）を探して。数字を増やさず、グループの代表の z-index で直して。\n【HTML】\n【CSS】',
    source:[M('Web/CSS/Guides/Positioned_layout/Stacking_context', '重ね合わせコンテキスト')], checked:ED },
  { name:'枠で切れるメニューと、切れないメニュー', en:'overflow: hidden vs popover', wide:true, h:330, tags:['体験'],
    demo:'<style>.nx-html-css-pop{ width:min(280px, calc(100vw - 40px)); border:1px solid var(--border-strong); border-radius:4px; padding:16px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.7; } .nx-html-css-pop::backdrop{ background:rgb(0 0 0 / .35); }</style>' + W('<div class="nx-html-css-area" style="overflow:hidden;height:112px"><div style="margin-bottom:8px">この枠は overflow: hidden</div><div class="kt-row"><button type="button" class="kt-btn x" aria-expanded="false">position: absolute</button><button type="button" class="kt-btn pri y">popover</button></div><div class="nx-html-css-p m" style="position:absolute;left:12px;top:92px;width:200px" hidden>新しい順<br>安い順<br>人気の順</div></div>' + V),
    init:(el) => { const m = $(el, '.m'), x = $(el, '.x'), y = $(el, '.y'), p = document.createElement('div'); p.id = 'nx-html-css-pop' + (++uid); p.className = 'nx-html-css-pop'; p.innerHTML = '<b>並べかえ</b><br>新しい順・安い順・人気の順<br><button type="button" class="kt-btn" style="min-height:44px;margin-top:10px">閉じる</button>'; const say = (c, t) => verdict($(el, '.v'), c, t);
      say('', '2つのボタンを押して、出方をくらべます。'); x.onclick = () => { m.hidden = !m.hidden; x.setAttribute('aria-expanded', !m.hidden); say(m.hidden ? '' : 'bad', m.hidden ? '閉じました。' : '<b>メニューが枠の下で切れています。</b>3つあるはずの並べかえが、読めません。'); };
      if (!('popover' in HTMLElement.prototype)){ y.disabled = true; say('warn', 'このブラウザは popover に対応していません。左だけ試せます。'); return; }
      p.setAttribute('popover', 'auto'); el.append(p); y.setAttribute('popovertarget', p.id); $(p, 'button').setAttribute('popovertarget', p.id); $(p, 'button').setAttribute('popovertargetaction', 'hide');
      const f = (e) => say(e.newState === 'open' ? 'ok' : '', e.newState === 'open' ? '<b>枠の外に、全部出ました。</b>外側を押すか、Esc キーでも閉じます。' : '閉じました。フォーカスは、押したボタンに戻ります。'); p.addEventListener('toggle', f);
      return () => { try{ if (p.matches(':popover-open')) p.hidePopover(); }catch(e){} p.remove(); }; },
    desc:'<code>popover</code> 属性を付けた要素は、ページの<b>いちばん手前の特別な層（トップレイヤー）</b>に出ます。親の <code>overflow: hidden</code> や z-index に負けません。外を押す・Esc で閉じる動きも付いてきて、JavaScript が要りません。',
    prompt:'カードの中の「…」メニューが、カードの角丸（overflow: hidden）で切れてしまう。popover 属性と popovertarget で作り直して、トップレイヤーに出して。ボタンのすぐ下に出し、外を押すか Esc で閉じて、フォーカスがボタンに戻るようにして。',
    code:'<button popovertarget="sort">並べかえ</button>\n<div id="sort" popover>\n  <button>新しい順</button>\n  <button>安い順</button>\n</div>', codeLabel:'HTML だけで動く',
    source:[M('Web/API/Popover_API', 'Popover API'), B('popover', 'Popover')], checked:ED },
  { name:'dialog の2つの開き方（show と showModal）', en:'dialog.showModal()', wide:true, h:330, tags:['体験'],
    demo:'<style>.nx-html-css-dl{ width:min(320px, calc(100vw - 40px)); border:1px solid var(--border-strong); border-radius:4px; padding:16px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.7; } .nx-html-css-dl:not(:modal){ position:static; margin:0; } .nx-html-css-dl::backdrop{ background:rgb(0 0 0 / .5); }</style>' + W('<div class="kt-row"><button type="button" class="kt-btn a">show()</button><button type="button" class="kt-btn pri b">showModal()</button><button type="button" class="kt-btn c">後ろのボタン（0回）</button></div><dialog class="nx-html-css-dl" aria-label="下書きを消すかの確認"><form method="dialog"><b>下書きを消しますか？</b><br>元に戻せません。<div class="kt-row" style="margin-top:12px"><button class="kt-btn" value="やめる">やめる</button><button class="kt-btn bad" value="消す">消す</button></div></form></dialog>' + V),
    init:(el) => { const d = $(el, 'dialog'), c = $(el, '.c'); let n = 0; const say = (k, t) => verdict($(el, '.v'), k, t); say('', '開き方を選んで、後ろのボタンが押せるかを試します。'); c.onclick = () => { c.textContent = `後ろのボタン（${++n}回）`; };
      $(el, '.a').onclick = () => { if (d.open) return; d.returnValue = ''; d.show(); say('warn', '<b>show()</b>：ページの中に出ました。後ろのボタンも、まだ押せます。'); };
      $(el, '.b').onclick = () => { if (d.open) d.close(); d.returnValue = ''; d.showModal(); say('ok', '<b>showModal()</b>：いちばん手前に出て、後ろは押せなくなりました。Esc でも閉じます。'); };
      d.onclose = () => say('', d.returnValue ? `「<b>${esc(d.returnValue)}</b>」で閉じました。押したボタンの value が、returnValue に入ります。` : '何も選ばずに閉じました。');
      return () => { d.onclose = null; if (d.open) d.close(); }; },
    desc:'答えてもらうまで先に進ませたくない時は <code>showModal()</code> です。<b>後ろを押せなくする・いちばん手前に出す・Esc で閉じる</b>を、ブラウザがしてくれます。<code>&lt;form method="dialog"&gt;</code> の中のボタンは、JavaScript なしで閉じられます。',
    prompt:'「下書きを消す」の確認画面を dialog と showModal() で作って。form method="dialog" で閉じ、returnValue が「消す」の時だけ消して。はじめのフォーカスは「やめる」に置き、閉じたら元のボタンへ戻るかを確かめて。',
    source:[M('Web/API/HTMLDialogElement/showModal', 'showModal()'), M('Web/HTML/Reference/Elements/dialog', 'dialog'), B('dialog', 'dialog')], checked:ED },
]);
NX.into('position', '位置と重なりの言葉', [
  { name:'トップレイヤー（いちばん手前の層）', en:'Top layer', desc:'<code>showModal()</code> で開いた dialog、<code>popover</code>、全画面表示は、ページ全体より手前の<b>特別な層</b>に出ます。z-index をいくつにしても、ふつうの要素はこの層より前に出られません。あとから開いた物が、手前になります。', prompt:'dialog を開いている間に出したお知らせ（トースト）が、dialog の後ろに隠れる。お知らせも popover="manual" にしてトップレイヤーに出して。3秒で消えても読み落とさないように、role="status" を付けて。', source:[M('Glossary/Top_layer', 'Top layer')], checked:ED },
  { name:'isolation: isolate（重なりを、部品の中に閉じこめる）', en:'isolation: isolate', desc:'部品の親に付けると、<b>わざと新しいグループ</b>を作ります。中で z-index を使っても、外の部品と競争しなくなります。見た目は何も変わらないので、opacity や transform で代わりをするより安全です。', prompt:'カードの中で z-index: 1 や 2 を使っていて、固定ヘッダーと重なりの順がぶつかる。カードの一番外側に isolation: isolate を付けて、中の z-index が外に影響しないようにして。ヘッダーの z-index は 10 以下に下げて。', code:'.card { isolation: isolate; }\n.card .label { z-index: 1; }', source:[M('Web/CSS/Reference/Properties/isolation', 'isolation')], checked:ED },
  { name:'ボタンだけで dialog を開く（commandfor）', en:'Invoker commands', desc:'<code>command="show-modal"</code> と <code>commandfor</code> をボタンに付けると、<b>JavaScript を書かずに</b> dialog を開けます。2025年12月に主なブラウザの最新版がそろった新しい書き方なので、古いブラウザ用に今までの書き方も残します。', prompt:'「予約の決まり」の dialog を、command="show-modal" と commandfor で開いて、command="close" で閉じて。commandfor が使えないブラウザでは、同じ動きを showModal() で補って。両方が同時に動かないようにして。', tags:['新しめ'], code:'<button command="show-modal" commandfor="rule">予約の決まり</button>\n<dialog id="rule">\n  <p>前の日の17時まで変えられます。</p>\n  <button command="close" commandfor="rule">閉じる</button>\n</dialog>', source:[M('Web/API/Invoker_Commands_API', 'Invoker Commands API'), B('invoker-commands', 'Invoker commands')], checked:ED },
]);

/* ================= レスポンシブ・文字・色 ================= */
NX.into('responsive', '触って理解する', [
  { name:'em は重なる、rem は重ならない', en:'em vs rem', wide:true, h:400, tags:['体験'],
    demo:W('<div class="sg"></div><div class="hc-ctl sl"></div><div class="nx-html-css-area"><div class="k">1段目 <output></output><div class="k">2段目 <output></output><div class="k">3段目 <output></output></div></div></div></div>' + V + '<pre class="hc-code cd"></pre>'),
    init:(el) => { const ks = $$(el, '.k'), os = $$(el, '.k > output'); let u = 0, v = 1.2; const run = () => { ks.forEach((x) => { x.style.cssText = `font-size:${v}${u ? 'rem' : 'em'};padding-left:10px;border-left:2px solid var(--border-strong);line-height:1.6`; }); const px = ks.map((x) => parseFloat(getComputedStyle(x).fontSize).toFixed(1)); os.forEach((o, i) => { o.textContent = `${px[i]}px`; });
        verdict($(el, '.v'), !u && v !== 1 ? 'warn' : 'ok', u ? '<b>どの段も同じ大きさ</b>です。rem は、ページの一番外（html）の大きさだけを見ます。' : v === 1 ? '1em は「親と同じ」なので、変わりません。' : `<b>段が深くなるほど、${v > 1 ? '大きく' : '小さく'}なりました。</b>em は、すぐ外側の文字の大きさに掛け算します。`); $(el, '.cd').innerHTML = `.item { font-size: <b>${v}${u ? 'rem' : 'em'}</b>; }`; };
      sliders($(el, '.sl'), [['v', '倍', .8, 1.5, .1, 1.2, '']], (s) => { v = Math.round(s.v * 10) / 10; run(); }); $(el, '.sg').append(seg(['em', 'rem'], (i) => { u = i; run(); }, 0).el); },
    desc:'文字の大きさに <code>em</code> を使うと、<b>入れ子のたびに掛け算</b>されます。リストの中のリストだけ字が大きい時は、これを疑います。文字は <code>rem</code>、ボタンの内側の余白のように<b>文字に合わせて変えたい所</b>は em、と使い分けます。',
    prompt:'入れ子になったリストの文字が、深い段ほど小さくなる。font-size に em を使っている所を探して rem に直して。ボタンの padding は、文字の大きさに合わせて変わるように em のままにして。\n【CSS】',
    source:[M('Web/CSS/Reference/Values/length', '長さの単位')], checked:ED },
]);
NX.into('responsive', 'レスポンシブの基本', [
  { name:'範囲で書くメディアクエリ（width >= 600px）', en:'Media query range syntax', desc:'<code>(min-width: 600px)</code> を <code>(width >= 600px)</code> と書けます。<b>以上（&gt;=）と、より小さい（&lt;）を分けられる</b>ので、599px と 600px の境目の書きまちがいが減ります。Baseline では広く使える書き方です。', prompt:'この CSS のメディアクエリを、範囲の書き方（width >= 600px、600px <= width < 900px）にそろえて。境目の 600px と 900px で、両方の指定が当たったり、どちらも当たらなかったりしないかを確かめて。\n【CSS】', code:'@media (600px <= width < 900px) {\n  .cards { grid-template-columns: 1fr 1fr; }\n}', source:[M('Web/CSS/Guides/Media_queries/Using', 'メディアクエリの使い方'), B('media-query-range-syntax', 'Media query range syntax')], checked:ED },
]);
NX.into('responsive', '文字と色の書き方', [
  { name:'数字の幅をそろえる（tabular-nums）', en:'font-variant-numeric', desc:'金額の列や、秒が変わるタイマーで<b>数字がガタガタ動く</b>のは、「1」と「8」の幅がちがうからです。<code>font-variant-numeric: tabular-nums;</code> で全部の数字が同じ幅になります。書体がその形を持っていない時は、変わりません。', prompt:'料金表の金額の列を右にそろえ、桁の位置が上下でそろうように font-variant-numeric: tabular-nums を付けて。残り時間のタイマーにも同じ指定をして、1秒ごとに文字が横に動かないことを確かめて。', code:'.price, .timer {\n  font-variant-numeric: tabular-nums;\n  text-align: right;\n}', source:[M('Web/CSS/Reference/Properties/font-variant-numeric', 'font-variant-numeric'), B('font-variant-numeric', 'font-variant-numeric')], checked:ED },
]);
})();
