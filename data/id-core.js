/* 発想・企画・壁打ち辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   IDC.scamper … 1つの題材に、7つの見方（置きかえる・組み合わせる…）の問いを作る
   IDC.ie      … 効果 × 手間 で、案を4つに分ける
   IDC.plan    … 1枚の企画書の項目から、抜けている所と、下書きの骨組みを出す */
(function(root){
const IDC = {};

/* ---------- 7つの見方 ---------- */
IDC.VIEWS = [
  ['S', '置きかえる', (t) => `${t}の材料・人・やり方を、別の物に置きかえたら？`],
  ['C', '組み合わせる', (t) => `${t}を、ほかの物やサービスと組み合わせたら？`],
  ['A', 'まねる', (t) => `ほかの分野で、${t}と似た問題を解いている例は？それを借りたら？`],
  ['M', '大きさや形を変える', (t) => `${t}を、うんと大きく・小さく・速く・ゆっくりにしたら？`],
  ['P', 'ほかに使う', (t) => `${t}を、別の人・別の場面で使ったら？`],
  ['E', 'へらす・なくす', (t) => `${t}から、何かを取りのぞいたら？いちばん大事な所だけ残すと？`],
  ['R', '逆にする・並べかえる', (t) => `${t}の順番や立場を、逆にしたら？`],
];
IDC.scamper = (topic) => { const t = String(topic || '').trim() || 'それ'; return IDC.VIEWS.map(([k, l, f]) => ({ k, l, q:f(t) })); };

/* ---------- 効果 × 手間 ---------- */
IDC.IE = [
  ['すぐやる', '効果が大きく、手間が小さい', 'ok'],
  ['計画してやる', '効果が大きく、手間も大きい', 'ok'],
  ['手が空いたら', '効果も手間も小さい', 'warn'],
  ['やらない', '効果が小さく、手間が大きい', 'bad'],
];
IDC.ie = (impact, effort) => impact >= 3 ? (effort <= 2 ? 0 : 1) : (effort <= 2 ? 2 : 3);   // 1〜4 の4段階

/* ---------- 1枚の企画書 ---------- */
IDC.PARTS = [
  ['who', 'だれの', true], ['pain', 'どんな困りごと', true], ['idea', '何をする', true],
  ['why', 'なぜ今', false], ['how', 'やり方と順番', false], ['goal', 'うまくいった目安', true], ['cost', 'お金・人・時間', false],
];
IDC.plan = function(p){
  const has = (k) => p[k] && String(p[k]).trim(); const t = (k) => String(p[k]).trim();
  const missing = IDC.PARTS.filter(([k]) => !has(k)).map(([k, label, need]) => ({ k, label, need }));
  const lines = [];
  if (has('idea')) lines.push('# ' + t('idea'));
  IDC.PARTS.filter(([k]) => k !== 'idea').forEach(([k, l]) => lines.push(`## ${l}\n${has(k) ? t(k) : '（未定）'}`));
  return { outline:lines.join('\n'), missing };
};

root.IDC = IDC;
if (typeof module !== 'undefined') module.exports = IDC;
})(typeof window !== 'undefined' ? window : globalThis);
