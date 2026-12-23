/* ---------- ねじれて縮むちょうちん（和紙） ---------- 1段は、2つの角度でだけ紙が自然な長さになる。その間は約3%のびるので、ぱちんと飛び移る */
items.push({ name:'ねじれて縮むちょうちん：1段ずつ、ぱちんと飛び移る', en:'Kresling Lantern', h:440, wide:true, tags:['3D', '和紙', '折り紙', 'ねじれ', '灯り'],
  desc:'ななめの折り目を入れた和紙の筒が、ふたの重さで上から1段ずつ、ねじれながら縮みます。1段が落ち着くのは、伸びた形と縮んだ形の<b>2つだけ</b>。その間では折り目が約3%のびてしまうので、とどまれずに、ぱちんと飛び移ります。だから、力をぬいても元にもどりません。開く・閉じるの切り替えや、たためる道具の紹介、和の雰囲気の飾りに使えます。',
  recipe:[['1段の形', '上と下の輪は同じ大きさの八角形（左は六角形）。間を三角の紙でつなぐ。伸びた高さは輪の半径の1.40倍、縮むと0.34倍（六角形は0.48倍）'], ['ねじれ', '1段縮むと、輪が60度回る。4段で240度'], ['飛び移る理由', '長いほうの折り目が、途中で2.7%（六角形は3.3%）のびる。のびた分だけ、もどる力がはたらく'], ['時間', '1周15秒。0.4秒から重さを少しずつ増やし、約1.4・2.0・2.7・3.3秒に1段ずつ縮む。7秒から引き上げ、9.4秒までに全部伸びる'], ['紙', '粗さ .88。中の灯りが透ける明るさを、灯りまでの距離・面の向き・紙の厚みのむら・長いせんいから計算する。縮むほど明るい'], ['まわり', '黒うるしの台（粗さ .28）に映りこみ。壁に、窓から入る青い夕方の光'], ['カメラ', '画角24度。縮むと、近よりながら少し高くなる']],
  reduce:'真ん中のちょうちんが、上から2段だけ縮んだ1枚で止めます。',
  prompt:`three.js で、灯りの入った和紙のちょうちんが、ねじれながら1段ずつ縮む見本を作ってください。
・形：同じ大きさの正八角形の輪を上下に並べ、間を三角の紙16枚でつなぐ。これを4段重ねる。横に、六角形で3段の物と、小さい八角形で3段の物も置く。輪は細い竹の棒、上下に黒っぽい木のふたと台。
・折り目の長さ：輪の半径を1とする。上の輪が下の輪から θ 回っている時、短い折り目の長さ b はいつも同じとし、高さは √(b² − 4 sin²(θ/2))。伸びた時の高さは 1.40。長い折り目は、θ が 37.5度と 97.5度の2か所でだけ自然な長さになり、その間では最大2.7%のびる（六角形は30度と90度、3.3%）。
・動きの計算：のびた割合の2乗をエネルギーにして、もどる力を出す。ふたの重さを少しずつ増やすと、やわらかい上の段から順に、山を越えて飛び移る。引き上げる時は逆向きの力。アニメーションの時刻を決め打ちにせず、力だけを動かす。
・紙：粗さ .88 の生成り色。中の灯りが透ける明るさを、縦の灯りまでの距離と、面の向きと、紙の厚みのむらから計算する。長い細いせんいを、少し暗く重ねる。折り目も少し暗く。縮むほど、灯りがつまって明るくなる。
・部屋：灰色のしっくいの壁に、ちょうちんの明かりが広がる。左の壁に、窓の形をした青い夕方の光をななめに落とす。台は黒うるしで、上下を返した同じ形を下に置いて映りこみにする。
・動き：1周15秒。0.4秒から重さをかけ、約3.3秒までに4段が縮む → 力をぬいて、縮んだまま止まることを見せる → 7秒からひもで引き上げ、9.4秒までに伸びる。
・カメラ：画角24度。縮む間に近よって少し高くなり、伸びる前に引く。
・スマホの幅では、ちょうちんを2つにする。動きを減らす設定では、2段だけ縮んだ1枚で止める。`,
  code:`// 1段のねじれ角 q。長い折り目が自然な長さになる角度は2つだけ
const height = q => Math.sqrt(b * b - 4 * Math.sin(q / 2) ** 2);
const crease = q => Math.sqrt(b * b + 4 * Math.sin(a / 2) * Math.sin(q + a / 2));
const energy = q => stiffness * (crease(q) / natural - 1) ** 2 / 2;
// 毎コマ：もどる力と、ふたの重さをつり合わせる
speed += (-slope(energy, q) - weight * slope(height, q) - speed * 6) * dt;
q     += speed * dt;      // 山を越えると、ひとりでに次の形へ落ちる`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#ffe9c8'), V3 = T.Vector3, V = (x, y, z) => new V3(x, y, z);
    studio(S, ['#33414f', '#0d0a0a'], [[-9, 6, 3, 3, 6, '#9fc0dd', 2.2], [6, 7, -5, 6, 2, '#8fa9c0', .9]], .03, .55);
    sunAt(S, [-6, 7, 4], .5, .42, '#a9c8e8', 6);
    const L = (nar ? [[-.38, 0, .74, 8, 4, 0], [.98, 1.05, .46, 6, 3, .8]] : [[-2.9, -.5, .72, 6, 3, .9], [0, 0, .8, 8, 4, 0], [2.75, .35, .56, 8, 3, .45]]).map(([x, z, R, n, m, late]) => {
      const al = TAU / n, D = PI / 6, t1 = PI / 2 - al / 2 - D, t2 = t1 + 2 * D, h1 = 1.4, b2 = h1 * h1 + 4 * Math.sin(t1 / 2) ** 2, H = (q) => Math.sqrt(Math.max(.02, b2 - 4 * Math.sin(q / 2) ** 2)), c = (q) => Math.sqrt(b2 + 4 * Math.sin(al / 2) * Math.sin(q + al / 2)), c0 = c(t1);
      return { x, z, R, n, m, late, al, t1, t2, H, c, c0, q:new Float64Array(m).fill(t1), v:new Float64Array(m), top:0, F:0 }; });
    veil(S, 'linear-gradient(180deg, rgba(14,8,7,.6), rgba(14,8,7,0) 27%)');
    // 部屋を照らす灯り：ちょうちんを、たての3つの点として数える
    const U = { lamp:{ value:L.map(() => new T.Vector4()) } }, GLOW = `uniform vec4 lamp[${L.length}]; vec3 glow(vec3 p, vec3 n){ float e = 0.; for (int i = 0; i < ${L.length}; i++) for (int k = 0; k < 3; k++){ vec3 v = vec3(lamp[i].x, .12 + lamp[i].y * (.2 + .3 * float(k)), lamp[i].z) - p; float d = dot(v, v); e += lamp[i].w * max(0., dot(n, v)) / sqrt(d) / (d + .5); } return vec3(1., .56, .31) * e; }`;
    const NOISE = 'float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }';
    // 壁：青ねずみ色のしっくい。左の窓から入る、夕方の青い光
    const wall = S.add(new T.PlaneGeometry(60, 40), hook(T, new T.MeshStandardMaterial({ color:'#7f86a0', roughness:.95 }), { U, vert:'varying vec3 vW;', move:'vW = position;', frag:'varying vec3 vW;' + GLOW + NOISE,
      color:'{ float a = vn(vW.xy * 2.2) * .5 + vn(vW.xy * 6. + 7.) * .3 + vn(vW.xy * 17.) * .2; diffuseColor.rgb *= .86 + .26 * a; }',
      ao:'{ vec3 p = vec3(vW.x, abs(vW.y), -4.6); reflectedLight.directDiffuse *= 0.; reflectedLight.indirectDiffuse *= .5; reflectedLight.directDiffuse += diffuseColor.rgb * glow(p, vec3(0., 0., 1.)) * 9.; vec2 q = vec2(p.x + p.y * .32 + 5.6, p.y - 1.1 - p.x * .05); vec2 c = q / vec2(1.05, 1.25); float s = .045; vec2 g = smoothstep(.07 - s, .07 + s, fract(c)) * smoothstep(.07 - s, .07 + s, 1. - fract(c)); float in4 = smoothstep(-.04, .04, c.x) * smoothstep(3.04, 2.96, c.x) * smoothstep(-.04, .04, c.y) * smoothstep(3.04, 2.96, c.y); reflectedLight.directDiffuse += diffuseColor.rgb * vec3(.42, .62, .82) * g.x * g.y * in4 * .42; }' })); wall.position.z = -4.6; wall.receiveShadow = false;
    // 台：みがいた黒うるし。下に、上下を返した同じ形を置いて、映りこみにする
    const table = S.add(new T.PlaneGeometry(40, 16), hook(T, new T.MeshPhysicalMaterial({ color:'#241210', roughness:.28, transparent:true }), { U, taps:20, vert:'varying vec3 vW;', move:'vW = position;', frag:'varying vec3 vW;' + GLOW, ao:'reflectedLight.directDiffuse += diffuseColor.rgb * glow(vec3(vW.x, 0., 5.4 - vW.y), vec3(0., 1., 0.)) * 7.;', out:'diffuseColor.a = mix(.93, .5, pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.5));' })); table.rotation.x = -PI / 2; table.position.z = 5.4; table.receiveShadow = true;
    const edge = S.box3(40, .02, .03, S.mat('#7a3a28', .3), 0); edge.position.set(0, .004, -2.6);
    // 紙：中の灯りが透ける。厚みのむら・長いせんい・折り目を、紙の上の場所から決める
    const paper = (lm) => { const U2 = { ax:{ value:new T.Vector4(0, 1, 1, 1) } }; const m = hook(T, new T.MeshStandardMaterial({ color:'#d9cbb0', roughness:.88, side:T.DoubleSide }), { U:U2, taps:14, vert:'attribute vec3 bar; varying vec3 vB, vP, vN2; varying vec2 vF;', move:'vB = bar; vP = position; vN2 = normal; vF = uv;', frag:'varying vec3 vB, vP, vN2; varying vec2 vF; uniform vec4 ax;' + NOISE + 'float fib(vec2 p, float a){ p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p; p.y += .12 * sin(p.x * 3. + a * 5.); vec2 c = vec2(p.x * 1.6 + h2(vec2(floor(p.y * 26.), a)) * 9., p.y * 26.); float on = step(.72, h2(floor(c) + a)); return on * smoothstep(.5, .1, abs(fract(c.y) - .5) * 1.6) * smoothstep(0., .2, fract(c.x)) * smoothstep(1., .8, fract(c.x)); }',
        emit:`{ vec3 v = vec3(0., clamp(vP.y, ax.x + .18 * (ax.y - ax.x), ax.y - .12 * (ax.y - ax.x)), 0.) - vP; float d = length(v), c = abs(dot(normalize(vN2), v / d)); vec2 f = vF * 2.4; float th = .8 + .3 * vn(f * 2.) + .16 * vn(f * 9.); float fb = fib(f, .3) + fib(f + 3.7, 1.4) + fib(f + 8.1, 2.5) * .8; vec3 g = vB; float cr = min(g.x, min(g.y, g.z)); th *= mix(.62, 1., smoothstep(.004, .03, cr)); float e = ax.z * (.22 + .78 * c) / (d / ax.w + .12) * th * (1. - .2 * min(fb, 1.5)); totalEmissiveRadiance += mix(vec3(1., .33, .07), vec3(1., .62, .27), smoothstep(.1, 1.1, e)) * e; }` }); m.userData.U = U2; return m; };
    const wood = S.mat('#7a4630', .4), bam = S.mat('#7d5330', .5), _e = wood.emissive.set('#1c0a04'), M = new T.Matrix4(), Q = new T.Quaternion(), UPV = V(0, 1, 0), A = V(), B = V(), C = V(), E1 = V(), E2 = V(), SC = V();
    const mir = S.group(); mir.scale.y = -1;
    L.forEach((l) => { const n = l.n * l.m * 6, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3));
      const uv = [], bar = []; for (let k = 0; k < l.m; k++) for (let i = 0; i < l.n; i++){ const a = 2 * Math.sin(l.al / 2), y = k * 1.6, s = .6; uv.push(i * a, y, i * a + a, y, i * a + s + a, y + 1.5, i * a, y, i * a + s + a, y + 1.5, i * a + s, y + 1.5); for (let q = 0; q < 2; q++) bar.push(1, 0, 0, 0, 1, 0, 0, 0, 1); } g.setAttribute('uv', new T.Float32BufferAttribute(uv.map(u => u * l.R), 2)); g.setAttribute('bar', new T.Float32BufferAttribute(bar, 3));
      l.g = g; l.mat = paper(l); const root = S.group(), rm = S.group(mir); root.position.set(l.x, 0, l.z); rm.position.copy(root.position);
      const p = S.add(g, l.mat, root); p.frustumCulled = false; p.castShadow = true; const p2 = S.add(g, l.mat, rm); p2.frustumCulled = false; p2.castShadow = false;
      const rod = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 8), bam, l.n * (l.m + 1)); rod.frustumCulled = false; rod.castShadow = true; root.add(rod); const rod2 = new T.InstancedMesh(rod.geometry, bam, rod.count); rod2.instanceMatrix = rod.instanceMatrix; rod2.frustumCulled = false; rm.add(rod2); l.rod = rod;
      const lat = (P) => new T.LatheGeometry(P.map(q => new T.Vector2(q[0] * l.R, q[1])), 64), base = lat([[0, 0], [1.02, 0], [1.08, .02], [1.08, .07], [1.02, .1], [0, .1]]), lid = lat([[0, .0], [1.03, 0], [1.08, .03], [1.08, .08], [1.02, .11], [.4, .13], [.12, .16], [.08, .24], [0, .26]]);
      for (const r of [root, rm]){ S.add(base, wood, r); const c = S.add(lid, wood, r); (l.lids = l.lids || []).push(c); }
      const cord = S.cyl(.011, 14, S.mat('#c8b48c', .8), 6, root); l.cord = cord; });
    const shape = (l) => { const P = l.g.attributes.position.array, N = l.g.attributes.normal.array, { R, n, al } = l; let y = .1, a = 0, o = 0, r = 0; const at = (v, a, i, y) => v.set(Math.cos(a + i * al) * R, y, -Math.sin(a + i * al) * R);
      const put = (p, q, s) => { E1.subVectors(q, p); E2.subVectors(s, p); E1.cross(E2).normalize(); for (const v of [p, q, s]){ P[o] = v.x; P[o + 1] = v.y; P[o + 2] = v.z; N[o] = E1.x; N[o + 1] = E1.y; N[o + 2] = E1.z; o += 3; } };
      for (let k = 0; k <= l.m; k++){ for (let i = 0; i < n; i++){ at(A, a, i, y); at(B, a, i + 1, y); C.copy(A).add(B).multiplyScalar(.5); Q.setFromUnitVectors(UPV, E1.subVectors(B, A).normalize()); l.rod.setMatrixAt(r++, M.compose(C, Q, SC.set(.013, A.distanceTo(B), .013))); } if (k === l.m) break;
        const q = l.q[k], y2 = y + l.H(q) * R, a2 = a + q; for (let i = 0; i < n; i++){ at(A, a, i, y); at(B, a, i + 1, y); at(C, a2, i + 1, y2); put(A, B, C); const D = V(); at(D, a2, i, y2); put(A, C, D); } y = y2; a = a2; }
      l.top = y; l.turn = a; l.g.attributes.position.needsUpdate = l.g.attributes.normal.needsUpdate = l.rod.instanceMatrix.needsUpdate = true; l.lids.forEach(c => { c.position.y = y; c.rotation.y = a; }); l.cord.position.y = y + 7.2; };
    const LOOP = 15; const cam0 = S.cam.position.clone();
    S.sim = (dt, t) => { const sub = 6, d = dt / sub; for (const l of L){ const u = mod(t - l.late, LOOP); l.F = u < 5.5 ? track([[0, 0], [.4, .24], [4.6, .7, ease.linear], [4.9, .7], [5.5, 0]], u) : track([[7, 0], [7.3, -.2], [10.4, -1, ease.linear], [10.8, -1], [11.4, 0]], u);
        for (let s = 0; s < sub; s++) for (let k = 0; k < l.m; k++){ const q = l.q[k], e = 1e-3, K = 4600 * (1 + 1.5 * (l.m - 1 - k) / l.m), dE = K * (((l.c(q + e) / l.c0 - 1) ** 2 - (l.c(q - e) / l.c0 - 1) ** 2) / (4 * e)), dh = (l.H(q + e) - l.H(q - e)) / (2 * e); let a = -dE - l.F * (l.F > 0 ? (l.n < 8 ? 62 : 42) : (l.n < 8 ? 26 : 17)) * dh - l.v[k] * 6; l.v[k] += clamp(a, -900, 900) * d; l.q[k] = q + l.v[k] * d; if (l.q[k] > l.t2 + .06){ l.q[k] = l.t2 + .06; l.v[k] *= -.3; } } } };
    S.frame = (dt, t) => { const uu = mod(t, LOOP), z = ease.inOutSine(inv(1.6, 4.4, uu)) * (1 - ease.inOutSine(inv(6.6, 9.2, uu))); S.cam.position.copy(cam0).multiplyScalar(lerp(1, nar ? .86 : .74, z)); S.cam.position.y = lerp(cam0.y, nar ? 4.6 : 4, z); S.cam.lookAt(0, lerp(2.12, .95, z), 0); L.forEach((l, i) => { shape(l); const full = .1 + l.m * l.H(l.t1) * l.R, k = Math.pow(full / l.top, .45); l.mat.userData.U.ax.value.set(.1, l.top, .62 * k, l.R); U.lamp.value[i].set(l.x, l.top, l.z, .62 * l.R * (.5 + .5 * l.top / full)); });
      const l = L[nar ? 0 : 1], n = l.F >= 0 ? l.q.filter(q => q > l.t2 - .14).length : l.m - l.q.filter(q => q < l.t1 + .14).length; say(l.F > .02 ? (n === l.m ? `${l.m}段ぜんぶ、ねじれて縮んだ` : n ? `上から ${n}段 縮んだ` : 'ふたの重さが、じわじわかかる') : l.F < -.02 ? (n === l.m ? 'ひもで引き上げる' : n ? `上から ${l.m - n}段 伸びた` : `${l.m}段ぜんぶ、伸びた`) : n === l.m ? '力をぬいても、縮んだまま止まる' : '力をぬいても、伸びたまま立つ'); };
  }, { cam:[0, 3.7, 14], target:[0, 2.12, 0], fov:24, fit:1, bg:'#0b0909', still:2.35, orbit:false, label:'灯りの入った和紙のちょうちんが3つ、黒い台の上で、1段ずつねじれながら縮み、また伸びる' }) });
