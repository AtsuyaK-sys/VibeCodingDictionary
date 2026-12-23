/* 実践例集 — 読み物と資料。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const IT = {};

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'read', label:'読み物と資料', icon:'¶',
  intro:'順に読ませて、分からせる<b>読み物の画面</b>です（中身はすべて架空）。',
  sections:[{ title:'', items:pick() }] }));
})();
