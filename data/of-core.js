/* 事務・段取り辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   OFC.weekday … 「12月15日（月）」のような日付と曜日が合っているかを確かめる
   OFC.mail    … メールの下書きの、件名・宛名・添付・期限・曜日の抜けを見つける
   OFC.common  … 何人かの空いている時間から、全員がそろう時間と、1人だけ合わない時間を出す
   OFC.quad    … 急ぎ × 大事 で、やることを4つに分ける */
(function(root){
const OFC = {};
const WD = '日月火水木金土';

/* ---------- 日付と曜日 ---------- */
OFC.weekday = function(text, year){
  const out = [], re = /(?:(\d{4})[年\/])?(\d{1,2})[月\/](\d{1,2})日?\s*[（(]\s*([日月火水木金土])\s*(?:曜日?)?\s*[）)]/g; let m;
  while ((m = re.exec(text))){
    const y = +(m[1] || year), mo = +m[2], d = +m[3], d0 = new Date(y, mo - 1, d);
    if (d0.getMonth() !== mo - 1){ out.push({ at:m.index, s:m[0], ok:false, real:null, why:`${mo}月${d}日はありません` }); continue; }
    const real = WD[d0.getDay()]; out.push({ at:m.index, s:m[0], ok:real === m[4], real, why:real === m[4] ? '' : `${y}年${mo}月${d}日は${real}曜日です` });
  }
  return out;
};

/* ---------- メール ---------- */
OFC.mail = function(o, year){
  const subj = String(o.subject || '').trim(), body = String(o.body || ''), head = body.trim().split('\n').slice(0, 2).map(l => l.trim().replace(/[、,]$/, '')), issues = [];
  if (!subj) issues.push(['bad', '件名がありません。用件が一目で分かる件名を付けます。']);
  else if ([...subj].length > 40) issues.push(['warn', `件名が ${[...subj].length} 字あります。受信箱で切れないよう、短くします。`]);
  if (!head.some(l => /(様|さま|さん|御中|各位|殿|先生)\s*$/.test(l))) issues.push(['warn', '最初に宛名（〇〇様・〇〇御中）がありません。']);
  const saysAttach = /添付|添えて|お送りします資料/.test(body);
  if (saysAttach && !o.attached) issues.push(['bad', '「添付」と書いてありますが、ファイルが付いていません。']);
  if (!saysAttach && o.attached) issues.push(['warn', 'ファイルが付いていますが、本文で触れていません。']);
  if (/お願い|ください|いただけますか|いただけますでしょうか|ご確認/.test(body) && !/(\d{1,2}[月\/]\d{1,2}|明日|今週|来週|まで|本日中|今日中)/.test(body)) issues.push(['warn', 'お願いごとがあるのに、期限が書かれていません。']);
  OFC.weekday(subj + '\n' + body, year).filter(w => !w.ok).forEach(w => issues.push(['bad', `「${w.s}」：${w.why}。`]));
  issues.sort((a, b) => (a[0] === 'bad' ? 0 : 1) - (b[0] === 'bad' ? 0 : 1));
  return { issues, worst:issues.some(i => i[0] === 'bad') ? 'bad' : issues.length ? 'warn' : 'ok' };
};

/* ---------- 日程 ---------- */
OFC.common = function(people, slots){
  const all = [], near = [];
  slots.forEach(s => { const no = people.filter(p => !p.free.has(s)).map(p => p.name);
    if (!no.length) all.push(s); else if (no.length === 1 && people.length > 2) near.push({ s, who:no[0] }); });
  return { all, near };
};

/* ---------- 急ぎ × 大事 ---------- */
OFC.QUAD = [
  ['すぐやる', '急ぎで大事', 'ok'],
  ['予定に入れる', '大事だが急がない', 'ok'],
  ['人に頼む・短く済ます', '急ぎだが大事でない', 'warn'],
  ['やめる・あとで', '急がず大事でもない', 'bad'],
];
OFC.quad = (urgent, important) => important ? (urgent ? 0 : 1) : (urgent ? 2 : 3);

root.OFC = OFC;
if (typeof module !== 'undefined') module.exports = OFC;
})(typeof window !== 'undefined' ? window : globalThis);
