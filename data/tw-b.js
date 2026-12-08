/* チーム開発・プロジェクト管理辞典 — B: ブランチとレビュー / 会議と連絡 / AIと人のチーム / 困ったとき */
(function(){
const { $, $$, esc, seg } = KIT;
const M = TWC;
const { S, C, T, verdict, opts, bars, ctl, vals } = TWX;
const copyRow = '<div class="kt-row"><button type="button" class="kt-btn pri sm cp">コピー</button></div>';
const wireCopy = (el) => { $(el, '.cp').onclick = () => VD.copyText($(el, '.out').textContent); };

/* ================= 6. ブランチとレビュー ================= */
const RC = [['強い言い方', 'なんでこんな書き方をしたの？', 'この順番にした理由を教えてください。先に空の場合を返すと、下の分岐が1つ減りそうです。', '人ではなくコードについて、理由と案を添えます。'], ['あいまい', 'ちょっと読みにくいです。', '関数名 proc だと役割が分からないので、sendReminder のように「何をするか」が分かる名前はどうでしょう。', 'どこが、なぜ、どうすれば、を書きます。'], ['好みの話', 'ここは map を使うべき。', '（好みです・直さなくても可）map でも書けます。どちらでも承認します。', '必ず直すものと、好みを分けて書きます。'], ['承認だけ', 'いいと思います！', 'ログインしていない場合も手元で確かめました。空の一覧の表示が分かりやすいです。承認します。', '何を確かめたかを書くと、見落としに気づけます。']];
TABS.push({ id:'review', label:'ブランチとレビュー', icon:'🔀',
  intro:'レビューは間違い探しだけでなく、<b>知識を分け合う場</b>です。変更が小さいほど、早く・よく見てもらえます。ブランチの操作やコンフリクトの直し方は <a href="git-terminal.html#branch">Git・ターミナル辞典</a>、レビューの観点は <a href="ai-workflow.html#quality">AI開発の進め方</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'マージしてよい条件', en:'Branch protection', h:430, wide:true, tags:['体験','GitHub'],
        demo:'<div class="kt"><div class="tw-2"><div><div class="kt-lbl">リポジトリの決まり</div><div class="tw-ctl"><b>必要な承認</b><select data-k="need" aria-label="必要な承認の数">' + opts([['0', '0人'], ['1', '1人'], ['2', '2人']], '1') + '</select></div><div class="tw-chk"><label><input type="checkbox" data-k="owner"> 担当者の承認が必要</label><label><input type="checkbox" data-k="resolve" checked> 指摘に全部返事をする</label></div></div><div><div class="kt-lbl">このプルリクエスト</div><div class="tw-ctl"><b>承認</b><select data-k="approvals" aria-label="もらった承認の数">' + opts([['0', '0人'], ['1', '1人'], ['2', '2人']], '0') + '</select><b>自動テスト</b><select data-k="ci" aria-label="自動テスト">' + opts([['ok', '成功'], ['run', '実行中'], ['fail', '失敗']]) + '</select><b>残った指摘</b><select data-k="unresolved" aria-label="残った指摘の数">' + opts(['0', '1', '3']) + '</select></div><div class="tw-chk"><label><input type="checkbox" data-k="ownerOk"> 担当者が承認した</label><label><input type="checkbox" data-k="conflict"> main とぶつかっている</label></div></div></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const draw = () => { const s = {}; $$(el, '[data-k]').forEach(e => s[e.dataset.k] = e.type === 'checkbox' ? e.checked : e.value); ['need', 'approvals', 'unresolved'].forEach(k => s[k] = +s[k]); const m = M.merge(s); verdict($(el, '.nt'), m.ok ? 'ok' : 'bad', m.ok ? '✓ マージできます。' : '✕ マージできません：' + m.why.join('、')); }; $$(el, '[data-k]').forEach(e => e.onchange = draw); draw(); },
        desc:'GitHub のルールセットやブランチ保護で決められる条件を、単純にした見本です。<b>自分の変更を自分で承認することはできません</b>。1人で使うリポジトリなら、承認0人＋自動テストだけでも役立ちます。',
        prompt:'このリポジトリの main を守る設定を、3人チーム向けに提案して。必要な承認の数、自動テスト、指摘への返事、強制プッシュの禁止について、それぞれ理由と、GitHub の設定画面のどこで変えるかを書いて。' },
      { name:'変更が重なる見込み', en:'Conflict odds', h:370, tags:['計算'],
        demo:'<div class="kt"><div class="tw-ctl">' + ctl([['p', '同時に進める人', 2, 8, 3], ['f', 'ファイルの数', 5, 120, 40], ['k', '1人が触る数', 1, 20, 6]]) + '</div><div class="kt-row"><span class="kt-lbl">どこかで重なる見込み</span><span class="tw-big tt"></span></div><div class="tw-bars bb"></div><div class="kt-verdict nt" style="margin-top:auto"></div></div>',
        init:(el) => { const draw = () => { const v = vals(el, { p:'人', f:'個', k:'個' }), a = M.clash(v.p, v.f, v.k), b = M.clash(v.p, v.f, Math.max(1, Math.ceil(v.k / 2))); $(el, '.tt').textContent = Math.round(a * 100) + '%'; $(el, '.bb').innerHTML = bars([{ n:'いま', w:a * 100, t:Math.round(a * 100) + '%' }, { n:'半分に分けると', w:b * 100, k:'dim', t:Math.round(b * 100) + '%' }], 100, '%'); verdict($(el, '.nt'), a > .7 ? 'bad' : a > .3 ? 'warn' : 'ok', '触るファイルを減らすか、<b>短い時間でマージして</b>、同時に開いている変更を減らします。'); }; $$(el, 'input').forEach(i => i.oninput = draw); draw(); },
        desc:'全員がばらばらにファイルを選ぶ、とした計算です。実際は<b>みんなが触るファイル（一覧・設定・共通の見た目）に集まる</b>ので、もっと重なります。',
        prompt:'最近よく変更されているファイルを調べ、複数人が同時に触りやすいものを挙げて。ぶつかりを減らすための分け方（ファイルを分ける・順番を決める）を提案して。' },
      { name:'指摘の言い方を変える', en:'Review comments', h:350, tags:['比較'],
        demo:'<div class="kt"><div class="kt-row a"></div><div class="tw-list ls kt-grow"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { $(el, '.a').append(seg(RC.map(x => x[0]), i => { $(el, '.ls').innerHTML = `<div class="ng"><b>前</b><br>${RC[i][1]}</div><div class="ok"><b>後</b><br>${RC[i][2]}</div>`; $(el, '.nt').innerHTML = RC[i][3]; }).el); },
        desc:'必ず直す・できれば・好み・質問・よい所、の印を先頭に付けると、受け取る側が迷いません。',
        prompt:'次のレビューの指摘を、相手を責めず、「どこが・なぜ・どうすれば」が分かる言い方に直して。必ず直すもの・できれば・好みの3つに分けて。指摘：（ここに貼る）' },
      { name:'プルリクエストの説明を作る', en:'PR description', h:490, wide:true, tags:['そのまま使える'],
        demo:'<div class="kt"><div class="tw-ctl"><b>なぜ</b><input type="text" data-k="why" value="ひらがなで商品を探せなかった" aria-label="なぜ"><b>何を</b><input type="text" data-k="what" value="検索の前に、ひらがなとカタカナをそろえる" aria-label="何を"><b>確かめ方</b><input type="text" data-k="how" value="「ぱん」で検索して、パンが3件出る" aria-label="確かめ方"><b>Issue 番号</b><input type="text" data-k="no" value="42" aria-label="Issue 番号"></div><div class="tw-chk"><label><input type="checkbox" data-k="ai" checked> AIが書いた部分がある</label><label><input type="checkbox" data-k="ui"> 見た目が変わる</label></div><div class="tw-code out kt-grow"></div>' + copyRow + '</div>',
        init:(el) => { const g = (k) => $(el, `[data-k=${k}]`); const draw = () => { const t = (k) => g(k).value || '（未記入）', no = g('no').value.replace(/\D/g, ''); $(el, '.out').textContent = `## なぜ\n${t('why')}\n\n## 何を変えたか\n${t('what')}\n\n## 確かめ方\n1. ${t('how')}\n` + (g('ui').checked ? '\n## 画面（前・後）\n（写真を貼る）\n' : '') + (g('ai').checked ? '\n## AIの利用\nAIが書いた部分を、自分で読んで動作を確かめた：はい／いいえ\n' : '') + (no ? `\nCloses #${no}` : ''); }; $$(el, '[data-k]').forEach(e => e.oninput = draw); draw(); wireCopy(el); },
        desc:'<code>Closes #番号</code> を書くと、標準のブランチにマージしたとき、その Issue が閉じます。<b>「確かめ方」があると、見る人がすぐに試せます</b>。',
        prompt:'今のブランチの変更を読んで、プルリクエストの説明を書いて。なぜ・何を・確かめ方・見てほしい所の4つ。差分から分からない理由は想像で書かず、私に質問して。' },
    ]),
    { title:'ブランチの進め方', table:{ head:['やり方', '内容', '向いている場面'], rows:[
      ['GitHub フロー', 'main から短いブランチを作り、確認してすぐ main に戻す', '多くのWebアプリ、小さなチーム'],
      ['トランクベース', '全員が main に少しずつ入れ、未完成のものは隠しておく', '自動テストが十分あるチーム'],
      ['リリース用のブランチ', '公開する版ごとにブランチを残す', 'アプリのように、古い版も直すもの'],
      ['ページごとのブランチ', '担当のページごとに分ける', 'この辞典のように、互いに独立したもの'],
      ['フォーク', '自分の所に写しを作り、変更を提案する', '公開されたプロジェクトへの参加'],
    ] } },
    S('レビューの決まり', [
      T('小さく出す', 'Small changes', '1つの変更に1つの目的。<b>「ついでの直し」は別の変更に</b>します。Google の公開している手引きも、迷ったら思うより小さく、と勧めています。', 'この大きな変更を、順番に出せる小さなプルリクエストに分けて。それぞれ単独でも動き、見る人が1つの目的だけを考えればよいように。', ['最重要']),
      T('まず自分で読む', 'Self review', '人に頼む前に、差分の画面で自分の変更を最初から読みます。消し忘れ・秘密の情報・関係ない変更が見つかります。', '私の差分を、ほかの人に見せる前に確認して。消し忘れ、秘密の情報、目的と関係のない変更、テストの不足を、行の番号付きで挙げて。', ['手順']),
      T('早く返す', 'Fast response', '完璧な指摘より、<b>早い返事</b>。すぐ見られないときは「◯時に見ます」と伝えます。大きすぎるときは、分けてもらってかまいません。', null, ['約束']),
      T('CODEOWNERS', 'Code owners', '場所ごとの担当者を書くファイル。<code>.github/</code>・一番上・<code>docs/</code> の順に探され、<b>最初に見つかったものが使われます</b>。変更する先のブランチに置いてあるものが効きます。', 'このリポジトリのフォルダ構成に合わせて CODEOWNERS を作って。担当者は（ここに書く）。誰も担当していない場所があれば教えて。', ['GitHub'], { code:'*              @team-lead\n/docs/         @writer\n/src/payments/ @sakura @haru' }),
      T('自動で分かることは自動で', 'Automation', '書き方のゆれ・型・テストは自動で調べ、<b>人は「これでよいのか」を見ます</b>。くわしくは <a href="testing.html#ci">テスト辞典「CIと自動化」</a> へ。', null, ['自動化']),
      T('意見が割れたら', 'Disagreement', '3往復しても決まらなければ、<b>5分話すか、決める人（A）に聞く</b>。決まったことは、その場に書き残します。', null, ['約束']),
      T('作りかけの印', 'Draft', '下書き（Draft）のプルリクエストにすると、早い段階で方向を相談できます。', null, ['GitHub']),
    ]),
  ] });

/* ================= 7. 会議と連絡 ================= */
const MD = [['すぐ答えが要る（本番の障害など）', ['電話・通話', '決まったら文字で残す']], ['意見が割れていて、感情も絡む', ['短い通話か対面', '文字だけで続けると、こじれやすい']], ['複雑で、図が要る', ['先に1枚書いて読んでもらい、短く話す', '']], ['知らせるだけ', ['文字（チャットか掲示）', '会議にしない']], ['じっくり考えてほしい', ['文書にコメント', '期限と、ほしい返事の形を書く']], ['個人的な困りごと・注意', ['1対1', '人前で言わない']]];
TABS.push({ id:'talk', label:'会議と連絡', icon:'💬',
  intro:'連絡の失敗の多くは、内容ではなく<b>「誰が・いつまでに・何をするか」の書き忘れ</b>です。会議は、ほかの方法ではだめなときに開きます。メールや文章の書き方は <a href="ai-daily.html">AIの使い方辞典</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'その会議に使う時間', en:'Meeting cost', h:340, tags:['計算'],
        demo:'<div class="kt"><div class="tw-ctl">' + ctl([['p', '人数', 2, 15, 6], ['m', '長さ', 10, 120, 60, 5], ['w', '週の回数', 1, 5, 1]]) + '</div><div class="kt-row"><span class="kt-lbl">1年で</span><span class="tw-big tt"></span></div><div class="kt-verdict nt" style="margin-top:auto"></div></div>',
        init:(el) => { const draw = () => { const v = vals(el, { p:'人', m:'分', w:'回' }), a = M.meeting(v.p, v.m, v.w), b = M.meeting(Math.max(2, v.p - 2), Math.max(10, Math.round(v.m / 2)), v.w); $(el, '.tt').textContent = `${a.year}時間`; verdict($(el, '.nt'), '', `1回で合計 ${a.once}時間。2人減らして半分の長さにすると、1年で <b>${a.year - b.year}時間</b>が戻ります。`); }; $$(el, 'input').forEach(i => i.oninput = draw); draw(); },
        desc:'1年を50週として、全員の時間を足した数字です。<b>出なくてよい人に「あとで読む」を選んでもらう</b>だけでも減ります。',
        prompt:'この定例会議の目的・参加者・長さを見て、文字の報告で済む部分、減らせる参加者、短くできる部分を提案して。やめると困ることも書いて。会議の内容：（ここに書く）' },
      { name:'連絡の手段を選ぶ', en:'Which channel', h:330, tags:['診断'],
        demo:'<div class="kt"><div class="tw-ctl"><b>いまの状況</b><select aria-label="いまの状況"></select></div><div class="tw-list ls"></div><div class="kt-note" style="margin-top:auto">迷ったら、文字で書いて半日待つ。それでもだめなら話す。</div></div>',
        init:(el) => { const s = $(el, 'select'); s.innerHTML = opts(MD.map((x, i) => [String(i), x[0]])); const draw = () => { const x = MD[+s.value][1]; $(el, '.ls').innerHTML = `<div class="ok"><b>おすすめ</b>：${x[0]}</div>` + (x[1] ? `<div class="wr"><b>注意</b>：${x[1]}</div>` : ''); }; s.onchange = draw; draw(); },
        desc:'<b>「すぐ返事が要るか」と「話がこじれそうか」</b>の2つで、だいたい決まります。',
        prompt:'この連絡を、通話・チャット・文書のどれで伝えるのがよいか、理由と一緒に教えて。文字で送る場合の文案も作って。内容：（ここに書く）' },
      { name:'決めたことを1枚に残す', en:'Decision record', h:500, wide:true, tags:['そのまま使える','最重要'],
        demo:'<div class="kt"><div class="tw-ctl"><b>決めたこと</b><input type="text" data-k="t" value="データの保存に Supabase を使う" aria-label="決めたこと"><b>背景</b><input type="text" data-k="c" value="3人で同じデータを見たい。費用は無料の範囲で" aria-label="背景"><b>ほかの案</b><input type="text" data-k="o" value="スプレッドシート、Firebase" aria-label="ほかの案"><b>理由</b><input type="text" data-k="w" value="表の形で扱え、ログインも付けられる" aria-label="理由"><b>困ること</b><input type="text" data-k="d" value="使わない期間が続くと止まることがある" aria-label="困ること"><b>見直す時</b><input type="text" data-k="r" value="利用者が100人を超えたら" aria-label="見直す時"></div><div class="tw-code out kt-grow"></div>' + copyRow + '</div>',
        init:(el) => { const g = (k) => $(el, `[data-k=${k}]`).value || '（未記入）'; const draw = () => { $(el, '.out').textContent = `# ${g('t')}\n\n- 状態：決定\n- 背景：${g('c')}\n- 検討したほかの案：${g('o')}\n- 選んだ理由：${g('w')}\n- 引き受ける不便：${g('d')}\n- 見直すきっかけ：${g('r')}`; }; $$(el, 'input').forEach(i => i.oninput = draw); draw(); wireCopy(el); },
        desc:'ADR（設計の決定の記録）と呼ばれます。<b>あとから「なぜこうなっているの？」に答えられる</b>のが値打ちです。AIに渡すと、決めたことを勝手に覆しにくくなります。',
        prompt:'この話し合いのメモから、決定の記録を書いて。背景・ほかの案・選んだ理由・引き受ける不便・見直すきっかけを入れ、メモにないことは「記録なし」と書いて。メモ：（ここに貼る）' },
    ]),
    { title:'スクラムの会の長さ（1か月の区切りの場合の上限）', table:{ head:['会', '上限', '何をするか'], rows:[
      ['スプリントプランニング', '8時間', 'この区切りの目標と、やることを決める'],
      ['デイリースクラム', '15分（区切りの長さによらず）', '目標に向けて、今日の動きをそろえる'],
      ['スプリントレビュー', '4時間', 'できたものを見せて、次を相談する'],
      ['スプリントレトロスペクティブ', '3時間', '進め方をふりかえり、1つ変える'],
    ] }, note:'区切りが短ければ、ふつう会も短くします。目的を果たしたら、早く終わってかまいません。出典：<a href="https://scrumguides.org/" target="_blank" rel="noopener">スクラムガイド</a>（2020年版。2026年12月2日確認）' },
    S('連絡の決まり', [
      T('誰が・いつまでに・何を', 'Who / when / what', '「確認お願いします」ではなく「<b>◯さん、金曜18時までに、文言だけ見てください</b>」。', '次の連絡文を、誰が・いつまでに・何をするかが1行目で分かるように直して。（ここに貼る）', ['最重要']),
      T('結論を先に', 'Bottom line first', '最初の1行で、お願い・決定・共有のどれかを示します。経緯はその下に。', null, ['書き方']),
      T('進み具合の報告は3行', 'Status update', '<b>終わったこと・次にやること・困っていること</b>。困っていることが空なら「なし」と書きます。', '今日のコミットと Issue の動きから、終わったこと・次・困っていることの3行の報告を作って。記録にない進みは書かないで。', ['書き方']),
      T('悪い知らせほど早く', 'Bad news early', '「遅れそう」は、<b>遅れてからではなく、気づいた日に</b>。どのくらい、なぜ、どうするか、何を決めてほしいかを書きます。', '予定より遅れそうです。相手に伝える短い文を、状況・見込み・選べる案2つ・決めてほしいことの順で書いて。', ['伝え方']),
      T('議題のない会議は開かない', 'Agenda', '議題と、終わったときに決まっていてほしいことを先に書きます。議事録は<b>決定・宿題・保留</b>の3つで足ります。', null, ['会議']),
      T('質問の形', 'How to ask', 'やりたいこと・やってみたこと・起きたこと・エラー文。<b>「動きません」だけでは、答えが往復します</b>。', 'この困りごとを、ほかの人が一度で答えられる質問文にして。足りない情報は、私に聞いて。', ['書き方']),
      T('公開の場所で話す', 'Public by default', '1対1のメッセージで決めると、ほかの人が知らないままになります。個人の話を除き、<b>みんなが見える場所</b>で。', null, ['約束']),
      T('時差・生活の時間', 'Async', '夜中の送信は「返事は明日で大丈夫です」を添えるか、予約して送ります。', null, ['約束']),
    ]),
  ] });

/* ================= 8. AIと人のチーム ================= */
const JOBS = [['検索の改善', 'search.js, list.js'], ['一覧の見た目', 'list.js, style.css'], ['ログイン', 'auth.js, db.js'], ['手順書', 'README.md']];
const WHOAI = [['コードの下書き', 'AIが書き、人が確かめる', 'ok'], ['テストの下書き', 'AIが書き、人が「何を確かめているか」を見る', 'ok'], ['仕様を決める', '人が決める。AIには抜けを聞く', 'wr'], ['本番のデータを消す・変える', '人が行う。AIには手順の確認まで', 'ng'], ['main へのマージ', '人が承認する（自動テストも通す）', 'wr'], ['秘密の鍵の扱い', '人が管理し、AIに渡さない', 'ng'], ['お客さんへの返事', 'AIが下書きし、人が読んで送る', 'wr'], ['書き方の統一・整形', '自動の道具に任せる', 'ok']];
TABS.push({ id:'ai-team', label:'AIと人のチーム', icon:'🤖',
  intro:'AIが速く書くと、<b>詰まる場所が「書く」から「決める・確かめる」に移ります</b>。だれがどのAIに何を頼み、だれが責任を持って確かめるかを、チームの約束にします。AIエージェントの動かし方は <a href="ai-workflow.html#agents">AI開発の進め方「AIエージェントの使いこなし」</a> へ。',
  sections:[
    C('触って理解する', [
      { name:'どこまでAIに任せるか', en:'Delegation', h:360, wide:true, tags:['診断'],
        demo:'<div class="kt"><div class="tw-ctl"><b>仕事</b><select aria-label="仕事"></select></div><div class="kt-verdict nt"></div><div class="tw-list ls kt-grow"></div></div>',
        init:(el) => { const s = $(el, 'select'); s.innerHTML = opts(WHOAI.map((x, i) => [String(i), x[0]])); const CK = ['間違えたとき、すぐ元に戻せる', '合っているかを、人が短い時間で確かめられる', '秘密の情報や個人の情報に触れない']; $(el, '.ls').innerHTML = CK.map(c => `<label><input type="checkbox"> <span>${c}</span></label>`).join(''); const draw = () => { const x = WHOAI[+s.value], n = $$(el, '.ls input:checked').length; verdict($(el, '.nt'), { ok:'ok', wr:'warn', ng:'bad' }[x[2]], `<b>${x[1]}</b><br>下の3つのうち ${n} つに当てはまる：` + (n === 3 ? '任せやすい仕事です。' : n === 2 ? '足りない1つを、人が補います。' : '人が中心になって進めます。')); }; s.onchange = draw; $$(el, '.ls input').forEach(i => i.onchange = draw); draw(); },
        desc:'仕事の種類だけでなく、<b>「戻せるか・確かめられるか・秘密に触れないか」</b>で決めます。',
        prompt:'次の作業一覧を、「AIに任せて人が確かめる・AIは案だけ・人が行う」に分けて。理由は、戻せるか・確かめやすいか・秘密の情報に触れるかの3点で書いて。一覧：（ここに書く）' },
      { name:'同時に動かしてよい？', en:'Parallel agents', h:470, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="tw-scroll"><table class="tw-tbl"></table></div><div class="tw-list ls kt-grow"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const tb = $(el, '.tw-tbl'); tb.innerHTML = '<tr><th>頼む仕事</th><th>触るファイル（, で区切る）</th></tr>' + JOBS.map((j, i) => `<tr><td>${j[0]}</td><td><input type="text" data-i="${i}" value="${j[1]}" aria-label="${j[0]}が触るファイル"></td></tr>`).join(''); const draw = () => { const jobs = JOBS.map((j, i) => ({ name:j[0], files:[...new Set($(tb, `[data-i="${i}"]`).value.split(/[,、\s]+/).filter(Boolean))] })), ov = M.overlap(jobs), w = M.waves(jobs); $(el, '.ls').innerHTML = (ov.map(o => `<div class="ng"><b>${o[0]}</b> と <b>${o[1]}</b> が同じファイル：${o[2].map(esc).join('、')}</div>`).join('') || '<div class="ok">重なるファイルはありません。</div>') + w.map((g, i) => `<div class="ok"><b>${i + 1}回目</b>に同時：${g.join('、')}</div>`).join(''); verdict($(el, '.nt'), ov.length ? 'warn' : 'ok', ov.length ? `<b>${w.length}回</b>に分けて動かすと、同じファイルを同時に触りません。` : '4つを同時に動かしても、ファイルはぶつかりません。'); }; $$(tb, 'input').forEach(i => i.oninput = draw); draw(); },
        desc:'複数のAIを同時に動かすときは、<b>作業場所（ブランチやワークツリー）を分け、触るファイルを先に決めます</b>。ファイルが別でも、同じデータの形や関数を前提にしていれば食い違うので、つなぐ確認は必要です。',
        prompt:'次の作業を複数のAIに同時に頼みます。作業ごとに触るファイルを予想し、重ならない組に分けて、順番を決めて。共通のデータの形など、先に1つに決めておくべきことも挙げて。作業：（ここに書く）' },
      { name:'引き継ぎメモを作る', en:'Handoff note', h:490, wide:true, tags:['そのまま使える'],
        demo:'<div class="kt"><div class="tw-ctl"><b>目的</b><input type="text" data-k="g" value="商品をひらがなでも探せるようにする" aria-label="目的"><b>終わった所</b><input type="text" data-k="d" value="文字をそろえる関数とテスト" aria-label="終わった所"><b>次の1つ</b><input type="text" data-k="n" value="検索の画面から、その関数を呼ぶ" aria-label="次の1つ"><b>触らない</b><input type="text" data-k="x" value="購入の処理、データベースの形" aria-label="触らない"><b>分からない</b><input type="text" data-k="q" value="半角カナを対象にするか、まだ決まっていない" aria-label="分からない"><b>確かめ方</b><input type="text" data-k="c" value="npm test が全部通る" aria-label="確かめ方"></div><div class="tw-code out kt-grow"></div>' + copyRow + '</div>',
        init:(el) => { const g = (k) => $(el, `[data-k=${k}]`).value || '（なし）'; const draw = () => { $(el, '.out').textContent = `## 引き継ぎ\n- 目的：${g('g')}\n- 終わった所：${g('d')}\n- 次の1つ：${g('n')}\n- 触らない所：${g('x')}\n- 決まっていないこと：${g('q')}\n- 確かめ方：${g('c')}\n\n決まっていないことは、進める前に聞いてください。`; }; $$(el, 'input').forEach(i => i.oninput = draw); draw(); wireCopy(el); },
        desc:'人へも、AIの新しい会話へも、同じ形で渡せます。<b>「終わった」と「確かめた」を分けて書く</b>と、次の人が二度手間になりません。',
        prompt:'この会話の作業を、次の人（またはAIの新しい会話）に渡すメモにして。目的・終わった所・確かめた所・次の1つ・触らない所・決まっていないことを書き、確かめていないことを「終わった」に入れないで。' },
    ]),
    { title:'チームで決めておくAIの約束', table:{ head:['決めること', '例', 'なぜ'], rows:[
      ['使ってよいAI', '会社・学校が認めたものだけ', '入力した内容の扱いが違う'],
      ['入れてはいけないもの', '個人情報、秘密の鍵、公開前の資料', '外に出ると取り戻せない'],
      ['確かめる人', '頼んだ本人が読み、別の人が承認する', '「AIが書いた」は理由にならない'],
      ['書き残し', 'プルリクエストに、AIを使った部分を書く', '見る人が注意を向けられる'],
      ['共通の指示', '<code>CLAUDE.md</code> や <code>AGENTS.md</code> をリポジトリに置く', '人によって出来が変わるのを防ぐ'],
      ['1回の大きさ', '人が読み切れる量まで', '読まれない変更は、確かめていないのと同じ'],
      ['してはいけない操作', '本番への反映、データの削除、強制プッシュ', '間違いが広がる'],
    ] }, note:'会社や学校の決まりがある場合は、そちらが優先です。著作権などは <a href="licenses.html">著作権・ライセンス・AIのルール辞典</a> へ。' },
    S('いっしょに働くコツ', [
      T('責任は人に残る', 'Accountability', 'マージした人、承認した人が説明できる状態にします。<b>自分が説明できないコードは入れません</b>。', 'このプルリクエストについて、私がほかの人に説明できるか確かめたい。3つ質問して、私の答えの足りない所を教えて。', ['最重要']),
      T('指示のファイルをみんなで直す', 'Shared instructions', 'AIが同じ間違いを2回したら、<b>共通の指示ファイルに1行足す</b>。変更はレビューします。', '最近の指摘の中から、何度もくり返しているものを挙げ、共通の指示ファイルに足す文を短く書いて。', ['続け方']),
      T('AIのレビューは追加の目', 'AI review', 'AIの指摘は役に立ちますが、<b>人の承認の代わりにはしません</b>。的外れな指摘は、理由を書いて閉じます。', null, ['レビュー']),
      T('大量に作らない', 'Review capacity', '1日に読める量を超えて作ると、待ち行列が伸びるだけです。<b>作る速さを、読む速さに合わせます</b>。', '今、確認待ちの変更が◯件あります。新しく作るのを止めて、確認を早く終わらせるための順番を提案して。', ['流れ']),
      T('学ぶ機会を残す', 'Learning', '初めての人がAIにすべて任せると、直せるようになりません。<b>「説明させる・自分で直してみる」時間</b>を入れます。コードの読み方は <a href="code-reading.html">コードの読み方辞典</a> へ。', null, ['学び']),
      T('記録は人の言葉で', 'Own words', 'AIの要約を貼るだけでなく、<b>自分が何を決めたか</b>を1行足します。', null, ['記録']),
    ]),
  ] });

/* ================= 9. 困ったとき ================= */
const BUS = { '公開の作業':['さくら'], 'データの設計':['さくら', 'はる'], '画面の部品':['はる', 'なお'], '問い合わせ':['なお'], '支払いの設定':['さくら'] };
const SY = [
  ['締め切りに間に合わない', ['残りの仕事を全部書き出す', '「なくても公開できるもの」を外す', '遅らせられない道のりだけに人を集める', '相手に、早めに幅のある見込みを伝える'], '人を足すのは最後の手段（上の見本）'],
  ['1人に仕事が集まっている', ['その人しかできないことを書き出す', '1つ選んで、2人で一緒にやる', '手順書は、教わった側が書く'], '「任せる」だけでなく、時間を空けてもらう'],
  ['連絡が返ってこない', ['期限と、してほしいことを1行目に書く', '別の手段で1回だけ聞く', '「返事がなければ◯で進めます」と書く'], '責める前に、体調や忙しさを気づかう'],
  ['決まらない', ['決める人（A）を1人に', '戻せることなら、期限を決めて試す', '分からないなら、半日調べる仕事にする'], '話し合いを続けるより、小さく試す'],
  ['同じ所でぶつかる', ['よくぶつかるファイルを調べる', 'ファイルを分けるか、順番を決める', '変更を小さくして、早くマージする'], 'コンフリクトの直し方は Git 辞典へ'],
  ['言い合いになった', ['文字のやり取りをいったん止める', '1対1で、相手の困りごとを先に聞く', '決めるのは「人」でなく「次の行動」'], '難しいときは、別の人に入ってもらう'],
  ['だれもやる気が出ない', ['目的をもう一度話す', '小さく動くものを、すぐ人に見せる', '続けるかどうかを、正直に話す'], 'やめる・小さくするのも、立派な決定'],
  ['途中で人が抜けた', ['権限・鍵・支払いを確認して移す', 'できる人が0になった仕事を探す', '範囲を小さくして、約束し直す'], '抜けた人のアクセスは、その日に外す'],
];
const RETRO = [['よかった・困った・次に試す', ['続けたいこと（Keep）', '困ったこと（Problem）', '次に試すこと（Try）']], ['始める・やめる・続ける', ['始めること', 'やめること', '続けること']], ['うれしい・悲しい・腹が立つ', ['うれしかったこと', '残念だったこと', 'もやもやしたこと']]];
TABS.push({ id:'trouble', label:'困ったとき', icon:'🆘',
  intro:'うまくいかないときは、<b>人を責める前に、仕組みを1つ変えます</b>。遅れ・属人化・すれ違いの直し方と、ふりかえりのやり方です。',
  sections:[
    C('触って理解する', [
      { name:'遅れたとき、人を足すと？', en:"Brooks's law", h:440, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="tw-ctl">' + ctl([['n', 'いまの人数', 1, 10, 4], ['a', '足す人数', 0, 6, 2], ['l', '残りの仕事', 5, 300, 60, 5], ['d', '慣れるまで', 0, 30, 15], ['p', '連絡の損', 0, 10, 4]]) + '</div><div class="tw-bars bb"></div><div class="kt-verdict nt" style="margin-top:auto"></div></div>',
        init:(el) => { const draw = () => { const v = vals(el, { n:'人', a:'人', l:'人日', d:'日', p:'%' }), b = M.brooks(v.n, v.a, v.l, v.d, .5, v.p / 100), t = Math.max(b.alone, b.added); $(el, '.bb').innerHTML = bars([{ n:'このまま', w:b.alone, k:'dim', t:b.alone + '日' }, { n:`${v.a}人足す`, w:b.added, t:b.added + '日' }], t, '日'); const g = b.alone - b.added; verdict($(el, '.nt'), g > 0 ? 'ok' : g < 0 ? 'bad' : '', g > 0 ? `<b>${g}日</b>早くなります。残りが多いときは、足す意味があります。` : g < 0 ? `かえって <b>${-g}日</b>遅くなります。教える時間と連絡が増えるためです。` : '変わりません。'); }; $$(el, 'input').forEach(i => i.oninput = draw); draw(); },
        desc:'仮の計算です。慣れるまでの間、足した1人につき今いる人の時間を半日ずつ使い、連絡の損は「1人増えるごとに◯%」としました。<b>残りが少ないほど、足すと遅くなります</b>。',
        prompt:'締め切りまで◯日、残りの作業は◯です。人を足す・範囲を減らす・締め切りを延ばす・別の人に順番を入れ替えてもらう、の4つを比べて、それぞれの良い点と困る点を書いて。' },
      { name:'その人が休んだら', en:'Bus factor', h:430, tags:['体験','診断'],
        demo:'<div class="kt"><div class="tw-chk ck"></div><div class="tw-list ls kt-grow"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const ps = [...new Set(Object.values(BUS).flat())]; $(el, '.ck').innerHTML = ps.map(p => `<label><input type="checkbox" value="${p}"> ${p}が休み</label>`).join(''); const b = M.bus(BUS); const draw = () => { const gone = $$(el, '.ck input:checked').map(i => i.value), lost = b.lost(gone); $(el, '.ls').innerHTML = Object.entries(BUS).map(([k, w]) => { const l = w.filter(p => !gone.includes(p)); return `<div class="${!l.length ? 'ng' : l.length === 1 ? 'wr' : 'ok'}"><b>${k}</b>：${l.join('、') || 'できる人がいない'}</div>`; }).join(''); verdict($(el, '.nt'), lost.length ? 'bad' : 'warn', lost.length ? `止まる仕事：<b>${lost.join('、')}</b>` : `1人しかできない仕事：<b>${b.single.map(x => x[0]).join('、')}</b>。次に2人目を育てる候補です。`); }; $$(el, '.ck input').forEach(i => i.onchange = draw); draw(); },
        desc:'「何人いなくなると止まるか」をバス係数と呼びます。<b>1人しかできない仕事から、2人目を作ります</b>。パスワードや支払いの権限も数に入れます。',
        prompt:'このプロジェクトで、1人しか分からないこと・1人しか権限を持たないものを洗い出す質問を10個作って。答えをもとに、先に2人目を作るべき順番を決めて。' },
      { name:'症状から次の一手', en:'What to do next', h:420, tags:['診断'],
        demo:'<div class="kt"><div class="tw-ctl"><b>状況</b><select aria-label="状況"></select></div><div class="tw-list ls kt-grow"></div><div class="kt-verdict nt"></div></div>',
        init:(el) => { const s = $(el, 'select'); s.innerHTML = opts(SY.map((x, i) => [String(i), x[0]])); const draw = () => { const x = SY[+s.value]; $(el, '.ls').innerHTML = x[1].map((t, i) => `<div><b>${i + 1}.</b> ${t}</div>`).join(''); $(el, '.nt').innerHTML = x[2]; }; s.onchange = draw; draw(); },
        desc:'上から順に、軽いものから試します。',
        prompt:'チームで困っていることがあります：（ここに書く）。原因として考えられることを、人の性格ではなく仕組みの面から3つ挙げ、今週できる小さな対策を1つずつ提案して。' },
      { name:'ふりかえりの板', en:'Retrospective', h:560, wide:true, tags:['そのまま使える'],
        demo:'<div class="kt"><div class="kt-row a"></div><div class="tw-ctl fm"></div><div class="tw-code out kt-grow"></div>' + copyRow + '</div>',
        init:(el) => { let k = 0; const draw = () => { $(el, '.out').textContent = `# ふりかえり\n\n` + RETRO[k][1].map((h, i) => { const v = $(el, `[data-i="${i}"]`).value.split('\n').filter(x => x.trim()); return `## ${h}\n${v.length ? v.map(x => '- ' + x).join('\n') : '- '}`; }).join('\n\n') + '\n\n## 次に変えること（1つだけ）\n- 内容：\n- だれが：\n- いつ確かめる：'; }; $(el, '.a').append(seg(RETRO.map(x => x[0]), i => { k = i; $(el, '.fm').innerHTML = RETRO[i][1].map((h, j) => `<b>${h}</b><textarea data-i="${j}" aria-label="${h}"></textarea>`).join(''); $$(el, 'textarea').forEach(t => t.oninput = draw); draw(); }).el); wireCopy(el); },
        desc:'1行に1つ書きます。入力した内容はどこにも送られず、<b>ページを離れると消える</b>ので、コピーして残してください。最後に<b>変えることを1つだけ</b>選びます。',
        prompt:'ふりかえりのメモをまとめて。似た意見を集め、人の名前を出さずに書き、「次に変えること」の候補を3つ（小さくて、2週間後に確かめられるもの）出して。メモ：（ここに貼る）' },
    ]),
    S('立て直しの考え方', [
      T('責めないふりかえり', 'Blameless', '「だれが悪い」ではなく「<b>なぜ、そのときはそれが正しく見えたか</b>」を聞きます。正直に話せるほど、次に防げます。', '起きた問題のふりかえりを、責めない書き方でまとめて。起きたこと（時刻順）・影響・気づけた理由と気づけなかった理由・仕組みで防ぐ案に分けて。', ['考え方']),
      T('安心して言える', 'Psychological safety', '「分からない」「間違えた」を言っても不利にならないこと。<b>最初に言うのは、経験のある人から</b>。', null, ['考え方']),
      T('範囲を減らして公開する', 'Cut scope', '全部そろえて遅れるより、<b>小さくても動くものを先に</b>。減らしたものは消さず、次の一覧へ。', '今の一覧から、外しても利用者の目的が果たせるものを選び、外した場合の画面と説明文の直しも書いて。', ['遅れ']),
      T('障害が起きたら', 'Incident', '①影響を止める（元に戻す）②知らせる ③直す ④ふりかえる。<b>原因探しより、元に戻すのが先</b>。公開後の運用は <a href="release.html">公開・品質チェック辞典</a> へ。', null, ['手順']),
      T('権限の引っこし', 'Offboarding', '抜ける人がいるときは、GitHub・公開先・データ・支払い・ドメイン・メールの権限を一覧にして、<b>その日に移します</b>。共有していた鍵は作り直します。', 'メンバーが1人抜けます。確認すべき権限・鍵・支払い・ドメインの一覧と、移す順番、作り直すべき鍵を表にして。', ['安全']),
      T('古い約束を捨てる', 'Remove rules', '守られていない約束は、直すか消します。<b>約束は少ないほど守られます</b>。', null, ['続け方']),
      T('終わらせ方', 'Wrap up', '完成・中止のどちらでも、<b>何を作り、何が残り、どこに何があるか</b>を1枚にして終わります。費用のかかるサービスは止めます。', 'プロジェクトを終えます。残すもの・止めるサービス・消すべき個人情報・次の人への案内をまとめたチェックリストを作って。', ['終わり']),
    ]),
  ] });
// 出典・確認日・確認の程度
VD.annotate(TABS, {"CODEOWNERS": {"source": [["GitHub Docs", "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners"]], "checked": "2026年12月2日"}, "変更が重なる見込み": {"verify": "全員がばらばらにファイルを選ぶ、と仮に置いた計算です。"}, "遅れたとき、人を足すと？": {"verify": "慣れるまでの日数や連絡の損は、仮に置いた数字による計算です。"}});
})();
