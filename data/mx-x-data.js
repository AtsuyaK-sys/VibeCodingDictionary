/* 実践例集 — 数と見守り。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const IT = {};

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'data', label:'数と見守り', icon:'▥',
  intro:'いま大丈夫か、次に何をするかが分かる<b>数の画面</b>です（数字はすべて架空）。',
  sections:[{ title:'', items:pick() }] }));
})();
