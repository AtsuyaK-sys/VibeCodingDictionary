/* 暮らしの用事辞典 — A: はじめる / 料理 / おでかけ */
(function(){
const { $, $$, esc } = KIT;
const S = (title, items, note) => ({ title, note, layout:'rows', items });
const C = (title, items, note, lg) => ({ title, note, layout:lg ? 'cards lg' : 'cards', items });
const T = (name, en, desc, prompt, tags, more) => Object.assign({ name, en, desc, prompt, tags }, more || {});
const verdict = (el, cls, html) => { el.classList.remove('ok', 'bad', 'warn'); if (cls) el.classList.add(cls); el.innerHTML = html; };
function sorter(el, rows, opts){
  const box = $(el, '.qz'), res = $(el, '.res'); const done = {};
  box.innerHTML = rows.map(([q], i) => `<div class="lf-q" data-i="${i}"><span>${q}</span><div class="lf-qb">${opts.map((o, j) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><small></small></div>`).join('');
  const score = () => { const n = Object.keys(done).length, ok = Object.values(done).filter(Boolean).length; verdict(res, n < rows.length ? '' : ok === rows.length ? 'ok' : 'warn', n < rows.length ? `${n} / ${rows.length} 問に答えました。` : `<b>${ok} / ${rows.length} 問 正解</b>。${ok === rows.length ? 'すべて正解です。' : '解説を読んで、選び直せます。'}`); };
  $$(box, '.lf-q').forEach(q => $$(q, 'button').forEach(b => b.onclick = () => {
    const i = +q.dataset.i, j = +b.dataset.j, r = rows[i], ok = j === r[1];
    $$(q, 'button').forEach(x => x.classList.remove('ok', 'bad')); b.classList.add(ok ? 'ok' : 'bad');
    q.classList.toggle('ok', ok); q.classList.toggle('bad', !ok);
    $(q, 'small').innerHTML = (ok ? '✓ ' : `✗ 答えは「${opts[r[1]]}」。`) + r[2]; done[i] = ok; score(); }));
  score();
}
window.LFX = { S, C, T, verdict, sorter };

/* ================= 1. はじめる ================= */
const WHO = [
  ['冷蔵庫の残り物で作れる献立を考えてもらう', 0, 'AI の得意な使い方です。アレルギーのある人がいれば、最初に伝えます。'],
  ['子どもが夜に高い熱を出した。どうするかを AI だけで決める', 1, '命と健康のことは、医療の相談窓口や医師に聞きます（「相談先」の表）。'],
  ['旅行の行き先と、回る順番の案を出してもらう', 0, '案づくりは AI に。開いている時間や料金は、公式のページで確かめます。'],
  ['ネット通販の「初回無料」の契約を続けるか、AI の答えだけで判断する', 1, '契約の中身は、その会社の規約を読みます。困ったら消費者ホットライン 188 に相談できます。'],
  ['役所から届いた書類を、やさしい言葉に言いかえてもらう', 0, '読み解く助けになります。期限や必要な物は、書類そのもので確かめます。'],
];
TABS.push({ id:'start', label:'はじめる', icon:'▶',
  intro:'料理・おでかけ・お金・書類の読み解きなど、<b>暮らしの用事</b>でも AI は役に立ちます。ただし、<b>命・健康・お金・法律</b>にかかわる判断は、AI の答えだけで決めず、<b>公式の情報や専門の窓口</b>で確かめます。',
  sections:[
    C('触って理解する', [
      { name:'AI で決めてよい？', en:'When to ask a person', wide:true, tags:['クイズ','最重要'],
        demo:'<div class="kt"><div class="lf-qs qz"></div><div class="kt-verdict res"></div></div>',
        init:(el) => sorter(el, WHO, ['AI で進めてよい', '人や窓口に聞く']),
        desc:'<b>案を出す・計算する・やさしく言いかえる</b>は AI に。<b>命・健康・お金・法律</b>の判断は、医師・相談窓口・公式の情報で確かめます。AI の答えは、「何を聞けばよいか」を整理するのに使えます。',
        prompt:'今夜の献立を考えて。冷蔵庫にあるのは（材料）。家族は大人2人と小学生1人で、（食べられない物・アレルギー）がある。30分以内で作れる物を3案。' },
    ], null, true),
    S('暮らしで AI ができること', [
      T('案を出す', 'Ideas', '献立・旅行の行き先・贈り物・休日の過ごし方。条件（予算・人数・苦手な物）を伝えるほど、合った案になります。', null, ['最重要']),
      T('計算する', 'Calculate', '材料を人数分に直す・旅行の時間割・月々の出費の合計。計算の結果は、大事な物ほど自分でも確かめます。'),
      T('やさしく言いかえる', 'Plain language', '契約・説明書・役所の書類を、やさしい言葉に言いかえてもらいます（「読み解く」タブ）。'),
      T('公式で確かめる', 'Check official info', '営業時間・料金・運行・制度は変わります。AI の答えは古いことがあるので、公式のページで確かめます（<a href="research.html">調べもの・リサーチ辞典</a>）。', null, ['最重要']),
    ]),
  ]});

/* ================= 2. 料理 ================= */
const RECIPE = '鶏もも肉 300g\n玉ねぎ 1個\nしょうゆ 大さじ2\nみりん 大さじ1\n砂糖 小さじ1\nにんにく 1かけ\n水 200ml\n塩 少々';
TABS.push({ id:'cook', label:'料理', icon:'🍳',
  intro:'料理では、<b>献立の案</b>・<b>材料を人数分に直す</b>・<b>手順を分かりやすく</b>が AI の得意分野です。<b>アレルギー</b>と<b>加熱の安全</b>は、自分で確かめます。',
  sections:[
    C('触って理解する', [
      { name:'材料を人数分に直す', en:'Scale a recipe', wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="lf-ctl"><b>元のレシピ</b><input type="range" class="fr" min="1" max="6" value="2" aria-label="元のレシピの人数"><em></em><b>作る人数</b><input type="range" class="to" min="1" max="10" value="5" aria-label="作る人数"><em></em></div><div class="lf-two"><textarea class="kt-in src" spellcheck="false" aria-label="材料（1行に1つ）"></textarea><ul class="out"></ul></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const ta = $(el, '.src'); ta.value = RECIPE;
          const run = () => { const f = +$(el, '.fr').value, t = +$(el, '.to').value; $(el, '.fr').nextElementSibling.textContent = f + ' 人分'; $(el, '.to').nextElementSibling.textContent = t + ' 人分';
            const r = LFC.scale(ta.value, f, t); $(el, '.out').innerHTML = r.map(x => `<li class="${x.same ? 'same' : ''}">${esc(x.out)}${x.note ? `<small>${esc(x.note)}</small>` : ''}</li>`).join('');
            const k = t / f; verdict($(el, '.res'), k >= 2.5 ? 'warn' : 'ok', k >= 2.5 ? `${f} 人分から ${t} 人分は、${Math.round(k * 10) / 10} 倍です。<b>調味料と水は、そのまま増やすと濃く・多くなりがち</b>なので、少なめに入れて味見します。` : `「少々」「適量」はそのままです。量が増えると、火が通る時間も変わります。`); };
          ta.oninput = run; $(el, '.fr').oninput = run; $(el, '.to').oninput = run; run(); },
        desc:'材料を1行に1つ書くと、人数分に直します。<b>大さじ1 ＝ 小さじ3</b> の言いかえもします。人数が大きく変わるときは、調味料は少なめから、火を通す時間は様子を見ながら変えます。AI に頼むときも「<b>調味料は控えめに、最後に味見して足すように</b>」と書いてもらいます。',
        prompt:'このレシピ（貼る）を、2人分から5人分に直して。調味料は控えめにして、最後に味見して足すように書いて。大きな鍋で作るときに変わること（火の強さ・時間）も教えて。' },
    ], null, true),
    S('料理の要点', [
      T('アレルギーを最初に伝える', 'Allergies first', '食べられない物は、献立を頼む最初に書きます。市販の食品は、パッケージのアレルギー表示を自分で確かめます。表示が義務の品目は見直されることがあり（2026年4月にカシューナッツが追加）、消費者庁が一覧を出しています。', null, ['最重要']),
      T('加熱と保存', 'Food safety', '肉や魚の火の通し方、作り置きの保存の日数は、AI の答えをうのみにせず、公的な情報や食品の表示で確かめます。'),
      T('冷蔵庫の残り物', 'Use leftovers', '残っている材料を並べて「これで作れる物を」と頼むと、むだが減ります。足りない物の買い物リストも作ってもらえます。'),
      T('写真で質問する', 'Ask with a photo', '料理の写真や、外国語のパッケージの写真を見せて、質問することもできます（<a href="images.html">画像の読み取り・編集辞典</a>）。'),
    ]),
  ]});

/* ================= 3. おでかけ ================= */
const PLAN = [['駅に着く', '9:00', 30, 20], ['お城', '9:45', 90, 30], ['昼ごはん', '11:50', 60, 15], ['美術館', '13:00', 120, 0]];
TABS.push({ id:'trip', label:'おでかけ', icon:'🧳',
  intro:'旅行やおでかけでは、AI に<b>行き先と回る順番の案</b>を出してもらうと速いです。その案は、<b>移動の時間</b>と<b>開いている時間</b>を足して確かめると、無理のない予定になります。',
  sections:[
    C('触って理解する', [
      { name:'予定のゆとりを確かめる', en:'Check your itinerary', wide:true, tags:['体験','最重要'],
        demo:'<div class="kt"><div class="lf-trip tp"></div><div class="kt-verdict res"></div></div>',
        init:(el) => { const rows = PLAN.map(([name, start, stay, move]) => ({ name, start, stay, move }));
          const draw = () => { const r = LFC.trip(rows);
            $(el, '.tp').innerHTML = `<table><thead><tr><th>予定</th><th>始まり</th><th>いる時間</th><th>次へ移動</th><th>次に着く</th></tr></thead><tbody>${rows.map((x, i) => `<tr class="${r[i].lv}"><td>${esc(x.name)}</td><td data-l="始まり"><input class="kt-in" value="${esc(x.start)}" data-i="${i}" data-f="start" aria-label="${esc(x.name)}の始まり" size="5"></td><td data-l="いる時間"><input class="kt-in" type="number" min="0" step="10" value="${x.stay}" data-i="${i}" data-f="stay" aria-label="${esc(x.name)}にいる分"> 分</td><td data-l="次へ移動"${i < rows.length - 1 ? '' : ' class="none"'}>${i < rows.length - 1 ? `<input class="kt-in" type="number" min="0" step="5" value="${x.move}" data-i="${i}" data-f="move" aria-label="次への移動の分"> 分` : '—'}</td><td data-l="次に着く"${r[i].arrive ? '' : ' class="none"'}>${r[i].arrive ? `${r[i].arrive}<small>${r[i].gap < 0 ? `${-r[i].gap}分おくれ` : `ゆとり${r[i].gap}分`}</small>` : '—'}</td></tr>`).join('')}</tbody></table>`;
            $$(el, '.tp input').forEach(x => x.onchange = () => { rows[+x.dataset.i][x.dataset.f] = x.dataset.f === 'start' ? x.value.trim() : +x.value; draw(); });
            const late = r.filter(x => x.lv === 'bad'), tight = r.filter(x => x.lv === 'warn');
            verdict($(el, '.res'), late.length ? 'bad' : tight.length ? 'warn' : 'ok', late.length ? `「${late.map(x => x.name).join('・')}」のあと、次の予定に<b>間に合いません</b>。いる時間を短くするか、次の始まりをおくらせます。` : tight.length ? `「${tight.map(x => x.name).join('・')}」のあとのゆとりが 15 分ありません。乗りかえや混雑で、おくれやすい所です。` : '✓ どの予定にも、ゆとりがあります。'); };
          draw(); },
        desc:'始まり・いる時間・移動の時間を直すと、<b>次の予定に着く時刻</b>と<b>ゆとり</b>が計算されます。AI が出す旅程は、移動の時間が短すぎることがよくあります。<b>乗りかえ・待ち時間・混雑</b>のぶん、15 分くらいのゆとりを入れます。',
        prompt:'（行き先）で日帰り。9時に駅に着いて、17時に帰りの電車。行きたい所は（場所）。回る順番と、それぞれの移動の時間（乗り物）を表にして。開いている時間と料金は、公式のページで確かめる前提で、分かる範囲で。' },
    ], null, true),
    S('おでかけの要点', [
      T('公式のページで確かめる', 'Check opening hours', '開いている時間・休みの日・料金・予約の要不要は、変わります。AI の答えは古いことがあるので、公式のページで確かめます。', null, ['最重要']),
      T('雨の日の案', 'Plan B', '「雨なら」「混んでいたら」のときの代わりの案も、一緒に出してもらうと安心です。'),
      T('外国の旅', 'Traveling abroad', 'よく使う言い回しを、行き先の言葉で一覧にしてもらうと便利です。安全の情報は、外務省の海外安全ホームページなど公式の情報で確かめます。'),
      T('予約と支払いは自分で', 'Book it yourself', '予約や支払いは、公式のサイトやアプリで自分で行います。AI が出した URL は、本物のサイトかを確かめてから開きます。'),
    ]),
  ]});

VD.annotate(TABS, {
  'アレルギーを最初に伝える': { source:[['消費者庁：食物アレルギー表示に関する情報', 'https://www.caa.go.jp/policies/policy/food_labeling/food_sanitation/allergy/']], checked:'2026年12月15日' },
});
})();
