/* ---------- 白い部屋の三色の影 ---------- 赤・緑・青の灯りを足すと白。1つをさえぎった所だけ、残りの2色が見える */
items.push({ id:'rgb', name:'白い部屋の黒い影が、3色に割れる', en:'One Shadow Splits into Three', h:480, wide:true, tags:['3D', '色の光', '白', '切り紙'],
  desc:'部屋も、葉も、つぼも、全部まっ白です。赤・緑・青の3つの灯りが1か所に重なっている間は、ふつうの白い光と黒い影にしか見えません。<b>灯りを離すと、黒い影が水色・赤紫・黄の3枚に割れ</b>、影どうしが重なった所には赤・緑・青が生まれます。色を塗らずに画面をはなやかにできるので、化粧品・デザイン・音楽の最初の画面に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T } = S; lab(S, { ao:.3 }); S.tone = T.NoToneMapping; S.exposure = 1; const say = caption(S, '#1c1c20');
    envOf(S, '#dcdde0', '#cfcfd2'); S.scene.environmentIntensity = .10;
    // 壁と床がまるくつながる、白い背景
    const pr = [[0, 6], [0, .7]]; for (let i = 1; i <= 14; i++){ const a = i / 14 * PI / 2; pr.push([.7 - .7 * Math.cos(a), .7 - .7 * Math.sin(a)]); } pr.push([9, 0]); const P = [], I = []; pr.forEach(([z, y]) => P.push(-9, y, z, 9, y, z)); for (let i = 0; i < pr.length - 1; i++) I.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); const cy = new T.BufferGeometry(); cy.setAttribute('position', new T.Float32BufferAttribute(P, 3)); cy.setIndex(I); cy.computeVertexNormals();
    S.add(cy, S.lit({ color:'#e4e2dd', roughness:.95 }, { col:'diffuseColor.rgb *= .965 + .05 * vn(vWp * 1.3) + .02 * vn(vWp * 60.);' })).castShadow = false;
    // 白い切り紙の葉。形は、たて（u）とよこ（v）の格子を曲げて作る
    // 紙の表情：根元ほど暗く、折り目の左右で明るさを変え、葉脈のひだ・切り口のふち・紙の細かい目を付ける。vLf = (根元からの割合, 中央から左右, 種類)
    const paper = S.lit({ color:'#fbf9f5', roughness:.9, side:T.DoubleSide }, { pars:'varying vec3 vLf;', vpars:'attribute vec3 aLf; varying vec3 vLf;\n', vert:'vLf = aLf;', col:`{ float u = vLf.x, v = vLf.y, a = abs(v); diffuseColor.rgb *= .95 + .06 * vn(vWp * 95.); if (vLf.z > .5){ float t = smoothstep(0., .5, u), cr = 1. - smoothstep(.0, .11, a), ed = smoothstep(.86, .97, a); diffuseColor.rgb *= mix(vLf.z > 1.5 ? .74 : .80, 1., t) * (v > 0. ? 1. : .86) * (1. - .26 * cr) * (1. - .16 * ed); if (vLf.z < 1.5){ float s = fract(u * 10. - a * 1.7); diffuseColor.rgb *= .84 + .20 * smoothstep(0., .22, s) * (1. - .35 * s) - .06 * (1. - smoothstep(0., .08, s)); } } else diffuseColor.rgb *= .86; }` }), G = []; const sheet = (nu, nv, f) => { const p = [], id = [], lf = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++){ p.push(...f(i / nu, j / nv * 2 - 1)); lf.push(i / nu, j / nv * 2 - 1, nv > 2 ? 1 : 2); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++){ const a = i * (nv + 1) + j, b = a + nv + 1; id.push(a, b, a + 1, a + 1, b, b + 1); } G.push([p, id, lf]); };
    const v3 = (a) => new T.Vector3(...a), stems = [], O = [0, .50, 1.55];
    // 葉の軸：つぼの口から、向き a・傾き b に、長さ L でしなる
    const spine = (a, b, L, droop) => { const d = new T.Vector3(Math.sin(a) * Math.sin(b), Math.cos(b), Math.cos(a) * Math.sin(b)), pt = (s) => new T.Vector3(O[0], O[1], O[2]).addScaledVector(d, L * s).add(new T.Vector3(d.x * L * .35 * s * s, -droop * L * s * s, d.z * L * .35 * s * s)); return { pt, dir:(s) => pt(s + .01).sub(pt(s - .01)).normalize() }; };
    const frame = (dir, roll) => { const side = new T.Vector3().crossVectors(dir, new T.Vector3(0, 0, 1)).normalize(), nor = new T.Vector3().crossVectors(side, dir).normalize(); return [side.clone().multiplyScalar(Math.cos(roll)).addScaledVector(nor, Math.sin(roll)), nor.clone().multiplyScalar(Math.cos(roll)).addScaledVector(side, -Math.sin(roll))]; };
    const stem = (sp, s1, r = .011) => { const p = []; for (let i = 0; i <= 14; i++){ const q = sp.pt(i / 14 * s1); p.push([q.x, q.y, q.z]); } stems.push({ p, r:p.map((_, i) => r * (1 - .4 * i / 14)) }); };
    const oval = (a, b, L, W, droop, roll, s0 = .42) => { const sp = spine(a, b, L, droop); stem(sp, .96); sheet(22, 8, (u, v) => { const s = s0 + (1 - s0) * u, c = sp.pt(s), [sd, nr] = frame(sp.dir(s), roll), w = W * Math.pow(Math.sin(PI * Math.pow(u, .72)), .8) + .0004; const q = c.addScaledVector(sd, v * w).addScaledVector(nr, Math.abs(v) * w * .34 + .012 * Math.sin(u * 19) * Math.abs(v)); return [q.x, q.y, q.z]; }); };
    const frond = (a, b, L, W, droop, roll, n = 13) => { const sp = spine(a, b, L, droop); stem(sp, 1); for (let i = 0; i < n; i++) for (const k of [-1, 1]){ const s = .34 + .64 * (i + (k > 0 ? .5 : 0)) / n, c = sp.pt(s), d = sp.dir(s), [sd, nr] = frame(d, roll), l = W * Math.pow(Math.sin(PI * Math.pow((i + .8) / (n + .8), .7)), .7), dr = d.clone().multiplyScalar(.75).addScaledVector(sd, k).normalize(), ac = new T.Vector3().crossVectors(dr, nr).normalize(); sheet(7, 2, (u, v) => { const w = .021 * Math.pow(Math.sin(PI * Math.pow(u * .98 + .01, .6)), .8), q = c.clone().addScaledVector(dr, l * u).addScaledVector(ac, v * w).addScaledVector(nr, -.18 * l * u * u + Math.abs(v) * w * .5); return [q.x, q.y, q.z]; }); } };
    const fan = (a, b, L, W, droop, roll, n = 13) => { const sp = spine(a, b, L, droop); stem(sp, 1); const c = sp.pt(1), d = sp.dir(1), [sd, nr] = frame(d, roll); for (let i = 0; i < n; i++){ const q = lerp(-1.95, 1.95, i / (n - 1)), dr = d.clone().multiplyScalar(Math.cos(q)).addScaledVector(sd, Math.sin(q)), ac = new T.Vector3().crossVectors(dr, nr).normalize(), l = W * (1 - .28 * Math.abs(q) / 1.95); sheet(9, 2, (u, v) => { const w = l * .125 * Math.pow(Math.max(0, u < .55 ? u / .55 : (1 - u) / .45), .8), p = c.clone().addScaledVector(dr, l * u).addScaledVector(ac, v * w).addScaledVector(nr, Math.abs(v) * w * .6 - .16 * l * u * u); return [p.x, p.y, p.z]; }); } };
    frond(-1.35, .62, 1.30, .30, .22, .25); frond(1.45, .40, 1.34, .29, .12, -.2); fan(1.25, .92, .78, .40, .12, .2); fan(-.9, .22, 1.02, .37, .02, -.15); oval(-1.7, 1.02, .98, .125, .20, .5); oval(1.7, .66, 1.02, .12, .06, -.45); oval(-1.1, .42, .86, .115, .05, -.5); oval(.6, .30, .78, .105, .0, .5);
    { const p = [], id = [], lf = []; let o = 0; for (const [a, b, c] of G){ for (const x of a) p.push(x); for (const x of c) lf.push(x); for (const x of b) id.push(x + o); o += a.length / 3; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aLf', new T.Float32BufferAttribute(lf, 3)); g.setIndex(id); g.computeVertexNormals(); S.add(g, paper); S.add(tubes(T, stems, 7), paper); }
    // つやのある白いつぼ：3つの灯りが、色の点になって映る
    const vs = S.add(lathe(T, [[0, .0], [.10, .0], [.13, .02], [.205, .13], [.215, .23], [.17, .34], [.085, .42], [.066, .47], [.082, .515], [.07, .512], [.056, .47], [.06, .40]], 80), S.lit({ color:'#f4f3f0', roughness:.12, clearcoat:1, clearcoatRoughness:.04 })); vs.position.set(O[0], 0, O[2]);
    // 赤・緑・青の3つの灯り。足すと白になるように、色を分けてある
    const C = [[.90, .115, .05], [.03, .73, .13], [.02, .105, .77]], base = new T.Vector3(nar ? -.1 : -.75, 1.75, 5.6), Ls = C.map((c, i) => { const l = new T.SpotLight(new T.Color(...c), 2.95, 0, nar ? .98 : .74, .3, 0); l.castShadow = true; l.shadow.mapSize.set(nar ? 2048 : 1024, nar ? 2048 : 1024); l.shadow.camera.near = 1.6; l.shadow.camera.far = 10; l.shadow.bias = 0; l.shadow.normalBias = 0; S.scene.add(l, l.target); l.target.position.set(nar ? 0 : .35, nar ? .8 : 1.2, 0); return l; });
    bakeSky(S, { n:48, R:3.2, at:[0, 1, 1.4], nb:.008, col:(d) => { const k = .75 + .5 * Math.max(0, d[2]); return [k, k, k * 1.02]; } }); S.lx.uSkyCol.value.setRGB(.062, .062, .072); S.lx.uFill.value.setRGB(.012, .012, .014); S.lx.uNF.value.set(1.6, 10); S.lx.uPen.value.set(.05 / (2 * Math.tan(nar ? .98 : .74)), .012, .02, 2.5);
    finish(S, { vig:'rgba(40,40,60,.07)', grain:.03 });
    // ひらき具合 r（0 で3つが重なり、影は1つの黒になる）と、回る角度
    const LOOP = 14, rad = (t) => track([[0, 0], [.8, 0], [3.6, 1.15, ease.inOutCubic], [9.6, 1.35, ease.inOutSine], [12.2, 0, ease.inOutCubic], [14, 0, ease.linear]], t);
    S.frame = (dt, t0) => { const t = t0 % LOOP, r = Math.max(0, rad(t)), a = -PI / 2 + TAU / 3 * sm(3.2, 10.6, t); Ls.forEach((l, i) => { const q = a + i * TAU / 3 + PI; l.position.set(base.x + Math.cos(q) * r * 1.15, base.y + Math.sin(q) * r * .62, base.z); });
      say(r < .10 ? '3色の灯りが1か所に重なる。影は、1つの黒' : t < 3.4 ? '灯りが離れる。黒い影が、3色に割れる' : t < 9.8 ? '灯りが回ると、3つの影も入れ替わる' : '灯りが集まり、影が1つにもどっていく'); };
  }, { orbit:false, sun:false, cam:nar ? [.25, 1.0, 7.4] : [.35, 1.25, 7.2], target:nar ? [.08, 1.24, 0] : [.28, 1.05, 0], fov:nar ? 34 : 24.5, fit:nar ? .72 : 1.9, env:.1, still:3.3, bg:'#ecebe8', cls:'mx-d-light-rgb', label:'まっ白な部屋の、白い切り紙の葉。重なっていた黒い影が、水色・赤紫・黄の3つに分かれ、重なった所に別の色が生まれる' }); },
  recipe:[['時間', '1周14秒。0.8秒まで重なり、3.6秒までに離れ、3.2〜10.6秒に3分の1周だけ回り、12.2秒に1つへもどる'], ['3つの灯り', '赤 (.90, .115, .05)、緑 (.03, .73, .13)、青 (.02, .105, .77)。足すと、ほぼ同じ量の赤・緑・青＝白になる'], ['灯りの位置', '葉の手前約4、壁から5.6。中心から横に最大1.55、たてに最大0.84まで離す'], ['影の色', '赤い灯りだけをさえぎると水色、緑だけなら赤紫、青だけなら黄。2つさえぎると残りの1色、3つで黒'], ['素材', '壁と床 #e4e2dd（葉より少し暗くして、白い葉をうかせる）、紙の葉 #fbf9f5（つやなし。根元は約2割暗く、折り目の片側は14%暗く、葉脈にそって浅いひだ）、つぼ #f4f3f0（つやあり。3つの色の点が映る）'], ['葉', '8枚。ぎざぎざの丸い葉2、羽のような葉2、だ円の葉4。軸をしならせ、まん中で軽く折る'], ['影のふち', '灯りを直径約5cmの丸として、離れた物の影ほどぼかす。影の地図は1024、スマホの幅では2048'], ['カメラ', '目の高さ1.25、画角24.5度。動かさない']],
  reduce:'影が3色に割れた、3.3秒の1枚で止めます。',
  prompt:`three.js で、まっ白な部屋の黒い影が3色に割れる場面を作ってください。1周14秒、カメラは固定。色は光だけで作り、物には色を塗りません。
・部屋：白い壁（#e4e2dd。葉より少しだけ暗い白）と床を、角を丸くつないで境目をなくす。
・主役：右向きに広がる、白い切り紙の葉8枚を、つやのある白い小さなつぼに生ける。ぎざぎざの丸い葉2枚、羽のように細い葉が並ぶもの2枚、だ円の葉4枚。軸はゆるくしならせ、葉はまん中で浅く折る。紙らしく見せるため、根元を2割ほど暗く、折り目の片側を14%暗く、葉脈にそった浅いひだ、切り口の細いふち、紙の細かい目を付ける（紙の色は #fbf9f5）。壁から1.5ほど手前に置く。
・光（いちばん大事）：手前に赤・緑・青のスポットライトを1つずつ、3つとも影を落とす。3色を足すとちょうど白になる強さにする。距離で暗くならない設定にして、壁を均一に白くする。ほかの光はごく弱い灰色だけ（影は濃い黒に見え、つぶれない程度）。灯りは直径5cmほどの丸として、影のふちをやわらかくする。
・動き：0〜0.8秒は3つの灯りを同じ点に重ね、影を1つの黒にする → 3.6秒までに三角形の形に離し、黒い影を水色・赤紫・黄に割る → 10.6秒まで、三角形をゆっくり120度回して影の色の場所を入れ替える → 12.2秒に同じ点へもどす。はじめと終わりは、ゆっくり動かす。
・画面の明るさを直す処理（トーンマッピング）は切る。入れると色がくすむ。
・カメラ：目の高さから、画角24.5度。つぼを中央より少し左に置き、右に影の場所を空ける。
・スマホ：画角を34度にして、葉の左右が少し切れるくらいまで寄る。
・動きを減らす設定：3色に分かれた1枚で止める。`,
  code:`// 3つを足すと白になる、赤・緑・青の灯り
const colors = [[.90,.115,.05], [.03,.73,.13], [.02,.105,.77]];
const lights = colors.map((c) => {
  const l = new THREE.SpotLight(new THREE.Color(...c), 2.95, 0, nar ? .98 : .74, .3, 0); // 最後の0＝距離で暗くしない
  l.castShadow = true; scene.add(l, l.target); return l;
});
function place(r, angle){             // r=0 で重なる（影は黒1つ）。r を広げると3色に割れる
  lights.forEach((l, i) => {
    const q = angle + i * Math.PI * 2 / 3;
    l.position.set(-.75 + Math.cos(q) * r * 1.15, 1.75 + Math.sin(q) * r * .62, 5.6);
  });
}`,
});
