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

})();
