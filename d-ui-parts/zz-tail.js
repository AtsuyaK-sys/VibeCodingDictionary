
/* ---- 登録 ---- */
const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'ui', label:'画面の中の立体', icon:'▣', intro:'立体を、<b>答えを確かめる道具</b>として使う画面の部品です。角を曲がれるか、日が当たるか、前の人の頭で隠れるかは、平らな表では分かりにくい物です。どの見本も、絵に描いた形そのものから計算し、<b>同じ値を文字でも</b>出しています。操作は本物のボタンとつまみなので、マウス・指・キーボードのどれでも動かせます。店・町・劇場・品物の値段は、すべて架空です。', sections:[
{ title:'行く前に、その場に立つ', note:'席や道のように、行ってみないと分からない事を、先に見せます。', layout:'cards lg', items:pick('seat', 'train', 'hill') },
{ title:'買う・送る前に、大きさをくらべる', note:'数字だけでは浮かばない大きさや量を、同じ縮尺の物どうしで見せます。', layout:'cards lg', items:pick('sofa', 'parcel', 'cake', 'water') },
{ title:'まちがいを減らす', note:'重さや、ふたのように、体で知っている決まりを借りて、決める助けにします。', layout:'cards lg', items:pick('scale', 'guard') },
].filter(s => s.items.length) });
const notes = {}; for (const k in NOTE) if (IT[k]) notes[IT[k].name] = NOTE[k];
VD.annotate(TABS, notes);
})();
