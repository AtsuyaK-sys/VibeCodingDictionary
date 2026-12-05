#!/usr/bin/env node
/* 辞典のページに学習コースをつなぐ。
   使い方:  node tools/add-learn.js <辞典名>      例: node tools/add-learn.js color-typography
   - <辞典名>.html に assets/learn.css・data/learn/<辞典名>.css（あれば）・assets/learn.js・data/learn/<辞典名>.js の読み込みを足す
   - assets/dict.js の DICTS のその辞典の行に learn:<段階の数> を書く（data/learn/<辞典名>.js の段階の数を数える） */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const id = process.argv[2];
if (!id){ console.error('辞典名を指定してください'); process.exit(1); }
const jsf = path.join(root, 'data/learn', id + '.js'), cssf = path.join(root, 'data/learn', id + '.css');
let def = null; vm.runInNewContext(fs.readFileSync(jsf, 'utf8'), { LEARN:{ course:(d) => { def = d; } }, window:{}, console });
const N = def.stages.length;
const hf = path.join(root, id + '.html'); let html = fs.readFileSync(hf, 'utf8');
if (!html.includes('assets/learn.css')){
  const links = '<link rel="stylesheet" href="assets/learn.css">' + (fs.existsSync(cssf) ? `\n<link rel="stylesheet" href="data/learn/${id}.css">` : '');
  html = html.replace(/(<link rel="stylesheet" href="[^"]+">\n)(?![\s\S]*<link rel="stylesheet")/, `$1${links}\n`);
}
if (!html.includes('assets/learn.js')) html = html.replace('<script src="assets/dict.js"></script>\n', `<script src="assets/dict.js"></script>\n<script src="assets/learn.js"></script>\n<script src="data/learn/${id}.js"></script>\n`);
fs.writeFileSync(hf, html);
const df = path.join(root, 'assets/dict.js'); let dj = fs.readFileSync(df, 'utf8');
const re = new RegExp(`(\\{ file:'${id}\\.html',[^\\n]*?)(, learn:\\d+)?( \\},)\\n`);
if (!re.test(dj)){ console.error('DICTS に ' + id + '.html の行が見つかりません'); process.exit(1); }
dj = dj.replace(re, `$1, learn:${N}$3\n`);
fs.writeFileSync(df, dj);
console.log(`${id}: ${N} 段階のコースをつなぎました。`);
