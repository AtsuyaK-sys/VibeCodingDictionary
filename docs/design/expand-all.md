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

## 進み具合

22時に、件数と結果をここへ書きます。途中の様子は `git log new/expand` で分かります。
