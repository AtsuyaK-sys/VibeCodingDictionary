#!/usr/bin/env node
/* 変わりやすい情報（料金・無料枠・AIモデル名や機能・法律や制度・公的な窓口・規格）の定期点検リストを作る。
   ネットにはつながない。
   使い方:  node tools/checklist.js                 … docs/checklist.md を作り直す
            node tools/checklist.js --due           … 見直す日を過ぎた物だけを画面に出す（ファイルは書かない）
            node tools/checklist.js --due --undated … ↑に、確認日のない「要確認の候補」も加える
            node tools/checklist.js --today 2027-04-01 … 「今日」を変えて試す（--due と一緒に使える）
            node tools/checklist.js --stats         … 種類ごと・集め方ごとの件数だけを出す
   集めるもの:
   1. data/*.js の最後の VD.annotate(TABS, { 項目名: { source, checked, verify } }) で出典・確認日を付けた項目
      （表のある節は、節の題名を項目名の代わりに書ける）
   2. 各辞典の lead・howto・項目の説明や見本の注記にある「2026年12月時点」「〜現在」「〜に確認」の書き方
   3. 出典も確認日もないが、料金（円・$・無料枠）・モデル名（claude-・gpt-・Gemini 2.5 など）・
      法律や制度・窓口の番号・規格の版（RFC・WCAG など）が書かれた項目（＝出典なし・要確認の候補）
   見直す間隔は INTERVAL で決める。確認日 ＋ 間隔 ＝ 次に見直す日。 */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
// 2冊以上の辞典のページが読み込む data/*.js（全ページ共通の物）
const SHARED_DATA = (() => {
  const n = {};
  for (const h of fs.readdirSync(root).filter(x => x.endsWith('.html')))
    for (const d of new Set([...fs.readFileSync(path.join(root, h), 'utf8').matchAll(/src="(data\/[\w-]+\.js)"/g)].map(m => m[1]))) n[d] = (n[d] || 0) + 1;
  return new Set(Object.keys(n).filter(d => n[d] > 1));
})();
const { loadPage, strip } = require('./build-search-index.js');

/* ---------- 種類と、見直す間隔（か月） ---------- */
const KINDS = [
  { id:'price', label:'料金・無料枠', months:3, why:'値上げ・無料枠の縮小・プラン名の変更が年に何度もある' },
  { id:'ai', label:'AIモデル・ツールの機能', months:3, why:'新しいモデルが数か月ごとに出て、古いモデル名は止まる。画面や設定の名前もよく変わる' },
  { id:'law', label:'法律・制度・公的な窓口', months:6, why:'改正の施行は年に数回（4月・10月が多い）。窓口の番号や受付時間も年度で変わる' },
  { id:'std', label:'規格・仕様', months:12, why:'規格の版は年単位で進み、古い版もすぐには使えなくならない' },
  { id:'other', label:'その他（サービスの提供状況・画面など）', months:6, why:'サービスの終了・名前の変更・画面の作り直しは半年くらいで起こる' },
];
const KIND = Object.fromEntries(KINDS.map(k => [k.id, k]));

/* ---------- 種類の見分け方（上から順に当てはめる） ---------- */
// 出典の URL で決まる物
const URL_RULES = [
  ['law', /\.go\.jp|e-gov|courts\.go|kokusen|caa\.go|ppc\.go|soumu|meti\.go|mhlw|nta\.go|bunka\.go|jpo\.go|police\.go|eur-lex|gdpr|ftc\.gov|legislation/i],
  ['std', /w3\.org|developer\.mozilla|web\.dev|oasis-open|datasheet|github\.github\.com\/gfm|commonmark|whatwg|ietf\.org|rfc-editor|unicode\.org|iso\.org|jisc\.go|ecma-international|tc39|khronos|bluetooth\.com|usb\.org|schema\.org|spec\.|\/specs?\/|webaudio|wicg/i],
  ['price', /pricing|\/price|plans|ryokin|fee|rates/i],
  ['ai', /anthropic|claude\.(ai|com)|openai|platform\.openai|ai\.google|gemini|deepmind|huggingface|mistral|meta\.ai|llama|copilot|cursor\.(com|sh)|midjourney|stability\.ai|perplexity|notebooklm|elevenlabs/i],
];
// 文章で決まる物
const PRICE_WORD = /料金|無料枠|無料プラン|有料プラン|月額|年額|従量|手数料|登録料|利用料|課金|価格(?:改定|表)|\/\s?(?:月|年)|per (?:month|year)|トークンあたり/;
const PRICE = /(?:\d[\d,.]*\s*(?:万|千)?\s*円(?!形|周|盤|柱|滑|満|高|安|グラフ)|[¥￥]\s?\d|(?<![A-Za-z$])(?:US)?\$\s?\d|\d[\d,.]*\s?ドル|無料枠|無料プラン|無料で使える量|有料プラン|手数料\s*[\d.]+\s*[%％]|[\d.]+\s*[%％]\s*(?:の|が)?\s*手数料|(?:料金|価格|値段)(?:は|が|：|:)\s*\S*\d)/;
const MODEL = /(?:\bclaude-[a-z0-9][\w.-]*|\bgpt-[\w.-]+|\bo[134](?:-mini|-pro)?\b|\bgemini[- ](?:\d[\w.-]*|pro|flash|ultra|nano)|\bGemini \d|Claude (?:Opus|Sonnet|Haiku|Fable)(?: \d[\d.]*)?|\bGPT-\d|\bLlama ?\d|DALL[·・-]?E ?\d|Stable Diffusion ?(?:XL|\d)|\bSora ?\d|Midjourney ?v?\d|Imagen ?\d|Veo ?\d|ChatGPT (?:Plus|Pro|Team|Enterprise|Free)|Claude (?:Pro|Max|Team)|コンテキスト(?:の長さ|長)?(?:は|が)?\s*\d|\d+\s*[kKＫ万]\s*トークン)/;
const LAW_NAMES = /(?:著作権法|個人情報(?:保護)?法|特定商取引法|特商法|景品表示法|景表法|消費者契約法|電気通信事業法|資金決済法|割賦販売法|下請法|フリーランス(?:新)?法|電波法|薬機法|不正アクセス禁止法|特定電子メール法|迷惑メール(?:防止)?法|電子帳簿保存法|電帳法|インボイス制度|適格請求書|労働基準法|道路交通法|航空法|民法|刑法|会社法|商標法|特許法|意匠法|不正競争防止法|障害者差別解消法|プロバイダ責任制限法|情報流通プラットフォーム対処法|AI ?推進法|AI ?事業者ガイドライン|EU ?AI ?Act|AI ?法(?![人律])|GDPR|CCPA|COPPA|ePrivacy|DMCA|改正法|施行(?:日|され|する)|法改正|第\s*\d+\s*条|確定申告|源泉徴収|消費税率?\s*(?:は|が|の|：)?\s*\d+\s*[%％]|軽減税率|所得税|住民税|マイナ保険証|e-Tax|補助金|助成金|給付金|年金|健康保険|雇用保険|育児休業|児童手当|奨学金|成年年齢|(?:消費者|国民生活|法テラス|警察|労働)(?:ホットライン|相談|センター)|相談窓口|#\s?9110|#\s?7119|#\s?8000|\b188\b|\b189\b|0120-\d|0570-\d)/;
const LAW_GENERIC = /([一-龥]{1,6})法(?![人則師廷])/g;
const NOT_LAW = /(?:方|文|手|用|技|寸|魔|作|記|書|話|算|製|療|戦|論|加|減|乗|除|分|納|繹|去|述|名|号|式|画|奏|唱|歩|泳|理|解|測|定|勝|兵|処|筆|遠近|説|仏|商|調|語|演|教|学|読|指|撃|成|発想|算|計|割|刷|則|拳|呼吸|視|撮|保存|表現|描|塗|配色|照|照明|配置|構図|組|変換|整|圧縮|暗|符号|探索|近似|微分|積分|補間|差分|平均|最小二乗|重心|置換|反復|再帰|二分|消|対処|療)$/;
// 規格は、版の番号まで書いてある所だけ（WCAG の達成基準 1.4.3 などは版ではないので拾わない）
const STD = /(?:\bRFC ?\d{3,}|\bWCAG ?2\.[0-2](?![.\d])|\bWCAG ?3(?![.\d])|\bISO(?:\/IEC)? ?(?!8601)\d{3,}|\bJIS ?X ?8341|\bECMAScript ?20\d\d|\bES20\d\d|\bUnicode ?\d+(?:\.\d)?|\bHTTP\/3|\bManifest V[23]|\bMV[23]\b|\bTLS ?1\.[0-3]|\bBluetooth ?\d\.\d|\bBaseline ?20\d\d|\bARIA ?1\.\d|\bOpenAPI ?\d(?:\.\d)?|\bEPUB ?\d|\bPDF ?\d\.\d|\bOAuth ?2\.1)/;
// 種類を決めるときだけ使う、ゆるい手がかり（候補を拾うのには使わない）
const AI_TOOL = /Claude Code|ChatGPT|Gemini|Copilot|Cursor|NotebookLM|AI ?ツール|AI ?エージェント|生成 ?AI|モデル/;
const LAW_WORDS = /法律|法令|法務|著作権|条例|制度|規制|行政|官公庁|窓口/;

/* ---------- 日付 ---------- */
const DATE = /(\d{4})年\s*(\d{1,2})月\s*(?:(\d{1,2})日)?/;
const ASOF = /(\d{4})年\s*(\d{1,2})月\s*(?:(\d{1,2})日)?\s*(?:の?時点|現在|に確認|に確かめ)/g;
const ymd = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
function parseJa(s){ const m = DATE.exec(s || ''); return m ? ymd(+m[1], +m[2], m[3] ? +m[3] : 1) : null; }
function addMonths(iso, n){ const [y, m, d] = iso.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1 + n, 1)); const last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); return ymd(t.getUTCFullYear(), t.getUTCMonth() + 1, Math.min(d, last)); }
const jaDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${y}年${m}月${d}日`; };

/* ---------- 引数 ---------- */
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? (args[i + 1] || '') : null; };
const today = opt('--today') || new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(today)){ console.error('--today は 2027-04-01 の形で書きます'); process.exit(1); }

/* ---------- 種類を決める ---------- */
function lawHit(text){
  if (LAW_NAMES.test(text)) return true;
  for (const m of text.matchAll(LAW_GENERIC)){ const head = m[1]; if (!NOT_LAW.test(head) && /(?:法|律|令|制|保護|規制|取引|表示|契約|事業|権|禁止|防止|責任|推進|促進|基本|対策|処罰)$/.test(head + '法')) return true; }
  return false;
}
function kindOf(text, urls){
  for (const [k, re] of URL_RULES) if (urls.some(u => re.test(u))){
    // AI の会社の出典でも、本文が料金の話なら料金にする
    if (k === 'ai' && PRICE_WORD.test(text) && PRICE.test(text)) return 'price';
    return k;
  }
  if (PRICE_WORD.test(text) && PRICE.test(text)) return 'price';
  if (lawHit(text) || LAW_WORDS.test(text)) return 'law';
  if (MODEL.test(text) || AI_TOOL.test(text)) return 'ai';
  if (STD.test(text)) return 'std';
  return 'other';
}
// 候補（出典なし）は、手がかりがあった物だけ。何に当たったかも返す。法律を先に見る（料金の数字より重い）
function candidateHit(text){
  const l = LAW_NAMES.exec(text); if (l) return ['law', l[0]];
  const m = PRICE.exec(text); if (m && PRICE_WORD.test(text)) return ['price', m[0]];
  const a = MODEL.exec(text); if (a) return ['ai', a[0]];
  const s = STD.exec(text); if (s) return ['std', s[0]];
  return null;
}

/* ---------- 集める ---------- */
const BASE = (/<loc>([^<]+)<\/loc>/.exec(fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8')) || [, ''])[1];
const first = loadPage('glossary.html');
const records = [];
const quiet = console.warn; console.warn = () => {};   // 読み込み中の「annotate: 項目が見つかりません」などは check.js の仕事
first.dicts.forEach((d) => {
  const { cfg } = loadPage(d.file);
  if (!cfg) return;
  const dict = d.short || d.title, page = d.file;
  // 「2026年12月時点」の日付。日まで無いときは、その月の1日として数える（早めに見直す側に倒す）
  const asOfIn = (text) => [...text.matchAll(ASOF)].map(m => ({ date:ymd(+m[1], +m[2], m[3] ? +m[3] : 1), month:!m[3], at:m.index })).sort((x, y) => x.date < y.date ? -1 : 1)[0] || null;
  // 2. ページ全体の「〇年〇月時点」
  const flat = (v) => Array.isArray(v) ? v.map(flat).join(' ') : (v && typeof v === 'object') ? Object.values(v).map(flat).join(' ') : strip(v);
  const pageText = strip(cfg.lead) + ' ' + flat(cfg.howto || '');
  const pageAsOf = asOfIn(pageText);
  if (pageAsOf) records.push({ how:'page', dict, page, tab:'（ページ全体の説明）', tabId:'', name:'説明文の「時点」', checked:pageAsOf.date, month:pageAsOf.month, source:[], kind:kindOf(pageText + ' ' + strip(cfg.title), []), note:'辞典全体の日付。中の項目を見直したら、ここの日付も書き換える' });
  // どこにも無いときの最後の手がかり：その辞典のページと data のファイルのどこかにある「〇年〇月時点」（いちばん古い日）
  // 2冊以上のページが読み込む data/*.js（data/levels.js など全ページ共通の物）は、ほかの辞典の日付が混ざるので見ない
  const files = [page].concat([...fs.readFileSync(path.join(root, page), 'utf8').matchAll(/src="(data\/[\w-]+\.js)"/g)].map(m => m[1]).filter(f => !SHARED_DATA.has(f)));
  const dictAsOf = asOfIn(files.map(f => strip(fs.readFileSync(path.join(root, f), 'utf8'))).join(' '));
  (cfg.tabs || []).forEach((tab) => {
    const tabLabel = strip(tab.label);
    // 確認日のない候補は、いちばん近い「時点」（節の説明 → タブの説明 → ページの説明 → 辞典の中のどこか）を引き継ぐ
    const tabAsOf = asOfIn(strip(tab.intro || ''));
    let inherit = null;
    const scan = (name, text, it, where) => {
      const urls = (it && it.source || []).map(s => s[1] || '');
      const plain = strip(text);
      if (it && (it.source || it.checked)){
        records.push({ how:'annotate', dict, page, tab:tabLabel, tabId:tab.id, name, checked:parseJa(it.checked), month:!/日/.test(it.checked || ''), source:it.source || [], verify:it.verify || '', kind:kindOf(name + ' ' + plain + ' ' + (it.source || []).map(s => s[0]).join(' '), urls) });
        return;
      }
      // 説明のほか、見本（demo・h・init で作る画面）の注記に「〇年〇月時点」が書いてあることもある
      const asof = asOfIn(plain + ' ' + (it ? [it.demo, it.h, it.note, typeof it.init === 'function' ? String(it.init) : ''].filter(v => typeof v === 'string').map(strip).join(' ') : ''));
      if (asof){
        records.push({ how:'asof', dict, page, tab:tabLabel, tabId:tab.id, name, checked:asof.date, month:asof.month, source:[], kind:kindOf(name + ' ' + plain, []), where });
        return;
      }
      const hit = candidateHit(name + ' ' + plain);
      if (hit) records.push({ how:'guess', dict, page, tab:tabLabel, tabId:tab.id, name, checked:null, inherit, source:[], hit:hit[1], kind:hit[0], where });
    };
    const from = (a, where) => a ? { date:a.date, month:a.month, where } : null;
    inherit = from(tabAsOf, 'タブ') || from(pageAsOf, 'ページ') || from(dictAsOf, '辞典の中の別の所');
    if (tab.intro) scan('（タブの説明）', tab.intro, null, 'intro');
    (tab.sections || []).forEach((sec) => {
      inherit = from(asOfIn(strip(sec.title || '') + ' ' + strip(sec.note || '')), '節') || from(tabAsOf, 'タブ') || from(pageAsOf, 'ページ') || from(dictAsOf, '辞典の中の別の所');
      // 表のある節に VD.annotate で出典・確認日を付けたときは、節の説明と表の行をまとめて1件として数える
      const tableNoted = !!(sec.table && (sec.source || sec.checked));
      if (tableNoted) scan(strip(sec.title), strip(sec.note || '') + ' ' + (Array.isArray(sec.table.rows) ? sec.table.rows.map((r) => Array.isArray(r) ? r.map(strip).join(' ') : '').join(' ') : ''), sec, 'table');
      else if (sec.note) scan(`（${strip(sec.title)}の説明）`, sec.note, null, 'note');
      (sec.items || []).forEach((it) => scan(strip(it.name) || strip(it.en), it.desc || '', it, 'item'));
      if (!tableNoted && sec.table && Array.isArray(sec.table.rows)) sec.table.rows.forEach((r) => Array.isArray(r) && scan(strip(r[0]), r.slice(1).map(strip).join(' '), null, 'table'));
    });
  });
});
console.warn = quiet;

// 同じ項目が2つの節に出てくることがあるので、辞典・タブ・項目名・出典が同じ物は1つにする
const seen = new Set();
for (let i = records.length - 1; i >= 0; i--){ const r = records[i], k = [r.dict, r.tab, r.name, r.how, JSON.stringify(r.source)].join('\u0001'); if (seen.has(k)) records.splice(i, 1); else seen.add(k); }

/* ---------- 次に見直す日 ---------- */
records.forEach((r) => {
  r.months = KIND[r.kind].months;
  const base = r.checked || (r.inherit && r.inherit.date) || null;
  r.base = base;
  r.next = base ? addMonths(base, r.months) : null;
  r.due = !!(r.next && r.next <= today);
});

/* ---------- 出す ---------- */
const HOW = { annotate:'出典・確認日あり', page:'ページの「時点」', asof:'項目の「時点」', guess:'出典なし・要確認の候補' };
if (args.includes('--stats')){
  const t = {}; records.forEach(r => { t[r.kind] = t[r.kind] || {}; t[r.kind][r.how] = (t[r.kind][r.how] || 0) + 1; });
  KINDS.forEach(k => console.log(k.label.padEnd(20), JSON.stringify(t[k.id] || {})));
  console.log('合計', records.length);
  if (args.includes('--sample')){ const how = opt('--sample'); records.filter(r => r.how === how || r.kind === how).forEach(r => console.log(`[${r.kind}] ${r.dict} / ${r.tab} / ${r.name} … ${r.hit || r.text || (r.source[0] || [])[1] || ''}`)); }
  process.exit(0);
}

const esc = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const linkTo = (r) => r.tabId ? `${BASE}${r.page}#${r.tabId}` : `${BASE}${r.page}`;
const srcCell = (r) => r.source.length ? r.source.map(([n, u]) => u ? `[${esc(n)}](${u})` : esc(n)).join('<br>') : (r.how === 'guess' ? `なし（「${esc(r.hit)}」）` : 'なし');
const jaMonth = (iso) => { const [y, m] = iso.split('-').map(Number); return `${y}年${m}月`; };
const dateCell = (r) => r.checked ? (r.month ? `${jaMonth(r.checked)}時点` : jaDate(r.checked)) : (r.inherit ? `なし（${r.inherit.where === '辞典の中の別の所' ? '辞典の中の別の所' : r.inherit.where + 'の説明'}に ${r.inherit.month ? jaMonth(r.inherit.date) + '時点' : jaDate(r.inherit.date)}）` : 'なし')
const nextCell = (r) => r.next ? (r.due ? `⚠ **${jaDate(r.next)}**` : jaDate(r.next)) : '—';
const dateCellGuess = (r) => r.inherit ? dateCell(r) : '—';
const order = (a, b) => (a.next || '9999') < (b.next || '9999') ? -1 : (a.next || '9999') > (b.next || '9999') ? 1 : 0;

if (args.includes('--due')){
  const due = records.filter(r => r.due || (args.includes('--undated') && !r.next)).sort(order);
  const undated = records.filter(r => !r.next).length;
  if (!due.length) console.log(`${jaDate(today)}の時点で、見直す日を過ぎた物はありません。`);
  KINDS.forEach(k => {
    const rs = due.filter(r => r.kind === k.id); if (!rs.length) return;
    console.log(`\n■ ${k.label}（${rs.length} 件・${k.months} か月ごと）`);
    rs.forEach(r => console.log(`  ${r.next ? jaDate(r.next) : '確認日なし'}  ${r.dict} / ${r.tab} / ${r.name}${r.source[0] ? '  ' + r.source[0][1] : r.hit ? `  （「${r.hit}」）` : ''}`));
  });
  if (!args.includes('--undated') && undated) console.log(`\n（確認日のない「要確認の候補」が ${undated} 件あります。--undated を付けると一緒に出します）`);
  process.exit(0);
}

const L = [];
const counts = KINDS.map(k => [k, records.filter(r => r.kind === k.id)]);
const dueAll = records.filter(r => r.due).length;
L.push('# 変わりやすい情報の定期点検リスト', '');
L.push(`> 自動生成（\`node tools/checklist.js\`）。手で編集しない。作成日：${jaDate(today)}`, '');
L.push('料金・無料枠・AIモデルの名前や機能・法律や制度・公的な窓口・規格は、書いたあとに変わります。');
L.push('この一覧は、辞典の中のそうした所を集めて、**いつ見直すか**を決めたものです。', '');
L.push('## 使い方', '');
L.push('1. **月に1回**、`node tools/checklist.js --due` を実行して、見直す日を過ぎた物を出します（ファイルは書き換えません）。');
L.push('2. 出典のページを開いて、辞典の文章と見比べます。変わっていたら、その辞典のブランチ（`page/<辞典名>`）で直します。');
L.push('3. 変わっていなくても、確かめたら `data/*.js` の最後の `VD.annotate` の `checked` を、確かめた日に書き換えます。出典が無い項目なら、`source`（出典の名前と URL）と `checked` を足します。');
L.push('4. `node tools/checklist.js` でこの一覧を作り直し、直した辞典と一緒にコミットします。');
L.push('', '- 「出典なし・要確認の候補」は、出典も確認日もない項目の中から、料金・モデル名・法律・規格の版などの書き方を機械的に拾った物です。拾いまちがいもあります。本当に変わりやすい事実なら、`VD.annotate` で出典と確認日を付けると、上の表に移ります。');
L.push('- 確認日の無い候補は、日付の手がかりを近い順に探し直します：項目の説明と見本の注記 → 節の題名と説明 → タブの説明 → ページの説明 → 同じ辞典の中の別の所（いちばん古い日）。見つかればその日から数え、それでも無ければ確認日・次に見直す日とも「—」にします（出典を確かめて `VD.annotate` を付けるまで、見直す日は決まりません）。「〇月時点」のように日が無いときは、その月の1日から数えます。');
L.push(`- \`--due --undated\` で候補も含めて出せます。\`--today 2027-04-01\` で「今日」を変えて試せます。`, '');
L.push('### 見直す間隔の目安', '');
L.push('| 種類 | 間隔 | 理由 |', '|---|---|---|');
KINDS.forEach(k => L.push(`| ${k.label} | ${k.months} か月 | ${k.why} |`));
L.push('', '## まとめ', '');
L.push('| 種類 | 出典・確認日あり | ページ・項目の「時点」 | 出典なし・要確認の候補 | 合計 | 見直す日を過ぎた物 |', '|---|---:|---:|---:|---:|---:|');
counts.forEach(([k, rs]) => L.push(`| [${k.label}](#${k.id}) | ${rs.filter(r => r.how === 'annotate').length} | ${rs.filter(r => r.how === 'page' || r.how === 'asof').length} | ${rs.filter(r => r.how === 'guess').length} | ${rs.length} | ${rs.filter(r => r.due).length} |`));
L.push(`| 合計 | ${records.filter(r => r.how === 'annotate').length} | ${records.filter(r => r.how === 'page' || r.how === 'asof').length} | ${records.filter(r => r.how === 'guess').length} | ${records.length} | ${dueAll} |`, '');
if (dueAll) L.push(`⚠ 作成日（${jaDate(today)}）の時点で、見直す日を過ぎた物が **${dueAll} 件**あります（表の ⚠ の行）。`, '');
counts.forEach(([k, rs]) => {
  L.push(`<a id="${k.id}"></a>`, '', `## ${k.label}（${k.months} か月ごと）`, '');
  const dated = rs.filter(r => r.how !== 'guess').sort(order), guess = rs.filter(r => r.how === 'guess').sort(order);
  if (dated.length){
    L.push('| 辞典 | タブ | 項目 | 出典 | 確認日 | 次に見直す日 |', '|---|---|---|---|---|---|');
    dated.forEach(r => L.push(`| ${esc(r.dict)} | [${esc(r.tab)}](${linkTo(r)}) | ${esc(r.name)}${r.verify ? `<br><sub>${esc(r.verify)}</sub>` : ''}${r.note ? `<br><sub>${esc(r.note)}</sub>` : ''} | ${srcCell(r)} | ${dateCell(r)} | ${nextCell(r)} |`));
    L.push('');
  } else L.push('出典・確認日の付いた項目はまだありません。', '');
  if (guess.length){
    L.push('<details>', `<summary>出典なし・要確認の候補（${guess.length} 件）</summary>`, '');
    L.push('| 辞典 | タブ | 項目 | 手がかり | 確認日 | 次に見直す日 |', '|---|---|---|---|---|---|');
    guess.forEach(r => L.push(`| ${esc(r.dict)} | [${esc(r.tab)}](${linkTo(r)}) | ${esc(r.name)} | 「${esc(r.hit)}」 | ${dateCellGuess(r)} | ${nextCell(r)} |`));
    L.push('', '</details>', '');
  }
});
fs.mkdirSync(path.join(root, 'docs'), { recursive:true });
fs.writeFileSync(path.join(root, 'docs', 'checklist.md'), L.join('\n'));
console.log(`docs/checklist.md を作りました（${records.length} 件、うち見直す日を過ぎた物 ${dueAll} 件）`);
counts.forEach(([k, rs]) => console.log(`  ${k.label}: ${rs.length} 件（出典あり ${rs.filter(r => r.how === 'annotate').length}・時点 ${rs.filter(r => r.how === 'page' || r.how === 'asof').length}・候補 ${rs.filter(r => r.how === 'guess').length}）`));
