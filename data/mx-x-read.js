/* 実践例集 — 読み物と資料。型は data/mx-x-core.js（XS.item）。見本は data/mx-x-shop.js */
(function(){
const IT = {};

const pick = (...k) => k.filter((x) => IT[x]).map((x) => IT[x]);
TABS.push({ id:'read', label:'読み物と資料', icon:'¶',
  intro:'記事・図解・説明書・発表の<b>読ませる画面</b>です。どこから読み、どこで止まり、何を持ち帰るか。その順番の作り方を、下の<b>段階のボタン</b>で見られます。中身はすべて架空です。',
  sections:[].filter((s) => s.items.length) });
})();
