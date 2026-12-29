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

