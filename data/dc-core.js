/* 文書・資料・図解づくり辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   DCC.md       … 小さな Markdown の表示（見出し・段落・強調・リスト・引用・表・コード・区切り線）
   DCC.outline  … 見出しの階層の飛び（# の次に ### など）と、表の列の数のずれを探す
   DCC.flow     … Mermaid の flowchart のうち、よく使う書き方だけを読んで、並べて SVG にする
   DCC.slides   … 「---」で分けたスライドの、文字の量と箇条書きの数を数える
   DCC.pages    … 文字数から、A4 の枚数と読む時間の目安を出す
   DCC.tex      … LaTeX の数式のうち、よく使う書き方を MathML にする */
(function(root){
const DCC = {};
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

/* ---------- Markdown ---------- */
function inline(s){
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
  s = esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + esc(codes[+i]) + '</code>');
}
const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
DCC.md = function(src){
  const L = src.replace(/\r/g, '').split('\n'), out = []; let i = 0;
  while (i < L.length){
    const l = L[i];
    if (/^```/.test(l)){ const buf = []; i++; while (i < L.length && !/^```/.test(L[i])) buf.push(L[i++]); i++; out.push('<pre><code>' + esc(buf.join('\n')) + '</code></pre>'); continue; }
    if (/^\s*$/.test(l)){ i++; continue; }
    let m;
    if ((m = l.match(/^(#{1,6})\s+(.*)$/))){ const n = m[1].length; out.push(`<h${n}>${inline(m[2])}</h${n}>`); i++; continue; }
    if (/^\s*(---|\*\*\*|___)\s*$/.test(l)){ out.push('<hr>'); i++; continue; }
    if (/^>\s?/.test(l)){ const buf = []; while (i < L.length && /^>\s?/.test(L[i])) buf.push(L[i++].replace(/^>\s?/, '')); out.push('<blockquote>' + DCC.md(buf.join('\n')) + '</blockquote>'); continue; }
    if (/^\s*([-*+]|\d+\.)\s+/.test(l)){ const ol = /^\s*\d+\./.test(l), buf = []; while (i < L.length && /^\s*([-*+]|\d+\.)\s+/.test(L[i])) buf.push(L[i++].replace(/^\s*([-*+]|\d+\.)\s+/, '')); out.push(`<${ol ? 'ol' : 'ul'}>` + buf.map(x => '<li>' + inline(x.replace(/^\[([ xX])\]\s*/, (_, c) => c === ' ' ? '☐ ' : '☑ ')) + '</li>').join('') + `</${ol ? 'ol' : 'ul'}>`); continue; }
    if (/^\s*\|/.test(l) && i + 1 < L.length && /^\s*\|?\s*:?-{2,}/.test(L[i + 1])){
      const head = cells(l); i += 2; const rows = []; while (i < L.length && /^\s*\|/.test(L[i])) rows.push(cells(L[i++]));
      out.push('<table><thead><tr>' + head.map(c => '<th>' + inline(c) + '</th>').join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + head.map((_, j) => '<td>' + inline(r[j] || '') + '</td>').join('') + '</tr>').join('') + '</tbody></table>'); continue; }
    const buf = []; while (i < L.length && L[i].trim() && !/^(#{1,6}\s|```|>|\s*([-*+]|\d+\.)\s|\s*\|)/.test(L[i])) buf.push(L[i++]);
    if (!buf.length) buf.push(L[i++]);
    out.push('<p>' + buf.map(inline).join('<br>') + '</p>');
  }
  return out.join('\n');
};
DCC.outline = function(src){
  const heads = [], issues = []; let prev = 0, inCode = false;
  src.replace(/\r/g, '').split('\n').forEach((l, n) => {
    if (/^```/.test(l)){ inCode = !inCode; return; } if (inCode) return;
    const m = l.match(/^(#{1,6})\s+(.*)$/);
    if (m){ const lv = m[1].length; heads.push({ lv, text:m[2], line:n + 1 }); if (prev && lv > prev + 1) issues.push(`${n + 1} 行目：見出しが ${'#'.repeat(prev)} から ${'#'.repeat(lv)} に飛んでいます`); prev = lv; }
  });
  if (heads.filter(h => h.lv === 1).length > 1) issues.push('「# 」の大見出しが2つ以上あります（ふつうは文書の題名の1つだけ）');
  const L = src.split('\n');
  for (let i = 0; i + 1 < L.length; i++) if (/^\s*\|/.test(L[i]) && /^\s*\|?\s*:?-{2,}/.test(L[i + 1])){
    const w = cells(L[i]).length; let j = i + 2; while (j < L.length && /^\s*\|/.test(L[j])){ if (cells(L[j]).length !== w) issues.push(`${j + 1} 行目：表の列の数が見出しの行（${w} 列）と合いません`); j++; } }
  return { heads, issues };
};

/* ---------- 図解（Mermaid の flowchart の一部） ---------- */
const NODE = /^([A-Za-z0-9_぀-ヿ一-鿿]+)\s*(?:\[([^\]]*)\]|\(([^)]*)\)|\{([^}]*)\})?/;
const EDGE = /^\s*(-->|---|-\.->|==>)\s*(?:\|([^|]*)\|)?\s*/;
DCC.flow = function(src){
  const lines = src.replace(/\r/g, '').split('\n').map(l => l.replace(/%%.*$/, '').trim()).filter(Boolean);
  const g = { dir:'TD', nodes:{}, order:[], edges:[], errors:[] };
  if (!lines.length) return g;
  const head = lines[0].match(/^(flowchart|graph)\s+(TB|TD|BT|RL|LR)\s*$/);
  if (!head){ g.errors.push('1行目は「flowchart TD」や「flowchart LR」のように書きます'); return g; }
  g.dir = head[2] === 'TB' ? 'TD' : head[2];
  const node = (id, label, shape) => { if (!g.nodes[id]){ g.nodes[id] = { id, label:id, shape:'rect' }; g.order.push(id); } if (label != null){ g.nodes[id].label = label; g.nodes[id].shape = shape; } return id; };
  lines.slice(1).forEach((line, k) => {
    let s = line, m = s.match(NODE), prev = null;
    if (!m){ g.errors.push(`${k + 2} 行目：読めない書き方です（${line.slice(0, 20)}）`); return; }
    while (m){
      const shape = m[2] != null ? 'rect' : m[3] != null ? 'round' : m[4] != null ? 'diamond' : 'rect';
      const id = node(m[1], m[2] ?? m[3] ?? m[4] ?? null, shape);
      if (prev) prev.to = id, g.edges.push(prev);
      s = s.slice(m[0].length);
      const e = s.match(EDGE);
      if (!e){ if (s.trim()) g.errors.push(`${k + 2} 行目：「${s.trim().slice(0, 12)}」が読めません（矢印は --> です）`); break; }
      prev = { from:id, label:e[2] ? e[2].trim() : '', arrow:e[1] !== '---', dotted:e[1] === '-.->' }; s = s.slice(e[0].length); m = s.match(NODE);
      if (!m){ g.errors.push(`${k + 2} 行目：矢印の先がありません`); break; }
    }
  });
  return g;
};
// 層に分けて並べる（ループの戻りの矢印は、層の計算に入れない）
DCC.layout = function(g){
  const ids = g.order, out = {}; ids.forEach(id => out[id] = []); g.edges.forEach(e => out[e.from].push(e));
  const state = {}, back = new Set();
  const dfs = (v) => { state[v] = 1; for (const e of out[v]){ if (state[e.to] === 1) back.add(e); else if (!state[e.to]) dfs(e.to); } state[v] = 2; };
  ids.forEach(v => { if (!state[v]) dfs(v); });
  const layer = {}; ids.forEach(v => layer[v] = 0);
  for (let pass = 0; pass < ids.length; pass++) g.edges.forEach(e => { if (!back.has(e) && layer[e.to] < layer[e.from] + 1) layer[e.to] = layer[e.from] + 1; });
  const rows = []; ids.forEach(v => (rows[layer[v]] = rows[layer[v]] || []).push(v));
  return { layer, rows, back };
};
const textW = (s) => [...s].reduce((a, c) => a + (/[\x20-\x7e]/.test(c) ? 7.2 : 13), 0);
DCC.svg = function(g, opt){
  opt = opt || {};
  const { rows, back } = DCC.layout(g), LR = g.dir === 'LR' || g.dir === 'RL', rev = g.dir === 'BT' || g.dir === 'RL';
  const H = 34, GAPM = LR ? 64 : 46, GAPC = LR ? 20 : 24, box = {};
  g.order.forEach(id => { const n = g.nodes[id]; box[id] = { w:Math.max(56, textW(n.label) + (n.shape === 'diamond' ? 46 : 26)), h:n.shape === 'diamond' ? H + 12 : H }; });
  // 主の向き（TD なら縦）に層を並べ、層の中は交差の向きに並べる
  const mainSize = rows.map(r => Math.max(...r.map(id => LR ? box[id].w : box[id].h)));
  const crossLen = rows.map(r => r.reduce((a, id) => a + (LR ? box[id].h : box[id].w), 0) + GAPC * (r.length - 1));
  const CROSS = Math.max(...crossLen, 0), pos = {};
  let main = 8;
  const order = rev ? rows.map((_, i) => rows.length - 1 - i) : rows.map((_, i) => i);
  const start = {}; order.forEach(i => { start[i] = main; main += mainSize[i] + GAPM; });
  rows.forEach((r, i) => { let c = 8 + (CROSS - crossLen[i]) / 2;
    r.forEach(id => { const b = box[id], cm = start[i] + mainSize[i] / 2; const cs = c + (LR ? b.h : b.w) / 2;
      pos[id] = LR ? { x:cm, y:cs } : { x:cs, y:cm }; c += (LR ? b.h : b.w) + GAPC; }); });
  const W = LR ? main - GAPM + 8 : CROSS + 16, Ht = LR ? CROSS + 16 : main - GAPM + 8;
  const edgePt = (id, tx, ty) => { const p = pos[id], b = box[id], dx = tx - p.x, dy = ty - p.y; if (!dx && !dy) return p;
    const sx = (b.w / 2) / Math.abs(dx || 1e-9), sy = (b.h / 2) / Math.abs(dy || 1e-9), s = Math.min(sx, sy); return { x:p.x + dx * s, y:p.y + dy * s }; };
  const parts = [];
  let x0 = 0, y0 = 0, x1 = W, y1 = Ht; const grow = (p) => { x0 = Math.min(x0, p.x - 6); y0 = Math.min(y0, p.y - 6); x1 = Math.max(x1, p.x + 6); y1 = Math.max(y1, p.y + 6); };
  g.edges.forEach(e => { const a = pos[e.from], b = pos[e.to]; if (!a || !b) return;
    let d, mx, my;
    if (back.has(e) || e.from === e.to){ const off = LR ? { x:0, y:-(Math.max(box[e.from].h, box[e.to].h) / 2 + 26) } : { x:Math.max(box[e.from].w, box[e.to].w) / 2 + 30, y:0 };
      const p1 = LR ? { x:a.x, y:a.y - box[e.from].h / 2 } : { x:a.x + box[e.from].w / 2, y:a.y }, p2 = LR ? { x:b.x, y:b.y - box[e.to].h / 2 } : { x:b.x + box[e.to].w / 2, y:b.y };
      const c1 = { x:p1.x + off.x, y:p1.y + off.y }, c2 = { x:p2.x + off.x, y:p2.y + off.y };
      d = `M${p1.x},${p1.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${p2.x},${p2.y}`; mx = (p1.x + p2.x) / 2 + off.x * .75; my = (p1.y + p2.y) / 2 + off.y * .75; grow({ x:mx, y:my }); }
    else { const p1 = edgePt(e.from, b.x, b.y), p2 = edgePt(e.to, a.x, a.y); d = `M${p1.x},${p1.y} L${p2.x},${p2.y}`; mx = (p1.x + p2.x) / 2; my = (p1.y + p2.y) / 2; }
    parts.push(`<path class="e${e.dotted ? ' dot' : ''}" d="${d}"${e.arrow ? ' marker-end="url(#' + (opt.id || 'dc') + '-ar)"' : ''}/>`);
    if (e.label){ const w = textW(e.label) + 10; parts.push(`<g class="el"><rect x="${mx - w / 2}" y="${my - 9}" width="${w}" height="18" rx="4"/><text x="${mx}" y="${my + 4}">${esc(e.label)}</text></g>`); } });
  g.order.forEach(id => { const n = g.nodes[id], p = pos[id], b = box[id];
    const shape = n.shape === 'diamond' ? `<polygon points="${p.x},${p.y - b.h / 2} ${p.x + b.w / 2},${p.y} ${p.x},${p.y + b.h / 2} ${p.x - b.w / 2},${p.y}"/>`
      : `<rect x="${p.x - b.w / 2}" y="${p.y - b.h / 2}" width="${b.w}" height="${b.h}" rx="${n.shape === 'round' ? b.h / 2 : 6}"/>`;
    parts.push(`<g class="n ${n.shape}">${shape}<text x="${p.x}" y="${p.y + 4.5}">${esc(n.label)}</text></g>`); });
  const VW = Math.ceil(x1 - x0), VH = Math.ceil(y1 - y0);
  return { w:VW, h:VH, svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}" viewBox="${Math.floor(x0)} ${Math.floor(y0)} ${VW} ${VH}" role="img" aria-label="フローチャート"><defs><marker id="${opt.id || 'dc'}-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z"/></marker></defs>${parts.join('')}</svg>` };
};

/* ---------- スライド ---------- */
DCC.slides = function(src, maxChars, maxBullets){
  maxChars = maxChars || 120; maxBullets = maxBullets || 5;
  return src.replace(/\r/g, '').split(/^\s*---\s*$/m).map(s => s.trim()).filter(Boolean).map((s, i) => {
    const L = s.split('\n'), t = L.find(l => /^#{1,3}\s/.test(l)), title = t ? t.replace(/^#+\s*/, '') : '';
    const bullets = L.filter(l => /^\s*([-*+]|\d+\.)\s/.test(l)).length;
    const chars = [...L.filter(l => l !== t).join('').replace(/^\s*([-*+]|\d+\.)\s/gm, '').replace(/\s/g, '')].length;
    const warn = []; if (!title) warn.push('見出しがない'); if ([...title].length > 24) warn.push('見出しが長い');
    if (chars > maxChars) warn.push(`文字が多い（${chars} 字）`); if (bullets > maxBullets) warn.push(`箇条書きが多い（${bullets} 個）`);
    return { n:i + 1, title, bullets, chars, warn };
  });
};

/* ---------- 枚数と読む時間 ---------- */
DCC.pages = function(chars, perLine, lines, perMin){
  const per = perLine * lines; perMin = perMin || 500;
  return { per, pages:Math.max(1, Math.ceil(chars / per)), fill:chars / per, minutes:chars / perMin, genko:Math.ceil(chars / 400) };
};

/* ---------- 数式（LaTeX の一部 → MathML） ---------- */
const SYM = { alpha:'α', beta:'β', gamma:'γ', delta:'δ', epsilon:'ε', theta:'θ', lambda:'λ', mu:'μ', pi:'π', sigma:'σ', phi:'φ', omega:'ω', Delta:'Δ', Sigma:'Σ', Omega:'Ω', infty:'∞' };
const OPS = { times:'×', cdot:'·', pm:'±', le:'≤', leq:'≤', ge:'≥', geq:'≥', neq:'≠', approx:'≈', to:'→', div:'÷' };
const BIG = { sum:'∑', int:'∫', prod:'∏' };
DCC.tex = function(src){
  let i = 0; const s = String(src);
  const err = (m) => { throw new Error(m); };
  const group = () => { while (s[i] === ' ') i++; if (s[i] === '{'){ i++; const r = seq('}'); if (s[i] !== '}') err('「{」に対応する「}」がありません'); i++; return r.length === 1 ? r[0] : '<mrow>' + r.join('') + '</mrow>'; } const a = atom(); if (a == null) err('^ や _ や \\frac の後に、中身がありません'); return a; };
  const atom = () => {
    while (s[i] === ' ') i++;
    const c = s[i]; if (c == null || c === '}') return null;
    if (c === '{'){ return group(); }
    if (c === '\\'){ const m = s.slice(i + 1).match(/^[A-Za-z]+/); if (!m){ i += 2; return '<mo>' + esc(s[i - 1]) + '</mo>'; } i += 1 + m[0].length; const w = m[0];
      if (w === 'frac'){ const a = group(), b = group(); return `<mfrac>${a}${b}</mfrac>`; }
      if (w === 'sqrt'){ return `<msqrt>${group()}</msqrt>`; }
      if (w in SYM) return `<mi>${SYM[w]}</mi>`; if (w in OPS) return `<mo>${OPS[w]}</mo>`; if (w in BIG) return `<mo largeop="true">${BIG[w]}</mo>`;
      if (w === 'left' || w === 'right') return atom();
      err(`「\\${w}」は、この見本では使えません`); }
    if (/[0-9.]/.test(c)){ const m = s.slice(i).match(/^[0-9]+(\.[0-9]+)?/); i += m ? m[0].length : 1; return `<mn>${m ? m[0] : c}</mn>`; }
    if (/[A-Za-z]/.test(c)){ i++; return `<mi>${c}</mi>`; }
    if (c === '^' || c === '_') err(`「${c}」の前に、文字がありません`);
    i++; return `<mo>${c === '-' ? '−' : esc(c)}</mo>`;   // ハイフンではなく、数式の引き算の記号にする
  };
  const seq = (end) => { const out = []; while (i < s.length && s[i] !== end){ let a = atom(); if (a == null) break;
      let sub = null, sup = null; for (let k = 0; k < 2; k++){ while (s[i] === ' ') i++; if (s[i] === '_' && sub == null){ i++; sub = group(); } else if (s[i] === '^' && sup == null){ i++; sup = group(); } }
      if (sub != null && sup != null) a = (/largeop/.test(a) ? `<munderover>${a}${sub}${sup}</munderover>` : `<msubsup>${a}${sub}${sup}</msubsup>`);
      else if (sub != null) a = /largeop/.test(a) ? `<munder>${a}${sub}</munder>` : `<msub>${a}${sub}</msub>`;
      else if (sup != null) a = /largeop/.test(a) ? `<mover>${a}${sup}</mover>` : `<msup>${a}${sup}</msup>`;
      out.push(a); } return out; };
  try { const r = seq(null); if (i < s.length) err('対応のない「}」があります'); return { mathml:`<math display="block">${r.length === 1 ? r[0] : '<mrow>' + r.join('') + '</mrow>'}</math>` }; }
  catch (e){ return { error:e.message }; }
};

root.DCC = DCC;
if (typeof module !== 'undefined') module.exports = DCC;
})(typeof window !== 'undefined' ? window : globalThis);
