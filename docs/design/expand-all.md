# 全65冊の精査・候補選び・試作：計画と進み具合

2026年12月29日20時27分開始、22時まで。作者の依頼は「現状の事典を詳細に確認し、内容の精査、項目の拡充候補の選定、試作までを行う。項目の追加数は多いほどよい」です。どのPCからでも続けられるように、ここに書きます。

- 作業の枝は `new/expand`。**試作なので、公開（`main`）はまだしていません。** 作者が見て決めてから公開します。
- 試作の項目は `data/nx-<ページ名>.js` に、1冊1ファイルで入れています。入れ方は `data/nx-core.js` の先頭に書きました。1冊分をやめる時は、そのファイルの中身を空にするだけです。
- 精査で見つけた事と、候補の一覧は `docs/expand/<ページ名>.md` にあります。

## 分担

| リーダー | 受け持ち |
|---|---|
| 1 AIの入口 | start、ai-map、ai-basics、ai-tools、ai-agents、ai-workflow、prompts、ai-integration |
| 2 暮らしと仕事 | ai-daily、documents、meetings、research、learning、images、admin、ideas、life、stories |
| 3 コードの基本 | code-reading、html-css、web-basics、python、git-terminal、errors、glossary、testing |
| 4 データと裏側 | database、realtime、security、automation、free-api、tech-stack、data-analysis、spreadsheet |
| 5 公開・お金・ルール | deploy、release、app-distribution、marketing、payments、licenses、teamwork、i18n、extension |
| 6 画面のデザイン | web-design、ui-components、mobile-ui、color-typography、ux-writing、accessibility、dataviz |
| 7 動きの表現 | motion、motion-math、motion-machines、motion-creatures、motion-signals、motion-3d、motion-design、showcase |
| 8 表現と物づくり | image-prompts、video、sound、game-dev、3d、hardware、resources |

リーダーの下に、それぞれ部下のサブエージェントが付きます。部下が書き、リーダーが作っていない人の目で読んで直します。時計係が1分おきに時刻を見ています。

## 1冊のくり返し

精査（まちがい・古い情報・足りない所）→ 候補を30件以上書き出す → 試作 → 点検（`tools/check.js` と、ブラウザで1280・320px）→ 直し → 保存。

## 進み具合（2026年12月29日22時の時点）

- **試作：49冊・1,694項目**（`tools/check.js` は問題0件、足した項目だけの点検も0件）。辞典全体は11,579項目。
- **まだ試作が無い16冊**：3d、ai-daily、ai-map、data-analysis、deploy、glossary、hardware、learning、mobile-ui、motion-design、motion-signals、release、research、teamwork、tech-stack、testing。
- 前からある中身も、公式の情報で確かめられたまちがい・古い情報だけを直した（38ファイル）。
- 公開（`main`）はしていない。

## 残っている事

1. **画面での確認**：制作の間、計算が終わらない命令がPCをふさいで撮影が止まったため、ほとんどの試作は、まだ写真で見ていない（点検の道具だけを通した）。1280・320px、暗い表示、動きを減らす設定で見て直す。
2. **別のAIの採点**：前の120件のような、作っていないAIの5観点の採点は、まだしていない。
3. まだの16冊の精査・候補・試作。
4. 受け持ちの外に残る古い情報：Sora（video.html の前書き、`data/ai.js`、`data/ai-b.js`）、remove.bg（`data/free-api-c.js`）、DOVA-SYNDROME の古い名前（`data/sound.js`、`data/video-c.js`）。直す前に、公式の情報で確かめる。
5. 作者が見て、入れる・入れないを決める。その後で公開する。
