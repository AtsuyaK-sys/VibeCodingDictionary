#!/usr/bin/env node
/* 各ページの <head> に、説明文・SNS共有用の情報（OGP）・ファビコン・正式な URL（canonical）・
   ホーム画面に入れるための設定（manifest.webmanifest への読み込み）を書き込み、
   <body> の最初に JavaScript が使えないときの案内（noscript）を書き込む。
   中身は assets/dict.js の DICTS（title・desc）から作る。
   使い方:  node tools/update-heads.js
   辞典を足したとき・説明を変えたときに実行し、変わったページをコミットする。
   sitemap.xml・robots.txt・manifest.webmanifest も作り直す。
   書き込む場所は <!-- vd:head --> 〜 <!-- /vd:head --> と <!-- vd:noscript --> 〜 <!-- /vd:noscript --> の間（無ければ作る）。 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
// GitHub Pages で公開したときの URL（Settings → Pages を有効にするとこの形になる）
const SITE = 'https://atsuyak-sys.github.io/VibeCodingDictionary/';
// ページの正式な URL（index.html はフォルダの URL。sitemap.xml・og:url・canonical で同じ物を使う）
const urlOf = (file) => SITE + (file === 'index.html' ? '' : file);
// ブラウザの枠の色（<meta name="theme-color"> と manifest の theme_color）。紙の色。辞典のページでは assets/dict.js が表紙の色に替える
const THEME = '#ffffff';

const sb = { console, document:{ documentElement:{ setAttribute(){}, getAttribute(){ return null; }, style:{ setProperty(){} } }, addEventListener(){} }, localStorage:{ getItem:() => null }, addEventListener(){}, matchMedia:() => ({ matches:false }), location:{ pathname:'/x.html', protocol:'file:' } };
sb.window = sb;
vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/dict.js'), 'utf8'), sb);
const VD = sb.VD;
const esc = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

const EXTRA_PAGES = {
  'index.html': { title:'Vibe Coding 辞典', desc:'AI初心者が、AIに作りたいものを頼むための「名前・動く見本・指示文」を集めた日本語の辞典集。デザイン・動き・UI・エラー・公開のしかたなど全' + VD.DICTS.length + '冊。' },
  'about.html': { title:'この辞典について | Vibe Coding 辞典', desc:'Vibe Coding 辞典の作り方（AIの利用と人の確認の範囲）、確認の程度、誤りの知らせ方、学習の記録の保存のしかた、ライセンス。' },
  'progress.html': { title:'学習の記録 | Vibe Coding 辞典', desc:'学習コースの進み具合。記録はこのブラウザの中にだけ保存されます。書き出し・読み込み・削除もここでできます。' },
  'favorites.html': { title:'お気に入り | Vibe Coding 辞典', desc:'各辞典の項目で ☆ を押した「お気に入り」を、辞典ごとにまとめたページ。お気に入りはこのブラウザの中にだけ保存されます。書き出し・読み込み・削除もここでできます。' },
  '404.html': { title:'ページが見つかりません | Vibe Coding 辞典', desc:'お探しのページは見つかりませんでした。' },
};
function infoOf(file){
  if (EXTRA_PAGES[file]) return EXTRA_PAGES[file];
  const d = VD.DICTS.find(x => x.file === file);
  if (!d) return null;
  return { title:d.title + ' | Vibe Coding 辞典', desc:d.title + '。' + d.desc, dict:d };
}
function headBlock(file, info){
  const desc = esc(cut(info.desc.replace(/<[^>]+>/g, ''), 150));
  return [
    '<!-- vd:head -->',
    `<meta name="description" content="${desc}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Vibe Coding 辞典">`,
    `<meta property="og:title" content="${esc(info.title)}">`,
    `<meta property="og:description" content="${desc}">`,
    `<meta property="og:url" content="${urlOf(file)}">`,
    `<meta property="og:image" content="${SITE}assets/og.png">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="theme-color" content="${file === '404.html' ? '#d63d22' : THEME}">`,
    `<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">`,
    `<link rel="manifest" href="manifest.webmanifest">`,
    // 404.html はどの URL でも出るページなので、正式な URL を付けない
    ...(file === '404.html' ? [] : [`<link rel="canonical" href="${urlOf(file)}">`]),
    '<!-- /vd:head -->',
  ].join('\n');
}
function noscriptBlock(info){
  return ['<!-- vd:noscript -->',
    `<noscript><div class="noscript"><h1>${esc(info.title.replace(/ \| Vibe Coding 辞典$/, ''))}</h1><p>${esc(info.desc)}</p><p>この辞典は、見本や項目を JavaScript で表示しています。ブラウザの設定で JavaScript を有効にしてから、もう一度開いてください。</p><p><a href="index.html">辞典の一覧へ</a>・<a href="about.html">この辞典について</a></p></div></noscript>`,
    '<!-- /vd:noscript -->'].join('\n');
}
let changed = 0;
fs.readdirSync(root).filter(f => f.endsWith('.html')).forEach(file => {
  const info = infoOf(file);
  if (!info){ console.warn('  ? 情報が無いページ: ' + file); return; }
  const fp = path.join(root, file); let html = fs.readFileSync(fp, 'utf8'); const before = html;
  const hb = headBlock(file, info);
  if (/<!-- vd:head -->[\s\S]*?<!-- \/vd:head -->/.test(html)) html = html.replace(/<!-- vd:head -->[\s\S]*?<!-- \/vd:head -->/, hb);
  else html = html.replace(/(<title>[^<]*<\/title>\n?)/, `$1${hb}\n`);
  if (!/vd:nojs/.test(html)){
    const nb = noscriptBlock(info);
    if (/<!-- vd:noscript -->[\s\S]*?<!-- \/vd:noscript -->/.test(html)) html = html.replace(/<!-- vd:noscript -->[\s\S]*?<!-- \/vd:noscript -->/, nb);
    else html = html.replace(/<body([^>]*)>\n?/, `<body$1>\n${nb}\n`);
  }
  if (html !== before){ fs.writeFileSync(fp, html); changed++; }
});
console.log(`${changed} ページを更新しました。`);

// サイトマップ（検索エンジン向けのページ一覧）と robots.txt も作り直す
const pages = fs.readdirSync(root).filter(f => f.endsWith('.html') && f !== '404.html').sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a.localeCompare(b)));
fs.writeFileSync(path.join(root, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + pages.map(f => `  <url><loc>${urlOf(f)}</loc></url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
console.log(`sitemap.xml（${pages.length} ページ）と robots.txt を書きました。`);

// ホーム画面にアプリのように入れるための設定（Web アプリのマニフェスト）。オフラインで動かすしくみ（Service Worker）は作らない。
// start_url・scope は manifest.webmanifest の場所からの相対で書く（公開先では /VibeCodingDictionary/ になる）
const manifest = {
  name: 'Vibe Coding 辞典',
  short_name: 'Vibe辞典',
  description: EXTRA_PAGES['index.html'].desc,
  lang: 'ja',
  id: './',
  start_url: './',
  scope: './',
  display: 'standalone',
  theme_color: THEME,
  background_color: '#ffffff',
  icons: [
    { src: 'assets/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
    { src: 'assets/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
};
fs.writeFileSync(path.join(root, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2) + '\n');
console.log('manifest.webmanifest を書きました。');
