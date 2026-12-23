/* 実践例集 — 道具とアプリ。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const IT = {};

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push(XS.tab({ id:'app', label:'道具とアプリ', icon:'▢',
  intro:'毎日くり返し使う<b>道具の画面</b>です（中身はすべて架空）。',
  sections:[{ title:'', items:pick() }] }));
})();
