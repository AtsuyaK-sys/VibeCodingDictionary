/* 画像の読み取り・編集辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   IMC.confuse  … 文字の読み取り（OCR）でまちがえやすい字（O と 0、カ と 力 など）を、前後の字から見つける
   IMC.alt      … 画像の代わりの文（alt）の書き方を確かめる
   IMC.pixelate … 画素の並びの、指定した四角をモザイクにする
   IMC.meta     … 写真に付いている情報（位置・日時など）のうち、共有で気をつける物を出す
   IMC.prompt   … 画像を作る頼み方を、部品から組み立てる */
(function(root){
const IMC = {};

/* ---------- 読みまちがえやすい字 ---------- */
const KATA = /[゠-ヿ]/, KANJI = /[一-鿿々]/, DIG = /[0-9０-９]/;
const K2J = { 'ロ':'口', 'カ':'力', 'エ':'工', 'ニ':'二', 'ハ':'八', 'タ':'夕', 'ト':'卜', 'ー':'一' };
const J2K = Object.fromEntries(Object.entries(K2J).map(([k, v]) => [v, k]));
IMC.confuse = function(text){
  const s = [...String(text)], out = [];
  s.forEach((c, i) => {
    const p = s[i - 1] || '', n = s[i + 1] || '', nn = s[i + 2] || '';
    const nearDig = DIG.test(p) || DIG.test(n) || (/[,.，]/.test(n) && DIG.test(nn));
    if (/[OoＯ]/.test(c) && (DIG.test(p) || DIG.test(n))) out.push({ i, ch:c, sug:'0', why:'数字の中の O は、0（ゼロ）かも' });
    else if (/[lIｌ|]/.test(c) && nearDig) out.push({ i, ch:c, sug:'1', why:'数字の中の l や I は、1 かも' });
    else if (K2J[c] && c !== 'ー' && (KANJI.test(p) || KANJI.test(n)) && !KATA.test(p) && !KATA.test(n)) out.push({ i, ch:c, sug:K2J[c], why:`漢字のとなりのカタカナ「${c}」は、漢字の「${K2J[c]}」かも` });
    else if (J2K[c] && c !== '一' && (KATA.test(p) || KATA.test(n)) && !KANJI.test(p) && !KANJI.test(n)) out.push({ i, ch:c, sug:J2K[c], why:`カタカナのとなりの漢字「${c}」は、カタカナの「${J2K[c]}」かも` });
  });
  return out;
};

/* ---------- alt ---------- */
IMC.alt = function(alt, kind){
  const a = String(alt == null ? '' : alt).trim(), msgs = [];
  if (kind === 'deco'){
    if (a) msgs.push(['warn', '飾りの画像は、alt を空（alt=""）にすると、読み上げで飛ばされます。']);
    return { ok:!a, msgs:msgs.length ? msgs : [['ok', '✓ 飾りなので空で正しいです。読み上げでは飛ばされます。']] };
  }
  if (!a) return { ok:false, msgs:[['bad', '中身のある画像に alt がありません。読み上げで何も伝わりません。']] };
  if (/\.(jpe?g|png|gif|webp|svg)$|^(img|dsc|image)[_-]?\d+/i.test(a)) msgs.push(['bad', 'ファイルの名前になっています。画像が伝えたいことを書きます。']);
  if (/^(画像|写真|イラスト|図|イメージ|アイコン)(：|:|の|は)?|(image|picture|photo|icon) of/i.test(a)) msgs.push(['warn', '「画像」「写真」などの言葉は要りません。読み上げで、画像だということは伝わります。']);
  if ([...a].length > 120) msgs.push(['warn', `${[...a].length} 字あります。長い説明は、画像の近くの本文に書きます。`]);
  if (kind === 'chart' && !/\d/.test(a)) msgs.push(['warn', 'グラフなら、伝えたい数字や傾き（増えた・減った）を入れます。']);
  return { ok:!msgs.some(m => m[0] === 'bad') && !msgs.length, msgs:msgs.length ? msgs : [['ok', '✓ 画像が伝えたいことが書けています。']] };
};

/* ---------- モザイク ---------- */
IMC.pixelate = function(data, w, h, r, block){
  const b = Math.max(1, Math.round(block));
  const x0 = Math.max(0, r.x), y0 = Math.max(0, r.y), x1 = Math.min(w, r.x + r.w), y1 = Math.min(h, r.y + r.h);
  for (let by = y0; by < y1; by += b) for (let bx = x0; bx < x1; bx += b){
    const ex = Math.min(bx + b, x1), ey = Math.min(by + b, y1); let R = 0, G = 0, B = 0, A = 0, n = 0;
    for (let y = by; y < ey; y++) for (let x = bx; x < ex; x++){ const k = (y * w + x) * 4; R += data[k]; G += data[k + 1]; B += data[k + 2]; A += data[k + 3]; n++; }
    R /= n; G /= n; B /= n; A /= n;
    for (let y = by; y < ey; y++) for (let x = bx; x < ex; x++){ const k = (y * w + x) * 4; data[k] = R; data[k + 1] = G; data[k + 2] = B; data[k + 3] = A; }
  }
  return data;
};

/* ---------- 写真の情報 ---------- */
IMC.META = [
  ['gps', '位置情報', '35.6812, 139.7671', 'bad', '撮った場所が分かります。家や学校で撮った写真なら、住んでいる所が知られます。'],
  ['time', '撮影の日時', '2026:12:15 18:42', 'warn', 'いつそこにいたかが分かります。'],
  ['device', 'カメラ・スマホの機種', 'Phone 15', '', 'ふつうは問題になりにくい情報です。'],
  ['owner', '撮った人の名前', 'Yamada Taro', 'warn', '設定によっては、名前が入っていることがあります。'],
];
IMC.meta = function(keep){
  const risks = IMC.META.filter(([k, , , lv]) => keep[k] && lv);
  return { risks, worst:risks.some(r => r[3] === 'bad') ? 'bad' : risks.length ? 'warn' : 'ok' };
};

/* ---------- 作る頼み方 ---------- */
IMC.PARTS = [['subject', '何を', true], ['style', 'どんな絵柄で', false], ['comp', '構図・向き', false], ['light', '光・色', false], ['ratio', '縦横の比', false], ['avoid', '入れない物', false]];
IMC.prompt = function(p){
  const has = (k) => p[k] && String(p[k]).trim(); const t = (k) => String(p[k]).trim();
  const missing = IMC.PARTS.filter(([k]) => !has(k)).map(([k, label, need]) => ({ k, label, need }));
  const s = [];
  if (has('subject')) s.push(t('subject'));
  if (has('style')) s.push(`絵柄は${t('style')}`);
  if (has('comp')) s.push(`構図は${t('comp')}`);
  if (has('light')) s.push(`光と色は${t('light')}`);
  let text = s.length ? s.join('。') + '。' : '';
  if (has('ratio')) text += `縦横の比は ${t('ratio')}。`;
  if (has('avoid')) text += `${t('avoid')}は入れない。`;
  if (text) text += '文字は入れない。実在の人物や、ほかの作品のキャラクターに似せない。';
  return { prompt:text, missing };
};

root.IMC = IMC;
if (typeof module !== 'undefined') module.exports = IMC;
})(typeof window !== 'undefined' ? window : globalThis);
