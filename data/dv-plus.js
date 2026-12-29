/* グラフ・データ可視化辞典 — あとから足した項目（見本とコードを1つの元から作る。WD は data/web-design-core.js） */
(function(){
const H = 280;   // 見本の高さ（12件とも同じ）
const BEFORE = '地図と応用の用語';   // 用語の表の前に入れる

WD.add('more', { before:BEFORE, title:'差・ちらばり・見こみを、見せる', note:'平均の数字1つでは消えてしまう「差」「ちらばり」「まだ分からない幅」を、形で見せるグラフです。見本の町・店・数字は、すべて架空です。', items:[

/* ---------- 1. ダンベルチャート ---------- */
WD.item({
  cls:'fe-dumbbell', h:H, name:'2つの時点の差を、線で結ぶ（ダンベルチャート）', en:'dumbbell chart', tags:['前と後','比較'], hint:'並べ方を選ぶ',
  desc:'前の値と後の値を<b>2つの点で置き、間を線で結ぶ</b>グラフ。線の長さが、そのまま変わった大きさになる。工事の前後、去年と今年、2つの店の比較に。大きい順に並べると、言いたいことがすぐ伝わる。',
  prompt:'内窓を付ける前と後の、部屋ごとの室温をダンベルチャートにして。前は中が白い丸、後はオレンジの丸、間を太めの線で結び、右はしに「+8」のように差を書いて。目盛りは0〜20℃。開いた時に、前の点から後の点へ線がのびるように。「上がった順」「寒かった順」のボタンで並べかえ、題も結論に合わせて変えて。',
  html:`
    <h5>いちばん上がったのは洗面所、8度</h5>
    <p><i></i>付ける前<i class="now"></i>付けた後<span>朝6時の室温（℃）</span></p>
    <svg role="img"></svg>
    <div class="order"><button type="button" value="gap">上がった順</button><button type="button" value="was">寒かった順</button></div>`,
  css:`
    .fe-dumbbell{ --ice:#dbe8ee; --ink:#14323f; --cold:#4d7384; --warm:#cf4a14; display:grid; grid-template-rows:auto auto minmax(0, 1fr) 48px; padding:9px 14px 12px; background:var(--ice); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-dumbbell h5{ margin:0; font-size:16px; font-weight:900; line-height:1.5; }
    .fe-dumbbell p{ display:flex; align-items:center; margin:0; font-size:12px; font-weight:700; line-height:1.6; }
    .fe-dumbbell p span{ margin-left:auto; }
    .fe-dumbbell i{ width:11px; height:11px; margin-right:5px; border:3px solid var(--cold); border-radius:50%; }
    .fe-dumbbell i.now{ margin-left:12px; border-color:var(--warm); background:var(--warm); }

    .fe-dumbbell svg{ display:block; width:100%; height:100%; min-height:0; }
    .fe-dumbbell text{ fill:var(--ink); font-size:13px; font-weight:700; font-variant-numeric:tabular-nums; }
    .fe-dumbbell .tick{ font-size:12px; font-weight:500; }
    .fe-dumbbell .rule{ stroke:#b4cbd7; }
    .fe-dumbbell .num{ font-size:12px; }
    .fe-dumbbell .gap{ font-size:15px; font-weight:900; }
    .fe-dumbbell .bar{ stroke:var(--warm); stroke-width:5; opacity:.45; }
    .fe-dumbbell .was{ fill:var(--ice); stroke:var(--cold); stroke-width:3; }
    .fe-dumbbell .now{ fill:var(--warm); }
    .fe-dumbbell .row{ transition:transform .6s cubic-bezier(.3, .8, .3, 1); }

    .fe-dumbbell .order{ display:grid; grid-template-columns:1fr 1fr; margin-top:0; border:2px solid var(--ink); }
    .fe-dumbbell button{ padding:0; border:0; background:none; font-size:14px; font-weight:700; cursor:pointer; }
    .fe-dumbbell button[aria-pressed=true]{ background:var(--ink); color:#fff; }
    .fe-dumbbell button:focus-visible{ outline:3px solid var(--warm); outline-offset:3px; }
    @container (min-width:400px){ .fe-dumbbell h5{ font-size:20px; } }
    @media (prefers-reduced-motion:reduce){ .fe-dumbbell .row{ transition:none; } }`,
  js:(root) => {
    const rooms = [['玄関', 3, 6], ['洗面所', 5, 13], ['北の寝室', 7, 14], ['子ども部屋', 8, 14], ['台所', 10, 14], ['居間', 12, 17]];   // 部屋、前、後
    const ways = {
      gap:{ sort:(a, b) => (b[2] - b[1]) - (a[2] - a[1]), title:'いちばん上がったのは洗面所、8度' },
      was:{ sort:(a, b) => a[1] - b[1], title:'いちばん寒かった玄関は、まだ6度' },
    };
    const svg = root.querySelector('svg'), title = root.querySelector('h5'), buttons = [...root.querySelectorAll('button')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    svg.setAttribute('aria-label', '内窓を付ける前と後の室温。' + rooms.map(([n, a, b]) => `${n}は${a}度から${b}度`).join('、'));
    let way = 'gap', step = 0, first = true;

    const place = () => {   // 並べる順に、行を上下へ動かす
      const list = [...rooms].sort(ways[way].sort);
      rooms.forEach((r, i) => { svg.querySelectorAll('.row')[i].style.transform = `translateY(${20 + (list.indexOf(r) + .5) * step}px)`; });
      title.textContent = ways[way].title;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === way)));
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, x = (v) => 82 + v / 20 * (W - 82 - 50);
      step = (H - 26) / rooms.length;
      svg.innerHTML = [0, 5, 10, 15, 20].map((v) => `<path class="rule" d="M${x(v)} 18V${H - 6}"/><text class="tick" x="${x(v)}" y="13" text-anchor="middle">${v}</text>`).join('')
        // ここが主役：前の点と後の点を、1本の線で結ぶ。線の長さ＝変わった大きさ
        + rooms.map(([name, a, b]) => `<g class="row"><text y="5">${name}</text>
          <path class="bar" d="M${x(a)} 0H${x(b)}" pathLength="1" stroke-dasharray="1"/>
          <circle class="was" cx="${x(a)}" r="5.5"/><circle class="now" cx="${x(b)}" r="7"/>
          <text class="num" x="${x(a) - 10}" y="4.5" text-anchor="end">${a}</text><text class="num to" x="${x(b) + 11}" y="4.5">${b}</text>
          <text class="gap" x="${W}" y="5" text-anchor="end">+${b - a}</text></g>`).join('');
      place();
    };
    const open = () => svg.querySelectorAll('.row').forEach((g, i) => {   // 前の点から、後の点へのびる
      const t = { duration:800, delay:300 + i * 70, easing:'cubic-bezier(.3, .8, .3, 1)', fill:'backwards' }, now = g.querySelector('.now');
      g.querySelector('.bar').animate([{ strokeDashoffset:1 }, { strokeDashoffset:0 }], t);
      now.animate([{ transform:`translateX(${g.querySelector('.was').cx.baseVal.value - now.cx.baseVal.value}px)` }, { transform:'none' }], t);
      g.querySelectorAll('.gap, .to').forEach((n) => n.animate([{ opacity:0 }, { opacity:1 }], { ...t, duration:300, delay:t.delay + 600 }));
    });
    const ro = new ResizeObserver(() => { draw(); if (first && !still) open(); first = false; });
    ro.observe(svg);
    buttons.forEach((b) => b.addEventListener('click', () => { way = b.value; place(); }));
    return () => ro.disconnect();
  },
}),

/* ---------- 2. 人口ピラミッド ---------- */
WD.item({
  cls:'fe-pyramid', h:H, name:'左右に開く、人口ピラミッド', en:'population pyramid', tags:['年代','分布'], hint:'年を選ぶ',
  desc:'まん中に年齢を置き、<b>男女の人数を左右へのばした棒</b>を、下から若い順に積む。町の若さや、これから増える年代が、形で分かる。会員や患者の年代にも使える。左右の目盛りは必ず同じにする。',
  prompt:'町の広報に、人口ピラミッドを入れて。5歳きざみで18段、左が男、右が女、まん中に年齢、左右の目盛りは同じ0〜350人。1985年・2025年・2055年のボタンで棒の長さが0.7秒で変わり、1985年の形は細い線で残して比べられるように。題は「いちばん多いのは何歳か」を書き、棒にさわるとその年代の人数を出して。',
  html:`
    <h5>いちばん多いのは、35〜39歳</h5>
    <p>潮見町 7,890人</p>
    <div class="read" role="slider" tabindex="0" aria-label="人数を読む年代" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="17" aria-valuenow="7"><svg role="img"></svg></div>
    <div class="years"><button type="button" value="1985">1985年</button><button type="button" value="2025">2025年</button><button type="button" value="2055">2055年</button></div>`,
  css:`
    .fe-pyramid{ --deep:#0b4f4b; --men:#0f766e; --women:#d9741a; --ink:#1d2423; display:grid; grid-template-rows:auto auto minmax(0, 1fr) 46px; background:#fff; color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-pyramid h5{ margin:0; padding:7px 14px; background:var(--deep); color:#fff; font-size:15.5px; font-weight:900; line-height:1.5; }
    .fe-pyramid p{ margin:0; padding:5px 14px 0; font-size:12.5px; font-weight:700; line-height:1.5; white-space:nowrap; font-variant-numeric:tabular-nums; }
    .fe-pyramid .read{ min-height:0; margin:0 14px 4px; touch-action:pan-y; }
    .fe-pyramid svg{ display:block; width:100%; height:100%; }
    .fe-pyramid text{ fill:var(--ink); font-size:12px; font-weight:500; font-variant-numeric:tabular-nums; }
    .fe-pyramid .side{ font-size:13px; font-weight:900; }

    /* ここが主役：棒は、まん中から外へ scaleX でのびちぢみする（男は左へ、女は右へ） */
    .fe-pyramid .bar{ transition:transform .7s cubic-bezier(.3, .8, .3, 1); }
    .fe-pyramid .men{ fill:var(--men); } .fe-pyramid .women{ fill:var(--women); }
    .fe-pyramid .on{ filter:brightness(.62); }
    .fe-pyramid .was{ fill:none; stroke:var(--ink); stroke-width:1.2; }
    .fe-pyramid .rule{ stroke:#d5dcda; }

    .fe-pyramid .years{ display:grid; grid-template-columns:repeat(3, 1fr); border-top:2px solid var(--deep); }
    .fe-pyramid button{ padding:0; border:0; background:none; font-size:15px; font-weight:700; cursor:pointer; }
    .fe-pyramid button + button{ border-left:1px solid #b9c7c5; }
    .fe-pyramid button[aria-pressed=true]{ background:var(--deep); color:#fff; }
    .fe-pyramid button:focus-visible{ outline:3px solid var(--women); outline-offset:-4px; }
    .fe-pyramid .read:focus-visible{ outline:3px solid var(--women); outline-offset:2px; }
    @container (min-width:400px){ .fe-pyramid h5{ font-size:19px; } }
    @media (prefers-reduced-motion:reduce){ .fe-pyramid .bar{ transition:none; } }`,
  js:(root) => {
    // 0〜4歳、5〜9歳、… 85歳以上の人数。[男, 女]
    const data = {
      1985:[[250, 290, 340, 300, 210, 230, 270, 330, 310, 270, 260, 230, 180, 140, 110, 70, 40, 20], [240, 280, 320, 290, 220, 230, 280, 340, 310, 280, 270, 250, 220, 170, 140, 100, 60, 40]],
      2025:[[90, 110, 130, 140, 110, 110, 130, 150, 180, 210, 260, 230, 210, 220, 250, 270, 150, 110], [90, 110, 120, 130, 100, 100, 120, 150, 180, 210, 260, 240, 220, 240, 280, 330, 220, 250]],
      2055:[[50, 60, 60, 60, 50, 60, 70, 80, 90, 100, 90, 90, 100, 120, 130, 150, 170, 150], [50, 50, 60, 60, 50, 50, 70, 80, 90, 90, 90, 90, 110, 130, 150, 180, 220, 310]],
    };
    const MAX = 350, TOP = 18, MID = 17;   // 目盛りの終わり、上の空き、まん中の列の半分の幅
    const $ = (q) => root.querySelector(q), svg = $('svg'), read = $('.read'), buttons = [...root.querySelectorAll('button')];
    const age = (i) => i === 17 ? '85歳以上' : `${i * 5}〜${i * 5 + 4}歳`, sum = (a) => a.reduce((x, y) => x + y, 0);
    let year = 1985, at = 7, rowH = 1, first = true, wait;

    const say = (i) => {   // i を渡すと、その年代の人数。渡さないと、全体の説明
      const [m, w] = data[year];
      svg.querySelectorAll('.bar').forEach((b) => b.classList.toggle('on', +b.dataset.i === (i ?? at)));
      $('p').textContent = i == null ? `${year > 2027 ? '見こみ' : '潮見町'} ${sum([...m, ...w]).toLocaleString()}人${year === 1985 ? '' : '　細い線は1985年'}` : `${age(i)}　男 ${m[i]}人・女 ${w[i]}人`;
      read.setAttribute('aria-valuenow', i ?? at); read.setAttribute('aria-valuetext', `${age(i ?? at)} 男${m[i ?? at]}人 女${w[i ?? at]}人`);
    };
    const show = (y) => {
      year = y;
      const all = data[y][0].map((v, i) => v + data[y][1][i]); at = all.indexOf(Math.max(...all));   // いちばん多い年代
      svg.querySelectorAll('.bar').forEach((b) => { b.style.transform = `scaleX(${data[y][+b.dataset.w][+b.dataset.i] / MAX})`; });
      svg.querySelectorAll('.was').forEach((p) => { p.style.display = y === 1985 ? 'none' : ''; });
      $('h5').textContent = `いちばん多いのは、${age(at)}`;
      svg.setAttribute('aria-label', `${y}年の人口ピラミッド。いちばん多いのは${age(at)}、${all[at]}人`);
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(+b.value === y)));
      say();
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, half = W / 2 - MID; rowH = (H - TOP - 15) / 18;
      const y = (i) => TOP + (17 - i) * rowH, side = (w) => `translate(${W / 2 + (w ? MID : -MID)} 0) scale(${w ? 1 : -1} 1)`;
      const shape = (a) => 'M0 ' + (TOP + 18 * rowH) + a.map((v, i) => `V${y(i) + rowH}H${v / MAX * half}V${y(i)}`).join('') + 'H0';
      svg.innerHTML = [0, 1].map((w) => `<g transform="${side(w)}">${[0, 200].map((v) => `<path class="rule" d="M${v / MAX * half} ${TOP}V${H - 14}"/>`).join('')}
          ${data[1985][w].map((_, i) => `<rect class="bar ${w ? 'women' : 'men'}" data-w="${w}" data-i="${i}" y="${y(i) + .5}" width="${half}" height="${rowH - 1}"/>`).join('')}
          <path class="was" d="${shape(data[1985][w])}"/></g>
          <text class="side" x="${W / 2 + (w ? 1 : -1) * (MID + 4)}" y="13" text-anchor="${w ? 'start' : 'end'}">${w ? '女' : '男'}</text>
          ${[0, 200].map((v) => `<text x="${W / 2 + (w ? 1 : -1) * (MID + v / MAX * half)}" y="${H - 2}" text-anchor="middle">${v}${v ? '人' : ''}</text>`).join('')}`).join('')
        + [0, 2, 4, 6, 8].map((n) => `<text x="${W / 2}" y="${y(n * 2) + rowH / 2 + 4}" text-anchor="middle">${n * 10}</text>`).join('') + `<text x="${W / 2}" y="13" text-anchor="middle">歳</text>`;
      show(year);
    };
    const pick = (e) => say(Math.max(0, Math.min(17, 17 - Math.floor((e.clientY - svg.getBoundingClientRect().top - TOP) / rowH))));
    // 開いた時は、1985年を見せてから、2025年へ変わる
    const open = async () => {
      svg.querySelectorAll('.bar').forEach((b) => b.animate([{ transform:'scaleX(0)' }, {}], { duration:600, easing:'cubic-bezier(.3, .8, .3, 1)' }));
      wait = root.animate([], 1500);
      if (await wait.finished.catch(() => 0)) show(2025);
    };
    const ro = new ResizeObserver(() => {
      if (first && matchMedia('(prefers-reduced-motion: reduce)').matches) year = 2025;
      else if (first) requestAnimationFrame(open);
      first = false; draw();
    });
    ro.observe(svg);
    ['pointermove', 'pointerdown'].forEach((t) => read.addEventListener(t, pick));
    read.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') say(); });
    read.addEventListener('keydown', (e) => {
      const d = { ArrowUp:1, ArrowRight:1, ArrowDown:-1, ArrowLeft:-1 }[e.key]; if (!d) return;
      e.preventDefault(); say(Math.max(0, Math.min(17, +read.getAttribute('aria-valuenow') + d)));
    });
    read.addEventListener('blur', () => say());
    buttons.forEach((b) => b.addEventListener('click', () => { wait?.cancel(); show(+b.value); }));
    return () => { ro.disconnect(); wait?.cancel(); };
  },
}),

] });
})();
