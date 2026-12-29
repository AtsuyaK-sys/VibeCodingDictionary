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
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400&display=swap&text=0123456789">`,
  html:`
    <h5>洗面所が、8度あがった</h5>
    <p>朝6時の室温（℃）<span><i></i>付ける前<i class="now"></i>付けた後</span></p>
    <svg role="img"></svg>
    <div class="order"><button type="button" value="gap">上がった順</button><button type="button" value="was">寒かった順</button></div>`,
  css:`
    .fe-dumbbell{ --air:#e4eae9; --ink:#1a2a2e; --soft:#51646a; --copper:#ad4119; display:grid; grid-template-rows:auto auto minmax(0, 1fr) 45px; padding:11px 16px 0; background:var(--air); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-dumbbell h5{ margin:0; font-size:24px; font-weight:500; line-height:1.2; letter-spacing:-.02em; white-space:nowrap; }
    .fe-dumbbell p{ display:flex; justify-content:space-between; margin:2px 0 0; color:var(--soft); font-size:12px; font-weight:500; line-height:1.5; }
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
    .fe-dumbbell :is(.row, .num, .room, .who){ transition:transform .7s cubic-bezier(.65, 0, .35, 1), font-size .7s cubic-bezier(.65, 0, .35, 1), font-weight 0s .7s, opacity .3s .45s; }   /* 太さは、小さくなり終わってから戻す */

    /* ここが主役：いちばん上の行だけ、数字を大きくする */
    .fe-dumbbell .lead .num{ font-size:60px; font-weight:300; letter-spacing:-.04em; transition-delay:0s; }
    .fe-dumbbell .lead .to{ fill:var(--copper); }
    .fe-dumbbell .who{ font-size:13px; font-weight:700; }
    .fe-dumbbell :is(.lead .room, .row:not(.lead) .who){ opacity:0; transition-delay:0s; }

    .fe-dumbbell .order{ display:flex; gap:6px; margin:0 -8px; border-top:1px solid #cbd6d5; }
    .fe-dumbbell button{ padding:0 8px; border:0; background:none; color:var(--soft); font-size:13px; font-weight:500; cursor:pointer; }
    .fe-dumbbell button[aria-pressed=true]{ color:var(--ink); font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .fe-dumbbell button:focus-visible{ outline:2px solid var(--copper); outline-offset:-4px; }
    @container (min-width:400px){ .fe-dumbbell h5{ font-size:27px; } }
    @media (prefers-reduced-motion:reduce){ .fe-dumbbell :is(.row, .num, .room, .who){ transition:none; } }`,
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
      const list = [...rooms].sort(ways[way].sort), lead = Math.min(76, high * .34), step = (high - lead) / 5;
      svg.querySelectorAll('.row').forEach((g, i) => {
        const n = list.indexOf(rooms[i]);
        g.classList.toggle('lead', n === 0);
        g.style.transform = `translateY(${n ? lead + (n - .5) * step : lead * .54}px)`;
      });
      title.textContent = ways[way].title;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === way)));
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, x = (v) => 5 + v / 20 * (W * .9 - 5);
      high = H - 19;
      svg.innerHTML = '<g class="axis">' + [0, 5, 10, 15, 20].map((v) => `<path d="M${x(v)} ${H - 19}v-5"/><text x="${x(v)}" y="${H - 7}" text-anchor="middle">${v}</text>`).join('') + `<path d="M${x(0)} ${H - 19}H${x(20)}"/></g>`
        // 前の点と後の点を、1本の線で結ぶ。線の長さ＝変わった大きさ
        + rooms.map(([name, a, b]) => `<g class="row"><path class="bar" d="M${x(a)} 0H${x(b)}" pathLength="1" stroke-dasharray="1"/>
          <circle class="was" cx="${x(a)}" r="3.5"/><circle class="now" cx="${x(b)}" r="4"/>
          <text class="num" x="${x(a) - 9}" dy=".35em" text-anchor="end">${a}</text><text class="num to" x="${x(b) + 9}" dy=".35em">${b}</text>
          <text class="room" x="${x(b) + (b < 10 ? 22 : 29)}" dy=".36em">${name}</text><text class="who" x="${(x(a) + x(b)) / 2}" y="-12" text-anchor="middle">${name}</text></g>`).join('');
      place();
    };
    const open = () => svg.querySelectorAll('.row').forEach((g, i) => {   // 前の点から、後の点へのびる
      const t = { duration:900, delay:350 + i * 60, easing:ease, fill:'backwards' }, now = g.querySelector('.now');
      g.querySelector('.bar').animate([{ strokeDashoffset:1 }, { strokeDashoffset:0 }], t);
      now.animate([{ transform:`translateX(${g.querySelector('.was').cx.baseVal.value - now.cx.baseVal.value}px)` }, { transform:'none' }], t);
      g.querySelectorAll('.to, .room, .who').forEach((n) => n.animate([{ opacity:0 }, {}], { duration:400, delay:t.delay + 700, fill:'backwards' }));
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
  prompt:'町の百年誌に載せる人口ピラミッドを作って。2歳きざみで48段、左が男、右が女の細い線、まん中に年齢。深い緑の地に、うすい緑の線。1985・2025・2055年の数字を押すと、線の長さが0.8秒で変わり、1985年の形は輪郭の線で残す。男女合わせていちばん多い年代の線だけ朱色にして題に書き、さわった年代の人数も出して。左右の目盛りは同じに。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&display=swap&text=0123456789">`,
  html:`
    <div class="year" aria-hidden="true"><b>19</b><b>85</b><i></i></div>
    <h5>男女合わせて34〜35歳がいちばん</h5>
    <div class="read" role="slider" tabindex="0" aria-label="人数を読む年代" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="47" aria-valuenow="18"><svg role="img"></svg></div>
    <div class="years"><button type="button" value="1985">1985</button><button type="button" value="2025">2025</button><button type="button" value="2055">2055</button></div>`,
  css:`
    .fe-pyramid{ --moss:#14271f; --leaf:#a9c5b4; --pale:#e3ede5; --red:#f0805a; display:grid; grid-template-rows:49px 20px minmax(0, 1fr) 45px; padding:5px 16px 0; background:var(--moss); color:var(--pale); text-align:center; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-pyramid .year{ position:relative; display:grid; grid-template-columns:1fr 1fr; gap:26px; font:400 54px/40px "Cormorant Garamond", Garamond, serif; letter-spacing:-.02em; font-variant-numeric:lining-nums; }
    .fe-pyramid .year b{ font-weight:inherit; } .fe-pyramid .year b:first-child{ text-align:right; } .fe-pyramid .year b:last-child{ text-align:left; }
    .fe-pyramid .year i{ position:absolute; right:0; top:19px; font:500 12px/16px "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; letter-spacing:0; }
    .fe-pyramid h5{ margin:0; font-size:14px; font-weight:500; line-height:20px; white-space:nowrap; font-variant-numeric:tabular-nums; }
    .fe-pyramid .read{ min-height:0; touch-action:pan-y; cursor:ns-resize; -webkit-tap-highlight-color:transparent; }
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
      $('h5').textContent = i == null ? `男女合わせて${k * 2}〜${k * 2 + 1}歳がいちばん` : now;
      read.setAttribute('aria-valuenow', k); read.setAttribute('aria-valuetext', now);
    };
    const show = (y) => {
      year = y;
      const all = Array.from({ length:N }, (_, i) => people(y, 0, i) + people(y, 1, i)); most = all.indexOf(Math.max(...all));
      svg.querySelectorAll('.bar').forEach((b) => { b.style.transform = `scaleX(${people(y, +b.dataset.w, +b.dataset.i) / MAX})`; });
      svg.querySelectorAll('.was').forEach((p) => { p.style.display = y === 1985 ? 'none' : ''; });
      root.querySelectorAll('.year b').forEach((b, i) => { b.textContent = String(y).slice(i * 2, i * 2 + 2); }); $('.year i').textContent = y > 2027 ? '見こみ' : '';
      svg.setAttribute('aria-label', `潮見町の${y}年の人口ピラミッド${y > 2027 ? '（見こみ）' : ''}。男女合わせて${most * 2}〜${most * 2 + 1}歳がいちばん多い`);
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
  desc:'「どの時間に多いか」のような<b>分かれ方の山を、少しずつずらして重ねる</b>グラフ。何十日ぶん並べても、山の位置の違いが模様に見える。曜日・月・店の比べっこに。細かい値を読む目的には向かないので、さわった線にだけ数字を出す。',
  prompt:'市民プールの30日分の混み方を、リッジラインで見せて。1日を1本の細い線にして、横は9時〜21時、縦に日付の順に重ねる。線の下は地の色で塗り、後ろの山をかくす。平日は深い青緑、土日は朱色。題の「平日」「土日」の字も同じ色にして、凡例の代わりに。線にさわると、その日付と、いちばん混む時刻と人数を出して。「土日」を選んだら、土日の線だけを拾う。月曜は休みと書いて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@500&display=swap&text=%E3%80%81%E3%80%82%E3%81%8E%E3%81%99%E3%81%A8%E3%81%AF%E5%9C%9F%E5%A4%95%E5%B9%B3%E6%96%B9%E6%97%A5%E6%98%BC%E6%9C%9D">`,
  html:`
    <h5>平日は、朝と夕方。<span>土日は、昼すぎ。</span></h5>
    <p></p>
    <div class="read" role="slider" tabindex="0" aria-label="読む日" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="29" aria-valuenow="0"><svg role="img"></svg></div>
    <div class="days"><button type="button" value="all">30日全部</button><button type="button" value="week">平日</button><button type="button" value="rest">土日</button></div>`,
  css:`
    .fe-ridge{ --water:#d0dfdd; --ink:#113a41; --sun:#a83415; display:grid; grid-template:auto minmax(0, 1fr) 45px / 1fr auto; padding:12px 16px 0; background:var(--water); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-ridge h5{ margin:0; font:500 clamp(19px, 6.9cqw, 25px)/1.35 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; white-space:nowrap; }
    .fe-ridge h5 span{ display:block; color:var(--sun); }
    .fe-ridge p{ margin:4px 0 0; min-height:51px; font-size:12px; font-weight:500; line-height:17px; text-align:right; white-space:pre; font-variant-numeric:tabular-nums; }
    .fe-ridge :is(.read, .days){ grid-column:1 / -1; }
    .fe-ridge .read{ min-height:0; cursor:ns-resize; touch-action:pan-y; -webkit-tap-highlight-color:transparent; }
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

    const $ = (q) => root.querySelector(q), svg = $('svg'), read = $('.read'), note = $('p'), buttons = [...root.querySelectorAll('button')], NOTE = '線1本が、1日\n高さが、人数\n月曜は休み';
    let group = 'all', line, base, step = 1, first = true;
    svg.setAttribute('aria-label', '市民プールの30日分の混み方。平日は朝と夕方に山が2つ、土日は昼すぎに山が1つ');

    const say = (i) => {   // i を渡すと、その日の線を太くして、いちばん混む時刻を出す
      const d = days[i], pick = svg.querySelector('.pick'), text = d && `${d.label}\n${Math.round(d.top)}時に${Math.round(people(d, d.top))}人`;
      note.textContent = text || NOTE;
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
    const only = (v) => { group = v; svg.setAttribute('class', `only-${v}`); buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === v))); };
    const list = () => [...days.keys()].filter((i) => group === 'all' || days[i].rest === (group === 'rest'));   // 選んでいる組の日だけ
    const pick = (e) => {   // さわった高さにいちばん近い日を、選んでいる組の中からさがす
      const at = (e.clientY - svg.getBoundingClientRect().top + 5 - base(0)) / step;
      say(list().reduce((a, b) => (Math.abs(b - at) < Math.abs(a - at) ? b : a)));
    };
    ['pointermove', 'pointerdown'].forEach((t) => read.addEventListener(t, pick));
    read.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') say(); });
    read.addEventListener('blur', () => say());
    read.addEventListener('keydown', (e) => {
      const d = { ArrowUp:-1, ArrowLeft:-1, ArrowDown:1, ArrowRight:1, PageUp:-6, PageDown:6 }[e.key]; if (!d) return;
      e.preventDefault(); const now = +read.getAttribute('aria-valuenow'), go = list().filter((i) => (d > 0 ? i > now : i < now));   // 同じ組の、次の日・前の日
      if (go.length) say(d > 0 ? go[Math.min(d, go.length) - 1] : go[Math.max(0, go.length + d)]); else if (!list().includes(now)) say(list()[0]);
    });
    buttons.forEach((b) => b.addEventListener('click', () => { only(b.value); say(); }));
    note.textContent = NOTE; only('all');
    const ro = new ResizeObserver(() => {
      draw();
      if (first && !matchMedia('(prefers-reduced-motion: reduce)').matches)   // 開いた時に、上の日から順に、平らな線がもり上がる
        svg.querySelectorAll('.day').forEach((p, i) => {
          p.style.transformOrigin = `0 ${base(i)}px`;
          p.animate([{ transform:'scaleY(0)' }, { transform:'none' }], { duration:900, delay:i * 30, easing:'cubic-bezier(.2, .7, .1, 1)', fill:'backwards' });
        });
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
  prompt:'10km走の320人の記録を、1人1点のビースウォームにして。紺の地に小さな点、横は35〜85分、まん中に近い所から順に、重ならないように上下へ寄せる。下のつまみで自分の記録を選ぶと、同じ位置に細い縦線が動き、先にゴールした人だけ明るく、後の人は暗くして、順位を大きな数字で出して。開いた時は、速い人から順に点が並んでいくように。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Saira+Extra+Condensed:wght@200;400&display=swap&text=0123456789">`,
  html:`
    <h5><b>1<i>位</i></b><span></span></h5>
    <svg role="img"></svg>
    <input type="range" min="35" max="85" value="54" aria-label="あなたの記録（分）">`,
  css:`
    .fe-swarm{ --night:#141d30; --sand:#ece4d2; --dim:#5c6986; --me:#f0ae45; display:grid; grid-template-rows:86px minmax(0, 1fr) 44px; padding:14px 16px 0; background:var(--night); color:var(--sand); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-swarm h5{ display:flex; align-items:flex-end; margin:0; font-size:12px; font-weight:500; line-height:1.6; white-space:pre; }
    .fe-swarm h5 b{ font:200 112px/82px "Saira Extra Condensed", "Arial Narrow", sans-serif; letter-spacing:-.02em; font-variant-numeric:tabular-nums; min-width:calc(3ch + 32px); }   /* 3けた分の幅をとっておき、横の文を動かさない */
    .fe-swarm h5 i{ margin-left:5px; font:500 22px/26px "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; letter-spacing:0; }
    .fe-swarm svg{ display:block; width:100%; height:100%; min-height:0; overflow:visible; cursor:ew-resize; touch-action:pan-y; -webkit-tap-highlight-color:transparent; }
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
    // 319人の記録（分）。見本なので、決まった種から多めに作り、8人に1人を取り出してなめらかにした数。本物では、1人ずつの記録を入れる
    let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const times = Array.from({ length:319 * 8 }, () => { const z = Math.sqrt(-2 * Math.log(rnd())) * Math.cos(6.283 * rnd()); return 56 + z * 7.6 + z * z * .64; }).sort((a, b) => a - b).filter((_, i) => i % 8 === 4);
    const $ = (q) => root.querySelector(q), svg = $('svg'), range = $('input'), MIN = 35, MAX = 85, THUMB = 16;
    let x, first = true;

    const show = () => {
      const mine = +range.value, faster = times.filter((t) => t < mine).length;
      $('h5 b').firstChild.data = faster + 1; $('h5 span').textContent = `${mine}分でゴール\n320人の10km走`;
      range.setAttribute('aria-valuetext', `${mine}分、320人中${faster + 1}位`);
      if (!x) return;   // まだ図を描いていない時は、数字だけ
      svg.querySelectorAll('.dot').forEach((c, i) => c.classList.toggle('fast', i < faster));
      $('.me').setAttribute('transform', `translate(${x(mine)} 0)`);
      svg.setAttribute('aria-label', `320人の10km走の記録。50分台に多く集まる。${mine}分なら${faster + 1}位`);
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, gap = Math.min(W / 48, H / 29, 6.5), mid = (H - 16) / 2, xs = [], ys = [];   // gap：点と点の間（中心から中心）
      x = (t) => THUMB / 2 + (t - MIN) / (MAX - MIN) * (W - THUMB);
      times.forEach((t, i) => { xs[i] = x(t); });
      const near = xs.map((a) => xs.map((b, j) => j).filter((j) => Math.abs(xs[j] - a) < gap));          // 左右が近くて、ぶつかるかもしれない人
      // ここが主役：まん中の高さから外へ、少しずつずらしながら、そこに置ける人を全部置いていく。輪かくがなめらかな山になる
      for (let k = 0, left = xs.map((_, i) => i); left.length; k++){
        const y = mid + (k % 2 ? -.5 : .5) * Math.ceil(k / 2);
        left = left.filter((i) => near[i].some((j) => j in ys && Math.hypot(xs[i] - xs[j], y - ys[j]) < gap) || (ys[i] = y, false));
      }
      svg.innerHTML = `<path class="me" d="M0 3V${H + 16}"/>` + xs.map((cx, i) => `<circle class="dot" cx="${cx.toFixed(1)}" cy="${ys[i].toFixed(1)}" r="${(gap * .36).toFixed(2)}"/>`).join('')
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
        svg.querySelectorAll('.dot').forEach((c, i) => c.animate([{ opacity:0, transform:'translateX(-60px)' }, { opacity:1, transform:'none' }],
          { duration:700, delay:(times[i] - times[0]) * 24, easing:'cubic-bezier(.2, .7, .1, 1)', fill:'backwards' }));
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
  desc:'今日までは1本の線、<b>先の見こみは、扇のように広がる幅</b>で見せるグラフ。先ほど分からなくなる事が、形で伝わる。売上や在庫、天気の予想に。「10回に9回は、この間」のように、幅がどのくらい確かかも必ず書く。',
  prompt:'スキー場の積雪の見こみを、ファンチャートにして。今日までの深さは1本の線、今日から6週間先までは、まん中の見こみを濃い線、そのまわりを細い線19本で扇形に広げて。扇の幅は、10回に9回入る所まで。「ふもと40cm・中腹60cm・山頂90cm」を選ぶと、その高さの横線を引き、届く日を大きな数字で見せ、「10回に9回は 12/11〜1/9の間」と書き、同じ幅を太い線で引いて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@28,400&display=swap&text=0123456789/">`,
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
    const half = (d) => 4.4 * d ** .64;                          // まん中から上下に、この幅まで。10回に9回は、この間に入る。先ほど広い
    const Z = [0, .13, .25, .39, .52, .67, .84, 1.04, 1.28, 1.64];   // 5%きざみの線の位置（正規分布）
    const $ = (q) => root.querySelector(q), svg = $('svg'), buttons = [...root.querySelectorAll('button')];
    const day = (d) => { const t = new Date(TODAY); t.setDate(t.getDate() + d); return [t.getMonth() + 1, t.getDate()]; };
    const reach = (cm, z) => { let d = 1; while (d < 90 && mid(d) + z * half(d) < cm) d++; return d; };   // cm に届くのは、何日後か
    let cm = 60, x, y, first = true;

    const show = () => {
      const [early, hit, late] = [1, 0, -1].map((z) => reach(cm, z)), name = buttons.find((b) => +b.value === cm).textContent, end = Math.min(late, AHEAD);   // 図の右の端より後なら、端まで引く
      $('h5 span').textContent = `${name}のコース（${cm}cm）が開く日`; $('h5 b').textContent = day(hit).join('/');
      $('p').textContent = `10回に9回は\n${day(early).join('/')}〜${day(late).join('/')}の間`;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(+b.value === cm)));
      if (!x) return;
      $('.goal').style.transform = `translateY(${y(cm)}px)`;
      $('.range').style.transform = `translate(${x(early)}px, ${y(cm)}px) scaleX(${(x(end) - x(early)) / 100})`;
      $('.hit').style.transform = `translate(${x(hit)}px, ${y(cm)}px)`;
      svg.setAttribute('aria-label', `積雪の見こみ。今日は34cm。${name}の${cm}cmに届くのは${day(hit).join('月')}日ごろ。10回に9回は、${day(early).join('月')}日から${day(late).join('月')}日の間`);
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
  desc:'まん中から5本の軸をのばし、点数を結んで<b>「どこがとがっているか」を形で見せる</b>グラフ。香りや味、選手の得意など、1つの物の個性に。軸の順番で広さも変わるので、広さで優劣は決められない。3つより多くを重ねるのにも向かない。',
  prompt:'香水の店のページに、香りのレーダーチャートを作って。軸は花・木・柑橘・甘さ・煙の5本、0〜5点。1点ごとに細い五角形の目盛りを引き、軸の名前の横に点数を大きく書く。選んだ香りは、外ほど明るくなるばら色の面にして、目盛りの線を上に重ねる。ほかの2つは点線だけ。名前を選ぶと、形が0.7秒で次の香りに変わる。地は深いえんじ色で。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Antique+Soft&display=swap&text=012345%E3%81%82%E3%81%84%E3%81%8B%E3%81%A8%E3%81%AE%E3%81%BF%E3%82%93%E5%8F%A4%E5%A4%8F%E5%BA%AB%E6%9B%B8%E9%9B%A8">`,
  html:`
    <h5><b></b><span></span></h5>
    <p></p>
    <svg role="img"></svg>
    <div class="scents"></div>`,
  css:`
    .fe-radar{ --wine:#36131d; --rose:#e6c6c0; --line:#8a5660; display:grid; grid-template-rows:minmax(0, 1fr) 45px; background:var(--wine); color:var(--rose); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-radar h5{ position:absolute; left:15px; top:14px; margin:0; font-size:12px; font-weight:500; line-height:1.6; }
    .fe-radar h5 b{ display:block; margin-bottom:3px; font:400 29px/1.2 "Zen Antique Soft", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; }
    .fe-radar p{ position:absolute; left:16px; bottom:61px; margin:0; color:#c69c9b; font-size:12px; font-weight:500; line-height:1.6; white-space:pre-line; }
    .fe-radar svg{ display:block; width:100%; height:100%; min-height:0; }
    .fe-radar text{ fill:var(--rose); font-size:13px; font-weight:500; }
    .fe-radar .score{ fill:#fff1e6; font:400 28px "Zen Antique Soft", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fe-radar .lines{ fill:none; stroke:var(--line); stroke-width:.75; }
    .fe-radar .rest{ stroke:#c69c9b; stroke-width:1; stroke-dasharray:1 4; stroke-linecap:round; }
    .fe-radar .over, .fe-radar .over .rest{ stroke:var(--wine); }   /* 面の上では、線を濃い色に替える */
    .fe-radar .dot{ fill:#fff1e6; }

    .fe-radar .scents{ display:flex; gap:8px; margin:0 8px; border-top:1px solid #57262f; }
    .fe-radar button{ min-width:44px; padding:0 8px; border:0; background:none; color:#c69c9b; font-size:13px; font-weight:500; cursor:pointer; }
    .fe-radar button[aria-pressed=true]{ color:#fff; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .fe-radar button:focus-visible{ outline:2px solid var(--rose); outline-offset:-4px; }`,
  js:(root) => {
    const axes = ['花', '木', '柑橘', '甘さ', '煙'];
    const scents = [['雨のあと', [4, 5, 2, 2, 3]], ['古い書庫', [1, 4, 2, 3, 5]], ['夏みかん', [4, 2, 5, 3, 1]]];   // 名前と、軸の順の点数（0〜5）
    const $ = (q) => root.querySelector(q), svg = $('svg'), bar = $('.scents');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let on = 0, now = [0, 0, 0, 0, 0], cx, cy, R, run = null;   // now＝いま描いている点数
    const at = (i, v) => { const a = (i / 5 - .25) * Math.PI * 2; return [cx + Math.cos(a) * R * v / 5, cy + Math.sin(a) * R * v / 5]; };
    const shape = (points) => `M${points.map((v, i) => at(i, v).map((n) => n.toFixed(1)).join(' ')).join('L')}Z`;

    // ここが主役：点数を結んだ形に、点数と同じだけ外へ明るくなる色を入れる。1点ごとの線を上に重ねるので、何点かを数えられる
    const paint = (points) => {
      now = points; svg.querySelectorAll('.now').forEach((p) => p.setAttribute('d', shape(points)));
      svg.querySelectorAll('.dot').forEach((c, i) => { const [x, y] = at(i, points[i]); c.setAttribute('cx', x); c.setAttribute('cy', y); });
    };
    const label = () => {
      const [name, points] = scents[on], strong = axes.filter((_, k) => points[k] > 3);
      $('h5 b').textContent = name; $('h5 span').textContent = `${strong.join('と')}が強い`;
      svg.setAttribute('aria-label', `${name}。5点満点で、${axes.map((a, k) => `${a}${points[k]}点`).join('、')}`);
      [...bar.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === on)));
      svg.querySelectorAll('.score').forEach((t, k) => { t.textContent = points[k]; });
      svg.querySelectorAll('.others').forEach((g) => { g.innerHTML = scents.map(([, p], k) => (k === on ? '' : `<path class="rest" d="${shape(p)}"/>`)).join(''); });
    };
    const show = async (i) => {   // いまの形から、次の香りの形へ
      const from = now, to = scents[i][1]; on = i; label(); run?.cancel();
      if (still) return paint(to);
      const me = run = root.animate([], { duration:700, easing:'cubic-bezier(.2, .7, .1, 1)', fill:'forwards' });
      for (let k = 0; k < 1;){
        await new Promise(requestAnimationFrame); if (run !== me) return;
        k = me.effect.getComputedTiming().progress ?? 1; paint(to.map((v, q) => from[q] + (v - from[q]) * k));
      }
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, tall = H > W, first = !R;
      R = Math.min(W * (tall ? .29 : .305), (H - 70) / 1.81); cx = W > 400 ? W * .66 : W / 2 + 9; cy = H / 2 + (tall ? 24 : R * .095 + 2);
      $('p').textContent = tall ? '外の線が5点。点線は、ほかの2つ' : '外の線が5点\n点線は\nほかの2つ';
      const lines = [1, 2, 3, 4, 5].map((v) => `<path d="${shape(Array(5).fill(v))}"/>`).join('') + axes.map((_, i) => `<path d="M${cx} ${cy}L${at(i, 5).join(' ')}"/>`).join('') + '<g class="others"></g>';
      const names = axes.map((name, i) => {   // 軸の名前と点数は、角のすぐ外に
        const [x, y] = at(i, 5), side = [.3, 1, .2, -.2, -1][i], wide = name.length * 13 + 20;
        const left = x - wide / 2 + side * (wide / 2 + 9), base = y + [-9, 9, 27, 27, 9][i];
        return `<text x="${left}" y="${base - 2}">${name}</text><text class="score" x="${left + name.length * 13 + 5}" y="${base}"></text>`;
      }).join('');
      svg.innerHTML = `<defs><clipPath id="fe-radar-cut"><path class="now"/></clipPath><radialGradient id="fe-radar-glow" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${R}">
        <stop stop-color="#6b2636"/><stop offset=".45" stop-color="#b85f62"/><stop offset="1" stop-color="#ffe0cc"/></radialGradient></defs>
        <g class="lines">${lines}</g><path class="now" fill="url(#fe-radar-glow)"/><g class="lines over" clip-path="url(#fe-radar-cut)">${lines}</g>${'<circle class="dot" r="3"/>'.repeat(5)}${names}`;
      label(); paint(now); if (first) show(0);
    };
    bar.innerHTML = scents.map(([name]) => `<button type="button">${name}</button>`).join('');
    [...bar.children].forEach((b, i) => b.addEventListener('click', () => show(i)));
    label();
    const ro = new ResizeObserver(draw); ro.observe(svg);
    return () => { run?.cancel(); run = null; ro.disconnect(); };
  },
}),

] });

WD.add('more', { before:BEFORE, title:'時間・数・つながりを、形にする', note:'予定、1日の過ごし方、量、順位、つながり、内訳。表では追いにくいことを、ひと目で分かる形にします。見本の店・名前・数字は、すべて架空です。', items:[

/* ---------- 7. ガントチャート ---------- */
WD.item({
  cls:'fe-gantt', h:H, name:'作業の重なりを見せる（ガントチャート）', en:'gantt chart', tags:['予定','工程表'], hint:'＋でのばす',
  desc:'横を日付にして、<b>作業ごとの始まりと終わりを線で引く</b>表。同時に進む作業と、前が終わらないと始められない作業が分かる。1つのびた時に、どこまで影響するかを見せられる。作業が10をこえたら、大きなまとまりだけにする。',
  prompt:'小さな本屋が開くまでの工程表を、ガントチャートで作って。建築図面の寸法線のように、細い線の両はしに斜めの印、線の上に作業の名前と日数。前の作業の終わりから次の始まりへ細い線をつなぎ、今日は赤い縦線で、済んだ分は太い線に。「＋」で「床と壁をぬる」を1日ずつのばすと、後ろの作業と開店の日も0.5秒でずれ、もとの位置はうすく残して。関係のない看板づくりは動かさない。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Condensed:wght@200;400&display=swap&text=0123456789/">`,
  html:`
    <h5><span></span><b></b></h5>
    <svg role="img"></svg>
    <div class="slip"><span>ぬるのが、のびたら</span><button type="button" value="-1" aria-label="1日へらす">−</button><output></output><button type="button" value="1" aria-label="1日のばす">＋</button></div>`,
  css:`
    .fe-gantt{ --paper:#eaece6; --ink:#1f2526; --soft:#5d6662; --red:#c22a1c; display:grid; grid-template-rows:minmax(0, 1fr) 45px; padding:14px 16px 0; background:var(--paper); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-gantt h5{ position:absolute; right:16px; top:9px; margin:0; font-size:12.5px; font-weight:500; line-height:18px; text-align:right; }
    .fe-gantt h5 b{ display:block; font:200 60px/48px "IBM Plex Sans Condensed", "Arial Narrow", sans-serif; letter-spacing:-.05em; }
    .fe-gantt .late b{ color:var(--red); }
    .fe-gantt svg{ display:block; width:100%; height:100%; min-height:0; overflow:visible; }
    .fe-gantt text{ fill:var(--ink); font-size:13px; font-weight:500; paint-order:stroke; stroke:var(--paper); stroke-width:4px; }
    .fe-gantt .num{ fill:var(--soft); font:400 13px "IBM Plex Sans Condensed", "Arial Narrow", sans-serif; }
    .fe-gantt path{ fill:none; stroke:var(--ink); vector-effect:non-scaling-stroke; }
    .fe-gantt .rule{ stroke:#a9b0aa; }
    .fe-gantt .done{ stroke-width:3; }
    .fe-gantt .plan{ stroke:#a9b0aa; }
    .fe-gantt .today{ stroke:var(--red); }
    .fe-gantt .done-t{ fill:var(--soft); font-size:12px; }
    .fe-gantt .today-t{ fill:var(--red); font-size:12px; }
    /* ここが主役：前の作業がのびた分だけ、後ろの作業が右へずれる。順に少し遅れて動かす */
    .fe-gantt .move{ transition:transform .5s cubic-bezier(.65, 0, .35, 1) var(--wait, 0s); }

    .fe-gantt .slip{ display:flex; align-items:center; border-top:1px solid #c6cbc4; font-size:13px; font-weight:500; }
    .fe-gantt .slip span{ margin-right:auto; }
    .fe-gantt output{ min-width:34px; text-align:center; font-variant-numeric:tabular-nums; }
    .fe-gantt button{ width:44px; height:44px; padding:0; border:0; background:none; font-size:18px; font-weight:500; cursor:pointer; }
    .fe-gantt button:last-child{ margin-right:-14px; }
    .fe-gantt button[aria-disabled=true]{ color:#9da59f; cursor:default; }
    .fe-gantt button:focus-visible{ outline:2px solid var(--red); outline-offset:-6px; }
    @media (prefers-reduced-motion:reduce){ .fe-gantt .move{ transition:none; } }`,
  js:(root) => {
    // 作業の名前、始まる日（4月10日から数えて）、日数、前の作業（この作業が終わらないと始められない）
    const tasks = [['床と壁をぬる', 0, 5, null], ['本だなを付ける', 5, 4, 0], ['本をならべる', 9, 5, 1], ['看板をつくる', 2, 6, null]];
    const START = new Date(2027, 3, 10), TODAY = 3, DAYS = 20, MOST = 4;
    const $ = (q) => root.querySelector(q), svg = $('svg'), buttons = [...root.querySelectorAll('button')];
    const date = (d) => { const t = new Date(START); t.setDate(t.getDate() + d); return t; };
    let slip = 0, x, first = true;

    const plan = (n) => {   // n日のびた時の、始まりと終わり
      const out = [];
      tasks.forEach(([, from, days, after], i) => { const a = after == null ? from : out[after][1]; out[i] = [a, a + days + (i === 0 ? n : 0)]; });
      return out;
    };
    const show = () => {
      const p = plan(slip), open = Math.max(...p.map(([, b]) => b)), t = date(open), day = '日月火水木金土'[t.getDay()];
      $('h5').className = slip ? 'late' : ''; $('h5 span').textContent = slip ? `${slip}日おくれて、${day}曜に開店` : `${day}曜に、開店`; $('h5 b').textContent = `${t.getMonth() + 1}/${t.getDate()}`;
      $('output').textContent = `${slip}日`;
      buttons.forEach((b) => b.setAttribute('aria-disabled', String(slip === (+b.value < 0 ? 0 : MOST))));
      if (!x) return;
      p.forEach(([a, b], i) => {
        const g = svg.querySelectorAll('.task')[i], put = (q, v) => { g.querySelector(q).style.transform = v; };
        put('.from', `translateX(${x(a)}px)`); put('.line', `translateX(${x(a)}px) scaleX(${(x(b) - x(a)) / 100})`); put('.to', `translateX(${x(b)}px)`);
        g.querySelector('.num').textContent = `${b - a}日`;
        put('text', `translateX(${Math.min(x(a) + (i ? 5 : 0), svg.clientWidth - g.querySelector('text').getBBox().width)}px)`);   // 右のはしから、はみ出さない
      });
      svg.setAttribute('aria-label', `本屋が開くまでの工程表。${tasks.map(([n], i) => `${n}は${date(p[i][0]).getDate()}日から${p[i][1] - p[i][0]}日間`).join('、')}。開店は${t.getMonth() + 1}月${t.getDate()}日`);
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, base = H - 28, step = (base - 46) / 3.35, y = (i) => 46 + i * step; x = (d) => d / DAYS * W;
      const slash = 'M-3.5 3.5L3.5 -3.5M0 -5V5', old = plan(0);
      svg.innerHTML = `<path class="rule" d="M0 ${base}H${W}${Array.from({ length:DAYS + 1 }, (_, d) => `M${x(d)} ${base}v${date(d).getDate() % 5 ? 4 : 8}`).join('')}"/>`
        + [0, 5, 10, 15].map((d) => `<text class="num" x="${x(d) + (d ? 0 : -1)}" y="${H - 7}" text-anchor="${d ? 'middle' : 'start'}">${d ? date(d).getDate() : '4/10'}</text>`).join('')
        + `<path class="today" d="M${x(TODAY)} 0V${base}"/><text class="today-t" x="${x(TODAY) + 5}" y="9">今日</text>`
        + old.map(([a, b], i) => `<path class="plan" d="M${x(a)} ${y(i)}H${x(b)}"/>`).join('')
        + `<path class="done" d="M${W - 68} ${y(3)}h13"/><text class="done-t" x="${W}" y="${y(3) + 4}" text-anchor="end">済んだ分</text>`
        + tasks.map(([name, , days, after], i) => `<g class="task" transform="translate(0 ${y(i)})" style="--wait:${after == null ? 0 : (after + 1) * .07}s">
            <path class="move line" d="M0 0H100"/>${old[i][0] < TODAY ? `<path class="done" d="M${x(old[i][0])} 0H${x(Math.min(TODAY, old[i][1]))}"/>` : ''}
            <g class="move from">${after == null ? '' : `<path class="rule" d="M0 ${-step}V0"/>`}<path d="${slash}"/></g>
            <text class="move" y="-9">${name}<tspan class="num" dx="6">${days}日</tspan></text>
            <g class="move to"><path d="${slash}"/></g></g>`).join('');
      show();
    };
    buttons.forEach((b) => b.addEventListener('click', () => { slip = Math.max(0, Math.min(MOST, slip + +b.value)); show(); }));
    show();
    const ro = new ResizeObserver(() => {
      draw();
      if (first && !matchMedia('(prefers-reduced-motion: reduce)').matches)   // 開いた時に、線を始まりから終わりへ引く
        svg.querySelectorAll('.task').forEach((g, i) => {
          const n = [0, 1, 2, .4][i];
          g.animate([{ clipPath:'inset(-30px 100% -10px -6px)' }, { clipPath:'inset(-30px -40px -10px -6px)' }], { duration:700, delay:200 + n * 260, easing:'cubic-bezier(.65, 0, .35, 1)', fill:'backwards' });
        });
      first = false;
    });
    ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- 8. 24時間の円 ---------- */
WD.item({
  cls:'fe-clock', h:H, name:'24時間を、丸くならべる（円形の時計グラフ）', en:'24-hour radial clock chart', tags:['1日','くり返し'], hint:'円にさわる',
  desc:'0時を上にして、<b>24時間を時計のように丸くならべる</b>グラフ。夜から朝へのつながりが切れず、1日のくり返しが見える。仕事の一日、店の混む時間、睡眠の記録に。12時間の時計とまちがえないように、0・6・12・18時を書く。',
  prompt:'酪農家の一日を、24時間の円で見せて。5分ごとに1本、全部で288本の細い線を放射状にならべ、乳しぼりは長く明るく、ほかの仕事・休み・睡眠の順に短く暗くする。0時が上、時計回り。円をなぞると、地の色でふちどった針が動き、まん中に時刻と、していることを出して。左に縦書きの明朝で結論を書いて。矢印キーでも10分ずつ動くように。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@200;500&display=swap&text=0123456789:"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@500&display=swap&text=%E3%80%81%E3%80%82%E3%81%97%E3%81%9A%E3%81%A4%E3%81%A8%E3%81%AB%E3%81%AF%E3%81%BC%E3%82%8A%E4%B8%89%E4%B9%B3%E5%A4%95%E6%96%B9%E6%99%82%E6%9C%9D%E9%96%93">`,
  html:`
    <h5>乳しぼりは、<br>朝と夕方に三時間ずつ。</h5>
    <div class="dial" role="slider" tabindex="0" aria-label="時刻" aria-valuemin="0" aria-valuemax="1435" aria-valuenow="0"><svg role="img" aria-label="酪農家の24時間。乳しぼりは5時から8時と、16時から19時。ねむるのは21時から4時半"></svg></div>`,
  css:`
    .fe-clock{ --night:#1d1a18; --milk:#fbf3e4; --hand:#f08a68; background:var(--night); color:var(--milk); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-clock h5{ position:absolute; left:14px; top:18px; margin:0; font:500 17px/1.75 "Shippori Mincho B1", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.06em; writing-mode:vertical-rl; white-space:nowrap; }
    .fe-clock .dial{ position:absolute; inset:0; padding-left:64px; cursor:pointer; touch-action:pan-y; -webkit-tap-highlight-color:transparent; }
    .fe-clock svg{ display:block; width:100%; height:100%; }
    .fe-clock text{ fill:var(--milk); font-size:13px; font-weight:500; text-anchor:middle; }
    .fe-clock .hour{ fill:#a99d8e; font:500 12px Manrope, "Helvetica Neue", sans-serif; }
    .fe-clock .time{ font:200 38px Manrope, "Helvetica Neue", sans-serif; letter-spacing:-.05em; }

    /* ここが主役：1本＝5分。することの種類で、長さと明るさを変える */
    .fe-clock .ray{ stroke-width:1; }
    .fe-clock .milk{ stroke:var(--milk); } .fe-clock .work{ stroke:#b3a797; } .fe-clock .rest{ stroke:#85796c; } .fe-clock .sleep{ stroke:#685d53; }
    .fe-clock .hand{ stroke:var(--hand); stroke-width:2.5; }
    .fe-clock .rim{ stroke:var(--night); stroke-width:9; }   /* 針のまわりを地の色でふちどり、明るい線の中でも見えるように */
    .fe-clock .dial:focus-visible{ outline:2px solid var(--hand); outline-offset:-6px; }`,
  js:(root) => {
    // 始まる時刻（分）、していること、種類。24時間でひと回り
    const day = [
      [0, 'ねむる', 'sleep'], [270, '身じたく', 'rest'], [300, '朝の乳しぼり', 'milk'], [480, '朝ごはん', 'rest'],
      [540, '牛舎のそうじ', 'work'], [690, '昼の休み', 'rest'], [870, '牧草地の見回り', 'work'], [960, '夕方の乳しぼり', 'milk'],
      [1140, '夕ごはん', 'rest'], [1260, 'ねむる', 'sleep'],
    ];
    const LONG = { milk:.38, work:.2, rest:.11, sleep:.055 };   // 半径に対する、線の長さ
    const dial = root.querySelector('.dial'), svg = root.querySelector('svg'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const now = (m) => day.findLast(([from]) => from <= m), clock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
    let at = 330, cx, cy, R, first = true;

    const show = (m) => {
      at = (m + 1440) % 1440; const [, name] = now(at);
      svg.querySelector('.hand').setAttribute('transform', `rotate(${at / 4} ${cx} ${cy})`);
      svg.querySelector('.time').textContent = clock(at); svg.querySelector('.what').textContent = name;
      dial.setAttribute('aria-valuenow', at); dial.setAttribute('aria-valuetext', `${clock(at)}、${name}`);
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight; R = Math.min(W / 2 - 22, H / 2 - 24); cx = W - R - 22; cy = Math.max(H / 2, H - R - 30);
      const ray = (m) => {
        const kind = now(m)[2], a = (m + 2.5) / 720 * Math.PI, p = (r) => `${(cx + Math.sin(a) * r).toFixed(2)} ${(cy - Math.cos(a) * r).toFixed(2)}`;
        return `<path class="ray ${kind}" d="M${p(R)}L${p(R * (1 - LONG[kind]))}"/>`;
      };
      svg.innerHTML = Array.from({ length:288 }, (_, i) => ray(i * 5)).join('')
        + [0, 6, 12, 18].map((h) => { const a = h / 12 * Math.PI; return `<text class="hour" x="${cx + Math.sin(a) * (R + 12)}" y="${cy - Math.cos(a) * (R + 12) + 4}">${h}</text>`; }).join('')
        + `<g class="hand"><path class="rim" d="M${cx} ${cy - R * .6}V${cy - R - 1}"/><path d="M${cx} ${cy - R * .6}V${cy - R - 4}"/></g>`
        + `<text class="time" x="${cx}" y="${cy + 6}">0:00</text><text class="what" x="${cx}" y="${cy + 26}"></text>`;
      show(at);
    };
    const point = (e) => {
      const b = svg.getBoundingClientRect(), dx = e.clientX - b.left - cx, dy = e.clientY - b.top - cy; if (Math.hypot(dx, dy) < R * .3) return;   // まん中の字の上では、動かさない
      show(Math.round((Math.atan2(dx, -dy) / Math.PI * 720 + 1440) % 1440 / 10) * 10);
    };
    ['pointermove', 'pointerdown'].forEach((t) => dial.addEventListener(t, point));
    dial.addEventListener('keydown', (e) => {
      const d = { ArrowRight:10, ArrowUp:10, ArrowLeft:-10, ArrowDown:-10, PageUp:60, PageDown:-60 }[e.key]; if (!d) return;
      e.preventDefault(); show(at + d);
    });
    const ro = new ResizeObserver(() => {
      draw();
      if (first && !still){   // 0時から時計回りに、線がならんでいく
        svg.querySelectorAll('.ray').forEach((r, i) => r.animate([{ opacity:0 }, { opacity:1 }], { duration:400, delay:i * 4.5, fill:'backwards' }));
        svg.querySelectorAll('.hand, .time, .what').forEach((n) => n.animate([{ opacity:0 }, { opacity:1 }], { duration:500, delay:900, fill:'backwards' }));
      }
      first = false;
    });
    ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- 9. 絵の数で見せる ---------- */
WD.item({
  cls:'fe-leaf', h:H, name:'絵の数で見せる（アイソタイプ）', en:'isotype (pictogram chart)', tags:['数の実感','お知らせ'], hint:'大きさと比べる',
  desc:'同じ大きさの絵をならべて、<b>絵の数で量を伝える</b>グラフ。「1枚＝10本」のように、1つがいくつかを必ず書く。活動の報告や、子どもも読むお知らせに。絵を大きくして量を表すと、高さ4倍で広さは16倍になり、増えすぎに見える。',
  prompt:'植えたいちょうの本数を、絵の数で見せて。いちょうの葉の影1枚を10本として、2024年100本、2025年230本、2026年310本、2027年400本を、下から積み上げる。うすい緑の地に深い緑1色。「大きさで見せる」を押すと、葉が0.8秒で1枚に重なって大きくなり、高さ4倍の葉は広さが16倍で、増えすぎに見えると分かるようにして。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaisei+Tokumin:wght@400&display=swap&text=0123456789%E5%80%8D">`,
  html:`
    <h5><span></span><b></b></h5>
    <p></p>
    <svg role="img"></svg>
    <div class="ways"><button type="button">数で見せる</button><button type="button">大きさで見せる</button></div>`,
  css:`
    .fe-leaf{ --sage:#d5dfcf; --leaf:#1d4a33; --ink:#18271e; --warn:#a0341a; display:grid; grid-template-rows:84px minmax(0, 1fr) 45px; padding:13px 16px 0; background:var(--sage); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-leaf h5{ margin:0; font-size:12.5px; font-weight:500; line-height:18px; white-space:nowrap; }
    .fe-leaf h5 b{ display:block; margin-left:-2px; font:400 54px/54px "Kaisei Tokumin", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.03em; }
    .fe-leaf .wrong b{ color:var(--warn); }
    .fe-leaf p{ position:absolute; right:16px; top:58px; display:flex; align-items:center; gap:3px; margin:0; font-size:12.5px; font-weight:500; }
    .fe-leaf p svg{ width:17px; height:17px; }
    .fe-leaf svg{ display:block; width:100%; height:100%; min-height:0; overflow:visible; }
    .fe-leaf path{ fill:var(--leaf); }
    .fe-leaf text{ fill:var(--ink); font-size:12.5px; font-weight:500; font-variant-numeric:tabular-nums; }
    .fe-leaf .year{ fill:#4d5f52; font-size:12px; }
    .fe-leaf .ready :is(path, text){ transition:transform .8s cubic-bezier(.65, 0, .35, 1) var(--wait, 0s); }

    .fe-leaf .ways{ display:flex; gap:10px; margin:0 -8px; }
    .fe-leaf button{ padding:0 8px; border:0; background:none; color:#4d5f52; font-size:13px; font-weight:500; cursor:pointer; }
    .fe-leaf button[aria-pressed=true]{ color:var(--ink); font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .fe-leaf button:focus-visible{ outline:2px solid var(--leaf); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fe-leaf .ready :is(path, text){ transition:none; } }`,
  js:(root) => {
    const data = [[2024, 100], [2025, 230], [2026, 310], [2027, 400]], ONE = 10;   // 年と本数。葉1枚＝10本
    const LEAF = 'M9.1 20C9.7 17.6 9.8 15.6 9.6 13.6C7.6 10.6 4.2 8.8 .2 8.6C.2 5.8 1.3 3.5 3.1 2C3.7 2.4 4.2 2.2 4.6 1.2C6.2 .4 7.8 .2 9.2 .7C9.5 2.8 9.7 4.8 10 7C10.3 4.8 10.6 2.8 11 .7C12.4 .2 14 .5 15.4 1.3C15.8 2.2 16.3 2.4 16.9 2C18.7 3.5 19.8 5.8 19.8 8.6C15.8 8.8 12.4 10.6 10.5 13.6C10.3 15.8 10.5 17.8 11.2 19.6Z';   // 20×20 の中に描いた、いちょうの葉
    const $ = (q) => root.querySelector(q), chart = $('p + svg'), buttons = [...root.querySelectorAll('button')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let big = false, first = true;

    const place = () => {
      const W = chart.clientWidth, H = chart.clientHeight, base = H - 20;
      const fit = (n) => Math.min((W - 36) / 4 / n, (base - 20) * n / 40), across = [4, 5, 8].reduce((a, b) => (fit(b) > fit(a) ? b : a));   // across＝横にならべる枚数。葉がいちばん大きくなる数
      const most = (W - 36) / 4 / across, rise = Math.min(most * 1.2, (base - 20) / (40 / across)), step = Math.min(most, rise * 1.1), size = Math.min(step, rise) * .92;   // 葉の間：横 step・縦 rise
      const unit = Math.min((W - 42) / 10.4, (base - 20) / 4); let left = 0;                          // unit＝大きさで見せる時の、2024年の葉の大きさ
      data.forEach(([, n], k) => {
        const times = n / data[0][1], x = big ? left : k * (W - step * across) / 3, tall = big ? unit * times : Math.ceil(n / ONE / across) * rise; left += unit * times + (k ? 10 : 18);
        // ここが主役：葉の大きさは変えず、枚数だけで量を表す。大きさで表すと、横と縦の両方が増えてしまう
        chart.querySelectorAll(`.c${k}`).forEach((p, i) => {
          p.style.transform = big ? `translate(${x}px, ${base - tall}px) scale(${tall / 20})` : `translate(${x + (i % across) * step}px, ${base - (Math.floor(i / across) + 1) * rise}px) scale(${size / 20})`;
        });
        chart.querySelector(`.n${k}`).style.transform = `translate(${x}px, ${base - tall - 7}px)`; chart.querySelector(`.y${k}`).style.transform = `translate(${x}px, ${H - 3}px)`;
      });
    };
    const show = (b) => {
      big = b; $('h5').className = big ? 'wrong' : '';
      $('h5 span').textContent = big ? '高さを4倍にした葉は、広さが' : '3年で、植えたいちょうは'; $('h5 b').textContent = big ? '16倍' : '4倍';
      $('p').innerHTML = big ? '増えすぎに見える' : `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${LEAF}"/></svg>＝${ONE}本`;
      buttons.forEach((n, i) => n.setAttribute('aria-pressed', String(big === !!i)));
      chart.setAttribute('aria-label', `植えたいちょうの本数。${data.map(([y, n]) => `${y}年${n}本`).join('、')}`);
      if (first) return; place();
      if (!still) data.forEach((_, k) => chart.querySelector(`.n${k}`).animate([{ opacity:0, offset:.12 }, { opacity:0, offset:.75 }], 1100));   // 本数の字は、葉が動く間は消しておく
    };
    chart.innerHTML = data.map(([year, n], k) =>
      Array.from({ length:n / ONE }, (_, i) => `<path class="c${k}" d="${LEAF}" style="--wait:${(i / 40 * .2).toFixed(3)}s"/>`).join('')).join('')
      + data.map(([year, n], k) => `<text class="n${k}">${n}本</text><text class="year y${k}">${year}</text>`).join('');   // 字は葉の後に置き、いつも手前に出す
    buttons.forEach((b, i) => b.addEventListener('click', () => show(!!i)));
    show(false);
    const ro = new ResizeObserver(() => {
      place();
      if (first && !still)   // 開いた時に、下の葉から順にならべる
        data.forEach((_, k) => chart.querySelectorAll(`.c${k}, .n${k}`).forEach((p, i) => p.animate([{ opacity:0 }, { opacity:1 }], { duration:240, delay:150 + k * 120 + i * 18, fill:'backwards' })));
      first = false; chart.getBoundingClientRect(); chart.classList.add('ready');   // 最初の位置が決まってから、動きを付ける
    });
    ro.observe(chart);
    return () => ro.disconnect();
  },
}),

/* ---------- 10. 順位が入れかわる棒 ---------- */
WD.item({
  cls:'fe-race', h:H, name:'順位が入れかわる棒（バーチャートレース）', en:'bar chart race', tags:['順位','年の変化'], hint:'年をえらぶ',
  desc:'年が進むと棒がのび、<b>追いこした物が上へ入れかわる</b>グラフ。順位の逆転が見せ場になる。動画や発表の1場面に。動いている間は細かく読めないので、止めるボタンと、好きな年へ行けるつまみを必ず付ける。',
  prompt:'図書館で借りられた本の、分野ごとの順位を、2018年から2027年まで動く棒グラフにして。6つの分野を、線の上に名前と冊数をのせて上から順にならべ、線の長さで冊数を表す。追いこしたら0.45秒で上下を入れかえ、その間は下がる方をうすく。1位だけ字を大きくする。右下に年を大きく。1年は0.7秒で進み、「止める」と年のつまみを付けて。赤土色の地に、象牙色1色で。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@300;500&display=swap&text=0123456789,">`,
  html:`
    <h5>図書館で、1年に借りられた本（冊）</h5>
    <svg role="img"></svg>
    <div class="play"><button type="button">止める</button><input type="range" min="2018" max="2027" step="1" value="2018" aria-label="年"></div>`,
  css:`
    .fe-race{ --clay:#8a301d; --ivory:#f8ebd5; display:grid; grid-template-rows:auto minmax(0, 1fr) 45px; padding:13px 16px 0; background:var(--clay); color:var(--ivory); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-race h5{ margin:0; font-size:12.5px; font-weight:500; line-height:18px; }
    .fe-race svg{ display:block; width:100%; height:100%; min-height:0; overflow:visible; }
    .fe-race text{ fill:var(--ivory); }
    .fe-race .name{ font-size:13px; font-weight:700; }
    .fe-race .num{ font:500 14px "Big Shoulders Display", "Arial Narrow", sans-serif; text-anchor:end; letter-spacing:.02em; }
    .fe-race .year{ font:300 64px "Big Shoulders Display", "Arial Narrow", sans-serif; text-anchor:end; letter-spacing:-.02em; }
    .fe-race .bar{ fill:var(--ivory); }

    /* ここが主役：上下の入れかわりだけを transition にまかせ、線の長さと冊数は毎回そのまま書く */
    .fe-race .live .row{ transition:translate .45s cubic-bezier(.65, 0, .35, 1); }
    .fe-race .live .row *{ transition:scale .45s cubic-bezier(.65, 0, .35, 1); }

    .fe-race .play{ display:flex; align-items:center; gap:12px; margin-left:-8px; }
    .fe-race button{ min-width:72px; height:44px; padding:0 8px; border:0; background:none; color:inherit; font-size:13px; font-weight:700; text-align:left; cursor:pointer; }
    .fe-race input{ flex:1; min-width:0; height:44px; margin:0; appearance:none; background:linear-gradient(var(--ivory), var(--ivory)) center / 100% 1px no-repeat; cursor:pointer; touch-action:pan-y; }
    .fe-race input::-webkit-slider-thumb{ appearance:none; width:6px; height:22px; background:var(--ivory); }
    .fe-race input::-moz-range-thumb{ width:6px; height:22px; border:0; border-radius:0; background:var(--ivory); }
    .fe-race :is(button, input):focus-visible{ outline:2px solid var(--ivory); outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fe-race .live :is(.row, .row *){ transition:none; } }`,
  js:(root) => {
    const FROM = 2018, TO = 2027, MAX = 10600;
    const data = {   // 2018年から2027年までの、借りられた冊数（10冊きざみ）
      '小説':[920, 900, 880, 850, 830, 840, 820, 800, 790, 780], 'まんが':[410, 480, 560, 650, 740, 830, 900, 960, 1010, 1060], '料理':[520, 540, 560, 690, 760, 700, 650, 620, 600, 590],
      '旅行':[640, 660, 700, 300, 260, 340, 480, 610, 690, 740], '絵本':[480, 500, 530, 560, 600, 640, 690, 740, 800, 850], '科学':[300, 330, 350, 400, 440, 470, 500, 540, 570, 610],
    };
    const $ = (q) => root.querySelector(q), svg = $('svg'), button = $('button'), range = $('input'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let t = still ? TO : FROM, run = null, playing = false, W = 0, H = 0;

    svg.innerHTML = Object.keys(data).map((n) => `<g class="row"><rect class="bar" y="-1" height="2"/><text class="name" y="-7">${n}</text><g class="tip"><text class="num" y="-7"></text></g></g>`).join('') + '<text class="year"></text>';
    const rows = [...svg.querySelectorAll('.row')].map((el, i) => ({
      el, name:Object.keys(data)[i], values:Object.values(data)[i],
      bar:el.querySelector('.bar'), label:el.querySelector('.name'), tip:el.querySelector('.tip'), num:el.querySelector('.num'),
    }));

    const draw = () => {
      const i = Math.min(Math.floor(t - FROM), TO - FROM - 1), k = t - FROM - i, top = 55, step = (H - top - 6) / 5;
      rows.forEach((r) => { r.v = (r.values[i] + (r.values[i + 1] - r.values[i]) * k) * 10; });   // 年と年の間は、まっすぐつなぐ
      [...rows].sort((a, b) => b.v - a.v).forEach((r, rank) => {
        const big = rank === 0, x = r.v / MAX * W;
        if (rank > r.rank && !still) r.el.animate([{ opacity:1 }, { opacity:.12, offset:.2 }, { opacity:.12, offset:.65 }, { opacity:1 }], 450);   // 追いこされた行は、すれちがう間だけうすく
        r.rank = rank;
        r.el.style.translate = `0 ${big ? top - 4 : top + rank * step}px`; r.bar.setAttribute('width', x); r.bar.style.scale = `1 ${big ? 2.5 : .75}`;
        r.label.style.scale = big ? 2.4 : 1; r.num.style.scale = big ? 2.4 : 1; r.tip.setAttribute('transform', `translate(${x} 0)`); r.num.textContent = Math.round(r.v).toLocaleString('en-US');
      });
      const year = $('.year'), now = Math.round(t); year.textContent = now; year.setAttribute('x', W); year.setAttribute('y', H - 5); if (playing) range.value = now;
      svg.setAttribute('aria-label', `${now}年の順位。${[...rows].sort((a, b) => b.v - a.v).map((r) => r.name).join('、')}の順`);
    };
    const stop = () => { run?.cancel(); run = null; playing = false; button.textContent = t >= TO ? 'もう一度' : '進める'; };
    const go = async (to, ms, play) => {   // 今の年から to 年まで、ms かけて進む
      stop(); const from = t; playing = !!play; if (play) button.textContent = '止める'; else range.value = to;
      run = root.animate([], { duration:Math.max(ms, 1), fill:'forwards' });
      for (let me = run, p = 0; p < 1;){                   // 進みぐあい（0〜1）を毎回読んで、描き直す
        await new Promise(requestAnimationFrame); if (run !== me) return;
        p = run.effect.getComputedTiming().progress ?? 1; t = from + (to - from) * p; if (still && p < 1) t = Math.floor(t); draw();
      }
      stop();
    };
    button.addEventListener('click', () => {
      if (playing) return go(Math.round(t), 200);          // 止める時は、いちばん近い年にそろえる
      if (t >= TO) t = FROM;
      go(TO, (TO - t) * 700, true);
    });
    range.addEventListener('pointerdown', () => { if (playing) go(Math.round(t), 200); });   // つまみにさわったら、止める
    range.addEventListener('input', () => go(+range.value, still ? 0 : 400));
    let first = true;
    const ro = new ResizeObserver(() => { 
      W = svg.clientWidth; H = svg.clientHeight; draw(); if (!first) return; first = false;
      svg.getBoundingClientRect(); svg.classList.add('live');   // 最初の位置が決まってから、動きを付ける
      if (still){ range.value = t; stop(); } else go(TO, (TO - t) * 700, true);
    });
    ro.observe(svg);
    return () => { stop(); ro.disconnect(); };
  },
}),

/* ---------- 11. ネットワーク図 ---------- */
WD.item({
  cls:'fe-net', h:H, name:'つながりを、点と線で見せる（ネットワーク図）', en:'network graph (chord-style node-link diagram)', tags:['関係','つながり'], hint:'名前にさわる',
  desc:'人や物を点、関係を線にして、<b>「何と何がつながるか」を見せる</b>図。線が多いと読めなくなるので、1つを選ぶと、つながる相手だけが残るようにする。円にならべると名前が重ならない。材料の組み合わせ、文書どうしのつながりに。',
  prompt:'小料理屋の献立16品から、いっしょに使う材料の組み合わせを、ネットワーク図にして。20の材料を円にならべ、名前は放射状に。いっしょに使う材料どうしを、円の内側へ曲がる細い線でつなぎ、2品以上で組む線は太く。名前にさわると、つながる線だけ紅色で残り、左下に筆の字で材料の名前、右下に相手の数を出して。矢印キーでも選べるように。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Yuji+Syuku&display=swap&text=0123456789%E3%81%82%E3%81%84%E3%81%86%E3%81%8B%E3%81%8C%E3%81%8E%E3%81%91%E3%81%93%E3%81%94%E3%81%95%E3%81%97%E3%81%98%E3%81%9A%E3%81%9D%E3%81%9F%E3%81%A4%E3%81%A8%E3%81%AB%E3%81%AD%E3%81%B0%E3%81%B5%E3%81%B6%E3%81%BC%E3%81%BE%E3%81%BF%E3%82%86%E3%82%87%E3%82%8A%E3%82%8C%E3%82%93%E5%8D%B5%E5%A4%A7%E6%A0%B9%E7%B5%84%E8%82%89%E8%8F%9C%E9%9D%92">`,
  html:`
    <div class="wheel" role="slider" tabindex="0" aria-label="材料" aria-valuemin="0" aria-valuemax="20" aria-valuenow="0"><svg role="img" aria-label="20の材料を円にならべ、同じ料理に使う物どうしを線でつないだ図"></svg></div>
    <h5></h5>
    <p></p>`,
  css:`
    .fe-net{ --rice:#e9e3e4; --ink:#2b2226; --beni:#a30f38; background:var(--rice); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-net .wheel{ position:absolute; inset:0; cursor:pointer; touch-action:pan-y; -webkit-tap-highlight-color:transparent; }
    .fe-net svg{ display:block; width:100%; height:100%; }
    .fe-net h5{ position:absolute; left:15px; bottom:12px; margin:0; font:400 38px/1 "Yuji Syuku", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; white-space:nowrap; pointer-events:none; }
    .fe-net .long{ font-size:29px; }
    .fe-net p{ position:absolute; right:16px; bottom:13px; margin:0; font-size:12px; font-weight:500; line-height:1.4; text-align:right; pointer-events:none; }
    .fe-net text{ fill:var(--ink); font-size:12px; font-weight:500; dominant-baseline:central; }
    .fe-net circle{ fill:var(--ink); }
    .fe-net path{ fill:none; stroke:var(--ink); stroke-width:.7; opacity:.62; }
    .fe-net .twice{ stroke-width:1.7; }
    .fe-net :is(path, text, circle){ transition:opacity .25s, stroke .25s; }

    /* ここが主役：1つを選んだら、つながらない線と名前を引かせる。線を消すだけで、読める図になる */
    .fe-net .pick :is(path, text, circle){ opacity:.09; }
    .fe-net .pick :is(text, circle){ opacity:.32; }
    .fe-net .pick .on{ opacity:1; }
    .fe-net .pick path.on{ stroke:var(--beni); stroke-width:1.1; }
    .fe-net .pick path.on.twice{ stroke-width:2.4; }
    .fe-net .pick .me{ fill:var(--beni); font-weight:700; }
    .fe-net .wheel:focus-visible{ outline:2px solid var(--beni); outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fe-net :is(path, text, circle){ transition:none; } }`,
  js:(root) => {
    const menu = {   // 料理と、使う材料。ここから、つながりを数える
      '湯どうふ':'とうふ ねぎ しょうが ゆず', 'さばのみそ煮':'さば みそ しょうが', 'なめろう':'あじ みそ ねぎ しょうが しそ', 'きんぴら':'ごぼう にんじん ごま', '筑前煮':'とり肉 れんこん ごぼう にんじん しいたけ',
      'ぶた汁':'ぶた肉 大根 にんじん ごぼう ねぎ みそ', 'いか大根':'いか 大根 しょうが', '茶わんむし':'卵 とり肉 しいたけ みつば', '白あえ':'とうふ 青菜 にんじん ごま', 'ふろふき大根':'大根 みそ ゆず',
      'いかの刺身':'いか しそ しょうが', 'つくね':'とり肉 ねぎ しそ れんこん', 'だし巻き卵':'卵 大根 しそ', '肉どうふ':'とうふ ぶた肉 ねぎ しいたけ', 'ごまあえ':'青菜 ごま', 'かきたま汁':'卵 みつば しょうが',
    };
    // 円にならべる順。上と下に短い名前、左右に長い名前を置くと、円を大きくできる
    const names = ['みそ', 'さば', 'あじ', 'いか', 'しょうが', 'しそ', 'みつば', 'しいたけ', 'とり肉', '卵', 'ごま', '青菜', 'ゆず', 'れんこん', 'ごぼう', 'にんじん', 'ぶた肉', 'とうふ', '大根', 'ねぎ'], N = names.length;
    const pairs = new Map(), used = names.map(() => 0);
    Object.values(menu).forEach((line) => {
      const list = line.split(' ').map((n) => names.indexOf(n)).sort((a, b) => a - b);
      list.forEach((a, i) => { used[a]++; list.slice(i + 1).forEach((b) => { const key = `${a}-${b}`; pairs.set(key, (pairs.get(key) || 0) + 1); }); });
    });
    const links = [...pairs].map(([key, n]) => [...key.split('-').map(Number), n]);   // [材料, 材料, いっしょに使う料理の数]
    const $ = (q) => root.querySelector(q), svg = $('svg'), wheel = $('.wheel');
    let cx, cy, R, first = true;

    const pick = (i) => {   // i 番の材料を選ぶ。-1 なら全部を見せる
      const mates = links.filter(([a, b]) => a === i || b === i).length;
      $('h5').textContent = i < 0 ? `${links.length}組` : names[i]; $('h5').className = i >= 0 && names[i].length > 3 ? 'long' : '';
      $('p').textContent = i < 0 ? `${Object.keys(menu).length}の料理で使う、組み合わせ` : `${mates}の材料と組む`;
      wheel.setAttribute('aria-valuenow', i + 1); wheel.setAttribute('aria-valuetext', i < 0 ? '全部の材料' : `${names[i]}。${mates}の材料といっしょに使う`);
      svg.classList.toggle('pick', i >= 0);
      const near = new Set([i]);
      svg.querySelectorAll('path').forEach((p, k) => { const [a, b] = links[k], on = a === i || b === i; p.classList.toggle('on', on); if (on) near.add(a).add(b); });
      svg.querySelectorAll('g').forEach((g, k) => { [...g.children].forEach((n) => { n.classList.toggle('on', near.has(k)); n.classList.toggle('me', k === i); }); });
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight; R = Math.min(W / 2 - 66, (H - 116) / 2); cx = Math.min(W - R - 64, W * .62); cy = Math.max(R + 42, (H - 50) / 2);   // 名前の分を、まわりに空ける
      const at = (i, r) => { const a = (i / N - .25) * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
      svg.innerHTML = links.map(([a, b, n]) => {
        const far = Math.min(b - a, N - b + a) / (N / 2), [x1, y1] = at(a, R), [x2, y2] = at(b, R), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, k = .25 + far * .7;   // はなれた2つほど、線を中心の近くへ引きこむ
        return `<path class="${n > 1 ? 'twice' : ''}" d="M${x1} ${y1}Q${mx + (cx - mx) * k} ${my + (cy - my) * k} ${x2} ${y2}"/>`;
      }).join('') + names.map((n, i) => {
        const deg = i / N * 360 - 90, flip = deg > 90 && deg < 270, [x, y] = at(i, R);
        return `<g><circle cx="${x}" cy="${y}" r="${1.4 + used[i] * .35}"/><text transform="translate(${cx} ${cy}) rotate(${deg + (flip ? 180 : 0)})" x="${(R + 8) * (flip ? -1 : 1)}" text-anchor="${flip ? 'end' : 'start'}">${n}</text></g>`;
      }).join('');
    };
    let now = -1; const choose = (i) => { if (i !== now) pick(now = i); };
    const point = (e) => {
      const b = svg.getBoundingClientRect(), dx = e.clientX - b.left - cx, dy = e.clientY - b.top - cy, far = Math.hypot(dx, dy);
      if (far > R * .45) choose(far > R + 62 ? -1 : (Math.round((Math.atan2(dy, dx) / Math.PI / 2 + .25) * N) + N) % N);   // まん中では変えない。円の外なら、全部にもどす
    };
    ['pointermove', 'pointerdown'].forEach((t) => wheel.addEventListener(t, point));
    wheel.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') choose(-1); });
    wheel.addEventListener('blur', () => choose(-1));
    wheel.addEventListener('keydown', (e) => {
      const d = { ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1 }[e.key]; if (e.key === 'Escape') return choose(-1); if (!d) return;
      e.preventDefault(); choose(now < 0 && d < 0 ? N - 1 : (now + d + N) % N);
    });
    pick(-1);
    const ro = new ResizeObserver(() => {
      draw(); pick(now);
      if (first && !matchMedia('(prefers-reduced-motion: reduce)').matches)   // 開いた時に、線を1本ずつ引く
        svg.querySelectorAll('path').forEach((p, i) => {
          p.setAttribute('pathLength', 1);
          p.animate([{ strokeDasharray:'1 1', strokeDashoffset:1 }, { strokeDasharray:'1 1', strokeDashoffset:0 }], { duration:600, delay:100 + i * 9, easing:'cubic-bezier(.65, 0, .35, 1)', fill:'backwards' });
        });
      first = false;
    });
    ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- 12. 中から外へ分かれる輪 ---------- */
WD.item({
  cls:'fe-sun', h:H, name:'中から外へ分かれる輪（サンバースト）', en:'sunburst chart', tags:['内わけ','階層'], hint:'輪を押す',
  desc:'まん中から外へ、<b>大きな分け方から細かい分け方へ</b>と輪を重ねる図。どれが多いか、その中身は何かを続けて見られる。押した所を広げ、まん中を押すともどる形にすると、外の細い部分も読める。4段より深いと、外が細くなりすぎる。',
  prompt:'登山の荷物9.2kgの内わけを、サンバーストにして。内側の輪は「寝る・食べる・着る・小物」、その外に道具、さらに外に部品。名前は、入る所にだけ輪に沿って書く。まん中に重さを細い大きな数字で、まわりに0.1kgごとの細い目もり。輪にさわると、その名前と重さ、全体の何%かを出す。中身がある所を押すと、0.65秒で広がって1周になり、まん中を押すと1つ上へもどる。青灰の地に、砂の色を4段で。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Outfit:wght@200&display=swap&text=0123456789.kg%25">`,
  html:`
    <h5>登山の荷物</h5>
    <svg tabindex="0" role="group" aria-label="荷物の内わけ。左右の矢印キーで選び、Enter で中へ入る"></svg>
    <button type="button" class="hub"><b></b><span></span></button>
    <p aria-live="polite"></p>`,
  css:`
    .fe-sun{ --slate:#26313a; --sand:#efe0c4; background:var(--slate); color:var(--sand); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-sun h5{ position:absolute; left:15px; top:12px; margin:0; font-size:12.5px; font-weight:500; line-height:18px; }
    .fe-sun .big{ font-size:27px; line-height:36px; letter-spacing:-.02em; }
    .fe-sun p{ position:absolute; left:15px; bottom:11px; margin:0; font-size:12px; font-weight:500; line-height:1.4; pointer-events:none; }
    .fe-sun p b{ display:block; font:200 30px/1 Outfit, "Helvetica Neue", sans-serif; letter-spacing:-.04em; }
    .fe-sun svg{ display:block; width:100%; height:100%; -webkit-tap-highlight-color:transparent; }
    .fe-sun svg:focus{ outline:0; }
    .fe-sun svg:focus-visible{ outline:2px solid var(--sand); outline-offset:-4px; }
    .fe-sun .arc{ stroke:var(--slate); stroke-width:1.25; transition:opacity .2s; }
    .fe-sun .ticks{ fill:none; stroke:#9fa6a6; }
    .fe-sun .more{ cursor:pointer; }
    .fe-sun .look .arc:not(.on){ opacity:.62; }
    .fe-sun text{ font-size:12px; font-weight:700; text-anchor:middle; pointer-events:none; }
    .fe-sun .hub{ position:absolute; translate:-50% -50%; display:grid; place-content:center; padding:0; border:0; border-radius:50%; background:none; color:inherit; text-align:center; -webkit-tap-highlight-color:transparent; }
    .fe-sun .hub b{ font:200 54px/50px Outfit, "Helvetica Neue", sans-serif; letter-spacing:-.05em; }
    .fe-sun .hub small{ margin-left:3px; font-size:19px; letter-spacing:0; }
    .fe-sun .hub span{ font-size:12.5px; font-weight:500; }
    .fe-sun .hub i{ margin-top:3px; font-size:12px; font-style:normal; text-decoration:underline; text-underline-offset:4px; }
    .fe-sun .hub.back{ cursor:pointer; }
    .fe-sun .hub:focus-visible{ outline:2px solid var(--sand); outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fe-sun .arc{ transition:none; } }`,
  js:(root) => {
    const pack = ['荷物ぜんぶ', [   // 名前と、重さ（kg）か、中身の一覧
      ['寝る', [['テント', [['本体', .9], ['骨組み', .5], ['くい', .3]]], ['寝ぶくろ', 1.1], ['マット', .6]]],
      ['食べる', [['水', [['飲み水', 1.5], ['料理の水', .5]]], ['食料', [['ごはん', .5], ['行動食', .2]]], ['こんろ', .3]]],
      ['着る', [['防寒着', .7], ['雨具', .6], ['着がえ', .5]]],
      ['小物', [['ライト', .4], ['薬', .3], ['電池', .3]]],
    ]];
    const TONES = ['#efe0c4', '#d3b88f', '#a98a66', '#74675a'], RINGS = [.5, .67, .83, .945];   // 輪の境目（いちばん外を1とする）
    const $ = (q) => root.querySelector(q), svg = $('svg'), hub = $('.hub'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = [];
    const build = ([name, body], depth, from, up, tone) => {   // 重さを足しながら、始まりと終わりの位置（0〜1周）を決める
      const n = { name, depth, up, tone, kids:[], from }; nodes.push(n);
      if (Array.isArray(body)){ let at = from; body.forEach((b, i) => { const k = build(b, depth + 1, at, n, depth ? tone : i); n.kids.push(k); at += k.kg; }); n.kg = at - from; } else n.kg = body;
      return n;
    };
    const top = build(pack, 0, 0, null, 0), kg = (n) => (Math.round(n.kg * 10) / 10).toFixed(1);
    let open = top, on = null, mouse = [0, 0], held = null, view = { a:0, b:top.kg, d:0 }, run = null, cx, cy, R, first = true;

    svg.innerHTML = nodes.slice(1).map((n, i) => `<path class="arc${n.kids.length ? ' more' : ''}" fill="${TONES[n.tone]}"/>`
      + `<path id="fe-sun-${i}" fill="none"/><text fill="${n.tone > 2 ? '#fff6e6' : '#1c252c'}"><textPath href="#fe-sun-${i}" startOffset="50%">${n.name}</textPath></text>`).join('') + '<path class="ticks"/>';
    const arcs = [...svg.querySelectorAll('.arc')]; nodes.slice(1).forEach((n, i) => { n.arc = arcs[i]; n.line = n.arc.nextElementSibling; n.text = n.line.nextElementSibling; });

    const radius = (d) => { const i = Math.max(0, Math.min(3, d)), k = Math.floor(i); return (RINGS[k] + ((RINGS[k + 1] ?? 1) - RINGS[k]) * (i - k)) * R; };
    const draw = () => {
      const p = (t, r) => { const a = t * Math.PI * 2; return `${(cx + Math.sin(a) * r).toFixed(2)} ${(cy - Math.cos(a) * r).toFixed(2)}`; };
      nodes.slice(1).forEach((n) => {
        const clamp = (v) => Math.max(0, Math.min(1, (v - view.a) / (view.b - view.a))), a = clamp(n.from), b = Math.min(clamp(n.from + n.kg), a + .9999);
        const r1 = radius(n.depth - 1 - view.d), r2 = radius(n.depth - view.d), big = b - a > .5 ? 1 : 0, show = b - a > .001 && r2 - r1 > .5;
        n.arc.setAttribute('d', show ? `M${p(a, r1)}L${p(a, r2)}A${r2} ${r2} 0 ${big} 1 ${p(b, r2)}L${p(b, r1)}A${r1} ${r1} 0 ${big} 0 ${p(a, r1)}Z` : '');
        const mid = (a + b) / 2, under = mid > .25 && mid < .75, r = (r1 + r2) / 2 + (under ? 4.3 : -4.3), long = (b - a) * Math.PI * 2 * r;
        const fits = show && r2 - r1 > 14.5 && long > n.name.length * 12 + 4;   // 名前が入る所にだけ書く
        n.line.setAttribute('d', !fits ? '' : under ? `M${p(b, r)}A${r} ${r} 0 ${big} 0 ${p(a, r)}` : `M${p(a, r)}A${r} ${r} 0 ${big} 1 ${p(b, r)}`); n.text.style.display = fits ? '' : 'none';
      });
      const marks = Array.from({ length:Math.round(top.kg * 10) }, (_, i) => [(i / 10 - view.a) / (view.b - view.a), i % 10]).filter(([t]) => t > -.0001 && t < .9999);
      $('.ticks').setAttribute('d', marks.map(([t, i]) => `M${p(t, R * (i ? .975 : .958))}L${p(t, R)}`).join(''));   // まわりの目もり。1本＝0.1kg
    };
    const tell = () => {
      const n = on || open;
      hub.innerHTML = `<b>${kg(n)}<small>kg</small></b><span>${n.name}</span>${open === top ? '' : '<i>もどる</i>'}`; hub.classList.toggle('back', open !== top);
      hub.setAttribute('aria-label', open === top ? `${n.name} ${kg(n)}kg` : `${open.name}。押すと、${open.up.name}へもどる`); hub.setAttribute('aria-disabled', String(open === top));
      $('p').innerHTML = n === top ? '1目もり<br>0.1kg' : `全体の<b>${Math.round(n.kg / top.kg * 100)}%</b>`;
      svg.classList.toggle('look', !!on); nodes.slice(1).forEach((k) => { let q = k; while (q && q !== on) q = q.up; k.arc.classList.toggle('on', !!q); });
    };
    const look = (n) => { if (n !== on){ on = n; tell(); } };

    // ここが主役：選んだ物の始まりと終わりを、0〜1周まで広げていく。どこから来たかが、目で追える
    const enter = async (n) => {
      if (!n) return; const back = open, from = { ...view }, to = { a:n.from, b:n.from + n.kg, d:n.depth }; open = n; on = null; held = mouse; tell(); run?.cancel();
      if (still || n === back){ view = to; return draw(); }
      const me = run = root.animate([], { duration:650, easing:'cubic-bezier(.65, 0, .35, 1)', fill:'forwards' });
      for (let k = 0; k < 1;){
        await new Promise(requestAnimationFrame); if (run !== me) return;
        k = me.effect.getComputedTiming().progress ?? 1; Object.keys(to).forEach((q) => { view[q] = from[q] + (to[q] - from[q]) * k; }); draw();
      }
    };
    nodes.slice(1).forEach((n) => {
      n.arc.addEventListener('pointerenter', () => { if (!held) look(n); });
      n.arc.addEventListener('click', () => (n.kids.length ? enter(n) : look(n)));
    });
    ['pointerdown', 'pointermove'].forEach((t) => root.addEventListener(t, (e) => {   // 中へ入った後は、マウスが本当に動くまで、乗せた時の反応を止める
      mouse = [e.clientX, e.clientY];
      if (!held || t === 'pointermove' && Math.hypot(mouse[0] - held[0], mouse[1] - held[1]) < 3) return;
      held = null; const n = nodes.find((k) => k.arc && k.arc === e.target); if (n) look(n);
    }));
    svg.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') look(null); });
    hub.addEventListener('click', () => enter(open.up));
    svg.addEventListener('blur', () => look(null));
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && open.up) return enter(open.up);
      if (e.target !== svg) return; const ring = open.kids, i = ring.indexOf(on), d = { ArrowRight:1, ArrowLeft:-1 }[e.key];
      if (d){ e.preventDefault(); look(ring[i < 0 ? (d > 0 ? 0 : ring.length - 1) : (i + d + ring.length) % ring.length]); }
      if (e.key === 'Enter' && on?.kids.length){ e.preventDefault(); enter(on); }
    });
    tell();
    const ro = new ResizeObserver(() => {
      const W = svg.clientWidth, H = svg.clientHeight, tall = H > W + 50; R = Math.min(W / 2 - 8, H / 2 - 8); cx = W - R - 8; cy = H - R - (tall ? 34 : 8); $('h5').className = tall || W - R * 2 > 170 ? 'big' : '';
      hub.style.cssText = `left:${cx}px; top:${cy}px; width:${R * RINGS[0] * 2 - 4}px; height:${R * RINGS[0] * 2 - 4}px`; draw();
      if (first && !still) svg.animate([{ clipPath:`circle(${R * RINGS[0]}px at ${cx}px ${cy}px)` }, { clipPath:`circle(${R + 4}px at ${cx}px ${cy}px)` }],
        { duration:900, delay:150, easing:'cubic-bezier(.2, .7, .1, 1)', fill:'backwards' });   // 中から外へ、輪が広がる
      first = false;
    });
    ro.observe(svg);
    return () => { run?.cancel(); run = null; ro.disconnect(); };
  },
}),

] });
})();
