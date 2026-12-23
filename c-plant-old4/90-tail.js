
const it = (k) => ({ wide:true, init:items[k], ...def[k] }), have = (a) => a.filter(k => def[k]).map(it);
TABS.push({ id:'plant', label:'植物と成長', icon:'❧',
  intro:'植物は筋肉を持ちません。水の出入り・片側だけの伸び縮み・ためた反り・風を使って動きます。ゆっくりした動きは速く、速すぎる動きは遅くして、しくみが見えるようにしました。3Dの見本は、ドラッグで見る向きを変えられます。',
  sections:[{ title:'さわる・巻く・ほどける', layout:'cards lg', items:have(['trap', 'mimosa', 'tendril', 'fern']) }, { title:'咲く', layout:'cards lg', items:have(['asagao', 'sun']) }, { title:'風に乗る', layout:'cards lg', items:have(['fluff', 'maple', 'field']) }] });
VD.annotate(TABS, Object.fromEntries(Object.keys(note).map(k => [def[k].name, { checked:'2026年12月23日', ...note[k] }])));
})();
