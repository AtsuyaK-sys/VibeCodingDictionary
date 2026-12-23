/* ---------- 影だけが鶴になる ---------- 影絵の輪郭を切り分け、1枚ずつ「灯りへ向かう線」にそって手前へ出す。灯りがその1点に来た時だけ、影がつながる */
items.push({ id:'crane', name:'ばらばらの銅板：灯りが1点に来ると、影が鶴になる', en:'Shards Cast a Crane', h:480, wide:true, tags:['3D', '影絵', '銅', '展示'],
  desc:'糸でつるした銅の板は、どこから見てもばらばらの切れはしです。ところが電球が動いて<b>ある1点に来た時だけ</b>、壁の影がつながって、飛ぶ鶴になります。そこから電球を小さく上下させると、灯りに近い羽先の影ほど大きく動き、鶴が羽ばたきます。押したまま動かすと、自分で電球を動かして、ぴったりの1点を探せます。断片がそろって1つの考えになる、という話の導入に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T } = S; lab(S, { ao:.5 }); S.exposure = 1.05; const say = caption(S, '#22302c');
    envOf(S, '#8fa39c', '#3d4642', [[[-4, 1, 3], [3, 5], '#ffd2a0', 5], [[4, 4, 2], [5, 3], '#dfe8e6', 1.6], [[0, -3, 3], [8, 2], '#2a2f2d', 1]]); S.scene.environmentIntensity = .75;
    const C = nar ? [-.02, 2.78] : [1.62, 1.74], K = nar ? .70 : .92, L0 = new T.Vector3(...(nar ? [.84, .72, 2.9] : [-2.0, .92, 3.45]));
    // 灯り
    const lamp = new T.SpotLight('#ffcf98', 95, 0, 1.15, .5, 1.7); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.camera.near = .35; lamp.shadow.camera.far = 9; lamp.shadow.bias = 0; lamp.shadow.normalBias = 0; S.scene.add(lamp, lamp.target); lamp.target.position.set(nar ? .1 : .5, nar ? 1.5 : 1.45, 0);
    const bulb = S.group(); bulb.userData.noBake = true; { const g = S.add(lathe(T, [[0, -.075], [.03, -.07], [.058, -.04], [.066, 0], [.052, .045], [.03, .08], [.027, .1], [0, .1]], 32), new T.MeshBasicMaterial({ color:'#fff1d6', toneMapped:false }), bulb), k = S.add(lathe(T, [[0, .165], [.02, .165], [.032, .15], [.034, .09], [.03, .085], [0, .085]], 24, 4), S.mat('#a8763e', .35, 1), bulb), c = S.add(new T.CylinderGeometry(.006, .006, 6, 6), S.mat('#22201e', .7), bulb); c.position.y = 3.15; if (nar) bulb.rotation.z = PI; for (const m of [g, k, c]) m.castShadow = m.receiveShadow = false; }
    // 壁と床
    const wall = S.add(new T.PlaneGeometry(16, 8), S.lit({ color:'#b9cbc3', roughness:.95 }, { col:'diffuseColor.rgb *= .93 + .10 * vn(vWp * .9) + .05 * vn(vWp * 4.);', bump:'return vn(p * vec3(3.4, 5.6, 1.)) * .7 + vn(p * vec3(15., 24., 1.)) * .22;', amp:.02, eps:.01 })); wall.position.set(0, 4, 0);
    const fl = S.add(new T.PlaneGeometry(16, 9), S.lit({ color:'#7d857f', roughness:.5, clearcoat:.2, clearcoatRoughness:.4 }, { col:'diffuseColor.rgb *= .82 + .32 * fb(vWp * vec3(1.6, 1., 1.6));', rough:'roughnessFactor = .42 + .2 * vn(vWp * 3.);' })); fl.rotation.x = -PI / 2; fl.position.set(0, 0, 4.5);
    { const b = S.add(new T.BoxGeometry(16, .07, .012), S.lit({ color:'#4f5c56', roughness:.6 })); b.position.set(0, .035, .006); }
    // 鶴の輪郭（1 = およそ1m）。k は壁からどれだけ灯りの方へ出すか
    const cr = (pts, n = 7, closed = true) => new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], 0)), closed, 'centripetal').getPoints(pts.length * n).slice(0, closed ? -1 : undefined).map(v => [v.x, v.y]);
    const parts = [
      [cr([[-.66, -.04], [-.4, .08], [-.05, .17], [.26, .15], [.42, .06], [.36, -.06], [.1, -.17], [-.25, -.15], [-.5, -.09]]), .27, .2, .1],
      [cr([[.24, .14], [.5, .13], [.78, .2], [1.02, .335], [1.2, .40], [1.24, .335], [1.06, .245], [.82, .10], [.54, .0], [.3, -.03]]), .34, -.35, .2],
      [cr([[1.13, .37], [1.2, .435], [1.3, .44], [1.4, .395], [1.62, .345], [1.82, .30], [1.6, .315], [1.38, .325], [1.25, .305], [1.15, .32]]), .43, .3, -.4],
      [cr([[-.5, .02], [-.85, -.02], [-1.25, -.10], [-1.62, -.19], [-1.66, -.225], [-1.25, -.165], [-.85, -.10], [-.5, -.085]]), .22, -.2, -.3],
      [cr([[-.62, -.0], [-1.0, -.09], [-1.4, -.22], [-1.74, -.33], [-1.76, -.365], [-1.4, -.275], [-1.0, -.155], [-.62, -.09]]), .30, .35, .2],
      [cr([[-.42, .06], [-.66, .10], [-.9, .04], [-1.04, -.02], [-.86, -.05], [-.62, -.09], [-.42, -.09]]), .37, -.3, .3],
    ];
    const bz = (p, s) => { const u = 1 - s; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * s * p[1][k] + 3 * u * s * s * p[2][k] + s * s * s * p[3][k]); };
    const wing = (lead, trail, k0, k1, cuts, fing, tw) => { cuts.forEach(([a, b], i) => { const e = [], f = []; for (let j = 0; j <= 14; j++){ const s = lerp(a, b, j / 14), l = bz(lead, s), t = bz(trail, s), q = (j / 14 * 3) % 1, sc = .05 * Math.sin(q * PI); e.push(l); f.push([t[0] + (t[0] - l[0]) * sc, t[1] + (t[1] - l[1]) * sc]); } parts.push([[...e, ...f.reverse()], lerp(k0, k1, i / (cuts.length + .6)), (i % 2 ? .4 : -.35) * tw, (i % 2 ? -.3 : .35)]); });
      const s = cuts[cuts.length - 1][1] - .03, l = bz(lead, s), t = bz(trail, s), n = fing.length; fing.forEach((tip, i) => { const q = i / (n - .4), b0 = [lerp(l[0], t[0], q), lerp(l[1], t[1], q)], b1 = [lerp(l[0], t[0], q + .82 / n), lerp(l[1], t[1], q + .82 / n)], d = [tip[0] - b0[0], tip[1] - b0[1]], w = [(b1[0] - b0[0]), (b1[1] - b0[1])]; const at = (a, c) => [b0[0] + d[0] * a + w[0] * c + (tw > 0 ? 1 : 1) * d[1] * .05 * Math.sin(a * PI), b0[1] + d[1] * a + w[1] * c - d[0] * .05 * Math.sin(a * PI)]; parts.push([cr([at(-.12, 0), at(.4, -.12), at(.8, .06), at(.97, .22), at(1, .42), at(.8, .8), at(.4, .98), at(-.12, .95)], 5), lerp(k0, k1, .82 + .18 * i / n), (i % 2 ? .5 : -.4), (i % 3 - 1) * .4]); }); };
    wing([[.06, .06], [-.02, .62], [-.30, 1.02], [-.86, 1.44]], [[-.52, .02], [-.86, .42], [-1.12, .66], [-1.34, .98]], .40, .70, [[0, .40], [.27, .68], [.56, .85]], [[-1.12, 1.86], [-1.36, 1.72], [-1.55, 1.52], [-1.68, 1.28], [-1.72, 1.04]], 1);
    wing([[.34, .08], [.62, .58], [.74, .92], [.98, 1.30]], [[-.02, .12], [.12, .58], [.18, .92], [.40, 1.22]], .36, .64, [[0, .44], [.30, .74], [.61, .87]], [[1.30, 1.62], [1.12, 1.72], [.92, 1.76], [.72, 1.72]], -1);
    // 1枚ずつ、傾いた板の上へ写しもどす
    const cop = S.lit({ color:'#d07a45', metalness:1, roughness:.34 }, { bump:'return vn(p * 34.) * .7 + vn(p * 90.) * .12;', amp:.012, eps:.004, col:'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .52, .45), smoothstep(.62, .82, fb(vWp * 5. + 3.)) * .35);', rough:'roughnessFactor = .30 + .25 * vn(vWp * 12.);' });
    const R = rng(9), th = []; for (const [poly, k, ax, ay] of parts){ const pts = poly.map(p => new T.Vector3(C[0] + p[0] * K, C[1] + p[1] * K, 0)), c = pts.reduce((a, b) => a.add(b), new T.Vector3()).multiplyScalar(1 / pts.length), pc = c.clone().lerp(L0, k), n = new T.Vector3(ay + (R() - .5) * .36, ax + (R() - .5) * .3, 1).normalize(), out = pts.map(p => { const d = L0.clone().sub(p), s = n.dot(pc.clone().sub(p)) / n.dot(d); return p.clone().addScaledVector(d, s); });
      const tri = T.ShapeUtils.triangulateShape(poly.map(p => new T.Vector2(...p)), []), P = [], h = .010, a = out.map(p => p.clone().addScaledVector(n, h)), b = out.map(p => p.clone().addScaledVector(n, -h)), push = (...v) => v.forEach(q => P.push(q.x, q.y, q.z)); const ccw = T.ShapeUtils.area(poly.map(p => new T.Vector2(...p))) > 0;
      for (const [i, j, m] of tri){ ccw ? push(a[i], a[j], a[m], b[i], b[m], b[j]) : push(a[i], a[m], a[j], b[i], b[j], b[m]); } for (let i = 0; i < a.length; i++){ const j = (i + 1) % a.length; ccw ? push(a[i], b[i], b[j], a[i], b[j], a[j]) : push(a[i], b[j], b[i], a[i], a[j], b[j]); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); S.add(g, cop); const top = out.reduce((p, q) => q.y > p.y ? q : p); th.push({ p:[[top.x, top.y - .01, top.z], [top.x, top.y + 3, top.z], [top.x, 8, top.z]], r:nar ? [.0017, .0017, .0017] : [.0024, .0024, .0024] }); }
    { const t = S.add(tubes(T, th, 5), S.lit({ color:nar ? '#9aa69f' : '#6e7a74', roughness:.6 })); t.castShadow = false; }
    bakeSky(S, { n:64, R:5, at:[0, 1.8, 1.2], col:(d) => { const k = .55 + .7 * Math.max(0, d[2]); return [.92 * k, 1.0 * k, 1.02 * k]; } });
    S.lx.uSkyCol.value.setRGB(.215, .245, .25); S.lx.uNF.value.set(.35, 9); S.lx.uFill.value.setRGB(.012, .012, .010); const glow = document.createElement('canvas'); glow.width = glow.height = 256; { const g = glow.getContext('2d'), q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,238,205,.95)'); q.addColorStop(.14, 'rgba(255,222,170,.5)'); q.addColorStop(.4, 'rgba(255,196,130,.14)'); q.addColorStop(1, 'rgba(255,180,110,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }
    const v = new T.Vector3(); finish(S, { vig:'rgba(8,22,20,.40)', x:.55, after:(c, W, H) => { v.copy(bulb.position).project(S.cam); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, z = H * .62; c.globalCompositeOperation = 'screen'; c.drawImage(glow, x - z / 2, y - z / 2, z, z); c.globalCompositeOperation = 'source-over'; } });
    // 灯りの道すじ：ぴったりの1点からのずれ
    const P0 = nar ? [-.55, .62, .1] : [-.12, .95, .12], P1 = nar ? [.12, -.42, -.2] : [.35, -.62, -.25], off = (t) => { const o = track([[0, P0], [2.9, [0, 0, 0], ease.inOutSine], [9.9, [0, 0, 0]], [12.1, P1, ease.inOutSine], [15, P0, ease.inOutSine]], t), e = sm(4.1, 4.8, t) * (1 - sm(8.8, 9.7, t)); o[1] += -.17 * Math.sin((t - 4.1) * TAU / 1.55) * e * (nar ? .8 : 1); return o; };
    const cur = new T.Vector3(...P0), want = new T.Vector3(); let hand = 0, vy = 0;
    S.sim = (dt, t0) => { const t = t0 % 15, o = off(t); if (S.ptr.down && S.ptr.over){ hand = 1; want.set(S.ptr.x * (nar ? .9 : .7), S.ptr.y * .9, 0); } else { hand = Math.max(0, hand - dt * .5); want.set(...o); } const y = cur.y; if (hand > 0) cur.lerp(want, 1 - Math.exp(-5 * dt)); else cur.set(...o); vy = damp(vy, Math.abs(cur.y - y) / dt, 4, dt); };
    S.frame = () => { lamp.position.copy(L0).add(cur); bulb.position.copy(lamp.position); const l = lamp.shadow.camera; S.lx.uPen.value.set(.02 / (2 * Math.tan(lamp.angle)), .012, .02, 3); const d = cur.length(); say(d < .035 && vy < .12 ? '灯りが、ぴったりの1点に来た。影が鶴になる' : d < .24 ? '灯りを小さく上下。影の鶴が、羽ばたく' : '銅の板はばらばら。影も、まだばらばら'); };
  }, { orbit:false, sun:false, cam:nar ? [-.35, 1.75, 8.6] : [.15, 1.35, 8.3], target:nar ? [.05, 2.02, 0] : [.05, 1.62, 0], fov:nar ? 31 : 27, fit:nar ? .72 : 1.9, env:.6, still:3.5, bg:'#a9bbb3', cls:'mx-d-light-crane', label:'糸でつるした銅の板。灯りが動いて1点に来ると、ばらばらだった影がつながり、壁に飛ぶ鶴があらわれる' }); },
  recipe:[['時間', '1周15秒。0〜2.9秒 灯りが1点へ近づく／4.1秒まで止まる／9.7秒まで上下して羽ばたく／12.1秒 反対へ離れて、ばらばらにもどる'], ['羽ばたき', '電球を上下に0.17m（スマホの幅では0.14m）、1.55秒で1往復。羽先の影はその約2.3倍、胴の影は約0.4倍だけ動く'], ['板', '21枚。壁から灯りまでの道のりの22〜70%の所に置く。胴は壁の近く、羽先は灯りの近く'], ['灯り', '半径2cmほどの電球1つ。色 #ffcf98。壁の影は、板が灯りに近いほどぼける'], ['素材', '銅 #d07a45、金属らしさ1、粗さ0.30〜0.55、つち目のでこぼこと、ごく薄い緑さび'], ['壁', 'うすい青緑のしっくい #b9cbc3 粗さ0.95。影の中は、緑がかった暗さが残る'], ['カメラ', '高さ1.35m、画角27度で動かさない。スマホの幅では、灯り・板・影を下から上へ並べる']],
  reduce:'影が鶴になった、3.5秒の1枚で止めます。ボタンを押すと、灯りが動きます。',
  prompt:`three.js で「ばらばらの銅板が、灯りが1点に来た時だけ、壁に鶴の影を作る」展示室の場面を作ってください。1周15秒。動くのは電球だけです。
・影絵を先に作る：飛ぶ鶴の輪郭（横幅 約3.3m、両方の羽を上げた姿）を、胴・首・頭・脚2本・羽の区切り・羽先の指のような羽、の21枚の形に分ける。となりとは少し重ねる。
・板の置き方（いちばん大事）：灯りの「ぴったりの1点」L を決める。輪郭の点 P（壁の上）を、P から L へ向かう線にそって手前へ動かす。動かす割合は板ごとに変え、胴は27%、首は34%、羽の付け根は40%、羽先は70%。板の面はそれぞれ別の向きに少し傾け、線と面の交わる所へ点を写す。すると、L から見た時だけ形がつながる。厚みは2cmほど。
・素材：つち目のある銅（#d07a45、金属らしさ1、粗さ0.30〜0.55、ところどころ薄い緑さび）。上から細い糸でつるす。
・灯り：糸の先の小さな電球1つ（#ffcf98、半径2cmの大きさで影をぼかす）。電球も画面に見せ、まわりをやわらかく光らせる。
・壁と床：うすい青緑のしっくい（#b9cbc3、粗さ0.95、浅いこてむら）。まわりの光は弱い青緑で、影をまっ黒にしない。
・配置：左に電球、中央に銅板、右の壁に鶴の影。画角27度、高さ1.35mの正面。
・動き：0〜2.9秒、電球が約1m上から、ゆっくり止まるように1点へ来る → 4.1秒まで止めて鶴を見せる → 9.7秒まで、上下に0.17m、1.55秒で1往復。灯りに近い羽先の影が大きく動いて羽ばたく → 12.1秒、下へ離れて影がばらばらになる → はじめの場所へもどる。
・押したまま動かすと、電球が指に付いてくる。
・スマホ：下に電球、中ほどに銅板、上に影と、縦に並べる。
・動きを減らす設定：鶴になった1枚で止める。`,
  code:`// 影の輪郭の点 P を、灯り L へ向かう線にそって手前へ出し、傾いた板の上に置く
const center = shadowCenter.clone().lerp(L, k);          // k：胴 .27 〜 羽先 .70
const dir = L.clone().sub(P);                             // P は壁の上の点
const s = normal.dot(center.clone().sub(P)) / normal.dot(dir);
const onPlate = P.clone().addScaledVector(dir, s);        // L から見ると、必ず P に重なる
// 灯りを d だけ動かすと、影は -d * k / (1 - k) だけ動く → 羽先ほど大きく動く`,
});
