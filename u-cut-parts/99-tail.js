const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'cut', label:'つなぎ・切りかえ', icon:'／',
  intro:'場面から場面へ<b>替わる1〜2秒</b>の見本です。どれも、前と後の2つの場面に「同じ物」が1つあります。形・色・動きの続き・進む速さ・光・音・目の向き。それがそろうと、急に替わっても、見る人は迷いません。頼むときは「2つの場面で何が同じか」「どの瞬間に替えるか」「替わると、どんな意味が生まれるか」を言葉にします。<b>「つなぎをゆっくり見る」</b>を押すと4分の1の速さになり、そろえた所に細い線が出ます。店・催し・作品の名前は、すべて架空です。',
  sections:[
    { title:'同じ形・同じ動きで、つなぐ', layout:'cards lg', items:pick('tama', 'tobi', 'mori') },
    { title:'かくす・回す・裏返す', layout:'cards lg', items:pick('truck', 'kage', 'mizu') },
    { title:'光・音・目の向きで、つなぐ', layout:'cards lg', items:pick('yuki', 'oto', 'inu') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();
