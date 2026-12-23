/* ---------- 1. 日照計（光線の計算） ---------- 長さはガラス球の半径を1とする。x=東、y=上、z=南 */
items.push({ name:'日照計：太陽が自分で線を焼く', en:'Sunshine Recorder', h:440, wide:true, tags:['3D', '光', 'ガラス', '観測'],
  desc:'動く部品が1つもない計器です。ガラスの球が太陽の光を1点に集め、<b>その点が紙を焦がしながら、西から東へ進みます</b>。雲が日をかくすと焦げずに線がとぎれるので、1日の終わりには、晴れていた時間がそのまま線の長さになります。球の中の景色が逆さまなのは、光の曲がり方を1本ずつ計算しているためです。「続いた時間が、そのまま跡になる」見せ方は、作業の記録や、録音の帯に使えます。',
  init:(el) => { let st; const stop = MX.view3(el, (S) => {
    const { T, w, h, box } = S, nar = w < 600; S.scene.environment = null;
    const LAT = 36 * RAD, DEC = 3 * RAD, P = [0, Math.sin(LAT), -Math.cos(LAT)], M = [0, Math.cos(LAT), Math.sin(LAT)], N = 512, H0 = 5, H1 = 19;
    const sunAt = (hr) => { const a = (hr - 12) * 15 * RAD, c = Math.cos(DEC), s = Math.sin(DEC); return [-Math.sin(a) * c, M[1] * Math.cos(a) * c + P[1] * s, M[2] * Math.cos(a) * c + P[2] * s]; };
    const data = new Uint8Array(N * 4), tex = new T.DataTexture(data, N, 1); tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true;
    const az = (nar ? 30 : 33) * RAD, el0 = 5.5 * RAD, D = 9, cp = [Math.sin(az) * Math.cos(el0) * D, Math.sin(el0) * D - .28, Math.cos(az) * Math.cos(el0) * D], tg = [0, -.28, 0], nrm = (v) => { const l = Math.hypot(...v); return v.map(q => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const Z = nrm(tg.map((v, i) => v - cp[i])), X = nrm(cross(Z, [0, 1, 0])), Y = cross(X, Z), F = nar ? (w < 285 ? 2.5 : 2.3) * (w / h) : 2.52, off = nar ? [0, w < 285 ? -.115 : -.15] : [.28, -.115], v3 = (a) => new T.Vector3(...a);
    const U = { uRes:{ value:new T.Vector2(S.cv.width, S.cv.height) }, uC:{ value:v3(cp) }, uX:{ value:v3(X) }, uY:{ value:v3(Y) }, uZ:{ value:v3(Z) }, uF:{ value:F }, uOff:{ value:new T.Vector2(...off) }, uS:{ value:v3([0, 1, 0]) }, uI:{ value:1 }, uW:{ value:0 }, uCl:{ value:0 }, uN:{ value:0 }, uB:{ value:tex }, uSh:{ value:0 }, uTm:{ value:0 } };
    const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms:U, depthTest:false, defines:{ AA:S.cv.width > w * 1.4 ? 1 : 2 }, vertexShader:'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader:`
      uniform vec2 uRes, uOff; uniform vec3 uC, uX, uY, uZ, uS; uniform float uF, uI, uW, uCl, uN, uSh, uTm; uniform sampler2D uB;
      const vec3 P = vec3(${P.map(v => v.toFixed(5)).join()}), M = vec3(${M.map(v => v.toFixed(5)).join()});
      float hs(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
      float fb(vec2 p){ return vn(p) * .55 + vn(p * 2.1 + 7.) * .29 + vn(p * 4.3 + 3.) * .16; }
      vec3 env(vec3 d){
        float y = d.y; vec3 zen = mix(vec3(.13, .33, .62), vec3(.30, .34, .48), uW), hor = mix(vec3(.62, .78, .88), vec3(1., .62, .34), uW);
        vec3 c = mix(hor, zen, pow(clamp(y * 1.25, 0., 1.), .55));
        if (y > .01){ vec2 u = d.xz / (y + .22) * 1.1 + vec2(uTm * .05, 0.); float k = smoothstep(.62 - uCl * .42, .86 - uCl * .2, fb(u)); c = mix(c, mix(vec3(.98), vec3(1., .78, .6), uW) * mix(1., .72, uCl), k * .85 * smoothstep(.01, .2, y)); }
        float a = atan(d.x, -d.z), r1 = .085 + .05 * sin(a * 2.3 + .7) + .025 * sin(a * 5.1), r2 = .035 + .02 * sin(a * 4. + 2.) + .006 * sin(a * 31.) + .004 * sin(a * 73. + 1.);
        c = mix(c, mix(vec3(.16, .30, .38), hor * .6, .3), smoothstep(.008, -.008, y - r1)); c = mix(c, vec3(.05, .13, .10), smoothstep(.006, -.006, y - r2));
        vec3 gr = mix(vec3(.20, .33, .10), vec3(.05, .12, .05), clamp(-y * 2.4, 0., 1.)); { vec2 gp = d.xz / max(.03, -y) * .55; gr *= .84 + .32 * vn(gp) * smoothstep(-.02, -.12, y) + .16 * smoothstep(-.12, -.02, y); } c = mix(c, gr, smoothstep(.004, -.012, y));
        c *= mix(1., .62, uCl) * mix(1., .16, uN); float s = max(dot(d, uS), 0.); c += uI * (vec3(1., .93, .8) * (smoothstep(.9982, .9992, s) * 40. + pow(s, 900.) * 3. + pow(s, 24.) * .22)); return c; }
      vec2 ball(vec3 o, vec3 d, float r){ float b = dot(o, d), c = dot(o, o) - r * r, h = b * b - c; if (h < 0.) return vec2(-1.); h = sqrt(h); return vec2(-b - h, -b + h); }
      // 鉢の上の位置：x＝時刻の角（西が−）、y＝赤道からのずれ
      vec2 bowl(vec3 p){ vec3 k = -normalize(p); return vec2(atan(-k.x, dot(k, M)), -asin(clamp(dot(k, P), -1., 1.))); }
      const float HB = 1.86, WB = .25, WC = .185;
      float onBowl(vec2 b){ return step(abs(b.x), HB) * step(abs(b.y), WB); }
      float shade(vec3 p, float self){ float b = dot(-p, uS), k = 1.; if (b > 0.){ float d = length(p + uS * b); k = mix(.3, 1., smoothstep(.93, 1.05, d)); }
        if (self < .5){ vec2 t = ball(p, uS, 1.57); for (int i = 0; i < 2; i++){ float u = i == 0 ? t.x : t.y; if (u > .02){ vec2 w = bowl(p + uS * u); k *= 1. - smoothstep(WB + .03, WB - .03, abs(w.y)) * step(abs(w.x), HB) * .92; } } }
        return k; }
      // 光線が最初に当たる物を1つ決め、色の計算はそのあと1回だけ行う（kd：1石 2鉄 3しんちゅう 4紙 5ふち）
      vec3 scene(vec3 o, vec3 d, out float t){
        t = 1e5; float kd = 0., u; vec3 n = vec3(0., 1., 0.), p; vec2 w = vec2(0.);
        float A = dot(d.xz, d.xz);
        u = (-2.2 - o.y) / d.y; if (u > 0.){ p = o + d * u; if (dot(p.xz, p.xz) < 6.25){ t = u; kd = 1.; } }
        { float b = dot(o.xz, d.xz), k = dot(o.xz, o.xz) - 6.25, h = b * b - A * k; if (h > 0.){ u = (-b - sqrt(h)) / A; p = o + d * u; if (u > 0. && u < t && p.y < -2.2){ t = u; kd = 1.; n = vec3(p.x, 0., p.z) / 2.5; } } }
        u = (-2.06 - o.y) / d.y; if (u > 0. && u < t){ p = o + d * u; float r = length(p.xz); if (r < 1.02){ t = u; kd = 2.; n = normalize(vec3(p.x, 0., p.z) * smoothstep(.93, 1.02, r) * .8 + vec3(0., 1., 0.)); } }
        for (int i = 0; i < 3; i++){ float qz = i == 2 ? -.78 : 0., R = i == 0 ? 1.02 : i == 1 ? .075 : .075, y0 = i == 0 ? -2.2 : -2.06, y1 = i == 0 ? -2.06 : i == 1 ? -1.02 : -1.33; vec2 oo = o.xz - vec2(0., qz); float b = dot(oo, d.xz), k = dot(oo, oo) - R * R, h = b * b - A * k; if (h > 0.){ u = (-b - sqrt(h)) / A; p = o + d * u; if (u > 0. && u < t && p.y > y0 && p.y < y1){ t = u; kd = i == 0 ? 2. : 3.; n = vec3(p.x, 0., p.z - qz) / R; } } }
        { vec3 s = vec3(.22, .09, .22), oo = (o - vec3(0., -1.05, 0.)) / s, dd = d / s; float a = dot(dd, dd), b = dot(oo, dd), k = dot(oo, oo) - 1., h = b * b - a * k; if (h > 0.){ u = (-b - sqrt(h)) / a; if (u > 0. && u < t){ t = u; kd = 3.; n = normalize((oo + dd * u) / s); } } }
        vec2 a = ball(o, d, 1.57), b = ball(o, d, 1.5), v; float out1 = step(2.25, dot(o, o));
        if (a.x > 0. && a.x < t){ p = o + d * a.x; v = bowl(p); if (onBowl(v) > .5){ t = a.x; kd = 3.; n = normalize(p); } }
        if (b.x > 0. && b.x < t && out1 > .5){ p = o + d * b.x; v = bowl(p); if (onBowl(v) > .5){ t = b.x; kd = 5.; } }
        if (b.y > 0. && b.y < t){ p = o + d * b.y; v = bowl(p); if (onBowl(v) > .5){ t = b.y; n = -normalize(p); w = v; kd = abs(v.y) < WC && abs(v.x) < 1.83 ? 4. : 3.5; } }
        vec3 amb = mix(vec3(.46, .54, .62), vec3(.5, .4, .38), uW) * mix(1., .75, uCl) * mix(1., .2, uN), sun = mix(vec3(1.5, 1.38, 1.16), vec3(1.7, .95, .5), uW) * uI, brass = vec3(.86, .62, .28);
        vec3 r = reflect(d, n), e = env(kd < .5 ? d : normalize(vec3(r.x, r.y * .7 + .12, r.z))); if (kd < .5) return e;
        p = o + d * t; float s = shade(p + n * .01, kd > 3.2 && kd < 4.5 ? 1. : 0.), nl = max(dot(n, uS), 0.), g = vn(kd < 1.5 && n.y < .5 ? vec2(atan(p.x, p.z) * 30., p.y * 14.) : kd < 1.5 ? p.xz * 34. : w * 60.);
        if (kd < 1.5){ float R = length(p.xz); vec3 c = mix(vec3(.56, .54, .5), vec3(.74, .72, .66), g) * (amb * (1. - .55 * n.y * smoothstep(1.5, .5, R)) + sun * nl * s); return c * (1. - .25 * n.y * smoothstep(2.44, 2.5, R)); }
        if (kd > 4.5) return brass * (amb * 1.3 + sun * .8);
        if (kd < 4.){ vec3 ti = kd < 2.5 ? vec3(.34, .36, .36) : vec3(1., .66, .24), e3 = mix(e, vec3(dot(e, vec3(.3, .5, .2))), .75); return ti * (min(e3 * e3 * 1.5 + e3 * .3, vec3(2.4)) * .85 + .55 * nl * sun * s) + ti * amb * (kd > 3.2 ? .4 : .16); }
        float hr = 12. + w.x / .261799 + uSh, nw = step(19.08, hr), lh = hr - nw * 14.16; vec3 pc = vec3(.10, .34, .37) * (.94 + .12 * g);
        float e1 = abs(fract(lh + .5) - .5) * .2618, e2 = abs(fract(lh * 2. + .5) - .5) * .1309, ay = abs(w.y); pc = mix(pc, vec3(.82, .9, .86), .8 * clamp(smoothstep(.0085, .004, e1) * step(ay, WC * .86) + smoothstep(.006, .003, e2) * step(WC * .6, ay) * step(ay, WC * .86) + smoothstep(.006, .003, abs(ay - WC * .86)), 0., 1.));
        float bn = texture2D(uB, vec2((lh - 5.) / 14., .5)).r * (1. - nw), dy = abs(w.y + ${DEC.toFixed(4)}), wd = bn * .062, ed = (vn(vec2(lh * 40., w.y * 40.)) - .5) * .012; pc = mix(pc, vec3(.30, .12, .035), smoothstep(wd + .02, wd - .004, dy + ed) * step(.02, bn)); pc = mix(pc, vec3(.012, .008, .006), smoothstep(wd * .75, wd * .3, dy + ed) * step(.02, bn));
        if (abs(hr - 19.04) < .05) pc = vec3(.02);
        float ang = acos(clamp(dot(-n, -uS), -1., 1.)); return pc * (amb * 1.1 + sun * (nl * s * .8 + .1)) + vec3(1., .82, .5) * uI * (exp(-ang * ang / .0012) * 9.) + vec3(1., .42, .1) * uI * exp(-ang * ang / .009) * 1.6; }
      void main(){
        vec3 sum = vec3(0.);
        for (int j = 0; j < AA; j++){
          vec2 f = gl_FragCoord.xy + (AA == 1 ? vec2(0.) : (float(j) - .5) * vec2(.5, -.5)), q = (f - .5 * uRes) / uRes.y + uOff; vec3 d0 = normalize(uZ * uF + uX * q.x + uY * q.y), o = uC, d = d0, c = vec3(0.), wt = vec3(1.), o2 = uC, d2 = d0; float ty = 0., fr = 0., t, t0 = 1e5; vec2 g = ball(uC, d0, 1.);
          // 1回目：じかに見える物。球に当たったら、2回目で中を通った先、3回目で映りこみ
          for (int i = 0; i < 3; i++){ vec3 k = scene(o, d, t);
            if (i == 0){ t0 = t; if (g.x > 0. && g.x < t){ t0 = g.x; vec3 a = uC + d0 * g.x, r = refract(d0, a, 1. / 1.52); float l = -2. * dot(a, r); vec3 b = a + r * l; fr = .04 + .96 * pow(1. - max(dot(-d0, a), 0.), 5.); o = b * 1.0005; d = refract(r, -b, 1.52); o2 = a * 1.0005; d2 = reflect(d0, a); wt = exp(-vec3(.075, .03, .05) * l) * (1. - fr); } else { c = k; break; } }
            else { c += k * wt; o = o2; d = d2; wt = vec3(fr); } }
          vec3 ax = -uS; float bb = dot(d0, ax), dd = dot(d0, uC), ee = dot(ax, uC), sa = clamp((ee - bb * dd) / max(1. - bb * bb, 1e-3), .98, 1.5), tc = dot(ax * sa - uC, d0), ds = length(uC + d0 * tc - ax * sa), rr = mix(.5, .03, (sa - .98) / .52); if (tc < t0 + .05) c += vec3(1., .86, .58) * uI * exp(-ds * ds / (rr * rr)) * .05 / (rr + .12) * smoothstep(1.52, 1.45, sa);
          sum += c / float(AA); }
        vec3 c = sum * 1.02; c = c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14); gl_FragColor = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }` }));
    q.frustumCulled = false; S.scene.add(q);
    // 1日：7時半から始まり、夕方に紙を替え、次の朝へ
    const DAY = .92, S0 = 7.6, EVE = 18.5, SW = 2, NEW = 5.4, burn = new Float32Array(N), T1 = (EVE - S0) / DAY, T2 = T1 + SW, LOOP = T2 + (S0 - NEW) / DAY;
    const bump = (x, c, a) => Math.exp(-(((x - c) / a) ** 4)), cloud = (x) => st.c ? clamp(sm(.42, .62, .5 + .5 * noise(x * 2.1, 3.3) + .12 * noise(x * 8, 1)) * 1.1) : clamp(bump(x, 9.9, .32) + bump(x, 12.7, .62) + bump(x, 15.05, .16) + bump(x, 15.75, .2));
    const elev = (x) => Math.asin(sunAt(x)[1]), direct = (x) => { const e = elev(x); return e < .01 ? 0 : 1.367 * Math.pow(.7, Math.pow(1 / Math.sin(e), .678)); };      // 晴れた時の直射（kW/m2）
    const power = (x) => direct(x) * (1 - .97 * cloud(x)), wid = (I) => I < .12 ? 0 : clamp(.3 + .75 * (I - .12)), at = (x) => (x - H0) / (H1 - H0) * N;
    const fill = (a, b) => { for (let i = Math.max(0, Math.ceil(at(a))); i <= Math.min(N - 1, at(b)); i++) burn[i] = Math.max(burn[i], wid(power(H0 + i / N * (H1 - H0)))); };
    let hr = S0, sh = 0, ph = 0, I = power(S0); const puffs = [], R = rng(5); fill(H0, S0); let gap = 0;
    const puff = sprite(64, 64, 1, (c) => { const r = rng(8); for (let i = 0; i < 26; i++){ const a = r() * TAU, d = Math.sqrt(r()) * 14, x = 32 + Math.cos(a) * d, y = 32 + Math.sin(a) * d, k = 7 + r() * 9, g = c.createRadialGradient(x, y, 0, x, y, k); g.addColorStop(0, 'rgba(236,240,244,.2)'); g.addColorStop(1, 'rgba(236,240,244,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); } });
    const proj = (p) => { const v = p.map((q, i) => q - cp[i]), z = v[0] * Z[0] + v[1] * Z[1] + v[2] * Z[2], x = v[0] * X[0] + v[1] * X[1] + v[2] * X[2], y = v[0] * Y[0] + v[1] * Y[1] + v[2] * Y[2]; return [w / 2 + (x / z * F - off[0]) * h, h / 2 - (y / z * F - off[1]) * h]; };
    S.sim = (dt, t) => { const u = mod(t, LOOP); let nh = hr; if (I > .12) zg += dt * 13; while (zg > 1){ zg--; zp.push({ x:(R() - .6) * 12, a:0, l:.8 + R() * .8 }); } for (let i = zp.length - 1; i >= 0; i--){ zp[i].a += dt; zp[i].x += Math.sin(t * 2 + zp[i].l * 9) * 14 * dt; if (zp[i].a > zp[i].l) zp.splice(i, 1); }
      if (u < T1){ nh = S0 + u * DAY; ph = 0; sh = 0; } else if (u < T2){ ph = 1; nh = EVE; sh = 14.16 * ease.inOutCubic((u - T1) / SW); } else { if (ph === 1){ burn.fill(0); hr = NEW; } ph = 2; sh = 0; nh = NEW + (u - T2) * DAY; }
      if (ph !== 1){ if (nh >= hr) fill(hr, nh); } hr = nh; I = ph === 1 ? 0 : power(hr);
      if (I > .12){ gap += dt * (10 + 16 * I); while (gap > 1){ gap--; const s = sunAt(hr); puffs.push({ p:s.map((v, i) => -v * 1.47 + (i === 1 ? .07 : 0)), a:0, l:1.1 + R() * .9, s:(R() - .5) * .3, r:R() * TAU, k:.7 + R() * .6 }); } }
      for (const p of puffs){ p.a += dt; const g = p.a / p.l; p.p = [p.p[0] + (p.s * .5 + .16 * Math.sin(t * 2.2 + p.a * 3)) * dt, p.p[1] + (.62 - .2 * g) * dt, p.p[2] + .1 * dt]; } while (puffs.length && puffs[0].a > puffs[0].l) puffs.shift(); for (let i = puffs.length - 1; i >= 0; i--) if (puffs[i].a > puffs[i].l) puffs.splice(i, 1); };
    let k0 = 0; const D2 = cp[0] ** 2 + cp[1] ** 2 + cp[2] ** 2;      // 煙は、球の向こう側にある間は描かない
    // 拡大：焦げている所を追いかける。煙と火の粉はここで見せる
    const ZW = nar ? w - 28 : 336, ZH = nar ? 104 : 132, ZP = nar ? 92 : 116, paper = sprite(ZW, ZH, S.cv.width / w, (c) => { c.fillStyle = '#2f6f72'; c.fillRect(0, 0, ZW, ZH); const r = rng(21); for (let i = 0; i < 1500; i++){ c.strokeStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,24,28,.08)'; c.lineWidth = .8; const X0 = r() * ZW, Y0 = r() * ZH, a = r() * TAU, l = 3 + r() * 7; c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X0 + Math.cos(a) * l, Y0 + Math.sin(a) * l); c.stroke(); } });
    const zoom = (c, x, y, t) => { const zx = x + ZW * .62, by = y + ZH * .64, X = (v) => zx + (v - hr) * ZP, hot = I > .12 && ph !== 1; c.save(); c.beginPath(); c.rect(x, y, ZW, ZH); c.clip(); c.drawImage(paper, x, y, ZW, ZH); const v0 = hr - ZW / ZP, v1 = hr + ZW / ZP;
      c.strokeStyle = 'rgba(232,242,236,.8)'; c.fillStyle = '#f1f6ee'; c.font = `700 13px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'top'; for (let q = Math.ceil(v0 * 2) / 2; q < v1; q += .5){ const f = q % 1 === 0; c.lineWidth = f ? 2.4 : 1.4; c.beginPath(); c.moveTo(X(q), y + (f ? 26 : 40)); c.lineTo(X(q), y + ZH - (f ? 6 : 16)); c.stroke(); if (f && q >= 5 && q <= 19) c.fillText(q + '時', X(q), y + 7); }
      const i0 = Math.max(0, Math.floor(at(v0))), i1 = Math.min(N - 1, Math.ceil(at(hr))), val = (v) => { const p = at(v), a = Math.floor(p), z = burn[clamp(a, 0, N - 1)], z1 = burn[clamp(a + 1, 0, N - 1)]; return lerp(z, Math.min(z1 || z, 1), p - a); };
      for (const [col, f, sd] of [['#8a4a1c', 1.22, 1], ['#4a200c', 1, 2], ['#0d0806', .74, 3]]){ c.fillStyle = col; for (let i = i0; i <= i1;){ if (burn[i] < .02){ i++; continue; } let j = i; while (j < i1 && burn[j + 1] > .02) j++; const a = H0 + i / N * (H1 - H0), e = Math.min(hr, H0 + (j + 1) / N * (H1 - H0)), up = []; c.beginPath(); for (let v = a; ; v = Math.min(e, v + 2 / ZP)){ const end = Math.min(1, Math.sqrt(Math.max(0, (v - a) * ZP / 9)), Math.sqrt(Math.max(0, (e - v) * ZP / 12))), r = val(v) * 19 * f * end; c.lineTo(X(v), by - r * (1 + .3 * noise(v * 34, sd))); up.push([X(v), by + r * (1 + .3 * noise(v * 34, sd + 9))]); if (v >= e) break; } while (up.length) c.lineTo(...up.pop()); c.fill(); i = j + 1; } }
      if (hot){ const k = clamp(I / .8), r = 22 + 16 * k, gl = c.createRadialGradient(zx - 3, by, 0, zx - 3, by, r); gl.addColorStop(0, 'rgba(255,252,232,1)'); gl.addColorStop(.2, 'rgba(255,214,120,.95)'); gl.addColorStop(.5, 'rgba(255,128,36,.55)'); gl.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = gl; c.fillRect(zx - r - 3, by - r, r * 2, r * 2); }
      for (const p of zp){ const q = p.a / p.l, r = 14 + 58 * q; c.globalAlpha = .85 * Math.sin(PI * Math.pow(q, .7)); c.drawImage(puff, p.x + zx - r / 2 - p.a * DAY * ZP * .35, by - 8 - p.a * 58 - r / 2, r, r); } c.globalAlpha = 1;
      const cl = ph === 1 ? 0 : cloud(hr); if (cl > .01){ c.fillStyle = `rgba(16,30,44,${.42 * cl})`; c.fillRect(x, y, ZW, ZH); } c.restore(); };
    const zp = []; let zg = 0;
    S.frame = (dt, t) => { const s = sunAt(clamp(hr, 5.8, 18.2)), e = Math.max(0, elev(hr)), dk = ph === 1 ? 1 : sm(.12, -.06, elev(hr)); U.uS.value.set(...s); U.uI.value = clamp(I / .95) * 1; U.uW.value = 1 - sm(.05, .62, e); U.uCl.value = ph === 1 ? .2 : cloud(hr); k0 = damp(k0, dk, 6, dt); U.uN.value = k0 * .8; U.uSh.value = sh; U.uTm.value = t; for (let i = 0; i < N; i++) data[i * 4] = burn[i] * 255; tex.needsUpdate = true; };
    // 右（せまい幅では下）に、同じ紙を広げて見せる
    S.after = (c, pw) => { const k = pw / w, t = S.t; c.save(); c.scale(k, k);
      for (const p of puffs){ const [x, y] = proj(p.p), g = p.a / p.l, dv = p.p.map((q, i) => q - cp[i]), dl = Math.hypot(...dv), bb = -(dv[0] * cp[0] + dv[1] * cp[1] + dv[2] * cp[2]) / dl, off1 = Math.sqrt(Math.max(0, D2 - bb * bb)), vis = dl > bb ? sm(1.0, 1.1, off1) : 1; if (vis < .02) continue; const r = (10 + 46 * g) * p.k * h / 440; c.globalAlpha = .75 * vis * Math.sin(PI * Math.pow(g, .8)) * sm(0, .3, g); c.save(); c.translate(x, y); c.rotate(p.r + p.a * .5); c.drawImage(puff, -r / 2, -r / 2, r, r); c.restore(); } c.globalAlpha = 1;
      const W = nar ? w - 28 : 336, H = nar ? 50 : 56, x = nar ? 14 : w - W - 26, y = nar ? h - H - 14 : h - H - 22, zy = y - ZH - 8, X = (v) => x + 10 + (v - H0) / (H1 - H0) * (W - 20), my = y + H / 2; c.fillStyle = 'rgba(20,28,34,.28)'; c.fillRect(x + 3, zy + 5, W, ZH);
      c.fillStyle = 'rgba(20,28,34,.28)'; c.fillRect(x + 3, y + 5, W, H); c.save(); c.beginPath(); c.rect(x, y, W, H); c.clip(); const dx = -sh / (H1 - H0) * (W - 20) * (14 / 14.16) * 1.04;
      for (const nw of [0, 1]){ c.save(); c.translate(dx + nw * W, 0); c.fillStyle = '#2f6f72'; c.fillRect(x, y, W - 1, H); c.strokeStyle = 'rgba(232,242,236,.85)'; c.lineWidth = 1; c.beginPath(); for (let q = H0; q <= H1; q += .5){ const b = q % 1 === 0; c.moveTo(X(q), y + (b ? 18 : 24)); c.lineTo(X(q), y + H - (b ? 6 : 12)); } c.stroke();
        c.fillStyle = '#f1f6ee'; c.font = `700 12px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'top'; for (const q of [6, 9, 12, 15, 18]) c.fillText(q, X(q), y + 3);
        if (!nw){ const by = my + 9; for (const [col, f] of [['#6b2f10', 1], ['#120b07', .55]]){ c.fillStyle = col; c.beginPath(); let on = false; const up = []; for (let i = 0; i <= N; i++){ const b = i < N ? burn[i] : 0, xx = X(H0 + i / N * (H1 - H0)), r = b * 9 * f * (1 + .16 * noise(i * .5, f * 9)); if (b > .02){ if (!on){ c.moveTo(xx, by); on = true; } c.lineTo(xx, by - r); up.push([xx, by + r]); } else if (on){ while (up.length) c.lineTo(...up.pop()); c.closePath(); on = false; } } c.fill(); }
          if (I > .12 && ph !== 1){ const g = c.createRadialGradient(X(hr), by, 0, X(hr), by, 16); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(.25, 'rgba(255,176,70,.9)'); g.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = g; c.fillRect(X(hr) - 16, by - 16, 32, 32); } }
        c.restore(); }
      c.restore();
      let sum = 0; for (let i = 0; i < N; i++) if (burn[i] > .02) sum += (H1 - H0) / N;
      const say = ph === 1 ? (nar ? '長さを読み、紙を替える' : '焦げた長さを読み、紙を替える') : I > .12 ? '日が差す。焦げていく' : elev(hr) < 5 * RAD ? (hr < 12 ? '日が低い。まだ焦げない' : '日が低い。もう焦げない') : '雲がかかる。線がとぎれる';
      c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const tx = nar ? 14 : x, ty = nar ? 34 : zy - 46, dark = '#13242b'; if (nar){ c.fillStyle = 'rgba(244,246,240,.86)'; c.fillRect(0, 0, w, 72); } else { c.fillStyle = 'rgba(244,246,240,.86)'; c.fillRect(x, zy - 82, W, 82); }
      c.fillStyle = dark; c.font = `900 ${nar ? 17 : 20}px ${FONT}`; c.fillText(say, tx + (nar ? 0 : 12), ty); c.font = `700 14px ${FONT}`; c.fillText(ph === 1 ? '日の入り' : clock(hr), tx + (nar ? 0 : 12), ty + 26); c.textAlign = 'right'; c.fillText(`ここまで ${sum.toFixed(1)} 時間`, nar ? w - 14 : x + W - 12, ty + 26); zoom(c, x, zy, t); c.strokeStyle = 'rgba(244,246,240,.95)'; c.lineWidth = 2.5; c.strokeRect(x, zy, W, ZH); const bw = (W - 20) / (H1 - H0) * W / ZP, fx = clamp(X(hr) - bw * .62, x, x + W - bw); if (ph !== 1){ c.lineWidth = 1.6; c.strokeRect(fx, y + 1, bw, H - 3); c.beginPath(); c.moveTo(fx, y); c.lineTo(x, zy + ZH); c.moveTo(fx + bw, y); c.lineTo(x + W, zy + ZH); c.stroke(); } c.restore(); };
  }, { sun:false, orbit:false, cls:'mx-s-meter-sun', still:9.2, label:'ガラスの球が太陽の光を1点に集め、鉢の中の紙に焦げた線を残していく日照計' }); st = MX.panel(el, [['c', '空のようす', ['晴れ、ときどき雲', '雲の多い日']]]); return stop; },
  recipe:[['時間', '1周 約17秒。日中は1秒で約55分進む。夕方に2秒で紙を替える'], ['焦げる条件', '太陽からの直射が 0.12kW/m² を超えた時だけ。強いほど線が太い'], ['光の道', 'ガラスの曲がりやすさ 1.52。紙は、球の中心から半径の1.5倍の所（ここに焦点が来る）'], ['色', '紙 #2f6f72・焦げ #120b07 と #6b2f10・しんちゅう・夏草の緑']],
  reduce:'午後の、線が3つに分かれた瞬間の1枚で止めます。',
  prompt:`太陽の光で紙を焦がして、晴れていた時間を記録する「日照計（カンベル・ストークス型）」を、three.js のフラグメントシェーダー1枚で作ってください（板1枚に、1画素ごとに光線をたどる）。
・主役は、直径いっぱいに大きく置いたガラスの球。その後ろを、同じ中心を持つ、しんちゅうの帯の鉢が半周かこみ、鉢の内側に青緑の紙 #2f6f72（1時間ごとの白い線）がはまっている。背景は、夏草の野原・遠い山・薄い雲。
・ガラス：光線を入口と出口で曲げる（曲がりやすさ1.52）。曲がった先の光線で、もう一度同じ景色を調べる。これで、球の中の景色が自然に逆さまになる。ふちほど映りこみを強くする。
・太陽の向き s は時刻から計算する（1時間に15度）。焦点は、球の中心から −s の向きへ半径の1.5倍の所。だから太陽が東から西へ動くと、焦げる点は西から東へ進む。
・直射の強さ＝太陽の高さで決まる値×（1−雲）。0.12kW/m² を超えた時だけ紙が焦げる。焦げた所は二度と消さない。強いほど太く、まわりは茶色、中は黒。焦げている点は白〜橙に光り、細い煙が上がる。
・昼ごろと午後に雲を通し、そのあいだは光も影も弱めて、線をとぎれさせる。夕方は光を橙に寄せる。日の入りで紙が横へすべって新しい紙に替わり、次の朝へ続く。
・横に、焦げている所を追いかける拡大図（白く光る点、黒い焦げと茶色のふち、のぼる煙）を大きく置き、その下に1日ぶんの紙を平らに広げた図を置く。3Dと同じデータで描く。3Dの煙は、球の向こうにある間は描かない。「日が差す。焦げていく」「雲がかかる。線がとぎれる」は、時刻でなく、直射の強さから切り替える。スマホの幅では、球を上、拡大図と広げた紙を下に置く。`,
  code:`const a = (hour - 12) * 15 * RAD;                       // 太陽は1時間に15度
const sun = [-Math.sin(a), Math.cos(LAT) * Math.cos(a), Math.sin(LAT) * Math.cos(a)];
const spot = sun.map(v => -v * 1.5);                    // 焦点は、太陽のちょうど反対側
const power = clearSky(sun[1]) * (1 - cloud(hour));     // 直射の強さ（kW/m²）
if (power > .12) burn[i] = Math.max(burn[i], .3 + .75 * (power - .12)); // 焦げは消えない
// シェーダー側：入口と出口で曲げ、出た先の光線で同じ景色を調べる
// r = refract(d, n, 1./1.52);  b = a + r * -2.*dot(a, r);  d2 = refract(r, -b, 1.52);` });

