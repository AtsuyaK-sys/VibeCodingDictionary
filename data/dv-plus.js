/* グラフ・データ可視化辞典 — あとから足した項目（見本とコードを1つの元から作る。WD は data/web-design-core.js） */
(function(){
const H = 280;   // 見本の高さ（12件とも同じ）
const BEFORE = '地図と応用の用語';   // 用語の表の前に入れる

WD.add('more', { before:BEFORE, title:'差・ちらばり・見こみを、見せる', note:'平均の数字1つでは消えてしまう「差」「ちらばり」「まだ分からない幅」を、形で見せるグラフです。見本の町・店・数字は、すべて架空です。', items:[

/* ---------- 1. ダンベルチャート ---------- */
WD.item({
  cls:'fe-dumbbell', h:H, name:'2つの時点の差を、線で結ぶ（ダンベルチャート）', en:'dumbbell chart', tags:['前と後','比較'], hint:'並べ方を選ぶ',
  desc:'前の値と後の値を<b>2つの点で置き、間を線で結ぶ</b>グラフ。線の長さが、そのまま変わった大きさになる。工事の前後、去年と今年、2つの店の比較に。いちばん言いたい1行だけを大きくすると、題と図がつながる。',
  prompt:'内窓を付ける前と後の、部屋ごとの室温をダンベルチャートにして。前は中が空いた小さな丸、後は銅色の丸、間を細い線で結び、名前は点の横に直接書く。いちばん上の1行だけ数字を大きくして主役に。開いた時に、前から後へ線がのびるように。「上がった順」「寒かった順」で並べかえ、題も結論に合わせて変えて。目盛りは0〜20℃。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400&display=swap&text=0123456789">`,
  html:`
    <h5>洗面所が、8度あがった</h5>
    <p>朝6時の室温（℃）<span><i></i>付ける前<i class="now"></i>付けた後</span></p>
    <svg role="img"></svg>
    <div class="order"><button type="button" value="gap">上がった順</button><button type="button" value="was">寒かった順</button></div>`,
  css:`
    .fe-dumbbell{ --air:#e4eae9; --ink:#1a2a2e; --soft:#51646a; --copper:#ad4119; display:grid; grid-template-rows:auto auto minmax(0, 1fr) 45px; padding:14px 16px 0; background:var(--air); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-dumbbell h5{ margin:0; font-size:24px; font-weight:500; line-height:1.3; letter-spacing:-.02em; white-space:nowrap; }
    .fe-dumbbell p{ display:flex; justify-content:space-between; margin:3px 0 0; color:var(--soft); font-size:12px; font-weight:500; line-height:1.6; }
    .fe-dumbbell i{ display:inline-block; width:7px; height:7px; margin:0 5px 1px 10px; border:1px solid var(--ink); border-radius:50%; }
    .fe-dumbbell i.now{ border-color:var(--copper); background:var(--copper); }

    .fe-dumbbell svg{ display:block; width:100%; height:100%; min-height:0; overflow:visible; }
    .fe-dumbbell text{ fill:var(--ink); font-size:12px; font-weight:500; }
    .fe-dumbbell .axis text{ fill:var(--soft); font-family:Jost, "Century Gothic", sans-serif; font-weight:400; }
    .fe-dumbbell .axis path{ stroke:#bccac9; }
    .fe-dumbbell .bar{ stroke:var(--copper); stroke-width:1.25; }
    .fe-dumbbell .was{ fill:var(--air); stroke:var(--ink); stroke-width:1.1; }
    .fe-dumbbell .now{ fill:var(--copper); }
    .fe-dumbbell .num{ font:400 13px Jost, "Century Gothic", sans-serif; }
    .fe-dumbbell :is(.row, .num, .room){ transition:transform .7s cubic-bezier(.65, 0, .35, 1), font-size .7s cubic-bezier(.65, 0, .35, 1), opacity .3s .45s; }

    /* ここが主役：いちばん上の行だけ、数字を大きくする */
    .fe-dumbbell .lead .num{ font-size:60px; font-weight:300; letter-spacing:-.04em; }
    .fe-dumbbell .lead .to{ fill:var(--copper); }
    .fe-dumbbell .lead .room{ opacity:0; transition-delay:0s; }

    .fe-dumbbell .order{ display:flex; gap:6px; margin:0 -8px; border-top:1px solid #cbd6d5; }
    .fe-dumbbell button{ padding:0 8px; border:0; background:none; color:var(--soft); font-size:13px; font-weight:500; cursor:pointer; }
    .fe-dumbbell button[aria-pressed=true]{ color:var(--ink); font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .fe-dumbbell button:focus-visible{ outline:2px solid var(--copper); outline-offset:-4px; }
    @container (min-width:400px){ .fe-dumbbell h5{ font-size:30px; } }
    @media (prefers-reduced-motion:reduce){ .fe-dumbbell :is(.row, .num, .room){ transition:none; } }`,
  js:(root) => {
    const rooms = [['玄関', 3, 6], ['洗面所', 5, 13], ['北の寝室', 7, 14], ['子ども部屋', 8, 14], ['台所', 10, 14], ['居間', 12, 17]];   // 部屋、前、後
    const ways = {
      gap:{ sort:(a, b) => (b[2] - b[1]) - (a[2] - a[1]), title:'洗面所が、8度あがった' },
      was:{ sort:(a, b) => a[1] - b[1], title:'玄関は、まだ6度' },
    };
    const svg = root.querySelector('svg'), title = root.querySelector('h5'), buttons = [...root.querySelectorAll('button')];
    const ease = 'cubic-bezier(.65, 0, .35, 1)', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    svg.setAttribute('aria-label', '内窓を付ける前と後の室温。' + rooms.map(([n, a, b]) => `${n}は${a}度から${b}度`).join('、'));
    let way = 'gap', first = true, high;

    const place = () => {   // 並べる順に、行を上下へ動かす。1番目は大きく
      const list = [...rooms].sort(ways[way].sort), lead = Math.min(76, high * .4), step = (high - lead) / 5;
      svg.querySelectorAll('.row').forEach((g, i) => {
        const n = list.indexOf(rooms[i]);
        g.classList.toggle('lead', n === 0);
        g.style.transform = `translateY(${n ? lead + (n - .5) * step : lead * .56}px)`;
      });
      title.textContent = ways[way].title;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === way)));
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, x = (v) => 5 + v / 20 * (W * .9 - 5);
      high = H - 21;
      svg.innerHTML = '<g class="axis">' + [0, 5, 10, 15, 20].map((v) => `<path d="M${x(v)} ${H - 19}v-5"/><text x="${x(v)}" y="${H - 7}" text-anchor="middle">${v}</text>`).join('') + `<path d="M${x(0)} ${H - 19}H${x(20)}"/></g>`
        // 前の点と後の点を、1本の線で結ぶ。線の長さ＝変わった大きさ
        + rooms.map(([name, a, b]) => `<g class="row"><path class="bar" d="M${x(a)} 0H${x(b)}" pathLength="1" stroke-dasharray="1"/>
          <circle class="was" cx="${x(a)}" r="3.5"/><circle class="now" cx="${x(b)}" r="4"/>
          <text class="num" x="${x(a) - 9}" dy=".35em" text-anchor="end">${a}</text><text class="num to" x="${x(b) + 9}" dy=".35em">${b}</text>
          <text class="room" x="${x(b) + (b < 10 ? 22 : 29)}" dy=".36em">${name}</text></g>`).join('');
      place();
    };
    const open = () => svg.querySelectorAll('.row').forEach((g, i) => {   // 前の点から、後の点へのびる
      const t = { duration:900, delay:350 + i * 60, easing:ease, fill:'backwards' }, now = g.querySelector('.now');
      g.querySelector('.bar').animate([{ strokeDashoffset:1 }, { strokeDashoffset:0 }], t);
      now.animate([{ transform:`translateX(${g.querySelector('.was').cx.baseVal.value - now.cx.baseVal.value}px)` }, { transform:'none' }], t);
      g.querySelectorAll('.to, .room').forEach((n) => n.animate([{ opacity:0 }, {}], { duration:400, delay:t.delay + 700, fill:'backwards' }));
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
  desc:'まん中に年齢を置き、<b>男女の人数を左右へのばした線</b>を、下から若い順に積む。町の若さや、これから増える年代が、形で分かる。会員や患者の年代にも使える。左右の目盛りは、必ず同じにする。',
  prompt:'町の百年誌に載せる人口ピラミッドを作って。2歳きざみで48段、左が男、右が女の細い線、まん中に年齢。深い緑の地に、うすい緑の線。1985・2025・2055年の数字を押すと、線の長さが0.8秒で変わり、1985年の形は輪郭の線で残す。いちばん多い年代の線だけ朱色にして題に書き、さわった年代の人数も出して。左右の目盛りは同じに。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&display=swap&text=0123456789">`,
  html:`
    <div class="year" aria-hidden="true"><b>19</b><b>85</b></div>
    <h5>いちばん多いのは34〜35歳</h5>
    <div class="read" role="slider" tabindex="0" aria-label="人数を読む年代" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="47" aria-valuenow="18"><svg role="img"></svg></div>
    <div class="years"><button type="button" value="1985">1985</button><button type="button" value="2025">2025</button><button type="button" value="2055">2055</button></div>`,
  css:`
    .fe-pyramid{ --moss:#14271f; --leaf:#a9c5b4; --pale:#e3ede5; --red:#f0805a; display:grid; grid-template-rows:46px 20px minmax(0, 1fr) 45px; padding:8px 16px 0; background:var(--moss); color:var(--pale); text-align:center; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-pyramid .year{ display:grid; grid-template-columns:1fr 1fr; gap:26px; font:400 57px/42px "Cormorant Garamond", Garamond, serif; letter-spacing:-.02em; font-variant-numeric:lining-nums; }
    .fe-pyramid .year b{ font-weight:inherit; } .fe-pyramid .year b:first-child{ text-align:right; } .fe-pyramid .year b:last-child{ text-align:left; }
    .fe-pyramid h5{ margin:0; font-size:14px; font-weight:500; line-height:20px; white-space:nowrap; font-variant-numeric:tabular-nums; }
    .fe-pyramid .read{ min-height:0; touch-action:pan-y; cursor:ns-resize; }
    .fe-pyramid svg{ display:block; width:100%; height:100%; }
    .fe-pyramid text{ fill:var(--leaf); font-size:12px; font-weight:500; }
    .fe-pyramid .age{ font:500 13px "Cormorant Garamond", Garamond, serif; }

    /* ここが主役：1本の線が2歳ぶん。まん中から外へ、scaleX でのびちぢみする */
    .fe-pyramid .bar{ stroke:var(--leaf); shape-rendering:crispEdges; transition:transform .8s cubic-bezier(.65, 0, .35, 1); }
    .fe-pyramid .on{ stroke:var(--red); stroke-width:2; }
    .fe-pyramid path.was{ fill:none; stroke:var(--pale); stroke-width:.8; opacity:.75; }
    .fe-pyramid .then{ fill:var(--pale); font:500 14px "Cormorant Garamond", Garamond, serif; }
    .fe-pyramid .scale path{ fill:none; stroke:var(--leaf); shape-rendering:crispEdges; }

    .fe-pyramid .years{ display:grid; grid-template-columns:repeat(3, 1fr); border-top:1px solid #3b5347; }
    .fe-pyramid button{ padding:0; border:0; background:none; color:var(--leaf); font:500 19px "Cormorant Garamond", Garamond, serif; cursor:pointer; }
    .fe-pyramid button[aria-pressed=true]{ color:#fff; box-shadow:0 -1px #fff, inset 0 1px #fff; }
    .fe-pyramid :is(button, .read):focus-visible{ outline:2px solid var(--red); outline-offset:-3px; }
    .fe-pyramid .read:focus-visible{ outline-offset:0; }
    @media (prefers-reduced-motion:reduce){ .fe-pyramid .bar{ transition:none; } }`,
  js:(root) => {
    // 0歳・5歳・10歳…95歳の所の、2歳ぶんの人数。間は、なめらかにつなぐ。[男, 女]
    const data = {
      1985:[[96, 112, 134, 124, 86, 88, 106, 132, 126, 110, 104, 94, 74, 58, 44, 30, 16, 7, 2, 0], [92, 108, 128, 118, 88, 90, 110, 136, 126, 114, 108, 100, 90, 70, 58, 42, 26, 14, 5, 1]],
      2025:[[34, 42, 50, 56, 46, 42, 50, 58, 70, 82, 104, 94, 84, 86, 98, 110, 64, 34, 12, 3], [33, 42, 48, 54, 42, 40, 48, 58, 70, 82, 104, 98, 88, 94, 110, 134, 92, 70, 34, 10]],
      2055:[[19, 23, 25, 25, 20, 23, 28, 32, 36, 40, 37, 36, 40, 47, 52, 59, 68, 52, 24, 7], [19, 21, 24, 25, 20, 20, 28, 32, 36, 37, 37, 37, 44, 51, 60, 71, 88, 90, 62, 26]],
    };
    const N = 48, MAX = 150, MID = 13, BOTTOM = 17;   // 段の数、目盛りの終わり（人）、まん中の列の半分の幅、下の空き
    const people = (y, w, i) => { const a = data[y][w], k = i * 2 / 5, n = Math.floor(k); return Math.round((a[n] + ((a[n + 1] ?? 0) - a[n]) * (k - n)) * (1 + .05 * Math.sin(i * 2.3 + w))); };
    const $ = (q) => root.querySelector(q), svg = $('svg'), read = $('.read'), buttons = [...root.querySelectorAll('button')], clamp = (i) => Math.max(0, Math.min(N - 1, i));
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let year = still ? 2025 : 1985, most = 18, step = 3, floor = 0, wait;

    const say = (i) => {   // i を渡すと、その年代の人数。渡さないと、題
      const k = i ?? most, now = `${k * 2}〜${k * 2 + 1}歳　男 ${people(year, 0, k)}人・女 ${people(year, 1, k)}人`;
      svg.querySelectorAll('.bar').forEach((b) => b.classList.toggle('on', +b.dataset.i === k));
      $('h5').textContent = i == null ? `いちばん多いのは${k * 2}〜${k * 2 + 1}歳${year > 2027 ? '（見こみ）' : ''}` : now;
      read.setAttribute('aria-valuenow', k); read.setAttribute('aria-valuetext', now);
    };
    const show = (y) => {
      year = y;
      const all = Array.from({ length:N }, (_, i) => people(y, 0, i) + people(y, 1, i)); most = all.indexOf(Math.max(...all));
      svg.querySelectorAll('.bar').forEach((b) => { b.style.transform = `scaleX(${people(y, +b.dataset.w, +b.dataset.i) / MAX})`; });
      svg.querySelectorAll('.was').forEach((p) => { p.style.display = y === 1985 ? 'none' : ''; });
      root.querySelectorAll('.year b').forEach((b, i) => { b.textContent = String(y).slice(i * 2, i * 2 + 2); });
      svg.setAttribute('aria-label', `潮見町の${y}年の人口ピラミッド。いちばん多いのは${most * 2}〜${most * 2 + 1}歳`);
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(+b.value === y)));
      say();
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, half = W / 2 - MID;
      step = Math.floor((H - BOTTOM) / N * 2) / 2; floor = H - BOTTOM;
      const y = (i) => floor - (i + .5) * step, x = (w, v) => W / 2 + (w ? 1 : -1) * (MID + v / MAX * half);
      svg.innerHTML = [0, 1].map((w) => `<g transform="translate(${x(w, 0)} 0) scale(${w ? 1 : -1} 1)">
          ${Array.from({ length:N }, (_, i) => `<path class="bar" data-w="${w}" data-i="${i}" d="M0 ${y(i)}H${half}" style="transform:scaleX(${people(year, w, i) / MAX})"/>`).join('')}
          <path class="was" d="M${Array.from({ length:N }, (_, i) => `${(people(1985, w, i) / MAX * half).toFixed(1)} ${y(i)}`).join('L')}"/></g>
          <g class="scale"><path d="M${x(w, 0)} ${floor + 1.5}H${x(w, 100)}v5"/><text x="${x(w, 100)}" y="${H - 4}" text-anchor="${w ? 'start' : 'end'}" dx="${w ? 5 : -5}">100人</text></g>
          <text x="${w ? W : 0}" y="11" text-anchor="${w ? 'end' : 'start'}">${w ? '女' : '男'}</text>`).join('')
        + [0, 20, 40, 60, 80].map((n) => `<text class="age" x="${W / 2}" y="${y(n / 2) + 4}" text-anchor="middle">${n}</text>`).join('') + `<text class="then was" x="${x(1, 107)}" y="${y(12) + 4}">1985</text>`;
      show(year);
    };
    const open = async () => {   // 開いた時は、1985年の形を見せてから、2025年へ変わる
      svg.querySelectorAll('.bar').forEach((b) => b.animate([{ transform:'scaleX(0)' }, {}], { duration:800, delay:b.dataset.i * 6, easing:'cubic-bezier(.2, .7, .1, 1)', fill:'backwards' }));
      wait = root.animate([], 1900);
      if (await wait.finished.catch(() => 0)) show(2025);
    };
    const ro = new ResizeObserver(() => { draw(); if (!wait && !still) open(); });
    ro.observe(svg);
    const pick = (e) => say(clamp(Math.floor((floor - (e.clientY - svg.getBoundingClientRect().top)) / step)));
    ['pointermove', 'pointerdown'].forEach((t) => read.addEventListener(t, pick));
    read.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') say(); });
    read.addEventListener('keydown', (e) => {
      const d = { ArrowUp:1, ArrowRight:1, ArrowDown:-1, ArrowLeft:-1, PageUp:5, PageDown:-5 }[e.key]; if (!d) return;
      e.preventDefault(); say(clamp(+read.getAttribute('aria-valuenow') + d));
    });
    read.addEventListener('blur', () => say());
    buttons.forEach((b) => b.addEventListener('click', () => { wait?.cancel(); show(+b.value); }));
    return () => { ro.disconnect(); wait?.cancel(); };
  },
}),

] });
})();
