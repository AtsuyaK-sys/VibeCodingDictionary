/* 画像の読み取り・編集辞典 — A: はじめる / 読み取る / 説明する（alt） */
(function(){
const { $, $$, esc, seg } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="im-q" data-i="${i}"><span>${q}</span><div class="im-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.im-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
window.IMX = { S, C, T, verdict, sorter };

/* ================= 1. はじめる ================= */
const KIND = [
  ['レシートの写真から、品名と金額を表にする', 0, '写真の中の字を読み取る（OCR）仕事です。数字は元の写真で確かめます。'],
  ['Web ページの写真に、目の見えない人向けの説明を付ける', 1, '画像が伝えたいことを文にします（alt）。'],
  ['写真に写りこんだ人の顔に、モザイクをかける', 2, '今ある画像を直す仕事です。'],
  ['イベントのチラシに使う、春の公園のイラストを作る', 3, '新しい画像を作る仕事です。権利と表示に気をつけます。'],
  ['手書きのノートの写真を、文字のデータにする', 0, '手書きは読みまちがいが増えます。必ず見比べます。'],
];
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'画像で AI ができることは、<b>読み取る・説明する・直す・作る</b>の4つに分けられます。どれも便利ですが、<b>読みまちがい</b>・<b>写っている人や情報</b>・<b>権利</b>に気をつけます。',
  sections:[
    C('触って理解する', [
      { name:'どの仕事？', en:'Four kinds of image tasks', h:400, wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="im-qs qz kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, KIND, ['読み取る', '説明する', '直す', '作る']),
        desc:'<b>読み取る</b>は写真の中の字や表を取り出すこと、<b>説明する</b>は画像の中身を文にすること、<b>直す</b>は切り抜き・明るさ・モザイクなど、<b>作る</b>は新しい画像を生み出すことです。',
        prompt:'この写真（貼る）に写っている物を、上から順に箇条書きにして。字が写っていれば、そのまま書き出して。読み取れない所は［読めない］と書いて。' },
    ], null, true),
    S('画像の AI の基本', [
      T('写真を見せて質問する', 'Ask about a photo', '多くの AI は、写真を貼って「これは何？」「この表を文字にして」と頼めます。分かりにくい所は、写真を切り抜いたり、大きく撮り直したりすると、よく読めます。', null, ['最重要']),
      T('OCR', 'Optical character recognition', '画像の中の字を、文字のデータにする技術。Tesseract のような無料の道具もあり、100 を超える言語を読めます。'),
      T('画像を作る AI', 'Image generation', '文で説明すると、絵や写真のような画像を作る AI。チラシ・資料の挿絵・アイデア出しに使えます（「作る」タブ。絵柄や構図の言葉は<a href="image-prompts.html">画像・イラスト表現辞典</a>）。'),
      T('写っている人と情報', 'People & info in photos', '人の顔・名札・車のナンバー・住所の分かる景色など、写っている物に気をつけます（「写真の注意」タブ）。', null, ['最重要']),
    ]),
  ]});

/* ================= 2. 読み取る ================= */
const OCR = '見積書 No.2O24-0l5\n品名：ノートパソコン　数量：1O台\n合計：l,280,000円\n担当：工藤（エ事部）\nメモ：力ーソルの色を変える';
TABS.push({ id:'read', label:'読み取る', icon:'🔍',
  intro:'写真から字を読み取ると、<b>形の似た字</b>をまちがえます。<b>O（オー）と 0（ゼロ）</b>、<b>カタカナの「カ」と漢字の「力」</b>などです。とくに<b>金額・日付・番号</b>は、元の写真と見比べます。',
  sections:[
    C('触って理解する', [
      { name:'読みまちがいを探す', en:'Find OCR mistakes', h:290, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><textarea class="kt-in src im-src" spellcheck="false" aria-label="読み取った文字"></textarea><div class="im-ocr out kt-grow kt-scroll"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const ta = $(el, '.src'); ta.value = OCR;
          const run = () => { const f = IMC.confuse(ta.value), at = new Map(f.map(x => [x.i, x])); const s = [...ta.value];
            $(el, '.out').innerHTML = s.map((c, i) => at.has(i) ? `<mark title="${esc(at.get(i).why)}">${esc(c)}<sub>${esc(at.get(i).sug)}</sub></mark>` : esc(c)).join('');
            verdict($(el, '.res'), f.length ? 'warn' : 'ok', f.length ? `<b>${f.length} か所</b>があやしい字です（小さい字が、たぶん正しい字）。${esc(f[0].why)}。` : '✓ 形の似た字のまちがいは見つかりません。それでも数字は元と見比べます。'); };
          ta.oninput = run; run(); },
        desc:'この見本は、<b>数字の中の O や l</b>、<b>漢字のとなりのカタカナ</b>のように、前後の字から「あやしい字」を探す小さな再現です。AI の読み取りは賢くなっていますが、<b>手書き・ななめの写真・小さい字</b>では、まだまちがえます。',
        prompt:'この写真（貼る）の表を、そのまま表の形で書き出して。読み取りに自信がない字には（？）を付けて。金額と日付は、写真のとおりの書き方にして。' },
    ], null, true),
    S('読み取りのこつ', [
      T('まっすぐ、明るく撮る', 'Shoot it straight', '紙をまっすぐ上から、影が入らないように撮ります。スマホの「書類をスキャン」の機能を使うと、ななめも直してくれます。', null, ['最重要']),
      T('表は表として頼む', 'Tables as tables', '「表の形で」「CSV で」と頼むと、行と列がずれにくくなります。ずれていないか、行の数を数えて確かめます。'),
      T('手書き', 'Handwriting', '手書きは読みまちがいが増えます。人の名前・数字は、とくに見比べます。'),
      T('合計を計算し直す', 'Re-check totals', 'レシートや請求書は、読み取った金額を足して、合計と合うかを確かめると、読みまちがいに気づけます（<a href="spreadsheet.html">スプレッドシート・Excel辞典</a>）。'),
    ]),
  ]});

/* ================= 3. 説明する（alt） ================= */
const SAMPLES = [
  { k:'chart', name:'売上のグラフ', alt:'売上のグラフ', svg:'<svg viewBox="0 0 120 70" aria-hidden="true"><rect x="10" y="45" width="16" height="20" /><rect x="34" y="35" width="16" height="30" /><rect x="58" y="22" width="16" height="43" /><rect x="82" y="10" width="16" height="55" /><text x="18" y="69">春</text><text x="42" y="69">夏</text><text x="66" y="69">秋</text><text x="90" y="69">冬</text></svg>' },
  { k:'info', name:'商品の写真', alt:'写真：りんご', svg:'<svg viewBox="0 0 120 70" aria-hidden="true"><circle cx="60" cy="40" r="22" class="ap"/><path d="M60 18 q4 -10 12 -10" class="st"/><text x="40" y="68">1個 120円</text></svg>' },
  { k:'deco', name:'飾りの線', alt:'飾り', svg:'<svg viewBox="0 0 120 70" aria-hidden="true"><path d="M5 35 q15 -20 30 0 t30 0 t30 0 t30 0" class="wv"/></svg>' },
];
TABS.push({ id:'alt', label:'説明する', icon:'💬',
  intro:'Web ページやメールの画像には、目の見えない人のために<b>代わりの文（alt）</b>を付けます。AI に下書きを頼めますが、<b>その画像で何を伝えたいか</b>は、使う人にしか分かりません。',
  sections:[
    C('触って理解する', [
      { name:'代わりの文（alt）を書く', en:'Alt text', h:320, wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="kt-row"><b class="im-k">画像</b><span class="s1"></span></div><div class="im-alt kt-grow"><div class="pic"></div><div class="col"><label><b>alt</b><input class="kt-in a" aria-label="代わりの文"></label><div class="ms"></div></div></div><div class="kt-verdict res"></div></div>',
        init:(el) => { let cur = SAMPLES[0];
          const run = () => { const r = IMC.alt($(el, '.a').value, cur.k);
            $(el, '.ms').innerHTML = r.msgs.slice(1).map(m => `<p class="${m[0]}">${esc(m[1])}</p>`).join('');
            verdict($(el, '.res'), r.msgs[0][0], esc(r.msgs[0][1])); };
          $(el, '.a').oninput = run;
          $(el, '.s1').replaceWith(seg(SAMPLES.map(s => s.name), i => { cur = SAMPLES[i]; $(el, '.pic').innerHTML = cur.svg; $(el, '.a').value = cur.alt; run(); }).el); },
        desc:'<b>グラフ</b>は伝えたい数字や傾き、<b>写真</b>は見る人に必要なこと（商品なら名前と特徴）を書きます。「画像」「写真」という言葉は要りません。<b>飾りの画像</b>は alt を空にすると、読み上げで飛ばされます。直して、判定が変わるのを試してください。',
        prompt:'この画像（貼る）に付ける alt を3案出して。このページでの役割は（商品の紹介／グラフで売上の増え方を見せる、など）。「画像」「写真」という言葉は入れず、それぞれ60字以内で。' },
    ], null, true),
    S('説明の要点', [
      T('役割で書く', 'Purpose over looks', '同じりんごの写真でも、八百屋のページなら「青森産のふじ、1個120円」、料理のページなら「切ったりんごの断面」のように、役割で変わります。', null, ['最重要']),
      T('長い説明は本文に', 'Long descriptions', '複雑なグラフや図は、alt には要点だけを書き、くわしい数字は本文や表で示します（<a href="dataviz.html">グラフ・データ可視化辞典</a>）。'),
      T('画像の中の字', 'Text in images', 'バナーの画像に入っている字は、alt にも同じ字を書きます。読み上げでは、画像の中の字は読まれません（<a href="accessibility.html">アクセシビリティ辞典</a>）。'),
      T('AI の説明を確かめる', 'Check AI captions', 'AI の説明は、写っていない物を書いたり、人の性別や年齢を決めつけたりすることがあります。'),
    ]),
  ]});

VD.annotate(TABS, {
  'OCR': { source:[['tesseract-ocr/tesseract（GitHub）', 'https://github.com/tesseract-ocr/tesseract']], checked:'2026年12月15日' },
  '代わりの文（alt）を書く': { source:[['W3C WAI：Decorative Images', 'https://www.w3.org/WAI/tutorials/images/decorative/'], ['W3C WAI：Tips and Tricks', 'https://www.w3.org/WAI/tutorials/images/tips/']], checked:'2026年12月15日' },
});
})();
