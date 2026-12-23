// node xlinks.js <作業フォルダ> [タブ,タブ]
// 実践例集：使った項目（uses）のリンク先が assets/search-index.js にあるかを確かめる。ブラウザは使わない。
//   ✗ … その辞典・タブに、その名前の項目が無い（近い名前を出す）
//   △ … 開いた時に、同じ言葉の別の項目が先にたくさん並ぶ（目当てが4番目より後ろ）。もっと決まった名前の項目へ替えるとよい
// あわせて、1件につき「4つ以上の辞典から、合わせて6〜10項目」「表現集から1つ以上」「段階5〜6」「言い直し2つ」「頼み方は1段階250字まで（表を除く）、表を入れた合計は2,500字ほど」「自分の題材なら（mine）がある」「段階1に中身の表（facts）がある」「段階の名前3字以内」も見る。
//   色と数 … 文（ask・facts・prompt・fixes・recipe・now）の中の色（#rrggbb）と数（px・秒・度・倍・%・回・減衰比）が、CSS か JS の中に本当にあるか。
//            「約」「〜」の付いた数は見ない。計算で決まる数には △ が出ることがある（誤報）。実物を見て合っていればよい
//            画面にあるのに文に出てこない色も、1行にまとめて出す（全部を書く必要はない。主な色のぬけを見つけるため）
const fs = require('fs'), path = require('path'), root = path.resolve(process.argv[2] || '.'), want = (process.argv[3] || '').split(',').filter(Boolean);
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
// 文の中の色と数が、CSS か JS に本当にあるか（260px未満 は max-width:259px なので、1少ない px も見る）
function values(tab, x){
  const read = (f) => { try{ return fs.readFileSync(path.join(root, 'data', f), 'utf8'); }catch(e){ return ''; } }, T = [];
  x.steps.forEach((s, i) => { T.push([`段階${i + 1}`, s.now], [`段階${i + 1}`, s.ask]); (s.facts || []).forEach(([k, v]) => [].concat(v).forEach((y) => T.push([`段階${i + 1}の表「${k}」`, y]))); });
  String(x.prompt || '').split('\n').forEach((y) => T.push(['まとめて頼む文', y])); (x.fixes || []).forEach((f) => T.push(['言い直し', f[1]])); (x.recipe || []).forEach((m) => T.push(['作り方の値', m.join(' ')])); const sample = String(x.code || '').split('\n').filter((y) => /\d/.test(y));
  let css = read(`mx-x-${tab}.css`), js = read(`mx-x-${tab}.js`); T.map((y) => y[1]).concat(sample).filter((y) => y && y.length > 3).sort((a, b) => b.length - a.length).forEach((y) => { js = js.split(y).join(' '); });   // 文そのものは除いて、動く所だけを見る
  const L = css.split('\n').filter((l) => !/mx-x-[a-z]+-\w+/.test(l) || l.includes(x.cls)).join('\n'), code = (L + '\n' + js).toLowerCase(), full = (c) => c.length === 4 ? '#' + [...c.slice(1)].map((k) => k + k).join('') : c;
  const col = new Set((code.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/g) || []).map(full)), num = new Set((code.match(/\d*\.?\d+/g) || []).map(Number)), has = (n) => [...num].some((m) => Math.abs(m - n) < 1e-6), told = new Set();
  for (const [at, y0] of T){ const y = String(y0 || '').toLowerCase();
    for (const c of y.match(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/g) || []){ told.add(full(c)); if (!col.has(full(c))) no(`${at}：色 ${c} が、CSS にも JS にも無い`); }
    for (const m of y.matchAll(/(約|〜)?(減衰比)?(\d+(?:\.\d+)?)(〜)?(px|秒|度|倍|%|回)?/g)){ const [, ya, z, n0, nami, u] = m, n = +n0; if (ya || nami || !(z || u)) continue;
      const ok = has(n) || (u === '%' && (has(n / 100) || has(n / 200) || has(1 - n / 100))) || (u === '秒' && has(n * 1000)) || (u === 'px' && (has(n / 2) || has(n - 1))); if (!ok) hm(`${at}：${z || ''}${n0}${u || ''} が、CSS にも JS にも見つからない（計算で決まる数なら、実物と合っているか見る）「…${y.slice(Math.max(0, m.index - 10), m.index + 12)}…」`); } }
  const rest = [...col].filter((c) => !told.has(c)); if (rest.length) console.log(`  － 画面にあって、文に出てこない色：${rest.join(' ')}`);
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
    it.xs.steps.forEach((s, i) => { const k = s.ask.replace(/\[\[|\]\]/g, '').length; if (k > 250) hm(`段階${i + 1}：頼み方が${k}字（250字まで。細かい値は表へ）`); if (!s.mine) hm(`段階${i + 1}：「自分の題材なら」（mine）が無い`); if (!s.now) no(`段階${i + 1}：now（変わった所）が無い`); if (s.label.length > 3) hm(`段階${i + 1}：名前「${s.label}」が3字より長い（スマホで折れる）`); });
    if (!it.xs.steps[0].facts) no('段階1に、中身の表（facts）が無い'); if (!it.xs.steps.some((s) => /\[\[/.test(s.ask))) hm('自分の題材に替える所の印 [[…]] が、頼む文に無い');
    { const k = [].concat(it.xs.kata || []); if (!k.length) hm('この組み方の型（kata）が無い'); else { if (k.length < 3 || k.length > 4) hm(`この組み方の型（kata）が${k.length}行（3〜4行）`); if (k.some((t) => !/\[\[/.test(t))) hm('この組み方の型（kata）に、[[…]] の無い行がある'); } }
    { const n = (it.xs.asks || []).join('').length; console.log(`  － 段階の文と表の合計 ${n}字・まとめて頼む文 ${it.prompt.length}字`); if (n > 3000) hm(`段階の文と表の合計が${n}字（2,500字ほどに。選ぶ物が多い題材でも3,000字まで）`); }
    if (it.xs.steps.some((s) => /見た目は変えず/.test(s.ask))) hm('「見た目は変えずに」と書いた段階がある。本当に変わらないか');
    values(t.id, it.xs);
  }
}
console.log(`${items}件・✗ ${bad}・△ ${warn}`); process.exit(bad ? 1 : 0);
