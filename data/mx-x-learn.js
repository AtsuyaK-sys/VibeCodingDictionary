/* 実践例集 — 学びと作品。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const IT = {};

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'learn', label:'学びと作品', icon:'✎',
  intro:'さわって覚える・見せる<b>学びと作品の画面</b>です（中身はすべて架空）。',
  sections:[{ title:'', items:pick() }] }));
})();
