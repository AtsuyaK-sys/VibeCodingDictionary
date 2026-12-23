/* ---------- 立方体の輪切り（石） ---------- 対角線に直角な7枚の面で切る。切り口は三角 → 六角 → 三角 */
items.push({ name:'石の立方体の輪切り：三角が六角になり、また三角にもどる', en:'Sliced Cube', h:380, wide:true, tags:['3D', '石', '断面', '分解して見せる'],
  desc:'ざらざらした灰色の石の立方体を、<b>角から角へ向かう線に直角</b>に、7か所で切りました。板は間をあけて1列にならび、1枚ずつこちらを向きます。切り口は小さい三角から始まって、大きな三角、角の切れた六角へと変わり、真ん中は正六角形。そこから先は、また三角へもどります。同じ四角い箱でも、切る向きで形が変わります。中身・層・工程を見せる紹介や、分解図に使えます。',
  recipe:[['切り方', '角と角を結ぶ線（対角線）を水平に置いて8等分し、その線に直角な面で切る。ちょうど真ん中の切り口が正六角形'], ['ならべ方', 'こちらを向いた時の幅を1枚ずつ計算し、となりと .3 の間をあけて置く。だから8枚が重ならない'], ['向き', '左の4枚は右の面、右の4枚は左の面をこちらへ向ける。真ん中の2枚は、同じ切り口を本のように開いた形'], ['時間', '1周15秒。0.25〜3秒 端から順に離れる、2.5〜4.9秒 1枚ずつ83度回る（0.1秒ずつずらす）、8.6秒からもどり、10.8〜12.5秒 くっつく'], ['素材', '外の皮は粗さ .86 の灰色＋細かい凹凸。切り口は粗さ .10 にみがいた、紺・水色・白のしま（めのうのような石）'], ['もようの作り方', '場所（x, y, z）から色を計算する。だから、切っても隣の板と模様がつながる'], ['カメラ', '画角22度。閉じている間は近くの少し上から。ひらくと約2倍の距離まで引いて、1列を全部入れる']],
  reduce:'8枚がひらいて、切り口が全部こちらを向いた1枚で止めます。',
  prompt:`three.js で、石の立方体を輪切りにして中身を見せる、博物館の展示のような見本を作ってください。
・形：1辺1.84の立方体を、角と角を結ぶ線（対角線）に直角な7枚の平面で切り、厚さの等しい8枚の板にする。凸の多角形を平面で切る計算で、面と切り口を作る。角は0.008だけ面取りする。
・置き方：対角線を水平にして、レールと平行に置く。立方体は、板を1枚ずつ支える8本の真ちゅうの棒で、宙に持ち上げる。
・模様：色は、もとの立方体の中の場所（x, y, z）からノイズで計算する。中心を外した点からの距離をゆがめて、紺・水色・白の、めのうのようなしまにする。画像は使わない。隣どうしの切り口で模様がつながること。
・素材：外の皮は粗さ .86、くすんだ灰色、細かい凹凸。切り口は粗さ .10 にみがく。
・台：黒い鋼の細長いレール。棒（粗さ .24、金属）はレールの上をすべる。
・光：上に大きな白い四角い灯り、左右に細長い灯り、奥にあたたかい灯り。影の光は左上から1つ。背景は砂色の紙を、床から壁へ丸くつなぐ。
・動き：1周15秒。①0.25秒から、端の板が先に離れ、内側の板が続く ②2.5秒から0.1秒ずつずらして、棒を軸に83度回り、切り口をこちらへ向ける。左の4枚は右の面、右の4枚は左の面を見せる ③3.7秒間止めて見せる ④8.6秒から向きをもどし、10.8秒から真ん中の板から順に、加速してくっつく。
・いちばん大事な所：こちらを向いた時の幅を1枚ずつ測り、その幅＋ .3 の間かくでならべる。板どうしが少しも重ならず、左から「三角・三角・六角・正六角・正六角・六角・三角・三角」と読めること。
・カメラ：画角22度。閉じている時は近くの少し上から、ひらいたら正面へ引いて8枚を全部入れる。
・スマホの幅では、レールを縦の柱にして奥に置き、板を左右交互に2列にならべる。動きを減らす設定では、全部がこちらを向いた1枚で止める。`,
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
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#2b2219'), N = 8, A = .92, D = new T.Vector3(1, 1, 1).normalize(), V = (x, y, z) => new T.Vector3(x, y, z);
    studio(S, ['#b9b1a4', '#6b5f50'], [[0, 7, 1, 9, 5, '#ffffff', 5], [-7, 3, 4, 2, 8, '#fff4e2', 5.5], [6, 1.5, 7, 1.2, 6, '#ffffff', 6], [3, 3, -8, 10, 3, '#ffe2c4', 4]], .012, .8);
    sunAt(S, [-3.5, 9, 4.5], .55, 2.3, '#fff6ea', nar ? 7 : 9.6); const floor = sweep(S, '#c9b596', { pool:[0, 0, nar ? 18 : 15, nar ? .75 : .5], back:-6, r:6, w:90 });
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
      vec3 rock(vec3 p, out float vein){ vec3 q = p + 1.1 * vec3(f3(p * 1.1), f3(p * 1.1 + 9.), f3(p * 1.1 + 21.)); float d = length(q - vec3(1.7, .1, -.5)) * 5.6 + .5 * f3(p * 5.); float b = fract(d), k = floor(d), r = h3(vec3(k, 3., 7.));
        vec3 c1 = vec3(.20, .40, .58), c2 = vec3(.50, .67, .76), c3 = vec3(.012, .045, .16), c4 = vec3(.06, .17, .38); vec3 a = r < .3 ? c1 : r < .55 ? c2 : r < .75 ? c4 : c3; float r2 = h3(vec3(k + 1., 3., 7.)); vec3 e = r2 < .3 ? c1 : r2 < .55 ? c2 : r2 < .75 ? c4 : c3;
        vec3 c = mix(a, e, smoothstep(.55, 1., b)); c *= .9 + .2 * sin(d * 25.) * .7 + .12 * (f3(p * 9.) - .5); vein = 0.; return c; }`,
      color:'float vein; vec3 rk = rock(vP, vein); float sp = f3(vP * 26.); float pit = f3(vP * 9.); vec3 skin = mix(vec3(.20, .20, .19), vec3(.34, .33, .30), smoothstep(.3, .62, pit)) * (.72 + .55 * sp); skin = mix(skin, skin * vec3(1.12, .98, .84), smoothstep(.4, .6, f3(vP * 1.7 + 4.))); diffuseColor.rgb = mix(skin, rk, vCut);', rough:'roughnessFactor = mix(.86, .1, vCut);', normal:'if (vCut < .5){ vec3 e = vec3(.012, 0., 0.); float b0 = f3(vP * 14.); vec3 gr = vec3(f3((vP + e.xyy) * 14.) - b0, f3((vP + e.yxy) * 14.) - b0, f3((vP + e.yyx) * 14.) - b0) / .012; normal = normalize(normal - (viewMatrix * vec4(gr, 0.)).xyz * .022); }', emit:'totalEmissiveRadiance += rk * rk * glow * vCut;' });
    // 台：黒っぽい鋼のレールと、板を1枚ずつ支える真ちゅうの細い棒。スマホでは、奥の柱から棒を出す
    const root = S.group(), slabs = [], lim = A * Math.sqrt(3), CY = nar ? 0 : 1.86, ZB = nar ? -1.75 : 0, brass = S.mat('#c59a55', .24, 1), steel = S.mat('#2b2f30', .38, .75), TURN = 1.45;
    const base = S.box3(nar ? 24 : 34, .16, nar ? .3 : .62, steel, .03, root); base.position.set(0, nar ? 0 : .08, ZB); if (!nar){ const slot = S.box3(33, .012, .07, S.mat('#0b0c0c', .8, 0), 0, root); slot.position.y = .162; slot.castShadow = false; }
    const q0 = new T.Quaternion().setFromUnitVectors(D, V(1, 0, 0)), top = V(0, 1, 0).addScaledVector(D, -D.y).applyQuaternion(q0), q1 = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.atan2(top.z, top.y)).multiply(q0), pinG = new T.CylinderGeometry(.021, .021, 1, 12), collar = new T.CylinderGeometry(.05, .062, .05, 20), v3 = V(0, 0, 0), UPV = V(0, 1, 0);
    for (let i = 0; i < N; i++){ let F = cube(); const a = lerp(-lim, lim, i / N), b = lerp(-lim, lim, (i + 1) / N); if (i < N - 1) F = clip(F, D, b); if (i > 0) F = clip(F, D.clone().negate(), -a); const g = solid(F, .008), p = new T.Group(), m = S.add(g, stone, p); m.quaternion.copy(q1); m.position.x = -(a + b) / 2; root.add(p); const pin = S.add(pinG, brass, root), co = S.add(collar, brass, root); if (nar) co.rotation.x = PI / 2;
      // こちらを向いた時の、左右のはし
      const P = g.attributes.position, sg = i < N / 2 ? -1 : 1; let lo = 9, hi = -9; for (let k = 0; k < P.count; k++){ v3.fromBufferAttribute(P, k).applyQuaternion(q1); const x = Math.sin(TURN) * sg * v3.z + Math.cos(TURN) * (v3.x - (a + b) / 2); lo = Math.min(lo, x); hi = Math.max(hi, x); } slabs.push({ p, pin, co, sg, x:(a + b) / 2, lo, hi, to:0, y:nar ? (i & 1 ? 1.36 : -1.36) : 0 }); }
    // 重ならない置き場所：となり（スマホは同じ列のとなり）との間を、必ずあける
    if (nar){ for (let i = 2; i < N; i += 2) slabs[i].to = slabs[i - 2].to + slabs[i - 2].hi - slabs[i].lo + .24; const C = slabs[6].to + slabs[2].to * .62; for (let i = 1; i < N; i += 2) slabs[i].to = C - slabs[7 - i].to; } else for (let i = 1; i < N; i++) slabs[i].to = slabs[i - 1].to + slabs[i - 1].hi - slabs[i].lo + .3;
    const L0 = Math.min(...slabs.map(q => q.to + q.lo)), L1 = Math.max(...slabs.map(q => q.to + q.hi)); slabs.forEach(q => { q.to -= (L0 + L1) / 2; }); S.row = L1 - L0;
    const half = Math.tan((nar ? 16 : 11) * PI / 180), far = nar ? Math.max((L1 - L0) * 1.17 / 2 / half, 5.9 / 2 / half / S.asp) : (L1 - L0 + .7) / 2 / half / S.asp, look = nar ? V(0, 5.4, 0) : V(0, 1.62, 0), cam0 = nar ? V(1.4, 7, 12.6) : V(0, 3.5, 10.2), cam1 = nar ? V(0, 5.6, far) : V(0, 2.5, far); if (nar){ root.rotation.z = -PI / 2; root.position.y = 5.4; S.cam.setViewOffset(w, h, 0, -h * .035, w, h); } S.cam.fov = nar ? 32 : 22; S.cam.updateProjectionMatrix(); const LOOP = 15, E3 = ease.inOutCubic;
    S.frame = (dt, t) => { const u = mod(t, LOOP); let op = 0, turn = 0; slabs.forEach((q, i) => { const k = i - (N - 1) / 2, ord = (N / 2 - Math.abs(k) - .5) / (N / 2 - 1), a = .25 + ord * .7, b = 10.8 + (1 - ord) * .7;      // ひらくのは端から、とじるのは真ん中から
        const o = E3(inv(a, a + 2, u)) - ease.inQuad(inv(b, b + 1, u)), r = E3(inv(2.5 + i * .1, 4.2 + i * .1, u)) - E3(inv(8.6 + i * .1, 10.2 + i * .1, u)); op += o / N; turn += r / N; const x = lerp(q.x, q.to, o), y = q.y * o; q.p.position.set(x, CY + y, 0); q.p.rotation.y = q.sg * r * TURN;
        if (nar){ v3.set(0, y, -ZB); q.pin.position.set(x, y / 2, ZB / 2); q.pin.scale.y = v3.length(); q.pin.quaternion.setFromUnitVectors(UPV, v3.normalize()); q.co.position.set(x, 0, ZB + .17); } else { q.pin.position.set(x, (CY + .16) / 2, 0); q.pin.scale.y = CY - .16; q.co.position.set(x, .185, 0); } });
      U.glow.value = .02 + turn * .1; if (nar) base.scale.x = (slabs[7].p.position.x - slabs[0].p.position.x + .9) / 24; if (!nar) root.rotation.y = -.3 * (1 - op); S.cam.position.lerpVectors(cam0, cam1, op); S.cam.lookAt(look); floor.userData.U.blob.value.set(0, 0, 1.2 + 5 * op, nar ? 0 : .3);
      say(turn > .93 ? (nar ? '切り口は三角、六角、三角' : '切り口は、三角から六角になり、また三角へ') : turn > .02 ? (u < 7 ? '1枚ずつ、こちらを向く' : '1枚ずつ、向きをもどす') : op > .985 ? '7か所で切った、8枚の板' : op > .01 ? (u < 7 ? '端から順に、すべって離れる' : '真ん中から順に、くっつく') : nar ? '角で立つ、石の立方体' : '角と角を結ぶ線を、水平にした立方体'); };
  }, { cam:[0, 3.7, 10.2], target:[0, 1.8, 0], fov:22, orbit:false, bg:'#c9b596', still:5.8, label:'灰色の石の立方体が8枚に分かれ、1枚ずつ向きを変えて、三角と六角の、青いしま模様の切り口を見せる' }) });
