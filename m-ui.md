# m-ui（UIに生かす）調査と書き起こし　2026-12-23

重ねない物（辞典に既にある）：基本のタブ・アコーディオン・ステッパー・ライトボックス・並べ替え・進捗バー・音量スライダー・スロット・スプリットフラップ・長押し確定・スライド確定・円形リビール・カーテン遷移。ここでは「機械の重さ・順番・手応え」が主役の、小さな製品画面にする。

## 候補（◎=作る　○=予備　×=外す）
1. ◎ 絞り羽根：固定の輪に羽根の支点、回る輪の溝が羽根のピンを押す。全部の羽根が同じ角度だけ同時に倒れ、縁どうしの交点が穴の角になる。閉じきる直前ほど穴が速く小さく見える。 https://patents.google.com/patent/US3055282A/en
2. ◎ つり合いおもり（ケーブルカー）：1本の綱の両端に車両。片方が上がると同じ速さで片方が下がり、真ん中ですれ違う。原動機は差の重さだけ受け持つ。 https://en.wikipedia.org/wiki/Funicular
3. ◎ はずみ車つきの選局つまみ＋刻み：軸の重りで、はじくと回り続け、軸の摩擦で遅くなる。決まった角度でボールがくぼみに落ちる（市販のつまみは1回転16〜30段ほど）。 https://www.digikey.com/en/articles/panel-mount-encoders-understanding-the-basics
4. ◎ つめ車：なだらかな面でつめが持ち上がり、歯を越えると「カチ」と落ちる。急な面で戻りを止める。最大の戻りは歯1つ分。 https://en.wikipedia.org/wiki/Ratchet_(device)
5. ◎ 油圧シリンダー：圧が先に立ち、少し遅れて動き出し、一定の速さで進み、終わりはクッションで約10%の速さまで絞ってから着く。 https://www.powermotiontech.com/cylinders-actuators/progressive-cushioning-hydraulic-cylinders
6. ◎ 輪転機：巻き取り紙が切れ目なく胴を回って出る。止める・動かすはゆっくり。色ごとの版のずれ（見当）を印で合わせる。 https://computer.howstuffworks.com/offset-printing4.htm
7. ◎ ばねボルトの掛け金：斜めの面が受け金に当たって引っ込み、穴に来るとばねで一気に飛び出す。手前で一度重くなり、越えると吸い込まれる。 https://en.wikipedia.org/wiki/Latch
8. ◎ 転てつ機：照査の接点が開く → 解錠 → レールを動かす → 鎖錠 → 照査が閉じる。鎖錠を確かめるまで進行を出さない。動作は数秒。 https://railwaynews.net/?p=253853
9. ◎ 計器の針：段の入力で 300ms で目盛りの99%、行き過ぎは1〜1.5%。 https://en.wikipedia.org/wiki/VU_meter
10. ○ フォーカルプレーンシャッター：先幕が開き、同じ速さの後幕が追う。速い秒時では細いすき間が走る。 https://en.wikipedia.org/wiki/Focal-plane_shutter
11. ○ ゼネバ（間欠送り）：腕が溝に入る間だけ星形の車が90度回り、残りは止まる。 https://en.wikipedia.org/wiki/Geneva_drive
12. ○ てこの連結（whippletree）：支点からの距離で力を分け合う。3つの配分を1本のてこで。 https://en.wikipedia.org/wiki/Whippletree_(mechanism)
13. × 桁送りの計数器：9→0 の間だけ次の桁が回る。→ 数字が転がる物が辞典に複数ある。
14. × 腕木信号：腕が落ちて弾む。→ 8と題材が近い。
15. × 行き過ぎ中心の留め金（トグル）：真ん中を越えると勝手に倒れる。→ 7と骨組みが近い。
16. × 巻き上げシャッター：羽板が順に巻き取られる。→ カーテン遷移・6と近い。
17. × 二手押しの安全装置 → 「長押しで確定」「スライドして確定」と役割が同じ。
18. × パンタグラフ式の台 → 5と骨組みが同じ（押し広げる）。

画面の決まり（部品の作法）
- スライダーのキー：矢印=1段、PageUp/Down=大きく、Home/End=端。 https://www.w3.org/WAI/ARIA/apg/patterns/slider/
- 並べ替え：つかむ・動かす・置くをキーだけで。ドラッグの代わりの手段も用意（WCAG 2.5.7）。
- 監視画面：地は灰色、色は異常だけに使う。 https://control.com/technical-articles/going-gray/

## 結果（2026-12-23）
作った物：1〜9（◎）。10〜12 は予備のまま。ブランチ `mx/m-ui`、`data/mx-m-ui.js`・`.css`。
