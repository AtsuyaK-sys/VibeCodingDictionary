/* スマホUI・レスポンシブ辞典 — A: 画面のしくみ / 幅に合わせる / 並べ方を変える / 画像と文字 */
(function(){
const { $, $$, esc, seg } = KIT;
const M = MBC;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
const opts = (a) => a.map(x => `<option value="${esc(x[0])}">${esc(x[1])}</option>`).join('');
const watch = (el, fn) => { const ro = new ResizeObserver(fn); ro.observe(el); return () => ro.disconnect(); };
// 本物の幅で動くページ。box の中の iframe を幅 w で表示し、枠に合わせて縮小する
const DEV_BASE = 'html{font-family:sans-serif;color:#1f2937;line-height:1.6;overflow-x:hidden}body{margin:0}*{box-sizing:border-box}a{color:inherit}';
function device(box, html, css){
  const f = document.createElement('iframe'); f.title = '見本のページ'; f.setAttribute('sandbox', 'allow-same-origin'); f.tabIndex = -1; box.replaceChildren(f);
  const put = (h, c) => { f.srcdoc = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>${DEV_BASE}${c}</style></head><body>${h}</body></html>`; };
  let W = 375; const fit = () => { const bw = box.clientWidth, bh = box.clientHeight; if (!bw || !bh) return; const k = Math.min(1, bw / W); f.style.width = W + 'px'; f.style.height = bh / k + 'px'; f.style.left = (bw - W * k) / 2 + 'px'; f.style.transform = `scale(${k})`; };
  put(html, css); return { set:(w) => { W = w; fit(); }, html:put, off:watch(box, fit) };
}
window.MBX = { S, C, T, verdict, opts, watch, device };

/* ================= 1. 画面のしくみ ================= */
const PAGE = '<header>パンの店 こむぎ</header><main><h1>焼きたてを、毎朝。</h1><p>小麦の香りがする、町の小さなパン屋です。朝7時から開いています。</p><div class="g"><a>食パン<br>320円</a><a>クロワッサン<br>240円</a><a>あんぱん<br>180円</a></div></main>';
const PAGE_CSS = 'header{background:#9a3412;color:#fff;padding:12px 16px;font-weight:700}main{padding:16px}h1{font-size:28px;margin:.2em 0}.g{display:grid;gap:10px}.g a{background:#ffedd5;border-radius:4px;padding:16px;font-weight:700}@media (min-width:600px){.g{grid-template-columns:repeat(3,1fr)}h1{font-size:40px}}';
TABS.push({ id:'screen', label:'画面のしくみ', icon:'📐',
  intro:'スマホで「文字が小さすぎる」「下が切れる」ときは、<b>画面の数え方</b>を知ると原因が分かります。スマホの画面は、実際の点の数ではなく <b>CSS の px</b> で数えます。部品の見本は <a href="ui-components.html#mobile">UIコンポーネント辞典「スマホの部品」</a>、ホーム画面に置くアプリは <a href="app-distribution.html">スマホアプリ・配布形態辞典</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'ビューポートの設定があるとき・ないとき', en:'viewport meta', h:430, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row sg"></div><div class="mb-phwrap"><div class="mb-dev bx"></div><div class="mb-side"><div class="kt-verdict nt"></div></div></div></div>',
        init:(el) => { const d = device($(el, '.bx'), PAGE, PAGE_CSS);
          $(el, '.sg').append(seg(['設定あり', '設定なし'], (i) => { d.set(i ? 980 : 375); verdict($(el, '.nt'), i ? 'bad' : 'ok', i ? '設定がないと、多くのスマホは<b>幅 980px のパソコン</b>のつもりで並べ、全体を縮めて見せます。文字が読めない大きさになります。' : '幅 375px のスマホとして並べます。<b>スマホ用の CSS もここで初めて効きます</b>。'); }).el); return d.off; },
        desc:'HTML の <code>&lt;head&gt;</code> に1行入れるだけで、スマホの幅に合わせた表示になります。<code>user-scalable=no</code> や <code>maximum-scale=1</code> は、<b>拡大しないと読めない人を困らせる</b>ので付けません。',
        prompt:'このサイトをスマホで開くと文字が豆つぶのように小さいです。viewport の meta タグが正しく入っているか、すべてのページの head を確認して直して。拡大を禁止する設定があれば外して。',
        code:'<meta name="viewport" content="width=device-width, initial-scale=1">', codeLabel:'HTML' },
      { name:'100vh で下が切れる理由', en:'vh / svh / lvh / dvh', h:480, tags:['体験','スマホの罠'],
        demo:'<div class="kt"><div class="kt-row a"></div><div class="kt-row b"></div><div class="mb-phwrap"><div class="mb-ph"><div class="bar st"></div><div class="bar tp">🔒 example.com</div><div class="page">height の範囲</div><div class="btn">購入する</div><div class="bar bt">◀　▶　⬆　▢</div><div class="bar hm"></div></div><div class="mb-side"><div class="mb-kv kv"></div><div class="kt-verdict nt"></div></div></div></div>',
        init:(el) => { const s = { screen:844, status:47, top:50, bottom:44, home:34 }, U = ['vh', 'svh', 'lvh', 'dvh']; let unit = 'vh', bars = true; const P = (n) => n / s.screen * 100 + '%'; const ph = $(el, '.mb-ph');
          const put = (q, top, h) => { const e = $(ph, q); e.style.top = P(top); e.style.height = P(h); };
          const draw = () => { const h = M.heights(s, bars), H = h[unit], top = s.status + (bars ? s.top : 0), floor = s.screen - s.home - (bars ? s.bottom : 0);
            put('.st', 0, s.status); put('.tp', s.status, bars ? s.top : 0); put('.page', top, H); put('.btn', top + H - 60, 52); put('.bt', floor, bars ? s.bottom : 0); put('.hm', s.screen - s.home, s.home);
            $(el, '.kv').innerHTML = U.map(u => `<b>100${u}</b><span>${h[u]}px${u === unit ? ' ← いま' : ''}</span>`).join('');
            const over = top + H - floor; verdict($(el, '.nt'), over > 0 ? 'bad' : 'ok', over > 0 ? `下の <b>${over}px</b> がバーの裏に隠れ、ボタンが切れます。` : H < h.visible ? `はみ出しませんが、下に <b>${h.visible - H}px</b> のすき間ができます。` : '見えている範囲にぴったり合っています。'); };
          $(el, '.a').append(seg(U.map(u => '100' + u), i => { unit = U[i]; draw(); }).el);
          $(el, '.b').append(seg(['バーが出ている', 'バーが隠れた'], i => { bars = i === 0; draw(); }).el); },
        desc:'バーの高さは見本の数字です。<code>svh</code> はバーが出ているときの小さい高さ、<code>lvh</code> は隠れたときの大きい高さ、<code>dvh</code> は今の高さに合わせて変わります。<code>vh</code> は多くのスマホブラウザで <code>lvh</code> と同じです。',
        prompt:'最初の画面を、スマホでもはみ出さずに画面いっぱいにして。100vh は使わず、ボタンが隠れてはいけない画面は min-height: 100svh、常に今の高さに合わせたい画面は 100dvh にし、古いブラウザ用に 100vh を前に書いておいて。',
        code:'.hero {\n  min-height: 100vh;   /* 古いブラウザ用 */\n  min-height: 100svh;  /* バーが出ていても収まる */\n}' },
      { name:'あなたの画面の数字', en:'Your screen', h:310, tags:['LIVE'],
        demo:'<div class="kt"><div class="mb-kv kv kt-grow"></div><div class="kt-note">ウィンドウの大きさを変えると、数字も変わります。</div></div>',
        init:(el) => { const q = (s) => matchMedia(s).matches ? 'はい' : 'いいえ'; const draw = () => { $(el, '.kv').innerHTML = [['幅×高さ', `${innerWidth} × ${innerHeight} px`], ['DPR', `${+devicePixelRatio.toFixed(2)}（CSS 1px を何個の点で描くか）`], ['画像の幅', `画面いっぱいなら ${Math.round(innerWidth * devicePixelRatio)} px 必要`], ['指が主', q('(pointer: coarse)')], ['ホバー', q('(hover: hover)')], ['タッチ点', navigator.maxTouchPoints], ['向き', matchMedia('(orientation: portrait)').matches ? '縦' : '横'], ['暗い配色', q('(prefers-color-scheme: dark)')], ['動きを減らす', q('(prefers-reduced-motion: reduce)')]].map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join(''); }; draw(); addEventListener('resize', draw); return () => removeEventListener('resize', draw); },
        desc:'ブラウザから読み取った、いまの値です。どこにも送りません。<b>機種名ではなく、こうした性質で見た目を分ける</b>のがレスポンシブの考え方です。',
        prompt:'機種名（User-Agent）で表示を分けている部分を、画面の幅・ホバーできるか・指の操作かどうかを調べるメディアクエリに置き換えて。' },
    ], null, true),
    S('言葉', [
      T('CSS ピクセル', 'CSS pixel', 'CSS の <code>1px</code> は、画面の点1つとは限りません。点が細かい画面では、2つ・3つの点で 1px を描きます。だから画面の点が横 1170 個のスマホでも、CSS の幅は 390px になります。', null, ['基本']),
      T('DPR（画素密度）', 'device pixel ratio', 'CSS 1px を何個の点で描くか。2 や 3 のスマホが多く、<b>画像は表示する幅の2〜3倍の点がないとぼやけて見えます</b>。', null, ['画像']),
      T('論理的な幅の目安', 'Common widths', 'スマホの縦向きは 360〜430px あたりが中心です。小さい側の確認には <b>320px</b> を使います。WCAG 1.4.10 では、幅 320px 相当で横スクロールなしに読めることが求められます（地図や表など、横方向が必要なものは例外）。', '幅 320px で表示して、横スクロールが出る場所、文字が重なる場所、ボタンが切れる場所をすべて直して。', ['確認']),
      T('並べる広さと、見えている範囲', 'layout / visual viewport', '並べる基準の広さ（レイアウトビューポート）と、いま目に見えている範囲（ビジュアルビューポート）は別のものです。指で拡大したときやキーボードが出たときに、この2つがずれます。', null, ['しくみ']),
      T('向き', 'orientation', '横向きのスマホは<b>高さが 400px に満たない</b>ことがあります。固定ヘッダーや大きな見出しで画面が埋まらないか、高さでも条件を分けます。', '横向きのスマホ（高さ 400px 以下）では、ヘッダーの固定をやめ、見出しの余白を減らし、モーダルの中をスクロールできるようにして。', null, { code:'@media (orientation: landscape) and (max-height: 400px) { header { position: static; } }' }),
      T('折りたたみ・分割画面', 'Foldables / split view', '画面を分けて使うと、タブレットでもスマホほどの幅になります。<b>「タブレットだからこの並び」と決めつけず、幅だけで判断</b>します。', null, ['新しい端末']),
    ]),
  ] });

/* ================= 2. 幅に合わせる ================= */
const BP_HTML = '<header><b>こむぎ</b><nav><a>商品</a><a>お店</a><a>予約</a></nav><span class="m">☰</span></header><div class="w"><aside>絞り込み<br>価格・種類・在庫</aside><div class="g">' + ['食パン', 'クロワッサン', 'あんぱん', 'メロンパン', 'バゲット', 'カレーパン'].map(x => `<a>${x}</a>`).join('') + '</div></div>';
const BP_CSS = 'header{background:#9a3412;color:#fff;padding:12px 16px;display:flex;gap:16px;align-items:center}nav{display:none;gap:16px;margin-left:auto}.m{margin-left:auto;font-size:22px}.w{display:grid;gap:14px;padding:14px}aside{background:#fed7aa;border-radius:4px;padding:14px}.g{display:grid;gap:10px;grid-template-columns:repeat(2,1fr)}.g a{background:#ffedd5;border-radius:4px;padding:26px 8px;text-align:center;font-weight:700}@media (min-width:640px){.g{grid-template-columns:repeat(3,1fr)}nav{display:flex}.m{display:none}}@media (min-width:1024px){.w{grid-template-columns:220px 1fr}.g{grid-template-columns:repeat(4,1fr)}}';
TABS.push({ id:'width', label:'幅に合わせる', icon:'↔',
  intro:'レスポンシブの道具は4つです。<b>自然に折り返す</b>、<b>なめらかに変える</b>（<code>clamp()</code>）、<b>画面の幅で切り替える</b>（メディアクエリ）、<b>置かれた場所の幅で切り替える</b>（コンテナクエリ）。上から順に試し、足りないときだけ次を使うと、条件の数が減ります。基礎は <a href="html-css.html">HTML・CSSの基本辞典</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'画面の幅で切り替える', en:'Media queries', h:450, wide:true, tags:['体験','最頻出'],
        demo:'<div class="kt"><div class="mb-ctl"><b>画面の幅</b><input type="range" min="320" max="1280" step="10" value="375" aria-label="画面の幅"><em></em></div><div class="mb-dev bx"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const d = device($(el, '.bx'), BP_HTML, BP_CSS), rg = $(el, 'input'); const draw = () => { const w = +rg.value; d.set(w); $(el, '.mb-ctl em').textContent = w + 'px'; $(el, '.nt').innerHTML = w < 640 ? '<b>基本（条件なし）</b>：2列、メニューは ☰ の中。これがスマホの表示です。' : w < 1024 ? '<b><code>min-width: 640px</code></b> が効いた：3列、メニューを横に並べる。' : '<b><code>min-width: 1024px</code></b> も効いた：4列、絞り込みを左に置く。'; }; rg.oninput = draw; draw(); return d.off; },
        desc:'中は本物のページです。スライダーを動かすと、その幅でメディアクエリが実際に効きます。<b>切り替える幅は機種ではなく「並びが苦しくなる幅」で決めます</b>。',
        prompt:'この一覧ページをモバイルファーストで作って。基本は2列、640px 以上で3列、1024px 以上で左に絞り込みを置いて4列に。途中の幅（700px や 900px）でも崩れないか確認して、崩れる幅があればそこに合わせて切り替え位置を調整して。',
        code:'.grid { grid-template-columns: repeat(2, 1fr); }\n@media (min-width: 640px)  { .grid { grid-template-columns: repeat(3, 1fr); } }\n@media (min-width: 1024px) { .page { grid-template-columns: 220px 1fr; } }' },
      { name:'置かれた場所の幅で切り替える', en:'Container queries', h:270, wide:true, tags:['体験','部品向き'],
        demo:'<div class="kt"><div class="mb-ctl"><b>置き場所の幅</b><input type="range" min="150" max="560" value="220" aria-label="置き場所の幅"><em></em></div><div class="mb-box"><div class="mb-cq"><div class="mb-card"><div class="im"></div><div><b>クロワッサン</b><br><small>バターの香り</small></div><span class="pr">240円</span></div></div></div><div class="kt-verdict nt" style="margin-top:auto"></div></div>',
        init:(el) => { const rg = $(el, 'input'), bx = $(el, '.mb-box'); const draw = () => { bx.style.width = rg.value + 'px'; const w = Math.round($(el, '.mb-cq').clientWidth); $(el, '.mb-ctl em').textContent = w + 'px'; $(el, '.nt').innerHTML = w < 260 ? '260px 未満：縦に積む' : w < 420 ? '260px 以上：横に並べる' : '420px 以上：画像を大きくし、値段も出す'; }; rg.oninput = draw; draw(); return watch(el, draw); },
        desc:'同じカードを、広い本文にも狭いサイドバーにも置けます。<b>親に <code>container-type: inline-size</code>、子に <code>@container</code></b> を書きます。幅の条件は、主要なブラウザで広く使えます。',
        prompt:'商品カードを、画面の幅ではなく置かれた場所の幅で並びが変わるようにして。260px 未満は縦積み、260px 以上は横並び、420px 以上は値段も表示。container-type を親に付け、@container で書いて。',
        code:'.card-area { container-type: inline-size; }\n@container (min-width: 260px) { .card { flex-direction: row; } }\n@container (min-width: 420px) { .card .price { display: block; } }' },
      { name:'clamp() の計算機', en:'Fluid size calculator', h:400, tags:['計算','そのまま使える'],
        demo:'<div class="kt"><div class="mb-ctl"><b>最小の大きさ</b><input type="range" data-k="a" min="12" max="40" value="24" aria-label="最小の大きさ"><em></em><b>最大の大きさ</b><input type="range" data-k="b" min="12" max="96" value="48" aria-label="最大の大きさ"><em></em><b>狭い画面</b><input type="range" data-k="c" min="320" max="640" step="5" value="360" aria-label="狭い画面の幅"><em></em><b>広い画面</b><input type="range" data-k="d" min="480" max="1600" step="20" value="1200" aria-label="広い画面の幅"><em></em></div><div class="mb-code out"></div><svg class="kt-grow" viewBox="0 0 320 100" preserveAspectRatio="none" style="width:100%" role="img" aria-label="画面の幅と大きさのグラフ"><path d="" fill="none" stroke="var(--accent)" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><div class="kt-verdict nt"></div></div>',
        init:(el) => { const g = (k) => +$(el, `[data-k=${k}]`).value; const draw = () => { $$(el, 'input').forEach(i => i.nextElementSibling.textContent = i.value + 'px'); const c = M.clampOf(g('a'), g('b'), g('c'), g('d')); if (c.error){ $(el, '.out').textContent = '—'; verdict($(el, '.nt'), 'bad', c.error); $(el, 'path').setAttribute('d', ''); return; }
            $(el, '.out').textContent = 'font-size: ' + c.css + ';'; const mx = Math.max(g('a'), g('b')); $(el, 'path').setAttribute('d', 'M' + Array.from({ length:81 }, (_, i) => `${i * 4},${(96 - c.at(280 + i * 17) / mx * 88).toFixed(1)}`).join('L'));
            const ng = g('b') > g('a') * 2.5; verdict($(el, '.nt'), ng ? 'warn' : 'ok', `375px で <b>${c.at(375).toFixed(1)}px</b>、768px で <b>${c.at(768).toFixed(1)}px</b>、1440px で <b>${c.at(1440).toFixed(1)}px</b>。` + (ng ? '最大が最小の 2.5 倍を超えると、拡大しても文字が十分大きくならないことがあります。' : '')); }; $$(el, 'input').forEach(i => i.oninput = draw); draw(); },
        desc:'「狭い画面で最小、広い画面で最大」になる式を作ります。<b><code>vw</code> だけにせず <code>rem</code> を足す</b>のは、利用者が文字を大きくしたときにも効くようにするためです。',
        prompt:'見出しの大きさを、画面幅 360px で 24px、1200px で 48px になるように clamp() で作って。間はなめらかに変え、rem と vw を足した式にして、文字を 200% に拡大しても大きくなることを確認して。' },
      { name:'列の数をブラウザに任せる', en:'auto-fit / auto-fill', h:400, tags:['体験','条件いらず'],
        demo:'<div class="kt"><div class="mb-ctl"><b>場所の幅</b><input type="range" data-k="w" min="140" max="900" value="420" aria-label="場所の幅"><em></em><b>1列の最小</b><input type="range" data-k="m" min="80" max="320" step="10" value="120" aria-label="1列の最小の幅"><em></em><b>個数</b><input type="range" data-k="n" min="1" max="8" value="3" aria-label="個数"><em></em></div><div class="kt-row sg"></div><div class="gw" style="overflow:hidden;flex:1;min-height:0"><div class="mb-grid"></div></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { let fill = false; const g = (k) => +$(el, `[data-k=${k}]`).value, box = $(el, '.mb-grid'); const draw = () => { [['w', 'px'], ['m', 'px'], ['n', '個']].forEach(([k, u]) => $(el, `[data-k=${k}]`).nextElementSibling.textContent = g(k) + u); const c = M.columns(g('w'), g('m'), 10, g('n'), fill), k = Math.min(1, ($(el, '.gw').clientWidth || 300) / g('w'));
            box.style.width = g('w') * k + 'px'; box.style.gap = 10 * k + 'px'; box.style.gridTemplateColumns = `repeat(${c.cols}, ${(c.overflow ? g('m') : c.each) * k}px)`; box.innerHTML = Array.from({ length:g('n') }, (_, i) => `<i>${i + 1}</i>`).join('');
            verdict($(el, '.nt'), c.overflow ? 'bad' : 'ok', c.overflow ? `1列の最小（${g('m')}px）が場所より広く、<b>はみ出します</b>。<code>minmax(min(100%, ${g('m')}px), 1fr)</code> と書けば防げます。` : `<b>${c.cols}列</b>、1列は ${c.each}px。${fill && c.cols > g('n') ? 'あまった列は空のまま残ります。' : ''}`); };
          $(el, '.sg').append(seg(['auto-fit（広げて埋める）', 'auto-fill（空の列を残す）'], i => { fill = i === 1; draw(); }).el); $$(el, 'input').forEach(i => i.oninput = draw); return watch(el, draw); },
        desc:'「1列は最低◯px、入るだけ並べて」と書くと、メディアクエリなしで列の数が変わります。<code>min(100%, …)</code> を入れると、狭い画面でもはみ出しません。枠より広いときは縮めて表示します。',
        prompt:'カードの一覧を、メディアクエリを使わずに幅に応じて列の数が変わるようにして。1列の最小は 200px、すき間は 16px。幅 320px でもはみ出さないように min(100%, 200px) を使って。',
        code:'.grid {\n  display: grid; gap: 16px;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));\n}' },
    ], null, true),
    { title:'どの道具を使うか', table:{ head:['やりたいこと', '道具', '書き方の例'], rows:[
      ['文章・ボタンの列を折り返す', '何もしない／<code>flex-wrap</code>', '<code>display:flex; flex-wrap:wrap; gap:8px</code>'],
      ['カードを入るだけ並べる', 'グリッドの自動の列', '<code>repeat(auto-fit, minmax(min(100%, 200px), 1fr))</code>'],
      ['文字や余白をなめらかに変える', '<code>clamp()</code>', '<code>padding: clamp(16px, 4vw, 48px)</code>'],
      ['ページ全体の並びを変える', 'メディアクエリ', '<code>@media (min-width: 1024px)</code>'],
      ['いろいろな場所に置く部品の並びを変える', 'コンテナクエリ', '<code>@container (min-width: 260px)</code>'],
      ['指で使うときだけ大きくする', '操作のしかたの条件', '<code>@media (pointer: coarse)</code>'],
      ['幅の上限を付けて中央に置く', '最大幅', '<code>width: min(100% - 32px, 720px)</code>'],
    ] } },
    S('設計のコツ', [
      T('モバイルファースト', 'Mobile first', '条件なしの CSS をスマホ用にして、<code>min-width</code> で広い画面の分を足します。逆（<code>max-width</code> で打ち消す）にすると、<b>打ち消しの打ち消し</b>が増えて読みにくくなります。', 'この CSS は max-width の打ち消しが多くて読みにくいです。見た目を変えずに、スマホを基本にした min-width の書き方へ直して。直す前後で 375px・768px・1280px の表示が同じか確認して。', ['方針']),
      T('固定の幅を書かない', 'No fixed width', '<code>width: 400px</code> は幅 375px のスマホではみ出します。<code>max-width: 400px; width: 100%</code> や <code>min(100%, 400px)</code> にします。', 'CSS の中から固定の width と min-width を探し、狭い画面ではみ出すものを max-width や min() に直して。', ['はみ出し']),
      T('min-width: 0', 'Shrink fix', 'flex や grid の子は、中身（長い URL やコード、表）より小さくなれないことがあります。<b>はみ出したら <code>min-width: 0</code></b> を子に付けます。', null, ['はみ出し'], { code:'.row > .text { min-width: 0; overflow-wrap: anywhere; }' }),
      T('切り替える幅をそろえる', 'Shared breakpoints', '切り替える幅が 767px・768px・800px とばらばらだと、すき間の幅で崩れます。<b>使う幅を2〜3個に決めて書いておきます</b>。', 'CSS の中の切り替え幅（ブレークポイント）を一覧にして。近い値は1つにまとめ、使う幅を3つに決めて全体をそろえて。', ['保守']),
    ]),
  ] });

/* ================= 3. 並べ方を変える ================= */
const NI = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
const PAT = [
  ['横並び → 縦積み', '<div class="r"><div class="im"></div><div><h2>季節のパン</h2><p>今月はさつまいもと栗のパンを焼いています。売り切れの前にどうぞ。</p><a class="b">予約する</a></div></div>', '.r{display:grid;gap:16px;padding:16px}.im{height:150px;border-radius:4px;background:#f2b36b}.b{display:block;text-align:center;background:#9a3412;color:#fff;border-radius:4px;padding:12px}@media (min-width:640px){.r{grid-template-columns:1fr 1fr;align-items:center}.im{height:220px}.b{display:inline-block;padding:12px 24px}}', '狭いと縦に積み、ボタンは横いっぱいに。<b>読む順（HTML の順）は変えません</b>。'],
  ['表 → カード', '<table><thead><tr><th>注文</th><th>受け取り</th><th>金額</th><th>状態</th></tr></thead><tbody>' + [['1042', '12/5 10:00', '1,240円', '準備中'], ['1043', '12/5 11:30', '860円', '受付'], ['1044', '12/6 9:00', '2,100円', '受付']].map(r => '<tr>' + ['注文', '受け取り', '金額', '状態'].map((l, i) => `<td data-l="${l}">${r[i]}</td>`).join('') + '</tr>').join('') + '</tbody></table>', 'table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:10px;border-bottom:1px solid #e5e7eb}body{padding:12px}@media (max-width:559px){thead{display:none}tr{display:block;border:1px solid #d1d5db;border-radius:4px;margin-bottom:10px;padding:6px 10px}td{display:flex;justify-content:space-between;border:0;padding:4px 0}td::before{content:attr(data-l);color:#6b7280}}', '1件を1枚のカードにします。<b>比べることが目的の表</b>は、カードにせず横スクロールの方が向きます。'],
  ['左のメニュー → 下のタブ', `<div class="a"><nav><a class="on">${NI("M3 11l9-7 9 7v9h-6v-6H9v6H3z")}ホーム</a><a>${NI("M10.5 4a6.5 6.5 0 1 1 0 13a6.5 6.5 0 0 1 0-13zM15.5 15.5L21 21")}さがす</a><a>${NI("M6 3h12v18l-6-4-6 4z")}保存</a><a>${NI("M12 4a4 4 0 1 1 0 8a4 4 0 0 1 0-8zM4 21c0-4 3.5-6 8-6s8 2 8 6")}自分</a></nav><main><h2>おすすめ</h2><p>今日のおすすめのパンです。</p><div class="c"></div><div class="c"></div></main></div>`, '.a{min-height:100vh}main{padding:16px 16px 90px}.c{height:90px;background:#ffedd5;border-radius:4px;margin-bottom:10px}nav{position:fixed;bottom:0;left:0;right:0;display:flex;background:#fff;border-top:1px solid #e5e7eb}nav a{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;font-size:13px;line-height:1.3}.on{color:#9a3412;font-weight:700}@media (min-width:720px){.a{display:grid;grid-template-columns:200px 1fr}nav{position:static;flex-direction:column;border:0;border-right:1px solid #e5e7eb}nav a{flex:none;flex-direction:row;gap:10px;padding:14px 20px;font-size:16px}}', '同じ <code>&lt;nav&gt;</code> を置き場所だけ変えます。タブは<b>3〜5個</b>まで。'],
  ['一覧と詳細', '<div class="s"><ul><li class="on">朝の予約 3件</li><li>昼の予約 5件</li><li>仕入れの連絡</li></ul><section><span class="bk">‹ 一覧へ</span><h2>朝の予約 3件</h2><p>7:30 食パン2斤、8:00 あんぱん6個、8:15 バゲット1本。</p></section></div>', 'ul{display:none;list-style:none;margin:0;padding:0}li{padding:16px;border-bottom:1px solid #e5e7eb}.on{background:#ffedd5;font-weight:700}section{padding:16px}.bk{color:#9a3412;font-weight:700}@media (min-width:720px){.s{display:grid;grid-template-columns:260px 1fr;min-height:100vh}ul{display:block;border-right:1px solid #e5e7eb}.bk{display:none}}', 'スマホでは一覧と詳細を<b>別の画面</b>にして「戻る」を置き、広い画面では横に並べます。'],
];
TABS.push({ id:'layout', label:'並べ方を変える', icon:'▦',
  intro:'狭い画面では、単に縮めるのではなく<b>並べ方や見せ方を変えます</b>。よくある変え方と、「なぜか横にスクロールする」ときの探し方です。どの見本も中身は本物のページで、幅を変えると実際に切り替わります。',
  sections:[
    C('触って理解する', [
      { name:'よくある変え方', en:'Responsive patterns', h:500, wide:true, tags:['体験','カタログ'],
        demo:'<div class="kt"><div class="kt-row sg"></div><div class="mb-ctl"><b>画面の幅</b><input type="range" min="320" max="1000" step="10" value="375" aria-label="画面の幅"><em></em></div><div class="mb-dev bx"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const d = device($(el, '.bx'), PAT[0][1], PAT[0][2]), rg = $(el, 'input'); const size = () => { d.set(+rg.value); $(el, '.mb-ctl em').textContent = rg.value + 'px'; }; rg.oninput = size; $(el, '.sg').append(seg(PAT.map(p => p[0]), i => { d.html(PAT[i][1], PAT[i][2]); $(el, '.nt').innerHTML = PAT[i][3]; }).el); size(); return d.off; },
        desc:'スマホで<b>情報を隠すのではなく、見せ方を変える</b>のが基本です。隠した情報は、スマホの人には「ない」のと同じになります。',
        prompt:'この管理画面をスマホでも使えるようにして。左のメニューは下のタブ（4つまで）に、注文の表は1件1枚のカードに、一覧と詳細は別画面にして「戻る」を付けて。スマホで消える情報がないようにし、HTML の順番は読む順のままにして。' },
      { name:'横スクロールの犯人さがし', en:'Overflow detective', h:466, wide:true, tags:['体験','最頻出'],
        demo:'<div class="kt"><div class="mb-chk ck"></div><div class="bx kt-grow" style="overflow:auto"></div><div class="mb-code">[...document.querySelectorAll(\'*\')].filter(e =&gt; e.getBoundingClientRect().right &gt; document.documentElement.clientWidth)</div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const FX = ['固定の幅の箱', '長い URL', '大きな画像', '表', '100vw の帯']; const box = $(el, '.bx'); $(el, '.ck').innerHTML = FX.map((f, i) => `<label><input type="checkbox" data-i="${i}"> ${f}を直す</label>`).join('');
          const draw = () => { const on = (i, a, b = '') => $(el, `[data-i="${i}"]`).checked ? a : b; box.innerHTML = `<div class="mb-scr">
              <div data-n="0" style="background:#fed7aa;color:#431407;padding:6px;box-sizing:border-box;width:420px;${on(0, 'max-width:100%')}">width: 420px の箱</div>
              <div data-n="1" style="${on(1, 'overflow-wrap:anywhere;max-width:100%', 'white-space:nowrap')}">https://example.com/very/long/path/to/some/page?with=query</div>
              <div data-n="2" style="width:500px;height:60px;background:#8fb8d8;${on(2, 'max-width:100%')}"></div>
              <div data-n="3" style="${on(3, 'max-width:100%;overflow-x:auto')}"><table class="mb-tbl"><tr><th>商品</th><th>値段</th><th>在庫</th><th>入荷</th><th>担当</th></tr><tr><td>クロワッサン</td><td>240円</td><td>12個</td><td>12月5日</td><td>さくら</td></tr></table></div>
              <div data-n="4" style="background:#9a3412;color:#fff;padding:6px;box-sizing:border-box;width:${on(4, '100%', '290px')}">${on(4, '100%', '100vw')} の帯</div></div>`;
            const pg = $(box, '.mb-scr'), lim = pg.getBoundingClientRect().right; const bad = $$(pg, '[data-n]').filter(e => e.getBoundingClientRect().right > lim - 1); bad.forEach(e => { e.style.outline = '2px solid #dc2626'; });
            verdict($(el, '.nt'), bad.length ? 'bad' : 'ok', bad.length ? `はみ出している部品：<b>${bad.map(e => FX[+e.dataset.n]).join('、')}</b>（赤い枠）` : 'はみ出しがなくなりました。表だけは、表の中で横にスクロールします。'); };
          $$(el, 'input').forEach(i => i.onchange = draw); draw(); },
        desc:'四角い枠が、幅 250px の小さな画面です。中の1行をブラウザのコンソールに貼ると、<b>自分のページではみ出している要素</b>を探せます。<code>overflow-x: hidden</code> で隠すだけだと、中身が切れて読めなくなります。',
        prompt:'スマホで横スクロールが出ます。document.documentElement.clientWidth より右にはみ出している要素を探して原因を特定し、overflow-x: hidden で隠すのではなく、原因の要素を直して。表とコードだけは、その中で横スクロールできるようにして。' },
    ]),
    S('部品ごとの変え方', [
      T('メニュー', 'Navigation', 'よく使う3〜5個は<b>下のタブか見えるリンク</b>に、残りを ☰ の中に入れます。☰ だけにすると、中身に気づかれにくくなります。', 'スマホのメニューを、よく使う4つは画面の下のタブ、それ以外は「その他」の中に整理して。今いる場所が色以外でも分かるように、太字とアイコンの塗りも変えて。', ['ナビ']),
      T('モーダル', 'Dialog', 'スマホでは<b>全画面か、下から出るシート</b>に。真ん中の小さな窓は、キーボードが出ると入りきらなくなります。', 'モーダルを、640px 未満では画面の下から出るシートに、それ以上では中央の窓にして。高さは最大 90dvh、中身だけがスクロールし、閉じるボタンと決定ボタンは常に見えるようにして。', ['モーダル'], { code:'dialog { max-height: 90dvh; overflow: auto; }' }),
      T('フィルター', 'Filters', '広い画面では左に常に出し、スマホでは「絞り込み（2）」のように<b>かかっている条件の数</b>を付けたボタンからシートで開きます。', null, ['一覧']),
      T('カルーセル', 'Carousel', '矢印だけでなく指で流せるようにし、<b>次が少し見える</b>幅にすると続きがあると分かります（「指の動き」タブに見本）。', null, ['一覧']),
      T('ツールバー', 'Toolbar', '入りきらないボタンは、縮めずに「⋯」へ。<b>消すボタンはほかのボタンから離します</b>。', null, ['操作']),
      T('パンくず', 'Breadcrumb', '深い階層は「‹ 1つ上へ」だけにすると、狭くても折り返しません。', null, ['ナビ']),
      T('フッター', 'Footer', '大量のリンクは見出しごとにたたみ、<b>電話番号と地図はたたまず</b>に出します。', null, ['ページ']),
      T('読む順と見た目の順', 'Source order', '<code>order</code> や <code>row-reverse</code> で見た目だけ並べ替えると、<b>キーボードの移動と読み上げの順がずれます</b>。HTML の順を読む順にします。', 'order や row-reverse、grid の配置で見た目の順番だけを変えている場所を探し、Tab キーで移動する順番が見た目と合うように HTML の順番を直して。', ['アクセシビリティ']),
    ]),
  ] });

/* ================= 4. 画像と文字 ================= */
TABS.push({ id:'media', label:'画像と文字', icon:'🖼',
  intro:'スマホでは、画像が<b>通信量の多く</b>を占めがちで、文字は<b>読む距離と幅</b>が変わります。必要な大きさの画像を選ぶしくみと、読みやすい文字の決め方です。色やフォントの選び方は <a href="color-typography.html">配色・タイポグラフィ辞典</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'どの画像が選ばれるか', en:'srcset / sizes', h:450, wide:true, tags:['体験','速さ'],
        demo:'<div class="kt"><div class="mb-ctl"><b>画面の幅</b><input type="range" data-k="w" min="320" max="1600" step="10" value="375" aria-label="画面の幅"><em></em><b>DPR</b><input type="range" data-k="d" min="1" max="3" step="0.5" value="2" aria-label="DPR"><em></em><b>sizes</b><select aria-label="sizes の指定"></select></div><div class="mb-pick"></div><div class="mb-code out"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const SZ = [['100vw', '100vw（いつも画面いっぱい）'], ['(min-width: 800px) 400px, 100vw', '800px 以上は 400px、それ未満は画面いっぱい'], ['(min-width: 1000px) 33vw, (min-width: 600px) 50vw, 100vw', '3列・2列・1列']], WS = [400, 800, 1200, 2000]; const se = $(el, 'select'); se.innerHTML = opts(SZ);
          const draw = () => { const w = +$(el, '[data-k=w]').value, d = +$(el, '[data-k=d]').value; $(el, '[data-k=w]').nextElementSibling.textContent = w + 'px'; $(el, '[data-k=d]').nextElementSibling.textContent = d; const slot = M.slotOf(se.value, w), p = M.pick(WS, slot, d);
            $(el, '.mb-pick').innerHTML = WS.map(x => `<div class="${x === p.w ? 'on' : ''}"><i style="height:${x / 25}%"></i>${x}w${x === p.w ? ' ✓' : ''}</div>`).join(''); $(el, '.out').textContent = `<img srcset="${WS.map(x => `bread-${x}.avif ${x}w`).join(', ')}" sizes="${se.value}" src="bread-800.avif" alt="…" width="800" height="600">`;
            verdict($(el, '.nt'), p.short ? 'warn' : 'ok', `表示の幅 ${Math.round(slot)}px × DPR ${d} = <b>${p.need}px</b> 必要 → <b>${p.w}w</b>。` + (p.short ? '用意した中で最大でも足りません。' : p.w < 2000 ? `いつも 2000w を送るより、点の数が約 <b>${Math.round((1 - (p.w / 2000) ** 2) * 100)}%</b> 少なくなります。` : '')); };
          $$(el, 'input').forEach(i => i.oninput = draw); se.onchange = draw; draw(); },
        desc:'<code>srcset</code> は「用意した画像と幅の一覧」、<code>sizes</code> は「どのくらいの幅で見せるか」です。見本は「足りる中でいちばん小さいもの」を選びますが、<b>最後に選ぶのはブラウザ</b>で、結果が違うことがあります。',
        prompt:'商品画像を、スマホで必要以上に大きなものを送らないようにして。幅 400・800・1200・2000px の AVIF を用意し、srcset と sizes を付けて。sizes は実際の並び（600px 未満は1列、1000px 未満は2列、それ以上は3列）に合わせて。width と height も書いて、読み込み中に位置がずれないようにして。' },
      { name:'読みやすい行の長さ', en:'Line length', h:410, tags:['体験','文字'],
        demo:'<div class="kt"><div class="mb-ctl"><b>場所の幅</b><input type="range" data-k="w" min="180" max="900" value="320" aria-label="場所の幅"><em></em><b>文字</b><input type="range" data-k="f" min="10" max="24" value="16" aria-label="文字の大きさ"><em></em><b>行の高さ</b><input type="range" data-k="l" min="1.1" max="2.2" step="0.1" value="1.8" aria-label="行の高さ"><em></em></div><div class="mb-read kt-grow"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const box = $(el, '.mb-read'); box.textContent = '朝いちばんに焼き上がるのは食パンです。粉と水と塩、そして前の日から育てた酵母だけで作ります。冬のあいだは生地がゆっくりふくらむので、いつもより早い時間に仕込みを始めます。'; const draw = () => { const g = (k) => +$(el, `[data-k=${k}]`).value; [['w', 'px'], ['f', 'px'], ['l', '']].forEach(([k, u]) => $(el, `[data-k=${k}]`).nextElementSibling.textContent = g(k) + u); box.style.width = g('w') + 'px'; box.style.fontSize = g('f') + 'px'; box.style.lineHeight = g('l'); const n = Math.floor((box.clientWidth - 20) / g('f')); const msg = []; if (n > 40) msg.push('1行が長く、次の行を見失いやすい'); if (n < 15) msg.push('1行が短く、折り返しが多すぎる'); if (g('f') < 14) msg.push('本文には小さい'); if (g('l') < 1.5) msg.push('行の間がつまっている'); verdict($(el, '.nt'), msg.length ? 'warn' : 'ok', `1行に約 <b>${n}文字</b>。` + (msg.length ? msg.join('、') + '。' : '本文として読みやすい範囲です。')); }; $$(el, 'input').forEach(i => i.oninput = draw); draw(); return watch(el, draw); },
        desc:'判定は目安です（日本語の1行は 15〜40 文字、本文は 14px 以上、行の高さは 1.5 以上としました）。実際の見え方で決めます。',
        prompt:'記事の本文を、スマホでは 16px・行の高さ 1.8、広い画面では1行が 40 文字を超えないよう max-width を付けて。文字の大きさは rem で書き、利用者が大きくしたときにも追従するようにして。' },
      { name:'切り抜く位置', en:'object-fit / picture', h:400, tags:['体験','画像'],
        demo:'<div class="kt"><div class="kt-row a"></div><div class="mb-ctl"><b>見せたい位置</b><input type="range" min="0" max="100" value="50" aria-label="見せたい位置"><em></em></div><div class="kt-grow" style="display:grid;place-items:center"><div class="fr mb-crop"><svg viewBox="0 0 400 200" role="img" aria-label="右にパン、左に太陽がある横長の絵"><rect width="400" height="200" fill="#bae6fd"/><rect y="140" width="400" height="60" fill="#fdba74"/><circle cx="60" cy="45" r="22" fill="#fde047"/><ellipse cx="300" cy="130" rx="58" ry="38" fill="#b45309"/><ellipse cx="300" cy="120" rx="46" ry="24" fill="#f59e0b"/><text x="300" y="126" text-anchor="middle" font-size="16" fill="#431407">主役のパン</text></svg></div></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const fr = $(el, '.fr'), sv = $(el, 'svg'), rg = $(el, 'input'); let k = 0; const draw = () => { const x = +rg.value; $(el, '.mb-ctl em').textContent = x + '%'; const [w, h] = [[264, 132], [130, 180], [164, 164]][k]; fr.style.width = w + 'px'; fr.style.height = h + 'px'; const vw = Math.min(400, 200 * w / h), left = (400 - vw) * x / 100; sv.setAttribute('viewBox', `${left} 0 ${vw} 200`); const seen = left <= 250 && left + vw >= 350; verdict($(el, '.nt'), seen ? 'ok' : 'bad', seen ? '主役が見えています。' : '主役が切れています。<code>object-position</code> を右に寄せましょう。'); }; $(el, '.a').append(seg(['横長 2:1', '縦長（スマホ）', '正方形'], i => { k = i; draw(); }).el); rg.oninput = draw; },
        desc:'枠いっぱいに切り抜くのが <code>object-fit: cover</code>、どこを残すかが <code>object-position</code> です。<b>切り抜きでは足りないとき</b>は <code>&lt;picture&gt;</code> でスマホ用の別の絵に替えます。',
        prompt:'トップの横長の写真を、スマホでは縦長に切り抜いて。主役は右側にいるので object-position で右寄せに。切り抜きで主役が小さくなるなら、picture 要素でスマホ用の画像に切り替えて。',
        code:'img { width:100%; aspect-ratio: 3 / 4; object-fit: cover; object-position: 75% 50%; }\n@media (min-width: 640px) { img { aspect-ratio: 2 / 1; } }' },
    ], null, true),
    S('画像と文字の決まり', [
      T('大きさを書いておく', 'width / height', '<code>&lt;img&gt;</code> に <code>width</code> と <code>height</code> を書くと、読み込む前から場所が空くので、<b>読んでいる途中でずれません</b>。', 'すべての img に実際の比率の width と height を付け、CSS で max-width:100%; height:auto にして、読み込み中のずれ（CLS）を減らして。', ['速さ']),
      T('見えるまで読まない', 'loading="lazy"', '下の方の画像に付けます。<b>最初に見える大きな画像には付けません</b>（表示が遅くなります）。そちらは <code>fetchpriority="high"</code> にします。', null, ['速さ'], { code:'<img src="hero.avif" fetchpriority="high" …>\n<img src="photo.avif" loading="lazy" …>' }),
      T('アイコンは SVG', 'SVG icons', '拡大してもぼやけず、軽く、色も CSS で変えられます。', null, ['画像']),
      T('文字を画像にしない', 'Real text', 'バナーの文字を画像にすると、スマホでは小さくて読めず、翻訳や読み上げもしにくくなります。<b>背景だけ画像にして文字は HTML に</b>します。', 'バナー画像に焼き込まれた文字を HTML の文字に出して。スマホでは文字を大きめにし、写真の上でも読めるように薄い暗幕を敷いて。', ['アクセシビリティ']),
      T('文字の拡大に耐える', 'Text resize', '利用者が文字を 200% にしても、切れたり重なったりしないようにします。<b>高さを固定した箱に文字を入れない</b>（<code>height</code> ではなく <code>min-height</code>）のがコツです。', '文字の大きさを 200% にして、切れる場所・重なる場所を探し、固定の height を min-height に変えるなどして直して。', ['アクセシビリティ']),
      T('自動の文字の拡大', 'text-size-adjust', '横向きにすると文字を勝手に大きくするブラウザがあります。<code>text-size-adjust: 100%</code> でそろえます（<code>-webkit-</code> 付きも書く）。<code>none</code> は使いません。', null, ['スマホの罠']),
      T('長い単語と見出しの折り返し', 'Wrapping', '見出しが変な所で折れるときは <code>text-wrap: balance</code>、長い英数字は <code>overflow-wrap: anywhere</code>。', null, ['文字']),
    ]),
  ] });
// 出典・確認日・確認の程度
VD.annotate(TABS, {"100vh で下が切れる理由": {"verify": "バーの高さは見本の数字です。実際の高さは機種とブラウザで変わります。"}});
})();
