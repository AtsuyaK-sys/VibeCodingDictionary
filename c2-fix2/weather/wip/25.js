/* ---------- くだける波（3D・逆光の海） ---------- 波の高さを1とした長さ。カメラは岸に固定。1つの波が、起き上がって泡になるまでを見る */
items.push({ name:'くだける波：ひさしが飛び、筒になる', en:'Plunging Breaker', h:420, wide:true, tags:['3D', '海', '連続する変化', '逆光'],
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, CY = 8.2, P0 = -3.2, XV = .34, NZ = nar ? 76 : 90, NB = 22, NL = 18, NU = 14, NF = 24, NG = 15, NP = NB + NL + NU + NF + NG;
    // 列（岸と平行な向き）の並び。割れる所を細かくする
    const zs = [...Array(NZ + 1)].map((_, i) => { const u = i / NZ; return u < .1 ? lerp(-26, -6.4, Math.pow(u / .1, .6)) : u < .92 ? lerp(-6.4, 4.4, (u - .1) / .82) : lerp(4.4, 18, Math.pow((u - .92) / .08, 1.6)); });
    const n = (NZ + 1) * NP, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), dat = new Float32Array(n * 4), idx = []; for (let i = 0; i < NZ; i++) for (let j = 0; j < NP - 1; j++){ const a = i * NP + j, b = a + NP; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('dat', new T.BufferAttribute(dat, 4)); geo.setIndex(idx);
    const sun = new T.Vector3(-.86, .3, -.42).normalize(), U = { uT:{ value:0 }, uS:{ value:sun }, uM:{ value:9 }, uA:{ value:1 } };
    const N2 = `float h2(vec2 p){ vec3 q = fract(vec3(mod(p, 911.).xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
      vec3 sky(vec3 d, vec3 s){ float y = clamp(d.y, 0., 1.), g = max(dot(d, s), 0.); vec3 c = mix(vec3(.98, .84, .58), vec3(.62, .74, .72), pow(y, .5)); c = mix(c, vec3(.36, .53, .58), smoothstep(.35, 1., y)); return c + vec3(1., .72, .35) * (pow(g, 9.) * .28 + pow(g, 260.) * .7); }`;
    const water = new T.ShaderMaterial({ side:T.DoubleSide, uniforms:U, vertexShader:'attribute vec4 dat; varying vec3 vP, vN; varying vec4 vD; void main(){ vP = position; vN = normal; vD = dat; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader:`precision highp float; uniform float uT, uM, uA; uniform vec3 uS; varying vec3 vP, vN; varying vec4 vD; ${N2}
      void main(){ vec3 V = normalize(cameraPosition - vP), N = normalize(vN); if (dot(N, V) < 0.) N = -N; float zz = vP.z, dist = length(cameraPosition - vP);
        // vD: 流れに沿った長さ, うすさ（光が通る）, 泡の量, 荒れ
        vec2 q = vec2(zz, vD.x); float fl = 1. / (1. + dist * .12);
        float a = ns(q * vec2(5., 1.7)) , b = ns(q * vec2(13., 3.4) + 7.), e = .05; vec3 G = vec3(ns(q * vec2(5., 1.7) + vec2(0., e * 4.)) - a, 0., ns(q * vec2(5., 1.7) + vec2(e * 5., 0.)) - a) + .6 * vec3(ns(q * vec2(13., 3.4) + 7. + vec2(0., .25)) - b, 0., ns(q * vec2(13., 3.4) + 7. + vec2(.3, 0.)) - b);
        N = normalize(N + G * .55 * fl); float nv = max(dot(N, V), 0.), F = .03 + .97 * pow(1. - nv, 5.); vec3 R = reflect(-V, N); R.y = abs(R.y);
        vec3 deep = vec3(.03, .16, .17), mid = vec3(.05, .33, .3), body = mix(deep, mid, clamp(N.y * .5 + .35, 0., 1.));
        float back = pow(max(dot(-V, uS), 0.), 1.5) * .5 + .5, thin = clamp(vD.y, 0., 1.); body = mix(body, mix(vec3(.05, .5, .4), vec3(.6, .93, .55), thin * thin), thin * back * .95);
        body *= .86 + .28 * ns(q * vec2(9., .9)); vec3 c = mix(body, sky(R, uS), F * .85); c += vec3(1., .86, .55) * pow(max(dot(reflect(-V, N), uS), 0.), 120.) * .9;
        // 泡：量のしきいを、流れに沿ってのびたむらで切る
        float f1 = ns(q * vec2(4., 1.6) + 3.) * .5 + ns(q * vec2(11., 5.)) * .3 + ns(q * vec2(29., 17.)) * .2, m = smoothstep(1. - vD.z - .16, 1. - vD.z + .16, f1), lt = clamp(dot(N, uS) * .5 + .55, 0., 1.);
        vec3 foam = mix(vec3(.6, .74, .7), vec3(1., .97, .87), lt * (.7 + .4 * f1)); foam *= .8 + .3 * ns(q * vec2(19., 11.) + 5.) + .14 * ns(q * vec2(47., 31.)); c = mix(c, foam, m * .96);
        // 目印の線：同じ場所が、どう変わっていくか
        float ln = smoothstep(.035, .018, abs(vP.z - uM)) * step(-3.4, vP.x) * step(vP.x, 3.4) * uA; c *= 1. - .62 * vD.w; c = mix(c, vec3(.95, .29, .12), ln);
        c = mix(c, vec3(.9, .8, .6), smoothstep(7., 30., dist) * .85); gl_FragColor = vec4(c, 1.); }` });
    const mesh = new T.Mesh(geo, water); mesh.frustumCulled = false; S.scene.add(mesh);
    const dome = new T.Mesh(new T.SphereGeometry(60, 24, 16), new T.ShaderMaterial({ side:T.BackSide, depthWrite:false, uniforms:U, vertexShader:'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:`precision highp float; uniform vec3 uS; uniform float uT; varying vec3 vP; ${N2} void main(){ vec3 d = normalize(vP); vec3 c = sky(d, uS); float k = ns(vec2(atan(d.z, d.x) * 5. + uT * .004, d.y * 26.)) * .6 + ns(vec2(atan(d.z, d.x) * 14., d.y * 60.)) * .4; c = mix(c, vec3(1., .93, .76), smoothstep(.55, .8, k) * .4 * smoothstep(.02, .12, d.y) * smoothstep(.6, .2, d.y)); gl_FragColor = vec4(c, 1.); }` })); S.scene.add(dome);
    // 割れてからの秒 p ごとの、波の横顔。頂から次々に投げ出された水は、放物線の上に並ぶ
    const ZM = .55, LA = new Float32Array(NZ + 1), UX = 1.12, GV = 1.02, P = [...Array(NP)].map(() => [0, 0, 0, 0, 0, 0]), bez = (a, b, c, d, t) => { const s = 1 - t; return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d; };
    const profile = (p, seed) => {
      const back = sm(4.1, 4.95, p), k = sm(-2.6, 0, p) * (1 - back), fall = sm(1.35, 3.1, p), end = sm(2.9, 4.2, p), H = lerp(lerp(lerp(0, .66, sm(P0, -1.5, p)), 1, k), .44, fall) * (1 - end), tau = clamp(p, 0, 1.06) * (1 - .55 * sm(1.7, 2.9, p)) * (1 - end), lipA = sm(0, .25, tau), low = -.07 * k * (1 - end), LB = lerp(2.3, 1.75, k);
      let j = 0; const put = (x, y, thin, foam, rough, ao = 0) => { const q = P[j++]; q[5] = ao; q[0] = x; q[1] = y; q[2] = thin * (1 - end); q[3] = foam; q[4] = rough; };
      const gone = 1 - sm(3.2, 4.25, p), white = sm(1.45, 2.4, p) * gone, cap = sm(.1, .9, p) * gone, X0 = XV * lerp(p, P0, back);   // 平らになってから、形をそっと初めに戻す（次の波につながる）
     
      for (let i = 0; i < NB; i++){ const u = i / (NB - 1), x = -Math.pow(1 - u, 2.4) * 24, e = Math.exp(-((x / LB) ** 2)); put(x, H * e, .62 * sm(.72, 1, e) * k * (1 - fall), clamp(.1 * cap * sm(.6, 1, e) + white * sm(-2.6, -.2, x) * 1.05 + .4 * sm(2.6, 3.4, p) * gone * sm(-5, -1, x)), white * sm(-1.6, -.2, x)); }
      const top = (q) => [UX * q + .04, H + .1 * q - GV * q * q * lerp(1, H, .5)], th = (q) => lipA * (.17 * (1 - q / Math.max(.05, tau)) + .035) * (1 - .3 * fall);
      for (let i = 1; i <= NL; i++){ const q = tau * i / NL, [x, y] = top(q); put(x, Math.max(y, low - .02), lerp(.62 * k, lerp(.75, 1, i / NL), lipA), clamp(.12 + .5 * sm(.62, 1, i / NL) * cap + white), white); }
      for (let i = 1; i <= NU; i++){ const q = tau * (1 - i / NU), [x, y] = top(q), a = Math.atan2(2 * GV * q - .1, UX), t = th(q); put(x - Math.sin(a) * t, Math.max(y - Math.cos(a) * t, low - .02), lerp(.75 * k, lerp(1, .8, i / NU), lipA), clamp(.34 * sm(.5, 0, i / NU) * cap + white * .8), white * .6, .45 * sm(.2, .8, tau) * (1 - white)); }
      // 波の前の面：割れる前はなだらか、割れるとえぐれて筒の内側になる
      const rx = 0, ry = H - th(0), c1 = lerp(.62, -.36, k), c2 = lerp(.95, -.42, k), x3 = lerp(3.1, 1.02, k), sq = 1 - .5 * fall;
      for (let i = 1; i <= NF; i++){ const t = i / NF, x = bez(rx, c1 * sq, c2 * sq, x3, t), y = bez(ry, lerp(ry * .8, ry * .72, k), lerp(.1, -.04, k), low, t); put(x, y, k * .8 * Math.pow(1 - t, 1.5) * (1 - white), clamp(.1 * k * (1 - t) + white * .85 + .55 * sm(.8, 1.2, p) * gone * sm(.72, 1, t)), white * (1 - t), sm(.15, .9, tau) * (1 - white) * sm(.95, .3, t) * .95); }
      const xe = P[j - 1][0]; for (let i = 1; i <= NG; i++){ const u = i / NG, x = xe + Math.pow(u, 1.9) * 16; put(x, low * (1 - sm(0, .5, u)), 0, clamp(.86 * sm(.95, 1.6, p) * gone * sm(xe + lerp(.5, 1.9, sm(1, 3, p)), xe + .1, x)), sm(1, 1.8, p) * gone * sm(xe + 1.2, xe, x) * .6); }
      for (const q of P) q[0] += X0; return P;
    };
    // 奥の方が少し先に割れる。そのずれは最大でも約2秒
    const ph = (z, t) => mod(t + .75 + 2 * Math.tanh((ZM - z) / 6.4) + .13 * Math.sin(z * 1.1) + .07 * Math.sin(z * 2.7), CY) + P0;
    // しぶき：落ちた所からはね上がる粒と、頂から後ろへ飛ばされる細かい霧
    const NS = nar ? 800 : 1700, sp = new Float32Array(NS * 3), sa = new Float32Array(NS * 2), V = [...Array(NS)].map(() => ({ l:0 })), R = rng(6), pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(sp, 3)); pg.setAttribute('sa', new T.BufferAttribute(sa, 2)); let nx = 0, a1 = 0, a2 = 0;
    const pts = new T.Points(pg, new T.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:{ uK:{ value:S.cv.height / (2 * Math.tan(S.cam.fov * PI / 360)) } }, vertexShader:'attribute vec2 sa; uniform float uK; varying float vA; void main(){ vA = sa.y; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = min(sa.x * uK / -m.z, uK * .011); }', fragmentShader:'precision mediump float; varying float vA; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(1., .96, .84, vA * smoothstep(1., .25, d)); }' })); pts.frustumCulled = false; S.scene.add(pts);
    const born = (o) => { V[nx] = o; nx = (nx + 1) % NS; };
    S.sim = (dt, t) => { a1 += dt * (nar ? 900 : 1900); while (a1 > 1){ a1--; const z = lerp(-7, 4.2, R()), p = ph(z, t); if (p < .95 || p > 3) continue; const e = 1 - inv(1.9, 2.9, p) * .6; born({ x:XV * p + UX * 1.02 + (R() - .35) * .5 * p, y:.02, z, vx:.5 + R() * .9, vy:(.45 + R() * R() * 2.2) * e, vz:(R() - .5) * .8, g:2.1, s:.014 + R() * R() * R() * .08, a:.9, l:2, m:0 }); }
      a2 += dt * (nar ? 260 : 560); while (a2 > 1){ a2--; const z = lerp(-7, 4.2, R()), p = ph(z, t); if (p < -.35 || p > 1.4) continue; born({ x:XV * p - .05 + R() * .3, y:lerp(.98, 1.04, R()) - .02, z, vx:-.45 - R() * .7, vy:.3 + R() * .5, vz:(R() - .5) * .3, g:.45, s:.05 + R() * .09, a:.2, l:.7 + R() * .8, m:1 }); }
      for (const o of V){ if (o.l <= 0) continue; o.l -= dt; o.vy -= o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.y < -.02) o.l = 0; } };
    const word = [[-9, '水が立ち上がる'], [-.05, '頂が、前へ飛び出す'], [.95, '落ちて、筒になる'], [1.75, 'くずれて、泡になる']], zm = ZM; let label = '';
    S.frame = (dt, t) => { U.uT.value = t; const pm = ph(zm, t); U.uM.value = zm; U.uA.value = sm(P0 + .3, P0 + 1.2, pm) * sm(1.9, 1.5, pm);
      for (let i = 0; i <= NZ; i++){ const z = zs[i], p = ph(z, t); profile(p); LA[i] = sm(.05, .42, clamp(p, 0, 1)); let L = 0; const zz = z;
        for (let j = 0; j < NP; j++){ const q = P[j], o = i * NP + j; let x = q[0], y = q[1]; if (q[4] > .01){ const a = noise(zz * 2.6, j * .33 - t * .9, 3), b = noise(zz * 6.5, j * .7 - t * 1.4, 8); y += q[4] * (.13 * a + .045 * b + .05); x += q[4] * .08 * b; } if (Math.abs(x) > 1.6 && j < NB || j > NP - NG) y += .035 * noise(zz * .5, (x - t * .9) * .55) * sm(1.4, 4, Math.abs(x));
          if (j) L += Math.hypot(q[0] - P[j - 1][0], q[1] - P[j - 1][1]); pos[o * 3] = x; pos[o * 3 + 1] = y; pos[o * 3 + 2] = z; dat[o * 4] = L * 1 + t * (j < NB + NL ? -.9 : .9); dat[o * 4 + 1] = q[2]; dat[o * 4 + 2] = q[3]; dat[o * 4 + 3] = q[5]; } }
      for (let i = 0; i <= NZ; i++){ const i0 = Math.max(0, i - 1), i1 = Math.min(NZ, i + 1); for (let j = 0; j < NP; j++){ const o = (i * NP + j) * 3; let a = j + 1, b = j - 1; if (b < 0) b = 0; if (a >= NP) a = NP - 1; let ux, uy, l = 0; for (let k = 0; k < 9; k++){ ux = pos[(i * NP + a) * 3] - pos[(i * NP + b) * 3]; uy = pos[(i * NP + a) * 3 + 1] - pos[(i * NP + b) * 3 + 1]; l = ux * ux + uy * uy; if (l > 3e-4) break; if (a < NP - 1) a++; if (b > 0) b--; }
          const A = (i1 * NP + j) * 3, B = (i0 * NP + j) * 3, wx = pos[A] - pos[B], wy = pos[A + 1] - pos[B + 1], wz = pos[A + 2] - pos[B + 2]; let X = -uy * wz, Y = ux * wz, Z = -(ux * wy - uy * wx); const q = Math.hypot(X, Y, Z) || 1; nor[o] = X / q; nor[o + 1] = Y / q; nor[o + 2] = Z / q; }
        // ひさしが出はじめる所は面がつぶれているので、前後の面の向きをなめらかにつなぐ
        const w1 = 1 - LA[i]; if (w1 > .01){ const a = NB - 5, b = NB + NL + NU + 5, A = (i * NP + a) * 3, B = (i * NP + b) * 3; for (let j = a + 1; j < b; j++){ const o = (i * NP + j) * 3, u = sm(0, 1, j < NB ? (j - a) / 10 : j < NB + NL + NU ? .5 : .5 + (j - NB - NL - NU) / 10); let q = 0; for (let k = 0; k < 3; k++){ const m = nor[A + k] + (nor[B + k] - nor[A + k]) * u, x = nor[o + k] += (m - nor[o + k]) * w1; q += x * x; } q = Math.sqrt(q) || 1; for (let k = 0; k < 3; k++) nor[o + k] /= q; } } }
      for (const k of ['position', 'normal', 'dat']) geo.attributes[k].needsUpdate = true;
      for (let i = 0; i < NS; i++){ const o = V[i]; if (o.l > 0){ sp[i * 3] = o.x; sp[i * 3 + 1] = o.y; sp[i * 3 + 2] = o.z; sa[i * 2] = o.s * (o.m ? 2.2 - o.l : 1); sa[i * 2 + 1] = o.a * Math.min(1, o.l * 2.5); } else { sp[i * 3 + 1] = -50; sa[i * 2 + 1] = 0; } } pg.attributes.position.needsUpdate = pg.attributes.sa.needsUpdate = true;
      label = ''; for (const [a, b] of word) if (pm >= a) label = b; };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.font = `900 ${nar ? 16 : 20}px ${FONT}`; c.textBaseline = 'middle'; const X = nar ? 14 : 24, Y = nar ? 26 : 34; c.fillStyle = '#e2471f'; c.fillRect(X, Y - 11, 5, 22); c.fillStyle = '#12302f'; c.fillText(label, X + 14, Y + 1); c.restore(); };
  }, { cam:[3.35, .92, 4.7], target:[.15, .5, -.35], fov:30, fit:1.25, sun:false, env:0, still:3.75, label:'逆光の海で、波の頂が前へ飛び出してひさしになり、落ちて筒ができ、奥から順に白い泡へくずれていく3Dの図', cls:'mx-c-weather-wave' }) });

