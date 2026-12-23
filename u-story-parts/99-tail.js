const pick = (...k) => k.filter(x => IT[x]).map(x => IT[x]);
TABS.push({ id:'story', label:'流れで伝える', icon:'→',
  intro:'進めると、話が進む画面の見本です。どれも<b>始まり・変わり目・終わり</b>があり、1つの物や線が、最初の場面から最後の場面まで続きます。自動でもゆっくり進み、つまみ・ボタン・ドラッグに触れると、自分の速さで行ったり来たりできます。頼むときは「何が最後まで続くか」「変わり目を、絵の何で見せるか」「スクロールを、話の何に割り当てるか」を言葉にします。出てくる人・町・店は、すべて架空です。',
  sections:[
    { title:'動かない場所に、時間だけが流れる', layout:'cards lg', items:pick('neko', 'hashira', 'teiden') },
    { title:'1つの物が、場面を渡っていく', layout:'cards lg', items:pick('manga', 'sen', 'nuno') },
    { title:'見る場所が動いて、意味が変わる', layout:'cards lg', items:pick('umi', 'hitotsubu', 'denwa') },
  ].filter(s => s.items.length) });
VD.annotate(TABS, Object.fromEntries(Object.entries(NOTE).filter(([k]) => IT[k]).map(([k, v]) => [IT[k].name, v])));
})();
