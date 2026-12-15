/* 発想・企画・壁打ち辞典 — A: はじめる / 広げる / しぼる */
(function(){
const { $, $$, esc } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="id-q" data-i="${i}"><span>${q}</span><div class="id-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.id-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
window.IDX = { S, C, T, verdict, sorter };

/* ================= 1. はじめる ================= */
const PHASE = [
  ['商品の名前の案を、30個出してもらう', 0, '数を出すのは「広げる」段階。AI の得意な所です。'],
  ['出た案を、効果と手間で並べる', 1, '選ぶのは「しぼる」段階。'],
  ['自分の企画の弱い所を、反対の立場から突いてもらう', 2, '「壁打ち」です。言いにくいことも言ってもらえます。'],
  ['決まった案を、1枚の企画書にまとめる', 3, '「まとめる」段階。形は AI、中身の事実は自分で。'],
  ['出た案それぞれに、効果と手間で点を付ける', 1, '物差しを決めて選ぶのは「しぼる」段階です。'],
];
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'アイデアを出して企画にするまでには、<b>広げる → しぼる → 壁打ち → まとめる</b>の段階があります。AI は、<b>数を出す</b>のと<b>反対の立場で突く</b>のが得意です。<b>何を選ぶかは自分</b>で決めます。',
  sections:[
    C('触って理解する', [
      { name:'今はどの段階？', en:'Which phase', h:400, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="id-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, PHASE, ['広げる', 'しぼる', '壁打ち', 'まとめる']),
        desc:'<b>広げる</b>ときは良し悪しを言わず数を出し、<b>しぼる</b>ときは決めた物差しで選びます。2つを同時にやると、どちらもうまくいきません。AI にも「今は広げる段階なので、評価はしないで」のように、段階を伝えます。',
        prompt:'（テーマ）について、今は案を広げる段階。良し悪しは言わずに、できるだけちがう方向の案を20個出して。ありがちな案は最後にまとめて。' },
    ], null, true),
    S('AI と考えるときの基本', [
      T('広げるとしぼるを分ける', 'Diverge, then converge', 'ブレインストーミングの決まりとして知られる「すぐに批判しない」「数を出す」は、広げる段階の決まりです。しぼるのは、そのあとです。', null, ['最重要']),
      T('ありがちな案から出てくる', 'AI starts with the obvious', 'AI は、よくある案から出すことが多いです。「ありがちな案は除いて」「ふつうの逆から考えて」と頼むと、意外な案が出やすくなります。'),
      T('自分の事情を伝える', 'Give your context', '予算・人数・期限・相手・すでに試したこと。事情を伝えるほど、使える案になります。'),
      T('決めるのは自分', 'You decide', 'AI は案の良し悪しを、自分の目的や現場の事情までは分かりません。選んだ理由を、自分の言葉で言えるようにします。', null, ['最重要']),
    ]),
  ]});

/* ================= 2. 広げる ================= */
TABS.push({ id:'diverge', label:'広げる', icon:'🌱',
  intro:'案を広げるときは、<b>見方を変える問い</b>が役に立ちます。<b>置きかえる・組み合わせる・まねる・形を変える・ほかに使う・へらす・逆にする</b>の7つの見方（SCAMPER と呼ばれるチェックリスト）で、1つの題材から問いを作ってみます。',
  sections:[
    C('触って理解する', [
      { name:'7つの見方で問いを作る', en:'Seven viewpoints', h:420, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><label class="id-l"><b>題材</b><input class="kt-in tp" value="地域の図書館" aria-label="題材"></label><div class="id-sc sc kt-grow kt-scroll"></div><pre class="id-out out"></pre><div class="kt-verdict res"></div></div>',
        init:(el) => { let pick = 0;
          const run = () => { const t = $(el, '.tp').value.trim(), v = IDC.scamper(t);
            $(el, '.sc').innerHTML = v.map((x, i) => `<button type="button" data-i="${i}" class="${i === pick ? 'on' : ''}"><b>${x.k}</b><span>${x.l}</span><small>${esc(x.q)}</small></button>`).join('');
            $$(el, '.sc button').forEach(b => b.onclick = () => { pick = +b.dataset.i; run(); });
            $(el, '.out').textContent = `「${v[pick].q}」という見方で、${t || 'それ'}の新しい案を5つ出して。ありがちな案は除いて、1つずつ1行で。`;
            verdict($(el, '.res'), t ? 'ok' : 'warn', t ? `「<b>${v[pick].l}</b>」の問いから、AI への頼み方ができました。ほかの見方も押して、ちがう方向の案を集めます。` : '題材を書きます。'); };
          $(el, '.tp').oninput = run; run(); },
        desc:'題材を変えると、7つの問いが変わります。1つ押すと、その問いを使った <b>AI への頼み方</b>ができます。「新しい案を」と頼むより、<b>見方を1つ決めて</b>頼むほうが、ちがう方向の案が集まります。',
        prompt:null },
    ], null, true),
    S('広げるこつ', [
      T('数を決める', 'Set a number', '「20個」のように数を決めると、ありがちな案を出し切ったあとの、意外な案が出てきます。', null, ['最重要']),
      T('役になりきってもらう', 'Personas', '「小学生なら」「おばあちゃんなら」「ライバルの会社なら」のように、ちがう人の目で案を出してもらいます。'),
      T('組み合わせる', 'Mix ideas', '出た案から2つを選んで、「この2つを組み合わせた案を」と頼むと、新しい案になります。'),
      T('自分でも出す', 'Think first', 'AI に頼む前に、自分で3つ書いておくと、AI の案に引っぱられずにすみます。'),
    ]),
  ]});

/* ================= 3. しぼる ================= */
const IDEAS = [['宿題カフェ', 4, 2], ['夜の図書館まつり', 4, 4], ['本の福袋', 3, 1], ['全館の改装', 2, 4], ['SNS で新刊紹介', 2, 2]];
TABS.push({ id:'converge', label:'しぼる', icon:'🎯',
  intro:'たくさんの案から選ぶときは、<b>物差し</b>を先に決めます。よく使うのは<b>効果</b>（どれだけよくなるか）と<b>手間</b>（お金・人・時間）の2つです。',
  sections:[
    C('触って理解する', [
      { name:'効果 × 手間 で選ぶ', en:'Impact / effort', h:420, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="id-ie ie kt-grow"><div class="ls"></div><svg class="pl" viewBox="0 0 200 200" role="img" aria-label="効果と手間の図"></svg></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const it = IDEAS.map(([n, i, e]) => ({ n, i, e }));
          $(el, '.ls').innerHTML = it.map((x, k) => `<div><b>${k + 1}</b><span>${esc(x.n)}</span><label>効果<input type="range" min="1" max="4" value="${x.i}" data-k="${k}" data-f="i" aria-label="${esc(x.n)}の効果"></label><label>手間<input type="range" min="1" max="4" value="${x.e}" data-k="${k}" data-f="e" aria-label="${esc(x.n)}の手間"></label></div>`).join('');
          const draw = () => { const P = (v) => 10 + (v - 0.5) * 45;
            $(el, '.pl').innerHTML = `<rect x="10" y="10" width="90" height="90" class="q0"/><rect x="100" y="10" width="90" height="90" class="q1"/><rect x="10" y="100" width="90" height="90" class="q2"/><rect x="100" y="100" width="90" height="90" class="q3"/><text x="14" y="22">すぐやる</text><text x="104" y="22">計画してやる</text><text x="14" y="186">手が空いたら</text><text x="104" y="186">やらない</text><text x="100" y="198" class="ax">手間 →</text><text x="4" y="104" class="ax" transform="rotate(-90 4 104)">効果 →</text>${it.map((x, k) => `<g><circle cx="${P(x.e) + (k % 2) * 6 - 3}" cy="${200 - P(x.i)}" r="8"/><text x="${P(x.e) + (k % 2) * 6 - 3}" y="${200 - P(x.i) + 3.5}" class="n">${k + 1}</text></g>`).join('')}`;
            const q = IDC.IE.map(() => []); it.forEach(x => q[IDC.ie(x.i, x.e)].push(x.n));
            verdict($(el, '.res'), q[0].length ? 'ok' : 'warn', q[0].length ? `まず「<b>${q[0].join('・')}</b>」から。${q[1].length ? `「${q[1].join('・')}」は、計画を立ててから。` : ''}${q[3].length ? `「${q[3].join('・')}」はやらない候補です。` : ''}` : '「すぐやる」案がありません。手間を小さくする工夫を AI に聞いてみます。'); };
          $$(el, '.ls input').forEach(x => x.oninput = () => { it[+x.dataset.k][x.dataset.f] = +x.value; draw(); }); draw(); },
        desc:'効果と手間を 1〜4 で動かすと、図の上の位置と、4つの分け方が変わります。<b>効果が大きく手間が小さい</b>案から始めるのが定石です。点の付け方は人によってちがうので、<b>何人かで付けて比べる</b>と、考えのちがいが見えます。AI には、それぞれの案の<b>手間の中身</b>（何が要るか）を書き出してもらうと、点を付けやすくなります。',
        prompt:'次の案（貼る）それぞれについて、やるのに要るもの（お金・人・時間・道具）を書き出して表にして。点は付けないで。点は私たちで付ける。' },
    ], null, true),
    S('しぼるこつ', [
      T('物差しを先に決める', 'Criteria first', '案を見てから物差しを決めると、好きな案に有利な物差しを選びがちです（<a href="research.html#compare">調べもの・リサーチ辞典の比べて決める</a>）。', null, ['最重要']),
      T('小さく試す', 'Test small', '大きな案も、まず小さく試せる形を考えます。「1日だけ」「10人だけ」のように。AI に「一番小さく試すなら？」と聞けます。'),
      T('やらないことを決める', 'Say no', '選ばなかった案は、理由と一緒に残しておくと、あとで見直せます。'),
    ]),
  ]});
VD.annotate(TABS, {
  '広げるとしぼるを分ける': { source:[['Wikipedia：Brainstorming（Osborn の決まり）', 'https://en.wikipedia.org/wiki/Brainstorming']], checked:'2026年12月15日' },
});
})();
