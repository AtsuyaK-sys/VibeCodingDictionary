/* ---------- 上りつづける階段 ---------- 1つの角度からだけ、輪がつながって見える。影は、はじめから本当の形を言っている */
items.push({ id:'ring', name:'上りつづける階段：影だけが、本当のことを言う', en:'The Endless Stair', h:470, wide:true, tags:['3D', 'だまし絵', '視点', '影'],
  desc:'白い階段が輪になっていて、ねじ巻き人形が<b>上っても上っても、もとの段にもどってきます</b>。でも、となりに落ちた影を見ると、輪は切れています。人形が最後の段から次の段へ跳ぶ時、人形は1段しか動かないのに、影だけが遠くへ飛びます。飛ぶ前の場所は、地面に白い丸で残します。カメラが回りこむと、階段ははじめから切れていて、両はしの高さも離れていたと分かります。「見方を変えると分かる」ことを伝える見出しや、作品紹介に向きます。種明かしでは、3秒足らずで約90度回りこむので、<b>酔う人がいます</b>。止めるボタンを付けてください。',
  recipe:[['時間', '1周18.4秒。1.2〜2.1秒 切れ目を跳ぶ／3.9秒まで立ち止まり、影のちがいを見せる／10.2秒まで上る／13秒までに回りこむ／15.4秒まで止めて、18.2秒までにもどる'], ['段の数と高さ', '22段。1段の高さは「3√2 × tan(46度) ÷ 22」＝約0.20。1周で約4.4上がる'], ['つながって見える理由', '上のはしは、下のはしより 手前へ3・右へ3・上へ約4.4 ずれている。このずれが、カメラの向きとぴったり同じなので、重なって見える'], ['影の向き', '横長の画面では真横（右）へ、縦長の画面では下へ落とす。階段と影を並べて見くらべられる'], ['構図', '階段・人形・影の全部の角を画面の上の位置に直し、いちばん外の点が入る大きさを計算で決める'], ['レンズ', '620離れた所から、約1度の画角で写す。遠近がほとんど消えるので、ずれがばれない'], ['色', '段の上は白、横は青緑、地面は黄土色、人形は青、切り口は朱色。切り口と、上の段が1段目・2段目に落とす影は、回りこむ間だけ見せる（輪に見える間に、切れ目がばれないように）']],
  reduce:'階段が輪に見える角度の1枚で止めます。となりの影は、輪が切れたままです。',
  prompt:`three.js で、輪になって見える階段をねじ巻き人形が上りつづけ、影だけが本当の形を言っている、という見本を作ってください。1周18.4秒。
・階段：1×1、厚み0.56の四角い段を22段。向きは 奥へ4・左へ3・手前へ8・右へ6・奥へ1。1段ごとに 3×√2×tan(46度)÷22（約0.20）ずつ上げる。こうすると、最後の段の次の位置が、1段目より 右へ3・手前へ3・上へ約4.4 ずれ、カメラの向きとぴったり重なる。
・色：段の上は白いしっくい、横は青緑、段の手前のふちにも青緑の細い帯（段差が読めるように）。地面は黄土色の石だたみ。両はしの切り口だけ朱色。白い柱5本で支える。
・人形：高さ約1.7の木のねじ巻き人形。青い上着、高い帽子、背中の真ちゅうのねじがゆっくり回る。左右にゆれながら、1段0.3秒で上る。
・カメラ：右ななめ45度、見下ろす角度46度。620離れて、約1度の画角で写す（遠近をほとんど消す）。
・光と影（いちばん大事）：強い日ざしを1つ。横長の画面では画面の左から当て、影を階段のすぐ右に並べて落とす。縦長の画面では奥から当て、影を階段の下に落とす。影は、はしまで全部画面に入れる。
・切れ目をかくす：輪に見える角度の間は、1段目と2段目だけ影を受けないようにし、切り口も朱色にしない。カメラが回り始めたら、影と朱色を少しずつもどす。
・跳ぶ所：最後の段で1.2秒待ち、0.9秒かけて「見かけの次の段」へゆっくり跳ぶ。着いた瞬間に1段目へ移す（画面では同じ場所）。影は遠くへ飛ぶ。跳ぶ前の影の場所に白い丸を残し、新しい影まで点線を引く。1.8秒立ち止まって見せる。
・種明かし：10.2秒で最後の段に着いたら、13秒までにカメラを約90度回し、少し低くする。階段が切れていて、はしの高さが違うことを見せ、15.4秒まで止める。18.2秒までにもどる。
・動きを減らす設定：輪に見える角度の1枚で止める。`,
  code:`// カメラの見下ろす角度 EL と段の数から、1段の高さを決める（ずれは 右へ3・手前へ3）
const EL = 46 * Math.PI / 180, STEPS = 22, SHIFT = 3;
const rise = SHIFT * Math.SQRT2 * Math.tan(EL) / STEPS;   // 約 0.20
// 人形：最後の段から「見かけの次の段」へ跳び、着いたら1段目へ移す
if (step === STEPS) step = 0;     // 画面では同じ場所。影だけが遠くへ飛ぶ
// 影の場所：高さ y の点の影は、日ざしの向き（sx, sz）へ y の分だけずれる
const shadowOf = (x, y, z) => [x + sx * y, z + sz * y];
// 遠近を消すため、とても遠くから、とてもせまい画角で写す
camera.fov = 2 * Math.atan(viewHeight / 2 / 620) * 180 / Math.PI;`,
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const F = film(S, { exposure:1.0, bloom:.03, grade:[1.12, 1.1, .012, .18], aoR:.5, ao:.8, pen:.005, spo:1.2 }), { T, cam } = F, say = caption(S, '#2a1c10');
    // 段の並び。1段ごとに R0 上がる。1周して「見かけの23段目」が、ちょうど1段目に重なる角度が1つだけある
    const EL = 46 * PI / 180, MV = [[0, -1, 4], [-1, 0, 3], [0, 1, 8], [1, 0, 6], [0, -1, 1]], N = 22, R0 = 3 * Math.SQRT2 * Math.tan(EL) / N, TH = .56, H0 = 1.5, P = [[0, 0]]; for (const [x, z, n] of MV) for (let i = 0; i < n; i++){ const p = P[P.length - 1]; P.push([p[0] + x, p[1] + z]); } const top = (i) => H0 + TH + i * R0;
    const VC = new T.Vector3(Math.cos(EL) / Math.SQRT2, Math.sin(EL), Math.cos(EL) / Math.SQRT2);
    // uRv：回りこんだ度合い。輪に見える間（0）は、上の段が落とす影と、朱色の切り口を見せない
    const uRv = { uRv:{ value:0 } }, RV = { u:uRv, pars:'uniform float uRv;', shK:'uRv' };
    const plasX = (x) => F.mat({ color:'#f4eee2', roughness:.88 }, { ...x, col:'{ float n = fb(vWp * 2.6); diffuseColor.rgb *= .90 + .16 * n; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .52, .40), smoothstep(.60, .78, fb(vWp * vec3(3., 1.1, 3.) + 9.)) * .22); if (vWn.y < .5) diffuseColor.rgb = vec3(.03, .19, .20) * (.86 + .28 * fb(vWp * 3.)); }', bump:'return vn(p * 20.) + .5 * vn(p * 52.);', amp:.0045 }), plas = plasX(), plas1 = plasX(RV);
    const lipM = F.mat({ color:'#0f6c70', roughness:.7 }), lip1 = F.mat({ color:'#0f6c70', roughness:.7 }, RV), col = F.mat({ color:'#e9e0d0', roughness:.8 }, { col:'diffuseColor.rgb *= .92 + .14 * fb(vWp * 3.);' });
    // 切り口だけ朱色。だまし絵の角度からは、どちらも見えない
    const cutA = F.mat({ color:'#f4eee2', roughness:.88 }, { u:uRv, pars:'uniform float uRv;', col:`diffuseColor.rgb *= .94 + .1 * fb(vWp * 2.6); if (vWn.y < .5) diffuseColor.rgb = vec3(.03, .19, .20) * (.86 + .28 * fb(vWp * 3.)); if (vWn.z < -.7) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .10, .035), uRv);` }), cutB = F.mat({ color:'#f4eee2', roughness:.88 }, { ...RV, col:`diffuseColor.rgb *= .94 + .1 * fb(vWp * 2.6); if (vWn.y < .5) diffuseColor.rgb = vec3(.03, .19, .20) * (.86 + .28 * fb(vWp * 3.)); if (vWn.z > .7 && abs(vWp.x) < .462 && vWp.y < ${(H0 + TH - R0 - .02).toFixed(4)}) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .10, .035), uRv);` });
    // 日ざしの向き。高さ1につき、影が SX・SZ だけずれる。横長では画面の右へ、縦長では画面の下へ
    const [SX, SZ] = nar ? [.62, .20] : [1.02, -1.02], HF = 1.75, shOf = (x, y, z) => new T.Vector2(x + SX * y, z + SZ * y);
    const uC = { uA:{ value:shOf(3, top(N) + .85, 3) }, uB:{ value:shOf(0, top(0) + .85, 0) }, uK:{ value:new T.Vector2() } };
    const sand = F.mat({ color:'#e39a2a', roughness:.92 }, { u:uC, pars:'uniform vec2 uA, uB, uK;', col:`{ vec2 q = vWp.xz; float n = fb(vWp * .45), f = vn(vWp * 26.); vec2 g = q / 2.4 + vec2(step(1., mod(q.y / 2.4, 2.)) * .5, 0.), c = floor(g), e = (.5 - abs(fract(g) - .5)) * 2.4; float jo = smoothstep(.055, .02, min(e.x, e.y)); diffuseColor.rgb *= (.88 + .14 * h2(c)) * (.90 + .16 * n + .06 * f); diffuseColor.rgb *= 1. - .30 * jo;
      // 白墨の跡：飛ぶ前の影の場所と、飛んだ先まで
      float w = .055, r = length(q - uA), an = atan(q.y - uA.y, q.x - uA.x); float ck = smoothstep(w, w * .5, abs(r - 1.45)) * step(an / 6.2832 + .5, uK.x); vec2 d = uB - uA; float L = length(d); d /= L; float s = dot(q - uA, d), v = abs(dot(q - uA, vec2(-d.y, d.x))); ck = max(ck, smoothstep(w, w * .5, v) * step(1.65, s) * step(s, mix(1.65, L - 1.2, uK.x)) * step(.36, fract(s / .62))); float he = L - 1.2 - s; ck = max(ck, smoothstep(w, w * .5, abs(v - he * .75) * .8) * step(0., he) * step(he, .55) * step(.98, uK.x)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.97, .95, .90), ck * uK.y * (.72 + .28 * vn(vWp * 22.))); }`, bump:'return vn(p * 22.) + .4 * vn(p * 60.);', amp:.008, fade:900 });
    F.box(sand, 110, .4, 110, 2, -.2, 2, { bevel:0, step:1.6, alb:[.62, .32, .06] });
    for (let i = 0; i < N; i++) F.box(i === N - 1 ? cutA : i === 0 ? cutB : i === 1 ? plas1 : plas, 1, TH, 1, P[i][0], top(i) - TH / 2, P[i][1], { bevel:.018, step:.25, alb:[.5, .55, .52] });
    // 段の手前のふちの帯。低い段の側に置くと、上りの向きが読める
    for (let i = 0; i < N; i++){ const q = i ? P[i - 1] : [0, 1], dx = q[0] - P[i][0], dz = q[1] - P[i][1]; F.box(i < 2 ? lip1 : lipM, dx ? .10 : 1.004, .02, dx ? 1.004 : .10, P[i][0] + dx * .452, top(i) - .004, P[i][1] + dz * .452, { bevel:.004, step:.5, solid:false }); }
    for (const i of [4, 7, 11, 15, 21]){ const h = top(i) - TH; F.put(col, lathe(T, [[0, 0], [.30, 0], [.30, .10], [.20, .16], [.155, .26], [.135, h - .22], [.19, h - .1], [.27, h - .06], [.27, h], [0, h]], 36, 1, true), F.at(P[i][0], 0, P[i][1])); F.solid(P[i][0], h / 2, P[i][1], .25, h, .25, 0, [.8, .76, .68]); }
    { const l = Math.hypot(SX, 1, SZ); F.sun([-SX / l * 40, 40 / l, -SZ / l * 40], [0, 0, 0], '#ffeccb', 8.2, 9, 5, 80, 2048); }
    F.probe(0, 9, 0); F.probe(0, 9, 0); F.build(); F.bake({ spp:256, sky:'return mix(vec3(.62, .55, .46), vec3(.34, .46, .74), clamp(d.y * 1.4, 0., 1.)) * .86;' });
    // ねじ巻き人形。足もとが原点、前は +z
    const DM = (c, r, k = 0) => F.mat({ color:c, roughness:r, clearcoat:.5, clearcoatRoughness:.2, metalness:k }, { dyn:.0001 }), coat = DM('#1546a8', .42), skin = DM('#f0c79c', .5), navy = DM('#101d3c', .4), bras = DM('#d9a63c', .25, .85), cream = DM('#f3ead6', .5);
    const doll = new T.Group(), body = new T.Group(); doll.add(body); doll.scale.setScalar(1.32); F.world.add(doll); const add = (g, m, x = 0, y = 0, z = 0, to = body) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; to.add(q); return q; };
    add(lathe(T, [[0, .12], [.27, .12], [.285, .15], [.25, .34], [.19, .56], [.165, .66], [.10, .69], [0, .69]], 40, 3, true), coat); add(lathe(T, [[.262, .285], [.276, .285], [.270, .335], [.254, .335]], 40, 1, true), cream); for (const y of [.40, .50, .60]) add(new T.SphereGeometry(.022, 12, 8), bras, 0, y, .262 - y * .13);
    add(new T.SphereGeometry(.155, 32, 24), skin, 0, .815, 0); for (const x of [-.055, .055]) add(new T.SphereGeometry(.021, 12, 8), navy, x, .835, .142); add(new T.SphereGeometry(.026, 12, 8), skin, 0, .80, .158);
    add(lathe(T, [[0, .90], [.17, .90], [.175, .92], [.165, .94], [.150, 1.24], [.165, 1.27], [0, 1.28]], 36, 1, true), navy); add(lathe(T, [[.158, .955], [.170, .955], [.168, 1.0], [.156, 1.0]], 36, 1, true), bras); add(new T.SphereGeometry(.045, 14, 10), cream, 0, 1.31, 0);
    const feet = [-1, 1].map(k => add(F.boxGeo(.15, .11, .25, .04, .2), navy, k * .10, .055, .04, doll)), arms = [-1, 1].map(k => { const g = new T.Group(); g.position.set(k * .195, .62, 0); body.add(g); const a = add(new T.CapsuleGeometry(.05, .22, 6, 14), coat, 0, -.14, 0, g); a.rotation.z = 0; add(new T.SphereGeometry(.052, 14, 10), skin, 0, -.30, 0, g); g.rotation.z = k * .30; return g; });
    const key = new T.Group(); key.position.set(0, .44, -.22); body.add(key); const ks = add(new T.CylinderGeometry(.022, .022, .20, 12), bras, 0, 0, -.08, key); ks.rotation.x = PI / 2; for (const k of [-1, 1]) add(new T.TorusGeometry(.085, .026, 10, 24), bras, k * .10, 0, -.19, key);
    // 構図：段の角・人形の頭・柱の足と、その影の場所を、全部画面の上の位置に直して、ちょうど入る大きさを出す
    const DIST = 620, asp = S.w / S.h, HOP = .3, W0 = 1.2, W1 = 2.1, W2 = 3.9, LOOP = 18.4, pts = []; for (let i = 0; i < N; i++) for (const a of [-.5, .5]) for (const b of [-.5, .5]) for (const y of [top(i) - TH, top(i)]) pts.push([P[i][0] + a, y, P[i][1] + b]); for (const i of [0, 7, 14, 21]) pts.push([P[i][0], top(i) + HF, P[i][1]]); for (const i of [4, 7, 11, 15, 21]) pts.push([P[i][0], 0, P[i][1]]); for (const q of pts.slice()){ const a = shOf(...q); pts.push([a.x, 0, a.y]); }
    const fitAt = (az, el, mt, mb, ms) => { const R = new T.Vector3(Math.cos(az), 0, -Math.sin(az)), U = new T.Vector3(-Math.sin(el) * Math.sin(az), Math.cos(el), -Math.sin(el) * Math.cos(az)), b = [1e9, -1e9, 1e9, -1e9]; for (const [x, y, z] of pts){ const u = x * R.x + z * R.z, v = x * U.x + y * U.y + z * U.z; b[0] = Math.min(b[0], u); b[1] = Math.max(b[1], u); b[2] = Math.min(b[2], v); b[3] = Math.max(b[3], v); } const h = Math.max((b[3] - b[2]) / (1 - mt - mb), (b[1] - b[0]) / asp / (1 - 2 * ms)), cu = (b[0] + b[1]) / 2, cv = (b[2] + b[3]) / 2 + (mt - mb) / 2 * h; return { h, c:R.multiplyScalar(cu).add(U.multiplyScalar(cv)) }; };
    const A0 = PI / 4, A1 = PI / 4 + (nar ? 1.45 : 1.55), E1 = EL - .34; cam.near = DIST - 80; cam.far = DIST + 110; let head = null;
    S.frame = (dt, tt) => { const t = tt % LOOP; let idx, e, idle = 0; // idx：いまの段（0〜21）。e：次の段への進み
      if (t < W1){ idx = N - 1; e = ease.inOutSine(inv(W0, W1, t)); idle = 1; } else if (t < W2){ idx = 0; e = 0; } else { const q = Math.min((t - W2) / HOP, N - 1); idx = Math.floor(q); e = idx >= N - 1 ? 0 : sm(0, .86, q - idx); }
      const a = P[idx], b = P[idx + 1], big = t < W1, ya = top(idx), hop = 4 * e * (1 - e) * (big ? .62 : .16), y = lerp(ya, ya + R0, e) + hop; doll.position.set(lerp(a[0], b[0], e), y, lerp(a[1], b[1], e));
      const dir = Math.atan2(b[0] - a[0], b[1] - a[1]); if (head === null || dt <= 0 || Math.abs(dt) > .2) head = dir; head += Math.atan2(Math.sin(dir - head), Math.cos(dir - head)) * (1 - Math.exp(-Math.max(dt, 0) * 16)); doll.rotation.y = head;
      const walk = e > 0 && e < 1 ? Math.sin(PI * e) : 0, sd = idx % 2 ? 1 : -1; body.rotation.z = walk * sd * .13; body.rotation.x = big ? -.10 * Math.sin(PI * e) : 0; feet.forEach((f, i) => { const k = (i ? 1 : -1) === sd ? walk : big ? walk * .6 : 0; f.position.y = .055 + k * .07; f.rotation.x = -k * .5; }); arms.forEach((g, i) => { g.rotation.x = (i ? 1 : -1) * sd * walk * .7 - (big ? walk * 1.2 : 0); }); key.rotation.z = -tt * TAU * 9 / LOOP; F.sunL.shadow.needsUpdate = true;
      uC.uK.value.set(sm(W1 - .02, W1 + .55, t), t < W1 ? 0 : 1 - sm(4.6, 5.4, t));
      const g = smoother(10.3, 13.0, t) - smoother(15.4, 18.2, t), az = (uRv.uRv.value = sm(.02, .30, g), lerp(A0, A1, g)), el = lerp(EL, E1, g), { h:vh, c:ctr } = fitAt(az, el, nar ? .10 : .08, .035, .035); cam.fov = 2 * Math.atan(vh / 2 / DIST) * 180 / PI; cam.updateProjectionMatrix(); cam.position.set(ctr.x + Math.cos(el) * Math.sin(az) * DIST, ctr.y + Math.sin(el) * DIST, ctr.z + Math.cos(el) * Math.cos(az) * DIST); cam.lookAt(ctr);
      F.render(tt); say(g > .3 ? '階段は、はじめから切れていた' : g > 0 ? (t < 14 ? '回りこんで見る' : 'ここから見ると、またつながる') : t < W0 ? '階段が、輪につながっている' : t < W1 ? '次の段へ、1歩だけ跳ぶ' : t < W2 + .3 ? '人形は1段だけ、影は遠くへ' : '上っても上っても、終わらない'); };
  }, { ...V0, fov:2, fit:.1, cam:[400, 400, 400], target:[0, 0, 0], still:.4, bg:'#dca13a', cls:'mx-d-space-ring', label:'白い階段が輪になり、青いねじ巻き人形が上りつづける。となりに落ちた影は輪になっておらず、カメラが回りこむと、階段が切れていることが分かる' }); },
});
