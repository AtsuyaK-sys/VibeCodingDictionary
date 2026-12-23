/* ---------- カメラとモニターの合わせ鏡（シェーダー＋絵のくり返し） ----------
   カメラの絵を何枚か前まで取っておき、少し前の絵をモニターの画面にはる。はった絵をまたカメラが写すので、廊下が奥へ続く。 */
items.push({ name:'カメラとモニターの合わせ鏡：奥ほど昔が映る', en:'Video Feedback', h:470, wide:true, tags:['シェーダー', 'くり返し', '遅れ', 'スタジオ'],
  desc:'カメラで、そのカメラの絵が映っているモニターを写します。すると、モニターの中にモニターが、奥へ奥へと続きます。カメラを少し傾けると、<b>1まい奥へ行くごとに同じ角度ずつ回るので、廊下が巻き貝のように巻きます</b>。つり下げた赤い輪は、奥の画面ほど少し前の姿です。1回映すたびに、わずかに遅れるからです。はじまりのない、くり返しの世界なので、音楽の映像や、待ち時間の画面に向いています。',
  init:(el) => { let st = null, touched = false; const V = MX.view3(el, (S) => {
      const { T, G, box, scene, cam, w, h, dpr, offs } = S, nar = w < 600, say = caption(box, 'mx-s-video-stu'), AS = 16 / 9, RW = nar ? 760 : 1100, RH = Math.round(RW / AS), D = 11, rts = Array.from({ length:D + 1 }, () => new T.WebGLRenderTarget(RW, RH, { minFilter:T.LinearFilter, magFilter:T.LinearFilter, depthBuffer:false })); offs.push(() => rts.forEach(r => r.dispose()));
      S.tone = T.NoToneMapping;
      const U = { uOld:{ value:null }, uA:{ value:.1 }, uS:{ value:.7 }, uP:{ value:new T.Vector4() }, uV:{ value:new T.Vector2(1, 1) } };
      const frag = `precision highp float; varying vec2 vU; uniform sampler2D uOld; uniform float uA, uS; uniform vec4 uP; uniform vec2 uV;
        float rb(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
        float h1(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){ vec2 p = (vU - .5) * uV; float c = cos(uA), s = sin(uA); vec2 q = mat2(c, -s, s, c) * p;   // 部屋ごと傾いて見える
          float px = fwidth(p.y) * 1.2; vec2 hs = vec2(${(AS / 2).toFixed(4)}, .5) * uS; float bz = .03;
          // 黄土色の壁と、床
          vec3 col = mix(vec3(.90, .62, .20), vec3(.70, .41, .10), smoothstep(-.1, .95, length(q - vec2(-.45, .28)))); float fl = smoothstep(px, -px, q.y + .455); col = mix(col, vec3(.33, .16, .09) * (1. + .5 * (q.x * -.5 + .3)), fl);
          float sh = rb(q - vec2(.035, -.04), hs + bz, .03); col *= mix(.42, 1., smoothstep(-.02, .09, sh));
          // 足
          float ft = max(abs(q.x) - .16 + (q.y + hs.y) * -.25, max(q.y + hs.y, -(q.y + .47))); col = mix(col, vec3(.24, .13, .09), smoothstep(px, -px, ft));
          // クリーム色の箱
          float b = rb(q, hs + bz, .028), e = rb(q, hs, .012); if (b < px){ vec2 n = vec2(rb(q + vec2(.002, 0.), hs + bz, .028) - b, rb(q + vec2(0., .002), hs + bz, .028) - b) / .002; float bev = smoothstep(-.012, 0., b); vec3 cs = vec3(.94, .89, .78) * (.86 + .16 * dot(n, vec2(-.5, .86)) * bev + .1 * (q.y / hs.y) * .5); float inn = smoothstep(.007, 0., e); cs *= mix(1., .3, inn); col = mix(col, cs, smoothstep(px, -px, b)); }
          // 画面：少し前にカメラが写した絵。映すたびに、少しだけ青緑へ寄り、暗くなる
          vec2 t = q / hs * .5 + .5; vec3 o = texture2D(uOld, t).rgb; o = pow(o, vec3(1.10, 1.02, .985)) * vec3(.965, .985, .99) + vec3(0., .006, .012); col = mix(col, o, smoothstep(px, -px, e));
          vec2 g = q / hs; col += .035 * smoothstep(.02, -.02, abs(g.x * .6 + g.y - .55) - .16) * smoothstep(px, -px, e);
          // 手前につるした、赤い輪と紺の玉
          vec2 P1 = uP.xy, P2 = uP.zw, A1 = vec2(-.06, .62), A2 = vec2(.2, .62); vec2 d1 = P1 - A1, d2 = P2 - A2; float l1 = abs((q.x - A1.x) * d1.y - (q.y - A1.y) * d1.x) / length(d1), l2 = abs((q.x - A2.x) * d2.y - (q.y - A2.y) * d2.x) / length(d2);
          float r1 = length(q - P1), r2 = length(q - P2); col = mix(col, vec3(.13, .07, .05), smoothstep(.0022 + px, .0022, l1) * step(P1.y + .1, q.y)); col = mix(col, vec3(.13, .07, .05), smoothstep(.0022 + px, .0022, l2) * step(P2.y, q.y));
          float tor = abs(r1 - .092) - .026; if (tor < px){ vec2 rd = (q - P1) / r1 * sign(r1 - .092) * clamp(abs(r1 - .092) / .026, 0., 1.); float z = sqrt(max(0., 1. - dot(rd, rd))), L = max(0., dot(vec3(rd, z), vec3(-.45, .6, .66))); vec3 k = vec3(.86, .14, .07) * (.32 + .85 * L) + vec3(1., .85, .7) * pow(L, 26.) * .55; col = mix(col, k, smoothstep(px, -px, tor)); }
          if (r2 < .052 + px){ vec2 rd = (q - P2) / .052; float z = sqrt(max(0., 1. - dot(rd, rd))), L = max(0., dot(vec3(rd, z), vec3(-.45, .6, .66))); vec3 k = vec3(.10, .20, .46) * (.35 + .9 * L) + vec3(.8, .9, 1.) * pow(L, 30.) * .6; col = mix(col, k, smoothstep(.052 + px, .052 - px, r2)); }
          gl_FragColor = vec4(col, 1.); }`;
      const mk = () => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms:U, depthTest:false, vertexShader:'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader:frag })); m.frustumCulled = false; return m; };
      const s2 = new T.Scene(), q2 = mk(); s2.add(q2); scene.add(mk()); offs.push(() => { q2.geometry.dispose(); q2.material.dispose(); });
      // カメラの絵（16:9）を、見本の枠いっぱいに切り取って見せる
      const asp = w / h, full = new T.Vector2(AS, 1), crop = asp > AS ? new T.Vector2(AS, AS / asp) : new T.Vector2(asp, 1); let i = 0, a = 0, sc = .7;
      const LOOP = 20, step = (dt, t) => { const u = t % LOOP, ta = touched ? st.a : track([[0, 9], [3.5, 15], [7.5, 0], [9, 0], [13.5, -13], [16, -13], [20, 9]], u, ease.inOutSine), ts = touched ? st.s / 100 : .7 + .045 * Math.sin(t * TAU / LOOP * 2 + 1); a = touched ? damp(a, ta, 4, dt) : ta; sc = touched ? damp(sc, ts, 4, dt) : ts;
        U.uA.value = a * PI / 180; U.uS.value = sc; const p1 = (nar ? .3 : .42) * Math.sin(t * 1.9 + .8), p2 = .3 * Math.sin(t * 2.6 + 2.2), L1 = .55, L2 = .84; U.uP.value.set(-.06 + Math.sin(p1) * L1, .62 - Math.cos(p1) * L1, .2 + Math.sin(p2) * L2, .62 - Math.cos(p2) * L2);
        U.uOld.value = rts[mod(i + 1, D + 1)].texture; U.uV.value.copy(full); const r = G.r; r.toneMapping = T.NoToneMapping; r.setRenderTarget(rts[i]); r.render(s2, cam); r.setRenderTarget(null); U.uOld.value = rts[mod(i + 1, D + 1)].texture; i = (i + 1) % (D + 1); };
      for (let k = 0; k < 130; k++) step(1 / 60, k / 60 - 130 / 60 + LOOP);
      S.sim = step; S.frame = () => { U.uOld.value = rts[mod(i, D + 1)].texture; U.uV.value.copy(crop); if (!touched){ follow(el, 0, Math.round(a), Math.round(a) + '°'); follow(el, 1, Math.round(sc * 100), Math.round(sc * 100) + '%'); }
        const q = Math.abs(a); say((q < 1.5 ? 'まっすぐ写すと、長い廊下' : q < 7 ? '傾けると、廊下が巻きはじめる' : '巻き貝のように、奥へ巻いていく') + `<small>${q < 1.5 ? '奥の輪ほど、少し前の姿' : `1まい奥へ行くごとに ${q.toFixed(0)}°回る`}</small>`); };
    }, { orbit:false, sun:false, env:0, still:3.4, cls:'mx-s-video-tall', label:'黄土色の部屋に置いたモニターの中に、同じモニターが何重にも映り、傾きながら奥へ巻いていく。手前の赤い輪も奥まで並ぶ' });
    st = MX.panel(el, [['a', 'カメラの傾き', -30, 30, 1, 9, v => v + '°'], ['s', '画面の大きさ', 50, 90, 1, 70, v => v + '%']], () => { touched = true; }); return V; },
  recipe:[['絵のくり返し', 'カメラの絵（16:9、横1100点。スマホ760点）を12枚取っておき、11枚前（約0.18秒前）の絵をモニターの画面にはる'], ['傾き', '20秒で1周。9° → 15° → 0° → −13° → 9°。奥へ1まい行くごとに、この角度ずつ回る'], ['画面の大きさ', 'カメラの絵の幅の 65.5〜74.5%。奥の画面は、この割合ずつ小さくなる'], ['輪と玉', '振り子のように左右へ24°と17°（スマホの輪は17°）。3.3秒と2.4秒で1往復'], ['色の変わり方', '1回映すたびに、赤を3.5%、緑を1.5%、青を1%弱くする。奥ほど青緑へ寄る'], ['色', '壁 #e69e33〜#b3691a、床 #54291a、箱 #f0e3c7、輪 #db2412、玉 #1a3375']], reduce:'廊下が巻いた1枚で止めます。つまみは使えます。', prompt:`カメラが、自分の絵の映ったモニターを写す「合わせ鏡」の映像を、WebGL で作ってください。奥へ巻いていく廊下が主役です。
・黄土色の壁 #e69e33〜#b3691a と、こげ茶の床 #54291a の撮影スタジオ。真ん中に、クリーム色 #f0e3c7 の細いふちのモニター（画面は16:9）を置く。左上から暖かい光、壁に影。
・手前に、細いひもでつるした赤い輪 #db2412 と、紺の玉 #1a3375。振り子のように、別々の速さで左右にゆれる（3.3秒と2.4秒で1往復）。
・しくみ：毎コマ、この部屋の絵を、画面に出さない絵（横1100点）に描いて、12枚まで順番に取っておく。モニターの画面には、11枚前（約0.18秒前）の絵をはる。はった絵をまた写すので、モニターの中にモニターが続く。何枚も手で描いて並べる方法は使わない。
・カメラを角度 a だけ傾けると、部屋全体が a だけ回って写る。1まい奥へ行くごとに a ずつ回り、廊下は巻き貝の形になる。
・画面の大きさは、カメラの絵の幅の約70%。小さくすると廊下が早く縮み、大きくすると長く続く。
・1回映すたびに、赤を3.5%、緑を1.5%、青を1%弱くし、奥ほど青緑へ寄せる。白くとんだり、明滅したりしないようにする。
・時間（20秒で1周）：傾き9°から始めて15°で強く巻き、0°でまっすぐな廊下になり、逆へ −13°、また9°へ。ゆっくり動かす。傾きの変化も、手前から奥へ順に伝わる。
・「カメラの傾き」（−30〜30°）と「画面の大きさ」（50〜90%）のつまみを付ける。左上の1文は、今の傾きから決める。
・スマホでは、同じ絵の真ん中を縦長に切り取って見せる。`, code:`// frames：取っておいた絵。いちばん古い絵を、モニターの画面にはって描く
const oldest = frames[(i + 1) % frames.length];
room.uniforms.screen.value = oldest.texture;    // 画面の中＝少し前のカメラの絵
room.uniforms.tilt.value = angle;               // 部屋ごと傾けて写す
renderer.setRenderTarget(frames[i]);            // 画面には出さず、次のために取っておく
renderer.render(roomScene, camera);
renderer.setRenderTarget(null);
i = (i + 1) % frames.length;` });
SRC['カメラとモニターの合わせ鏡：奥ほど昔が映る'] = { source:[['Video feedback（Wikipedia。カメラを自分のモニターへ向けると起こること、1周に最低1コマの遅れがあること。英語）', 'https://en.wikipedia.org/wiki/Video_feedback'], ['Space-Time Dynamics in Video Feedback（J. P. Crutchfield、1984年の論文の紹介ページ。英語）', 'https://csc.ucdavis.edu/~chaos/chaos/pubs/stdvf-title.html']], checked:'2026年12月23日', verify:'カメラを自分のモニターへ向けて作ること、1周するたびに最低1コマ遅れることは、1つ目の資料のとおりです。2つ目は論文のあらましだけを読みました。角度と大きさがくり返し掛かって巻くことは、このしくみから計算で出した物です。遅れは、見えるように約0.18秒と長めにしました。奥ほど青緑へ寄る色は見本用です。本物で画面を大きく写しすぎると、明るさが強まって、ちがう模様や明滅が出ることがあります。' };
