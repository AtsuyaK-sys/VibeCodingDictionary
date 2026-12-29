/* Webデザイン・アニメーション辞典 — あとから足した項目：Canvasで描く（WD は data/web-design-core.js） */
(function(){
const SEEN = '2026-12-29';   // 出典を確かめた日

WD.add('svg', { title:'Canvasで、数の多い絵と、指に合わせて変わる絵を描く', note:'何百本もの線や、何百個もの点は、1つずつ部品にすると重くなります。Canvas なら、1枚の紙に1こまずつ描き直すだけなので、数が多くてもなめらかに動きます。紙に描いた物は読み上げられないので、文字とボタンは紙の外に置きます。', items:[

/* ---------- 1. 流れに沿って線を引く ---------- */
WD.item({
  cls:'fe-kuse', name:'流れに沿って線を引く（フローフィールド）', en:'flow field', tags:['たくさんの線','髪・風・水'], hint:'髪をなでる',
  desc:'画面のどこにも「進む向き」を決めておき、<b>向きに沿って少しずつ進みながら線をのばす</b>。何百本引いても流れがそろうので、髪・風・水・木目に見える。美容室、天気、音楽のページの背景に。',
  prompt:'美容室のトップに、横顔の人の、長い髪を canvas で描いて。髪は230本の線で、場所ごとに向きを返す関数（フローフィールド）に沿って、4pxずつ進めてのばす。頭の近くでは頭の丸みに沿い、離れると左へなびく。「まっすぐ・ゆるい波・強いくせ」のボタンで、向きのゆれの大きさを0.5秒で変えて。カーソルでなでると、その向きに髪がなびいて、1秒ほどでもどるように。',
  html:`
    <canvas aria-hidden="true"></canvas>
    <h5>くせ毛が、<br>いい。</h5><p>美容室なみうち</p>
    <div class="pick" role="group" aria-label="髪のくせ">
      <button type="button" aria-pressed="false">まっすぐ</button>
      <button type="button" aria-pressed="true">ゆるい波</button>
      <button type="button" aria-pressed="false">強いくせ</button>
    </div>`,
  css:`
    .fe-kuse{ --wall:#7fbcae; --ink:#2a1416; background:var(--wall); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-kuse canvas{ position:absolute; inset:0 0 44px; width:100%; height:calc(100% - 44px); touch-action:pan-y; }
    .fe-kuse h5{ position:absolute; left:16px; top:12px; margin:0; font-size:25px; font-weight:900; line-height:1.25; pointer-events:none; }
    .fe-kuse p{ position:absolute; right:7px; top:12px; margin:0; font-size:13px; font-weight:700; line-height:1.3; letter-spacing:.04em; writing-mode:vertical-rl; pointer-events:none; }
    .fe-kuse .pick{ position:absolute; inset:auto 0 0; display:grid; grid-template-columns:repeat(3, 1fr); height:44px; background:var(--ink); }
    .fe-kuse button{ border:0; background:none; color:#fff; font-size:14px; font-weight:700; cursor:pointer; }
    .fe-kuse button[aria-pressed=true]{ background:#b5431d; font-weight:900; }
    .fe-kuse button:focus-visible{ outline:3px solid #fff; outline-offset:-5px; }`,
  js:(root) => {
    const canvas = root.querySelector('canvas'), pen = canvas.getContext('2d'), buttons = [...root.querySelectorAll('button')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const COLORS = ['#2a1416', '#3d1b1a', '#5a2619', '#a8461f'], HEAD = [212, 80], R = 46;   // 頭の中心と半径（高さ186の絵の中の場所）
    const CURL = [.1, .8, 2.1];                                                              // まっすぐ・ゆるい波・強いくせ
    let k = 1, left = 0, curl = CURL[1], want = curl, wind = [0, 0], hand = null, last = 0, frame = 0, seen = true;

    // ここが主役：その場所（x, y）で、線がどちらへ進むかを返す
    const flow = (x, y, t) => {
      const dx = (x - HEAD[0]) / R, dy = (y - HEAD[1]) / R, near = 1 / (1 + Math.exp((-dx - .95) * 9));   // 頭の上なら1、後ろへ離れると0
      const along = y * .6 - x * .8, side = x * .6 + y * .8;                                 // 毛先へ向かう長さと、束の横の位置
      const wave = Math.sin(along * .05 - t * .9) + .5 * Math.sin(side * .07 + along * .02 - t * .6) + Math.max(0, curl - 1) * 1.3 * Math.sin(along * .19 + side * .03 - t * .5);
      const a = Math.PI * (.8 - curl * .035) + wave * Math.min(curl, 1.1) * .5;                              // なびく向き：左の、少し下
      let vx = Math.cos(a) * (1 - near) - near, vy = Math.sin(a) * (1 - near) - dx * Math.max(.1, .5 - dy) * near;   // 頭の上では、丸みに沿う
      if (hand){ const touch = Math.exp(-((x - hand[0]) ** 2 + (y - hand[1]) ** 2) / 1800); vx += wind[0] * touch; vy += wind[1] * touch; }
      return Math.atan2(vy, vx);
    };
    const hairs = Array.from({ length:230 }, (_, i) => { const p = i / 230, r = (n) => { const s = Math.sin((i + 1) * n) * 43758.5; return s - Math.floor(s); };
      return { x:243 - 34 * p ** .8 - 14 * p ** 4 + r(12.9) * 4, y:47 + 84 * p + r(78.2) * 4, length:46 + r(39.4) * 22, lag:r(61.3) * .7, color:COLORS[Math.floor(r(93.9) ** 1.6 * 4)], width:1 + r(27.1) * 1.3 }; });

    const draw = (t, grow) => {
      pen.setTransform(k, 0, 0, k, left, 0); pen.clearRect(-left / k, 0, canvas.width / k, 186);
      pen.fillStyle = '#f0b08c'; pen.fill(new Path2D('M205 40C236 36 250 50 253 68C254 74 253 77 255 81L266 97C267 100 265 102 260 102L262 108L258 111L261 115C261 119 257 120 257 124C258 133 251 138 238 136C233 143 233 150 237 158C246 166 270 170 276 186H180C190 172 194 160 190 136Z'));
      pen.fillStyle = '#2a1416'; pen.fill(new Path2D('M246 50C236 30 196 26 176 52C162 76 168 116 186 136L200 132C198 110 214 104 216 90C218 76 232 66 246 50Z'));
      pen.strokeStyle = '#2a1416'; pen.lineWidth = 2; pen.lineCap = 'round'; pen.stroke(new Path2D('M239 84Q244 88 250 85M237 74Q244 69 251 73'));
      for (const h of hairs){
        let { x, y } = h; pen.beginPath(); pen.moveTo(x, y);
        for (let i = 0; i < h.length * grow; i++){ const a = flow(x, y, t - h.lag); x += Math.cos(a) * 4; y += Math.sin(a) * 4; pen.lineTo(x, y); }
        pen.strokeStyle = h.color; pen.lineWidth = h.width; pen.stroke();
      }
    };

    const clock = canvas.animate(null, { duration:1e7, iterations:Infinity });               // 時計。止める・遅くするが、これ1つで済む
    const tick = () => {
      if (!still) frame = requestAnimationFrame(tick);                                       // 動きを減らす設定では、くり返さずに1枚だけ描く
      if (!seen && !still) return;
      const t = still ? 3.6 : clock.currentTime / 1000, d = Math.min(.05, Math.max(0, t - last)); last = t;
      curl += (want - curl) * (still ? 1 : 1 - Math.exp(-d * 7)); wind = wind.map((v) => v * Math.exp(-d * 2.4));
      draw(t, still ? 1 : 1 - .75 * (1 - Math.min(1, t / 1.4)) ** 3);
    };
    const size = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
      k = canvas.height / 186; left = canvas.width - 298 * k;                                // 右にそろえる
      if (!frame) tick();
    });
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    size.observe(canvas); watch.observe(canvas);

    canvas.addEventListener('pointermove', (e) => {                                          // なでた向きと速さを、風として足す
      if (still) return;
      const b = canvas.getBoundingClientRect(), s = 186 / b.height, p = [(e.clientX - b.right) * s + 298, (e.clientY - b.top) * s];
      if (hand) wind = [0, 1].map((i) => Math.max(-3, Math.min(3, wind[i] * .8 + (p[i] - hand[i]) * .25)));
      hand = p;
    });
    buttons.forEach((b, i) => b.addEventListener('click', () => { want = CURL[i]; buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); if (still) tick(); }));
    return () => { cancelAnimationFrame(frame); size.disconnect(); watch.disconnect(); clock.cancel(); };
  },
}),

] });
})();
