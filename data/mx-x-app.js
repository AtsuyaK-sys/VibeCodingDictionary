/* 実践例集 — 道具とアプリ。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const IT = {};

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push({ id:'app', label:'道具とアプリ', icon:'▢',
  intro:'毎日使う<b>道具の画面</b>です。記録・予約・買い物・設定。何度も開く物なので、少ない手数で終わることを大切にしています。下の<b>段階のボタン</b>で、骨組みから完成までの育ち方と、その段階でAIに送った文が見られます。中身はすべて架空です。',
  sections:[].filter((s) => s.items.length) });
})();
