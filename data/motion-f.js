/* モーション・インタラクション辞典 — F: 画面遷移 / ずっと動くもの */
(function(){
const { $, $$ } = MO;
const EZ = 'cubic-bezier(.2,.8,.2,1)', EIN = 'cubic-bezier(.4,0,1,1)', IOS = 'cubic-bezier(.32,.72,0,1)';
const COL = ['#8c2339', '#233f9f', '#1d5a45', '#a84f00'];
// 画面の中身（見出しと、文字の代わりの線）
const lines = (ws) => ws.map(w => `<div class="ln" style="width:${w}%"></div>`).join('');
const screen = (title, color, ws = [90, 70, 80, 55]) => `<div class="hd" style="background:${color}">${title}</div><div class="bd">${lines(ws)}</div>`;
// 時間差の処理をまとめて片付ける
function timers(){ const ids = new Set(); const T = (fn, ms) => { const id = setTimeout(() => { ids.delete(id); fn(); }, ms); ids.add(id); return id; }; T.clear = () => { ids.forEach(clearTimeout); ids.clear(); }; return T; }

/* ---------- 画面遷移 ---------- */
function fadeThrough(el){
  const box = $(el, '.view'), tabs = $$(el, '.nav button');
  const P = [['ホーム', COL[0], [90, 70, 80, 55]], ['さがす', COL[1], [60, 85, 40, 75]], ['設定', COL[3], [75, 50, 90, 65]]];
  let cur = 0;
  const show = (i, anim) => {
    const s = document.createElement('div'); s.className = 'scr'; s.innerHTML = screen(...P[i]);
    [...box.children].forEach(o => o.animate([{ opacity:1 }, { opacity:0 }], { duration:90, easing:EIN, fill:'forwards' }).onfinish = () => o.remove());
    box.append(s);
    if (anim) s.animate([{ opacity:0, transform:'scale(.92)' }, { opacity:1, transform:'none' }], { duration:210, delay:90, easing:'cubic-bezier(0,0,.2,1)', fill:'backwards' });
    tabs.forEach((t, k) => t.classList.toggle('on', k === i)); cur = i;
  };
  tabs.forEach((t, i) => t.onclick = () => { if (i !== cur) show(i, true); });
  show(0, false);
}
function pushDemo(el){
  const fr = $(el, '.mo-pt'), list = $(fr, '.list'), dim = $(fr, '.dim');
  let det = null, busy = false;
  $$(list, '.row').forEach((r, i) => r.onclick = () => {
    if (det || busy) return;
    det = document.createElement('div'); det.className = 'scr det';
    det.innerHTML = `<div class="hd" style="background:${COL[i]}"><button class="back" aria-label="戻る">‹</button>${r.firstChild.textContent}</div><div class="bd">${lines([95, 80, 88, 60, 72])}</div>`;
    fr.append(det); busy = true;
    det.animate([{ transform:'translateX(100%)' }, { transform:'none' }], { duration:420, easing:IOS }).onfinish = () => busy = false;
    list.animate([{ transform:'none' }, { transform:'translateX(-30%)' }], { duration:420, easing:IOS, fill:'forwards' });
    dim.animate([{ opacity:0 }, { opacity:1 }], { duration:420, fill:'forwards' });
    $(det, '.back').onclick = () => {
      if (busy) return; busy = true; const d = det;
      d.animate([{ transform:'none' }, { transform:'translateX(100%)' }], { duration:320, easing:'cubic-bezier(.4,0,.6,1)', fill:'forwards' }).onfinish = () => { d.remove(); det = null; busy = false; };
      list.animate([{ transform:'translateX(-30%)' }, { transform:'none' }], { duration:320, easing:'cubic-bezier(.4,0,.6,1)', fill:'forwards' });
      dim.animate([{ opacity:1 }, { opacity:0 }], { duration:320, fill:'forwards' });
    };
  });
}
function sheetUp(el){
  const fr = $(el, '.mo-pt'), base = $(fr, '.scr'), dim = $(fr, '.dim');
  let up = null;
  $(fr, '.fab').onclick = () => {
    if (up) return;
    up = document.createElement('div'); up.className = 'scr up';
    up.innerHTML = '<div class="hd plain"><button class="x" aria-label="閉じる">×</button>新しいメモ</div><div class="bd"><div class="field"></div><div class="field tall"></div><button class="mo-btn sm save">保存</button></div>';
    fr.append(up);
    up.animate([{ transform:'translateY(100%)' }, { transform:'none' }], { duration:400, easing:IOS });
    base.animate([{ transform:'none' }, { transform:'scale(.94)' }], { duration:400, easing:IOS, fill:'forwards' });
    dim.animate([{ opacity:0 }, { opacity:1 }], { duration:400, fill:'forwards' });
    const close = () => { const u = up; if (!u || u.closing) return; u.closing = true;
      u.animate([{ transform:'none' }, { transform:'translateY(100%)' }], { duration:260, easing:EIN, fill:'forwards' }).onfinish = () => { u.remove(); up = null; };
      base.animate([{ transform:'scale(.94)' }, { transform:'none' }], { duration:260, easing:'cubic-bezier(.4,0,.6,1)', fill:'forwards' });
      dim.animate([{ opacity:1 }, { opacity:0 }], { duration:260, fill:'forwards' }); };
    $(up, '.x').onclick = close; $(up, '.save').onclick = close;
  };
}
function containerDemo(el){
  const fr = $(el, '.mo-pt'), list = $(fr, '.cards');
  $$(list, '.card').forEach((c, i) => c.onclick = () => {
    if ($(fr, '.full')) return;
    const F = fr.getBoundingClientRect(), r = c.getBoundingClientRect();
    const t = r.top - F.top, l = r.left - F.left, b = F.bottom - r.bottom, rt = F.right - r.right;
    const from = `inset(${t}px ${rt}px ${b}px ${l}px round 12px)`, to = 'inset(0px 0px 0px 0px round 0px)';
    const f = document.createElement('div'); f.className = 'scr full';
    f.innerHTML = `<div class="pic" style="background:${c.style.background}"><button class="x" aria-label="閉じる">×</button><b>${c.textContent}</b></div><div class="bd">${lines([92, 78, 85, 60])}</div>`;
    fr.append(f);
    f.animate([{ clipPath:from }, { clipPath:to }], { duration:450, easing:EZ });
    $(f, '.bd').animate([{ opacity:0, transform:'translateY(10px)' }, { opacity:1, transform:'none' }], { duration:260, delay:220, easing:EZ, fill:'backwards' });
    list.animate([{ opacity:1 }, { opacity:.3 }], { duration:300, fill:'forwards' });
    $(f, '.x').onclick = () => {
      if (f.closing) return; f.closing = true;
      $(f, '.bd').animate([{ opacity:1 }, { opacity:0 }], { duration:100, fill:'forwards' });
      f.animate([{ clipPath:to }, { clipPath:from }], { duration:360, easing:'cubic-bezier(.4,0,.2,1)', fill:'forwards' }).onfinish = () => f.remove();
      list.animate([{ opacity:.3 }, { opacity:1 }], { duration:300, fill:'forwards' });
    };
  });
}
function siteVT(el){
  const head = $(el, '.site-hd'), main = $(el, '.site-main'), links = $$(el, '.site-hd a'), note = $(el, '.mo-lbl');
  const P = { home:['ホーム', 'ようこそ。ヘッダーは動かず、下の中身だけが入れ替わります。', COL[0]], works:['作品', 'これまでに作ったものを並べています。', COL[1]], about:['会社概要', '小さなチームで作っています。', COL[2]] };
  let cur = 'home', order = ['home', 'works', 'about'];
  const fill = (k) => { main.innerHTML = `<b style="color:color-mix(in srgb, ${P[k][2]} 55%, var(--text))">${P[k][0]}</b><p>${P[k][1]}</p>${lines([90, 65])}`; links.forEach(a => a.classList.toggle('on', a.dataset.k === k)); cur = k; };
  const ok = !!document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition) note.textContent = '※このブラウザは View Transitions 未対応なので、動かずに切り替わります';
  links.forEach(a => a.onclick = (e) => {
    e.preventDefault(); const k = a.dataset.k; if (k === cur) return;
    if (!ok){ fill(k); return; }
    // 名前は動かす間だけ付ける（ほかの見本の遷移と混ざらないように）
    el.dataset.dir = order.indexOf(k) > order.indexOf(cur) ? 'next' : 'back';
    head.style.viewTransitionName = 'mo-vt-head'; main.style.viewTransitionName = 'mo-vt-main';
    document.documentElement.classList.add('mo-vt-' + el.dataset.dir);
    const t = document.startViewTransition(() => fill(k));
    t.finished.finally(() => { head.style.viewTransitionName = ''; main.style.viewTransitionName = ''; document.documentElement.classList.remove('mo-vt-next', 'mo-vt-back'); });
  });
  fill('home');
}
function topBar(el){
  const bar = $(el, '.tbar'), main = $(el, '.site-main'), T = timers();
  const P = [['速いページ', '0.15秒で読み込めました。速いときはバーを出しません。'], ['遅いページ', '2秒かかりました。待っている間はバーが少しずつ進みました。']];
  $$(el, '.site-hd a').forEach((a, i) => a.onclick = (e) => {
    e.preventDefault(); T.clear(); bar.getAnimations().forEach(x => x.cancel()); bar.style.opacity = 0;
    const wait = i ? 2000 : 150; let shown = false;
    main.style.opacity = .45;
    T(() => { shown = true; bar.style.opacity = 1; bar.animate([{ transform:'scaleX(0)' }, { transform:'scaleX(.3)', offset:.1 }, { transform:'scaleX(.85)' }], { duration:6000, easing:'cubic-bezier(.1,.6,.2,1)', fill:'forwards' }); }, 200);
    T(() => {
      main.style.opacity = 1; main.innerHTML = `<b>${P[i][0]}</b><p>${P[i][1]}</p>`;
      if (!shown){ T.clear(); return; }
      T.clear(); const now = getComputedStyle(bar).transform; bar.getAnimations().forEach(x => x.cancel());
      bar.animate([{ transform:now }, { transform:'scaleX(1)' }], { duration:200, easing:'ease-out', fill:'forwards' });
      T(() => bar.animate([{ opacity:1 }, { opacity:0 }], { duration:300, fill:'forwards' }).onfinish = () => { bar.getAnimations().forEach(x => x.cancel()); bar.style.opacity = 0; }, 220);
    }, wait);
  });
  return () => T.clear();
}

TABS.push({
  id:'page', label:'画面遷移', icon:'⇢',
  intro:'ページや画面が<b>切り替わるとき</b>の動き。動く向きで「進んだ・戻った・一時的に開いた・別の場所へ移った」という画面どうしの関係を伝えます。見本は小さなスマホやサイトの中で実際に切り替えられます。フェード・スライド・カーテンなどの基本形は <a href="web-design.html#loading">Webデザイン辞典の「ローディング・遷移」</a>、画面の一部だけが出入りする動きは <a href="#enter">「出現・退場」タブ</a> へ。動画どうしをつなぐ切り替え（ディゾルブ・ワイプ・マッチカットなど）は <a href="video.html#transition">動画辞典の「トランジション」</a> にまとめてあり、考え方は画面遷移にもそのまま使えます。',
  sections:[
    { title:'画面どうしの関係で選ぶ', note:'迷ったら「同じ階層ならフェード、深く進むなら横、一時的なら下から、カードを開くなら広げる」の4つから選ぶと、アプリ全体の動きがそろいます。', items:[
      { name:'フェードスルー（下のタブの切り替え）', en:'Fade through', h:250, stage:'free', tags:['同じ階層','定番'],
        demo:'<div class="mo-pt"><div class="view"></div><div class="nav"><button>⌂<span>ホーム</span></button><button>⌕<span>さがす</span></button><button>⚙<span>設定</span></button></div></div>',
        init:(el) => fadeThrough(el),
        desc:'関係のない画面どうし（下のタブバーの切り替えなど）は、横に動かさず<b>前の画面を素早く消してから、次の画面を少し拡大しながら出す</b>。2つの画面を重ねたまま入れ替える（クロスフェード）と、途中で文字が重なって読みにくい。', prompt:'下のタブバーで画面を切り替えるとき、前の画面は0.09秒でフェードアウトし、そのあと次の画面を0.92倍から等倍へ拡大しながら0.21秒でフェードインさせて（フェードスルー）。横には動かさないで。',
        code:'old.animate([{ opacity:1 }, { opacity:0 }], { duration:90, fill:"forwards" });\nnext.animate(\n  [{ opacity:0, transform:"scale(.92)" }, { opacity:1, transform:"none" }],\n  { duration:210, delay:90, easing:"cubic-bezier(0,0,.2,1)", fill:"backwards" });',
        recipe:[['時間','消える 90ms・出る 210ms'], ['遅れ・ずらし','出るのは 90ms 後'], ['イージング','出る cubic-bezier(0,0,.2,1)・消える cubic-bezier(.4,0,1,1)'], ['動く量','scale .92 → 1・opacity 0 → 1']],
        reduce:'大きさを変えず、フェードだけで入れ替える。' },
      { name:'プッシュ（進む・戻る）', en:'Push / pop', h:250, stage:'free',
        demo:'<div class="mo-pt"><div class="scr list"><div class="hd" style="background:var(--surface-2);color:var(--text)">お知らせ</div><div class="bd">' + ['メンテナンスのお知らせ', '新しい機能', '料金の変更'].map(t => `<div class="row">${t}<span>›</span></div>`).join('') + '</div></div><div class="dim"></div></div>', tags:['階層','スマホ'], hint:'項目を押す',
        init:(el) => pushDemo(el),
        desc:'一覧から詳細へ<b>深く進むときは右から入り</b>、戻るときは右へ抜ける。後ろの画面は少しだけ左へずれて暗くなるので、「上に重なった」ことが分かる。戻る動きは進む動きより少し短くする。', prompt:'一覧から詳細画面へ進むとき、詳細画面を右から0.42秒でスライドインさせ（cubic-bezier(.32,.72,0,1)）、一覧は左へ30%ずれて少し暗くなるようにして。戻るボタンでは逆向きに0.32秒で戻して。',
        recipe:[['時間','進む 420ms・戻る 320ms'], ['イージング','進む cubic-bezier(.32,.72,0,1)・戻る cubic-bezier(.4,0,.6,1)'], ['動く量','詳細 translateX 100% → 0・一覧 0 → -30%']],
        reduce:'横に動かさず、フェードだけで入れ替える。' },
      { name:'下から重なる画面（一時的な画面）', en:'Modal screen from bottom', h:250, stage:'free', tags:['一時的','作成・編集'], hint:'＋を押す',
        demo:'<div class="mo-pt"><div class="scr"><div class="hd" style="background:' + COL[2] + '">メモ</div><div class="bd">' + lines([90, 70, 82, 60]) + '</div><button class="fab" aria-label="新規作成">＋</button></div><div class="dim"></div></div>',
        init:(el) => sheetUp(el),
        desc:'作成・編集・ログインのような<b>用事が済んだら閉じる画面</b>は、下からせり上がらせる。後ろの画面は少し縮んで奥に下がり、閉じると元に戻る。「いつでも元の画面に戻れる」ことが動きで伝わる。', prompt:'「＋」を押したら、新規作成の画面を下から0.4秒でせり上がらせて、後ろの画面は0.94倍に縮めて暗くして。×か保存で、下へ0.26秒で閉じて元の画面に戻して。',
        recipe:[['時間','開く 400ms・閉じる 260ms'], ['イージング','開く cubic-bezier(.32,.72,0,1)・閉じる cubic-bezier(.4,0,1,1)'], ['動く量','translateY 100% → 0・後ろ scale .94']],
        reduce:'下から動かさずにフェードで重ね、後ろの画面は縮めずに暗くするだけにする。' },
      { name:'カードが広がって画面になる', en:'Container transform', h:250, stage:'free', tags:['つながり','話題'], hint:'カードを押す',
        demo:'<div class="mo-pt"><div class="scr"><div class="hd" style="background:var(--surface-2);color:var(--text)">旅行プラン</div><div class="bd cards">' + [['京都 2泊3日', COL[0]], ['沖縄 3泊4日', COL[1]]].map(c => `<div class="card" style="background:${c[1]}">${c[0]}</div>`).join('') + '</div></div></div>',
        init:(el) => containerDemo(el),
        desc:'押したカードが<b>そのまま画面いっぱいに広がって</b>詳細画面になる。どのカードを開いたのかを目で追えるので、迷子になりにくい。形を変えるときは <code>scale</code> で引き伸ばさず、<code>clip-path</code> で切り抜く範囲を広げると文字がゆがまない。', prompt:'一覧のカードを押したら、そのカードの位置と大きさから画面いっぱいまで clip-path: inset() を0.45秒で広げて詳細画面を見せて。本文は少し遅れて下からフェードイン、閉じると元のカードの位置へ縮んで戻して。',
        recipe:[['時間','開く 450ms・閉じる 360ms'], ['遅れ・ずらし','本文 220ms 遅れ'], ['イージング','cubic-bezier(.2,.8,.2,1)'], ['動く量','clip-path カードの範囲 → inset(0)・角丸 12px → 0']],
        reduce:'広げずに、詳細画面をフェードで重ねる。' },
    ]},
    { title:'サイト全体のページ遷移', items:[
      { name:'ページをまたいでつなぐ（View Transitions）', en:'View Transitions API', h:230, stage:'free', replay:false, tags:['新しいCSS','サイト'],
        demo:'<div class="mo-site"><div class="site-hd"><b>◉ Studio</b><nav><a href="#" data-k="home">ホーム</a><a href="#" data-k="works">作品</a><a href="#" data-k="about">会社概要</a></nav></div><div class="site-main"></div></div><span class="mo-lbl mo-vt-note"></span>',
        init:(el) => siteVT(el),
        desc:'ブラウザが<b>切り替わる前と後の画面を写真のように撮って、つなぐ動きを自動で作る</b>機能。同じ名前（<code>view-transition-name</code>）を付けたヘッダーは動かずに残り、中身だけが入れ替わる。別々のHTMLファイルのサイトでも、両方のページのCSSに <code>@view-transition { navigation: auto; }</code> を書けば使える（2026年12月に Firefox も対応し、主なブラウザの全部で使えるようになった）。古いブラウザでは、ふつうに切り替わるだけ。', prompt:'このサイトのページ移動に View Transitions を付けて。全ページのCSSに @view-transition { navigation: auto; } を書き、ヘッダーには view-transition-name を付けて動かさず、本文だけが0.3秒で横に少しずれながら入れ替わるようにして。「視差効果を減らす」設定ではアニメーションを止めて。',
        code:'/* 全ページのCSSに書く（別々のHTMLでも動く） */\n@view-transition { navigation: auto; }\nheader { view-transition-name: site-header; }  /* 動かさない部分 */\n::view-transition-old(root) { animation: .2s ease-in both out; }\n::view-transition-new(root) { animation: .3s ease-out both in; }\n@keyframes out { to { opacity:0; transform: translateX(-24px); } }\n@keyframes in  { from { opacity:0; transform: translateX(24px); } }\n@media (prefers-reduced-motion: reduce) {\n  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none; }\n}',
        recipe:[['時間','消える 200ms・入る 300ms（50ms 遅れ）'], ['イージング','消える cubic-bezier(.4,0,1,1)・入る cubic-bezier(.2,.8,.2,1)'], ['動く量','translateX 16px → 0・opacity 0 → 1（コード例は 24px）']],
        reduce:'アニメーションをなくしてすぐ切り替える（この見本もそうしている）。',
        source:[['ページをまたぐ View Transitions の対応状況（Web Platform Status）', 'https://webstatus.dev/features/cross-document-view-transitions']], checked:'2026年12月29日' },
      { name:'上に出る細い読み込みバー', en:'Top loading bar', h:200, stage:'free', replay:false, tags:['待ち時間','サイト'], hint:'リンクを押す',
        demo:'<div class="mo-site"><div class="tbar"></div><div class="site-hd"><b>◉ Blog</b><nav><a href="#">速いページ</a><a href="#">遅いページ</a></nav></div><div class="site-main"><b>記事一覧</b><p>上のリンクを押してください。</p></div></div>',
        init:(el) => topBar(el),
        desc:'次のページを読み込んでいる間、画面の一番上に<b>細いバーが少しずつ伸びる</b>。最初はすぐ30%まで進み、そのあとはゆっくり85%へ近づき、読み込みが終わったら一気に100%まで伸びて消える。<b>0.2秒以内に終わったときは出さない</b>（一瞬だけ見えるとかえってチラつく）。', prompt:'ページ移動のとき、画面上部に高さ3pxの読み込みバーを出して。0.2秒以内に読み込みが終わったら出さない。出す場合は、すぐ30%まで進めてからゆっくり85%へ近づけ、終わったら0.2秒で100%にしてフェードアウトさせて。',
        recipe:[['出すまで','200ms 待つ（それまでに終われば出さない）'], ['時間','6s かけて 85% まで・終わりは 200ms で 100%'], ['イージング','cubic-bezier(.1,.6,.2,1)・終わり ease-out'], ['動く量','scaleX 0 → .3 → .85 → 1・高さ 3px']],
        reduce:'バーは進み具合を伝えるので、そのまま残す。' },
    ]},
    { title:'作り方の選び方', layout:'rows', items:[
      { name:'View Transitions（ブラウザの機能）', en:'document.startViewTransition', tags:['ライブラリ不要'], desc:'1枚のページの中で画面を書き換えるときは <code>document.startViewTransition(() => 書き換え)</code>。別々のHTMLへ移るときは、上の <code>@view-transition</code> をCSSに書く。動きはCSSの <code>::view-transition-old</code> / <code>::view-transition-new</code> で変えられる。', prompt:'画面の切り替えを document.startViewTransition で包んで、未対応のブラウザではそのまま切り替わるようにして。',
        code:'if (document.startViewTransition) document.startViewTransition(() => render(next));\nelse render(next);' },
      { name:'React・Next.js の場合', en:'Motion AnimatePresence / View Transitions', tags:['React'], desc:'React では、Motion の <code>AnimatePresence</code> で画面を包み、画面ごとに <code>key</code> を変えると、消える動き（exit）も付けられる。Next.js の App Router では消える動きがうまく出ないことがあるので、<b>入る動きだけにする</b>か、View Transitions を使う方法を AI に相談するとよい。', prompt:'Next.js（App Router）のページ遷移に、入る動きだけのフェードアップを付けて。消える動きが必要なら、View Transitions を使う方法と比べて、どちらがよいか教えて。' },
      { name:'ふつうのWebサイトの場合', en:'Barba.js / Swup', tags:['サイト'], desc:'複数のHTMLでできたサイトで、カーテンのような凝った遷移をしたいときは Barba.js や Swup などのライブラリが定番。ページを裏で読み込んで中身だけ入れ替えるので、遷移の間も音楽や動画を止めずにおける。シンプルな遷移なら、まずは CSS の <code>@view-transition</code> で足りないか確かめる。', prompt:'このサイトのページ遷移を Swup で作って。ヘッダーは残したまま、本文だけがフェードして入れ替わるようにして。' },
    ]},
    { title:'画面遷移のルール', layout:'rows', items:[
      { name:'向きで関係を伝える', en:'Direction has meaning', desc:'深く進む＝右から、戻る＝右へ抜ける、一時的な画面＝下から、同じ階層＝その場でフェード。アプリの中で<b>同じ関係にはいつも同じ動き</b>を使うと、動きを見ただけでどこにいるか分かる。' },
      { name:'速さの目安は0.3〜0.5秒', en:'Duration', desc:'画面全体が動く遷移は、ボタンの反応より長めの0.3〜0.5秒が目安。消える側は入る側より短くすると軽快に感じる。何度も行き来する画面ほど短くする。' },
      { name:'データを待ってから動かさない', en:'Don\'t block on data', desc:'次の画面のデータが届くまで動き始めないと、押しても反応がないように感じる。<b>先に画面を切り替えて</b>、まだ届いていない部分はスケルトン（灰色の仮の形）で見せる。' },
      { name:'共通の部分は動かさない', en:'Keep shared UI still', desc:'ヘッダー・タブバー・サイドメニューなど、どの画面にもある部分まで動くと、全部が変わったように見えて落ち着かない。動かすのは<b>変わった部分だけ</b>。' },
      { name:'戻ったら元の場所に', en:'Restore position', desc:'詳細から一覧へ戻ったとき、<b>スクロール位置と見ていた項目</b>が元のままだと迷わない。長い一覧で一番上に戻されるのは、動き以前の問題として不便。', prompt:'詳細ページから一覧へ戻ったとき、一覧のスクロール位置が元に戻るようにして。' },
      { name:'「視差効果を減らす」設定ではフェードだけ', en:'prefers-reduced-motion', desc:'大きく横や下から動く遷移は、乗り物酔いのような気分になる人がいる。OS で動きを減らす設定にしている人には、<b>動かさずにフェードだけ</b>にするか、すぐ切り替える。', code:'@media (prefers-reduced-motion: reduce) {\n  .page-enter { animation: fade .2s; }  /* 横移動をやめてフェードだけ */\n}' },
    ]},
  ]
});

/* ---------- ずっと動くもの ---------- */
function spinCompare(el){
  const T = timers(); const rows = $$(el, '.sp-row');
  const run = (ms) => {
    T.clear();
    rows.forEach(r => { r.querySelector('.st').textContent = '読み込み中…'; r.querySelector('.mo-spin').classList.remove('on'); });
    const [now, later] = rows; let shownAt = 0;
    now.querySelector('.mo-spin').classList.add('on');                       // すぐ出す
    T(() => { shownAt = performance.now(); later.querySelector('.mo-spin').classList.add('on'); }, 400);   // 0.4秒待って出す
    T(() => {
      now.querySelector('.mo-spin').classList.remove('on'); now.querySelector('.st').textContent = '完了';
      const keep = shownAt ? Math.max(0, 500 - (performance.now() - shownAt)) : 0;   // 出したら最低0.5秒は見せる
      if (!shownAt) T.clear();
      T(() => { later.querySelector('.mo-spin').classList.remove('on'); later.querySelector('.st').textContent = '完了'; }, keep);
    }, ms);
  };
  const [fast, slow] = $$(el, '.mo-btn');
  fast.onclick = () => run(300); slow.onclick = () => run(2500);
  return () => T.clear();
}
function bars(el){
  const fill = $(el, '.det i'), pct = $(el, '.det-n'); let p = 0;
  const id = setInterval(() => { p = p >= 100 ? 0 : Math.min(100, p + 4 + Math.random() * 9); fill.style.transform = `scaleX(${p / 100})`; pct.textContent = Math.round(p) + '%'; }, 350);
  return () => clearInterval(id);
}
function wiggle(el){
  const b = $(el, '.bell'), n = $(el, '.badge');
  const ring = () => { n.textContent = +n.textContent + 1; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); };
  $(el, '.mo-btn').onclick = ring;
  const t = setTimeout(ring, 500); return () => clearTimeout(t);
}
function pausable(el){
  const box = $(el, '.mo-grad'), b = $(el, '.pause');
  b.onclick = () => { const p = box.classList.toggle('paused'); b.textContent = p ? '▶ 再生' : '❚❚ 一時停止'; b.setAttribute('aria-pressed', p); };
}

TABS.push({
  id:'loop', label:'ずっと動くもの', icon:'∞',
  intro:'操作しなくても<b>動き続けるもの</b>：読み込み中の表示、気づかせる印、背景の飾り。目に入る場所でずっと動いていると疲れるので、<b>いつ止めるか</b>を一緒に決めるのが大事です。ほかに、<a href="#trend">「話題の演出」の「光・質感」</a>、<a href="#play-css">「遊び心・CSS」の「風景・季節の演出」</a>、<a href="web-design.html#loading">Webデザイン辞典のローディング</a>・<a href="web-design.html#bg">背景エフェクト</a>にも、ずっと動く見本があります。',
  sections:[
    { title:'待っている間', items:[
      { name:'スピナーは少し待ってから出す', en:'Delayed spinner', h:210, stage:'free', tags:['待ち時間','細部','比較'],
        demo:'<div class="mo-sp"><div class="sp-row"><span class="mo-lbl">すぐ出す</span><span class="mo-spin"></span><span class="st">—</span></div><div class="sp-row"><span class="mo-lbl">0.4秒待って出す</span><span class="mo-spin"></span><span class="st">—</span></div><div class="mo-row"><button class="mo-btn sm ghost">速い通信（0.3秒）</button><button class="mo-btn sm">遅い通信（2.5秒）</button></div></div>',
        init:(el) => spinCompare(el),
        desc:'すぐ終わる処理でスピナーを出すと、<b>一瞬だけ見えてチラつく</b>。0.4秒ほど待っても終わらないときだけ出し、一度出したら<b>最低0.5秒は見せる</b>。「速い通信」で2つを見比べると違いが分かる。', prompt:'読み込み中のスピナーは、処理が0.4秒以上かかったときだけ表示して。一度表示したら、チラつかないように最低0.5秒は表示したままにして。',
        recipe:[['出すまで','400ms 待つ'], ['最低表示','500ms'], ['回転','1回転 700ms・linear']],
        reduce:'回転を 2.5s で1周にゆっくりさせるか、「読み込み中…」の文字に替える。' },
      { name:'進み具合が分かるなら進むバー', en:'Determinate vs indeterminate', h:180, tags:['待ち時間'],
        demo:'<div class="mo-bars"><span class="mo-lbl">分からないとき：流れるバー</span><div class="ind"><i></i></div><span class="mo-lbl">分かるとき：進むバー <b class="det-n">0%</b></span><div class="det"><i></i></div></div>',
        init:(el) => bars(el),
        desc:'アップロードのように<b>どこまで進んだか分かる処理は、進むバー</b>で残りを見せる。分からない処理だけ、流れ続けるバーやスピナーにする。進み具合が見えると、同じ時間でも短く感じる。', prompt:'ファイルのアップロード中は、進み具合（%）が分かるプログレスバーを表示して。進み具合が分からない処理のときだけ、左右に流れ続けるバーにして。',
        recipe:[['流れるバー','1.4s ごと・translateX -100% → 250%（幅 40%）'], ['イージング','cubic-bezier(.4,0,.2,1)'], ['進むバー','300ms ease-out で伸ばす']],
        reduce:'流れるバーは止めて真ん中に置き、進むバーはそのまま伸ばす。' },
      { name:'スケルトンの光（シマー）', en:'Skeleton shimmer', h:190, tags:['待ち時間','定番'],
        demo:'<div class="mo-skel2"><div><span class="mo-lbl">パルス（明滅）</span><div class="sk pulse"><i class="av"></i><i></i><i class="s"></i></div></div><div><span class="mo-lbl">シマー（光が流れる）</span><div class="sk shim"><i class="av"></i><i></i><i class="s"></i></div></div></div>',
        desc:'中身の形をした灰色の仮の表示（スケルトン）に、<b>左から右へ光を流す</b>（シマー）か、ゆっくり明滅させる（パルス）。どちらも1.5〜2秒の周期でゆっくりと。速いと急かされている感じになる。中身が届いたら、光を止めてすぐ差し替える（<a href="#state">「状態が変わる」の「スケルトン → 内容」</a>）。', prompt:'読み込み中のカードを、アバター・タイトル・本文の形をした灰色のスケルトンで表示して。左から右へ光が1.6秒周期でゆっくり流れるシマーを付け、「視差効果を減らす」設定では光を止めて。',
        code:'.sk { background: linear-gradient(90deg, #e5e7eb 40%, #f3f4f6 50%, #e5e7eb 60%) 0 0 / 300% 100%;\n      animation: shimmer 1.6s linear infinite; }\n@keyframes shimmer { from { background-position: 100% 0; } to { background-position: 0 0; } }',
        recipe:[['時間','1.6s ごと'], ['イージング','パルス ease-in-out・シマー linear'], ['動く量','パルス opacity 1 → .4・シマー background-position 100% → 0']],
        reduce:'光も明滅も止め、灰色の形だけを見せる。' },
    ]},
    { title:'気づかせる印', items:[
      { name:'脈打つ「ライブ」の点', en:'Pulsing live dot', h:150, tags:['状態','定番'],
        demo:'<div class="mo-row" style="gap:22px"><span class="mo-live"><i></i>LIVE</span><span class="mo-live g"><i></i>オンライン</span><span class="mo-live o"><i></i>録画中</span></div>',
        desc:'点の周りに<b>輪が広がって消える</b>動きを繰り返し、「今まさに続いている」ことを伝える。配信中・オンライン・録画中など、<b>本当に続いている状態のときだけ</b>使う。', prompt:'「LIVE」の赤い点の周りに、輪が1.5秒周期で広がりながら消えていくアニメーションを付けて（点そのものは動かさない）。',
        code:'.dot::after { content:""; position:absolute; inset:0; border-radius:50%; background:inherit;\n  animation: ping 1.5s cubic-bezier(0,0,.2,1) infinite; }\n@keyframes ping { 75%, 100% { transform: scale(2.4); opacity: 0; } }',
        recipe:[['時間','1.5s ごと'], ['イージング','cubic-bezier(0,0,.2,1)'], ['動く量','輪 scale 1 → 2.4・opacity 1 → 0']],
        reduce:'輪を止め、色の点と文字だけで状態を示す。' },
      { name:'数回だけ揺れて止まる通知', en:'Wiggle a few times', h:160, tags:['回数を決める'],
        demo:'<div class="mo-col"><span class="bell-w"><span class="bell">🔔</span><span class="badge">0</span></span><button class="mo-btn sm ghost">通知を受け取る</button></div>',
        init:(el) => wiggle(el),
        desc:'新しい通知が来たときに、ベルを<b>2回だけ揺らして止める</b>。ずっと揺れ続けると、見ないと止まらない「うるさい」表示になる。気づかせたい動きは <code>animation-iteration-count</code> で回数を決める。', prompt:'通知が届いたら、ベルのアイコンを左右に2回だけ揺らして止めて（1回0.6秒）。バッジの数字はポンと少し大きくなってから戻るように。',
        recipe:[['時間','600ms × 2回'], ['イージング','ease-in-out'], ['動く量','rotate 14° → -12° → 9° → -6° → 3°・バッジ scale 1.35']],
        reduce:'揺らさずに、バッジの数字だけを替える。' },
    ]},
    { title:'背景・飾り', items:[
      { name:'ゆっくり流れるグラデーション背景', en:'Animated gradient', h:180, tags:['ヒーロー','止められる'],
        demo:'<div class="mo-grad"><b>ずっと動く背景</b><button class="pause mo-btn sm ghost" aria-pressed="false">❚❚ 一時停止</button></div>',
        init:(el) => pausable(el),
        desc:'ヒーローの背景の色が<b>10秒以上かけてゆっくり</b>移り変わる。速いと文字が読みにくくなる。背景より大きな板を <code>transform</code> で動かすと軽い（<code>background-position</code> を動かすと、広い面では重くなりやすい）。5秒以上動き続けるものには、<b>止めるボタン</b>を付ける。', prompt:'ヒーローの背景に、3色のグラデーションが12秒周期でゆっくり流れるアニメーションを付けて。背景より大きな疑似要素を transform で動かして軽くし、一時停止ボタンと「視差効果を減らす」設定での停止も付けて。',
        recipe:[['時間','12s ごと'], ['イージング','linear'], ['動く量','幅 200% の板を translateX 0 → -50%']],
        reduce:'流れを止め、グラデーションを1枚の絵として見せる。' },
      { name:'ロゴが流れ続ける帯（マーキー）', en:'Infinite marquee', h:150, tags:['定番','止められる'], hint:'ホバーで止まる',
        demo:'<div class="mo-mq"><div class="trk">' + [0, 1].map(k => `<div class="grp"${k ? ' aria-hidden="true"' : ''}>` + ['◆ Acme', '● Globex', '▲ Initech', '■ Umbrella', '★ Hooli', '◉ Stark'].map(x => `<span>${x}</span>`).join('') + '</div>').join('') + '</div></div>',
        desc:'取引先のロゴなどを<b>横に流し続ける</b>帯。同じ並びを2つつなげ、ちょうど半分（1つ分）動いたところで最初に戻すと、切れ目なくループする。両端をぼかし、<b>マウスを乗せたら止める</b>。2つ目の並びは読み上げソフトに読ませない（<code>aria-hidden</code>）。', prompt:'取引先ロゴの帯を、同じ並びを2つ横につなげて translateX(0)→(-50%) を20秒で無限に繰り返すマーキーにして。両端をマスクでぼかし、ホバーで一時停止、2つ目の並びには aria-hidden="true" を付けて。',
        code:'.track { display:flex; width:max-content; animation: marquee 20s linear infinite; }\n.marquee:hover .track { animation-play-state: paused; }\n@keyframes marquee { to { transform: translateX(-50%); } }',
        recipe:[['時間','20s ごと'], ['イージング','linear'], ['動く量','translateX 0 → -50%'], ['両端のぼかし','12%']],
        reduce:'流すのをやめ、ロゴを並べたまま止める。' },
    ]},
    { title:'ずっと動くもののルール', layout:'rows', items:[
      { name:'止まる時を決める', en:'Define when it stops', desc:'「処理が終わったら止める」「2回で止める」「画面の外に出たら止める」のどれかを決める。画面外では <code>IntersectionObserver</code> で止めると、電池も減りにくい。', prompt:'このページのループするアニメーションを、画面の外にあるときは止めて、見えたら再開するようにして（IntersectionObserver と animation-play-state を使う）。',
        code:'new IntersectionObserver(([e]) => {\n  e.target.style.animationPlayState = e.isIntersecting ? "running" : "paused";\n}).observe(el);' },
      { name:'5秒以上動くなら止められるように', en:'WCAG 2.2.2 Pause, Stop, Hide', desc:'自動で動き始めて<b>5秒以上続く</b>もの（カルーセル・マーキー・動く背景など）には、止める方法を用意する（アクセシビリティの基準 WCAG 2.2.2）。動いていると文章に集中できない人がいる。' },
      { name:'点滅は1秒に3回まで', en:'WCAG 2.3.1 Three Flashes', desc:'明るさが激しく変わる点滅を<b>1秒に3回より多く</b>繰り返すと、発作を起こす人がいる（WCAG 2.3.1）。注意を引くためでも、チカチカさせない。' },
      { name:'読む場所の近くでは動かさない', en:'Keep reading areas calm', desc:'本文や入力欄のすぐ横で何かが動き続けると、目が勝手にそちらへ行く。ずっと動くものは、ヒーローの背景や読み込み中など<b>読まない場所・待っている間</b>に限る。' },
      { name:'「視差効果を減らす」設定では止める', en:'prefers-reduced-motion', desc:'飾りのループは止め、読み込み中の表示は回転をやめて明滅や文字（「読み込み中…」）に替える。', code:'@media (prefers-reduced-motion: reduce) {\n  .marquee .track, .hero::before { animation: none; }\n  .spinner { animation-duration: 3s; }  /* ゆっくりにするか、文字に替える */\n}' },
    ]},
  ]
});
})();
