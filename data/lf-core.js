/* 暮らしの用事辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   LFC.scale  … レシピの材料を、ちがう人数分に直す（大さじ・小さじ・g・個 など）
   LFC.trip   … 旅の予定の、着く時刻と、次の予定までのゆとりを計算する
   LFC.subs   … 定額のサービス（サブスク）の、月と年の合計と、使っていない分を出す
   LFC.terms  … 契約や説明の文の中の、むずかしい言葉を見つけて、やさしい言い方を出す */
(function(root){
const LFC = {};

/* ---------- レシピ ---------- */
const FR = { '½':0.5, '⅓':1 / 3, '⅔':2 / 3, '¼':0.25, '¾':0.75 };
const num = (s) => { s = String(s).normalize('NFKC'); if (FR[s] != null) return FR[s];
  let m = s.match(/^(\d+)\s*[と ]\s*(\d+)\/(\d+)$/); if (m) return +m[1] + m[2] / m[3];
  m = s.match(/^(\d+)\/(\d+)$/); if (m) return m[1] / m[2]; return parseFloat(s); };
const frac = (v) => { const w = Math.floor(v + 1e-9), r = v - w, f = Math.abs(r - 0.5) < 0.13 ? '½' : Math.abs(r - 0.25) < 0.1 ? '¼' : Math.abs(r - 0.75) < 0.1 ? '¾' : Math.abs(r - 1 / 3) < 0.07 ? '⅓' : Math.abs(r - 2 / 3) < 0.07 ? '⅔' : '';
  if (!f) return String(Math.round(v * 10) / 10); return (w ? w : '') + f; };
LFC.scale = function(text, from, to){
  const k = to / from;
  return String(text).split('\n').filter(l => l.trim()).map(line => {
    const m = line.normalize('NFKC').match(/^(.+?)\s+(大さじ|小さじ|カップ)?\s*(\d+(?:\.\d+)?(?:\s*[と ]\s*\d+\/\d+)?|\d+\/\d+|[½⅓⅔¼¾])\s*(g|kg|ml|cc|個|本|枚|片|かけ|切れ|合|束|パック)?\s*$/);
    if (!m) return { line, out:line.trim(), same:true };
    const [, name, pre, q, post] = m, v = num(q) * k; let out, note = '';
    if (pre === '大さじ' && v < 1){ const t = v * 3; out = `小さじ ${frac(t)}`; note = '大さじ1 ＝ 小さじ3'; }
    else if (pre === '小さじ' && v >= 3){ out = `大さじ ${frac(v / 3)}`; note = '小さじ3 ＝ 大さじ1'; }
    else if (pre) out = `${pre} ${frac(v)}`;
    else if (/^(g|ml|cc)$/.test(post || '')) out = `${v >= 50 ? Math.round(v / 5) * 5 : Math.round(v)}${post}`;
    else if (post === 'kg') out = `${Math.round(v * 100) / 100}kg`;
    else { const r = Math.round(v * 2) / 2 || 0.5; out = `${Math.abs(r - v) > 0.01 ? '約' : ''}${frac(r)}${post || ''}`; }
    return { line, name:name.trim(), out:`${name.trim()} ${out}`, note, same:false };
  });
};

/* ---------- 旅の予定 ---------- */
const mins = (t) => { const m = String(t).match(/^(\d{1,2}):(\d{2})$/); return m ? +m[1] * 60 + +m[2] : NaN; };
const hhmm = (v) => `${Math.floor(v / 60) % 24}:${String(v % 60).padStart(2, '0')}`;
LFC.trip = function(rows){
  return rows.map((r, i) => { const s = mins(r.start), end = s + (+r.stay || 0), next = rows[i + 1];
    const arrive = next ? end + (+r.move || 0) : null, gap = next ? mins(next.start) - arrive : null;
    return { name:r.name, start:r.start, end:isNaN(end) ? '?' : hhmm(end), arrive:arrive == null || isNaN(arrive) ? null : hhmm(arrive), gap, lv:gap == null ? '' : gap < 0 ? 'bad' : gap < 15 ? 'warn' : 'ok' }; });
};

/* ---------- サブスク ---------- */
LFC.subs = function(list){
  const m = list.map(s => ({ ...s, month:s.cycle === 'y' ? s.price / 12 : s.price }));
  const month = m.reduce((a, s) => a + s.month, 0), unused = m.filter(s => !s.used).reduce((a, s) => a + s.month, 0);
  return { month:Math.round(month), year:Math.round(month * 12), unusedYear:Math.round(unused * 12), unusedNames:m.filter(s => !s.used).map(s => s.name) };
};

/* ---------- むずかしい言葉 ---------- */
LFC.GLOSS = [
  ['自動更新', '期限が来ると、何もしなければそのまま続く（お金もかかり続ける）'],
  ['中途解約', '期間のとちゅうでやめること'],
  ['違約金', '約束の期間の前にやめたときに払うお金'],
  ['解約手数料', 'やめるときにかかるお金'],
  ['免責', 'この場合は、会社は責任を持たない、ということ'],
  ['日割り', '1日ごとに計算すること（ないと、月のとちゅうでやめても1か月分かかる）'],
  ['無償期間', 'お金がかからない期間。終わると自動でお金がかかることが多い'],
  ['定期購入', '1回では終わらず、続けて届く（買う）約束'],
  ['最低利用期間', 'この期間はやめられない、またはやめるとお金がかかる'],
  ['クーリング・オフ', '決まった取り引きで、決まった日数のうちなら、理由なく取り消せるしくみ'],
  ['善管注意義務', '借りた物を、ふつう以上に気をつけて扱う決まり'],
  // 国土交通省「原状回復をめぐるトラブルとガイドライン」は、「借りた当時の状態に戻すことではない」としている（2026年12月29日に確認）
  ['原状回復', '借りた部屋の、不注意などで付けた傷や汚れを直すこと。ふつうに使って古くなった分は、家賃にふくまれると考える'],
  ['連帯保証人', '借りた人が払えないとき、代わりに全部払う約束をした人'],
];
LFC.terms = (text) => LFC.GLOSS.filter(([w]) => String(text).includes(w));

root.LFC = LFC;
if (typeof module !== 'undefined') module.exports = LFC;
})(typeof window !== 'undefined' ? window : globalThis);
