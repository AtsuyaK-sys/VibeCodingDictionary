// 足した項目の点検。 node B:/Myapp/_review/nx/nx-check.js <ページ名（python など）> …   ブラウザは使わない
const path = require('path'), fs = require('fs'), R = process.env.NXR || 'B:/Myapp/VibeCodingDictionary/.claude/worktrees/git-repository-check-375f85'; process.chdir(R);
const { loadPage, strip } = require(R + '/tools/build-search-index.js'), names = fs.readFileSync(__dirname + '/names.txt', 'utf8').split('\n').map((l) => l.split('\t'));
const key = (s) => strip(s).replace(/[（(].*?[)）]/g, '').replace(/[\s・、。「」]/g, '').toLowerCase(), ENT = /&(amp|lt|gt|quot|nbsp|#\d+);/g;
let bad = 0, all = 0; const seen = new Map();
for (const p of fs.readdirSync('data').filter((f) => /^nx-(?!core)/.test(f)).map((f) => f.slice(3, -3))) if (!process.argv.slice(2).includes(p)) for (const m of fs.readFileSync(`data/nx-${p}.js`, 'utf8').matchAll(/\bname:\s*(['"`])(.*?)\1/g)) seen.set(key(m[2]), p);
for (const page of process.argv.slice(2)){
  const f = page + '.html', errs = [], warn = console.warn, err = console.error; console.warn = console.error = (...a) => errs.push(a.join(' ')); let cfg; try{ cfg = loadPage(f).cfg; }catch(e){ errs.push(e.message); } console.warn = warn; console.error = err;
  const say = (k, t) => { if (k === '✗') bad++; console.log(`${k} ${page}：${t}`); }; errs.forEach((e) => say('✗', e)); if (!cfg){ say('✗', 'ページが読めない'); continue; }
  const src = fs.readFileSync(`data/nx-${page}.js`, 'utf8'); let n = 0, demo = 0, cited = 0; const inPage = new Map();
  if (/\r/.test(src)) say('✗', '改行が CRLF'); if ((process.env.USERNAME && src.includes(process.env.USERNAME)) || /B:[\\/]Myapp|C:[\\/]Users|[\w.+-]+@(gmail|yahoo|outlook)/i.test(src)) say('✗', '個人情報か、PCのフォルダ名が入っている');
  if (/(sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})/.test(src)) say('✗', '本物と同じ形のキーがある');
  for (const t of cfg.tabs) for (const s of t.sections) for (const it of s.items || []){
    const k = key(it.name); if (inPage.has(k) && (it.nx || inPage.get(k).nx)) say('✗', `同じ辞典に同じ名前：${strip(it.name)}`); inPage.set(k, it); if (!it.nx) continue; n++;
    const d = strip(it.desc).replace(ENT, 'x'), tag = `「${strip(it.name)}」`, text = d + ' ' + [].concat(it.prompt || []).join(' ') + (it.meta || []).flat().join(' ');
    if (it.demo != null || it.init) demo++; if (it.source) cited++;
    if (d.length < 40) say('✗', tag + `説明が短い（${d.length}字）`); if (d.length > 260) say('△', tag + `説明が長い（${d.length}字）`); if (!it.en) say('✗', tag + 'en（英語の名前）が無い');
    if (!it.prompt) say('△', tag + '指示例が無い'); else if ([].concat(it.prompt).join('').length < 30) say('△', tag + '指示例が短い');
    if (/\d[\d,.]*\s?(円|ドル|％|%)|\$\d|20[12]\d年|第\d+条|法(?:で|が|の|律)|無料枠|RFC ?\d|WCAG|JIS|ISO|バージョン|v\d/.test(d) && !it.source) say('△', tag + '数字・法律・規格・年があるのに source が無い（例えの数字ならよい）');
    if (it.source && !(Array.isArray(it.source) && it.source.every((x) => Array.isArray(x) && /^https?:/.test(x[1])))) say('✗', tag + "source は [['名前', 'URL']] の形"); if (it.source && !it.checked) say('✗', tag + 'checked が無い');
    for (const x of ['b', 'code', 'a', 'span', 'i']){ const o = (String(it.desc).match(new RegExp(`<${x}[ >]`, 'g')) || []).length, c = (String(it.desc).match(new RegExp(`</${x}>`, 'g')) || []).length; if (o !== c) say('✗', tag + `<${x}> の閉じ忘れ`); }
    for (const m of String(it.desc).matchAll(/href="([\w-]+\.html)/g)) if (!fs.existsSync(m[1])) say('✗', tag + 'リンク先が無い：' + m[1]);
    const o = names.filter((x) => x[2] && key(x[2]) === k && !x[0].startsWith(f)); if (o.length) say('△', tag + '別の辞典に同じ名前：' + o.map((x) => x[0]).join('、')); if (seen.has(k)) say('△', tag + '別の辞典の試作に同じ名前：' + seen.get(k));
  }
  all += n; console.log(`${page}：足した項目 ${n}（動く見本 ${demo}・出典つき ${cited}）`);
}
console.log(`合計 ${all} 項目 ✗ ${bad}`); try{ console.log('時計 ' + fs.readFileSync(__dirname + '/clock.txt', 'utf8').trim()); }catch(e){}
process.exit(bad ? 1 : 0);
