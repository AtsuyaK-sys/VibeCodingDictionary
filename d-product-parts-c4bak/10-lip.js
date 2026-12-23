/* ---------- 1. 口紅（同じ色だけの舞台） ---------- 単位は cm */
const LIPS = [['#d8432f', '#ef8d76', '#fbd9cb'], ['#8c2b25', '#b9604c', '#e6b9a4'], ['#b5656a', '#dfb0aa', '#f5e2dc']];   // 棒とふた・舞台・まわりの照り返し
items.push({ name:'口紅：底を回すと、同じ色の舞台にせり上がる', en:'Tone-on-Tone Lipstick', h:470, wide:true, tags:['3D', '商品', '同じ色でそろえる', 'なめらか'],
  desc:'舞台も商品も、わざと同じ珊瑚色でそろえています。色で目立たせられないので、<b>つやの差と金の線だけで主役を見せる</b>撮り方です。底に付けた金のすじが回ると、ななめに切った口紅も同じだけ回りながら上がります。上がるほどカメラが引き、全身が入った所で、灯りだけを横へ流して切り口をひと光りさせます。化粧品・小さな雑貨の紹介の1枚目に使えます。',
  init:(el) => { let st = { c:0 }; const off = MX.view3(el, (S) => {
    const { T } = S, envs = [], envOf = (i) => envs[i] || (envs[i] = room(S, LIPS[i][2], LIPS[i][1], [[-7.5, 2.5, 5, 3.6, 17, '#fff3ea', 7, .55], [-3.2, 0, 9, .7, 16, '#3a0d08', 1, .3], [7.5, 2, 4.5, 1.1, 17, '#ffffff', 9, .4], [9, 1, -1.5, 5, 16, '#4a140d', 1, .6], [7.4, 8.6, -4.4, 1.5, 9, '#ffffff', 16, .5], [2, 6, -9, 9, 4, LIPS[i][2], 3, .7], [0, 11, 0, 7, 7, '#fff1e6', 2.6, .8]]));
    const R = studio(S, { fov:25, pos:[1.2, 6.2, 19.5], tgt:[.7, 3.45, 0], nar:{ fov:27, pos:[1.6, 6.6, 23], tgt:[.6, 3.7, 0] }, env:envOf(0), envK:.62, key:{ at:[-9, 11, 7.5], to:[0, 1.5, 0], color:'#fff0e4', k:2.5, soft:.9, box:8, bias:.0016 }, ap:9, maxB:9, ao:[.75, 1.05], exp:.92, vig:.3, glow:.05, drag:35 });
    const cSet = { value:new T.Color() }, cWax = { value:new T.Color() }, cLac = { value:new T.Color() }, U = { cSet, cWax, cLac }; const cTo = LIPS.map(l => l.map(c => new T.Color(c)));
    const paper = skin(S, { color:'#fff', roughness:.86 }, { uniforms:{ cSet }, color:'diffuseColor.rgb = cSet * (.97 + .06 * n2(vW.xy * 60. + vW.z * 47.));' });
    const lacquer = skin(S, { color:'#fff', roughness:.34, clearcoat:1, clearcoatRoughness:.05 }, { uniforms:{ cLac }, color:'diffuseColor.rgb = cLac;' });
    const gold = skin(S, { color:'#f0c08a', roughness:.16, metalness:1 }, { rough:'roughnessFactor = .13 + .10 * n2(vec2(vU.x * 6., vO.y * 90.));' }), goldS = skin(S, { color:'#e9b47c', roughness:.34, metalness:1 });
    const wax = skin(S, { color:'#fff', roughness:.36, clearcoat:.8, clearcoatRoughness:.16, sheen:.3, sheenRoughness:.4, sheenColor:'#ffb09a' }, { uniforms:{ cWax }, color:'diffuseColor.rgb = cWax;' });
    // 舞台：床から壁へ、角なくつながる紙。奥に丸い門の形
    { const pr = []; for (let i = 0; i <= 24; i++){ const a = i / 24 * PI / 2; pr.push([-5.5 - sin(a) * 4, 4 - cos(a) * 4]); } const z = [[14, 0], ...pr, [-9.5, 22]]; const g = loft(T, z.length - 1, 1, (u, v, o) => { const q = z[Math.round(u * (z.length - 1))]; o[0] = lerp(-30, 30, v); o[1] = q[1]; o[2] = q[0]; }, false); R.add(g, paper).castShadow = false; }
    const arch = (x, z, w, h, d) => { const s = new T.Shape(); s.moveTo(-w, 0); s.lineTo(-w, h); s.absarc(0, h, w, PI, 0, true); s.lineTo(w, 0); s.closePath(); const m = R.add(plate(T, s, d, .06, 4, 48), paper); m.position.set(x, 0, z); return m; };
    arch(-1.9, -4.6, 2.7, 4.3, .8); arch(2.1, -3.2, 1.75, 2.1, .7);
    const disc = (x, z, r, h, y = 0) => { const m = R.add(lathe(T, [[0, 0], [r, 0, .05], [r, h, .09], [0, h]], 120), paper); m.position.set(x, y, z); return m; }; disc(.35, 0, 2.35, .42); disc(.35, 0, 1.55, .36, .42);
    // 本体：縦のみぞの入った底（回る）、金の帯、内筒（回らない）
    const Y0 = .78, body = R.group(); body.position.set(.35, Y0, 0); const base = R.group(body), NF = 30;
    const flute = (h, r0) => loft(T, 26, NF * 10, (u, v, o) => { const e = .1, y = u * h, k = min(1, sqrt(max(0, 1 - pow(1 - min(1, y / e), 2)))) * min(1, sqrt(max(0, 1 - pow(1 - min(1, (h - y) / e), 2)))), a = v * TAU, w = abs(sin(a * NF / 2)), r = r0 - .1 * (1 - k) - .055 * (1 - pow(w, .7)) * sm(.05, .22, y) * sm(.05, .22, h - y); o[0] = cos(a) * r; o[1] = y; o[2] = -sin(a) * r; });
    R.add(flute(2.15, 1.0), lacquer, base); R.add(lathe(T, [[0, 0], [.92, 0, .03], [.92, .03], [0, .03]], 64), gold, base).position.y = -.02;
    const band = R.add(lathe(T, [[.9, 0], [1.03, 0, .03], [1.03, .22, .03], [.8, .22]], 96), gold, base); band.position.y = 2.15;
    const inner = R.add(lathe(T, [[.7, .1], [.79, .12], [.79, 1.35, .04], [.735, 1.35, .02], [.735, .3], [0, .3]], 96), gold, body); inner.position.y = 2.25; { const rib = R.add(lathe(T, [[.78, 0], [.815, .02], [.815, .07], [.78, .09]], 96), goldS, body); rib.position.y = 2.43; }
    // 棒：ななめに切った先。底といっしょに回りながら上がる
    const bul = R.group(body), RB = .6, SL = 1.02; { const g = loft(T, 44, 96, (u, v, o) => { const a = v * TAU, c = cos(a), s = sin(a); let r = RB, y; if (u < .45){ y = u / .45 * (2.0 + SL * RB * c * .98); } else { const f = (u - .45) / .55 * PI / 2; r = RB * pow(max(0, cos(f)), .32); y = 2.0 + SL * r * c + .17 * pow(sin(f), .5) - .06 * (1 - r * r / RB / RB); } o[0] = c * r; o[1] = y; o[2] = -s * r; }); R.add(g, wax, bul); const cup = R.add(lathe(T, [[0, -.3], [.66, -.3, .03], [.66, .16, .03], [.6, .16]], 72), gold, bul); cup.position.y = -.02; }
    // 外したふた：手前に寝かせる
    const cap = R.group(); { R.add(flute(3.4, 1.0), lacquer, cap); R.add(lathe(T, [[1.03, 3.26, .03], [1.03, 3.52, .03], [.84, 3.52, .02], [.84, 3.2]], 96), gold, cap); R.add(lathe(T, [[.84, 3.5], [.84, .4, .2], [0, .4]], 64), skin(S, { color:'#8a5230', roughness:.75, metalness:.6, side:T.DoubleSide }), cap); }
    cap.rotation.set(0, 0, 0); { const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(R.nar ? -.42 : -.86, 0, R.nar ? .9 : .5).normalize()); cap.quaternion.copy(q); cap.position.set(R.nar ? 3.75 : 6.0, R.nar ? .93 : 1.03, R.nar ? -.6 : 1.2); } if (R.nar) cap.scale.setScalar(.9);
    // 底の1か所だけ金のすじ：回った角度が目で分かる
    { const z = R.add(plate(T, shape(T, [[-.055, .16], [.055, .16], [.055, 1.98], [0, 2.04], [-.055, 1.98]]), .06, .02), gold, base); z.position.z = .95; }
    const FO = new T.Vector3(.35, 3.6, .9), LOOP = 10, TURN = 1.25, RISE = 1.95, say = caption(S, '#5a1009'); let u = 0, cur = -1;
    // 回した角度だけ、棒が上がる（みぞの傾きは一定）
    const turn = () => track([[.3, 0], [3.7, 1, ease.inOutSine], [6.5, 1], [9.4, 0, ease.inOutSine]], u);
    S.sim = (dt) => { u = mod(u + dt, LOOP); };
    S.frame = (dt) => { const k = turn(), a = k * TURN * TAU, i = st.c; if (cur !== i){ if (cur < 0) [cSet, cLac, cWax].forEach((c, j) => c.value.copy(cTo[i][[1, 0, 0][j]])); cur = i; R.W.environment = envOf(i); say.el.style.color = i === 1 ? '#ffece2' : '#5a1009'; } cSet.value.lerp(cTo[i][1], 1 - exp(-6 * dt)); cLac.value.lerp(cTo[i][0], 1 - exp(-6 * dt)); cWax.value.lerp(cTo[i][0], 1 - exp(-6 * dt));
      base.rotation.y = a - 1.25; bul.rotation.y = a - TURN * TAU + 2.35; bul.position.y = 1.42 + RISE * k; const sweep = ease.inOutSine(inv(3.4, 6.4, u)) * (1 - ease.inOutSine(inv(8, 10, u))); R.W.environmentRotation.y = -.35 + .9 * sweep;
      const z = ease.inOutSine(k); R.fov = R.C.fov * (.72 + .28 * z); R.tgt.set(lerp(.9, R.C.tgt[0], z), lerp(2.75, R.C.tgt[1], z), 0); R.focus = FO; R.render(dt); say(k > .985 ? '高さが出たら、光だけを横へ流す' : u < 5 ? (k > .01 ? '底が回った分だけ、上がる' : '舞台も商品も、同じ色だけ') : '回しもどすと、しまわれる'); };
  }, { sun:false, orbit:false, still:5, bg:'#e8604a', label:'珊瑚色だけでそろえた舞台で、口紅の底が回り、ななめに切った先が金の筒からせり上がる' });
    st = MX.panel(el, [['c', '色', ['珊瑚', 'れんが', '灰桜'], 0]]); return off; },
  recipe:[['底の回転と高さ', '1.25回転で 1.95cm 上がる。角度と高さは、いつも同じ割合'], ['時間', '0.3〜3.7秒で上がる → 3.4〜6.4秒に灯りを横へ流す → 6.5〜9.4秒でもどる。1周10秒'], ['口紅の形', '半径0.6cm。先は約45度に切り、角を少し丸める。つや：粗さ .36 の上に、うすい透明の膜（粗さ .16）'], ['本体', '高さ2.15cm、縦みぞ30本。粗さ .34 の塗りの上に、つるつるの透明な膜（.05）'], ['金', '#f0c08a、金属 1、粗さ .13〜.23（横のヘアラインで変える）'], ['灯り', '左前に大きな縦長の面、右前に細い縦長の面。細い面が、金と塗りの縦の線になる'], ['カメラ', '画角 18度 → 25度。上がるにつれて引く。ぼけは奥の門と、手前のふただけ'], ['色', '舞台 #ef8d76、本体と口紅 #d8432f、まわりの照り返し #fbd9cb']],
  reduce:'口紅が上がりきり、切り口がこちらを向いた1枚で止めます。',
  prompt:`three.js で、化粧品の広告のような「同じ色だけの口紅の場面」を作ってください。商品は架空の物で、名前やロゴは入れません。
・色：舞台は珊瑚色 #ef8d76、本体と口紅は少しこい #d8432f、金具だけ金 #f0c08a。背景と商品の色相をそろえ、ほかの色は使わない。
・舞台：床から壁へ、角なくつながる紙（つやなし、粗さ .86）。奥に丸い門の形の板を大小2枚。中央に、ふちを丸めた低い円の台を2段。
・商品：高さ2.15cm・半径1cmの筒に、縦のみぞを30本（深さ .055）。塗りの上に透明な膜を重ねる（MeshPhysicalMaterial、clearcoat 1、clearcoatRoughness .05）。上に金の帯、その上に細い金の筒（metalness 1、roughness .13〜.23 の細かい横すじ）。みぞの1本だけ金の線にして、回転が目で分かるようにする。口紅は半径 .6 の棒で、先を約45度に切り、角を丸める。外したふたは、右手前に寝かせて口をこちらへ向ける。
・灯り：映りこみ用の部屋を自分で作る（PMREMGenerator）。左前に幅3.6×高さ17の暖かい白い面（強さ7）、右前に幅1.1×高さ17の細い白い面（強さ9）。立った筒に縦の光の線を出すため、どちらも床より下まで長くする。右上の奥にも細い面を1枚置き、口紅の切り口に映す。影を作る光は左上から1つ、#fff0e4、ふちのやわらかい影。
・動き（1周10秒）：0.3〜3.7秒で底が1.25回転し、口紅は同じ割合で回りながら1.95cm上がる（inOutSine）。カメラは画角18度の寄りから25度へ引く。3.4〜6.4秒は物を止め、映りこみの部屋だけを約50度回して、切り口と金に光を流す。6.5〜9.4秒で回しもどす。
・仕上げ：ピントは本体に合わせ、奥の門と手前のふたを少しぼかす。接する所に濃い影を足す。
・スマホ：ふたを奥へ向けて寝かせ、横幅に収める。横へドラッグすると35度まで回り、放すともどる。
・動きを減らす設定：口紅が上がりきった1枚で止め、「動かす」ボタンを出す。`,
  code:`// 底の角度と高さを、1つの値 k から作る（ずれない）
const k = turn(t);                       // 0〜1
base.rotation.y = k * 1.25 * Math.PI * 2;
stick.rotation.y = base.rotation.y;      // 棒もいっしょに回る
stick.position.y = 1.42 + 1.95 * k;
// 物は止めて、映りこみの部屋だけを回す
scene.environmentRotation.y = -.35 + .9 * sweep(t);` });
