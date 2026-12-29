/* ai-workflow — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, esc, seg, stepper } = KIT;
const DAY = '2026年12月29日';
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
const num = (el, s) => Math.max(0, parseFloat($(el, s).value) || 0);
const hrs = (n) => `${Math.round(n * 10) / 10}時間`;

/* 見本で使う見た目。色は assets/dict.css の変数だけ */
const STY = `<style>
.nx-ai-workflow-k{ font-size:14px; } .nx-ai-workflow-k [hidden]{ display:none; }
.nx-ai-workflow-k .kt-btn, .nx-ai-workflow-k .kt-seg button{ min-height:44px; font-size:14px; white-space:normal; }
.nx-ai-workflow-cks{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap:6px; }
.nx-ai-workflow-ck{ display:flex; gap:10px; align-items:center; min-height:44px; padding:8px 12px; border-radius:4px; background:var(--surface); color:var(--text); font-size:14px; line-height:1.5; cursor:pointer; }
.nx-ai-workflow-ck input{ width:20px; height:20px; flex:none; margin:0; }
.nx-ai-workflow-f{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 180px), 1fr)); gap:10px 14px; }
.nx-ai-workflow-f label{ display:grid; gap:4px; font-size:13px; font-weight:700; line-height:1.5; align-content:end; }
.nx-ai-workflow-k input:not([type=checkbox]), .nx-ai-workflow-k select, .nx-ai-workflow-k textarea{ width:100%; min-width:0; min-height:44px; border:1px solid var(--border-strong); background:var(--surface); color:var(--text); border-radius:4px; padding:7px 10px; font:500 14px/1.6 var(--font); }
.nx-ai-workflow-out{ background:var(--surface); color:var(--text); border-radius:4px; padding:12px 14px; font-size:14px; line-height:1.8; white-space:pre-wrap; overflow-wrap:anywhere; }
.nx-ai-workflow-ul{ margin:6px 0 0; padding-left:1.4em; line-height:1.75; }
.nx-ai-workflow-bar{ display:flex; height:24px; border-radius:4px; overflow:hidden; background:var(--surface); } .nx-ai-workflow-bar i{ display:block; height:100%; }
.nx-ai-workflow-btns{ display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap:6px; }
.nx-ai-workflow-btns button{ min-height:44px; padding:8px 12px; border:1px solid var(--border-strong); border-radius:4px; background:var(--surface); color:var(--text); font:500 14px/1.5 var(--font); text-align:left; overflow-wrap:anywhere; cursor:pointer; }
.nx-ai-workflow-btns button:hover{ border-color:var(--accent); } .nx-ai-workflow-btns button small{ display:block; font-size:12px; color:var(--muted); }
.nx-ai-workflow-btns button.on{ background:var(--accent); border-color:var(--accent); color:var(--accent-ink); } .nx-ai-workflow-btns button.on small{ color:var(--accent-ink); }
</style>`;
const boxes = (list, on = []) => list.map((q, i) => `<label class="nx-ai-workflow-ck"><input type="checkbox"${on.includes(i) ? ' checked' : ''}><span>${q[0]}</span></label>`).join('');

/* ================= 作るものを決める ================= */
NX.add('plan', { before:'企画を固めるための考え方', title:'作る前に、たしかめる', layout:'cards lg', note:'作り始めてから気づくと、直す量が増えます。先に、外れると困る所をさがします。', items:[
  { name:'外れると痛い思いこみを、先に見つける', en:'Riskiest assumption first', tags:['体験','並べかえ'], wide:true,
    demo:STY + '<div class="kt nx-ai-workflow-k"><div class="kt-lbl">花屋の予約ページを作る前の、4つの思いこみ</div><div class="fs"></div><div class="kt-verdict res" aria-live="polite"></div></div>' + '<style>.nx-ai-workflow-as{ display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:6px 12px; padding:10px 0; border-top:1px solid var(--border-strong); } .nx-ai-workflow-as b{ grid-column:1 / -1; font-size:14px; line-height:1.6; } .nx-ai-workflow-as label{ display:grid; gap:2px; font-size:13px; }</style>',
    init:(el) => {
      const A = [['お客さんは、電話よりWebで予約したい', 3, 1, '来た人5人に「前回どう予約したか」を聞く'], ['店の人が、毎日スマホで予約を見る', 3, 2, '1週間だけ、紙の予約を写真で送ってもらう'], ['写真が多いほど、予約が増える', 1, 1, '公開したあとで、写真の数を変えてくらべる'], ['予約は1日に20件より少ない', 2, 3, '先月の予約の帳面を数える']];
      $(el, '.fs').innerHTML = A.map((a, i) => `<div class="nx-ai-workflow-as"><b>${a[0]}</b><label>外れた時の痛さ<select data-i="${i}" data-k="1">${['小さい', '中くらい', '大きい'].map((t, j) => `<option value="${j + 1}"${a[1] === j + 1 ? ' selected' : ''}>${t}</option>`).join('')}</select></label><label>いまの自信<select data-i="${i}" data-k="2">${['低い', '中くらい', '高い'].map((t, j) => `<option value="${j + 1}"${a[2] === j + 1 ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>`).join('');
      const ss = $$(el, 'select'), draw = () => { const r = A.map((a, i) => ({ t:a[0], how:a[3], n:+ss[i * 2].value * (4 - +ss[i * 2 + 1].value) })).sort((x, y) => y.n - x.n);
        verdict($(el, '.res'), r[0].n >= 6 ? 'warn' : 'ok', `<b>${r[0].n >= 6 ? '作る前にたしかめる：' : '大きな心配は少なめ。上から見る：'}</b><ol class="nx-ai-workflow-ul">${r.map((x) => `<li><b>${x.n}点</b>　${x.t}${x.n >= 6 ? `<br>たしかめ方：${x.how}` : ''}</li>`).join('')}</ol>`); };
      ss.forEach((s) => { s.onchange = draw; }); draw();
    },
    desc:'企画には、まだ確かめていない「思いこみ」がまざっています。<b>外れた時の痛さ × 自信の無さ</b>で点を付け、点の高い物から作る前に確かめます。6点以上が残っているうちは、画面を作りこまない方が安全です。点数と境目は、この見本の決め方です。',
    prompt:'この企画の中で、まだ確かめていない前提を10個書き出して。それぞれ「外れた時の痛さ（1〜3）」と「いまの自信（1〜3）」を付け、痛くて自信が無い順に並べて。上の3つは、1日以内でできる確かめ方も書いて。\n企画：【ここに貼る】' },
  { name:'作る？ 借りる？ 表ですます？', en:'Build, borrow or spreadsheet', tags:['体験','判定'], wide:true,
    demo:STY + '<div class="kt nx-ai-workflow-k"><div class="kt-lbl">当てはまる物にチェックを入れる</div><div class="nx-ai-workflow-cks ck"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => {
      const Q = [['使うのは、自分か2〜3人だけ', 0, 0, 2], ['文字と数字の一覧があれば足りる', 0, 0, 2], ['同じ目的のサービスが、もうある', 0, 2, 0], ['お金・本人の確認・健康の記録を扱う', 0, 3, 0], ['手順や見せ方が、ほかには無い形', 3, 0, 0], ['毎月の利用料は払えない', 1, 0, 1], ['公開したあとも、直す時間を取れる', 1, 0, 0]];
      $(el, '.ck').innerHTML = boxes(Q, [0, 1]); const cs = $$(el, 'input');
      const N = ['自分で作る', '今あるサービスを借りる', '表計算ですます'], W = ['ほかに無い手順なら、作る意味があります。', '守る責任が重い所は、専門のサービスにまかせます。', '1枚の表で1か月使ってみます。足りない所が、本当に要る機能です。'];
      const draw = () => { const p = [1, 2, 3].map((k) => Q.reduce((s, q, i) => s + (cs[i].checked ? q[k] : 0), 0)), m = Math.max(...p), i = p.indexOf(m);
        if (!m) return verdict($(el, '.res'), '', 'チェックを入れると、向いている進め方が出ます。');
        const tie = p.filter((x) => x === m).length > 1; let x = tie ? '<br>同じ点の進め方があります。手間の小さい方（表 → 借りる → 作る）から試します。' : ''; const at = tie ? [2, 1, 0].find((k) => p[k] === m) : i;
        if (at === 0 && !cs[6].checked) x += '<br><b>注意：</b>直す時間が取れないなら、作った後に止まります。続けて直す人を先に決めます。';
        if (cs[3].checked && at !== 1) x += '<br><b>注意：</b>お金・本人の確認・健康の記録の部分だけは、専門のサービスを使います。';
        verdict($(el, '.res'), 'ok', `<b>${N[at]}</b>（作る ${p[0]}・借りる ${p[1]}・表 ${p[2]}）<br>${W[at]}${x}`); };
      cs.forEach((c) => { c.onchange = draw; }); draw();
    },
    desc:'AIで作るのが速くなっても、<b>作った後に直し続ける手間</b>は残ります。まず表計算で足りないか、次に今あるサービスを借りられないかを見ます。どちらも合わない所だけを作ると、少ない量で役に立ちます。点数は、この見本の目安です。',
    prompt:'【やりたい事】を、「表計算ですます」「今あるサービスを使う」「自分で作る」の3つでくらべて。始めるまでの時間・毎月のお金・直し続ける手間・やめる時の移しやすさの表にして。分からない料金は「公式で確認」と書いて、最後に1つすすめて。' },
] });
NX.add('plan', { before:'企画を固めるための考え方', title:'始める前に決めておくこと', layout:'rows', items:[
  { name:'お知らせの文から、逆に作る', en:'Working backwards (PR/FAQ)', tags:['おすすめ'],
    desc:'作る前に、<b>完成した日のお知らせ文</b>と、よく聞かれる質問の答えを書きます。Amazon の技術の責任者が、2006年に自社の進め方として紹介しました。1枚の短い文で「だれが何をうれしいのか」を言えないなら、まだ作る物が決まっていません。',
    prompt:'【作りたい物】が完成した日のお知らせ文を、300字以内で書いて。使う人の困りごと・できるようになる事・使い始め方を入れて。続けて、利用者からの質問5つと答えも書いて。決まっていない事は、想像で埋めずに【未定】と書いて。',
    source:[['Working Backwards（All Things Distributed）', 'https://www.allthingsdistributed.com/2006/11/working_backwards.html']], checked:DAY },
  { name:'やめる条件を、先に決める', en:'Kill criteria',
    desc:'始めてからだと、かけた時間がもったいなくて、やめにくくなります。<b>「いつまでに・何が・どれだけ」届かなければやめるか</b>を、始める前に1行で書きます。やめる時に残す物（データ・学んだ事）も決めておきます。',
    prompt:'この企画をやめる条件を決めたい。「【4週間】たって、【週に3回以上使う人】が【5人】より少なければ止める」の形で、案を3つ出して。それぞれ、数え方と、止める時に残す物も書いて。' },
  { name:'「使いますか」ではなく「前はどうした」と聞く', en:'Ask about past behavior',
    desc:'「あったら使う？」と聞くと、多くの人は気をつかって「使う」と答えます。<b>最後に困ったのはいつか・その時どうしたか・いくらかけたか</b>を聞くと、本当の困りごとが分かります。作りたい物の説明は、聞き終わるまでしません。',
    prompt:'【花屋の予約】で困っている人に、10分だけ話を聞く。前回の行動を聞く質問を6つ作って。「〜したいですか」「〜があれば使いますか」の形は使わないで。答えを書きこむメモの形も付けて。' },
] });

/* ================= 要件を書く ================= */
const VAGUE = [[/早く|速く|すぐに|すぐ|サクサク/, '何秒以内なら合格？'], [/いい感じ|おしゃれ|きれい|かっこよく/, '見本にする画面は？ 色と余白は？'], [/使いやす[いく]|分かりやす[いく]|わかりやす[いく]|簡単に|かんたんに/, 'だれが、何回の操作で終われば合格？'], [/適切に|ちゃんと|きちんと|うまく/, 'どうなれば正しい？ 例を1つ書く'], [/など|とか|いろいろ|さまざま/, 'ほかに何がある？ 全部書き出す'], [/たくさん|大量|多くの|多く/, '何件まで？'], [/できるだけ|なるべく|できれば/, '必ず要る？ 無くても公開する？'], [/たまに|ときどき|定期的に|随時/, 'いつ、何回？'], [/最近の|最近|新しい/, '何日以内の物？'], [/必要に応じて|場合によって/, 'どんな時に？ だれが決める？'], [/大きめ|小さめ|少し/, '何px？ 何倍？']];
NX.add('req', { before:'要件定義の用語', title:'要件の文を、ずれない形にする', layout:'cards lg', items:[
  { name:'あいまいな言葉を見つける', en:'Vague word finder', tags:['体験','最重要'], wide:true,
    demo:STY + '<style>.nx-ai-workflow-out mark{ background:color-mix(in srgb, var(--warn) 24%, var(--surface)); color:var(--text); padding:0 2px; border-bottom:2px solid var(--warn); }</style><div class="kt nx-ai-workflow-k"><label class="kt-lbl" for="nx-ai-workflow-vg">要件の文（書きかえられる）</label><textarea id="nx-ai-workflow-vg" rows="3" class="tx">予約の一覧を早く表示する。名前などで使いやすく検索でき、たくさん登録しても適切に動く。</textarea><div class="nx-ai-workflow-out out"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => {
      const all = new RegExp(VAGUE.map((v) => v[0].source).join('|'), 'g'), tx = $(el, '.tx');
      const draw = () => { const t = tx.value, hit = []; let h = '', i = 0; for (const m of t.matchAll(all)){ h += esc(t.slice(i, m.index)) + `<mark>${esc(m[0])}</mark>`; i = m.index + m[0].length; if (!hit.some((x) => x[0] === m[0])) hit.push([m[0], VAGUE.find((v) => v[0].test(m[0]))[1]]); }
        $(el, '.out').innerHTML = h + esc(t.slice(i)) || '（まだ何も書いていません）';
        const n = /[0-9０-９]/.test(t);
        if (!t.trim()) verdict($(el, '.res'), '', '要件の文を書くと、あいまいな言葉に印が付きます。');
        else if (hit.length) verdict($(el, '.res'), 'warn', `<b>あいまいな言葉が ${hit.length} 個</b>　次の答えを書き足します。<ul class="nx-ai-workflow-ul">${hit.map((x) => `<li>「${esc(x[0])}」→ ${x[1]}</li>`).join('')}</ul>`);
        else verdict($(el, '.res'), n ? 'ok' : 'warn', n ? '<b>あいまいな言葉は見つかりません。</b>数も入っています。' : '<b>あいまいな言葉は見つかりません。</b>ただし、数が1つもありません。時間・件数・大きさのどれかを足せないか見ます。'); };
      tx.oninput = draw; draw();
    },
    desc:'「早く」「使いやすく」「など」は、読む人によって意味が変わります。AIは聞き返さずに、想像で決めてしまうことがあります。印が付いた言葉を、<b>数・例・一覧</b>に書きかえます。この見本は、決まった言葉をさがすだけなので、最後は自分で読みます。',
    prompt:'次の要件の文から、人によって受け取り方が変わる言葉を全部見つけて。「言葉・考えられる意味を2つ・私への質問」の表にして。勝手に意味を決めて書き直さないで。\n【要件の文】' },
  { name:'5つの型で要件を書く（EARS）', en:'EARS patterns', tags:['体験','型'], wide:true,
    demo:STY + '<div class="kt nx-ai-workflow-k"><span class="sw"></span><div class="nx-ai-workflow-f"><label class="cl"><span class="ct"></span><input class="c"></label><label>システムがすること<input class="d"></label></div><div class="nx-ai-workflow-out out" aria-live="polite"></div><div class="kt-verdict nt"></div><div class="kt-row"><button type="button" class="kt-btn pri cpy">文をコピー</button></div></div>',
    init:(el) => {
      const P = [['いつも', '', '', '予約の日時を、日本の時刻で表示する', (c, d) => `予約ページは、${d}。`, 'The <システム> shall <すること>', 'いつでも守る事に使います。条件を付けません。'],
        ['〜の間', 'どんな状態の間？', '店が休みの日の', '「予約」ボタンを押せないようにする', (c, d) => `${c}間、予約ページは、${d}。`, 'While <状態>, the <システム> shall <すること>', '状態が続く間、ずっと守る事に使います。'],
        ['〜した時', '何が起きた時？', '「予約する」が押された', '3秒以内に受付番号を表示する', (c, d) => `${c}時、予約ページは、${d}。`, 'When <きっかけ>, the <システム> shall <すること>', 'きっかけがあって動く事に使います。いちばんよく使います。'],
        ['〜がある場合', 'どの機能がある場合？', '通知メールの機能', '予約の前の日に確認のメールを送る', (c, d) => `${c}がある場合、予約ページは、${d}。`, 'Where <機能がある>, the <システム> shall <すること>', 'あとで付け外しする機能に使います。'],
        ['もし〜なら', '起きてほしくない事は？', '同じ時間がほかの人に取られていた', '空いている時間を3つ表示する', (c, d) => `もし${c}なら、予約ページは、${d}。`, 'If <困った事>, then the <システム> shall <すること>', '失敗した時の動きに使います。書き忘れが多い型です。']];
      let k = 2, text = ''; const c = $(el, '.c'), d = $(el, '.d');
      const draw = () => { const p = P[k]; text = p[4](c.value.trim() || '（条件）', d.value.trim().replace(/[。]$/, '') || '（すること）'); $(el, '.out').textContent = text; verdict($(el, '.nt'), '', `${p[6]}<br>元の英語の型：${esc(p[5])}`); };
      const s = seg(P.map((p) => p[0]), (i) => { k = i; $(el, '.cl').hidden = !P[i][1]; $(el, '.ct').textContent = P[i][1]; c.value = P[i][2]; d.value = P[i][3]; draw(); }, 2);
      $(el, '.sw').replaceWith(s.el); c.oninput = d.oninput = draw; $(el, '.cpy').onclick = () => VD.copyText(text);
    },
    desc:'要件の文を、<b>いつも・〜の間・〜した時・〜がある場合・もし〜なら</b>の5つの型で書く方法です。EARS は、ジェットエンジンの制御の決まりを調べる中で生まれ、2009年に発表されました。型にはめると、きっかけと動きのどちらかの書き忘れに気づきます。',
    prompt:'次の機能の要件を、EARS の5つの型（いつも・〜の間・〜した時・〜がある場合・もし〜なら）で書き直して。1文に動きは1つだけ。「もし〜なら」（失敗した時）を3つ以上入れて。元の文に無い事は【要確認】と付けて。\n【機能の説明】',
    source:[['EARS（Alistair Mavin）', 'https://alistairmavin.com/ears/']], checked:DAY },
] });
NX.add('req', { before:'要件定義の用語', title:'書き方の工夫', layout:'rows', items:[
  { name:'必ず・するべき・してもよい', en:'MUST / SHOULD / MAY',
    desc:'要件の強さを、3つの言葉でそろえます。<b>必ず（MUST）</b>は守らないと失敗。<b>するべき（SHOULD）</b>は、理由があり影響を分かっていれば外してよい。<b>してもよい（MAY）</b>は無くてもかまわない。インターネットの技術の文書で使う言葉の決まり（RFC 2119）が元です。',
    prompt:'この要件の一覧の文末を「必ず〜する」「〜するべき」「〜してもよい」の3つにそろえて。「必ず」は、無いと使えない物だけにして。迷った物は、私に質問する一覧に分けて。\n【要件の一覧】',
    source:[['RFC 2119（RFC Editor）', 'https://www.rfc-editor.org/rfc/rfc2119.html']], checked:DAY },
  { name:'【要確認】の印を残す', en:'Mark open questions', tags:['最重要'],
    desc:'決まっていない所を、AIが「たぶんこうだろう」と埋めると、あとで見つけにくくなります。<b>【要確認：何が分からないか】</b>と書かせ、印が全部消えるまで作り始めません。GitHub の仕様駆動開発の道具でも、同じ印を使う決まりになっています。',
    prompt:'この仕様で決まっていない所を、想像で埋めずに【要確認：〇〇が書かれていない】と印を付けて。最後に印だけを一覧にして、答えを選びやすいように案を2つずつ付けて。印が残っている間は、コードを書かないで。',
    source:[['Specification-Driven Development（GitHub Spec Kit）', 'https://github.com/github/spec-kit/blob/main/spec-driven.md']], checked:DAY },
  { name:'「やらない」を3つに分ける', en:'Three kinds of out-of-scope',
    desc:'範囲外を1つの一覧にすると、あとで足したい物と、足してはいけない物がまざります。<b>①今回はやらない（次に見直す）②ほかの道具にまかせる ③この先もやらない</b>に分け、理由を1行付けます。AIには③を特にはっきり伝えます。',
    prompt:'この企画の範囲外を3つに分けて。①今回はやらない（見直す時期も書く）②ほかの道具にまかせる（道具の種類も書く）③この先もやらない（理由も書く）。私が書いていない物は、案として分けて出して。\n【企画】' },
  { name:'要件に番号を付ける', en:'Requirement IDs',
    desc:'「予約-01」のように番号を付けると、<b>「予約-03 だけ直して」</b>と短く頼めます。テストの名前やコミットの文にも同じ番号を入れると、どの要件がまだ終わっていないかを数えられます。消した番号は、ほかの要件に使い回しません。',
    prompt:'要件の一覧に「予約-01」の形で番号を付けて。番号ごとに「作った」「確かめた」「まだ」の状態と、確かめるテストの名前を並べた表にして。番号の無い機能がコードにあれば、別の表に出して。' },
  { name:'受け入れ条件は、4つの場面から書く', en:'Four scenes for acceptance',
    desc:'うまくいく流れだけを書くと、失敗した時の動きが抜けます。<b>①うまくいく ②入力がおかしい ③何も無い ④境目（ちょうど上限）</b>の4つから、1つずつ書きます。これで、1つの機能につき4行がそろいます。',
    prompt:'【予約する】機能の受け入れ条件を、「うまくいく・入力がおかしい・何も無い・境目の値」の4つの場面で1つずつ書いて。どれも、人が画面を見て〇か×を付けられる文にして。境目の数字は、実際の値で書いて。' },
  { name:'よい頼み事の6つの目印（INVEST）', en:'INVEST',
    desc:'頼み事（ストーリー）の大きさと形を見る合言葉です。<b>ほかと分かれている・話し合って変えられる・使う人に役立つ・見積もれる・小さい・確かめられる</b>。英語の頭文字を並べて INVEST と呼び、2003年の記事で紹介されました。',
    prompt:'次のストーリーを INVEST の6つの目印で調べて。それぞれ「よい・足りない」と理由を1行ずつ書いて。足りない物は、2つに分けるか、書き直した案を出して。\n【ストーリー】',
    source:[['INVEST in Good Stories, and SMART Tasks（XP123）', 'https://xp123.com/invest-in-good-stories-and-smart-tasks/']], checked:DAY },
] });

/* ================= 作業を分けて進める ================= */
NX.add('tasks', { before:'進め方の用語とコツ', title:'量・順番・追加を決める', layout:'cards lg', items:[
  { name:'必須は、全体の60%まで', en:'MoSCoW 60% check', tags:['体験','計算'],
    demo:STY + '<div class="kt nx-ai-workflow-k"><div class="nx-ai-workflow-f"><label>必須（時間）<input type="number" min="0" class="m" value="14" inputmode="decimal"></label><label>できれば（時間）<input type="number" min="0" class="s" value="4" inputmode="decimal"></label><label>余裕があれば（時間）<input type="number" min="0" class="c" value="2" inputmode="decimal"></label></div><div class="nx-ai-workflow-bar bar" aria-hidden="true"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => {
      const draw = () => { const m = num(el, '.m'), s = num(el, '.s'), c = num(el, '.c'), t = m + s + c, p = t ? m / t * 100 : 0;
        $(el, '.bar').innerHTML = t ? [[m, p > 60 ? 'var(--bad)' : 'var(--ok)'], [s, 'var(--accent)'], [c, 'var(--border-strong)']].map((x) => `<i style="width:${x[0] / t * 100}%;background:${x[1]}"></i>`).join('') : '';
        if (!t) return verdict($(el, '.res'), '', '時間を入れると、必須の割合が出ます。');
        const over = m - t * .6;
        verdict($(el, '.res'), p > 60 ? 'bad' : 'ok', p > 60 ? `<b>必須が ${Math.round(p)}%</b>　60%をこえています。${hrs(over)}ぶんを「できれば」へ移すと、ちょうど60%です。` : `<b>必須が ${Math.round(p)}%</b>　遅れた時に、残りの ${hrs(s + c)} を削って間に合わせられます。`); };
      $$(el, 'input').forEach((x) => { x.oninput = draw; }); draw();
    },
    desc:'全部を「必須」にすると、遅れた時に削る物が残りません。MoSCoW を広めた団体は、<b>必須の作業量は、ふつう全体の60%まで</b>とすすめています。残りの40%は、いざという時の余白です。「これが無いなら公開をやめる」と言える物だけを必須にします。',
    prompt:'この作業の一覧を、必須・できれば・余裕があれば・今回はやらない、に分けて。作業時間の見積もりも付け、必須が全体の60%をこえたら、こえた分を「できれば」に移す案を出して。必須にした理由も1行ずつ書いて。\n【作業の一覧】',
    source:[['What is MoSCoW Prioritization?（Agile Business Consortium）', 'https://www.agilebusiness.org/resource/what-is-moscow-prioritization/']], checked:DAY },
  { name:'追加の頼み事を、入れる・入れかえる・次に回す', en:'Change request check', tags:['体験','計算'],
    demo:STY + '<div class="kt nx-ai-workflow-k"><div class="nx-ai-workflow-f"><label>残りの日数<input type="number" min="0" class="a" value="5" inputmode="numeric"></label><label>1日に使える時間<input type="number" min="0" step="0.5" class="b" value="2" inputmode="decimal"></label><label>残っている作業（時間）<input type="number" min="0" class="c" value="7" inputmode="decimal"></label><label>追加の作業（時間）<input type="number" min="0" class="d" value="4" inputmode="decimal"></label><label>追加の大事さ<select class="e"><option value="2">無いと使えない</option><option value="1" selected>あると助かる</option><option value="0">思いつき</option></select></label></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => {
      const draw = () => { const cap = num(el, '.a') * num(el, '.b'), rest = num(el, '.c'), add = num(el, '.d'), w = +$(el, '.e').value, free = cap - rest, line = `使える時間 ${hrs(cap)} − 残りの作業 ${hrs(rest)} ＝ 空き ${free < 0 ? 'なし' : hrs(free)}`;
        if (free < 0) return verdict($(el, '.res'), 'bad', `<b>追加の前に、もう入りきりません</b><br>${line}。${hrs(-free)}ぶん減らしてから、追加の話をします。`);
        if (w === 0) return verdict($(el, '.res'), 'warn', `<b>次の版の一覧に書く</b><br>${line}。入る時でも、1日おいてから決めます。`);
        if (add <= free * .7) return verdict($(el, '.res'), 'ok', `<b>入れる</b><br>${line}。入れても ${hrs(free - add)} 残ります。`);
        if (w === 2) return verdict($(el, '.res'), 'warn', `<b>入れかえる</b><br>${line}。余白を3割残すには、今の作業から ${hrs(add - free * .7)}ぶんを外します。`);
        verdict($(el, '.res'), 'warn', `<b>次の版に回す</b><br>${line}。${add > free ? `${hrs(add - free)}たりません。` : '入りますが、余白がほとんど無くなります。'}`); };
      $$(el, 'input, select').forEach((x) => { x.oninput = draw; x.onchange = draw; }); draw();
    },
    desc:'作っている途中の「これも足して」は、悪い事ではありません。困るのは、<b>何も外さずに足す</b>ことです。空いている時間とくらべ、入れる・同じ量を外して入れかえる・次の版に回す、のどれかに決めて書き残します。余白を3割残す計算は、この見本の決め方です。',
    prompt:'途中で【追加したい事】が出てきた。今の作業の一覧と期限を見て、①入れる ②何かと入れかえる ③次の版に回す、のどれがよいか判断して。入れかえる時は、外す物の候補を2つ出して。影響する画面とテストも書いて。まだコードは変えないで。' },
  { name:'先に終わらせる物から並べる', en:'Order tasks by dependency', tags:['体験','並べかえ'], wide:true,
    demo:STY + '<div class="kt nx-ai-workflow-k"><div class="kt-lbl">作る順番に押す（花屋の予約ページ）</div><div class="nx-ai-workflow-btns bs"></div><div class="kt-verdict res" aria-live="polite"></div><div class="kt-row"><button type="button" class="kt-btn undo">1つ戻す</button><button type="button" class="kt-btn hint">次にできる物を見る</button></div></div>',
    init:(el) => {
      const T = [['予約を保存する', [3, 4]], ['前の日に確認のメールを送る', [0]], ['スマホの見た目を整える', [4]], ['保存する場所（表）を作る', [5]], ['予約を書きこむ画面を作る', [5]], ['予約の項目を決める', []], ['店の人が見る一覧を作る', [3]]];
      let ord = []; const bs = $(el, '.bs'), res = $(el, '.res'); bs.innerHTML = T.map((t) => `<button type="button"><small>まだ</small>${t[0]}</button>`).join(''); const B = $$(bs, 'button');
      const can = (i) => !ord.includes(i) && T[i][1].every((x) => ord.includes(x));
      const draw = () => B.forEach((b, i) => { const n = ord.indexOf(i); b.classList.toggle('on', n >= 0); $(b, 'small').textContent = n >= 0 ? `${n + 1}番目` : 'まだ'; });
      B.forEach((b, i) => { b.onclick = () => { if (ord.includes(i)) return; const no = T[i][1].filter((x) => !ord.includes(x)); if (no.length) return verdict(res, 'bad', `<b>まだ始められません。</b>先に「${no.map((x) => T[x][0]).join('」「')}」が要ります。`); ord.push(i); draw(); if (ord.length === T.length) verdict(res, 'ok', '<b>並びました。</b>答えは1つではありません。先に要る物が、必ず前にあれば大丈夫です。'); else verdict(res, 'ok', `「${T[i][0]}」を ${ord.length}番目にしました。`); }; });
      $(el, '.undo').onclick = () => { ord.pop(); draw(); verdict(res, '', ord.length ? '1つ戻しました。' : '最初に始められる物を押します。'); };
      $(el, '.hint').onclick = () => { const c = T.map((t, i) => i).filter(can); verdict(res, '', c.length ? `今できる物：${c.map((i) => T[i][0]).join('・')}${c.length > 1 ? '<br>同時に頼めるのは、この中でも同じファイルをさわらない物だけです。' : ''}` : 'もう残っていません。'); };
      draw(); verdict(res, '', '最初に始められる物を押します。');
    },
    desc:'作業には、「これが終わらないと始められない」という<b>つながり（依存関係）</b>があります。見た目から作り始めると、あとで項目が変わって作り直しになります。先に項目、次に保存する場所と画面、最後に仕上げ。今できる物が2つある時は、分けて頼めます。',
    prompt:'この作業の一覧に、「先に終わっている必要がある作業」の列を足して。それをもとに、始める順番を番号で並べて。同時に進めてもぶつからない組も教えて。さわるファイルが重なる物は、同時に進めないで。\n【作業の一覧】' },
] });
NX.add('tasks', { before:'進め方の用語とコツ', title:'1回の大きさ', layout:'rows', items:[
  { name:'1回の変更は、100行くらいを目安に', en:'Small changes (about 100 lines)',
    desc:'Google の開発の手引きは、1回の変更は<b>100行くらいがほどよく、1000行はふつう大きすぎる</b>と書いています。ただし、決まった線はありません。AIは一度に何百行も書けるので、読む人の側に合わせて分けてもらいます。',
    prompt:'この作業を、1回の変更が【100】行くらいになるように分けて。どの段階でも、画面が動く状態を保って。段階ごとに「変えるファイル・確かめる事・戻し方」を1行ずつ書き、1つ目だけを作って止まって。',
    source:[['Small CLs（Google Engineering Practices）', 'https://google.github.io/eng-practices/review/developer/small-cls.html']], checked:DAY },
  { name:'AIで速くなるほど、小さく進める', en:'Small batches with AI',
    desc:'ソフト開発の調査を続ける DORA は、<b>小さい単位で進めるチームほど、AIを取り入れた良い効果が大きくなる</b>と報告しています。書く速さだけが上がると、確かめる側が追いつきません。作る・見る・取りこむ、の1周を短くします。',
    prompt:'この機能を、今日のうちに「作る・確かめる・取りこむ」まで終わる小さな単位に分けて。1つ目は、使う人に見せて感想がもらえる物にして。まとめて出した方がよい物があれば、理由も書いて。',
    source:[['Working in small batches（DORA）', 'https://dora.dev/capabilities/working-in-small-batches/']], checked:DAY },
] });

/* ================= AIとの開発サイクル ================= */
NX.add('ai-dev', { before:'AIとの開発のコツ', title:'仕様から進める・途中で判断する', layout:'cards lg', items:[
  { name:'仕様駆動開発の流れ', en:'Spec-driven development', tags:['基本','手順'], wide:true, demo:'<div class="stp"></div>',
    init:(el) => stepper($(el, '.stp'), [
      '<b>守る事を決める</b>　作品全体の決まりを書きます（例：テストを付ける・部品を増やさない）。最初の1回だけです。',
      '<b>何を・なぜ、を書く</b>　使う人ができる事と、その理由を書きます。使う技術は、まだ書きません。',
      '<b>あいまいな所を質問してもらう</b>　【要確認】の印を1つずつ消します。',
      '<b>どう作るか、を決める</b>　使う技術・データの形・守る条件を書きます。ここで初めて技術の話をします。',
      '<b>作業に分ける</b>　順番と、先に要る物を付けた一覧にします。',
      '<b>1つずつ作る</b>　作業ごとに確かめて、保存します。',
      '<b>仕様とくらべる</b>　できた物と仕様の違いをさがし、無くなるまでくり返します。',
    ], { title:'文章（仕様）を先に決めて、コードはそこから作る' }),
    desc:'<b>仕様駆動開発</b>は、先に「何を・なぜ」の文章を固め、それをもとにAIに計画・作業・コードを作らせる進め方です。直す時も、まず文章を直します。GitHub が、この流れの道具「Spec Kit」を公開しています。1画面の小さな物なら、1枚の企画書で十分です。',
    prompt:'仕様駆動で進めたい。まず、【作りたい物】の「何を・なぜ」だけを仕様にして。使う技術は書かないで。分からない所は【要確認】と印を付けて質問して。私が仕様を認めたら、計画 → 作業の一覧 → 1つ目の作業、の順に、1段ずつ止まりながら進めて。',
    source:[['Spec Kit（GitHub）', 'https://github.com/github/spec-kit']], checked:DAY },
  { name:'直し続ける？ 作り直す？', en:'Repair or rebuild', tags:['体験','判定'],
    demo:STY + '<div class="kt nx-ai-workflow-k"><div class="nx-ai-workflow-cks ck"></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => {
      const Q = [['同じ所を、5回より多く直している', 2], ['中身を、だれも（AIも）説明できない', 2], ['最初の目的が変わった', 3], ['データの形か、使う技術が合っていない', 3], ['もう使っている人がいる', -2], ['直したい所は、1か所だけ', -3], ['期限まで1週間ない', -2], ['動いていた版の控えがある', -1]];
      $(el, '.ck').innerHTML = boxes(Q, [0, 1, 7]); const cs = $$(el, 'input');
      const draw = () => { const n = Q.reduce((s, q, i) => s + (cs[i].checked ? q[1] : 0), 0), any = cs.some((c) => c.checked), user = cs[4].checked;
        if (!any) return verdict($(el, '.res'), '', '当てはまる物にチェックを入れます。');
        if (n >= 4) verdict($(el, '.res'), 'bad', `<b>作り直しを考える（${n}点）</b><br>古い版は残したまま、一番大事な1画面だけを新しく作り、くらべてから決めます。${user ? '使っている人のデータを移す方法を、先に決めます。' : ''}`);
        else if (n >= 1) verdict($(el, '.res'), 'warn', `<b>一部だけ作り直す（${n}点）</b><br>困っている部分を1つ選び、入口と出口を変えずに中だけを書き直します。`);
        else verdict($(el, '.res'), 'ok', `<b>直し続ける（${n}点）</b><br>動いていた版に戻してから、1つずつ直します。`); };
      cs.forEach((c) => { c.onchange = draw; }); draw();
    },
    desc:'AIは作り直しも速いので、つい全部を作り直したくなります。でも、<b>今の版には、直してきた細かい決まりがつまっています</b>。目的やデータの形がちがう時は作り直し、1か所の不具合なら直します。迷ったら、一部だけ作り直します。点数は、この見本の目安です。',
    prompt:'この作品を、直し続けるか作り直すか決めたい。①今の作りで困っている事 ②直す時の作業量 ③作り直す時の作業量 ④作り直すと失う物、を表にして。どちらでもない「一部だけ作り直す」案も1つ入れて、おすすめと理由を書いて。まだ何も変えないで。' },
  { name:'変更の一覧から、先に見るファイルを選ぶ', en:'Triage a change list', tags:['体験','判定','最重要'], wide:true,
    demo:STY + '<div class="kt nx-ai-workflow-k"><div class="kt-lbl">頼んだ事：「予約ページに、人数の欄を足して」。先に見る4つを選ぶ</div><div class="nx-ai-workflow-btns bs"></div><div class="kt-row"><button type="button" class="kt-btn pri go">答え合わせ</button></div><div class="kt-verdict res" aria-live="polite"></div></div>',
    init:(el) => {
      const F = [['pages/booking.js', '＋48　−12', 0, '頼んだ所です。最後にじっくり読みます。'], ['tests/booking.test.js', '＋0　−34', 1, 'テストが消えています。通らないテストを消して「合格」にしていないか。'], ['styles/booking.css', '＋22　−4', 0, '見た目です。画面で見れば分かります。'], ['auth/login.js', '＋6　−9', 1, '頼んでいないログインが変わっています。'], ['package.json', '＋3　−0', 1, '新しい部品が3つ増えています。本当に要るか、名前は正しいか。'], ['package-lock.json', '＋412　−38', 0, '部品を入れると自動で変わるファイルです。行数の多さには、おどろかなくて大丈夫です。'], ['config/settings.js', '＋1　−1', 1, '設定です。キーや公開の範囲が、1行で変わることがあります。'], ['README.md', '＋5　−1', 0, '説明の文です。あとで読みます。']];
      const bs = $(el, '.bs'), res = $(el, '.res'); bs.innerHTML = F.map((f) => `<button type="button" aria-pressed="false">${f[0]}<small>${f[1]}</small></button>`).join(''); const B = $$(bs, 'button'), msg = () => verdict(res, '', `${B.filter((b) => b.classList.contains('on')).length} / 4 個を選んでいます。`);
      B.forEach((b) => { b.onclick = () => { const on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); msg(); }; });
      $(el, '.go').onclick = () => { const hit = F.filter((f, i) => f[2] && B[i].classList.contains('on')).length, over = F.some((f, i) => !f[2] && B[i].classList.contains('on')), ok = hit === 4 && !over;
        verdict(res, ok ? 'ok' : 'warn', `<b>${ok ? '4つとも合っています。' : `先に見る4つのうち、${hit}つを選べました。`}</b><ul class="nx-ai-workflow-ul">${F.filter((f, i) => f[2] || B[i].classList.contains('on')).map((f) => `<li><b>${f[0]}</b>：${f[3]}</li>`).join('')}</ul>`); };
      msg();
    },
    desc:'差分は、上から順に読まなくて大丈夫です。先に<b>ファイルの一覧</b>を見て、①頼んでいない所 ②消えたテスト ③増えた部品 ④設定・ログイン、の順に開きます。行数が少ない変更ほど、大きな影響が出ることもあります。',
    prompt:'今回の変更を、ファイルごとに表にして。「変えた理由・頼んだ事に入っているか・気をつける点」の3列を付けて。頼んでいない変更、消したテスト、増えた部品、設定とログインの変更は、一番上に出して。私が見る順番も番号で書いて。' },
] });
NX.add('ai-dev', { before:'AIとの開発のコツ', title:'確かめ方と、残し方', layout:'rows', items:[
  { name:'どこで止まって見せてもらうか', en:'Checkpoint size',
    desc:'毎回止めると進まず、最後まで任せると直しが大きくなります。<b>元に戻しにくさ</b>で決めます。見た目や文は、まとめて見ます。データの形・ログイン・お金・削除は、始める前と終わった後の2回止めます。',
    prompt:'この作業を進める時、止まって私に見せる所を決めて。見た目と文章はまとめて1回、データの形・ログイン・お金・削除は、始める前と終わった後に止まって。止まる所の一覧を先に見せてから始めて。' },
  { name:'報告の形を、先に決める', en:'Fixed report format', tags:['おすすめ'],
    desc:'長い報告は、大事な所がうもれます。<b>①変えた物 ②確かめた事と方法 ③確かめていない事 ④私が決める事</b>の4つに決めておきます。特に③を必ず書かせると、「できました」だけの報告が減ります。',
    prompt:'作業が終わったら、次の形で報告して。①変えた物（3行まで）②確かめた事と、その方法 ③確かめていない事（無ければ「無し」）④私が決める事。「問題ありません」とだけ書かないで。失敗した事も書いて。' },
  { name:'決めた事は、消さずに置きかえる', en:'Superseded decisions',
    desc:'決めた理由の記録（ADR）は、考えが変わっても消しません。古い方に<b>「置きかえた」</b>と書き、新しい記録の番号を付けます。この形を広めた2011年の記事は、1つの記録を1〜2ページに収め、良くない影響も書くようにすすめています。',
    prompt:'決定の記録 003「【データを端末に保存する】」を、「【サーバーに保存する】」に変える。003 は消さずに「置きかえた（→007）」と書き、007 を新しく作って。状況・決定・理由・良い影響・困る影響を、1ページに収めて。',
    source:[['Documenting Architecture Decisions（Cognitect）', 'https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions']], checked:DAY },
  { name:'選ばなかった案と理由も残す', en:'Rejected options',
    desc:'選んだ案だけを残すと、次の会話のAIが、同じ案をまた良い案としてすすめてきます。<b>「〇〇は、△△だからやめた」</b>を1行で残し、約束事のファイルから読めるようにします。状況が変わったら見直す目印も書きます。',
    prompt:'今日の話で、選ばなかった案を一覧にして。「案・やめた理由・見直すきっかけ」の3列で。次の会話の最初に読めるように、docs/decisions.md に足す形で書いて。私がまだ迷っている物は「未定」と分けて。' },
] });

/* ================= 確認・テスト・レビュー ================= */
NX.add('quality', { before:'テストと品質の用語', title:'「できた」を決める', layout:'rows', items:[
  { name:'受け入れの確認は、条件を読み上げながら', en:'Acceptance walkthrough',
    desc:'自由にさわると、うまくいく所ばかり見てしまいます。受け入れ条件を<b>1行ずつ読み、画面で試し、〇か×を付けます</b>。「たぶん大丈夫」は×にします。×が付いたら、その行の番号だけを伝えて直してもらいます。',
    prompt:'受け入れ条件を、私が1行ずつ確かめる表にして。「番号・操作のしかた・見えるはずの物・〇×・気づいた事」の5列で。操作は、初めての人でもできるように、押すボタンの名前まで書いて。\n【受け入れ条件】' },
  { name:'不具合を、3つの重さに分ける', en:'Three levels of severity',
    desc:'見つけた不具合を全部直すまで待つと、いつまでも公開できません。<b>①公開を止める（使えない・消える・漏れる）②次に直す（遠回りすれば使える）③書いておく（見た目の小さなずれ）</b>に分けます。①が0になったら公開を考えます。',
    prompt:'見つかった不具合の一覧を、①公開を止める ②次に直す ③書いておく、に分けて。データが消える・ほかの人に見える・お金がずれる物は、必ず①に入れて。分けた理由を1行ずつ付け、①だけの直す順番を出して。\n【不具合の一覧】' },
  { name:'作った会話とは、別の会話で見てもらう', en:'Review in a fresh chat',
    desc:'作った会話の中で「まちがいは無い？」と聞くと、それまでの考えに引っぱられます。<b>新しい会話に、仕様と差分だけ</b>を渡します。「作った人の説明」は渡しません。見つかった物が本当に問題かは、画面で試して決めます。',
    prompt:'あなたは、この変更を初めて見る人です。仕様と差分だけを渡す。仕様に合わない所・抜けている場面・頼んでいない変更をさがして、重い順に並べて。1つずつ、どう操作すると起きるかも書いて。見つからない時は、見た範囲を書いて。\n【仕様】\n【差分】' },
] });

/* ================= テンプレート集 ================= */
NX.into('templates', '記録・振り返り', [
  { name:'変更依頼の票', en:'Change request form',
    desc:'途中で出た「これも足したい」を、その場で作り始めずに書きとめる票です。<b>入れる・入れかえる・次に回す</b>を決めた人と日付まで残すと、あとで「言った・言わない」になりません。',
    prompt:'今出た追加の話を、この票に書いて。影響する画面・データ・テストは、コードを調べて埋めて。決定の欄は空けておいて、私が決める。',
    code:'# 変更依頼：〇〇を足す\n\n- 出た日：\n- 言い出した人：\n- 足したい理由：\n\n## 影響\n- 画面：\n- データ：\n- テスト：\n- 作業の目安：　時間\n\n## 決定\n- [ ] 入れる\n- [ ] 入れかえる（外す物：　　）\n- [ ] 次の版に回す\n- 決めた日・決めた人：\n', codeLabel:'Markdown' },
  { name:'範囲外の一覧', en:'Out-of-scope list',
    desc:'やらない事を、理由と一緒に残すひな形です。仕様書と同じ場所に置き、AIへの依頼に「この一覧にある物は作らないで」と付けます。見直す時期を書いておくと、<b>忘れたのか、決めてやめたのか</b>が分かります。',
    prompt:'この企画の範囲外の一覧を、次の形で作って。私が言った物と、あなたの案は、印を分けて。3つ目の「この先もやらない」は、理由を必ず書いて。',
    code:'# 範囲外の一覧\n\n## 今回はやらない\n- 〇〇（見直す時期：　／理由：　）\n\n## ほかの道具にまかせる\n- 〇〇（使う道具：　）\n\n## この先もやらない\n- 〇〇（理由：　）\n', codeLabel:'Markdown' },
  { name:'思いこみの一覧', en:'Assumption log',
    desc:'まだ確かめていない事を、確かめた事とまぜないための表です。<b>確かめ方と期限</b>を書き、結果が出たら「合っていた・ちがった」に変えます。ちがった時に直す要件の番号も書きます。',
    prompt:'仕様と会話を読んで、まだ確かめていない前提をこの表に足して。すでに確かめた物は、何で確かめたかを書いて。「ちがった時に直す所」には、要件の番号を入れて。',
    code:'| 思いこみ | 外れた時に困る事 | 確かめ方 | 期限 | 結果 | 直す所 |\n|---|---|---|---|---|---|\n| お客さんはスマホで予約する | 画面の作りが合わない | 10人に聞く | 　 | まだ | 予約-01 |\n', codeLabel:'Markdown' },
]);
})();
