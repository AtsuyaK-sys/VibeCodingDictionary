/* AIエージェント活用辞典 — 計算のしくみ（画面なしでも動く。node でも読み込める）
   権限ルールの判定、CLAUDE.md の読み込み、フックの matcher、MCP の追加コマンド、スキルの選ばれ方（模型）。
   どれも Claude Code の公式ドキュメント（2026年12月時点）の説明を、見本用に小さくしたものです。 */
(function(root){
'use strict';

/* ---- 権限ルール ----
   ルールは「道具の名前」か「道具の名前(指定)」。例: Bash(npm run *)・Read(./.env)・WebFetch(domain:example.com)・mcp__github__（星） */
const globRe = (p, sep) => {
  let s = '';
  for (let i = 0; i < p.length; i++){
    const c = p[i];
    if (c === '*'){
      if (p[i + 1] === '*'){ s += '.*'; i++; if (p[i + 1] === '/') i++; }
      else s += sep ? '[^/]*' : '.*';
    } else s += c.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
  }
  return s;
};
function parseRule(r){
  const m = String(r).trim().match(/^([A-Za-z_][\w*-]*)(?:\(([\s\S]*)\))?$/);
  return m ? { tool:m[1], spec:m[2] === undefined ? null : m[2].trim() } : null;
}
// call: { tool:'Bash', arg:'npm run test' }。arg はコマンド・ファイルのパス・URL
function ruleMatch(rule, call){
  const r = typeof rule === 'string' ? parseRule(rule) : rule;
  if (!r || !call) return false;
  if (!new RegExp('^' + globRe(r.tool, false) + '$').test(call.tool)) return false;
  if (r.spec === null || r.spec === '*') return true;
  const arg = String(call.arg || '').trim();
  if (call.tool === 'Bash'){
    let p = r.spec.replace(/:\*$/, ' *');
    // 最後の「 *」は「引数があってもなくてもよい」
    const tail = / \*$/.test(p); if (tail) p = p.slice(0, -2);
    return new RegExp('^' + globRe(p, false) + (tail ? '(?: .*)?' : '') + '$').test(arg);
  }
  if (call.tool === 'WebFetch'){
    const d = r.spec.match(/^domain:(.+)$/); if (!d) return false;
    let host = ''; try{ host = new URL(/^https?:/.test(arg) ? arg : 'https://' + arg).hostname; }catch(e){ return false; }
    return new RegExp('^' + globRe(d[1], false) + '$').test(host);
  }
  // Read / Edit / Write などのパス。「./」はプロジェクトの場所から
  const norm = (s) => s.replace(/\\/g, '/').replace(/^\.\//, '');
  return new RegExp('^' + globRe(norm(r.spec), true) + '$').test(norm(arg));
}
const READS = ['Read', 'Grep', 'Glob'], EDITS = ['Edit', 'Write'], FS = /^(mkdir|touch|mv|cp)\b/;
const MODES = {
  default:{ label:'標準（毎回確認）' },
  acceptEdits:{ label:'編集は自動（acceptEdits）' },
  plan:{ label:'計画だけ（plan）' },
  dontAsk:{ label:'聞かずに断る（dontAsk）' },
};
// 判定。rules:{deny:[], ask:[], allow:[]}。返り値 { v:'allow'|'ask'|'deny'|'plan', by:ルール or null, why }
function decide(rules, call, mode){
  mode = mode || 'default';
  for (const k of ['deny', 'ask', 'allow']){
    const hit = (rules[k] || []).find(r => r.trim() && ruleMatch(r, call));
    if (hit){
      if (k === 'allow' && mode === 'plan' && EDITS.includes(call.tool)) break;
      return { v:k, by:hit, why:{ deny:'禁止のルールに当たった（禁止 → 確認 → 許可の順に調べ、最初に当たったもので決まる）', ask:'「確認する」のルールに当たった', allow:'許可のルールに当たった' }[k] };
    }
  }
  if (READS.includes(call.tool)) return { v:'allow', by:null, why:'読むだけの道具は、どのモードでも確認なしで使える' };
  if (mode === 'plan') return EDITS.includes(call.tool) ? { v:'plan', by:null, why:'計画モードでは、ファイルを変えない（計画を見せて、あなたの承認を待つ）' } : { v:'ask', by:null, why:'計画モードのコマンドは、見張り役のAIかあなたが確かめてから動く' };
  if (mode === 'acceptEdits' && (EDITS.includes(call.tool) || (call.tool === 'Bash' && FS.test(String(call.arg || '').trim())))) return { v:'allow', by:null, why:'このモードでは、作業フォルダの中の編集と、mkdir・touch・mv・cp は自動' };
  if (mode === 'dontAsk') return { v:'deny', by:null, why:'確認が必要な操作は、聞かずに断る（許可ルールにある物だけ動く）' };
  return { v:'ask', by:null, why:'どのルールにも当たらないので、あなたに確認する' };
}
// 「Bash(git push)」のような書き方を call に
function parseCall(s){
  const m = String(s).trim().match(/^([A-Za-z_][\w-]*)(?:\(([\s\S]*)\))?$/);
  return m ? { tool:m[1], arg:(m[2] || '').trim() } : null;
}

/* ---- CLAUDE.md の読み込み ----
   files: [{ path:'~/.claude/CLAUDE.md' | 'myapp/web/CLAUDE.md' | 'myapp/.claude/rules/x.md', paths:[テスト用ファイルの型] }]
   cwd: 起動した場所（例 'myapp'）。touched: 読んだ・編集したファイル（例 'myapp/web/app/page.tsx'）
   返り値: [{ path, when:'start'|'touch'|null, why }] を読まれる順に */
function claudeMdLoad(files, cwd, touched){
  const dirOf = (p) => p.replace(/\/[^/]*$/, '');
  const isAncestorOrSelf = (d, of) => of === d || of.startsWith(d + '/');
  const out = [];
  const user = files.filter(f => f.path.startsWith('~/'));
  user.forEach(f => out.push({ path:f.path, when:'start', why:'自分のパソコンのすべてのプロジェクトで読む' }));
  const proj = files.filter(f => !f.path.startsWith('~/'));
  // CLAUDE.md・.claude/CLAUDE.md・CLAUDE.local.md の置き場所（フォルダ）
  const base = (f) => { const d = dirOf(f.path); return d.endsWith('/.claude') ? d.slice(0, -8) : d; };
  const rank = (f) => /CLAUDE\.local\.md$/.test(f.path) ? 1 : 0;
  const mds = proj.filter(f => /CLAUDE(\.local)?\.md$/.test(f.path)).sort((a, b) => base(a).split('/').length - base(b).split('/').length || rank(a) - rank(b));
  const later = [];
  mds.forEach(f => {
    const d = base(f);
    if (isAncestorOrSelf(d, cwd)) out.push({ path:f.path, when:'start', why:d === cwd ? (rank(f) ? '同じ場所の CLAUDE.md のあとに足される（自分だけの設定）' : '起動した場所の約束事') : '起動した場所の上のフォルダにあるので、起動のときに読む' });
    else if (isAncestorOrSelf(cwd, d) && touched && isAncestorOrSelf(d, dirOf(touched))) later.push({ path:f.path, when:'touch', why:'このフォルダのファイルを読んだ・編集したときに読む' });
    else out.push({ path:f.path, when:null, why:isAncestorOrSelf(cwd, d) ? 'このフォルダのファイルにまだ触っていない' : '起動した場所の外にある' });
  });
  const rules = proj.filter(f => /\/\.claude\/rules\/[^/]+\.md$/.test(f.path));
  rules.forEach(f => {
    const d = dirOf(dirOf(dirOf(f.path)));
    if (!isAncestorOrSelf(d, cwd)){ out.push({ path:f.path, when:null, why:'起動した場所の外にある' }); return; }
    if (!f.paths || !f.paths.length){ out.push({ path:f.path, when:'start', why:'paths の指定がないルールは、起動のときに読む' }); return; }
    const rel = touched && touched.startsWith(d + '/') ? touched.slice(d.length + 1) : null;
    const hit = rel && f.paths.some(p => new RegExp('^' + globRe(p, true) + '$').test(rel));
    if (hit) later.push({ path:f.path, when:'touch', why:`paths（${f.paths.join('・')}）に合うファイルを触ったので読む` });
    else out.push({ path:f.path, when:null, why:`paths（${f.paths.join('・')}）に合うファイルにまだ触っていない` });
  });
  const on = out.filter(x => x.when), off = out.filter(x => !x.when);
  return on.concat(later, off);
}

/* ---- フックの matcher ----
   "*"・""・省略はすべて。英数字・_・-・空白・「,」「|」だけなら名前の一覧。それ以外は正規表現 */
function hookMatch(matcher, tool){
  const m = matcher === undefined || matcher === null ? '' : String(matcher).trim();
  if (m === '' || m === '*') return { hit:true, how:'すべての道具に合う' };
  if (/^[\w\s,|-]+$/.test(m)){
    const names = m.split(/[|,]/).map(s => s.trim()).filter(Boolean);
    return { hit:names.includes(tool), how:`名前の一覧（${names.join('・')}）と、ぴったり同じか比べる` };
  }
  let re; try{ re = new RegExp('^(?:' + m + ')$'); }catch(e){ return { hit:false, how:'正規表現として読めない' }; }
  return { hit:re.test(tool), how:'記号があるので、正規表現として比べる' };
}
// 危ないコマンドを止めるフックの見本。返り値 { code, out, err }
const DANGER = [[/\brm\s+-[a-z]*r[a-z]*f|\brm\s+-[a-z]*f[a-z]*r/i, 'rm -rf は使わない。消すファイルを1つずつ指定して。'], [/\bgit\s+push\b[^\n]*(--force|-f\b)/i, '強制プッシュは禁止。'], [/\bgit\s+push\b[^\n]*\b(main|master)\b/i, 'main に直接プッシュしない。ブランチを作ってプルリクエストに。'], [/(^|\s)(cat|type|less|more|head|tail)\s+[^\n]*\.env\b/i, '.env の中身は表示しない。'], [/\bcurl\b[^\n]*\|\s*(sh|bash)\b/i, 'ダウンロードしたスクリプトをそのまま実行しない。']];
function guardHook(cmd){
  const hit = DANGER.find(([re]) => re.test(cmd));
  return hit ? { code:2, err:hit[1] } : { code:0, err:'' };
}

/* ---- MCP の追加コマンド ---- */
const SCOPE = {
  local:{ label:'local（自分・このプロジェクトだけ）', where:'~/.claude.json の、このプロジェクトの欄', who:'自分だけ。このプロジェクトでだけ使える' },
  project:{ label:'project（チームで共有）', where:'プロジェクトの .mcp.json（Git に入れて共有）', who:'リポジトリを使う全員。初めて使うときに承認を求められる' },
  user:{ label:'user（自分・すべてのプロジェクト）', where:'~/.claude.json', who:'自分だけ。どのプロジェクトでも使える' },
};
const q = (s) => /[\s"'&|<>;]/.test(s) ? `"${String(s).replace(/"/g, '\\"')}"` : s;
function mcpCmd(o){
  const name = String(o.name || '').trim() || 'server', parts = ['claude mcp add'];
  if (o.transport === 'http') parts.push('--transport http');
  if (o.scope && o.scope !== 'local') parts.push('--scope ' + o.scope);
  (o.env || []).filter(Boolean).forEach(e => parts.push(o.transport === 'http' ? '--header ' + q(e) : '--env ' + q(e)));
  parts.push(name);
  if (o.transport === 'http') parts.push(String(o.target || '').trim() || 'https://example.com/mcp');
  else parts.push('-- ' + (String(o.target || '').trim() || 'npx -y some-mcp-server'));
  return parts.join(' ');
}

/* ---- スキルの選ばれ方（模型） ----
   本物は、AIがスキルの説明文（description）を読んで判断する。ここでは説明文の「合図の言葉」が依頼に何個入るかで近似する */
function pickSkill(skills, text){
  const t = String(text || '');
  if (/^\s*\/[\w-]+/.test(t)){ const n = t.trim().slice(1).split(/\s/)[0]; return skills.map(s => ({ s, score:s.name === n ? 99 : 0, manual:true })); }
  return skills.map(s => ({ s, score:s.manualOnly ? 0 : s.words.filter(w => t.includes(w)).length, manual:false }));
}

const AGC = { parseRule, ruleMatch, decide, parseCall, MODES, claudeMdLoad, hookMatch, guardHook, DANGER, SCOPE, mcpCmd, pickSkill };
if (typeof module !== 'undefined' && module.exports) module.exports = AGC;
root.AGC = AGC;
})(typeof window !== 'undefined' ? window : globalThis);
