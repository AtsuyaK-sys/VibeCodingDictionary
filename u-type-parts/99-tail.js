const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'type', label:'文字が主役', icon:'文',
  intro:'写真も絵も使わず、<b>文字だけで画面1枚を持たせる</b>見本です。書体・太さ・大きさ・空き・並ぶ向きが、そのまま絵になります。頼むときは「どの字を主役にするか」「ほかの字の何倍にするか」「その字が動く理由は何か」を言葉にします。店や催しの名前・日付・数字は、すべて架空です。',
  sections:[
    { title:'1つの字が、意味を変える', layout:'cards lg', items:pick('comma', 'hito', 'whale') },
    { title:'引いて見ると、別の物になる', layout:'cards lg', items:pick('machi', 'miso', 'road') },
    { title:'声・指・手の仕事を、文字にする', layout:'cards lg', items:pick('echo', 'tenji', 'lead') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();
