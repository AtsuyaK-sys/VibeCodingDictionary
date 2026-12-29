/* automation — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const D = '2026年12月29日', $ = (el, s) => el.querySelector(s), $$ = (el, s) => [...el.querySelectorAll(s)], P = 'nx-automation-';
const T = (name, en, desc, prompt, tags, source, more) => Object.assign({ name, en, desc, prompt, tags }, source ? { source, checked:D } : {}, more || {});
/* 見本の枠は、中身の高さに合わせる */
const CSS = `<style>
.stage:has(> .stage-inner > .${P}box){ height:auto; min-height:0; display:grid; }
.stage:has(> .stage-inner > .${P}box) > .stage-inner{ position:static; min-width:0; place-items:stretch; }
.${P}box{ display:flex; flex-direction:column; gap:14px; min-width:0; padding:16px 18px; color:var(--stage-ink); font-size:14px; line-height:1.7; text-align:left; }
.${P}box p{ margin:0; }
.${P}f{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(150px, 100%), 1fr)); gap:10px 14px; }
.${P}f label{ display:grid; align-content:end; gap:4px; font-size:13px; font-weight:700; line-height:1.5; }
.${P}f :is(input, select){ width:100%; min-width:0; min-height:44px; margin:0; padding:6px 10px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:500 15px/1.4 var(--font); }
.${P}f input[type="range"]{ padding:0; border:0; background:transparent; accent-color:var(--accent); }
.${P}b{ display:flex; flex-wrap:wrap; gap:8px; }
.${P}b button{ min-height:44px; padding:8px 14px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:700 14px/1.4 var(--font); cursor:pointer; }
.${P}b button:is([aria-pressed="true"], .go){ border-color:var(--accent); background:var(--accent); color:var(--accent-ink); }
.${P}box :focus-visible{ outline:3px solid var(--focus); outline-offset:2px; }
.${P}out{ display:grid; gap:8px; min-width:0; padding:14px 16px; border-radius:4px; background:var(--surface); color:var(--text); }
.${P}out > b:first-child{ font-size:18px; line-height:1.5; }
.${P}code{ font:500 13px/1.8 var(--mono); overflow-wrap:anywhere; white-space:pre-wrap; }
.${P}t{ overflow-x:auto; min-width:0; border-radius:4px; background:var(--surface); color:var(--text); }
.${P}t table{ width:100%; border-collapse:collapse; font-size:13.5px; line-height:1.6; }
.${P}t :is(th, td){ padding:8px 12px; border-top:1px solid var(--border); text-align:left; white-space:nowrap; }
.${P}t thead th{ border-top:0; color:var(--muted); font-size:13px; }
.${P}t tr.on :is(th, td){ background:var(--accent-soft); }
.${P}ok{ color:var(--ok); } .${P}warn{ color:var(--warn); } .${P}bad{ color:var(--bad); }
.${P}line{ display:grid; gap:10px; padding:14px 16px; border-radius:4px; background:var(--surface); color:var(--text); }
.${P}lane{ display:grid; gap:4px; font-size:13px; }
.${P}rail{ position:relative; height:26px; border-radius:4px; background:var(--surface-2); }
.${P}rail i{ position:absolute; inset-block:0; border-radius:4px; background:var(--accent); }
.${P}rail i.cut{ background:repeating-linear-gradient(135deg, var(--border-strong) 0 6px, var(--surface-2) 6px 12px); }
@media (max-width:480px){ .${P}box{ padding:14px 12px; } }
</style>`;
const box = (html) => `${CSS}<div class="${P}box">${html}</div>`, press = (bs, on) => bs.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));
const yen = (x) => (Math.round(x * 10) / 10).toLocaleString('ja-JP');

/* ---- 見本1：作業の棚卸し。1年で空く時間＝かかる時間 − 作る時間 − 見守る時間（月30分） ---- */
const gain = (t) => t.min * t.n * 12 / 60 - t.make - 6;
const stockDemo = (root) => {
  const list = [{ name:'日報の集計', min:15, n:20, make:4 }, { name:'請求書の作成', min:20, n:12, make:12 }, { name:'問い合わせの転記', min:3, n:120, make:5 }, { name:'在庫の写真整理', min:60, n:1, make:15 }, { name:'会議室の予約', min:2, n:10, make:3 }];
  const bs = $$(root, 'button'), f = $(root, 'form'), tb = $(root, 'tbody'); let cur = 0;
  const draw = () => { tb.innerHTML = list.map((t, i) => ({ t, i, g:gain(t) })).sort((a, b) => b.g - a.g).map(({ t, i, g }, r) => `<tr class="${i === cur ? 'on' : ''}"><td>${r + 1}</td><th scope="row">${t.name}</th><td>${yen(t.min * t.n / 60)}時間</td><td class="${P}${g > 20 ? 'ok' : g > 0 ? 'warn' : 'bad'}">${g > 0 ? '+' : ''}${yen(g)}時間</td><td>${g > 20 ? 'ここから始める' : g > 0 ? 'あとで考える' : '手作業のままでよい'}</td></tr>`).join(''); };
  const pick = (i) => { cur = i; press(bs, bs[i]); ['min', 'n', 'make'].forEach((k) => { f.elements[k].value = list[i][k]; }); draw(); };
  bs.forEach((b, i) => { b.onclick = () => pick(i); }); f.onsubmit = (e) => e.preventDefault();
  f.oninput = () => { ['min', 'n', 'make'].forEach((k) => { list[cur][k] = Math.max(0, +f.elements[k].value || 0); }); draw(); }; pick(2);
};

/* ---- 見本2：練習・自分だけ・本番 ---- */
const dryDemo = (root) => {
  const PEOPLE = [['青木商店', 'aoki@example.com'], ['いずみ工房', ''], ['うみべ食堂', 'umibe@example.com'], ['えのき書店', 'enoki@example.com'], ['おおぞら園', 'ozora@example.com']], MAX = 3;
  const bs = $$(root, 'button'), out = $(root, '.res');
  const run = (m) => { let n = 0; const rows = PEOPLE.map(([who, to]) => { if (!to) return [who, '—', '飛ばす（宛先が空）', 'warn']; if (n >= MAX) return [who, to, '送らない（1回3件の上限）', 'warn']; n++; return m === 'dry' ? [who, to, '送る予定（送っていない）', ''] : m === 'me' ? [who, 'me@example.com', '自分あてに送った', 'ok'] : [who, to, '本人に送った', 'ok']; });
    out.innerHTML = `<div class="${P}t" tabindex="0" role="group" aria-label="送る先の表"><table><thead><tr><th scope="col">相手</th><th scope="col">宛先</th><th scope="col">した事</th></tr></thead><tbody>${rows.map(([a, b, c, k]) => `<tr><th scope="row">${a}</th><td>${b}</td><td class="${k ? P + k : ''}">${c}</td></tr>`).join('')}</tbody></table></div><p>${m === 'dry' ? '外には何も出ていません。件数・宛先・飛ばした理由を、ここで見ます。' : m === 'me' ? '本物の文面が、自分の受信箱に届きます。相手には届きません。' : '宛先が空の1件と、上限をこえた1件は送っていません。残りは記録に残して、次に回します。'}</p>`; };
  bs.forEach((b) => { b.onclick = () => { press(bs, b); run(b.dataset.m); }; }); press(bs, bs[0]); run('dry');
};

/* ---- 見本3：GitHub Actions の concurrency。0分・2分・4分に始まり、1回5分 ---- */
const PLAN = {
  none:['何も書かない', [[0, 5, 1], [2, 7, 1], [4, 9, 1]], '3つが同時に動きます。同じファイルやデータを書く作業では、取り合いになります。', ''],
  one:['group だけ書く', [[0, 5, 1], null, [5, 10, 1]], '動けるのは1つだけ。待てるのも1つだけなので、3回目が来た時に、待っていた2回目が取り消されます。', 'concurrency:\n  group: daily-report'],
  cut:['動いている物を止める', [[0, 2, 0], [2, 4, 0], [4, 9, 1]], '新しい物が来ると、とちゅうの物を止めます。サイトの公開のように、最後の1回だけでよい作業に向きます。', 'concurrency:\n  group: deploy\n  cancel-in-progress: true'],
  all:['全部を順番に待たせる', [[0, 5, 1], [5, 10, 1], [10, 15, 1]], '1つずつ、全部を動かします（待てるのは100件まで）。1回も抜かせない集計や取り込みに向きます。', 'concurrency:\n  group: import\n  queue: max'],
};
const conDemo = (root) => {
  const bs = $$(root, 'button'), out = $(root, '.res');
  const show = (k) => { const [, runs, note, code] = PLAN[k]; press(bs, bs.find((b) => b.dataset.k === k));
    out.innerHTML = `<div class="${P}line">${runs.map((r, i) => `<div class="${P}lane"><span>${i + 1}回目（${i * 2}分に開始）：<b>${!r ? '待っている間に取り消し' : r[2] ? `${r[0]}分〜${r[1]}分に実行` : `${r[1]}分で止められた`}</b></span><div class="${P}rail">${r ? `<i class="${r[2] ? '' : 'cut'}" style="left:${r[0] / 15 * 100}%;width:${(r[1] - r[0]) / 15 * 100}%"></i>` : ''}</div></div>`).join('')}</div><p>${note}</p>${code ? `<div class="${P}out"><div class="${P}code">${code}</div></div>` : ''}`; };
  bs.forEach((b) => { b.onclick = () => show(b.dataset.k); }); show('one');
};

/* ---- 見本4：来なかったら知らせる（デッドマン監視）。毎朝7:00の予定 ---- */
const watch = (now, came, grace) => came !== null && now >= came ? 'ok' : now < 420 ? 'before' : now < 420 + grace ? 'late' : 'down';
const deadDemo = (root) => {
  const f = $(root, 'form'), out = $(root, '.res'), hm = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  const draw = () => { const now = +f.elements.now.value, came = f.elements.came.value === '' ? null : +f.elements.came.value, g = +f.elements.grace.value, s = watch(now, came, g);
    const [cls, t, d] = { ok:['ok', '○ 順調', `${hm(came || 0)} に「終わりました」が届きました。何も知らせません。`], before:['ok', '○ 予定の前', '前の日の知らせは届いています。次は7:00の予定です。'], late:['warn', '△ 遅れている', `予定の7:00を過ぎました。${hm(420 + g)} までは、まだ知らせずに待ちます。`], down:['bad', '× 知らせを送る', `${hm(420 + g)} を過ぎても届きません。作業が失敗したか、そもそも始まっていません。`] }[s];
    $(root, '.now').textContent = hm(now); out.innerHTML = `<b class="${P}${cls}">${t}（今 ${hm(now)}）</b><p>${d}</p>`; };
  f.oninput = f.onchange = draw; f.onsubmit = (e) => e.preventDefault(); draw();
};

/* ---- 見本5：署名は、届いた文字のままで計算する（値は node の HMAC-SHA256 で計算） ---- */
const SIG = { raw:['届いた文字のまま', '{"id": 7, "yen": 1200}', 'ae5c6e576aa6e91969ffdb412264b221b509dc145a44910d298f636b957941ab'], json:['JSONにして戻した物', '{"id":7,"yen":1200}', '3b9bc9ba5e6bcaef96270ced107108187f8480d2043cb490a3924f0fa2ab3667'], fake:['とちゅうで書きかえられた物', '{"id": 7, "yen": 9200}', '69b3d453b9463334d4b1f04216dd907543d88d13253384b496b4932c523c6c15'] };
const sigDemo = (root) => {
  const bs = $$(root, 'button'), out = $(root, '.res');
  const show = (k) => { const [, body, s] = SIG[k], ok = k === 'raw'; press(bs, bs.find((b) => b.dataset.k === k));
    out.innerHTML = `<b class="${P}${ok ? 'ok' : 'bad'}">${ok ? '○ 一致。本物として進めます' : '× 一致しません。401 を返して終わります'}</b><p>計算に使った中身</p><div class="${P}code">${body}</div><p>送る側の署名</p><div class="${P}code">${SIG.raw[2]}</div><p>自分で計算した署名</p><div class="${P}code">${s}</div><p>${ok ? '同じ中身と、同じ秘密の値から計算したので、同じ文字になりました。' : k === 'json' ? '意味は同じでも、空白が2つ消えただけで、まったくちがう署名になります。本物を断ってしまう、よくあるまちがいです。' : '数字が1つちがうだけで、署名が変わります。秘密の値を知らない人には、正しい署名を作れません。'}</p>`; };
  bs.forEach((b) => { b.onclick = () => show(b.dataset.k); }); show('raw');
};

/* ==== 自動化の基本 ==== */
NX.add('basics', { before:'自動化の基本用語', title:'始める前と、人に渡す前に', note:'何から自動にするかを決め、本番でこわさないための準備です。', items:[
  { name:'どの作業から自動にするか（棚卸し）', en:'Task inventory', wide:true, tags:['体験','計算'], hint:'作業を選んで数を変える', desc:'いつもの作業を書き出し、<b>1年で空く時間</b>の多い順に並べます。長くかかる作業より、短くても回数の多い作業が上に来る事があります。計算には、作る時間のほか、見守りの時間を月30分入れています。',
    prompt:'私の1週間の作業を書きます。【作業・1回の分・月の回数】を表にし、1年で空く時間（かかる時間−作る時間−見守り月30分）の多い順に並べて。上の2つについて、使う道具の案と、失敗した時に困る度合いも書いて。数の無い所は、想像で埋めずに私に聞いて。',
    demo:box(`<div class="${P}b" role="group" aria-label="作業">${['日報の集計', '請求書の作成', '問い合わせの転記', '在庫の写真整理', '会議室の予約'].map((t) => `<button type="button" aria-pressed="false">${t}</button>`).join('')}</div><form class="${P}f"><label>1回の時間（分）<input name="min" type="number" min="0"></label><label>月の回数<input name="n" type="number" min="0"></label><label>作る時間（時間）<input name="make" type="number" min="0"></label></form><div class="${P}t" tabindex="0" role="group" aria-label="空く時間の順番"><table><thead><tr><th scope="col">順</th><th scope="col">作業</th><th scope="col">今の1か月</th><th scope="col">1年で空く時間</th><th scope="col">目安</th></tr></thead><tbody></tbody></table></div>`), init:stockDemo },
  { name:'練習・自分だけ・本番を切りかえる', en:'Dry run', wide:true, tags:['体験','最重要'], hint:'3つを押しくらべる', desc:'送る・消す・払うの前に、<b>「する予定の事」を並べるだけの動かし方</b>を用意します。次に自分だけに送り、最後に本番です。宛先が空の行や、件数の上限も、練習の段階で見つかります。',
    prompt:'このメール送信のスクリプトに、MODE という設定を足して。dry は送らずに「宛先・件名・件数・飛ばす理由」を表で出す、me は全部を自分のアドレスに送る、live だけが本番。書いていない時は dry にして。live でも1回【3】件で止め、残りの件数を知らせて。',
    demo:box(`<div class="${P}b" role="group" aria-label="動かし方"><button type="button" data-m="dry" aria-pressed="true">練習（送らない）</button><button type="button" data-m="me" aria-pressed="false">自分だけに送る</button><button type="button" data-m="live" aria-pressed="false">本番</button></div><div class="res" aria-live="polite" style="display:grid;gap:10px;min-width:0"></div>`), init:dryDemo },
  T('止めるスイッチ', 'Kill switch', 'おかしいと気づいた時に、<b>コードを直さずに止められる</b>設定です。シートの1つのセルや、環境変数の <code>ENABLED</code> を、動き出しの最初に見ます。作った人が休みの日でも、ほかの人が止められる場所に置きます。', 'この自動化の最初に、シート「設定」のB1が「動かす」でなければ、何もせずに終わる処理を足して。止まっている事は1日1回だけ知らせて。止め方と動かし方を、シートに3行で書いて。', ['安全']),
  T('1回に扱う件数の上限', 'Safety cap', 'ふだん10件の作業で、急に5,000件が来たら、<b>何かがおかしい</b>と考えて止めます。条件を書きまちがえて全員に送る、空の条件で全部を消す、といった事故を小さくできます。上限は、ふだんの2〜3倍が目安です。', 'この処理に、1回の件数の上限を付けて。ふだんは【10】件なので、【30】件をこえたら1件も処理せずに止め、「件数・最初の3件・条件」を知らせて。上限は、設定の1か所で変えられるように。', ['安全']),
  T('実行の記録に残す6つ', 'Run log', '<b>始まった時刻・終わった時刻・見た件数・処理した件数・飛ばした件数と理由・失敗の文</b>の6つを、1回につき1行残します。「動いたけれど0件だった」と「動かなかった」を見分けられます。名前やメールアドレスは書かず、番号で残します。', 'この自動化が1回動くたびに、開始・終了・対象・成功・飛ばした数（理由つき）・エラーを、シート「記録」に1行足して。成功0件の時は色を変えて。個人の名前とメールアドレスは書かず、行の番号だけを残して。', ['記録']),
  T('引きつぎの1枚', 'Runbook', '自動化は、作った人がいなくなった時に困ります。<b>何をする物か・いつ動くか・だれのアカウントか・止め方・こわれた時に見る所・鍵の置き場所（鍵そのものは書かない）</b>を、1枚にまとめます。AIにコードを読ませると、下書きを作れます。', 'このコードを読んで、引きつぎの1枚を日本語で書いて。見出しは、目的・動く時刻・使うアカウントと権限・止め方・よくある失敗3つと直し方・鍵の置き場所。コードから分からない事は「要確認」と書き、鍵の値は写さないで。', ['文書']),
] });

/* ==== GAS ==== */
const GQ = ['Apps Script の割り当て', 'https://developers.google.com/apps-script/guides/services/quotas'];
NX.add('gas', { title:'止まらないGASにする', note:'動いた後に、時間切れや上限で止まらないようにする工夫です。', layout:'rows', items:[
  T('時間切れの前に、続きの場所を残す', 'Resume from checkpoint', '1回は6分までなので、<b>5分で自分から止まり、次の行の番号を保存</b>します。1分後にもう一度動くトリガーを作れば、長い作業も最後まで進みます。全部終わったら、保存した番号と、そのトリガーを消します。', 'このGASは行が多くて6分をこえます。5分で止まり、次の行をスクリプトプロパティに保存し、1分後のトリガーで続きから動くようにして。同じ行を2回処理しないこと。終わったらトリガーと保存した番号を消し、「何行終わったか」を知らせて。', ['最重要'], [GQ],
    { code:"function work() {\n  const p = PropertiesService.getScriptProperties();\n  const end = Date.now() + 5 * 60 * 1000;\n  let row = Number(p.getProperty('row') || 2);\n  const last = SpreadsheetApp.getActiveSheet().getLastRow();\n  while (row <= last && Date.now() < end) { handle(row); row++; p.setProperty('row', row); }\n  removeMyTriggers();               // 前に作ったトリガーを消す\n  if (row <= last) ScriptApp.newTrigger('work').timeBased().after(60 * 1000).create();\n  else p.deleteProperty('row');\n}", codeLabel:'Google Apps Script' }),
  T('1日の上限（無料のアカウント）', 'Daily quotas', '無料のアカウントでは、<b>メールの宛先は1日100、外部のAPIを呼ぶ回数は1日20,000、トリガーで動く時間の合計は1日90分</b>です。1つの作業が3分なら、30回で使い切ります。トリガーは1つのスクリプトに20個までです。数は変わる事があります。', 'このGASの1日の使用量を見積もって。1回の時間×回数がトリガーの合計90分に、宛先の数がメール100に、UrlFetchApp の回数が20,000におさまるかを表にし、7割をこえる物には減らし方を書いて。', ['上限'], [GQ]),
  T('シートの読み書きは、まとめて1回', 'Batch getValues / setValues', 'くり返しの中で1マスずつ書くと、とても遅くなります。<b>全部を1度に読み、配列の中で計算し、1度に書く</b>のが基本です。遅いGASを頼んで直す時は、まずここを見てもらいます。', 'このGASを速くして。くり返しの中の getValue・setValue・appendRow を全部見つけ、getValues と setValues の1回ずつにまとめて。結果が前と同じか、10行の見本で確かめる関数も付けて。直す前と後の時間を記録に出して。', ['速さ'], [['Apps Script のよい書き方', 'https://developers.google.com/apps-script/guides/support/best-practices']]),
  T('「9時」のトリガーは、9時台のどこか', 'Trigger time window', '毎日9時に決めても、<b>9時から10時の間のどこか</b>で動きます。一度決まった時刻は、毎日ほぼ同じです。9時の会議に間に合わせるなら、8時に決めます。時刻は、スクリプトの設定のタイムゾーンで決まります。', 'このGASの時間主導型トリガーを、朝9時の会議に必ず間に合うように決め直して。スクリプトのタイムゾーンが Asia/Tokyo かも確かめる手順を書いて。間に合わなかった日に気づく方法も1つ足して。', ['定期実行'], [['インストール型トリガー', 'https://developers.google.com/apps-script/guides/triggers/installable']]),
  T('失敗のメールを、見のがさない', 'Failure notification', 'トリガーで動くGASが失敗すると、Google から<b>まとめのメール</b>が届きます。届く先は、トリガーを作った人だけです。個人のメールにうもれやすいので、大事な作業は <code>try〜catch</code> で、チームのチャットにも知らせます。', 'このGASの一番外側を try〜catch で包み、失敗したら「関数の名前・エラーの文・実行数の画面を開く手順」を Discord に送って。送った後に同じエラーを投げ直し、Google の失敗の記録にも残るようにして。', ['通知'], [['インストール型トリガー', 'https://developers.google.com/apps-script/guides/triggers/installable']]),
] });

/* ==== n8n ==== */
const N8 = 'https://docs.n8n.io/';
NX.add('nocode', { title:'n8n を自分のサーバーで動かす時', note:'公式の説明で確かめた、始める前に決めておく事です。', layout:'rows', items:[
  T('使ってよい範囲（ライセンス）', 'Sustainable Use License', '自分のサーバーの n8n は、<b>自分の会社の中の仕事</b>や個人の用途なら無料で使えます。お客さまに n8n そのものを有料で使わせる形は、この範囲に入りません。迷う時は、公式の質問集を見るか、問い合わせます。', 'n8n を自分のサーバーに置いて、【使い方】をしたい。公式のライセンスの説明を読み、「社内の業務だけ」に当てはまるかを、根拠の文の場所と一緒に答えて。はっきりしない所は、問い合わせる文の下書きを作って。', ['権利'], [['n8n Community license', N8 + 'n8n-community-license']]),
  T('鍵の控えを、別の場所に置く', 'N8N_ENCRYPTION_KEY', 'n8n は、つないだサービスのパスワードやトークンを、<b>1つの鍵で暗号にして</b>しまいます。データベースだけを控えても、この鍵が無いと元に戻せません。鍵とデータベースは、別々の場所に控えます。', 'n8n を Docker で動かしています。データベースと N8N_ENCRYPTION_KEY を、別々の場所に毎日控える手順を書いて。別のサーバーで元に戻し、1つのワークフローが動くまでの確かめ方も付けて。鍵の値は、画面や記録に出さないで。', ['控え'], [['n8n：Deployment の環境変数', N8 + 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/deployment']]),
  T('時刻の設定を、日本にする', 'GENERIC_TIMEZONE', '何も決めないと、時計は<b>ニューヨーク</b>です。「毎朝9時」が、日本の夜に動きます。<code>GENERIC_TIMEZONE=Asia/Tokyo</code> を入れ、1つのワークフローで今の時刻を出して確かめます。', '私の docker-compose.yml の n8n に、GENERIC_TIMEZONE=Asia/Tokyo を足して。入れた後、Schedule の5分後の実行と、$now の表示で、日本時間になったかを確かめる手順も書いて。', ['定期実行'], [['n8n：Timezone and localization', N8 + 'deploy/host-n8n/configure-n8n/basic-configuration/use-environment-variables/timezone-and-localization']]),
  T('失敗を受けとる、専用のワークフロー', 'Error Trigger', '<b>Error Trigger</b> で始まるワークフローを1つ作ると、ほかの全部の失敗をそこに集められます。それぞれのワークフローの設定で、その名前を選びます。選び忘れた物は、失敗しても知らせが来ません。', 'n8n で、Error Trigger から始まり、ワークフローの名前・失敗したノード・エラーの文・実行のURLを Slack に送るワークフローを作って。設定し忘れているワークフローの一覧を出す方法も教えて。', ['通知'], [['n8n：エラーの扱い', N8 + 'build/flow-logic/handle-errors-gracefully']]),
] });

/* ==== Webhook ==== */
const GHW = 'https://docs.github.com/en/webhooks/using-webhooks/', LS = ['LINE：署名を検証する', 'https://developers.line.biz/ja/docs/messaging-api/verify-webhook-signature/'];
NX.add('webhook', { before:'Webhook・API連携の用語', title:'取りこぼさない・だまされない受け取り方', note:'サービスごとの決まりは、公式の説明で確かめました。', items:[
  { name:'署名は、届いた文字のままで計算する', en:'Verify against the raw body', wide:true, tags:['体験','最重要'], hint:'中身をえらぶ', desc:'本物の Webhook なのに署名が合わない時は、<b>計算の前に中身をさわった</b>事が多いです。JSON に直してから文字に戻すと、空白が変わります。「届いたままの文字（raw body）」で計算し、合った後に JSON として読みます。',
    prompt:'この Webhook の受け口は、本物でも署名が合いません。JSON に直す前の生の本文で HMAC-SHA256 を計算し、時間の差が出ない方法（timingSafeEqual）で比べるように直して。合わなければ 401、合ったら先に 200 を返して。本物・書きかえた物・署名なし、の3つのテストも書いて。',
    demo:box(`<div class="${P}b" role="group" aria-label="計算に使う中身">${Object.entries(SIG).map(([k, [t]]) => `<button type="button" data-k="${k}" aria-pressed="false">${t}</button>`).join('')}</div><div class="${P}out res" aria-live="polite"></div>`), init:sigDemo, source:[LS, ['GitHub：署名の検証', GHW + 'validating-webhook-deliveries'], ['Slack：リクエストの検証', 'https://docs.slack.dev/authentication/verifying-requests-from-slack/']], checked:D },
  T('GitHub の Webhook は、自動では再送されない', 'Missed deliveries', '10秒以内に返事をしないと失敗になり、<b>GitHub は自動で送り直しません</b>。落ちていた間の分は、画面から送り直すか、失敗した分を探して送り直すプログラムを動かします。送り直しでも、<code>X-GitHub-Delivery</code> の番号は同じです。', 'GitHub の Webhook の受け口を、受け取ったら番号と中身を保存してすぐ 200 を返し、処理は後で行う形にして。X-GitHub-Delivery が同じ物は1回だけ処理して。毎日1回、失敗した配達を GitHub のAPIで調べて送り直す処理も書いて。', ['GitHub'], [['GitHub：失敗した配達', GHW + 'handling-failed-webhook-deliveries'], ['GitHub：よい使い方', GHW + 'best-practices-for-using-webhooks']]),
  T('Slack は3秒、失敗すると3回まで再送', 'Slack Events API retries', '3秒以内に成功（2xx）を返さないと、<b>間をあけながら3回まで</b>送り直されます。AIの返事を待ってから返すと、同じ答えを何度も投稿する原因になります。先に返事をして、<code>event_id</code> で同じ物を1回にします。', 'Slack の Bot が、同じ質問に2〜3回答えます。イベントを受けたらすぐ 200 を返し、AIの処理は後ろで行う形に直して。event_id を24時間覚え、同じ番号は無視して。わざと5秒待たせて、答えが1回だけになるかを確かめて。', ['Slack'], [['Slack：Events API', 'https://docs.slack.dev/apis/events-api/']]),
  T('何度やっても失敗する物を、別の箱へ', 'Dead-letter queue', '決めた回数だけ試してもだめな物を、<b>本線から外して別の列に移す</b>仕組みです。1件のこわれたデータのために、後ろの全部が止まるのを防ぎます。移した物は人が見て、直してから戻します。移しただけで忘れないように、件数を毎日知らせます。', 'このキューの処理に、3回失敗したら「要確認」の列へ移す仕組みを足して。元のデータ・失敗の文・回数・最初と最後の時刻を残して。毎朝9時に件数を知らせ、直した物を1件ずつ元に戻すコマンドも作って。', ['キュー'], [['Amazon SQS：デッドレターキュー', 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html']]),
  T('相手が落ちている間は、呼ぶのをやめる', 'Circuit breaker', '続けて失敗したら、<b>しばらくの間、呼び出しそのものを止める</b>考え方です。電気のブレーカーと同じです。少し待って1件だけ試し、うまくいけば元に戻します。待たせるだけの呼び出しが減り、相手の立ち直りもじゃましません。', '外部APIの呼び出しに、サーキットブレーカーを付けて。5回続けて失敗したら60秒止め、その後1件だけ試し、成功したら戻す。止めている間は前回の結果を「◯時点」と付けて返して。3つの状態の移り変わりを、時計を進めるテストで確かめて。', ['考え方'], [['Circuit Breaker パターン', 'https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker']]),
  T('メールを2回送らないための番号', 'Idempotency key', '送った後に通信が切れると、「送れたのか」が分かりません。もう一度送ると、同じメールが2通届きます。Resend では、<b>送る時に番号（冪等キー）を付ける</b>と、24時間の間、同じ番号は1通だけになります。番号は「注文番号＋種類」のように決めます。', '注文の確認メールを Resend で送る処理に、冪等キーを付けて。キーは order-confirm/【注文番号】の形にし、毎回変わる乱数や時刻は使わないで。通信が切れたつもりで2回呼び、届くのが1通かを確かめて。', ['メール'], [['Resend：Idempotency keys', 'https://resend.com/docs/dashboard/emails/idempotency-keys']]),
] });

/* ==== 定期実行 ==== */
const GHE = ['GitHub：ワークフローを動かすイベント', 'https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows'], GHS = ['GitHub：ワークフローの書き方', 'https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax'];
NX.add('schedule', { before:'定期実行の用語', title:'GitHub Actions で動かす時と、見張り方', note:'無料で始めやすい GitHub Actions の決まりと、止まった事に気づく仕組みです。', items:[
  { name:'続けて動いた時の、待ち方と止め方', en:'concurrency', wide:true, tags:['体験'], hint:'書き方をえらぶ', desc:'同じ <code>group</code> の名前を付けた作業は、<b>1度に1つだけ</b>動きます。気をつけるのは、ふつうの設定では待てるのも1つだけな事です。全部を動かしたい時は <code>queue: max</code> を書きます。見本は、5分かかる作業が2分おきに3回始まった時です。',
    prompt:'この GitHub Actions のワークフローに concurrency を付けて。サイトの公開は新しい物だけでよいので cancel-in-progress: true、毎日の取り込みは1回も抜かせないので queue: max にして。group の名前は、作業と枝の名前から作って。それぞれ、なぜその設定かを1行のコメントで書いて。',
    demo:box(`<div class="${P}b" role="group" aria-label="設定">${Object.entries(PLAN).map(([k, [t]]) => `<button type="button" data-k="${k}" aria-pressed="false">${t}</button>`).join('')}</div><div class="res" aria-live="polite" style="display:grid;gap:10px;min-width:0"></div>`), init:conDemo, source:[['GitHub：同時実行の制御', 'https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency']], checked:D },
  { name:'「来なかったら知らせる」見張り', en:"Dead man's switch", wide:true, tags:['体験','最重要'], hint:'時刻を動かす', desc:'失敗の知らせだけでは、<b>そもそも動かなかった日</b>に気づけません。作業の最後に「終わりました」を外へ送り、来なければ外から知らせてもらいます。早すぎる知らせを防ぐために、少し待つ時間（ゆとり）を決めます。Healthchecks.io は20個まで無料です。',
    prompt:'毎朝7時の自動化の最後に、Healthchecks.io へ終わりの合図を送る1行を足して。URLは環境変数に置き、途中で失敗した時は送らないこと。合図そのものが失敗しても、本体は失敗にしないで。ゆとりは、過去の最長の時間の2倍で決めて。',
    demo:box(`<form class="${P}f"><label>今日の「終わりました」<select name="came"><option value="425">7:05に届いた</option><option value="450">7:30に届いた</option><option value="" selected>届かない</option></select></label><label>ゆとり<select name="grace"><option value="15">15分</option><option value="60" selected>60分</option><option value="180">3時間</option></select></label><label>今の時刻：<span class="now"></span><input name="now" type="range" min="360" max="720" step="5" value="450" aria-label="今の時刻"></label></form><div class="${P}out res" aria-live="polite"></div>`), init:deadDemo, source:[['Healthchecks.io の説明', 'https://healthchecks.io/docs/'], ['Healthchecks.io の料金', 'https://healthchecks.io/pricing/']], checked:D },
  T('日本時間で書けるようになった', 'schedule timezone', '前は UTC だけでしたが、今は <code>timezone</code> に<b>「Asia/Tokyo」と書けます</b>。9時間の引き算がいりません。何も書かなければ、今も UTC です。古い記事やAIの答えは、引き算した時刻のままの事があるので、両方が混ざらないようにします。', 'このワークフローの schedule を、timezone: "Asia/Tokyo" を使う形に書きかえて。今の cron は UTC で書いてあるので、日本時間に直した時刻と曜日が、前と同じ瞬間になる事を表で見せて。古いコメントも直して。', ['GitHub Actions'], [GHE], { code:"on:\n  schedule:\n    - cron: '17 7 * * 1-5'      # 平日の朝7時17分\n      timezone: 'Asia/Tokyo'\n  workflow_dispatch:            # 手でも動かせる", codeLabel:'YAML' }),
  T('手でも動かせるボタンを付ける', 'workflow_dispatch', '決まった時刻だけにすると、直したかどうかを確かめるのに、次の日まで待つ事になります。<code>workflow_dispatch</code> を足すと、<b>画面のボタンから動かせます</b>。「練習だけ」のような選ぶ欄も付けられます。', 'このワークフローに workflow_dispatch を足して。入力は「mode（dry・live、初めは dry）」と「date（空なら今日）」の2つ。schedule で動いた時は live・今日になるようにし、どちらで動いたかを記録の最初に出して。', ['GitHub Actions'], [GHE]),
  T('毎時0分をさけ、止まる時間を決める', 'timeout-minutes', '毎時0分は混むので、<b>おくれたり、動かなかったり</b>する事があります。17分のような半端な分にします。1つのジョブは、決めないと360分まで動き続けます。<code>timeout-minutes: 10</code> のように、ふだんの3倍ほどで止めます。', 'このリポジトリのワークフローを全部見て、(1) cron の分が0の物を半端な分に変える (2) timeout-minutes の無いジョブに、過去の実行時間の3倍を付ける、の2つを直して。変えた所を表にして。', ['GitHub Actions'], [GHE, GHS]),
  T('60日動きが無いと、定期実行が止まる', 'Disabled after 60 days', '公開リポジトリでは、<b>60日間なにも活動が無いと</b>、決まった時刻の実行が自動で止められます。作ったまま放っておく道具ほど、静かに止まります。Actions の画面から、もう一度動かせます。外からの見張りを付けておくと、すぐ気づけます。', '自分のリポジトリの一覧から、schedule のあるワークフローを探し、止められている物（disabled_inactivity）を gh コマンドで出して。それぞれ、最後に動いた日と、もう一度動かすコマンドを並べて。動かすのは、私が選んだ物だけにして。', ['GitHub Actions'], [GHE]),
] });

/* ==== Bot ==== */
NX.add('bots', { title:'知らせる先ごとの、今の決まり', note:'2026年12月29日に、公式のページで確かめた物です。', layout:'rows', items:[
  T('LINE Notify からの引っこし', 'LINE Messaging API', '2025年3月に終わった LINE Notify の代わりは、<b>Messaging API</b> です。LINE公式アカウントを作り、友だちに追加した人へ送ります。無料のプランは月200通までで、追加では買えません。自分への通知だけなら、Discord や Slack の方が手間が少なくなります。', 'LINE Notify を使っていたこのコードを、LINE Messaging API のプッシュメッセージに書きかえて。1日の通知の回数×送る人数で、月200通におさまるかも計算して。こえるなら、まとめて1通にする案と、Discord にする案を出して。', ['LINE'], [['LINE Notify 提供終了のお知らせ', 'https://notify-bot.line.me/closing-announce'], ['LINE公式アカウントの料金', 'https://www.lycbiz.com/jp/service/line-official-account/plan/']]),
  T('Teams の古い Webhook は動かない', 'Office 365 connectors', 'Teams のチャンネルに送る昔の方法（Office 365 コネクタ）は、<b>2026年5月22日までに順に止められました</b>。今は、Workflows（Power Automate）の Webhook を使います。古い記事のコードは、URLを変えるだけでは見た目がくずれる事があります。', 'Teams への通知が来なくなりました。このコードのURLが Office 365 コネクタの物かを見分け、Workflows の Webhook に移す手順を書いて。メッセージは Adaptive Card の形に直し、見出し・本文・リンクの3つが出るかを確かめて。', ['Teams','△ 移行が必要'], [['Microsoft 365 Developer Blog', 'https://devblogs.microsoft.com/microsoft365dev/retirement-of-office-365-connectors-within-microsoft-teams/']]),
  T('Discord で、全員を呼び出さない', 'allowed_mentions', '人の書いた文やAIの答えをそのまま流すと、中の <code>@everyone</code> で<b>全員に通知が飛ぶ</b>事があります。送る時に <code>allowed_mentions</code> を空にすると、だれも呼び出しません。1回の本文は2,000文字までです。', 'Discord の Webhook に送る関数を1つにまとめて。allowed_mentions は { parse: [] } を必ず付け、2,000文字をこえたら段落の区切りで分けて。429が返ったら、Retry-After の秒数だけ待ってからもう一度送って。', ['Discord'], [['Discord：Webhook', 'https://docs.discord.com/developers/resources/webhook'], ['Discord：回数の制限', 'https://docs.discord.com/developers/topics/rate-limits']], { code:"await fetch(process.env.DISCORD_WEBHOOK_URL, {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({\n    content: text.slice(0, 2000),\n    allowed_mentions: { parse: [] }\n  })\n});", codeLabel:'Node.js' }),
  T('Slack への投稿は、1秒に1回まで', 'Slack rate limits', '1つのチャンネルへの投稿は、<b>1秒に1回</b>が目安です。100件の知らせを1件ずつ送ると、途中で断られます。まとめて1つの投稿にするか、1秒ずつあけます。読む人にとっても、100回鳴るより、1つの一覧の方が助かります。', 'この処理は、1件ごとに Slack へ投稿しています。同じ1分の中の知らせを1つにまとめ、「件数・最初の5件・残りの件数・一覧のリンク」にして。急ぎの物だけは、まとめずにすぐ送って。', ['Slack'], [['Slack：Rate limits', 'https://docs.slack.dev/apis/web-api/rate-limits/']]),
] });

/* ==== データ収集 ==== */
NX.into('scraping', 'データ収集・RPAの用語', [
  T('更新の一覧（RSS・Atom）を先に探す', 'RSS / Atom feed', 'お知らせやブログの新着だけなら、ページを読み取らなくても、<b>機械用の一覧（RSS・Atom）</b>が用意されている事があります。見た目が変わってもこわれません。Google スプレッドシートなら <code>IMPORTFEED</code> で読めます。', '【サイトのURL】の新着を知りたい。まず、ページの head に RSS か Atom の案内があるかを調べ、あればそれを使って。1時間に1回だけ見て、前に知らせた物は出さず、題名とリンクを Discord に送って。無い時は、読み取る前に利用規約を確かめて。', ['おすすめ'], [['Google スプレッドシートの関数（IMPORTFEED など）', 'https://support.google.com/docs/answer/3093342']]),
  T('ボタンは、名前と役割で探す', 'getByRole', 'ブラウザの自動操作は、<code>div:nth-child(3)</code> のような<b>場所で探すと、すぐこわれます</b>。「送信」というボタン、のように、人の目に見える名前と役割で探します。固定の秒数を待つのもやめ、出てくるのを待ちます。', 'この Playwright のコードを、こわれにくく直して。CSSの場所の指定を getByRole か getByLabel に変え、waitForTimeout を消して、必要な物が出るのを待つ形にして。変えられなかった所は、理由を書いて残して。', ['Playwright'], [['Playwright：Best Practices', 'https://playwright.dev/docs/best-practices']]),
  T('メールは、札を付けてから処理する', 'Label-based mail processing', '「未読」を目印にすると、人が先に開いただけで<b>処理からもれます</b>。受信の決まりで「処理待ち」の札を付け、終わったら「済み」に付けかえます。失敗した物は「要確認」へ。元のメールは消しません。', 'Gmail の「請求書/処理待ち」の札が付いたメールを、GASで1時間に1回処理して。添付のPDFをドライブに保存し、日付・差出人・件名をシートに書き、札を「請求書/済み」に変えて。失敗したら「要確認」にし、メールは消さないで。1回20件まで。', ['Gmail','GAS']),
]);

/* ==== AI × 自動化 ==== */
NX.into('ai', 'AI × 自動化の用語', [
  T('変わっていなければ、AIを呼ばない', 'Skip unchanged input', '毎日同じ文章をAIに読ませると、<b>答えは変わらないのに費用だけ</b>がかかります。前に読んだ中身の印（ハッシュ）を残し、同じなら前の答えを使います。指示文を変えた時は、全部をやり直せるように、指示の版の番号も一緒に残します。', 'AIで要約するこの処理に、中身の SHA-256 と、指示の版の番号を保存する仕組みを足して。両方が前と同じならAIを呼ばずに前の答えを使って。1回ごとに「呼んだ件数・使い回した件数・節約できたトークンの見積もり」を記録して。', ['費用']),
]);
})();
