/* 実践例集 — 催しと告知。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const IT = {};

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push({ id:'event', label:'催しと告知', icon:'※',
  intro:'展覧会・大会・新商品・募集の<b>知らせる画面</b>です。いつ・どこで・何をすればよいかが、ひと目で分かり、その場で申しこめます。下の<b>段階のボタン</b>で、育ち方と頼み方が見られます。中身はすべて架空です。',
  sections:[].filter((s) => s.items.length) });
})();
