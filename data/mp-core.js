/* AIでできること地図 — 判定と計算のしくみ（画面に依存しない。node でも試せる）
   MPC.TASKS … AI でできる仕事の一覧（仕事・探す言葉・分類・辞典・タブ）
   MPC.find  … やりたいことの言葉から、近い仕事と辞典を探す
   MPC.tool  … 3つの質問の答えから、使う道具の種類の目安を出す
   MPC.ask   … 頼み方の5つの部品から、AI への指示の文を組み立てる */
(function(root){
const MPC = {};

MPC.CATS = ['書く・まとめる', '読む・調べる', '学ぶ', '話す・会議', '画像・動画', '表・数字', '段取り・事務', '考える・企画', '作品づくり', '暮らし', 'アプリを作る'];
MPC.DICTS = {
  'ai-daily.html':'AIの使い方辞典', 'documents.html':'文書・資料・図解づくり辞典', 'meetings.html':'会議・音声・文字起こし辞典',
  'research.html':'調べもの・リサーチ辞典', 'learning.html':'学習・語学辞典', 'images.html':'画像の読み取り・編集辞典',
  'admin.html':'事務・段取り辞典', 'ideas.html':'発想・企画・壁打ち辞典', 'life.html':'暮らしの用事辞典', 'stories.html':'創作・物語辞典',
  'spreadsheet.html':'スプレッドシート・Excel辞典', 'data-analysis.html':'データ分析・統計の基本辞典', 'image-prompts.html':'画像・イラスト表現辞典',
  'video.html':'動画制作辞典', 'start.html':'はじめてガイド',
};
/* [仕事, 探す言葉（空白区切り）, 分類の番号, 辞典, タブ] */
MPC.TASKS = [
  ['文章の下書き・言いかえ', '文章 下書き 書く 言いかえ 敬語 作文 ブログ', 0, 'ai-daily.html', 'write'],
  ['長い文の要約', '要約 まとめ 長い 読む 短く', 0, 'ai-daily.html', 'read'],
  ['資料・スライド・図解', '資料 スライド プレゼン 図 図解 発表 パワポ', 0, 'documents.html', 'slides'],
  ['Word・PDF の文書', 'word pdf 文書 報告書 レポート 書類', 0, 'documents.html', 'word-pdf'],
  ['調べもの・出典の確かめ', '調べる 検索 出典 ソース 事実 確認 ニュース', 1, 'research.html', 'search'],
  ['ディープリサーチ・比較表', 'リサーチ 比較 表 くらべる 製品 ディープリサーチ', 1, 'research.html', 'compare'],
  ['写真の文字を読む（OCR）', '写真 文字 ocr 読み取り 手書き スキャン 画像', 1, 'images.html', 'read'],
  ['家庭教師・問題づくり', '勉強 家庭教師 問題 テスト 宿題 教えて', 2, 'learning.html', 'tutor'],
  ['暗記カード・語学', '暗記 単語 英語 語学 カード 覚える 会話', 2, 'learning.html', 'language'],
  ['録音と文字起こし', '録音 文字起こし 音声 書き起こし', 3, 'meetings.html', 'transcribe'],
  ['議事録とやること', '議事録 会議 ミーティング 打ち合わせ やること', 3, 'meetings.html', 'minutes'],
  ['読み上げ・通訳', '読み上げ 通訳 翻訳 音声 声', 3, 'meetings.html', 'voice'],
  ['画像の補正・モザイク', '画像 写真 補正 モザイク 編集 加工', 4, 'images.html', 'edit'],
  ['画像を生成する', '画像 生成 イラスト 絵 プロンプト', 4, 'image-prompts.html', ''],
  ['動画をつくる', '動画 映像 編集 ショート youtube', 4, 'video.html', ''],
  ['表計算の式と集計', 'excel エクセル スプレッドシート 表 式 関数 集計', 5, 'spreadsheet.html', ''],
  ['データの分析・グラフ', 'データ 分析 統計 グラフ 平均 数字', 5, 'data-analysis.html', ''],
  ['メールの返信', 'メール 返信 敬語 お詫び 依頼', 6, 'admin.html', 'mail'],
  ['日程の調整', '日程 予定 スケジュール 調整 カレンダー', 6, 'admin.html', 'schedule'],
  ['やることの順番', 'タスク やること 優先 順番 todo', 6, 'admin.html', 'priority'],
  ['アイデア出し', 'アイデア 案 発想 ブレインストーミング 思いつく', 7, 'ideas.html', 'diverge'],
  ['壁打ち・反論', '壁打ち 反論 相談 意見 プレモーテム', 7, 'ideas.html', 'spar'],
  ['企画書', '企画 企画書 計画 提案', 7, 'ideas.html', 'plan'],
  ['物語の骨組み', '小説 物語 脚本 あらすじ 構成 プロット', 8, 'stories.html', 'plot'],
  ['歌詞', '歌詞 作詞 歌 音', 8, 'stories.html', 'lyrics'],
  ['TRPG の進行', 'trpg ゲーム サイコロ シナリオ', 8, 'stories.html', 'trpg'],
  ['献立とレシピ', '献立 料理 レシピ ごはん 材料', 9, 'life.html', 'cook'],
  ['旅行の計画', '旅行 おでかけ 旅程 観光', 9, 'life.html', 'trip'],
  ['家計・サブスク', '家計 お金 サブスク 節約 支払い', 9, 'life.html', 'money'],
  ['契約や書類の読み解き', '契約 書類 規約 役所 手続き むずかしい', 9, 'life.html', 'read'],
  ['アプリやサイトを作る', 'アプリ サイト プログラム コード 作る バイブコーディング', 10, 'start.html', ''],
];
const norm = (s) => String(s).normalize('NFKC').toLowerCase();
MPC.find = function(q, n){
  q = norm(q).replace(/[、。,.!?！？「」]/g, ' ').trim(); if (!q) return [];
  const words = q.split(/\s+/).filter(Boolean);
  return MPC.TASKS.map((t, i) => { const hay = norm(t[0] + ' ' + t[1]); let s = 0;
    for (const w of words){ if (hay.includes(w)) s += 3 * w.length; else for (const k of t[1].split(' ')) if (w.includes(norm(k)) && k.length >= 2) s += 2 * k.length; }
    return { i, s, task:t[0], cat:MPC.CATS[t[2]], file:t[3], tab:t[4], dict:MPC.DICTS[t[3]] }; })
    .filter(x => x.s > 0).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, n || 5);
};

/* 道具の種類：0 ふだん使いのチャット AI / 1 使っているアプリの中の AI / 2 会社が認めた道具 / 3 決まった仕事の専用の道具 */
MPC.TOOLS = [
  ['チャットの AI', 'ChatGPT・Claude・Gemini など。何でも聞けて、案出しや下書きに向く'],
  ['使っているアプリの中の AI', 'メール・文書・表計算のアプリに入っている AI。ファイルを行き来せずに使える'],
  ['勤め先や学校が認めた道具', '仕事や学校の情報を扱うなら、まず決まりを確かめて、認められた物を使う'],
  ['専用の道具', '文字起こし・画像の編集・暗記カードなど、決まった仕事向けの道具。くり返すほど速い'],
];
MPC.tool = function(a){ // a = { work:bool（仕事・学校の情報）, inApp:bool（ふだんのアプリの中で済む）, repeat:bool（何度もくり返す） }
  if (a.work) return 2;
  if (a.repeat) return 3;
  if (a.inApp) return 1;
  return 0;
};

/* 頼み方の5つの部品 */
MPC.PARTS = [['role', '役', 'あなたは'], ['goal', '目的', ''], ['input', '材料', '材料：'], ['rule', '条件', '条件：'], ['form', '形', '出す形：']];
MPC.ask = function(p){
  const has = (k) => p[k] && String(p[k]).trim(); const t = (k) => String(p[k]).trim();
  const lines = [];
  if (has('role')) lines.push(`あなたは${t('role').replace(/^あなたは/, '').replace(/です。?$/, '')}です。`);
  if (has('goal')) lines.push(t('goal').replace(/[。]?$/, '。'));
  if (has('input')) lines.push(`材料：${t('input')}`);
  if (has('rule')) lines.push(`条件：${t('rule')}`);
  if (has('form')) lines.push(`出す形：${t('form')}`);
  return { text:lines.join('\n'), missing:MPC.PARTS.filter(([k]) => !has(k)).map(x => x[1]) };
};

root.MPC = MPC;
if (typeof module !== 'undefined') module.exports = MPC;
})(typeof window !== 'undefined' ? window : globalThis);
