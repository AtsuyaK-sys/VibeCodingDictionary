/* Webデザイン・アニメーション辞典 — さらに足した項目：題字とスクロールの場面（WD は data/web-design-core.js） */
(function(){
const SEEN = '2026-12-29';   // 出典を確かめた日

/* ==================== テキストエフェクト ==================== */
WD.add('text', { title:'題字を、絵のように組む', note:'字の大きさ・重なり・すき間・向きだけで、最初の画面を1枚の絵にします。どれも画像ではなく文字のままなので、題を替えても、そのまま使えます。', items:[

/* ---------- 1. 物の後ろを通る題字 ---------- */
WD.item({
  cls:'fx-ridge', name:'物の後ろを通る題字（前後にはさむ）', en:'text behind foreground (layered hero title)', tags:['最初の画面','写真'], hint:'左右になでる',
  desc:'写真を「奥」と「手前」の2枚に分け、<b>あいだに題字をはさむ</b>。字のすそが山や人にかくれるので、平らな画面に奥行きが出る。山小屋、映画、旅の特集に。かくすのは字の下3割までにすると、読める。',
  prompt:'山小屋の最初の画面に、大きな題字「稜線」を、手前の尾根の後ろからのぞくように置いて。奥の景色の写真・題字・手前だけ切り抜いた透明な写真の順に、position: absolute で重ねる。開いた時は、題字が尾根の後ろから1.6秒かけて上がる。カーソルを左右に動かすと、手前の写真ほど大きくずれる。ボタンで、題字を手前に出した時と比べられるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@700&display=swap&text=%E7%A8%9C%E7%B7%9A">`,
  html:`
    <div class="scene">
      <canvas class="far" role="img" aria-label="夜明け前の空と、かさなる山なみ"></canvas>
      <h5>稜線</h5>
      <canvas class="near" aria-hidden="true"></canvas>
    </div>
    <p><span>標高2,410m</span><span>6月12日（土）小屋開き</span></p>
    <button type="button">字を手前に出す</button>`,
  css:`
    .fx-ridge{ --title:#f6e9d6; --rise:1.6s; background:#141d21; color:var(--title); }

    /* ここが主役：奥の写真・題字・手前の写真の順に重ねて、題字をはさむ */
    .fx-ridge .far{ z-index:0; }
    .fx-ridge h5{ z-index:1; }
    .fx-ridge .near{ z-index:2; }
    .fx-ridge.front h5{ z-index:3; }

    /* 題字は、尾根の後ろから上がってくる */
    .fx-ridge .scene{ position:absolute; inset:0; overflow:hidden; isolation:isolate; }
    .fx-ridge h5{ position:absolute; left:0; right:0; top:56px; margin:0; text-align:center; font:700 min(47cqi, 152px)/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; text-indent:-.04em; }
    .fx-ridge.on h5{ animation:fx-ridge-rise var(--rise) cubic-bezier(.2,.7,.1,1) backwards; }
    @keyframes fx-ridge-rise{ from{ transform:translateY(84%); } }

    /* 奥・題字・手前の順に、ずれを大きくする（--x は -0.5〜0.5） */
    .fx-ridge canvas{ position:absolute; top:0; left:calc(50% - 280px); width:560px; height:100%; transform:translateX(calc(var(--x, 0) * var(--far, -8px))); transition:transform .6s cubic-bezier(.2,.7,.1,1); }
    .fx-ridge h5{ translate:calc(var(--x, 0) * -18px); transition:translate .6s cubic-bezier(.2,.7,.1,1); }
    .fx-ridge .near{ --far:-34px; pointer-events:none; }

    .fx-ridge p{ position:absolute; inset:14px 18px auto; display:flex; justify-content:space-between; margin:0; font-size:12px; line-height:1.7; }
    .fx-ridge button{ position:absolute; right:8px; bottom:2px; min-height:44px; padding:0 10px; font-size:12px; border:0; background:none; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:5px; cursor:pointer; }
    .fx-ridge button:focus-visible{ outline:2px solid var(--title); outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fx-ridge.on h5{ animation:none; } .fx-ridge :is(h5, canvas){ transition:none; } }`,
  js:(root) => {
    const button = root.querySelector('button');
    button.addEventListener('click', () => { button.textContent = root.classList.toggle('front') ? '字を後ろへもどす' : '字を手前に出す'; });
    root.addEventListener('pointermove', (e) => {
      const box = root.getBoundingClientRect();
      root.style.setProperty('--x', ((e.clientX - box.left) / box.width - .5).toFixed(3));
    });
    root.addEventListener('pointerleave', () => root.style.setProperty('--x', 0));
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting){ root.classList.add('on'); watch.disconnect(); } });
    watch.observe(root);

    // 絵：自分のサイトでは、.far を風景の写真に、.near を手前だけ切り抜いた透明なPNGに替える
    const random = (n) => { const s = Math.sin(n * 127.1 + 3) * 43758.5453; return s - Math.floor(s); };
    const noise = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return random(i) * (1 - u) + random(i + 1) * u; };
    const peaks = (x) => { let sum = 0; for (let k = 0, size = .5; k < 7; k++, size *= .48, x = x * 2.1 + 9) sum += size * (1 - Math.abs(noise(x) * 2 - 1)); return sum; };
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const paint = (canvas, color) => {
      const d = Math.min(2, devicePixelRatio), w = canvas.width = 560 * d, h = canvas.height = 230 * d, g = canvas.getContext('2d'), image = g.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) image.data.set(color(i / d, j / d, i), (j * w + i) * 4);
      g.putImageData(image, 0, 0);
    };
    const grain = () => (Math.random() - .5) * 9;
    const layers = [[118, 74, 210], [142, 84, 150], [168, 96, 118]].map(([base, height, wide], k) => (x) => base - height * (peaks(x / wide + 20 + k * 31) - .42));
    paint(root.querySelector('.far'), (x, y) => {
      let c = y < 74 ? mix([27, 47, 62], [112, 122, 124], y / 74) : mix([112, 122, 124], [234, 176, 130], (y - 74) / 44);
      c = mix(c, [255, 214, 164], Math.exp(-(((x - 372) / 130) ** 2) - ((y - 112) / 34) ** 2) * .8);
      const row = Math.floor(y / 5), t = y / 5 - row, streak = (r) => noise(x / 64 + random(r) * 90), thin = streak(row) * (1 - t) + streak(row + 1) * t;
      c = mix(c, [246, 196, 156], Math.max(0, thin - .52) * 1.5 * Math.exp(-(((y - 82) / 26) ** 2)));   // 横にのびた雲
      layers.forEach((edge, k) => {
        const deep = y - edge(x), tone = mix(mix([146, 118, 108], [44, 58, 66], k / 2), [206, 158, 128], deep / (76 - k * 8) * (.8 - k * .2));
        c = mix(c, tone, deep + .5);
      });
      const n = grain();
      return [c[0] + n, c[1] + n, c[2] + n, 255];
    });
    // 手前の尾根：木の先を、1本ずつとがらせる
    const tree = (x) => { const w = 5.5, i = Math.floor(x / w), u = Math.abs(x / w - i - .5) * 2; return (5 + 13 * random(i + 60)) * (1 - u) * (.75 + .25 * noise(x * 2.4)); };
    const near = (x) => 189 - 84 * (peaks(x / 260 + 5.6) - .42) - Math.max(tree(x), tree(x + 2.6) * .8);
    paint(root.querySelector('.near'), (x, y) => {
      const deep = y - near(x), c = mix([17, 25, 29], [30, 43, 47], deep / 90), n = grain() * .5;
      return [c[0] + n, c[1] + n, c[2] + n, 255 * Math.max(0, Math.min(1, deep + .5))];
    });
    return () => watch.disconnect();
  },
}),

/* ---------- 2. 横に切れて、ずれる文字 ---------- */
WD.item({
  cls:'fx-cut', name:'横に切れて、ずれる文字（スライス）', en:'sliced text (clip-path)', tags:['見出し','切りかえ'], hint:'字を押して切る',
  desc:'同じ題字を何枚か重ね、<b>1枚ずつちがう高さだけを残して、横へずらす</b>。1本の刃で切ったように見える。刃物、音楽、スポーツ、映画の題に。ずらす幅は字の1割までにすると、切れたままでも読める。',
  prompt:'包丁の店の見出し「切れ味」を、横に切れてずれる文字にして。同じ字を clip-path: polygon で細長く分け、少しななめの切り口にする。題字を押すと、その高さを白い線が0.25秒で走り、続けて上下が左右へ0.6秒でずれる。切り口は4本まで。「合わせる」を押すと、全部が元の1枚にもどるように。',
  html:`
    <svg class="steel" aria-hidden="true"><filter id="fx-cut-steel" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0015 .75" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .14  0 0 0 0 .16  .9 0 0 0 -.3"/></filter><rect width="100%" height="100%" filter="url(#fx-cut-steel)"/></svg>
    <h5><span class="piece">切れ味</span></h5>
    <p>鋼の三徳包丁<br>刃わたり165mm</p>
    <button type="button" class="slash">切る</button><button type="button" class="join">合わせる</button>`,
  css:`
    .fx-cut{ --ink:#12191d; --steel:#c3cacd; --slide:.6s; background:linear-gradient(98deg, #aab3b7, #e4e8e9 34%, #c0c8cb 58%, #dfe4e5 78%, #a3adb1); color:var(--ink); }
    .fx-cut .steel{ position:absolute; inset:0; width:100%; height:100%; }

    /* ここが主役：字を細長く切り取った1枚（.piece）を、横へずらす。切り口は JavaScript が決める */
    .fx-cut .piece{ position:absolute; inset:0; transform:translateX(var(--shift, 0px)); transition:transform var(--slide) var(--wait, 0s) cubic-bezier(.2,.7,.1,1); }

    .fx-cut h5{ position:absolute; left:0; right:0; top:34px; height:1.12em; margin:0; font:900 min(30.4cqi, 138px)/1.12 "Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; letter-spacing:-.05em; white-space:nowrap; overflow:clip; cursor:crosshair; }
    .fx-cut .piece{ padding-left:15px; }

    /* 刃が通る線 */
    .fx-cut .edge{ position:absolute; left:-4%; width:108%; height:2px; background:linear-gradient(90deg, #fff0, #fff 30% 70%, #fff0); transform:rotate(-3deg); animation:fx-cut-edge .5s cubic-bezier(.65,0,.35,1) both; }
    @keyframes fx-cut-edge{ 0%{ clip-path:inset(0 100% 0 0); } 50%{ clip-path:inset(0); } 100%{ clip-path:inset(0 0 0 100%); } }

    .fx-cut p{ position:absolute; left:18px; bottom:15px; margin:0; font-size:12px; line-height:1.7; }
    .fx-cut button{ position:absolute; right:18px; bottom:14px; min-width:56px; height:44px; padding:0; border:1px solid var(--ink); background:var(--ink); color:#eef1f2; font-size:13px; font-weight:700; cursor:pointer; }
    .fx-cut .join{ right:73px; width:78px; background:none; color:var(--ink); }
    .fx-cut button:focus-visible{ outline:2px solid var(--ink); outline-offset:3px; z-index:1; }
    @media (prefers-reduced-motion:reduce){ .fx-cut .piece{ transition:none; } .fx-cut .edge{ display:none; } }`,
  js:(root) => {
    const title = root.querySelector('h5'), text = title.textContent;
    const shifts = [-12, 14, -6, 18, -10];   // 上から順に、ずらす幅（px）
    let cuts = [];                           // 切り口の高さ（%）。上から順
    const pieces = () => [...title.querySelectorAll('.piece')];
    const move = (to) => pieces().forEach((p, i) => p.style.setProperty('--shift', to(i) + 'px'));

    // 切り口の数より1枚多く、字を重ねる。切り口は、左が低く、右が高い
    const build = (from) => {
      const lines = [-20, ...cuts, 120], slope = 6, gap = .5;
      title.replaceChildren(...lines.slice(1).map((bottom, i) => {
        const top = lines[i] + gap, p = document.createElement('span');
        p.className = 'piece'; p.textContent = text;
        if (i) p.setAttribute('aria-hidden', 'true');   // 読み上げは1回だけ
        p.style.clipPath = `polygon(-20% ${top + slope}%, 120% ${top - slope}%, 120% ${bottom - gap - slope}%, -20% ${bottom - gap + slope}%)`;
        return p;
      }));
      move(from);
    };

    const free = (height) => cuts.every((c) => Math.abs(c - height) >= 11);   // 前の切り口から、はなれているか
    const cut = (height) => {
      if (cuts.length === 4) return join();
      if (!free(height)) height = [44, 68, 26, 56, 80].find(free);
      const now = pieces().map((p) => new DOMMatrix(getComputedStyle(p).transform).m41);   // いまのずれ
      cuts = [...cuts, height].sort((a, b) => a - b);
      const at = cuts.indexOf(height);
      build((i) => now.length === cuts.length ? now[i > at ? i - 1 : i] : 0);   // 切られた2枚は、同じ所から動きだす
      const edge = document.createElement('i');
      edge.className = 'edge'; edge.style.top = height + '%';
      edge.addEventListener('animationend', () => edge.remove());
      title.append(edge);
      title.getBoundingClientRect();
      root.style.setProperty('--wait', '.15s');
      move((i) => shifts[i]);
    };
    const join = () => {
      root.style.setProperty('--wait', '0s');
      move(() => 0);
      cuts = [];
      const going = title.getAnimations({ subtree:true }).map((a) => a.finished);
      Promise.all(going).then(() => { if (!cuts.length) build(() => 0); }).catch(() => {});   // とちゅうで切られたら、やめる
    };
    root.querySelector('.slash').addEventListener('click', () => cut(44));
    root.querySelector('.join').addEventListener('click', join);
    title.addEventListener('click', (e) => {
      const box = title.getBoundingClientRect();
      cut(Math.max(24, Math.min(80, (e.clientY - box.top) / box.height * 100)));
    });

    // 見えたら、2回切って見せる
    let timers = [];
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      watch.disconnect();
      timers = [44, 68].map((h, i) => setTimeout(() => cut(h), 500 + i * 500));
    }, { threshold:.6 });
    watch.observe(root);
    return () => { watch.disconnect(); timers.forEach(clearTimeout); };
  },
}),

/* ---------- 3. くり返す縁取りの文字 ---------- */
WD.item({
  cls:'fx-echo', name:'くり返す縁取りの文字（エコー）', en:'echo / repeated outline text', tags:['見出し','text-stroke'], hint:'ホールを選ぶ',
  desc:'題字の後ろに、<b>ふちだけの同じ字を、少しずつずらして何枚も重ねる</b>。声が返ってくるような余韻と、奥行きが出る。音楽ホール、映画祭、展覧会の題に。画数の少ない字ほど、線がこみ合わず、きれいに見える。',
  prompt:'音楽ホールの見出し「ひびき」の後ろに、ふちだけの同じ字を6pxずつ上へずらして重ねて。中は地の色で塗って後ろの線をかくし、奥の線ほど地の色に近づける。「小ホール・大ホール・石の聖堂」を選ぶと、残響の長さに合わせて4枚・7枚・12枚に変わり、1枚ずつ0.07秒おくれて広がるように。',
  html:`
    <div class="echo"><h5>ひびき</h5></div>
    <fieldset>
      <legend>残響の長さ</legend>
      <label><input type="radio" name="fx-echo" value="4"><span>小ホール<b>1.2秒</b></span></label>
      <label><input type="radio" name="fx-echo" value="7"><span>大ホール<b>2.1秒</b></span></label>
      <label><input type="radio" name="fx-echo" value="12" checked><span>石の聖堂<b>3.6秒</b></span></label>
    </fieldset>`,
  css:`
    .fx-echo{ --ground:#b5341c; --line:#fbe6d4; --step:6px; background:var(--ground); color:var(--line); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }

    /* ここが主役：ふちだけの同じ字を、少しずつ上へずらして、後ろに重ねる。中は地の色で塗り、後ろの線をかくす */
    .fx-echo .ring{ position:absolute; inset:0; color:var(--ground); -webkit-text-stroke:1px color-mix(in srgb, var(--ground) calc(var(--k) * 6%), var(--line)); transform:translateY(calc(var(--k) * var(--step) * -1)); }
    .fx-echo .echo{ position:absolute; left:0; right:0; bottom:56px; font-size:min(33cqi, 118px); font-weight:900; line-height:1; letter-spacing:-.06em; }
    .fx-echo :is(h5, .ring){ padding-left:16px; }
    .fx-echo h5{ position:relative; z-index:20; margin:0; font:inherit; letter-spacing:inherit; }
    .fx-echo .ring{ animation:fx-echo-out .9s cubic-bezier(.2,.7,.1,1) calc(var(--k) * .07s) both; }
    @keyframes fx-echo-out{ from{ transform:none; opacity:0; } }

    .fx-echo fieldset{ position:absolute; inset:auto 10px 0; display:flex; margin:0; padding:0; border:0; }
    .fx-echo legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fx-echo label{ position:relative; flex:1; cursor:pointer; }
    .fx-echo input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fx-echo label span{ display:block; height:48px; padding:6px 0 0 8px; border-top:1px solid rgb(251 230 212 / .45); font-size:12px; line-height:1.4; }
    .fx-echo b{ display:block; font-weight:500; font-variant-numeric:tabular-nums; }
    .fx-echo input:checked + span{ padding-top:4px; border-top:3px solid var(--line); font-weight:700; }
    .fx-echo input:focus-visible + span{ outline:2px solid var(--line); outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .fx-echo .ring{ animation:none; } }`,
  js:(root) => {
    const echo = root.querySelector('.echo'), text = root.querySelector('h5').textContent;
    // 後ろに重ねる枚数（count）だけ、同じ字を作る
    const draw = (count) => {
      echo.querySelectorAll('.ring').forEach((c) => c.remove());
      for (let k = 1; k <= count; k++){
        const c = document.createElement('span');
        c.className = 'ring'; c.textContent = text; c.setAttribute('aria-hidden', 'true');
        c.style.setProperty('--k', k); c.style.zIndex = 20 - k;
        echo.append(c);
      }
    };
    root.addEventListener('change', (e) => draw(+e.target.value));
    draw(12);
  },
}),

/* ---------- 4. 字間が縮みながら現れる ---------- */
WD.item({
  cls:'fx-calm', name:'字間が縮みながら現れる（トラッキング）', en:'tracking-in text (letter-spacing reveal)', tags:['最初の画面','ゆっくり'], hint:'朝と夕を選ぶ',
  desc:'広くあいた字が、<b>真ん中へ寄りながら、うすい霧から出てくる</b>。急がせない、静かな始まりになる。宿、香り、時計、映画の題に。6〜10字の短い言葉に使い、本文には使わない。',
  prompt:'岬の宿の最初の画面で、海の写真の上の題「海だけがある」を、字間が縮みながら現れるようにして。1字ずつ span に分け、真ん中から遠い字ほど遠くに置いて（1字につき1.5字ぶん）、1.8秒かけていっせいに寄せる。同時に、ぼかし5pxと透明から、はっきりへ。「朝・夕」を選ぶと、写真と字の色が1.2秒で替わり、題がもう一度寄るように。',
  html:`
    <div class="scene">
      <canvas class="view morning" role="img" aria-label="波のない海と、水平線"></canvas>
      <canvas class="view evening" aria-hidden="true"></canvas>
    </div>
    <p>岬の宿　全6室</p>
    <h5>海だけがある</h5>
    <fieldset>
      <legend>時刻</legend>
      <label><input type="radio" name="fx-calm" value="morning" checked><span>朝 5:12</span></label>
      <label><input type="radio" name="fx-calm" value="evening"><span>夕 18:47</span></label>
    </fieldset>`,
  css:`
    .fx-calm{ --ink:#1d3440; --time:1.8s; background:#c9d2d0; color:var(--ink); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; transition:color 1.2s; }
    .fx-calm.dusk{ --ink:#fdeedd; background:#273a4a; }

    /* ここが主役：1字ずつ、真ん中から遠い字ほど遠くに置いて、いっせいに寄せる（--i は真ん中から何番目か） */
    .fx-calm h5 span{ display:inline-block; animation:fx-calm-in var(--time) cubic-bezier(.16,.7,.1,1) both; }
    @keyframes fx-calm-in{
      from{ transform:translateX(calc(var(--i) * 1.5em)); opacity:0; filter:blur(5px); }
      60%{ filter:none; }
    }

    .fx-calm .scene{ position:absolute; inset:0; overflow:hidden; }
    .fx-calm p{ position:absolute; left:0; right:0; top:16px; margin:0; font-size:12px; line-height:1.6; letter-spacing:.14em; text-align:center; }
    .fx-calm h5{ position:absolute; left:0; right:0; top:50px; margin:0; font-size:min(11.6cqi, 50px); font-weight:400; line-height:1.3; letter-spacing:.1em; text-indent:.1em; text-align:center; white-space:nowrap; }
    .fx-calm .view{ position:absolute; top:0; left:calc(50% - 280px); width:560px; height:100%; }
    .fx-calm .evening{ opacity:0; transition:opacity 1.2s; }
    .fx-calm.dusk .evening{ opacity:1; }
    .fx-calm fieldset{ position:absolute; inset:auto 0 0; display:flex; justify-content:center; gap:16px; margin:0; padding:26px 0 6px; border:0; background:linear-gradient(rgb(16 36 46 / 0), rgb(16 36 46 / .78) 62%); color:#f6f1e6; }
    .fx-calm legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
    .fx-calm label{ position:relative; cursor:pointer; }
    .fx-calm input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fx-calm label span{ display:block; padding:0 6px; font-size:13px; line-height:44px; letter-spacing:.06em; text-underline-offset:7px; text-decoration-thickness:1px; }
    .fx-calm input:checked + span{ text-decoration-line:underline; }
    .fx-calm input:focus-visible + span{ outline:2px solid #f6f1e6; outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fx-calm, .fx-calm .evening{ transition:none; } .fx-calm h5 span{ animation:none; } }`,
  js:(root) => {
    const title = root.querySelector('h5'), text = title.textContent;
    const play = () => {
      title.setAttribute('aria-label', text);
      title.replaceChildren(...[...text].map((ch, i, all) => {
        const s = document.createElement('span');
        s.textContent = ch;
        s.setAttribute('aria-hidden', 'true');
        s.style.setProperty('--i', i - (all.length - 1) / 2);
        return s;
      }));
    };
    root.addEventListener('change', (e) => { root.classList.toggle('dusk', e.target.value === 'evening'); play(); });
    play();

    // 絵：自分のサイトでは、.view を海の写真に替える
    const random = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (random(i, j) * (1 - u) + random(i + 1, j) * u) * (1 - v) + (random(i, j + 1) * (1 - u) + random(i + 1, j + 1) * u) * v; };
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const sea = (canvas, c) => {
      const d = Math.min(2, devicePixelRatio), w = canvas.width = 560 * d, h = canvas.height = 230 * d, g = canvas.getContext('2d'), image = g.createImageData(w, h), line = 128;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){
        const x = i / d, y = j / d;
        let k;
        if (y < line){
          k = mix(c.top, c.low, (y / line) ** c.fall);
          k = mix(k, c.sun, Math.exp(-(((x - c.x) / 170) ** 2) - ((y - line) / c.high) ** 2) * c.glow);
        } else {
          const p = (y - line) / (230 - line), far = 1 / (p + .035) + .9;     // 手前ほど、波を大きく
          const wave = noise((x - 280) * far * .012 + 40, far * 5.2) * .5 + noise((x - 280) * far * .034, far * 14) * .32 + noise((x - 280) * far * .08, far * 37) * .18;
          k = mix(c.near, c.deep, p ** .8 + (wave - .5) * (.25 + p * .4));
          const path = Math.exp(-(((x - c.x) / (26 + p * 90)) ** 2));         // 日の光の道
          k = mix(k, c.sun, Math.max(0, wave - .54 + path * .1) * 6 * path * c.glow * (1 - p * .8));
        }
        const n = (Math.random() - .5) * 6;
        image.data.set([k[0] + n, k[1] + n, k[2] + n, 255], (j * w + i) * 4);
      }
      g.putImageData(image, 0, 0);
    };
    sea(root.querySelector('.morning'), { top:[176, 194, 198], low:[232, 228, 216], sun:[250, 243, 228], near:[176, 194, 196], deep:[74, 104, 114], x:250, glow:.8, fall:1.6, high:46 });
    sea(root.querySelector('.evening'), { top:[40, 58, 74], low:[214, 142, 98], sun:[255, 214, 150], near:[150, 112, 98], deep:[18, 30, 42], x:330, glow:1, fall:3.2, high:24 });
  },
}),

/* ---------- 5. 1字だけ書体を替えた見出し ---------- */
WD.item({
  cls:'fx-one', name:'1字だけ書体を替えた見出し', en:'mixed typeface headline', tags:['雑誌','化粧品'], hint:'字を押す',
  desc:'太いゴシックの見出しの中で、<b>伝えたい1字だけを、細い明朝に替えて大きくする</b>。色や下線を足すより静かで、目はまっすぐその字へ行く。化粧品、雑誌、展覧会に。替えるのは1字か1語まで。',
  prompt:'化粧品の見出し「きれいは、変わる。」を、太いゴシック（Zen Kaku Gothic New 900）の2行で大きく組み、「変」の1字だけを、飾りのある明朝（Kaisei Decol）の1.3倍、ざくろ色にして。同じ字を2つの書体で重ねておき、0.35秒で入れかえる。ほかの字を押すと、替わる字がそこへ移るように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaisei+Decol&display=swap&text=%E3%81%8D%E3%82%8C%E3%81%84%E3%81%AF%E5%A4%89%E3%82%8F%E3%82%8B">`,
  html:`
    <h5><span>きれいは、</span><span>変わる。</span></h5>
    <p>秋の新色「柘榴」<br>9月3日（金）発売</p>`,
  css:`
    .fx-one{ --skin:#e9cabd; --ink:#2b0d14; --red:#8f1530; background:var(--skin); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }

    /* ここが主役：同じ字を2つの書体で重ねておき、選んだ1字だけ、細い明朝（i）の方を見せる */
    .fx-one label :is(b, i){ transition:opacity .35s, transform .6s cubic-bezier(.2,.7,.1,1); }
    .fx-one label b{ display:inline-block; font-weight:inherit; }
    .fx-one label i{ position:absolute; left:47%; top:50%; color:var(--red); font:400 1.28em/1 "Kaisei Decol", "Shippori Mincho", "Yu Mincho", serif; letter-spacing:0; opacity:0; transform:translate(-50%, -30%); pointer-events:none; }
    .fx-one input:checked ~ b{ opacity:0; transform:translateY(-18%); }
    .fx-one input:checked ~ i{ opacity:1; transform:translate(-50%, -50%); }

    .fx-one h5{ position:absolute; left:16px; right:0; top:20px; margin:0; font-size:min(20.8cqi, 84px); font-weight:900; line-height:1.18; letter-spacing:-.03em; white-space:nowrap; }
    .fx-one h5 > span{ display:block; }
    .fx-one label{ position:relative; display:inline-block; cursor:pointer; }
    .fx-one input{ position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer; }
    .fx-one input:focus-visible{ opacity:1; appearance:none; outline:2px solid var(--red); outline-offset:-3px; }
    .fx-one p{ position:absolute; right:18px; bottom:14px; margin:0; font-size:12px; line-height:1.7; }
    @media (prefers-reduced-motion:reduce){ .fx-one label :is(b, i){ transition:none; } }`,
  js:(root) => {
    // 見出しを1字ずつに分け、どれか1つを選べる印（ラジオボタン）にする
    root.querySelectorAll('h5 span').forEach((line) => {
      line.innerHTML = [...line.textContent].map((ch) => /[、。]/.test(ch) ? ch
        : `<label><input type="radio" name="fx-one" aria-label="${ch}"><b>${ch}</b><i aria-hidden="true">${ch}</i></label>`).join('');
    });
    const letters = [...root.querySelectorAll('input')];
    // 見えたら少し待って、「変」（5つ目の字）を替える
    let timer = 0;
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      watch.disconnect();
      timer = setTimeout(() => { if (!letters.some((x) => x.checked)) letters[4].checked = true; }, 700);
    }, { threshold:.6 });
    watch.observe(root);
    return () => { watch.disconnect(); clearTimeout(timer); };
  },
}),

/* ---------- 6. 縦組みと横組みを混ぜた題 ---------- */
WD.item({
  cls:'fx-bend', name:'縦組みと横組みを混ぜた題', en:'mixed horizontal and vertical title', tags:['展覧会','縦書き'], hint:'題を押す',
  desc:'題を<b>横に組みはじめ、とちゅうの1字で折れて、そのまま下へ続ける</b>。長い題も大きいまま入り、折れた内側に写真が収まる。日本語だからできる組み方。写真展、寄席、本の表紙に。折る所は、横にも縦にもつながる言葉で。',
  prompt:'砂丘の写真展の題「風と砂の庭」を、「風と砂」までは横に、「砂」の所で折れて「の庭」を縦に組んで。1字を同じ大きさのますに置き、開いた時は横一列に並んだ字が、最後の字から順に0.09秒ずらして、0.8秒で曲がった形へ動く。折れた内側の左下に、写真を画面のはしまで敷く。題を押すと、横一列と曲がった形が入れかわるように。',
  html:`
    <canvas role="img" aria-label="夕方の光があたる砂丘。手前に影、奥に暗い空"></canvas>
    <h5><button type="button"><span>風</span><span>と</span><span>砂</span><span>の</span><span>庭</span></button></h5>
    <p>7月2日（金）から<br>8月29日（日）まで</p>`,
  css:`
    .fx-bend{ --s:min(24cqi, 72px); --ground:#1e1613; --sand:#f0d6b4; background:var(--ground); color:var(--sand); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }

    /* ここが主役：1字を1ますに置く。3字目の「砂」までは横へ、そこから下へ（--x と --y は、ますの番号） */
    .fx-bend span{ transform:translate(calc(var(--x) * var(--s)), calc(var(--y) * var(--s))) scale(var(--size, 1)); transition:transform .8s calc(var(--wait) * .09s) cubic-bezier(.65,0,.35,1); }
    .fx-bend.bent{
      span:nth-child(1){ --x:0; --y:0; } span:nth-child(2){ --x:1; --y:0; } span:nth-child(3){ --x:2; --y:0; }
      span:nth-child(4){ --x:2; --y:1; }
      span:nth-child(5){ --x:2; --y:2; }
    }
    /* 横一列：字を0.78倍にして、5字を並べる */
    .fx-bend:not(.bent){
      --size:.78;
      span:nth-child(1){ --x:-.87; --y:.12; } span:nth-child(2){ --x:-.12; --y:.12; } span:nth-child(3){ --x:.63; --y:.12; } span:nth-child(4){ --x:1.4; --y:.12; } span:nth-child(5){ --x:2.17; --y:.12; }
    }

    /* 折れる時は最後の字から、もどる時は最初の字から、順に動く */
    .fx-bend span:nth-child(1){ --n:0; } .fx-bend span:nth-child(2){ --n:1; } .fx-bend span:nth-child(3){ --n:2; } .fx-bend span:nth-child(4){ --n:3; } .fx-bend span:nth-child(5){ --n:4; }
    .fx-bend span{ --wait:var(--n); }
    .fx-bend.bent span{ --wait:calc(4 - var(--n)); }

    .fx-bend h5{ position:absolute; right:14px; top:7px; width:calc(var(--s) * 3); height:calc(var(--s) * 3); margin:0; font-size:calc(var(--s) * .98); font-weight:600; line-height:var(--s); }
    .fx-bend button{ position:absolute; inset:0; padding:0; border:0; background:none; font:inherit; color:inherit; cursor:pointer; }
    .fx-bend span{ position:absolute; left:0; top:0; width:var(--s); text-align:center; transform-origin:0 0; }

    /* 写真は、折れた内側だけを見せる。横一列の時は、右のはしまで */
    .fx-bend canvas{ position:absolute; left:0; bottom:0; width:100%; height:calc(100% - var(--s) - 14px); object-fit:cover; object-position:0 100%; clip-path:inset(0); transition:clip-path .9s cubic-bezier(.65,0,.35,1); }
    .fx-bend.bent canvas{ clip-path:inset(0 calc(var(--s) + 20px) 0 0); }
    .fx-bend p{ position:absolute; left:14px; bottom:12px; margin:0; font-size:12px; line-height:1.6; }
    /* キーボードの枠は、いまの字の並びに合わせる */
    .fx-bend button:focus-visible{ outline:none; }
    .fx-bend button:focus-visible::after{ content:""; position:absolute; inset:0 0 auto calc(var(--s) * -.9); height:var(--s); outline:2px solid var(--sand); }
    .fx-bend.bent button:focus-visible::after{ inset:0 -8px 0 calc(var(--s) * 2 - 4px); height:auto; }
    @media (prefers-reduced-motion:reduce){ .fx-bend :is(span, canvas){ transition:none; } }`,
  js:(root) => {
    const bend = (on) => root.classList.toggle('bent', on);
    root.querySelector('button').addEventListener('click', () => { clearTimeout(timer); bend(); });
    // 見えたら少し待って、題を折る（動きを減らす設定では、はじめから折れた形）
    let timer = 0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) bend(true);
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      watch.disconnect();
      timer = setTimeout(() => bend(true), 700);
    }, { threshold:.6 });
    watch.observe(root);

    // 絵：自分のサイトでは、canvas を写真（img）に替える
    const canvas = root.querySelector('canvas'), d = Math.min(2, devicePixelRatio), w = canvas.width = 540 * d, h = canvas.height = 160 * d, g = canvas.getContext('2d'), image = g.createImageData(w, h);
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const top = (x) => 42 - 17 * Math.sin(x / 92 - .5) - 6 * Math.sin(x / 41);          // 奥の砂丘の、上のふち
    const ridge = (y) => 196 - y * .62 + 30 * Math.sin(y / 30 + .3);                    // 光と影をわける線
    const front = (x) => 104 - 10 * Math.cos(x / 110) + 4 * Math.sin(x / 43);           // 手前の、影になった砂丘
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){
      const x = i / d, y = j / d, deep = y - top(x), side = x - ridge(y), lit = 1 / (1 + Math.exp(side / 1.4)), p = Math.max(0, deep) / 110;
      const wave = Math.sin((x * .16 + y * 1.5 + 11 * Math.sin(x / 40 + y / 70)) * (1.15 - p * .55)) * Math.min(1, p * 5);   // 風のあと
      const sun = mix([240, 176, 110], [190, 110, 66], Math.abs(side) / 230 + p * .3).map((v) => v + wave * (5 + p * 12));
      const shade = mix([98, 54, 41], [48, 30, 27], side / 120 + p * .3).map((v) => v + wave * 2);
      let c = mix([40, 53, 62], [206, 146, 108], (y / 52) ** 1.6);
      c = mix(c, mix(shade, sun, lit), deep + .5);
      c = mix(c, mix([52, 31, 27], [30, 21, 19], (y - front(x)) / 26), (y - front(x)) / 2 + .5);
      const n = (Math.random() - .5) * 10;
      image.data.set([c[0] + n, c[1] + n, c[2] + n, 255], (j * w + i) * 4);
    }
    g.putImageData(image, 0, 0);
    return () => { watch.disconnect(); clearTimeout(timer); };
  },
}),

] });
})();
