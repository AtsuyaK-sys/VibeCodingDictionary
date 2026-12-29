/* =========================================================
   Vibe Coding 辞典 — 共通スクリプト
   使い方: 各ページで VD.render({ ...辞典データ... }) を呼ぶ。

   辞典データの形:
   {
     id, title, en, icon, accent, lead,
     howto: [[見出し, 説明], ...]           // 任意
     tabs: [{
       id, label, intro,
       sections: [{
         title, note, layout: 'cards' | 'cards lg' | 'rows',
         custom: (el) => {},                  // 任意: 自由なHTMLを描画
         table: { head:[...], rows:[[...]] }, // 任意: 表
         items: [{
           name, en, desc, tags:[...],
           demo: 'HTML', init: (el) => cleanupFn, h: 170, stage: 'free', hint, replay:false, wide,
           prompt: '文字列' | ['複数'], code: '...', codeLabel,
           meta: [[ラベル, 値], ...], url, links:[[文字, URL]],
           try: { url, image, imageFrom: (json)=>url, label }
           level: 'basic' | 'adv',               // 任意: 段階（書かなければ data/levels.js の規則で決まる）
         }]
       }]
     }]
   }
   ========================================================= */
(function(){
'use strict';

/* ---- 更新日（フッターに出す日付は、ここ1か所で管理する） ---- */
const UPDATED = '2026年12月15日';
const REPO = 'https://github.com/AtsuyaK-sys/VibeCodingDictionary';
const REPORT_URL = REPO + '/issues/new?template=mistake.yml';

/* ---- テーマ（ページ描画前に適用してちらつきを防ぐ） ---- */
const THEME_KEY = 'vd-theme';
try{
  const t = localStorage.getItem(THEME_KEY);
  if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
}catch(e){}

/* ---- 文字に使う色（コントラスト 4.5:1 以上） ----
   辞典の色をそのまま文字に使うと読みにくいことがあるので、明るい画面では暗く、暗い画面では明るく寄せた値を作る。
   tone(色) → { l, d, inkL, inkD }。l・d は文字にも使える色、inkL・inkD はその色の上に置く文字の色。 */
const hexRGB = (c) => { c = String(c).replace('#', ''); if (c.length === 3) c = c.replace(/./g, '$&$&'); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
const toHex = (rgb) => '#' + rgb.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const luminance = (c) => { const [r, g, b] = hexRGB(c).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const mixHex = (a, b, t) => { const x = hexRGB(a), y = hexRGB(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };
// 明るい画面・暗い画面で使う背景（学習の段階で背景を選び直す分も含める）
const BG_LIGHT = ['#ffffff', '#f6f5f1', '#f7f8fa', '#fbfaf7', '#f3f5f7'], BG_DARK = ['#16171b', '#0e0f12', '#121417', '#1b1c21', '#15181c', '#1b1f24', '#20252b'];
function readable(color, bgs, toward){
  for (let t = 0; t <= 1.0001; t += .03){
    const c = mixHex(color, toward, t), soft = bgs.map(b => mixHex(b, color, .12));
    if (bgs.concat(soft).every(b => contrast(c, b) >= 4.6)) return c;
  }
  return toward === '#000000' ? '#000000' : '#ffffff';
}
const TONES = {};
function tone(color){
  if (TONES[color]) return TONES[color];
  const l = readable(color, BG_LIGHT, '#000000'), d = readable(color, BG_DARK, '#ffffff');
  const ink = (bg) => contrast('#ffffff', bg) >= 4.5 ? '#ffffff' : '#111114';
  return (TONES[color] = { l, d, inkL: ink(l), inkD: ink(d) });
}
// style 属性に書く文字列。name が 'c' なら --c-l / --c-d / --c-ink-l / --c-ink-d（dict.css が画面の明暗で --c と --c-ink を選ぶ）
function toneStyle(color, name){ const t = tone(color), n = name || 'c'; return `--${n}-l:${t.l};--${n}-d:${t.d};--${n}-ink-l:${t.inkL};--${n}-ink-d:${t.inkD}`; }
function setAccent(color){
  const t = tone(color), st = document.documentElement.style;
  st.setProperty('--accent-l', t.l); st.setProperty('--accent-d', t.d);
  st.setProperty('--accent-ink-l', t.inkL); st.setProperty('--accent-ink-d', t.inkD);
}

/* ---- 表紙（assets/covers.js） ----
   coverOf(ファイル名) … その辞典の表紙 { g, i, a, t, art }。無ければ null
   cover(ファイル名)   … 表紙の要素。一覧・関連する辞典・次の1冊で使う（題名は飾りなので読み上げない。リンクの側に名前を付ける）
   paint()             … このページの色を決める。ふだんは表紙の色、学習コースの「直す前」を見ている間だけ前の色 */
const coverOf = (file) => (window.VD_COVERS || {})[String(file || '').split(/[?#]/)[0].replace(/\.html$/, '')] || null;
const artOf = (c) => `<svg viewBox="0 0 400 400" aria-hidden="true" focusable="false">${c.art}</svg>`;
function cover(file, noTitle){
  const c = coverOf(file); if (!c) return null;
  const len = Math.max(...c.t.map(x => [...x].reduce((n, ch) => n + (ch.charCodeAt(0) > 255 ? 1 : /[A-Z]/.test(ch) ? .72 : .58), 0)));
  return h('span', { class:'vd-cv' + (noTitle ? ' no-t' : ''), 'aria-hidden':'true', style:`--g:${c.g};--i:${c.i};--s:${Math.min(c.t.length > 1 ? 13.5 : 16, 86 / len).toFixed(2)}cqw`, html:(noTitle ? '' : `<span class="vd-cv-t">${c.t.map(x => `<span>${x}</span>`).join('')}</span>`) + artOf(c) });
}
// 題名のかっこ書き（例：動きの計算辞典（数学・物理））は、小さく次の行へ
// 題名の折り返しは、ことばの切れ目でだけ起きるようにする（「指／示文」「辞／典」のように割れない）
const cutTitle = (t) => t.split(/(?<=・)|(?<=[^・]の)(?!・)|(?<=AIで)|(?=活用辞典|指示文|通信辞典|辞典$|表現集$)/).flatMap((x, i) => i ? [h('wbr'), x] : [x]);
// 項目の名前：長いカタカナのすぐ後ろの漢字の前でも折り返せるようにする（「インジェクショ／ン対策」と割れない）
// 短いかっこ書きは、途中で割らずに、まとめて次の行へ（「（オーバーレ／イ）」と割れない）
const keepKakko = (t) => t.replace(/<[^>]*>|（[^（）<>]{2,12}）/g, (all) => all[0] === '（' ? `<span class="np">${all}</span>` : all);
// 見出しが「短い言葉（かっこ書き）」の形なら、かっこの前で折る
const cutSec = (t) => keepKakko(t).replace(/^([^<（]{2,12})(?=<span class="np">（[^<]*<\/span>$)/, '<span class="np">$1</span>');
const cutName = (t) => keepKakko(t).replace(/<[^>]*>|([ァ-ヶー]{6,})(?=[一-龠])/g, (all, k) => k ? k + '<wbr>' : all);
const titleParts = (t) => { const m = /^(.+?)（(.+)）$/.exec(t); return m ? [...cutTitle(m[1]), h('span', { class:'h-sub' }, m[2])] : cutTitle(t); };
let pageAccent = null;
function paint(){
  const root = document.documentElement, c = root.dataset.look === 'before' ? null : coverOf(location.pathname.split('/').pop());
  if (c) root.setAttribute('data-cover', c.g === '#1f2328' ? 'sumi' : ''); else root.removeAttribute('data-cover');   // 墨の表紙は、暗い画面で目次の「今いる所」に線を足す
  ['g', 'i'].forEach(k => c ? root.style.setProperty('--' + k, c[k]) : root.style.removeProperty('--' + k));
  const a = c ? c.a : pageAccent; if (a) setAccent(a);
  const m = document.querySelector('meta[name="theme-color"]'); if (m && c) m.content = c.g;
}

/* ---- 辞典の一覧（ポータル・メニュー共通） ---- */
/* 辞典の4つの区分。どの区分に入るかは、辞典の group（分野）で決まる。
   main  … AIに作ってもらうとき、その場で使う「名前・見本・頼み方」
   base  … できたものを理解し、安全に公開するための知識
   extra … バイブコーディングから離れて、単独で使うテーマの語彙（別冊）
   other … 語彙の辞典ではなく、AIで仕事や暮らしの用事を進める手順（その他） */
const PARTS = [
  { id:'main', mark:'①', label:'本編', name:'バイブコーディング辞典', color:'#6d4cff', what:'AIに作ってもらうとき、<b>その場で使う名前・見本・頼み方</b>を探す場所です。', act:'見本を触る → 名前を選ぶ → 指示文をコピーして頼む', who:'作りたいものがある人は、まずここ', groups:['入口', '頼み方と進め方', '見た目と言葉', '作るもの・使う部品', '動きと3Dの表現集'] },
  { id:'base', mark:'②', label:'支える知識', name:'理解して、安全に公開する', color:'#0f766e', what:'AIが作ったものを<b>理解し、確かめ、安全に公開する</b>ための知識を学ぶ場所です。', act:'しくみを試す → できたものを点検する → 公開する', who:'本編で作り始めて、必要になったら', groups:['コードとしくみを理解する', 'データ・環境・安全', '確かめて公開する', 'お金と権利'] },
  { id:'extra', mark:'③', label:'別冊', name:'バイブコーディング以外のテーマ', color:'#b45309', what:'バイブコーディング（AIにソフトを作ってもらうこと）から<b>離れたテーマ</b>です。それだけで使えます。', act:'仕事・学び・画像や動画作りなど、必要なテーマだけ読む', who:'ソフトを作らない人も使えます。本編を進めるだけなら読まなくてかまいません', groups:['AIを知る・使う', '仕事とチーム', '画像・動画を作る'] },
  { id:'other', mark:'④', label:'その他', name:'AIで用事を進める手順', color:'#475569', what:'言葉（語彙）を調べる辞典ではなく、AIで<b>仕事・学び・暮らしの用事を実際に進める手順</b>をまとめた場所です。', act:'やりたい用事を探す → 手順と見本を試す → 頼み方をコピーする', who:'ソフトを作らない人も使えます。語彙を調べるだけなら読まなくてかまいません', groups:['AIで用事を進める'] },
];
const GROUPS = PARTS.flatMap(p => p.groups);
const partOf = (d) => d && PARTS.find(p => p.groups.includes(d.group));
const dictOf = (file) => DICTS.find(d => d.file === String(file).split(/[#?]/)[0]);
const DICTS = [
  /* ===== 本編 ===== */
  { file:'start.html',            icon:'🔰', group:'入口', accent:'#16a34a', title:'はじめてガイド', short:'はじめてガイド', desc:'はじめての人の入口。バイブコーディングの流れ、作りたいもの別の読む順番、最初の1時間と指示文メーカー、まず覚える言葉、つまずいたときの対処、辞典の地図。', when:'はじめて使う・何から読むか分からない', use:'流れをつかみ、作りたいものに合う読む順番を決める', learn:5 },
  { file:'prompts.html',          icon:'❝', group:'頼み方と進め方', accent:'#d97706', title:'バイブコーディング指示文辞典', short:'指示文テンプレ', desc:'作成依頼・修正依頼・デバッグ・デザイン指示・品質要求の伝え方テンプレート集。', when:'AIへの頼み方の型がほしい', use:'作成・修正・デバッグの指示文を選んでコピーする', learn:5 },
  { file:'showcase.html', icon:'▣', group:'頼み方と進め方', accent:'#2b5f8a', title:'実践例集', short:'実践例集', desc:'お店の予約、毎日の道具、読み物、催し、教材、数の見守り、仕事の画面、会社のサイト。いくつもの辞典の要素を組み合わせて1つの画面を作り、骨組みから完成までの段階と、段階ごとにAIへ送る文をまとめました。', when:'要素を組み合わせて、画面をまるごと頼みたい', use:'完成した画面を選び、段階ごとの文を写して、下線の所を自分の題材に替える' },
  { file:'ai-workflow.html',      icon:'▤', group:'頼み方と進め方', accent:'#0d9488', title:'要件定義・AI開発の進め方辞典', short:'要件定義・AI開発の進め方', desc:'1枚企画書・要件・画面設計・タスク分解、AIとの開発サイクル、CLAUDE.md とエージェントの使いこなし、テスト、テンプレート集。', when:'作るものが決まっていない・進め方を知りたい', use:'作るものを1枚にまとめ、AIとの開発の回し方を決める', learn:5 },
  { file:'ai-agents.html',        icon:'🤖', group:'頼み方と進め方', accent:'#a61e4d', title:'AIエージェント活用辞典', short:'AIエージェント活用', desc:'Claude Code などのAIエージェントを使いこなす辞典。動くしくみ、CLAUDE.md の置き場所、権限と安全、MCP、スキルとプラグイン、フック、サブエージェントと並行作業、自動で動かす、ブラウザ操作、困ったとき。設定を書くとその場で判定。', when:'AIエージェントにもっと任せたい', use:'権限・フック・スキルなどの設定を試し、設定ファイルと指示文をコピーする', learn:5 },
  { file:'ai-tools.html',         icon:'✧', group:'頼み方と進め方', accent:'#9333ea', title:'AIツール・モデル辞典', short:'AIツール', desc:'コーディングAI、LLM、画像・動画・音声生成AI、ローカルAI、AI機能の組み込み方。', when:'どのAIツールを使うか選びたい', use:'目的に合うコーディングAI・生成AIを選ぶ', learn:5 },
  { file:'glossary.html',         icon:'≡', group:'頼み方と進め方', accent:'#0369a1', title:'開発用語辞典', short:'開発用語', desc:'非エンジニアがAIと会話するための基本用語。Web・データ・Git・インフラ・AI用語。', when:'分からない言葉が出てきた', use:'言葉の意味を調べ、AIに正しい名前で伝える', learn:5 },
  { file:'errors.html',           icon:'⚠', group:'頼み方と進め方', accent:'#dc2626', title:'エラー・トラブル辞典', short:'エラー対処', desc:'よく出るエラーの意味と原因、AIへの伝え方。HTTPステータスコード一覧付き。', when:'エラーが出た・動かない', use:'エラーの意味を調べ、AIに原因と直しを頼む', learn:5 },
  { file:'web-design.html',       icon:'✦', group:'見た目と言葉', accent:'#6d4cff', title:'Webデザイン・アニメーション辞典', short:'Webデザイン・アニメ', desc:'デザインスタイル、レイアウト、CSSアニメーション、ホバー、スクロール演出、テキスト・背景エフェクト、SVG・Canvas、新しいCSS、ローディング、イージングを実際に動かして確認。', when:'デザインの雰囲気を伝えたい', use:'スタイルや演出の見本から、伝える名前を選ぶ', learn:5 },
  { file:'ui-components.html',    icon:'▣', group:'見た目と言葉', accent:'#0f8b8d', title:'UIコンポーネント辞典', short:'UIコンポーネント', desc:'ボタン、フォーム、ナビ、モーダル、トースト、テーブル、スマホのボトムシートやスワイプ、値段の範囲、メガメニュー、カレンダー・カンバン・チャット…画面部品の正式名称と動く見本。', when:'画面の部品の名前を知りたい', use:'動く部品を触って、正式な名前で頼む', learn:5 },
  { file:'mobile-ui.html',        icon:'📱', group:'見た目と言葉', accent:'#9a3412', title:'スマホUI・レスポンシブ辞典', short:'スマホUI・レスポンシブ', desc:'画面の数え方、幅に合わせる道具、並べ方の変え方、画像と文字、押せる大きさ、スワイプ、キーボード、画面の端、確かめ方。幅を動かすと本物のページがその場で切り替わる。', when:'スマホで見やすく・押しやすくしたい', use:'幅や大きさを動かして、スマホ向けの直し方を頼む', learn:5 },
  { file:'color-typography.html', icon:'◐', group:'見た目と言葉', accent:'#e2562b', title:'配色・タイポグラフィ辞典', short:'配色・フォント', desc:'配色理論、雰囲気別パレット、グラデーション、日本語/欧文フォント、縦中横や段組みなどの文字組み、余白・影・角丸のスケール。', when:'色やフォントを決めたい', use:'配色と書体を見比べて選び、値ごと伝える', learn:5 },
  { file:'motion.html',           icon:'◉', group:'見た目と言葉', accent:'#c026d3', title:'モーション・インタラクション辞典', short:'モーション・操作感', desc:'押す・切り替える・現れる・画面が移る・スクロールするときの動きと、ずっと動く表示。Xで話題の演出、CSS／JSで作る遊び心のあるおもちゃ、気持ちよく見せる調整のコツまで触って確認。', when:'動きを付けたい・気持ちよくしたい', use:'動きを触って選び、名前と秒数で頼む', learn:5 },
  { file:'ux-writing.html',       icon:'✎', group:'見た目と言葉', accent:'#db2777', title:'UXライティング辞典', short:'UXライティング', desc:'ボタン・ラベル・エラー・空の状態・通知の文言、トーンと敬語、日本語の表記ゆれチェッカー、多言語化、AIへの文言の頼み方。', when:'ボタンやエラーの言葉を整えたい', use:'画面の文言の型を選び、AIに書き直しを頼む', learn:5 },
  { file:'dataviz.html',          icon:'▥', group:'見た目と言葉', accent:'#2a78d6', title:'グラフ・データ可視化辞典', short:'グラフ・データ可視化', desc:'目的別のグラフの選び方、基本のグラフ、2軸・虹色などの失敗と直し方、操作できるグラフ、人口ピラミッドやガントチャート、ダッシュボードとKPI、データの準備、ライブラリ、地図。', when:'グラフや表で見せたい', use:'目的に合うグラフを選び、作り方を頼む', learn:5 },
  { file:'game-dev.html',         icon:'◆', group:'作るもの・使う部品', accent:'#2f9e44', title:'ゲーム制作辞典', short:'ゲーム制作', desc:'ジャンル、メカニクス、手触り演出（ジュース）、敵の動き・セーブ・HUD・ステージ作りの実装パターン、物理・当たり判定をCanvasで動かして確認。', when:'ゲームを作りたい', use:'しくみと手触りを動かして選び、ゲームの作成を頼む', learn:5 },
  { file:'3d.html',               icon:'⬢', group:'作るもの・使う部品', accent:'#7c3aed', title:'3D・WebGL・シェーダー辞典', short:'3D・WebGL・シェーダー', desc:'シーン・カメラ・ライト、PBRの質感、光と影、カメラ操作とクリック判定、シェーダーの遊び場、写真をゆがめる・ほどく演出、3Dモデルの軽量化、性能、商品ビューア。three.jsで実際に動かして確認。', when:'3Dを使いたい', use:'形・光・動きの見本から、3D表現を選んで頼む', learn:5 },
  { file:'sound.html',            icon:'♪', group:'作るもの・使う部品', accent:'#c2410c', title:'サウンド・効果音辞典', short:'サウンド・効果音', desc:'その場で鳴らせる効果音・波形・和音・音階・BPM、BGMジャンル語彙、音響用語、Web Audioの実装。', when:'音・BGM・効果音を付けたい', use:'音を鳴らして選び、アプリやゲームへの組み込みを頼む', learn:5 },
  { file:'automation.html',       icon:'⟳', group:'作るもの・使う部品', accent:'#059669', title:'自動化・Bot辞典', short:'自動化・Bot', desc:'トリガーとアクション、Google Apps Script、ノーコード自動化、Webhookの署名と二重処理、cronとタイムゾーン、LINE・Slack・DiscordのBot、スクレイピングのルール、AI×自動化。', when:'作業を自動にしたい・Botを作りたい', use:'きっかけと動作を決め、自動化の作成を頼む', learn:5 },
  { file:'python.html',           icon:'🐍', group:'作るもの・使う部品', accent:'#306998', title:'Python・自動化スクリプト辞典', short:'Python・自動化', desc:'AIに書いてもらったPythonのスクリプトで手作業を自動にする辞典。動かし方、uvと環境、字下げと値の種類、ファイル名の一括変更（試し運転）、pandasと文字コード、JSONとAPI、argparseとログ、Tracebackの読み方、AIへの頼み方。', when:'同じパソコン作業を何度もくり返している', use:'作業をPythonのスクリプトにして、安全に動かし、エラーを読んで直す', learn:5 },
  { file:'hardware.html',         icon:'🔌', group:'作るもの・使う部品', accent:'#8b5a00', title:'ハードウェア・IoT辞典', short:'ハードウェア・IoT', desc:'マイコンとセンサーで現実の物を動かし、値をネットワークに送る辞典。ボードの選び方、LEDの抵抗と分圧、PWM・ADC・チャタリング、I2Cの住所、電池の持ちと安全・技適、MQTTのトピック、ならしてから知らせる、動かないときの確かめ方、AIへの頼み方。', when:'センサーやマイコンで物を作りたい', use:'ボードと部品を選び、配線を確かめて、AIにプログラムを書いてもらう', learn:5 },
  { file:'ai-integration.html',   icon:'◈', group:'作るもの・使う部品', accent:'#0891b2', title:'AI組み込み辞典（LLMアプリ開発）', short:'AI組み込み（LLM）', desc:'トークン、APIの呼び方、構造化出力、ツールとエージェント、RAG、料金計算とプロンプトキャッシュ、評価と安全、AI機能のUX。', when:'AIを自分のアプリに組み込みたい', use:'AI機能のしくみと料金を知り、組み込みを頼む', learn:5 },
  { file:'realtime.html',         icon:'⚡', group:'作るもの・使う部品', accent:'#4263eb', title:'リアルタイム通信辞典', short:'リアルタイム通信', desc:'画面を読みこみ直さなくても新しい情報が届く仕組みの辞典。ポーリングの費用、SSEのイベントの流れ、WebSocketのつなぎ直しと閉じた番号、WebRTCとSTUN・TURN、同時編集とCRDT、プレゼンス、置き場所と規模、AIへの頼み方。', when:'チャット・通知・同時編集を作りたい', use:'届け方を選び、切れたときの手当てまで含めてAIに頼む', learn:5 },
  { file:'i18n.html',             icon:'🌐', group:'作るもの・使う部品', accent:'#1098ad', title:'多言語対応辞典', short:'多言語対応', desc:'サイトやアプリをほかの言語でも使えるようにする辞典。翻訳の前の準備、言語で変わる長さと疑似翻訳、絵文字の数え方、Intlでの日付・数・お金、ICUの複数形と語順、右から左と論理プロパティ、翻訳ファイルの比べ方、Accept-Languageとhreflang、AIと人での翻訳。', when:'ほかの言語の人にも使ってほしい', use:'作りを多言語に対応させ、AIに移し替えと下訳を頼む', learn:5 },
  { file:'extension.html',        icon:'🧩', group:'作るもの・使う部品', accent:'#6741d9', title:'ブラウザ拡張辞典', short:'ブラウザ拡張', desc:'ChromeやEdgeに自分用の機能を足すブラウザ拡張の辞典。作れる物、部品とmanifest.json、権限と警告、コンテンツスクリプトとマッチパターン、止まるservice worker、AIを使う拡張とAPIキーの置き場所、ストアへの公開、Manifest V3での頼み方。', when:'いつものサイトに、自分用の機能を足したい', use:'Manifest V3の拡張をAIに作ってもらい、権限を絞って公開する', learn:5 },
  { file:'free-api.html',         icon:'⇄', group:'作るもの・使う部品', accent:'#1d6fe0', title:'無料API辞典', short:'無料API', desc:'キー不要・無料枠ありのWeb APIと、ブラウザに最初から入っているAPI。その場で呼び出して中身を確認。', when:'外のサービスのデータを使いたい', use:'その場で呼び出して、使うAPIを選ぶ', learn:5 },
  { file:'tech-stack.html',       icon:'⚙', group:'作るもの・使う部品', accent:'#475569', title:'技術スタック・ライブラリ辞典', short:'技術スタック', desc:'フロント・バック・DB・ホスティング・グラフ・3D・便利ライブラリの用途と導入コマンド。', when:'どの技術で作るか決めたい', use:'技術の組み合わせを選び、AIに指定する', learn:5 },
  { file:'resources.html',        icon:'❖', group:'作るもの・使う部品', accent:'#be185d', title:'無料素材・リソース辞典', short:'無料素材', desc:'アイコン、イラスト、写真、動画、音源、フォント、3D、ゲーム素材、デザインツールの入手先。', when:'素材（アイコン・写真・音）を探したい', use:'条件を確かめて、使う素材の入手先を選ぶ', learn:5 },
  { file:'motion-machines.html', icon:'⚙', group:'動きと3Dの表現集', accent:'#9a5b00', title:'機械の動き表現集', short:'機械の動き', desc:'油圧ショベル、列車、クランクとカム、歯車と時計、工場のロボット、傘や錠前。しくみから計算して動く見本で、重さ・タメ・力の伝わる順番を確かめ、画面の部品へ移した例と、そのまま使える実務のUIまで。', when:'重さや手応えのある動きがほしい', use:'似た動きの機械を見つけ、名前と数値で頼む' },
  { file:'motion-creatures.html', icon:'❦', group:'動きと3Dの表現集', accent:'#2f6b3c', title:'生き物と自然の動き表現集', short:'生き物の動き', desc:'馬の足並み、クラゲの拍動、鳥の群れ、つるの巻き付き、雷や波。生き物と自然の動きをしくみから計算した見本で、しなり・そろい方・ゆらぎを確かめ、画面の部品へ移した例と、そのまま使える実務のUIまで。', when:'生きている感じ・自然なゆらぎのある動きがほしい', use:'似た動きの生き物や天気を見つけ、名前と数値で頼む' },
  { file:'motion-signals.html', icon:'∿', group:'動きと3Dの表現集', accent:'#8a4b14', title:'波・弦・信号の動き表現集', short:'波と信号の動き', desc:'弦のふるえ、重なる波、記録計や計器、映像の信号、砂の模様、音の形。ながめて引きこまれる動きを、しくみから計算した見本で集め、画面の部品へ移した例と、そのまま使える実務のUIまで。', when:'背景や待ち時間に、目を止める動きがほしい', use:'見本で動きを選び、名前と数値で頼む' },
  { file:'motion-3d.html', icon:'⬡', group:'動きと3Dの表現集', accent:'#3d5a80', title:'3Dの動き表現集', short:'3Dの動き', desc:'形の変化、金属や布やガラスの素材、光と影、カメラの通り道、粒の群れ、物の見せ方。立体ならではの動きを、光・材質・カメラの数値つきの見本で集め、画面の部品へ移した例と、そのまま使える実務のUIまで。', when:'立体で見せたいが、光や質感をどう頼むか分からない', use:'見本で動きを選び、光とカメラの数値で頼む' },
  { file:'motion-design.html', icon:'◧', group:'動きと3Dの表現集', accent:'#a83246', title:'画面の演出 表現集', short:'画面の演出', desc:'最初の画面、文字が主役の画面、並びの組みかえ、数字の見せ方、話の流れ、しるし、場面のつなぎ。画面1枚をまるごと演出する見本を、組み方・文字の比・色・動きの順番と秒数つきで集め、そのまま使える実務のUIもそろえました。', when:'部品は作れるが、画面全体が平凡になる', use:'見本で画面の組み方を選び、割合・文字の比・秒数で頼む' },
  /* ===== 支える知識 ===== */
  { file:'html-css.html',         icon:'🧱', group:'コードとしくみを理解する', accent:'#1971c2', title:'HTML・CSSの基本辞典', short:'HTML・CSSの基本', desc:'HTMLとCSSのしくみ、よく使うタグ、セレクタと優先順位、ボックスモデル、Flexbox、Grid、位置と重なり、レスポンシブと文字・色。書き換えるとすぐ結果が出るライブエディタと、値を動かす見本つき。', when:'ページが何でできているか知りたい', use:'HTMLとCSSを書き換えて、しくみを学ぶ', learn:5 },
  { file:'code-reading.html',     icon:'📖', group:'コードとしくみを理解する', accent:'#5b21b6', title:'コードの読み方辞典', short:'コードの読み方', desc:'AIが書いたコードを自分で読むための辞典。読み方のコツ、変数と型、条件とくり返し、関数とスコープ、配列・JSON、非同期、言語の見分け方、AIのコードの確認ポイント。1行ずつ実行して変数の中身を見る。', when:'AIが書いたコードを読みたい', use:'1行ずつ動かして、コードの読み方を学ぶ', learn:5 },
  { file:'web-basics.html',       icon:'🌐', group:'コードとしくみを理解する', accent:'#1864ab', title:'Webのしくみ辞典', short:'Webのしくみ', desc:'URLを押してから見えるまでの旅、DNS、HTTP、HTTPS、Cookieと保存、キャッシュとCDN、通信とCORS、ブラウザの中の描画、つながらない・遅いときの調べ方。条件を変えるとその場で判定。', when:'表示・通信のしくみを知りたい', use:'URLから表示までを追い、不具合の場所を見分ける', learn:5 },
  { file:'motion-math.html',      icon:'∿', group:'コードとしくみを理解する', accent:'#65a30d', title:'動きの計算辞典（数学・物理）', short:'動きの計算', desc:'座標とベクトル、lerpとイージング、重力と積分、ばね、波とノイズ、当たり判定、ベジェ曲線と等速移動、スクロール・FLIP・慣性などUIの計算。点をドラッグして式を確かめる。', when:'動きの計算（重力・ばね・当たり判定）を知りたい', use:'点を動かして、動きの式を理解する', learn:5 },
  { file:'database.html',         icon:'⛁', group:'データ・環境・安全', accent:'#4f46e5', title:'データベース・データ設計辞典', short:'データベース・設計', desc:'テーブル設計・ER図、ブラウザで実行できるSQL、インデックスとN+1、トランザクションと同時更新、型・日付・お金の落とし穴。', when:'データを保存したい', use:'保存する形を設計し、SQLを試して学ぶ', learn:5 },
  { file:'git-terminal.html',     icon:'⑂', group:'データ・環境・安全', accent:'#e8590c', title:'Git・ターミナル・開発環境辞典', short:'Git・ターミナル', desc:'Gitの仕組みと元に戻す逆引き、ブランチのシミュレーター、練習用ターミナル、パッケージ・環境変数・ポートの仕組み。', when:'保存・元に戻す・コマンドを知りたい', use:'練習用の画面で、保存と復元の操作を覚える', learn:5 },
  { file:'security.html',         icon:'⚿', group:'データ・環境・安全', accent:'#be123c', title:'セキュリティ・認証辞典', short:'セキュリティ・認証', desc:'APIキーの置き場所、ログイン・権限の仕組み、XSS・SQLインジェクションなどの攻撃と対策をその場で再現。AIコードの危険パターンと公開前チェック付き。', when:'ログイン・APIキー・安全性を確かめたい', use:'攻撃と対策を試し、公開前の危険を点検する', learn:5 },
  { file:'testing.html',          icon:'☑', group:'確かめて公開する', accent:'#4d7c0f', title:'テスト・品質辞典', short:'テスト・品質', desc:'テストの種類と書き方、ページ内で動くミニテストランナー、境界値・モック・カバレッジ、PlaywrightのE2E、アクセシビリティと表示速度、見た目のテスト、CI、AIが書きがちな悪いテスト。', when:'壊れていないか確かめたい', use:'テストを動かして、確かめ方を学ぶ', learn:5 },
  { file:'accessibility.html',    icon:'♿', group:'確かめて公開する', accent:'#0e7490', title:'アクセシビリティ辞典', short:'アクセシビリティ', desc:'見え方の体験、スクリーンリーダーにどう聞こえるか、alt と見出し、コントラストと色、拡大とリフロー、キーボードとフォーカス、HTMLとARIA、フォームのエラー、動きと字幕、自動チェックとルール。よくない作りと配慮した作りを切り替えて比べる。', when:'だれでも使えるか確かめたい', use:'見え方・読み上げを体験し、直す所を見つける', learn:5 },
  { file:'release.html',          icon:'✓', group:'確かめて公開する', accent:'#15803d', title:'公開・品質チェック辞典', short:'公開チェック', desc:'SEO・OGP・パフォーマンス・セキュリティ・アクセシビリティ・法務。チェックを付けながら確認。', when:'公開の前に確認したい', use:'チェックを付けながら、公開前の抜けをなくす', learn:5 },
  { file:'deploy.html',           icon:'🚀', group:'確かめて公開する', accent:'#0f766e', title:'公開のしかた辞典', short:'公開のしかた', desc:'公開までの道のり、ホスティングの選び方、GitHub Pages・Vercel・Netlify・Cloudflare、環境変数と秘密の値、独自ドメインとDNS、公開のトラブル、サーバーが必要なものの置き方。パスやDNSの設定をその場で確かめる。', when:'URLで見られるようにしたい', use:'置き場所を選び、公開の手順を進める', learn:5 },
  { file:'marketing.html',        icon:'📈', group:'確かめて公開する', accent:'#7b2d8e', title:'集客・SEO・アクセス解析辞典', short:'集客・SEO・解析', desc:'公開したあとに人を集めて測る辞典。集客の漏斗、検索結果に出るしくみ、構造化データとOGP、表示の速さ、GA4のアクセス解析、UTM、A/Bテストの人数、メールの届く設定と法律、AIと集客。数字を動かすとその場で判定。', when:'公開したのに人が来ない', use:'どこで人が減っているかを見つけ、検索・解析・メールの設定を整える', learn:5 },
  { file:'app-distribution.html', icon:'▯', group:'確かめて公開する', accent:'#0284c7', title:'スマホアプリ・配布形態辞典', short:'アプリ・配布形態', desc:'Web・PWA・スマホアプリ・デスクトップ・ブラウザ拡張・LINEミニアプリの選び方、許可の聞き方、ストア審査と日本の手数料、段階的公開と更新。', when:'スマホアプリ・拡張機能にしたい', use:'配り方を選び、審査や更新の準備をする', learn:5 },
  { file:'payments.html',         icon:'¥', group:'お金と権利', accent:'#b45309', title:'決済・収益化辞典', short:'決済・収益化', desc:'収益モデルとサブスクの数字、料金表と総額表示、Stripeの決済とWebhook、サブスクの状態管理、特商法・景表法・資金決済法・インボイス、カード情報の非保持化と3Dセキュア、広告。', when:'お金を受け取りたい', use:'料金と決済のしくみ、守る法律を確かめる', learn:5 },
  { file:'licenses.html',         icon:'©', group:'お金と権利', accent:'#1e3a8a', title:'著作権・ライセンス・AIのルール辞典', short:'著作権・ライセンス', desc:'著作物と保護期間、引用の条件、OSSライセンスの義務、自分の作品へのライセンスの付け方、素材・フォント・音楽の規約、生成AIと著作権、個人情報・肖像・商標、公開前チェックと困ったときの相談先。', when:'使ってよいか・権利が心配', use:'著作権とライセンスの条件を確かめる', learn:5 },
  /* ===== 別冊 ===== */
  { file:'ai-daily.html',         icon:'🤝', group:'AIを知る・使う', accent:'#ea580c', title:'AIの使い方辞典', short:'AIの使い方', desc:'AI企業の公式ガイドの共通点から、任せ方・伝え方・見極め方を整理。文章・要約・調べもの・考える・学ぶ・表計算・資料・メール・会議・翻訳・画像を、状況に合わせて選べる複数の道で紹介。安全な使い方とツールの選び方も。', when:'文章・調べもの・資料作りにAIを使いたい', use:'仕事や学びでのAIの使い方を、状況から選ぶ', rel:'作る前の調べもの・説明文・資料作りで使います', learn:5 },
  { file:'documents.html',        icon:'📝', group:'AIを知る・使う', accent:'#2b8a3e', title:'文書・資料・図解づくり辞典', short:'文書・資料・図解', desc:'AIに文書・スライド・図解・数式を作ってもらうときの実際の動かし方。形の選び方、Markdownと見出しの階層、Mermaidの流れ図、スライドの文字の量とMarp、WordとPDFの体裁と枚数、LaTeXの数式、作り話と体裁の確かめ方。', when:'報告書・手順書・スライド・図をAIと作りたい', use:'文字で書く形（Markdown・Mermaid・Marp・LaTeX）で頼んで、道具で仕上げる', learn:5 },
  { file:'ai-basics.html',        icon:'🧠', group:'AIを知る・使う', accent:'#0077b6', title:'AI・機械学習のしくみ辞典', short:'AI・機械学習のしくみ', desc:'AIの全体の地図、データから学ぶしくみ、分類とグループ分け、成績の測り方、ニューラルネット、LLMが文章を作るしくみ、画像生成、限界と付き合い方。小さなAIをその場で学習させて確かめる。', when:'AIのしくみ・限界を知りたい', use:'小さなAIを学習させて、しくみを理解する', rel:'AIが間違える理由を知りたいときに使います', learn:5 },
  { file:'spreadsheet.html',      icon:'🧮', group:'仕事とチーム', accent:'#0b7a4b', title:'スプレッドシート・Excel辞典', short:'スプレッドシート', desc:'本当に計算する小さな表で、参照と$、条件つき集計、VLOOKUP・XLOOKUP、文字と日付、FILTER・SORT、ピボット、エラーの直し方、Power Query・GASの自動化、AIへの頼み方と共有まで。', when:'表計算の関数・集計を使いたい', use:'本当に計算する表で、関数と集計を試す', rel:'アプリを作らず、表で済ませたいときに使います', learn:5 },
  { file:'data-analysis.html',    icon:'∑', group:'仕事とチーム', accent:'#a16207', title:'データ分析・統計の基本辞典', short:'データ分析・統計', desc:'分析の流れ、平均と中央値・ばらつき、分布、相関と因果の取り違え、標本と誤差、A/Bテストとp値、データの前処理、スプレッドシート・pandas・SQLの早見表。数字を動かして確かめる。', when:'数字を正しく読み取りたい', use:'数字を動かして、統計の見方を学ぶ', rel:'グラフやアンケート結果を正しく読みたいときに使います', learn:5 },
  { file:'teamwork.html',         icon:'👥', group:'仕事とチーム', accent:'#6741d9', title:'チーム開発・プロジェクト管理辞典', short:'チーム開発・管理', desc:'役割と約束、Issueの書き方、見積もりと予定、優先順位、仕事の流れ、ブランチとレビュー、会議と連絡、AIと人の分担、困ったときの立て直し。数字を動かすとその場で計算。', when:'2人以上で進めたい', use:'役割・予定・レビューの決め方を試し、型をコピーする', rel:'1人とAIの開発から、チームの開発に広げるときに使います', learn:5 },
  { file:'image-prompts.html',    icon:'◩', group:'画像・動画を作る', accent:'#0ea5e9', title:'画像・イラスト表現辞典（画像生成プロンプト語彙）', short:'画像・イラスト表現', desc:'旧PDF「Qwen-Image-2.1 プロンプト語彙辞典」をHTML化。人物・背景・光・カメラ・画風・文字・編集など約1,400語＋組み立て機・ライティングや構図の見本。', when:'画像生成AIへの言葉を知りたい', use:'見本と約1,400語から、画像の指示を組み立てる', rel:'サイトやゲームに載せる絵を作るときに使います', learn:5 },
  { file:'video.html',            icon:'▶', group:'画像・動画を作る', accent:'#e0364f', title:'動画制作辞典', short:'動画制作', desc:'ショットサイズ、カメラワーク、トランジション、カラーグレーディング、テロップ、仕様、FFmpeg・AI動画プロンプト。', when:'動画を作りたい', use:'撮り方・編集の見本から、言葉と手順を選ぶ', rel:'紹介動画や動く素材を作るときに使います', learn:5 },
  /* ===== その他 ===== */
  { file:'ai-map.html',           icon:'🗺', group:'AIで用事を進める', accent:'#0b7285', title:'AIでできること地図', short:'できること地図', desc:'AIでできる仕事の全体と、どの辞典を見ればよいかの入口。やりたいことから探す、11分野の仕事の地図、任せ方の3段階（任せてよい・下書きまで・人が決める）、道具の種類の選び方、頼み方の5つの部品（役・目的・材料・条件・形）。', when:'AIで何ができるか、どの辞典を見ればよいか知りたい', use:'やりたい仕事を探して辞典のタブへ飛び、任せ方を決めて頼む', learn:5 },
  { file:'meetings.html',         icon:'🎙', group:'AIで用事を進める', accent:'#c2255c', title:'会議・音声・文字起こし辞典', short:'会議・音声', desc:'AIで会議を記録して議事録とやることにまとめる実際の動かし方。記録の方法の選び方、録音のこつと文字数の目安、素起こし・ケバ取り・整文、担当と期限の抜け探し、ブラウザの読み上げと声のまねの注意、Meet・Zoom・Teamsの機能、頼み方と確かめ方。', when:'会議やインタビューをAIで記録したい', use:'録音して文字起こしし、決まったことと、やることをAIにまとめてもらう', learn:5 },
  { file:'research.html',         icon:'🔎', group:'AIで用事を進める', accent:'#1864ab', title:'調べもの・リサーチ辞典', short:'調べもの', desc:'AIで調べものを速く確かに進める実際の動かし方。AIに任せてよいこと、問いの組み立て、検索の演算子と元の資料のある場所（e-Stat・e-Gov・CiNii）、出どころの見分けとSIFT、重みを付けた比べ方、出典と日付を付けてもらう頼み方。', when:'調べたことを資料や判断に使いたい', use:'問いを立ててAIに調べさせ、出典を元の資料で確かめる', learn:5 },
  { file:'learning.html',         icon:'📚', group:'AIで用事を進める', accent:'#5c7cfa', title:'学習・語学辞典', short:'学習・語学', desc:'AIを勉強や語学の力になる形で使う実際の動かし方。力になる使い方の見分け、思い出す練習と間をあけたくり返し（単語カードの箱・穴埋め）、ヒントで教えてもらう頼み方、添削の差分と会話の練習、試験までの計画、学校の決まり。', when:'AIを使って勉強や語学を身につけたい', use:'答えではなくヒント・問題・添削をAIに頼み、思い出す練習をくり返す', learn:5 },
  { file:'images.html',           icon:'🖼', group:'AIで用事を進める', accent:'#d9480f', title:'画像の読み取り・編集辞典', short:'画像の読み取り', desc:'AIで写真や画像を読み取り・説明し・直し・作る実際の動かし方。4つの仕事の見分け、OCRの読みまちがい（Oと0、カと力）、代わりの文（alt）の書き方、モザイクと加工の注意、写真の位置情報、画像を作る頼み方と権利・表示（C2PA）。', when:'写真の字を読み取ったり、画像を直したり作ったりしたい', use:'写真をAIに渡して読み取り・説明・加工を頼み、読みまちがいと写っている物を確かめる', learn:5 },
  { file:'admin.html',            icon:'🗂', group:'AIで用事を進める', accent:'#5f3dc4', title:'事務・段取り辞典', short:'事務・段取り', desc:'AIでメール・日程の調整・やることの整理・書類づくりを進める実際の動かし方。任せてよいことの見分け、送る前のメールのチェック（日付と曜日のずれ・添付のし忘れ・期限）、全員がそろう時間の探し方、急ぎ×大事の4分類、手順書と申請書の下書き。', when:'メールや日程の調整、書類づくりの時間を減らしたい', use:'形はAIに作ってもらい、日付・宛先・金額・名前は自分で確かめてから送る', learn:5 },
  { file:'ideas.html',            icon:'💡', group:'AIで用事を進める', accent:'#e67700', title:'発想・企画・壁打ち辞典', short:'発想・企画', desc:'AIとアイデアを広げ・しぼり・ぶつけ合い・企画にまとめる実際の動かし方。広げる/しぼるの分け方、7つの見方（SCAMPER）で問いを作る、効果×手間で選ぶ、反対役・質問役・プレモーテムの壁打ち、1枚の企画書の骨組み。', when:'企画やアイデアを考えるのに、AIを相手にしたい', use:'段階と見方・役を決めてAIに案を出させ、選ぶのと数字は自分で決める', learn:5 },
  { file:'life.html',             icon:'🏠', group:'AIで用事を進める', accent:'#2f9e44', title:'暮らしの用事辞典', short:'暮らしの用事', desc:'AIを料理・おでかけ・お金・書類の読み解きなど暮らしの用事に使う実際の動かし方。AIで進めてよいことと人に聞くこと、材料を人数分に直す、旅程のゆとり、サブスクの見直し、契約のむずかしい言葉、相談先（188・#7119・#8000）。', when:'料理や旅行、家計、書類の読み解きにAIを使いたい', use:'条件を伝えてAIに案や計算を頼み、時間・料金・健康のことは公式や窓口で確かめる', learn:5 },
  { file:'stories.html',          icon:'🪶', group:'AIで用事を進める', accent:'#9c36b5', title:'創作・物語辞典', short:'創作・物語', desc:'AIと小説・脚本・歌詞・TRPGなどの作品をつくる実際の動かし方。作者が決めることとAIに頼むこと、三幕の構成、人物の口調のぶれ、歌詞の音の数（拍）、サイコロと進行役、著作権と投稿先の決まり。', when:'物語や歌詞、TRPGのシナリオづくりにAIを使いたい', use:'中心は自分で決め、設定表や音の数を伝えてAIに案と点検を頼む', learn:5 },
];
const EXTRA = [
];
/* 辞典ごとの最終更新日と関連する辞典。tools/update-meta.js が書き込むので、手で直さない */
/* vd:meta */
const META = {
  'start.html':{ updated:'2026-12-25', related:['glossary.html', 'ai-map.html', 'prompts.html'] },
  'prompts.html':{ updated:'2026-12-25', related:['errors.html', 'ai-workflow.html', 'ai-tools.html', 'ux-writing.html', 'git-terminal.html', 'deploy.html'] },
  'showcase.html':{ updated:'2026-12-25', related:['prompts.html', 'ai-workflow.html', 'ai-agents.html'] },
  'ai-workflow.html':{ updated:'2026-12-25', related:['teamwork.html', 'ai-agents.html', 'prompts.html', 'i18n.html', 'testing.html'] },
  'ai-agents.html':{ updated:'2026-12-25', related:['ai-workflow.html', 'automation.html', 'python.html', 'hardware.html', 'ai-integration.html', 'git-terminal.html'] },
  'ai-tools.html':{ updated:'2026-12-25', related:['sound.html', 'ai-daily.html', 'video.html', 'prompts.html', 'ai-integration.html', 'free-api.html'] },
  'glossary.html':{ updated:'2026-12-25', related:['start.html', 'ui-components.html', 'color-typography.html', 'dataviz.html', 'automation.html', 'ai-integration.html'] },
  'errors.html':{ updated:'2026-12-25', related:['python.html', 'prompts.html', 'web-basics.html', 'hardware.html', 'html-css.html', 'code-reading.html'] },
  'web-design.html':{ updated:'2026-12-29', related:['motion.html', 'html-css.html', 'color-typography.html', 'tech-stack.html', 'web-basics.html', 'motion-math.html'] },
  'ui-components.html':{ updated:'2026-12-29', related:['ux-writing.html', 'glossary.html', 'mobile-ui.html', 'tech-stack.html', 'database.html', 'accessibility.html'] },
  'mobile-ui.html':{ updated:'2026-12-25', related:['ux-writing.html', 'app-distribution.html', 'ui-components.html', 'color-typography.html', 'motion.html', 'html-css.html'] },
  'color-typography.html':{ updated:'2026-12-29', related:['html-css.html', 'accessibility.html', 'glossary.html', 'web-design.html', 'mobile-ui.html', 'dataviz.html'] },
  'motion.html':{ updated:'2026-12-28', related:['web-design.html', 'motion-math.html', 'accessibility.html', 'game-dev.html', 'mobile-ui.html', 'web-basics.html'] },
  'ux-writing.html':{ updated:'2026-12-25', related:['ui-components.html', 'mobile-ui.html', 'prompts.html', 'i18n.html', 'ai-daily.html', 'documents.html'] },
  'dataviz.html':{ updated:'2026-12-29', related:['spreadsheet.html', 'data-analysis.html', 'glossary.html', 'color-typography.html', 'python.html', 'hardware.html'] },
  'game-dev.html':{ updated:'2026-12-25', related:['motion.html', 'motion-math.html', '3d.html', 'resources.html'] },
  '3d.html':{ updated:'2026-12-29', related:['game-dev.html', 'tech-stack.html', 'resources.html'] },
  'sound.html':{ updated:'2026-12-25', related:['ai-tools.html', 'video.html', 'resources.html', 'accessibility.html', 'licenses.html'] },
  'automation.html':{ updated:'2026-12-25', related:['python.html', 'ai-agents.html', 'glossary.html', 'i18n.html', 'tech-stack.html', 'spreadsheet.html'] },
  'python.html':{ updated:'2026-12-25', related:['errors.html', 'automation.html', 'git-terminal.html', 'ai-agents.html', 'dataviz.html', 'hardware.html'] },
  'hardware.html':{ updated:'2026-12-25', related:['ai-agents.html', 'errors.html', 'dataviz.html', 'python.html', 'security.html', 'spreadsheet.html'] },
  'ai-integration.html':{ updated:'2026-12-25', related:['ai-basics.html', 'realtime.html', 'extension.html', 'ai-agents.html', 'ai-tools.html', 'glossary.html'] },
  'realtime.html':{ updated:'2026-12-25', related:['ai-integration.html', 'security.html', 'database.html', 'deploy.html'] },
  'i18n.html':{ updated:'2026-12-25', related:['marketing.html', 'ai-workflow.html', 'ux-writing.html', 'automation.html', 'extension.html', 'accessibility.html'] },
  'extension.html':{ updated:'2026-12-15', related:['ai-integration.html', 'i18n.html', 'security.html'] },
  'free-api.html':{ updated:'2026-12-25', related:['ai-tools.html', 'python.html', 'tech-stack.html', 'resources.html'] },
  'tech-stack.html':{ updated:'2026-12-25', related:['app-distribution.html', 'ai-tools.html', 'web-design.html', 'ui-components.html', 'dataviz.html', '3d.html'] },
  'resources.html':{ updated:'2026-12-21', related:['licenses.html', 'color-typography.html', 'game-dev.html', '3d.html', 'sound.html', 'free-api.html'] },
  'motion-machines.html':{ updated:'2026-12-26', related:['motion-creatures.html', 'motion-signals.html', 'motion-3d.html'] },
  'motion-creatures.html':{ updated:'2026-12-25', related:['motion-machines.html', 'motion-signals.html', 'motion-3d.html'] },
  'motion-signals.html':{ updated:'2026-12-25', related:['motion-machines.html', 'motion-creatures.html', 'motion-3d.html'] },
  'motion-3d.html':{ updated:'2026-12-25', related:['motion-machines.html', 'motion-creatures.html', 'motion-signals.html'] },
  'motion-design.html':{ updated:'2026-12-25', related:['motion-machines.html', 'motion-creatures.html', 'motion-signals.html'] },
  'html-css.html':{ updated:'2026-12-25', related:['accessibility.html', 'web-design.html', 'color-typography.html', 'errors.html', 'mobile-ui.html', 'deploy.html'] },
  'code-reading.html':{ updated:'2026-12-25', related:['security.html', 'ai-tools.html', 'glossary.html', 'errors.html', 'python.html', 'git-terminal.html'] },
  'web-basics.html':{ updated:'2026-12-25', related:['deploy.html', 'errors.html', 'security.html', 'glossary.html', 'web-design.html', 'motion.html'] },
  'motion-math.html':{ updated:'2026-12-25', related:['motion.html', 'game-dev.html', 'glossary.html', 'web-design.html'] },
  'database.html':{ updated:'2026-12-25', related:['glossary.html', 'ui-components.html', 'realtime.html', 'tech-stack.html', 'spreadsheet.html'] },
  'git-terminal.html':{ updated:'2026-12-25', related:['python.html', 'teamwork.html', 'prompts.html', 'ai-agents.html', 'glossary.html', 'errors.html'] },
  'security.html':{ updated:'2026-12-25', related:['code-reading.html', 'realtime.html', 'web-basics.html', 'release.html', 'deploy.html', 'ai-agents.html'] },
  'testing.html':{ updated:'2026-12-25', related:['accessibility.html', 'release.html', 'ai-workflow.html', 'ai-agents.html', 'mobile-ui.html', 'python.html'] },
  'accessibility.html':{ updated:'2026-12-25', related:['motion.html', 'html-css.html', 'color-typography.html', 'testing.html', 'glossary.html', 'ui-components.html'] },
  'release.html':{ updated:'2026-12-25', related:['marketing.html', 'deploy.html', 'security.html', 'testing.html', 'glossary.html', 'tech-stack.html'] },
  'deploy.html':{ updated:'2026-12-25', related:['web-basics.html', 'release.html', 'security.html', 'prompts.html', 'glossary.html', 'errors.html'] },
  'marketing.html':{ updated:'2026-12-25', related:['release.html', 'i18n.html', 'web-design.html', 'dataviz.html', 'web-basics.html', 'payments.html'] },
  'app-distribution.html':{ updated:'2026-12-25', related:['mobile-ui.html', 'tech-stack.html', 'glossary.html', 'teamwork.html'] },
  'payments.html':{ updated:'2026-12-25', related:['release.html', 'deploy.html', 'marketing.html', 'licenses.html'] },
  'licenses.html':{ updated:'2026-12-25', related:['resources.html', 'ai-daily.html', 'prompts.html', 'ai-tools.html', 'glossary.html', 'sound.html'] },
  'ai-daily.html':{ updated:'2026-12-25', related:['ai-map.html', 'ai-tools.html', 'licenses.html', 'ai-basics.html', 'prompts.html', 'ux-writing.html'] },
  'documents.html':{ updated:'2026-12-25', related:['ux-writing.html', 'dataviz.html', 'licenses.html', 'ai-daily.html', 'spreadsheet.html', 'image-prompts.html'] },
  'ai-basics.html':{ updated:'2026-12-25', related:['ai-integration.html', 'ai-daily.html', 'ai-tools.html', 'security.html', 'image-prompts.html', 'research.html'] },
  'spreadsheet.html':{ updated:'2026-12-25', related:['dataviz.html', 'automation.html', 'python.html', 'hardware.html', 'database.html', 'security.html'] },
  'data-analysis.html':{ updated:'2026-12-25', related:['dataviz.html', 'glossary.html', 'python.html', 'hardware.html', 'tech-stack.html', 'marketing.html'] },
  'teamwork.html':{ updated:'2026-12-25', related:['ai-workflow.html', 'git-terminal.html', 'ai-agents.html', 'errors.html', 'code-reading.html', 'testing.html'] },
  'image-prompts.html':{ updated:'2026-12-25', related:['images.html', 'prompts.html', 'ai-tools.html', 'resources.html', 'licenses.html', 'ai-daily.html'] },
  'video.html':{ updated:'2026-12-25', related:['ai-tools.html', 'sound.html', 'motion.html', 'resources.html', 'ai-map.html'] },
  'ai-map.html':{ updated:'2026-12-25', related:['ai-daily.html', 'images.html', 'start.html', 'documents.html', 'spreadsheet.html', 'data-analysis.html'] },
  'meetings.html':{ updated:'2026-12-15', related:['accessibility.html', 'ai-daily.html', 'documents.html', 'teamwork.html', 'ai-map.html', 'learning.html'] },
  'research.html':{ updated:'2026-12-25', related:['dataviz.html', 'licenses.html', 'documents.html', 'ai-basics.html', 'ai-map.html', 'admin.html'] },
  'learning.html':{ updated:'2026-12-15', related:['ai-daily.html', 'ai-basics.html', 'ai-map.html', 'meetings.html', 'images.html', 'admin.html'] },
  'images.html':{ updated:'2026-12-25', related:['image-prompts.html', 'ai-map.html', 'dataviz.html', 'accessibility.html', 'licenses.html', 'ai-daily.html'] },
  'admin.html':{ updated:'2026-12-25', related:['ai-daily.html', 'documents.html', 'spreadsheet.html', 'ai-map.html', 'meetings.html', 'research.html'] },
  'ideas.html':{ updated:'2026-12-25', related:['documents.html', 'ai-map.html', 'research.html', 'stories.html'] },
  'life.html':{ updated:'2026-12-25', related:['spreadsheet.html', 'ai-map.html', 'research.html', 'images.html'] },
  'stories.html':{ updated:'2026-12-25', related:['ai-map.html', 'research.html', 'ideas.html'] },
};
/* /vd:meta */
const fmtDate = (s) => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? `${+m[1]}年${+m[2]}月${+m[3]}日` : ''; };

/* ---- helpers ---- */
function h(tag, attrs){
  const el = document.createElement(tag);
  if (attrs) for (const k in attrs){
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'text') el.textContent = v;
    else if (k.slice(0,2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (let i = 2; i < arguments.length; i++) append(el, arguments[i]);
  return el;
}
function append(el, c){
  if (c == null || c === false) return;
  if (Array.isArray(c)) { c.forEach(x => append(el, x)); return; }
  el.append(c.nodeType ? c : document.createTextNode(String(c)));
}
const strip = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ');
const norm = s => strip(s).toLowerCase().normalize('NFKC');

let toastEl, toastTimer;
function toast(msg){
  if (!toastEl){ toastEl = h('div', { class:'toast', role:'status' }); document.body.append(toastEl); }
  toastEl.textContent = msg; toastEl.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1400);
}
async function copyText(text){
  let ok = false;
  try{ await navigator.clipboard.writeText(text); ok = true; }catch(e){}
  if (!ok){
    const ta = h('textarea', { style:'position:fixed;opacity:0;top:0;left:0' });
    ta.value = text; document.body.append(ta); ta.select();
    try{ ok = document.execCommand('copy'); }catch(e){}
    ta.remove();
  }
  toast(ok ? 'コピーしました' : 'コピーできませんでした');
}
function copyBtn(getText, label){
  return h('button', { class:'copy', type:'button', onclick:(e) => { e.stopPropagation(); e.preventDefault(); copyText(typeof getText === 'function' ? getText() : getText); } }, label || 'コピー');
}
// 長い指示文（800字をこえる物）は、【見出し】の切れ目までを見せて、続きを折りたたむ。コピーされる文は変えない
function foldPrompt(t){
  if (t.length <= 800) return null;
  const at = [...t.matchAll(/\n(?=【([^】]+)】)/g)].filter(m => m.index >= 120), cut = at.filter(m => m.index <= 480).pop() || at[0];
  if (!cut) return null;
  const names = at.filter(m => m.index >= cut.index).map(m => m[1]);
  return { first:t.slice(0, cut.index), rest:t.slice(cut.index + 1), label:`続き：${names.slice(0, 3).join('・')}${names.length > 3 ? 'など' : ''}（コピーには全部入ります）` };
}
function codeBlock(code, label){
  return h('details', { class:'code' },
    h('summary', null, h('span', { class:'lbl' }, label || 'コード'), copyBtn(code)),
    h('pre', null, h('code', { text:code })));
}

/* ---- テーマ切替・メニュー ---- */
function currentTheme(){
  const t = document.documentElement.getAttribute('data-theme');
  if (t) return t;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
function toggleTheme(){
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try{ localStorage.setItem(THEME_KEY, next); }catch(e){}
}
// 区分の印（①本編 など）。色だけに頼らず、番号と名前で示す
function partBadge(p){ return h('span', { class:'part-badge', style:'--c:' + p.color }, h('span', { class:'pm' }, p.mark + ' '), p.label); }
function topbar(opts){
  const here = location.pathname.split('/').pop() || 'index.html';
  const pop = h('div', { class:'dp-in' }), popBox = h('nav', { class:'dict-pop', id:'dict-pop', 'aria-label':'辞典の一覧' }, pop);
  pop.append(h('a', { href:'index.html', class: here === 'index.html' ? 'cur' : null }, h('span', { class:'ic' }, '⌂'), '辞典トップ（ポータル）'));
  pop.append(h('a', { href:'progress.html', class: here === 'progress.html' ? 'cur' : null }, h('span', { class:'ic' }, '✓'), '学習の記録'));
  pop.append(h('a', { href:'favorites.html' }, h('span', { class:'ic' }, '★'), 'お気に入り'));
  // 今いる区分以外には other を付ける（学習コースの段階で「今の区分だけ開く」ときに使う）
  const herePart = partOf(dictOf(here));
  PARTS.forEach(p => {
    const other = herePart && herePart !== p ? 'other' : null;
    pop.append(h('a', { class:'part', href:'index.html#' + p.id, style:'--c:' + p.color }, partBadge(p), h('span', null, p.name)));
    p.groups.forEach(g => {
      pop.append(h('div', { class:'grp' + (other ? ' other' : '') }, g));
      DICTS.concat(EXTRA).filter(d => d.group === g).forEach(d => {
        pop.append(h('a', { href:d.file, class: [d.file === here ? 'cur' : '', other || ''].join(' ').trim() || null, title:d.use, target: d.external ? '_blank' : null }, h('span', { class:'ic' }, d.icon), d.short));
      });
    });
  });
  // 開いているかどうかを aria-expanded で伝え、Esc で閉じてボタンに戻る
  const mbtn = h('button', { type:'button', 'aria-expanded':'false', 'aria-controls':'dict-pop', onclick:(e) => { e.stopPropagation(); openMenu(!menu.classList.contains('open')); } }, '辞典を選ぶ');
  const menu = h('div', { class:'dict-menu' }, mbtn, popBox);
  function openMenu(on, back){ menu.classList.toggle('open', on); mbtn.setAttribute('aria-expanded', String(on)); if (!on && back) mbtn.focus(); }
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) openMenu(false); });
  menu.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')){ e.stopPropagation(); openMenu(false, true); } });
  menu.addEventListener('focusout', (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) openMenu(false); });
  const input = h('input', { type:'search', placeholder: matchMedia('(max-width:640px)').matches ? '検索' : opts.searchPlaceholder || 'この辞典内を検索（/ キー）', 'aria-label':'辞典内を検索' });
  const bar = h('header', { class:'topbar' },
    h('div', { class:'wrap' },
      h('a', { class:'brand', href:'index.html' }, h('span', { class:'brand-mark' }, 'VC'), h('span', { class:'brand-text' }, 'Vibe Coding 辞典')),
      menu,
      h('div', { class:'search' }, input),
      favTopLink(),
      h('button', { class:'icon-btn', type:'button', title:'ライト／ダーク切替', 'aria-label':'ライト／ダーク切替', onclick:toggleTheme }, '◐')));
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA'){ e.preventDefault(); input.focus(); }
    if (e.key === 'Escape' && document.activeElement === input){ input.value = ''; input.dispatchEvent(new Event('input')); input.blur(); }
  });
  return { bar, input };
}
function footer(){
  return h('footer', { class:'foot' }, h('div', { class:'wrap' },
    h('span', null, 'Vibe Coding 辞典 — ' + UPDATED + ' 更新'),
    h('span', null, '料金・無料枠・仕様は変わることがあります。使う前に公式情報を確認してください。'),
    h('span', null, 'AIを使って作り、見本はパソコンの Chrome 系ブラウザで動きを確かめています。スマホの実機と読み上げソフトでは確かめていません。'),
    h('span', { class:'foot-links' }, h('a', { href:'about.html' }, 'この辞典について'), h('a', { href:REPORT_URL, target:'_blank', rel:'noopener' }, '誤りを知らせる ↗'))));
}
function toTop(){
  const b = h('button', { class:'to-top', type:'button', title:'ページ上部へ', onclick:() => scrollTo({ top:0, behavior:'smooth' }) }, '↑');
  // 上へ戻り始めた時と、ページの終わりでだけ出す（読み進める間は、見本や文にかぶせない）
  let last = scrollY;
  addEventListener('scroll', () => { const y = scrollY, end = y + innerHeight > document.documentElement.scrollHeight - 300;
    if (y < 800) b.classList.remove('show'); else if (end || y < last - 6) b.classList.add('show'); else if (y > last + 6) b.classList.remove('show');
    if (Math.abs(y - last) > 6) last = y; }, { passive:true });
  return b;
}

// 説明文。スマホでは3行までにして「続きを読む」で開く（最初の項目までを近くする）
function leadBlock(html){
  const p = h('p', { class:'lead', html });
  const more = h('button', { class:'lead-more', type:'button', 'aria-expanded':'false', onclick:() => { const on = p.classList.toggle('open'); more.setAttribute('aria-expanded', String(on)); more.textContent = on ? '閉じる' : '続きを読む'; } }, '続きを読む');
  return h('div', { class:'lead-box' }, p, more);
}

// 文中の「→」に印を付ける（学習コースの段階で控えめにするため。見た目は最初は変わらない）
function markArrows(el){
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode:(n) => n.nodeValue.includes('→') && n.parentElement.closest('.desc, .intro, .sec-note, .lead, .note') && !n.parentElement.closest('code, pre, .stage, .prompt, button') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  const list = []; while (w.nextNode()) list.push(w.currentNode);
  list.forEach(n => { const f = document.createDocumentFragment(); n.nodeValue.split('→').forEach((t, i) => { if (i) f.append(h('span', { class:'vd-arrow' }, '→')); if (t) f.append(t); }); n.replaceWith(f); });
}
// 読み終えたあとの「次の1冊」（同じ区分の中で次の辞典）
// 関連する辞典（区分をまたいで、つながりの強い辞典を出す）
function related(){
  const d = dictOf(location.pathname.split('/').pop()), m = d && META[d.file];
  if (!m || !m.related || !m.related.length) return null;
  const list = m.related.map(dictOf).filter(Boolean);
  return h('aside', { class:'related', 'aria-labelledby':'related-h' }, h('div', { class:'wrap' },
    h('h2', { id:'related-h', class:'rel-h' }, '関連する辞典'),
    h('ul', { class:'rel-list' }, list.map(x => { const p = partOf(x);
      return h('li', null, h('a', { href:x.file, 'aria-label':x.title + '：' + x.use, style:toneStyle(x.accent || '#6d4cff') }, cover(x.file), h('span', { class:'ic', 'aria-hidden':'true' }, x.icon), h('span', { class:'rt' }, p ? partBadge(p) : null, h('b', null, x.title), h('small', null, x.use)))); }))));
}
function nextBook(){
  const d = dictOf(location.pathname.split('/').pop()), p = partOf(d);
  if (!d || !p) return null;
  const list = DICTS.filter(x => partOf(x) === p), i = list.indexOf(d);
  const nx = list[i + 1] || (p.id === 'main' ? DICTS.find(x => partOf(x) && partOf(x).id === 'base') : list[0]);
  if (!nx || nx === d) return null;
  return h('aside', { class:'next-book', 'aria-label':'次の1冊' }, h('div', { class:'wrap' },
    h('p', { class:'nb-lbl' }, '次の1冊'),
    h('a', { href:nx.file }, cover(nx.file, true), h('b', null, nx.title), h('span', null, nx.use)),
    h('p', { class:'nb-sub' }, h('a', { href:'index.html#' + p.id }, partBadge(p), ' ' + p.name + 'の一覧へ'), h('a', { href:'progress.html' }, '学習の記録'))));
}

/* ---- 画面に近づいた見本から、1件ずつ作る ----
   絵を描く見本が多いタブを開いた時に、全部を一度に作ると画面が固まる。lazy の付いた項目（WD.item）は、近づくまで待たせ、1件作るごとに手を空ける。 */
const WAITING = new Map(), LINE = new Set();   // 枠 → 作る関数／いま近くにあって、順番を待つ枠
let lineOn = false;
const nearObs = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
  es.forEach(e => e.isIntersecting ? LINE.add(e.target) : LINE.delete(e.target));   // 通りすぎた枠は、列から外す
  if (LINE.size && !lineOn){ lineOn = true; setTimeout(nextInLine); }
}, { rootMargin:'300px 0px' }) : null;
function wake(el){
  const fn = WAITING.get(el);
  LINE.delete(el); if (!fn) return;
  WAITING.delete(el); nearObs.unobserve(el);
  try{ fn(); }catch(e){ console.error(e); }
}
function nextInLine(){
  const seen = [...LINE].find(el => { const b = el.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; });   // 見えている物が先
  const el = seen || [...LINE][0];
  if (el) wake(el);
  LINE.size ? setTimeout(nextInLine, 16) : lineOn = false;
}
function mountNear(el, fn){ if (!nearObs) return fn(); WAITING.set(el, fn); nearObs.observe(el); }
// 開いているタブの見本を、待たずに全部作る（印刷の前と、点検の道具から使う）
const wakeAll = () => [...WAITING.keys()].filter(el => el.offsetParent).forEach(wake);
addEventListener('beforeprint', wakeAll);

/* ---- 項目 ---- */
// 並びの最後などに1つだけ残った見本は、横長（左に見本、右に説明）にして、右の空きを残さない
function soloMark(grid){
  const cs = getComputedStyle(grid), cols = grid.clientWidth ? cs.gridTemplateColumns.split(' ') : [];
  let row = [];
  const end = () => { if (row.length === 1 && cols.length > 1 && row[0].querySelector(':scope > .stage')){ row[0].classList.add('solo'); row[0].style.setProperty('--solo-w', cols[0]); } row = []; };
  const items = [...grid.children].filter(e => { e.classList.remove('solo'); return e.offsetWidth; });
  items.forEach(e => { if (e.classList.contains('wide')) return end(); row.push(e); if (row.length === cols.length) row = []; });
  end();
}
function renderItem(it, layout){
  const isRow = layout === 'rows';
  const art = h('article', { class:'item' + (isRow ? ' row' : '') + (it.wide ? ' wide' : ''), id: it.id || null });
  const searchText = [it.name, it.en, it.desc, (it.tags || []).join(' '), [].concat(it.prompt || []).join(' '), it.search || '', (it.meta || []).map(m => m.join(' ')).join(' '), (it.recipe || []).map(m => m.join(' ')).join(' '), it.reduce || ''].join(' ');
  art.dataset.s = norm(searchText);

  let mount = null;
  if (it.demo != null || it.init){
    const stage = h('div', { class:'stage ' + (it.stage || ''), style: it.h ? '--stage-h:' + it.h + 'px' + (it.hw ? ';--stage-hw:' + it.hw + 'px' : '') : null });   // hw：横に2つ並ぶ幅での高さ（となりとそろえる）
    let inner = h('div', { class:'stage-inner' }), cleanup = null, mountedW = -1, mountedDpr = 0;
    stage.append(inner);
    const spd = spdAttach(stage);   // 再生の道具（速さ・一時停止）。動きが見つかったら枠の下の端に出す
    mount = () => {
      if (typeof cleanup === 'function'){ try{ cleanup(); }catch(e){} }
      cleanup = null;
      // 毎回まっさらな要素に差し替える（古いデモのイベントやループを確実に残さない）
      const fresh = h('div', { class:'stage-inner' });
      inner.replaceWith(fresh); inner = fresh;
      inner.innerHTML = it.demo || '';
      if (it.init){ try{ cleanup = spd.run(() => it.init(inner)) || null; }catch(e){ console.error(it.name, e); } }
      mountedW = stage.clientWidth; mountedDpr = window.devicePixelRatio || 1;
      spd.mounted();
    };
    // JSで動くデモは、幅や拡大率が変わったら作り直す（Canvasの解像度・座標を合わせ直すため）
    if (it.init && it.resize !== false) watchResize(stage, () => {
      const w = stage.clientWidth;
      if (mountedW < 0 || !w) return;
      const dprChanged = (window.devicePixelRatio || 1) !== mountedDpr && inner.querySelector('canvas');
      if (Math.abs(w - mountedW) > 1 || dprChanged) mount();
    });
    if (it.hint) stage.append(h('span', { class:'hint' }, it.hint));
    if (it.replay !== false) stage.append(h('button', { class:'replay', type:'button', title:'もう一度再生', 'aria-label':'もう一度再生', onclick: mount, html:'<span class="rp-0">↻</span><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 6.2A6 6 0 1 0 15 9.6"/><path d="M14.6 2.4v4.2h-4.2"/></svg><span class="rp-1">もう一度</span>' }));
    art.append(stage);
  }

  if (isLv(it._lv)) art.dataset.lv = it._lv;   // 段階（初心者向け／発展）
  const head = h('div', { class:'item-head' }, h('h4', { html: cutName(it.name) }), it.en ? h('span', { class:'en', html: it.en }) : null, levelBadge(it._lv));
  if (it.check){
    // チェックリスト項目：状態はこのブラウザにだけ保存する
    const key = 'vd-chk:' + location.pathname + ':' + (it.id || strip(it.name));
    const cb = h('input', { type:'checkbox', class:'chk', 'aria-label':'完了にする' });
    try{ cb.checked = localStorage.getItem(key) === '1'; }catch(e){}
    art.classList.toggle('done', cb.checked);
    cb.addEventListener('change', () => {
      art.classList.toggle('done', cb.checked);
      try{ cb.checked ? localStorage.setItem(key, '1') : localStorage.removeItem(key); }catch(e){}
      document.dispatchEvent(new CustomEvent('vd-check'));
    });
    head.prepend(cb);
  }
  const tags = it.tags && it.tags.length ? h('div', { class:'tags' }, it.tags.map(t => {
    let cls = 'tag';
    if (/^[○◎✓]|不要|無料|おすすめ|定番/.test(t)) cls += ' good';
    else if (/^[△!]|注意|制限|要登録|非公式/.test(t)) cls += ' warn';
    else if (/^[×✕]|廃止|有料のみ/.test(t)) cls += ' bad';
    return h('span', { class: cls }, t);
  })) : null;

  const body = h('div', { class:'item-body' });
  if (isRow){
    const term = h('div', { class:'term' }, head, tags);
    art.insertBefore(term, art.firstChild);
  } else {
    body.append(head);
  }
  // A＝説明の側（説明・札・数値・出典・リンク）、B＝持ち帰る側（指示例・コード）。幅の広い見本では左右に並べる
  const A = h('div', { class:'ib-a' }), B = h('div', { class:'ib-b' });
  if (it.desc) A.append(h('p', { class:'desc', html: it.desc }));
  if (!isRow && tags) A.append(tags);
  if (it.meta && it.meta.length){
    A.append(h('dl', { class:'meta' }, it.meta.map(m => h('div', null, h('dt', null, m[0]), h('dd', { html: m[1] })))));
  }
  // 数値のメモ（時間・イージング・動く量など。見本の中の実際の値）と、動きを減らす設定のときの代わり
  if (it.recipe && it.recipe.length){
    A.append(h('div', { class:'recipe' }, h('p', { class:'recipe-h' }, '数値のメモ'),
      h('dl', null, it.recipe.map(m => h('div', null, h('dt', null, m[0]), h('dd', { html: m[1] }))))));
  }
  if (it.reduce) A.append(h('p', { class:'reduce' }, h('b', null, '動きを減らす設定では'), h('span', { html: it.reduce })));
  if (it.prompt){
    const ps = [].concat(it.prompt), long = it.foldPrompt ? foldPrompt(ps.join('\n')) : null;
    B.append(h('div', { class:'prompt' },
      h('div', { class:'prompt-head' }, h('span', null, 'AIへの指示例'), copyBtn(() => ps.join('\n'))),
      (long ? [long.first] : ps).map(p => h('p', { text: p })),
      long && h('details', { class:'prompt-more' }, h('summary', null, long.label), h('p', { text: long.rest }))));
  }
  if (it.code) B.append(codeBlock(it.code, it.codeLabel));
  if (it.code2) B.append(codeBlock(it.code2, it.code2Label));
  if (it.try){
    const out = h('div', { hidden:true });
    const btn = h('button', { class:'try-btn', type:'button', onclick: () => runTry(it.try, out) }, it.try.label || '▶ 実際に呼び出す');
    B.append(btn, out);
  }
  // 出典と確認日（変わりやすい情報に付ける）、確認の程度（未確認のことがあれば書く）
  if (it.source || it.checked || it.verify) A.append(checkedLine(it));
  // 元になった作品・製品（見本が、だれかの作品や製品の表現を再現しているとき）
  if (it.origin){
    A.append(h('p', { class:'checked origin' }, h('span', null, '元になった物：', [].concat(it.origin).map((x, i) => [i ? '・' : '', Array.isArray(x) ? h('a', { href:x[1], target:'_blank', rel:'noopener' }, x[0]) : x]))));
  }
  const links = [];
  if (it.url) links.push(['公式・詳細 ↗', it.url]);
  (it.links || []).forEach(l => links.push(l));
  if (links.length) A.append(h('div', { class:'links' }, links.map(l => h('a', { href:l[1], target:'_blank', rel:'noopener' }, l[0]))));
  body.append(A); if (B.childNodes.length) body.append(B);
  art.append(body);
  return { el: art, mount: mount && it.lazy ? () => mountNear(art.querySelector(':scope > .stage, :scope > * > .stage') || art, mount) : mount };
}

async function runTry(t, out){
  out.hidden = false; out.innerHTML = '';
  const pre = h('pre', { class:'out' }, '読み込み中… ' + t.url);
  out.append(pre);
  if (t.image){
    pre.remove();
    out.append(h('img', { class:'try-img', src: t.url + (t.url.includes('?') ? '&' : '?') + '_=' + Date.now(), alt:'APIの返した画像' }));
    return;
  }
  try{
    const r = await fetch(t.url, t.opts || {});
    const ct = r.headers.get('content-type') || '';
    let text, json = null;
    if (ct.includes('json')){ json = await r.json(); text = JSON.stringify(json, null, 2); }
    else text = await r.text();
    if (text.length > 2400) text = text.slice(0, 2400) + '\n…（以下省略）';
    pre.textContent = 'HTTP ' + r.status + '  ' + t.url + '\n\n' + text;
    if (json && t.imageFrom){
      const src = t.imageFrom(json);
      if (src) out.prepend(h('img', { class:'try-img', src, alt:'APIの返した画像', style:'margin-bottom:8px' }));
    }
  }catch(e){
    pre.textContent = '取得できませんでした: ' + e.message + '\n\n考えられる原因: ネットワーク未接続 / CORS（ブラウザから直接呼べない）/ サービス側の停止・仕様変更。';
  }
}

/* ---- タブで見た目を切り替えるプレビュー ---- */
function switcher(el, cfg){
  const box = h('div', { class:'switcher' });
  const tabs = h('div', { class:'sw-tabs', role:'tablist' });
  const preview = h('div', { class:'sw-preview ' + (cfg.previewClass || '') });
  const info = h('div', { class:'sw-info' });
  preview.innerHTML = cfg.preview || '';
  let cleanup = null;
  function select(i){
    const o = cfg.options[i];
    cur = i;
    [...tabs.children].forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
    if (cleanup){ try{ cleanup(); }catch(e){} cleanup = null; }
    if (cfg.rerender) preview.innerHTML = cfg.preview || '';
    preview.className = 'sw-preview ' + (cfg.previewClass || '') + ' ' + (o.cls || '');
    if (o.style != null) preview.setAttribute('style', o.style); else preview.removeAttribute('style');
    if (o.apply) cleanup = o.apply(preview) || null;
    info.innerHTML = '';
    info.append(h('h4', null, o.label), o.en ? h('span', { class:'en', html:o.en }) : null);
    if (o.desc) info.append(h('p', { class:'desc', html:o.desc }));
    if (o.tags) info.append(h('div', { class:'tags' }, o.tags.map(t => h('span', { class:'tag' }, t))));
    if (o.prompt){
      const ps = [].concat(o.prompt);
      info.append(h('div', { class:'prompt' }, h('div', { class:'prompt-head' }, h('span', null, 'AIへの指示例'), copyBtn(() => ps.join('\n'))), ps.map(p => h('p', { text:p }))));
    }
    if (o.code) info.append(codeBlock(o.code, o.codeLabel));
  }
  cfg.options.forEach((o, i) => tabs.append(h('button', { class:'sw-tab', type:'button', role:'tab', tabindex:'-1', onclick: () => select(i) }, o.label)));
  // スマホでは3段にして横へ送る（見本がすぐ下に見える）。右に続きがある間は、右はしをぼかす
  const many = cfg.options.length > 9, more = () => tabs.toggleAttribute('data-more', tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 4);
  if (many){ tabs.classList.add('many'); tabs.addEventListener('scroll', more, { passive:true }); new ResizeObserver(more).observe(tabs); }
  let cur = 0;
  tabs.addEventListener('keydown', (e) => {
    const k = { ArrowRight:1, ArrowLeft:-1, ArrowDown:1, ArrowUp:-1 }[e.key];
    if (!k) return;
    e.preventDefault();
    const n = cfg.options.length, i = (cur + k + n) % n;
    select(i); tabs.children[i].focus();
  });
  box.append(tabs, many ? h('p', { class:'sw-more' }, `全${cfg.options.length}種類。横へ送って選べます。`) : '', h('div', { class:'sw-body' }, preview, info));
  el.append(box);
  select(cfg.start || 0);
}

/* ---- ページ全体 ---- */
function render(cfg){
  pageAccent = cfg.accent || null; paint();
  assignLevels(cfg, location.pathname.split('/').pop() || 'index.html');   // 項目の段階（data/levels.js）
  document.title = cfg.title + ' | Vibe Coding 辞典';
  const tb = topbar(cfg);
  document.body.prepend(h('a', { class:'skip-link', href:'#main' }, '本文へ移動'));
  document.body.append(tb.bar);

  let total = 0;
  const panels = [];
  const tabBtns = [];
  const main = h('main', { id:'main', tabindex:'-1' });
  const tabsInner = h('div', { class:'wrap tabs-inner', role:'tablist' });
  // タブが横にはみ出すときは、端をぼかして ‹ › ボタンを出し、続きがあることを見せる
  const scrollTabs = (dir) => tabsInner.scrollBy({ left: dir * tabsInner.clientWidth * .7, behavior:'smooth' });
  const nav = h('nav', { class:'tabs', 'aria-label':'カテゴリ' }, tabsInner,
    h('button', { class:'tabs-more l', type:'button', tabindex:'-1', 'aria-hidden':'true', onclick:() => scrollTabs(-1) }, '‹'),
    h('button', { class:'tabs-more r', type:'button', tabindex:'-1', 'aria-hidden':'true', onclick:() => scrollTabs(1) }, '›'));
  const tabEdges = () => {
    const max = tabsInner.scrollWidth - tabsInner.clientWidth;
    nav.classList.toggle('more-l', tabsInner.scrollLeft > 4);
    nav.classList.toggle('more-r', tabsInner.scrollLeft < max - 4);
  };
  tabsInner.addEventListener('scroll', tabEdges, { passive:true });
  watchResize(tabsInner, tabEdges);

  cfg.tabs.forEach((tab, ti) => {
    const panel = h('section', { class:'panel', id:'panel-' + tab.id, role:'tabpanel', 'aria-labelledby':'tab-' + tab.id, tabindex:'-1' });
    const wrap = h('div', { class:'wrap' });
    panel.append(wrap);
    wrap.append(h('h2', { class:'panel-title' }, tab.label));
    if (tab.intro) wrap.append(h('p', { class:'intro', html: tab.intro }));
    const mounts = [];
    let count = 0;
    (tab.sections || []).forEach((sec, si) => {
      const s = h('div', { class:'sec' });
      if (sec.title){
        // 「触って理解する」のような決まり文句の見出しには、中身の名前の見出しも用意しておく（学習コースの段階で切り替える）
        const generic = /^(触って|動かして|試して)(理解|確かめ|みる)/.test(strip(sec.title)) && sec.items && sec.items.length;
        s.append(h('h3', { class:'sec-title' }, h('span', { class:'no' }, String(si + 1).padStart(2, '0')),
          generic ? [h('span', { class:'vd-generic', html: cutSec(sec.title) }), h('span', { class:'vd-specific' }, '見本：' + sec.items.slice(0, 3).map(it => strip(it.name).trim()).join('・') + (sec.items.length > 3 ? ' ほか' : ''))] : h('span', { html: cutSec(sec.title) })));
      }
      if (sec.note) s.append(h('p', { class:'sec-note', html: sec.note }));
      if (sec.custom){
        const c = h('div', { class:'custom-block' });
        s.append(c);
        mounts.push(() => sec.custom(c));
        s.dataset.custom = '1';
      }
      if (sec.html) s.append(h('div', { class:'custom-block', html: sec.html }));
      if (sec.table){
        // スマホでは1行を1つのまとまりに積む（dict.css）。積んでも表として読み上げられるよう、役目を書いておく
        const heads = sec.table.head.map(strip), tbl = h('table', { class:'data' + (heads.length > 2 ? ' many' : ''), role:'table' });
        tbl.append(h('thead', { role:'rowgroup' }, h('tr', { role:'row' }, sec.table.head.map(x => h('th', { role:'columnheader', html:x })))));
        const tb2 = h('tbody', { role:'rowgroup' });
        sec.table.rows.forEach((r, ri) => {
          const tr = h('tr', { role:'row' }, r.map((x, i) => h('td', { role:'cell', 'data-l':i ? heads[i] || null : null, html: String(x) })));
          tr.dataset.s = norm(r.join(' '));
          const lv = sec._lvRows && sec._lvRows[ri];
          if (isLv(lv)){ tr.dataset.lv = lv; if (tr.firstChild) tr.firstChild.append(levelBadge(lv)); }
          tb2.append(tr); count++;
        });
        tbl.append(tb2);
        s.append(h('div', { class:'table-wrap' }, tbl));
        // 表の出典と確認日（VD.annotate で節の題名に付けた物）
        if (sec.source || sec.checked || sec.verify) s.append(checkedLine(sec));
      }
      if (sec.items && sec.items.length){
        const layout = sec.layout || 'cards';
        const grid = h('div', { class:'grid ' + layout });
        sec.items.forEach(it => {
          const r = renderItem(it, layout);
          grid.append(r.el);
          if (r.mount) mounts.push(r.mount);
          count++;
        });
        s.append(grid);
        if (layout !== 'rows') watchResize(grid, () => soloMark(grid));
      }
      if (sec.after) s.append(h('div', { class:'note ' + (sec.after.type || 'point'), html: '<b>' + (sec.after.label || 'ポイント') + '</b>' + sec.after.text }));
      wrap.append(s);
    });
    total += count;
    main.append(panel);
    panels.push({ tab, panel, mounts, mounted:false });
    const b = h('button', { class:'tab', type:'button', role:'tab', id:'tab-' + tab.id, 'aria-selected':'false', tabindex:'-1', 'aria-controls':'panel-' + tab.id, onclick: () => { select(ti, true); } },
      tab.icon ? h('span', null, tab.icon) : null, tab.label, h('span', { class:'n' }, String(count)));
    tabBtns.push(b);
    tabsInner.append(b);
  });
  main.append(h('div', { class:'wrap empty-search' }, '該当する項目が見つかりませんでした。別の言い方（英語・ひらがな・カタカナ）でも試してみてください。'));

  const here = dictOf(location.pathname.split('/').pop()), part = partOf(here);
  const hero = h('section', { class:'hero' }, h('div', { class:'wrap' },
    here && coverOf(here.file) ? h('div', { class:'hero-art', 'aria-hidden':'true', html:artOf(coverOf(here.file)) }) : null,
    part ? h('p', { class:'where' }, h('a', { href:'index.html#' + part.id, title:part.label + 'の一覧を見る' }, partBadge(part)), h('span', null, h('span', { class:'pn' }, part.name + ' › '), here.group)) : null,
    h('p', { class:'eyebrow' }, (cfg.icon ? cfg.icon + '  ' : '') + (cfg.en || '')),
    h('h1', null, ...titleParts(cfg.title)),
    part ? h('p', { class:'doing', style:'--c:' + part.color }, h('b', null, 'ここですること'), h('span', null, here.use), part.id === 'extra' ? h('small', null, 'この辞典は別冊で、バイブコーディングの本編とは別のテーマです。', here.rel ? 'つながり：' + here.rel + '。' : null) : part.id === 'other' ? h('small', null, 'この辞典は「その他」で、語彙の辞典ではなく、AIで用事を進める手順をまとめています。') : part.id === 'base' ? h('small', null, '本編で作ったものを、理解・点検・公開するときに使います。') : null) : null,
    cfg.lead ? leadBlock(cfg.lead) : null,
    h('div', { class:'stats' },
      h('span', { class:'stat' }, h('b', null, String(total)), ' 項目'),
      h('span', { class:'stat' }, h('b', null, String(cfg.tabs.length)), ' カテゴリ'),
      here && META[here.file] ? h('span', { class:'stat' }, '最終更新 ', h('b', null, h('time', { datetime:META[here.file].updated }, fmtDate(META[here.file].updated)))) : null,
      (cfg.stats || []).map(s => h('span', { class:'stat', html:s })))));
  const guide = h('section', { class:'guide', 'aria-label':'使い方と学習コース' }, h('div', { class:'wrap' },
    cfg.howto ? h('details', { class:'howto-d' }, h('summary', null, 'この辞典の使い方'),
      h('div', { class:'howto' }, cfg.howto.map(x => h('div', null, h('b', null, x[0]), h('span', { html:x[1] }))))) : null));

  const lvf = levelFilter({ main, panels, tabBtns, rerun:() => runSearch(tb.input.value) });   // 初心者向け／発展のしぼり込み
  if (lvf) main.prepend(lvf.bar);
  const fcf = facetFilter({ main, panels, tabBtns, cfg, file:location.pathname.split('/').pop() || 'index.html', lvf, rerun:() => runSearch(tb.input.value) });   // 札（手ざわり・用途など）でしぼり込む
  if (fcf) (lvf ? lvf.bar.after(fcf.bar) : main.prepend(fcf.bar));
  document.body.append(hero, guide, nav, main, related(), nextBook(), footer(), toTop());
  tabEdges();
  markArrows(document.body);
  favMount(panels);   // 項目と表の行に「お気に入り」の ☆
  if (window.LEARN) window.LEARN.mount({ hero, guide });

  function mountPanel(p){
    if (p.mounted) return;
    p.mounted = true;
    p.mounts.forEach(fn => { try{ fn(); }catch(e){ console.error(e); } });
  }
  let active = 0;
  // 選んだタブを、目次の枠の中だけで見える所へ送る（scrollIntoView は、背の低い画面でページごと下へ送ってしまう）
  const showTab = (b) => [tabsInner, nav].forEach(box => {
    const a = b.getBoundingClientRect(), n = box.getBoundingClientRect(), pad = 60;
    if (box.scrollWidth > box.clientWidth) box.scrollLeft += a.left < n.left + pad ? a.left - n.left - pad : a.right > n.right - pad ? a.right - n.right + pad : 0;
    if (box.scrollHeight > box.clientHeight && getComputedStyle(box).overflowY !== 'visible') box.scrollTop += a.top < n.top ? a.top - n.top : a.bottom > n.bottom ? a.bottom - n.bottom : 0;
  });
  // 書体があとから届いて幅が変わった時・画面の幅が変わった時も、選んだタブを見える所に保つ（人が自分で列を送ったあとは動かさない）
  let keepTab = true; const reshow = () => { if (keepTab) showTab(tabBtns[active]); };
  ['pointerdown', 'wheel', 'touchstart'].forEach(t => nav.addEventListener(t, () => { keepTab = false; }, { passive:true }));
  watchResize(tabsInner, reshow);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', reshow);
  function select(i, scroll){
    active = i; keepTab = true;
    panels.forEach((p, j) => p.panel.classList.toggle('on', i === j));
    tabBtns.forEach((b, j) => { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
    mountPanel(panels[i]);
    try{ history.replaceState(null, '', '#' + panels[i].tab.id); }catch(e){}
    showTab(tabBtns[i]);
    if (scroll){
      const y = nav.getBoundingClientRect().top + scrollY - parseInt(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h'));
      if (scrollY > y) scrollTo({ top:y });
    }
  }
  // タブの標準的なキー操作：← → で隣のタブ、Home / End で最初と最後
  tabsInner.addEventListener('keydown', (e) => {
    const k = { ArrowRight:1, ArrowLeft:-1, Home:'first', End:'last' }[e.key];
    if (k == null) return;
    e.preventDefault();
    const n = tabBtns.length, i = k === 'first' ? 0 : k === 'last' ? n - 1 : (active + k + n) % n;
    select(i, true); tabBtns[i].focus();
  });
  const startId = decodeURIComponent(location.hash.slice(1));
  const startIdx = Math.max(0, panels.findIndex(p => p.tab.id === startId));
  select(startIdx);
  addEventListener('hashchange', () => {
    const i = panels.findIndex(p => p.tab.id === decodeURIComponent(location.hash.slice(1)));
    if (i >= 0 && i !== active) select(i, true);
  });

  /* 検索 */
  let timer;
  tb.input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => runSearch(tb.input.value), 120);
  });
  function runSearch(q){
    const terms = norm(q).split(/\s+/).filter(Boolean);
    if (!terms.length){
      main.classList.remove('searching', 'allmiss');
      document.querySelectorAll('.nohit').forEach(x => x.classList.remove('nohit'));
      select(active);
      if (lvf) lvf.searched([]);
      if (fcf) fcf.searched([]);
      return;
    }
    main.classList.add('searching');
    let any = false;
    panels.forEach(p => {
      let pHit = false;
      p.panel.querySelectorAll('.sec').forEach(sec => {
        let sHit = false;
        sec.querySelectorAll('.item[data-s], tbody tr[data-s]').forEach(it => {   // 見本の中の表の行には data-s が無い。入れると、検索が途中で止まる
          const ok = terms.every(t => it.dataset.s.includes(t)) && (!lvf || lvf.shows(it)) && (!fcf || fcf.shows(it));
          it.classList.toggle('nohit', !ok);
          if (ok) sHit = true;
        });
        sec.classList.toggle('nohit', !sHit);
        if (sHit) pHit = true;
      });
      p.panel.classList.toggle('nohit', !pHit);
      if (pHit){ any = true; mountPanel(p); }
    });
    main.classList.toggle('allmiss', !any);
    if (lvf) lvf.searched(terms);
    if (fcf) fcf.searched(terms);
  }
  // 一覧ページの横断検索から来たとき（?q=…）は、その言葉で検索した状態で開く。URL の ?q= は残さない
  try{
    const q0 = new URLSearchParams(location.search).get('q');
    if (q0){ tb.input.value = q0; runSearch(q0); history.replaceState(null, '', location.pathname + location.hash); }
  }catch(e){}
  return { select };
}

/* ---- サイズ・拡大率の変化を見張る（まとめて1回だけ確認する） ---- */
const RESIZE_CHECKS = new Set();
let resizeTimer = null;
function resizeSoon(){ clearTimeout(resizeTimer); resizeTimer = setTimeout(() => RESIZE_CHECKS.forEach(fn => { try{ fn(); }catch(e){ console.error(e); } }), 180); }
const resizeObs = 'ResizeObserver' in window ? new ResizeObserver(resizeSoon) : null;
addEventListener('resize', resizeSoon);   // ブラウザの拡大・縮小でも発生する
function watchResize(el, fn){ RESIZE_CHECKS.add(fn); if (resizeObs) resizeObs.observe(el); }

/* ---- ちょっとしたデモ用ユーティリティ ---- */
// requestAnimationFrame ループ。画面外・非表示中は描画をスキップし、戻り値で停止できる。
// 要素がページから取り除かれたら（デモの作り直しなど）自動で止まる。
// 見本の枠の中なら、再生の道具（下の「見本の再生の道具」）の速さと一時停止に合わせて、時間の進み（dt と t）を変える。
function loop(el, fn){
  let id, last = SPD_NOW(), alive = true, seen = false;
  const sp = spdOf(el);
  if (sp) sp.found('loop');
  function frame(now){
    if (!alive) return;
    if (el.isConnected) seen = true; else if (seen){ alive = false; return; }
    const real = Math.max(0, (now - last) / 1000); last = now;
    const rate = sp ? sp.rate() : 1, t = sp ? sp.clock(now) : now;   // 一時停止中は 0。1× のままなら t は今までと同じ値
    if (rate > 0 && el.isConnected && el.offsetParent !== null){ spdIn(sp, () => fn(Math.min(0.05, real) * rate, t / 1000)); if (sp) sp.drew(real); }
    id = SPD_RAF(frame);
  }
  id = SPD_RAF(frame);
  return () => { alive = false; cancelAnimationFrame(id); };
}
// ステージの実寸に合わせた高解像度キャンバスを作る（拡大表示でもにじまないよう最大3倍）
function canvas(el, w, hgt){
  w = el.clientWidth || w || 300; hgt = el.clientHeight || hgt || 170;
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const c = h('canvas', { width: Math.round(w * dpr), height: Math.round(hgt * dpr), style: 'width:100%;height:100%;display:block' });
  el.append(c);
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  return { c, ctx, w, h: hgt };
}

/* ---- 見本の再生の道具（速さの切り替え・一時停止） ----
   見本の枠（.stage）の下の端に細い帯を足し、「速さ 1倍 / 0.5倍 / 0.25倍」の切り替えと「一時停止・再開」を出す。保存はしない（開き直すと 1×）。
   見本の場所（.stage-inner）の大きさは変えない。枠の右上（↻ の横）は、見本の部品と重なることが多いので使わない。
   - CSS の transition・animation と WAAPI（el.animate）：枠の中の getAnimations() に playbackRate と pause()／play() を当てる。
     あとから始まる動きにも当てるため、el.animate・animationstart・transitionrun・枠の中の書き換えのたびに当て直す。
   - VD.loop：時間の進み（dt と t）に倍率をかけ、一時停止中は描かない（上の loop を参照）。
     枠の中のコード（init・枠の中の操作・VD.loop・そこから続くタイマー）が読む performance.now() も、枠ごとの時計（遅くすると遅く進む）にする。
     1× のまま変えなければ、時計は本物と同じ値なので、今までと何も変わらない。
   - それ以外の JS で動く見本（自分で回す requestAnimationFrame、短い setInterval）は速さを変えられないので、道具の代わりに「速さ 1倍（固定）」を出す。
     見分けるため、下で requestAnimationFrame などを包み、どの枠のコードが呼んだかを数える。
   - 動き（0.2秒以上）が見つかった枠にだけ出す。「実務のUI」（.us）の見本には出さない。
   - 動きを減らす設定のとき：いつまでもくり返す見本は、SPD_REST 秒動いた所で止めて ▶ を出す。▶ を押すか、見本に触ると動く。
     止めた時の1枚を選びたい見本は、CSS に --rest:1.3（動きの何秒目か）と書く。
     JS で自分で回し続ける見本は、SPD_HOLD ミリ秒で次の呼び出しを待たせ、触ると続きから動かす。
     自分で1枚に止める作りの見本（動きの表現集・実務のUI・実践例集）と、1回で終わる動きには何もしない。
   renderItem の中では、①枠を作ったら spdAttach、②init を run の中で呼ぶ、③作り終えたら mounted、の3か所だけ。 */
const SPD_RATES = [1, .5, .25], SPD_REST = 1.2, SPD_HOLD = 5000;
const SPD_OK = typeof window.requestAnimationFrame === 'function' && typeof performance !== 'undefined';   // 道具（node で読むとき）では包まない
const SPD_RAF = SPD_OK ? window.requestAnimationFrame.bind(window) : null, SPD_TIMEOUT = SPD_OK ? window.setTimeout.bind(window) : null, SPD_NOW = SPD_OK ? performance.now.bind(performance) : () => 0;
const SPD_STAGES = new WeakMap();   // 枠 → 道具
let spdCur = null, spdDepth = 0, spdAge = 0;    // いまコードを動かしている枠と、requestAnimationFrame が何回続けて呼ばれたか、始まりから続けて何ミリ秒か
function spdOf(node){ const st = node && node.closest ? node.closest('.stage') : null; return st ? SPD_STAGES.get(st) || null : null; }
function spdIn(sp, fn, depth = 0, age = 0){ const p = spdCur, pd = spdDepth, pa = spdAge; spdCur = sp; spdDepth = depth; spdAge = age; try{ return fn(); } finally{ spdCur = p; spdDepth = pd; spdAge = pa; } }
if (SPD_OK) (function(){
  const G = window, raf = G.requestAnimationFrame, sto = G.setTimeout, siv = G.setInterval, pn = performance.now, ani = window.Element && Element.prototype.animate;
  const bind = (cb, sp, d, age) => typeof cb !== 'function' ? cb : function(){ const a = arguments, t = this; return spdIn(sp, () => cb.apply(t, a), d, age); };
  G.requestAnimationFrame = function(cb){ const sp = spdCur, d = sp ? spdDepth + 1 : 0, age = sp ? spdAge + 17 : 0, go = () => raf.call(G, bind(cb, sp, d, age)); if (sp && d >= 6) sp.found('raf'); return sp && age > SPD_HOLD && sp.wait(go) ? 0 : go(); };
  G.setTimeout = function(cb, ms, ...a){ const sp = spdCur, d = spdDepth, age = sp ? spdAge + (+ms || 0) : 0, go = () => sto.call(G, bind(cb, sp, d, age), ms, ...a); return sp && spdAge > SPD_HOLD && sp.wait(go) ? 0 : go(); };
  G.setInterval = function(cb, ms, ...a){ const sp = spdCur; if (sp && (+ms || 0) < 200) sp.found('timer'); if (!sp || typeof cb !== 'function') return siv.call(G, cb, ms, ...a);
    let age = spdAge; return siv.call(G, function(){ const x = arguments, t = this; if ((age += +ms || 0) > SPD_HOLD && sp.wait()) return; return spdIn(sp, () => cb.apply(t, x), 0, age); }, ms, ...a); };
  try{ performance.now = function(){ const t = pn.call(performance); return spdCur ? spdCur.clock(t) : t; }; }catch(e){}
  const IO = G.IntersectionObserver;   // 見えたら始まる動きも、作った枠のものとして数える
  if (IO) G.IntersectionObserver = class extends IO { constructor(cb, o){ super(bind(cb, spdCur, 0), o); } };
  if (ani) Element.prototype.animate = function(){ const a = ani.apply(this, arguments), sp = spdOf(this); if (sp) sp.adopt(a); return a; };
})();
function spdAttach(stage){
  let ri = 0, paused = false, kind = '', ui = null, rateBtn = null, pauseBtn = null, mo = null, off = 0, mark = 0;
  const f = {}, applied = new WeakMap(), held = new Set();
  let calm = SPD_OK && !(window.MX || window.US || window.XS) && matchMedia('(prefers-reduced-motion: reduce)').matches, drawn = 0, resting = false; const waits = [];
  const active = () => ri > 0 || paused;
  const anims = () => { try{ return stage.getAnimations({ subtree:true }); }catch(e){ return []; } };
  const onClock = (a) => !a.timeline || a.timeline === document.timeline;   // スクロールで進む動き（animation-timeline）は時間で動かないので触らない
  const long = (a) => { try{ const t = a.effect && a.effect.getComputedTiming(); return onClock(a) && (!t || t.endTime >= 200); }catch(e){ return false; } };
  const secs = (v) => String(v || '').split(',').map(s => parseFloat(s) * (/ms\s*$/.test(s) ? .001 : 1) || 0);
  const ctl = {
    rate: () => paused ? 0 : SPD_RATES[ri],
    // 枠の時計（ミリ秒）。本物の時刻 real に、遅くした・止めた分のずれ off を足す
    clock(real){ if (real > mark){ if (mark) off += (real - mark) * (ctl.rate() - 1); mark = real; } return real + off; },
    run: (fn) => spdIn(ctl, fn),
    found, adopt,
    // 動きを減らす設定で、まだ触られていなければ、次の呼び出しをあずかって止める（止めたら true）
    wait(go){ if (!calm) return false; if (go) waits.push(go); if (kind === 'ok'){ if (!paused) setPaused(true); } else if (kind && ui && !ui.dataset.held){ ui.dataset.held = '1'; ui.firstChild.textContent = '▶ 動かす'; } return true; },
    drew(sec){ if (calm && (drawn += Math.min(.05, sec)) >= SPD_REST) rest(); },   // VD.loop が1回描いた
    // 見本を作り終えたとき（↻・幅の変化での作り直しも）
    mounted(){
      if (active()) sync();
      if (!f.anim) SPD_RAF(() => SPD_RAF(scan));
    },
  };
  SPD_STAGES.set(stage, ctl);
  // 枠の中の操作から始まったコードを、この枠のものとして数える
  const enter = () => { spdCur = ctl; spdDepth = 0; spdAge = 0; SPD_TIMEOUT(() => { if (spdCur === ctl) spdCur = null; }, 0); };
  const leave = () => { if (spdCur === ctl) spdCur = null; };
  ['pointerdown', 'pointerup', 'pointermove', 'pointerover', 'pointerout', 'click', 'dblclick', 'input', 'change', 'keydown', 'keyup', 'focusin', 'wheel', 'touchstart', 'touchend'].forEach(t => { stage.addEventListener(t, enter, true); stage.addEventListener(t, leave); });
  // 動きを減らす設定：くり返しの動きが見えはじめたら、SPD_REST 秒で止める。人が触ったら動かし、もう自動では止めない
  const endless = (a) => { try{ return onClock(a) && a.playState === 'running' && a.effect.getComputedTiming().endTime === Infinity; }catch(e){ return false; } };
  function rest(){
    resting = false; if (!calm || paused || kind !== 'ok') return;
    const L = anims().filter(endless); if (!f.loop && !L.length) return;
    setPaused(true);
    // 見本の CSS に --rest（秒）があれば、その時刻の1枚にそろえる
    L.forEach(a => { try{ const v = parseFloat(getComputedStyle(a.effect.target).getPropertyValue('--rest')); if (v >= 0) a.currentTime = v * 1000 + a.effect.getTiming().delay; }catch(e){} });
  }
  if (calm){
    stage.addEventListener('animationstart', () => { if (calm && !resting){ resting = true; SPD_TIMEOUT(rest, SPD_REST * 1000); } });
    ['pointerdown', 'keydown', 'input'].forEach(t => stage.addEventListener(t, (e) => {
      if (!calm || (t === 'keydown' && e.key === 'Tab')) return;
      const on = (q) => e.target.closest && e.target.closest(q);
      calm = false; if (paused && !on('.spd')) setPaused(false);
      const L = waits.splice(0); if (!on('.replay')) L.forEach(go => go());   // ↻ は作り直すので、あずかった分は捨てる
      if (kind === 'fixed' && ui.dataset.held) SPD_TIMEOUT(build, 400);
    }, true));
  }
  // ↻ でやり直すときは、速さは保ち、一時停止だけ解く
  stage.addEventListener('click', (e) => { if (paused && e.target.closest && e.target.closest('.replay')) setPaused(false); }, true);
  const onAnim = () => { if (active()) sync(); else if (!f.anim && anims().some(long)) found('anim'); };
  stage.addEventListener('animationstart', onAnim);
  stage.addEventListener('transitionrun', onAnim);

  // 作ったときに動きがあるか（動いている物と、CSS に書かれた transition・animation）を調べる
  function scan(){
    if (f.anim) return;
    if (anims().some(long)){ found('anim'); return; }
    const inner = stage.querySelector('.stage-inner'); if (!inner) return;
    const els = [...inner.querySelectorAll('*')].slice(0, 400);
    for (const el of els){
      const cs = getComputedStyle(el);
      const tr = Math.max(...secs(cs.transitionDuration)) + Math.max(0, ...secs(cs.transitionDelay));
      const an = cs.animationName && cs.animationName !== 'none' ? Math.max(...secs(cs.animationDuration)) : 0;
      if (tr >= .2 || an >= .2){ found('anim'); return; }
    }
  }
  function found(k){
    if (f[k]) return;
    f[k] = 1;
    const fixed = !!(f.raf || f.timer);
    const next = fixed ? 'fixed' : (f.anim || f.loop) ? 'ok' : '';
    if (next === kind) return;
    if (fixed){ if (active()){ ri = 0; setPaused(false); } off = 0; }   // 途中で JS の動きが見つかったら、元の速さと本物の時計に戻してから「固定」にする
    kind = next;
    build();
  }
  function adopt(a){
    if (!f.anim && long(a)) found('anim');
    if (kind === 'fixed' || !onClock(a)) return;
    const r = SPD_RATES[ri], was = applied.get(a) || 1;
    try{
      if (r !== was){ a.playbackRate = a.playbackRate / was * r; applied.set(a, r); }   // 見本が逆再生（負の値）にしていても向きは保つ
      if (paused && a.playState === 'running'){ a.pause(); held.add(a); }
    }catch(e){}
  }
  function sync(){ anims().forEach(adopt); }
  function watch(){
    if (active() && !mo && 'MutationObserver' in window){ mo = new MutationObserver(() => { if (active()) sync(); }); mo.observe(stage, { subtree:true, childList:true, attributes:true }); }
    else if (!active() && mo){ mo.disconnect(); mo = null; }
  }
  function setRate(i){ ctl.clock(SPD_NOW()); ri = i; sync(); watch(); draw(); }
  function setPaused(v){
    ctl.clock(SPD_NOW()); paused = v;
    if (!v){ held.forEach(a => { try{ if (a.playState === 'paused') a.play(); }catch(e){} }); held.clear(); }
    sync(); watch(); draw();
  }
  function build(){
    if (ui) ui.remove();
    ui = rateBtn = pauseBtn = null;
    if (!kind || stage.querySelector(':scope > .stage-inner > .us')) return;   // 「実務のUI」は、押して使う画面そのもの。止めるとボタンが効かずこわれて見えるので、道具を付けない
    stage.classList.toggle('has-spd', !!kind);
    if (!kind) return;
    if (kind === 'fixed'){
      ui = h('div', { class:'spd' },
        h('button', { type:'button', class:'spd-fixed', title:'この見本は速さを変えられません', onclick: () => ui.dataset.held || toast('この見本は JavaScript で時間を数えて動かしているので、速さを変えられません') }, '速さ 1倍（固定）'));
    } else {
      rateBtn = h('button', { type:'button', class:'spd-rate', onclick: () => setRate((ri + 1) % SPD_RATES.length) });
      pauseBtn = h('button', { type:'button', class:'spd-pause', onclick: () => setPaused(!paused) });
      ui = h('div', { class:'spd', role:'group', 'aria-label':'見本の再生' }, rateBtn, pauseBtn);
      draw();
    }
    stage.append(ui);
  }
  function draw(){
    if (!rateBtn) return;
    const r = SPD_RATES[ri], nx = SPD_RATES[(ri + 1) % SPD_RATES.length];
    rateBtn.textContent = `速さ ${r}倍`;
    rateBtn.setAttribute('aria-label', `速さ ${r}倍（押すと ${nx}倍）`);
    rateBtn.title = `再生の速さ：今は ${r}倍。押すと ${nx}倍`;
    rateBtn.classList.toggle('on', ri > 0);
    pauseBtn.textContent = paused ? '▶' : '❚❚';
    pauseBtn.setAttribute('aria-label', '一時停止');
    pauseBtn.setAttribute('aria-pressed', String(paused));
    pauseBtn.title = paused ? '再開する' : '一時停止する';
    pauseBtn.classList.toggle('on', paused);
  }
  return ctl;
}

/* ---- 項目の段階（初心者向け／発展） ----
   決め方の規則と辞典ごとの指定は data/levels.js（window.VD_LEVELS）。ここでは、それを項目に当てはめ（assignLevels）、
   ページの上の「すべて／初心者向け／発展」でしぼり込む（levelFilter）。選んだものは localStorage（vd-level）に覚える。
   render の中では、①最初に assignLevels、②項目と表の行に data-lv と札、③levelFilter を置く、④検索で shows を使う、の4か所だけ。 */
const LEVEL_KEY = 'vd-level';
const LEVEL_NAME = { basic:'初心者向け', adv:'発展' };
const isLv = (v) => v === 'basic' || v === 'adv';
const lvKey = (s) => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
// cfg の項目に段階を付ける（項目は it._lv、表の行は sec._lvRows、節の既定は sec._lv）。
// 戻り値：{ basic, adv, unused }（unused は data/levels.js の指定のうち、どの項目・節・タブにも当たらなかったもの）
function assignLevels(cfg, file){
  const L = (typeof window !== 'undefined' && window.VD_LEVELS) || {}, R = L.rules || {}, D = (L.dicts || {})[file] || {};
  const items = D.items || {}, secs = D.sections || {}, tabs = D.tabs || {};
  const seen = new Set(), out = { basic:0, adv:0, unused:[] };
  const basicTag = (tags) => (tags || []).some(t => (R.basicTags || []).includes(lvKey(t)));
  const pick = (name, tags, base) => {
    const k = lvKey(name);
    if (k && isLv(items[k])){ seen.add('items:' + k); return items[k]; }
    if (basicTag(tags)) return 'basic';
    return base;
  };
  (cfg.tabs || []).forEach((tab, ti) => {
    if (isLv(tabs[tab.id])) seen.add('tabs:' + tab.id);
    let first = true;
    (tab.sections || []).forEach(sec => {
      const title = lvKey(sec.title), sk = tab.id + '/' + title;
      if (R.chapterTitle && R.chapterTitle.test(title)) first = true;
      if (isLv(secs[sk])) seen.add('sections:' + sk);
      const rows = sec.table && Array.isArray(sec.table.rows) ? sec.table.rows : [];
      if (!(sec.items || []).length && !rows.length && !sec.html) return;
      // 節としての段階（項目ごとの指定・札がないときに使う）
      const base = isLv(sec.level) ? sec.level : isLv(secs[sk]) ? secs[sk] : isLv(tab.level) ? tab.level : isLv(tabs[tab.id]) ? tabs[tab.id] : isLv(D.all) ? D.all
        : R.advTitle && R.advTitle.test(title) ? 'adv' : R.basicTitle && R.basicTitle.test(title) ? 'basic' : isLv(D.default) ? D.default : (ti === 0 || first) ? 'basic' : 'adv';
      if ((sec.items || []).length || rows.length) first = false;
      sec._lv = base;
      (sec.items || []).forEach(it => { it._lv = isLv(it.level) ? it.level : pick(it.name || it.en, it.tags, base); out[it._lv]++; });
      sec._lvRows = rows.map(r => { const v = pick(Array.isArray(r) ? r[0] : '', null, base); out[v]++; return v; });
    });
  });
  Object.keys(items).forEach(k => { if (!seen.has('items:' + k)) out.unused.push('items: ' + k); });
  Object.keys(secs).forEach(k => { if (!seen.has('sections:' + k)) out.unused.push('sections: ' + k); });
  Object.keys(tabs).forEach(k => { if (!seen.has('tabs:' + k)) out.unused.push('tabs: ' + k); });
  return out;
}
function levelBadge(lv){ return isLv(lv) ? h('span', { class:'lv-tag lv-' + lv }, LEVEL_NAME[lv]) : null; }
function readLevel(){ try{ const v = localStorage.getItem(LEVEL_KEY); if (isLv(v)) return v; }catch(e){} return 'all'; }
function saveLevel(v){ try{ isLv(v) ? localStorage.setItem(LEVEL_KEY, v) : localStorage.removeItem(LEVEL_KEY); }catch(e){} }
// 「すべて／初心者向け／発展」の切り替え。ctx = { main, panels, tabBtns, rerun（検索をやり直す） }
function levelFilter(ctx){
  const main = ctx.main, marked = [...main.querySelectorAll('[data-lv]')];
  // 全部が同じ段階の辞典（はじめてガイドなど）では、しぼり込みを出さない（札だけ付ける）
  if (new Set(marked.map(x => x.dataset.lv)).size < 2) return null;
  let cur = 'all', terms = [];
  const fmt = (n) => n.toLocaleString('ja-JP');
  const radios = [];
  const seg = h('fieldset', { class:'lv-seg' }, h('legend', null, '表示する項目'),
    h('div', { class:'lv-opts' }, [['all', 'すべて'], ['basic', LEVEL_NAME.basic], ['adv', LEVEL_NAME.adv]].map(([v, t]) => {
      const r = h('input', { type:'radio', name:'vd-level', value:v, onchange:() => { if (r.checked) set(v, true); } });
      radios.push(r);
      return h('label', null, r, h('span', null, t));
    })));
  const status = h('p', { class:'lv-status', 'aria-live':'polite' });
  const note = h('p', { class:'lv-note', 'aria-live':'polite' });
  const bar = h('div', { class:'wrap lv-bar' }, seg, status, note);
  // タブごとの「この段階の項目はありません」
  const empties = ctx.panels.map(p => { const e = h('p', { class:'lv-empty', hidden:true }); const t = p.panel.querySelector('.panel-title'); if (t) t.after(e); return e; });
  const shows = (el) => cur === 'all' || !el.dataset.lv || el.dataset.lv === cur;
  const other = () => cur === 'basic' ? 'adv' : 'basic';
  function set(v, save){
    cur = isLv(v) ? v : 'all';
    radios.forEach(r => { r.checked = r.value === cur; });
    if (cur === 'all') delete main.dataset.lvf; else main.dataset.lvf = cur;
    if (save) saveLevel(cur);
    let shown = 0;
    ctx.panels.forEach((p, i) => {
      const list = [...p.panel.querySelectorAll('[data-lv]')], vis = list.filter(shows).length;
      shown += vis;
      const n = ctx.tabBtns[i] && ctx.tabBtns[i].querySelector('.n'); if (n) n.textContent = String(vis);
      p.panel.querySelectorAll('.sec').forEach(s => { const l = s.querySelectorAll('[data-lv]'); s.classList.toggle('lvmiss', l.length > 0 && ![...l].some(shows)); });
      const e = empties[i]; e.hidden = !(list.length && !vis);
      e.textContent = e.hidden ? '' : `このタブには「${LEVEL_NAME[cur]}」の項目がありません。「${LEVEL_NAME[other()]}」の項目が ${fmt(list.length)} 件あります。`;
    });
    const b = marked.filter(x => x.dataset.lv === 'basic').length;
    status.textContent = cur === 'all' ? `全 ${fmt(marked.length)} 項目を表示しています（${LEVEL_NAME.basic} ${fmt(b)}・${LEVEL_NAME.adv} ${fmt(marked.length - b)}）。`
      : `「${LEVEL_NAME[cur]}」の ${fmt(shown)} 項目を表示しています（全 ${fmt(marked.length)} 項目）。`;
    if (save && ctx.rerun) ctx.rerun(); else searched(terms);
  }
  // 検索の結果のうち、しぼり込みで隠れている数を知らせる
  function searched(t){
    terms = t || [];
    note.textContent = '';
    if (cur === 'all' || !terms.length){ note.hidden = true; return; }
    const n = marked.filter(x => !shows(x) && terms.every(w => (x.dataset.s || '').includes(w))).length;
    note.hidden = !n;
    if (!n) return;
    note.append(`「${LEVEL_NAME[cur]}」だけを表示しています。「${LEVEL_NAME[other()]}」の項目にも ${fmt(n)} 件当たっています。`,
      h('button', { type:'button', class:'lv-all', onclick:() => { set('all', true); radios[0].focus(); } }, 'すべて表示'));
  }
  set(readLevel(), false);
  return { bar, shows, searched, set };
}

/* ---- お気に入り ----
   項目の ☆ を押すと、このブラウザの中（localStorage の vd-fav）にだけ保存する。集めたページは favorites.html。
   保存の形：{ v:1, items:[{ f:'glossary.html', t:'タブの id', n:'項目の名前', e:'英語名など（無ければ省く）', at:'足した日時（ISO）' }] }
   項目には id が無いので、f・t・n の3つで見分ける。n は見出しの文字（タグを除く）で、横断検索のデータ（assets/search-index.js）の名前と同じ取り方。
   項目へ飛ぶときは、横断検索と同じ「辞典.html?q=名前#タブ」を使う（favHref）。
   render の中では、①topbar に入口（favTopLink）、②描画のあとに favMount で項目と表の行に ☆ を付ける、の2か所だけ。 */
const FAV_KEY = 'vd-fav';
const favText = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const favKey = (x) => x.f + '\n' + x.t + '\n' + x.n;
const favCut = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
// 1件を正しい形にそろえる（読み込んだファイルの中身もここを通す）。形がおかしければ null
function favClean(x){
  if (!x || typeof x !== 'object') return null;
  const f = String(x.f || ''), t = favText(x.t), n = favText(x.n);
  if (!/^[a-z0-9][a-z0-9-]*\.html$/.test(f) || !t || t.length > 100 || !n || n.length > 300) return null;
  const o = { f, t, n }, e = favText(x.e), at = Date.parse(x.at);
  if (e) o.e = favCut(e, 70);
  if (!isNaN(at)) o.at = new Date(at).toISOString();
  return o;
}
function favList(){
  let raw = null;
  try{ raw = JSON.parse(localStorage.getItem(FAV_KEY) || 'null'); }catch(e){}
  const seen = new Set(), out = [];
  (raw && Array.isArray(raw.items) ? raw.items : []).forEach(x => { const c = favClean(x); if (c && !seen.has(favKey(c))){ seen.add(favKey(c)); out.push(c); } });
  return out;
}
// 保存して、ページの中の ☆ と件数を合わせ直す。保存できなかったら false
function favSave(list){
  try{ list.length ? localStorage.setItem(FAV_KEY, JSON.stringify({ v:1, items:list })) : localStorage.removeItem(FAV_KEY); }
  catch(e){ return false; }
  favSync();
  return true;
}
const favHref = (x, tab) => x.f + '?q=' + encodeURIComponent(x.n) + '#' + encodeURIComponent(tab || x.t);
function favPaint(b, on){ b.setAttribute('aria-pressed', String(on)); b.textContent = on ? '★' : '☆'; b.title = on ? 'お気に入りから外す' : 'お気に入りに足す'; }
// ページの中の ☆ と、上の帯の件数を、保存した中身に合わせる（ほかのタブで変えたときも）
function favSync(){
  if (typeof document === 'undefined' || !document.querySelectorAll) return;
  const list = favList(), have = new Set(list.map(favKey));
  document.querySelectorAll('.fav-btn').forEach(b => { if (b._fav) favPaint(b, have.has(favKey(b._fav))); });
  document.querySelectorAll('.fav-top-n').forEach(n => { n.textContent = String(list.length); });
  document.querySelectorAll('.fav-top').forEach(a => { a.setAttribute('aria-label', `お気に入り（${list.length} 件）`); });
  document.dispatchEvent(new CustomEvent('vd-fav'));
}
addEventListener('storage', (e) => { if (e.key === FAV_KEY || e.key === null) favSync(); });
function favButton(x, on){
  const b = h('button', { type:'button', class:'fav-btn', 'aria-label':'お気に入り：' + x.n });
  b._fav = x; favPaint(b, on);
  b.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    const list = favList(), i = list.findIndex(y => favKey(y) === favKey(x));
    if (i >= 0) list.splice(i, 1); else list.push(Object.assign({}, x, { at:new Date().toISOString() }));
    if (!favSave(list)){ toast('保存できませんでした（ブラウザの設定で保存が止められています）'); return; }
    toast(i >= 0 ? 'お気に入りから外しました' : 'お気に入りに足しました');
  });
  return b;
}
// 上の帯の「お気に入り（件数）」。項目のページは topbar が、ほかのページは <script> で置く
function favTopLink(){
  const here = location.pathname.split('/').pop(), n = favList().length;
  return h('a', { class:'fav-top', href:'favorites.html', title:'お気に入りを集めたページ', 'aria-label':`お気に入り（${n} 件）`, 'aria-current': here === 'favorites.html' ? 'page' : null },
    h('span', { class:'fav-top-i', 'aria-hidden':'true' }, '★'), h('span', { class:'fav-top-t' }, 'お気に入り'), h('span', { class:'fav-top-n' }, String(n)));
}
// 項目（カード・行）の見出しと、表の行の最初のマスに ☆ を付ける。panels は render の { tab, panel } の並び
function favMount(panels){
  const file = location.pathname.split('/').pop();
  if (!dictOf(file)) return;
  const have = new Set(favList().map(favKey));
  const make = (t, n, e) => { const x = { f:file, t, n }; if (e && e !== n) x.e = favCut(e, 70); return favButton(x, have.has(favKey(x))); };
  panels.forEach(({ tab, panel }) => {
    panel.querySelectorAll('.grid > .item').forEach(art => {
      const head = art.querySelector('.item-head'), h4 = head && head.querySelector('h4'), en = head && head.querySelector('.en');
      const name = favText(h4 && h4.textContent), enT = favText(en && en.textContent);
      if (!head || !(name || enT)) return;
      head.classList.add('has-fav');
      head.append(make(tab.id, name || enT, name ? enT : ''));
    });
    panel.querySelectorAll('.table-wrap > table.data > tbody > tr').forEach(tr => {
      const td = tr.cells[0]; if (!td) return;
      const badge = [...td.children].find(c => c.classList.contains('lv-tag'));
      const name = favText([...td.childNodes].filter(c => c !== badge).map(c => c.textContent).join(''));
      if (!name) return;
      td.insertBefore(make(tab.id, name, tr.cells[1] ? favText(tr.cells[1].textContent) : ''), badge || null);
    });
  });
}

// 項目に出典・確認日・確認の程度を付ける（辞典のデータの最後で使う）。map は {項目の名前: { source, checked, verify }}
// 出典と確認日の行（項目と、表のある節で使う）
function checkedLine(x){
  const src = [].concat(x.source || []);
  return h('p', { class:'checked' },
    x.checked ? h('span', null, '確認日：' + x.checked) : null,
    src.length ? h('span', null, '出典：', src.map((y, i) => [i ? '・' : '', Array.isArray(y) ? h('a', { href:y[1], target:'_blank', rel:'noopener' }, y[0]) : y])) : null,
    x.verify ? h('span', { class:'verify' }, '確認の程度：' + x.verify) : null);
}
function annotate(tabs, map){ const strip2 = (s) => String(s || '').replace(/<[^>]+>/g, '').trim(); const left = new Set(Object.keys(map)); tabs.forEach(t => (t.sections || []).forEach(s => { const sk = strip2(s.title); if (s.table && map[sk]){ Object.assign(s, map[sk]); left.delete(sk); } (s.items || []).forEach(it => { const k = strip2(it.name); if (map[k]){ Object.assign(it, map[k]); left.delete(k); } }); })); left.forEach(k => console.warn('annotate: 項目が見つかりません', k)); }
/* ---- 札でしぼり込む（手ざわり・用途など） ----
   辞典ごとの対応表は window.VD_FACETS['ページのファイル名']（または cfg.facets）。書いていない辞典では何も出さない。
   形：{ title:'しぼり込みの題', groups:[{ id, label, options:[['札の名前', '短い説明'], …] }], items:{ '項目の名前':['札', …] } }
     項目は名前（見出しの文字。タグを除く）で見分ける。札の名前は、すべての組の中で重ならないようにする。
   画面：組ごとに「すべて」と札のラジオボタンを並べる。組の中では1つ、組どうしは「かつ」で絞る。選んだものは覚えない。
     札の言葉は項目の検索用の文字にも足す（「弾む」で検索しても当たる）。
   段階のしぼり込み（levelFilter）・ページの中の検索と一緒に使える。段階の部品には手を入れず、ctx.lvf.shows を読むだけ。
   render の中では、①levelFilter のあとに facetFilter を置く、②検索で shows を使い、最後に searched を呼ぶ、の2か所だけ。
   点検：assignFacets が、名前で当たらない項目と知らない札を返す（node tools/check.js の 8）。 */
const fcKey = (s) => lvKey(s);
function facetsOf(cfg, file){
  const ok = (x) => x && typeof x === 'object' && Array.isArray(x.groups) ? x : null;
  const F = typeof window !== 'undefined' && window.VD_FACETS && typeof window.VD_FACETS === 'object' ? window.VD_FACETS : {};
  return ok(cfg && cfg.facets) || ok(F[file]);
}
// 対応表を項目に当てはめる。戻り値：{ hit（札の付いた項目の数）, per（札ごとの項目の数）, unused（当たらない項目名）, unknown（知らない札） }
function assignFacets(cfg, file){
  const F = facetsOf(cfg, file), out = { hit:0, per:{}, unused:[], unknown:[] };
  if (!F) return null;
  const known = new Set();
  (F.groups || []).forEach(g => (g.options || []).forEach(o => { known.add(o[0]); out.per[o[0]] = 0; }));
  const map = F.items || {}, seen = new Set();
  (cfg.tabs || []).forEach(tab => (tab.sections || []).forEach(sec => (sec.items || []).forEach(it => {
    const k = fcKey(it.name || it.en);
    if (!k || !map[k]) return;
    seen.add(k); out.hit++;
    map[k].forEach(t => { if (known.has(t)) out.per[t]++; });
  })));
  Object.keys(map).forEach(k => {
    if (!seen.has(k)) out.unused.push(k);
    [].concat(map[k]).forEach(t => { if (!known.has(t)) out.unknown.push(k + ' → ' + t); });
  });
  return out;
}
// しぼり込みの部品。ctx = { main, panels, tabBtns, cfg, file, lvf（段階のしぼり込み。無ければ null）, rerun（検索をやり直す） }
function facetFilter(ctx){
  const F = facetsOf(ctx.cfg, ctx.file);
  if (!F || !(F.groups || []).length) return null;
  const map = F.items || {}, groupOf = {};
  F.groups.forEach(g => (g.options || []).forEach(o => { groupOf[o[0]] = g.id; }));
  const SEL = '.grid > .item, .table-wrap > table.data > tbody > tr';
  const fmt = (n) => n.toLocaleString('ja-JP');
  const all = [...ctx.main.querySelectorAll(SEL)];
  // 項目の見出しから札を探して、要素に覚える。札の言葉は検索用の文字にも足す
  all.forEach(el => {
    const h4 = el.querySelector('.item-head h4'), tags = h4 ? map[fcKey(h4.textContent)] : null;
    el._fc = new Set(tags || []);
    if (tags && el.dataset.s != null) el.dataset.s += ' ' + norm(tags.join(' '));
  });
  const tagged = all.filter(el => el._fc.size);
  if (!tagged.length) return null;
  const cur = {};   // 組の id → 選んだ札（「すべて」なら無し）
  let terms = [];
  const lvShows = (el) => !ctx.lvf || ctx.lvf.shows(el);
  const active = () => Object.keys(cur).length > 0;
  const shows = (el) => Object.keys(cur).every(g => el._fc && el._fc.has(cur[g]));
  const radios = [], descs = {};
  const uid = 'vd-fc-' + Math.random().toString(36).slice(2, 7);
  const groups = F.groups.map(g => {
    const d = h('p', { class:'fc-desc', id:uid + '-' + g.id });
    descs[g.id] = d;
    // 札の数（その組で項目がある札だけ出す）
    const opts = (g.options || []).filter(o => tagged.some(el => el._fc.has(o[0])));
    return h('fieldset', { class:'fc-group', 'aria-describedby':d.id }, h('legend', null, g.label),
      h('div', { class:'fc-opts' }, [['', 'すべて', '']].concat(opts.map(o => [o[0], o[0], o[1]])).map(([v, t, tip]) => {
        const r = h('input', { type:'radio', name:uid + '-' + g.id, value:v, onchange:() => { if (r.checked) set(g.id, v); } });
        r._g = g.id; r._tip = tip || '';
        radios.push(r);
        const n = v ? tagged.filter(el => el._fc.has(v)).length : 0;
        return h('label', null, r, h('span', null, t, n ? h('small', { 'aria-hidden':'true' }, String(n)) : null));
      })), d);
  });
  const summaryNow = h('span', { class:'fc-now' });
  const status = h('p', { class:'fc-status', 'aria-live':'polite' });
  const note = h('p', { class:'fc-note', 'aria-live':'polite', hidden:true });
  const clear = h('button', { type:'button', class:'fc-clear', hidden:true, onclick:() => { Object.keys(cur).forEach(k => delete cur[k]); changed(); const r = radios.find(x => x.checked) || radios[0]; if (r) r.focus(); } }, 'しぼり込みを外す');
  const box = h('details', { class:'fc-box' },
    h('summary', null, h('span', { class:'fc-title' }, F.title || '札でしぼり込む'), summaryNow),
    h('div', { class:'fc-body' }, groups, h('div', { class:'fc-foot' }, status, clear), note));
  const bar = h('div', { class:'wrap fc-bar' }, box);
  // タブごとの「この組み合わせの項目はありません」
  const empties = ctx.panels.map(p => { const e = h('div', { class:'fc-empty', hidden:true }); const t = p.panel.querySelector('.panel-title'); if (t) t.after(e); return e; });
  const label = () => Object.keys(cur).map(g => '「' + cur[g] + '」').join('かつ');
  function set(g, v){ if (v) cur[g] = v; else delete cur[g]; changed(); }
  function changed(){ if (ctx.rerun) ctx.rerun(); else paint(); }
  function paint(){
    const on = active();
    radios.forEach(r => { r.checked = (cur[r._g] || '') === r.value; });
    F.groups.forEach(g => { const r = radios.find(x => x._g === g.id && x.checked); descs[g.id].textContent = r && r._tip ? r.value + '：' + r._tip : ''; descs[g.id].hidden = !descs[g.id].textContent; });
    if (on) ctx.main.dataset.fcf = '1'; else delete ctx.main.dataset.fcf;
    all.forEach(el => el.classList.toggle('fc-out', on && !shows(el)));
    const per = ctx.panels.map((p, i) => {
      const list = [...p.panel.querySelectorAll(SEL)], vis = list.filter(el => lvShows(el) && (!on || shows(el)));
      const n = ctx.tabBtns[i] && ctx.tabBtns[i].querySelector('.n'); if (n) n.textContent = String(vis.length);
      p.panel.querySelectorAll('.sec').forEach(s => s.classList.toggle('fc-out', on && ![...s.querySelectorAll(SEL)].some(el => lvShows(el) && shows(el))));
      return vis.length;
    });
    const total = per.reduce((a, b) => a + b, 0);
    empties.forEach((e, i) => {
      e.hidden = !(on && !per[i]);
      e.textContent = '';
      if (e.hidden) return;
      const others = per.map((n, j) => [n, j]).filter(x => x[0]);
      e.append(h('p', null, `このタブには、${label()}の項目がありません。` + (others.length ? 'ほかのタブにあります：' : '')),
        others.length ? h('ul', { class:'fc-jump' }, others.map(([n, j]) => h('li', null, h('button', { type:'button', onclick:() => { ctx.tabBtns[j].click(); ctx.tabBtns[j].focus(); } }, strip(ctx.panels[j].tab.label) + ' ' + fmt(n) + ' 件')))) : null);
    });
    summaryNow.textContent = on ? '：' + Object.keys(cur).map(g => cur[g]).join(' × ') + '（' + fmt(total) + ' 件）' : '';
    status.textContent = on ? `${label()}に当たる ${fmt(total)} 項目を表示しています。` : `札の付いた項目は ${fmt(tagged.length)} 件です。`;
    clear.hidden = !on;
    // 検索の結果のうち、札のしぼり込みで隠れている数を知らせる
    note.textContent = '';
    const miss = on && terms.length ? all.filter(el => lvShows(el) && !shows(el) && terms.every(w => (el.dataset.s || '').includes(w))).length : 0;
    note.hidden = !miss;
    if (miss) note.append(`${label()}だけを表示しています。ほかの項目にも ${fmt(miss)} 件当たっています。`,
      h('button', { type:'button', class:'fc-all', onclick:() => clear.click() }, 'しぼり込みを外す'));
  }
  function searched(t){ terms = t || []; paint(); }
  paint();
  return { bar, shows:(el) => !active() || shows(el), searched, set };
}
window.VD = { UPDATED, META, fmtDate, REPO, REPORT_URL, render, switcher, h, copyText, copyBtn, codeBlock, toast, loop, canvas, annotate, DICTS, EXTRA, GROUPS, PARTS, partOf, dictOf, partBadge, wakeAll, toggleTheme, tone, cover, coverOf, paint, toneStyle, contrast, setAccent, assignLevels, assignFacets, facetFilter, LEVEL_NAME, levelBadge, readLevel, saveLevel,
  FAV_KEY, favList, favSave, favClean, favKey, favHref, favTopLink };
})();
