/* ---------- らせん階段 ---------- 赤いボールが段を1つずつ下り、カメラは同じ速さで真下へ下りる。1階ぶんで元の絵にもどる */
items.push({ id:'stair', name:'らせん階段：はずむボールを、真上から追いかける', en:'Down the Stairwell', h:460, wide:true, tags:['3D', '階段', '見下ろす', '終わりのないくり返し'],
  desc:'白いらせん階段を真上から見下ろし、赤いボールが段を1つずつはずんで下りるのを追いかけます。カメラは<b>ボールと同じ速さ</b>で真下へ下りるので、ボールの大きさはほぼ変わらず、まわりの階段だけが広がって流れていきます。24段でちょうど1周、1階ぶん下りると元の絵と重なり、つなぎ目なく続きます。待ち時間、手順の紹介、終わりのない背景に向きます。画面全体が流れ続けるので、<b>酔う人がいます</b>。背景に使う時は、ゆっくりにするか、止められるようにします。',
  recipe:[['時間', '1段0.5秒×24段＝1周12秒。カメラは1周で3.6m（1階ぶん）下りる'], ['はずみ方', '重力9.8、段の高さ0.15m、間かく0.5秒から計算すると、はね上がりは約0.24m。段に着く0.045秒前から、少しつぶれる'], ['階段', '内がわの半径1.16m、外がわ2.62m。まん中に柱はない。段の角度は15度ずつ'], ['くり返し方', '1階ぶんの形と光を1回だけ作り、上下に7つ並べる。カメラが3.6m下りたら、時刻を0にもどす'], ['光', '1階ごとに、窓の白い光（#eaf2ff寄り）と、壁のあたたかい灯りを1つずつ。遠くは、うすい茶色の空気に溶ける'], ['素材', '石の段 #efe8dc 粗さ0.38＋小さな石の粒、手すり #5b2f1a 粗さ0.28＋上塗り、ボール #e0140a 粗さ0.3'], ['カメラ', '画角62度で真下を向く。回さない（回すと酔いやすい）']],
  reduce:'ボールが手前の段の上にある、3.2秒の1枚で止めます。',
  prompt:`three.js で、らせん階段を真上から見下ろし、赤いボールを追いかける見本を作ってください。1周12秒で、つなぎ目なく続けます。
・階段：まん中が空いた丸い階段。内がわの半径1.16m、外がわ2.62m、1周24段、段の高さ0.15m（1階3.6m）。段は石の粒が入った明るいベージュ（#efe8dc、粗さ0.38）、内がわの帯と壁は白いしっくい、細い鉄の柵、丸い木の手すり（#5b2f1a、つやあり）。
・ボール：直径0.31m、赤（#e0140a、粗さ0.3）。1段を0.5秒で下りる。高さは「初めの速さ×時間 − 9.8×時間×時間÷2」で計算し、0.5秒後にちょうど0.15m下に着くよう、初めの速さを決める。着く瞬間だけ、上下に2割つぶす（つぶすのは外がわの入れ物、回すのは中の球。同じ物に両方かけると、つぶれる向きも一緒に回ってしまう）。段の上に、近づくほど濃くなる影を付ける。
・カメラ：階段の中心の、ボールより約4.3m上から真下を向く。画角62度。ボールと同じ速さ（12秒で3.6m）で、まっすぐ下りる。左右のゆれと回転は付けない。背景に使う時のために、ゆっくりにする・止めるボタンも付ける。
・くり返し：1階ぶんの形だけを作り、上下に7つ並べる。3.6m下りた時の絵は、0秒の絵とまったく同じになる。
・光：1階に1つずつ、白い窓の光と、反対側にあたたかい壁の灯り。白い面どうしではね返る光を先に計算して、段の奥をやわらかく暗くする。深い所は、うすい茶色の空気に溶かす。
・色：白・木の茶・鉄の黒。赤はボールだけ。
・スマホ：縦長の画面では画角63度にし、ボールの通り道を内がわ（半径1.56m）へ寄せて、画面の外へ出さない。
・動きを減らす設定：ボールが手前の段にある1枚で止める。`,
  code:`// 1段（T秒）で、ちょうど段の高さ RISE だけ下がる跳ね方
const T = .5, G = 9.8, RISE = .15;
const v0 = (G * T * T / 2 - RISE) / T;           // 跳ね上がる速さ
const n = Math.floor(t / T), u = t - n * T;       // 何段目か・その段での時間
const angle = (n + u / T) * TAU / 24;
ball.position.set(cos(angle) * R, -n * RISE + v0 * u - G * u * u / 2 + r, sin(angle) * R);          // ball は入れ物（Group）
ball.scale.y = 1 - .2 * squash;                   // 入れ物を、上下にだけつぶす
ballMesh.rotateOnWorldAxis(axis, spin * dt);      // 回すのは、中の球だけ
camera.position.y = -t / 12 * 3.6 + 4.35;         // ボールと同じ速さで下りる`,
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const NS = 24, RISE = .15, HT = NS * RISE, DA = TAU / NS, R0 = 1.16, R1 = 2.62, F = film(S, { exposure:1.36, bloom:.05, grade:[1.2, 1.16, 0, .34], aoR:.22, ao:.75, spo:1.3, air:'float k = 1. - exp(-max(0., d - 5.) * .075); return mix(c, vec3(.52, .33, .19), k * .8);' }), { T } = F, say = caption(S, '#2a221c');
    const uB = { uBall:{ value:new T.Vector4(0, 0, 0, .155) }, uL1:{ value:new T.Vector3() } }, BALL = 'uniform vec4 uBall; uniform vec3 uL1; float shade(vec3 p, vec3 n){ vec3 v = uBall.xyz - p; float d = length(v), a = max(0., dot(n, v / d)) * uBall.w * uBall.w / (d * d); vec3 l = uL1 - p; l = normalize(l); float t = max(dot(v, l), 0.), m = length(v - l * t), s = smoothstep(uBall.w * .35 - t * .10, uBall.w * 1.1 + t * .16, m); return (1. - min(1., a * 1.9)) * mix(1., s, .74 * smoothstep(0., .08, t)); }', SH = 'diffuseColor.rgb *= shade(vWp, normalize(vWn));';
    const stone = F.mat({ color:'#efe8dc', roughness:.38 }, { pars:BALL + 'float chip(vec2 p){ vec2 i = floor(p), f = fract(p) - .5; float r = h2(i), an = r * 6.28; f += (vec2(h2(i + 3.), h2(i + 7.)) - .5) * .5; f = mat2(cos(an), -sin(an), sin(an), cos(an)) * f; f.x *= 1. + r; float d = max(abs(f.x) + f.y * .5, abs(f.y) * (1. + h2(i + 5.))) , w = .5 * (fwidth(p.x) + fwidth(p.y)); return smoothstep(w, -w, d - .05 - .15 * h2(i + 9.)) * step(.35, h2(i + 1.)); }', u:uB, col:'{ vec3 q = vec3(vWp.xz, vLo.y) + vLo.w * 20.; float a = chip(q.xy * 13. + vLo.w * 9.), b = chip(q.xy * 21. + 40.); diffuseColor.rgb *= .94 + .10 * fb(q * 6.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.60, .47, .36), a * .5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .43, .43), b * .4); } ' + SH, rough:'roughnessFactor = .3 + .16 * vn(vWp * 20.);' });
    const plaster = F.mat({ color:'#f4f0e8', roughness:.9 }, { pars:BALL, u:uB, col:'diffuseColor.rgb *= .95 + .08 * fb(vWp * 3.); ' + SH, bump:'return vn(p * 26.) + .5 * vn(p * 70.);', amp:.0007 });
    const iron = F.mat({ color:'#17181a', roughness:.42, metalness:.6 }), wal = F.mat({ color:'#5b2f1a', roughness:.28, clearcoat:.6, clearcoatRoughness:.12 }, { col:'diffuseColor.rgb *= .6 + .7 * fb(vec3(atan(vWp.z, vWp.x) * 6., length(vWp.xz) * 90., vWp.y * 20.));' }), brass = F.mat({ color:'#b98a44', roughness:.26, metalness:1 });
    const pane = F.flat('float g = max(smoothstep(.45, .465, abs(fract(vUv.x * 2.) - .5)), smoothstep(.455, .47, abs(fract(vUv.y * 5.) - .5))); vec2 e = abs(vUv - .5) * 2.; float sk = smoothstep(.1, 1., vUv.y); c = mix(vec3(.95, 1.15, 1.35), vec3(1.5, 1.9, 2.5), sk) * (.72 + .45 * fb(vec3(vUv * vec2(3., 6.), 2.))); c *= 1. - .35 * smoothstep(.8, 1., max(e.x, e.y)); c = mix(c, vec3(.10, .11, .12), g);'), bulb = F.flat('c = vec3(5.2, 3.1, 1.35);');
    // 平らな箱を、階段の円に沿って曲げる。x = 角度（ラジアン）, z = 半径, up = 1周で上下する量
    const bend = (g, a0, up = 0) => { const P = g.attributes.position, N = g.attributes.normal, L = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++){ const a = P.getX(i) + a0, r = P.getZ(i), y = P.getY(i) + up * (a / TAU), c = Math.cos(a), s = Math.sin(a), nx = N.getX(i), nz = N.getZ(i), ny = N.getY(i), k = up ? up / TAU / r : 0; L.set([a * r, P.getY(i), r], i * 3); P.setXYZ(i, c * r, y, s * r); const n = new T.Vector3(-s * nx + c * nz, ny - 0, c * nx + s * nz); if (up){ n.x += s * k * ny; n.z -= c * k * ny; n.normalize(); } N.setXYZ(i, n.x, n.y, n.z); } const I = g.index.array; for (let i = 0; i < I.length; i += 3){ const q = I[i]; I[i] = I[i + 1]; I[i + 1] = q; } g.setAttribute('loc', new T.BufferAttribute(L, 3)); return g; };
    const bar = (mat, da, h, dr, a, y, r, up, k = {}) => { const b = k.bevel ?? .01, H = [da / 2, h / 2, dr / 2], g = F.boxGeo(da * r, h, dr, b, k.step ?? .2), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, P.getX(i) / r, P.getY(i) + y, P.getZ(i) + r); F.put(mat, bend(g, a, up), null, k); };
    // 段は時計と反対まわりに下りる。角度 a の時の床の高さは -a / TAU * HT
    for (let i = 0; i < NS; i++){ const a = (i + .5) * DA, y = -i * RISE, rm = (R0 + R1) / 2;
      bar(stone, DA + .022, .045, R1 - R0 - .02, a, y - .0225, rm, 0, { bevel:.014, step:.36 }); bar(plaster, .014, RISE, R1 - R0 - .06, a + DA / 2 - .022, y - .1, rm, 0, { bevel:0, step:.4 });
      for (const q of [-.25, .25]){ const b = a + q * DA, c = Math.cos(b) * (R0 + .06), s = Math.sin(b) * (R0 + .06), top = -b / TAU * HT + .98; const g = new T.CylinderGeometry(.0085, .0085, top - y + .02, 6, 2); F.put(iron, g, F.at(c, (top + y) / 2, s)); if (q > 0){ const k = new T.SphereGeometry(.021, 9, 6); F.put(brass, k, F.at(c, y + .5, s, 0, 0, 0, [1, 1.5, 1])); } } }
    // 内がわの厚い帯・壁ぎわの帯・下の面・外の丸い壁
    bar(plaster, TAU, .42, .06, PI, -.02, R0, -HT, { bevel:.012, step:.2 }); bar(plaster, TAU, .22, .03, PI, .17, R1 - .012, -HT, { bevel:0, step:.3 }); bar(plaster, TAU, .03, R1 - R0, PI, -.24, (R0 + R1) / 2, -HT, { bevel:0, step:.48 }); bar(plaster, TAU, HT, .02, PI, -HT / 2, R1 + .01, 0, { bevel:0, step:.36 });
    { const p = [], n = 96; for (let i = 0; i <= n; i++){ const a = i / n * TAU; p.push([Math.cos(a) * (R0 + .06), -a / TAU * HT + .99, Math.sin(a) * (R0 + .06)]); } F.put(wal, tubes(T, [{ p, r:.03 }], 10)); const q = p.map(v => [v[0] / (R0 + .06) * (R1 - .09), v[1] - .06, v[2] / (R0 + .06) * (R1 - .09)]); F.put(wal, tubes(T, [{ p:q, r:.024 }], 7)); }
    // 窓と壁の灯り（1階に1つずつ）
    const WA = 3.75, LA = .72, wy = -WA / TAU * HT + 1.55, ly = -LA / TAU * HT + 1.75; bar(plaster, .50, 1.75, .09, WA, wy, R1 - .03, 0, { bevel:.02, step:.3 }); bar(iron, .425, 1.6, .02, WA, wy, R1 - .085, 0, { bevel:0, step:.4 });
    const pg = new T.PlaneGeometry(.41, 1.54, 14, 2), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++){ const a = pp.getX(i) + WA; pp.setXYZ(i, Math.cos(a) * (R1 - .115), pp.getY(i) + wy, Math.sin(a) * (R1 - .115)); }
    const bx = Math.cos(LA), bz = Math.sin(LA); F.put(brass, lathe(T, [[0, -.05], [.05, -.045], [.055, 0], [.012, .02], [.012, .09]], 24), F.at(bx * (R1 - .16), ly - .13, bz * (R1 - .16))); F.put(brass, new T.CylinderGeometry(.012, .012, .16, 8), F.at(bx * (R1 - .09), ly - .13, bz * (R1 - .09), 0, -LA, PI / 2));
    // 光をさえぎる箱（上下2階ぶん）。段は箱、壁は24枚の板で代わりにする
    for (let f = -2; f <= 2; f++){ for (let i = 0; i < NS; i++){ const a = (i + .5) * DA, r = (R0 + R1) / 2, y = -i * RISE - f * HT; F.solid(Math.cos(a) * r, y - .12, Math.sin(a) * r, r * DA * 1.04, .24, R1 - R0, PI / 2 - a, [.76, .73, .68]); }
      F.lights.push({ at:[Math.cos(WA) * (R1 - .5), wy - f * HT, Math.sin(WA) * (R1 - .5)], r:.34, col:[4.0, 4.4, 4.8] }, { at:[bx * (R1 - .2), ly - f * HT, bz * (R1 - .2)], r:.2, col:[1.7, 1.12, .60] }); }
    for (let i = 0; i < 20; i++){ const a = (i + .5) / 20 * TAU; F.solid(Math.cos(a) * (R1 + .16), -HT / 2, Math.sin(a) * (R1 + .16), .92, HT * 5, .2, PI / 2 - a, [.82, .80, .76]).ghost = false; }
    const wallB = F.boxes.slice(-20); for (let i = 0; i <= NS; i++){ const a = (i + .5) * DA; F.probe(Math.cos(a) * (nar ? 1.56 : 1.86), -i * RISE + .3, Math.sin(a) * (nar ? 1.56 : 1.86)); } F.build(); F.bake({ spp:320, sky:'return vec3(.17, .17, .18) * (d.y > 0. ? 1.6 : .7);' }); F.reflect(0, 0, 0);
    // 1階ぶんの形を、上下に並べて使い回す
    const FL = 7, mm = new T.Matrix4(), rep = (geo, mat) => { const m = new T.InstancedMesh(geo, mat, FL); for (let i = 0; i < FL; i++) m.setMatrixAt(i, mm.makeTranslation(0, (1 - i) * HT, 0)); m.frustumCulled = false; F.world.add(m); return m; };
    for (const b of F.parts.values()){ F.world.remove(b.mesh); rep(b.mesh.geometry, b.mat); } rep(pg, pane); const bg = new T.SphereGeometry(.062, 24, 16); bg.scale(1, 1.15, 1); bg.translate(bx * (R1 - .16), ly - .0, bz * (R1 - .16)); rep(bg, bulb);
    // ボール：1段に0.5秒。はずむ高さは、重力 9.8 から決まる
    const rub = F.mat({ color:'#e0140a', roughness:.3, clearcoat:.5, clearcoatRoughness:.2 }, { dyn:.0001, pars:'uniform vec3 uL1;', u:uB, end:'{ vec3 l = normalize(uL1 - vWp), e = normalize(cameraPosition - vWp), n = normalize(vWn); float k = max(dot(n, l), 0.); outgoingLight = outgoingLight * (.4 + .8 * k) + vec3(1., .97, .92) * pow(max(dot(n, normalize(l + e)), 0.), 90.) * 1.6; }' }), ball = new T.Group(), bm = new T.Mesh(new T.SphereGeometry(.155, 48, 32), rub); ball.add(bm); F.world.add(ball);
    const TS = .5, G = 9.8, v0 = (G * TS * TS / 2 - RISE) / TS, LOOP = NS * TS, RB = nar ? 1.56 : 1.86, ax = new T.Vector3(), rq = new T.Quaternion(); const L1 = [Math.cos(WA) * (R1 - .5), wy, Math.sin(WA) * (R1 - .5)], cx = nar ? .0 : -.26, cz = nar ? .12 : .1;
    S.frame = (dt, tt) => { const t = tt % LOOP, n = Math.floor(t / TS), u = t - n * TS, a = (n + .5 + u / TS) * DA, h = v0 * u - G * u * u / 2, sq = Math.max(0, 1 - Math.min(u, TS - u) / .045), y = -n * RISE + h + .155 - sq * .022;
      ball.position.set(Math.cos(a) * RB, y, Math.sin(a) * RB); ball.scale.set(1 + sq * .1, 1 - sq * .2, 1 + sq * .1); ax.set(-Math.cos(a), .0, -Math.sin(a)); rq.setFromAxisAngle(ax, dt * 3.4); bm.quaternion.premultiply(rq);
      uB.uBall.value.set(ball.position.x, y, ball.position.z, .155); uB.uL1.value.set(L1[0], y + 2.9, L1[2]);
      const cy = -t / LOOP * HT + (nar ? 5.2 : 4.35), c = S.cam; c.position.set(cx, cy, cz); c.up.set(0, 0, -1); c.lookAt(cx + .13, cy - 5, cz - .06); rub.userData.probe && (rub.userData.probe.value = n + u / TS); F.render(tt);
      say(n < 6 ? '24段はずむと、ちょうど1周' : n < 17 ? 'カメラも、同じ速さで下りる' : '1階下りると、同じ景色にもどる'); };
  }, { ...V0, fov:nar ? 69 : 62, fit:.1, cam:[0, 4, 0], target:[0, 0, 0], still:3.18, bg:'#d9cfbf', cls:'mx-d-space-stair', label:'白いらせん階段を真上から見下ろす。赤いボールが段を1つずつはずんで下り、カメラも同じ速さで下りていく' }); },
});
