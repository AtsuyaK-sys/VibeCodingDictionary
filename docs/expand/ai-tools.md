# AIツール・モデル辞典：精査・候補・試作（2026年12月29日）

## 精査で見つけた事
全部の製品（62のページ）について、公式ページが今もあるか、名前・持ち主・提供終了が無いかを見た。項目の名前は変えず、説明の中に「今の名前」を書いた。

### 直した（`data/ai.js`・`data/ai-b.js`）
| 項目 | 前の内容 | 直した内容 | 出典 |
|---|---|---|---|
| Sora | 今も使えるように書いていた | 提供終了（Web・アプリは2026年4月26日、API は9月24日）と代わり | https://help.openai.com/en/articles/20001152-what-to-know-about-the-sora-discontinuation |
| Veo | Gemini アプリで利用 | Gemini アプリでは Gemini Omni に置きかわった | https://gemini.google/overview/video-generation/ |
| Gemini / Imagen | Imagen が今もあるように読めた | Imagen は2026年8月17日に終了 | https://firebase.google.com/docs/ai-logic/imagen-models-migration |
| NotebookLM | 前の名前だけ | 2026年7月から Gemini Notebook | https://blog.google/innovation-and-ai/products/gemini-notebook/notebooklm-gemini-notebook/ |
| Windsurf | 前の名前だけ | 2026年6月2日から Devin Desktop | https://docs.devin.ai/desktop/devin-desktop-faq |
| Gemini CLI | 個人も使えるように書いていた | 2026年6月18日から、個人の無料利用と AI Pro / Ultra は Antigravity CLI へ | https://developers.googleblog.com/en/an-important-update-transitioning-gemini-cli-to-antigravity-cli/ |
| Cline / Roo Code | どちらも使えるように書いていた | Roo Code は2026年5月15日に終了。Cline は Replit に加わる | https://github.com/RooCodeInc/Roo-Code ・ https://cline.bot/ |
| ChatGPT（Canvas） | 今も使えるように書いていた | 新しいモデルでは使えない | https://help.openai.com/en/articles/6825453-chatgpt-release-notes |
| GitHub Copilot | 回数制限 | 2026年6月から AI クレジット | https://docs.github.com/en/copilot/get-started/plans |
| Llama | 代表的なオープンモデル | Meta の新しいモデルは Muse という名前 | https://dev.meta.ai/ |
| Grok | xAI | 会社の公式サイトの名前が SpaceX Super Intelligence | https://spacexsi.com/ |
| LM Studio・Ollama | ― | 「Bionic」と、クラウドのモデルがある事を足した | https://lmstudio.ai/ ・ https://docs.ollama.com/cloud |
| Stable Diffusion WebUI（Forge） | ― | 本体の更新が2025年7月から止まっている | https://github.com/lllyasviel/stable-diffusion-webui-forge |
| Claude Code・Kling・Runway | 前のURL | 今のURL（転送先）に直した | 各公式ページ |
| 選び方のチャート・使い分けの表 | 終わった・変わった製品名 | 今の名前に直し、時点を2026年12月に | 上と同じ |

### 直していない（確かめられなかった・決めてほしい）
- Udio：ダウンロードができるかどうかの今の状態を、公式ページで確かめられなかった。前の説明のまま。
- Midjourney・Perplexity・Lovable：公式ページが自動の読みこみを断るため、中身は見ていない（ページはある）。
- ほかの辞典（配色・動画制作）の `data/color.js`・`data/video-a.js`・`data/video-c.js` にも Sora の名前がある。

## 候補の表
| 名前 | 理由 | 状態 |
|---|---|---|
| 料金の形をくらべる（見本） | 思わぬ請求を防ぐ | 試作した |
| 時間ごと・週ごとの上限 | 止まる理由が分からず困る人が多い | 試作した |
| AIクレジット（持ち点） | 2026年に広まった形 | 試作した |
| 自分のAPIキーを持ちこむ | 請求の事故が起きやすい | 試作した |
| モデルの中継サービス | くらべて試す時に使う | 試作した |
| 乗りかえの準備を確かめる（見本） | 終わる道具が多い | 試作した |
| 学習に使われるかの設定を見る | 最初に見るべき設定 | 試作した |
| 無料枠と有料で、データの扱いがちがう | 知らずに送る人が多い | 試作した |
| 一時チャット | 残したくない相談に | 試作した |
| 終わった道具・名前が変わった道具 | 古い記事で困る | 試作した |
| Google Antigravity・Zoo Code | 終わった道具の代わり | 試作した |
| モデルの札を1行ずつ読む（見本） | 新しいモデルを自分で選べる | 試作した |
| 渡したい物は入るか（見本） | 文脈の長さを体でつかむ | 試作した |
| 重みを公開したモデルと、オープンソースのちがい | 仕事で使う前に要る | 試作した |
| 「26B A4B」の読み方 | 名前が読めない人が多い | 試作した |
| モデルの終わりの予定を見る | アプリが急に止まる | 試作した |
| この数字は信じてよい？（見本） | 広告の数字に迷う | 試作した |
| 人の投票で決める順位表・SWE-bench・比較サイト | 評価の表の代表 | 試作した |
| ブラウザの中のAI・ほかのアプリとつながるAI | 許可の出し方が要る | 試作した |
| Gemini Omni | Veo の後継 | 試作した |
| 必要なメモリの計算（見本） | ダウンロード前に分かる | 試作した |
| 「Q4_K_M」の読み方・GGUF | ファイル名で迷う | 試作した |
| 文脈を長くすると、メモリが増える | 「忘れる」原因 | 試作した |
| 手元のつもりで、クラウドを使っていないか | 秘密の資料を守る | 試作した |
| 文字起こしのモデルを選ぶ | 議事録で使う人が多い | 試作した |
| Meta の Muse（重みを公開した版） | Llama の後継。ライセンスの本文を確かめてから | これから |
| 1秒に書ける量（トークン毎秒）を見る見本 | 速さの体感 | これから |
| AI の答えにかかる時間（最初の1文字まで） | 待ち時間の見方 | これから |
| 画面を操作するAI（コンピューターの操作） | 許可の出し方 | これから |
| 音声で会話するAI | 使う人が増えている | これから |
| 会社のプランを選ぶ時の確認表 | 仕事で使う人向け | これから |
| 学生・先生向けの無料プラン | 対象の人が多い | これから |
| 画像・動画の「AIで作った」印（透かし） | 公開する時に要る | これから |
| Mac の統合メモリと、GPUのメモリのちがい | 買う前に迷う | これから |
| 動画AIの料金の数え方（秒・画質） | 減り方が分かりにくい | これから |
| モデルの自動切りかえ（オート） | 答えの質が変わる理由 | これから |
| 年れいの決まり（子どもが使う時） | 学校・家庭で要る | これから |
