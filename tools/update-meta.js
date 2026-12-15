#!/usr/bin/env node
/* 各辞典の「最終更新日」と「関連する辞典」を作り、assets/dict.js の
   /* vd:meta *\/ 〜 /* /vd:meta *\/ の間に書き込む。
   使い方:  node tools/update-meta.js
   辞典を足したとき・中身を直したときに、コミットの前に実行する。
   ・最終更新日 … その辞典の HTML と、読み込む data/*.js（学習コースを含む）の、いちばん新しいコミットの日付。
                   まだコミットしていない変更があれば、今日の日付。
   ・関連する辞典 … 辞典どうしのリンク（その辞典から張ったリンクと、ほかの辞典から張られたリンク）の数で選ぶ。
                   足りないときは、同じ分野（group）、次に同じ区分の辞典で補う。最大 6 冊。 */
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const DICT_JS = path.join(root, 'assets/dict.js');

const sb = { console, document:{ documentElement:{ setAttribute(){}, getAttribute(){ return null; }, style:{ setProperty(){} } }, addEventListener(){} }, localStorage:{ getItem:() => null }, addEventListener(){}, matchMedia:() => ({ matches:false, addEventListener(){} }) };
sb.window = sb;
vm.runInNewContext(fs.readFileSync(DICT_JS, 'utf8'), sb);
const VD = sb.VD, DICTS = VD.DICTS, FILES = DICTS.map(d => d.file);

const git = (...a) => execFileSync('git', a, { cwd:root, encoding:'utf8' }).trim();
const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
const dirty = new Set(git('status', '--porcelain').split('\n').filter(Boolean).map(l => l.slice(3).trim().replace(/^"|"$/g, '')));

// 辞典ごとのファイル（HTML ＋ そこから読む data/*.js）
const filesOf = (file) => {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const data = [...html.matchAll(/src="(data\/[^"?]+\.js)/g)].map(m => m[1]).filter(f => fs.existsSync(path.join(root, f)));
  return [file, ...new Set(data)];
};

const META = {}, links = {};
for (const d of DICTS){
  const fs_ = filesOf(d.file);
  const updated = fs_.some(f => dirty.has(f)) ? today : (git('log', '-1', '--format=%cs', '--', ...fs_) || today);
  META[d.file] = { updated };
  // この辞典からほかの辞典へのリンク（学習コースは除く。本文の中のリンクだけを数える）
  const out = {};
  for (const f of fs_.filter(f => !f.startsWith('data/learn/'))){
    const s = fs.readFileSync(path.join(root, f), 'utf8');
    for (const m of s.matchAll(/href=\\?["']([a-z0-9-]+\.html)(?:#[^"'\\]*)?\\?["']/g)){
      const t = m[1];
      if (t !== d.file && FILES.includes(t)) out[t] = (out[t] || 0) + 1;
    }
  }
  links[d.file] = out;
}
for (const d of DICTS){
  const score = {};
  for (const t of FILES){
    if (t === d.file) continue;
    const s = Math.min(links[d.file][t] || 0, 5) + Math.min(links[t][d.file] || 0, 5);
    if (s) score[t] = s;
  }
  const order = (a, b) => score[b] - score[a] || FILES.indexOf(a) - FILES.indexOf(b);
  const rel = Object.keys(score).sort(order).slice(0, 6);
  for (const x of DICTS) if (rel.length < 3 && x.group === d.group && x.file !== d.file && !rel.includes(x.file)) rel.push(x.file);
  // それでも足りなければ、同じ区分（PARTS）の辞典で補う
  for (const x of DICTS) if (rel.length < 3 && VD.partOf(x) === VD.partOf(d) && x.file !== d.file && !rel.includes(x.file)) rel.push(x.file);
  META[d.file].related = rel;
}

const body = 'const META = {\n' + DICTS.map(d => `  '${d.file}':{ updated:'${META[d.file].updated}', related:[${META[d.file].related.map(r => `'${r}'`).join(', ')}] },`).join('\n') + '\n};';
let src = fs.readFileSync(DICT_JS, 'utf8');
const re = /\/\* vd:meta \*\/[\s\S]*?\/\* \/vd:meta \*\//;
if (!re.test(src)) { console.error('assets/dict.js に /* vd:meta */ 〜 /* /vd:meta */ がありません'); process.exit(1); }
const next = src.replace(re, `/* vd:meta */\n${body}\n/* /vd:meta */`);
if (next !== src){ fs.writeFileSync(DICT_JS, next); console.log(`assets/dict.js の META を書き直しました（${DICTS.length} 冊）。`); }
else console.log(`META は最新です（${DICTS.length} 冊）。`);
const few = DICTS.filter(d => META[d.file].related.length < 3).map(d => d.file);
if (few.length) console.log('関連する辞典が 3 冊より少ない辞典: ' + few.join(', '));
