/* 実践例集 — 学びと作品。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const IT = {};

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push({ id:'learn', label:'学びと作品', icon:'✎',
  intro:'教材・子ども向け・作品集・ゲームの入口など、<b>さわって分かる画面</b>です。まちがえても続けられる作り方を、下の<b>段階のボタン</b>で見られます。中身はすべて架空です。',
  sections:[].filter((s) => s.items.length) });
})();
