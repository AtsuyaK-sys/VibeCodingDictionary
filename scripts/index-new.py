import re
p='index.html'; s=open(p,encoding='utf-8').read()
def cut(a,b,new,inc=True):
    global s
    i=s.index(a); j=s.index(b,i)+(len(b) if inc else 0); s=s[:i]+new+s[j:]
cut('<style>','</style>','''<style>
  /* 一覧ページ：左に題名と検索、右に表紙の棚。下に65冊の本棚 */
  .p-hero{ position:relative; overflow:hidden; }
  .p-hero > .wrap{ position:relative; min-height:640px; display:flex; flex-direction:column; justify-content:center; padding-top:44px; padding-bottom:52px; }
  .p-hero .tx{ position:relative; z-index:2; width:min(590px, 100%); }
  .p-hero h1{ margin:0 0 20px; font-size:clamp(36px, 5.4vw, 68px); line-height:1.14; letter-spacing:-.015em; }
  .p-hero h1 span{ display:block; }
  .p-hero .lead{ margin:0 0 28px; font-size:16px; line-height:1.9; }
  /* 表紙の棚（飾り。同じ表紙へのリンクは下の本棚にある） */
  .p-shelf{ position:absolute; left:calc(50% + 40px); top:-46px; display:grid; grid-template-columns:repeat(5, 176px); gap:18px; width:max-content; }
  .p-shelf > div{ display:grid; gap:18px; align-content:start; }
  .p-shelf > div:nth-child(even){ margin-top:-108px; }
  .p-shelf a{ display:block; }
  @media (max-width:1180px){ .p-shelf{ left:calc(50% + 120px); } }
  /* 検索 */
  .p-find{ position:relative; }
  .p-find input[type=search]{ width:100%; height:60px; padding:0 18px 0 54px; border:2px solid var(--text); border-radius:4px; background:var(--surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' fill='none' stroke='%23656d77' stroke-width='2.5'%3E%3Ccircle cx='10' cy='10' r='7'/%3E%3Cpath d='m15.5 15.5 7 7'/%3E%3C/svg%3E") 16px center no-repeat; font:500 17px var(--font); color:var(--text); }
  .p-find input[type=search]::placeholder{ color:var(--muted); opacity:1; }
  .p-find .hint{ margin:6px 0 0; font-size:13.5px; color:var(--muted); }
  .p-find .p-lv{ margin-top:10px; font-size:14px; }
  .p-res{ display:none; margin:12px 0 0; border-radius:4px; background:var(--surface); box-shadow:var(--shadow); max-height:60vh; overflow:auto; }
  .p-res.on{ display:block; }
  .p-res .cnt{ padding:12px 16px 8px; font-size:13.5px; color:var(--muted); }
  .p-res a{ display:grid; grid-template-columns:36px minmax(0, 1fr); gap:0 14px; align-items:center; padding:9px 16px; color:var(--text); text-decoration:none; }
  .p-res a:hover, .p-res a:focus-visible{ background:var(--surface-2); }
  .p-res .cv{ grid-row:1 / span 2; border-radius:2px; }
  .p-res .nm{ font-weight:700; line-height:1.5; overflow-wrap:anywhere; }
  .p-res .en{ margin-left:10px; font-weight:500; }
  .p-res .wh{ font-size:13px; line-height:1.5; color:var(--muted); }
  .p-go{ display:flex; flex-wrap:wrap; gap:10px 24px; align-items:center; margin-top:26px; }
  .p-go .btn{ display:inline-flex; align-items:center; min-height:52px; padding:0 26px; border-radius:4px; background:var(--text); color:var(--bg); font-size:16px; font-weight:700; text-decoration:none; }
  .p-go .btn:hover{ background:var(--accent); color:var(--accent-ink); }
  .p-cont{ margin-top:28px; padding-top:18px; border-top:1px solid var(--border); }
  .p-cont h2{ margin:0 0 4px; font-size:16px; }
  .p-cont ul{ margin:0; padding:0; list-style:none; }
  .p-cont li a{ display:inline-flex; gap:10px; align-items:center; min-height:34px; }
  .p-cont small{ font-size:13.5px; }
  /* 言葉ひとつで、見た目が変わる */
  .p-try{ background:var(--surface-2); }
  .p-try > .wrap{ display:grid; grid-template-columns:minmax(0, 420px) minmax(0, 1fr); gap:0 64px; padding-top:64px; padding-bottom:64px; align-items:center; }
  .p-try h2, .p-lib h2.big, .p-sec h2{ margin:0 0 10px; font-size:clamp(26px, 3.4vw, 38px); line-height:1.3; }
  .p-try p{ margin:0; }
  .p-try .chips{ display:flex; flex-direction:column; margin:20px 0 16px; }
  .p-try .chips button{ display:flex; align-items:center; min-height:48px; padding:0 16px; border:0; border-radius:4px; background:none; font-size:17px; font-weight:700; text-align:left; cursor:pointer; }
  .p-try .chips button:hover{ background:var(--stage); }
  .p-try .chips button[aria-pressed="true"]{ background:var(--text); color:var(--bg); }
  .p-try .say{ min-height:3.6em; }
  .p-try .row{ display:flex; flex-wrap:wrap; gap:8px 20px; align-items:center; margin-top:14px; }
  .p-try .copy{ min-height:44px; padding:0 18px; font-size:14px; }
  .p-try .view{ display:grid; place-items:center; min-height:420px; padding:36px 24px; border-radius:4px; transition:background .3s; }
  .p-try .card{ width:min(340px, 100%); padding:28px; transition:all .35s; font-size:15px; }
  .p-try .card b{ display:block; font-size:24px; line-height:1.4; margin-bottom:4px; }
  .p-try .card span{ display:block; margin-bottom:22px; }
  .p-try .card i{ display:inline-block; font-style:normal; font-weight:700; padding:10px 24px; }
  .p-try .view.flat{ background:#dbe7f5; } .p-try .flat .card{ background:#fff; color:#1b2a4a; border-radius:8px; } .p-try .flat .card i{ background:#2450b8; color:#fff; border-radius:6px; }
  .p-try .view.glass{ background:radial-gradient(circle at 24% 28%, #f0a13c 0 17%, transparent 17.4%), radial-gradient(circle at 78% 74%, #d6457a 0 24%, transparent 24.4%), linear-gradient(160deg, #1c5f8f, #123a63); } .p-try .glass .card{ background:rgb(20 40 70 / .42); color:#fff; border:1px solid rgb(255 255 255 / .5); border-radius:18px; backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); } .p-try .glass .card i{ background:#fff; color:#123a63; border-radius:999px; }
  .p-try .view.neu{ background:#e4e8ee; } .p-try .neu .card{ background:#e4e8ee; color:#3c4656; border-radius:22px; box-shadow:12px 12px 24px #c2c8d2, -12px -12px 24px #ffffff; } .p-try .neu .card i{ color:#3c4656; border-radius:14px; box-shadow:5px 5px 10px #c2c8d2, -5px -5px 10px #fff; }
  .p-try .view.brutal{ background:#ffd84d; } .p-try .brutal .card{ background:#fff; color:#000; border:4px solid #000; border-radius:0; box-shadow:10px 10px 0 #000; font-family:var(--mono); } .p-try .brutal .card i{ background:#ff5d3b; color:#000; border:3px solid #000; }
  .p-try .view.mini{ background:#fff; } .p-try .mini .card{ background:transparent; color:#111; border-top:1px solid #111; border-radius:0; padding-left:0; padding-right:0; } .p-try .mini .card i{ padding:0 0 2px; border-bottom:1px solid #111; }
  @media (prefers-reduced-motion: reduce){ .p-try .card, .p-try .view{ transition:none; } }
  /* 本棚 */
  .p-lib{ padding-top:72px; }
  .p-lib > p{ margin:0; max-width:46em; }
  .p-filter{ position:sticky; top:var(--topbar-h); z-index:20; display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin:20px 0 0; padding:10px 0; background:var(--bg); }
  .p-filter button{ min-height:42px; padding:0 16px; border:0; border-radius:4px; background:var(--surface-2); font-size:14.5px; cursor:pointer; }
  .p-filter button:hover{ background:var(--stage); }
  .p-filter button[aria-pressed="true"]{ background:var(--text); color:var(--bg); font-weight:700; }
  .p-filter input{ margin-left:auto; width:300px; height:42px; padding:0 14px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); font:500 14.5px var(--font); color:var(--text); }
  .p-filter input::placeholder{ color:var(--muted); opacity:1; }
  .p-part{ padding-top:44px; scroll-margin-top:calc(var(--topbar-h) + 40px); }
  .p-part[hidden], .p-area[hidden], .p-card[hidden]{ display:none; }
  .p-part > .hd{ display:grid; grid-template-columns:minmax(0, 1fr); gap:2px; padding-bottom:4px; }
  .p-part > .hd h2{ margin:0; font-size:30px; line-height:1.35; }
  .p-part > .hd h2 small{ margin-left:14px; font-size:16px; font-weight:500; color:var(--muted); }
  .p-part > .hd p{ margin:0; max-width:46em; }
  .p-area > h3{ margin:30px 0 14px; font-size:18px; }
  .p-grid{ display:grid; grid-template-columns:repeat(auto-fill, minmax(168px, 1fr)); gap:32px 24px; }
  .p-card{ display:flex; flex-direction:column; gap:10px; color:var(--text); text-decoration:none; }
  .p-card .cv{ transition:transform .18s ease-out; }
  .p-card:hover .cv{ transform:translateY(-4px); }
  .p-card p{ margin:0; font-size:14px; line-height:1.65; }
  .p-card:hover p{ text-decoration:underline; text-underline-offset:.22em; }
  .p-card .lp{ font-size:13px; color:var(--ok); font-weight:700; }
  @media (prefers-reduced-motion: reduce){ .p-card .cv{ transition:none; } .p-card:hover .cv{ transform:none; } }
  .p-empty{ display:none; padding:48px 0; }
  /* 使い方・フォルダ */
  .p-sec{ margin-top:88px; }
  .p-steps{ display:grid; grid-template-columns:repeat(auto-fit, minmax(240px, 1fr)); gap:26px 40px; margin-top:18px; }
  .p-steps b.t{ display:block; font-size:18px; font-weight:900; font-feature-settings:"palt"; }
  .p-dev{ margin-top:56px; }
  .p-dev > summary{ min-height:44px; cursor:pointer; font-weight:700; }
  .p-tree{ margin:12px 0; padding:18px 20px; border-radius:4px; background:var(--code-bg); font:12.5px/1.75 var(--mono); overflow:auto; white-space:pre; }
  @media (max-width:900px){
    .p-hero > .wrap{ min-height:0; padding-top:236px; padding-bottom:36px; }
    .p-shelf{ left:-30px; top:-150px; grid-template-columns:repeat(8, 132px); gap:12px; } .p-shelf > div{ gap:12px; } .p-shelf > div:nth-child(even){ margin-top:-70px; }
    .p-hero::after{ content:""; position:absolute; left:0; right:0; top:206px; bottom:0; background:var(--bg); }
    .p-try > .wrap{ grid-template-columns:minmax(0, 1fr); gap:20px; padding-top:44px; padding-bottom:44px; }
    .p-try .view{ min-height:300px; }
    .p-filter input{ margin-left:0; width:100%; }
  }
  @media (max-width:640px){
    .p-hero > .wrap{ padding-top:200px; } .p-hero::after{ top:172px; }
    .p-shelf{ grid-template-columns:repeat(6, 108px); }
    .p-hero .lead{ font-size:15px; margin-bottom:20px; }
    .p-find input[type=search]{ height:54px; font-size:16px; padding-left:48px; background-position:13px center; }
    .p-find .hint{ display:none; }
    .p-try .chips{ flex-direction:row; flex-wrap:wrap; gap:4px; margin:14px 0 12px; } .p-try .chips button{ min-height:44px; padding:0 12px; font-size:14.5px; background:var(--stage); } .p-try .say{ min-height:0; }
    .p-lib{ padding-top:44px; }
    .p-filter{ position:static; } .p-filter button{ padding:0 12px; font-size:14px; }
    .p-grid{ grid-template-columns:repeat(2, minmax(0, 1fr)); gap:24px 16px; }
    .p-card p{ font-size:13.5px; }
    .p-part > .hd h2{ font-size:25px; } .p-part > .hd h2 small{ display:block; margin:0; }
    .p-sec{ margin-top:60px; }
  }
</style>''')
cut('<section class="p-hero">','</main>','''<section class="p-hero"><div class="wrap">
  <div class="p-shelf" id="shelf" aria-hidden="true"></div>
  <div class="tx">
    <h1><span>AIと作るための、</span><span>名前と見本の辞典。</span></h1>
    <p class="lead">AIに言葉で頼んで作る「バイブコーディング」では、<b>何と呼ぶか</b>を知っているだけで、頼み方が正確になります。動く見本を触って、名前を選び、指示文をそのまま写してください。</p>
    <div class="p-find"><input id="find" type="search" placeholder="全辞典から探す（例：モーダル、CORS、逆光）" aria-label="全辞典を横断検索" autocomplete="off"><p class="hint">65冊の項目をまとめて検索します。日本語でも英語でも。<kbd>/</kbd> キーで入力欄へ移動します。</p></div>
    <div class="p-res" id="res" aria-live="polite"></div>
    <div class="p-go"><a class="btn" href="start.html">はじめての方はここから</a><a href="#lib">65冊の本棚を見る</a></div>
    <div class="p-cont" id="cont" hidden></div>
  </div>
</div></section>

<main id="main" tabindex="-1">
  <section class="p-try" aria-labelledby="try-h"><div class="wrap">
    <div class="pick">
      <h2 id="try-h">言葉ひとつで、見た目が変わる</h2>
      <p>デザインの名前を選んでみてください。AIにも、この名前で頼めます。</p>
      <div class="chips" role="group" aria-label="デザインの名前" id="try-chips"></div>
      <p class="say" id="try-say" aria-live="polite"></p>
      <div class="row"><button class="copy" type="button" id="try-copy">この指示文をコピー</button><a href="web-design.html#style">ほかのスタイルも見る</a></div>
    </div>
    <div class="view" id="try-view"><div class="card"><b>週末の料理教室</b><span>残り3席・土曜 10:00</span><i>予約する</i></div></div>
  </div></section>

  <div class="wrap">
  <section class="p-lib" id="lib" aria-labelledby="lib-h">
    <h2 class="big" id="lib-h">65冊の本棚</h2>
    <p>中心は「本編」です。作りたいものがある人は、本編だけで始められます。作ったものを確かめて公開する時に「支える知識」、必要な時だけ「別冊」と「その他」を開いてください。</p>
    <div class="p-filter" role="group" aria-label="区分でしぼり込む" id="filter"></div>
    <div id="grid"></div>
    <div class="p-empty" id="empty">該当する辞典がありません。言葉を短くするか、「すべて」に戻してください。</div>
  </section>

  <section class="p-sec" aria-labelledby="how-h">
    <h2 id="how-h">使い方</h2>
    <p style="margin:0">どの辞典も同じ操作で使えます。</p>
    <div class="p-steps">
      <div><b class="t">区分を確かめる</b>各辞典の題名の上に、本編・支える知識・別冊・その他の区分があり、題名の下に「ここですること」があります。作りたいだけなら本編から。別冊とその他は、必要なときだけで大丈夫です。</div>
      <div><b class="t">目次で切り替える</b>各辞典は、左の目次（スマホでは上の帯）で分類を切り替えます。デザインスタイル・パレット・カラグレなどは、見本の見た目そのものが切り替わります。</div>
      <div><b class="t">動かして選ぶ</b>アニメーション・カメラワーク・効果音・ゲームの仕組みは、その場で動きます。「もう一度」で、はじめから再生します。</div>
      <div><b class="t">指示文をコピー</b>「AIへの指示例」の［コピー］で、Claude Code・Cursorなどにそのまま貼れます。【 】は自分の内容に書き換えてください。</div>
      <div><b class="t">検索する</b>このページ上部の検索欄で、<b>全部の辞典</b>をまとめて探せます。各辞典の右上の検索欄（<kbd>/</kbd> キー）は、その辞典の中だけを探します。日本語・英語のどちらでも使えます。</div>
    </div>
  </section>

  <details class="p-dev">
    <summary>フォルダの構成（辞典を追加するときに）</summary>
    <p>新しい辞典は「HTMLを1つ」＋「data/ にデータを1つ」追加し、<code>assets/dict.js</code> の一覧（DICTS）に1行、<code>assets/covers.js</code> に表紙を1つ足すと、このページとメニューに表示されます。どの区分に入るかは、その行の <code>group</code>（分野）で決まります。</p>
    <div class="p-tree">VibeCodingDictionary/
├─ index.html              … このページ（辞典の一覧）
├─ web-design.html  video.html  free-api.html  ui-components.html …  … 各辞典
├─ assets/
│   ├─ dict.css            … 共通デザイン（ライト／ダーク対応）
│   ├─ covers.js           … 1冊ごとの表紙（色と絵）
│   └─ dict.js             … 共通の仕組み（目次・検索・コピー・切替プレビュー）＋ 辞典一覧
└─ data/
    ├─ web-design-a.js …    … 各辞典の中身（項目・見本・指示文）
    └─ web-design-demos.css … 見本用のCSS</div>
  </details>
  </div>
</main>''')
s=re.sub(r"  const LIVE = \{[^\n]*\n","",s)
s=s.replace("traySay.innerHTML = '<b>' + TRY[i][1] + '</b>：' + TRY[i][2] + '。';","traySay.textContent = TRY[i][2] + '。';").replace("  pickTry(1);\n","  pickTry(3);\n")
i=s.index("  const learnMini = (d) =>"); j=s.index("\n",i); s=s[:i]+"const learnMini = (d) => { const n = LN ? LN.doneCount(cid(d)) : 0; return n ? h('span', { class:'lp' }, `学習コース ${n} / ${d.learn} 段階`) : null; };"+s[j:]
i=s.index("  document.getElementById('stats').append("); j=s.index("  const count = (p) =>"); s=s[:i]+s[j:]
i=s.index("  // 4つの区分の説明と、進む順番"); j=s.index("  const cards = [], boxes = [];")
s=s[:i]+'''  // 上の棚：絵のちがいが伝わる順に並べた表紙（飾り。読み上げとキーボードからは外す）
  const SHELF = ['motion-machines', 'security', 'color-typography', 'errors', 'motion', 'database', 'video', 'ui-components', 'git-terminal', 'deploy', 'game-dev', 'sound', 'web-design', '3d', 'life', 'ai-agents', 'spreadsheet', 'motion-creatures', 'hardware', 'stories', 'web-basics', 'dataviz', 'free-api', 'i18n'].filter(k => VD.coverOf(k));
  const cols = innerWidth <= 640 ? 6 : innerWidth <= 900 ? 8 : 5, shelf = document.getElementById('shelf');
  for (let c = 0; c < cols; c++) shelf.append(h('div', null, [0, 1, 2, 3].map(r => { const k = SHELF[(c + r * cols) % SHELF.length]; return h('a', { href:k + '.html', tabindex:'-1' }, VD.cover(k)); })));
'''+s[j:]
i=s.index("    const box = h('section', { class:'p-part'"); j=s.index("    p.groups.forEach(g => {",i)
s=s[:i]+'''    const box = h('section', { class:'p-part', id:p.id, 'aria-labelledby':p.id + '-h' },
      h('div', { class:'hd' }, h('h2', { id:p.id + '-h' }, p.label, h('small', null, p.name + '（' + count(p) + '冊）')), h('p', { html:p.what })));
'''+s[j:]
s=s.replace("h('div', { class:'p-area' }, h('h3', null, h('b', null, p.mark), g))","h('div', { class:'p-area' }, h('h3', null, g))")
i=s.index("        const a = h('a', { class:'p-card'"); j=s.index("        a.dataset.s =",i)
s=s[:i]+'''        const a = h('a', { class:'p-card', href:d.file, 'aria-label':d.title + '：' + d.use }, VD.cover(d.file) || h('b', null, d.title), h('p', null, d.use), d.learn ? learnMini(d) : null);
'''+s[j:]
s=s.replace("p.mark + ' ' + p.label + ' ' + count(p) + '冊'","p.label + ' ' + count(p)").replace("}, 'すべて ' + all.length + '冊'));","}, 'すべて ' + all.length));")
s=s.replace("placeholder:'辞典を探す（例：アニメーション、API、エラー）'","placeholder:'辞典の名前や中身で探す'")
s=s.replace("style:VD.toneStyle(d[3]) }, h('span', { class:'ic' }, d[2]), h('span', { class:'nm' }","title:d[1] }, VD.cover(d[0], true), h('span', { class:'nm' }").replace("), VD.partBadge(VD.partOf(VD.dictOf(d[0]))), h('span', { class:'wh' }","), h('span', { class:'wh' }")
s=s.replace("</a>・<a","</a>・<a")
s=s.replace("""  <button class="icon-btn" type="button" title="ライト／ダーク切替" aria-label="ライト／ダーク切替" onclick="VD.toggleTheme()">◐</button>
</div></header>""","""  <button class="icon-btn" type="button" title="ライト／ダーク切替" aria-label="ライト／ダーク切替" onclick="VD.toggleTheme()">◐</button>
</div></header>""")
open(p,'w',encoding='utf-8',newline='\n').write(s)
