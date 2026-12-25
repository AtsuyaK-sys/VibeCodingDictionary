/* AIでできること地図 — A: やりたいことから探す / 仕事の地図 / 任せ方 */
(function(){
const { $, $$, esc } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
const href = (file, tab) => file + (tab ? '#' + tab : '');
window.MPX = { S, C, T, verdict, href };

/* ================= 1. やりたいことから探す ================= */
const EX = ['議事録', '英語の単語', 'メールの返信', 'エクセルの関数', '旅行', '小説', '写真の文字'];
TABS.push({ id:'start', label:'探す', icon:'▶',
  intro:'このページは、<b>AI でできる仕事の地図</b>です。やりたいことを短い言葉で書くと、近い仕事と、<b>くわしく書いてある辞典のタブ</b>を探します。',
  sections:[
    C('触って理解する', [
      { name:'やりたいことから探す', en:'Find a task', h:380, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row mp-q"><input class="kt-in kt-grow q" value="画像" aria-label="やりたいこと"></div><div class="mp-ex ex"></div><ol class="mp-hit hit kt-grow kt-scroll"></ol><div class="kt-verdict res"></div></div>',
        init:(el) => { const q = $(el, '.q');
          $(el, '.ex').innerHTML = EX.map(w => `<button type="button" class="kt-btn sm">${esc(w)}</button>`).join('');
          const run = () => { const r = MPC.find(q.value, 5);
            $(el, '.hit').innerHTML = r.map(x => `<li><a href="${MPX.href(x.file, x.tab)}"><b>${esc(x.task)}</b><small>${esc(x.cat)}</small><span>${esc(x.dict)} →</span></a></li>`).join('');
            verdict($(el, '.res'), r.length ? 'ok' : q.value.trim() ? 'warn' : '', r.length ? `<b>${r.length} 件</b>見つかりました。押すと、その辞典のタブが開きます。` : q.value.trim() ? '見つかりませんでした。「メール」「表」「写真」のように、短い言葉で探します。「地図」のタブで、全体から探すこともできます。' : 'やりたいことを書くか、下の例を押します。'); };
          $$(el, '.ex button').forEach(b => b.onclick = () => { q.value = b.textContent; run(); });
          q.oninput = run; run(); },
        desc:'この地図に入っている 30 あまりの仕事から、言葉が近い物を探します（言葉が合うかどうかだけを見る、小さなしくみです）。見つからないときは、<b>短い言葉</b>で探すか、「地図」のタブで全体を見ます。',
        prompt:'私は（仕事・立場）です。ふだん（よくやる作業）に時間がかかっています。この中で、AI に手伝ってもらえそうな所を3つ挙げて、それぞれ最初の1回の頼み方の例も書いて。' },
    ], null, true),
    S('この地図の使い方', [
      T('仕事から探す', 'Start from the task', '「AI で何ができるか」より、「自分が時間を使っている仕事は何か」から考えると、役に立つ使い方が見つかります。', null, ['最重要']),
      T('辞典のタブに飛ぶ', 'Jump to details', '見つけた仕事を押すと、くわしい辞典のタブが開きます。どの辞典にも、試せる見本と「AIへの指示例」があります。'),
      T('はじめての人は', 'If you are new', '<a href="ai-daily.html">AIの使い方辞典</a>の「考え方の全体像」から読むと、どの仕事にも共通する考え方が分かります。'),
      T('アプリを作りたい人は', 'Build apps', 'AI と一緒にアプリやサイトを作るなら、<a href="start.html">はじめてガイド</a>から始めます。'),
    ]),
  ]});

/* ================= 2. 仕事の地図 ================= */
TABS.push({ id:'map', label:'地図', icon:'🗺',
  intro:'AI でできる仕事を、<b>11 の分野</b>に分けました。分野ごとの仕事を押すと、くわしい辞典のタブが開きます。',
  sections:[
    C('触って理解する', [
      { name:'AI でできる仕事の地図', en:'Task map', h:535, wide:true, tags:['一覧','最重要'],
        demo:'<div class="kt"><div class="mp-map mp kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => {
          $(el, '.mp').innerHTML = MPC.CATS.map((c, ci) => `<section><h4 class="mp-h">${esc(c)}</h4><ul>${MPC.TASKS.filter(t => t[2] === ci).map(t => `<li><a href="${MPX.href(t[3], t[4])}">${esc(t[0])}</a></li>`).join('')}</ul></section>`).join('');
          verdict($(el, '.res'), 'ok', `<b>${MPC.CATS.length} 分野・${MPC.TASKS.length} の仕事</b>です。どれも、くわしい辞典のタブにつながっています。`); },
        desc:'書く・読む・学ぶ・会議・画像・表・事務・企画・作品・暮らし、そしてアプリづくり。どの分野でも、<b>AI に下書きや案を出してもらい、人が確かめて決める</b>という形は同じです。',
        prompt:'次の仕事の一覧（貼る）を、AI に頼める所と、人がやる所に分けて表にして。AI に頼める所には、頼み方の例を1行ずつ付けて。' },
    ], null, true),
    S('分野ごとの辞典', [
      T('書く・まとめる', 'Writing', '<a href="ai-daily.html#write">AIの使い方辞典</a>・<a href="documents.html">文書・資料・図解づくり辞典</a>'),
      T('読む・調べる', 'Reading & research', '<a href="research.html">調べもの・リサーチ辞典</a>・<a href="images.html">画像の読み取り・編集辞典</a>'),
      T('学ぶ', 'Learning', '<a href="learning.html">学習・語学辞典</a>'),
      T('話す・会議', 'Meetings', '<a href="meetings.html">会議・音声・文字起こし辞典</a>'),
      T('画像・動画', 'Images & video', '<a href="image-prompts.html">画像・イラスト表現辞典</a>・<a href="video.html">動画制作辞典</a>・<a href="images.html">画像の読み取り・編集辞典</a>'),
      T('表・数字', 'Numbers', '<a href="spreadsheet.html">スプレッドシート・Excel辞典</a>・<a href="data-analysis.html">データ分析・統計の基本辞典</a>'),
      T('段取り・事務', 'Admin', '<a href="admin.html">事務・段取り辞典</a>'),
      T('考える・企画', 'Ideas', '<a href="ideas.html">発想・企画・壁打ち辞典</a>'),
      T('作品づくり', 'Creative', '<a href="stories.html">創作・物語辞典</a>'),
      T('暮らし', 'Everyday life', '<a href="life.html">暮らしの用事辞典</a>'),
    ]),
  ]});

/* ================= 3. 任せ方 ================= */
const TRUST = [
  ['会議の録音を文字に起こす', 1, '下書きとしては速いですが、名前や数字は聞き直して確かめます。'],
  ['メールの題名の案を5つ出す', 0, '案出しは、そのまま任せて、気に入った物を選べば十分です。'],
  ['取引先への値引きの返事を決める', 2, 'お金や約束にかかわることは、人が決めます。文面の下書きは AI に頼めます。'],
  ['英単語の例文を作る', 0, '練習用なら任せられます。テストに出すなら、辞書でも確かめます。'],
  ['薬の飲み合わせを判断する', 2, '健康のことは、薬剤師や医師に聞きます。'],
  ['ブログ記事の下書きを書く', 1, '下書きは AI、事実の確かめと仕上げは人がします。'],
];
TABS.push({ id:'trust', label:'任せ方', icon:'⚖',
  intro:'AI への任せ方は、<b>任せてよい</b>・<b>下書きまで（人が確かめる）</b>・<b>人が決める</b>の3段階で考えると、迷いにくくなります。分かれ目は、<b>まちがえたときにだれが困るか</b>です。',
  sections:[
    C('触って理解する', [
      { name:'どこまで任せる？', en:'How much to delegate', h:430, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="mp-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const opts = ['任せてよい', '下書きまで', '人が決める'], box = $(el, '.qz'), res = $(el, '.res'), done = {};
          box.innerHTML = TRUST.map(([q], i) => `<div class="mp-qi" data-i="${i}"><span>${q}</span><div class="mp-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
          const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < TRUST.length ? '' : ok === TRUST.length ? 'ok' : 'warn', n < TRUST.length ? `${n} / ${TRUST.length} 問に答えました。` : `<b>${ok} / ${TRUST.length} 問 正解</b>。${ok === TRUST.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
          $$(box, '.mp-qi').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => { const i = +q.dataset.i, j = +b.dataset.j, r = TRUST[i], ok = j === r[1];
            $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad'); q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
            $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
          score(); },
        desc:'<b>案出し・練習</b>は任せてよく、<b>人に見せる物・記録に残る物</b>は下書きまで、<b>お金・健康・法律・人の評価</b>は人が決めます。同じ仕事でも、使い道で段階が変わります。',
        prompt:'次の作業（貼る）を、AI に「任せてよい」「下書きまで」「人が決める」の3つに分けて表にして。分けた理由も1行ずつ書いて。' },
    ], null, true),
    S('任せ方の要点', [
      T('まちがえたときにだれが困るか', 'Who gets hurt', '自分だけが少し困る物は任せてよく、ほかの人やお金にかかわる物ほど、人の確かめが要ります。', null, ['最重要']),
      T('下書きまで', 'Draft only', '文書・議事録・メール・翻訳など、人に見せる物は、AI の下書きを人が読み直してから出します。'),
      T('人が決める', 'Human decides', 'お金・健康・法律・人の評価にかかわる判断は、AI の答えだけで決めません。AI は、考える材料をそろえるのに使います。'),
    ]),
  ]});
})();
