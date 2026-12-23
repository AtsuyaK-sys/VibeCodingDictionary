/* ---------- 日食の木もれ日 ---------- 葉のすき間1つ＝太陽の像1つ。像を512枚、光の側の画面に描き、机と床へ映写する */
items.push({ id:'eclipse', name:'日食の木もれ日：丸い光が、いっせいに三日月になる', en:'Eclipse Through the Leaves', h:460, wide:true, tags:['3D', '木もれ日', '日食', '映写'],
  desc:'葉のすき間からこぼれる光は、じつは<b>1つ1つが太陽の像</b>です。ふだんは丸いので気づきません。日食で月が太陽を隠すと、机の上の何百もの丸が、同じ瞬間に三日月になり、輪になり、向きを変えてもどります。光は減るのに、残った形は明るいままです。季節の知らせ、イベントの始まり、静かな見出しの背景に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T, G } = S; lab(S); S.exposure = 1; S.tone = T.ACESFilmicToneMapping; const say = caption(S, '#fffaf0');
    envOf(S, '#9fb4c8', '#6d6a5e', [[[-3, 5, -4], [7, 5], '#fff6e4', 5], [[5, 3, 3], [4, 6], '#dfe9f4', 1.4]]); S.scene.environmentIntensity = .5;
    // 太陽の像の画面（光の側から見た面）
    const SZ = 1024, rt = new T.WebGLRenderTarget(SZ, SZ, { type:T.HalfFloatType, format:T.RGBAFormat, depthBuffer:false, generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter, wrapS:T.MirroredRepeatWrapping, wrapT:T.MirroredRepeatWrapping }); S.trash.push(rt);
    const N = 760, R = rng(11), geo = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(2, 2); geo.index = q.index; geo.attributes.position = q.attributes.position; geo.instanceCount = N; const A = new Float32Array(N * 4), B = new Float32Array(N * 4);
    for (let i = 0, n = 0; i < N && n < 60000; n++){ const x = R() * 2 - 1, y = R() * 2 - 1, d = noise(x * 2.1 + 3, y * 2.1 + 1); if (R() > sm(-.42, .12, d) * .9 + .1) continue; const s = .021 + R() * R() * .032; let hit = 0; for (let k = 0; k < i; k++) if (Math.hypot(A[k * 4] - x, A[k * 4 + 1] - y) < (A[k * 4 + 2] + s) * .62) hit++; if (hit > (R() < .35 ? 1 : 0)) continue; A.set([x, y, s, .28 + 1.0 * Math.pow(R(), 1.4)], i * 4); B.set([R() * TAU, .5 + R() * .8, .08 + .34 * Math.pow(R(), 2.2), 0], i * 4); /* 明るさと、ふちのぼけは、すき間ごとに違う */ i++; }
    geo.setAttribute('a', new T.InstancedBufferAttribute(A, 4)); geo.setAttribute('b', new T.InstancedBufferAttribute(B, 4));
    const U = { uMoon:{ value:new T.Vector2(3, 0) }, uTm:{ value:0 }, uWind:{ value:1 }, uK:{ value:nar ? 1.05 : 1 } };
    const m = new T.ShaderMaterial({ uniforms:U, transparent:true, depthTest:false, depthWrite:false, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneFactor,
      vertexShader:'attribute vec4 a, b; uniform float uTm, uWind, uK; varying vec2 v; varying float vG, vB; void main(){ v = position.xy * 1.15; vG = a.w; vB = b.z; vec2 o = vec2(sin(uTm * b.y + b.x), cos(uTm * b.y * .8 + b.x * 1.7)) * .009 * uWind + vec2(sin(uTm * .9 + a.x * 3.) * .012, 0.) * uWind; gl_Position = vec4(a.xy + o + v * a.z * uK, 0., 1.); }',
      fragmentShader:'uniform vec2 uMoon; varying vec2 v; varying float vG, vB; void main(){ float r = length(v), s = smoothstep(.84 + vB * .5, .84 - vB * .5, r) * (1. - .22 * r * r) * smoothstep(.70 - vB * .5, .70 + vB * .5, length(v - uMoon)); gl_FragColor = vec4(vec3(s * vG), 1.); }' });
    const ms = new T.Mesh(geo, m); ms.frustumCulled = false; const sc = new T.Scene(); sc.add(ms); const cc = new T.Camera(); S.trash.push(geo, q, m);
    const cook = { pars:'uniform sampler2D uSun; uniform float uGain;', u:{ uSun:{ value:rt.texture }, uGain:{ value:1 } }, gate:'texture2D(uSun, c.xy).r < .004', cookie:'vec3(min(1.5, texture2D(uSun, vDirectionalShadowCoord[0].xy / vDirectionalShadowCoord[0].w).r) + .012)' };
    // 太陽（木は画面の外、左の奥）
    S.lx.uPen.value.set(.075, .012, .0022, 1.2); aim(S, [-4.6, 9.4, -3.4], 14.5, 3.5); S.sun.shadow.camera.near = 6.5; S.sun.shadow.camera.updateProjectionMatrix(); S.sun.shadow.normalBias = .012; S.sun.target.position.set(0, .9, .1); S.sun.color.set('#ffe3b4'); S.sun.intensity = 11.5;
    // 物が布に触れる所の濃い影と、日ざしと反対（右の手前）へ落ちるやわらかい影。[x, z, 底の半径, 上の半径, 高さ]
    const O = .60, QB = nar ? [-.30, -.12] : [-.42, -.16], QC = nar ? [.42, -.34] : [.60, -.30], QL = nar ? [.36, .34] : [.44, .38], QH = nar ? [.02, .56] : [.06, .64]; const put0 = [[...QB, .25, .50, .26], [...QC, .21, .34, .10], [...QL, .07, .16, .16], [...QH, .10, .20, .19]].map(q => [q[0], q[1], q[2] * O, q[3] * O, q[4] * O]), touch = `float touch(vec2 p){ float k = 1.; ${put0.map(([x, z, a, b, h]) => `{ float d = length(p - vec2(${x.toFixed(3)}, ${z.toFixed(3)})), e = length(p - vec2(${(x + h * .55).toFixed(3)}, ${(z + h * .42).toFixed(3)})); k *= 1. - .90 * exp(-max(0., d - ${a.toFixed(3)}) * 14.); k *= 1. - .74 * (1. - smoothstep(${(b * .7).toFixed(3)}, ${(b * 1.35).toFixed(3)}, e)); }`).join(' ')} return k; }`;
    // 白い麻の布をかけた丸い机
    const RT = 1.62, folds = 15, cl = []; const NR = 150, NA = 300, P = [], I = [], ph = Array.from({ length:folds }, () => R() - .5);
    for (let j = 0; j <= NR; j++) for (let i = 0; i <= NA; i++){ const a = i / NA * TAU, s = j / NR * 2.5; let r, y; const f = Math.cos(a * folds + 1.3 * Math.sin(a * 3) + .7 * Math.sin(a * 5 + 1)); if (s < RT){ r = s; y = 0; } else { const d = s - RT, k = sm(0, .7, d); const rr = .07, b = Math.min(1, d / (rr * 1.57)); r = RT + rr * Math.sin(b * PI / 2) + k * (.12 + .2 * f); y = -(d < rr * 1.57 ? rr * (1 - Math.cos(b * PI / 2)) : rr + d - rr * 1.57) ; }
      const x = Math.cos(a) * r, z = Math.sin(a) * r; y += .007 * fbm(x * 1.6, z * 1.6, 3, 3) * (s < RT ? 1 : 0); P.push(x, y, z); }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++){ const a = j * (NA + 1) + i, b = a + NA + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); cg.setIndex(I); cg.computeVertexNormals();
    const cloth = S.add(cg, S.lit({ color:'#efeae0', roughness:.92, sheen:.4, sheenRoughness:.6, sheenColor:'#ffffff', side:T.DoubleSide }, { ...cook, cookie:cook.cookie + ' * smoothstep(.10, .42, dot(normalize(vWn), vec3(-.447, .826, -.340)))', pars:cook.pars + touch, col:'if (vWp.y > .85) diffuseColor.rgb *= touch(vWp.xz);', bump:`vec2 q = p.xz * mat2(.96, -.28, .28, .96); float c1 = abs(q.x - .1), c2 = abs(q.y + .16), top = smoothstep(.6, .9, p.y); return top * (.55 * exp(-c1 * 34.) + .55 * exp(-c2 * 34.)) + 2.2 * vn(vec3(p.xz * 2.6, 4.)) + vn(vec3(q * vec2(190., 40.), p.y * 40.)) * .10 + vn(vec3(q * vec2(40., 190.), p.y * 40. + 5.)) * .10;`, amp:.014, eps:.006 })); cloth.position.y = .9;
    // 石畳
    const gr = S.add(new T.PlaneGeometry(16, 16), S.lit({ color:'#8d8478', roughness:.95 }, { ...cook, col:`{ vec2 g = vWp.xz * .95 + vec2(.2, .1); g.x += .5 * mod(floor(g.y), 2.); vec2 c = abs(fract(g) - .5); float j = smoothstep(.488, .474, max(c.x, c.y)); diffuseColor.rgb *= (.72 + .5 * fb(vec3(vWp.xz * 3., 1.)) + .16 * h1(vec3(floor(g), 2.))) * mix(.42, 1., j); }`, bump:'return vn(vec3(p.xz * 9., 2.)) * .5 + vn(vec3(p.xz * 23., 2.)) * .24;', amp:.05 })); gr.rotation.x = -PI / 2; gr.position.y = -.75;
    const onT = ([x, z]) => { const g = S.group(); g.position.set(x, .905, z); g.scale.setScalar(O); return g; };
    // 青磁の鉢とレモン・紅茶。場面の1は約40cm。物は、机（半径約65cm）に合わせて縮める
    const gB = onT(QB), gL = onT(QL), put = (geo, mat, g, x, y, z) => { const o = S.add(geo, mat, g); o.position.set(x, y, z); return o; };
    const glaze = S.lit({ color:'#6f9a94', roughness:.32, clearcoat:.8, clearcoatRoughness:.08 }, { ...cook, col:'diffuseColor.rgb *= .84 + .34 * fb(vWp * 9.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .30, .2), smoothstep(.012, .0, abs(vOp.y - .262)) * .7);' });
    put(lathe(T, [[0, .035], [.2, .035], [.22, 0], [.26, 0], [.27, .04], [.40, .12], [.50, .22], [.525, .27], [.51, .272], [.47, .21], [.36, .12], [.2, .075], [0, .07]], 96), glaze, gB, 0, 0, 0);
    const lem = S.lit({ color:'#ffc400', roughness:.42, clearcoat:.25, clearcoatRoughness:.4 }, { ...cook, bump:'return smoothstep(.35, .8, vn(p * 75.));', amp:.0011, eps:.003, col:'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .55, .08), smoothstep(.17, .24, abs(vOp.y)) * .5);' }), lg = lathe(T, [[0, -.232], [.03, -.222], [.045, -.2], [.10, -.165], [.152, -.08], [.163, 0], [.15, .08], [.095, .165], [.04, .2], [.022, .215], [0, .22]], 48);
    for (const [g, x, y, z, a, b] of [[gB, -.14, .195, -.08, 1.35, .3], [gB, .14, .205, -.14, 1.5, 1.7], [gB, .06, .215, .17, 1.3, 2.7], [gB, -.01, .405, -.02, 1.45, .9], [gL, 0, .15, 0, 1.52, .5]]){ const o = put(lg, lem, g, x, y, z); o.rotation.set(a, b, 0, 'YXZ'); }
    // 半分に切ったレモン：切り口を上に向ける
    { const h = S.group(); h.position.set(QH[0], .905 + .195 * O, QH[1]); h.rotation.set(-.24, .2, .14); h.scale.set(1.12 * O, 1.48 * O, 1.12 * O); S.add(lathe(T, [[0, -.13], [.03, -.125], [.045, -.11], [.10, -.075], [.15, -.03], [.163, 0]], 48), lem, h); const f = S.add(new T.CircleGeometry(.163, 64), S.lit({ color:'#ffffff', roughness:.3, clearcoat:.4, clearcoatRoughness:.2 }, { ...cook, col:`{ float r = length(vOp.xy) / .163, a = atan(vOp.y, vOp.x) / 6.2832 * 9., w = abs(fract(a) - .5) * 2.; float seg = smoothstep(.86, .80, r) * smoothstep(.10, .16, r) * smoothstep(1. - .05 / max(r, .1), .92 - .05 / max(r, .1), w); diffuseColor.rgb = mix(vec3(.93, .88, .68), vec3(1., .66, .035) * (.70 + .5 * vn(vec3(a * 3., r * 4., 1.))), seg); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95, .62, .02), smoothstep(.94, .98, r)); }` }), h); f.rotation.x = -PI / 2; f.position.y = .001; }
    const pw = S.lit({ color:'#f4f1ea', roughness:.25, clearcoat:.6, clearcoatRoughness:.06, side:T.DoubleSide }, cook), cup = onT(QC);
    const pt = (g, mt) => { const o = S.add(g, mt, cup); return o; }; pt(lathe(T, [[0, .012], [.18, .012], [.2, 0], [.22, .012], [.34, .045], [.35, .055], [.33, .058], [.2, .03], [0, .03]], 80), pw);
    pt(lathe(T, [[0, .05], [.09, .05], [.1, .035], [.115, .05], [.17, .12], [.205, .22], [.222, .285], [.212, .288], [.19, .22], [.15, .13], [.08, .08], [0, .075]], 80), pw); const hd = pt(new T.TorusGeometry(.075, .014, 12, 40, 4.1), pw); hd.position.set(.232, .19, 0); hd.rotation.z = -2.05; hd.scale.set(1, 1.05, 1); cup.rotation.y = -.7;
    const tea = pt(new T.CircleGeometry(.205, 64), S.lit({ color:'#7c2c0a', roughness:.04, clearcoat:1, clearcoatRoughness:.02 }, cook)); tea.rotation.x = -PI / 2; tea.position.y = .235;
    bakeSky(S, { n:56, R:3.6, at:[0, .8, 0], low:.04, col:(d) => { const k = .7 + .6 * d[1]; return [.80 * k, .93 * k, 1.12 * k]; } });
    S.sun.shadow.autoUpdate = false; S.sun.shadow.needsUpdate = true;
    finish(S, { vig:'rgba(12,18,30,.42)' });
    // 月の通り道：0〜1.6秒 丸 → 5.2〜7.4秒 輪 → 11.4秒 丸
    const mv = (t) => track([[0, -1.62], [1.4, -1.62], [5.4, -.012, ease.inOutSine], [7.2, .012, ease.linear], [11.4, 1.62, ease.inOutSine], [14, 1.62]], t);
    S.frame = (dt, t0) => { const t = t0 % 14, x = mv(t), ax = Math.abs(x); U.uMoon.value.set(x * .93, x * .36); U.uTm.value = t0; U.uWind.value = sm(.25, 1.3, ax) * .9 + .1;
      const r = G.r; r.setRenderTarget(rt); const sci = r.getScissorTest(); r.setScissorTest(false); const c0 = r.getClearColor(new T.Color()), a0 = r.getClearAlpha(); r.setClearColor(0, 1); r.toneMapping = T.NoToneMapping; r.clear(); r.render(sc, cc); r.setRenderTarget(null); r.setClearColor(c0, a0); r.setScissorTest(sci);
      const dim = lerp(.42, 1, sm(0, 1.5, ax)); S.lx.uSkyCol.value.setRGB(.23 * dim, .32 * dim, .48 * dim); S.lx.uFill.value.setRGB(.035 * dim, .034 * dim, .03 * dim); S.scene.environmentIntensity = .5 * dim;
      say(ax > 1.5 ? 'すき間の1つ1つが、丸い太陽を映す' : ax < .1 ? '輪になった。月が、太陽のまん中にいる' : x > 0 && ax < .42 ? '月が、まん中からずれる。輪の片側が細くなる' : ax < 1.25 ? (x < 0 ? '月が太陽を隠す。光が、三日月になる' : '月がぬける。三日月の向きが、逆になる') : x < 0 ? '月が、かかりはじめる' : '丸い光に、もどる'); };
  }, { orbit:false, cam:nar ? [.55, 4.7, 3.7] : [.25, 4.15, 4.3], target:nar ? [.06, .86, .1] : [.06, .86, .14], fov:nar ? 25 : 24, fit:nar ? .62 : 1.2, env:.5, still:6.2, bg:'#4c4a46', cls:'mx-d-light-ecl', label:'白い布の丸い机に落ちる木もれ日。何百もの丸い光が、いっせいに三日月へ、そして輪へ変わる' }); },
  recipe:[['時間', '1周14秒。0〜1.4秒 丸／1.4〜5.4秒 三日月へ／5.4〜7.2秒 輪のまま、ほぼ止まる／7.2〜11.4秒 逆向きの三日月から丸へ'], ['光の数', '最大760個の像。半径は約3〜7cm（机の半径は約65cm）。明るさは4倍あまり、ふちのぼけは5倍の幅でばらつかせる。重なりすぎる物は、はじめに外す'], ['太陽と月', '像の半径0.84に対し、月の半径0.70。輪が見えるよう、本物より小さい月にした'], ['太陽の光', '左の奥から、高さ約60度。色 #ffe3b4、強さ11.5。影の中は青い空の光（0.23, 0.32, 0.48）'], ['風', '像が左右に最大約3cmゆれる。輪になる時は、ゆれを10分の1にする'], ['素材', '麻布 #efeae0 粗さ0.92、レモン #ffc400 粗さ0.42（切り口は、白いわたと9つの房）、鉢 #6f9a94 粗さ0.32＋透明な上塗り0.8'], ['カメラ', '画角24度。机を約45度見下ろす。スマホの幅では机に寄り、鉢・紅茶・レモンを全部、画面の中へ寄せて置く']],
  reduce:'いちばん細い輪がならぶ、6.2秒の1枚で止めます。',
  prompt:`three.js で、日食の木もれ日が白い机に落ちる場面を作ってください。1周14秒。カメラと物は動かさず、光の形だけが変わります。
・主役：白い麻布（#efeae0、粗さ0.92）をかけた、半径約65cm・高さ約65cmの丸い机。上に、青緑の浅い鉢（直径約25cm、#6f9a94、粗さ0.32、透明な上塗り0.8）に入ったレモン4個（長さ約10cm）、切ったレモン、白い器の紅茶（カップの直径 約10cm）。物は机に対して小さく、本物の大きさの割合にする。布のふちは15本のひだで垂らす。床は濃い灰色の石畳。
・光のしくみ（いちばん大事）：木は画面に出さない。「葉のすき間1つ＝太陽の像1つ」として、丸い光を約700個、別の1024×1024の画面へ足し算で描く。太陽から見た向きで、その画面を机・床・物すべてへ映写する（スポットの型紙と同じ）。像の半径は3〜7cm。明るさ（0.28〜1.28）と、ふちのぼけを1つずつ大きく変えて、水玉もように見せない。重なりすぎないように置く。
・像1つの形：半径0.84の円から、半径0.70の月の円を引いた形。月の中心は、全部の像で同じ位置を使う。だから何百個が同時に三日月になる。
・順番：0〜1.4秒は丸い光が風で左右に少しゆれる → 1.4〜5.4秒で月が横切って三日月が細くなる → 5.4〜7.2秒は輪。ほとんど止めて、風も静める → 7.2〜11.4秒で逆向きの三日月になり、丸へもどる。動きは、始めと終わりをゆっくりにする。
・光：太陽は左の奥、高さ60度、少し黄色い白（#ffe3b4）。影の中は青い空の光。輪の時は空の光だけを約4割に落とし、像の明るさは変えない。鉢・受け皿・レモンが布に触れる所は、布の色を最大9割ほど暗くし、日ざしと反対の右手前へ、布を7割ほど暗くするやわらかい落ち影も足す。
・カメラ：画角24度で、斜め上の約45度から見下ろす。机が画面の幅の大部分を占める。床は石畳だけで、空は見せない。
・スマホ：横幅600px未満では机に寄り、カップの取っ手まで、物を全部、画面の中に入れる。
・動きを減らす設定：輪がならんだ1枚で止める。「動かす」ボタンを押した時だけ動かす。`,
  code:`// 像1つの形（全部の像が、同じ月の位置 uMoon を使う）
float r   = length(v);                                  // v は像の中の位置（-1〜1）
float sun = smoothstep(.84 + b, .84 - b, r);            // b は、すき間の大きさで決まるぼけ
float cut = smoothstep(.70 - b, .70 + b, length(v - uMoon));
gl_FragColor = vec4(vec3(sun * cut * gain), 1.);        // 足し算で重ねる
// 机や床の側：太陽から見た座標で、その画面を読む
directLight.color *= texture2D(uSun, shadowCoord.xy).r;`,
});
