TABS.push({ id:'meter', label:'計器', icon:'◔', intro:'計器は、<b>目に見えない物を、針・線・光に置きかえる道具</b>です。太陽が焼く線、すすをひっかく針、たたくと飛ぶ針。動きは、どれも道具のしくみから計算しました。', sections:[
  { title:'線で残す計器', items:items.filter(i => i.grp !== 2) }, { title:'いまを指す計器', items:items.filter(i => i.grp === 2) } ].filter(s => s.items.length) });
