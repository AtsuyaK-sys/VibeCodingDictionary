const pickItems = (...k) => k.map(i => items[i]);
TABS.push({ id:'form', label:'形の変化', icon:'◩',
  intro:'形そのものが、別の形へ移っていく動きです。ただとけて入れかわるのではなく、<b>「やぶらない」「のばさない」「通りぬけない」のような決まりを1つ守ったまま</b>変わるので、目が形を追いつづけられます。陶器・石・木・真ちゅう・箔・和紙・七宝・ひも・紙と、素材と光は1件ごとに変えました。',
  sections:[
    { title:'平らな物が、立体になる', layout:'cards lg', items:pickItems(4, 3, 8) },
    { title:'曲げる・ねじる・締める', layout:'cards lg', items:pickItems(6, 5, 7) },
    { title:'裏返す・切る・向きを変える', layout:'cards lg', items:pickItems(0, 1, 2) },
  ] });
const day = '2026年12月23日';
VD.annotate(TABS, {
  '球の裏返し：穴をあけずに、中の色が外へ出る':{ source:[['Analytic sphere eversion using ruled surfaces（Bednorz・Bednorz。裏返しの式と数値の表。英語）', 'https://arxiv.org/abs/1711.10466'], ['Sphere eversion（Wikipedia。歴史と「折り目を作らない」という決まり。英語）', 'https://en.wikipedia.org/wiki/Sphere_eversion']], checked:day, verify:'面のすりぬけは許し、穴と、とがった折り目は作らない、という決まりは資料のとおりです。形は論文の式から計算しました。色と陶器の質感、時間、見る向きは、見やすいように決めた物です。本物の陶器では、面がすりぬけないので、この動きはできません。' },
  '石の立方体の輪切り：三角が六角になり、また三角にもどる':{ source:[['Cube（Wikipedia。対角線に直角な面の、正六角形。英語）', 'https://en.wikipedia.org/wiki/Cube']], checked:day, verify:'真ん中の切り口が正六角形になることは資料のとおりです。左から3枚目と6枚目の大きな三角は、六角に変わる少し手前の切り口です。形はどれも、立方体を面で切る計算から出しています。小さい三角は、同じ切り口を角と板の両方で見せているので、左右に2つずつあります。石の模様はノイズで作った物で、実在の石の種類ではありません。' },
  '月の彫刻：影は「日」、ななめに見ると「明」':{ source:[['Ambigram（Wikipedia。見る向きで別の字に見える立体。英語）', 'https://en.wikipedia.org/wiki/Ambigram']], checked:day, verify:'見る向きで別の字に見える立体があることは資料のとおりです。「月」と「日」を組み合わせて「明」に見せる形は、この見本のために作りました。ななめで読めるように、外側の2つの面だけを白くぬっています。回している途中の影は、字にはなりません。実在の作品をまねた物ではありません。字の形は、直線だけでできた略した形です。' },
  '切り込みの板がドームになる：のばさず、回して広げる':{ source:[['Beyond Developable（Konaković ほか、2016年。三角の板をつないだ、広がる素材の設計。英語・PDF）', 'https://adg.csail.mit.edu/wp-content/uploads/2022/12/2016SIGGRAPH_RegularAuxetics.pdf']], checked:day, verify:'三角の板が角でつながって回り、長さが1〜2倍に広がること、半球まで作れることは資料のとおりです。見本は、曲面の上で角どうしが少しずれるので、つなぎ目を真ん中へ寄せています（三角の1辺に対して平均で約4〜5％、大きい所で約10％）。本物では、板がわずかに曲がってこのずれを受け持ちます。' },
  '箔の風船の字：のびない膜だから、ふちにしわが寄る':{ source:[['Mylar balloon（Wikipedia。のびない2枚の膜をふくらませた形と、ふちのしわ。英語）', 'https://en.wikipedia.org/wiki/Mylar_balloon_(geometry)']], checked:day, verify:'のびない膜をふくらませると、ふちに近いほどしわが強くなることは資料のとおりです。形は点と点の長さを保つ計算で、計算を軽くした誤差で、平均2〜4％のびています。細かいしわは、曲がりの内側と端に集まるように場所を決めて、面の向きに足して描いた物です。字が起き上がる動きと、ゆれは、決めた動きです。' },
  'ねじれて縮むちょうちん：1段ずつ、ぱちんと飛び移る':{ source:[['Harnessing the multi-stability of Kresling origami（Kaufmann・Li、2020年。縮みとねじれが同時に起き、落ち着く形が2つある。英語・PDF）', 'https://arxiv.org/pdf/2008.07421'], ['The delicate memory structure of origami switches（Jules ほか、2021年。段を重ねたクレスリング折りの飛び移り方。英語・PDF）', 'https://arxiv.org/pdf/2106.08243']], checked:day, verify:'縮むと同時にねじれること、伸びた形と縮んだ形の2つで落ち着くことは資料のとおりです。折り目が2.7〜3.3％のびるという数字は、見本の寸法から計算した物です。段ごとのかたさ、力の大きさ、紙のゆれは、1段ずつ見えるように決めました。実在のちょうちんの作り方ではありません。' },
  'らせんの帯が花器になる：模様の大きさは、変わらない':{ source:[['Catenoid（Wikipedia。らせんの面との間を、のばさずに移る式。英語）', 'https://en.wikipedia.org/wiki/Catenoid'], ['Helicoid（Wikipedia。英語）', 'https://en.wikipedia.org/wiki/Helicoid']], checked:day, verify:'のびも縮みもしないで移れることと、その式は資料のとおりです。見本の式でも、2万か所で長さと角度を調べ、変わらないことを確かめました。動く途中で、帯の端どうしがすれちがう所があります。できあがる形は上も下もあいていて、底がありません。本物の七宝は固いので、このようには曲がりません。' },
  '本結びが締まる：ひもの太さが、形を決める':{ source:[['Reef knot（Wikipedia。本結びの形と使い道。英語）', 'https://en.wikipedia.org/wiki/Reef_knot']], checked:day, verify:'左右の向きがちがう半結びを2つ重ねた形であることは資料のとおりです。見本は、締まるまでの84枚の形すべてで、交わりが6か所、上下の順番も変わらないことを数えて確かめました。締まる直前の引っかかりと、太さがはずむ動きは、力が分かるように足した物です。ひもどうしのまさつは計算していません。資料には、2本のロープを本結びでつなぐと、ほどけて事故になることがあるので、支える用途には使わないようにとあります。' },
  '地図がひらくミウラ折り：全部の折り目が、いっせいに動く':{ source:[['Miura fold（Wikipedia。平行四辺形が平らなまま動くことと、宇宙の太陽電池パネルでの利用。英語）', 'https://en.wikipedia.org/wiki/Miura_fold']], checked:day, verify:'1つ1つの平行四辺形が平らなまま、続けて折れることと、日本の人工衛星の太陽電池パネルに使われたことは資料のとおりです。点の場所の式は、辺の長さと角度が変わらないことを1度ごとに計算して確かめました。地図の地形・道は、計算で作った架空の物です。本物の紙には厚みがあるので、見本ほど小さくはたためません。' },
});
})();
