/* 会議・音声・文字起こし辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   MTC.clean    … 文字起こしの「素起こし → ケバ取り → 整文」
   MTC.actions  … 議事録から「やること」を抜き出し、担当と期限の抜けを探す
   MTC.estimate … 録音の長さから、文字数と A4 の枚数の目安を出す */
(function(root){
const MTC = {};

/* ---------- ケバ取り・整文 ---------- */
// ケバ（意味のない声）。前後の読点もいっしょに消す
const FILLERS = ['えーと', 'えっと', 'えー', 'ええと', 'あのー', 'あの', 'まあ', 'そのー', 'なんか', 'うーん', 'んー', 'ま、'];
const SEIBUN = [
  [/っていう/g, 'という'], [/じゃなくて/g, 'ではなく'], [/じゃない/g, 'ではない'], [/なんで、/g, 'なので、'],
  [/けど、/g, 'が、'], [/ちゃって/g, 'てしまって'], [/っす/g, 'です'], [/てる/g, 'ている'], [/とか/g, 'など'],
];
MTC.clean = function(text, level){
  const marks = [];
  if (!level) return { text, marks, removed:0 };
  let t = text, removed = 0;
  // 言い直し（「そ、それは」「来週、来週の」）
  t = t.replace(/(^|[、。\s])([ぁ-んァ-ン一-龠]{1,4})、\2/g, (m, a, w) => { removed++; marks.push(w + '、' + w); return a + w; });
  for (const f of FILLERS){
    const re = new RegExp('(^|[、。「\\s])' + f.replace(/[、]/g, '') + '[ー〜]*[、\\s]?', 'g');
    t = t.replace(re, (m, a) => { removed++; marks.push(f.replace('、', '')); return a; });
  }
  t = t.replace(/、、+/g, '、').replace(/(^|。)、/g, '$1').replace(/ +/g, ' ').replace(/^\s+/gm, '');
  if (level >= 2){
    for (const [re, to] of SEIBUN) t = t.replace(re, (m) => { removed++; marks.push(m + '→' + to); return to; });
    t = t.replace(/([^。！？\n])\n/g, '$1。\n').replace(/([^。！？\n])$/, '$1。');
  }
  return { text:t, marks, removed };
};

/* ---------- やることの抜き出し ---------- */
const WHO = /([一-龠ァ-ンA-Za-z]{1,8})(さん|くん|様|部長|課長|チーム)(が|は|に|から)?/;
const WHEN = /(\d{1,2}月\d{1,2}日|\d{1,2}\/\d{1,2}|今日|明日|あさって|今週|来週|再来週|月末|週明け|[月火水木金土日]曜(日)?|次回(の会議)?)(中|まで)?(に)?/;
const DO = /(します|する|やります|やる|送ります|送る|作ります|作る|まとめます|まとめる|確認します|確認する|調べます|調べる|連絡します|連絡する|お願いします|準備します|出します|直します|決めます|用意します)/;
MTC.actions = function(text){
  return text.replace(/\r/g, '').split(/[。\n]/).map(s => s.trim()).filter(s => s && DO.test(s)).map(s => {
    const w = s.match(WHO), d = s.match(WHEN);
    const who = w ? w[1] + w[2] : (/^(私|わたし|自分)/.test(s) ? '（話した人＝？）' : '');
    const when = d ? d[0].replace(/(に)$/, '') : '';
    const miss = []; if (!who || /？/.test(who)) miss.push('担当'); if (!when) miss.push('期限');
    if (/(など|とか|いい感じ|なるべく|できれば|検討)/.test(s)) miss.push('中身があいまい');
    return { text:s, who, when, miss };
  });
};

/* ---------- 録音の長さと文字数 ---------- */
MTC.estimate = function(minutes, cpm, perPage){
  perPage = perPage || 1200; const chars = Math.round(minutes * cpm);
  return { chars, pages:Math.max(1, Math.ceil(chars / perPage)), summary:Math.max(200, Math.round(chars * 0.05 / 100) * 100) };
};

root.MTC = MTC;
if (typeof module !== 'undefined') module.exports = MTC;
})(typeof window !== 'undefined' ? window : globalThis);
