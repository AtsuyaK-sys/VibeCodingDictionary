/* ---------- 金箔（うすさ） ---------- 1辺を1とする。左は暗い壁、右は明るい障子 */
items.push({ name:'金箔：息でふるえ、光に透かすと青緑になる', en:'Gold Leaf', h:460, wide:true, tags:['3D', '金属', 'うすい膜', 'ゆれる'],
  desc:'金箔の厚さは、およそ1万分の1ミリ。<b>暗い壁の前では金色に光りますが、明るい障子の前へ動かすと、同じ箔が青緑に透けます</b>。うすい金は、黄色い光をはね返し、緑のあたりの光を少しだけ通すからです。障子の桟まで透けて見えます。息をかけると、重さのない膜らしく、しわの1つずつがちがう向きに光ります。画面を押すと息をかけられます。高級な箱・賞状・招待状の見せ場や、「うすさ」「軽さ」を伝えたい場面の手本です。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, cam } = S, nar = w < 600, EX = nar ? 0 : .02, say = caption(S, '#f0dfb6');
    const cu = { uX:{ value:new T.Vector3() }, uY:{ value:new T.Vector3() }, uZ:{ value:new T.Vector3() } }; cam.updateMatrixWorld(); { const k = Math.tan(cam.fov * PI / 360); cu.uX.value.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(k * S.asp); cu.uY.value.setFromMatrixColumn(cam.matrixWorld, 1).multiplyScalar(k); cu.uZ.value.setFromMatrixColumn(cam.matrixWorld, 2).multiplyScalar(-1); }
    // 奥（z=-1.6）：左は暗い土壁、右は障子。ピントは箔にあるので、少しぼける
    const ROOM = NOISE + TONE + SOFTBOX + `
      vec3 behind(vec3 ro, vec3 d){ float t = (-1.6 - ro.z) / min(d.z, -1e-3); vec2 q = (ro + d * t).xy - vec2(${EX.toFixed(2)}, 0.); vec3 wall = vec3(.040, .021, .016) * (.75 + .5 * fb2(q * 5.)) * (1. + 1.3 * exp(-q.x * q.x * 6.));
        float bar = max(smoothstep(.052, .026, abs(q.x - .74)), smoothstep(.052, .026, abs(q.x - 1.44))); bar = max(bar, max(smoothstep(.050, .024, abs(q.y - .30)), smoothstep(.050, .024, abs(q.y + .46)))); float g = exp(-dot(q - vec2(.7, .35), q - vec2(.7, .35)) * .42);
        vec3 pap = mix(vec3(.62, .44, .26), vec3(1.7, 1.52, 1.16), g) * (.93 + .14 * fb2(vec2(q.x * 9., q.y * 3.))); pap = mix(pap, vec3(.16, .085, .045), bar); vec3 post = vec3(.055, .030, .020); vec3 c = mix(wall, post, smoothstep(-.115, -.075, q.x)); return mix(c, pap, smoothstep(-.012, .028, q.x)); }
      vec3 room(vec3 p, vec3 d){ float s = smoothstep(${(EX + .22).toFixed(2)}, ${(EX - .12).toFixed(2)}, p.x); vec3 c = vec3(.055, .040, .030) + s * (vec3(.17, .13, .09) + vec3(.62, .54, .44) * smoothstep(-.35, .95, d.y - d.x * .7));
        c += vec3(1., .93, .82) * 4.6 * s * softbox(p, d, vec3(-1.5, 1.5, 2.8), normalize(vec3(.45, -.42, -1.)), normalize(vec3(1., 0., .45)), vec2(1.0, .75), .6); c += vec3(1., .72, .42) * 2.2 * s * softbox(p, d, vec3(1.6, -.9, 2.6), normalize(vec3(-.5, .3, -1.)), normalize(vec3(1., 0., -.5)), vec2(.5, 1.1), .4); c += vec3(1., .96, .88) * 2.2 * s * softbox(p, d, vec3(-3., .1, .4), vec3(1., 0., 0.), vec3(0., 0., 1.), vec2(.8, 1.6), .5); return c; }`;
    const bk = backdrop(S, 'uniform vec3 uX, uY, uZ;' + ROOM + 'void main(){ vec3 c = behind(cameraPosition, normalize(uZ + uX * u.x + uY * u.y)); gl_FragColor = vec4(tone(c * (1. - .12 * dot(u, u)) + (h2(gl_FragCoord.xy) - .5) * .004), 1.); }', cu);
    // 箔：とても軽く、風だけで動く
    const NN = 27, cl = new Cloth(T, NN, NN, 1, 1, (u, v, p, o) => { p[o] = u - .5; p[o + 1] = .5 - v; p[o + 2] = .02 * Math.sin(u * 9 + v * 5); }).link(.9, .5, .03); const GR = []; for (let i = 0; i < NN; i++) GR.push(i); GR.forEach(i => cl.m[i] = 0);
    const geo = new T.PlaneGeometry(1, 1, 72, 72), U = { uC:{ value:cl.tex }, uG:{ value:new T.Vector2(NN, NN) } };
    const leaf = new T.Mesh(geo, new T.ShaderMaterial({ uniforms:U, side:T.DoubleSide, alphaToCoverage:true, vertexShader:SPLINE + 'varying vec3 vP, vU, vV; varying vec2 q; void main(){ q = vec2(uv.x, 1. - uv.y); vec3 P; spline(q, P, vU, vV); vP = P; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }', fragmentShader:ROOM + `varying vec3 vP, vU, vV; varying vec2 q;
      // 折りじわ：いろいろな向きのまっすぐな折り目を、所々で消しながら重ねる。x＝高さ、y＝折り目の線
      vec2 fold(vec2 p, vec2 pw, float a, float f, float o){ vec2 d = vec2(cos(a), sin(a)); float s0 = (dot(pw, d) + .030 * sin(dot(p, vec2(-d.y, d.x)) * 5.3 + o * 40.)) * f + o, t = fract(s0 + .30 * sin(s0 * 2.3 + o * 9.) + .22 * sin(s0 * 3.9 + dot(p, vec2(-d.y, d.x)) * 4.)), w = abs(t - .5); w = sqrt(w * w + .0014); w = .5 - sqrt((.5 - w) * (.5 - w) + .0014); float m = smoothstep(.36, .72, n2(p * vec2(3.1, 2.7) + o * 7.)); return vec2(w / f * m, m * m * smoothstep(.024, .002, min(abs(t - .5), .5 - abs(t - .5)) / f * 2.6)); }
      vec2 crease(vec2 p){ vec2 pw = p + .075 * vec2(n2(p * 3.1 + 2.), n2(p * 3.1 + 9.)) + .016 * vec2(n2(p * 11.), n2(p * 11. + 5.)); return fold(p, pw, .35, 2.3, .13) * vec2(.95, 1.) + fold(p, pw, 1.9, 3.1, .47) * vec2(.8, .8) + fold(p, pw, 2.6, 4.7, .71) * vec2(.8, .5) + fold(p, pw, 1.1, 7.3, .29) * vec2(.8, .35) + fold(p, pw, .6, 11., .83) * vec2(.45, .16) + fold(p, pw, 2.9, 17., .57) * vec2(.32, .10); }
      void main(){ vec2 g = abs(q - .5); float ed = .5 - .008 * n2(q * 50.) - .012 * n2(q * 17.) - max(g.x, g.y), al = clamp(ed / fwidth(ed) + .5, 0., 1.); if (al < .02) discard; vec3 V = normalize(vP - cameraPosition), N = normalize(cross(vV, vU)); float sd = 1.; if (dot(N, V) > 0.){ N = -N; sd = -1.; }
        vec3 X = normalize(vU), Y = normalize(vV); float e = .0035; vec2 kk = crease(q); float k = kk.y * .55, kx = (crease(q + vec2(e, 0.)).x - kk.x) / e, ky = (crease(q + vec2(0., e)).x - kk.x) / e, m = fb2(q * 26.), m0 = n2(q * 22.) + n2(q * 61.) * .38, mx = (n2((q + vec2(e, 0.)) * 22.) + n2((q + vec2(e, 0.)) * 61.) * .38 - m0) / e, my = (n2((q + vec2(0., e)) * 22.) + n2((q + vec2(0., e)) * 61.) * .38 - m0) / e;
        vec3 Nb = normalize(N - sd * (X * (kx * .16 + mx * .0075) + Y * (ky * .16 + my * .0075)));
        vec3 c = vec3(0.); for (int i = 0; i < 9; i++){ float a = float(i) * 2.4 + h2(gl_FragCoord.xy) * 6.28; vec3 n = normalize(Nb + (X * cos(a) + Y * sin(a)) * .13 * sqrt(float(i) / 9.)); c += room(vP, reflect(V, n)); } c /= 9.; float f = pow(1. - max(dot(-V, Nb), 0.), 5.); c *= mix(vec3(1.06, .64, .17), vec3(1., .92, .75), f);
        // 透ける光：金は赤と青を止め、緑のあたりだけを少し通す。重なったしわは暗く、うすい所は明るい
        float nv = max(dot(-V, N), .15), th = (.80 + .75 * m + 1.1 * clamp(k, 0., 1.4)) / nv; vec3 tr = exp(-vec3(3.3, 1.18, 1.30) * th); vec3 b = behind(cameraPosition, V); c += b * tr * 1.35;
        float pin = step(.9965, h2(floor(q * 150.))) * smoothstep(.5, .1, length(fract(q * 150.) - .5)); c = mix(c, b, pin * .9);      // 小さな穴
        gl_FragColor = vec4(tone(c), al); }` })); leaf.frustumCulled = false; S.scene.add(leaf);
    // 竹の箔ばし
    const bm = new T.ShaderMaterial({ vertexShader:'varying vec3 vP, vN, vO; void main(){ vO = position; vec4 a = modelMatrix * vec4(position, 1.); vP = a.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * a; }', fragmentShader:ROOM + `varying vec3 vP, vN, vO; void main(){ vec3 N = normalize(vN), V = normalize(vP - cameraPosition); float s = smoothstep(${(EX + .7).toFixed(2)}, ${(EX - .3).toFixed(2)}, vP.x); vec3 al = mix(vec3(.36, .20, .07), vec3(.56, .35, .14), fb2(vec2(vO.x * 60., vO.y * 2.5))) * (1. - .5 * smoothstep(.02, .0, abs(vO.y - 1.32))); float kd = max(dot(N, normalize(vec3(-.45, .5, .8))), 0.); vec3 c = al * (.10 + 1.2 * kd * mix(.28, 1., s)); vec3 R = reflect(V, N); c += room(vP, R) * .05; float rim = pow(1. - max(dot(-V, N), 0.), 3.); c += vec3(1., .85, .6) * rim * .25 * smoothstep(-.3, .3, vP.x); gl_FragColor = vec4(tone(c), 1.); }` });
    const tw = S.group(); for (const sd of [-1, 1]){ const L = 3, g = new T.BoxGeometry(.060, L, .016, 6, 80, 2), a = g.attributes.position; for (let i = 0; i < a.count; i++){ const x = a.getX(i), y = a.getY(i) + L / 2, z = a.getZ(i), t = y / L; a.setXYZ(i, x * lerp(.72, 1.15, sm(0, .7, t)) + .02 * Math.sin(t * 2.4) , y, (z * (1 + t) + sd * (.007 + .10 * sm(.36, .9, t))) - (x * x) * sd * 3); } g.computeVertexNormals(); const m = new T.Mesh(g, bm); tw.add(m); }
    tw.rotation.set(0, 0, -PI / 2 + .035);
    // 動き：場所の台本と、息
    const XS = nar ? .34 : .50, POS = [[0, 0], [3.4, 0], [5.6, -XS], [8.0, -XS], [11.2, XS * 1.12], [14.0, XS * 1.12], [16.4, 0], [17, 0]], LOOP = 17, PUFF = [[1.1, .9, 1], [6.1, 1.0, 1.15], [12.0, .9, .8]]; let hx = 0, hy = 0, puff = 0, u = 0, man = 0, tm = 0; const BASE = GR.map(i => [(i % NN) / (NN - 1) - .5, .5 - Math.floor(i / NN) / (NN - 1)]);
    const drive = (dt) => { hx = track(POS, u, ease.inOutSine); hy = -.035; puff = 0; for (const [a, d, f] of PUFF) if (u > a && u < a + d) puff = f * Math.sin((u - a) / d * PI); if (man > 0){ man -= dt; puff = Math.max(puff, Math.min(1, man * 2)); }
      GR.forEach((i, k) => { cl.p[i * 3] = hx + BASE[k][0] * .97; cl.p[i * 3 + 1] = hy + BASE[k][1]; cl.p[i * 3 + 2] = .012 * Math.sin(k * .9); cl.p[i * 3 + 1] += (BASE[k][0] + .56) * .035; }); const pf = puff; let ac = 2; const h = dt / ac; for (let s = 0; s < ac; s++) cl.step(h, { g:5.5, tg:.012, ad:15, it:5, damp:.992, air:(x, y, z, o) => { const n = tm * 2.2, r = x - hx; const e = Math.exp(-((r + .12) * (r + .12) + (y + .2) * (y + .2)) * 3.) * pf * (1 + 1.3 * clamp(.1 - y) * (.4 + Math.abs(r))); o[0] = 0; o[1] = 0; o[2] = 0; if (e > .01){ o[0] = e * .8; o[1] = e * .5 * noise(x * 3 - n, y * 3, n); o[2] = -e * (.9 + 2.2 * noise(x * 2.6 - n * 1.3, y * 3.4 + n * 1.6, n * 1.2)); } o[2] += .16 * noise(x * 1.8 + 3, y * 1.8, n * .3); } }); };
    u = LOOP - 1.4; for (let i = 0; i < 84; i++){ u += 1 / 60; drive(1 / 60); } u = 0;
    S.box.style.cursor = 'pointer'; S.box.addEventListener('pointerdown', (e) => { if (!e.target.closest('button')) man = .8; });
    S.sim = (dt) => { tm += dt; u = mod(u + dt, LOOP); drive(dt); };
    S.frame = () => { cl.push(); tw.position.set(hx - .56, hy + .485, 0); const r = (hx - EX) / .5; say(puff > .25 ? '息をかけると、ふるえて光る' : r < -.4 * (nar ? .6 : 1) ? '後ろが暗い時は、金色' : r > .4 * (nar ? .6 : 1) ? '後ろが明るいと、青緑に透ける' : '1枚の箔が、半分は金色、半分は青緑'); };
  }, { cam:[0, 0, 3.6], target:[0, .02, 0], fov:21.5, fit:1.3, still:.4, sun:false, orbit:false, cls:'mx-d-material-gold', bg:'#2a1610', label:'竹のはしでつまんだ金箔が、暗い壁の前では金色に、明るい障子の前では青緑に透けて見える' }),
  recipe:[['箔', '1辺1の四角。27×27の点を、縦・横・ななめの長さで保つ布の計算。重さはふつうの布の半分ほど、風を受ける力は強く'], ['はね返る色', '金色（赤1.06・緑.64・青.17）。散らばりは .13 で、小さな面の1つずつが鏡に近い'], ['透ける色', '奥の明るさ × exp(−赤3.3・緑1.18・青1.30 × 厚さ)。しわの折り目は厚さが増えるので暗い線になる'], ['しわ', 'ゆるく曲がった折り目を、向きと間かくを変えて6種類重ね、所々で消す。面の境は少し丸め、もっと細かいちりめんじわを足す'], ['背景', '左は暗い土壁 #2f1d18、右は明るい障子 #f0ece4 と桟 #7d5333。境目が画面のほぼまん中'], ['動き', '1周17秒。0〜3.4秒 境目で止まる、5.6秒 暗い側、11.2秒 明るい側、16.4秒 境目に戻る。息は1.1・6.1・12秒に約1秒ずつ'], ['レンズ', '画角21.5度、正面。箔は画面の高さの約7割']],
  reduce:'箔が境目にあり、半分が金色、半分が青緑に見える1枚で止めます。',
  prompt:`three.js で、竹のはしでつままれた1枚の金箔が、暗い壁の前から明るい障子の前へ動き、金色から青緑へ変わって見える場面を作ってください。
・構図：正面から、画角21.5度。画面のまん中に縦の境目があり、左は暗いこげ茶の土壁（#2f1d18）、右は朝の光が当たる障子（紙 #f0ece4、桟 #7d5333）。ピントは箔にあり、奥は少しぼける。箔は画面の高さの約7割の四角。上のふちを、右から入る細長い竹のはしが横一直線にはさむ。
・いちばん大事な所：箔が境目にまたがると、1枚の箔が「左半分は金色、右半分は青緑」に見える。最初の1枚をこの絵にする。
・素材の計算は2つを足す。(1) はね返る光：まわりの灯りの映りこみ × 金色（赤1.06・緑0.64・青0.17）。左手前に大きな白い灯り、右下に橙の弱い灯り。明るい障子の前では弱める。(2) 透ける光：箔の真後ろの背景の色 × exp(−(3.3, 1.18, 1.30) × 厚さ)。緑だけがよく残るので青緑になる。桟も暗く透ける。
・厚さは、箔のむら（細かいノイズ）と折り目で変える。折り目は暗い線、ごく小さな穴は白い点になる。
・しわ：丸い模様にしない。ゆるく曲がった折り目を6つの向きで重ね、間かくを不ぞろいにして、所々で消す。面の境は少し丸め、面の中にも細かいしわを足す（平らな三角の面にしない）。ふちはわずかに波打つ。
・動き：箔は27×27の点の布として計算する。とても軽く、風を強く受ける。1周17秒で、境目 → 暗い側（5.6秒）→ 明るい側（11.2秒）→ 境目。動く時、下のふちが少し遅れてついてくる。止まるたびに約1秒の息を下寄りの1か所へかけ、そこから波を走らせる。下の角ほど大きくめくれる。画面を押した時も息をかける。
・スマホでは箔が画面の幅の約8割。左右に動く幅を小さくする。文字は暗い下じきの上に置く。動きを減らす設定では、金色と青緑が半分ずつの1枚で止める。`,
  code:`// 金箔の色（フラグメントシェーダー）：はね返る光 ＋ 透ける光
float facing = max(dot(-view, normal), .15);
float thick  = (.80 + .75 * mottled + 1.1 * creaseLine) / facing;   // ななめに見るほど、厚く通る
vec3 gold  = room(reflect(view, wrinkledNormal)) * vec3(1.06, .64, .17);
vec3 green = behind(view) * exp(-vec3(3.3, 1.18, 1.30) * thick);    // 赤と青は止まり、緑が残る
vec3 color = gold + green * 1.35;                                   // 奥が暗ければ金色だけが見える` });
