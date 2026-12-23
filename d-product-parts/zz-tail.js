TABS.push({ id:'product', label:'物を見せる', icon:'◈',
  intro:'時計・靴・びん・茶器。商品を美しく見せるための、光と動きです。出てくる商品は、全部この辞典のための架空の物です。',
  sections:[ { title:'物を見せる', layout:'cards lg', items } ] });
const D = '2026年12月23日';
VD.annotate(TABS, {
  '口紅：底を回すと、同じ色の舞台にせり上がる': { source:[['口紅の容器の特許 US3438714A（Google Patents、英語）', 'https://patents.google.com/patent/US3438714A/en']], checked:D, verify:'回すと受け皿がらせんのみぞに押されて上がるしくみは、資料のとおりです。みぞの巻き数・大きさ・色は見本用に決めました。' },
  '腕時計：1本の軸にそって、ほどけて組み上がる': { source:[['機械式時計（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Mechanical_watch']], checked:D, verify:'力が伝わる部品の順番は資料のとおりです。歯の数・置き方・部品の形は見本用に作った架空の時計で、このまま動く設計図ではありません。' },
  '万年筆：押した分だけ割れ目が開き、線が太くなる': { source:[['ペン先（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Pen_nib'], ['万年筆のしくみ（Explain that Stuff、英語）', 'https://www.explainthatstuff.com/how-fountain-pens-work.html']], checked:D, verify:'押すと切り割りが開いて線が太くなること、インクが細いすき間を伝わることは資料のとおりです。開く幅は見やすいように大きめで、かわく速さは早回しです。' },
  '急須：細い1本の線で注ぎ、最後の一滴で終わる': { source:[['埼玉県：お茶のおいしいいれ方', 'https://www.pref.saitama.lg.jp/b0914/ocyaire.html']], checked:D, verify:'ゆらさずに、最後の一滴まで注ぎきることは資料のとおりです。注ぐ量と、しずくの間の秒数は見本用です。しずくは、見やすいように本物よりゆっくり落とします。' },
  'チョコレート：切った面から、キャラメルがゆっくり出る': { source:[['Callebaut：コーティングしたガナッシュのレシピ（英語）', 'https://www.callebaut.com/en/recipes/dark-chocolate-ganache-enrobed-bonbons/3437']], checked:D, verify:'固めた中身を四角く切り、チョコレートでうすくおおう作り方は資料のとおりです。3つの層の組み合わせと、キャラメルの垂れる速さは架空です。' },
  '折りたたみ自転車：3つの手順で、長さがほぼ半分になる': { source:[['Tern：折りたたみ方の手順（英語）', 'https://www.ternbicycles.com/au/support/kb/200980/how-fold-tern-swoop-bike'], ['Dahon：折りたたみのしくみ（英語）', 'https://uk.dahon.com/blogs/news/how-folding-bike-mechanisms-work']], checked:D, verify:'サドル → 骨組み → ハンドルの順は資料のとおりです（本物は、留め金を外す・止める手順がもう少しあります）。自転車の形・長さ・ハンドルの軸の角度は、この見本のために決めました。実物は説明書に従ってください。' },
  '革靴：布が通った所に、窓が映りはじめる': { source:[['ヤングマシン：革の鏡面みがきの手順', 'https://young-machine.com/creator/2024/09/17/573213/']], checked:D, verify:'ろうで細かいでこぼこを埋め、布でくり返しみがくと映りこむようになることは資料のとおりです。資料では指に巻いた布で円を描きます。見本は、動きが見えやすい帯の布に替え、時間も大きくちぢめました。' },
  '冷えた缶：しずくがくっつき、重くなって走る': { source:[['すべり落ちるしずくの研究（arXiv 2509.12736、英語）', 'https://arxiv.org/html/2509.12736v1']], checked:D, verify:'論文では、半径1〜1.8mmほどでしずくがすべりだし、通り道の粒を集めて、ほとんどかわいた筋を残します。見本は見やすいように少し大きい1.9〜2.4mmにし、育つ速さは早回しです。' },
  '香水びん：びんが止まっても、中の液はまだゆれる': { source:[['Sekonic：ガラスを撮る、白い線と黒い線の照明（英語）', 'https://sekonic.com/classroom/whiteline-and-blackline-lighting/']], checked:D, verify:'後ろを明るくし、左右に黒い板を置くとガラスのふちが黒い線になることは資料のとおりです。液のゆれは、ばね1つで近づけた簡単な計算です。床にのびる琥珀色の光は、計算ではなく模様で描いています。' },
});
})();
