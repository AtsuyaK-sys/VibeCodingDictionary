/* 3D・WebGL・シェーダー辞典 — あとから足した項目（見本とコードを1つの元から作る。WD は data/web-design-core.js） */
(function(){
WD.add('shader', { before:'シェーダーの用語', title:'サイトの演出に使うシェーダー',
  note:'three.js などの部品は使わず、<b>写真の上に、画面をおおう板を1枚重ねて</b>、その板をシェーダーで塗る。どの見本も組み立ては同じで、下の写真を <code>&lt;img&gt;</code> に替えれば自分のサイトで使える。WebGL が使えない時は、下の写真がそのまま見える。',
  items:[
/* ---------- 7. 水面のようにゆがむ ---------- */
WD.item({
  cls:'fe-suimen', name:'カーソルで、写真が水面のようにゆがむ', en:'water ripple distortion', tags:['写真','カーソル'], hint:'水面をなでる',
  desc:'シェーダーで写真を読む場所を、<b>波の形に少しずらす</b>と、水ごしに見たようにゆらぐ。カーソルが通った所から輪が広がり、2秒ほどで消える。水・ガラス・熱気を感じさせたい写真に。字は、ゆがむ写真と別に置けば読みやすいまま。',
  prompt:'市民プールのページの、いちばん上の写真を、水面のようにゆらして。写真の上に WebGL の canvas を重ね、カーソルが26px進むごとに波の輪を1つ出す。輪は1秒に110pxの速さで広がり、弱くなって2秒ほどで消える。写真は最大で10pxほどずらし、波の斜面に光と影も付けて。押した時は大きな輪に。輪は同時に8個まで。WebGL が使えない時は、写真をそのまま見せて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600&text=035678m&display=swap">`,
  html:`
    <canvas class="photo" role="img" aria-label="朝の光がゆれる、プールの底のタイルと、50mの文字"></canvas>
    <canvas class="view" aria-hidden="true"></canvas>
    <h5>朝いちばんの水。</h5>
    <p><b>ゆうなぎ市民プール</b><span>7月3日（土）6時から</span></p>`,
  css:`
    .fe-suimen{ --ink:#04272f; background:#7cc4c4; color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; cursor:crosshair; }
    .fe-suimen canvas{ position:absolute; inset:0; width:100%; height:100%; touch-action:pan-y; }
    .fe-suimen h5, .fe-suimen p{ position:absolute; margin:0; pointer-events:none; }
    .fe-suimen h5{ right:16px; top:16px; font-size:15px; font-weight:700; line-height:1; writing-mode:vertical-rl; }
    .fe-suimen p{ left:16px; right:16px; bottom:13px; display:flex; justify-content:space-between; font-size:12px; font-weight:500; line-height:1.4; white-space:nowrap; }
    .fe-suimen span{ font-family:"Barlow Condensed", "Zen Kaku Gothic New", "Hiragino Sans", sans-serif; font-size:14px; }`,
  js:(root) => {
    const photo = root.querySelector('.photo'), view = root.querySelector('.view'), gl = view.getContext('webgl');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, frame = 0, seen = true, from = [-99, -99], next = 0;
    const drops = new Float32Array(32).fill(-99);              // 波の輪 8個分：[x, y, 生まれた時刻, 強さ]

    // ここが主役：いま塗る点が、どの輪の近くにあるかを調べ、その波の分だけ、写真を読む場所をずらす
    const FRAG = `precision highp float;
      uniform sampler2D photo; uniform vec2 size; uniform float time; uniform vec4 drops[8]; varying vec2 uv;
      void main(){
        vec2 p = uv * size, push = .1 * vec2(sin(p.y * .045 + time * 1.4), cos(p.x * .038 + time * 1.1));   // いつもの小さなゆれ
        for (int i = 0; i < 8; i++){
          vec2 to = p - drops[i].xy; float far = length(to), age = time - drops[i].z, front = far - age * 110.;
          push += to / (far + 12.) * sin(front * .17) * exp(-front * front / 700. - age * .95) * drops[i].w * smoothstep(0., .25, age);   // はじめはゆっくり立ち上げる（急だと、字のふちが毛羽立つ）
        }
        vec3 color = texture2D(photo, uv + push * 10. / size).rgb;
        gl_FragColor = vec4(color + (push.y - push.x) * .22, 1.);   // 波の斜面の、光と影
      }`;
    const start = () => {
      const program = gl.createProgram(), add = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s); };
      add(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }'); add(gl.FRAGMENT_SHADER, FRAG);
      gl.linkProgram(program); gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // 画面をおおう、大きな三角形1枚
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      return (name) => gl.getUniformLocation(program, name);
    };
    const uniform = gl ? start() : view.remove();              // WebGL が使えない時は、下の写真がそのまま見える

    const clock = root.animate(null, { duration:1e7, iterations:Infinity }), now = () => still ? .5 : clock.currentTime / 1000;   // 時計。止める・遅くするが、これ1つで済む
    const drop = (x, y, power, t = now()) => { drops.set([x, H - y, still ? 0 : t, power], next++ % 8 * 4); };
    const tick = () => {
      if (!still) frame = requestAnimationFrame(tick);         // 動きを減らす設定では、くり返さずに1枚だけ描く
      if (!seen && !still) return;
      gl.uniform2f(uniform('size'), W, H); gl.uniform1f(uniform('time'), now()); gl.uniform4fv(uniform('drops'), drops); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // 絵：自分のサイトでは、ここを写真（<img>）に替える。プールの底のタイルに、光のあみ目を重ねる
    const TABLE = Float32Array.from({ length:65536 }, (_, n) => { const s = Math.sin((n & 255) * 127.1 + (n >> 8) * 311.7) * 43758.5; return s - Math.floor(s); });   // でたらめな数は、先に表にしておく。点ごとに計算するより、ずっと速い
    const hash = (i, j) => TABLE[(j & 255) << 8 | i & 255];
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = (x - i) ** 2 * (3 - 2 * (x - i)), b = (y - j) ** 2 * (3 - 2 * (y - j)); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
    const net = (x, y) => { const a = noise(x * .02, y * .026) * 5, b = noise(x * .017 + 9, y * .022) * 5; return 1 - Math.abs(2 * noise(x * .028 + a, y * .04 + b) - 1); };   // 値が0.5の所だけが、細い線になる
    const paint = (k) => {
      const pen = photo.getContext('2d'), light = document.createElement('canvas'), g = light.getContext('2d'); light.width = W; light.height = H; const image = g.createImageData(W, H);
      for (let n = 0; n < W * H; n++){ const x = n % W, y = Math.floor(n / W), v = net(x, y) ** 9 * .85 + net(x + 60, y * 1.1 + 90) ** 5 * .28; image.data.set([236, 255, 240, 255 * Math.min(1, v * (.55 + .5 * (1 - y / H)))], n * 4); }
      g.putImageData(image, 0, 0); pen.setTransform(k, 0, 0, k, 0, 0);
      const water = pen.createLinearGradient(0, 0, W * .3, H); water.addColorStop(0, '#8fd0cc'); water.addColorStop(1, '#4fa7ae'); pen.fillStyle = water; pen.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 23) for (let x = 0; x < W; x += 23){ pen.fillStyle = `rgba(${hash(x, y) < .5 ? '0,60,72' : '255,255,255'},${hash(y, x) * .1})`; pen.fillRect(x + .5, y + .5, 22, 22); }
      pen.fillStyle = '#d9f3ec66'; for (let i = 0; i < W; i += 23) pen.fillRect(i - .5, 0, 1, H); for (let i = 0; i < H; i += 23) pen.fillRect(0, i - .5, W, 1);
      const s = Math.min(H * .85, W * .68), font = (px) => `600 ${px}px "Barlow Condensed", "Arial Narrow", sans-serif`;
      pen.fillStyle = '#06333e'; pen.font = font(s); pen.fillText('50', 9, 32 + s * .72); pen.font = font(s * .38); pen.fillText('m', 11 + s * .86, 32 + s * .72);
      pen.drawImage(light, 0, 0);
    };

    const resize = () => {
      const k = Math.min(devicePixelRatio || 1, 2), first = !W; W = root.clientWidth; H = root.clientHeight; if (!W) return;
      [photo, view].forEach((c) => { c.width = W * k; c.height = H * k; }); paint(k); if (!gl) return;
      gl.viewport(0, 0, view.width, view.height); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
      if (first){ drop(W * .62, H * .42, 1.3, now() + .3); if (!still) drop(W * .3, H * .6, .8, now() + 1.5); }   // 見本なので、開いた時に2つだけ、ひとりでに落とす
      if (!frame) tick();
    };
    const size = new ResizeObserver(resize); document.fonts.addEventListener('loadingdone', resize);   // 書体がとどいたら、描き直す
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    size.observe(root); watch.observe(root);
    const at = (e) => { const b = root.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    root.addEventListener('pointermove', (e) => { const p = at(e); if (still || Math.hypot(p[0] - from[0], p[1] - from[1]) < 26) return; from = p; drop(...p, .62); });
    root.addEventListener('pointerdown', (e) => { drop(...at(e), 1.2); if (still && gl) tick(); });
    view.addEventListener('webglcontextlost', () => view.remove());
    return () => { cancelAnimationFrame(frame); size.disconnect(); watch.disconnect(); clock.cancel(); document.fonts.removeEventListener('loadingdone', resize); gl?.getExtension('WEBGL_lose_context')?.loseContext(); };
  },
}),

/* ---------- 8. ノイズの形でほどける ---------- */
WD.item({
  cls:'fe-nuno', name:'ノイズの形でほどけて、次の写真へ', en:'noise dissolve transition', tags:['写真','切りかえ'], hint:'写真を押す',
  desc:'もやもやしたノイズの値を「替わる順番」に使うと、<b>布がほつれるような、いびつな形で次の写真に替わる</b>。押した所からの遠さを足せば、そこから広がる。左右にすべる切りかえより、質感を見せたい写真に向く。',
  prompt:'生地の店のトップで、3つの布の写真を切りかえて。写真を2枚シェーダーに渡し、横に長いノイズの値＋押した所からの遠さを「替わる順番」にして、1.4秒で小さい順に次の写真へ。糸がほつれるような境目にし、境目だけ少し明るくする。布の名のボタンでも、写真を押しても替わるように。途中で押された時は、その時の見た目から続けて。WebGL が使えない時は、そのまま写真だけ替えて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@400&text=%E3%82%B5%E3%83%86%E3%83%B3%E3%83%97%E3%83%AA%E3%83%BC%E3%83%84%E3%83%8D&display=swap">`,
  html:`
    <canvas class="photo" role="img"></canvas>
    <canvas class="view" aria-hidden="true"></canvas>
    <p aria-live="polite"></p>
    <div role="group" aria-label="布の種類"><button type="button">サテン</button><button type="button">プリーツ</button><button type="button">リネン</button></div>`,
  css:`
    .fe-nuno{ --shade:#17100f; --white:#f6efe9; background:var(--shade); color:var(--white); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-nuno canvas{ position:absolute; inset:0; width:100%; height:100%; cursor:pointer; }
    .fe-nuno p{ position:absolute; left:16px; top:14px; margin:0; font-size:12px; font-weight:500; line-height:1.55; pointer-events:none; }
    .fe-nuno div{ position:absolute; left:8px; bottom:8px; }
    .fe-nuno button{ position:relative; display:block; height:46px; padding:0 8px; border:0; background:none; color:#d8cbc3; font:400 24px/46px "Zen Old Mincho", "Hiragino Mincho ProN", "Yu Mincho", serif; letter-spacing:-.06em; white-space:nowrap; cursor:pointer; transition:font-size .5s cubic-bezier(.2,.7,.1,1), color .5s; }
    .fe-nuno button::after{ content:""; position:absolute; left:calc(100% + 4px); top:50%; width:64px; height:1px; background:var(--white); scale:0 1; transform-origin:0 0; pointer-events:none; }
    .fe-nuno button[aria-pressed=true]{ color:var(--white); font-size:46px; }
    .fe-nuno button[aria-pressed=true]::after{ scale:1; transition:scale 1.1s .2s cubic-bezier(.65,0,.35,1); }
    .fe-nuno button:focus-visible{ outline:2px solid var(--white); outline-offset:-3px; }
    @media (prefers-reduced-motion:reduce){ .fe-nuno button, .fe-nuno button::after{ transition:none !important; } }`,
  js:(root) => {
    const [photo, view] = root.querySelectorAll('canvas'), pen = photo.getContext('2d'), gl = view.getContext('webgl'), buttons = [...root.querySelectorAll('button')], note = root.querySelector('p');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, TIME = 1400, NOTE = ['幅148cm<br>1m 2,200円', '幅110cm<br>1m 3,400円', '幅140cm<br>1m 1,850円'];
    let photos = [], now = 0, job = 0, clock, frame = 0, W = 0, H = 0;

    // ここが主役：ノイズ＋押した所からの遠さを「替わる順番」にして、時間が追いこした所から次の写真にする
    const FRAG = `precision highp float;
      uniform sampler2D before, after; uniform vec2 size, from; uniform float time; varying vec2 uv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      void main(){
        vec2 p = uv * size;
        float cloud = noise(p * .015) * .5 + noise(p * vec2(.022, .16)) * .3 + noise(p * vec2(.05, .5)) * .2;   // 横に長いノイズを足すと、糸がほつれた形になる
        float turn = cloud * .7 + distance(p, from) / length(size) * .6;      // 小さい所から替わる
        float past = time * 1.35 + .05 - turn;
        float next = smoothstep(0., .012, past), rim = next * (1. - smoothstep(.012, .1, past));
        vec3 color = mix(texture2D(before, uv).rgb * (1. - .45 * smoothstep(-.05, 0., past)), texture2D(after, uv + rim * .03).rgb, next);   // 境目の手前は、めくれた布の影
        gl_FragColor = vec4(color + rim * rim * vec3(.24, .22, .2), 1.);
      }`;
    const start = () => {
      const program = gl.createProgram(), add = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s); };
      add(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }'); add(gl.FRAGMENT_SHADER, FRAG);
      gl.linkProgram(program); gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // 画面をおおう、大きな三角形1枚
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      [0, 1].forEach((n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); });
      const at = (name) => gl.getUniformLocation(program, name); gl.uniform1i(at('after'), 1); return at;
    };
    const uniform = gl ? start() : view.remove();              // WebGL が使えない時は、下の写真だけを替える
    const load = (n, picture) => { gl.activeTexture(gl.TEXTURE0 + n); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture); };
    const draw = (time) => { gl.uniform1f(uniform('time'), time); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const part = () => clock.playState === 'finished' ? 1 : (clock.currentTime || 0) / TIME;

    const go = (i, x = (i + .5) / 3 * W, y = H) => {
      now = i; buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); note.innerHTML = NOTE[i]; photo.setAttribute('aria-label', buttons[i].textContent + 'の布の写真');
      if (!photos.length) return;
      if (gl && !still){
        cancelAnimationFrame(frame); draw(clock ? part() : 1);
        const seen = document.createElement('canvas'); seen.width = view.width; seen.height = view.height; seen.getContext('2d').drawImage(view, 0, 0);   // いまの見た目を写しておくと、途中で押されても続きから替わる
        load(0, seen); load(1, photos[i]); gl.uniform2f(uniform('from'), x, H - y);
        clock = view.animate(null, { duration:TIME });         // 時計。止める・遅くするが、これ1つで済む
        const tick = () => { const t = part(); draw(t); if (t < 1) frame = requestAnimationFrame(tick); };
        clock.ready.then(tick, () => 0);
      } else if (gl){ load(1, photos[i]); draw(1); }
      pen.drawImage(photos[i], 0, 0, photo.width, photo.height);
    };

    // 絵：自分のサイトでは、ここを写真（<img>）に替える。布の「高さ」を式で決め、かたむきに光を当てる
    const TABLE = Float32Array.from({ length:65536 }, (_, n) => { const s = Math.sin((n & 255) * 127.1 + (n >> 8) * 311.7) * 43758.5; return s - Math.floor(s); });   // でたらめな数は、先に表にしておく。点ごとに計算するより、ずっと速い
    const hash = (i, j) => TABLE[(j & 255) << 8 | i & 255];
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = (x - i) ** 2 * (3 - 2 * (x - i)), b = (y - j) ** 2 * (3 - 2 * (y - j)); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
    const CLOTH = [                                            // [高さの式, 暗い色, 明るい色, つやの色, つやの強さ, つやのするどさ]
      [(x, y) => { const w = noise(x * .014, y * .011) * 5.4; return 19 * Math.sin((x * .55 + y * .8) * .042 + w) + 9 * Math.sin((x * .9 - y * .3) * .046 + w * 1.7) + 5 * Math.sin(x * .02 + y * .085 + w * 2.2); }, [34, 4, 14], [150, 28, 50], [255, 196, 190], .72, 14],
      [(x, y) => { const u = (x + 20 * Math.sin(y * .012 + .6) + 9 * noise(x * .01, y * .02)) * .2327; return 6.2 * Math.sin(u + .86 * Math.cos(u)) + 7 * Math.sin(x * .021 + y * .008); }, [5, 22, 27], [58, 122, 120], [206, 236, 226], .34, 9],
      [(x, y) => 30 * noise(x * .011 + y * .012, y * .009 - x * .004) + 15 * noise(x * .034 - y * .022, y * .03 + 5) + .5 * noise(x * .9, y * .07) + .5 * noise(x * .07, y * .9) + .28 * ((x & 1) ^ (y & 1)), [48, 36, 22], [152, 126, 88], [255, 240, 214], .1, 5],
    ];
    const paint = async (i, k, rests) => {                      // k：1pxを何点で描くか。rests：8ミリ秒ごとに手を空ける。1枚を続けて描くと、その間ページが固まる
      const mine = job, [height, dark, light, shine, power, sharp] = CLOTH[i], w = Math.floor(W * k), h = Math.floor(H * k), row = w + 2, high = new Float32Array(row * (h + 2)), c = document.createElement('canvas'), g = c.getContext('2d'), image = g.createImageData(w, h); c.width = w; c.height = h;
      for (let y = -2, from = performance.now(); y < h; y++){
        for (let x = 0; x < row; x++) high[(y + 2) * row + x] = height((x - 1) / k, y / k + 1 / k);   // 高さは1行先まで出しておく。かたむきは、となりとの差で済む
        for (let x = 0; x < w && y >= 0; x++){
          const at = (y + 1) * row + x + 1, dx = (high[at + 1] - high[at - 1]) * k * .7, dy = (high[at + row] - high[at - row]) * k * .7, lit = Math.max(0, (dx * .5 + dy * .44 + 1.35) / Math.hypot(dx, dy, 1.9));
          const t = Math.min(1, lit * 1.05) ** 1.5, s = lit ** sharp * power * 1.1, foot = (1 - Math.max(0, y / h - .5) * .5) * (1 - Math.max(0, 1 - x / k / 230) * .62), dust = (hash(x, y) - .5) * 9;   // foot：字のある左を暗く
          image.data.set([0, 1, 2].map((i) => ((dark[i] + (light[i] - dark[i]) * t) * (1 - s) + shine[i] * s) * foot + dust).concat(255), (y * w + x) * 4);
        }
        if (rests && performance.now() - from > 8){ await new Promise((next) => setTimeout(next)); from = performance.now(); if (mine !== job) return; }   // 大きさが変わったら、古い絵はそこでやめる
      }
      g.putImageData(image, 0, 0); photos[i] = c; if (i !== now) return;
      pen.drawImage(c, 0, 0, photo.width, photo.height); if (gl){ load(1, c); draw(clock ? part() : 1); }
    };
    const size = new ResizeObserver(async () => {
      W = photo.clientWidth; H = photo.clientHeight; if (!W) return; const mine = ++job, first = !photos.length, k = Math.min(devicePixelRatio || 1, 2);
      [photo, view].forEach((c) => { c.width = W * k; c.height = H * k; }); if (gl){ gl.viewport(0, 0, view.width, view.height); gl.uniform2f(uniform('size'), W, H); }
      [0, 1, 2].forEach((i) => paint(i, .4));                   // まず粗く、すぐに出す。それから1枚ずつ、細かく描き直す
      if (gl) load(0, photos[now]);
      if (first && !still) root.animate(null, 700).finished.then(() => { if (now === 0) go(1, W * .85, H * .2); }, () => 0);   // 見本なので、開いた時に1回だけ、ひとりでに替える
      for (const i of [now, (now + 1) % 3, (now + 2) % 3]) if (mine === job) await paint(i, k, true);
    });
    size.observe(photo); go(0); view.addEventListener('webglcontextlost', () => view.remove());
    buttons.forEach((b, i) => b.addEventListener('click', () => { if (i !== now) go(i); }));
    const press = (e) => { const b = photo.getBoundingClientRect(); go((now + 1) % 3, e.clientX - b.left, e.clientY - b.top); }; [photo, view].forEach((c) => c.addEventListener('click', press));
    return () => { cancelAnimationFrame(frame); size.disconnect(); now = -1; job = 0; root.getAnimations({ subtree:true }).forEach((a) => a.cancel()); gl?.getExtension('WEBGL_lose_context')?.loseContext(); };
  },
}),

/* ---------- 9. ゆっくり混ざる背景 ---------- */
WD.item({
  cls:'fe-beni', name:'色がゆっくり混ざる背景', en:'fluid gradient background (domain warping)', tags:['背景','色'], hint:'なでる・色を選ぶ',
  desc:'ノイズで場所をずらし、その場所のノイズをもう一度読む（<b>ドメインワーピング</b>）と、かき混ぜたクリームのような流れになる。店の色を4つ渡すだけで、写真が無くても質感のある背景ができる。字が読めるように、濃い色も暗くしすぎない。',
  prompt:'練り紅の店のトップの背景を、色がゆっくり混ざるシェーダーにして。ノイズで場所をずらし、もう一度ノイズを読んで、うすいクリーム色から濃い色まで4色を混ぜる。表面に細い光も付けて、つやのある練りに見せる。カーソルの所は、へらで回したように渦を巻かせて。杏・桃・蜜の3つの色を選ぶと、1秒ほどでなめらかに替わる。見出しは右に縦書きで。字は濃い茶で、どの色の上でも読めるように。',
  html:`
    <canvas aria-hidden="true"></canvas>
    <h5>混ぜたての色を、<br>そのまま唇へ。</h5>
    <p>練り紅　はまなす堂</p>
    <div role="group" aria-label="練り紅の色"><button type="button">杏</button><button type="button">桃</button><button type="button">蜜</button></div>`,
  css:`
    .fe-beni{ --ink:#2c070c; --a:#fbe3cc; --b:#f5b78c; --c:#ec946a; --d:#e07b58; background:radial-gradient(90% 80% at 80% 20%, var(--a), transparent 60%), radial-gradient(80% 90% at 20% 90%, var(--d), transparent 70%), linear-gradient(120deg, var(--b), var(--c)); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-beni canvas{ position:absolute; inset:0; width:100%; height:100%; touch-action:pan-y; }
    .fe-beni h5{ position:absolute; right:12px; top:16px; margin:0; font-size:26px; font-weight:500; line-height:1.5; letter-spacing:-.02em; writing-mode:vertical-rl; pointer-events:none; }
    .fe-beni p{ position:absolute; left:16px; top:17px; margin:0; font-size:12px; font-weight:500; line-height:1.4; pointer-events:none; }
    .fe-beni div{ position:absolute; left:6px; bottom:4px; display:flex; }
    .fe-beni button{ width:44px; height:44px; padding:0; border:0; background:linear-gradient(var(--ink), var(--ink)) 50% 34px / 0 1px no-repeat; color:inherit; font-size:17px; font-weight:500; cursor:pointer; transition:background-size .6s cubic-bezier(.2,.7,.1,1); }
    .fe-beni button[aria-pressed=true]{ background-size:24px 1px; }
    .fe-beni button:focus-visible{ outline:2px solid var(--ink); outline-offset:-4px; }
    @media (prefers-reduced-motion:reduce){ .fe-beni button{ transition:none; } }`,
  js:(root) => {
    const canvas = root.querySelector('canvas'), gl = canvas.getContext('webgl'), buttons = [...root.querySelectorAll('button')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const SHADES = [['#fbe3cc', '#f5b78c', '#ec946a', '#e07b58'], ['#fdeae6', '#f6c4be', '#ee9f9f', '#e08288'], ['#fdf0d0', '#f3d08a', '#e4aa55', '#cf8b3c']];   // 店の色。うすい順に4つ
    let goal = SHADES[0], frame = 0, seen = true, last = 0, W = 0, H = 0, hand = null, stir = [0, 0, 0], taps = [];   // taps：さわった所の渦。新しい順に6つまで
    const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), color = new Float32Array(goal.flatMap(rgb));

    // ここが主役：ノイズで場所をずらし（warp）、ずらした先のノイズをもう一度読む。この「2度読み」で、混ぜたような流れになる
    const FRAG = `precision highp float;
      uniform vec2 size; uniform float time; uniform vec3 color[4], stir[7]; varying vec2 uv;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      float cream(vec2 p, out vec2 warp){
        warp = vec2(noise(p + time * .16), noise(p + vec2(5.2, 1.3) - time * .13));
        warp += .5 * vec2(noise(p * 2.1 + warp * 2. + 8.), noise(p * 2.1 - warp * 2. + time * .1));
        return noise(p * vec2(.9, 1.5) + warp * 2.7) * .72 + noise(p * 2.2 + warp * 4.4) * .28;
      }
      void main(){
        vec2 p = uv * size;
        for (int i = 0; i < 7; i++){                             // カーソルの所と、さわった所は、へらで回したように渦を巻く
          vec2 to = p - stir[i].xy; float turn = stir[i].z * 3.4 * exp(-dot(to, to) / 4200.);
          p = stir[i].xy + mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * to;
        }
        p /= 105.;
        vec2 w, skip; float h = cream(p, w), e = .012;
        vec3 face = normalize(vec3(h - cream(p + vec2(e, 0), skip), h - cream(p + vec2(0, e), skip), e * 1.7));   // 高さの差から、面の向きを出す
        vec3 c = mix(color[0], color[1], smoothstep(.22, .5, h)); c = mix(c, color[2], smoothstep(.55, 1., w.x)); c = mix(c, color[3], smoothstep(.5, .78, h) * .9);
        c += .5 * pow(max(dot(face, normalize(vec3(-.5, .62, .75))), 0.), 38.) + .08 * (face.y - face.x);   // つや
        gl_FragColor = vec4(c, 1.);
      }`;
    const start = () => {
      const program = gl.createProgram(), add = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s); };
      add(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }'); add(gl.FRAGMENT_SHADER, FRAG);
      gl.linkProgram(program); gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // 画面をおおう、大きな三角形1枚
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      return (name) => gl.getUniformLocation(program, name);
    };
    const uniform = gl ? start() : canvas.remove();            // WebGL が使えない時は、CSS のグラデーションが見える

    const clock = root.animate(null, { duration:1e7, iterations:Infinity });   // 時計。止める・遅くするが、これ1つで済む
    const tick = () => {
      if (!still) frame = requestAnimationFrame(tick);         // 動きを減らす設定では、くり返さずに1枚だけ描く
      if (!seen && !still) return;
      const t = clock.currentTime / 1000, d = Math.min(.05, Math.max(0, t - last)), ease = (v, to, speed) => v + (to - v) * (still ? 1 : 1 - Math.exp(-d * speed)); last = t;
      const at = hand || [W * (.68 + .12 * Math.cos(t * .7)), H * (.45 + .2 * Math.sin(t * .7))];   // さわる前は、ひとりでにゆっくり回す
      stir = [ease(stir[0], at[0], 4), ease(stir[1], at[1], 4), ease(stir[2], hand ? 1 : .6, 1.6)];
      const spins = [0, 1, 2, 3, 4, 5].flatMap((n) => {        // すっと巻いて、ゆっくりもどる。あとから3つ増えたら、はやくもどす（まだ巻いている渦を急に消すと、絵が飛ぶ）
        if (!taps[n]) return [0, 0, 0];
        const [x, y, born] = taps[n], age = t - born, push = n > 2 ? Math.exp((taps[n - 3][2] - t) * 4) : 1;
        return [x, H - y, still ? .8 : (1 - Math.exp(-age * 4)) * Math.exp(-age * .6) * push];
      });
      goal.flatMap(rgb).forEach((v, i) => { color[i] = ease(color[i], v, 4); });
      gl.uniform2f(uniform('size'), W, H); gl.uniform1f(uniform('time'), still ? 4 : t); gl.uniform3fv(uniform('color'), color); gl.uniform3fv(uniform('stir'), [stir[0], H - stir[1], stir[2], ...spins]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const size = new ResizeObserver(() => {
      const k = Math.min(devicePixelRatio || 1, 1.5); W = root.clientWidth; H = root.clientHeight; canvas.width = W * k; canvas.height = H * k;
      if (gl && W){ gl.viewport(0, 0, canvas.width, canvas.height); if (!stir[0]) stir = [W * .8, H * .45, 0]; if (!frame) tick(); }
    });
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    size.observe(root); watch.observe(root); canvas.addEventListener('webglcontextlost', () => canvas.remove());

    const pick = (i) => { goal = SHADES[i]; buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); goal.forEach((c, n) => root.style.setProperty('--' + 'abcd'[n], c)); if (still && gl && W) tick(); };
    buttons.forEach((b, i) => b.addEventListener('click', () => pick(i))); pick(0);
    root.addEventListener('pointermove', (e) => { const b = root.getBoundingClientRect(); if (!still) hand = [e.clientX - b.left, e.clientY - b.top]; });
    root.addEventListener('pointerleave', () => { hand = null; });
    canvas.addEventListener('pointerdown', (e) => { const b = root.getBoundingClientRect(); taps = [[e.clientX - b.left, e.clientY - b.top, clock.currentTime / 1000], ...taps].slice(0, 6); if (still && gl) tick(); });
    return () => { cancelAnimationFrame(frame); size.disconnect(); watch.disconnect(); clock.cancel(); gl?.getExtension('WEBGL_lose_context')?.loseContext(); };
  },
}),

/* ---------- 10. 溝のガラス越し ---------- */
WD.item({
  cls:'fe-mizo', name:'細い溝のガラス越しに見る（リブガラス）', en:'fluted glass / reeded glass effect', tags:['写真','質感'], hint:'線を左右に動かす',
  desc:'写真をたての溝に区切り、<b>溝の1本ごとに、まわりを縮めて映す</b>と、型板ガラスの向こうにあるように見える。ただのぼかしとちがって、色と気配は残る。人や商品を少しだけ隠したい所に。後ろがゆっくり動くと、ガラスらしさがぐっと増す。',
  prompt:'建具屋のページで、葉の写真の左側に、たて溝の型板ガラスをかけて。WebGL で写真を幅12pxの溝に区切り、溝ごとに中央からの位置を3.4倍して写真を読む。溝の片側に細い光、境目に細い影を付ける。葉は風で3pxほどゆっくりゆらす。たての線を左右に動かすと、ガラスのある所と無い所を比べられるように。溝の幅は6・12・24pxから選べる。線は矢印キーでも動くように。',
  html:`
    <div class="pane">
      <canvas role="img" aria-label="日の光がすける、大きな葉"></canvas><canvas aria-hidden="true"></canvas>
      <input type="range" min="0" max="100" value="62" aria-label="ガラスをかける幅"><i></i>
    </div>
    <h5>姿は、<br>ぼかす。</h5>
    <small>溝 mm</small><div class="ribs" role="group" aria-label="溝の幅（ミリ）"><button type="button">6</button><button type="button">12</button><button type="button">24</button></div>`,
  css:`
    .fe-mizo{ --paper:#eef1e8; --ink:#14251a; --x:0; background:var(--paper); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-mizo .pane{ position:absolute; inset:0 0 62px; overflow:hidden; }
    .fe-mizo canvas{ position:absolute; inset:0; width:100%; height:100%; }
    .fe-mizo input{ position:absolute; inset:0 -22px; width:calc(100% + 44px); height:100%; margin:0; appearance:none; background:none; opacity:0; cursor:ew-resize; touch-action:pan-y; }
    .fe-mizo input::-webkit-slider-runnable-track{ height:100%; }
    .fe-mizo input::-webkit-slider-thumb{ appearance:none; width:44px; height:100%; }
    .fe-mizo input::-moz-range-thumb{ width:44px; height:100%; border:0; }
    .fe-mizo i{ position:absolute; inset:0; pointer-events:none; }
    .fe-mizo i::before, .fe-mizo i::after{ content:""; position:absolute; background:#fff; }
    .fe-mizo i::before{ top:0; bottom:0; left:calc(var(--x) * 1%); width:1px; }
    .fe-mizo i::after{ left:clamp(8px, calc(var(--x) * 1% - 2px), calc(100% - 13px)); bottom:14px; width:5px; height:34px; }   /* 持ち手は、端でも切れない所で止める */
    .fe-mizo input:focus-visible + i::after{ outline:2px solid #fff; outline-offset:4px; }
    .fe-mizo canvas:only-of-type ~ :is(input, i){ display:none; }   /* ガラスを描けない時は、線も出さない */
    .fe-mizo h5{ position:absolute; left:15px; bottom:7px; margin:0; font-size:22px; font-weight:700; line-height:1.1; letter-spacing:-.05em; }
    .fe-mizo small{ position:absolute; right:146px; bottom:33px; font-size:12px; font-weight:500; line-height:1; }
    .fe-mizo .ribs{ position:absolute; right:9px; bottom:6px; display:flex; }
    .fe-mizo button{ --rib:3px; position:relative; width:44px; height:50px; padding:0 0 14px; border:0; background:none; color:inherit; font-size:14px; font-weight:500; line-height:1; opacity:.68; cursor:pointer; }
    .fe-mizo button:nth-child(2){ --rib:6px; } .fe-mizo button:nth-child(3){ --rib:12px; }
    .fe-mizo button::after{ content:""; position:absolute; inset:auto 7px 9px; height:9px; background:repeating-linear-gradient(90deg, var(--ink) 0 1px, transparent 0 var(--rib)); }
    .fe-mizo button[aria-pressed=true]{ font-weight:900; opacity:1; }
    .fe-mizo button:focus-visible{ outline:2px solid var(--ink); outline-offset:-3px; }`,
  js:(root) => {
    const pane = root.querySelector('.pane'), [photo, view] = pane.querySelectorAll('canvas'), gl = view.getContext('webgl'), range = root.querySelector('input'), buttons = [...root.querySelectorAll('button')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, WIDTH = [6, 12, 24];
    let W = 0, H = 0, frame = 0, seen = true, rib = 12, touched = still;

    // ここが主役：溝の中での位置（-1〜1）を3.4倍して読む。1本の溝に、まわりの3本分ほどが縮んで映る
    const FRAG = `precision highp float;
      uniform sampler2D photo; uniform vec2 size; uniform float time, glass, rib; varying vec2 uv;
      vec3 leaf(vec2 p){ p.x += sin(time * .8 + p.y * .016) * 3. + sin(time * 1.7 + p.x * .02) * 1.2; return texture2D(photo, p / size).rgb; }   // 風のゆれ
      void main(){
        vec2 p = uv * size;
        float mid = (floor(p.x / rib) + .5) * rib, across = (p.x - mid) / (rib * .5);
        vec3 color = vec3(0.);
        for (int i = -3; i <= 3; i++) color += leaf(vec2(mid + (across + float(i) * .09) * rib * .5 * 3.4, p.y + float(i) * .9)) / 7.;   // 少しずつずらして7回読み、やわらかくする
        color = color * (1.02 - .3 * pow(abs(across), 7.)) + vec3(.9, 1., .92) * (.05 + .17 * exp(-pow((across + .55) / .2, 2.)));   // 溝の境目の影と、片側の光
        gl_FragColor = vec4(mix(leaf(p), color, step(p.x, glass)), 1.);
      }`;
    const start = () => {
      const program = gl.createProgram(), add = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s); };
      add(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }'); add(gl.FRAGMENT_SHADER, FRAG);
      gl.linkProgram(program); gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // 画面をおおう、大きな三角形1枚
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      return (name) => gl.getUniformLocation(program, name);
    };
    const uniform = gl ? start() : view.remove();              // WebGL が使えない時は、下の写真がそのまま見える

    const clock = root.animate(null, { duration:1e7, iterations:Infinity });   // 時計。止める・遅くするが、これ1つで済む
    const tick = () => {
      if (!still) frame = requestAnimationFrame(tick);         // 動きを減らす設定では、くり返さずに1枚だけ描く
      if (!seen && !still) return;
      const t = clock.currentTime / 1000, slide = touched ? 1 : 1 - (1 - Math.min(1, Math.max(0, t - .3) / 1.7)) ** 4, x = range.value * slide;   // 開いた時に、ガラスを左からすべらせて入れる
      root.style.setProperty('--x', x); gl.uniform2f(uniform('size'), W, H); gl.uniform1f(uniform('time'), t); gl.uniform1f(uniform('glass'), W * x / 100); gl.uniform1f(uniform('rib'), rib); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // 絵：自分のサイトでは、ここを写真（<img>）に替える。太い葉脈からの遠さで、すじと光を決める
    const TABLE = Float32Array.from({ length:65536 }, (_, n) => { const s = Math.sin((n & 255) * 127.1 + (n >> 8) * 311.7) * 43758.5; return s - Math.floor(s); });   // でたらめな数は、先に表にしておく。点ごとに計算するより、ずっと速い
    const hash = (i, j) => TABLE[(j & 255) << 8 | i & 255];
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = (x - i) ** 2 * (3 - 2 * (x - i)), b = (y - j) ** 2 * (3 - 2 * (y - j)); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
    const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
    const paint = () => {
      const g = photo.getContext('2d'), image = g.createImageData(W, H);
      for (let n = 0; n < W * H; n++){
        const x = n % W - W * .52, y = Math.floor(n / W) - H * .56, u = x * .86 - y * .51, v = x * .51 + y * .86 + u * u * .0011, side = Math.abs(v), far = side + 9 * noise(u * .03, 4);
        const vein = Math.sin((u - side * .72 + side * side * .0012 + 5 * noise(u * .02, v * .02)) * .5), glow = noise(u * .011 + 3, v * .014), fine = noise(x * .8, y * .8) - .5;
        let c = mix([9, 44, 28], [122, 164, 66], (v < 0 ? .62 : .3) + glow * .5 - side * .0022 + vein * (.1 + glow * .1) + fine * .07);
        c = mix(c, [226, 236, 168], Math.max(0, vein) ** 14 * .34 + Math.exp(-((v / 2.6) ** 2)) * .85); c = mix(c, [5, 26, 18], Math.exp(-(((v - 5.5) / 3) ** 2)) * .5);
        const out = Math.min(1, Math.max(0, (far - 96 + u * u * .0009) / 2.4)); if (out) c = mix(c, mix([4, 20, 17], [70, 104, 70], noise(x * .02, y * .02) ** 2 * 1.3 - .1), out);   // 葉の外は、ぼけた奥の緑
        image.data.set(c.concat(255), n * 4);
      }
      g.putImageData(image, 0, 0);
    };

    const size = new ResizeObserver(() => {
      const k = Math.min(devicePixelRatio || 1, 2); W = pane.clientWidth; H = pane.clientHeight; if (!W) return;
      photo.width = W; photo.height = H; paint(); if (!gl) return;
      view.width = W * k; view.height = H * k; gl.viewport(0, 0, view.width, view.height); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo); if (!frame) tick();
    });
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    size.observe(pane); watch.observe(root); view.addEventListener('webglcontextlost', () => view.remove());
    range.addEventListener('input', () => { touched = true; if (still && gl) tick(); });
    const pick = (i) => { rib = WIDTH[i]; buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); if (still && gl && W) tick(); };
    buttons.forEach((b, i) => b.addEventListener('click', () => pick(i))); pick(1);
    return () => { cancelAnimationFrame(frame); size.disconnect(); watch.disconnect(); clock.cancel(); gl?.getExtension('WEBGL_lose_context')?.loseContext(); };
  },
}),

/* ---------- 11. 2色の点だけの濃淡 ---------- */
WD.item({
  cls:'fe-suna', name:'2色の点だけで濃淡を出す（ディザ）', en:'ordered dithering (Bayer matrix)', tags:['写真','2色'], hint:'時刻を動かす',
  desc:'決まった並びの「しきい値の表」と写真の明るさを1点ずつ比べ、<b>暗ければ点を打ち、明るければ打たない</b>。使う色は2つだけなのに、離れて見ると濃淡に見える。版画や昔の画面のような手ざわりが出て、ばらばらな写真の調子もそろう。',
  prompt:'砂丘の写真帖のページで、写真を2色の点だけで描いて。朝・昼・夕方の光の写真を3枚シェーダーに渡し、時刻のつまみで混ぜる。明るさを8×8のしきい値の表（Bayer）と比べ、暗い所だけ赤茶の点を打つ。地はうすい桃色。点の大きさは1pxと3pxから選べ、ぼかさずくっきり見せる。開いた時に5時から16時30分まで2.6秒で進め、砂の陰が動く所を見せて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DotGothic16&text=0123456789%3A%E7%A0%82%E3%81%AE%E4%B8%80%E6%97%A5&display=swap">`,
  html:`
    <div><canvas role="img" aria-label="S字の稜線が頂上へのびる砂丘。時刻で、陰になる側が変わる"></canvas><canvas aria-hidden="true"></canvas></div>
    <h5>砂の一日</h5><output></output>
    <p><input type="range" min="5" max="18" step=".25" value="16.5" aria-label="時刻">
      <span role="group" aria-label="点の大きさ"><button type="button">細かい</button><button type="button">粗い</button></span></p>`,
  css:`
    .fe-suna{ --ink:#a01f1c; --paper:#f5dfd3; background:var(--ink); color:var(--ink); font-family:"DotGothic16", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-suna h5, .fe-suna output{ position:absolute; top:13px; margin:0; color:var(--paper); font-size:38px; font-weight:400; line-height:1; letter-spacing:-.04em; }
    .fe-suna h5{ left:14px; } .fe-suna output{ right:14px; }
    .fe-suna div{ position:absolute; inset:0 0 46px; }
    .fe-suna canvas{ position:absolute; inset:0; width:100%; height:100%; image-rendering:pixelated; }
    .fe-suna p{ position:absolute; inset:auto 0 0; box-sizing:border-box; display:flex; align-items:center; gap:14px; height:46px; margin:0; padding:0 6px 0 16px; background:var(--paper); }
    .fe-suna input{ flex:1; min-width:0; height:44px; margin:0; appearance:none; background:linear-gradient(var(--ink), var(--ink)) 50% / 100% 2px no-repeat; cursor:pointer; }
    .fe-suna input::-webkit-slider-thumb{ appearance:none; width:14px; height:14px; border-radius:50%; background:var(--ink); }
    .fe-suna input::-moz-range-thumb{ width:14px; height:14px; border:0; border-radius:50%; background:var(--ink); }
    .fe-suna button{ width:50px; height:44px; padding:0; border:0; background:none; color:inherit; font:700 13px/1 "Zen Kaku Gothic New", "Hiragino Sans", sans-serif; cursor:pointer; }
    .fe-suna button[aria-pressed=true]{ background:linear-gradient(var(--ink), var(--ink)) 50% 32px / 26px 2px no-repeat; }
    .fe-suna input:focus-visible, .fe-suna button:focus-visible{ outline:2px solid var(--ink); outline-offset:-5px; }`,
  js:(root) => {
    const [photo, view] = root.querySelectorAll('canvas'), gl = view.getContext('webgl'), range = root.querySelector('input'), out = root.querySelector('output');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, TIME = 2600, INK = '#a01f1c', PAPER = '#f5dfd3', DOTS = [1, 3];   // 点の大きさ（px）
    let W = 0, H = 0, dot = 1, job = 0, frame = 0, clock;

    // ここが主役：8×8のしきい値の表（Bayer）を式で作り、写真の明るさと比べて、点を打つか打たないかだけを決める
    const FRAG = `precision highp float;
      uniform sampler2D morning, noon, evening; uniform vec3 ink, paper; uniform vec2 grid; uniform float hour; varying vec2 uv;
      float table2(vec2 p){ p = floor(p); return fract(p.x / 2. + p.y * p.y * .75); }
      float table4(vec2 p){ return table2(p * .5) * .25 + table2(p); }
      float table8(vec2 p){ return table4(p * .5) * .25 + table2(p); }
      void main(){
        vec3 all = vec3(0.);                                     // 点1つ分の広さを9か所で読んで、平均する
        for (int i = 0; i < 9; i++){ vec2 at = uv + (vec2(mod(float(i), 3.), floor(float(i) / 3.)) - 1.) / 3. / grid; all += vec3(texture2D(morning, at).r, texture2D(noon, at).r, texture2D(evening, at).r) / 9.; }
        float toNoon = smoothstep(8., 11.5, hour), toEvening = smoothstep(11.5, 15., hour), low = abs(hour - 11.5) / 6.5;
        float side = 1. - 2. * smoothstep(10.75, 12.5, hour), high = all.y + (all.x - all.z) * side * .32;   // 昼も、午前は左、午後は右の面を少し暗く残す
        float light = mix(mix(all.x, high, toNoon), all.z, toEvening) - .18 * low * low * low;   // 朝から昼、昼から夕方へ。日が低いほど、暗く
        gl_FragColor = vec4(light > table8(gl_FragCoord.xy) + .008 ? paper : ink, 1.);
      }`;
    const start = () => {
      const program = gl.createProgram(), add = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s); };
      add(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }'); add(gl.FRAGMENT_SHADER, FRAG);
      gl.linkProgram(program); gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // 画面をおおう、大きな三角形1枚
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      [0, 1, 2].forEach((n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); });
      const at = (name) => gl.getUniformLocation(program, name), rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
      gl.uniform1i(at('noon'), 1); gl.uniform1i(at('evening'), 2); gl.uniform3fv(at('ink'), rgb(INK)); gl.uniform3fv(at('paper'), rgb(PAPER)); return at;
    };
    const uniform = gl ? start() : view.remove();              // WebGL が使えない時は、2色でぬった下の写真が見える
    const draw = () => {
      const h = Number(range.value); out.value = Math.floor(h) + ':' + String(h % 1 * 60).padStart(2, '0'); range.setAttribute('aria-valuetext', out.value);
      if (gl && W){ view.width = Math.ceil(W / dot); view.height = Math.ceil(H / dot); gl.viewport(0, 0, view.width, view.height); gl.uniform2f(uniform('grid'), view.width, view.height); gl.uniform1f(uniform('hour'), h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    };
    const play = () => {                                       // 見本なので、開いた時に1回だけ、朝から夕方まで進める
      clock = view.animate(null, { duration:TIME });          // 時計。止める・遅くするが、これ1つで済む
      const tick = () => { const p = clock.playState === 'finished' ? 1 : (clock.currentTime || 0) / TIME; range.value = 5 + 11.5 * p * p * (3 - 2 * p); draw(); if (p < 1) frame = requestAnimationFrame(tick); };
      clock.ready.then(tick, () => 0);
    };

    // 絵：自分のサイトでは、ここを写真（<img>）に替える。砂の高さを式で決め、手前から奥へ順に見て、面のかたむきに右（朝）・上（昼）・左（夕方）から光を当てる
    const join = (a, b, soft) => { const h = Math.max(0, soft - Math.abs(a - b)) / soft; return Math.max(a, b) + h * h * soft * .25; };   // 2つの山を、なめらかにつなぐ
    const sand = (x, z) => {
      const u = (1 / Math.min(z, 560) - 1 / 520) / (1 / 170 - 1 / 520), d = x - Math.min(z, 560) / 1.75 * (.25 - .2 * u + .1 * Math.sin(u * 6.4 - 1.3));   // 稜線：頂上から手前へ、S字に下りる。d は、そこからの遠さ
      const top = 128 * Math.max(0, 1 - (z < 520 ? (520 - z) / 470 : (z - 520) / 330)); let h = join(4 * Math.sin(x / 90 + z / 70) + 5, top - Math.abs(d) * (d < 0 ? .56 : .6), 6);
      for (const [px, pz, tall, slope] of [[-470, 1150, 175, .42], [520, 1300, 170, .45], [60, 2300, 215, .4]]) h = join(h, tall - Math.hypot((x - px) * slope, (z - pz) * .35) - 14 * Math.sin(z / 160 + px), 8);   // 奥の砂丘
      return h;
    };
    const paint = async (k, rests) => {                         // k：1pxを何点で描くか。rests：8ミリ秒ごとに手を空ける。続けて描くと、その間ページが固まる
      const mine = job, w = Math.ceil(W * k), h = Math.ceil(H * k), pictures = [-1, 0, 1].map(() => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }), images = pictures.map((c) => c.getContext('2d').createImageData(w, h));
      const put = (n, x, y, v) => images[n].data.set([v * 255, v * 255, v * 255, 255], (y * w + x) * 4);
      for (let sx = 0, from = performance.now(); sx < w; sx++){
        for (let y = 0; y < h; y++){ const t = Math.max(0, Math.min(1, (y / h - .28) / .24)), glow = t * t * (3 - 2 * t); put(0, sx, y, glow * (.55 + .4 * sx / w)); put(1, sx, y, glow * .32); put(2, sx, y, glow * (.95 - .4 * sx / w)); }   // 空：地平線の近くだけ明るい
        for (let z = 70, low = h; z < 2800 && low > 0; z *= 1 + .005 / k){
          const x = (sx / w - .5) * W / H * z / 1.75, tall = sand(x, z), y = Math.max(0, Math.ceil(h * (.6 + (52 - tall) * 1.75 / z))); if (y >= low) continue;
          const e = .6 + z / 400, wind = .11 * Math.sin((z + x * .35 + 16 * Math.sin(x / 37)) * .2) * Math.exp(-z / 300), dx = (sand(x + e, z) - sand(x - e, z)) / e / 2 + wind, dz = (sand(x, z + e) - sand(x, z - e)) / e / 2;   // wind：風のもよう
          const face = (sun) => Math.max(0, dx * sun * .86 + .36 - dz * .18) / Math.hypot(dx, dz, 1), up = Math.max(0, Math.min(1, tall / 130)), r = z / 140;
          const side = (lit) => lit * (.92 + .4 * up) + (1 - lit) * .16 * (1 - up) ** 2 + (1 - Math.exp(-z / 2200)) * .1, edge = Math.max(0, 2 * tall - sand(x - r, z) - sand(x + r, z)) / r;   // edge：とがった稜線。昼だけ、細く暗くする
          const all = [side(face(-1)), face(0) * 1.5 + .27 - edge * .6, side(face(1))]; while (low > y){ low--; all.forEach((v, n) => put(n, sx, low, v)); }
        }
        if (rests && performance.now() - from > 8){ await new Promise((next) => setTimeout(next)); from = performance.now(); if (mine !== job) return; }   // 大きさが変わったら、古い絵はそこでやめる
      }
      pictures.forEach((c, n) => { c.getContext('2d').putImageData(images[n], 0, 0); if (gl){ gl.activeTexture(gl.TEXTURE0 + n); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); } });
      const pen = photo.getContext('2d'); photo.width = W; photo.height = H; pen.drawImage(pictures[2], 0, 0, W, H);
      pen.globalCompositeOperation = 'screen'; pen.fillStyle = INK; pen.fillRect(0, 0, W, H); pen.globalCompositeOperation = 'multiply'; pen.fillStyle = PAPER; pen.fillRect(0, 0, W, H); draw();
    };
    const size = new ResizeObserver(() => {
      const first = !W && gl && !still, box = photo.parentNode; W = box.clientWidth; H = box.clientHeight; if (!W) return; job++;
      if (first) range.value = 5; paint(.25); paint(1, true); if (first) play();   // まず粗く、すぐに出す。それから、細かく描き直す
    });
    size.observe(photo.parentNode); view.addEventListener('webglcontextlost', () => view.remove());
    const buttons = [...root.querySelectorAll('button')], pick = (i) => { dot = DOTS[i]; buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); if (W) draw(); };
    buttons.forEach((b, i) => b.addEventListener('click', () => pick(i))); pick(0);
    range.addEventListener('input', () => { cancelAnimationFrame(frame); clock?.cancel(); draw(); });
    return () => { job = 0; cancelAnimationFrame(frame); size.disconnect(); clock?.cancel(); gl?.getExtension('WEBGL_lose_context')?.loseContext(); };
  },
}),

/* ---------- 12. 動いた分だけ色がずれる ---------- */
WD.item({
  cls:'fe-odori', name:'動いた分だけ色がずれる（RGBずれ）', en:'RGB shift on scroll velocity', tags:['横に送る','速さ'], hint:'左右に引く',
  desc:'赤・緑・青を別々の場所から読むと、版がずれた印刷のように色がにじむ。<b>ずらす幅を、送る速さに合わせる</b>と、はやく引いた時だけ色がほどけ、止まるとぴたりと重なる。止まっている間はずらさないので、字は読みやすい。',
  prompt:'ダンス公演のトップで、3つの演目を横に引いて送れるようにして。帯の絵を WebGL で描き、送る速さに比例して、赤は後ろ・青は前から読んで最大24pxずらす。上下の中ほどほど大きくずらし、布がたわむように。指を離すと近い演目に止まり、ずれも0にもどる。開いた時は、3つを一度にすべらせて見せる。「前」「次」のボタンでも送れるように。動きを減らす設定では、すべらせずに替えて。',
  html:`
    <div class="band"><canvas role="img"></canvas><canvas aria-hidden="true"></canvas></div>
    <p aria-live="polite"></p>
    <div class="turn"><button type="button">前</button><button type="button">次</button></div>`,
  css:`
    .fe-odori{ --ground:#dcdedb; --ink:#14161a; background:var(--ground); color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; }
    .fe-odori .band{ position:absolute; inset:0 0 46px; overflow:hidden; cursor:grab; touch-action:pan-y; user-select:none; }
    .fe-odori .band:active{ cursor:grabbing; }
    .fe-odori canvas{ position:absolute; left:0; top:0; height:100%; }
    .fe-odori canvas + canvas{ width:100%; }
    .fe-odori p{ position:absolute; left:15px; bottom:0; margin:0; font-size:13px; font-weight:700; line-height:46px; font-variant-numeric:tabular-nums; }
    .fe-odori .turn{ position:absolute; right:5px; bottom:1px; display:flex; }
    .fe-odori button{ width:44px; height:44px; padding:0; border:0; background:none; color:inherit; font-size:14px; font-weight:700; cursor:pointer; }
    .fe-odori button[aria-disabled=true]{ color:#8b8e8f; cursor:default; }
    .fe-odori button:focus-visible{ outline:2px solid var(--ink); outline-offset:-5px; }`,
  js:(root) => {
    const band = root.querySelector('.band'), [photo, view] = band.children, gl = view.getContext('webgl'), note = root.querySelector('p'), [back, ahead] = root.querySelectorAll('button');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, NAMES = ['ほどく', 'たわむ', 'ひらく'], DAYS = ['10月8日（金）19時', '10月9日（土）18時', '10月10日（日）15時'], MORE = 90;   // 帯の両端の余分（px）。端より先へ引いた時に見える所
    let W = 0, H = 0, page = 0, x = 0, shift = 0, hold = null, frame = 0, last = 0, seen = true;

    // ここが主役：赤・緑・青を、送る速さの分だけ離れた3か所から読む。止まれば shift が0になり、ぴたりと重なる
    const FRAG = `precision highp float;
      uniform sampler2D strip; uniform vec2 size; uniform float x, shift; varying vec2 uv;
      vec3 at(float px){ return texture2D(strip, vec2((px + 90.) / (size.x * 3. + 180.), uv.y)).rgb; }   // 帯は、両端に90pxずつ余分がある
      void main(){
        float bend = shift * (.35 + .65 * sin(uv.y * 3.14)), px = uv.x * size.x + x - bend * .8;   // 中ほどほど大きく遅れて、布のようにたわむ
        gl_FragColor = vec4(at(px - bend).r, at(px).g, at(px + bend).b, 1.);
      }`;
    const start = () => {
      const program = gl.createProgram(), add = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s); };
      add(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }'); add(gl.FRAGMENT_SHADER, FRAG);
      gl.linkProgram(program); gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // 画面をおおう、大きな三角形1枚
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
      return (name) => gl.getUniformLocation(program, name);
    };
    const uniform = gl ? start() : view.remove();              // WebGL が使えない時は、下の帯の絵を、そのまま横に送る

    const clock = root.animate(null, { duration:1e7, iterations:Infinity });   // 時計。止める・遅くするが、これ1つで済む
    const tick = () => {
      if (!still) frame = requestAnimationFrame(tick);         // 動きを減らす設定では、くり返さずに1枚だけ描く
      if (!seen && !still) return;
      const t = clock.currentTime / 1000, d = Math.min(.05, t - last), old = x; last = t; if (!still && !(d > 0)) return;
      const goal = hold ? hold.x : page * W, ease = (speed) => still ? 1 : 1 - Math.exp(-d * speed);
      x += (goal - x) * ease(hold ? 26 : 4.4);
      shift = still ? 0 : shift + (Math.max(-24, Math.min(24, (x - old) / d * .03)) - shift) * ease(14);   // 1秒に800px送ると、24pxずれる。止まれば0
      if (!gl) return void (photo.style.translate = -x - MORE + 'px 0');
      gl.uniform2f(uniform('size'), W, H); gl.uniform1f(uniform('x'), x); gl.uniform1f(uniform('shift'), shift); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const turn = (n) => { page = Math.max(0, Math.min(2, n)); note.textContent = DAYS[page]; photo.setAttribute('aria-label', '演目「' + NAMES[page] + '」。大きな字の上を、細い絹の糸が流れる'); back.setAttribute('aria-disabled', page === 0); ahead.setAttribute('aria-disabled', page === 2); if (still && W) tick(); };

    // 絵：自分のサイトでは、ここを写真（<img>）に替える。細い線を少しずつずらして重ね、ねじれた絹に見せる
    const silk = (pen, count, color, y0, spread, s) => {
      pen.strokeStyle = color;
      for (let i = 0; i < count; i++){
        const t = i / count; pen.beginPath();
        for (let px = -MORE - 6; px <= W * 3 + MORE + 6; px += 6){ const u = px / W; pen.lineTo(px, H * (y0 + spread * Math.sin(u * 2.3 + t * 2.5 + s) * Math.cos(u * 1.27 - t * 1.4 + s) + (t - .5) * spread * 1.5 * Math.sin(u * 1.9 + s * 1.7))); }
        pen.stroke();
      }
    };
    const paint = (k) => {
      const pen = photo.getContext('2d'), px = Math.min((W - 18) / 3, H * .62), above = (H - px * 1.12) / H; pen.setTransform(k, 0, 0, k, MORE * k, 0); pen.fillStyle = '#dcdedb'; pen.fillRect(-MORE, 0, W * 3 + MORE * 2, H); pen.lineWidth = .7;
      silk(pen, 260, 'rgba(20,24,30,.15)', above * .4, above * .35, .4);   // 糸は、字の上の空いた所を通し、字には重ねない
      silk(pen, 90, 'rgba(240,242,238,.5)', .66, .3, 2.1);
      const foot = pen.createLinearGradient(0, H - 34, 0, H); foot.addColorStop(0, '#dcdedb00'); foot.addColorStop(1, '#dcdedb'); pen.fillStyle = foot; pen.fillRect(-MORE, H - 34, W * 3 + MORE * 2, 34);   // 下の文字の地へ、なじませる
      pen.fillStyle = '#14161a'; pen.font = `900 ${px}px "Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif`;
      NAMES.forEach((name, i) => pen.fillText(name, W * i + 7, H - px * .3));
    };
    const resize = () => {
      const old = W, k = Math.min(devicePixelRatio || 1, 2, 4000 / (band.clientWidth * 3 + MORE * 2)); W = band.clientWidth; H = band.clientHeight; if (!W) return;
      photo.width = (W * 3 + MORE * 2) * k; photo.height = H * k; photo.style.width = W * 3 + MORE * 2 + 'px'; paint(k); x = old ? x * W / old : still ? 0 : W * 2;   // 開いた時は、終わりから始めへ、一気にすべらせる
      if (gl){ view.width = W * k; view.height = H * k; gl.viewport(0, 0, view.width, view.height); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo); }
      if (!frame) tick();
    };
    const size = new ResizeObserver(resize), watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    size.observe(band); watch.observe(root); document.fonts.addEventListener('loadingdone', resize); view.addEventListener('webglcontextlost', () => view.remove());

    band.addEventListener('pointerdown', (e) => { band.setPointerCapture(e.pointerId); hold = { from:e.clientX, base:x, x }; });
    band.addEventListener('pointermove', (e) => { if (!hold) return; const to = hold.base + (hold.from - e.clientX) * 1.3, end = Math.max(0, Math.min(W * 2, to)); hold.x = end + (to - end) / (1 + Math.abs(to - end) / 40); if (still) tick(); });   // 端から先は重くして、40pxで止める
    const drop = () => { if (!hold) return; const moved = hold.x - hold.base; hold = null; turn(Math.abs(moved) > 40 ? Math.round((x + moved * .35) / W) : page); };
    band.addEventListener('pointerup', drop); band.addEventListener('pointercancel', drop);
    back.addEventListener('click', () => turn(page - 1)); ahead.addEventListener('click', () => turn(page + 1)); turn(0);
    return () => { cancelAnimationFrame(frame); size.disconnect(); watch.disconnect(); clock.cancel(); document.fonts.removeEventListener('loadingdone', resize); gl?.getExtension('WEBGL_lose_context')?.loseContext(); };
  },
}),

] });
})();
