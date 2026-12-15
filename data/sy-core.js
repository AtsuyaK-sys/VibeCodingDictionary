/* 創作・物語辞典 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   SYC.beats  … 三幕の構成で、話の長さから、大事な場面の位置（目安）を出す
   SYC.voice  … 登場人物の一人称と語尾の設定と、せりふを見比べて、口調のぶれを見つける
   SYC.mora   … かなの行の、音の数（拍・モーラ）を数える（歌詞の字数合わせ）
   SYC.dice   … 「2d6+1」のようなサイコロの式を振る（TRPG） */
(function(root){
const SYC = {};

/* ---------- 三幕の構成 ---------- */
SYC.BEATS = [
  [0.10, 'きっかけ', '主人公の日常がゆれる出来事'],
  [0.25, '第1幕の終わり', 'もう元にもどれない決心'],
  [0.50, '中間点', '目的や状況がひっくり返る'],
  [0.75, 'いちばんの危機', 'すべてを失いそうになる'],
  [0.90, 'クライマックス', '主人公が自分で決めて立ち向かう'],
];
SYC.beats = (total) => SYC.BEATS.map(([r, name, what]) => ({ at:Math.max(1, Math.round(total * r)), name, what, act:r < 0.25 ? 1 : r < 0.75 ? 2 : 3 }));

/* ---------- 口調のぶれ ---------- */
SYC.FIRST = ['わたくし', 'わたし', 'あたし', 'ぼく', 'おれ', 'うち', 'わし', '私', '僕', '俺', '自分', 'オレ', 'ボク'];
SYC.voice = function(sheet, text){
  const me = String(sheet.first || '').trim(), ends = String(sheet.end || '').split(/[、,・\s]+/).map(s => s.replace(/^[〜~]/, '').trim()).filter(Boolean);
  return String(text).split('\n').map(s => s.trim()).filter(Boolean).map(line => {
    const body = line.replace(/^.*?[「『]/, '').replace(/[」』]\s*$/, '');
    const others = SYC.FIRST.filter(w => w !== me && !me.includes(w) && !(w.length < me.length && me.includes(w)) && body.includes(w) && !(me && body.includes(me) && me.includes(w)));
    const tail = body.replace(/[。！？!?…ー〜\s]+$/, '');
    const endOk = !ends.length || ends.some(e => tail.endsWith(e));
    const issues = [];
    if (others.length) issues.push(`一人称が「${others[0]}」（設定は「${me}」）`);
    if (!endOk) issues.push(`語尾が設定（${ends.join('・')}）とちがう`);
    return { line, issues, ok:!issues.length };
  });
};

/* ---------- 音の数（拍） ---------- */
const SMALL = 'ぁぃぅぇぉゃゅょゎァィゥェォャュョヮ';
SYC.mora = function(line){
  const s = String(line).normalize('NFKC').replace(/[\s、。，．,.!?！？「」『』（）()・…〜~]/g, '');
  let n = 0, other = '';
  for (const ch of s){
    if (SMALL.includes(ch)) continue;
    if (/[ぁ-ゖァ-ヺー]/.test(ch)) n++;
    else other += ch;
  }
  return { n, other };
};

/* ---------- サイコロ ---------- */
SYC.dice = function(expr, rnd){
  rnd = rnd || Math.random;
  const m = String(expr).normalize('NFKC').replace(/\s/g, '').toLowerCase().match(/^(\d{0,2})d(\d{1,3})([+-]\d{1,3})?$/);
  if (!m) return null;
  const k = Math.min(+m[1] || 1, 20), sides = +m[2], add = +(m[3] || 0);
  if (sides < 2) return null;
  const rolls = Array.from({ length:k }, () => 1 + Math.floor(rnd() * sides));
  return { rolls, add, total:rolls.reduce((a, b) => a + b, 0) + add, min:k + add, max:k * sides + add };
};

root.SYC = SYC;
if (typeof module !== 'undefined') module.exports = SYC;
})(typeof window !== 'undefined' ? window : globalThis);
