/* 集客・SEO・アクセス解析辞典 — 計算のしくみ（画面なしでも動く。node でも読み込める）
   検索結果での長さの目安、インデックスの診断、Core Web Vitals の判定、75パーセンタイル、UTM、A/Bテストの人数、Gmail の送信者の要件。
   基準の数字は Google の公式ドキュメント（2026年12月時点）による。文字数の上限は目安。 */
(function(root){
'use strict';

/* ---- 文字の幅（全角を1、半角を約0.55として数える。表示の省略の目安） ---- */
function width(s){ let w = 0; for (const ch of String(s || '')) w += /[\u0000-ÿ｡-ﾟ]/.test(ch) ? .55 : 1; return Math.round(w * 10) / 10; }
function clip(s, max){ let w = 0, out = ''; for (const ch of String(s || '')){ const c = /[\u0000-ÿ｡-ﾟ]/.test(ch) ? .55 : 1; if (w + c > max){ return { text:out.replace(/\s+$/, '') + '…', cut:true }; } w += c; out += ch; } return { text:out, cut:false }; }

/* ---- インデックスの診断 ----
   st: { status:200|404|500, login, robots（robots.txt で止めている）, noindex, canonicalOther, found（内部リンクかサイトマップで見つけられる）, thin（中身が薄い・ほかとほぼ同じ） } */
function indexable(st){
  const out = [];
  if (st.status !== 200) out.push(['bad', `ページが ${st.status} を返しています。ちゃんと表示できるページ（200）でないと、検索結果に出ません。`]);
  if (st.login) out.push(['bad', 'ログインしないと見られないページは、検索エンジンも中身を読めません。公開したい内容は、ログインなしで見られるページに。']);
  if (st.robots && st.noindex) out.push(['bad', '<b>robots.txt で止めているので、noindex が読まれません</b>。URL だけが検索結果に出ることがあります。出したくないなら、robots.txt の止めを外して noindex だけにします。']);
  else if (st.robots) out.push(['warn', 'robots.txt で止めると、中身を読みに来ません。ただし<b>検索結果から消す仕組みではない</b>ので、ほかから貼られた URL が説明なしで出ることがあります。']);
  else if (st.noindex) out.push(['bad', 'noindex が付いているので、検索結果に出ません（出したくないページなら、これで正しい）。']);
  if (st.canonicalOther) out.push(['warn', 'canonical で別の URL を代表にしているので、こちらではなく代表の URL が検索結果に出ます。']);
  if (!st.found) out.push(['warn', 'どこからもリンクされず、サイトマップにもないと、見つけてもらえないことがあります。サイトマップに入れ、ほかのページからリンクします。']);
  if (st.thin) out.push(['warn', '中身が薄い・ほかのページとほぼ同じだと、見つかっても検索結果に選ばれないことがあります。']);
  const bad = out.some(x => x[0] === 'bad');
  return { ok:!out.length, bad, list:out.length ? out : [['ok', '止める物はありません。<b>検索結果に出る可能性があります</b>（出ることが約束されるわけではありません。Search Console の「URL 検査」で確かめます）。']] };
}

/* ---- Core Web Vitals（良い ／ 改善が必要 ／ 悪い） ---- */
const CWV = {
  LCP:{ good:2.5, poor:4.0, unit:'秒', name:'いちばん大きな部分が表示されるまで' },
  INP:{ good:200, poor:500, unit:'ミリ秒', name:'押してから画面が反応するまで' },
  CLS:{ good:0.1, poor:0.25, unit:'', name:'読み込み中の、表示のずれ' },
};
function cwv(k, v){ const t = CWV[k]; return v <= t.good ? 'good' : v <= t.poor ? 'ni' : 'poor'; }
// 75パーセンタイル（小さい順に並べて、75%の位置の値。間は直線でつなぐ）
function p75(arr){ const a = arr.slice().sort((x, y) => x - y); if (!a.length) return 0; const i = (a.length - 1) * .75, lo = Math.floor(i), hi = Math.ceil(i); return a[lo] + (a[hi] - a[lo]) * (i - lo); }

/* ---- UTM ---- */
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
function utm(base, p){
  const warn = [];
  let u; try{ u = new URL(String(base).trim()); }catch(e){ return { url:'', warn:['URL を https:// から書いてください。'] }; }
  UTM_KEYS.forEach(k => { const v = String(p[k] || '').trim(); if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); });
  if (!p.utm_source || !p.utm_medium || !p.utm_campaign) warn.push('source・medium・campaign の3つはそろえます。');
  UTM_KEYS.forEach(k => { const v = String(p[k] || ''); if (/[A-Z]/.test(v)) warn.push(`${k} に大文字があります。大文字と小文字は別の物として数えられるので、小文字にそろえます。`); if (/\s/.test(v.trim())) warn.push(`${k} に空白があります。「-」や「_」でつなぎます。`); });
  if (p.utm_medium && !MEDIUMS.includes(String(p.utm_medium).trim())) warn.push(`medium「${p.utm_medium}」は、よく使われる値（${MEDIUMS.join('・')}）にない名前です。決まった値に合わせないと、解析の分類で「その他」になりやすくなります。`);
  return { url:u.toString(), warn };
}
const MEDIUMS = ['email', 'social', 'cpc', 'referral', 'display', 'affiliate', 'organic'];
// ばらばらに付けた source をまとめる（小文字・空白をそろえる）
function normSource(s){ return String(s).trim().toLowerCase().replace(/\s+/g, '-').replace(/^(twitter|x\.com|t\.co)$/, 'x'); }

/* ---- A/B テストに必要な人数（2つの割合の比較。有意水準5%・検出力80%） ---- */
function sampleSize(p1, lift){
  const p2 = p1 * (1 + lift), za = 1.959964, zb = 0.841621, pb = (p1 + p2) / 2;
  if (!(p1 > 0 && p1 < 1 && p2 > 0 && p2 < 1) || p1 === p2) return Infinity;
  const n = Math.pow(za * Math.sqrt(2 * pb * (1 - pb)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2)), 2) / Math.pow(p2 - p1, 2);
  return Math.ceil(n);
}

/* ---- Gmail の送信者の要件（2024年2月から） ----
   st: { perDay, spf, dkim, dmarc, oneClick, spam（%）, marketing } */
function gmail(st){
  const bulk = st.perDay >= 5000, out = [];
  if (bulk){
    if (!(st.spf && st.dkim)) out.push(['bad', '1日5,000通以上なら、SPF と DKIM の<b>両方</b>が必要です。']);
    if (!st.dmarc) out.push(['bad', '1日5,000通以上なら、DMARC の設定が必要です（ポリシーは none からでよい）。']);
    if (st.marketing && !st.oneClick) out.push(['bad', 'お知らせ・宣伝のメールには、<b>ワンクリックで配信停止</b>できる仕組み（List-Unsubscribe）が必要です。']);
  } else if (!(st.spf || st.dkim)) out.push(['bad', 'すべての送信者に、SPF か DKIM のどちらかが必要です。']);
  if (st.spam >= 0.3) out.push(['bad', `迷惑メールと報告される率が ${st.spam}%。<b>0.3% 以上</b>にならないようにします（目標は 0.1% 未満）。`]);
  else if (st.spam >= 0.1) out.push(['warn', `迷惑メールと報告される率が ${st.spam}%。0.1% 未満を目指します。`]);
  if (!bulk && !st.dmarc) out.push(['warn', 'DMARC は少ない通数でも設定しておくと、なりすましを防げます。']);
  return { bulk, list:out.length ? out : [['ok', '主な要件を満たしています。']] };
}

/* ---- 集客の漏斗（ろうと） ---- */
function funnel(steps){ let n = steps[0]; return steps.map((v, i) => i ? (n = n * v / 100) : n); }

const MKC = { width, clip, indexable, CWV, cwv, p75, utm, UTM_KEYS, MEDIUMS, normSource, sampleSize, gmail, funnel };
if (typeof module !== 'undefined' && module.exports) module.exports = MKC;
root.MKC = MKC;
})(typeof window !== 'undefined' ? window : globalThis);
