# 機械 m-linkage（リンクとカム）：候補と動きの書き起こし
調べた日：2026-12-23。◎＝作る　△＝外した理由つき

| # | 候補 | 動きの書き起こし（自分の言葉） | 出典 |
|---|---|---|---|
| 1 ◎ | 星型エンジン | 軸の1点（クランクピン）が回ると、親の棒1本だけが向きを決め、残りの棒は親の棒のふちに付いて押し引きされる。火が付くのは1つおき（7気筒なら1→3→5→7→2→4→6、720÷7＝約103°ごと） | https://en.wikipedia.org/wiki/Radial_engine ・ https://en.wikipedia.org/wiki/Firing_order |
| 2 ◎ | ヤンセンの脚 | 軸が1回転すると、足先は底が平らな卵形をえがく。底を通る間は地面をほぼまっすぐ後ろへ送り、残りで持ち上げて前へ戻す。3つの位相でつなぐと、いつもどれかの足が着いている | https://en.wikipedia.org/wiki/Jansen%27s_linkage ・ https://mathworld.wolfram.com/JansenLinkage.html |
| 3 ◎ | 早戻り（形削り盤） | 軸は一定の速さ。みぞ付きの腕の振れ角のせいで、行きに240°、戻りに120°を使う（半径：軸間＝1：2のとき）。行きは重くゆっくり、戻りは半分の時間 | https://en.wikipedia.org/wiki/Quick_return_mechanism |
| 4 ◎ | 四節リンクの連接曲線 | 2本の足で支えられた板の上の点は、場所ごとに しずく・8の字・豆・三日月 とちがう輪をえがく。くぼみやとがりの所で速さが変わる | https://kinematics.cedarville.edu/ ・ https://en.wikipedia.org/wiki/Four-bar_linkage |
| 5 ◎ | ポースリエのリンク | ひし形がのび縮みし、支点からの2つの距離の積が一定になる。片方の点が支点を通る円の上を動くと、もう片方は完全な直線を行き来する | https://en.wikipedia.org/wiki/Peaucellier%E2%80%93Lipkin_linkage |
| 6 ◎ | カムと押し棒 | 円の部分では止まり、ふくらみで上がり、下がる。形を1周なぞった高さが、そのまま時間のグラフになる。急な段では重さで落ちて少しはねる | https://ocw.uc3m.es/pluginfile.php/2605/mod_page/content/13/unit7_cams_design.pdf ・ https://cabaret.co.uk/cam-followers-for-automata-dugs-tips-16/ |
| 7 ◎ | カムのからくり舞台 | 1本の軸に、向きを少しずつずらした円板を並べる。となりより少し遅れて上がるので、波が横へ進んで見える。1枚だけ形のちがうカムが、1周に1回だけ別の役者を出す | https://cabaret.co.uk/cam-followers-for-automata-dugs-tips-16/ |
| 8 ◎ | ジェネバ機構と映写機 | ピンがみぞに入る90°の間だけ、十字の車が4分の1回り、残り270°は円板のふちで止められる。コマが止まっている間だけ光を通すので、絵が動いて見える | https://en.wikipedia.org/wiki/Geneva_drive ・ https://en.wikipedia.org/wiki/Intermittent_mechanism |
| 9 ◎ | 曲がったはさみの球 | 「く」の字の棒を2本ずつ軸で止めて輪にすると、端はどれも中心から放射状にしか動けない。1か所を開くと全体が同じ形のまま大きくなる | https://en.wikipedia.org/wiki/Hoberman_mechanism ・ https://core.ac.uk/download/357342261.pdf |
| 10 △ | ユニバーサルジョイント | 曲げると、片方が一定でも、もう片方は1回転に2回速くなり遅くなる（cosβ〜1/cosβ） → 次の候補（回る棒2本で、絵が地味になりやすい） | https://en.wikipedia.org/wiki/Universal_joint |
| 11 △ | オルダム継手 | ずれた2軸の間で、円板が十字のみぞをすべりながら回る → 10と骨組みが近い | https://www.firgelliauto.com/blogs/mechanisms/oldham-coupling |
| 12 △ | パンタグラフ（写図器） | 平行四辺形が相似を保つので、小さくなぞると大きくかける → 4・5の「線をかくリンク」と重なる | https://www.cut-the-knot.org/Curriculum/Geometry/Pantograph.shtml |
| 13 △ | はさみ式の昇降 | 下がるほど、同じ力で上がりにくい → 9と骨組みが同じ。建設機械・工場の担当と重なりうる | https://en.wikipedia.org/wiki/Hoberman_mechanism |
| 14 △ | クランの脚 | 軸の半周で足先がほぼ直線、残りの半周で高く持ち上げる → 2と重なる | https://en.wikipedia.org/wiki/Klann_linkage |
| 15 △ | チェビシェフのラムダ形 | 3本の棒で、ほぼまっすぐ・ほぼ一定の速さ → 5・2と重なる | https://en.wikipedia.org/wiki/Chebyshev_lambda_linkage |
| 16 △ | 楕円コンパス | 直角のみぞを2つのこまがすべり、棒の先が楕円をえがく → 4と重なる | https://en.wikipedia.org/wiki/Trammel_of_Archimedes |
| 17 △ | 潮の高さを足し算する機械 | 速さのちがう軸の上下を1本のひもで足し、ペンが潮のグラフをかく → 6と絵が近い。波・信号のサイクル向き | https://en.wikipedia.org/wiki/Tide-predicting_machine |
| 18 △ | ミウラ折り | 1か所を引くと縦横が同時に開く → 紙・3Dのサイクル向き。棒と軸ではない | https://en.wikipedia.org/wiki/Miura_fold |
| 19 △ | 茶運び人形 | 茶わんの重さで動き出し、取ると止まり、返すと向きを変えて戻る → 筋が長く、歯車の担当とも重なる | https://scienceportal.jst.go.jp/stories/20060719_01/ |

辞典の今の項目（assets/search-index.js）に、リンク・カム・ピストン・ジェネバ・ホバーマンの原理の見本は無し。近い物は「スイング（振り子）」「リサージュ曲線」だけ。
