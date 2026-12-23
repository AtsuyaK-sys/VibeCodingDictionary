TABS.push({ id:'particle', label:'粒と群れ', icon:'⁘',
  intro:'紙・木・石・種・糸。たくさんの物が集まり、流れ、そろう動きです。',
  sections:[ { title:'粒と群れ', layout:'cards lg', items } ] });
const D = '2026年12月23日';
VD.annotate(TABS, {
  '粒のしま：混ぜて注ぐだけで、色が分かれて積もる': { source:[['粒が分かれて積もる実験（arXiv・英語）', 'https://ar5iv.labs.arxiv.org/html/cond-mat/9809420']], checked:D, verify:'大きい粒が角ばり、小さい粒がすべりやすい時に起きます。粒の組み合わせによっては、しまになりません。見本は、粒の置き場所を先に決めて再生しています。' },
  '2枚の絵のドミノ：左から倒すと朝、右から倒すと夜': { source:[['ドミノの倒れる波（Physics World・英語）', 'https://physicsworld.com/a/friction-plays-crucial-role-in-how-dominoes-topple-in-waves/']], checked:D, verify:'本物の速さは、間のあけ方や、こすれ方で変わります。見本の速さは、絵の変わり方が見えるように選びました。' },
  '毛糸のほどけ：編み目が1つずつ抜け、糸が波を覚えている': { source:[['編み物のほどけ方の研究（arXiv・英語）', 'https://arxiv.org/abs/2604.20580']], checked:D, verify:'この資料は、要旨だけを読みました。見本の速さと糸の波の形は、見やすいように選んだ物です。' },
  'つむじ風：掃き集めた落ち葉の山が、立ち上がって踊る': { source:[['つむじ風（Wikipedia・英語）', 'https://en.wikipedia.org/wiki/Whirlwind']], checked:D, verify:'本物のつむじ風は、葉をもとの山にはもどしません。くり返して見せるための演出です。' },
  '花いかだ：笹舟が、花びらの川に1本の線を引く': { source:[['水に浮く物が寄りあう現象（Wikipedia・英語）', 'https://en.wikipedia.org/wiki/Cheerios_effect']], checked:D, verify:'浮く物が寄りあうのは、本当の現象です。線が約1〜2秒で閉じる速さは、見やすいように速めた物です。' },
  '糸の絵：1本の黒い糸が、釘を行き来して猫になる': { source:[['糸の肖像の計算方法（Hackaday・英語）', 'https://hackaday.com/2021/03/18/an-algorithm-for-art-thread-portraits']], checked:D, verify:'資料の釘は約300本です。見本は240本で、目と鼻を重く数える工夫を足しました。本物を作る時は、糸の太さで濃さが変わるので、小さく試してください。' },
  '熱気球の輪：低い風と高い風が、空に丸い道を描く': { source:[['気球の祭りと2つの風（アメリカ国立気象局・英語）', 'https://www.weather.gov/abq/clifeatures_balloonfiesta']], checked:D, verify:'朝の谷で、低い所と高い所の風が逆を向き、気球が出発した所の近くへもどれることは、資料にあります。いつでも起きる風ではありません。見本は時間をとても短くし、きれいな輪になるように道を式で決めています。' },
  '石のアーチ：最後の1個を入れると、支えがいらなくなる': { source:[['かなめ石を置くまで、アーチは自分では立てない（Wikipedia・英語）', 'https://en.wikipedia.org/wiki/Keystone_(architecture)'], ['半円の石のアーチの、いちばんうすい厚さ（アストン大学の研究紹介・英語）', 'https://research.aston.ac.uk/en/publications/the-effect-of-stereotomy-on-the-shape-of-the-thrust-line-and-the-']], checked:D, verify:'0.1075倍は、石のつぎ目が円の中心を向き、石がすべらず、岸が動かない時の計算の値です。資料は検索結果に出た要約だけを読み（本文は未確認）、同じ値になることを自分でも計算して確かめました。見本はその約2.3倍厚くしました。沈む大きさと速さは、見やすいように選んだ物です。本物の橋の設計には使えません。' },
  'ポップコーン：静かな鍋が、いっせいにはじけてあふれる': { source:[['ポップコーンがはじける温度と跳び方の研究（J. R. Soc. Interface・英語）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4345489']], checked:D, verify:'資料の実験では、170℃ではじけたのは34%、180℃では96%でした。急に増えるのは本当です。資料の測定では、1粒の半径は約3.1mmから約6.5mmへ、2倍ほどになり、跳ぶ高さは数mmから数cmです。見本は、あふれる様子が見えるように、3.3倍にふくらませ、ずっと高く跳ばし、時間も短くしています。' },
  '羊の群れ：門の前でつまり、抜けると扇のように広がる': { source:[['細い所を通る粒・人・羊の「つまり」の研究（Scientific Reports・英語）', 'https://www.nature.com/articles/srep07324']], checked:D, verify:'資料は要旨だけを読みました。羊の群れ・人の群れ・粒などが、細い所を通る時につまること、次の1つが通るまでの間の長さを調べた研究です。見本の頭数・門の幅・速さは、見やすさで決めた値で、この資料の値ではありません。' }
});
})();
