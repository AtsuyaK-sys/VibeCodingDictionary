# 乗り物（m-vehicle）調べと書き起こし　2026-12-23

## 候補と、動きの書き起こし（自分の言葉）
1. でこぼこ道のサスペンション ★採用：先に車輪が段差で跳ね上がり、ばねが縮み、車体は遅れてゆっくり持ち上がる。通り過ぎた後も車体だけが1〜2回揺れて止まる。減衰比はふつう 0.2〜0.4、車輪だけの細かい揺れは 11〜13Hz（bamason2 講義ノート）。
2. バスの急ブレーキとつり革 ★採用：発進で車体の後ろが沈み、つり革は後ろへ取り残される。ブレーキで前が沈み、つり革は前へ振れ、止まった瞬間に反対へ揺り戻す。立っている人が前へ飛ばされる事故が制動時に多い（関東運輸局の事例集）。
3. トレーラーの内輪差 ★採用：引く車が先に曲がり、荷台は連結点を追うだけ。荷台の車輪は必ず内側を通る。はみ出す量は連結点から後ろの車軸までの長さでほぼ決まる（FHWA）。
4. 蒸気機関車のロッドと動輪 ★採用：蒸気がピストンを押す→主連棒→動輪、連結棒が残りの動輪を同じ角度で回す。左右のクランクは90度ずらす。1回転で排気は4回（quartering）。動き出しは重く、間隔が開いた排気がだんだん詰まる。
5. 貨物列車の連結の遊び ★採用：機関車が動くと、1両ずつ連結の遊びが詰まり、動き出しが後ろへ伝わる。止まるときは押し詰まる波。遊びは1か所5cm前後（特許資料。2〜6インチと幅がある）。
6. 旅客機の脚の引き込み ★採用：とびらが開く→車輪の台車が傾く→支えの棒が折れる→脚が内側へたたまれる→とびらが閉じる。順番が守られないとぶつかる（順序弁の特許、TheFlightClub ほか）。
7. ヘリコプターのつり荷 ★採用：操縦→回転面が傾く→機体が遅れて傾く→荷物がさらに遅れて振れる。止まろうとすると荷物だけ先へ行く（PolyU、polito の論文）。
8. 自動運転のレーザーの目 ★採用：縦に並んだ光が毎秒5〜20回まわり、輪の形の点が集まる。物の裏は影になって点が無い（64本の機種の仕様書）。
9. 船の横揺れと復元力 ★採用：波の坂で船が傾くと、浮力の中心が沈んだ側へ動き、重心を押し上げる力と組になって起き上がる。貨物船6〜8秒、客船は12秒ほどでゆっくり揺れる（Metacentric height）。
10. バイクの傾き：角度は atan(v²/gR)。曲がる前に一瞬だけ逆へ切る（0.1秒台）。人の形を3Dの部品で一流に見せにくいので見送り。
11. 自転車の変速：上の小さな車輪が横へ動き、鎖が歯の間に乗り上げ、下の腕が振れてたるみを吸う。鎖と歯車は「歯車と時計」と骨組みが近いので見送り。
12. ホバークラフト：風で裾の袋がふくらみ、機体が持ち上がってから横へすべり出す。ふくらむだけで主役の動きが弱いので見送り。
13. ロープウェイ：支柱の上で滑車が角度を変え、通った後に客室が振り子で揺れる。7と骨組み（振り子の遅れ）が同じなので見送り。
14. ポップアップ式の前照灯：モーターとクランクで半回転ごとに出し入れ。「リンクとカム」に近いので見送り。
15. 可変リアウイング：速さで立ち上がる。動きが小さく1件にしにくい。
16. 車体傾斜の列車：曲線で3〜5度内側へ傾く。3・7と「傾く」が重なる。
17. 熱気球：4秒ほど燃やし、25〜40秒おきにくり返す。上がるのは遅れて。待ち時間が長く見本に向かない。
18. タンカーの停止、水中翼船、帆船の向き変え：波の絵が9と重なる。

## 出典
- https://bamason2.github.io/ttc066-module/notes/Section_5.html（減衰比 0.2〜0.4、車輪 11〜13Hz）
- https://wwwtb.mlit.go.jp/kanto/content/000290485.pdf（バス車内事故の事例）
- https://www.fhwa.dot.gov/reports/tswstudy/Vol3-Chapter7.pdf 、 https://www.fhwa.dot.gov/policy/otps/truck/wusr/chap06.cfm（低速の内輪差）
- https://dccwiki.com/Quartering 、 https://www.wwfry.org/pics/SteamLocomotiveQuartering.pdf 、 https://en.wikipedia.org/wiki/Walschaerts_valve_gear
- https://en.wikipedia.org/wiki/Slack_action 、特許 US6446820（連結の遊び約2インチ）
- 特許 US7475849（とびらと脚の順番）、https://en.wikipedia.org/wiki/Landing_gear
- https://www.polyu.edu.hk/aae/AAEVirtualLab/modules/rotorcraft/controls.html 、 https://en.wikipedia.org/wiki/Swashplate_(aeronautics)
- https://platformselect.autonomoustuff.com/wp-content/uploads/2019/05/HDL-64E_S3_whitelabel.pdf（64本・5〜20Hz・縦26.9度）
- https://en.wikipedia.org/wiki/Metacentric_height 、 https://en.wikipedia.org/wiki/Ship_motions
- https://en.wikipedia.org/wiki/Lean_angle 、 https://www.sheldonbrown.com/derailer-adjustment.html 、 https://www.explainthatstuff.com/hovercraft.html 、 https://en.wikipedia.org/wiki/Tilting_train 、 FAA Balloon Flying Handbook 7章 、 https://en.wikipedia.org/wiki/Hidden_headlamp
