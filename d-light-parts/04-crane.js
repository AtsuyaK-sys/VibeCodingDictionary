/* ---------- 影だけが鶴になる ---------- 影絵の輪郭を切り分け、1枚ずつ「灯りへ向かう線」にそって手前へ出す。灯りがその1点に来た時だけ、影がつながる */
items.push({ id:'crane', name:'ばらばらの銅板：灯りが1点に来ると、影が鶴になる', en:'Shards Cast a Crane', h:480, wide:true, tags:['3D', '影絵', '銅', '展示'],
  desc:'糸でつるした銅の板は、ばらばらの切れはしです。灯りがずれている間は、壁の影もばらばらで、何の形か分かりません。ところが電球が動いて<b>ある1点に来た時だけ</b>、影がいっせいにつながって、飛ぶ鶴になります。5秒ほど静かに見せたあと、電球が離れると、鶴はまた切れはしにほどけます。押したまま動かすと、自分で電球を動かして、ぴったりの1点を探せます。ばらばらの話がそろって1つの考えになる、という場面の導入に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T } = S; lab(S, { ao:.5 }); S.exposure = 1.05; const say = caption(S, '#22302c');
    envOf(S, '#8fa39c', '#3d4642', [[[-4, 1, 3], [3, 5], '#ffd2a0', 5], [[4, 4, 2], [5, 3], '#dfe8e6', 1.6], [[0, -3, 3], [8, 2], '#2a2f2d', 1]]); S.scene.environmentIntensity = .75;
    const C = nar ? [-.04, 3.02] : [2.28, 1.30], K = nar ? .60 : .82, L0 = new T.Vector3(...(nar ? [.70, .80, 2.9] : [-2.2, 2.26, 2.9]));
    // 灯り
    const lamp = new T.SpotLight('#ffcf98', 82, 0, 1.1, .35, 1.7); lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.camera.near = .35; lamp.shadow.camera.far = 9; lamp.shadow.bias = 0; lamp.shadow.normalBias = 0; S.scene.add(lamp, lamp.target); lamp.target.position.set(nar ? .1 : -.5, nar ? 1.5 : 1.6, 0);
    const bulb = S.group(); bulb.userData.noBake = true; { const g = S.add(lathe(T, [[0, -.075], [.03, -.07], [.058, -.04], [.066, 0], [.052, .045], [.03, .08], [.027, .1], [0, .1]], 32), new T.MeshBasicMaterial({ color:'#fff1d6', toneMapped:false }), bulb), k = S.add(lathe(T, [[0, .165], [.02, .165], [.032, .15], [.034, .09], [.03, .085], [0, .085]], 24, 4), S.mat('#a8763e', .35, 1), bulb), c = S.add(new T.CylinderGeometry(.006, .006, 6, 6), S.mat('#22201e', .7), bulb); c.position.y = 3.15; for (const m of [g, k, c]) m.castShadow = m.receiveShadow = false; if (nar) bulb.rotation.z = PI; }
    // 壁と床
    const wall = S.add(new T.PlaneGeometry(16, 8), S.lit({ color:'#b9cbc3', roughness:.95 }, { col:'diffuseColor.rgb *= .93 + .10 * vn(vWp * .9) + .05 * vn(vWp * 4.);', bump:'return vn(p * vec3(3.4, 5.6, 1.)) * .7 + vn(p * vec3(15., 24., 1.)) * .22;', amp:.02, eps:.01 })); wall.position.set(0, 4, 0);
    const fl = S.add(new T.PlaneGeometry(16, 9), S.lit({ color:'#7d857f', roughness:.5, clearcoat:.2, clearcoatRoughness:.4 }, { col:'diffuseColor.rgb *= .82 + .32 * fb(vWp * vec3(1.6, 1., 1.6));', rough:'roughnessFactor = .42 + .2 * vn(vWp * 3.);' })); fl.rotation.x = -PI / 2; fl.position.set(0, 0, 4.5);
    { const b = S.add(new T.BoxGeometry(16, .07, .012), S.lit({ color:'#4f5c56', roughness:.6 })); b.position.set(0, .035, .006); }
    // 鶴の輪郭（1 = およそ1m）。後ろの2つの数は、板のかたむき。胴・首・脚も2つに切って、長い形を残さない
    const cr = (pts, n = 7, closed = true) => new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], 0)), closed, 'centripetal').getPoints(pts.length * n).slice(0, closed ? -1 : undefined).map(v => [v.x, v.y]);
    const half = (p, x0, side) => { const o = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], ia = (a[0] - x0) * side >= 0, ib = (b[0] - x0) * side >= 0; if (ia) o.push(a); if (ia !== ib){ const s = (x0 - a[0]) / (b[0] - a[0]); o.push([x0, lerp(a[1], b[1], s)]); } }); return o; }, two = (p, x, g) => [[half(p, x + .05, -1), g, -.3], [half(p, x - .05, 1), -g, .35]];
    const parts = [
      ...two(cr([[-.66, -.04], [-.4, .08], [-.05, .17], [.26, .15], [.42, .06], [.36, -.06], [.1, -.17], [-.25, -.15], [-.5, -.09]]), -.06, .5),
      ...two(cr([[.24, .14], [.5, .13], [.78, .2], [1.02, .335], [1.2, .40], [1.24, .335], [1.06, .245], [.82, .10], [.54, .0], [.3, -.03]]), .74, .6),
      [cr([[1.13, .37], [1.2, .435], [1.3, .44], [1.4, .398], [1.62, .356], [1.83, .310], [1.81, .280], [1.6, .294], [1.38, .32], [1.25, .305], [1.15, .32]]), .5, .3],
      ...two(cr([[-.5, .02], [-.85, -.02], [-1.25, -.095], [-1.62, -.18], [-1.67, -.232], [-1.25, -.172], [-.85, -.10], [-.5, -.085]]), -1.08, .4),
      ...two(cr([[-.62, -.0], [-1.0, -.09], [-1.4, -.212], [-1.74, -.32], [-1.77, -.374], [-1.4, -.284], [-1.0, -.155], [-.62, -.09]]), -1.2, -.4),
      [cr([[-.42, .06], [-.66, .10], [-.9, .04], [-1.04, -.02], [-.86, -.05], [-.62, -.09], [-.42, -.09]]), .5, -.2],
    ];
    const bz = (p, s) => { const u = 1 - s; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * s * p[1][k] + 3 * u * s * s * p[2][k] + s * s * s * p[3][k]); };
    const mid = (p) => p.reduce((a, b) => a + b[1], 0) / p.length, wing = (lead, trail, cuts, fing, tw) => { cuts.forEach(([a, b], i) => { const e = [], f = []; for (let j = 0; j <= 14; j++){ const s = lerp(a, b, j / 14), l = bz(lead, s), t = bz(trail, s), q = (j / 14 * 3) % 1, sc = .05 * Math.sin(q * PI); e.push(l); f.push([t[0] + (t[0] - l[0]) * sc, t[1] + (t[1] - l[1]) * sc]); } const p = [...e, ...f.reverse()]; parts.push([p, i % 2 ? -.35 : .4, (i % 2 ? -.45 : .5)]); });
      const s = cuts[cuts.length - 1][1] - .03, l = bz(lead, s), t = bz(trail, s), n = fing.length; fing.forEach((tip, i) => { const q = i / (n - .4), b0 = [lerp(l[0], t[0], q), lerp(l[1], t[1], q)], b1 = [lerp(l[0], t[0], q + .82 / n), lerp(l[1], t[1], q + .82 / n)], d = [tip[0] - b0[0], tip[1] - b0[1]], w = [(b1[0] - b0[0]), (b1[1] - b0[1])]; const at = (a, c) => [b0[0] + d[0] * a + w[0] * c + (tw > 0 ? 1 : 1) * d[1] * .05 * Math.sin(a * PI), b0[1] + d[1] * a + w[1] * c - d[0] * .05 * Math.sin(a * PI)]; const p = cr([at(-.12, 0), at(.4, -.12), at(.8, .06), at(.97, .22), at(1, .42), at(.8, .8), at(.4, .98), at(-.12, .95)], 5); parts.push([p, i % 2 ? .5 : -.4, (i % 3 - 1) * .7]); }); };
    wing([[.06, .06], [-.02, .62], [-.30, 1.02], [-.86, 1.44]], [[-.52, .02], [-.86, .42], [-1.12, .66], [-1.34, .98]], [[0, .40], [.27, .68], [.56, .85]], [[-1.12, 1.86], [-1.36, 1.72], [-1.55, 1.52], [-1.68, 1.28], [-1.72, 1.04]], 1);
    wing([[.34, .08], [.62, .58], [.74, .92], [.98, 1.30]], [[-.02, .12], [.12, .58], [.18, .92], [.40, 1.22]], [[0, .44], [.30, .74], [.61, .87]], [[1.30, 1.62], [1.12, 1.72], [.92, 1.76], [.72, 1.72]], -1);
    // 板ごとの q ＝ 灯りを1動かした時に影が動く量（壁の近くで小さく、灯りの近くで大きい）。となりどうしを大きく変えるほど、ずれた時にばらばらになる
    const Q = [1.25, .8, 1.9, 1.05, nar ? .5 : .75, 1.7, .8, .9, 2.0, .7, /* 奥の羽 */ .9, 1.9, 1.2, 2.1, 1.0, 1.8, .8, 1.5, /* 手前の羽 */ 1.5, .8, 2.0, 1.1, 2.1, .9, 1.7];
    // 1枚ずつ、灯りの方へ写しもどす。q が場所の一次式なら、点はちょうど1つの平らな板にのる
    const cop = S.lit({ color:'#d07a45', metalness:1, roughness:.34 }, { bump:'return vn(p * 34.) * .7 + vn(p * 90.) * .12;', amp:.012, eps:.004, col:'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .52, .45), smoothstep(.62, .82, fb(vWp * 5. + 3.)) * .35);', rough:'roughnessFactor = .30 + .25 * vn(vWp * 12.);' });
    const R = rng(9), th = []; parts.forEach(([poly, gy, gx], pi) => { const q0 = Q[pi], mx = poly.reduce((a, b) => a + b[0], 0) / poly.length, my = mid(poly), on = (x, y) => { const q = Math.max(.06, q0 + gy * (y - my) + gx * (x - mx)); return new T.Vector3(C[0] + x * K, C[1] + y * K, 0).lerp(L0, q / (1 + q)); }, out = poly.map(p => on(...p)), o0 = on(mx, my), n = on(mx + .05, my).sub(o0).cross(on(mx, my + .05).sub(o0)).normalize(); if (n.z < 0) n.negate();
      const tri = T.ShapeUtils.triangulateShape(poly.map(p => new T.Vector2(...p)), []), P = [], h = .010, a = out.map(p => p.clone().addScaledVector(n, h)), b = out.map(p => p.clone().addScaledVector(n, -h)), push = (...v) => v.forEach(q => P.push(q.x, q.y, q.z)); const ccw = T.ShapeUtils.area(poly.map(p => new T.Vector2(...p))) > 0;
      for (const [i, j, m] of tri){ ccw ? push(a[i], a[j], a[m], b[i], b[m], b[j]) : push(a[i], a[m], a[j], b[i], b[j], b[m]); } for (let i = 0; i < a.length; i++){ const j = (i + 1) % a.length; ccw ? push(a[i], b[i], b[j], a[i], b[j], a[j]) : push(a[i], b[j], b[i], a[i], a[j], b[j]); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); S.add(g, cop); const top = out.reduce((p, q) => q.y > p.y ? q : p); th.push({ p:[[top.x, top.y - .01, top.z], [top.x, top.y + 3, top.z], [top.x, 8, top.z]], r:nar ? [.0017, .0017, .0017] : [.0024, .0024, .0024] }); });
    { const t = S.add(tubes(T, th, 5), S.lit({ color:nar ? '#9aa69f' : '#6e7a74', roughness:.6 })); t.castShadow = false; }
    bakeSky(S, { n:64, R:5, at:[0, 1.8, 1.2], col:(d) => { const k = .55 + .7 * Math.max(0, d[2]); return [.92 * k, 1.0 * k, 1.02 * k]; } });
    S.lx.uSkyCol.value.setRGB(.215, .245, .25); S.lx.uNF.value.set(.35, 9); S.lx.uFill.value.setRGB(.012, .012, .010); const glow = document.createElement('canvas'); glow.width = glow.height = 256; { const g = glow.getContext('2d'), q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,238,205,.95)'); q.addColorStop(.14, 'rgba(255,222,170,.5)'); q.addColorStop(.4, 'rgba(255,196,130,.14)'); q.addColorStop(1, 'rgba(255,180,110,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }
    const v = new T.Vector3(); finish(S, { vig:'rgba(8,22,20,.40)', x:.55, after:(c, W, H) => { v.copy(bulb.position).project(S.cam); const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H, z = H * .62; c.globalCompositeOperation = 'screen'; c.drawImage(glow, x - z / 2, y - z / 2, z, z); c.globalCompositeOperation = 'source-over'; } });
    // 灯りの道すじ：ぴったりの1点からのずれ
    const P0 = nar ? [-.50, .75, .1] : [1.30, .38, .1], P1 = nar ? [-.10, .85, .25] : [1.15, -.45, -.3], off = (t) => track([[0, P0], [3.0, [0, 0, 0], ease.inOutSine], [8, [0, 0, 0]], [11, P1, ease.inOutSine], [14, P0, ease.inOutSine]], t);
    let dir = 0; const was = new T.Vector3(...P0), cur = new T.Vector3(...P0), want = new T.Vector3(); let hand = 0;
    S.sim = (dt, t0) => { const t = t0 % 14, o = off(t); if (S.ptr.down && S.ptr.over){ hand = 1; want.set(S.ptr.x * (nar ? .9 : .7), S.ptr.y * .9, 0); } else { hand = Math.max(0, hand - dt * .5); want.set(...o); } if (hand > 0) cur.lerp(want, 1 - Math.exp(-5 * dt)); else cur.set(...o); };
    S.frame = () => { lamp.position.copy(L0).add(cur); bulb.position.copy(lamp.position); const l = lamp.shadow.camera; S.lx.uPen.value.set(.02 / (2 * Math.tan(lamp.angle)), .012, .02, 3); const d = cur.length(); { was.subVectors(cur, was); const m = was.length(); if (m > 1e-5) dir = was.dot(cur) / (m * Math.max(d, 1e-5)); was.copy(cur); } /* dir：-1 ＝ まっすぐ1点へ向かう、1 ＝ まっすぐ離れる */ say(d < .06 ? '灯りが、ぴったりの1点に来た。影が鶴になる' : d < .75 && hand > 0 ? '灯りが1点に近い。影は、もう少しで鶴' : d < .75 && dir < -.85 ? '灯りが1点に近づくと、影がつながっていく' : d < .75 && dir > .9 ? '灯りが離れると、影がほどけていく' : '灯りが1点からずれている間は、影もばらばら'); };
  }, { orbit:false, sun:false, cam:nar ? [-.35, 1.75, 8.6] : [.15, .95, 9.5], target:nar ? [.05, 2.02, 0] : [.12, 1.80, 0], fov:nar ? 31 : 24.4, fit:nar ? .72 : 1.9, env:.6, still:4, bg:'#a9bbb3', cls:'mx-d-light-crane', label:'糸でつるした銅の板。灯りが動いて1点に来ると、ばらばらだった影がつながり、壁に飛ぶ鶴があらわれる' }); },
  recipe:[['時間', '1周14秒。0〜3秒 灯りが1点へ近づく／8秒まで、鶴のまま止まる／11秒 灯りが離れて、影がほどける／14秒 ばらばらのまま、はじめの場所へ'], ['ばらばらの作り方', '灯りを1動かした時、影は板ごとに0.7〜2.1動く（スマホの幅では0.5〜2.1）。となりの板とこの数を大きく変えるので、灯りがずれると、別々の方へ散る'], ['灯りのずれ', 'はじめは、ぴったりの1点から右へ1.3m・上へ0.38m。終わりは右へ1.15m・下へ0.45m。スマホの幅では、はじめが上へ0.75m・左へ0.5m、終わりが上へ0.85m'], ['板', '25枚。壁から灯りまでの道のりの約41〜68%の所に置く。胴・首・脚も2つずつに切る'], ['灯り', '半径2cmほどの電球1つ。色 #ffcf98。壁の影は、板が灯りに近いほどぼける'], ['素材', '銅 #d07a45、金属らしさ1、粗さ0.30〜0.55、つち目のでこぼこと、ごく薄い緑さび'], ['壁', 'うすい青緑のしっくい #b9cbc3 粗さ0.95。影の中は、緑がかった暗さが残る'], ['カメラ', '低い所（高さ0.95m）から少し見上げ、画角24.4度で動かさない。スマホの幅では、影・板・灯りを上から下へ並べ、電球は下からのびる細い棒の先に付ける']],
  reduce:'影が鶴になった、4秒の1枚で止めます。ボタンを押すと、灯りが動きます。',
  prompt:`three.js で「ばらばらの銅板が、灯りが1点に来た時だけ、壁に鶴の影を作る」展示室の場面を作ってください。1周14秒。動くのは電球だけです。鶴は羽ばたかせず、つながった姿を静かに見せます。
・影絵を先に作る：飛ぶ鶴の輪郭（横幅 約3m、両方の羽を上げた姿）を、25枚の形に分ける。胴・首・脚2本は2つずつに切り、頭・尾・羽の区切り・羽先の指のような羽を1枚ずつにする。となりとは少し重ねる。
・板の置き方（いちばん大事）：灯りの「ぴったりの1点」L を決める。輪郭の点 P（壁の上）を、P から L へ向かう線にそって手前へ動かす。灯りを1動かした時に影が動く量を q とすると、動かす割合は q÷(1+q)。q は板ごとに0.7〜2.1の間で変え、となりどうしは0.4以上、差をつける（例：胴1.25と0.8、首1.9と1.05）。q がそろっていると、灯りがずれても鳥の形のまま動いてしまうので、必ずばらつかせる。板の中では q を場所の一次式にすると、板はちょうど平らになる。厚みは2cmほど。
・素材：つち目のある銅（#d07a45、金属らしさ1、粗さ0.30〜0.55、ところどころ薄い緑さび）。上から細い糸でつるす。
・灯り：糸の先の小さな電球1つ（#ffcf98、半径2cmの大きさで影をぼかす）。電球も画面に見せ、まわりをやわらかく光らせる。
・壁と床：うすい青緑のしっくい（#b9cbc3、粗さ0.95、浅いこてむら）。まわりの光は弱い青緑で、影をまっ黒にしない。
・配置：左上に電球（壁から2.9m手前・高さ2.26m）、中央に銅板、右の壁に鶴の影。影の胴が、銅板のうしろに隠れない位置にする。カメラは高さ0.95mから少し見上げ、画角24.4度。電球は、どの時刻も画面の中に入れる。
・動き：0秒、電球は1点から右へ1.3m・上へ0.38mの所。影は散らばり、何の形か分からない → 3秒でまっすぐ1点へ来て、影がいっせいに集まり鶴になる → 8秒まで、何も動かさずに見せる → 11秒、右へ1.15m・下へ0.45m離れて、影がほどける → 14秒、ばらばらのまま、はじめの場所へもどる。
・押したまま動かすと、電球が指に付いてくる。
・スマホ：上に影、中ほどに銅板、下に電球と、縦に並べる。電球は、下からのびる細い棒の先に付ける（コードが影を横切らない）。灯りのずれは上へ0.75m・左へ0.5mと、縦を大きくする。頭は q を0.5にして、画面の外へ出さない。
・動きを減らす設定：鶴になった1枚で止める。`,
  code:`// 影の輪郭の点 P を、灯り L へ向かう線にそって手前へ出し、傾いた板の上に置く
// q：灯りを 1 動かした時に、影が動く量。板ごとに .7〜2.1 でばらつかせる
const q = P => plate.q + plate.gy * (P.y - plate.y) + plate.gx * (P.x - plate.x);   // 一次式なら、板は平ら
const k = q(P) / (1 + q(P));                    // 壁から灯りまでの、どこに置くか
const onPlate = P.clone().lerp(L, k);            // L から見ると、必ず P に重なる
// 灯りが L から d ずれると、影は -d * q ずれる → q が板ごとに違うので、別々の方へ散る`,
});
