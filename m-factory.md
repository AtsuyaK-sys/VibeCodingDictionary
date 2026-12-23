# m-factory（工場とロボット）調査の書き起こし　2026-12-23
自分の言葉での書き起こし。◎=作る ／ △=見送り（理由）

1. ◎ 2台の6軸ロボットの受け渡し：Aが部品をつかむ→中央で待つ→Bが近づく直前で減速→2台が同じ速さで並んで動く間にBが閉じ、次にAが開く→Aはまっすぐ下がってから戻る。手首の3軸が1点で交わるので「手首の中心→腕3軸」「残りの向き→手首3軸」に分けて解ける。 https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nistir4928.pdf https://arxiv.org/pdf/2409.14815v2
2. ◎ デルタロボットの仕分け：上25mm・横305mm・下25mmの門形が基準の動き。1分に120回級。角は丸くつなぐ。3本の腕は同時に働き、平行四辺形の棒で手先はいつも水平。 https://new.abb.com/products/robotics/robots/delta-robots/irb-365 https://en.wikipedia.org/wiki/Delta_robot https://people.ohio.edu/williams/html/PDF/DeltaKin.pdf
3. ◎ コンベヤの合流：間隔は速さの差でしか変えられない。各支線のベルトが荷を速めたり遅らせたりし、本線の空き枠の時刻に合わせる。 https://patents.google.com/patent/US5038911A/en https://patents.google.com/patent/US5267638
4. ◎ びんの充填とふた締め：送りスクリュー→星形の車→充填の円→星形→ふた締めの円。間隔 p=πD/n を全部同じにすると、1つの駆動で受け渡せる。 https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12269726 https://beer-brewing.com/beer_brewing/beer_brewing_bottling/bottle_filling.htm
5. ◎ 織機：開口→緯入れ→緯打ち の順。0°で筬が打ち、口を開き、杼が走り、350°前後で口が閉じる。 https://www.tcmit.org/360virtual/archive-12/app/document/7.pdf https://www.nps.gov/articles/000/how-does-weaving-work.htm
6. ◎ 輪転印刷：版→ゴム胴→紙。紙は止まらず水平に各色の胴を通る。胴の円周=絵の長さなので、回転の位相だけで4色が重なる。新聞用は1時間16万部級。 https://patents.google.com/patent/US8347785 https://www.imaging.org/IST/IST/Resources/Tutorials/Printing_Press.aspx https://www.mhi.com/jp/group/mhims/research/site/innovators/column_0002.html
7. ◎ 立体自動倉庫：走行と昇降を同時に行い、遅い方の時間で決まる（チェビシェフ距離）。止まってからフォークを伸ばす。加減速は荷が崩れないように抑える。入庫と出庫を1往復にまとめる。 https://www2.isye.gatech.edu/~mgoetsch/cali/logistics_systems_design/material_handling_models/material_handling_models.pdf https://patents.google.com/patent/JPH08324716A/ja
8. ◎ 四足ロボットの踏みとどまり：押される→重心の位置+速度×√(h/g) の点（捕捉点）が足の外へ出る→浮いている対角の2脚をその点へ振り出す→2〜4歩で速度が0になる。 https://arxiv.org/abs/2201.11928 https://iit-dlslab.github.io/papers/barasuol13icra.pdf
9. ◎ レーザー切断：切り代の外の不要な部分に穴をあけ、線に入り、内側の穴→外形の順。角で遅くなり、次の場所へは頭を上げて弧で跳ぶ。 https://www.bodor.com/en/blogs/fiber-laser-cutting-machine-operation-guide-yq.html https://eprints.nottingham.ac.uk/14057/1/Investigations_into_fibre_laser_cutting.pdf
10. △ 順送プレス：上がっている間だけ帯が1ピッチ進み、案内ピンが入る直前に送りが手を離す。（クランクの往復がリンクの担当に近い） https://patents.google.com/patent/US7287678
11. △ 箱の組み立て：吸盤で板を引く→四角に開く→短いふた→長いふた→テープ。（折って開く動きは画面の演出側に多い） https://en.wikipedia.org/wiki/Case_erector
12. △ 6軸のアーク溶接：一定の速さで線をなぞり、端で減速しない。（1と骨組みが近い）
13. △ スポット溶接の車体ライン：近づく→はさむ→0.2秒ほど通電→離れるのくり返し。（1と近い）
14. △ 3Dプリンターの積層：1層ずつ輪郭→中→上へ1段。角で減速。（9の「線をなぞる」と骨組みが近い）
15. △ 台形とS字の加減速の比較：加速度が急に変わると先が揺れ残る。（単独では作らず7のマストの揺れに入れる） https://www.cambridge.org/core/product/0963736A0B2738179735FFDE4E7D1EFB/core-reader
16. △ 無人搬送車の交差点：予約した車から通る。（3の枠の予約と近い）
17. △ ウェハー搬送ロボット：伸縮・旋回・昇降を1つずつ。（7と近い）
18. △ 仕分けの傾くトレー・靴形の押し出し：列が斜めに分かれる。（3と近い）

辞典の検索データ（59冊）には、工場・ロボットの動く見本は無いことを確かめた（単語としての「レーザー」「ロボット／メカ」だけ）。
