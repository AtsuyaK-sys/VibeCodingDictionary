/* dataviz — 2026年12月29日の拡充で足す項目（試作）。入れ方は data/nx-core.js の先頭。見本は WD（data/web-design-core.js）で、画面とコードを1つの元から作る */
(function(){
const SEEN = '2026年12月29日';   // 出典を確かめた日

/* ==================== 前からある項目・表の出典 ==================== */
NX.cite({
  'Webサービスでよく見る指標（KPI）':{ source:[['Google アナリティクス ヘルプ（エンゲージメント率と直帰率）', 'https://support.google.com/analytics/answer/12195621?hl=ja']], checked:SEEN },
  'グラフライブラリの比較':{ source:[['ApexCharts のライセンス（英語）', 'https://apexcharts.com/license/']], checked:SEEN },
  'BI・ノーコードのツール':{ source:[['Google Cloud：Looker Studio is Data Studio（英語）', 'https://cloud.google.com/blog/products/data-analytics/looker-studio-is-data-studio']], checked:SEEN },
  'ライセンス':{ source:[['ApexCharts のライセンス（英語）', 'https://apexcharts.com/license/']], checked:SEEN },
});

NX.add('rules', { before:'よくある間違いと直し方', title:'同じ数でも、見せ方で伝わり方が変わる', note:'注の書き方、枠の形、言葉の見せ方、見こみの見せ方。つまみやボタンで、変える前と後を見くらべられます。数・店・町は、すべて作り話です。', items:[

/* ---------- 図の中に注を書く ---------- */
WD.item({
  cls:'nx-dataviz-note', h:300, name:'なぜ動いたかを、線の横に書く（注つきの折れ線）', en:'annotated line chart', tags:['注釈','伝え方'], hint:'注を消してみる',
  desc:'折れ線の山や谷に、<b>理由を短い文で、点のすぐ横に書く</b>。注が無い図は「上がって下がった」しか伝わらない。注は3つまで、1つ15字くらい。点から細い線を引いて結び、いちばん言いたい注だけ大きくする。日付と数字も入れると、図だけを切り取られても意味が通じる。',
  prompt:'パン屋の1日の客の数（7時〜19時）を折れ線にして、理由を図の中に書きこんで。注は3つ：「8時 通学の列」「12時半 焼きたての2回目」「17時 雨で止まる」。点から細い縦の線をのばして、注の頭につなぐ。12時半の注だけを大きな明朝にして、主役に。「注を消す」を押すと、注だけが消えて、線だけになるように。せまい画面でも、注どうしが重ならないように置いて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500&display=swap&text=焼きたての2回目。通学の列雨で止まる">`,
  html:`
    <svg role="img"></svg>
    <button type="button" aria-pressed="true">注を消す</button>`,
  css:`
    .nx-dataviz-note{ --ground:#c8dbe6; --ink:#0f2c3b; --soft:#3c5a69; --main:#a32414; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-note svg{ position:absolute; inset:0; display:block; width:100%; height:100%; }
    .nx-dataviz-note text{ fill:var(--soft); font-size:12px; font-weight:500; }
    .nx-dataviz-note path{ fill:none; stroke:var(--ink); }
    .nx-dataviz-note .line{ stroke-width:1.6; stroke-linejoin:round; }
    .nx-dataviz-note .lead{ stroke-width:.8; }
    .nx-dataviz-note .note{ transition:opacity .35s; }
    .nx-dataviz-note .note text{ fill:var(--ink); font:500 14px "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .nx-dataviz-note .note .time{ font:700 12px "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }

    /* ここが主役：いちばん言いたい注だけを、大きく、色を付けて */
    .nx-dataviz-note .hero text{ fill:var(--main); font-size:clamp(25px, 8.8cqw, 36px); letter-spacing:-.05em; }
    .nx-dataviz-note .hero circle{ fill:var(--main); }
    .nx-dataviz-note .hero path{ stroke:var(--main); }
    .nx-dataviz-note .hero .time{ font-size:13px; letter-spacing:0; }
    .nx-dataviz-note.bare .note{ opacity:0; }

    .nx-dataviz-note button{ position:absolute; right:8px; bottom:0; height:44px; padding:0 8px; border:0; background:none; color:var(--ink); font-size:13px; font-weight:500; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:5px; cursor:pointer; }
    .nx-dataviz-note button:focus-visible{ outline:2px solid var(--main); outline-offset:-6px; }
    @media (prefers-reduced-motion:reduce){ .nx-dataviz-note .note{ transition:none; } }`,
  js:(root) => {
    const guests = [6, 14, 38, 46, 30, 18, 15, 14, 18, 27, 48, 66, 58, 36, 24, 20, 22, 26, 34, 41, 22, 9, 7, 6, 4];   // 7時から30分ごとの客の数（例の数）
    const notes = [{ i:3, time:'8時半', text:'通学の列', up:26 }, { i:11, time:'12時半', text:'焼きたての2回目。', up:34, hero:true }, { i:20, time:'17時', text:'雨で止まる', up:52 }];
    const svg = root.querySelector('svg'), button = root.querySelector('button');
    svg.setAttribute('aria-label', 'パン屋の客の数、7時から19時。8時半に通学の列で46人。12時半は2回目の焼きたてで66人、1日でいちばん多い。17時は雨で22人にへった');
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, x = (i) => 18 + i / 24 * (W - 36), y = (v) => H - 68 - v / 66 * (H - 190);
      svg.innerHTML = `<text x="18" y="24">パン屋の客の数（30分ごと）</text><path d="M18 ${H - 62.5}H${W - 18}" stroke-width=".8"/>` + [7, 10, 13, 16, 19].map((t, i) => `<text x="${x(i * 6)}" y="${H - 46}" text-anchor="${i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}">${t}時</text>`).join('')
        + `<path class="line" d="M${guests.map((v, i) => `${x(i)} ${y(v)}`).join('L')}"/>`
        + notes.map((n) => {
          const px = x(n.i), py = y(guests[n.i]), top = py - n.up, end = n.i > 15, left = n.hero ? Math.min(px, W - 18 - Math.max(25, Math.min(W * .088, 36)) * 8.1) : px;   // 右にはみ出す時は、左へずらす
          return `<g class="note${n.hero ? ' hero' : ''}"><path class="lead" d="M${px} ${py}V${top}"/><circle cx="${px}" cy="${py}" r="4"/><text class="time" x="${end ? px + 4 : left}" y="${top - (n.hero ? 41 : 21)}" text-anchor="${end ? 'middle' : 'start'}">${n.time}</text><text x="${end ? px + 4 : left}" y="${top - 6}" text-anchor="${end ? 'middle' : 'start'}">${n.text}</text></g>`;
        }).join('');
    };
    button.addEventListener('click', () => { const bare = root.classList.toggle('bare'); button.textContent = bare ? '注を書く' : '注を消す'; button.setAttribute('aria-pressed', String(!bare)); });
    const ro = new ResizeObserver(draw); ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- 縦と横の比 ---------- */
WD.item({
  cls:'nx-dataviz-aspect', h:300, name:'同じ数でも、縦長にすると急に見える（図の縦横の比）', en:'aspect ratio of a chart', tags:['見せ方','ごまかし'], hint:'つまみを動かす',
  desc:'折れ線は、数が同じでも<b>枠の形で印象が変わる</b>。縦長では急な坂に、横長ではなだらかに見える。多くの線のかたむきが45度くらいになる比にすると、変化を読み取りやすい。何枚も並べる時は、全部を同じ比にする。人の図を見る時は、まず枠の形と、軸の数字を見る。',
  prompt:'同じ12か月の売上の折れ線を、枠の縦横の比だけ変えて見くらべるページを作って。つまみで「縦長 1:2」から「横長 4:1」まで動かすと、枠が形を変え、線のかたむきの角度を大きな数字で出す。題は、角度が60度より大きい時は「急に伸びた」、30度より小さい時は「ほとんど変わらない」、その間は「おだやかに伸びた」。数の表は変えない。白い地に黒い線だけで。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@125,300&display=swap&text=0123456789°">`,
  html:`
    <h5><b></b><span></span></h5>
    <svg role="img"></svg>
    <label>縦長<input type="range" min="0" max="100" value="12" aria-label="枠の縦横の比">横長</label>`,
  css:`
    .nx-dataviz-aspect{ --ground:#f4f5f6; --ink:#0d0e10; --soft:#575b61; display:grid; grid-template-columns:minmax(0, 1fr); grid-template-rows:minmax(0, 1fr) 45px; padding:14px 16px 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-aspect h5{ position:absolute; right:16px; top:12px; margin:0; font-size:14px; font-weight:700; line-height:1.5; text-align:right; }
    .nx-dataviz-aspect h5 b{ display:block; font:300 58px/58px Archivo, "Arial", sans-serif; font-stretch:125%; letter-spacing:-.06em; }
    .nx-dataviz-aspect svg{ display:block; width:100%; height:100%; min-height:0; }
    .nx-dataviz-aspect .frame{ fill:none; stroke:var(--ink); stroke-width:.7; }
    .nx-dataviz-aspect .line{ fill:none; stroke:var(--ink); stroke-width:2.2; stroke-linejoin:round; }
    .nx-dataviz-aspect text{ fill:var(--soft); font-size:12px; font-weight:500; }
    .nx-dataviz-aspect label{ display:flex; align-items:center; gap:10px; border-top:1px solid #cdd0d4; font-size:13px; font-weight:500; white-space:nowrap; }
    .nx-dataviz-aspect input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--ink); cursor:pointer; }
    .nx-dataviz-aspect input:focus-visible{ outline:2px solid var(--ink); outline-offset:-6px; }`,
  js:(root) => {
    const sales = [30, 33, 31, 38, 41, 40, 47, 52, 50, 58, 63, 70];   // 12か月の売上（例の数）
    const svg = root.querySelector('svg'), range = root.querySelector('input');
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, k = range.value / 100;
      const w = 70 + (W - 72) * k, h = (H - 22) * (1 - k * .72) , top = H - 20 - h;   // 左の下の角をそろえて、枠の形だけを変える
      const p = sales.map((v, i) => [1 + w * i / 11, top + h - (v - 20) / 55 * h]);
      const angle = Math.round(Math.atan2(p[0][1] - p[11][1], p[11][0] - p[0][0]) * 180 / Math.PI), word = angle > 60 ? '急に伸びた' : angle < 30 ? 'ほとんど変わらない' : 'おだやかに伸びた';
      svg.innerHTML = `<rect class="frame" x="1" y="${top}" width="${w}" height="${h}"/><path class="line" d="M${p.join('L')}"/><text x="1" y="${H - 4}">1月</text><text x="${w}" y="${H - 4}" text-anchor="end">12月</text>`;
      root.querySelector('h5 b').textContent = `${angle}°`; root.querySelector('h5 span').textContent = word;
      svg.setAttribute('aria-label', `1月30から12月70まで、同じ数の折れ線。線のかたむきは${angle}度で、${word}ように見える`);
      range.setAttribute('aria-valuetext', `かたむき${angle}度。${word}`);
    };
    range.addEventListener('input', draw);
    const ro = new ResizeObserver(draw); ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- ワードクラウドと順位 ---------- */
WD.item({
  cls:'nx-dataviz-words', h:300, name:'ワードクラウドを、順位の表にほどく', en:'word cloud vs ranked list', tags:['言葉','くらべる'], hint:'ならべ方を選ぶ',
  desc:'よく出た言葉ほど大きく書くのが<b>ワードクラウド</b>。雰囲気は伝わるが、長い言葉ほど大きく見え、2位と3位の差は読めない。伝えたいのが順位や数なら、<b>同じ言葉を多い順に並べて、数をそえる</b>。発表の表紙には雲、報告には順位、と使い分ける。アンケートの自由な感想に。',
  prompt:'宿の感想によく出た言葉8つを、ワードクラウドで見せて。大きさは出た回数に比例、明朝体、深いなす色の地に、うすい金色の字。「順位」を押すと、同じ字が1つずつ動いて、多い順の表（言葉・細い線・回数）に組みかわるように。動きは0.9秒、1字ずつ少しずらして。言葉の大きさの元になった回数は、順位の時にだけ出す。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500&display=swap&text=静か湯朝ごはん坂道星空畳の香り古い本雪0123456789">`,
  html:`
    <div class="cloud" role="img"></div>
    <div class="way"><button type="button" value="cloud">雲</button><button type="button" value="rank">順位</button></div>`,
  css:`
    .nx-dataviz-words{ --ground:#33233d; --gold:#eedcae; --dim:#b9a6bd; background:var(--ground); color:var(--gold); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; font-weight:500; }
    .nx-dataviz-words .cloud{ position:absolute; inset:14px 16px 50px; }

    /* ここが主役：言葉は、場所と大きさだけを変えて動く */
    .nx-dataviz-words p{ position:absolute; left:0; top:0; margin:0; font-size:20px; line-height:1; white-space:nowrap; transform-origin:0 0; transition:transform .9s calc(var(--i) * 35ms) cubic-bezier(.65, 0, .35, 1); }
    .nx-dataviz-words i{ position:absolute; right:0; top:0; left:8em; display:flex; align-items:center; gap:10px; font-size:14px; font-style:normal; line-height:20px; opacity:0; transition:opacity .4s; }
    .nx-dataviz-words i u{ display:block; height:1px; background:var(--gold); }
    .nx-dataviz-words .rank i{ opacity:1; transition-delay:.7s; }

    .nx-dataviz-words .way{ position:absolute; left:8px; bottom:0; display:flex; gap:4px; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-words button{ min-width:44px; height:44px; padding:0 8px; border:0; background:none; color:var(--dim); font-size:13px; font-weight:500; cursor:pointer; }
    .nx-dataviz-words button[aria-pressed=true]{ color:var(--gold); text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-dataviz-words button:focus-visible{ outline:2px solid var(--gold); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .nx-dataviz-words :is(p, i){ transition:none !important; } }`,
  js:(root) => {
    // 言葉、出た回数（例の数）、雲の時の左の上の場所（枠の幅・高さを1とする）
    const words = [['静か', 86, .02, .2], ['湯', 64, .67, .02], ['朝ごはん', 48, .3, .7], ['星空', 37, .64, .42], ['畳の香り', 30, .03, .02], ['坂道', 22, .04, .62], ['古い本', 16, .72, .92], ['雪', 12, .57, .1]];
    const box = root.querySelector('.cloud'), buttons = [...root.querySelectorAll('button')];
    box.setAttribute('aria-label', '宿の感想によく出た言葉。' + words.map(([w, n]) => `${w}${n}回`).join('、'));
    box.innerHTML = words.map(([w], i) => `<p style="--i:${i}">${w}</p>`).join('') + words.map(([, n], i) => `<i data-i="${i}"><u style="width:${n / 86 * 62}%"></u>${n}</i>`).join('');
    let way = 'cloud';
    const place = () => {
      const W = box.clientWidth, H = box.clientHeight, step = H / words.length, most = Math.min(W * .3, 96);
      box.querySelectorAll('p').forEach((p, i) => {
        const [, n, x, y] = words[i], size = Math.max(13, most * n / 86);
        p.style.transform = way === 'cloud' ? `translate(${x * W}px, ${y * (H - size * .4)}px) scale(${size / 20})` : `translate(0, ${i * step + 2}px) scale(.85)`;
      });
      box.querySelectorAll('i').forEach((n, i) => { n.style.transform = `translateY(${i * step}px)`; });
      box.classList.toggle('rank', way === 'rank');
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === way)));
    };
    buttons.forEach((b) => b.addEventListener('click', () => { way = b.value; place(); }));
    const ro = new ResizeObserver(place); ro.observe(box);
    return () => ro.disconnect();
  },
}),

/* ---------- 20の点で見せる見こみ ---------- */
WD.item({
  cls:'nx-dataviz-todoke', h:300, name:'「20回に何回」を、点で見せる（分位点ドット図）', en:'quantile dot plot', tags:['確率','見こみ'], hint:'つまみを動かす',
  desc:'見こみを山なりの曲線でなく、<b>同じ確からしさの点20個</b>に分けて積んだグラフ。1つの点が「20回に1回」なので、点を数えれば「この時刻に帰ると、20回に3回は受け取れない」と読める。荷物、待ち時間、仕上がりの日に。パーセントより、自分の事として決めやすい。',
  prompt:'荷物がとどく時刻の見こみを、点20個のグラフにして。横が時刻、1つの点が「20回に1回」。つまみで「家に帰る時刻」を動かすと、その前に来てしまう点を中ぬきにして、「3回、受け取れない」と大きく書く。点は重ならないように下から積み、時刻は5分おき。地は杏色、字はこげ茶の1色で。',
  html:`
    <h5></h5>
    <svg role="img"></svg>
    <label>帰る時刻<input type="range" min="0" max="16" step="1" value="5"><output></output></label>`,
  css:`
    .nx-dataviz-todoke{ --ground:#f3c08c; --ink:#3a1a05; --soft:#66391a; --main:#3a1a05; display:grid; grid-template-columns:minmax(0, 1fr); grid-template-rows:auto minmax(0, 1fr) 45px; padding:13px 16px 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-todoke h5{ margin:0; font-size:14px; font-weight:500; line-height:1.25; }
    .nx-dataviz-todoke h5 b{ display:block; font-size:clamp(25px, 10cqw, 44px); font-weight:900; letter-spacing:-.06em; white-space:nowrap; }
    .nx-dataviz-todoke svg{ display:block; width:100%; height:100%; min-height:0; }
    .nx-dataviz-todoke text{ fill:var(--soft); font-size:12px; font-weight:500; font-variant-numeric:tabular-nums; }
    .nx-dataviz-todoke path{ stroke:var(--ink); }

    /* ここが主役：点1つが「20回に1回」。帰る前に来てしまった点は、中をぬく */
    .nx-dataviz-todoke circle{ fill:var(--main); stroke:var(--main); stroke-width:1.5; transition:fill .25s; }
    .nx-dataviz-todoke circle.gone{ fill:var(--ground); }
    .nx-dataviz-todoke .me{ transition:transform .25s cubic-bezier(.2, .7, .1, 1); }

    .nx-dataviz-todoke label{ display:flex; align-items:center; gap:10px; border-top:1px solid #c98d55; font-size:13px; font-weight:500; white-space:nowrap; }
    .nx-dataviz-todoke input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--ink); cursor:pointer; }
    .nx-dataviz-todoke output{ min-width:38px; font-weight:700; text-align:right; font-variant-numeric:tabular-nums; }
    .nx-dataviz-todoke input:focus-visible{ outline:2px solid var(--ink); outline-offset:-6px; }
    @media (prefers-reduced-motion:reduce){ .nx-dataviz-todoke :is(circle, .me){ transition:none; } }`,
  js:(root) => {
    const visit = [3, 4, 5, 5, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 9, 9, 10, 11, 12, 14];   // 18時何分にとどくか。同じ確からしさで20回ぶん（例の数）
    const svg = root.querySelector('svg'), range = root.querySelector('input'), time = (m) => `18:${String(m).padStart(2, '0')}`;
    let x = (m) => m;
    const show = () => {
      const me = +range.value, late = visit.filter((m) => m < me).length;
      root.querySelector('h5').innerHTML = `${time(me)}に帰ると、20回に<b>${late ? `${late}回、受け取れない` : '1回も、のがさない'}</b>`;
      root.querySelector('output').textContent = time(me);
      svg.querySelectorAll('circle').forEach((c, i) => c.classList.toggle('gone', visit[i] < me));
      const line = svg.querySelector('.me'); if (line) line.style.transform = `translateX(${x(me - .5)}px)`;
      svg.setAttribute('aria-label', `荷物がとどく時刻の見こみ。点1つが20回に1回。${time(me)}より前に来るのは${late}回`);
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, gap = Math.min(W / 17.5, (H - 30) / 4.4); x = (m) => W / 2 + (m - 8) * W / 17.5;
      const stack = {};
      svg.innerHTML = `<path d="M0 ${H - 21.5}H${W}"/>` + [0, 5, 10, 15].map((m) => `<path d="M${x(m)} ${H - 21}v5"/><text x="${x(m)}" y="${H - 3}" text-anchor="${m ? 'middle' : 'start'}" dx="${m ? 0 : -10}">${time(m)}</text>`).join('')
        + visit.map((m) => { const n = stack[m] = (stack[m] || 0) + 1; return `<circle cx="${x(m)}" cy="${H - 23 - (n - .5) * gap}" r="${gap / 2 - 1.6}"/>`; }).join('') + `<g class="me"><path d="M0 4V${H - 21}"/></g>`;
      show();
    };
    range.addEventListener('input', show); show();
    const ro = new ResizeObserver(draw); ro.observe(svg);
    return () => ro.disconnect();
  },
}),

] });

NX.add('more', { before:'地図と応用の用語', title:'時間の流れを、別の形で見せる', note:'1本の折れ線では消えてしまう「順位」「くせ」「足りない月」「終わる見こみ」を、線の引き方を変えて見せます。数と店は、すべて作り話です。', items:[

/* ---------- バンプチャート ---------- */
WD.item({
  cls:'nx-dataviz-bump', h:300, name:'順位の移りかわりを、線で追う（バンプチャート）', en:'bump chart', tags:['順位','推移'], hint:'線にさわる',
  desc:'数の大きさではなく、<b>順位だけを縦に置いて、年ごとに線でつなぐ</b>グラフ。だれが追いぬき、だれが下がったかが、線の交わりで分かる。人気の曲、売れ筋、大会の成績に。差がどのくらいかは見えないので、数も要る時は表をそえる。線は10本までにして、色は1本だけに付ける。',
  prompt:'図書館で借りられた分野の順位を、2021〜2027年のバンプチャートにして。7つの分野を細い灰色の線でつなぎ、右の端に名前を直接書く。選んだ1本だけを太い青紫にして、上に「7→1」のように、最初と最後の順位を大きな数字で出して。線にさわるか、上下の矢印キーで選べるように。1位が上。凡例は付けないで。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300;500&display=swap&text=0123456789">`,
  html:`
    <h5><span></span><b></b></h5>
    <div class="read" role="slider" tabindex="0" aria-label="見る分野" aria-orientation="vertical" aria-valuemin="1" aria-valuemax="7"><svg role="img"></svg></div>`,
  css:`
    .nx-dataviz-bump{ --ground:#e6e5ec; --ink:#23213a; --soft:#5a586e; --line:#a9a7ba; --main:#4a35b8; display:grid; grid-template-columns:minmax(0, 1fr); grid-template-rows:74px minmax(0, 1fr); padding:12px 16px 10px; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-bump h5{ display:flex; justify-content:space-between; align-items:flex-end; margin:0; font-size:13px; font-weight:500; line-height:1.55; }
    .nx-dataviz-bump h5 span{ padding-bottom:7px; white-space:pre-line; }
    .nx-dataviz-bump h5 b{ color:var(--main); font:300 clamp(50px, 19cqw, 72px)/64px Jost, "Century Gothic", sans-serif; letter-spacing:-.05em; white-space:nowrap; }
    .nx-dataviz-bump .read{ min-height:0; cursor:ns-resize; touch-action:pan-y; -webkit-tap-highlight-color:transparent; }
    .nx-dataviz-bump svg{ display:block; width:100%; height:100%; }
    .nx-dataviz-bump text{ fill:var(--soft); font-size:12.5px; font-weight:500; }
    .nx-dataviz-bump .year, .nx-dataviz-bump .rank{ font:500 12px Jost, "Century Gothic", sans-serif; }
    .nx-dataviz-bump path{ fill:none; stroke:var(--line); stroke-width:1.1; }

    /* ここが主役：選んだ1本だけに、色と太さを付ける */
    .nx-dataviz-bump .on path{ stroke:var(--main); stroke-width:3; stroke-linecap:round; }
    .nx-dataviz-bump .on text{ fill:var(--main); font-weight:700; }
    .nx-dataviz-bump circle{ fill:var(--ground); stroke:var(--main); stroke-width:2; opacity:0; }
    .nx-dataviz-bump .on circle{ opacity:1; }
    .nx-dataviz-bump .read:focus-visible{ outline:2px solid var(--main); outline-offset:3px; }`,
  js:(root) => {
    // 年ごとに、1位から7位まで（例の数）
    const years = { 2021:'小説 料理 旅 暮らし 歴史 科学 詩', 2022:'小説 旅 料理 暮らし 科学 歴史 詩', 2023:'旅 小説 暮らし 料理 科学 詩 歴史', 2024:'小説 暮らし 旅 科学 詩 料理 歴史', 2025:'小説 暮らし 詩 旅 科学 歴史 料理', 2026:'暮らし 詩 小説 科学 旅 歴史 料理', 2027:'詩 小説 暮らし 科学 歴史 旅 料理' };
    const list = Object.values(years).map((s) => s.split(' ')), last = list[6], svg = root.querySelector('svg'), read = root.querySelector('.read');
    let at = 0, y, first = true;
    svg.setAttribute('aria-label', `図書館で借りられた分野の順位、2021年から2027年。2027年は上から${last.join('、')}`);
    const show = (i) => {
      at = Math.max(0, Math.min(6, i));
      const name = last[at], from = list[0].indexOf(name) + 1, to = at + 1;
      root.querySelector('h5 span').textContent = `「${name}」の棚は\n7年で${to < from ? '上がった' : to > from ? '下がった' : '同じ順位'}`;
      root.querySelector('h5 b').textContent = `${from}→${to}`;
      svg.querySelectorAll('g').forEach((g) => { g.classList.toggle('on', g.dataset.name === name); if (g.dataset.name === name) g.parentNode.append(g); });   // 選んだ線を、いちばん手前へ
      read.setAttribute('aria-valuenow', to); read.setAttribute('aria-valuetext', `${name}。${from}位から${to}位`);
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, step = (H - 34) / 6, x = (i) => 20 + i * (W - 76) / 6; y = (r) => 8 + r * step;
      svg.innerHTML = Object.keys(years).map((n, i) => (i % 2 && W < 420 ? '' : `<text class="year" x="${x(i)}" y="${H - 2}" text-anchor="middle">${W < 420 && i ? '’' + n.slice(2) : n}</text>`)).join('')
        + last.map((name, r) => {
          const p = list.map((l, i) => [x(i), y(l.indexOf(name))]), half = (x(1) - x(0)) / 2;
          return `<g data-name="${name}"><path pathLength="1" d="M${p[0]}${p.slice(1).map((q, i) => `C${p[i][0] + half} ${p[i][1]} ${q[0] - half} ${q[1]} ${q}`).join('')}"/>`
            + `<circle cx="${p[0][0]}" cy="${p[0][1]}" r="4"/><circle cx="${p[6][0]}" cy="${p[6][1]}" r="4"/><text class="rank" x="0" y="${y(r) + 4}">${r + 1}</text><text x="${W - 46}" y="${y(r) + 4.5}">${name}</text></g>`;
        }).join('');
      show(at);
    };
    const pick = (e) => show(Math.round((e.clientY - svg.getBoundingClientRect().top - y(0)) / (y(1) - y(0))));
    ['pointermove', 'pointerdown'].forEach((t) => read.addEventListener(t, pick));
    read.addEventListener('keydown', (e) => {
      const d = { ArrowUp:-1, ArrowLeft:-1, ArrowDown:1, ArrowRight:1 }[e.key]; if (!d) return;
      e.preventDefault(); show(at + d);
    });
    const ro = new ResizeObserver(() => {
      draw();
      if (first && !matchMedia('(prefers-reduced-motion: reduce)').matches)   // 左から右へ、線がのびる
        svg.querySelectorAll('path').forEach((p) => p.animate([{ strokeDasharray:'0 1' }, { strokeDasharray:'1 0' }], { duration:1100, easing:'cubic-bezier(.65, 0, .35, 1)' }));
      first = false;
    });
    ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- ストリームグラフ ---------- */
WD.item({
  cls:'nx-dataviz-stream', h:300, name:'川のように流れる、量の移りかわり（ストリームグラフ）', en:'streamgraph', tags:['推移','積み上げ'], hint:'野菜を選ぶ',
  desc:'積み上げの面グラフを、<b>下の線でなく、まん中の線から上下へ広げた</b>もの。どれがいつふくらむかが、川の流れのように見える。季節の売れ筋、話題の移りかわりに。正しい量は読みにくいので、選んだ1つの数を必ず文字で出す。細かく比べたい時は、小さなグラフを並べる方がよい。',
  prompt:'八百屋の野菜4つ（トマト・なす・かぼちゃ・大根）の、1〜12月の売れた数を、ストリームグラフにして。まん中の線から上下へ広げ、曲線でなめらかに。面は塗らずに、細い線を何本も重ねて、絹の布のように見せる。ボタンで選んだ野菜だけを朱色にして、いちばん売れた月に、名前と数を書いて。月は1・4・7・10月だけ下に書く。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@500&display=swap&text=トマなすかぼちゃ大根は、月に0123456789個">`,
  html:`
    <h5></h5>
    <svg role="img"></svg>
    <div class="pick"></div>`,
  css:`
    .nx-dataviz-stream{ --ground:#d6e6dc; --ink:#0f2f2c; --soft:#41605a; --main:#b2350f; display:grid; grid-template-columns:minmax(0, 1fr); grid-template-rows:auto minmax(0, 1fr) 45px; padding:13px 0 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-stream h5{ margin:0 16px; font:500 clamp(19px, 7.2cqw, 32px)/1.35 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.03em; white-space:nowrap; }
    .nx-dataviz-stream svg{ display:block; width:100%; height:100%; min-height:0; }
    .nx-dataviz-stream text{ fill:var(--soft); font-size:12px; font-weight:500; }

    /* ここが主役：面を塗らずに、上の線と下の線の間を、細い線でうめる */
    .nx-dataviz-stream path{ fill:none; stroke:var(--ink); stroke-width:.7; opacity:.42; transition:stroke .4s, opacity .4s; }
    .nx-dataviz-stream .on path{ stroke:var(--main); stroke-width:1; opacity:1; }
    .nx-dataviz-stream .top{ stroke:var(--main); stroke-width:1; opacity:1; }

    .nx-dataviz-stream .pick{ display:flex; gap:4px; margin:0 8px; }
    .nx-dataviz-stream button{ min-width:44px; padding:0 8px; border:0; background:none; color:var(--soft); font-size:13px; font-weight:500; white-space:nowrap; cursor:pointer; }
    .nx-dataviz-stream button[aria-pressed=true]{ color:var(--main); font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-dataviz-stream button:focus-visible{ outline:2px solid var(--main); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .nx-dataviz-stream path{ transition:none; } }`,
  js:(root) => {
    const crops = [['トマト', [20, 22, 30, 48, 80, 128, 160, 150, 96, 52, 30, 24]], ['なす', [10, 10, 14, 22, 44, 82, 110, 124, 118, 66, 26, 12]], ['かぼちゃ', [22, 18, 14, 14, 18, 26, 44, 76, 112, 138, 84, 52]], ['大根', [122, 108, 84, 60, 40, 28, 22, 24, 38, 72, 116, 138]]];   // 1〜12月に売れた数（例の数）
    const svg = root.querySelector('svg'), pick = root.querySelector('.pick'), all = (m) => crops.reduce((n, [, v]) => n + v[m], 0), LINES = 14;
    let now = 0;
    svg.setAttribute('aria-label', '野菜の売れた数の移りかわり。' + crops.map(([n, v]) => `${n}は${v.indexOf(Math.max(...v)) + 1}月に${Math.max(...v)}個でいちばん多い`).join('、'));
    pick.innerHTML = crops.map(([n], i) => `<button type="button" value="${i}">${n}</button>`).join('');
    const show = (i) => {
      now = i; const [name, v] = crops[i], most = Math.max(...v), W = svg.clientWidth, m = v.indexOf(most);
      root.querySelector('h5').textContent = `${name}は、${m + 1}月に${most}個`;
      svg.querySelectorAll('g').forEach((g, k) => g.classList.toggle('on', k === i));
      const X = Math.max(1, m / 11 * W);
      svg.querySelector('.top').setAttribute('d', `M${Math.min(X, W - 1)} 2V${svg.clientHeight - 20}`);
      [...pick.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, mid = (H - 18) / 2, k = (H - 34) / Math.max(...crops[0][1].map((_, m) => all(m))), x = (m) => m / 11 * W;
      const curve = (p) => `M${p[0]}` + p.slice(1).map((q, i) => { const h = (q[0] - p[i][0]) / 2; return `C${p[i][0] + h} ${p[i][1]} ${q[0] - h} ${q[1]} ${q}`; }).join('');
      svg.innerHTML = crops.map(([, v], c) => '<g>' + Array.from({ length:LINES }, (_, n) => {
        const p = v.map((amount, m) => [x(m), mid - all(m) * k / 2 + (crops.slice(0, c).reduce((s, o) => s + o[1][m], 0) + amount * (n + .5) / LINES) * k]);   // まん中から上下へ広げる
        return `<path d="${curve(p)}"/>`;
      }).join('') + '</g>').join('') + '<path class="top"/>' + [0, 3, 6, 9].map((m) => `<text x="${x(m) + (m ? 0 : 16)}" y="${H - 3}" text-anchor="${m ? 'middle' : 'start'}">${m + 1}月</text>`).join('');
      show(now);
    };
    pick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(+b.value); });
    const ro = new ResizeObserver(draw); ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- 季節の重ねがき ---------- */
WD.item({
  cls:'nx-dataviz-season', h:300, name:'今年の線を、これまでの年に重ねる（季節の重ねがき）', en:'seasonal plot', tags:['前年比','季節'], hint:'年をえらぶ',
  desc:'横を1〜12月に固定し、<b>年ごとの線を同じ所に重ねる</b>グラフ。長く1本でつないだ線では見えない、「毎年8月に上がる」くせと、「今年だけちがう月」が分かる。電気の使用量、売上、来た人の数に。古い年は細くうすく、今年は太く。比べる年を1つ選べるようにする。',
  prompt:'2016〜2027年の12年分の、町の図書館に来た人の数を、横を1〜12月にそろえて重ねて描いて。古い年は細い灰色の線、選んだ年だけ太い青。つまみで年を動かすと、その年の数字が左上に大きく出て、いつもの年の平均より多い月の数を1行で書く。凡例は使わず、選んだ線の右の端に年を書いて。目盛りは0から。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@144,300&display=swap&text=0123456789">`,
  html:`
    <h5><b></b><span></span></h5>
    <svg role="img"></svg>
    <label>年<input type="range" min="2016" max="2027" value="2027"></label>`,
  css:`
    .nx-dataviz-season{ --ground:#eef0e9; --ink:#1a231f; --soft:#59635c; --line:#a8b0a7; --main:#0060a8; display:grid; grid-template-columns:minmax(0, 1fr); grid-template-rows:66px minmax(0, 1fr) 45px; padding:12px 16px 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-season h5{ display:flex; align-items:flex-end; gap:12px; margin:0; font-size:12.5px; font-weight:500; line-height:1.5; }
    .nx-dataviz-season h5 b{ color:var(--main); font:300 60px/58px Fraunces, Georgia, serif; font-optical-sizing:auto; letter-spacing:-.05em; }
    .nx-dataviz-season h5 span{ padding-bottom:3px; white-space:pre-line; }
    .nx-dataviz-season svg{ display:block; width:100%; height:100%; min-height:0; }
    .nx-dataviz-season text{ fill:var(--soft); font-size:12px; font-weight:500; }
    .nx-dataviz-season path{ fill:none; stroke:var(--line); stroke-width:.8; stroke-linejoin:round; }
    .nx-dataviz-season .on{ stroke:var(--main); stroke-width:2.6; }
    .nx-dataviz-season .rule{ stroke:var(--ink); }
    .nx-dataviz-season label{ display:flex; align-items:center; gap:12px; border-top:1px solid #c6ccc3; font-size:13px; font-weight:500; }
    .nx-dataviz-season input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--main); cursor:pointer; }
    .nx-dataviz-season input:focus-visible{ outline:2px solid var(--main); outline-offset:-6px; }`,
  js:(root) => {
    const usual = [42, 45, 58, 50, 47, 52, 78, 92, 60, 55, 50, 38];   // いつもの年の、1〜12月（百人）
    let seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 - .5;
    const years = new Map(Array.from({ length:12 }, (_, i) => [2016 + i, usual.map((v) => Math.round(v * (.86 + i * .018 + rnd() * .22)))]));   // 例の数
    years.set(2020, [44, 47, 12, 4, 6, 22, 38, 44, 40, 42, 40, 30]); years.set(2027, [50, 49, 63, 61, 72, 88, 90, 94, 66, 60, 58, 45]);   // ほかとちがう2つの年
    const mean = usual.map((_, m) => [...years.values()].reduce((n, v) => n + v[m], 0) / years.size);
    const svg = root.querySelector('svg'), range = root.querySelector('input');
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, year = +range.value, v = years.get(year), x = (m) => 1 + m / 11 * (W - 2), y = (n) => H - 20 - n / 105 * (H - 24);
      const line = (list) => `M${list.map((n, m) => `${x(m).toFixed(1)} ${y(n).toFixed(1)}`).join('L')}`, more = v.filter((n, m) => n > mean[m]).length, far = v.map((n, m) => n - mean[m]), m = far.reduce((a, d, i) => (Math.abs(d) > Math.abs(far[a]) ? i : a), 0);
      svg.innerHTML = [...years].filter(([n]) => n !== year).map(([, list]) => `<path d="${line(list)}"/>`).join('') + `<path class="rule" d="M0 ${y(0)}H${W}"/><path class="on" d="${line(v)}"/>`
        + [0, 3, 6, 9, 11].map((i) => `<text x="${x(i)}" y="${H - 3}" text-anchor="${i === 0 ? 'start' : i === 11 ? 'end' : 'middle'}">${i + 1}月</text>`).join('');
      const text = `平均より多い月は${more}つ。\nいちばんちがうのは${m + 1}月`;
      root.querySelector('h5 b').textContent = year; root.querySelector('h5 span').textContent = text;
      svg.setAttribute('aria-label', `図書館に来た人の数を、12年分重ねた図。${year}年は、${text.replace('\n', '')}`); range.setAttribute('aria-valuetext', `${year}年`);
    };
    range.addEventListener('input', draw);
    const ro = new ResizeObserver(draw); ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- 差のグラフ ---------- */
WD.item({
  cls:'nx-dataviz-diff', h:300, name:'2本の線の間を塗って、足りない月を見せる（差のグラフ）', en:'difference chart', tags:['差','時系列'], hint:'月をさわる',
  desc:'入ったお金と出たお金のような2本の線で、<b>間のすき間を塗り、どちらが上かで色を変える</b>グラフ。線を見比べなくても、足りなかった月と、その深さが分かる。去年と今年、目標と実績、気温の平年との差に。色だけにせず、線の向きや太さも変えておくと、白黒の印刷でも読める。',
  prompt:'小さな店の12か月の「入ったお金」と「出たお金」を、2本の線で描いて。間は、細い縦の線を並べて塗り、足りない月だけ明るい朱色の太い線にする。題は「足りないのは、2月と8月」。月をさわるか左右の矢印キーで、その月の差を「−14万円」のように出して。地は紺色、線は白に近い水色。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Antique&display=swap&text=足りないのは、2月と8">`,
  html:`
    <h5>足りないのは、<br>2月と8月</h5>
    <p></p>
    <div class="read" role="slider" tabindex="0" aria-label="見る月" aria-valuemin="1" aria-valuemax="12"><svg role="img"></svg></div>`,
  css:`
    .nx-dataviz-diff{ --ground:#1b2946; --pale:#dbe4f3; --dim:#a3b2cf; --main:#ff9179; display:grid; grid-template:auto minmax(0, 1fr) / 1fr auto; padding:14px 16px 8px; background:var(--ground); color:var(--pale); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-diff h5{ margin:0; font:400 clamp(24px, 8.6cqw, 34px)/1.2 "Zen Antique", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.03em; white-space:nowrap; }
    .nx-dataviz-diff p{ align-self:end; margin:0 0 5px; font-size:12.5px; font-weight:500; line-height:1.5; text-align:right; white-space:pre-line; font-variant-numeric:tabular-nums; }
    .nx-dataviz-diff p.minus{ color:var(--main); }
    .nx-dataviz-diff .read{ grid-column:1 / -1; min-height:0; margin-top:8px; cursor:ew-resize; touch-action:pan-y; -webkit-tap-highlight-color:transparent; }
    .nx-dataviz-diff svg{ display:block; width:100%; height:100%; }
    .nx-dataviz-diff text{ fill:var(--dim); font-size:12px; font-weight:500; }
    .nx-dataviz-diff path{ fill:none; stroke:var(--pale); }
    .nx-dataviz-diff .in{ stroke-width:1.8; }
    .nx-dataviz-diff .out{ stroke-width:1; stroke-dasharray:4 3; }

    /* ここが主役：2本の線の間を、縦の線でうめる。足りない所だけ、色と太さを変える */
    .nx-dataviz-diff .plus{ stroke:#6f82a8; stroke-width:.8; }
    .nx-dataviz-diff .minus{ stroke:var(--main); stroke-width:2; }
    .nx-dataviz-diff .cursor{ stroke-width:.8; }
    .nx-dataviz-diff .read:focus-visible{ outline:2px solid var(--main); outline-offset:3px; }`,
  js:(root) => {
    const income = [62, 41, 58, 66, 72, 70, 64, 38, 60, 71, 76, 88], spend = [54, 55, 52, 50, 56, 58, 57, 56, 50, 54, 60, 70];   // 1〜12月、万円（例の数）
    const svg = root.querySelector('svg'), read = root.querySelector('.read'), note = root.querySelector('p');
    let at = 1, x, y;
    svg.setAttribute('aria-label', '12か月の入ったお金と出たお金。2月は14万円、8月は18万円足りない。ほかの月は足りている');
    const value = (list, t) => { const i = Math.min(10, Math.floor(t)), k = (1 - Math.cos((t - i) * Math.PI)) / 2; return list[i] + (list[i + 1] - list[i]) * k; };   // 月と月の間を、なめらかにつなぐ
    const show = (m) => {
      at = Math.max(0, Math.min(11, m)); const d = income[at] - spend[at], text = `${at + 1}月は\n${d < 0 ? '−' : '＋'}${Math.abs(d)}万円`;
      note.textContent = text; note.classList.toggle('minus', d < 0);
      svg.querySelector('.cursor').setAttribute('d', `M${x(at)} ${Math.min(y(income[at]), y(spend[at])) - 14}V${svg.clientHeight - 18}`);
      read.setAttribute('aria-valuenow', at + 1); read.setAttribute('aria-valuetext', `${at + 1}月、入ったお金${income[at]}万円、出たお金${spend[at]}万円、差は${d}万円`);
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, T = Array.from({ length:Math.floor(W / 3) }, (_, i, n = Math.floor(W / 3)) => i / (n - 1) * 11);
      x = (t) => 1 + t / 11 * (W - 2); y = (v) => H - 20 - (v - 30) / 62 * (H - 26);
      const line = (list) => 'M' + T.map((t) => `${x(t).toFixed(1)} ${y(value(list, t)).toFixed(1)}`).join('L');
      const fill = (minus) => T.map((t) => { const a = value(income, t), b = value(spend, t); return (a < b) === minus ? `M${x(t).toFixed(1)} ${y(a).toFixed(1)}V${y(b).toFixed(1)}` : ''; }).join('');
      svg.innerHTML = `<path class="plus" d="${fill(false)}"/><path class="minus" d="${fill(true)}"/><path class="out" d="${line(spend)}"/><path class="in" d="${line(income)}"/><path class="cursor"/>`
        + `<text x="${x(4)}" y="${y(income[4]) - 8}" text-anchor="middle">入ったお金</text><text x="${x(4)}" y="${y(spend[4]) + 17}" text-anchor="middle">出たお金</text>`
        + [0, 3, 6, 9, 11].map((m) => `<text x="${x(m)}" y="${H - 3}" text-anchor="${m === 0 ? 'start' : m === 11 ? 'end' : 'middle'}">${m + 1}月</text>`).join('');
      show(at);
    };
    const pick = (e) => show(Math.round((e.clientX - svg.getBoundingClientRect().left) / svg.clientWidth * 11));
    ['pointermove', 'pointerdown'].forEach((t) => read.addEventListener(t, pick));
    read.addEventListener('keydown', (e) => { const d = { ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1 }[e.key]; if (d){ e.preventDefault(); show(at + d); } });
    const ro = new ResizeObserver(draw); ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- バーンダウン ---------- */
WD.item({
  cls:'nx-dataviz-burn', h:300, name:'残りの作業が、しめきりに間に合うか（バーンダウンチャート）', en:'burndown chart', tags:['進み具合','しめきり'], hint:'つまみを動かす',
  desc:'縦に<b>残っている作業の数</b>、横に日にちを置き、へっていく線で進み具合を見るグラフ。しめきりまでまっすぐ引いた線より上にいたら、おくれている。今の速さをのばした先が、終わる見こみの日になる。作業がふえた日は線が上がるので、ふえた事もかくさずに残せる。',
  prompt:'アプリ作りの残りの作業24件を、バーンダウンチャートにして。しめきりは14日後。うすい線で「間に合う速さ」をまっすぐ引き、今日（7日目）までの実際の残りは階段の太い線。今日より先は、「1日に何件終えるか」のつまみに合わせて点線をのばし、0件になる日を大きく「4日おくれる」「1日早く終わる」と書いて。5日目に3件ふえた所も、そのまま見せる。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400&display=swap&text=0123456789">`,
  html:`
    <h5></h5>
    <svg role="img"></svg>
    <label>1日に終える数<input type="range" min="1" max="4" step=".25" value="1.5"><output></output></label>`,
  css:`
    .nx-dataviz-burn{ --ground:#10201c; --pale:#d5e5dc; --dim:#8fa99c; --main:#ffb23e; display:grid; grid-template-columns:minmax(0, 1fr); grid-template-rows:auto minmax(0, 1fr) 45px; padding:13px 16px 0; background:var(--ground); color:var(--pale); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-burn h5{ margin:0 0 4px; font-size:13px; font-weight:500; line-height:1.3; }
    .nx-dataviz-burn h5 b{ display:block; color:var(--main); font-size:clamp(28px, 10.6cqw, 42px); font-weight:700; letter-spacing:-.05em; white-space:nowrap; }
    .nx-dataviz-burn svg{ display:block; width:100%; height:100%; min-height:0; }
    .nx-dataviz-burn text{ fill:var(--dim); font-size:12px; font-weight:500; }
    .nx-dataviz-burn path{ fill:none; stroke:var(--dim); stroke-width:.8; }
    .nx-dataviz-burn .real{ stroke:var(--pale); stroke-width:2.2; }
    .nx-dataviz-burn .next{ stroke:var(--main); stroke-width:1.8; stroke-dasharray:2 5; stroke-linecap:round; }
    .nx-dataviz-burn circle{ fill:var(--main); }
    .nx-dataviz-burn label{ display:flex; align-items:center; gap:10px; border-top:1px solid #35493f; font-size:12.5px; font-weight:500; white-space:nowrap; }
    .nx-dataviz-burn input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--main); cursor:pointer; }
    .nx-dataviz-burn output{ min-width:44px; text-align:right; font-variant-numeric:tabular-nums; }
    .nx-dataviz-burn input:focus-visible{ outline:2px solid var(--main); outline-offset:-6px; }`,
  js:(root) => {
    const left = [24, 23, 21, 20, 18, 21, 19, 17], LIMIT = 14, DAYS = 24;   // 0日目から今日までの、残りの作業（例の数）。5日目に3件ふえた
    const svg = root.querySelector('svg'), range = root.querySelector('input'), today = left.length - 1;
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, speed = +range.value, end = Math.ceil(today + left[today] / speed), late = end - LIMIT;
      const x = (d) => 1 + d / DAYS * (W - 2), y = (n) => H - 20 - n / 25 * (H - 34), word = late > 0 ? `${late}日おくれる` : late < 0 ? `${-late}日早く終わる` : 'ちょうど間に合う';
      root.querySelector('h5').innerHTML = `この速さだと、しめきりに<b>${word}</b>`; root.querySelector('output').textContent = `${speed}件`;
      svg.innerHTML = `<path d="M0 ${y(0)}H${W}"/><path d="M${x(0)} ${y(24)}L${x(LIMIT)} ${y(0)}V${y(20)}"/><text x="${x(LIMIT) + 5}" y="${y(20) + 10}">しめきり</text>`
        + `<path class="real" d="M${x(0)} ${y(24)}${left.slice(1).map((n, i) => `H${x(i + 1)}V${y(n)}`).join('')}"/><path class="next" d="M${x(today)} ${y(left[today])}L${x(today + left[today] / speed)} ${y(0)}"/><circle cx="${x(today)}" cy="${y(left[today])}" r="4.5"/>`
        + `<circle cx="${x(Math.min(today + left[today] / speed, DAYS))}" cy="${y(0)}" r="3.5"/><text x="${x(5) + 5}" y="${y(21) - 6}">3件ふえた</text>`
        + `<text x="0" y="${H - 3}">1日目</text><text x="${x(today)}" y="${H - 3}" text-anchor="middle">今日</text><text x="${x(LIMIT)}" y="${H - 3}" text-anchor="middle">14日</text><text x="${W}" y="${H - 3}" text-anchor="end">24日</text>`;
      svg.setAttribute('aria-label', `残りの作業は24件から${left[today]}件にへった。1日${speed}件の速さだと、しめきりに${word}`);
      range.setAttribute('aria-valuetext', `1日${speed}件。${word}`);
    };
    range.addEventListener('input', draw);
    const ro = new ResizeObserver(draw); ro.observe(svg);
    return () => ro.disconnect();
  },
}),

] });

NX.add('more', { before:'地図と応用の用語', title:'割合・けた・かたまりを、見せる', note:'棒や円ではつぶれてしまう数を、数えられる形、読める形に直します。数と店は、すべて作り話です。', items:[

/* ---------- ワッフルチャート ---------- */
WD.item({
  cls:'nx-dataviz-waffle', h:300, name:'100の字で、割合を数えさせる（ワッフルチャート）', en:'waffle chart', tags:['割合','100マス'], hint:'答えを選ぶ',
  desc:'10×10に物をならべ、<b>1つを1%として塗り分ける</b>グラフ。円グラフとちがい、数えれば正しい割合が分かる。「100人のうち何人」と人の数で言えるので、割合に慣れない人にも届く。四角の代わりに、答えの漢字を1字ずつ置くと、凡例が要らない。合計が100にならない時は使えない。',
  prompt:'「朝起きて、最初に見る物」を100人に聞いた結果を、ワッフルチャートにして。四角でなく、窓・電・時・人の漢字を20列×5段に100字ならべ、1字を1人にする。地は深い青緑、字はうすい青緑、選んだ答えの字だけ明るい黄色の太い字に。左上に「34人」と大きく書き、ボタンで答えを切りかえられるように。せまい画面では17列にして、あふれないように。',
  html:`
    <h5><b></b><span></span></h5>
    <div class="hundred" role="img"></div>
    <div class="pick"></div>`,
  css:`
    .nx-dataviz-waffle{ --ground:#0e3a3d; --pale:#8dbab6; --main:#ffe28a; --white:#eef6f3; display:grid; grid-template-columns:minmax(0, 1fr); grid-template-rows:80px minmax(0, 1fr) 45px; padding:12px 16px 0; background:var(--ground); color:var(--white); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-waffle h5{ display:flex; align-items:flex-end; gap:12px; margin:0; font-size:13px; font-weight:500; line-height:1.55; }
    .nx-dataviz-waffle h5 b{ color:var(--main); font-size:clamp(46px, 17cqw, 68px); font-weight:500; line-height:66px; white-space:nowrap; letter-spacing:-.05em; }
    .nx-dataviz-waffle h5 span{ padding-bottom:5px; white-space:pre-line; }

    /* ここが主役：1字が1人。同じ幅の列に、100字を流しこむ */
    .nx-dataviz-waffle .hundred{ display:grid; grid-template-columns:repeat(20, 1fr); align-content:space-evenly; justify-items:center; color:var(--pale); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; font-size:clamp(14px, 4cqw, 19px); font-weight:500; line-height:1.15; }
    .nx-dataviz-waffle .hundred i{ font-style:normal; transition:color .35s, transform .35s cubic-bezier(.2, .7, .1, 1); }
    .nx-dataviz-waffle .hundred .on{ color:var(--main); transform:scale(1.18); -webkit-text-stroke:.4px; }

    .nx-dataviz-waffle .pick{ display:flex; gap:4px; margin:0 -8px; }
    .nx-dataviz-waffle button{ min-width:44px; padding:0 8px; border:0; background:none; color:var(--pale); font-size:13px; font-weight:500; white-space:nowrap; cursor:pointer; }
    .nx-dataviz-waffle button[aria-pressed=true]{ color:var(--main); text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-dataviz-waffle button:focus-visible{ outline:2px solid var(--main); outline-offset:-4px; }
    @container (max-width:360px){ .nx-dataviz-waffle .hundred{ grid-template-columns:repeat(17, 1fr); line-height:1.2; } }
    @media (prefers-reduced-motion:reduce){ .nx-dataviz-waffle .hundred i{ transition:none; } }`,
  js:(root) => {
    const answers = [['窓', 34, '窓の外'], ['電', 29, '電話'], ['時', 24, '時計'], ['人', 13, 'となりの人']];   // 字、人数、答え（例の数。合計100）
    const box = root.querySelector('.hundred'), pick = root.querySelector('.pick');
    box.innerHTML = answers.map(([c, n]) => `<i>${c}</i>`.repeat(n)).join('');
    box.setAttribute('aria-label', '100人の答え。' + answers.map(([, n, t]) => `${t}が${n}人`).join('、'));
    pick.innerHTML = answers.map(([, , t], i) => `<button type="button" value="${i}">${t}</button>`).join('');
    const show = (i) => {
      const [c, n, t] = answers[i];
      root.querySelector('h5 b').textContent = `${n}人`; root.querySelector('h5 span').textContent = `朝いちばんに\n見るのは「${t}」`;
      [...box.children].forEach((el) => el.classList.toggle('on', el.textContent === c));
      [...pick.children].forEach((b) => b.setAttribute('aria-pressed', String(+b.value === i)));
    };
    pick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(+b.value); });
    show(0);
  },
}),

/* ---------- マリメッコ ---------- */
WD.item({
  cls:'nx-dataviz-mekko', h:300, name:'横の幅にも、意味を持たせる（マリメッコ図）', en:'Marimekko / mosaic chart', tags:['割合','2つの切り口'], hint:'飲み物を選ぶ',
  desc:'100%の棒の<b>幅を、全体の大きさに合わせて変えた</b>グラフ。「駅前店は大きくて、その半分がコーヒー」のように、割合と規模を1枚で見せられる。四角の広さが、そのまま売れた量になる。市場の分け合い、店ごとの内訳に。幅も高さも比べるので、列は5つ、段は4つまでにする。',
  prompt:'3つの店の、飲み物4種類の売上を、マリメッコ図にして。列の幅は店の売上、段の高さは飲み物の割合。塗りつぶさずに、斜めの細い線の間かくで4種類を区別し、選んだ飲み物だけ濃い赤紫で塗る。列の上に店の名前と「全体の何%」、選んだ段の中に割合の数字を直接書いて。題に、選んだ飲み物が全体の何%かを計算して出して。',
  html:`
    <h5></h5>
    <svg role="img"></svg>
    <div class="pick"></div>`,
  css:`
    .nx-dataviz-mekko{ --ground:#efd8d0; --ink:#3b1620; --soft:#6e424c; --main:#8a1247; display:grid; grid-template-columns:minmax(0, 1fr); grid-template-rows:auto minmax(0, 1fr) 45px; padding:12px 16px 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-mekko h5{ margin:0 0 6px; font-size:14px; font-weight:500; line-height:1.25; white-space:nowrap; }
    .nx-dataviz-mekko h5 b{ color:var(--main); font-size:clamp(30px, 10.5cqw, 42px); font-weight:500; letter-spacing:-.04em; }
    .nx-dataviz-mekko svg{ display:block; width:100%; height:100%; min-height:0; }
    .nx-dataviz-mekko text{ fill:var(--ink); font-size:12px; font-weight:500; }
    .nx-dataviz-mekko .cell{ stroke:var(--ink); stroke-width:.8; }
    .nx-dataviz-mekko .hatch{ stroke:var(--ink); stroke-width:.7; opacity:.75; }
    .nx-dataviz-mekko .on{ fill:var(--main); stroke:var(--main); }
    .nx-dataviz-mekko text.rate{ fill:#fff; font-size:15px; font-weight:700; }

    .nx-dataviz-mekko .pick{ display:flex; gap:2px; margin:0 -8px; }
    .nx-dataviz-mekko button{ min-width:44px; padding:0 8px; border:0; background:none; color:var(--soft); font-size:13px; font-weight:500; white-space:nowrap; cursor:pointer; }
    .nx-dataviz-mekko button[aria-pressed=true]{ color:var(--main); font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-dataviz-mekko button:focus-visible{ outline:2px solid var(--main); outline-offset:-4px; }`,
  js:(root) => {
    const shops = [['駅前', 50, [48, 22, 18, 12]], ['公園', 30, [24, 40, 26, 10]], ['港', 20, [30, 14, 16, 40]]];   // 店、全体の中の割合、飲み物ごとの割合（例の数）
    const drinks = ['コーヒー', '紅茶', '抹茶', '果汁'], GAP = [3, 5, 9, 0];   // 斜めの線の間かく。0 は線なし
    const svg = root.querySelector('svg'), pick = root.querySelector('.pick');
    let now = 0;
    svg.setAttribute('aria-label', shops.map(([n, w, v]) => `${n}店は全体の${w}%。内訳は${drinks.map((d, i) => `${d}${v[i]}%`).join('、')}`).join('。'));
    pick.innerHTML = drinks.map((d, i) => `<button type="button" value="${i}">${d}</button>`).join('');
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, TOP = 20, body = H - TOP - 4; let left = 0;
      svg.innerHTML = '<defs>' + GAP.map((g, i) => g ? `<pattern id="nx-dataviz-mekko-${i}" width="${g}" height="${g}" patternUnits="userSpaceOnUse" patternTransform="rotate(${i % 2 ? 45 : -45})"><path class="hatch" d="M0 0V${g}"/></pattern>` : '').join('') + '</defs>'
        + shops.map(([name, share, rates]) => {
          const x = left, w = share / 100 * (W - 1) - 4; left += share / 100 * (W - 1) + 1; let top = TOP;   // 幅 = 店の大きさ
          return `<text x="${x}" y="12">${name} ${share}%</text>` + rates.map((r, i) => {
            const h = r / 100 * body, y = top; top += h;                                             // 高さ = その店の中の割合
            return `<rect class="cell${i === now ? ' on' : ''}" x="${x + .5}" y="${y + .5}" width="${w}" height="${h}" ${i === now ? '' : `fill="${GAP[i] ? `url(#nx-dataviz-mekko-${i})` : 'none'}"`}/>` + (i === now ? `<text class="rate" x="${x + 7}" y="${y + h / 2 + 5}">${r}%</text>` : '');
          }).join('');
        }).join('');
      const all = shops.reduce((n, [, w, v]) => n + w * v[now] / 100, 0);
      root.querySelector('h5').innerHTML = `${drinks[now]}は、全体の<b>${Math.round(all)}%</b>`;
      [...pick.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === now)));
    };
    pick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b){ now = +b.value; draw(); } });
    const ro = new ResizeObserver(draw); ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- パレート図 ---------- */
WD.item({
  cls:'nx-dataviz-pareto', h:300, name:'どこから直すかを決める（パレート図）', en:'Pareto chart', tags:['優先順位','累計'], hint:'つまみを動かす',
  desc:'<b>多い順の棒</b>と、上から足していった割合の<b>累計の線</b>を重ねたグラフ。「上の3つで8割」のように、先に手を付ける所が決まる。問い合わせの理由、不良の原因、エラーの種類に。左の棒と右の線は、どちらも全体を100%にした同じ目盛りにそろえると、2つの目盛りで迷わせない。',
  prompt:'アプリへの問い合わせ200件を、理由ごとのパレート図にして。棒は多い順、上に累計の折れ線を重ね、縦は両方とも「全体の何%か」の同じ目盛りにする。「何割までかたづけたいか」を50〜95%で動かすつまみを付け、そこまでに入る棒だけを濃い緑に。題は「上の3つを直すと、75%がへる」のように、つまみに合わせて変えて。棒は細い横線の重なりで塗り、理由の名前を下に縦書きで。',
  html:`
    <h5></h5>
    <svg role="img"></svg>
    <label>かたづけたい割合<input type="range" min="50" max="95" step="5" value="75"><output></output></label>`,
  css:`
    .nx-dataviz-pareto{ --ground:#d9d4cc; --ink:#27231d; --soft:#565047; --main:#0a5a41; display:grid; grid-template-columns:minmax(0, 1fr); grid-template-rows:auto minmax(0, 1fr) 45px; padding:12px 16px 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-pareto h5{ margin:0 0 8px; font-size:14px; font-weight:500; line-height:1.3; white-space:nowrap; }
    .nx-dataviz-pareto h5 b{ color:var(--main); font-size:clamp(27px, 9.6cqw, 38px); font-weight:700; letter-spacing:-.05em; }
    .nx-dataviz-pareto svg{ display:block; width:100%; height:100%; min-height:0; }
    .nx-dataviz-pareto text{ fill:var(--ink); font-size:12px; font-weight:500; }
    .nx-dataviz-pareto .name{ writing-mode:vertical-rl; }
    .nx-dataviz-pareto path{ fill:none; stroke:var(--ink); }

    /* 棒は、細い横線の重なり。1%が1本。先に直す棒だけ、色と太さを変える */
    .nx-dataviz-pareto .bar{ stroke:#8d857a; stroke-width:1; transition:stroke .3s; }
    .nx-dataviz-pareto .bar.on{ stroke:var(--main); stroke-width:1.8; }
    .nx-dataviz-pareto .sum{ stroke-width:1.25; }
    .nx-dataviz-pareto .goal{ stroke:var(--main); stroke-dasharray:1 4; stroke-linecap:round; stroke-width:1.5; }
    .nx-dataviz-pareto circle{ fill:var(--ground); stroke:var(--ink); }
    .nx-dataviz-pareto circle.hit{ fill:var(--main); stroke:var(--main); }

    .nx-dataviz-pareto label{ display:flex; align-items:center; gap:10px; border-top:1px solid #b5ada1; font-size:12.5px; font-weight:500; white-space:nowrap; }
    .nx-dataviz-pareto input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--main); cursor:pointer; }
    .nx-dataviz-pareto output{ min-width:36px; font-weight:700; text-align:right; }
    .nx-dataviz-pareto input:focus-visible{ outline:2px solid var(--main); outline-offset:-6px; }
    @media (prefers-reduced-motion:reduce){ .nx-dataviz-pareto .bar{ transition:none; } }`,
  js:(root) => {
    const why = [['入れない', 70], ['届かない', 50], ['重い', 30], ['字が小さい', 20], ['消し方', 14], ['支払い', 10], ['その他', 6]];   // 理由、件数（例の数。合計200）
    const all = why.reduce((n, [, v]) => n + v, 0), svg = root.querySelector('svg'), range = root.querySelector('input');
    let sum = 0; const total = why.map(([, v]) => (sum += v) / all * 100);   // 上から足した割合
    svg.setAttribute('aria-label', '問い合わせの理由。' + why.map(([n, v], i) => `${n}${v}件、累計${Math.round(total[i])}%`).join('。'));
    let y = (v) => v;
    const show = () => {
      const goal = +range.value, n = total.findIndex((t) => t >= goal - .01) + 1;   // 何番目までで、目標をこえるか
      root.querySelector('h5').innerHTML = `上の<b>${n}つ</b>を直すと、<b>${Math.round(total[n - 1])}%</b>へる`;
      root.querySelector('output').textContent = `${goal}%`;
      svg.querySelectorAll('.bar').forEach((b, i) => b.classList.toggle('on', i < n));
      svg.querySelectorAll('circle').forEach((c, i) => c.classList.toggle('hit', i === n - 1));
      svg.querySelector('.goal')?.setAttribute('d', `M28 ${y(goal)}H${svg.clientWidth}`);
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight, FOOT = 74, step = (W - 28) / why.length, x = (i) => 28 + i * step; y = (v) => H - FOOT - v / 100 * (H - FOOT - 8);
      const lines = (i, v) => Array.from({ length:Math.round(v / all * 100) }, (_, k) => `M${x(i) + 2} ${y(k + .5)}H${x(i) + step - 3}`).join('');
      svg.innerHTML = [0, 50, 100].map((v) => `<text x="0" y="${y(v) + 4}">${v}</text>`).join('')
        + why.map(([n, v], i) => `<path class="bar" d="${lines(i, v)}"/><text class="name" x="${x(i) + step / 2}" y="${H - FOOT + 7}">${n}</text>`).join('')
        + `<path class="goal"/><path class="sum" d="M${total.map((t, i) => `${x(i) + step / 2} ${y(t)}`).join('L')}"/>` + total.map((t, i) => `<circle cx="${x(i) + step / 2}" cy="${y(t)}" r="3.5"/>`).join('');
      show();
    };
    range.addEventListener('input', show);
    const ro = new ResizeObserver(draw); ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- 対数の目盛り ---------- */
WD.item({
  cls:'nx-dataviz-log', h:300, name:'けたのちがう数を、1枚に収める（対数の目盛り）', en:'logarithmic scale', tags:['対数','目盛り'], hint:'目盛りを替える',
  desc:'1、10、100、1,000 と、<b>同じ幅で10倍ずつ進む目盛り</b>。ふつうの目盛りでは、98万の横で8や120がつぶれて消える。けたがちがう数や、倍々でふえる数に使う。長さの差は「何倍か」を表すので、0は置けず、棒の長さ比べには向かない。点で示し、「1目盛り＝10倍」と必ず書く。',
  prompt:'5つの動画が見られた回数（8、120、1,500、24,000、980,000回）を、対数の目盛りの点グラフにして。計算尺のように、1〜9の細い目盛りを10倍ごとにくり返して、上と下に引く。点の横に、名前と回数を直接書く。「ふつうの目盛り」に切りかえると、点が0.8秒で動き、4つが左につぶれるのを見せて。図の近くに「1目盛りで10倍」と書いて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;500&display=swap&text=0123456789,">`,
  html:`
    <h5></h5>
    <svg role="img"></svg>
    <div class="scale"><button type="button" value="log">対数（10倍ずつ）</button><button type="button" value="flat">ふつうの目盛り</button></div>`,
  css:`
    .nx-dataviz-log{ --ground:#e3e8c9; --ink:#23290f; --soft:#565d3c; --main:#1d3fb0; display:grid; grid-template-columns:minmax(0, 1fr); grid-template-rows:auto minmax(0, 1fr) 45px; padding:13px 16px 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-log h5{ margin:0 0 6px; font-size:clamp(20px, 7.4cqw, 29px); font-weight:500; line-height:1.3; letter-spacing:-.03em; white-space:nowrap; }
    .nx-dataviz-log svg{ display:block; width:100%; height:100%; min-height:0; }
    .nx-dataviz-log text{ fill:var(--ink); font-size:12px; font-weight:500; }
    .nx-dataviz-log .tick path{ stroke:var(--ink); stroke-width:.8; }
    .nx-dataviz-log .tick text{ fill:var(--soft); font:500 13px "Barlow Condensed", "Arial Narrow", sans-serif; }
    .nx-dataviz-log .num{ font:500 17px "Barlow Condensed", "Arial Narrow", sans-serif; }

    /* ここが主役：点は、目盛りを替えた時に横へ動く */
    .nx-dataviz-log .row{ transition:transform .8s cubic-bezier(.65, 0, .35, 1); }
    .nx-dataviz-log circle{ fill:var(--ink); }
    .nx-dataviz-log .row:last-of-type :is(circle, .num){ fill:var(--main); }
    .nx-dataviz-log .guide{ stroke:var(--ink); stroke-width:.6; stroke-dasharray:1 4; }

    .nx-dataviz-log .scale{ display:flex; gap:6px; margin:0 -8px; }
    .nx-dataviz-log button{ padding:0 8px; border:0; background:none; color:var(--soft); font-size:13px; font-weight:500; white-space:nowrap; cursor:pointer; }
    .nx-dataviz-log button[aria-pressed=true]{ color:var(--ink); font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-dataviz-log button:focus-visible{ outline:2px solid var(--main); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .nx-dataviz-log .row{ transition:none; } }`,
  js:(root) => {
    const films = [['ためし撮り', 8], ['庭の朝', 120], ['豆の挽き方', 1500], ['古い時計', 24000], ['雪の駅', 980000]];   // 名前、見られた回数（例の数）
    const svg = root.querySelector('svg'), title = root.querySelector('h5'), buttons = [...root.querySelectorAll('button')], TOP = 1e6;
    svg.setAttribute('aria-label', '動画が見られた回数。' + films.map(([n, v]) => `${n}は${v.toLocaleString()}回`).join('、'));
    let way = 'log', W = 300;
    const at = { log:(v) => Math.log10(v) / 6, flat:(v) => v / TOP };   // 0〜1 の位置。対数は、けたの数で決まる
    const x = (v) => 5 + at[way](v) * (W - 10);
    const show = () => {
      const H = svg.clientHeight, marks = way === 'log' ? [0, 1, 2, 3, 4, 5].flatMap((p) => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => [n * 10 ** p, n === 1 ? 12 : n === 5 ? 8 : 5])).concat([[TOP, 12]]) : Array.from({ length:51 }, (_, i) => [i * 2e4, i % 25 ? i % 5 ? 5 : 8 : 12]);
      const names = way === 'log' ? [[1, '1'], [100, '100'], [1e4, '1万'], [TOP, '100万']] : [[0, '0'], [5e5, '50万'], [TOP, '100万回']];
      svg.querySelector('.tick').innerHTML = marks.map(([v, h]) => `<path d="M${x(v)} 0v${h}M${x(v)} ${H}v${-h}"/>`).join('') + names.map(([v, t], i) => `<text x="${x(v)}" y="${H - 17}" text-anchor="${i === 0 ? 'start' : i === names.length - 1 ? 'end' : 'middle'}">${t}</text>`).join('');
      svg.querySelectorAll('.row').forEach((g, i) => { g.style.transform = `translate(${x(films[i][1])}px, ${28 + i * (H - 82) / 4}px)`; });
      title.textContent = way === 'log' ? '1目盛りで、10倍。' : '4つが、左でつぶれる。';
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === way)));
    };
    const draw = () => {
      W = svg.clientWidth;
      svg.innerHTML = '<g class="tick"></g>' + films.map(([n, v], i) => { const s = i > (way === 'log' ? 2 : 3) ? -1 : 1, a = s < 0 ? 'end' : 'start'; return `<g class="row"><circle r="4.5"/><text class="num" x="${s * 10}" y="1" text-anchor="${a}">${v.toLocaleString()}</text><text x="${s * 10}" y="15" text-anchor="${a}">${n}</text></g>`; }).join('');
      show();
    };
    buttons.forEach((b) => b.addEventListener('click', () => {
      way = b.value; show();
      svg.querySelectorAll('.row').forEach((g, i) => { if (i === 3) g.querySelectorAll('text').forEach((t) => { const s = way === 'log' ? -1 : 1; t.setAttribute('x', s * 10); t.setAttribute('text-anchor', s < 0 ? 'end' : 'start'); }); });   // つぶれた時は、名前を右へ
    }));
    const ro = new ResizeObserver(draw); ro.observe(svg);
    return () => ro.disconnect();
  },
}),

/* ---------- 六角形にまとめる ---------- */
WD.item({
  cls:'nx-dataviz-hexbin', h:300, name:'点が重なりすぎた散布図を、六角形にまとめる', en:'hexbin plot', tags:['散布図','大量の点'], hint:'大きさを変える',
  desc:'点が何千もあると、散布図はただの黒いかたまりになる。画面を<b>六角形のますに分け、中の点の数を明るさで見せる</b>と、いちばん混んだ所が分かる。ますが大きすぎると形が消え、小さすぎると元の点にもどる。色は1色の明るさだけで、明るい方が多いとそえる。',
  prompt:'架空の部屋3,000件の「広さ」と「家賃」の散布図を、六角形のますにまとめて。中の点が多いほど明るい黄色にし、いちばん多いますにだけ、件数と「18㎡・6万円のあたり」と書く。つまみで、ますの大きさを0（点のまま）から24pxまで変えられるように。描くのは canvas で、画面の細かさ（devicePixelRatio）に合わせる。地は青みの黒。',
  html:`
    <h5><span></span></h5>
    <canvas role="img"></canvas>
    <label>ますの大きさ<input type="range" min="0" max="20" step="2" value="10" aria-label="六角形の大きさ"><output></output></label>`,
  css:`
    .nx-dataviz-hexbin{ --ground:#0e1822; --pale:#e8e3c8; --dim:#9fb0bd; --main:#ffe37a; display:grid; grid-template-columns:minmax(0, 1fr); grid-template-rows:auto minmax(0, 1fr) 45px; background:var(--ground); color:var(--pale); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-hexbin h5{ margin:0; padding:13px 16px 4px; font-size:clamp(18px, 6.6cqw, 25px); font-weight:500; line-height:1.35; letter-spacing:-.03em; white-space:nowrap; }
    .nx-dataviz-hexbin canvas{ display:block; width:100%; height:100%; min-height:0; }
    .nx-dataviz-hexbin label{ display:flex; align-items:center; gap:10px; margin:0 16px; border-top:1px solid #33424e; font-size:12.5px; font-weight:500; white-space:nowrap; }
    .nx-dataviz-hexbin input{ flex:1; min-width:0; height:44px; margin:0; accent-color:var(--main); cursor:pointer; }
    .nx-dataviz-hexbin output{ min-width:48px; text-align:right; }
    .nx-dataviz-hexbin input:focus-visible{ outline:2px solid var(--main); outline-offset:-6px; }`,
  js:(root) => {
    const canvas = root.querySelector('canvas'), g = canvas.getContext('2d'), range = root.querySelector('input');
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, bell = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.7;   // まん中が多い、でたらめな数
    const rooms = Array.from({ length:3000 }, (_, i) => { const kind = i % 5 < 3 ? [19, 3.6, 5.9] : i % 5 < 4 ? [38, 7, 9.4] : [55, 10, 12.6], m = kind[0] + bell() * kind[1]; return [m, kind[2] + (m - kind[0]) * .13 + bell() * 1.1]; });   // 広さ（㎡）、家賃（万円）。例の数
    canvas.setAttribute('aria-label', '架空の部屋3,000件の、広さと家賃。いちばん多いのは、19㎡で6万円のあたり');
    const draw = () => {
      const W = canvas.clientWidth, H = canvas.clientHeight, dpr = devicePixelRatio || 1, size = +range.value; if (!W || !H) return;
      canvas.width = W * dpr; canvas.height = H * dpr; g.scale(dpr, dpr);
      const x = (m) => 58 + (m - 8) / 82 * (W - 66), y = (yen) => H - 22 - (yen - 2) / 17 * (H - 26);
      g.font = '500 12px "Zen Kaku Gothic New", "Hiragino Sans", sans-serif'; g.fillStyle = '#9fb0bd'; g.textAlign = 'center';
      [20, 40, 60].forEach((m) => g.fillText(`${m}㎡`, x(m), H - 5)); g.textAlign = 'left'; [5, 10, 15].forEach((v) => g.fillText(`${v}万円`, 16, y(v) + 4));
      if (!size){ g.fillStyle = '#ffe37a'; g.globalAlpha = .55; rooms.forEach(([m, yen]) => g.fillRect(x(m), y(yen), 1.6, 1.6)); g.globalAlpha = 1; }
      else {
        const r = size * .75 + 1, dx = r * Math.sqrt(3), dy = r * 1.5, bins = new Map();
        rooms.forEach(([m, yen]) => {   // いちばん近い六角形のまん中をさがす
          const px = x(m), py = y(yen), near = [0, 1].map((o) => { const row = 2 * Math.round((py / dy - o) / 2) + o, cx = (Math.round(px / dx - o / 2) + o / 2) * dx; return [cx, row * dy]; }).sort((a, b) => Math.hypot(a[0] - px, a[1] - py) - Math.hypot(b[0] - px, b[1] - py))[0];
          const key = near.map((v) => v.toFixed(1)).join(); bins.set(key, [...near, (bins.get(key)?.[2] || 0) + 1]);
        });
        const list = [...bins.values()], top = list.reduce((a, b) => (b[2] > a[2] ? b : a));
        list.forEach(([cx, cy, n]) => {
          const k = Math.sqrt(n / top[2]), c = [[27, 46, 62], [255, 227, 122]]; g.fillStyle = `rgb(${c[0].map((v, i) => Math.round(v + (c[1][i] - v) * k))})`;
          g.beginPath(); for (let i = 0; i < 6; i++){ const a = Math.PI / 3 * i + Math.PI / 6; g.lineTo(cx + Math.cos(a) * (r - .7), cy + Math.sin(a) * (r - .7)); } g.fill();
        });
        g.strokeStyle = '#e8e3c8'; g.lineWidth = .8; g.beginPath(); g.moveTo(top[0], top[1] - r); g.lineTo(top[0], 20); g.lineTo(top[0] + 14, 14); g.stroke();
        g.fillStyle = '#e8e3c8'; g.fillText(`いちばん多い所に ${top[2]}件`, top[0] + 18, 18);
      }
      root.querySelector('output').textContent = size ? `${Math.round(size * .75 + 1)}px` : '点のまま'; root.querySelector('h5 span').textContent = size ? '混んでいるのは、ここ。' : 'どこが多いか、読めない。';
    };
    range.addEventListener('input', draw);
    const ro = new ResizeObserver(draw); ro.observe(canvas);
    return () => ro.disconnect();
  },
}),

] });

NX.add('interact', { before:'グラフの操作パターン', title:'値を、正しく読み取れるようにする', note:'さわった時に出る数が本当か、図が見えない人にも伝わるか。2つの見本で確かめられます。', items:[

/* ---------- 階段の線 ---------- */
WD.item({
  cls:'nx-dataviz-step', h:300, name:'値段は、ななめにつながない（階段の線）', en:'step line chart', tags:['値段','時系列'], hint:'日をさわる',
  desc:'値段や会費のように、<b>変わる日まで同じ数のまま</b>の物は、点を階段の形でつなぐ。ななめの線でつなぐと、「変わる前の日に431円」のような、無かった値段が読めてしまう。設定の値、在庫の決まり、金利にも。Chart.js では stepped、Recharts では type="stepAfter" と頼めば通じる。',
  prompt:'喫茶店のコーヒーの値段（1月380円、4月10日420円、7月1日450円、10月1日480円）を、階段の線のグラフにして。変わった日に、まっすぐ上がる形で。「ななめの線」に切りかえると、同じ日の読み取りが、本当は無かった値段になるのを見せて。図をさわるか、左右の矢印キーで日を選び、その日の値段を大きく出す。ななめの時は、うその値段に取り消し線を引いて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@300;400&display=swap&text=0123456789">`,
  html:`
    <h5><b></b><span></span></h5>
    <div class="read" role="slider" tabindex="0" aria-label="値段を見る日" aria-valuemin="0" aria-valuemax="364"><svg role="img"></svg></div>
    <div class="way"><button type="button" value="step">階段の線</button><button type="button" value="slope">ななめの線</button></div>`,
  css:`
    .nx-dataviz-step{ --ground:#c9a98a; --ink:#24140a; --soft:#4b3120; --main:#7a1710; display:grid; grid-template-columns:minmax(0, 1fr); grid-template-rows:74px minmax(0, 1fr) 45px; padding:10px 16px 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-step h5{ display:flex; align-items:flex-end; gap:12px; margin:0; font-size:13px; font-weight:500; line-height:1.5; }
    .nx-dataviz-step h5 b{ font:300 62px/62px Oswald, "Arial Narrow", sans-serif; letter-spacing:-.03em; }
    .nx-dataviz-step h5 span{ padding-bottom:4px; white-space:pre-line; }
    .nx-dataviz-step.lie h5 b{ color:var(--main); text-decoration:line-through; text-decoration-thickness:2px; }
    .nx-dataviz-step .read{ min-height:0; cursor:ew-resize; touch-action:pan-y; -webkit-tap-highlight-color:transparent; }
    .nx-dataviz-step svg{ display:block; width:100%; height:100%; }
    .nx-dataviz-step text{ fill:var(--soft); font-size:12px; font-weight:500; }
    .nx-dataviz-step path{ fill:none; stroke:var(--ink); }
    .nx-dataviz-step .rule{ stroke:#a98767; }
    .nx-dataviz-step .cursor{ stroke-width:.8; }
    .nx-dataviz-step :is(.step, .slope){ stroke-width:2; transition:opacity .3s; }
    .nx-dataviz-step .slope{ stroke:var(--main); opacity:0; }
    .nx-dataviz-step.lie .slope{ opacity:1; }
    .nx-dataviz-step.lie .step{ opacity:.35; }
    .nx-dataviz-step circle{ fill:var(--ink); }
    .nx-dataviz-step.lie circle.now{ fill:var(--main); }

    .nx-dataviz-step .way{ display:flex; gap:6px; margin:0 -8px; }
    .nx-dataviz-step button{ padding:0 8px; border:0; background:none; color:var(--soft); font-size:13px; font-weight:500; cursor:pointer; }
    .nx-dataviz-step button[aria-pressed=true]{ color:var(--ink); font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .nx-dataviz-step :is(button, .read):focus-visible{ outline:2px solid var(--ink); outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .nx-dataviz-step :is(.step, .slope){ transition:none; } }`,
  js:(root) => {
    const price = [[0, 380], [99, 420], [181, 450], [273, 480]];   // 1月1日から何日目に、いくらになったか（例の数）
    const svg = root.querySelector('svg'), read = root.querySelector('.read'), buttons = [...root.querySelectorAll('button')], END = 364;
    let way = 'step', at = 66, x, y;
    const real = (d) => price.findLast(([from]) => from <= d)[1];
    const slope = (d) => { const i = price.findLastIndex(([from]) => from <= d), [a, p] = price[i], [b, q] = price[i + 1] || [END, p]; return Math.round(p + (q - p) * (d - a) / (b - a)); };
    const day = (d) => { const t = new Date(2027, 0, 1 + d); return `${t.getMonth() + 1}月${t.getDate()}日`; };
    svg.setAttribute('aria-label', 'コーヒー1杯の値段。' + price.map(([d, p]) => `${day(d)}から${p}円`).join('、'));
    const show = (d) => {
      at = Math.max(0, Math.min(END, d)); const lie = way === 'slope', v = lie ? slope(at) : real(at), text = lie && v !== real(at) ? `円（${day(at)}）\n本当は${real(at)}円` : `円\n${day(at)}の値段`;
      root.classList.toggle('lie', lie && v !== real(at)); root.querySelector('h5 b').textContent = v; root.querySelector('h5 span').textContent = text;
      read.setAttribute('aria-valuenow', at); read.setAttribute('aria-valuetext', `${day(at)}、${v}円${root.classList.contains('lie') ? `に見えるが、本当は${real(at)}円` : ''}`);
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.value === way)));
      svg.querySelector('.slope').style.opacity = lie ? 1 : ''; svg.querySelector('.step').style.opacity = lie ? .35 : '';
      svg.querySelector('.cursor').setAttribute('d', `M${x(at)} 0V${y(360)}`);
      const c = svg.querySelector('.now'); c.setAttribute('cx', x(at)); c.setAttribute('cy', y(v));
    };
    const draw = () => {
      const W = svg.clientWidth, H = svg.clientHeight; x = (d) => 30 + d / END * (W - 36); y = (v) => H - 20 - (v - 360) / 130 * (H - 28);
      svg.innerHTML = [400, 450].map((v) => `<path class="rule" d="M30 ${y(v)}H${W}"/><text y="${y(v) + 4}">${v}</text>`).join('')
        + ['1月', '4月', '7月', '10月'].map((t, i) => `<text x="${x(i * 91)}" y="${H - 3}">${t}</text>`).join('')
        + `<path class="slope" d="M${price.map(([d, p]) => `${x(d)} ${y(p)}`).join('L')}H${x(END)}"/><path class="step" d="M${x(0)} ${y(380)}${price.slice(1).map(([d, p]) => `H${x(d)}V${y(p)}`).join('')}H${x(END)}"/>`
        + price.map(([d, p]) => `<circle cx="${x(d)}" cy="${y(p)}" r="3"/>`).join('') + '<path class="cursor"/><circle class="now" r="5.5"/>';
      show(at);
    };
    const pick = (e) => show(Math.round((e.clientX - svg.getBoundingClientRect().left - x(0)) / (x(1) - x(0))));
    ['pointermove', 'pointerdown'].forEach((t) => read.addEventListener(t, pick));
    read.addEventListener('keydown', (e) => { const d = { ArrowRight:7, ArrowUp:7, ArrowLeft:-7, ArrowDown:-7 }[e.key]; if (d){ e.preventDefault(); show(at + d); } });
    buttons.forEach((b) => b.addEventListener('click', () => { way = b.value; show(at); }));
    const ro = new ResizeObserver(draw); ro.observe(svg);
    return () => ro.disconnect();
  },
  source:[['Chart.js：線のグラフ（stepped。英語）', 'https://www.chartjs.org/docs/latest/charts/line.html'], ['Recharts：Curve の種類（stepAfter。英語）', 'https://github.com/recharts/recharts/blob/main/src/shape/Curve.tsx']], checked:SEEN,
}),

/* ---------- 図と表の切りかえ ---------- */
WD.item({
  cls:'nx-dataviz-table', h:300, name:'同じ数を、図でも表でも読めるようにする', en:'chart / table toggle', tags:['読み上げ','キーボード'], hint:'表に替える',
  desc:'図の点に書いた数字が、そのまま<b>表のますへ移る</b>切りかえ。画面を読み上げるソフトの人、正しい数を写したい人、色の見分けにくい人に役立つ。表は見せかけでなく、<code>&lt;table&gt;</code> と見出し（<code>th</code>）で作る。図の方は、中身を1文にまとめた説明を付けて、点の1つ1つは読ませない。',
  prompt:'公園に来た人の数（月〜日の7日分）の折れ線グラフに、「表で見る」の切りかえを付けて。押すと、点の横の数字が0.7秒で動いて、曜日と人数の表に並ぶ。表は本物の table で、曜日に th scope="row"、題は caption にする。図の時は、svg に role="img" と「日曜がいちばん多く412人」のような1文の aria-label を付けて。切りかえは button と aria-pressed で、キーボードでも押せるように。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&display=swap&text=0123456789">`,
  html:`
    <h5>日曜は、月曜の4倍</h5>
    <div class="box"><svg role="img"></svg><table role="table"><caption>公園に来た人の数（例の数）</caption><tbody role="rowgroup"></tbody></table></div>
    <button type="button" aria-pressed="false">表で見る</button>`,
  css:`
    .nx-dataviz-table{ --ground:#dedfd9; --ink:#1d211c; --soft:#545a50; --main:#b03a00; display:grid; grid-template-columns:minmax(0, 1fr); grid-template-rows:auto minmax(0, 1fr) 45px; padding:13px 16px 0; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .nx-dataviz-table h5{ margin:0 0 4px; font-size:clamp(23px, 8.6cqw, 34px); font-weight:500; line-height:1.3; letter-spacing:-.04em; white-space:nowrap; }
    .nx-dataviz-table .box{ position:relative; min-height:0; }
    .nx-dataviz-table svg{ position:absolute; inset:0; display:block; width:100%; height:100%; transition:opacity .4s; }
    .nx-dataviz-table path{ fill:none; stroke:var(--ink); stroke-width:1.4; }
    .nx-dataviz-table circle{ fill:var(--ink); }
    .nx-dataviz-table circle.top{ fill:var(--main); }

    /* 表は、いつも本物の table。図の時は、線を消して、数字だけを点の横へ運ぶ。display を変えると表の意味が消えるブラウザがあるので、HTML に role も書く */
    .nx-dataviz-table table{ position:absolute; inset:0; display:block; width:100%; margin:0; border:0; border-collapse:collapse; background:none; font-size:13px; }
    .nx-dataviz-table caption{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .nx-dataviz-table :is(tbody, tr){ display:block; background:none; }
    .nx-dataviz-table tr{ position:absolute; left:0; top:0; width:100%; height:var(--row); border:0; border-top:1px solid transparent; transition:border-color .4s; }
    .nx-dataviz-table :is(th, td){ position:absolute; left:0; top:0; width:auto; padding:0; border:0; background:none; color:var(--ink); font-size:13px; font-weight:500; line-height:var(--row); white-space:nowrap; transition:transform .7s cubic-bezier(.65, 0, .35, 1); }
    .nx-dataviz-table td{ font:500 14px/var(--row) "IBM Plex Mono", Consolas, monospace; }
    .nx-dataviz-table tr.top td{ color:var(--main); font-weight:500; }
    .nx-dataviz-table.open svg{ opacity:0; }
    .nx-dataviz-table.open tr{ border-color:#a9ada2; }

    .nx-dataviz-table button{ justify-self:start; margin-left:-8px; padding:0 8px; border:0; background:none; color:var(--ink); font-size:13px; font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; cursor:pointer; }
    .nx-dataviz-table button:focus-visible{ outline:2px solid var(--main); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .nx-dataviz-table :is(svg, tr, th, td){ transition:none; } }`,
  js:(root) => {
    const people = [['月', 103], ['火', 96], ['水', 124], ['木', 118], ['金', 156], ['土', 347], ['日', 412]];   // 例の数
    const box = root.querySelector('.box'), svg = root.querySelector('svg'), body = root.querySelector('tbody'), button = root.querySelector('button'), top = Math.max(...people.map(([, n]) => n));
    svg.setAttribute('aria-label', '公園に来た人の数。平日は100人前後で、土曜から急にふえ、日曜がいちばん多く412人');
    body.innerHTML = people.map(([d, n]) => `<tr role="row"${n === top ? ' class="top"' : ''}><th role="rowheader" scope="row">${d}</th><td role="cell">${n}</td></tr>`).join('');
    const place = () => {
      const W = box.clientWidth, H = box.clientHeight, row = H / people.length, open = root.classList.contains('open');
      const x = (i) => 12 + i * (W - 26) / 6, y = (n) => H - 24 - n / top * (H - 50);
      root.style.setProperty('--row', `${row}px`);
      svg.innerHTML = `<path d="M0 ${H - 21.5}H${W}" stroke-width=".7"/><path d="M${people.map(([, n], i) => `${x(i)} ${y(n)}`).join('L')}"/>` + people.map(([, n], i) => `<circle class="${n === top ? 'top' : ''}" cx="${x(i)}" cy="${y(n)}" r="${n === top ? 5 : 3}"/>`).join('');
      [...body.children].forEach((tr, i) => {
        tr.style.transform = `translateY(${i * row}px)`;   // 行の場所はいつも同じ。字だけを、点の横へずらす
        const [th, td] = tr.children, n = people[i][1], wide = td.offsetWidth;
        th.style.transform = open ? 'none' : `translate(${x(i) - 6}px, ${H - 10 - row / 2 - i * row}px)`;
        td.style.transform = open ? `translateX(${W - wide}px)` : `translate(${Math.min(x(i) - wide / 2, W - wide)}px, ${y(n) - 15 - row / 2 - i * row}px)`;
      });
    };
    button.addEventListener('click', () => { const open = root.classList.toggle('open'); button.textContent = open ? '図で見る' : '表で見る'; button.setAttribute('aria-pressed', String(open)); place(); });
    const ro = new ResizeObserver(place); ro.observe(box);
    return () => ro.disconnect();
  },
  source:[['W3C：複雑な画像の説明（英語）', 'https://www.w3.org/WAI/tutorials/images/complex/'], ['MDN：th 要素', 'https://developer.mozilla.org/ja/docs/Web/HTML/Reference/Elements/th']], checked:SEEN,
}),

] });

})();
