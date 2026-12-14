/* 多言語対応辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   LNC.pseudo     … 疑似翻訳（文字を変え、長さを伸ばして、崩れを先に見つける）
   LNC.chars      … 見た目の文字数（書記素）と、JavaScript の length のちがい
   LNC.cut        … 文字数で切る（ふつうに切ると絵文字が壊れる）
   LNC.icu        … ICU MessageFormat ふうの小さな整形（{name}・plural・select）
   LNC.diffKeys   … 翻訳ファイルの抜け・余り・{名前}のずれ・訳し忘れ
   LNC.negotiate  … Accept-Language から、出す言語を選ぶ
   LNC.hreflang   … 言語ちがいのページを Google に伝えるタグ */
(function(root){
const LNC = {};

/* ---------- 疑似翻訳 ---------- */
const ACC = { a:'á', e:'é', i:'í', o:'ö', u:'ü', c:'ç', n:'ñ', y:'ý', A:'Å', E:'É', I:'Î', O:'Ø', U:'Û', C:'Ç', N:'Ñ' };
LNC.pseudo = function(text, rate){
  const r = rate == null ? 0.4 : rate;
  const body = text.replace(/\{[^}]*\}|[A-Za-z]/g, (m) => m.length > 1 ? m : (ACC[m] || m));
  const pad = Math.max(1, Math.round([...text].length * r));
  return '［' + body + ' ' + '·'.repeat(pad) + '］';
};

/* ---------- 文字の数 ---------- */
LNC.seg = (text, loc) => (typeof Intl !== 'undefined' && Intl.Segmenter) ? [...new Intl.Segmenter(loc || 'ja', { granularity:'grapheme' }).segment(text)].map(s => s.segment) : [...text];
LNC.chars = function(text){ return { length:text.length, codePoints:[...text].length, graphemes:LNC.seg(text).length }; };
LNC.cut = function(text, n){ const g = LNC.seg(text); return { naive:text.slice(0, n), safe:g.slice(0, n).join(''), more:g.length > n }; };

/* ---------- メッセージの整形 ---------- */
// 中かっこの対応を数えて、ICU の {…} を1つずつ取り出す
function parts(src){
  const out = []; let i = 0, buf = '';
  while (i < src.length){
    if (src[i] === '{'){ let d = 1, j = i + 1; while (j < src.length && d){ if (src[j] === '{') d++; else if (src[j] === '}') d--; j++; } if (d) throw new Error('「{」と「}」の数が合いません'); if (buf) out.push(buf); buf = ''; out.push({ arg:src.slice(i + 1, j - 1) }); i = j; }
    else if (src[i] === '}') throw new Error('対応のない「}」があります');
    else { buf += src[i++]; }
  }
  if (buf) out.push(buf); return out;
}
function cases(body){ const m = {}; let i = 0; while (i < body.length){ while (/\s/.test(body[i] || '')) i++; if (i >= body.length) break; let k = ''; while (i < body.length && !/[\s{]/.test(body[i])) k += body[i++]; while (/\s/.test(body[i] || '')) i++; if (body[i] !== '{') throw new Error(`「${k}」の後に {…} がありません`); let d = 1, j = i + 1; while (j < body.length && d){ if (body[j] === '{') d++; else if (body[j] === '}') d--; j++; } m[k] = body.slice(i + 1, j - 1); i = j; } return m; }
LNC.icu = function(src, vars, loc){
  const used = new Set(), missing = new Set();
  const fmt = (s, hash) => parts(s).map(p => {
    if (typeof p === 'string') return hash == null ? p : p.replace(/#/g, hash);
    const a = p.arg, c1 = a.indexOf(','), name = (c1 < 0 ? a : a.slice(0, c1)).trim();
    if (c1 < 0){ used.add(name); if (!(name in vars)){ missing.add(name); return '{' + name + '}'; } const v = vars[name]; return typeof v === 'number' ? new Intl.NumberFormat(loc).format(v) : String(v); }
    const rest = a.slice(c1 + 1), c2 = rest.indexOf(','), type = rest.slice(0, c2).trim(), m = cases(rest.slice(c2 + 1));
    used.add(name); if (!(name in vars)){ missing.add(name); return '{' + name + '}'; }
    const v = vars[name];
    if (type === 'plural'){ const cat = new Intl.PluralRules(loc).select(v); const key = ('=' + v) in m ? '=' + v : cat in m ? cat : 'other'; if (!(key in m)) throw new Error('plural に other がありません'); return fmt(m[key], new Intl.NumberFormat(loc).format(v)); }
    if (type === 'select'){ const key = String(v) in m ? String(v) : 'other'; if (!(key in m)) throw new Error('select に other がありません'); return fmt(m[key], hash); }
    throw new Error(`「${type}」は、この見本では使えません（plural・select だけ）`);
  }).join('');
  const out = fmt(src); return { out, used:[...used], missing:[...missing] };
};

/* ---------- 翻訳ファイル ---------- */
LNC.flat = function(o, pre, acc){ acc = acc || {}; for (const k of Object.keys(o)){ const v = o[k], p = pre ? pre + '.' + k : k; if (v && typeof v === 'object' && !Array.isArray(v)) LNC.flat(v, p, acc); else acc[p] = v; } return acc; };
const holes = (s) => (String(s).match(/\{\s*([A-Za-z_][\w]*)/g) || []).map(x => x.replace(/[{\s]/g, '')).sort();
LNC.diffKeys = function(base, target){
  const B = LNC.flat(base), T = LNC.flat(target), rows = [];
  for (const k of Object.keys(B)){
    if (!(k in T)){ rows.push({ key:k, kind:'missing' }); continue; }
    if (T[k] === '' || T[k] == null){ rows.push({ key:k, kind:'empty' }); continue; }
    const hb = holes(B[k]), ht = holes(T[k]);
    if (hb.join() !== ht.join()) rows.push({ key:k, kind:'holes', want:hb, got:ht });
    else if (T[k] === B[k] && /[ぁ-んァ-ン一-龠]/.test(B[k])) rows.push({ key:k, kind:'same' });
  }
  for (const k of Object.keys(T)) if (!(k in B)) rows.push({ key:k, kind:'extra' });
  return { rows, total:Object.keys(B).length };
};

/* ---------- 言語を選ぶ ---------- */
LNC.parseAL = function(h){ return h.split(',').map((x, i) => { const [t, ...ps] = x.trim().split(';'); const q = ps.map(p => p.trim()).find(p => p.startsWith('q=')); return { tag:t.trim(), q:q ? parseFloat(q.slice(2)) : 1, i }; }).filter(x => x.tag && !isNaN(x.q) && x.q > 0).sort((a, b) => b.q - a.q || a.i - b.i); };
LNC.negotiate = function(header, supported, fallback){
  const want = LNC.parseAL(header || ''), low = supported.map(s => s.toLowerCase());
  for (const w of want){
    if (w.tag === '*') return { pick:fallback, why:'「* （何でも）」なので、決めておいた言語' };
    const t = w.tag.toLowerCase(), j = low.indexOf(t); if (j >= 0) return { pick:supported[j], why:`「${w.tag}」がそのまま合った` };
    const base = t.split('-')[0], k = low.findIndex(s => s.split('-')[0] === base); if (k >= 0) return { pick:supported[k], why:`「${w.tag}」の言語の部分（${base}）が合った` };
  }
  return { pick:fallback, why:'合う言語がないので、決めておいた言語' };
};

/* ---------- hreflang ---------- */
LNC.hreflang = function(pages, xdef){
  const tags = pages.map(p => `<link rel="alternate" hreflang="${p.lang}" href="${p.url}">`);
  if (xdef) tags.push(`<link rel="alternate" hreflang="x-default" href="${xdef}">`);
  const bad = pages.filter(p => !/^[a-z]{2}(-[A-Z]{2})?$/.test(p.lang)).map(p => p.lang);
  return { tags, bad };
};

root.LNC = LNC;
if (typeof module !== 'undefined') module.exports = LNC;
})(typeof window !== 'undefined' ? window : globalThis);
