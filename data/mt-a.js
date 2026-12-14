/* 会議・音声・文字起こし辞典 — A: はじめる / 録音 / 文字起こし */
(function(){
const { $, $$, esc, seg } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="mt-q" data-i="${i}"><span>${q}</span><div class="mt-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.mt-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
function checklist(el, items, msgs){
  $(el, '.ck').innerHTML = items.map(([t], i) => `<label><input type="checkbox" data-i="${i}"> ${t}</label>`).join('');
  const run = () => { const off = $$(el, '.ck input').filter(x => !x.checked).map(x => items[+x.dataset.i]), heavy = off.filter(x => x[1]);
    verdict($(el, '.res'), heavy.length ? 'bad' : off.length ? 'warn' : 'ok', heavy.length ? msgs[0](heavy[0][0], heavy.length) : off.length ? msgs[1] : msgs[2]); };
  $$(el, '.ck input').forEach(x => x.onchange = run); run();
}
window.MTX = { S, C, T, verdict, sorter, checklist };

/* ================= 1. はじめる ================= */
const WAY = [
  ['Google Meet や Teams でのオンライン会議の記録', 0, '会議の道具に入っている文字起こしやメモの機能が一番かんたんです。会社で使えるようになっているか、先に確かめます。'],
  ['会議室での対面の打ち合わせ', 1, 'スマホや録音機で録り、あとで文字起こしの道具や AI に渡します。'],
  ['取材やインタビューを、記事にする', 1, '録音して文字起こしし、AI に要点の整理を頼みます。話した人の言葉は、元の録音で確かめます。'],
  ['講演を、その場で字幕にして見せたい', 2, 'リアルタイムの字幕（ライブ キャプション）の機能を使います。'],
  ['社外の人との会議を、相手に言わずに録音して AI に渡す', 3, '録る前に伝えて、了解をもらいます。社外の情報を AI に入れてよいかも、会社の決まりを確かめます。'],
];
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'AI で会議を記録すると、<b>録音 → 文字起こし → 整える → 議事録とやること</b>の流れが、ほとんど自動になります。ただし、<b>録る前の了解</b>・<b>固有名詞のまちがい</b>・<b>決まっていないことを決まったように書く</b>の3つに気をつけます。',
  sections:[
    C('触って理解する', [
      { name:'どの方法で記録する？', en:'Choose a method', h:390, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="mt-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, WAY, ['道具の機能', '録音して後で', 'その場で字幕', '了解を取る']),
        desc:'オンライン会議なら<b>会議の道具の機能</b>、対面なら<b>録音してから文字起こし</b>、その場で見せたいなら<b>字幕</b>。どれでも、<b>録る前に参加者に伝える</b>ことが先です。Teams では、文字起こしを始めると参加者全員に知らせが出ます。',
        prompt:'来週、社内で1時間の会議がある。オンライン（Google Meet）と会議室の人がまざる。記録して議事録とやることの一覧を作るまでの手順を、使う機能と注意点も入れて教えて。' },
    ], null, true),
    S('流れ', [
      T('録音・録画', 'Record', '会議の道具の録画、またはスマホや録音機で録ります。音がよいほど、文字起こしのまちがいが減ります（次のタブ）。', null, ['最重要']),
      T('文字起こし', 'Transcribe', '声を文字にすること。会議の道具の機能、文字起こしのサービス、Whisper のような音声認識の道具があります。'),
      T('整える', 'Clean up', '「えー」「あの」を消し（ケバ取り）、話し言葉を読みやすい文にします（整文）。'),
      T('議事録・やること', 'Minutes & actions', '決まったこと・やること（担当と期限）・決まっていないことを分けてまとめます。ここを AI に頼むと速いです。', null, ['最重要']),
      T('共有と保存', 'Share', '議事録は参加者に確かめてもらってから配ります。録音と文字起こしを、いつまで残すかも決めます。'),
    ]),
  ]});

/* ================= 2. 録音 ================= */
const REC = [
  ['参加者に、録音して AI で記録することを伝えた', true],
  ['会社の決まりで、その道具に会議の中身を入れてよいか確かめた', true],
  ['マイクを、話す人の近くに置いた（遠いほど聞き取りにくい）', false],
  ['エアコンやパソコンのファンなど、音の出る物から離した', false],
  ['人が話している上から、別の人が話さないよう進め方を決めた', false],
  ['最初に、参加者の名前と、よく出る言葉（商品名など）を言った', false],
];
TABS.push({ id:'record', label:'録音', icon:'🎙',
  intro:'文字起こしのまちがいの多くは、<b>録音の悪さ</b>から来ます。AI の性能より、<b>マイクの近さ</b>と<b>声が重ならないこと</b>のほうが効きます。',
  sections:[
    C('触って理解する', [
      { name:'録る前のチェック', en:'Before recording', h:278, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="mt-chk col ck kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => checklist(el, REC, [(t, n) => `まず「${t}」を済ませます${n > 1 ? `（ほか ${n - 1} 件）` : ''}。録音の前に必要です。`, '録る準備はできました。残りを済ませると、文字起こしのまちがいが減ります。', '✓ よい録音ができる準備ができました。']),
        desc:'<b>了解と会社の決まり</b>は、録る前に必ず済ませます。音の質は、マイクを話す人に近づけるのが一番です。最初に<b>名前とよく出る言葉</b>を言っておくと、文字起こしや AI が固有名詞を拾いやすくなります。',
        prompt:null },
      { name:'どれくらいの量になる？', en:'How much text', h:300, tags:['体験'],
        demo:'<div class="kt"><div class="mt-ctl"><b>会議の長さ</b><input type="range" class="mn" min="10" max="180" step="10" value="60" aria-label="会議の長さ"><em></em><b>話す速さ</b><input type="range" class="sp" min="200" max="400" step="10" value="300" aria-label="1分あたりの字数"><em></em></div><div class="mt-est es kt-grow"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const run = () => { const m = +$(el, '.mn').value, c = +$(el, '.sp').value, r = MTC.estimate(m, c);
            $(el, '.mn').nextElementSibling.textContent = m + ' 分'; $(el, '.sp').nextElementSibling.textContent = c + ' 字/分';
            $(el, '.es').innerHTML = `<div><small>文字起こし</small><b>${r.chars.toLocaleString()} 字</b></div><div><small>A4（1200字）</small><b>${r.pages} 枚</b></div><div><small>要約の目安</small><b>${r.summary.toLocaleString()} 字</b></div>`;
            verdict($(el, '.res'), '', `話す速さは人や場面で大きく変わります（ここは目安）。<b>${r.pages} 枚</b>を全部読む人はいないので、要点だけの議事録にします。`); };
          $(el, '.mn').oninput = run; $(el, '.sp').oninput = run; run(); },
        desc:'1時間の会議の文字起こしは、A4 で十数枚になることもあります。そのままでは読まれないので、AI に<b>決まったこと・やること</b>を抜き出してもらいます。長い文字起こしは、AI に一度に渡せる量を超えることもあります。',
        prompt:null },
    ], null, true),
    S('録音の要点', [
      T('マイクの置き場所', 'Mic placement', '会議室では、机の真ん中に1つより、話す人の近くに置くほうが聞き取れます。オンラインでは、各自がイヤホンマイクを使うと、声が重なっても分かれやすくなります。', null, ['最重要']),
      T('声の重なり', 'Crosstalk', '2人が同時に話した所は、文字起こしがくずれます。大事な所は「今の決まったことを、もう一度言います」と言い直します。'),
      T('録音のファイル', 'File formats', 'スマホの録音（m4a）や mp3・wav が、多くの道具で読めます。とても長いファイルは、分けてから渡すと失敗しにくくなります。'),
      T('残す期間', 'Retention', '録音と文字起こしには、個人の発言が入っています。いつまで残し、だれが見られるかを決めておきます。'),
    ]),
  ]});

/* ================= 3. 文字起こし ================= */
const RAW = 'えー、それでは、あの、来週、来週の発表についてなんですけど、まあ、資料は田中さんが作るっていう感じで、えっと、いいですかね\nうーん、そ、それは大丈夫です。なんか、数字とかも入れてる方がいいと思うので、あの、売上の表とか\nじゃあ、それでお願いします';
TABS.push({ id:'transcribe', label:'文字起こし', icon:'✍',
  intro:'声をそのまま文字にすると、「えー」「あの」や言い直しが入り、読みにくくなります。<b>素起こし → ケバ取り → 整文</b>の3段階で、どこまで整えるかを決めます。',
  sections:[
    C('触って理解する', [
      { name:'素起こし・ケバ取り・整文', en:'Clean verbatim', h:300, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="mt-k">整え方</b><span class="s1"></span></div><textarea class="kt-in src mt-src" spellcheck="false" aria-label="文字起こし"></textarea><div class="mt-out out kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { let lv = 0; const ta = $(el, '.src'); ta.value = RAW;
          const run = () => { const r = MTC.clean(ta.value, lv); $(el, '.out').textContent = r.text;
            verdict($(el, '.res'), lv ? 'ok' : '', lv === 0 ? '<b>素起こし</b>：聞こえたとおり。言い方まで大事な取材や記録に使います。' : `<b>${lv === 1 ? 'ケバ取り' : '整文'}</b>：${r.removed} か所を直しました（${[...new Set(r.marks)].slice(0, 6).map(esc).join('・')}${r.marks.length > 6 ? ' など' : ''}）。${lv === 2 ? '話し言葉を書き言葉に近づけますが、<b>意味が変わっていないか</b>は元と見比べます。' : '意味のない声と言い直しを消します。議事録にはこれで十分なことが多いです。'}`); };
          ta.oninput = run; $(el, '.s1').replaceWith(seg(['素起こし', 'ケバ取り', '整文'], i => { lv = i; run(); }).el); },
        desc:'<b>素起こし</b>は聞こえたとおり、<b>ケバ取り</b>は「えー」「あの」や言い直しを消したもの、<b>整文</b>は話し言葉を読みやすい文に直したものです。この見本は、決まった言葉を消す・置きかえる小さな再現です。AI に頼むときも「ケバ取りまで」「整文して」のように段階で伝えます。',
        prompt:'この文字起こし（貼る）を、ケバ取りして。「えー」「あの」と言い直しだけを消して、言葉づかいや中身は変えないで。聞き取れていない所は［不明］のまま残して。' },
    ], null, true),
    S('文字起こしの要点', [
      T('固有名詞のまちがい', 'Proper nouns', '人の名前・商品名・社内の言葉は、よくまちがえます。よく出る言葉の一覧（用語集）を先に渡すか、あとで一括で置きかえます。', '次の用語集を使って、この文字起こしの固有名詞のまちがいを直して。直した所は一覧にして。（用語集を貼る）', ['最重要']),
      T('話者分け', 'Speaker diarization', '声の変わり目を見つけて「話者1」「話者2」のように分けること。名前は自動では分からないので、あとで「話者1＝田中さん」と置きかえます。'),
      T('Whisper', 'Whisper', 'OpenAI が公開している音声認識のモデル。日本語にも対応し、自分のパソコンで動かすこともできます（MIT ライセンス）。会議の中身を外に出したくないときの選択肢です。'),
      T('聞き取れない所', 'Inaudible', '[不明] や [聞き取れず] の印を残してもらいます。AI に「前後から推し量って埋めて」と頼むと、言っていないことが混ざります。'),
      T('時刻の印', 'Timestamps', '文字起こしに時刻（00:12:30 など）を付けておくと、あとで元の録音を聞き直す場所がすぐ分かります。'),
    ]),
  ]});

VD.annotate(TABS, {
  'どの方法で記録する？': { source:[['Microsoft サポート：Teams の会議のライブ文字起こし', 'https://support.microsoft.com/en-us/office/view-live-transcription-in-microsoft-teams-meetings-dc1a8f23-2e20-4684-885e-2152e06a4a8b']], checked:'2026年12月15日' },
  '話者分け': { source:[['Google Cloud：複数の話者を区別する', 'https://docs.cloud.google.com/speech-to-text/docs/multiple-voices']], checked:'2026年12月15日' },
  'Whisper': { source:[['openai/whisper（GitHub）', 'https://github.com/openai/whisper']], checked:'2026年12月15日' },
});
})();
