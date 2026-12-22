/* 3Dの動き表現集 — 素材
   素材の手ざわりが主役。どれも「光がその素材でどう返るか」を先に決め、動きはそれを見せるために付ける。
   映りこみは、大きな面の光を並べた部屋を式（GLSL の room）か小さな場面で作り、見本ごとに変える。画像ファイルは使わない。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, rng, noise, fbm, Spring } = MX, PI = Math.PI;
const items = [];
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
// 左上の一言。時刻ではなく、計算した状態から決めて出す
const caption = (S, color) => { const p = document.createElement('p'); p.className = 'mx-d-material-cap'; p.style.color = color; p.setAttribute('aria-hidden', 'true'); S.box.append(p); let was = null; return (s) => { if (s !== was){ was = s; p.textContent = s; } }; };
const NOISE = `
float h1(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb2(vec2 p){ return n2(p) * .5 + n2(p * 2.03 + 7.1) * .27 + n2(p * 4.1 + 3.7) * .15 + n2(p * 8.3 + 1.3) * .08; }
`;
// 明るさをまとめて、画面の色にする（ACES に近い式＋sRGB）
const TONE = `
vec3 tone(vec3 c){ c = max(c, 0.); c = (c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14); return pow(clamp(c, 0., 1.), vec3(1. / 2.2)); }
`;
// 四角い面の光に、向き d の線が当たるか。c＝中心、n＝面の向き、u＝横の向き、s＝半分の大きさ、f＝ふちのぼけ
const SOFTBOX = `
float softbox(vec3 p, vec3 d, vec3 c, vec3 n, vec3 u, vec2 s, float f){ float k = dot(d, n); if (k > -1e-3) return 0.; float t = dot(c - p, n) / k; if (t < 0.) return 0.; vec3 q = p + d * t - c, v = cross(n, u); vec2 a = abs(vec2(dot(q, u), dot(q, v))) - s; return smoothstep(f, -f, a.x) * smoothstep(f, -f, a.y); }
`;
/* ---------- シンバル（溝の向きと光の扇） ---------- 単位は、シンバルの半径を1とする */
items.push({ name:'シンバル：ゆれる円盤の上を、光の扇が走る', en:'Anisotropic Cymbal', h:460, wide:true, tags:['3D', '金属', '筋のある反射', 'ゆれて止まる'],
  desc:'灯りは動いていません。<b>光の扇を走らせているのは、円盤のかたむきだけ</b>です。シンバルの表面には、輪の形の細い溝がびっしり並んでいます。光は溝と直角の向きにだけ広がるので、丸い点にはならず、中心からふちへのびる扇になります。下のボタンで溝をまっすぐにすると光もまっすぐな帯に、溝をなくすと灯りの四角い形がそのまま映ります。円盤を押すと、その場所をたたけます。金属のつまみ・時計・調理器具を、本物の金属に見せたいときの手本です。',
  init:(el) => { let st = null; const off = MX.view3(el, (S) => {
    const { T, w } = S, nar = w < 600, say = caption(S, '#f3e6c4'), cam = S.cam; if (nar){ cam.fov = 2 * Math.atan(Math.tan(16 * PI / 180) * 1.32 / S.asp) * 180 / PI; cam.updateProjectionMatrix(); }
    // 奥の壁：暗い緑青。左上だけ、灯りがにじむ
    const wall = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest:false, depthWrite:false, uniforms:{ uA:{ value:S.asp } }, vertexShader:'varying vec2 u; void main(){ u = position.xy; gl_Position = vec4(position.xy, .999, 1.); }', fragmentShader:NOISE + TONE + `varying vec2 u; uniform float uA; void main(){ vec2 p = vec2(u.x * uA, u.y); float g = exp(-dot(p - vec2(-.9, .75), p - vec2(-.9, .75)) * .55); vec3 c = mix(vec3(.006, .022, .022), vec3(.026, .10, .092), g); c += (h2(gl_FragCoord.xy) - .5) * .003; gl_FragColor = vec4(tone(c * 1.5), 1.); }` })); wall.frustumCulled = false; wall.renderOrder = -10; S.scene.add(wall);
    // まわりの部屋（映りこみ）：上に大きな四角い灯り、右奥に細い灯り、床の照り返し
    const ROOM = NOISE + TONE + SOFTBOX + `
      vec3 room(vec3 p, vec3 d){ vec3 c = mix(vec3(.05, .045, .035), vec3(.10, .085, .06), smoothstep(-.3, .9, d.y)); c += vec3(.16, .09, .04) * smoothstep(0., -.8, d.y); c += vec3(1., .8, .55) * .55 * exp(-dot(d - vec3(.1, .62, -.78), d - vec3(.1, .62, -.78)) * 5.);
        c += vec3(1., .93, .8) * 9. * softbox(p, d, vec3(-1.6, 4.2, .6), normalize(vec3(.35, -1., -.12)), normalize(vec3(1., .35, 0.)), vec2(1.0, .8), .5);
        c += vec3(.62, .85, 1.) * 5. * softbox(p, d, vec3(4.2, 1.7, -2.6), normalize(vec3(-1., -.3, .55)), vec3(0., 1., 0.), vec2(1.7, .3), .3);
        c += vec3(1., .55, .25) * 1.6 * softbox(p, d, vec3(-4., .6, -3.), normalize(vec3(1., 0., .8)), vec3(0., 1., 0.), vec2(.9, .5), .3); return c; }`;
    const U = { uMode:{ value:new T.Vector3(1, 0, 0) }, uRing:{ value:new T.Vector4() }, uHit:{ value:new T.Vector2() } };
    // 断面：カップ（中央のふくらみ）→ ゆるい反り → うすいふち
    const pr = []; const hgt = (r) => { const b = .27; return (r < b ? .115 * Math.pow(Math.cos(r / b * PI / 2), .8) : 0) + .085 * (1 - Math.pow(r, 1.9)); };
    for (let i = 0; i <= 90; i++){ const r = .028 + (1 - .028) * i / 90; pr.push(new T.Vector2(r, hgt(r))); } pr.push(new T.Vector2(1.003, -.004), new T.Vector2(.998, -.011)); for (let i = 40; i >= 0; i--){ const r = .028 + (.99 - .028) * i / 40; pr.push(new T.Vector2(r, hgt(r) - .013)); }
    const geo = new T.LatheGeometry(pr, 160);
    const mat = new T.ShaderMaterial({ uniforms:U, side:T.DoubleSide, vertexShader:`varying vec3 vO, vP, vN; varying mat3 vM; uniform vec4 uRing;
      void main(){ vO = position; vec3 q = position; float r = length(q.xz), a = atan(q.z, q.x); q.y += r * r * r * (uRing.x * cos(2. * a + uRing.w) + uRing.y * cos(3. * a - uRing.w) + uRing.z * cos(5. * a)); vec4 wp = modelMatrix * vec4(q, 1.); vP = wp.xyz; vM = mat3(modelMatrix); vN = normalize(vM * normal); gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader:ROOM + `varying vec3 vO, vP, vN; varying mat3 vM; uniform vec3 uMode; uniform vec4 uRing;
      // 溝1本ずつの傾き。細かい溝は光の広がりに、太い溝は模様に使う
      float groove(float r){ float f = r * 150.; return (n2(vec2(f, 1.)) - .5) * .15 + (n2(vec2(f * .31, 5.)) - .5) * .12; }
      void main(){ vec3 V = normalize(vP - cameraPosition), N = normalize(vN); if (dot(N, V) > 0.) N = -N; float r = length(vO.xz), a = atan(vO.z, vO.x), up = step(0., (transpose(vM) * N).y);
        vec3 R3 = normalize(vM * vec3(vO.x / max(r, 1e-3), 0., vO.z / max(r, 1e-3))); vec3 B = normalize(R3 - N * dot(R3, N)), Tn = cross(N, B);      // B：溝と直角（半径の向き）
        // たたいて作った浅いくぼみ
        vec2 q = vO.xz * 9.; float e = .05, d0 = n2(q), dx = n2(q + vec2(e, 0.)) - d0, dz = n2(q + vec2(0., e)) - d0; vec3 dent = vM * vec3(dx, 0., dz) / e * .035;
        // ふちの波（たたいた直後の細かいふるえ）
        float rr = r * r; float wv = rr * 1.6; vec3 rip = B * wv * (uRing.x * cos(2. * a + uRing.w) + uRing.y * cos(3. * a - uRing.w) + uRing.z * cos(5. * a)) - Tn * rr * (2. * uRing.x * sin(2. * a + uRing.w) + 3. * uRing.y * sin(3. * a - uRing.w) + 5. * uRing.z * sin(5. * a));
        float bell = smoothstep(.265, .255, r), gr = groove(r) * (1. - bell * .7);
        vec3 lin = normalize(vM * vec3(1., 0., 0.)); lin = normalize(lin - N * dot(lin, N)); vec3 lb = cross(N, lin); float lg = (n2(vec2(vO.z * 170., vO.x * 3.)) - .5) * .16;
        vec3 Nb = normalize(N + dent + rip + uMode.x * B * gr + uMode.y * lb * lg);
        vec3 ax = uMode.y > .5 ? lb : B, ay = uMode.y > .5 ? lin : Tn; float sx = uMode.z > .5 ? .012 : mix(.30, .16, bell), sy = uMode.z > .5 ? .012 : .022;
        // 溝と直角の向きにだけ大きく散らして、部屋の光を集める
        vec3 c = vec3(0.); float W = 0., j = h2(gl_FragCoord.xy) - .5; for (int i = 0; i < 22; i++){ float k = (float(i) + .5 + j * .9) / 22. * 2. - 1.; float g = exp(-k * k * 2.6); vec3 n = normalize(Nb + ax * k * sx * 1.7 + ay * sy * sin(float(i) * 2.4 + j * 6.)); vec3 L = reflect(V, n); float z = max(dot(L, N), 0.); c += room(vP, L) * g * z; W += g; } c /= W;
        vec3 br = mix(vec3(.95, .62, .24), vec3(.86, .50, .17), n2(vO.xz * 3.)); float fr = pow(1. - max(dot(-V, N), 0.), 5.); br = mix(br, vec3(1., .9, .7), fr);
        // 手の油とくもり：少し暗く、少し赤い
        float old = smoothstep(.45, .8, fb2(vO.xz * 3.1 + 4.)) * .35 + bell * .12; br *= mix(vec3(1.), vec3(.66, .52, .42), old);
        br *= 1. - .35 * smoothstep(.02, 0., abs(r - .262)); c *= br; if (up < .5) c *= .45; c *= smoothstep(.03, .11, r) * .5 + .5;
        gl_FragColor = vec4(tone(c * 1.25), 1.); }` });
    // つり下げの軸：傾きは軸のまわりのふりこ
    const piv = S.group(), cy = new T.Mesh(geo, mat); cy.position.y = -.10; piv.add(cy);
    const std = (base, x) => new T.ShaderMaterial({ side:T.DoubleSide, uniforms:{ uC:{ value:new T.Color(base) }, uR:{ value:x } }, vertexShader:'varying vec3 vP, vN; void main(){ vec4 q = modelMatrix * vec4(position, 1.); vP = q.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * q; }', fragmentShader:ROOM + `varying vec3 vP, vN; uniform vec3 uC; uniform float uR; void main(){ vec3 V = normalize(vP - cameraPosition), N = normalize(vN), c = vec3(0.); if (dot(N, V) > 0.) N = -N; for (int i = 0; i < 8; i++){ float a = float(i) * 2.4 + h2(gl_FragCoord.xy) * 6.28; vec3 n = normalize(N + vec3(cos(a), sin(a * 1.7), sin(a)) * uR * sqrt(float(i) / 8.)); c += room(vP, reflect(V, n)); } c /= 8.; float d = max(dot(N, normalize(vec3(-.4, 1., .2))), 0.); vec3 o = uR > .5 ? uC * (.05 + 1.1 * d) + c * .02 : c * uC; gl_FragColor = vec4(tone(o * 1.25), 1.); }` });
    const steel = std('#c9ced2', .12), felt = std('#7a1f22', 1), wood = std('#c98f55', 1);
    const lathe = (p, m, y) => { const o = new T.Mesh(new T.LatheGeometry(p.map(([a, b]) => new T.Vector2(a, b)), 40), m); o.position.y = y; S.scene.add(o); return o; };
    const rod = lathe([[0, .3], [.020, .3], [.024, .29], [.024, -9], [.0, -9]], steel, 0), f1 = lathe([[.026, .05], [.07, .05], [.082, .038], [.082, .012], [.07, 0], [.026, 0]], felt, .105);
    lathe([[.026, .07], [.034, .07], [.036, .06], [.036, .01], [.03, 0]], steel, .157); { const wg = new T.Mesh(new T.CapsuleGeometry(.016, .13, 6, 16), steel); wg.rotation.z = PI / 2; wg.position.y = .20; S.scene.add(wg); }
    lathe([[.03, 0], [.09, -.004], [.095, -.02], [.05, -.03], [.05, -.16], [.04, -.17]], steel, -.03);
    // ばち
    const stick = S.group(), sg = new T.Mesh(new T.LatheGeometry([[0, 0], [.018, .004], [.032, .03], [.034, .06], [.022, .11], [.020, .14], [.036, .5], [.046, 1], [.048, 2.6], [0, 2.62]].map(([a, b]) => new T.Vector2(a, b)), 28), wood); stick.add(sg); sg.rotation.x = PI / 2;
    // 傾き（x・z の向き）。軸で支えたふりことして、2つの向きに少しちがう速さでゆれる
    let ax = 0, az = 0, vx = 0, vz = 0, ring = 0, ph = 0, since = 9, near = 0, swing = 0; const HZ = .62, LOOP = 9.5, HITS = [[.9, 1], [6.1, .62]], REST = [.0, .0];
    const hit = (x, z, f) => { const L = Math.hypot(x, z) || 1; vx += z / L * -f * 0 + (-z) * 0; vx += z * f * 1.35; vz -= x * f * 1.35; ring = Math.min(1.2, ring + f); since = 0; };
    let done = -1, tm = 0, man = -9; const SP = [.62, .74];      // ばちが当たる所（手前の右）
    const run = (dt) => { const w1 = TAU * HZ, z = .062; const n = 3, h = dt / n; for (let i = 0; i < n; i++){ vx += (-w1 * w1 * ax - 2 * z * w1 * vx) * h; vz += (-w1 * w1 * 1.13 * az - 2 * z * w1 * vz) * h; ax += vx * h; az += vz * h; } ring *= Math.exp(-dt * 1.15); ph += dt * 9; since += dt; };
    S.sim = (dt) => { tm += dt; const u = mod(tm, LOOP), k = Math.floor(tm / LOOP); HITS.forEach(([t, f], i) => { const id = k * 10 + i; if (u >= t && u < t + .1 && done < id){ done = id; if (tm - man > 5) hit(SP[0], SP[1], f); } }); run(dt); };
    const ray = new T.Raycaster(); S.box.style.cursor = 'pointer'; S.box.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; const b = S.box.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const q = ray.intersectObject(cy)[0]; if (q){ const p = cy.worldToLocal(q.point.clone()); hit(p.x, p.z, .9); man = tm; } });
    S.frame = () => { const m = st ? st.g : 0; U.uMode.value.set(m === 0 ? 1 : 0, m === 1 ? 1 : 0, m === 2 ? 1 : 0); piv.rotation.set(ax + .16, 0, az - .07); const R = ring * .016; U.uRing.value.set(R * Math.cos(ph), R * .8 * Math.cos(ph * 1.37), R * .6 * Math.cos(ph * 1.9), ph * .15);
      const u = mod(tm, LOOP); let sx = 9; for (const [t] of HITS) if (Math.abs(u - t) < Math.abs(sx)) sx = u - t; const lift = sx < 0 ? ease.inQuad(clamp(-sx / .5)) * .9 + 0 : ease.outQuad(clamp(sx / .55)) * .9; const show = tm - man > 5 && Math.abs(sx) < .62; stick.visible = show;
      if (show){ const y = hgt(.96) - .10 + SP[1] * 0; stick.position.set(SP[0] * 1.0, y + .02 + lift * .5, SP[1] * 1.0 + lift * .1); stick.rotation.set(-.12 + lift * .75, .55, 0, 'YXZ'); }
      const tilt = Math.hypot(ax, az), v = Math.hypot(vx, vz); swing = Math.max(tilt, v / (TAU * HZ)); say(m === 1 ? '筋がまっすぐだと、光もまっすぐな帯になる' : m === 2 ? '筋をなくすと、灯りの形がそのまま映る' : since < .5 ? 'ふちを打つ' : swing > .05 ? '円盤がかたむくと、光の扇が走る' : '溝が輪なので、光は中心から扇に開く'); };
  }, { cam:[0, 2.05, 2.75], target:[0, -.13, 0], fov:32, fit:1.62, still:2.2, sun:false, orbit:false, cls:'mx-d-material-cymbal', bg:'#0b2422', label:'暗い緑の部屋で、真ちゅう色のシンバルがゆれ、中心から開く扇形の光が表面を走る' });
    st = MX.panel(el, [['g', '筋の向き', ['輪の筋', 'まっすぐな筋', '筋なし'], 0]]); return off; },
  recipe:[['形', '半径を1として、中央のカップが半径.27・高さ.115、全体の反りが.085、厚みは約.012'], ['光の広がり', '溝と直角の向きに .30、溝の向きに .022。細長く散らすことが、扇の正体'], ['溝', '半径の中に太さのちがう溝を2種類。光の扇の中に細い輪のしまを出す'], ['灯り', '左上に大きな白い四角（少し黄色）、右奥に細長い青白い灯り、左奥に弱い橙。どれも動かさない'], ['ゆれ', '1秒に0.62往復。直角の向きは6%だけ速くして、同じ道を通らせない。約10秒で静まる弱い減衰'], ['1周', '9.5秒。0.9秒に強く、6.1秒に弱く打つ'], ['色', '真ちゅう（明るい所 #fff3c4、暗い所 #8a5a1c 前後）、壁 #2c7b74 から #12302f、フェルト #7a1f22']],
  reduce:'円盤がかたむき、光の扇が開いた1枚で止めます。',
  prompt:`three.js で、スタンドにのったシンバルが打たれてゆれ、表面を「光の扇」が走る場面を作ってください。いちばん大事なのは、光の返り方です。
・構図：カメラは正面の少し上（円盤の中心から見て、上へ約35度）、画角32度。円盤が画面の高さの約7割。背景は深い緑青（#12302f）で、左上だけ灯りがにじんで明るい（#2c7b74）。物は円盤・細い鉄の軸・赤いフェルト・ちょうねじ・木のばちだけ。
・形：断面の線を回して作る（LatheGeometry）。中央に半径27%のカップ、外はゆるい反り、ふちはうすい。平らな円柱は使わない。
・素材：真ちゅう。表面に輪の形の細い溝がある金属として、筋のある反射（異方性）を計算する。面の向きを「溝と直角＝中心からふちへの向き」にだけ大きく（0.30）、溝の向きにはほとんど（0.022）散らした22本の線で、まわりの灯りを調べて平均する。すると光は丸い点にならず、中心から開く扇になる。
・溝は半径に沿った細かいノイズで面の向きをゆらし、扇の中に細い輪のしまを出す。たたいて作った浅いくぼみと、うすい手のくもりも足す。
・灯り：左上に大きな白い四角い面、右奥に細長い青白い面、左奥に弱い橙の面。どれも動かさない。
・動き：0.9秒に、ばちが手前右のふちを打つ。円盤は、軸で支えたふりことして2つの向きにゆれる（1秒に0.62往復、直角の向きは6%速く、減衰は弱く約10秒で静まる）。打った直後だけ、ふちが細かく波打つ。6.1秒に弱くもう一度。1周9.5秒。
・動くのは円盤だけ。光の扇は、かたむきに合わせてひとりでに走る（光に動きを付けない）。
・下に「輪の筋／まっすぐな筋／筋なし」のボタン。散らす向きを変えて、光が扇・帯・灯りの形そのままに変わることを見せる。円盤を押すと、その場所を打つ。
・スマホでは円盤が画面の幅いっぱいに入るまで画角を広げる。動きを減らす設定では、扇が開いた1枚で止める。`,
  code:`// 溝と直角の向き(across)にだけ大きく散らして、まわりの光を集める（フラグメントシェーダー）
vec3 radial = normalize(vec3(p.x, 0., p.z));              // 中心から外へ
vec3 across = normalize(radial - N * dot(radial, N));     // 輪の溝と直角
vec3 along  = cross(N, across);                           // 溝の向き
vec3 sum = vec3(0.); float w = 0.;
for (int i = 0; i < 22; i++){
  float k = (float(i) + .5) / 22. * 2. - 1.;              // -1〜1
  float g = exp(-k * k * 2.6);
  vec3 n = normalize(N + across * k * .30 + along * .022 * sin(float(i) * 2.4));
  sum += room(reflect(view, n)) * g;  w += g;             // room() は灯りのある部屋の色
}
vec3 color = brass * sum / w;` });
TABS.push({ id:'material', label:'素材', icon:'◍',
  intro:'布・金属・ガラス・液体。素材の手ざわりが主役の動きです。',
  sections:[ { title:'素材', layout:'cards lg', items } ] });
const D = '2026年12月23日';
VD.annotate(TABS, {
  'シンバル：ゆれる円盤の上を、光の扇が走る': { source:[['シンバルの作り方（Wikipedia、英語）', 'https://en.wikipedia.org/wiki/Cymbal_making'], ['みがいた金属の筋の光（Wikibooks、英語）', 'https://en.wikibooks.org/wiki/GLSL_Programming/Unity/Brushed_Metal']], checked:D, verify:'ろくろで表面をけずって溝を付けること、筋のある金属では光が丸くならないことを資料で確かめました。扇の形は、その2つから見本の計算で出した物です。ゆれの速さ・灯りの置き方は見本用の値です。' },
});
})();
