#!/usr/bin/env node
/* 学習コース（data/learn/*.js）の点検。ネット不要。
   使い方:  node tools/check-learn.js       （tools/check.js からも呼ばれる）
   確かめること:
   - DICTS の learn（段階の数）と、コースの段階の数が同じか。4〜6段階か
   - 「読む所」のタブ id が、その辞典に本当にあるか
   - 課題の答えが判定できるか（選択肢の番号が範囲内か、text の例が正解になり、まちがいの例が正解にならないか）
   - 段階ごとに見た目の変化（fx か、コースの CSS の [data-learn-upto~="段階"]）があるか。fx の名前が learn.css にあるか
   - ページの HTML が learn.css・learn.js・コースのファイルを読み込んでいるか */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');

function run(){
  let bad = 0;
  const no = (m) => { bad++; console.log('  ✗ ' + m); };
  const { loadPage, strip } = require('./build-search-index.js');
  const first = loadPage('glossary.html');
  const DICTS = first.dicts;
  const css = fs.readFileSync(path.join(root, 'assets/learn.css'), 'utf8');
  const FX = new Set([...css.matchAll(/data-learn-fx~="([a-z-]+)"/g)].map(m => m[1]));
  // learn.js の判定の関数を、画面なしで読み込む
  const sb = { console, document:{ documentElement:{ setAttribute(){}, classList:{ add(){}, remove(){} } }, dispatchEvent(){}, cookie:'' }, localStorage:{ getItem:() => null, setItem(){} }, location:{ pathname:'/x.html', protocol:'file:' }, matchMedia:() => ({ matches:false }), CustomEvent:function(){}, setTimeout, clearTimeout };
  sb.window = sb;
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/learn.js'), 'utf8'), sb);
  const LEARN = sb.LEARN;
  const dir = path.join(root, 'data/learn');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.js')) : [];
  let total = 0;
  files.forEach(f => {
    const id = f.replace(/\.js$/, ''), defs = [];
    const ctx = { console, LEARN:{ course:(d) => defs.push(d) }, window:{} };
    ctx.window.LEARN = ctx.LEARN;
    try{ vm.runInNewContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx); }catch(e){ no(`${f}: 読み込めない（${e.message}）`); return; }
    const c = defs[0];
    if (!c || c.id !== id){ no(`${f}: LEARN.course({ id:'${id}' }) が無い`); return; }
    const d = DICTS.find(x => x.file === id + '.html');
    if (!d){ no(`${f}: DICTS に ${id}.html が無い`); return; }
    const N = c.stages.length; total += N;
    if (N < 4 || N > 6) no(`${id}: 段階は4〜6にする（今 ${N}）`);
    if (d.learn !== N) no(`${id}: DICTS の learn（${d.learn}）と段階の数（${N}）がちがう`);
    const { cfg } = loadPage(d.file);
    const tabs = new Set((cfg && cfg.tabs || []).map(t => t.id));
    const ccss = fs.existsSync(path.join(dir, id + '.css')) ? fs.readFileSync(path.join(dir, id + '.css'), 'utf8') : '';
    c.stages.forEach((s, i) => {
      const k = i + 1, at = `${id} 段階${k}`;
      if (!s.title || !s.change) no(`${at}: title と change（変わる所）が必要`);
      (s.read || []).forEach(r => { if (!tabs.has(r[1])) no(`${at}: 読む所のタブ「${r[1]}」が辞典に無い`); });
      if (!s.read || !s.read.length) no(`${at}: 読む所（read）が無い`);
      (s.fx || []).forEach(x => { if (!FX.has(x)) no(`${at}: fx「${x}」が learn.css に無い`); });
      if (!(s.fx && s.fx.length) && !ccss.includes(`data-learn-upto~="${k}"`)) no(`${at}: 見た目の変化（fx か、${id}.css の [data-learn-upto~="${k}"]）が無い`);
      const t = s.task || {};
      if (t.type === 'choice'){ if (!(t.answer >= 0 && t.answer < t.options.length)) no(`${at}: answer が選択肢の範囲外`); if (LEARN.judge(t, (t.answer + 1) % t.options.length) === true) no(`${at}: まちがいの選択肢が正解になる`); }
      else if (t.type === 'multi'){ if (!t.answer.length || t.answer.some(a => a < 0 || a >= t.options.length)) no(`${at}: answer が選択肢の範囲外`); if (LEARN.judge(t, []) === true) no(`${at}: 何も選ばないで正解になる`); }
      else if (t.type === 'order'){ if (t.items.length < 3) no(`${at}: 並べかえは3つ以上`); if (LEARN.judge(t, t.items.map((_, j) => j).reverse()) === true) no(`${at}: 逆の順で正解になる`); }
      else if (t.type === 'text'){
        if (LEARN.judge(t, t.example) !== true) no(`${at}: 正解の例（example）が正解にならない`);
        (t.wrong || ['']).forEach(w => { if (LEARN.judge(t, w) === true) no(`${at}: まちがいの例「${w}」が正解になる`); });
      } else no(`${at}: 課題の種類（task.type）が分からない`);
      if (!t.q || !t.explain) no(`${at}: 問い（q）と解説（explain）が必要`);
    });
    const html = fs.readFileSync(path.join(root, d.file), 'utf8');
    ['assets/learn.css', 'assets/learn.js', 'data/learn/' + id + '.js'].concat(ccss ? ['data/learn/' + id + '.css'] : []).forEach(x => { if (!html.includes(x)) no(`${d.file}: ${x} を読み込んでいない`); });
  });
  DICTS.filter(d => d.learn && !files.includes(d.file.replace('.html', '.js'))).forEach(d => no(`${d.file}: DICTS に learn があるのにコースのファイルが無い`));
  if (!bad) console.log(`  ✓ ${files.length} 冊のコース（合わせて ${total} 段階）`);
  return bad;
}
module.exports = { run };
if (require.main === module) process.exit(run() ? 1 : 0);
