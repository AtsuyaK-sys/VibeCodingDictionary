TABS.push({ id:'particle', label:'粒と群れ', icon:'⁘',
  intro:'紙・木・石・種・糸。たくさんの物が集まり、流れ、そろう動きです。',
  sections:[ { title:'粒と群れ', layout:'cards lg', items } ] });
const D = '2026年12月23日';
VD.annotate(TABS, {
  '雨の橋：すれ違う和傘が、ひとりでに列になる': { source:[['人の流れの観察（PLOS Computational Biology・英語）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2839952']], checked:D, verify:'向き合う人の流れが列に分かれることは、実際の観察で確かめられています。人が少ないと、列はできません。歩き始めの並びは、3本の列になる物を先に選んであります。この見本は、見やすいように橋のはばと人の数を選んだ、簡単な計算です。' },
  '粒のしま：混ぜて注ぐだけで、色が分かれて積もる': { source:[['粒が分かれて積もる実験（arXiv・英語）', 'https://ar5iv.labs.arxiv.org/html/cond-mat/9809420']], checked:D, verify:'大きい粒が角ばり、小さい粒がすべりやすい時に起きます。粒の組み合わせによっては、しまになりません。見本は、粒の置き場所を先に決めて再生しています。' },
  '2枚の絵のドミノ：左から倒すと朝、右から倒すと夜': { source:[['ドミノの倒れる波（Physics World・英語）', 'https://physicsworld.com/a/friction-plays-crucial-role-in-how-dominoes-topple-in-waves/']], checked:D, verify:'本物の速さは、間のあけ方や、こすれ方で変わります。見本の速さは、絵の変わり方が見えるように選びました。' },
  '毛糸のほどけ：編み目が1つずつ抜け、糸が波を覚えている': { source:[['編み物のほどけ方の研究（arXiv・英語）', 'https://arxiv.org/abs/2604.20580']], checked:D, verify:'この資料は、要旨だけを読みました。見本の速さと糸の波の形は、見やすいように選んだ物です。' },
  'つむじ風：掃き集めた落ち葉の山が、立ち上がって踊る': { source:[['つむじ風（Wikipedia・英語）', 'https://en.wikipedia.org/wiki/Whirlwind']], checked:D, verify:'本物のつむじ風は、葉をもとの山にはもどしません。くり返して見せるための演出です。' },
  '花いかだ：笹舟が、花びらの川に1本の線を引く': { source:[['水に浮く物が寄りあう現象（Wikipedia・英語）', 'https://en.wikipedia.org/wiki/Cheerios_effect']], checked:D, verify:'浮く物が寄りあうのは、本当の現象です。線が約3秒で閉じる速さは、見やすいように速めた物です。' },
  '玉のれん：紙風船が通ると、金魚の絵が割れて泳ぐ': { source:[['ベルレ法（Wikipedia・英語）', 'https://en.wikipedia.org/wiki/Verlet_integration']], checked:D, verify:'資料は、糸の長さを直しながら進める計算方法の物です。風船の道は先に決めてあり、玉に押されて曲がることはありません。' },
  '糸の絵：1本の黒い糸が、釘を行き来して猫になる': { source:[['糸の肖像の計算方法（Hackaday・英語）', 'https://hackaday.com/2021/03/18/an-algorithm-for-art-thread-portraits']], checked:D, verify:'資料の釘は約300本です。見本は240本で、目と鼻を重く数える工夫を足しました。本物を作る時は、糸の太さで濃さが変わるので、小さく試してください。' }
});
})();
