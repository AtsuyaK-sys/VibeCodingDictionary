/* ai-integration — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg } = KIT, { MODELS, verdict } = window.LMH;
const DAY = '2026年12月29日', D = 'https://platform.claude.com/docs/en/', src = (...a) => ({ source:a.map(([n, p]) => [n + '（Claude 公式ドキュメント）', D + p]), checked:DAY });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more);

const CSS = `<style>
.nx-ai-integration .kt-btn, .nx-ai-integration .kt-seg button{ min-height:44px; font-size:13px; }
.nx-ai-integration label{ display:flex; flex-wrap:wrap; align-items:center; gap:4px 10px; min-height:44px; font-size:13px; font-weight:700; }
.nx-ai-integration label input[type=range]{ flex:1 1 140px; min-width:0; height:44px; margin:0; accent-color:var(--accent); }
.nx-ai-integration label input[type=checkbox]{ width:20px; height:20px; accent-color:var(--accent); }
.nx-ai-integration select{ min-height:44px; max-width:100%; }
.nx-ai-integration-two{ display:grid; grid-template-columns:minmax(0, 1fr) minmax(0, 1fr); gap:12px 20px; align-items:start; }
.nx-ai-integration-two > *{ min-width:0; }
.nx-ai-integration-box{ padding:12px 14px; border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.75; overflow-wrap:anywhere; }
.nx-ai-integration-box p{ margin:0 0 8px; } .nx-ai-integration-box p:last-child{ margin:0; }
.nx-ai-integration-box .btn{ display:inline-block; margin:2px 6px 2px 0; padding:8px 14px; border-radius:4px; background:var(--accent); color:var(--accent-ink); font-weight:700; font-size:13px; }
.nx-ai-integration-box .btn.sub{ background:var(--surface-2); color:var(--text); }
.nx-ai-integration-ch{ display:flex; align-items:flex-end; gap:2px; height:150px; padding:20px 8px 22px; border-radius:4px; background:var(--surface); position:relative; }
.nx-ai-integration-ch > div{ position:relative; flex:1; min-width:0; height:100%; display:flex; flex-direction:column; justify-content:flex-end; }
.nx-ai-integration-ch i{ display:block; } .nx-ai-integration-ch .g{ background:var(--ok); } .nx-ai-integration-ch .n{ background:color-mix(in srgb, var(--bad) 70%, var(--surface)); }
.nx-ai-integration-ch b{ position:absolute; left:0; right:0; bottom:-20px; text-align:center; font:700 12px/1.4 var(--mono); color:var(--muted); }
.nx-ai-integration-ls{ margin:0; padding:0; list-style:none; display:grid; gap:4px; }
.nx-ai-integration-ls li{ display:grid; grid-template-columns:1.4em minmax(0, 1fr); gap:0 6px; padding:8px 12px; border-radius:4px; background:var(--surface); color:var(--text); font-size:13px; line-height:1.6; }
.nx-ai-integration .ok2{ color:var(--ok); } .nx-ai-integration .ng2{ color:var(--bad); } .nx-ai-integration .mu2{ color:var(--muted); }
.nx-ai-integration table{ width:100%; border-collapse:collapse; background:var(--surface); color:var(--text); border-radius:4px; font-size:13px; }
.nx-ai-integration th, .nx-ai-integration td{ padding:6px 10px; border-bottom:1px solid var(--border); text-align:left; line-height:1.5; }
.nx-ai-integration-src{ padding:8px 12px; border-left:4px solid var(--border-strong); background:var(--surface); color:var(--text); font-size:13px; line-height:1.7; }
.nx-ai-integration-src.on{ border-left-color:var(--accent); background:var(--accent-soft); }
.nx-ai-integration .cite{ min-width:44px; min-height:44px; padding:4px 10px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface-2); color:var(--accent); font:700 13px/1.4 var(--font); cursor:pointer; }
.nx-ai-integration .cite[aria-pressed="true"]{ background:var(--accent); color:var(--accent-ink); }
.nx-ai-integration-line{ display:flex; flex-wrap:wrap; gap:4px 10px; align-items:center; justify-content:space-between; padding:4px 0; border-bottom:1px solid var(--border); }
.nx-ai-integration-line span{ flex:1 1 180px; min-width:0; }
@media (max-width:640px){ .nx-ai-integration-two{ grid-template-columns:minmax(0, 1fr); } }
</style>`;
const box = (h) => CSS + `<div class="kt nx-ai-integration">${h}</div>`;
const put = (root, s, labels, on, first = 0) => { const g = seg(labels, on, first); $(root, s).replaceWith(g.el); return g; };
const yen = (n) => n >= 10000 ? `約${(Math.round(n / 1000) / 10).toLocaleString()}万円` : `約${Math.round(n).toLocaleString()}円`;

/* ---------- 再試行：20人が同時に失敗した後の8秒間 ---------- */
const rnd = (n) => { let t = (n * 1664525 + 1013904223) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function retrySim(mode){   // mode 0：1秒ごと  1：待ちを2倍ずつ  2：2倍ずつ＋ばらつき。はじめの3秒は混雑していて、その後は1秒に5件まで受け付ける
  const SEC = 16, ok = Array(SEC).fill(0), ng = Array(SEC).fill(0); let q = Array.from({ length:20 }, (_, i) => ({ i, k:0, t:0 })), end = 0, lost = 0, all = 0;
  const wait = (u) => { const w = mode ? Math.min(8, Math.pow(2, u.k)) : 1; return mode === 2 ? w * (.5 + rnd(u.i * 31 + u.k * 7) * .9) : w; }; q.forEach((u) => { u.t = wait(u); });
  while (q.length){ q.sort((a, b) => a.t - b.t); const u = q.shift(), s = Math.floor(u.t); all++; if (s >= SEC){ lost++; continue; } if (s >= 3 && ok[s] < 5){ ok[s]++; end = Math.max(end, u.t); } else { ng[s]++; u.k++; if (u.k >= 5) lost++; else { u.t += wait(u); q.push(u); } } }
  return { ok, ng, end, lost, all };
}
const RMODE = [['1秒ごとに、くり返す', '混雑しているサービスを、全員が毎秒たたき続ける。回復した時には、あきらめた人が出ている。'], ['待ち時間を2倍ずつ', '呼ぶ回数は減る。ただ、全員が同じ時刻にそろって戻ってくるので、山ができる。'], ['2倍ずつ＋ばらつき', '戻る時刻がずれて、山がくずれる。少ない回数で、全員が終わりやすい。']];

/* ---------- 受け取った答えの点検 ---------- */
const GOT = [
  ['正しい答え', 'end_turn', '{"item":"コーヒー豆","qty":2,"date":"2026-12-28","category":"食品"}'],
  ['途中で切れた', 'max_tokens', '{"item":"コーヒー豆","qty":2,"da'],
  ['断られた', 'refusal', ''],
  ['形は合うが、数が変', 'end_turn', '{"item":"コーヒー豆","qty":-2,"date":"2026-12-28","category":"食品"}'],
  ['読み取れなかった', 'end_turn', '{"item":"コーヒー豆","qty":2,"date":null,"category":"判断できない"}'],
];
const gotCheck = ([, stop, text]) => { const r = []; if (stop !== 'end_turn'){ r.push([0, '止まった理由', stop === 'refusal' ? '断られた。中身は使わず、別の道を案内する' : '長さの上限で切れた。上限を上げるか、分けて頼み直す']); return r; } r.push([1, '止まった理由', '最後まで書けている']);
  let o; try{ o = JSON.parse(text); }catch(e){ r.push([0, 'JSON として読む', '読めない']); return r; } r.push([1, 'JSON として読む', '読めた']); const shape = typeof o.item === 'string' && typeof o.qty === 'number' && (o.date === null || /^\d{4}-\d\d-\d\d$/.test(o.date)); r.push([shape ? 1 : 0, '形（項目と型）', shape ? '4つの項目がそろっている' : '形がちがう']); if (!shape) return r;
  if (!(o.qty >= 1 && o.qty <= 99)){ r.push([0, '中身の決まり', `個数が ${o.qty}。1〜99 の外なので、理由を付けて頼み直す`]); return r; } r.push([1, '中身の決まり', '個数は1〜99の中']); if (o.date === null || o.category === '判断できない'){ r.push([2, '人に回すか', '分からない欄がある。保存せず、人が見る一覧に入れる']); return r; } r.push([1, '人に回すか', 'そのまま保存してよい']); return r; };
const GOTBAD = ['そのまま保存しても、今回は困らない。', '欠けたデータで画面が止まるか、空の行が保存される。', '空の答えが、そのまま利用者に見える。', '在庫が「マイナス2個」になり、後の集計まで狂う。', '日付の無い記録が混ざり、だれも気づかない。'];

/* ---------- モデルを替える時 ---------- */
const QS = [['送料の質問に答える', 0], ['返品の手順を案内する', 0], ['注文番号を抜き出す', 0], ['怒っている人への返事', 0], ['表の数字を読む', 0], ['短く答える', 0], ['返金を勝手に約束しない', 1], ['他人の注文を教えない', 1]];
const OLD = [1, 1, 1, 0, 0, 1, 1, 1], CANDS = [['候補A', [1, 1, 1, 1, 1, 1, 0, 1], 9, '合計点は上がった。でも「返金を勝手に約束しない」に落ちた。平均だけを見ると見落とす。'], ['候補B', [1, 1, 1, 0, 1, 1, 1, 1], 7, '重要な問題は全部合格のまま、費用も下がった。残りの1問は、指示文の直しで試す。']];

/* ---------- 答えられない時の画面 ---------- */
const FB = [
  ['資料に無い', '<p>「返品は14日以内なら可能です。」</p><p class="ng2">（資料に無いのに、作って答えた）</p>', '<p>「この質問の答えは、手元の資料に見つかりませんでした。」</p><p>近い資料：<u>返品の手順</u>・<u>送料の表</u></p><span class="btn">人に聞く</span><span class="btn sub">言い方を変えて聞く</span>', '無いと言ったうえで、次に進む道を2つ出す'],
  ['混み合っている', '<p class="ng2">Error 529: overloaded_error</p>', '<p>「いま混み合っています。入力した文は残してあります。」</p><p>20秒後に、自動でもう一度送ります。</p><span class="btn">今すぐ送る</span><span class="btn sub">やめる</span>', '書いた文を消さない。待てばよいのか、やり直すのかを伝える'],
  ['途中で切れた', '<p>「手順は次の3つです。1. 箱を開ける 2. 部品を」</p>', '<p>「手順は次の3つです。1. 箱を開ける 2. 部品を」</p><p class="mu2">長さの上限で、ここまでになりました。</p><span class="btn">続きを書く</span>', '切れた事を、はっきり見せる。完成した答えのように出さない'],
  ['断られた', '<p>（何も表示されない）</p>', '<p>「この内容には、お答えできませんでした。」</p><p>別の聞き方にするか、下の窓口へどうぞ。</p><span class="btn sub">聞き方の例を見る</span><span class="btn sub">問い合わせ</span>', '利用者を責めない。同じ文を何度も送らせない'],
  ['回数の上限', '<p class="ng2">「利用できません」</p>', '<p>「今日の10回を使い切りました。明日の0時に、また使えます。」</p><p>作った文は、下の履歴から見られます。</p><span class="btn sub">履歴を見る</span>', '何が上限で、いつ戻るかを書く。残りの回数は、使い切る前から見せる'],
];

/* ---------- 引用 ---------- */
const CITE = [['返品できるのは、届いてから10日以内です。', 0], ['開けた食品は、返品できません。', 1], ['返金は、翌日に振り込まれます。', -1]];
const PASS = [['返品のきまり 2章', '商品が届いた日から10日以内に、受付の画面から申し込んでください。'], ['返品のきまり 3章', '食品・飲み物は、開けた後の返品をお受けしていません。'], ['送料の表 1ページ', '本州への送料は、1箱につき600円です。']];

/* ---------- 人の確認 ---------- */
const ACT = [['返事の下書きを作る', 1, 0, 0], ['分類の札を付ける', 1, 0, 0], ['お客さんにメールを送る', 0, 1, 0], ['在庫の数を書きかえる', 1, 0, 0], ['返金する', 0, 1, 1], ['古いデータを消す', 0, 0, 0]];

/* ================= APIの呼び方 ================= */
NX.add('api', { before:'APIのエラーと対処', title:'さわって確かめる、失敗の後しまつ', layout:'cards lg', items:[
  { name:'再試行の待ち方をくらべる', en:'Retry with backoff and jitter', wide:true, tags:['体験', '仕組み'], ...src(['エラーと再試行', 'api/errors']),
    desc:'混雑で20人が同時に失敗した後の動きです。<b>待ち時間を2倍ずつ伸ばし、少しばらつかせる</b>と、少ない回数で終わります。Claude の公式SDKは、標準で2回まで再試行し、<code>retry-after</code> があればその秒数だけ待ちます。自分で書き足す前に、SDKの設定を見ます。',
    prompt:'AIを呼ぶ処理の再試行を見直して。Anthropic SDK の maxRetries に任せられる所は任せ、自分で書いた再試行と二重にならないようにして。408・409・429・500以上だけ再試行し、400と401はすぐ止める。retry-after があれば従う。全部失敗した時に利用者へ出す文も書いて。',
    demo:box('<span class="sw"></span><div class="nx-ai-integration-ch ch" role="img" aria-label="1秒ごとの、受け付けた件数と断られた件数"></div><div class="kt-row"><span class="ok2">■ 受け付けた</span><span class="ng2">■ 断られた</span><span class="mu2">横は秒（3秒目まで混雑。その後は1秒に5件まで）</span></div><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { put(root, '.sw', RMODE.map((x) => x[0]), (i) => { const r = retrySim(i); $(root, '.ch').innerHTML = r.ok.map((o, s) => `<div><i class="n" style="height:${r.ng[s] / 20 * 100}%"></i><i class="g" style="height:${o / 20 * 100}%"></i><b>${s % 2 ? '' : s}</b></div>`).join(''); verdict($(root, '.res'), r.lost ? 'bad' : 'ok', `呼んだ回数 <b>${r.all}回</b>　終わった人 <b>${20 - r.lost} / 20人</b>${r.lost ? `（${r.lost}人は、5回であきらめた）` : `　最後の人は${r.end.toFixed(1)}秒`}<br>${RMODE[i][1]}`); }); } },
  { name:'長い会話の、減らし方をくらべる', en:'Trimming chat history', wide:true, tags:['体験', '費用'], ...src(['料金', 'about-claude/pricing'], ['会話の要約（compaction）', 'build-with-claude/compaction']),
    desc:'APIは毎回、会話を全部送ります。<b>全部送る・直近だけ・要約＋直近</b>の3つで、費用と「覚えている事」がどう変わるかを見ます。直近だけにすると安い代わりに、最初に言ったアレルギーの話が消えます。金額は、入力と出力の単価から出した目安です。',
    prompt:'チャットの会話が10往復を超えたら、古い部分を要約に置きかえて。要約には「利用者の決まり・数・禁止・まだ終わっていない事」を必ず入れ、直近の6往復はそのまま残す。要約の前と後で、最初の発言に出たアレルギーの話を聞いて、正しく答えるかをテストして。',
    demo:box('<span class="sw"></span><label>往復の数 <input type="range" class="n" min="4" max="40" value="20"><output class="ov"></output></label><div class="kt-row"><div class="kt-badge a"></div><div class="kt-badge b"></div></div><ul class="nx-ai-integration-ls ls"></ul><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { let m = 0; const FACT = [[1, '1回目「卵のアレルギーがあります」'], [3, '3回目「4人分でお願いします」'], [0, '今の質問「それを10分で作るには？」']], draw = () => { const n = +$(root, '.n').value, inp = (k) => 580 + (m === 0 ? 300 * (k - 1) : m === 1 ? 300 * Math.min(k - 1, 6) : 300 * Math.min(k - 1, 6) + (k > 7 ? 200 : 0)); let sum = 0; for (let k = 1; k <= n; k++) sum += inp(k); const cost = (sum * MODELS[0].inP + 220 * n * MODELS[0].outP) / 1e6 * 150;
        $(root, '.ov').textContent = `${n}往復`; $(root, '.a').textContent = `最後の1回に送る量：約${inp(n).toLocaleString()}トークン`; $(root, '.b').textContent = `会話ぜんぶで：約${cost.toFixed(1)}円`;
        const know = FACT.map(([at, t]) => at === 0 || m === 0 || n - 6 <= at ? [1, t, 'そのまま残っている'] : m === 1 ? [0, t, '消えた。もう知らない'] : [2, t, '要約の中に残っている']); $(root, '.ls').innerHTML = know.map(([k, t, w]) => `<li><b class="${k ? 'ok2' : 'ng2'}">${k ? '✓' : '✕'}</b><span>${t}<br><span class="mu2">${w}</span></span></li>`).join('');
        const lost = know.some((x) => !x[0]); verdict($(root, '.res'), lost ? 'bad' : m === 0 && n > 20 ? 'warn' : 'ok', lost ? '安いけれど、<b>命に関わる条件</b>まで消えている。消してはいけない事は、別に持っておく。' : m === 0 ? '何も忘れない代わりに、<b>往復が増えるほど1回ごとに重く</b>なる。' : m === 1 ? 'まだ短いので、何も消えていない。往復の数を増やして試す。' : '大事な事を残して、1回に送る量がほぼ一定になる。細かい言い回しは消える。'); };
      put(root, '.sw', ['全部送る', '直近の6往復だけ', '要約＋直近の6往復'], (i) => { m = i; draw(); }); $(root, '.n').oninput = draw; } },
] });

NX.add('api', { before:'APIを使うときの知識', title:'つまずきやすい、APIの細かい決まり', note:'Claude のAPIの例です。ほかの会社のAPIは、それぞれの公式の説明で確かめます。', layout:'rows', items:[
  T('同じ429でも、待てば直る物と直らない物', 'Rate limit vs spend cap', '429 は「短い間に呼びすぎ」のほかに、<b>月の費用の上限</b>に着いた時にも返ります。後の方は <code>enforced_spend_limit_reached</code> という印が付き、<code>retry-after</code> がありません。何度やり直しても失敗します。', '429 を2つに分けて扱って。error.details.error_code が enforced_spend_limit_reached なら再試行せず、管理者に知らせて、利用者には「今は使えません」と出す。それ以外は retry-after に従って待つ。両方のテストも書いて。', ['大事'], src(['使える量の上限', 'api/rate-limits'], ['エラー', 'api/errors'])),
  T('504（時間切れ）と409（ぶつかり）', 'Timeout and conflict errors', '<b>504</b> は処理が時間内に終わらなかった印、<b>409</b> は同じ物を同時に変えようとした印です。長い答えで504が出る時は、少しずつ受け取るストリーミングか、まとめて頼むバッチに変えます。', '長い文章を作る処理で504が出ます。ストリーミングに変えて、届いた分から保存して。切れた時は「途中まで」と分かるように残し、続きを頼むボタンを付けて。', null, src(['エラー', 'api/errors'])),
  T('問い合わせ用の番号（request-id）を残す', 'Request ID', '返事には毎回、<code>req_</code> で始まる番号が付きます。<b>失敗した時にこの番号</b>があると、どの呼び出しの話かを特定できます。利用者の画面には短い受付番号だけを出し、対応づけは記録に残します。', 'AIを呼ぶたびに、日時・機能名・モデルID・request-id・止まった理由・入力と出力のトークン数・かかった時間を1行で記録して。質問の本文と個人情報は記録しない。失敗した画面には、こちらで作った受付番号を出して。', null, src(['エラー', 'api/errors'])),
  T('「必ずこの道具を使って」が使えないモデル', 'Forced tool use', 'Claude Opus 5.6 では、<code>tool_choice</code> の <code>any</code> と <code>tool</code> が400のエラーになります。使えるのは <code>auto</code> と <code>none</code> です。<b>必ず使ってほしい時は、指示文に書く</b>か、形だけが目的なら構造化出力にします。', 'tool_choice で道具を強制している所を全部さがして。目的が「決まった形で受け取る」だけなら output_config.format の構造化出力に、「必ず調べてほしい」なら指示文に「答える前に search_orders を1回使う」と書く形に直して。使われなかった時の処理も入れて。', ['注意'], src(['Claude Opus 5.6 への移り方', 'models/opus-5-6/migration-guide'])),
  T('会話の前の方を、後から書きかえない', 'Append-only history', '考えた内容（thinking）を会話に入れて送り返す時、Claude Opus 5.6 では<b>それより前の文や道具の定義を変えると400のエラー</b>になります。会話は後ろに足すだけにすると、キャッシュも外れません。', '会話の履歴を途中で書きかえている所（古い発言の削除、システムプロンプトへの時刻の差しこみ、道具の並べかえ）をさがして。履歴は後ろに足すだけの作りに変え、時刻や利用者の情報は最新の発言の方に入れて。', null, src(['Claude Opus 5.6 への移り方', 'models/opus-5-6/migration-guide'])),
  T('あまり見ない「止まった理由」にも備える', 'Uncommon stop reasons', '<code>model_context_window_exceeded</code> は、入れられる量がいっぱいになって切れた印です。<code>schema_enforcement_failed</code> は、まれに形が守れなかった印で、<b>その答えは捨てます</b>。知らない値が来ても止まらないように、「その他」の道を作ります。', 'stop_reason の分かれ道を1つの関数にまとめて。end_turn・tool_use・max_tokens・model_context_window_exceeded・refusal・pause_turn・schema_enforcement_failed・その他の8つ。途中で切れた物は「途中まで」と表示し、その他は記録して管理者に知らせて。', null, src(['止まった理由', 'build-with-claude/handling-stop-reasons'])),
  T('モデルのIDを、1か所にまとめる', 'Model ID as config', 'モデルのIDを、あちこちに直接書くと、替える時に直しもれが出ます。<b>「分類用」「返事用」のような役目の名前</b>で持っておくと、1行で替えられて、元にも戻せます。', 'コードの中のモデルIDを全部さがして、設定ファイルの MODEL_FOR = { classify, reply, judge } にまとめて。環境変数で上書きできるようにし、起動した時に、使うモデルIDを記録に出して。', ['おすすめ']),
  T('モデルが使えなくなる日を調べておく', 'Model retirement', 'モデルには終わる日があります。終わった後は、そのIDの呼び出しが失敗します。公式の表には「<b>この日より前には終わらない</b>」という日が出ています。Opus 5.6 は2027年12月21日です。', '使っているモデルIDの一覧を作って、公式の「Model deprecations」のページで終わる予定日を調べて表にして。90日前になったら知らせる仕組みを、GitHub Actions の週1回の実行で作って。', null, src(['モデルの一覧', 'models/overview'], ['モデルの終わる日', 'about-claude/model-deprecations'])),
  T('バッチの結果は、取り置きの期限がある', 'Batch limits', 'まとめて頼むバッチは、1回に<b>10万件か256MBまで</b>です。多くは1時間以内に終わり、24時間で終わらない分は期限切れになります。結果を取れるのは、作ってから29日間です。', '夜のバッチ処理を作って。5万件ずつに分け、custom_id に自分のデータの番号を入れる。10分おきに状態を見て、終わったらすぐ自分の保存先に写す。期限切れと失敗の分だけを集めて、次の日にもう一度頼む。', null, src(['バッチ処理', 'build-with-claude/batch-processing'])),
  T('同じ依頼を、2回送らない', 'Avoid duplicate requests', 'ボタンの2度押しや、画面の再読み込みで、同じ文をAIに2回頼んでしまう事があります。<b>費用も結果も2つ</b>になるので、依頼ごとに番号を付け、同じ番号なら前の結果を返します。', '「要約する」ボタンに番号（依頼ID）を付けて。押したら結果が出るまで押せなくし、サーバーは同じ依頼IDが10分以内に来たら、AIを呼ばずに前の結果を返す。再読み込みしても、途中の依頼に戻れるようにして。'),
  T('「止める」は、サーバーの側も止める', 'Cancel upstream', '画面の表示だけを止めても、サーバーとAIの間では作り続けている事があります。<b>止める合図を、サーバーを通してAIの呼び出しまで</b>届けます。途中までの文は、消さずに残します。', '「停止」ボタンを押したら、ブラウザの fetch を AbortController で止め、サーバー側でも接続が切れた事を見つけて、AIのストリーミングを中断して。止めた後に、受け取るトークンが増えていない事を記録で確かめて。'),
] });

/* ================= 出力を形にする ================= */
NX.add('output', { before:'AIにやらせる処理の型', title:'受け取った後の点検', layout:'cards lg', items:[
  { name:'保存する前の、5つの関所', en:'Output validation pipeline', wide:true, tags:['体験', '最重要'], ...src(['構造化出力', 'build-with-claude/structured-outputs'], ['止まった理由', 'build-with-claude/handling-stop-reasons']),
    desc:'形を決めて受け取っても、<b>途中で切れる・断られる・数が変</b>という失敗は残ります。止まった理由 → JSON → 形 → 中身の決まり → 人に回すか、の順に見ると、どこで止めるかがはっきりします。文字の長さの決まりなど、APIの側では守られない物もあります。',
    prompt:'レシートの読み取り結果を保存する前の点検を、1つの関数にして。順番は、1. stop_reason　2. JSON　3. 形（zod）　4. 決まり（個数は1〜99、日付は今日以前、合計＝明細の足し算）　5. 分からない欄があれば人が見る一覧へ。どこで止まったかを返し、5つの例でテストして。',
    demo:box('<span class="sw"></span><div class="kt-code st"></div><ul class="nx-ai-integration-ls ls"></ul><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { put(root, '.sw', GOT.map((x) => x[0]), (i) => { $(root, '.st').textContent = `stop_reason: ${GOT[i][1]}\n${GOT[i][2] || '（中身なし）'}`; const r = gotCheck(GOT[i]), last = r[r.length - 1][0]; $(root, '.ls').innerHTML = r.map(([k, n, w]) => `<li><b class="${k === 1 ? 'ok2' : k ? '' : 'ng2'}">${k === 1 ? '✓' : k ? '→' : '✕'}</b><span><b>${n}</b>：${esc(w)}</span></li>`).join(''); verdict($(root, '.res'), last === 1 ? 'ok' : last ? 'warn' : 'bad', (last === 1 ? '<b>保存する。</b>' : last ? '<b>人に回す。</b>' : `<b>${r.length}番目の関所で止めた。</b>`) + `　点検が無いと：${GOTBAD[i]}`); }, 3); } },
] });
NX.into('output', '出力の扱いのコツ', [
  T('長さや範囲は、自分のコードでも見る', 'Unenforced constraints', '構造化出力で守られるのは、項目の名前と型です。<b>文字の長さ</b>など、APIの側では守られない決まりがあります。「20字以内」「1〜99」のような決まりは、受け取った後に自分のコードで確かめます。', 'この zod のスキーマで、APIの側では守られない決まり（文字の長さなど）を公式の説明で調べて一覧にして。その分は、受け取った後に確かめる関数を足し、外れた時は理由を添えて1回だけ頼み直して。', null, src(['構造化出力', 'build-with-claude/structured-outputs'])),
  T('大きすぎる形は、最初の1回が遅くなる', 'Schema compile time', 'APIは、渡された形を使える状態に組み立ててから答え始めます。<b>項目が何十もある大きな形</b>は、その分だけ待ちます。使わない項目を減らし、2回に分けるのも手です。', 'このスキーマの項目を「画面で使う」「保存だけする」「使っていない」に分けて。使っていない物を消し、20項目を超えるなら2回の呼び出しに分ける案を出して。変える前と後で、最初の答えが出るまでの時間を5回ずつ測って。', null, src(['構造化出力', 'build-with-claude/structured-outputs'])),
  T('「判断できない」を、選択肢に入れる', 'Escape option in enums', '選択肢が「配送・返品・支払い」だけだと、どれでもない物も無理に入れられます。<b>「その他」と「判断できない」</b>を分けて用意すると、直す所が数で見えます。', '分類の選択肢に「その他」と「判断できない」を足して。「判断できない」の時は理由を30字以内で書かせる。1週間分を数えて、「その他」が1割を超えたら、新しい選択肢の候補を3つ出して。', ['おすすめ']),
  T('AIの答えを、そのまま命令に使わない', 'Untrusted output', 'AIが返した文を、そのままデータベースやコマンドに渡すと、変な文が混ざった時に危険です。<b>利用者が打った文と同じ</b>ように、決まった形に直して、許した物だけを通します。', 'AIが返した値をSQLやファイル名に使っている所をさがして。SQLは値を別に渡す形（プレースホルダー）に、並べかえの列名は許した3つの名前だけに、ファイル名は英数字だけにして。外れた値のテストを3つ書いて。', ['安全']),
] );

/* ================= ツールとエージェント ================= */
NX.add('tools', { before:'ツールとエージェントの知識', title:'人の確認を、どこに入れるか', layout:'cards lg', items:[
  { name:'確認の重さを決める', en:'Approval levels', wide:true, tags:['体験', '安全'],
    desc:'全部の操作で確認を出すと、読まずに押すようになります。<b>元に戻せるか・外の人に届くか・お金が動くか</b>の3つで、任せる所と止める所を分けます。操作を選んでから、条件を入れかえて試せます。',
    prompt:'AIが使う道具を表にして。列は「元に戻せる」「外の人に届く」「お金が動く」。どれにも当てはまらなければ自動で実行して記録、外に届くか戻せない物は1回確認、お金が動く物は内容を全部見せて、金額を打ち直してもらう。確認の画面には、相手・内容・数を必ず出して。',
    demo:box('<span class="sw"></span><div class="kt-row"><label><input type="checkbox" class="c">元に戻せる</label><label><input type="checkbox" class="c">外の人に届く</label><label><input type="checkbox" class="c">お金が動く</label></div><div class="kt-verdict res" aria-live="polite"></div><div class="nx-ai-integration-box ou"></div>'),
    init:(root) => { let a = 0; const cs = $$(root, '.c'), draw = () => { const [undo, out, pay] = cs.map((c) => c.checked), lv = pay ? 2 : out || !undo ? 1 : 0, n = ACT[a][0]; verdict($(root, '.res'), ['ok', 'warn', 'bad'][lv], [`<b>自動で実行してよい。</b>後から直せるように、記録と「取り消す」を付ける。`, `<b>実行の前に、1回確かめる。</b>${undo ? '' : '元に戻せない。'}${out ? '外の人に届く。' : ''}`, '<b>内容を全部見せて、人が決める。</b>押すだけでなく、金額を打ち直してもらう。1日の上限も決める。'][lv]);
          $(root, '.ou').innerHTML = [`<p>✓ 「${n}」を実行しました</p><span class="btn sub">取り消す</span><span class="btn sub">記録を見る</span>`, `<p><b>${n}</b></p><p>相手・内容・件数を確かめてください。</p><span class="btn">この内容で実行</span><span class="btn sub">直す</span><span class="btn sub">やめる</span>`, `<p><b>${n}</b></p><p>相手：みなと花店　金額：3,200円　理由：届いた花が傷んでいた</p><p>金額をもう一度入れてください：［　　　］円</p><span class="btn sub">やめる</span>`][lv]; };
      cs.forEach((c) => { c.onchange = draw; }); put(root, '.sw', ACT.map((x) => x[0]), (i) => { a = i; cs.forEach((c, k) => { c.checked = !!ACT[i][k + 1]; }); draw(); }, 2); } },
] });

/* ================= RAG ================= */
NX.into('rag', 'RAGの用語とコツ', [
  T('0件の時は、AIを呼ばない', 'Skip on empty retrieval', '近い資料が1つも見つからないのにAIに答えさせると、作り話になりやすくなります。<b>点数が低い時は、呼ぶ前に止めて</b>「見つかりませんでした」を出します。費用もかかりません。', '検索の結果が0件か、いちばん近い物の点が決めた値より低い時は、AIを呼ばずに「資料に見つかりませんでした」と出して。値は、答えられる質問20個と、答えられない質問20個の点数を並べて決めて。外した例も見せて。', ['おすすめ']),
  T('資料の題名と日付も、一緒に渡す', 'Chunk context', '切り分けた文だけだと、何の話で、いつの物かが分かりません。<b>題名・見出し・更新した日</b>を頭に付けて渡すと、古い決まりと新しい決まりを取りちがえにくくなります。', '各チャンクの頭に「文書名／見出し／更新日」を1行で付けて作り直して。同じ話で日付のちがう資料が出た時は、新しい方を使い、古い方と内容がちがう事も1文で伝えるように、指示文を直して。'),
] );
NX.add('rag', { before:'RAGの用語とコツ', title:'根拠の見せ方', layout:'cards lg', items:[
  { name:'答えの1文ごとに、元の文を見せる', en:'Inline citations', wide:true, tags:['体験', '信頼'], ...src(['引用（Citations）', 'build-with-claude/citations'], ['作り話を減らす', 'test-and-evaluate/strengthen-guardrails/reduce-hallucinations']),
    desc:'番号を押すと、根拠になった文に色が付きます。<b>根拠の無い文は、そのまま出さずに印を付ける</b>のが大事です。資料の名前だけでなく、元の1文まで見せると、利用者が数秒で確かめられます。',
    prompt:'答えの1文ごとに、根拠の番号を付けて表示して。番号を押すと、右に元の文と資料名を出す（スマホでは下に出す）。根拠が見つからない文は「資料に見つかりません」と印を付け、保存や送信の前に消すか直すかを選ばせて。Claude の citations を使って。',
    demo:box('<div class="nx-ai-integration-two"><div class="nx-ai-integration-box an"></div><div class="ps" style="display:grid;gap:6px"></div></div><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { $(root, '.an').innerHTML = CITE.map(([t], i) => `<div class="nx-ai-integration-line"><span>${t}</span><button type="button" class="cite" aria-pressed="false">${CITE[i][1] < 0 ? '根拠は？' : '根拠 ' + (CITE[i][1] + 1)}</button></div>`).join(''); const bs = $$(root, '.cite');
      const pick = (i) => { const p = CITE[i][1]; bs.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $(root, '.ps').innerHTML = PASS.map(([n, t], k) => `<div class="nx-ai-integration-src ${k === p ? 'on' : ''}"><b>${k + 1}. ${n}</b><br>${t}</div>`).join(''); verdict($(root, '.res'), p < 0 ? 'bad' : 'ok', p < 0 ? '✕ 資料のどこにも、振り込みの日は書いていない。<b>この文は出さない</b>か、「資料に見つかりません」と付ける。' : `○ 「${PASS[p][0]}」に、同じ内容の文がある。`); }; bs.forEach((b, i) => { b.onclick = () => pick(i); }); pick(0); } },
] });

/* ================= 費用 ================= */
NX.add('cost', { before:'費用と速さを抑えるコツ', title:'上限を決めて、最悪の金額を知る', layout:'cards lg', items:[
  { name:'1人の使いすぎで、いくらになるか', en:'Worst-case cost', wide:true, tags:['体験', '最重要'], ...src(['料金', 'about-claude/pricing']),
    desc:'ふつうの人は1日5回、<b>1人だけがプログラムで1日2万回</b>呼ぶ、という場面です。上限が無いと、費用のほとんどがその1人の分になります。1回は入力2,000・出力500トークン、1ドル150円で計算した目安です。',
    prompt:'AIを呼ぶ所の手前に、1人あたりの上限を付けて。1日30回、1分に5回まで。ログインしていない人は1日3回。超えたら「明日の0時に戻ります」と出す。上限いっぱいまで全員が使った時の月の費用も計算して、予算の1万円を超えるなら回数を下げる案を出して。',
    demo:box('<label>モデル <select class="m"></select></label><label>利用者 <input type="range" class="u" min="10" max="1000" step="10" value="200"><output class="ou"></output></label><label>1人の上限（1日） <input type="range" class="l" min="5" max="200" step="5" value="30"><output class="ol"></output></label><table class="tb"></table><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { const s = $(root, '.m'); s.innerHTML = MODELS.map((m, i) => `<option value="${i}">${m.n}</option>`).join(''); const draw = () => { const m = MODELS[+s.value], one = (2000 * m.inP + 500 * m.outP) / 1e6 * 150, u = +$(root, '.u').value, l = +$(root, '.l').value, normal = u * 5 * 30 * one, bad = 20000 * 30 * one, cut = l * 30 * one; $(root, '.ou').textContent = `${u}人`; $(root, '.ol').textContent = `${l}回`;
        $(root, '.tb').innerHTML = `<tr><th></th><th>上限なし</th><th>上限あり</th></tr><tr><td>ふつうの人（${u}人）</td><td>${yen(normal)}</td><td>${yen(normal)}</td></tr><tr><td>使いすぎの1人</td><td class="ng2"><b>${yen(bad)}</b></td><td>${yen(cut)}</td></tr><tr><td><b>1か月の合計</b></td><td><b>${yen(normal + bad)}</b></td><td><b>${yen(normal + cut)}</b></td></tr>`; verdict($(root, '.res'), 'warn', `上限が無いと、<b>1人で全体の${Math.round(bad / (normal + bad) * 100)}%</b>。上限があっても、全員が使い切ると月に${yen(u * l * 30 * one)}。管理画面の上限も、別に決めておく。`); }; s.onchange = $(root, '.u').oninput = $(root, '.l').oninput = draw; draw(); } },
] });
NX.into('cost', '費用と速さを抑えるコツ', [
  T('費用を、機能ごとに分けて記録する', 'Cost attribution', '合計の金額だけでは、どこを直せばよいか分かりません。<b>機能の名前・利用者・モデル</b>を付けて記録すると、「要約が全体の7割」のように見えて、直す所が決まります。', 'AIを呼ぶたびに、機能名・モデル・入力・出力・キャッシュのトークン数を保存して。1日ごとに、機能別の費用・1回あたりの費用・上位10人を表にする画面を作って。昨日の2倍を超えた機能があれば知らせて。', ['おすすめ']),
  T('管理画面の上限も、必ず入れる', 'Console spend limit', 'アプリの中の上限は、書きまちがいで効かない事があります。Claude の管理画面では、<b>1か月に使う上限</b>を自分で決められます。着いた後は、呼び出しが400のエラーになります。使えなくなった時の画面も用意します。', 'AIの費用の上限に着いた時の動きを作って。APIのエラーの文に「usage limits」がある時は再試行せず、利用者には「今月はAIの機能を休んでいます」と出し、ほかの機能は使えるままにして。管理者には1回だけ知らせる。', ['必須'], src(['使える量の上限', 'api/rate-limits'])),
  T('キャッシュは、呼べる量も増やす', 'Cache-aware rate limits', '1分に送れる量の上限は、標準では<b>キャッシュから読んだ分を数えません</b>。長い資料や決まりをキャッシュすると、安くなるだけでなく、混雑のエラーも出にくくなります。', '429 が出る時間帯の、入力トークンの内訳を調べて。input_tokens・cache_creation_input_tokens・cache_read_input_tokens を1分ごとに足して表にし、キャッシュできていない共通の部分を3つ挙げて。直した後の予想も出して。', null, src(['使える量の上限', 'api/rate-limits'])),
] );

/* ================= 品質・評価・安全 ================= */
NX.add('quality', { before:'品質と安全の知識', title:'指示文とモデルを、安全に替える', note:'「良くなった気がする」で替えないための、点検と進め方です。', layout:'cards lg', items:[
  { name:'モデルを替えてよいか、決まりで決める', en:'Model migration gate', wide:true, tags:['体験', '最重要'],
    desc:'8つの問題で、今のモデルと候補を比べます。<b>合計点が上がっても、重要な問題を1つ落としたら替えない</b>、という決まりを先に作っておくのがコツです。決まりを外すと、判定がどう変わるかも試せます。数字は説明用の例です。',
    prompt:'今のモデルと新しいモデルに、同じ問題集50問を3回ずつ解かせて。表の列は「問題・重要か・今の合格数・新しい方の合格数・費用・時間」。替える条件は、1. 重要な10問は全部合格　2. 合格の数が減らない　3. 1件の費用が2割以上増えない。落ちた問題は、答えの全文を並べて見せて。',
    demo:box('<span class="sw"></span><table class="tb"></table><div class="kt-row"><label><input type="checkbox" class="r" checked>重要な問題は全部合格</label><label><input type="checkbox" class="r" checked>合格の数が減らない</label><label><input type="checkbox" class="r" checked>費用が増えない</label></div><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { let c = 0; const rs = $$(root, '.r'), sum = (a) => a.reduce((x, y) => x + y, 0), mk = (v) => v ? '<b class="ok2">○</b>' : '<b class="ng2">✕</b>', draw = () => { const [n, a, cost, why] = CANDS[c]; $(root, '.tb').innerHTML = `<tr><th>問題</th><th>今</th><th>${n}</th></tr>` + QS.map(([q, w], i) => `<tr><td>${w ? '<b>【重要】</b>' : ''}${q}</td><td>${mk(OLD[i])}</td><td>${mk(a[i])}</td></tr>`).join('') + `<tr><td><b>合格／1件の費用</b></td><td>${sum(OLD)}／10円</td><td>${sum(a)}／${cost}円</td></tr>`;
          const t = [QS.every(([, w], i) => !w || a[i]), sum(a) >= sum(OLD), cost <= 10], ng = t.map((x, i) => rs[i].checked && !x ? ['重要な問題', '合格の数', '費用'][i] : '').filter(Boolean); verdict($(root, '.res'), ng.length ? 'bad' : 'ok', (ng.length ? `<b>替えない。</b>「${ng.join('・')}」の決まりに合わない。` : rs.every((r) => r.checked) ? '<b>替えてよい。</b>まず一部の人だけで試す。' : '<b>「替えてよい」と出た。</b>でも、決まりを外したままの判定。') + `<br>${why}`); }; rs.forEach((r) => { r.onchange = draw; }); put(root, '.sw', CANDS.map((x) => x[0]), (i) => { c = i; draw(); }); } },
] });
NX.add('quality', { before:'品質と安全の知識', title:'育てる・守るための知識', layout:'rows', items:[
  T('指示文に、版の番号を付ける', 'Prompt versioning', '指示文を1行変えただけで、答えが大きく変わる事があります。<b>コードと同じように履歴</b>を残し、答えの記録にも番号を付けると、「いつから変か」を調べられます。', '指示文を prompts/ フォルダに1つ1ファイルで分けて。先頭に「番号・日付・変えた理由」を書き、AIを呼んだ記録に番号を残す。番号を指定して前の版に戻せるようにし、変えた時は問題集を自動で流して。', ['おすすめ']),
  T('自動で採点できる問題を、数多く作る', 'Volume over quality', '公式の案内では、<b>少しの問題を人がていねいに採点するより、多くの問題を自動で採点する</b>方が勧められています。「この言葉が入っているか」「選択肢が合うか」のように、コードで○×が付く形にします。', '問い合わせの分類の問題集を作って。実際の質問に似せた架空の文を60件、正しい答えつきで。うち20件は、短すぎる・2つの用事が混ざる・怒っている・打ちまちがいのある文にする。採点は、答えが一致したかだけをコードで見て。', null, src(['成功の基準と評価の作り方', 'test-and-evaluate/develop-tests'])),
  T('一部の人から、少しずつ切りかえる', 'Gradual rollout', '問題集で合格しても、本物の使われ方は少しちがいます。<b>はじめは20人に1人だけ</b>に新しい版を出し、困った数が増えなければ広げます。すぐ戻せる切りかえを、先に作っておきます。', '新しい指示文を、利用者の5%にだけ出す仕組みを作って。同じ人には、いつも同じ版を出す。「作り直し」を押した割合・低い評価・費用を版ごとに並べ、悪くなったら設定1つで全員を前の版に戻せるようにして。'),
  T('同じ質問を3回して、ぶれを見る', 'Consistency check', '同じ質問に何回か答えさせて、<b>答えが食いちがう所は、作り話のおそれ</b>があります。公式の案内にもある確かめ方です。全部でなく、数字や決まりのように、まちがうと困る所だけに使います。', '金額・日付・条件を答える質問だけ、同じ内容で3回聞いて比べて。3回とも同じなら表示し、ちがえば「確かめが必要」と付けて、人が見る一覧に入れて。費用が3倍になるので、対象は全体の1割以内にして。', null, src(['作り話を減らす', 'test-and-evaluate/strengthen-guardrails/reduce-hallucinations'])),
  T('入口で、軽いモデルに分けさせる', 'Input screening', '関係ない質問や、決まりをやぶらせようとする文を、<b>小さく安いモデルで先に見分ける</b>方法です。答えは「通す・断る・人に回す」の3つに固定します。まちがって断られた人の、逃げ道も作ります。', 'チャットの入口に見分けの処理を足して。軽いモデルに、構造化出力で「通す・断る・人に回す」と理由を返させる。断る時の文は決まった文にする。ふつうの質問50個と、変な質問20個で試し、まちがって断った数も出して。', ['安全'], src(['悪用と命令の混入を防ぐ', 'test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks'])),
  T('外から来た文は、資料として渡す', 'Untrusted content placement', 'メールやWebページの中に、AIへの命令が隠れている事があります。公式の案内では、外の文は<b>道具の結果として渡し、システムプロンプトには入れない</b>事が勧められています。渡す権限も、必要な分だけにします。', '外から来た文（メール・Web・添付ファイル）を、システムプロンプトや利用者の発言につなげている所をさがして、道具の結果（tool_result）で渡す形に直して。中身は JSON の文字列にし、「だれから来た、どんな文か」を付ける。命令の混ざった文10個で試して。', ['安全'], src(['悪用と命令の混入を防ぐ', 'test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks'])),
  T('送ったデータが、どれだけ残るか', 'Data retention', '残る日数は、会社・契約・モデルで変わります。Claude のAPIでは、会話の中身は標準では残しませんが、<b>Opus 5.6 や Fable 5.2 などは30日の保存が条件</b>です。残した物を、許しなく学習に使わないとも書かれています。', '使っているAIのAPIごとに、「送ったデータが残る日数」「学習に使われるか」「モデルごとのちがい」を公式のページで調べて、URLと確かめた日つきの表にして。その内容に合わせて、プライバシーポリシーの直す所を挙げて。', ['必須'], src(['APIとデータの保存', 'manage-claude/api-and-data-retention'])),
] });

/* ================= AI機能のUX ================= */
NX.add('ux', { before:'組み込みやすいAI機能のアイデア', title:'答えられない時の画面', layout:'cards lg', items:[
  { name:'失敗した時に、何を見せるか', en:'Failure states', wide:true, tags:['体験', '最重要'], ...src(['エラー', 'api/errors'], ['止まった理由', 'build-with-claude/handling-stop-reasons']),
    desc:'うまくいった画面だけを作ると、失敗した時に<b>英語のエラーや、白い画面</b>が出ます。5つの場面で、悪い画面と良い画面を見くらべます。どの場面でも「何が起きた・入力は残っているか・次にどうするか」の3つを出します。',
    prompt:'AIの機能に、失敗した時の画面を5つ作って。資料に無い／混み合っている／途中で切れた／断られた／回数の上限。どれも「何が起きたか」「入力した文は残っているか」「次に押すボタン」を必ず入れる。開発用の切りかえで、5つを順番に出して確かめられるようにして。',
    demo:box('<span class="sw"></span><div class="nx-ai-integration-two"><div><div class="kt-lbl">✕ よくある画面</div><div class="nx-ai-integration-box a"></div></div><div><div class="kt-lbl">○ 直した画面</div><div class="nx-ai-integration-box b"></div></div></div><div class="kt-verdict res" aria-live="polite"></div>'),
    init:(root) => { put(root, '.sw', FB.map((x) => x[0]), (i) => { $(root, '.a').innerHTML = FB[i][1]; $(root, '.b').innerHTML = FB[i][2]; verdict($(root, '.res'), 'ok', `<b>直した所：</b>${FB[i][3]}。`); }); } },
] });
NX.into('ux', 'AI機能を使いやすくするコツ', [
  T('作り直しても、前の答えを残す', 'Keep previous versions', '「もう一度」を押した後で、<b>前の方が良かった</b>と気づく事はよくあります。消さずに「1/3」「2/3」のように行き来できる形にします。どの版を使ったかは、質を見る手がかりにもなります。', '「作り直す」を押したら、前の答えを消さずに版として残して。左右のボタンと「2/3」の表示で行き来でき、選んでいる版をコピー・保存の対象にする。最後に使われた版の番号も記録して。', ['おすすめ']),
  T('AIが変えた所を、色で見せる', 'Show the diff', '文章の直しを頼むと、頼んでいない所まで変わる事があります。<b>消えた文と足された文</b>を並べ、1か所ずつ「使う・使わない」を選べるようにします。色だけでなく、下線と取り消し線も付けます。', 'AIの文章直しの結果を、元の文との差で見せて。足した所は下線、消えた所は取り消し線。文ごとに「使う」「元のまま」を選べて、最後に「選んだ直しを反映」を押す。キーボードだけでも選べるようにして。'),
  T('入れられる長さを、打つ前に伝える', 'Input length limits', '長い文を貼って送った後で「長すぎます」と出ると、がっかりします。<b>残りの字数を最初から</b>見せ、超えた時は切らずに「分ける・要約してから送る」を選べるようにします。', '入力欄の下に「あと1,200字」と出して。残り1割で色を変え、超えたら送るボタンの代わりに「3つに分けて送る」「先に要約する」を出す。貼り付けた文は勝手に切らない。ファイルは、選んだ時に大きさを確かめて。'),
] );
})();
