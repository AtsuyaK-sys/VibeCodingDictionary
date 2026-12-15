/* AIでできること地図 — B: 道具の選び方 / 頼み方の型 */
(function(){
const { $, $$, esc } = KIT;
const { S, C, T, verdict } = MPX;

/* ================= 4. 道具の選び方 ================= */
const QS = [['work', '勤め先や学校の情報（名前・数字・まだ出ていない話）を扱う'], ['inApp', 'メール・文書・表計算など、ふだんのアプリの中で済ませたい'], ['repeat', '同じ仕事を、毎日・毎週のようにくり返す']];
TABS.push({ id:'tools', label:'道具', icon:'🧰',
  intro:'AI の道具は、大きく<b>4つの種類</b>に分けられます。<b>扱う情報</b>と<b>使う場所</b>と<b>くり返すかどうか</b>で選ぶと、迷いにくくなります。',
  sections:[
    C('触って理解する', [
      { name:'道具の種類を選ぶ', en:'Pick a kind of tool', h:380, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="mp-ck ck"></div><ol class="mp-tl tl kt-grow kt-scroll"></ol><div class="kt-verdict res"></div></div>',
        init:(el) => {
          $(el, '.ck').innerHTML = QS.map(([k, q]) => `<label><input type="checkbox" data-k="${k}"> ${esc(q)}</label>`).join('');
          const run = () => { const a = {}; $$(el, '.ck input').forEach(x => a[x.dataset.k] = x.checked); const pick = MPC.tool(a);
            $(el, '.tl').innerHTML = MPC.TOOLS.map(([n, d], i) => `<li class="${i === pick ? 'on' : ''}"><b>${esc(n)}</b><span>${esc(d)}</span></li>`).join('');
            verdict($(el, '.res'), a.work ? 'warn' : 'ok', a.work ? `勤め先や学校の情報を扱うなら、<b>${MPC.TOOLS[pick][0]}</b>です。使ってよい道具と、入れてはいけない情報の決まりを、先に確かめます。` : `目安は <b>${MPC.TOOLS[pick][0]}</b> です。${pick === 0 ? 'まずはここから試し、よく使う仕事が見えてきたら、ほかの種類も考えます。' : ''}`); };
          $$(el, '.ck input').forEach(x => x.onchange = run); run(); },
        desc:'<b>仕事や学校の情報</b>を扱うなら、何よりも先に<b>決まり</b>を確かめます。くり返す仕事は専用の道具、アプリの中で済むならアプリの中の AI、それ以外はチャットの AI から始めるのが目安です。',
        prompt:'私は（仕事・立場）で、（作業）に AI を使いたいです。扱う情報は（どんな情報）です。使う道具の種類の候補と、それぞれの気をつけることを表にして。料金や機能は変わるので、公式のページで確かめる前提で。' },
    ], null, true),
    S('道具の選び方の要点', [
      T('決まりを先に', 'Check the rules first', '勤め先や学校には、使ってよい AI の道具や、入れてはいけない情報の決まりがあることがあります。', null, ['最重要']),
      T('入れない情報', 'What not to paste', 'パスワード・カードや口座の番号・他人の個人情報は、どの道具にも入れません。'),
      T('料金と機能は変わる', 'Plans change', '無料で使える範囲や機能は、よく変わります。使う前に、公式のページで確かめます。'),
    ]),
  ]});

/* ================= 5. 頼み方の型 ================= */
const ERRS = [
  ['答えがふわっとしている', '目的と「出す形」（表・箇条書き・〇文字）を書く'],
  ['自分に合わない答えが出る', '役と条件（読む人・予算・期限・苦手な物）を書く'],
  ['事実がまちがっている', '材料を渡し、「材料にないことは書かないで」と書く。大事な事実は自分で確かめる'],
  ['毎回同じ説明を書くのが手間', 'よく使う頼み方を、自分用の型として保存しておく'],
];
TABS.push({ id:'ai', label:'頼み方の型', icon:'🤖',
  intro:'どの仕事でも、AI への頼み方は<b>役・目的・材料・条件・形</b>の5つの部品で組み立てられます。全部そろわなくてもかまいませんが、<b>足りない部品があると、答えがぶれやすく</b>なります。',
  sections:[
    C('触って理解する', [
      { name:'5つの部品で頼む', en:'Five-part prompt', h:370, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="mp-form fm"></div><pre class="mp-out out kt-grow"></pre><div class="kt-verdict res"></div></div>',
        init:(el) => { const v = { role:'編集者', goal:'このブログ記事を、初めて読む人にも分かりやすく直して', input:'（記事を貼る）', rule:'', form:'直した文と、直した理由の表' };
          const hint = { role:'例：編集者', goal:'例：〇〇して', input:'例：（貼る）', rule:'例：中学生向け・300字まで', form:'例：表・箇条書き' };
          $(el, '.fm').innerHTML = MPC.PARTS.map(([k, l]) => `<label><span>${l}</span><input class="kt-in" data-k="${k}" value="${esc(v[k])}" placeholder="${hint[k]}"></label>`).join('');
          const run = () => { $$(el, '.fm input').forEach(x => v[x.dataset.k] = x.value); const r = MPC.ask(v);
            $(el, '.out').textContent = r.text || '（部品を書くと、ここに頼む文ができます）';
            verdict($(el, '.res'), r.missing.length ? 'warn' : 'ok', r.missing.length ? `<b>${r.missing.join('・')}</b>がありません。${r.missing.includes('条件') ? '「条件」（読む人・長さ・してほしくないこと）があると、答えがねらいに近づきます。' : '足すと、答えがぶれにくくなります。'}` : '✓ 5つの部品がそろいました。このまま AI に貼れます。'); };
          $$(el, '.fm input').forEach(x => x.oninput = run); run(); },
        desc:'<b>役</b>（だれとして）・<b>目的</b>（何をしてほしいか）・<b>材料</b>（元にする文やデータ）・<b>条件</b>（読む人・長さ・しないこと）・<b>形</b>（表・箇条書きなど）。辞典ごとの「AIへの指示例」も、この5つでできています。',
        prompt:'あなたは（役）です。（目的）。\n材料：（貼る）\n条件：（読む人・長さ・してほしくないこと）\n出す形：（表・箇条書き・〇文字）' },
    ], null, true),
    { title:'困ったときの直し方', note:'どれも、5つの部品のどれかを足すと直ります。', table:{ head:['困ったこと', '直し方'], rows:ERRS }},
    S('頼み方をもっと知る', [
      T('伝え方のくわしい説明', 'More on prompting', '<a href="ai-daily.html#prompt">AIの使い方辞典の「伝え方」</a>に、例と一緒にくわしく書いてあります。', null, ['最重要']),
      T('1回で決めない', 'Iterate', '最初の答えを見て、「もっと短く」「例を足して」と直していくのがふつうです。'),
    ]),
  ]});
})();
