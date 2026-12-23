/* ---------- 地図のミウラ折り ---------- 平行四辺形はまがらない。折り目の角度1つで、全部の面の向きが決まる */
items.push({ name:'地図がひらくミウラ折り：全部の折り目が、いっせいに動く', en:'Miura Fold Map', h:440, wide:true, tags:['3D', '紙', '折り紙', 'ひらく', '地図'],
  desc:'えんぴつより短くたたまれた紙の束が、起き上がり、すうっとひらいて1枚の地図になります。宇宙で広げる板のためにも使われた<b>ミウラ折り</b>です。1つ1つの平行四辺形は平らなままで、折り目だけが曲がります。全部の折り目がつながっているので、1か所を動かすと全体がいっせいに動きます。案内図をひらく、一覧から全体へ広げる、といった「たたむ・ひらく」の動きのお手本になります。',
  recipe:[['折り目', '横14×たて6ますの平行四辺形。辺は .56 と .70、角は74度（スマホは横8×たて9ます）'], ['動かす値', '折る角度1つだけ。9度 ほぼ平ら、56度 山と谷が立つ、89.3度 うすい束'], ['広さ', '89.3度までたたみ、横へ倒して寝かせる。机をおおう広さは、ひらいた紙の約4%（横14×たて6ます。スマホの横8×たて9ますは約5%）'], ['時間', '1周15秒。0.3〜1秒 束が起きながら、4秒までにひらく、6秒まで見せる、8秒までに半分たたんで見せる、9.5〜12.5秒 たたむ、11.6〜12.7秒 たたみながら寝かせる（ふちだけが見える向きで止めない）'], ['紙', '粗さ .82 の紙。折り目は、すれて白くなった細い線。地図の色・等高線・赤い道は、ノイズの高さから計算する'], ['光', '左の低い所（高さ約29度）から暖かい日ざし1つ #fff0d4。面の向きごとに明るさが変わる'], ['カメラ', '画角30度。距離はずっと同じ（たたんだ小ささを、そのまま見せる）。見下ろす角度だけ、ひらくと64度、たたむと49度'], ['大きさの手がかり', '赤いえんぴつを、いつも画面の中に置く。机には、ひらいた時の4すみに、うすい印を付ける']],
  reduce:'ひらいて1枚の地図になった形で止めます。',
  prompt:`three.js で、ミウラ折りの紙の地図が、小さくたたんだ形からいっせいにひらく見本を作ってください。
・折り方：平行四辺形（辺 a＝.70、b＝.56、角 γ＝74度）を横14×たて6ますならべる。折る角度 θ 1つから、点の場所を次の式で決める。
  高さ H = a·sinθ·sinγ、横の間かく S = b·cosθ·tanγ ÷ √(1 + cos²θ·tan²γ)、
  たての間かく L = a·√(1 − sin²θ·sin²γ)、ずれ V = b ÷ √(1 + cos²θ·tan²γ)
  点(i, j) = (i·S, jが奇数なら H, j·L ＋ iが奇数なら V)。どの平行四辺形も、平らなまま形が変わらない。
・紙：粗さ .82、両面。面ごとに1つの向きにして、折り目をくっきり見せる。折り目には、すれて白くなった細い線を入れる。谷は少し暗く。
・地図：ノイズで高さを作り、低い所は青い水、その上は緑、黄土色、茶、白と塗り分ける。細い等高線と太い等高線、うすい方眼、赤い道と両はしの丸印を描く。実在の地図は使わない。まわりは白い余白、紙のうらは灰色がかった青（たたんだ束が、机の色にまぎれない）。画像は使わず、紙の上の場所から計算する。
・光：左の低い所から暖かい日ざしを1つ（#fff0d4）。まわりの光は弱めにして、面ごとの明暗を出す。影のふちはやわらかく。
・背景：明るい灰色がかった机 #dcd8cb。右に赤いえんぴつを1本、いつも画面の中に置いて、大きさの手がかりにする。ひらいた時の紙の4すみの場所に、うすいかぎ形の印を付け、たたんだ時にも元の大きさが分かるようにする。
・動き：1周15秒。89.3度までたたんだ束が、机に寝ている → 0.3〜1秒で起き上がりながら、4秒までに9度までひらく → 6秒まで見せる → 56度で1.5秒止めて、山と谷を見せる → 12.5秒までに89.3度までたたみ、その終わりに重ねて、11.6〜12.7秒で横へ90度倒して寝かせる（たたんだ束が、ふちだけを見せて立つ時間を作らない）。動き出しと止まりはゆっくり。
・カメラ：画角30度。距離は変えない（近よると、小さくたためたことが伝わらない）。ひらいた時は64度、たたんだ時は49度から見下ろす。
・スマホの幅では、横8×たて9ますの縦長の地図にし、えんぴつは地図の下に横向きに置く。動きを減らす設定では、ひらいた地図で止める。`,
  code:`// 動かすのは角度 t 1つだけ。全部の点の場所が決まる
const q = Math.sqrt(1 + (Math.cos(t) * tanG) ** 2);
const H = a * Math.sin(t) * sinG;                       // 山の高さ
const S = b * Math.cos(t) * tanG / q;                   // 横の間かく
const L = a * Math.sqrt(1 - (Math.sin(t) * sinG) ** 2); // たての間かく
const V = b / q;                                        // 1列おきのずれ
const point = (i, j) =>
  [i * S, j % 2 ? H : 0, j * L + (i % 2 ? V : 0)];`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#2c3532'), GA = 74 * PI / 180, NX = nar ? 8 : 14, NY = nar ? 9 : 6, A = nar ? .66 : .7, B = nar ? .6 : .56, tg = Math.tan(GA), sg = Math.sin(GA), W = NX * B * sg, HH = NY * A;
    studio(S, ['#dfe8ee', '#b9b4a8'], [[-8, 5, 2, 3, 6, '#fff3dc', 4], [5, 8, -3, 6, 4, '#eaf4ff', 2]], .03, .5);
    sunAt(S, [-7.6, 4.4, -2.6], .13, 3.8, '#fff0d4', 6.4); const floor = sweep(S, '#dcd8cb', { pool:[0, 0, nar ? 17 : 9, nar ? .8 : .5], back:-14, r:5, env:.8, rough:.8 });
    const U = { fo:{ value:0 }, hi:{ value:1 } }, cell = 2, n = NX * NY * 6, g = new T.BufferGeometry(), P = new Float32Array(n * 3), N = new Float32Array(n * 3), UV = [], CE = []; g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3));
    const flat = (i, j) => [i * B * sg - W / 2, j * A + (i & 1 ? B * Math.cos(GA) : 0) - HH / 2]; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]){ UV.push(...flat(i + a, j + b)); CE.push(a, b); } g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('ce', new T.Float32BufferAttribute(CE, 2));
    // 地図の絵：高さのノイズから、等高線・林・水・道を計算して描く
    const m = hook(T, new T.MeshStandardMaterial({ color:'#ffffff', roughness:.82, side:T.DoubleSide }), { U, taps:24, vert:'attribute vec2 ce; varying vec2 vF, vCe; varying float vY;', move:'vF = uv; vCe = ce; vY = position.y;', frag:`varying vec2 vF, vCe; varying float vY; uniform float fo, hi;
      float hs(vec2 p){ vec2 q = fract(p * vec2(.1031, .1030)); q += dot(q, q.yx + 33.33); return fract((q.x + q.y) * q.y); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + 1.), f.x), f.y); }
      vec2 route(float x){ return vec2(x, .35 * sin(x * 1.1 + .6) + .22 * sin(x * 2.7) - .1); }
      float land(vec2 p){ float g = exp(-pow(p.y - route(p.x).y, 2.) * 9.); p = p * .62 + vec2(3.1, 7.4); float z = vn(p) * .56 + vn(p * 2.1 + 4.) * .27 + vn(p * 4.3 + 9.) * .12 + vn(p * 8.7) * .05; return z + max(0., .47 - z) * g; }
      float ln(float v, float w){ float d = abs(fract(v - .5) - .5) / max(fwidth(v), 1e-4); return 1. - smoothstep(w, w + 1., d); }`,
      color:`{ vec3 pap = vec3(.90, .885, .84), c = pap; if (gl_FrontFacing){ float z = land(vF), sea = .40; vec3 low = vec3(.60, .71, .50), mid = vec3(.83, .80, .60), top = vec3(.78, .60, .44), snow = vec3(.93, .91, .87); c = mix(low, mid, smoothstep(.40, .52, z)); c = mix(c, top, smoothstep(.52, .64, z)); c = mix(c, snow, smoothstep(.66, .74, z)); c = mix(c, vec3(.36, .29, .20), ln(z * 34., .1) * .42); c = mix(c, vec3(.30, .23, .15), ln(z * 6.8, .6) * .5);
          vec3 sw = mix(vec3(.22, .47, .58), vec3(.46, .68, .73), smoothstep(.22, .4, z)); sw = mix(sw, vec3(.86, .93, .93), ln(z * 22., .1) * .4); c = mix(c, sw, 1. - smoothstep(sea - fwidth(z), sea, z)); float sh = abs(z - sea) / fwidth(z); c = mix(c, vec3(.10, .27, .36), 1. - smoothstep(.8, 1.8, sh));
          vec2 q = abs(fract(vF * 1.15 + .5) - .5) / fwidth(vF * 1.15); c = mix(c, vec3(.20, .30, .36), (1. - smoothstep(.2, 1.1, min(q.x, q.y))) * .28);
          float ry = route(vF.x).y, rd = abs(vF.y - ry) / sqrt(1. + pow(.385 * cos(vF.x * 1.1 + .6) + .594 * cos(vF.x * 2.7), 2.)); float in1 = step(abs(vF.x), ${(W / 2 - .7).toFixed(2)}); c = mix(c, vec3(.97, .95, .90), (1. - smoothstep(.040, .048, rd)) * in1); c = mix(c, vec3(.78, .09, .05), (1. - smoothstep(.024, .031, rd)) * in1);
          for (int k = -1; k <= 1; k += 2){ float x = float(k) * ${(W / 2 - .7).toFixed(2)}, d = length(vF - route(x)); c = mix(c, vec3(.97, .95, .9), 1. - smoothstep(.135, .143, d)); c = mix(c, vec3(.78, .09, .05), 1. - smoothstep(.108, .116, d)); c = mix(c, vec3(.97, .95, .9), 1. - smoothstep(.045, .053, d)); }
          vec2 e = vec2(${(W / 2).toFixed(3)}, ${(HH / 2).toFixed(3)}) - abs(vF); c = mix(pap, c, step(.13, e.x) * step(.1, vF.y + ${(HH / 2).toFixed(3)} - .16) * step(.0, ${(HH / 2).toFixed(3)} - .1 - vF.y)); } else c = vec3(.47, .60, .66);
        vec2 k = min(vCe, 1. - vCe) * vec2(${B.toFixed(2)}, ${A.toFixed(2)}); float cr = min(k.x, k.y); c = mix(c, pap * 1.04, (1. - smoothstep(.002, .011, cr)) * .75); c *= .97 + .05 * hs(floor(vF * 190.)); diffuseColor.rgb = c * c * 1.02; }`,
      ao:'reflectedLight.indirectDiffuse *= mix(1., .32 + .68 * smoothstep(-.1, 1.1, vY / max(hi, .02)), fo);' });
    const map = S.add(g, m); map.frustumCulled = false; map.receiveShadow = map.castShadow = true;
    const put = (th) => { const c = Math.cos(th), s = Math.sin(th), q = Math.sqrt(1 + c * c * tg * tg), H = A * s * sg, SX = B * c * tg / q, L = A * Math.sqrt(1 - s * s * sg * sg), V = B / q, at = (i, j) => [i * SX - NX * SX / 2, (j & 1 ? H : 0) + .012, j * L + (i & 1 ? V : 0) - (NY * L + V) / 2]; let o = 0;
      for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++){ const p = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], a = p[0], b = p[1], d = p[3], ux = d[0] - a[0], uy = d[1] - a[1], uz = d[2] - a[2], vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l; for (const k of [0, 2, 1, 0, 3, 2]){ P[o] = p[k][0]; P[o + 1] = p[k][1]; P[o + 2] = p[k][2]; N[o] = nx; N[o + 1] = ny; N[o + 2] = nz; o += 3; } }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; U.fo.value = sm(0, 1, s); U.hi.value = H; S.size = [NX * SX, NY * L + V, H]; };
    // 三角の並び順を、頂点の並びに合わせる
    { const o = [0, 2, 1, 0, 3, 2], c = [[0, 0], [1, 0], [1, 1], [0, 1]], uv = g.attributes.uv, ce = g.attributes.ce; let q = 0; for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (const k of o){ const [a, b] = c[k]; uv.setXY(q, ...flat(i + a, j + b)); ce.setXY(q++, a, b); } }
    // 机の上の、大きさの手がかり：いつも見える赤えんぴつと、ひらいた時の4すみの印
    { const pen = S.group(), py = (m) => { m.rotation.z = PI / 2; return m; }, hexa = S.mat('#a8261b', .38), body = py(S.cyl(.078, 1.9, hexa, 6, pen)); body.material.flatShading = true; const c1 = py(S.cyl(.03, .26, S.mat('#d9b485', .8), 24, pen, .076)); c1.position.x = 1.08; const c2 = py(S.cyl(.002, .1, S.mat('#7d1a12', .6), 16, pen, .03)); c2.position.x = 1.26; const en = py(S.cyl(.079, .07, S.mat('#caa24c', .3, 1), 24, pen)); en.position.x = -.96; nar ? pen.position.set(-.1, .07, 3.85) : pen.position.set(4.7, .07, .5); pen.rotation.y = nar ? .1 : 1.25; pen.traverse(o => { if (o.isMesh) o.castShadow = true; });
      const mark = new T.MeshStandardMaterial({ color:'#8f8a7c', roughness:.95 }), X = W / 2 + .1, Z = HH / 2 + .16, bar = (a, b, x, z) => { const q = S.add(new T.PlaneGeometry(a, b), mark); q.rotation.x = -PI / 2; q.position.set(x, .004, z); q.castShadow = false; q.receiveShadow = true; }; for (const a of [-1, 1]) for (const b of [-1, 1]){ bar(.42, .022, a * (X - .21), b * Z); bar(.022, .42, a * X, b * (Z - .21)); } }
    // 深くたたむと、うすい束になって立つ。最後に横へ倒して、机に寝かせる
    const LOOP = 15, D2 = PI / 180, SG = nar ? 1 : -1, FAR = nar ? 12.2 : 9.4 * Math.max(1, 1.95 / (w / h)); S.frame = (dt, t) => { const u = mod(t, LOOP), d = track([[0, 89.3], [.35, 89.3], [4, 9, ease.inOutSine], [6, 9], [8, 56, ease.inOutCubic], [9.5, 56], [12.5, 89.3, ease.inOutSine], [LOOP, 89.3]], u), lay = track([[0, 1], [.3, 1], [1, 0, ease.inOutSine], [11.6, 0], [12.7, 1, ease.inOutSine], [LOOP, 1]], u); put(d * D2); U.fo.value *= 1 - .85 * lay; map.receiveShadow = lay < .6;
      const sl = Math.sin(lay * PI / 2); map.rotation.z = SG * lay * PI / 2; map.position.set(SG * S.size[2] / 2 * sl, S.size[0] / 2 * sl, 0);
      const z = inv(12, 84, d), e = lerp(1.12, .86, ease.inOutSine(z)); const cx = nar ? .28 * sm(9, 40, d) * sm(88, 80, d) : 0; S.cam.position.set(cx, Math.sin(e) * FAR, Math.cos(e) * FAR + .1); S.cam.lookAt(cx, .1 * z, nar ? .35 : .02); // 距離は変えない（近よると、たたんだ小ささが伝わらない）
      say(d > 89.2 && lay > .99 ? `たたむと、広さは約${nar ? 5 : 4}%` : d > 88.5 ? (u < 5 ? '小さくたたんだ、紙の束' : '小さくたたんで、寝かせる') : d < 9.2 ? 'ひらくと、1枚の地図' : u < 5 ? '全部の折り目が、いっせいにひらく' : Math.abs(d - 56) < .3 ? '1ますずつは、平らなまま' : '全部の折り目が、いっせいに曲がる'); };
  }, { cam:[0, 7.6, 6.4], target:[0, 0, .1], fov:30, fit:1, bg:'#dcd8cb', still:5, orbit:false, label:'小さくたたまれた紙が、ジグザグの折り目からいっせいにひらいて、1枚の色つきの地図になる' }) });
