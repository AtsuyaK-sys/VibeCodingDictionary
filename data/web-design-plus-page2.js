/* Webデザイン・アニメーション辞典 — さらに足した項目：ローディングとレイアウト（WD は data/web-design-core.js） */
(function(){
const SEEN = '2026年12月29日';   // 出典を確かめた日

// 開いた時の動きを、見えるまで待たせる（このページだけの物。コピーされるコードには入らない）
// 絵を描いてから始まる動きもあるので、見えるまでの間は、0.1秒おきに見て止める
// glide＝見えたら、枠の中を1回だけ、この高さ（px）まで送って見せる。人が触ったら送らない
function wait(x, glide){
  const it = WD.item(x), init = it.init;
  it.init = (el) => {
    const clean = init(el), held = new Set(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let id = 0, tick = 0, seen = false;
    const hold = () => {
      if (seen || calm || !el.isConnected) return;
      el.getAnimations({ subtree:true }).forEach((a) => { if (a.playState === 'running' && !held.has(a)){ a.pause(); a.currentTime = 0; held.add(a); } });
      tick = setTimeout(hold, 100);
    };
    const quit = () => clearTimeout(id);
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((t) => el.addEventListener(t, quit, { passive:true }));
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen = true; clearTimeout(tick); watch.disconnect(); held.forEach((a) => { if (a.playState === 'paused') a.play(); });
      if (glide && !calm) id = setTimeout(() => el.querySelector('[tabindex="0"]').scrollTo({ top:glide, behavior:'smooth' }), 1300);
    }, { threshold:.5 });
    watch.observe(el); Promise.resolve().then(hold);
    return () => { quit(); clearTimeout(tick); watch.disconnect(); if (clean) clean(); };
  };
  return it;
}

/* ==================== ローディング・遷移 ==================== */
WD.add('loading', { title:'幕開けと、場面の切りかえ', note:'サイトを開いた時と、次の画面へ移る時の数秒を、そのサイトの物語にします。どれも、途中で押しても、すぐ次の画面へ進めます。', items:[

/* ---------- 1. 画面いっぱいの数字の幕開け ---------- */
wait({
  cls:'fx-opera', name:'画面いっぱいの数字の幕開け（0から100）', en:'full-screen counter preloader (0–100)', tags:['オープニング','読みこみ'], hint:'押すと、すぐ開く',
  desc:'読みこみの進みを、<b>画面いっぱいの数字が転がって見せ、100で幕が開く</b>。待ち時間が、始まる前の期待に変わる。公演・展覧会・新商品のサイトの入口に。読み終わっているのに数え続けず、押せばとばせるように。',
  prompt:'歌劇場のサイトを開いた時、赤い幕の前に、画面の幅いっぱいの3けたの数字を出して。写真が1枚読めるたびに、けたごとに0.7秒で転がして次の数へ進め、進むほど幕を明るくする。100になったら数字が上へ抜け、幕が左右へ1.4秒で開いて演目の題が出る。画面かEscキーを押したら、0.3秒で開く。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@28,500&family=Zen+Antique&display=swap&text=0123456789%E9%B3%A5%E3%81%AB%E3%81%AA%E3%82%8B%E6%97%A5">`,
  html:`
    <section class="op-bill">
      <canvas role="img" aria-label="夜明けの色にそまった、開演前の舞台"></canvas>
      <h5>鳥になる日</h5><p>歌劇 全二幕<br>2027年2月13日（土）14時</p>
    </section>
    <div class="op-drapes" aria-hidden="true"><canvas></canvas><canvas></canvas><div class="op-dim"></div></div>
    <div class="op-count" role="progressbar" aria-label="読みこみ" aria-valuenow="0"><span></span><span></span><span></span></div>`,
  css:`
    .fx-opera{ --light:#fbe3c6; --ink:#2b0a12; container-type:size; background:#12060a; color:var(--ink); }

    /* ここが主役：1けたは、0から9（と、もう1つの0）を縦に並べた帯。1こまは画面と同じ高さ。帯を上へずらして、数字を転がす。
       字の大きさは、幅（cqi）と高さ（cqb）の小さい方で決めるので、横に長い画面でも切れない */
    .fx-opera .op-count{ position:absolute; inset:0; display:flex; justify-content:center; color:var(--light); font:500 min(51cqi, 112cqb)/1 "Bodoni Moda", "Playfair Display", Didot, serif; }
    .fx-opera .op-count[hidden]{ display:none; }
    .fx-opera .op-count :is(span, i, b){ display:block; height:100%; }
    .fx-opera .op-count span{ width:.64em; overflow:hidden; }
    .fx-opera .op-count i{ font-style:normal; }
    .fx-opera .op-count b{ display:grid; place-content:center; padding-bottom:.06em; font-weight:inherit; }

    .fx-opera .op-drapes{ position:absolute; inset:0; overflow:hidden; }
    .fx-opera .op-drapes canvas{ position:absolute; top:0; left:0; width:51%; height:calc(100% - 12px); object-fit:cover; object-position:0 0; transform-origin:0 0; }
    .fx-opera .op-drapes canvas + canvas{ left:auto; right:0; object-position:100% 0; transform-origin:100% 0; }
    .fx-opera .op-dim{ position:absolute; inset:0; background:#12060a; }

    .fx-opera .op-bill{ position:absolute; inset:0; isolation:isolate; display:grid; align-content:center; justify-items:center; padding-bottom:30px; background:#e0a07c; text-align:center; }
    .fx-opera .op-bill canvas{ position:absolute; z-index:-1; inset:0; width:100%; height:100%; }
    .fx-opera h5{ margin:0 0 6px; font:400 clamp(37px, 12.6cqi, 62px)/1.1 "Zen Antique", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.02em; }
    .fx-opera p{ margin:0; font-size:12.5px; line-height:1.6; }`,
  js:(root) => {
    const count = root.querySelector('.op-count'), dim = root.querySelector('.op-dim'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    count.querySelectorAll('span').forEach((s) => { s.innerHTML = '<i>' + [...'01234567890'].map((n) => `<b>${n}</b>`).join('') + '</i>'; });
    const [left, right] = root.querySelectorAll('.op-drapes canvas'), reels = [...count.querySelectorAll('i')];
    let now = [0, 0, 0], light = .82, hurry = false, curtain = null;
    const time = (ms, wait = 0) => ({ duration:calm ? 1 : hurry ? Math.min(ms, 300) : ms, delay:calm || hurry ? 0 : wait, fill:'both' });

    const roll = (to) => Promise.all(reels.map((r, i) =>
      r.animate([{ transform:`translateY(${-now[i] * 100}%)` }, { transform:`translateY(${-to[i] * 100}%)` }], { ...time(700, (2 - i) * 60), easing:'cubic-bezier(.65,0,.2,1)' }).finished)).then(() => { now = to; });
    // 0〜100 をわたすと、その数まで転がす。100は、9の次の0まで進める
    const show = (percent) => {
      count.setAttribute('aria-valuenow', percent);
      const next = .82 * (1 - percent / 100);
      dim.animate([{ opacity:light }, { opacity:next }], time(700)); light = next;
      return roll(percent === 100 ? [1, 10, 10] : [...String(percent).padStart(3, '0')].map(Number));
    };
    const open = () => {
      dim.animate([{ opacity:light }, { opacity:0 }], time(300));
      const gone = [...count.children].map((s, i) => s.animate([{ transform:'none' }, { transform:'translateY(-105%)' }], { ...time(600, i * 60), easing:'cubic-bezier(.7,0,.6,1)' }));
      curtain = [left, right].map((c, i) => c.animate([{ transform:'none' }, { transform:`translateX(${i ? 9 : -9}%) scaleX(.4)` }], { ...time(1400, 200), easing:'cubic-bezier(.7,0,.2,1)' })).concat(gone);
      Promise.all(gone.map((a) => a.finished)).then(() => { count.hidden = true; });
    };
    // 見本なので、数は決めてある。本物では、写真が1枚読めるたびに show(読めた数 ÷ 全部の数 × 100) を呼ぶ
    const start = async () => {
      for (const percent of calm ? [100] : [38, 74, 100]) if (!hurry) await show(percent);
      if (calm) await count.animate([], 900).finished;   // 動きを減らす設定では、「100」を0.9秒見せて、動かさずに開く
      open();
    };
    // とばす：数えている途中なら、数を終わらせて開く。もう開き始めていたら、5倍の速さにする
    const skip = () => { if (hurry) return; hurry = true; if (curtain) curtain.forEach((a) => a.updatePlaybackRate(5)); else root.getAnimations({ subtree:true }).forEach((a) => a.finish()); };
    const key = (e) => { if (e.key === 'Escape') skip(); };
    root.addEventListener('pointerdown', skip); document.addEventListener('keydown', key);

    // 絵：自分のサイトでは、舞台と幕を写真（<img>）に替える
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const spot = (n) => { const s = Math.sin(n * 127.1 + 3) * 43758.5453; return s - Math.floor(s); };
    const noise = (x) => { const i = Math.floor(x); return spot(i) + (spot(i + 1) - spot(i)) * soft(0, 1, x - i); };
    // 縦の1列ずつ描く。8ミリ秒ごとに手を空けるので、画面は固まらない。1度描いた絵は、しまっておいて使い回す
    const kept = window.fxOpera ??= {};
    const paint = async (canvas, name, w, h, column) => {
      const made = await (kept[name] ??= (async () => {
        const d = 1.5, c = document.createElement('canvas'), g = c.getContext('2d'), image = g.createImageData(w * d, h * d), p = image.data; c.width = image.width; c.height = image.height;
        for (let i = 0, clock = performance.now(); i < c.width; i++){
          const color = column(i / d);
          for (let j = 0, k = i * 4; j < c.height; j++, k += c.width * 4){ const v = color(j / d), n = Math.random() * 9 - 4.5; p[k] = v[0] + n; p[k + 1] = v[1] + n * .7; p[k + 2] = v[2] + n * .7; p[k + 3] = 255; }
          if (performance.now() - clock > 8){ await new Promise((go) => setTimeout(go)); clock = performance.now(); }
        }
        g.putImageData(image, 0, 0); return c;
      })());
      canvas.width = made.width; canvas.height = made.height; canvas.getContext('2d').drawImage(made, 0, 0);
    };
    // 幕：ひだの高さを波で決め、横を向いた面ほど、毛足が光る
    const drape = (side) => (x0) => {
      const x = x0 + side * 264, [a, b] = [x + .5, x - .5].map((x) => { const u = x + 10 * noise(x / 44 + 4) + 6 * Math.sin(x / 71); return [7.5 * Math.sin(u / 4.3 + .5 * Math.sin(x / 33)) * (.5 + .8 * noise(x / 21 + 9)), u / 9.7 + 1, u / 1.9]; });
      return (y) => {
        const t = y / 218, slope = (.8 + .3 * t) * (a[0] - b[0] + 3.2 * (Math.sin(a[1] + t * .5) - Math.sin(b[1] + t * .5)) + 1.1 * (Math.sin(a[2] + t * 1.6) - Math.sin(b[2] + t * 1.6))), flat = 1 / Math.hypot(slope, 1), lit = .5 - slope * flat * .5;
        const v = (.06 + 1.1 * (1 - flat) ** 1.1 * (.18 + .82 * lit) + .12 * flat * lit) * (.42 + .72 * soft(0, 1, t) ** 1.4), red = v < .42 ? mix([24, 2, 8], [156, 14, 27], v / .42) : mix([156, 14, 27], [255, 138, 104], (v - .42) / .62);
        return y < 203 ? red : mix(mix([70, 34, 16], [246, 196, 118], v * 1.5 + .1), [40, 16, 10], y < 205 ? .7 : .45 * Math.abs(Math.sin(x * 1.9)));   // すその金のふさ
      };
    };
    const stage = (x) => (y) => {
      const far = Math.hypot((x - 130) / 130, (y - 168) / 120), sky = mix([255, 226, 180], [221, 142, 112], soft(.1, .9, far));
      return y < 184 ? mix(sky, [86, 84, 112], soft(.75, 1.7, far)) : mix(mix([232, 160, 116], [58, 24, 26], (y - 184) / 40), [30, 12, 16], .75 * soft(50, 130, Math.abs(x - 130)));
    };
    Promise.all([paint(left, 'left', 264, 218, drape(0)), paint(right, 'right', 264, 218, drape(1)), paint(root.querySelector('.op-bill canvas'), 'stage', 260, 230, stage)]).then(() => { if (root.isConnected) start(); });
    return () => { hurry = true; document.removeEventListener('keydown', key); };
  },
}),

/* ---------- 2. 3枚の紙が、時間差で上がる ---------- */
wait({
  cls:'fx-washi', name:'3枚の紙が、時間差で上がる', en:'staggered layer page transition', tags:['画面遷移','重なり'], hint:'下の色を押す',
  desc:'次の画面の前に、<b>色ちがいの紙を2枚、少しずつおくらせて下から上げ、3枚目がそのまま次の画面になる</b>。待たせずに、画面が替わったと分かる。紙・布・本の店に。3枚の色は、うすい方から順にそろえると上品に見える。',
  prompt:'染め紙の工房のサイトで、下の「藍・茜・墨」を押すと、画面が3枚の紙で替わるようにして。うすい色の紙、中くらいの紙、濃い紙の順に、0.12秒ずつおくれて、下から0.85秒で上がる。3枚目は、そのまま次のページにする。紙の上のふちは手すきの紙のように不ぞろいに。途中で別の色を押したら、待たせずに、次の3枚をその上へ重ねて上げる。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Yuji+Syuku&display=swap&text=%E8%97%8D%E8%8C%9C%E5%A2%A8">`,
  html:`
    <div class="ws-pages">
      <article style="--c:#1d3e5c; --pale:#cfdde2"><h5>藍</h5><p>八度染め</p><p>楮の手すき紙<br>62×94cm<br>1枚 1,650円</p></article>
      <article style="--c:#a03129; --pale:#f7d9c8"><h5>茜</h5><p>五度染め</p><p>楮の手すき紙<br>62×94cm<br>1枚 1,980円</p></article>
      <article style="--c:#33383a; --pale:#dcdedb"><h5>墨</h5><p>三度引き</p><p>楮の手すき紙<br>62×94cm<br>1枚 1,430円</p></article>
    </div>
    <nav aria-label="紙の色"><button type="button" aria-current="true">藍</button><button type="button">茜</button><button type="button">墨</button></nav>`,
  css:`
    .fx-washi{ --time:.85s; --over:max(22px, 3.93cqi, 9.57cqb); --sheet:max(560px, 100cqi, 243.5cqb) auto; container-type:size; background:#15191b; color:#eef1ef; }
    .fx-washi .ws-pages{ position:absolute; inset:0 0 46px; overflow:hidden; }

    /* 紙：色（--c）に、JavaScript で作った紙の地（--paper）を重ね、上のふちを切りぬく（--edge）。
       紙の大きさ（--sheet）と、ふちが上へはみ出す長さ（--over）は、箱の幅（cqi）と高さ（cqb）に合わせて大きくなる */
    .fx-washi :is(article, i){ position:absolute; inset:calc(var(--over) * -1) 0 0; background:var(--paper) 0 0 / var(--sheet) var(--c); background-blend-mode:hard-light; mask:var(--edge) 0 0 / var(--sheet); }
    .fx-washi i{ background-position:-190px 0; mask-position:-190px 0; background-blend-mode:soft-light; }

    /* ここが主役：3枚に同じ動きを付け、始まりだけを 0.12秒ずつおくらせる（--late は JavaScript が 0・1・2 と入れる） */
    .fx-washi .ws-up{ animation:fx-washi-up var(--time) calc(var(--late) * .12s) cubic-bezier(.5,.02,.12,1) both; }
    @keyframes fx-washi-up{ from{ transform:translateY(100%); } }

    .fx-washi article{ color:var(--pale); }
    .fx-washi h5{ position:absolute; right:0; top:var(--over); margin:0; font:400 min(63cqi, 82.6cqb)/1 "Yuji Syuku", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fx-washi p{ position:absolute; left:18px; bottom:14px; margin:0; font-size:12.5px; line-height:1.65; }
    .fx-washi h5 + p{ top:calc(var(--over) + 16px); bottom:auto; font-size:15px; font-weight:700; }

    .fx-washi nav{ position:absolute; inset:auto 0 0; display:flex; height:46px; padding:0 6px; }
    .fx-washi button{ min-width:56px; padding:0 12px; border:0; background:none; font:inherit; font-size:15px; text-align:left; color:inherit; cursor:pointer; }
    .fx-washi button[aria-current]{ text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:7px; }
    .fx-washi button:focus-visible{ outline:2px solid #eef1ef; outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fx-washi .ws-up{ animation:none; } }`,
  js:(root) => {
    const box = root.querySelector('.ws-pages'), pages = [...box.children], buttons = [...root.querySelectorAll('button')];
    const TINT = [['#aac3cd', '#55829f'], ['#efb99f', '#cf6248'], ['#c3c7c6', '#777e80']];   // 先に上がる2枚の色
    let shown = 0;
    box.replaceChildren(pages[0].cloneNode(true));

    const go = (to) => {
      if (to === shown) return; shown = to;
      const tint = (c) => { const s = document.createElement('i'); s.style.setProperty('--c', c); return s; }, next = pages[to].cloneNode(true);
      [...box.children].forEach((s) => { s.inert = true; });
      box.append(...[...TINT[to].map(tint), next].map((s, i) => { s.style.setProperty('--late', i); s.classList.add('ws-up'); return s; }));   // 上がっている途中でも、その上に重ねる
      buttons.forEach((b, i) => i === to ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      const clear = () => { while (next.previousSibling) next.previousSibling.remove(); };   // 3枚目が上がり切ったら、下になった紙を片づける
      const last = next.getAnimations()[0]; if (last) last.finished.then(clear).catch(() => {}); else clear();
    };
    buttons.forEach((b, i) => b.addEventListener('click', () => go(i)));

    // 絵：紙の地（paper）と、手すきのふち（edge）。1度だけ描いて使い回す。自分のサイトでは、本物の紙を撮った写真と、切りぬきに替える
    const spot = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return spot(i, y) + (spot(i + 1, y) - spot(i, y)) * u; };
    const rim = (x) => 9 + 5 * noise(x / 23, 1) + 3 * noise(x / 5, 2) + 1.8 * noise(x * 1.1, 3);
    const draw = (type, work) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 840; c.height = 375; g.scale(1.5, 1.5); work(g); return `url(${c.toDataURL(type, .92)})`; };
    // むら：小さな絵に白黒の点をばらまいて、size 倍に引きのばす
    const cloud = (g, size, a) => {
      const c = document.createElement('canvas'), q = c.getContext('2d'), im = q.createImageData(560 / size + 2, 250 / size + 2), p = im.data; c.width = im.width; c.height = im.height;
      for (let i = 0; i < p.length; i += 4){ p[i] = p[i + 1] = p[i + 2] = Math.random() * 255; p[i + 3] = 255; }
      q.putImageData(im, 0, 0); g.globalAlpha = a; g.drawImage(c, 0, 0, c.width * size, c.height * size); g.globalAlpha = 1;
    };
    const kept = window.fxWashi ??= {
      edge:draw('image/png', (g) => { g.beginPath(); g.moveTo(0, 250); for (let x = 0; x <= 560; x += .7) g.lineTo(x, rim(x)); g.lineTo(560, 250); g.fill(); }),
      paper:draw('image/jpeg', (g) => {
        g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, 560, 250); cloud(g, 34, .16); cloud(g, 7, .12); cloud(g, .7, .13);
        for (let x = 0; x < 560; x += .7) for (let k = 0; k < 6; k++){ g.fillStyle = `rgba(255,255,255,${(1 - k / 6) * (.35 + .5 * noise(x * .8, 9))})`; g.fillRect(x, rim(x) + k - .5, .8, 1); }   // ふちは、繊維がうすくて明るい
        for (let n = 0; n < 150; n++){                                           // すきこまれた、長い繊維
          let x = spot(n, 11) * 560, y = spot(n, 12) * 250, turn = spot(n, 13) * 6.3;
          g.strokeStyle = `rgba(255,255,255,${.06 + .16 * spot(n, 15)})`; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y);
          for (let k = 0; k < 14 + 40 * spot(n, 14); k++){ turn += (spot(n, k + 20) - .5) * .5; x += Math.cos(turn) * 2; y += Math.sin(turn) * 2; g.lineTo(x, y); }
          g.stroke();
        }
      }),
    };
    root.style.setProperty('--edge', kept.edge); root.style.setProperty('--paper', kept.paper);
    go(1);   // 見本なので、開いた時に1回だけ替えて見せる
  },
}),

/* ---------- 3. 写真が短冊に割れて、次の写真へ ---------- */
wait({
  cls:'fx-strip', name:'写真が短冊に割れて、次の写真へ', en:'image slice transition (vertical strips)', tags:['写真','切りかえ'], hint:'次へ・前へを押す',
  desc:'写真を縦の短冊に割り、<b>1本おきに上と下へ動かして、次の写真と入れ替える</b>。ただ横へ送るより、1枚ごとの切りかわりが強く残る。建築・ファッション・展覧会の写真に。短冊は6〜10本。多すぎると、目がつかれる。',
  prompt:'建築写真家のサイトで、「次へ」を押すと、写真が8本の縦の短冊に割れて次の写真に替わるようにして。奇数の短冊は上へ、偶数は下へ、次の写真を連れて0.9秒で動く。押した側の端から0.05秒ずつおくらせる。「前へ」では、おくれる順番を逆に。題の字は、写真が半分替わった所で入れ替える。替わる途中で押されたら、すぐ終わらせて次へ。',
  html:`
    <div class="st-frame"><div class="st-photo" role="img"></div></div>
    <div class="st-line"><p aria-live="polite"><b></b><span></span></p><button type="button">前へ</button><button type="button">次へ</button></div>`,
  css:`
    .fx-strip{ --count:8; background:#f4f4f3; color:#141414; font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }
    .fx-strip .st-frame{ position:absolute; inset:0 0 54px; overflow:hidden; background:#141414; }
    .fx-strip .st-photo{ position:absolute; inset:0; background:var(--now) center / cover; }

    /* ここが主役：短冊は、今の写真と次の写真を縦につないだ帯。奇数は上へ、偶数は下へ、1枚ぶん動かす */
    .fx-strip .st-strip{ position:absolute; top:0; bottom:0; overflow:hidden; }
    .fx-strip .st-strip div{ position:absolute; inset:0; }
    .fx-strip .st-strip i{ position:absolute; left:0; width:100%; height:100%; background-repeat:no-repeat; }

    .fx-strip .st-line{ position:absolute; inset:auto 0 0; display:flex; align-items:center; height:54px; padding:0 4px 0 14px; }
    .fx-strip p{ flex:1; min-width:0; margin:0; line-height:1.4; }
    .fx-strip b{ display:block; font-size:16px; font-weight:700; letter-spacing:.01em; }
    .fx-strip span{ font-size:12px; font-variant-numeric:tabular-nums; }
    .fx-strip button{ min-width:48px; height:46px; padding:0 8px; border:0; background:none; color:inherit; font:inherit; font-size:14px; font-weight:700; cursor:pointer; }
    .fx-strip button:focus-visible{ outline:2px solid #141414; outline-offset:-4px; }`,
  js:(root) => {
    const COUNT = 8, frame = root.querySelector('.st-frame'), photo = root.querySelector('.st-photo'), line = root.querySelector('p'), [title, place] = line.children;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let shown = 0, moves = [], turn = 0;

    const put = () => { frame.style.setProperty('--now', PHOTOS[shown].url); photo.setAttribute('aria-label', PHOTOS[shown].alt); frame.querySelectorAll('.st-strip').forEach((s) => s.remove()); };
    const say = () => { title.textContent = PHOTOS[shown].name; place.textContent = `${PHOTOS[shown].place}　${shown + 1}／${PHOTOS.length}`; };
    const go = async (step) => {
      const my = ++turn; moves.forEach((m) => m.cancel()); moves = []; put(); say();
      const to = (shown + step + PHOTOS.length) % PHOTOS.length; await ready[to]; if (my !== turn || !root.isConnected) return;
      put(); shown = to; if (calm){ put(); return say(); }
      frame.style.setProperty('--next', PHOTOS[shown].url);
      const w = frame.clientWidth, h = frame.clientHeight, size = Math.max(w / 560, h / 230), one = Math.ceil(w / COUNT);
      moves = Array.from({ length:COUNT }, (_, i) => {
        const strip = document.createElement('div'), up = i % 2 ? 1 : -1; strip.className = 'st-strip';
        strip.style.cssText = `left:${i * one}px; width:${one + .5}px`;
        // 短冊の中の写真は、全体の写真と同じ大きさで、左へずらして置く
        const piece = (name, top) => `<i style="top:${top}%; background-image:var(${name}); background-size:${560 * size}px ${230 * size}px; background-position:${(w - 560 * size) / 2 - i * one}px ${(h - 230 * size) / 2}px"></i>`;
        strip.innerHTML = `<div>${piece('--now', 0)}${piece('--next', -100 * up)}</div>`;
        frame.append(strip);
        return strip.firstChild.animate([{ transform:'none' }, { transform:`translateY(${up * 100}%)` }], { duration:900, delay:(step > 0 ? COUNT - 1 - i : i) * 50, easing:'cubic-bezier(.7,0,.15,1)', fill:'both' });
      });
      // 題は、写真が半分替わった所で入れ替える
      const fade = (from, to, time) => { const m = line.animate([{ opacity:from }, { opacity:to }], { ...time, fill:'both' }); moves.push(m); return m.finished; };
      fade(1, 0, { duration:200, delay:450 }).then(() => { if (my !== turn) return; say(); fade(0, 1, { duration:350 }); }).catch(() => {});
      Promise.all(moves.slice(0, COUNT).map((m) => m.finished)).then(() => { if (my === turn) put(); }).catch(() => {});
    };
    const [prev, next] = root.querySelectorAll('button');
    prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));

    // 絵：自分のサイトでは、下の PHOTOS の url に、写真の url('…') を書く
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const stairs = (x, y) => {                                                    // らせん階段：中心からの距離を対数にすると、まわるほど小さくなる
      const dx = x - 316, dy = (y - 118) * 1.1, r = Math.hypot(dx, dy) + .01, a = Math.atan2(dy, dx), turn = a / 6.2832, k = Math.log(r / 15) / .5 - turn, ring = Math.floor(k), f = k - ring, deep = soft(-.8, 4.2, ring + turn), sun = .5 + .5 * Math.cos(a + 2.5), s = (((turn + 1 - f * .035) * 26) % 1 + 1) % 1;
      let v = f > .955 ? .9 * (.35 + .65 * sun) : f > .86 ? .07 + .12 * sun + .1 * soft(.95, .86, f) : (.2 + .62 * sun) * (1 - .28 * s) * (1 - .72 * soft(.93, 1, s)) + .2 * soft(.05, 0, s) * sun;
      if (f < .86) v *= (1 - .75 * soft(.3, 0, f) * (1 - .4 * sun)) * (1 - .55 * soft(.68, .86, f) * (1 - sun));
      return v * (.12 + .95 * deep);
    };
    const dome = (x, y) => {                                                      // 天窓のある円い屋根：輪と放射の線で、くぼんだ四角を並べる
      const dx = x - 262, dy = y - 88, R = Math.hypot(dx, dy) / 40, a = Math.atan2(dy, dx), sun = .5 + .5 * Math.cos(a - 1.15); if (R < 1) return .97 - .05 * R;
      const k = Math.log(R) / .33, row = Math.floor(k), f = k - row, s = ((a / 6.2832 + 1) * 28) % 1, u = Math.abs(s - .5) * 2, w = Math.abs(f - .5) * 2, far = Math.max(u, w);
      let v = .18 + .5 * sun * soft(0, 3.6, k) + .16 / R ** 2;
      if (row) for (const e of [.82, .6, .38]) if (far < e) v += far > e - .16 ? (u > w ? (s > .5 ? 1 : -1) * Math.sin(a - 1.15) * .9 : (f > .5 ? -1 : 1) * Math.cos(a - 1.15)) * .16 * (.4 + sun) : -.045;
      return v * (1 + .7 * soft(1.4, .5, Math.hypot((x - 470) / 80, (y - 204) / 46))) * (1 - .35 * soft(2, 8, R) * (1 - sun));
    };
    const hall = (x, y) => {                                                      // 柱廊：目から出した線が、床・壁・柱のどれに先に当たるかを調べる
      const dx = (x - 232) / 200, dy = (112 - y) / 200, lit = (px, pz) => { const t = (2.4 - px) / 1.5, z = (pz - .55 * t + .4) / 2.6; return t < 0 ? 1 : soft(.42, .52 + t * .03, Math.abs(z - Math.round(z)) * 2.6); };
      let best = 60, v = .95; const hit = (t, tone) => { if (t > 0 && t < best){ best = t; v = tone; } };
      if (dy < 0){ const t = -1.5 / dy, px = dx * t, j = Math.min(Math.abs(px / 1.1 - Math.round(px / 1.1)), Math.abs(t / 1.1 - Math.round(t / 1.1))); hit(t, px > 3 ? .97 : (.2 + .7 * lit(px, t)) * (1 - .25 * soft(.02, 0, j))); }
      else { const t = 2.8 / dy; hit(t, Math.abs(t / 2.6 - Math.round(t / 2.6)) < .13 ? .2 : .3 + .1 * soft(-2, 2.4, dx * t)); }
      if (dx < 0) hit(-2.2 / dx, .23);
      for (let n = 1; n < 16; n++){ const oz = n * 2.6 - .4, A = dx * dx + 1, B = dx * 2.4 + oz, D = B * B - A * (5.76 + oz * oz - .1764); if (D < 0) continue; const t = (B - Math.sqrt(D)) / A, py = 1.5 + dy * t, nx = (dx * t - 2.4) / .42; if (py > 0 && py < 4.3) hit(t, .13 + .8 * soft(-.05, .75, (nx * 1.5 - (t - oz) / .42 * .55) / 1.6) + .16 * soft(.2, -1, nx)); }
      return v + (.86 - v) * (1 - Math.exp(-best / 34));
    };
    const PHOTOS = [
      { name:'らせん階段', place:'旧測候所', alt:'上から見おろした、らせん階段', light:stairs },
      { name:'天窓の昼', place:'円い図書館', alt:'まるい天窓のある、格子の天井', light:dome },
      { name:'柱の影', place:'港の柱廊', alt:'柱の影がのびる、まっすぐな廊下', light:hall },
    ];
    // 1枚ずつ順に描く。8ミリ秒ごとに手を空けるので、画面は固まらない。1度描いた写真は、しまっておいて使い回す
    const kept = window.fxStrip ??= [];
    const shoot = async (light) => {
      const d = 1.5, canvas = document.createElement('canvas'), g = canvas.getContext('2d'), image = g.createImageData(560 * d, 230 * d), p = image.data; canvas.width = image.width; canvas.height = image.height;
      for (let j = 0, k = 0, clock = performance.now(); j < canvas.height; j++){
        for (let i = 0; i < canvas.width; i++, k += 4){ const v = 255 * Math.max(0, Math.min(1, light(i / d, j / d))) + Math.random() * 14 - 7; p[k] = v + 1; p[k + 1] = v; p[k + 2] = v - 2; p[k + 3] = 255; }
        if (performance.now() - clock > 8){ await new Promise((go) => setTimeout(go)); clock = performance.now(); }
      }
      g.putImageData(image, 0, 0); return `url(${canvas.toDataURL('image/jpeg', .9)})`;
    };
    const ready = PHOTOS.map(async (p, i) => { p.url = await (kept[i] ??= (i ? kept[i - 1] : Promise.resolve()).then(() => shoot(p.light))); });
    say();
    ready[0].then(() => { if (turn) return; put(); say(); go(1); });   // 見本なので、開いた時に1回だけ替えて見せる
  },
}),

/* ---------- 4. 前の画面が奥へ沈み、次がかぶさる ---------- */
wait({
  cls:'fx-sink', name:'前の画面が奥へ沈み、次がかぶさる', en:'stacked page transition (scale-down & cover)', tags:['画面遷移','奥行き'], hint:'押して開閉する',
  desc:'次の画面が下からかぶさる間に、<b>前の画面は少し小さく、暗くなって奥へ沈む</b>。元の画面が後ろに残っていると分かるので、もどり方に迷わない。一覧から詳しいページへ進む時に。沈める大きさは9割までにとどめる。',
  prompt:'森の宿のサイトで「部屋を見る」を押すと、今の画面が0.92倍に縮んで暗くなり、奥へ沈むようにして。同時に部屋のページを下から0.8秒で上げ、上の端から30px残してかぶせる。「閉じる」かEscキー、残した所を押すと、逆の動きで元にもどる。開いている間は、後ろの画面を押せないように（inert）。',
  source:[['Web Platform Status（inert）', 'https://webstatus.dev/features/inert'], ['MDN inert グローバル属性', 'https://developer.mozilla.org/ja/docs/Web/HTML/Reference/Global_attributes/inert']], checked:SEEN,
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@400&display=swap&text=%E3%81%AA%E3%81%AB%E3%82%82%E3%80%81%E3%81%97%E3%81%84%E6%97%A5%E3%80%82%E5%8C%97%E3%81%AE%E9%96%93">`,
  html:`
    <section class="sk-front">
      <div class="sk-wall" role="img" aria-label="しっくいの壁に落ちた、葉の影"><canvas></canvas><canvas></canvas><canvas></canvas></div>
      <h5>なにも<br>しない日。</h5>
      <button type="button" class="sk-go">部屋を見る</button>
    </section>
    <section class="sk-room" aria-label="北の間" inert>
      <h5>北の間</h5>
      <dl><div><dt>広さ</dt><dd>38平米</dd></div><div><dt>定員</dt><dd>2名</dd></div><div><dt>1泊2食</dt><dd>31,900円</dd></div></dl>
      <svg viewBox="0 0 130 150" aria-hidden="true"></svg>
      <button type="button" class="sk-back">閉じる</button>
    </section>`,
  css:`
    .fx-sink{ --time:.8s; --ease:cubic-bezier(.3,.7,.1,1); background:#0d120d; color:#1f2a1d; }
    .fx-sink section{ position:absolute; inset:0; overflow:hidden; }

    /* ここが主役：前の画面は縮んで暗くなり、次の画面は下から上がる。2つを、同じ時間・同じ緩急で動かす */
    .fx-sink .sk-front{ background:#c5cab4; transform-origin:50% 0; transition:scale var(--time) var(--ease), translate var(--time) var(--ease), border-radius var(--time) var(--ease); }
    .fx-sink .sk-front::after{ content:""; position:absolute; inset:0; background:#0d120d; opacity:0; transition:opacity var(--time) var(--ease); pointer-events:none; }
    .fx-sink .sk-room{ top:30px; background:#1c2a1d; color:#dfe6cf; translate:0 101%; visibility:hidden; transition:translate var(--time) var(--ease), visibility 0s var(--time); }
    .fx-sink.sk-open .sk-front{ scale:.92; translate:0 9px; border-radius:6px; }
    .fx-sink.sk-open .sk-front::after{ opacity:.5; }
    .fx-sink.sk-open .sk-room{ translate:0 0; visibility:visible; transition-delay:0s; }

    .fx-sink canvas{ position:absolute; inset:0; width:100%; height:100%; }
    .fx-sink canvas:nth-child(2){ filter:blur(8px); }
    .fx-sink canvas:nth-child(3){ filter:blur(2.4px); }   /* 壁に近い枝ほど、はっきり */
    .fx-sink h5{ margin:0; font:400 clamp(48px, 17cqi, 68px)/1.12 "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.04em; }
    .fx-sink .sk-front h5{ position:absolute; left:15px; bottom:56px; }
    .fx-sink button{ min-height:44px; border:0; background:none; color:inherit; font:inherit; font-size:14px; cursor:pointer; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:7px; }
    .fx-sink .sk-go{ position:absolute; left:8px; bottom:8px; padding:0 12px; }
    .fx-sink button:focus-visible{ outline:2px solid currentColor; outline-offset:-4px; }

    .fx-sink .sk-room h5{ position:absolute; left:16px; top:13px; font-size:42px; }
    .fx-sink dl{ position:absolute; left:18px; bottom:14px; width:min(43%, 190px); margin:0; font-size:13px; line-height:1.4; }
    .fx-sink dl div{ display:flex; justify-content:space-between; padding:7px 0 6px; border-top:1px solid rgb(223 230 207 / .28); }
    .fx-sink dd{ margin:0; font-variant-numeric:tabular-nums; }
    .fx-sink svg{ position:absolute; right:clamp(16px, 6cqi, 40px); bottom:14px; height:134px; fill:none; stroke:#dfe6cf; stroke-width:1; }
    .fx-sink .sk-back{ position:absolute; right:8px; top:4px; padding:0 12px; }
    @media (prefers-reduced-motion:reduce){ .fx-sink :is(.sk-front, .sk-room), .fx-sink .sk-front::after{ transition:none; } }`,
  js:(root) => {
    const front = root.querySelector('.sk-front'), room = root.querySelector('.sk-room'), go = root.querySelector('.sk-go'), back = root.querySelector('.sk-back');
    const open = (on, focus = true) => {
      if (on === root.classList.contains('sk-open')) return;
      root.classList.toggle('sk-open', on);
      front.inert = on; room.inert = !on;
      if (focus) (on ? back : go).focus({ preventScroll:true });
    };
    go.addEventListener('click', () => open(true));
    back.addEventListener('click', () => open(false));
    root.addEventListener('click', (e) => { if (e.target === root) open(false); });   // 上に残した所（inert の画面を押すと、外がわの箱に届く）
    const key = (e) => { if (e.key === 'Escape') open(false, root.contains(document.activeElement)); };   // キーの位置が画面の外にある時は、動かさない
    document.addEventListener('keydown', key);

    // 間取り図：線の太さを1つにそろえる。畳の目は、細い線をならべる
    const mat = Array.from({ length:26 }, (_, i) => `M${8 + i * 2.6} 62v56`).join('');
    root.querySelector('svg').innerHTML = `<path d="M4 4h122v142H4zM8 8h114v134H8zM8 58h70V8M78 58h44M78 58v84M8 122h70M78 100h44M90 58v-6h22v6M98 8v-4M20 142v4M58 142v4"/><path opacity=".42" d="${mat}"/><path d="M8 62h70M8 118h70M43 62v28M8 90h70M60 90v28"/><path opacity=".7" d="M88 108h24v26H88zM92 112h16v18H92zM18 16h22v34H18zM48 16h22v34H48zM18 24h22M48 24h22"/>`;

    // 見本なので、開いた時に1回だけ、部屋のページを出して見せる
    root.animate([], matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 900).finished.then(() => open(true, false)).catch(() => {});

    // 絵：しっくいの壁と、葉の影。自分のサイトでは、.sk-wall を1枚の写真（<img>）に替える
    const w = root.clientWidth * 230 / (root.clientHeight || 230), [wall, far, near] = [...root.querySelectorAll('canvas')].map((c, i) => { const d = i ? 1 : 1.5, g = c.getContext('2d'); c.width = w * d; c.height = 230 * d; g.scale(d, d); return g; });   // ぼかす2枚は、あらくてよい
    const light = wall.createLinearGradient(0, 0, w, 230); light.addColorStop(0, '#dfe1cc'); light.addColorStop(1, '#a9b096'); wall.fillStyle = light; wall.fillRect(0, 0, w, 230);
    const spot = (n) => { const s = Math.sin(n * 127.1 + 3) * 43758.5453; return s - Math.floor(s); };
    const leaf = (g, x, y, a, size, fat) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(size * .25, -fat, size * .7, -fat * .9, size, 0); g.bezierCurveTo(size * .7, fat * .75, size * .25, fat, 0, 0); g.fill(); g.restore(); };
    const branch = (g, x, y, a, bend, count, size, color) => {
      g.fillStyle = g.strokeStyle = color; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y);
      const P = []; for (let i = 0; i < count; i++){ a += bend + (spot(i + x) - .5) * .16; x += Math.cos(a) * size * .22; y += Math.sin(a) * size * .22; g.lineTo(x, y); P.push([x, y, a]); } g.stroke();
      P.forEach(([px, py, pa], i) => [-1, 1].forEach((side) => { const q = spot(i * 2 + side + y), s = size * (1 - i / count * .55) * (.6 + .6 * q); if (q > .12) leaf(g, px, py, pa + side * (.5 + .7 * spot(i + side * 9)), s, s * (.1 + .13 * spot(i * 3 + side))); }));
    };
    branch(far, w * .46, -26, .9, .04, 12, 92, 'rgba(66,80,54,.5)'); branch(far, w + 40, 130, 3.3, -.02, 12, 96, 'rgba(66,80,54,.5)');
    branch(near, w + 12, -8, 2.5, .03, 17, 62, 'rgba(58,72,48,.62)'); branch(near, w + 16, 120, 3.0, .045, 11, 56, 'rgba(58,72,48,.55)');
    const sand = document.createElement('canvas'), q = sand.getContext('2d'), grain = q.createImageData(160, 160);                      // しっくいの砂つぶ：小さな1枚を、並べて重ねる
    for (let i = 0; i < grain.data.length; i += 4) grain.data.set([0, 0, 0, Math.random() * 26], i);
    sand.width = sand.height = 160; q.putImageData(grain, 0, 0); wall.scale(1 / 1.5, 1 / 1.5); wall.fillStyle = wall.createPattern(sand, 'repeat'); wall.fillRect(0, 0, w * 1.5, 345);
    return () => document.removeEventListener('keydown', key);
  },
}),

/* ---------- 5. しぼりが閉じて、開く ---------- */
wait({
  cls:'fx-iris', name:'しぼりが閉じて、開く（アイリス）', en:'camera iris transition (aperture blades)', tags:['写真','切りかえ'], hint:'シャッターを押す',
  desc:'カメラのしぼりと同じ<b>9枚の羽根が、回りながら中心へ閉じ、開くと次の写真に替わる</b>。撮った瞬間のような切れ味が出る。写真・映像・レンズのサイトに。閉じ切った一瞬に中身を入れ替えるので、写真どうしが混ざらない。',
  prompt:'レンズの店で「シャッターを切る」を押すと、羽根9枚が回りながら0.45秒で中心へ閉じ、写真を入れ替えて、0.7秒で開くようにして。羽根は1枚ずつ40度回した、金属の黒いくさび形（clip-path）。閉じるほど回して、本物のしぼりの動きに。題と、しぼりの数字も一緒に替える。動く間に押されたら、1回だけ1.5倍の速さで続けて切る。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400&display=swap&text=%2F0123456789.f">`,
  html:`
    <div class="ir-view"><canvas role="img"></canvas><canvas role="img"></canvas><canvas role="img"></canvas><div class="ir-blades"></div></div>
    <p class="ir-stop" aria-live="polite"><b></b><span></span></p>
    <button type="button" aria-label="シャッターを切る"></button>`,
  css:`
    .fx-iris{ --close:.45s; --open:.7s; --far:max(460px, 80cqmax); container-type:size; background:#0b0c0e; color:#f3f1ec; }
    .fx-iris .ir-view{ position:absolute; inset:0; overflow:hidden; }
    .fx-iris canvas{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; visibility:hidden; }
    .fx-iris canvas.ir-on{ visibility:visible; }

    /* ここが主役：羽根1枚は、とがった先が中心にある、40度と少しのくさび形（となりと重ねて、すき間をなくす）。9枚を40度ずつ回して並べ、
       開いている時は外へずらしておく。閉じる時は、回しながら中心へもどす（JavaScript） */
    .fx-iris .ir-blades{ position:absolute; left:50%; top:46%; }
    .fx-iris .ir-blades i{ position:absolute; left:0; top:0; width:max(760px, 100cqmax); height:max(640px, 84.2cqmax); transform-origin:0 0; transform:rotate(calc(var(--n) * 40deg)) translate(calc(var(--far) * .342), calc(var(--far) * -.94));
      clip-path:polygon(0 0, 100% 0, 100% 100%, 95% 100%); background:radial-gradient(circle at 0 0, rgb(255 255 255 / .16), #0000 210px), repeating-radial-gradient(circle at 120px -260px, #0000 0 2px, rgb(255 255 255 / .035) 2px 3px), linear-gradient(calc(110deg - var(--n) * 40deg), #0f1114, #3b4047 34%, #15171a 62%, #2b2f35); }
    .fx-iris .ir-blades i::after{ content:""; position:absolute; inset:0; background:linear-gradient(rgb(255 255 255 / .5) 0 1px, rgb(255 255 255 / .1) 1px 2px, #0000 9px); }

    .fx-iris::after{ content:""; position:absolute; inset:56% 0 0; background:linear-gradient(#0b0c0e00, #0b0c0ecc 76%); pointer-events:none; }
    .fx-iris .ir-stop{ position:absolute; z-index:1; left:16px; bottom:13px; margin:0; }
    .fx-iris b{ display:block; font:400 52px/1 "Barlow Condensed", "Arial Narrow", sans-serif; letter-spacing:-.01em; }
    .fx-iris .ir-stop span{ font-size:12.5px; line-height:1.5; }
    .fx-iris button{ position:absolute; z-index:1; right:16px; bottom:16px; width:54px; height:54px; padding:0; border:1px solid #f3f1ec; border-radius:50%; background:#f3f1ec content-box; box-shadow:inset 0 0 0 5px #0b0c0e; cursor:pointer; transition:scale .15s; }
    .fx-iris button:active{ scale:.9; }
    .fx-iris button:focus-visible{ outline:2px solid #f3f1ec; outline-offset:3px; }
    @media (prefers-reduced-motion:reduce){ .fx-iris button{ transition:none; } }`,
  js:(root) => {
    const photos = [...root.querySelectorAll('canvas')], blades = root.querySelector('.ir-blades'), stop = root.querySelector('b'), title = root.querySelector('.ir-stop span'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SHOTS = [['f/1.4', '港の夜', '港の夜の灯りが、まるくぼけた写真'], ['f/2.8', 'ろうそくの火', '暗い部屋で燃える、ろうそくの火'], ['f/8', 'わた毛、7時10分', '朝の光の中の、たんぽぽのわた毛']];
    blades.innerHTML = Array.from({ length:9 }, (_, n) => `<i style="--n:${n}"></i>`).join('');
    photos.forEach((p, i) => p.setAttribute('aria-label', SHOTS[i][2]));
    let shown = 0, left = 0, busy = false;

    const put = (i) => { shown = i; photos.forEach((p, k) => p.classList.toggle('ir-on', k === i)); [stop.textContent, title.textContent] = SHOTS[i]; };
    // 羽根の位置：out＝開き（中心から先までの長さ）、twist＝回した角度。先を70度の向きへずらすと、となりの羽根とすき間なくつながり、穴が九角形になる。
    // 先は、中心を少し（5px）行きすぎた所まで入れて、閉じ切った時に、まん中の穴を残さない
    const at = (n, out, twist) => `rotate(${n * 40 + twist}deg) translate(${out * .342 - 5}px, ${out * -.94 - 2}px)`;
    const turn = (from, to, time) => Promise.all([...blades.children].map((b, n) => b.animate([{ transform:at(n, ...from) }, { transform:at(n, ...to) }], { ...time, fill:'forwards' }).finished));
    const wide = () => Math.hypot(root.clientWidth / 2, root.clientHeight * .54) * 1.07 + 6;   // 羽根が画面から出切る長さ
    const fire = async () => {
      left = Math.min(left + 1, busy ? 1 : 2); if (busy) return; busy = true;
      for (let rate = 1; left && root.isConnected; rate = 1.5){                      // rate＝続けて切る時の速さ
        const next = (shown + 1) % photos.length; left--; await ready[next];
        if (!calm) await turn([wide(), -46], [0, 0], { duration:450 / rate, easing:'cubic-bezier(.6,0,.4,1)' });
        put(next);
        if (!calm) await turn([0, 0], [wide(), -46], { duration:700 / rate, delay:70, easing:'cubic-bezier(.4,0,.1,1)' });
      }
      busy = false;
    };
    root.querySelector('button').addEventListener('click', fire);

    // 絵：自分のサイトでは、3枚の canvas を写真（<img>）に替える
    const W = 520, H = 230, D = 1.5, spot = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const wash = (g, stops, x1 = 0, y1 = H) => { const f = g.createLinearGradient(0, 0, x1, y1); stops.forEach(([at, color]) => f.addColorStop(at, color)); g.fillStyle = f; g.fillRect(0, 0, W, H); };
    const glow = (g, x, y, r, inner, flat = 1) => { g.save(); g.translate(x, y); g.scale(1, flat); const f = g.createRadialGradient(0, 0, 0, 0, 0, r); f.addColorStop(0, inner); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
    const port = (g) => {                                         // 港の夜：ピントの外の灯りは、ふちが少し明るい円になる
      wash(g, [[0, '#101b2e'], [.44, '#33374f'], [.56, '#7a5550'], [.6, '#1b2136'], [1, '#080c16']]); g.globalCompositeOperation = 'lighter';
      const LAMP = ['255,176,92', '255,214,150', '255,112,70', '150,205,212', '255,240,214'];
      for (let i = 0; i < 92; i++){
        const far = spot(i, 1), x = spot(i, 4) * W, y = 128 - spot(i, 2) ** 2 * 74, r = 5 + 17 * (1 - far) ** 1.6, c = LAMP[Math.floor(spot(i, 3) * 5)], a = .12 + .42 * spot(i, 5) ** 2;
        const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(${c},${a * .72})`); f.addColorStop(.82, `rgba(${c},${a * .86})`); f.addColorStop(.94, `rgba(${c},${a * 1.4})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - r, y - r, r * 2, r * 2);
        glow(g, x, 142 + (128 - y) * .8 + r, r * 1.15, `rgba(${c},${a * .5})`, 3.4);       // 水にうつって、縦にのびた灯り
      }
    };
    const candle = (g) => {                                       // ろうそく：外から、だいだい・黄・白へ。根元だけ青い
      const x = 260; wash(g, [[0, '#0b0809'], [1, '#120b09']]); g.globalCompositeOperation = 'lighter'; glow(g, x, 92, 210, 'rgba(158,66,20,.62)'); glow(g, x, 92, 80, 'rgba(210,104,34,.35)'); g.globalCompositeOperation = 'source-over';
      const wax = g.createLinearGradient(0, 146, 0, 226), side = g.createLinearGradient(x - 26, 0, x + 26, 0); wax.addColorStop(0, '#ffc985'); wax.addColorStop(1, '#4a2210'); side.addColorStop(0, 'rgba(20,8,4,.75)'); side.addColorStop(.4, 'rgba(20,8,4,0)'); side.addColorStop(1, 'rgba(20,8,4,.7)');
      [wax, side].forEach((f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, 149, 26, 4, 0, Math.PI, 0); g.lineTo(x + 26, 230); g.lineTo(x - 26, 230); g.fill(); });
      const w = 60 * D, h = 120 * D, im = g.getImageData((x - 30) * D, 30 * D, w, h), p = im.data, soft = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, over = (k, c, t) => c.forEach((v, i) => { p[k + i] += (v - p[k + i]) * t; });
      for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4){
        const t = (116 - j / D) / 108; if (t > 1 || t < -.03) continue;
        const thick = 15 * Math.max(0, Math.sin(Math.PI * Math.max(0, (t + .03) / 1.03) ** .62)) ** 1.25 + .01, e = Math.abs(i / D - 30 - 5 * Math.sin(t * 2.4) * t) / thick, body = soft(1.15, .45, e);
        over(k, [255, 146, 42], body * soft(-.03, .12, t)); over(k, [255, 238, 184], soft(.88, .1, e) * soft(.12, .4, t) * soft(1.04, .55, t)); over(k, [60, 84, 190], .6 * body * soft(.17, .02, t));
      }
      g.putImageData(im, (x - 30) * D, 30 * D); g.strokeStyle = '#2a140b'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 147); g.quadraticCurveTo(x + 1, 137, x + 3, 131); g.stroke();
    };
    const seed = (g) => {                                         // わた毛：球の上に種を散らし、1本ずつ、細い毛を開かせる
      const cx = 262, cy = 98, R = 82; wash(g, [[0, '#7d8c5a'], [.5, '#4d6243'], [1, '#22352c']], W * .4, H); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 16; i++) glow(g, spot(i, 31) * W, spot(i, 32) * 150, 24 + 60 * spot(i, 33), `rgba(226,214,140,${.06 + .16 * spot(i, 34)})`);
      g.globalCompositeOperation = 'source-over'; g.lineCap = 'round'; g.strokeStyle = '#8d9464'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + 2, 170, cx - 12, 240); g.stroke();
      const seeds = Array.from({ length:150 }, (_, i) => { const z = 1 - 2 * (i + .5) / 150, r = Math.sqrt(1 - z * z), a = i * 2.39996; return [Math.cos(a) * r, Math.sin(a) * r, z]; }).filter(([x, y]) => !(x > .35 && y < -.45)).sort((a, b) => a[2] - b[2]);
      seeds.forEach(([x, y, z], i) => {
        const near = (z + 1) / 2, tx = cx + x * R * .7, ty = cy + y * R * .7, a = Math.atan2(y, x), side = Math.hypot(x, y);
        g.strokeStyle = `rgba(236,232,206,${.1 + .3 * near})`; g.lineWidth = .7; g.beginPath(); g.moveTo(cx + x * 9, cy + y * 9); g.lineTo(tx, ty); g.stroke();
        g.strokeStyle = `rgba(255,253,240,${.13 + .42 * near})`; g.lineWidth = .45 + .3 * near; g.beginPath();
        for (let k = 0; k < 22; k++){ const q = k / 22 * 6.2832 + i, u = Math.cos(q) * 17, v = Math.sin(q) * 17 * (1 - side * .72), out = 13 * side, ex = out + v * .5, ey = u; g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * ex * .3 - Math.sin(a) * ey * .55, ty + Math.sin(a) * ex * .3 + Math.cos(a) * ey * .55, tx + Math.cos(a) * ex - Math.sin(a) * ey, ty + Math.sin(a) * ex + Math.cos(a) * ey); }
        g.stroke();
      });
      glow(g, cx, cy, 13, 'rgba(72,60,34,.95)');
    };
    // フィルムの粒：小さな1枚を、並べて重ねる
    const sand = (g) => { const c = document.createElement('canvas'), q = c.getContext('2d'), im = q.createImageData(200, 200); for (let i = 0; i < im.data.length; i += 4){ const v = Math.random() < .5 ? 0 : 255; im.data.set([v, v, v, Math.random() * 15], i); } c.width = c.height = 200; q.putImageData(im, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(c, 'repeat'); g.fillRect(0, 0, W * D, H * D); };
    // 1枚ずつ、手を空けながら順に描く。1度描いた写真は、しまっておいて使い回す
    const kept = window.fxIris ??= [];
    const ready = [port, candle, seed].map(async (work, i) => {
      const made = await (kept[i] ??= (async () => { if (i) await kept[i - 1]; await new Promise((go) => setTimeout(go)); const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W * D; c.height = H * D; g.scale(D, D); work(g); g.globalCompositeOperation = 'source-over'; sand(g); return c; })());
      photos[i].width = made.width; photos[i].height = made.height; photos[i].getContext('2d').drawImage(made, 0, 0);
    });
    put(0); ready[0].then(fire);   // 見本なので、開いた時に1回だけ切って見せる
  },
}),

/* ---------- 6. 細い線がのびて、輪になる待ち ---------- */
wait({
  cls:'fx-ring', name:'細い線がのびて、輪になる待ち', en:'line-to-circle loader (stroke-dashoffset)', tags:['待ち時間','SVG'], hint:'できるまで待つ',
  desc:'横から来た<b>1本の細い線が、くるりと曲がって輪になり、また1本にもどる</b>。くるくる回る印より静かで、店の品物の形に合わせられる。指輪・時計・器の店の待ち時間に。終わったら、その輪を本物の写真へつなぐと忘れにくい。',
  prompt:'指輪の工房で、注文を待つ間の印を作って。1本の細い線が左から来て輪になり、少し止まって、右へほどけて出ていく動きを3.2秒でくり返す。SVGの1本の道（横線・円・横線）に stroke-dashoffset を使う。用意ができたら、輪になった所で止め、0.8秒で同じ大きさの指輪の写真に替えて「できました」と伝えて。',
  html:`
    <canvas role="img" aria-label="台に立つ、金の指輪"></canvas>
    <svg viewBox="0 0 640 230" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path pathLength="1000" d="M-120 142H320A57 57 0 1 0 319.9 142H760"/></svg>
    <p role="status" tabindex="-1"></p>
    <button type="button">もう1つ、たのむ</button>`,
  css:`
    .fx-ring{ --line:#7a4a34; background:#e5dee2; color:#3a2430; }

    /* ここが主役：線の長さ（289.2）を、輪の1周と同じにする。始まりの位置（offset）を動かすと、線が道をすべって、輪を通る */
    .fx-ring path{ fill:none; stroke:var(--line); stroke-width:1.25; stroke-dasharray:289.2 1200; stroke-dashoffset:-180; }
    .fx-ring svg, .fx-ring canvas{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }

    .fx-ring canvas{ opacity:0; }
    .fx-ring.rg-done canvas{ opacity:1; transition:opacity .8s; }
    .fx-ring.rg-done svg{ opacity:0; transition:opacity .5s .4s; }
    .fx-ring p{ position:absolute; left:16px; bottom:14px; margin:0; font-size:13px; line-height:1.6; }
    .fx-ring p b{ display:block; font:400 26px/1.3 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }
    .fx-ring button{ position:absolute; right:6px; bottom:6px; min-height:44px; padding:0 10px; border:0; background:none; color:inherit; font:inherit; font-size:13px; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; cursor:pointer; visibility:hidden; }
    .fx-ring.rg-done button{ visibility:visible; }
    .fx-ring button:focus-visible{ outline:2px solid var(--line); outline-offset:-4px; }
    .fx-ring p:focus-visible{ outline:0; }   /* 読み上げのために選ぶだけの字なので、枠は出さない */
    @media (prefers-reduced-motion:reduce){ .fx-ring.rg-done :is(canvas, svg){ transition:none; } }`,
  js:(root) => {
    const path = root.querySelector('path'), say = root.querySelector('p'), button = root.querySelector('button'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const LOOP = 3200;
    let run = null;
    // 道の上の位置：150＝左の外、-355.4＝ちょうど輪、-900＝右の外
    const frames = [
      { strokeDashoffset:150, easing:'cubic-bezier(.3,0,.1,1)' },
      { offset:.46, strokeDashoffset:-355.4 },
      { offset:.6, strokeDashoffset:-355.4, easing:'cubic-bezier(.8,0,.7,1)' },
      { strokeDashoffset:-900 },
    ];
    // 用意ができたら呼ぶ。次に輪になった所（くり返しの半分）で終わらせて、写真に替える
    const ready = () => {
      const turns = run.currentTime / LOOP;
      run.effect.updateTiming({ iterations:Math.ceil(turns - .5) + .5 });
      run.finished.then(done).catch(() => {});
    };
    const done = () => { const here = document.activeElement === say; root.classList.add('rg-done'); say.innerHTML = '<b>できました</b>お渡しは 3月7日（日）'; if (here) button.focus({ preventScroll:true }); };
    const start = () => {
      root.classList.remove('rg-done'); say.innerHTML = '<b>彫っています</b>内がわに、おふたりの名前を';
      if (run) run.cancel();
      run = path.animate(calm ? { strokeDashoffset:[-355.4, -355.4] } : frames, { duration:LOOP, iterations:Infinity, fill:'both' });
      say.animate([], 4000).finished.then(ready).catch(() => {});   // 見本なので、4秒で用意ができたことにする
    };
    button.addEventListener('click', () => { start(); say.focus({ preventScroll:true }); });   // 押したボタンが消えるので、キーの位置を字へ移す。できたら、ボタンへもどす

    // 絵：金の指輪。輪の太さの中の、面の向きから、映りこむ明るさを決める。自分のサイトでは写真（<img>）に替える
    const canvas = root.querySelector('canvas'), g = canvas.getContext('2d'); canvas.width = 1280; canvas.height = 460; g.scale(2, 2);
    const fill = (f, stops) => { stops.forEach(([at, color]) => f.addColorStop(at, color)); g.fillStyle = f; g.fillRect(-640, -2300, 1280, 4600); };
    fill(g.createLinearGradient(273, -71, 364, 232), [[0, '#eee8eb'], [1, '#d4cad0']]); fill(g.createLinearGradient(0, 137, 0, 225), [[0, '#c4b8c100'], [1, '#c4b8c188']]);
    [[344, 152, 130, .09, '106,80,94', .62], [320, 147.6, 24, .2, '64,42,54', .8]].forEach(([x, y, r, flat, c, a]) => {                            // 台に落ちた影：広くうすいのと、せまく濃いの
      g.save(); g.translate(x, y); g.scale(1, flat); fill(g.createRadialGradient(0, 0, 0, 0, 0, r), [[0, `rgba(${c},${a})`], [.35, `rgba(${c},${a * .62})`], [.7, `rgba(${c},${a * .16})`], [1, `rgba(${c},0)`]]); g.restore();
    });
    const ring = document.createElement('canvas'), q = ring.getContext('2d'), image = q.createImageData(256, 256), p = image.data; ring.width = ring.height = 256;
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, bell = (x, w) => Math.exp(-((x / w) ** 2)), COLOR = [[72, 206, 255], [38, 146, 244], [26, 96, 224]];
    for (let j = 0, k = 0; j < 256; j++) for (let i = 0; i < 256; i++, k += 4){
      const x = i / 2 - 64, y = j / 2 - 64, r = Math.hypot(x, y), t = (r - 57) / 5.2; if (Math.abs(t) > 1.1) continue;
      const z = Math.sqrt(Math.max(0, 1 - t * t)), side = 2 * z * x / r * t, up = -2 * z * y / r * t;          // 映りこむ景色の向き
      const v = .32 + .42 * soft(-.3, .9, up) + .9 * bell(up - .55, .16) + .55 * bell(side + .72, .12) - .42 * bell(up + .1, .16), u = Math.max(0, Math.min(1, v < .5 ? v / .5 : (v - .5) / .6));
      COLOR.forEach(([a, b, c], n) => { p[k + n] = v < .5 ? a + (b - a) * u : b + (c - b) * u; }); p[k + 3] = 255 * soft(1.08, .9, Math.abs(t));
    }
    q.putImageData(image, 0, 0); g.drawImage(ring, 256, 21, 128, 128);
    start();
    return () => run.cancel();
  },
}),
] });

/* ==================== レイアウト ==================== */
WD.add('layout', { title:'雑誌のように組む', note:'枠や箱を使わず、字の大きさ・余白・線・写真の置き方だけで画面を組む型です。小さな枠の中でも、大きい画面と同じ比率で並べてあります。', items:[

/* ---------- 7. 四辺に字を置いた画面 ---------- */
WD.item({
  cls:'fx-edges', name:'四辺に字を置いた画面（フレーム型）', en:'frame layout (text on four edges)', tags:['最初の画面','縦書き'], hint:'四辺の時刻を押す',
  desc:'まん中を写真のためにあけ、<b>字は上下左右の端に1つずつ、額ぶちのように置く</b>。メニューが絵をじゃましない。美術館・宿・写真家の入口に。左右の字は縦書きにすれば、スマホの細い画面でも四辺のまま使える。',
  prompt:'海辺の美術館の最初の画面を、フレーム型で作って。写真を全面に敷き、上に「昼」、左に「朝」、右に「夕」、下に「夜」と時刻を、端から14pxの所に1つずつ置く。左右は縦書き。どれもボタンにして、押した時刻の写真に0.8秒でとけ替え、選んだ字だけ大きくする。字の色は、写真の明るさに合わせて替えて。',
  html:`
    <div class="ed-sea" role="img" aria-label="朝の海が見える、アーチの口の部屋"><canvas></canvas><canvas></canvas><canvas></canvas><canvas></canvas></div>
    <button type="button" class="ed-west" aria-pressed="true"><b>朝</b><span>6:40</span></button>
    <button type="button" class="ed-north" aria-pressed="false"><b>昼</b><span>11:50</span></button>
    <button type="button" class="ed-east" aria-pressed="false"><b>夕</b><span>17:20</span></button>
    <button type="button" class="ed-south" aria-pressed="false"><b>夜</b><span>20:10</span></button>
    <p>海の部屋</p>`,
  css:`
    .fx-edges{ --fade:.8s; background:#a9a9bb; color:#1c1a26; transition:color var(--fade); }
    .fx-edges.ed-late{ background:#5c3230; color:#fbf1e6; }
    .fx-edges :is(.ed-sea, canvas){ position:absolute; inset:0; width:100%; height:100%; }
    .fx-edges canvas{ object-fit:cover; opacity:0; transition:opacity var(--fade) ease; }
    .fx-edges canvas.ed-on{ opacity:1; }
    .fx-edges .ed-sea::after{ content:""; position:absolute; inset:70% 0 0; background:linear-gradient(#0000, rgb(20 12 20 / .55) 45%); opacity:0; transition:opacity var(--fade); }   /* 夕と夜は、下の字のために足もとを暗くする */
    .fx-edges.ed-late .ed-sea::after{ opacity:1; }

    /* ここが主役：四辺のまん中に、1つずつ。左と右は縦書きにして、辺に沿わせる */
    .fx-edges button{ position:absolute; display:flex; align-items:center; gap:7px; min-width:52px; min-height:44px; padding:0 8px; border:0; background:none; color:inherit; font:inherit; cursor:pointer; white-space:nowrap; }
    .fx-edges .ed-north{ top:3px; left:50%; translate:-50% 0; }
    .fx-edges .ed-south{ bottom:0; left:50%; translate:-50% 0; }
    .fx-edges :is(.ed-west, .ed-east){ top:50%; translate:0 -50%; writing-mode:vertical-rl; min-height:96px; padding:8px 0; }
    .fx-edges .ed-west{ left:2px; } .fx-edges .ed-east{ right:2px; }

    .fx-edges b{ font:400 34px/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; scale:.5; margin:-8px; transition:scale .5s cubic-bezier(.2,.7,.1,1), margin .5s cubic-bezier(.2,.7,.1,1); }
    .fx-edges [aria-pressed="true"] b{ scale:1; margin:0; }
    .fx-edges button span{ font-size:12.5px; font-weight:500; letter-spacing:.04em; font-variant-numeric:tabular-nums; }
    .fx-edges button:focus-visible{ outline:2px solid currentColor; outline-offset:-3px; }
    .fx-edges p{ position:absolute; left:16px; top:13px; margin:0; font-size:12.5px; font-weight:500; line-height:1.5; }
    @media (prefers-reduced-motion:reduce){ .fx-edges, .fx-edges .ed-sea::after, .fx-edges :is(canvas, b){ transition:none; } }`,
  js:(root) => {
    const buttons = [...root.querySelectorAll('button')], photos = [...root.querySelectorAll('canvas')], sea = root.querySelector('.ed-sea');
    let now = -1;
    const pick = async (n) => {
      now = n; buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
      await ready[n]; if (now !== n) return;                              // 写真の用意ができてから、とけ替える
      photos.forEach((p, i) => p.classList.toggle('ed-on', i === n));
      root.classList.toggle('ed-late', n > 1); sea.setAttribute('aria-label', LIGHT[n].alt);
    };
    buttons.forEach((b, n) => b.addEventListener('click', () => pick(n)));

    // 絵：アーチの口がある部屋。目から出した線が、壁・床・海のどこに当たるかを1点ずつ調べる。自分のサイトでは、4枚の写真に替える
    // sun＝日の来る向き、wall＝壁の左右、floor＝床、glow＝口のまわりの明るみ、light＝床の光、jamb＝口の内がわ、sky＝下と上、sea＝遠くと近く、disc＝日や月の場所と色
    const LIGHT = [
      { alt:'朝の海が見える、アーチの口の部屋。右の床に、うすい金色の日がさす', sun:[-1.1, 1.05, 1.5], power:.95, floor:[128, 130, 146], wall:[[180, 181, 195], [148, 151, 169]], glow:[238, 208, 188], light:[255, 226, 188], jamb:[[230, 203, 188], [128, 130, 150]], sky:[[250, 226, 200], [140, 178, 200]], sea:[[150, 184, 192], [40, 92, 112]], disc:[.22, .05, [255, 244, 214]] },
      { alt:'昼の青い海が見える、白い部屋。窓の真下に、まぶしい日だまり', sun:[.25, 2.6, 1.3], power:.95, floor:[158, 150, 138], wall:[[226, 219, 206], [204, 196, 184]], glow:[255, 242, 218], light:[255, 251, 240], jamb:[[238, 229, 212], [210, 203, 190]], sky:[[206, 226, 230], [70, 138, 178]], sea:[[90, 164, 178], [14, 96, 124]] },
      { alt:'夕日が海にうつる、れんが色にそまった部屋', sun:[1.25, .72, 1.5], power:.95, floor:[82, 44, 48], wall:[[138, 66, 60], [168, 88, 66]], glow:[250, 158, 100], light:[255, 178, 104], jamb:[[108, 48, 52], [255, 176, 116]], sky:[[255, 190, 122], [92, 92, 128]], sea:[[214, 142, 112], [44, 52, 82]], disc:[-.1, .02, [255, 240, 190]] },
      { alt:'月の出た海が見える、暗い青の部屋', sun:[-.5, 1.5, 1.5], power:.5, floor:[24, 32, 46], wall:[[36, 48, 66], [28, 38, 54]], glow:[70, 94, 120], light:[150, 178, 200], jamb:[[76, 98, 122], [26, 34, 50]], sky:[[62, 88, 112], [12, 22, 40]], sea:[[50, 78, 100], [8, 18, 32]], disc:[.06, .17, [236, 240, 232]] },
    ];
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t))), bell = (x) => Math.exp(-x * x);
    const spot = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = soft(0, 1, x - i), v = soft(0, 1, y - j), top = spot(i, j) + (spot(i + 1, j) - spot(i, j)) * u; return top + (spot(i, j + 1) + (spot(i + 1, j + 1) - spot(i, j + 1)) * u - top) * v; };
    const arch = (x, y) => y > .55 ? Math.hypot(x, y - .55) - .95 : Math.abs(x) - .95;   // 口のふちまで。中はマイナス
    // 1点の色。[赤, 緑, 青, 何に当たったか（0＝床、1＝壁、2＝口の下、3＝口の内がわ、4＝外の景色）]
    const color = (x, y, o) => {
      const dx = (x - 260) / 214, dy = (122 - y) / 214, px = dx * 4.2, py = dy * 4.2, low = -1.35;
      if (py < low){                                                                      // 床：日の来る方へもどって、口を通れば明るい
        const z = low / dy, fx = dx * z, k = (4.5 - z) / o.sun[2], blur = .02 + .05 * k, lit = soft(blur, -blur, arch(fx + o.sun[0] * k, low + o.sun[1] * k));
        return [...mix(mix(o.floor, o.glow, .5 * Math.exp((z - 4.2) / 1.1) * bell(fx / 1.6)), o.light, lit * o.power * (.8 + .2 * noise(fx * 9, z * 3))), 0];
      }
      const e = arch(px, py);
      if (e > 0) return [...mix(mix(o.wall[0], o.wall[1], (px + 2.4) / 5 + (py + 1.3) * .08), o.glow, .35 * soft(1.9, 0, py - low) * bell(px / 1.7)).map((v) => v * (1 - .05 * noise(px * 40, py * 40) - .05 * noise(px * 3, py * 3) - .1 * soft(.05, 0, py - low))), 1];
      const qx = dx * 4.75, qy = dy * 4.75;
      if (qy < low) return [...mix(o.floor, o.light, o.power * .7), 2];
      if (arch(qx, qy) > 0) return [...mix(o.jamb[0], o.jamb[1], (px / 1.9 + .5) * (1 - .25 * soft(.2, 1.5, py))), 3];
      const up = dy + .035, wave = up < 0 ? noise(dx * 26 / (.12 - up * 9), 2.2 / (.012 - up)) : 0;   // 水平線から上は空、下は海
      let c = up > 0 ? mix(o.sky[0], o.sky[1], soft(0, .55, up)) : mix(mix(o.sea[1], o.sea[0], .12 - .02 / Math.min(up, -.02)), o.sky[0], .42 * soft(.55, .95, wave));
      if (o.disc) c = mix(c, o.disc[2], up > 0 ? .9 * bell(Math.hypot(dx - o.disc[0], dy - o.disc[1]) / .11) : soft(.5, .8, wave) * bell((dx - o.disc[0]) / .06));
      return [...c, 4];
    };
    // 1行ずつ描き、8ミリ秒ごとに手を空けるので、画面は固まらない。1度描いた絵は、しまっておいて使い回す
    const kept = window.fxEdges ??= [];
    const draw = async (o) => {
      const d = 1.5, c = document.createElement('canvas'), g = c.getContext('2d'), image = g.createImageData(520 * d, 230 * d), p = image.data, W = c.width = image.width, H = c.height = image.height, kind = new Uint8Array(W * H);
      const put = (k, v) => { const n = Math.random() * 8 - 4; p[k * 4] = v[0] + n; p[k * 4 + 1] = v[1] + n; p[k * 4 + 2] = v[2] + n; p[k * 4 + 3] = 255; };
      const rows = async (work) => { for (let j = 0, clock = performance.now(); j < H; j++){ for (let i = 0; i < W; i++) work(i, j, j * W + i); if (performance.now() - clock > 8){ await new Promise((go) => setTimeout(go)); clock = performance.now(); } } };
      await rows((i, j, k) => { const v = color(i / d, j / d, o); put(k, v); kind[k] = v[3]; });
      await rows((i, j, k) => {                                                   // 輪かく：となりと当たった物がちがう所だけ、まわりの9点を平均して、なめらかにする
        if (!i || !j || i === W - 1 || j === H - 1 || (kind[k] === kind[k - 1] && kind[k] === kind[k + 1] && kind[k] === kind[k - W] && kind[k] === kind[k + W])) return;
        const sum = [0, 0, 0]; for (const a of [-.33, 0, .33]) for (const b of [-.33, 0, .33]) color((i + a) / d, (j + b) / d, o).forEach((v, n) => { if (n < 3) sum[n] += v / 9; }); put(k, sum);
      });
      g.putImageData(image, 0, 0); return c;
    };
    const ready = LIGHT.map(async (o, i) => {
      const made = await (kept[i] ??= (i ? kept[i - 1] : Promise.resolve()).then(() => draw(o)));
      photos[i].width = made.width; photos[i].height = made.height; photos[i].getContext('2d').drawImage(made, 0, 0);
    });
    pick(0);
  },
}),

/* ---------- 8. 行だけの作品一覧 ---------- */
wait({
  cls:'fx-rows', name:'行だけの作品一覧（インデックス型）', en:'index list layout (text rows only)', tags:['作品一覧','並べかえ'], hint:'上の見出しを押す',
  desc:'写真を並べず、<b>年・名前・大きさを1行ずつ、同じ列にそろえて積む</b>。件数が多くても一目で見わたせ、中身の量がそのまま強さになる。設計・映像・書体の実績に。幅が足りない時は、場所の列から先に消して、名前と数字を残す。',
  prompt:'橋の設計事務所の実績を、写真なしの一覧にして。左から年・名前・場所・長さ。名前だけ21pxで、ほかは12px。行の下の線は、橋の長さに比例した長さの、うすい朱色の線にする。上の「年・名前・長さ」を押すと並べかわり、行が0.6秒で新しい場所へすべる。もう一度押すと逆の順で、▼▲の印も替える。幅が280pxより狭い時は、場所の列を消して。',
  html:`
    <div class="rw-keys" role="group" aria-label="並べかえ"><button type="button" data-key="year">年</button><button type="button" data-key="name">名前</button><button type="button" data-key="size">長さ</button></div>
    <ol></ol>`,
  css:`
    .fx-rows{ --ink:#e6eeec; --mark:#f2a384; --ground:#12333f; --cols:36px 1fr 48px 36px; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", sans-serif; }
    .fx-rows .rw-keys, .fx-rows li{ display:grid; grid-template-columns:var(--cols); align-items:center; }
    .fx-rows .rw-keys{ height:44px; padding:0 14px; }
    .fx-rows ol{ margin:0; padding:0 14px; list-style:none; }

    /* ここが主役：1件1行。細い線の上に、橋の長さに比例した太い線（--size は 0〜1）を重ねる */
    .fx-rows li{ position:relative; height:30px; background:var(--ground); border-bottom:1px solid rgb(230 238 236 / .2); font-size:12px; font-weight:500; font-variant-numeric:tabular-nums; }
    .fx-rows li::after{ content:""; position:absolute; left:0; bottom:-1px; width:100%; height:2px; background:var(--mark); transform:scaleX(var(--size)); transform-origin:0 0; animation:fx-rows-draw 1s calc(var(--n) * .06s) cubic-bezier(.2,.7,.1,1) backwards; }
    .fx-rows .rw-drawn li::after{ animation:none; }   /* 並べかえの時は、線を引き直さない */
    @keyframes fx-rows-draw{ from{ transform:scaleX(0); } }

    .fx-rows li b{ font-size:21px; font-weight:700; line-height:1; letter-spacing:-.035em; white-space:nowrap; }
    .fx-rows li :last-child{ text-align:right; }
    .fx-rows button{ justify-self:start; min-width:44px; height:44px; margin:0 -8px; padding:0 8px; border:0; background:none; color:inherit; font:inherit; font-size:12px; font-weight:700; text-align:left; cursor:pointer; white-space:nowrap; }
    .fx-rows button[data-key="size"]{ grid-column:-2; justify-self:end; text-align:right; }
    .fx-rows button[aria-pressed="true"]{ color:var(--mark); text-decoration:underline; text-underline-offset:5px; }
    /* 並び順の印：▼＝大きい方から、▲＝小さい方から */
    .fx-rows button[aria-pressed="true"]::after{ content:""; display:inline-block; width:8px; height:7px; margin-left:4px; background:currentColor; clip-path:polygon(0 0, 100% 0, 50% 100%); }
    .fx-rows button[data-way="up"]::after{ rotate:180deg; }
    .fx-rows button:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    @container (min-width:440px){ .fx-rows .rw-keys, .fx-rows li{ grid-template-columns:52px 1fr 110px 60px; } }
    @container (max-width:279px){ .fx-rows .rw-keys, .fx-rows li{ grid-template-columns:38px 1fr 42px; } .fx-rows li i{ display:none; } }
    .fx-rows li i{ font-style:normal; }
    @media (prefers-reduced-motion:reduce){ .fx-rows li::after{ animation:none; } }`,
  js:(root) => {
    const BRIDGES = [
      { year:2026, name:'霧谷の歩道橋', read:'きり', place:'霧谷村', size:48 },
      { year:2024, name:'三日月橋', read:'みか', place:'港の運河', size:126 },
      { year:2023, name:'渡り鳥の桟橋', read:'わた', place:'潮見の浜', size:212 },
      { year:2021, name:'七曲り橋', read:'なな', place:'緑ヶ池', size:74 },
      { year:2019, name:'白糸の吊り橋', read:'しら', place:'白糸沢', size:168 },
      { year:2016, name:'月待ち橋', read:'つき', place:'旧市街', size:35 },
    ];
    const list = root.querySelector('ol'), buttons = [...root.querySelectorAll('button')], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rows = BRIDGES.map((b, n) => {
      const li = document.createElement('li');
      li.style.setProperty('--size', b.size / 212); li.style.setProperty('--n', n);
      li.innerHTML = `<span>${b.year}</span><b>${b.name}</b><i>${b.place}</i><span>${b.size}m</span>`;
      list.append(li);
      return Object.assign(li, { data:b });
    });
    let key = 'year', down = true;
    const WAY = { year:['新しい順', '古い順'], name:['五十音の逆の順', '五十音順'], size:['長い順', '短い順'] };
    const mark = () => buttons.forEach((b) => {
      const on = b.dataset.key === key; b.setAttribute('aria-pressed', on); b.dataset.way = down ? 'down' : 'up';
      b.setAttribute('aria-label', b.textContent + (on ? `、${WAY[key][down ? 0 : 1]}` : ''));   // 今の並び順も、読み上げで伝える
    });
    buttons.forEach((b) => b.addEventListener('click', () => {
      down = b.dataset.key === key ? !down : b.dataset.key !== 'name'; key = b.dataset.key; mark(); list.classList.add('rw-drawn');
      const before = new Map(rows.map((r) => [r, r.getBoundingClientRect().top]));   // いま見えている場所（動いている途中でも）
      const order = [...rows].sort((p, q) => (key === 'name' ? p.data.read.localeCompare(q.data.read, 'ja') : p.data[key] - q.data[key]) * (down ? -1 : 1));
      rows.forEach((r) => r.getAnimations().forEach((a) => a.cancel()));
      list.append(...order);
      if (!calm) order.forEach((r, n) => {
        const far = before.get(r) - r.getBoundingClientRect().top;
        r.animate([{ transform:`translateY(${far}px)` }, { transform:'none' }], { duration:600, delay:n * 25, easing:'cubic-bezier(.6,0,.1,1)', fill:'backwards' });
      });
    }));
    mark();
  },
}),

/* ---------- 9. 縦の柱に分けた最初の画面 ---------- */
wait({
  cls:'fx-pillar', name:'縦の柱に分けた最初の画面', en:'vertical column hero', tags:['最初の画面','縦書き'], hint:'柱を押す',
  desc:'画面を<b>上から下まで通る柱に分け、1本に1つずつ見せる</b>。柱ごとに題と絵の高さをずらすと、歩いて見て回るようなリズムが出る。品の種類が3〜5つの店、展示の部屋の案内に。柱が50pxより細くなる幅では、1本へらして太さを守る。',
  prompt:'建具の店の最初の画面を、縦の柱に分けて。右の1本に縦書きの大きな題「光を、こす。」、残りの柱に障子・格子・丸窓・組子を1つずつ。柱の間は1pxの細い線だけ。土の壁に落ちた窓の光の写真を、柱ごとに高さをずらして置く。開いた時は左から0.18秒ずつおくれて光がさし、柱を押すと、その柱にだけ光が残るように。',
  html:`
    <canvas class="pl-wall" aria-hidden="true"></canvas>
    <div class="pl-cols">
    <button type="button" aria-pressed="false"><canvas></canvas><b>障子</b></button>
    <button type="button" aria-pressed="false"><canvas></canvas><b>格子</b></button>
    <button type="button" aria-pressed="false"><canvas></canvas><b>丸窓</b></button>
    <button type="button" aria-pressed="false"><canvas></canvas><b>組子</b></button>
    <h5>光を、こす。</h5>
    </div>`,
  css:`
    .fx-pillar{ --line:rgb(247 236 220 / .26); --wait:.18s; background:#57504b; color:#f7ecdc; font-family:"Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; }

    /* ここが主役：上から下まで通る柱に分ける。題の柱だけ、少し太く。とてもせまい幅では、柱を1本へらす */
    .fx-pillar .pl-cols{ position:absolute; inset:0; display:grid; grid-template-columns:repeat(4, 1fr) 1.3fr; }
    .fx-pillar :is(button, h5){ position:relative; min-width:0; height:100%; margin:0; padding:0; border:0; border-left:1px solid var(--line); background:none; color:inherit; writing-mode:vertical-rl; }
    .fx-pillar button:first-of-type{ border-left:0; }
    @container (max-width:279px){ .fx-pillar .pl-cols{ grid-template-columns:repeat(3, 1fr) 1.3fr; } .fx-pillar button:nth-of-type(4){ display:none; } }

    .fx-pillar .pl-wall{ position:absolute; inset:0; width:100%; height:100%; }
    .fx-pillar button{ cursor:pointer; overflow:hidden; }
    .fx-pillar button canvas{ position:absolute; inset:0; width:100%; height:100%; transition:opacity .7s; animation:fx-pillar-sun 1.4s calc(var(--n) * var(--wait) + .2s) ease-out backwards; }
    .fx-pillar.pl-one button[aria-pressed="false"] canvas{ opacity:.12; }
    @keyframes fx-pillar-sun{ from{ opacity:0; } }

    .fx-pillar b{ position:absolute; right:clamp(7px, 2.4cqi, 12px); top:14px; font-size:18px; font-weight:400; line-height:1; letter-spacing:.12em; }
    .fx-pillar button:nth-of-type(even) b{ top:auto; bottom:12px; }
    .fx-pillar h5{ display:grid; place-items:center; font-size:clamp(34px, 9.4cqw, 42px); font-weight:400; line-height:1; font-feature-settings:"vpal"; letter-spacing:.02em; white-space:nowrap; }
    .fx-pillar button:focus-visible{ outline:2px solid #f7ecdc; outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fx-pillar button canvas{ animation:none; transition:none; } }`,
  js:(root) => {
    const buttons = [...root.querySelectorAll('button')];
    buttons.forEach((b, n) => {
      b.style.setProperty('--n', n);
      b.addEventListener('click', () => {                                         // もう一度押すと、全部の柱に光がもどる
        const on = b.getAttribute('aria-pressed') !== 'true';
        buttons.forEach((x) => x.setAttribute('aria-pressed', x === b && on));
        root.classList.toggle('pl-one', on);
      });
    });

    // 絵：土の壁と、窓の桟でこされて落ちた光。自分のサイトでは、柱ごとに写真（<img>）を1枚ずつ置く
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const spot = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = soft(0, 1, x - i), v = soft(0, 1, y - j), top = spot(i, j) + (spot(i + 1, j) - spot(i, j)) * u; return top + (spot(i, j + 1) + (spot(i + 1, j + 1) - spot(i, j + 1)) * u - top) * v; };
    const bar = (t, wide, blur) => soft(wide - blur, wide + blur, Math.abs(t - Math.round(t)));   // 整数の所に、桟が1本
    const WINDOW = [                                                              // 上の端、高さ、桟の形（u・v は窓の中の 0〜1、b はぼけ）
      { top:78, tall:136, bars:(u, v, b) => Math.min(bar(u * 3, .05, b * 1.4), bar(v * 5, .05, b * 1.6)) * (.72 + .34 * spot(Math.floor(u * 3) + 3, Math.floor(v * 5) + 7)) },   // 障子紙は、1こまごとに少し濃さがちがう
      { top:20, tall:148, bars:(u, v, b) => bar(u * 6 + .5, .21, b * 2) },
      { top:92, tall:0, bars:(u, v, b) => Math.min(bar((u - .5) * 2.6, .04, b), bar((v - .5) * 2.6, .04, b)) },
      { top:22, tall:146, bars:(u, v, b) => Math.min(bar(u * 2, .045, b), bar(u + v * 3.4, .05, b * 1.3), bar(u - v * 3.4, .05, b * 1.3)) },
    ];
    // 壁の点（x・y）の色。sun＝日の当たり方（0〜1.4）。写真と同じで、強い光ほど白へ、ふちほど、だいだいへ寄る
    const wall = (x, y, sun, p, k) => {
      const clay = .94 + .2 * (noise(x / 7, y / 7) - .5) + .34 * (noise(x * .9, y * .9) - noise(x * .9 + .5, y * .9 + .4)) * (.5 + sun) + (Math.random() - .5) * .07, dim = 1.06 - .2 * y / 230;
      p[k] = 255 * (1 - Math.exp(-clay * (.47 * dim + 3.3 * sun))); p[k + 1] = 255 * (1 - Math.exp(-clay * (.42 * dim + 1.62 * sun))); p[k + 2] = 255 * (1 - Math.exp(-clay * (.385 * dim + .8 * sun))); p[k + 3] = 255;
    };
    // 1行ずつ描き、8ミリ秒ごとに手を空けるので、画面は固まらない。1度描いた絵は、しまっておいて使い回す
    const kept = window.fxPillar ??= {};
    const paint = async (canvas, name, sun) => {
      if (!canvas.clientWidth) return;
      const w = Math.round(230 * canvas.clientWidth / canvas.clientHeight);   // 高さを230と数えた時の幅。箱を大きくしても、窓の形がのびない
      const made = await (kept[`${name}-${w}`] ??= (async () => {
        const d = 1.5, c = document.createElement('canvas'), g = c.getContext('2d'), image = g.createImageData(w * d, 230 * d); c.width = image.width; c.height = image.height;
        for (let j = 0, k = 0, clock = performance.now(); j < c.height; j++){
          for (let i = 0; i < c.width; i++, k += 4) wall(i / d + 97 * name, j / d, sun(i / d / w, j / d, w), image.data, k);
          if (performance.now() - clock > 8){ await new Promise((go) => setTimeout(go)); clock = performance.now(); }
        }
        g.putImageData(image, 0, 0);
        const small = document.createElement('canvas'), q = small.getContext('2d'); small.width = c.width / 12; small.height = c.height / 12; q.drawImage(c, 0, 0, small.width, small.height);
        g.globalCompositeOperation = 'lighten'; g.globalAlpha = .55; g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, c.width, c.height);                     // にじみ：小さく縮めて引きのばした光を、明るい方だけ重ねる
        return c;
      })());
      canvas.width = made.width; canvas.height = made.height; canvas.getContext('2d').drawImage(made, 0, 0);
    };
    paint(root.querySelector('.pl-wall'), 0, () => 0);
    buttons.forEach((b, n) => {
      const { top, tall, bars } = WINDOW[n];
      paint(b.firstChild, n + 1, (x, y, w) => {
        const high = tall || w * .74, u = (x - .17 - (y - 110) * .0008) / .66, v = (y + (x - .5) * w * .4 - top) / high, b = .035 + .06 * Math.max(0, v);        // 日はななめに落ちるので、窓も少しかたむく。遠い下の方ほど、ぼける
        const shape = tall ? soft(-b, b, u) * soft(1 + b, 1 - b, u) * soft(-.02, .02, v) * soft(1.04, .96, v) : soft(.54, .46, Math.hypot(u - .5, v - .5));
        return shape && shape * bars(u, v, b) * (.45 + .85 * noise(x * 2.2 + n * 5, y / 38 + n)) * (1.12 - .4 * v);                                              // 木の葉ごしの、濃淡のある光
      });
    });
  },
}),

/* ---------- 10. 文字だけの最初の画面 ---------- */
wait({
  cls:'fx-proof', name:'文字だけの最初の画面', en:'typography-only hero', tags:['最初の画面','大きな字'], hint:'「直す」を押す',
  desc:'写真も絵も使わず、<b>店の仕事を言う短い言葉を、画面の幅いっぱいに組む</b>。大きい字と小さい字の差だけで見せるので、開くのが速く、直すのも字を打ちかえるだけ。言葉が商品の仕事に。字の大きさは、画面の幅に合わせて変える。',
  prompt:'校正（文章の点検）の事務所の最初の画面を、文字だけで作って。「一字一句」を画面の幅いっぱいに、極太のゴシック体で1行に組み、ほかの字は13pxだけにする。はじめは最後の字をわざと「区」とまちがえ、赤い斜線と、手書きの「句」で直しを入れる。赤い線は地の色で細くふちどり、黒い字の上でも見せる。「直す」で正しい字に替わり、赤が消える。',
  source:[['Web Platform Status（container queries）', 'https://webstatus.dev/features/container-queries'], ['MDN CSS コンテナークエリー', 'https://developer.mozilla.org/ja/docs/Web/CSS/Guides/Containment/Container_queries']], checked:SEEN,
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Klee+One:wght@600&family=Noto+Sans+JP:wght@900&display=swap&text=%E4%B8%80%E5%AD%97%E5%8C%BA%E5%8F%A5">`,
  html:`
    <p class="pf-who">校正室 あかり<br>本・広告・Webの文章の点検</p>
    <h5>一字一<span class="pf-slot"><i class="pf-wrong">区</i><i class="pf-right">句</i></span></h5>
    <svg viewBox="0 0 100 150" aria-hidden="true"><path pathLength="1" d="M12 138 92 58"/><path pathLength="1" d="M52 97C56 74 57 56 55 42"/></svg>
    <span class="pf-pen" aria-hidden="true">句</span>
    <p class="pf-how">3人が、3回読みます。 <br>1ページ 880円から</p>
    <button type="button">直す</button>`,
  css:`
    .fx-proof{ --paper:#f3bfa8; --ink:#17110f; --red:#b3160a; --size:min(24.2cqi, 126px); --foot:62px; --up:1.12; background:var(--paper); color:var(--ink); }
    /* --size の 126px は、高さ230pxの箱に収めるための上限。箱を高くしたら、いっしょに大きくする */

    /* ここが主役：4文字を、画面の幅いっぱいに。--size を cqi（箱の幅の1%）で決めるので、どの幅でも1行に収まる */
    .fx-proof h5{ position:absolute; left:calc(50% - var(--size) * 2); bottom:var(--foot); margin:0; font:900 var(--size)/1 "Noto Sans JP", "Hiragino Sans", "Yu Gothic", sans-serif; letter-spacing:0; white-space:nowrap; }
    .fx-proof .pf-slot{ position:relative; display:inline-block; width:1em; height:1em; overflow:hidden; vertical-align:bottom; }
    .fx-proof .pf-slot i{ position:absolute; inset:0; font-style:normal; transition:transform .6s cubic-bezier(.7,0,.15,1); }
    .fx-proof .pf-right{ transform:translateY(105%); }
    .fx-proof.pf-fixed .pf-wrong{ transform:translateY(-105%); }
    .fx-proof.pf-fixed .pf-right{ transform:none; }

    /* 赤字：線はのびて、字はあとから書かれる。直すと、消える */
    .fx-proof svg{ position:absolute; left:calc(50% + var(--size)); bottom:var(--foot); width:var(--size); height:calc(var(--size) * 1.5); overflow:visible;
      filter:drop-shadow(1.5px 1px var(--paper)) drop-shadow(-1.5px -1px var(--paper)); }   /* 地の色のふちどりで、黒い字の上でも赤が見える */
    .fx-proof path{ fill:none; stroke:var(--red); stroke-width:3; stroke-dasharray:1; animation:fx-proof-line .35s .5s cubic-bezier(.5,0,.2,1) backwards; }
    .fx-proof path + path{ animation-delay:.95s; animation-duration:.3s; }
    @keyframes fx-proof-line{ from{ stroke-dashoffset:1; } }
    .fx-proof .pf-pen{ position:absolute; left:calc(50% + var(--size) * 1.36); bottom:calc(var(--foot) + var(--size) * var(--up)); color:var(--red); font:600 calc(var(--size) * .44)/1 "Klee One", "Hiragino Maru Gothic ProN", cursive; rotate:-4deg; animation:fx-proof-write .5s 1.3s ease-in-out backwards; }
    @keyframes fx-proof-write{ from{ clip-path:inset(0 100% 0 0); } to{ clip-path:inset(0); } }
    .fx-proof :is(svg, .pf-pen){ transition:opacity .4s; }
    .fx-proof.pf-fixed :is(svg, .pf-pen){ opacity:0; }

    .fx-proof p{ position:absolute; left:15px; margin:0; font-size:13px; font-weight:500; line-height:1.55; }
    .fx-proof .pf-who{ top:13px; }
    .fx-proof .pf-how{ bottom:12px; }
    .fx-proof button{ position:absolute; right:5px; bottom:5px; min-width:44px; min-height:44px; padding:0 10px; border:0; background:none; color:inherit; font:inherit; font-size:13px; font-weight:700; text-decoration:underline; text-decoration-thickness:2px; text-underline-offset:6px; cursor:pointer; }
    .fx-proof button:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    @container (min-width:430px){ .fx-proof > *{ --foot:36px; --up:1.03; } .fx-proof .pf-how br{ display:none; } }
    @media (prefers-reduced-motion:reduce){ .fx-proof :is(path, .pf-pen){ animation:none; } .fx-proof :is(.pf-slot i, svg, .pf-pen){ transition:none; } }`,
  js:(root) => {
    const button = root.querySelector('button'), [wrong, right] = root.querySelectorAll('.pf-slot i');
    const set = (fixed) => {
      root.classList.toggle('pf-fixed', fixed);
      wrong.ariaHidden = String(fixed); right.ariaHidden = String(!fixed);   // 読み上げるのは、見えている字だけ
      button.textContent = fixed ? '赤字を見る' : '直す';
    };
    button.addEventListener('click', () => set(!root.classList.contains('pf-fixed')));
    set(false);
  },
}),

/* ---------- 11. 片側が止まる作品紹介 ---------- */
wait({
  cls:'fx-stone', name:'片側が止まる作品紹介', en:'sticky split layout (pinned text, scrolling images)', tags:['作品紹介','sticky'], hint:'右を下へ送る',
  desc:'左の<b>題と説明は止まったまま、右の写真だけが流れ、写真が替わると左の言葉も入れ替わる</b>。大きな写真を続けて見せながら、何の作品かを見失わせない。作家・建築・家具の実績に。せまい幅では、左は番号と題だけに減らす。',
  prompt:'石の彫刻家の作品紹介を、左右に分けて作って。左4割は position: sticky で止め、番号・題・石の種類・大きさを置く。右6割には、写真を縦に3枚。写真が枠のまん中を過ぎたら、左の言葉を0.45秒で下から上へ入れ替える。地と写真の背景は同じ灰色で、写真のふちをぼかし、境目を見せない。幅が340pxより狭い時は、左を番号と題だけに。',
  source:[['Web Platform Status（sticky positioning）', 'https://webstatus.dev/features/sticky-positioning'], ['MDN position', 'https://developer.mozilla.org/ja/docs/Web/CSS/Reference/Properties/position']], checked:SEEN,
  html:`
    <div class="sn-view" tabindex="0" role="region" aria-label="作品">
      <div class="sn-word"><p class="sn-no"><b>1</b><span>／3</span></p><div class="sn-name" aria-live="polite"></div></div>
      <div class="sn-works"><canvas role="img" aria-label="中をまるくくぼませて、みがいた黒い石"></canvas><canvas role="img" aria-label="まん中に穴のあいた、つやのある石の輪"></canvas><canvas role="img" aria-label="正面をまっすぐ切って、みがいた白い石"></canvas></div>
    </div>`,
  css:`
    .fx-stone{ --wall:#cdcec9; container-type:size; background:var(--wall); color:#1b1c1b; }
    .fx-stone .sn-view{ isolation:isolate; display:grid; grid-template-columns:38% 1fr; height:100%; overflow-y:auto; scrollbar-width:none; }
    .fx-stone .sn-view::-webkit-scrollbar{ display:none; }

    /* ここが主役：左の列は、枠の高さのまま上にくっつく（sticky）。右の列だけが、長く流れる */
    .fx-stone .sn-word{ position:sticky; top:0; height:100cqb; padding:14px 0 14px 16px; z-index:1; pointer-events:none; }
    .fx-stone .sn-works canvas{ display:block; width:100%; height:100cqb; object-fit:cover; object-position:40% 50%;
      mask:linear-gradient(90deg, #0000, #000 16%), linear-gradient(#0000, #000 17%, #000 83%, #0000); mask-composite:intersect; }   /* 写真のふちを、地にとけこませる */
    .fx-stone .sn-works{ position:relative; z-index:-1; margin-left:-16%; }   /* z-index は、選んだ時の枠を写真の上に出すため */

    .fx-stone p{ margin:0; }
    .fx-stone .sn-no{ display:flex; align-items:baseline; font-size:13px; font-variant-numeric:tabular-nums; }
    .fx-stone .sn-no b{ font:400 74px/.86 "Cormorant Garamond", Garamond, serif; letter-spacing:-.04em; font-variant-numeric:lining-nums; margin-right:4px; }
    .fx-stone .sn-name{ position:absolute; left:16px; right:0; bottom:16px; }
    .fx-stone h5{ margin:0 0 7px; font:400 clamp(26px, 8.6cqi, 40px)/1.2 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.03em; white-space:nowrap; }
    .fx-stone .sn-name p{ font-size:12.5px; line-height:1.6; }
    .fx-stone .sn-view:focus-visible{ outline:2px solid #1b1c1b; outline-offset:-5px; }
    @container (max-width:339px){ .fx-stone .sn-name p{ display:none; } }`,
  js:(root) => {
    const view = root.querySelector('.sn-view'), photos = [...root.querySelectorAll('canvas')], number = root.querySelector('.sn-no b'), name = root.querySelector('.sn-name'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const WORKS = [['くぼみ', '玄武岩', '高さ 42cm<br>2024年'], ['夜の輪', '黒御影石', '高さ 55cm<br>2025年'], ['切り口', '石灰岩', '高さ 48cm<br>2026年']];
    let now = -1;
    const show = (n) => {
      if (n === now) return;
      const up = n > now ? 1 : -1; now = n; number.textContent = n + 1;
      const [title, stone, size] = WORKS[n];
      name.innerHTML = `<h5>${title}</h5><p>${stone}</p><p>${size}</p>`;
      if (!calm) [number, ...name.children].forEach((e, i) => e.animate([{ opacity:0, transform:`translateY(${up * 16}px)` }, { opacity:1, transform:'none' }], { duration:450, delay:i * 45, easing:'cubic-bezier(.2,.7,.1,1)', fill:'backwards' }));
    };
    view.addEventListener('scroll', () => {
      show(Math.min(2, Math.round(view.scrollTop / view.clientHeight)));
    }, { passive:true });
    show(0);

    // 絵：石の彫刻。形を「表面までの距離」の式で書き、目から出した線が当たった所に光を当てる。自分のサイトでは写真（<img>）に替える
    const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const spot = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = soft(0, 1, x - i), v = soft(0, 1, y - j), top = spot(i, j) + (spot(i + 1, j) - spot(i, j)) * u; return top + (spot(i, j + 1) + (spot(i + 1, j + 1) - spot(i, j + 1)) * u - top) * v; };
    const long = (x, y, z) => Math.sqrt(x * x + y * y + z * z), egg = (x, y, z, a, b, c) => (long(x / a, y / b, z / c) - 1) * c, both = (a, b, k) => { const h = Math.max(0, Math.min(1, .5 - .5 * (b - a) / k)); return b + (a - b) * h + k * h * (1 - h); };   // both＝2つの形の、重なった所だけ
    const cut = (x, y, z) => y * .3 - x * .5 - z * .81;                                                                                                       // 切り口の面（少し上を向く）
    const FORM = [
      { stone:[124, 126, 125], at:(x, y, z) => both(egg(x * .97 + (y + .06) * .2, (y + .06) * .97 - x * .2, z, 1.22, .9, .78), .7 - long(x - .27, y - .06, z + .93), .07), gloss:(x, y, z) => soft(.75, .7, long(x - .27, y - .06, z + .93)) },
      { stone:[54, 56, 59], at:(x, y, z) => { const a = Math.atan2(y, x), d = long(x, y, 0) - .73 - .045 * Math.cos(2 * a + .6); return long(d * 1.05, z * .72, 0) - .27 - .065 * Math.cos(a - 2.2); }, gloss:() => 1 },
      { stone:[214, 206, 192], at:(x, y, z) => both(egg(x + .1, y + .02, z - .1, 1.12, .96, .9), cut(x, y, z) - .3, .02), gloss:(x, y, z) => cut(x, y, z) > .285 ? .82 : 0 },
    ];
    const SUN = [-.62, .68, -.4];
    const go = (at, ox, oy, oz, x, y, z, far, from = .02) => { let t = from, near = 1; for (let i = 0; i < 56 && t < far; i++){ const e = at(ox + x * t, oy + y * t, oz + z * t) * .8; if (e < .003) return [t, 0]; near = Math.min(near, 9 * e / t); t += e; } return [9, near]; };   // [当たるまでの長さ, 影のうすさ]
    // 1点の色。[赤, 緑, 青, 何に当たったか（0＝壁、1＝石、2＝みがいた面、3＝台）]
    const look = ({ stone, at, gloss }, sx, sy) => {
      let x = (sx - 160) / 345, y = (112 - sy) / 345 - .03, z = 1; const m = 1 / Math.hypot(x, y, z); x *= m; y *= m; z *= m;
      const t = long(sx - 160, sy - 118, 0) < 134 ? go(at, 0, .25, -5.1, x, y, z, 6.6, 3.7)[0] : 9;
      if (t < 6.6){
        const px = x * t, py = .25 + y * t, pz = z * t - 5.1, e0 = at(px, py, pz), e = .004, shine = gloss(px, py, pz), rough = (1 - shine) * .8, b = (u, v) => noise(u * 17 + pz * 13, v * 17 - pz * 11) + .7 * noise(u * 43 - pz * 31, v * 43 + pz * 29) + .5 * noise(u * 90, v * 90 + pz * 70), b0 = b(px, py);
        let nx = (at(px + e, py, pz) - e0) / e + rough * (b(px + .02, py) - b0), ny = (at(px, py + e, pz) - e0) / e + rough * (b(px, py + .02) - b0), nz = (at(px, py, pz + e) - e0) / e; const q = 1 / Math.hypot(nx, ny, nz); nx *= q; ny *= q; nz *= q;
        const face = nx * SUN[0] + ny * SUN[1] + nz * SUN[2], sun = face > 0 ? soft(0, 1, go(at, px + nx * .03, py + ny * .03, pz + nz * .03, ...SUN, 3)[1]) : 0, open = .4 + .6 * soft(0, .5, at(px + nx * .4, py + ny * .4, pz + nz * .4)), sky = .5 + .5 * ny;
        const lit = ((.1 + .18 * sky + .1 * Math.max(0, -ny)) * open + .86 * Math.max(0, face) * sun) * (.8 + .2 * noise(px * 5, py * 5 + pz * 3) + .16 * noise(px * 3 + py * 34, py * 9 - px * 15));
        const w = 2 * (x * nx + y * ny + z * nz), back = Math.max(0, (x - w * nx) * SUN[0] + (y - w * ny) * SUN[1] + (z - w * nz) * SUN[2]);                        // みがいた面への映りこみ
        return [...mix(stone.map((v) => v * lit), [246, 247, 244], shine * (sun * (.5 * soft(.8, .9, back) + .6 * back ** 60) + .24 * (1 + w / 2) ** 3 * sky)), shine > .5 ? 2 : 1];
      }
      const air = 206 - (sx - 160) * .03; if (y > -.182) return [air, air + 1, air - 4, 0];
      const f = -1.25 / y, px = x * f, pz = z * f - 5.1, v = (.44 + .56 * soft(0, 1, long(px, pz, 0) < 3.4 ? go(at, px, -.98, pz, ...SUN, 4)[1] : 1)) * (.52 + .48 * soft(0, .55, at(px, -.98, pz)));   // 台：影と、石のきわの暗さ
      return [199 * v, 200 * v, 195 * v, 3];
    };
    // 1行ずつ描き、8ミリ秒ごとに手を空けるので、画面は固まらない。1度描いた写真は、しまっておいて使い回す
    const kept = window.fxStone ??= [];
    const shoot = async (form) => {
      const d = 1.5, c = document.createElement('canvas'), g = c.getContext('2d'), image = g.createImageData(320 * d, 230 * d), p = image.data, W = c.width = image.width, H = c.height = image.height, kind = new Uint8Array(W * H);
      const put = (k, v) => { const s = Math.random() * 7 - 3.5; p[k * 4] = v[0] + s; p[k * 4 + 1] = v[1] + s; p[k * 4 + 2] = v[2] + s; p[k * 4 + 3] = 255; };
      const rows = async (work) => { for (let j = 0, clock = performance.now(); j < H; j++){ for (let i = 0; i < W; i++) work(i, j, j * W + i); if (performance.now() - clock > 8){ await new Promise((go) => setTimeout(go)); clock = performance.now(); } } };
      await rows((i, j, k) => { const v = look(form, i / d, j / d); put(k, v); kind[k] = v[3]; });
      await rows((i, j, k) => {                                                   // 輪かく：となりと当たった物がちがう所だけ、まわりの9点を平均して、なめらかにする
        if (!i || !j || i === W - 1 || j === H - 1 || (kind[k] === kind[k - 1] && kind[k] === kind[k + 1] && kind[k] === kind[k - W] && kind[k] === kind[k + W])) return;
        const sum = [0, 0, 0]; for (const a of [-.33, 0, .33]) for (const b of [-.33, 0, .33]) look(form, (i + a) / d, (j + b) / d).forEach((v, n) => { if (n < 3) sum[n] += v / 9; }); put(k, sum);
      });
      g.putImageData(image, 0, 0); return c;
    };
    // 3枚とも、開いた時から順に描いておく（送っている間は、何も描かない）
    FORM.forEach(async (form, i) => {
      const made = await (kept[i] ??= (i ? kept[i - 1] : Promise.resolve()).then(() => shoot(form)));
      photos[i].width = made.width; photos[i].height = made.height; photos[i].getContext('2d').drawImage(made, 0, 0);
    });
  },
}, 230),

/* ---------- 12. 写真を裁ち落とした見開き ---------- */
WD.item({
  cls:'fx-bleed', name:'写真を裁ち落とした見開き', en:'magazine spread with full-bleed photo', tags:['読み物','写真'], hint:'余白と比べる',
  desc:'雑誌の見開きのように、<b>写真を画面の端ぎりぎりまで広げ、とじ目をまたいで反対のページへ入れる</b>。余白で囲むより、景色が外まで続いて見える。旅・人物・ブランドの特集の扉に。スマホでは、写真を上、文を下に積む。',
  prompt:'旅の雑誌の特集の扉を、見開きの形で作って。すすきの原の写真を、左の端・上・下に余白を付けずに置き、まん中のとじ目をこえて右のページの2割まで入れる。残りの白い所に、縦書きの題「風の背中」と本文を組む。ページ番号は下のすみに。「余白を付ける」で、四方をあけた形と比べる。画面の幅が480px以下なら、写真を上、横書きの題と文を下に。',
  head:`<!-- 書体。使う字だけを読む（字を替えたら、&text= より後を消す） -->
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kaisei+Tokumin:wght@500&display=swap&text=%E9%A2%A8%E3%81%AE%E8%83%8C%E4%B8%AD">`,
  html:`
    <figure><canvas role="img" aria-label="夕日を後ろから受けて光る、すすきの原"></canvas><span>32</span></figure>
    <div class="bl-text"><h5>風の背中</h5><p>すすきが先にたおれて、<br>そのあとで音がきた。</p></div>
    <button type="button" aria-pressed="false">余白を付ける</button>`,
  css:`
    .fx-bleed{ --photo:60%; --paper:#f6f6f2; --ink:#1d1a18; background:var(--paper); color:var(--ink); font-family:"Kaisei Tokumin", "Hiragino Mincho ProN", "Yu Mincho", serif; }

    /* ここが主役：写真は、上・左・下の端まで届かせ（裁ち落とし）、まん中のとじ目（50%）をこえて置く */
    .fx-bleed figure{ position:absolute; inset:0 calc(100% - var(--photo)) 0 0; margin:0; overflow:hidden; background:#5d3f26; transition:inset .7s cubic-bezier(.6,0,.1,1); }
    .fx-bleed.bl-framed figure{ inset:18px calc(50% + 14px) 34px 18px; }
    .fx-bleed canvas{ position:absolute; left:0; top:50%; min-width:100%; height:100%; min-height:230px; object-fit:cover; object-position:0 50%; translate:0 -50%; }   /* 箱を大きくしても、写真がすみまで届く */

    .fx-bleed figure::after{ content:""; position:absolute; inset:auto 0 0; height:64px; background:linear-gradient(#0000, rgb(34 18 8 / .72)); }   /* ページ番号のための、足もとの影 */

    /* とじ目：紙が内へ曲がる所の、うすい影 */
    .fx-bleed::after{ content:""; position:absolute; inset:0; background:linear-gradient(90deg, #0000 calc(50% - 26px), rgb(30 18 10 / .1) calc(50% - 8px), rgb(30 18 10 / .38) 50%, rgb(255 255 255 / .1) calc(50% + 1px), rgb(30 18 10 / .06) calc(50% + 8px), #0000 calc(50% + 24px)); pointer-events:none; }

    .fx-bleed .bl-text{ position:absolute; top:16px; right:clamp(12px, 4.4cqw, 26px); display:flex; flex-direction:column; gap:clamp(8px, 3.4cqw, 22px); writing-mode:vertical-rl; }
    .fx-bleed h5{ margin:0; font-size:clamp(36px, 12cqw, 42px); font-weight:500; line-height:1; letter-spacing:-.02em; white-space:nowrap; }
    .fx-bleed p{ margin:4px 0 0; font:500 12.5px/1.9 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; white-space:nowrap; }
    .fx-bleed span{ position:absolute; z-index:1; left:16px; bottom:13px; color:#fff; font:600 14px/1 "Cormorant Garamond", Garamond, serif; }
    .fx-bleed button{ position:absolute; z-index:1; right:4px; bottom:2px; min-height:44px; padding:0 8px; border:0; background:none; color:inherit; font:500 12.5px/1 "Shippori Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:6px; white-space:nowrap; cursor:pointer; }
    /* スマホ：見開きにならない幅なので、写真を上、文を下に。画面そのものの幅で決めるので @media */
    @media (max-width:480px){
      .fx-bleed figure{ inset:0 0 104px; } .fx-bleed.bl-framed figure{ inset:14px 14px 104px; }
      .fx-bleed canvas{ top:38%; translate:0 -38%; }   /* 低い枠では、少し上を見せて、夕日の明るみを入れる */
      .fx-bleed figure::after{ background:linear-gradient(#0000, rgb(34 18 8 / .92)); }   /* 明るい所が下に来るので、影を濃くして、ページ番号を読めるように */
      .fx-bleed::after{ content:none; }
      .fx-bleed .bl-text{ top:auto; right:14px; bottom:10px; left:14px; gap:5px; writing-mode:horizontal-tb; }
      .fx-bleed h5{ font-size:38px; } .fx-bleed p{ margin:0; line-height:1.6; }
      .fx-bleed span{ left:auto; right:14px; }
    }
    .fx-bleed button:focus-visible{ outline:2px solid var(--ink); outline-offset:-5px; }
    @media (prefers-reduced-motion:reduce){ .fx-bleed figure{ transition:none; } }`,
  js:(root) => {
    const button = root.querySelector('button');
    button.addEventListener('click', () => { button.textContent = root.classList.toggle('bl-framed') ? '裁ち落とす' : '余白を付ける'; });

    // 絵：夕日のすすきの原。遠い方から順に、細い毛を1本ずつ引く。自分のサイトでは、ここを写真（<img>）に替える
    const spot = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const field = async () => {
      const d = 1.5, made = document.createElement('canvas'), g = made.getContext('2d'); made.width = 360 * d; made.height = 230 * d; g.scale(d, d);
      const sky = g.createLinearGradient(0, 0, 0, 230); [[0, '#44606f'], [.3, '#93958d'], [.52, '#e2a977'], [.63, '#ffd9a0'], [.68, '#b0773f'], [1, '#1c120c']].forEach(([at, c]) => sky.addColorStop(at, c));
      g.fillStyle = sky; g.fillRect(0, 0, 360, 230);
      const glow = (x, y, r, c) => { const f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, c); f.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = f; g.fillRect(0, 0, 360, 230); };
      glow(132, 134, 190, 'rgba(255,214,150,.75)'); glow(132, 134, 34, 'rgba(255,250,226,1)');
      g.lineCap = 'round';
      // 1本のすすき：右へたわむ茎と、風下（右）へなびく穂
      const reed = (n, x, base, size, hairs, far) => {
        const lean = size * (.3 + .3 * spot(n, 3)), tall = size * (.85 + .4 * spot(n, 4)), tipX = x + lean, tipY = base - tall, at = (t) => [x + lean * t ** 2.4, base - tall * (1 - (1 - t) ** 1.25)];
        g.strokeStyle = `rgba(${70 + 90 * far},${44 + 62 * far},${24 + 34 * far},.85)`; g.lineWidth = Math.max(.5, size / 95); g.beginPath(); for (let t = 0; t <= 1.001; t += .1) g.lineTo(...at(t)); g.stroke();
        const near = Math.exp(-(((tipX - 132) / 120) ** 2));                          // 日に近い穂ほど、白く光る
        for (let k = 0; k < hairs; k++){
          const t = .6 + .42 * (k / hairs), [hx, hy] = at(Math.min(1, t)), long = size * (.1 + .14 * spot(n, k + 9)) * (1.25 - .5 * (t - .6) / .42), drop = (spot(k, n) - .25) * long * .9, tone = spot(k + 3, n);
          g.strokeStyle = `rgba(${232 + 23 * near},${182 + 56 * near + 14 * tone},${120 + 96 * near + 20 * tone},${(.2 + .42 * near) * (.5 + .5 * tone)})`; g.lineWidth = .4 + size / 400;
          g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(hx + long * .55, hy - long * .5 + drop * .3, hx + long * 1.25, hy + drop); g.stroke();
        }
      };
      let clock = performance.now();                                                  // 8ミリ秒ごとに手を空けるので、画面は固まらない
      const row = async (count, seed, base, size, hairs, far) => { for (let i = 0; i < count; i++){ if (performance.now() - clock > 8){ await new Promise((go) => setTimeout(go)); clock = performance.now(); } const n = seed + i; reed(n, (i + spot(n, 1)) / count * 420 - 50, base + 14 * spot(n, 2), size * (.7 + .6 * spot(n, 5)), hairs, far); } };
      await row(130, 100, 168, 26, 12, 1); await row(70, 400, 190, 52, 26, .7); await row(34, 700, 226, 92, 60, .35); await row(11, 900, 262, 168, 170, 0);
      const sand = document.createElement('canvas'), q = sand.getContext('2d'), im = q.createImageData(200, 200); sand.width = sand.height = 200;            // フィルムの粒：小さな1枚を、並べて重ねる
      for (let i = 0; i < im.data.length; i += 4){ const v = Math.random() < .5 ? 0 : 255; im.data.set([v, v, v, Math.random() * 20], i); }
      q.putImageData(im, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(sand, 'repeat'); g.fillRect(0, 0, made.width, made.height);
      return made;
    };
    // 1度描いた絵は、しまっておいて使い回す
    (window.fxBleed ??= field()).then((made) => { const c = root.querySelector('canvas'); c.width = made.width; c.height = made.height; c.getContext('2d').drawImage(made, 0, 0); });
  },
}),
] });
})();
