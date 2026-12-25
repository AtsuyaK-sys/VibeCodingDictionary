# 編集のしかたとブランチのルール

この辞典は **1ページ（1冊）＝1ブランチ** で編集します。どのページをいつ・なぜ変えたかが追いやすく、気に入らない変更はそのページの分だけ取り消せます。

## ブランチの種類

| ブランチ | 役割 | 例 |
|---|---|---|
| `main` | 公開している完成版。**いつ開いても動く状態**を保つ | — |
| `page/<辞典名>` | 1冊の辞典を直す・増やす | `page/motion`、`page/security` |
| `new/<辞典名>` | 新しい辞典を作る | `new/accessibility` |
| `shared/<内容>` | 全ページ共通の部品（`assets/`・`index.html`）だけを変える | `shared/search-improve` |
| `docs/<内容>` | README などの説明だけを変える | `docs/readme` |

`<辞典名>` は HTML のファイル名から `.html` を取ったものです（`motion-math.html` → `page/motion-math`）。

## 1ページを編集する流れ

```bash
git switch main
git pull                          # 最新の完成版を取ってくる
git switch -c page/motion         # そのページ用のブランチを作る
# … data/motion-*.js などを編集して、ブラウザで確認 …
git add -A
git commit -m "motion: 〇〇の項目を追加"
git push -u origin page/motion
```

GitHub 上で **Pull Request** を作ると、変更の差分をページ単位で確認できます。問題なければ `main` にマージします。

## ページとファイルの対応

各辞典は「HTML 1つ ＋ `data/` の中身」でできています。そのページのブランチでは、基本的に下の表のファイルだけを触ります。

| 辞典（HTML） | 中身のファイル（`data/`） |
|---|---|
| `html-css.html` | `hc-a.js` `hc-b.js` `hc.css` |
| `mobile-ui.html` | `mb-core.js`（計算のしくみ） `mb-a.js` `mb-b.js` `mb.css` |
| `web-design.html` | `web-design-a.js` `-b.js` `-c.js` `web-design-demos.css` `web-design-skins.css` |
| `motion.html` | `motion-a.js` 〜 `motion-e.js` `motion.css` `motion-play.css` |
| `ui-components.html` | `ui.js` `ui.css` `ui-b.js` `ui-b.css` |
| `color-typography.html` | `color.js` `color.css` `color-b.js` `color-b.css` |
| `ux-writing.html` | `ux-a.js` `ux-b.js` `ux.css` |
| `motion-math.html` | `mm-a.js` `mm-b.js` `mm.css` |
| `dataviz.html` | `dv-a.js` `dv-b.js` `dv.css` |
| `video.html` | `video-a.js` `-b.js` `-c.js` `-d.js` `video.css` |
| `sound.html` | `sound.js` `sound-b.js` `sound-b.css` |
| `game-dev.html` | `game.js` `game-b.js` `game-b.css` |
| `image-prompts.html` | `ig-vocab.js` `ig-a.js` `ig-b.js` `ig-c.js` `ig.css` |
| `3d.html` | `threed-a.js` `threed-b.js` `threed.css` |
| `motion-machines.html` | `mx-core.js`（共通の舞台） `mx-facets.js`（しぼり込みの札） `mx.css` `mx-m-*.js` `mx-m-*.css`（1タブ1ファイル。「実務のUI」は `mx-m-use.js` と共通の型 `mx-use-core.js`・`.css`。作り方：`docs/design/motion-cycles.md`） |
| `motion-creatures.html` | `mx-core.js`（共通の舞台） `mx.css` `mx-c-*.js` `mx-c-*.css`（1タブ1ファイル。「実務のUI」は `mx-c-use.js` と共通の型 `mx-use-core.js`・`.css`。作り方：`docs/design/motion-cycles.md`） |
| `motion-signals.html` | `mx-core.js`（共通の舞台） `mx.css` `mx-s-*.js` `mx-s-*.css`（1タブ1ファイル。「実務のUI」は `mx-s-use.js` と共通の型 `mx-use-core.js`・`.css`。作り方：`docs/design/motion-cycles.md`） |
| `motion-3d.html` | `mx-core.js`（共通の舞台） `mx.css` `mx-d-*.js` `mx-d-*.css`（1タブ1ファイル。「実務のUI」は `mx-d-use.js` と共通の型 `mx-use-core.js`・`.css`。作り方：`docs/design/motion-cycles.md`） |
| `motion-design.html` | `mx-core.js`（共通の舞台） `mx.css` `mx-u-*.js` `mx-u-*.css`（1タブ1ファイル。「実務のUI」は `mx-u-use.js` と共通の型 `mx-use-core.js`・`.css`。作り方：`docs/design/motion-cycles.md`） |
| `showcase.html` | `mx-core.js`（共通の舞台） `mx.css` `mx-x-core.js` `mx-x-core.css`（段階と頼み方の型） `mx-x-*.js` `mx-x-*.css`（1タブ1ファイル） |
| `web-basics.html` | `wb-core.js`（判定のしくみ） `wb-a.js` `wb-b.js` `wb.css` |
| `spreadsheet.html` | `ss-core.js`（表計算エンジン） `ss-a.js` `ss-b.js` `ss.css` |
| `data-analysis.html` | `da-a.js` `da-b.js` `da.css` |
| `free-api.html` | `free-api-a.js` `-b.js` `-c.js` `-d.js` `free-api-d.css` |
| `tech-stack.html` | `tech.js` `tech-b.js` `tech-b.css` |
| `ai-tools.html` | `ai.js` `ai-b.js`（見た目は `tech-b.css` を共用） |
| `security.html` | `security-a.js` `-b.js` `-c.js` `security.css` |
| `database.html` | `db-a.js` `-b.js` `-c.js` `db.css` |
| `git-terminal.html` | `git-a.js` `git-b.js` `git.css` |
| `automation.html` | `au-a.js` `au-b.js` `au.css` |
| `python.html` | `pt-core.js`（判定と計算のしくみ） `pt-a.js` `pt-b.js` `pt.css` |
| `hardware.html` | `hw-core.js`（判定と計算のしくみ） `hw-a.js` `hw-b.js` `hw.css` |
| `realtime.html` | `rt-core.js`（判定と計算のしくみ） `rt-a.js` `rt-b.js` `rt.css` |
| `i18n.html` | `ln-core.js`（判定と計算のしくみ） `ln-a.js` `ln-b.js` `ln.css` |
| `extension.html` | `ex-core.js`（判定と計算のしくみ） `ex-a.js` `ex-b.js` `ex.css` |
| `documents.html` | `dc-core.js`（判定と計算のしくみ） `dc-a.js` `dc-b.js` `dc.css` |
| `meetings.html` | `mt-core.js`（判定と計算のしくみ） `mt-a.js` `mt-b.js` `mt.css` |
| `research.html` | `rs-core.js`（判定と計算のしくみ） `rs-a.js` `rs-b.js` `rs.css` |
| `learning.html` | `lg-core.js`（判定と計算のしくみ） `lg-a.js` `lg-b.js` `lg.css` |
| `images.html` | `im-core.js`（判定と計算のしくみ） `im-a.js` `im-b.js` `im.css` |
| `admin.html` | `of-core.js`（判定と計算のしくみ） `of-a.js` `of-b.js` `of.css` |
| `ideas.html` | `id-core.js`（判定と計算のしくみ） `id-a.js` `id-b.js` `id.css` |
| `life.html` | `lf-core.js`（判定と計算のしくみ） `lf-a.js` `lf-b.js` `lf.css` |
| `stories.html` | `sy-core.js`（判定と計算のしくみ） `sy-a.js` `sy-b.js` `sy.css` |
| `ai-map.html` | `mp-core.js`（判定と計算のしくみ） `mp-a.js` `mp-b.js` `mp.css` |
| `payments.html` | `py-a.js` `py-b.js` `py.css` |
| `ai-integration.html` | `llm-a.js` `llm-b.js` `llm.css` |
| `start.html` | `start.js` `start.css` |
| `ai-basics.html` | `ab-a.js` `ab-b.js` `ab.css` |
| `ai-daily.html` | `ad-a.js` `ad-b.js` `ad.css` |
| `ai-workflow.html` | `wf-a.js` `wf-b.js` `wf.css` |
| `ai-agents.html` | `ag-core.js`（判定のしくみ） `ag-a.js` `ag-b.js` `ag.css` |
| `teamwork.html` | `tw-core.js`（計算のしくみ） `tw-a.js` `tw-b.js` `tw.css` |
| `prompts.html` | `prompts.js` `prompts-b.js` `prompts-b.css` |
| `code-reading.html` | `cr-a.js` `cr-b.js` `cr.css` |
| `accessibility.html` | `a11y-a.js` `a11y-b.js` `a11y.css` |
| `licenses.html` | `lc-a.js` `lc-b.js` `lc.css`（設計書：`docs/design/licenses.md`） |
| `errors.html` | `errors.js` `errors-b.js` `errors-b.css` |
| `glossary.html` | `glossary.js` `glossary-b.js` |
| `deploy.html` | `dp-a.js` `dp-b.js` `dp.css` |
| `marketing.html` | `mk-core.js`（判定と計算のしくみ） `mk-a.js` `mk-b.js` `mk.css` |
| `release.html` | `release.js` `release-b.js` `release-b.css` |
| `testing.html` | `ts-a.js` `ts-b.js` `ts.css` |
| `app-distribution.html` | `ap-a.js` `ap-b.js` `ap.css` |
| `resources.html` | `resources.js` `resources-b.js` |

**タブを増やした・名前を変えたとき**は、同じブランチで `index.html` の `TOC`（一覧に出るタブ名）も合わせて直します。

**項目を足した・名前を変えたとき**は、一覧ページの横断検索用データを作り直して、一緒にコミットします（Node.js が必要です）。

```bash
node tools/build-search-index.js   # assets/search-index.js が更新される
```

読者の「お気に入り」（`favorites.html`）は、項目を「辞典のファイル・タブの id・項目の名前」で覚えています。項目の名前を変えると、その項目をお気に入りにしていた人のページでは「見つからない項目」と出ます（タブの id を変えたときや、同じ名前のままほかのタブへ移したときは、新しい場所へ案内します）。名前は、わかりやすくするために必要なときだけ変えます。

**辞典を足したとき・説明（DICTS の desc）を変えたとき**は、各ページの説明文と sitemap.xml も作り直します。

```bash
node tools/update-heads.js   # <head> の説明文・OGP・ファビコン・canonical と noscript、sitemap.xml・robots.txt・manifest.webmanifest
node tools/check.js          # まとめて点検（GitHub でも push のたびに自動で動く）
```

フッターの更新日は `assets/dict.js` の `UPDATED` 1か所で管理しています。内容を更新したら書き換えます。

**辞典の中身を直したとき・辞典どうしのリンクを足したとき・辞典を足したとき**は、各ページの「最終更新」と「関連する辞典」を作り直して、一緒にコミットします。

```bash
node tools/update-meta.js    # assets/dict.js の META（各辞典の最終更新日・関連する辞典）を書き直す
```

- 最終更新日は、その辞典の HTML と、読み込む `data/*.js`（学習コースを含む）を中身として変えた、いちばん新しいコミットの日付です。まだコミットしていない中身の変更があれば今日の日付になります。手で書き換えません。
- 全ページに共通の変更は数えません。HTML の読み込みの行（`<script src>`・`<link>`）や `<meta>`、`tools/update-heads.js` が書く部分だけを変えたコミットと、2冊以上が読み込む `data/*.js`（`data/levels.js` など）の変更です。
- 関連する辞典は、辞典どうしのリンク（張ったリンクと張られたリンク）の多い順に最大6冊です。足りなければ同じ分野、次に同じ区分の辞典で補います。出したい辞典があるときは、本文の中でその辞典へリンクを張ります。

## 見た目の決まり（表紙と紙面）

サイト全体を「65冊が並ぶ本棚」と考えています。1冊に1つの表紙があり、一覧・各ページの一番上・関連する辞典・検索の結果で同じ表紙を使います。

- **表紙**は `assets/covers.js` に1つずつ書きます。色はそこにある15色から3〜5色（多くても8色）。平らな面だけで描き、ぼかし・影・細い線は使いません。その辞典の中身が分かる「物」を1つ、大きく、はしで切れるように置きます。
- **紙面**は、白い紙・墨の文字・表紙の色の3つだけで組みます。枠で囲んだ角丸のカード、虹色やぼかしの背景、英大文字の小見出し、丸い札、飾りの絵文字、左だけ色の付いた囲みは使いません。まとまりは、余白と文字の大きさで分けます。
- 書体は Zen Kaku Gothic New（コードは JetBrains Mono）。本文 15〜16px・行の高さ 1.8、1行は42字くらいまで。
- 見本の上に、道具や文字を重ねません（道具は見本の下の帯に置きます）。
- 文字は背景との差を 4.5:1 以上にします（`node tools/check-contrast.js` が、表紙の色も確かめます）。

## 学習コースを作るとき

1冊のコースは `data/learn/<辞典名>.js`（段階・課題）と、必要なら `data/learn/<辞典名>.css`（その辞典だけの見た目の変化）です。しくみは `assets/learn.js`、共通の見た目の改善（fx）は `assets/learn.css` にあります。

- 4〜6段階。1段階 = 読む所（その辞典のタブ）＋ページの中で答え合わせできる課題＋終えたときの見た目の変化（ちょうど1段階分）。
- 見た目の変化は `fx`（learn.css にある共通の改善の名前）か、コースの CSS の `[data-learn-upto~="段階"]` で書きます。
- 来た人には、はじめから完成（今の公開版のデザイン＝`assets/dict.css` と `assets/covers.js`）を見せます。「直す前」〜「完成の1つ前」は、前の見た目（`assets/before.css`）に、学習の段階の変化を重ねて見せます。「学習に合わせて見た目を育てる」を選んだ人だけ、段階を終えるたびに変わります。
- これに加えて、全辞典に共通の「大きな変化」が段階ごとに1つずつ重なります（`assets/learn.js` の `LAYERS`）。段階1 紙面（背景と方眼）→ 2 扉（題名の組み方と章の印）→ 3 目次（左の縦の目次）→ 4 項目の組版（辞書の項目の組み方）→ 5 仕上げ（今の公開版のデザイン）。章の印の1文字は `MARKS` に書きます。
- 読みやすさ・キーボード操作の直しは段階の報酬にしません（dict.css で最初から全員に入れる）。内容を学習で隠しません。
- 作ったら `node tools/add-learn.js <辞典名>`（ページへの読み込みと DICTS の `learn` を書く）→ `node tools/check.js`。

## コミットメッセージ

件名は「**辞典名：変えた内容**」の形にします。辞典名は、一覧のメニューに出ている短い名前です。全ページに関わる変更は「共通」、README などの説明文書は「文書」とします。統合（マージ）のコミットは、統合した内容の後ろに「（統合）」を付けます。あとから「この辞典の変更だけ」を探しやすくなります。

```
モーション・操作感：スクロール演出に3項目を追加
セキュリティ・認証：架空のAPIキーの見本を分割して記述
共通：一覧ページに更新日を表示
文書：README に使い方を追記
モーション・操作感：スクロール演出に3項目を追加（統合）
```

コミットメッセージに、AI の共同作者の行（`Co-Authored-By: …`）は付けません。AI を使って作ったことは README に書いています。

## 項目を書くときの決まり

- 項目には **日本語の名前・英語の名前・説明・「AIへの指示例」** を付けます。AIへの指示例は日本語で書きます。
- 文章の説明だけより、**触って確かめられる見本**を優先します。
- 料金・法律・サービスの仕様など変わりやすい情報には「いつ時点か」を書きます。項目には `source`（出典）・`checked`（確認日）・`verify`（確認の程度。仮の計算・実機で未確認など）を付けられます。データのファイルの最後で `VD.annotate(TABS, { 項目の名前: { … } })` と書くと、まとめて付けられます。見本がだれかの作品や製品の表現を再現しているときは、由来が確かめられた物だけ `origin`（元になった物）を付けます。
- 料金・モデル名・法律・窓口・規格の版などの事実を新しく書いたら、`VD.annotate` で `source` と `checked` を付け、`node tools/checklist.js` で定期点検リスト（[docs/checklist.md](docs/checklist.md)）を作り直して一緒にコミットします。見直す日を過ぎた物は `node tools/checklist.js --due` で出せます。
- 本物のAPIキー・パスワード・個人情報は絶対に入れません。見本のキーは架空の値にし、**本物と同じ形のまま1つの文字列で書かない**ようにします（GitHub の自動検知で push が止まります）。
- 公開前に、幅の狭い画面（スマホ幅）と広い画面の両方で、はみ出しやエラーがないか確認します。
- 動く見本は、**CSS の transition・animation、`el.animate()`（Web Animations）、`VD.loop`** のどれかで動かします。これなら、見本の下の「速さ」（1倍・0.5倍・0.25倍）と一時停止が効きます。`VD.loop` の中で時間がいるときは、引数の `dt`・`t` か `performance.now()` を使います。自分で回す `requestAnimationFrame` や、間の短い `setInterval` で動かすと、速さを変えられず「速さ 1倍（固定）」と出ます。
- 「動きを減らす」設定の人には、くり返す見本を共通のしくみ（`assets/dict.js`）が止めます。CSS と `VD.loop` のくり返しは1.2秒、自分で回す JavaScript は5秒で止まり、▶ を押すか見本に触ると動きます。1回で終わる動きは止めません。止まった時に見せたい場面があれば、CSS に `--rest:1.3`（動きの何秒目か）と書きます。止まった1枚だけで違いが分かるかも確かめます。
- マウスを乗せた時だけ出る説明は、**押した時にも出る**ようにします（スマホには「乗せる」がありません）。
- このリポジトリは [MIT ライセンス](LICENSE) です。追加・修正した内容も同じライセンスで公開されます。他の人の文章・画像・コードを写して入れないでください（外部のライブラリは同梱せず、CDN から読み込みます）。

## 項目の段階（初心者向け／発展）の決め方

どの項目にも「初心者向け」か「発展」の札が付き、各ページの「すべて／初心者向け／発展」でしぼり込めます。一覧ページの横断検索も同じ選択を使います。段階は1項目ずつ手で書くのではなく、**規則で決めて、合わないところだけ直す**しくみです。規則と辞典ごとの指定は `data/levels.js` にあり、当てはめるのは `assets/dict.js` の `assignLevels` です（ページと横断検索のデータで同じ関数を使います）。

上から順に当てはめ、最初に当てはまったものにします。

| 順 | 決まり | 段階 |
|---|---|---|
| 1 | 項目に直接書いた `level:'basic'`／`level:'adv'` | その段階 |
| 2 | `data/levels.js` の `items`（項目の名前。表の行は1列目の文字） | その段階 |
| 3 | 項目の札（`tags`）に「最重要」「基本」「最頻出」「必須」がある | 初心者向け |
| 4 | `sections`（`'タブのid/節の題名'`）・`tabs`（タブのid）・`all`（辞典全部） | その段階 |
| 5 | 節の題名が「もう少しくわしく」「応用」「発展」「ほかにも」など | 発展 |
| 6 | 節の題名が「基本」「まず」「はじめ」「体験」「触って」「使い方」「注意」「よくある」など | 初心者向け |
| 7 | 辞典の `default` があれば、その段階（語彙の表が多い辞典で使う） | その段階 |
| 8 | 辞典の最初のタブ、各タブ（「第N章」があれば各章）の最初の節 | 初心者向け |
| 9 | どれにも当たらない | 発展 |

- **初心者向け**は「その辞典を初めて開いた人が、まず読んで使えるもの」です。よく出会う言葉・失敗・安全のための注意を入れます。**発展**は、慣れてから必要になる細かい種類・設定・応用です。迷ったら、AIに頼む前に知らないと困るかどうかで決めます。
- **新しい項目を足すとき**は、ふつうは何も書きません。足した節の規則で決まります。合わないときだけ、項目に `level` を書きます（表の行は `data/levels.js` の `items` に1列目の文字で書きます）。
- **新しい辞典を足すとき**は、まず何も書かずに `node tools/check.js --levels` で辞典ごとの件数を見ます。初心者向けが全体の3〜5割くらいから大きく外れるときや、読んでみて合わないときは、`data/levels.js` に辞典の行を足して `tabs`・`sections` で直します。ページの HTML には、`assets/dict.js` のすぐ後に `<script src="data/levels.js"></script>` を書きます。
- **節の題名・項目の名前を変えたとき**は、`data/levels.js` の指定が当たらなくなることがあります。`node tools/check.js` が「当たる項目・節・タブが無い」と知らせるので、指定も一緒に直します。
- 段階を変えたら `node tools/build-search-index.js` で横断検索のデータも作り直します（初心者向けかどうかもデータに入ります）。

## 4つの区分の決め方

上から順に当てはめ、最初に当てはまったものにします。

| 問い | 区分 |
|---|---|
| 言葉（語彙）を調べる辞典ではなく、AIで仕事や暮らしの用事を実際に進める手順そのものをまとめた辞典か（会議・調べもの・学習・事務・暮らし・創作など） | ④ その他 |
| ソフトを作らない人も、それだけで使うテーマか（文章・表計算・統計・画像や動画作り・チーム運営など） | ③ 別冊 |
| AIが作ったものを理解する・安全にする・確かめる・公開するための知識か | ② 支える知識 |
| AIに作ってもらうとき、その場で使う名前・見本・頼み方か | ① 本編 |

区分と分野の一覧は `assets/dict.js` の `PARTS` にあります。一覧・メニュー・各ページの印・はじめてガイドの地図は、ここから自動で作られます。

## 新しい辞典を追加するとき

1. `new/<辞典名>` ブランチを作ります。
2. `<辞典名>.html` と `data/<辞典名>.js` を作ります（既存の小さめの辞典、たとえば `ux-writing.html` を手本にします）。
3. `assets/dict.js` の `DICTS` に1行追加します（一覧とメニューに出ます）。`group`（分野）で4つの区分のどれに入るかが決まります。`when`（こんなとき）と `use`（ここですること）も書き、別冊には `rel`（本編とのつながり）も書きます。
4. `index.html` の `TOC` にタブ名を、動く見本があれば `LIVE` にも追加します。
5. README の一覧にも1行足します。
6. ページに `data/levels.js` を読み込み、項目の段階を確かめます（「項目の段階の決め方」）。
