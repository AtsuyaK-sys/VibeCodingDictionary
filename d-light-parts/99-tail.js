const nm = Object.fromEntries(items.map(x => [x.id, x.name]));
const pick = (...k) => k.map(n => items.find(x => x.id === n)).filter(Boolean).map(x => { delete x.id; return x; });
TABS.push({ id:'light', label:'光と影', icon:'◐',
  intro:'物はほとんど動かさず、光だけを動かす見本です。光の<b>向き・大きさ・色・距離</b>を変えると、同じ場所がまるで別の場面になります。頼むときは「どこから・どんな広さの光が・何秒かけて・どこへ動くか」を言葉にします。',
  sections:[
    { title:'外の光が、場面を変える', layout:'cards lg', items:pick('room', 'eclipse', 'hill') },
    { title:'影が、もう1つの絵になる', layout:'cards lg', items:pick('crane', 'candle', 'rgb') },
    { title:'光が、形と素材を教える', layout:'cards lg', items:pick('relief', 'crystal', 'water') },
  ] });
VD.annotate(TABS, {
  [nm.eclipse]:{ source:[['ESA：木がうつした三日月の太陽', 'https://www.esa.int/ESA_Multimedia/Images/2026/08/Solar_crescents_cast_by_a_tree']], checked:'2026年12月23日', verify:'木もれ日が三日月になることは、出典で確かめました。輪は見えやすいよう本物より太く、時間も短くしています。' },
  [nm.room]:{ source:[['PVEducation：太陽の時刻と位置', 'https://pveducation.org/node/51']], checked:'2026年12月23日', verify:'太陽が1時間に15度進むことは、出典で確かめました。この見本は、半日ほどの動きを16秒に縮めた目安です。' },
  [nm.hill]:{ source:[['AMT：雲の影の速さを測る研究', 'https://amt.copernicus.org/articles/7/1693/2014/']], checked:'2026年12月23日', verify:'出典は要旨だけを読みました。雲の影が地面を動く速さを測る研究です。見本の速さ・雲の形・色は、見やすさで決めた値です。' },
  [nm.crane]:{ source:[['Shadow Art（影の彫刻の研究）', 'https://graphics.stanford.edu/~niloy/research/shadowArt/shadowArt_sigA_09.html']], checked:'2026年12月23日', verify:'決めた影になる立体を計算で作る研究があることを、出典で確かめました。鶴の形・板の並べ方・羽ばたきは、この辞典で作った物です。' },
  [nm.candle]:{ source:[['Alloprof：本影と半影', 'https://www.alloprof.qc.ca/en/students/vl/physics/umbras-and-penumbras-p1065']], checked:'2026年12月23日', verify:'物が灯りに近いほど影が大きいことは、出典で確かめました。影の高さは、相似の計算で出しています。ろうそくの減り方は、本物よりずっと速くしています。' },
  [nm.rgb]:{ source:[['Exploratorium：色つきの影', 'https://annex.exploratorium.edu/xref/exhibits/colored_shadows.html']], checked:'2026年12月23日', verify:'赤・緑・青の灯りで、水色・赤紫・黄の影ができることは、出典で確かめました。灯りの強さと動きは、この見本の値です。' },
  [nm.relief]:{ source:[['カナダ保存研究所：絵の調べ方', 'https://www.canada.ca/en/conservation-institute/services/conservation-preservation-publications/canadian-conservation-institute-notes/condition-reporting-paintings-examination-techniques.html']], checked:'2026年12月23日', verify:'低い光で表面のでこぼこを調べることは、出典で確かめました。約9〜11度という角度は、この見本の値です。' },
  [nm.crystal]:{ source:[['Wikipedia：光を分けるプリズム', 'https://en.wikipedia.org/wiki/Dispersive_prism']], checked:'2026年12月23日', verify:'色ごとに曲がる角度がちがい、青が赤より大きく曲がることは、出典で確かめました。色の広がりは、本物のガラスより大きくしています。' },
  [nm.water]:{ source:[['Wikipedia：コースティクス（光の集まり）', 'https://en.wikipedia.org/wiki/Caustic_(optics)']], checked:'2026年12月23日', verify:'波のある水面で光が集まり、明るい線ができることは、出典で確かめました。波の速さ・高さと光の強さは、見やすさで決めた値です。' },
});
})();
