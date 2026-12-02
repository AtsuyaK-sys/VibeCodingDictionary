/* スプレッドシート・Excel辞典 — 小さな表計算エンジン（数式の解析・計算・スピル・コピー時の参照のずれ）と、表の部品 */
(function(){
class Err { constructor(c){ this.c = c; } toString(){ return this.c; } }
const E = (c) => new Err(c);
const isE = (v) => v instanceof Err;
const colN = (s) => [...s.toUpperCase()].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0);
const colS = (n) => { let s = ''; while (n > 0){ const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = (n - 1 - r) / 26; } return s; };
const addr = (r, c) => colS(c) + r;

/* ---- 字句と構文 ---- */
function lex(src){
  const out = []; let i = 0;
  const re = /\s*(?:("(?:[^"]|"")*")|(\$?[A-Za-z]{1,2}\$?\d+)(?![A-Za-z0-9_(.])|(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+)|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*\/^&=<>(),:%]))/y;
  while (i < src.length){
    if (/^\s*$/.test(src.slice(i))) break;
    re.lastIndex = i; const m = re.exec(src); if (!m) throw E('#ERROR!');
    i = re.lastIndex;
    if (m[1] != null) out.push({ t:'s', v:m[1].slice(1, -1).replace(/""/g, '"') });
    else if (m[2] != null) out.push({ t:'r', v:m[2] });
    else if (m[3] != null) out.push({ t:'n', v:+m[3] });
    else if (m[4] != null) out.push({ t:'id', v:m[4].toUpperCase() });
    else out.push({ t:'o', v:m[5] });
  }
  return out;
}
const refOf = (s) => { const m = /^(\$?)([A-Za-z]+)(\$?)(\d+)$/.exec(s); return { c:colN(m[2]), r:+m[4], ac:!!m[1], ar:!!m[3] }; };
function parse(src){
  const tk = lex(src); let p = 0;
  const is = (v) => tk[p] && tk[p].t === 'o' && tk[p].v === v;
  const eat = (v) => { if (!is(v)) throw E('#ERROR!'); p++; };
  const bin = (next, ops) => () => { let a = next(); while (tk[p] && tk[p].t === 'o' && ops.includes(tk[p].v)){ const o = tk[p++].v; a = { k:'bin', o, a, b:next() }; } return a; };
  function prim(){
    const t = tk[p]; if (!t) throw E('#ERROR!');
    if (t.t === 'n'){ p++; return { k:'v', v:t.v }; }
    if (t.t === 's'){ p++; return { k:'v', v:t.v }; }
    if (t.t === 'r'){ p++; const a = refOf(t.v); if (is(':')){ p++; const u = tk[p++]; if (!u || u.t !== 'r') throw E('#ERROR!'); const b = refOf(u.v); return { k:'rng', r1:Math.min(a.r, b.r), c1:Math.min(a.c, b.c), r2:Math.max(a.r, b.r), c2:Math.max(a.c, b.c) }; } return { k:'ref', r:a.r, c:a.c }; }
    if (t.t === 'id'){ p++;
      if (t.v === 'TRUE' || t.v === 'FALSE'){ if (is('(')){ p++; eat(')'); } return { k:'v', v:t.v === 'TRUE' }; }
      if (!is('(')) return { k:'v', v:E('#NAME?') };
      p++; const args = []; if (!is(')')){ for (;;){ args.push(is(',') || is(')') ? { k:'v', v:null } : cmp()); if (is(',')){ p++; continue; } break; } } eat(')');
      return { k:'fn', n:t.v, args }; }
    if (is('(')){ p++; const a = cmp(); eat(')'); return a; }
    throw E('#ERROR!');
  }
  const post = () => { let a = prim(); while (is('%')){ p++; a = { k:'bin', o:'/', a, b:{ k:'v', v:100 } }; } return a; };
  const una = () => { if (is('-')){ p++; return { k:'neg', a:una() }; } if (is('+')){ p++; return una(); } return post(); };
  const pow = bin(una, ['^']), mul = bin(pow, ['*', '/']), add = bin(mul, ['+', '-']), cat = bin(add, ['&']), cmp = bin(cat, ['=', '<>', '<', '>', '<=', '>=']);
  const a = cmp(); if (p < tk.length) throw E('#ERROR!'); return a;
}

/* ---- 値の変換 ---- */
const DAY = 86400000, EPOCH = Date.UTC(1899, 11, 30);
const serial = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - EPOCH) / DAY);
const ymd = (n) => { const d = new Date(EPOCH + Math.floor(n) * DAY); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCDay()]; };
const dateOf = (s) => { const m = /^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/.exec(s); return m && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 31 ? serial(+m[1], +m[2], +m[3]) : null; };
const numStr = (s) => { const t = String(s).trim().replace(/,/g, ''); if (/^[-+]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(t)) return +t; if (/^[-+]?(\d+\.?\d*|\.\d+)%$/.test(t)) return parseFloat(t) / 100; return dateOf(t); };
const num = (v) => { if (isE(v)) throw v; if (v == null) return 0; if (typeof v === 'number') return v; if (typeof v === 'boolean') return v ? 1 : 0; if (v === '') throw E('#VALUE!'); const n = numStr(v); if (n == null) throw E('#VALUE!'); return n; };
const fmtN = (n) => { if (!isFinite(n)) return '#NUM!'; const a = Math.abs(n); if (a !== 0 && (a >= 1e15 || a < 1e-9)) return n.toExponential(2).toUpperCase().replace('E+', 'E+').replace('E-', 'E-'); return String(+n.toPrecision(11)); };
const str = (v) => { if (isE(v)) throw v; if (v == null) return ''; if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'; return typeof v === 'number' ? fmtN(v) : String(v); };
const bool = (v) => { if (isE(v)) throw v; if (v == null) return false; if (typeof v === 'boolean') return v; if (typeof v === 'number') return v !== 0; if (/^true$/i.test(v)) return true; if (/^false$/i.test(v)) return false; throw E('#VALUE!'); };
const isA = Array.isArray;
const A2 = (v) => isA(v) ? v : [[v]];
const flat = (v) => isA(v) ? v.flat() : [v];
const one = (v) => isA(v) ? v[0][0] : v;
const rank = (v) => typeof v === 'boolean' ? 2 : typeof v === 'string' ? 1 : 0;
function cmpV(a, b){ if (a == null && b == null) return 0; if (a == null) a = typeof b === 'string' ? '' : typeof b === 'boolean' ? false : 0; if (b == null) b = typeof a === 'string' ? '' : typeof a === 'boolean' ? false : 0;
  if (rank(a) !== rank(b)) return rank(a) - rank(b); if (typeof a === 'string'){ const x = a.toLowerCase(), y = b.toLowerCase(); return x === y ? 0 : x < y ? -1 : 1; } return a === b ? 0 : a < b ? -1 : 1; }
function op(o, a, b){ if (isE(a)) return a; if (isE(b)) return b;
  try{ switch (o){
    case '+': return +(num(a) + num(b)).toPrecision(15); case '-': return +(num(a) - num(b)).toPrecision(15); case '*': return +(num(a) * num(b)).toPrecision(15);
    case '/': { const d = num(b), n = num(a); return d === 0 ? E('#DIV/0!') : +(n / d).toPrecision(15); }
    case '^': { const x = Math.pow(num(a), num(b)); return isFinite(x) ? x : E('#NUM!'); }
    case '&': return str(a) + str(b);
    case '=': return cmpV(a, b) === 0; case '<>': return cmpV(a, b) !== 0; case '<': return cmpV(a, b) < 0; case '>': return cmpV(a, b) > 0; case '<=': return cmpV(a, b) <= 0; case '>=': return cmpV(a, b) >= 0;
  } }catch(e){ if (isE(e)) return e; throw e; } }
function zip(f, ...as){ if (!as.some(isA)) return f(...as.map(one)); const g = as.map(A2), R = Math.max(...g.map(x => x.length)), C = Math.max(...g.map(x => x[0].length));
  return Array.from({ length:R }, (_, r) => Array.from({ length:C }, (_, c) => f(...g.map(x => { const row = x.length === 1 ? x[0] : x[r]; if (!row) return E('#N/A'); const v = row.length === 1 ? row[0] : row[c]; return v === undefined ? E('#N/A') : v; })))); }
// 「>=100」「東京」「*店」のような条件
function crit(c){ c = one(c); if (isE(c)) return () => false; let o = '=', v = c;
  if (typeof c === 'string'){ const m = /^(<>|<=|>=|=|<|>)(.*)$/s.exec(c); if (m){ o = m[1]; v = m[2]; } }
  const n = typeof v === 'number' ? v : typeof v === 'string' && v !== '' ? numStr(v) : null;
  if (n != null) return (x) => { const y = typeof x === 'number' ? x : typeof x === 'string' && (o === '=' || o === '<>') ? numStr(x) : null; if (y == null) return o === '<>'; return op(o, y, n) === true; };
  if (v == null) v = '';
  if (typeof v === 'boolean') return (x) => op(o, x, v) === true;
  if (o === '=' || o === '<>'){ const re = new RegExp('^' + v.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[\\s\\S]*').replace(/\?/g, '[\\s\\S]') + '$', 'i'); return (x) => { if (isE(x)) return false; const hit = v === '' && o === '=' ? x == null : v === '' ? x == null : re.test(str(x)); return o === '=' ? hit : !hit; }; }
  return (x) => typeof x === 'string' && op(o, x, v) === true; }
const roundTo = (x, d, f) => { const k = Math.pow(10, d); return Math.sign(x) * f(+(Math.abs(x) * k).toPrecision(15)) / k; };

function fmtText(v, f){
  if (typeof v !== 'number') return str(v);
  if (/[ymd]|aaa/i.test(f) && !/[0#]/.test(f)){ const [y, m, d, w] = ymd(v); const W = '日月火水木金土'[w];
    return f.replace(/yyyy|yy|mm|m|dd|d|aaaa|aaa/gi, t => ({ yyyy:y, yy:String(y).slice(2), mm:String(m).padStart(2, '0'), m, dd:String(d).padStart(2, '0'), d, aaaa:W + '曜日', aaa:W })[t.toLowerCase()]); }
  const m = /[#0][#0,]*(?:\.(0+))?/.exec(f); if (!m) return f;
  const pct = f.includes('%'), dec = m[1] ? m[1].length : 0, x = roundTo(pct ? v * 100 : v, dec, Math.round);
  let [a, b] = Math.abs(x).toFixed(dec).split('.'); const mi = m[0].split('.')[0].replace(/[^0]/g, '').length; a = a.padStart(mi, '0');
  if (m[0].includes(',')) a = a.replace(/\B(?=(\d{3})+$)/g, ',');
  return (x < 0 ? '-' : '') + f.slice(0, m.index) + a + (b ? '.' + b : '') + f.slice(m.index + m[0].length);
}

/* ---- 関数 ---- */
const nums = (args) => { const o = []; args.forEach(v => { if (isA(v)) v.flat().forEach(x => { if (isE(x)) throw x; if (typeof x === 'number') o.push(x); }); else if (v != null) o.push(num(v)); }); return o; };
const sum = (a) => +a.reduce((x, y) => x + y, 0).toPrecision(15);
const avg = (a) => { if (!a.length) throw E('#DIV/0!'); return +(sum(a) / a.length).toPrecision(15); };
const condIdx = (pairs) => { const rs = []; for (let i = 0; i < pairs.length; i += 2) rs.push([flat(pairs[i]), crit(pairs[i + 1])]); const n = rs[0][0].length; if (rs.some(r => r[0].length !== n)) throw E('#VALUE!'); return Array.from({ length:n }, (_, i) => i).filter(i => rs.every(([r, f]) => f(r[i]))); };
const pick = (rng, idx) => { const f = flat(rng); return idx.map(i => f[i]).filter(x => typeof x === 'number'); };
// 近似一致（並んでいる前提の二分探索）
const approx = (arr, k) => { let lo = 0, hi = arr.length - 1, ans = -1; while (lo <= hi){ const m = (lo + hi) >> 1; if (cmpV(arr[m], k) <= 0){ ans = m; lo = m + 1; } else hi = m - 1; } return ans; };
const exact = (arr, k) => arr.findIndex(x => x != null && rank(x) === rank(k == null ? 0 : k) && cmpV(x, k) === 0);
const T1 = (f) => (a) => zip(v => { try{ return f(v); }catch(e){ if (isE(e)) return e; throw e; } }, a);
const asc = (s) => s.replace(/[！-～]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/　/g, ' ');
const eom = (n, k) => { const [y, m] = ymd(n); return serial(y, m + k + 1, 0); };
const FN = {
  SUM:(...a) => sum(nums(a)), AVERAGE:(...a) => avg(nums(a)), MAX:(...a) => { const n = nums(a); return n.length ? Math.max(...n) : 0; }, MIN:(...a) => { const n = nums(a); return n.length ? Math.min(...n) : 0; },
  MEDIAN:(...a) => { const n = nums(a).sort((x, y) => x - y); if (!n.length) throw E('#NUM!'); const h = n.length >> 1; return n.length % 2 ? n[h] : (n[h - 1] + n[h]) / 2; },
  COUNT:(...a) => a.reduce((k, v) => k + flat(v).filter(x => typeof x === 'number').length, 0), COUNTA:(...a) => a.reduce((k, v) => k + flat(v).filter(x => x != null).length, 0), COUNTBLANK:(a) => flat(a).filter(x => x == null || x === '').length,
  SUMIF:(r, c, s) => sum(pick(s == null ? r : s, condIdx([r, c]))), COUNTIF:(r, c) => condIdx([r, c]).length, AVERAGEIF:(r, c, s) => avg(pick(s == null ? r : s, condIdx([r, c]))),
  SUMIFS:(s, ...p) => sum(pick(s, condIdx(p))), COUNTIFS:(...p) => condIdx(p).length, AVERAGEIFS:(s, ...p) => avg(pick(s, condIdx(p))),
  SUMPRODUCT:(...a) => { const z = zip((...v) => v.reduce((x, y) => { if (isE(y)) throw y; return x * (typeof y === 'number' ? y : 0); }, 1), ...a); return sum(flat(z)); },
  ROUND:(x, d) => roundTo(num(one(x)), num(one(d)), Math.round), ROUNDUP:(x, d) => roundTo(num(one(x)), num(one(d)), Math.ceil), ROUNDDOWN:(x, d) => roundTo(num(one(x)), num(one(d)), Math.floor), INT:T1(v => Math.floor(num(v))), ABS:T1(v => Math.abs(num(v))),
  MOD:(a, b) => { const x = num(one(a)), y = num(one(b)); if (!y) throw E('#DIV/0!'); return +(x - y * Math.floor(x / y)).toPrecision(15); },
  LARGE:(r, k) => { const n = nums([A2(r)]).sort((a, b) => b - a), v = n[num(one(k)) - 1]; if (v == null) throw E('#NUM!'); return v; }, SMALL:(r, k) => { const n = nums([A2(r)]).sort((a, b) => a - b), v = n[num(one(k)) - 1]; if (v == null) throw E('#NUM!'); return v; },
  RANK:(x, r) => { const n = nums([A2(r)]), v = num(one(x)); if (!n.includes(v)) throw E('#N/A'); return n.filter(y => y > v).length + 1; },
  AND:(...a) => a.flatMap(flat).filter(x => x != null).every(bool), OR:(...a) => a.flatMap(flat).filter(x => x != null).some(bool), NOT:(a) => !bool(one(a)),
  VLOOKUP:(k, t, c, ap) => { k = one(k); if (isE(k)) throw k; const g = A2(t), n = num(one(c)); if (n < 1) throw E('#VALUE!'); if (n > g[0].length) throw E('#REF!'); const col = g.map(r => r[0]); const i = ap === undefined || ap === null || bool(one(ap)) ? approx(col, k) : exact(col, k); if (i < 0) throw E('#N/A'); return g[i][n - 1]; },
  MATCH:(k, r, m) => { k = one(k); if (isE(k)) throw k; const t = m === undefined ? 1 : m == null ? 0 : num(one(m)), f = flat(r), i = t === 0 ? exact(f, k) : t > 0 ? approx(f, k) : -1; if (i < 0) throw E('#N/A'); return i + 1; },
  INDEX:(r, a, b) => { const g = A2(r); let i = a == null ? 0 : num(one(a)), j = b == null ? 0 : num(one(b)); if (b === undefined && g.length === 1){ j = i; i = 1; } if (b === undefined && g[0].length === 1) j = 1; if (i > g.length || j > g[0].length || i < 0 || j < 0) throw E('#REF!'); if (i === 0 && j === 0) return g; if (j === 0) return [g[i - 1]]; if (i === 0) return g.map(x => [x[j - 1]]); return g[i - 1][j - 1]; },
  XLOOKUP:(k, l, r, nf) => { k = one(k); if (isE(k)) throw k; const i = exact(flat(l), k), g = A2(r); if (i < 0){ if (nf !== undefined && nf !== null) return one(nf); throw E('#N/A'); } if (A2(l).length === 1 && g.length === 1) return g[0][i]; const row = g[i]; return row.length === 1 ? row[0] : [row]; },
  LEFT:(s, n) => str(one(s)).slice(0, n === undefined ? 1 : num(one(n))), RIGHT:(s, n) => { const t = str(one(s)), k = n === undefined ? 1 : num(one(n)); return k ? t.slice(-k) : ''; }, MID:(s, a, n) => str(one(s)).substr(num(one(a)) - 1, num(one(n))), LEN:T1(v => str(v).length),
  TRIM:T1(v => str(v).replace(/ +/g, ' ').replace(/^ | $/g, '')), UPPER:T1(v => str(v).toUpperCase()), LOWER:T1(v => str(v).toLowerCase()), ASC:T1(v => asc(str(v))), VALUE:T1(v => num(v)),
  SUBSTITUTE:(s, a, b) => zip(v => isE(v) ? v : str(v).split(str(one(a))).join(str(one(b))), s), FIND:(a, s) => { const i = str(one(s)).indexOf(str(one(a))); if (i < 0) throw E('#VALUE!'); return i + 1; },
  CONCAT:(...a) => a.flatMap(flat).map(str).join(''), TEXTJOIN:(d, ig, ...a) => a.flatMap(flat).map(str).filter(x => !bool(one(ig)) || x !== '').join(str(one(d))), TEXT:(v, f) => { v = one(v); if (isE(v)) throw v; return fmtText(typeof v === 'string' && numStr(v) != null ? numStr(v) : v == null ? 0 : v, str(one(f))); },
  DATE:(y, m, d) => serial(num(one(y)), num(one(m)), num(one(d))), TODAY:() => { const d = new Date(); return serial(d.getFullYear(), d.getMonth() + 1, d.getDate()); },
  YEAR:T1(v => ymd(num(v))[0]), MONTH:T1(v => ymd(num(v))[1]), DAY:T1(v => ymd(num(v))[2]), WEEKDAY:(v, t) => { const w = ymd(num(one(v)))[3]; return t !== undefined && num(one(t)) === 2 ? (w + 6) % 7 + 1 : w + 1; },
  EDATE:(v, k) => { const [y, m, d] = ymd(num(one(v))), n = num(one(k)), last = ymd(serial(y, m + n + 1, 0))[2]; return serial(y, m + n, Math.min(d, last)); }, EOMONTH:(v, k) => eom(num(one(v)), num(one(k))),
  DATEDIF:(a, b, u) => { const x = num(one(a)), y = num(one(b)); if (x > y) throw E('#NUM!'); const [y1, m1, d1] = ymd(x), [y2, m2, d2] = ymd(y), mo = (y2 - y1) * 12 + m2 - m1 - (d2 < d1 ? 1 : 0); switch (str(one(u)).toUpperCase()){ case 'Y': return Math.floor(mo / 12); case 'M': return mo; case 'D': return y - x; case 'YM': return mo % 12; default: throw E('#NUM!'); } },
  ISBLANK:(a) => one(a) == null, ISNUMBER:T1(v => typeof v === 'number'), ISTEXT:T1(v => typeof v === 'string'), NA:() => E('#N/A'),
  FILTER:(d, c, nf) => { const g = A2(d), k = A2(c); let o; if (k.length === g.length) o = g.filter((_, i) => { const v = k[i][0]; if (isE(v)) throw v; return bool(v); }); else if (k[0].length === g[0].length) o = g.map(r => r.filter((_, i) => bool(k[0][i]))); else throw E('#VALUE!'); if (!o.length || !o[0].length){ if (nf !== undefined && nf !== null) return one(nf); throw E('#N/A'); } return o; },
  SORT:(d, i, o) => { const g = A2(d).slice(), k = i == null ? 0 : num(one(i)) - 1, s = o == null ? 1 : typeof one(o) === 'boolean' ? (one(o) ? 1 : -1) : num(one(o)); if (k < 0 || k >= g[0].length) throw E('#VALUE!'); return g.map((r, j) => [r, j]).sort((a, b) => s * cmpV(a[0][k], b[0][k]) || a[1] - b[1]).map(x => x[0]); },
  UNIQUE:(d) => { const seen = new Set(); return A2(d).filter(r => { const k = JSON.stringify(r.map(x => typeof x === 'string' ? x.toLowerCase() : x)); return seen.has(k) ? false : seen.add(k); }); },
  SEQUENCE:(r, c, s, t) => { const R = num(one(r)), C = c == null ? 1 : num(one(c)), a = s == null ? 1 : num(one(s)), d = t == null ? 1 : num(one(t)); return Array.from({ length:R }, (_, i) => Array.from({ length:C }, (_, j) => a + (i * C + j) * d)); },
  TRANSPOSE:(d) => { const g = A2(d); return g[0].map((_, c) => g.map(r => r[c])); }, ARRAYFORMULA:(d) => d,
};
// 必要な引数だけ計算する関数
const LAZY = {
  IF:(ev, [c, a, b]) => { const v = ev(c); if (isA(v)) return zip((k, x, y) => isE(k) ? k : bool(k) ? x : y, v, a ? ev(a) : true, b ? ev(b) : false); if (isE(v)) return v; return bool(v) ? (a ? ev(a) : true) : (b ? ev(b) : false); },
  IFS:(ev, as) => { for (let i = 0; i + 1 < as.length; i += 2){ const v = one(ev(as[i])); if (isE(v)) return v; if (bool(v)) return ev(as[i + 1]); } return E('#N/A'); },
  IFERROR:(ev, [a, b]) => { const v = ev(a); return isA(v) ? zip(x => isE(x) ? one(ev(b)) : x, v) : isE(v) ? ev(b) : v; },
  IFNA:(ev, [a, b]) => { const v = ev(a); return isE(one(v)) && one(v).c === '#N/A' ? ev(b) : v; },
  ISERROR:(ev, [a]) => isE(one(ev(a))),
};
const DATEFN = ['DATE', 'TODAY', 'EDATE', 'EOMONTH'];

/* ---- シート ---- */
class Sheet {
  constructor(data = {}, o = {}){ this.raw = {}; this.hidden = o.hidden || (() => false); Object.entries(data).forEach(([k, v]) => this.set(k, v)); }
  set(k, v){ if (v == null || v === '') delete this.raw[k]; else this.raw[k] = v; this.memo = null; }
  lit(v){ if (typeof v !== 'string') return v; if (v[0] === "'") return v.slice(1); if (/^true$/i.test(v)) return true; if (/^false$/i.test(v)) return false; const n = numStr(v); return n == null ? v : n; }
  calc(){ if (this.memo) return; this.memo = {}; this.spill = {}; this.busy = new Set(); this.from = {};
    const fs = Object.keys(this.raw).filter(k => String(this.raw[k])[0] === '=');
    const pass = () => fs.forEach(k => this.val(k)); pass();
    if (Object.keys(this.spill).length){ const sp = this.spill, own = this.own; this.memo = {}; this.spill = {}; this.prev = sp; pass(); this.prev = null; void own; } }
  val(k){ if (!this.memo) this.calc();
    if (k in this.memo) return this.memo[k];
    const v = this.raw[k];
    if (v === undefined){ if (k in this.spill) return this.spill[k]; if (this.prev && k in this.prev) return this.prev[k]; return null; }
    if (typeof v !== 'string' || v[0] !== '=') return (this.memo[k] = this.lit(v));
    if (this.busy.has(k)) return E('#CIRC!');
    this.busy.add(k); let r;
    try{ r = this.ev(parse(v.slice(1))); }catch(e){ r = isE(e) ? e : E('#ERROR!'); }
    this.busy.delete(k);
    if (isA(r)){ const m = /^([A-Z]+)(\d+)$/.exec(k), c0 = colN(m[1]), r0 = +m[2];
      if (r.length > 1 || r[0].length > 1){ let ng = false; r.forEach((row, i) => row.forEach((_, j) => { const a = addr(r0 + i, c0 + j); if (a !== k && this.raw[a] !== undefined) ng = true; }));
        if (ng) r = E('#SPILL!'); else { r.forEach((row, i) => row.forEach((x, j) => { const a = addr(r0 + i, c0 + j); if (a !== k){ this.spill[a] = x; this.from[a] = k; } })); r = r[0][0]; } }
      else r = r[0][0]; }
    return (this.memo[k] = r); }
  range(n){ const o = []; for (let r = n.r1; r <= n.r2; r++){ const row = []; for (let c = n.c1; c <= n.c2; c++) row.push(this.val(addr(r, c))); o.push(row); } return o; }
  ev(n){ switch (n.k){
    case 'v': return n.v; case 'ref': return this.val(addr(n.r, n.c)); case 'rng': return this.range(n);
    case 'neg': return zip(v => op('-', 0, v), this.ev(n.a)); case 'bin': return zip((a, b) => op(n.o, a, b), this.ev(n.a), this.ev(n.b));
    case 'fn': { const ev = (x) => { try{ return this.ev(x); }catch(e){ if (isE(e)) return e; throw e; } };
      if (n.n === 'SUBTOTAL'){ const g = n.args[1], code = num(one(this.ev(n.args[0]))); const o = []; for (let r = g.r1; r <= g.r2; r++) if (!this.hidden(r)) for (let c = g.c1; c <= g.c2; c++) o.push([this.val(addr(r, c))]); const f = { 9:'SUM', 109:'SUM', 1:'AVERAGE', 101:'AVERAGE', 2:'COUNT', 102:'COUNT', 3:'COUNTA', 103:'COUNTA' }[code]; if (!f) throw E('#VALUE!'); return FN[f](o.length ? o : [[null]]); }
      if (LAZY[n.n]) return LAZY[n.n](ev, n.args);
      if (!FN[n.n]) return E('#NAME?');
      const as = n.args.map(ev); const keep = ['COUNT', 'COUNTA', 'COUNTBLANK', 'COUNTIF', 'COUNTIFS', 'ISNUMBER', 'ISTEXT', 'ISBLANK', 'SUMIF', 'SUMIFS', 'AVERAGEIF', 'AVERAGEIFS', 'SUBSTITUTE']; if (!keep.includes(n.n)){ const bad = as.find(a => isE(a)); if (bad) return bad; }
      return FN[n.n](...as); } } }
  isDate(k){ const v = this.raw[k]; if (typeof v === 'string' && v[0] === '='){ const m = /^=\s*([A-Z]+)\(/i.exec(v); return !!(m && DATEFN.includes(m[1].toUpperCase())); } return typeof v === 'string' && v[0] !== "'" && dateOf(v) != null; }
  show(k, f){ const v = this.val(k); if (v == null) return ''; if (isE(v)) return v.c; if (typeof v === 'number'){ if (f) return fmtText(v, f); if (this.isDate(k)) return fmtText(v, 'yyyy/mm/dd'); if (typeof this.raw[k] === 'string' && /%$/.test(this.raw[k])) return this.raw[k]; } return str(v); }
}
// 式をコピーしたときの参照のずれ（" " の中は変えない）
function shift(f, dr, dc){ if (typeof f !== 'string' || f[0] !== '=') return f;
  return f.split(/("(?:[^"]|"")*")/).map((s, i) => i % 2 ? s : s.replace(/(\$?)([A-Za-z]{1,2})(\$?)(\d+)(?![A-Za-z0-9_(.])/g, (m, a, c, b, r, off, all) => { if (/[A-Za-z0-9_.]/.test(all[off - 1] || '')) return m; const nc = a ? colN(c) : colN(c) + dc, nr = b ? +r : +r + dr; return nc < 1 || nr < 1 ? '#REF!' : a + colS(nc) + b + nr; })).join(''); }
function refs(f){ const out = []; if (typeof f !== 'string' || f[0] !== '=') return out; let ast; try{ ast = parse(f.slice(1)); }catch(e){ return out; }
  (function w(n){ if (!n) return; if (n.k === 'ref') out.push({ r1:n.r, c1:n.c, r2:n.r, c2:n.c }); if (n.k === 'rng') out.push(n); if (n.a) w(n.a); if (n.b) w(n.b); if (n.args) n.args.forEach(w); })(ast); return out; }
const run = (f, data) => { const s = new Sheet(Object.assign({}, data, { ZZ99:f })); return s; };
const calc1 = (f, data) => run(f, data).show('ZZ99');

/* ---- 表の部品 ---- */
const G = typeof window !== 'undefined' ? window : globalThis;
G.SSE = { Err, Sheet, shift, refs, addr, colN, colS, serial, ymd, fmtText, calc1, isE };
if (typeof document === 'undefined') return;
const { $, $$, esc } = KIT;
/* o: { cols:列数, rows:行数, data, fmt:{B:'#,##0'}, w:{A:90}, edit, fill, sel, hl(addr,row)->class, hide(row)->bool, onChange } */
function grid(el, o){
  const sh = new Sheet(o.data, { hidden:(r) => o.hide ? o.hide(r) : false }); let sel = o.sel || 'A1';
  const edit = o.edit !== false;
  el.classList.add('ss-g');
  el.innerHTML = `<div class="ss-fx"><b class="ad"></b><span class="fx">fx</span><input type="text" spellcheck="false" autocomplete="off" aria-label="選んだセルの中身" ${edit ? '' : 'readonly'}>${edit && o.fill ? '<button type="button" class="kt-btn sm dn" title="1つ下のセルへ式をコピー">↓コピー</button><button type="button" class="kt-btn sm rt" title="1つ右のセルへ式をコピー">→コピー</button>' : ''}</div><div class="ss-w" tabindex="0" role="group" aria-label="表（矢印キーで移動）"><table class="ss-t"><thead><tr><th></th>${Array.from({ length:o.cols }, (_, c) => `<th style="${o.w && o.w[colS(c + 1)] ? 'min-width:' + o.w[colS(c + 1)] + 'px' : ''}">${colS(c + 1)}</th>`).join('')}</tr></thead><tbody></tbody></table></div>`;
  const inp = $(el, 'input'), ad = $(el, '.ad'), tb = $(el, 'tbody'), w = $(el, '.ss-w');
  const pos = (k) => { const m = /^([A-Z]+)(\d+)$/.exec(k); return [+m[2], colN(m[1])]; };
  function paint(){
    const rf = refs(sh.raw[sel]);
    let html = '';
    for (let r = 1; r <= o.rows; r++){ if (o.hide && o.hide(r)) continue;
      html += `<tr><th>${r}</th>`;
      for (let c = 1; c <= o.cols; c++){ const k = addr(r, c), v = sh.val(k), raw = sh.raw[k]; const cl = [];
        if (k === sel) cl.push('sel'); if (typeof v === 'number') cl.push('n'); if (typeof v === 'boolean') cl.push('c'); if (isE(v)) cl.push('e');
        if (r === 1 && o.head !== false) cl.push('h'); if (sh.from && sh.from[k] && raw === undefined && k in sh.spill) cl.push('sp');
        const i = rf.findIndex(x => r >= x.r1 && r <= x.r2 && c >= x.c1 && c <= x.c2); if (i >= 0) cl.push('rf' + (i % 4));
        if (o.hl){ const x = o.hl(k, r, c); if (x) cl.push(x); }
        html += `<td data-k="${k}" class="${cl.join(' ')}">${esc(sh.show(k, o.fmt && (o.fmt[k] || (r > 1 || o.head === false ? o.fmt[colS(c)] : null))))}</td>`; }
      html += '</tr>'; }
    tb.innerHTML = html; ad.textContent = sel;
    if (document.activeElement !== inp) inp.value = sh.raw[sel] == null ? '' : String(sh.raw[sel]);
  }
  const select = (k) => { sel = k; inp.value = sh.raw[sel] == null ? '' : String(sh.raw[sel]); paint(); if (o.onSel) o.onSel(k, sh); };
  const commit = () => { if (!edit) return; const v = inp.value; if (String(sh.raw[sel] == null ? '' : sh.raw[sel]) === v) return; sh.set(sel, v); paint(); if (o.onChange) o.onChange(sh, sel); };
  tb.onclick = (e) => { const t = e.target.closest('td'); if (t){ if (document.activeElement === inp) commit(); inp.blur(); select(t.dataset.k); w.focus({ preventScroll:true }); } };
  tb.ondblclick = (e) => { if (edit && e.target.closest('td')) inp.focus(); };
  const move = (dr, dc) => { let [r, c] = pos(sel); do { r += dr; } while (dr && o.hide && r >= 1 && r <= o.rows && o.hide(r)); c += dc; if (r >= 1 && r <= o.rows && c >= 1 && c <= o.cols) select(addr(r, c)); };
  inp.onkeydown = (e) => { if (e.isComposing) return; if (e.key === 'Enter'){ commit(); move(1, 0); w.focus({ preventScroll:true }); e.preventDefault(); } if (e.key === 'Escape'){ inp.value = sh.raw[sel] == null ? '' : String(sh.raw[sel]); w.focus({ preventScroll:true }); } };
  inp.onblur = commit;
  w.onkeydown = (e) => { const d = { ArrowUp:[-1, 0], ArrowDown:[1, 0], ArrowLeft:[0, -1], ArrowRight:[0, 1] }[e.key]; if (d){ move(...d); e.preventDefault(); return; } if (!edit) return; if (e.key === 'Delete' || e.key === 'Backspace'){ sh.set(sel, ''); inp.value = ''; paint(); if (o.onChange) o.onChange(sh, sel); e.preventDefault(); } else if (e.key === 'Enter' || e.key === 'F2'){ inp.focus(); e.preventDefault(); } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== ' '){ inp.value = ''; inp.focus(); } };
  const copy = (dr, dc) => { commit(); const [r, c] = pos(sel), nr = r + dr, nc = c + dc; if (nr > o.rows || nc > o.cols) return; sh.set(addr(nr, nc), shift(sh.raw[sel], dr, dc)); select(addr(nr, nc)); if (o.onChange) o.onChange(sh, addr(nr, nc)); };
  if ($(el, '.dn')){ $(el, '.dn').onclick = () => copy(1, 0); $(el, '.rt').onclick = () => copy(0, 1); }
  paint();
  return { sh, select, paint, get sel(){ return sel; }, load:(data, s) => { sh.raw = {}; Object.entries(data).forEach(([k, v]) => sh.set(k, v)); sh.memo = null; select(s || 'A1'); } };
}
// 二次元配列 → {A1:...}
const cells = (rows, at = [1, 1]) => { const o = {}; rows.forEach((r, i) => r.forEach((v, j) => { if (v !== '' && v != null) o[addr(at[0] + i, at[1] + j)] = v; })); return o; };
G.SSH = { grid, cells };
})();
