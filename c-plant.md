# 植物と成長（plant）：調べた記録（2026-12-23）
部品は `C:/Myapp/_review/mx/c-plant-parts/*.js` に分けて書き、`build.sh` で `data/mx-c-plant.js` に1つにする。

## 候補と書き起こし（◎=作る、−=外す）
1. ◎ **ハエトリソウ（3D）**：葉の内側の細い毛に、およそ20〜30秒のうちに2回さわると閉じる。1回では動かない → 開いている葉は外へ反っている → 水の移動でじわじわ曲がり、限界を越えると反りが一気に裏返って内へくぼむ（約0.1秒）→ ふちの歯が組み合い、少しすき間を残して止まる → 開き直すのは約1日かけてゆっくり。　Forterre 2005 https://ideas.repec.org/a/nat/nature/v433y2005i7024d10.1038_nature03185.html 、2回と時間 https://pmc.ncbi.nlm.nih.gov/articles/PMC3115172 、開き直し https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9353449/
2. ◎ **巻きひげ（3D）**：先がゆっくり首をふって支えを探す → ふれると支えに巻く → 両端が留まったまま中ほどが縮み、まん中の「反転点」をさかいに左巻きと右巻きのばねになる → 茎が支えへ引き寄せられる → 引っぱると、ほどけずに両側の巻きが増える。片側の繊維の帯が縮むことが元。　Gerbode 2012 https://softmath.seas.harvard.edu/publication/how-the-cucumber-tendril-coils-and-overwinds/ 、https://seas.harvard.edu/news/uncoiling-cucumbers-enigma
3. ◎ **おじぎ草（SVG）**：小葉にふれると、合図が軸を毎秒約5.5〜5.9mmで進み、届いてから約0.1秒で小葉が順に閉じる → 付け根のふくらみ（葉枕）の下側の細胞から水がぬけ、葉の柄が落ちる → 15〜30分で元へ。　Hagihara 2022 https://pmc.ncbi.nlm.nih.gov/articles/PMC9663552 、葉枕 https://pmc.ncbi.nlm.nih.gov/articles/PMC7284940/ 、戻る時間 https://en.wikipedia.org/wiki/Thigmonasty
4. ◎ **たんぽぽの綿毛（2D・写真風）**：100〜110本の毛の間を空気がぬけ、毛の少し上に、離れたまま止まる渦の輪ができる → 落ちるのが遅くなる。同じ重さの落下傘より約4倍効率がよい。ふさがった円板だと渦が左右交互にはがれてぐらつく。　Cummins 2018 https://strathprints.strath.ac.uk/id/eprint/79669 、https://physicsworld.com/a/dandelion-seeds-create-vortexes-to-remain-aloft/
5. ◎ **カエデの種（3D・連続写真）**：はなれて約1mは回らずに速く落ちる → 重い実を中心に羽が回り始め、落ちる速さが下がって約1.0〜1.3m/s で一定になる。回転は毎秒約13〜22回、羽は約22度持ち上がった円すいをえがく。　https://ar5iv.labs.arxiv.org/html/2010.12553 、Lee 2014 https://link.springer.com/doi/10.1007/s00348-014-1718-4 、前縁の渦 https://pmc.ncbi.nlm.nih.gov/articles/PMC8103264
6. ◎ **ひまわりの花の輪（2D）**：n番目を 137.5度×n、中心から √n の所に置くとすき間なく並ぶ。咲くのは外から内へ、1日に1つの輪ずつ、5〜10日。1つの小花は、根元がのびて持ち上がる→おしべの筒→めしべの先が二つに開く。　Marshall 2023 https://pmc.ncbi.nlm.nih.gov/articles/PMC9977281 、Vogel の式 https://www.algorithmicbotany.org/papers/abop/abop-ch4.pdf
7. ◎ **シダの芽（2D・銅版画風）**：うずの内側と外側の伸びる速さがちがい、付け根からほどける。横の羽片も小さなうずで、軸が伸びた所から順にほどける。　https://www.yahoo.com/news/essence-spring-ferns-unfurl-curious-090101552.html（前の植物学会のページは404） 、https://pmc.ncbi.nlm.nih.gov/articles/PMC3761161
8. ◎ **穂波（3D）**：突風のかたまりが穂を押し倒し、もようだけが風下へ走る。茎は根元が止まったまま、自分のゆれ方でゆれ戻る。もようの速さは穂の高さの平均の風より速い。　Finnigan 2010 https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/waving-plants-and-turbulent-eddies/833E9687F35823F2862DD2C5F3408E89 、Py 2006 https://hal.archives-ouvertes.fr/hal-00158367
9. ◎ **朝顔（3D）**：つぼみは、5本の筋（曜）を外に、間の布を内にたたんでねじってある → 日没から約10時間後、ねじれがほどけ、筋が先に張り、間の布が遅れて広がる → 昼には内へ巻いてしぼむ。　スミソニアン https://naturalhistory.si.edu/sites/default/files/media/file/convolvulaceae_0.pdf 、時刻 https://weathernews.jp/news/202507/030126/ 、しぼみ https://www.nature.com/articles/s42003-021-01814-x
10. − オランダフウロの種（湿り気でねじれて土にもぐる）：良い題材。らせんの骨組みが2と重なるため予備1。 https://www.pubmed.gov/21270299/
11. − シダの胞子の投石機（輪がゆっくり反り、泡ができた瞬間に戻って途中で急停止）：1と「ためて放す」が重なる。予備2。 https://pmc.ncbi.nlm.nih.gov/articles/PMC4759797
12. − 根が下へ曲がり直す（約10分で曲がり始める）：予備3。 https://pmc.ncbi.nlm.nih.gov/articles/PMC59034
13. − 枝分かれで育つ木：稲妻の枝分かれ（weather）と骨組みが近い。
14. − オオオニバスの葉が広がる：動きが遅く、9と「たたんだ物が開く」が重なる。
15. − 落ち葉のひらひら：5と「落ちる種」が重なる。
16. − 松ぼっくりの開閉：動きが小さい。
17. − ホウセンカの実がはじける：1・11と重なる。
18. − 竹が伸びる：単純な伸びだけになる。

## 辞典にもうある物（重ねない）
カーソルでなびく草むら（motion）・桜が舞う・黄金螺旋（作図）。8は「もようが走り、茎は動かない」こと、6は「咲く順番と角度」で分ける。
