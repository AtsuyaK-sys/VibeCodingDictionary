/* ai-agents — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭 */
(function(){
const { $, $$, seg } = KIT, { verdict, sorter } = window.AGX, D = '2026年12月29日';
const doc = (t, p) => [`Claude Code ドキュメント（${t}）`, 'https://code.claude.com/docs/en/' + p];
const CSS = `<style>
.nx-ai-agents .kt-seg button, .nx-ai-agents .ag-qb button, .nx-ai-agents .kt-btn{ min-height:44px; min-width:44px; font-size:13px; white-space:normal; }
.nx-ai-agents-ck{ border-radius:4px; background:var(--surface); color:var(--text); }
.nx-ai-agents-ck label{ display:flex; gap:10px; align-items:center; min-height:44px; padding:6px 12px; font-size:14px; line-height:1.55; cursor:pointer; }
.nx-ai-agents-ck label + label{ border-top:1px solid var(--border); }
.nx-ai-agents-ck input{ flex:none; width:20px; height:20px; margin:0; accent-color:var(--accent); }
.nx-ai-agents .kt-verdict{ font-size:14px; line-height:1.7; }
</style>`;
const kt = (h) => CSS + `<div class="kt nx-ai-agents">${h}</div>`;
const QUIZ = kt('<div class="ag-qs qz"></div><div class="kt-verdict res" role="status"></div>');
const checks = (L) => `<div class="nx-ai-agents-ck">${L.map((x, i) => `<label><input type="checkbox" data-i="${i}"${x[2] ? ' checked' : ''}><span>${x[0]}</span></label>`).join('')}</div>`;

/* ================= しくみと基本操作 ================= */
const SPLIT = ['/clear', '/compact', '/rewind', '/btw'];
const SQ = [
  ['ログイン画面が終わった。次は、関係のない請求書の画面を作る。', 0, '作業が変わる時は、新しい会話にします。前の話が残ると、使う量も増えます。'],
  ['同じ作業の途中だが、会話が長くなって重い。', 1, '要約して空けます。「決まった事とテストの方法は残して」と、残す物を書けます。'],
  ['3つ前の頼み方がまずくて、変な方向に進んだ。', 2, 'その頼みの前まで戻して、言い方を変えます。上から直しを重ねるより早く済みます。'],
  ['作業の途中で「この関数は何？」とだけ聞きたい。', 3, 'わきで1つ聞く命令です。質問と答えは、作業の会話には残りません。'],
];
NX.add('loop', { before:'基本の操作（Claude Code）', title:'会話の区切りと、やり直し', note:'長い会話ほど、AIは前の話を見落とします。どこで区切り、どこへ戻るかを選べるようにします。', items:[
  { name:'区切り方を選ぶ', en:'Clear, compact, rewind or side question', tags:['体験','最重要'], wide:true, replay:false, demo:QUIZ, init:(el) => sorter(el, SQ, SPLIT),
    desc:'4つの場面で、どの命令が合うかを選びます。<b>作業が変わったら /clear、続けるなら /compact、まちがえたら /rewind</b>。ほかの道具でも、「新しい会話」「要約」「前に戻す」の3つは、たいてい用意されています。',
    prompt:'ここで作業を区切ります。次の会話の最初に貼る引き継ぎ文を作って。目的・決まった事・変えたファイル・残りの作業・試してだめだった方法を、合わせて15行以内で。',
    source:[doc('コマンド', 'commands'), doc('費用', 'costs')], checked:D },
  { name:'一部だけを要約する', en:'Summarize from here / up to here', tags:['文脈'],
    desc:'<code>/rewind</code> の画面では、戻すだけでなく、<b>選んだ所から後ろ、または前だけを要約</b>できます。長い調べものの部分だけを短くし、大事なやり取りはそのまま残す使い方です。ファイルは変わりません。元の文も記録に残ります。',
    prompt:'この会話の中で、もう要らない長い部分（調べものの結果や、長いログ）はどこですか。どこから先を要約すると軽くなるかと、要約に必ず残す言葉を教えて。',
    source:[doc('チェックポイント', 'checkpointing')], checked:D },
  { name:'会話を枝分かれさせる', en:'/branch', tags:['やり直し'],
    desc:'今の会話を残したまま、同じ所から別の案を試す命令です。元の会話は消えず、後から戻れます。<b>枝分かれするのは会話だけ</b>です。コードは同じフォルダのままなので、作りくらべる時は、Git のブランチかワークツリーも分けます。',
    prompt:'A案【表で見せる】とB案【カードで見せる】を作りくらべたい。会話は /branch で分けます。コードがまざらないように、Git のブランチ名と、作る順番、くらべる時に見る点を決めて。',
    source:[doc('会話の管理', 'sessions')], checked:D },
  { name:'時間のかかる命令を裏で動かす', en:'Background tasks (Ctrl+B)', tags:['時短'],
    desc:'開発用のサーバーや長いテストを、裏で動かしたまま会話を続けられます。動いている途中で <code>Ctrl + B</code> を押すと、裏に回ります。<code>/tasks</code> で一覧を見ます。<b>終わったら止める</b>ことも頼みます。残ったままだと、同じ番号のサーバーを次に始められなくなります。',
    prompt:'開発サーバーを裏で動かし、画面を開いて確かめて。終わったら、自分で始めたサーバーだけを止めて。止めた後に、残っている物がないかを一覧で見せて。',
    source:[doc('操作', 'interactive-mode'), doc('コマンド', 'commands')], checked:D },
] });

/* ================= 覚えさせる ================= */
NX.into('memory', '置き場所と道具', [
  { name:'AGENTS.md の最初の形', en:'AGENTS.md starter', tags:['ひな形'],
    desc:'いろいろなAIの道具が読む、共通の約束事のファイルです。決まった書式はなく、ふつうの Markdown です。はじめは<b>準備・動かし方・テスト・してはいけない事</b>の4つだけで足ります。AIが見れば分かる事（フォルダの一覧など）は書きません。',
    prompt:'このリポジトリを調べて、AGENTS.md を30行以内で作って。準備・動かし方・テストのコマンド・してはいけない事の4つだけ。コマンドは1つずつ本当に動かして確かめ、動かなかった物は書かないで。',
    code:'# AGENTS.md\n## 準備\n- npm install\n## 確かめ方\n- 型の点検：npm run typecheck\n- テスト1つだけ：npm test -- 名前\n## しない事\n- main に直接コミットしない\n- .env を開かない', codeLabel:'AGENTS.md',
    source:[['AGENTS.md', 'https://agents.md/'], doc('Memory', 'memory')], checked:D },
]);

/* ================= 権限と安全 ================= */
NX.add('perm', { before:'6つの権限モード', title:'場面から権限を決める', note:'「どれだけ任せるか」は、見ていられるか・こわれても困らない場所かで決まります。', items:[
  { name:'どの権限モードで始める？', en:'Permission mode chooser', tags:['体験','安全'], wide:true, replay:false,
    demo:kt('<div class="kt-lbl">何をする？</div><span class="s1"></span><div class="kt-lbl">見ていられる？</div><span class="s2"></span><div class="kt-lbl">どこで動かす？</div><span class="s3"></span><div class="kt-verdict res" role="status"></div><pre class="ag-code out"></pre>'),
    init:(el) => { let a = 1, b = 0, c = 0;
      const draw = () => { const r = $(el, '.res'); if (!r) return;
        const m = a === 0 ? ['plan', '計画だけ', '読んで計画を出すだけです。ファイルは変わりません。計画を直してから、作業に進めます。'] : b === 2 ? ['dontAsk', '聞かずに断る', '許可のルールに書いた物だけが動きます。人がいないので、「確認を待って止まる」ことも起きません。'] : a === 2 ? ['default', '毎回確認（Manual）', '本番や、消す作業は、1つずつ読んでから許可します。時間がかかっても、ここは人が見ます。'] : b === 1 ? ['auto', '自動の見張り', '見張り役のAIが、1つずつ確かめながら進めます。完全ではないので、Git で戻せる状態で始めます。'] : ['acceptEdits', '編集は自動', 'ファイルの編集は自動、ほかの命令は確認です。画面を見ながら、いっしょに作る時に向いています。'];
        verdict(r, a === 2 && b === 2 ? 'warn' : 'ok', `<b>${m[1]}（${m[0]}）</b><br>${a === 2 && b === 2 ? '消す・本番にさわる作業は、人がいない時に動かさないのが基本です。どうしても動かすなら、許可する命令を1つずつ書きます。' : m[2]}${c === 1 ? '<br>使い捨ての箱（コンテナ）の中なら、こわれても作り直せます。鍵や本物のデータは入れません。' : ''}`);
        $(el, '.out').textContent = (b === 2 ? 'claude -p "頼むこと" --permission-mode ' : 'claude --permission-mode ') + m[0]; };
      $(el, '.s1').replaceWith(seg(['調べる・計画', '作る・直す', '消す・本番'], (i) => { a = i; draw(); }, 1).el); $(el, '.s2').replaceWith(seg(['見ている', '時々見る', 'だれもいない'], (i) => { b = i; draw(); }).el); $(el, '.s3').replaceWith(seg(['ふだんのパソコン', '使い捨ての箱'], (i) => { c = i; draw(); }).el); draw(); },
    desc:'3つの質問に答えると、始める時のモードと命令が出ます。<b>迷ったら「計画だけ」から</b>始めます。確認なし（bypassPermissions）は、使い捨ての箱の中だけで使う物なので、ここでは出しません。選び方は、公式の説明をもとにした目安です。',
    prompt:'この作業【内容】を任せたい。まず読むだけで調べ、必要な命令を「確認なしでよい」「確認する」「禁止」に分けて。私がいない時に止まりそうな所も教えて。まだ何も変えないで。',
    source:[doc('権限モード', 'permission-modes')], checked:D },
  { name:'計画モードの使い方', en:'Plan mode', tags:['進め方'],
    desc:'先に読んで計画を出し、承認するまでファイルを変えないモードです。<code>/plan</code> か、Shift + Tab で入ります。<b>3つ以上のファイルが変わる時</b>に使うと、作り直しが減ります。計画で見るのは、変えるファイル・変えない物・確かめ方の3つです。',
    prompt:'/plan 【会員の退会】を足したい。変えるファイルと理由、変えない物、失敗した時の戻し方、確かめる手順を計画にして。分からない所は、作る前に質問を3つまでして。',
    source:[doc('権限モード', 'permission-modes'), doc('コマンド', 'commands')], checked:D },
  { name:'「囲い」と「承認」を分けて考える', en:'Sandbox vs approvals', tags:['共通の考え方'],
    desc:'安全の仕組みは2つあります。<b>囲い（サンドボックス）は「できる範囲」、承認は「聞くかどうか」</b>を決めます。Codex は、はじめから手元の囲いの中で動き、ネットにもつながりません。Claude Code の命令の囲いは、自分で入れます。道具を変えた時は、この2つの初めの設定を先に見ます。',
    prompt:'今使っているエージェント【名前】の、囲い（さわれるフォルダ・つなげるサイト）と承認の、今の設定を調べて。公式の説明と見くらべ、ゆるすぎる所があれば、理由つきで直す案を出して。設定はまだ変えないで。',
    source:[['Codex の承認と安全（OpenAI）', 'https://learn.chatgpt.com/docs/agent-approvals-security'], doc('サンドボックス', 'sandboxing')], checked:D },
] });

/* ================= MCP ================= */
NX.add('mcp', { before:'よく使われるつなぎ先', title:'どこに登録するかを決める', note:'MCP の登録先は3つです。だれが使うかで選びます。', items:[
  { name:'MCP の範囲を選ぶ', en:'local / project / user scope', tags:['体験'], wide:true, replay:false, demo:QUIZ,
    init:(el) => sorter(el, [
      ['このプロジェクトだけで、自分の鍵を使って試したい。', 0, '何も付けなければ local です。ほかの人にも、ほかのプロジェクトにも出ません。'],
      ['チームの全員が、同じ課題管理のサーバーを使う。', 1, 'プロジェクトの .mcp.json に入り、Git で共有されます。鍵は書かず、環境変数で渡します。'],
      ['どのプロジェクトでも使う、自分用の調べものサーバー。', 2, '自分のパソコンの、すべてのプロジェクトで使えます。'],
    ], ['local', 'project', 'user']),
    desc:'<code>--scope</code> で決めます。はじめは <b>local で試し、よければ project に上げる</b>のが安全です。project にすると、開いた人ごとに承認の画面が出ます。知らないリポジトリでこの画面が出たら、中身を読んでから許可します。',
    prompt:'【サーバー名】の MCP を、まず local の範囲で追加するコマンドを作って。鍵は環境変数で渡して。動いたのを確かめる方法と、チームで使う形（.mcp.json）に変える手順も続けて書いて。',
    code:'claude mcp add --scope project --transport http 名前 https://example.com/mcp\nclaude mcp get 名前   # つながったか確かめる', codeLabel:'ターミナル',
    source:[doc('MCP', 'mcp')], checked:D },
] });

/* ================= スキル ================= */
NX.into('skills', 'スキルの書き方と使い方', [
  { name:'説明文は「何を・いつ」の2文で書く', en:'Writing a skill description', tags:['コツ'],
    desc:'AIは、説明文（<code>description</code>）を読んで、使うかどうかを決めます。1文目に<b>何をするか</b>、2文目に<b>どんな頼み方の時に使うか</b>を書きます。人が実際に言う言葉（「変更をまとめて」「公開前の点検」）を入れると、選ばれやすくなります。',
    prompt:'.claude/skills/ のスキルの説明文を全部読んで。「何をするか」「いつ使うか」の2文になっていない物を直す案を出して。スキルごとに、使ってほしい頼み方を3つ、使ってほしくない頼み方を1つ書いて試して。',
    code:'---\nname: release-check\ndescription: 公開前の点検をして、結果を表にまとめる。「公開前に見て」「リリースの確認」と頼まれた時に使う。\n---', codeLabel:'SKILL.md の先頭',
    source:[doc('Skills', 'skills')], checked:D },
  { name:'AIに勝手に使わせない', en:'disable-model-invocation', tags:['安全'],
    desc:'公開・送信・削除のように、始める時を人が決めたい手順に付ける印です。<code>disable-model-invocation: true</code> と書くと、AIは自分からそのスキルを使いません。<b>あなたが /名前 と打った時だけ</b>動きます。',
    prompt:'スキルの中から、公開・送信・削除・支払いなど、取り消しにくい手順を含む物を探して。見つけた物に disable-model-invocation: true を付け、始める前に対象を見せて確認する1行も足して。',
    source:[doc('Skills', 'skills')], checked:D },
]);

/* ================= フック ================= */
NX.into('hooks', 'フックの決まりと注意', [
  { name:'終わらせないフックには、出口を作る', en:'stop_hook_active', tags:['注意'],
    desc:'返事の終わり（<code>Stop</code>）で「まだ終わるな」と返すフックは、止まらなくなることがあります。フックに届く <code>stop_hook_active</code> が true なら、<b>もう一度続けさせた後</b>という印です。その時は通すか、回数を数えて止めます。',
    prompt:'Stop のフックで npm test を動かし、失敗したら続けさせて。stop_hook_active を見て、続けさせるのは1回までにして。1回で通らない時は、失敗したテストの名前を報告して終わるようにして。',
    source:[doc('Hooks', 'hooks')], checked:D },
]);

/* ================= サブエージェント ================= */
const BRIEF = [['目的（何のために調べるか）', '目的：退会の機能を足す前に、会員の情報を使っている所を知りたい。', true], ['範囲（どこを見るか）', '範囲：src/ と api/。node_modules と dist は見ない。'], ['しない事', 'しない事：ファイルを変えない。直す案も書かない。'], ['もう分かっている事', '分かっている事：表示は src/profile/ にある。そこは調べなくてよい。'], ['返す形', '返す形：ファイル名・行・使い方の表。20行まで。最後に、見つからなかった所を書く。']];
NX.add('subagents', { before:'任せ方のコツ', title:'依頼の書き方と、分け方', note:'助手は、あなたとの会話を知りません。渡した文だけが、助手の知っている全部です。', items:[
  { name:'助手への依頼文を組み立てる', en:'Subagent brief builder', tags:['体験','テンプレ'], wide:true, replay:false,
    demo:kt(`${checks(BRIEF)}<pre class="ag-code out"></pre><div class="kt-verdict res" role="status"></div>`),
    init:(el) => { const MISS = ['何が大事かを選べず、関係の無い物まで返ってきます。', '全部のファイルを読みに行き、時間と費用がかかります。', '調べるだけのはずが、直してしまうことがあります。', 'もう知っている事を、もう一度調べます。', '長い感想が返ってきて、結局あなたの会話が重くなります。'];
      const draw = () => { const on = $$(el, 'input').map((c) => c.checked), i = [0, 4, 1, 2, 3].find((k) => !on[k]); $(el, '.out').textContent = BRIEF.filter((_, k) => on[k]).map((b) => b[1]).join('\n') || '（まだ何も書いていません）';
        verdict($(el, '.res'), i === undefined ? 'ok' : 'warn', i === undefined ? '<b>5つそろいました</b>。このまま渡せます。' : `<b>次に足す物：${BRIEF[i][0]}</b><br>無いと、${MISS[i]}`); };
      $$(el, 'input').forEach((c) => c.onchange = draw); draw(); },
    desc:'印を付けると、依頼文に1行ずつ足されます。まず<b>目的と返す形</b>、次に範囲を書きます。どの道具の助手でも、別の人に頼む時でも使える形です。文は「会員の退会」を例にした見本です。',
    prompt:'サブエージェントに【調べたい事】を任せたい。目的・範囲・しない事・分かっている事・返す形の5つを入れた依頼文を書いて。書いたら私に見せて、よければそのまま任せて。',
    source:[doc('Subagents', 'sub-agents')], checked:D },
  { name:'助手に別のコピーで作業させる', en:'isolation: worktree', tags:['並行'],
    desc:'助手の設定に <code>isolation: worktree</code> と書くと、リポジトリの<b>一時的な別のコピー</b>の中で動きます。何人かの助手が同時に書きかえても、ぶつかりません。コピーは、はじめの設定では main などの<b>既定のブランチ</b>から作られます。まだコミットしていない変更は入らないので、先にコミットします。',
    prompt:'3つの画面の直しを、別々のサブエージェントに同時に任せて。それぞれ isolation: worktree で動かし、同じファイルをさわる物があれば先に教えて。終わったら、差分の要点と確かめた方法を1つの表にして。',
    source:[doc('Subagents', 'sub-agents'), doc('Worktrees', 'worktrees')], checked:D },
  { name:'助手の動く回数に上限を付ける', en:'maxTurns', tags:['費用'],
    desc:'助手の設定の <code>maxTurns</code> で、くり返す回数の上限を決められます。上限に来ると止まり、そこまでの結果が<b>途中の印つき</b>で返ります。見つからない物を探し続けるような、費用のむだを防げます。',
    prompt:'.claude/agents/ の助手の設定を見て、調べもの役に maxTurns を付けて。いつもの作業に足りる回数を理由つきで決め、上限で止まった時は「分かった事」と「残り」を返すように書いて。',
    source:[doc('Subagents', 'sub-agents')], checked:D },
  { name:'ワークツリーに .env を持っていく', en:'.worktreeinclude', tags:['よくある困り事'],
    desc:'新しいワークツリーには、Git に入れていないファイル（<code>.env</code> など）が入りません。そのため、アプリが動かないことがあります。<code>.worktreeinclude</code> に名前を書いておくと、自動で写されます。<b>本番の鍵は書かず</b>、開発用だけにします。',
    prompt:'ワークツリーでアプリを動かすのに要る、Git に入れていないファイルを調べて。開発用の物だけを .worktreeinclude に書き、本番の鍵が入っている物は外して理由を教えて。新しいワークツリーで動くかも確かめて。',
    code:'.env\n.env.local', codeLabel:'.worktreeinclude',
    source:[doc('Worktrees', 'worktrees')], checked:D },
  { name:'たくさんの会話を1つの画面で見る', en:'claude agents (agent view)', tags:['並行'],
    desc:'<code>claude agents</code> で、裏で動く会話の一覧が開きます。動いている物・返事を待っている物・終わった物が分かれて出ます。<b>まだお試し（research preview）の機能</b>なので、画面やキーは変わることがあります。同時に進める数は、自分が差分を読める数までにします。',
    prompt:'今日の作業を、同時に進めてよい物と、順番に進める物に分けて。同じファイルをさわる物は順番に。同時は3つまでにして、それぞれの依頼文と、終わったと言える条件を書いて。',
    source:[doc('Agent view', 'agent-view')], checked:D },
] });

/* ================= 自動で動かす ================= */
const GOAL = [['テストが全部通る（npm test）', 'npm test がすべて通る', true], ['型の点検でエラーが無い', 'npm run typecheck のエラーが0件'], ['変えてよい場所を決める', 'src/billing/ の外のファイルは変えていない'], ['回数の上限を付ける', '20回やり直してもだめなら、そこで止めて報告する']];
NX.add('auto', { before:'決まった時間に動かす', title:'終わるまで続けさせる・止める', note:'続けさせる時は、「終わりの条件」と「あきらめる条件」を必ず組にします。', items:[
  { name:'終わりの条件を組み立てる', en:'/goal condition builder', tags:['体験','最重要'], wide:true, replay:false,
    demo:kt(`${checks(GOAL)}<pre class="ag-code out"></pre><div class="kt-verdict res" role="status"></div>`),
    init:(el) => { const draw = () => { const on = $$(el, 'input').map((c) => c.checked), t = GOAL.filter((_, i) => on[i]).map((g) => g[1]); $(el, '.out').textContent = t.length ? '/goal ' + t.join('。') + '。' : '/goal いい感じに直す';
        const w = !on[0] && !on[1] ? ['bad', '確かめられる条件がありません', '「いい感じ」では、終わったかどうかをだれも決められません。命令の結果で分かる条件を入れます。'] : !on[3] ? ['warn', 'あきらめる条件がありません', '解けない問題だと、費用がかかり続けます。回数か時間の上限を足します。'] : !on[2] ? ['warn', '範囲がありません', 'テストを通すために、テストの方を書きかえることがあります。さわってよい場所を決めます。'] : ['ok', 'このまま使えます', '終わり・範囲・上限がそろいました。始める前に、コミットしておきます。'];
        verdict($(el, '.res'), w[0], `<b>${w[1]}</b><br>${w[2]}`); };
      $$(el, 'input').forEach((c) => c.onchange = draw); draw(); },
    desc:'<code>/goal</code> は、条件に合うまで作業を続けさせる命令です。1回終わるたびに、<b>別のモデルが条件に合ったかを見ます</b>。命令の結果で分かる条件・さわってよい範囲・回数の上限の3つを入れます。数字は見本です。',
    prompt:'/goal npm test がすべて通り、npm run typecheck のエラーが0件。src/billing/ の外は変えない。テストを消したり、ゆるめたりしない。20回やり直してもだめなら、原因の見当を書いて止まる。',
    source:[doc('Goal', 'goal')], checked:D },
  { name:'くり返し（/loop）の止め方', en:'Stopping a loop', tags:['止め方'],
    desc:'<code>/loop</code> は、2つの形で止め方がちがいます。AIが間を決める形は、待っている間に <b>Esc</b> で止まります。<code>/loop 5m</code> のように<b>間を決めた形は、Esc では止まりません</b>。「見張りをやめて」と頼んで取り消します。',
    prompt:'/loop 10m 公開の作業が終わったかを見て。終わったら、結果を1行で知らせて、このくり返しを自分で取り消して。失敗していたら、直さずに、原因の行だけを見せて。',
    source:[doc('Scheduled tasks', 'scheduled-tasks')], checked:D },
  { name:'無人の時は、回数にも上限を付ける', en:'--max-turns', tags:['費用'],
    desc:'<code>claude -p</code> には、くり返しの回数の上限がはじめから付いていません。<code>--max-turns</code> で回数、<code>--max-budget-usd</code> で金額の上限を付けます。金額は手元での見積もりなので、本当の請求とは少しずれます。<b>両方を付ける</b>と安心です。',
    prompt:'CI で動かしている claude -p のコマンドを調べて。--max-turns と --max-budget-usd が無い物に、今までの実行の記録から決めた上限を足して。上限で止まった時に、失敗として分かるようにして。',
    code:'claude -p "型のエラーを直して" --max-turns 15 --max-budget-usd 2 \\\n  --allowedTools "Read,Edit,Bash(npm run typecheck)"', codeLabel:'ターミナル',
    source:[doc('CLI', 'cli-reference')], checked:D },
  { name:'知らないリポジトリでは、無人で動かさない', en:'Untrusted repos and claude -p', tags:['安全'],
    desc:'<code>claude -p</code> は、「このフォルダを信じるか」の画面を出しません。リポジトリに入っている<b>フックや MCP のサーバーが、そのまま動きます</b>。人からもらった物は、先に <code>.claude/</code> と <code>.mcp.json</code> を読みます。<code>--bare</code> を付けると、これらを読みこまずに動きます。',
    prompt:'このリポジトリを無人で動かす前に点検して。.claude/settings.json のフック、.mcp.json のサーバー、AGENTS.md と CLAUDE.md の中の命令を読み、何を実行し、どこへ通信するかを表にして。実行はまだしないで。',
    source:[doc('Run programmatically', 'headless')], checked:D },
] });
})();
