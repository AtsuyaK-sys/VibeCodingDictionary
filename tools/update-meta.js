#!/usr/bin/env node
/* 各辞典の「最終更新日」と「関連する辞典」を作り、assets/dict.js の
   /* vd:meta *\/ 〜 /* /vd:meta *\/ の間に書き込む。
   使い方:  node tools/update-meta.js
   辞典を足したとき・中身を直したときに、コミットの前に実行する。
   ・最終更新日 … その辞典の HTML と、読み込む data/*.js（学習コースを含む）を、中身として変えた、いちばん新しいコミットの日付。
                   全ページに共通の変更（HTML の読み込みの行 <script src> / <link>・<meta>、tools/update-heads.js が書く
                   vd:head / vd:noscript の部分）しか変えていないコミットは数えない。2冊以上が読み込む data/*.js（data/levels.js など）も数えない。
                   その辞典だけが読み込む data/*.js の変更は、いつも中身の変更として数える。
                   まだコミットしていない中身の変更があれば、今日の日付。
   ・関連する辞典 … 辞典どうしのリンク（その辞典から張ったリンクと、ほかの辞典から張られたリンク）の数で選ぶ。
                   足りないときは、同じ分野（group）、次に同じ区分の辞典で補う。最大 6 冊。 */
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
const DICT_JS = path.join(root, 'assets/dict.js');

const sb = { console, document:{ documentElement:{ setAttribute(){}, getAttribute(){ return null; }, style:{ setProperty(){} } }, addEventListener(){} }, localStorage:{ getItem:() => null }, addEventListener(){}, matchMedia:() => ({ matches:false, addEventListener(){} }) };
sb.window = sb;
vm.runInNewContext(fs.readFileSync(DICT_JS, 'utf8'), sb);
const VD = sb.VD, DICTS = VD.DICTS, FILES = DICTS.map(d => d.file);

const git = (...a) => execFileSync('git', a, { cwd:root, encoding:'utf8', maxBuffer:256 * 1024 * 1024 }).trim();
const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
const untracked = new Set(git('status', '--porcelain').split('\n').filter(l => l.startsWith('??')).map(l => l.slice(3).trim().replace(/^"|"$/g, '')));

// 全ページに共通の変更として数えない HTML の行（読み込み・<meta>・自動で書く部分）
const SHARED_LINE = /^\s*(?:<script\b[^>]*\bsrc=[^>]*><\/script>|<link\b[^>]*>|<meta\b[^>]*>|<!-- \/?vd:(?:head|noscript) -->|<noscript>.*<\/noscript>)?\s*$/;
// git の -U0 の差分を読み、中身の変更があるか（ファイルごとに見る）
const hasContent = (diff) => {
  let file = null;
  for (const line of diff.split('\n')){
    if (line.startsWith('diff --git')){ file = null; continue; }
    if (line.startsWith('+++ ')){ file = line.slice(4).replace(/^b\//, ''); continue; }
    if (line.startsWith('--- ') || !/^[+-]/.test(line)) continue;
    if (!file || file === '/dev/null' || !file.endsWith('.html')) return true;   // data/*.js・消したファイルは中身の変更
    if (!SHARED_LINE.test(line.slice(1))) return true;
  }
  return false;
};
// 中身として変えた、いちばん新しい日（まだコミットしていない変更も含む）
const contentDate = (files) => {
  if (files.some(f => untracked.has(f)) || hasContent(git('diff', '-U0', 'HEAD', '--', ...files))) return today;
  const log = git('log', '-p', '-U0', '--format=@@commit %cs', '--', ...files);
  for (const part of log.split('@@commit ').slice(1)){
    const nl = part.indexOf('\n');
    if (hasContent(part.slice(nl + 1))) return part.slice(0, nl).trim();
  }
  return git('log', '-1', '--format=%cs', '--', ...files) || today;
};

// 辞典ごとのファイル（HTML ＋ そこから読む data/*.js）
const filesOf = (file) => {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const data = [...html.matchAll(/src="(data\/[^"?]+\.js)/g)].map(m => m[1]).filter(f => fs.existsSync(path.join(root, f)));
  return [file, ...new Set(data)];
};

// 2冊以上の辞典が読み込む data/*.js（data/levels.js など全ページ共通の物）は、どの辞典の最終更新日にも数えない
const useCount = {};
for (const d of DICTS) for (const f of filesOf(d.file).slice(1)) useCount[f] = (useCount[f] || 0) + 1;
const own = (files) => files.filter(f => f.endsWith('.html') || useCount[f] === 1);

const META = {}, links = {};
for (const d of DICTS){
  const fs_ = filesOf(d.file);
  const updated = contentDate(own(fs_));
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
