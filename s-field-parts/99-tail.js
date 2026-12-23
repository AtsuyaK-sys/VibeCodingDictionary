
const pickItems = (...k) => k.map(i => items[i]);
TABS.push({ id:'field', label:'模様と場', icon:'❖',
  intro:'磁石や風のように目に見えない「場」と、だれも並べていないのに現れる「模様」を集めました。どれも、<b>小さな決まりを1つ計算しただけで、画面全体の形が変わります</b>。形を1つずつ動かす代わりに、決まりのほうを動かす作り方の手本です。',
  sections:[
    { title:'見えない力を、形で見る', layout:'cards lg', items:pickItems(8, 0, 4) },
    { title:'ひとりでにできる模様', layout:'cards lg', items:pickItems(6, 7, 5) },
    { title:'数字1つで組み替わる模様', layout:'cards lg', items:pickItems(1, 2, 3) },
  ] });
const D = '2026年12月23日';
VD.annotate(TABS, {
  '電気の力線：止まった点を、遠くの線はまだ知らない': { source:[['MIT：動く電荷からの放射の解説（英語）', 'https://www.mit.edu/~ashrstnv/radiation-source.html']], checked:D, verify:'折れ目が光の速さで広がることは資料のとおりです。線の向きは、点がまっすぐ動く時の式を短い時間ごとに当てはめています。光の速さは毎秒215pxまで遅くした見本用の値です。' },
  'しまの重なり：1本分のずれが、大きな波になる': { source:[['Moiré pattern（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Moir%C3%A9_pattern']], checked:D, verify:'重ねた板より模様のほうが速く動くことは資料のとおりです。絵柄としまのずらし方は自作です。画面の拡大率によっては、しまの細かさのせいで色が少しちがって見えます。' },
  '星の敷きつめ：角度1つで、星が花に変わる': { source:[['C. S. Kaplan：交わる角度から作る星もよう（論文 PDF、英語）', 'https://cs.uwaterloo.ca/~csk/publications/Papers/kaplan_2005.pdf'], ['C. S. Kaplan：星もようの紹介ページ（英語）', 'https://cs.uwaterloo.ca/~csk/other/starpatterns/']], checked:D, verify:'辺の真ん中から同じ角度で2本ずつ線をのばす作図は論文のとおりです。角度の選び方と色は見本用で、特定の建物のタイルを写した物ではありません。' },
  '等高線の切り紙：峠が沈むと、島が1つふえる': { source:[['ThatsMaths：山・くぼ地・峠の数の関係（英語）', 'https://thatsmaths.com/2013/03/28/peaks-pits-passes/']], checked:D, verify:'資料の式は地球全体の「山 − 峠 ＋ くぼ地 ＝ 2」です。見本では、くぼ地の無い島だけを数える形に直しています。地形と高さは架空です。' },
  '台風の風：右と左で、風の回る向きが逆': { source:[['気象庁：台風に伴う風の特性', 'https://www.jma.go.jp/jma/kishou/know/typhoon/2-1.html']], checked:D, verify:'風向きの変わる順番と、右側で風が強いことは気象庁の説明のとおりです。風の形は簡単な式で、風速と台風の速さは見本用です。防災の判断には使わないでください。' },
  '島の風下にできる、雲の渦の列': { source:[['NASA：マデイラ島の雲の渦（英語）', 'https://science.nasa.gov/earth/earth-observatory/cloudy-curls-146971'], ['NASA：カルマン渦の2つの見え方（英語）', 'https://science.nasa.gov/earth/earth-observatory/two-views-of-von-karman-vortices-90734/']], checked:D, verify:'左右から交互にはがれ、回る向きが1つおきに逆になることは資料のとおりです。空気の流れを全部解いた計算ではなく、渦を決まった間隔で置いています。島の大きさと時間の縮め方は見立てです。' },
  '化学の波：ぶつかると消え、切れるとうずになる': { source:[['BZ反応の波の実験（arXiv 2406.18006、英語）', 'https://arxiv.org/abs/2406.18006']], checked:D, verify:'1分に約7mmという速さと、ぶつかると両方消えることは論文のとおりです。見本は反応を2つの数に減らした簡単な計算で、約40倍の早回しです。' },
  '砂の模様：ゆれない線だけに、砂が残る': { source:[['カリフォルニア大学サンタバーバラ校：クラドニの板の実演（英語）', 'https://web.physics.ucsb.edu/~lecturedemonstrations/Composer/Pages/44.45.html']], checked:D, verify:'砂がゆれる所からはじかれて節に集まることは資料のとおりです。模様は板のゆれを簡単な式で近づけた物で、Hz の数字は 137Hz を基準に式から出した見本用の値です。本物の板では、材質・厚み・支え方で模様も高さも変わります。' },
  '磁石で立つ黒いとげ：急に立ち、遅れて消える': { source:[['磁性流体のとげの測定（arXiv 0904.3864、英語）', 'https://arxiv.org/abs/0904.3864']], checked:D, verify:'急に立つこと、弱める時に遅れて消えること、六角形に並ぶことは論文のとおりです。ただし、本物の遅れの幅は見本よりずっと小さいです。とげの形と動きは液の計算ではなく、とげ1本ずつのしきい値とばねで近づけています。' },
});
})();
