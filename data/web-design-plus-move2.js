/* Webデザイン・アニメーション辞典 — さらに足した項目：アニメーションとホバー（WD は data/web-design-core.js） */
(function(){
const SEEN = '2026年12月29日';   // 出典を確かめた日

/* ==================== CSSアニメーション ==================== */
WD.add('anim', { title:'見せ場を演出する', note:'最初の画面や、いちばん見せたい1枚のための動きです。どれも、写真・題・線の、順番と速さだけでできています。見せ場は、1つのページに1つにします。', items:[

/* ---------- 1. 写真がゆっくり寄る ---------- */
WD.item({
  cls:'fx-bloom', name:'写真がゆっくり寄る（ケン・バーンズ）', en:'Ken Burns effect', tags:['最初の画面','写真'], hint:'寄り方を選ぶ',
  desc:'止まった写真を、<b>8秒ほどかけて、少しずつ大きくする</b>。動画が無くても、カメラが近づいていくように見える。宿、花、料理の最初の画面に。大きくするのは1.25倍くらいまでにすると、写真がぼやけない。',
  prompt:'椿園の最初の画面で、写真を画面いっぱいに置き、8秒かけてゆっくり動かして。1枚目は scale を1から1.25へ（寄る）、2枚目は1.25から1へ（引く）、3枚目は1.2倍のまま横へ16%動かす。速さは linear で一定に。次の写真へは1秒で重ねて替え、下の細い線で残り時間を見せて。題字が読めるよう、左下だけ暗くして。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaisei+Opti&display=swap&text=%E8%8A%B1%E3%81%B3%E3%82%89%E3%80%81%E7%99%BE%E4%B8%89%E5%8D%81%E6%9E%9A%E3%80%82">`,
  html:`
    <div class="photo">
      <canvas class="shot now" role="img" aria-label="百三十枚の花びらが重なる、紅い椿"></canvas>
      <canvas class="shot" role="img" aria-label="椿の花の中心"></canvas>
      <canvas class="shot" role="img" aria-label="外がわの花びらの重なり"></canvas>
    </div>
    <h5>花びら、<br>百三十枚。</h5>
    <p>沖ノ平椿園　2月20日（土）開園</p>
    <div class="ways">
      <button type="button" aria-pressed="true">寄る</button>
      <button type="button" aria-pressed="false">引く</button>
      <button type="button" aria-pressed="false">横へ</button>
    </div>`,
  css:`
    .fx-bloom{ --time:8s; --near:1.25; --wine:#24060f; --paper:#fdeee6; background:var(--wine); color:var(--paper); }

    /* ここが主役：写真だけを、長い時間をかけて、同じ速さで動かす */
    .fx-bloom .shot:nth-child(1){ --move:fx-bloom-in; }
    .fx-bloom .shot:nth-child(2){ --move:fx-bloom-back; }
    .fx-bloom .shot:nth-child(3){ --move:fx-bloom-side; }
    @keyframes fx-bloom-in{ to{ transform:scale(var(--near)); } }
    @keyframes fx-bloom-back{ from{ transform:scale(var(--near)); } }
    @keyframes fx-bloom-side{ from{ transform:scale(1.2) translateX(8%); } to{ transform:scale(1.2) translateX(-8%); } }

    /* 新しい写真（.now）を、前の写真（.was）の上に、1秒で重ねる */
    .fx-bloom .photo{ position:absolute; inset:0; overflow:hidden; isolation:isolate; }
    .fx-bloom .shot{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:0; }
    .fx-bloom .was{ z-index:1; opacity:1; animation:var(--move) var(--time) linear both; }
    .fx-bloom .now{ z-index:2; opacity:1; animation:fx-bloom-fade 1s both, var(--move) var(--time) linear both; }
    @keyframes fx-bloom-fade{ from{ opacity:0; } }

    .fx-bloom .photo::after{ content:""; position:absolute; inset:0; z-index:3; background:linear-gradient(20deg, var(--wine) 14%, rgb(36 6 15 / .8) 38%, rgb(36 6 15 / 0) 68%); }
    .fx-bloom :is(h5, p, .ways){ position:absolute; left:18px; margin:0; }
    .fx-bloom h5{ bottom:88px; font:400 clamp(34px, 12cqi, 54px)/1.16 "Kaisei Opti", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; }
    .fx-bloom p{ bottom:60px; font-size:12px; line-height:1.6; }
    .fx-bloom .ways{ right:18px; bottom:4px; display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; }
    .fx-bloom button{ position:relative; height:44px; padding:0; border:0; border-top:1px solid rgb(253 238 230 / .35); background:none; font-size:12px; text-align:left; cursor:pointer; }
    .fx-bloom button[aria-pressed=true]::before{ content:""; position:absolute; inset:-1px 0 auto; height:1px; background:var(--paper); transform-origin:0 0; animation:fx-bloom-line var(--time) linear both; }
    @keyframes fx-bloom-line{ from{ transform:scaleX(0); } }
    .fx-bloom button:focus-visible{ outline:2px solid var(--paper); outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .fx-bloom .shot, .fx-bloom button::before{ animation:none; } }`,
  js:(root) => {
    const shots = [...root.querySelectorAll('.shot')], buttons = [...root.querySelectorAll('button')];
    const show = (k) => {
      const before = root.querySelector('.now');
      shots.forEach((s) => s.classList.remove('was', 'now'));
      if (before !== shots[k]) before.classList.add('was');
      shots[k].getBoundingClientRect();   // ここで1度はかると、動きが初めから始まる
      shots[k].classList.add('now');
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
    };
    buttons.forEach((b, k) => b.addEventListener('click', () => show(k)));
    root.addEventListener('animationend', (e) => {   // 線がのびきったら、次の写真へ
      if (e.animationName === 'fx-bloom-line') show((buttons.indexOf(e.target) + 1) % 3);
    });

    // 絵：自分のサイトでは、3枚の canvas を写真（<img>）に替える
    const mix = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const random = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const table = Array.from({ length:512 }, (_, i) => random(i));
    const noise = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return table[i & 511] * (1 - u) + table[i + 1 & 511] * u; };
    // 花びら130枚。中心から外へ、137.5度ずつ回しながら大きくする
    const petals = Array.from({ length:130 }, (_, i) => {
      const a = i * 2.39996 + (random(i) - .5) * .3, R = 9 + 20 * Math.sqrt(i) * (1 + i / 300);
      return { i, R, c:Math.cos(a), s:Math.sin(a), W:R * (.5 - .1 * soft(4, 40, i)) + 3, curl:.8 + random(i + 50) * .5, far:(R * 1.12 + 4) ** 2, back:i < 4 ? .3 : 0 };
    });
    // 上の花びらから順に調べ、はじめに当たった1枚の色にする
    const flower = (x, y) => {
      const r2 = x * x + y * y; let near = 60;
      for (const p of petals){
        if (p.far < r2) continue;
        const u = (x * p.c + y * p.s) / p.R + p.back; if (u < -.05) continue;
        const side = (y * p.c - x * p.s) / p.W, v = Math.abs(side), k = (u - .45) / .56, w = k * k < 1 ? Math.sqrt(1 - k * k) * (1 - .2 * soft(.6, 1.01, u)) : 0;
        const out = w ? (v - w) * p.W : (u - 1.01) * p.R + v * p.W * .6;
        if (out > 0){ near = Math.min(near, out); continue; }
        const q = side / Math.max(.05, w), nx = q * .8 * p.curl, nu = -.55 + 1.3 * soft(.5, 1, u), gx = nu * p.c - nx * p.s, gy = nu * p.s + nx * p.c, age = p.i / 130;
        const light = (gx * -.5 + gy * -.62 + .62) / Math.sqrt(gx * gx + gy * gy + 1), vein = (noise(q * 9 + p.i * 7) - .5) * .12 * soft(1, .5, u) + (noise(q * 30 + p.i * 3) - .5) * .06;
        let c = mix(mix([150, 14, 42], [112, 14, 40], age), mix([248, 150, 128], [252, 206, 184], age * 1.4), soft(-.15, .95, light + vein) * (.4 + .6 * soft(.2, .95, u)));
        c = mix(c, [255, 238, 222], soft(.14, 0, w - v) * soft(.35, .9, u) * .6);     // ふちは、光がすける
        return mix([52, 4, 20], c, 1 - .8 * Math.exp(-near / (p.R * .07 + 1.5)));      // 上の花びらが落とす影
      }
      return [36, 6, 15];
    };
    const paint = (canvas, cx, cy, zoom) => {   // cx・cy＝花の中心の場所（0〜1）
      const d = Math.min(1.75, devicePixelRatio * 1.25), w = canvas.width = Math.round(root.clientWidth * d), h = canvas.height = Math.round(root.clientHeight * d), g = canvas.getContext('2d'), image = g.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) image.data.set([...flower((i - w * cx) / d * zoom, (j - h * cy) / d * zoom), 255], (j * w + i) * 4);
      g.putImageData(image, 0, 0);
    };
    paint(shots[0], .68, .4, 1);
    const timers = [setTimeout(() => paint(shots[1], .66, .46, .46), 60), setTimeout(() => paint(shots[2], .1, .98, .85), 200)];
    return () => timers.forEach(clearTimeout);
  },
}),

/* ---------- 2. 短冊に分かれて開く ---------- */
WD.item({
  cls:'fx-slats', name:'短冊に分かれて開く', en:'staggered strip reveal', tags:['幕開け','写真'], hint:'開く・閉じる',
  desc:'1枚の紙を<b>たてに7本の短冊へ分け、上と下へ、少しずつ時間をずらして引きぬく</b>。大きな字が割れて、下から写真が出てくる。店や作品の最初の画面、新作の発表に。短冊は5〜9本が見やすい。',
  prompt:'照明の店の最初の画面を作って。からし色の地に、大きな「灯」の1字を置いた紙を、たて7本の短冊に分ける。開くと、1本ずつ互いちがいに上と下へ0.9秒ですべり出て、左から0.07秒ずつ遅れる。下から、つり下げランプの写真と題が出るように。同じボタンで閉じられて、とちゅうで押しても、その場からもどるようにして。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaisei+Tokumin:wght@800&display=swap&text=%E7%81%AF">`,
  html:`
    <canvas role="img" aria-label="食卓を照らす、深い緑のつり下げランプ"></canvas>
    <h5>夜に、<br>ひとつ。</h5>
    <p>つり灯「鐘」　径28cm</p>
    <div class="cover" aria-hidden="true"><span class="strip"><b>灯</b></span></div>
    <button type="button" aria-expanded="false">開く</button>`,
  css:`
    .fx-slats{ --paper:#d8a126; --ink:#14302b; --light:#f8e6c4; --count:7; --time:.9s; background:#26302f; color:var(--light); }

    /* ここが主役：7本に分けた紙を、1本ずつおくらせて、互いちがいに上下へ動かす */
    .fx-slats .strip{
      position:absolute; top:0; bottom:0; left:calc(var(--i, 0) * 100% / var(--count)); width:calc(100% / var(--count)); background:var(--paper); overflow:hidden;
      transition:transform var(--time) cubic-bezier(.65,0,.25,1) calc(var(--i, 0) * .07s);
    }
    .fx-slats.open .strip{ transform:translateY(-101%); }
    .fx-slats.open .strip:nth-child(even){ transform:translateY(101%); }

    .fx-slats .cover{ position:absolute; inset:0; overflow:hidden; color:var(--ink); }
    .fx-slats b{ position:absolute; left:calc((var(--count) / 2 - var(--i, 0)) * 100%); top:50%; translate:-50% -53%; font:800 min(94cqi, 320px)/1 "Kaisei Tokumin", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fx-slats canvas{ position:absolute; inset:0; width:100%; height:100%; }
    .fx-slats h5{ position:absolute; left:18px; top:16px; margin:0; font-size:25px; font-weight:500; line-height:1.36; letter-spacing:.02em; }
    .fx-slats p{ position:absolute; left:18px; bottom:14px; margin:0; font-size:12px; line-height:1.5; }
    .fx-slats button{ position:absolute; right:0; bottom:0; width:76px; height:46px; padding:0; border:0; background:var(--ink); color:var(--light); font-size:13px; font-weight:700; cursor:pointer; }
    .fx-slats button:focus-visible{ outline:2px solid var(--light); outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){   /* 動かさず、半分開いた1枚で見せる。押すと、すぐ開く */
      .fx-slats .strip{ transition:none; }
      .fx-slats:not(.open) .strip{ transform:translateY(calc(-26% - var(--i, 0) * 9%)); }
      .fx-slats:not(.open) .strip:nth-child(even){ transform:translateY(calc(26% + var(--i, 0) * 9%)); }
    }`,
  js:(root) => {
    const cover = root.querySelector('.cover'), strip = root.querySelector('.strip'), button = root.querySelector('button');
    strip.style.setProperty('--i', 0);
    for (let i = 1; i < 7; i++){   // 短冊を増やす。CSS の --count と同じ数に
      const copy = strip.cloneNode(true);
      copy.style.setProperty('--i', i);
      cover.append(copy);
    }
    const open = (on) => {
      root.classList.toggle('open', on);
      button.textContent = on ? '閉じる' : '開く';
      button.setAttribute('aria-expanded', String(on));
    };
    button.addEventListener('click', () => open(!root.classList.contains('open')));

    // 見えたら、少し待って開く
    let timer = 0;
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      watch.disconnect();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setTimeout(() => open(true), 700);
    }, { threshold:.6 });
    watch.observe(root);

    // 絵：自分のサイトでは、canvas を写真（<img>）に替える
    const mix = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const glow = (x, w) => Math.exp(-((x / w) ** 2));
    const random = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = soft(0, 1, x - i), t = soft(0, 1, y - j); return (random(i, j) * (1 - s) + random(i + 1, j) * s) * (1 - t) + (random(i, j + 1) * (1 - s) + random(i + 1, j + 1) * s) * t; };
    const rim = 126, top = 56, wide = 74;
    // かさの半径（高さごと）。ここを変えると、別の形のランプになる
    const radius = (y) => y < top - 14 || y > rim ? 0 : y < top ? 8 : 10 + (wide - 10) * Math.sin(Math.min(1, (y - top) / (rim - top)) * Math.PI / 2) ** .62 * (.86 + .14 * soft(top, rim, y));
    const lamp = (dx, y) => {
      const wall = (noise(dx / 3.2, y / 3.2) - .5) * .05 + (noise(dx / 40, y / 26) - .5) * .12, below = y - (rim - 10 + Math.sqrt(90 + (dx * .62) ** 2));
      let c = mix([64, 74, 70], [38, 46, 46], y / 230 + dx / 900 + .12 + wall);
      c = mix(c, [252, 208, 138], soft(-9, 15, below) * glow(y - rim, 128) * glow(dx, 150) * (.92 + wall * 2));   // 壁に広がる灯り
      c = mix(c, [255, 244, 214], glow(dx, 60) * glow(y - rim - 4, 26) * .9 * soft(-6, 12, below));
      if (Math.abs(dx) < 1.6 && y < top - 12) c = mix(c, [16, 20, 20], 1 - Math.abs(dx) / 1.6);
      const r = radius(y);
      if (r && Math.abs(dx) < r + 1){
        const nx = Math.max(-1, Math.min(1, dx / r)), nz = Math.sqrt(1 - nx * nx), ny = -(radius(Math.min(rim, y + 1.5)) - radius(y - 1.5)) * .3, neck = soft(top, top + 26, y);
        let k = mix([10, 26, 24], [52, 106, 92], soft(-.3, 1, (-nx * .66 + nz * .5 + ny * .42) / Math.sqrt(1 + ny * ny)));
        k = mix(k, [206, 226, 214], glow(nx + .56, .09) * .75 * neck * soft(rim + 6, rim - 30, y));   // 窓の照りかえし
        k = mix(k, [226, 160, 92], soft(.6, 1, nx) * .22 * neck);
        if (y < top) k = mix([90, 70, 36], [236, 204, 136], glow(nx + .35, .3));
        c = mix(c, k, soft(0, 1.2, r + .6 - Math.abs(dx)));
      }
      const inside = 1 - Math.sqrt((dx / wide) ** 2 + ((y - rim) / 8.5) ** 2);
      if (inside > -.03) c = mix(c, mix([255, 214, 140], [255, 252, 238], glow(dx, 30)), soft(-.03, .03, inside));
      if (y > 200) c = mix(mix([50, 33, 24], [30, 21, 18], (y - 200) / 30), [246, 188, 116], glow(dx, 118) * (.86 - .34 * (y - 200) / 30) + (noise(dx / 34, y * 1.4) - .5) * .16);
      const grain = (random(dx * 9.1, y * 7.7) - .5) * 7;
      return [c[0] + grain, c[1] + grain, c[2] + grain, 255];
    };
    const canvas = root.querySelector('canvas'), d = Math.min(2, devicePixelRatio), w = canvas.width = Math.round(root.clientWidth * d), h = canvas.height = Math.round(root.clientHeight * d), g = canvas.getContext('2d'), image = g.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) image.data.set(lamp((i - w) / d + 104, j / d), (j * w + i) * 4);
    g.putImageData(image, 0, 0);
    return () => { watch.disconnect(); clearTimeout(timer); };
  },
}),

/* ---------- 3. 罫線・題・本文の順に幕が開く ---------- */
WD.item({
  cls:'fx-bow', name:'罫線・題・本文の順に、幕が開く', en:'orchestrated entrance (staggered sequence)', tags:['最初の画面','順番'], hint:'出し方を比べる',
  desc:'画面の部品を<b>「線・題・本文」の順に、少しずつ重ねながら出す</b>。目が線を追い、題で止まり、本文へ進む。写真が無くても、最初の画面が見せ場になる。前の動きが終わる前に次を始め、全部で2秒までにおさめる。',
  prompt:'弦楽四重奏の演奏会の案内を、写真なしで、線と字だけで組んで。太さのちがう4本の横線を弦に見立て、左から1秒でのばす（0.12秒ずつ遅らせる）。0.5秒たったら題の「四つの弦」を、1字ずつ線の下からせり上げる。0.95秒から日時と会場を1行ずつ。全部で2秒以内に。いっぺんに出した時と比べられるように。',
  html:`
    <p class="who"><span style="--at:0">欅弦楽四重奏団</span></p>
    <i style="--at:0"></i>
    <h5 aria-label="四つの弦"><span style="--at:.5">四</span><span style="--at:.57">つ</span><span style="--at:.64">の</span><span style="--at:.71">弦</span></h5>
    <i style="--at:.12"></i>
    <p><span style="--at:.95">5月15日（土）</span><span style="--at:1">19時 開演</span></p>
    <i style="--at:.24"></i>
    <p><span style="--at:1.1">水の森ホール</span><span style="--at:1.15">3,500円</span></p>
    <i style="--at:.36"></i>
    <div class="how">
      <button type="button" aria-pressed="true">順番に出す</button>
      <button type="button" aria-pressed="false">いっぺんに出す</button>
    </div>`,
  css:`
    .fx-bow{ --ground:#1d3a9e; --ink:#f1f0e8; --ease:cubic-bezier(.2,.7,.1,1); padding:0 18px; background:var(--ground); color:var(--ink); font-family:"Noto Sans JP", "Hiragino Sans", "Yu Gothic UI", sans-serif; }

    /* ここが主役：部品ごとに、始まる時間（--at 秒）だけを変える。--order を0にすると、いっぺんに出る */
    .fx-bow{ --order:1; }
    .fx-bow.together{ --order:0; }
    .fx-bow :is(i, span){ animation:.8s var(--ease) calc(var(--at) * var(--order) * 1s) backwards; }
    .fx-bow i{ animation-name:fx-bow-draw; animation-duration:1s; animation-timing-function:cubic-bezier(.65,0,.2,1); }
    .fx-bow span{ animation-name:fx-bow-rise; }
    @keyframes fx-bow-draw{ from{ transform:scaleX(0); } }
    @keyframes fx-bow-rise{ from{ transform:translateY(108%); } }

    .fx-bow i{ display:block; height:1px; margin-right:-18px; background:currentColor; transform-origin:0 0; }   /* 右は、画面のはしまでのばす */
    .fx-bow i:nth-of-type(1){ height:3px; }
    .fx-bow i:nth-of-type(2){ height:2px; }
    .fx-bow :is(h5, p){ display:flex; margin:0; overflow:hidden; }   /* はみ出した分をかくすので、線の下から出てくる */
    .fx-bow span{ display:block; }
    .fx-bow h5{ height:80px; font-size:min(22cqi, 74px); font-weight:900; line-height:76px; letter-spacing:-.02em; }
    .fx-bow p{ justify-content:space-between; height:32px; font-size:13px; font-weight:500; line-height:32px; font-variant-numeric:tabular-nums; }
    .fx-bow .who{ height:34px; font-size:12px; line-height:36px; }
    .fx-bow .how{ display:flex; gap:22px; }
    .fx-bow button{ height:46px; margin:0 -8px; padding:0 8px; border:0; background:none; color:#b9c4ec; font-size:12px; font-weight:500; cursor:pointer; }
    .fx-bow button[aria-pressed=true]{ color:var(--ink); text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; }
    .fx-bow button:focus-visible{ outline:2px solid var(--ink); outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .fx-bow :is(i, span){ animation:none; } }`,
  js:(root) => {
    const buttons = [...root.querySelectorAll('button')];
    const play = () => root.getAnimations({ subtree:true }).forEach((a) => { a.currentTime = 0; a.play(); });
    buttons.forEach((b, k) => b.addEventListener('click', () => {
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      root.classList.toggle('together', k === 1);
      root.querySelectorAll('i, span').forEach((e) => { e.style.animationName = 'none'; });   // 1度外して付け直すと、初めから動く
      root.getBoundingClientRect();
      root.querySelectorAll('i, span').forEach((e) => { e.style.animationName = ''; });
    }));
    // 見えたら、初めから動かす
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting){ watch.disconnect(); play(); } }, { threshold:.6 });
    watch.observe(root);
    return () => watch.disconnect();
  },
}),

/* ---------- 4. 層がほどける分解図 ---------- */
WD.item({
  cls:'fx-layers', name:'層がほどける分解図', en:'exploded view animation', tags:['商品','しくみ'], hint:'ほどく・重ねる',
  desc:'重なった部品を<b>同じ間かくで上下に離し、細い線で名前を付ける</b>。中のつくりが、文を読まなくても伝わる。器、くつ、時計、マットレスなどの「見えない所の仕事」に。上の層から先に、少しずつ遅らせて動かすと、ほどけて見える。',
  prompt:'漆の盆のつくりを見せる分解図を作って。同じ大きさのだ円の写真を5枚（上塗り・中塗り・下地・布着せ・木地）重ね、開いたら33pxずつ離す。上の層から0.06秒ずつ遅らせて、1枚0.9秒で。離れた後に、細い線がのびて右に名前が出る。ボタンで、重ねた形とほどいた形を行き来できるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hina+Mincho&display=swap&text=%E9%BB%92%E3%81%84%E7%9B%86%E3%81%AE%E3%80%81%E3%81%AA%E3%81%8B%E3%81%BF%E3%80%82">`,
  html:`
    <h5>黒い盆の、<br>なかみ。</h5>
    <div class="stack" role="img" aria-label="漆の盆。上から、黒い漆、朱の漆、土の下地、麻の布、けやきの木">
      <canvas class="layer" data-skin="wood" style="--k:0"></canvas>
      <canvas class="layer" data-skin="cloth" style="--k:1"></canvas>
      <canvas class="layer" data-skin="clay" style="--k:2"></canvas>
      <canvas class="layer" data-skin="red" style="--k:3"></canvas>
      <canvas class="layer" data-skin="black" style="--k:4"></canvas>
    </div>
    <ul>
      <li style="--k:4">上塗り</li><li style="--k:3">中塗り</li><li style="--k:2">下地</li><li style="--k:1">布着せ</li><li style="--k:0">木地</li>
    </ul>
    <button type="button" aria-pressed="false">ほどく</button>`,
  css:`
    .fx-layers{ --ground:#a9c0ba; --ink:#16211f; --gap:33px; --time:.9s; background:linear-gradient(#b7ccc6, #98b0aa); color:var(--ink); }

    /* ここが主役：真ん中の層（--k:2）から数えて、上の層は上へ、下の層は下へ、同じ間かくで離す */
    .fx-layers :is(.layer, li){ --far:4px; transform:translateY(calc((2 - var(--k)) * var(--far))); }
    .fx-layers.open :is(.layer, li){ --far:var(--gap); }
    .fx-layers .layer{ transition:transform var(--time) cubic-bezier(.65,0,.2,1) calc((4 - var(--k)) * .06s); }

    .fx-layers .stack{ position:absolute; left:calc(50% - 137px); top:71px; width:188px; height:74px; }
    .fx-layers .stack::before{ content:""; position:absolute; left:14px; top:30px; width:184px; height:46px; border-radius:50%; background:#22332f; filter:blur(9px); opacity:.42; transition:transform var(--time) cubic-bezier(.65,0,.2,1) .24s, opacity var(--time) .24s; }
    .fx-layers.open .stack::before{ transform:translateY(60px); opacity:.3; }
    .fx-layers .layer{ position:absolute; inset:0; width:100%; height:100%; }

    /* 名前：層が離れた後に、線がのびて、字が出る */
    .fx-layers ul{ position:absolute; left:calc(50% + 52px); top:95px; margin:0; padding:0; list-style:none; }
    .fx-layers li{ position:absolute; display:flex; align-items:center; gap:7px; height:20px; font-size:13px; line-height:1; white-space:nowrap; opacity:0; transition:opacity .2s; }
    .fx-layers li::before{ content:""; width:22px; height:1px; background:currentColor; transform:scaleX(0); transform-origin:0 0; }
    .fx-layers.open li{ opacity:1; transition:opacity .5s calc(.65s + (4 - var(--k)) * .06s); }
    .fx-layers.open li::before{ transform:none; transition:transform .5s cubic-bezier(.2,.7,.1,1) calc(.6s + (4 - var(--k)) * .06s); }

    .fx-layers h5{ position:absolute; left:calc(50% + 64px); top:18px; margin:0; font:400 27px/1.3 "Hina Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:.04em; writing-mode:vertical-rl; transition:opacity .5s .5s; }
    .fx-layers.open h5{ opacity:0; transition:opacity .25s; }
    .fx-layers button{ position:absolute; right:calc(50% - 143px); bottom:0; width:92px; height:44px; padding:0 0 0 8px; border:0; background:none; font-size:13px; font-weight:700; text-align:left; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; cursor:pointer; }
    .fx-layers button:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    @container (min-width:430px){   /* 幅がある時は、題を左に大きく残す */
      .fx-layers .stack{ left:calc(50% - 78px); } .fx-layers ul{ left:calc(50% + 114px); } .fx-layers button{ right:auto; left:calc(50% + 135px); }
      .fx-layers h5, .fx-layers.open h5{ left:calc(50% - 205px); font-size:36px; opacity:1; }
    }
    @media (prefers-reduced-motion:reduce){ .fx-layers *, .fx-layers *::before{ transition:none !important; } }`,
  js:(root) => {
    const button = root.querySelector('button');
    const open = (on) => {
      root.classList.toggle('open', on);
      button.textContent = on ? '重ねる' : 'ほどく';
      button.setAttribute('aria-pressed', String(on));
    };
    button.addEventListener('click', () => open(!root.classList.contains('open')));

    // 見えたら、少し待って1回ほどく
    let timer = 0;
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      watch.disconnect();
      timer = setTimeout(() => open(true), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700);
    }, { threshold:.6 });
    watch.observe(root);

    // 絵：自分のサイトでは、同じ角度からとった部品の写真（背景が透明なPNG）に替える
    const mix = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const glow = (x, w) => Math.exp(-((x / w) ** 2));
    const random = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = soft(0, 1, x - i), t = soft(0, 1, y - j); return (random(i, j) * (1 - s) + random(i + 1, j) * s) * (1 - t) + (random(i, j + 1) * (1 - s) + random(i + 1, j + 1) * s) * t; };
    // 面の色（x・y は、真上から見た位置。-1〜1）と、側面の暗い色・明るい色
    const skins = {
      black:[(x, y) => { const u = x * .9 + y * .62 + .12 * x * x, c = mix([14, 13, 15], [46, 45, 50], soft(1, -1.1, y - x * .3)), light = Math.max(soft(.2, .12, Math.abs(u + .62)) * .85, soft(.145, .075, Math.abs(u + .2)) * .55); return mix(c, [214, 222, 228], light * soft(.75, -.7, y)); }, [8, 8, 10], [104, 104, 112]],
      red:[(x, y) => mix(mix([150, 32, 20], [196, 58, 36], soft(1, -1, y)), [255, 214, 190], glow(x + .35 + y * .5, .34) * .42 * soft(1, -.4, y)), [92, 16, 10], [224, 98, 68]],
      clay:[(x, y) => mix([112, 100, 88], [158, 144, 126], noise(x * 22, y * 22) * .3 + noise(x * 60, y * 60) * .3 + .2 + .1 * Math.sin(Math.hypot(x, y) * 70 + noise(Math.atan2(y, x) * 3, 1) * 4) - (x + y) * .1), [74, 64, 54], [160, 146, 126]],
      cloth:[(x, y) => { const u = x * 46, v = y * 46, i = Math.floor(u), j = Math.floor(v), over = (i + j) & 1, bend = ((over ? u - i : v - j) - .5) * 2; return mix([112, 98, 74], [226, 212, 182], (1 - bend * bend * .8) * .72 + noise(over ? u * .1 : i, over ? j : v * .1) * .34 - .1 - (x + y) * .06); }, [104, 90, 66], [206, 190, 158]],
      wood:[(x, y) => { const ring = (y * 4.6 + 1.5 * Math.exp(-((x + .1) ** 2) * 2.2) * (1 - y * y * .4) + noise(x * 1.2 + 4, y * 2.2) * .9) * 1.9; return mix([128, 72, 34], [216, 152, 88], .85 - .62 * (ring - Math.floor(ring)) ** 3 + noise(x * 5, y * 90) * .2 + noise(x * 2, y * 3) * .2 - .1 - (x + y) * .06); }, [86, 46, 20], [200, 138, 80]],
    };
    const RX = 92, RY = 31, THICK = 6, d = Math.min(2, devicePixelRatio);
    root.querySelectorAll('.layer').forEach((canvas) => {
      const [face, dark, bright] = skins[canvas.dataset.skin], w = canvas.width = 188 * d, h = canvas.height = 74 * d, g = canvas.getContext('2d'), image = g.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){
        const dx = i / d - 94, dy = j / d - 33, x = dx / RX, e = 1 - Math.sqrt(x * x + (dy / RY) ** 2), top = soft(-.012, .012, e);
        const below = Math.abs(x) < 1 && dy > 0 ? Math.min(Math.sqrt(1 - x * x) * RY + THICK - dy, RX - Math.abs(dx) - .3) : -1, side = soft(-.6, .6, below);
        if (!top && !side) continue;
        const wall = mix(dark, bright, glow(x + .55, .2) * .9 + .22 * soft(.3, -1, x));                 // 側面は、左から光が当たる
        const plate = mix(face(x, dy / RY), bright, glow(e - .035, .016) * (-dx * .5 > dy * 1.6 ? .55 : .16));   // ふちに、細い光
        image.data.set([...mix(wall, plate, top), 255 * Math.max(top, side)], (j * w + i) * 4);
      }
      g.putImageData(image, 0, 0);
    });
    return () => { watch.disconnect(); clearTimeout(timer); };
  },
  source:[['文化遺産オンライン「輪島塗煮物椀制作工程見本」（木地・布着せ・下地・中塗・上塗の順番）', 'https://online.bunka.go.jp/db/heritages/detail/174511']], checked:SEEN,
}),

/* ---------- 5. 光の向きが回って、陰が動く ---------- */
WD.item({
  cls:'fx-sun', name:'光の向きが回って、陰が動く', en:'rotating light and shadow', tags:['商品','ループ'], hint:'光を止めてみる',
  desc:'物は動かさず、<b>陰と影の絵だけを、ゆっくり1周させる</b>。窓の光がうつっていくように見えて、つやと凹凸が伝わる。真上から見た丸い物なら、陰の絵を <code>rotate</code> で回すだけでよい。器、時計、香水、石けんの見せ場に。',
  prompt:'陶器の店の最初の画面を、真上から見た食卓で作って。白い大皿・黒い鉢・青い湯のみを置き、それぞれ「器の色の絵」の上に「陰と影だけの透明な絵」を重ねる。陰の絵だけを、linear で14秒に1周、全部の器で同じ向きに回して。大皿の中に題と、いまの灯りの角度の数字を入れる。止めるボタンも付けて。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Antique+B1&display=swap&text=%E5%85%89%E3%81%A7%E3%80%81%E5%A4%89%E3%82%8F%E3%82%8B%E3%80%82">`,
  html:`
    <div class="scene">
      <canvas class="table" aria-hidden="true"></canvas>
      <div class="sky" aria-hidden="true"></div>
      <div class="dish" role="img" aria-label="青い湯のみ" data-look="ash,cup" style="--x:136; --y:-82; --r:46"><canvas class="body"></canvas><canvas class="light"></canvas></div>
      <div class="dish" role="img" aria-label="黒い鉢" data-look="iron,bowl" style="--x:-128; --y:84; --r:58"><canvas class="body"></canvas><canvas class="light"></canvas></div>
      <div class="dish" role="img" aria-label="ふちの茶色い、白い大皿" data-look="white,plate" style="--x:6; --y:0; --r:106"><canvas class="body"></canvas><canvas class="light"></canvas></div>
    </div>
    <div class="text"><h5>光で、<br>変わる。</h5><p>灯り <span></span>度</p></div>
    <button type="button" aria-pressed="false">光を止める</button>`,
  css:`
    .fx-sun{ --table:#8fa1a2; --ink:#1b2326; --time:14s; background:var(--table); color:var(--ink); }

    /* ここが主役：陰と影だけの絵（.light）を、器の上で回す。始まる所は、マイナスの delay で決める（215度） */
    .fx-sun :is(.light, .sky){ animation:fx-sun-turn var(--time) linear calc(var(--time) * -215 / 360) infinite; }
    @keyframes fx-sun-turn{ to{ transform:rotate(1turn); } }

    /* 角度の数字も、同じ長さの動きで数える */
    @property --fx-sun-deg{ syntax:"<integer>"; inherits:true; initial-value:0; }
    .fx-sun span{ animation:fx-sun-count var(--time) linear calc(var(--time) * -215 / 360) infinite; counter-reset:fx-sun var(--fx-sun-deg); }
    .fx-sun span::before{ content:counter(fx-sun); }
    @keyframes fx-sun-count{ to{ --fx-sun-deg:360; } }
    .fx-sun.still :is(.light, .sky, span){ animation-play-state:paused; }

    .fx-sun .scene{ position:absolute; inset:0; overflow:hidden; }
    .fx-sun canvas{ position:absolute; inset:0; width:100%; height:100%; }
    .fx-sun .sky{ position:absolute; left:50%; top:50%; width:640px; height:640px; margin:-320px; background:linear-gradient(90deg, rgb(14 24 30 / .34) 25%, rgb(255 246 226 / .26) 75%); }
    .fx-sun .dish{ position:absolute; left:calc(50% + var(--x) * 1px); top:calc(50% + var(--y) * 1px); width:calc(var(--r) * 2px); height:calc(var(--r) * 2px); margin:calc(var(--r) * -1px); }
    .fx-sun .light{ inset:-50%; width:200%; height:200%; }
    .fx-sun .text{ position:absolute; left:calc(50% + 6px); top:50%; translate:-50% -50%; text-align:center; }
    .fx-sun h5{ margin:0; font:400 27px/1.3 "Shippori Antique B1", "Zen Kaku Gothic New", "Hiragino Sans", sans-serif; text-indent:.3em; white-space:nowrap; }
    .fx-sun p{ margin:4px 0 0; font-size:12px; line-height:1.5; font-variant-numeric:tabular-nums; }
    .fx-sun button{ position:absolute; right:0; bottom:0; min-width:92px; height:44px; padding:0; border:0; background:none; font-size:12px; font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:5px; cursor:pointer; }
    .fx-sun button:focus-visible{ outline:2px solid var(--ink); outline-offset:-5px; }`,
  js:(root) => {
    const button = root.querySelector('button');
    button.addEventListener('click', () => {
      const still = root.classList.toggle('still');
      button.textContent = still ? '光を回す' : '光を止める';
      button.setAttribute('aria-pressed', String(still));
    });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) button.click();   // 動きをへらす設定の人には、止めて見せる

    // 絵：自分のサイトでは、.body を器の写真に替える。陰（.light）は、このまま重ねられる
    const mix = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const random = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = soft(0, 1, x - i), t = soft(0, 1, y - j); return (random(i, j) * (1 - s) + random(i + 1, j) * s) * (1 - t) + (random(i, j + 1) * (1 - s) + random(i + 1, j + 1) * s) * t; };
    const cloud = (x, y) => noise(x * .8 + y * .6, y * .8 - x * .6) * .5 + noise(x * 1.9 - y * 1.1, y * 1.9 + x * 1.1) * .3 + noise(x * 4.3 + y * 2, y * 4.3 - x * 2) * .2;   // かさねて、むらにする
    const paint = (canvas, w, h, d, color) => {
      canvas.width = w * d; canvas.height = h * d;
      const g = canvas.getContext('2d'), image = g.createImageData(canvas.width, canvas.height);
      for (let j = 0; j < canvas.height; j++) for (let i = 0; i < canvas.width; i++) image.data.set(color(i / d, j / d), (j * canvas.width + i) * 4);
      g.putImageData(image, 0, 0);
    };
    // 断面の高さ（中心から r の所。0〜1）と、置いた時の高さ
    const forms = {
      plate:[(r) => .13 * soft(.62, .8, r) + .02 * soft(.8, .97, r) + (.0012 + .0042 * soft(.6, .7, r)) * Math.sin(r * 62), .17],
      bowl:[(r) => .62 * r ** 2.6 + .01 * Math.sin(r * 34), .42],
      cup:[(r) => .9 * soft(.45, .98, r), .55],
    };
    const glaze = {
      white:(x, y, r) => { const c = mix(mix([222, 226, 220], [241, 240, 232], noise(x * 3, y * 3)), [196, 206, 202], soft(.6, .7, r) * soft(.86, .72, r) * .5), i = Math.floor(x * 24), j = Math.floor(y * 24), dot = random(i, j) > .93 ? 1 - Math.hypot(x * 24 - i - .3 - random(j, i) * .4, y * 24 - j - .5) * 7 : 0; return mix(mix(c, [112, 92, 70], dot * .7), [122, 82, 52], soft(.965, .985, r) * .8); },
      iron:(x, y, r) => mix(mix([22, 21, 24], [62, 70, 80], soft(.25, .8, cloud(x * 6, y * 6)) * .75), [138, 76, 38], soft(.84, .985, r) * (.45 + noise(Math.atan2(y, x) * 9, 1) * .55)),
      ash:(x, y, r) => mix(mix([92, 128, 136], [160, 192, 190], cloud(x * 5, y * 5) * .7 + r * .3), [48, 78, 88], soft(.36, .08, r) * .8),
    };
    const up = Math.sin(.6), side = Math.cos(.6), slant = up / side;   // 光の高さ（約34度）。右から来る光で描いておく
    const shade = ([h, high], x, y) => {
      const r = Math.hypot(x, y);
      if (r > 1.4 + high / slant) return 0;
      if (r > 1){ let s = 0; for (let k = 0; k <= 6; k++){ const o = k / 6 * high / slant; s = Math.max(s, (1 - soft(.98 - o * .22, 1.03 + o * .22, Math.hypot(x + o, y))) * (.78 - .06 * k)); } return -s * soft(.996, 1.014, r); }   // 机に落ちる影
      const lip = soft(.955, .985, r), slope = r > .985 ? -1 : (h(r + .006) - h(r - .006)) / .012 * (1 - lip) - lip * .2, nx = -slope * x / (r || 1), m = Math.hypot(slope, 1);
      const dark = r < .97 ? soft(-.03, .05, h(.985) - h(r) - (-x + Math.sqrt(x * x - r * r + 1)) * slant) : 0;            // ふちが、内がわに落とす影
      const v = (nx * side + up) / m - up, spark = Math.max(0, (nx * side + up + 1) / m / Math.hypot(side, up + 1)) ** 90;
      return Math.max(-.85, Math.min(1, Math.min(v * 1.15, r < .97 ? .2 : 1) * (1 - dark) - dark * .5 + (dark || r > .985 ? 0 : spark * .8))) * soft(1.004, .988, r);
    };
    paint(root.querySelector('.table'), root.clientWidth, root.clientHeight, Math.min(2, devicePixelRatio), (x, y) => [...mix([152, 168, 168], [130, 147, 149], noise(x / 60, y / 60) + (noise(x / 1.3, y / 1.3) - .5) * .5), 255]);
    const jobs = [], later = (job) => jobs.push(setTimeout(job, jobs.length * 25));   // 1枚ずつ描いて、画面を止めない
    [...root.querySelectorAll('.dish')].reverse().forEach((dish) => {
      const R = dish.clientWidth / 2, [look, form] = dish.dataset.look.split(',');
      later(() => paint(dish.querySelector('.body'), R * 2, R * 2, 2, (i, j) => { const x = i / R - 1, y = j / R - 1, r = Math.hypot(x, y); return r > 1.02 ? [0, 0, 0, 0] : [...glaze[look](x, y, r), 255 * soft(1, .985, r)]; }));
      later(() => paint(dish.querySelector('.light'), R * 4, R * 4, 1.25, (i, j) => { const v = shade(forms[form], i / R - 2, j / R - 2); return v > 0 ? [255, 252, 244, v * 255] : [16, 24, 30, -v * 255]; }));
    });
    return () => jobs.forEach(clearTimeout);
  },
  source:[['Web Platform Status（@property）', 'https://webstatus.dev/features/registered-custom-properties']], checked:SEEN,
}),

/* ---------- 6. ピントが手前から奥へ移る ---------- */
WD.item({
  cls:'fx-focus', name:'ピントが、手前から奥へ移る', en:'rack focus (depth of field)', tags:['商品','奥ゆき'], hint:'見たい品を押す',
  desc:'奥ゆきのちがう物を何枚かに分けて重ね、<b>1枚だけをはっきり、ほかをぼかす</b>。はっきりする1枚を手前から奥へ移すと、映画のように目が運ばれる。商品を順に見せたい所に。ぼかしは重いので、同時に動かすのは4枚くらいまで。',
  prompt:'蒸留所の最初の画面で、暗いカウンターに3本のびんを奥ゆきを変えて並べ、ピントを手前・まんなか・奥の順に移して。変数 --focus を0、1、2と動かし、各びんの filter: blur() を「ピントからの遠さ×3.6px」で計算する。1本ごとに2秒ほど止め、移る時は1.3秒。品名を押すと、0.9秒でそのびんに合うように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@600&display=swap&text=%E6%9F%9A%E6%AA%9C%E6%A4%92">`,
  html:`
    <canvas class="bar" aria-hidden="true"></canvas>
    <div class="scene">
      <canvas class="layer" role="img" aria-label="奥の、こはく色のびん" data-name="椒" style="--z:2; --x:94; --top:44px; --h:128"></canvas>
      <canvas class="layer" role="img" aria-label="まんなかの、緑のびん" data-name="檜" style="--z:1; --x:16; --top:-6px; --h:200"></canvas>
      <canvas class="layer" role="img" aria-label="手前の、うす黄色のびん" data-name="柚" style="--z:0; --x:-80; --top:-58px; --h:272"></canvas>
    </div>
    <div class="ways">
      <button type="button" style="--z:0">柚子<small>しぼりたて</small></button>
      <button type="button" style="--z:1">檜<small>たるで3年</small></button>
      <button type="button" style="--z:2">山椒<small>たるで8年</small></button>
    </div>`,
  css:`
    /* どこにピントがあるか（0＝手前、1＝まんなか、2＝奥）。数字として登録すると、なめらかに動かせる */
    @property --fx-focus-at{ syntax:"<number>"; inherits:true; initial-value:0; }
    .fx-focus{ --blur:3.6px; --light:#f4dcb4; background:#120c0b; color:var(--light); animation:fx-focus-rack 10s cubic-bezier(.65,0,.35,1) infinite; transition:--fx-focus-at .9s cubic-bezier(.3,.7,.2,1); }
    @keyframes fx-focus-rack{ 0%, 18%{ --fx-focus-at:0; } 31%, 51%{ --fx-focus-at:1; } 64%, 86%{ --fx-focus-at:2; } 100%{ --fx-focus-at:0; } }

    /* ここが主役：ピントからの遠さ（--away）の分だけ、ぼかす */
    .fx-focus :is(.layer, button){ --d:calc(var(--z) - var(--fx-focus-at)); --away:max(var(--d), var(--d) * -1); }
    .fx-focus .layer{ filter:blur(calc(var(--away) * var(--blur))); transform:scale(calc(1 + var(--d) * -.015)); }

    .fx-focus :is(.bar, .scene){ position:absolute; inset:0; width:100%; height:100%; overflow:hidden; }
    .fx-focus .layer{ position:absolute; left:calc(50% + var(--x) * min(.345cqi, 1.6px)); top:var(--top); width:calc(var(--h) * .56px); height:calc(var(--h) * 1px); margin-left:calc(var(--h) * -.28px); }
    .fx-focus .ways{ position:absolute; inset:auto 0 0; display:grid; grid-template-columns:repeat(3, 1fr); padding:0 8px; background:#0e0908; }
    .fx-focus button{ position:relative; height:54px; padding:0 0 0 10px; border:0; background:none; font-size:15px; font-weight:700; line-height:1.3; text-align:left; cursor:pointer; opacity:calc(1 - min(var(--away), 1) * .34); }
    .fx-focus small{ display:block; font-size:12px; font-weight:500; }
    .fx-focus button::before{ content:""; position:absolute; left:10px; right:10px; top:0; height:1px; background:currentColor; transform:scaleX(calc(1 - min(var(--away), 1))); transform-origin:0 0; }
    .fx-focus button:focus-visible{ outline:2px solid var(--light); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fx-focus{ animation:none; transition:none; --fx-focus-at:1; } }`,
  js:(root) => {
    root.querySelectorAll('button').forEach((b, k) => b.addEventListener('click', () => {
      root.style.setProperty('--fx-focus-at', getComputedStyle(root).getPropertyValue('--fx-focus-at'));   // いまの所から動かす
      root.style.animation = 'none';
      root.getBoundingClientRect();
      root.style.setProperty('--fx-focus-at', k);
    }));

    // 絵：自分のサイトでは、背景の写真1枚と、切り抜いた商品の写真（背景が透明なPNG）に替える
    const mix = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const glow = (x, w) => Math.exp(-((x / w) ** 2));
    const random = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = soft(0, 1, x - i), t = soft(0, 1, y - j); return (random(i, j) * (1 - s) + random(i + 1, j) * s) * (1 - t) + (random(i, j + 1) * (1 - s) + random(i + 1, j + 1) * s) * t; };
    const paint = (canvas, w, h, color, d = Math.min(2, devicePixelRatio)) => {
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
      const g = canvas.getContext('2d'), image = g.createImageData(canvas.width, canvas.height);
      for (let j = 0; j < canvas.height; j++) for (let i = 0; i < canvas.width; i++) image.data.set(color(i / d, j / d), (j * canvas.width + i) * 4);
      g.putImageData(image, 0, 0);
    };
    const bottles = [   // びんの輪かく（上から t の所の半径）と、中身の色
      { r:(t) => t < .07 ? .115 : t < .1 ? .13 : t < .24 ? .1 : .1 + .25 * soft(.24, .34, t) - .03 * soft(.975, 1, t), glass:[222, 204, 128], deep:[92, 66, 14], fill:.31, clear:.84 },
      { r:(t) => t < .06 ? .1 : t < .09 ? .115 : .085 + .01 * soft(.1, .3, t) + .2 * soft(.3, .52, t) - .03 * soft(.975, 1, t), glass:[70, 124, 88], deep:[6, 22, 16], fill:.36, clear:.96 },
      { r:(t) => t < .08 ? .13 : t < .11 ? .15 : .115 + .305 * Math.sin(soft(.2, .4, t) * Math.PI / 2) - .06 * soft(.8, 1, t), glass:[236, 146, 46], deep:[70, 22, 6], fill:.32, clear:.94 },
    ];
    const bottle = ({ r:outline, glass, deep, fill, clear }, x, t, H) => {   // x＝中心から、t＝上から（0〜1）
      const r = outline(t) * H * .62, nx = Math.max(-1, Math.min(1, x / r)), e = Math.abs(nx), body = soft(.1, .17, t), top = .56 + nx * nx * .008, end = .835 + nx * nx * .012;
      if (Math.abs(x) > r + 1) return [0, 0, 0, 0];
      if (t < .1) return [...mix([20, 16, 14], [156, 126, 94], glow(nx + .5, .22) * .9 + glow(nx - .75, .12) * .5), 255];              // 栓
      let c = mix([44, 42, 36], [124, 128, 116], e ** 5), a = .46 + .44 * e ** 3;
      if (t > fill){ c = mix(mix(glass, deep, soft(.1, 1, e) * .85 + .1), mix(glass, [255, 246, 214], .55), glow(nx - .4, .2) * soft(.35, .95, t) * .8); a = clear + (1 - clear) * e; }   // 後ろの灯りが、中を通る
      c = mix(c, [255, 244, 210], .6 * soft(.006, .002, Math.abs(t - fill)));
      c = mix(c, [255, 250, 236], glow(nx + .74, .045) * .9 * body); c = mix(c, [255, 220, 168], glow(nx - .88, .045) * .85 * body);   // 左右の、細い光
      if (t > top && t < end && e < .9){ c = mix([242, 234, 216], [112, 94, 76], soft(-.2, 1, nx) * .85 + glow(nx + 1, .3) * .45 + (noise(x * 1.4, t * H * 1.4) - .5) * .08); a = 1; }   // 紙
      return [...mix(c, [4, 6, 6], soft(.94, 1, e) * .55), 255 * a * soft(0, 1.2, r + .6 - Math.abs(x))];
    };
    root.querySelectorAll('.layer').forEach((el) => {
      const k = +el.style.getPropertyValue('--z'), H = +el.style.getPropertyValue('--h'), g = el.getContext('2d');
      paint(el, H * .56, H, (x, y) => bottle(bottles[k], x - H * .28, y / H, H));
      const label = () => { g.font = `600 ${el.height * .17}px "Shippori Mincho", "Yu Mincho", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b1a12'; g.fillText(el.dataset.name, el.width / 2, el.height * .7); };
      document.fonts.load('600 40px "Shippori Mincho"', el.dataset.name).then(label, label);   // 紙の字は、書体が届いてから書く
    });
    // 奥の棚：後ろから灯りの当たる、ぼけたびん
    const W = root.clientWidth, shelf = Array.from({ length:Math.ceil(W / 25) }, (_, i) => [i * 25 + 8 * random(i, 1), 6 + 5 * random(i, 2), 28 + 34 * random(i, 3), [[206, 122, 44], [84, 116, 70], [150, 58, 32], [214, 176, 112]][i * 7 % 4]]);
    paint(root.querySelector('.bar'), W, 230, (x, y) => {
      if (y > 140) return [...mix(mix([66, 36, 22], [22, 12, 10], (y - 140) / 60), [226, 146, 74], glow(x - W * .56, W * .4) * glow(y - 144, 26) * .5 + (noise(x / 30, y * 1.2) - .5) * .14), 255];   // 木のカウンター
      let c = mix([28, 16, 13], [150, 78, 36], glow(y - 96, 74) * (.35 + .5 * noise(x / 70, 3)));
      for (const [cx, w, top, color] of shelf){ const far = Math.abs(x - cx), r = w * (.38 + .62 * soft(top + 14, top + 34, y)); if (far < r + 5) c = mix(c, mix([26, 12, 8], color, .28 + .5 * glow(far, w * .7) * soft(20, 110, y)), .82 * soft(r + 5, r - 5, far) * soft(top - 6, top + 6, y)); }
      return [...mix(c, [15, 9, 8], soft(118, 132, y) * .85), 255];
    }, 1);
  },
  source:[['Web Platform Status（@property）', 'https://webstatus.dev/features/registered-custom-properties']], checked:SEEN,
}),

] });

/* ==================== ホバー・操作 ==================== */
WD.add('hover', { title:'カーソルと指で、近づいて見る', note:'乗せた所だけが、大きく・明るく・くわしくなる6つです。どれも、指で押した時と、キーボードで選んだ時にも、同じ事が起きるようにしてあります。', items:[

/* ---------- 7. 虫めがねで細部を見る ---------- */
WD.item({
  cls:'fx-loupe', name:'虫めがねで、細部を見る', en:'image magnifier (loupe)', tags:['写真','拡大'], hint:'文字盤をなぞる',
  desc:'写真の上に丸い窓を置き、<b>窓の中だけ、同じ写真を3.2倍で見せる</b>。写真全体を残したまま、織り目や刻みの細かさを確かめられる。時計、布、版画、部品の商品ページに。元の写真は、広げる倍率と同じだけ大きい物を用意する。',
  prompt:'時計の商品ページで、文字盤の写真の上に、直径104pxの虫めがねを付けて。丸い窓の中に同じ写真を3.2倍で重ね、窓の動きと反対へずらして、ちょうど真下の場所が大きく見えるように。カーソルに付いて動き、指の時は指の少し上に出す。Tabで選んで矢印キーでも14pxずつ動かせるように。開いた時に1回、見所の上を1.8秒で通って見せる。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@200;500&display=swap&text=0123456789.HIBARMEDNPT%20">`,
  html:`
    <canvas class="photo" role="img" aria-label="紺色の文字盤に、細い波もようをほった腕時計"></canvas>
    <h5>0.1<small>ミリの溝を、<br>一周に<br>百二十本。</small></h5>
    <div class="area"><button type="button" class="loupe" aria-label="虫めがね（矢印キーで動く）"><canvas aria-hidden="true"></canvas></button></div>`,
  css:`
    /* 虫めがねの中心の場所。長さとして登録すると、動きの途中も計算できる */
    @property --fx-loupe-x{ syntax:"<length>"; inherits:true; initial-value:0px; }
    @property --fx-loupe-y{ syntax:"<length>"; inherits:true; initial-value:0px; }
    .fx-loupe{ --size:104px; --zoom:3.2; --ink:#1a2130; background:#d4d8db; color:var(--ink); touch-action:pan-y; }
    .fx-loupe .loupe{ pointer-events:auto; position:absolute; left:0; top:0; width:var(--size); height:var(--size); padding:0; border:0; border-radius:50%; background:none; overflow:hidden; cursor:none; touch-action:none; -webkit-user-select:none; user-select:none;
      transform:translate(calc(var(--fx-loupe-x) - 50%), calc(var(--fx-loupe-y) - 50%)); }

    /* ここが主役：同じ写真を --zoom 倍にして、窓の動きと反対へ、倍の速さでずらす */
    .fx-loupe .loupe canvas{ position:absolute; left:50%; top:50%; transform-origin:0 0;
      transform:translate(calc(var(--fx-loupe-x) * var(--zoom) * -1), calc(var(--fx-loupe-y) * var(--zoom) * -1)) scale(var(--zoom)); }

    /* レンズのふちと、ふくらんだ光 */
    .fx-loupe .loupe::after{ content:""; position:absolute; inset:0; border-radius:50%; box-shadow:inset 0 0 0 1.5px #f4f6f7, inset 0 0 0 2.5px rgb(20 26 38 / .55), inset 0 0 16px rgb(8 12 22 / .5); background:radial-gradient(circle at 32% 22%, rgb(255 255 255 / .28), rgb(255 255 255 / 0) 40%); }

    /* 開いた時に、1回だけ見所を通る */
    .fx-loupe.tour{ animation:fx-loupe-tour 1.8s cubic-bezier(.5,0,.2,1) both; }
    @keyframes fx-loupe-tour{ from{ --fx-loupe-x:var(--from-x); --fx-loupe-y:var(--from-y); } }

    .fx-loupe .area{ position:absolute; inset:0; overflow:hidden; pointer-events:none; }
    .fx-loupe .photo{ position:absolute; inset:0; width:100%; height:100%; }
    .fx-loupe h5{ position:absolute; left:16px; top:2px; margin:0; font:200 58px/1.2 Jost, "Hiragino Sans", "Yu Gothic UI", sans-serif; letter-spacing:-.05em; pointer-events:none; }
    .fx-loupe small{ display:block; margin-left:2px; font:500 12px/1.65 "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; letter-spacing:0; }
    .fx-loupe .loupe:focus-visible{ outline:3px solid #e0562b; outline-offset:2px; }
    @media (prefers-reduced-motion:reduce){ .fx-loupe.tour{ animation:none; } }`,
  js:(root) => {
    const photo = root.querySelector('.photo'), loupe = root.querySelector('.loupe'), copy = loupe.querySelector('canvas');
    const W = root.clientWidth, H = root.clientHeight, cx = Math.max(W - 60, 257), cy = 146;   // cx・cy は、時計の中心
    let x = 0, y = 0;
    const put = (nx, ny) => {
      x = Math.max(0, Math.min(root.clientWidth, nx)); y = Math.max(0, Math.min(root.clientHeight, ny));
      root.style.setProperty('--fx-loupe-x', x + 'px'); root.style.setProperty('--fx-loupe-y', y + 'px');
    };
    const follow = (e) => {
      const box = root.getBoundingClientRect(), finger = e.pointerType === 'touch';
      root.classList.remove('tour');
      put(e.clientX - box.left, e.clientY - box.top - (finger ? 64 : 0));   // 指でかくれないように、少し上へ
    };
    root.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch' || loupe.hasPointerCapture(e.pointerId)) follow(e); });
    root.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' && e.target === loupe) loupe.setPointerCapture(e.pointerId); });
    root.addEventListener('click', (e) => { if (e.detail) follow(e); });     // 写真を押すと、そこへ動く
    loupe.addEventListener('keydown', (e) => {
      const step = { ArrowLeft:[-14, 0], ArrowRight:[14, 0], ArrowUp:[0, -14], ArrowDown:[0, 14] }[e.key];
      if (step){ e.preventDefault(); root.classList.remove('tour'); put(x + step[0], y + step[1]); }
    });

    // 始まりの場所と、止まる場所
    root.style.setProperty('--from-x', cx + 6 + 'px'); root.style.setProperty('--from-y', '96px');
    put(cx - 92, 180);
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting){ watch.disconnect(); root.classList.add('tour'); } }, { threshold:.6 });   // 見えたら、1回だけ見せる
    watch.observe(root);

    // 絵：自分のサイトでは、2つの canvas を、同じ大きな写真（<img>）に替える
    const S = 3.2 * Math.min(1.5, devicePixelRatio), g = photo.getContext('2d'), turn = Math.PI * 2, R = 142;
    photo.width = W * S; photo.height = H * S;
    g.setTransform(S, 0, 0, S, cx * S, cy * S);
    const ring = (r, fill, line, w) => { g.beginPath(); g.arc(0, 0, r, 0, turn); if (fill){ g.fillStyle = fill; g.fill(); } if (line){ g.lineWidth = w; g.strokeStyle = line; g.stroke(); } };
    const sweep = (at, stops) => { const c = g.createConicGradient(at, 0, 0); stops.forEach((s, i) => c.addColorStop(i / (stops.length - 1), s)); return c; };
    g.save(); g.shadowColor = 'rgba(30,38,52,.5)'; g.shadowBlur = 34 * S; g.shadowOffsetX = 14 * S; g.shadowOffsetY = 18 * S; ring(R + 15, '#8b929a'); g.restore();
    ring(R + 15, sweep(.6, ['#f7f8f9', '#8d949c', '#e9ecee', '#5f6770', '#c9ced3', '#fbfcfc', '#7c848d', '#dfe3e6', '#f7f8f9']));       // みがいた鋼のふち
    ring(R + 9.5, sweep(2.2, ['#59616b', '#e6e9eb', '#7a828b', '#f4f6f7', '#4c545e', '#cfd4d8', '#59616b'])); ring(R + 1.5, '#0b1122');
    ring(R, sweep(-1.15, ['#3f66a8', '#142650', '#0c1733', '#1d3a74', '#5a86c6', '#1b356a', '#0b1530', '#17305f', '#3f66a8']));            // 光がおうぎ形に広がる、紺の面
    g.lineWidth = .16;
    for (let i = 0; i < 120; i++){   // 細い波もよう
      for (const [color, off] of [['rgba(190,214,250,.5)', 0], ['rgba(4,8,22,.75)', .28]]){
        g.strokeStyle = color; g.beginPath();
        for (let r = 6; r <= 99; r += 1.5){ const a = i / 120 * turn + .085 * Math.sin(r / 6.2) + off / r; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        g.stroke();
      }
    }
    ring(101, null, 'rgba(214,226,244,.8)', .35);
    const text = (s, size, px, py, weight = 500) => { g.font = `${weight} ${size}px Jost, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#eef2f8'; g.fillText(s, px, py); };
    for (let i = 0; i < 240; i++){ const a = i / 240 * turn, big = i % 4 === 0; g.strokeStyle = big ? '#e8edf5' : 'rgba(200,214,236,.7)'; g.lineWidth = big ? .5 : .22; g.beginPath(); g.moveTo(Math.cos(a) * 136, Math.sin(a) * 136); g.lineTo(Math.cos(a) * (big ? 130.5 : 133), Math.sin(a) * (big ? 130.5 : 133)); g.stroke(); }
    for (let i = 1; i <= 12; i++){ const a = i / 12 * turn - turn / 4; text(String(i * 5), 5, Math.cos(a) * 125.5, Math.sin(a) * 125.5); g.save(); g.rotate(a); g.shadowColor = 'rgba(0,0,8,.7)'; g.shadowBlur = 2 * S; g.shadowOffsetX = 1.2 * S; g.shadowOffsetY = 1.6 * S; const b = g.createLinearGradient(0, -2.2, 0, 2.2); b.addColorStop(0, '#fff'); b.addColorStop(.48, '#dfe5ec'); b.addColorStop(.52, '#7f8b9b'); b.addColorStop(1, '#aab4c0'); g.fillStyle = b; g.fillRect(104, -2.2, 15, 4.4); g.restore(); }
    const draw = () => copy.getContext('2d').drawImage(photo, 0, 0);
    const hand = (a, long, wide, tail, light, dark) => { g.save(); g.rotate(a / 360 * turn - turn / 4); g.shadowColor = 'rgba(0,0,10,.75)'; g.shadowBlur = 5 * S; g.shadowOffsetX = 3 * S; g.shadowOffsetY = 4 * S; g.beginPath(); g.moveTo(-tail, 0); g.lineTo(0, -wide); g.lineTo(long, 0); g.lineTo(0, wide); g.closePath(); g.fillStyle = light; g.fill(); g.shadowColor = 'transparent'; g.beginPath(); g.moveTo(-tail, 0); g.lineTo(0, wide); g.lineTo(long, 0); g.closePath(); g.fillStyle = dark; g.fill(); g.restore(); };
    const finish = () => {
      text('HIBARI', 11, 0, -62, 500); text('HAND ENGRAVED', 3.9, 0, -51);
      hand(312, 70, 4.6, 16, '#f6f8fa', '#8a95a4'); hand(222, 112, 3.6, 20, '#f6f8fa', '#97a2b0'); hand(262, 126, .8, 30, '#ec6a3c', '#c04d24');
      ring(5.2, sweep(1, ['#fff', '#7d8794', '#f2f4f6', '#66707d', '#fff'])); ring(1.6, '#3a4350');
      draw();
    };
    copy.width = photo.width; copy.height = photo.height; copy.style.width = W + 'px'; copy.style.height = H + 'px';
    document.fonts.load('500 11px Jost', 'HIBARI').then(finish, finish);

    return () => watch.disconnect();
  },
  source:[['Web Platform Status（@property）', 'https://webstatus.dev/features/registered-custom-properties']], checked:SEEN,
}),

/* ---------- 8. 横になぞると、商品が回る ---------- */
WD.item({
  cls:'fx-turn', name:'横になぞると、商品が回る（コマの切りかえ）', en:'360° product viewer (image sequence)', tags:['商品','ドラッグ'], hint:'びんを横になぞる',
  desc:'少しずつ回してとった<b>36枚の写真を、指の動きに合わせて切りかえる</b>。3Dのデータが無くても、裏がわまで見せられる。器、くつ、家具、カメラの商品ページに。写真は全部を先に読んでおくと、引っかからない。',
  prompt:'染付のびんの商品ページで、10度ずつ回した36枚の写真を、横になぞると切りかわるようにして。写真はたて1列につないだ1枚にし、1コマ分の窓から見せて transform でずらす。7pxごとに1コマ、36枚目の次は1枚目へ。目盛り付きの input type="range" も置き、キーでも回せるように。開いた時は2.4秒で1周。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Yuji+Syuku&display=swap&text=%E8%A3%8F%E3%81%BE%E3%81%A7%E3%80%81%E5%B1%B1%E3%81%A4%E3%81%A5%E3%81%8D%E3%80%82">`,
  html:`
    <canvas class="room" aria-hidden="true"></canvas>
    <h5>裏まで、<br>山つづき。</h5>
    <div class="window" role="img" aria-label="藍で山なみを、金で日をかいた、白いびん"><canvas class="film"></canvas></div>
    <label><span>正面から <output>0</output>度</span><input type="range" min="0" max="35" value="0" aria-label="回す角度"></label>`,
  css:`
    .fx-turn{ --count:36; --frame:0; --light:#fff3e6; background:#ac4127; color:var(--light); cursor:ew-resize; touch-action:pan-y; -webkit-user-select:none; user-select:none; }

    /* ここが主役：たてに36コマつないだ1枚を、1コマ分の窓の中でずらす。--frame（0〜35）で決まる */
    .fx-turn .window{ position:absolute; left:calc(50% - 12px); top:6px; width:140px; height:208px; overflow:hidden; }
    .fx-turn .film{ display:block; width:100%; height:calc(100% * var(--count)); transform:translateY(calc(var(--frame) * -100% / var(--count))); }

    /* 開いた時に、1周だけ回して見せる */
    .fx-turn.spin .film{ animation:fx-turn-once 2.4s steps(36); }
    @keyframes fx-turn-once{ from{ transform:none; } to{ transform:translateY(-100%); } }

    .fx-turn .room{ position:absolute; inset:0; width:100%; height:100%; }
    .fx-turn h5{ position:absolute; left:max(18px, 50% - 190px); top:22px; margin:0; font:400 clamp(22px, 7.6cqi, 26px)/1.45 "Yuji Syuku", "Hiragino Mincho ProN", "Yu Mincho", serif; white-space:nowrap; }
    .fx-turn label{ position:absolute; left:max(18px, 50% - 190px); bottom:0; width:112px; }
    .fx-turn label span{ display:block; font-size:12px; line-height:1.4; font-variant-numeric:tabular-nums; }
    /* つまみの帯：10度ごとの目盛り */
    .fx-turn input{ display:block; width:100%; height:44px; margin:0; -webkit-appearance:none; appearance:none; cursor:ew-resize;
      background:repeating-linear-gradient(90deg, rgb(255 243 230 / .75) 0 1px, transparent 1px calc((100% - 1px) / 12)) 0 50% / 100% 9px no-repeat; }
    .fx-turn input::-webkit-slider-thumb{ -webkit-appearance:none; width:3px; height:26px; background:var(--light); }
    .fx-turn input::-moz-range-thumb{ width:3px; height:26px; border:0; border-radius:0; background:var(--light); }
    .fx-turn input:focus-visible{ outline:2px solid var(--light); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fx-turn.spin .film{ animation:none; } }`,
  js:(root) => {
    const range = root.querySelector('input'), output = root.querySelector('output'), film = root.querySelector('.film'), COUNT = 36;
    const show = (n) => {
      const k = ((Math.round(n) % COUNT) + COUNT) % COUNT;   // 36枚目の次は、1枚目
      root.classList.remove('spin');
      root.style.setProperty('--frame', k);
      range.value = k; output.textContent = k * 10;
      range.setAttribute('aria-valuetext', k * 10 + '度');
    };
    range.addEventListener('input', () => show(+range.value));
    let from = null;
    root.addEventListener('pointerdown', (e) => {
      if (e.target === range || e.button) return;
      from = { x:e.clientX, frame:+range.value };
      root.setPointerCapture(e.pointerId);
    });
    root.addEventListener('pointermove', (e) => { if (from) show(from.frame - (e.clientX - from.x) / 7); });   // 7pxで1コマ
    ['pointerup', 'pointercancel'].forEach((type) => root.addEventListener(type, () => { from = null; }));

    // 見えたら、1周だけ回して見せる
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting){ watch.disconnect(); root.classList.add('spin'); } }, { threshold:.6 });
    watch.observe(root);

    // 絵：自分のサイトでは、.film を「36枚の写真をたてにつないだ1枚の画像」に、.room を背景の色か写真に替える
    const mix = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const glow = (x, w) => Math.exp(-((x / w) ** 2));
    const random = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const loop = (u, n, k) => { const x = u * n, i = Math.floor(x), s = soft(0, 1, x - i); return random(i % n, k) * (1 - s) + random((i + 1) % n, k) * s; };   // 1周でつながるノイズ
    const ridge = (u, k) => { let sum = 0; for (let o = 0, n = 7 - k, size = .5; o < 6; o++, n *= 2, size *= .5) sum += size * (1 - Math.abs(loop(u, n, k * 10 + o) * 2 - 1)); return sum; };
    const H = 204, MAP = 720;
    const radius = (y) => { const t = y / H; return t < 0 || t > 1 ? 0 : t < .1 ? 17 + 5 * (1 - soft(0, .05, t)) ** 1.5 : 17 + 49 * Math.sin(soft(.09, .36, t) * Math.PI / 2) ** 1.1 - 34 * soft(.34, .97, t) ** 1.05 + 3 * soft(.965, 1, t); };
    // 絵付け：u＝まわりの位置、t＝高さ（どちらも0〜1）。山が3列、金の日が1つ、鳥が5羽
    const tops = [0, 1, 2].map((k) => Array.from({ length:MAP }, (_, i) => [.5, .62, .76][k] - [.3, .27, .2][k] * (ridge((i / MAP + k * .37) % 1, k) - .38)));
    const birds = [[.6, .3, .02], [.645, .27, .016], [.675, .315, .013], [.7, .285, .011], [.57, .335, .011]];
    const map = Array.from({ length:MAP * (H + 1) }, (_, n) => {
      const i = n % MAP, u = i / MAP, t = Math.floor(n / MAP) / H; let ink = 0;
      tops.forEach((line, k) => { const d = t - line[i]; if (d > 0) ink = Math.max(ink * (1 - soft(0, .012, d) * .85), ((.34 + k * .24) * Math.exp(-d / [.1, .12, .2][k]) + .05) * soft(0, .006, d) + .3 * glow(d - .004, .006)); });
      for (const [at, w] of [[.105, .004], [.118, .002], [.9, .002], [.915, .005]]) ink = Math.max(ink, .85 * soft(w, w * .5, Math.abs(t - at)));
      for (const [bu, bt, size] of birds){ const q = Math.abs(u - bu) / size; if (q < 1) ink = Math.max(ink, .9 * soft(.006, .002, Math.abs(t - bt + size * 1.7 * (q - q * q * 1.3)))); }
      return mix(mix([238, 241, 240], [28, 62, 150], ink * (.94 + .12 * random(i, t * 300))), [226, 170, 58], .96 * soft(.128, .118, Math.hypot(Math.abs(u - .1) * 5.4, (t - .33) * 2.1)));
    });
    // 光と形は、どのコマでも同じ。1回だけ計算して（[明るさ, 足す光]）、下の絵だけを10度ずつ回す
    const d = Math.min(1.5, Math.max(1.25, devicePixelRatio)), w = 140 * d, h = 208 * d, pen = film.getContext('2d'), still = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){
      const x = i / d - 70, y = j / d - 2, t = y / H, r = radius(y);
      if (!r || Math.abs(x) > r + 1) continue;
      const nx = Math.max(-1, Math.min(1, x / r)), slope = (radius(y - 1) - radius(y + 1)) / 2, lit = soft(-.35, .85, (-nx * .6 + Math.sqrt(1 - nx * nx) * .62 - slope * .4) / Math.sqrt(1 + slope * slope));
      const warm = soft(.55, 1, nx) * .3, shine = .85 * soft(.085, .055, Math.abs(nx + .5 + .02 * Math.sin(t * 6))) * soft(.14, .2, t) * soft(.56, .44, t);   // 地の色の照りかえしと、窓の光
      still.push([(j * w + i) * 4, Math.floor(y) * MAP, Math.asin(nx) / Math.PI / 2 + 1, [[.3, 230], [.3, 140], [.4, 110]].map(([low, back]) => [(low + (1 - low) * lit) * (1 - warm) * (1 - shine), back * warm * (1 - shine) + 255 * shine]), 255 * soft(0, 1.2, r + .6 - Math.abs(x))]);
    }
    film.width = w; film.height = h * COUNT;
    for (let k = 0; k < COUNT; k++){
      const image = pen.createImageData(w, h);
      for (const [at, row, u, tone, alpha] of still){ const c = map[row + Math.floor((u + k / COUNT) % 1 * MAP)]; for (let n = 0; n < 3; n++) image.data[at + n] = c[n] * tone[n][0] + tone[n][1]; image.data[at + 3] = alpha; }
      pen.putImageData(image, 0, k * h);
    }
    const room = root.querySelector('.room'), W = room.width = root.clientWidth, foot = W / 2 + 58, g = room.getContext('2d'), wall = g.createImageData(W, room.height = 230);
    for (let y = 0; y < 230; y++) for (let x = 0; x < W; x++){
      const c = y > 194 ? mix([150, 52, 32], [178, 70, 44], (y - 194) / 36) : mix([184, 70, 43], [160, 56, 34], y / 230 + (x - W / 2) / 700), n = (random(x, y) - .5) * 5;
      wall.data.set([...mix(c, [70, 18, 12], .62 * Math.exp(-(((x - foot - 46) / 62) ** 2 + ((y - 210) / 9) ** 2))).map((v) => v + n), 255], (y * W + x) * 4);
    }
    g.putImageData(wall, 0, 0);
    return () => watch.disconnect();
  },
}),

/* ---------- 9. 近い字ほど太くなる ---------- */
WD.item({
  cls:'fx-near', name:'近い字ほど、太くなる（可変フォント）', en:'cursor proximity variable font', tags:['文字','可変フォント'], hint:'文の上をなぞる',
  desc:'<b>カーソルに近い字ほど太く、遠い字ほど細くする</b>。声の強弱のような波が、文の中を動く。1つで全部の太さを持つ「可変フォント」を使う。朗読会、本、音楽の案内に。日本語の字は太さが変わっても幅が同じなので、文がずれない。',
  prompt:'朗読会の案内を、レモン色の地に黒い文だけで組んで。文を1字ずつ分けて中心の場所を覚え、カーソルからの遠さを CSS の hypot() で計算する。0pxで太さ900、96px以上で200。書体は M PLUS 1 の可変フォント。開いた時は2.4秒で波が文を通る。指でなぞった時も、矢印キーを押した時も、同じように動かして。',
  head:`<!-- 書体。太さを自由に変えられる物（可変フォント）を、使う字だけ読む -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=M+PLUS+1:wght@100..900&display=swap&text=%E5%A3%B0%E3%81%AF%E3%80%81%E8%BF%91%E3%81%84%E3%81%A8%E5%A4%AA%E3%81%8F%E9%81%A0%E7%B4%B0%E3%80%82%E3%81%AA%E3%82%8A%E3%81%AE%E4%BA%BA%E3%81%AB%E8%AA%AD%E3%82%80%E3%81%A4%E3%82%82%E3%81%A7%E3%81%9D%E3%81%A3%E9%96%8B%E6%9C%AC%E5%A4%9C">`,
  html:`
    <p class="say" tabindex="0" aria-label="朗読の案内。矢印キーで、太くする所を動かせます">声は、近いと太く、遠いと細い。となりの人に読むつもりで、そっと開く、本の夜。</p>
    <p class="when"><span>朗読会「となりの声」</span><span>11月6日（土）19時</span></p>`,
  css:`
    /* 太くする中心の場所。数字として登録すると、なめらかに動かせる */
    @property --fx-near-x{ syntax:"<number>"; inherits:true; initial-value:0; }
    @property --fx-near-y{ syntax:"<number>"; inherits:true; initial-value:0; }
    .fx-near{ --reach:96; --thin:200; --thick:900; background:#f1df43; color:#17160f; cursor:default; touch-action:pan-y; transition:--fx-near-x .18s ease-out, --fx-near-y .18s ease-out; }

    /* ここが主役：字の中心（--x・--y）までの遠さで、太さを決める */
    .fx-near .say b{
      --far:min(1, hypot(var(--fx-near-x) - var(--x), var(--fx-near-y) - var(--y)) / var(--reach));
      font-weight:calc(var(--thick) - (var(--thick) - var(--thin)) * var(--far));
    }

    /* 開いた時に、1回だけ文の上を通る */
    .fx-near.tour{ animation:fx-near-tour 2.4s cubic-bezier(.45,0,.3,1) both; }
    @keyframes fx-near-tour{ 0%{ --fx-near-x:-60; --fx-near-y:20; } 55%{ --fx-near-x:270; --fx-near-y:80; } }

    .fx-near .say{ position:absolute; left:16px; right:10px; top:10px; margin:0; font:200 clamp(27px, 9.4cqi, 30px)/1.18 "M PLUS 1", "Zen Kaku Gothic New", "Hiragino Sans", sans-serif; }
    @container (min-width:440px){ .fx-near .say{ font-size:38px; } }
    .fx-near .say:focus-visible{ outline:2px solid currentColor; outline-offset:4px; }
    .fx-near .when{ position:absolute; left:16px; right:16px; bottom:0; display:flex; justify-content:space-between; margin:0; border-top:1px solid; font-size:12px; font-weight:700; line-height:34px; }
    @media (prefers-reduced-motion:reduce){ .fx-near{ transition:none; } .fx-near.tour{ animation:none; } }`,
  js:(root) => {
    const say = root.querySelector('.say'), text = say.textContent;
    say.setAttribute('role', 'group');
    // 1字ずつ分ける。読み上げには、分ける前の文を渡す
    say.innerHTML = [...text].map((c) => `<b aria-hidden="true">${c}</b>`).join('');
    say.setAttribute('aria-label', text + '（矢印キーで、太くする所が動く）');
    let x = 0, y = 0;
    const put = (nx, ny) => {
      x = Math.max(0, Math.min(root.clientWidth, nx)); y = Math.max(0, Math.min(say.offsetTop + say.offsetHeight, ny));
      root.style.setProperty('--fx-near-x', x); root.style.setProperty('--fx-near-y', y);
    };
    const measure = () => {   // 字の中心を覚える
      const box = root.getBoundingClientRect();
      say.querySelectorAll('b').forEach((b) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--x', Math.round(r.left - box.left + r.width / 2)); b.style.setProperty('--y', Math.round(r.top - box.top + r.height / 2));
      });
    };
    const follow = (e) => {
      const box = root.getBoundingClientRect();
      root.classList.remove('tour');
      put(e.clientX - box.left, e.clientY - box.top);
    };
    root.addEventListener('pointermove', follow);
    root.addEventListener('pointerdown', follow);
    say.addEventListener('keydown', (e) => {
      const step = { ArrowLeft:[-28, 0], ArrowRight:[28, 0], ArrowUp:[0, -34], ArrowDown:[0, 34] }[e.key];
      if (step){ e.preventDefault(); root.classList.remove('tour'); put(x + step[0], y + step[1]); }
    });
    put(root.clientWidth * .3, 128);
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting){ watch.disconnect(); root.classList.add('tour'); } }, { threshold:.6 });   // 見えたら、1回だけ見せる
    watch.observe(root);
    measure();
    document.fonts.load('400 30px "M PLUS 1"', text).then(measure, measure);   // 書体が届くと、場所が変わる
    addEventListener('resize', measure);
    return () => { watch.disconnect(); removeEventListener('resize', measure); };
  },
  source:[['Web Platform Status（hypot() など）', 'https://webstatus.dev/features/exp-functions'], ['Web Platform Status（@property）', 'https://webstatus.dev/features/registered-custom-properties'], ['MDN hypot()', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Values/hypot']], checked:SEEN,
}),

/* ---------- 10. カーソルの明かりの中だけ、別の絵が見える ---------- */
WD.item({
  cls:'fx-xray', name:'カーソルの明かりの中だけ、別の絵が見える', en:'cursor reveal mask', tags:['写真','mask'], hint:'貝の上をなぞる',
  desc:'同じ場所に2枚の絵を重ね、<b>上の1枚は、カーソルのまわりの円の中だけ見せる</b>。外と中、昼と夜、下書きと完成を、自分の手で確かめられる。博物館、建物、分解図、修復の前と後に。2枚は、同じ位置・同じ大きさにそろえる。',
  prompt:'貝の展示の画面で、暗い地の巻き貝の写真に、同じ位置・同じ大きさのX線写真を重ねて。X線の方は mask-image: radial-gradient() で、カーソルを中心にした半径64pxの円だけ見せ、ふちは18pxぼかす。題の「そと」も、円の中では「なか」に変える。指やキーのために、円を全体へ広げるボタンも付けて。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaisei+HarunoUmi:wght@500&display=swap&text=%E6%AE%BB%E3%81%AE%E3%81%9D%E3%81%A8%E3%81%AA%E3%81%8B">`,
  html:`
    <div class="side">
      <canvas role="img" aria-label="茶色いしまの巻き貝"></canvas>
      <h5>殻の<br>そと</h5>
    </div>
    <div class="side inner">
      <canvas role="img" aria-label="同じ貝のX線写真。うすい壁で、28の部屋に分かれている"></canvas>
      <h5 aria-hidden="true">殻の<br>なか</h5>
    </div>
    <p>なかは、<br>28の部屋</p>
    <button type="button" aria-pressed="false">全体を写す</button>`,
  css:`
    /* 明かりの中心と、大きさ。長さとして登録すると、なめらかに動かせる */
    @property --fx-xray-x{ syntax:"<length>"; inherits:true; initial-value:0px; }
    @property --fx-xray-y{ syntax:"<length>"; inherits:true; initial-value:0px; }
    @property --fx-xray-r{ syntax:"<length>"; inherits:true; initial-value:64px; }
    .fx-xray{ --bone:#f0e2cc; --ray:#dff0fb; background:#0c1518; color:var(--bone); cursor:crosshair; touch-action:pan-y; transition:--fx-xray-r .9s cubic-bezier(.3,.7,.1,1); }

    /* ここが主役：上に重ねたX線写真を、明かりの円の中だけ見せる */
    .fx-xray .inner{
      --mask:radial-gradient(circle at var(--fx-xray-x) var(--fx-xray-y), #000 calc(var(--fx-xray-r) - 9px), transparent calc(var(--fx-xray-r) + 9px));
      -webkit-mask-image:var(--mask); mask-image:var(--mask); color:var(--ray);
    }
    .fx-xray.all{ --fx-xray-r:620px; }

    /* 開いた時に、1回だけ左から貝の上へ動く */
    .fx-xray.tour{ animation:fx-xray-tour 2s cubic-bezier(.5,0,.2,1) both; }
    @keyframes fx-xray-tour{ from{ --fx-xray-x:20px; --fx-xray-y:60px; } }

    .fx-xray :is(.side, canvas){ position:absolute; inset:0; width:100%; height:100%; }
    .fx-xray h5{ position:absolute; left:max(18px, 50% - 190px); top:16px; margin:0; font:500 37px/1.24 "Kaisei HarunoUmi", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fx-xray p{ position:absolute; left:max(18px, 50% - 190px); bottom:44px; margin:0; font-size:12px; line-height:1.6; }
    .fx-xray button{ position:absolute; left:max(10px, 50% - 198px); bottom:0; height:44px; padding:0 8px; border:0; background:none; font-size:12px; font-weight:700; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; cursor:pointer; }
    .fx-xray button:focus-visible{ outline:2px solid var(--bone); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fx-xray{ transition:none; } .fx-xray.tour{ animation:none; } }`,
  js:(root) => {
    const button = root.querySelector('button');
    const put = (x, y) => { root.style.setProperty('--fx-xray-x', x + 'px'); root.style.setProperty('--fx-xray-y', y + 'px'); };
    const follow = (e) => {
      const box = root.getBoundingClientRect();
      root.classList.remove('tour');
      put(e.clientX - box.left, e.clientY - box.top);
    };
    root.addEventListener('pointermove', follow);
    root.addEventListener('pointerdown', (e) => { if (e.target !== button) follow(e); });
    button.addEventListener('click', () => {
      const all = root.classList.toggle('all');
      button.textContent = all ? '明かりにもどす' : '全体を写す';
      button.setAttribute('aria-pressed', String(all));
    });

    put(root.clientWidth / 2 - 3, 138);
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting){ watch.disconnect(); root.classList.add('tour'); } }, { threshold:.6 });   // 見えたら、1回だけ見せる
    watch.observe(root);

    // 絵：自分のサイトでは、2つの canvas を、同じ角度からとった2枚の写真（<img>）に替える
    const mix = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const random = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = soft(0, 1, x - i), t = soft(0, 1, y - j); return (random(i, j) * (1 - s) + random(i + 1, j) * s) * (1 - t) + (random(i, j + 1) * (1 - s) + random(i + 1, j + 1) * s) * t; };
    // 1周するごとに3.05倍に広がる、うずまき。点の場所から「まき進んだ角度 t」と「管の中の位置 q（0＝内がわの壁、1＝外の壁）」を出す
    const TURN = Math.PI * 2, GROW = Math.log(3.05) / TURN, END = TURN * 4, SIZE = Math.min(126, root.clientWidth * .4);
    const place = (x, y) => {
      const r = Math.hypot(x, y) || .001, a = Math.atan2(y, x) + .3, s = Math.log(r / SIZE) / GROW + END;
      let t = Math.ceil((s - a) / TURN) * TURN + a, q = 1 - (t - s) / TURN;
      if (t > END + .34 * Math.sin(q * Math.PI) - .1 * q){ t -= TURN; q = 1 - (t - s) / TURN; }   // 口より先は、内がわの1周
      return { r, t, q };
    };
    const outside = (x, y) => {
      const { t, q } = place(x, y), ground = mix(mix([24, 37, 39], [9, 15, 18], Math.hypot(x + 60, y + 60) / 260), [2, 4, 6], .8 * Math.exp(-((((x - 12) / 128) ** 2 + ((y - 24) / 104) ** 2) ** 2)));
      if (q > 1) return ground;
      const a = Math.atan2(y, x), v = Math.max(-1, (q - .42) / .58), up = Math.sqrt(Math.max(.02, 1 - v * v)), light = Math.cos(a) * v * -.52 + Math.sin(a) * v * -.6 + up * .6;
      const stripe = Math.sin(t * 7 + 7 * (1 - q) ** 1.4 + noise(t * 3, q * 3) * 2.4) + (noise(t * 9, q * 5) - .5) * .9;
      let c = mix([244, 232, 214], [172, 74, 38], soft(-.05, .35, stripe) * soft(.2, .5, q) * soft(.5, 1.9, END - t) * .92);
      c = mix(c, [255, 250, 240], .12 * Math.sin(t * 150 + q * 9));                                   // 細い成長の線
      c = mix(mix(c.map((n) => n * .15), c, soft(-.3, .95, light)), [255, 252, 244], .5 * Math.max(0, light) ** 14);
      return mix(ground, mix(c, [20, 12, 10], .7 * Math.exp(-((q / .05) ** 2))), soft(1, .99, q));
    };
    const xray = (x, y) => {
      const { r, t, q } = place(x, y), ground = mix([10, 26, 44], [3, 8, 16], Math.hypot(x, y) / 210);
      if (q > 1) return ground;
      const wide = r * (1 - Math.exp(-GROW * TURN)), v = (q - .5) * 2, outer = (1 - q) * wide;
      let white = .1 + .1 * Math.abs(v) ** 3 + .85 * soft(2.4, .4, outer) + .25 * Math.exp(-outer / 7) + .7 * soft(1.8, .2, q * wide);   // 殻の壁
      const k = (END - TURN * .36 - t - .42 * (1 - v * v) + .1 * v) / .232, i = Math.round(k), near = Math.abs(k - i) * .232 * r;        // いちばん近い仕切りまでの遠さ
      if (i >= 0 && i < 28) white += .75 * soft(1.5, .25, near) + .16 * Math.exp(-near / 6);
      if (k > 0 && k < 28) white += .2 * soft(1.7, .6, Math.abs(q - .4) * wide);                                                         // 部屋をつなぐ細い管
      return mix(ground, [222, 241, 252], (white + (noise(x * 1.2, y * 1.2) - .5) * .05) * soft(1.005, .995, q));
    };
    const d = Math.min(2, devicePixelRatio), W = root.clientWidth, H = root.clientHeight, cx = W / 2 + 27, cy = 126;
    root.querySelectorAll('canvas').forEach((canvas, n) => {
      canvas.width = Math.round(W * d); canvas.height = Math.round(H * d);
      const g = canvas.getContext('2d'), image = g.createImageData(canvas.width, canvas.height);
      for (let j = 0; j < canvas.height; j++) for (let i = 0; i < canvas.width; i++) image.data.set([...(n ? xray : outside)(i / d - cx, j / d - cy), 255], (j * canvas.width + i) * 4);
      g.putImageData(image, 0, 0);
    });
    return () => watch.disconnect();
  },
  source:[['Web Platform Status（mask）', 'https://webstatus.dev/features/masks'], ['Web Platform Status（@property）', 'https://webstatus.dev/features/registered-custom-properties']], checked:SEEN,
}),

/* ---------- 11. 乗せた行だけ開いて、写真が出る一覧 ---------- */
WD.item({
  cls:'fx-orbit', name:'乗せた行だけ開いて、写真が出る一覧', en:'expanding list with image reveal', tags:['一覧','写真'], hint:'星の名前に乗せる',
  desc:'ふだんは字だけの一覧で、<b>カーソルを乗せた1行だけが広がり、下から写真が出る</b>。ほかの行はその分だけ縮むので、全体の高さは変わらない。上映、展示、宿の部屋、作品の一覧に。いつも1行は開けておくと、何の一覧か分かりやすい。',
  prompt:'プラネタリウムの上映一覧を、4行で作って。閉じた行は高さ44px、開いた行は98pxで、合わせて230pxから変わらないように。乗せる・押す・Tabで選ぶのどれでも、その行が0.6秒で開き、写真が clip-path でまんなかから上下へ広がる。星の名前は1.8倍になり、白へ変わる。いつも1行だけが開いているように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Murecho:wght@300&display=swap&text=%E6%9C%88%E7%81%AB%E6%9C%A8%E5%9C%9F%E6%98%9F">`,
  html:`
    <button type="button" class="row on" aria-pressed="true"><canvas data-star="moon"></canvas><time>18:00</time><b>月</b><small>残り31席</small></button>
    <button type="button" class="row" aria-pressed="false"><canvas data-star="mars"></canvas><time>19:00</time><b>火星</b><small>残り12席</small></button>
    <button type="button" class="row" aria-pressed="false"><canvas data-star="jupiter"></canvas><time>20:00</time><b>木星</b><small>残り8席</small></button>
    <button type="button" class="row" aria-pressed="false"><canvas data-star="saturn"></canvas><time>21:00</time><b>土星</b><small>残り3席</small></button>`,
  css:`
    .fx-orbit{ --closed:44px; --opened:98px; --time:.6s; --ease:cubic-bezier(.3,.7,.1,1); background:#dfe1e5; color:#14161c; }

    /* ここが主役：高さと、写真の切り取り（まんなかの線から全体へ）を、同時に動かす */
    .fx-orbit .row{ height:var(--closed); background-color:transparent; transition:height var(--time) var(--ease), color .3s; }
    .fx-orbit canvas{ clip-path:inset(50% 0); transition:clip-path var(--time) var(--ease); }
    .fx-orbit .on{ height:var(--opened); color:#f4f5f7; background-color:#08090c; }
    .fx-orbit .on canvas{ clip-path:inset(0); }
    .fx-orbit .on{ transition-property:height, color, background-color; transition-duration:var(--time), .3s, .1s; transition-delay:0s, 0s, var(--time); }   /* 地の黒は、写真が届かない時のため */

    .fx-orbit .row{ position:relative; display:block; width:100%; padding:0; border:0; border-bottom:1px solid rgb(20 22 28 / .28); text-align:left; overflow:hidden; cursor:pointer; }
    .fx-orbit .row:last-child{ border-bottom:0; }
    .fx-orbit canvas{ position:absolute; left:0; top:50%; width:100%; height:var(--opened); margin-top:calc(var(--opened) / -2); }
    .fx-orbit :is(time, b, small){ position:absolute; line-height:20px; }
    .fx-orbit time{ left:16px; bottom:12px; font-size:12px; font-variant-numeric:tabular-nums; }
    .fx-orbit b{ left:68px; bottom:12px; font:300 20px/20px Murecho, "Hiragino Sans", "Yu Gothic UI", sans-serif; letter-spacing:.06em; transform-origin:0 100%; transition:transform var(--time) var(--ease); }
    .fx-orbit .on b{ transform:scale(1.8); }
    .fx-orbit small{ right:16px; bottom:12px; font-size:12px; transition:opacity .3s; }
    .fx-orbit .on small{ opacity:0; }
    .fx-orbit .row:focus-visible{ outline:2px solid #14161c; outline-offset:-4px; }
    .fx-orbit .on:focus-visible{ outline-color:#fff; }
    @media (prefers-reduced-motion:reduce){ .fx-orbit *{ transition:none !important; } }`,
  js:(root) => {
    const rows = [...root.querySelectorAll('.row')];
    const open = (row) => rows.forEach((r) => { r.classList.toggle('on', r === row); r.setAttribute('aria-pressed', String(r === row)); });
    let timers = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    rows.forEach((row) => {
      row.addEventListener('pointerenter', (e) => { stop(); if (e.pointerType !== 'touch') open(row); });
      row.addEventListener('focus', () => { stop(); open(row); });
      row.addEventListener('click', () => { stop(); open(row); });
    });

    // 見えたら、1回だけ順に開いて見せる
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      watch.disconnect();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timers = [1, 2].map((k) => setTimeout(() => open(rows[k]), k * 900));
    }, { threshold:.6 });
    watch.observe(root);

    // 絵：自分のサイトでは、4つの canvas を横長の写真（<img>）に替える
    const mix = (a, b, t) => { t = Math.max(0, Math.min(1, t)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const table = Array.from({ length:4096 }, (_, i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); });
    const at = (i, j, k) => table[(i * 73 + j * 179 + k * 283) & 4095], line = (a, b, t) => a + (b - a) * t;
    const noise = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = soft(0, 1, x - i), v = soft(0, 1, y - j), side = (n) => line(line(at(i, j, n), at(i + 1, j, n), u), line(at(i, j + 1, n), at(i + 1, j + 1, n), u), v); return line(side(k), side(k + 1), soft(0, 1, z - k)); };
    const cloud = (x, y, z) => { let sum = 0; for (let k = 0, size = .5; k < 5; k++, size *= .5, x = x * 2.03 + 7, y = y * 2.03 + 3, z *= 2.03) sum += size * noise(x, y, z); return sum; };
    const holes = Array.from({ length:420 }, (_, i) => { const a = table[i] * 6.283, h = table[i + 999] * 2 - 1, r = Math.sqrt(1 - h * h); return [Math.cos(a) * r, h, Math.sin(a) * r, .012 + .1 * table[i + 2000] ** 5]; }).filter((h) => h[2] > 0);
    // 星の面の色（x・y・z は、球の上の場所）
    const skins = {
      moon:(x, y, z) => { let v = .6 + .5 * (cloud(x * 9, y * 9, z * 9) - .5) - .3 * soft(.46, .6, cloud(x * 1.8 + 4, y * 1.8, z * 1.8)); for (const [a, b, c, r] of holes){ const dx = x - a, dy = y - b, far = dx * dx + dy * dy + (z - c) ** 2; if (far < r * r * 2){ const d = Math.sqrt(far) / r; v += (.2 * Math.exp(-(((d - 1) / .16) ** 2)) - .12 * soft(1, .6, d)) * (1 + (dx + dy) / r * .7); } } return [v * 216, v * 211, v * 203]; },
      mars:(x, y, z) => mix([96, 40, 26], [226, 138, 86], soft(.36, .6, cloud(x * 3 + 2, y * 3.6, z * 3)) * .8 + (cloud(x * 11, y * 11, z * 11) - .5) * .7 + .1),
      jupiter:(x, y, z) => { const w = cloud(x * 3, y * 9, z * 3) - .5, lat = y + w * .05, spot = Math.hypot((x + .34) / .17, (y - .2) / .085); return mix(mix([146, 88, 58], [238, 218, 192], .5 + .5 * Math.sin(lat * 27 + 1.6 * Math.sin(lat * 9)) + (cloud(x * 4 + w * 3, y * 34, z * 4) - .5) * .9), mix([186, 74, 44], [226, 140, 98], .5 + .5 * Math.sin(spot * 9 + w * 6)), soft(1.05, .85, spot)); },
      saturn:(x, y, z) => mix(mix([190, 158, 112], [240, 222, 180], .5 + .35 * Math.sin(y * 17) + cloud(x * 2, y * 26, z * 2) - .5), [10, 8, 6], .6 * soft(.05, .02, Math.abs(y + .2))),
    };
    // 中心（右はしから・上から）、半径、かたむき、光の向き
    const views = { moon:[26, 156, 162, .3, [-.8, -.4, .42]], mars:[30, -46, 142, -.35, [-.5, .62, .58]], jupiter:[20, 44, 116, -.14, [-.62, -.3, .72]], saturn:[96, 48, 38, .32, [-.6, -.35, .72]] };
    const d = Math.min(1.75, Math.max(1.25, devicePixelRatio)), W = root.clientWidth;
    const paint = (canvas) => {
      const name = canvas.dataset.star, [right, cy, R, tilt, sun] = views[name], cos = Math.cos(tilt), sin = Math.sin(tilt), w = canvas.width = Math.round(W * d), h = canvas.height = Math.round(98 * d), g = canvas.getContext('2d'), image = g.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){
        const px = (i / d - W + right) / R, py = (j / d - cy) / R, r2 = px * px + py * py, x = px * cos + py * sin, y = py * cos - px * sin, dust = table[(i * 131 + j * 977) & 4095];
        let c = dust > .9975 ? [150, 156, 170] : [8, 9, 12];
        if (r2 < 1.02){
          const z = Math.sqrt(Math.max(0, 1 - r2)), light = px * sun[0] + py * sun[1] + z * sun[2], k = skins[name](x, y, z);
          c = mix(c, mix(mix([2, 2, 3], k, soft(-.08, .85, light)), [255, 214, 180], .3 * (1 - z) ** 4 * soft(0, .5, light)), soft(1.008, .996, Math.sqrt(r2)));
        }
        const q = Math.hypot(x, y / .3);   // 土星の輪
        if (name === 'saturn' && q > 1.22 && q < 2.3 && (y > 0 || r2 > 1)) c = mix(c, [226, 204, 166], .92 * soft(1.22, 1.28, q) * soft(2.3, 2.24, q) * (1 - .92 * soft(.05, .02, Math.abs(q - 1.95))) * (.5 + .5 * noise(q * 34, 1, 1)) * (q < 1.5 ? .5 : 1));
        image.data.set([...c, 255], (j * w + i) * 4);
      }
      g.putImageData(image, 0, 0);
    };
    const jobs = [...root.querySelectorAll('canvas')].map((canvas, k) => setTimeout(() => paint(canvas), k * 60));   // 1枚ずつ描く
    return () => { watch.disconnect(); stop(); jobs.forEach(clearTimeout); };
  },
}),

/* ---------- 12. カーソルが光になり、影が反対へのびる ---------- */
WD.item({
  cls:'fx-shadow', name:'カーソルが光になり、影が反対へのびる', en:'cursor light with cast shadow', tags:['文字','光と影'], hint:'壁の上をなぞる',
  desc:'カーソルを電球に見立て、<b>字の影を、光と反対の向きへのばす</b>。光が近い字は影が短く、遠い字ほど長くなるので、平らな字が壁から浮いて見える。美術館、看板、夜の催しの題に。影は、のびるほどぼかして、うすくする。',
  prompt:'彫刻館の最初の画面で、しっくいの壁に「かたち」の3字を立てて。カーソルの所を明かりにして、壁はそこだけ明るく、離れるほど暗くする。1字ずつ「字の中心－明かり」の向きへ、text-shadow を8枚重ねて影をのばし、遠い影ほどぼかす。明かりは指で引いても、Tabで選んで矢印キーでも動くように。開いた時に、左から右へ2.2秒で1回通る。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@900&display=swap&text=%E3%81%8B%E3%81%9F%E3%81%A1">`,
  html:`
    <svg class="wall" aria-hidden="true"><filter id="fx-shadow-wall" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".022 .05" numOctaves="5" seed="8"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0"/><feDiffuseLighting surfaceScale="2.6" diffuseConstant="1.2" lighting-color="#a3aa97"><feDistantLight azimuth="235" elevation="56"/></feDiffuseLighting></filter><rect width="100%" height="100%" filter="url(#fx-shadow-wall)"/></svg>
    <div class="dim" aria-hidden="true"></div>
    <h5 aria-label="かたち"><span data-char="か">か</span><span data-char="た">た</span><span data-char="ち">ち</span></h5>
    <p><span>丘の彫刻館</span><span>9月11日（土）から</span></p>
    <div class="area"><button type="button" aria-label="明かり（矢印キーで動く）"></button></div>`,
  css:`
    /* 明かりの場所。数字として登録すると、なめらかに動かせる */
    @property --fx-shadow-x{ syntax:"<number>"; inherits:true; initial-value:0; }
    @property --fx-shadow-y{ syntax:"<number>"; inherits:true; initial-value:0; }
    .fx-shadow{ --face:#f3efe2; --dark:rgb(22 28 20 / .3); background:#7d8573; color:var(--face); touch-action:pan-y; }

    /* ここが主役：字の中心（--cx・--cy）から明かりを引いた向き（--dx・--dy）へ、影を8枚のばす */
    .fx-shadow h5 span::before{
      content:attr(data-char); position:absolute; left:0; top:0; z-index:-1; color:#8f8f7c;
      --dx:calc((var(--cx) - var(--fx-shadow-x)) * .03px); --dy:calc((var(--cy) - var(--fx-shadow-y)) * .03px + .5px);
      text-shadow:
        calc(var(--dx) * .5) calc(var(--dy) * .5) 0 #b9b7a4,
        calc(var(--dx) * 1) calc(var(--dy) * 1) 0 #8f8f7c,
        calc(var(--dx) * 2) calc(var(--dy) * 2) 1px var(--dark),
        calc(var(--dx) * 3.4) calc(var(--dy) * 3.4) 2px var(--dark),
        calc(var(--dx) * 5) calc(var(--dy) * 5) 4px var(--dark),
        calc(var(--dx) * 7) calc(var(--dy) * 7) 6px var(--dark),
        calc(var(--dx) * 9.4) calc(var(--dy) * 9.4) 9px var(--dark),
        calc(var(--dx) * 12) calc(var(--dy) * 12) 13px var(--dark);
    }
    /* 字の面も、明かりに近い所ほど明るい */
    .fx-shadow h5 span{
      position:relative; background:radial-gradient(circle at calc(50% + (var(--fx-shadow-x) - var(--cx)) * 1px) calc(50% + (var(--fx-shadow-y) - var(--cy)) * 1px), #fffdf3, #ece6d4 110px, #bdb9a4 320px);
      -webkit-background-clip:text; background-clip:text; color:#23291f; -webkit-text-fill-color:transparent;
    }
    .fx-shadow h5 span::before{ -webkit-text-fill-color:currentColor; }
    /* 明かりのまわりだけ明るく、離れるほど暗い壁 */
    .fx-shadow .dim{ position:absolute; inset:0; background:radial-gradient(circle at calc(var(--fx-shadow-x) * 1px) calc(var(--fx-shadow-y) * 1px), rgb(255 238 196 / .62), rgb(255 226 170 / .12) 84px, rgb(20 26 18 / .3) 190px, rgb(14 19 14 / .66) 380px); }

    /* 開いた時に、1回だけ左から右へ通る */
    .fx-shadow.tour{ animation:fx-shadow-tour 2.2s cubic-bezier(.45,0,.3,1) both; }
    @keyframes fx-shadow-tour{ from{ --fx-shadow-x:10; --fx-shadow-y:40; } }

    .fx-shadow .wall{ position:absolute; inset:0; width:100%; height:100%; }
    .fx-shadow h5{ position:absolute; left:0; right:0; top:42px; display:flex; isolation:isolate; justify-content:center; margin:0; font:900 min(30cqi, 122px)/1 "Zen Maru Gothic", "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif; letter-spacing:-.02em; }
    .fx-shadow p{ position:absolute; left:0; right:0; bottom:0; display:flex; justify-content:space-between; margin:0; padding:0 18px; background:#272d22; font-size:12px; font-weight:700; line-height:36px; }
    .fx-shadow .area{ position:absolute; inset:0; overflow:hidden; pointer-events:none; }
    /* 明かり（電球）。指で引く・キーで動かす */
    .fx-shadow button{ pointer-events:auto; position:absolute; left:0; top:0; width:44px; height:44px; padding:0; border:0; border-radius:50%; background:radial-gradient(#fffdf2 5px, rgb(255 240 200 / .5) 6px, rgb(255 236 190 / 0) 20px); cursor:none; touch-action:none; transform:translate(calc(var(--fx-shadow-x) * 1px - 22px), calc(var(--fx-shadow-y) * 1px - 22px)); }
    .fx-shadow button:focus-visible{ outline:2px solid #fffdf2; outline-offset:-6px; }
    @media (prefers-reduced-motion:reduce){ .fx-shadow.tour{ animation:none; } }`,
  js:(root) => {
    const lamp = root.querySelector('button'), chars = root.querySelectorAll('h5 span');
    let x = 0, y = 0;
    const put = (nx, ny) => {
      x = Math.max(0, Math.min(root.clientWidth, nx)); y = Math.max(0, Math.min(root.clientHeight, ny));
      root.style.setProperty('--fx-shadow-x', x); root.style.setProperty('--fx-shadow-y', y);
    };
    const measure = () => {   // 字の中心を覚える
      const box = root.getBoundingClientRect();
      chars.forEach((c) => { const r = c.getBoundingClientRect(); c.style.setProperty('--cx', r.left - box.left + r.width / 2); c.style.setProperty('--cy', r.top - box.top + r.height / 2); });
    };
    const follow = (e) => {
      const box = root.getBoundingClientRect();
      root.classList.remove('tour');
      put(e.clientX - box.left, e.clientY - box.top);
    };
    root.addEventListener('pointermove', follow);
    root.addEventListener('pointerdown', follow);
    lamp.addEventListener('keydown', (e) => {
      const step = { ArrowLeft:[-16, 0], ArrowRight:[16, 0], ArrowUp:[0, -16], ArrowDown:[0, 16] }[e.key];
      if (step){ e.preventDefault(); root.classList.remove('tour'); put(x + step[0], y + step[1]); }
    });
    measure();
    document.fonts.ready.then(measure);
    put(root.clientWidth * .74, 34);
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting){ watch.disconnect(); root.classList.add('tour'); } }, { threshold:.6 });   // 見えたら、1回だけ見せる
    watch.observe(root);
    addEventListener('resize', measure);
    return () => { watch.disconnect(); removeEventListener('resize', measure); };
  },
  source:[['Web Platform Status（@property）', 'https://webstatus.dev/features/registered-custom-properties']], checked:SEEN,
}),

] });
})();
