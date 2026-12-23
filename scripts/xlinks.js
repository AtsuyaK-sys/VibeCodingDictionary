// node xlinks.js <作業フォルダ> [タブ,タブ]
// 実践例集：使った項目（uses）のリンク先が assets/search-index.js にあるかを確かめる。ブラウザは使わない。
//   ✗ … その辞典・タブに、その名前の項目が無い（近い名前を出す）
//   △ … 開いた時に、同じ言葉の別の項目が先にたくさん並ぶ（目当てが4番目より後ろ）。もっと決まった名前の項目へ替えるとよい
// あわせて、1件につき「4つ以上の辞典から、合わせて6〜10項目」「表現集から1つ以上」「段階5〜6」「言い直し2つ」「1段階の頼み方2〜4文」「段階の名前3字以内」も見る。
const path = require('path'), root = path.resolve(process.argv[2] || '.'), want = (process.argv[3] || '').split(',').filter(Boolean);
const { loadPage, strip } = require(path.join(root, 'tools/build-search-index.js'));
global.window = {}; require(path.join(root, 'assets/search-index.js')); const I = window.VD_INDEX;
const bare = (s) => String(s == null ? '' : s).replace(/<[^>]+>/g, ' '), norm = (s) => bare(s).toLowerCase().normalize('NFKC'), pages = {};
// 辞典のページの検索（?q=名前）と同じ数え方で、何件出て、目当てが何番目かを調べる
function rank(file, name){
  const cfg = pages[file] || (pages[file] = loadPage(file).cfg), q = norm(name).split(/\s+/).filter(Boolean); let n = 0, at = 0;
  cfg.tabs.forEach((t) => (t.sections || []).forEach((s) => {
    (s.items || []).forEach((it) => { const x = norm([it.name, it.en, it.desc, (it.tags || []).join(' '), [].concat(it.prompt || []).join(' '), it.search || '', (it.meta || []).map((m) => m.join(' ')).join(' '), (it.recipe || []).map((m) => m.join(' ')).join(' '), it.reduce || ''].join(' ')); if (q.every((w) => x.includes(w))){ n++; if (!at && strip(it.name) === name) at = n; } });
    ((s.table || {}).rows || []).forEach((r) => { if (q.every((w) => norm(r.join(' ')).includes(w))){ n++; if (!at && strip(r[0]) === name) at = n; } });
  }));
  return [n, at];
}
const { cfg } = loadPage('showcase.html'); let bad = 0, warn = 0, items = 0;
const no = (m) => { bad++; console.log('  ✗ ' + m); }, hm = (m) => { warn++; console.log('  △ ' + m); };
for (const t of cfg.tabs){
  if (want.length && !want.includes(t.id)) continue;
  for (const it of (t.sections || []).flatMap((s) => s.items || [])){
    if (!it.xs){ console.log(`■ ${t.id}「${strip(it.name)}」`); no('XS.item で作っていない'); continue; }
    items++; const uses = it.xs.steps.flatMap((s, i) => s.uses.map((u) => ({ i:i + 1, u }))), dicts = new Set(uses.map((x) => x.u[0].split('/')[0]));
    console.log(`■ ${t.id}「${strip(it.name)}」 ${uses.length}項目・${dicts.size}辞典`);
    for (const { i, u } of uses){
      const [f, tab] = u[0].split('/'), file = f + '.html', di = I.dicts.findIndex((d) => d[0] === file);
      if (di < 0){ no(`段階${i}：${file} という辞典が無い`); continue; }
      const ti = I.dicts[di][4].findIndex((x) => x[0] === tab), all = I.e.filter((e) => e[0] === di), hit = all.filter((e) => e[2] === u[1]);
      if (!hit.length){ no(`段階${i}：${file} に「${u[1]}」が無い。近い名前：${all.filter((e) => [...new Set(u[1])].filter((c) => e[2].includes(c)).length > u[1].length * .6).slice(0, 4).map((e) => e[2]).join('／') || 'なし'}`); continue; }
      if (!hit.some((e) => e[1] === ti)){ no(`段階${i}：「${u[1]}」は ${f}/${tab} でなく ${hit.map((e) => f + '/' + I.dicts[di][4][e[1]][0]).join('・')} にある`); continue; }
      const [n, at] = rank(file, u[1]); (at && at <= 3 ? (m) => console.log('  ✓ ' + m) : hm)(`段階${i}：${I.dicts[di][1]}「${u[1]}」 開くと${n}件、目当ては${at || '?'}番目`);
      if (!u[2] || !u[3]) no(`段階${i}：「${u[1]}」に、使った所の説明か、場所（CSSセレクタ）が無い`);
    }
    if (dicts.size < 4) no(`使った辞典が${dicts.size}つ（4つ以上）`);
    if (uses.length < 6 || uses.length > 10) no(`使った項目が${uses.length}（6〜10）`);
    if (![...dicts].some((d) => /^motion-(machines|creatures|signals|3d|design)$/.test(d))) no('表現集の項目が無い（1つ以上）');
    if (it.xs.steps.length < 5 || it.xs.steps.length > 6) no(`段階が${it.xs.steps.length}（5〜6）`);
    if ((it.xs.fixes || []).length !== 2) no('言い直しが2つでない');
    it.xs.steps.forEach((s, i) => { const k = (s.ask.replace(/「[^」]*」|（[^）]*）/g, '').match(/[。？]/g) || []).length; if (k < 2 || k > 4) hm(`段階${i + 1}：頼み方が${k}文`); if (!s.now) no(`段階${i + 1}：now（変わった所）が無い`); if (s.label.length > 3) hm(`段階${i + 1}：名前「${s.label}」が3字より長い（スマホで折れる）`); });
  }
}
console.log(`${items}件・✗ ${bad}・△ ${warn}`); process.exit(bad ? 1 : 0);
