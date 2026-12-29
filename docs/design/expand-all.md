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

## 進み具合（2026年12月29日、作業を終えた時点）

- **試作：49冊・1,694項目**（動く見本 516・出典つき 1158）。辞典全体は11,579項目。
- `tools/check.js` は問題0件。足した項目だけの点検（`_review/nx/nx-check.js`）も0件。
- 公開（`main`）はしていない。

| 辞典 | 足した項目 | 動く見本 | 出典つき | 残りの候補 |
|---|--:|--:|--:|---|
| はじめてガイド | 34 | 9 | 7 | [候補](../expand/start.md) |
| バイブコーディング指示文辞典 | 55 | 7 | 7 | [候補](../expand/prompts.md) |
| 実践例集 | 7 | 7 | 0 | [候補](../expand/showcase.md) |
| 要件定義・AI開発の進め方辞典 | 31 | 10 | 10 | [候補](../expand/ai-workflow.md) |
| AIエージェント活用辞典 | 21 | 5 | 21 | [候補](../expand/ai-agents.md) |
| AIツール・モデル辞典 | 30 | 6 | 28 | [候補](../expand/ai-tools.md) |
| エラー・トラブル辞典 | 57 | 5 | 56 | [候補](../expand/errors.md) |
| Webデザイン・アニメーション辞典 | 19 | 19 | 16 | [候補](../expand/web-design.md) |
| UIコンポーネント辞典 | 13 | 13 | 11 | [候補](../expand/ui-components.md) |
| 配色・タイポグラフィ辞典 | 12 | 12 | 10 | [候補](../expand/color-typography.md) |
| モーション・インタラクション辞典 | 23 | 23 | 13 | [候補](../expand/motion.md) |
| UXライティング辞典 | 24 | 12 | 12 | [候補](../expand/ux-writing.md) |
| グラフ・データ可視化辞典 | 16 | 16 | 2 | [候補](../expand/dataviz.md) |
| ゲーム制作辞典 | 36 | 19 | 15 | [候補](../expand/game-dev.md) |
| サウンド・効果音辞典 | 57 | 34 | 26 | [候補](../expand/sound.md) |
| 自動化・Bot辞典 | 35 | 5 | 27 | [候補](../expand/automation.md) |
| Python・自動化スクリプト辞典 | 55 | 10 | 51 | [候補](../expand/python.md) |
| AI組み込み辞典（LLMアプリ開発） | 38 | 8 | 23 | [候補](../expand/ai-integration.md) |
| リアルタイム通信辞典 | 63 | 11 | 50 | [候補](../expand/realtime.md) |
| 多言語対応辞典 | 48 | 11 | 36 | [候補](../expand/i18n.md) |
| ブラウザ拡張辞典 | 47 | 7 | 42 | [候補](../expand/extension.md) |
| 無料API辞典 | 43 | 6 | 37 | [候補](../expand/free-api.md) |
| 無料素材・リソース辞典 | 56 | 6 | 53 | [候補](../expand/resources.md) |
| 機械の動き表現集 | 13 | 13 | 13 | [候補](../expand/motion-machines.md) |
| 生き物と自然の動き表現集 | 7 | 7 | 7 | [候補](../expand/motion-creatures.md) |
| 3Dの動き表現集 | 14 | 14 | 9 | [候補](../expand/motion-3d.md) |
| HTML・CSSの基本辞典 | 67 | 21 | 65 | [候補](../expand/html-css.md) |
| コードの読み方辞典 | 33 | 7 | 28 | [候補](../expand/code-reading.md) |
| Webのしくみ辞典 | 17 | 5 | 16 | [候補](../expand/web-basics.md) |
| 動きの計算辞典（数学・物理） | 16 | 16 | 8 | [候補](../expand/motion-math.md) |
| データベース・データ設計辞典 | 46 | 28 | 37 | [候補](../expand/database.md) |
| Git・ターミナル・開発環境辞典 | 37 | 8 | 35 | [候補](../expand/git-terminal.md) |
| セキュリティ・認証辞典 | 28 | 5 | 26 | [候補](../expand/security.md) |
| アクセシビリティ辞典 | 30 | 12 | 29 | [候補](../expand/accessibility.md) |
| 集客・SEO・アクセス解析辞典 | 32 | 6 | 23 | [候補](../expand/marketing.md) |
| スマホアプリ・配布形態辞典 | 31 | 5 | 28 | [候補](../expand/app-distribution.md) |
| 決済・収益化辞典 | 35 | 7 | 33 | [候補](../expand/payments.md) |
| 著作権・ライセンス・AIのルール辞典 | 54 | 7 | 53 | [候補](../expand/licenses.md) |
| 文書・資料・図解づくり辞典 | 52 | 10 | 39 | [候補](../expand/documents.md) |
| AI・機械学習のしくみ辞典 | 33 | 9 | 12 | [候補](../expand/ai-basics.md) |
| スプレッドシート・Excel辞典 | 25 | 8 | 20 | [候補](../expand/spreadsheet.md) |
| 画像・イラスト表現辞典（画像生成プロンプト語彙） | 50 | 7 | 24 | [候補](../expand/image-prompts.md) |
| 動画制作辞典 | 40 | 7 | 25 | [候補](../expand/video.md) |
| 会議・音声・文字起こし辞典 | 36 | 9 | 14 | [候補](../expand/meetings.md) |
| 画像の読み取り・編集辞典 | 36 | 9 | 8 | [候補](../expand/images.md) |
| 事務・段取り辞典 | 30 | 7 | 9 | [候補](../expand/admin.md) |
| 発想・企画・壁打ち辞典 | 37 | 8 | 14 | [候補](../expand/ideas.md) |
| 暮らしの用事辞典 | 38 | 11 | 26 | [候補](../expand/life.md) |
| 創作・物語辞典 | 37 | 9 | 4 | [候補](../expand/stories.md) |

### まだ試作が無い16冊

| 辞典 | 候補の文書 |
|---|---|
| 開発用語辞典 | [候補](../expand/glossary.md) |
| スマホUI・レスポンシブ辞典 | まだ |
| 3D・WebGL・シェーダー辞典 | まだ |
| ハードウェア・IoT辞典 | まだ |
| 技術スタック・ライブラリ辞典 | まだ |
| 波・弦・信号の動き表現集 | [候補](../expand/motion-signals.md) |
| 画面の演出 表現集 | [候補](../expand/motion-design.md) |
| テスト・品質辞典 | [候補](../expand/testing.md) |
| 公開・品質チェック辞典 | [候補](../expand/release.md) |
| 公開のしかた辞典 | まだ |
| AIの使い方辞典 | [候補](../expand/ai-daily.md) |
| データ分析・統計の基本辞典 | まだ |
| チーム開発・プロジェクト管理辞典 | まだ |
| AIでできること地図 | [候補](../expand/ai-map.md) |
| 調べもの・リサーチ辞典 | [候補](../expand/research.md) |
| 学習・語学辞典 | [候補](../expand/learning.md) |

## 見つけて直した、前からの不具合

- **検索が途中で止まる**：表の入った見本を開いた後に検索すると、`assets/dict.js` の検索が例外で止まっていた。試作を入れた版で数えると、65冊のうち39冊で起きた。公開中の版でも、試した4冊すべてで起きた。検索の相手を、印（`data-s`）の付いた項目と行だけにして、65冊とも直った（コミット `fbea11d`）。**この直しだけは、試作とは別に先に公開できる。**

## 公開の前にする事

1. **読んで採点する**：項目の文は一部しか読み直していない。前の120件のような、作っていないAIの5観点の採点もまだ。
2. **画面**：パソコン（1280px）とスマホ（320px）は、道具で全項目を見た。目で見たのは一部だけ。暗い表示と動きを減らす設定は、動きの6冊とデザインの6冊だけ見た（問題0件）。見本のボタンの操作と、本物のスマホはまだ。
3. **出典の弱い物**：機械の動きと生き物の動きは、Wikipedia が出典の物がある。公式か一次の資料へ替える。
4. **もう一度確かめる事実**：国をまたぐ収納代行、カードのガイドライン6.1版の改訂点、作り変えた時のCCライセンスの組み合わせ、米国の判決の要約、改正個人情報保護法の「顔の特徴」、スマホ新法の施行日、EUのアクセシビリティ法の小さな事業者への例外、洗濯表示の図の形、NASA APOD と Jikan の今の状態、Spotify の条件。
5. **直していない見本**：自転車の変速は、自動で動く間、つまみの「15枚」と絵の歯車が合わない。「天気と服」の気温の線が階段のように見える。
6. **ほかの辞典に残る古い名前**：NotebookLM（今は Gemini Notebook。`data/ad-a.js`・`ad-b.js`）、Sora（終了。`video.html` の前書き、`data/video-a.js`）、remove.bg（`data/free-api-c.js`）、DOVA-SYNDROME（今は OpenTracks。`data/sound.js`・`video-c.js`）、Windsurf（今は Devin Desktop。`data/git-b.js`）、Sonnet 5.5・Opus 5.5（`data/au-b.js`）、Looker Studio（改名。`data/glossary-b.js`・`da-b.js`）、Node.js の「偶数の番号がLTS」（`data/tech.js`）。`color.js` の Sora は書体の名前なので、そのままでよい。
7. **来年見直す物**：飛行機に持ちこむ電池の決まり（life）、2027年までしか無い祝日の表（admin）、飲食料品の消費税率（payments）。
8. 公開する時に、`tools/build-search-index.js`・`update-meta.js`・`update-heads.js`・`checklist.js` を動かし、README の数を直す。

## 続け方

1. `git fetch` して、枝 `new/expand` を開く。
2. まだの辞典は、`docs/expand/<ページ名>.md` の候補から選ぶ（「まだ」の辞典は精査から）。項目は `data/nx-<ページ名>.js` に足す。
3. `node tools/check.js` で問題0件を確かめ、1280・320pxで見て、1冊ずつコミットして送る。
