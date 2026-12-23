# いまの状態（落ちた時はここから続ける）
更新: 2026-12-23 20:24（C4：new/motion-3d に54件・札・検索データまで入れて push 済み。残りは最後の点検と重さ、main への統合。C5：hero 9件合格・直し中、type 8件合格・みそ汁2.6を直し中、layout・data・story・mark 制作中）
- サイクル1〜3：公開済み（main 28cc09d、181件）。
- サイクル4（motion-3d.html、枝 new/motion-3d、担当の枝 mx/d-<タブ>）。3.5以上で合格。最後の直しで届かなければ外す。
  - form：7件で決まり。小さな直しも統合ずみ。
  - light：8件で決まり（水鉢は外した）。
  - particle：9件合格（熱気球3.6）。羊2.6は外す。公開前の手直し中（c4-eval-particle3\result.md）。
  - material：7件で決まり。小さな直しも統合ずみ。
  - product：7件で決まり。小さな直しも統合ずみ。
  - space：8件で決まり。小さな直しも統合ずみ。
  - ui：8件で決まり。小さな直しも統合ずみ。
- 残り：しぼり込みの札、検索データ、6つの見方の点検、重さ（1つずつ）、motion-cycles.md、main へ、公開の確認。
- 次：サイクル5（brief-c5.md、motion-design.html）、実践例集（showcase.html）。
- 進め方：ブラウザは PC 全体で3つまで（ユーザーの指示）。同時に動かす担当は3つまで＋採点1つ。撮影は scripts\shoot.sh、決まりは scripts\run-rules.md、メモの保存は scripts\save-notes.sh。

## サイクル5（画面の演出）
- 骨組みずみ：`new/motion-design`（C:\Myapp\VCD-motion-design。元は new/motion-3d）。指示は brief-c5.md。
- 担当の順番：hero・type（9件ずつできた。採点へ c5-eval\result-<タブ>.md）・layout・data・story・mark（作業中）→ cut。採点の指示は eval-brief-c5.md、統合は scripts\mgu.sh、写真は WT と PG を付けて shoot.sh。
