# Git・ターミナル・開発環境辞典の拡充（試作）

2026年12月29日。足した項目 37（動く見本 8）。書いた所は `data/nx-git-terminal.js`。

## 精査で見つけた事

| 所 | 内容 | どうしたか | 出典 |
|---|---|---|---|
| パッケージ・実行環境「Node.js」 | 「LTS の偶数バージョンを使うのが無難」とあった。Node.js 27 から、どの番号も LTS になる決まりに変わった | 直した（出典と確認日も付けた） | https://nodejs.org/en/about/previous-releases |
| ローカル開発「スマホで確認する」 | Next.js に `-H 0.0.0.0` を付けるとある。付けても動くので、まちがいではない | 直していない | — |
| GitHub「Dependabot」 | 設定の場所を「Code security」と書いている。いまの画面の名前を確かめられなかった | 直していない。次に画面で確かめる | — |
| 全体 | 「調べる」道具（bisect・blame・log のしぼり込み）と、Windows の PowerShell だけでつまずく所が無かった | 項目を足した | — |

## 動かして確かめた事

ためし用のリポジトリ（git 2.51.0・Git Bash・PowerShell 5.1）で動かした。

- bisect run（16個のコミットから3〜4回で見つかる）、blame -L、log の --grep・-S・-L・--since、diff の点2つと3つ
- `git push`・`--force-with-lease`・`--force-if-includes` の断られ方（fetch していない時は stale info、fetch だけした時は remote ref updated since checkout）
- rm --cached と check-ignore、空のフォルダ、大文字・小文字だけの改名、.gitattributes、フックで止まる事、LFS の track、SSH の鍵での署名、fetch --prune
- パイプの集計、`2>&1` の順番、終了コード（127・pipefail）、引用符、`set -euo pipefail`、curl の `-f`、PowerShell の curl の別名

動かしていない物：GitHub につなぐ物（gh pr create、ssh -T、gh run view）、WSL、submodule、Windows の外の ps・kill。説明は公式の文書で確かめた。

## 候補

| 名前 | 理由 | いま |
|---|---|---|
| bisect | 「前は動いていた」の原因さがし | 試作した（動く見本） |
| 点2つと点3つの差分 | レビューで読みちがえる | 試作した（動く見本） |
| add -p | AIの変更を目的ごとに分ける | 試作した（動く見本） |
| rebase -i | 細かいコミットをまとめる | 試作した（動く見本） |
| 強制 push の3つ | 仲間の分を消す事故 | 試作した（動く見本） |
| パイプで集計 | 記録を自分で読む | 試作した（動く見本） |
| 標準出力と標準エラー | エラーがファイルに残らない | 試作した（動く見本） |
| chmod の数字 | 777 にしてしまう | 試作した（動く見本） |
| blame・log・show・grep | 理由を調べる | 試作した |
| rm --cached、.gitkeep、.gitattributes、git mv、LFS、フック | つまずく所 | 試作した |
| pull の設定、prune、rerere、submodule | 毎回まよう所 | 試作した |
| gh の2つ、ルールセット、署名、SSH の鍵 | GitHub の作業 | 試作した |
| 終了コード、引用符、set -euo、curl、PowerShell の4つ、ps、nohup、WSL の置き場所 | ターミナルのつまずき | 試作した |
| 注釈付きタグと軽いタグ | リリースの作り方 | これから |
| 浅いクローン（--depth）と sparse-checkout | 大きなリポジトリ | これから |
| filter-repo で履歴から消す手順 | キーを入れてしまった時 | これから |
| find と xargs | まとめて処理 | これから |
| jq で JSON を読む | API の返事 | これから |
| 別名（alias）の作り方 | 毎日の時短 | これから |
| tmux・画面の分割 | 長い作業 | これから |
| git worktree の片付け方 | AIの並行作業のあと | これから |
| robocopy・rsync | 大きなコピー | これから |
| Windows の長いパス | node_modules で失敗 | これから |
| direnv・dotenvx | 環境変数の切りかえ | これから |
| Corepack | パッケージ管理の版 | これから |
