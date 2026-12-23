#!/usr/bin/env node
/* 公開前の自動点検。ネットにつながなくても動く。
   使い方:  node tools/check.js            … 点検して、問題があれば終了コード 1
            node tools/check.js --short    … 説明がない・短い項目の一覧も出す
   確かめること:
   1. DICTS（assets/dict.js）とページのファイルが対応しているか、区分（PARTS）に入っているか、一覧ページの TOC にあるか、
      最終更新日と関連する辞典（META。tools/update-meta.js が書く）がそろっているか
   2. ページの中のリンク・読み込み（href / src）が、リポジトリの中のファイルを指しているか
   3. 各ページに説明文（meta description）とファビコンがあるか。404 以外のページに正式な URL（canonical）があり、そのファイルを指しているか。
      manifest.webmanifest が JSON として読めて、各ページから読み込まれているか
   4. 横断検索のデータ（assets/search-index.js）が、今の項目と合っているか
   5. 説明がない項目・とても短い項目の数（--short で一覧）
   6. 項目の段階（data/levels.js）の指定が、今の項目・節・タブに当たっているか（--levels で辞典ごとの件数）
   7. 学習コース（data/learn/*.js）の形と、課題の答えがそろっているか（tools/check-learn.js）
   8. 札でしぼり込む対応表（window.VD_FACETS。例 data/motion-feel.js）の項目名と札が、今の項目に当たっているか（--facets で札ごとの件数） */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const { loadPage, entriesOf, strip } = require('./build-search-index.js');
let problems = 0;
const bad = (msg) => { problems++; console.log('  ✗ ' + msg); };
const ok = (msg) => console.log('  ✓ ' + msg);

const first = loadPage('glossary.html');
const DICTS = first.dicts;
const htmls = fs.readdirSync(root).filter(f => f.endsWith('.html'));
const NOT_DICT = ['index.html', 'about.html', '404.html', 'progress.html', 'favorites.html'];

console.log('1. 辞典の一覧と区分');
DICTS.forEach(d => {
  if (!fs.existsSync(path.join(root, d.file))) bad(`${d.file}: DICTS にあるがファイルが無い`);
  if (!first.partOf(d)) bad(`${d.file}: group「${d.group}」がどの区分（PARTS）にも入っていない`);
  if (!d.when || !d.use) bad(`${d.file}: when / use が無い`);
});
htmls.filter(f => !NOT_DICT.includes(f)).forEach(f => { if (!DICTS.find(d => d.file === f)) bad(`${f}: ページはあるが DICTS に無い（一覧に出ない）`); });
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
DICTS.forEach(d => { if (!index.includes(`'${d.file}':[`)) bad(`${d.file}: index.html の TOC に無い`); });
if (!problems) ok(`${DICTS.length} 冊すべて、ファイル・区分・TOC がそろっている`);
// 最終更新日と関連する辞典（tools/update-meta.js が書く META）
{
  const before1 = problems, src = fs.readFileSync(path.join(root, 'assets/dict.js'), 'utf8');
  const m = src.match(/\/\* vd:meta \*\/\s*const META = (\{[\s\S]*?\});\s*\/\* \/vd:meta \*\//);
  const META = m ? Function('return ' + m[1])() : null;
  if (!META) bad('assets/dict.js に META（/* vd:meta */）が無い。node tools/update-meta.js を実行する');
  else DICTS.forEach(d => {
    const x = META[d.file];
    if (!x) return bad(`${d.file}: META に無い。node tools/update-meta.js を実行する`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(x.updated || '')) bad(`${d.file}: META の updated の形がおかしい`);
    (x.related || []).forEach(r => { if (r === d.file || !DICTS.find(y => y.file === r)) bad(`${d.file}: 関連する辞典「${r}」が DICTS に無い`); });
  });
  if (problems === before1) ok(`${DICTS.length} 冊すべて、最終更新日と関連する辞典がある`);
}

console.log('2. リポジトリの中へのリンク');
let links = 0, before = problems;
const files = htmls.concat(fs.readdirSync(path.join(root, 'data')).filter(f => /\.(js|css)$/.test(f)).map(f => 'data/' + f), ['assets/dict.js']);
files.forEach(f => {
  const s = fs.readFileSync(path.join(root, f), 'utf8');
  for (const m of s.matchAll(/(?:href|src)=["']([\w./-]+\.(?:html|js|css|svg|png|xml|txt|webmanifest))(?:[#?][^"']*)?["']/g)){
    const target = m[1];
    // data/*.js には見本のコード（style.css・app.js など）があるので、辞典のページ（.html）へのリンクだけ確かめる
    if (f.startsWith('data/') && f.endsWith('.js') && !target.endsWith('.html')) continue;
    if (target.startsWith('/')) continue;
    links++;
    if (!fs.existsSync(path.join(root, target))) bad(`${f}: 「${target}」が見つからない`);
  }
});
if (problems === before) ok(`${links} 本のリンク・読み込みがすべて存在する`);

console.log('3. 説明文・ファビコン・正式な URL・マニフェスト');
before = problems;
const SITE = 'https://atsuyak-sys.github.io/VibeCodingDictionary/';
htmls.forEach(f => {
  const s = fs.readFileSync(path.join(root, f), 'utf8');
  if (!/<meta name="description"/.test(s)) bad(`${f}: meta description が無い（node tools/update-heads.js）`);
  if (!/rel="icon"/.test(s)) bad(`${f}: ファビコンが無い（node tools/update-heads.js）`);
  if (!/<link rel="manifest" href="manifest\.webmanifest">/.test(s)) bad(`${f}: manifest の読み込みが無い（node tools/update-heads.js）`);
  const can = [...s.matchAll(/<link rel="canonical" href="([^"]*)">/g)].map(m => m[1]);
  if (f === '404.html'){ if (can.length) bad(`${f}: どの URL でも出るページなので canonical を付けない`); return; }
  const want = SITE + (f === 'index.html' ? '' : f);
  if (!can.length) bad(`${f}: canonical が無い（node tools/update-heads.js）`);
  else if (can.length > 1) bad(`${f}: canonical が ${can.length} 個ある`);
  else if (can[0] !== want) bad(`${f}: canonical が「${can[0]}」になっている（正しくは「${want}」）`);
});
try {
  const mf = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  if (!mf.name || !mf.start_url || !(mf.icons || []).length) bad('manifest.webmanifest: name・start_url・icons のどれかが無い');
  (mf.icons || []).forEach(i => { if (!fs.existsSync(path.join(root, i.src))) bad(`manifest.webmanifest: アイコン「${i.src}」が見つからない`); });
} catch (e) { bad('manifest.webmanifest が無いか、JSON として読めない（' + e.message.split('\n')[0] + '）'); }
if (problems === before) ok(`${htmls.length} ページすべてにある（canonical は 404 以外の ${htmls.length - 1} ページ）。manifest.webmanifest も読める`);

console.log('4. 横断検索のデータ');
const cur = fs.readFileSync(path.join(root, 'assets/search-index.js'), 'utf8');
const m = /window\.VD_INDEX=(\{[\s\S]*\});/.exec(cur);
const idx = m ? JSON.parse(m[1]) : { e:[] };
let total = 0; const stale = [];
const lvList = [], lvMissing = [], fcList = [];
const shortList = [], howtoBad = [];
DICTS.forEach((d, di) => {
  const { cfg, levels, facets } = loadPage(d.file);
  if (!cfg){ bad(`${d.file}: VD.render が呼ばれない`); return; }
  if (levels) lvList.push([d.file, levels]); else lvMissing.push(d.file);
  if (facets) fcList.push([d.file, facets]);
  // howto は [見出し, 説明] の組。文だけを並べると、画面で1文字ずつに割れる
  if (cfg.howto && !cfg.howto.every(x => Array.isArray(x) && x.length === 2 && x.every(y => typeof y === 'string' && y))) howtoBad.push(d.file);
  const { out } = entriesOf(cfg);
  total += out.length;
  const have = idx.e.filter(e => e[0] === di).length;
  if (have !== out.length) stale.push(`${d.file}（今 ${out.length}・データ ${have}）`);
  (cfg.tabs || []).forEach(tab => (tab.sections || []).forEach(sec => (sec.items || []).forEach(it => {
    const t = strip(it.desc || '');
    if (t.length < 15) shortList.push([d.file, strip(tab.label), strip(it.name || it.en), t.length ? t : '（説明なし）']);
  })));
});
if (stale.length) bad('検索データが古い：' + stale.join('、') + ' → node tools/build-search-index.js');
else ok(`${total} 項目と一致`);

howtoBad.forEach(f => bad(`${f}: 「この辞典の使い方」（howto）は [見出し, 説明] の組で書く`));

console.log('5. 説明がない・短い項目');
const none = shortList.filter(x => x[3] === '（説明なし）').length;
console.log(`  ・説明なし ${none} 項目、15字未満 ${shortList.length - none} 項目（見本や表で伝わる項目もあるので、問題としては数えない）`);
if (process.argv.includes('--short')) shortList.forEach(x => console.log('    ' + x.join(' › ')));

console.log('6. 項目の段階（初心者向け／発展）');
before = problems;
lvMissing.forEach(f => bad(`${f}: 段階を決められない（data/levels.js を読み込んでいない）`));
lvList.forEach(([f, l]) => l.unused.forEach(k => bad(`${f}: data/levels.js の指定「${k}」に当たる項目・節・タブが無い（名前が変わった？）`)));
const lvB = lvList.reduce((a, x) => a + x[1].basic, 0), lvA = lvList.reduce((a, x) => a + x[1].adv, 0);
if (problems === before) ok(`全 ${lvB + lvA} 項目に段階がある（初心者向け ${lvB}・発展 ${lvA}）。data/levels.js の指定はすべて当たっている`);
if (process.argv.includes('--levels')) lvList.forEach(([f, l]) => console.log(`    ${f.padEnd(24)} 初心者向け ${String(l.basic).padStart(4)} ・発展 ${String(l.adv).padStart(4)}`));

if (fs.existsSync(path.join(__dirname, 'check-learn.js'))){
  console.log('7. 学習コース');
  const r = require('./check-learn.js').run(); problems += r;
}
console.log('8. 札でしぼり込む（手ざわり・用途など）');
before = problems;
fcList.forEach(([f, x]) => {
  if (!fs.readFileSync(path.join(root, f), 'utf8').includes('href="assets/facet.css"')) bad(`${f}: 札を使っているのに assets/facet.css を読み込んでいない`);
  x.unused.forEach(k => bad(`${f}: 札の対応表の項目「${k}」が見つからない（名前が変わった？）`));
  x.unknown.forEach(k => bad(`${f}: 札の対応表に、組に無い札がある（${k}）`));
  Object.keys(x.per).forEach(t => { if (!x.per[t]) bad(`${f}: 札「${t}」の項目が 1 件も無い`); });
});
if (problems === before) ok(fcList.length ? fcList.map(([f, x]) => `${f} の ${x.hit} 項目に札がある`).join('、') + '。対応表の名前と札はすべて当たっている' : '札の対応表のある辞典はない');
if (process.argv.includes('--facets')) fcList.forEach(([f, x]) => console.log('    ' + f + '  ' + Object.keys(x.per).map(t => t + ' ' + x.per[t]).join('・')));

console.log(problems ? `\n${problems} 件の問題があります。` : '\n問題はありませんでした。');
process.exit(problems ? 1 : 0);
