# エラー・トラブル辞典の拡充（2026年12月29日の試作）

足した項目は57件（さわれる見本5件・出典つき56件）。置き場所は `data/nx-errors.js`。エラーの項目は、どれも「意味 → まず見る所 → 直し方の順」で書きました。

## 精査で見つけた事

前からある `data/errors.js`・`errors-b.js` で直したのは、npm の2件の説明だけです。項目の名前の一覧は全部見ましたが、**説明の文は一部（はじめの節・ブラウザの節の前半・CSS の節）しか読めていません**。残りの節の古さの確かめは、これからです。

| 見た所 | 結果 |
|---|---|
| Git の節 | ぶつかりや拒否はあるが、枝の外にいる・送り先が無い・lock が残る、が無かった。10件足した |
| Python の節 | 一番よく出る FileNotFoundError・NameError・かっこの閉じ忘れ・全角の記号が無かった。11件足した |
| Node.js の節 | `Missing script`・ENOENT・ECONNREFUSED・ESM のまちがいが無かった。8件足した |
| npm のエラーの頭の文字 | 前からある項目は `npm ERR!` と書いてある。今の npm は `npm error` と出る（Node.js 24 に付いてくる npm で確かめた）。名前を変えるとお気に入りが切れるので、名前はそのまま。`data/errors.js` の2件の説明に「いまの npm では、先頭が npm error と出ます」を足した（npm 11.9.0 の出力で確かめた） |
| React・TypeScript | よく出る物を、React 4件・TypeScript 6件足した |
| データベース | データベース辞典に20件あるので、ここには足していない |

## 文面の確かめ方

- **このPCで動かして出した文**：JavaScript と Node.js（24.14.0）、npm の `Missing script`、Python（3.14.3）、git（2.51）。長い場所の名前は「…」に置き換えた。`ECONNREFUSED` は別の番号で出して、番号だけを 5432 に変えた。
- **公式の一覧から写した文**：TypeScript（公式リポジトリの `diagnosticMessages.json`、5.9.3）、React（公式リポジトリの `codes.json` と react.dev）、CORS の理由（MDN）、Vercel（公式のエラー一覧）。自分では起こしていない。
- 見本「git status から、次の1手を決める」の5つの表示は、試しのリポジトリで出した物から、一部の行を省いた。
- 見本「AI に渡す前に、秘密を隠す」の例は、全部にせの物（IPアドレスは説明用に決められた範囲）。
- 見た目は、撮影で確かめる必要がある。

## 候補

### 試作した（57件）

| 場所 | 名前 | 理由 |
|---|---|---|
| 向き合い方 | エラー文をはって、見る所を知る・AI に渡す前に、秘密を隠す・JSON のこわれた所を見つける・どの変更でこわれたかを、半分ずつ探す（見本） | 種類が分からない時の入り口と、安全な渡し方 |
| ブラウザ・JavaScript | Cannot set properties of null・Assignment to constant variable・Cannot access before initialization・already been declared・is not iterable・Cannot destructure property・circular structure・missing )・Invalid time value・"undefined" is not valid JSON・does not provide an export・CORS の本当の理由を、Firefox で見る | AI のコードを直した直後に出やすい |
| React | uncontrolled から controlled・value だけで onChange が無い・Rendered more hooks・Element type is invalid | 入力欄と import のまちがいが多い |
| TypeScript | TS2741・TS2353・TS7053・TS2769・TS18046・TS7016 | 長い文の読み方が分かりにくい |
| Node.js・npm | Missing script・ENOENT・ERR_MODULE_NOT_FOUND・require・__dirname・ECONNREFUSED・ENOTFOUND・ERR_HTTP_HEADERS_SENT | 始めたばかりの人がよく見る |
| Python | NameError・かっこの閉じ忘れ・全角の記号・文字と数の足し算・FileNotFoundError・同じ名前のファイル・循環 import・分ける数がちがう・UnboundLocalError・コンマ入りの数・JSONDecodeError | 同上 |
| Git | git status から、次の1手を決める（見本）・detached HEAD・would be overwritten・no upstream・src refspec・pathspec・remote origin already exists・divergent branches・index.lock・Please tell me who you are・embedded git repository | 状態が分かれば直せる |
| デプロイ | 504 FUNCTION_INVOCATION_TIMEOUT | AI を呼ぶ機能で出やすい |

### これから（14件）

| 名前 | 理由・確かめる事 |
|---|---|
| `npm ci` の、package-lock.json と合わない | 今回は動かしたが、時間の中で文が取れなかった |
| npm の 404（ライブラリの名前がちがう） | 同上。似た名前の偽物の説明と一緒に書く |
| `EBADENGINE`（Node.js の版が合わない） | 文を実際に出して写す |
| `EPERM`・`EBUSY`（Windows でファイルが使用中） | 同上 |
| PowerShell で `&&` が使えない | 日本語の文面を 5.1 で確かめる |
| `X-Frame-Options` で iframe に出ない | Chrome の文面を一次情報で確かめる |
| CORS の preflight の失敗（Chrome の文） | 同上 |
| fetch の時間切れ（TimeoutError・AbortError） | Node.js と Chrome で文がちがう |
| `fetch failed`（Node.js） | 本当の原因が `cause` に入る。見る所を書く |
| `Functions are not valid as a React child` | 今の React の文を実際に出す |
| `The branch is not fully merged` | 枝を消す前の確かめ方と一緒に書く |
| GitHub Actions の `Process completed with exit code 1` | 本当の原因の行の探し方を見本にする |
| GitHub の、秘密の値の push を止める画面 | 公式の説明で文を確かめる |
| Vercel の `FUNCTION_PAYLOAD_TOO_LARGE`（413） | 大きさの上限を公式で確かめる |
