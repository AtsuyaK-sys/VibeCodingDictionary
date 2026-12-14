/* Python・自動化スクリプト辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   PYC.envRun     … どこに入れて、どれで動かすと動くか
   PYC.pyStr      … 文字列の中の \n や \t が、Python でどう読まれるか
   PYC.renamePlan … ファイル名の一括変更の、変更前と変更後（ぶつかり・使えない文字の検出）
   PYC.table      … 小さな表に「しぼる・まとめる・並べる」をかけた結果と pandas のコード
   PYC.jsonPath   … JSON の場所を Python の書き方にする
   PYC.argHelp    … argparse が自動で作る -h の表示（だいたいの形）
   PYC.logShow    … logging のレベルで、どの記録が出るか
   PYC.parseTb    … Traceback（エラーの記録）を読み解く */
(function(root){
const PYC = {};

/* ---------- 環境：入れた場所と、動かした場所 ---------- */
// installTo: 'none' | 'global' | 'venv'   runWith: 'global' | 'venv' | 'uvrun'
PYC.envRun = function(installTo, runWith){
  const where = runWith === 'global' ? 'global' : 'venv';   // uv run はプロジェクトの .venv で動かす
  if (installTo === 'none') return { ok:false, err:'ModuleNotFoundError', why:'requests をどこにも入れていません。' };
  if (installTo === where) return { ok:true, why:installTo === 'venv' ? 'プロジェクトの環境（.venv）に入れて、同じ環境で動かしました。' : 'パソコン全体の Python に入れて、同じ Python で動かしました（動くが、ほかの作業と混ざりやすい）。' };
  return { ok:false, err:'ModuleNotFoundError', why:installTo === 'global' ? 'パソコン全体の Python に入れたのに、プロジェクトの環境（.venv）で動かしました。' : 'プロジェクトの環境（.venv）に入れたのに、パソコン全体の Python で動かしました。' };
};

// import で書く名前と、入れるときの名前がちがうライブラリ
PYC.PKG = { bs4:'beautifulsoup4', cv2:'opencv-python', PIL:'pillow', yaml:'pyyaml', sklearn:'scikit-learn', dotenv:'python-dotenv', docx:'python-docx', pptx:'python-pptx', dateutil:'python-dateutil', fitz:'pymupdf' };
// 「requests pandas bs4」→ 入れる名前の一覧と、名前を直したもの
PYC.pkgList = function(text){
  const names = String(text).split(/[\s,、]+/).map(s => s.trim()).filter(Boolean), fixed = [];
  const out = names.map(n => { const k = Object.keys(PYC.PKG).find(x => x.toLowerCase() === n.toLowerCase()); if (k){ fixed.push([n, PYC.PKG[k]]); return PYC.PKG[k]; } return n; });
  return { pkgs:[...new Set(out)], fixed };
};
PYC.scriptBlock = function(pkgs){ return ['# /// script', '# dependencies = ['].concat(pkgs.map(p => '#   "' + p + '",'), ['# ]', '# ///']).join('\n'); };

/* ---------- 文字列のエスケープ ---------- */
const ESC = { n:['改行', '\n'], t:['タブ', '\t'], r:['行頭へ戻る', '\r'], a:['ベル', '\x07'], b:['1文字戻る', '\b'], f:['改ページ', '\f'], v:['縦タブ', '\v'], '0':['ヌル文字', '\0'], '\\':['\\ そのもの', '\\'], "'":["' そのもの", "'"], '"':['" そのもの', '"'] };
// lit: 引用符の中身（例 C:\new\table）。raw=true なら r"..."。
// 戻り値 parts:[{t:'text'|'esc'|'warn', s, label}]
PYC.pyStr = function(lit, raw){
  const parts = []; let buf = '';
  const flush = () => { if (buf){ parts.push({ t:'text', s:buf }); buf = ''; } };
  if (raw){ parts.push({ t:'text', s:lit }); return { parts, changed:false, warn:0 }; }
  let changed = false, warn = 0;
  for (let i = 0; i < lit.length; i++){
    const c = lit[i];
    if (c !== '\\' || i === lit.length - 1){ buf += c; continue; }
    const d = lit[i + 1];
    if (d === 'x' && /^[0-9a-fA-F]{2}$/.test(lit.slice(i + 2, i + 4))){ flush(); parts.push({ t:'esc', s:'\\x' + lit.slice(i + 2, i + 4), label:'16進の文字' }); changed = true; i += 3; continue; }
    if ((d === 'u' && /^[0-9a-fA-F]{4}$/.test(lit.slice(i + 2, i + 6))) || (d === 'U' && /^[0-9a-fA-F]{8}$/.test(lit.slice(i + 2, i + 10))) || d === 'N'){ flush(); const n = d === 'u' ? 6 : d === 'U' ? 10 : 2; parts.push({ t:'esc', s:lit.slice(i, i + n), label:'Unicode の文字' }); changed = true; i += n - 1; continue; }
    if (ESC[d]){ flush(); parts.push({ t:'esc', s:'\\' + d, label:ESC[d][0] }); changed = true; i++; continue; }
    flush(); parts.push({ t:'warn', s:'\\' + d, label:'不正（警告）' }); warn++; i++;
  }
  flush(); return { parts, changed, warn };
};

/* ---------- ファイル名の一括変更 ---------- */
const BAD = /[\\/:*?"<>|]/;
const splitExt = (n) => { const i = n.lastIndexOf('.'); return i > 0 ? [n.slice(0, i), n.slice(i)] : [n, '']; };
// rule: {mode:'prefix'|'number'|'replace'|'lower', text, find, repl, start, pad}
PYC.renamePlan = function(files, rule){
  const out = files.map((f, i) => {
    const [stem, ext] = splitExt(f); let to = f;
    if (rule.mode === 'prefix') to = (rule.text || '') + f;
    if (rule.mode === 'number') to = (rule.text || '') + String((+rule.start || 1) + i).padStart(+rule.pad || 3, '0') + ext.toLowerCase();
    if (rule.mode === 'replace') to = rule.find ? f.split(rule.find).join(rule.repl || '') : f;
    if (rule.mode === 'lower') to = stem + ext.toLowerCase();
    return { from:f, to, same:to === f, bad:BAD.test(to) || !to.trim() || /^\./.test(to) && !/^\./.test(f), conflict:false };
  });
  const count = {}; out.forEach(o => { const k = o.to.toLowerCase(); count[k] = (count[k] || 0) + 1; });
  // 上から順に変えるので、まだ変えていない（自分より後ろか、変えない）ファイルの名前と同じならぶつかる
  const orig = out.map(o => o.from.toLowerCase());
  out.forEach((o, i) => { const k = o.to.toLowerCase(); if (o.same) return; if (count[k] > 1 || orig.some((n, j) => n === k && j !== i && (j > i || out[j].same))) o.conflict = true; });
  return { list:out, changes:out.filter(o => !o.same).length, conflicts:out.filter(o => o.conflict).length, bad:out.filter(o => o.bad).length };
};
PYC.renameCode = function(rule){
  const body = {
    prefix:`    new = ${JSON.stringify(rule.text || '')} + p.name`,
    number:`    new = f"${(rule.text || '').replace(/"/g, '')}{i:0${+rule.pad || 3}d}{p.suffix.lower()}"`,
    replace:`    new = p.name.replace(${JSON.stringify(rule.find || '')}, ${JSON.stringify(rule.repl || '')})`,
    lower:'    new = p.stem + p.suffix.lower()',
  }[rule.mode];
  return `from pathlib import Path

folder = Path("photos")
DRY_RUN = True  # まず True で表示だけ。確かめてから False にする

files = sorted(p for p in folder.iterdir() if p.is_file())
for i, p in enumerate(files, start=${+rule.start || 1}):
${body}
    target = p.with_name(new)
    if target.exists() and target != p:
        print("ぶつかるので飛ばす:", p.name, "→", new)
        continue
    print(p.name, "→", new)
    if not DRY_RUN:
        p.rename(target)`;
};

/* ---------- 小さな表の操作（pandas の考え方） ---------- */
// ops: {filter:'店舗名' | '', group:bool, sort:bool, head:bool}
PYC.table = function(rows, ops){
  let r = rows.slice(); const code = ['import pandas as pd', '', 'df = pd.read_csv("sales.csv")'];
  if (ops.filter){ r = r.filter(x => x.store === ops.filter); code.push(`df = df[df["店舗"] == "${ops.filter}"]`); }
  let cols = ['date', 'store', 'item', 'sales'];
  if (ops.group){ const m = new Map(); r.forEach(x => m.set(x.item, (m.get(x.item) || 0) + x.sales)); r = [...m].map(([item, sales]) => ({ item, sales })); cols = ['item', 'sales']; code.push('df = df.groupby("商品", as_index=False)["売上"].sum()'); }
  if (ops.sort){ r.sort((a, b) => b.sales - a.sales); code.push('df = df.sort_values("売上", ascending=False)'); }
  if (ops.head){ r = r.slice(0, 3); code.push('df = df.head(3)'); }
  code.push('df.to_csv("result.csv", index=False, encoding="utf-8-sig")');
  return { rows:r, cols, code:code.join('\n') };
};

/* ---------- JSON の場所 ---------- */
PYC.jsonPath = function(path, varName){ return (varName || 'data') + path.map(k => typeof k === 'number' ? `[${k}]` : `["${k}"]`).join(''); };
PYC.jsonGet = function(obj, path){ return path.reduce((o, k) => o == null ? undefined : o[k], obj); };

/* ---------- argparse の -h の表示 ---------- */
// args: [{name, short, help, kind:'pos'|'flag'|'value'}]
PYC.argHelp = function(prog, args, desc){
  const inv = (a) => a.kind === 'pos' ? a.name : (a.short ? '-' + a.short + ', ' : '') + '--' + a.name + (a.kind === 'value' ? ' ' + a.name.toUpperCase().replace(/-/g, '_') : '');
  const use = (a) => a.kind === 'pos' ? a.name : '[' + (a.short ? '-' + a.short : '--' + a.name) + (a.kind === 'value' ? ' ' + a.name.toUpperCase().replace(/-/g, '_') : '') + ']';
  const opts = args.filter(a => a.kind !== 'pos'), pos = args.filter(a => a.kind === 'pos');
  const usage = 'usage: ' + [prog, '[-h]'].concat(opts.map(use), pos.map(use)).join(' ');
  const all = [{ i:'-h, --help', h:'show this help message and exit' }].concat(opts.map(a => ({ i:inv(a), h:a.help || '' }))), ps = pos.map(a => ({ i:a.name, h:a.help || '' }));
  const maxLen = Math.max(...all.concat(ps).map(x => x.i.length + 2));
  const hp = Math.min(maxLen + 2, 24), w = hp - 4;
  const line = (x) => x.i.length <= w ? '  ' + x.i.padEnd(w) + '  ' + x.h : '  ' + x.i + (x.h ? '\n' + ' '.repeat(hp) + x.h : '');
  const out = [usage, ''];
  if (desc) out.push(desc, '');
  if (ps.length) out.push('positional arguments:', ...ps.map(line), '');
  out.push('options:', ...all.map(line));
  return out.join('\n');
};
PYC.argCode = function(prog, args, desc){
  const L = ['import argparse', '', `parser = argparse.ArgumentParser(description=${JSON.stringify(desc || '')})`];
  args.forEach(a => {
    const h = `help=${JSON.stringify(a.help || '')}`;
    if (a.kind === 'pos') L.push(`parser.add_argument("${a.name}", ${h})`);
    if (a.kind === 'flag') L.push(`parser.add_argument(${a.short ? `"-${a.short}", ` : ''}"--${a.name}", action="store_true", ${h})`);
    if (a.kind === 'value') L.push(`parser.add_argument(${a.short ? `"-${a.short}", ` : ''}"--${a.name}", ${h})`);
  });
  L.push('args = parser.parse_args()');
  return L.join('\n');
};

/* ---------- logging のレベル ---------- */
PYC.LEVELS = ['DEBUG', 'INFO', 'WARNING', 'ERROR', 'CRITICAL'];
PYC.logShow = function(level, msgs){ const n = PYC.LEVELS.indexOf(level); return msgs.map(m => Object.assign({}, m, { shown:PYC.LEVELS.indexOf(m.level) >= n })); };

/* ---------- Traceback を読む ---------- */
const LIB = /site-packages|dist-packages|[\\/]lib[\\/]python\d|[\\/]Lib[\\/]|<frozen |[\\/]\.venv[\\/]|[\\/]uv[\\/]python/i;
PYC.parseTb = function(text){
  const lines = String(text).replace(/\r/g, '').split('\n');
  const frames = []; let last = '';
  for (let i = 0; i < lines.length; i++){
    const m = lines[i].match(/^\s*File "([^"]+)", line (\d+)(?:, in (.+))?/);
    if (m){
      let code = ''; for (let j = i + 1; j < lines.length; j++){ const s = lines[j]; if (!s.trim() || /^\s*File "/.test(s) || /^\S/.test(s)) break; if (/^\s*[\^~\s]+$/.test(s)) continue; code = s.trim(); break; }
      frames.push({ file:m[1], line:+m[2], func:m[3] || '', code, mine:!LIB.test(m[1]) });
      continue;
    }
    if (/^[A-Za-z_][\w.]*(Error|Exception|Warning|Interrupt|Exit)\b/.test(lines[i].trim())) last = lines[i].trim();
  }
  const mm = last.match(/^([\w.]+)(?::\s*(.*))?$/) || [];
  const mine = frames.filter(f => f.mine);
  return { frames, type:mm[1] || '', msg:mm[2] || '', mine:mine[mine.length - 1] || null, lib:frames.length && !frames[frames.length - 1].mine };
};
PYC.HINT = {
  ModuleNotFoundError:'そのライブラリが、今動かしている環境に入っていません。入れた環境と動かした環境が同じかを確かめます。',
  FileNotFoundError:'ファイルの場所がちがいます。「どのフォルダから動かしたか」で、相対パスの基準が変わります。',
  PermissionError:'ファイルが別のアプリ（Excel など）で開かれているか、書き込みの権限がありません。',
  UnicodeDecodeError:'ファイルの文字コードがちがいます。日本語の CSV なら encoding="cp932" か "utf-8-sig" を試します。',
  KeyError:'辞書やデータの列に、その名前がありません。名前の綴り・全角半角・前後の空白を確かめます。',
  IndexError:'リストの範囲の外を指しています。空のリストや、思ったより短いリストを確かめます。',
  TypeError:'値の種類がちがいます（文字と数字を足した、など）。int() や str() で種類をそろえます。',
  ValueError:'種類は合っているが中身が使えない値です（数字に変換できない文字など）。',
  AttributeError:'その値には、その機能（メソッド）がありません。None になっていないかを確かめます。',
  NameError:'その名前の変数や関数がありません。綴りと、定義した場所より前で使っていないかを確かめます。',
  IndentationError:'字下げがずれています。タブと空白が混ざっていないかを確かめます。',
  SyntaxError:'書き方の誤りです。かっこや引用符の閉じ忘れ、: の付け忘れが多いです。',
  ZeroDivisionError:'0 で割っています。割る数が 0 のときの扱いを決めます。',
};
PYC.HINT['requests.exceptions.HTTPError'] = 'Web のサービスがエラーを返しました。状態コード（404・429 など）を見ます。';

root.PYC = PYC;
if (typeof module !== 'undefined') module.exports = PYC;
})(typeof window !== 'undefined' ? window : globalThis);
