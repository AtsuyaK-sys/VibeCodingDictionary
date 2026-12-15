/* 創作・物語辞典 — A: はじめる / 物語の骨組み / 登場人物 */
(function(){
const { $, $$, esc } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="sy-q" data-i="${i}"><span>${q}</span><div class="sy-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.sy-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
window.SYX = { S, C, T, verdict, sorter };

/* ================= 1. はじめる ================= */
const WHO = [
  ['物語で何を伝えたいか（テーマ）', 0, 'いちばん大事な所です。AI は案を出せますが、選ぶのは作者です。'],
  ['主人公の名前の候補を20個', 1, '数を出すのは AI の得意分野です。'],
  ['場面ごとの、矛盾や説明の足りない所の指摘', 1, '読み手の役で読んでもらうと、気づきにくい所が見つかります。'],
  ['最後の場面で主人公がどう決めるか', 0, '結末の決断は、作品の中心です。AI の案を見ても、決めるのは作者です。'],
  ['せりふの言い回しを、時代に合う言葉に直す案', 1, '案を出してもらい、気に入った物だけを使います。'],
];
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'小説・脚本・歌詞・TRPG など、<b>作品づくり</b>でも AI は相棒になります。うまくいくこつは、<b>作品の中心（テーマ・結末・人物の決断）は作者が決め</b>、AI には<b>案出し・読み手役・下調べ</b>を頼むことです。',
  sections:[
    C('触って理解する', [
      { name:'作者が決めること・AI に頼むこと', en:'Author vs. assistant', h:400, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="sy-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, WHO, ['作者が決める', 'AI に頼める']),
        desc:'AI に全部書かせると、どこかで見たような話になりがちです。<b>作品の中心は作者が決め</b>、AI には<b>数を出す・読み手になる・調べる</b>を頼むと、作品が自分の物のまま、速く進みます。',
        prompt:'私は（ジャンル）の短編を書いています。テーマは（テーマ）です。主人公（名前・年れい・欠点）が、（状況）に置かれます。このあと起きる出来事の案を、ありがちな物と意外な物に分けて5つずつ出して。決めるのは私なので、良し悪しは言わなくていい。' },
    ], null, true),
    S('作品づくりで AI ができること', [
      T('案を出す', 'Brainstorm', '題名・名前・出来事・せりふの言い回し。数を出してもらい、作者が選びます（<a href="ideas.html">発想・企画・壁打ち辞典</a>）。', null, ['最重要']),
      T('読み手になる', 'Beta reader', '「初めて読む人の役で、分かりにくい所と、続きが気になる所を」と頼むと、自分では気づきにくい所が見えます。'),
      T('下調べ', 'Research', '時代・職業・土地のことを聞けます。物語の中で大事な事実は、本や公的な資料で確かめます（<a href="research.html">調べもの・リサーチ辞典</a>）。'),
      T('設定の帳面', 'Series bible', '人物・場所・決まりごとを1つの文書にまとめ、毎回 AI に渡すと、話が長くなっても設定がぶれにくくなります。'),
    ]),
  ]});

/* ================= 2. 物語の骨組み ================= */
TABS.push({ id:'plot', label:'骨組み', icon:'🧭',
  intro:'物語の骨組みとして、よく使われるのが<b>三幕の構成</b>です。話の長さが決まると、<b>大事な場面をどのあたりに置くか</b>の目安が出ます。目安なので、合わなければ動かしてかまいません。',
  sections:[
    C('触って理解する', [
      { name:'三幕の構成で場面を置く', en:'Three-act beats', h:340, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row sy-len"><label>話の長さ <input class="kt-in tl" type="number" min="10" max="999" step="10" value="120"></label><span class="seg"></span></div><div class="sy-bar br"></div><ol class="sy-bt bt kt-grow kt-scroll"></ol><div class="kt-verdict res"></div></div>',
        init:(el) => { let unit = 'ページ';
          const run = () => { const n = Math.max(10, Math.min(999, +$(el, '.tl').value || 120)), b = SYC.beats(n);
            $(el, '.br').innerHTML = `<i class="a1" style="width:25%">第1幕</i><i class="a2" style="width:50%">第2幕</i><i class="a3" style="width:25%">第3幕</i>${b.map(x => `<b style="left:${x.at / n * 100}%" title="${esc(x.name)}"></b>`).join('')}`;
            $(el, '.bt').innerHTML = b.map(x => `<li><em>${x.at}${unit === '分' ? ' 分' : unit === '話' ? ' 話目' : ' ページ'}</em><b>${esc(x.name)}</b><span>${esc(x.what)}</span></li>`).join('');
            verdict($(el, '.res'), 'ok', `${n}${unit}の話なら、<b>${b[1].at}</b> あたりまでに主人公が動き出し、<b>${b[2].at}</b> あたりで話がひっくり返ると、だれにくくなります。`); };
          $(el, '.seg').append(KIT.seg(['ページ', '分', '話'], (i) => { unit = ['ページ', '分', '話'][i]; run(); }).el);
          $(el, '.tl').oninput = run; run(); },
        desc:'第1幕（始まり）・第2幕（ぶつかり合い）・第3幕（決着）を 1：2：1 に分け、その中に<b>きっかけ・決心・中間点・危機・クライマックス</b>を置く考え方です。脚本の本で広まりました。漫画や連載なら「話」、映像なら「分」で考えます。',
        prompt:'次のあらすじ（貼る）を、三幕の構成で整理して。きっかけ・第1幕の終わり・中間点・いちばんの危機・クライマックスが、どの出来事に当たるかを表にして。当てはまらない所や、弱い所も教えて。' },
    ], null, true),
    S('骨組みの要点', [
      T('先にあらすじを1行で', 'Logline', '「だれが・何を望み・何にじゃまされ・どうなるか」を1行で書けると、AI にも作者の考えが伝わります。', null, ['最重要']),
      T('三幕の構成', 'Three-act structure', '始まり・ぶつかり合い・決着の3つに分ける考え方です。脚本の書き方の本で広く知られるようになりました。目安であって、決まりではありません。'),
      T('場面の一覧から書く', 'Outline first', 'いきなり本文を頼まず、場面の一覧（だれが・どこで・何が変わるか）を作ってから、1場面ずつ書いていくと、話がぶれにくくなります。'),
      T('起承転結', 'Kishōtenketsu', '4つに分ける考え方もあります。短い話や4コマ漫画で使われます。どちらで考えるかを AI に伝えます。'),
    ]),
  ]});

/* ================= 3. 登場人物 ================= */
const LINES = 'ハル「僕、きょうは早めに帰るよ」\nハル「え、それって本当かな？」\nハル「俺が先に行くから、待ってて」\nハル「その件は、承知いたしました」\nハル「だいじょうぶ、僕がついてるよ」';
TABS.push({ id:'chara', label:'登場人物', icon:'🎭',
  intro:'AI に書いてもらった文では、<b>人物の口調</b>がだんだんずれていくことがよくあります。<b>人物の設定（一人称・語尾・望み・弱点）</b>を表にして毎回渡し、できた文を見比べます。',
  sections:[
    C('触って理解する', [
      { name:'口調のぶれを見つける', en:'Character voice check', h:380, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row sy-set"><label>一人称 <input class="kt-in fs" value="僕" size="4"></label><label>語尾 <input class="kt-in ed" value="よ、かな、ね" size="9"></label></div><textarea class="kt-in src sy-src" spellcheck="false" aria-label="せりふ（1行に1つ）"></textarea><ul class="sy-vc vc kt-grow kt-scroll"></ul><div class="kt-verdict res"></div></div>',
        init:(el) => { const ta = $(el, '.src'); ta.value = LINES;
          const run = () => { const r = SYC.voice({ first:$(el, '.fs').value, end:$(el, '.ed').value }, ta.value);
            $(el, '.vc').innerHTML = r.map(x => `<li class="${x.ok ? 'ok' : 'bad'}"><span>${esc(x.line)}</span>${x.ok ? '' : `<small>${esc(x.issues.join('／'))}</small>`}</li>`).join('');
            const bad = r.filter(x => !x.ok).length;
            verdict($(el, '.res'), bad ? 'warn' : 'ok', bad ? `${r.length} 行のうち <b>${bad} 行</b>で口調がずれています。設定の表を AI に渡して「この行を設定に合わせて」と頼みます。` : '✓ 設定どおりの口調です。'); };
          ta.oninput = run; $(el, '.fs').oninput = run; $(el, '.ed').oninput = run; run(); },
        desc:'一人称と語尾の設定に合わない行を探す、小さな再現です（語尾は、文の終わりが設定のどれかで終わるかだけを見ます）。わざと口調を変える場面もあるので、<b>ずれを見つけたら、直すかどうかは作者が決めます</b>。',
        prompt:'次の人物の設定表（一人称・語尾・望み・弱点・口ぐせ）を守って、この場面（貼る）のせりふを見直して。設定とずれている行を、元の行と直した行の表にして。わざと変えている所かもしれないので、理由も一言書いて。' },
    ], null, true),
    S('人物づくりの要点', [
      T('望みと弱点', 'Want and flaw', '「何が欲しいか」と「何が苦手か」がぶつかると、物語が動きます。AI に人物の案を頼むときは、この2つを必ず入れてもらいます。', null, ['最重要']),
      T('設定の表を毎回わたす', 'Character sheet', '一人称・語尾・口ぐせ・年れい・関係を表にして、続きを頼むたびに渡します。長い会話では、前の設定を AI が忘れることがあります。'),
      T('なりきって話す', 'Interview the character', '「この人物として、私の質問に答えて」と頼むと、人物の考え方が見えてきます。答えは参考にして、合う物だけを設定に足します。'),
      T('世界の決まりごと', 'World rules', '魔法や技術の決まり（何ができて、何ができないか、代わりに何を失うか）を書いておくと、話の途中で何でもありにならずにすみます。'),
    ]),
  ]});

VD.annotate(TABS, {
  '三幕の構成': { source:[['Wikipedia：Three-act structure', 'https://en.wikipedia.org/wiki/Three-act_structure']], checked:'2026年12月15日' },
});
})();
