# いまの状態（落ちた時はここから続ける）
更新: 2026-12-24（5サイクル294件と、実践例集24件を、全部公開した。続きの作業は無い）
- **全部公開ずみ（main ac6e618）。** 実践例集：24件すべて採点3.5以上。中間の幅（600〜939px）は型がスマホの組み方を幅480pxで中央に出す。作業フォルダ（VCD-*）は片づけた。いまの版は C:\Myapp\VibeCodingDictionary（main）。
- サイクル1〜4：公開済み（235件。4は 2026-12-23 に54件、main 7e38587）。採点と外した物は docs/design/motion-cycles.md。
- 次：サイクル5（下）、実践例集（showcase.html）。サイクル1のページを狭い幅の写真で見直す。
- 新しいページは、howto を [見出し, 説明] の組で書き、assets/facet.css を読み込む（check.js が見つける）。公開の前に、ページの上の方を自分の目で見る。
- 進め方：ブラウザは PC 全体で3つまで（ユーザーの指示）。同時に動かす担当は3つまで＋採点1つ。撮影は scripts\shoot.sh、決まりは scripts\run-rules.md、メモの保存は scripts\save-notes.sh。

## サイクル5（画面の演出）
- 骨組みずみ：`new/motion-design`（C:\Myapp\VCD-motion-design。元は new/motion-3d）。指示は brief-c5.md。
- **サイクル5は公開ずみ（2026-12-23、main bcc0436、59件。CI・Pages・公開ファイル23本の一致を確認）。次は実践例集 showcase.html（new/showcase、C:\Myapp\VCD-showcase、指示は brief-s.md。まず試作1件で型を決める→採点→6タブ×4件）。**
- 2026-12-24：試作 kasa は 3.0→3.0→3.2→3回目の直し済み（new/showcase 1af8c23 が型の最終版。段階のボタンは見本の上、kata＝穴うめの型）。制作中：mx/x-app・x-read・x-event・x-shop（各フォルダ C:\Myapp\VCD-mx-x-<タブ>）。event（完了。採点 4.0・4.0・3.8・3.6、直しも済み、new/showcase 168ac71 に統合。作業フォルダは片づけた）・shop（完了。採点 4.0・4.0・4.0・3.8、直しも済み、new/showcase 2c4adf8 に統合。作業フォルダは片づけた）・app（完了。採点 4.0・3.8・3.6・3.8、直しも済み、new/showcase 839dac6 に統合。作業フォルダは片づけた）は4件ずつでき、採点中（指示は eval-brief-s.md、結果は x-eval\result-<タブ>.md）。read（完了。採点 3.8・3.8・3.6・3.8、直しも済み、squash で new/showcase に統合）。data（9c5897d）は4件でき、採点 4.0・3.8・3.6・4.0 で合格、直し済み（cff79e6）。給食の再採点は3.4（中間の幅で文と山が重なる）、x-data-fix2.md の直し済み（48a16da、統合済み）。learn（dca3330）は4件でき、採点 3.8・4.0・3.6・4.0 で合格、x-learn-fix.md の直し済み（88dcc0a、統合はこれから）（↑ボタンの重なりは型で親が直す）。各タブを作り終えたら別のAIが採点（文だけで1件作らせる）。スマホの小さな直しは fix/phone-small（未統合。実践例集といっしょに公開）。
- 担当の順番（2026-12-23 夜の時点。合格59件）：hero（9件で決まり・統合ずみ）・type（9件で決まり・統合ずみ）・layout（9件で決まり・統合ずみ）・mark（9件で決まり・最後の手直しも統合ずみ）・data（8件で決まり。輪ゴム3.4は外す→dropped\data-rubber。最後の手直しも統合ずみ）・story（8件で決まり。青い1本の線2.8は外す→dropped\story-line。最後の手直しも統合ずみ）・cut（7件で決まり。犬3.4・天ぷら3.4は外す→dropped\cut-dog・cut-tempura。最後の手直しも統合ずみ）。索引・絞りこみ・記録もコミットずみ（check.js 問題0）。残り：7つの表示の点検・重さ・ページ上部の確認→main。採点の指示は eval-brief-c5.md、統合は scripts\mgu.sh、写真は WT と PG を付けて shoot.sh。
