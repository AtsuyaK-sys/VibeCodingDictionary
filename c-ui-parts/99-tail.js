
/* ---- 登録 ---- */
const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'ui', label:'UIに生かす', icon:'▣', intro:'ほかのタブで見た動きを、待つ・確かめる・並べる・知らせるなどの<b>画面の用事</b>に合わせて作り直しました。それぞれの説明に、もとの生き物や自然と、なぜその場面に合うかを書いています。どれも、触ると自動の実演が止まり、マウス・指・キーボードで操作できます。店・施設の名前や数値は、すべて架空です。', sections:[
{ title:'確かめる・見比べる', note:'押しまちがいや入れまちがいに、動きで気づけるようにします。', layout:'cards lg', items:pick('trap', 'flake') },
{ title:'待つ・知らせる', note:'「生きて動いている」「読んだ」「増えた」を、読むじゃまをせずに伝えます。', layout:'cards lg', items:pick('legs', 'hover', 'mimosa') },
{ title:'始める・開く・並べる', note:'何もない所から始め、必要な物を手もとへ集めます。', layout:'cards lg', items:pick('vine', 'fern', 'dune', 'seeds') },
].filter(s => s.items.length) });
const notes = {}; for (const k in NOTE) if (IT[k]) notes[IT[k].name] = NOTE[k];
VD.annotate(TABS, notes);
})();
