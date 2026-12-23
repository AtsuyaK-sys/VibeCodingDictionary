/* 実践例集 — 催しと告知。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const IT = {};

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'event', label:'催しと告知', icon:'※',
  intro:'いつ・どこで・何をするかを知らせて、申しこみまで進む<b>告知の画面</b>です（中身はすべて架空）。',
  sections:[{ title:'', items:pick() }] }));
})();
