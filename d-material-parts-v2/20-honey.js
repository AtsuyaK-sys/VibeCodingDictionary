/* ---------- はちみつ（折り重なる糸） ---------- 光を後ろから通し、厚さで色を決める */
items.push({ name:'はちみつ：細い糸が、輪になって積み上がる', en:'Honey Coil', h:460, wide:true, tags:['3D', '液体', '透ける色', '積もる'],
  desc:'細く落ちたはちみつは、まっすぐには積もりません。下がつかえると糸が曲がり、<b>くるくると輪を描きながら積み重なって</b>、高くなりすぎると横へくずれ、また巻きはじめます。甘そうに見えるのは、光を後ろから通しているからです。糸のように薄い所は淡い黄色、輪が重なった厚い所は濃いこはく色。この色の差は、おもに光が通ってきた厚さから出ています。食品・化粧品・飲み物の見せ場や、「たまっていく」進み具合の絵に使えます。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, cam } = S, nar = w < 600, say = caption(S, '#5a2f08'); if (nar){ cam.position.multiplyScalar(1.1); cam.lookAt(0, .40, 0); cam.updateMatrixWorld(); }
    const L = [-.22, .60, -.77];
    // 朝の窓。はちみつの真後ろに置く
    const SKY = NOISE + TONE + SOFTBOX + `
      vec3 sky(vec3 p, vec3 d){ vec3 c = mix(vec3(.46, .27, .12), vec3(.86, .66, .38), smoothstep(-.25, .55, d.y - .35 * d.z)); vec3 W = vec3(1., .90, .70) * 1.75, C = vec3(-.35, 1.15, -4.6), N = vec3(0., 0., 1.), X = vec3(1., 0., 0.);
        float a = softbox(p, d, C + vec3(-.98, 0., 0.), N, X, vec2(.86, 1.75), .28) + softbox(p, d, C + vec3(.98, 0., 0.), N, X, vec2(.86, 1.75), .28); c = mix(c, W, clamp(a, 0., 1.));
        c += vec3(1., .97, .92) * 4. * softbox(p, d, vec3(-3.4, 2.4, 1.8), normalize(vec3(1., -.6, -.45)), normalize(vec3(.45, 0., 1.)), vec2(.42, 1.3), .05); return c * mix(.42, 1., smoothstep(.9, -.3, d.z)); }
      const vec3 SG = vec3(1.1, 7.2, 23.); const vec3 LD = vec3(${L.map(v => v.toFixed(3)).join(',')}); uniform vec4 uPile; uniform vec2 uLean;      // uPile: 上の高さ, 下の高さ, たまりのふくらみ
      float chord(vec3 p, vec3 d, vec3 c, vec3 e){ vec3 o = (p - c) / e, q = d / e; float A = dot(q, q), b = dot(o, q), k = dot(o, o) - 1., D = b * b - A * k; if (D < 0.) return 0.; D = sqrt(D); return max(0., (-b + D) / A) - max(0., (-b - D) / A); }
      float tower(vec3 p){ vec2 o = uLean * .4 - p.xz; float t = dot(o, LD.xz) / dot(LD.xz, LD.xz), y = p.y + LD.y * t; vec2 q = p.xz + LD.xz * t - uLean * .4; return .34 * exp(-dot(q, q) * 26.) * smoothstep(uPile.x + .16, uPile.x - .22, y) * smoothstep(-.05, .20, t); }
      float toLight(vec3 p){ return chord(p, LD, vec3(0., -.02, 0.), vec3(.86, .20 + uPile.z, .78)) + tower(p); }`;
    const V = 'varying vec3 vP, vN; void main(){ vec4 q = modelMatrix * vec4(position, 1.); vP = q.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * q; }';
    const U = { uPile:{ value:new T.Vector4(.5, .2, 0, 0) }, uLean:{ value:new T.Vector2() } }, back = { value:1 };      // back=1：下絵用（明るさのまま）
    const cdir = 'uniform vec3 uX, uY, uZ;', cu = { uX:{ value:new T.Vector3() }, uY:{ value:new T.Vector3() }, uZ:{ value:new T.Vector3() } }; cam.updateMatrixWorld(); { const k = Math.tan(cam.fov * PI / 360); cu.uX.value.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(k * S.asp); cu.uY.value.setFromMatrixColumn(cam.matrixWorld, 1).multiplyScalar(k); cu.uZ.value.setFromMatrixColumn(cam.matrixWorld, 2).multiplyScalar(-1); }
    backdrop(S, cdir + 'uniform float uRaw;' + SKY + 'void main(){ vec3 d = normalize(uZ + uX * u.x + uY * u.y), c = sky(cameraPosition, d); c *= 1. - .16 * dot(u, u); gl_FragColor = vec4(uRaw > .5 ? c : tone(c), 1.); }', { ...U, ...cu, uRaw:back });
    // 皿と机
    const plP = [[0, 0], [1.0, 0], [1.12, .008], [1.3, .055], [1.5, .13], [1.6, .155], [1.635, .152], [1.63, .135], [1.5, .10], [1.3, .02], [1.0, -.05], [0, -.05]].map(([a, b]) => new T.Vector2(a, b)), curve = [...Array(61)].map((_, i) => { const r = i / 60 * 1.6; return new T.Vector2(r, .155 * sm(1.0, 1.62, r)); }).concat(plP.slice(5));
    const gm = new T.ShaderMaterial({ side:T.DoubleSide, uniforms:{ ...U, uRaw:back, uTab:{ value:0 } }, vertexShader:V, fragmentShader:'varying vec3 vP, vN; uniform float uRaw;' + SKY + `void main(){ vec3 p = vP, n = normalize(vN), v = normalize(p - cameraPosition); if (dot(n, v) > 0.) n = -n; float r = length(p.xz); bool tab = p.y < -.045;
      vec3 al = tab ? mix(vec3(.55, .33, .17), vec3(.66, .42, .23), fb2(vec2(p.x * 2., p.z * 26.))) : vec3(.95, .93, .89); if (!tab) al = mix(al, vec3(.07, .19, .40), .9 * (smoothstep(.016, .010, abs(r - 1.47)) + smoothstep(.007, .003, abs(r - 1.415))));
      float s = tab ? 0. : toLight(p); vec3 tr = exp(-SG * s * .75); float k = max(dot(n, LD), 0.);
      vec3 c = al * (vec3(.34, .27, .20) + vec3(1., .93, .80) * 1.25 * k * tr); c += al * vec3(1., .47, .03) * .55 * smoothstep(.02, .2, s) * exp(-s * 1.4);      // 透けた光が、こはく色になって手前の皿へ落ちる
      if (tab) c *= mix(.25, 1., smoothstep(1.55, 2.15, length(p.xz - vec2(.06, .28)))); else { c *= mix(.55, 1., smoothstep(.0, .10, length(p.xz / vec2(.86, .78)) - 1. + .02)); vec3 R = reflect(v, n); c += sky(p, R) * (.03 + .4 * pow(1. - max(dot(-v, n), 0.), 5.)); }
      c = mix(c, sky(cameraPosition, v), smoothstep(5., 11., length(p - cameraPosition)) * .8); gl_FragColor = vec4(uRaw > .5 ? c : tone(c), 1.); }` });
    const pl = new T.Mesh(new T.LatheGeometry(curve, 128), gm); S.scene.add(pl); const tb = new T.Mesh(new T.CircleGeometry(12, 40), gm); tb.rotation.x = -PI / 2; tb.position.y = -.055; S.scene.add(tb);
    // たまり（下に広がった分）
    const MR = 40, MS = 96, mg = new T.LatheGeometry([...Array(MR + 1)].map((_, i) => new T.Vector2(.9 * i / MR, 0)), MS); { const a = mg.index.array; for (let i = 0; i < a.length; i += 3){ const q = a[i]; a[i] = a[i + 1]; a[i + 1] = q; } } const mound = new T.Mesh(mg);
    const bg = new T.CircleGeometry(.9, 96); bg.rotateX(PI / 2); { const a = bg.attributes.position; for (let i = 0; i < a.count; i++){ const x = a.getX(i), z = a.getZ(i), s = Math.atan2(x, z), q = 1 + .035 * Math.sin(s * 3 + 1) + .02 * Math.sin(s * 5); a.setXYZ(i, x * q, -.003, z * .92 * q); } } const under = new T.Mesh(bg);
    // 糸：下の古い輪から、落ちてくる所まで1本でつなぐ
    const N = 560, RS = 14, tg = new T.BufferGeometry(), tp = new Float32Array((N + 1) * (RS + 1) * 3), tn = new Float32Array(tp.length), ix = []; for (let i = 0; i < N; i++) for (let j = 0; j < RS; j++){ const a = i * (RS + 1) + j, b = a + RS + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } tg.setIndex(ix); tg.setAttribute('position', new T.BufferAttribute(tp, 3).setUsage(T.DynamicDrawUsage)); tg.setAttribute('normal', new T.BufferAttribute(tn, 3).setUsage(T.DynamicDrawUsage)); const rope = new T.Mesh(tg); rope.frustumCulled = mound.frustumCulled = false; S.scene.add(mound, rope, under);
    const Q = seeThrough(S, [mound, rope, under], 3.4);
    under.material = rope.material = mound.material = new T.ShaderMaterial({ uniforms:{ ...U, uB:{ value:Q.B.texture }, uK:{ value:Q.K.texture }, uRes:{ value:Q.res } }, vertexShader:V, fragmentShader:'varying vec3 vP, vN; uniform sampler2D uB, uK; uniform vec2 uRes;' + SKY + `void main(){ vec3 n = normalize(vN), v = normalize(vP - cameraPosition); vec2 uv = gl_FragCoord.xy / uRes; float K = max(texture2D(uK, uv).r, 0.), nv = max(dot(-v, n), 0.), F = .035 + .965 * pow(1. - nv, 5.);
      // 曲がって見える背景。ふちほど大きくずらす
      vec3 vn = mat3(viewMatrix) * n; vec2 off = -vn.xy * (.05 + .22 * (1. - nv)) * clamp(K * 3., .25, 1.); off.x *= uRes.y / uRes.x; vec3 bg = textureLod(uB, uv + off, 1.5 + 3. * smoothstep(.1, .6, K)).rgb;
      float s = toLight(vP - n * .02); vec3 c = bg * exp(-SG * K) * 1.15;
      vec3 glow = vec3(1., .36, .025) * exp(-vec3(.6, 2.4, 6.) * s) * (1. - exp(-K * 6.)) * .95; float rim = pow(1. - nv, 2.); c += glow * (.55 + .7 * rim) + vec3(1., .5, .05) * .10 * smoothstep(0., .4, K); c *= mix(1., .55, smoothstep(.45, 1., 1. - nv) * smoothstep(.02, .12, K));
      vec3 R = reflect(v, n); c = mix(c, sky(vP, R), F * .9); c += vec3(1.) * smoothstep(.985, .999, dot(R, normalize(vec3(-.55, .62, .55)))) * 1.2; gl_FragColor = vec4(tone(c), 1.); }` });
    const mp = mg.attributes.position, mn = mg.attributes.normal, RC = .135, RT = .046, BASE = .20, LOW = .30, HIGH = .70, RATE = 1.0, PIT = .080; let turn = 3.2, top = .46, fall = 0, ld = .6, lean = 0, state = 0, n = 0, skirt = 0, ct = 0, hitM = 0; const FT = 1.7; const bulge = new Spring(0, 1.0, .4);
    const mh = (r) => { const q = clamp(1 - Math.pow(r / .9, 2)); return Math.pow(q, .62) * (.145 + bulge.x) + (.11 + skirt * .06) * Math.exp(-r * r / (.045 + skirt * .03)) + .010 * Math.sin(r * 40 - turn * .8) * Math.exp(-Math.pow((r - .33) / .16, 2)) - .004; };
    S.sim = (dt) => { turn += RATE * dt; if (state === 0){ top += dt * .072; skirt = damp(skirt, 0, .8, dt); lean = damp(lean, inv(.5, HIGH, top) * .03, 3, dt); if (top > HIGH){ state = 1; fall = 0; ct = 0; hitM = 0; n++; ld = [.35, 2.7, -.3, 3.5][n % 4]; } } else { fall += dt / FT; ct += RATE * dt; top = lerp(HIGH, LOW, sm(0, .55, fall)); lean = .03 * (1 - sm(0, .3, fall)); skirt = sm(.25, .9, fall); if (fall >= .45 && !hitM){ hitM = 1; bulge.v += .22; } if (fall >= 1){ state = 0; lean = 0; } } bulge.step(dt); };
    const mr = new Float32Array(MR + 1), my = new Float32Array(MR + 1), md = new Float32Array(MR + 1), CJ = [...Array(RS + 1)].map((_, j) => Math.cos(j / RS * TAU)), SJ = [...Array(RS + 1)].map((_, j) => Math.sin(j / RS * TAU)), cx = new Float32Array(N + 1), cy = new Float32Array(N + 1), cz = new Float32Array(N + 1), cr = new Float32Array(N + 1), cf = new Float32Array(N + 1), H = 3.0, A = new T.Vector3(), B1 = new T.Vector3(), C1 = new T.Vector3(), UPV = new T.Vector3(0, 1, 0), Lx = () => Math.cos(ld) * lean, Lz = () => Math.sin(ld) * lean;
    S.frame = () => { const th = turn * TAU, lx = Lx(), lz = Lz(), KT = 8.6, NS = 440, dx = Math.cos(ld), dz = Math.sin(ld);
      for (let i = 0; i <= N; i++){ let x, y, z, r = RT, fl = 1; if (i <= NS){ const age = KT * (1 - i / NS), a = th - age * TAU, R = RC + .0016 * age * age, k = clamp(1 - age / 6.5), kk = k * k; y = top - PIT * age + .0016 * age * age; x = Math.cos(a) * R + lx * kk * 2.2; z = Math.sin(a) * R + lz * kk * 2.2; y += (Math.cos(a) * Math.cos(ld) + Math.sin(a) * Math.sin(ld)) * -lean * .55 * k; r = RT * (1 + .022 * age) * sm(.05, .19, y); y = Math.max(y, .03); fl = 1;
          // くずれる輪：上の輪から順に、横へ寝て広がり、つぶれて、たまりに沈む
          if (state && age > ct - .3){ const b = sm(ct - .3, ct + .25, age), a0 = Math.max(0, age - ct), g = clamp((fall - .055 * a0) / .36), q = Math.pow(g, 1.5) * (1.5 - .5 * g), up = clamp(1 - a0 / 5.2), of = (.36 * up + .02) * sm(0, 1, g), R1 = RC + .0016 * a0 * a0 + (.05 + .07 * up) * q, x1 = Math.cos(a) * R1 + dx * (of + .06 * up * up), z1 = Math.sin(a) * R1 + dz * (of + .06 * up * up), sk = sm(.52, .86, fall - .02 * a0), y0 = HIGH - PIT * a0 + .0016 * a0 * a0, yt = mh(Math.hypot(x1, z1 / .92)) + RT * (.35 - 1.3 * sk); let y1 = lerp(Math.max(y0, .03), yt, q) - (Math.cos(a) * dx + Math.sin(a) * dz) * .13 * up * Math.sin(PI * Math.min(1, g * 1.05)); const m = sm(.86, 1, fall), bb = b * (1 - m), r1 = RT * (1 + .25 * q) * (1 - sk) * (g < 1 ? Math.max(sm(.05, .19, y0), q * up) : 1); x = lerp(x, x1, bb); y = lerp(y, y1, bb); z = lerp(z, z1, bb); r = lerp(r, r1, bb); fl = lerp(1, lerp(1, .5, q), bb); } }
        else { const s = (i - NS) / (N - NS), q = s * 1.0, dy = (H - top) * (.02 * s + .98 * Math.pow(s, 2.1)), a = th + 1.5 * (1 - Math.exp(-s * 9)), k = Math.exp(-dy / .17); y = top + dy; x = Math.cos(a) * RC * k + lx * 2.2 * k; z = Math.sin(a) * RC * k + lz * 2.2 * k; y += (Math.cos(a) * Math.cos(ld) + Math.sin(a) * Math.sin(ld)) * -lean * .55 * k; r = RT * lerp(1, .92, sm(0, .25, s)) * (1 + .22 * s * s); } cx[i] = x; cy[i] = y; cz[i] = z; cr[i] = r; cf[i] = fl; }
      for (let i = 0; i <= N; i++){ const a = Math.max(0, i - 1), b = Math.min(N, i + 1); A.set(cx[b] - cx[a], cy[b] - cy[a], cz[b] - cz[a]).normalize(); const ba = i <= NS ? th - KT * (1 - i / NS) * TAU : th + 1.5 * (1 - Math.exp(-(i - NS) / (N - NS) * 9)); B1.set(Math.cos(ba), 0, Math.sin(ba)); B1.addScaledVector(A, -B1.dot(A)).normalize(); C1.crossVectors(A, B1); const rr = i === 0 || i === N ? 0 : cr[i];
        for (let j = 0; j <= RS; j++){ const c = CJ[j], s = SJ[j], o = (i * (RS + 1) + j) * 3, X = B1.x * c + C1.x * s, Y = B1.y * c + C1.y * s, Z = B1.z * c + C1.z * s; tn[o] = X; tn[o + 1] = Y / cf[i]; tn[o + 2] = Z; tp[o] = cx[i] + X * rr; tp[o + 1] = cy[i] + Y * rr * cf[i]; tp[o + 2] = cz[i] + Z * rr; } }
      tg.attributes.position.needsUpdate = tg.attributes.normal.needsUpdate = true;
      for (let i = 0; i <= MR; i++){ const r = .9 * Math.pow(i / MR, .9), e = .008; mr[i] = r; my[i] = mh(r); md[i] = (mh(r + e) - mh(Math.max(0, r - e))) / (r < e ? r + e : 2 * e); } { const P3 = mp.array, N3 = mn.array; for (let j = 0, o = 0; j <= MS; j++){ const s = j / MS * TAU, c1 = Math.sin(s), s1 = Math.cos(s), wob = 1 + .035 * Math.sin(s * 3 + 1) + .02 * Math.sin(s * 5); for (let i = 0; i <= MR; i++, o += 3){ const d = md[i], l = 1 / Math.sqrt(d * d + 1), r = mr[i] * wob; P3[o] = c1 * r; P3[o + 1] = my[i]; P3[o + 2] = s1 * r * .92; N3[o] = -d * c1 * l; N3[o + 1] = l; N3[o + 2] = -d * s1 * l; } } } mp.needsUpdate = mn.needsUpdate = true;
      U.uPile.value.set(top, BASE, bulge.x, 0); U.uLean.value.set(lx * 2, lz * 2); back.value = 1; Q.pass(); back.value = 0;
      say(state ? '高くなりすぎて、輪がくずれる' : top < LOW + .12 && n ? 'くずれた所から、また巻きはじめる' : '糸が輪を描き、1周ごとに積み重なる'); };
  }, { cam:[0, 1.12, 3.35], target:[0, .345, 0], fov:23.5, fit:.95, still:3.2, sun:false, orbit:false, cls:'mx-d-material-honey', bg:'#f0ddb0', label:'白い皿の上へ、透けるこはく色のはちみつが細い糸で落ち、輪になって積み重なる' }),
  recipe:[['糸', '太さ（半径）.046、輪の半径 .135。1秒に1周'], ['積み重なり', '1周ごとに .080 下がる。古い輪ほど少しふくらみ、広がり、すき間がつまる'], ['くずれる高さ', '皿から .70。1.7秒かけて、上の輪から順に横へ寝て、広がり、つぶれて、たまりに沈む。次にくずれるまで約5.6秒'], ['厚さの色', '厚さ1あたりの吸う強さを、赤1.1・緑7.2・青23にする。赤は通り、青はすぐ消えるので、薄いと黄、厚いとこはく色'], ['光', '真後ろに朝の大きな窓（2枚に分かれた四角、少し黄色い白）、手前左に細長い灯り。輪の1本ずつに、短い白い映りこみを1つ付ける'], ['レンズ', '画角23.5度。皿から見て、上へ約13度の低い位置'], ['色', '皿 #f2ede4、皿の線 #7e93ad、机 #d8b57c、窓 #f3efe6']],
  reduce:'輪が6段ほど積み重なった1枚で止めます。',
  prompt:`three.js で、白い皿に細いはちみつの糸が落ち、輪になって積み重なる場面を作ってください。主役は「光が通った厚さで変わる色」です。
・構図：皿のすぐ上の低い位置（見下ろす角度は約13度）、画角23.5度の近い写真。画面のまん中に輪の塔、下に平たく広がったたまり。皿は白い磁器で、ふちに青灰色の細い線を2本。机は明るい木。
・光：真後ろに朝の大きな窓を置く（ぼけた白い四角を2枚、少し黄色）。手前左の上に細長い灯りを1つ置き、はちみつの表面に短い白い映りこみを出す。皿には、はちみつを通ったこはく色の光が落ちる。
・糸の形：落ちてくる糸と積もった輪を、1本の長い管で作る。糸の先は半径0.135の輪を1秒に1周で回り、管の半径は0.046。1周前の輪は0.080下、2周前はさらに下…と続き、古い輪ほど少し太く、広がり、すき間がつまる。落ちてくる部分は上ではまん中にまっすぐ、下に近づくほど輪の先へ寝て、なめらかにつながる。
・色の出し方：1回目に背景だけを絵に描く。2回目に、はちみつの形だけを「裏面までの距離 − 表面までの距離」を足し合わせる描き方で描き、光が通る厚さ K を求める。最後に「背景の色 × exp(−吸う強さ × K)」。吸う強さは赤1.1・緑7.2・青23。背景を読む場所は、面の向きに合わせてずらし、曲がって見せる。ふちにだけ、まわりの映りこみを強くのせる。
・中で散った光として、後ろからの光が届く所にこはく色（赤1・緑.36・青.03）を少し足す。
・動き：塔が0.70の高さになったら、上の輪から順に横へ寝て、広がりながらつぶれ、たまりの上に重なってから沈む（全部で1.7秒）。新しい糸は、低くなった0.30の高さから巻きはじめる。下のたまりが1回ふくらんで静まり、糸は止めない。塔の影はぼかし、板のような四角い影を出さない。くずれる向きは毎回変える。
・スマホではカメラを1割下げ、塔と糸を画面のまん中に置く。動きを減らす設定では、6段ほど積み重なった1枚で止める。`,
  code:`// 光が通る厚さを、形をけずらずに求める（表も裏も描いて、足し合わせる）
const thickness = new THREE.ShaderMaterial({
  side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false,
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  vertexShader: \`varying vec3 v;
    void main(){ vec4 q = modelViewMatrix * vec4(position, 1.); v = q.xyz; gl_Position = projectionMatrix * q; }\`,
  fragmentShader: \`varying vec3 v;      // 裏面は +、表面は −。合計が「中を通った長さ」になる
    void main(){ gl_FragColor = vec4(gl_FrontFacing ? -length(v) : length(v), 0., 0., 1.); }\`
});
// 本番の素材（フラグメントシェーダー）
// float K = texture2D(thicknessMap, uv).r;
// vec3 color = texture2D(backMap, uv + bend).rgb * exp(-vec3(1.1, 7.2, 23.) * K);` });
