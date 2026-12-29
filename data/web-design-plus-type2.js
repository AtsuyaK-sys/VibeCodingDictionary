/* Webデザイン・アニメーション辞典 — さらに足した項目：題字とスクロールの場面（WD は data/web-design-core.js） */
(function(){
const SEEN = '2026年12月29日';   // 出典を確かめた日

// スクロールの見本を、見えた時に1回だけ、自動で送って見せる（このページだけの物。コピーされるコードには入らない）
// path＝[[行き先px, かかるミリ秒], …]。still＝動きを減らす設定で見せる位置。人が触ったら、すぐやめる
function shown(x, path, still){
  const it = WD.item(x), init = it.init;
  it.init = (el) => {
    const clean = init(el), view = el.querySelector('.view'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stop = false, id = 0;
    const quit = () => { stop = true; cancelAnimationFrame(id); };
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((t) => el.addEventListener(t, quit, { passive:true }));
    if (calm){ view.scrollTop = still; return clean; }
    const run = (k) => {
      if (stop || k === path.length) return;
      const [to, ms] = path[k], from = view.scrollTop; let t0 = 0;
      const step = (now) => { t0 = t0 || now; const t = Math.min(1, (now - t0) / ms); if (stop) return; view.scrollTop = from + (to - from) * (t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2); id = requestAnimationFrame(t < 1 ? step : () => run(k + 1)); };
      id = requestAnimationFrame(step);
    };
    const watch = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; watch.disconnect(); Promise.resolve().then(() => run(0)); }, { threshold:.7 });   // Promise：再生の道具（速さ）に数えさせない
    watch.observe(el);
    return () => { quit(); watch.disconnect(); if (clean) clean(); };
  };
  return it;
}

/* ==================== テキストエフェクト ==================== */
WD.add('text', { title:'題字を、絵のように組む', note:'字の大きさ・重なり・すき間・向きだけで、最初の画面を1枚の絵にします。どれも画像ではなく文字のままなので、題を替えても、そのまま使えます。', items:[

/* ---------- 1. 物の後ろを通る題字 ---------- */
WD.item({
  cls:'fx-ridge', name:'物の後ろを通る題字（前後にはさむ）', en:'text behind foreground (layered hero title)', tags:['最初の画面','写真'], hint:'左右になでる',
  desc:'写真を「奥」と「手前」の2枚に分け、<b>あいだに題字をはさむ</b>。字のすそが山や人にかくれるので、平らな画面に奥行きが出る。山小屋、映画、旅の特集に。かくすのは字の下3割までにすると、読める。',
  prompt:'山小屋の最初の画面に、大きな題字「稜線」を、手前の尾根の後ろからのぞくように置いて。奥の写真・題字・手前だけ切り抜いた透明な写真の順に重ねる。開いた時は、題字が尾根の後ろから1.6秒かけて上がる。カーソルや指を左右に動かすと、手前の写真ほど大きくずれる。ボタンで、題字を手前に出せるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@700&display=swap&text=%E7%A8%9C%E7%B7%9A">`,
  html:`
    <div class="scene">
      <canvas class="far" role="img" aria-label="夜明け前の空と、かさなる山なみ"></canvas>
      <h5>稜線</h5>
      <canvas class="near" aria-hidden="true"></canvas>
      <span class="over" aria-hidden="true">稜線</span>
    </div>
    <p><span>標高2,410m</span><span>6月12日（土）小屋開き</span></p>
    <button type="button">字を手前に出す</button>`,
  css:`
    .fx-ridge{ --title:#f6e9d6; --rise:1.6s; background:#141d21; color:var(--title); touch-action:pan-y; }   /* pan-y：指の左右の動きは、こちらで使う */

    /* ここが主役：奥の写真・題字・手前の写真の順に重ねて、題字をはさむ */
    .fx-ridge .far{ z-index:0; }
    .fx-ridge h5{ z-index:1; }
    .fx-ridge .near{ z-index:2; }
    .fx-ridge .over{ z-index:3; opacity:0; }          /* 同じ題字をいちばん手前にも置き、比べる時だけ見せる */
    .fx-ridge.front .over{ opacity:1; }

    /* 題字は、尾根の後ろから上がってくる */
    .fx-ridge .scene{ position:absolute; inset:0; overflow:hidden; isolation:isolate; }
    .fx-ridge :is(h5, .over){ position:absolute; left:0; right:0; top:56px; margin:0; text-align:center; font:700 min(47cqi, 152px)/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; text-indent:-.04em; }
    .fx-ridge.on :is(h5, .over){ animation:fx-ridge-rise var(--rise) cubic-bezier(.2,.7,.1,1) backwards; }
    @keyframes fx-ridge-rise{ from{ transform:translateY(84%); } }

    /* 奥・題字・手前の順に、ずれを大きくする（--x は -0.5〜0.5） */
    .fx-ridge canvas{ position:absolute; top:0; left:calc(50% - 280px); width:560px; height:100%; transform:translateX(calc(var(--x, 0) * var(--far, -8px))); transition:transform .6s cubic-bezier(.2,.7,.1,1); }
    .fx-ridge :is(h5, .over){ translate:calc(var(--x, 0) * -18px); transition:translate .6s cubic-bezier(.2,.7,.1,1), opacity .4s; }
    .fx-ridge .near{ --far:-34px; pointer-events:none; }

    .fx-ridge p{ position:absolute; inset:14px 18px auto; display:flex; justify-content:space-between; margin:0; font-size:12px; line-height:1.7; }
    .fx-ridge button{ position:absolute; right:8px; bottom:2px; min-height:44px; padding:0 10px; font-size:12px; border:0; background:none; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:5px; cursor:pointer; }
    .fx-ridge button:focus-visible{ outline:2px solid var(--title); outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fx-ridge.on :is(h5, .over){ animation:none; } .fx-ridge :is(h5, .over, canvas){ transition:none; } }`,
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
    const hill = (x) => 189 - 84 * (peaks(x / 260 + 5.6) - .42), near = (x) => hill(x) - Math.max(tree(x), tree(x + 2.6) * .8);
    paint(root.querySelector('.near'), (x, y) => {
      const deep = y - near(x), c = mix([17, 25, 29], [27, 39, 43], (y - 170) / 90), n = grain() * .5;
      return [c[0] + n, c[1] + n, c[2] + n, 255 * Math.max(0, Math.min(1, deep + .5))];
    });
    return () => watch.disconnect();
  },
}),

/* ---------- 2. 横に切れて、ずれる文字 ---------- */
WD.item({
  cls:'fx-cut', name:'横に切れて、ずれる文字（スライス）', en:'sliced text (clip-path)', tags:['見出し','切りかえ'], hint:'字を押して切る',
  desc:'同じ題字を何枚か重ね、<b>1枚ずつちがう高さだけを残して、横へずらす</b>。1本の刃で切ったように見える。刃物、音楽、スポーツ、映画の題に。ずらす幅は字の1〜2割までにすると、切れたままでも読める。',
  prompt:'包丁の店の見出し「切れ味」を、横に切れてずれる文字にして。同じ字を clip-path: polygon で細長く分け、少しななめの切り口にする。題字を押すと、その高さを白い線が0.25秒で走り、続けて上下が左右へ0.6秒でずれる。切り口は4本までで、そうなったらボタンの字で知らせる。「合わせる」を押すと、元の1枚にもどるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@900&display=swap&text=%E3%82%8C%E5%88%87%E5%91%B3">`,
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

    .fx-cut h5{ position:absolute; left:0; right:0; top:34px; height:1.12em; margin:0; font:900 min(30.4cqi, 116px)/1.12 "Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; letter-spacing:-.05em; white-space:nowrap; overflow:clip; cursor:crosshair; }
    .fx-cut .piece{ padding-left:15px; }

    /* 刃が通る線 */
    .fx-cut .edge{ position:absolute; left:-4%; width:108%; height:2px; background:linear-gradient(90deg, #fff0, #fff 30% 70%, #fff0); transform:rotate(-3deg); animation:fx-cut-edge .5s cubic-bezier(.65,0,.35,1) both; }
    @keyframes fx-cut-edge{ 0%{ clip-path:inset(0 100% 0 0); } 50%{ clip-path:inset(0); } 100%{ clip-path:inset(0 0 0 100%); } }

    .fx-cut p{ position:absolute; left:18px; bottom:15px; margin:0; font-size:12px; line-height:1.7; }
    .fx-cut button{ position:absolute; right:18px; bottom:14px; width:64px; height:44px; padding:0; border:1px solid var(--ink); background:var(--ink); color:#eef1f2; font-size:13px; font-weight:700; cursor:pointer; }
    .fx-cut .join{ right:81px; width:78px; }
    .fx-cut:not(.full) .join, .fx-cut.full .slash{ background:none; color:var(--ink); }
    .fx-cut.full .slash{ cursor:default; }
    .fx-cut button:focus-visible{ outline:2px solid var(--ink); outline-offset:3px; z-index:1; }
    @media (prefers-reduced-motion:reduce){ .fx-cut .piece{ transition:none; } .fx-cut .edge{ display:none; } }`,
  js:(root) => {
    const title = root.querySelector('h5'), text = title.textContent;
    const shifts = [-.11, .16, -.06, .19, -.09];   // 上から順に、ずらす幅（字の大きさの何倍か）
    let cuts = [];                           // 切り口の高さ（%）。上から順
    const pieces = () => [...title.querySelectorAll('.piece')];
    const move = (to) => pieces().forEach((p, i) => p.style.setProperty('--shift', to(i)));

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
    const slash = root.querySelector('.slash');
    const cut = (height) => {
      if (cuts.length === 4) return;                  // もう切れない。ボタンの字で知らせてある
      if (!free(height)) height = [44, 68, 26, 56, 80].find(free);
      const now = pieces().map((p) => new DOMMatrix(getComputedStyle(p).transform).m41);   // いまのずれ
      cuts = [...cuts, height].sort((a, b) => a - b);
      const at = cuts.indexOf(height);
      build((i) => now.length === cuts.length ? now[i > at ? i - 1 : i] + 'px' : '0px');   // 切られた2枚は、同じ所から動きだす
      const edge = document.createElement('i');
      edge.className = 'edge'; edge.style.top = height + '%';
      edge.addEventListener('animationend', () => edge.remove());
      title.append(edge);
      title.getBoundingClientRect();
      root.style.setProperty('--wait', '.15s');
      move((i) => shifts[i] + 'em');
      count();
    };
    // 4本切ったら、ボタンを「4本まで」に替えて、「合わせる」へ目を向ける
    const count = () => {
      const full = cuts.length === 4;
      root.classList.toggle('full', full); slash.setAttribute('aria-disabled', full); slash.textContent = full ? '4本まで' : '切る';
    };
    const join = () => {
      root.style.setProperty('--wait', '0s');
      move(() => '0px');
      cuts = [];
      count();
      const going = title.getAnimations({ subtree:true }).map((a) => a.finished);
      Promise.all(going).then(() => { if (!cuts.length) build(() => '0px'); }).catch(() => {});   // とちゅうで切られたら、やめる
    };
    slash.addEventListener('click', () => cut(44));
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
  prompt:'音楽ホールの見出し「ひびき」の後ろに、ふちだけの同じ字を、字の大きさの5%ずつ上へずらして重ねて。中は地の色で塗って後ろの線をかくし、奥の線ほど地の色に近づける。「小ホール・大ホール・石の聖堂」を選ぶと、残響の長さに合わせて4枚・7枚・12枚に変わり、1枚ずつ0.07秒おくれて広がるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@900&display=swap&text=%E3%81%8D%E3%81%B2%E3%81%B3">`,
  html:`
    <div class="echo"><h5>ひびき</h5></div>
    <fieldset>
      <legend>残響の長さ</legend>
      <label><input type="radio" name="fx-echo" value="4"><span>小ホール<b>1.2秒</b></span></label>
      <label><input type="radio" name="fx-echo" value="7"><span>大ホール<b>2.1秒</b></span></label>
      <label><input type="radio" name="fx-echo" value="12" checked><span>石の聖堂<b>3.6秒</b></span></label>
    </fieldset>`,
  css:`
    .fx-echo{ --ground:#b5341c; --line:#fbe6d4; --step:.05em; background:var(--ground); color:var(--line); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }

    /* ここが主役：ふちだけの同じ字を、字の大きさの5%（--step）ずつ上へずらして、後ろに重ねる。中は地の色で塗り、後ろの線をかくす */
    .fx-echo .ring{ position:absolute; inset:0; color:var(--ground); -webkit-text-stroke:1px color-mix(in srgb, var(--ground) calc(var(--k) * 6%), var(--line)); transform:translateY(calc(var(--k) * var(--step) * -1)); }
    .fx-echo .echo{ position:absolute; left:0; right:0; bottom:56px; font-size:min(32cqi, 104px); font-weight:900; line-height:1; letter-spacing:-.06em; }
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
  prompt:'岬の宿の最初の画面で、海の写真の上の題「海だけがある」を、字間が縮みながら現れるようにして。1字ずつ span に分け、7割の大きさで、真ん中から遠い字ほど外へ置いて（1字につき0.4字ぶん）、2.4秒かけてゆっくり寄せる。同時に、ぼかしと透明から、はっきりへ。「朝・夕」を選ぶと、写真と字の色が替わり、題がもう一度寄るように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho&display=swap&text=0123456789%3A%E3%81%82%E3%81%8C%E3%81%91%E3%81%A0%E3%81%AE%E3%82%8B%E5%85%A8%E5%A4%95%E5%AE%A4%E5%AE%BF%E5%B2%AC%E6%9C%9D%E6%B5%B7">`,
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
    .fx-calm{ --ink:#1d3440; --time:2.4s; background:#c9d2d0; color:var(--ink); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; transition:color 1.2s; }
    .fx-calm.dusk{ --ink:#fdeedd; background:#273a4a; }

    /* ここが主役：1字ずつ、真ん中から遠い字ほど外へずらし、少し小さくしておいて、いっせいに寄せる（--i は真ん中から何番目か） */
    .fx-calm h5 span{ display:inline-block; animation:fx-calm-in var(--time) cubic-bezier(.4,.1,.3,1) both; }
    @keyframes fx-calm-in{
      from{ transform:translateX(calc(var(--i) * .4em)) scale(.7); opacity:0; filter:blur(4px); }
      55%{ opacity:1; filter:none; }
    }

    .fx-calm .scene{ position:absolute; inset:0; overflow:hidden; }
    .fx-calm p{ position:absolute; left:0; right:0; top:16px; margin:0; font-size:12px; line-height:1.6; letter-spacing:.14em; text-align:center; }
    .fx-calm h5{ position:absolute; left:0; right:0; top:50px; margin:0; font-size:min(10.2cqi, 50px); font-weight:400; line-height:1.3; letter-spacing:.1em; text-indent:.1em; text-align:center; white-space:nowrap; }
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
  desc:'太いゴシックの見出しの中で、<b>伝えたい1字だけを、細い明朝に替えて大きくする</b>。下線や印を足すより静かで、目はまっすぐその字へ行く。化粧品、雑誌、展覧会に。替えるのは1字か1語まで。',
  prompt:'化粧品の見出し「きれいは、変わる。」を、絹に口紅を置いた写真の上に、太いゴシックの2行で大きく組んで。「変」の1字だけを、飾りのある明朝（Kaisei Decol）の1.3倍、口紅と同じざくろ色に。同じ字を2つの書体で重ねておき、0.35秒で入れかえ、両どなりの字は少しよける。ほかの字を押すと、替わる字がそこへ移るように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaisei+Decol&family=Zen+Kaku+Gothic+New:wght@900&display=swap&text=%E3%80%81%E3%80%82%E3%81%84%E3%81%8D%E3%81%AF%E3%82%8B%E3%82%8C%E3%82%8F%E5%A4%89">`,
  html:`
    <div class="scene">
      <canvas class="silk" role="img" aria-label="うすい桃色の絹の上に置いた、ざくろ色の口紅"></canvas>
      <canvas class="stick" aria-hidden="true"></canvas>
    </div>
    <h5><span>きれいは、</span><span>変わる。</span></h5>
    <p><span>秋の新色「柘榴」</span><span>9月3日（金）発売</span></p>`,
  css:`
    .fx-one{ --skin:#e6c6ba; --ink:#2b0d14; --red:#8f1530; background:var(--skin); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }

    /* ここが主役：同じ字を2つの書体で重ねておき、選んだ1字だけ、細い明朝（i）の方を見せる */
    .fx-one label :is(b, i){ transition:opacity .35s, transform .6s cubic-bezier(.2,.7,.1,1); }
    .fx-one label b{ display:inline-block; font-weight:inherit; }
    .fx-one label i{ position:absolute; left:50%; top:50%; color:var(--red); font:400 1.28em/1 "Kaisei Decol", "Shippori Mincho", "Yu Mincho", serif; letter-spacing:0; opacity:0; transform:translate(-50%, -30%); pointer-events:none; }
    .fx-one input:checked ~ b{ opacity:0; transform:translateY(-18%); }
    .fx-one input:checked ~ i{ opacity:1; transform:translate(-50%, -50%); }
    /* 大きくなった分だけ、両どなりの字がよける */
    .fx-one label{ position:relative; display:inline-block; cursor:pointer; transition:margin .6s cubic-bezier(.2,.7,.1,1); }
    .fx-one label:has(:checked){ margin:0 .17em 0 .2em; }

    .fx-one h5{ position:absolute; left:16px; right:0; top:14px; margin:0; font-size:min(19.4cqi, 54px); font-weight:900; line-height:1.2; letter-spacing:-.03em; white-space:nowrap; }
    .fx-one h5 > span{ display:block; }
    .fx-one input{ position:absolute; inset:0; width:100%; height:100%; margin:0; font-size:inherit; opacity:0; cursor:pointer; }
    .fx-one input:focus-visible{ top:.1em; height:calc(100% - .1em); opacity:1; appearance:none; outline:2px solid var(--red); outline-offset:.1em; }   /* 大きくした字にかからない枠 */
    .fx-one p{ position:absolute; left:18px; bottom:13px; display:flex; flex-direction:column; margin:0; font-size:12px; font-weight:500; line-height:1.7; }

    .fx-one .scene{ position:absolute; inset:0; overflow:hidden; }
    .fx-one .silk{ position:absolute; top:0; left:calc(50% - 520px); width:1040px; height:100%; }
    .fx-one .stick{ position:absolute; right:0; bottom:0; width:min(60cqi, 158px); aspect-ratio:270 / 170; filter:drop-shadow(-8px 12px 9px rgb(96 34 30 / .42)); }
    /* 広い画面：題を大きく、口紅は題の右へ */
    @container (min-width:380px){ .fx-one h5{ font-size:62px; } .fx-one .stick{ width:min(120cqi - 311px, 310px); } }
    @container (min-width:480px){ .fx-one h5{ top:10px; font-size:74px; } .fx-one p{ flex-direction:row; gap:1.5em; } .fx-one .stick{ width:max(min(120cqi - 364px, 240px), min(120cqi - 412px, 310px)); } }
    @media (prefers-reduced-motion:reduce){ .fx-one label, .fx-one label :is(b, i){ transition:none; } }`,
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
      timer = setTimeout(() => { if (!letters.some((x) => x.checked)) letters[4].checked = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700);
    }, { threshold:.6 });
    watch.observe(root);

    // 絵：自分のサイトでは、.silk を布の写真に、.stick を切り抜いた商品の写真に替える
    const random = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (random(i, j) * (1 - u) + random(i + 1, j) * u) * (1 - v) + (random(i, j + 1) * (1 - u) + random(i + 1, j + 1) * u) * v; };
    const paint = (canvas, wide, high, d, color) => {
      const w = canvas.width = wide * d, h = canvas.height = high * d, g = canvas.getContext('2d'), image = g.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){ const c = color(i / d, j / d), n = (Math.random() - .5) * 5; image.data.set([c[0] + n, c[1] + n, c[2] + n, (c[3] ?? 1) * 255], (j * w + i) * 4); }
      g.putImageData(image, 0, 0);
    };
    // 絹：ひだの高さを決めて、かたむきから明るさを出す
    const fold = (x, y) => { const u = x * .0052 + y * .0105 + noise(x / 170, y / 120) * 1.5, v = x * .0022 - y * .003 + noise(x / 90 + 9, y / 70) * .5; return Math.sin(u * 3.1) * .62 + Math.sin(u * 7.3 + v * 5) * .2 + Math.sin(u * 15 + v * 9) * .045; };
    paint(root.querySelector('.silk'), 1040, 230, 1, (x, y) => {
      const h = fold(x, y), slope = ((fold(x + 1.5, y) - h) * .7 + (fold(x, y + 1.5) - h) * .75) * 14.7, light = .52 - slope / (1 + Math.abs(slope) * .9);
      return mix(mix([202, 150, 136], [238, 209, 197], light * 1.3), [255, 243, 235], Math.exp(-(((light - .84) / .14) ** 2)) * .5 + (light - .8) * .4);
    });
    // 口紅：円柱を組んだ立体に、1点ずつ光を当てる（shape は、面までの距離と、部品の番号）
    const tube = (r, z, wide, from, to, round) => { const a = r - wide + round, b = Math.abs(z - (from + to) / 2) - (to - from) / 2 + round; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - round; };
    const shape = (x, y, z) => {
      const u = x * Math.cos(.5) + y * Math.sin(.5), v = y * Math.cos(.5) - x * Math.sin(.5), a = u * Math.cos(.42) + z * Math.sin(.42), b = z * Math.cos(.42) - u * Math.sin(.42), r = Math.hypot(v, b);
      const side = tube(r, a, 19, -84, 30, 6), face = -a * .6 - b * .8 - 40, soft = Math.max(4 - Math.abs(side - face), 0) / 4;   // face：先のななめの切り口
      const wax = Math.max(side, face) + soft * soft, gold = Math.min(tube(r, a, 21.6, -22, 26, 1), tube(r, a, 26.5, 6, 28, 1.2)), black = tube(r, a, 28, 28.6, 260, 1.6), near = Math.min(wax, gold, black);
      return [near, near === wax ? 0 : near === gold ? 1 : 2];
    };
    const room = (x, y, z) => { const lamp = (a, at, size) => Math.exp(-(((a - at) / size) ** 2)); return .16 + .95 * lamp(x, -.55, .16) * (z < .2 ? 1 : .4) + .55 * lamp(x, .5, .1) + .35 * Math.max(0, -y) + .2 * lamp(y, .4, .2); };   // まわりの照明
    paint(root.querySelector('.stick'), 270, 170, 2, (X, Y) => {
      const x = X - 122, y = Y - 74; let z = -90, best = 9, at = z, part = 0;
      for (let k = 0; k < 60 && z < 120 && best > .05; k++){ const [far, kind] = shape(x, y, z); if (far < best){ best = far; at = z; part = kind; } z += far * .9; }
      if (best > .5) return [120, 60, 50, 0];
      const far = (a, b, c) => shape(x + a, y + b, at + c)[0], n = [far(.3, 0, 0) - far(-.3, 0, 0), far(0, .3, 0) - far(0, -.3, 0), far(0, 0, .3) - far(0, 0, -.3)], size = Math.hypot(...n), [a, b, c] = n.map((v) => v / size);
      const back = [-2 * c * a, -2 * c * b, 1 - 2 * c * c], shine = Math.max(0, back[0] * .35 - back[1] * .62 - back[2] * .7), lit = room(...back);
      const color = part === 0 ? mix(mix([52, 4, 16], [158, 24, 50], Math.max(0, a * .35 - b * .62 - c * .7) * 1.15 + .05), [246, 176, 178], shine ** 22 * .55 + Math.max(0, 1 + c) ** 4 * .25)
        : part === 1 ? mix(mix([82, 48, 22], [226, 178, 108], lit * 1.25), [255, 246, 220], lit - .75) : mix([22, 10, 14], [214, 190, 186], (lit - .2) * .5);
      return [...color, best < .05 ? 1 : 1 - best * 2];
    });
    return () => { watch.disconnect(); clearTimeout(timer); };
  },
}),

/* ---------- 6. 縦組みと横組みを混ぜた題 ---------- */
WD.item({
  cls:'fx-bend', name:'縦組みと横組みを混ぜた題', en:'mixed horizontal and vertical title', tags:['展覧会','縦書き'], hint:'題を押す',
  desc:'題を<b>横に組みはじめ、とちゅうの1字で折れて、そのまま下へ続ける</b>。長い題も大きいまま入り、折れた内側に写真が収まる。日本語だからできる組み方。写真展、寄席、本の表紙に。折る所は、横にも縦にもつながる言葉で。',
  prompt:'砂丘の写真展の題「風と砂の庭」を、「風と砂」までは横に、「砂」の所で折れて「の庭」を縦に組んで。1字を同じ大きさのますに置き、開いた時は横一列に並んだ字が、最後の字から順に0.09秒ずらして、0.8秒で曲がった形へ動く。折れた内側の左下に、写真を画面のはしまで敷く。題を押すと、横一列と曲がった形が入れかわるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@600&display=swap&text=%E3%81%A8%E3%81%AE%E5%BA%AD%E7%A0%82%E9%A2%A8">`,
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
    .fx-bend.bent button:focus-visible::after{ inset:-2px -9px max(-9px, calc(var(--s) * 3 - 219px)) calc(var(--s) * 2 - 6px); height:auto; }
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

/* ==================== スクロール演出 ==================== */
WD.add('scroll', { title:'送るほど、場面が進む', note:'スクロールを「時間の針」として使い、送った分だけ写真や字が変わる見せ方です。見本はどれも枠の中で動きます。上へもどせば、場面も巻きもどります。', items:[

/* ---------- 1. 送るとコマが進む商品 ---------- */
shown({
  cls:'fx-frames', h:250, name:'送るとコマが進む商品（連番の写真）', en:'scroll-scrubbed image sequence', tags:['商品ページ','Canvas'], hint:'中をスクロール',
  desc:'少しずつ変わる写真を何十枚も用意し、<b>送った割合に合わせて1枚ずつ差しかえる</b>。動画とちがい、自分の指で進めたり、もどしたりできる。時計、靴、家具など、形や動きを見せたい商品に。写真は先に全部読みこんでおく。',
  prompt:'砂時計の商品ページで、送ると砂が落ちていく見せ方を作って。場面を position: sticky で止め、900px 送る間に60枚の連番の写真を進める。写真は先に全部読みこみ、送った割合をコマの番号に直して、canvas に1枚描く。左に題「三分」を縦書きで大きく。下の説明は、前の字を消してから次を出す。もどすと、砂も上がるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shippori+Mincho&display=swap&text=%E4%B8%89%E5%88%86%E6%89%8B%E3%81%A7%E5%90%B9%E3%81%84%E3%81%9F%E3%80%81%E3%81%86%E3%81%99%E3%82%AC%E3%83%A9%E3%82%B9%E7%A0%82%E3%81%AF%E3%81%8F%E3%81%A0%E8%B2%9D%E3%81%8C%E3%82%89%E8%90%BD%E3%81%A1%E3%81%8D%E3%82%8B%E3%81%A8%E9%9F%B3%E3%82%84%E3%82%80">`,
  html:`
    <div class="view" tabindex="0" role="region" aria-label="砂時計の紹介。送ると砂が落ちる">
      <div class="scene">
        <canvas role="img" aria-label="深い緑の壁の前に置いた、木の台の砂時計"></canvas>
        <h5>三分</h5>
        <p class="on">手で吹いた、<br>うすいガラス</p>
        <p>砂は、<br>くだいた貝がら</p>
        <p>落ちきると、<br>音がやむ</p>
      </div>
    </div>`,
  css:`
    .fx-frames{ --wall:#16342f; --light:#efe6d2; background:var(--wall); color:var(--light); font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }

    /* 送る長さ（--length）の間、場面（.scene）は枠にはり付いたまま */
    .fx-frames .view{ --length:900px; height:100%; overflow-y:auto; }
    .fx-frames .view::after{ content:""; display:block; height:var(--length); }
    .fx-frames .scene{ position:sticky; top:0; height:100%; overflow:hidden; }
    .fx-frames canvas{ position:absolute; top:0; left:calc(50% - 280px); width:560px; height:100%; }

    .fx-frames h5{ position:absolute; left:18px; top:14px; margin:0; font-size:60px; font-weight:400; line-height:1.05; writing-mode:vertical-rl; }
    .fx-frames p{ position:absolute; left:20px; bottom:14px; margin:0; font-size:13px; line-height:1.7; opacity:0; transition:opacity .15s; }
    .fx-frames p.on{ opacity:1; transition:opacity .3s .16s; }   /* 前の字が消えてから、次を出す */
    .fx-frames .view:focus-visible{ outline:2px solid var(--light); outline-offset:-6px; }   /* 写真の下にかくれるので、同じ枠を上にも描く */
    .fx-frames:has(.view:focus-visible)::after{ content:""; position:absolute; inset:4px; z-index:3; border:2px solid var(--light); pointer-events:none; }`,
  js:(root) => {
    const view = root.querySelector('.view'), canvas = root.querySelector('canvas'), notes = [...root.querySelectorAll('p')], count = 60;
    const g = canvas.getContext('2d'), d = Math.min(2, devicePixelRatio), W = 560, H = 250;
    canvas.width = W * d; canvas.height = H * d;

    // ここが主役：送った割合（0〜1）を、コマの番号に直して、その1枚を描く
    let shown = -1;
    const update = () => {
      const t = Math.max(0, Math.min(1, view.scrollTop / (view.scrollHeight - view.clientHeight)));
      const n = Math.round(t * (count - 1));
      if (n === shown) return;
      shown = n;
      drawFrame(n);   // 写真を使う時は g.drawImage(images[n], 0, 0, canvas.width, canvas.height)
      notes.forEach((p, i) => p.classList.toggle('on', i === (t < .15 ? 0 : t < .9 ? 1 : 2)));
    };

    // 絵：自分のサイトでは、ここから下を、60枚の連番の写真に替える
    const cx = 330, mid = 122, half = 88, random = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const glass = (y) => { const v = Math.abs(y - mid) / half; return v > 1 ? 0 : 3.4 + 40 * Math.sin(Math.min(1, v ** 1.12 * 1.22) * Math.PI / 2) ** 1.25 * (1 - .1 * Math.max(0, (v - .82) / .18) ** 2); };
    const inside = (x, y) => { const r = glass(y); return r ? (r - Math.abs(x - cx)) / Math.hypot(1, (glass(y + .4) || r) - (glass(y - .4) || r)) : -9; };   // ふちまでの距離（ガラスの中なら正の数）
    const paint = (color) => {
      const c = document.createElement('canvas'), w = c.width = W * d, h = c.height = H * d, image = new ImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) image.data.set(color(i / d, j / d), (j * w + i) * 4);
      c.getContext('2d').putImageData(image, 0, 0); return c;
    };
    const base = paint((x, y) => {   // 壁・床・影・木の台・ガラスのふち
      const spot = Math.exp(-(((x - 250) / 190) ** 2) - ((y - 90) / 130) ** 2), r = glass(y), e = Math.min(1, Math.abs(x - cx) / (r || 1)), cap = Math.abs(y - mid) - half, n = (Math.random() - .5) * 6;
      let c = y < 214 ? mix([16, 38, 34], [62, 104, 92], spot) : mix([24, 50, 45], [52, 88, 78], spot + (y - 214) / 90);
      c = mix(c, [6, 16, 14], Math.exp(-(((x - cx - 58) / 74) ** 2) - ((y - 222) / 7) ** 2) * .75);
      if (r) c = mix(c, [10, 28, 25], (e ** 5 * .5 + .06) * Math.max(0, Math.min(1, inside(x, y) + .5)));
      if (cap > -2 && cap < 11 && Math.abs(x - cx) < 47) c = mix([112, 72, 42], [226, 178, 122], Math.exp(-((((x - cx) / 47 + .4) / .42) ** 2))).map((v) => (v + Math.sin(y * 3.1 + Math.sin(x / 9)) * 5) * (cap < 1 || cap > 9.6 ? .72 : 1));
      return [c[0] + n, c[1] + n, c[2] + n, 255];
    });
    const shine = paint((x, y) => {   // ガラスの照り返し
      const r = glass(y), e = r ? Math.min(1, Math.abs(x - cx) / r) * Math.sign(x - cx) : 0, v = Math.abs(y - mid) / half, edge = inside(x, y);
      const light = Math.exp(-(((e + .74) / .07) ** 2)) * .8 * Math.sin(Math.min(1, v) * Math.PI) + Math.exp(-(((e - .84) / .045) ** 2)) * .45 * Math.min(1, v * 4) + Math.exp(-(((edge - .7) / .8) ** 2)) * .42;
      return [255, 255, 246, 255 * Math.min(1, light) * Math.max(0, Math.min(1, edge + .5))];
    });
    const grains = document.createElement('canvas'), q = grains.getContext('2d'); grains.width = grains.height = 97;   // 砂のつぶ
    for (let k = 0; k < 9000; k++){ q.fillStyle = k % 2 ? 'rgb(80 58 30 / .3)' : 'rgb(255 252 240 / .42)'; q.fillRect(random(k) * 97, random(k + .5) * 97, .5, .5); }
    // 砂の量を、輪かくから計算する（上でへった分だけ、下にたまる）
    const inner = (y) => Math.max(1.2, glass(y) - 2.4), room = []; for (let k = 0; k <= half; k++) room.push((room[k - 1] || 0) + inner(mid - k) ** 2);
    const full = room[66], floor = mid + half - 1, up = (v) => mid - room.findIndex((s) => s >= v), down = (v) => { let s = 0, y = floor; while (s < v && y > mid) s += inner(y--) ** 2; return y; };
    const heap = (from, to, dip) => {
      const sand = g.createLinearGradient(cx - 44, 0, cx + 44, 0); [[0, '#9c8a72'], [.28, '#fff6e2'], [.62, '#d9c6a6'], [1, '#6f6250']].forEach((c) => sand.addColorStop(...c));
      g.beginPath(); for (let y = from; y <= to; y++) g.lineTo(cx - inner(y), y); for (let y = to; y >= from; y--) g.lineTo(cx + inner(y), y);
      g.quadraticCurveTo(cx, from + dip, cx - inner(from), from); g.fillStyle = sand; g.fill(); g.fillStyle = g.createPattern(grains, 'repeat'); g.fill();
    };
    const drawFrame = (n) => {
      const left = 1 - n / (count - 1), top = up(full * left), pile = down(full * (1 - left));
      g.setTransform(d, 0, 0, d, 0, 0); g.drawImage(base, 0, 0, W, H);
      if (left > 0) heap(top, mid + 2, Math.min(12, (mid - top) * .5));
      if (left < 1) heap(pile, floor, -Math.min(22, (floor - pile) * .8 + 4));
      if (left > 0 && left < 1){ g.fillStyle = '#f5ead3'; g.fillRect(cx - .8, mid, 1.6, pile - mid - 4); }
      g.drawImage(shine, 0, 0, W, H);
    };

    view.addEventListener('scroll', update, { passive:true });
    update();
  },
  source:[['MDN drawImage()', 'https://developer.mozilla.org/ja/docs/Web/API/CanvasRenderingContext2D/drawImage']], checked:SEEN,
}, [[720, 2400], [380, 1200]], 380),

/* ---------- 2. 窓の中の写真だけ、遅れて動く ---------- */
shown({
  cls:'fx-window', h:250, name:'窓の中の写真だけ、遅れて動く', en:'parallax inside image mask', tags:['写真','CSSだけ'], hint:'中をスクロール',
  desc:'写真を、窓（枠）より縦に長くしておき、<b>窓が画面を通りすぎる間に、中の写真だけを逆向きへゆっくり動かす</b>。壁の向こうに、本当に景色があるように見える。建築、宿、旅の写真に。字の入った写真には使わない。',
  prompt:'宿「雲を見る家」の紹介で、白い壁に大きさのちがう窓を3つ、右・左・右とずらして置いて。窓は overflow: hidden、桟は動かさず、写真だけを窓の2.5倍の高さに。CSSの view-timeline で、窓が下から入って上へ出るまでに、写真を translateY(-60%) から 0 へ。チェックを外すと、遅れないように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=M+PLUS+1:wght@200&display=swap&text=%E9%9B%B2%E3%82%92%E8%A6%8B%E3%82%8B%E5%AE%B6">`,
  html:`
    <div class="view" tabindex="0" role="region" aria-label="雲を見る家の紹介">
      <h5>雲を<br>見る家</h5>
      <figure class="east"><div class="win"><canvas data-sky="morning" role="img" aria-label="朝の空と、うすい雲"></canvas></div><figcaption>二階、東の窓<br>6:10</figcaption></figure>
      <figure class="south"><div class="win"><canvas data-sky="noon" role="img" aria-label="昼の青空に、立ち上がる白い雲"></canvas></div><figcaption>食堂、南の窓　12:40</figcaption></figure>
      <figure class="west"><div class="win"><canvas data-sky="evening" role="img" aria-label="夕焼けに染まった雲"></canvas></div><figcaption>階段、西の窓<br>18:25</figcaption></figure>
    </div>
    <label><input type="checkbox" checked>写真を遅らせる</label>`,
  css:`
    .fx-window{ --wall:#e3e5e1; --ink:#26302e; background:var(--wall); color:var(--ink); }
    .fx-window .view{ position:relative; height:calc(100% - 44px); padding:14px 18px 22px; overflow-y:auto; }
    .fx-window h5{ position:absolute; left:18px; top:14px; z-index:2; margin:0; font:200 min(17cqi, 62px)/1.08 "M PLUS 1", "Hiragino Sans", "Noto Sans JP", sans-serif; letter-spacing:-.04em; }

    /* 窓：はみ出した写真をかくす */
    .fx-window .win{ position:relative; overflow:hidden; view-timeline:--fx-window-w block; }
    .fx-window .win::before{ content:""; position:absolute; z-index:1; inset:0; background:linear-gradient(#f4f5f2 0 0) 50% 0 / 3px 100% no-repeat, linear-gradient(#f4f5f2 0 0) 0 68% / 100% 3px no-repeat; filter:drop-shadow(2px 3px 2px rgb(16 26 28 / .4)); }   /* 窓の桟 */
    .fx-window .win::after{ content:""; position:absolute; z-index:1; inset:0; box-shadow:inset 7px 9px 14px -4px rgb(16 26 28 / .55), inset 0 -3px 0 #f4f5f2; }
    .fx-window canvas{ display:block; width:100%; height:250%; transform:translateY(-30%); }

    /* ここが主役：窓の2.5倍の高さの写真を、窓が枠を通りすぎる間、逆向き（下）へゆっくり動かす */
    @supports (animation-timeline:view()){
      .fx-window:has(:checked) canvas{ animation:fx-window-late linear both; animation-timeline:--fx-window-w; }
    }
    @keyframes fx-window-late{ from{ transform:translateY(-60%); } to{ transform:none; } }

    .fx-window figure{ display:grid; margin:0; }
    .fx-window figcaption{ font-size:12px; line-height:1.6; }
    .fx-window .east{ grid-template-columns:1fr 56%; align-items:end; gap:12px; } .fx-window .east .win{ height:180px; grid-column:2; grid-row:1; }
    .fx-window .south{ margin:44px 0 0 -18px; width:86%; gap:8px; } .fx-window .south .win{ height:128px; } .fx-window .south figcaption{ padding-left:18px; }
    .fx-window .west{ margin-top:44px; grid-template-columns:1fr 42%; align-items:end; gap:12px; direction:rtl; } .fx-window .west .win{ height:178px; } .fx-window .west figcaption{ direction:ltr; }
    .fx-window label{ display:flex; align-items:center; gap:7px; height:44px; margin:0 18px; border-top:1px solid rgb(38 48 46 / .35); font-size:12px; cursor:pointer; }
    .fx-window input{ width:15px; height:15px; margin:0; accent-color:var(--ink); }
    .fx-window .view:focus-visible{ outline:2px solid var(--ink); outline-offset:-6px; }   /* 写真の下にかくれるので、同じ枠を上にも描く */
    .fx-window:has(.view:focus-visible)::after{ content:""; position:absolute; inset:4px 4px 48px; z-index:3; border:2px solid var(--ink); outline:2px solid var(--wall); pointer-events:none; }
    .fx-window input:focus-visible{ outline:2px solid var(--ink); outline-offset:3px; }
    @media (prefers-reduced-motion:reduce){ .fx-window:has(:checked) canvas{ animation:none; } }`,
  js:(root) => {
    // 絵：自分のサイトでは、canvas を写真（img）に替える
    const random = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (random(i, j) * (1 - u) + random(i + 1, j) * u) * (1 - v) + (random(i, j + 1) * (1 - u) + random(i + 1, j + 1) * u) * v; };
    const cloud = (x, y, n = 5) => { let s = 0; for (let k = 0, a = .5; k < n; k++, a *= .52, x = x * 2.03 + 11, y = y * 2.03 + 5) s += a * noise(x, y); return s; };
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const heap = (x, y) => { const b = cloud(x * 1.3 + 4, y * 1.3, 3) * .7; return cloud(x + b, y + b * .6, 7); };   // もくもくした昼の雲
    const skies = {
      morning:{ top:[142, 172, 190], low:[240, 214, 188], lit:[255, 240, 222], dark:[176, 168, 172], wide:110, tall:34, from:.5, soft:.3, seed:3 },
      noon:{ top:[28, 84, 136], low:[138, 184, 206], lit:[255, 254, 250], dark:[120, 142, 166], wide:118, tall:104, from:.45, soft:.07, seed:20.6 },
      evening:{ top:[62, 92, 116], low:[246, 164, 108], lit:[255, 206, 150], dark:[116, 84, 92], wide:120, tall:44, from:.44, soft:.22, seed:40 },
    };
    root.querySelectorAll('canvas').forEach((canvas) => {
      const c = skies[canvas.dataset.sky], w = canvas.width = Math.round(canvas.clientWidth * 1.5), h = canvas.height = Math.round(canvas.clientHeight * 1.5), g = canvas.getContext('2d'), image = g.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){
        const x = i / 1.5 / c.wide + c.seed, y = j / 1.5 / c.tall + c.seed, bend = noise(x * 1.7, y * 1.7) * .5;
        const noon = canvas.dataset.sky === 'noon', thick = noon ? heap(x, y) : cloud(x + bend, y);
        const light = noon ? .62 + (thick - heap(x - .05, y + .07)) * 7 + (1 - Math.abs(cloud(x * 3.2, y * 3.2, 4) * 2 - 1)) * .18 - (thick - .5) * 1.4 : (thick - cloud(x + bend + .12, y + .16)) * 4.5 + .55;
        const k = mix(mix(c.top, c.low, (j / h) ** .7), mix(c.dark, c.lit, light), (thick - c.from) / c.soft), n = (Math.random() - .5) * 5;
        image.data.set([k[0] + n, k[1] + n, k[2] + n, 255], (j * w + i) * 4);
      }
      g.putImageData(image, 0, 0);
    });
  },
  source:[['MDN view-timeline', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/view-timeline'], ['Web Platform Status（scroll-driven animations）', 'https://webstatus.dev/features/scroll-driven-animations']], checked:SEEN,
  meta:[['使えるブラウザ', '2026年10月に、主なブラウザの全部がそろった。古いブラウザでは、写真は窓といっしょに動く']],
}, [[430, 4200], [430, 500], [0, 2600]], 0),

/* ---------- 3. 大きな題が縮んで、左上に残る ---------- */
shown({
  cls:'fx-shrink', h:250, name:'大きな題が縮んで、左上に残る', en:'hero title shrinks into header on scroll', tags:['見出し','CSSだけ'], hint:'中をスクロール',
  desc:'最初の画面いっぱいの題が、<b>送った分だけ縮んで、左上の店名になる</b>。大きな題とヘッダーの店名を2つ置かずに、1つの字でつなげられる。工房、美術館、ブランドのトップに。文字の大きさでなく <code>scale</code> で縮めると、なめらか。',
  prompt:'織物工房「いとへん」のトップで、幅いっぱいの題を、送ると縮んで左上に残るようにして。題は position: sticky の細いヘッダーの中に置き、基準の点は左上。CSSの scroll-timeline で、はじめの130px の間に scale(1) から .25 へ。下に布の写真・名前・値段を並べ、もどすとまた大きくなるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;900&display=swap&text=%E3%81%84%E3%81%A8%E3%81%B8%E3%82%93%E5%86%AC%E3%81%AE%E5%B8%83%E3%80%80%E5%85%A812%E7%A8%AE%E6%9D%89%E7%B6%BE%E6%AF%9B0%EF%BC%85m%206%2C%E5%86%86%E6%96%9C%E3%82%81%E7%B6%BF%E3%83%BB439%E5%B9%B3%E7%B9%94%E3%82%8A%E9%BA%BB">`,
  html:`
    <div class="view" tabindex="0" role="region" aria-label="織物工房の布の一覧">
      <header><h5>いとへん</h5><p>冬の布　全12種</p></header>
      <ul>
        <li><canvas data-weave="herringbone"></canvas><b>杉綾</b><span>毛100％　1m 6,200円</span></li>
        <li><canvas data-weave="twill"></canvas><b>斜め綾</b><span>綿60％・毛40％　1m 3,900円</span></li>
        <li><canvas data-weave="plain"></canvas><b>平織り</b><span>麻100％　1m 4,400円</span></li>
      </ul>
    </div>`,
  css:`
    .fx-shrink{ --gold:#e9b72f; --ink:#1c2142; background:var(--gold); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }
    .fx-shrink .view{ height:100%; overflow-y:auto; scroll-timeline:--fx-shrink-t block; }
    .fx-shrink header{ position:sticky; top:0; z-index:1; height:44px; margin-bottom:128px; background:var(--gold); }
    .fx-shrink h5{ position:absolute; left:14px; top:50px; margin:0; font-size:min(23.4cqi, 112px); font-weight:900; line-height:1; letter-spacing:-.06em; white-space:nowrap; transform-origin:0 0; }

    /* ここが主役：はじめの130px を送る間に、題を左上へ動かしながら、4分の1まで縮める */
    @supports (animation-timeline:scroll()){
      .fx-shrink h5{ animation:fx-shrink-up linear both; animation-timeline:--fx-shrink-t; animation-range:0 130px; }
    }
    @keyframes fx-shrink-up{ to{ transform:translateY(-37px) scale(.25); } }
    /* 動きを減らす設定：送りはじめたら、縮んだ形に一度で替える */
    @media (prefers-reduced-motion:reduce){ .fx-shrink h5{ animation-timing-function:steps(1, jump-start); animation-range:4px 130px; } }

    .fx-shrink header p{ position:absolute; right:14px; top:14px; margin:0; font-size:12px; line-height:1.5; }
    .fx-shrink ul{ margin:0; padding:0 14px 20px; list-style:none; }
    .fx-shrink li{ display:flex; flex-wrap:wrap; justify-content:space-between; align-items:baseline; margin-bottom:22px; }
    .fx-shrink canvas{ width:100%; height:112px; margin-bottom:7px; }
    .fx-shrink b{ font-size:17px; font-weight:900; }
    .fx-shrink span{ font-size:12px; }
    .fx-shrink .view:focus-visible{ outline:2px solid var(--ink); outline-offset:-6px; }   /* 写真の下にかくれるので、同じ枠を上にも描く */
    .fx-shrink:has(.view:focus-visible)::after{ content:""; position:absolute; inset:4px; z-index:3; border:2px solid var(--ink); pointer-events:none; }`,
  js:(root) => {
    // 絵：自分のサイトでは、canvas を布の写真（img）に替える。糸を1本ずつ、上と下に組んで描く
    const under = {
      herringbone:(i, j) => ((i % 24 < 12 ? i : 23 - i % 24) + j) % 4 < 2,
      twill:(i, j) => (i + j) % 4 < 2,
      plain:(i, j) => (i + j) % 2 < 1,
    };
    const colors = { herringbone:[[236, 232, 222], [38, 44, 84]], twill:[[30, 36, 74], [206, 120, 60]], plain:[[232, 224, 204], [206, 194, 168]] };
    const random = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
    root.querySelectorAll('canvas').forEach((canvas) => {
      const kind = canvas.dataset.weave, [warp, weft] = colors[kind], d = Math.min(2, devicePixelRatio), w = canvas.width = Math.round(canvas.clientWidth * d), h = canvas.height = 112 * d, g = canvas.getContext('2d'), image = g.createImageData(w, h), size = 3.6 * d;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){
        const i = Math.floor(x / size), j = Math.floor(y / size), u = x / size - i, v = y / size - j, side = under[kind](i, j);   // side：よこ糸が上に出ている所
        const across = side ? v : u, along = side ? u : v, c = side ? weft : warp;
        const next = (k) => under[kind](side ? i + k : i, side ? j : j + k) === side;                      // となりの目まで、同じ糸が続くか
        const dip = (next(-1) ? 0 : (1 - along) ** 3) + (next(1) ? 0 : along ** 3);                        // 糸がもぐる所を暗く
        const light = (1.08 - (across * 2 - 1) ** 2 * .55) * (1 - dip * .55) * (.86 + .24 * random(side ? j + 300 : i)) + Math.sin((along + across * .7) * 8) * .05 + (Math.random() - .5) * .12;
        image.data.set([c[0] * light, c[1] * light, c[2] * light, 255], (y * w + x) * 4);
      }
      g.putImageData(image, 0, 0);
    });
  },
  source:[['MDN scroll-timeline', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/scroll-timeline'], ['Web Platform Status（scroll-driven animations）', 'https://webstatus.dev/features/scroll-driven-animations']], checked:SEEN,
  meta:[['使えるブラウザ', '2026年10月に、主なブラウザの全部がそろった。古いブラウザでは、題は大きいまま、上へ流れて消える']],
}, [[150, 1700], [150, 500], [0, 1300]], 150),

/* ---------- 4. 止まったまま、場面がとけ替わる ---------- */
shown({
  cls:'fx-dissolve', h:250, name:'止まったまま、場面がとけ替わる', en:'pinned crossfade on scroll', tags:['ブランド','物語'], hint:'中をスクロール',
  desc:'画面を止めておき、<b>送った分だけ、次の写真がうっすら重なって場面が替わる</b>。3つほどの物を、同じ強さで順に見せたい時に。1場面に送る長さは、画面1枚分より長くとる。急いで送る人のために、選んで行けるボタンも置く。',
  prompt:'線香「雪・月・花」の紹介を、止まったまま場面が替わる形で作って。3枚の写真を position: sticky の枠に重ね、900px 送る間に、CSSの scroll-timeline と animation-range で、次の写真をうっすら重ねる。大きな漢字1字と値段は、前が消えてから次を出す。右下のボタンでも場面を選べるように。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Yuji+Syuku&display=swap&text=%E9%9B%AA%E6%9C%88%E8%8A%B1%E8%96%84%E8%8D%B7%E3%81%A8%E3%80%81%E3%81%B2%E3%81%AE%E3%81%8D30%E6%9C%AC%E3%80%801%2C8%E5%86%86%E7%99%BD%E6%AA%80%E3%81%A0%E3%81%9126%E6%A1%9C%E8%91%89%E8%9C%9C">`,
  html:`
    <div class="view" tabindex="0" role="region" aria-label="三つの線香。雪・月・花">
      <div class="scene">
        <section><canvas role="img" aria-label="雪の降る林と、つもった雪"></canvas><h5>雪</h5><p>薄荷と、ひのき<br>30本　1,800円</p></section>
        <section><canvas role="img" aria-label="うすい雲のかかった月"></canvas><h5>月</h5><p>白檀だけ<br>30本　2,600円</p></section>
        <section><canvas role="img" aria-label="夜の桜の花"></canvas><h5>花</h5><p>桜の葉と、蜜<br>30本　2,200円</p></section>
      </div>
    </div>
    <nav aria-label="香りを選ぶ"><button type="button">雪</button><button type="button">月</button><button type="button">花</button></nav>`,
  css:`
    .fx-dissolve{ --length:900px; --text:#f7f2e8; background:#10151d; color:var(--text); font-family:"Yuji Syuku", "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fx-dissolve .view{ height:100%; overflow-y:auto; scroll-timeline:--fx-dissolve-t block; }
    .fx-dissolve section{ position:relative; height:250px; overflow:hidden; }
    .fx-dissolve canvas{ position:absolute; top:0; left:calc(50% - 280px); width:560px; height:250px; }
    .fx-dissolve h5{ position:absolute; left:14px; top:12px; margin:0; font-size:132px; font-weight:400; line-height:1.05; }
    .fx-dissolve p{ position:absolute; left:20px; bottom:14px; margin:0; font-size:13px; line-height:1.7; }

    @supports (animation-timeline:scroll()){
      /* 場面は枠にはり付き、3枚を同じ所に重ねる */
      .fx-dissolve .view::after{ content:""; display:block; height:var(--length); }
      .fx-dissolve .scene{ position:sticky; top:0; height:100%; }
      .fx-dissolve section{ position:absolute; inset:0; height:auto; }

      /* ここが主役：送った割合の、決まった区間（animation-range）で、次の写真を上からうっすら重ねていく */
      .fx-dissolve section + section canvas{ animation:fx-dissolve-in linear both; animation-timeline:--fx-dissolve-t; }
      .fx-dissolve section:nth-child(2) canvas{ animation-range:24% 44%; }
      .fx-dissolve section:nth-child(3) canvas{ animation-range:58% 78%; }

      /* 字は、消えてから次が出る */
      .fx-dissolve :is(h5, p){ animation:fx-dissolve-in linear both, fx-dissolve-out linear forwards; animation-timeline:--fx-dissolve-t; }
      .fx-dissolve section:nth-child(1) :is(h5, p){ animation-name:none, fx-dissolve-out; animation-range:normal, 24% 33%; }
      .fx-dissolve section:nth-child(2) :is(h5, p){ animation-range:35% 44%, 58% 67%; }
      .fx-dissolve section:nth-child(3) :is(h5, p){ animation-name:fx-dissolve-in, none; animation-range:69% 78%, normal; }
    }
    @keyframes fx-dissolve-in{ from{ opacity:0; } }
    @keyframes fx-dissolve-out{ to{ opacity:0; } }

    .fx-dissolve nav{ position:absolute; right:18px; bottom:4px; display:flex; }
    .fx-dissolve button{ width:44px; height:44px; padding:0; border:0; background:none; font-size:15px; opacity:.9; cursor:pointer; }
    .fx-dissolve button[aria-current]{ opacity:1; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:7px; }
    .fx-dissolve button:focus-visible{ outline:2px solid var(--text); outline-offset:-4px; opacity:1; }
    .fx-dissolve .view:focus-visible{ outline:2px solid var(--text); outline-offset:-6px; }   /* 写真の下にかくれるので、同じ枠を上にも描く */
    .fx-dissolve:has(.view:focus-visible)::after{ content:""; position:absolute; inset:4px; z-index:3; border:2px solid var(--text); pointer-events:none; }`,
  js:(root) => {
    const view = root.querySelector('.view'), buttons = [...root.querySelectorAll('button')], stops = [0, .51, 1];
    const room = () => view.scrollHeight - view.clientHeight;
    const mark = () => { const t = view.scrollTop / room(), now = t < .33 ? 0 : t < .62 ? 1 : 2; buttons.forEach((b, i) => i === now ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
    buttons.forEach((b, i) => b.addEventListener('click', () => view.scrollTo({ top:stops[i] * room(), behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })));
    view.addEventListener('scroll', mark, { passive:true });
    mark();

    // 絵：自分のサイトでは、ここから下を消して、canvas を写真（img）に替える
    const W = 560, H = 250, d = Math.min(1.5, devicePixelRatio), [snow, moon, flower] = root.querySelectorAll('canvas');
    const random = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (random(i, j) * (1 - u) + random(i + 1, j) * u) * (1 - v) + (random(i, j + 1) * (1 - u) + random(i + 1, j + 1) * u) * v; };
    const cloud = (x, y) => { let s = 0; for (let k = 0, a = .5; k < 5; k++, a *= .52, x = x * 2.03 + 11, y = y * 2.03 + 5) s += a * noise(x, y); return s; };
    const paint = (canvas, color, wide = W, high = H) => {
      const w = canvas.width = wide * d, h = canvas.height = high * d, g = canvas.getContext('2d'), image = g.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){ const c = color(i / d, j / d), n = (Math.random() - .5) * 7; image.data.set([c[0] + n, c[1] + n, c[2] + n, c[3] ?? 255], (j * w + i) * 4); } g.putImageData(image, 0, 0); g.scale(d, d); return g;
    };
    const dot = (g, x, y, r, color) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(.45, color); f.addColorStop(1, color.replace(/[\d.]+\)$/, '0)')); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2); };
    // 雪：日が落ちたあとの林。奥の木ほど、うすくかすむ（fir は、木の形の内がわなら正の数）。字の乗る下の方は、暗く、粒も置かない
    const fir = (x, y, k, base, tall, gap) => Math.max(...[-1, 0, 1].map((q) => {
      const i = Math.floor(x / gap) + q, h = tall * (.5 + .5 * random(i, k + 7)), u = (y - base + h) / h; if (u <= 0) return -9; const lean = Math.abs(x - (i + .2 + .6 * random(i, k + 1)) * gap), twig = noise(i * 9 + lean * .05, (y - lean * .7) * .34 * (60 / tall + .4)) * .8 + noise(x * .8, y * 1.3) * .45;
      return h * .2 * u ** .85 * (.3 + .95 * twig) + .3 - lean; }));
    const s = paint(snow, (x, y) => {
      const top = 168 + 7 * Math.sin(x / 90 + 1) + noise(x / 30, 5) * 5, bank = y - 196 - 10 * Math.sin(x / 120 + 3.6) - noise(x / 40, 8) * 4;
      let c = mix(mix([30, 42, 66], [134, 138, 152], (y / 160) ** 1.4), [172, 160, 160], Math.exp(-(((x - 400) / 170) ** 2) - ((y - 150) / 46) ** 2) * .55);
      [[162, 44, 7, [112, 122, 140], .35], [168, 66, 13, [82, 95, 116], .55], [176, 100, 30, [44, 57, 78], .8], [186, 150, 92, [20, 29, 43], 1]].forEach(([base, tall, gap, color, near], k) => {
        if (y < base - tall || y > top + 2) return; const load = Math.max(0, noise(x * .13 + k * 30, (y + Math.abs(Math.sin(x * .31)) * 3) * .36) * .7 + noise(x * .42 + k * 7, y * .62) * .42 - .5) * 3.4;   // 枝につもった雪
        c = mix(c, mix(mix(color, [186, 197, 214], load * (.18 + near * .5)), [132, 140, 156], (y - base + 34) / 34 * (1.15 - near)), fir(x, y, k + 1, base, tall, gap) * near + .5);
      });
      if (y < top - 1) return c; const soft = (cloud(x / 110 + 3, y / 26) - .47) * .9 + (cloud(x / 26, y / 8) - .46) * .16, slant = x + (y - top) * 1.6, cast = Math.min(.45, noise(slant / 40, 40) * noise(slant / 15, 60) * 1.2) * Math.min(1, (y - top) / 7);
      return mix(c, mix(mix(mix([150, 162, 184], [70, 86, 118], (y - top) / 39 - soft), [62, 78, 110], cast), mix([72, 88, 121], [24, 34, 56], bank / 36 - soft * .5), bank / 1.8 + .5), (y - top) / 1.6 + .5);
    });
    for (let k = 0; k < 260; k++){ const near = random(k, 3) ** 10, y = random(k, 2) * H; if (y < 164) dot(s, random(k, 1) * W, y, .6 + near * 8, 'rgba(236,241,248,' + (.75 - near * .52) + ')'); }
    // 月：表面の高さ（くぼみと、ざらつき）のかたむきから、光を計算する
    const holes = Array.from({ length:150 }, (_, k) => { const a = random(k, 5) * 7, r = Math.sqrt(random(k, 6)) * .97; return [Math.cos(a) * r, Math.sin(a) * r, .012 + .085 * random(k, 8) ** 5]; }), rough = (u, v) => holes.reduce((z, [a, b, q]) => { const e = Math.hypot(u - a, v - b) / q; return e > 2 ? z : z + q * (e < 1 ? .3 * e ** 4 - .22 : .08 * (2 - e) ** 3); }, cloud(u * 9 + 3, v * 9 + 7) * .035);
    paint(moon, (x, y) => {
      const u = (x - 366) / 80, v = (y - 100) / 80, r = Math.hypot(u, v), n = r < 1.02 ? rough(u, v) : 0, dx = r < 1.02 ? (rough(u + .008, v) - n) * 100 : 0, dy = r < 1.02 ? (rough(u, v + .008) - n) * 100 : 0; const light = Math.max(0, (u - dx) * -.7 + (v - dy) * -.3 + Math.sqrt(Math.max(0, 1 - r * r)) * .65), sea = cloud(u * 1.25 + 9.4, v * 1.25 + 4) + (cloud(u * 6, v * 6 + 2) - .48) * .3; const c = mix(mix([8, 12, 20], [30, 38, 48], y / 250 + Math.exp(-r * 1.1) * .9), mix([112, 110, 108], [236, 228, 210], (sea - .4) * 5).map((q) => q * Math.min(1.1, light * 1.4 + .015)), (1 - r) * 80 + .5);
      return mix(c, [66, 74, 86], (cloud(x / 150 + 3, y / 30 + 8) - .44) * 2.6 * Math.exp(-(((y - 156) / 34) ** 2)));
    });
    // 花：花びら（u＝根元から先、v＝横）の輪かくと、うねりから、色と影を決める。1輪を、大きさ・向き・ぼけを変えて置く
    const petal = (u, v, k) => u < 0 ? -9 : Math.min(.5 * Math.sin(Math.min(1, u ** .82 * .97) * Math.PI) ** .62 * (.92 + .16 * noise(u * 3 + k * 9, 2)) - Math.abs(v), .985 - .1 * Math.exp(-(((v - .02 * (k % 3 - 1)) / .055) ** 2)) + (noise(v * 9 + k * 5, 4) - .5) * .05 - u);
    const bloom = document.createElement('canvas'), R = 84, b = paint(bloom, (x, y) => [0, 1, 2, 3, 4].reduce((c, k) => {
      const a = k * Math.PI * .4 + (random(k, 5) - .5) * .16, u = ((x - 100) * Math.cos(a) + (y - 100) * Math.sin(a)) / R, v = ((y - 100) * Math.cos(a) - (x - 100) * Math.sin(a)) / R, on = Math.max(0, Math.min(1, petal(u, v, k) * R + .5));
      const wave = (q) => noise(u * 2.2 + k * 7, (v + q) * 5 + k) + noise(u * 1.6 + k, (v + q) * 26 / (u + .5)) * .05, light = on && .95 + (wave(.04) - wave(0)) * .8 + v * .6 * Math.cos(a + 2.2) + (u - .55) * .16 * Math.cos(a - 4) - Math.exp(-u * 9) * .16;
      const tone = mix(mix([176, 58, 96], [238, 176, 190], u * 3.4), [252, 233, 231], (u - .24) * 1.9).map((q, i) => q * Math.min(1.04, light + (i ? 0 : .04))), shade = Math.min(.42, (petal(u + .035 * Math.cos(a + .9), v + .05 * Math.sin(a + 2.2), k) * R + 5) * .05); return [...(c[3] ? mix(mix(c, [120, 62, 84], shade), tone, on) : tone).slice(0, 3), Math.max(c[3], on * 255)];
    }, [0, 0, 0, 0]), 200, 200);
    for (let k = 0; k < 30; k++){   // しべ：細い糸と、先の小さな粒
      const a = k / 30 * 6.28 + random(k, 31) * .3, q = R * (.17 + random(k, 34) * .24), ex = 100 + Math.cos(a) * q, ey = 96 + Math.sin(a) * q; [['rgba(120,40,70,.35)', 1.5], ['rgba(255,238,236,.95)', 0]].forEach(([color, down]) => { b.strokeStyle = color; b.lineWidth = .7; b.beginPath(); b.moveTo(100, 100); b.quadraticCurveTo(100 + Math.cos(a) * q * .6, 100 + Math.sin(a) * q * .5 + down, ex, ey + down); b.stroke(); }); dot(b, ex + .5, ey + 1, 2.2, 'rgba(110,50,50,.55)'); dot(b, ex, ey, 1.7, k % 3 ? 'rgba(226,168,74,1)' : 'rgba(250,214,140,1)');
    }
    const f = paint(flower, (x, y) => mix([30, 20, 32], [92, 54, 70], cloud(x / 150, y / 90) * 1.7 - .35 - Math.max(0, y - 170) / 160));
    [[300, 40, .3, 1, .8, 9, .5], [176, 30, .42, .2, .9, 7, .7], [284, 170, .36, 1.2, .72, 6, .7], [490, 34, .5, .4, .8, 5, .85], [566, 146, .62, 2, .8, 3, .95], [474, 176, .36, .9, .7, 1.6, 1], [380, 98, 1, .16, .9, 0, 1]].forEach(([x, y, size, turn, squash, blur, alpha]) => { f.save(); f.translate(x, y); f.scale(size, size * squash); f.rotate(turn); f.globalAlpha = alpha; f.filter = blur ? 'blur(' + blur * d + 'px)' : 'none'; f.drawImage(bloom, -100, -100, 200, 200); f.restore(); });
  },
  source:[['MDN animation-range', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/animation-range'], ['Web Platform Status（scroll-driven animations）', 'https://webstatus.dev/features/scroll-driven-animations']], checked:SEEN,
  meta:[['使えるブラウザ', '2026年10月に、主なブラウザの全部がそろった。古いブラウザでは、3つの場面が縦に並ぶ']],
}, [[430, 2200], [900, 2400], [900, 600], [430, 1400]], 459),

/* ---------- 5. ななめに流れる写真の列 ---------- */
shown({
  cls:'fx-slant', h:250, name:'ななめに流れる写真の列', en:'tilted photo rows on scroll', tags:['写真','CSSだけ'], hint:'中をスクロール',
  desc:'たくさんの写真を、<b>かたむけた列に並べ、送ると列ごとに互いちがいへ流す</b>。1枚ずつ見せるより、数の多さと勢いが伝わる。写真展、旅、作品集の入口に。題の列は動かさず、いつでも読めるようにしておく。',
  prompt:'空撮の写真展「真上から」のトップを作って。写真を横に5枚ずつ、4列に並べ、全体を14度かたむけて、枠からはみ出させる。まん中に、題を写真の列と同じかたむきで太く大きく入れて。CSSの scroll-timeline で、900px 送る間に、奇数の列は左へ、偶数の列は右へ260px流し、題の列は止めたままに。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&display=swap&text=%E7%9C%9F%E4%B8%8A%E3%81%8B%E3%82%89">`,
  html:`
    <div class="view" tabindex="0" role="region" aria-label="空撮写真展の案内">
      <div class="scene"><div class="wall">
        <div><canvas data-land="reef"></canvas><canvas data-land="forest"></canvas><canvas data-land="wave"></canvas><canvas data-land="dune"></canvas><canvas data-land="terrace"></canvas></div>
        <div><canvas data-land="river"></canvas><canvas data-land="crack"></canvas><canvas data-land="reef"></canvas><canvas data-land="snow"></canvas><canvas data-land="forest"></canvas></div>
        <header><h5>真上から</h5><p>空撮写真展　3月6日（土）–28日（日）</p></header>
        <div><canvas data-land="terrace"></canvas><canvas data-land="wave"></canvas><canvas data-land="dune"></canvas><canvas data-land="reef"></canvas><canvas data-land="river"></canvas></div>
        <div><canvas data-land="snow"></canvas><canvas data-land="forest"></canvas><canvas data-land="crack"></canvas><canvas data-land="wave"></canvas><canvas data-land="dune"></canvas></div>
      </div></div>
    </div>`,
  css:`
    .fx-slant{ --tilt:14deg; --flow:260px; --length:900px; --gap:7px; background:#f6f7f7; color:#101416; }
    .fx-slant .view{ height:100%; overflow-y:auto; scroll-timeline:--fx-slant-t block; }
    .fx-slant .scene{ position:sticky; top:0; height:100%; overflow:hidden; }
    .fx-slant .wall{ position:absolute; left:50%; top:50%; width:100%; transform:translate(-50%, -50%) rotate(var(--tilt)); }
    .fx-slant .wall div{ display:flex; gap:var(--gap); width:max-content; margin:var(--gap) 0 0 calc(50% - 385px); }
    .fx-slant canvas{ width:148px; height:88px; }
    .fx-slant header{ width:max-content; margin:4px auto 9px; }
    .fx-slant h5{ margin:0; font:400 min(22.4cqi, 84px)/1.06 "Dela Gothic One", "Hiragino Sans", "Noto Sans JP", sans-serif; letter-spacing:-.05em; }
    .fx-slant p{ margin:3px 0 0 3px; font-size:12px; line-height:1.4; }

    /* ここが主役：送った分だけ、列を横へ流す。偶数の列は、同じ動きを逆から */
    @supports (animation-timeline:scroll()){
      .fx-slant .view::after{ content:""; display:block; height:var(--length); }
      .fx-slant .wall div{ animation:fx-slant-flow linear both; animation-timeline:--fx-slant-t; }
      .fx-slant .wall div:nth-of-type(even){ animation-direction:reverse; }
    }
    @keyframes fx-slant-flow{ from{ transform:translateX(calc(var(--flow) / 2)); } to{ transform:translateX(calc(var(--flow) / -2)); } }

    .fx-slant .view:focus-visible{ outline:2px solid #101416; outline-offset:-6px; }   /* 写真の下にかくれるので、同じ枠を上にも描く */
    .fx-slant:has(.view:focus-visible)::after{ content:""; position:absolute; inset:4px; z-index:3; border:2px solid #101416; outline:2px solid #f6f7f7; pointer-events:none; }
    @media (prefers-reduced-motion:reduce){ .fx-slant .wall div{ animation:none; } .fx-slant .view::after{ display:none; } }`,
  js:(root) => {
    // 絵：自分のサイトでは、js を全部消して、canvas を写真（img）に替える
    const random = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (random(i, j) * (1 - u) + random(i + 1, j) * u) * (1 - v) + (random(i, j + 1) * (1 - u) + random(i + 1, j + 1) * u) * v; };
    const cloud = (x, y, n = 5) => { let s = 0; for (let k = 0, a = .5; k < n; k++, a *= .52, x = x * 2.03 + 11, y = y * 2.03 + 5) s += a * noise(x, y); return s; };
    const ridge = (x, y) => { let s = 0; for (let k = 0, a = .55; k < 5; k++, a *= .5, [x, y] = [x * 1.7 - y * 1.2 + 7, x * 1.2 + y * 1.7 + 3]) s += a * (1 - Math.abs(noise(x, y) * 2 - 1)); return s; };
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const cells = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0, dx = 0; for (let q = j - 1; q <= j + 1; q++) for (let p = i - 1; p <= i + 1; p++){ const ex = p + random(p, q) - x, ey = q + random(p + 40, q) - y, e = Math.hypot(ex, ey); if (e < a){ b = a; a = e; id = random(p, q + 9); dx = ex + ey; } else if (e < b) b = e; } return [a, b, id, dx]; };
    const lands = {
      reef:(x, y, i, j) => { const t = (i * .5 + j * .55) / 80 - .5 + cloud(x / 60, y / 60) * 1.7 - .8, wet = mix(mix([6, 44, 74], [18, 122, 140], (t + .7) * 1.6), [142, 212, 198], (t + .02) * 3.2), c = mix(wet, [28, 74, 70], (cloud(x / 13, y / 13) - .52) * 5 * (t < .12)); const foam = Math.exp(-(((t - .3 + cloud(x / 9, y / 9) * .05) / .022) ** 2)) + Math.exp(-(((t - .2 + cloud(x / 11 + 5, y / 11) * .08) / .012) ** 2)) * .6; return mix(t > .3 ? mix([196, 170, 126], [234, 214, 178], (t - .3) * 6 + cloud(x / 5, y / 5) * .3) : c, [250, 252, 250], foam); },
      river:(x, y, i, j) => { const w = (cloud(x / 12, y / 12) - .48) * 5, middle = (p) => 44 + 25 * Math.sin(p / 15.5 + x * .003 + .8) + 7 * Math.sin(p / 34), d = (j - middle(i) + w) / Math.hypot(1, middle(i + .5) - middle(i - .5)), bend = Math.sin(i / 15.5 + .8), side = -d * bend, [a, , id, dx] = cells(x / 3.4, y / 3.4), wet = 5.8 - Math.abs(d); const wood = mix(mix([34, 58, 34], [88, 104, 48], cloud(x / 30, y / 30) * 1.6 - .3 + (id - .5) * .5), [128, 120, 70], (cloud(x / 30, y / 30) - .56) * 4).map((v) => v * (1.25 - a * .9 - dx * .35)); return mix(mix(wood, [214, 198, 160], (5.6 + 8 * bend * bend - Math.abs(d)) * .9 * Math.max(0, Math.min(1, side))), mix([128, 160, 146], [24, 74, 82], (wet - side * .5) / 4.4 + cloud(x / 7, y / 7) * .3 - .2), wet + .5); },
      crack:(x, y) => { const w = cloud(x / 16, y / 16) * 14, [a, b, id, dx] = cells((x + w) / 15, (y + w) / 15), [e, f] = cells((x + w) / 5, (y - w) / 5), g = .82 + id * .2 + cloud(x / 3, y / 3) * .16 + dx * .1; return mix(mix([196, 170, 138], [226, 208, 182], id).map((v) => v * g), [58, 40, 30], Math.max(1.15 - (b - a) * 9, (.6 - (f - e) * 7) * .5)); },
      snow:(x, y) => { const h = (p, q) => ridge(p / 62, q / 62) * 30, l = (h(x + .8, y + .5) - h(x - .4, y - .4)) * .42 + .55; return mix(mix([58, 82, 118], [176, 196, 216], l * 1.6), [255, 253, 246], (l - .5) * 2.2); },
      terrace:(x, y) => { const h = cloud(x / 74, y / 74, 4) * 17, n = Math.floor(h), f = h - n, sky = random(n, 3), c = mix(sky > .42 ? mix([128, 156, 160], [224, 226, 208], f * .8 + sky * .3) : [84, 112, 52], [60, 86, 40], cloud(x / 4, y / 4) * (sky > .42 ? .12 : .8)); return mix(mix(c, [30, 42, 22], 1.3 - f * 7), [168, 172, 116], (f - .9) * 7); },
      dune:(x, y) => { const p = (y * .9 + x * .35) / 15 + cloud(x / 48, y / 48) * 5, f = p - Math.floor(p), l = f < .72 ? .45 + f * .6 : .16 + (f - .72) * .9; return mix([112, 48, 28], [240, 166, 104], l + Math.sin(p * 40 + cloud(x / 9, y / 9) * 9) * .03 + cloud(x / 30, y / 30) * .3 - .15); },
      forest:(x, y) => { const [a, , id, dx] = cells(x / 6.4, y / 6.4), t = cloud(x / 34, y / 34) * 1.5 - .45 + (id - .5) * .8, c = mix(mix([38, 66, 38], [122, 118, 38], t * 2), [206, 104, 34], (t - .5) * 2.4); return c.map((v) => v * (1.32 - a * 1.25 - dx * .5) + (random(x, y) - .5) * 14); },
      wave:(x, y) => { const u = x * .9 + y * .45, v = y * .9 - x * .45, s = ridge(u / 70, v / 20 + cloud(u / 40, v / 40)), crest = ridge(u / 34 + 9, v / 11); return mix(mix([4, 32, 44], [22, 96, 108], s * 1.5 - .75), [226, 238, 236], (crest * s - .7) * 7 * (.4 + noise(x / 2, y / 2))); },
    };
    root.querySelectorAll('canvas').forEach((canvas, n) => {
      const land = lands[canvas.dataset.land], w = canvas.width = 222, h = canvas.height = 132, g = canvas.getContext('2d'), image = g.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){ const c = land(i / 1.5 + n * 173, j / 1.5 + n * 91, i / 1.5, j / 1.5), q = (Math.random() - .5) * 7; image.data.set([c[0] + q, c[1] + q, c[2] + q, 255], (j * w + i) * 4); }
      g.putImageData(image, 0, 0);
      g.globalCompositeOperation = 'destination-in'; g.fillRect(1.5, 1.5, w - 3, h - 3);   // ふちを透明にすると、ななめでもギザギザに見えない
    });
  },
  source:[['MDN scroll-timeline', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/scroll-timeline'], ['Web Platform Status（scroll-driven animations）', 'https://webstatus.dev/features/scroll-driven-animations']], checked:SEEN,
  meta:[['使えるブラウザ', '2026年10月に、主なブラウザの全部がそろった。古いブラウザでは、写真の列は止まったまま']],
}, [[520, 2800], [260, 1500]], 0),

/* ---------- 6. 残り何分で読み終わるか ---------- */
shown({
  cls:'fx-left', h:250, name:'残り何分で読み終わるか', en:'reading time left', tags:['読み物','時間'], hint:'中をスクロール',
  desc:'読んだ所を棒で示す代わりに、<b>「あと何分」と時間で伝える</b>。残りの字数を、1分に読む字数で割って出す。コラム、取材記事、長い説明に。最後の1分は、秒で見せてもよい。読む速さは人によってちがうので、「約」を付けて目安と伝える。',
  prompt:'随筆「苔の時間」のページで、読み終わるまでの残り時間を左の細い柱に大きく出して。画面の真ん中より上を読んだと数え、残りの字数÷1分400字で計算する。1分をきったら10秒ごと、読み終わったら「読了」に。柱は石の壁で、読んだ分だけ、下から苔がのびて石をおおう。右に本文を明朝で、行間を広く。',
  head:`<!-- 書体 -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400&family=Zen+Old+Mincho&display=swap">`,
  html:`
    <div class="view" tabindex="0" role="region" aria-label="随筆。苔の時間">
      <aside><canvas class="stone"></canvas><canvas class="moss"></canvas><p><span>あと約</span><strong>2</strong><span>分</span></p></aside>
      <article>
        <h5>苔の時間</h5>
        <p>庭のすみに、苔が生えている。植えた覚えはない。日の当たらない、草もあきらめた場所に、いつのまにか広がっていた。</p>
        <p>はじめは、はがそうと思った。しゃがんで、指をかけて、やめた。近くで見ると、それは緑の布ではなく、林だったからだ。先のとがった小さな木が、何百本も立っている。朝つゆが、木と木の間で玉になって、空を映していた。</p>
        <p>それから、朝のコーヒーを、苔の前で飲むようになった。飲み終わるまでの、ほんの数分である。昨日と今日では、何も変わらない。先週とも、変わらない気がする。ところが、春に撮った写真とくらべると、となりの石が半分、緑にしずんでいた。</p>
        <p>動いていないように見えるものは、たいてい、こちらが待てないだけなのだと思う。</p>
        <p>仕事の机では、待つことがへった。返事はすぐに来るし、すぐに来ないと心配になる。急ぐことに慣れると、急がないものが目に入らなくなる。駅までの道に苔がいくつあるか、わたしは去年まで知らなかった。数えたら、十一か所あった。</p>
        <p>雨の日は、とくにいい。かわいて縮んでいた葉が、ひと雨でひらく。茶色かったところまで、みるみる緑にもどる。枯れていたのではなく、休んでいたのだ。</p>
        <p>だれかに見せるほどのものではない。水をやるのも、雨にまかせている。ただ、朝の数分だけ、しゃがむ。ひざが痛くなったら、立つ。</p>
        <p>石が全部しずむまでに、あと何年かかるだろう。わたしは、それを少し楽しみにしている。</p>
        <footer>雑誌「庭と石」秋の号より</footer>
      </article>
    </div>`,
  css:`
    .fx-left{ --paper:#dfe8e1; --ink:#1b3329; background:var(--paper); color:var(--ink); font-family:"Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fx-left .view{ position:relative; display:grid; grid-template-columns:min(34cqi, 150px) 1fr; height:100%; overflow-y:auto; }
    .fx-left aside{ position:sticky; top:0; height:250px; overflow:hidden; background:#3a4340; color:#f4f6ee; }
    .fx-left canvas{ position:absolute; left:0; top:0; width:150px; height:310px; }
    .fx-left aside::after{ content:""; position:absolute; inset:0; background:linear-gradient(rgb(12 20 14 / .52) 46%, transparent 78%); }   /* 字の後ろを、少し暗く */

    /* 苔は、読んだ分（--read）だけ下からのびる */
    .fx-left .moss{ transform:translateY(calc(228px - var(--read, 0) * 284px)); transition:transform .25s cubic-bezier(.2,.7,.1,1); }

    .fx-left aside p{ position:absolute; z-index:1; left:14px; top:12px; margin:0; font-size:14px; line-height:1.4; }
    .fx-left aside span{ display:block; }
    .fx-left strong{ display:block; font:400 min(29cqi, 116px)/.86 "Cormorant Garamond", "Times New Roman", serif; letter-spacing:-.05em; font-feature-settings:"lnum"; }
    .fx-left .done strong{ font:400 min(13.4cqi, 54px)/1.3 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; }
    .fx-left .done span{ display:none; }

    .fx-left article{ max-width:22em; padding:16px 16px 0 18px; font-size:14px; line-height:2; line-break:strict; }   /* strict：行の頭に「ー」や「っ」が来ない */
    .fx-left footer{ height:125px; padding-top:14px; font-size:12px; }   /* 枠の半分の高さ。最後の行が、画面の真ん中まで来る */
    .fx-left h5{ margin:0 0 12px; font-size:22px; font-weight:400; line-height:1.4; }
    .fx-left article p{ margin:0; text-indent:1em; }
    .fx-left .view:focus-visible{ outline:2px solid var(--ink); outline-offset:-6px; }   /* 写真の下にかくれるので、同じ枠を上にも描く */
    .fx-left:has(.view:focus-visible)::after{ content:""; position:absolute; inset:4px; z-index:3; border:2px solid var(--ink); outline:2px solid var(--paper); pointer-events:none; }`,
  js:(root) => {
    const perMinute = 400;   // 1分に読む字数（目安）
    const view = root.querySelector('.view'), article = root.querySelector('article'), label = root.querySelector('aside p'), [before, number, unit] = label.children;
    const lines = [...article.querySelectorAll('h5, p')], last = lines.at(-1);
    const letters = lines.map((p) => p.textContent).join('').length;

    // ここが主役：画面の真ん中より上を「読んだ」と数え、残りの字数を時間に直す
    const update = () => {
      const read = Math.min(1, (view.scrollTop + view.clientHeight / 2) / (last.offsetTop + last.offsetHeight)), seconds = letters * (1 - read) / perMinute * 60, done = read > .99;
      root.style.setProperty('--read', read);
      label.classList.toggle('done', done);
      number.textContent = done ? '読了' : seconds > 50 ? Math.max(1, Math.round(seconds / 60)) : Math.max(10, Math.ceil(seconds / 10) * 10);
      unit.textContent = seconds > 50 ? '分' : '秒';
    };
    view.addEventListener('scroll', update, { passive:true });
    const size = new ResizeObserver(update); size.observe(article);

    // 絵：自分のサイトでは、ここから下を消して、canvas を写真（img）に替える
    const random = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (random(i, j) * (1 - u) + random(i + 1, j) * u) * (1 - v) + (random(i, j + 1) * (1 - u) + random(i + 1, j + 1) * u) * v; };
    const cloud = (x, y) => { let s = 0; for (let k = 0, a = .5; k < 5; k++, a *= .52, x = x * 2.03 + 11, y = y * 2.03 + 5) s += a * noise(x, y); return s; };
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const paint = (canvas, color) => {
      const d = Math.min(2, devicePixelRatio), w = canvas.width = 150 * d, h = canvas.height = 310 * d, g = canvas.getContext('2d'), image = g.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) image.data.set(color(i / d, j / d), (j * w + i) * 4);
      g.putImageData(image, 0, 0);
    };
    paint(root.querySelector('.stone'), (x, y) => { const h = (p, q) => cloud(p / 34, q / 26) * 26 + cloud(p / 5, q / 5) * 3, l = .5 + (h(x, y) - h(x + 1, y + 1.2)) * .42; return [...mix([34, 40, 39], [112, 118, 112], l * .6 + cloud(x / 60, y / 60) * .3 - .1).map((v) => v + (Math.random() - .5) * 9), 255]; });
    // 苔：上から見た、星の形の小さな葉を重ねる
    const star = (x, y, size, seed) => {
      let best = [0, 0];
      const i = Math.floor(x / size), j = Math.floor(y / size);
      for (let q = j - 1; q <= j + 1; q++) for (let p = i - 1; p <= i + 1; p++){
        const dx = x / size - p - random(p, q + seed), dy = y / size - q - random(p + 50, q + seed), r = Math.hypot(dx, dy) / (.75 + random(p, q + 7) * .35), a = Math.atan2(dy, dx) + random(p + 9, q) * 6, leaf = Math.abs(Math.cos(a * 4)) ** .7;
        const high = (1 - r) * .8 + random(p + 3, q) * .35;
        if (r < .35 + .65 * leaf && high > best[0]) best = [high, (1 - r) * .5 + leaf * .35 + random(p, q + 2) * .2 - dy * .25];
      }
      return best;
    };
    paint(root.querySelector('.moss'), (x, y) => {
      const mound = cloud(x / 30, y / 24), edge = y - 14 - cloud(x / 16, 3) * 34 + (mound - .5) * 20, [a, b] = star(x, y, 7.5, 0), [, c] = star(x + 40, y + 9, 5, 60);
      const l = (a > .1 ? b : c * .45) * (.5 + mound * .95);
      return [...mix(mix([14, 26, 12], [70, 102, 30], l * 1.9), [176, 190, 78], (l - .5) * 1.7), Math.min(1, edge / 3) * 255];
    });
    return () => size.disconnect();
  },
}, [[900, 4200], [0, 1600]], 420),

] });
})();
