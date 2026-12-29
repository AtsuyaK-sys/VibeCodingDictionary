/* Webデザイン・アニメーション辞典 — あとから足した項目：Canvasで描く（WD は data/web-design-core.js） */
(function(){
const SEEN = '2026年12月29日';   // 出典を確かめた日

WD.add('svg', { title:'Canvasで、数の多い絵と、指に合わせて変わる絵を描く', note:'何百本もの線や、何百個もの点は、1つずつ部品にすると重くなります。Canvas なら、1枚の紙に1こまずつ描き直すだけなので、数が多くてもなめらかに動きます。紙に描いた物は読み上げられないので、文字とボタンは紙の外に置きます。', items:[

/* ---------- 1. 流れに沿って線を引く ---------- */
WD.item({
  cls:'fe-kuse', name:'流れに沿って線を引く（フローフィールド）', en:'flow field', tags:['たくさんの線','髪・風・水'], hint:'髪をなでる',
  desc:'画面のどこにも「進む向き」を決めておき、<b>向きに沿って少しずつ進みながら線をのばす</b>。何百本引いても流れがそろうので、髪・風・水・木目に見える。美容室、天気、音楽のページの背景に。',
  prompt:'美容室のトップに、ひと束の栗色の髪を canvas で描いて。髪は420本の細い線で、場所ごとに向きを返す関数（フローフィールド）に沿って、5pxずつ進めて右から左へのばす。線の向きが光と直角に近い所ほど明るい色にして、つやを出す。「まっすぐ・ゆるい波・強いくせ」で、向きのゆれを0.5秒で変えて。なでると、その向きになびいてつやが走り、1秒ほどでもどる。見出しには重ねない。',
  html:`
    <canvas aria-hidden="true"></canvas>
    <h5>くせを、<br>読む。</h5><p>美容室 なみうち</p>
    <div class="pick" role="group" aria-label="髪のくせ">
      <button type="button" aria-pressed="false"><span>まっすぐ</span></button>
      <button type="button" aria-pressed="true"><span>ゆるい波</span></button>
      <button type="button" aria-pressed="false"><span>強いくせ</span></button>
    </div>`,
  css:`
    .fe-kuse{ --wall:#d3dadb; --ink:#241512; background:linear-gradient(200deg, #e4e9e9, var(--wall) 60%, #c3cccd); color:var(--ink); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fe-kuse canvas{ position:absolute; inset:0 0 44px; width:100%; height:calc(100% - 44px); mask:linear-gradient(#000 calc(100% - 14px), transparent); touch-action:pan-y; }
    .fe-kuse h5{ position:absolute; left:16px; top:12px; margin:0; font-size:41px; font-weight:400; line-height:1.1; letter-spacing:-.04em; pointer-events:none; }
    .fe-kuse p{ position:absolute; right:16px; top:15px; margin:0; font-size:12px; line-height:1.4; letter-spacing:.06em; pointer-events:none; }
    .fe-kuse .pick{ position:absolute; inset:auto 16px 0; display:flex; justify-content:space-between; height:45px; border-top:1px solid #24151259; }
    .fe-kuse button{ min-width:70px; padding:0; border:0; background:none; font-size:14px; cursor:pointer; }
    .fe-kuse span{ padding-bottom:3px; background:linear-gradient(var(--ink), var(--ink)) 0 100% / 0 1px no-repeat; transition:background-size .4s cubic-bezier(.2,.7,.1,1); }
    .fe-kuse [aria-pressed=true] span{ background-size:100% 1px; }
    @media (prefers-reduced-motion:reduce){ .fe-kuse span{ transition:none; } }
    .fe-kuse button:focus-visible{ outline:2px solid var(--ink); outline-offset:-5px; }`,
  js:(root) => {
    const canvas = root.querySelector('canvas'), pen = canvas.getContext('2d'), buttons = [...root.querySelectorAll('button')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, STEP = 5, LIGHT = 1.15;   // 1回に進む長さと、光の向き
    const SHADE = [[29, 13, 10], [61, 30, 20], [110, 61, 38], [179, 120, 82], [240, 208, 178]], LEVELS = 28;   // 毛の色。暗い順に5つ。間は、28段に細かく分ける
    const TONES = Array.from({ length:LEVELS }, (_, i) => { const v = i / LEVELS * 4, n = Math.floor(v); return `rgb(${SHADE[n].map((c, j) => Math.round(c + (SHADE[n + 1][j] - c) * (v - n)))})`; });
    const CURL = [[.03, 0, .1, .15], [.46, 0, .12, .03], [.12, .86, .112, .02]];   // [大きな波, 小さな波, 下へのかたむき, 毛先のすぼまり]。まっすぐ・ゆるい波・強いくせ
    let k = 1, W = 290, curl = CURL[1], want = curl, wind = [0, 0], hand = null, last = 0, frame = 0, seen = true;

    // ここが主役：その場所（x, y）で、線がどちらへ進むかを返す。x は右の端を0として、左へマイナス
    const flow = (x, y, t, near, own) => {
      const far = y * .4 - x * .92, sway = Math.sin(t * .7);   // 毛先へどれだけ来たかと、行って帰るゆれ（進み続けると、髪が見出しに重なる）
      const big = Math.sin(3.4 - far * .026 + sway * .4) + .45 * Math.sin(y * .03 - far * .01 - 1.5 - sway * .3), small = Math.sin(far * -.125 + y * .01 + t * .7);
      const wide = Math.min(1, 290 / W), a = Math.PI * (1 - curl[2] * wide) + big * curl[0] * (.4 + .6 * wide) + small * curl[1];   // 左の、少し下へ。幅の広い画面では、ゆるやかに
      const turn = Math.cos(a) * wind[1] - Math.sin(a) * wind[0];
      return a + Math.max(-.5, Math.min(.12, turn * .4)) * near * (.9 + own * .2);   // なでた方へ、向きを曲げる。上へは少しだけ（見出しがあるため）
    };
    const rand = (n) => { const s = Math.sin(n) * 43758.5; return s - Math.floor(s); };
    const hairs = Array.from({ length:420 }, (_, i) => ({ y:42 + 70 * ((i % 60 + rand(i * 7.1)) / 60), lag:(rand(i * 3.7) - .5) * .5, long:.66 + rand(i * 9.3) ** .6 * .42, tone:rand(i * 5.3) * .26, own:rand(i * 2.9), from:rand(i * 8.3) * STEP }));

    const draw = (t, grow) => {
      pen.setTransform(k, 0, 0, k, canvas.width, 0); pen.clearRect(-W, 0, W, 186);
      const paths = TONES.map(() => new Path2D()), rub = Math.min(1, Math.hypot(...wind) / 2.5);   // 明るさごとに線をまとめて、28回だけで塗る
      for (const h of hairs){
        let x = 2 + h.from, y = h.y, before = -1;              // 始まりを1本ずつずらすと、色の変わり目がそろわず、なめらかに見える
        for (let i = Math.min(W + 6, 380) / STEP * h.long * grow; i > 0; i--){
          const near = hand ? Math.exp(-((x - hand[0]) ** 2 + (y - hand[1]) ** 2) / 7000) : 0;
          let a = flow(x, y, t - h.lag, near, h.own) + (h.y - 77) / 70 * curl[3]; a += Math.max(0, Math.PI - a) * Math.max(0, Math.min(1, (y - 125 - h.own * 20) / 35));   // 下の線に近づいたら、横にねかせる
          const shine = Math.abs(Math.sin(a - LIGHT + .6 * Math.sin(x * .021 + 1.2))) ** 11 + near ** 5 * rub * (.08 + h.own * .5);   // 光と直角に近い所と、なでた所に、つやが出る
          const n = Math.min(LEVELS - 1, Math.floor((shine * .72 + h.tone) * LEVELS));
          if (n !== before) paths[n].moveTo(x, y);
          x += Math.cos(a) * STEP; y += Math.sin(a) * STEP; paths[n].lineTo(x, y); before = n;
        }
      }
      pen.lineWidth = .75; pen.lineJoin = 'round';
      paths.forEach((path, i) => { pen.strokeStyle = TONES[i]; pen.stroke(path); });
    };

    const clock = canvas.animate(null, { duration:1e7, iterations:Infinity });   // 時計。止める・遅くするが、これ1つで済む
    const tick = () => {
      if (!still) frame = requestAnimationFrame(tick);         // 動きを減らす設定では、くり返さずに1枚だけ描く
      if (!seen && !still) return;
      const t = still ? 3 : clock.currentTime / 1000, d = Math.min(.05, Math.max(0, t - last)); last = t;
      curl = curl.map((c, i) => c + (want[i] - c) * (still ? 1 : 1 - Math.exp(-d * 7))); wind = wind.map((v) => v * Math.exp(-d * 1.7));
      draw(t, still ? 1 : 1 - .8 * (1 - Math.min(1, t / 1.4)) ** 4);
    };
    const size = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr;
      k = canvas.height / 186; W = canvas.width / k; if (!frame) tick();
    });
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    size.observe(canvas); watch.observe(canvas);

    const at = (e) => { const b = canvas.getBoundingClientRect(), s = 186 / b.height; return [(e.clientX - b.right) * s, (e.clientY - b.top) * s]; };
    canvas.addEventListener('pointerdown', (e) => { if (still) return; hand = at(e); wind = [0, 1.6]; });   // 指で1回さわっただけでも、そこが少し沈む
    canvas.addEventListener('pointermove', (e) => {            // なでた向きと速さを、風として足す
      if (still) return;
      const p = at(e); if (hand) wind = [0, 1].map((i) => Math.max(-2.5, Math.min(2.5, wind[i] * .8 + (p[i] - hand[i]) * .2)));
      hand = p;
    });
    buttons.forEach((b, i) => b.addEventListener('click', () => { want = CURL[i]; buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); if (still) tick(); }));
    return () => { cancelAnimationFrame(frame); size.disconnect(); watch.disconnect(); clock.cancel(); };
  },
}),

/* ---------- 2. 文字で描き直す ---------- */
WD.item({
  cls:'fe-tsuki', name:'写真を、文字で描き直す（アスキーアート）', en:'ASCII art from image', tags:['写真','文字'], hint:'月をなぞる',
  desc:'写真を小さなます目に分け、<b>明るいますには画数の多い字、暗いますには少ない字</b>を置く。離れると絵、近くでは文字に見える。本・音楽・プログラミングの催しに。字が小さすぎると、ただの点になる。',
  prompt:'夜の古本市の告知に、大きな月を文字だけで描いて。canvas に月の写真を8pxのます目まで縮めて明るさを読み、「・ノくの人本古市夜読書」の字を、先にインクの量をはかってうすい順に並べ、明るいますほどこい字を置く。開いた時は写真のまま出し、1.6秒で上から順に文字へ置きかえる。月には球の陰をかけ、カーソルや指の方から光が当たるように。字の大きさは6〜18pxのつまみで。',
  html:`
    <canvas role="img" aria-label="文字で描いた月"></canvas>
    <h5>夜の<br>古本市</h5>
    <p>10月9日（土）<br>19時から翌1時</p>
    <label>字の大きさ<input type="range" min="6" max="18" value="8"></label>`,
  css:`
    .fe-tsuki{ --night:#10151d; --moon:#e9e4d4; background:var(--night); color:var(--moon); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fe-tsuki canvas{ position:absolute; inset:0; width:100%; height:100%; touch-action:pan-y; }
    .fe-tsuki h5{ position:absolute; left:16px; top:12px; margin:0; font-size:44px; font-weight:400; line-height:1.08; letter-spacing:-.03em; pointer-events:none; }
    .fe-tsuki p{ position:absolute; left:18px; top:116px; margin:0; font-size:12px; line-height:1.7; pointer-events:none; }
    .fe-tsuki label{ position:absolute; left:18px; bottom:4px; font-size:12px; line-height:1; }
    .fe-tsuki input{ display:block; width:104px; height:32px; margin:0; appearance:none; background:linear-gradient(var(--moon), var(--moon)) 50% / 100% 1px no-repeat; cursor:pointer; }
    .fe-tsuki input::-webkit-slider-thumb{ appearance:none; width:11px; height:11px; border-radius:50%; background:var(--moon); }
    .fe-tsuki input::-moz-range-thumb{ width:11px; height:11px; border:0; border-radius:50%; background:var(--moon); }
    .fe-tsuki input:focus-visible{ outline:2px solid var(--moon); outline-offset:-4px; }`,
  js:(root) => {
    const canvas = root.querySelector('canvas'), pen = canvas.getContext('2d'), range = root.querySelector('input');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, FONT = '"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif';
    const REST = [-.5, -.24]; let light = REST, aim = REST, moon = [0, 0, 1], shot = null, before = '', frame = 0, seen = true;

    // 使う字のインクの量をはかって、うすい順に並べる
    const ruler = Object.assign(document.createElement('canvas'), { width:20, height:20 }).getContext('2d', { willReadFrequently:true });
    const ink = (c) => { ruler.clearRect(0, 0, 20, 20); ruler.font = '900 18px ' + FONT; ruler.fillText(c, 1, 16); return ruler.getImageData(0, 0, 20, 20).data.reduce((n, v) => n + v, 0); };
    const chars = ['　', ...'・ノくの人本古市夜読書'].map((c) => [ink(c), c]).sort((a, b) => a[0] - b[0]).map((c) => c[1]);

    const draw = (edge) => {                                   // edge：上からどこまでを文字にするか（0〜1）
      const W = canvas.width, H = canvas.height, k = H / 230, px = range.value * k, R = 106 * k, cx = Math.max(W - 114 * k, 258 * k), cy = 116 * k; moon = [cx, cy, R];
      pen.clearRect(0, 0, W, H); pen.font = '900 ' + px + 'px ' + FONT; pen.textAlign = 'center'; pen.textBaseline = 'middle';
      for (let y = cy % px - px; y < H * edge; y += px) for (let x = cx % px - px; x < W + px; x += px){
        const l = photo((x - cx) / R, (y - cy) / R); if (l <= 0) continue;
        // ここが主役：明るさ（0〜1）で、並べた字の何番目を置くかを決める
        pen.fillStyle = `rgba(233, 228, 212, ${Math.min(1, .3 + l * .85)})`;
        pen.fillText(chars[Math.min(chars.length - 1, Math.floor(l * chars.length))], x, y);
      }
      if (edge < 1){                                           // まだの所は、写真のまま見せる
        if (!shot){ shot = pen.createImageData(W, H); for (let i = 0; i < W * H; i++) shot.data.set([233, 228, 212, 255 * photo((i % W - cx) / R, (Math.floor(i / W) - cy) / R)], i * 4); }
        const top = Math.round(H * edge); pen.putImageData(shot, 0, 0, 0, top, W, H - top);
        pen.fillStyle = '#e9e4d4'; pen.fillRect(0, top, W, k);
      }
    };

    // 絵：月。中心を0・ふちを1とした場所の明るさを返す。自分のサイトでは、ここを写真の明るさに替える（drawImage で縮めて、getImageData で読む）
    const TABLE = Float32Array.from({ length:65536 }, (_, n) => { const s = Math.sin((n & 255) * 127.1 + (n >> 8) * 311.7) * 43758.5; return s - Math.floor(s); });   // でたらめな数は、先に表にしておく。点ごとに計算するより、ずっと速い
    const hash = (i, j) => TABLE[(j & 255) << 8 | i & 255];
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
    const grain = (x, y, s) => noise((x * .8 - y * .6) * s, (x * .6 + y * .8) * s);
    const photo = (x, y) => {
      const r = x * x + y * y; if (r > 1) return 0;
      const z = Math.sqrt(1 - r), lx = light[0], ly = light[1], lz = Math.sqrt(Math.max(.05, 1 - lx * lx - ly * ly));
      const u = x + (grain(x + 5, y, 4) - .5) * .3, v = y + (grain(x, y + 5, 4) - .5) * .3;
      const sea = noise(u * 2.3 + 7, v * 2.3 + 3) * .6 + grain(u, v, 5.3) * .24 + noise(x * 13, y * 13) * .1 + grain(x, y, 31) * .06;   // 海とよばれる、暗い所
      const sun = Math.max(0, x * lx + y * ly + z * lz + (grain(x, y, 19) - .5) * .16 + (noise(x * 41, y * 41) - .5) * .1);          // 光の当たる向き
      return sun ** .62 * (1 - Math.max(0, Math.min(1, (sea - .47) * 5)) * .56) * Math.min(1, (1 - r) * 40);
    };

    const clock = canvas.animate(null, { duration:1e7, iterations:Infinity });   // 時計。止める・遅くするが、これ1つで済む
    const tick = () => {
      if (!still) frame = requestAnimationFrame(tick);         // 動きを減らす設定では、くり返さずに1枚だけ描く
      if (!seen && !still) return;
      const edge = still ? 1 : Math.min(1, Math.max(0, clock.currentTime - 300) / 1600);   // はじめの0.3秒は、写真だけ
      light = light.map((v, i) => still || Math.abs(aim[i] - v) < .002 ? aim[i] : v + (aim[i] - v) * .1);
      const now = [edge, light, range.value, canvas.width].join(); if (now === before) return;   // 変わった時だけ描く
      before = now; draw(edge);
    };
    const size = new ResizeObserver(() => { const dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr; shot = null; before = ''; if (!frame) tick(); });
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    size.observe(canvas); watch.observe(canvas);

    const shine = (e) => {                                     // カーソルや指のある側から、光を当てる
      const b = canvas.getBoundingClientRect(), s = canvas.width / b.width, x = ((e.clientX - b.left) * s - moon[0]) / moon[2], y = ((e.clientY - b.top) * s - moon[1]) / moon[2], far = Math.max(1, Math.hypot(x, y) / .93);
      aim = [x / far, y / far]; if (still) tick();
    };
    canvas.addEventListener('pointerdown', shine); canvas.addEventListener('pointermove', shine);
    canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'touch') return; aim = REST; if (still) tick(); });   // 指は、離した所に光を残す
    range.addEventListener('input', () => { if (still) tick(); });
    return () => { cancelAnimationFrame(frame); size.disconnect(); watch.disconnect(); clock.cancel(); };
  },
}),

/* ---------- 3. 署名欄 ---------- */
WD.item({
  cls:'fe-shomei', name:'書く速さで、太さが変わる署名欄', en:'signature pad with variable stroke width', tags:['手書き','申しこみ'], hint:'線の上に書く',
  desc:'指やマウスで名前を書く欄。<b>ゆっくり書くと太く、速く払うと細く</b>なり、本物のペンの線に近づく。受け渡し、申しこみ、同意の確認に。書きまちがえた時の「書き直す」「1つもどす」と、手で書けない人が名前を打つ欄も置く。',
  prompt:'画廊の作品受け渡し証に、手書きの署名欄を付けて。深い緑の地に、銀色の線で。canvas に指・マウス・ペンで書け、速く動かすほど線を細く（10pxから1pxまで）し、点と点はなめらかな曲線でつなぐ。「書き直す」「1つもどす」「画像で保存（PNG）」と、手で書けない人が名前を打つ欄も付けて。何も書いていない時は、ボタンを押せないように。書いている間は、ページをスクロールさせないで。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Klee+One:wght@600&display=swap">`,
  html:`
    <h5>作品受け渡し証</h5><span>画廊 みぎわ</span>
    <canvas role="img" aria-label="署名を書く欄" tabindex="-1"></canvas>
    <div class="row"><p role="status">これは見本の署名です</p><input type="text" maxlength="8" autocomplete="name" aria-label="名前を打って書く" placeholder="打って書く"></div>
    <div class="bar"><button type="button" data-do="clear">書き直す</button><button type="button" data-do="undo">1つもどす</button><button type="button" data-do="save">画像で保存</button></div>`,
  css:`
    .fe-shomei{ --cloth:#1f342e; --silver:#e6e8dd; background:var(--cloth); color:var(--silver); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-shomei h5{ position:absolute; right:14px; top:12px; margin:0; font:400 17px/1.2 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.01em; writing-mode:vertical-rl; }
    .fe-shomei span{ position:absolute; right:41px; top:13px; font-size:12px; line-height:1.2; letter-spacing:.04em; writing-mode:vertical-rl; }
    .fe-shomei canvas{ position:absolute; left:0; top:4px; width:calc(100% - 64px); height:140px; cursor:crosshair; touch-action:none; }   /* none：書いている間、ページを動かさない。線の下まで広げて、g や y のはねも書けるように */
    .fe-shomei .row{ position:absolute; left:16px; right:16px; top:142px; display:flex; justify-content:space-between; }
    .fe-shomei .row::before{ content:""; position:absolute; left:0; right:48px; top:-26px; height:1px; background:#e6e8dd80; }
    .fe-shomei p{ margin:0; font-size:12px; line-height:44px; }
    .fe-shomei input{ width:96px; height:44px; padding:0; border:0; border-radius:0; background:linear-gradient(#e6e8dd80, #e6e8dd80) 0 34px / 100% 1px no-repeat; color:inherit; font-size:14px; }
    .fe-shomei input::placeholder{ color:#a9b7ae; font-size:12px; opacity:1; }
    .fe-shomei .bar{ position:absolute; inset:auto 16px 0; display:grid; grid-template-columns:auto auto 1fr; gap:20px; height:44px; }
    .fe-shomei button{ margin:0 -6px; padding:0 6px; border:0; background:none; font-size:13px; font-weight:500; text-align:left; cursor:pointer; }
    .fe-shomei button[data-do=save]{ text-align:right; }
    .fe-shomei button:disabled{ color:#8fa098; cursor:default; }
    .fe-shomei :is(button, canvas):focus-visible{ outline:2px solid var(--silver); outline-offset:-2px; }
    .fe-shomei input:focus-visible{ outline:2px solid var(--silver); outline-offset:3px; }`,
  js:(root) => {
    const canvas = root.querySelector('canvas'), pen = canvas.getContext('2d'), say = root.querySelector('p'), field = root.querySelector('input'), buttons = [...root.querySelectorAll('button')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, THICK = 10, THIN = .9;
    let ink = [], typed = '', past = [], now = null, sample = true, frame = 0;   // 書いた線、打った名前、もどすための控え

    // 1つの点を足す。x・y は、欄の左上からの px。t はミリ秒
    const add = (line, x, y, t) => {
      const last = line[line.length - 1]; if (!last) return line.push({ x, y, t, w:THICK * .28 });
      const far = Math.hypot(x - last.x, y - last.y), speed = far / Math.max(1, t - last.t); if (far < 1.2) return;
      // ここが主役：速いほど細く。前の太さから少しずつ近づけると、太さがなめらかに変わる
      const want = Math.max(THIN, THICK / (1 + (speed * 2.4) ** 1.5));
      line.push({ x, y, t, w:last.w + (want - last.w) * Math.min(1, far / 18) });
    };
    const draw = (color = '#e6e8dd') => {
      const dpr = canvas.width / canvas.clientWidth; pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      pen.strokeStyle = pen.fillStyle = color; pen.lineCap = 'round';
      pen.font = '600 48px "Klee One", "Yu Kyokasho", cursive'; pen.fillText(typed, 16, 94, canvas.clientWidth - 24);
      if (!typed) for (const line of ink){                     // 名前を打っている間も、手書きは消さずに、しまっておく
        if (line.length === 1){ pen.beginPath(); pen.arc(line[0].x, line[0].y, line[0].w / 2, 0, 7); pen.fill(); }
        for (let i = 1; i < line.length; i++){                 // 点と点のまん中どうしを、曲線でつなぐ
          const a = line[Math.max(0, i - 2)], b = line[i - 1], c = line[i];
          pen.beginPath(); pen.lineWidth = (b.w + c.w) / 2; pen.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2); pen.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2); pen.stroke();
        }
      }
      buttons.forEach((b) => { b.disabled = sample || !(b.dataset.do === 'undo' ? past.length : typed || ink.length); });
    };
    const start = () => { if (sample){ sample = false; ink = []; cancelAnimationFrame(frame); clock.cancel(); } say.textContent = ''; };   // 見本を書いている途中でも、そこで止めて消す
    const keep = () => past.push([ink.slice(), typed]);        // 変える前の姿を控えておくと、「書き直す」も「打つ」も、あとからもどせる

    const write = (e) => { const b = canvas.getBoundingClientRect(), all = e.getCoalescedEvents ? e.getCoalescedEvents() : []; for (const p of all.length ? all : [e]) add(now, p.clientX - b.left, p.clientY - b.top, p.timeStamp); draw(); };
    canvas.addEventListener('pointerdown', (e) => { if (e.button || now) return; canvas.setPointerCapture(e.pointerId); start(); keep(); if (typed){ typed = field.value = ''; ink = []; } now = []; ink.push(now); write(e); });
    canvas.addEventListener('pointermove', (e) => { if (now) write(e); });
    ['pointerup', 'pointercancel'].forEach((type) => canvas.addEventListener(type, () => { now = null; }));
    canvas.addEventListener('touchstart', (e) => e.preventDefault(), { passive:false });   // 指ではやく払ったすぐあとに押したボタンを、ブラウザが無視しないようにする
    field.addEventListener('input', () => {
      start(); if (!typed !== !field.value) keep(); typed = field.value; if (typed && ink.length) say.textContent = '手書きは残してあります';
      draw(); document.fonts.load('600 48px "Klee One"', typed).then(() => draw(), () => 0);
    });
    const save = () => { draw('#16223a'); canvas.toBlob((file) => {   // 画像は、白い紙に置けるように、こい色で書き出す
      const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = 'shomei.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      say.textContent = '保存しました';
    }); draw(); };
    buttons.forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.do === 'save') return save();
      start(); const undo = b.dataset.do === 'undo'; if (undo) [ink, typed] = past.pop(); else { keep(); ink = []; typed = ''; }
      field.value = typed; say.textContent = typed || ink.length ? '' : '上に書いてください'; draw();
      if (b.disabled) canvas.focus({ preventScroll:true });    // 押せなくなったボタンに、キーの位置を残さない。打つ欄へは移さない（スマホで、キーボードが開くため）
    }));

    // 見本の署名。開いた時に、同じしくみで1回だけ書いてみせる。通る点を曲線でつなぎ、曲がる所ほどゆっくり進む
    const DEMO = [[[70, 12], [60, 38], [44, 71], [26, 98]], [[122, 5], [92, 30], [50, 56], [64, 59], [80, 77], [98, 91], [112, 75], [126, 54], [124, 68], [122, 80], [136, 66], [148, 54], [146, 66], [146, 77], [158, 64], [166, 57], [166, 68], [172, 71], [182, 63], [196, 49], [212, 28]], [[36, 106], [112, 99], [208, 77]]];
    let when = 250;
    const strokes = DEMO.map((P) => {
      const out = []; let turn = 0;
      for (let i = 0; i < P.length - 1; i++) for (let u = 0; u < 1; u += .1){
        const [a, b, c, d] = [P[i - 1] || P[i], P[i], P[i + 1], P[i + 2] || P[i + 1]], at = (j) => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u ** 3);
        const p = { x:at(0), y:at(1) }, last = out[out.length - 1], far = last ? Math.hypot(p.x - last.x, p.y - last.y) : 0, way = last ? Math.atan2(p.y - last.y, p.x - last.x) : 0;
        turn = turn * .6 + (out.length > 1 ? Math.abs(Math.atan2(Math.sin(way - last.way), Math.cos(way - last.way))) : 0); when += far * (.7 + Math.min(4, turn * 3)); out.push({ ...p, way, t:when });
      }
      when += 90; return out;
    });
    const clock = canvas.animate(null, { duration:when + 200 });
    const demo = () => {
      if (!sample) return;                                     // 書き始めたあとに、見本の線を入れ直さない
      const t = still ? 1e9 : clock.currentTime ?? 1e9;
      ink = strokes.map((s) => { const line = []; for (const p of s) if (p.t <= t) add(line, p.x, p.y, p.t); return line; }).filter((line) => line.length);
      draw(); if (t < when) frame = requestAnimationFrame(demo);
    };
    const size = new ResizeObserver(() => { const dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr; if (sample){ cancelAnimationFrame(frame); demo(); } else draw(); });
    size.observe(canvas);
    return () => { cancelAnimationFrame(frame); sample = false; size.disconnect(); clock.cancel(); };
  },
}),

/* ---------- 4. 四角にほどける切りかえ ---------- */
WD.item({
  cls:'fe-kaori', name:'四角にほどけて、次の写真へ（ピクセルトランジション）', en:'pixel transition', tags:['写真','切りかえ'], hint:'右の字を押す',
  desc:'写真を小さなます目に分け、<b>ますごとに少しずつ時間をずらして、次の写真に替える</b>。替わる直前に、次の写真の平均の色で1回ぬると、画素がほどけるように見える。香水・音楽・映画のページの見せ場に。全部で1秒ほどまでに。',
  prompt:'香水の店のトップで、「霧・墨・杉」の3枚の写真を切りかえて。canvas で写真を19pxのます目に分け、ボタンのある右側から左へ、ますごとに時間をばらつかせて替える。1つのますは、まず次の写真の平均の色で0.14秒ぬり、それから写真を出す。全部で1.1秒。大きな漢字も1字重ねて、いっしょにほどく。途中で別の香りを押しても、そこから続けて替わるように。',
  html:`
    <canvas role="img"></canvas>
    <div class="side"><div role="group" aria-label="香り">
      <button type="button" aria-pressed="true">霧</button><button type="button" aria-pressed="false">墨</button><button type="button" aria-pressed="false">杉</button>
    </div><h5>香房ことのは</h5></div>`,
  css:`
    .fe-kaori{ --side:62px; --black:#131718; --white:#eceae4; background:var(--black); color:var(--white); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fe-kaori canvas{ position:absolute; left:0; top:0; width:calc(100% - var(--side)); height:100%; background:linear-gradient(#70898f, #c4cbc5 45%, #20373a); }   /* 写真ができるまでの一瞬も、黒く見せない */
    .fe-kaori .side{ position:absolute; inset:0 0 0 auto; width:var(--side); display:flex; flex-direction:column; justify-content:space-between; }
    .fe-kaori button{ position:relative; display:block; width:100%; height:46px; padding:0; border:0; background:none; color:#a3aaa8; font-size:21px; cursor:pointer; transition:color .3s; }
    .fe-kaori button::before{ content:""; position:absolute; left:0; top:50%; width:11px; height:1px; background:var(--white); scale:0 1; transform-origin:0 0; transition:scale .5s cubic-bezier(.2,.7,.1,1); }
    .fe-kaori button[aria-pressed=true]{ color:var(--white); }
    .fe-kaori button[aria-pressed=true]::before{ scale:1; }
    .fe-kaori button:focus-visible{ outline:2px solid var(--white); outline-offset:-5px; }
    .fe-kaori h5{ align-self:center; margin:0 0 12px; font-size:12px; font-weight:400; line-height:1; letter-spacing:.02em; writing-mode:vertical-rl; }
    @media (prefers-reduced-motion:reduce){ .fe-kaori button, .fe-kaori button::before{ transition:none; } }`,
  js:(root) => {
    const canvas = root.querySelector('canvas'), pen = canvas.getContext('2d'), buttons = [...root.querySelectorAll('button')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, CELL = 19, TIME = 1100, FLAT = 140;   // ますの大きさ（px）、全部の時間、平均の色で見せる時間（ミリ秒）
    const LABEL = ['霧。谷に下りる朝の香り', '墨。水にほどける香り', '杉。雨あがりの木の香り'];
    let photos = [], now = 0, job = 0, base, clock, frame = 0, W = 0, H = 0, k = 1;
    const copy = (from, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d', { willReadFrequently:true }).drawImage(from, 0, 0, w, h); return c; };

    const go = (i) => {
      buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); canvas.setAttribute('aria-label', LABEL[i]); now = i;
      if (!photos.length) return;
      cancelAnimationFrame(frame); base = copy(canvas, W, H);   // いまの見た目を残しておくと、途中で押されても続きから替わる
      const cols = Math.ceil(W / k / CELL), rows = Math.ceil(H / k / CELL), px = CELL * k;
      const flat = copy(photos[i], cols, rows).getContext('2d').getImageData(0, 0, cols, rows).data;   // ます目の数まで縮めると、平均の色になる
      // ここが主役：ますごとの、替わり始める時刻。右からの遠さ＋でたらめなずれ
      const start = Array.from({ length:cols * rows }, (_, n) => ((1 - n % cols / cols) * .62 + Math.random() * .38) * (TIME - FLAT));
      clock = canvas.animate(null, { duration:TIME });          // 時計。止める・遅くするが、これ1つで済む
      const tick = () => {
        const t = still ? TIME : clock.playState === 'finished' ? TIME : clock.currentTime || 0;
        pen.drawImage(base, 0, 0);
        start.forEach((s, n) => {
          if (t < s) return;
          const x = Math.round(n % cols * px), y = Math.round(Math.floor(n / cols) * px), w = Math.ceil(px);
          if (t < s + FLAT && t < TIME){ pen.fillStyle = `rgb(${flat[n * 4]}, ${flat[n * 4 + 1]}, ${flat[n * 4 + 2]})`; pen.fillRect(x, y, w, w); }
          else pen.drawImage(photos[i], x, y, w, w, x, y, w, w);
        });
        if (t < TIME) frame = requestAnimationFrame(tick);
      };
      still ? tick() : clock.ready.then(tick, () => 0);
    };

    // 絵：自分のサイトでは、ここを写真（<img>）に替える。1点ずつ色を決めて、3枚の風景を描く
    const TABLE = Float32Array.from({ length:65536 }, (_, n) => { const s = Math.sin((n & 255) * 127.1 + (n >> 8) * 311.7) * 43758.5; return s - Math.floor(s); });   // でたらめな数は、先に表にしておく。点ごとに計算するより、ずっと速い
    const hash = (i, j) => TABLE[(j & 255) << 8 | i & 255];
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = (x - i) ** 2 * (3 - 2 * (x - i)), b = (y - j) ** 2 * (3 - 2 * (y - j)); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
    const fbm = (x, y, n = 4) => { let s = 0, a = .5; while (n--){ s += a * noise(x, y); [x, y] = [x * 1.6 - y * 1.2 + 3, x * 1.2 + y * 1.6 + 7]; a *= .5; } return s; };
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const PAINT = [
      (x, y, px, col, tops) => {                                // 霧：奥から順に、尾根を重ねる。尾根の下へ入った深さ（画素）で混ぜると、ふちが階段にならない
        const top = tops[col] ??= [0, 1, 2, 3, 4, 5].map((n) => { const z = n / 5; return .3 + z * .52 - (fbm(x * (1.1 + z) + n * 7.3, n * 3.1) - .47) * (.5 + z * .3) - (noise(x * 60, n) + noise(x * 130, n)) * .012 * z; });
        let c = mix([112, 137, 144], [208, 212, 204], y * 2.2 + fbm(x * 2, y * 5, 3) * .3 - .1);
        top.forEach((at, n) => { const z = n / 5; if (y * px > at * px - .5) c = mix(c, mix(mix([150, 170, 172], [16, 32, 34], z ** 1.2), mix([196, 206, 203], [44, 66, 68], z), (y - at) * (3.4 - z * 2)), (y - at) * px + .5); });
        return c;
      },
      (x, y) => {                                               // 墨：ゆがめた雲の形を、もう一度ゆがめる
        const a = fbm(x * 1.6 + 4, y * 1.6), b = fbm(x * 1.6 + a * 2.6, y * 1.6 - a * 1.9 + 9), d = fbm(x * 1.4 + b * 3.1, y * 1.4 + a * 2.4, 5);
        return mix(mix([214, 219, 217], [92, 104, 110], (d - .28) * 3.2), [13, 16, 20], (d + (y - x) * .2 + b * .3 - .6) * 4.2);
      },
      (x, y) => {                                               // 杉：年輪は、だんだんこくなって急にうすくなる
        const bend = (y - .42 + (fbm(x * .7, y * 1.3, 3) - .5) * .34), r = Math.hypot(bend * 2.3, (x + .5) * .24) * 15 % 1, ring = r ** 2.4 * Math.min(1, (1 - r) * 9) * 1.1;
        const fiber = noise(x * 5, y * 190) * .5 + noise(x * 17, y * 420) * .3;
        return mix(mix([176, 112, 66], [92, 46, 24], ring * .85 + fiber * .3 - .1), [34, 15, 9], (y - x * .45) * .62 + .12);
      },
    ];
    const paint = async (i, fine, rests) => {                   // fine：1pxを何点で描くか。rests：8ミリ秒ごとに手を空ける。1枚を続けて描くと、その間ページが固まる
      const mine = job, h = Math.round(230 * fine), w = Math.round(W / k * fine), c = document.createElement('canvas'), g = c.getContext('2d'), image = g.createImageData(w, h), tops = []; c.width = w; c.height = h;
      for (let y = 0, from = performance.now(); y < h; y++){
        for (let x = 0; x < w; x++){ const v = PAINT[i](x / h, y / h, h, x, tops), dust = (Math.random() - .5) * 11; image.data.set([v[0] + dust, v[1] + dust, v[2] + dust, 255], (y * w + x) * 4); }
        if (rests && performance.now() - from > 8){ await new Promise((next) => setTimeout(next)); from = performance.now(); if (mine !== job) return; }   // 大きさが変わったら、古い絵はそこでやめる
      }
      g.putImageData(image, 0, 0); const big = copy(c, W, H), ink = big.getContext('2d');
      ink.fillStyle = '#eceae4'; ink.font = `400 ${150 * k}px "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif`; ink.fillText('霧墨杉'[i], 8 * k, 208 * k);
      photos[i] = big; if (i === now && (still || clock?.playState !== 'running')) pen.drawImage(big, 0, 0);
    };

    const size = new ResizeObserver(async () => {
      const mine = ++job; await document.fonts.load('400 40px "Shippori Mincho"', '霧墨杉').catch(() => 0); if (mine !== job) return;
      k = Math.min(devicePixelRatio || 1, 2); W = canvas.width = canvas.clientWidth * k; H = canvas.height = canvas.clientHeight * k; if (!W) return;
      cancelAnimationFrame(frame); clock?.cancel(); const first = !photos.length; [0, 1, 2].forEach((i) => paint(i, .25));   // まず粗く、すぐに出す。それから1枚ずつ、細かく描き直す
      if (first && !still) root.animate(null, 700).finished.then(() => { if (now === 0) go(1); }, () => 0);   // 見本なので、開いた時に1回だけ、ひとりでに替える
      for (const i of [now, (now + 1) % 3, (now + 2) % 3]) if (mine === job) await paint(i, i === 1 ? 1 : k, true);   // 線のある絵は、画面と同じ細かさで。ぼんやりした墨は、その半分で足りる
    });
    size.observe(canvas); go(0);
    buttons.forEach((b, i) => b.addEventListener('click', () => { if (i !== now) go(i); }));
    return () => { cancelAnimationFrame(frame); size.disconnect(); now = -1; job = 0; root.getAnimations({ subtree:true }).forEach((a) => a.cancel()); };
  },
}),

/* ---------- 5. 点の格子 ---------- */
WD.item({
  cls:'fe-oto', name:'カーソルのまわりだけ動く、点の格子', en:'interactive dot grid', tags:['点の模様','背景'], hint:'点の上を動かす',
  desc:'小さな点をきちんと並べ、<b>カーソルのまわりの点だけを、波のように大きく・小さくする</b>。遠くの点は動かさないので、静かなまま、さわった所だけが返事をする。音響、時計、通信などの製品のページに。',
  prompt:'据え置きスピーカーの製品ページに、アルミの板にあけた細かい穴のような、点の格子を canvas で描いて。点は6pxおき、半径1.2px。カーソルから70pxほどまでの点だけ、波の形で半径を変え、輪が外へ広がるように。カーソルが外や文字の上にある時は、右上で小さく鳴り続ける。指は1回さわるだけでも効くように。つまみで40〜4000Hzを選び、波の幅と速さを変える。左下の文字の所は、点を消して。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500&display=swap">`,
  html:`
    <canvas aria-hidden="true"></canvas>
    <h5><output>120</output>Hz</h5>
    <label>低い<input type="range" min="0" max="100" value="24" aria-label="音の高さ">高い</label>`,
  css:`
    .fe-oto{ --metal:#c9cccc; --ink:#1f2426; --red:#c8401a; background:linear-gradient(155deg, #dcdedd, var(--metal) 45%, #adb2b3); color:var(--ink); font-family:"Space Grotesk", "Zen Kaku Gothic New", "Hiragino Sans", sans-serif; }
    .fe-oto canvas{ position:absolute; inset:0; width:100%; height:100%; touch-action:pan-y; }
    .fe-oto h5{ position:absolute; left:14px; bottom:47px; margin:0; font-size:17px; font-weight:500; line-height:1; pointer-events:none; }
    .fe-oto output{ margin-right:6px; font-size:70px; letter-spacing:-.06em; line-height:.8; font-variant-numeric:tabular-nums; }
    .fe-oto label{ position:absolute; left:16px; bottom:0; display:flex; align-items:center; gap:10px; height:44px; font-size:12px; font-weight:500; }
    .fe-oto input{ width:112px; height:40px; margin:0; appearance:none; background:linear-gradient(var(--ink), var(--ink)) 50% / 100% 1px no-repeat; cursor:pointer; }
    .fe-oto input::-webkit-slider-thumb{ appearance:none; width:3px; height:20px; background:var(--red); }
    .fe-oto input::-moz-range-thumb{ width:3px; height:20px; border:0; border-radius:0; background:var(--red); }
    .fe-oto input:focus-visible{ outline:2px solid var(--ink); outline-offset:1px; }`,
  js:(root) => {
    const canvas = root.querySelector('canvas'), pen = canvas.getContext('2d'), range = root.querySelector('input'), out = root.querySelector('output');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, GAP = 6, DOT = 1.15, REACH = 54;   // 点の間、点の半径、波がとどく広さ（px）
    let k = 1, W = 290, H = 230, at = [0, 0], to = null, power = 0, phase = 0, last = 0, frame = 0, seen = true;
    const pitch = () => range.value / 100;                     // 0（低い）〜1（高い）
    const fade = (x, y) => Math.min(1, Math.hypot(Math.max(0, x - 200), Math.max(0, H - y - 96)) / 80);   // 左下は、文字のためにあける（0：点が無い〜1）

    const draw = () => {
      pen.setTransform(k, 0, 0, k, 0, 0); pen.clearRect(0, 0, W, H);
      const holes = new Path2D(), edges = new Path2D(), wave = Math.PI * 2 / (74 * .27 ** pitch());   // 低い音ほど、波の幅を広く
      for (let y = GAP / 2; y < H; y += GAP) for (let x = W - GAP / 2; x > 0; x -= GAP){
        const far = Math.hypot(x - at[0], y - at[1]);
        // ここが主役：カーソルからの遠さで波を作り、離れるほど弱くする
        const push = Math.sin(far * wave - phase) * Math.exp(-((far / REACH) ** 2) / 2) * power;
        const r = Math.min(2.9, (DOT + push * 2.2) * fade(x, y)); if (r < .12) continue;
        holes.moveTo(x + r, y); holes.arc(x, y, r, 0, 7);
        edges.moveTo(x + .4 + r, y + .7); edges.arc(x + .4, y + .7, r, 0, 7);
      }
      pen.fillStyle = '#f3f4f3'; pen.fill(edges);              // 穴のふちに当たる光
      pen.fillStyle = '#23292c'; pen.fill(holes);
    };

    const clock = canvas.animate(null, { duration:1e7, iterations:Infinity });   // 時計。止める・遅くするが、これ1つで済む
    const tick = () => {
      if (!still) frame = requestAnimationFrame(tick);         // 動きを減らす設定では、くり返さずに1枚だけ描く
      if (!seen && !still) return;
      const t = clock.currentTime / 1000, d = Math.min(.05, Math.max(0, t - last)), home = [W * .7, 78]; last = t;
      at = at.map((v, i) => v + ((to || home)[i] - v) * (still ? 1 : 1 - Math.exp(-d * 11)));
      power += ((to ? 1 : .62) - power) * (still ? 1 : 1 - Math.exp(-d * 5));
      phase = still ? 1.2 : phase + d * (3.4 + pitch() * 6);
      draw();
    };
    const size = new ResizeObserver(() => {
      k = Math.min(devicePixelRatio || 1, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * k; canvas.height = H * k;
      if (!to) at = [W * .7, 78]; if (!frame) tick();
    });
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    size.observe(canvas); watch.observe(canvas);

    const point = (e) => {                                     // 点の無い所（文字の上）では、もとの位置で鳴らし続ける
      const b = canvas.getBoundingClientRect(), p = [e.clientX - b.left, e.clientY - b.top]; to = e.target === canvas && fade(...p) > .4 ? p : null; if (still) tick();
    };
    root.addEventListener('pointerdown', point); root.addEventListener('pointermove', point);
    root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'touch') return; to = null; if (still) tick(); });   // 指は、さわった所に残す
    const show = () => { const hz = 40 * 100 ** pitch(); out.value = (hz < 1000 ? Math.round(hz / 5) * 5 : Math.round(hz / 100) * 100); range.setAttribute('aria-valuetext', out.value + 'ヘルツ'); if (still && k) tick(); };
    range.addEventListener('input', show); show();
    return () => { cancelAnimationFrame(frame); size.disconnect(); watch.disconnect(); clock.cancel(); };
  },
}),

/* ---------- 6. 名前から決まる模様 ---------- */
WD.item({
  cls:'fe-namae', name:'名前から決まる、自分だけの模様', en:'generative guilloche pattern from name (seeded random)', tags:['会員証','同じ名前は同じ模様'], hint:'名前を打ちかえる',
  desc:'名前の字を数に変え、その数で<b>形の種類・線の本数・回し方を決めて</b>、お札のような細かい線の模様を描く。同じ名前なら、いつでも同じ模様になる。会員証、チケット、写真の無い人の印に。本人の確かめには使えない。',
  prompt:'音楽堂の友の会の会員証を作って。名前を打つと、その字から数（ハッシュ）を1つ作り、それを種にした乱数で、お札の飾りのような0.6pxの線の模様（ギロシェ）を canvas に描く。主役は花びら・だ円・多角形・ゆれる輪・糸車から、外の輪と中心も3種類から選び、本数と回し方も変える。1字打つごとに、0.9秒でぐるりと描き直す。同じ名前なら必ず同じ模様に。Math.random は使わないで。',
  html:`
    <canvas role="img" aria-label="名前から作った、細い線の模様"></canvas>
    <label>川辺音楽堂 友の会<input type="text" aria-label="お名前" value="三宅涼" placeholder="お名前" maxlength="10" autocomplete="off"></label>
    <div class="base"><output></output><button type="button">ほかの名前</button></div>`,
  css:`
    .fe-namae{ --mustard:#d2a535; --ink:#2a1b0b; background:var(--mustard); color:var(--ink); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fe-namae canvas{ position:absolute; inset:0; width:100%; height:100%; }
    .fe-namae label{ position:absolute; inset:auto 16px 46px; font-size:12px; line-height:1.3; }
    .fe-namae input{ display:block; width:100%; height:48px; margin-top:4px; padding:0; border:0; border-bottom:1px solid var(--ink); border-radius:0; background:none; color:inherit; font-family:inherit; font-size:38px; letter-spacing:-.02em; }
    .fe-namae input::placeholder{ color:var(--ink); opacity:.7; }
    .fe-namae .base{ position:absolute; inset:auto 16px 0; display:flex; justify-content:space-between; align-items:center; height:46px; font-size:13px; }
    .fe-namae button{ min-height:44px; margin-right:-8px; padding:0 8px; border:0; background:none; color:inherit; font-size:13px; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:5px; cursor:pointer; }
    .fe-namae input:focus-visible{ outline:2px solid var(--ink); outline-offset:1px; }
    .fe-namae button:focus-visible{ outline:2px solid var(--ink); outline-offset:-5px; }`,
  js:(root) => {
    const canvas = root.querySelector('canvas'), pen = canvas.getContext('2d'), field = root.querySelector('input'), out = root.querySelector('output');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, TURN = Math.PI * 2, OTHERS = ['真鍋圭', '水沢なお', '佐伯みお', '藤堂千紘', '三宅涼'];
    let clock, frame = 0, bands = [], next = 0;

    // ここが主役：名前から数を1つ作り、その数を種にして、いつも同じ順に出る乱数を作る
    const seedOf = (name) => { let n = 2166136261; for (const c of name.normalize('NFKC').replace(/\s/g, '')) n = Math.imul(n ^ c.codePointAt(0), 16777619) >>> 0; return n; };
    const dice = (n) => () => { n = n + 0x6d2b79f5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

    const plan = () => {
      bands = []; out.value = 'お名前を入れてください'; if (!field.value.trim()) return;
      const seed = seedOf(field.value), roll = dice(seed), pick = (a, b) => a + Math.floor(roll() * (b - a + 1));
      const n = pick(3, 12), lap = (roll() < .5 ? -1 : 1) * (.2 + roll() * 1.6), soft = roll();
      const oval = (size, thin) => (a, i) => size / Math.hypot(Math.cos(a - i * Math.PI), Math.sin(a - i * Math.PI) / thin), wave = (r, k, w) => (a, i) => r + w * Math.sin(k * a + i * TURN);
      const KINDS = [                                          // 1つの模様は [線の本数, 半径を返す関数(角度, 何本目か 0〜1)]
        [[pick(20, 28), (a, i) => 44 + i * 54 + (5 + i * 24 * (.55 + soft * .4)) * Math.cos((n + 2) * a + i * lap * 3)],                     // 主役：花びら
          [pick(26, 44), oval(104, .3 + soft * .35)],                                                                                       // だ円を、少しずつ回す
          [pick(22, 34), (a, i) => { const s = TURN / (3 + n % 4), b = ((a - i * lap) % s + s) % s - s / 2; return 8 + 103 * (1 - i * .76) * Math.cos(s / 2) / Math.cos(b); }],   // 多角形を、回しながら縮める
          [pick(22, 30), (a, i) => 28 + i * 76 + (6 + soft * 10) * Math.sin(n * a + i * TURN * lap) * Math.sqrt(Math.sin(i * Math.PI))],     // ゆれる輪
          [pick(26, 36), (a, i) => 44 - 4 * Math.cos(i * TURN) + 62 * Math.abs(Math.cos((2 + n % 4) * a / 2 + i * Math.PI)) ** (.5 + soft)]],                 // 糸車
        [[pick(14, 24), wave(128, n * pick(3, 6) + pick(0, 3), 6 + soft * 8)], [pick(5, 9), (a, i) => 116 + i * 22 + 2.5 * Math.sin(40 * a + i * 9)], [2, (a, i) => 120 + i * 36 + 9 * Math.abs(Math.sin(a * (18 + n)))]],   // 外の輪
        [[pick(5, 8), wave(18, n + pick(1, 4), 4 + soft * 5)], [pick(8, 12), oval(24, .42)], [0]],                                           // 中心
      ];
      bands = KINDS.map((kinds) => kinds[Math.floor(roll() * kinds.length)]);
      out.value = 'No. ' + String(seed % 1000000).padStart(6, '0').replace(/(\d{2})/, '$1-');
    };
    const draw = (part) => {
      const dpr = Math.min(devicePixelRatio || 1, 2), W = canvas.width / dpr, H = canvas.height / dpr;
      pen.setTransform(dpr, 0, 0, dpr, 0, 0); pen.clearRect(0, 0, W, H); pen.save(); pen.translate(W - 128, 54);
      pen.strokeStyle = '#2a1b0b'; pen.lineWidth = .6;
      bands.forEach(([count, radius], n) => {
        pen.beginPath();
        for (let i = 0; i < count; i++) for (let s = 0, end = 360 * part; s <= end; s++){
          const a = s / 360 * TURN * (n % 2 ? -1 : 1) - TURN / 4, r = radius(a, i / count);
          pen[s ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
        }
        pen.stroke();
      });
      pen.restore(); const fade = pen.createLinearGradient(0, 80, 0, 116); fade.addColorStop(0, '#0000'); fade.addColorStop(1, '#000');
      pen.globalCompositeOperation = 'destination-out'; pen.fillStyle = fade; pen.fillRect(0, 80, W, H); pen.globalCompositeOperation = 'source-over';   // 下は、名前のためにだんだん消す
    };
    const fit = () => { field.style.fontSize = Math.min(38, (field.clientWidth - 2) / Math.max(1, field.value.length)) + 'px'; };   // 長い名前は、字を小さくして全部見せる
    const show = () => {
      cancelAnimationFrame(frame); clock?.cancel(); fit(); plan(); if (still) return draw(1);
      clock = canvas.animate(null, { duration:900 });          // 時計。止める・遅くするが、これ1つで済む
      const tick = () => { const p = clock.playState === 'finished' ? 1 : (clock.currentTime || 0) / 900; draw(p * p * (3 - 2 * p)); if (p < 1) frame = requestAnimationFrame(tick); };
      clock.ready.then(tick, () => 0);
    };
    const size = new ResizeObserver(() => { const dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = canvas.clientWidth * dpr; canvas.height = canvas.clientHeight * dpr; fit(); clock ? draw(1) : show(); });
    size.observe(canvas);
    field.addEventListener('input', show);
    root.querySelector('button').addEventListener('click', () => { field.value = OTHERS[next++ % OTHERS.length]; show(); });
    return () => { cancelAnimationFrame(frame); size.disconnect(); clock?.cancel(); };
  },
}),

] });
})();
