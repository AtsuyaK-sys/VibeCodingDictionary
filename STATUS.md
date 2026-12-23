# いまの状態（落ちた時はここから続ける）
更新: 2026-12-23 20:48（サイクル4を公開。サイクル5は hero 9件合格・直し中、type 8件合格・みそ汁2.6を直し中、layout・data・story・mark 制作中）
- サイクル1〜4：公開済み（235件。4は 2026-12-23 に54件、main 7e38587）。採点と外した物は docs/design/motion-cycles.md。
- 次：サイクル5（下）、実践例集（showcase.html）。サイクル1のページを狭い幅の写真で見直す。
- 新しいページは、howto を [見出し, 説明] の組で書き、assets/facet.css を読み込む（check.js が見つける）。公開の前に、ページの上の方を自分の目で見る。
- 手元で見る時の設定：.claude/launch.json の vibe-dictionary-3d（8766、VCD-motion-design を出す）。
- 進め方：ブラウザは PC 全体で3つまで（ユーザーの指示）。同時に動かす担当は3つまで＋採点1つ。撮影は scripts\shoot.sh、決まりは scripts\run-rules.md、メモの保存は scripts\save-notes.sh。

## サイクル5（画面の演出）
- 骨組みずみ：`new/motion-design`（C:\Myapp\VCD-motion-design。元は new/motion-3d）。指示は brief-c5.md。
- 担当の順番（2026-12-23 夜の時点。合格57件）：hero（9件で決まり・統合ずみ）・type（9件で決まり・統合ずみ）・layout（9件で決まり・統合ずみ）・mark（9件で決まり・最後の手直しも統合ずみ）・data（8件で決まり。輪ゴム3.4は外す→dropped\data-rubber。最後の手直しも統合ずみ）・story（8/9合格。青い1本の線3.2を最後の直しを統合ずみ。写真 c5-eval\story3 → 最後の採点 c5-eval\result-story3.md。3.5に届かなければ外す）・cut（5/9合格。冷蔵庫3.2・犬3.2・トラック3.4・天ぷら3.4の1回目の直しを統合ずみ。写真 c5-eval\cut2 → 再採点 c5-eval\result-cut2.md）。採点の指示は eval-brief-c5.md、統合は scripts\mgu.sh、写真は WT と PG を付けて shoot.sh。
