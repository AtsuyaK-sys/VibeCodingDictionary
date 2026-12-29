/* ai-tools — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const D = '2026年12月29日';
const $ = (el, s) => el.querySelector(s), $$ = (el, s) => [...el.querySelectorAll(s)];
/* 見本の共通の見た目。枠は中身の高さに合わせて伸びる */
const CSS = `<style>
.stage:has(.nx-ai-tools){ height:auto; display:grid; }
.stage:has(.nx-ai-tools) > .stage-inner{ position:static; display:block; min-width:0; }
.nx-ai-tools{ display:grid; gap:14px; padding:16px; min-width:0; color:var(--stage-ink); font-size:14px; line-height:1.65; }
.nx-ai-tools fieldset{ margin:0; padding:0; border:0; min-width:0; }
.nx-ai-tools legend, .nx-ai-tools-lb{ padding:0; margin:0 0 6px; font-size:13px; font-weight:700; }
.nx-ai-tools-bt{ display:flex; flex-wrap:wrap; gap:6px; }
.nx-ai-tools-bt button{ min-height:44px; min-width:44px; padding:6px 13px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:700 13px/1.4 var(--font); cursor:pointer; }
.nx-ai-tools-bt button:hover{ border-color:var(--text); }
.nx-ai-tools-bt button[aria-pressed="true"]{ background:var(--text); border-color:var(--text); color:var(--surface); }
.nx-ai-tools-rs{ padding:12px 14px; border-radius:4px; background:var(--surface); color:var(--text); }
.nx-ai-tools-rs b.t{ display:block; font-size:17px; line-height:1.5; }
.nx-ai-tools-rs.ok b.t{ color:var(--ok); } .nx-ai-tools-rs.warn b.t{ color:var(--warn); } .nx-ai-tools-rs.bad b.t{ color:var(--bad); }
.nx-ai-tools-bar{ position:relative; height:28px; border-radius:4px; background:var(--surface); overflow:hidden; }
.nx-ai-tools-bar i{ position:absolute; inset:0 auto 0 0; background:var(--ok); }
.nx-ai-tools-bar i.warn{ background:var(--warn); } .nx-ai-tools-bar i.bad{ background:var(--bad); }
.nx-ai-tools-row{ display:grid; grid-template-columns:minmax(0, 1fr) auto; gap:2px 12px; align-items:baseline; }
.nx-ai-tools-row .nx-ai-tools-bar{ grid-column:1 / -1; height:14px; }
.nx-ai-tools-row b{ font-variant-numeric:tabular-nums; }
.nx-ai-tools label.r{ display:grid; grid-template-columns:minmax(0, 1fr) auto; gap:0 12px; font-size:13px; font-weight:700; }
.nx-ai-tools label.r input{ grid-column:1 / -1; width:100%; height:44px; margin:0; accent-color:var(--accent); }
.nx-ai-tools label.c{ display:flex; gap:10px; align-items:center; min-height:44px; padding:6px 12px; background:var(--surface); color:var(--text); cursor:pointer; }
.nx-ai-tools label.c + label.c{ border-top:1px solid var(--border); }
.nx-ai-tools label.c input{ flex:none; width:20px; height:20px; margin:0; accent-color:var(--accent); }
.nx-ai-tools-card{ display:grid; border-radius:4px; overflow:hidden; background:var(--surface); color:var(--text); }
.nx-ai-tools-card button{ display:grid; grid-template-columns:minmax(0, 1fr) auto; gap:0 12px; min-height:44px; padding:8px 14px; border:0; border-top:1px solid var(--border); background:none; color:var(--text); font:500 14px/1.6 var(--font); text-align:left; cursor:pointer; align-items:center; }
.nx-ai-tools-card button b{ text-align:right; }
.nx-ai-tools-card button[aria-pressed="true"]{ background:var(--accent-soft); box-shadow:inset 4px 0 0 var(--accent); }
.nx-ai-tools-q{ padding:12px 14px; border-radius:4px; background:var(--surface); color:var(--text); display:grid; gap:8px; }
.nx-ai-tools-q small{ font-size:13px; line-height:1.65; } .nx-ai-tools-q small.ok{ color:var(--ok); } .nx-ai-tools-q small.bad{ color:var(--bad); } .nx-ai-tools-q small:empty{ display:none; }
@media (max-width:420px){ .nx-ai-tools{ padding:12px; } .nx-ai-tools-bt button{ padding:6px 10px; } }
</style>`;
const box = (h) => CSS + `<div class="nx-ai-tools">${h}</div>`;
/* 1つだけ選ぶボタンの列。HTML を返し、bind で動かす */
const pick = (key, label, opts, on) => `<fieldset data-k="${key}"><legend>${label}</legend><div class="nx-ai-tools-bt">${opts.map((o, i) => `<button type="button" aria-pressed="${i === on}" data-i="${i}">${o}</button>`).join('')}</div></fieldset>`;
const bind = (el, key, fn) => { const bs = $$(el, `[data-k="${key}"] button`); bs.forEach((b) => b.onclick = () => { bs.forEach((x) => x.setAttribute('aria-pressed', x === b)); fn(+b.dataset.i); }); };
const result = (el, cls, t, p) => { const r = $(el, '.nx-ai-tools-rs'); r.className = 'nx-ai-tools-rs ' + cls; r.innerHTML = `<b class="t">${t}</b>${p}`; };
const RS = '<div class="nx-ai-tools-rs" role="status"></div>';
const yen = (n) => Math.round(n).toLocaleString('ja-JP') + '円';

/* ================= 選び方：料金の形 ================= */
NX.add('choose', { before:'変化に振り回されないコツ', title:'料金の形を見分ける', note:'AIツールの料金は「月ぎめ」「使った分だけ」「持ち点（クレジット）」の組み合わせです。形が分かると、思わぬ請求を防げます。', items:[
  { name:'料金の形をくらべる', en:'Subscription vs pay-as-you-go', tags:['体験'], wide:true, stage:'free', replay:false,
    demo:box(`<label class="r"><span>使う日（1か月）</span><output class="o1"></output><input class="d" type="range" min="1" max="30" value="8" aria-label="1か月に使う日数"></label><label class="r"><span>1日に頼む回数</span><output class="o2"></output><input class="n" type="range" min="1" max="60" value="10" aria-label="1日に頼む回数"></label><div class="ls" style="display:grid;gap:10px"></div>${RS}`),
    init:(el) => {
      const draw = () => { const d = +$(el, '.d').value, n = +$(el, '.n').value, k = d * n; $(el, '.o1').textContent = d + '日'; $(el, '.o2').textContent = n + '回';
        const P = [['月ぎめ（3,000円で、1日50回まで）', 3000, n > 50], ['使った分だけ（1回12円）', k * 12, false], ['持ち点つき（1,500円で150回。超えた分は1回15円）', 1500 + Math.max(0, k - 150) * 15, false]];
        const mx = Math.max(...P.map((p) => p[1])), able = P.filter((p) => !p[2]), best = able.reduce((a, b) => b[1] < a[1] ? b : a);
        $(el, '.ls').innerHTML = P.map((p) => `<div class="nx-ai-tools-row"><span>${p[0]}${p[2] ? '<br>上限をこえるので、途中で止まる' : ''}</span><b>${yen(p[1])}</b><div class="nx-ai-tools-bar"><i class="${p[2] ? 'bad' : p === best ? '' : 'warn'}" style="width:${Math.max(2, p[1] / mx * 100)}%"></i></div></div>`).join('');
        result(el, 'ok', `月${k.toLocaleString('ja-JP')}回なら「${best[0].split('（')[0]}」`, k < 150 ? 'たまに使う月は、使った分だけの形が安く済みます。月ぎめは、使わない月も同じ金額がかかります。' : k > 600 ? '毎日たくさん使うなら、月ぎめが安心です。ただし、上限に当たると待つことになります。' : '回数が月ごとに変わるなら、まず1か月分の回数を数えてから決めます。'); };
      $$(el, 'input').forEach((i) => i.oninput = draw); draw(); },
    desc:'同じ使い方でも、料金の形で安い物が変わります。日数と回数を動かして、入れかわる所を見てください。<b>金額は見本の数字</b>で、実在のサービスの料金ではありません。本当の金額は、公式の料金ページの数字に置きかえて考えます。',
    prompt:'AIツールの料金をくらべる表を作って。私の使い方は、月【8】日・1日【10】回です。公式の料金ページの数字だけを使い、月ぎめ・使った分だけ・持ち点の3つの形で、1か月の合計を計算して。計算の式と、見たページのURLも書いて。' },
  { name:'時間ごと・週ごとの上限', en:'Usage limits', tags:['料金'],
    desc:'月ぎめのプランにも、使える量の上限があります。「5時間ごと」と「1週間ごと」のように、<b>2つの上限が重なる</b>物もあります。長い会話・大きなファイル・賢いモデルほど、早く減ります。止まってもよい時間に、大きな作業を頼むのがコツです。',
    prompt:'今使っているAIツールの、使える量の上限を公式ページで調べて。いつ元に戻るか、何をすると早く減るか、上限に当たった時の選び方（待つ・追加で払う・軽いモデルに変える）を表にして。',
    source:[['Claude の使用量と長さの上限（ヘルプ）', 'https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work'], ['Claude の料金', 'https://claude.com/pricing']], checked:D },
  { name:'AIクレジット（持ち点）', en:'Credits', tags:['料金'],
    desc:'毎月の持ち点があり、使うたびに減る形です。GitHub Copilot は2026年6月から、すべてのプランをこの形に変えました。<b>軽いモデルへの短い質問は少なく、賢いモデルに長い作業を任せると多く減ります</b>。使い切った後に「止まる」のか「追加で払う」のかを、先に設定で決めておきます。',
    prompt:'GitHub Copilot の AI クレジットについて、公式ドキュメントを見て教えて。私のプランで毎月もらえる量、早く減る使い方、使い切った後の動き、追加の支払いを止める設定の場所を、手順つきでまとめて。',
    source:[['個人向けの使った量で払う形（GitHub Docs）', 'https://docs.github.com/en/copilot/concepts/billing-and-usage/individuals/billing']], checked:D },
  { name:'自分のAPIキーを持ちこむ', en:'Bring Your Own Key (BYOK)', tags:['料金'],
    desc:'ツール本体は無料で、AIの料金だけを自分のキーで払う形です。Cline や Aider のような道具で使います。モデルを自由に選べる反面、<b>使った分がそのまま請求されます</b>。キーを作ったら、同じ画面で支払いの上限も決めます。キーはファイルに書いて公開しないようにします。',
    prompt:'自分のAPIキーを使うコーディングAIを試したい。始める前に、キーの置き場所（Git に入れない方法）、支払いの上限の決め方、使った金額の見方、キーがもれた時の止め方を、順番に教えて。',
    source:[['Cline（GitHub）', 'https://github.com/cline/cline'], ['Aider', 'https://aider.chat/']], checked:D },
  { name:'モデルの中継サービス', en:'Model router / gateway', tags:['料金'],
    desc:'1つのキーで、いろいろな会社のモデルを呼べるサービスです。OpenRouter が例です。くらべて試すのに向いています。<b>AIの料金とは別に、持ち点を買う時の手数料</b>がかかることがあります。送った文が、中継する会社も通る点も確かめます。',
    prompt:'同じお題を3つのモデルに送って、答え・かかった時間・料金を表にするプログラムを Node.js で書いて。中継サービスのキーは環境変数から読み、画面やログには出さないで。',
    source:[['OpenRouter のよくある質問', 'https://openrouter.ai/docs/faq']], checked:D },
] });

/* ================= 選び方：データと乗りかえ ================= */
const MOVE = [['会話やデータを書き出した', '設定の「データの書き出し」を先に頼みます。届くまで時間がかかることがあります。'], ['よく使う指示文を、ファイルに写した', '設定の中に書いた指示や、よく使う依頼文は、書き出しに入らないことがあります。手で写します。'], ['約束事ファイル（AGENTS.md など）の名前を確かめた', '道具ごとに、読むファイルの名前がちがいます。中身は同じでも、名前を合わせます。'], ['つないでいた物（GitHub・ドライブ）の許可を外した', 'やめた道具に許可が残ると、あとで危なくなります。つないだ先の設定画面で外します。'], ['古いAPIキーを止めた', '使わないキーは、作った画面で無効にします。'], ['新しい道具で、同じお題を試した', 'いつもの作業を1つ頼み、直す量が増えないかを見ます。'], ['月ぎめの更新日を見て、解約した', 'アプリを消しても、契約は終わりません。料金の画面で解約します。']];
NX.add('choose', { before:'変化に振り回されないコツ', title:'データの扱いと、道具の乗りかえ', note:'入れた文が何に使われるかと、道具をやめる時の手順です。どちらも、始める前に知っておくと困りません。', items:[
  { name:'乗りかえの準備を確かめる', en:'Migration checklist', tags:['体験'], wide:true, stage:'free', replay:false,
    demo:box(`<div class="ls" style="border-radius:4px;overflow:hidden"></div><div class="nx-ai-tools-bar" role="img" aria-label="済んだ割合"><i></i></div>${RS}`),
    init:(el) => { $(el, '.ls').innerHTML = MOVE.map((m, i) => `<label class="c"><input type="checkbox" data-i="${i}"${i === 1 ? ' checked' : ''}><span>${m[0]}</span></label>`).join('');
      const draw = () => { const cs = $$(el, 'input'), n = cs.filter((c) => c.checked).length, next = cs.findIndex((c) => !c.checked), bar = $(el, '.nx-ai-tools-bar i'); bar.style.width = n / MOVE.length * 100 + '%'; bar.className = n < 4 ? 'warn' : '';
        next < 0 ? result(el, 'ok', 'やめても大丈夫です', '最後に、新しい道具で1週間使ってから、古い道具のデータを消します。') : result(el, n < 4 ? 'warn' : '', `まだの物：${MOVE[next][0]}`, MOVE[next][1]); };
      $$(el, 'input').forEach((c) => c.onchange = draw); draw(); },
    desc:'AIの道具は、終わったり名前が変わったりします。ここにある7つを済ませてからやめると、指示文や会話をなくしません。<b>解約は最後</b>にします。先に解約すると、書き出しの画面が開けなくなることがあるためです。',
    prompt:'使っているAIツールを【今の道具】から【新しい道具】に乗りかえたい。公式ページで、データの書き出し方・設定の移し方・解約の手順を調べて。やる順番のチェックリストにして、消えてしまう物があれば先に教えて。',
    source:[['ChatGPT のデータの書き出し（OpenAI）', 'https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data'], ['Claude のデータの書き出し（ヘルプ）', 'https://support.claude.com/en/articles/9450526-export-your-claude-data']], checked:D },
  { name:'学習に使われるかの設定を見る', en:'Model training settings', tags:['安全'],
    desc:'個人向けのプランでは、会話がAIの改善に使われる設定になっていることがあります。ChatGPT は設定の「データコントロール」、Claude はプライバシーの設定、Gemini は「Gemini の履歴」で変えられます。<b>設定を切っても、安全の確認のために見られる場合があります</b>。秘密の情報は入れないのが基本です。',
    prompt:'私が使っている【ChatGPT / Claude / Gemini】について、会話が学習に使われるかを決める設定の場所を、公式ヘルプを見て教えて。画面のどこを押すか、切った後も残る使われ方、保存される期間も書いて。',
    source:[['ChatGPT のデータの設定（OpenAI）', 'https://help.openai.com/en/articles/7730893-data-controls-in-chatgpt'], ['Claude の学習への利用（Anthropic）', 'https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training'], ['Gemini のプライバシー（Google）', 'https://support.google.com/gemini/answer/13594961?hl=ja']], checked:D },
  { name:'無料枠と有料で、データの扱いがちがう', en:'Free vs paid data use', tags:['安全'],
    desc:'同じサービスでも、無料で使うか、お金を払うかで決まりが変わる物があります。Gemini の API は、<b>無料枠に送った文が製品の改善に使われ</b>、人が読むこともあると書かれています。有料では、改善には使われません。お客さんの情報を扱う試作を、無料枠でしないようにします。',
    prompt:'このアプリが使っているAIのAPIについて、公式の規約と料金ページを見て、無料枠と有料でデータの扱いがどうちがうかを表にして。今のコードが個人情報を送っていないかも調べて、送っている所を教えて。',
    source:[['Gemini API の追加の規約（Google）', 'https://aistudio.google.com/docs/terms'], ['Gemini API の料金（Google）', 'https://aistudio.google.com/docs/pricing']], checked:D },
  { name:'一時チャット（履歴に残さない会話）', en:'Temporary / incognito chat', tags:['安全'],
    desc:'履歴に残さず、AIの改善にも使わせない会話の始め方です。ChatGPT では「一時チャット」、Claude では「Incognito chat」と呼びます。相談の内容を残したくない時に使います。<b>後から読み返せない</b>ので、必要な答えは自分のメモに写します。',
    prompt:'一時チャットで相談します。次の文から、名前・会社名・日付などの特定できる情報を「A社」「担当者」のような言葉に置きかえてから、内容への助言をください。置きかえた言葉の一覧も最初に見せて。',
    source:[['一時チャット（OpenAI）', 'https://help.openai.com/en/articles/8914046-temporary-chat-in-chatgpt'], ['Claude の学習への利用（Anthropic）', 'https://privacy.claude.com/en/articles/10023580-is-my-data-used-for-model-training']], checked:D },
  { name:'終わった道具・名前が変わった道具', en:'Retired and renamed tools', tags:['最新'],
    desc:'2026年だけでも、動画の Sora、ブラウザの ChatGPT Atlas、拡張機能の Roo Code が終わりました。Windsurf は Devin Desktop に、NotebookLM は Gemini Notebook に名前が変わっています。古い記事のとおりに動かない時は、<b>まず公式ページで今の名前を確かめます</b>。',
    prompt:'この記事に出てくるAIツールの名前を全部書き出して、1つずつ公式ページで確かめて。「今もある」「名前が変わった（今の名前）」「終わった（終わった日と代わり）」に分けた表にして、確かめたURLも付けて。',
    source:[['Sora の終了（OpenAI）', 'https://help.openai.com/en/articles/20001152-what-to-know-about-the-sora-discontinuation'], ['ChatGPT Atlas の終了（OpenAI）', 'https://help.openai.com/en/articles/20001371-chatgpt-atlas-retirement'], ['Roo Code（GitHub）', 'https://github.com/RooCodeInc/Roo-Code'], ['Devin Desktop のよくある質問', 'https://docs.devin.ai/desktop/devin-desktop-faq'], ['Gemini Notebook への変更（Google）', 'https://blog.google/innovation-and-ai/products/gemini-notebook/notebooklm-gemini-notebook/']], checked:D },
] });

/* ================= コーディングAI ================= */
NX.into('coding', 'エージェント型（ターミナル・自律作業）', [
  { name:'Google Antigravity', en:'Google', tags:['エージェント'], url:'https://antigravity.google/',
    desc:'Google の、エージェントに開発を任せるための道具です。パソコンのアプリと、ターミナルで使う <b>Antigravity CLI</b>（<code>agy</code>）があります。個人で Gemini CLI を使っていた人は、こちらへ移るよう案内されています。スキル・フック・サブエージェントの考え方は引きつがれています。',
    prompt:'Gemini CLI で使っていた設定（GEMINI.md・スキル・フック）を、Antigravity CLI に移したい。公式の移行の説明を読んで、そのまま使える物・名前が変わる物・なくなる物を表にして、移す順番を教えて。',
    source:[['Antigravity CLI への移行（Google Developers Blog）', 'https://developers.googleblog.com/en/an-important-update-transitioning-gemini-cli-to-antigravity-cli/']], checked:D },
  { name:'Zoo Code', en:'VS Code拡張（オープンソース）', tags:['オープンソース'], url:'https://github.com/Zoo-Code-Org/Zoo-Code',
    desc:'終わった Roo Code を、開発に関わっていた人たちが引きついだ VS Code の拡張機能です。好きなモデルのキーを入れて使います。Roo Code を使っていた人のために、移し方の案内があります。<b>似た名前の別の拡張</b>を入れないよう、公式のページから開きます。',
    prompt:'VS Code に入れた拡張機能の一覧を調べて。更新が1年以上止まっている物、公式に終わった物があれば教えて。代わりを使う時は、作者の名前と公式ページのURLを確かめる手順も書いて。',
    source:[['Zoo Code（GitHub）', 'https://github.com/Zoo-Code-Org/Zoo-Code']], checked:D },
]);

/* ================= 対話AI：モデルの札 ================= */
const CARD = [
  ['文脈の長さ', '200Kトークン', '1回の会話で、AIが見ていられる量です。K は千、M は百万。頼んだ文も、読ませたファイルも、返事も、全部ここに入ります。長いほどよいとは限らず、いっぱいに近づくと正確さが落ちます。'],
  ['一度に出せる長さ', '32Kトークン', '1回の返事で書ける長さの上限です。長い文書やコードを一気に作らせる時は、ここを見ます。足りない時は、章ごとに分けて頼みます。'],
  ['知識の締め切り', '2026年6月', 'この月より後の出来事は、覚えていません。新しい事は、検索をさせるか、資料を渡します。'],
  ['料金（入力 / 出力）', '100円 / 500円', '100万トークンあたりの金額です。入力は「渡した文」、出力は「書いた文」。考えている間の文も、出力に数える物が多くあります。'],
  ['入れられる物', '文字・画像', '写真や画面の絵を見せられるか、音声や動画も入るかを見ます。「画像を作れる」とは別の話です。'],
  ['考える強さ', '低・中・高', '答える前にどれだけ考えるかを選べる印です。高くすると、難しい問題に強くなり、時間と料金は増えます。'],
  ['状態', 'プレビュー', '正式版の前の、お試しの状態です。予告から終わりまでが短いことがあるので、公開するアプリには正式版を選びます。'],
];
const GIVE = [['会話を1往復', 1000], ['A4の書類を1枚', 1500], ['1時間の会議の文字起こし', 18000], ['コード1,000行', 12000], ['本を1冊', 120000], ['小さなアプリの全コード', 300000]], WIN = [['32K', 32000], ['200K', 200000], ['1M', 1000000]];
NX.add('llm', { before:'モデル選びの観点', title:'モデルの札（仕様表）を読む', note:'公式ページの「Models」の表に出てくる言葉です。7つの行が読めれば、新しいモデルが出ても自分で選べます。', items:[
  { name:'モデルの札を1行ずつ読む', en:'Reading a model spec table', tags:['体験','最重要'], wide:true, stage:'free', replay:false,
    demo:box(`<div class="nx-ai-tools-card"><div style="padding:12px 14px;font-weight:900;font-size:17px">あおば 3 ライト<span style="font-weight:500;font-size:13px">（架空のモデル）</span></div>${CARD.map((c, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}"><span>${c[0]}</span><b>${c[1]}</b></button>`).join('')}</div>${RS}`),
    init:(el) => { const bs = $$(el, '.nx-ai-tools-card button'), go = (i) => { bs.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); result(el, '', CARD[i][0], CARD[i][2]); }; bs.forEach((b, i) => b.onclick = () => go(i)); go(0); },
    desc:'行を押すと、意味と見る時のコツが出ます。モデルの名前は毎年変わりますが、<b>札にのる項目はほぼ同じ</b>です。最初に見るのは「文脈の長さ」「料金」「状態」の3つです。モデルと数字は、見本のために作った物です。',
    prompt:'【モデル名】の公式の仕様ページを開いて、文脈の長さ・一度に出せる長さ・知識の締め切り・料金・入れられる物・考える強さの設定・状態（正式版かプレビューか）を表にして。私の用途【用途】で気をつける行に印を付けて。',
    source:[['Claude のモデル一覧（Anthropic）', 'https://platform.claude.com/docs/en/about-claude/models/overview'], ['文脈の長さと正確さ（Anthropic）', 'https://platform.claude.com/docs/en/build-with-claude/context-windows']], checked:D },
  { name:'渡したい物は入るか', en:'Will it fit in the context window?', tags:['体験'], stage:'free', replay:false,
    demo:box(`${pick('w', 'モデルの文脈の長さ', WIN.map((w) => w[0]), 1)}<fieldset data-k="g"><legend>渡す物（押すと足す）</legend><div class="nx-ai-tools-bt">${GIVE.map((g, i) => `<button type="button" data-i="${i}">＋ ${g[0]}</button>`).join('')}</div></fieldset><div class="nx-ai-tools-bar"><i></i></div>${RS}<div class="nx-ai-tools-bt"><button type="button" class="cl">空にする</button></div>`),
    init:(el) => { let w = 1, sum = 18000;
      const draw = () => { const p = sum / WIN[w][1] * 100, b = $(el, '.nx-ai-tools-bar i'); b.style.width = Math.min(100, p) + '%'; b.className = p > 100 ? 'bad' : p > 60 ? 'warn' : '';
        result(el, p > 100 ? 'bad' : p > 60 ? 'warn' : 'ok', p > 100 ? '入りません' : `${p < 1 ? '1%未満' : Math.round(p) + '%'}を使います`, `合計 約${sum.toLocaleString('ja-JP')}トークン。` + (p > 100 ? '必要な所だけを抜き出すか、分けて渡します。' : p > 60 ? '入りますが、返事と、この後の会話の分も要ります。関係の無い物を減らします。' : 'まだ余裕があります。')); };
      bind(el, 'w', (i) => { w = i; draw(); }); $$(el, '[data-k="g"] button').forEach((b) => b.onclick = () => { sum += GIVE[+b.dataset.i][1]; draw(); }); $(el, '.cl').onclick = () => { sum = 0; draw(); }; draw(); },
    desc:'文脈の長さの数字を、身近な量でつかむ見本です。日本語は<b>1文字を約1トークン</b>として、大まかに数えています。本当の数は、モデルや文で変わります。入るかどうかだけでなく、<b>半分くらいで収める</b>のが、正確な答えを得るコツです。',
    prompt:'このフォルダのファイルを全部渡すと、何トークンくらいになるかを見積もって。大きい順に10個出し、この作業【作業】に要らない物を外した時の合計も出して。外した理由を1行ずつ書いて。',
    source:[['文脈の長さと正確さ（Anthropic）', 'https://platform.claude.com/docs/en/build-with-claude/context-windows']], checked:D },
  { name:'重みを公開したモデルと、オープンソースのちがい', en:'Open weights vs open source', tags:['ライセンス'],
    desc:'「オープンモデル」の多くは、<b>できあがったモデルの中身（重み）だけ</b>を配っています。学習に使ったデータや、作り方のプログラムまでは配りません。使ってよい範囲も、モデルごとの決まりで変わります。仕事で使う前に、ライセンスの名前と条件を読みます。',
    prompt:'【モデル名】のライセンスを公式の配布ページで確かめて。商用で使えるか、名前を出す義務があるか、使う人の数や売上の条件があるか、作り直して配ってよいかを、原文の場所つきで表にして。',
    source:[['Open Weights（Open Source Initiative）', 'https://opensource.org/ai/open-weights']], checked:D },
  { name:'「26B A4B」の読み方（MoE）', en:'Mixture of Experts', tags:['モデル名'],
    desc:'名前の <b>B は10億</b>で、モデルの大きさ（パラメータの数）です。「26B A4B」は、全体が260億で、1回に働くのは40億という意味です。働く分が少ないので速く動きます。ただし、<b>メモリには全体をのせる</b>ので、必要な容量は26Bの物に近くなります。',
    prompt:'このモデル名【例：26B A4B Q4】を、大きさ・1回に働く量・圧縮の形に分けて説明して。メモリ【16】GBのパソコンで動くか、配布ページの数字を使って判断して。',
    source:[['Gemma 4 のモデルと必要なメモリ（Google）', 'https://gemma.ai/models/gemma-4/']], checked:D },
  { name:'モデルの終わりの予定を見る', en:'Deprecation / retirement', tags:['重要'],
    desc:'AIのモデルは、数か月から数年で終わります。公式の「Deprecations」のページに、終わる日と代わりのモデルがのっています。<b>終わった後に呼ぶと、エラーになります</b>。アプリに入れた時は、モデルの名前を1か所にまとめて書き、すぐ変えられるようにします。',
    prompt:'このプロジェクトで使っているAIモデルの名前を全部探して。公式の終了予定のページと見くらべ、終わる日・代わりのモデル・変える時に直す所を表にして。モデル名は設定ファイル1か所にまとめて。',
    source:[['Claude のモデルの終了予定（Anthropic）', 'https://platform.claude.com/docs/en/about-claude/model-deprecations'], ['Gemini のモデルの終了予定（Google）', 'https://aistudio.google.com/docs/deprecations']], checked:D },
] });

/* ================= 対話AI：評価の表 ================= */
const BQ = [
  ['「正解率 92%」とだけ書いてある。何のテストかは書いていない。', 1, 'テストの名前と、いつ・だれが測ったかが無い数字は、くらべられません。'],
  ['自分がよく頼む作業を3つ用意し、2つのモデルに同じ文で頼んだ。', 0, '一番たしかな方法です。直しにかかった時間も書いておくと、差が見えます。'],
  ['モデルを売る会社が、自分の製品が1位の表だけを出している。', 1, '有利なテストだけを選べます。ほかの人が測った表とも見くらべます。'],
  ['人の投票の表で、1位と2位の点がほとんど同じ。', 1, 'わずかな差は、誤差の中かもしれません。料金や速さなど、別の点で選びます。'],
];
NX.add('llm', { before:'モデル選びの観点', title:'評価の表（ベンチマーク）を読む', note:'「1位」の意味は、表ごとにちがいます。何を、だれが、どう測ったかを見ます。', items:[
  { name:'この数字は信じてよい？', en:'Reading benchmark claims', tags:['体験'], wide:true, stage:'free', replay:false,
    demo:box(BQ.map((q, i) => `<div class="nx-ai-tools-q" data-q="${i}"><span>${q[0]}</span><div class="nx-ai-tools-bt"><button type="button" data-a="0">参考にしてよい</button><button type="button" data-a="1">もう少し調べる</button></div><small role="status"></small></div>`).join('')),
    init:(el) => $$(el, '.nx-ai-tools-q').forEach((q) => { const r = BQ[+q.dataset.q], bs = $$(q, 'button'), s = $(q, 'small'); bs.forEach((b) => b.onclick = () => { const ok = +b.dataset.a === r[1]; bs.forEach((x) => x.setAttribute('aria-pressed', x === b)); s.className = ok ? 'ok' : 'bad'; s.textContent = (ok ? 'そのとおり。' : 'もう一度考えてみます。') + r[2]; }); }),
    desc:'AIの性能をくらべる広告や記事で、よく見る4つの場面です。答えを選ぶと、理由が出ます。見る所は、<b>テストの名前・測った日・測った人・差の大きさ</b>の4つです。',
    prompt:'この記事にあるAIモデルの性能の数字を、テストの名前・測った人・測った日・公式の元ページの4つで調べ直して。元ページが見つからない数字には「確かめられない」と書いて、私の用途【用途】に関係のある行だけを残して。' },
  { name:'人の投票で決める順位表', en:'Arena leaderboard', tags:['評価'], url:'https://arena.ai/',
    desc:'名前をかくした2つのモデルの答えを見て、よい方に投票してもらう形の順位表です。Arena（前の名前は LMArena）が知られています。<b>読みやすさや好み</b>が点に出やすく、正しさだけの順位ではありません。入れた文は公開の評価に使われるので、秘密の内容は入れません。',
    prompt:'AIの順位表を見て、モデルを2つにしぼりたい。私の作業は【日本語の長い文書のまとめ】です。文章・コード・画像のどの順位表を見ればよいかと、順位だけでは分からない事（料金・速さ・日本語）を調べる方法を教えて。',
    source:[['Arena のしくみ', 'https://arena.ai/how-it-works']], checked:D },
  { name:'コードを直す力のテスト', en:'SWE-bench', tags:['評価'], url:'https://www.swebench.com/',
    desc:'本物のソフトウェアで起きた不具合を、AIがどれだけ直せるかを測る表です。数字は<b>「解けた問題の割合」</b>です。同じモデルでも、動かす道具（エージェント）で点が変わります。Verified・Lite などの種類があるので、同じ種類どうしでくらべます。',
    prompt:'SWE-bench の表で【モデル名】の点を調べて。どの種類（Verified など）か、どの道具と組んだ点か、測った日を書いて。その上で、私のプロジェクトの過去の不具合を3つ選んで、同じように試すお題を作って。',
    source:[['SWE-bench', 'https://www.swebench.com/']], checked:D },
  { name:'性能・速さ・料金を並べた比較サイト', en:'Artificial Analysis', tags:['評価'], url:'https://artificialanalysis.ai/',
    desc:'いろいろなモデルを同じ条件で測り、性能・速さ・料金を並べて見せるサイトです。Artificial Analysis が例です。<b>一番上の物だけでなく、「安くて十分な物」を探す</b>のに向いています。考える強さの設定で点も料金も変わるので、そろえて見ます。',
    prompt:'【用途】に使うモデルを、性能・1秒に書ける量・料金の3つでくらべて。比較サイトの数字と、公式の料金ページの数字を両方のせ、ちがう時は公式を優先して。候補は3つまで、選んだ理由を1行ずつ。',
    source:[['Artificial Analysis', 'https://artificialanalysis.ai/']], checked:D },
] });

/* ================= 対話AI：新しい形 ================= */
NX.add('llm', { before:'モデル選びの観点', title:'会話の外で働くAI', note:'ブラウザやほかのアプリの中で動く形です。できる事が増える分、許可の出し方が大事になります。', items:[
  { name:'ブラウザの中のAI', en:'AI in the browser', tags:['新しい形'],
    desc:'開いているページをまとめたり、代わりに押したり入力したりするAIです。Gemini in Chrome や、拡張機能の Claude in Chrome があります。OpenAI の専用ブラウザ ChatGPT Atlas は、2026年に終わりました。<b>ページに隠された指示にだまされる危険</b>があるので、銀行や買い物の画面では使いません。',
    prompt:'ブラウザのAIに任せたい作業を整理したい。私の作業は【毎週、3つのサイトから数字を写す】です。任せてよい所、押す前に私に確認する所、任せない所に分けて、AIに渡す指示文を作って。支払い・送信・削除は必ず確認にして。',
    source:[['Gemini in Chrome（Google）', 'https://gemini.google/overview/gemini-in-chrome/'], ['Claude in Chrome（ヘルプ）', 'https://support.claude.com/en/articles/12012173-get-started-with-claude-in-chrome'], ['ChatGPT Atlas の終了（OpenAI）', 'https://help.openai.com/en/articles/20001371-chatgpt-atlas-retirement']], checked:D },
  { name:'ほかのアプリとつながるAI', en:'Connectors / MCP support', tags:['連携'],
    desc:'カレンダー・ファイル置き場・仕事のアプリを、AIの会話からそのまま使う機能です。画面では「コネクタ」や「連携」と書かれます。裏側の共通の決まりが <b>MCP</b> です。道具を選ぶ時に「MCP に対応」とあれば、つなげる相手が広がります。読むだけか、書きかえもできるかを見て許可します。',
    prompt:'私が使うアプリ【カレンダー・表計算・チャット】を、AIの会話から使えるようにしたい。公式のコネクタがあるか、無ければ MCP でつなげるかを調べて。それぞれ「読むだけ」と「書きかえ」のどちらの許可が要るかも書いて。',
    source:[['MCP とは', 'https://modelcontextprotocol.io/docs/getting-started/intro'], ['Claude のコネクタ（ヘルプ）', 'https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities']], checked:D },
] });

/* ================= 動画 ================= */
NX.into('video', 'サービス・モデル', [
  { name:'Gemini Omni', en:'Google', tags:['音声付き','会話で修正'], url:'https://gemini.google/overview/video-generation/',
    desc:'Gemini アプリの中で、Veo の代わりに入った動画のモデルです。文章・画像・動画を混ぜて渡し、<b>会話をしながら動画を作り、直せます</b>。Gemini アプリで使うには、有料のプランが要ります。古い記事の「Veo で作る」は、これに読みかえます。',
    prompt:'【雨の日の小さなパン屋】の動画を、10秒で1カット作って。カメラはゆっくり前へ進む動き1つだけ。音は雨と、ドアの鈴。人物の顔は大きく映さない。できたら、直せる所（光・速さ・音）を3つ提案して。',
    source:[['Gemini の動画生成（Google）', 'https://gemini.google/overview/video-generation/']], checked:D },
]);

/* ================= ローカルAI ================= */
const SZ = [4, 8, 12, 31, 70], QT = [['16ビット（元の形）', 16], ['8ビット', 8], ['4ビット', 4]], MEM = [8, 16, 24, 32, 64];
NX.add('local', { before:'動かすための目安', title:'自分のパソコンで動くかを計算する', note:'モデルの大きさ × 圧縮の形で、必要なメモリが決まります。計算できると、ダウンロードする前に分かります。', items:[
  { name:'必要なメモリの計算', en:'VRAM calculator', tags:['体験','最重要'], wide:true, stage:'free', replay:false,
    demo:box(`${pick('s', 'モデルの大きさ（B＝10億）', SZ.map((s) => s + 'B'), 2)}${pick('q', '圧縮の形（量子化）', QT.map((q) => q[0]), 2)}${pick('m', 'GPUのメモリ（Macは全体のメモリ）', MEM.map((m) => m + 'GB'), 1)}<div class="nx-ai-tools-bar" role="img" aria-label="メモリのうち、モデルが使う割合"><i></i></div>${RS}`),
    init:(el) => { let s = 2, q = 2, m = 1;
      const draw = () => { const g = SZ[s] * 1e9 * QT[q][1] / 8 * 1.2 / 2 ** 30, p = g / MEM[m] * 100, b = $(el, '.nx-ai-tools-bar i'); b.style.width = Math.min(100, p) + '%'; b.className = p > 100 ? 'bad' : p > 75 ? 'warn' : '';
        result(el, p > 100 ? 'bad' : p > 75 ? 'warn' : 'ok', `約 ${g.toFixed(1)}GB ${p > 100 ? '：入りきりません' : p > 75 ? '：ぎりぎりです' : '：動きます'}`, p > 100 ? (q < 2 ? '圧縮を強くするか、小さいモデルにします。' : '小さいモデルにします。入りきらない分をふつうのメモリに回すと、とても遅くなります。') : p > 75 ? '長い会話をすると、足りなくなることがあります。1つ小さいモデルも試します。' : '残りのメモリは、会話の長さとほかのアプリに使えます。'); };
      bind(el, 's', (i) => { s = i; draw(); }); bind(el, 'q', (i) => { q = i; draw(); }); bind(el, 'm', (i) => { m = i; draw(); }); draw(); },
    desc:'計算は「大きさ × ビット数 ÷ 8 × 1.2」です。1.2 は、動かすための余分です。この式は、Google が Gemma 4 で出している表とほぼ同じ答えになります。<b>会話が長くなると、この数字にさらに足されます</b>。4ビットなら、元の形の約4分の1で済みます。',
    prompt:'私のパソコンのGPUとメモリの容量を調べるコマンドを教えて。結果を貼るので、4ビットの形で動く大きさのモデルを3つ、必要なメモリの計算つきで選んで。会話の長さの分として、2割の余裕を残して。',
    source:[['Gemma 4 のモデルと必要なメモリ（Google）', 'https://gemma.ai/models/gemma-4/']], checked:D },
  { name:'「Q4_K_M」の読み方', en:'Quantization names', tags:['モデル名'],
    desc:'ファイルの名前にある圧縮の印です。<b>Q の後の数字が小さいほど、軽くて粗い</b>。4 なら、約4ビットです。後ろの S・M・L は、同じ数字の中での小・中・大です。80億の大きさのモデルなら、元の32GBが Q4_K_M で約5GBになります。迷ったら Q4_K_M から始めます。',
    prompt:'このモデルの配布ページにある圧縮の形（Q4_K_M・Q5_K_M・Q8_0 など）を、ファイルの大きさつきで並べて。私のメモリは【16】GBです。入る物の中で一番質がよい物を選び、理由を2行で書いて。',
    source:[['llama.cpp の量子化の説明（GitHub）', 'https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md']], checked:D },
  { name:'GGUF（ローカルAI用のファイルの形）', en:'GGUF', tags:['ファイル'],
    desc:'手元で動かすモデルを、1つのファイルにまとめた形です。llama.cpp や、それを使う道具で開けます。<b>中身と説明が1つに入っている</b>ので、ダウンロードして選ぶだけで動きます。Hugging Face で探す時は、GGUF の絞りこみを使います。',
    prompt:'Hugging Face で、日本語が得意な GGUF のモデルを探す手順を教えて。作った人・元のモデル・ライセンス・ダウンロードの数の見方と、あやしいファイルを避けるための確かめ方も書いて。',
    source:[['GGUF（Hugging Face）', 'https://huggingface.co/docs/hub/gguf']], checked:D },
  { name:'文脈を長くすると、メモリが増える', en:'Context length and memory', tags:['設定'],
    desc:'ローカルAIでは、文脈の長さを自分で決めます。長くするほど、必要なメモリが増えます。Ollama は、メモリの量に合わせて初めの長さを決めます。検索やコードの作業には、<b>64,000トークン以上</b>がすすめられています。「前の話を忘れる」時は、ここが短すぎないかを見ます。',
    prompt:'Ollama で動かしているモデルが、長いファイルの前半を忘れます。今の文脈の長さを調べるコマンドと、長くする設定を教えて。私のメモリは【24】GBです。長くした後、GPUだけで動いているかを確かめる方法も書いて。',
    code:'ollama ps   # 動いているモデルと、GPU・CPUの割合を見る', codeLabel:'ターミナル',
    source:[['Ollama の文脈の長さ', 'https://docs.ollama.com/context-length'], ['Ollama のよくある質問', 'https://docs.ollama.com/faq']], checked:D },
  { name:'手元のつもりで、クラウドを使っていないか', en:'Local vs cloud models', tags:['安全'],
    desc:'ローカルAIの道具でも、クラウドで動くモデルを選べる物があります。Ollama もその1つです。手元で動かす時は、入れた文が外に出ません。<b>クラウドのモデルを選ぶと、文は会社のサーバーへ送られます</b>。Ollama には、クラウドの機能を止める設定があります。社外に出せない資料の時は、先に止めます。',
    prompt:'Ollama を、クラウドの機能を使わない設定にしたい。公式の説明を見て、設定の手順と、本当に手元だけで動いているかを確かめる方法（ネットを切って試すなど）を教えて。',
    source:[['Ollama のよくある質問', 'https://docs.ollama.com/faq']], checked:D },
  { name:'文字起こしのモデルを選ぶ', en:'Whisper model sizes', tags:['文字起こし'],
    desc:'Whisper には、tiny から large まで大きさの種類があります。小さいほど速く、大きいほど正確です。<b>turbo</b> は、大きい物に近い正確さで速く動きます。必要なメモリの目安は、tiny が約1GB、turbo が約6GB、large が約10GBです。turbo は英語への翻訳には向きません。',
    prompt:'会議の録音【60分・日本語】を、Whisper で文字にしたい。メモリ【8】GBのパソコンで動く大きさを選び、入れ方とコマンドを教えて。終わったら、人の名前や数字のまちがいを見つけるための確認の手順も書いて。',
    code:'whisper kaigi.mp3 --language Japanese --model turbo', codeLabel:'ターミナル',
    source:[['Whisper（GitHub）', 'https://github.com/openai/whisper']], checked:D },
] });
})();
