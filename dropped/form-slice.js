/* 外した項目「石の立方体の輪切り」。2026-12-23、7回目の採点（3.2）のあとに外した。a0f326a の時のコードをそのまま残す。
   使うには：data/mx-d-form.js の頭の共通道具（studio・hook・sunAt・sweep・caption・sm）が必要。sweep の w・U・frag・ao は、この項目だけで使っていたので一緒に外した（a0f326a の頭の部分にある）。VD.annotate の行は、いちばん下に控えた。
   戻す時の課題：7つの切り口（.62〜2.38）を順に1枚ずつ正面へ向ける。いまは三角と正六角形しか見えない。 */
/* ---------- 立方体の輪切り（石） ---------- 対角線に直角な7枚の面で切る。切り口は三角 → 六角 → 三角 */
items.push({ name:'石の立方体の輪切り：三角が六角になり、また三角にもどる', en:'Sliced Cube', h:380, wide:true, tags:['3D', '石', '断面', '分解して見せる'],
  desc:'ざらざらした石の立方体を、<b>角から角へ向かう線に直角</b>に、7か所で切りました。離れた8つは1枚ずつ向きを変え、みがいた切り口を手前に見せて、切った順にならびます。切り口は小さい三角から大きな三角、真ん中では正六角形になり、その先はまた三角へもどります。同じ箱でも、切る向きで形が変わります。中身・層・素材のよさを見せる紹介や、分解図に使えます。',
  recipe:[['切る位置', '角から角までを3とした時の .62、.97、1.27、1.5、1.73、2.03、2.38。1までと2からは三角、その間は六角、1.5が正六角形'], ['見せる面', '三角の板は、細いほうの切り口を手前に向ける。まわりに石の皮がはみ出して、厚みが見える。六角の2枚は、どちらも1.5の切り口'], ['ならべ方', '切った順に、左から1列。六角の2枚をいちばん手前にした、ゆるい弧にする。スマホでは2列4段（左の列を上から下へ、右の列を下から上へ）。見せる間（5〜8.2秒）は、切り口が切った順に1枚ずつ明るくなる。両はしの2つは立方体の角で、皮の面を下にして置く'], ['時間', '1周15秒。0.3〜1.7秒 線にそって離れる、1.6〜4.5秒 1枚ずつ立つ、約4秒見せる、8.9〜12.9秒 同じ道を逆にもどって合わさる（スマホは4.8秒までかけて立つ）'], ['すりぬけない道', '板ごとに、出る時刻（パソコンは最大1.2秒、スマホは1.8秒おくれ）、持ち上げ、手前への逃げを変える。横へ離れる → 上がる → 向きを変えて、自分の場所へおりる。台座は、板が着く直前に出す'], ['みがいた石', 'しまを、奥へ4段かさねて計算する。白いしまは光を止め、青いしまは奥のしまを透かす。真ん中は水晶のつぶ、ふちは茶色の皮と小さな欠け'], ['映り込み', '見る人の後ろに大きな窓があるとして、切り口に映る位置を面の向きから計算する。窓は1周かけて、ゆっくり横切る。日ざしの照り返しは12%まで弱め、明るさに上限をつける（面の向きがそろった瞬間に、全体が真っ白になるのを防ぐ）'], ['光と背景', '灰紫の石の台と壁 #5b5563。左の窓から入る日ざしが、桟（さん）の影といっしょに落ちる'], ['カメラ', '画角34度。はじめは立方体の近く、ひらくのに合わせて少し引き、見せる間は横へゆっくり動く']],
  reduce:'8つがならんで立ち、切り口が全部見える1枚で止めます。',
  prompt:`three.js で、石の立方体を輪切りにして、みがいた切り口を見せる見本を作ってください。鉱物の展示室で撮った写真のような絵にします。
・形：1辺1.84の立方体を、角と角を結ぶ線（対角線）に直角な7枚の平面で切る。角から角までを3とした時の位置は .62、.97、1.27、1.5、1.73、2.03、2.38。凸の多角形を平面で切る計算で、面と切り口を作る。ふちは .013 だけ面取りする。
・見せる面：左から順に、三角（.62の角）、三角（.62）、大きな三角（.97）、正六角形（1.5）、正六角形（1.5）、大きな三角、三角、三角。三角の板は、細いほうの切り口を手前にして、まわりに石の皮と厚みが見えるようにする。
・置き方：低い石の台に、切った順のまま左から1列。真ん中の六角2枚をいちばん手前にし、外へ行くほど少し奥へ下げて内側へ向けた、ゆるい弧にする。両はしの角は、皮の面を下にして寝かせる。画面の幅いっぱいに写す。板は小さな真ちゅうの台座で受ける。
・切り口の模様：もとの立方体の中の場所からノイズで計算し、中心のまわりに、紺・青・水色・白のめのうのしまを作る。目の向きにそって奥へ4段しらべ、白いしまは光を止め、青いしまは奥を透かすように重ねる。真ん中は水晶のつぶ、外のふちは茶色の皮。ふちに小さな欠けを入れる。画像は使わない。
・つや：見る人の後ろの大きな窓を、面の向きから反射を計算して映す。桟（さん）の影まで見えること。窓の位置をゆっくり動かし、映り込みが切り口を横切るようにする。これが無いと、模様を貼った紙に見える。面の向きがそろった瞬間に面全体が真っ白にならないように、日ざしの照り返しは弱くし、明るさに上限をつける。
・外の皮：黄土色と灰色のざらざらした石。粗さ .88、細かい凹凸。
・光：左の手前から、窓を通った日ざし1つ。桟の影が、台・壁・石に同じ形で落ちる。板の下には、短く濃い影を足す。壁は暗い灰紫 #5b5563。
・動き：1周15秒。①台に置いた立方体が、対角線にそって同じ間かくで離れる ②1枚ずつ時間をずらして、横へ離れ、少し上がり、向きを変えて台座に立つ。板どうしも、板と台も、すりぬけないようにする（全部の時刻で重なりの深さを計算し、出る時刻・持ち上げ・手前への逃げを1枚ずつ決める）。台座は、板が着く直前に出す ③約4秒、カメラを少しだけ横へ動かして見せる。その間に、切り口を切った順に1枚ずつ明るくして、三角 → 六角 → 三角の順を目で追えるようにする ④同じ道を逆にもどり、立方体に合わさる。
・スマホの幅では、4段の階段に左右2列で置く。上から、角・三角・大きな三角・六角（切った順は、左の列を下へ、右の列を上へ）。カメラは、板が離れきってから引き、もどる時は、板が合わさるのに合わせて近よる（早く近よると、左右の板が画面から切れる）。動きを減らす設定では、全部が立った1枚で止める。`,
  code:`// 角から角へ向かう線 d に直角な面で、形を2つに分ける
function clip(polygon, d, c){              // d・p <= c の側を残す
  const out = [];
  polygon.forEach((a, i) => {
    const b = polygon[(i + 1) % polygon.length];
    const da = a.dot(d) - c, db = b.dot(d) - c;
    if (da <= 0) out.push(a);
    if (da * db < 0) out.push(a.clone().lerp(b, da / (da - db)));
  });
  return out;
}
// 模様は「もとの石の中の場所」から決めるので、切っても続く
color = stripes(positionInsideTheCube);`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, nar ? '#fff' : '#fff'), N = 8, A = .92, D = new T.Vector3(1, 1, 1).normalize(), V = (x, y, z) => new T.Vector3(x, y, z);
    studio(S, ['#cfd3e6', '#5d5a72'], [[0, 8, 3, 10, 6, '#ffffff', 3.4], [-8, 3, 3, 3, 8, '#fff0d8', 4.5], [8, 2, 4, 2, 7, '#cfe0ff', 3.5]], .02, .72);
    // 窓の光：日ざしは、外の窓わくを通って入る。壁・台・石の、どこにも同じ窓の形で落ちる
    const SUN = [-5.2, 7.2, 8.4], WIN = { slide:{ value:0 }, sunL:{ value:V(...SUN).normalize() } }, TURN = { value:new T.Vector4() }, PANE = `uniform float slide; uniform vec3 sunL;
      float pane(vec2 q, float s){ vec2 a = abs(q); float o = smoothstep(s, -s, a.x - 1.) * smoothstep(s, -s, a.y - 1.); float bx = min(abs(q.x + .34), abs(q.x - .34)), by = abs(q.y - .1); return o * smoothstep(.028 - s, .028 + s, bx) * smoothstep(.022 - s, .022 + s, by); }
      float lit(vec3 p){ vec3 X = normalize(cross(vec3(0., 1., 0.), sunL)), Y = cross(sunL, X); vec2 q = vec2(dot(p, X), dot(p, Y)); return pane((q - vec2(LX + slide * .16, LY)) / vec2(LW, LH), .03); }`.replace('LX', nar ? '.6' : '.9').replace('LY', nar ? '3.2' : '1.7').replace('LW', nar ? '4.6' : '7.6').replace('LH', nar ? '6.6' : '5.2');
    sunAt(S, SUN, .34, 3.1, '#ffe9cc', nar ? 8 : 9.5);
    const sunIn = 'reflectedLight.directDiffuse *= .06 + .94 * lit(vWp);', floor = sweep(S, '#5b5563', { pool:[0, 0, nar ? 16 : 17, .55], back:nar ? -7.5 : -5.5, r:nar ? 4 : 1.2, w:90, U:WIN, frag:PANE, ao:sunIn });
    // 凸の立体を平面で切る。面ごとの頂点の輪（外から見て左回り）を持つ
    const cube = () => { const F = []; for (let k = 0; k < 3; k++) for (const s of [-1, 1]){ const u = (k + 1) % 3, v = (k + 2) % 3, L = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const q = [0, 0, 0]; q[k] = s * A; q[u] = a * A; q[v] = b * A; return V(...q); }); if (s < 0) L.reverse(); F.push({ L, n:V(k === 0 ? s : 0, k === 1 ? s : 0, k === 2 ? s : 0), cut:0 }); } return F; };
    const clip = (F, n, c) => { const out = [], rim = []; for (const f of F){ const L = []; for (let i = 0; i < f.L.length; i++){ const a = f.L[i], b = f.L[(i + 1) % f.L.length], da = a.dot(n) - c, db = b.dot(n) - c; if (da <= 1e-7) L.push(a); if (da * db < -1e-14){ const p = a.clone().lerp(b, da / (da - db)); L.push(p); rim.push(p); } else if (Math.abs(da) <= 1e-7) rim.push(a); } if (L.length > 2) out.push({ ...f, L }); }
      const U = []; for (const p of rim) if (!U.some(q => q.distanceTo(p) < 1e-5)) U.push(p); if (U.length > 2){ const m = U.reduce((a, b) => a.add(b), V(0, 0, 0)).divideScalar(U.length), x = U[0].clone().sub(m).normalize(), y = n.clone().cross(x); U.sort((p, q) => Math.atan2(p.clone().sub(m).dot(y), p.clone().sub(m).dot(x)) - Math.atan2(q.clone().sub(m).dot(y), q.clone().sub(m).dot(x))); out.push({ L:U, n:n.clone(), cut:1 }); } return out; };
    // 角を細く面取りした形にする
    const solid = (F, b) => { const P = [], NN = [], C = [], tri = (a, q, r, n, c) => { const m = q.clone().sub(a).cross(r.clone().sub(a)); if (m.dot(n) < 0) [q, r] = [r, q]; for (const p of [a, q, r]){ P.push(p.x, p.y, p.z); NN.push(n.x, n.y, n.z); C.push(c); } }, key = (p) => p.toArray().map(v => Math.round(v * 1e4)).join(), E = new Map(), W = new Map();
      for (const f of F){ const n = f.L.length, I = f.L.map((p, i) => { const e1 = p.clone().sub(f.L[(i + n - 1) % n]).normalize(), e2 = f.L[(i + 1) % n].clone().sub(p).normalize(), n1 = f.n.clone().cross(e1), n2 = f.n.clone().cross(e2), k = 1 + n1.dot(n2); return p.clone().addScaledVector(n1.add(n2), b / Math.max(k, .3)); });
        for (let i = 1; i < n - 1; i++) tri(I[0], I[i], I[i + 1], f.n, f.cut); f.L.forEach((p, i) => { const q = f.L[(i + 1) % n], k = [key(p), key(q)].sort().join('|'); if (!E.has(k)) E.set(k, []); E.get(k).push([key(p) < key(q) ? [I[i], I[(i + 1) % n]] : [I[(i + 1) % n], I[i]], f.n]); const kv = key(p); if (!W.has(kv)) W.set(kv, []); W.get(kv).push([I[i], f.n]); }); }
      for (const [, e] of E) if (e.length === 2){ const n = e[0][1].clone().add(e[1][1]).normalize(); tri(e[0][0][0], e[0][0][1], e[1][0][1], n, .3); tri(e[0][0][0], e[1][0][1], e[1][0][0], n, .3); }
      for (const [, v] of W) if (v.length > 2){ const n = v.reduce((a, q) => a.add(q[1]), V(0, 0, 0)).normalize(); for (let i = 1; i < v.length - 1; i++) tri(v[0][0], v[i][0], v[i + 1][0], n, .3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); g.setAttribute('cut', new T.Float32BufferAttribute(C, 1)); return g; };
    const slope = Math.sqrt(3), CUT = [0, .62, .97, 1.27, 1.5, 1.73, 2.03, 2.38, 3], at = (c) => (c / 3 * 2 - 1) * A * slope;
    const stone = hook(T, new T.MeshPhysicalMaterial({ color:'#fff', roughness:.5 }), { U:{ ...WIN, turn:TURN }, taps:14, vert:'attribute float cut; varying float vCut; varying vec3 vP, vO, vWp;', move:'vCut = cut; vP = position; vO = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; vWp = (modelMatrix * vec4(position, 1.)).xyz;', frag:`varying float vCut; varying vec3 vP, vO, vWp; float chip, crys; uniform vec4 turn; ${PANE}
      float h1(float x){ return fract(sin(x * 127.1) * 43758.5453); }
      float h3(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
      float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float f3(vec3 p){ return n3(p) * .55 + n3(p * 2.03 + 3.) * .27 + n3(p * 4.1 + 7.) * .14; }
      // しま1本の色と、光の通しにくさ（w）
      vec4 band(float d, float fine){ float k = floor(d), b = fract(d), r = h1(k), r2 = h1(k + 1.); vec4 c1 = vec4(.012, .05, .19, .2), c2 = vec4(.03, .16, .42, .3), c3 = vec4(.10, .30, .50, .5), c4 = vec4(.46, .54, .57, .9);
        vec4 a = r < .36 ? c1 : r < .68 ? c2 : r < .87 ? c3 : c4, e = r2 < .36 ? c1 : r2 < .68 ? c2 : r2 < .87 ? c3 : c4; vec4 c = mix(a, e, smoothstep(.62, 1., b)); float l = smoothstep(.6, .97, sin(d * 19. + 3. * sin(d * 2.3)) * .5 + .5); return mix(c, vec4(.40, .52, .60, .8), l * .62 * fine * h1(k + 9.)); }
      // みがいた面：奥へ4段。上のしまが通した光だけ、下のしまを見せる
      vec3 agate(vec3 p, vec3 rd, float e){ vec3 q = p + .5 * vec3(n3(p * 1.7), n3(p * 1.7 + 9.), n3(p * 1.7 + 21.)) + .10 * vec3(n3(p * 5.), n3(p * 5. + 5.), n3(p * 5. + 14.)); vec3 g = (q - vec3(.33, .22, .20)) * vec3(1., 1.18, .9); float L = length(g), d = L * 13. + 5.; g /= L; vec3 c = vec3(0.); float th = 1., fine = smoothstep(.14, .05, fwidth(d));
        for (int i = 0; i < 4; i++){ float z = float(i) * .055; vec4 b = band(d + dot(rd, g) * z * 13., fine); float a = i == 3 ? 1. : b.a; c += th * a * b.rgb * (1. - float(i) * .13); th *= 1. - a; }
        crys = smoothstep(.27, .21, L); vec3 cq = vec3(.52, .60, .70) * (.35 + .9 * n3(p * 19.) * n3(p * 31. + rd * 1.5) * 2.2); c = mix(c, cq, crys);
        float rim = e + .05 * (n3(p * 6.) - .5); c = mix(c, vec3(.22, .085, .032) * (.6 + .8 * n3(p * vec3(30.))), smoothstep(.105, .06, rim) * .85); return mix(c, vec3(.62, .55, .44), smoothstep(.02, .0, abs(rim - .115)) * .5); }`,
      color:`float e = ${A} - max(max(abs(vP.x), abs(vP.y)), abs(vP.z)); vec3 vo = normalize(vP - vO), no = normalize(cross(dFdx(vP), dFdy(vP))); if (dot(no, vo) > 0.) no = -no; float cn = n3(vP * 15.); chip = vCut * smoothstep(.012, .0, e - .055 * cn * cn * cn); float gr = f3(vP * 24.), pit = f3(vP * 8.);
        vec3 skin = mix(vec3(.17, .15, .13), vec3(.40, .36, .31), smoothstep(.25, .7, pit)) * (.6 + .8 * gr); skin = mix(skin, skin * vec3(1.25, .92, .66), smoothstep(.4, .62, f3(vP * 1.9 + 4.))); crys = 0.;
        diffuseColor.rgb = vCut > .5 ? mix(agate(vP, refract(vo, no, .64), e), vec3(.46, .42, .38) * (.6 + .7 * gr), chip) : skin;`,
      rough:'roughnessFactor = mix(.88, .13, vCut * (1. - chip)); roughnessFactor = mix(roughnessFactor, .3, crys);',
      normal:'{ float rg = max(1. - step(.5, vCut), chip); if (rg > .01){ vec3 q = vec3(.014, 0., 0.); float b0 = f3(vP * 12.); vec3 gg = vec3(f3((vP + q.xyy) * 12.) - b0, f3((vP + q.yxy) * 12.) - b0, f3((vP + q.yyx) * 12.) - b0) / .014; normal = normalize(normal - normalize((viewMatrix * vec4(gg, 0.)).xyz + 1e-5) * min(length(gg) * .035, .5) * rg); } }',
      // 切り口は、日ざしと面光源の照り返しを弱める（面の向きがそろった瞬間に、全体が真っ白になるのを防ぐ）。見せる間は、切った順に1枚ずつ明るくする
      ao:'reflectedLight.directDiffuse *= .06 + .94 * lit(vWp); if (vCut > .5 && chip < .5){ reflectedLight.directSpecular *= .12; vec3 hp = vWp - turn.xyz; reflectedLight.directDiffuse *= mix(1., .72 + 1.4 * exp(-dot(hp, hp) * .6), turn.w); reflectedLight.indirectDiffuse *= mix(1., .86 + 1. * exp(-dot(hp, hp) * .6), turn.w); }',
      // 映り込み：見る人の後ろの窓を、面の向きから計算する
      out:`if (vCut > .5){ vec3 Nw = inverseTransformDirection(normal, viewMatrix); Nw = normalize(Nw + .006 * vec3(sin(vP.y * 7. + vP.x * 4.), sin(vP.x * 6. - vP.z * 5.), 0.)); vec3 Iw = normalize(vWp - cameraPosition), Rw = reflect(Iw, Nw); if (Rw.z > .05){ vec2 q = (vWp + Rw * (13. - vWp.z) / Rw.z).xy; q.x = mod(q.x - slide * 3.6 + 5., 10.) - 5.; q.y -= 2.6; q.x -= q.y * .16; float f = min(.05 + .95 * pow(1. - max(dot(-Iw, Nw), 0.), 5.), .2); outgoingLight += vec3(1., .95, .86) * pane(q / vec2(2.5, 3.4), .02) * f * 1.9 * (1. - chip) * (1. - .6 * crys); } float lm = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); if (lm > .7) outgoingLight *= (.7 + .4 * (1. - exp(-(lm - .7) / .8))) / lm; }` });
    // 台：明るい石灰岩。パソコン幅は丸い台、スマホは3段（＋いちばん上）の階段。板を受ける真ちゅうの台座が、先に待っている
    const FOOT = Array.from({ length:N }, () => new T.Vector4()), lime = hook(T, new T.MeshStandardMaterial({ color:'#6a6170', roughness:.7 }), { U:{ ...WIN, foot:{ value:FOOT } }, vert:'varying vec3 vWp;', move:'vWp = (modelMatrix * vec4(position, 1.)).xyz;', frag:'varying vec3 vWp; uniform vec4 foot[8];' + PANE + 'float gh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }', color:'{ vec3 p = vWp * 34. + vec3(.31, .43, .27); float a = gh(floor(p.xz + p.y)), b = gh(floor(p.xz * .37 + p.y * .37 + 7.)); diffuseColor.rgb *= .93 + .07 * a + .05 * b; }', ao:sunIn + ' { float k = 1.; for (int i = 0; i < 8; i++){ vec3 f = (vWp - foot[i].xyz) * vec3(.85, 1.6, 2.1); k *= 1. - foot[i].w * exp(-dot(f, f)); } reflectedLight.indirectDiffuse *= k; reflectedLight.directDiffuse *= mix(1., k, .75); }' }), brass = S.mat('#c39a58', .26, 1);
    const root = S.group(), slabs = [], ST = 2.5, UPY = nar ? 0 : .55, add = (g, m, x, y, z) => { const q = S.add(g, m, root); q.position.set(x, y, z); q.receiveShadow = true; return q; };
    if (nar) for (let k = 0; k < 4; k++) add(new T.BoxGeometry(12, ST * k + .4, 3), lime, 0, (ST * k + .4) / 2 - .4, (k ? 1.75 - k * 1.5 : 1.75) - 1.5 + (k ? 0 : .6)); else add(new T.BoxGeometry(60, UPY, 7), lime, 0, UPY / 2, -.45);
    // 1枚ずつの、切り口の向き（s）、上（up）、置き場所
    const SPOT = nar ? [[-1.0, 3], [-1.42, 2], [-1.42, 1], [-1.4, 0], [1.4, 0], [1.42, 1], [1.42, 2], [1.0, 3]].map(([x, k]) => [x, ST * k, k === 3 ? -3.35 : k ? 1.1 - k * 1.5 : 1.15, x * -.05]) : [[-6.95, .2, .36], [-5.5, .62, .26], [-3.55, 1.25, .17], [-1.32, 1.95, .06], [1.32, 1.95, -.06], [3.55, 1.25, -.17], [5.5, .62, -.26], [6.95, .2, -.36]].map(([x, z, r]) => [x, UPY, z, r]);
    const FACE = [1, -1, -1, 1, -1, 1, 1, -1], qc = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), PI / 4 + (nar ? -.12 : -.2)), C0 = nar ? V(0, A, 1.62) : V(0, UPY + A, .96), v3 = V(0, 0, 0), M4 = new T.Matrix4();
    for (let i = 0; i < N; i++){ let F = cube(); const a = at(CUT[i]), b = at(CUT[i + 1]); if (i < N - 1) F = clip(F, D, b); if (i > 0) F = clip(F, D.clone().negate(), -a); const g = solid(F, .013), p = new T.Group(), m = S.add(g, stone, p); root.add(p); const mid = D.clone().multiplyScalar((a + b) / 2); m.position.copy(mid).negate();
      const ex = V(i < N / 2 ? 1 : -1, 0, 0), n = D.clone().multiplyScalar(FACE[i]), end = i === 0 || i === N - 1; let Y, Z; if (end){ Y = ex; Z = n.clone().addScaledVector(Y, -n.dot(Y)).normalize(); } else { Z = n; Y = ex.clone().addScaledVector(Z, -ex.dot(Z)).normalize(); }
      const X = Y.clone().cross(Z), q1 = new T.Quaternion().setFromRotationMatrix(M4.makeBasis(X, Y, Z)).invert(), [x, y, z, r] = SPOT[i]; q1.premultiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), r));
      const P = g.attributes.position; let lo = 9; for (let k = 0; k < P.count; k++) lo = Math.min(lo, v3.fromBufferAttribute(P, k).sub(mid).applyQuaternion(q1).y); const lift = 0; let st = null; if (!end){ st = S.box3(.8, .2, .3, brass, .02, root); st.position.set(x, y, z); st.rotation.y = r; }
      slabs.push({ p, q1, st, y0:y, mid:mid.clone().applyQuaternion(qc), to:V(x, y - lo + lift, z) }); }
    const axis = D.clone().applyQuaternion(qc), cam0 = nar ? V(.5, 2.6, 9.4) : V(-.4, 2.5, 7.6), look0 = nar ? V(0, 1.5, .8) : V(0, 1.55, .6), cam1 = nar ? V(0, 5.6, 17.2) : V(0, 2.3, 11.7), look1 = nar ? V(0, 4.3, 0) : V(0, 1.72, 0), look = V(0, 0, 0); S.cam.fov = 34; if (nar) cam0.sub(look0).multiplyScalar(Math.max(1.03, h / w / 1.36)).add(look0); S.cam.updateProjectionMatrix(); const LOOP = 15, E3 = ease.inOutCubic;
    // 板どうし・板と段がすりぬけないように、1枚ずつ決めた道すじ（全時刻の重なりを計算して選んだ値）。D：動く長さ、d：出る時刻、y・z：持ち上げと手前への逃げ、
    // c：横の動きが終わる所、f〜a：上がる区間、b：奥へ入り始める所、r〜e：向きを変える区間（どれも 0〜1）。もどりは同じ道を逆にたどる
    const WAY = nar ? { D:1.4, d:[1.52, 1.07, .59, 1.84, 1.7, 1.2, .51, .06], y:[.34, .02, 1.56, .93, .16, 1.02, 1.07, 1.23], z:[-.15, 2.42, 1.88, .63, .36, 1, 1.52, -.51], c:[.84, .8, .73, .6, .58, .83, .45, .9], f:[0, .13, .21, .38, .3, .01, .12, .26], a:[.63, .75, 1, .62, .55, .68, .58, .87], b:[.46, .1, 0, .04, .1, .27, .05, .29], r:[.24, .21, .38, .22, .47, .01, .39, .5], e:[.66, .58, .74, .58, .67, .65, .93, .67] }
      : { D:1.75, d:[.52, .87, 1.12, .82, 1.22, .74, .75, .4], y:[.54, .75, 1.58, .07, .21, .06, .42, .05], z:[.22, .25, .05, .26, .01, .32, -.03, -.07], c:[.52, .69, .5, .72, .94, .82, .67, .83], f:[.17, .1, .05, .38, .16, .26, .05, .35], a:[.9, .69, .7, .88, .61, .75, .97, .6], b:[.07, .43, .37, .42, .45, .38, .26, .53], r:[.39, .08, .31, .27, .23, .29, .33, .27], e:[.61, .99, .88, .86, .58, .55, .91, .58] };
    S.frame = (dt, t) => { const u = mod(t, LOOP), open = E3(inv(.3, 1.7, u)) - E3(inv(11.6, 12.9, u)); let go = 0; slabs.forEach((q, i) => { const d = WAY.d[i], s = inv(1.55 + d, 1.55 + d + WAY.D, u) - inv(11.75 - d - WAY.D, 11.75 - d, u), g = E3(s), r = E3(inv(WAY.r[i], WAY.e[i], s)); go += g / N;
        v3.copy(C0).add(q.mid).addScaledVector(axis, i * (nar ? .19 : .26) * open); if (nar) v3.x -= axis.x * .72 * open; q.p.position.set(lerp(v3.x, q.to.x, E3(inv(0, WAY.c[i], s))), lerp(v3.y, q.to.y, E3(inv(WAY.f[i], WAY.a[i], s))) + Math.sin(E3(inv(WAY.f[i], 1, s)) * PI) * WAY.y[i], lerp(v3.z, q.to.z, E3(inv(WAY.b[i], 1, s))) + Math.sin(g * PI) * WAY.z[i]); q.p.quaternion.slerpQuaternions(qc, q.q1, r); FOOT[i].set(q.p.position.x, g > .5 ? q.y0 : C0.y - A, q.p.position.z, g > .5 ? .8 * sm(.8, 1, g) : .28 * (1 - open)); if (q.st) q.st.position.y = q.y0 - .11 + .18 * sm(.8, 1, s); });
      const c = E3(inv(nar ? .8 : .7, nar ? 3.1 : 2.75, u)) - E3(inv(nar ? 10.2 : 10.3, nar ? 13 : 12.7, u)); WIN.slide.value = lerp(-1, 1, inv(0, LOOP, u)) * 2.1; S.cam.position.lerpVectors(cam0, cam1, c); S.cam.position.x += (nar ? .5 : .55) * Math.sin((u - 6.4) * .32) * c; S.cam.lookAt(look.lerpVectors(look0, look1, c));
      { const e = clamp((u - 5) / 3.2 * 8 - .5, 0, N - 1), i0 = Math.min(N - 2, Math.floor(e)), f = sm(.25, .75, e - i0), a = slabs[i0].to, b = slabs[i0 + 1].to; TURN.value.set(lerp(a.x, b.x, f), lerp(a.y, b.y, f), lerp(a.z, b.z, f), sm(4.7, 5.1, u) * sm(8.75, 8.35, u)); }
      say(go > .985 ? (nar ? '切った順に光る：三角→六角→三角' : '左から切った順に：三角 → 六角 → また三角') : go > .02 ? (u < 7 ? '1枚ずつ、切り口を見せて立つ' : '1枚ずつ、もとの場所へもどる') : open > .02 ? (u < 7 ? '角から角への線にそって、離れる' : 'もとの立方体に、合わさる') : 'ざらざらした、石の立方体'); };
  }, { cam:[0, 2.5, 7.6], target:[0, 1.5, 0], fov:34, orbit:false, bg:'#5b5563', still:6.4, label:'ざらざらした石の立方体が8つに分かれ、1枚ずつ向きを変えて立ち、みがかれた青いしま模様の、三角と六角の切り口を見せる' }) });

/* VD.annotate に入れていた行：
  '石の立方体の輪切り：三角が六角になり、また三角にもどる':{ source:[['Cube（Wikipedia。対角線に直角な面の、正六角形。英語）', 'https://en.wikipedia.org/wiki/Cube']], checked:day, verify:'真ん中の切り口が正六角形になることは資料のとおりです。左から3枚目と6枚目の大きな三角は、六角に変わる少し手前の切り口です。形はどれも、立方体を面で切る計算から出しています。小さい三角は、同じ切り口を角と板の両方で見せているので、左右に2つずつあります。石の模様はノイズで作った物で、実在の石の種類ではありません。' },
*/
