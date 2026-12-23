const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'data', label:'数字を見せる', icon:'▥',
  intro:'数や時間を、画面1枚で伝える見本です。どれも<b>図の長さ・面積・個数が、元の数とぴったり合う</b>ように計算して描いています。頼むときは「何の数の話か」「いちばん言いたい1つの事」「何を1としてかぞえるか（1ミリ＝1円、1枚＝1票）」を言葉にします。画面に「架空の数字」とある物は、この見本のために作った数です。',
  sections:[
    { title:'長さで見せる', layout:'cards lg', items:pick('rain', 'sec', 'band') },
    { title:'切って、積んで、内訳を見せる', layout:'cards lg', items:pick('bread', 'vote', 'books') },
    { title:'数を、その物の姿にする', layout:'cards lg', items:pick('photo', 'water', 'day') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();
