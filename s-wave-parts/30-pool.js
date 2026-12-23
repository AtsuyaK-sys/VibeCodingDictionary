
/* ---------- 水のかたまり（3D・白い部屋） ---------- 水面で曲げた光の格子を底へ写し、ますが縮んだ所を明るくする */
items.push({ name:'水の底の光の網：波が虫めがねになる', en:'Caustics', h:460, wide:true, tags:['3D', '水', '屈折', '光'],
  desc:'プールの底でゆれる光の網は、<b>水面のふくらみが虫めがねになって、光を細い線に集めた物</b>です。水だけを四角く切り出して、上からのぞきこみます。タイルのまっすぐな目地が、水面の波でぐにゃりと曲がって見えるのも、同じ「光の曲がり」です。波が低いと光は集まりきらず、底はぼんやり。ちょうどよい高さで線がいちばん細くなり、高すぎると、線がほどけて輪が重なります。水・ガラス・宝石の画面で、影ではなく光の側をゆらしたい時の手本になります。',
  init:(el) => { let st = null, touched = false; const nar = el.clientWidth < 600, BX = nar ? 3 : 6.4, BY = nar ? 1.9 : 1.7, BZ = nar ? 4 : 3.5;
    const Wv = [[.22, 3.1, .3, 0], [2.86, 4.2, .24, 1.7], [-1.05, 4.9, .18, 4.1], [1.75, 5.9, .12, 2.2], [3.5, 8.3, .06, 5.2], [.5, 10.6, .03, .6]], f2 = (v) => v.toFixed(4);
    const HG = `uniform float uT, uA; vec3 wv(vec2 p){ vec3 r = vec3(0.); float s, c, q;` + Wv.map(([a, k, h, ph]) => `q = dot(p, vec2(${f2(Math.cos(a) * k)}, ${f2(Math.sin(a) * k)})) - uT * ${f2(Math.sqrt(k * 1.35))} + ${f2(ph)}; s = sin(q); c = cos(q) * ${f2(h)}; r += vec3(s * ${f2(h)}, c * ${f2(Math.cos(a) * k)}, c * ${f2(Math.sin(a) * k)});`).join('') + ` return r * uA; }
      const vec3 SUN = vec3(.2747, -.9445, -.18); const vec3 BX = vec3(${f2(BX / 2)}, ${f2(BY)}, ${f2(BZ / 2)});`;
    const V = MX.view3(el, (S) => { const { T, scene, G } = S, U = { uT:{ value:0 }, uA:{ value:.1 }, uNet:{ value:null } }, say = caption(S.box);
      S.tone = T.NoToneMapping;
      /* 1. 底に写る光：水面の格子を、曲がった光に沿って底まで運ぶ。1ますが小さくなった分だけ明るい */
      const big = [BX + 1.5, BZ + 1.3], RT = (w, h) => { const r = new T.WebGLRenderTarget(w, h, { type:T.HalfFloatType, minFilter:T.LinearFilter, magFilter:T.LinearFilter, depthBuffer:false }); S.offs.push(() => r.dispose()); return r; };
      const nw = nar ? 384 : 768, nh = Math.round(nw * BZ / BX), net = RT(nw, nh), one = new T.Camera(), sc1 = new T.Scene(), add = { depthTest:false, depthWrite:false, transparent:true, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneFactor, side:T.DoubleSide, uniforms:U };
      const g1 = new T.PlaneGeometry(1, 1, nar ? 170 : 230, nar ? 150 : 120), m1 = new T.Mesh(g1, new T.ShaderMaterial({ ...add, vertexShader:HG + `varying vec2 vO; void main(){ vec2 p = position.xy * vec2(${f2(big[0])}, ${f2(big[1])}); vec3 h = wv(p); vec3 d = refract(SUN, normalize(vec3(-h.y, 1., -h.z)), .75); vec2 q = p + d.xz / -d.y * (BX.y + h.x); vO = p; gl_Position = vec4(q / BX.xz, 0., 1.); }`,
        fragmentShader:`varying vec2 vO; void main(){ vec2 a = dFdx(vO), b = dFdy(vO); float I = abs(a.x * b.y - a.y * b.x) / (${f2(BX / nw)} * ${f2(BZ / nh)}); gl_FragColor = vec4(min(I, 14.)); }` })); m1.frustumCulled = false; sc1.add(m1);
      U.uNet.value = net.texture;
      /* 2. 水のかたまり：目からの線を水の中で曲げ、壁では内側に映し、底に当たるまで追う */
      const water = new T.ShaderMaterial({ uniforms:U, side:T.DoubleSide, vertexShader:HG + `attribute float top; varying vec3 vP, vN; void main(){ vec3 p = position; vN = normal; vec3 h = wv(p.xz); p.y += h.x * top; if (normal.y > .5) vN = normalize(vec3(-h.y, 1., -h.z)); vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
        fragmentShader:HG + NS + `uniform sampler2D uNet; varying vec3 vP, vN;
        vec3 room(vec3 d){ float y = d.y; vec3 c = mix(vec3(.8, .8, .77), vec3(.97, .98, .97), smoothstep(-.1, .7, y)); vec2 q = d.xz / max(y, .05); float w = smoothstep(.75, .7, abs(q.x + .55)) * smoothstep(.55, .5, abs(q.y + 1.2)) * step(.05, y); c += w * (.6 + .4 * step(.04, abs(q.x + .55))) * .9; return c; }
        vec3 bed(vec2 p){ vec2 uv = p / BX.xz * .5 + .5, off = vec2(.004, -.0024); vec3 I = vec3(texture2D(uNet, uv - off).r, texture2D(uNet, uv).r, texture2D(uNet, uv + off).r);
          vec2 t = p / .29, id = floor(t), f = abs(fract(t) - .5), fw = clamp(fwidth(t), vec2(.004), vec2(.5)); vec2 g2 = smoothstep(.47 - fw, .47 + fw, f) * min(vec2(1.), .06 / fw); float gr = 1. - max(g2.x, g2.y); vec3 tile = mix(vec3(.62, .6, .55), mix(vec3(.93, .9, .82), vec3(.86, .87, .83), h1(id)), gr); return tile * (vec3(.36, .39, .4) + vec3(.68, .65, .58) * I); }
        void main(){ vec3 V = normalize(vP - cameraPosition), N = normalize(vN); if (dot(N, V) > 0.) N = -N; float F = .02 + .98 * pow(1. - max(dot(-V, N), 0.), 5.); vec3 d = refract(V, N, .75), p = vP, fog = vec3(.36, .74, .75), abso = vec3(.42, .075, .06), T = vec3(1.), Tb = vec3(0.), c = vec3(0.); vec2 hit = vec2(0.); p.y = min(p.y, BX.y);
          for (int i = 0; i < 4; i++){ vec3 t3 = (sign(d) * vec3(BX.x, 0., BX.z) - p) / d; t3.y = d.y < 0. ? -p.y / d.y : (BX.y - p.y) / d.y; t3 = max(t3, 1e-4) + step(t3, vec3(1e-3)) * vec3(99., d.y < 0. ? 0. : 99., 99.); float t = min(t3.x, min(t3.y, t3.z)); p += d * t; vec3 a = exp(-abso * t * .9); c += T * fog * (1. - a) * .62; T *= a;
            if (t == t3.y){ if (d.y < 0.){ Tb = T; T *= 0.; hit = p.xz; break; } d.y = -d.y; T *= .96; } else if (t == t3.x){ d.x = -d.x; T *= .8; c += T * .03; } else { d.z = -d.z; T *= .8; c += T * .03; } }
          c += Tb * bed(hit) + T * fog * .5;
          c = mix(c, room(reflect(V, N)), F * (vN.y > .5 ? .95 : .55)); if (vN.y > .5){ float g = pow(max(dot(reflect(V, N), -SUN), 0.), 420.); c += g * vec3(1.2); }
          vec3 e = BX - vec3(abs(vP.x), 0., abs(vP.z)); float ed = vN.y > .5 ? min(e.x, e.z) : (abs(vN.z) > .5 ? e.x : e.z); c += vec3(.5, .6, .58) * smoothstep(.022, .004, ed) * .7; if (vN.y < .5){ float hh = BX.y + wv(vP.xz).x - vP.y; c = mix(c, vec3(.94, 1., .98), smoothstep(.03, .012, hh) * .8); c *= .75 + .25 * smoothstep(0., .05, vP.y); }
          gl_FragColor = vec4(c, 1.); }` });
      const face = (w, h, nx, ny, put, n, tp) => { const g = new T.PlaneGeometry(w, h, nx, ny), P = g.attributes.position, N = g.attributes.normal, t = new Float32Array(P.count); for (let i = 0; i < P.count; i++){ const a = P.getX(i), b = P.getY(i), q = put(a, b); P.setXYZ(i, ...q); N.setXYZ(i, ...n); t[i] = tp ? 1 : clamp(q[1] / BY); } g.setAttribute('top', new T.BufferAttribute(t, 1)); const m = new T.Mesh(g, water); m.frustumCulled = false; scene.add(m); };
      face(BX, BZ, nar ? 110 : 180, 90, (a, b) => [a, BY, -b], [0, 1, 0], true); face(BX, BY, 180, 6, (a, b) => [a, b + BY / 2, BZ / 2], [0, 0, 1]); face(BZ, BY, 90, 6, (a, b) => [BX / 2, b + BY / 2, -a], [1, 0, 0]); face(BZ, BY, 90, 6, (a, b) => [-BX / 2, b + BY / 2, a], [-1, 0, 0]); face(BX, BY, 180, 6, (a, b) => [-a, b + BY / 2, -BZ / 2], [0, 0, -1]);
      // 床の影。水を通った光で、真ん中が少し青い
      const fl = new T.Mesh(new T.PlaneGeometry(30, 24), new T.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:U, vertexShader:'varying vec2 vP; void main(){ vP = vec2(position.x, -position.y); gl_Position = projectionMatrix * viewMatrix * vec4(position.x, -.012, -position.y, 1.); }',
        fragmentShader:HG + `varying vec2 vP; float bx(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b; return 1. - smoothstep(-r, r, length(max(q, 0.)) + min(max(q.x, q.y), 0.)); } void main(){ float a = bx(vP - vec2(.35, -.22), BX.xz, .42), k = bx(vP, BX.xz + .02, .16); gl_FragColor = vec4(mix(vec3(.12, .36, .4), vec3(.16, .2, .21), k), a * .4 + k * .3); }` })); scene.add(fl);
      const auto = (t) => .07 + .105 * (.5 - .5 * Math.cos((t + 1.4) * TAU / 15)); let A = auto(0);
      S.frame = (dt, t) => { A = damp(A, touched ? st.a / 1000 : auto(t), 4, dt); if (!touched) follow(el, 0, A * 1000, Math.round(A * 1000) + 'mm'); U.uT.value = t; U.uA.value = A; const r = G.r; r.setClearColor(0, 0); r.setRenderTarget(net); r.clear(); r.render(sc1, one); r.setRenderTarget(null);
        say(A < .095 ? '波が低いと、ぼんやり' : A < .135 ? '底でちょうど、細い線になる' : '波が高い：線がほどけて、重なる'); };
      S.offs.push(() => { g1.dispose(); m1.material.dispose(); });
      if (S.controls){ S.controls.minAzimuthAngle = -.7; S.controls.maxAzimuthAngle = .7; S.controls.minPolarAngle = .5; S.controls.maxPolarAngle = 1.42; }
    }, { cam:nar ? [.7, 8.2, 7.4] : [.9, 6.7, 7.2], target:[nar ? -.12 : -.55, nar ? .75 : .7, nar ? .05 : .12], fov:nar ? 27 : 27, fit:nar ? .88 : 2.4, sun:false, env:0, bg:'linear-gradient(#e9e8e3, #f6f5f1 45%, #dedcd5)', still:4, label:'白い部屋に置いた四角い水のかたまり。水面の波で光が曲がり、タイルの底に明るい網がゆれる' });
    st = MX.panel(el, [['a', '波の大きさ', 20, 220, 2, 70, v => v + 'mm']], () => { touched = true; }); return V; },
  recipe:[['水のかたまり', '幅6.4 × 高さ1.7 × 奥3.5（スマホは幅3・高さ1.9・奥4）。約40度の高さからのぞきこむ'], ['波', '6つの向きの波を足す。波の数え方（1mあたりの角度）は 3.1〜10.6、短いほど低い'], ['光の曲がり方', '空気から水へ、比は 0.75（1÷1.33）。日ざしは真上から約19度かたむける'], ['底の明るさ', '水面の格子（230×120）を曲がった光で底まで運び、1ますの広さが縮んだ分だけ明るくする'], ['波の大きさ', '15秒かけて 70 → 175 → 70mm。底の線がいちばん細いのは、およそ 95〜135mm'], ['色', '水 #5cbdbf、タイル #ede6d1、部屋 #f6f5f1。赤い光ほど早く吸われる']],
  reduce:'底の網がいちばん細い1枚で止めます。つまみは使えます。',
  prompt:`白い部屋の床に置いた「四角く切り出した水」を three.js で作り、底にゆれる光の網を見せてください。
・水は幅6.4、高さ1.7、奥3.5の透明なかたまり。約40度の高さから見下ろし、底を画面の主役にする。容器は見せない。底は1辺0.29の小さな四角いタイル（生成り #ede6d1、目地は灰色）。部屋は #f6f5f1 の白。
・水面は、向きと長さのちがう6つの波を足して作る。高さは全部で1.7の水の深さに対して0.1くらい。ゆっくりゆらす。
・主役は光の網。絵を貼らずに、しくみから作る。水面を230×120のますに分け、日ざし（真上から19度かたむける）を水面の傾きに合わせて屈折させ（比0.75）、底まで運んだ位置にますを描く。ますの広さが、もとの何分の1に縮んだかを明るさにして、足し算で重ねる。こうすると、光が集まる所に細い線と、とがった角ができる。
・目からの線も水で曲げる。横の壁に当たったら内側へ反射させて、底の網が壁にも映るようにする。赤い光ほど早く吸わせて、奥ほど青緑にする。線のふちには、わずかに赤と青をずらす。
・波の大きさを15秒かけて変える。小さい時は光がぼんやり、ちょうどよい時に線がいちばん細く、大きすぎると線がほどけて輪が重なる。左上の文は、今の波の大きさから決める。
・ドラッグで少しだけ回せるようにし、波の大きさのつまみを付ける。`,
  code:`// 頂点：水面の点を、曲がった光に沿って底まで運ぶ
vec3 ray = refract(sun, normalize(vec3(-slope.x, 1., -slope.y)), .75);
vec2 hit = p + ray.xz / -ray.y * depth;
vBefore = p; gl_Position = vec4(hit / halfSize, 0., 1.);
// 画素：広がりがどれだけ縮んだか＝明るさ。足し算で重ねる
vec2 a = dFdx(vBefore), b = dFdy(vBefore);
light = abs(a.x * b.y - a.y * b.x) / pixelArea;` });
