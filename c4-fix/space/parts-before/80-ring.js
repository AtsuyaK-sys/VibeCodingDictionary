/* ---------- 上りつづける階段 ---------- 1つの角度からだけ、輪がつながって見える。影は、はじめから本当の形を言っている */
items.push({ id:'ring', name:'上りつづける階段：影だけが、本当のことを言う', en:'The Endless Stair', h:470, wide:true, tags:['3D', 'だまし絵', '視点', '影'],
  desc:'白い階段が輪になっていて、赤い球が<b>上っても上っても、もとの段にもどってきます</b>。でも床の影をよく見ると、輪になっていません。球が最後の段から次の段へ跳ぶ時、球は1段しか動かないのに、影だけが遠くへ飛びます。カメラが回りこむと、階段ははじめから切れていて、両はしの高さも離れていたと分かります。「見方を変えると分かる」ことを伝える見出しや、作品紹介に向きます。',
  recipe:[['時間', '1周17.4秒。1.1秒で切れ目を跳び、9秒まで上る／11.8秒までに93度回りこむ／14秒まで止めて、17秒までにもどる'], ['段の数と高さ', '22段。1段の高さは「3√2 × tan(42度) ÷ 22」＝約0.174。1周で約3.8上がる'], ['つながって見える理由', '上のはしは、下のはしより 手前へ3・右へ3・上へ約3.8 ずれている。このずれが、カメラの向きとぴったり同じなので、重なって見える'], ['レンズ', '620離れた所から、約1度の画角で写す。遠近がほとんど消えるので、ずれがばれない'], ['球', '1段0.36秒。22段目から「見かけの23段目」へ跳び、着いた瞬間に1段目へ移す。画面では同じ場所'], ['光', '左上から強い日ざしを1つ。影の床は黄土色 #e39a2a。影の中は青い空の光'], ['色', '段の上は白、横は青緑、球と切り口は朱色。切り口の朱色は、回りこむまで見えない']],
  reduce:'階段が輪に見える角度の1枚で止めます。床の影は、輪になっていないままです。',
  prompt:`three.js で、輪になって見える階段を赤い球が上りつづけ、影だけが本当の形を言っている、という見本を作ってください。1周17.4秒。
・階段：1×1、厚み0.56の四角い段を22段。向きは 奥へ4・左へ3・手前へ8・右へ6・奥へ1。1段ごとに 3×√2×tan(42度)÷22（約0.174）ずつ上げる。こうすると、最後の段の次の位置が、1段目より 右へ3・手前へ3・上へ約3.8 ずれ、カメラの向きとぴったり重なる。
・色：段の上は白いしっくい、横は青緑、床は黄土色の砂（#e39a2a）が画面の外まで続く。両はしの切り口だけ朱色。白い細い柱5本で支える。
・カメラ：右ななめ45度、見下ろす角度42度。620離れて、約1度の画角で写す（遠近をほとんど消す）。
・球：朱色、つやあり、半径0.29。0.36秒で1段ずつ、小さくはずんで上る。最後の段からは「見かけの次の段」へ跳ばせ、着いた瞬間に1段目へ移す。画面の中では動いて見えないが、影は遠くへ飛ぶ。
・光：左上から強い日ざしを1つ。床に、くっきりした長い影を落とす。影は輪になっていないので、よく見ると切れ目が分かる。
・種明かし：9秒で球が最後の段に着いたら、11.8秒までにカメラを93度回し、少し低くする。階段が切れていて、はしの高さが違うことを見せ、14秒まで止める。17秒までにもどる。
・スマホ：縦長では、階段を上、影を下に置く。
・動きを減らす設定：輪に見える角度の1枚で止める。`,
  code:`// カメラの見下ろす角度 EL と段の数から、1段の高さを決める（ずれは 右へ3・手前へ3）
const EL = 42 * Math.PI / 180, STEPS = 22, SHIFT = 3;
const rise = SHIFT * Math.SQRT2 * Math.tan(EL) / STEPS;   // 約 0.174
// 球：最後の段から「見かけの次の段」へ跳び、着いたら1段目へ移す
if (step === STEPS){
  step = 0;                       // 画面では同じ場所。影だけが遠くへ飛ぶ
}
// 遠近を消すため、とても遠くから、とてもせまい画角で写す
camera.fov = 2 * Math.atan(viewHeight / 2 / 620) * 180 / Math.PI;`,
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const F = film(S, { exposure:1.0, bloom:.03, grade:[1.12, 1.1, .012, .18], aoR:.5, ao:.8, pen:.006, spo:1.2 }), { T, cam } = F, say = caption(S, '#2a1c10');
    // 段の並び。1段ごとに R0 上がる。1周して「見かけの23段目」が、ちょうど1段目に重なる角度が1つだけある
    const EL = 42 * PI / 180, MV = [[0, -1, 4], [-1, 0, 3], [0, 1, 8], [1, 0, 6], [0, -1, 1]], N = 22, R0 = 3 * Math.SQRT2 * Math.tan(EL) / N, TH = .56, H0 = 1.5, P = [[0, 0]]; for (const [x, z, n] of MV) for (let i = 0; i < n; i++){ const p = P[P.length - 1]; P.push([p[0] + x, p[1] + z]); } const top = (i) => H0 + TH + i * R0;
    const VC = new T.Vector3(Math.cos(EL) / Math.SQRT2, Math.sin(EL), Math.cos(EL) / Math.SQRT2);
    const plas = F.mat({ color:'#f4eee2', roughness:.88 }, { col:'{ float n = fb(vWp * 2.6); diffuseColor.rgb *= .90 + .16 * n; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62, .52, .40), smoothstep(.60, .78, fb(vWp * vec3(3., 1.1, 3.) + 9.)) * .22); if (vWn.y < .5) diffuseColor.rgb = vec3(.045, .20, .215) * (.86 + .28 * fb(vWp * 3.)); }', bump:'return vn(p * 20.) + .5 * vn(p * 52.);', amp:.0045 });
    const col = F.mat({ color:'#e9e0d0', roughness:.8 }, { col:'diffuseColor.rgb *= .92 + .14 * fb(vWp * 3.);' });
    // 切り口だけ朱色。だまし絵の角度からは、どちらも見えない
    const cutA = F.mat({ color:'#f4eee2', roughness:.88 }, { col:`diffuseColor.rgb *= .94 + .1 * fb(vWp * 2.6); if (vWn.y < .5) diffuseColor.rgb = vec3(.045, .20, .215) * (.86 + .28 * fb(vWp * 3.)); if (vWn.z < -.7) diffuseColor.rgb = vec3(.78, .10, .035);` }), cutB = F.mat({ color:'#f4eee2', roughness:.88 }, { col:`diffuseColor.rgb *= .94 + .1 * fb(vWp * 2.6); if (vWn.y < .5) diffuseColor.rgb = vec3(.045, .20, .215) * (.86 + .28 * fb(vWp * 3.)); if (vWn.z > .7 && abs(vWp.x) < .462 && vWp.y < ${(H0 + TH - R0 - .02).toFixed(4)}) diffuseColor.rgb = vec3(.78, .10, .035);` });
    const sand = F.mat({ color:'#e39a2a', roughness:.95 }, { col:'{ float n = fb(vWp * .55), f = vn(vWp * 30.); diffuseColor.rgb *= .93 + .10 * n + .07 * f; }', bump:'return vn(p * 26.) + .5 * vn(p * 60.);', amp:.01, fade:900 });
    F.box(sand, 90, .4, 90, 2, -.2, 2, { bevel:0, step:1.2, alb:[.72, .36, .05] });
    for (let i = 0; i < N; i++) F.box(i === N - 1 ? cutA : i === 0 ? cutB : plas, 1, TH, 1, P[i][0], top(i) - TH / 2, P[i][1], { bevel:.018, step:.25, alb:[.5, .55, .52] });
    for (const i of [4, 7, 11, 15, 21]){ const h = top(i) - TH; F.put(col, lathe(T, [[0, 0], [.30, 0], [.30, .10], [.20, .16], [.155, .26], [.135, h - .22], [.19, h - .1], [.27, h - .06], [.27, h], [0, h]], 36, 1, true), F.at(P[i][0], 0, P[i][1])); F.solid(P[i][0], h / 2, P[i][1], .25, h, .25, 0, [.8, .76, .68]); }
    const sd = nar ? [-.75, 1.0, -.30] : [-1, 1.12, .12], sl = Math.hypot(...sd); F.sun([sd[0] / sl * 40 + 2, sd[1] / sl * 40, sd[2] / sl * 40 + 2], [2, 0, 2], '#fff0d2', 7.4, 14, 5, 80, 2048);
    F.build(); F.bake({ spp:256, sky:'return mix(vec3(.95, .84, .66), vec3(.52, .66, .98), clamp(d.y * 1.4, 0., 1.)) * 1.05;' });
    const ballM = F.mat({ color:'#c81a06', roughness:.3, clearcoat:.8, clearcoatRoughness:.12 }, { dyn:.0001 }), RB = .29, ball = new T.Mesh(new T.SphereGeometry(RB, 48, 32), ballM); ball.castShadow = true; ball.receiveShadow = true; F.world.add(ball);
    const DIST = 620, HOP = .36, T0 = 1.1, LOOP = 17.4, VH = nar ? 18.8 : 12.4, C0 = nar ? new T.Vector3(1.6, 2.6, 2.6) : new T.Vector3(1.9, 3.1, 1.6); cam.near = DIST - 60; cam.far = DIST + 80;
    S.frame = (dt, tt) => { const t = tt % LOOP; let q = t < T0 ? -1 : (t - T0) / HOP - 1; q = Math.min(q, N - 1); const i = Math.floor(q), f = q - i, u = clamp(f / .82), idx = i < 0 ? N - 1 : i, a = P[idx], b = P[idx + 1], ya = top(idx), yb = ya + R0, e = q >= N - 1 ? 0 : u; // 22段目から先は、見かけの23段目へ跳ぶ。着いた所は、画面では1段目と同じ位置
      const hop = 4 * e * (1 - e) * .42, sq = 1 - .13 * Math.max(0, 1 - Math.min(e, 1 - e) * 9) * (q >= N - 1 || t < T0 ? 0 : 1); ball.position.set(lerp(a[0], b[0], e), lerp(ya, yb, e) + RB * sq + hop, lerp(a[1], b[1], e)); ball.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); F.sunL.shadow.needsUpdate = true;
      const g = smoother(8.9, 11.8, t) - smoother(14.0, 17.0, t), az = PI / 4 + g * (nar ? 1.3 : 1.62), el = EL - g * .36; cam.fov = 2 * Math.atan(VH * (1 - (nar ? -.32 : .12) * g) / 2 / DIST) * 180 / PI; cam.updateProjectionMatrix(); const ox = C0.x - (nar ? 1.45 : 0) * g, oz = C0.z - (nar ? 1.4 : 0) * g; cam.position.set(ox + Math.cos(el) * Math.sin(az) * DIST, C0.y - g * .7 + Math.sin(el) * DIST, oz + Math.cos(el) * Math.cos(az) * DIST); cam.lookAt(ox, C0.y - g * .7, oz);
      F.render(tt); say(g > .3 ? '階段は、はじめから切れていた' : g > .0 ? (t < 12 ? '回りこんで見る' : 'ここから見ると、またつながる') : t < T0 ? '階段が、輪につながっている' : i < 0 ? '次の段へ' : i < 4 ? '球は1段だけ、影は遠くへ' : '上っても上っても、終わらない'); };
  }, { ...V0, fov:2, fit:.1, cam:[400, 400, 400], target:[0, 0, 0], still:.4, bg:'#dca13a', cls:'mx-d-space-ring', label:'白い階段が輪になり、赤い球が上りつづける。床の影は輪になっておらず、カメラが回りこむと、階段が切れていることが分かる' }); },
});
