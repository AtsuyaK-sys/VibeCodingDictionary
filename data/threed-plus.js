/* 3D・WebGL・シェーダー辞典 — あとから足した項目（見本とコードを1つの元から作る。WD は data/web-design-core.js） */
(function(){
WD.add('shader', { before:'シェーダーの用語', title:'サイトの演出に使うシェーダー',
  note:'three.js などの部品は使わず、<b>写真の上に、画面をおおう板を1枚重ねて</b>、その板をシェーダーで塗る。どの見本も組み立ては同じで、下の写真を <code>&lt;img&gt;</code> に替えれば自分のサイトで使える。WebGL が使えない時は、下の写真がそのまま見える。',
  items:[
/* ---------- 7. 水面のようにゆがむ ---------- */
WD.item({
  cls:'fe-pool', name:'カーソルで、写真が水面のようにゆがむ', en:'water ripple distortion', tags:['写真','カーソル'], hint:'水面をなでる',
  desc:'シェーダーで写真を読む場所を、<b>波の形に少しずらす</b>と、水ごしに見たようにゆらぐ。カーソルが通った所から輪が広がり、2秒ほどで消える。水・ガラス・熱気を感じさせたい写真に。字は、ゆがむ写真と別に置けば読みやすいまま。',
  prompt:'市民プールのページの、いちばん上の写真を、水面のようにゆらして。写真の上に WebGL の canvas を重ね、カーソルが26px進むごとに波の輪を1つ出す。輪は1秒に110pxの速さで広がり、弱くなって2秒ほどで消える。写真は最大で10pxほどずらし、波の斜面に光と影も付けて。押した時は大きな輪に。輪は同時に8個まで。WebGL が使えない時は、写真をそのまま見せて。',
  head:`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600&text=035678m&display=swap">`,
  html:`
    <canvas class="photo" role="img" aria-label="朝の光がゆれる、プールの底のタイルと、50mの文字"></canvas>
    <canvas class="view" aria-hidden="true"></canvas>
    <h5>朝いちばんの水。</h5>
    <p><b>ゆうなぎ市民プール</b><span>7月3日（土）6時から</span></p>`,
  css:`
    .fe-pool{ --ink:#04272f; background:#7cc4c4; color:var(--ink); font-family:"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic UI", sans-serif; cursor:crosshair; }
    .fe-pool canvas{ position:absolute; inset:0; width:100%; height:100%; touch-action:pan-y; }
    .fe-pool h5, .fe-pool p{ position:absolute; margin:0; pointer-events:none; }
    .fe-pool h5{ right:16px; top:16px; font-size:15px; font-weight:700; line-height:1; writing-mode:vertical-rl; }
    .fe-pool p{ left:16px; right:16px; bottom:13px; display:flex; justify-content:space-between; font-size:12px; font-weight:500; line-height:1.4; white-space:nowrap; }
    .fe-pool span{ font-family:"Barlow Condensed", "Zen Kaku Gothic New", "Hiragino Sans", sans-serif; font-size:14px; }`,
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
          push += to / max(far, 1.) * sin(front * .17) * exp(-front * front / 700. - age * 1.7) * drops[i].w * step(0., age);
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
    const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5; return s - Math.floor(s); };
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
    root.addEventListener('pointermove', (e) => { const p = at(e); if (still || Math.hypot(p[0] - from[0], p[1] - from[1]) < 26) return; from = p; drop(...p, .8); });
    root.addEventListener('pointerdown', (e) => { drop(...at(e), 1.2); if (still && gl) tick(); });
    view.addEventListener('webglcontextlost', () => view.remove());
    return () => { cancelAnimationFrame(frame); size.disconnect(); watch.disconnect(); clock.cancel(); document.fonts.removeEventListener('loadingdone', resize); gl?.getExtension('WEBGL_lose_context')?.loseContext(); };
  },
}),

] });
})();
