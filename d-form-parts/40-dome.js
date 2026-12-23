/* ---------- 切り込みの板がドームになる（真ちゅう） ---------- 三角の板が、角でつながったまま回る。中心ほど大きく回し、面積を増やす */
items.push({ name:'切り込みの板がドームになる：のばさず、回して広げる', en:'Auxetic Dome', h:440, wide:true, tags:['3D', '真ちゅう', '切り込み', '広がる', '影'],
  desc:'切り込みを入れた真ちゅうの丸い板が、半球のドームにふくらみます。<b>金属は少しものびていません</b>。三角の板が、角でつながったまま回り、間にすき間がひらくので、面積だけが増えます。金色の三角と銅色の三角は、逆向きに回ります。真ん中ほど大きく回り、ふちの三角は回りません。ひらいたすき間を通った日ざしが、床の影の中に散らばります。平らな物から器や屋根を作る説明や、少しの力で大きく広がる仕組みの紹介に使えます。',
  recipe:[['ひらき方', '真ん中は長さが2倍、ふちは1倍（回らない）。その間は 2 ÷（1＋距離²）倍。ふちの輪の大きさは変わらない'], ['三角の回る角度', '真ん中で60度。となり合う三角は、逆向きに回る。向きのちがいが見えるように、金色と銅色に塗り分ける'], ['時間', '1周16秒。0.4〜4.2秒 ふくらむ、その途中の2.2〜3.1秒は少し近よって、三角が回る所を大きく見せる。6.2〜8.6秒 カメラが上へ回る、10.6〜14.2秒 平らにもどる'], ['素材', '真ちゅう #dda74e と銅 #a5552f、金属1、粗さ .30。上のふちだけ細く面取りし、角ごとに小さなびょう'], ['光と影', '左うしろの高さ約40度から、あたたかい日ざし1つ #ffdca8。影のふちはほとんどぼかさない。床 #3e7472 は青緑で、金色を引き立てる'], ['カメラ', '画角25度。ふくらむ途中で約0.85倍（スマホは約0.9倍）の距離まで近より（ふちの輪も、画面の中に残す）、離れながら21度まで下がって盛り上がりを見せ、58度へ上がって真ん中のすき間を見せる']],
  reduce:'ふくらみきって、床の影にすき間の模様が出ている1枚で止めます。',
  prompt:`three.js で、切り込みを入れた真ちゅうの丸い板が、のびずに半球のドームへふくらむ見本を作ってください。
・しくみ：板は同じ大きさの正三角形（中心から外まで6枚ぶん。小さすぎると、回っているのが見えない）。となりどうしは角でつながり、交互に逆向きに回る。回る角度が大きいほど、間に三つまたの星の形のすき間がひらき、面積が増える。三角の大きさは変えない。
・ひらく量：中心からの距離 r（ふちを1とする）の所の長さを (2 ÷ (1 + r²))^s 倍にする。s は 0（平ら）から 1（半球）。回す角度 = 60度 − acos(倍率 ÷ 2)。高さは、この倍率でのびた面がゆがまずに曲がるように、中心から外へ足し算で求める。ふちの大きさは変わらない。
・角どうしのわずかなずれは、2つの角の真ん中へ寄せて必ずつなぐ。つなぎ目に小さな金色のびょうを置く。InstancedMesh で描く。
・色分け：上向きの三角は真ちゅう #dda74e、下向きは銅 #a5552f。逆向きに回るのが、ひと目で分かる。平らな時も、三角の間に細い暗い切れ目が見えるよう、三角を2.5％小さくする。
・素材：金属1、粗さ .30。厚みを付け、上のふちを細く面取り。まわりを、みがいた真ちゅうの輪で押さえる。
・光：左うしろ、高さ約40度からあたたかい日ざしを1つ（#ffdca8）。影のふちははっきりさせ、床の影の中に光の粒が散るのを見せる。写り込みは左上に大きな灯り、右に細い青白い灯り。
・床：青緑 #3e7472。明るい所はドームのまわりだけにし、奥へ行くほど暗く。
・動き：1周16秒。0.4〜4.2秒でゆっくりふくらむ。途中の2.2〜3.1秒は、カメラが約0.85倍の距離まで近よって、三角が回る所を大きく見せる（ふちの輪は、画面の外へ切らない） → 離れて全体を2秒見せる → カメラが上へ回って、真ん中の大きなすき間を見せる → 10.6〜14.2秒で平らにもどる。
・カメラ：画角25度。ふくらむ間は低く、そのあと高く。右に影が入るよう、ドームは少し左に置く。金属の板に灯りがまともに写って白く飛ぶ所は、明るさの上をおさえて、金色を残す。
・スマホの幅では三角を5枚ぶんに減らし、全体を入れる。動きを減らす設定では、ふくらんで影が出ている1枚で止める。`,
  code:`// 中心からの距離 r（0〜1）で、のばす倍率と回す角度が決まる
const scale = Math.pow(2 / (1 + r * r), s);             // s：0 平ら 〜 1 半球
const turn  = Math.PI / 3 - Math.acos(scale / 2);       // 0〜60度
triangles.forEach(t => {
  t.angle = (t.up ? 1 : -1) * turn;                     // となりと逆に回す
  t.position = onDome(t.r * scale, height(t.r, s));     // 大きさは変えない
});`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#fff0d6'), RD = 2.05, NA = nar ? 5 : 6, a = RD / NA, R3 = Math.sqrt(3);
    studio(S, ['#d9e0e6', '#b8a890'], [[-6, 5, -3, 5, 4, '#ffe9c4', 12], [6, 4, 4, 3, 6, '#dfeaff', 5], [0, 8, 2, 7, 2, '#ffffff', 5], [-4, 2, 8, 4, 3, '#fff0dc', 4]], .02, .5);
    sunAt(S, [-7.2, 6.6, -3.6], .022, 5.6, '#ffdca8', 4.6); veil(S, 'linear-gradient(180deg, rgba(8,30,28,.58), rgba(8,30,28,0) 27%)'); const floor = sweep(S, '#3e7472', { pool:nar ? [1, .4, 13, .5] : [1, .4, 8, .3], back:-9, r:6, taps:32, env:.55 });
    // 3つの角の板。角を少し落とし、上のふちを面取りする
    const plate = (() => { const P = [], N = [], c = .035, C = [0, 1, 2].map(k => k * TAU / 3 + PI / 2), ring = (sc, y) => { const L = []; for (let k = 0; k < 3; k++){ const p = [Math.cos(C[k]) / R3 * sc, Math.sin(C[k]) / R3 * sc], q = [Math.cos(C[(k + 1) % 3]) / R3 * sc, Math.sin(C[(k + 1) % 3]) / R3 * sc]; L.push([lerp(p[0], q[0], c), y, -lerp(p[1], q[1], c)], [lerp(q[0], p[0], c), y, -lerp(q[1], p[1], c)]); } return L; }, tri = (A, B, D) => { const u = B.map((v, i) => v - A[i]), v = D.map((q, i) => q - A[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); P.push(...A, ...B, ...D); for (let i = 0; i < 3; i++) N.push(...n.map(q => q / l)); };
      const t = ring(.915, .5), m = ring(.975, .3), b = ring(.975, -.5); for (let i = 1; i < 5; i++){ tri(t[0], t[i], t[i + 1]); tri(b[0], b[i + 1], b[i]); } for (const [U, V] of [[t, m], [m, b]]) for (let i = 0; i < 6; i++){ const j = (i + 1) % 6; tri(U[i], V[i], V[j]); tri(U[i], V[j], U[j]); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g; })();
    // 三角の並び。上向き A と下向き B。A の角と、となりの B の角が、ちょうつがいになる
    const tris = [], id = new Map(), LIM = 1.0; for (let j = -NA * 2; j <= NA * 2; j++) for (let i = -NA * 3; i <= NA * 3; i++) for (let k = 0; k < 2; k++){ const x = (i + j / 2 + (k ? 1 : .5)) * a, y = (j * R3 / 2 + (k ? R3 / 3 : R3 / 6)) * a, r = Math.hypot(x, y) / RD; if (r < LIM){ id.set(i + ',' + j + ',' + k, tris.length); tris.push({ i, j, k, x, y, r, f:Math.atan2(y, x), p:[new T.Vector3(), new T.Vector3(), new T.Vector3()], n:new T.Vector3() }); } }
    // A(i,j) の角0:上(i,j+1) 角1:左下(i,j) 角2:右下(i+1,j)。B(i,j) の角0:下(i+1,j) 角1:右上(i+1,j+1) 角2:左上(i,j+1)
    const link = []; for (const t of tris) if (!t.k){ const L = [[0, t.i - 1, t.j, 1], [1, t.i - 1, t.j - 1 + 0, 1], [2, t.i, t.j, 0]]; t.L = L; }
    const TB = 160, zt = new Float32Array(TB + 1), rt = new Float32Array(TB + 1), lt = new Float32Array(TB + 1);
    const c0 = new T.Vector3(), er = new T.Vector3(), ef = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), M = new T.Matrix4();
    const brass = hook(T, new T.MeshPhysicalMaterial({ color:'#ffffff', metalness:1, roughness:.3 }), { taps:20, out:'{ float l = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)); if (l > .8) outgoingLight *= (.8 + .55 * (1. - exp(-(l - .8) / .9))) / l; }' }) /* 灯りがまともに写る板が、白く飛ばないように、明るい所だけおさえる */;
    const mesh = new T.InstancedMesh(plate, brass, tris.length); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; { const cA = new T.Color('#dda74e'), cB = new T.Color('#a5552f'); tris.forEach((t, n) => mesh.setColorAt(n, t.k ? cB : cA)); } const root = S.group(); root.position.y = .16; root.add(mesh);
    let sgn = 1, off = 0; const TH = .044;
    const shape = (s) => { let z = 0; for (let i = 0; i <= TB; i++){ const q = i / TB, l = Math.pow(2 / (1 + q * q), s), g = 1 - 2 * s * q * q / (1 + q * q); lt[i] = l; rt[i] = l * q; if (i){ const qm = (i - .5) / TB, lm = Math.pow(2 / (1 + qm * qm), s), gm = 1 - 2 * s * qm * qm / (1 + qm * qm); z -= lm * Math.sqrt(Math.max(0, 1 - gm * gm)) / TB; } zt[i] = z; } const z0 = -z;
      for (const t of tris){ let l = 1, r = t.r, z = 0, sl = 0; if (r < 1){ const u = r * TB, i = Math.min(TB - 1, Math.floor(u)), f = u - i; l = lerp(lt[i], lt[i + 1], f); z = lerp(zt[i], zt[i + 1], f) + z0; const g = 1 - 2 * s * r * r / (1 + r * r); sl = Math.sqrt(Math.max(0, 1 - g * g)); }
        const cf = Math.cos(t.f), sf = Math.sin(t.f), co = Math.sqrt(Math.max(0, 1 - sl * sl)); c0.set(l * r * cf * RD, z * RD, -l * r * sf * RD); er.set(cf * co, -sl, -sf * co); ef.set(-sf, 0, -cf); t.n.set(cf * sl, co, -sf * sl); X.copy(er).multiplyScalar(cf).addScaledVector(ef, -sf); Y.copy(er).multiplyScalar(sf).addScaledVector(ef, cf);
        const th = (PI / 3 - Math.acos(clamp(l / 2, 0, 1))) * (t.k ? -1 : 1) * sgn; for (let k = 0; k < 3; k++){ const al = PI / 2 + k * TAU / 3 + (t.k ? PI : 0) + th; t.p[k].copy(c0).addScaledVector(X, Math.cos(al) * a / R3).addScaledVector(Y, Math.sin(al) * a / R3); } } };
    // どの角どうしがつながるかを、形から確かめて決める（近い角を探す）
    const pair = []; { shape(.6); let best = 1e9; for (const sg of [1, -1]){ sgn = sg; shape(1); const L = []; let e = 0; for (const t of tris) if (!t.k && t.r < 1.1){ for (let k = 0; k < 3; k++){ let m = 1e9, w2 = null; for (let dj = -1; dj <= 1; dj++) for (let di = -2; di <= 2; di++){ const u = id.get((t.i + di) + ',' + (t.j + dj) + ',1'); if (u === undefined) continue; for (let q = 0; q < 3; q++){ const d = t.p[k].distanceTo(tris[u].p[q]); if (d < m){ m = d; w2 = [t, k, tris[u], q]; } } } if (w2){ L.push(w2); if (t.r < .9) e = Math.max(e, m); } } } if (e < best){ best = e; pair.length = 0; pair.push(...L); off = sg; } } sgn = off; S.err = best / a; }
    const put = (s) => { shape(s); for (const [t, k, u, q] of pair){ if (t.p[k].distanceTo(u.p[q]) > a * .5) continue; t.p[k].add(u.p[q]).multiplyScalar(.5); u.p[q].copy(t.p[k]); }
      tris.forEach((t, n) => { const [p0, p1, p2] = t.p; c0.copy(p0).add(p1).add(p2).divideScalar(3); Y.copy(p0).sub(c0); const ly = Y.length(); Y.divideScalar(ly); X.copy(p2).sub(p1); const lx = X.length(); Z.copy(X).cross(Y).normalize(); X.copy(Y).cross(Z); M.makeBasis(X.multiplyScalar(lx), Z.multiplyScalar(TH), Y.multiplyScalar(-ly * R3)); M.setPosition(c0); mesh.setMatrixAt(n, M); }); mesh.instanceMatrix.needsUpdate = true; pair.forEach(([t, k, u, q], n) => rivet.setMatrixAt(n, M.compose(t.p[k], Q, SV))); rivet.instanceMatrix.needsUpdate = true; };
    // ちょうつがい：角と角が重なる所に、小さなびょうを置く
    const rivet = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), S.mat('#f0c878', .2, 1), pair.length); rivet.castShadow = true; rivet.frustumCulled = false; root.add(rivet); const Q = new T.Quaternion(), SV = new T.Vector3(.034, .034, .034);
    // 板のふちを押さえる輪
    const rg = (() => { const L = [[1.0, -.0], [1.0, .03], [1.008, .042], [1.075, .042], [1.09, .028], [1.09, -.05], [1.0, -.05], [1.0, -.0]].map(q => new T.Vector2(q[0] * RD, q[1])); return new T.LatheGeometry(L, 128); })(); const ring = S.add(rg, hook(T, new T.MeshPhysicalMaterial({ color:'#c98f3f', metalness:1, roughness:.22, side:T.DoubleSide }), {}), root); root.position.y = .06; const lip = new T.Mesh(new T.RingGeometry(.84 * RD, 1.01 * RD, 128), S.mat('#a97a35', .34, 1)); lip.rotation.x = -PI / 2; lip.position.y = -.03; lip.receiveShadow = true; root.add(lip);
    let was = -1; const LOOP = 16, tx = nar ? .46 : .7; if (nar) S.cam.setViewOffset(w, h, 0, -h * clamp((h / w - 1.2) * .2, .03, .085), w, h);
    S.frame = (dt, t) => { const u = mod(t, LOOP), s = track([[0, 0], [.4, 0], [4.2, 1, ease.inOutCubic], [10.6, 1], [14.2, 0, ease.inOutCubic], [LOOP, 0]], u), e = track([[0, .62], [.4, .62], [4.4, .36, ease.inOutSine], [6.2, .36], [8.6, 1.02, ease.inOutSine], [10.6, 1.02], [14.2, .62, ease.inOutSine], [LOOP, .62]], u); z = track([[0, 0], [.5, 0], [2.2, 1, ease.inOutSine], [3.1, 1], [5, 0, ease.inOutSine], [LOOP, 0]], u), D0 = lerp(nar ? 8.5 : 10, nar ? 7.7 : 8.5, z), cx = nar ? lerp(tx, .22, z) : tx * (1 - z); if (Math.abs(s - was) > 1e-5){ put(s); was = s; }
      S.cam.position.set(cx + Math.sin(.06) * Math.cos(e) * D0, .7 + Math.sin(e) * D0, .25 + Math.cos(e) * D0); S.cam.lookAt(cx, lerp(lerp(.72, .55, sm(.4, 1, e)), .1 + (nar ? .95 : .8) * s, z), lerp(.25, .55, z));
      say(s < .01 ? '切り込みを入れた、平らな板' : s > .99 ? (e > .8 ? '真ん中ほど、すき間は大きい' : 'ふちの輪は、はじめと同じ大きさ') : u < 7 ? '三角が角でつながったまま回り、すき間がひらく' : '三角が逆に回り、すき間がとじる'); };
  }, { cam:[.9, 4.1, 9.6], target:[.75, .72, .25], fov:25, fit:1.5, orbit:false, bg:'#3e7472', still:5.4, label:'切り込みの入った真ちゅうの丸い板がふくらんで半球のドームになり、床の影の中に光の粒が散らばる' }) });
