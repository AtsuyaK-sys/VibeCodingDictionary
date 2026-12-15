/* 創作・物語辞典 — B: 歌詞 / TRPG / 権利と頼み方 */
(function(){
const { $, $$, esc } = KIT;
const { S, C, T, verdict, sorter } = SYX;

/* ================= 4. 歌詞 ================= */
const LYRIC = 'あさの ひかりに\nめをさまして\nきみの なまえを\nよんでみるよ';
TABS.push({ id:'lyrics', label:'歌詞', icon:'🎵',
  intro:'日本語の歌詞は、文字の数ではなく<b>音の数（拍）</b>をメロディーに合わせます。「きゃ」は1つ、「っ」「ん」「ー」はそれぞれ1つと数えます。AI の歌詞は拍がずれやすいので、<b>数えて確かめます</b>。',
  sections:[
    C('触って理解する', [
      { name:'音の数を数える', en:'Count morae', h:360, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row sy-tg"><label>1行の音の数（目当て） <input class="kt-in tg" type="number" min="1" max="30" value="7"></label></div><div class="sy-ly kt-grow"><textarea class="kt-in src" spellcheck="false" aria-label="歌詞（ひらがな・カタカナ、1行に1つ）"></textarea><ol class="ct"></ol></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const ta = $(el, '.src'); ta.value = LYRIC;
          const run = () => { const tg = +$(el, '.tg').value || 0, lines = ta.value.split('\n');
            const r = lines.map(l => ({ l, ...SYC.mora(l) }));
            $(el, '.ct').innerHTML = r.map(x => !x.l.trim() ? '<li class="sp"></li>' : `<li class="${x.other ? 'warn' : x.n === tg ? 'ok' : 'bad'}"><b>${x.n}</b>${x.other ? `<small>かな以外「${esc(x.other.slice(0, 4))}」は数えていません</small>` : x.n === tg ? '' : `<small>${x.n > tg ? `${x.n - tg} 多い` : `${tg - x.n} 少ない`}</small>`}</li>`).join('');
            const used = r.filter(x => x.l.trim()), off = used.filter(x => x.n !== tg || x.other).length;
            verdict($(el, '.res'), off ? 'warn' : 'ok', off ? `${used.length} 行のうち <b>${off} 行</b>が、目当ての ${tg} 音と合いません。AI には「ひらがなで、各行 ${tg} 音に」と数を指定して頼みます。` : `✓ どの行も ${tg} 音です。`); };
          ta.oninput = run; $(el, '.tg').oninput = run; run(); },
        desc:'ひらがな・カタカナの行の音の数（拍）を数えます。小さい「ゃゅょ」などは前の字と合わせて1つ、「っ」「ん」「ー」は1つです。漢字は読み方が決まらないので数えません。AI に頼むときも、<b>ひらがなで書いてもらう</b>と数えやすくなります。',
        prompt:'次のメロディーの音の数（例：7・5・7・5）に合わせて、（テーマ）の歌詞を書いて。各行をひらがなで書き、行の終わりに音の数を（ ）で書いて。小さい「ゃゅょ」は前の字と合わせて1つ、「っ」「ん」「ー」は1つと数えて。' },
    ], null, true),
    S('歌詞の要点', [
      T('音の数で頼む', 'Specify syllables', 'AI は字数と音の数を取りちがえやすいので、「各行〇音」と頼み、できた物を数えて確かめます。', null, ['最重要']),
      T('音の数え方', 'Mora counting', '「っ」「ん」「ー」はそれぞれ1つ、小さい「ゃゅょ」は前の字と合わせて1つ、と数えるのが日本語の拍の数え方です。'),
      T('韻と言葉の音', 'Rhyme', '行の終わりの母音をそろえる案、同じ音で始まる言葉の案などを、たくさん出してもらえます。'),
      T('歌うと変わる', 'Sing it', 'メロディーによっては、1つの音に2文字のせることもあります。最後は声に出して歌って決めます。'),
    ]),
  ]});

/* ================= 5. TRPG ================= */
TABS.push({ id:'trpg', label:'TRPG', icon:'🎲',
  intro:'TRPG（テーブルトークRPG）では、AI に<b>シナリオの案</b>・<b>ゲームマスター（進行役）の手伝い</b>・<b>登場人物の役</b>を頼めます。サイコロや判定は、遊んでいるルールブックに従います。',
  sections:[
    C('触って理解する', [
      { name:'サイコロを振る', en:'Dice roller', h:290, wide:true, tags:['体験'],
        demo:'<div class="kt"><div class="kt-row sy-dc"><input class="kt-in ex" value="2d6+1" size="8" aria-label="サイコロの式"><button type="button" class="kt-btn sm go">振る</button><span class="qk"></span></div><div class="sy-roll rl kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const log = [];
          $(el, '.qk').innerHTML = ['1d6', '2d6', '3d6', '1d20', '1d100'].map(q => `<button type="button" class="kt-btn sm" data-q="${q}">${q}</button>`).join('');
          const roll = () => { const r = SYC.dice($(el, '.ex').value);
            if (!r){ verdict($(el, '.res'), 'bad', '「2d6+1」のように、<b>個数 d 面の数 + 足す数</b>で書きます。'); return; }
            log.unshift({ e:$(el, '.ex').value.trim(), r }); log.length = Math.min(log.length, 6);
            $(el, '.rl').innerHTML = log.map((x, i) => `<div class="${i ? 'old' : ''}"><code>${esc(x.e)}</code><span>${x.r.rolls.map(v => `<i>${v}</i>`).join('')}${x.r.add ? `<em>${x.r.add > 0 ? '+' : ''}${x.r.add}</em>` : ''}</span><b>${x.r.total}</b></div>`).join('');
            verdict($(el, '.res'), 'ok', `出た目の合計は <b>${r.total}</b>（この式で出るのは ${r.min}〜${r.max}）。AI に判定させず、<b>サイコロは自分たちで振る</b>と公平です。`); };
          $(el, '.go').onclick = roll; $(el, '.ex').onkeydown = (e) => { if (e.key === 'Enter') roll(); };
          $$(el, '.qk button').forEach(b => b.onclick = () => { $(el, '.ex').value = b.dataset.q; roll(); });
          roll(); },
        desc:'「2d6+1」は、6面のサイコロを2個振って1を足す、という意味です。AI は乱数を正しく振れないことがあり、都合のよい目を出しがちなので、<b>サイコロは道具で振り、結果を AI に伝えて</b>話を進めてもらいます。',
        prompt:'あなたは（ルールの名前）のゲームマスターの手伝いです。サイコロは私たちが振って結果を伝えるので、あなたは振らないで。場面の描写は3文までにして、最後に「どうしますか？」とプレイヤーに聞いて。' },
    ], null, true),
    S('TRPG の要点', [
      T('ルールブックに従う', 'Follow the rulebook', '判定のしかたや数字は、遊んでいるルールブックが正しい答えです。AI はルールを取りちがえることがあります。', null, ['最重要']),
      T('苦手な話題を先に決める', 'Session zero', '始める前に、遊ぶ人どうしで「出したくない話題」を決めておき、AI にも最初に伝えます。'),
      T('進行役の手伝い', 'GM assistant', '町の人の名前、店の品物の一覧、思いがけない出来事の表など、その場で要る物を作ってもらえます。'),
      T('記録をまとめる', 'Session log', '遊んだあと、メモを渡して「前回のあらすじ」を作ってもらうと、次の回にすぐ入れます。'),
    ]),
  ]});

/* ================= 6. 権利と頼み方 ================= */
const AIQ = [
  ['好きな作家の小説の文章を、そのまま続けて書かせて、自分の作品として出す', 1, '他人の文章をそのまま使うのは、著作権の問題になりえます。自分の言葉で書きます。'],
  ['投稿先の決まり（AI を使ったときの表示など）を、出す前に読む', 0, '投稿先やコンテストによって決まりがちがいます。'],
  ['人物の設定表を毎回 AI に渡して、口調を合わせる', 0, '長い話でも設定がぶれにくくなります。'],
  ['AI が書いた文を、読み直さずにそのまま出す', 1, '矛盾や、どこかで見た言い回しが混じることがあります。自分で読み直します。'],
  ['実在の人を、本人と分かる形で悪く書く物語を作らせる', 1, '実在の人を傷つける物は作りません。名前や設定は架空にします。'],
];
const ERRS = [
  ['どこかで見た話になる', '「ありがちな案」と「意外な案」を分けて出してもらい、作者が選ぶ。結末は自分で決める'],
  ['人物の口調がずれる', '設定の表を毎回わたし、できた文を見比べる（「登場人物」タブ）'],
  ['話が長くなると設定を忘れる', '設定の帳面（人物・場所・決まり）を作り、続きを頼むたびに渡す'],
  ['歌詞の音の数が合わない', 'ひらがなで、各行の音の数を指定して頼み、数えて確かめる'],
  ['サイコロの目を AI が決めてしまう', 'サイコロは道具で振り、結果だけを AI に伝える'],
];
TABS.push({ id:'ai', label:'権利と頼み方', icon:'🤖',
  intro:'作品を人に見せるときは、<b>他人の作品をそのまま使っていないか</b>、<b>投稿先の決まり</b>に合っているかを確かめます。AI と著作権の考え方は、文化庁がページにまとめています。',
  sections:[
    C('触って理解する', [
      { name:'その使い方、だいじょうぶ？', en:'Check your use', h:400, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="sy-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, AIQ, ['だいじょうぶ', '直したほうがよい']),
        desc:'AI と作るときも、<b>作品の責任は作者</b>にあります。他人の作品のまねになっていないか、実在の人を傷つけていないか、投稿先の決まりに合っているかを、出す前に確かめます。',
        prompt:'この原稿（貼る）を、出す前に点検して。設定の矛盾、人物の口調のずれ、どこかで見たような言い回し、実在の人や作品に似すぎている所を、場所と一緒に一覧にして。直すかどうかは私が決めます。' },
    ], null, true),
    S('権利の要点', [
      T('AI と著作権の考え方', 'AI and copyright', '文化庁が「AIと著作権について」のページで、考え方の資料をまとめています。作品を広く出す前に、目を通しておくと安心です。', null, ['最重要']),
      T('投稿先の決まり', 'Platform rules', '小説の投稿サイトやコンテストには、AI を使ったときの決まり（表示や、応募できるか）を設けている所があります。出す前に読みます。'),
      T('他人の作品をなぞらない', 'Don\'t copy', '「〇〇（作家）の文体で」「〇〇の続きを」と頼んで、そのまま出すことはしません。好きな作品からは、何が好きかを言葉にして、自分の作品に生かします。'),
    ]),
    { title:'困ったときの直し方', note:'どれも、頼み方を少し変えるだけで直ります。', table:{ head:['困ったこと', '直し方'], rows:ERRS }},
  ]});

VD.annotate(TABS, {
  'AI と著作権の考え方': { source:[['文化庁：AIと著作権について', 'https://www.bunka.go.jp/seisaku/chosakuken/aiandcopyright.html']], checked:'2026年12月15日' },
  '音の数え方': { source:[['Wikipedia：モーラ', 'https://ja.wikipedia.org/wiki/%E3%83%A2%E3%83%BC%E3%83%A9']], checked:'2026年12月15日' },
});
})();
