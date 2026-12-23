const pick = (...k) => k.map(n => items.find(x => x.id === n)).filter(Boolean).map(x => { delete x.id; return x; });
TABS.push({ id:'space', label:'空間とカメラ', icon:'⌂',
  intro:'カメラにも演技をさせる見本です。進む・下りる・引く・ピントを移す。どの動きにも<b>そう動く理由</b>があります。頼むときは「カメラはどこから・何度の画角で・何秒かけて・何を見せるために動くか」を言葉にします。',
  sections:[
    { title:'通り抜ける・下りる', layout:'cards lg', items:pick('rooms', 'stair', 'frame') },
    { title:'レンズで、遠さと大きさを変える', layout:'cards lg', items:pick('dolly', 'mini', 'rain') },
    { title:'見る向き・切る向きで、分かる', layout:'cards lg', items:pick('ring', 'house') },
  ] });
const day = '2026年12月23日';
VD.annotate(TABS, {
  '続き間：ふすまが順に開き、庭の光が走ってくる':{ source:[['畳（三菱地所ホームの用語集。京間の畳の大きさ）', 'https://www.mec-h.com/words/detail?n=3751']], checked:day, verify:'京間の畳は約1.91×0.955mという大きさは、資料のとおりに使いました。部屋の数、ふすまの開く順番と速さ、光の強さは見本用です。部屋の中に回りこむ光は、壁や畳にはね返る道すじを計算した物です。ただし、光は本当は一瞬で届きます。奥から手前へ1.7秒かけて明るくしたのと、開いた後の障子や庭を強くしたのは、分かりやすくするための演出です。' },
  'らせん階段：はずむボールを、真上から追いかける':{ source:[['Spiral stairs and helical stairs（Designing Buildings。まん中に柱がある物と、空いている物のちがい。英語）', 'https://www.designingbuildings.co.uk/wiki/Spiral_stairs_and_helical_stairs']], checked:day, verify:'まん中に柱がなく空いている物は、専門の言葉では「ヘリカル階段」と呼び分けることが資料にあります。この見本では、日本でふつうに通じる「らせん階段」と書きました。段の数とボールの速さは見本用です。はね上がりの高さは重力9.8から計算しましたが、足あとの輪と、いつも影が前へ離れる光の向きは、真上からでも分かるようにした演出です。' },
  '額の中へ：絵だと思った部屋に、入っていく':{ source:[['Droste effect（Wikipedia。絵の中に同じ絵が、同じ比で小さくなって続く表現。英語）', 'https://en.wikipedia.org/wiki/Droste_effect']], checked:day, verify:'絵の中に絵が続く表現の考え方だけを参考にしました。この見本は同じ絵ではなく、3つのちがう部屋を順に入れ子にしています。0.4倍という比、部屋、絵は見本用に作った物です。' },
  '山が迫る：離れながら望遠にすると、背景が伸びる':{ source:[['Dolly Zoom（Unity の公式の説明。距離と画角の計算。英語）', 'https://docs.unity3d.com/2018.3/Documentation/Manual/DollyZoom.html'], ['Dolly zoom（Wikipedia。英語）', 'https://en.wikipedia.org/wiki/Dolly_zoom']], checked:day, verify:'主役の所で写る高さを同じに保つ計算は、資料の式と同じです。大きさが変わらないのは、主役と同じ距離にある物だけです。幅1000の画面の写真で測ると、かばんの幅は、0秒が163画素、7.6秒が165画素で、変化は約1.2%でした。長いすの奥の背もたれや手前の草は、少し変わって見えます。山の高さと距離は見本用です。' },
  '箱庭：ぼかすと町が小さくなり、引くと机の上':{ source:[['Using Blur to Affect Perceived Distance and Size（Held ほか。ぼけと大きさの感じ方の研究の要旨。英語）', 'https://history.siggraph.org/?p=123134'], ['Circle of confusion（Wikipedia。ぼけの大きさの式。英語）', 'https://en.wikipedia.org/wiki/Circle_of_confusion']], checked:day, verify:'ぼけ方で大きさの感じ方が変わる、という点は研究の要旨だけを読みました（論文の本文は開けていません）。感じ方には個人差があります。ぼかすのと同時に、遠くのかすみも消しているので、ぼけだけの効果ではありません。' },
  '雨の窓：ピントを、しずくから街へ送る':{ source:[['Looking at Raindrops up Close（イリノイ大学 Physics Van。雨つぶがレンズとして働く話。英語）', 'https://van.physics.illinois.edu/ask/listing/1979'], ['Circle of confusion（Wikipedia。ぼけの大きさの式。英語）', 'https://en.wikipedia.org/wiki/Circle_of_confusion']], checked:day, verify:'しずくが遠くの景色を小さくさかさまに写すこと、ぼけの大きさが「1÷距離」の差に比例することは、資料の考え方のとおりです。しずくの中の景色は、街の絵をひっくり返して丸くゆがめた近い形で、光の曲がり方を1本ずつ計算した物ではありません。' },
  '上りつづける階段：影だけが、本当のことを言う':{ source:[['Impossible triangle（オルデンブルク大学。1つの向きからだけ、つながって見える立体。英語）', 'https://uol.de/en/mediphysics-acoustics/impossible-triangle']], checked:day, verify:'離れている2つのはしが、1つの向きからだけ重なって見える、というしくみは資料と同じです（資料は三角形、この見本は階段）。人形は、最後の段の先へ跳んだ後、画面では同じ場所に見える1段目へ移しています。実物では起きない動きです。地面の影は計算どおりですが、上の段が1段目・2段目に落とす影だけは、輪に見える間は消しています。' },
  '開く家：窓の灯りの正体が、部屋ごとに分かる':{ source:[['Dolls’ house, 1673（V&A 博物館の所蔵品の記録。正面が左右の扉になった人形の家。英語）', 'https://api.vam.ac.uk/v2/object/O98316']], checked:day, verify:'正面を扉のように左右へ開いて部屋を見せる作りは、1673年の人形の家にもあります（高さ107cm、4部屋）。この見本の家の形、部屋、灯りは新しく考えた物で、所蔵品の写しではありません。' },
});
})();
