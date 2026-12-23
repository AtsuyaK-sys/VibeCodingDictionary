const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'layout', label:'並びと組みかえ', icon:'▦',
  intro:'同じ物の<b>並べ方だけを変えて、画面の意味を変える</b>見本です。変わる前と変わった後の両方が1枚の絵になり、間の動きで「どれがどこへ行ったか」を見せます。頼むときは「何を残すか」「何が場所をゆずるか」「並びが変わると何が分かるか」を言葉にします。どの見本も、少し待つと自分で変わり、ボタンでも変えられます。店や人の名前・日付・数字は、すべて架空です。',
  sections:[
    { title:'同じ物を、並べかえる', layout:'cards lg', items:pick('button', 'paper', 'wall') },
    { title:'場所をゆずる・広げる', layout:'cards lg', items:pick('bento', 'news', 'river') },
    { title:'文字の組み方を、変える', layout:'cards lg', items:pick('table', 'board', 'zip') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();
