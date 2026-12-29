/* UIコンポーネント辞典 — あとから足した項目（見本とコードを1つの元から作る。WD は data/web-design-core.js） */
(function(){
const H = 280;   // 2つの節の見本の高さ

WD.add('input', { title:'範囲・順番・書き直しを、その場で', note:'べつの画面を開かずに、見ている所をそのまま動かして決める部品です。マウス・指・キーボードの、どれでも最後まで使えます。', items:[

/* ---------- 1. 値段の範囲 ---------- */
WD.item({
  cls:'fe-price', h:H, name:'両はしを動かして、値段の範囲をしぼる', en:'dual-thumb range slider (price filter)', tags:['しぼりこみ','予約'], hint:'丸を動かす',
  desc:'<b>つまみが2つあるスライダー</b>。安い方と高い方のはしを動かすと、範囲に入る部屋の数がすぐ変わる。2つのつまみは、すれちがわない。後ろに件数の山を敷くと、どのあたりに多いかも分かる。値段や広さを、だいたいの間で探す時に。',
  prompt:'ホテルの空室検索に、一泊の料金をしぼるスライダーを付けて。つまみは2つで、2万円から12万円まで2,000円きざみ。1万円手前で止めて、追いこさせないで。後ろに部屋数を細い棒の山で敷き、範囲の中だけ濃い色に。動かす間に、上の料金と部屋数もすぐ変えて。押した所に近いつまみが動くように。値は input type="range" 2つで持って。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif&text=0123456789%2C&display=swap">',
  html:`
    <header><span>一泊の料金（円）　2名</span><span role="status"><b class="count"></b>室</span></header>
    <p class="yen"><b class="from"></b><i></i><b class="to"></b></p>
    <div class="chart">
      <div class="rooms" aria-hidden="true"></div>
      <input class="low" type="range" min="20000" max="120000" step="2000" value="36000" aria-label="安い方"><i class="end a"></i>
      <input class="high" type="range" min="20000" max="120000" step="2000" value="84000" aria-label="高い方"><i class="end b"></i>
    </div>
    <footer><span>2万円</span><span>12万円</span></footer>`,
  css:`
    @property --fe-price-a{ syntax:"<number>"; inherits:true; initial-value:0; }
    @property --fe-price-b{ syntax:"<number>"; inherits:true; initial-value:1; }
    .fe-price{ --ground:#e6eae9; --ink:#14242a; --sea:#0b6170; --faint:#a9b6b8; padding:14px 24px 0; background:var(--ground); color:var(--ink); font-size:12.5px; animation:fe-price-open 1.1s .25s cubic-bezier(.65, 0, .35, 1) backwards; }
    .fe-price :is(header, footer, .yen){ display:flex; justify-content:space-between; align-items:baseline; margin:0; }
    .fe-price .count{ margin-right:2px; font:400 22px/1 "Instrument Serif", "Times New Roman", serif; }
    .fe-price .yen{ align-items:center; gap:12px; margin-top:2px; }
    .fe-price .yen b{ font:400 calc(clamp(38px, 14cqw, 54px) * var(--fit, 1))/56px "Instrument Serif", "Times New Roman", serif; letter-spacing:-.03em; }
    .fe-price .yen i{ flex:1; min-width:16px; height:1px; background:var(--ink); }

    /* --fe-price-a と -b は、2つのつまみの場所（0〜1） */
    .fe-price .chart{ position:relative; height:130px; margin-top:10px; border-bottom:1px solid var(--faint); cursor:ew-resize; touch-action:pan-y; user-select:none; -webkit-user-select:none; }
    .fe-price .rooms{ position:absolute; inset:0; display:flex; align-items:flex-end; color:var(--faint); pointer-events:none; }
    .fe-price .rooms.in{ color:var(--sea); clip-path:inset(0 calc(100% - 100% * var(--fe-price-b)) 0 calc(100% * var(--fe-price-a))); }
    .fe-price .rooms i{ flex:1; background:linear-gradient(currentColor, currentColor) 50% / 2px 100% no-repeat; }

    /* 値は、すき通った input 2つが持つ（矢印キーと読み上げのため）。マウスと指は .chart で受けて、近い方を動かす */
    .fe-price input{ position:absolute; left:-22px; bottom:-22px; width:calc(100% + 44px); height:44px; margin:0; opacity:0; pointer-events:none; }
    .fe-price .chart::after{ content:""; position:absolute; inset:0 -22px -24px; }   /* 押せる所を、丸の外まで広げる */

    /* 見えるつまみは、細い縦の線と、小さな丸 */
    .fe-price .end{ position:absolute; top:0; bottom:0; width:1px; background:var(--ink); pointer-events:none; }
    .fe-price .a{ left:calc(100% * var(--fe-price-a)); } .fe-price .b{ left:calc(100% * var(--fe-price-b)); }
    .fe-price .end::after{ content:""; position:absolute; left:-10px; bottom:-11px; width:21px; height:21px; border:1px solid var(--ink); border-radius:50%; background:#fff; }
    .fe-price .pull + .end::after{ background:var(--ink); }
    .fe-price input:focus-visible + .end::after{ box-shadow:0 0 0 3px var(--ground), 0 0 0 5px var(--sea); }
    .fe-price .chart + footer{ margin-top:13px; line-height:1.4; }
    @keyframes fe-price-open{ from{ --fe-price-a:0; --fe-price-b:1; } }
    @media (prefers-reduced-motion:reduce){ .fe-price{ animation:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), low = $('.low'), high = $('.high'), MIN = +low.min, MAX = +low.max, STEP = +low.step, GAP = 10000;
    // 料金ごとの部屋数（2万円から2,000円きざみ）
    const rooms = [1, 2, 2, 4, 5, 7, 9, 12, 14, 17, 19, 18, 20, 17, 15, 16, 12, 11, 9, 10, 8, 7, 5, 6, 5, 6, 8, 9, 11, 10, 12, 9, 8, 6, 7, 5, 4, 4, 3, 2, 3, 2, 1, 2, 1, 1, 0, 1, 1, 1];
    $('.rooms').innerHTML = rooms.map((n) => `<i style="height:${n * 5}%"></i>`).join('');
    const inner = $('.rooms').cloneNode(true); inner.classList.add('in'); $('.rooms').after(inner);

    const yen = (n) => n.toLocaleString('ja-JP'), at = (v) => (v - MIN) / (MAX - MIN);
    const update = (moved) => {
      // ここが主役：動かした方を、もう片方の手前で止める。これで、すれちがわない
      if (moved === low) low.value = Math.min(low.value, high.value - GAP);
      if (moved === high) high.value = Math.max(high.value, +low.value + GAP);
      const from = +low.value, to = +high.value;
      root.style.setProperty('--fe-price-a', at(from)); root.style.setProperty('--fe-price-b', at(to));
      root.style.setProperty('--fit', from >= 100000 ? .84 : 1);   // どちらも6けたの時だけ、字を少し小さくして、間の線を残す
      $('.from').textContent = yen(from); $('.to').textContent = yen(to);
      low.setAttribute('aria-valuetext', yen(from) + '円から'); high.setAttribute('aria-valuetext', yen(to) + '円まで');
      $('.count').textContent = rooms.slice((from - MIN) / STEP, (to - MIN) / STEP).reduce((a, b) => a + b, 0);
    };
    low.addEventListener('input', () => update(low));
    high.addEventListener('input', () => update(high));
    // 押した所に近い方のつまみを、そのまま引く
    const chart = $('.chart'); let near = null, grip = 0;
    const gap = (e, input) => e.clientX - chart.getBoundingClientRect().left - at(input.value) * chart.clientWidth;   // つまみから、押した所までの長さ
    const pull = (e) => { near.value = +near.value + (gap(e, near) - grip) / chart.clientWidth * (MAX - MIN); update(near); };
    chart.addEventListener('pointerdown', (e) => {
      if (near || e.button) return;
      near = Math.abs(gap(e, low)) < Math.abs(gap(e, high)) ? low : high;
      grip = Math.abs(gap(e, near)) < 22 ? gap(e, near) : 0;   // 丸を押した時は動かさない。離れた所を押した時は、そこへ来る
      near.classList.add('pull'); chart.setPointerCapture(e.pointerId); pull(e);
    });
    chart.addEventListener('pointermove', (e) => { if (near) pull(e); });
    ['pointerup', 'pointercancel'].forEach((type) => chart.addEventListener(type, () => {
      if (!near) return;
      near.classList.remove('pull'); near.focus({ preventScroll:true, focusVisible:false }); near = null;   // 続けて矢印キーでも動かせる
    }));
    update();
  },
}),

/* ---------- 2. 並べかえる一覧 ---------- */
WD.item({
  cls:'fe-order', h:H, name:'つかんで並べかえる一覧', en:'drag-and-drop reorderable list', tags:['順番','ドラッグ'], hint:'右の印をつかむ',
  desc:'行をつかんで上下に動かすと、<b>ほかの行がよけて、入る場所を空ける</b>。順番を決める一覧に。引けない人もいるので、右の印を選んで <kbd>↑</kbd><kbd>↓</kbd> でも動かせて、何番目になったかを読み上げにも伝える。',
  prompt:'アルバムの曲順を、行を引いて並べかえられる一覧にして。曲名は大きな明朝で。つかんだ行は地を1段明るくし、ほかの行は0.25秒ですべってよけて。指では右の印だけでつかみ、ほかの所ではページを送れるように。印にフォーカスがある時は上下の矢印キーで動かし、「汽水、3番目へ」と aria-live で伝えて。Esc でつかむ前にもどして。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500&text=遠い灯汽水白坂十月の窓&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif&text=A0123456789%3A&display=swap">',
  html:`
    <header><b>A</b><span>遠い灯</span><time>21:40</time></header>
    <ol>
      <li><b>汽水</b><time>4:12</time><button type="button" aria-label="汽水を動かす。上下の矢印キー"></button></li>
      <li><b>白い坂</b><time>5:36</time><button type="button" aria-label="白い坂を動かす。上下の矢印キー"></button></li>
      <li><b>十月の窓</b><time>3:48</time><button type="button" aria-label="十月の窓を動かす。上下の矢印キー"></button></li>
      <li><b>遠い灯</b><time>8:04</time><button type="button" aria-label="遠い灯を動かす。上下の矢印キー"></button></li>
    </ol>
    <p role="status"></p>`,
  css:`
    .fe-order{ --ground:#2a1418; --lift:#47222a; --text:#f0dcd5; --thin:#7d545a; --ember:#f08a68; background:var(--ground); color:var(--text); }
    .fe-order :is(time, header b){ font-family:"Instrument Serif", "Times New Roman", serif; font-size:16px; }
    .fe-order header{ display:flex; align-items:baseline; gap:12px; height:76px; padding:0 20px; font-size:13px; }
    .fe-order header b{ font-weight:400; font-size:92px; line-height:84px; letter-spacing:-.04em; color:var(--ember); }
    .fe-order header time{ margin-left:auto; }

    .fe-order ol{ position:relative; margin:0; padding:0; list-style:none; counter-reset:fe-order; }
    .fe-order li{ position:relative; display:flex; align-items:center; height:51px; padding-left:20px; background:var(--ground); counter-increment:fe-order; cursor:grab; user-select:none; -webkit-user-select:none; transition:background-color .25s; }
    .fe-order li::before{ content:counter(fe-order); width:34px; font:400 16px/1 "Instrument Serif", "Times New Roman", serif; }
    .fe-order li::after{ content:""; position:absolute; inset:0 20px auto; height:1px; background:var(--thin); }
    .fe-order li b{ flex:1; font:500 25px/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.02em; }
    .fe-order li button{ align-self:stretch; width:64px; padding:0; border:0; border-radius:0; background:linear-gradient(var(--text) 1px, transparent 0 7px, var(--text) 0 8px, transparent 0) 58% calc(50% + 1px) / 20px 9px no-repeat; cursor:grab; touch-action:none; }

    /* つかんでいる行だけ、地を明るくして前へ出す */
    .fe-order .held{ z-index:1; background-color:var(--lift); box-shadow:0 14px 30px -10px rgb(0 0 0 / .6); cursor:grabbing; }
    .fe-order .held button{ cursor:grabbing; }
    .fe-order .held::after{ inset-inline:0; background:var(--ember); }
    .fe-order li button:focus-visible{ outline:2px solid var(--ember); outline-offset:-6px; }
    .fe-order p{ position:absolute; clip-path:inset(50%); }   /* 読み上げにだけ伝える */`,
  js:(root) => {
    const list = root.querySelector('ol'), rows = () => [...list.children], still = matchMedia('(prefers-reduced-motion: reduce)').matches, EASE = 'cubic-bezier(.2, .7, .1, 1)';
    const say = (row) => { root.querySelector('p').textContent = `${row.querySelector('b').textContent}、${rows().indexOf(row) + 1}番目へ`; };

    // ここが主役：row を to 番目へ。row は動かさずに、となりの行を反対側へ移す（つかんだ手と、キーの位置が切れない）
    const place = (row, to, quick = still) => {
      const all = rows(), from = all.indexOf(row), top = new Map(all.map((x) => [x, x.offsetTop]));
      if (to === from || to < 0 || to >= all.length) return false;
      if (to > from) row.before(...all.slice(from + 1, to + 1)); else row.after(...all.slice(to, from));
      // 前の場所から、いまの場所まで、すべらせる
      for (const x of all) if (!quick && !x.matches('.held') && top.get(x) !== x.offsetTop) x.animate([{ transform:`translateY(${top.get(x) - x.offsetTop}px)` }, { transform:'none' }], { duration:250, easing:EASE });
      return true;
    };

    let held = null, intro = null;
    const undo = (e) => { if (e.key === 'Escape' && held){ place(held.row, held.from); drop(); } };   // つかんでいる間の Esc で、元の順番へ
    const drop = () => {
      if (!held) return;
      const { row } = held, at = row.style.transform; held = null; document.removeEventListener('keydown', undo);
      row.style.transform = ''; say(row);
      row.animate([{ transform:at || 'none' }, { transform:'none' }], { duration:still ? 0 : 220, easing:EASE }).onfinish = () => { if (held?.row !== row) row.classList.remove('held'); };
    };
    list.addEventListener('pointerdown', (e) => {
      const row = e.target.closest('li');
      if (!row || held || e.button || (e.pointerType !== 'mouse' && !e.target.closest('button'))) return;   // 指は、右の印だけ
      intro?.cancel();
      held = { row, id:e.pointerId, from:rows().indexOf(row), grip:e.clientY - row.getBoundingClientRect().top };
      row.classList.add('held'); row.setPointerCapture(e.pointerId); document.addEventListener('keydown', undo);
    });
    list.addEventListener('pointermove', (e) => {
      if (!held || e.pointerId !== held.id) return;
      const { row, grip } = held, box = list.getBoundingClientRect();
      const y = Math.min(list.clientHeight - row.offsetHeight, Math.max(0, e.clientY - box.top - grip));   // 一覧の外へは出さない
      place(row, Math.round(y / row.offsetHeight));
      row.style.transform = `translateY(${y - row.offsetTop}px)`;
    });
    ['pointerup', 'pointercancel'].forEach((type) => list.addEventListener(type, drop));

    root.addEventListener('keydown', (e) => {
      const row = e.target.closest('li'), step = { ArrowUp:-1, ArrowDown:1 }[e.key];
      if (!row || !step) return;
      e.preventDefault(); intro?.cancel();
      if (place(row, rows().indexOf(row) + step)) say(row);
    });

    // 開いた時に1回だけ、いちばん下の行を1つ上へ動かして見せる
    const show = async () => {
      const row = list.lastElementChild, move = (x, to, delay, duration) => x.animate([{ transform:'none' }, { transform:`translateY(${to}%)` }], { delay, duration, easing:'cubic-bezier(.65, 0, .35, 1)', fill:'forwards' });
      const both = [move(row, -100, 700, 900), move(row.previousElementSibling, 100, 1000, 350)];   // 半分まで来たら、となりの行がよけて、空いた所へ入る
      intro = { cancel:() => both.forEach((x) => x.cancel()) };
      row.classList.add('held');
      try { await both[0].finished; place(row, 2, true); intro.cancel(); } catch { /* 途中で触られた時 */ }
      if (held?.row !== row) row.classList.remove('held');
      intro = null;
    };
    if (!still) show();
    return () => document.removeEventListener('keydown', undo);
  },
}),

/* ---------- 3. その場で書き直す ---------- */
WD.item({
  cls:'fe-edit', h:H, name:'その場で書き直す（インライン編集）', en:'inline editing (click to edit)', tags:['書き直し','写真'], hint:'題や日付を押す',
  desc:'見えている字を押すと、<b>同じ場所・同じ大きさのまま、書きこめる欄に変わる</b>。<kbd>Enter</kbd> で決まり、<kbd>Esc</kbd> で前の字にもどる。題や日付を1つだけ直したい時に。ふだんから細い下線を付けて、書き直せる字だと分かるようにしておく。',
  prompt:'写真集の画面で、題・場所・日付を、その場で書き直せるようにして。字を押すと、同じ書体と大きさの入力欄に変わり、中の字を全部選んで。Enter か「決める」で保存、Esc か「やめる」で元の字にもどして。空のまま決めたら、元の字を残して。長い題は字を小さくして1行に収め、残りの字数も出して。ふだんは灰色の細い線、書く間は青い線に。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500&display=swap">',
  html:`
    <canvas role="img" aria-label="朝の光がさす、アーチの回廊の写真"></canvas>
    <div class="words">
      <p class="title" data-label="題" data-max="14"><button type="button">回廊、朝</button></p>
      <p data-label="場所" data-max="8"><button type="button">西の修道院</button></p>
      <p data-label="日付" data-max="12"><button type="button">2027年6月5日</button></p>
    </div>
    <p class="credit">午前の建物　全12点のうち3</p>
    <div class="act" hidden><span aria-live="polite"></span><button class="no" type="button">やめる</button><button class="ok" type="button">決める</button></div>`,
  css:`
    .fe-edit{ --ink:#1c2630; --blue:#1d5f8a; --line:#b4bfc6; background:#f6f8f9; color:var(--ink); }
    .fe-edit canvas{ display:block; width:100%; height:126px; object-fit:cover; }
    .fe-edit .words{ display:grid; grid-template-columns:1fr 126px; gap:0 16px; padding:4px 20px 0; }
    .fe-edit .words p{ position:relative; margin:0; }
    .fe-edit .title{ grid-column:1 / -1; }

    /* ここが主役：ふだんの字（button）と、書きこむ欄（input）を、同じ書体・大きさ・高さ・余白にする。替わっても、字は動かず、線だけが横へのびる */
    .fe-edit .words :is(button, input){ display:block; width:100%; height:44px; margin:0; padding:0; overflow:hidden; border:0; border-bottom:1px solid var(--line); border-radius:0; background:none; color:inherit; font:500 min(16px, calc((100cqw - 182px) / var(--n, 6)))/43px "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; text-align:left; white-space:nowrap; }
    .fe-edit .words p:last-child :is(button, input){ font-size:16px; }
    .fe-edit .title :is(button, input){ height:52px; font:500 min(31px, calc((100cqw - 40px) / var(--n, 8)))/51px "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; }
    .fe-edit .words button{ width:fit-content; cursor:text; transition:border-color .2s; }
    .fe-edit .words button:hover{ border-color:var(--blue); }
    .fe-edit .words button[hidden]{ display:none; }
    .fe-edit .words input{ border-color:transparent; caret-color:var(--blue); }
    .fe-edit .words input::selection{ background:#c6dfee; }
    .fe-edit .words p:has(input)::after{ content:""; position:absolute; inset:auto 0 0; height:2px; background:var(--blue); transform-origin:0 0; animation:fe-edit-line .5s cubic-bezier(.2, .7, .1, 1) backwards; }
    @keyframes fe-edit-line{ from{ transform:scaleX(.3); } }
    .fe-edit .words .show:not(:focus){ background:linear-gradient(#c6dfee, #c6dfee) 0 50% / var(--mark) 74% no-repeat; animation:fe-edit-mark .5s cubic-bezier(.65, 0, .35, 1) backwards; }   /* 見本で、ひとりでに開いた時の「全部選んだ」印 */
    @keyframes fe-edit-mark{ from{ background-size:0 74%; } }
    .fe-edit .words .saved{ animation:fe-edit-saved .9s cubic-bezier(.2, .7, .1, 1); }
    @keyframes fe-edit-saved{ from{ color:var(--blue); border-color:var(--blue); } }

    .fe-edit :is(.credit, .act){ position:absolute; left:20px; right:20px; bottom:6px; height:44px; margin:0; }
    .fe-edit .credit{ font-size:12px; line-height:44px; color:#52626d; }
    .fe-edit .act{ display:flex; align-items:center; gap:4px; background:#f6f8f9; }
    .fe-edit .act span{ flex:1; font-size:12.5px; }
    .fe-edit .full span{ color:#a5381b; font-weight:700; }
    .fe-edit .act[hidden]{ display:none; }
    .fe-edit .act button{ width:88px; height:44px; padding:0; border:0; border-radius:0; background:none; font-size:13.5px; font-weight:700; cursor:pointer; }
    .fe-edit .act .ok{ background:var(--blue); color:#fff; }
    .fe-edit .words input:focus-visible{ outline:none; }   /* 枠の代わりに、青い線を太くする */
    .fe-edit .words p:has(input:focus-visible)::after{ height:4px; }
    .fe-edit button:focus-visible{ outline:2px solid var(--blue); outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .fe-edit .words :is(.saved, .show, p)::after, .fe-edit .words :is(.saved, .show){ animation:none !important; } }`,
  js:(root) => {
    const act = root.querySelector('.act'), words = root.querySelector('.words');
    let now = null, timer = 0;   // now：書き直している所 { text, input }
    // 長い題は、字を小さくして1行に収める。残りの字数も出す
    const fit = (p, text) => { p.style.setProperty('--n', Math.max(p.matches('.title') ? 8 : 6, text.length)); const left = p.dataset.max - text.length; act.firstChild.textContent = left ? `あと${left}字` : `${p.dataset.max}字まで`; act.classList.toggle('full', !left); };
    const open = (text, focus = true) => {
      close(true); clearTimeout(timer);
      const input = document.createElement('input'), p = text.parentElement;
      input.value = text.textContent; input.maxLength = p.dataset.max; input.setAttribute('aria-label', p.dataset.label);
      text.hidden = true; text.classList.remove('saved'); p.append(input); act.hidden = false; fit(p, input.value);
      input.addEventListener('input', () => fit(p, input.value));
      now = { text, input };
      if (focus){ input.focus({ preventScroll:true }); input.select(); }
    };
    const close = (save, back = false) => {
      if (!now) return;
      const { text, input } = now, value = input.value.trim(); now = null;
      if (save && value && value !== text.textContent){ text.textContent = value; text.classList.add('saved'); }
      fit(text.parentElement, text.textContent);
      text.hidden = false; input.remove(); act.hidden = true;
      if (back) text.focus({ preventScroll:true });
    };
    words.addEventListener('click', (e) => { if (e.target.matches('button')) open(e.target); });
    root.addEventListener('keydown', (e) => {
      if (!now || e.isComposing) return;   // 日本語を変換している間の Enter では、決めない
      if (e.key === 'Enter' && e.target === now.input){ e.preventDefault(); close(true, true); }
      if (e.key === 'Escape'){ e.preventDefault(); close(false, true); }
    });
    act.addEventListener('pointerdown', (e) => e.preventDefault());   // 押した時に、欄からフォーカスが外れないように
    act.addEventListener('click', (e) => { if (e.target.matches('button')) close(e.target.matches('.ok'), true); });
    // ほかの所を押した時は、書いた字を残して閉じる
    root.addEventListener('focusout', (e) => { if (now && document.hasFocus() && !root.contains(e.relatedTarget)) close(true); });
    // 開いた時に1回だけ：字が、その場で欄に変わるところを見せる
    const show = () => { const text = words.querySelector('button'), wide = text.offsetWidth; open(text, false); now.input.classList.add('show'); now.input.style.setProperty('--mark', wide + 'px'); };
    timer = setTimeout(show, 900);

    // 絵：自分のサイトでは、ここを写真（<img>）に替える。奥へ重なるアーチを、うすい階調の面だけで描く
    const cv = root.querySelector('canvas'), g = cv.getContext('2d'), W = 520, HT = 126;
    cv.width = W * 2; cv.height = HT * 2; g.scale(2, 2);
    const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t))})`;
    g.fillStyle = '#c3ced5'; g.fillRect(0, 0, W, HT);
    for (let k = 0; k < 8; k++){
      const t = k / 7, w = 236 - 208 * t ** .72, x = 250 + 44 * t, top = -92 + 136 * t ** .72, foot = 420 - 300 * t ** .72;
      const arch = (dx) => { g.beginPath(); g.moveTo(x - w + dx, foot); g.lineTo(x - w + dx, top + w); g.arc(x + dx, top + w, w, Math.PI, 0); g.lineTo(x + w + dx, foot); g.closePath(); };
      const f = g.createLinearGradient(x - w, 0, x + w, 0);
      f.addColorStop(0, mix([72, 90, 104], [92, 88, 90], t)); f.addColorStop(.45, mix([128, 148, 161], [168, 146, 130], t)); f.addColorStop(1, mix([206, 218, 224], [246, 218, 178], t));
      arch(0); g.fillStyle = f; g.fill();
      g.save(); arch(0); g.clip(); g.filter = `blur(${10 - 6 * t}px)`; arch(18 - 12 * t); g.fillStyle = `rgba(255, 240, 214, ${.16 + .2 * t})`; g.fill(); g.restore();
      if (k === 7){ const s = g.createLinearGradient(0, top, 0, HT); s.addColorStop(0, '#fbe3b4'); s.addColorStop(1, '#fff6e2'); arch(0); g.fillStyle = s; g.fill(); }
    }
    for (let i = 0; i < 14000; i++){ g.fillStyle = `rgba(${i % 2 ? '0, 0, 0' : '255, 255, 255'}, ${Math.random() * .06})`; g.fillRect(Math.random() * W, Math.random() * HT, 1, 1); }   // 写真の粒
    return () => clearTimeout(timer);
  },
}),

/* ---------- 4. メンション ---------- */
WD.item({
  cls:'fe-mention', h:H, name:'@で人を呼ぶ入力欄（メンション）', en:'@mention autocomplete', tags:['書きこみ','知らせる'], hint:'名前を選ぶ',
  desc:'文の途中で<b>「@」を打つと、呼べる人の候補が出る</b>。続けて読みを打つとしぼられ、<kbd>↑</kbd><kbd>↓</kbd> と <kbd>Enter</kbd> で選べる。選んだ名前には色が付き、その人に知らせが届く。図面や書類の横の書きこみ、チームの日誌に。',
  prompt:'図面への書きこみ欄で、@ を打ったら、担当の4人が下からせり上がるように。2列2段で、名字を大きく、名前と担当を小さく。続けて打った字で、名前と読みがなからしぼって。上下の矢印で選び、Enter か Tab で決まり、Esc で閉じて。選んだ名前はうすい朱色の地で、途中で行を分けず、1回で丸ごと消えるように。変換中の Enter では決めないで。',
  html:`
    <svg class="plan" viewBox="0 80 520 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        <defs><path id="fe-mention-wall" d="M146 80v30M146 148v182M416 80v70M416 150v180M146 330h48M232 330h34M304 330h112M236 80v4M236 122v28M146 150h22M206 150h46M290 150h126M326 150v96M326 284v46"/></defs>
        <path stroke-width=".6" stroke-dasharray="14 3 2 3" d="M146 80v280M236 80v280M326 80v280M416 80v280M0 150h520M0 330h520"/>
        <path stroke-width=".6" d="M326 82h90M326 89h90M326 96h90M326 103h90M326 110h90M326 117h90M326 124h90M326 131h90M326 138h90M50 150v180M58 150v180M66 150v180M74 150v180M82 150v180M90 150v180M98 150v180M106 150v180M114 150v180M122 150v180M130 150v180M138 150v180M156 326v-44h70v44M165 326v-44M174 326v-44M183 326v-44M192 326v-44M201 326v-44M210 326v-44M219 326v-44M344 262h54v44h-54zM371 262v44M250 270h42v30h-42z"/>
        <use href="#fe-mention-wall" stroke-width="7"/><use href="#fe-mention-wall" stroke="var(--paper)" stroke-width="5"/>
        <path stroke-width=".8" d="M168 150v-38a38 38 0 0 1 38 38M194 330v-38a38 38 0 0 1 38 38M146 110h-38a38 38 0 0 0 38 38M252 150v-38a38 38 0 0 1 38 38M236 84h38a38 38 0 0 1-38 38M326 246h-38a38 38 0 0 0 38 38"/>
        <circle cx="196" cy="100" r="15" stroke-width=".8"/>
      </g>
    </svg>
    <i class="pin" aria-hidden="true">3</i>
    <div class="sheet">
      <div class="field">
        <div class="paint" aria-hidden="true"></div>
        <textarea role="combobox" aria-label="図面への書きこみ。@で担当の人を呼ぶ" aria-autocomplete="list" aria-expanded="false" aria-controls="fe-mention-list" placeholder="@ で、担当を呼ぶ"></textarea>
      </div>
      <ul id="fe-mention-list" role="listbox" aria-label="担当の人" hidden>
        <li role="option" id="fe-mention-1" data-yomi="ほしのみつき"><b>星野</b><span>みつき</span><small>構造</small></li>
        <li role="option" id="fe-mention-2" data-yomi="はやかわけい"><b>早川</b><span>けい</span><small>設備</small></li>
        <li role="option" id="fe-mention-3" data-yomi="もりたあおい"><b>森田</b><span>あおい</span><small>照明</small></li>
        <li role="option" id="fe-mention-4" data-yomi="みうらなお"><b>三浦</b><span>なお</span><small>庭</small></li>
      </ul>
      <div class="send"><p role="status"></p><button type="button">書きこむ</button></div>
    </div>`,
  css:`
    .fe-mention{ --paper:#d9dfdf; --ink:#13262e; --line:#c2cbcc; --mark:#d2411f; --size:clamp(21px, 7.4cqw, 28px); background:var(--paper); color:var(--ink); }
    .fe-mention .plan{ position:absolute; inset:0; width:100%; height:100%; color:#4d626b; }
    /* 図面の1か所から、書きこみまで、朱色の線を下ろす */
    .fe-mention .pin{ position:absolute; left:20px; top:22px; width:26px; height:26px; border-radius:50%; background:var(--mark); color:#fff; font:700 13px/26px "Zen Kaku Gothic New", "Hiragino Sans", sans-serif; text-align:center; }
    .fe-mention .pin::after{ content:""; position:absolute; left:12.5px; top:100%; width:1px; height:240px; background:var(--mark); }

    .fe-mention .sheet{ position:absolute; inset:auto 0 0; background:#fff; box-shadow:0 200px 0 #fff; }
    /* ここが主役：入力欄の後ろに、同じ書体・同じ大きさの字をすき通らせて重ね、名前の所だけ地の色を付ける */
    .fe-mention .field{ position:relative; overflow:hidden; }
    .fe-mention :is(.paint, textarea){ width:100%; margin:0; padding:12px 20px 8px; border:0; border-radius:0; background:none; font:500 var(--size)/1.4 "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; letter-spacing:-.02em; white-space:pre-wrap; word-break:keep-all; overflow-wrap:anywhere; }   /* keep-all：言葉の途中で行を分けない */
    .fe-mention .paint{ position:absolute; inset:0 0 auto; color:transparent; pointer-events:none; }
    .fe-mention mark{ padding:3px 0; background:linear-gradient(var(--mark), var(--mark)) 0 100% / 100% 2px no-repeat #fbdcd2; color:transparent; }
    .fe-mention textarea{ position:absolute; inset:0; height:100%; overflow:hidden auto; scrollbar-width:none; color:var(--ink); caret-color:var(--mark); resize:none; }
    .fe-mention textarea::placeholder{ color:#5a6a70; }
    .fe-mention .field::before{ content:""; position:absolute; z-index:1; inset:0 0 auto; height:12px; background:#fff; }   /* 4行目から先で、上のはしに切れた字を見せない */
    .fe-mention textarea:focus-visible{ outline:none; }
    .fe-mention .field:has(:focus-visible)::after{ content:""; position:absolute; z-index:1; inset:0; border:2px solid var(--ink); pointer-events:none; }

    .fe-mention ul{ display:grid; grid-template-rows:repeat(2, 60px); grid-auto-flow:column; grid-auto-columns:1fr; margin:0; padding:0; list-style:none; }
    .fe-mention :is(ul, li, .send)[hidden]{ display:none; }
    .fe-mention li{ display:grid; grid-template-columns:auto 1fr; align-content:center; column-gap:8px; padding:0 0 0 20px; border-top:1px solid var(--line); cursor:pointer; }
    .fe-mention li:nth-child(n + 3){ border-left:1px solid var(--line); }
    .fe-mention li b{ grid-row:span 2; font-size:30px; font-weight:900; line-height:36px; letter-spacing:-.04em; }
    .fe-mention li :is(span, small){ font-size:12px; font-weight:700; line-height:17px; }
    .fe-mention li small{ font-weight:500; }
    .fe-mention li[aria-selected=true]{ border-color:var(--mark); background:var(--mark); color:#fff; }

    .fe-mention .send{ display:flex; justify-content:space-between; height:52px; padding-left:20px; border-top:1px solid var(--line); }
    .fe-mention p{ margin:0; font-size:15px; font-weight:700; line-height:51px; }
    .fe-mention button{ width:112px; padding:0; border:0; border-radius:0; background:var(--ink); color:#fff; font-size:14px; font-weight:700; cursor:pointer; }
    .fe-mention button:focus-visible{ outline:2px solid #fff; outline-offset:-5px; }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), area = $('textarea'), paint = $('.paint'), list = $('ul'), note = $('p'), sheet = $('.sheet'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const people = [...list.children], nameOf = (li) => li.children[0].textContent + li.children[1].textContent;
    const called = `@\u2060?(?:${people.map(nameOf).join('|')})`;   // \u2060：@ と名前の間で行を分けない、幅の無い字
    let found = [], on = 0, at = 0, tall = 0;

    const update = () => {
      // 呼んだ名前の後ろに、色を付ける
      paint.replaceChildren(...area.value.split(new RegExp(`(${called})`)).map((text, i) => {
        if (i % 2 === 0) return text;
        const m = document.createElement('mark'); m.textContent = text; return m;
      }), '\u200b');
      // 欄は、2行から3行まで、字に合わせてのびる。4行目からは、中で送る
      const line = parseFloat(getComputedStyle(paint).lineHeight);
      $('.field').style.height = 20 + Math.min(3, Math.max(2, Math.round((paint.offsetHeight - 20) / line))) * line + 'px';
      if (area.selectionStart === area.value.length) area.scrollTop = area.scrollHeight;
      follow();
      // 候補
      people.forEach((li) => { li.hidden = !found.includes(li); li.setAttribute('aria-selected', String(li === found[on])); });
      list.hidden = !found.length; $('.send').hidden = !!found.length; area.setAttribute('aria-expanded', String(!!found.length));
      if (found.length) area.setAttribute('aria-activedescendant', found[on].id); else area.removeAttribute('aria-activedescendant');
      // 高さが変わった分だけ、下からせり上がる
      const before = tall; tall = sheet.offsetHeight;
      if (before && before !== tall && !still) sheet.animate([{ transform:`translateY(${tall - before}px)` }, { transform:'none' }], { duration:350, easing:'cubic-bezier(.2, .7, .1, 1)' });
    };
    const follow = () => { paint.style.transform = `translateY(${-area.scrollTop}px)`; };
    const close = () => { if (found.length){ found = []; update(); } };
    // カーソルのすぐ前が「@…」なら、名前か読みが合う人を出す
    const look = () => {
      const m = area.value.slice(0, area.selectionStart).match(/@([^\s@]*)$/), word = m ? m[1] : '';
      found = m && !people.some((li) => nameOf(li) === word) ? people.filter((li) => nameOf(li).includes(word) || li.dataset.yomi.startsWith(word)) : [];
      on = 0; at = m ? m.index : 0; update();
    };
    const choose = (li) => {
      area.focus({ preventScroll:true });
      area.setRangeText(`@\u2060${nameOf(li)} `, at, area.selectionStart, 'end');
      found = []; update();
    };

    area.addEventListener('input', () => { note.textContent = ''; look(); });
    area.addEventListener('scroll', follow);
    area.addEventListener('click', look);
    area.addEventListener('blur', close);
    area.addEventListener('keydown', (e) => {
      if (e.isComposing) return;   // 日本語を変換している間は、何もしない
      if (e.key === 'Backspace' && area.selectionStart === area.selectionEnd){
        const m = area.value.slice(0, area.selectionStart).match(new RegExp(called + '$'));
        if (m) area.setSelectionRange(m.index, area.selectionStart);   // 名前ごと選んでから消す
      }
      if (!found.length) return;
      const step = { ArrowDown:1, ArrowUp:-1 }[e.key];
      if (step) on = (on + step + found.length) % found.length;
      else if (e.key === 'Enter' || e.key === 'Tab') return e.preventDefault(), choose(found[on]);
      else if (e.key === 'Escape') return close();
      else return;
      e.preventDefault(); update();
    });
    list.addEventListener('pointerdown', (e) => e.preventDefault());   // 候補を押しても、入力欄からフォーカスを外さない
    list.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) choose(li); });
    $('button').addEventListener('click', () => {
      const names = [...new Set(area.value.match(new RegExp(called, 'g')))].map((x) => x.replace(/^@\u2060?/, ''));
      if (!area.value.trim()) return area.focus({ preventScroll:true });
      note.textContent = names.length > 1 ? `${names.length}人に通知しました` : names.length ? `${names[0]}さんに通知` : '書きこみました';
      area.value = ''; update();
    });

    // 見本なので、@ を打った所から始める。候補は、少し待ってからせり上がる
    area.value = '壁を30cm下げたい。@';
    area.setSelectionRange(area.value.length, area.value.length);
    update();
    const timer = setTimeout(look, still ? 0 : 600), resize = new ResizeObserver(update); resize.observe(root);
    return () => { clearTimeout(timer); resize.disconnect(); };
  },
}),

/* ---------- 5. 切り抜き ---------- */
WD.item({
  cls:'fe-crop', h:H, name:'写真の切り抜き枠（クロップ）', en:'image cropper', tags:['写真','登録'], hint:'枠と角を引く',
  desc:'写真の上の枠を<b>つかんで動かし、角を引いて大きさを変える</b>と、使う所だけを切り抜ける。外側は暗くして、でき上がりの小さな絵をいつも横に見せる。表紙・顔写真・商品の写真を登録する時に。',
  prompt:'旅の記録の写真を、切り抜く画面を作って。写真の上に正方形の枠を置き、中を引くと動き、四すみを引くと、向かいの角を止めたまま大きさが変わるように。枠は写真の外に出さず、72pxより小さくしないで。外側は暗くし、枠の中に三分割の細い線を。丸と四角を選べて、でき上がりを左下にすぐ映して。矢印キーで動き、Shift と上下で大きさが変わるように。',
  html:`
    <div class="photo">
      <canvas class="whole" role="img" aria-label="夕方の砂丘の写真"></canvas>
      <div class="frame" tabindex="0" role="application" aria-label="切り抜く枠。矢印キーで動かす。Shiftと上下の矢印で大きさを変える"><i data-x="-1" data-y="-1"></i><i data-x="1" data-y="-1"></i><i data-x="-1" data-y="1"></i><i data-x="1" data-y="1"></i></div>
    </div>
    <canvas class="mini" width="280" height="280" role="img" aria-label="でき上がり"></canvas>
    <p role="status"></p>
    <div class="tool">
      <label><input type="radio" name="fe-crop-shape" value="square" checked>四角</label><label><input type="radio" name="fe-crop-shape" value="circle">丸</label>
      <button type="button">決める</button>
    </div>`,
  css:`
    .fe-crop{ --dark:#1b1517; --sand:#f0c7a4; --ease:cubic-bezier(.2, .7, .1, 1); background:var(--dark); color:#f7ece4; user-select:none; -webkit-user-select:none; }
    .fe-crop .photo{ position:relative; height:216px; overflow:hidden; }
    .fe-crop .whole{ position:absolute; left:50%; top:0; width:520px; height:216px; margin-left:-260px; }

    /* ここが主役：枠は透明。外側へ広がる大きな影で、枠の外だけを暗くする */
    .fe-crop .frame{ position:absolute; left:0; top:0; cursor:move; touch-action:none; }
    .fe-crop .frame::before{ content:""; position:absolute; z-index:-1; inset:0; border-radius:var(--round); box-shadow:0 0 0 1px #fff, 0 0 0 600px rgb(20 12 14 / .56); transition:border-radius .3s var(--ease); }
    /* 三分割の線 */
    .fe-crop .frame::after{ content:""; position:absolute; inset:0; border-radius:var(--round); background:linear-gradient(#fff, #fff) 33.33% 0 / 1px 100%, linear-gradient(#fff, #fff) 66.67% 0 / 1px 100%, linear-gradient(#fff, #fff) 0 33.33% / 100% 1px, linear-gradient(#fff, #fff) 0 66.67% / 100% 1px; background-repeat:no-repeat; opacity:.4; }
    /* 四すみ。押せる広さは44px、見えるのは L 字の線 */
    .fe-crop .frame i{ position:absolute; z-index:1; width:44px; height:44px; margin:-22px; touch-action:none; cursor:nwse-resize; }
    .fe-crop .frame i[data-x="1"]{ left:100%; } .fe-crop .frame i[data-y="1"]{ top:100%; }
    .fe-crop .frame i:nth-child(2), .fe-crop .frame i:nth-child(3){ cursor:nesw-resize; }
    .fe-crop .frame i::after{ content:""; position:absolute; inset:22px 4px 4px 22px; border:solid #fff; border-width:3px 0 0 3px; }
    .fe-crop .frame i:nth-child(2){ rotate:90deg; } .fe-crop .frame i:nth-child(3){ rotate:-90deg; } .fe-crop .frame i:nth-child(4){ rotate:180deg; }
    .fe-crop .frame:focus-visible{ outline:3px solid var(--sand); outline-offset:-6px; box-shadow:inset 0 0 0 3px var(--dark); }   /* 写真のはしでも切れないよう、枠の内側に */

    .fe-crop .mini{ position:absolute; left:14px; bottom:9px; width:46px; height:46px; border-radius:var(--round); transition:transform .5s var(--ease), border-radius .3s var(--ease); }
    .fe-crop .tool{ display:flex; align-items:center; gap:4px; height:64px; padding:0 14px 0 72px; }
    .fe-crop label{ position:relative; display:grid; place-items:center; width:48px; height:44px; font-size:13.5px; cursor:pointer; }
    .fe-crop input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-crop label::after{ content:""; position:absolute; left:10px; right:10px; bottom:7px; height:1px; background:var(--sand); transform:scaleX(0); transition:transform .3s var(--ease); }
    .fe-crop label:has(:checked)::after{ transform:none; }
    .fe-crop label:has(:focus-visible){ outline:2px solid var(--sand); outline-offset:-3px; }
    .fe-crop button{ height:44px; margin-left:auto; padding:0 18px; border:1px solid var(--sand); border-radius:0; background:none; color:var(--sand); font-size:13.5px; font-weight:700; cursor:pointer; transition:background-color .2s, color .2s; }
    .fe-crop button:hover{ background:var(--sand); color:var(--dark); }
    .fe-crop button:focus-visible{ outline:2px solid #fff; outline-offset:2px; }
    .fe-crop p{ position:absolute; left:20px; bottom:20px; margin:0; font-size:13.5px; line-height:24px; }

    /* 決めた後：でき上がりが、真ん中で大きくなる */
    .fe-crop.done .frame{ display:none; }
    .fe-crop.done .photo::after{ content:""; position:absolute; inset:0; background:rgb(20 12 14 / .84); }
    .fe-crop.done .mini{ transform:translate(calc(50cqw - 37px), -141px) scale(3.4); }
    .fe-crop.done label{ visibility:hidden; }
    @media (prefers-reduced-motion:reduce){ .fe-crop *, .fe-crop ::before, .fe-crop ::after{ transition:none !important; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), photo = $('.photo'), whole = $('.whole'), frame = $('.frame'), mini = $('.mini'), button = $('button'), MIN = 72;
    const keep = (v, min, max) => Math.min(max, Math.max(min, v));
    let box = { x:photo.clientWidth / 2 - 24, y:28, s:134 }, drag = null;   // 枠の左上と、1辺の長さ（px）

    const put = () => {
      const w = photo.clientWidth, h = photo.clientHeight, k = whole.width / whole.clientWidth;   // k：写真の画素と、画面の px の比
      box.s = keep(box.s, MIN, Math.min(w, h)); box.x = keep(box.x, 0, w - box.s); box.y = keep(box.y, 0, h - box.s);
      Object.assign(frame.style, { width:box.s + 'px', height:box.s + 'px', transform:`translate(${box.x}px, ${box.y}px)` });
      // でき上がり。保存する時も、同じ drawImage で書き出せる
      mini.getContext('2d').drawImage(whole, (box.x - whole.offsetLeft) * k, box.y * k, box.s * k, box.s * k, 0, 0, mini.width, mini.height);
    };
    frame.addEventListener('pointerdown', (e) => {
      if (drag || e.button) return;
      drag = { id:e.pointerId, px:e.clientX, py:e.clientY, corner:e.target.dataset.x && { x:+e.target.dataset.x, y:+e.target.dataset.y }, from:{ ...box } };
      frame.setPointerCapture(e.pointerId);
    });
    frame.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { corner, from } = drag, dx = e.clientX - drag.px, dy = e.clientY - drag.py;
      if (!corner) box = { ...from, x:from.x + dx, y:from.y + dy };
      else {
        // 向かいの角を止めたまま、写真の外へ出ない所まで
        const right = from.x + from.s, bottom = from.y + from.s;
        const room = Math.min(corner.x > 0 ? photo.clientWidth - from.x : right, corner.y > 0 ? photo.clientHeight - from.y : bottom);
        const s = keep(from.s + (dx * corner.x + dy * corner.y) / 2, MIN, room);
        box = { x:corner.x > 0 ? from.x : right - s, y:corner.y > 0 ? from.y : bottom - s, s };
      }
      put();
    });
    ['pointerup', 'pointercancel'].forEach((type) => frame.addEventListener(type, () => { drag = null; }));
    frame.addEventListener('keydown', (e) => {
      const [x, y] = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1] }[e.key] || [];
      if (x === undefined) return;
      e.preventDefault();
      if (e.shiftKey && y){ const s = keep(box.s - y * 8, MIN, photo.clientHeight); box = { x:box.x + (box.s - s) / 2, y:box.y + (box.s - s) / 2, s }; }   // 真ん中を止めて、大きさを変える
      else { box.x += x * 6; box.y += y * 6; }
      put();
    });

    const shape = () => root.style.setProperty('--round', $('input:checked').value === 'circle' ? '50%' : '0%');
    root.addEventListener('change', shape);
    button.addEventListener('click', () => {
      const done = root.classList.toggle('done');
      button.textContent = done ? 'やり直す' : '決める';
      $('p').textContent = done ? '表紙にしました' : '';
    });

    // 絵：自分のサイトでは、ここを、えらんだ写真（drawImage）に替える。稜線1本で、日なたと日かげを分けた砂丘
    const d = Math.min(2, devicePixelRatio), g = whole.getContext('2d'), W = 520 * d, HT = 216 * d;
    whole.width = W; whole.height = HT;
    const im = g.createImageData(W, HT), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t)));
    for (let i = 0; i < W * HT; i++){
      const x = (i % W) / d - 106, y = Math.floor(i / W) / d * 1.06, grain = (Math.random() - .5) * 12;
      const top = 66 + 30 * ((x - 150) / 150) ** 2 + 8 * Math.sin(x / 60), out = Math.min(1, Math.max(0, y - top));
      const side = x - (260 - y * .9 + 46 * Math.sin((y - 60) / 46 + .4)), sun = 1 / (1 + Math.exp(side / 1.2)), near = (y - 60) / 170;
      const wind = Math.sin((x * .35 + y * 1.5 + 14 * Math.sin(x / 38)) * (1.5 - near * .7)) * (.02 + near * .07);   // 風紋
      const lit = mix([232, 164, 122], [196, 112, 88], Math.abs(side) / 230 - wind * 2.4), shade = mix([58, 34, 48], [128, 74, 74], side / 230);
      const c = mix(mix([72, 92, 118], [240, 190, 160], y / 92), mix(shade, lit, sun), out);
      for (let n = 0; n < 3; n++) im.data[i * 4 + n] = c[n] + grain;
      im.data[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);

    const resize = new ResizeObserver(put); resize.observe(photo);   // 画面の幅が変わっても、枠を写真の中に保つ
    shape(); put();
    return () => resize.disconnect();
  },
}),

/* ---------- 6. 色とサイズ ---------- */
WD.item({
  cls:'fe-vase', h:H, name:'色とサイズの見本から選ぶ', en:'variant selector (color swatches and sizes)', tags:['通販','在庫'], hint:'色と高さを選ぶ',
  desc:'色は<b>丸い見本</b>、サイズは<b>並んだ数字</b>から選ぶ。選ぶたびに写真も替わり、その色で売り切れのサイズは、斜めの線で<b>選ぶ前に分かる</b>。器・服・家具の商品ページに。見本の色だけでは伝わらないので、色の名前も字で出す。',
  prompt:'花器の商品ページで、釉薬の色4つと高さ4つを選べるようにして。色は丸い見本、高さは大きな数字で、どちらも本物の radio で作って。選んだら0.5秒で写真をなめらかに替え、花器の大きさは高さと同じ割合に。その色に無い高さは、うすい数字に斜めの線を引き、押せなくして。入れた後のボタンは「かごを見る」に替え、取り消しは別に。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho&text=朝の花器&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif&text=0123456789%2C&display=swap">',
  html:`
    <div class="photo" role="img" aria-label="ろくろ目のある花器の写真"></div>
    <div class="about">
      <h5>朝の花器</h5>
      <p class="price"><b></b>円</p>
      <fieldset class="colors"><legend>釉薬の色</legend>
        <label><input type="radio" name="fe-vase-color" value="青磁" checked><i style="--c:#a3bdb2"></i></label>
        <label><input type="radio" name="fe-vase-color" value="白磁"><i style="--c:#eceae4"></i></label>
        <label><input type="radio" name="fe-vase-color" value="辰砂"><i style="--c:#8c2f2a"></i></label>
        <label><input type="radio" name="fe-vase-color" value="黒釉"><i style="--c:#2a2a2c"></i></label>
      </fieldset>
      <p class="color"></p>
    </div>
    <fieldset class="sizes"><legend>高さ</legend><span aria-hidden="true">高さ</span>
      <label><input type="radio" name="fe-vase-size" value="12"><b>12</b>cm</label>
      <label><input type="radio" name="fe-vase-size" value="18"><b>18</b>cm</label>
      <label><input type="radio" name="fe-vase-size" value="24" checked><b>24</b>cm</label>
      <label><input type="radio" name="fe-vase-size" value="30"><b>30</b>cm</label>
    </fieldset>
    <div class="buy"><p role="status"></p><button class="undo" type="button" hidden>取り消す</button><button class="go" type="button">かごに入れる</button></div>`,
  css:`
    .fe-vase{ --ink:#23282b; --ease:cubic-bezier(.2, .7, .1, 1); background:#e4e7e6; color:var(--ink); }
    .fe-vase .photo{ position:relative; height:172px; overflow:hidden; }
    .fe-vase canvas{ position:absolute; left:50%; top:0; width:520px; height:172px; margin-left:-260px; }
    .fe-vase .about{ position:absolute; right:18px; top:12px; width:128px; }
    .fe-vase h5{ margin:0; font:400 25px/1.3 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; }
    .fe-vase p{ margin:0; font-size:12.5px; }
    .fe-vase .price b{ margin-right:2px; font:400 22px/1.4 "Instrument Serif", "Times New Roman", serif; }
    .fe-vase fieldset{ display:flex; margin:0; padding:0; border:0; }
    .fe-vase legend{ position:absolute; clip-path:inset(50%); }
    .fe-vase label{ position:relative; display:grid; place-items:center; cursor:pointer; }
    .fe-vase input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }

    .fe-vase .colors{ margin:6px 0 0 -8px; }
    .fe-vase .colors label{ width:34px; height:44px; }
    .fe-vase .colors i{ width:18px; height:18px; border-radius:50%; background:var(--c); box-shadow:0 0 0 0 var(--ink); transition:box-shadow .25s var(--ease); }
    .fe-vase .colors :checked + i{ box-shadow:0 0 0 3px #c4caca, 0 0 0 4px var(--ink); }
    .fe-vase .color{ line-height:1.4; }

    .fe-vase .sizes{ position:absolute; left:18px; right:18px; top:172px; }
    .fe-vase .sizes > span{ width:34px; font-size:12.5px; line-height:52px; }
    .fe-vase .sizes label{ flex:1; grid-auto-flow:column; place-content:center; align-items:baseline; gap:2px; height:52px; font-size:12px; line-height:52px; }
    .fe-vase .sizes b{ font:400 27px/52px "Instrument Serif", "Times New Roman", serif; }
    .fe-vase .sizes label::before{ content:""; position:absolute; left:0; right:0; top:0; height:3px; background:var(--ink); transform:scaleX(0); transition:transform .35s var(--ease); }
    .fe-vase .sizes label:has(:checked)::before{ transform:none; }

    /* ここが主役：その色に無い高さは、うすい字と斜めの線で、押す前に分かる */
    .fe-vase .sizes label:has(:disabled){ color:#5b6365; cursor:not-allowed; }
    .fe-vase .sizes label:has(:disabled)::after{ content:""; position:absolute; left:50%; top:50%; width:46px; height:1px; margin-left:-23px; background:var(--ink); rotate:-38deg; }
    .fe-vase .sizes :disabled{ cursor:not-allowed; }
    .fe-vase label:has(:focus-visible){ outline:2px solid var(--ink); outline-offset:-2px; }

    .fe-vase .buy{ position:absolute; inset:auto 0 0; display:flex; align-items:center; justify-content:space-between; height:56px; padding:0 0 0 18px; background:var(--ink); color:#eef1f0; white-space:nowrap; }
    .fe-vase button[hidden]{ display:none; }
    .fe-vase .buy .undo{ width:auto; margin-right:auto; padding:0 8px; border:0; font-weight:500; text-decoration:underline; text-underline-offset:5px; }
    .fe-vase button{ align-self:stretch; flex:none; width:112px; padding:0; border:0; border-left:1px solid #596164; border-radius:0; background:none; color:#fff; font-size:13.5px; font-weight:700; cursor:pointer; transition:background-color .2s; }
    .fe-vase button:enabled:hover{ background:#3c4448; }
    .fe-vase button:disabled{ color:#a9b1b2; cursor:not-allowed; }
    .fe-vase button:focus-visible{ outline:2px solid #fff; outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fe-vase *, .fe-vase ::before{ transition:none !important; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), button = $('.go'), undo = $('.undo'), note = $('[role=status]'), cart = new Map(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const price = { 12:9800, 18:16500, 24:24000, 30:36000 };
    const stock = { 青磁:{ 12:3, 18:2, 24:5 }, 白磁:{ 12:6, 18:4, 24:1, 30:2 }, 辰砂:{ 18:1, 30:1 }, 黒釉:{ 12:2, 24:3, 30:1 } };   // 書いていない高さは売り切れ
    const now = () => [$('.colors :checked').value, $('.sizes :checked')?.value];
    let height = 24;
    const update = () => {
      const color = now()[0], lost = $('.sizes :checked');
      root.querySelectorAll('.sizes input').forEach((x) => { x.disabled = !stock[color][x.value]; if (x.disabled) x.checked = false; });
      const size = now()[1], inCart = cart.has(color + size); height = size || height;
      $('.price b').textContent = price[height].toLocaleString('ja-JP'); $('.color').textContent = color;
      note.textContent = inCart ? '入れました' : size ? `${size}cm　残り${stock[color][size]}点` : lost ? `${lost.value}cmは、売り切れです` : '高さを選んでください';
      undo.hidden = !inCart;
      button.disabled = !size; button.textContent = inCart ? 'かごを見る' : size ? 'かごに入れる' : '高さを選ぶ';
    };
    root.addEventListener('change', () => { update(); draw(); });
    button.addEventListener('click', () => {
      const key = now().join('');
      if (!cart.has(key)){ cart.set(key, price[now()[1]]); return update(); }   // 続けて2回押しても、取り消しにはならない
      note.textContent = `${cart.size}点 ${[...cart.values()].reduce((a, b) => a + b).toLocaleString('ja-JP')}円`;
    });
    undo.addEventListener('click', () => { cart.delete(now().join('')); update(); button.focus({ preventScroll:true, focusVisible:false }); });

    // 絵：自分のサイトでは、ここを、色ごとの写真（<img>）に替える。輪かくの半径 r(y) だけを決めて、回した形に光を当てる
    const glaze = { 青磁:[[44, 62, 60], [186, 206, 194]], 白磁:[[104, 106, 108], [240, 238, 232]], 辰砂:[[38, 10, 14], [168, 58, 46]], 黒釉:[[14, 14, 18], [82, 82, 86]] };
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t)));
    const soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const draw = () => {
      const [dark, light] = glaze[now()[0]], d = Math.min(2, devicePixelRatio), W = 520 * d, HT = 172 * d, k = height / 30, cx = 188, foot = 160, tall = 148 * k;
      const r = (t) => t < 0 || t > 1 ? 0 : k * (t < .16 ? 15 + 9 * (1 - t / .16) ** 2 : 15 + 38 * Math.sin(Math.min(1, (t - .16) / .84) * 2.3) ** 1.3);
      const cv = document.createElement('canvas'), g = cv.getContext('2d'), im = g.createImageData(W, HT); cv.width = W; cv.height = HT;
      for (let i = 0; i < W * HT; i++){
        const x = (i % W) / d, y = Math.floor(i / W) / d, t = (y - foot + tall) / tall, R = r(t), n = (Math.random() - .5) * 9;
        let c = y < 142 ? mix([172, 179, 180], [200, 205, 204], x / 620 + y / 460) : mix([142, 149, 150], [170, 176, 176], (y - 142) / 40);
        c = mix(c, [52, 56, 60], .72 * Math.exp(-(((x - cx - 74 * k) / (84 * k)) ** 2) - ((y - foot + 1) / 7) ** 2));   // 床の影
        if (R && Math.abs(x - cx) < R + .5){
          const nx = (x - cx) / R, nz = Math.sqrt(Math.max(0, 1 - nx * nx)), ny = -(r(t + 1 / tall) - r(t - 1 / tall)) * .4, m = Math.hypot(nx, ny, nz);
          const lit = (-nx * .64 - ny * .36 + nz * .6) / m + Math.sin(y * 1.7) * .022 + Math.sin(y * .61) * .02;   // ろくろの目
          let v = mix(dark, light, soft(-.3, 1, lit)); v = mix(v, [255, 253, 246], Math.max(0, lit) ** 30 * .6); v = mix(v, [150, 156, 158], soft(.74, 1, nx) * .3);
          if (t < .02 && Math.abs(nx) < .86) v = [20, 20, 22];
          c = mix(c, v, soft(0, 1.2, R + .5 - Math.abs(x - cx)));
        }
        im.data[i * 4] = c[0] + n; im.data[i * 4 + 1] = c[1] + n; im.data[i * 4 + 2] = c[2] + n; im.data[i * 4 + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      const box = $('.photo'), old = [...box.children]; box.append(cv);   // 前の写真の上に、ふわっと重ねる
      cv.animate([{ opacity:0 }, { opacity:1 }], { duration:old.length && !still ? 500 : 0, easing:'ease-out' }).onfinish = () => old.forEach((x) => x.remove());
    };
    update(); draw();
  },
}),

] });

WD.add('complex', { before:'作るときの言葉と注意', title:'案内する・まとめて動かす', note:'画面が大きくなり、できる事がふえた時に、迷わせないための部品です。どれも Esc で閉じるか元へもどり、キーボードだけでも最後まで使えます。', items:[

/* ---------- 7. はじめての人への案内 ---------- */
WD.item({
  cls:'fe-guide', h:H, name:'はじめての人への案内（コーチマーク）', en:'coach marks (guided product tour)', tags:['はじめて','使い方'], hint:'つぎへ進む',
  desc:'画面を暗くして、<b>説明したい所だけに光を当て、短い文で1つずつ教える</b>。3つくらいまでにして、いつでもやめられて、後から見直せるようにする。読ませるより、使う場所を指して見せたい時に。',
  prompt:'スピーカーの操作画面に、はじめて開いた人への案内を付けて。音の大きさ・聞くもの・夜の音の3か所を、順に四角く明るく残し、ほかは暗くして。明るい所は0.5秒で次へ移して。説明は1つ15字くらいで、「1/3」「やめる」「つぎへ」を付けて。Esc でもやめられ、後から「使い方」でもう一度見られて。案内の間は、後ろの画面を押せないように。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300&text=0123456789%2F&display=swap">',
  html:`
    <div class="app">
      <header><b>居間</b><button class="help" type="button">使い方</button></header>
      <div class="level">
        <output>38</output>
        <input type="range" min="0" max="100" value="38" aria-label="音の大きさ">
      </div>
      <fieldset class="source"><legend>聞くもの</legend>
        <label><input type="radio" name="fe-guide-source" checked>レコード</label><label><input type="radio" name="fe-guide-source">配信</label><label><input type="radio" name="fe-guide-source">テレビ</label>
      </fieldset>
      <button class="night" type="button" aria-pressed="false">夜の音</button>
    </div>
    <div class="spot" hidden></div>
    <div class="tip" role="dialog" aria-label="使い方の案内" hidden>
      <p aria-live="polite"></p>
      <div><span></span><button class="quit" type="button">やめる</button><button class="next" type="button">つぎへ</button></div>
    </div>`,
  css:`
    .fe-guide{ --silver:#d6dad9; --ink:#17191a; --amber:#f3b32c; --ease:cubic-bezier(.65, 0, .35, 1); background:var(--silver); color:var(--ink); }
    .fe-guide header{ display:flex; justify-content:space-between; align-items:center; height:44px; padding:0 0 0 20px; font-size:13px; }
    .fe-guide button{ border:0; border-radius:0; background:none; font-size:13px; cursor:pointer; }
    .fe-guide .help{ height:44px; padding:0 20px; text-decoration:underline; text-underline-offset:5px; text-decoration-thickness:1px; }

    /* 音の大きさ：大きな数字と、100本の細い目もり */
    .fe-guide .level{ position:relative; height:118px; margin:0 20px; }
    .fe-guide output{ display:block; margin-left:-5px; font:300 112px/88px "Barlow Condensed", "Arial Narrow", sans-serif; letter-spacing:-.03em; }
    .fe-guide .level::before{ content:""; position:absolute; inset:auto 0 0; height:28px; background:repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px calc((100% - 1px) / 50)) 0 100% / 100% 12px no-repeat, repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px calc((100% - 1px) / 10)) 0 100% / 100% 20px no-repeat; }
    .fe-guide .level::after{ content:""; position:absolute; bottom:0; left:calc((100% - 3px) * var(--at)); width:3px; height:34px; background:#d7480f; }
    .fe-guide .level input{ position:absolute; inset:auto -8px -8px; width:calc(100% + 16px); height:50px; margin:0; opacity:0; cursor:ew-resize; }
    .fe-guide .level:has(:focus-visible){ outline:2px solid var(--ink); outline-offset:6px; }

    .fe-guide fieldset{ position:absolute; left:20px; bottom:20px; display:flex; margin:0; padding:0; border:0; }
    .fe-guide legend{ position:absolute; clip-path:inset(50%); }
    .fe-guide label{ position:relative; margin-right:14px; font-size:13.5px; line-height:44px; cursor:pointer; }
    .fe-guide label:last-child{ margin-right:0; }
    .fe-guide label input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fe-guide label::after{ content:""; position:absolute; inset:auto 0 9px; height:1px; background:currentColor; opacity:0; }
    .fe-guide label:has(:checked)::after{ opacity:1; }
    .fe-guide .night{ position:absolute; right:20px; bottom:20px; height:44px; padding:0 14px; border:1px solid var(--ink); }
    .fe-guide .night[aria-pressed=true]{ background:var(--ink); color:#fff; }
    .fe-guide button:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    .fe-guide label:has(:focus-visible){ outline:2px solid var(--ink); outline-offset:3px; }

    /* ここが主役：明るい所は、1枚の透明な四角。外側へ広がる大きな影が、ほかを暗くする */
    .fe-guide .spot{ position:absolute; box-shadow:0 0 0 1px var(--amber), 0 0 0 700px rgb(18 20 22 / .8); transition:left .5s var(--ease), top .5s var(--ease), width .5s var(--ease), height .5s var(--ease); }
    .fe-guide .tip{ position:absolute; left:20px; right:20px; max-width:340px; padding:12px 0 0 16px; background:var(--amber); }
    .fe-guide .tip p{ margin:0; padding-right:14px; font-size:16px; font-weight:700; line-height:1.5; }
    .fe-guide .tip div{ display:flex; align-items:center; }
    .fe-guide .tip span{ margin-right:auto; font:300 24px/1 "Barlow Condensed", "Arial Narrow", sans-serif; }
    .fe-guide .tip button{ height:44px; padding:0 14px; }
    .fe-guide .next{ width:84px; background:var(--ink); color:#fff; font-weight:700; }
    .fe-guide .tip .next:focus-visible{ outline-color:#fff; }
    .fe-guide [hidden]{ display:none; }
    @media (prefers-reduced-motion:reduce){ .fe-guide .spot{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), app = $('.app'), spot = $('.spot'), tip = $('.tip'), next = $('.next');
    const steps = [['.level', '左右に引くと、音量が変わる'], ['.source', '聞くものを、切りかえる'], ['.night', '夜は、低い音を小さくする']];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let now = -1;
    const place = () => {
      if (now < 0) return;
      const box = root.getBoundingClientRect(), r = $(steps[now][0]).getBoundingClientRect(), gap = 8, top = r.top - box.top - gap;
      Object.assign(spot.style, { left:r.left - box.left - gap + 'px', top:top + 'px', width:r.width + gap * 2 + 'px', height:r.height + gap * 2 + 'px' });
      // 説明は、明るい所にかぶらない側（下か上）へ置く
      const below = top + r.height / 2 < box.height / 2;
      tip.style.top = below ? top + r.height + gap * 2 + 10 + 'px' : 'auto';
      tip.style.bottom = below ? 'auto' : box.height - top + 10 + 'px';
    };
    const step = (n) => {
      now = n;
      $('.tip p').textContent = steps[n][1]; $('.tip span').textContent = `${n + 1}/${steps.length}`;
      next.textContent = n === steps.length - 1 ? 'はじめる' : 'つぎへ';
      place();
      if (!still) tip.animate([{ opacity:0 }, { opacity:1 }], { delay:now ? 480 : 0, duration:220, fill:'backwards' });   // 光が着いてから、説明を出す
    };
    // 暗い所を押した後でも効くように、Esc は、案内の間だけページ全体で受ける（ほかの所を使っている時は、受けない）
    const esc = (e) => { const r = root.getBoundingClientRect(), f = document.activeElement; if (e.key === 'Escape' && r.bottom > 0 && r.top < innerHeight && (f.parentElement?.contains(root) || root.contains(f))) quit(); };
    const start = () => { spot.hidden = tip.hidden = false; app.inert = true; document.addEventListener('keydown', esc); step(0); };
    const quit = () => {
      if (now < 0) return;
      const inside = tip.contains(document.activeElement);
      now = -1; spot.hidden = tip.hidden = true; app.inert = false; document.removeEventListener('keydown', esc);
      if (inside) $('.help').focus({ preventScroll:true });   // 消えるボタンから、次に押せる所へ
      // 本物では、ここで localStorage に「見た」と残し、次からは出さない
    };
    next.addEventListener('click', () => now < steps.length - 1 ? step(now + 1) : quit());
    $('.quit').addEventListener('click', quit);
    $('.help').addEventListener('click', () => { start(); next.focus({ preventScroll:true }); });

    const level = $('.level input'), show = () => { $('output').textContent = level.value; $('.level').style.setProperty('--at', level.value / 100); };
    level.addEventListener('input', show); show();
    $('.night').addEventListener('click', (e) => { const b = e.currentTarget; b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); });
    const resize = new ResizeObserver(place); resize.observe(root);   // 幅が変わっても、光がずれないように
    start();
    return () => { resize.disconnect(); document.removeEventListener('keydown', esc); };
  },
}),

/* ---------- 8. お知らせの一覧 ---------- */
WD.item({
  cls:'fe-news', h:H, name:'お知らせの一覧（ベルと未読の数）', en:'notification center with unread badge', tags:['お知らせ','未読'], hint:'お知らせを押す',
  desc:'ベルの印に<b>まだ読んでいない数</b>を付け、押すと一覧が開く。読んだ物は字がうすくなり、数がへる。「全部読んだ」を押しまちがえても、その場で元にもどせる。新しい順に並べ、いつの話かも必ず書く。',
  prompt:'音楽ホールのサイトの右上に、ベルの印と未読の数を付けて。新しいお知らせが届いたらベルを1回だけゆらし、押すと0.5秒で一覧を上から開いて。左に数を大きく出し、お知らせを押すと中身が開いて数が1つへるように。読んだ物は点を消して字をうすく。「全部読んだ」と取り消しも付けて。外を押すか Esc で閉じ、Esc ではベルへフォーカスをもどして。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@28,400&text=0123456789%3A&display=swap">',
  html:`
    <header><b>北の音楽堂</b>
      <button class="bell" type="button" aria-expanded="false" aria-controls="fe-news-panel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 17.500V11a6.5 6.5 0 0 1 13 0v6.500M3.5 17.500h17M10 20.500a2 2 0 0 0 4 0M12 4.500v-2"/></svg><i></i></button>
    </header>
    <main><span>今夜</span><b>19:00</b><p>弦楽四重奏の夕べ　全席指定</p></main>
    <section id="fe-news-panel" aria-label="お知らせ" hidden>
      <div class="sum"><b></b><span>未読</span><button class="all" type="button">全部読んだ</button></div>
      <ul>
        <li><details name="fe-news"><summary>開場を、18:20に早めます<small>いま</small></summary><p>雨のため、ロビーを先に開けます。</p></details></li>
        <li><details name="fe-news"><summary>秋の公演の受付を開始<small>昨日</small></summary><p>9月11日（土）から、3つの公演です。</p></details></li>
        <li><details name="fe-news"><summary>手袋を預かっています<small>3日前</small></summary><p>灰色の、左手だけ。受付へどうぞ。</p></details></li>
        <li class="read"><details name="fe-news"><summary>北の駐車場が使えます<small>先週</small></summary><p>夜は22時まで開いています。</p></details></li>
      </ul>
    </section>
    <p class="say" role="status"></p>`,
  css:`
    .fe-news{ --green:#0f2f29; --panel:#dce6df; --ink:#0f2a25; --gold:#e8bf63; --ease:cubic-bezier(.2, .7, .1, 1); background:var(--green); color:#e4eee7; }
    .fe-news header{ display:flex; justify-content:space-between; align-items:center; height:48px; padding-left:20px; font-size:13.5px; }
    .fe-news button{ border:0; border-radius:0; background:none; cursor:pointer; }
    .fe-news .bell{ position:relative; width:64px; height:48px; padding:0; }
    .fe-news .bell svg{ width:26px; height:26px; margin:auto; fill:none; stroke:currentColor; stroke-width:1.25; transform-origin:50% 10%; }
    .fe-news .bell i{ position:absolute; left:34px; top:7px; min-width:18px; padding:0 5px; border-radius:9px; background:var(--gold); color:var(--ink); font:700 12px/18px "Zen Kaku Gothic New", "Hiragino Sans", sans-serif; }
    .fe-news .bell i:empty{ display:none; }

    .fe-news main{ padding:24px 20px 0; }
    .fe-news main span{ font-size:13.5px; }
    .fe-news main b{ display:block; margin-left:-4px; font:400 clamp(96px, 35cqw, 126px)/.98 "Bodoni Moda", Didot, "Times New Roman", serif; letter-spacing:-.055em; }
    .fe-news main p{ margin:14px 0 0; font-size:13.5px; }

    /* 一覧は、上のはしから開く */
    .fe-news section{ position:absolute; inset:48px 0 0; display:grid; grid-template-columns:92px 1fr; background:var(--panel); color:var(--ink); }
    .fe-news section[hidden]{ display:none; }
    .fe-news .sum{ display:flex; flex-direction:column; align-items:flex-start; padding:8px 0 0 20px; font-size:12.5px; }
    .fe-news .sum b{ margin-left:-3px; font:400 84px/84px "Bodoni Moda", Didot, "Times New Roman", serif; letter-spacing:-.05em; }
    .fe-news .all{ height:52px; margin:auto 0 0 -8px; padding:0 8px; font-size:12.5px; line-height:1.4; text-align:left; text-decoration:underline; text-underline-offset:5px; text-decoration-thickness:1px; white-space:nowrap; }
    .fe-news .all:disabled{ visibility:hidden; }
    .fe-news ul{ margin:0; padding:0 16px 0 14px; overflow-y:auto; scrollbar-width:thin; overscroll-behavior:contain; list-style:none; }
    .fe-news li + li{ border-top:1px solid #aebfb5; }
    .fe-news summary{ position:relative; display:block; margin:0 -6px; padding:11px 6px 10px; font-size:14.5px; font-weight:700; line-height:1.45; cursor:pointer; }
    .fe-news summary::-webkit-details-marker{ display:none; }
    .fe-news small{ display:block; font-size:12px; font-weight:500; }
    .fe-news summary::before{ content:""; position:absolute; left:-5px; top:19px; width:5px; height:5px; border-radius:50%; background:#b5470f; }
    .fe-news details p{ margin:4px 0 8px; font-size:13px; line-height:1.6; }

    /* ここが主役：読んだ物は、点を消して、字を細く・うすくする */
    .fe-news .read summary{ color:#46605a; font-weight:500; }
    .fe-news .read summary::before{ display:none; }
    .fe-news .say{ position:absolute; clip-path:inset(50%); }
    .fe-news button:focus-visible{ outline:2px solid var(--gold); outline-offset:-5px; }
    .fe-news :is(summary, .all):focus-visible{ outline:2px solid var(--ink); outline-offset:-2px; }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), bell = $('.bell'), panel = $('section'), items = [...root.querySelectorAll('li')], all = $('.all');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, EASE = 'cubic-bezier(.2, .7, .1, 1)';
    let before = null, late = [items[0]];   // before：「全部読んだ」の前に未読だった物。late：まだ届いていない物

    const count = () => {
      const n = items.filter((x) => !x.matches('.read') && !late.includes(x)).length;
      $('.bell i').textContent = n || ''; $('.sum b').textContent = n;
      bell.setAttribute('aria-label', `お知らせ、未読${n}件`);
      all.textContent = before ? '元にもどす' : '全部読んだ'; all.disabled = !n && !before;
    };
    const open = (on, back = true) => {
      if (panel.hidden !== on) return;
      const inside = panel.contains(document.activeElement);
      panel.hidden = !on; bell.setAttribute('aria-expanded', String(on));
      if (on && !still) panel.animate([{ clipPath:'inset(0 0 100% 0)' }, { clipPath:'inset(0)' }], { duration:500, easing:EASE });
      if (!on && inside && back) bell.focus({ preventScroll:true });
    };
    const arrive = () => { late = []; count(); $('.say').textContent = '新しいお知らせが1件'; };
    // 開いた時に1回だけ：新しいお知らせが届いて、ベルがゆれ、一覧が開くまでを見せる
    const wait = (ms) => root.animate([], ms).finished;
    const show = async () => {
      await wait(500); if (!late.length) return;
      arrive();
      await $('.bell svg').animate([0, 14, -11, 7, -4, 0].map((d) => ({ rotate:`${d}deg` })), { duration:800, easing:'ease-in-out' }).finished;
      if (!touched) open(true);
    };
    let touched = false;

    bell.addEventListener('click', () => { touched = true; if (late.length) arrive(); open(panel.hidden); });
    items.forEach((li) => li.firstElementChild.addEventListener('toggle', (e) => { if (e.target.open && !li.matches('.read')){ li.classList.add('read'); before = null; count(); } }));
    all.addEventListener('click', () => {
      if (before) before.forEach((x) => x.classList.remove('read'));
      const unread = items.filter((x) => !x.matches('.read'));
      if (!before) unread.forEach((x) => x.classList.add('read'));
      before = before ? null : unread; count();
      $('.say').textContent = before ? '全部読んだことにしました' : '元にもどしました';
    });
    // ひとりでに開いた後でも効くように、Esc はページ全体で受ける（見えていて、ほかの所を使っていない時だけ）
    const esc = (e) => { const r = root.getBoundingClientRect(), f = document.activeElement; if (e.key === 'Escape' && r.bottom > 0 && r.top < innerHeight && (f.parentElement?.contains(root) || root.contains(f))) open(false); };
    document.addEventListener('keydown', esc);
    const outside = (e) => { if (!panel.contains(e.target) && !bell.contains(e.target)) open(false, false); };
    document.addEventListener('pointerdown', outside);
    count();
    if (still){ arrive(); open(true); } else show();
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', esc); };
  },
}),

/* ---------- 9. メガメニュー ---------- */
WD.item({
  cls:'fe-mega', h:H, w:1000, name:'大きく開くメニュー（メガメニュー）', en:'mega menu with safe triangle', tags:['ナビゲーション','品ぞろえ'], hint:'分類にのせる',
  desc:'上の分類にのせると、<b>見出しで分けた品目と写真が、横いっぱいにまとめて開く</b>。品目にのせると写真と一言が替わる。カーソルが斜めに動いて、となりの分類の上を通っても切りかわらない。品ぞろえの多い店に。指では押して、キーでは矢印と <kbd>Esc</kbd> で使える。',
  prompt:'香りの店に、横いっぱいに開くメニューを付けて。「香水・部屋・湯・贈り物」にのせると、見出しで分けた6つの品目と写真が開き、品目にのせると写真と一言が替わるように。カーソルの向きを前へのばし、開いた面に当たる時は、となりの分類の上でも0.25秒待って。面から外れたら0.3秒後に閉じて。押しても開き、矢印で移り、Esc で閉じて。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho&text=あいうくけさそつでとなのまりれろんアィイオデヘボル一万三二五入円千古名塩夜子小屋布庫庭書朝本柚梨檜水海湯灯煙物白石組苔蜜贈赤道部雨霧青香&display=swap">',
  html:`
    <div class="page"><canvas role="img" aria-label="選んだ品物の写真"></canvas><p class="name">雨のあとの庭</p></div>
    <nav aria-label="品目">
      <div class="heads">
        <button type="button" aria-expanded="false" aria-controls="fe-mega-drop">香水</button><button type="button" aria-expanded="false" aria-controls="fe-mega-drop">部屋</button><button type="button" aria-expanded="false" aria-controls="fe-mega-drop">湯</button><button type="button" aria-expanded="false" aria-controls="fe-mega-drop">贈り物</button><i></i>
      </div>
      <div class="drop" id="fe-mega-drop" hidden>
        <div class="lead"><b></b><p></p></div>
        <div class="lists"></div>
        <p class="word"></p>
        <div class="photo" aria-hidden="true"></div>
      </div>
    </nav>
    <svg class="ghost" viewBox="0 0 16 22" aria-hidden="true"><path d="M1.5 1.5v16l4-3.8 2.6 6 2.7-1.2-2.6-5.8h5.6z"/></svg>`,
  css:`
    .fe-mega{ --ink:#2c1a20; --paper:#ece5e5; --rose:#8c2f45; --line:#cdbfc2; --ease:cubic-bezier(.2, .7, .1, 1); --mincho:"Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; background:#c9bfc2; color:var(--ink); }
    .fe-mega .page{ position:absolute; inset:0; }
    .fe-mega .page canvas{ width:100%; height:100%; object-fit:cover; object-position:100% 50%; }
    .fe-mega .page::after{ content:""; position:absolute; inset:0; background:var(--ink); opacity:0; transition:opacity .45s; }
    .fe-mega.open .page::after{ opacity:.4; } .fe-mega.open .name{ visibility:hidden; }
    .fe-mega .name{ position:absolute; left:22px; top:66px; margin:0; writing-mode:vertical-rl; font:400 28px/1.2 var(--mincho); letter-spacing:.04em; white-space:nowrap; }
    .fe-mega :is(button, a, .lead b){ color:inherit; font-family:var(--mincho); font-weight:400; text-decoration:none; }

    .fe-mega nav{ position:absolute; inset:0 0 auto; background:var(--paper); }
    .fe-mega .heads{ position:relative; display:flex; border-bottom:1px solid var(--line); }
    .fe-mega .heads button{ flex:1; height:44px; padding:0; border:0; border-radius:0; background:none; font-size:16px; cursor:pointer; }
    /* いま開いている分類の下を、細い線がすべって移る */
    .fe-mega .heads i{ position:absolute; left:0; bottom:-1px; width:100px; height:2px; background:var(--rose); transform-origin:0 0; transform:translateX(var(--x, 0px)) scaleX(var(--w, 0)); transition:transform .4s var(--ease); }

    /* 開く面：横いっぱい。高さは中身の分だけにして、下のページを残す（そこへ出れば閉じる） */
    .fe-mega .drop{ position:absolute; inset:100% 0 auto; display:grid; grid-template:"lists photo" 166px "word photo" 34px / 1fr 30cqw; column-gap:6px; padding-left:16px; background:var(--paper); }
    .fe-mega .drop[hidden], .fe-mega .lead{ display:none; }
    .fe-mega .lists{ grid-area:lists; display:grid; grid-template-columns:1fr 1fr; column-gap:8px; }
    .fe-mega .lists p{ margin:0; font-size:12px; font-weight:700; line-height:34px; color:var(--rose); }
    .fe-mega ul{ margin:0; padding:0; list-style:none; }
    .fe-mega a{ display:block; height:44px; border-top:1px solid var(--line); font-size:clamp(13.5px, 4.7cqw, 19px); line-height:43px; white-space:nowrap; transition:color .2s; }
    .fe-mega a.on{ color:var(--rose); box-shadow:inset 0 1px 0 var(--rose); }
    .fe-mega .word{ grid-area:word; margin:0; border-top:1px solid var(--line); font-size:12.5px; line-height:33px; white-space:nowrap; }
    .fe-mega .photo{ grid-area:photo; position:relative; overflow:hidden; }
    .fe-mega .photo canvas{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
    .fe-mega button:focus-visible{ outline:2px solid var(--rose); outline-offset:-3px; }
    .fe-mega a:focus-visible{ outline:2px solid var(--rose); outline-offset:2px; }
    .fe-mega .ghost{ position:absolute; left:0; top:0; width:16px; height:22px; fill:var(--ink); stroke:#fff; stroke-width:1.2; opacity:0; pointer-events:none; }

    /* 広い画面：分類の名前を大きく出して、品目を2列、写真を1枚 */
    @container (min-width:760px){
      .fe-mega .heads{ padding-left:28px; } .fe-mega .heads button{ flex:none; width:112px; }
      .fe-mega .drop{ grid-template:"lead lists photo" 166px "word lists photo" 34px / minmax(0, 1fr) 38cqw 28cqw; column-gap:24px; padding-left:40px; }
      .fe-mega .lead{ grid-area:lead; display:block; } .fe-mega .lead b{ display:block; margin:18px 0 0 -4px; font-size:min(76px, 7.6cqw); line-height:1.1; letter-spacing:-.04em; white-space:nowrap; } .fe-mega .lead p{ margin:10px 0 0; font-size:13px; white-space:nowrap; }
      .fe-mega .lists{ column-gap:24px; } .fe-mega .word{ border:0; font-weight:700; color:var(--rose); }
      .fe-mega .name{ left:40px; top:auto; bottom:28px; writing-mode:horizontal-tb; font-size:60px; line-height:1; letter-spacing:-.03em; }
    }
    @media (prefers-reduced-motion:reduce){ .fe-mega .heads i, .fe-mega .page::after, .fe-mega a{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), nav = $('nav'), heads = [...root.querySelectorAll('.heads button')], drop = $('.drop'), line = $('.heads i');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, EASE = 'cubic-bezier(.2, .7, .1, 1)';
    // 分類ごとに：一言、見出し、品目3つ、見出し、品目3つ。品目は「名前|一言|写真に置く物:色」
    const menu = [
      ['肌の上で、ゆっくり変わる。', '葉と木', '雨のあとの庭|ぬれた葉と、冷たい石|bottle:c85a6c', '古い書庫|革の背と、かわいた紙|bottle:b8702c', '苔の道|土と、朝のしめり気|bottle:6f8a52', '花と果実', '白い朝|洗った布と、白い花|bottle:d8cba0', '煙と蜜|消した火と、濃い蜜|bottle:c98a24', '青い梨|かじった時の、青さ|bottle:a8b24c'],
      ['帰った時の、部屋の空気。', '火をともす', '夜のろうそく|四十時間、静かに燃える|candle:e6d8c4', '赤いろうそく|冬の、樹脂と丁子|candle:9c3a3a', '灯りの二つ組|食卓と、枕もとに|candle:e6d8c4 candle:8a94a0', '吹きかける', '部屋の霧|三吹きで、ひと部屋|tall:b9c6c4', '布の霧|カーテンと、寝具に|tall:cfa9b0', '香りの石|火を使わず、玄関に|stone:d6cec6'],
      ['湯気に、香りをとかす。', '湯に入れる', '檜の湯|けずりたての、木の香り|tall:c2b36a', '柚子の湯|冬至の夜の、一本|tall:dba83a', '海の塩|ひとつかみで、よくとける|jar:e8e2dc', '洗う・ぬる', '石けん|泡が細かく、すぐ流れる|stone:e2dac8', 'ボディオイル|湯上がりの、ぬれた肌に|bottle:cf9440', 'ヘアオイル|毛先に、二てき|vial:b98a4a'],
      ['箱を開けた時に、まず香る。', '組み合わせ', '小さな三本|はじめての人へ|vial:c85a6c vial:b8702c vial:6f8a52', '灯りと香り|引っこしの祝いに|candle:e6d8c4 vial:c85a6c', '湯の二本|檜と柚子を、ひと箱に|tall:c2b36a tall:dba83a', 'えらび方', '五千円まで|小さなびんから|vial:a8b24c', '一万円まで|びんと、ろうそく|bottle:d8cba0', '名入れ|びんの底に、細い字で|bottle:c85a6c'],
    ];
    let now = -1, timer = 0, openedAt = 0, path = [];

    const look = (a) => {   // 品目にのせると、写真と一言が替わる
      if (!a || a.matches('.on')) return;
      const [, word, photo] = a.dataset.item.split('|'), box = $('.photo'), old = [...box.children];
      root.querySelectorAll('a.on').forEach((x) => x.classList.remove('on')); a.classList.add('on');
      $('.word').textContent = word;
      const cv = paint(box.clientWidth, box.clientHeight, photo); box.append(cv);
      cv.animate([{ opacity:0 }, { opacity:1 }], { duration:old.length && !still ? 400 : 0 }).onfinish = () => old.forEach((x) => x.remove());
    };
    const open = (n) => {
      clearTimeout(timer); timer = 0;
      if (n === now) return;
      const first = now < 0; now = n; openedAt = performance.now();
      heads.forEach((b, i) => b.setAttribute('aria-expanded', String(i === n)));
      drop.hidden = n < 0; root.classList.toggle('open', n >= 0);
      line.style.setProperty('--w', n < 0 ? 0 : (heads[n].offsetWidth - 24) / 100);
      if (n < 0) return;
      line.style.setProperty('--x', heads[n].offsetLeft + 12 + 'px');
      const [lead, ...rest] = menu[n], list = (k) => `<div><p>${rest[k]}</p><ul>${rest.slice(k + 1, k + 4).map((x) => `<li><a href="#" data-item="${x}">${x.split('|')[0]}</a></li>`).join('')}</ul></div>`;
      $('.lead b').textContent = heads[n].textContent; $('.lead p').textContent = lead; $('.lists').innerHTML = list(0) + list(4);
      look($('a'));
      if (still) return;
      if (first) drop.animate([{ clipPath:'inset(0 0 100% 0)' }, { clipPath:'inset(0)' }], { duration:500, easing:EASE });
      drop.querySelectorAll('.lead, .lists > div').forEach((x, i) => x.animate([{ opacity:0, transform:'translateY(10px)' }, { opacity:1, transform:'none' }], { delay:i * 60, duration:400, easing:EASE, fill:'backwards' }));
    };
    const later = (n, ms) => { clearTimeout(timer); timer = setTimeout(() => open(n), ms); };

    // ここが主役：少し前の位置から、いまの位置への向きを前へのばす。開いた面の上のふちに当たれば、「中へ向かっている」
    const aiming = () => {
      const [a, b] = [path[0], path.at(-1)], r = drop.getBoundingClientRect();
      if (now < 0 || !a || b.y - a.y < 1) return false;
      const x = b.x + (b.x - a.x) * (r.top - b.y) / (b.y - a.y);
      return x > r.left && x < r.right;
    };
    root.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      stop();
      if (!nav.contains(e.target)){ path = []; if (now >= 0 && !timer) later(-1, 300); return; }   // 面の外へ出たら、0.3秒後に閉じる
      path = [...path.slice(-4), { x:e.clientX, y:e.clientY }]; look(e.target.closest('a'));
      const n = heads.indexOf(e.target.closest('.heads button'));
      if (n < 0 || n === now){ clearTimeout(timer); timer = 0; }
      else if (aiming()) later(n, 250); else open(n);   // 止まったら、0.25秒後に切りかわる
    });
    root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse'){ path = []; later(-1, 300); } });

    heads.forEach((b, i) => b.addEventListener('click', () => { stop(); if (now !== i) open(i); else if (performance.now() - openedAt > 400) open(-1); }));   // のせて開いた直後に押しても、閉じない
    nav.addEventListener('keydown', (e) => {
      const links = [...drop.querySelectorAll('a')], h = heads.indexOf(document.activeElement), l = links.indexOf(document.activeElement);
      const go = (el) => { e.preventDefault(); el?.focus({ preventScroll:true }); }, side = { ArrowRight:1, ArrowLeft:-1 }[e.key];
      stop();
      if (h >= 0 && side){ const n = (h + side + heads.length) % heads.length; if (now >= 0) open(n); go(heads[n]); }
      if (h >= 0 && e.key === 'ArrowDown'){ open(h); go($('a')); }
      if (l >= 0 && side) go(links[l + side * 3]);   // となりの列へ
      if (l >= 0 && e.key === 'ArrowDown') go(links[l + 1]);
      if (l >= 0 && e.key === 'ArrowUp') go(links[l - 1] || heads[now]);
    });
    drop.addEventListener('focusin', (e) => look(e.target.closest('a')));
    nav.addEventListener('focusout', (e) => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) open(-1); });
    drop.addEventListener('click', (e) => {   // 見本なので、ページは移らずに、後ろの品物だけ替える
      const a = e.target.closest('a'); if (!a) return;
      e.preventDefault(); show(a.dataset.item);
      const back = heads[now]; open(-1); back?.focus({ preventScroll:true, focusVisible:false });
    });
    const outside = (e) => { if (!nav.contains(e.target)){ stop(); open(-1); } };
    const esc = (e) => {   // カーソルで開いた時も、Esc で閉じる（ほかの所を使っている時は、受けない）
      const f = document.activeElement, r = root.getBoundingClientRect(), back = heads[now];
      if (e.key !== 'Escape' || !back || r.bottom < 0 || r.top > innerHeight || !(f.parentElement?.contains(root) || root.contains(f))) return;
      stop(); open(-1); if (nav.contains(f)) back.focus({ preventScroll:true });
    };
    document.addEventListener('pointerdown', outside); document.addEventListener('keydown', esc);

    // 絵：自分のサイトでは、ここを写真（<img>）に替える。輪かくの半径 r(v) だけを決めて、すき通った回転体にする
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t))), soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, bell = (x, w) => Math.exp(-((x / w) ** 2));
    const glass = (tall, full, neck, body, from, to, cap) => ({ tall, full, cap, r:(v) => v < 0 || v > tall ? 0 : v < from ? neck : neck + (body - neck) * soft(from, to, v) - Math.max(0, v - tall + 6) * .7 });
    const shapes = { bottle:glass(128, 46, 11, 46, 14, 32, [40, 17]), vial:glass(104, 38, 9, 28, 12, 26, [30, 13]), tall:glass(150, 60, 8, 26, 16, 58, [22, 11]), jar:glass(80, 22, 38, 38, 0, 1), candle:{ ...glass(80, 30, 38, 38, 0, 1), fire:1 }, stone:{ tall:42, full:0, r:(v) => 44 * Math.max(0, 1 - Math.abs((v - 21) / 21) ** 2.4) ** .5, dull:1 } };
    const paint = (w, h, photo, right = 0) => {
      const cv = document.createElement('canvas'), g = cv.getContext('2d'), d = Math.min(2, devicePixelRatio), W = cv.width = Math.round(w * d), HT = cv.height = Math.round(h * d), im = g.createImageData(W, HT), all = photo.split(' ');
      const s = right ? 1 : Math.min(.94, w / [104, 156, 188][all.length - 1]), gap = Math.min(w / (all.length + (right ? .8 : .35)), 84 * s), floor = h - 58, foot = h - 32;
      const set = all.map((x, i) => { const [k, c] = x.split(':'); return { ...shapes[k], cx:(right ? w - right : w / 2) + (i - (all.length - 1) / 2) * gap, c:[0, 2, 4].map((n) => parseInt(c.slice(n, n + 2), 16)) }; });
      for (let i = 0; i < W * HT; i++){
        const x = (i % W) / d, y = Math.floor(i / W) / d, n = (Math.random() - .5) * 8;
        let c = y < floor ? mix([188, 176, 180], [224, 214, 215], x / w * .6 + y / h * .4) : mix([164, 150, 155], [198, 186, 189], (y - floor) / 58);
        for (const o of set){   // 床に落ちる、すき通った色と影。火のある物は、壁も明るく
          const q = (x - o.cx) / s; c = mix(c, o.c, (o.dull ? 0 : .5) * bell(q + 74, 66) * bell(y - foot, 8)); c = mix(c, [84, 68, 76], .55 * bell(q + 34, 48) * bell(y - foot - 1, 4));
          if (o.fire) c = mix(c, [255, 214, 150], .62 * Math.exp(-Math.hypot(q, (y - foot) / s + 68) / 52));
        }
        for (const o of set){
          const v = (y - foot) / s + o.tall, q = (x - o.cx) / s, R = o.r(v), e = Math.abs(q / (R || 1)), nx = q / (R || 1), full = v > o.full;
          if (R && Math.abs(q) < R + .5){
            let k = full ? mix(o.c, o.c.map((z) => z * .36), o.dull ? soft(-.5, 1, nx) * .7 + soft(20, 38, v) * .3 : e ** 3) : mix(c, [150, 134, 140], .14 + e ** 4 * .7);
            if (full) k = mix(k, o.dull ? [255, 252, 246] : o.c.map((z) => z * .4 + 153), bell(nx + .4, .26) * (o.dull ? soft(24, 4, v) * .6 : soft(o.full, o.tall - 8, v) * .7));
            if (o.fire) k = mix(k, [255, 236, 190], bell(q, 26) * bell(v - 30, 26) * .75 + bell(q, 2.6) * bell(v - 17, 8) * (full ? 0 : 3));   // 炎と、その下のすけた明るさ
            if (!o.dull){ k = mix(k, [255, 252, 250], bell(nx - .68, .055) * .8 + bell(nx + .82, .03) * .4); if (Math.abs(v - o.full) < .9) k = mix(k, [255, 240, 236], .55); }
            c = mix(c, k, soft(0, 1.2, (R - Math.abs(q)) * s + .5));
          }
          if (o.cap && v > -o.cap[0] && v < 3 && Math.abs(q) < o.cap[1]) c = mix([40, 28, 32], [150, 132, 138], bell(q / o.cap[1] - .42, .26));   // ふた
        }
        for (let j = 0; j < 3; j++) im.data[i * 4 + j] = c[j] + n;
        im.data[i * 4 + 3] = 255;
      }
      g.putImageData(im, 0, 0); return cv;
    };
    const show = (item) => { const [name, , photo] = item.split('|'), w = root.clientWidth, cv = paint(w, 280, photo, w < 640 ? [76, 90, 40 + Math.min(84, w / 3.8)][photo.split(' ').length - 1] : 200), old = $('.page canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `${name}の写真`); old.replaceWith(cv); $('.name').textContent = name; };
    show(menu[0][2]);

    // 開いた時に1回だけ：「贈り物」から左下へ、となりの分類の上を斜めに通る動きを見せる
    const ghost = $('.ghost'); let demo = null;
    const stop = () => { demo?.cancel(); demo = null; };
    open(3);
    if (!still){
      const box = root.getBoundingClientRect(), at = (el, x, y) => { const r = el.getBoundingClientRect(); return { transform:`translate(${r.left - box.left + r.width * x}px, ${r.top - box.top + r.height * y}px)` }; }, goal = root.querySelectorAll('a')[1];
      const from = at(heads[3], .5, .4), to = at(goal, .5, .4);
      demo = ghost.animate([{ ...from, opacity:0 }, { ...from, opacity:1, offset:.15 }, { ...from, opacity:1, offset:.3, easing:'cubic-bezier(.4, 0, .8, .8)' }, { ...at(heads[2], .1, .85), opacity:1, offset:.48, easing:'cubic-bezier(.2, .4, .3, 1)' }, { ...to, opacity:1, offset:.72 }, { ...to, opacity:0 }], { delay:500, duration:2200 });
      setTimeout(() => demo && look(goal), 2100);
    }
    return () => { clearTimeout(timer); stop(); document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', esc); };
  },
}),

/* ---------- 10. まとめて操作する帯 ---------- */
WD.item({
  cls:'fe-bulk', h:H, name:'まとめて選んで、操作する帯（一括操作バー）', en:'bulk action bar with undo', tags:['一覧','管理画面'], hint:'行を選ぶ',
  desc:'行を1つでも選ぶと、<b>下から帯が出て、選んだ数と、できる事だけ</b>を見せる。上のチェックは、全部・一部・無しの3通り。消すような操作は、確かめる窓を出すより、すぐ行って<b>「元に戻す」</b>を残す方が速い。',
  prompt:'ワイン庫の一覧に、まとめて操作する帯を付けて。行を選ぶと、下から0.4秒で「2種　14本」「出庫」「取り置き」の帯を出して。上のチェックは、一部の時は横線の印（indeterminate）に。出庫した行は0.35秒でたたみ、帯を「2種を出庫」「元に戻す」に替えて。Esc か8秒で片づけて。押したボタンが消えたら、フォーカスは次のボタンへ。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Italiana&text=0123456789&display=swap">',
  html:`
    <header><label><input type="checkbox" class="all"><span>全部</span></label><p></p></header>
    <ul>
      <li><label><input type="checkbox" value="6"><b>2009</b><span>北の斜面</span><small>6本</small></label></li>
      <li><label><input type="checkbox" value="8" checked><b>2014</b><span>川霧の白</span><small>8本</small></label></li>
      <li><label><input type="checkbox" value="6" checked><b>2017</b><span>石灰の丘</span><small>6本</small></label></li>
      <li><label><input type="checkbox" value="4"><b>2021</b><span>遅摘み</span><small>4本</small></label></li>
    </ul>
    <p class="empty" tabindex="-1" hidden>棚は、空です</p>
    <div class="strip" inert>
      <p role="status"></p>
      <button class="do" type="button" value="out">出庫</button><button class="do" type="button" value="hold">取り置き</button><button class="undo" type="button" hidden>元に戻す</button>
    </div>`,
  css:`
    .fe-bulk{ --ink:#241c1e; --wine:#6f1a33; --line:#cfcaca; --ease:cubic-bezier(.2, .7, .1, 1); background:#f1f1ef; color:var(--ink); font-size:14px; }
    .fe-bulk :is(p, ul){ margin:0; padding:0; list-style:none; }
    .fe-bulk [hidden]{ display:none; }
    .fe-bulk header{ display:flex; justify-content:space-between; align-items:center; height:44px; padding-right:20px; font-size:12.5px; }
    .fe-bulk label{ display:flex; align-items:center; height:100%; padding:0 20px; cursor:pointer; }

    .fe-bulk input{ flex:none; position:relative; width:17px; height:17px; margin:0 13px 0 0; appearance:none; border:1px solid var(--ink); border-radius:0; background:none; cursor:pointer; }
    .fe-bulk input:is(:checked, :indeterminate){ border-color:var(--wine); background:var(--wine); }
    .fe-bulk input:checked::after{ content:""; position:absolute; left:5px; top:1px; width:4px; height:9px; border:solid #fff; border-width:0 1.5px 1.5px 0; rotate:42deg; }
    /* 一部だけ選んでいる時の、横線の印 */
    .fe-bulk input:indeterminate::after{ content:""; position:absolute; inset:7px 3px auto; height:1.5px; background:#fff; }

    .fe-bulk li{ height:46px; overflow:hidden; box-shadow:inset 0 1px 0 var(--line); transition:background-color .25s; }
    .fe-bulk li:has(:checked){ background:#e8dde0; }
    .fe-bulk li label{ height:46px; }
    .fe-bulk li b{ width:75px; font:400 31px/1 "Italiana", Didot, "Times New Roman", serif; letter-spacing:-.02em; translate:0 -2px; }
    .fe-bulk li span{ flex:1; white-space:nowrap; }
    .fe-bulk li small{ font-size:12.5px; white-space:nowrap; }
    .fe-bulk .hold small::before{ content:"取り置き"; margin-right:6px; color:var(--wine); font-size:12px; font-weight:700; }
    .fe-bulk .empty{ padding:40px 20px; }
    .fe-bulk .empty:focus-visible{ outline:none; }   /* 押す物ではないので、枠は出さない */

    /* ここが主役：ふだんは枠の下に隠れていて、選んだ時だけ上がってくる */
    .fe-bulk .strip{ position:absolute; inset:auto 0 0; display:flex; align-items:center; height:52px; padding-left:20px; background:var(--wine); color:#fff; transform:translateY(101%); transition:transform .4s var(--ease); }
    .fe-bulk .strip.up{ transform:none; }
    .fe-bulk .strip p{ flex:1; font-size:14px; font-weight:700; }
    .fe-bulk .strip button{ align-self:stretch; min-width:64px; padding:0 14px; border:0; border-left:1px solid #92495c; border-radius:0; background:none; color:#fff; font-size:13.5px; cursor:pointer; transition:background-color .2s; }
    .fe-bulk .strip button:hover{ background:#8a2c47; }
    .fe-bulk .strip button:focus-visible{ outline:2px solid #fff; outline-offset:-5px; }
    .fe-bulk input:focus-visible{ outline:2px solid var(--wine); outline-offset:3px; }
    @media (prefers-reduced-motion:reduce){ .fe-bulk .strip{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), rows = [...root.querySelectorAll('li')], all = $('.all'), strip = $('.strip'), undo = $('.undo'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const box = (li) => li.querySelector('input'), here = () => rows.filter((li) => !li.dataset.out), picked = () => here().filter((li) => box(li).checked);
    const sum = (list) => list.reduce((n, li) => n + +box(li).value, 0);
    let last = null, timer = 0;   // last：すぐ前にした事 { list, out, text }

    const update = () => {
      const p = picked(), h = here();
      all.checked = h.length > 0 && p.length === h.length; all.indeterminate = p.length > 0 && p.length < h.length; all.disabled = !h.length;
      $('header p').textContent = `${h.length}種　${sum(h)}本`; $('.empty').hidden = h.length > 0;
      const wasIn = strip.contains(document.activeElement);
      root.querySelectorAll('.do').forEach((b) => { b.hidden = !p.length; }); undo.hidden = p.length > 0 || !last;
      if (p.length || last) strip.querySelector('p').textContent = p.length ? `${p.length}種　${sum(p)}本` : last.text;
      strip.classList.toggle('up', p.length > 0 || !!last); strip.inert = !p.length && !last;
      if (wasIn) (!strip.inert ? strip.querySelector('button:not([hidden])') : all.disabled ? $('.empty') : all).focus({ preventScroll:true });   // 押したボタンが消えても、次の所へ
    };
    // 「元に戻す」の帯は、8秒で片づける。カーソルをのせている間と、キーで使っている間は、待つ（押した後に移ったフォーカスと、指でさわった跡は、数えない）
    const busy = () => strip.querySelector(':focus-visible') || (matchMedia('(hover:hover)').matches && strip.matches(':hover'));
    const wait = () => { clearTimeout(timer); timer = setTimeout(() => { if (!last) return; if (busy()) return wait(); last = null; update(); }, 8000); };
    // 行をたたむ・もどす
    const fold = (li, out) => {
      if (out) li.dataset.out = 1; else { delete li.dataset.out; li.hidden = false; }
      const move = li.animate([{ height:'46px' }, { height:'0px' }], { duration:still ? 0 : 350, easing:'cubic-bezier(.65, 0, .35, 1)', direction:out ? 'normal' : 'reverse' });
      move.onfinish = () => { li.hidden = !!li.dataset.out; };
    };
    root.addEventListener('change', () => { last = null; update(); });
    all.addEventListener('change', () => { here().forEach((li) => { box(li).checked = all.checked; }); update(); });
    root.querySelectorAll('.do').forEach((b) => b.addEventListener('click', () => {
      const list = picked(), out = b.value === 'out';
      list.forEach((li) => { box(li).checked = false; if (out) fold(li, true); });
      const marked = out ? list : list.filter((li) => !li.matches('.hold'));
      if (!out) marked.forEach((li) => li.classList.add('hold'));
      last = { list:marked, out, text:`${list.length}種を${b.textContent}` };
      update(); wait();
    }));
    undo.addEventListener('click', () => {
      last.list.forEach((li) => { box(li).checked = true; if (last.out) fold(li, false); else li.classList.remove('hold'); });
      last = null; update();
    });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (last || picked().length)){ last = null; here().forEach((li) => { box(li).checked = false; }); update(); } });
    requestAnimationFrame(() => requestAnimationFrame(update));   // はじめの帯も、下から上がって見えるように
    return () => clearTimeout(timer);
  },
}),

/* ---------- 11. 分割パネル ---------- */
WD.item({
  cls:'fe-split', h:H, name:'2つの欄の境目を動かす（分割パネル）', en:'resizable split pane', tags:['左右に並べる','編集画面'], hint:'境目を引く',
  desc:'2つの欄の間の線をつかむと、<b>片方が広がった分だけ、もう片方がせまくなる</b>。原稿と仕上がり、一覧と中身など、見くらべながら使う画面に。どちらも細くなりすぎない所で止め、<b>ダブルクリックで元の幅</b>にもどせるようにする。',
  prompt:'雑誌の記事を、左の写真と右の文に分けて、境目を動かせるようにして。線は1px、つかめる幅は44pxに。25%から64%の間だけ動き、見出しは欄の幅に合わせて大きさを変えて（単位は cqi）。ダブルクリックで0.5秒で半分へもどし、矢印キーで4%ずつ、Home と End ではしへ。role="separator" と、いまの割合も付けて。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Antique&text=灯りを、低く置く&display=swap">',
  html:`
    <div class="photo"><canvas role="img" aria-label="暗い部屋で、低い台に置かれた灯り"></canvas></div>
    <div class="edge" role="separator" tabindex="0" aria-orientation="vertical" aria-label="写真と文の境目" aria-valuemin="25" aria-valuemax="64"></div>
    <article>
      <h5>灯りを、<br>低く置く</h5>
      <p>天井の明かりを消して、床に近い所へ、ひとつだけ。部屋のすみが、静かになる。</p>
    </article>`,
  css:`
    @property --fe-split-at{ syntax:"<number>"; inherits:true; initial-value:50; }
    .fe-split{ --night:#12161b; --paper:#e3e6e4; --lamp:#f2b775; display:grid; grid-template-columns:calc(var(--fe-split-at) * 1%) minmax(0, 1fr); background:var(--night); color:#1d2326; }
    /* 引いている間は、そのまま付いてくる。もどす時だけ、なめらかに */
    .fe-split.glide{ transition:--fe-split-at .5s cubic-bezier(.65, 0, .35, 1); }

    .fe-split .photo{ position:relative; overflow:hidden; }
    .fe-split canvas{ position:absolute; left:50%; top:0; width:520px; height:280px; margin-left:-260px; }

    /* ここが主役：見える線は1px。つかめる所は、左右に広げて44px */
    .fe-split .edge{ position:absolute; z-index:1; top:0; bottom:0; left:calc(var(--fe-split-at) * 1% - 22px); width:44px; cursor:col-resize; touch-action:none; }
    .fe-split .edge::before{ content:""; position:absolute; left:22px; top:0; bottom:0; width:1px; background:var(--lamp); }
    .fe-split .edge::after{ content:""; position:absolute; left:14px; top:50%; width:17px; height:44px; margin-top:-22px; border:1px solid var(--lamp); border-radius:9px; background:linear-gradient(90deg, var(--lamp) 1px, transparent 0 4px, var(--lamp) 0 5px, transparent 0) 5px 50% / 5px 14px no-repeat var(--night); transition:background-color .2s; }
    .fe-split .edge:is(:hover, .hold)::after{ background-color:#4a3a2a; }
    .fe-split .edge:focus-visible{ outline:none; }
    .fe-split .edge:focus-visible::after{ box-shadow:0 0 0 2px var(--night), 0 0 0 4px var(--lamp), 0 0 0 5px var(--night); }

    /* 見出しの大きさは、右の欄の幅から決まる */
    .fe-split article{ container-type:inline-size; padding:22px 14px 0 22px; overflow:hidden; background:var(--paper); }
    .fe-split h5{ margin:0 0 12px; font:400 clamp(14px, 23cqi, 58px)/1.25 "Zen Antique", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; white-space:nowrap; }
    .fe-split p{ margin:0; font-size:13px; line-height:1.85; }
    @media (prefers-reduced-motion:reduce){ .fe-split.glide{ transition:none; } }`,
  js:(root) => {
    const edge = root.querySelector('.edge'), MIN = 25, MAX = 64, HOME = 50;
    let at = HOME, grip = null;
    const put = (v, glide = false) => {
      at = Math.min(MAX, Math.max(MIN, v));
      root.classList.toggle('glide', glide); root.style.setProperty('--fe-split-at', at);
      edge.setAttribute('aria-valuenow', Math.round(at)); edge.setAttribute('aria-valuetext', `写真が${Math.round(at)}パーセント`);
    };
    edge.addEventListener('pointerdown', (e) => {
      if (e.button || grip !== null) return;
      clearTimeout(show); put(+getComputedStyle(root).getPropertyValue('--fe-split-at'));   // 動いている途中でつかんでも、見えている所から
      grip = e.clientX - root.clientWidth * at / 100;   // つかんだ所と、線のずれ
      edge.setPointerCapture(e.pointerId); edge.classList.add('hold');
    });
    edge.addEventListener('pointermove', (e) => { if (grip !== null) put((e.clientX - grip) / root.clientWidth * 100); });
    ['pointerup', 'pointercancel'].forEach((type) => edge.addEventListener(type, () => { grip = null; edge.classList.remove('hold'); }));
    edge.addEventListener('dblclick', () => put(HOME, true));
    edge.addEventListener('keydown', (e) => {
      const to = { ArrowLeft:at - 4, ArrowRight:at + 4, Home:MIN, End:MAX, Enter:HOME }[e.key];
      if (to === undefined) return;
      e.preventDefault(); clearTimeout(show); put(to, true);
    });
    put(HOME);
    // 開いた時に1回だけ、境目が動いて、引けることを知らせる
    let show = 0;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) show = setTimeout(() => { put(62, true); show = setTimeout(() => put(HOME, true), 900); }, 500);

    // 絵：自分のサイトでは、ここを写真（<img>）に替える。かさ・柱・台の輪かくと、壁に広がる光だけで描く
    const cv = root.querySelector('canvas'), g = cv.getContext('2d'), d = Math.min(2, devicePixelRatio), W = 520 * d, HT = 280 * d, im = g.createImageData(W, HT);
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t))), soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const cx = 260, desk = 226, r = (y) => y > 92 && y < 162 ? 33 + (y - 92) * .33 : y >= 162 && y < 218 ? 2.4 : y >= 218 && y < 228 ? 25 + (y - 218) * .5 : 0;
    for (let i = 0; i < W * HT; i++){
      const x = (i % W) / d, y = Math.floor(i / W) / d, dx = x - cx, R = r(y), nx = dx / (R || 1), n = (Math.random() - .5) * 7;
      const up = soft(1.15, .5, Math.abs(dx) / (40 + (92 - y) * .85)) * soft(-60, 92, y) * (y < 92 ? 1 : 0), down = soft(1.15, .55, Math.abs(dx) / (56 + (y - 162) * .8)) * soft(280, 162, y) * (y > 162 ? 1 : 0);
      let c = y < desk ? mix([17, 21, 27], [236, 158, 88], .5 * Math.exp(-Math.hypot(dx, (y - 128) * 1.1) / 78) + .62 * up + .5 * down)
        : mix([20, 18, 20], [226, 146, 80], .85 * Math.exp(-((dx / 88) ** 2) - ((y - desk) / 26) ** 2));
      if (R && Math.abs(dx) < R + .5){
        const e = Math.abs(nx); let k;
        if (y < 162){ k = mix([255, 226, 176], [196, 106, 50], e ** 2.2 * .9 + ((y - 134) / 80) ** 2 * .9); k = mix(k, [120, 60, 28], .1 + .1 * Math.sin(Math.asin(Math.min(1, e)) * 34)); if (y < 94 || y > 160) k = mix(k, [90, 48, 26], .55); }   // 布のかさ。中の光で、真ん中が明るい
        else { k = mix([176, 122, 74], [30, 22, 20], soft(-.5, .9, nx)); if (y < 218) k = mix(k, [255, 206, 140], soft(218, 162, y) * .5); }
        c = mix(c, k, soft(0, 1.2, R + .5 - Math.abs(dx)));
      }
      im.data[i * 4] = c[0] + n; im.data[i * 4 + 1] = c[1] + n; im.data[i * 4 + 2] = c[2] + n; im.data[i * 4 + 3] = 255;
    }
    cv.width = W; cv.height = HT; g.putImageData(im, 0, 0);
    return () => clearTimeout(show);
  },
}),

/* ---------- 12. スプリットボタン ---------- */
WD.item({
  cls:'fe-ticket', h:H, name:'主なボタンと、横の小さな▼（スプリットボタン）', en:'split button', tags:['ボタン','選びなおす'], hint:'右の印を押す',
  desc:'いちばんよく使う操作は<b>1回で押せる大きなボタン</b>にして、似た操作は横の小さな印の中へしまう。選ぶと、主なボタンの言葉が替わるだけで、まだ実行はしない。<b>押しまちがえが起きにくい</b>。買う・送るなど、やり方が2〜4通りある時に。',
  prompt:'展覧会のページの下に、入場券のスプリットボタンを付けて。左は「入場券を買う　1,800円」、右は下向きの山形だけ、間は1pxの線で。右を押すと上へ0.3秒で「入場券を買う・取り置きする・贈り物にする」が開き、いまの物に印を。選んだら左の言葉だけを替え、左を押した時に初めて実行して。上下の矢印で選び、外か Esc で閉じて。知らせは大きく。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500&text=0123456789.%2C&display=swap">',
  html:`
    <p class="dates" aria-label="4月17日から6月27日まで"><b>4.17</b><b>6.27</b></p>
    <div class="about"><h5>余白の彫刻</h5><p role="status">10:00から18:00　月曜は休み</p></div>
    <div class="split">
      <button class="main" type="button"><span>入場券を買う</span><b>1,800円</b></button>
      <button class="more" type="button" aria-label="ほかの買い方" aria-haspopup="menu" aria-expanded="false" aria-controls="fe-ticket-menu"></button>
      <ul id="fe-ticket-menu" role="menu" aria-label="ほかの買い方" hidden>
        <li role="menuitemradio" tabindex="-1" aria-checked="true" data-yen="1,800円" data-done="入場券を1枚、買いました"><b>入場券を買う</b><span>その場で届く</span></li>
        <li role="menuitemradio" tabindex="-1" aria-checked="false" data-yen="当日払い" data-done="1枚、取り置きました"><b>取り置きする</b><span>入口で払う</span></li>
        <li role="menuitemradio" tabindex="-1" aria-checked="false" data-yen="2,000円" data-done="贈り物を1つ、用意します"><b>贈り物にする</b><span>紙の券と封筒</span></li>
      </ul>
    </div>`,
  css:`
    .fe-ticket{ --ground:#e4572f; --ink:#1b0f0c; --line:#6b4a41; --ease:cubic-bezier(.2, .7, .1, 1); background:var(--ground); color:var(--ink); }
    .fe-ticket :is(p, h5){ margin:0; }
    /* 会期の数字を、左上と右下に大きく置く */
    .fe-ticket .dates{ position:absolute; inset:0 0 56px; overflow:hidden; }
    .fe-ticket .dates b{ position:absolute; left:10px; top:2px; font:500 clamp(100px, 34.5cqw, 118px)/.8 "Inter Tight", "Helvetica Neue", Arial, sans-serif; letter-spacing:-.075em; }
    .fe-ticket .dates b + b{ left:auto; right:14px; top:calc(2px + clamp(78px, 27.5cqw, 95px)); color:#fff; }
    .fe-ticket .about{ position:absolute; left:16px; right:16px; bottom:66px; }
    .fe-ticket h5{ font-size:21px; font-weight:900; line-height:1.3; letter-spacing:-.02em; }
    .fe-ticket .about p{ font-size:13px; font-weight:700; line-height:1.6; }
    /* 実行した後は、題と知らせの大きさを入れかえて、知らせを主役にする */
    .fe-ticket .about.done h5{ font-size:13px; line-height:1.6; letter-spacing:0; } .fe-ticket .about.done p{ font-size:21px; font-weight:900; line-height:1.3; letter-spacing:-.02em; }

    /* ここが主役：2つのボタンを、1つの帯に見せる。間は1pxの線だけ */
    .fe-ticket .split{ position:absolute; inset:auto 0 0; display:grid; grid-template-columns:1fr 60px; height:56px; background:var(--ink); color:#fff; }
    .fe-ticket button{ padding:0; border:0; border-radius:0; background:none; color:inherit; cursor:pointer; transition:background-color .2s; }
    .fe-ticket button:hover{ background:#3a2620; }
    .fe-ticket .main{ display:flex; justify-content:space-between; align-items:center; padding:0 16px; font-size:16px; font-weight:700; }
    .fe-ticket .main b{ font-size:13.5px; font-weight:500; }
    .fe-ticket .more{ border-left:1px solid var(--line); }
    .fe-ticket .more::before{ content:""; display:block; width:9px; height:9px; margin:-5px auto 0; border:solid currentColor; border-width:0 1.5px 1.5px 0; rotate:45deg; transition:rotate .3s var(--ease), translate .3s var(--ease); }
    .fe-ticket .more[aria-expanded=true]::before{ rotate:225deg; translate:0 5px; }
    .fe-ticket button:focus-visible{ outline:2px solid #fff; outline-offset:-5px; }

    .fe-ticket ul{ position:absolute; right:0; bottom:56px; width:min(100%, 340px); margin:0; padding:0; list-style:none; border-bottom:1px solid var(--line); background:var(--ink); }
    .fe-ticket ul[hidden]{ display:none; }
    .fe-ticket li{ position:relative; display:flex; justify-content:space-between; align-items:center; height:50px; padding:0 16px 0 36px; cursor:pointer; }
    .fe-ticket li + li{ border-top:1px solid var(--line); }
    .fe-ticket li b{ font-size:15px; }
    .fe-ticket li span{ font-size:12.5px; color:#e8d3cc; }
    .fe-ticket li[aria-checked=true]::before{ content:""; position:absolute; left:18px; top:18px; width:4px; height:9px; border:solid var(--ground); border-width:0 2px 2px 0; rotate:42deg; }
    .fe-ticket li:is(:hover, :focus, .on){ outline:none; background:#4a2f27; }
    .fe-ticket li:focus-visible{ outline:2px solid #fff; outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .fe-ticket .more::before{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), main = $('.main'), more = $('.more'), menu = $('ul'), items = [...menu.children], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hours = $('[role=status]').textContent;
    let picked = items[0], show = 0;

    const open = (on, focus) => {
      clearTimeout(show); items.forEach((x) => x.classList.remove('on'));
      if (menu.hidden === on){
        menu.hidden = !on; more.setAttribute('aria-expanded', String(on));
        if (on && !still) menu.animate([{ clipPath:'inset(100% 0 0 0)' }, { clipPath:'inset(0)' }], { duration:300, easing:'cubic-bezier(.2, .7, .1, 1)' });
      }
      focus?.focus({ preventScroll:true });
    };
    const choose = (li, focus = main) => {
      picked = li; $('.about').classList.remove('done'); $('[role=status]').textContent = hours;
      items.forEach((x) => x.setAttribute('aria-checked', String(x === li)));
      // 選んだだけでは実行しない。主なボタンの言葉を替える
      main.firstChild.textContent = li.firstChild.textContent; main.lastChild.textContent = li.dataset.yen;
      if (!still) main.firstChild.animate([{ clipPath:'inset(0 100% 0 0)' }, { clipPath:'inset(0)' }], { duration:400, easing:'cubic-bezier(.2, .7, .1, 1)' });
      open(false, focus);
    };
    main.addEventListener('click', () => {
      open(false); $('[role=status]').textContent = picked.dataset.done; $('.about').classList.add('done');
      if (!still) $('[role=status]').animate([{ clipPath:'inset(0 0 100% 0)', transform:'translateY(12px)' }, { clipPath:'inset(0)', transform:'none' }], { duration:450, easing:'cubic-bezier(.2, .7, .1, 1)' });
    });
    more.addEventListener('click', () => open(menu.hidden, menu.hidden ? picked : more));
    more.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); open(true, picked); } });
    menu.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) choose(li); });
    menu.addEventListener('keydown', (e) => {
      const i = items.indexOf(document.activeElement), to = { ArrowDown:i + 1, ArrowUp:i - 1 + items.length, Home:0, End:items.length - 1 }[e.key];
      if (to !== undefined) items[to % items.length].focus({ preventScroll:true });
      else if (e.key === 'Enter' || e.key === ' ') choose(items[i]);
      else { if (e.key === 'Tab') open(false); return; }   // Tab は、閉じてから次へ
      e.preventDefault();
    });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) open(false, more); });
    const outside = (e) => { if (!$('.split').contains(e.target)) open(false); };
    document.addEventListener('pointerdown', outside);

    // 開いた時に1回だけ：開いて、2つ目を選ぶと、左の言葉が替わるまでを見せる
    const then = (ms, f) => { show = setTimeout(f, ms); };
    if (!still) then(500, () => { open(true); then(800, () => { items[1].classList.add('on'); then(500, () => choose(items[1], null)); }); });
    return () => { clearTimeout(show); document.removeEventListener('pointerdown', outside); };
  },
}),

] });
})();
