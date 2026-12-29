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

/* ---------- 3. リッジライン ---------- */
WD.item({
  cls:'fe-ridge', h:H, name:'山を重ねて、分かれ方をくらべる（リッジライン）', en:'ridgeline plot (joyplot)', tags:['分布','曜日'], hint:'線にさわる',
  desc:'「どの時間に多いか」のような<b>分かれ方の山を、少しずつずらして重ねる</b>グラフ。何十日ぶん並べても、山の数や位置の違いが模様になって見える。曜日・月・店の比べっこに。細かい値を読む目的には向かないので、さわった線にだけ数字を出す。',
  prompt:'市民プールの30日分の混み方を、リッジラインで見せて。1日を1本の細い線にして、横は9時〜21時、縦に日付の順に重ねる。線の下は地の色で塗り、後ろの山をかくす。平日は深い青緑、土日は朱色。題の「平日」「土日」の字も同じ色にして、凡例の代わりに。線にさわると、その日付と、いちばん混む時刻と人数を出して。高さの目盛りは全部同じに。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@500&display=swap&text=%E3%80%81%E3%80%82%E3%81%8E%E3%81%99%E3%81%A8%E3%81%AF%E5%9C%9F%E5%A4%95%E5%B9%B3%E6%96%B9%E6%97%A5%E6%98%BC%E6%9C%9D">`,
  html:`
    <h5>平日は、朝と夕方。<span>土日は、昼すぎ。</span></h5>
    <p></p>
    <div class="read" role="slider" tabindex="0" aria-label="読む日" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="29" aria-valuenow="0"><svg role="img"></svg></div>
    <div class="days"><button type="button" value="all">30日全部</button><button type="button" value="week">平日</button><button type="button" value="rest">土日</button></div>`,
  css:`
    .fe-ridge{ --water:#d0dfdd; --ink:#113a41; --sun:#a83415; display:grid; grid-template:auto minmax(0, 1fr) 45px / 1fr auto; padding:12px 16px 0; background:var(--water); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-ridge h5{ margin:0; font:500 clamp(19px, 6.9cqw, 25px)/1.35 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; white-space:nowrap; }
    .fe-ridge h5 span{ display:block; color:var(--sun); }
    .fe-ridge p{ margin:4px 0 0; font-size:12px; font-weight:500; line-height:1.6; text-align:right; white-space:pre; font-variant-numeric:tabular-nums; }
    .fe-ridge :is(.read, .days){ grid-column:1 / -1; }
    .fe-ridge .read{ min-height:0; cursor:ns-resize; touch-action:pan-y; }
    .fe-ridge svg{ display:block; width:100%; height:100%; }
    .fe-ridge text{ fill:var(--ink); font-size:12px; font-weight:500; font-variant-numeric:tabular-nums; }

    /* ここが主役：線の下を地の色で塗ると、手前の山が後ろの山をかくして、重なりが読める */
    .fe-ridge .day{ fill:var(--water); stroke:var(--ink); stroke-width:1; stroke-linejoin:round; transition:stroke .3s; }
    .fe-ridge .rest{ stroke:var(--sun); }
    .fe-ridge .only-week .rest, .fe-ridge .only-rest .day:not(.rest){ stroke:#b3c8c6; }
    .fe-ridge .pick path{ fill:none; stroke:var(--ink); stroke-width:2.25; }
    .fe-ridge .pick circle{ fill:var(--ink); }
    .fe-ridge .pick.sun path{ stroke:var(--sun); } .fe-ridge .pick.sun circle{ fill:var(--sun); }

    .fe-ridge .days{ display:flex; gap:6px; margin:0 -8px; }
    .fe-ridge button{ min-width:44px; padding:0 8px; border:0; background:none; font-size:13px; font-weight:500; cursor:pointer; }
    .fe-ridge button[value=rest]{ color:var(--sun); }
    .fe-ridge button[aria-pressed=true]{ font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .fe-ridge :is(button, .read):focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    .fe-ridge .read:focus-visible{ outline-offset:0; }
    @media (prefers-reduced-motion:reduce){ .fe-ridge .day{ transition:none; } }`,
  js:(root) => {
    // 曜日ごとの、混む時間の山 [何時, 広がり（時間）, 人数]。本物では、30分ごとの人数をそのまま使ってよい
    const week = { 火:[[10, .9, 52], [18, 1.1, 64]], 水:[[10.2, 1, 44], [17.5, 1.2, 70]], 木:[[9.9, .8, 58], [18.2, 1.1, 60]], 金:[[10, 1, 42], [19, 1.4, 78]], 土:[[10.5, 1, 26], [14, 2.1, 92]], 日:[[13.5, 2.2, 98]] };
    const OPEN = 9, CLOSE = 21, days = [];
    let seed = 9; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 - .5;   // 日ごとの、小さなばらつき
    for (let d = 1; days.length < 30; d++){
      const date = new Date(2027, 5, d), name = '日月火水木金土'[date.getDay()]; if (name === '月') continue;   // 月曜は休み
      days.push({ label:`${date.getMonth() + 1}月${date.getDate()}日（${name}）`, short:name === '火' ? `${date.getMonth() + 1}/${date.getDate()}` : '', rest:'土日'.includes(name),
        hills:week[name].map(([c, s, n]) => [c + rnd() * .8, s * (1 + rnd() * .3), n * (1 + rnd() * .5)]) });
    }
    const people = (d, t) => d.hills.reduce((n, [c, s, h]) => n + h * Math.exp(-(((t - c) / s) ** 2) / 2), 0);
    days.forEach((d) => { d.top = OPEN; for (let t = OPEN; t <= CLOSE; t += .1) if (people(d, t) > people(d, d.top)) d.top = t; });

    const $ = (q) => root.querySelector(q), svg = $('svg'), read = $('.read'), note = $('p'), buttons = [...root.querySelectorAll('button')], clamp = (i) => Math.max(0, Math.min(29, i));
    let line, base, step = 1, first = true;
    svg.setAttribute('aria-label', '市民プールの30日分の混み方。平日は朝と夕方に山が2つ、土日は昼すぎに山が1つ');

    const say = (i) => {   // i を渡すと、その日の線を太くして、いちばん混む時刻を出す
      const d = days[i], pick = svg.querySelector('.pick'), text = d && `${d.label}\n${Math.round(d.top)}時に${Math.round(people(d, d.top))}人`;
      note.textContent = text || '線1本が、1日\n人数を高さに';
      if (!d) return pick.replaceChildren();
      pick.setAttribute('class', `pick ${d.rest ? 'sun' : ''}`);
      pick.innerHTML = `<path d="${line(d, i)}"/><circle cx="${line.x(d.top)}" cy="${base(i) + line.y(people(d, d.top))}" r="4"/>`;
      read.setAttribute('aria-valuenow', i); read.setAttribute('aria-valuetext', text);
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, up = H * .175;            // up：100人の高さ
      step = (H - 17 - up) / 29; base = (i) => up + i * step;
      line = (d, i) => { let p = ''; for (let t = OPEN; t <= CLOSE + .01; t += .2) p += `${p ? 'L' : 'M'}${line.x(t).toFixed(1)} ${(base(i) + line.y(people(d, t))).toFixed(1)}`; return p; };
      line.x = (t) => 34 + (t - OPEN) / (CLOSE - OPEN) * (W - 36); line.y = (n) => -n / 100 * up;
      svg.innerHTML = days.map((d, i) => `<path class="day${d.rest ? ' rest' : ''}" d="${line(d, i)}"/>${d.short ? `<text y="${base(i) + 4}">${d.short}</text>` : ''}`).join('')
        + [9, 12, 15, 18, 21].map((t) => `<text x="${line.x(t)}" y="${H - 1}" text-anchor="${t === 21 ? 'end' : 'middle'}">${t}${t === 21 ? '時' : ''}</text>`).join('') + '<g class="pick"></g>';
      say();
    };
    const only = (v) => { svg.setAttribute('class', `only-${v}`); buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === v))); };
    const pick = (e) => say(clamp(Math.round((e.clientY - svg.getBoundingClientRect().top + 5 - base(0)) / step)));
    ['pointermove', 'pointerdown'].forEach((t) => read.addEventListener(t, pick));
    read.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') say(); });
    read.addEventListener('blur', () => say());
    read.addEventListener('keydown', (e) => {
      const d = { ArrowUp:-1, ArrowLeft:-1, ArrowDown:1, ArrowRight:1, PageUp:-6, PageDown:6 }[e.key]; if (!d) return;
      e.preventDefault(); say(clamp(+read.getAttribute('aria-valuenow') + d));
    });
    buttons.forEach((b) => b.addEventListener('click', () => only(b.value)));
    note.textContent = '線1本が、1日\n人数を高さに'; only('all');
    const ro = new ResizeObserver(() => {
      draw();
      if (first && !matchMedia('(prefers-reduced-motion: reduce)').matches)   // 開いた時に、上の日から順に、平らな線がもり上がる
        svg.querySelectorAll('.day').forEach((p, i) => { p.style.transformOrigin = `0 ${base(i)}px`; p.animate([{ transform:'scaleY(0)' }, { transform:'none' }], { duration:900, delay:i * 30, easing:'cubic-bezier(.2, .7, .1, 1)', fill:'backwards' }); });
      first = false;
    });
    ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- 4. ビースウォーム ---------- */
WD.item({
  cls:'fe-swarm', h:H, name:'1人を1つの点で並べる（ビースウォーム）', en:'beeswarm plot', tags:['分布','自分の位置'], hint:'つまみを動かす',
  desc:'平均や棒にまとめず、<b>1人を1つの点にして、重ならないように寄せて並べる</b>グラフ。人数の多い所がふくらみ、はずれた人も消えない。大会の記録、テストの点、給料の分かれ方に。点が多すぎると形が見えなくなるので、数百人までに。',
  prompt:'10km走の320人の記録を、1人1点のビースウォームにして。紺の地に小さな点、横は35〜85分、重ならないように上下へ寄せる。下のつまみで自分の記録を選ぶと、同じ位置に細い縦線が動き、先にゴールした人だけ明るく、後の人は暗くして、順位を大きな数字で出して。開いた時は、速い人から順に点が並んでいくように。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Saira+Extra+Condensed:wght@200;400&display=swap&text=0123456789">`,
  html:`
    <h5><b>1</b><i>位</i><span></span></h5>
    <svg role="img"></svg>
    <input type="range" min="35" max="85" value="54" aria-label="あなたの記録（分）">`,
  css:`
    .fe-swarm{ --night:#141d30; --sand:#ece4d2; --dim:#5c6986; --me:#f0ae45; display:grid; grid-template-rows:86px minmax(0, 1fr) 44px; padding:14px 16px 0; background:var(--night); color:var(--sand); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-swarm h5{ display:flex; align-items:flex-end; margin:0; font-size:12px; font-weight:500; line-height:1.6; white-space:pre-line; }
    .fe-swarm h5 b{ font:200 112px/82px "Saira Extra Condensed", "Arial Narrow", sans-serif; letter-spacing:-.02em; font-variant-numeric:tabular-nums; }
    .fe-swarm h5 i{ margin:0 14px 0 5px; font-size:22px; font-style:normal; line-height:26px; }
    .fe-swarm svg{ display:block; width:100%; height:100%; min-height:0; overflow:visible; cursor:ew-resize; touch-action:pan-y; }
    .fe-swarm text{ fill:#a9b3c9; font:400 14px "Saira Extra Condensed", "Arial Narrow", sans-serif; }
    .fe-swarm .dot{ fill:var(--dim); transition:fill .2s; }
    .fe-swarm .dot.fast{ fill:var(--sand); }
    .fe-swarm .me{ stroke:var(--me); stroke-width:1.25; }

    /* つまみの通り道を、上の図の目盛りと同じ幅にする。線の真下に、つまみが来る */
    .fe-swarm input{ width:100%; height:44px; margin:0; background:none; cursor:pointer; -webkit-appearance:none; appearance:none; }
    .fe-swarm input::-webkit-slider-runnable-track{ height:1px; background:#46526e; }
    .fe-swarm input::-moz-range-track{ height:1px; background:#46526e; }
    .fe-swarm input::-webkit-slider-thumb{ -webkit-appearance:none; width:16px; height:16px; margin-top:-8px; border:0; border-radius:50%; background:var(--me); }
    .fe-swarm input::-moz-range-thumb{ width:16px; height:16px; border:0; border-radius:50%; background:var(--me); }
    .fe-swarm input:focus-visible{ outline:2px solid var(--me); outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fe-swarm .dot{ transition:none; } }`,
  js:(root) => {
    // 319人の記録（分）。見本なので、決まった種から作った数。本物では、1人ずつの記録を入れる
    let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const times = Array.from({ length:319 }, () => { const z = Math.sqrt(-2 * Math.log(rnd())) * Math.cos(6.283 * rnd()); return Math.min(84, Math.max(36, 56 + z * 7.6 + z * z * 1.1)); }).sort((a, b) => a - b);
    const $ = (q) => root.querySelector(q), svg = $('svg'), range = $('input'), MIN = 35, MAX = 85, THUMB = 16;
    let x, first = true;

    const show = () => {
      const mine = +range.value, faster = times.filter((t) => t < mine).length;
      $('h5 b').textContent = faster + 1; $('h5 span').textContent = `${mine}分でゴール\n320人の10km走`;
      range.setAttribute('aria-valuetext', `${mine}分、320人中${faster + 1}位`);
      if (!x) return;   // まだ図を描いていない時は、数字だけ
      svg.querySelectorAll('.dot').forEach((c, i) => c.classList.toggle('fast', i < faster));
      $('.me').setAttribute('transform', `translate(${x(mine)} 0)`);
      svg.setAttribute('aria-label', `320人の10km走の記録。50分台に多く集まる。${mine}分なら${faster + 1}位`);
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, gap = Math.min(W / 48, H / 29, 6.5), mid = (H - 16) / 2, put = [];   // gap：点と点の間（中心から中心）
      x = (t) => THUMB / 2 + (t - MIN) / (MAX - MIN) * (W - THUMB);
      // ここが主役：速い人から順に、まん中に近くて、先に置いた点と重ならない高さをさがす
      times.forEach((t) => {
        const cx = x(t), near = put.filter((p) => cx - p[0] < gap);
        for (let k = 0; ; k++){ const cy = mid + (k % 2 ? -.5 : .5) * Math.ceil(k / 2); if (near.every((p) => Math.hypot(cx - p[0], cy - p[1]) >= gap)){ put.push([cx, cy]); break; } }
      });
      svg.innerHTML = `<path class="me" d="M0 3V${H + 16}"/>` + put.map(([cx, cy]) => `<circle class="dot" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(gap * .36).toFixed(2)}"/>`).join('')
        + [40, 50, 60, 70, 80].map((t) => `<text x="${x(t)}" y="${H - 1}" text-anchor="middle">${t}${t === 80 ? '分' : ''}</text>`).join('');
      show();
    };
    show();
    range.addEventListener('input', show);
    const drag = (e) => { if (e.type === 'pointermove' && !e.buttons) return; range.value = MIN + (e.clientX - svg.getBoundingClientRect().left - THUMB / 2) / (svg.clientWidth - THUMB) * (MAX - MIN); show(); };
    ['pointerdown', 'pointermove'].forEach((t) => svg.addEventListener(t, drag));
    const ro = new ResizeObserver(() => {
      draw();
      if (first && !matchMedia('(prefers-reduced-motion: reduce)').matches){   // 速い人から順に、左から入って並ぶ
        svg.querySelectorAll('.dot').forEach((c, i) => c.animate([{ opacity:0, transform:'translateX(-60px)' }, { opacity:1, transform:'none' }], { duration:700, delay:(times[i] - 36) * 24, easing:'cubic-bezier(.2, .7, .1, 1)', fill:'backwards' }));
        $('.me').animate([{ opacity:0 }, { opacity:1 }], { duration:400, delay:1100, fill:'backwards' });
      }
      first = false;
    });
    ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- 5. ファンチャート ---------- */
WD.item({
  cls:'fe-fan', h:H, name:'先の見こみを、幅で見せる（ファンチャート）', en:'fan chart (forecast with uncertainty)', tags:['予測','時系列'], hint:'場所を選ぶ',
  desc:'今日までは1本の線、<b>先の見こみは、扇のように広がる幅</b>で見せるグラフ。先ほど分からなくなる事が、形で伝わる。売上、在庫、天気の予想に。見こみを1本の線だけで描くと、決まった事のように読まれてしまう。',
  prompt:'スキー場の積雪の見こみを、ファンチャートにして。今日までの深さは1本の線、今日から6週間先までは、まん中の見こみを濃い線、そのまわりを細い線19本で扇形に広げて。「ふもと40cm・中腹60cm・山頂90cm」を選ぶと、その高さの横線を引き、届く日を大きな数字で、早い時と遅い時の幅を太い線で見せて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@28,400&display=swap&text=0123456789.">`,
  html:`
    <h5><span></span><b></b></h5>
    <p></p>
    <svg role="img"></svg>
    <div class="slope"><button type="button" value="40">ふもと</button><button type="button" value="60">中腹</button><button type="button" value="90">山頂</button></div>`,
  css:`
    .fe-fan{ --snow:#e6ecf1; --ink:#15213a; --soft:#53617a; --blue:#0c46b8; display:grid; grid-template-rows:82px minmax(0, 1fr) 45px; padding:12px 16px 0; background:var(--snow); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-fan h5{ margin:0; font-size:12.5px; font-weight:500; line-height:18px; white-space:nowrap; }
    .fe-fan h5 b{ display:block; margin-left:-3px; font:400 60px/56px "Bodoni Moda", "Bodoni 72", Didot, serif; letter-spacing:-.045em; }
    .fe-fan p{ position:absolute; right:16px; top:42px; margin:0; color:var(--soft); font-size:12px; font-weight:500; line-height:1.55; text-align:right; white-space:pre; }
    .fe-fan svg{ display:block; width:100%; height:100%; min-height:0; }
    .fe-fan text{ fill:var(--soft); font-size:12px; font-weight:500; }
    .fe-fan path{ fill:none; }
    .fe-fan .rule{ stroke:#c5d0db; }
    .fe-fan .past{ stroke:var(--ink); stroke-width:1.5; stroke-linejoin:round; }

    /* ここが主役：同じ確からしさの線を19本。まん中ほど混み、外ほどまばらになる */
    .fe-fan .ray{ stroke:var(--blue); stroke-width:.75; opacity:.5; }
    .fe-fan .mid{ stroke:var(--blue); stroke-width:2; opacity:1; }
    .fe-fan .goal{ stroke:var(--ink); stroke-dasharray:1 4; stroke-linecap:round; }
    .fe-fan .range{ stroke:var(--ink); stroke-width:3; }
    .fe-fan .hit{ fill:var(--snow); stroke:var(--ink); stroke-width:2; }
    .fe-fan .aim{ transition:transform .6s cubic-bezier(.65, 0, .35, 1); }

    .fe-fan .slope{ display:flex; gap:10px; margin:0 -8px; }
    .fe-fan button{ min-width:44px; padding:0 8px; border:0; background:none; color:var(--soft); font-size:13px; font-weight:500; cursor:pointer; }
    .fe-fan button[aria-pressed=true]{ color:var(--ink); font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .fe-fan button:focus-visible{ outline:2px solid var(--blue); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fe-fan .aim{ transition:none; } }`,
  js:(root) => {
    const past = [0, 0, 0, 3, 8, 7, 6, 5, 5, 9, 14, 13, 12, 11, 10, 10, 16, 21, 20, 19, 18, 18, 22, 28, 31, 30, 29, 33, 34];   // 11月7日から今日（12月5日）までの深さ（cm）
    const TODAY = new Date(2027, 11, 5), AHEAD = 42, MAX = 165;
    const mid = (d) => 34 + 2.1 * d - .0035 * d * d;            // d日後の、まん中の見こみ
    const half = (d) => 4.4 * d ** .64;                          // 10回に9回は、この幅の中に入る。先ほど広い
    const Z = [0, .13, .25, .39, .52, .67, .84, 1.04, 1.28, 1.64];   // 5%きざみの線の位置（正規分布）
    const $ = (q) => root.querySelector(q), svg = $('svg'), buttons = [...root.querySelectorAll('button')];
    const day = (d) => { const t = new Date(TODAY); t.setDate(t.getDate() + d); return [t.getMonth() + 1, t.getDate()]; };
    const reach = (cm, z) => { for (let d = 1; d <= AHEAD; d++) if (mid(d) + z * half(d) >= cm) return d; return null; };   // cm に届くのは、何日後か
    let cm = 60, x, y, first = true;

    const show = () => {
      const [early, hit, late] = [1, 0, -1].map((z) => reach(cm, z)), name = buttons.find((b) => +b.value === cm).textContent, end = late ?? AHEAD;
      $('h5 span').textContent = `${name}のコース（${cm}cm）が開く日`; $('h5 b').textContent = day(hit).join('.');
      $('p').textContent = `早ければ ${day(early).join('/')}\n遅いと ${late ? day(late).join('/') : day(AHEAD).join('/') + 'より後'}`;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(+b.value === cm)));
      if (!x) return;
      $('.goal').style.transform = `translateY(${y(cm)}px)`;
      $('.range').style.transform = `translate(${x(early)}px, ${y(cm)}px) scaleX(${(x(end) - x(early)) / 100})`;
      $('.hit').style.transform = `translate(${x(hit)}px, ${y(cm)}px)`;
      svg.setAttribute('aria-label', `積雪の見こみ。今日は34cm。${name}の${cm}cmに届くのは${day(hit).join('月')}日ごろ、早ければ${day(early).join('月')}日`);
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, B = H - 18; x = (d) => 2 + (d + 28) / (28 + AHEAD) * (W - 4); y = (v) => B - v / MAX * (B - 2);
      const ray = (z) => 'M' + Array.from({ length:AHEAD + 1 }, (_, d) => `${x(d).toFixed(1)} ${y(mid(d) + z * half(d) / 1.64).toFixed(1)}`).join('L');
      svg.innerHTML = [0, 50, 100, 150].map((v) => `<path class="rule" d="M0 ${y(v)}H${W}"/>${v ? `<text y="${y(v) - 4}">${v}${v === 150 ? 'cm' : ''}</text>` : ''}`).join('')
        + `<path class="rule" d="M${x(0)} ${B}V${y(100)}"/><path class="past" d="M${past.map((v, i) => `${x(i - 28)} ${y(v)}`).join('L')}"/>`
        + '<g class="fan">' + Z.flatMap((z) => z ? [z, -z] : [0]).map((z) => `<path class="ray${z ? '' : ' mid'}" d="${ray(z)}"/>`).join('') + '</g>'
        + `<path class="aim goal" d="M${x(0)} 0H${W}"/><path class="aim range" d="M0 0H100"/><circle class="aim hit" r="5"/>`
        + `<text x="0" y="${H - 3}">11/7</text><text x="${x(0)}" y="${H - 3}" text-anchor="middle">今日 12/5</text><text x="${W}" y="${H - 3}" text-anchor="end">1/16</text>`;
      show();
    };
    show();
    buttons.forEach((b) => b.addEventListener('click', () => { cm = +b.value; show(); }));
    const ro = new ResizeObserver(() => {
      draw();
      if (first && !matchMedia('(prefers-reduced-motion: reduce)').matches){   // 今日の点から、扇が開く
        const fan = $('.fan'), t = { duration:1300, delay:250, easing:'cubic-bezier(.2, .7, .1, 1)', fill:'backwards' }; fan.style.transformOrigin = `${x(0)}px ${y(34)}px`;
        fan.animate([{ transform:'scaleX(0)' }, { transform:'none' }], t);
        svg.querySelectorAll('.range, .hit').forEach((n) => n.animate([{ opacity:0 }, { opacity:1 }], { duration:400, delay:1200, fill:'backwards' }));
      }
      first = false;
    });
    ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- 6. レーダーチャート ---------- */
WD.item({
  cls:'fe-radar', h:H, name:'5つの面をくらべる（レーダーチャート）', en:'radar chart (spider chart)', tags:['比較','個性'], hint:'香りを選ぶ',
  desc:'まん中から5本の軸をのばし、点数を結んで<b>「どこがとがっているか」を形で見せる</b>グラフ。香り、味、選手の得意など、1つの物の個性に。軸の順番で形も広さも変わるので、広さで優劣は決められない。3つより多くを重ねるのにも向かない。',
  prompt:'香水の店のページに、香りのレーダーチャートを作って。軸は花・木・柑橘・甘さ・煙の5本、0〜5点。選んだ香りは、まん中から外の形まで細い線を14本重ねて等高線のように描き、ほかの2つは外の形だけをうすく残す。名前を選ぶと、線がまん中から0.7秒で広がって替わる。香りの名前は大きな明朝、地は深いえんじ色で。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Antique+Soft&display=swap&text=%E3%81%82%E3%81%84%E3%81%8B%E3%81%A8%E3%81%AE%E3%81%BF%E3%82%93%E5%8F%A4%E5%A4%8F%E5%BA%AB%E6%9B%B8%E9%9B%A8">`,
  html:`
    <h5><b></b><span></span></h5>
    <p>点線は
ほかの2つ</p>
    <svg role="img"></svg>
    <div class="scents"></div>`,
  css:`
    .fe-radar{ --wine:#36131d; --rose:#e6c6c0; --dim:#a77f82; display:grid; grid-template-rows:minmax(0, 1fr) 45px; background:var(--wine); color:var(--rose); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-radar h5{ position:absolute; left:15px; top:14px; margin:0; font-size:12px; font-weight:500; line-height:1.6; }
    .fe-radar h5 b{ display:block; margin-bottom:3px; font:400 33px/1.15 "Zen Antique Soft", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; }
    .fe-radar p{ position:absolute; left:16px; bottom:56px; margin:0; color:#c69c9b; font-size:12px; font-weight:500; line-height:1.6; white-space:pre-line; }
    .fe-radar svg{ display:block; width:100%; height:100%; min-height:0; }
    .fe-radar text{ fill:var(--rose); font-size:13px; font-weight:500; }
    .fe-radar .max{ fill:#c69c9b; font-size:12px; }
    .fe-radar path{ fill:none; }
    .fe-radar .axis{ stroke:#6d3a44; }
    .fe-radar .rest{ stroke:var(--dim); stroke-width:.75; stroke-dasharray:2 3; }
    .fe-radar .ring{ stroke:var(--rose); stroke-width:.8; }
    .fe-radar .ring:last-child{ stroke-width:1.75; }

    .fe-radar .scents{ display:flex; gap:8px; margin:0 8px; border-top:1px solid #57262f; }
    .fe-radar button{ min-width:44px; padding:0 8px; border:0; background:none; color:#c69c9b; font-size:13px; font-weight:500; cursor:pointer; }
    .fe-radar button[aria-pressed=true]{ color:#fff; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .fe-radar button:focus-visible{ outline:2px solid var(--rose); outline-offset:-4px; }`,
  js:(root) => {
    const axes = ['花', '木', '柑橘', '甘さ', '煙'];
    const scents = [['雨のあと', [4, 5, 2, 2, 3]], ['古い書庫', [1, 4, 2, 3, 5]], ['夏みかん', [4, 2, 5, 3, 1]]];   // 名前と、軸の順の点数（0〜5）
    const $ = (q) => root.querySelector(q), svg = $('svg'), bar = $('.scents'), LINES = 14;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let on = 0, cx, cy, R, first = true;
    const at = (i, v) => { const a = (i / 5 - .25) * Math.PI * 2; return [cx + Math.cos(a) * R * v / 5, cy + Math.sin(a) * R * v / 5]; };
    const shape = (points, k = 1) => `M${points.map((v, i) => at(i, v * k).map((n) => n.toFixed(1)).join(' ')).join('L')}Z`;

    const show = (i, move) => {
      on = i; const [name, points] = scents[i], strong = axes.filter((_, k) => points[k] > 3);
      $('h5 b').textContent = name; $('h5 span').textContent = `${strong.join('と')}が強い`;
      svg.setAttribute('aria-label', `${name}。${axes.map((a, k) => `${a}${points[k]}点`).join('、')}`);
      [...bar.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      if (!R) return;
      svg.querySelector('.others').innerHTML = scents.map(([, p], k) => k === i ? '' : `<path class="rest" d="${shape(p)}"/>`).join('');
      // ここが主役：同じ形を少しずつ縮めて14本重ねる。軸の点数がひと目で分かり、面を塗るより下の線が見える
      svg.querySelector('.rings').innerHTML = Array.from({ length:LINES }, (_, k) => `<path class="ring" d="${shape(points, (k + 1) / LINES)}"/>`).join('');
      if (move && !still) svg.querySelectorAll('.ring').forEach((r, k) => { r.style.transformOrigin = `${cx}px ${cy}px`; r.animate([{ transform:'scale(0)', opacity:0 }, { transform:'none', opacity:1 }], { duration:700, delay:k * 25, easing:'cubic-bezier(.2, .7, .1, 1)', fill:'backwards' }); });
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight; R = Math.min(W * .355, (H - 52) / 1.84); cx = W * .5 + Math.min(26, W * .06); cy = H / 2 + R * .09;
      svg.innerHTML = axes.map((name, i) => { const [x1, y1] = at(i, 5), [tx, ty] = at(i, 5 + 62 / R); return `<path class="axis" d="M${cx} ${cy}L${x1} ${y1}"/><text x="${tx}" y="${ty + 5}" text-anchor="middle">${name}</text>`; }).join('')
        + `<text class="max" x="${cx + 9}" y="${cy - R + 4}">5点</text><path class="axis" d="${shape([5, 5, 5, 5, 5])}"/><g class="others"></g><g class="rings"></g>`;
      show(on, first); first = false;
    };
    bar.innerHTML = scents.map(([name]) => `<button type="button">${name}</button>`).join('');
    [...bar.children].forEach((b, i) => b.addEventListener('click', () => show(i, true)));
    show(0);
    const ro = new ResizeObserver(draw); ro.observe(svg);
    return () => ro.disconnect();
  },
}),

] });
})();
