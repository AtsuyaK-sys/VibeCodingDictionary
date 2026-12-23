
/* ---------- 音の衝撃波（シェーダー・影の写真） ---------- 物は画面に固定し、出した輪が、うしろへ流れながら広がる。長さは画素 */
items.push({ name:'音の壁：輪が詰まって、円すいになる', en:'Mach Cone', h:450, wide:true, tags:['シェーダー', '衝撃波', '白黒写真', '速さ'],
  desc:'空気のむらを写す、実験の写真のような画面です。飛ぶ物は、いつも音の輪を出しています。遅い時は、輪が先に前へ逃げます。音と同じ速さになると、<b>前の輪がどれも逃げられず、鼻先で1枚の壁に重なり</b>、追いこすと、輪は細い円すいにまとまります。線を引いたのではなく、輪の重なりから自然に現れる形です。遅くなると、壁だけが物を離れて先へ進みます。物の速さで、まわりの模様が別の形に切り替わる動きは、加速の演出や、切りかわりの瞬間の見せ方に使えます。',
  init:(el) => { let st = null, touched = false; const N = 60; const V = shade(el, `uniform vec3 uC[${N}];` + NS + `
    float fb(vec2 p){ return ns(p) * .5 + ns(p * 2.1 + 3.) * .27 + ns(p * 4.3 + 7.) * .15 + ns(p * 9. + 1.) * .08; }
    void mainImage(out vec4 o, in vec2 px){ float d = uRes.x / uW0; vec2 R = uRes / d, p = px / d - uO; float s = 0.;
      // 輪1つ＝押された空気と、引かれた空気の組。上下のむらだけが写るので、上半分と下半分で明暗が入れかわる
      for (int i = 0; i < ${N}; i++){ vec3 c = uC[i]; if (c.z < 1.) continue; vec2 q = p - vec2(c.x, 0.); float r = length(q), ft = 1. + 1.7 * uWall * smoothstep(.6, .97, q.x / r), w = 2.6 + c.z * .006, a = (r - c.z) / w, k = 7.2 / sqrt(c.z + 14.); if (abs(a) < 3.) s -= a * exp(-a * a) * k * ft * (q.y / r + .16 * q.x / r); q.x += uTail; r = length(q); a = (r - c.z) / w; if (abs(a) < 3.) s -= a * exp(-a * a) * k * .55 * (q.y / r); }
      // うしろの乱れた空気
      float x = -p.x - uTail; if (x > 0.){ float wd = 4. + 1.5 * sqrt(x) + x * .03, m = smoothstep(wd, wd * .35, abs(p.y + (fb(vec2(x * .02 - uDist * .02, 4.)) - .5) * min(wd, x * .3))); vec2 q = vec2(p.x - uDist, p.y) * vec2(.035, .075); s += (fb(q + vec2(0., .35)) - fb(q - vec2(0., .35))) * 2.1 * m * exp(-x / 620.) * smoothstep(0., 14., x) * min(1.2, .35 + uM * .5); }
      s += (fb(vec2((p.x - uDist * .3) * .006, p.y * .008)) - .5) * .16;
      float g = tanh(s * 1.05); vec3 mid = vec3(.62, .655, .585), c = g > 0. ? mix(mid, vec3(.965, .972, .89), g) : mix(mid, vec3(.12, .15, .145), -g); c *= 1.04 + .1 * (p.y / R.y);
      float v = length(px / d - R * .5 - vec2(0., 6.)), rr = uRad; c = mix(vec3(.05, .06, .06), c, smoothstep(rr + 2., rr - 5., v)) * (1. - .22 * smoothstep(rr * .55, rr, v)); c += (h1(floor(px) + 3.) - .5) * .045;
      if (uM > 1.06){ float mu = asin(1. / uM), k = smoothstep(1.06, 1.16, uM); vec2 q = vec2(-p.x, abs(p.y)); float ang = atan(q.y, q.x), l = length(q); c = mix(c, vec3(.78, .2, .1), k * smoothstep(1.4, .5, abs(l - uArc)) * step(ang, mu) * step(0., q.x)); c = mix(c, vec3(.78, .2, .1), k * .9 * smoothstep(1.2, .4, abs(q.y)) * step(uTail + 4., q.x) * step(q.x, uArc)); }
      o = vec4(c, 1.); }`,
    { dpr:1.5, uniforms:{ uW0:1000, uO:[600, 225], uM:.6, uTail:96, uDist:0, uWall:0, uRad:545, uArc:190 }, still:7.4, label:'灰色の実験写真。細い物体が出す音の輪が、鼻先に詰まって壁になり、追いこすと円すい形にまとまる',
      setup:(S) => { const { T, U, box } = S, w = box.clientWidth, h = box.clientHeight, nar = w < 600, C = nar ? 105 : 150, DT = .11, L = nar ? 62 : 96, ox = nar ? w * .68 : w * .64, oy = h * (nar ? .5 : .49), say = caption(box, 'mx-s-wave-film'); U.uW0.value = w; U.uO.value.set(ox, h - oy); U.uTail.value = L; U.uRad.value = nar ? 262 : 535; U.uArc.value = nar ? 118 : 190; U.uC = { value:Array.from({ length:N }, () => new T.Vector3()) };
        const model = sprite(L + 20, 40, Math.min(3, (devicePixelRatio || 1) * 1.5), (g) => { g.translate(L + 10, 20); g.fillStyle = '#090c0d'; const k = L / 96; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-16 * k, -4.4 * k, -30 * k, -6.4 * k, -44 * k, -6.6 * k); g.lineTo(-66 * k, -6.6 * k); g.lineTo(-88 * k, -15 * k); g.lineTo(-98 * k, -15 * k); g.lineTo(-93 * k, -5 * k); g.lineTo(-96 * k, 0); g.lineTo(-93 * k, 5 * k); g.lineTo(-98 * k, 15 * k); g.lineTo(-88 * k, 15 * k); g.lineTo(-66 * k, 6.6 * k); g.lineTo(-44 * k, 6.6 * k); g.bezierCurveTo(-30 * k, 6.4 * k, -16 * k, 4.4 * k, 0, 0); g.fill(); });
        model.style.cssText = `position:absolute;left:${ox - L - 10}px;top:${oy - 20}px;width:${L + 20}px;height:40px`; box.append(model);
        // 輪：出してからの時間と、その間に物が進んだ道のりを覚えておく
        let M = .62, dist = 0, em = 0, fast = 0, prev = M; const ring = []; for (let i = 0; i < N; i++) ring.push({ a:i * DT + .01, x:-M * C * i * DT }); let ptr = 0;
        const plan = (t) => track([[0, .62], [2.2, 1], [3.8, 1], [5.6, 1.5], [7.6, 2.05], [9.8, 2.05], [11.4, .82], [13.6, .62], [15, .62]], mod(t, 15), ease.inOutSine);
        S.sim = (dt, t) => { prev = M; M = touched ? damp(M, st.m / 100, 2.2, dt) : plan(t); if (!touched) follow(el, 0, M * 100, '×' + M.toFixed(2)); const dx = M * C * dt; dist += dx; for (const r of ring){ r.a += dt; r.x -= dx; } em += dt; while (em >= DT){ em -= DT; let old = ring[0]; for (const r of ring) if (r.a > old.a) old = r; old.a = em; old.x = -M * C * em; }
          ring.forEach((r, i) => U.uC.value[i].set(r.x, 0, r.a * C)); U.uM.value = M; U.uDist.value = -dist; U.uWall.value = damp(U.uWall.value, fast ? 0 : Math.exp(-(((M - 1) / .09) ** 2)), 4, dt); if (M > 1.2) fast = 1; if (fast && M >= prev && M < .95) fast = 0;
          const mu = Math.asin(Math.min(1, 1 / M)) * 180 / PI, sp = `<small>速さは音の ${M.toFixed(2)}倍${M > 1.06 ? `${nar ? '<br>' : '・'}片側の角度 ${Math.round(mu)}°` : ''}</small>`;
          say((M > 1.06 ? '音を追いこす：円すいになる' : M > .93 ? (fast ? '音より遅くなる：壁が離れはじめる' : '音に追いつく：輪が壁になる') : fast ? '壁だけが、先へ進んでいく' : '輪が、先に前へ逃げる') + sp); }; S.sim(0, 0); } });
    st = MX.panel(el, [['m', '速さ（音の何倍）', 30, 260, 1, 62, v => '×' + (v / 100).toFixed(2)]], () => { touched = true; }); return V; },
  recipe:[['輪', '0.11秒ごとに1つ。毎秒150px（スマホ105px）で広がる。60個までを覚えておく'], ['速さ', '15秒で1周。音の0.62倍 → 2.2秒で1倍（1.6秒止める）→ 7.6秒で2.05倍 → 11.4秒で0.82倍'], ['円すいの角度', '片側の角度は asin(1÷速さの倍率)。2.05倍で約29度。線は引かず、輪の重なりだけで現れる'], ['明るさ', '輪のふち（はば約3px）の外と内で明暗を付け、上半分と下半分で明暗を入れかえる。1倍の時だけ、前の壁を約2.7倍に強める'], ['物', '長さ96px。鼻先と尾の2か所から輪を出し、尾の輪は0.55倍の強さ'], ['色', '地 #9ea795、明 #f6f8e3、暗 #1f2625、角度の線 #c7331a']],
  reduce:'音の約2倍で、円すいがいちばん細い1枚で止めます。つまみは使えます。',
  prompt:`飛ぶ物が音の速さを超える時の、音の輪の重なりを、実験室の白黒写真（空気のむらを写す撮り方）のような絵で作ってください。WebGL のシェーダーを使います。
・画面は灰緑 #9ea795 の写真。四すみは丸いのぞき窓のふちで暗く落とす。細かい粒子を少し足す。
・飛ぶ物は、黒い影だけの細い矢のような形（長さ96px、うしろに三角の羽根）。画面の右寄りに固定し、まわりの空気の方を左へ流す。
・主役：物の鼻先から、0.11秒ごとに輪を1つ出す。輪は毎秒150pxで広がりながら、物の速さでうしろへ流れる。尾からも、弱い輪を同じように出す。
・輪は線ではなく、明るさの差で描く。ふちの外と内で明暗を反対にし、上半分と下半分でも入れかえる（真横はほとんど写らない）。輪どうしは足し算で重ねる。
・速さを15秒で変える：音の0.62倍（輪が前へ逃げる）→ 2.2秒で1倍。そのまま1.6秒止めて、前の輪が鼻先で1枚の濃い壁に重なるのを見せる（壁の所だけ明暗を約2.7倍に強める）→ 7.6秒で2.05倍（輪の重なりから円すいが現れ、細くなる）→ 11.4秒で0.82倍（壁だけが物を離れて前へ進む）。円すいの線は自分で引かず、重なりから出す。
・音より速い間だけ、うしろに赤い細い弧で角度を示す。角度は asin(1÷倍率)。
・物のうしろには、乱れた空気の細かい明暗を流す。
・左上の文と数字は、今の速さから決める。速さのつまみも付ける。`,
  code:`// 輪は、出した時の場所に置いていかれ、同じ速さで広がるだけ
rings.forEach(r => { r.age += dt; r.x -= speed * dt; });
if (time > next) rings.push({ age:0, x:0 }), next += .11;
// 画素：全部の輪の、ふちの明暗を足す。壁も円すいも、ここから現れる
for (int i = 0; i < 60; i++){
  float a = (distance(p, center[i]) - age[i] * 150.) / 3.;
  shade -= a * exp(-a * a) * normalize(p - center[i]).y;
}` });
