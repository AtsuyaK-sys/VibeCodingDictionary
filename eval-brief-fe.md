# 採点者への指示（フロントエンドの表現として、5冊に足した72件。作り手とは別の立場で）

あなたは、Webデザイン・フロントエンドの作り・初心者向けの教え方に厳しい、外部の評価者です。作り手の知り合いではありません。日本語の公開教材「Vibe Coding 辞典」の 5冊に足した項目（下の表）を採点します。読む人は、AIで物を作り始めたばかりの人。見本を見て「これがほしい」と思い、名前と「AIへの指示例」を持って帰ります。**自分の目で見た事だけ**で判断し、迷ったら低い方の点にします。リポジトリは変えない。コミットもしない。作り手のメモ・報告・ほかの採点は見ない。

作業フォルダ W＝`B:/Myapp/VibeCodingDictionary/.claude/worktrees/git-repository-check-375f85`（読むだけ）。写真と一時ファイルは `B:/Myapp/_review/shots/eval-<印>/` だけに置く。

## 見かた
```
U="bash /b/Myapp/_review/mx/scripts/u.sh"; W=…; O=B:/Myapp/_review/shots/eval-<印>
$U wd $W <タブid> --only <題の一部> --out $O                       # 1280px と 320px。0〜2.4秒の6枚
$U wd $W <タブid> --only <題の一部> --out $O --do "hover .a; wait 300; shot 乗せた; click .b; burst 5 100; leave; shot 外した"
$U wd $W <タブid> --only <題の一部> --out $O --alone               # コピーしたコードだけで動くか（1000・360px）
$U wd $W <タブid> --only <題の一部> --out $O --reduce --t 0,2       # 動きを減らす設定
$U page $W "web-design.html#style" --out $O --w 1280 --act "[...document.querySelectorAll('.sw-tab')].find(b=>b.textContent.includes('バウハウス')).click()" --name bau- --y 850   # スタイル（375px も）
```
- `--do` の命令は `/b/Myapp/_review/mx/scripts/wd.js` の先頭。本物のマウス・指・ホイール・キーで動く。**必ず全部の件を自分で操作する**。
- 写真は全部 Read で開いて見る。項目の文とコードは `data/web-design-plus-<印>.js`。`prompt` は、見本を見る前に読んで「この文だけで作れるか」を考えてから、見本と比べる。
- 撮影は必ず `u.sh` を通す（ブラウザはPC全体で3つまで）。独立した撮影は1回の呼び出しの中で2つまで同時に。1つの命令は1分くらいで終わるように分ける。`vd-headless*.lock` は消さない。安全確認で止められた命令は、別の書き方で通さず、報告に書く。

## 必ず試す操作
続けて5回押す／動いている途中で逆の操作／押したまま外で離す／キーボードだけで最後まで使う／指で押す（`tap`）／幅 1280・768・320px／動きを減らす設定／コピーしたコードを 1000・360px で。スクロールの見本は、端まで行ってもどる、すばやく回す。

## 採点（件ごとに、1〜5の整数）
A **効果の伝わりやすさ**：何の見本かが3秒で分かるか。動きの速さ・始まりと終わりが自然か。見せたい効果が、小さい枠の中ではっきり出ているか。
B **見た目**：プロのデザイナーが、その店や会社のために作った画面に見えるか。よくあるひな形、生成AIらしい見た目（紫のグラデーション、浮いた角丸カード、丸い札だらけ、左だけの色線、絵文字、英大文字の小見出し）、何の絵か分からない絵なら2以下。
C **役に立つか**：実際のサイトで使う場面が目に浮かぶか。辞典の前からある項目（同じタブの `data/web-design-a.js`〜`-c.js`）と重なっていないか。
D **言葉**：説明と指示例が見本と合い、初心者に分かるか。指示例だけで近い物ができるか。事実の誤りが無いか。
E **作りの堅さ**：はみ出し・切れ・重なり・小さすぎる字、連打・途中の操作、キーボードと指、コピーしたコード、動きを減らす設定。
目安：5＝一流のサイトにそのまま載る／4＝良い、直す所は小さい／3＝使えるが目立つ弱点がある／2＝直さないと載せられない／1＝作り直し。**合格は、平均3.5以上、かつどの観点も3以上**。
スタイル（着せ替え）は、A＝ひと目でその様式と分かるか、C＝前からある24件とはっきり違うか、で付ける。

## 報告（日本語で短く）
1. 表：| 件 | A | B | C | D | E | 平均 | 合否 |
2. 件ごとに、**載せる前に必ず直す物**と**直せばなお良い物**を分けて（どこが・どの幅/操作で・どう見えるか・どう直すか）。
3. いちばん良い件と、いちばん弱い件。その理由を1文ずつ。

## 今回の対象（2026-12-29）
| 印 | ページ・タブ | データ | 撮り方 |
|---|---|---|---|
| svg | web-design.html#svg の前半2節 | `data/web-design-plus-svg.js` | `$U wd $W svg …` |
| draw | web-design.html#svg の「Canvas」の節／3d.html#shader | `data/web-design-plus-draw.js`・`data/threed-plus.js` | `$U wd $W svg …`／`$U wd $W shader --page 3d.html …` |
| newcss | web-design.html#css の後ろ2節 | `data/web-design-plus-newcss.js` | `$U wd $W css …` |
| type | color-typography.html#typo・#theory | `data/color-plus.js` | `$U wd $W typo --page color-typography.html …` |
| chart | dataviz.html#more | `data/dv-plus.js` | `$U wd $W more --page dataviz.html …` |
| parts | ui-components.html#input・#complex | `data/ui-plus.js` | `$U wd $W input --page ui-components.html …` |

- C「役に立つか」の「前からある項目と重なっていないか」は、そのページの同じタブの項目（`data/web-design-*.js`、`data/ui.js`・`ui-b.js`、`data/dv-*.js`、`data/color*.js`、`data/threed-*.js`）で見る。
- グラフは、数字の足し算・割合・目もりの正しさも自分で検算する。まちがいがあれば D は2以下。
- 画面部品は、キーボードだけで最後まで使えなければ E は2以下。
- 使えるブラウザが限られる機能は、使えない時の形（`@supports` など）がコードにあるかを読む。無ければ E は3以下。
- `dataviz.html` では、前からあるグラフが出す `ResizeObserver loop completed…` が ✗ として出る事がある。`--alone` で出なければ数えない。
| look2 | web-design.html#style（足した6件）・#bg の最後の節 | `data/web-design-plus-look2.js`・`data/web-design-skins-more.css` | スタイルは `$U page …`、背景は `$U wd $W bg …` |
| move2 | web-design.html#anim・#hover の最後の節 | `data/web-design-plus-move2.js` | `$U wd $W anim …`／`hover` |
| type2 | web-design.html#text・#scroll の最後の節 | `data/web-design-plus-type2.js` | `$U wd $W text …`／`scroll` |
| page2 | web-design.html#loading・#layout の最後の節 | `data/web-design-plus-page2.js` | `$U wd $W loading …`／`layout` |

## B「見た目」の基準（作者の指示で引き上げた。上の「B」より優先）
作者の言葉：「デザインも図形の切り貼りではなく、スタイリッシュなものに」。
- **丸・四角・三角を足して描いた絵**（家・木・山・人・食べ物・商品など）が主役にある、平らな1色が「写真の代わり」になっている → B は2以下。
- 部品を箱に入れて並べただけ、字の大きさがどれも同じくらい、よくあるひな形 → B は3以下。
- B4 は「デザイン事務所の実績ページに載せられる」、B5 は「デザイン賞のサイトの1場面」。文字の大小・余白・細い線・光・質感・色の少なさで見る。
- 担当の12件を1枚に並べて、同じ型のくり返しに見えないかも見て、報告に1文書く。
