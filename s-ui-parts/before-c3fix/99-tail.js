
/* ---- 登録 ---- */
const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'ui', label:'UIに生かす', icon:'▣', intro:'ほかのタブで見た動きを、測る・確かめる・合わせる・選ぶなどの<b>画面の用事</b>に合わせて作り直しました。動きは飾りではなく、距離・合計・平均・強さなどの<b>実際の値</b>から計算しています。それぞれの説明に、もとの波や弦と、なぜその場面に合うかを書いています。触ると自動の実演が止まり、マウス・指・キーボードで操作できます。店・施設の名前や数値は、すべて架空です。', sections:[
{ title:'測る・足す・確かめる', note:'目に見えない距離・合計・届きぐあいを、動きで見えるようにします。', layout:'cards lg', items:pick('thunder', 'breaker', 'wifi') },
{ title:'合わせる・詰める', note:'細かいずれや、むだな間を、大きく見せて直します。', layout:'cards lg', items:pick('split', 'subs', 'pleat') },
{ title:'決める・選ぶ', note:'鳴らす強さ、行く時間、当番の日を、結果を見ながら決めます。', layout:'cards lg', items:pick('chart', 'gate', 'chores') },
].filter(s => s.items.length) });
const notes = {}; for (const k in NOTE) if (IT[k]) notes[IT[k].name] = NOTE[k];
VD.annotate(TABS, notes);
})();
