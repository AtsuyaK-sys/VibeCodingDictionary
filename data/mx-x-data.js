/* 実践例集 — 数と見守り。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const IT = {};

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push({ id:'data', label:'数と見守り', icon:'▥',
  intro:'集計・計器・状態・管理の<b>数を見る画面</b>です。いま大丈夫か、次に何をするかが、数字から分かります。下の<b>段階のボタン</b>で、育ち方と頼み方が見られます。数字はすべて架空です。',
  sections:[].filter((s) => s.items.length) });
})();
