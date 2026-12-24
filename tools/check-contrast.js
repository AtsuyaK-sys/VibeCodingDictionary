#!/usr/bin/env node
/* 辞典の色（DICTS の accent と PARTS の color）と、共通の文字色が、
   明るい画面・暗い画面で 4.5:1 以上になっているかを計算で確かめる。
   使い方:  node tools/check-contrast.js   （問題があると終了コード 1） */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const sb = { console, document:{ documentElement:{ setAttribute(){}, getAttribute(){ return null; }, style:{ setProperty(){} } }, addEventListener(){} }, localStorage:{ getItem:() => null }, addEventListener(){}, matchMedia:() => ({ matches:false }), location:{ pathname:'/x.html', protocol:'file:' } };
sb.window = sb;
vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/dict.js'), 'utf8'), sb);
const VD = sb.VD;
const LIGHT = ['#ffffff', '#f3f5f7', '#f6f5f1', '#f7f8fa'], DARK = ['#15181c', '#1b1f24', '#20252b', '#16171b', '#0e0f12', '#121417'];
vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/covers.js'), 'utf8'), sb);
let bad = 0;
const need = (what, fg, bg, min = 4.5) => { const r = VD.contrast(fg, bg); if (r < min){ bad++; console.log(`  ✗ ${what}: ${fg} / ${bg} = ${r.toFixed(2)}`); } };
VD.DICTS.forEach(d => {
  const t = VD.tone(d.accent);
  LIGHT.forEach(b => need(d.file + ' 文字（明）', t.l, b));
  DARK.forEach(b => need(d.file + ' 文字（暗）', t.d, b));
  need(d.file + ' 色の上の文字（明）', t.inkL, t.l); need(d.file + ' 色の上の文字（暗）', t.inkD, t.d);
});
// 表紙（covers.js）：地の色の上の題名と、その色から作るリンク・選択中の色
VD.DICTS.forEach(d => {
  const c = VD.coverOf(d.file); if (!c){ bad++; console.log(`  ✗ ${d.file}: assets/covers.js に表紙が無い`); return; }
  need(d.file + ' 表紙の題名', c.i, c.g); need(d.file + ' 表紙の色の文字（紙の上）', c.a, '#ffffff');
  const t = VD.tone(c.a);
  LIGHT.forEach(b => need(d.file + ' 表紙の色の文字（明）', t.l, b)); DARK.forEach(b => need(d.file + ' 表紙の色の文字（暗）', t.d, b));
  need(d.file + ' 表紙の色の上の文字（明）', t.inkL, t.l); need(d.file + ' 表紙の色の上の文字（暗）', t.inkD, t.d);
});
VD.PARTS.forEach(p => need('区分の印 ' + p.label, '#ffffff', p.color));
// dict.css の共通の文字色
const css = fs.readFileSync(path.join(root, 'assets/dict.css'), 'utf8');
const tok = (name, dark) => { const blk = dark ? css.split(':root[data-theme="dark"]')[1] : css.split('@media')[0]; const m = new RegExp('--' + name + ':(#[0-9a-f]{6})').exec(blk); return m && m[1]; };
['muted', 'faint', 'ok', 'warn', 'bad'].forEach(n => {
  LIGHT.forEach(b => need('--' + n + '（明）', tok(n), b));
  const dk = tok(n, true); if (dk) DARK.forEach(b => need('--' + n + '（暗）', dk, b));
});
// 項目の段階の札（初心者向け）：--ok の文字を、--ok を 8% まぜた背景に置く（dict.css の .lv-tag.lv-basic）
const mix = (a, b, t) => '#' + [0, 2, 4].map(i => { const x = parseInt(a.slice(1 + i, 3 + i), 16), y = parseInt(b.slice(1 + i, 3 + i), 16); return Math.round(x + (y - x) * t).toString(16).padStart(2, '0'); }).join('');
need('段階の札（明）', tok('ok'), mix('#ffffff', tok('ok'), .08)); need('段階の札（暗）', tok('ok', true), mix('#16171b', tok('ok', true), .08));
console.log(bad ? `${bad} 件が 4.5:1 未満です。` : `すべて 4.5:1 以上です（辞典 ${VD.DICTS.length} 冊・区分 ${VD.PARTS.length}・共通の文字色）。`);
process.exit(bad ? 1 : 0);
