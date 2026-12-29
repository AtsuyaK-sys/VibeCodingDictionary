/* UIコンポーネント辞典 — あとから足した項目（見本とコードを1つの元から作る。WD は data/web-design-core.js） */
(function(){
const H = 280;   // 2つの節の見本の高さ

WD.add('input', { title:'範囲・順番・書き直しを、その場で', note:'べつの画面を開かずに、見ている所をそのまま動かして決める部品です。マウス・指・キーボードの、どれでも最後まで使えます。', items:[

/* ---------- 1. 値段の範囲 ---------- */
WD.item({
  cls:'fe-price', h:H, name:'両はしを動かして、値段の範囲をしぼる', en:'dual-thumb range slider (price filter)', tags:['しぼりこみ','予約'], hint:'丸を動かす',
  desc:'<b>つまみが2つあるスライダー</b>。安い方と高い方のはしを動かすと、範囲に入る部屋の数がすぐ変わる。2つのつまみは、すれちがわない。後ろに件数の山を敷くと、どのあたりに多いかも分かる。値段・日数・広さなど、「だいたいこの間」で探す時に。',
  prompt:'ホテルの空室検索に、一泊の料金をしぼるスライダーを付けて。つまみは2つで、2万円から12万円まで2,000円きざみ。片方がもう片方を追いこさないよう、1万円手前で止めて。後ろに、料金ごとの部屋数を細い棒の山で敷き、範囲の中だけ濃い色にして。動かしている間に、上の大きな料金と部屋数もすぐ変えて。押した所に近い方のつまみが動き、矢印キーや読み上げでも使えるように、値は input type="range" 2つで持って。',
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
    .fe-price .yen{ align-items:center; gap:14px; margin-top:2px; }
    .fe-price .yen b{ font:400 clamp(42px, 14cqw, 62px)/1.15 "Instrument Serif", "Times New Roman", serif; letter-spacing:-.03em; }
    .fe-price .yen i{ flex:1; height:1px; background:var(--ink); }

    /* --fe-price-a と -b は、2つのつまみの場所（0〜1） */
    .fe-price .chart{ position:relative; height:134px; margin-top:10px; border-bottom:1px solid var(--faint); cursor:ew-resize; touch-action:pan-y; user-select:none; -webkit-user-select:none; }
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
    .fe-price footer{ margin-top:25px; line-height:1.4; }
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
  prompt:'アルバムの曲順を、行を引いて並べかえられる一覧にして。曲名を大きな明朝で、番号と長さは小さく。つかんだ行は地を1段明るくして、ほかの行は0.25秒ですべってよけて。放したら、空いた場所へ収めて。指では右の印だけでつかみ、ほかの所ではページを送れるように。印にフォーカスがある時は上下の矢印キーで動かし、「汽水、3番目へ」と aria-live で伝えて。Esc でつかむ前にもどして。',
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
    const place = (row, to) => {
      const all = rows(), from = all.indexOf(row), top = new Map(all.map((x) => [x, x.offsetTop]));
      if (to === from || to < 0 || to >= all.length) return false;
      if (to > from) row.before(...all.slice(from + 1, to + 1)); else row.after(...all.slice(to, from));
      // 前の場所から、いまの場所まで、すべらせる
      for (const x of all) if (!still && !x.matches('.held') && top.get(x) !== x.offsetTop) x.animate([{ transform:`translateY(${top.get(x) - x.offsetTop}px)` }, { transform:'none' }], { duration:250, easing:EASE });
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
      const row = list.lastElementChild;
      intro = row.animate([{ transform:'none' }, { transform:'translateY(-100%)' }], { delay:500, duration:800, easing:'cubic-bezier(.65, 0, .35, 1)' });
      row.classList.add('held');
      try { await intro.finished; place(row, 2); } catch { /* 途中で触られた時 */ }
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
  prompt:'写真集の管理画面で、写真の下の題・場所・日付を、その場で書き直せるようにして。字を押すと、同じ書体と大きさの入力欄に変わり、中の字を全部選んで。Enter か「決める」で保存、Esc か「やめる」で元の字にもどして。空のまま決めたら、元の字を残して。終わったら、押した字にフォーカスをもどして。ふだんは灰色の細い下線、書いている間は青い線にして。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500&display=swap">',
  html:`
    <canvas role="img" aria-label="朝の光がさす、アーチの回廊の写真"></canvas>
    <div class="words">
      <p class="title" data-label="題" data-max="8"><button type="button">回廊、朝</button></p>
      <p data-label="場所" data-max="8"><button type="button">西の修道院</button></p>
      <p data-label="日付" data-max="10"><button type="button">2027年6月5日</button></p>
    </div>
    <p class="credit">午前の建物　全12点のうち3</p>
    <div class="act" hidden><button class="no" type="button">やめる</button><button class="ok" type="button">決める</button></div>`,
  css:`
    .fe-edit{ --ink:#1c2630; --blue:#1d5f8a; --line:#b4bfc6; background:#f6f8f9; color:var(--ink); }
    .fe-edit canvas{ display:block; width:100%; height:126px; object-fit:cover; }
    .fe-edit .words{ display:grid; grid-template-columns:1fr 1fr; gap:0 20px; padding:4px 20px 0; }
    .fe-edit .words p{ margin:0; }
    .fe-edit .title{ grid-column:1 / -1; }

    /* ここが主役：ふだんの字（button）と、書きこむ欄（input）を、同じ書体・大きさ・高さ・余白にする。替わっても、字が動かない */
    .fe-edit .words :is(button, input){ display:block; width:100%; height:44px; margin:0; padding:0; border:0; border-bottom:1px solid var(--line); border-radius:0; background:none; color:inherit; font:500 14px/43px "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; text-align:left; }
    .fe-edit .title :is(button, input){ height:52px; font:500 31px/51px "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; }
    .fe-edit .words button{ cursor:text; transition:border-color .2s; }
    .fe-edit .words button:hover{ border-color:var(--blue); }
    .fe-edit .words button[hidden]{ display:none; }
    .fe-edit .words input{ border-color:var(--blue); box-shadow:0 1px 0 var(--blue); caret-color:var(--blue); }
    .fe-edit .words input::selection{ background:#c6dfee; }
    .fe-edit .words .saved{ animation:fe-edit-saved .9s cubic-bezier(.2, .7, .1, 1); }
    @keyframes fe-edit-saved{ from{ color:var(--blue); border-color:var(--blue); } }

    .fe-edit :is(.credit, .act){ position:absolute; left:20px; right:20px; bottom:6px; height:44px; margin:0; }
    .fe-edit .credit{ font-size:12px; line-height:44px; color:#52626d; }
    .fe-edit .act{ display:flex; justify-content:flex-end; gap:4px; background:#f6f8f9; }
    .fe-edit .act[hidden]{ display:none; }
    .fe-edit .act button{ width:88px; height:44px; padding:0; border:0; border-radius:0; background:none; font-size:13.5px; font-weight:700; cursor:pointer; }
    .fe-edit .act .ok{ background:var(--blue); color:#fff; }
    .fe-edit .words input:focus-visible{ outline:none; }   /* 青い線と、えらばれた字で分かる */
    .fe-edit button:focus-visible{ outline:2px solid var(--blue); outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .fe-edit .words .saved{ animation:none; } }`,
  js:(root) => {
    const act = root.querySelector('.act'), words = root.querySelector('.words');
    let now = null;   // 書き直している所 { text, input }
    const open = (text, focus = true) => {
      close(true);
      const input = document.createElement('input'), p = text.parentElement;
      input.value = text.textContent; input.maxLength = p.dataset.max; input.setAttribute('aria-label', p.dataset.label);
      text.hidden = true; text.classList.remove('saved'); p.append(input); act.hidden = false;
      now = { text, input };
      if (focus){ input.focus({ preventScroll:true }); input.select(); }
    };
    const close = (save, back = false) => {
      if (!now) return;
      const { text, input } = now, value = input.value.trim(); now = null;
      if (save && value && value !== text.textContent){ text.textContent = value; text.classList.add('saved'); }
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
    open(words.querySelector('button'), false);   // 見本なので、はじめから題を開いておく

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
  },
}),

/* ---------- 4. メンション ---------- */
WD.item({
  cls:'fe-mention', h:H, name:'@で人を呼ぶ入力欄（メンション）', en:'@mention autocomplete', tags:['書きこみ','知らせる'], hint:'名前を選ぶ',
  desc:'文の途中で<b>「@」を打つと、呼べる人の候補が出る</b>。続けて読みを打つとしぼられ、<kbd>↑</kbd><kbd>↓</kbd> と <kbd>Enter</kbd> で選べる。選んだ名前には色が付き、その人に知らせが届く。図面や書類の横の書きこみ、チームの日誌に。',
  prompt:'設計事務所の図面に付ける書きこみ欄で、@ を打ったら、担当の4人の候補をすぐ下に出して。続けて打った字で、名前と読みがなの両方からしぼって。上下の矢印キーで選び、Enter か Tab で決まり、Esc で閉じるように。選んだ名前にはうすい朱色の地を付け、消す時は1回で名前ごと消して。変換している途中の Enter では決めないで。書きこんだら、だれに届いたかを出して。',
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
    <div class="pin" aria-hidden="true">3</div>
    <div class="sheet">
      <div class="field">
        <div class="paint" aria-hidden="true"></div>
        <textarea role="combobox" aria-label="図面への書きこみ。@で担当の人を呼ぶ" aria-autocomplete="list" aria-expanded="false" aria-controls="fe-mention-list" placeholder="@ で、担当を呼ぶ"></textarea>
      </div>
      <p role="status"></p><button class="send" type="button">書きこむ</button>
      <ul id="fe-mention-list" role="listbox" aria-label="担当の人" hidden>
        <li role="option" id="fe-mention-1" data-yomi="ほしのみつき"><b>星野みつき</b><span>構造</span></li>
        <li role="option" id="fe-mention-2" data-yomi="はやかわけい"><b>早川けい</b><span>設備</span></li>
        <li role="option" id="fe-mention-3" data-yomi="もりたあおい"><b>森田あおい</b><span>照明</span></li>
        <li role="option" id="fe-mention-4" data-yomi="みうらなお"><b>三浦なお</b><span>庭</span></li>
      </ul>
    </div>`,
  css:`
    .fe-mention{ --paper:#dfe4e4; --ink:#13262e; --line:#b9c4c6; --mark:#d2411f; background:var(--paper); color:var(--ink); }
    .fe-mention .plan{ position:absolute; inset:0; width:100%; height:100%; color:#4d626b; }
    .fe-mention .pin{ position:absolute; left:calc(50% - 31px); top:46px; display:grid; place-items:center; width:24px; height:24px; margin:-12px; border-radius:50%; background:var(--mark); color:#fff; font-size:12.5px; font-weight:700; line-height:1; }
    .fe-mention .pin::after{ content:""; position:absolute; left:50%; top:100%; width:1px; height:22px; background:var(--mark); }
    .fe-mention .sheet{ position:absolute; left:14px; right:14px; top:80px; height:128px; background:#fff; }

    /* ここが主役：入力欄の後ろに、同じ書体・同じ大きさの字をすき通らせて重ね、名前の所だけ地の色を付ける */
    .fe-mention .field{ position:relative; height:76px; }
    .fe-mention :is(.paint, textarea){ position:absolute; inset:0; width:100%; height:100%; margin:0; padding:6px 14px; border:0; border-radius:0; overflow:hidden auto; scrollbar-width:none; background:none; font:500 20px/32px "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; letter-spacing:-.01em; white-space:pre-wrap; overflow-wrap:anywhere; resize:none; }
    .fe-mention .paint{ color:transparent; pointer-events:none; }
    .fe-mention mark{ padding:2px 0; background:linear-gradient(var(--mark), var(--mark)) 0 100% / 100% 1px no-repeat #fbdcd2; color:transparent; }
    .fe-mention textarea{ color:var(--ink); caret-color:var(--mark); }
    .fe-mention textarea::placeholder{ color:#5a6a70; }
    .fe-mention textarea:focus-visible{ outline:2px solid var(--ink); outline-offset:0; }

    .fe-mention p{ position:absolute; left:14px; bottom:0; margin:0; font-size:12.5px; font-weight:700; line-height:44px; }
    .fe-mention .send{ position:absolute; right:0; bottom:0; width:96px; height:44px; padding:0; border:0; border-radius:0; background:var(--ink); color:#fff; font-size:13.5px; font-weight:700; cursor:pointer; }
    .fe-mention .send:focus-visible{ outline:2px solid var(--mark); outline-offset:2px; }

    .fe-mention .field:has([aria-expanded=true]) ~ :is(p, .send){ visibility:hidden; }   /* 候補の後ろから、はみ出て見えないように */

    .fe-mention ul{ position:absolute; z-index:1; inset:76px 0 auto; max-height:120px; margin:0; padding:0; overflow-y:auto; scrollbar-width:thin; list-style:none; border-top:1px solid var(--ink); background:#fff; box-shadow:0 18px 30px -14px rgb(19 38 46 / .4); }
    .fe-mention ul[hidden], .fe-mention li[hidden]{ display:none; }
    .fe-mention li{ display:flex; align-items:center; justify-content:space-between; height:44px; padding:0 14px; border-bottom:1px solid var(--line); cursor:pointer; }
    .fe-mention li b{ font-size:15.5px; font-weight:500; }
    .fe-mention li span{ font-size:12.5px; }
    .fe-mention li[aria-selected=true]{ background:var(--ink); color:#fff; }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), area = $('textarea'), paint = $('.paint'), list = $('ul'), note = $('p');
    const people = [...list.children], nameOf = (li) => li.querySelector('b').textContent;
    const called = `@(?:${people.map(nameOf).join('|')})`;
    let found = [], on = 0, at = 0;

    // 呼んだ名前の後ろに、色を付ける
    const color = () => {
      paint.replaceChildren(...area.value.split(new RegExp(`(${called})`)).map((text, i) => {
        if (i % 2 === 0) return text;
        const m = document.createElement('mark'); m.textContent = text; return m;
      }), '\u200b');
      paint.scrollTop = area.scrollTop;
    };
    const show = () => {
      people.forEach((li) => { li.hidden = !found.includes(li); li.setAttribute('aria-selected', String(li === found[on])); });
      list.hidden = !found.length; area.setAttribute('aria-expanded', String(!!found.length));
      if (!found.length) return area.removeAttribute('aria-activedescendant');
      const li = found[on], end = li.offsetTop + li.offsetHeight;
      area.setAttribute('aria-activedescendant', li.id);
      if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop;   // 選んでいる人が見える所まで、候補の中だけを送る
      if (end > list.scrollTop + list.clientHeight) list.scrollTop = end - list.clientHeight;
    };
    const close = () => { found = []; show(); };
    // カーソルのすぐ前が「@…」なら、名前か読みが合う人を出す
    const look = () => {
      const m = area.value.slice(0, area.selectionStart).match(/@([^\s@]*)$/), word = m ? m[1] : '';
      found = m && !people.some((li) => nameOf(li) === word) ? people.filter((li) => nameOf(li).includes(word) || li.dataset.yomi.startsWith(word)) : [];
      on = 0; at = m ? m.index : 0; list.scrollTop = 0; show();
    };
    const choose = (li) => {
      area.focus({ preventScroll:true });
      area.setRangeText(`@${nameOf(li)} `, at, area.selectionStart, 'end');
      close(); color();
    };

    area.addEventListener('input', () => { note.textContent = ''; color(); look(); });
    area.addEventListener('scroll', () => { paint.scrollTop = area.scrollTop; });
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
      e.preventDefault(); show();
    });
    list.addEventListener('pointerdown', (e) => e.preventDefault());   // 候補を押しても、入力欄からフォーカスを外さない
    list.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) choose(li); });
    $('.send').addEventListener('click', () => {
      const names = [...new Set(area.value.match(new RegExp(called, 'g')))].map((x) => x.slice(1));
      if (!area.value.trim()) return area.focus({ preventScroll:true });
      note.textContent = names.length > 1 ? `${names.length}人に通知しました` : names.length ? `${names[0]}さんに通知` : '書きこみました';
      area.value = ''; color(); close();
    });

    // 見本なので、@ を打った所から始める
    area.value = '壁を30cm下げたい。@';
    area.setSelectionRange(area.value.length, area.value.length);
    color(); look();
  },
}),

/* ---------- 5. 切り抜き ---------- */
WD.item({
  cls:'fe-crop', h:H, name:'写真の切り抜き枠（クロップ）', en:'image cropper', tags:['写真','登録'], hint:'枠と角を引く',
  desc:'写真の上の枠を<b>つかんで動かし、角を引いて大きさを変える</b>と、使う所だけを切り抜ける。外側は暗くして、でき上がりの小さな絵をいつも横に見せる。表紙・顔写真・商品の写真を登録する時に。',
  prompt:'旅の記録の表紙に使う写真を、切り抜く画面を作って。写真の上に正方形の枠を置き、中を引くと動き、四すみを引くと、向かいの角を止めたまま大きさが変わるように。枠は写真の外に出さず、72pxより小さくしないで。外側は暗くし、枠の中に三分割の細い線を引いて。丸と四角を選べて、でき上がりを左下にすぐ映して。矢印キーで動き、Shift と上下で大きさが変わるように。',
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
    .fe-crop .frame i::after{ content:""; position:absolute; inset:19px 5px 5px 19px; border:solid #fff; border-width:3px 0 0 3px; }
    .fe-crop .frame i:nth-child(2){ rotate:90deg; } .fe-crop .frame i:nth-child(3){ rotate:-90deg; } .fe-crop .frame i:nth-child(4){ rotate:180deg; }
    .fe-crop .frame:focus-visible{ outline:2px solid var(--sand); outline-offset:5px; }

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
  prompt:'花器の商品ページで、釉薬の色4つと高さ4つを選べるようにして。色は丸い見本、高さは大きな数字で、どちらも本物の radio で作って。選んだら0.5秒で写真をなめらかに替え、高さに合わせて花器の大きさも変えて。その色に無い高さは、数字をうすくして斜めの線を引き、押せなくして。選んでいた高さが無くなったら、選び直しを頼む文を出して。両方決まるまで、かごのボタンは押せないように。',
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
    <fieldset class="sizes"><legend>高さ（cm）</legend>
      <label><input type="radio" name="fe-vase-size" value="12"><b>12</b></label>
      <label><input type="radio" name="fe-vase-size" value="18"><b>18</b></label>
      <label><input type="radio" name="fe-vase-size" value="24" checked><b>24</b></label>
      <label><input type="radio" name="fe-vase-size" value="30"><b>30</b></label>
    </fieldset>
    <div class="buy"><p role="status"></p><button type="button">かごに入れる</button></div>`,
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
    .fe-vase .sizes label{ flex:1; height:52px; font:400 27px/1 "Instrument Serif", "Times New Roman", serif; }
    .fe-vase .sizes label::before{ content:""; position:absolute; left:0; right:0; top:0; height:3px; background:var(--ink); transform:scaleX(0); transition:transform .35s var(--ease); }
    .fe-vase .sizes label:has(:checked)::before{ transform:none; }

    /* ここが主役：その色に無い高さは、うすい字と斜めの線で、押す前に分かる */
    .fe-vase .sizes label:has(:disabled){ color:#5b6365; cursor:not-allowed; }
    .fe-vase .sizes label:has(:disabled)::after{ content:""; position:absolute; left:50%; top:50%; width:46px; height:1px; margin-left:-23px; background:var(--ink); rotate:-38deg; }
    .fe-vase .sizes :disabled{ cursor:not-allowed; }
    .fe-vase label:has(:focus-visible){ outline:2px solid var(--ink); outline-offset:-2px; }

    .fe-vase .buy{ position:absolute; inset:auto 0 0; display:flex; align-items:center; justify-content:space-between; height:56px; padding:0 0 0 18px; background:var(--ink); color:#eef1f0; }
    .fe-vase button{ align-self:stretch; width:124px; padding:0; border:0; border-left:1px solid #596164; border-radius:0; background:none; color:#fff; font-size:13.5px; font-weight:700; cursor:pointer; transition:background-color .2s; }
    .fe-vase button:enabled:hover{ background:#3c4448; }
    .fe-vase button:disabled{ color:#a9b1b2; cursor:not-allowed; }
    .fe-vase button:focus-visible{ outline:2px solid #fff; outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fe-vase *, .fe-vase ::before{ transition:none !important; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), button = $('button'), note = $('[role=status]'), cart = new Set(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const price = { 12:9800, 18:16500, 24:24000, 30:36000 };
    const stock = { 青磁:{ 12:3, 18:2, 24:5 }, 白磁:{ 12:6, 18:4, 24:1, 30:2 }, 辰砂:{ 18:1, 30:1 }, 黒釉:{ 12:2, 24:3, 30:1 } };   // 書いていない高さは売り切れ
    const now = () => [$('.colors :checked').value, $('.sizes :checked')?.value];
    let height = 24;
    const update = () => {
      const color = now()[0], lost = $('.sizes :checked');
      root.querySelectorAll('.sizes input').forEach((x) => { x.disabled = !stock[color][x.value]; if (x.disabled) x.checked = false; });
      const size = now()[1], inCart = cart.has(color + size); height = size || height;
      $('.price b').textContent = price[height].toLocaleString('ja-JP'); $('.color').textContent = color;
      note.textContent = inCart ? 'かごに入れました' : size ? `${size}cm　残り${stock[color][size]}点` : lost ? `${lost.value}cmは、売り切れです` : '高さを選んでください';
      button.disabled = !size; button.textContent = inCart ? 'かごから出す' : size ? 'かごに入れる' : '高さを選ぶ';
    };
    root.addEventListener('change', () => { update(); draw(); });
    button.addEventListener('click', () => { const key = now().join(''); if (!cart.delete(key)) cart.add(key); update(); });

    // 絵：自分のサイトでは、ここを、色ごとの写真（<img>）に替える。輪かくの半径 r(y) だけを決めて、回した形に光を当てる
    const glaze = { 青磁:[[44, 62, 60], [186, 206, 194]], 白磁:[[104, 106, 108], [240, 238, 232]], 辰砂:[[38, 10, 14], [168, 58, 46]], 黒釉:[[14, 14, 18], [82, 82, 86]] };
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t)));
    const soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const draw = () => {
      const [dark, light] = glaze[now()[0]], d = Math.min(2, devicePixelRatio), W = 520 * d, HT = 172 * d, k = .5 + height / 60, cx = 188, foot = 160, tall = 148 * k;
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
  prompt:'スピーカーの操作画面に、はじめて開いた人への案内を付けて。音の大きさ・聞くもの・夜の音の3か所を、順に四角く明るく残し、ほかは暗くして。明るい所は0.5秒でなめらかに次へ移して。説明は1つ15字くらいで、「1/3」と「やめる」「つぎへ」を付けて。Esc でもやめられ、終わった後は「使い方」からもう一度見られるように。案内の間は、後ろの画面を押せないように。',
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
    .fe-guide :is(button, label):is(:focus-visible, :has(:focus-visible)){ outline:2px solid var(--ink); outline-offset:-4px; }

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
      if (!still) tip.animate([{ opacity:0 }, { opacity:0, offset:.45 }, { opacity:1 }], { duration:550, easing:'ease-out' });   // 光が着くころに、説明を出す
    };
    const start = () => { spot.hidden = tip.hidden = false; app.inert = true; step(0); };
    const quit = () => {
      if (now < 0) return;
      const inside = tip.contains(document.activeElement);
      now = -1; spot.hidden = tip.hidden = true; app.inert = false;
      if (inside) $('.help').focus({ preventScroll:true });   // 消えるボタンから、次に押せる所へ
      // 本物では、ここで localStorage に「見た」と残し、次からは出さない
    };
    next.addEventListener('click', () => now < steps.length - 1 ? step(now + 1) : quit());
    $('.quit').addEventListener('click', quit);
    $('.help').addEventListener('click', () => { start(); next.focus({ preventScroll:true }); });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape') quit(); });

    const level = $('.level input'), show = () => { $('output').textContent = level.value; $('.level').style.setProperty('--at', level.value / 100); };
    level.addEventListener('input', show); show();
    $('.night').addEventListener('click', (e) => { const b = e.currentTarget; b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); });
    const resize = new ResizeObserver(place); resize.observe(root);   // 幅が変わっても、光がずれないように
    start();
    return () => resize.disconnect();
  },
}),

/* ---------- 8. お知らせの一覧 ---------- */
WD.item({
  cls:'fe-news', h:H, name:'お知らせの一覧（ベルと未読の数）', en:'notification center with unread badge', tags:['お知らせ','未読'], hint:'お知らせを押す',
  desc:'ベルの印に<b>まだ読んでいない数</b>を付け、押すと一覧が開く。読んだ物は字がうすくなり、数がへる。「全部読んだ」を押しまちがえても、その場で元にもどせる。新しい順に並べ、いつの話かも必ず書く。',
  prompt:'音楽ホールのサイトの右上に、ベルの印と未読の数を付けて。新しいお知らせが届いたらベルを1回だけ小さくゆらし、押すと0.5秒で一覧を上から開いて。左に未読の数を大きく出し、お知らせを押すと中身が開いて数が1つへるように。読んだ物は点を消して字をうすく。「全部読んだ」と、その取り消しも付けて。Esc と、外を押した時に閉じて、ベルへフォーカスをもどして。',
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
    .fe-news main b{ display:block; margin-left:-4px; font:400 clamp(96px, 35cqw, 150px)/.98 "Bodoni Moda", Didot, "Times New Roman", serif; letter-spacing:-.055em; }
    .fe-news main p{ margin:14px 0 0; font-size:13.5px; }

    /* 一覧は、上のはしから開く */
    .fe-news section{ position:absolute; inset:48px 0 0; display:grid; grid-template-columns:92px 1fr; background:var(--panel); color:var(--ink); }
    .fe-news section[hidden]{ display:none; }
    .fe-news .sum{ display:flex; flex-direction:column; align-items:flex-start; padding:8px 0 0 20px; font-size:12.5px; }
    .fe-news .sum b{ margin-left:-3px; font:400 84px/84px "Bodoni Moda", Didot, "Times New Roman", serif; letter-spacing:-.05em; }
    .fe-news .all{ height:52px; margin:auto 0 0; padding:0; font-size:12.5px; line-height:1.4; text-align:left; text-decoration:underline; text-underline-offset:5px; text-decoration-thickness:1px; white-space:nowrap; }
    .fe-news .all:disabled{ visibility:hidden; }
    .fe-news ul{ margin:0; padding:0 16px 0 14px; overflow-y:auto; scrollbar-width:thin; overscroll-behavior:contain; list-style:none; }
    .fe-news li + li{ border-top:1px solid #aebfb5; }
    .fe-news summary{ position:relative; display:block; margin:0 -6px; padding:11px 6px 10px; font-size:14.5px; font-weight:700; line-height:1.45; cursor:pointer; }
    .fe-news summary::-webkit-details-marker{ display:none; }
    .fe-news small{ display:block; font-size:12px; font-weight:500; }
    .fe-news summary::before{ content:""; position:absolute; left:-5px; top:19px; width:5px; height:5px; border-radius:50%; background:#b5470f; }
    .fe-news details p{ margin:-4px 0 12px; font-size:13px; line-height:1.6; }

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
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape') open(false); });
    const outside = (e) => { if (!panel.contains(e.target) && !bell.contains(e.target)) open(false, false); };
    document.addEventListener('pointerdown', outside);
    count();
    if (still){ arrive(); open(true); } else show();
    return () => document.removeEventListener('pointerdown', outside);
  },
}),

/* ---------- 9. メガメニュー ---------- */
WD.item({
  cls:'fe-mega', h:H, name:'大きく開くメニュー（メガメニュー）', en:'mega menu with safe triangle', tags:['ナビゲーション','品ぞろえ'], hint:'分類にのせる',
  desc:'上の分類にのせると、<b>中の品目がまとめて大きく開く</b>。カーソルが斜めに動いて、となりの分類の上を通っても、下へ向かっている間は切りかわらない。品ぞろえの多い店に。指では押して、キーでは <kbd>↓</kbd> と <kbd>Esc</kbd> で使える。',
  prompt:'香りの店のヘッダーに、大きく開くメニューを付けて。「香水・部屋・湯・贈り物」にのせると、下に4つの品目が大きな明朝で開くように。カーソルの進む向きを前へのばし、開いた面に当たる時は、となりの分類の上を通っても0.25秒待ってから切りかえて。外れたら0.3秒後に閉じて。押しても開き、左右の矢印で分類を、下の矢印で中へ移り、Esc で閉じてフォーカスをもどして。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho&text=あいおぐけさせっとなぬのみりれん三体入券包古名小屋庫庭手料方書朝本水油浴湯灯煙物白石蜜贈部雨霧香&display=swap">',
  html:`
    <div class="photo"><canvas role="img" aria-label="うすい赤の香水びんの写真"></canvas></div>
    <p class="name">雨のあとの庭</p>
    <nav aria-label="品目">
      <div class="heads">
        <button type="button" aria-expanded="false" aria-controls="fe-mega-drop">香水</button><button type="button" aria-expanded="false" aria-controls="fe-mega-drop">部屋</button><button type="button" aria-expanded="false" aria-controls="fe-mega-drop">湯</button><button type="button" aria-expanded="false" aria-controls="fe-mega-drop">贈り物</button><i></i>
      </div>
      <div class="drop" id="fe-mega-drop" hidden></div>
    </nav>
    <svg class="ghost" viewBox="0 0 16 22" aria-hidden="true"><path d="M1.5 1.500v16l4-3.8 2.6 6 2.7-1.2-2.6-5.800h5.600z"/></svg>`,
  css:`
    .fe-mega{ --ink:#2c1a20; --paper:#e9e2e3; --rose:#8c2f45; --ease:cubic-bezier(.2, .7, .1, 1); --mincho:"Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; background:#cfc6c8; color:var(--ink); }
    .fe-mega .photo{ position:absolute; inset:0; overflow:hidden; }
    .fe-mega canvas{ position:absolute; right:0; top:0; width:520px; height:280px; }
    .fe-mega .name{ position:absolute; left:24px; top:72px; margin:0; writing-mode:vertical-rl; font:400 27px/1.2 var(--mincho); letter-spacing:.06em; white-space:nowrap; }
    .fe-mega button, .fe-mega a{ color:inherit; font-family:var(--mincho); text-decoration:none; }
    .fe-mega .heads{ position:relative; z-index:2; display:flex; padding:0 8px; background:var(--paper); }
    .fe-mega .heads button{ flex:1; height:50px; padding:0; border:0; border-radius:0; background:none; font-size:16px; cursor:pointer; }
    /* いま開いている分類の下を、細い線がすべって移る */
    .fe-mega .heads i{ position:absolute; left:0; bottom:0; width:100px; height:1px; background:var(--rose); transform-origin:0 0; transform:translateX(var(--x, 0px)) scaleX(var(--w, 0)); transition:transform .4s var(--ease); }

    .fe-mega .drop{ position:absolute; z-index:1; inset:50px 0 0; padding:0; border:0; }
    .fe-mega .drop[hidden]{ display:none; }
    .fe-mega ul{ width:min(66%, 290px); height:100%; margin:0; padding:10px 0 0 24px; list-style:none; background:var(--paper); }
    .fe-mega a{ display:block; height:50px; border-bottom:1px solid #c3b4b8; font-size:21px; line-height:49px; transition:padding .3s var(--ease), color .2s; }
    .fe-mega li:last-child a{ border:0; }
    .fe-mega a:hover, .fe-mega a:focus-visible{ padding-left:10px; color:var(--rose); }
    .fe-mega :is(button, a):focus-visible{ outline:2px solid var(--rose); outline-offset:-4px; }
    .fe-mega .ghost{ position:absolute; z-index:3; left:0; top:0; width:16px; height:22px; fill:var(--ink); stroke:#fff; stroke-width:1.2; opacity:0; pointer-events:none; }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), nav = $('nav'), heads = [...root.querySelectorAll('.heads button')], panel = $('.drop'), line = $('.heads i');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, EASE = 'cubic-bezier(.2, .7, .1, 1)';
    const goods = [['雨のあとの庭', '古い書庫', '白い朝', '煙と蜜'], ['灯り', '霧', 'お香', '石の香り'], ['入浴料', 'せっけん', '体の油', '手ぬぐい'], ['小さな三本', '名入れ', '包み方', '香りの券']];
    let now = -1, timer = 0, openedAt = 0, path = [];

    const open = (n) => {
      clearTimeout(timer);
      if (n === now) return;
      const first = now < 0; now = n; openedAt = performance.now();
      heads.forEach((b, i) => b.setAttribute('aria-expanded', String(i === n)));
      panel.hidden = n < 0;
      line.style.setProperty('--w', n < 0 ? 0 : (heads[n].offsetWidth - 24) / 100);
      if (n < 0) return;
      line.style.setProperty('--x', heads[n].offsetLeft + 12 + 'px');
      panel.innerHTML = `<ul>${goods[n].map((x) => `<li><a href="#">${x}</a></li>`).join('')}</ul>`;
      if (still) return;
      if (first) panel.firstChild.animate([{ clipPath:'inset(0 0 100% 0)' }, { clipPath:'inset(0)' }], { duration:450, easing:EASE });
      panel.querySelectorAll('a').forEach((a, i) => a.animate([{ opacity:0, transform:'translateY(8px)' }, { opacity:1, transform:'none' }], { delay:i * 35, duration:350, easing:EASE, fill:'backwards' }));
    };
    const later = (n, ms) => { clearTimeout(timer); timer = setTimeout(() => open(n), ms); };

    // ここが主役：少し前の位置から、いまの位置への向きを前へのばす。開いた面の上のふちに当たれば、「中へ向かっている」
    const aiming = () => {
      const [a, b] = [path[0], path.at(-1)], r = panel.getBoundingClientRect();
      if (now < 0 || !a || b.y - a.y < 1) return false;
      const x = b.x + (b.x - a.x) * (r.top - b.y) / (b.y - a.y);
      return x > r.left && x < r.right;
    };
    nav.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      stop(); path = [...path.slice(-4), { x:e.clientX, y:e.clientY }];
      const n = heads.indexOf(e.target.closest('.heads button'));
      if (n < 0 || n === now) return clearTimeout(timer);
      if (aiming()) later(n, 250); else open(n);   // 止まったら、0.25秒後に切りかわる
    });
    nav.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse'){ path = []; later(-1, 300); } });

    heads.forEach((b, i) => b.addEventListener('click', () => { stop(); if (now !== i) open(i); else if (performance.now() - openedAt > 400) open(-1); }));   // のせて開いた直後に押しても、閉じない
    nav.addEventListener('keydown', (e) => {
      const links = [...panel.querySelectorAll('a')], h = heads.indexOf(document.activeElement), l = links.indexOf(document.activeElement);
      const go = (el) => { e.preventDefault(); el?.focus({ preventScroll:true }); };
      stop();
      if (e.key === 'Escape' && now >= 0){ const back = heads[now]; open(-1); go(back); }
      if (h >= 0 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')){ const n = (h + (e.key === 'ArrowRight' ? 1 : heads.length - 1)) % heads.length; if (now >= 0) open(n); go(heads[n]); }
      if (h >= 0 && e.key === 'ArrowDown'){ open(h); go(panel.querySelector('a')); }
      if (l >= 0 && e.key === 'ArrowDown') go(links[Math.min(l + 1, links.length - 1)]);
      if (l >= 0 && e.key === 'ArrowUp') go(links[l - 1] || heads[now]);
    });
    nav.addEventListener('focusout', (e) => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) open(-1); });
    panel.addEventListener('click', (e) => {   // 見本なので、ページは移らずに、題だけ替える
      const a = e.target.closest('a'); if (!a) return;
      e.preventDefault(); $('.name').textContent = a.textContent;
      const back = heads[now]; open(-1); back.focus({ preventScroll:true, focusVisible:false });
    });
    const outside = (e) => { if (!nav.contains(e.target)) open(-1); };
    document.addEventListener('pointerdown', outside);

    // 開いた時に1回だけ：「贈り物」から左下へ、となりの分類の上を斜めに通る動きを見せる
    const ghost = $('.ghost'); let show = null;
    const stop = () => { show?.cancel(); show = null; };
    open(3);
    if (!still){
      const w = root.clientWidth, at = (x, y) => `translate(${x}px, ${y}px)`;
      show = ghost.animate([{ transform:at(w - 42, 22), opacity:0 }, { transform:at(w - 42, 22), opacity:1, offset:.2 }, { transform:at(w - 42, 22), opacity:1, offset:.35, easing:'cubic-bezier(.4, 0, .3, 1)' }, { transform:at(76, 126), opacity:1, offset:.8 }, { transform:at(76, 126), opacity:0 }], { delay:500, duration:2200 });
    }

    // 絵：自分のサイトでは、ここを写真（<img>）に替える。輪かくの半径 r(y) だけを決めて、すき通った回転体にする
    const cv = $('canvas'), g = cv.getContext('2d'), d = Math.min(2, devicePixelRatio), W = 520 * d, HT = 280 * d, im = g.createImageData(W, HT);
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t))), soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, bell = (x, w) => Math.exp(-((x / w) ** 2));
    const cx = 467, r = (y) => y < 118 || y > 246 ? 0 : y < 132 ? 11 : y < 150 ? 11 + 35 * soft(132, 150, y) : y > 240 ? 46 - (y - 240) * .7 : 46;
    for (let i = 0; i < W * HT; i++){
      const x = (i % W) / d, y = Math.floor(i / W) / d, R = r(y), nx = (x - cx) / (R || 1), e = Math.abs(nx), n = (Math.random() - .5) * 8;
      let c = y < 222 ? mix([190, 178, 182], [222, 212, 213], (x - 180) / 420 + y / 900) : mix([164, 150, 155], [196, 184, 187], (y - 222) / 58);
      c = mix(c, [176, 60, 82], .55 * bell(x - cx + 78, 72) * bell(y - 247, 8)); c = mix(c, [92, 74, 82], .5 * bell(x - cx + 40, 50) * bell(y - 246, 4));   // すき通って、床に落ちる赤い光
      if (R && e < 1 + .5 / R){
        const full = y > 164;
        let k = full ? mix([206, 96, 112], [92, 20, 42], e ** 3) : mix(c, [150, 134, 140], .14 + e ** 4 * .7);
        if (full) k = mix(k, [246, 184, 180], bell(nx + .4, .24) * soft(164, 236, y) * .75);
        k = mix(k, [255, 252, 250], bell(nx - .68, .055) * .85 + bell(nx + .82, .03) * .4);
        if (Math.abs(y - 164.5) < .9) k = mix(k, [255, 214, 210], .6);
        c = mix(c, k, soft(0, 1.2, R + .5 - Math.abs(x - cx)));
      }
      if (y > 78 && y < 121 && Math.abs(x - cx) < 17) c = mix([40, 28, 32], [150, 132, 138], bell((x - cx) / 17 - .42, .26));   // ふた
      im.data[i * 4] = c[0] + n; im.data[i * 4 + 1] = c[1] + n; im.data[i * 4 + 2] = c[2] + n; im.data[i * 4 + 3] = 255;
    }
    cv.width = W; cv.height = HT; g.putImageData(im, 0, 0);
    return () => { clearTimeout(timer); document.removeEventListener('pointerdown', outside); };
  },
}),

/* ---------- 10. まとめて操作する帯 ---------- */
WD.item({
  cls:'fe-bulk', h:H, name:'まとめて選んで、操作する帯（一括操作バー）', en:'bulk action bar with undo', tags:['一覧','管理画面'], hint:'行を選ぶ',
  desc:'行を1つでも選ぶと、<b>下から帯が出て、選んだ数と、できる事だけ</b>を見せる。上のチェックは、全部・一部・無しの3通り。消すような操作は、確かめる窓を出すより、すぐ行って<b>「元に戻す」</b>を残す方が速い。',
  prompt:'ワイン庫の一覧に、まとめて操作する帯を付けて。行を選ぶと、下から0.4秒で帯が出て「2種　14本」と「出庫」「取り置き」を見せて。上のチェックは、一部だけ選んだ時は横線の印（indeterminate）に。出庫した行は0.35秒でたたんで消し、帯を「2種を出庫」「元に戻す」に替えて。Esc で選ぶのをやめられて、押したボタンが消えても、フォーカスは次のボタンへ移して。',
  head:'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Italiana&text=0123456789&display=swap">',
  html:`
    <header><label><input type="checkbox" class="all"><span>全部</span></label><p></p></header>
    <ul>
      <li><label><input type="checkbox" value="6"><b>2009</b><span>北の斜面</span><small>6本</small></label></li>
      <li><label><input type="checkbox" value="8" checked><b>2014</b><span>川霧の白</span><small>8本</small></label></li>
      <li><label><input type="checkbox" value="6" checked><b>2017</b><span>石灰の丘</span><small>6本</small></label></li>
      <li><label><input type="checkbox" value="4"><b>2021</b><span>遅摘み</span><small>4本</small></label></li>
    </ul>
    <p class="empty" hidden>棚は、空です</p>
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

    .fe-bulk input{ flex:none; position:relative; width:17px; height:17px; margin:0 17px 0 0; appearance:none; border:1px solid var(--ink); border-radius:0; background:none; cursor:pointer; }
    .fe-bulk input:is(:checked, :indeterminate){ border-color:var(--wine); background:var(--wine); }
    .fe-bulk input:checked::after{ content:""; position:absolute; left:5px; top:1px; width:4px; height:9px; border:solid #fff; border-width:0 1.5px 1.5px 0; rotate:42deg; }
    /* 一部だけ選んでいる時の、横線の印 */
    .fe-bulk input:indeterminate::after{ content:""; position:absolute; inset:7px 3px auto; height:1.5px; background:#fff; }

    .fe-bulk li{ height:46px; overflow:hidden; box-shadow:inset 0 1px 0 var(--line); transition:background-color .25s; }
    .fe-bulk li:has(:checked){ background:#e8dde0; }
    .fe-bulk li label{ height:46px; }
    .fe-bulk li b{ width:78px; font:400 31px/1 "Italiana", Didot, "Times New Roman", serif; letter-spacing:-.02em; translate:0 -2px; }
    .fe-bulk li span{ flex:1; white-space:nowrap; }
    .fe-bulk li small{ font-size:12.5px; white-space:nowrap; }
    .fe-bulk .hold small::before{ content:"取り置き"; margin-right:8px; color:var(--wine); font-weight:700; }
    .fe-bulk .empty{ padding:40px 20px; }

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
    let last = null;   // すぐ前にした事 { list, kind, text }

    const update = () => {
      const p = picked(), h = here();
      all.checked = h.length > 0 && p.length === h.length; all.indeterminate = p.length > 0 && p.length < h.length; all.disabled = !h.length;
      $('header p').textContent = `${h.length}種　${sum(h)}本`; $('.empty').hidden = h.length > 0;
      const wasIn = strip.contains(document.activeElement);
      root.querySelectorAll('.do').forEach((b) => { b.hidden = !p.length; }); undo.hidden = p.length > 0 || !last;
      if (p.length || last) strip.querySelector('p').textContent = p.length ? `${p.length}種　${sum(p)}本` : last.text;
      strip.classList.toggle('up', p.length > 0 || !!last); strip.inert = !p.length && !last;
      if (wasIn) (strip.inert ? all : strip.querySelector('button:not([hidden])')).focus({ preventScroll:true });   // 押したボタンが消えても、次の所へ
    };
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
      update();
    }));
    undo.addEventListener('click', () => {
      last.list.forEach((li) => { box(li).checked = true; if (last.out) fold(li, false); else li.classList.remove('hold'); });
      last = null; update();
    });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && picked().length){ here().forEach((li) => { box(li).checked = false; }); update(); } });
    requestAnimationFrame(() => requestAnimationFrame(update));   // はじめの帯も、下から上がって見えるように
  },
}),

/* ---------- 11. 分割パネル ---------- */
WD.item({
  cls:'fe-split', h:H, name:'2つの欄の境目を動かす（分割パネル）', en:'resizable split pane', tags:['左右に並べる','編集画面'], hint:'境目を引く',
  desc:'2つの欄の間の線をつかむと、<b>片方が広がった分だけ、もう片方がせまくなる</b>。原稿と仕上がり、一覧と中身など、見くらべながら使う画面に。どちらも細くなりすぎない所で止め、<b>ダブルクリックで元の幅</b>にもどせるようにする。',
  prompt:'雑誌の記事の画面を、左に写真、右に文の2つに分けて、境目を動かせるようにして。境目は1pxの線と小さな取っ手で、つかめる幅は44pxに。25%から64%の間だけ動き、右の見出しは欄の幅に合わせて大きさを変えて（コンテナの幅の単位 cqi）。ダブルクリックか Enter で0.5秒で半分へもどし、左右の矢印キーで4%ずつ、Home と End ではしまで動くように。role="separator" と、いまの割合も付けて。',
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
      clearTimeout(show); grip = e.clientX - root.clientWidth * at / 100;   // つかんだ所と、線のずれ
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
  desc:'いちばんよく使う操作は<b>1回で押せる大きなボタン</b>にして、似た操作は横の小さな印の中へしまう。選ぶと、主なボタンの言葉が替わるだけで、まだ実行はしない。<b>押しまちがえが起きにくい</b>。送る・保存・買うなど、やり方が2〜4通りある時に。',
  prompt:'展覧会のページの下に、入場券のスプリットボタンを付けて。左は「入場券を買う　1,800円」、右は下向きの細い山形だけのボタンで、間を1pxの線で分けて。右を押すと、上へ0.3秒で「入場券を買う・取り置きする・贈り物にする」が開き、いま選んでいる物に印を付けて。選んだら左のボタンの言葉だけを替え、左を押した時に初めて実行して。上下の矢印で選び、Esc と外を押した時に閉じて、右のボタンへフォーカスをもどして。',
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
    /* 会期の数字を、枠いっぱいに。はみ出る所は切る */
    .fe-ticket .dates{ position:absolute; inset:0 0 100px; overflow:hidden; }
    .fe-ticket .dates b{ position:absolute; left:10px; top:2px; font:500 clamp(104px, 37cqw, 190px)/.8 "Inter Tight", "Helvetica Neue", Arial, sans-serif; letter-spacing:-.075em; }
    .fe-ticket .dates b + b{ left:auto; right:14px; top:calc(2px + clamp(84px, 30cqw, 154px)); color:#fff; }
    .fe-ticket .about{ position:absolute; left:16px; right:16px; bottom:66px; }
    .fe-ticket h5{ font-size:21px; font-weight:900; line-height:1.3; letter-spacing:-.02em; }
    .fe-ticket .about p{ font-size:13px; font-weight:700; line-height:1.6; }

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
    .fe-ticket li:is(:hover, :focus){ outline:none; background:#4a2f27; }
    .fe-ticket li:focus-visible{ outline:2px solid #fff; outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .fe-ticket .more::before{ transition:none; } }`,
  js:(root) => {
    const $ = (q) => root.querySelector(q), main = $('.main'), more = $('.more'), menu = $('ul'), items = [...menu.children], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let picked = items[0], show = 0;

    const open = (on, focus) => {
      clearTimeout(show);
      if (menu.hidden === on){
        menu.hidden = !on; more.setAttribute('aria-expanded', String(on));
        if (on && !still) menu.animate([{ clipPath:'inset(100% 0 0 0)' }, { clipPath:'inset(0)' }], { duration:300, easing:'cubic-bezier(.2, .7, .1, 1)' });
      }
      focus?.focus({ preventScroll:true });
    };
    const choose = (li) => {
      picked = li;
      items.forEach((x) => x.setAttribute('aria-checked', String(x === li)));
      // 選んだだけでは実行しない。主なボタンの言葉を替える
      main.firstChild.textContent = li.firstChild.textContent; main.lastChild.textContent = li.dataset.yen;
      if (!still) main.animate([{ opacity:.2 }, { opacity:1 }], { duration:300 });
      open(false, main);
    };
    main.addEventListener('click', () => { open(false); $('[role=status]').textContent = picked.dataset.done; });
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

    // 開いた時に1回だけ、開いて閉じるまでを見せる
    if (!still) show = setTimeout(() => { open(true); show = setTimeout(() => open(false), 1500); }, 600);
    return () => { clearTimeout(show); document.removeEventListener('pointerdown', outside); };
  },
}),

] });
})();
