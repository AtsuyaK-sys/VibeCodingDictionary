/* 調べもの・リサーチ辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   RSC.ask     … 調べる問いの部品から、AI への頼み方を組み立て、足りない部品を知らせる
   RSC.query   … Google の検索の演算子（"…"・-・site:・filetype:）で検索の文を作る
   RSC.source  … URL から、情報の出どころの種類と、確かめ方の目安を出す
   RSC.matrix  … 比べる物 × 決め手（重み）の表から、合計点と順位を出す */
(function(root){
const RSC = {};

/* ---------- 問いを組み立てる ---------- */
RSC.PARTS = [
  ['topic', '何を', true], ['purpose', '何のために', true], ['area', 'どこの（国・地域）', false],
  ['period', 'いつの（期間）', false], ['sources', 'どんな出どころで', false], ['form', 'どんな形で', false],
];
RSC.ask = function(p){
  const has = (k) => p[k] && String(p[k]).trim();
  const missing = RSC.PARTS.filter(([k]) => !has(k)).map(([k, label, need]) => ({ k, label, need }));
  const lines = [];
  if (has('topic')) lines.push(`「${p.topic.trim()}」について調べて。`);
  [['purpose', '目的'], ['area', '対象の地域'], ['period', '期間'], ['sources', '優先する出どころ'], ['form', 'まとめ方']].forEach(([k, l]) => { if (has(k)) lines.push(`・${l}：${String(p[k]).trim()}`); });
  if (lines.length) lines.push('主張ごとに出典の URL と、その情報の日付を付けて。分からないことは「分からない」と書いて。');
  return { prompt:lines.join('\n'), missing };
};

/* ---------- 検索の文 ---------- */
RSC.query = function(o){
  const q = [];
  if (o.words) q.push(o.words.trim());
  if (o.exact) q.push('"' + o.exact.trim().replace(/"/g, '') + '"');
  (o.minus || '').split(/[\s、,]+/).filter(Boolean).forEach(w => q.push('-' + w.replace(/^-/, '')));
  if (o.site) q.push('site:' + o.site.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, ''));
  if (o.filetype) q.push('filetype:' + o.filetype.trim().replace(/^\./, ''));
  return q.join(' ');
};

/* ---------- 出どころ ---------- */
const KINDS = [
  [/\.(go|lg)\.jp$|\.gov$|\.gov\.[a-z]{2}$|(^|\.)europa\.eu$|(^|\.)who\.int$|(^|\.)un\.org$/, '国・自治体・国際機関', 0, '元の資料（一次情報）であることが多い。日付と、どの資料かを確かめる。'],
  [/(^|\.)(jstage\.jst\.go\.jp|cir\.nii\.ac\.jp|scholar\.google\.com|doi\.org|pubmed\.ncbi\.nlm\.nih\.gov|arxiv\.org|nature\.com|sciencedirect\.com)$/, '論文・学術', 0, '査読があるか、いつの研究か、ほかの研究とも合うかを見る。arXiv などは査読の前のこともある。'],
  [/\.(ac\.jp|edu)$|\.ac\.[a-z]{2}$/, '大学・研究機関', 1, '研究の発表か、授業の資料か、個人のページかで重みが変わる。'],
  [/(^|\.)wikipedia\.org$/, '百科事典（入口）', 2, '調べ始めの地図には便利。書いてある出典をたどって、元を確かめる。'],
  [/(^|\.)(nhk\.or\.jp|asahi\.com|yomiuri\.co\.jp|mainichi\.jp|nikkei\.com|sankei\.com|kyodonews\.jp|jiji\.com|reuters\.com|bloomberg\.com|apnews\.com|bbc\.co\.uk|bbc\.com|nytimes\.com)$/, '報道', 1, 'いつの記事か、何を元にした記事かを見る。元の発表があれば、そちらも見る。'],
  [/(^|\.)(note\.com|hatenablog\.com|hatena\.ne\.jp|medium\.com|qiita\.com|zenn\.dev|ameblo\.jp|livedoor\.blog)$/, '個人の記事・ブログ', 2, '体験や考えとしては役に立つが、事実は別の出どころで確かめる。'],
  [/(^|\.)(x\.com|twitter\.com|youtube\.com|youtu\.be|tiktok\.com|instagram\.com|facebook\.com|threads\.net)$/, 'SNS・動画', 3, 'だれが言ったか、元の発言か、切り抜きかを確かめる。広まっている＝正しい、ではない。'],
];
RSC.source = function(url, now){
  let u; try { u = new URL(/^https?:\/\//.test(url) ? url : 'https://' + url); } catch (e){ return { error:'URL の形ではありません' }; }
  const host = u.hostname.replace(/^www\./, '');
  const k = KINDS.find(([re]) => re.test(host));
  const kind = k ? k[1] : (/\.(co\.jp|com|jp|net|io)$/.test(host) ? '会社・団体のサイト' : 'その他'), rank = k ? k[2] : 1;
  const note = k ? k[3] : kind === '会社・団体のサイト' ? '自社の商品やサービスの説明は、その会社の言い分。比べるなら、外の出どころも見る。' : 'だれが運営しているサイトかを、まず調べる。';
  const y = (u.pathname.match(/(?:^|[\/_-])(20[0-3]\d|19[89]\d)(?:[\/_-]|\d{2}|$)/) || [])[1];
  const age = y ? (now || 2026) - +y : null;
  return { host, kind, rank, note, year:y ? +y : null, old:age != null && age >= 3 };
};

/* ---------- 比べる表 ---------- */
RSC.matrix = function(options, criteria, scores){
  const tot = options.map((o, i) => ({ name:o, total:criteria.reduce((a, c, j) => a + c.w * (scores[i][j] || 0), 0) }));
  const max = criteria.reduce((a, c) => a + c.w * 5, 0);
  const rank = tot.slice().sort((a, b) => b.total - a.total);
  return { tot, rank, max, tie:rank.length > 1 && rank[0].total === rank[1].total, close:rank.length > 1 && rank[0].total - rank[1].total <= max * 0.05 };
};

root.RSC = RSC;
if (typeof module !== 'undefined') module.exports = RSC;
})(typeof window !== 'undefined' ? window : globalThis);
