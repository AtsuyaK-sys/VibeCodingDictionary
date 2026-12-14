/* 会議・音声・文字起こし辞典 — B: 議事録とやること / 読み上げ / 会議の道具 / AI に頼む */
(function(){
const { $, $$, esc, seg } = KIT;
const { S, C, T, verdict, sorter } = MTX;

/* ================= 4. 議事録とやること ================= */
const MIN0 = '資料は田中さんが金曜日までに作ります。\n私がお客さまに連絡します。\n予算については、いい感じに検討します。\n次回の会議で佐藤課長が決めます。\n売上の表は、鈴木さんが来週中に直します。';
TABS.push({ id:'minutes', label:'議事録とやること', icon:'✅',
  intro:'議事録でいちばん大事なのは<b>やること</b>です。<b>だれが・何を・いつまでに</b>の3つがそろっていないと、会議のあとに何も進みません。AI がまとめた一覧も、この3つで確かめます。',
  sections:[
    C('触って理解する', [
      { name:'担当と期限の抜けを探す', en:'Action items', h:410, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><textarea class="kt-in src mt-src2" spellcheck="false" aria-label="会議で決まったこと"></textarea><div class="mt-act ac kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const ta = $(el, '.src'); ta.value = MIN0;
          const run = () => { const a = MTC.actions(ta.value);
            $(el, '.ac').innerHTML = a.length ? `<table><thead><tr><th>やること</th><th>だれが</th><th>いつまで</th></tr></thead><tbody>${a.map(x => `<tr class="${x.miss.length ? 'miss' : ''}"><td>${esc(x.text)}${x.miss.includes('中身があいまい') ? '<em>中身があいまい</em>' : ''}</td><td>${x.who && !/？/.test(x.who) ? esc(x.who) : '<b>？</b>'}</td><td>${x.when ? esc(x.when) : '<b>？</b>'}</td></tr>`).join('')}</tbody></table>` : '<p>「〜します」のような、やることの文が見つかりません。</p>';
            const bad = a.filter(x => x.miss.length).length;
            verdict($(el, '.res'), bad ? 'warn' : a.length ? 'ok' : '', bad ? `${a.length} 件のうち <b>${bad} 件</b>に抜けがあります。会議の終わりに「だれが・いつまでに」をその場で決めます。「私が」は、文字起こしではだれか分からなくなります。` : a.length ? '✓ どのやることにも、担当と期限があります。' : ''); };
          ta.oninput = run; run(); },
        desc:'この見本は、「〜します」で終わる文を「やること」として拾い、<b>人の名前</b>と<b>期限の言葉</b>を探す小さな再現です。AI の議事録でも同じ抜けが起きます。とくに<b>「私が」</b>は、文字起こしになるとだれのことか分からなくなるので、名前に直します。',
        prompt:'この文字起こし（貼る）から議事録を作って。「決まったこと」「やること（だれが・何を・いつまでに）」「決まっていないこと」に分けて。担当や期限が話に出ていない所は〈未定〉と書き、作らないで。' },
    ], null, true),
    { title:'議事録の形', note:'会社に決まった形があれば、それに合わせて AI に頼みます。', table:{ head:['見出し', '書くこと'], rows:[
      ['会議名・日時・参加者', '欠席の人も書くと、あとで共有する相手が分かる'],
      ['決まったこと', '言い切りの文で。「〜で進める」'],
      ['やること', 'だれが・何を・いつまでに。1行に1つ'],
      ['決まっていないこと', '次に決める日と、決める人'],
      ['話し合いの要点', '決まった理由。長くしない'],
    ]}},
    S('議事録の要点', [
      T('決まっていないことを分ける', 'Open questions', 'AI は、話し合っただけのことを「決まった」と書いてしまうことがあります。「決まった／決まっていない」を分けて書いてもらい、参加者に確かめます。', null, ['最重要']),
      T('発言をまとめすぎない', 'Attribution', '「Aさんは反対した」のような、人の意見のまとめは、本人が読むと気になる所です。大事な発言は、元の文字起こしで確かめます。'),
      T('配る前に確かめる', 'Review', '議事録は、司会や決めた人に見てもらってから配ります。AI のまとめは下書きです。'),
      T('やることを道具に移す', 'Task tools', 'やることの一覧は、タスクの管理の道具（Issue・カンバンなど）に移すと、忘れられません（<a href="teamwork.html">チーム開発・プロジェクト管理辞典</a>）。'),
    ]),
  ]});

/* ================= 5. 読み上げ ================= */
const SAY = '本日の会議で決まったことをお知らせします。資料は、田中さんが金曜日までに作ります。';
TABS.push({ id:'voice', label:'読み上げ', icon:'🔊',
  intro:'文字を声にする<b>音声合成</b>（読み上げ）は、動画のナレーション・お知らせ・目の不自由な人への情報で使われます。ブラウザにも、読み上げの機能が入っています。',
  sections:[
    C('触って理解する', [
      { name:'ブラウザで読み上げる', en:'Speech synthesis', h:330, wide:true, tags:['体験','音が出ます'],
        demo:'<div class="kt"><textarea class="kt-in src mt-say" aria-label="読み上げる文"></textarea><div class="mt-ctl"><b>速さ</b><input type="range" class="rt" min="0.5" max="2" step="0.1" value="1" aria-label="読み上げの速さ"><em></em></div><div class="kt-row mt-say-b"><button type="button" class="kt-btn go">▶ 読み上げる</button><button type="button" class="kt-btn sm st">止める</button><select class="kt-in vc" aria-label="声"></select></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const ta = $(el, '.src'); ta.value = SAY; const ss = window.speechSynthesis, rt = $(el, '.rt'), vc = $(el, '.vc');
          rt.oninput = () => rt.nextElementSibling.textContent = (+rt.value).toFixed(1) + ' 倍'; rt.oninput();
          if (!ss){ verdict($(el, '.res'), 'warn', 'このブラウザでは、読み上げの機能が使えません。'); $(el, '.go').disabled = true; return; }
          const fill = () => { const vs = ss.getVoices().filter(v => /^ja/i.test(v.lang)); vc.innerHTML = vs.length ? vs.map((v, i) => `<option value="${i}">${esc(v.name)}</option>`).join('') : '<option>（日本語の声が見つかりません）</option>'; vc._v = vs; };
          fill(); ss.addEventListener && ss.addEventListener('voiceschanged', fill);
          verdict($(el, '.res'), '', '声の種類と聞こえ方は、使っているパソコンやスマホで変わります。');
          $(el, '.go').onclick = () => { ss.cancel(); const u = new SpeechSynthesisUtterance(ta.value); u.lang = 'ja-JP'; u.rate = +rt.value; const v = (vc._v || [])[+vc.value]; if (v) u.voice = v;
            u.onend = () => verdict($(el, '.res'), 'ok', '✓ 読み終えました。「金曜日」「田中さん」などの読みがおかしければ、ひらがなに書きかえると直ります。'); u.onerror = () => verdict($(el, '.res'), 'warn', '読み上げが止まりました。');
            verdict($(el, '.res'), '', '読み上げ中…'); ss.speak(u); };
          $(el, '.st').onclick = () => ss.cancel(); },
        desc:'ブラウザの <b>Web Speech API</b> の読み上げを使っています。速さは 1 がふつうです。読みまちがえやすい言葉（人の名前・数字・英語）は、<b>ひらがなに書きかえる</b>と直ります。ナレーションを作るときは、AI に「読み上げ用の原稿にして」と頼むと、読みやすい文になります。',
        prompt:'この文章（貼る）を、読み上げ用の原稿にして。1文を短く、数字や英語は読み方が分かる書き方（ひらがな・カタカナ）にして、間を取る所に「、」を入れて。' },
    ], null, true),
    S('声の要点', [
      T('人の声をまねる', 'Voice cloning', '短い録音から、その人そっくりの声を作れる道具があります。本人の<b>はっきりした了解</b>なしに作るのは、多くのサービスの決まりで禁止されていて、なりすましや詐欺にも使われます。', null, ['最重要']),
      T('合成の声だと伝える', 'Disclosure', '動画やお知らせで合成の声を使うときは、「音声は合成です」と書くと、見る人をまどわせません。'),
      T('字幕との組み合わせ', 'Captions', '読み上げだけでなく字幕も付けると、音を出せない場所の人や、耳の不自由な人にも伝わります（<a href="accessibility.html">アクセシビリティ辞典</a>）。'),
      T('通訳と翻訳', 'Interpretation', '会議の道具には、話した言葉をほかの言語の字幕にする機能もあります。大事な話は、その言語が分かる人に確かめてもらいます。'),
    ]),
  ]});

/* ================= 6. 会議の道具 ================= */
const TOOLS = [
  ['Google Meet', 'Gemini の「Take notes for me」（自動でメモを取る機能）で、メモを Google ドキュメントにまとめる。文字起こしは、主催者の Google ドライブの「Google Meet」フォルダに保存。どちらも日本語に対応。'],
  ['Zoom', 'AI Companion の「会議の要約」で、主催者が要約を作れる。要約はメールで届き、参加者にも共有できる。'],
  ['Microsoft Teams', 'ライブ文字起こし。始めると、参加者全員に「文字起こし中」の知らせが出る。日本語に対応。'],
  ['録音して文字起こし', 'スマホの録音を、文字起こしのサービスや AI に渡す。対面の会議・取材向き。'],
  ['自分のパソコンで', 'Whisper などを自分のパソコンで動かす。中身を外に出さずに済むが、準備と性能のよいパソコンが要る。'],
];
TABS.push({ id:'tools', label:'会議の道具', icon:'🧰',
  intro:'よく使う会議の道具には、<b>文字起こしや要約の機能</b>が入っています。使えるかどうかは、契約の種類や管理者の設定で変わるので、会社の担当に確かめます。',
  sections:[
    { title:'道具ごとの機能', note:'機能の名前や使える契約は、よく変わります。使う前に、それぞれの公式のヘルプで確かめます。', table:{ head:['道具', 'できること'], rows:TOOLS }},
    S('道具の要点', [
      T('管理者の設定', 'Admin settings', '会社のアカウントでは、文字起こしや AI の機能を、管理者が止めていることがあります。使えないときは、自分で別の道具を探さずに、担当に聞きます。', null, ['最重要']),
      T('だれに見えるか', 'Who can see', '自動のメモや要約は、主催者だけに届くか、参加者全員に届くかが道具と設定で変わります。社外の人がいる会議では、とくに気をつけます。'),
      T('会議の外の AI に渡す', 'Other AI tools', '文字起こしを ChatGPT や Claude などに貼って議事録にするときは、会社がその道具に会議の中身を入れることを許しているかを確かめます（<a href="ai-daily.html">AIの使い方辞典</a>の安全とツール選び）。'),
    ]),
  ]});

/* ================= 7. AI に頼む ================= */
const AIQ = [
  ['AI の議事録に「予算は100万円で決定」とあるが、録音では「100万円くらいかな」と言っていた', 1, '話し合っただけのことを「決まった」と書いています。元の録音で確かめ、決まっていないことに移します。'],
  ['文字起こしの「さとうさん」を、用語集の「佐藤さん」に一括で直した', 0, '固有名詞は、用語集でそろえるのが確実です。'],
  ['聞き取れなかった所を、AI が前後から推し量って埋めた', 1, '言っていないことが混ざります。［不明］のまま残してもらいます。'],
  ['やることの一覧を、担当と期限の列がある表で出してもらった', 0, 'だれが・何を・いつまでに、がそろっているかを一目で確かめられます。'],
];
const ERRS = [
  ['固有名詞が、ちがう漢字や言葉になる', '用語集を先に渡す／会議の最初に名前と言葉を言う／あとで一括で置きかえる。'],
  ['同じ話が何度も出る、長すぎる', '文字起こしをそのまま渡している。「決まったこと・やること・決まっていないこと」に分けてと頼みます。'],
  ['途中から要約がない', '長すぎて AI が一度に読めなかった。30分ごとなどに分けて渡し、最後にまとめてもらいます。'],
  ['話者がまちがっている', '声が重なった・似た声。大事な発言は、元の録音を聞いて確かめます。'],
  ['文字起こしの機能が見つからない', '契約や管理者の設定で使えない。会社の担当に確かめます。'],
];
TABS.push({ id:'ai', label:'AI に頼む', icon:'🤖',
  intro:'会議の記録は、AI がいちばん時間を減らせる仕事の1つです。そのぶん、<b>まちがいがそのまま配られる</b>こともあります。<b>決まったこと・やること・固有名詞</b>の3つは、人が確かめます。',
  sections:[
    C('触って理解する', [
      { name:'その議事録、そのまま配る？', en:'Check AI minutes', h:320, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="mt-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, AIQ, ['そのまま使う', '確かめて直す']),
        desc:'頼むときは、<b>参加者の名前・用語集・議事録の形・「作らないで〈未定〉と書く」</b>の4つを伝えます。できあがったら、決まったことと、やることの担当と期限を、元の録音か参加者に確かめます。',
        prompt:'次の会議の文字起こし（貼る）から議事録を作って。参加者は（名前）、用語集は（貼る）。形は「決まったこと・やること（担当・期限）・決まっていないこと・要点」。話に出ていないことは作らず〈未定〉と書いて。' },
    ], null, true),
    { title:'よくあるつまずき', note:'まちがいの多くは、録音の質と、AI に渡す前の準備で防げます。', table:{ head:['出たこと', 'よくある原因と直し方'], rows:ERRS }},
    S('頼み方', [
      T('形を決めて渡す', 'Template', '毎回同じ形の議事録になるよう、見出しの並びを決めて渡します。会社のひな形があれば、それを貼ります。', null, ['最重要']),
      T('用語集を育てる', 'Glossary', '直した固有名詞を用語集に足していくと、次の会議の記録がどんどん正確になります。'),
      T('配る相手に合わせる', 'Audience', '参加者向けの細かい議事録と、上司向けの3行の要約は別に作ってもらいます（<a href="documents.html">文書・資料・図解づくり辞典</a>）。'),
    ]),
  ]});

VD.annotate(TABS, {
  'ブラウザで読み上げる': { source:[['MDN：SpeechSynthesis', 'https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis'], ['MDN：SpeechSynthesisUtterance.rate', 'https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisUtterance/rate']], checked:'2026年12月15日' },
  '人の声をまねる': { source:[['ElevenLabs Prohibited Use Policy', 'https://elevenlabs.io/use-policy']], checked:'2026年12月15日' },
});
})();
