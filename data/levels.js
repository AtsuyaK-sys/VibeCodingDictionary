/* =========================================================
   項目の段階（初心者向け／発展）
   各辞典のページで assets/dict.js のすぐ後に読み込む。決め方のしくみは assets/dict.js の「項目の段階」。

   段階は 'basic'（初心者向け）か 'adv'（発展）。項目ごとに、上から順に最初に当てはまったもので決まる。
     1. 項目に直接書いた level（data/*.js の { name, …, level:'adv' }）
     2. 下の dicts の items（項目の名前 → 段階。表の行は 1 列目の文字）
     3. 項目の札（tags）が rules.basicTags のどれか → 初心者向け
     4. dicts の sections（'タブのid/節の題名' → 段階）。節に直接 level を書いてもよい
     5. dicts の tabs（タブのid → 段階）。タブに直接 level を書いてもよい
     6. dicts の all（その辞典の全部）
     7. 節の題名が rules.advTitle に当たる → 発展、rules.basicTitle に当たる → 初心者向け
     （dicts の default があれば、ここで決まらなかった項目はその段階。8・9 は使わない）
     8. 辞典の最初のタブ、各タブ（「第N章」の見出しがあれば各章）の最初の節 → 初心者向け
     9. どれにも当たらない → 発展

   新しい項目を足すとき: ふつうは何も書かなくてよい（上の規則で決まる）。
     規則の結果が合わないときだけ、項目に level を書くか、下の items に足す。
   新しい辞典を足すとき: 何も書かなければ規則だけで決まる。
     node tools/check.js が辞典ごとの件数を出すので、偏っていたら tabs・sections で直す。
   名前や題名を変えたら: 下の指定が当たらなくなると node tools/check.js が知らせる。
   ========================================================= */
window.VD_LEVELS = {
  rules: {
    basicTags: ['最重要', '基本', '最頻出', '必須'],
    advTitle: /もう少し|くわしく|詳しく|応用|発展|上級|高度|深掘り|さらに|ほかにも|ほかの|その他/,
    basicTitle: /基本|基礎|はじめ|まず|入門|最初|体験|触って|動かして|試して|使い方|注意|よくある/,
    chapterTitle: /^第\s*\d+\s*章/,
  },
  /* 辞典ごとの指定（ファイル名 → { all, default, tabs, sections, items }）。書いていない辞典は、上の規則だけで決まる */
  dicts: {
    /* ===== 本編 ===== */
    'start.html': { all:'basic' },
    'prompts.html': {
      sections: { 'debug/症状別の頼み方':'basic', 'debug/理解するための質問':'basic', 'tool/便利なひとこと集':'basic' },
    },
    'ai-workflow.html': {
      sections: { 'quality/公開前に手で確かめること':'basic', 'templates/AIへの依頼':'basic' },
    },
    'ai-agents.html': {
      tabs: { hooks:'adv', subagents:'adv', auto:'adv' },
      sections: { 'perm/つねに守ること':'basic', 'skills/スキルの書き方と使い方':'adv' },
    },
    'ai-tools.html': {
      sections: { 'coding/エディタ型（IDE）':'basic' },
    },
    'glossary.html': {
      sections: { 'devflow/Git・GitHub':'basic' },
      items: { 'UI と UX':'basic', '余白（マージン・パディング）':'basic', 'ブレークポイント':'basic', 'ダークモード':'basic', '認証／認可':'basic', 'テスト':'basic', 'デバッグ':'basic',
        'フィッシング':'basic', 'APIキーの漏えい':'basic', '個人情報':'basic', '平均と中央値':'basic',
        'AI':'basic', 'CSS':'basic', 'CSV':'basic', 'DB':'basic', 'HTML':'basic', 'HTTP(S)':'basic', 'JS / TS':'basic', 'LLM':'basic', 'UI / UX':'basic', 'URL':'basic' },
    },
    'errors.html': {
      sections: { 'read/エラー文の読み方のコツ':'basic', 'js/エラーは出ないけどおかしい':'basic', 'css/崩れたときの調べ方':'basic' },
      items: { '201':'adv', '204':'adv', '302 / 307':'adv', '304':'adv', '405':'adv', '408':'adv', '409':'adv', '413':'adv', '415':'adv', '422':'adv', '502':'adv', '504':'adv', '529 など':'adv' },
    },
    'web-design.html': {
      sections: { 'svg/絵と字に、手ざわりを出す（SVGフィルター）':'adv' },
      items: { 'くり返しの間に休む':'basic', '動きを重ねる（translate・rotate・scale）':'basic', '2枚目の写真に替わる商品':'basic', '横に並んだ写真が伸びる':'basic', '前と後を比べるつまみ':'basic',
        '続きがある側だけ影が付く':'basic', '帯が通った後に文字が出る':'basic', '二重のふちの文字（袋文字）':'basic', '和柄（青海波・麻の葉・七宝）':'basic', '木漏れ日（ゆれる葉の影）':'basic',
        '節の区切りの形（波・斜め・山形）':'basic', 'ぼやけた写真が、はっきりする（ブラーアップ）':'basic', 'いま何をしているかを言う待ち画面':'basic', '読めなかった時の「もう一度」':'basic', '写真だけ、画面いっぱいに出る（フルブリード）':'basic',
        '画面いっぱいに開くメニュー':'basic', '見出しの列が残る、比べる表（横スクロール）':'basic', '写真が流れて、買う欄が付いてくる':'basic', 'CSSカウンター（番号を自動で付ける）':'basic',
        '写真がゆっくり寄る（ケン・バーンズ）':'basic', '罫線・題・本文の順に、幕が開く':'basic', '虫めがねで、細部を見る':'basic', '乗せた行だけ開いて、写真が出る一覧':'basic',
        '大きな題が縮んで、左上に残る':'basic', '残り何分で読み終わるか':'basic', 'くり返す縁取りの文字（エコー）':'basic', '字間が縮みながら現れる（トラッキング）':'basic', '1字だけ書体を替えた見出し':'basic',
        '写真を2色にそろえる（デュオトーン）':'basic', '曲線に沿って並ぶ文字':'basic', '押すと説明が出る図':'basic', '流れる点線で、つながりを見せる':'basic', '1つの絵を、色ちがいで使い回す':'basic',
        '画面いっぱいの数字の幕開け（0から100）':'basic', '細い線がのびて、輪になる待ち':'basic', '行だけの作品一覧（インデックス型）':'basic', '文字だけの最初の画面':'basic', '写真を裁ち落とした見開き':'basic',
        'light-dark()（明るい画面と暗い画面の色を、1行で書く）':'basic', '1つだけ開く、よくある質問（details の name）':'basic', 'scrollbar-color（スクロールバーを、店の色にする）':'basic', '@media print（印刷すると、紙向きに変わる）':'basic' },
    },
    'ui-components.html': {
      tabs: { complex:'adv' },
      sections: { 'nav/ページ内・階層の移動':'basic', 'display/小さな表示部品':'basic', 'overlay/お知らせ・フィードバック':'basic', 'lib/よく使われるUIライブラリ':'adv' },
      items: { '両はしを動かして、値段の範囲をしぼる':'basic', '色とサイズの見本から選ぶ':'basic', 'お知らせの一覧（ベルと未読の数）':'basic', '大きく開くメニュー（メガメニュー）':'basic' },
    },
    'color-typography.html': {
      tabs: { wairo:'adv' },
      items: { '明るさをそろえて、色を選ぶ（OKLCH）':'adv', '地の色で、字の色が決まる（contrast-color）':'adv', '最初の1字を大きくする（ドロップキャップ）':'basic', '「の」「は」だけ小さくする見出し':'basic', '新聞のように、段に分ける（段組み）':'basic' },
    },
    'dataviz.html': {
      items: { '2つの時点の差を、線で結ぶ（ダンベルチャート）':'basic', '5つの面をくらべる（レーダーチャート）':'basic', '作業の重なりを見せる（ガントチャート）':'basic', '絵の数で見せる（アイソタイプ）':'basic' },
    },
    'ux-writing.html': {
      sections: { 'buttons/よく使う言葉の言い換え':'basic', 'errors/状況別のエラーの文例':'basic' },
    },
    'python.html': {
      sections: { 'trouble/調べ方':'basic' },
    },
    'tech-stack.html': {
      sections: { 'app/スマホアプリ':'adv', 'viz/グラフ':'adv', 'util/データ・ファイル':'adv' },
    },
    'resources.html': {
      sections: { 'illust/日本のイラスト素材':'basic' },
    },
    /* ===== 支える知識 ===== */
    'code-reading.html': {
      sections: { 'review/あやしいサインと確かめ方':'basic' },
    },
    'git-terminal.html': {
      sections: { 'undo/困ったときの逆引き':'basic' },
    },
    'security.html': {
      sections: { 'auth/認証の用語と注意点':'adv', 'ops/アカウントを守る':'basic', 'ops/公開前':'basic' },
    },
    'licenses.html': {
      sections: { 'mine/付けるときの言葉と注意':'adv' },
    },
    /* ===== 別冊 ===== */
    'ai-daily.html': {
      sections: { 'safe/会話の扱いの設定（2026年11月時点の一般的な形）':'basic' },
    },
    'ai-basics.html': {
      sections: { 'llm/なぜ間違えるのか・どう防ぐか':'basic', 'risk/リスクと対策の早見表':'basic' },
    },
    'spreadsheet.html': {
      sections: { 'calc/よく使う集計・条件の関数':'basic' },
    },
    // 語彙の表が多いので、規則の「最初の節」は使わず、まず使う語彙の節だけを初心者向けにする
    'image-prompts.html': {
      default: 'adv',
      sections: {
        'start/第1節 推奨設定（公式のサンプルコードより）':'basic',
        'person/第1節 人数と構成':'basic', 'person/第1節 髪の長さ':'basic', 'person/第1節 基本の表情':'basic', 'person/第1節 カジュアル系':'basic', 'person/第1節 全身の基本姿勢':'basic',
        'scene/第1節 シンプル背景・スタジオ背景':'basic', 'scene/第1節 天候':'basic', 'scene/第3節 時間帯':'basic',
        'light/第1節 自然光':'basic',
        'camera/第1章 ショットサイズ（被写体の大きさ）':'basic', 'camera/第2章 カメラアングル（視点の高さと向き）':'basic', 'camera/第4章 構図技法':'basic',
        'style/第1章 写真スタイル':'basic', 'style/第3章 イラスト・アニメ・漫画':'basic',
        'mood/第1節 明るい・穏やかなムード':'basic',
        'edit/第1節 基本の動詞':'basic',
        'quality/第1章 品質・ディテールを示す語彙':'basic', 'quality/第1節 否定を肯定に言い換える早見表':'basic', 'quality/第1節 トラブルシューティング早見表':'basic',
        'templates/Web・アプリで使う作例（12種）':'basic',
      },
    },
    /* ===== その他 ===== */
    'ai-map.html': { all:'basic' },
    'stories.html': {
      sections: { 'ai/困ったときの直し方':'basic' },
    },
  },
};
