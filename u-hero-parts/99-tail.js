const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'hero', label:'最初の画面', icon:'▣',
  intro:'サイトを開いてからの5秒を、1つの場面として演出する見本です。どれも、<b>止まった1枚がポスターになる</b>ように組んでから動かしています。頼むときは「主役は何か」「どの動きが、どの情報を連れてくるか」「何秒で、押す所まで目が届くか」を言葉にします。店の名前・日付・値段は、すべて架空です。',
  sections:[
    { title:'主役が動くと、情報の場所ができる', layout:'cards lg', items:pick('daikon', 'shoe', 'bath') },
    { title:'開く動きが、その店らしさになる', layout:'cards lg', items:pick('train', 'glasses', 'curtain') },
    { title:'手の仕事と時間を見せる', layout:'cards lg', items:pick('wagashi', 'print', 'port') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();
