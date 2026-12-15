/* 学習・語学辞典 — B: 語学 / 計画 / AI に頼む */
(function(){
const { $, $$, esc } = KIT;
const { S, C, T, verdict, sorter } = LGX;

/* ================= 4. 語学 ================= */
const EN = ['I go to school yesterday and play soccer with my friend.', 'I went to school yesterday and played soccer with my friends.'];
TABS.push({ id:'language', label:'語学', icon:'🗣',
  intro:'語学では、AI は<b>作文の添削</b>・<b>会話の練習相手</b>・<b>自分に合った読み物</b>づくりに使えます。直してもらった文は、<b>どこが変わったか</b>を見比べると、自分のくせが分かります。',
  sections:[
    C('触って理解する', [
      { name:'添削の差分を見る', en:'See corrections', h:330, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><label class="lg-l"><b>自分の文</b><textarea class="kt-in a lg-two" spellcheck="false"></textarea></label><label class="lg-l"><b>直してもらった文</b><textarea class="kt-in b lg-two" spellcheck="false"></textarea></label><div class="lg-diff df kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const a = $(el, '.a'), b = $(el, '.b'); a.value = EN[0]; b.value = EN[1];
          const run = () => { const r = LGC.diff(a.value, b.value);
            $(el, '.df').innerHTML = r.parts.map(p => p.t === '=' ? esc(p.s) : p.t === '-' ? `<del>${esc(p.s)}</del>` : `<ins>${esc(p.s)}</ins>`).join('');
            verdict($(el, '.res'), r.changes ? 'warn' : 'ok', r.changes ? `<b>${r.changes} か所</b>が変わりました。<del>赤</del>が消えた所、<ins>緑</ins>が足された所です。同じまちがい（たとえば過去形）がくり返していないかを見ます。` : '✓ 同じ文です。'); };
          a.oninput = b.oninput = run; run(); },
        desc:'英語は単語ごと、日本語は1字ごとに見比べています。AI に添削を頼むときは「<b>直した所と、その理由を一覧にして</b>」と付けると、なぜまちがえたかも分かります。全部書き直されると、自分の文でなくなるので、「意味は変えずに、まちがいだけ」と頼みます。',
        prompt:'次の英作文（貼る）を添削して。意味や内容は変えず、文法と単語のまちがいだけを直して。直した所を「元 → 直した後 → 理由（日本語）」の表にして。最後に、私がよくするまちがいを1つ教えて。' },
    ], null, true),
    S('語学の使い方', [
      T('会話の練習', 'Conversation practice', '「店員の役をして。私は客」のように役を決めて、AI と会話します。声で話せる AI なら、話す練習にもなります。最後に、まちがいをまとめて教えてもらいます。', 'あなたは英語を話すカフェの店員。私は客として注文する。簡単な英語で話して、会話が終わったら、私の英語のまちがいを3つまで日本語で教えて。', ['最重要']),
      T('自分に合った読み物', 'Graded reading', '好きな話題で、自分のレベルの短い文章を書いてもらいます。知らない単語が少しだけ入っているくらいが、ちょうどよい難しさです。', '中学2年生の英語のレベルで、サッカーについての150語くらいの短い文章を書いて。最後に、むずかしい単語を5つ、意味と一緒に一覧にして。'),
      T('翻訳に頼りすぎない', 'Don’t just translate', '全部を翻訳してもらうと、読む力はつきません。分からない文だけを聞く、まず自分で訳してから見比べる、のように使います。'),
      T('発音と聞き取り', 'Listening & speaking', '読み上げの機能で、文をゆっくり読んでもらい、まねて言う練習（シャドーイング）ができます（<a href="meetings.html#voice">会議・音声・文字起こし辞典の読み上げ</a>）。'),
      T('外国語の決まり文句', 'Set phrases', 'メールのあいさつや、旅行の会話など、よく使う言い方を、場面ごとにまとめてもらうと便利です。'),
    ]),
  ]});

/* ================= 5. 計画 ================= */
TABS.push({ id:'plan', label:'計画', icon:'📅',
  intro:'試験までの日数と、1日に使える時間が分かれば、<b>1つの単元にかけられる時間</b>が決まります。<b>復習の時間を先に取っておく</b>のが、計画がくずれないこつです。',
  sections:[
    C('触って理解する', [
      { name:'試験までの計画', en:'Study plan', h:300, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="lg-ctl"><b>試験まで</b><input type="range" class="d" min="3" max="90" value="30" aria-label="試験までの日数"><em></em><b>1日の時間</b><input type="range" class="h" min="0.5" max="5" step="0.5" value="1.5" aria-label="1日の勉強時間"><em></em><b>単元の数</b><input type="range" class="u" min="1" max="20" value="8" aria-label="単元の数"><em></em><b>復習の割合</b><input type="range" class="r" min="0" max="50" step="5" value="30" aria-label="復習の割合"><em></em></div><div class="lg-est es kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const run = () => { const d = +$(el, '.d').value, h = +$(el, '.h').value, u = +$(el, '.u').value, rr = +$(el, '.r').value;
            $(el, '.d').nextElementSibling.textContent = d + ' 日'; $(el, '.h').nextElementSibling.textContent = h + ' 時間'; $(el, '.u').nextElementSibling.textContent = u; $(el, '.r').nextElementSibling.textContent = rr + ' %';
            const p = LGC.plan(d, h, u, rr / 100), f = (x) => (Math.round(x * 10) / 10).toLocaleString();
            $(el, '.es').innerHTML = `<div><small>使える時間</small><b>${f(p.total)} 時間</b></div><div><small>1単元</small><b>${f(p.perUnit)} 時間</b></div><div><small>新しい所が終わる</small><b>${p.finishDay} 日目</b></div><div><small>復習</small><b>${f(p.review)} 時間</b></div>`;
            verdict($(el, '.res'), p.tight || rr === 0 ? 'warn' : 'ok', rr === 0 ? '復習の時間がありません。忘れた所を取りもどす時間を、先に取っておきます。' : p.tight ? `1単元に <b>${f(p.perUnit)} 時間</b>しかありません。単元をしぼるか、1日の時間を見直します。` : `${p.finishDay} 日目までに新しい所を終え、残りの ${d - p.finishDay} 日で復習します。`); };
          $$(el, 'input[type=range]').forEach(x => x.oninput = run); run(); },
        desc:'新しい所を先に全部終え、残りを復習にあてる計算です。計画は AI に作ってもらえますが、<b>自分の予定（部活・習い事）</b>を伝えないと、守れない計画になります。1週間ごとに、進み方を見て直します。',
        prompt:'定期テストまで30日。1日1時間半勉強できる。月・水は部活で30分しかない。範囲は（単元の一覧）。苦手は（単元）。復習の日を入れた、1日ごとの計画を表にして。' },
    ], null, true),
    S('計画の要点', [
      T('苦手から先に', 'Weak spots first', '苦手な単元に時間を多く取ります。AI に「確認テストで、私の苦手を見つけて」と頼むのも手です。', null, ['最重要']),
      T('小さく区切る', 'Small chunks', '「数学をやる」ではなく「教科書 p.40〜45 の例題を解く」のように、終わったかが分かる大きさにします。'),
      T('記録して見直す', 'Track and adjust', 'やった時間と、確認テストの点を記録すると、計画のずれに早く気づけます（<a href="admin.html">事務・段取り辞典</a>）。'),
    ]),
  ]});

/* ================= 6. AI に頼む ================= */
const AIQ = [
  ['AI の解説の年号が、教科書とちがった', 1, '教科書を正しいものとして、AI の答えは使いません。'],
  ['分からない所を「3行目から4行目」としぼって質問した', 0, 'ぴったりの説明が返ってきやすくなります。'],
  ['宿題に AI を使ってよいか分からないので、先生に確かめた', 0, '学校や先生によって決まりがちがいます。'],
  ['AI が作った確認テストの答えを、確かめずに覚えた', 1, 'AI の答えにもまちがいがあります。教科書で確かめてから覚えます。'],
  ['自分の名前や学校名を入れずに質問した', 0, '勉強の質問には、個人の情報は要りません。'],
];
const ERRS = [
  ['説明がむずかしすぎる', '自分のレベルを伝えていない。「中学生にも分かるように」「たとえを使って」と足します。'],
  ['すぐ答えを言ってしまう', '「答えは言わないで。ヒントを1つずつ」と、最初に決まりを伝えます。学習用のモードがあれば使います。'],
  ['計算や事実がまちがっている', 'AI は計算や細かい事実をまちがえることがあります。教科書・電卓で確かめます。'],
  ['添削で文が全部書きかわる', '「意味は変えずに、まちがいだけ直して」と頼みます。'],
  ['同じことを聞いても、毎回ちがう答え', '言い方が変わるのはふつうです。中身が食いちがうときは、教科書や先生で確かめます。'],
];
TABS.push({ id:'ai', label:'AI に頼む', icon:'🤖',
  intro:'学校で AI を使うときは、<b>学校や先生の決まり</b>が先です。文部科学省も、学校での生成 AI の使い方のガイドラインを出しています。家での勉強でも、<b>考える部分を自分に残す</b>頼み方をします。',
  sections:[
    C('触って理解する', [
      { name:'その使い方、だいじょうぶ？', en:'Check your use', h:380, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="lg-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, AIQ, ['だいじょうぶ', '直したほうがよい']),
        desc:'<b>自分のレベル・分からない所・答えはまだ言わない</b>、の3つを伝えると、勉強に合った答えになります。AI の説明は、教科書や先生の説明で確かめます。',
        prompt:'私は（学年）。（単元）の（どこ）が分からない。答えはまだ言わず、まず私が分かっている所を質問で確かめて、それから説明して。' },
    ], null, true),
    { title:'よくあるつまずき', note:'うまくいかないときは、頼み方を変えると直ることが多いです。', table:{ head:['出たこと', 'よくある原因と直し方'], rows:ERRS }},
    S('決まりと安全', [
      T('学校の決まり', 'School rules', '宿題・レポート・試験で AI を使ってよいかは、学校や先生で決まりがちがいます。分からないときは聞きます。文部科学省は「初等中等教育段階における生成 AI の利活用に関するガイドライン」を出しています。', null, ['最重要']),
      T('年齢の決まり', 'Age limits', 'AI のサービスには、使える年齢や、保護者の同意が要る決まりがあります。使う前に、サービスの利用規約を確かめます。'),
      T('個人の情報を入れない', 'Privacy', '名前・学校名・住所・友だちのことは、勉強の質問には要りません（<a href="ai-daily.html">AIの使い方辞典</a>）。'),
      T('使ったことを伝える', 'Disclose AI use', 'レポートなどで AI を使ったら、どこで、どう使ったかを書くよう求められることがあります。'),
    ]),
  ]});

VD.annotate(TABS, {
  '学校の決まり': { source:[['文部科学省：初等中等教育段階における生成AIの利活用に関するガイドライン（Ver.2.0）', 'https://www.mext.go.jp/a_menu/other/mext_02412.html']], checked:'2026年12月15日' },
});
})();
