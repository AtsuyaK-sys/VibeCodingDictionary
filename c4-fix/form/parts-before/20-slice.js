/* ---------- 立方体の輪切り（石） ---------- 対角線に直角な7枚の面で切る。切り口は三角 → 六角 → 三角 */
items.push({ name:'石の立方体の輪切り：三角が六角になり、また三角にもどる', en:'Sliced Cube', h:420, wide:true, tags:['3D', '石', '断面', '分解して見せる'],
  desc:'ざらざらした灰色の石の立方体を、<b>角から角へ向かう線に直角</b>に、7か所で切りました。板は端から順にすべって離れ、1枚ずつこちらを向きます。外からは分からない、しま模様の中身が見えます。切り口の形は、三角、六角、また三角。同じ四角い箱でも、切る向きで形が変わります。中身・層・工程を見せる紹介や、分解図に使えます。',
  recipe:[['切り方', '角と角を結ぶ線（対角線）を8等分し、その線に直角な面で切る。ちょうど真ん中の切り口が正六角形'], ['時間', '1周15秒。0.25〜2.8秒 端から順に離れる、2.3〜4.9秒 1枚ずつ65度回る（0.13秒ずつずらす）、8.3秒からもどり、10.6〜12.2秒 真ん中から順にくっつく'], ['素材', '外の皮は粗さ .86 の灰色＋細かい凹凸。切り口は粗さ .10 にみがいた、桃色・クリーム・さび色のしまと白い筋'], ['もようの作り方', '場所（x, y, z）から色を計算する。だから、切っても隣の板と模様がつながる'], ['台', '黒い鋼のレールに、太さ約4cm相当の真ちゅうの棒が8本。板は棒を軸に回る'], ['カメラ', '画角22度。閉じている間は少し上から、ひらくと正面の低い位置へ下がる']],
  reduce:'8枚がひらいて、切り口が全部こちらを向いた1枚で止めます。',
  prompt:`three.js で、石の立方体を輪切りにして中身を見せる、博物館の展示のような見本を作ってください。
・形：1辺1.84の立方体を、角と角を結ぶ線に直角な7枚の平面で切り、厚さの等しい8枚の板にする。凸の多角形を平面で切る計算で、面と切り口を作る。角は0.008だけ面取りする。
・模様：色は、もとの立方体の中の場所（x, y, z）からノイズで計算する。中心を外した点からの距離をゆがめて、桃色・クリーム・さび色のしまにし、白い細い筋を足す。画像は使わない。隣どうしの切り口で模様がつながること。
・素材：外の皮は粗さ .86、くすんだ灰色、細かい凹凸。切り口は粗さ .10 にみがく。
・台：黒い鋼の細長いレール。板は1枚ずつ真ちゅうの細い棒（粗さ .24、金属）で支え、棒はレールの上をすべる。立方体は角を下にして立つ。
・光：上に大きな白い四角い灯り、左右に細長い灯り、奥にあたたかい灯り。影の光は左上から1つ。背景は青みの灰色 #a9b9b8 の紙を、床から壁へ丸くつなぐ。
・動き：1周15秒。①0.25秒から、端の板が先に離れ、内側の板が続く（1枚1.7秒、ゆっくり動き出してゆっくり止まる）②2.3秒から左の板から順に0.13秒ずつずらして、棒を軸に65度回り、切り口をこちらへ向ける ③3.4秒間止めて見せる ④8.3秒から向きをもどし、10.6秒から真ん中の板から順に、加速してくっつく。
・間かくは、真ん中を広く、端をせまくする。六角の切り口がいちばんよく見えるように。
・カメラ：画角22度。閉じている時は少し上から、ひらいたら正面の低い位置へ下がって全体を入れる。
・スマホの幅では、レールを左の壁に立て、板を上下にならべる。動きを減らす設定では、全部がこちらを向いた1枚で止める。`,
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
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#20302f'), N = 8, A = .92, D = new T.Vector3(1, 1, 1).normalize(), V = (x, y, z) => new T.Vector3(x, y, z);
    studio(S, ['#9fb0b1', '#4e5c5c'], [[0, 7, 1, 9, 5, '#ffffff', 5], [-7, 3, 4, 2, 8, '#fff4e2', 5.5], [6, 1.5, 7, 1.2, 6, '#ffffff', 6], [3, 3, -8, 10, 3, '#ffe2c4', 4]], .012, .8);
    sunAt(S, [-3.5, 9, 4.5], .55, 2.2, '#fff6ea', 5); const floor = sweep(S, '#a9b9b8', { pool:[0, 0, nar ? 16 : 11, nar ? .7 : .42], back:-6, r:6 });
    // 凸の立体を平面で切る。面ごとの頂点の輪（外から見て左回り）を持つ
    const cube = () => { const F = []; for (let k = 0; k < 3; k++) for (const s of [-1, 1]){ const u = (k + 1) % 3, v = (k + 2) % 3, L = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const q = [0, 0, 0]; q[k] = s * A; q[u] = a * A; q[v] = b * A; return V(...q); }); if (s < 0) L.reverse(); F.push({ L, n:V(k === 0 ? s : 0, k === 1 ? s : 0, k === 2 ? s : 0), cut:0 }); } return F; };
    const clip = (F, n, c) => { const out = [], rim = []; for (const f of F){ const L = []; for (let i = 0; i < f.L.length; i++){ const a = f.L[i], b = f.L[(i + 1) % f.L.length], da = a.dot(n) - c, db = b.dot(n) - c; if (da <= 1e-7) L.push(a); if (da * db < -1e-14){ const p = a.clone().lerp(b, da / (da - db)); L.push(p); rim.push(p); } else if (Math.abs(da) <= 1e-7) rim.push(a); } if (L.length > 2) out.push({ ...f, L }); }
      const U = []; for (const p of rim) if (!U.some(q => q.distanceTo(p) < 1e-5)) U.push(p); if (U.length > 2){ const m = U.reduce((a, b) => a.add(b), V(0, 0, 0)).divideScalar(U.length), x = U[0].clone().sub(m).normalize(), y = n.clone().cross(x); U.sort((p, q) => Math.atan2(p.clone().sub(m).dot(y), p.clone().sub(m).dot(x)) - Math.atan2(q.clone().sub(m).dot(y), q.clone().sub(m).dot(x))); out.push({ L:U, n:n.clone(), cut:1 }); } return out; };
    // 角を細く面取りした形にする
    const solid = (F, b) => { const P = [], NN = [], C = [], tri = (a, q, r, n, c) => { const m = q.clone().sub(a).cross(r.clone().sub(a)); if (m.dot(n) < 0) [q, r] = [r, q]; for (const p of [a, q, r]){ P.push(p.x, p.y, p.z); NN.push(n.x, n.y, n.z); C.push(c); } }, key = (p) => p.toArray().map(v => Math.round(v * 1e4)).join(), E = new Map(), W = new Map();
      for (const f of F){ const n = f.L.length, I = f.L.map((p, i) => { const e1 = p.clone().sub(f.L[(i + n - 1) % n]).normalize(), e2 = f.L[(i + 1) % n].clone().sub(p).normalize(), n1 = f.n.clone().cross(e1), n2 = f.n.clone().cross(e2), k = 1 + n1.dot(n2); return p.clone().addScaledVector(n1.add(n2), b / Math.max(k, .3)); });
        for (let i = 1; i < n - 1; i++) tri(I[0], I[i], I[i + 1], f.n, f.cut); f.L.forEach((p, i) => { const q = f.L[(i + 1) % n], k = [key(p), key(q)].sort().join('|'); if (!E.has(k)) E.set(k, []); E.get(k).push([key(p) < key(q) ? [I[i], I[(i + 1) % n]] : [I[(i + 1) % n], I[i]], f.n]); const kv = key(p); if (!W.has(kv)) W.set(kv, []); W.get(kv).push([I[i], f.n]); }); }
      for (const [, e] of E) if (e.length === 2){ const n = e[0][1].clone().add(e[1][1]).normalize(); tri(e[0][0][0], e[0][0][1], e[1][0][1], n, 1); tri(e[0][0][0], e[1][0][1], e[1][0][0], n, 1); }
      for (const [, v] of W) if (v.length > 2){ const n = v.reduce((a, q) => a.add(q[1]), V(0, 0, 0)).normalize(); for (let i = 1; i < v.length - 1; i++) tri(v[0][0], v[i][0], v[i + 1][0], n, 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); g.setAttribute('cut', new T.Float32BufferAttribute(C, 1)); return g; };
    const U = { glow:{ value:0 } };
    const stone = hook(T, new T.MeshPhysicalMaterial({ color:'#fff', roughness:.5, clearcoat:.0 }), { U, vert:'attribute float cut; varying float vCut; varying vec3 vP;', move:'vCut = cut; vP = position;', frag:`varying float vCut; varying vec3 vP; uniform float glow;
      float h3(vec3 p){ p = fract(p * vec3(.3183099, .3678794, .2718282) + vec3(.1, .37, .71)); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float f3(vec3 p){ return n3(p) * .5 + n3(p * 2.03 + 3.) * .25 + n3(p * 4.1 + 7.) * .125 + n3(p * 8.3) * .0625; }
      vec3 rock(vec3 p, out float vein){ vec3 q = p + 1.1 * vec3(f3(p * 1.1), f3(p * 1.1 + 9.), f3(p * 1.1 + 21.)); float d = length(q - vec3(1.7, .1, -.5)) * 3.1 + .35 * f3(p * 5.); float b = fract(d), k = floor(d), r = h3(vec3(k, 3., 7.));
        vec3 c1 = vec3(.86, .60, .47), c2 = vec3(.93, .84, .73), c3 = vec3(.52, .17, .10), c4 = vec3(.80, .40, .27); vec3 a = r < .3 ? c1 : r < .55 ? c2 : r < .75 ? c4 : c3; float r2 = h3(vec3(k + 1., 3., 7.)); vec3 e = r2 < .3 ? c1 : r2 < .55 ? c2 : r2 < .75 ? c4 : c3;
        vec3 c = mix(a, e, smoothstep(.55, 1., b)); c *= .9 + .2 * sin(d * 34.) * .5 + .12 * (f3(p * 9.) - .5); vein = smoothstep(.035, .0, abs(f3(p * 1.6 + 5.) - .47)); c = mix(c, vec3(.95, .92, .86), vein * .75); return c; }`,
      color:'float vein; vec3 rk = rock(vP, vein); float sp = f3(vP * 26.); float pit = f3(vP * 9.); vec3 skin = mix(vec3(.20, .20, .19), vec3(.34, .33, .30), smoothstep(.3, .62, pit)) * (.72 + .55 * sp); skin = mix(skin, skin * vec3(1.12, .98, .84), smoothstep(.4, .6, f3(vP * 1.7 + 4.))); diffuseColor.rgb = mix(skin, rk, vCut);', rough:'roughnessFactor = mix(.86, .1, vCut);', normal:'if (vCut < .5){ vec3 e = vec3(.012, 0., 0.); float b0 = f3(vP * 14.); vec3 gr = vec3(f3((vP + e.xyy) * 14.) - b0, f3((vP + e.yxy) * 14.) - b0, f3((vP + e.yyx) * 14.) - b0) / .012; normal = normalize(normal - (viewMatrix * vec4(gr, 0.)).xyz * .022); }', emit:'totalEmissiveRadiance += rk * rk * glow * vCut * vec3(1., .82, .62);' });
    // 台：黒っぽい鋼のレールと、板を1枚ずつ支える真ちゅうの細い棒
    const root = S.group(), slabs = [], lim = A * Math.sqrt(3), CY = 2.02, brass = S.mat('#c59a55', .24, 1), XO = [.87, 2.24, 3.2, 3.86], TH = 2 * lim / N;
    const base = S.box3(nar ? 7 : 9, .16, .62, S.mat('#2b2f30', .38, .75), .03, root); base.position.y = .08; const slot = S.box3(nar ? 6.8 : 8.8, .012, .07, S.mat('#0b0c0c', .8, 0), 0, root); slot.position.y = .162; slot.castShadow = false;
    const q0 = new T.Quaternion().setFromUnitVectors(D, V(1, 0, 0)), top = V(0, 1, 0).addScaledVector(D, -D.y).applyQuaternion(q0), q1 = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.atan2(top.z, top.y)).multiply(q0), pinG = new T.CylinderGeometry(.021, .021, CY - .16, 12), collar = new T.CylinderGeometry(.05, .062, .05, 20);
    for (let i = 0; i < N; i++){ let F = cube(); const a = lerp(-lim, lim, i / N), b = lerp(-lim, lim, (i + 1) / N); if (i < N - 1) F = clip(F, D, b); if (i > 0) F = clip(F, D.clone().negate(), -a); const g = solid(F, .008), p = new T.Group(), m = S.add(g, stone, p); m.quaternion.copy(q1); m.position.x = -(a + b) / 2; m.position.y = CY; const pin = S.add(pinG, brass, p); pin.position.y = .16 + (CY - .16) / 2; const co = S.add(collar, brass, p); co.position.y = .185; root.add(p); p.userData.x = (a + b) / 2; slabs.push(p); }
    const cam0 = S.cam.position.clone(), cam1 = nar ? V(0, 4.3, 14) : V(0, 2.5, 11.5), look = nar ? V(0, 4, 0) : V(0, 1.8, 0); if (nar){ root.rotation.z = -PI / 2; root.position.set(-1.72, 4, 0); S.cam.fov = 32; S.cam.setViewOffset(w, h, 0, -h * .055, w, h); cam0.set(1.4, 5.2, 13.4); S.cam.updateProjectionMatrix(); }  const LOOP = 15, E3 = ease.inOutCubic;
    S.frame = (dt, t) => { const u = mod(t, LOOP); let op = 0, turn = 0; slabs.forEach((p, i) => { const k = i - (N - 1) / 2, ord = (N / 2 - Math.abs(k) - .5) / (N / 2 - 1), a = .25 + ord * .8, b = 10.6 + (1 - ord) * .75;      // ひらくのは端から、とじるのは真ん中から
        const o = E3(inv(a, a + 1.7, u)) - ease.inQuad(inv(b, b + .85, u)), r = E3(inv(2.3 + i * .13, 4 + i * .13, u)) - E3(inv(8.3 + i * .13, 10 + i * .13, u)); op += o / N; turn += r / N; p.position.x = lerp(p.userData.x, Math.sign(k) * XO[Math.abs(k) - .5] * (nar ? .8 : 1), o); p.rotation.y = -r * 1.13; });
      U.glow.value = .02 + turn * .13; if (!nar) root.rotation.y = -.3 * (1 - op); S.cam.position.lerpVectors(cam0, cam1, op); S.cam.lookAt(look); floor.userData.U.blob.value.set(0, 0, 1.2 + 2.4 * op, nar ? 0 : .35);
      say(turn > .93 ? '切り口は三角、六角、三角' : turn > .02 ? (u < 7 ? '1枚ずつ、こちらを向く' : '1枚ずつ、向きをもどす') : op > .985 ? '7か所で切った、8枚の板' : op > .01 ? (u < 7 ? '端から順に、すべって離れる' : '真ん中から順に、くっつく') : '角で立つ、石の立方体'); };
  }, { cam:[0, 3.7, 10.2], target:[0, 1.8, 0], fov:22, orbit:false, bg:'#a9b9b8', still:5.8, label:'灰色の石の立方体が8枚に分かれ、1枚ずつ向きを変えて、しま模様の切り口を見せる' }) });
