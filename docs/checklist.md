# 変わりやすい情報の定期点検リスト

> 自動生成（`node tools/checklist.js`）。手で編集しない。作成日：2026年12月22日

料金・無料枠・AIモデルの名前や機能・法律や制度・公的な窓口・規格は、書いたあとに変わります。
この一覧は、辞典の中のそうした所を集めて、**いつ見直すか**を決めたものです。

## 使い方

1. **月に1回**、`node tools/checklist.js --due` を実行して、見直す日を過ぎた物を出します（ファイルは書き換えません）。
2. 出典のページを開いて、辞典の文章と見比べます。変わっていたら、その辞典のブランチ（`page/<辞典名>`）で直します。
3. 変わっていなくても、確かめたら `data/*.js` の最後の `VD.annotate` の `checked` を、確かめた日に書き換えます。出典が無い項目なら、`source`（出典の名前と URL）と `checked` を足します。
4. `node tools/checklist.js` でこの一覧を作り直し、直した辞典と一緒にコミットします。

- 「出典なし・要確認の候補」は、出典も確認日もない項目の中から、料金・モデル名・法律・規格の版などの書き方を機械的に拾った物です。拾いまちがいもあります。本当に変わりやすい事実なら、`VD.annotate` で出典と確認日を付けると、上の表に移ります。
- 確認日の無い候補は、日付の手がかりを近い順に探し直します：項目の説明と見本の注記 → 節の題名と説明 → タブの説明 → ページの説明 → 同じ辞典の中の別の所（いちばん古い日）。見つかればその日から数え、それでも無ければ確認日・次に見直す日とも「—」にします（出典を確かめて `VD.annotate` を付けるまで、見直す日は決まりません）。「〇月時点」のように日が無いときは、その月の1日から数えます。
- `--due --undated` で候補も含めて出せます。`--today 2027-04-01` で「今日」を変えて試せます。

### 見直す間隔の目安

| 種類 | 間隔 | 理由 |
|---|---|---|
| 料金・無料枠 | 3 か月 | 値上げ・無料枠の縮小・プラン名の変更が年に何度もある |
| AIモデル・ツールの機能 | 3 か月 | 新しいモデルが数か月ごとに出て、古いモデル名は止まる。画面や設定の名前もよく変わる |
| 法律・制度・公的な窓口 | 6 か月 | 改正の施行は年に数回（4月・10月が多い）。窓口の番号や受付時間も年度で変わる |
| 規格・仕様 | 12 か月 | 規格の版は年単位で進み、古い版もすぐには使えなくならない |
| その他（サービスの提供状況・画面など） | 6 か月 | サービスの終了・名前の変更・画面の作り直しは半年くらいで起こる |

## まとめ

| 種類 | 出典・確認日あり | ページ・項目の「時点」 | 出典なし・要確認の候補 | 合計 | 見直す日を過ぎた物 |
|---|---:|---:|---:|---:|---:|
| [料金・無料枠](#price) | 24 | 4 | 37 | 65 | 0 |
| [AIモデル・ツールの機能](#ai) | 29 | 3 | 0 | 32 | 0 |
| [法律・制度・公的な窓口](#law) | 9 | 4 | 62 | 75 | 0 |
| [規格・仕様](#std) | 35 | 3 | 27 | 65 | 0 |
| [その他（サービスの提供状況・画面など）](#other) | 133 | 27 | 0 | 160 | 0 |
| 合計 | 230 | 41 | 126 | 397 | 0 |

<a id="price"></a>

## 料金・無料枠（3 か月ごと）

| 辞典 | タブ | 項目 | 出典 | 確認日 | 次に見直す日 |
|---|---|---|---|---|---|
| 自動化・Bot | [AI × 自動化](https://atsuyak-sys.github.io/VibeCodingDictionary/automation.html#ai) | AI自動化の費用の見積もり | なし | 2026年10月時点 | 2027年1月1日 |
| 無料API | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/free-api.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年10月時点 | 2027年1月1日 |
| 公開のしかた | [公開の全体像](https://atsuyak-sys.github.io/VibeCodingDictionary/deploy.html#basics) | （タブの説明） | なし | 2026年11月時点 | 2027年2月1日 |
| AI組み込み（LLM） | [速さ・コスト・キャッシュ](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#cost) | （タブの説明） | なし | 2026年12月時点 | 2027年3月1日 |
| AIエージェント活用 | [ブラウザ・パソコンの操作](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#browser) | Claude in Chrome | [Claude Code ドキュメント（Chrome）](https://code.claude.com/docs/en/chrome) | 2026年12月14日 | 2027年3月14日 |
| AIツール | [コーディングAI](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-tools.html#coding) | GitHub Copilot | [GitHub Copilot のプラン（GitHub Docs）](https://docs.github.com/en/copilot/get-started/plans) | 2026年12月21日 | 2027年3月21日 |
| AIツール | [対話AI・LLM](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-tools.html#llm) | Gemini<br><sub>確かめたのは、API に無料枠があることです。</sub> | [Gemini API の料金（Google AI Studio）](https://aistudio.google.com/docs/pricing) | 2026年12月21日 | 2027年3月21日 |
| 自動化・Bot | [ノーコード自動化](https://atsuyak-sys.github.io/VibeCodingDictionary/automation.html#nocode) | ノーコード自動化ツールの比較<br><sub>確かめたのは「料金の数え方」の列です（Power Automate は確かめていません）。n8n を自分のサーバーで無料で動かせることは、料金ページには書かれていませんでした。</sub> | [Zapier の料金](https://zapier.com/pricing)<br>[Make の料金](https://www.make.com/en/pricing)<br>[n8n の料金](https://n8n.io/pricing/)<br>[IFTTT のプラン](https://ifttt.ai/plans)<br>[Pipedream の料金](https://pipedream.com/pricing) | 2026年12月21日 | 2027年3月21日 |
| AI組み込み（LLM） | [LLMの基本](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#basics) | Claude のモデルの選び方 | [Claude のモデル一覧（公式ドキュメント）](https://platform.claude.com/docs/en/models/overview)<br>[Claude 料金（公式ドキュメント）](https://platform.claude.com/docs/en/about-claude/pricing) | 2026年12月21日 | 2027年3月21日 |
| AI組み込み（LLM） | [LLMの基本](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#basics) | トークン | [Claude 料金（公式ドキュメント）](https://platform.claude.com/docs/en/about-claude/pricing) | 2026年12月21日 | 2027年3月21日 |
| AI組み込み（LLM） | [APIの呼び方](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#api) | バッチ処理 | [バッチ処理（公式ドキュメント）](https://platform.claude.com/docs/en/build-with-claude/batch-processing)<br>[Claude 料金（公式ドキュメント）](https://platform.claude.com/docs/en/about-claude/pricing) | 2026年12月21日 | 2027年3月21日 |
| AI組み込み（LLM） | [速さ・コスト・キャッシュ](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#cost) | 料金計算機<br><sub>キャッシュの書き込み料金は省いた目安です。</sub> | [Claude 料金（公式ドキュメント）](https://platform.claude.com/docs/en/about-claude/pricing) | 2026年12月21日 | 2027年3月21日 |
| AI組み込み（LLM） | [速さ・コスト・キャッシュ](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#cost) | プロンプトキャッシュの仕組み | [プロンプトキャッシュ（公式ドキュメント）](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)<br>[Claude 料金（公式ドキュメント）](https://platform.claude.com/docs/en/about-claude/pricing) | 2026年12月21日 | 2027年3月21日 |
| AI組み込み（LLM） | [速さ・コスト・キャッシュ](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#cost) | 出力を短く | [Claude 料金（公式ドキュメント）](https://platform.claude.com/docs/en/about-claude/pricing) | 2026年12月21日 | 2027年3月21日 |
| AI組み込み（LLM） | [速さ・コスト・キャッシュ](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#cost) | プロンプトキャッシュ | [プロンプトキャッシュ（公式ドキュメント）](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)<br>[Claude 料金（公式ドキュメント）](https://platform.claude.com/docs/en/about-claude/pricing) | 2026年12月21日 | 2027年3月21日 |
| AI組み込み（LLM） | [速さ・コスト・キャッシュ](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#cost) | 速度優先のモード | [Claude 料金（公式ドキュメント）](https://platform.claude.com/docs/en/about-claude/pricing) | 2026年12月21日 | 2027年3月21日 |
| 無料API | [AI・LLM](https://atsuyak-sys.github.io/VibeCodingDictionary/free-api.html#ai) | Google Gemini API | [Gemini API の料金（Google AI Studio）](https://aistudio.google.com/docs/pricing)<br>[Gemini API の提供終了の予定](https://aistudio.google.com/docs/deprecations) | 2026年12月21日 | 2027年3月21日 |
| 無料API | [AI・LLM](https://atsuyak-sys.github.io/VibeCodingDictionary/free-api.html#ai) | Anthropic Claude API | [Claude 料金（公式ドキュメント）](https://platform.claude.com/docs/en/about-claude/pricing) | 2026年12月21日 | 2027年3月21日 |
| 無料API | [地図・位置・住所](https://atsuyak-sys.github.io/VibeCodingDictionary/free-api.html#map) | Google Maps Platform | [Google Maps Platform の料金と請求](https://developers.google.com/maps/billing-and-pricing/overview) | 2026年12月21日 | 2027年3月21日 |
| 無料API | [お金・経済](https://atsuyak-sys.github.io/VibeCodingDictionary/free-api.html#money) | J-Quants API | [J-Quants API ヘルプ（プラン）](https://jpx-jquants.com/ja/help/plan) | 2026年12月21日 | 2027年3月21日 |
| 無料API | [音声・画像AI](https://atsuyak-sys.github.io/VibeCodingDictionary/free-api.html#voice) | ElevenLabs<br><sub>無料プランに商用ライセンスが無く、いちばん安い有料プラン（Starter）から付くことを確かめました。「クレジット表記」の条件は確かめていません。</sub> | [ElevenLabs の料金](https://elevenlabs.io/pricing) | 2026年12月21日 | 2027年3月21日 |
| 無料API | [音声・画像AI](https://atsuyak-sys.github.io/VibeCodingDictionary/free-api.html#voice) | Google Cloud Text-to-Speech / Azure AI Speech | [Google Cloud Text-to-Speech の料金](https://cloud.google.com/text-to-speech/pricing)<br>[Azure AI Speech の料金](https://azure.microsoft.com/en-us/pricing/details/speech/) | 2026年12月21日 | 2027年3月21日 |
| 技術スタック | [ホスティング](https://atsuyak-sys.github.io/VibeCodingDictionary/tech-stack.html#host) | Cloudflare Pages / Workers<br><sub>確かめたのは無料枠（Workers は1日10万リクエストまで、静的なファイルは無制限）です。商用利用の条件は確かめていません。</sub> | [Cloudflare Workers の料金](https://developers.cloudflare.com/workers/platform/pricing/)<br>[Cloudflare Pages Functions の料金](https://developers.cloudflare.com/pages/functions/pricing/) | 2026年12月21日 | 2027年3月21日 |
| 無料素材 | [便利ツール](https://atsuyak-sys.github.io/VibeCodingDictionary/resources.html#tool) | Figma | [Figma の料金](https://www.figma.com/pricing/) | 2026年12月21日 | 2027年3月21日 |
| テスト・品質 | [CIと自動化](https://atsuyak-sys.github.io/VibeCodingDictionary/testing.html#ci) | GitHub Actions | [GitHub Actions の料金（GitHub Docs）](https://docs.github.com/en/billing/concepts/product-billing/github-actions) | 2026年12月21日 | 2027年3月21日 |
| 公開のしかた | [置き場所を選ぶ](https://atsuyak-sys.github.io/VibeCodingDictionary/deploy.html#choose) | 商用利用の条件 | [Vercel の利用規約（Hobby プラン）](https://vercel.com/legal/terms) | 2026年12月21日 | 2027年3月21日 |
| アプリ・配布形態 | [ストア公開](https://atsuyak-sys.github.io/VibeCodingDictionary/app-distribution.html#store) | App Store に出すまで<br><sub>確かめたのは Google Play の登録料（1回25ドル）と、個人のアカウントにテストの条件があることです。テストの人数・期間は確かめていません。</sub> | [Google Play Console への登録（ヘルプ）](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) | 2026年12月21日 | 2027年3月21日 |
| 機械の動き | [UIに生かす](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#ui) | 計器の針で追う焙煎の進み<br><sub>温度の計算は、見本のための簡単なモデルです。実際の焙煎の目安には使わないでください。</sub> | [VU meter（Wikipedia）：300ミリ秒で99％・行き過ぎ1〜1.5％](https://en.wikipedia.org/wiki/VU_meter)<br>[How Coffee Is Roasted（Seattle Coffee Gear）：1ハゼは華氏385〜400度ごろ](https://www.seattlecoffeegear.com/blogs/learning-center/how-coffee-is-roasted) | 2026年12月23日 | 2027年3月23日 |

<details>
<summary>出典なし・要確認の候補（37 件）</summary>

| 辞典 | タブ | 項目 | 手がかり | 確認日 | 次に見直す日 |
|---|---|---|---|---|---|
| 自動化・Bot | [ノーコード自動化](https://atsuyak-sys.github.io/VibeCodingDictionary/automation.html#nocode) | 実行回数（タスク数）の計算 | 「料金がかかるのが普通です。「1」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年1月1日 |
| 自動化・Bot | [定期実行（cron）](https://atsuyak-sys.github.io/VibeCodingDictionary/automation.html#schedule) | GitHub Actions（schedule） | 「無料枠」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年1月1日 |
| 無料API | [APIの基本](https://atsuyak-sys.github.io/VibeCodingDictionary/free-api.html#basics) | 無料枠の落とし穴 | 「無料枠」 | なし（ページの説明に 2026年10月時点） | 2027年1月1日 |
| 無料API | [AI・LLM](https://atsuyak-sys.github.io/VibeCodingDictionary/free-api.html#ai) | （タブの説明） | 「無料枠」 | なし（ページの説明に 2026年10月時点） | 2027年1月1日 |
| 無料API | [知識・言語・本](https://atsuyak-sys.github.io/VibeCodingDictionary/free-api.html#knowledge) | DeepL API Free | 「無料プラン」 | なし（ページの説明に 2026年10月時点） | 2027年1月1日 |
| 無料API | [DB・認証・ストレージ](https://atsuyak-sys.github.io/VibeCodingDictionary/free-api.html#baas) | （タブの説明） | 「無料枠」 | なし（ページの説明に 2026年10月時点） | 2027年1月1日 |
| 決済・収益化 | [収益モデル](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#models) | 無料から有料へ（フリーミアム） | 「有料プラン」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年1月1日 |
| AIツール | [選び方](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-tools.html#choose) | 料金のかかり方 | 「無料枠」 | なし（タブの説明に 2026年11月時点） | 2027年2月1日 |
| AIツール | [対話AI・LLM](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-tools.html#llm) | データの扱い | 「無料プラン」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年2月1日 |
| AIツール | [AIを組み込む](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-tools.html#build) | （タブの説明） | 「無料枠」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年2月1日 |
| 技術スタック | [おすすめ構成](https://atsuyak-sys.github.io/VibeCodingDictionary/tech-stack.html#combo) | （料金の目安（2026年11月時点の一般的な形）の説明） | 「無料枠」 | なし（節の説明に 2026年11月時点） | 2027年2月1日 |
| 技術スタック | [おすすめ構成](https://atsuyak-sys.github.io/VibeCodingDictionary/tech-stack.html#combo) | 静的サイトのホスティング | 「無料枠」 | なし（節の説明に 2026年11月時点） | 2027年2月1日 |
| 技術スタック | [おすすめ構成](https://atsuyak-sys.github.io/VibeCodingDictionary/tech-stack.html#combo) | データベース・ログイン（BaaS） | 「無料枠」 | なし（節の説明に 2026年11月時点） | 2027年2月1日 |
| 技術スタック | [おすすめ構成](https://atsuyak-sys.github.io/VibeCodingDictionary/tech-stack.html#combo) | AI の API | 「無料枠」 | なし（節の説明に 2026年11月時点） | 2027年2月1日 |
| 技術スタック | [おすすめ構成](https://atsuyak-sys.github.io/VibeCodingDictionary/tech-stack.html#combo) | 地図・メール送信・画像の保存 | 「無料枠」 | なし（節の説明に 2026年11月時点） | 2027年2月1日 |
| 技術スタック | [ホスティング](https://atsuyak-sys.github.io/VibeCodingDictionary/tech-stack.html#host) | （タブの説明） | 「無料枠」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年2月1日 |
| 技術スタック | [ホスティング](https://atsuyak-sys.github.io/VibeCodingDictionary/tech-stack.html#host) | Render / Railway / Fly.io | 「無料枠」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年2月1日 |
| 公開のしかた | [置き場所を選ぶ](https://atsuyak-sys.github.io/VibeCodingDictionary/deploy.html#choose) | 状況からホスティングを選ぶ | 「無料プラン」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年2月1日 |
| 公開のしかた | [置き場所を選ぶ](https://atsuyak-sys.github.io/VibeCodingDictionary/deploy.html#choose) | 止まる条件 | 「無料枠」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年2月1日 |
| 公開のしかた | [Vercel・Netlify・Cloudflare](https://atsuyak-sys.github.io/VibeCodingDictionary/deploy.html#platforms) | 無料プランの商用利用 | 「無料プラン」 | なし（節の説明に 2026年11月時点） | 2027年2月1日 |
| 公開のしかた | [サーバーが必要なもの](https://atsuyak-sys.github.io/VibeCodingDictionary/deploy.html#server) | Node.js や Python の API サーバー | 「無料枠」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年2月1日 |
| 著作権・ライセンス | [AIと著作権](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#ai) | AIサービスの利用規約 | 「無料プラン」 | なし（タブの説明に 2026年11月時点） | 2027年2月1日 |
| AI組み込み（LLM） | [速さ・コスト・キャッシュ](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#cost) | 利用者ごとの上限 | 「有料プラン」 | なし（タブの説明に 2026年12月時点） | 2027年3月1日 |
| AI組み込み（LLM） | [AI機能のUX](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#ux) | 回数や費用の見える化 | 「無料枠」 | なし（辞典の中の別の所に 2026年12月時点） | 2027年3月1日 |
| ブラウザ拡張 | [AI を使う拡張](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#ai-ext) | 料金の上限 | 「料金がかかります。中継のサーバーで、1」 | なし（ページの説明に 2026年12月時点） | 2027年3月1日 |
| 調べもの | [比べて決める](https://atsuyak-sys.github.io/VibeCodingDictionary/research.html#compare) | 事実と意見を分ける | 「1,000 円」 | なし（ページの説明に 2026年12月時点） | 2027年3月1日 |
| 開発用語 | [バックエンド・データ](https://atsuyak-sys.github.io/VibeCodingDictionary/glossary.html#back) | サーバーレス | 「無料枠」 | — | — |
| エラー対処 | [HTTPステータス](https://atsuyak-sys.github.io/VibeCodingDictionary/errors.html#http) | 429 | 「無料枠」 | — | — |
| エラー対処 | [公開・サービス連携](https://atsuyak-sys.github.io/VibeCodingDictionary/errors.html#deploy) | データベースに接続できない | 「無料プラン」 | — | — |
| エラー対処 | [公開・サービス連携](https://atsuyak-sys.github.io/VibeCodingDictionary/errors.html#deploy) | 429 rate_limit_exceeded / RESOURCE_EXHAUSTED / quota exceeded | 「無料枠」 | — | — |
| 3D・WebGL・シェーダー | [モデルと制作](https://atsuyak-sys.github.io/VibeCodingDictionary/3d.html#models) | Spline | 「無料プラン」 | — | — |
| 3D・WebGL・シェーダー | [モデルと制作](https://atsuyak-sys.github.io/VibeCodingDictionary/3d.html#models) | Meshy / Tripo など | 「無料枠」 | — | — |
| データベース・設計 | [サービス・道具](https://atsuyak-sys.github.io/VibeCodingDictionary/database.html#services) | （タブの説明） | 「無料枠」 | — | — |
| データベース・設計 | [AIへの頼み方・エラー](https://atsuyak-sys.github.io/VibeCodingDictionary/database.html#ai) | P1001 Can't reach database server | 「無料プラン」 | — | — |
| セキュリティ・認証 | [認証（ログイン）](https://atsuyak-sys.github.io/VibeCodingDictionary/security.html#auth) | （認証サービスの説明） | 「無料枠」 | — | — |
| アプリ・配布形態 | [ストア公開](https://atsuyak-sys.github.io/VibeCodingDictionary/app-distribution.html#store) | 開発者登録 | 「99ドル」 | — | — |
| 動画制作 | [音・音響](https://atsuyak-sys.github.io/VibeCodingDictionary/video.html#audio) | AI生成音楽の扱い | 「有料プラン」 | — | — |

</details>

<a id="ai"></a>

## AIモデル・ツールの機能（3 か月ごと）

| 辞典 | タブ | 項目 | 出典 | 確認日 | 次に見直す日 |
|---|---|---|---|---|---|
| AIツール | [選び方](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-tools.html#choose) | （タブの説明） | なし | 2026年11月時点 | 2027年2月1日 |
| AIエージェント活用 | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年3月1日 |
| AIエージェント活用 | [しくみと基本操作](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#loop) | （タブの説明） | なし | 2026年12月時点 | 2027年3月1日 |
| AIエージェント活用 | [しくみと基本操作](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#loop) | エージェントループ | [Claude Code ドキュメント（概要）](https://code.claude.com/docs/en/overview) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [しくみと基本操作](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#loop) | 止める・巻き戻す | [Claude Code ドキュメント（Checkpointing）](https://code.claude.com/docs/en/checkpointing) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [覚えさせる（CLAUDE.md）](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#memory) | どの CLAUDE.md が読まれる？<br><sub>読み込みの判定は、ドキュメントの説明を見本用に小さくした物です。</sub> | [Claude Code ドキュメント（Memory）](https://code.claude.com/docs/en/memory) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [覚えさせる（CLAUDE.md）](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#memory) | 別のファイルを取り込む | [Claude Code ドキュメント（Memory）](https://code.claude.com/docs/en/memory) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [覚えさせる（CLAUDE.md）](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#memory) | 自動メモリ | [Claude Code ドキュメント（Memory）](https://code.claude.com/docs/en/memory) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [権限と安全](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#perm) | 許可ルールの判定機<br><sub>判定は見本用に小さくした物です。実際の判定はもっと細かい決まりがあります。</sub> | [Claude Code ドキュメント（Permissions）](https://code.claude.com/docs/en/permissions)<br>[Claude Code ドキュメント（Settings）](https://code.claude.com/docs/en/settings) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [MCP・外の道具とつなぐ](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#mcp) | MCP のしくみ | [Claude Code ドキュメント（MCP）](https://code.claude.com/docs/en/mcp) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [MCP・外の道具とつなぐ](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#mcp) | 追加のコマンドを組み立てる | [Claude Code ドキュメント（MCP）](https://code.claude.com/docs/en/mcp) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [スキル・プラグイン](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#skills) | SKILL.md をつくる | [Claude Code ドキュメント（Skills）](https://code.claude.com/docs/en/skills) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [スキル・プラグイン](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#skills) | どのスキルが選ばれる？<br><sub>選ばれ方は、言葉が合うかで近似した模型です。</sub> | [Claude Code ドキュメント（Skills）](https://code.claude.com/docs/en/skills) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [スキル・プラグイン](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#skills) | プラグインで配る・入れる | [Claude Code ドキュメント（Plugins）](https://code.claude.com/docs/en/plugins) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [フック](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#hooks) | フックが動く場面<br><sub>イベントは主な物だけを選んでいます。全部の一覧はドキュメントにあります。</sub> | [Claude Code ドキュメント（Hooks）](https://code.claude.com/docs/en/hooks) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [フック](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#hooks) | 危ないコマンドを止める | [Claude Code ドキュメント（Hooks）](https://code.claude.com/docs/en/hooks) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [フック](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#hooks) | フックの設定をつくる | [Claude Code ドキュメント（Hooks）](https://code.claude.com/docs/en/hooks) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [サブエージェント・並行作業](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#subagents) | サブエージェントを定義する | [Claude Code ドキュメント（Subagents）](https://code.claude.com/docs/en/sub-agents) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [サブエージェント・並行作業](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#subagents) | 並行作業とワークツリー | [Claude Code ドキュメント（Common workflows）](https://code.claude.com/docs/en/common-workflows) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [自動で動かす](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#auto) | claude -p を組み立てる<br><sub>結果の見本は形だけを示した物です。</sub> | [Claude Code ドキュメント（Run programmatically）](https://code.claude.com/docs/en/headless) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [自動で動かす](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#auto) | GitHub で @claude に頼む | [Claude Code ドキュメント（GitHub Actions）](https://code.claude.com/docs/en/github-actions) | 2026年12月14日 | 2027年3月14日 |
| AIエージェント活用 | [自動で動かす](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#auto) | 自分のアプリに入れる（Agent SDK）<br><sub>コードの書き方は SDK の版で変わることがあります。</sub> | [Claude Agent SDK ドキュメント](https://code.claude.com/docs/en/agent-sdk/overview) | 2026年12月14日 | 2027年3月14日 |
| 会議・音声 | [文字起こし](https://atsuyak-sys.github.io/VibeCodingDictionary/meetings.html#transcribe) | Whisper | [openai/whisper（GitHub）](https://github.com/openai/whisper) | 2026年12月15日 | 2027年3月15日 |
| 会議・音声 | [読み上げ](https://atsuyak-sys.github.io/VibeCodingDictionary/meetings.html#voice) | 人の声をまねる | [ElevenLabs Prohibited Use Policy](https://elevenlabs.io/use-policy) | 2026年12月15日 | 2027年3月15日 |
| 調べもの | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/research.html#start) | ディープリサーチ | [OpenAI：Deep research FAQ](https://help.openai.com/en/articles/10500283-deep-research-faq)<br>[Claude ヘルプ：Research を使う](https://support.claude.com/en/articles/11088861-using-research-on-claude)<br>[Gemini Deep Research](https://gemini.google/overview/deep-research/) | 2026年12月15日 | 2027年3月15日 |
| 学習・語学 | [教えてもらう](https://atsuyak-sys.github.io/VibeCodingDictionary/learning.html#tutor) | 学習用のモード | [OpenAI：Introducing study mode](https://openai.com/index/chatgpt-study-mode/)<br>[Google：Guided Learning in Gemini](https://blog.google/products/gemini/new-gemini-tools-students-august-2025/) | 2026年12月15日 | 2027年3月15日 |
| 画像の読み取り | [作る](https://atsuyak-sys.github.io/VibeCodingDictionary/images.html#create) | AI で作ったことの表示 | [C2PA](https://c2pa.org/)<br>[Google DeepMind：SynthID](https://deepmind.google/technologies/synthid/) | 2026年12月15日 | 2027年3月15日 |
| 事務・段取り | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/admin.html#start) | メールの下書き | [Google：Gmail で Gemini を使ってメールを下書きする](https://support.google.com/mail/answer/13955415)<br>[Microsoft：Outlook で Copilot を使ってメールを下書きする](https://support.microsoft.com/en-us/office/draft-an-email-message-with-copilot-in-outlook-3eb1d053-89b8-491c-8a6e-746015238d9b) | 2026年12月15日 | 2027年3月15日 |
| AI組み込み（LLM） | [LLMの基本](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#basics) | 1回のリクエストの中身<br><sub>料金の目安は Opus 5.5 の入力・出力の単価と、1ドル150円で計算した物です。</sub> | [Claude のモデル一覧（公式ドキュメント）](https://platform.claude.com/docs/en/models/overview) | 2026年12月21日 | 2027年3月21日 |
| AI組み込み（LLM） | [LLMの基本](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#basics) | コンテキストウィンドウ | [Claude のモデル一覧（公式ドキュメント）](https://platform.claude.com/docs/en/models/overview) | 2026年12月21日 | 2027年3月21日 |
| AI組み込み（LLM） | [速さ・コスト・キャッシュ](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#cost) | バッチで半額 | [バッチ処理（公式ドキュメント）](https://platform.claude.com/docs/en/build-with-claude/batch-processing) | 2026年12月21日 | 2027年3月21日 |
| AI組み込み（LLM） | [AI機能のUX](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-integration.html#ux) | AIを使えるAPI・サービス<br><sub>確かめたのは Anthropic（Claude）の行だけです。ほかの会社の行は、使う前に各社の公式ページで確かめてください。</sub> | [Claude のモデル一覧（公式ドキュメント）](https://platform.claude.com/docs/en/models/overview) | 2026年12月21日 | 2027年3月21日 |

<a id="law"></a>

## 法律・制度・公的な窓口（6 か月ごと）

| 辞典 | タブ | 項目 | 出典 | 確認日 | 次に見直す日 |
|---|---|---|---|---|---|
| 著作権・ライセンス | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年11月時点 | 2027年5月1日 |
| 著作権・ライセンス | [著作権の基本](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#basics) | （タブの説明） | なし | 2026年11月時点 | 2027年5月1日 |
| 著作権・ライセンス | [AIと著作権](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#ai) | （タブの説明） | なし | 2026年11月時点 | 2027年5月1日 |
| 暮らしの用事 | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/life.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| ハードウェア・IoT | [電源と安全](https://atsuyak-sys.github.io/VibeCodingDictionary/hardware.html#power) | 技適のない機器の実験の特例<br><sub>総務省の案内のページは自動では開けず、資料と報道で確かめました。制度の見直しが議論されているので、使う前に最新の案内を確かめてください。</sub> | [総務省の資料（特例制度）](https://www.soumu.go.jp/main_content/000649124.pdf) | 2026年12月15日 | 2027年6月15日 |
| 多言語対応 | [翻訳の進め方](https://atsuyak-sys.github.io/VibeCodingDictionary/i18n.html#translate) | AI の訳だけでよい？ | [Google 検索のスパムに関するポリシー（大量生成コンテンツの不正使用）](https://developers.google.com/search/docs/essentials/spam-policies) | 2026年12月15日 | 2027年6月15日 |
| 集客・SEO・解析 | [メール・SNS・口コミ](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#mail) | 宣伝メールの法律の点検<br><sub>表示の義務の細かい条件は、法律の本文と総務省の説明で確かめてください。</sub> | [迷惑メール相談センター（特定電子メール法）](https://www.dekyo.or.jp/soudan/contents/taisaku/1-2.html) | 2026年12月15日 | 2027年6月15日 |
| 学習・語学 | [AI に頼む](https://atsuyak-sys.github.io/VibeCodingDictionary/learning.html#ai) | 学校の決まり | [文部科学省：初等中等教育段階における生成AIの利活用に関するガイドライン（Ver.2.0）](https://www.mext.go.jp/a_menu/other/mext_02412.html) | 2026年12月15日 | 2027年6月15日 |
| 画像の読み取り | [作る](https://atsuyak-sys.github.io/VibeCodingDictionary/images.html#create) | 権利と使える範囲 | [文化庁：AIと著作権について](https://www.bunka.go.jp/seisaku/chosakuken/aiandcopyright.html) | 2026年12月15日 | 2027年6月15日 |
| 暮らしの用事 | [料理](https://atsuyak-sys.github.io/VibeCodingDictionary/life.html#cook) | アレルギーを最初に伝える | [消費者庁：食物アレルギー表示に関する情報](https://www.caa.go.jp/policies/policy/food_labeling/food_sanitation/allergy/) | 2026年12月15日 | 2027年6月15日 |
| 暮らしの用事 | [相談先と頼み方](https://atsuyak-sys.github.io/VibeCodingDictionary/life.html#ai) | 相談の電話番号 | [消費者庁：消費者ホットライン](https://www.caa.go.jp/policies/policy/local_cooperation/local_consumer_administration/hotline/)<br>[総務省消防庁：救急安心センター事業（#7119）](https://www.fdma.go.jp/mission/enrichment/appropriate/appropriate007.html)<br>[厚生労働省：子ども医療電話相談事業（#8000）](https://www.mhlw.go.jp/topics/2006/10/tp1010-3.html) | 2026年12月15日 | 2027年6月15日 |
| 創作・物語 | [権利と頼み方](https://atsuyak-sys.github.io/VibeCodingDictionary/stories.html#ai) | AI と著作権の考え方 | [文化庁：AIと著作権について](https://www.bunka.go.jp/seisaku/chosakuken/aiandcopyright.html) | 2026年12月15日 | 2027年6月15日 |
| 機械の動き | [乗り物](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#vehicle) | 急ブレーキのバスと、つり革<br><sub>制動のときに立っている人が前へ振られる、という事例を参考にしました。加速度と揺れの値は見本用に決めた物です。</sub> | [関東運輸局：乗合バスの車内事故の事例（PDF）](https://wwwtb.mlit.go.jp/kanto/content/000290485.pdf) | 2026年12月23日 | 2027年6月23日 |

<details>
<summary>出典なし・要確認の候補（62 件）</summary>

| 辞典 | タブ | 項目 | 手がかり | 確認日 | 次に見直す日 |
|---|---|---|---|---|---|
| 自動化・Bot | [データ収集・RPA](https://atsuyak-sys.github.io/VibeCodingDictionary/automation.html#scraping) | 個人情報 | 「個人情報保護法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 無料API | [日本の公共データ](https://atsuyak-sys.github.io/VibeCodingDictionary/free-api.html#japan) | gBizINFO API | 「補助金」 | なし（ページの説明に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [価格の決め方](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#pricing) | 無料トライアルの設計 | 「特商法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [価格の決め方](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#pricing) | 消費税・軽減税率 | 「軽減税率」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [価格の決め方](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#pricing) | インボイス制度 | 「インボイス制度」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [価格の決め方](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#pricing) | 返金ポリシー | 「特商法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [サブスクの管理](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#subscription) | 解約の導線 | 「特定商取引法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [サブスクの管理](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#subscription) | 請求書・領収書 | 「適格請求書」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | （タブの説明） | 「特定商取引法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 特定商取引法に基づく表記を作る | 「特定商取引法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 申込みの最終確認画面 | 「特定商取引法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | その表示、大丈夫？（景品表示法） | 「景品表示法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | ポイント・前払い残高のルール | 「資金決済法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | インボイス（適格請求書）の項目 | 「適格請求書」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 特定商取引法 | 「特定商取引法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 景品表示法 | 「景品表示法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 資金決済法 | 「資金決済法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 割賦販売法 | 「割賦販売法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 消費税法（インボイス制度） | 「インボイス制度」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 個人情報保護法 | 「個人情報保護法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 特定商取引法（特商法） | 「特定商取引法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 景品表示法（景表法） | 「景品表示法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 前払式支払手段 | 「資金決済法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 適格請求書（インボイス） | 「適格請求書」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 電子帳簿保存法 | 「電子帳簿保存法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [日本の法律とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#law) | 消費者契約法 | 「消費者契約法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [支払い方法](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#methods) | 加盟店審査 | 「特商法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| 決済・収益化 | [広告・その他](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#ads) | Cookie の同意 | 「電気通信事業法」 | なし（辞典の中の別の所に 2026年10月時点） | 2027年4月1日 |
| アクセシビリティ | [基本と体験](https://atsuyak-sys.github.io/VibeCodingDictionary/accessibility.html#basics) | 合理的配慮 | 「障害者差別解消法」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年5月1日 |
| アクセシビリティ | [確認とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/accessibility.html#check) | 日本 | 「障害者差別解消法」 | なし（節の説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [著作権の基本](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#basics) | これは著作物？ | 「第2条」 | なし（タブの説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [著作権の基本](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#basics) | 著作物 | 「第10条」 | なし（タブの説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [著作権の基本](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#basics) | 著作者人格権 | 「第59条」 | なし（タブの説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [著作権の基本](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#basics) | 職務著作 | 「第15条」 | なし（タブの説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [他人の作品を使う](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#use) | 引用の条件チェッカー | 「著作権法」 | なし（ページの説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [素材・フォント・音楽](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#assets) | 建物・商品の写り込み（プロパティリリース） | 「第46条」 | なし（ページの説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [AIと著作権](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#ai) | 著作権法 第30条の4 | 「著作権法」 | なし（タブの説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [AIと著作権](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#ai) | 享受目的 | 「第30条」 | なし（タブの説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [AIと著作権](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#ai) | 2019年1月 | 「著作権法」 | なし（節の説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [AIと著作権](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#ai) | 2025年 | 「AI推進法」 | なし（節の説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [AIと著作権](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#ai) | 2026年8月2日 | 「EU AI Act」 | なし（節の説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [個人情報・肖像・商標](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#people) | 2026年の改正 | 「改正法」 | なし（ページの説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [個人情報・肖像・商標](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#people) | 外部送信規律 | 「電気通信事業法」 | なし（ページの説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [個人情報・肖像・商標](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#people) | 不正競争防止法 | 「不正競争防止法」 | なし（ページの説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [公開前チェックと困ったとき](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#check) | 指摘・削除依頼が来たら | 「DMCA」 | なし（ページの説明に 2026年11月時点） | 2027年5月1日 |
| 著作権・ライセンス | [公開前チェックと困ったとき](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#check) | 個人情報保護委員会の相談ダイヤル | 「個人情報保護法」 | なし（ページの説明に 2026年11月時点） | 2027年5月1日 |
| AIの使い方 | [安全とツール選び](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-daily.html#safe) | AI事業者ガイドライン | 「AI事業者ガイドライン」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年5月1日 |
| ハードウェア・IoT | [電源と安全](https://atsuyak-sys.github.io/VibeCodingDictionary/hardware.html#power) | 技適 | 「電波法」 | なし（ページの説明に 2026年12月時点） | 2027年6月1日 |
| 集客・SEO・解析 | [メール・SNS・口コミ](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#mail) | 「広告」とはっきり書く | 「景品表示法」 | なし（ページの説明に 2026年12月時点） | 2027年6月1日 |
| 暮らしの用事 | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/life.html#start) | AI で決めてよい？ | 「相談窓口」 | なし（ページの説明に 2026年12月時点） | 2027年6月1日 |
| 暮らしの用事 | [読み解く](https://atsuyak-sys.github.io/VibeCodingDictionary/life.html#read) | むずかしい言葉を見つける | 「相談窓口」 | なし（ページの説明に 2026年12月時点） | 2027年6月1日 |
| 暮らしの用事 | [相談先と頼み方](https://atsuyak-sys.github.io/VibeCodingDictionary/life.html#ai) | 契約・買い物のトラブル | 「消費者ホットライン」 | なし（ページの説明に 2026年12月時点） | 2027年6月1日 |
| 暮らしの用事 | [相談先と頼み方](https://atsuyak-sys.github.io/VibeCodingDictionary/life.html#ai) | 急な病気やけがで、救急車を呼ぶか迷う | 「#7119」 | なし（ページの説明に 2026年12月時点） | 2027年6月1日 |
| 暮らしの用事 | [相談先と頼み方](https://atsuyak-sys.github.io/VibeCodingDictionary/life.html#ai) | 子どもの急な病気（夜・休日） | 「#8000」 | なし（ページの説明に 2026年12月時点） | 2027年6月1日 |
| 暮らしの用事 | [相談先と頼み方](https://atsuyak-sys.github.io/VibeCodingDictionary/life.html#ai) | 法律のこと | 「相談窓口」 | なし（ページの説明に 2026年12月時点） | 2027年6月1日 |
| 要件定義・AI開発の進め方 | [作るものを決める](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-workflow.html#plan) | リスクを先に考える | 「特商法」 | — | — |
| UIコンポーネント | [フィードバック・重なり](https://atsuyak-sys.github.io/VibeCodingDictionary/ui-components.html#overlay) | Cookie同意バナー | 「GDPR」 | — | — |
| UXライティング | [通知・メール・案内](https://atsuyak-sys.github.io/VibeCodingDictionary/ux-writing.html#notices) | 配信停止 | 「特定電子メール法」 | — | — |
| セキュリティ・認証 | [公開・運用チェック](https://atsuyak-sys.github.io/VibeCodingDictionary/security.html#ops) | 漏えい時の報告義務を知っている | 「個人情報保護法」 | — | — |
| 公開チェック | [法務・運用](https://atsuyak-sys.github.io/VibeCodingDictionary/release.html#legal) | 特定商取引法に基づく表記 | 「特定商取引法」 | — | — |
| アプリ・配布形態 | [ストア公開](https://atsuyak-sys.github.io/VibeCodingDictionary/app-distribution.html#store) | （タブの説明） | 「施行され」 | — | — |
| 画像・イラスト表現 | [Webで使う・他のAI](https://atsuyak-sys.github.io/VibeCodingDictionary/image-prompts.html#web) | AIの学習に使うこと | 「著作権法」 | — | — |

</details>

<a id="std"></a>

## 規格・仕様（12 か月ごと）

| 辞典 | タブ | 項目 | 出典 | 確認日 | 次に見直す日 |
|---|---|---|---|---|---|
| アクセシビリティ | [基本と体験](https://atsuyak-sys.github.io/VibeCodingDictionary/accessibility.html#basics) | JIS X 8341-3 | なし | 2026年11月時点 | 2027年11月1日 |
| アクセシビリティ | [確認とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/accessibility.html#check) | 日本 | なし | 2026年11月時点 | 2027年11月1日 |
| ブラウザ拡張 | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年12月1日 |
| スマホUI・レスポンシブ | [指で押す](https://atsuyak-sys.github.io/VibeCodingDictionary/mobile-ui.html#touch) | 押せる大きさの判定<br><sub>Apple の 44pt は、公開されている目安を検索結果で確認しました。</sub> | [W3C（WCAG 2.2 の 2.5.8）](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)<br>[Android の目安](https://support.google.com/accessibility/android/answer/7101858) | 2026年12月2日 | 2027年12月2日 |
| Python・自動化 | [Web と API](https://atsuyak-sys.github.io/VibeCodingDictionary/python.html#web) | 取ってよいかを確かめる | [RFC 9309（robots.txt）](https://www.rfc-editor.org/rfc/rfc9309) | 2026年12月15日 | 2027年12月15日 |
| ハードウェア・IoT | [回路の基本](https://atsuyak-sys.github.io/VibeCodingDictionary/hardware.html#circuit) | LED に付ける抵抗<br><sub>LED の電圧は色や製品で変わる目安です。買った LED の説明を確かめてください。</sub> | [Arduino UNO R4 Minima データシート（ピンの電流）](https://docs.arduino.cc/resources/datasheets/ABX00080-datasheet.pdf) | 2026年12月15日 | 2027年12月15日 |
| ハードウェア・IoT | [回路の基本](https://atsuyak-sys.github.io/VibeCodingDictionary/hardware.html#circuit) | 電圧を下げる（分圧）<br><sub>判定は ESP32 の値（入力は電源＋0.3V まで、HIGH は電源の 75% 以上）です。ほかのボードはデータシートで確かめてください。</sub> | [ESP32 データシート（DC 特性）](https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf) | 2026年12月15日 | 2027年12月15日 |
| ハードウェア・IoT | [入力と出力](https://atsuyak-sys.github.io/VibeCodingDictionary/hardware.html#io) | 電圧を数にする ADC | [ESP32 データシート](https://www.espressif.com/sites/default/files/documentation/esp32_datasheet_en.pdf)<br>[Arduino UNO R4 WiFi](https://docs.arduino.cc/hardware/uno-r4-wifi/) | 2026年12月15日 | 2027年12月15日 |
| ハードウェア・IoT | [つなぐ（IoT）](https://atsuyak-sys.github.io/VibeCodingDictionary/hardware.html#net) | MQTT のトピックとワイルドカード | [MQTT Version 3.1.1（OASIS）4.7 節](https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/os/mqtt-v3.1.1-os.html)<br>[MQTT Version 5.0（OASIS）](https://docs.oasis-open.org/mqtt/mqtt/v5.0/os/mqtt-v5.0-os.html) | 2026年12月15日 | 2027年12月15日 |
| ハードウェア・IoT | [つなぐ（IoT）](https://atsuyak-sys.github.io/VibeCodingDictionary/hardware.html#net) | Web Serial<br><sub>対応するブラウザは変わります。使う前に MDN の対応表を確かめてください。</sub> | [MDN Web Serial API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API) | 2026年12月15日 | 2027年12月15日 |
| ハードウェア・IoT | [つなぐ（IoT）](https://atsuyak-sys.github.io/VibeCodingDictionary/hardware.html#net) | Web Bluetooth | [MDN Web Bluetooth API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API) | 2026年12月15日 | 2027年12月15日 |
| リアルタイム通信 | [SSE](https://atsuyak-sys.github.io/VibeCodingDictionary/realtime.html#sse) | イベントの流れを読む | [MDN Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)<br>[HTML Standard（Server-sent events）](https://html.spec.whatwg.org/multipage/server-sent-events.html) | 2026年12月15日 | 2027年12月15日 |
| リアルタイム通信 | [SSE](https://atsuyak-sys.github.io/VibeCodingDictionary/realtime.html#sse) | 同時につなげる数の上限 | [MDN Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) | 2026年12月15日 | 2027年12月15日 |
| リアルタイム通信 | [WebSocket](https://atsuyak-sys.github.io/VibeCodingDictionary/realtime.html#ws) | 閉じたときの番号 | [RFC 6455（The WebSocket Protocol）7.4.1 節](https://www.rfc-editor.org/rfc/rfc6455#section-7.4.1) | 2026年12月15日 | 2027年12月15日 |
| リアルタイム通信 | [WebSocket](https://atsuyak-sys.github.io/VibeCodingDictionary/realtime.html#ws) | WebTransport | [MDN WebTransport API](https://developer.mozilla.org/en-US/docs/Web/API/WebTransport_API) | 2026年12月15日 | 2027年12月15日 |
| リアルタイム通信 | [WebRTC](https://atsuyak-sys.github.io/VibeCodingDictionary/realtime.html#webrtc) | どの道でつながる？<br><sub>NAT の種類と結果は、考え方をつかむための単純な見本です。実際は TURN を用意しておくのが安全です。</sub> | [MDN Introduction to WebRTC protocols](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols) | 2026年12月15日 | 2027年12月15日 |
| 多言語対応 | [文字と長さ](https://atsuyak-sys.github.io/VibeCodingDictionary/i18n.html#text) | 見た目の1文字を数える | [MDN Intl.Segmenter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter) | 2026年12月15日 | 2027年12月15日 |
| 多言語対応 | [日付・数・お金](https://atsuyak-sys.github.io/VibeCodingDictionary/i18n.html#format) | Temporal | [MDN Temporal](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal) | 2026年12月15日 | 2027年12月15日 |
| 多言語対応 | [複数形と語順](https://atsuyak-sys.github.io/VibeCodingDictionary/i18n.html#plural) | 数の区分は言語で決まる | [Unicode CLDR 複数形の決まり](https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html) | 2026年12月15日 | 2027年12月15日 |
| 多言語対応 | [複数形と語順](https://atsuyak-sys.github.io/VibeCodingDictionary/i18n.html#plural) | MessageFormat 2 | [Unicode UTS #35 Part 9（MessageFormat）](https://unicode.org/reports/tr35/tr35-messageFormat.html)<br>[TC39 Intl.MessageFormat の提案](https://github.com/tc39/proposal-intl-messageformat) | 2026年12月15日 | 2027年12月15日 |
| 多言語対応 | [右から左](https://atsuyak-sys.github.io/VibeCodingDictionary/i18n.html#rtl) | 左右ではなく、始まりと終わり | [MDN CSS logical properties](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values) | 2026年12月15日 | 2027年12月15日 |
| 多言語対応 | [右から左](https://atsuyak-sys.github.io/VibeCodingDictionary/i18n.html#rtl) | dir は HTML に書く | [W3C Structural markup and right-to-left text in HTML](https://www.w3.org/International/questions/qa-html-dir) | 2026年12月15日 | 2027年12月15日 |
| ブラウザ拡張 | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#start) | Manifest V3 | [Chrome for Developers：Manifest V2 の終了の予定](https://developer.chrome.com/docs/extensions/develop/migrate/mv2-deprecation-timeline) | 2026年12月15日 | 2027年12月15日 |
| ブラウザ拡張 | [部品と manifest](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#parts) | 外のコードは読みこめない | [Chrome for Developers：Remote hosted code](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code) | 2026年12月15日 | 2027年12月15日 |
| ブラウザ拡張 | [service worker](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#worker) | Firefox のちがい | [Firefox Extension Workshop：Manifest V3 への移行](https://extensionworkshop.com/documentation/develop/manifest-v3-migration-guide/) | 2026年12月15日 | 2027年12月15日 |
| 集客・SEO・解析 | [表示の速さ](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#speed) | Core Web Vitals の判定 | [web.dev（Web Vitals）](https://web.dev/articles/vitals)<br>[Google 検索セントラル](https://developers.google.com/search/docs/appearance/core-web-vitals) | 2026年12月15日 | 2027年12月15日 |
| 集客・SEO・解析 | [表示の速さ](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#speed) | 遅い人に合わせて測る | [web.dev（Web Vitals）](https://web.dev/articles/vitals) | 2026年12月15日 | 2027年12月15日 |
| 文書・資料・図解 | [Markdown](https://atsuyak-sys.github.io/VibeCodingDictionary/documents.html#markdown) | 書き方の流派 | [GitHub Flavored Markdown Spec](https://github.github.com/gfm/) | 2026年12月15日 | 2027年12月15日 |
| 文書・資料・図解 | [数式](https://atsuyak-sys.github.io/VibeCodingDictionary/documents.html#math) | MathML | [MDN：MathML](https://developer.mozilla.org/en-US/docs/Web/MathML) | 2026年12月15日 | 2027年12月15日 |
| 会議・音声 | [読み上げ](https://atsuyak-sys.github.io/VibeCodingDictionary/meetings.html#voice) | ブラウザで読み上げる | [MDN：SpeechSynthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis)<br>[MDN：SpeechSynthesisUtterance.rate](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance/rate) | 2026年12月15日 | 2027年12月15日 |
| 画像の読み取り | [説明する](https://atsuyak-sys.github.io/VibeCodingDictionary/images.html#alt) | 代わりの文（alt）を書く | [W3C WAI：Decorative Images](https://www.w3.org/WAI/tutorials/images/decorative/)<br>[W3C WAI：Tips and Tricks](https://www.w3.org/WAI/tutorials/images/tips/) | 2026年12月15日 | 2027年12月15日 |
| モーション・操作感 | [出現・退場](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#enter) | 日本語は文節で分ける | [MDN Intl.Segmenter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter/Segmenter)<br>[BudouX（GitHub）](https://github.com/google/budoux)<br>[BudouX の JavaScript 版](https://github.com/google/budoux/blob/main/javascript/README.md) | 2026年12月21日 | 2027年12月21日 |
| モーション・操作感 | [出現・退場](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#enter) | 読み終わるまでの時間を残す | [W3C（WCAG 2.2 の 2.2.1 時間の調整）](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)<br>[W3C（WCAG 2.2 の 2.2.2 一時停止・停止・非表示）](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) | 2026年12月21日 | 2027年12月21日 |
| モーション・操作感 | [出現・退場](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#enter) | 読み上げを1つの文のままにする | [MDN aria-label](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label)<br>[W3C（見た目だけ隠す技法 C7）](https://www.w3.org/WAI/WCAG22/Techniques/css/C7)<br>[GSAP SplitText の aria の設定](https://gsap.com/docs/v3/Plugins/SplitText/) | 2026年12月21日 | 2027年12月21日 |
| モーション・操作感 | [出現・退場](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#enter) | カウントアップは桁の幅をそろえる | [MDN font-variant-numeric](https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric) | 2026年12月21日 | 2027年12月21日 |
| モーション・操作感 | [タイミングとリズム](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#timing) | コマを落とす動き（steps） | [MDN（steps()）](https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function/steps) | 2026年12月21日 | 2027年12月21日 |
| 動きの計算 | [補間とイージング](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-math.html#interp) | 名前の付いたイージングの早見<br><sub>Material 3 の値は、m3.material.io のページを道具で読めなかったため、Google が公開している Material 3 の部品（Web・Android）の値で確かめました。</sub> | [MDN（<easing-function>）](https://developer.mozilla.org/en-US/docs/Web/CSS/easing-function)<br>[W3C CSS Easing Functions Level 1](https://www.w3.org/TR/css-easing-1/)<br>[Material Web のトークン（md-sys-motion）](https://github.com/material-components/material-web/blob/main/tokens/versions/v0_192/_md-sys-motion.scss)<br>[Material Components for Android（Motion）](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md)<br>[Motion のソース（default-transitions.ts、v15.0.3）](https://github.com/motiondivision/motion/blob/v15.0.3/packages/motion-dom/src/animation/utils/default-transitions.ts) | 2026年12月21日 | 2027年12月21日 |
| 機械の動き | [UIに生かす](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#ui) | はずみ車つきの選局つまみ | [Slider Pattern（W3C ARIA APG）](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) | 2026年12月23日 | 2027年12月23日 |

<details>
<summary>出典なし・要確認の候補（27 件）</summary>

| 辞典 | タブ | 項目 | 手がかり | 確認日 | 次に見直す日 |
|---|---|---|---|---|---|
| 技術スタック | [おすすめ構成](https://atsuyak-sys.github.io/VibeCodingDictionary/tech-stack.html#combo) | Chrome拡張 | 「Manifest V3」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年11月1日 |
| アクセシビリティ | [基本と体験](https://atsuyak-sys.github.io/VibeCodingDictionary/accessibility.html#basics) | WCAG | 「WCAG 2.2」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年11月1日 |
| アクセシビリティ | [キーボードとフォーカス](https://atsuyak-sys.github.io/VibeCodingDictionary/accessibility.html#keyboard) | フォーカスが隠れない | 「WCAG 2.2」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年11月1日 |
| アクセシビリティ | [キーボードとフォーカス](https://atsuyak-sys.github.io/VibeCodingDictionary/accessibility.html#keyboard) | 押せる大きさ（ターゲットサイズ） | 「WCAG 2.2」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年11月1日 |
| アクセシビリティ | [キーボードとフォーカス](https://atsuyak-sys.github.io/VibeCodingDictionary/accessibility.html#keyboard) | ドラッグの代わり | 「WCAG 2.2」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年11月1日 |
| アクセシビリティ | [フォームとエラー](https://atsuyak-sys.github.io/VibeCodingDictionary/accessibility.html#forms) | 同じことを2回入れさせない | 「WCAG 2.2」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年11月1日 |
| アクセシビリティ | [フォームとエラー](https://atsuyak-sys.github.io/VibeCodingDictionary/accessibility.html#forms) | ログインの配慮 | 「WCAG 2.2」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年11月1日 |
| アクセシビリティ | [確認とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/accessibility.html#check) | 国際 | 「WCAG 2.2」 | なし（節の説明に 2026年11月時点） | 2027年11月1日 |
| アクセシビリティ | [確認とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/accessibility.html#check) | 米国 | 「WCAG 2.1」 | なし（節の説明に 2026年11月時点） | 2027年11月1日 |
| アクセシビリティ | [確認とルール](https://atsuyak-sys.github.io/VibeCodingDictionary/accessibility.html#check) | AIにアクセシビリティを頼む | 「WCAG 2.2」 | なし（辞典の中の別の所に 2026年11月時点） | 2027年11月1日 |
| ハードウェア・IoT | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/hardware.html#start) | Raspberry Pi Pico 2 W | 「Bluetooth 5.2」 | なし（節の説明に 2026年12月時点） | 2027年12月1日 |
| ハードウェア・IoT | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/hardware.html#start) | micro:bit V2 | 「Bluetooth 5.1」 | なし（節の説明に 2026年12月時点） | 2027年12月1日 |
| ブラウザ拡張 | [service worker](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#worker) | （タブの説明） | 「Manifest V3」 | なし（ページの説明に 2026年12月時点） | 2027年12月1日 |
| ブラウザ拡張 | [AI に頼む](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#ai) | （タブの説明） | 「Manifest V2」 | なし（ページの説明に 2026年12月時点） | 2027年12月1日 |
| ブラウザ拡張 | [AI に頼む](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#ai) | その答え、そのまま使う？ | 「Manifest V3」 | なし（ページの説明に 2026年12月時点） | 2027年12月1日 |
| ブラウザ拡張 | [AI に頼む](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#ai) | V3 と書いて頼む | 「Manifest V3」 | なし（ページの説明に 2026年12月時点） | 2027年12月1日 |
| Webのしくみ | [表示までの旅](https://atsuyak-sys.github.io/VibeCodingDictionary/web-basics.html#journey) | TCP と UDP | 「HTTP/3」 | なし（辞典の中の別の所に 2026年12月時点） | 2027年12月1日 |
| Webのしくみ | [DNS](https://atsuyak-sys.github.io/VibeCodingDictionary/web-basics.html#dns) | HTTPS（SVCB） | 「HTTP/3」 | なし（辞典の中の別の所に 2026年12月時点） | 2027年12月1日 |
| Webのしくみ | [HTTP](https://atsuyak-sys.github.io/VibeCodingDictionary/web-basics.html#http) | HTTP/1.1・2・3 の違い | 「HTTP/3」 | なし（辞典の中の別の所に 2026年12月時点） | 2027年12月1日 |
| Webのしくみ | [HTTPS](https://atsuyak-sys.github.io/VibeCodingDictionary/web-basics.html#https) | 暗号化が始まるまで（TLS） | 「TLS 1.3」 | なし（辞典の中の別の所に 2026年12月時点） | 2027年12月1日 |
| はじめてガイド | [辞典の地図](https://atsuyak-sys.github.io/VibeCodingDictionary/start.html#map) | いつものサイトに、自分用の機能を足したい | 「Manifest V3」 | — | — |
| エラー対処 | [ブラウザ・JavaScript](https://atsuyak-sys.github.io/VibeCodingDictionary/errors.html#js) | Refused to execute inline script because it violates the following Content Security Policy directive | 「Manifest V3」 | — | — |
| UIコンポーネント | [複雑な画面部品](https://atsuyak-sys.github.io/VibeCodingDictionary/ui-components.html#complex) | カンバン | 「WCAG 2.2」 | — | — |
| スマホUI・レスポンシブ | [指の動き](https://atsuyak-sys.github.io/VibeCodingDictionary/mobile-ui.html#gesture) | スワイプとボタンを両方 | 「WCAG 2.2」 | — | — |
| テスト・品質 | [アクセシビリティ](https://atsuyak-sys.github.io/VibeCodingDictionary/testing.html#a11y) | WCAG | 「JIS X 8341」 | — | — |
| アプリ・配布形態 | [ブラウザ拡張](https://atsuyak-sys.github.io/VibeCodingDictionary/app-distribution.html#extension) | manifest.json（MV3）の中身 | 「MV3」 | — | — |
| アプリ・配布形態 | [ブラウザ拡張](https://atsuyak-sys.github.io/VibeCodingDictionary/app-distribution.html#extension) | Manifest V3 | 「Manifest V3」 | — | — |

</details>

<a id="other"></a>

## その他（サービスの提供状況・画面など）（6 か月ごと）

| 辞典 | タブ | 項目 | 出典 | 確認日 | 次に見直す日 |
|---|---|---|---|---|---|
| 自動化・Bot | [チャットBot](https://atsuyak-sys.github.io/VibeCodingDictionary/automation.html#bots) | LINE 公式アカウントの通数計算 | なし | 2026年10月時点 | 2027年4月1日 |
| 決済・収益化 | [決済の仕組み](https://atsuyak-sys.github.io/VibeCodingDictionary/payments.html#stripe) | 手数料と手取り | なし | 2026年10月時点 | 2027年4月1日 |
| 公開のしかた | [Vercel・Netlify・Cloudflare](https://atsuyak-sys.github.io/VibeCodingDictionary/deploy.html#platforms) | （3つのサービスの言葉の対応の説明） | なし | 2026年11月時点 | 2027年5月1日 |
| 公開のしかた | [ドメインとDNS](https://atsuyak-sys.github.io/VibeCodingDictionary/deploy.html#domain) | 設定する DNS レコードを調べる | なし | 2026年11月時点 | 2027年5月1日 |
| 著作権・ライセンス | [OSSライセンス](https://atsuyak-sys.github.io/VibeCodingDictionary/licenses.html#oss) | （主なライセンスの早見表の説明） | なし | 2026年11月時点 | 2027年5月1日 |
| AIの使い方 | [考え方の全体像](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-daily.html#map) | （タブの説明） | なし | 2026年11月時点 | 2027年5月1日 |
| AIの使い方 | [考え方の全体像](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-daily.html#map) | （4社の公式ガイドの共通点の説明） | なし | 2026年11月時点 | 2027年5月1日 |
| AIの使い方 | [考え方の全体像](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-daily.html#map) | （この辞典で参考にした公式の資料の説明） | なし | 2026年11月時点 | 2027年5月1日 |
| AIエージェント活用 | [権限と安全](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#perm) | （6つの権限モードの説明） | なし | 2026年12月時点 | 2027年6月1日 |
| AIエージェント活用 | [自動で動かす](https://atsuyak-sys.github.io/VibeCodingDictionary/ai-agents.html#auto) | （決まった時間に動かすの説明） | なし | 2026年12月時点 | 2027年6月1日 |
| Python・自動化 | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/python.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| Python・自動化 | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/python.html#start) | （タブの説明） | なし | 2026年12月時点 | 2027年6月1日 |
| Python・自動化 | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/python.html#start) | Python のバージョン | なし | 2026年12月時点 | 2027年6月1日 |
| ハードウェア・IoT | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/hardware.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| ハードウェア・IoT | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/hardware.html#start) | Arduino IDE | なし | 2026年12月時点 | 2027年6月1日 |
| ハードウェア・IoT | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/hardware.html#start) | MicroPython | なし | 2026年12月時点 | 2027年6月1日 |
| リアルタイム通信 | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/realtime.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| 多言語対応 | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/i18n.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| 集客・SEO・解析 | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| 文書・資料・図解 | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/documents.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| 会議・音声 | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/meetings.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| 調べもの | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/research.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| 学習・語学 | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/learning.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| 画像の読み取り | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/images.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| 事務・段取り | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/admin.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| 発想・企画 | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/ideas.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| 創作・物語 | [（ページ全体の説明）](https://atsuyak-sys.github.io/VibeCodingDictionary/stories.html) | 説明文の「時点」<br><sub>辞典全体の日付。中の項目を見直したら、ここの日付も書き換える</sub> | なし | 2026年12月時点 | 2027年6月1日 |
| スマホUI・レスポンシブ | [入力とキーボード](https://atsuyak-sys.github.io/VibeCodingDictionary/mobile-ui.html#input) | キーボードが出るとボタンが隠れる<br><sub>iPhone の Safari が対応していないのは 26.5 までの情報です。実機では確かめていません。</sub> | [Chrome for Developers](https://developer.chrome.com/blog/viewport-resize-behavior)<br>[Can I use](https://caniuse.com/mdn-html_elements_meta_name_viewport_interactive-widget) | 2026年12月2日 | 2027年6月2日 |
| スマホUI・レスポンシブ | [画面の端と固定](https://atsuyak-sys.github.io/VibeCodingDictionary/mobile-ui.html#edge) | 下に固定したボタンの余白<br><sub>実機では確かめていません。</sub> | [Chrome for Developers](https://developer.chrome.com/docs/css-ui/edge-to-edge) | 2026年12月2日 | 2027年6月2日 |
| Webのしくみ | [HTTPS](https://atsuyak-sys.github.io/VibeCodingDictionary/web-basics.html#https) | 証明書の期限はどんどん短くなる<br><sub>業界団体の決定と各社の発表で確認。予定の日付は変わることがあります。</sub> | [DigiCert](https://www.digicert.com/blog/tls-certificate-lifetimes-will-officially-reduce-to-47-days)<br>[Let's Encrypt](https://letsencrypt.org/2025/12/02/from-90-to-45) | 2026年12月2日 | 2027年6月2日 |
| Webのしくみ | [HTTPS](https://atsuyak-sys.github.io/VibeCodingDictionary/web-basics.html#https) | 「保護されていない通信」 | [Google のブログ](https://blog.google/security/chrome-now-warns-before-insecure-http-connections/) | 2026年12月2日 | 2027年6月2日 |
| Webのしくみ | [HTTPS](https://atsuyak-sys.github.io/VibeCodingDictionary/web-basics.html#https) | 家の中の機器への通信 | [Chrome for Developers](https://developer.chrome.com/blog/local-network-access) | 2026年12月2日 | 2027年6月2日 |
| Webのしくみ | [Cookieと保存](https://atsuyak-sys.github.io/VibeCodingDictionary/web-basics.html#state) | サードパーティ Cookie | [Privacy Sandbox](https://privacysandbox.google.com/blog/privacy-sandbox-next-steps) | 2026年12月2日 | 2027年6月2日 |
| チーム開発・管理 | [ブランチとレビュー](https://atsuyak-sys.github.io/VibeCodingDictionary/teamwork.html#review) | CODEOWNERS | [GitHub Docs](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners) | 2026年12月2日 | 2027年6月2日 |
| エラー対処 | [Python](https://atsuyak-sys.github.io/VibeCodingDictionary/errors.html#python) | Python was not found; run without arguments to install from the Microsoft Store<br><sub>install manager・アプリ実行エイリアス・PATH の説明は公式ドキュメントの「Troubleshooting」によります。</sub> | [Python ドキュメント（Windows で使う）](https://docs.python.org/3/using/windows.html) | 2026年12月15日 | 2027年6月15日 |
| エラー対処 | [Python](https://atsuyak-sys.github.io/VibeCodingDictionary/errors.html#python) | UnicodeDecodeError: 'utf-8' codec can't decode byte 0x93 ...<br><sub>Python 3.15（2026年10月9日公開）で UTF-8 モードが既定になりました。PYTHONUTF8=0 で元に戻せます。</sub> | [Python 3.15 の変更点](https://docs.python.org/3.15/whatsnew/3.15.html)<br>[PEP 686](https://peps.python.org/pep-0686/) | 2026年12月15日 | 2027年6月15日 |
| Python・自動化 | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/python.html#start) | 動かすまでの道<br><sub>Python 3.15.3（2026年12月8日）が最新。昔の Windows 用インストーラーは 3.14 から非推奨で、3.16 からは作られない予定と書かれています。</sub> | [Python ドキュメント（Windows で使う）](https://docs.python.org/3/using/windows.html)<br>[python.org ダウンロード](https://www.python.org/downloads/) | 2026年12月15日 | 2027年6月15日 |
| Python・自動化 | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/python.html#start) | Excel の中の Python<br><sub>Enterprise・Business 向けはプレビューが終了、Family・Personal はプレビュー中と書かれています。</sub> | [Microsoft サポート（Python in Excel の提供状況）](https://support.microsoft.com/en-us/office/python-in-excel-availability-781383e6-86b9-4156-84fb-93e786f7cab0) | 2026年12月15日 | 2027年6月15日 |
| Python・自動化 | [環境とライブラリ](https://atsuyak-sys.github.io/VibeCodingDictionary/python.html#env) | 1ファイルで完結するスクリプト | [uv のドキュメント（スクリプト）](https://docs.astral.sh/uv/guides/scripts/) | 2026年12月15日 | 2027年6月15日 |
| Python・自動化 | [環境とライブラリ](https://atsuyak-sys.github.io/VibeCodingDictionary/python.html#env) | uv | [uv のドキュメント](https://docs.astral.sh/uv/) | 2026年12月15日 | 2027年6月15日 |
| Python・自動化 | [ファイルとフォルダ](https://atsuyak-sys.github.io/VibeCodingDictionary/python.html#files) | フォルダを作る | [Python ドキュメント（pathlib）](https://docs.python.org/3/library/pathlib.html) | 2026年12月15日 | 2027年6月15日 |
| Python・自動化 | [CSV・Excel](https://atsuyak-sys.github.io/VibeCodingDictionary/python.html#data) | pandas 3 の変化 | [pandas 3.0.0 の変更点](https://pandas.pydata.org/docs/whatsnew/v3.0.0.html) | 2026年12月15日 | 2027年6月15日 |
| Python・自動化 | [道具にする・定期実行](https://atsuyak-sys.github.io/VibeCodingDictionary/python.html#run) | 引数で使い回せる道具にする<br><sub>表示は Python 3.13.7 の実際の出力と比べて確かめました。</sub> | [Python ドキュメント（argparse）](https://docs.python.org/3/library/argparse.html) | 2026年12月15日 | 2027年6月15日 |
| リアルタイム通信 | [WebSocket](https://atsuyak-sys.github.io/VibeCodingDictionary/realtime.html#ws) | Socket.IO | [Socket.IO の説明（v4）](https://socket.io/docs/v4/) | 2026年12月15日 | 2027年6月15日 |
| リアルタイム通信 | [同時編集](https://atsuyak-sys.github.io/VibeCodingDictionary/realtime.html#sync) | 2人の変更を合わせる | [Yjs ドキュメント](https://docs.yjs.dev/) | 2026年12月15日 | 2027年6月15日 |
| リアルタイム通信 | [同時編集](https://atsuyak-sys.github.io/VibeCodingDictionary/realtime.html#sync) | ローカルファースト | [Automerge](https://automerge.org/) | 2026年12月15日 | 2027年6月15日 |
| リアルタイム通信 | [プレゼンス](https://atsuyak-sys.github.io/VibeCodingDictionary/realtime.html#presence) | Supabase の Presence | [Supabase Realtime](https://supabase.com/docs/guides/realtime) | 2026年12月15日 | 2027年6月15日 |
| リアルタイム通信 | [動かす場所と規模](https://atsuyak-sys.github.io/VibeCodingDictionary/realtime.html#run) | どうする？<br><sub>Vercel の WebSocket は 2026年12月時点で公開ベータです。料金と上限は公式の案内で確かめてください。</sub> | [Vercel：Functions と WebSocket](https://vercel.com/kb/guide/do-vercel-serverless-functions-support-websocket-connections)<br>[Cloudflare Durable Objects と WebSocket](https://developers.cloudflare.com/durable-objects/best-practices/websockets/) | 2026年12月15日 | 2027年6月15日 |
| 多言語対応 | [言語の選び方と URL](https://atsuyak-sys.github.io/VibeCodingDictionary/i18n.html#locale) | どちらが良い？ | [Google 検索セントラル：多地域・多言語のサイトの管理](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) | 2026年12月15日 | 2027年6月15日 |
| 多言語対応 | [言語の選び方と URL](https://atsuyak-sys.github.io/VibeCodingDictionary/i18n.html#locale) | hreflang を作る | [Google 検索セントラル：ローカライズ版のページを Google に伝える](https://developers.google.com/search/docs/specialty/international/localized-versions) | 2026年12月15日 | 2027年6月15日 |
| ブラウザ拡張 | [部品と manifest](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#parts) | サイドパネル | [Chrome for Developers：chrome.sidePanel](https://developer.chrome.com/docs/extensions/reference/api/sidePanel) | 2026年12月15日 | 2027年6月15日 |
| ブラウザ拡張 | [権限](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#perms) | 権限を選ぶと、警告が変わる<br><sub>警告の文はブラウザの版と言語で変わるため、ここでは意味だけを書いています。</sub> | [Chrome for Developers：権限の宣言](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions) | 2026年12月15日 | 2027年6月15日 |
| ブラウザ拡張 | [権限](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#perms) | activeTab | [Chrome for Developers：activeTab](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab) | 2026年12月15日 | 2027年6月15日 |
| ブラウザ拡張 | [権限](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#perms) | 通信を止める・変える | [Chrome for Developers：chrome.declarativeNetRequest](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) | 2026年12月15日 | 2027年6月15日 |
| ブラウザ拡張 | [コンテンツスクリプト](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#content) | 別の世界で動く | [Chrome for Developers：Content scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts) | 2026年12月15日 | 2027年6月15日 |
| ブラウザ拡張 | [service worker](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#worker) | 止まると、変数は消える | [Chrome for Developers：service worker のライフサイクル](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle) | 2026年12月15日 | 2027年6月15日 |
| ブラウザ拡張 | [公開](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#publish) | ストアに出す前に | [Chrome for Developers：審査の流れ](https://developer.chrome.com/docs/webstore/review-process)<br>[Chrome ウェブストア：品質のガイドライン（目的はひとつ）](https://developer.chrome.com/docs/webstore/program-policies/quality-guidelines) | 2026年12月15日 | 2027年6月15日 |
| ブラウザ拡張 | [公開](https://atsuyak-sys.github.io/VibeCodingDictionary/extension.html#publish) | 作りの道具 | [WXT](https://wxt.dev/)<br>[Plasmo](https://docs.plasmo.com/) | 2026年12月15日 | 2027年6月15日 |
| 集客・SEO・解析 | [検索結果に出る（SEO）](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#seo) | 検索結果での見え方<br><sub>省略される長さは、画面の幅で変わる目安です。</sub> | [Google 検索セントラル（タイトルリンク）](https://developers.google.com/search/docs/appearance/title-link)<br>[Google 検索セントラル（スニペット）](https://developers.google.com/search/docs/appearance/snippet) | 2026年12月15日 | 2027年6月15日 |
| 集客・SEO・解析 | [検索結果に出る（SEO）](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#seo) | 検索結果に出ない理由を探す | [robots.txt の説明](https://developers.google.com/search/docs/crawling-indexing/robots/intro)<br>[noindex の説明](https://developers.google.com/search/docs/crawling-indexing/block-indexing) | 2026年12月15日 | 2027年6月15日 |
| 集客・SEO・解析 | [検索結果に出る（SEO）](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#seo) | Search Console | [Search Console ヘルプ（検索パフォーマンス）](https://support.google.com/webmasters/answer/7576553) | 2026年12月15日 | 2027年6月15日 |
| 集客・SEO・解析 | [検索結果に出る（SEO）](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#seo) | canonical（代表の URL） | [Google 検索セントラル](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) | 2026年12月15日 | 2027年6月15日 |
| 集客・SEO・解析 | [構造化データ・共有の見た目](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#rich) | 構造化データをつくる<br><sub>FAQ の表示は2026年5月7日に終了と、更新履歴に書かれています。</sub> | [Google 検索セントラル（検索ギャラリー）](https://developers.google.com/search/docs/appearance/structured-data/search-gallery)<br>[Google 検索セントラルの更新履歴](https://developers.google.com/search/updates) | 2026年12月15日 | 2027年6月15日 |
| 集客・SEO・解析 | [構造化データ・共有の見た目](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#rich) | 共有されたときのカード<br><sub>X のカードの比は公式ページを開けず、確かめていません。</sub> | [Meta for Developers（共有の画像）](https://developers.facebook.com/docs/sharing/webmasters/images) | 2026年12月15日 | 2027年6月15日 |
| 集客・SEO・解析 | [アクセス解析](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#measure) | 行動はすべて「イベント」 | [アナリティクス ヘルプ（キーイベント）](https://support.google.com/analytics/answer/13965727) | 2026年12月15日 | 2027年6月15日 |
| 集客・SEO・解析 | [アクセス解析](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#measure) | 最初に保持期間を確かめる | [アナリティクス ヘルプ（データ保持）](https://support.google.com/analytics/answer/7667196) | 2026年12月15日 | 2027年6月15日 |
| 集客・SEO・解析 | [流入元を知る（UTM）](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#utm) | UTM 付きの URL をつくる | [アナリティクス ヘルプ（URL のパラメータ）](https://support.google.com/analytics/answer/10917952) | 2026年12月15日 | 2027年6月15日 |
| 集客・SEO・解析 | [メール・SNS・口コミ](https://atsuyak-sys.github.io/VibeCodingDictionary/marketing.html#mail) | Gmail に届くための決まり | [Google Workspace 管理者ヘルプ（メール送信者のガイドライン）](https://support.google.com/a/answer/81126) | 2026年12月15日 | 2027年6月15日 |
| 文書・資料・図解 | [Markdown](https://atsuyak-sys.github.io/VibeCodingDictionary/documents.html#markdown) | Google ドキュメントで使う | [Google ドキュメント ヘルプ：Markdown を使う](https://support.google.com/docs/answer/12014036) | 2026年12月15日 | 2027年6月15日 |
| 文書・資料・図解 | [Markdown](https://atsuyak-sys.github.io/VibeCodingDictionary/documents.html#markdown) | Word にする | [Pandoc](https://pandoc.org/) | 2026年12月15日 | 2027年6月15日 |
| 文書・資料・図解 | [図解](https://atsuyak-sys.github.io/VibeCodingDictionary/documents.html#diagram) | 文字で書いた図が、絵になる | [Mermaid：Flowcharts](https://mermaid.js.org/syntax/flowchart.html) | 2026年12月15日 | 2027年6月15日 |
| 文書・資料・図解 | [図解](https://atsuyak-sys.github.io/VibeCodingDictionary/documents.html#diagram) | Mermaid Live Editor | [Mermaid Live Editor](https://mermaid.live) | 2026年12月15日 | 2027年6月15日 |
| 文書・資料・図解 | [図解](https://atsuyak-sys.github.io/VibeCodingDictionary/documents.html#diagram) | GitHub で表示する | [GitHub Docs：図を作る](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams) | 2026年12月15日 | 2027年6月15日 |
| 文書・資料・図解 | [スライド](https://atsuyak-sys.github.io/VibeCodingDictionary/documents.html#slides) | Marp | [Marp](https://marp.app/) | 2026年12月15日 | 2027年6月15日 |
| 文書・資料・図解 | [Word・PDF](https://atsuyak-sys.github.io/VibeCodingDictionary/documents.html#word-pdf) | Typst という選択 | [Typst](https://typst.app/) | 2026年12月15日 | 2027年6月15日 |
| 文書・資料・図解 | [数式](https://atsuyak-sys.github.io/VibeCodingDictionary/documents.html#math) | LaTeX を数式にする | [GitHub Docs：数式を書く](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/writing-mathematical-expressions) | 2026年12月15日 | 2027年6月15日 |
| 会議・音声 | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/meetings.html#start) | どの方法で記録する？ | [Microsoft サポート：Teams の会議のライブ文字起こし](https://support.microsoft.com/en-us/office/view-live-transcription-in-microsoft-teams-meetings-dc1a8f23-2e20-4684-885e-2152e06a4a8b) | 2026年12月15日 | 2027年6月15日 |
| 会議・音声 | [文字起こし](https://atsuyak-sys.github.io/VibeCodingDictionary/meetings.html#transcribe) | 話者分け | [Google Cloud：複数の話者を区別する](https://docs.cloud.google.com/speech-to-text/docs/multiple-voices) | 2026年12月15日 | 2027年6月15日 |
| 調べもの | [探す](https://atsuyak-sys.github.io/VibeCodingDictionary/research.html#search) | 検索の文を組み立てる | [Google 検索ヘルプ：検索結果を絞り込む](https://support.google.com/websearch/answer/2466433) | 2026年12月15日 | 2027年6月15日 |
| 調べもの | [出典を確かめる](https://atsuyak-sys.github.io/VibeCodingDictionary/research.html#sources) | SIFT：4つの動き | [Mike Caulfield：SIFT (The Four Moves)](https://hapgood.us/2019/06/19/sift-the-four-moves/) | 2026年12月15日 | 2027年6月15日 |
| 調べもの | [出典を確かめる](https://atsuyak-sys.github.io/VibeCodingDictionary/research.html#sources) | 参考文献は実在を確かめる | [CiNii Research](https://cir.nii.ac.jp/)<br>[Google Scholar について](https://scholar.google.com/intl/en/scholar/about.html) | 2026年12月15日 | 2027年6月15日 |
| 学習・語学 | [思い出して覚える](https://atsuyak-sys.github.io/VibeCodingDictionary/learning.html#remember) | Anki | [Anki 公式サイト](https://apps.ankiweb.net/)<br>[Anki マニュアル：FSRS](https://docs.ankiweb.net/deck-options.html#fsrs) | 2026年12月15日 | 2027年6月15日 |
| 画像の読み取り | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/images.html#start) | OCR | [tesseract-ocr/tesseract（GitHub）](https://github.com/tesseract-ocr/tesseract) | 2026年12月15日 | 2027年6月15日 |
| 画像の読み取り | [写真の注意](https://atsuyak-sys.github.io/VibeCodingDictionary/images.html#privacy) | 写真に入っている情報 | [Apple：iPhone で写真を表示・共有・プリントする](https://support.apple.com/guide/iphone/view-share-and-print-photos-iph3d314a6f/ios) | 2026年12月15日 | 2027年6月15日 |
| 事務・段取り | [日程調整](https://atsuyak-sys.github.io/VibeCodingDictionary/admin.html#schedule) | 全員がそろう時間 | [Google カレンダー：会議の時間を見つける](https://support.google.com/calendar/answer/6294878) | 2026年12月15日 | 2027年6月15日 |
| 事務・段取り | [日程調整](https://atsuyak-sys.github.io/VibeCodingDictionary/admin.html#schedule) | 予約のページ | [Google カレンダー：予約スケジュールを作成する](https://support.google.com/calendar/answer/10729749) | 2026年12月15日 | 2027年6月15日 |
| 発想・企画 | [はじめる](https://atsuyak-sys.github.io/VibeCodingDictionary/ideas.html#start) | 広げるとしぼるを分ける | [Wikipedia：Brainstorming（Osborn の決まり）](https://en.wikipedia.org/wiki/Brainstorming) | 2026年12月15日 | 2027年6月15日 |
| 発想・企画 | [壁打ち](https://atsuyak-sys.github.io/VibeCodingDictionary/ideas.html#spar) | プレモーテム | [Harvard Business Review：Performing a Project Premortem（Gary Klein, 2007）](https://hbr.org/2007/09/performing-a-project-premortem) | 2026年12月15日 | 2027年6月15日 |
| 創作・物語 | [骨組み](https://atsuyak-sys.github.io/VibeCodingDictionary/stories.html#plot) | 三幕の構成 | [Wikipedia：Three-act structure](https://en.wikipedia.org/wiki/Three-act_structure) | 2026年12月15日 | 2027年6月15日 |
| 創作・物語 | [歌詞](https://atsuyak-sys.github.io/VibeCodingDictionary/stories.html#lyrics) | 音の数え方 | [Wikipedia：モーラ](https://ja.wikipedia.org/wiki/%E3%83%A2%E3%83%BC%E3%83%A9) | 2026年12月15日 | 2027年6月15日 |
| モーション・操作感 | [タイミングとリズム](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#timing) | 動く距離と大きさで長さを変える<br><sub>120・240・400ms という3段階は、資料の考え方をもとにこの辞典で決めた例です。</sub> | [Material Design（初代）Duration & easing](https://m1.material.io/motion/duration-easing.html)<br>[Material Components for Android（Motion）](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md) | 2026年12月21日 | 2027年6月21日 |
| モーション・操作感 | [タイミングとリズム](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#timing) | 出るより消える方を短くする | [NN/g「Executing UX Animations: Duration and Motion Characteristics」](https://www.nngroup.com/articles/animation-duration/)<br>[Material Design（初代）Duration & easing](https://m1.material.io/motion/duration-easing.html) | 2026年12月21日 | 2027年6月21日 |
| モーション・操作感 | [タイミングとリズム](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#timing) | 止まって見せる間（ホールド）<br><sub>700ms という止める間は、この辞典の目安です。</sub> | [Apple Human Interface Guidelines（Motion）](https://developer.apple.com/design/human-interface-guidelines/motion) | 2026年12月21日 | 2027年6月21日 |
| モーション・操作感 | [タイミングとリズム](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#timing) | 速さの目安の表<br><sub>Apple のガイドラインは長さの数値を示していないので、考え方だけを載せています。</sub> | [NN/g「Executing UX Animations: Duration and Motion Characteristics」](https://www.nngroup.com/articles/animation-duration/)<br>[Material Design（初代）Duration & easing](https://m1.material.io/motion/duration-easing.html)<br>[Material Components for Android（Motion の長さの値）](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md)<br>[Apple Human Interface Guidelines（Motion）](https://developer.apple.com/design/human-interface-guidelines/motion) | 2026年12月21日 | 2027年6月21日 |
| モーション・操作感 | [動きの調整・コツ](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#tune) | ステージング（見せたい物を目立たせる） | [Wikipedia「Twelve basic principles of animation」](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation) | 2026年12月21日 | 2027年6月21日 |
| モーション・操作感 | [動きの調整・コツ](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#tune) | フォロースルー（遅れて止まる部分） | [Wikipedia「Twelve basic principles of animation」](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation) | 2026年12月21日 | 2027年6月21日 |
| モーション・操作感 | [動きの調整・コツ](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#tune) | スローイン・スローアウト（ゆっくり始めてゆっくり止める） | [Wikipedia「Twelve basic principles of animation」](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation) | 2026年12月21日 | 2027年6月21日 |
| モーション・操作感 | [動きの調整・コツ](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#tune) | アーク（弧を描く動き） | [Wikipedia「Twelve basic principles of animation」](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation) | 2026年12月21日 | 2027年6月21日 |
| モーション・操作感 | [動きの調整・コツ](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#tune) | セカンダリーアクション（添える小さな動き） | [Wikipedia「Twelve basic principles of animation」](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation) | 2026年12月21日 | 2027年6月21日 |
| モーション・操作感 | [動きの調整・コツ](https://atsuyak-sys.github.io/VibeCodingDictionary/motion.html#tune) | 誇張（少しだけ大げさに） | [Wikipedia「Twelve basic principles of animation」](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation) | 2026年12月21日 | 2027年6月21日 |
| 動きの計算 | [ばね](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-math.html#spring) | 名前の付いたばねの早見 | [Apple Developer（Animation.spring）](https://developer.apple.com/documentation/swiftui/animation/spring(duration:bounce:blendduration:))<br>[Apple Developer（Animation.snappy）](https://developer.apple.com/documentation/swiftui/animation/snappy(duration:extrabounce:))<br>[Apple Developer（Animation.bouncy）](https://developer.apple.com/documentation/swiftui/animation/bouncy(duration:extrabounce:))<br>[Apple Developer（Animation.smooth）](https://developer.apple.com/documentation/swiftui/animation/smooth(duration:extrabounce:))<br>[Apple Developer（Spring）](https://developer.apple.com/documentation/swiftui/spring)<br>[react-spring（Config）](https://www.react-spring.dev/docs/advanced/config)<br>[react-spring のソース（constants.ts）](https://github.com/pmndrs/react-spring/blob/main/packages/core/src/constants.ts)<br>[Motion のソース（default-transitions.ts、v15.0.3）](https://github.com/motiondivision/motion/blob/v15.0.3/packages/motion-dom/src/animation/utils/default-transitions.ts) | 2026年12月21日 | 2027年6月21日 |
| 動きの計算 | [ばね](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-math.html#spring) | イージングとばねを名前で比べる<br><sub>SwiftUI のばねは、duration と bounce を硬さと減衰に直して動かしています。直し方は Apple の例（0.5・0.3 → 157.9・17.6）と同じ値になることを確かめた物で、Apple が式を示しているわけではありません。</sub> | [Apple Developer（Spring）](https://developer.apple.com/documentation/swiftui/spring) | 2026年12月21日 | 2027年6月21日 |
| 機械の動き | [建設機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#build) | 油圧ショベルの掘る・回す・落とす<br><sub>「掘る→積んで旋回→落とす→空で旋回」の4つに分ける考え方：カールスルーエ工科大学の論文。秒数と角度は、見本用に決めた値です。</sub> | [カールスルーエ工科大学の論文](https://publikationen.bibliothek.kit.edu/1000162647/151409180) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [建設機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#build) | シールド掘進機の掘る・組む<br><sub>ジャッキで壁の輪を押して進むしくみ：特許 JP2002201893A。本物の面板はもっと遅く、外径10.8mの機械で毎分0.6回転の例があります（日本建設機械施工協会の機関誌）。</sub> | [特許 JP2002201893A](https://patents.google.com/patent/JP2002201893A/ja)<br>[日本建設機械施工協会の機関誌](https://jcmanet.or.jp/bunken/kikanshi/2014/09/054.pdf) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [建設機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#build) | ダンプの荷台から土が滑る<br><sub>荷台の角度は50〜53度が目安：Trailer/Body Builders。乾いた砂が崩れずにいられる角度は約35度：Engineering ToolBox。</sub> | [Trailer/Body Builders](https://www.trailer-bodybuilders.com/trailers/hydraulic-systems-trucks-trailers)<br>[Engineering ToolBox](https://www.engineeringtoolbox.com/dumping-angles-d_1531.html) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [建設機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#build) | 杭打ちの一撃と地層の波<br><sub>落ちる→押し縮める→当たる→燃えてはね上がる→排気の順：特許 US3679005A。本物の例では毎分40〜60回くらい（vulcanhammer.info のディーゼルハンマーの資料）。</sub> | [特許 US3679005A](https://patents.google.com/patent/US3679005A/en)<br>[vulcanhammer.info](https://vulcanhammer.info/diesel/) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [建設機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#build) | 圧砕機がかみ砕く<br><sub>空の間は速く、当たると強くなる弁のしくみと、閉じる時間（1.2秒の例）：メーカーの公式資料。</sub> | [メーカーの公式資料](https://www.cat.com/en_US/products/new/attachments/multi-processors/multi-processor-with-concrete-cutter-jaws/18564895.html) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [建設機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#build) | 振動ローラーで締め固める<br><sub>中の偏った重りが回って震えるしくみ：テキサス州交通局の手引き。本物の震えは幅が約0.25〜1mm、毎分1600〜3600回が目安で、目では見えない細かさです。</sub> | [テキサス州交通局の手引き](https://www.txdot.gov/manuals/mnt/pdm/flexible_pavement_construction/compaction-i1023495/compaction_equipment-i1051687.html) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [建設機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#build) | タワークレーンの荷振れと止め方<br><sub>指令を半周期ずらして2回に分け、揺れを打ち消す方法（ZV入力整形）：ニューヨーク州立大学バッファロー校の解説。</sub> | [ニューヨーク州立大学バッファロー校の解説](https://code.eng.buffalo.edu/tdf/papers/acc_tut.pdf) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [建設機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#build) | ポンプ車の腕が順にほどける<br><sub>押し出しの回数は最大で毎分21〜31回の例：ポンプ車の諸元表。見本は毎分約52回に速めています。</sub> | [ポンプ車の諸元表](https://www.conconow.com/services/concrete-pumping/pumps-belts/concos-putzmeister-56z-pump-specifications/) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [建設機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#build) | 跳ね橋が開いて船が通る<br><sub>おもりとつり合わせ、歯車で動かすしくみ：タワーブリッジの公式解説。見本の橋は架空の形です。</sub> | [タワーブリッジの公式解説](https://www.towerbridge.org.uk/stories/how-does-tower-bridge-work) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [建設機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#build) | ミキサー車のらせん羽根<br><sub>ふだんは毎分約1.5回転、速いときは毎分13回転。出すときは逆に回す：乗りものニュース。見本は速めて見せています。</sub> | [乗りものニュース](https://trafficnews.jp/post/95202/2) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [乗り物](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#vehicle) | でこぼこ道のサスペンション<br><sub>減衰の比 0.2〜0.4、車輪の揺れ 11〜13Hz という目安に合わせました。道の形と車の寸法は見本用です。</sub> | [車両の乗り心地の講義ノート（B. Mason、英語）](https://bamason2.github.io/ttc066-module/notes/Section_5.html) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [乗り物](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#vehicle) | トレーラーの内輪差<br><sub>タイヤが横すべりしない低速の式です。寸法は見本用で、実際の車とは差が出ます。</sub> | [米国運輸省 FHWA：トラックの大きさと重さの調査 第6章（英語）](https://www.fhwa.dot.gov/policy/otps/truck/wusr/chap06.cfm) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [乗り物](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#vehicle) | 貨物列車の連結の遊び<br><sub>本物の遊びは1か所で約5cm（資料により幅がある）です。見本は波が見えるように大きくしています。</sub> | [Slack action（Wikipedia、英語）](https://en.wikipedia.org/wiki/Slack_action)<br>[米国特許 6446820（連結の遊びの大きさの記述、英語）](https://patents.google.com/patent/US6446820B1/en) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [乗り物](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#vehicle) | 蒸気機関車のロッドと動輪<br><sub>左右90度のずれと、1回転4回の排気は資料のとおりです。弁の動きは形をそろえた近似で、寸法は見本用です。</sub> | [Quartering（DCCWiki、英語）](https://dccwiki.com/Quartering)<br>[Walschaerts valve gear（Wikipedia、英語）](https://en.wikipedia.org/wiki/Walschaerts_valve_gear) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [乗り物](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#vehicle) | 旅客機の脚の引き込み<br><sub>順番は資料に合わせました。秒数と形は見本用で、機種によってちがいます。</sub> | [米国特許 7475849（とびらと脚の動く順番、英語）](https://patents.google.com/patent/US7475849)<br>[Landing gear（Wikipedia、英語）](https://en.wikipedia.org/wiki/Landing_gear) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [乗り物](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#vehicle) | ヘリコプターのつり荷<br><sub>羽の回る速さと揺れの値は見本用です。荷物が機体を引き戻す力は省いています。</sub> | [香港理工大学：ヘリコプターの操縦のしくみ（英語）](https://www.polyu.edu.hk/aae/AAEVirtualLab/modules/rotorcraft/controls.html) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [乗り物](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#vehicle) | 船の横揺れと復元力<br><sub>船の断面だけの計算です。資料では、貨物船は6〜8秒、客船は12秒ほどで揺れるとされています。高い重心は、揺れがゆっくりな代わりに戻す力が弱く、安全という意味ではありません。</sub> | [Metacentric height（Wikipedia、英語）](https://en.wikipedia.org/wiki/Metacentric_height) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [乗り物](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#vehicle) | 自動運転の車が見ている点の世界<br><sub>仕様書の機種は64本・毎秒5〜20回転・縦26.9度です。見本は本数・角度・回転を変えています。人や車の見分けと「止まる」の判断は、答えを先に渡した作り物です。</sub> | [64本のレーザーを使うセンサーの仕様書（PDF、英語）](https://platformselect.autonomoustuff.com/wp-content/uploads/2019/05/HDL-64E_S3_whitelabel.pdf) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [リンクとカム](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#linkage) | 星型エンジンの棒の動き<br><sub>火が付く順番と、720°÷気筒の数の間かくを確かめました。大きさの比と弁の開く時期は、見本のために決めた値です。</sub> | [Radial engine（Wikipedia）](https://en.wikipedia.org/wiki/Radial_engine)<br>[Firing order（Wikipedia）](https://en.wikipedia.org/wiki/Firing_order) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [リンクとカム](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#linkage) | リンクの脚で歩く小屋<br><sub>棒の長さの比を確かめ、足先の通り道は計算して底がほぼ平らになることを見ました。</sub> | [Jansen's linkage（Wikipedia）](https://en.wikipedia.org/wiki/Jansen%27s_linkage) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [リンクとカム](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#linkage) | 早戻り（ゆっくり行って、すばやく戻る）<br><sub>240°と120°は、見本の長さの比（1：2）から計算した値です。比を変えると変わります。</sub> | [Quick return mechanism（Wikipedia）](https://en.wikipedia.org/wiki/Quick_return_mechanism) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [リンクとカム](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#linkage) | 円を直線に変えるリンク | [Peaucellier–Lipkin linkage（Wikipedia）](https://en.wikipedia.org/wiki/Peaucellier%E2%80%93Lipkin_linkage) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [リンクとカム](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#linkage) | 板の上の点がえがく曲線 | [Four-bar linkage（Wikipedia）](https://en.wikipedia.org/wiki/Four-bar_linkage)<br>[四節リンクの曲線の図集（Cedarville University）](https://kinematics.cedarville.edu/) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [リンクとカム](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#linkage) | カムの形が動きの楽譜になる | [Cams design（カルロス3世大学の講義資料）](https://ocw.uc3m.es/pluginfile.php/2605/mod_page/content/13/unit7_cams_design.pdf)<br>[Cam Followers for Automata（Cabaret Mechanical Theatre）](https://cabaret.co.uk/cam-followers-for-automata-dugs-tips-16/) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [リンクとカム](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#linkage) | ジェネバ機構の映写機（止まる・送る）<br><sub>4本みぞで「90°送り・270°停止」になること、映画の1コマは24分の1秒であることを確かめました。見本の速さは毎秒8コマまでです。</sub> | [Geneva drive（Wikipedia）](https://en.wikipedia.org/wiki/Geneva_drive)<br>[映写機のジェネバ機構の特許 US6183087B1](https://patents.google.com/patent/US6183087B1/en) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [リンクとカム](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#linkage) | くの字のはさみで開く球のランプ<br><sub>端の半径の式は、棒の長さが変わらない条件から自分で計算し、曲がりの角度が一定になることを確かめました。</sub> | [Hoberman mechanism（Wikipedia）](https://en.wikipedia.org/wiki/Hoberman_mechanism) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [歯車と時計](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#gear) | 遊星歯車：止める輪で変わる | [Planetary gear ratio calculations（woodgears.ca。歯数の関係と変速の計算）](https://woodgears.ca/gear/planetary.html) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [歯車と時計](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#gear) | 波動歯車：たわんで減速する | [Strain wave gearing（Wikipedia。歯数の差2枚と減速比）](https://en.wikipedia.org/wiki/Strain_wave_gearing) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [歯車と時計](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#gear) | 差動装置：曲がると左右がずれる | [Differential（Wikipedia。1つの軸の速さは、ほかの2つの平均）](https://en.wikipedia.org/wiki/Differential_(mechanical_device)) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [歯車と時計](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#gear) | 円でない歯車：切り紙の列 | [Non-circular gear（Wikipedia。軸の間が一定なら、半径の和も一定）](https://en.wikipedia.org/wiki/Non-circular_gear) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [歯車と時計](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#gear) | 振り子の刻み：止まる・押す・落ちる | [Escapement（Wikipedia。止め面と押す面、1715年ごろにグラハムが広めた）](https://en.wikipedia.org/wiki/Escapement) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [歯車と時計](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#gear) | 繰り上がりの連鎖：おもりが落ちる | [Pascaline（Wikipedia。おもりをためて落とす繰り上がり。見本は、その考え方を正面から見えるように組み替えたもの）](https://en.wikipedia.org/wiki/Pascaline) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [歯車と時計](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#gear) | トゥールビヨン：時計の心臓ごと回る | [Tourbillon（Wikipedia。止まった四番車とかご、1801年6月26日の特許）](https://en.wikipedia.org/wiki/Tourbillon)<br>[Escapement（Wikipedia。今の機械式は毎秒6〜8拍が多い）](https://en.wikipedia.org/wiki/Escapement) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [歯車と時計](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#gear) | 水車の時計：満ちて、外れて、1つ進む | [Su Song（Wikipedia。1088年の時計台、桶36個、下のてこ・くさり・上の止め）](https://en.wikipedia.org/wiki/Su_Song)<br>[Science Museum Group（水車の脱進の模型）](https://collection.sciencemuseumgroup.org.uk/objects/co894/scale-model-of-su-songs-water-balance-escapement) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [歯車と時計](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#gear) | オルゴール：ピンが歯をはじく | [Music box（Wikipedia。筒のピンとくしの歯）](https://en.wikipedia.org/wiki/Music_box)<br>[How a Mechanical Music Box Works（羽根の調速器）](https://musicboxattic.com/blog/how-a-mechanical-music-box-works) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [工場とロボット](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#factory) | 2台のロボットの受け渡し<br><sub>手首の解き方は資料の要約で確認。時間と大きさは見本のための値</sub> | [手首の3軸が1点で交わるロボットの解き方（NIST 技術報告 4928）](https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nistir4928.pdf) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [工場とロボット](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#factory) | コンベヤの合流と間隔の調整<br><sub>しくみの考え方だけを確認。速さと間隔は見本のための値</sub> | [複数の列から間隔をそろえて送り込む方法（米国特許 5,038,911）](https://patents.google.com/patent/US5038911A/en) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [工場とロボット](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#factory) | びんの充填とふた締めの回転台<br><sub>弁の数と速さはページで、間隔の式は検索結果の要約で確認</sub> | [Beer Brewing：びんの充填（弁の数と1分の本数）](https://beer-brewing.com/beer_brewing/beer_brewing_bottling/bottle_filling.htm)<br>[びんの充填機のくぼみの間隔 p＝πD/n（米国特許 12,269,726）](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12269726) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [工場とロボット](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#factory) | デルタロボットの高速仕分け<br><sub>速さと平行四辺形の役目は Wikipedia のページで確認（大学の資料は検索結果の要約まで）。角度の式は、手先までの棒の長さが変わらないことで確かめた</sub> | [Wikipedia「Delta robot」](https://en.wikipedia.org/wiki/Delta_robot)<br>[オハイオ大学：デルタロボットの運動学](https://people.ohio.edu/williams/html/PDF/DeltaKin.pdf) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [工場とロボット](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#factory) | 立体自動倉庫のクレーン<br><sub>検索結果の要約で確認。揺れの周期と減衰は見本のための値</sub> | [スタッカークレーンの速度制御方法（特開平8-324716）](https://patents.google.com/patent/JPH08324716A/ja)<br>[S字の加減速と残る揺れの論文（Robotica）](https://www.cambridge.org/core/product/0963736A0B2738179735FFDE4E7D1EFB/core-reader) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [工場とロボット](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#factory) | レーザーで切り抜く<br><sub>内側の穴を先に切ること・切り込みの役目を確認。速さは見本のための値</sub> | [ファイバーレーザー切断の手順の解説（Bodor）](https://www.bodor.com/en/blogs/fiber-laser-cutting-machine-operation-guide-yq.html) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [工場とロボット](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#factory) | 杼が走って布が織れる織機<br><sub>開く → 通す → 打つ の順は国立公園局のページで確認（記念館の資料は検索結果の要約まで）。時間は見やすいように遅くした値</sub> | [米国国立公園局「How Does Weaving Work?」](https://www.nps.gov/articles/000/how-does-weaving-work.htm)<br>[トヨタ産業技術記念館の展示資料（織機の動き）](https://www.tcmit.org/360virtual/archive-12/app/document/7.pdf) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [工場とロボット](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#factory) | 4色が重なる輪転印刷<br><sub>1時間の部数はページで、胴の並びは検索結果の要約で確認</sub> | [三菱重工機械システム：新聞輪転機の解説](https://www.mhi.com/jp/group/mhims/research/site/innovators/column_0002.html)<br>[imaging.org「How a Printing Press Works」](https://www.imaging.org/IST/IST/Resources/Tutorials/Printing_Press.aspx) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [工場とロボット](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#factory) | 四足ロボットが踏みとどまる<br><sub>止まれる点の式を確認。重さや押す強さは見本のための値</sub> | [四足ロボットの踏みとどまり（arXiv 2201.11928）](https://arxiv.org/abs/2201.11928) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [身近な機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#everyday) | 傘がぱんと開く骨組み<br><sub>支えの棒が水平を越えると、骨の弾力だけで開いたままになる、という説明を本文で確かめました。長さ・角度・速さは見本用に決めた値です。</sub> | [傘の特許（US 343,079）](https://patents.google.com/patent/US343079) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [身近な機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#everyday) | 端から順にかみ合うファスナー<br><sub>スライダーの中のY字の道が、動かす向きによって歯を合わせたり分けたりすることを本文で確かめました。くさびの形・寸法・速さは見本用です。</sub> | [Wikipedia（Zipper）](https://en.wikipedia.org/wiki/Zipper) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [身近な機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#everyday) | 押すたびに一段回るノック式ペン<br><sub>つめが3つ・120度おきであること、回転子が外側の筒の「高さの違う溝」に交互に収まることを本文で確かめました。1回60度・斜面の形・速さは、その形から見本用に決めた値で、製品によって違います。</sub> | [MONOist（ノック式ボールペンの仕組み）](https://monoist.itmedia.co.jp/mn/articles/2410/15/news013_2.html)<br>[MONOist（外カムと回転子の動き）](https://monoist.itmedia.co.jp/mn/articles/2003/16/news007_2.html) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [身近な機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#everyday) | かぎで一直線にそろうピン錠<br><sub>合うかぎではピンの切れ目が境目にそろって筒が回り、ちがうかぎではピンが境目をまたいで回らないことを本文で確かめました。ピンの本数・長さは見本用です。</sub> | [Wikipedia（Pin tumbler lock）](https://en.wikipedia.org/wiki/Pin_tumbler_lock) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [身近な機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#everyday) | 絞り羽根とボケの大きさ<br><sub>F値が口径と焦点距離で決まること、回る環のピンで羽根が動くこと、羽根が奇数なら光の筋は2倍の本数になることを本文で確かめました。特許ではピンが環の側・溝が羽根の側にあり、見本とは逆です。写真は計算で描いた絵で、ぼけの量は見本用です。</sub> | [キヤノン（F値）](https://personal.canon.jp/articles/beginner/glossary/f-chi)<br>[絞り装置の特許（US 6,867,932）](https://patents.google.com/patent/US6867932)<br>[Wikipedia（Diffraction spike）](https://en.wikipedia.org/wiki/Diffraction_spike) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [身近な機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#everyday) | 鍵盤が投げるピアノのハンマー<br><sub>本物は、ハンマーが動く距離が約45〜47mm、手を放すのが弦の手前1〜3mmです。鍵盤の沈みは約10mm（たて型ピアノの目安）。見本は、くり返し打つための部品を省き、手を放す距離とてこの比（本物は、上の数字から約5倍）を見やすく変えています。</sub> | [スウェーデン王立工科大学（ピアノの打鍵の講義）](https://www.speech.kth.se/music/5_lectures/askenflt/timing.html)<br>[Mechanical Music Digest（調整の目安）](https://www.mmdigest.com/archives/Digests/201002/2010.02.15.07.html) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [身近な機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#everyday) | 平らから階段に変わるエスカレーター<br><sub>前の車輪と後ろの車輪が別のレールを走ること、乗り口で段が平らになること、30度・毎秒0.5mの例を本文で確かめました。人の大きさや段の形は見本用です。</sub> | [Designing Buildings（エスカレーターの部品）](https://www.designingbuildings.co.uk/wiki/Escalator_components)<br>[南カリフォルニア大学 Illumin（エスカレーター）](https://illumin.usc.edu/?p=4426) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [身近な機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#everyday) | 糸の輪がくぐるミシンの縫い目<br><sub>かまの先が上糸の輪をすくい、下糸の入れもののまわりを1周させ、糸を引く腕が引き上げることと、かまの軸が下の軸の2倍で回ることを本文で確かめました。下の軸が針と同じ回数だけ回ることは、多くの機種での形として置いたものです。動き出しの割合（%）は見本用に決めた値です。</sub> | [Wikipedia（Rotary hook）](https://en.wikipedia.org/wiki/Rotary_hook)<br>[Wikipedia（Lockstitch）](https://en.wikipedia.org/wiki/Lockstitch)<br>[ミシンの釜の特許（実開平7-37065）](https://patents.google.com/patent/JPH0737065U/ja) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [身近な機械](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#everyday) | 片寄って暴れる洗濯機の脱水<br><sub>片寄ったまま回すと、揺れやすい速さを越えられず内側の槽が外側の槽に当たることがあること、揺れやすい速さの例が1分に約120〜250回転であることを確かめました（特許は長いため一部だけ）。見本では外の槽が箱に当たる形にし、速さは見やすく決めた値です。</sub> | [洗濯機の制御の特許（US 5,325,677）](https://patents.google.com/patent/US5325677)<br>[洗濯機の振動検知の特許（US 8,918,936）](https://patents.google.com/patent/US8918936) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [UIに生かす](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#ui) | 星図の板が六つに割れる接眼窓<br><sub>天体の方角と高さ、星の位置は、北緯36度・10月17日の各時刻で簡易計算した値です（数度の誤差があります）。観測の案内には使わないでください。</sub> | [ほしぞら情報 2026年10月（国立天文台）：上弦は19日、土星は宵に東の空](https://www.nao.ac.jp/astro/sky/2026/10.html) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [UIに生かす](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#ui) | つり合いおもりで入れ替わる時刻カード | [Funicular（Wikipedia）](https://en.wikipedia.org/wiki/Funicular) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [UIに生かす](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#ui) | 転てつ機のように道が開く送り方タブ<br><sub>動かす・鍵をかける・確かめる、の考え方を借りました。秒数は画面用に短くしています。</sub> | [EN 13232-4 の解説（Railway News）](https://railwaynews.net/?p=253853) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [UIに生かす](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#ui) | つめ車で1段ずつ進む点検表 | [Ratchet (device)（Wikipedia）](https://en.wikipedia.org/wiki/Ratchet_(device))<br>[Other Mechanisms（カーネギーメロン大学）：送り爪と、戻りを止める爪](https://www.cs.cmu.edu/~rapidproto/mechanisms/chpt8.html) | 2026年12月23日 | 2027年6月23日 |
| 機械の動き | [UIに生かす](https://atsuyak-sys.github.io/VibeCodingDictionary/motion-machines.html#ui) | 油圧で押し開くアコーディオン | [Progressive cushioning for hydraulic cylinders（Power & Motion）：終わりは約10％の速さまで絞る](https://www.powermotiontech.com/cylinders-actuators/progressive-cushioning-hydraulic-cylinders)<br>[Is Going Gray Good for HMIs?（Automation World）：灰色の地と、異常だけの色](https://www.automationworld.com/article/technologies/hmi-software/great-graphics-debate-going-gray-good-hmis) | 2026年12月23日 | 2027年6月23日 |
