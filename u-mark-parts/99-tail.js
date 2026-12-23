const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'mark', label:'しるし・題字', icon:'印',
  intro:'店のしるし（ロゴ）・題字・看板が動いて、<b>どう作られたか・どこで使われるか・何を表すか</b>を伝える見本です。どのしるしも、止めた形だけで分かるように、線の太さとすき間をそろえてから動かしています。頼むときは「何と何を重ねた形か」「いちばん小さく使う場所はどこか」「動きは、作り方と意味のどちらを見せるか」を言葉にします。店・催し・映画の名前は、すべて架空です。',
  sections:[
    { title:'作られ方が、そのまま形の理由になる', layout:'cards lg', items:pick('kagi', 'sagi', 'hako') },
    { title:'使う場所に合わせて、形が変わる', layout:'cards lg', items:pick('hari', 'shio', 'zoo') },
    { title:'素材と光で、見え方が変わる', layout:'cards lg', items:pick('okojo', 'yaki', 'kyaku') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();
