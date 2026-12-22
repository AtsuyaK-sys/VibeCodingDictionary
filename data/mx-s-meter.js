/* 波・弦・信号の動き表現集 — 計器
   どれも「目に見えない物を、針・線・光に置きかえる道具」。動きは、道具のしくみから計算する。
   描き方は1件ごとに変える：光線の計算・3D・残光・製図・写実の2D・紙の帯・2色刷り・平らな色面。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, Spring, rng, noise, fbm } = MX, PI = Math.PI, RAD = PI / 180;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const clock = (h) => { const m = Math.round(h * 60 / 10) * 10, H = Math.floor(m / 60), M = m % 60; return `${H < 12 ? '午前' : '午後'}${H < 13 ? H : H - 12}時${M ? M + '分' : ''}`; };
// 幅に入るまで文字を小さくする（room は使える幅）
const fitF = (g, s, px, room, wt = 900) => { g.font = `${wt} ${px}px ${FONT}`; const m = g.measureText(s).width; if (m > room) g.font = `${wt} ${Math.max(12, Math.floor(px * room / m * 10) / 10)}px ${FONT}`; };
// 動かない部品を、素材ごとに1つの形へまとめる（描く回数を減らす）。skip：動かす部品
const bake = (T, grp, skip = []) => { const by = new Map(); for (const m of [...grp.children]) if (m.isMesh && !Array.isArray(m.material) && !skip.includes(m) && !m.children.length){ if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); }
  for (const [mat, ms] of by){ if (ms.length < 2) continue; const P = [], N = [], U = []; for (const m of ms){ m.updateMatrix(); const q = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix); for (const [k, A] of [['position', P], ['normal', N], ['uv', U]]) for (const v of q.attributes[k].array) A.push(v); q.dispose(); m.geometry.dispose(); grp.remove(m); }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); const m = new T.Mesh(b, mat); m.castShadow = m.receiveShadow = true; grp.add(m); } };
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

/* ---------- 2. 地震計（3D） ---------- 地面・台・ドラムが動き、おもりと針は慣性で残る */
items.push({ name:'地震計：動かない針が、ゆれを描く', en:'Smoked-Drum Seismograph', h:440, wide:true, tags:['3D', '慣性', '記録', '地震'],
  desc:'針がふるえて線を描くように見えますが、本当は逆です。<b>地面も台もドラムも横にゆれ、重いおもりと、そこに付いた針だけが元の場所に残ります</b>。点線の上から動かないおもりを見ていると、それが分かります。針は、すすを付けた黒い紙をひっかいて、下の白い紙を出しています。先に来る小さく速いゆれがP波、あとから来る大きなゆれがS波です。「動く物と、動かない基準」を1画面に置く見せ方は、変化の大きさを伝える図に使えます。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, L = nar ? 2.7 : 4.2, span = nar ? .3 : .75, BX = L / 2 + span + .22, RD = 1, CY = 1.15, LOOP = 15, TC = 54 * RAD, REV = 14, ADV = .15, PX = nar ? 640 : 1024, PY = 768;
    S.sun.shadow.mapSize.set(1024, 1024); S.cam.setViewOffset(w, h, nar ? 0 : -w * .1, nar ? -h * .085 : 0, w, h); const bg = new T.Color('#d8cdb6'); S.scene.background = bg;
    const iron = S.mat('#27413c', .42, .35), brass = S.mat('#c99a45', .28, .95), dark = S.mat('#2a2826', .5, .6), wood = S.mat('#6b3f22', .55), red = S.mat('#c8321c', .45);
    const G = S.group(), B = (a, b, c, m, x, y, z, r = .03) => { const q = S.box3(a, b, c, m, r, G); q.position.set(x, y, z); return q; }, X = (r, len, m, x, y, z, p = G, seg = 32) => { const q = S.cyl(r, len, m, seg, p); q.rotation.z = PI / 2; q.position.set(x, y, z); return q; };
    // 地面（切り取った土のかたまり）と、台
    const W = BX * 2 + .7, strata = sprite(512, 128, 1, (c) => { const R = rng(4); [['#8d7a52', 0], ['#a2825a', 14], ['#7f5d40', 46], ['#94755a', 78], ['#6b5140', 104]].forEach(([k, y]) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, 128); for (let x = 0; x <= 512; x += 8) c.lineTo(x, y + (y ? 5 * noise(x * .02, y) : 0)); c.lineTo(512, 128); c.fill(); }); for (let i = 0; i < 420; i++){ c.fillStyle = R() < .5 ? 'rgba(255,240,210,.16)' : 'rgba(40,25,15,.2)'; c.beginPath(); c.ellipse(R() * 512, 18 + R() * 110, 1 + R() * 5, 1 + R() * 2.4, R(), 0, TAU); c.fill(); } });
    const st = new T.CanvasTexture(strata); st.colorSpace = T.SRGBColorSpace; const soil = S.add(new T.BoxGeometry(W + .9, .75, 3.1), [0, 1, 2, 3, 4, 5].map(i => i === 2 ? S.mat('#a9a48f', .95) : new T.MeshStandardMaterial({ map:st, roughness:1 })), G); soil.position.y = -.575;
    B(W, .2, 2.3, wood, 0, -.1, 0, .05);
    for (const s of [-1, 1]){ const x = s * BX; B(.2, 4.35, .34, iron, x, 2.15, -.1, .05); B(.34, .16, 1.7, iron, x, .08, 0, .05); B(.2, .2, 1.1, iron, x, CY, 0, .04); X(.17, .34, brass, x, CY, 0); }
    B(BX * 2 + .7, .26, .36, iron, 0, 4.36, -.1, .06); { const q = S.cyl(.13, .22, brass, 28, G); q.position.set(0, 4.15, -.1); }
    // ドラム
    const cv = document.createElement('canvas'); cv.width = PX; cv.height = PY; const c = cv.getContext('2d', { willReadFrequently:true }), R = rng(9), soot = () => { c.fillStyle = '#17110d'; c.fillRect(0, 0, PX, PY);
      for (let i = 0; i < 900; i++){ const y = R() * PY, x = R() * PX, r = 12 + R() * 60, q = c.createRadialGradient(x, y, 0, x, y, r), a = .05 * R(); q.addColorStop(0, R() < .6 ? `rgba(120,78,42,${a})` : `rgba(0,0,0,${a * 3})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
      const m = PX * .022; for (const s of [0, 1]){ c.fillStyle = '#e9dfc8'; c.beginPath(); c.moveTo(s * PX, 0); for (let y = 0; y <= PY; y += 8) c.lineTo(s ? PX - m - 3 * noise(y * .05, 3) : m + 3 * noise(y * .05, 7), y); c.lineTo(s * PX, PY); c.fill(); }
    };
    soot(); const tex = new T.CanvasTexture(cv); tex.flipY = false; tex.colorSpace = T.SRGBColorSpace; tex.wrapT = T.RepeatWrapping; tex.generateMipmaps = false; tex.minFilter = T.LinearFilter; tex.anisotropy = 4;
    const N = 96, P = [], Q = [], V = [], I = []; for (let i = 0; i <= N; i++) for (const s of [0, 1]){ const a = i / N * TAU; P.push((s - .5) * L, Math.sin(a) * RD, Math.cos(a) * RD); Q.push(0, Math.sin(a), Math.cos(a)); V.push(s, i / N); } for (let i = 0; i < N; i++){ const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); geo.setIndex(I);
    const drum = S.group(G); drum.position.y = CY; X(.065, BX * 2 + 1.1 + span, brass, 0, 0, 0, drum); S.add(geo, new T.MeshStandardMaterial({ map:tex, roughness:.72, side:T.DoubleSide }), drum);
    for (const s of [-1, 1]){ const d = X(RD - .015, .05, brass, s * (L / 2 - .01), 0, 0, drum, 64); const e = X(.3, .12, brass, s * (L / 2 + .04), 0, 0, drum); for (let i = 0; i < 6; i++){ const a = i / 6 * TAU, q = X(.17, .08, dark, s * (L / 2 + .0), Math.sin(a) * .62, Math.cos(a) * .62, drum, 24); } }
    // おもりと針（地面には付いていない）
    const top = new T.Vector3(), rod = S.cyl(.022, 1, dark, 12), M = S.group(), mass = S.add(new T.LatheGeometry([...[...Array(37)].map((_, i) => { const a = -PI / 2 + i / 36 * PI * .9; return new T.Vector2(.62 * Math.cos(a), .5 * Math.sin(a)); }), new T.Vector2(.12, .5), new T.Vector2(.1, .62), new T.Vector2(.0, .62)], 64), S.mat('#3b3f42', .38, .75), M); const belt = S.add(new T.TorusGeometry(.625, .03, 12, 64), brass, M); belt.rotation.x = PI / 2;
    const MY = 3.0, tip = new T.Vector3(0, CY + Math.sin(TC) * RD, Math.cos(TC) * RD), curve = new T.CatmullRomCurve3([[0, MY - .2, .5], [0, MY - .42, .86], [0, tip.y + .42, tip.z + .3], [0, tip.y + .1, tip.z + .07]].map(p => new T.Vector3(p[0], p[1] - MY, p[2]))); S.add(new T.TubeGeometry(curve, 40, .032, 12), brass, M);
    const nd = S.add(new T.ConeGeometry(.055, .2, 20), red, M); nd.position.set(0, tip.y - MY + .07, tip.z + .045); nd.rotation.x = PI - .55; const col = S.cyl(.06, .1, red, 20, M); col.position.set(0, tip.y - MY + .2, tip.z + .14); col.rotation.x = .6;
    // ゆれ：P波は小さく速い、S波は大きくゆっくり
    const AT = .9, AS = 3.5, env = (u, a, d) => u < 0 ? 0 : (1 - Math.exp(-u / a)) * Math.exp(-u / d), eP = (t) => env(t - AT, .12, 1.7), eS = (t) => env(t - AS, .35, 2.6);
    const ground = (t) => { const u = mod(t, LOOP), n = Math.floor(t / LOOP) * 3.7; return .12 * eP(u) * (Math.sin(TAU * 4.1 * u + n) + .5 * Math.sin(TAU * 5.7 * u)) + eS(u) * (.5 * Math.sin(TAU * 1.35 * u + n) + .2 * Math.sin(TAU * 2.1 * u + 1 + n) + .07 * Math.sin(TAU * 3.4 * u)) + .004 * noise(t * 9, 2); };
    let mx = 0, vx = 0, psi = 0, dx0 = span, lift = 0, last = null; const w0 = TAU / 9;
    const line = (a, b, k = 1) => { for (const [lw, s] of [[5.6, 'rgba(150,104,62,.45)'], [3, '#f6eedb']]){ c.strokeStyle = s; c.lineWidth = lw * k; c.lineCap = 'round'; for (const o of [0, PY, -PY]){ if (Math.min(a[1], b[1]) + o > PY + 4 || Math.max(a[1], b[1]) + o < -4) continue; c.beginPath(); c.moveTo(a[0], a[1] + o); c.lineTo(b[0], b[1] + o); c.stroke(); } } };
    let gx = 0, dirty = true;
    // 前に書いた、静かな日の線（ときどき小さなゆれ）
    const quiet = (n, f) => { for (let i = 1; i <= n; i++){ let q = null; for (let y = -8; y <= PY + 8; y += 5){ const a = y / PY * TAU, o = f - (i + (a - TC) / TAU - 1) * ADV * -1, e = i % 4 === 2 ? .05 * Math.exp(-(((a - 2.2 - i * .3) / .28) ** 2)) * Math.sin(a * 90) : i % 5 === 0 ? .035 * Math.exp(-(((a - 4.4) / .4) ** 2)) * Math.sin(a * 70) : 0, p = [(-o + L / 2 + e + .004 * noise(a * 12, i)) / L * PX, y]; if (q) line(q, p, .8); q = p; } } };
    const step = (dt, t) => { gx = ground(t); for (let i = 0; i < 4; i++){ const H = dt / 4; vx += (-w0 * w0 * (mx - gx) - 2 * .5 * w0 * vx) * H; mx += vx * H; } psi += dt * TAU / REV;
      const off = dx0 - psi / TAU * ADV; if (off < -span && lift <= 0){ lift = 1; soot(); quiet(nar ? 6 : 8, span); } if (lift > 0){ lift -= dt / 1.6; dx0 += dt * 2 * span / 1.6; if (lift <= 0){ lift = 0; } last = null; return; }
      const x = (mx - gx - off + L / 2) / L * PX, yy = mod(TC + psi, TAU) / TAU * PY, p = [x, yy]; if (last){ const q = [last[0], last[1]]; if (q[1] - yy > PY / 2) q[1] -= PY; line(q, p); } last = p; dirty = true; };
    // 前の2周ぶんは、はじめから紙に残っている
    quiet(nar ? 6 : 8, dx0); { let t = -REV * .98; while (t < 0){ step(1 / 120, t); t += 1 / 120; } }
    S.sim = (dt, t) => { step(dt / 2, t - dt / 2); step(dt / 2, t); };
    const v = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    let up0 = -1; bake(T, G); bake(T, drum); bake(T, M);
    S.frame = (dt, t) => { G.position.x = gx; drum.position.x = dx0 - psi / TAU * ADV; drum.rotation.x = psi; M.position.set(mx, MY + .25 * Math.sin(PI * clamp(lift)), 0); top.set(gx, 4.12, -.1); v.set(mx, M.position.y + .55, 0); const len = v.distanceTo(top); rod.scale.y = len; rod.position.copy(v).add(top).multiplyScalar(.5); rod.quaternion.setFromUnitVectors(up, top.clone().sub(v).normalize()); if (dirty && Math.abs(t - up0) > .025){ tex.needsUpdate = true; dirty = false; up0 = t; } };
    const pr = (x, y, z) => { v.set(x, y, z).project(S.cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
    S.after = (g, pw) => { const k = pw / w, u = mod(S.t, LOOP), p = eP(u), s = eS(u), a = Math.abs(gx - mx); g.save(); g.scale(k, k); const ink = '#2b211a';
      // 動かない基準の線
      const A = pr(0, 4.7, .62), D = pr(0, tip.y + .5, .62); g.setLineDash([5, 6]); g.strokeStyle = '#b3260f'; g.lineWidth = 2; for (const [c1, l1] of [['rgba(255,248,232,.75)', 4], ['#c8321c', 2]]){ g.strokeStyle = c1; g.lineWidth = l1; g.beginPath(); g.moveTo(A[0], nar ? 96 : 0); g.lineTo(D[0], D[1]); g.stroke(); } g.setLineDash([]);
      const say = s > .1 && u < AS + 3.2 ? 'S波：大きくゆれる' : s > .02 ? 'ゆれが弱まっていく' : p > .06 ? 'P波：小さく、速い' : '静か。線はまっすぐ'; g.fillStyle = ink; g.textBaseline = 'alphabetic'; fitF(g, say, nar ? 17 : 21, w - 66); g.fillText(say, nar ? 14 : 24, nar ? 32 : 40);
      // 地面のずれを、横の目もりで見せる
      const y = nar ? 58 : 66, x0 = nar ? 14 : 24, ww = nar ? 150 : 190, cx = x0 + ww / 2, sc = ww / 1.5; g.font = `700 13px ${FONT}`;
      [['地面', gx, '#1d5a50'], ['おもり', mx, '#b3260f']].forEach(([n, q, col], i) => { const yy = y + i * 22; g.fillStyle = 'rgba(43,33,26,.16)'; g.fillRect(x0, yy - 5, ww, 10); g.fillStyle = col; const X1 = cx + clamp(q * sc, -ww / 2 + 5, ww / 2 - 5); g.fillRect(Math.min(cx, X1) , yy - 5, Math.abs(X1 - cx), 10); g.fillRect(X1 - 2.5, yy - 8, 5, 16); g.fillStyle = ink; g.fillText(n, x0 + ww + 10, yy + 5); }); g.restore(); };
  }, { cam:[1.6, 3.6, 10.5], target:[0, el.clientWidth < 600 ? 1.8 : 2, 0], fov:el.clientWidth < 600 ? 26 : 30.5, env:.55, sun:2.7, sunAt:[-5, 7, 6], shadow:5.2, fit:.98, still:6.4, orbit:true, cls:'mx-s-meter-quake', label:'地面と台とドラムが横にゆれ、つるしたおもりと針だけがその場に残って、黒い紙に白い波の線をひっかく地震計の3Dの図' }),
  recipe:[['順番', 'P波が 0.9秒、S波が 3.5秒に着く。1周 15秒'], ['ゆれ', 'P波は1秒に約4回・小さい。S波は1秒に約1.4回・P波の約4倍'], ['おもり', '自分だけなら9秒で1往復するゆっくりさ。だから速いゆれに付いていけない'], ['ドラム', '14秒で1周。1周ごとに横へ少しずれるので、線はらせんになる'], ['色', 'すす #17110d・線 #f3ead6・鉄 #27413c・針 #c8321c']],
  reduce:'S波のゆれがいちばん大きい所の1枚で止めます。',
  prompt:`昔の「すす書き地震計」を three.js の3Dで作ってください。伝えたいことは1つ：「動くのは地面のほうで、おもりと針は動かない」。
・部品：切り取った土のかたまり、その上の木の台、両側の深緑の鉄の柱と横木、しんちゅうの軸で横向きに支えた大きなドラム（半径1、長さ4.2）、横木から細い棒でつるした重い鉄のおもり、おもりから手前へ曲がって下り、ドラムの上手前（水平から54度）に触れる針。針の先だけ朱 #c8321c。背景は明るい砂色 #d8cdb6 の壁。
・動き：土・台・柱・ドラムを1つのグループにして、地面のずれ g(t) で左右に動かす。おもりは「自分の周期9秒・減衰0.5の振り子」として計算し、ほとんど残る。針はおもりに付ける。針のほうを振動させてはいけない。
・g(t)：0.9秒からP波（1秒に4回、幅0.12、すぐ弱まる）、3.5秒からS波（1秒に1.4回ほど、幅0.5、ゆっくり弱まる）。15秒でくり返し、最後の3秒は静か。
・記録：ドラムの皮は Canvas のテクスチャ。黒に近いすす #17110d の面に、毎フレーム「針の位置−ドラムの位置」と「ドラムの回転角」から求めた点を、明るい線 #f3ead6 でつなぐ。ドラムは14秒で1周し、1周ごとに横へ0.15ずれるので、線がらせんに並ぶ。はじめから、静かな日の線を10本ほど描いておく。両端はすすの付いていない紙の色を残す。
・左上に「静か。線はまっすぐ」「P波：小さく、速い」「S波：大きくゆれる」を、ゆれの強さから切り替えて出す。その下に、地面とおもりのずれを2本の帯で並べる。おもりの上に、動かない基準の点線を1本引く。`,
  code:`group.position.x = ground(t);                         // 地面・台・ドラムが動く
v += (-w0*w0 * (mass - ground(t)) - 2*.5*w0 * v) * dt;  // おもり：周期9秒の振り子
mass += v * dt;                                        // ほとんど元の場所に残る
const x = (mass - ground(t) - feed + L/2) / L * canvas.width;    // 針とドラムの、横のずれ
const y = ((contact + turn) % TAU) / TAU * canvas.height;        // ドラムの回転
ctx.lineTo(x, y); ctx.stroke(); texture.needsUpdate = true;` });

/* ---------- 3. ブラウン管（2D・残光） ---------- このタブで光る線は、本物が光るこの1件だけ */
items.push({ name:'ブラウン管：青で描いて、黄で残る', en:'Lissajous on P7 Phosphor', h:440, wide:true, tags:['2D', '残光', 'リサージュ', '計器'],
  desc:'1つの点を、横と縦へ別々の速さで往復させると、速さの<b>比</b>が形になります。画面の粉は2重で、電子が当たった瞬間は青く光り、そのあと<b>黄色い光だけがゆっくり薄れます</b>。ゆっくり描くと点が走る道筋が、速く描くと止まった1つの形が見えます。2つのつまみが次の比へ回るあいだは形がほどけ、合った所でぴたりとそろいます。「近い過去ほど明るい」残り方は、指の跡や、最近の動きを見せる図に使えます。',
  init:(el) => { let st; const RT = [[2, 3], [1, 1], [1, 2], [3, 4], [3, 5]]; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, R = nar ? Math.min(w * .415, h * .315) : h * .425, cx = nar ? w / 2 : w * .37, cy = nar ? R + 20 : h * .5, KR = nar ? Math.min(34, w * .11) : 56, K = nar ? [[w * .27, h - 66], [w * .73, h - 66]] : [[w * .71, h * .4], [w * .89, h * .4]], q = Math.min(1.5, dpr), D = Math.ceil(R * 2 * q);
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = D; const x = c.getContext('2d'); x.scale(q, q); x.translate(R, R); x.lineCap = 'butt'; return [c, x]; }, [Y, y] = mk(), [B, b] = mk(); y.fillStyle = b.fillStyle = '#000'; y.fillRect(-R, -R, 2 * R, 2 * R); b.fillRect(-R, -R, 2 * R, 2 * R);
    const plate = sprite(w, h, dpr, (c) => { const r = rng(6), l = c.createLinearGradient(0, 0, w * .4, h); l.addColorStop(0, '#a9bcbb'); l.addColorStop(1, '#839899'); c.fillStyle = l; c.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 26; i++){ const x = r() * w, yy = r() * h, k = 1 + r() * 2.6; c.fillStyle = r() < .5 ? 'rgba(255,255,255,.09)' : 'rgba(30,50,55,.08)'; c.beginPath(); c.ellipse(x, yy, k, k * .6, r() * 3, 0, TAU); c.fill(); }      // ちりめん塗装
      const ring = (r0, a, z) => { const m = c.createLinearGradient(cx - r0, cy - r0, cx + r0, cy + r0); m.addColorStop(0, a); m.addColorStop(1, z); c.fillStyle = m; c.beginPath(); c.arc(cx, cy, r0, 0, TAU); c.fill(); };
      c.shadowColor = 'rgba(20,35,40,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 7; ring(R + (nar ? 13 : 20), '#f4efe0', '#a59f8c'); c.shadowColor = 'transparent'; ring(R + (nar ? 8 : 12), '#b9b3a0', '#efe9d8'); ring(R + 3, '#23261f', '#5b5d50');
      for (let i = 0; i < 4; i++){ const a = PI / 4 + i * PI / 2, x = cx + Math.cos(a) * (R + (nar ? 24 : 42)), yy = cy + Math.sin(a) * (R + (nar ? 24 : 42)); if (nar && i < 0) continue; c.fillStyle = '#e6e2d4'; c.beginPath(); c.arc(x, yy, 7, 0, TAU); c.fill(); c.strokeStyle = '#6d6a5c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 4.6, yy - 2 + i); c.lineTo(x + 4.6, yy + 2 - i); c.stroke(); }
      K.forEach(([x, yy], n) => { c.strokeStyle = '#1f3236'; c.fillStyle = '#1f3236'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 5; i++){ const a = (-210 + i * 60) * RAD; c.lineWidth = 2; c.beginPath(); c.moveTo(x + Math.cos(a) * (KR + 5), yy + Math.sin(a) * (KR + 5)); c.lineTo(x + Math.cos(a) * (KR + 11), yy + Math.sin(a) * (KR + 11)); c.stroke(); c.font = `800 ${nar ? 14 : 17}px ${FONT}`; c.fillText(i + 1, x + Math.cos(a) * (KR + (nar ? 21 : 24)), yy + Math.sin(a) * (KR + (nar ? 21 : 24))); } c.font = `800 ${nar ? 13 : 15}px ${FONT}`; c.fillText(n ? '縦の速さ' : '横の速さ', x, yy + KR + (nar ? 14 : 20)); }); });
    const knob = sprite(KR * 2.6, KR * 2.6, dpr, (c) => { c.translate(KR * 1.3, KR * 1.3); c.shadowColor = 'rgba(15,28,32,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 6; c.fillStyle = '#23282a'; c.beginPath(); for (let i = 0; i <= 120; i++){ const a = i / 120 * TAU, r = KR * (.98 + .022 * Math.sin(a * 30)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.shadowColor = 'transparent'; const l = c.createLinearGradient(-KR, -KR, KR, KR); l.addColorStop(0, '#5a6366'); l.addColorStop(.5, '#2d3335'); l.addColorStop(1, '#1b1f20'); c.fillStyle = l; c.beginPath(); c.arc(0, 0, KR * .8, 0, TAU); c.fill(); });
    const glass = sprite(R * 2, R * 2, dpr, (c) => { c.translate(R, R); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); let l = c.createRadialGradient(-R * .2, -R * .3, R * .1, 0, 0, R); l.addColorStop(0, '#4d5649'); l.addColorStop(.75, '#343c33'); l.addColorStop(1, '#1d231d'); c.fillStyle = l; c.fillRect(-R, -R, R * 2, R * 2); });
    const over = sprite(R * 2, R * 2, dpr, (c) => { c.translate(R, R); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); c.strokeStyle = 'rgba(12,18,12,.55)'; c.lineWidth = 1; const u = R / 5; c.beginPath(); for (let i = -4; i <= 4; i++){ c.moveTo(i * u, -R); c.lineTo(i * u, R); c.moveTo(-R, i * u); c.lineTo(R, i * u); } c.stroke(); c.beginPath(); for (let i = -20; i <= 20; i++){ const p = i * u / 5; c.moveTo(p, -3); c.lineTo(p, 3); c.moveTo(-3, p); c.lineTo(3, p); } c.stroke();
      // 窓の映りこみ
      c.save(); c.transform(1, .08, -.16, 1, 0, 0); const l = c.createLinearGradient(-R * .7, -R * .8, -R * .2, -R * .1); l.addColorStop(0, 'rgba(235,245,248,.3)'); l.addColorStop(1, 'rgba(235,245,248,.03)'); c.fillStyle = l; for (const [x, yy] of [[-.74, -.74], [-.48, -.74], [-.74, -.42], [-.48, -.42]]) c.fillRect(x * R, yy * R, R * .23, R * .29); c.restore(); const e = c.createRadialGradient(0, 0, R * .82, 0, 0, R); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = e; c.fillRect(-R, -R, R * 2, R * 2); });
    // 動き：a・b は横と縦の速さ。f は描く速さ（1秒に何周か）
    const A = new Spring(2, 1.5, .62), C = new Spring(3, 1.5, .62), HOLD = 5.4, LOOP = HOLD * RT.length + 2; let pa = 0, pb = .8, f = .5, k = 0, px = null, busy = 0, acc = 0; const amp = R * .74; const head = { x:0, y:0 };
    const seg = (c, x0, y0, x1, y1, col, a, ws) => { c.globalCompositeOperation = 'lighter'; c.strokeStyle = col; for (const [lw, m] of ws){ c.globalAlpha = Math.min(1, a * m); c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } c.globalAlpha = 1; };
    const step = (dt, t) => { const u = mod(t, LOOP), i = st && st.r ? st.r - 1 : Math.min(RT.length - 1, Math.floor(u / HOLD)); if (i !== k){ k = i; busy = 1.5; } busy = Math.max(0, busy - dt); A.to = RT[k][0]; C.to = RT[k][1]; A.step(dt); C.step(dt);
      const want = st && st.v ? (st.v === 1 ? .5 : 7) : u < 2.6 || u > LOOP - 1.6 ? .5 : 7; f = damp(f, want, 1.7, dt);
      const roll = .055 * f / (f + 1.5), n = Math.max(1, Math.ceil(f * dt * Math.max(A.x, C.x) * 26)), fd = TAU * f * dt / n; acc += dt; while (acc > 1 / 20){ acc -= 1 / 20; y.globalCompositeOperation = 'source-over'; y.fillStyle = `rgba(0,0,0,${1 - Math.exp(-1 / 20 / 1.25)})`; y.fillRect(-R, -R, R * 2, R * 2); } b.globalCompositeOperation = 'source-over'; b.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt / .2)})`; b.fillRect(-R, -R, R * 2, R * 2);
      const pow = clamp(.7 / Math.pow(f / .5, .5), .05, 1);
      for (let j = 0; j < n; j++){ pa += fd * A.x; pb += fd * C.x + TAU * roll * dt / n; const x = Math.sin(pa) * amp, yy = -Math.sin(pb) * amp; if (px){ seg(y, px[0], px[1], x, yy, '#e9d24a', pow * (f > 3 ? .7 : 1), [[9, .05], [4.6, .16], [2.2, .75]]); seg(b, px[0], px[1], x, yy, '#4f8dff', Math.min(1, pow * 2.2), [[17, .12], [8, .34], [3.6, 1]]); } px = [x, yy]; } head.x = px[0]; head.y = px[1]; };
    for (let i = 0; i < 260; i++) step(1 / 60, 0);
    S.sim = step;
    S.frame = () => { g.drawImage(plate, 0, 0, w, h); g.drawImage(glass, cx - R, cy - R, R * 2, R * 2); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; g.drawImage(Y, cx - R, cy - R, R * 2, R * 2); g.drawImage(B, cx - R, cy - R, R * 2, R * 2);
      if (f < 3){ const r = 15, l = g.createRadialGradient(cx + head.x, cy + head.y, 0, cx + head.x, cy + head.y, r); l.addColorStop(0, 'rgba(235,245,255,1)'); l.addColorStop(.25, 'rgba(150,190,255,.75)'); l.addColorStop(1, 'rgba(80,130,255,0)'); g.globalAlpha = clamp(1.4 - f * .45); g.fillStyle = l; g.fillRect(cx + head.x - r, cy + head.y - r, r * 2, r * 2); g.globalAlpha = 1; } g.restore(); g.drawImage(over, cx - R, cy - R, R * 2, R * 2);
      K.forEach(([x, yy], n) => { const a = (-210 + ((n ? C.x : A.x) - 1) * 60) * RAD, s = KR * 1.3; g.drawImage(knob, x - s, yy - s, s * 2, s * 2); g.strokeStyle = '#f2b233'; g.lineWidth = nar ? 3.5 : 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + Math.cos(a) * KR * .3, yy + Math.sin(a) * KR * .3); g.lineTo(x + Math.cos(a) * KR * .74, yy + Math.sin(a) * KR * .74); g.stroke(); });
      const [m, n] = RT[k], off = Math.abs(A.x - m) + Math.abs(C.x - n), s1 = off > .04 ? '比を変えている。形がほどける' : f < 1.4 ? '点が走る。青く光り、黄色く残る' : `横${m}：縦${n}。形がそろう`; g.fillStyle = '#14262a'; g.textBaseline = 'alphabetic';
      if (nar){ fitF(g, s1, 15, w - 24); g.textAlign = 'center'; g.fillText(s1, w / 2, cy + R + 36); } else { g.font = `900 20px ${FONT}`; g.textAlign = 'left'; g.fillText(s1, w * .655, h * .755); g.font = `600 14px ${FONT}`; g.fillText(`点は1秒に ${f < 1 ? f.toFixed(1) : Math.round(f)} 周`, w * .655, h * .755 + 28); } g.textAlign = 'left'; };
  }, { cls:'mx-s-meter-crt', still:9, label:'丸いブラウン管の上で、青い点が走って黄色い残光の図形を描く。横と縦の速さの比が変わると、形がほどけて、またそろう' }); st = MX.panel(el, [['r', '横と縦の比', ['比は自動', ...RT.map(r => r.join('：'))]], ['v', '描く速さ', ['速さは自動', 'ゆっくり', '速い']]]); return stop; },
  recipe:[['点の位置', '横＝sin(2π・f・a・t)、縦＝sin(2π・f・b・t＋少しずつ増えるずれ)'], ['比 a：b', '2：3 → 1：1 → 1：2 → 3：4 → 3：5。1つ 5.4秒'], ['描く速さ f', 'ゆっくりは1秒に0.5周、速いは7周'], ['残り方', '青は0.2秒、黄は1.25秒で約37%まで薄れる'], ['つまみ', '1秒に1.5回ゆれる、少し行き過ぎて止まるばね（減衰0.62）']],
  reduce:'比が合って、形がそろった1枚で止めます。',
  prompt:`昔のオシロスコープ（丸いブラウン管）に、リサージュ図形が描かれる見本を Canvas 2D で作ってください。
・見た目：日中の実験室。ちりめん塗装の明るい青灰色の金属パネル、象牙色の丸い枠、消えている時は灰緑色の画面（真っ黒にしない）、細い目盛り線、窓の映りこみ。右に黒い大きなつまみを2つ（横の速さ・縦の速さ、目盛り1〜5、指示線は黄 #f2b233）。
・点の位置は x=sin(2π f a t)、y=sin(2π f b t＋ずれ)。ずれを少しずつ増やすと、平らな図形が立体のように回って見える。
・残光は2枚の層で作る。青い層 #4f8dff は0.2秒で、黄色い層 #e9d24a は1.25秒で薄れる（毎回、薄い黒を重ねて減らす）。点が通った所だけ両方の層に線を足し、最後に「加算」で重ねる。速く動く時は1回ぶんの明るさを下げる。
・はじめの約2.5秒はゆっくり（1秒に0.5周）描き、青い点が走って黄色い尾を引くのを見せる。次に1秒7周まで上げ、1つの形に見せる。
・比は 2：3 → 1：1 → 1：2 → 3：4 → 3：5。変えるときは、つまみを少し行き過ぎるばねで回し、途中の半端な比もそのまま描く。形がほどけて、合った所でそろうのが見せ場。
・下に、比と速さを選ぶボタン。言葉は「点が走る」「形がほどける」「形がそろう」を、いまの比と速さから切り替える。スマホの幅では、画面を上、つまみを下に並べる。`,
  code:`for (let i = 0; i < n; i++) {                        // 1コマの間を細かく刻む
  pa += TAU * f * a * dt / n;
  pb += TAU * f * b * dt / n + drift;                 // ずれが増えると、形が回って見える
  const x = Math.sin(pa) * R, y = -Math.sin(pb) * R;
  addLine(yellow, last, [x, y]); addLine(blue, last, [x, y]); last = [x, y];
}
fade(blue, 1 - Math.exp(-dt / .2));                  // 青はすぐ消える
fade(yellow, 1 - Math.exp(-dt / 1.25));               // 黄は残る
ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(yellow, 0, 0); ctx.drawImage(blue, 0, 0);` });

/* ---------- 4. 潮の予測機（2D・製図） ---------- 糸の長さは変わらない。滑車が取った分だけ、ペンが上がる */
items.push({ name:'潮の予測機：5つの輪を、1本の糸が足す', en:'Tide-Predicting Machine', h:440, wide:true, tags:['2D', '製図', '足し算', '潮'],
  desc:'コンピューターの前の時代に、潮の満ち引きを何年も先まで計算した機械です。月や太陽の働きを5つの輪に分け、<b>1本の赤い糸が全部の滑車を上下にぬっています</b>。どれかの滑車が動くと、その分だけ糸の端のペンが動くので、足し算が形になって出てきます。月と太陽の輪がそろうと波は高く（大潮）、ずれると低く（小潮）なります。「小さな動きがいくつも重なって1本の線になる」しくみは、内わけと合計を同時に見せる図に使えます。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, ink = '#1b2a45', red = '#cf2a1b', sea = '#2c6fa3';
    // サンフランシスコの潮の成分（NOAA）：振幅 m、位相 度、速さ 度/時
    const C = [{ a:.576, p:208.2, s:28.984104, n:['月', '1日2回'] }, { a:.370, p:225.4, s:15.041069, n:['月と太陽', '1日1回'] }, { a:.137, p:216.2, s:30, n:['太陽', '1日2回'] }, { a:.230, p:208.4, s:13.943035, n:['月', '1日1回'] }, { a:.122, p:183.2, s:28.43973, n:['月の遠近', '1日2回'] }];      // 左から。0・2・4 が下の段、1・3 が上の段
    const rp = nar ? Math.min(23, (w - 78) / 10) : 32, x0 = nar ? 18 : 40, sc = nar ? rp * 1.39 : 42, WR = nar ? rp * 1.17 : 38, Y = nar ? { t:92, T:172, B:232, b:312, th:58 } : { t:62, T:h * .385, B:h * .615, b:h - 52, th:14 }, xs = C.map((_, i) => x0 + rp * (1 + 2 * i)), xe = x0 + rp * 10, ri = nar ? 8 : 12;
    const P = nar ? { x:12, y:366, w:w - 34, h:h - 366 - 12 } : { x:xe + 74, y:84, w:w - xe - 74 - 46, h:h - 84 - 30 }, px = nar ? w - 22 : P.x + P.w - 10, pc = P.y + P.h * (nar ? .44 : .47), DAY = 2, PD = nar ? 32 : 46;      // 1日＝2秒、紙は1日 46px
    const amp = C.map(() => 1), hrs = (t) => (t + 5) / DAY * 24, val = (i, H) => C[i].a * amp[i] * Math.cos((C[i].s * H - C[i].p) * RAD), sum = (H) => C.reduce((s, _, i) => s + val(i, H), 0);
    const base = sprite(w, h, dpr, (c) => { c.fillStyle = '#f5efdc'; c.fillRect(0, 0, w, h); for (const [k, col] of [[6, 'rgba(112,158,122,.22)'], [30, 'rgba(92,140,106,.42)']]){ c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); for (let x = .5; x < w; x += k){ c.moveTo(x, 0); c.lineTo(x, h); } for (let y = .5; y < h; y += k){ c.moveTo(0, y); c.lineTo(w, y); } c.stroke(); }
      // 枠の板と、軸受けの帯（断面は斜線）
      c.strokeStyle = ink; for (const y of [Y.t, Y.b]){ const H = nar ? 7 : 9; c.fillStyle = '#efe4c4'; c.fillRect(x0 - 10, y - H, xe - x0 + 20, H * 2); c.save(); c.beginPath(); c.rect(x0 - 10, y - H, xe - x0 + 20, H * 2); c.clip(); c.lineWidth = .8; c.beginPath(); for (let x = x0 - 40; x < xe + 20; x += 5){ c.moveTo(x, y + H); c.lineTo(x + H * 2, y - H); } c.stroke(); c.restore(); c.lineWidth = 1.8; c.strokeRect(x0 - 10, y - H, xe - x0 + 20, H * 2); }
      c.lineWidth = 1.8; for (const x of [x0 - 10, xe + 10]){ c.beginPath(); c.moveTo(x, Y.t); c.lineTo(x, Y.b); c.stroke(); } });
    const wheel = sprite(WR * 2 + 8, WR * 2 + 8, dpr, (c) => { c.translate(WR + 4, WR + 4); c.fillStyle = '#e6c67c'; c.strokeStyle = ink; c.lineWidth = 1.8; const N = 36; c.beginPath(); for (let i = 0; i < N * 4; i++){ const a = i / N / 4 * TAU, r = i % 4 < 2 ? WR : WR - 3.4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f8f1de'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, WR - 8, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#e6c67c'; c.beginPath(); c.roundRect(-5.5, -(WR - 9), 11, (WR - 9) * 2, 5); c.fill(); c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(0, 0, 2.6, 0, TAU); c.fill(); });
    const PR = rp + 3, pw0 = sprite(PR * 2, PR * 2, dpr, (c) => { c.translate(PR, PR); wheel0(c, 0, 0, 0); }), pul = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(pw0, -PR, -PR, PR * 2, PR * 2); g.restore(); };
    function wheel0(g, x, y, a){ g.fillStyle = '#fbf7ea'; g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.arc(x, y, rp - 1.5, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 1; g.beginPath(); g.arc(x, y, rp - 6, 0, TAU); g.stroke(); g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 5; i++){ const b = a + i * TAU / 5; g.moveTo(x + Math.cos(b) * 5, y + Math.sin(b) * 5); g.lineTo(x + Math.cos(b) * (rp - 6), y + Math.sin(b) * (rp - 6)); } g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
    const idl = (x, y) => { g.fillStyle = '#e6c67c'; g.strokeStyle = ink; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, ri - 1, 0, TAU); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); };
    // 描いた線は、消さずに持っておく（成分を切りかえても、前に描いた所は変わらない）
    const hist = [], STEP = 1; let nextH = null; const add = (H) => { hist.push([H, sum(H)]); if (hist.length > 24 / STEP * 20) hist.shift(); };
    for (let H = hrs(0) - 24 * 16; H < hrs(0); H += STEP) add(H); nextH = hist[hist.length - 1][0] + STEP;
    S.sim = (dt, t) => { const m = st ? st.m : 0, to = [[1, 1, 1, 1, 1], [1, 0, 0, 0, 0], [1, 0, 1, 0, 0]][m]; for (let i = 0; i < 5; i++) amp[i] = damp(amp[i], to[i], 3.2, dt); const H = hrs(t); while (nextH <= H){ add(nextH); nextH += STEP; } };
    S.frame = (dt, t) => { const H = hrs(t), d = C.map((_, i) => val(i, H) * sc), tot = d.reduce((a, b) => a + b, 0), py = pc - 2 * tot; g.drawImage(base, 0, 0, w, h);
      // 紙と線
      g.save(); g.fillStyle = 'rgba(27,42,69,.16)'; g.fillRect(P.x + 4, P.y + 5, P.w, P.h); g.fillStyle = '#fffdf4'; g.fillRect(P.x, P.y, P.w, P.h); g.beginPath(); g.rect(P.x, P.y, P.w, P.h); g.clip(); const X = (q) => px - 6 - (H - q) / 24 * PD; g.lineWidth = 1; const x1 = P.x;
      g.font = `700 12px ${FONT}`; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; for (let D = Math.floor((H - (px - x1) / PD * 24) / 24); D * 24 < H + 24; D++){ const x = X(D * 24); g.strokeStyle = 'rgba(27,42,69,.32)'; g.beginPath(); g.moveTo(x, P.y); g.lineTo(x, P.y + P.h); g.stroke(); }
      g.strokeStyle = 'rgba(27,42,69,.16)'; g.beginPath(); for (let k = -2; k <= 2; k++) if (k){ const y = pc - k * .5 * 2 * sc; g.moveTo(P.x, y); g.lineTo(P.x + P.w, y); } g.stroke(); g.strokeStyle = 'rgba(27,42,69,.5)'; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(P.x, pc); g.lineTo(P.x + P.w, pc); g.stroke(); g.setLineDash([]);
      const pts = []; for (let i = hist.length - 1; i >= 0; i--){ const x = X(hist[i][0]); pts.push([x, pc - 2 * sc * hist[i][1]]); if (x < x1 - 20) break; } pts.unshift([px - 6, py]);
      g.strokeStyle = 'rgba(44,111,163,.5)'; g.lineWidth = 1; g.beginPath(); { let j = 0; const s0 = 5, off = mod(H / 24 * PD, s0); for (let x = px - 6 - off; x > x1; x -= s0){ while (j < pts.length - 2 && pts[j + 1][0] > x) j++; const a = pts[j], b = pts[j + 1], y = lerp(a[1], b[1], inv(a[0], b[0], x) || 0), yy = a[0] === b[0] ? a[1] : a[1] + (b[1] - a[1]) * (a[0] - x) / (a[0] - b[0]); g.moveTo(x, yy + 3); g.lineTo(x, P.y + P.h - 22); } } g.stroke();
      g.strokeStyle = sea; g.lineWidth = nar ? 2.6 : 3.2; g.lineJoin = 'bevel'; g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke();
      g.fillStyle = 'rgba(255,253,244,.94)'; g.fillRect(P.x, P.y + P.h - 22, P.w, 22); for (let D = Math.floor((H - (px - x1) / PD * 24) / 24); D * 24 < H + 24; D++){ const x = X(D * 24); g.fillStyle = '#44536e'; g.fillText(`${mod(D + 9, 30) + 1}日`, x + PD / 2, P.y + P.h - 7); }
      // いちばん新しい満潮に印
      for (let i = hist.length - 2; i > 1; i--) if (hist[i][1] > hist[i - 1][1] && hist[i][1] >= hist[i + 1][1]){ const x = X(hist[i][0]), y = pc - 2 * sc * hist[i][1], hh = mod(hist[i][0], 24), al = inv(0, 1.5, H - hist[i][0] - .4); g.globalAlpha = al; g.strokeStyle = red; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y - 20); g.stroke(); g.font = `800 13px ${FONT}`; g.textAlign = 'center'; const sy = `満潮 ${Math.floor(hh)}時`, tw = g.measureText(sy).width, tx = Math.min(x, px - 16 - tw / 2), ty = Math.max(P.y + 16, y - 25); g.fillStyle = 'rgba(255,253,244,.88)'; g.fillRect(tx - tw / 2 - 3, ty - 12, tw + 6, 16); g.fillStyle = '#8f1a10'; g.fillText(sy, tx, ty); g.globalAlpha = 1; break; }
      g.restore(); g.strokeStyle = ink; g.lineWidth = 1.8; g.strokeRect(P.x, P.y, P.w, P.h);
      // 名札（糸より先に描く）
      g.font = `700 12px ${FONT}`; C.forEach((c, i) => { const up = i % 2, x = xs[i] + rp * 2 - (nar && i === 3 ? 6 : 0), y = up ? Y.t : Y.b; if (nar && i === 4){ g.globalAlpha = .35 + .65 * amp[4]; g.textAlign = 'center'; g.fillStyle = ink; g.fillText('月の遠近　2回/日', xs[4] - 22, Y.b + 42); g.globalAlpha = 1; return; } const W = nar ? Math.min(38, rp * 2 - 6) : 50, yy = up ? y + (nar ? 28 : 30) : y - (nar ? 38 : 40); g.globalAlpha = .35 + .65 * amp[i]; g.textAlign = 'center'; g.fillStyle = 'rgba(245,239,220,.88)'; g.fillRect(x - W / 2, yy - 12, W, 30); g.fillStyle = ink; g.fillText(c.n[0], x, yy); g.fillText(nar ? c.n[1].slice(2) + '/日' : c.n[1], x, yy + 14); g.globalAlpha = 1; }); g.textAlign = 'left';
      // 輪・ヨーク・滑車
      C.forEach((c, i) => { const up = i % 2, x = xs[i], wy = up ? Y.t : Y.b, a = (c.s * H - c.p) * RAD, s = up ? -1 : 1, y = (up ? Y.T : Y.B) + s * d[i], pinY = wy + s * d[i], pinX = x + Math.sin(a) * c.a * amp[i] * sc, sz = WR * 2 + 8; g.globalAlpha = .4 + .6 * amp[i];
        g.save(); g.translate(x, wy); g.rotate(up ? a : -a); g.drawImage(wheel, -sz / 2, -sz / 2, sz, sz); g.restore();
        // 溝の付いた横木（ピンが横へすべり、上下の動きだけが伝わる）
        g.strokeStyle = ink; g.fillStyle = '#fbf7ea'; g.lineWidth = 1.8; g.beginPath(); g.rect(x - 2.5, Math.min(y, pinY), 5, Math.abs(pinY - y)); g.fill(); g.stroke(); const yw = nar ? WR - 3 : 34; g.beginPath(); g.roundRect(x - yw, pinY - 6, yw * 2, 12, 6); g.fill(); g.stroke(); g.lineWidth = 1; g.beginPath(); g.roundRect(x - yw + 4, pinY - 3.2, yw * 2 - 8, 6.4, 3); g.stroke(); g.fillStyle = red; g.beginPath(); g.arc(pinX, pinY, nar ? 4.4 : 5.2, 0, TAU); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.4; g.stroke(); g.globalAlpha = 1; });
      let u = 0; C.forEach((c, i) => { const up = i % 2, y = (up ? Y.T : Y.B) + (up ? -1 : 1) * d[i]; pul(xs[i], y, (up ? 1 : -1) * (2 * u + d[i]) / rp + i); u += d[i]; });
      // 赤い糸：上の固定点 → 下 → 上 → … → 端の滑車 → ペン
      const ys = C.map((_, i) => (i % 2 ? Y.T : Y.B) + (i % 2 ? -1 : 1) * d[i]); g.strokeStyle = red; g.lineWidth = nar ? 2.2 : 2.8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0, Y.t + 10); C.forEach((_, i) => { const up = i % 2; g.lineTo(x0 + rp * 2 * i, ys[i]); g.arc(xs[i], ys[i], rp, PI, 0, !up); }); g.lineTo(xe, Y.th + ri); g.arc(xe + ri, Y.th + ri, ri, PI, -PI / 2); g.lineTo(px - ri, Y.th); g.arc(px - ri, Y.th + ri, ri, -PI / 2, 0); g.lineTo(px, py - 12); g.stroke();
      idl(xe + ri, Y.th + ri); idl(px - ri, Y.th + ri); g.fillStyle = ink; g.fillRect(x0 - 5, Y.t + 7, 10, 6);
      // ペンと、糸を張るおもり
      g.fillStyle = '#e6c67c'; g.strokeStyle = ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px + 9, py - 13); g.lineTo(px + 9, py + 9); g.lineTo(px - 2, py + 9); g.lineTo(px - 9, py); g.lineTo(px - 2, py - 13); g.closePath(); g.fill(); g.stroke(); g.fillStyle = red; g.beginPath(); g.arc(px - 6, py, 3.4, 0, TAU); g.fill();
      // 言葉
      const diff = mod((C[2].s * H - C[2].p) - (C[0].s * H - C[0].p) + 180, 360) - 180, m = st ? st.m : 0, say = m === 1 ? '月の輪だけ。いつも同じ高さ' : Math.abs(diff) < 55 ? '月と太陽がそろう。大潮' : Math.abs(diff) > 125 ? '月と太陽がずれる。小潮' : diff > 0 ? '少しずつ、ずれていく' : '少しずつ、そろっていく'; g.fillStyle = ink; g.textAlign = 'left'; fitF(g, say, nar ? 17 : 20, nar ? w - 64 : w); g.fillText(say, nar ? 12 : P.x, nar ? 32 : 58); };
  }, { cls:'mx-s-meter-tide', still:3, label:'5つの輪が滑車を上下させ、全部の滑車をぬう1本の赤い糸の端で、ペンが潮の高さの線を描いていく製図風の図' }); st = MX.panel(el, [['m', '使う輪', ['5つ全部', '月だけ', '月と太陽']]]); return stop; },
  recipe:[['時間', '見本の2秒が1日。月の輪は約1秒で1回転'], ['5つの輪', '振れ 0.576・0.370・0.137・0.230・0.122m、速さは1時間に 28.98・15.04・30・13.94・28.44度（サンフランシスコの値）'], ['糸', '滑車が1動くと、ペンは2動く（滑車の両側で糸を取るため）'], ['色', '方眼紙 #f5efdc・線 #1b2a45・糸 #cf2a1b・潮の線 #2c6fa3']],
  reduce:'大潮の満潮が続く所の1枚で止めます。',
  prompt:`潮の満ち引きを歯車と糸で計算する「潮の予測機」を、方眼紙に描いた製図のような Canvas 2D の動く図にしてください。
・紙：クリーム色 #f5efdc に薄い緑の方眼。線は紺 #1b2a45。黄土色の歯車、白い滑車。赤 #cf2a1b は糸とピンだけに使う。
・輪は5つ。振れ（m）と速さ（1時間の角度）は、0.576・28.984／0.370・15.041／0.137・30／0.230・13.943／0.122・28.440。各輪の中心からずらしたピンが、溝のある横木を上下させ、その動きだけが棒で滑車に伝わる。
・滑車は下・上・下・上・下の順に横へ並べ、中心の間をちょうど滑車の直径にする（間の糸がまっすぐ立つ）。赤い糸は、左上に固定した点から、滑車の下・上・下…を順にぬい、最後は右上の小さな滑車を通って、紙の右端のペンにつながる。
・糸の長さは変わらないので、ペンの高さ＝基準＋2×（5つの滑車の動きの合計）。この式で計算し、別々のアニメーションにしない。
・紙は左へ流れ、1日＝2秒。青い線で潮の高さを描き、線の下に細い縦線を並べて海に見せる。満潮のたびに赤い印と「満潮 ○時」を付ける。はじめから約10日ぶんの線を描いておく。
・月の輪（28.984）と太陽の輪（30）の角度の差から、「そろう。大潮」「ずれる。小潮」を切り替える。
・「5つ全部／月だけ／月と太陽」のボタンで、使わない輪の振れをなめらかに0へ。スマホの幅では、機械を上、紙を下に置く。`,
  code:`const d = wheels.map(w => w.amp * Math.cos((w.speed * hour - w.phase) * RAD) * scale);
// 糸の長さは一定。滑車が d 動くと、両側で 2d の糸を取る → 端のペンが 2d 上がる
const penY = baseY - 2 * d.reduce((a, b) => a + b, 0);
ctx.moveTo(x0, anchorY);
d.forEach((v, i) => {                                  // 下・上・下…と、交互にぬう
  const up = i % 2, y = up ? topY - v : bottomY + v;
  ctx.arc(x0 + r * (1 + 2 * i), y, r, Math.PI, 0, !up);
});` });

/* ---------- 5. 姿勢の球（3D・展示室） ---------- 左右：球は部屋に対して傾かない。前後：帯が逆向きに伝えるので、機首を上げると水平線は下がる */
items.push({ grp:2, name:'飛行機の姿勢の球：どちらが傾いたのか', en:'Attitude Ball, Two Points of View', h:440, wide:true, tags:['3D', '視点', '姿勢', '飛行機'],
  desc:'胴を輪切りにした白い機体の中に、空と地面をぬり分けた球が入っています。球は、高速で回るこまにつながっているので、機体が<b>左右に傾いても、いっしょに傾きません</b>。前後の傾きは、しくみで<b>わざと逆向きに伝えます</b>。機首を上げると水平の線が下がり、空が広く見えるので、窓の外の景色と同じ向きに読めます。途中で見る場所を操縦席へ移すと、同じ動きなのに、今度は球と部屋のほうが傾いて見えます。「何を止めて、何を動かして見せるか」は、地図の回転を考える時の手がかりになります。',
  init:(el) => { let st; const stop = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600; S.sun.shadow.mapSize.set(1024, 1024); S.sun.shadow.radius = 9;
    const white = S.mat('#f3f0e8', .62), grey = S.mat('#c9c5ba', .8), orange = S.mat('#f0601a', .42), brass = S.mat('#c8973f', .3, .9), dark = S.mat('#2b3236', .6), wall = new T.Color('#aebfbb'); S.scene.background = wall;
    // 部屋：床・奥の壁・本物の地平の高さに引いた青い線・四角い窓
    const room = S.group(), FL = -3.1, fl = S.add(new T.PlaneGeometry(60, 40), S.mat('#93a6a2', .7), room); fl.rotation.x = -PI / 2; fl.position.set(0, FL, 0); const bw = S.add(new T.PlaneGeometry(60, 26), S.mat('#b4c5c1', .95), room); bw.position.set(0, 6, -11); const line = S.add(new T.PlaneGeometry(60, .1), new T.MeshBasicMaterial({ color:'#f7f2e4' }), room); line.position.set(0, 0, -10.96); const base = S.add(new T.PlaneGeometry(60, .35), S.mat('#7f918d', .9), room); base.position.set(0, FL + .17, -10.95);
    for (const x of [5.6, 10.6]){ const a = S.box3(3, 5.2, .3, S.mat('#8fa19d', .9), .02, room); a.position.set(x, 1.1, -10.9); const b = S.add(new T.PlaneGeometry(2.6, 4.8), new T.MeshBasicMaterial({ color:'#f7fafb' }), room); b.position.set(x, 1.1, -10.74); for (const [p, q, X, Y] of [[.1, 4.8, 0, 0], [2.6, .1, 0, .6]]){ const m = S.add(new T.PlaneGeometry(p, q), S.mat('#8fa19d', .9), room); m.position.set(x + X, 1.1 + Y, -10.72); } }
    // 機体（K）：後ろから見た、輪切りの胴。翼・エンジン
    const K = S.group(), R0 = 1.2, R1 = 1.52, SP = nar ? 2.75 : 3.5; K.rotation.order = 'YXZ';
    const pr = [[R1, 0], [R1 + .02, .4], [R1, 1.4], [R1 - .1, 2.6], [1.15, 3.8], [.62, 4.7], [.2, 5.1], [0, 5.16]], hull = new T.LatheGeometry(new T.SplineCurve(pr.map(p => new T.Vector2(...p))).getPoints(48), 72); hull.rotateX(-PI / 2); S.add(hull, white, K);
    const shape = new T.Shape(); shape.absarc(0, 0, R1, 0, TAU); const hole = new T.Path(); hole.absarc(0, 0, R0, 0, TAU, true); shape.holes.push(hole); const rim = S.add(new T.ExtrudeGeometry(shape, { depth:.1, bevelEnabled:true, bevelSize:.025, bevelThickness:.025, bevelSegments:3, curveSegments:72 }), white, K); rim.position.z = -.05;
    const cup = new T.Mesh(new T.CylinderGeometry(R0, R0, 1.7, 64, 1, true), new T.MeshStandardMaterial({ color:'#6f7678', roughness:.9, side:T.BackSide })); cup.rotation.x = PI / 2; cup.position.z = -.85; K.add(cup); const back = S.add(new T.CircleGeometry(R0, 48), S.mat('#545b5e', .95), K); back.position.z = -1.65;
    for (const s of [-1, 1]){ const sh = new T.Shape(); [[1.3, -.75], [SP, -1.75], [SP, -2.35], [1.3, -2.75]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const wg = new T.ExtrudeGeometry(sh, { depth:.07, bevelEnabled:true, bevelSize:.05, bevelThickness:.045, bevelSegments:4 }); wg.rotateX(PI / 2); if (s < 0) wg.scale(-1, 1, 1); const m = S.add(wg, new T.MeshStandardMaterial({ color:'#f3f0e8', roughness:.62, side:T.DoubleSide }), K); m.position.y = -.25; m.rotation.z = s * .06;
      const e = S.cyl(.27, 1.1, white, 36, K, .2); e.rotation.x = PI / 2; e.position.set(s * SP * .66, -.45, -1.75); const f = S.cyl(.17, .06, dark, 30, K); f.rotation.x = PI / 2; f.position.set(s * SP * .66, -.45, -1.19); const tp = S.box3(.05, .12, .62, orange, .02, K); tp.position.set(s * (SP + .03), -.25 + SP * .058, -2.05); }
    // ふちの角度目もり（10・20・30・45・60度）と、機体の印
    for (const a of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]){ const big = a % 30 === 0, m = S.box3(big ? .05 : .03, big ? .2 : .13, .03, dark, .005, K), q = (90 - a) * RAD, r = R0 + (big ? .14 : .11); m.position.set(Math.cos(q) * r, Math.sin(q) * r, .085); m.rotation.z = -a * RAD; }
    // 機体の印：球のすぐ前に、機体と同じ向きで置く。短い2本の翼と、中央の点
    const mk = new T.MeshStandardMaterial({ color:'#f0601a', roughness:.5, emissive:'#f0601a', emissiveIntensity:.25 }); for (const s of [-1, 1]){ const b = S.box3(.4, .07, .03, mk, .012, K); b.position.set(s * .44, 0, 1.03); const c = S.box3(.07, .15, .03, mk, .012, K); c.position.set(s * .275, -.05, 1.03); } const dot = S.add(new T.SphereGeometry(.05, 20, 14), mk, K); dot.position.z = 1.08;

    // 外の枠（ロールの軸で機体に付き、ピッチだけ機体といっしょに動く）
    const Gm = S.group(), yo = S.add(new T.TorusGeometry(1.115, .035, 12, 48, PI), brass, Gm); yo.rotation.x = -PI / 2; for (const s of [-1, 1]){ const p = S.cyl(.05, .14, brass, 20, Gm); p.rotation.z = PI / 2; p.position.x = s * 1.08; } const pin = S.cyl(.06, .5, brass, 20, Gm); pin.rotation.x = PI / 2; pin.position.z = -1.36;
    // 球：緯度の線が10度ごと
    const tx = sprite(2048, 1024, 1, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#1f5c8c'); g.addColorStop(1, '#5aa3cc'); c.fillStyle = g; c.fillRect(0, 0, 2048, 512); const b = c.createLinearGradient(0, 512, 0, 1024); b.addColorStop(0, '#a8622f'); b.addColorStop(1, '#5b2f15'); c.fillStyle = b; c.fillRect(0, 512, 2048, 512); c.fillStyle = '#fffaf0'; c.fillRect(0, 505, 2048, 14);
      for (let k = 0; k < 24; k++){ const x = k / 24 * 2048; c.fillStyle = 'rgba(255,250,240,.35)'; c.fillRect(x - 1.5, 512 + 40, 3, 300); }
      c.textAlign = 'center'; c.textBaseline = 'middle'; for (const X of [512, 1536]) for (let d = 10; d <= 40; d += 10) for (const s of [-1, 1]){ const y = 512 + s * d / 180 * 1024, l = d % 20 ? 46 : 84; c.fillStyle = '#fffaf0'; c.fillRect(X - l, y - 3, l * 2, 6); if (!(d % 20)){ c.font = '800 34px sans-serif'; c.fillText(d, X - l - 32, y + 1); c.fillText(d, X + l + 32, y + 1); } } for (const X of [512, 1536]) for (let d = 5; d < 40; d += 10) for (const s of [-1, 1]){ c.fillStyle = 'rgba(255,250,240,.8)'; c.fillRect(X - 18, 512 + s * d / 180 * 1024 - 2, 36, 4); } });
    const bt = new T.CanvasTexture(tx); bt.colorSpace = T.SRGBColorSpace; bt.anisotropy = 8; const ball = S.add(new T.SphereGeometry(1.04, 72, 48), new T.MeshPhysicalMaterial({ map:bt, roughness:.42, clearcoat:.5, clearcoatRoughness:.25 })); ball.rotation.y = 0;
    bake(T, K); bake(T, room); bake(T, Gm); room.traverse(m => { m.castShadow = false; });
    // 同じ操縦を2回。1回目は部屋から、2回目は操縦席から
    const HALF = 8, mv = (u) => [track([[0, 14], [1.6, 42], [2.5, 42], [4.7, -36], [5.7, -36], [7.2, 4], [8, 14]], u, ease.inOutSine), track([[0, 2], [2, -3], [4, 13], [5.6, 6], [7, -8], [8, 2]], u, ease.inOutSine)];
    const D = 9.2, cr = nar ? [1.7, .95, 9] : [2.1, 1.0, 8.9], room0 = new T.Vector3(...cr), q0 = new T.Quaternion(), q1 = new T.Quaternion(), m4 = new T.Matrix4(), tg = new T.Vector3(0, nar ? .25 : -.02, -.3), up = new T.Vector3(0, 1, 0), p1 = new T.Vector3(), o = new T.Vector3(); let b = 0, roll = 0, pit = 0;
    S.sim = (dt, t) => { const u = mod(t, HALF * 2), auto = u > HALF - .3 && u < HALF * 2 - 1.3 ? 1 : 0; b = clamp(b + Math.sign((st && st.v ? st.v - 1 : auto) - b) * dt / 1.25); if (!st || !st.v){ if (Math.abs(b - auto) < .001) b = auto; } };
    S.frame = (dt, t) => { [roll, pit] = mv(mod(t, HALF)); K.rotation.set(pit * RAD, 0, -roll * RAD); Gm.rotation.set(pit * RAD, 0, 0); ball.rotation.x = 2 * pit * RAD;      // 機体に対して、機体と同じ角度だけ逆向きに（部屋に対しては2倍）
      const e = ease.inOutCubic(clamp(b)); K.updateMatrixWorld(); m4.lookAt(room0, tg, up); q0.setFromRotationMatrix(m4); p1.set(0, nar ? .22 : 0, D).applyQuaternion(K.quaternion); q1.copy(K.quaternion); S.cam.position.copy(room0).lerp(p1, e); if (e > 0 && e < 1) S.cam.position.setLength(lerp(room0.length(), p1.length(), e)); S.cam.quaternion.copy(q0).slerp(q1, e); };
    S.after = (g, pw) => { const k = pw / w, e = b > .5; g.save(); g.scale(k, k); g.fillStyle = '#22292c'; g.textBaseline = 'alphabetic'; const x = nar ? 14 : 24, say = b > .02 && b < .98 ? '見る場所を移す' : e ? '操縦席から：傾くのは球と部屋' : '部屋から：傾くのは機体'; fitF(g, say, nar ? 17 : 21, w - 66); g.fillText(say, x, nar ? 32 : 40); g.font = `700 14px ${FONT}`; const a = Math.round(Math.abs(roll)), c = Math.round(Math.abs(pit)); g.fillText(a < 1 ? '左右は水平' : (roll > 0 ? '右' : '左') + `に ${a}°`, x, nar ? 56 : 66); g.fillText(c < 3 ? '前後はほぼ水平' : pit > 0 ? `機首上げ ${c}°：${nar ? '' : '線が下がり、'}空が増える` : `機首下げ ${c}°：${nar ? '' : '線が上がり、'}地面が増える`, x, nar ? 77 : 88); g.restore(); };
  }, { fov:25, orbit:false, env:.62, sun:1.9, sunAt:[-4.5, 8, 6], shadow:6, fit:1.0, still:2.4, cls:'mx-s-meter-ball', label:'輪切りの白い飛行機の胴に、空と地面をぬり分けた球が入っている。機体が左右に傾いても球は傾かず、機首を上げると水平の線が下がって空が増える。操縦席の視点では、球と部屋が傾いて見える' }); st = MX.panel(el, [['v', '見る場所', ['自動で移る', '部屋から', '操縦席から']]]); return stop; },
  recipe:[['傾き', '左右は 右42° → 左36°、前後は −8〜13°。1回の操縦が 8秒'], ['見る場所', '1.25秒で部屋から操縦席へ移る。その間も機体は動き続ける'], ['球の左右', '部屋に対して回さない（機体から見ると、傾きと逆に回る）'], ['球の前後', '機体に対して、機体と同じ角度だけ逆向き。部屋に対しては、機体の2倍（上に13°なら26°）'], ['ふちの目もり', '左右に 10・20・30・45・60°'], ['色', '部屋 #b4c5c1・白い機体・空 #5aa3cc・土 #a8622f・印 #f0601a']],
  reduce:'機体が右に大きく傾いた、部屋からの1枚で止めます。',
  prompt:`飛行機の「姿勢指示器」のしくみを、three.js の3Dの展示模型として作ってください。伝えたいこと：「左右に傾いているのは球ではなく機体。どこから見るかで、傾いて見える物が変わる」。
・淡い青緑 #b4c5c1 の展示室。奥の壁に、目の高さの白い線を1本（本物の地平線の役）。床・窓・やわらかい影。
・主役は、胴を輪切りにして後ろから見た白い機体。胴の丸い口の中に、直径いっぱいの球。球は上半分が空色 #5aa3cc、下半分が土色 #a8622f、境目に白い水平線、10度ごとに短い線と数字。口のふちに 10・20・30・45・60度の目もり。球のすぐ前に、オレンジ #f0601a の短い印（左右の翼は、球の半分までのまっすぐな棒。中央に点。機体に固定）。左右に翼とエンジン。
・動き：機体のグループだけを、左右（ロール）と前後（ピッチ）に回す。右に42度 → 少し止まる → 左に36度 → 戻る、を8秒で。球は左右には一切回さない。前後は、機体の角度の2倍を、機首が上がる向きに球へかける（＝機体から見ると同じ角度だけ逆向き）。こうすると、機首を上げた時に水平線が印より下がり、空が広く見える。本物も、こまの動きを帯や歯車で逆向きに伝えている。球を後ろから支えるしんちゅうの枠は、前後の傾きだけ機体に合わせる。
・見せ場：1回目の操縦は部屋に固定したカメラ、2回目は機体に固定したカメラ（機体の回転をそのままカメラの回転にする）。間は1.25秒かけて、位置と向きの両方をなめらかに移す。操縦席の視点では、印とふちが止まり、球と部屋全体が反対に傾く。
・左上に「部屋から：傾くのは機体」「操縦席から：傾くのは球と部屋」と、いまの角度、「機首上げ 13°：線が下がり、空が増える」。言葉は、カメラがどちらにあるかで切り替える。
・ボタンで「自動で移る／部屋から／操縦席から」を選べる。スマホの幅では翼を短くして、球を大きく見せる。`,
  code:`plane.rotation.set(pitch, 0, -roll);        // 動かすのは機体だけ
ball.rotation.set(2 * pitch, 0, 0);         // 左右は回さない。前後は逆向きに伝える（機首上げで空が増える）
seat.set(0, 0, 9.2).applyQuaternion(plane.quaternion);
camera.position.copy(roomView).lerp(seat, k);                 // k：0=部屋、1=操縦席
camera.quaternion.copy(roomLook).slerp(plane.quaternion, k);  // 機体と同じ回転にすると、球が回って見える` });

/* ---------- 6. 気圧計（写実の2D） ---------- 引っかかる針は、ばね＋かわいたまさつ。たたくと、まさつが一瞬だけ消える */
items.push({ grp:2, name:'気圧計：たたくと針が飛んで追いつく', en:'Tapping an Aneroid Barometer', h:470, wide:true, tags:['2D', 'まさつ', '針', '触れる'],
  desc:'あらしが近づくと気圧が下がり、中の金属の箱はなめらかにふくらみます。ところが、文字盤の青い針は<b>細かなまさつで引っかかり、遅れます</b>。ガラスを軽くたたくと、まさつが一瞬だけ外れて針が飛び、行き過ぎて、ゆれながら本当の値で止まります。赤い三角が本当の気圧、金色の針がたたく前の位置です。文字盤か、下のボタンを押してたたけます。「ためて、きっかけで一気に動く」針は、更新を知らせる場面に使えます。',
  init:(el) => { let tapNow = null; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, R = nar ? w * .43 : h * .455, cx = nar ? w / 2 : w * .315, cy = nar ? R + 62 : h * .5, ang = (p) => (-90 + (p - 1000) * 3.3) * RAD, Q = nar ? { x:12, y:cy + R + 20, w:w - 24, h:h - cy - R - 32 } : { x:w * .615, y:h * .36, w:w * .355, h:h * .54 };
    const pol = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
    // 壁紙と窓の光。晴れとあらしの2枚を重ねて、気圧で混ぜる
    const WIN = nar ? [w * .05, 0, w * .9, h * .62] : [w * .06, -h * .1, w * .52, h * 1.12];
    const wall = (storm) => sprite(w, h, dpr, (c) => { c.fillStyle = storm ? '#4a2224' : '#7a3330'; c.fillRect(0, 0, w, h); const u = 52; for (let j = -1; j < h / u + 1; j++) for (let i = -1; i < w / u + 1; i++){ const x = (i + (j % 2 ? .5 : 0)) * u, y = j * u; c.save(); c.translate(x, y); c.fillStyle = storm ? 'rgba(20,6,10,.32)' : 'rgba(60,16,18,.34)'; c.beginPath(); for (let k = 0; k < 4; k++){ c.rotate(PI / 2); c.moveTo(0, 0); c.bezierCurveTo(9, -5, 9, -17, 0, -22); c.bezierCurveTo(-9, -17, -9, -5, 0, 0); } c.fill(); c.fillStyle = storm ? 'rgba(190,140,100,.14)' : 'rgba(236,180,120,.24)'; c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill(); c.restore(); }
      const [X, Y, W, H] = WIN; c.save(); c.transform(1, .1, -.22, 1, h * .1, 0); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++){ const l = c.createLinearGradient(X, Y, X + W, Y + H); l.addColorStop(0, storm ? 'rgba(150,170,185,.16)' : 'rgba(255,214,150,.42)'); l.addColorStop(1, storm ? 'rgba(150,170,185,.07)' : 'rgba(255,200,130,.2)'); c.fillStyle = l; c.fillRect(X + i * W / 2 + 7, Y + j * H / 3 + 7, W / 2 - 14, H / 3 - 14); } c.restore();
      const v = c.createRadialGradient(cx, cy, R, cx, cy, w * .8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,0,4,.45)'); c.fillStyle = v; c.fillRect(0, 0, w, h); }), W0 = wall(false), W1 = wall(true);
    const metal = (c, r, stops) => { const q = c.createConicGradient(-PI * .75, 0, 0); stops.forEach(([a, b]) => q.addColorStop(a, b)); c.fillStyle = q; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }, BR = [[0, '#fff0c0'], [.12, '#d9a548'], [.3, '#8b5a1d'], [.42, '#c98f38'], [.5, '#f0cf7c'], [.62, '#a26c26'], [.8, '#6d4315'], [.92, '#d39c40'], [1, '#fff0c0']];
    const SZ = R * 1.16, body = sprite(SZ * 2, SZ * 2, dpr, (c) => { c.translate(SZ, SZ); c.shadowColor = 'rgba(10,0,2,.6)'; c.shadowBlur = R * .12; c.shadowOffsetX = R * .035; c.shadowOffsetY = R * .07; metal(c, R, BR); c.shadowColor = 'transparent'; metal(c, R * .955, BR.map(([a, b]) => [mod(a + .5, 1.0001), b]).sort((a, b) => a[0] - b[0])); metal(c, R * .925, BR);
      const r0 = R * .895, l = c.createRadialGradient(-R * .3, -R * .35, R * .2, 0, 0, r0); l.addColorStop(0, '#fffdf4'); l.addColorStop(1, '#e8e0cb'); c.fillStyle = l; c.beginPath(); c.arc(0, 0, r0, 0, TAU); c.fill();
      c.strokeStyle = '#20222a'; c.fillStyle = '#20222a'; for (let p = 960; p <= 1040; p++){ const a = ang(p), T = p % 10 === 0, F = p % 5 === 0; c.lineWidth = T ? 2 : 1; c.beginPath(); c.moveTo(...pol(R * .85, a)); c.lineTo(...pol(R * (T ? .785 : F ? .805 : .825), a)); c.stroke(); } c.lineWidth = 1; c.beginPath(); c.arc(0, 0, R * .85, ang(960), ang(1040)); c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle'; const put = (s, r, a, f) => { c.save(); c.rotate(a + PI / 2); c.font = f; c.fillText(s, 0, -r); c.restore(); }; for (let p = 960; p <= 1040; p += 10) put(p % 100 === 0 ? p : String(p).slice(-3).replace(/^0/, ''), R * .725, ang(p), `700 ${Math.max(12, R * .066)}px Georgia, serif`);
      const word = (s, p, k) => { const f = Math.max(12, R * .07), st = f * 1.12 / (R * .6), n = [...s]; n.forEach((ch, i) => put(ch, R * .6, ang(p) + (i - (n.length - 1) / 2) * st, `800 ${f}px ${FONT}`)); }; word('あらし', 966); word('雨', 983); word('変わりやすい', 1000); word('晴れ', 1017); word('よく晴れ', 1034); c.font = `700 ${Math.max(12, R * .058)}px ${FONT}`; c.fillText('hPa', 0, R * .72);
      // 中を見せる丸い窓：板・箱・ばね
      metal(c, R * .505, BR); const q = c.createLinearGradient(-R * .4, -R * .4, R * .4, R * .4); q.addColorStop(0, '#d8b66c'); q.addColorStop(.5, '#a67c36'); q.addColorStop(1, '#6e4d1d'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, R * .475, 0, TAU); c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,240,190,.09)'; for (let i = -60; i < 60; i++){ c.lineWidth = .8; c.beginPath(); c.moveTo(-R, i * 4); c.lineTo(R, i * 4 + 30); c.stroke(); }
      for (const [k, a, b] of [[.27, '#f7f8f6', '#6d7478'], [.235, '#7b8286', '#eef0ee'], [.2, '#f7f8f6', '#777e82'], [.165, '#7b8286', '#eef0ee'], [.13, '#fbfbf8', '#838a8d'], [.09, '#8a9195', '#f3f4f1'], [.05, '#fbfbf8', '#90979a']]){ const l2 = c.createLinearGradient(-R * k, -R * k + R * .12, R * k, R * k + R * .12); l2.addColorStop(0, a); l2.addColorStop(1, b); c.fillStyle = l2; c.beginPath(); c.arc(0, R * .13, R * k, 0, TAU); c.fill(); }
      for (const [x, y] of [[-.36, -.12], [.36, -.12], [-.2, .38], [.2, .38]]){ metal(c, 0, BR); c.save(); c.translate(x * R, y * R); metal(c, R * .036, [[0, '#fff'], [.5, '#64686b'], [1, '#fff']]); c.strokeStyle = '#33373a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-R * .022, R * .012); c.lineTo(R * .022, -R * .012); c.stroke(); c.restore(); } c.restore();
      const e = c.createRadialGradient(0, 0, R * .8, 0, 0, R * .9); e.addColorStop(0, 'rgba(60,40,10,0)'); e.addColorStop(1, 'rgba(60,40,10,.32)'); c.fillStyle = e; c.beginPath(); c.arc(0, 0, r0, 0, TAU); c.fill(); const e2 = c.createRadialGradient(0, 0, R * .36, 0, 0, R * .476); e2.addColorStop(0, 'rgba(30,14,0,0)'); e2.addColorStop(1, 'rgba(30,14,0,.55)'); c.fillStyle = e2; c.beginPath(); c.arc(0, 0, R * .476, 0, TAU); c.fill(); });
    const hub = sprite(R * .1, R * .1, dpr, (c) => { c.translate(R * .05, R * .05); metal(c, R * .045, BR); });
    const glass = sprite(R * 2, R * 2, dpr, (c) => { c.translate(R, R); c.beginPath(); c.arc(0, 0, R * .895, 0, TAU); c.clip(); const l = c.createLinearGradient(-R * .7, -R * .8, R * .1, R * .2); l.addColorStop(0, 'rgba(255,255,255,.34)'); l.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = l; c.beginPath(); c.moveTo(-R, -R); c.lineTo(R * .35, -R); c.bezierCurveTo(-R * .1, -R * .4, -R * .5, -R * .05, -R, R * .3); c.fill(); });
    const hand = (col, hi, long, tail) => sprite(R * 2, R * .3, dpr, (c) => { c.translate(R, R * .15); const f = (o) => { c.beginPath(); c.moveTo(R * long, o); c.lineTo(R * .5, R * .016 + o); c.lineTo(R * .06, R * .024 + o); c.arc(0, o, R * .052, .4, PI - .4); c.lineTo(-R * tail, R * .02 + o); c.arc(-R * tail - R * .04, o, R * .046, .5, TAU - .5); c.lineTo(-R * .06, -R * .02 + o); c.arc(0, o, R * .052, PI + .4, -.4); c.lineTo(R * .06, -R * .024 + o); c.lineTo(R * .5, -R * .016 + o); c.closePath(); }; const l = c.createLinearGradient(0, -R * .05, 0, R * .05); l.addColorStop(0, hi); l.addColorStop(.5, col); l.addColorStop(1, '#0b1020'); c.fillStyle = l; f(0); c.fill(); }), needle = hand('#1d3f86', '#7fa6e6', .79, .22), gold = hand('#c58f2e', '#fff0b8', .74, .1), shadow = sprite(R * 2, R * .3, dpr, (c) => { c.translate(R, R * .15); c.fillStyle = 'rgba(40,20,0,.32)'; c.beginPath(); c.moveTo(R * .79, 0); c.lineTo(R * .06, R * .028); c.arc(0, 0, R * .055, .5, PI - .5); c.lineTo(-R * .24, R * .02); c.arc(-R * .26, 0, R * .046, 0, TAU); c.lineTo(-R * .06, -R * .02); c.lineTo(R * .06, -R * .028); c.closePath(); c.fill(); });
    // 気圧の変わり方（26秒で、あらしが来て去る）
    const LOOP = 26, pr = (t) => track([[0, 1014], [6, 992], [12, 968], [13.6, 968], [19, 992], [24.6, 1014], [26, 1014]], mod(t + 1.6, LOOP), (k) => lerp(k, ease.inOutSine(k), .5)), w0 = TAU * 1.9, HOLD = 11;
    let x = 1018, v = 0, fr = 1, last = 99, old = 1018, sh = 0, hit = S.ptr.hit, wait = 0, rings = [], mine = 0;
    const tap = (px, py) => { last = 0; old = x; fr = 0; sh = 1; rings.push({ x:px ?? cx + R * .34, y:py ?? cy - R * .3, a:0 }); }; tapNow = () => { mine = 8; tap(); };
    S.sim = (dt, t) => { const p = pr(t); if (S.ptr.hit !== hit){ hit = S.ptr.hit; if (Math.hypot(S.ptr.px - cx, S.ptr.py - cy) < R){ mine = 8; tap(S.ptr.px, S.ptr.py); } } mine = Math.max(0, mine - dt); wait = Math.abs(p - x) > 9 && Math.abs(v) < .5 ? wait + dt : 0; last += dt; if (!mine && wait > .15 && last > 2) tap(); fr = last < 1.7 ? .01 : clamp(fr + dt * 3);
      for (let i = 0; i < 6; i++){ const H = dt / 6, f = w0 * w0 * (p - x), lim = w0 * w0 * HOLD * fr; if (Math.abs(v) < .6 && Math.abs(f) < lim) v = 0; else { v += (f - 2 * .1 * w0 * v) * H; const k = w0 * w0 * .5 * fr * H; v = Math.abs(v) < k ? 0 : v - Math.sign(v) * k; } x += v * H; }
      sh = damp(sh, 0, 7, dt); rings.forEach(r => r.a += dt); rings = rings.filter(r => r.a < .7); };
    const rain = [...Array(70)].map((_, i) => { const r = rng(i + 3); return [r(), r(), .6 + r() * .7]; });
    S.frame = (dt, t) => { const p = pr(t), storm = sm(1002, 976, p); if (storm < .995) g.drawImage(W0, 0, 0, w, h); if (storm > .005){ g.globalAlpha = storm; g.drawImage(W1, 0, 0, w, h); } g.globalAlpha = 1;
      if (storm > .3){ const [X, Y, W, H] = WIN; g.save(); g.transform(1, .1, -.22, 1, h * .1, 0); g.beginPath(); g.rect(X, Y, W, H); g.clip(); g.strokeStyle = `rgba(200,215,225,${.2 * sm(.3, .8, storm)})`; g.lineWidth = 1.4; g.beginPath(); for (const [a, b, k] of rain){ const y = mod(b + t * k * .55, 1.1) * H + Y; g.moveTo(X + a * W, y); g.lineTo(X + a * W - 3, y + 16 * k); } g.stroke(); g.restore(); }
      const ox = Math.sin(t * 74) * sh * 2.2, oy = Math.cos(t * 61) * sh * 1.6; g.save(); g.translate(cx + ox, cy + oy); g.drawImage(body, -SZ, -SZ, SZ * 2, SZ * 2);
      // 窓の中：箱の上のてこ → くさり → 針の軸
      const la = (-14 - (p - 1000) * .32) * RAD, L0 = [-R * .3, R * .13], tip = [L0[0] + Math.cos(la) * R * .56, L0[1] + Math.sin(la) * R * .56]; g.lineCap = 'round'; g.strokeStyle = 'rgba(30,14,0,.4)'; g.lineWidth = R * .05; g.beginPath(); g.moveTo(L0[0] + 3, L0[1] + 5); g.lineTo(tip[0] + 3, tip[1] + 5); g.stroke(); g.strokeStyle = '#4f565a'; g.lineWidth = R * .05; g.beginPath(); g.moveTo(...L0); g.lineTo(...tip); g.stroke(); g.strokeStyle = '#dfe4e4'; g.lineWidth = R * .018; g.beginPath(); g.moveTo(L0[0], L0[1] - R * .01); g.lineTo(tip[0], tip[1] - R * .01); g.stroke();
      g.strokeStyle = '#2d2417'; g.lineWidth = 2.4; g.setLineDash([3, 2.4]); g.beginPath(); g.moveTo(...tip); g.lineTo(R * .05, -R * .035); g.stroke(); g.setLineDash([]);
      // 本当の気圧（赤い三角）
      const ta = ang(p); g.save(); g.rotate(ta); g.fillStyle = '#d3301c'; g.strokeStyle = '#fff6e4'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(R * .835, 0); g.lineTo(R * .925, -R * .042); g.lineTo(R * .925, R * .042); g.closePath(); g.fill(); g.stroke(); g.restore();
      // 針の遅れを、うすい赤の弧で
      const a0 = ang(x), d = p - x; if (Math.abs(d) > .4){ g.strokeStyle = 'rgba(211,48,28,.5)'; g.lineWidth = R * .05; g.lineCap = 'butt'; g.beginPath(); g.arc(0, 0, R * .872, Math.min(a0, ta), Math.max(a0, ta)); g.stroke(); }
      const H = R * .15; for (const [im, a, o, al] of [[shadow, ang(old), 3, .6], [gold, ang(old), 0, 1], [shadow, a0, 7, 1], [needle, a0, 0, 1]]){ g.save(); g.translate(o * .6, o); g.rotate(a); g.globalAlpha = al; g.drawImage(im, -R, -H, R * 2, H * 2); g.restore(); } g.globalAlpha = 1; g.drawImage(hub, -R * .05, -R * .05, R * .1, R * .1); g.drawImage(glass, -R, -R, R * 2, R * 2); g.restore();
      for (const r of rings) for (const k of [0, .1]){ const a = r.a - k; if (a < 0) continue; g.strokeStyle = `rgba(255,255,255,${.85 * (1 - a / .7)})`; g.lineWidth = 3 * (1 - a / .7) + .5; g.beginPath(); g.arc(r.x, r.y, 6 + a * R * .7, 0, TAU); g.stroke(); }
      // 横から見た箱：なめらかにふくらむ（動きは大きく見せている）
      g.save(); g.fillStyle = 'rgba(12,0,2,.4)'; g.fillRect(Q.x + 5, Q.y + 7, Q.w, Q.h); g.fillStyle = '#f3ead4'; g.fillRect(Q.x, Q.y, Q.w, Q.h); g.strokeStyle = '#b98a3c'; g.lineWidth = 5; g.strokeRect(Q.x + 2.5, Q.y + 2.5, Q.w - 5, Q.h - 5); g.beginPath(); g.rect(Q.x + 5, Q.y + 5, Q.w - 10, Q.h - 10); g.clip();
      const by = Q.y + Q.h - (nar ? 22 : 30), bx = Q.x + Q.w * .3, bw = Q.w * (nar ? .2 : .22), th = lerp(Q.h * .2, Q.h * .335, inv(1012, 970, p)), n = 5; g.fillStyle = '#7b5a28'; g.fillRect(Q.x, by, Q.w, 60);
      const side = (s) => [...Array(n + 1)].map((_, i) => { const u = i / n; return [bx + s * bw * (1 - .04 * (i % 2)), by - 4 - u * th]; }), l = g.createLinearGradient(bx - bw, 0, bx + bw, 0); l.addColorStop(0, '#7d8589'); l.addColorStop(.3, '#f6f8f7'); l.addColorStop(.7, '#aab1b4'); l.addColorStop(1, '#5c6468'); g.fillStyle = l; g.strokeStyle = '#30373b'; g.lineWidth = 1.6; g.beginPath(); const A = side(-1), B = side(1).reverse(), bulge = th * .06; g.moveTo(...A[0]); for (let i = 1; i <= n; i++){ const m = [(A[i][0] - 5), (A[i][1] + A[i - 1][1]) / 2]; g.quadraticCurveTo(m[0] - 3, m[1], ...A[i]); } g.quadraticCurveTo(bx, by - 4 - th - bulge * 2, ...B[0]); for (let i = 1; i <= n; i++){ const m = [(B[i][0] + 5), (B[i][1] + B[i - 1][1]) / 2]; g.quadraticCurveTo(m[0] + 3, m[1], ...B[i]); } g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(48,55,59,.45)'; g.lineWidth = 1; for (let i = 1; i < n; i++){ g.beginPath(); g.moveTo(A[i][0], A[i][1]); g.quadraticCurveTo(bx, A[i][1] - bulge * i / n * 2, side(1)[i][0], A[i][1]); g.stroke(); }
      const ty = by - 4 - th - bulge - 7, fx = Q.x + Q.w * .07, fy = by - Q.h * .315, sl = (ty - fy) / (bx - fx), ex = Q.x + Q.w * .8, ey = fy + sl * (ex - fx); g.fillStyle = '#8b6428'; g.fillRect(fx - 5, fy, 10, by - fy); g.lineCap = 'round'; g.strokeStyle = '#30373b'; g.lineWidth = 8; g.beginPath(); g.moveTo(fx, fy); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = '#c9d0d1'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#30373b'; g.beginPath(); g.arc(fx, fy, 5, 0, TAU); g.fill(); g.fillRect(bx - 3, ty, 6, 8); g.fillStyle = '#d3301c'; g.beginPath(); g.arc(ex, ey, 6, 0, TAU); g.fill();
      g.fillStyle = '#2b1c10'; g.font = `800 13px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(nar ? '横から見た箱：なめらかに動く' : '横から見た箱（動きは大きく見せています）', Q.x + 14, Q.y + 13); g.restore();
      const stuck = Math.abs(v) < .5, say = last < 1.9 ? 'たたくと、針が飛んで追いつく' : Math.abs(d) > 1 && d * (pr(t + .3) - pr(t)) < 0 ? '針は、少し行き過ぎて止まった' : Math.abs(d) > 1 ? (nar ? '' : '気圧は') + (d < 0 ? '下がったのに、針が動かない' : '上がったのに、針が動かない') : '針と気圧が合っている'; g.fillStyle = '#fff1dc'; g.textBaseline = 'alphabetic'; fitF(g, say, nar ? 16 : 20, nar ? w - 66 : Q.w); const X = nar ? 14 : Q.x, Y = nar ? 28 : Q.y - 62; g.fillText(say, X, Y); g.font = `700 14px ${FONT}`; g.fillText(`気圧 ${Math.round(p)} hPa　針 ${Math.round(x)} hPa`, X, Y + 24); };
  }, { cls:'mx-s-meter-baro', still:.62, label:'しんちゅうの丸い気圧計。気圧が下がっても針は引っかかって遅れ、ガラスをたたくと飛んで、ゆれながら本当の値で止まる' });
    const bar = document.createElement('div'); bar.className = 'mx-ctl mx-seg'; const b = document.createElement('button'); b.type = 'button'; b.textContent = 'ガラスをたたく'; b.onclick = () => tapNow && tapNow(); bar.append(b); el.append(bar); return stop; },
  recipe:[['針の動き', '1秒に1.9回ゆれるばね、減衰 0.1。たたいてから3回ほどゆれて止まる'], ['引っかかり', '本当の値との差が 11hPa になるまで動かない（飛ぶ所を見せるための誇張）。自動では 9hPa ずれたらたたく。たたくと1.7秒だけ、まさつが約0になる'], ['気圧', '1014 → 968 → 1014hPa を26秒で。目もりは1hPaが3.3度'], ['色', '壁紙 #7a3330・しんちゅう・針 #1d3f86・本当の値 #d3301c']],
  reduce:'たたいた直後の、針が飛んだ1枚で止めます。',
  prompt:`古い真ちゅうの気圧計を、写真のような質感の Canvas 2D で作ってください。見せ場は「引っかかっていた針が、ガラスをたたいた瞬間に飛ぶ」ところ。
・見た目：臙脂の花柄の壁紙 #7a3330 に窓の光。真ちゅうの厚い輪、白いほうろうの文字盤（960〜1040hPa、上が1000、1hPa＝3.3度、「あらし・雨・変わりやすい・晴れ・よく晴れ」）。中央の丸い窓から、銀色の波形の箱・てこ・くさりが見える。青い鋼の針、たたく前の位置を示す金の針、外側に本当の気圧を示す小さな赤い三角。
・気圧は26秒で 1014→968→1014。始まりは、下がり始めた所から。下がるほど部屋を暗い青みに寄せ、窓の光の中に雨の筋を流す。
・針の計算：本当の値に向かうばね（1秒に1.9回・減衰0.1）に、かわいたまさつを足す。差が11hPaより小さく、止まっている時は、まったく動かさない。
・たたく：1.7秒だけまさつをほぼ0にする。針は加速して20度以上行き過ぎ、3回ほどゆれて止まる。同時に、ガラスに白い輪が2つ広がり、本体が2pxほど、すぐ消えるふるえ方をする。
・差が9hPaたまると自動でたたく（針が約30度飛ぶ）。文字盤のクリックと「ガラスをたたく」ボタンでもたたける。
・となりに「横から見た箱」の図。気圧が下がると箱がふくらみ、てこの先が上がる。こちらは引っかからず、なめらかに動かして、針との違いを見せる。
・「気圧は下がったのに、針が動かない」「たたくと、針が飛んで追いつく」は、差と、たたいてからの時間から切り替える。スマホの幅では図を下に置く。`,
  code:`const pull = w0 * w0 * (pressure - needle);        // 本当の値へ引くばね
const hold = w0 * w0 * 11 * friction;               // まさつが耐えられる力
if (Math.abs(speed) < .6 && Math.abs(pull) < hold) speed = 0;   // 引っかかったまま
else speed += (pull - 2 * .1 * w0 * speed) * dt;    // 外れると、行き過ぎてゆれる
needle += speed * dt;
function tap() { friction = 0; sinceTap = 0; }       // たたくと、まさつが一瞬消える
friction = sinceTap < 1.7 ? .01 : Math.min(1, friction + dt * 3);` });

/* ---------- 7. 心電図（紙の帯） ---------- 1本の矢印の影を、3つの方向へまっすぐ落として波にする */
items.push({ name:'心電図：1本の矢印の影が、3本の波になる', en:'One Heart Vector, Three ECG Leads', h:470, wide:true, tags:['2D', '紙', '投影', '医療'],
  desc:'心臓が1回打つあいだに、電気の向きと強さは1本の矢印のように動き、3つの輪をえがきます。小さな輪のP（緑）、大きく速い輪のQRS（黒）、ゆっくりした輪のT（青）です。体に付ける3組の電極は、<b>この同じ矢印を、3つの方向から見ています</b>。矢印の先から3本の点線をまっすぐ落とすと、それぞれの紙に波が描かれます。3方向へ流れる紙の形がちがうのは、見る向きがちがうだけです。「1つの元から、いくつもの見え方が出る」ことを伝える図の手本になります。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, cx = w * .5, cy = nar ? 256 : h * .575, OFF = nar ? Math.min(84, w * .3) : 102, TOP = nar ? 46 : 0, u = OFF * .92, mm = u / 10, HP = OFF * 1.06, HM = OFF * .5, ink = '#26222a', red = '#c9261c', SLOW = 5, V = 25 * mm / SLOW, bg = '#e7a896';      // u：1mV の長さ。紙は1mV=10mm、25mm/秒（5倍ゆっくり）
    // 誘導の向き（下が+90度）：I は0度、II は60度、III は120度。紙は、その向きと直角に、外へ流れる
    const LD = [{ n:'I', a:0, f:-90 }, { n:'II', a:60, f:150 }, { n:'III', a:120, f:30 }].map(l => ({ ...l, x:Math.cos(l.a * RAD), y:Math.sin(l.a * RAD), fx:Math.cos(l.f * RAD), fy:Math.sin(l.f * RAD) }));
    // 心臓の矢印：ガウス形の山を足した見本用の形。[中心秒, 幅秒, 強さmV, 向き度]
    const W = [[.1, .024, .2, 62], [.14, .02, .1, 30], [.233, .0085, .17, 205], [.253, .012, .68, 8], [.271, .0125, .84, 66], [.292, .011, .44, 190], [.31, .010, .12, 262], [.53, .052, .36, 36], [.58, .038, .2, 58]], BEAT = .76, GRN = '#17714a', BLU = '#2458a6', hue = (q) => q < .19 ? GRN : q > .37 && q < .72 ? BLU : ink;
    const vec = (s) => { const q = mod(s, BEAT); let x = 0, y = 0; for (const [c, k, a, d] of W){ const e = a * Math.exp(-(((q - c) / k) ** 2) / 2); x += e * Math.cos(d * RAD); y += e * Math.sin(d * RAD); } return [x, y]; };
    const back = sprite(w, h, dpr, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); const r = rng(12); for (let i = 0; i < w * h / 60; i++){ c.fillStyle = r() < .5 ? 'rgba(255,240,225,.10)' : 'rgba(120,40,30,.05)'; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } });
    const LEN = Math.hypot(w, h) * .72, strip = sprite(LEN + 10 * mm, HP + HM, dpr, (c) => { c.fillStyle = '#fffaf2'; c.fillRect(0, 0, LEN + 10 * mm, HP + HM); for (const [k, col, lw] of [[1, 'rgba(226,120,108,.24)', .8], [5, 'rgba(214,92,82,.55)', 1]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let x = 0; x <= LEN + 10 * mm; x += mm * k){ c.moveTo(x, 0); c.lineTo(x, HP + HM); } for (let y = HM % (mm * k); y < HP + HM; y += mm * k){ c.moveTo(0, y); c.lineTo(LEN + 10 * mm, y); } c.stroke(); } });
    // 線は1拍ごとに同じ形がくり返すので、先に描いておき、ずらして見せる
    const VB = V * SLOW * BEAT, wave = LD.map(l => sprite(LEN + VB, HP + HM, dpr, (c) => { c.lineWidth = nar ? 2.4 : 3; c.lineJoin = 'round'; c.lineCap = 'round'; let was = null; for (let d = 0; d <= LEN + VB; d += .8){ const [a, b] = vec(-d / (V * SLOW)), y = HM + (a * l.x + b * l.y) * u, k = hue(mod(-d / (V * SLOW), BEAT)); if (k !== was){ if (was){ c.lineTo(d, y); c.stroke(); } c.strokeStyle = was = k; c.beginPath(); c.moveTo(d, y); } else c.lineTo(d, y); } c.stroke(); }));
    const dial = sprite(OFF * 3, OFF * 3, dpr, (c) => { c.translate(OFF * 1.5, OFF * 1.5); c.fillStyle = '#fff4e6'; c.beginPath(); c.arc(0, 0, OFF * .93, 0, TAU); c.fill(); c.save(); c.clip(); for (const l of LD){ c.strokeStyle = 'rgba(38,34,42,.2)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-l.x * OFF, -l.y * OFF); c.lineTo(l.x * OFF, l.y * OFF); c.stroke(); } c.restore(); c.lineJoin = 'round';
      for (const [a0, a1, col, fl, lw] of [[.19, .37, ink, 'rgba(38,34,42,.05)', 1.8], [.37, .74, BLU, 'rgba(36,88,166,.22)', 2], [.02, .19, GRN, 'rgba(23,113,74,.35)', 2]]){ c.beginPath(); for (let i = 0; i <= 400; i++){ const [a, b] = vec(lerp(a0, a1, i / 400)); c.lineTo(a * u, b * u); } c.fillStyle = fl; c.fill(); c.strokeStyle = col; c.globalAlpha = .75; c.lineWidth = lw; c.stroke(); c.globalAlpha = 1; }
      // 輪の名札（引き出し線つき）
      c.font = `900 ${nar ? 13 : 15}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [n, q, X, Y, col] of [['P', .11, -.3, .52, GRN], ['T', .545, .5, -.42, BLU], ['QRS', .3, -.52, -.36, ink]]){ const [a, b] = vec(q), r = Math.hypot(a * u - X * OFF, b * u - Y * OFF), k = (nar ? 11 : 13) / r; c.strokeStyle = col; c.lineWidth = 1.2; c.beginPath(); c.moveTo(a * u, b * u); c.lineTo(lerp(X * OFF, a * u, k), lerp(Y * OFF, b * u, k)); c.stroke(); c.fillStyle = col; c.fillText(n, X * OFF, Y * OFF); } });
    const s0 = .24 + BEAT * 6; const arrow = (x0, y0, x1, y1, lw, hd) => { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), H = Math.min(hd, L * .7); g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * H * .7, y1 - Math.sin(a) * H * .7); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - .42) * H, y1 - Math.sin(a - .42) * H); g.lineTo(x1 - Math.cos(a + .42) * H, y1 - Math.sin(a + .42) * H); g.closePath(); g.fill(); };
    S.frame = (dt, t) => { const s = s0 + t / SLOW, [vx, vy] = vec(s), X = cx + vx * u, Y = cy + vy * u, q = mod(s, BEAT); g.drawImage(back, 0, 0, w, h);
      // 3本の紙：影 → 紙 → 線
      const at = (l, dx, dy) => { const d = Math.sign(-Math.sin(l.f * RAD) * l.x + Math.cos(l.f * RAD) * l.y); g.translate(cx + l.fx * OFF + dx, cy + l.fy * OFF + dy); g.rotate(l.f * RAD); g.scale(1, d); };      // 紙の座標：x＝流れる向き、y＝誘導の＋の向き
      g.save(); g.beginPath(); g.rect(0, TOP, w, h); g.clip(); for (const l of LD){ g.save(); at(l, 5, 8); g.fillStyle = 'rgba(96,24,20,.2)'; g.fillRect(0, -HM, LEN, HP + HM); g.restore(); }
      for (const l of LD){ g.save(); at(l, 0, 0); g.beginPath(); g.rect(-4, -HM, LEN, HP + HM); g.clip(); g.drawImage(strip, mod(s * V * SLOW, 5 * mm) - 5 * mm, -HM, LEN + 10 * mm, HP + HM); g.strokeStyle = 'rgba(38,34,42,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(LEN, 0); g.stroke();
        g.drawImage(wave[LD.indexOf(l)], q * V * SLOW - VB, -HM, LEN + VB, HP + HM); g.fillStyle = '#7a1b16'; g.fillRect(-4, -HM, 4, HP + HM); g.restore(); }
      // まん中の円：矢印の通った輪
      g.restore(); g.drawImage(dial, cx - OFF * 1.5, cy - OFF * 1.5, OFF * 3, OFF * 3);
      g.lineCap = 'round'; for (let i = 0, a = vec(s), b; i < 40; i++, a = b){ b = vec(s - (i + 1) * .0028); if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < .002) continue; g.strokeStyle = `rgba(201,38,28,${.9 * (1 - i / 40)})`; g.lineWidth = 4.5 * (1 - i / 60); g.beginPath(); g.moveTo(cx + a[0] * u, cy + a[1] * u); g.lineTo(cx + b[0] * u, cy + b[1] * u); g.stroke(); }
      // 矢印の先から、それぞれの紙へまっすぐ
      for (const l of LD){ const v = vx * l.x + vy * l.y, ox = cx + l.fx * OFF + l.x * v * u, oy = cy + l.fy * OFF + l.y * v * u; g.strokeStyle = red; g.setLineDash([4, 5]); g.lineWidth = 1.8; g.beginPath(); g.moveTo(X, Y); g.lineTo(ox, oy); g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(201,38,28,.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx + l.fx * OFF, cy + l.fy * OFF); g.lineTo(ox, oy); g.stroke(); g.fillStyle = red; g.strokeStyle = '#fff4e6'; g.lineWidth = 2; g.beginPath(); g.arc(ox, oy, nar ? 5 : 6.5, 0, TAU); g.fill(); g.stroke(); }
      g.strokeStyle = g.fillStyle = red; if (Math.hypot(vx, vy) > .03) arrow(cx, cy, X, Y, nar ? 5 : 7, nar ? 15 : 20); g.fillStyle = ink; g.beginPath(); g.arc(cx, cy, nar ? 4 : 5, 0, TAU); g.fill();
      // 名札
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${nar ? 15 : 18}px Georgia, serif`; for (const l of LD){ const k = OFF + (nar ? 20 : 24), e = -HM + (nar ? 18 : 20), x = cx + l.fx * k + l.x * e, y = cy + l.fy * k + l.y * e; g.fillStyle = '#7a1b16'; g.beginPath(); g.roundRect(x - 15, y - 12, 30, 24, 3); g.fill(); g.fillStyle = '#fff4e6'; g.fillText(l.n, x, y + 1); g.fillStyle = '#7a1b16'; g.fillText('＋', cx + l.fx * (OFF + 14) + l.x * (HP - 11), cy + l.fy * (OFF + 14) + l.y * (HP - 11)); }
      const say = q > .04 && q < .19 ? 'P：心房が動く合図' : q >= .19 && q < .37 ? 'QRS：心室が一気に動く' : q >= .37 && q < .7 ? 'T：次にそなえて戻る' : '次の1拍を待つ'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; fitF(g, say, nar ? 17 : 21, w - 70); const x0 = nar ? 14 : 24, W1 = g.measureText(say).width; g.fillStyle = '#3a1210'; g.fillText(say, x0, nar ? 32 : 40);
      // I ＋ III ＝ II を、棒の長さで
      const I = vx, III = vx * LD[2].x + vy * LD[2].y, II = I + III, bx = nar ? 14 : 24, by = nar ? h - 104 : 78, zx = bx + (nar ? 60 : 84), k = nar ? 78 : 130, bar = (x, y, v, col) => { g.fillStyle = col; g.fillRect(Math.min(x, x + v * k), y, Math.abs(v * k), 15); }; 
      g.fillStyle = 'rgba(58,18,16,.55)'; g.fillRect(zx - 1, by - 6, 2, 62); bar(zx, by, I, '#7a1b16'); bar(zx + I * k, by, III, '#d9694f'); bar(zx, by + 32, II, ink); g.font = `800 13px ${FONT}`; g.fillStyle = '#3a1210'; g.fillText(nar ? 'I＋III' : 'I ＋ III', bx, by + 12); g.fillText('II', bx, by + 44); g.font = `600 ${nar ? 12 : 13}px ${FONT}`; g.fillText('いつも同じ長さ', bx, by + 76); g.font = `600 ${nar ? 12 : 13}px ${FONT}`; ['＋の側が、波の上（IIだけ裏がえし）', '作った波形です。診断には使えません'].forEach((s, i) => g.fillText(s, bx, nar ? by - 37 + i * 18 : by + 104 + i * 20));
      // 体のどこから見ているか
      const f = nar ? .62 : .92, mx = nar ? w - 62 : w - 112, my = nar ? h - 112 : 26; g.save(); g.translate(mx, my); g.scale(f, f); g.fillStyle = '#d4836f'; g.beginPath(); g.arc(0, 18, 17, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-9, 32); g.lineTo(9, 32); g.bezierCurveTo(12, 44, 60, 40, 64, 58); g.lineTo(74, 128); g.lineTo(56, 130); g.lineTo(46, 84); g.lineTo(42, 168); g.lineTo(-42, 168); g.lineTo(-46, 84); g.lineTo(-56, 130); g.lineTo(-74, 128); g.lineTo(-64, 58); g.bezierCurveTo(-60, 40, -12, 44, -9, 32); g.closePath(); g.fill(); const RA = [-56, 62], LA = [56, 62], LL = [0, 159]; g.lineJoin = 'round'; g.strokeStyle = '#fff4e6'; g.lineWidth = 3 / f * .8; g.beginPath(); g.moveTo(...RA); g.lineTo(...LA); g.lineTo(...LL); g.closePath(); g.stroke(); for (const p of [RA, LA, LL]){ g.fillStyle = '#7a1b16'; g.beginPath(); g.arc(...p, 7, 0, TAU); g.fill(); } g.fillStyle = '#3a1210'; g.font = `900 ${Math.round(14 / f)}px Georgia, serif`; g.textAlign = 'center'; g.fillText('I', 0, 57); g.fillText('II', -44, 124); g.fillText('III', 46, 124); g.strokeStyle = g.fillStyle = red; if (Math.hypot(vx, vy) > .05) arrow(0, 88, vx * 42, 88 + vy * 42, 5, 13); g.restore(); g.textAlign = 'left'; };
  }, { cls:'mx-s-meter-ecg', still:.16, label:'心臓の電気を表す赤い矢印が輪をえがき、その先から3つの方向へまっすぐ落とした点が、外へ流れる3本の記録紙に、ちがう形の波を描く' }),
  recipe:[['時間', '1拍 0.76秒（1分に約79回）を5倍ゆっくり。見本では約3.8秒'], ['紙', '1mV＝10mm、25mm/秒（心電図の紙の決まりと同じ割合）'], ['3つの向き', 'I は0°、II は60°、III は120°（右が0°、下が90°）。紙は直角の向きへ流れる'], ['計算', '波の高さ＝矢印のx×cos(向き)＋y×sin(向き)。いつも I＋III＝II'], ['色', '背景 #e7a896・紙 #fffaf2・線 #26222a・矢印 #c9261c']],
  reduce:'矢印がいちばん長く伸びた、QRSの1枚で止めます。',
  prompt:`心電図の「3つの誘導」が、同じ1本の矢印を別の向きから見た物だと分かる図を、Canvas 2D で作ってください。印刷物のような平らな絵にし、光らせない。
・背景はくすんだ桃色 #e7a896。中央にクリーム色の円。円の中で、赤い矢印 #c9261c が中心から伸び、先が輪をえがく。1拍は、小さなP → 大きく速いQRS → ゆっくりしたT。3つの輪は、P＝緑 #17714a、QRS＝黒、T＝青 #2458a6 で先に薄く描き、引き出し線で名前を付ける。紙の波も同じ色で分ける。通ったばかりの所を赤く濃くする。
・矢印の動きは、山の形の値をいくつか足して作る（例：QRS は 0.253秒に0.68mV・8度、0.271秒に0.84mV・66度、0.292秒に0.44mV・190度。Pは約0.25mV、Tは約0.45mV）。1拍は0.76秒、見本では5倍ゆっくり。
・3つの向き：I は0度（右）、II は60度（右下）、III は120度（左下）。円の外に、それぞれの向きと直角の方向へ流れる3本の記録紙（クリーム色に赤い1mmと5mmの方眼、うすい影）を、120度ずつ開いた形で置く。上・右下・左下へ、画面の外まで続く。
・矢印の先から、それぞれの紙の始まりの線へ、直角に赤い点線を下ろす。当たった所がペン先になり、紙が外へ流れるので波が残る。波の高さは「x×cos＋y×sin」で毎回計算し、別に用意した波形を流さない。
・左上に「P：心房が動く合図」「QRS：心室が一気に動く」「T：次にそなえて戻る」。その下に、I と III の棒をつないだ長さが、いつも II の棒と同じになる図。右上に、体のシルエットと、両腕と足の3点を結ぶ三角。スマホの幅でも3方向の形を保ち、棒と体の図は下に並べる。
・紙には「＋」の側を示す印を付ける（IIだけ、ほかと裏がえしの向きになる）。画面の中に「作った波形です。診断には使えません」と書く。`,
  code:`const [x, y] = heartVector(time);                    // 1本の矢印（mV）
for (const lead of [0, 60, 120]) {                   // I・II・III の向き
  const a = lead * RAD;
  const v = x * Math.cos(a) + y * Math.sin(a);       // その向きに落とした影の長さ
  drawPen(paperStart(lead), v);                      // 紙は、向きと直角に外へ流れる
}
// 向きが 0°・60°・120° なので、いつでも I + III = II` });

/* ---------- 8. レーダー（2色刷り・網点） ---------- 線が通った網点だけを、その時の反射で書きかえる */
items.push({ grp:2, name:'船のレーダー：線が通った所だけ、新しくなる', en:'Radar Sweep in Two-Colour Print', h:470, wide:true, tags:['2D', '網点', '残像', '更新'],
  desc:'紺と橙の2色で刷った海図の上に、レーダーの丸い画面を重ねました。回る線が通ると、電波のはね返りがある所の網点が大きくなり、次に線が来るまで、だんだん小さくなります。白い船の輪郭が本当の場所、橙の点が画面に写った姿です。<b>写っているのは、いつも少し前の場所</b>で、島の向こう側に入った船は写りません。「最後に確かめたのはいつか」を濃さで見せる方法は、古くなったデータの表示にも使えます。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, R = nar ? w * .455 : h * .455, cx = nar ? w / 2 : w * .63, cy = nar ? R + 84 : h * .5, navy = '#1b2d52', org = '#f0572a', paper = '#efe5cd';
    // 海図：島2つと右の海岸。単位は、画面の円の半径
    const isl = [[-.3, -.3, .19, .1, -.75, 3], [.17, .55, .13, .085, .3, 9], [-1.72, .55, .42, .2, -.25, 21]].map(([x, y, a, b, q, sd]) => ({ x, y, p:[...Array(73)].map((_, i) => { const u = i / 72 * TAU, k = 1 + .34 * noise(Math.cos(u) * 1.6 + sd * 7, Math.sin(u) * 1.6 + sd), X = Math.cos(u) * a * k, Y = Math.sin(u) * b * k; return [X * Math.cos(q) - Y * Math.sin(q), X * Math.sin(q) + Y * Math.cos(q)]; }) })), coast = (y) => .68 + .2 * noise(y * 1.5 + 4, 2.2) + .05 * noise(y * 6, 8) + (nar ? 1.4 * sm(.75, 1.15, y) : 0);
    const path = (c, o, k) => { c.beginPath(); o.p.forEach(([x, y]) => c.lineTo(cx + (o.x + x * k) * R, cy + (o.y + y * k) * R)); c.closePath(); }, shore = (c, d) => { c.beginPath(); for (let y = -8; y <= h + 8; y += 3) c.lineTo(cx + (coast((y - cy) / R) + d) * R, y); c.lineTo(w + 9, h + 9); c.lineTo(w + 9, -9); c.closePath(); };
    const mk = sprite(w, h, 1, (c) => { c.fillStyle = '#fff'; for (const o of isl){ path(c, o, 1); c.fill(); } shore(c, 0); c.fill(); }), MD = mk.getContext('2d').getImageData(0, 0, mk.width, mk.height).data, land = (x, y) => x >= 0 && y >= 0 && x < mk.width && y < mk.height && MD[((y | 0) * mk.width + (x | 0)) * 4 + 3] > 120;
    const lit = (x, y) => { const d = Math.hypot(x, y) * R; let th = 0; for (let q = 4; q < d - 3; q += 1.5) if (land(cx + x * R * q / d, cy + y * R * q / d)) th += 1.5; return Math.exp(-th / (R * .035)); };
    const screen = (c, sp, r, ang, col) => { c.fillStyle = col; const L = Math.hypot(w, h); c.beginPath(); for (let i = -L; i < L; i += sp) for (let j = -L; j < L; j += sp){ const x = w / 2 + i * Math.cos(ang) - j * Math.sin(ang), y = h / 2 + i * Math.sin(ang) + j * Math.cos(ang); if (x < -3 || y < -3 || x > w + 3 || y > h + 3) continue; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); };
    const chart = sprite(w, h, dpr, (c) => { c.fillStyle = paper; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(27,45,82,.34)'; c.lineWidth = 1; for (const d of [-.09, -.21, -.38]){ shore(c, d); c.stroke(); } for (const k of [1.25, 1.6, 2.1]){ path(c, isl[2], k); c.stroke(); } for (const f of [() => shore(c, 0), () => path(c, isl[2], 1)]){ c.save(); f(); c.clip(); c.fillStyle = '#e2c9a0'; c.fillRect(0, 0, w, h); screen(c, 5, 1.15, .7, 'rgba(240,87,42,.6)'); c.restore(); f(); c.strokeStyle = navy; c.lineWidth = 2; c.stroke(); }
      c.strokeStyle = 'rgba(27,45,82,.2)'; c.lineWidth = 1; c.beginPath(); for (let x = cx % 90; x < w; x += 90){ c.moveTo(x, 0); c.lineTo(x, h); } for (let y = cy % 90; y < h; y += 90){ c.moveTo(0, y); c.lineTo(w, y); } c.stroke();
      // 円の外のふち：方位の目もり
      c.fillStyle = paper; c.beginPath(); c.arc(cx, cy, R * 1.085, 0, TAU); c.fill(); c.strokeStyle = navy; c.lineWidth = 1.6; c.stroke(); for (let a = 0; a < 360; a += 5){ const q = a * RAD, k = a % 30 ? (a % 10 ? 1.035 : 1.05) : 1.085; c.lineWidth = a % 30 ? 1 : 2.4; c.beginPath(); c.moveTo(cx + Math.cos(q) * R, cy + Math.sin(q) * R); c.lineTo(cx + Math.cos(q) * R * k, cy + Math.sin(q) * R * k); c.stroke(); }
      c.fillStyle = navy; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill(); c.save(); c.clip(); c.strokeStyle = '#111c36'; c.lineWidth = R * .0052; c.beginPath(); for (let a = 0; a < 360; a += .25){ const q = a * RAD; for (let k = .1; k < 1; k += .012) if (lit(Math.cos(q) * k, Math.sin(q) * k) < .3){ c.moveTo(cx + Math.cos(q) * R * k, cy + Math.sin(q) * R * k); c.lineTo(cx + Math.cos(q) * R, cy + Math.sin(q) * R); break; } } c.stroke(); c.fillStyle = '#34487a'; for (const o of isl){ path(c, o, 1); c.fill(); } shore(c, 0); c.fill(); c.strokeStyle = 'rgba(239,229,205,.3)'; c.lineWidth = 1; for (const k of [.25, .5, .75]){ c.beginPath(); c.arc(cx, cy, R * k, 0, TAU); c.stroke(); } c.restore(); });
    const grain = sprite(w, h, dpr, (c) => { const r = rng(5); for (let i = 0; i < w * h / 70; i++){ c.fillStyle = r() < .6 ? 'rgba(239,229,205,.16)' : 'rgba(27,45,82,.10)'; const s = .6 + r() * 1.3; c.fillRect(r() * w, r() * h, s, s); } });
    // 網点：角度の順に並べる。陸のはね返りは、手前ほど強く、奥はかげ
    const SP = nar ? 4.3 : 5.4, dots = [], A = 22 * RAD; for (let i = -R; i < R; i += SP) for (let j = -R; j < R; j += SP){ const x = i * Math.cos(A) - j * Math.sin(A), y = i * Math.sin(A) + j * Math.cos(A), d = Math.hypot(x, y); if (d > R - SP * .5 || d < 5) continue; const a = mod(Math.atan2(y, x), TAU); let th = 0; for (let q = 4; q < d; q += 1.5) if (land(cx + x / d * q, cy + y / d * q)) th += 1.5; dots.push({ x, y, d:d / R, a, vis:Math.exp(-th / (R * .035)), land:land(cx + x, cy + y), th, v:0 }); } dots.sort((p, q) => p.a - q.a);
    // 船：[始め, 終わり, 1回の秒, ずれ, 大きさ]。1隻目は島の向こうを通る
    const ships = [[-.98, .12, .2, -.97, 14, .145, 1], [-.96, .24, -.12, .98, 17, .3, .85], [.5, .84, .36, -.92, 20, .42, .9], [-.88, .75, .5, -.15, 19, .3, .9], [.1, -.98, .5, -.1, 16, .45, .95], [-.12, .97, -.62, .2, 19, .55, .9]].map(([x0, y0, x1, y1, T, o, k]) => ({ x0, y0, x1, y1, T, o, k, q:Math.atan2(y1 - y0, x1 - x0) })), pos = (s, t) => { const u = mod(t / s.T + s.o, 1); return [lerp(s.x0, s.x1, u), lerp(s.y0, s.y1, u)]; };
    let sw = -1.3, tm = -7, idx = 0, seen = 0, away = 99, seed = 1; const rr = rng(77);
    const step = (dt) => { tm += dt; const P = st && st.v === 1 ? 6 : 3, a0 = sw; sw += TAU / P * dt; const k = Math.exp(-dt / (P * .85)); for (const d of dots) d.v *= k; const now = ships.map(s => { const [x, y] = pos(s, tm), d = Math.hypot(x, y); return { d, a:mod(Math.atan2(y, x), TAU), k:s.k * lit(x, y) * (d < .97 ? 1 : 0) }; });
      if (now[0].k < .3 && now[0].d < .97) { seen = 0; away = 0; } else away += dt;
      const lo = mod(a0, TAU), sp = sw - a0; now.forEach((s, i) => { if (mod(s.a - lo, TAU) <= sp) ships[i].e = s.k > .3 ? pos(ships[i], tm) : null; }); if (dots[idx] && idx >= dots.length) idx = 0; for (let n = 0; n < dots.length; n++){ const d = dots[idx]; if (mod(d.a - lo, TAU) > sp) break; idx = (idx + 1) % dots.length; let e = d.land ? clamp(1.15 - d.th / (R * .1)) * clamp(d.vis * 2.2 + .1) : 0; if (e > .06) e *= .75 + .4 * rr(); else e = 0; for (let j = 0; j < now.length; j++){ const s = now[j]; if (s.k < .05) continue; const da = mod(d.a - s.a + PI, TAU) - PI, dr = (d.d - s.d) * R; e += s.k * 1.9 * Math.exp(-((dr / (R * .03)) ** 2) - ((da / (4.4 * RAD)) ** 2)); } if (!d.land && rr() < .13 * Math.exp(-d.d * 9)) e += .5 * rr(); if (e > d.v) d.v = Math.min(1, e); } };
    { const lo = mod(sw, TAU); idx = Math.max(0, dots.findIndex(d => d.a >= lo)); for (let i = 0; i < 420; i++) step(1 / 60); }
    S.sim = (dt) => step(dt);
    const boat = (x, y, q, s, dash) => { g.save(); g.translate(x, y); g.rotate(q); g.beginPath(); g.moveTo(s, 0); g.quadraticCurveTo(s * .45, -s * .42, -s * .1, -s * .4); g.lineTo(-s * .85, -s * .34); g.lineTo(-s * .85, s * .34); g.lineTo(-s * .1, s * .4); g.quadraticCurveTo(s * .45, s * .42, s, 0); g.closePath(); if (dash) g.setLineDash([3, 3]); g.stroke(); g.setLineDash([]); g.restore(); };
    S.frame = (dt, t) => { g.drawImage(chart, 0, 0, w, h); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
      // 線のあとの尾：細くなっていく放射の線
      g.strokeStyle = '#5a70a6'; for (let i = 1; i < 16; i++){ const a = sw - i * 2.1 * RAD; g.lineWidth = 3.4 * (1 - i / 16); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
      // 島のかげ：船が中にいる時だけ、ふちを点線で
      g.fillStyle = org; g.beginPath(); for (const d of dots){ const r = SP * .74 * Math.sqrt(d.v); if (r < .55) continue; const x = cx + d.x + 1, y = cy + d.y + .6; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill();
      g.strokeStyle = paper; g.lineWidth = 3.2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(sw) * R, cy + Math.sin(sw) * R); g.stroke(); g.fillStyle = paper; g.beginPath(); g.arc(cx, cy, 5, 0, TAU); g.fill();
      g.lineWidth = 1.7; ships.forEach((s, i) => { const [x, y] = pos(s, tm), hid = lit(x, y) < .3; g.strokeStyle = paper; if (s.e && Math.hypot(s.e[0] - x, s.e[1] - y) < .7){ g.setLineDash([2, 4]); g.beginPath(); g.moveTo(cx + s.e[0] * R, cy + s.e[1] * R); g.lineTo(cx + x * R, cy + y * R); g.stroke(); g.setLineDash([]); } boat(cx + x * R, cy + y * R, s.q, nar ? 9 : 12, hid); }); g.restore();
      const [ax, ay] = pos(ships[0], tm), hid = away === 0; if (hid){ g.strokeStyle = paper; g.lineWidth = 1.5; g.beginPath(); g.arc(cx + ax * R, cy + ay * R, nar ? 17 : 23, 0, TAU); g.stroke(); }
      g.drawImage(grain, 0, 0, w, h);
      const say = hid ? '島のかげの船は、写らない' : away < 4 ? 'かげから出ると、また写る' : (nar ? '線が通ると、新しくなる' : '線が通った所だけ、新しくなる'); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = navy; fitF(g, say, nar ? 17 : 21, w - 70); const x0 = nar ? 14 : 24; const box = (x, y, s, hh) => { const m = g.measureText(s).width; g.fillStyle = paper; g.fillRect(x - 6, y - hh + 2, m + 12, hh + 6); g.fillStyle = navy; g.fillText(s, x, y); }; box(x0, nar ? 32 : 42, say, 20); g.font = `700 14px ${FONT}`;
      const L = nar ? [[14, cy + R * 1.085 + 34], [14, cy + R * 1.085 + 62], [14, cy + R * 1.085 + 90]] : [[24, 92], [24, 124], [24, 156]]; const tx = ['本当の船の場所', nar ? '写った姿（少し前の場所）' : '写った姿。少し前の場所', '電波が届かない所の船']; L.forEach(([x, y], i) => { box(x + 48, y, tx[i], 15); g.fillStyle = navy; g.fillRect(x, y - 16, 36, 22); if (i === 1){ g.fillStyle = org; g.beginPath(); for (let k = 0; k < 5; k++){ const r = 3.6 - k * .7; for (const v of [-5, 1.5]){ g.moveTo(x + 6 + k * 6 + r, y - 4 + v); g.arc(x + 6 + k * 6, y - 4 + v, r, 0, TAU); } } g.fill(); } else { g.strokeStyle = paper; g.lineWidth = 1.6; boat(x + 17, y - 5, 0, 11, i === 2); } }); };
  }, { cls:'mx-s-meter-ppi', still:5, label:'紺と橙の2色刷りの海図に、レーダーの丸い画面。回る線が通ると橙の網点が大きくなり、島のかげに入った船は写らない' }); st = MX.panel(el, [['v', '1周の時間', ['3秒', '6秒']]]); return stop; },
  recipe:[['回る線', '1周3秒（6秒も選べる）。後ろに15本の細くなる線'], ['網点', '間隔5.4px・22度かたむけた格子。線が通った時に大きさを決め、1周で約30%の濃さまで弱まる'], ['船の写り方', '横に角度4.4度ずつ広がる。中心から遠い船ほど、横に長く写る'], ['かげ', '中心からの直線が陸を通った長さで、電波を弱める'], ['色', '紙 #efe5cd・紺 #1b2d52・橙 #f0572a']],
  reduce:'ほかの船と島が網点で写り、1隻だけが島のかげで写らない1枚で止めます。',
  prompt:`船のレーダー画面を、光る緑ではなく「2色刷りの海図」として Canvas 2D で作ってください。色は、紙 #efe5cd、紺 #1b2d52、橙 #f0572a だけ。光やぼかしは使わない。
・画面いっぱいに海図（海岸線・深さの線・うすい格子）。その上に、紺でぬった大きな円と、5度ごとの方位の目もり。円の中に、島2つと海岸を少し明るい紺で置き、島の向こうの電波が届かない扇形は、少し暗い紺にする。
・円の中には、22度かたむけた5.4px間隔の網点を並べておく。ふだんは大きさ0。回る線（1周3秒、紙の色）が通った瞬間だけ、その点の大きさを「今のはね返りの強さ」で決め直し、あとは次の1周までに約30%の濃さへ弱める。線が通っていない点は書きかえない。
・はね返り：陸は、中心に近い側のふちほど強い。中心からの直線が陸を通った分だけ電波を弱め、島の向こう側は写さない。船は、奥行きは短く、横は角度で4度ほど広がる。遠い船ほど横に長い弧になる。
・船は6隻、14〜20秒で画面を横切る（本物より速い）。本当の場所を紙の色の細い輪郭で、いつも描く。橙の点は前に線が通った時の場所なので、輪郭からおくれる。その間を細い点線で結び、進んだ分を見せる。
・見せ場：1隻が島の向こうを通る。その間は輪郭を点線にして丸で囲み、「島のかげの船は、写らない」。出てきて線が通ると「かげから出ると、また写る」。
・印刷のように橙を1pxずらし、細かな紙の粒を重ねる。1周3秒と6秒を選べるボタン。スマホの幅では、見方の説明を円の下に置く。`,
  code:`for (const dot of dots) dot.v *= Math.exp(-dt / fade);     // 全部、少しずつ弱まる
while (sweepPassed(dots[next])) {                          // 線が通った点だけ
  const dot = dots[next];
  dot.v = Math.max(dot.v, echo(dot, now) * shadow(dot));    // 今のはね返りで書きかえる
  next = (next + 1) % dots.length;
}
circle(dot.x, dot.y, 4 * Math.sqrt(dot.v));                 // 濃さは、点の大きさで` });

/* ---------- 9. 振動片の周波数計（平らなポスター） ---------- それぞれの片を、共振する振り子として計算する */
items.push({ grp:2, name:'振動片の周波数計：合った1枚だけが、大きくゆれる', en:'Vibrating-Reed Frequency Meter', h:500, wide:true, tags:['2D', '共振', '並び', 'ポスター'],
  desc:'長さと重さを少しずつ変えた21枚の金属の片が、同じ電磁石に引かれています。電気の周波数と自分の速さが合った片だけが大きくゆれ、白い先が<b>細長くのびて見えます</b>。周波数が変わると、山が横へ移ります。前の片はすぐには止まらず、ゆれが重なって山がくずれてから、次の片が育ちます。赤い線は、目に見えないほど速いゆれをゆっくり直した形です。山より右の片は先に、左の片はあとから動き、<b>山から離れるほど、左と右が逆向き</b>に近づきます。針を使わず「反応した所」を見せる、並びの表示の手本です。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, N = 21, F0 = 55, mus = '#e8ab2e', teal = '#0f3b40', cream = '#fbf0d6', red = '#d43f26', pad = nar ? 13 : 42, dx = (w - pad * 2) / (N - 1 + .9), X = (i) => pad + dx * (i + .45), by = nar ? 118 : 102, bh = nar ? 214 : h * .5, my = by + bh * .5, amp = bh * .4, tw = dx * (nar ? .66 : .56), th = nar ? 9 : 13, zt = 7.2;
    // それぞれの片：複素数の振れ幅 z。half＝減りの速さ（1/秒）
    const half = 1.75, zr = new Float64Array(N), zi = new Float64Array(N); let f = 60, tm = 0, slow = 0, best = 10, still = 1, last = 60;
    const auto = (t) => track([[0, 60], [2, 60], [2.5, 58.5], [5.4, 58.5], [8.4, 62], [10.4, 62], [10.9, 60], [14, 60]], mod(t, 14), ease.inOutSine);
    const step = (dt) => { for (let i = 0; i < N; i++){ const d = TAU * (F0 + i * .5 - f), e = Math.exp(-half * dt), c = Math.cos(d * dt), s = Math.sin(d * dt), D = half * half + d * d, sr = half * half / D, si = half * d / D, a = zr[i] - sr, b = zi[i] - si; zr[i] = sr + e * (a * c - b * s); zi[i] = si + e * (a * s + b * c); } };
    for (let i = 0; i < 300; i++) step(1 / 60);
    S.sim = (dt, t) => { tm = t; f = st && st.m === 1 ? damp(f, st.f, 9, dt) : auto(t); step(dt); slow += dt * TAU * .55; let k = 0; for (let i = 1; i < N; i++) if (Math.hypot(zr[i], zi[i]) > Math.hypot(zr[k], zi[k])) k = i; best = k; still = Math.abs(f - last) < .0008 ? still + dt : 0; last = f; };
    const bg = sprite(w, h, dpr, (c) => { c.fillStyle = mus; c.fillRect(0, 0, w, h); c.fillStyle = '#dc9a1f'; c.beginPath(); c.arc(w * (nar ? .82 : .8), by, nar ? 92 : 150, 0, TAU); c.fill(); c.fillStyle = teal; c.fillRect(0, by, w, bh); c.fillStyle = cream; c.fillRect(0, by + bh, w, h - by - bh); c.fillStyle = 'rgba(251,240,214,.09)'; for (let i = 0; i < N; i++) c.fillRect(X(i) - tw / 2, my - amp - th / 2, tw, amp * 2 + th); c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < N; i++){ const F = F0 + i * .5, T = F % 1 === 0; c.fillStyle = teal; c.fillRect(X(i) - (T ? 1.5 : .75), by + bh, T ? 3 : 1.5, T ? 11 : 6); if (nar ? F % 5 === 0 : T){ c.font = `800 ${nar ? 14 : 16}px ${FONT}`; c.fillText(F, X(i), by + bh + 24); } } });
    let sl = null, shown = ''; const sync = () => { if (!st || st.m === 1) return; const v = f.toFixed(1); if (v === shown) return; shown = v; sl = sl || el.querySelector('.mx-sl'); if (sl){ st.f = +v; sl.children[1].value = v; sl.children[2].textContent = v + ' Hz'; } };      // 自動の間は、つまみも今の値に合わせる
    S.frame = (dt, t) => { sync(); g.drawImage(bg, 0, 0, w, h);
      // 白い先：1回のゆれを60回重ねて描く。両はしで止まるので、はしが濃くなる
      g.fillStyle = cream; for (let i = 0; i < N; i++){ const a = Math.hypot(zr[i], zi[i]) * amp, x = X(i) - tw / 2; if (a < 1.2){ g.fillRect(x, my - th / 2, tw, th); continue; } const n = 60; const m = lerp(1, .52, clamp(a / amp)), n2 = Math.max(1, th * n / (PI * a)); g.globalAlpha = 1 - (1 - Math.min(.98, m)) ** (1 / n2); for (let k = 0; k < n; k++){ const y = my + a * Math.cos((k + .5) / n * PI); g.fillRect(x, y - th / 2, tw, th); } } g.globalAlpha = 1;
      // 今の位相を、ゆっくり直した線
      const c = Math.cos(slow), s = Math.sin(slow), Y = (i) => my + (zr[i] * c - zi[i] * s) * amp; g.strokeStyle = red; g.lineWidth = nar ? 2.4 : 3.4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < N; i++) g.lineTo(X(i), Y(i)); g.stroke(); g.fillStyle = red; g.beginPath(); for (let i = 0; i < N; i++){ g.moveTo(X(i) + (nar ? 3.4 : 5.4), Y(i)); g.arc(X(i), Y(i), nar ? 3.4 : 5.4, 0, TAU); } g.fill();
      // 今の周波数の印
      const px = X((f - F0) / .5); g.fillStyle = red; g.beginPath(); g.moveTo(px, by + bh - 1); g.lineTo(px - 9, by + bh + 15); g.lineTo(px + 9, by + bh + 15); g.closePath(); g.fill();
      const A = Math.hypot(zr[best], zi[best]), F = F0 + best * .5; g.fillStyle = teal; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `900 ${nar ? 52 : 66}px ${FONT}`; const x0 = nar ? 13 : 40; g.fillText(f.toFixed(1), x0, nar ? 62 : 74); const m = g.measureText(f.toFixed(1)).width; g.font = `800 ${nar ? 18 : 22}px ${FONT}`; g.fillText('Hz', x0 + m + 8, nar ? 62 : 74); const say = still < .25 ? '周波数が変わり、山が移る' : A > .82 ? `${F.toFixed(1)}Hz の片だけが、大きくゆれる` : '次の片が、だんだん育つ'; fitF(g, say, nar ? 15 : 18, nar ? w - 24 : w, 800); g.fillText(say, nar ? x0 : x0 + m + 74, nar ? 96 : 72);
      // 横から見た1枚：電磁石に引かれる片
      const qy = by + bh + (nar ? 100 : (h - by - bh) * .56), qx = nar ? 18 : w * .1, L = nar ? w * .6 : w * .4, k = nar ? 24 : 27; g.fillStyle = teal; g.fillRect(qx - 6, qy - 22, 26, 44); const bl = (v, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'butt'; g.beginPath(); for (let i = 0; i <= 18; i++){ const u = i / 18; g.lineTo(qx + 18 + u * L, qy + v * k * u * u * (3 - u) / 2); } g.stroke(); const ye = qy + v * k; g.fillStyle = col === red ? red : teal; g.fillRect(qx + 18 + L - 3, ye - 8, 9, 16); };
      g.globalAlpha = .1; for (let j = 0; j < 16; j++) bl(A * Math.cos((j + .5) / 16 * PI), 5, teal); g.globalAlpha = 1; bl((zr[best] * c - zi[best] * s), 4, red); const mg = clamp(.5 + .5 * c), mx = qx + 18 + L * .36, myy = qy + (nar ? 24 : 26); g.fillStyle = teal; g.fillRect(mx - 26, myy, 52, 12); g.fillStyle = red; g.globalAlpha = .25 + .75 * mg; g.fillRect(mx - 18, myy + 2.5, 36, 7); g.globalAlpha = 1;
      g.fillStyle = teal; g.font = `700 ${nar ? 13 : 15}px ${FONT}`; const lx = nar ? 14 : qx + L + 74; if (nar){ const q = '横から見た1枚（赤はゆっくり）'; fitF(g, q, 13, w - 26, 700); g.fillText(q, lx, by + bh + 58); } else { g.fillText('いちばんゆれている片を、横から見た形', lx, qy - 8); g.fillText('赤：速いゆれを、ゆっくり直した形', lx, qy + 18); } };
  }, { cls:'mx-s-meter-reed', still:1, label:'21枚の振動片の白い先が横に並び、周波数に合った1枚が細長くのびる。周波数が変わると、のびる場所が横へ移る' }); st = MX.panel(el, [['m', '周波数', ['自動', '自分で']], ['f', '自分で決める', 55, 65, .1, 60, (v) => (+v).toFixed(1) + ' Hz']], (v, k) => { if (k === 'f' && v.m !== 1) el.querySelectorAll('.mx-seg button')[1].click(); }); return stop; },
  recipe:[['片', '55〜65Hz を0.5Hzずつ、21枚'], ['ゆれの育ち方', '減りの速さ 1.75（1秒で約6分の1）。0.5Hzずれた片は、約半分の大きさ'], ['周波数', '60 → 58.5 → 62 → 60Hz を14秒で'], ['白い先のぶれ', '1回のゆれを60回重ねる。まん中の濃さが約半分になるように、1回の濃さを決める'], ['色', 'からし #e8ab2e・深緑 #0f3b40・クリーム #fbf0d6・赤 #d43f26']],
  reduce:'60Hzの片が、いちばん大きくゆれている1枚で止めます。',
  prompt:`金属の片が並んだ「振動片の周波数計」を、1960年代の工業ポスターのような平らな色面で、Canvas 2D で作ってください。グラデーションも光も使わない。
・色は、からし #e8ab2e の地、深緑 #0f3b40 の横長の帯、クリーム #fbf0d6、赤 #d43f26。左上に大きな数字で今の周波数「60.0 Hz」。
・帯の中に、クリーム色の四角い先を21枚並べる（55〜65Hz、0.5Hzずつ）。下に目もりと、今の周波数を指す赤い三角。
・それぞれの片は、自分の周波数を持つ共振として計算する。振れ幅を複素数 z で持ち、「減りの速さ1.75／秒」と「自分の周波数と今の周波数の差」で、落ち着く値へ回りながら近づける。周波数が合った片は1、0.5Hzずれた片は約半分、遠い片はほぼ0。
・速いゆれは、1回分を60の位置に分け、同じ四角をうすく重ねて描く（まん中の濃さが約半分になる濃さで）。上下のはしほど濃く残り、細長くのびて見える。点滅はさせない。
・見せ場：周波数が 60→58.5 と急に変わると、前の片のゆれが残ったまま、うなって弱まり、新しい片が育つ。次に 58.5→62 とゆっくり動かし、山を横へ流す。
・赤い点と線で、21枚の今の位置を約1.8秒で1往復のゆっくりしたゆれに直して重ねる。山より右の片は先に、左の片はあとから動き、離れるほど逆向きに近づく。
・下に、いちばんゆれている片を横から見た図（根元で留めた板、電磁石）。周波数を自分で決めるつまみを付け、自動の間も今の値に合わせて動かす。スマホの幅でも21枚を全部並べる。`,
  code:`// 片ごとの振れ幅 z（複素数）。ずれ d が 0 の片だけが 1 まで育つ
const d = TAU * (reedHz - mainsHz), D = half * half + d * d;
const goal = { re: half * half / D, im: half * d / D };       // 落ち着く値
z = goal + (z - goal) * exp(-half * dt) * rotate(d * dt);      // 回りながら近づく → うなる
for (let k = 0; k < 60; k++)                                   // 速いゆれは、重ねて描く
  rect(x, y + abs(z) * height * Math.cos((k + .5) / 60 * Math.PI), thin);` });

TABS.push({ id:'meter', label:'計器', icon:'◔', intro:'計器は、<b>目に見えない物を、針・線・光に置きかえる道具</b>です。太陽が焼く線、すすをひっかく針、たたくと飛ぶ針。動きは、どれも道具のしくみから計算しました。', sections:[
  { title:'線で残す計器', items:items.filter(i => i.grp !== 2) }, { title:'いまを指す計器', items:items.filter(i => i.grp === 2) } ].filter(s => s.items.length) });
const CK = '2026年12月23日';
VD.annotate(TABS, {
  '日照計：太陽が自分で線を焼く': { checked:CK, source:[['気象庁 地区測器センター：日照の観測（PDF・英語）', 'https://www.jma.go.jp/jma/jma-eng/jma-center/ric/Our%20activities/International/CP7-Sunshine.pdf'], ['英国気象局：日照時間の測り方（英語）', 'https://weather.metoffice.gov.uk/guides/observations/how-we-measure-sunshine'], ['Royal Museums Greenwich：所蔵の日照計（英語）', 'https://rmg.co.uk/collections/objects/rmgc-object-43028']], verify:'球が焦点を結んで紙を焦がすこと、動く部品がないこと、紙は燃え上がらないことは資料のとおりです。1日の速さ、雲の時刻、焦げの太さ、拡大図の煙と光の強さは見本用に決めました。' },
  '地震計：動かない針が、ゆれを描く': { checked:CK, source:[['米国地質調査所：地震計のしくみ（英語）', 'https://www.usgs.gov/programs/earthquake-hazards/seismographs-keeping-track-earthquakes'], ['バークレー地震研究所：1881年の記録（英語）', 'https://seismo.berkeley.edu/blog/2018/03/08/today-in-earthquake-history-oldest-seismogram-1881.html']], verify:'おもりがほぼ動かず、台とドラムが動くことは資料のとおりです。ゆれの大きさ、P波とS波の間の時間、ドラムの速さは、見やすいように決めました。本物の振り子は、ゆっくりしたゆれでは少し動きます。' },
  'ブラウン管：青で描いて、黄で残る': { checked:CK, source:[['Wikipedia：Phosphor（蛍光体の一覧・英語）', 'https://en.wikipedia.org/wiki/Phosphor'], ['Wikipedia：Radar display（英語）', 'https://en.wikipedia.org/wiki/Radar_display']], verify:'青く光って黄が長く残る蛍光体（P7）があることは資料のとおりです。残る秒数は資料に「長い」とだけあり、見本の値は見やすさで決めました。' },
  '潮の予測機：5つの輪を、1本の糸が足す': { checked:CK, source:[['米国海洋大気庁：潮の予測機（英語）', 'https://tidesandcurrents.noaa.gov/predmach.html'], ['米国海洋大気庁：サンフランシスコの潮の成分（データ・英語）', 'https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/9414290/harcon.json?units=metric'], ['Stony Brook 大学：予測機のしくみ（英語）', 'https://math.stonybrook.edu/~tony/tides/machines.html'], ['Wikipedia：Tide-predicting machine（英語）', 'https://en.wikipedia.org/wiki/Tide-predicting_machine']], verify:'5つの成分の大きさ・位相・速さはサンフランシスコの公開データです。日付と、始まりの時刻の合わせ方は見本用なので、本当の潮の予報には使えません。本物の機械は、もっと多くの成分を足します。' },
  '飛行機の姿勢の球：どちらが傾いたのか': { checked:CK, source:[['SKYbrary：姿勢の計器の見せ方（英語）', 'https://skybrary.aero/articles/flight-instrument-presentation-aircraft-attitude'], ['米国特許 3911591：機体の中に入れた、大きな姿勢の球（英語）', 'https://patents.google.com/patent/US3911591A/en'], ['米国特許 3769845：歯車で向きを逆にする姿勢の計器（英語）', 'https://patents.google.com/patent/US3769845A/en'], ['SKYbrary：こまを使った飛行計器（英語）', 'https://skybrary.aero/articles/gyroscopic-flight-instruments']], verify:'機首を上げると機体の印が空の側へ入り、左右に傾くと水平の線のほうが傾いて見えることは、SKYbrary と特許の説明のとおりです。前後の動きを帯や歯車で逆向きにすることは、2つの特許で確かめました。同じ角度だけ逆に回す比（1対1）は、特許3911591のふつうの例です。計器の種類によっては作りがちがいます。こまと帯は、見本では見せていません。操縦と球の大きさは見本用です。' },
  '気圧計：たたくと針が飛んで追いつく': { checked:CK, source:[['How Products Are Made：アネロイド気圧計（英語）', 'http://www.madehow.com/Volume-7/Aneroid-Barometer.html'], ['Yachting World：気圧計の読み方（英語）', 'https://www.yachtingworld.com/weather/how-to-use-a-barometer-to-understand-weather-and-why-you-should-never-tap-it-163046']], verify:'箱・てこ・くさり・針のつながりは資料のとおりです。軽くたたくと引っかかりが外れるという説明は、検索の要約でだけ確かめました。Yachting World は「たたかないほうがよい」と書いています。引っかかりの幅（11hPa）と、針が30度ほど飛ぶ動きは、しくみを見せるためにとても大げさにしました。本物の針は、たたいてもわずかに動くだけです。気圧の変わり方も早送りです。' },
  '心電図：1本の矢印の影が、3本の波になる': { checked:CK, source:[['Wikipedia：Electrocardiography（英語）', 'https://en.wikipedia.org/wiki/Electrocardiography']], verify:'I・II・III の向き（0・60・120度）、紙の速さ（25mm/秒）、高さ（1mV＝10mm）は資料のとおりです（資料は前半だけ読みました）。矢印の動きは、それらしい形になるように作った値（Pは約0.25mV、Tは約0.45mV）で、実際の人の記録ではありません。診断や学習の基準には使えません。' },
  '船のレーダー：線が通った所だけ、新しくなる': { checked:CK, source:[['Raymarine：かげの範囲と、にせの反射（英語）', 'https://docs.raymarine.com/87342/en-US/latest/ShadowAreasAndFalseEchoes-B5680AF7.html'], ['Wikipedia：Radar display（英語）', 'https://en.wikipedia.org/wiki/Radar_display']], verify:'回る線に合わせて写し、前の姿が残ること、大きな物の向こうが写らないことは資料のとおりです。船の速さは大げさに早め、電波の広がりと弱まり方は見本用に決めました。海図の場所は架空です。' },
  '振動片の周波数計：合った1枚だけが、大きくゆれる': { checked:CK, source:[['ケニヨン大学：古い実験器具（31枚の周波数計・英語）', 'https://physics.kenyon.edu/EarlyApparatus/Electricity/Frequency_Meter/Frequency_Meter.html'], ['米国特許 1416550（英語）', 'https://patents.google.com/patent/US1416550A/en'], ['Wikipedia：Frequency meter（英語）', 'https://en.wikipedia.org/wiki/Frequency_meter']], verify:'0.5Hzずつの片を並べること、先を白くぬり、ゆれると細長く見えることは資料のとおりです。片の数（21枚）と、ゆれの育つ速さは見本用です。電気の1周に1回引かれる作りとして描きました。発電所の電気は、ふだんこれほど大きくは変わりません。' },
});
})();
/* 波・弦・信号の動き表現集 — 計器
   どれも「目に見えない物を、針・線・光に置きかえる道具」。動きは、道具のしくみから計算する。
   描き方は1件ごとに変える：光線の計算・3D・残光・製図・写実の2D・紙の帯・2色刷り・平らな色面。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, Spring, rng, noise, fbm } = MX, PI = Math.PI, RAD = PI / 180;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const clock = (h) => { const m = Math.round(h * 60 / 10) * 10, H = Math.floor(m / 60), M = m % 60; return `${H < 12 ? '午前' : '午後'}${H < 13 ? H : H - 12}時${M ? M + '分' : ''}`; };
// 幅に入るまで文字を小さくする（room は使える幅）
const fitF = (g, s, px, room, wt = 900) => { g.font = `${wt} ${px}px ${FONT}`; const m = g.measureText(s).width; if (m > room) g.font = `${wt} ${Math.max(12, Math.floor(px * room / m * 10) / 10)}px ${FONT}`; };
// 動かない部品を、素材ごとに1つの形へまとめる（描く回数を減らす）。skip：動かす部品
const bake = (T, grp, skip = []) => { const by = new Map(); for (const m of [...grp.children]) if (m.isMesh && !Array.isArray(m.material) && !skip.includes(m) && !m.children.length){ if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); }
  for (const [mat, ms] of by){ if (ms.length < 2) continue; const P = [], N = [], U = []; for (const m of ms){ m.updateMatrix(); const q = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix); for (const [k, A] of [['position', P], ['normal', N], ['uv', U]]) for (const v of q.attributes[k].array) A.push(v); q.dispose(); m.geometry.dispose(); grp.remove(m); }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); const m = new T.Mesh(b, mat); m.castShadow = m.receiveShadow = true; grp.add(m); } };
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

/* ---------- 2. 地震計（3D） ---------- 地面・台・ドラムが動き、おもりと針は慣性で残る */
items.push({ name:'地震計：動かない針が、ゆれを描く', en:'Smoked-Drum Seismograph', h:440, wide:true, tags:['3D', '慣性', '記録', '地震'],
  desc:'針がふるえて線を描くように見えますが、本当は逆です。<b>地面も台もドラムも横にゆれ、重いおもりと、そこに付いた針だけが元の場所に残ります</b>。点線の上から動かないおもりを見ていると、それが分かります。針は、すすを付けた黒い紙をひっかいて、下の白い紙を出しています。先に来る小さく速いゆれがP波、あとから来る大きなゆれがS波です。「動く物と、動かない基準」を1画面に置く見せ方は、変化の大きさを伝える図に使えます。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, L = nar ? 2.7 : 4.2, span = nar ? .3 : .75, BX = L / 2 + span + .22, RD = 1, CY = 1.15, LOOP = 15, TC = 54 * RAD, REV = 14, ADV = .15, PX = nar ? 640 : 1024, PY = 768;
    S.sun.shadow.mapSize.set(1024, 1024); S.cam.setViewOffset(w, h, nar ? 0 : -w * .1, nar ? -h * .085 : 0, w, h); const bg = new T.Color('#d8cdb6'); S.scene.background = bg;
    const iron = S.mat('#27413c', .42, .35), brass = S.mat('#c99a45', .28, .95), dark = S.mat('#2a2826', .5, .6), wood = S.mat('#6b3f22', .55), red = S.mat('#c8321c', .45);
    const G = S.group(), B = (a, b, c, m, x, y, z, r = .03) => { const q = S.box3(a, b, c, m, r, G); q.position.set(x, y, z); return q; }, X = (r, len, m, x, y, z, p = G, seg = 32) => { const q = S.cyl(r, len, m, seg, p); q.rotation.z = PI / 2; q.position.set(x, y, z); return q; };
    // 地面（切り取った土のかたまり）と、台
    const W = BX * 2 + .7, strata = sprite(512, 128, 1, (c) => { const R = rng(4); [['#8d7a52', 0], ['#a2825a', 14], ['#7f5d40', 46], ['#94755a', 78], ['#6b5140', 104]].forEach(([k, y]) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, 128); for (let x = 0; x <= 512; x += 8) c.lineTo(x, y + (y ? 5 * noise(x * .02, y) : 0)); c.lineTo(512, 128); c.fill(); }); for (let i = 0; i < 420; i++){ c.fillStyle = R() < .5 ? 'rgba(255,240,210,.16)' : 'rgba(40,25,15,.2)'; c.beginPath(); c.ellipse(R() * 512, 18 + R() * 110, 1 + R() * 5, 1 + R() * 2.4, R(), 0, TAU); c.fill(); } });
    const st = new T.CanvasTexture(strata); st.colorSpace = T.SRGBColorSpace; const soil = S.add(new T.BoxGeometry(W + .9, .75, 3.1), [0, 1, 2, 3, 4, 5].map(i => i === 2 ? S.mat('#a9a48f', .95) : new T.MeshStandardMaterial({ map:st, roughness:1 })), G); soil.position.y = -.575;
    B(W, .2, 2.3, wood, 0, -.1, 0, .05);
    for (const s of [-1, 1]){ const x = s * BX; B(.2, 4.35, .34, iron, x, 2.15, -.1, .05); B(.34, .16, 1.7, iron, x, .08, 0, .05); B(.2, .2, 1.1, iron, x, CY, 0, .04); X(.17, .34, brass, x, CY, 0); }
    B(BX * 2 + .7, .26, .36, iron, 0, 4.36, -.1, .06); { const q = S.cyl(.13, .22, brass, 28, G); q.position.set(0, 4.15, -.1); }
    // ドラム
    const cv = document.createElement('canvas'); cv.width = PX; cv.height = PY; const c = cv.getContext('2d', { willReadFrequently:true }), R = rng(9), soot = () => { c.fillStyle = '#17110d'; c.fillRect(0, 0, PX, PY);
      for (let i = 0; i < 900; i++){ const y = R() * PY, x = R() * PX, r = 12 + R() * 60, q = c.createRadialGradient(x, y, 0, x, y, r), a = .05 * R(); q.addColorStop(0, R() < .6 ? `rgba(120,78,42,${a})` : `rgba(0,0,0,${a * 3})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
      const m = PX * .022; for (const s of [0, 1]){ c.fillStyle = '#e9dfc8'; c.beginPath(); c.moveTo(s * PX, 0); for (let y = 0; y <= PY; y += 8) c.lineTo(s ? PX - m - 3 * noise(y * .05, 3) : m + 3 * noise(y * .05, 7), y); c.lineTo(s * PX, PY); c.fill(); }
    };
    soot(); const tex = new T.CanvasTexture(cv); tex.flipY = false; tex.colorSpace = T.SRGBColorSpace; tex.wrapT = T.RepeatWrapping; tex.generateMipmaps = false; tex.minFilter = T.LinearFilter; tex.anisotropy = 4;
    const N = 96, P = [], Q = [], V = [], I = []; for (let i = 0; i <= N; i++) for (const s of [0, 1]){ const a = i / N * TAU; P.push((s - .5) * L, Math.sin(a) * RD, Math.cos(a) * RD); Q.push(0, Math.sin(a), Math.cos(a)); V.push(s, i / N); } for (let i = 0; i < N; i++){ const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); geo.setIndex(I);
    const drum = S.group(G); drum.position.y = CY; X(.065, BX * 2 + 1.1 + span, brass, 0, 0, 0, drum); S.add(geo, new T.MeshStandardMaterial({ map:tex, roughness:.72, side:T.DoubleSide }), drum);
    for (const s of [-1, 1]){ const d = X(RD - .015, .05, brass, s * (L / 2 - .01), 0, 0, drum, 64); const e = X(.3, .12, brass, s * (L / 2 + .04), 0, 0, drum); for (let i = 0; i < 6; i++){ const a = i / 6 * TAU, q = X(.17, .08, dark, s * (L / 2 + .0), Math.sin(a) * .62, Math.cos(a) * .62, drum, 24); } }
    // おもりと針（地面には付いていない）
    const top = new T.Vector3(), rod = S.cyl(.022, 1, dark, 12), M = S.group(), mass = S.add(new T.LatheGeometry([...[...Array(37)].map((_, i) => { const a = -PI / 2 + i / 36 * PI * .9; return new T.Vector2(.62 * Math.cos(a), .5 * Math.sin(a)); }), new T.Vector2(.12, .5), new T.Vector2(.1, .62), new T.Vector2(.0, .62)], 64), S.mat('#3b3f42', .38, .75), M); const belt = S.add(new T.TorusGeometry(.625, .03, 12, 64), brass, M); belt.rotation.x = PI / 2;
    const MY = 3.0, tip = new T.Vector3(0, CY + Math.sin(TC) * RD, Math.cos(TC) * RD), curve = new T.CatmullRomCurve3([[0, MY - .2, .5], [0, MY - .42, .86], [0, tip.y + .42, tip.z + .3], [0, tip.y + .1, tip.z + .07]].map(p => new T.Vector3(p[0], p[1] - MY, p[2]))); S.add(new T.TubeGeometry(curve, 40, .032, 12), brass, M);
    const nd = S.add(new T.ConeGeometry(.055, .2, 20), red, M); nd.position.set(0, tip.y - MY + .07, tip.z + .045); nd.rotation.x = PI - .55; const col = S.cyl(.06, .1, red, 20, M); col.position.set(0, tip.y - MY + .2, tip.z + .14); col.rotation.x = .6;
    // ゆれ：P波は小さく速い、S波は大きくゆっくり
    const AT = .9, AS = 3.5, env = (u, a, d) => u < 0 ? 0 : (1 - Math.exp(-u / a)) * Math.exp(-u / d), eP = (t) => env(t - AT, .12, 1.7), eS = (t) => env(t - AS, .35, 2.6);
    const ground = (t) => { const u = mod(t, LOOP), n = Math.floor(t / LOOP) * 3.7; return .12 * eP(u) * (Math.sin(TAU * 4.1 * u + n) + .5 * Math.sin(TAU * 5.7 * u)) + eS(u) * (.5 * Math.sin(TAU * 1.35 * u + n) + .2 * Math.sin(TAU * 2.1 * u + 1 + n) + .07 * Math.sin(TAU * 3.4 * u)) + .004 * noise(t * 9, 2); };
    let mx = 0, vx = 0, psi = 0, dx0 = span, lift = 0, last = null; const w0 = TAU / 9;
    const line = (a, b, k = 1) => { for (const [lw, s] of [[5.6, 'rgba(150,104,62,.45)'], [3, '#f6eedb']]){ c.strokeStyle = s; c.lineWidth = lw * k; c.lineCap = 'round'; for (const o of [0, PY, -PY]){ if (Math.min(a[1], b[1]) + o > PY + 4 || Math.max(a[1], b[1]) + o < -4) continue; c.beginPath(); c.moveTo(a[0], a[1] + o); c.lineTo(b[0], b[1] + o); c.stroke(); } } };
    let gx = 0, dirty = true;
    // 前に書いた、静かな日の線（ときどき小さなゆれ）
    const quiet = (n, f) => { for (let i = 1; i <= n; i++){ let q = null; for (let y = -8; y <= PY + 8; y += 5){ const a = y / PY * TAU, o = f - (i + (a - TC) / TAU - 1) * ADV * -1, e = i % 4 === 2 ? .05 * Math.exp(-(((a - 2.2 - i * .3) / .28) ** 2)) * Math.sin(a * 90) : i % 5 === 0 ? .035 * Math.exp(-(((a - 4.4) / .4) ** 2)) * Math.sin(a * 70) : 0, p = [(-o + L / 2 + e + .004 * noise(a * 12, i)) / L * PX, y]; if (q) line(q, p, .8); q = p; } } };
    const step = (dt, t) => { gx = ground(t); for (let i = 0; i < 4; i++){ const H = dt / 4; vx += (-w0 * w0 * (mx - gx) - 2 * .5 * w0 * vx) * H; mx += vx * H; } psi += dt * TAU / REV;
      const off = dx0 - psi / TAU * ADV; if (off < -span && lift <= 0){ lift = 1; soot(); quiet(nar ? 6 : 8, span); } if (lift > 0){ lift -= dt / 1.6; dx0 += dt * 2 * span / 1.6; if (lift <= 0){ lift = 0; } last = null; return; }
      const x = (mx - gx - off + L / 2) / L * PX, yy = mod(TC + psi, TAU) / TAU * PY, p = [x, yy]; if (last){ const q = [last[0], last[1]]; if (q[1] - yy > PY / 2) q[1] -= PY; line(q, p); } last = p; dirty = true; };
    // 前の2周ぶんは、はじめから紙に残っている
    quiet(nar ? 6 : 8, dx0); { let t = -REV * .98; while (t < 0){ step(1 / 120, t); t += 1 / 120; } }
    S.sim = (dt, t) => { step(dt / 2, t - dt / 2); step(dt / 2, t); };
    const v = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    let up0 = -1; bake(T, G); bake(T, drum); bake(T, M);
    S.frame = (dt, t) => { G.position.x = gx; drum.position.x = dx0 - psi / TAU * ADV; drum.rotation.x = psi; M.position.set(mx, MY + .25 * Math.sin(PI * clamp(lift)), 0); top.set(gx, 4.12, -.1); v.set(mx, M.position.y + .55, 0); const len = v.distanceTo(top); rod.scale.y = len; rod.position.copy(v).add(top).multiplyScalar(.5); rod.quaternion.setFromUnitVectors(up, top.clone().sub(v).normalize()); if (dirty && Math.abs(t - up0) > .025){ tex.needsUpdate = true; dirty = false; up0 = t; } };
    const pr = (x, y, z) => { v.set(x, y, z).project(S.cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
    S.after = (g, pw) => { const k = pw / w, u = mod(S.t, LOOP), p = eP(u), s = eS(u), a = Math.abs(gx - mx); g.save(); g.scale(k, k); const ink = '#2b211a';
      // 動かない基準の線
      const A = pr(0, 4.7, .62), D = pr(0, tip.y + .5, .62); g.setLineDash([5, 6]); g.strokeStyle = '#b3260f'; g.lineWidth = 2; for (const [c1, l1] of [['rgba(255,248,232,.75)', 4], ['#c8321c', 2]]){ g.strokeStyle = c1; g.lineWidth = l1; g.beginPath(); g.moveTo(A[0], nar ? 96 : 0); g.lineTo(D[0], D[1]); g.stroke(); } g.setLineDash([]);
      const say = s > .1 && u < AS + 3.2 ? 'S波：大きくゆれる' : s > .02 ? 'ゆれが弱まっていく' : p > .06 ? 'P波：小さく、速い' : '静か。線はまっすぐ'; g.fillStyle = ink; g.textBaseline = 'alphabetic'; fitF(g, say, nar ? 17 : 21, w - 66); g.fillText(say, nar ? 14 : 24, nar ? 32 : 40);
      // 地面のずれを、横の目もりで見せる
      const y = nar ? 58 : 66, x0 = nar ? 14 : 24, ww = nar ? 150 : 190, cx = x0 + ww / 2, sc = ww / 1.5; g.font = `700 13px ${FONT}`;
      [['地面', gx, '#1d5a50'], ['おもり', mx, '#b3260f']].forEach(([n, q, col], i) => { const yy = y + i * 22; g.fillStyle = 'rgba(43,33,26,.16)'; g.fillRect(x0, yy - 5, ww, 10); g.fillStyle = col; const X1 = cx + clamp(q * sc, -ww / 2 + 5, ww / 2 - 5); g.fillRect(Math.min(cx, X1) , yy - 5, Math.abs(X1 - cx), 10); g.fillRect(X1 - 2.5, yy - 8, 5, 16); g.fillStyle = ink; g.fillText(n, x0 + ww + 10, yy + 5); }); g.restore(); };
  }, { cam:[1.6, 3.6, 10.5], target:[0, el.clientWidth < 600 ? 1.8 : 2, 0], fov:el.clientWidth < 600 ? 26 : 30.5, env:.55, sun:2.7, sunAt:[-5, 7, 6], shadow:5.2, fit:.98, still:6.4, orbit:true, cls:'mx-s-meter-quake', label:'地面と台とドラムが横にゆれ、つるしたおもりと針だけがその場に残って、黒い紙に白い波の線をひっかく地震計の3Dの図' }),
  recipe:[['順番', 'P波が 0.9秒、S波が 3.5秒に着く。1周 15秒'], ['ゆれ', 'P波は1秒に約4回・小さい。S波は1秒に約1.4回・P波の約4倍'], ['おもり', '自分だけなら9秒で1往復するゆっくりさ。だから速いゆれに付いていけない'], ['ドラム', '14秒で1周。1周ごとに横へ少しずれるので、線はらせんになる'], ['色', 'すす #17110d・線 #f3ead6・鉄 #27413c・針 #c8321c']],
  reduce:'S波のゆれがいちばん大きい所の1枚で止めます。',
  prompt:`昔の「すす書き地震計」を three.js の3Dで作ってください。伝えたいことは1つ：「動くのは地面のほうで、おもりと針は動かない」。
・部品：切り取った土のかたまり、その上の木の台、両側の深緑の鉄の柱と横木、しんちゅうの軸で横向きに支えた大きなドラム（半径1、長さ4.2）、横木から細い棒でつるした重い鉄のおもり、おもりから手前へ曲がって下り、ドラムの上手前（水平から54度）に触れる針。針の先だけ朱 #c8321c。背景は明るい砂色 #d8cdb6 の壁。
・動き：土・台・柱・ドラムを1つのグループにして、地面のずれ g(t) で左右に動かす。おもりは「自分の周期9秒・減衰0.5の振り子」として計算し、ほとんど残る。針はおもりに付ける。針のほうを振動させてはいけない。
・g(t)：0.9秒からP波（1秒に4回、幅0.12、すぐ弱まる）、3.5秒からS波（1秒に1.4回ほど、幅0.5、ゆっくり弱まる）。15秒でくり返し、最後の3秒は静か。
・記録：ドラムの皮は Canvas のテクスチャ。黒に近いすす #17110d の面に、毎フレーム「針の位置−ドラムの位置」と「ドラムの回転角」から求めた点を、明るい線 #f3ead6 でつなぐ。ドラムは14秒で1周し、1周ごとに横へ0.15ずれるので、線がらせんに並ぶ。はじめから、静かな日の線を10本ほど描いておく。両端はすすの付いていない紙の色を残す。
・左上に「静か。線はまっすぐ」「P波：小さく、速い」「S波：大きくゆれる」を、ゆれの強さから切り替えて出す。その下に、地面とおもりのずれを2本の帯で並べる。おもりの上に、動かない基準の点線を1本引く。`,
  code:`group.position.x = ground(t);                         // 地面・台・ドラムが動く
v += (-w0*w0 * (mass - ground(t)) - 2*.5*w0 * v) * dt;  // おもり：周期9秒の振り子
mass += v * dt;                                        // ほとんど元の場所に残る
const x = (mass - ground(t) - feed + L/2) / L * canvas.width;    // 針とドラムの、横のずれ
const y = ((contact + turn) % TAU) / TAU * canvas.height;        // ドラムの回転
ctx.lineTo(x, y); ctx.stroke(); texture.needsUpdate = true;` });

/* ---------- 3. ブラウン管（2D・残光） ---------- このタブで光る線は、本物が光るこの1件だけ */
items.push({ name:'ブラウン管：青で描いて、黄で残る', en:'Lissajous on P7 Phosphor', h:440, wide:true, tags:['2D', '残光', 'リサージュ', '計器'],
  desc:'1つの点を、横と縦へ別々の速さで往復させると、速さの<b>比</b>が形になります。画面の粉は2重で、電子が当たった瞬間は青く光り、そのあと<b>黄色い光だけがゆっくり薄れます</b>。ゆっくり描くと点が走る道筋が、速く描くと止まった1つの形が見えます。2つのつまみが次の比へ回るあいだは形がほどけ、合った所でぴたりとそろいます。「近い過去ほど明るい」残り方は、指の跡や、最近の動きを見せる図に使えます。',
  init:(el) => { let st; const RT = [[2, 3], [1, 1], [1, 2], [3, 4], [3, 5]]; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, R = nar ? Math.min(w * .415, h * .315) : h * .425, cx = nar ? w / 2 : w * .37, cy = nar ? R + 20 : h * .5, KR = nar ? Math.min(34, w * .11) : 56, K = nar ? [[w * .27, h - 66], [w * .73, h - 66]] : [[w * .71, h * .4], [w * .89, h * .4]], q = Math.min(1.5, dpr), D = Math.ceil(R * 2 * q);
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = D; const x = c.getContext('2d'); x.scale(q, q); x.translate(R, R); x.lineCap = 'butt'; return [c, x]; }, [Y, y] = mk(), [B, b] = mk(); y.fillStyle = b.fillStyle = '#000'; y.fillRect(-R, -R, 2 * R, 2 * R); b.fillRect(-R, -R, 2 * R, 2 * R);
    const plate = sprite(w, h, dpr, (c) => { const r = rng(6), l = c.createLinearGradient(0, 0, w * .4, h); l.addColorStop(0, '#a9bcbb'); l.addColorStop(1, '#839899'); c.fillStyle = l; c.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 26; i++){ const x = r() * w, yy = r() * h, k = 1 + r() * 2.6; c.fillStyle = r() < .5 ? 'rgba(255,255,255,.09)' : 'rgba(30,50,55,.08)'; c.beginPath(); c.ellipse(x, yy, k, k * .6, r() * 3, 0, TAU); c.fill(); }      // ちりめん塗装
      const ring = (r0, a, z) => { const m = c.createLinearGradient(cx - r0, cy - r0, cx + r0, cy + r0); m.addColorStop(0, a); m.addColorStop(1, z); c.fillStyle = m; c.beginPath(); c.arc(cx, cy, r0, 0, TAU); c.fill(); };
      c.shadowColor = 'rgba(20,35,40,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 7; ring(R + (nar ? 13 : 20), '#f4efe0', '#a59f8c'); c.shadowColor = 'transparent'; ring(R + (nar ? 8 : 12), '#b9b3a0', '#efe9d8'); ring(R + 3, '#23261f', '#5b5d50');
      for (let i = 0; i < 4; i++){ const a = PI / 4 + i * PI / 2, x = cx + Math.cos(a) * (R + (nar ? 24 : 42)), yy = cy + Math.sin(a) * (R + (nar ? 24 : 42)); if (nar && i < 0) continue; c.fillStyle = '#e6e2d4'; c.beginPath(); c.arc(x, yy, 7, 0, TAU); c.fill(); c.strokeStyle = '#6d6a5c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 4.6, yy - 2 + i); c.lineTo(x + 4.6, yy + 2 - i); c.stroke(); }
      K.forEach(([x, yy], n) => { c.strokeStyle = '#1f3236'; c.fillStyle = '#1f3236'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 5; i++){ const a = (-210 + i * 60) * RAD; c.lineWidth = 2; c.beginPath(); c.moveTo(x + Math.cos(a) * (KR + 5), yy + Math.sin(a) * (KR + 5)); c.lineTo(x + Math.cos(a) * (KR + 11), yy + Math.sin(a) * (KR + 11)); c.stroke(); c.font = `800 ${nar ? 14 : 17}px ${FONT}`; c.fillText(i + 1, x + Math.cos(a) * (KR + (nar ? 21 : 24)), yy + Math.sin(a) * (KR + (nar ? 21 : 24))); } c.font = `800 ${nar ? 13 : 15}px ${FONT}`; c.fillText(n ? '縦の速さ' : '横の速さ', x, yy + KR + (nar ? 14 : 20)); }); });
    const knob = sprite(KR * 2.6, KR * 2.6, dpr, (c) => { c.translate(KR * 1.3, KR * 1.3); c.shadowColor = 'rgba(15,28,32,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 6; c.fillStyle = '#23282a'; c.beginPath(); for (let i = 0; i <= 120; i++){ const a = i / 120 * TAU, r = KR * (.98 + .022 * Math.sin(a * 30)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.shadowColor = 'transparent'; const l = c.createLinearGradient(-KR, -KR, KR, KR); l.addColorStop(0, '#5a6366'); l.addColorStop(.5, '#2d3335'); l.addColorStop(1, '#1b1f20'); c.fillStyle = l; c.beginPath(); c.arc(0, 0, KR * .8, 0, TAU); c.fill(); });
    const glass = sprite(R * 2, R * 2, dpr, (c) => { c.translate(R, R); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); let l = c.createRadialGradient(-R * .2, -R * .3, R * .1, 0, 0, R); l.addColorStop(0, '#4d5649'); l.addColorStop(.75, '#343c33'); l.addColorStop(1, '#1d231d'); c.fillStyle = l; c.fillRect(-R, -R, R * 2, R * 2); });
    const over = sprite(R * 2, R * 2, dpr, (c) => { c.translate(R, R); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); c.strokeStyle = 'rgba(12,18,12,.55)'; c.lineWidth = 1; const u = R / 5; c.beginPath(); for (let i = -4; i <= 4; i++){ c.moveTo(i * u, -R); c.lineTo(i * u, R); c.moveTo(-R, i * u); c.lineTo(R, i * u); } c.stroke(); c.beginPath(); for (let i = -20; i <= 20; i++){ const p = i * u / 5; c.moveTo(p, -3); c.lineTo(p, 3); c.moveTo(-3, p); c.lineTo(3, p); } c.stroke();
      // 窓の映りこみ
      c.save(); c.transform(1, .08, -.16, 1, 0, 0); const l = c.createLinearGradient(-R * .7, -R * .8, -R * .2, -R * .1); l.addColorStop(0, 'rgba(235,245,248,.3)'); l.addColorStop(1, 'rgba(235,245,248,.03)'); c.fillStyle = l; for (const [x, yy] of [[-.74, -.74], [-.48, -.74], [-.74, -.42], [-.48, -.42]]) c.fillRect(x * R, yy * R, R * .23, R * .29); c.restore(); const e = c.createRadialGradient(0, 0, R * .82, 0, 0, R); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = e; c.fillRect(-R, -R, R * 2, R * 2); });
    // 動き：a・b は横と縦の速さ。f は描く速さ（1秒に何周か）
    const A = new Spring(2, 1.5, .62), C = new Spring(3, 1.5, .62), HOLD = 5.4, LOOP = HOLD * RT.length + 2; let pa = 0, pb = .8, f = .5, k = 0, px = null, busy = 0, acc = 0; const amp = R * .74; const head = { x:0, y:0 };
    const seg = (c, x0, y0, x1, y1, col, a, ws) => { c.globalCompositeOperation = 'lighter'; c.strokeStyle = col; for (const [lw, m] of ws){ c.globalAlpha = Math.min(1, a * m); c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } c.globalAlpha = 1; };
    const step = (dt, t) => { const u = mod(t, LOOP), i = st && st.r ? st.r - 1 : Math.min(RT.length - 1, Math.floor(u / HOLD)); if (i !== k){ k = i; busy = 1.5; } busy = Math.max(0, busy - dt); A.to = RT[k][0]; C.to = RT[k][1]; A.step(dt); C.step(dt);
      const want = st && st.v ? (st.v === 1 ? .5 : 7) : u < 2.6 || u > LOOP - 1.6 ? .5 : 7; f = damp(f, want, 1.7, dt);
      const roll = .055 * f / (f + 1.5), n = Math.max(1, Math.ceil(f * dt * Math.max(A.x, C.x) * 26)), fd = TAU * f * dt / n; acc += dt; while (acc > 1 / 20){ acc -= 1 / 20; y.globalCompositeOperation = 'source-over'; y.fillStyle = `rgba(0,0,0,${1 - Math.exp(-1 / 20 / 1.25)})`; y.fillRect(-R, -R, R * 2, R * 2); } b.globalCompositeOperation = 'source-over'; b.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt / .2)})`; b.fillRect(-R, -R, R * 2, R * 2);
      const pow = clamp(.7 / Math.pow(f / .5, .5), .05, 1);
      for (let j = 0; j < n; j++){ pa += fd * A.x; pb += fd * C.x + TAU * roll * dt / n; const x = Math.sin(pa) * amp, yy = -Math.sin(pb) * amp; if (px){ seg(y, px[0], px[1], x, yy, '#e9d24a', pow * (f > 3 ? .7 : 1), [[9, .05], [4.6, .16], [2.2, .75]]); seg(b, px[0], px[1], x, yy, '#4f8dff', Math.min(1, pow * 2.2), [[17, .12], [8, .34], [3.6, 1]]); } px = [x, yy]; } head.x = px[0]; head.y = px[1]; };
    for (let i = 0; i < 260; i++) step(1 / 60, 0);
    S.sim = step;
    S.frame = () => { g.drawImage(plate, 0, 0, w, h); g.drawImage(glass, cx - R, cy - R, R * 2, R * 2); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; g.drawImage(Y, cx - R, cy - R, R * 2, R * 2); g.drawImage(B, cx - R, cy - R, R * 2, R * 2);
      if (f < 3){ const r = 15, l = g.createRadialGradient(cx + head.x, cy + head.y, 0, cx + head.x, cy + head.y, r); l.addColorStop(0, 'rgba(235,245,255,1)'); l.addColorStop(.25, 'rgba(150,190,255,.75)'); l.addColorStop(1, 'rgba(80,130,255,0)'); g.globalAlpha = clamp(1.4 - f * .45); g.fillStyle = l; g.fillRect(cx + head.x - r, cy + head.y - r, r * 2, r * 2); g.globalAlpha = 1; } g.restore(); g.drawImage(over, cx - R, cy - R, R * 2, R * 2);
      K.forEach(([x, yy], n) => { const a = (-210 + ((n ? C.x : A.x) - 1) * 60) * RAD, s = KR * 1.3; g.drawImage(knob, x - s, yy - s, s * 2, s * 2); g.strokeStyle = '#f2b233'; g.lineWidth = nar ? 3.5 : 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + Math.cos(a) * KR * .3, yy + Math.sin(a) * KR * .3); g.lineTo(x + Math.cos(a) * KR * .74, yy + Math.sin(a) * KR * .74); g.stroke(); });
      const [m, n] = RT[k], off = Math.abs(A.x - m) + Math.abs(C.x - n), s1 = off > .04 ? '比を変えている。形がほどける' : f < 1.4 ? '点が走る。青く光り、黄色く残る' : `横${m}：縦${n}。形がそろう`; g.fillStyle = '#14262a'; g.textBaseline = 'alphabetic';
      if (nar){ fitF(g, s1, 15, w - 24); g.textAlign = 'center'; g.fillText(s1, w / 2, cy + R + 36); } else { g.font = `900 20px ${FONT}`; g.textAlign = 'left'; g.fillText(s1, w * .655, h * .755); g.font = `600 14px ${FONT}`; g.fillText(`点は1秒に ${f < 1 ? f.toFixed(1) : Math.round(f)} 周`, w * .655, h * .755 + 28); } g.textAlign = 'left'; };
  }, { cls:'mx-s-meter-crt', still:9, label:'丸いブラウン管の上で、青い点が走って黄色い残光の図形を描く。横と縦の速さの比が変わると、形がほどけて、またそろう' }); st = MX.panel(el, [['r', '横と縦の比', ['比は自動', ...RT.map(r => r.join('：'))]], ['v', '描く速さ', ['速さは自動', 'ゆっくり', '速い']]]); return stop; },
  recipe:[['点の位置', '横＝sin(2π・f・a・t)、縦＝sin(2π・f・b・t＋少しずつ増えるずれ)'], ['比 a：b', '2：3 → 1：1 → 1：2 → 3：4 → 3：5。1つ 5.4秒'], ['描く速さ f', 'ゆっくりは1秒に0.5周、速いは7周'], ['残り方', '青は0.2秒、黄は1.25秒で約37%まで薄れる'], ['つまみ', '1秒に1.5回ゆれる、少し行き過ぎて止まるばね（減衰0.62）']],
  reduce:'比が合って、形がそろった1枚で止めます。',
  prompt:`昔のオシロスコープ（丸いブラウン管）に、リサージュ図形が描かれる見本を Canvas 2D で作ってください。
・見た目：日中の実験室。ちりめん塗装の明るい青灰色の金属パネル、象牙色の丸い枠、消えている時は灰緑色の画面（真っ黒にしない）、細い目盛り線、窓の映りこみ。右に黒い大きなつまみを2つ（横の速さ・縦の速さ、目盛り1〜5、指示線は黄 #f2b233）。
・点の位置は x=sin(2π f a t)、y=sin(2π f b t＋ずれ)。ずれを少しずつ増やすと、平らな図形が立体のように回って見える。
・残光は2枚の層で作る。青い層 #4f8dff は0.2秒で、黄色い層 #e9d24a は1.25秒で薄れる（毎回、薄い黒を重ねて減らす）。点が通った所だけ両方の層に線を足し、最後に「加算」で重ねる。速く動く時は1回ぶんの明るさを下げる。
・はじめの約2.5秒はゆっくり（1秒に0.5周）描き、青い点が走って黄色い尾を引くのを見せる。次に1秒7周まで上げ、1つの形に見せる。
・比は 2：3 → 1：1 → 1：2 → 3：4 → 3：5。変えるときは、つまみを少し行き過ぎるばねで回し、途中の半端な比もそのまま描く。形がほどけて、合った所でそろうのが見せ場。
・下に、比と速さを選ぶボタン。言葉は「点が走る」「形がほどける」「形がそろう」を、いまの比と速さから切り替える。スマホの幅では、画面を上、つまみを下に並べる。`,
  code:`for (let i = 0; i < n; i++) {                        // 1コマの間を細かく刻む
  pa += TAU * f * a * dt / n;
  pb += TAU * f * b * dt / n + drift;                 // ずれが増えると、形が回って見える
  const x = Math.sin(pa) * R, y = -Math.sin(pb) * R;
  addLine(yellow, last, [x, y]); addLine(blue, last, [x, y]); last = [x, y];
}
fade(blue, 1 - Math.exp(-dt / .2));                  // 青はすぐ消える
fade(yellow, 1 - Math.exp(-dt / 1.25));               // 黄は残る
ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(yellow, 0, 0); ctx.drawImage(blue, 0, 0);` });

/* ---------- 4. 潮の予測機（2D・製図） ---------- 糸の長さは変わらない。滑車が取った分だけ、ペンが上がる */
items.push({ name:'潮の予測機：5つの輪を、1本の糸が足す', en:'Tide-Predicting Machine', h:440, wide:true, tags:['2D', '製図', '足し算', '潮'],
  desc:'コンピューターの前の時代に、潮の満ち引きを何年も先まで計算した機械です。月や太陽の働きを5つの輪に分け、<b>1本の赤い糸が全部の滑車を上下にぬっています</b>。どれかの滑車が動くと、その分だけ糸の端のペンが動くので、足し算が形になって出てきます。月と太陽の輪がそろうと波は高く（大潮）、ずれると低く（小潮）なります。「小さな動きがいくつも重なって1本の線になる」しくみは、内わけと合計を同時に見せる図に使えます。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, ink = '#1b2a45', red = '#cf2a1b', sea = '#2c6fa3';
    // サンフランシスコの潮の成分（NOAA）：振幅 m、位相 度、速さ 度/時
    const C = [{ a:.576, p:208.2, s:28.984104, n:['月', '1日2回'] }, { a:.370, p:225.4, s:15.041069, n:['月と太陽', '1日1回'] }, { a:.137, p:216.2, s:30, n:['太陽', '1日2回'] }, { a:.230, p:208.4, s:13.943035, n:['月', '1日1回'] }, { a:.122, p:183.2, s:28.43973, n:['月の遠近', '1日2回'] }];      // 左から。0・2・4 が下の段、1・3 が上の段
    const rp = nar ? Math.min(23, (w - 78) / 10) : 32, x0 = nar ? 18 : 40, sc = nar ? rp * 1.39 : 42, WR = nar ? rp * 1.17 : 38, Y = nar ? { t:92, T:172, B:232, b:312, th:58 } : { t:62, T:h * .385, B:h * .615, b:h - 52, th:14 }, xs = C.map((_, i) => x0 + rp * (1 + 2 * i)), xe = x0 + rp * 10, ri = nar ? 8 : 12;
    const P = nar ? { x:12, y:366, w:w - 34, h:h - 366 - 12 } : { x:xe + 74, y:84, w:w - xe - 74 - 46, h:h - 84 - 30 }, px = nar ? w - 22 : P.x + P.w - 10, pc = P.y + P.h * (nar ? .44 : .47), DAY = 2, PD = nar ? 32 : 46;      // 1日＝2秒、紙は1日 46px
    const amp = C.map(() => 1), hrs = (t) => (t + 5) / DAY * 24, val = (i, H) => C[i].a * amp[i] * Math.cos((C[i].s * H - C[i].p) * RAD), sum = (H) => C.reduce((s, _, i) => s + val(i, H), 0);
    const base = sprite(w, h, dpr, (c) => { c.fillStyle = '#f5efdc'; c.fillRect(0, 0, w, h); for (const [k, col] of [[6, 'rgba(112,158,122,.22)'], [30, 'rgba(92,140,106,.42)']]){ c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); for (let x = .5; x < w; x += k){ c.moveTo(x, 0); c.lineTo(x, h); } for (let y = .5; y < h; y += k){ c.moveTo(0, y); c.lineTo(w, y); } c.stroke(); }
      // 枠の板と、軸受けの帯（断面は斜線）
      c.strokeStyle = ink; for (const y of [Y.t, Y.b]){ const H = nar ? 7 : 9; c.fillStyle = '#efe4c4'; c.fillRect(x0 - 10, y - H, xe - x0 + 20, H * 2); c.save(); c.beginPath(); c.rect(x0 - 10, y - H, xe - x0 + 20, H * 2); c.clip(); c.lineWidth = .8; c.beginPath(); for (let x = x0 - 40; x < xe + 20; x += 5){ c.moveTo(x, y + H); c.lineTo(x + H * 2, y - H); } c.stroke(); c.restore(); c.lineWidth = 1.8; c.strokeRect(x0 - 10, y - H, xe - x0 + 20, H * 2); }
      c.lineWidth = 1.8; for (const x of [x0 - 10, xe + 10]){ c.beginPath(); c.moveTo(x, Y.t); c.lineTo(x, Y.b); c.stroke(); } });
    const wheel = sprite(WR * 2 + 8, WR * 2 + 8, dpr, (c) => { c.translate(WR + 4, WR + 4); c.fillStyle = '#e6c67c'; c.strokeStyle = ink; c.lineWidth = 1.8; const N = 36; c.beginPath(); for (let i = 0; i < N * 4; i++){ const a = i / N / 4 * TAU, r = i % 4 < 2 ? WR : WR - 3.4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f8f1de'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, WR - 8, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#e6c67c'; c.beginPath(); c.roundRect(-5.5, -(WR - 9), 11, (WR - 9) * 2, 5); c.fill(); c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(0, 0, 2.6, 0, TAU); c.fill(); });
    const PR = rp + 3, pw0 = sprite(PR * 2, PR * 2, dpr, (c) => { c.translate(PR, PR); wheel0(c, 0, 0, 0); }), pul = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(pw0, -PR, -PR, PR * 2, PR * 2); g.restore(); };
    function wheel0(g, x, y, a){ g.fillStyle = '#fbf7ea'; g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.arc(x, y, rp - 1.5, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 1; g.beginPath(); g.arc(x, y, rp - 6, 0, TAU); g.stroke(); g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 5; i++){ const b = a + i * TAU / 5; g.moveTo(x + Math.cos(b) * 5, y + Math.sin(b) * 5); g.lineTo(x + Math.cos(b) * (rp - 6), y + Math.sin(b) * (rp - 6)); } g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
    const idl = (x, y) => { g.fillStyle = '#e6c67c'; g.strokeStyle = ink; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, ri - 1, 0, TAU); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); };
    // 描いた線は、消さずに持っておく（成分を切りかえても、前に描いた所は変わらない）
    const hist = [], STEP = 1; let nextH = null; const add = (H) => { hist.push([H, sum(H)]); if (hist.length > 24 / STEP * 20) hist.shift(); };
    for (let H = hrs(0) - 24 * 16; H < hrs(0); H += STEP) add(H); nextH = hist[hist.length - 1][0] + STEP;
    S.sim = (dt, t) => { const m = st ? st.m : 0, to = [[1, 1, 1, 1, 1], [1, 0, 0, 0, 0], [1, 0, 1, 0, 0]][m]; for (let i = 0; i < 5; i++) amp[i] = damp(amp[i], to[i], 3.2, dt); const H = hrs(t); while (nextH <= H){ add(nextH); nextH += STEP; } };
    S.frame = (dt, t) => { const H = hrs(t), d = C.map((_, i) => val(i, H) * sc), tot = d.reduce((a, b) => a + b, 0), py = pc - 2 * tot; g.drawImage(base, 0, 0, w, h);
      // 紙と線
      g.save(); g.fillStyle = 'rgba(27,42,69,.16)'; g.fillRect(P.x + 4, P.y + 5, P.w, P.h); g.fillStyle = '#fffdf4'; g.fillRect(P.x, P.y, P.w, P.h); g.beginPath(); g.rect(P.x, P.y, P.w, P.h); g.clip(); const X = (q) => px - 6 - (H - q) / 24 * PD; g.lineWidth = 1; const x1 = P.x;
      g.font = `700 12px ${FONT}`; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; for (let D = Math.floor((H - (px - x1) / PD * 24) / 24); D * 24 < H + 24; D++){ const x = X(D * 24); g.strokeStyle = 'rgba(27,42,69,.32)'; g.beginPath(); g.moveTo(x, P.y); g.lineTo(x, P.y + P.h); g.stroke(); }
      g.strokeStyle = 'rgba(27,42,69,.16)'; g.beginPath(); for (let k = -2; k <= 2; k++) if (k){ const y = pc - k * .5 * 2 * sc; g.moveTo(P.x, y); g.lineTo(P.x + P.w, y); } g.stroke(); g.strokeStyle = 'rgba(27,42,69,.5)'; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(P.x, pc); g.lineTo(P.x + P.w, pc); g.stroke(); g.setLineDash([]);
      const pts = []; for (let i = hist.length - 1; i >= 0; i--){ const x = X(hist[i][0]); pts.push([x, pc - 2 * sc * hist[i][1]]); if (x < x1 - 20) break; } pts.unshift([px - 6, py]);
      g.strokeStyle = 'rgba(44,111,163,.5)'; g.lineWidth = 1; g.beginPath(); { let j = 0; const s0 = 5, off = mod(H / 24 * PD, s0); for (let x = px - 6 - off; x > x1; x -= s0){ while (j < pts.length - 2 && pts[j + 1][0] > x) j++; const a = pts[j], b = pts[j + 1], y = lerp(a[1], b[1], inv(a[0], b[0], x) || 0), yy = a[0] === b[0] ? a[1] : a[1] + (b[1] - a[1]) * (a[0] - x) / (a[0] - b[0]); g.moveTo(x, yy + 3); g.lineTo(x, P.y + P.h - 22); } } g.stroke();
      g.strokeStyle = sea; g.lineWidth = nar ? 2.6 : 3.2; g.lineJoin = 'bevel'; g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke();
      g.fillStyle = 'rgba(255,253,244,.94)'; g.fillRect(P.x, P.y + P.h - 22, P.w, 22); for (let D = Math.floor((H - (px - x1) / PD * 24) / 24); D * 24 < H + 24; D++){ const x = X(D * 24); g.fillStyle = '#44536e'; g.fillText(`${mod(D + 9, 30) + 1}日`, x + PD / 2, P.y + P.h - 7); }
      // いちばん新しい満潮に印
      for (let i = hist.length - 2; i > 1; i--) if (hist[i][1] > hist[i - 1][1] && hist[i][1] >= hist[i + 1][1]){ const x = X(hist[i][0]), y = pc - 2 * sc * hist[i][1], hh = mod(hist[i][0], 24), al = inv(0, 1.5, H - hist[i][0] - .4); g.globalAlpha = al; g.strokeStyle = red; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y - 20); g.stroke(); g.font = `800 13px ${FONT}`; g.textAlign = 'center'; const sy = `満潮 ${Math.floor(hh)}時`, tw = g.measureText(sy).width, tx = Math.min(x, px - 16 - tw / 2), ty = Math.max(P.y + 16, y - 25); g.fillStyle = 'rgba(255,253,244,.88)'; g.fillRect(tx - tw / 2 - 3, ty - 12, tw + 6, 16); g.fillStyle = '#8f1a10'; g.fillText(sy, tx, ty); g.globalAlpha = 1; break; }
      g.restore(); g.strokeStyle = ink; g.lineWidth = 1.8; g.strokeRect(P.x, P.y, P.w, P.h);
      // 名札（糸より先に描く）
      g.font = `700 12px ${FONT}`; C.forEach((c, i) => { const up = i % 2, x = xs[i] + rp * 2 - (nar && i === 3 ? 6 : 0), y = up ? Y.t : Y.b; if (nar && i === 4){ g.globalAlpha = .35 + .65 * amp[4]; g.textAlign = 'center'; g.fillStyle = ink; g.fillText('月の遠近　2回/日', xs[4] - 22, Y.b + 42); g.globalAlpha = 1; return; } const W = nar ? Math.min(38, rp * 2 - 6) : 50, yy = up ? y + (nar ? 28 : 30) : y - (nar ? 38 : 40); g.globalAlpha = .35 + .65 * amp[i]; g.textAlign = 'center'; g.fillStyle = 'rgba(245,239,220,.88)'; g.fillRect(x - W / 2, yy - 12, W, 30); g.fillStyle = ink; g.fillText(c.n[0], x, yy); g.fillText(nar ? c.n[1].slice(2) + '/日' : c.n[1], x, yy + 14); g.globalAlpha = 1; }); g.textAlign = 'left';
      // 輪・ヨーク・滑車
      C.forEach((c, i) => { const up = i % 2, x = xs[i], wy = up ? Y.t : Y.b, a = (c.s * H - c.p) * RAD, s = up ? -1 : 1, y = (up ? Y.T : Y.B) + s * d[i], pinY = wy + s * d[i], pinX = x + Math.sin(a) * c.a * amp[i] * sc, sz = WR * 2 + 8; g.globalAlpha = .4 + .6 * amp[i];
        g.save(); g.translate(x, wy); g.rotate(up ? a : -a); g.drawImage(wheel, -sz / 2, -sz / 2, sz, sz); g.restore();
        // 溝の付いた横木（ピンが横へすべり、上下の動きだけが伝わる）
        g.strokeStyle = ink; g.fillStyle = '#fbf7ea'; g.lineWidth = 1.8; g.beginPath(); g.rect(x - 2.5, Math.min(y, pinY), 5, Math.abs(pinY - y)); g.fill(); g.stroke(); const yw = nar ? WR - 3 : 34; g.beginPath(); g.roundRect(x - yw, pinY - 6, yw * 2, 12, 6); g.fill(); g.stroke(); g.lineWidth = 1; g.beginPath(); g.roundRect(x - yw + 4, pinY - 3.2, yw * 2 - 8, 6.4, 3); g.stroke(); g.fillStyle = red; g.beginPath(); g.arc(pinX, pinY, nar ? 4.4 : 5.2, 0, TAU); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.4; g.stroke(); g.globalAlpha = 1; });
      let u = 0; C.forEach((c, i) => { const up = i % 2, y = (up ? Y.T : Y.B) + (up ? -1 : 1) * d[i]; pul(xs[i], y, (up ? 1 : -1) * (2 * u + d[i]) / rp + i); u += d[i]; });
      // 赤い糸：上の固定点 → 下 → 上 → … → 端の滑車 → ペン
      const ys = C.map((_, i) => (i % 2 ? Y.T : Y.B) + (i % 2 ? -1 : 1) * d[i]); g.strokeStyle = red; g.lineWidth = nar ? 2.2 : 2.8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0, Y.t + 10); C.forEach((_, i) => { const up = i % 2; g.lineTo(x0 + rp * 2 * i, ys[i]); g.arc(xs[i], ys[i], rp, PI, 0, !up); }); g.lineTo(xe, Y.th + ri); g.arc(xe + ri, Y.th + ri, ri, PI, -PI / 2); g.lineTo(px - ri, Y.th); g.arc(px - ri, Y.th + ri, ri, -PI / 2, 0); g.lineTo(px, py - 12); g.stroke();
      idl(xe + ri, Y.th + ri); idl(px - ri, Y.th + ri); g.fillStyle = ink; g.fillRect(x0 - 5, Y.t + 7, 10, 6);
      // ペンと、糸を張るおもり
      g.fillStyle = '#e6c67c'; g.strokeStyle = ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px + 9, py - 13); g.lineTo(px + 9, py + 9); g.lineTo(px - 2, py + 9); g.lineTo(px - 9, py); g.lineTo(px - 2, py - 13); g.closePath(); g.fill(); g.stroke(); g.fillStyle = red; g.beginPath(); g.arc(px - 6, py, 3.4, 0, TAU); g.fill();
      // 言葉
      const diff = mod((C[2].s * H - C[2].p) - (C[0].s * H - C[0].p) + 180, 360) - 180, m = st ? st.m : 0, say = m === 1 ? '月の輪だけ。いつも同じ高さ' : Math.abs(diff) < 55 ? '月と太陽がそろう。大潮' : Math.abs(diff) > 125 ? '月と太陽がずれる。小潮' : diff > 0 ? '少しずつ、ずれていく' : '少しずつ、そろっていく'; g.fillStyle = ink; g.textAlign = 'left'; fitF(g, say, nar ? 17 : 20, nar ? w - 64 : w); g.fillText(say, nar ? 12 : P.x, nar ? 32 : 58); };
  }, { cls:'mx-s-meter-tide', still:3, label:'5つの輪が滑車を上下させ、全部の滑車をぬう1本の赤い糸の端で、ペンが潮の高さの線を描いていく製図風の図' }); st = MX.panel(el, [['m', '使う輪', ['5つ全部', '月だけ', '月と太陽']]]); return stop; },
  recipe:[['時間', '見本の2秒が1日。月の輪は約1秒で1回転'], ['5つの輪', '振れ 0.576・0.370・0.137・0.230・0.122m、速さは1時間に 28.98・15.04・30・13.94・28.44度（サンフランシスコの値）'], ['糸', '滑車が1動くと、ペンは2動く（滑車の両側で糸を取るため）'], ['色', '方眼紙 #f5efdc・線 #1b2a45・糸 #cf2a1b・潮の線 #2c6fa3']],
  reduce:'大潮の満潮が続く所の1枚で止めます。',
  prompt:`潮の満ち引きを歯車と糸で計算する「潮の予測機」を、方眼紙に描いた製図のような Canvas 2D の動く図にしてください。
・紙：クリーム色 #f5efdc に薄い緑の方眼。線は紺 #1b2a45。黄土色の歯車、白い滑車。赤 #cf2a1b は糸とピンだけに使う。
・輪は5つ。振れ（m）と速さ（1時間の角度）は、0.576・28.984／0.370・15.041／0.137・30／0.230・13.943／0.122・28.440。各輪の中心からずらしたピンが、溝のある横木を上下させ、その動きだけが棒で滑車に伝わる。
・滑車は下・上・下・上・下の順に横へ並べ、中心の間をちょうど滑車の直径にする（間の糸がまっすぐ立つ）。赤い糸は、左上に固定した点から、滑車の下・上・下…を順にぬい、最後は右上の小さな滑車を通って、紙の右端のペンにつながる。
・糸の長さは変わらないので、ペンの高さ＝基準＋2×（5つの滑車の動きの合計）。この式で計算し、別々のアニメーションにしない。
・紙は左へ流れ、1日＝2秒。青い線で潮の高さを描き、線の下に細い縦線を並べて海に見せる。満潮のたびに赤い印と「満潮 ○時」を付ける。はじめから約10日ぶんの線を描いておく。
・月の輪（28.984）と太陽の輪（30）の角度の差から、「そろう。大潮」「ずれる。小潮」を切り替える。
・「5つ全部／月だけ／月と太陽」のボタンで、使わない輪の振れをなめらかに0へ。スマホの幅では、機械を上、紙を下に置く。`,
  code:`const d = wheels.map(w => w.amp * Math.cos((w.speed * hour - w.phase) * RAD) * scale);
// 糸の長さは一定。滑車が d 動くと、両側で 2d の糸を取る → 端のペンが 2d 上がる
const penY = baseY - 2 * d.reduce((a, b) => a + b, 0);
ctx.moveTo(x0, anchorY);
d.forEach((v, i) => {                                  // 下・上・下…と、交互にぬう
  const up = i % 2, y = up ? topY - v : bottomY + v;
  ctx.arc(x0 + r * (1 + 2 * i), y, r, Math.PI, 0, !up);
});` });

/* ---------- 5. 姿勢の球（3D・展示室） ---------- 左右：球は部屋に対して傾かない。前後：帯が逆向きに伝えるので、機首を上げると水平線は下がる */
items.push({ grp:2, name:'飛行機の姿勢の球：どちらが傾いたのか', en:'Attitude Ball, Two Points of View', h:440, wide:true, tags:['3D', '視点', '姿勢', '飛行機'],
  desc:'胴を輪切りにした白い機体の中に、空と地面をぬり分けた球が入っています。球は、高速で回るこまにつながっているので、機体が<b>左右に傾いても、いっしょに傾きません</b>。前後の傾きは、しくみで<b>わざと逆向きに伝えます</b>。機首を上げると水平の線が下がり、空が広く見えるので、窓の外の景色と同じ向きに読めます。途中で見る場所を操縦席へ移すと、同じ動きなのに、今度は球と部屋のほうが傾いて見えます。「何を止めて、何を動かして見せるか」は、地図の回転を考える時の手がかりになります。',
  init:(el) => { let st; const stop = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600; S.sun.shadow.mapSize.set(1024, 1024); S.sun.shadow.radius = 9;
    const white = S.mat('#f3f0e8', .62), grey = S.mat('#c9c5ba', .8), orange = S.mat('#f0601a', .42), brass = S.mat('#c8973f', .3, .9), dark = S.mat('#2b3236', .6), wall = new T.Color('#aebfbb'); S.scene.background = wall;
    // 部屋：床・奥の壁・本物の地平の高さに引いた青い線・四角い窓
    const room = S.group(), FL = -3.1, fl = S.add(new T.PlaneGeometry(60, 40), S.mat('#93a6a2', .7), room); fl.rotation.x = -PI / 2; fl.position.set(0, FL, 0); const bw = S.add(new T.PlaneGeometry(60, 26), S.mat('#b4c5c1', .95), room); bw.position.set(0, 6, -11); const line = S.add(new T.PlaneGeometry(60, .1), new T.MeshBasicMaterial({ color:'#f7f2e4' }), room); line.position.set(0, 0, -10.96); const base = S.add(new T.PlaneGeometry(60, .35), S.mat('#7f918d', .9), room); base.position.set(0, FL + .17, -10.95);
    for (const x of [5.6, 10.6]){ const a = S.box3(3, 5.2, .3, S.mat('#8fa19d', .9), .02, room); a.position.set(x, 1.1, -10.9); const b = S.add(new T.PlaneGeometry(2.6, 4.8), new T.MeshBasicMaterial({ color:'#f7fafb' }), room); b.position.set(x, 1.1, -10.74); for (const [p, q, X, Y] of [[.1, 4.8, 0, 0], [2.6, .1, 0, .6]]){ const m = S.add(new T.PlaneGeometry(p, q), S.mat('#8fa19d', .9), room); m.position.set(x + X, 1.1 + Y, -10.72); } }
    // 機体（K）：後ろから見た、輪切りの胴。翼・エンジン
    const K = S.group(), R0 = 1.2, R1 = 1.52, SP = nar ? 2.75 : 3.5; K.rotation.order = 'YXZ';
    const pr = [[R1, 0], [R1 + .02, .4], [R1, 1.4], [R1 - .1, 2.6], [1.15, 3.8], [.62, 4.7], [.2, 5.1], [0, 5.16]], hull = new T.LatheGeometry(new T.SplineCurve(pr.map(p => new T.Vector2(...p))).getPoints(48), 72); hull.rotateX(-PI / 2); S.add(hull, white, K);
    const shape = new T.Shape(); shape.absarc(0, 0, R1, 0, TAU); const hole = new T.Path(); hole.absarc(0, 0, R0, 0, TAU, true); shape.holes.push(hole); const rim = S.add(new T.ExtrudeGeometry(shape, { depth:.1, bevelEnabled:true, bevelSize:.025, bevelThickness:.025, bevelSegments:3, curveSegments:72 }), white, K); rim.position.z = -.05;
    const cup = new T.Mesh(new T.CylinderGeometry(R0, R0, 1.7, 64, 1, true), new T.MeshStandardMaterial({ color:'#6f7678', roughness:.9, side:T.BackSide })); cup.rotation.x = PI / 2; cup.position.z = -.85; K.add(cup); const back = S.add(new T.CircleGeometry(R0, 48), S.mat('#545b5e', .95), K); back.position.z = -1.65;
    for (const s of [-1, 1]){ const sh = new T.Shape(); [[1.3, -.75], [SP, -1.75], [SP, -2.35], [1.3, -2.75]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const wg = new T.ExtrudeGeometry(sh, { depth:.07, bevelEnabled:true, bevelSize:.05, bevelThickness:.045, bevelSegments:4 }); wg.rotateX(PI / 2); if (s < 0) wg.scale(-1, 1, 1); const m = S.add(wg, new T.MeshStandardMaterial({ color:'#f3f0e8', roughness:.62, side:T.DoubleSide }), K); m.position.y = -.25; m.rotation.z = s * .06;
      const e = S.cyl(.27, 1.1, white, 36, K, .2); e.rotation.x = PI / 2; e.position.set(s * SP * .66, -.45, -1.75); const f = S.cyl(.17, .06, dark, 30, K); f.rotation.x = PI / 2; f.position.set(s * SP * .66, -.45, -1.19); const tp = S.box3(.05, .12, .62, orange, .02, K); tp.position.set(s * (SP + .03), -.25 + SP * .058, -2.05); }
    // ふちの角度目もり（10・20・30・45・60度）と、機体の印
    for (const a of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]){ const big = a % 30 === 0, m = S.box3(big ? .05 : .03, big ? .2 : .13, .03, dark, .005, K), q = (90 - a) * RAD, r = R0 + (big ? .14 : .11); m.position.set(Math.cos(q) * r, Math.sin(q) * r, .085); m.rotation.z = -a * RAD; }
    // 機体の印：球の前にかぶせたガラスに描いてある。短い2本の翼と、中央の点
    const mk = new T.MeshStandardMaterial({ color:'#f0601a', roughness:.5, emissive:'#f0601a', emissiveIntensity:.25 }); for (const s of [-1, 1]){ const b = S.box3(.4, .07, .03, mk, .012, K); b.position.set(s * .44, 0, 1.03); const c = S.box3(.07, .15, .03, mk, .012, K); c.position.set(s * .275, -.05, 1.03); } const dot = S.add(new T.SphereGeometry(.05, 20, 14), mk, K); dot.position.z = 1.08;

    // 外の枠（ロールの軸で機体に付き、ピッチだけ機体といっしょに動く）
    const Gm = S.group(), yo = S.add(new T.TorusGeometry(1.115, .035, 12, 48, PI), brass, Gm); yo.rotation.x = -PI / 2; for (const s of [-1, 1]){ const p = S.cyl(.05, .14, brass, 20, Gm); p.rotation.z = PI / 2; p.position.x = s * 1.08; } const pin = S.cyl(.06, .5, brass, 20, Gm); pin.rotation.x = PI / 2; pin.position.z = -1.36;
    // 球：緯度の線が10度ごと
    const tx = sprite(2048, 1024, 1, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#1f5c8c'); g.addColorStop(1, '#5aa3cc'); c.fillStyle = g; c.fillRect(0, 0, 2048, 512); const b = c.createLinearGradient(0, 512, 0, 1024); b.addColorStop(0, '#a8622f'); b.addColorStop(1, '#5b2f15'); c.fillStyle = b; c.fillRect(0, 512, 2048, 512); c.fillStyle = '#fffaf0'; c.fillRect(0, 505, 2048, 14);
      for (let k = 0; k < 24; k++){ const x = k / 24 * 2048; c.fillStyle = 'rgba(255,250,240,.35)'; c.fillRect(x - 1.5, 512 + 40, 3, 300); }
      c.textAlign = 'center'; c.textBaseline = 'middle'; for (const X of [512, 1536]) for (let d = 10; d <= 40; d += 10) for (const s of [-1, 1]){ const y = 512 + s * d / 180 * 1024, l = d % 20 ? 46 : 84; c.fillStyle = '#fffaf0'; c.fillRect(X - l, y - 3, l * 2, 6); if (!(d % 20)){ c.font = '800 34px sans-serif'; c.fillText(d, X - l - 32, y + 1); c.fillText(d, X + l + 32, y + 1); } } for (const X of [512, 1536]) for (let d = 5; d < 40; d += 10) for (const s of [-1, 1]){ c.fillStyle = 'rgba(255,250,240,.8)'; c.fillRect(X - 18, 512 + s * d / 180 * 1024 - 2, 36, 4); } });
    const bt = new T.CanvasTexture(tx); bt.colorSpace = T.SRGBColorSpace; bt.anisotropy = 8; const ball = S.add(new T.SphereGeometry(1.04, 72, 48), new T.MeshPhysicalMaterial({ map:bt, roughness:.42, clearcoat:.5, clearcoatRoughness:.25 })); ball.rotation.y = 0;
    bake(T, K); bake(T, room); bake(T, Gm); room.traverse(m => { m.castShadow = false; });
    // 同じ操縦を2回。1回目は部屋から、2回目は操縦席から
    const HALF = 8, mv = (u) => [track([[0, 14], [1.6, 42], [2.5, 42], [4.7, -36], [5.7, -36], [7.2, 4], [8, 14]], u, ease.inOutSine), track([[0, 2], [2, -3], [4, 13], [5.6, 6], [7, -8], [8, 2]], u, ease.inOutSine)];
    const D = 9.2, cr = nar ? [1.7, .95, 9] : [2.1, 1.0, 8.9], room0 = new T.Vector3(...cr), q0 = new T.Quaternion(), q1 = new T.Quaternion(), m4 = new T.Matrix4(), tg = new T.Vector3(0, nar ? .25 : -.02, -.3), up = new T.Vector3(0, 1, 0), p1 = new T.Vector3(), o = new T.Vector3(); let b = 0, roll = 0, pit = 0;
    S.sim = (dt, t) => { const u = mod(t, HALF * 2), auto = u > HALF - .3 && u < HALF * 2 - 1.3 ? 1 : 0; b = clamp(b + Math.sign((st && st.v ? st.v - 1 : auto) - b) * dt / 1.25); if (!st || !st.v){ if (Math.abs(b - auto) < .001) b = auto; } };
    S.frame = (dt, t) => { [roll, pit] = mv(mod(t, HALF)); K.rotation.set(pit * RAD, 0, -roll * RAD); Gm.rotation.set(pit * RAD, 0, 0); ball.rotation.x = 2 * pit * RAD;      // 機体に対して、機体と同じ角度だけ逆向きに（部屋に対しては2倍）
      const e = ease.inOutCubic(clamp(b)); K.updateMatrixWorld(); m4.lookAt(room0, tg, up); q0.setFromRotationMatrix(m4); p1.set(0, nar ? .22 : 0, D).applyQuaternion(K.quaternion); q1.copy(K.quaternion); S.cam.position.copy(room0).lerp(p1, e); if (e > 0 && e < 1) S.cam.position.setLength(lerp(room0.length(), p1.length(), e)); S.cam.quaternion.copy(q0).slerp(q1, e); };
    S.after = (g, pw) => { const k = pw / w, e = b > .5; g.save(); g.scale(k, k); g.fillStyle = '#22292c'; g.textBaseline = 'alphabetic'; const x = nar ? 14 : 24, say = b > .02 && b < .98 ? '見る場所を移す' : e ? '操縦席から：傾くのは球と部屋' : '部屋から：傾くのは機体'; fitF(g, say, nar ? 17 : 21, w - 66); g.fillText(say, x, nar ? 32 : 40); g.font = `700 14px ${FONT}`; const a = Math.round(Math.abs(roll)), c = Math.round(Math.abs(pit)); g.fillText(a < 1 ? '左右は水平' : (roll > 0 ? '右' : '左') + `に ${a}°`, x, nar ? 56 : 66); g.fillText(c < 3 ? '前後はほぼ水平' : pit > 0 ? `機首上げ ${c}°：${nar ? '' : '線が下がり、'}空が増える` : `機首下げ ${c}°：${nar ? '' : '線が上がり、'}地面が増える`, x, nar ? 77 : 88); g.restore(); };
  }, { fov:25, orbit:false, env:.62, sun:1.9, sunAt:[-4.5, 8, 6], shadow:6, fit:1.0, still:2.4, cls:'mx-s-meter-ball', label:'輪切りの白い飛行機の胴に、空と地面をぬり分けた球が入っている。機体が左右に傾いても球は傾かず、機首を上げると水平の線が下がって空が増える。操縦席の視点では、球と部屋が傾いて見える' }); st = MX.panel(el, [['v', '見る場所', ['自動で移る', '部屋から', '操縦席から']]]); return stop; },
  recipe:[['傾き', '左右は 右42° → 左36°、前後は −8〜13°。1回の操縦が 8秒'], ['見る場所', '1.25秒で部屋から操縦席へ移る。その間も機体は動き続ける'], ['球の左右', '部屋に対して回さない（機体から見ると、傾きと逆に回る）'], ['球の前後', '機体に対して、機体と同じ角度だけ逆向き。部屋に対しては、機体の2倍（上に13°なら26°）'], ['ふちの目もり', '左右に 10・20・30・45・60°'], ['色', '部屋 #b4c5c1・白い機体・空 #5aa3cc・土 #a8622f・印 #f0601a']],
  reduce:'機体が右に大きく傾いた、部屋からの1枚で止めます。',
  prompt:`飛行機の「姿勢指示器」のしくみを、three.js の3Dの展示模型として作ってください。伝えたいこと：「左右に傾いているのは球ではなく機体。どこから見るかで、傾いて見える物が変わる」。
・淡い青緑 #b4c5c1 の展示室。奥の壁に、目の高さの白い線を1本（本物の地平線の役）。床・窓・やわらかい影。
・主役は、胴を輪切りにして後ろから見た白い機体。胴の丸い口の中に、直径いっぱいの球。球は上半分が空色 #5aa3cc、下半分が土色 #a8622f、境目に白い水平線、10度ごとに短い線と数字。口のふちに 10・20・30・45・60度の目もり。球のすぐ前に、オレンジ #f0601a の短い印（左右の翼は、球の半分までのまっすぐな棒。中央に点。機体に固定）。左右に翼とエンジン。
・動き：機体のグループだけを、左右（ロール）と前後（ピッチ）に回す。右に42度 → 少し止まる → 左に36度 → 戻る、を8秒で。球は左右には一切回さない。前後は、機体の角度の2倍を、機首が上がる向きに球へかける（＝機体から見ると同じ角度だけ逆向き）。こうすると、機首を上げた時に水平線が印より下がり、空が広く見える。本物も、こまの動きを帯や歯車で逆向きに伝えている。球を後ろから支えるしんちゅうの枠は、前後の傾きだけ機体に合わせる。
・見せ場：1回目の操縦は部屋に固定したカメラ、2回目は機体に固定したカメラ（機体の回転をそのままカメラの回転にする）。間は1.25秒かけて、位置と向きの両方をなめらかに移す。操縦席の視点では、印とふちが止まり、球と部屋全体が反対に傾く。
・左上に「部屋から：傾くのは機体」「操縦席から：傾くのは球と部屋」と、いまの角度、「機首上げ 13°：線が下がり、空が増える」。言葉は、カメラがどちらにあるかで切り替える。
・ボタンで「自動で移る／部屋から／操縦席から」を選べる。スマホの幅では翼を短くして、球を大きく見せる。`,
  code:`plane.rotation.set(pitch, 0, -roll);        // 動かすのは機体だけ
ball.rotation.set(2 * pitch, 0, 0);         // 左右は回さない。前後は逆向きに伝える（機首上げで空が増える）
seat.set(0, 0, 9.2).applyQuaternion(plane.quaternion);
camera.position.copy(roomView).lerp(seat, k);                 // k：0=部屋、1=操縦席
camera.quaternion.copy(roomLook).slerp(plane.quaternion, k);  // 機体と同じ回転にすると、球が回って見える` });

/* ---------- 6. 気圧計（写実の2D） ---------- 引っかかる針は、ばね＋かわいたまさつ。たたくと、まさつが一瞬だけ消える */
items.push({ grp:2, name:'気圧計：たたくと針が飛んで追いつく', en:'Tapping an Aneroid Barometer', h:470, wide:true, tags:['2D', 'まさつ', '針', '触れる'],
  desc:'あらしが近づくと気圧が下がり、中の金属の箱はなめらかにふくらみます。ところが、文字盤の青い針は<b>細かなまさつで引っかかり、遅れます</b>。ガラスを軽くたたくと、まさつが一瞬だけ外れて針が飛び、行き過ぎて、ゆれながら本当の値で止まります。赤い三角が本当の気圧、金色の針がたたく前の位置です。文字盤か、下のボタンを押してたたけます。「ためて、きっかけで一気に動く」針は、更新を知らせる場面に使えます。',
  init:(el) => { let tapNow = null; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, R = nar ? w * .43 : h * .455, cx = nar ? w / 2 : w * .315, cy = nar ? R + 62 : h * .5, ang = (p) => (-90 + (p - 1000) * 3.3) * RAD, Q = nar ? { x:12, y:cy + R + 20, w:w - 24, h:h - cy - R - 32 } : { x:w * .615, y:h * .36, w:w * .355, h:h * .54 };
    const pol = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
    // 壁紙と窓の光。晴れとあらしの2枚を重ねて、気圧で混ぜる
    const WIN = nar ? [w * .05, 0, w * .9, h * .62] : [w * .06, -h * .1, w * .52, h * 1.12];
    const wall = (storm) => sprite(w, h, dpr, (c) => { c.fillStyle = storm ? '#4a2224' : '#7a3330'; c.fillRect(0, 0, w, h); const u = 52; for (let j = -1; j < h / u + 1; j++) for (let i = -1; i < w / u + 1; i++){ const x = (i + (j % 2 ? .5 : 0)) * u, y = j * u; c.save(); c.translate(x, y); c.fillStyle = storm ? 'rgba(20,6,10,.32)' : 'rgba(60,16,18,.34)'; c.beginPath(); for (let k = 0; k < 4; k++){ c.rotate(PI / 2); c.moveTo(0, 0); c.bezierCurveTo(9, -5, 9, -17, 0, -22); c.bezierCurveTo(-9, -17, -9, -5, 0, 0); } c.fill(); c.fillStyle = storm ? 'rgba(190,140,100,.14)' : 'rgba(236,180,120,.24)'; c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill(); c.restore(); }
      const [X, Y, W, H] = WIN; c.save(); c.transform(1, .1, -.22, 1, h * .1, 0); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++){ const l = c.createLinearGradient(X, Y, X + W, Y + H); l.addColorStop(0, storm ? 'rgba(150,170,185,.16)' : 'rgba(255,214,150,.42)'); l.addColorStop(1, storm ? 'rgba(150,170,185,.07)' : 'rgba(255,200,130,.2)'); c.fillStyle = l; c.fillRect(X + i * W / 2 + 7, Y + j * H / 3 + 7, W / 2 - 14, H / 3 - 14); } c.restore();
      const v = c.createRadialGradient(cx, cy, R, cx, cy, w * .8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,0,4,.45)'); c.fillStyle = v; c.fillRect(0, 0, w, h); }), W0 = wall(false), W1 = wall(true);
    const metal = (c, r, stops) => { const q = c.createConicGradient(-PI * .75, 0, 0); stops.forEach(([a, b]) => q.addColorStop(a, b)); c.fillStyle = q; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }, BR = [[0, '#fff0c0'], [.12, '#d9a548'], [.3, '#8b5a1d'], [.42, '#c98f38'], [.5, '#f0cf7c'], [.62, '#a26c26'], [.8, '#6d4315'], [.92, '#d39c40'], [1, '#fff0c0']];
    const SZ = R * 1.16, body = sprite(SZ * 2, SZ * 2, dpr, (c) => { c.translate(SZ, SZ); c.shadowColor = 'rgba(10,0,2,.6)'; c.shadowBlur = R * .12; c.shadowOffsetX = R * .035; c.shadowOffsetY = R * .07; metal(c, R, BR); c.shadowColor = 'transparent'; metal(c, R * .955, BR.map(([a, b]) => [mod(a + .5, 1.0001), b]).sort((a, b) => a[0] - b[0])); metal(c, R * .925, BR);
      const r0 = R * .895, l = c.createRadialGradient(-R * .3, -R * .35, R * .2, 0, 0, r0); l.addColorStop(0, '#fffdf4'); l.addColorStop(1, '#e8e0cb'); c.fillStyle = l; c.beginPath(); c.arc(0, 0, r0, 0, TAU); c.fill();
      c.strokeStyle = '#20222a'; c.fillStyle = '#20222a'; for (let p = 960; p <= 1040; p++){ const a = ang(p), T = p % 10 === 0, F = p % 5 === 0; c.lineWidth = T ? 2 : 1; c.beginPath(); c.moveTo(...pol(R * .85, a)); c.lineTo(...pol(R * (T ? .785 : F ? .805 : .825), a)); c.stroke(); } c.lineWidth = 1; c.beginPath(); c.arc(0, 0, R * .85, ang(960), ang(1040)); c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle'; const put = (s, r, a, f) => { c.save(); c.rotate(a + PI / 2); c.font = f; c.fillText(s, 0, -r); c.restore(); }; for (let p = 960; p <= 1040; p += 10) put(p % 100 === 0 ? p : String(p).slice(-3).replace(/^0/, ''), R * .725, ang(p), `700 ${Math.max(12, R * .066)}px Georgia, serif`);
      const word = (s, p, k) => { const f = Math.max(12, R * .07), st = f * 1.12 / (R * .6), n = [...s]; n.forEach((ch, i) => put(ch, R * .6, ang(p) + (i - (n.length - 1) / 2) * st, `800 ${f}px ${FONT}`)); }; word('あらし', 966); word('雨', 983); word('変わりやすい', 1000); word('晴れ', 1017); word('よく晴れ', 1034); c.font = `700 ${Math.max(12, R * .058)}px ${FONT}`; c.fillText('hPa', 0, R * .72);
      // 中を見せる丸い窓：板・箱・ばね
      metal(c, R * .505, BR); const q = c.createLinearGradient(-R * .4, -R * .4, R * .4, R * .4); q.addColorStop(0, '#d8b66c'); q.addColorStop(.5, '#a67c36'); q.addColorStop(1, '#6e4d1d'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, R * .475, 0, TAU); c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,240,190,.09)'; for (let i = -60; i < 60; i++){ c.lineWidth = .8; c.beginPath(); c.moveTo(-R, i * 4); c.lineTo(R, i * 4 + 30); c.stroke(); }
      for (const [k, a, b] of [[.27, '#f7f8f6', '#6d7478'], [.235, '#7b8286', '#eef0ee'], [.2, '#f7f8f6', '#777e82'], [.165, '#7b8286', '#eef0ee'], [.13, '#fbfbf8', '#838a8d'], [.09, '#8a9195', '#f3f4f1'], [.05, '#fbfbf8', '#90979a']]){ const l2 = c.createLinearGradient(-R * k, -R * k + R * .12, R * k, R * k + R * .12); l2.addColorStop(0, a); l2.addColorStop(1, b); c.fillStyle = l2; c.beginPath(); c.arc(0, R * .13, R * k, 0, TAU); c.fill(); }
      for (const [x, y] of [[-.36, -.12], [.36, -.12], [-.2, .38], [.2, .38]]){ metal(c, 0, BR); c.save(); c.translate(x * R, y * R); metal(c, R * .036, [[0, '#fff'], [.5, '#64686b'], [1, '#fff']]); c.strokeStyle = '#33373a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-R * .022, R * .012); c.lineTo(R * .022, -R * .012); c.stroke(); c.restore(); } c.restore();
      const e = c.createRadialGradient(0, 0, R * .8, 0, 0, R * .9); e.addColorStop(0, 'rgba(60,40,10,0)'); e.addColorStop(1, 'rgba(60,40,10,.32)'); c.fillStyle = e; c.beginPath(); c.arc(0, 0, r0, 0, TAU); c.fill(); const e2 = c.createRadialGradient(0, 0, R * .36, 0, 0, R * .476); e2.addColorStop(0, 'rgba(30,14,0,0)'); e2.addColorStop(1, 'rgba(30,14,0,.55)'); c.fillStyle = e2; c.beginPath(); c.arc(0, 0, R * .476, 0, TAU); c.fill(); });
    const hub = sprite(R * .1, R * .1, dpr, (c) => { c.translate(R * .05, R * .05); metal(c, R * .045, BR); });
    const glass = sprite(R * 2, R * 2, dpr, (c) => { c.translate(R, R); c.beginPath(); c.arc(0, 0, R * .895, 0, TAU); c.clip(); const l = c.createLinearGradient(-R * .7, -R * .8, R * .1, R * .2); l.addColorStop(0, 'rgba(255,255,255,.34)'); l.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = l; c.beginPath(); c.moveTo(-R, -R); c.lineTo(R * .35, -R); c.bezierCurveTo(-R * .1, -R * .4, -R * .5, -R * .05, -R, R * .3); c.fill(); });
    const hand = (col, hi, long, tail) => sprite(R * 2, R * .3, dpr, (c) => { c.translate(R, R * .15); const f = (o) => { c.beginPath(); c.moveTo(R * long, o); c.lineTo(R * .5, R * .016 + o); c.lineTo(R * .06, R * .024 + o); c.arc(0, o, R * .052, .4, PI - .4); c.lineTo(-R * tail, R * .02 + o); c.arc(-R * tail - R * .04, o, R * .046, .5, TAU - .5); c.lineTo(-R * .06, -R * .02 + o); c.arc(0, o, R * .052, PI + .4, -.4); c.lineTo(R * .06, -R * .024 + o); c.lineTo(R * .5, -R * .016 + o); c.closePath(); }; const l = c.createLinearGradient(0, -R * .05, 0, R * .05); l.addColorStop(0, hi); l.addColorStop(.5, col); l.addColorStop(1, '#0b1020'); c.fillStyle = l; f(0); c.fill(); }), needle = hand('#1d3f86', '#7fa6e6', .79, .22), gold = hand('#c58f2e', '#fff0b8', .74, .1), shadow = sprite(R * 2, R * .3, dpr, (c) => { c.translate(R, R * .15); c.fillStyle = 'rgba(40,20,0,.32)'; c.beginPath(); c.moveTo(R * .79, 0); c.lineTo(R * .06, R * .028); c.arc(0, 0, R * .055, .5, PI - .5); c.lineTo(-R * .24, R * .02); c.arc(-R * .26, 0, R * .046, 0, TAU); c.lineTo(-R * .06, -R * .02); c.lineTo(R * .06, -R * .028); c.closePath(); c.fill(); });
    // 気圧の変わり方（26秒で、あらしが来て去る）
    const LOOP = 26, pr = (t) => track([[0, 1014], [6, 992], [12, 968], [13.6, 968], [19, 992], [24.6, 1014], [26, 1014]], mod(t + 1.6, LOOP), (k) => lerp(k, ease.inOutSine(k), .5)), w0 = TAU * 1.9, HOLD = 11;
    let x = 1018, v = 0, fr = 1, last = 99, old = 1018, sh = 0, hit = S.ptr.hit, wait = 0, rings = [], mine = 0;
    const tap = (px, py) => { last = 0; old = x; fr = 0; sh = 1; rings.push({ x:px ?? cx + R * .34, y:py ?? cy - R * .3, a:0 }); }; tapNow = () => { mine = 8; tap(); };
    S.sim = (dt, t) => { const p = pr(t); if (S.ptr.hit !== hit){ hit = S.ptr.hit; if (Math.hypot(S.ptr.px - cx, S.ptr.py - cy) < R){ mine = 8; tap(S.ptr.px, S.ptr.py); } } mine = Math.max(0, mine - dt); wait = Math.abs(p - x) > 9 && Math.abs(v) < .5 ? wait + dt : 0; last += dt; if (!mine && wait > .15 && last > 2) tap(); fr = last < 1.7 ? .01 : clamp(fr + dt * 3);
      for (let i = 0; i < 6; i++){ const H = dt / 6, f = w0 * w0 * (p - x), lim = w0 * w0 * HOLD * fr; if (Math.abs(v) < .6 && Math.abs(f) < lim) v = 0; else { v += (f - 2 * .1 * w0 * v) * H; const k = w0 * w0 * .5 * fr * H; v = Math.abs(v) < k ? 0 : v - Math.sign(v) * k; } x += v * H; }
      sh = damp(sh, 0, 7, dt); rings.forEach(r => r.a += dt); rings = rings.filter(r => r.a < .7); };
    const rain = [...Array(70)].map((_, i) => { const r = rng(i + 3); return [r(), r(), .6 + r() * .7]; });
    S.frame = (dt, t) => { const p = pr(t), storm = sm(1002, 976, p); if (storm < .995) g.drawImage(W0, 0, 0, w, h); if (storm > .005){ g.globalAlpha = storm; g.drawImage(W1, 0, 0, w, h); } g.globalAlpha = 1;
      if (storm > .3){ const [X, Y, W, H] = WIN; g.save(); g.transform(1, .1, -.22, 1, h * .1, 0); g.beginPath(); g.rect(X, Y, W, H); g.clip(); g.strokeStyle = `rgba(200,215,225,${.2 * sm(.3, .8, storm)})`; g.lineWidth = 1.4; g.beginPath(); for (const [a, b, k] of rain){ const y = mod(b + t * k * .55, 1.1) * H + Y; g.moveTo(X + a * W, y); g.lineTo(X + a * W - 3, y + 16 * k); } g.stroke(); g.restore(); }
      const ox = Math.sin(t * 74) * sh * 2.2, oy = Math.cos(t * 61) * sh * 1.6; g.save(); g.translate(cx + ox, cy + oy); g.drawImage(body, -SZ, -SZ, SZ * 2, SZ * 2);
      // 窓の中：箱の上のてこ → くさり → 針の軸
      const la = (-14 - (p - 1000) * .32) * RAD, L0 = [-R * .3, R * .13], tip = [L0[0] + Math.cos(la) * R * .56, L0[1] + Math.sin(la) * R * .56]; g.lineCap = 'round'; g.strokeStyle = 'rgba(30,14,0,.4)'; g.lineWidth = R * .05; g.beginPath(); g.moveTo(L0[0] + 3, L0[1] + 5); g.lineTo(tip[0] + 3, tip[1] + 5); g.stroke(); g.strokeStyle = '#4f565a'; g.lineWidth = R * .05; g.beginPath(); g.moveTo(...L0); g.lineTo(...tip); g.stroke(); g.strokeStyle = '#dfe4e4'; g.lineWidth = R * .018; g.beginPath(); g.moveTo(L0[0], L0[1] - R * .01); g.lineTo(tip[0], tip[1] - R * .01); g.stroke();
      g.strokeStyle = '#2d2417'; g.lineWidth = 2.4; g.setLineDash([3, 2.4]); g.beginPath(); g.moveTo(...tip); g.lineTo(R * .05, -R * .035); g.stroke(); g.setLineDash([]);
      // 本当の気圧（赤い三角）
      const ta = ang(p); g.save(); g.rotate(ta); g.fillStyle = '#d3301c'; g.strokeStyle = '#fff6e4'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(R * .835, 0); g.lineTo(R * .925, -R * .042); g.lineTo(R * .925, R * .042); g.closePath(); g.fill(); g.stroke(); g.restore();
      // 針の遅れを、うすい赤の弧で
      const a0 = ang(x), d = p - x; if (Math.abs(d) > .4){ g.strokeStyle = 'rgba(211,48,28,.5)'; g.lineWidth = R * .05; g.lineCap = 'butt'; g.beginPath(); g.arc(0, 0, R * .872, Math.min(a0, ta), Math.max(a0, ta)); g.stroke(); }
      const H = R * .15; for (const [im, a, o, al] of [[shadow, ang(old), 3, .6], [gold, ang(old), 0, 1], [shadow, a0, 7, 1], [needle, a0, 0, 1]]){ g.save(); g.translate(o * .6, o); g.rotate(a); g.globalAlpha = al; g.drawImage(im, -R, -H, R * 2, H * 2); g.restore(); } g.globalAlpha = 1; g.drawImage(hub, -R * .05, -R * .05, R * .1, R * .1); g.drawImage(glass, -R, -R, R * 2, R * 2); g.restore();
      for (const r of rings) for (const k of [0, .1]){ const a = r.a - k; if (a < 0) continue; g.strokeStyle = `rgba(255,255,255,${.85 * (1 - a / .7)})`; g.lineWidth = 3 * (1 - a / .7) + .5; g.beginPath(); g.arc(r.x, r.y, 6 + a * R * .7, 0, TAU); g.stroke(); }
      // 横から見た箱：なめらかにふくらむ（動きは大きく見せている）
      g.save(); g.fillStyle = 'rgba(12,0,2,.4)'; g.fillRect(Q.x + 5, Q.y + 7, Q.w, Q.h); g.fillStyle = '#f3ead4'; g.fillRect(Q.x, Q.y, Q.w, Q.h); g.strokeStyle = '#b98a3c'; g.lineWidth = 5; g.strokeRect(Q.x + 2.5, Q.y + 2.5, Q.w - 5, Q.h - 5); g.beginPath(); g.rect(Q.x + 5, Q.y + 5, Q.w - 10, Q.h - 10); g.clip();
      const by = Q.y + Q.h - (nar ? 22 : 30), bx = Q.x + Q.w * .3, bw = Q.w * (nar ? .2 : .22), th = lerp(Q.h * .2, Q.h * .335, inv(1012, 970, p)), n = 5; g.fillStyle = '#7b5a28'; g.fillRect(Q.x, by, Q.w, 60);
      const side = (s) => [...Array(n + 1)].map((_, i) => { const u = i / n; return [bx + s * bw * (1 - .04 * (i % 2)), by - 4 - u * th]; }), l = g.createLinearGradient(bx - bw, 0, bx + bw, 0); l.addColorStop(0, '#7d8589'); l.addColorStop(.3, '#f6f8f7'); l.addColorStop(.7, '#aab1b4'); l.addColorStop(1, '#5c6468'); g.fillStyle = l; g.strokeStyle = '#30373b'; g.lineWidth = 1.6; g.beginPath(); const A = side(-1), B = side(1).reverse(), bulge = th * .06; g.moveTo(...A[0]); for (let i = 1; i <= n; i++){ const m = [(A[i][0] - 5), (A[i][1] + A[i - 1][1]) / 2]; g.quadraticCurveTo(m[0] - 3, m[1], ...A[i]); } g.quadraticCurveTo(bx, by - 4 - th - bulge * 2, ...B[0]); for (let i = 1; i <= n; i++){ const m = [(B[i][0] + 5), (B[i][1] + B[i - 1][1]) / 2]; g.quadraticCurveTo(m[0] + 3, m[1], ...B[i]); } g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(48,55,59,.45)'; g.lineWidth = 1; for (let i = 1; i < n; i++){ g.beginPath(); g.moveTo(A[i][0], A[i][1]); g.quadraticCurveTo(bx, A[i][1] - bulge * i / n * 2, side(1)[i][0], A[i][1]); g.stroke(); }
      const ty = by - 4 - th - bulge - 7, fx = Q.x + Q.w * .07, fy = by - Q.h * .315, sl = (ty - fy) / (bx - fx), ex = Q.x + Q.w * .8, ey = fy + sl * (ex - fx); g.fillStyle = '#8b6428'; g.fillRect(fx - 5, fy, 10, by - fy); g.lineCap = 'round'; g.strokeStyle = '#30373b'; g.lineWidth = 8; g.beginPath(); g.moveTo(fx, fy); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = '#c9d0d1'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#30373b'; g.beginPath(); g.arc(fx, fy, 5, 0, TAU); g.fill(); g.fillRect(bx - 3, ty, 6, 8); g.fillStyle = '#d3301c'; g.beginPath(); g.arc(ex, ey, 6, 0, TAU); g.fill();
      g.fillStyle = '#2b1c10'; g.font = `800 13px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(nar ? '横から見た箱：なめらかに動く' : '横から見た箱（動きは大きく見せています）', Q.x + 14, Q.y + 13); g.restore();
      const stuck = Math.abs(v) < .5, say = last < 1.9 ? 'たたくと、針が飛んで追いつく' : Math.abs(d) > 1 && d * (pr(t + .3) - pr(t)) < 0 ? '針は、少し行き過ぎて止まった' : Math.abs(d) > 1 ? (nar ? '' : '気圧は') + (d < 0 ? '下がったのに、針が動かない' : '上がったのに、針が動かない') : '針と気圧が合っている'; g.fillStyle = '#fff1dc'; g.textBaseline = 'alphabetic'; fitF(g, say, nar ? 16 : 20, nar ? w - 66 : Q.w); const X = nar ? 14 : Q.x, Y = nar ? 28 : Q.y - 62; g.fillText(say, X, Y); g.font = `700 14px ${FONT}`; g.fillText(`気圧 ${Math.round(p)} hPa　針 ${Math.round(x)} hPa`, X, Y + 24); };
  }, { cls:'mx-s-meter-baro', still:.62, label:'しんちゅうの丸い気圧計。気圧が下がっても針は引っかかって遅れ、ガラスをたたくと飛んで、ゆれながら本当の値で止まる' });
    const bar = document.createElement('div'); bar.className = 'mx-ctl mx-seg'; const b = document.createElement('button'); b.type = 'button'; b.textContent = 'ガラスをたたく'; b.onclick = () => tapNow && tapNow(); bar.append(b); el.append(bar); return stop; },
  recipe:[['針の動き', '1秒に1.9回ゆれるばね、減衰 0.1。たたいてから3回ほどゆれて止まる'], ['引っかかり', '本当の値との差が 11hPa になるまで動かない（飛ぶ所を見せるための誇張）。自動では 9hPa ずれたらたたく。たたくと1.7秒だけ、まさつが約0になる'], ['気圧', '1014 → 968 → 1014hPa を26秒で。目もりは1hPaが3.3度'], ['色', '壁紙 #7a3330・しんちゅう・針 #1d3f86・本当の値 #d3301c']],
  reduce:'たたいた直後の、針が飛んだ1枚で止めます。',
  prompt:`古い真ちゅうの気圧計を、写真のような質感の Canvas 2D で作ってください。見せ場は「引っかかっていた針が、ガラスをたたいた瞬間に飛ぶ」ところ。
・見た目：臙脂の花柄の壁紙 #7a3330 に窓の光。真ちゅうの厚い輪、白いほうろうの文字盤（960〜1040hPa、上が1000、1hPa＝3.3度、「あらし・雨・変わりやすい・晴れ・よく晴れ」）。中央の丸い窓から、銀色の波形の箱・てこ・くさりが見える。青い鋼の針、たたく前の位置を示す金の針、外側に本当の気圧を示す小さな赤い三角。
・気圧は26秒で 1014→968→1014。始まりは、下がり始めた所から。下がるほど部屋を暗い青みに寄せ、窓の光の中に雨の筋を流す。
・針の計算：本当の値に向かうばね（1秒に1.9回・減衰0.1）に、かわいたまさつを足す。差が11hPaより小さく、止まっている時は、まったく動かさない。
・たたく：1.7秒だけまさつをほぼ0にする。針は加速して20度以上行き過ぎ、3回ほどゆれて止まる。同時に、ガラスに白い輪が2つ広がり、本体が2pxほど、すぐ消えるふるえ方をする。
・差が9hPaたまると自動でたたく（針が約30度飛ぶ）。文字盤のクリックと「ガラスをたたく」ボタンでもたたける。
・となりに「横から見た箱」の図。気圧が下がると箱がふくらみ、てこの先が上がる。こちらは引っかからず、なめらかに動かして、針との違いを見せる。
・「気圧は下がったのに、針が動かない」「たたくと、針が飛んで追いつく」は、差と、たたいてからの時間から切り替える。スマホの幅では図を下に置く。`,
  code:`const pull = w0 * w0 * (pressure - needle);        // 本当の値へ引くばね
const hold = w0 * w0 * 11 * friction;               // まさつが耐えられる力
if (Math.abs(speed) < .6 && Math.abs(pull) < hold) speed = 0;   // 引っかかったまま
else speed += (pull - 2 * .1 * w0 * speed) * dt;    // 外れると、行き過ぎてゆれる
needle += speed * dt;
function tap() { friction = 0; sinceTap = 0; }       // たたくと、まさつが一瞬消える
friction = sinceTap < 1.7 ? .01 : Math.min(1, friction + dt * 3);` });

/* ---------- 7. 心電図（紙の帯） ---------- 1本の矢印の影を、3つの方向へまっすぐ落として波にする */
items.push({ name:'心電図：1本の矢印の影が、3本の波になる', en:'One Heart Vector, Three ECG Leads', h:470, wide:true, tags:['2D', '紙', '投影', '医療'],
  desc:'心臓が1回打つあいだに、電気の向きと強さは1本の矢印のように動き、3つの輪をえがきます。小さな輪のP（緑）、大きく速い輪のQRS（黒）、ゆっくりした輪のT（青）です。体に付ける3組の電極は、<b>この同じ矢印を、3つの方向から見ています</b>。矢印の先から3本の点線をまっすぐ落とすと、それぞれの紙に波が描かれます。3方向へ流れる紙の形がちがうのは、見る向きがちがうだけです。「1つの元から、いくつもの見え方が出る」ことを伝える図の手本になります。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, cx = w * .5, cy = nar ? 256 : h * .575, OFF = nar ? Math.min(84, w * .3) : 102, TOP = nar ? 46 : 0, u = OFF * .92, mm = u / 10, HP = OFF * 1.06, HM = OFF * .5, ink = '#26222a', red = '#c9261c', SLOW = 5, V = 25 * mm / SLOW, bg = '#e7a896';      // u：1mV の長さ。紙は1mV=10mm、25mm/秒（5倍ゆっくり）
    // 誘導の向き（下が+90度）：I は0度、II は60度、III は120度。紙は、その向きと直角に、外へ流れる
    const LD = [{ n:'I', a:0, f:-90 }, { n:'II', a:60, f:150 }, { n:'III', a:120, f:30 }].map(l => ({ ...l, x:Math.cos(l.a * RAD), y:Math.sin(l.a * RAD), fx:Math.cos(l.f * RAD), fy:Math.sin(l.f * RAD) }));
    // 心臓の矢印：ガウス形の山を足した見本用の形。[中心秒, 幅秒, 強さmV, 向き度]
    const W = [[.1, .024, .2, 62], [.14, .02, .1, 30], [.233, .0085, .17, 205], [.253, .012, .68, 8], [.271, .0125, .84, 66], [.292, .011, .44, 190], [.31, .010, .12, 262], [.53, .052, .36, 36], [.58, .038, .2, 58]], BEAT = .76, GRN = '#17714a', BLU = '#2458a6', hue = (q) => q < .19 ? GRN : q > .37 && q < .72 ? BLU : ink;
    const vec = (s) => { const q = mod(s, BEAT); let x = 0, y = 0; for (const [c, k, a, d] of W){ const e = a * Math.exp(-(((q - c) / k) ** 2) / 2); x += e * Math.cos(d * RAD); y += e * Math.sin(d * RAD); } return [x, y]; };
    const back = sprite(w, h, dpr, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); const r = rng(12); for (let i = 0; i < w * h / 60; i++){ c.fillStyle = r() < .5 ? 'rgba(255,240,225,.10)' : 'rgba(120,40,30,.05)'; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } });
    const LEN = Math.hypot(w, h) * .72, strip = sprite(LEN + 10 * mm, HP + HM, dpr, (c) => { c.fillStyle = '#fffaf2'; c.fillRect(0, 0, LEN + 10 * mm, HP + HM); for (const [k, col, lw] of [[1, 'rgba(226,120,108,.24)', .8], [5, 'rgba(214,92,82,.55)', 1]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let x = 0; x <= LEN + 10 * mm; x += mm * k){ c.moveTo(x, 0); c.lineTo(x, HP + HM); } for (let y = HM % (mm * k); y < HP + HM; y += mm * k){ c.moveTo(0, y); c.lineTo(LEN + 10 * mm, y); } c.stroke(); } });
    // 線は1拍ごとに同じ形がくり返すので、先に描いておき、ずらして見せる
    const VB = V * SLOW * BEAT, wave = LD.map(l => sprite(LEN + VB, HP + HM, dpr, (c) => { c.lineWidth = nar ? 2.4 : 3; c.lineJoin = 'round'; c.lineCap = 'round'; let was = null; for (let d = 0; d <= LEN + VB; d += .8){ const [a, b] = vec(-d / (V * SLOW)), y = HM + (a * l.x + b * l.y) * u, k = hue(mod(-d / (V * SLOW), BEAT)); if (k !== was){ if (was){ c.lineTo(d, y); c.stroke(); } c.strokeStyle = was = k; c.beginPath(); c.moveTo(d, y); } else c.lineTo(d, y); } c.stroke(); }));
    const dial = sprite(OFF * 3, OFF * 3, dpr, (c) => { c.translate(OFF * 1.5, OFF * 1.5); c.fillStyle = '#fff4e6'; c.beginPath(); c.arc(0, 0, OFF * .93, 0, TAU); c.fill(); c.save(); c.clip(); for (const l of LD){ c.strokeStyle = 'rgba(38,34,42,.2)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-l.x * OFF, -l.y * OFF); c.lineTo(l.x * OFF, l.y * OFF); c.stroke(); } c.restore(); c.lineJoin = 'round';
      for (const [a0, a1, col, fl, lw] of [[.19, .37, ink, 'rgba(38,34,42,.05)', 1.8], [.37, .74, BLU, 'rgba(36,88,166,.22)', 2], [.02, .19, GRN, 'rgba(23,113,74,.35)', 2]]){ c.beginPath(); for (let i = 0; i <= 400; i++){ const [a, b] = vec(lerp(a0, a1, i / 400)); c.lineTo(a * u, b * u); } c.fillStyle = fl; c.fill(); c.strokeStyle = col; c.globalAlpha = .75; c.lineWidth = lw; c.stroke(); c.globalAlpha = 1; }
      // 輪の名札（引き出し線つき）
      c.font = `900 ${nar ? 13 : 15}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [n, q, X, Y, col] of [['P', .11, -.3, .52, GRN], ['T', .545, .5, -.42, BLU], ['QRS', .3, -.52, -.36, ink]]){ const [a, b] = vec(q), r = Math.hypot(a * u - X * OFF, b * u - Y * OFF), k = (nar ? 11 : 13) / r; c.strokeStyle = col; c.lineWidth = 1.2; c.beginPath(); c.moveTo(a * u, b * u); c.lineTo(lerp(X * OFF, a * u, k), lerp(Y * OFF, b * u, k)); c.stroke(); c.fillStyle = col; c.fillText(n, X * OFF, Y * OFF); } });
    const s0 = .24 + BEAT * 6; const arrow = (x0, y0, x1, y1, lw, hd) => { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), H = Math.min(hd, L * .7); g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * H * .7, y1 - Math.sin(a) * H * .7); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - .42) * H, y1 - Math.sin(a - .42) * H); g.lineTo(x1 - Math.cos(a + .42) * H, y1 - Math.sin(a + .42) * H); g.closePath(); g.fill(); };
    S.frame = (dt, t) => { const s = s0 + t / SLOW, [vx, vy] = vec(s), X = cx + vx * u, Y = cy + vy * u, q = mod(s, BEAT); g.drawImage(back, 0, 0, w, h);
      // 3本の紙：影 → 紙 → 線
      const at = (l, dx, dy) => { const d = Math.sign(-Math.sin(l.f * RAD) * l.x + Math.cos(l.f * RAD) * l.y); g.translate(cx + l.fx * OFF + dx, cy + l.fy * OFF + dy); g.rotate(l.f * RAD); g.scale(1, d); };      // 紙の座標：x＝流れる向き、y＝誘導の＋の向き
      g.save(); g.beginPath(); g.rect(0, TOP, w, h); g.clip(); for (const l of LD){ g.save(); at(l, 5, 8); g.fillStyle = 'rgba(96,24,20,.2)'; g.fillRect(0, -HM, LEN, HP + HM); g.restore(); }
      for (const l of LD){ g.save(); at(l, 0, 0); g.beginPath(); g.rect(-4, -HM, LEN, HP + HM); g.clip(); g.drawImage(strip, mod(s * V * SLOW, 5 * mm) - 5 * mm, -HM, LEN + 10 * mm, HP + HM); g.strokeStyle = 'rgba(38,34,42,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(LEN, 0); g.stroke();
        g.drawImage(wave[LD.indexOf(l)], q * V * SLOW - VB, -HM, LEN + VB, HP + HM); g.fillStyle = '#7a1b16'; g.fillRect(-4, -HM, 4, HP + HM); g.restore(); }
      // まん中の円：矢印の通った輪
      g.restore(); g.drawImage(dial, cx - OFF * 1.5, cy - OFF * 1.5, OFF * 3, OFF * 3);
      g.lineCap = 'round'; for (let i = 0, a = vec(s), b; i < 40; i++, a = b){ b = vec(s - (i + 1) * .0028); if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < .002) continue; g.strokeStyle = `rgba(201,38,28,${.9 * (1 - i / 40)})`; g.lineWidth = 4.5 * (1 - i / 60); g.beginPath(); g.moveTo(cx + a[0] * u, cy + a[1] * u); g.lineTo(cx + b[0] * u, cy + b[1] * u); g.stroke(); }
      // 矢印の先から、それぞれの紙へまっすぐ
      for (const l of LD){ const v = vx * l.x + vy * l.y, ox = cx + l.fx * OFF + l.x * v * u, oy = cy + l.fy * OFF + l.y * v * u; g.strokeStyle = red; g.setLineDash([4, 5]); g.lineWidth = 1.8; g.beginPath(); g.moveTo(X, Y); g.lineTo(ox, oy); g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(201,38,28,.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx + l.fx * OFF, cy + l.fy * OFF); g.lineTo(ox, oy); g.stroke(); g.fillStyle = red; g.strokeStyle = '#fff4e6'; g.lineWidth = 2; g.beginPath(); g.arc(ox, oy, nar ? 5 : 6.5, 0, TAU); g.fill(); g.stroke(); }
      g.strokeStyle = g.fillStyle = red; if (Math.hypot(vx, vy) > .03) arrow(cx, cy, X, Y, nar ? 5 : 7, nar ? 15 : 20); g.fillStyle = ink; g.beginPath(); g.arc(cx, cy, nar ? 4 : 5, 0, TAU); g.fill();
      // 名札
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${nar ? 15 : 18}px Georgia, serif`; for (const l of LD){ const k = OFF + (nar ? 20 : 24), e = -HM + (nar ? 18 : 20), x = cx + l.fx * k + l.x * e, y = cy + l.fy * k + l.y * e; g.fillStyle = '#7a1b16'; g.beginPath(); g.roundRect(x - 15, y - 12, 30, 24, 3); g.fill(); g.fillStyle = '#fff4e6'; g.fillText(l.n, x, y + 1); g.fillStyle = '#7a1b16'; g.fillText('＋', cx + l.fx * (OFF + 14) + l.x * (HP - 11), cy + l.fy * (OFF + 14) + l.y * (HP - 11)); }
      const say = q > .04 && q < .19 ? 'P：心房が動く合図' : q >= .19 && q < .37 ? 'QRS：心室が一気に動く' : q >= .37 && q < .7 ? 'T：次にそなえて戻る' : '次の1拍を待つ'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; fitF(g, say, nar ? 17 : 21, w - 70); const x0 = nar ? 14 : 24, W1 = g.measureText(say).width; g.fillStyle = '#3a1210'; g.fillText(say, x0, nar ? 32 : 40);
      // I ＋ III ＝ II を、棒の長さで
      const I = vx, III = vx * LD[2].x + vy * LD[2].y, II = I + III, bx = nar ? 14 : 24, by = nar ? h - 104 : 78, zx = bx + (nar ? 60 : 84), k = nar ? 78 : 130, bar = (x, y, v, col) => { g.fillStyle = col; g.fillRect(Math.min(x, x + v * k), y, Math.abs(v * k), 15); }; 
      g.fillStyle = 'rgba(58,18,16,.55)'; g.fillRect(zx - 1, by - 6, 2, 62); bar(zx, by, I, '#7a1b16'); bar(zx + I * k, by, III, '#d9694f'); bar(zx, by + 32, II, ink); g.font = `800 13px ${FONT}`; g.fillStyle = '#3a1210'; g.fillText(nar ? 'I＋III' : 'I ＋ III', bx, by + 12); g.fillText('II', bx, by + 44); g.font = `600 ${nar ? 12 : 13}px ${FONT}`; g.fillText('いつも同じ長さ', bx, by + 76); g.font = `600 ${nar ? 12 : 13}px ${FONT}`; ['＋の側が、波の上（IIだけ裏がえし）', '作った波形です。診断には使えません'].forEach((s, i) => g.fillText(s, bx, nar ? by - 37 + i * 18 : by + 104 + i * 20));
      // 体のどこから見ているか
      const f = nar ? .62 : .92, mx = nar ? w - 62 : w - 112, my = nar ? h - 112 : 26; g.save(); g.translate(mx, my); g.scale(f, f); g.fillStyle = '#d4836f'; g.beginPath(); g.arc(0, 18, 17, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-9, 32); g.lineTo(9, 32); g.bezierCurveTo(12, 44, 60, 40, 64, 58); g.lineTo(74, 128); g.lineTo(56, 130); g.lineTo(46, 84); g.lineTo(42, 168); g.lineTo(-42, 168); g.lineTo(-46, 84); g.lineTo(-56, 130); g.lineTo(-74, 128); g.lineTo(-64, 58); g.bezierCurveTo(-60, 40, -12, 44, -9, 32); g.closePath(); g.fill(); const RA = [-56, 62], LA = [56, 62], LL = [0, 159]; g.lineJoin = 'round'; g.strokeStyle = '#fff4e6'; g.lineWidth = 3 / f * .8; g.beginPath(); g.moveTo(...RA); g.lineTo(...LA); g.lineTo(...LL); g.closePath(); g.stroke(); for (const p of [RA, LA, LL]){ g.fillStyle = '#7a1b16'; g.beginPath(); g.arc(...p, 7, 0, TAU); g.fill(); } g.fillStyle = '#3a1210'; g.font = `900 ${Math.round(14 / f)}px Georgia, serif`; g.textAlign = 'center'; g.fillText('I', 0, 57); g.fillText('II', -44, 124); g.fillText('III', 46, 124); g.strokeStyle = g.fillStyle = red; if (Math.hypot(vx, vy) > .05) arrow(0, 88, vx * 42, 88 + vy * 42, 5, 13); g.restore(); g.textAlign = 'left'; };
  }, { cls:'mx-s-meter-ecg', still:.16, label:'心臓の電気を表す赤い矢印が輪をえがき、その先から3つの方向へまっすぐ落とした点が、外へ流れる3本の記録紙に、ちがう形の波を描く' }),
  recipe:[['時間', '1拍 0.76秒（1分に約79回）を5倍ゆっくり。見本では約3.8秒'], ['紙', '1mV＝10mm、25mm/秒（心電図の紙の決まりと同じ割合）'], ['3つの向き', 'I は0°、II は60°、III は120°（右が0°、下が90°）。紙は直角の向きへ流れる'], ['計算', '波の高さ＝矢印のx×cos(向き)＋y×sin(向き)。いつも I＋III＝II'], ['色', '背景 #e7a896・紙 #fffaf2・線 #26222a・矢印 #c9261c']],
  reduce:'矢印がいちばん長く伸びた、QRSの1枚で止めます。',
  prompt:`心電図の「3つの誘導」が、同じ1本の矢印を別の向きから見た物だと分かる図を、Canvas 2D で作ってください。印刷物のような平らな絵にし、光らせない。
・背景はくすんだ桃色 #e7a896。中央にクリーム色の円。円の中で、赤い矢印 #c9261c が中心から伸び、先が輪をえがく。1拍は、小さなP → 大きく速いQRS → ゆっくりしたT。3つの輪は、P＝緑 #17714a、QRS＝黒、T＝青 #2458a6 で先に薄く描き、引き出し線で名前を付ける。紙の波も同じ色で分ける。通ったばかりの所を赤く濃くする。
・矢印の動きは、山の形の値をいくつか足して作る（例：QRS は 0.253秒に0.68mV・8度、0.271秒に0.84mV・66度、0.292秒に0.44mV・190度。Pは約0.25mV、Tは約0.45mV）。1拍は0.76秒、見本では5倍ゆっくり。
・3つの向き：I は0度（右）、II は60度（右下）、III は120度（左下）。円の外に、それぞれの向きと直角の方向へ流れる3本の記録紙（クリーム色に赤い1mmと5mmの方眼、うすい影）を、120度ずつ開いた形で置く。上・右下・左下へ、画面の外まで続く。
・矢印の先から、それぞれの紙の始まりの線へ、直角に赤い点線を下ろす。当たった所がペン先になり、紙が外へ流れるので波が残る。波の高さは「x×cos＋y×sin」で毎回計算し、別に用意した波形を流さない。
・左上に「P：心房が動く合図」「QRS：心室が一気に動く」「T：次にそなえて戻る」。その下に、I と III の棒をつないだ長さが、いつも II の棒と同じになる図。右上に、体のシルエットと、両腕と足の3点を結ぶ三角。スマホの幅でも3方向の形を保ち、棒と体の図は下に並べる。
・紙には「＋」の側を示す印を付ける（IIだけ、ほかと裏がえしの向きになる）。画面の中に「作った波形です。診断には使えません」と書く。`,
  code:`const [x, y] = heartVector(time);                    // 1本の矢印（mV）
for (const lead of [0, 60, 120]) {                   // I・II・III の向き
  const a = lead * RAD;
  const v = x * Math.cos(a) + y * Math.sin(a);       // その向きに落とした影の長さ
  drawPen(paperStart(lead), v);                      // 紙は、向きと直角に外へ流れる
}
// 向きが 0°・60°・120° なので、いつでも I + III = II` });

/* ---------- 8. レーダー（2色刷り・網点） ---------- 線が通った網点だけを、その時の反射で書きかえる */
items.push({ grp:2, name:'船のレーダー：線が通った所だけ、新しくなる', en:'Radar Sweep in Two-Colour Print', h:470, wide:true, tags:['2D', '網点', '残像', '更新'],
  desc:'紺と橙の2色で刷った海図の上に、レーダーの丸い画面を重ねました。回る線が通ると、電波のはね返りがある所の網点が大きくなり、次に線が来るまで、だんだん小さくなります。白い船の輪郭が本当の場所、橙の点が画面に写った姿です。<b>写っているのは、いつも少し前の場所</b>で、島の向こう側に入った船は写りません。「最後に確かめたのはいつか」を濃さで見せる方法は、古くなったデータの表示にも使えます。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, R = nar ? w * .455 : h * .455, cx = nar ? w / 2 : w * .63, cy = nar ? R + 84 : h * .5, navy = '#1b2d52', org = '#f0572a', paper = '#efe5cd';
    // 海図：島2つと右の海岸。単位は、画面の円の半径
    const isl = [[-.3, -.3, .19, .1, -.75, 3], [.17, .55, .13, .085, .3, 9], [-1.72, .55, .42, .2, -.25, 21]].map(([x, y, a, b, q, sd]) => ({ x, y, p:[...Array(73)].map((_, i) => { const u = i / 72 * TAU, k = 1 + .34 * noise(Math.cos(u) * 1.6 + sd * 7, Math.sin(u) * 1.6 + sd), X = Math.cos(u) * a * k, Y = Math.sin(u) * b * k; return [X * Math.cos(q) - Y * Math.sin(q), X * Math.sin(q) + Y * Math.cos(q)]; }) })), coast = (y) => .68 + .2 * noise(y * 1.5 + 4, 2.2) + .05 * noise(y * 6, 8) + (nar ? 1.4 * sm(.75, 1.15, y) : 0);
    const path = (c, o, k) => { c.beginPath(); o.p.forEach(([x, y]) => c.lineTo(cx + (o.x + x * k) * R, cy + (o.y + y * k) * R)); c.closePath(); }, shore = (c, d) => { c.beginPath(); for (let y = -8; y <= h + 8; y += 3) c.lineTo(cx + (coast((y - cy) / R) + d) * R, y); c.lineTo(w + 9, h + 9); c.lineTo(w + 9, -9); c.closePath(); };
    const mk = sprite(w, h, 1, (c) => { c.fillStyle = '#fff'; for (const o of isl){ path(c, o, 1); c.fill(); } shore(c, 0); c.fill(); }), MD = mk.getContext('2d').getImageData(0, 0, mk.width, mk.height).data, land = (x, y) => x >= 0 && y >= 0 && x < mk.width && y < mk.height && MD[((y | 0) * mk.width + (x | 0)) * 4 + 3] > 120;
    const lit = (x, y) => { const d = Math.hypot(x, y) * R; let th = 0; for (let q = 4; q < d - 3; q += 1.5) if (land(cx + x * R * q / d, cy + y * R * q / d)) th += 1.5; return Math.exp(-th / (R * .035)); };
    const screen = (c, sp, r, ang, col) => { c.fillStyle = col; const L = Math.hypot(w, h); c.beginPath(); for (let i = -L; i < L; i += sp) for (let j = -L; j < L; j += sp){ const x = w / 2 + i * Math.cos(ang) - j * Math.sin(ang), y = h / 2 + i * Math.sin(ang) + j * Math.cos(ang); if (x < -3 || y < -3 || x > w + 3 || y > h + 3) continue; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); };
    const chart = sprite(w, h, dpr, (c) => { c.fillStyle = paper; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(27,45,82,.34)'; c.lineWidth = 1; for (const d of [-.09, -.21, -.38]){ shore(c, d); c.stroke(); } for (const k of [1.25, 1.6, 2.1]){ path(c, isl[2], k); c.stroke(); } for (const f of [() => shore(c, 0), () => path(c, isl[2], 1)]){ c.save(); f(); c.clip(); c.fillStyle = '#e2c9a0'; c.fillRect(0, 0, w, h); screen(c, 5, 1.15, .7, 'rgba(240,87,42,.6)'); c.restore(); f(); c.strokeStyle = navy; c.lineWidth = 2; c.stroke(); }
      c.strokeStyle = 'rgba(27,45,82,.2)'; c.lineWidth = 1; c.beginPath(); for (let x = cx % 90; x < w; x += 90){ c.moveTo(x, 0); c.lineTo(x, h); } for (let y = cy % 90; y < h; y += 90){ c.moveTo(0, y); c.lineTo(w, y); } c.stroke();
      // 円の外のふち：方位の目もり
      c.fillStyle = paper; c.beginPath(); c.arc(cx, cy, R * 1.085, 0, TAU); c.fill(); c.strokeStyle = navy; c.lineWidth = 1.6; c.stroke(); for (let a = 0; a < 360; a += 5){ const q = a * RAD, k = a % 30 ? (a % 10 ? 1.035 : 1.05) : 1.085; c.lineWidth = a % 30 ? 1 : 2.4; c.beginPath(); c.moveTo(cx + Math.cos(q) * R, cy + Math.sin(q) * R); c.lineTo(cx + Math.cos(q) * R * k, cy + Math.sin(q) * R * k); c.stroke(); }
      c.fillStyle = navy; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill(); c.save(); c.clip(); c.strokeStyle = '#111c36'; c.lineWidth = R * .0052; c.beginPath(); for (let a = 0; a < 360; a += .25){ const q = a * RAD; for (let k = .1; k < 1; k += .012) if (lit(Math.cos(q) * k, Math.sin(q) * k) < .3){ c.moveTo(cx + Math.cos(q) * R * k, cy + Math.sin(q) * R * k); c.lineTo(cx + Math.cos(q) * R, cy + Math.sin(q) * R); break; } } c.stroke(); c.fillStyle = '#34487a'; for (const o of isl){ path(c, o, 1); c.fill(); } shore(c, 0); c.fill(); c.strokeStyle = 'rgba(239,229,205,.3)'; c.lineWidth = 1; for (const k of [.25, .5, .75]){ c.beginPath(); c.arc(cx, cy, R * k, 0, TAU); c.stroke(); } c.restore(); });
    const grain = sprite(w, h, dpr, (c) => { const r = rng(5); for (let i = 0; i < w * h / 70; i++){ c.fillStyle = r() < .6 ? 'rgba(239,229,205,.16)' : 'rgba(27,45,82,.10)'; const s = .6 + r() * 1.3; c.fillRect(r() * w, r() * h, s, s); } });
    // 網点：角度の順に並べる。陸のはね返りは、手前ほど強く、奥はかげ
    const SP = nar ? 4.3 : 5.4, dots = [], A = 22 * RAD; for (let i = -R; i < R; i += SP) for (let j = -R; j < R; j += SP){ const x = i * Math.cos(A) - j * Math.sin(A), y = i * Math.sin(A) + j * Math.cos(A), d = Math.hypot(x, y); if (d > R - SP * .5 || d < 5) continue; const a = mod(Math.atan2(y, x), TAU); let th = 0; for (let q = 4; q < d; q += 1.5) if (land(cx + x / d * q, cy + y / d * q)) th += 1.5; dots.push({ x, y, d:d / R, a, vis:Math.exp(-th / (R * .035)), land:land(cx + x, cy + y), th, v:0 }); } dots.sort((p, q) => p.a - q.a);
    // 船：[始め, 終わり, 1回の秒, ずれ, 大きさ]。1隻目は島の向こうを通る
    const ships = [[-.98, .12, .2, -.97, 14, .145, 1], [-.96, .24, -.12, .98, 17, .3, .85], [.5, .84, .36, -.92, 20, .42, .9], [-.88, .75, .5, -.15, 19, .3, .9], [.1, -.98, .5, -.1, 16, .45, .95], [-.12, .97, -.62, .2, 19, .55, .9]].map(([x0, y0, x1, y1, T, o, k]) => ({ x0, y0, x1, y1, T, o, k, q:Math.atan2(y1 - y0, x1 - x0) })), pos = (s, t) => { const u = mod(t / s.T + s.o, 1); return [lerp(s.x0, s.x1, u), lerp(s.y0, s.y1, u)]; };
    let sw = -1.3, tm = -7, idx = 0, seen = 0, away = 99, seed = 1; const rr = rng(77);
    const step = (dt) => { tm += dt; const P = st && st.v === 1 ? 6 : 3, a0 = sw; sw += TAU / P * dt; const k = Math.exp(-dt / (P * .85)); for (const d of dots) d.v *= k; const now = ships.map(s => { const [x, y] = pos(s, tm), d = Math.hypot(x, y); return { d, a:mod(Math.atan2(y, x), TAU), k:s.k * lit(x, y) * (d < .97 ? 1 : 0) }; });
      if (now[0].k < .3 && now[0].d < .97) { seen = 0; away = 0; } else away += dt;
      const lo = mod(a0, TAU), sp = sw - a0; now.forEach((s, i) => { if (mod(s.a - lo, TAU) <= sp) ships[i].e = s.k > .3 ? pos(ships[i], tm) : null; }); if (dots[idx] && idx >= dots.length) idx = 0; for (let n = 0; n < dots.length; n++){ const d = dots[idx]; if (mod(d.a - lo, TAU) > sp) break; idx = (idx + 1) % dots.length; let e = d.land ? clamp(1.15 - d.th / (R * .1)) * clamp(d.vis * 2.2 + .1) : 0; if (e > .06) e *= .75 + .4 * rr(); else e = 0; for (let j = 0; j < now.length; j++){ const s = now[j]; if (s.k < .05) continue; const da = mod(d.a - s.a + PI, TAU) - PI, dr = (d.d - s.d) * R; e += s.k * 1.9 * Math.exp(-((dr / (R * .03)) ** 2) - ((da / (4.4 * RAD)) ** 2)); } if (!d.land && rr() < .13 * Math.exp(-d.d * 9)) e += .5 * rr(); if (e > d.v) d.v = Math.min(1, e); } };
    { const lo = mod(sw, TAU); idx = Math.max(0, dots.findIndex(d => d.a >= lo)); for (let i = 0; i < 420; i++) step(1 / 60); }
    S.sim = (dt) => step(dt);
    const boat = (x, y, q, s, dash) => { g.save(); g.translate(x, y); g.rotate(q); g.beginPath(); g.moveTo(s, 0); g.quadraticCurveTo(s * .45, -s * .42, -s * .1, -s * .4); g.lineTo(-s * .85, -s * .34); g.lineTo(-s * .85, s * .34); g.lineTo(-s * .1, s * .4); g.quadraticCurveTo(s * .45, s * .42, s, 0); g.closePath(); if (dash) g.setLineDash([3, 3]); g.stroke(); g.setLineDash([]); g.restore(); };
    S.frame = (dt, t) => { g.drawImage(chart, 0, 0, w, h); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
      // 線のあとの尾：細くなっていく放射の線
      g.strokeStyle = '#5a70a6'; for (let i = 1; i < 16; i++){ const a = sw - i * 2.1 * RAD; g.lineWidth = 3.4 * (1 - i / 16); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
      // 島のかげ：船が中にいる時だけ、ふちを点線で
      g.fillStyle = org; g.beginPath(); for (const d of dots){ const r = SP * .74 * Math.sqrt(d.v); if (r < .55) continue; const x = cx + d.x + 1, y = cy + d.y + .6; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill();
      g.strokeStyle = paper; g.lineWidth = 3.2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(sw) * R, cy + Math.sin(sw) * R); g.stroke(); g.fillStyle = paper; g.beginPath(); g.arc(cx, cy, 5, 0, TAU); g.fill();
      g.lineWidth = 1.7; ships.forEach((s, i) => { const [x, y] = pos(s, tm), hid = lit(x, y) < .3; g.strokeStyle = paper; if (s.e && Math.hypot(s.e[0] - x, s.e[1] - y) < .7){ g.setLineDash([2, 4]); g.beginPath(); g.moveTo(cx + s.e[0] * R, cy + s.e[1] * R); g.lineTo(cx + x * R, cy + y * R); g.stroke(); g.setLineDash([]); } boat(cx + x * R, cy + y * R, s.q, nar ? 9 : 12, hid); }); g.restore();
      const [ax, ay] = pos(ships[0], tm), hid = away === 0; if (hid){ g.strokeStyle = paper; g.lineWidth = 1.5; g.beginPath(); g.arc(cx + ax * R, cy + ay * R, nar ? 17 : 23, 0, TAU); g.stroke(); }
      g.drawImage(grain, 0, 0, w, h);
      const say = hid ? '島のかげの船は、写らない' : away < 4 ? 'かげから出ると、また写る' : (nar ? '線が通ると、新しくなる' : '線が通った所だけ、新しくなる'); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = navy; fitF(g, say, nar ? 17 : 21, w - 70); const x0 = nar ? 14 : 24; const box = (x, y, s, hh) => { const m = g.measureText(s).width; g.fillStyle = paper; g.fillRect(x - 6, y - hh + 2, m + 12, hh + 6); g.fillStyle = navy; g.fillText(s, x, y); }; box(x0, nar ? 32 : 42, say, 20); g.font = `700 14px ${FONT}`;
      const L = nar ? [[14, cy + R * 1.085 + 34], [14, cy + R * 1.085 + 62], [14, cy + R * 1.085 + 90]] : [[24, 92], [24, 124], [24, 156]]; const tx = ['本当の船の場所', nar ? '写った姿（少し前の場所）' : '写った姿。少し前の場所', '電波が届かない所の船']; L.forEach(([x, y], i) => { box(x + 48, y, tx[i], 15); g.fillStyle = navy; g.fillRect(x, y - 16, 36, 22); if (i === 1){ g.fillStyle = org; g.beginPath(); for (let k = 0; k < 5; k++){ const r = 3.6 - k * .7; for (const v of [-5, 1.5]){ g.moveTo(x + 6 + k * 6 + r, y - 4 + v); g.arc(x + 6 + k * 6, y - 4 + v, r, 0, TAU); } } g.fill(); } else { g.strokeStyle = paper; g.lineWidth = 1.6; boat(x + 17, y - 5, 0, 11, i === 2); } }); };
  }, { cls:'mx-s-meter-ppi', still:5, label:'紺と橙の2色刷りの海図に、レーダーの丸い画面。回る線が通ると橙の網点が大きくなり、島のかげに入った船は写らない' }); st = MX.panel(el, [['v', '1周の時間', ['3秒', '6秒']]]); return stop; },
  recipe:[['回る線', '1周3秒（6秒も選べる）。後ろに15本の細くなる線'], ['網点', '間隔5.4px・22度かたむけた格子。線が通った時に大きさを決め、1周で約30%の濃さまで弱まる'], ['船の写り方', '横に角度4.4度ずつ広がる。中心から遠い船ほど、横に長く写る'], ['かげ', '中心からの直線が陸を通った長さで、電波を弱める'], ['色', '紙 #efe5cd・紺 #1b2d52・橙 #f0572a']],
  reduce:'ほかの船と島が網点で写り、1隻だけが島のかげで写らない1枚で止めます。',
  prompt:`船のレーダー画面を、光る緑ではなく「2色刷りの海図」として Canvas 2D で作ってください。色は、紙 #efe5cd、紺 #1b2d52、橙 #f0572a だけ。光やぼかしは使わない。
・画面いっぱいに海図（海岸線・深さの線・うすい格子）。その上に、紺でぬった大きな円と、5度ごとの方位の目もり。円の中に、島2つと海岸を少し明るい紺で置き、島の向こうの電波が届かない扇形は、少し暗い紺にする。
・円の中には、22度かたむけた5.4px間隔の網点を並べておく。ふだんは大きさ0。回る線（1周3秒、紙の色）が通った瞬間だけ、その点の大きさを「今のはね返りの強さ」で決め直し、あとは次の1周までに約30%の濃さへ弱める。線が通っていない点は書きかえない。
・はね返り：陸は、中心に近い側のふちほど強い。中心からの直線が陸を通った分だけ電波を弱め、島の向こう側は写さない。船は、奥行きは短く、横は角度で4度ほど広がる。遠い船ほど横に長い弧になる。
・船は6隻、14〜20秒で画面を横切る（本物より速い）。本当の場所を紙の色の細い輪郭で、いつも描く。橙の点は前に線が通った時の場所なので、輪郭からおくれる。その間を細い点線で結び、進んだ分を見せる。
・見せ場：1隻が島の向こうを通る。その間は輪郭を点線にして丸で囲み、「島のかげの船は、写らない」。出てきて線が通ると「かげから出ると、また写る」。
・印刷のように橙を1pxずらし、細かな紙の粒を重ねる。1周3秒と6秒を選べるボタン。スマホの幅では、見方の説明を円の下に置く。`,
  code:`for (const dot of dots) dot.v *= Math.exp(-dt / fade);     // 全部、少しずつ弱まる
while (sweepPassed(dots[next])) {                          // 線が通った点だけ
  const dot = dots[next];
  dot.v = Math.max(dot.v, echo(dot, now) * shadow(dot));    // 今のはね返りで書きかえる
  next = (next + 1) % dots.length;
}
circle(dot.x, dot.y, 4 * Math.sqrt(dot.v));                 // 濃さは、点の大きさで` });

/* ---------- 9. 振動片の周波数計（平らなポスター） ---------- それぞれの片を、共振する振り子として計算する */
items.push({ grp:2, name:'振動片の周波数計：合った1枚だけが、大きくゆれる', en:'Vibrating-Reed Frequency Meter', h:500, wide:true, tags:['2D', '共振', '並び', 'ポスター'],
  desc:'長さと重さを少しずつ変えた21枚の金属の片が、同じ電磁石に引かれています。電気の周波数と自分の速さが合った片だけが大きくゆれ、白い先が<b>細長くのびて見えます</b>。周波数が変わると、山が横へ移ります。前の片はすぐには止まらず、ゆれが重なって山がくずれてから、次の片が育ちます。赤い線は、目に見えないほど速いゆれをゆっくり直した形です。山より右の片は先に、左の片はあとから動き、<b>山から離れるほど、左と右が逆向き</b>に近づきます。針を使わず「反応した所」を見せる、並びの表示の手本です。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, N = 21, F0 = 55, mus = '#e8ab2e', teal = '#0f3b40', cream = '#fbf0d6', red = '#d43f26', pad = nar ? 13 : 42, dx = (w - pad * 2) / (N - 1 + .9), X = (i) => pad + dx * (i + .45), by = nar ? 118 : 102, bh = nar ? 214 : h * .5, my = by + bh * .5, amp = bh * .4, tw = dx * (nar ? .66 : .56), th = nar ? 9 : 13, zt = 7.2;
    // それぞれの片：複素数の振れ幅 z。half＝減りの速さ（1/秒）
    const half = 1.75, zr = new Float64Array(N), zi = new Float64Array(N); let f = 60, tm = 0, slow = 0, best = 10, still = 1, last = 60;
    const auto = (t) => track([[0, 60], [2, 60], [2.5, 58.5], [5.4, 58.5], [8.4, 62], [10.4, 62], [10.9, 60], [14, 60]], mod(t, 14), ease.inOutSine);
    const step = (dt) => { for (let i = 0; i < N; i++){ const d = TAU * (F0 + i * .5 - f), e = Math.exp(-half * dt), c = Math.cos(d * dt), s = Math.sin(d * dt), D = half * half + d * d, sr = half * half / D, si = half * d / D, a = zr[i] - sr, b = zi[i] - si; zr[i] = sr + e * (a * c - b * s); zi[i] = si + e * (a * s + b * c); } };
    for (let i = 0; i < 300; i++) step(1 / 60);
    S.sim = (dt, t) => { tm = t; f = st && st.m === 1 ? damp(f, st.f, 9, dt) : auto(t); step(dt); slow += dt * TAU * .55; let k = 0; for (let i = 1; i < N; i++) if (Math.hypot(zr[i], zi[i]) > Math.hypot(zr[k], zi[k])) k = i; best = k; still = Math.abs(f - last) < .0008 ? still + dt : 0; last = f; };
    const bg = sprite(w, h, dpr, (c) => { c.fillStyle = mus; c.fillRect(0, 0, w, h); c.fillStyle = '#dc9a1f'; c.beginPath(); c.arc(w * (nar ? .82 : .8), by, nar ? 92 : 150, 0, TAU); c.fill(); c.fillStyle = teal; c.fillRect(0, by, w, bh); c.fillStyle = cream; c.fillRect(0, by + bh, w, h - by - bh); c.fillStyle = 'rgba(251,240,214,.09)'; for (let i = 0; i < N; i++) c.fillRect(X(i) - tw / 2, my - amp - th / 2, tw, amp * 2 + th); c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < N; i++){ const F = F0 + i * .5, T = F % 1 === 0; c.fillStyle = teal; c.fillRect(X(i) - (T ? 1.5 : .75), by + bh, T ? 3 : 1.5, T ? 11 : 6); if (nar ? F % 5 === 0 : T){ c.font = `800 ${nar ? 14 : 16}px ${FONT}`; c.fillText(F, X(i), by + bh + 24); } } });
    let sl = null, shown = ''; const sync = () => { if (!st || st.m === 1) return; const v = f.toFixed(1); if (v === shown) return; shown = v; sl = sl || el.querySelector('.mx-sl'); if (sl){ st.f = +v; sl.children[1].value = v; sl.children[2].textContent = v + ' Hz'; } };      // 自動の間は、つまみも今の値に合わせる
    S.frame = (dt, t) => { sync(); g.drawImage(bg, 0, 0, w, h);
      // 白い先：1回のゆれを60回重ねて描く。両はしで止まるので、はしが濃くなる
      g.fillStyle = cream; for (let i = 0; i < N; i++){ const a = Math.hypot(zr[i], zi[i]) * amp, x = X(i) - tw / 2; if (a < 1.2){ g.fillRect(x, my - th / 2, tw, th); continue; } const n = 60; const m = lerp(1, .52, clamp(a / amp)), n2 = Math.max(1, th * n / (PI * a)); g.globalAlpha = 1 - (1 - Math.min(.98, m)) ** (1 / n2); for (let k = 0; k < n; k++){ const y = my + a * Math.cos((k + .5) / n * PI); g.fillRect(x, y - th / 2, tw, th); } } g.globalAlpha = 1;
      // 今の位相を、ゆっくり直した線
      const c = Math.cos(slow), s = Math.sin(slow), Y = (i) => my + (zr[i] * c - zi[i] * s) * amp; g.strokeStyle = red; g.lineWidth = nar ? 2.4 : 3.4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < N; i++) g.lineTo(X(i), Y(i)); g.stroke(); g.fillStyle = red; g.beginPath(); for (let i = 0; i < N; i++){ g.moveTo(X(i) + (nar ? 3.4 : 5.4), Y(i)); g.arc(X(i), Y(i), nar ? 3.4 : 5.4, 0, TAU); } g.fill();
      // 今の周波数の印
      const px = X((f - F0) / .5); g.fillStyle = red; g.beginPath(); g.moveTo(px, by + bh - 1); g.lineTo(px - 9, by + bh + 15); g.lineTo(px + 9, by + bh + 15); g.closePath(); g.fill();
      const A = Math.hypot(zr[best], zi[best]), F = F0 + best * .5; g.fillStyle = teal; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `900 ${nar ? 52 : 66}px ${FONT}`; const x0 = nar ? 13 : 40; g.fillText(f.toFixed(1), x0, nar ? 62 : 74); const m = g.measureText(f.toFixed(1)).width; g.font = `800 ${nar ? 18 : 22}px ${FONT}`; g.fillText('Hz', x0 + m + 8, nar ? 62 : 74); const say = still < .25 ? '周波数が変わり、山が移る' : A > .82 ? `${F.toFixed(1)}Hz の片だけが、大きくゆれる` : '次の片が、だんだん育つ'; fitF(g, say, nar ? 15 : 18, nar ? w - 24 : w, 800); g.fillText(say, nar ? x0 : x0 + m + 74, nar ? 96 : 72);
      // 横から見た1枚：電磁石に引かれる片
      const qy = by + bh + (nar ? 100 : (h - by - bh) * .56), qx = nar ? 18 : w * .1, L = nar ? w * .6 : w * .4, k = nar ? 24 : 27; g.fillStyle = teal; g.fillRect(qx - 6, qy - 22, 26, 44); const bl = (v, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'butt'; g.beginPath(); for (let i = 0; i <= 18; i++){ const u = i / 18; g.lineTo(qx + 18 + u * L, qy + v * k * u * u * (3 - u) / 2); } g.stroke(); const ye = qy + v * k; g.fillStyle = col === red ? red : teal; g.fillRect(qx + 18 + L - 3, ye - 8, 9, 16); };
      g.globalAlpha = .1; for (let j = 0; j < 16; j++) bl(A * Math.cos((j + .5) / 16 * PI), 5, teal); g.globalAlpha = 1; bl((zr[best] * c - zi[best] * s), 4, red); const mg = clamp(.5 + .5 * c), mx = qx + 18 + L * .36, myy = qy + (nar ? 24 : 26); g.fillStyle = teal; g.fillRect(mx - 26, myy, 52, 12); g.fillStyle = red; g.globalAlpha = .25 + .75 * mg; g.fillRect(mx - 18, myy + 2.5, 36, 7); g.globalAlpha = 1;
      g.fillStyle = teal; g.font = `700 ${nar ? 13 : 15}px ${FONT}`; const lx = nar ? 14 : qx + L + 74; if (nar){ const q = '横から見た1枚（赤はゆっくり）'; fitF(g, q, 13, w - 26, 700); g.fillText(q, lx, by + bh + 58); } else { g.fillText('いちばんゆれている片を、横から見た形', lx, qy - 8); g.fillText('赤：速いゆれを、ゆっくり直した形', lx, qy + 18); } };
  }, { cls:'mx-s-meter-reed', still:1, label:'21枚の振動片の白い先が横に並び、周波数に合った1枚が細長くのびる。周波数が変わると、のびる場所が横へ移る' }); st = MX.panel(el, [['m', '周波数', ['自動', '自分で']], ['f', '自分で決める', 55, 65, .1, 60, (v) => (+v).toFixed(1) + ' Hz']], (v, k) => { if (k === 'f' && v.m !== 1) el.querySelectorAll('.mx-seg button')[1].click(); }); return stop; },
  recipe:[['片', '55〜65Hz を0.5Hzずつ、21枚'], ['ゆれの育ち方', '減りの速さ 1.75（1秒で約6分の1）。0.5Hzずれた片は、約半分の大きさ'], ['周波数', '60 → 58.5 → 62 → 60Hz を14秒で'], ['白い先のぶれ', '1回のゆれを60回重ねる。まん中の濃さが約半分になるように、1回の濃さを決める'], ['色', 'からし #e8ab2e・深緑 #0f3b40・クリーム #fbf0d6・赤 #d43f26']],
  reduce:'60Hzの片が、いちばん大きくゆれている1枚で止めます。',
  prompt:`金属の片が並んだ「振動片の周波数計」を、1960年代の工業ポスターのような平らな色面で、Canvas 2D で作ってください。グラデーションも光も使わない。
・色は、からし #e8ab2e の地、深緑 #0f3b40 の横長の帯、クリーム #fbf0d6、赤 #d43f26。左上に大きな数字で今の周波数「60.0 Hz」。
・帯の中に、クリーム色の四角い先を21枚並べる（55〜65Hz、0.5Hzずつ）。下に目もりと、今の周波数を指す赤い三角。
・それぞれの片は、自分の周波数を持つ共振として計算する。振れ幅を複素数 z で持ち、「減りの速さ1.75／秒」と「自分の周波数と今の周波数の差」で、落ち着く値へ回りながら近づける。周波数が合った片は1、0.5Hzずれた片は約半分、遠い片はほぼ0。
・速いゆれは、1回分を60の位置に分け、同じ四角をうすく重ねて描く（まん中の濃さが約半分になる濃さで）。上下のはしほど濃く残り、細長くのびて見える。点滅はさせない。
・見せ場：周波数が 60→58.5 と急に変わると、前の片のゆれが残ったまま、うなって弱まり、新しい片が育つ。次に 58.5→62 とゆっくり動かし、山を横へ流す。
・赤い点と線で、21枚の今の位置を約1.8秒で1往復のゆっくりしたゆれに直して重ねる。山より右の片は先に、左の片はあとから動き、離れるほど逆向きに近づく。
・下に、いちばんゆれている片を横から見た図（根元で留めた板、電磁石）。周波数を自分で決めるつまみを付け、自動の間も今の値に合わせて動かす。スマホの幅でも21枚を全部並べる。`,
  code:`// 片ごとの振れ幅 z（複素数）。ずれ d が 0 の片だけが 1 まで育つ
const d = TAU * (reedHz - mainsHz), D = half * half + d * d;
const goal = { re: half * half / D, im: half * d / D };       // 落ち着く値
z = goal + (z - goal) * exp(-half * dt) * rotate(d * dt);      // 回りながら近づく → うなる
for (let k = 0; k < 60; k++)                                   // 速いゆれは、重ねて描く
  rect(x, y + abs(z) * height * Math.cos((k + .5) / 60 * Math.PI), thin);` });

TABS.push({ id:'meter', label:'計器', icon:'◔', intro:'計器は、<b>目に見えない物を、針・線・光に置きかえる道具</b>です。太陽が焼く線、すすをひっかく針、たたくと飛ぶ針。動きは、どれも道具のしくみから計算しました。', sections:[
  { title:'線で残す計器', items:items.filter(i => i.grp !== 2) }, { title:'いまを指す計器', items:items.filter(i => i.grp === 2) } ].filter(s => s.items.length) });
const CK = '2026年12月23日';
VD.annotate(TABS, {
  '日照計：太陽が自分で線を焼く': { checked:CK, source:[['気象庁 地区測器センター：日照の観測（PDF・英語）', 'https://www.jma.go.jp/jma/jma-eng/jma-center/ric/Our%20activities/International/CP7-Sunshine.pdf'], ['英国気象局：日照時間の測り方（英語）', 'https://weather.metoffice.gov.uk/guides/observations/how-we-measure-sunshine'], ['Royal Museums Greenwich：所蔵の日照計（英語）', 'https://rmg.co.uk/collections/objects/rmgc-object-43028']], verify:'球が焦点を結んで紙を焦がすこと、動く部品がないこと、紙は燃え上がらないことは資料のとおりです。1日の速さ、雲の時刻、焦げの太さ、拡大図の煙と光の強さは見本用に決めました。' },
  '地震計：動かない針が、ゆれを描く': { checked:CK, source:[['米国地質調査所：地震計のしくみ（英語）', 'https://www.usgs.gov/programs/earthquake-hazards/seismographs-keeping-track-earthquakes'], ['バークレー地震研究所：1881年の記録（英語）', 'https://seismo.berkeley.edu/blog/2018/03/08/today-in-earthquake-history-oldest-seismogram-1881.html']], verify:'おもりがほぼ動かず、台とドラムが動くことは資料のとおりです。ゆれの大きさ、P波とS波の間の時間、ドラムの速さは、見やすいように決めました。本物の振り子は、ゆっくりしたゆれでは少し動きます。' },
  'ブラウン管：青で描いて、黄で残る': { checked:CK, source:[['Wikipedia：Phosphor（蛍光体の一覧・英語）', 'https://en.wikipedia.org/wiki/Phosphor'], ['Wikipedia：Radar display（英語）', 'https://en.wikipedia.org/wiki/Radar_display']], verify:'青く光って黄が長く残る蛍光体（P7）があることは資料のとおりです。残る秒数は資料に「長い」とだけあり、見本の値は見やすさで決めました。' },
  '潮の予測機：5つの輪を、1本の糸が足す': { checked:CK, source:[['米国海洋大気庁：潮の予測機（英語）', 'https://tidesandcurrents.noaa.gov/predmach.html'], ['米国海洋大気庁：サンフランシスコの潮の成分（データ・英語）', 'https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/9414290/harcon.json?units=metric'], ['Stony Brook 大学：予測機のしくみ（英語）', 'https://math.stonybrook.edu/~tony/tides/machines.html'], ['Wikipedia：Tide-predicting machine（英語）', 'https://en.wikipedia.org/wiki/Tide-predicting_machine']], verify:'5つの成分の大きさ・位相・速さはサンフランシスコの公開データです。日付と、始まりの時刻の合わせ方は見本用なので、本当の潮の予報には使えません。本物の機械は、もっと多くの成分を足します。' },
  '飛行機の姿勢の球：どちらが傾いたのか': { checked:CK, source:[['SKYbrary：姿勢の計器の見せ方（英語）', 'https://skybrary.aero/articles/flight-instrument-presentation-aircraft-attitude'], ['米国特許 3911591：機体の中に入れた、大きな姿勢の球（英語）', 'https://patents.google.com/patent/US3911591A/en'], ['米国特許 3769845：歯車で向きを逆にする姿勢の計器（英語）', 'https://patents.google.com/patent/US3769845A/en'], ['SKYbrary：こまを使った飛行計器（英語）', 'https://skybrary.aero/articles/gyroscopic-flight-instruments']], verify:'機首を上げると機体の印が空の側へ入り、左右に傾くと水平の線のほうが傾いて見えることは、SKYbrary と特許の説明のとおりです。前後の動きを帯や歯車で逆向きにすることは、2つの特許で確かめました。同じ角度だけ逆に回す比（1対1）は、特許3911591のふつうの例です。計器の種類によっては作りがちがいます。こまと帯は、見本では見せていません。操縦と球の大きさは見本用です。' },
  '気圧計：たたくと針が飛んで追いつく': { checked:CK, source:[['How Products Are Made：アネロイド気圧計（英語）', 'http://www.madehow.com/Volume-7/Aneroid-Barometer.html'], ['Yachting World：気圧計の読み方（英語）', 'https://www.yachtingworld.com/weather/how-to-use-a-barometer-to-understand-weather-and-why-you-should-never-tap-it-163046']], verify:'箱・てこ・くさり・針のつながりは資料のとおりです。軽くたたくと引っかかりが外れるという説明は、検索の要約でだけ確かめました。Yachting World は「たたかないほうがよい」と書いています。引っかかりの幅（11hPa）と、針が30度ほど飛ぶ動きは、しくみを見せるためにとても大げさにしました。本物の針は、たたいてもわずかに動くだけです。気圧の変わり方も早送りです。' },
  '心電図：1本の矢印の影が、3本の波になる': { checked:CK, source:[['Wikipedia：Electrocardiography（英語）', 'https://en.wikipedia.org/wiki/Electrocardiography']], verify:'I・II・III の向き（0・60・120度）、紙の速さ（25mm/秒）、高さ（1mV＝10mm）は資料のとおりです（資料は前半だけ読みました）。矢印の動きは、それらしい形になるように作った値（Pは約0.25mV、Tは約0.45mV）で、実際の人の記録ではありません。診断や学習の基準には使えません。' },
  '船のレーダー：線が通った所だけ、新しくなる': { checked:CK, source:[['Raymarine：かげの範囲と、にせの反射（英語）', 'https://docs.raymarine.com/87342/en-US/latest/ShadowAreasAndFalseEchoes-B5680AF7.html'], ['Wikipedia：Radar display（英語）', 'https://en.wikipedia.org/wiki/Radar_display']], verify:'回る線に合わせて写し、前の姿が残ること、大きな物の向こうが写らないことは資料のとおりです。船の速さは大げさに早め、電波の広がりと弱まり方は見本用に決めました。海図の場所は架空です。' },
  '振動片の周波数計：合った1枚だけが、大きくゆれる': { checked:CK, source:[['ケニヨン大学：古い実験器具（31枚の周波数計・英語）', 'https://physics.kenyon.edu/EarlyApparatus/Electricity/Frequency_Meter/Frequency_Meter.html'], ['米国特許 1416550（英語）', 'https://patents.google.com/patent/US1416550A/en'], ['Wikipedia：Frequency meter（英語）', 'https://en.wikipedia.org/wiki/Frequency_meter']], verify:'0.5Hzずつの片を並べること、先を白くぬり、ゆれると細長く見えることは資料のとおりです。片の数（21枚）と、ゆれの育つ速さは見本用です。電気の1周に1回引かれる作りとして描きました。発電所の電気は、ふだんこれほど大きくは変わりません。' },
});
})();
/* 波・弦・信号の動き表現集 — 計器
   どれも「目に見えない物を、針・線・光に置きかえる道具」。動きは、道具のしくみから計算する。
   描き方は1件ごとに変える：光線の計算・3D・残光・製図・写実の2D・紙の帯・2色刷り・平らな色面。 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, Spring, rng, noise, fbm } = MX, PI = Math.PI, RAD = PI / 180;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const clock = (h) => { const m = Math.round(h * 60 / 10) * 10, H = Math.floor(m / 60), M = m % 60; return `${H < 12 ? '午前' : '午後'}${H < 13 ? H : H - 12}時${M ? M + '分' : ''}`; };
// 幅に入るまで文字を小さくする（room は使える幅）
const fitF = (g, s, px, room, wt = 900) => { g.font = `${wt} ${px}px ${FONT}`; const m = g.measureText(s).width; if (m > room) g.font = `${wt} ${Math.max(12, Math.floor(px * room / m * 10) / 10)}px ${FONT}`; };
// 動かない部品を、素材ごとに1つの形へまとめる（描く回数を減らす）。skip：動かす部品
const bake = (T, grp, skip = []) => { const by = new Map(); for (const m of [...grp.children]) if (m.isMesh && !Array.isArray(m.material) && !skip.includes(m) && !m.children.length){ if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); }
  for (const [mat, ms] of by){ if (ms.length < 2) continue; const P = [], N = [], U = []; for (const m of ms){ m.updateMatrix(); const q = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix); for (const [k, A] of [['position', P], ['normal', N], ['uv', U]]) for (const v of q.attributes[k].array) A.push(v); q.dispose(); m.geometry.dispose(); grp.remove(m); }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); const m = new T.Mesh(b, mat); m.castShadow = m.receiveShadow = true; grp.add(m); } };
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

/* ---------- 2. 地震計（3D） ---------- 地面・台・ドラムが動き、おもりと針は慣性で残る */
items.push({ name:'地震計：動かない針が、ゆれを描く', en:'Smoked-Drum Seismograph', h:440, wide:true, tags:['3D', '慣性', '記録', '地震'],
  desc:'針がふるえて線を描くように見えますが、本当は逆です。<b>地面も台もドラムも横にゆれ、重いおもりと、そこに付いた針だけが元の場所に残ります</b>。点線の上から動かないおもりを見ていると、それが分かります。針は、すすを付けた黒い紙をひっかいて、下の白い紙を出しています。先に来る小さく速いゆれがP波、あとから来る大きなゆれがS波です。「動く物と、動かない基準」を1画面に置く見せ方は、変化の大きさを伝える図に使えます。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, L = nar ? 2.7 : 4.2, span = nar ? .3 : .75, BX = L / 2 + span + .22, RD = 1, CY = 1.15, LOOP = 15, TC = 54 * RAD, REV = 14, ADV = .15, PX = nar ? 640 : 1024, PY = 768;
    S.sun.shadow.mapSize.set(1024, 1024); S.cam.setViewOffset(w, h, nar ? 0 : -w * .1, nar ? -h * .085 : 0, w, h); const bg = new T.Color('#d8cdb6'); S.scene.background = bg;
    const iron = S.mat('#27413c', .42, .35), brass = S.mat('#c99a45', .28, .95), dark = S.mat('#2a2826', .5, .6), wood = S.mat('#6b3f22', .55), red = S.mat('#c8321c', .45);
    const G = S.group(), B = (a, b, c, m, x, y, z, r = .03) => { const q = S.box3(a, b, c, m, r, G); q.position.set(x, y, z); return q; }, X = (r, len, m, x, y, z, p = G, seg = 32) => { const q = S.cyl(r, len, m, seg, p); q.rotation.z = PI / 2; q.position.set(x, y, z); return q; };
    // 地面（切り取った土のかたまり）と、台
    const W = BX * 2 + .7, strata = sprite(512, 128, 1, (c) => { const R = rng(4); [['#8d7a52', 0], ['#a2825a', 14], ['#7f5d40', 46], ['#94755a', 78], ['#6b5140', 104]].forEach(([k, y]) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, 128); for (let x = 0; x <= 512; x += 8) c.lineTo(x, y + (y ? 5 * noise(x * .02, y) : 0)); c.lineTo(512, 128); c.fill(); }); for (let i = 0; i < 420; i++){ c.fillStyle = R() < .5 ? 'rgba(255,240,210,.16)' : 'rgba(40,25,15,.2)'; c.beginPath(); c.ellipse(R() * 512, 18 + R() * 110, 1 + R() * 5, 1 + R() * 2.4, R(), 0, TAU); c.fill(); } });
    const st = new T.CanvasTexture(strata); st.colorSpace = T.SRGBColorSpace; const soil = S.add(new T.BoxGeometry(W + .9, .75, 3.1), [0, 1, 2, 3, 4, 5].map(i => i === 2 ? S.mat('#a9a48f', .95) : new T.MeshStandardMaterial({ map:st, roughness:1 })), G); soil.position.y = -.575;
    B(W, .2, 2.3, wood, 0, -.1, 0, .05);
    for (const s of [-1, 1]){ const x = s * BX; B(.2, 4.35, .34, iron, x, 2.15, -.1, .05); B(.34, .16, 1.7, iron, x, .08, 0, .05); B(.2, .2, 1.1, iron, x, CY, 0, .04); X(.17, .34, brass, x, CY, 0); }
    B(BX * 2 + .7, .26, .36, iron, 0, 4.36, -.1, .06); { const q = S.cyl(.13, .22, brass, 28, G); q.position.set(0, 4.15, -.1); }
    // ドラム
    const cv = document.createElement('canvas'); cv.width = PX; cv.height = PY; const c = cv.getContext('2d', { willReadFrequently:true }), R = rng(9), soot = () => { c.fillStyle = '#17110d'; c.fillRect(0, 0, PX, PY);
      for (let i = 0; i < 900; i++){ const y = R() * PY, x = R() * PX, r = 12 + R() * 60, q = c.createRadialGradient(x, y, 0, x, y, r), a = .05 * R(); q.addColorStop(0, R() < .6 ? `rgba(120,78,42,${a})` : `rgba(0,0,0,${a * 3})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
      const m = PX * .022; for (const s of [0, 1]){ c.fillStyle = '#e9dfc8'; c.beginPath(); c.moveTo(s * PX, 0); for (let y = 0; y <= PY; y += 8) c.lineTo(s ? PX - m - 3 * noise(y * .05, 3) : m + 3 * noise(y * .05, 7), y); c.lineTo(s * PX, PY); c.fill(); }
    };
    soot(); const tex = new T.CanvasTexture(cv); tex.flipY = false; tex.colorSpace = T.SRGBColorSpace; tex.wrapT = T.RepeatWrapping; tex.generateMipmaps = false; tex.minFilter = T.LinearFilter; tex.anisotropy = 4;
    const N = 96, P = [], Q = [], V = [], I = []; for (let i = 0; i <= N; i++) for (const s of [0, 1]){ const a = i / N * TAU; P.push((s - .5) * L, Math.sin(a) * RD, Math.cos(a) * RD); Q.push(0, Math.sin(a), Math.cos(a)); V.push(s, i / N); } for (let i = 0; i < N; i++){ const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); geo.setIndex(I);
    const drum = S.group(G); drum.position.y = CY; X(.065, BX * 2 + 1.1 + span, brass, 0, 0, 0, drum); S.add(geo, new T.MeshStandardMaterial({ map:tex, roughness:.72, side:T.DoubleSide }), drum);
    for (const s of [-1, 1]){ const d = X(RD - .015, .05, brass, s * (L / 2 - .01), 0, 0, drum, 64); const e = X(.3, .12, brass, s * (L / 2 + .04), 0, 0, drum); for (let i = 0; i < 6; i++){ const a = i / 6 * TAU, q = X(.17, .08, dark, s * (L / 2 + .0), Math.sin(a) * .62, Math.cos(a) * .62, drum, 24); } }
    // おもりと針（地面には付いていない）
    const top = new T.Vector3(), rod = S.cyl(.022, 1, dark, 12), M = S.group(), mass = S.add(new T.LatheGeometry([...[...Array(37)].map((_, i) => { const a = -PI / 2 + i / 36 * PI * .9; return new T.Vector2(.62 * Math.cos(a), .5 * Math.sin(a)); }), new T.Vector2(.12, .5), new T.Vector2(.1, .62), new T.Vector2(.0, .62)], 64), S.mat('#3b3f42', .38, .75), M); const belt = S.add(new T.TorusGeometry(.625, .03, 12, 64), brass, M); belt.rotation.x = PI / 2;
    const MY = 3.0, tip = new T.Vector3(0, CY + Math.sin(TC) * RD, Math.cos(TC) * RD), curve = new T.CatmullRomCurve3([[0, MY - .2, .5], [0, MY - .42, .86], [0, tip.y + .42, tip.z + .3], [0, tip.y + .1, tip.z + .07]].map(p => new T.Vector3(p[0], p[1] - MY, p[2]))); S.add(new T.TubeGeometry(curve, 40, .032, 12), brass, M);
    const nd = S.add(new T.ConeGeometry(.055, .2, 20), red, M); nd.position.set(0, tip.y - MY + .07, tip.z + .045); nd.rotation.x = PI - .55; const col = S.cyl(.06, .1, red, 20, M); col.position.set(0, tip.y - MY + .2, tip.z + .14); col.rotation.x = .6;
    // ゆれ：P波は小さく速い、S波は大きくゆっくり
    const AT = .9, AS = 3.5, env = (u, a, d) => u < 0 ? 0 : (1 - Math.exp(-u / a)) * Math.exp(-u / d), eP = (t) => env(t - AT, .12, 1.7), eS = (t) => env(t - AS, .35, 2.6);
    const ground = (t) => { const u = mod(t, LOOP), n = Math.floor(t / LOOP) * 3.7; return .12 * eP(u) * (Math.sin(TAU * 4.1 * u + n) + .5 * Math.sin(TAU * 5.7 * u)) + eS(u) * (.5 * Math.sin(TAU * 1.35 * u + n) + .2 * Math.sin(TAU * 2.1 * u + 1 + n) + .07 * Math.sin(TAU * 3.4 * u)) + .004 * noise(t * 9, 2); };
    let mx = 0, vx = 0, psi = 0, dx0 = span, lift = 0, last = null; const w0 = TAU / 9;
    const line = (a, b, k = 1) => { for (const [lw, s] of [[5.6, 'rgba(150,104,62,.45)'], [3, '#f6eedb']]){ c.strokeStyle = s; c.lineWidth = lw * k; c.lineCap = 'round'; for (const o of [0, PY, -PY]){ if (Math.min(a[1], b[1]) + o > PY + 4 || Math.max(a[1], b[1]) + o < -4) continue; c.beginPath(); c.moveTo(a[0], a[1] + o); c.lineTo(b[0], b[1] + o); c.stroke(); } } };
    let gx = 0, dirty = true;
    // 前に書いた、静かな日の線（ときどき小さなゆれ）
    const quiet = (n, f) => { for (let i = 1; i <= n; i++){ let q = null; for (let y = -8; y <= PY + 8; y += 5){ const a = y / PY * TAU, o = f - (i + (a - TC) / TAU - 1) * ADV * -1, e = i % 4 === 2 ? .05 * Math.exp(-(((a - 2.2 - i * .3) / .28) ** 2)) * Math.sin(a * 90) : i % 5 === 0 ? .035 * Math.exp(-(((a - 4.4) / .4) ** 2)) * Math.sin(a * 70) : 0, p = [(-o + L / 2 + e + .004 * noise(a * 12, i)) / L * PX, y]; if (q) line(q, p, .8); q = p; } } };
    const step = (dt, t) => { gx = ground(t); for (let i = 0; i < 4; i++){ const H = dt / 4; vx += (-w0 * w0 * (mx - gx) - 2 * .5 * w0 * vx) * H; mx += vx * H; } psi += dt * TAU / REV;
      const off = dx0 - psi / TAU * ADV; if (off < -span && lift <= 0){ lift = 1; soot(); quiet(nar ? 6 : 8, span); } if (lift > 0){ lift -= dt / 1.6; dx0 += dt * 2 * span / 1.6; if (lift <= 0){ lift = 0; } last = null; return; }
      const x = (mx - gx - off + L / 2) / L * PX, yy = mod(TC + psi, TAU) / TAU * PY, p = [x, yy]; if (last){ const q = [last[0], last[1]]; if (q[1] - yy > PY / 2) q[1] -= PY; line(q, p); } last = p; dirty = true; };
    // 前の2周ぶんは、はじめから紙に残っている
    quiet(nar ? 6 : 8, dx0); { let t = -REV * .98; while (t < 0){ step(1 / 120, t); t += 1 / 120; } }
    S.sim = (dt, t) => { step(dt / 2, t - dt / 2); step(dt / 2, t); };
    const v = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    let up0 = -1; bake(T, G); bake(T, drum); bake(T, M);
    S.frame = (dt, t) => { G.position.x = gx; drum.position.x = dx0 - psi / TAU * ADV; drum.rotation.x = psi; M.position.set(mx, MY + .25 * Math.sin(PI * clamp(lift)), 0); top.set(gx, 4.12, -.1); v.set(mx, M.position.y + .55, 0); const len = v.distanceTo(top); rod.scale.y = len; rod.position.copy(v).add(top).multiplyScalar(.5); rod.quaternion.setFromUnitVectors(up, top.clone().sub(v).normalize()); if (dirty && Math.abs(t - up0) > .025){ tex.needsUpdate = true; dirty = false; up0 = t; } };
    const pr = (x, y, z) => { v.set(x, y, z).project(S.cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
    S.after = (g, pw) => { const k = pw / w, u = mod(S.t, LOOP), p = eP(u), s = eS(u), a = Math.abs(gx - mx); g.save(); g.scale(k, k); const ink = '#2b211a';
      // 動かない基準の線
      const A = pr(0, 4.7, .62), D = pr(0, tip.y + .5, .62); g.setLineDash([5, 6]); g.strokeStyle = '#b3260f'; g.lineWidth = 2; for (const [c1, l1] of [['rgba(255,248,232,.75)', 4], ['#c8321c', 2]]){ g.strokeStyle = c1; g.lineWidth = l1; g.beginPath(); g.moveTo(A[0], nar ? 96 : 0); g.lineTo(D[0], D[1]); g.stroke(); } g.setLineDash([]);
      const say = s > .1 && u < AS + 3.2 ? 'S波：大きくゆれる' : s > .02 ? 'ゆれが弱まっていく' : p > .06 ? 'P波：小さく、速い' : '静か。線はまっすぐ'; g.fillStyle = ink; g.textBaseline = 'alphabetic'; fitF(g, say, nar ? 17 : 21, w - 66); g.fillText(say, nar ? 14 : 24, nar ? 32 : 40);
      // 地面のずれを、横の目もりで見せる
      const y = nar ? 58 : 66, x0 = nar ? 14 : 24, ww = nar ? 150 : 190, cx = x0 + ww / 2, sc = ww / 1.5; g.font = `700 13px ${FONT}`;
      [['地面', gx, '#1d5a50'], ['おもり', mx, '#b3260f']].forEach(([n, q, col], i) => { const yy = y + i * 22; g.fillStyle = 'rgba(43,33,26,.16)'; g.fillRect(x0, yy - 5, ww, 10); g.fillStyle = col; const X1 = cx + clamp(q * sc, -ww / 2 + 5, ww / 2 - 5); g.fillRect(Math.min(cx, X1) , yy - 5, Math.abs(X1 - cx), 10); g.fillRect(X1 - 2.5, yy - 8, 5, 16); g.fillStyle = ink; g.fillText(n, x0 + ww + 10, yy + 5); }); g.restore(); };
  }, { cam:[1.6, 3.6, 10.5], target:[0, el.clientWidth < 600 ? 1.8 : 2, 0], fov:el.clientWidth < 600 ? 26 : 30.5, env:.55, sun:2.7, sunAt:[-5, 7, 6], shadow:5.2, fit:.98, still:6.4, orbit:true, cls:'mx-s-meter-quake', label:'地面と台とドラムが横にゆれ、つるしたおもりと針だけがその場に残って、黒い紙に白い波の線をひっかく地震計の3Dの図' }),
  recipe:[['順番', 'P波が 0.9秒、S波が 3.5秒に着く。1周 15秒'], ['ゆれ', 'P波は1秒に約4回・小さい。S波は1秒に約1.4回・P波の約4倍'], ['おもり', '自分だけなら9秒で1往復するゆっくりさ。だから速いゆれに付いていけない'], ['ドラム', '14秒で1周。1周ごとに横へ少しずれるので、線はらせんになる'], ['色', 'すす #17110d・線 #f3ead6・鉄 #27413c・針 #c8321c']],
  reduce:'S波のゆれがいちばん大きい所の1枚で止めます。',
  prompt:`昔の「すす書き地震計」を three.js の3Dで作ってください。伝えたいことは1つ：「動くのは地面のほうで、おもりと針は動かない」。
・部品：切り取った土のかたまり、その上の木の台、両側の深緑の鉄の柱と横木、しんちゅうの軸で横向きに支えた大きなドラム（半径1、長さ4.2）、横木から細い棒でつるした重い鉄のおもり、おもりから手前へ曲がって下り、ドラムの上手前（水平から54度）に触れる針。針の先だけ朱 #c8321c。背景は明るい砂色 #d8cdb6 の壁。
・動き：土・台・柱・ドラムを1つのグループにして、地面のずれ g(t) で左右に動かす。おもりは「自分の周期9秒・減衰0.5の振り子」として計算し、ほとんど残る。針はおもりに付ける。針のほうを振動させてはいけない。
・g(t)：0.9秒からP波（1秒に4回、幅0.12、すぐ弱まる）、3.5秒からS波（1秒に1.4回ほど、幅0.5、ゆっくり弱まる）。15秒でくり返し、最後の3秒は静か。
・記録：ドラムの皮は Canvas のテクスチャ。黒に近いすす #17110d の面に、毎フレーム「針の位置−ドラムの位置」と「ドラムの回転角」から求めた点を、明るい線 #f3ead6 でつなぐ。ドラムは14秒で1周し、1周ごとに横へ0.15ずれるので、線がらせんに並ぶ。はじめから、静かな日の線を10本ほど描いておく。両端はすすの付いていない紙の色を残す。
・左上に「静か。線はまっすぐ」「P波：小さく、速い」「S波：大きくゆれる」を、ゆれの強さから切り替えて出す。その下に、地面とおもりのずれを2本の帯で並べる。おもりの上に、動かない基準の点線を1本引く。`,
  code:`group.position.x = ground(t);                         // 地面・台・ドラムが動く
v += (-w0*w0 * (mass - ground(t)) - 2*.5*w0 * v) * dt;  // おもり：周期9秒の振り子
mass += v * dt;                                        // ほとんど元の場所に残る
const x = (mass - ground(t) - feed + L/2) / L * canvas.width;    // 針とドラムの、横のずれ
const y = ((contact + turn) % TAU) / TAU * canvas.height;        // ドラムの回転
ctx.lineTo(x, y); ctx.stroke(); texture.needsUpdate = true;` });

/* ---------- 3. ブラウン管（2D・残光） ---------- このタブで光る線は、本物が光るこの1件だけ */
items.push({ name:'ブラウン管：青で描いて、黄で残る', en:'Lissajous on P7 Phosphor', h:440, wide:true, tags:['2D', '残光', 'リサージュ', '計器'],
  desc:'1つの点を、横と縦へ別々の速さで往復させると、速さの<b>比</b>が形になります。画面の粉は2重で、電子が当たった瞬間は青く光り、そのあと<b>黄色い光だけがゆっくり薄れます</b>。ゆっくり描くと点が走る道筋が、速く描くと止まった1つの形が見えます。2つのつまみが次の比へ回るあいだは形がほどけ、合った所でぴたりとそろいます。「近い過去ほど明るい」残り方は、指の跡や、最近の動きを見せる図に使えます。',
  init:(el) => { let st; const RT = [[2, 3], [1, 1], [1, 2], [3, 4], [3, 5]]; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, R = nar ? Math.min(w * .415, h * .315) : h * .425, cx = nar ? w / 2 : w * .37, cy = nar ? R + 20 : h * .5, KR = nar ? Math.min(34, w * .11) : 56, K = nar ? [[w * .27, h - 66], [w * .73, h - 66]] : [[w * .71, h * .4], [w * .89, h * .4]], q = Math.min(1.5, dpr), D = Math.ceil(R * 2 * q);
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = D; const x = c.getContext('2d'); x.scale(q, q); x.translate(R, R); x.lineCap = 'butt'; return [c, x]; }, [Y, y] = mk(), [B, b] = mk(); y.fillStyle = b.fillStyle = '#000'; y.fillRect(-R, -R, 2 * R, 2 * R); b.fillRect(-R, -R, 2 * R, 2 * R);
    const plate = sprite(w, h, dpr, (c) => { const r = rng(6), l = c.createLinearGradient(0, 0, w * .4, h); l.addColorStop(0, '#a9bcbb'); l.addColorStop(1, '#839899'); c.fillStyle = l; c.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 26; i++){ const x = r() * w, yy = r() * h, k = 1 + r() * 2.6; c.fillStyle = r() < .5 ? 'rgba(255,255,255,.09)' : 'rgba(30,50,55,.08)'; c.beginPath(); c.ellipse(x, yy, k, k * .6, r() * 3, 0, TAU); c.fill(); }      // ちりめん塗装
      const ring = (r0, a, z) => { const m = c.createLinearGradient(cx - r0, cy - r0, cx + r0, cy + r0); m.addColorStop(0, a); m.addColorStop(1, z); c.fillStyle = m; c.beginPath(); c.arc(cx, cy, r0, 0, TAU); c.fill(); };
      c.shadowColor = 'rgba(20,35,40,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 7; ring(R + (nar ? 13 : 20), '#f4efe0', '#a59f8c'); c.shadowColor = 'transparent'; ring(R + (nar ? 8 : 12), '#b9b3a0', '#efe9d8'); ring(R + 3, '#23261f', '#5b5d50');
      for (let i = 0; i < 4; i++){ const a = PI / 4 + i * PI / 2, x = cx + Math.cos(a) * (R + (nar ? 24 : 42)), yy = cy + Math.sin(a) * (R + (nar ? 24 : 42)); if (nar && i < 0) continue; c.fillStyle = '#e6e2d4'; c.beginPath(); c.arc(x, yy, 7, 0, TAU); c.fill(); c.strokeStyle = '#6d6a5c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 4.6, yy - 2 + i); c.lineTo(x + 4.6, yy + 2 - i); c.stroke(); }
      K.forEach(([x, yy], n) => { c.strokeStyle = '#1f3236'; c.fillStyle = '#1f3236'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 5; i++){ const a = (-210 + i * 60) * RAD; c.lineWidth = 2; c.beginPath(); c.moveTo(x + Math.cos(a) * (KR + 5), yy + Math.sin(a) * (KR + 5)); c.lineTo(x + Math.cos(a) * (KR + 11), yy + Math.sin(a) * (KR + 11)); c.stroke(); c.font = `800 ${nar ? 14 : 17}px ${FONT}`; c.fillText(i + 1, x + Math.cos(a) * (KR + (nar ? 21 : 24)), yy + Math.sin(a) * (KR + (nar ? 21 : 24))); } c.font = `800 ${nar ? 13 : 15}px ${FONT}`; c.fillText(n ? '縦の速さ' : '横の速さ', x, yy + KR + (nar ? 14 : 20)); }); });
    const knob = sprite(KR * 2.6, KR * 2.6, dpr, (c) => { c.translate(KR * 1.3, KR * 1.3); c.shadowColor = 'rgba(15,28,32,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 6; c.fillStyle = '#23282a'; c.beginPath(); for (let i = 0; i <= 120; i++){ const a = i / 120 * TAU, r = KR * (.98 + .022 * Math.sin(a * 30)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.shadowColor = 'transparent'; const l = c.createLinearGradient(-KR, -KR, KR, KR); l.addColorStop(0, '#5a6366'); l.addColorStop(.5, '#2d3335'); l.addColorStop(1, '#1b1f20'); c.fillStyle = l; c.beginPath(); c.arc(0, 0, KR * .8, 0, TAU); c.fill(); });
    const glass = sprite(R * 2, R * 2, dpr, (c) => { c.translate(R, R); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); let l = c.createRadialGradient(-R * .2, -R * .3, R * .1, 0, 0, R); l.addColorStop(0, '#4d5649'); l.addColorStop(.75, '#343c33'); l.addColorStop(1, '#1d231d'); c.fillStyle = l; c.fillRect(-R, -R, R * 2, R * 2); });
    const over = sprite(R * 2, R * 2, dpr, (c) => { c.translate(R, R); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); c.strokeStyle = 'rgba(12,18,12,.55)'; c.lineWidth = 1; const u = R / 5; c.beginPath(); for (let i = -4; i <= 4; i++){ c.moveTo(i * u, -R); c.lineTo(i * u, R); c.moveTo(-R, i * u); c.lineTo(R, i * u); } c.stroke(); c.beginPath(); for (let i = -20; i <= 20; i++){ const p = i * u / 5; c.moveTo(p, -3); c.lineTo(p, 3); c.moveTo(-3, p); c.lineTo(3, p); } c.stroke();
      // 窓の映りこみ
      c.save(); c.transform(1, .08, -.16, 1, 0, 0); const l = c.createLinearGradient(-R * .7, -R * .8, -R * .2, -R * .1); l.addColorStop(0, 'rgba(235,245,248,.3)'); l.addColorStop(1, 'rgba(235,245,248,.03)'); c.fillStyle = l; for (const [x, yy] of [[-.74, -.74], [-.48, -.74], [-.74, -.42], [-.48, -.42]]) c.fillRect(x * R, yy * R, R * .23, R * .29); c.restore(); const e = c.createRadialGradient(0, 0, R * .82, 0, 0, R); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = e; c.fillRect(-R, -R, R * 2, R * 2); });
    // 動き：a・b は横と縦の速さ。f は描く速さ（1秒に何周か）
    const A = new Spring(2, 1.5, .62), C = new Spring(3, 1.5, .62), HOLD = 5.4, LOOP = HOLD * RT.length + 2; let pa = 0, pb = .8, f = .5, k = 0, px = null, busy = 0, acc = 0; const amp = R * .74; const head = { x:0, y:0 };
    const seg = (c, x0, y0, x1, y1, col, a, ws) => { c.globalCompositeOperation = 'lighter'; c.strokeStyle = col; for (const [lw, m] of ws){ c.globalAlpha = Math.min(1, a * m); c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } c.globalAlpha = 1; };
    const step = (dt, t) => { const u = mod(t, LOOP), i = st && st.r ? st.r - 1 : Math.min(RT.length - 1, Math.floor(u / HOLD)); if (i !== k){ k = i; busy = 1.5; } busy = Math.max(0, busy - dt); A.to = RT[k][0]; C.to = RT[k][1]; A.step(dt); C.step(dt);
      const want = st && st.v ? (st.v === 1 ? .5 : 7) : u < 2.6 || u > LOOP - 1.6 ? .5 : 7; f = damp(f, want, 1.7, dt);
      const roll = .055 * f / (f + 1.5), n = Math.max(1, Math.ceil(f * dt * Math.max(A.x, C.x) * 26)), fd = TAU * f * dt / n; acc += dt; while (acc > 1 / 20){ acc -= 1 / 20; y.globalCompositeOperation = 'source-over'; y.fillStyle = `rgba(0,0,0,${1 - Math.exp(-1 / 20 / 1.25)})`; y.fillRect(-R, -R, R * 2, R * 2); } b.globalCompositeOperation = 'source-over'; b.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt / .2)})`; b.fillRect(-R, -R, R * 2, R * 2);
      const pow = clamp(.7 / Math.pow(f / .5, .5), .05, 1);
      for (let j = 0; j < n; j++){ pa += fd * A.x; pb += fd * C.x + TAU * roll * dt / n; const x = Math.sin(pa) * amp, yy = -Math.sin(pb) * amp; if (px){ seg(y, px[0], px[1], x, yy, '#e9d24a', pow * (f > 3 ? .7 : 1), [[9, .05], [4.6, .16], [2.2, .75]]); seg(b, px[0], px[1], x, yy, '#4f8dff', Math.min(1, pow * 2.2), [[17, .12], [8, .34], [3.6, 1]]); } px = [x, yy]; } head.x = px[0]; head.y = px[1]; };
    for (let i = 0; i < 260; i++) step(1 / 60, 0);
    S.sim = step;
    S.frame = () => { g.drawImage(plate, 0, 0, w, h); g.drawImage(glass, cx - R, cy - R, R * 2, R * 2); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; g.drawImage(Y, cx - R, cy - R, R * 2, R * 2); g.drawImage(B, cx - R, cy - R, R * 2, R * 2);
      if (f < 3){ const r = 15, l = g.createRadialGradient(cx + head.x, cy + head.y, 0, cx + head.x, cy + head.y, r); l.addColorStop(0, 'rgba(235,245,255,1)'); l.addColorStop(.25, 'rgba(150,190,255,.75)'); l.addColorStop(1, 'rgba(80,130,255,0)'); g.globalAlpha = clamp(1.4 - f * .45); g.fillStyle = l; g.fillRect(cx + head.x - r, cy + head.y - r, r * 2, r * 2); g.globalAlpha = 1; } g.restore(); g.drawImage(over, cx - R, cy - R, R * 2, R * 2);
      K.forEach(([x, yy], n) => { const a = (-210 + ((n ? C.x : A.x) - 1) * 60) * RAD, s = KR * 1.3; g.drawImage(knob, x - s, yy - s, s * 2, s * 2); g.strokeStyle = '#f2b233'; g.lineWidth = nar ? 3.5 : 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + Math.cos(a) * KR * .3, yy + Math.sin(a) * KR * .3); g.lineTo(x + Math.cos(a) * KR * .74, yy + Math.sin(a) * KR * .74); g.stroke(); });
      const [m, n] = RT[k], off = Math.abs(A.x - m) + Math.abs(C.x - n), s1 = off > .04 ? '比を変えている。形がほどける' : f < 1.4 ? '点が走る。青く光り、黄色く残る' : `横${m}：縦${n}。形がそろう`; g.fillStyle = '#14262a'; g.textBaseline = 'alphabetic';
      if (nar){ fitF(g, s1, 15, w - 24); g.textAlign = 'center'; g.fillText(s1, w / 2, cy + R + 36); } else { g.font = `900 20px ${FONT}`; g.textAlign = 'left'; g.fillText(s1, w * .655, h * .755); g.font = `600 14px ${FONT}`; g.fillText(`点は1秒に ${f < 1 ? f.toFixed(1) : Math.round(f)} 周`, w * .655, h * .755 + 28); } g.textAlign = 'left'; };
  }, { cls:'mx-s-meter-crt', still:9, label:'丸いブラウン管の上で、青い点が走って黄色い残光の図形を描く。横と縦の速さの比が変わると、形がほどけて、またそろう' }); st = MX.panel(el, [['r', '横と縦の比', ['比は自動', ...RT.map(r => r.join('：'))]], ['v', '描く速さ', ['速さは自動', 'ゆっくり', '速い']]]); return stop; },
  recipe:[['点の位置', '横＝sin(2π・f・a・t)、縦＝sin(2π・f・b・t＋少しずつ増えるずれ)'], ['比 a：b', '2：3 → 1：1 → 1：2 → 3：4 → 3：5。1つ 5.4秒'], ['描く速さ f', 'ゆっくりは1秒に0.5周、速いは7周'], ['残り方', '青は0.2秒、黄は1.25秒で約37%まで薄れる'], ['つまみ', '1秒に1.5回ゆれる、少し行き過ぎて止まるばね（減衰0.62）']],
  reduce:'比が合って、形がそろった1枚で止めます。',
  prompt:`昔のオシロスコープ（丸いブラウン管）に、リサージュ図形が描かれる見本を Canvas 2D で作ってください。
・見た目：日中の実験室。ちりめん塗装の明るい青灰色の金属パネル、象牙色の丸い枠、消えている時は灰緑色の画面（真っ黒にしない）、細い目盛り線、窓の映りこみ。右に黒い大きなつまみを2つ（横の速さ・縦の速さ、目盛り1〜5、指示線は黄 #f2b233）。
・点の位置は x=sin(2π f a t)、y=sin(2π f b t＋ずれ)。ずれを少しずつ増やすと、平らな図形が立体のように回って見える。
・残光は2枚の層で作る。青い層 #4f8dff は0.2秒で、黄色い層 #e9d24a は1.25秒で薄れる（毎回、薄い黒を重ねて減らす）。点が通った所だけ両方の層に線を足し、最後に「加算」で重ねる。速く動く時は1回ぶんの明るさを下げる。
・はじめの約2.5秒はゆっくり（1秒に0.5周）描き、青い点が走って黄色い尾を引くのを見せる。次に1秒7周まで上げ、1つの形に見せる。
・比は 2：3 → 1：1 → 1：2 → 3：4 → 3：5。変えるときは、つまみを少し行き過ぎるばねで回し、途中の半端な比もそのまま描く。形がほどけて、合った所でそろうのが見せ場。
・下に、比と速さを選ぶボタン。言葉は「点が走る」「形がほどける」「形がそろう」を、いまの比と速さから切り替える。スマホの幅では、画面を上、つまみを下に並べる。`,
  code:`for (let i = 0; i < n; i++) {                        // 1コマの間を細かく刻む
  pa += TAU * f * a * dt / n;
  pb += TAU * f * b * dt / n + drift;                 // ずれが増えると、形が回って見える
  const x = Math.sin(pa) * R, y = -Math.sin(pb) * R;
  addLine(yellow, last, [x, y]); addLine(blue, last, [x, y]); last = [x, y];
}
fade(blue, 1 - Math.exp(-dt / .2));                  // 青はすぐ消える
fade(yellow, 1 - Math.exp(-dt / 1.25));               // 黄は残る
ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(yellow, 0, 0); ctx.drawImage(blue, 0, 0);` });

/* ---------- 4. 潮の予測機（2D・製図） ---------- 糸の長さは変わらない。滑車が取った分だけ、ペンが上がる */
items.push({ name:'潮の予測機：5つの輪を、1本の糸が足す', en:'Tide-Predicting Machine', h:440, wide:true, tags:['2D', '製図', '足し算', '潮'],
  desc:'コンピューターの前の時代に、潮の満ち引きを何年も先まで計算した機械です。月や太陽の働きを5つの輪に分け、<b>1本の赤い糸が全部の滑車を上下にぬっています</b>。どれかの滑車が動くと、その分だけ糸の端のペンが動くので、足し算が形になって出てきます。月と太陽の輪がそろうと波は高く（大潮）、ずれると低く（小潮）なります。「小さな動きがいくつも重なって1本の線になる」しくみは、内わけと合計を同時に見せる図に使えます。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, ink = '#1b2a45', red = '#cf2a1b', sea = '#2c6fa3';
    // サンフランシスコの潮の成分（NOAA）：振幅 m、位相 度、速さ 度/時
    const C = [{ a:.576, p:208.2, s:28.984104, n:['月', '1日2回'] }, { a:.370, p:225.4, s:15.041069, n:['月と太陽', '1日1回'] }, { a:.137, p:216.2, s:30, n:['太陽', '1日2回'] }, { a:.230, p:208.4, s:13.943035, n:['月', '1日1回'] }, { a:.122, p:183.2, s:28.43973, n:['月の遠近', '1日2回'] }];      // 左から。0・2・4 が下の段、1・3 が上の段
    const rp = nar ? Math.min(23, (w - 78) / 10) : 32, x0 = nar ? 18 : 40, sc = nar ? rp * 1.39 : 42, WR = nar ? rp * 1.17 : 38, Y = nar ? { t:92, T:172, B:232, b:312, th:58 } : { t:62, T:h * .385, B:h * .615, b:h - 52, th:14 }, xs = C.map((_, i) => x0 + rp * (1 + 2 * i)), xe = x0 + rp * 10, ri = nar ? 8 : 12;
    const P = nar ? { x:12, y:366, w:w - 34, h:h - 366 - 12 } : { x:xe + 74, y:84, w:w - xe - 74 - 46, h:h - 84 - 30 }, px = nar ? w - 22 : P.x + P.w - 10, pc = P.y + P.h * (nar ? .44 : .47), DAY = 2, PD = nar ? 32 : 46;      // 1日＝2秒、紙は1日 46px
    const amp = C.map(() => 1), hrs = (t) => (t + 5) / DAY * 24, val = (i, H) => C[i].a * amp[i] * Math.cos((C[i].s * H - C[i].p) * RAD), sum = (H) => C.reduce((s, _, i) => s + val(i, H), 0);
    const base = sprite(w, h, dpr, (c) => { c.fillStyle = '#f5efdc'; c.fillRect(0, 0, w, h); for (const [k, col] of [[6, 'rgba(112,158,122,.22)'], [30, 'rgba(92,140,106,.42)']]){ c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); for (let x = .5; x < w; x += k){ c.moveTo(x, 0); c.lineTo(x, h); } for (let y = .5; y < h; y += k){ c.moveTo(0, y); c.lineTo(w, y); } c.stroke(); }
      // 枠の板と、軸受けの帯（断面は斜線）
      c.strokeStyle = ink; for (const y of [Y.t, Y.b]){ const H = nar ? 7 : 9; c.fillStyle = '#efe4c4'; c.fillRect(x0 - 10, y - H, xe - x0 + 20, H * 2); c.save(); c.beginPath(); c.rect(x0 - 10, y - H, xe - x0 + 20, H * 2); c.clip(); c.lineWidth = .8; c.beginPath(); for (let x = x0 - 40; x < xe + 20; x += 5){ c.moveTo(x, y + H); c.lineTo(x + H * 2, y - H); } c.stroke(); c.restore(); c.lineWidth = 1.8; c.strokeRect(x0 - 10, y - H, xe - x0 + 20, H * 2); }
      c.lineWidth = 1.8; for (const x of [x0 - 10, xe + 10]){ c.beginPath(); c.moveTo(x, Y.t); c.lineTo(x, Y.b); c.stroke(); } });
    const wheel = sprite(WR * 2 + 8, WR * 2 + 8, dpr, (c) => { c.translate(WR + 4, WR + 4); c.fillStyle = '#e6c67c'; c.strokeStyle = ink; c.lineWidth = 1.8; const N = 36; c.beginPath(); for (let i = 0; i < N * 4; i++){ const a = i / N / 4 * TAU, r = i % 4 < 2 ? WR : WR - 3.4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f8f1de'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, WR - 8, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#e6c67c'; c.beginPath(); c.roundRect(-5.5, -(WR - 9), 11, (WR - 9) * 2, 5); c.fill(); c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(0, 0, 2.6, 0, TAU); c.fill(); });
    const PR = rp + 3, pw0 = sprite(PR * 2, PR * 2, dpr, (c) => { c.translate(PR, PR); wheel0(c, 0, 0, 0); }), pul = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(pw0, -PR, -PR, PR * 2, PR * 2); g.restore(); };
    function wheel0(g, x, y, a){ g.fillStyle = '#fbf7ea'; g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.arc(x, y, rp - 1.5, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 1; g.beginPath(); g.arc(x, y, rp - 6, 0, TAU); g.stroke(); g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 5; i++){ const b = a + i * TAU / 5; g.moveTo(x + Math.cos(b) * 5, y + Math.sin(b) * 5); g.lineTo(x + Math.cos(b) * (rp - 6), y + Math.sin(b) * (rp - 6)); } g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
    const idl = (x, y) => { g.fillStyle = '#e6c67c'; g.strokeStyle = ink; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, ri - 1, 0, TAU); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); };
    // 描いた線は、消さずに持っておく（成分を切りかえても、前に描いた所は変わらない）
    const hist = [], STEP = 1; let nextH = null; const add = (H) => { hist.push([H, sum(H)]); if (hist.length > 24 / STEP * 20) hist.shift(); };
    for (let H = hrs(0) - 24 * 16; H < hrs(0); H += STEP) add(H); nextH = hist[hist.length - 1][0] + STEP;
    S.sim = (dt, t) => { const m = st ? st.m : 0, to = [[1, 1, 1, 1, 1], [1, 0, 0, 0, 0], [1, 0, 1, 0, 0]][m]; for (let i = 0; i < 5; i++) amp[i] = damp(amp[i], to[i], 3.2, dt); const H = hrs(t); while (nextH <= H){ add(nextH); nextH += STEP; } };
    S.frame = (dt, t) => { const H = hrs(t), d = C.map((_, i) => val(i, H) * sc), tot = d.reduce((a, b) => a + b, 0), py = pc - 2 * tot; g.drawImage(base, 0, 0, w, h);
      // 紙と線
      g.save(); g.fillStyle = 'rgba(27,42,69,.16)'; g.fillRect(P.x + 4, P.y + 5, P.w, P.h); g.fillStyle = '#fffdf4'; g.fillRect(P.x, P.y, P.w, P.h); g.beginPath(); g.rect(P.x, P.y, P.w, P.h); g.clip(); const X = (q) => px - 6 - (H - q) / 24 * PD; g.lineWidth = 1; const x1 = P.x;
      g.font = `700 12px ${FONT}`; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; for (let D = Math.floor((H - (px - x1) / PD * 24) / 24); D * 24 < H + 24; D++){ const x = X(D * 24); g.strokeStyle = 'rgba(27,42,69,.32)'; g.beginPath(); g.moveTo(x, P.y); g.lineTo(x, P.y + P.h); g.stroke(); }
      g.strokeStyle = 'rgba(27,42,69,.16)'; g.beginPath(); for (let k = -2; k <= 2; k++) if (k){ const y = pc - k * .5 * 2 * sc; g.moveTo(P.x, y); g.lineTo(P.x + P.w, y); } g.stroke(); g.strokeStyle = 'rgba(27,42,69,.5)'; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(P.x, pc); g.lineTo(P.x + P.w, pc); g.stroke(); g.setLineDash([]);
      const pts = []; for (let i = hist.length - 1; i >= 0; i--){ const x = X(hist[i][0]); pts.push([x, pc - 2 * sc * hist[i][1]]); if (x < x1 - 20) break; } pts.unshift([px - 6, py]);
      g.strokeStyle = 'rgba(44,111,163,.5)'; g.lineWidth = 1; g.beginPath(); { let j = 0; const s0 = 5, off = mod(H / 24 * PD, s0); for (let x = px - 6 - off; x > x1; x -= s0){ while (j < pts.length - 2 && pts[j + 1][0] > x) j++; const a = pts[j], b = pts[j + 1], y = lerp(a[1], b[1], inv(a[0], b[0], x) || 0), yy = a[0] === b[0] ? a[1] : a[1] + (b[1] - a[1]) * (a[0] - x) / (a[0] - b[0]); g.moveTo(x, yy + 3); g.lineTo(x, P.y + P.h - 22); } } g.stroke();
      g.strokeStyle = sea; g.lineWidth = nar ? 2.6 : 3.2; g.lineJoin = 'bevel'; g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke();
      g.fillStyle = 'rgba(255,253,244,.94)'; g.fillRect(P.x, P.y + P.h - 22, P.w, 22); for (let D = Math.floor((H - (px - x1) / PD * 24) / 24); D * 24 < H + 24; D++){ const x = X(D * 24); g.fillStyle = '#44536e'; g.fillText(`${mod(D + 9, 30) + 1}日`, x + PD / 2, P.y + P.h - 7); }
      // いちばん新しい満潮に印
      for (let i = hist.length - 2; i > 1; i--) if (hist[i][1] > hist[i - 1][1] && hist[i][1] >= hist[i + 1][1]){ const x = X(hist[i][0]), y = pc - 2 * sc * hist[i][1], hh = mod(hist[i][0], 24), al = inv(0, 1.5, H - hist[i][0] - .4); g.globalAlpha = al; g.strokeStyle = red; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y - 20); g.stroke(); g.font = `800 13px ${FONT}`; g.textAlign = 'center'; const sy = `満潮 ${Math.floor(hh)}時`, tw = g.measureText(sy).width, tx = Math.min(x, px - 16 - tw / 2), ty = Math.max(P.y + 16, y - 25); g.fillStyle = 'rgba(255,253,244,.88)'; g.fillRect(tx - tw / 2 - 3, ty - 12, tw + 6, 16); g.fillStyle = '#8f1a10'; g.fillText(sy, tx, ty); g.globalAlpha = 1; break; }
      g.restore(); g.strokeStyle = ink; g.lineWidth = 1.8; g.strokeRect(P.x, P.y, P.w, P.h);
      // 名札（糸より先に描く）
      g.font = `700 12px ${FONT}`; C.forEach((c, i) => { const up = i % 2, x = xs[i] + rp * 2 - (nar && i === 3 ? 6 : 0), y = up ? Y.t : Y.b; if (nar && i === 4){ g.globalAlpha = .35 + .65 * amp[4]; g.textAlign = 'center'; g.fillStyle = ink; g.fillText('月の遠近　2回/日', xs[4] - 22, Y.b + 42); g.globalAlpha = 1; return; } const W = nar ? Math.min(38, rp * 2 - 6) : 50, yy = up ? y + (nar ? 28 : 30) : y - (nar ? 38 : 40); g.globalAlpha = .35 + .65 * amp[i]; g.textAlign = 'center'; g.fillStyle = 'rgba(245,239,220,.88)'; g.fillRect(x - W / 2, yy - 12, W, 30); g.fillStyle = ink; g.fillText(c.n[0], x, yy); g.fillText(nar ? c.n[1].slice(2) + '/日' : c.n[1], x, yy + 14); g.globalAlpha = 1; }); g.textAlign = 'left';
      // 輪・ヨーク・滑車
      C.forEach((c, i) => { const up = i % 2, x = xs[i], wy = up ? Y.t : Y.b, a = (c.s * H - c.p) * RAD, s = up ? -1 : 1, y = (up ? Y.T : Y.B) + s * d[i], pinY = wy + s * d[i], pinX = x + Math.sin(a) * c.a * amp[i] * sc, sz = WR * 2 + 8; g.globalAlpha = .4 + .6 * amp[i];
        g.save(); g.translate(x, wy); g.rotate(up ? a : -a); g.drawImage(wheel, -sz / 2, -sz / 2, sz, sz); g.restore();
        // 溝の付いた横木（ピンが横へすべり、上下の動きだけが伝わる）
        g.strokeStyle = ink; g.fillStyle = '#fbf7ea'; g.lineWidth = 1.8; g.beginPath(); g.rect(x - 2.5, Math.min(y, pinY), 5, Math.abs(pinY - y)); g.fill(); g.stroke(); const yw = nar ? WR - 3 : 34; g.beginPath(); g.roundRect(x - yw, pinY - 6, yw * 2, 12, 6); g.fill(); g.stroke(); g.lineWidth = 1; g.beginPath(); g.roundRect(x - yw + 4, pinY - 3.2, yw * 2 - 8, 6.4, 3); g.stroke(); g.fillStyle = red; g.beginPath(); g.arc(pinX, pinY, nar ? 4.4 : 5.2, 0, TAU); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.4; g.stroke(); g.globalAlpha = 1; });
      let u = 0; C.forEach((c, i) => { const up = i % 2, y = (up ? Y.T : Y.B) + (up ? -1 : 1) * d[i]; pul(xs[i], y, (up ? 1 : -1) * (2 * u + d[i]) / rp + i); u += d[i]; });
      // 赤い糸：上の固定点 → 下 → 上 → … → 端の滑車 → ペン
      const ys = C.map((_, i) => (i % 2 ? Y.T : Y.B) + (i % 2 ? -1 : 1) * d[i]); g.strokeStyle = red; g.lineWidth = nar ? 2.2 : 2.8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0, Y.t + 10); C.forEach((_, i) => { const up = i % 2; g.lineTo(x0 + rp * 2 * i, ys[i]); g.arc(xs[i], ys[i], rp, PI, 0, !up); }); g.lineTo(xe, Y.th + ri); g.arc(xe + ri, Y.th + ri, ri, PI, -PI / 2); g.lineTo(px - ri, Y.th); g.arc(px - ri, Y.th + ri, ri, -PI / 2, 0); g.lineTo(px, py - 12); g.stroke();
      idl(xe + ri, Y.th + ri); idl(px - ri, Y.th + ri); g.fillStyle = ink; g.fillRect(x0 - 5, Y.t + 7, 10, 6);
      // ペンと、糸を張るおもり
      g.fillStyle = '#e6c67c'; g.strokeStyle = ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px + 9, py - 13); g.lineTo(px + 9, py + 9); g.lineTo(px - 2, py + 9); g.lineTo(px - 9, py); g.lineTo(px - 2, py - 13); g.closePath(); g.fill(); g.stroke(); g.fillStyle = red; g.beginPath(); g.arc(px - 6, py, 3.4, 0, TAU); g.fill();
      // 言葉
      const diff = mod((C[2].s * H - C[2].p) - (C[0].s * H - C[0].p) + 180, 360) - 180, m = st ? st.m : 0, say = m === 1 ? '月の輪だけ。いつも同じ高さ' : Math.abs(diff) < 55 ? '月と太陽がそろう。大潮' : Math.abs(diff) > 125 ? '月と太陽がずれる。小潮' : diff > 0 ? '少しずつ、ずれていく' : '少しずつ、そろっていく'; g.fillStyle = ink; g.textAlign = 'left'; fitF(g, say, nar ? 17 : 20, nar ? w - 64 : w); g.fillText(say, nar ? 12 : P.x, nar ? 32 : 58); };
  }, { cls:'mx-s-meter-tide', still:3, label:'5つの輪が滑車を上下させ、全部の滑車をぬう1本の赤い糸の端で、ペンが潮の高さの線を描いていく製図風の図' }); st = MX.panel(el, [['m', '使う輪', ['5つ全部', '月だけ', '月と太陽']]]); return stop; },
  recipe:[['時間', '見本の2秒が1日。月の輪は約1秒で1回転'], ['5つの輪', '振れ 0.576・0.370・0.137・0.230・0.122m、速さは1時間に 28.98・15.04・30・13.94・28.44度（サンフランシスコの値）'], ['糸', '滑車が1動くと、ペンは2動く（滑車の両側で糸を取るため）'], ['色', '方眼紙 #f5efdc・線 #1b2a45・糸 #cf2a1b・潮の線 #2c6fa3']],
  reduce:'大潮の満潮が続く所の1枚で止めます。',
  prompt:`潮の満ち引きを歯車と糸で計算する「潮の予測機」を、方眼紙に描いた製図のような Canvas 2D の動く図にしてください。
・紙：クリーム色 #f5efdc に薄い緑の方眼。線は紺 #1b2a45。黄土色の歯車、白い滑車。赤 #cf2a1b は糸とピンだけに使う。
・輪は5つ。振れ（m）と速さ（1時間の角度）は、0.576・28.984／0.370・15.041／0.137・30／0.230・13.943／0.122・28.440。各輪の中心からずらしたピンが、溝のある横木を上下させ、その動きだけが棒で滑車に伝わる。
・滑車は下・上・下・上・下の順に横へ並べ、中心の間をちょうど滑車の直径にする（間の糸がまっすぐ立つ）。赤い糸は、左上に固定した点から、滑車の下・上・下…を順にぬい、最後は右上の小さな滑車を通って、紙の右端のペンにつながる。
・糸の長さは変わらないので、ペンの高さ＝基準＋2×（5つの滑車の動きの合計）。この式で計算し、別々のアニメーションにしない。
・紙は左へ流れ、1日＝2秒。青い線で潮の高さを描き、線の下に細い縦線を並べて海に見せる。満潮のたびに赤い印と「満潮 ○時」を付ける。はじめから約10日ぶんの線を描いておく。
・月の輪（28.984）と太陽の輪（30）の角度の差から、「そろう。大潮」「ずれる。小潮」を切り替える。
・「5つ全部／月だけ／月と太陽」のボタンで、使わない輪の振れをなめらかに0へ。スマホの幅では、機械を上、紙を下に置く。`,
  code:`const d = wheels.map(w => w.amp * Math.cos((w.speed * hour - w.phase) * RAD) * scale);
// 糸の長さは一定。滑車が d 動くと、両側で 2d の糸を取る → 端のペンが 2d 上がる
const penY = baseY - 2 * d.reduce((a, b) => a + b, 0);
ctx.moveTo(x0, anchorY);
d.forEach((v, i) => {                                  // 下・上・下…と、交互にぬう
  const up = i % 2, y = up ? topY - v : bottomY + v;
  ctx.arc(x0 + r * (1 + 2 * i), y, r, Math.PI, 0, !up);
});` });

/* ---------- 5. 姿勢の球（3D・展示室） ---------- 左右：球は部屋に対して傾かない。前後：帯が逆向きに伝えるので、機首を上げると水平線は下がる */
items.push({ grp:2, name:'飛行機の姿勢の球：どちらが傾いたのか', en:'Attitude Ball, Two Points of View', h:440, wide:true, tags:['3D', '視点', '姿勢', '飛行機'],
  desc:'胴を輪切りにした白い機体の中に、空と地面をぬり分けた球が入っています。球は、高速で回るこまにつながっているので、機体が<b>左右に傾いても、いっしょに傾きません</b>。前後の傾きは、しくみで<b>わざと逆向きに伝えます</b>。機首を上げると水平の線が下がり、空が広く見えるので、窓の外の景色と同じ向きに読めます。途中で見る場所を操縦席へ移すと、同じ動きなのに、今度は球と部屋のほうが傾いて見えます。「何を止めて、何を動かして見せるか」は、地図の回転を考える時の手がかりになります。',
  init:(el) => { let st; const stop = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600; S.sun.shadow.mapSize.set(1024, 1024); S.sun.shadow.radius = 9;
    const white = S.mat('#f3f0e8', .62), grey = S.mat('#c9c5ba', .8), orange = S.mat('#f0601a', .42), brass = S.mat('#c8973f', .3, .9), dark = S.mat('#2b3236', .6), wall = new T.Color('#aebfbb'); S.scene.background = wall;
    // 部屋：床・奥の壁・本物の地平の高さに引いた青い線・四角い窓
    const room = S.group(), FL = -3.1, fl = S.add(new T.PlaneGeometry(60, 40), S.mat('#93a6a2', .7), room); fl.rotation.x = -PI / 2; fl.position.set(0, FL, 0); const bw = S.add(new T.PlaneGeometry(60, 26), S.mat('#b4c5c1', .95), room); bw.position.set(0, 6, -11); const line = S.add(new T.PlaneGeometry(60, .1), new T.MeshBasicMaterial({ color:'#f7f2e4' }), room); line.position.set(0, 0, -10.96); const base = S.add(new T.PlaneGeometry(60, .35), S.mat('#7f918d', .9), room); base.position.set(0, FL + .17, -10.95);
    for (const x of [5.6, 10.6]){ const a = S.box3(3, 5.2, .3, S.mat('#8fa19d', .9), .02, room); a.position.set(x, 1.1, -10.9); const b = S.add(new T.PlaneGeometry(2.6, 4.8), new T.MeshBasicMaterial({ color:'#f7fafb' }), room); b.position.set(x, 1.1, -10.74); for (const [p, q, X, Y] of [[.1, 4.8, 0, 0], [2.6, .1, 0, .6]]){ const m = S.add(new T.PlaneGeometry(p, q), S.mat('#8fa19d', .9), room); m.position.set(x + X, 1.1 + Y, -10.72); } }
    // 機体（K）：後ろから見た、輪切りの胴。翼・エンジン
    const K = S.group(), R0 = 1.2, R1 = 1.52, SP = nar ? 2.75 : 3.5; K.rotation.order = 'YXZ';
    const pr = [[R1, 0], [R1 + .02, .4], [R1, 1.4], [R1 - .1, 2.6], [1.15, 3.8], [.62, 4.7], [.2, 5.1], [0, 5.16]], hull = new T.LatheGeometry(new T.SplineCurve(pr.map(p => new T.Vector2(...p))).getPoints(48), 72); hull.rotateX(-PI / 2); S.add(hull, white, K);
    const shape = new T.Shape(); shape.absarc(0, 0, R1, 0, TAU); const hole = new T.Path(); hole.absarc(0, 0, R0, 0, TAU, true); shape.holes.push(hole); const rim = S.add(new T.ExtrudeGeometry(shape, { depth:.1, bevelEnabled:true, bevelSize:.025, bevelThickness:.025, bevelSegments:3, curveSegments:72 }), white, K); rim.position.z = -.05;
    const cup = new T.Mesh(new T.CylinderGeometry(R0, R0, 1.7, 64, 1, true), new T.MeshStandardMaterial({ color:'#6f7678', roughness:.9, side:T.BackSide })); cup.rotation.x = PI / 2; cup.position.z = -.85; K.add(cup); const back = S.add(new T.CircleGeometry(R0, 48), S.mat('#545b5e', .95), K); back.position.z = -1.65;
    for (const s of [-1, 1]){ const sh = new T.Shape(); [[1.3, -.75], [SP, -1.75], [SP, -2.35], [1.3, -2.75]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); const wg = new T.ExtrudeGeometry(sh, { depth:.07, bevelEnabled:true, bevelSize:.05, bevelThickness:.045, bevelSegments:4 }); wg.rotateX(PI / 2); if (s < 0) wg.scale(-1, 1, 1); const m = S.add(wg, new T.MeshStandardMaterial({ color:'#f3f0e8', roughness:.62, side:T.DoubleSide }), K); m.position.y = -.25; m.rotation.z = s * .06;
      const e = S.cyl(.27, 1.1, white, 36, K, .2); e.rotation.x = PI / 2; e.position.set(s * SP * .66, -.45, -1.75); const f = S.cyl(.17, .06, dark, 30, K); f.rotation.x = PI / 2; f.position.set(s * SP * .66, -.45, -1.19); const tp = S.box3(.05, .12, .62, orange, .02, K); tp.position.set(s * (SP + .03), -.25 + SP * .058, -2.05); }
    // ふちの角度目もり（10・20・30・45・60度）と、機体の印
    for (const a of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]){ const big = a % 30 === 0, m = S.box3(big ? .05 : .03, big ? .2 : .13, .03, dark, .005, K), q = (90 - a) * RAD, r = R0 + (big ? .14 : .11); m.position.set(Math.cos(q) * r, Math.sin(q) * r, .085); m.rotation.z = -a * RAD; }
    // 機体の印：球の前にかぶせたガラスに描いてある。短い2本の翼と、中央の点
    const mk = new T.MeshStandardMaterial({ color:'#f0601a', roughness:.5, emissive:'#f0601a', emissiveIntensity:.25 }); for (const s of [-1, 1]){ const b = S.box3(.4, .07, .03, mk, .012, K); b.position.set(s * .44, 0, 1.03); const c = S.box3(.07, .15, .03, mk, .012, K); c.position.set(s * .275, -.05, 1.03); } const dot = S.add(new T.SphereGeometry(.05, 20, 14), mk, K); dot.position.z = 1.08;
    const dome = new T.Mesh(new T.SphereGeometry(1.195, 48, 24, 0, TAU, 0, PI / 2), new T.MeshStandardMaterial({ color:'#ffffff', roughness:.12, transparent:true, opacity:.07, depthWrite:false })); dome.rotation.x = PI / 2; K.add(dome);
    // 外の枠（ロールの軸で機体に付き、ピッチだけ機体といっしょに動く）
    const Gm = S.group(), yo = S.add(new T.TorusGeometry(1.115, .035, 12, 48, PI), brass, Gm); yo.rotation.x = -PI / 2; for (const s of [-1, 1]){ const p = S.cyl(.05, .14, brass, 20, Gm); p.rotation.z = PI / 2; p.position.x = s * 1.08; } const pin = S.cyl(.06, .5, brass, 20, Gm); pin.rotation.x = PI / 2; pin.position.z = -1.36;
    // 球：緯度の線が10度ごと
    const tx = sprite(2048, 1024, 1, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#1f5c8c'); g.addColorStop(1, '#5aa3cc'); c.fillStyle = g; c.fillRect(0, 0, 2048, 512); const b = c.createLinearGradient(0, 512, 0, 1024); b.addColorStop(0, '#a8622f'); b.addColorStop(1, '#5b2f15'); c.fillStyle = b; c.fillRect(0, 512, 2048, 512); c.fillStyle = '#fffaf0'; c.fillRect(0, 505, 2048, 14);
      for (let k = 0; k < 24; k++){ const x = k / 24 * 2048; c.fillStyle = 'rgba(255,250,240,.35)'; c.fillRect(x - 1.5, 512 + 40, 3, 300); }
      c.textAlign = 'center'; c.textBaseline = 'middle'; for (const X of [512, 1536]) for (let d = 10; d <= 40; d += 10) for (const s of [-1, 1]){ const y = 512 + s * d / 180 * 1024, l = d % 20 ? 46 : 84; c.fillStyle = '#fffaf0'; c.fillRect(X - l, y - 3, l * 2, 6); if (!(d % 20)){ c.font = '800 34px sans-serif'; c.fillText(d, X - l - 32, y + 1); c.fillText(d, X + l + 32, y + 1); } } for (const X of [512, 1536]) for (let d = 5; d < 40; d += 10) for (const s of [-1, 1]){ c.fillStyle = 'rgba(255,250,240,.8)'; c.fillRect(X - 18, 512 + s * d / 180 * 1024 - 2, 36, 4); } });
    const bt = new T.CanvasTexture(tx); bt.colorSpace = T.SRGBColorSpace; bt.anisotropy = 8; const ball = S.add(new T.SphereGeometry(1.04, 72, 48), new T.MeshPhysicalMaterial({ map:bt, roughness:.42, clearcoat:.5, clearcoatRoughness:.25 })); ball.rotation.y = 0;
    bake(T, K, [dome]); bake(T, room); bake(T, Gm); room.traverse(m => { m.castShadow = false; });
    // 同じ操縦を2回。1回目は部屋から、2回目は操縦席から
    const HALF = 8, mv = (u) => [track([[0, 14], [1.6, 42], [2.5, 42], [4.7, -36], [5.7, -36], [7.2, 4], [8, 14]], u, ease.inOutSine), track([[0, 2], [2, -3], [4, 13], [5.6, 6], [7, -8], [8, 2]], u, ease.inOutSine)];
    const D = 9.2, cr = nar ? [1.7, .95, 9] : [2.1, 1.0, 8.9], room0 = new T.Vector3(...cr), q0 = new T.Quaternion(), q1 = new T.Quaternion(), m4 = new T.Matrix4(), tg = new T.Vector3(0, nar ? .25 : -.02, -.3), up = new T.Vector3(0, 1, 0), p1 = new T.Vector3(), o = new T.Vector3(); let b = 0, roll = 0, pit = 0;
    S.sim = (dt, t) => { const u = mod(t, HALF * 2), auto = u > HALF - .3 && u < HALF * 2 - 1.3 ? 1 : 0; b = clamp(b + Math.sign((st && st.v ? st.v - 1 : auto) - b) * dt / 1.25); if (!st || !st.v){ if (Math.abs(b - auto) < .001) b = auto; } };
    S.frame = (dt, t) => { [roll, pit] = mv(mod(t, HALF)); K.rotation.set(pit * RAD, 0, -roll * RAD); Gm.rotation.set(pit * RAD, 0, 0); ball.rotation.x = 2 * pit * RAD;      // 機体に対して、機体と同じ角度だけ逆向きに（部屋に対しては2倍）
      const e = ease.inOutCubic(clamp(b)); K.updateMatrixWorld(); m4.lookAt(room0, tg, up); q0.setFromRotationMatrix(m4); p1.set(0, nar ? .22 : 0, D).applyQuaternion(K.quaternion); q1.copy(K.quaternion); S.cam.position.copy(room0).lerp(p1, e); if (e > 0 && e < 1) S.cam.position.setLength(lerp(room0.length(), p1.length(), e)); S.cam.quaternion.copy(q0).slerp(q1, e); };
    S.after = (g, pw) => { const k = pw / w, e = b > .5; g.save(); g.scale(k, k); g.fillStyle = '#22292c'; g.textBaseline = 'alphabetic'; const x = nar ? 14 : 24, say = b > .02 && b < .98 ? '見る場所を移す' : e ? '操縦席から：傾くのは球と部屋' : '部屋から：傾くのは機体'; fitF(g, say, nar ? 17 : 21, w - 66); g.fillText(say, x, nar ? 32 : 40); g.font = `700 14px ${FONT}`; const a = Math.round(Math.abs(roll)), c = Math.round(Math.abs(pit)); g.fillText(a < 1 ? '左右は水平' : (roll > 0 ? '右' : '左') + `に ${a}°`, x, nar ? 56 : 66); g.fillText(c < 3 ? '前後はほぼ水平' : pit > 0 ? `機首上げ ${c}°：${nar ? '' : '線が下がり、'}空が増える` : `機首下げ ${c}°：${nar ? '' : '線が上がり、'}地面が増える`, x, nar ? 77 : 88); g.restore(); };
  }, { fov:25, orbit:false, env:.62, sun:1.9, sunAt:[-4.5, 8, 6], shadow:6, fit:1.0, still:2.4, cls:'mx-s-meter-ball', label:'輪切りの白い飛行機の胴に、空と地面をぬり分けた球が入っている。機体が左右に傾いても球は傾かず、機首を上げると水平の線が下がって空が増える。操縦席の視点では、球と部屋が傾いて見える' }); st = MX.panel(el, [['v', '見る場所', ['自動で移る', '部屋から', '操縦席から']]]); return stop; },
  recipe:[['傾き', '左右は 右42° → 左36°、前後は −8〜13°。1回の操縦が 8秒'], ['見る場所', '1.25秒で部屋から操縦席へ移る。その間も機体は動き続ける'], ['球の左右', '部屋に対して回さない（機体から見ると、傾きと逆に回る）'], ['球の前後', '機体に対して、機体と同じ角度だけ逆向き。部屋に対しては、機体の2倍（上に13°なら26°）'], ['ふちの目もり', '左右に 10・20・30・45・60°'], ['色', '部屋 #b4c5c1・白い機体・空 #5aa3cc・土 #a8622f・印 #f0601a']],
  reduce:'機体が右に大きく傾いた、部屋からの1枚で止めます。',
  prompt:`飛行機の「姿勢指示器」のしくみを、three.js の3Dの展示模型として作ってください。伝えたいこと：「左右に傾いているのは球ではなく機体。どこから見るかで、傾いて見える物が変わる」。
・淡い青緑 #b4c5c1 の展示室。奥の壁に、目の高さの白い線を1本（本物の地平線の役）。床・窓・やわらかい影。
・主役は、胴を輪切りにして後ろから見た白い機体。胴の丸い口の中に、直径いっぱいの球。球は上半分が空色 #5aa3cc、下半分が土色 #a8622f、境目に白い水平線、10度ごとに短い線と数字。口のふちに 10・20・30・45・60度の目もり。球の前にかぶせた透明なガラスに、オレンジ #f0601a の短い印（左右の翼は、球の半分までのまっすぐな棒。中央に点。機体に固定）。左右に翼とエンジン。
・動き：機体のグループだけを、左右（ロール）と前後（ピッチ）に回す。右に42度 → 少し止まる → 左に36度 → 戻る、を8秒で。球は左右には一切回さない。前後は、機体の角度の2倍を、機首が上がる向きに球へかける（＝機体から見ると同じ角度だけ逆向き）。こうすると、機首を上げた時に水平線が印より下がり、空が広く見える。本物も、こまの動きを帯や歯車で逆向きに伝えている。球を後ろから支えるしんちゅうの枠は、前後の傾きだけ機体に合わせる。
・見せ場：1回目の操縦は部屋に固定したカメラ、2回目は機体に固定したカメラ（機体の回転をそのままカメラの回転にする）。間は1.25秒かけて、位置と向きの両方をなめらかに移す。操縦席の視点では、印とふちが止まり、球と部屋全体が反対に傾く。
・左上に「部屋から：傾くのは機体」「操縦席から：傾くのは球と部屋」と、いまの角度、「機首上げ 13°：線が下がり、空が増える」。言葉は、カメラがどちらにあるかで切り替える。
・ボタンで「自動で移る／部屋から／操縦席から」を選べる。スマホの幅では翼を短くして、球を大きく見せる。`,
  code:`plane.rotation.set(pitch, 0, -roll);        // 動かすのは機体だけ
ball.rotation.set(2 * pitch, 0, 0);         // 左右は回さない。前後は逆向きに伝える（機首上げで空が増える）
seat.set(0, 0, 9.2).applyQuaternion(plane.quaternion);
camera.position.copy(roomView).lerp(seat, k);                 // k：0=部屋、1=操縦席
camera.quaternion.copy(roomLook).slerp(plane.quaternion, k);  // 機体と同じ回転にすると、球が回って見える` });

/* ---------- 6. 気圧計（写実の2D） ---------- 引っかかる針は、ばね＋かわいたまさつ。たたくと、まさつが一瞬だけ消える */
items.push({ grp:2, name:'気圧計：たたくと針が飛んで追いつく', en:'Tapping an Aneroid Barometer', h:470, wide:true, tags:['2D', 'まさつ', '針', '触れる'],
  desc:'あらしが近づくと気圧が下がり、中の金属の箱はなめらかにふくらみます。ところが、文字盤の青い針は<b>細かなまさつで引っかかり、遅れます</b>。ガラスを軽くたたくと、まさつが一瞬だけ外れて針が飛び、行き過ぎて、ゆれながら本当の値で止まります。赤い三角が本当の気圧、金色の針がたたく前の位置です。文字盤か、下のボタンを押してたたけます。「ためて、きっかけで一気に動く」針は、更新を知らせる場面に使えます。',
  init:(el) => { let tapNow = null; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, R = nar ? w * .43 : h * .455, cx = nar ? w / 2 : w * .315, cy = nar ? R + 62 : h * .5, ang = (p) => (-90 + (p - 1000) * 3.3) * RAD, Q = nar ? { x:12, y:cy + R + 20, w:w - 24, h:h - cy - R - 32 } : { x:w * .615, y:h * .36, w:w * .355, h:h * .54 };
    const pol = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
    // 壁紙と窓の光。晴れとあらしの2枚を重ねて、気圧で混ぜる
    const WIN = nar ? [w * .05, 0, w * .9, h * .62] : [w * .06, -h * .1, w * .52, h * 1.12];
    const wall = (storm) => sprite(w, h, dpr, (c) => { c.fillStyle = storm ? '#4a2224' : '#7a3330'; c.fillRect(0, 0, w, h); const u = 52; for (let j = -1; j < h / u + 1; j++) for (let i = -1; i < w / u + 1; i++){ const x = (i + (j % 2 ? .5 : 0)) * u, y = j * u; c.save(); c.translate(x, y); c.fillStyle = storm ? 'rgba(20,6,10,.32)' : 'rgba(60,16,18,.34)'; c.beginPath(); for (let k = 0; k < 4; k++){ c.rotate(PI / 2); c.moveTo(0, 0); c.bezierCurveTo(9, -5, 9, -17, 0, -22); c.bezierCurveTo(-9, -17, -9, -5, 0, 0); } c.fill(); c.fillStyle = storm ? 'rgba(190,140,100,.14)' : 'rgba(236,180,120,.24)'; c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill(); c.restore(); }
      const [X, Y, W, H] = WIN; c.save(); c.transform(1, .1, -.22, 1, h * .1, 0); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++){ const l = c.createLinearGradient(X, Y, X + W, Y + H); l.addColorStop(0, storm ? 'rgba(150,170,185,.16)' : 'rgba(255,214,150,.42)'); l.addColorStop(1, storm ? 'rgba(150,170,185,.07)' : 'rgba(255,200,130,.2)'); c.fillStyle = l; c.fillRect(X + i * W / 2 + 7, Y + j * H / 3 + 7, W / 2 - 14, H / 3 - 14); } c.restore();
      const v = c.createRadialGradient(cx, cy, R, cx, cy, w * .8); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,0,4,.45)'); c.fillStyle = v; c.fillRect(0, 0, w, h); }), W0 = wall(false), W1 = wall(true);
    const metal = (c, r, stops) => { const q = c.createConicGradient(-PI * .75, 0, 0); stops.forEach(([a, b]) => q.addColorStop(a, b)); c.fillStyle = q; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }, BR = [[0, '#fff0c0'], [.12, '#d9a548'], [.3, '#8b5a1d'], [.42, '#c98f38'], [.5, '#f0cf7c'], [.62, '#a26c26'], [.8, '#6d4315'], [.92, '#d39c40'], [1, '#fff0c0']];
    const SZ = R * 1.16, body = sprite(SZ * 2, SZ * 2, dpr, (c) => { c.translate(SZ, SZ); c.shadowColor = 'rgba(10,0,2,.6)'; c.shadowBlur = R * .12; c.shadowOffsetX = R * .035; c.shadowOffsetY = R * .07; metal(c, R, BR); c.shadowColor = 'transparent'; metal(c, R * .955, BR.map(([a, b]) => [mod(a + .5, 1.0001), b]).sort((a, b) => a[0] - b[0])); metal(c, R * .925, BR);
      const r0 = R * .895, l = c.createRadialGradient(-R * .3, -R * .35, R * .2, 0, 0, r0); l.addColorStop(0, '#fffdf4'); l.addColorStop(1, '#e8e0cb'); c.fillStyle = l; c.beginPath(); c.arc(0, 0, r0, 0, TAU); c.fill();
      c.strokeStyle = '#20222a'; c.fillStyle = '#20222a'; for (let p = 960; p <= 1040; p++){ const a = ang(p), T = p % 10 === 0, F = p % 5 === 0; c.lineWidth = T ? 2 : 1; c.beginPath(); c.moveTo(...pol(R * .85, a)); c.lineTo(...pol(R * (T ? .785 : F ? .805 : .825), a)); c.stroke(); } c.lineWidth = 1; c.beginPath(); c.arc(0, 0, R * .85, ang(960), ang(1040)); c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle'; const put = (s, r, a, f) => { c.save(); c.rotate(a + PI / 2); c.font = f; c.fillText(s, 0, -r); c.restore(); }; for (let p = 960; p <= 1040; p += 10) put(p % 100 === 0 ? p : String(p).slice(-3).replace(/^0/, ''), R * .725, ang(p), `700 ${Math.max(12, R * .066)}px Georgia, serif`);
      const word = (s, p, k) => { const f = Math.max(12, R * .07), st = f * 1.12 / (R * .6), n = [...s]; n.forEach((ch, i) => put(ch, R * .6, ang(p) + (i - (n.length - 1) / 2) * st, `800 ${f}px ${FONT}`)); }; word('あらし', 966); word('雨', 983); word('変わりやすい', 1000); word('晴れ', 1017); word('よく晴れ', 1034); c.font = `700 ${Math.max(12, R * .058)}px ${FONT}`; c.fillText('hPa', 0, R * .72);
      // 中を見せる丸い窓：板・箱・ばね
      metal(c, R * .505, BR); const q = c.createLinearGradient(-R * .4, -R * .4, R * .4, R * .4); q.addColorStop(0, '#d8b66c'); q.addColorStop(.5, '#a67c36'); q.addColorStop(1, '#6e4d1d'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, R * .475, 0, TAU); c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(255,240,190,.09)'; for (let i = -60; i < 60; i++){ c.lineWidth = .8; c.beginPath(); c.moveTo(-R, i * 4); c.lineTo(R, i * 4 + 30); c.stroke(); }
      for (const [k, a, b] of [[.27, '#f7f8f6', '#6d7478'], [.235, '#7b8286', '#eef0ee'], [.2, '#f7f8f6', '#777e82'], [.165, '#7b8286', '#eef0ee'], [.13, '#fbfbf8', '#838a8d'], [.09, '#8a9195', '#f3f4f1'], [.05, '#fbfbf8', '#90979a']]){ const l2 = c.createLinearGradient(-R * k, -R * k + R * .12, R * k, R * k + R * .12); l2.addColorStop(0, a); l2.addColorStop(1, b); c.fillStyle = l2; c.beginPath(); c.arc(0, R * .13, R * k, 0, TAU); c.fill(); }
      for (const [x, y] of [[-.36, -.12], [.36, -.12], [-.2, .38], [.2, .38]]){ metal(c, 0, BR); c.save(); c.translate(x * R, y * R); metal(c, R * .036, [[0, '#fff'], [.5, '#64686b'], [1, '#fff']]); c.strokeStyle = '#33373a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-R * .022, R * .012); c.lineTo(R * .022, -R * .012); c.stroke(); c.restore(); } c.restore();
      const e = c.createRadialGradient(0, 0, R * .8, 0, 0, R * .9); e.addColorStop(0, 'rgba(60,40,10,0)'); e.addColorStop(1, 'rgba(60,40,10,.32)'); c.fillStyle = e; c.beginPath(); c.arc(0, 0, r0, 0, TAU); c.fill(); const e2 = c.createRadialGradient(0, 0, R * .36, 0, 0, R * .476); e2.addColorStop(0, 'rgba(30,14,0,0)'); e2.addColorStop(1, 'rgba(30,14,0,.55)'); c.fillStyle = e2; c.beginPath(); c.arc(0, 0, R * .476, 0, TAU); c.fill(); });
    const hub = sprite(R * .1, R * .1, dpr, (c) => { c.translate(R * .05, R * .05); metal(c, R * .045, BR); });
    const glass = sprite(R * 2, R * 2, dpr, (c) => { c.translate(R, R); c.beginPath(); c.arc(0, 0, R * .895, 0, TAU); c.clip(); const l = c.createLinearGradient(-R * .7, -R * .8, R * .1, R * .2); l.addColorStop(0, 'rgba(255,255,255,.34)'); l.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = l; c.beginPath(); c.moveTo(-R, -R); c.lineTo(R * .35, -R); c.bezierCurveTo(-R * .1, -R * .4, -R * .5, -R * .05, -R, R * .3); c.fill(); });
    const hand = (col, hi, long, tail) => sprite(R * 2, R * .3, dpr, (c) => { c.translate(R, R * .15); const f = (o) => { c.beginPath(); c.moveTo(R * long, o); c.lineTo(R * .5, R * .016 + o); c.lineTo(R * .06, R * .024 + o); c.arc(0, o, R * .052, .4, PI - .4); c.lineTo(-R * tail, R * .02 + o); c.arc(-R * tail - R * .04, o, R * .046, .5, TAU - .5); c.lineTo(-R * .06, -R * .02 + o); c.arc(0, o, R * .052, PI + .4, -.4); c.lineTo(R * .06, -R * .024 + o); c.lineTo(R * .5, -R * .016 + o); c.closePath(); }; const l = c.createLinearGradient(0, -R * .05, 0, R * .05); l.addColorStop(0, hi); l.addColorStop(.5, col); l.addColorStop(1, '#0b1020'); c.fillStyle = l; f(0); c.fill(); }), needle = hand('#1d3f86', '#7fa6e6', .79, .22), gold = hand('#c58f2e', '#fff0b8', .74, .1), shadow = sprite(R * 2, R * .3, dpr, (c) => { c.translate(R, R * .15); c.fillStyle = 'rgba(40,20,0,.32)'; c.beginPath(); c.moveTo(R * .79, 0); c.lineTo(R * .06, R * .028); c.arc(0, 0, R * .055, .5, PI - .5); c.lineTo(-R * .24, R * .02); c.arc(-R * .26, 0, R * .046, 0, TAU); c.lineTo(-R * .06, -R * .02); c.lineTo(R * .06, -R * .028); c.closePath(); c.fill(); });
    // 気圧の変わり方（26秒で、あらしが来て去る）
    const LOOP = 26, pr = (t) => track([[0, 1014], [6, 992], [12, 968], [13.6, 968], [19, 992], [24.6, 1014], [26, 1014]], mod(t + 1.6, LOOP), (k) => lerp(k, ease.inOutSine(k), .5)), w0 = TAU * 1.9, HOLD = 11;
    let x = 1018, v = 0, fr = 1, last = 99, old = 1018, sh = 0, hit = S.ptr.hit, wait = 0, rings = [], mine = 0;
    const tap = (px, py) => { last = 0; old = x; fr = 0; sh = 1; rings.push({ x:px ?? cx + R * .34, y:py ?? cy - R * .3, a:0 }); }; tapNow = () => { mine = 8; tap(); };
    S.sim = (dt, t) => { const p = pr(t); if (S.ptr.hit !== hit){ hit = S.ptr.hit; if (Math.hypot(S.ptr.px - cx, S.ptr.py - cy) < R){ mine = 8; tap(S.ptr.px, S.ptr.py); } } mine = Math.max(0, mine - dt); wait = Math.abs(p - x) > 9 && Math.abs(v) < .5 ? wait + dt : 0; last += dt; if (!mine && wait > .15 && last > 2) tap(); fr = last < 1.7 ? .01 : clamp(fr + dt * 3);
      for (let i = 0; i < 6; i++){ const H = dt / 6, f = w0 * w0 * (p - x), lim = w0 * w0 * HOLD * fr; if (Math.abs(v) < .6 && Math.abs(f) < lim) v = 0; else { v += (f - 2 * .1 * w0 * v) * H; const k = w0 * w0 * .5 * fr * H; v = Math.abs(v) < k ? 0 : v - Math.sign(v) * k; } x += v * H; }
      sh = damp(sh, 0, 7, dt); rings.forEach(r => r.a += dt); rings = rings.filter(r => r.a < .7); };
    const rain = [...Array(70)].map((_, i) => { const r = rng(i + 3); return [r(), r(), .6 + r() * .7]; });
    S.frame = (dt, t) => { const p = pr(t), storm = sm(1002, 976, p); if (storm < .995) g.drawImage(W0, 0, 0, w, h); if (storm > .005){ g.globalAlpha = storm; g.drawImage(W1, 0, 0, w, h); } g.globalAlpha = 1;
      if (storm > .3){ const [X, Y, W, H] = WIN; g.save(); g.transform(1, .1, -.22, 1, h * .1, 0); g.beginPath(); g.rect(X, Y, W, H); g.clip(); g.strokeStyle = `rgba(200,215,225,${.2 * sm(.3, .8, storm)})`; g.lineWidth = 1.4; g.beginPath(); for (const [a, b, k] of rain){ const y = mod(b + t * k * .55, 1.1) * H + Y; g.moveTo(X + a * W, y); g.lineTo(X + a * W - 3, y + 16 * k); } g.stroke(); g.restore(); }
      const ox = Math.sin(t * 74) * sh * 2.2, oy = Math.cos(t * 61) * sh * 1.6; g.save(); g.translate(cx + ox, cy + oy); g.drawImage(body, -SZ, -SZ, SZ * 2, SZ * 2);
      // 窓の中：箱の上のてこ → くさり → 針の軸
      const la = (-14 - (p - 1000) * .32) * RAD, L0 = [-R * .3, R * .13], tip = [L0[0] + Math.cos(la) * R * .56, L0[1] + Math.sin(la) * R * .56]; g.lineCap = 'round'; g.strokeStyle = 'rgba(30,14,0,.4)'; g.lineWidth = R * .05; g.beginPath(); g.moveTo(L0[0] + 3, L0[1] + 5); g.lineTo(tip[0] + 3, tip[1] + 5); g.stroke(); g.strokeStyle = '#4f565a'; g.lineWidth = R * .05; g.beginPath(); g.moveTo(...L0); g.lineTo(...tip); g.stroke(); g.strokeStyle = '#dfe4e4'; g.lineWidth = R * .018; g.beginPath(); g.moveTo(L0[0], L0[1] - R * .01); g.lineTo(tip[0], tip[1] - R * .01); g.stroke();
      g.strokeStyle = '#2d2417'; g.lineWidth = 2.4; g.setLineDash([3, 2.4]); g.beginPath(); g.moveTo(...tip); g.lineTo(R * .05, -R * .035); g.stroke(); g.setLineDash([]);
      // 本当の気圧（赤い三角）
      const ta = ang(p); g.save(); g.rotate(ta); g.fillStyle = '#d3301c'; g.strokeStyle = '#fff6e4'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(R * .835, 0); g.lineTo(R * .925, -R * .042); g.lineTo(R * .925, R * .042); g.closePath(); g.fill(); g.stroke(); g.restore();
      // 針の遅れを、うすい赤の弧で
      const a0 = ang(x), d = p - x; if (Math.abs(d) > .4){ g.strokeStyle = 'rgba(211,48,28,.5)'; g.lineWidth = R * .05; g.lineCap = 'butt'; g.beginPath(); g.arc(0, 0, R * .872, Math.min(a0, ta), Math.max(a0, ta)); g.stroke(); }
      const H = R * .15; for (const [im, a, o, al] of [[shadow, ang(old), 3, .6], [gold, ang(old), 0, 1], [shadow, a0, 7, 1], [needle, a0, 0, 1]]){ g.save(); g.translate(o * .6, o); g.rotate(a); g.globalAlpha = al; g.drawImage(im, -R, -H, R * 2, H * 2); g.restore(); } g.globalAlpha = 1; g.drawImage(hub, -R * .05, -R * .05, R * .1, R * .1); g.drawImage(glass, -R, -R, R * 2, R * 2); g.restore();
      for (const r of rings) for (const k of [0, .1]){ const a = r.a - k; if (a < 0) continue; g.strokeStyle = `rgba(255,255,255,${.85 * (1 - a / .7)})`; g.lineWidth = 3 * (1 - a / .7) + .5; g.beginPath(); g.arc(r.x, r.y, 6 + a * R * .7, 0, TAU); g.stroke(); }
      // 横から見た箱：なめらかにふくらむ（動きは大きく見せている）
      g.save(); g.fillStyle = 'rgba(12,0,2,.4)'; g.fillRect(Q.x + 5, Q.y + 7, Q.w, Q.h); g.fillStyle = '#f3ead4'; g.fillRect(Q.x, Q.y, Q.w, Q.h); g.strokeStyle = '#b98a3c'; g.lineWidth = 5; g.strokeRect(Q.x + 2.5, Q.y + 2.5, Q.w - 5, Q.h - 5); g.beginPath(); g.rect(Q.x + 5, Q.y + 5, Q.w - 10, Q.h - 10); g.clip();
      const by = Q.y + Q.h - (nar ? 22 : 30), bx = Q.x + Q.w * .3, bw = Q.w * (nar ? .2 : .22), th = lerp(Q.h * .2, Q.h * .335, inv(1012, 970, p)), n = 5; g.fillStyle = '#7b5a28'; g.fillRect(Q.x, by, Q.w, 60);
      const side = (s) => [...Array(n + 1)].map((_, i) => { const u = i / n; return [bx + s * bw * (1 - .04 * (i % 2)), by - 4 - u * th]; }), l = g.createLinearGradient(bx - bw, 0, bx + bw, 0); l.addColorStop(0, '#7d8589'); l.addColorStop(.3, '#f6f8f7'); l.addColorStop(.7, '#aab1b4'); l.addColorStop(1, '#5c6468'); g.fillStyle = l; g.strokeStyle = '#30373b'; g.lineWidth = 1.6; g.beginPath(); const A = side(-1), B = side(1).reverse(), bulge = th * .06; g.moveTo(...A[0]); for (let i = 1; i <= n; i++){ const m = [(A[i][0] - 5), (A[i][1] + A[i - 1][1]) / 2]; g.quadraticCurveTo(m[0] - 3, m[1], ...A[i]); } g.quadraticCurveTo(bx, by - 4 - th - bulge * 2, ...B[0]); for (let i = 1; i <= n; i++){ const m = [(B[i][0] + 5), (B[i][1] + B[i - 1][1]) / 2]; g.quadraticCurveTo(m[0] + 3, m[1], ...B[i]); } g.closePath(); g.fill(); g.stroke(); g.strokeStyle = 'rgba(48,55,59,.45)'; g.lineWidth = 1; for (let i = 1; i < n; i++){ g.beginPath(); g.moveTo(A[i][0], A[i][1]); g.quadraticCurveTo(bx, A[i][1] - bulge * i / n * 2, side(1)[i][0], A[i][1]); g.stroke(); }
      const ty = by - 4 - th - bulge - 7, fx = Q.x + Q.w * .07, fy = by - Q.h * .315, sl = (ty - fy) / (bx - fx), ex = Q.x + Q.w * .8, ey = fy + sl * (ex - fx); g.fillStyle = '#8b6428'; g.fillRect(fx - 5, fy, 10, by - fy); g.lineCap = 'round'; g.strokeStyle = '#30373b'; g.lineWidth = 8; g.beginPath(); g.moveTo(fx, fy); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = '#c9d0d1'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#30373b'; g.beginPath(); g.arc(fx, fy, 5, 0, TAU); g.fill(); g.fillRect(bx - 3, ty, 6, 8); g.fillStyle = '#d3301c'; g.beginPath(); g.arc(ex, ey, 6, 0, TAU); g.fill();
      g.fillStyle = '#2b1c10'; g.font = `800 13px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(nar ? '横から見た箱：なめらかに動く' : '横から見た箱（動きは大きく見せています）', Q.x + 14, Q.y + 13); g.restore();
      const stuck = Math.abs(v) < .5, say = last < 1.9 ? 'たたくと、針が飛んで追いつく' : Math.abs(d) > 1 && d * (pr(t + .3) - pr(t)) < 0 ? '針は、少し行き過ぎて止まった' : Math.abs(d) > 1 ? (nar ? '' : '気圧は') + (d < 0 ? '下がったのに、針が動かない' : '上がったのに、針が動かない') : '針と気圧が合っている'; g.fillStyle = '#fff1dc'; g.textBaseline = 'alphabetic'; fitF(g, say, nar ? 16 : 20, nar ? w - 66 : Q.w); const X = nar ? 14 : Q.x, Y = nar ? 28 : Q.y - 62; g.fillText(say, X, Y); g.font = `700 14px ${FONT}`; g.fillText(`気圧 ${Math.round(p)} hPa　針 ${Math.round(x)} hPa`, X, Y + 24); };
  }, { cls:'mx-s-meter-baro', still:.62, label:'しんちゅうの丸い気圧計。気圧が下がっても針は引っかかって遅れ、ガラスをたたくと飛んで、ゆれながら本当の値で止まる' });
    const bar = document.createElement('div'); bar.className = 'mx-ctl mx-seg'; const b = document.createElement('button'); b.type = 'button'; b.textContent = 'ガラスをたたく'; b.onclick = () => tapNow && tapNow(); bar.append(b); el.append(bar); return stop; },
  recipe:[['針の動き', '1秒に1.9回ゆれるばね、減衰 0.1。たたいてから3回ほどゆれて止まる'], ['引っかかり', '本当の値との差が 11hPa になるまで動かない（飛ぶ所を見せるための誇張）。自動では 9hPa ずれたらたたく。たたくと1.7秒だけ、まさつが約0になる'], ['気圧', '1014 → 968 → 1014hPa を26秒で。目もりは1hPaが3.3度'], ['色', '壁紙 #7a3330・しんちゅう・針 #1d3f86・本当の値 #d3301c']],
  reduce:'たたいた直後の、針が飛んだ1枚で止めます。',
  prompt:`古い真ちゅうの気圧計を、写真のような質感の Canvas 2D で作ってください。見せ場は「引っかかっていた針が、ガラスをたたいた瞬間に飛ぶ」ところ。
・見た目：臙脂の花柄の壁紙 #7a3330 に窓の光。真ちゅうの厚い輪、白いほうろうの文字盤（960〜1040hPa、上が1000、1hPa＝3.3度、「あらし・雨・変わりやすい・晴れ・よく晴れ」）。中央の丸い窓から、銀色の波形の箱・てこ・くさりが見える。青い鋼の針、たたく前の位置を示す金の針、外側に本当の気圧を示す小さな赤い三角。
・気圧は26秒で 1014→968→1014。始まりは、下がり始めた所から。下がるほど部屋を暗い青みに寄せ、窓の光の中に雨の筋を流す。
・針の計算：本当の値に向かうばね（1秒に1.9回・減衰0.1）に、かわいたまさつを足す。差が11hPaより小さく、止まっている時は、まったく動かさない。
・たたく：1.7秒だけまさつをほぼ0にする。針は加速して20度以上行き過ぎ、3回ほどゆれて止まる。同時に、ガラスに白い輪が2つ広がり、本体が2pxほど、すぐ消えるふるえ方をする。
・差が9hPaたまると自動でたたく（針が約30度飛ぶ）。文字盤のクリックと「ガラスをたたく」ボタンでもたたける。
・となりに「横から見た箱」の図。気圧が下がると箱がふくらみ、てこの先が上がる。こちらは引っかからず、なめらかに動かして、針との違いを見せる。
・「気圧は下がったのに、針が動かない」「たたくと、針が飛んで追いつく」は、差と、たたいてからの時間から切り替える。スマホの幅では図を下に置く。`,
  code:`const pull = w0 * w0 * (pressure - needle);        // 本当の値へ引くばね
const hold = w0 * w0 * 11 * friction;               // まさつが耐えられる力
if (Math.abs(speed) < .6 && Math.abs(pull) < hold) speed = 0;   // 引っかかったまま
else speed += (pull - 2 * .1 * w0 * speed) * dt;    // 外れると、行き過ぎてゆれる
needle += speed * dt;
function tap() { friction = 0; sinceTap = 0; }       // たたくと、まさつが一瞬消える
friction = sinceTap < 1.7 ? .01 : Math.min(1, friction + dt * 3);` });

/* ---------- 7. 心電図（紙の帯） ---------- 1本の矢印の影を、3つの方向へまっすぐ落として波にする */
items.push({ name:'心電図：1本の矢印の影が、3本の波になる', en:'One Heart Vector, Three ECG Leads', h:470, wide:true, tags:['2D', '紙', '投影', '医療'],
  desc:'心臓が1回打つあいだに、電気の向きと強さは1本の矢印のように動き、3つの輪をえがきます。小さな輪のP（緑）、大きく速い輪のQRS（黒）、ゆっくりした輪のT（青）です。体に付ける3組の電極は、<b>この同じ矢印を、3つの方向から見ています</b>。矢印の先から3本の点線をまっすぐ落とすと、それぞれの紙に波が描かれます。3方向へ流れる紙の形がちがうのは、見る向きがちがうだけです。「1つの元から、いくつもの見え方が出る」ことを伝える図の手本になります。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, cx = w * .5, cy = nar ? 256 : h * .575, OFF = nar ? Math.min(84, w * .3) : 102, TOP = nar ? 46 : 0, u = OFF * .92, mm = u / 10, HP = OFF * 1.06, HM = OFF * .5, ink = '#26222a', red = '#c9261c', SLOW = 5, V = 25 * mm / SLOW, bg = '#e7a896';      // u：1mV の長さ。紙は1mV=10mm、25mm/秒（5倍ゆっくり）
    // 誘導の向き（下が+90度）：I は0度、II は60度、III は120度。紙は、その向きと直角に、外へ流れる
    const LD = [{ n:'I', a:0, f:-90 }, { n:'II', a:60, f:150 }, { n:'III', a:120, f:30 }].map(l => ({ ...l, x:Math.cos(l.a * RAD), y:Math.sin(l.a * RAD), fx:Math.cos(l.f * RAD), fy:Math.sin(l.f * RAD) }));
    // 心臓の矢印：ガウス形の山を足した見本用の形。[中心秒, 幅秒, 強さmV, 向き度]
    const W = [[.1, .024, .2, 62], [.14, .02, .1, 30], [.233, .0085, .17, 205], [.253, .012, .68, 8], [.271, .0125, .84, 66], [.292, .011, .44, 190], [.31, .010, .12, 262], [.53, .052, .36, 36], [.58, .038, .2, 58]], BEAT = .76, GRN = '#17714a', BLU = '#2458a6', hue = (q) => q < .19 ? GRN : q > .37 && q < .72 ? BLU : ink;
    const vec = (s) => { const q = mod(s, BEAT); let x = 0, y = 0; for (const [c, k, a, d] of W){ const e = a * Math.exp(-(((q - c) / k) ** 2) / 2); x += e * Math.cos(d * RAD); y += e * Math.sin(d * RAD); } return [x, y]; };
    const back = sprite(w, h, dpr, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); const r = rng(12); for (let i = 0; i < w * h / 60; i++){ c.fillStyle = r() < .5 ? 'rgba(255,240,225,.10)' : 'rgba(120,40,30,.05)'; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } });
    const LEN = Math.hypot(w, h) * .72, strip = sprite(LEN + 10 * mm, HP + HM, dpr, (c) => { c.fillStyle = '#fffaf2'; c.fillRect(0, 0, LEN + 10 * mm, HP + HM); for (const [k, col, lw] of [[1, 'rgba(226,120,108,.24)', .8], [5, 'rgba(214,92,82,.55)', 1]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let x = 0; x <= LEN + 10 * mm; x += mm * k){ c.moveTo(x, 0); c.lineTo(x, HP + HM); } for (let y = HM % (mm * k); y < HP + HM; y += mm * k){ c.moveTo(0, y); c.lineTo(LEN + 10 * mm, y); } c.stroke(); } });
    // 線は1拍ごとに同じ形がくり返すので、先に描いておき、ずらして見せる
    const VB = V * SLOW * BEAT, wave = LD.map(l => sprite(LEN + VB, HP + HM, dpr, (c) => { c.lineWidth = nar ? 2.4 : 3; c.lineJoin = 'round'; c.lineCap = 'round'; let was = null; for (let d = 0; d <= LEN + VB; d += .8){ const [a, b] = vec(-d / (V * SLOW)), y = HM + (a * l.x + b * l.y) * u, k = hue(mod(-d / (V * SLOW), BEAT)); if (k !== was){ if (was){ c.lineTo(d, y); c.stroke(); } c.strokeStyle = was = k; c.beginPath(); c.moveTo(d, y); } else c.lineTo(d, y); } c.stroke(); }));
    const dial = sprite(OFF * 3, OFF * 3, dpr, (c) => { c.translate(OFF * 1.5, OFF * 1.5); c.fillStyle = '#fff4e6'; c.beginPath(); c.arc(0, 0, OFF * .93, 0, TAU); c.fill(); c.save(); c.clip(); for (const l of LD){ c.strokeStyle = 'rgba(38,34,42,.2)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-l.x * OFF, -l.y * OFF); c.lineTo(l.x * OFF, l.y * OFF); c.stroke(); } c.restore(); c.lineJoin = 'round';
      for (const [a0, a1, col, fl, lw] of [[.19, .37, ink, 'rgba(38,34,42,.05)', 1.8], [.37, .74, BLU, 'rgba(36,88,166,.22)', 2], [.02, .19, GRN, 'rgba(23,113,74,.35)', 2]]){ c.beginPath(); for (let i = 0; i <= 400; i++){ const [a, b] = vec(lerp(a0, a1, i / 400)); c.lineTo(a * u, b * u); } c.fillStyle = fl; c.fill(); c.strokeStyle = col; c.globalAlpha = .75; c.lineWidth = lw; c.stroke(); c.globalAlpha = 1; }
      // 輪の名札（引き出し線つき）
      c.font = `900 ${nar ? 13 : 15}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [n, q, X, Y, col] of [['P', .11, -.3, .52, GRN], ['T', .545, .5, -.42, BLU], ['QRS', .3, -.52, -.36, ink]]){ const [a, b] = vec(q), r = Math.hypot(a * u - X * OFF, b * u - Y * OFF), k = (nar ? 11 : 13) / r; c.strokeStyle = col; c.lineWidth = 1.2; c.beginPath(); c.moveTo(a * u, b * u); c.lineTo(lerp(X * OFF, a * u, k), lerp(Y * OFF, b * u, k)); c.stroke(); c.fillStyle = col; c.fillText(n, X * OFF, Y * OFF); } });
    const s0 = .24 + BEAT * 6; const arrow = (x0, y0, x1, y1, lw, hd) => { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), H = Math.min(hd, L * .7); g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * H * .7, y1 - Math.sin(a) * H * .7); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - .42) * H, y1 - Math.sin(a - .42) * H); g.lineTo(x1 - Math.cos(a + .42) * H, y1 - Math.sin(a + .42) * H); g.closePath(); g.fill(); };
    S.frame = (dt, t) => { const s = s0 + t / SLOW, [vx, vy] = vec(s), X = cx + vx * u, Y = cy + vy * u, q = mod(s, BEAT); g.drawImage(back, 0, 0, w, h);
      // 3本の紙：影 → 紙 → 線
      const at = (l, dx, dy) => { const d = Math.sign(-Math.sin(l.f * RAD) * l.x + Math.cos(l.f * RAD) * l.y); g.translate(cx + l.fx * OFF + dx, cy + l.fy * OFF + dy); g.rotate(l.f * RAD); g.scale(1, d); };      // 紙の座標：x＝流れる向き、y＝誘導の＋の向き
      g.save(); g.beginPath(); g.rect(0, TOP, w, h); g.clip(); for (const l of LD){ g.save(); at(l, 5, 8); g.fillStyle = 'rgba(96,24,20,.2)'; g.fillRect(0, -HM, LEN, HP + HM); g.restore(); }
      for (const l of LD){ g.save(); at(l, 0, 0); g.beginPath(); g.rect(-4, -HM, LEN, HP + HM); g.clip(); g.drawImage(strip, mod(s * V * SLOW, 5 * mm) - 5 * mm, -HM, LEN + 10 * mm, HP + HM); g.strokeStyle = 'rgba(38,34,42,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(LEN, 0); g.stroke();
        g.drawImage(wave[LD.indexOf(l)], q * V * SLOW - VB, -HM, LEN + VB, HP + HM); g.fillStyle = '#7a1b16'; g.fillRect(-4, -HM, 4, HP + HM); g.restore(); }
      // まん中の円：矢印の通った輪
      g.restore(); g.drawImage(dial, cx - OFF * 1.5, cy - OFF * 1.5, OFF * 3, OFF * 3);
      g.lineCap = 'round'; for (let i = 0, a = vec(s), b; i < 40; i++, a = b){ b = vec(s - (i + 1) * .0028); if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < .002) continue; g.strokeStyle = `rgba(201,38,28,${.9 * (1 - i / 40)})`; g.lineWidth = 4.5 * (1 - i / 60); g.beginPath(); g.moveTo(cx + a[0] * u, cy + a[1] * u); g.lineTo(cx + b[0] * u, cy + b[1] * u); g.stroke(); }
      // 矢印の先から、それぞれの紙へまっすぐ
      for (const l of LD){ const v = vx * l.x + vy * l.y, ox = cx + l.fx * OFF + l.x * v * u, oy = cy + l.fy * OFF + l.y * v * u; g.strokeStyle = red; g.setLineDash([4, 5]); g.lineWidth = 1.8; g.beginPath(); g.moveTo(X, Y); g.lineTo(ox, oy); g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(201,38,28,.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx + l.fx * OFF, cy + l.fy * OFF); g.lineTo(ox, oy); g.stroke(); g.fillStyle = red; g.strokeStyle = '#fff4e6'; g.lineWidth = 2; g.beginPath(); g.arc(ox, oy, nar ? 5 : 6.5, 0, TAU); g.fill(); g.stroke(); }
      g.strokeStyle = g.fillStyle = red; if (Math.hypot(vx, vy) > .03) arrow(cx, cy, X, Y, nar ? 5 : 7, nar ? 15 : 20); g.fillStyle = ink; g.beginPath(); g.arc(cx, cy, nar ? 4 : 5, 0, TAU); g.fill();
      // 名札
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${nar ? 15 : 18}px Georgia, serif`; for (const l of LD){ const k = OFF + (nar ? 20 : 24), e = -HM + (nar ? 18 : 20), x = cx + l.fx * k + l.x * e, y = cy + l.fy * k + l.y * e; g.fillStyle = '#7a1b16'; g.beginPath(); g.roundRect(x - 15, y - 12, 30, 24, 3); g.fill(); g.fillStyle = '#fff4e6'; g.fillText(l.n, x, y + 1); g.fillStyle = '#7a1b16'; g.fillText('＋', cx + l.fx * (OFF + 14) + l.x * (HP - 11), cy + l.fy * (OFF + 14) + l.y * (HP - 11)); }
      const say = q > .04 && q < .19 ? 'P：心房が動く合図' : q >= .19 && q < .37 ? 'QRS：心室が一気に動く' : q >= .37 && q < .7 ? 'T：次にそなえて戻る' : '次の1拍を待つ'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; fitF(g, say, nar ? 17 : 21, w - 70); const x0 = nar ? 14 : 24, W1 = g.measureText(say).width; g.fillStyle = '#3a1210'; g.fillText(say, x0, nar ? 32 : 40);
      // I ＋ III ＝ II を、棒の長さで
      const I = vx, III = vx * LD[2].x + vy * LD[2].y, II = I + III, bx = nar ? 14 : 24, by = nar ? h - 104 : 78, zx = bx + (nar ? 60 : 84), k = nar ? 78 : 130, bar = (x, y, v, col) => { g.fillStyle = col; g.fillRect(Math.min(x, x + v * k), y, Math.abs(v * k), 15); }; 
      g.fillStyle = 'rgba(58,18,16,.55)'; g.fillRect(zx - 1, by - 6, 2, 62); bar(zx, by, I, '#7a1b16'); bar(zx + I * k, by, III, '#d9694f'); bar(zx, by + 32, II, ink); g.font = `800 13px ${FONT}`; g.fillStyle = '#3a1210'; g.fillText(nar ? 'I＋III' : 'I ＋ III', bx, by + 12); g.fillText('II', bx, by + 44); g.font = `600 ${nar ? 12 : 13}px ${FONT}`; g.fillText('いつも同じ長さ', bx, by + 76); g.font = `600 ${nar ? 12 : 13}px ${FONT}`; ['＋の側が、波の上（IIだけ裏がえし）', '作った波形です。診断には使えません'].forEach((s, i) => g.fillText(s, bx, nar ? by - 37 + i * 18 : by + 104 + i * 20));
      // 体のどこから見ているか
      const f = nar ? .62 : .92, mx = nar ? w - 62 : w - 112, my = nar ? h - 112 : 26; g.save(); g.translate(mx, my); g.scale(f, f); g.fillStyle = '#d4836f'; g.beginPath(); g.arc(0, 18, 17, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-9, 32); g.lineTo(9, 32); g.bezierCurveTo(12, 44, 60, 40, 64, 58); g.lineTo(74, 128); g.lineTo(56, 130); g.lineTo(46, 84); g.lineTo(42, 168); g.lineTo(-42, 168); g.lineTo(-46, 84); g.lineTo(-56, 130); g.lineTo(-74, 128); g.lineTo(-64, 58); g.bezierCurveTo(-60, 40, -12, 44, -9, 32); g.closePath(); g.fill(); const RA = [-56, 62], LA = [56, 62], LL = [0, 159]; g.lineJoin = 'round'; g.strokeStyle = '#fff4e6'; g.lineWidth = 3 / f * .8; g.beginPath(); g.moveTo(...RA); g.lineTo(...LA); g.lineTo(...LL); g.closePath(); g.stroke(); for (const p of [RA, LA, LL]){ g.fillStyle = '#7a1b16'; g.beginPath(); g.arc(...p, 7, 0, TAU); g.fill(); } g.fillStyle = '#3a1210'; g.font = `900 ${Math.round(14 / f)}px Georgia, serif`; g.textAlign = 'center'; g.fillText('I', 0, 57); g.fillText('II', -44, 124); g.fillText('III', 46, 124); g.strokeStyle = g.fillStyle = red; if (Math.hypot(vx, vy) > .05) arrow(0, 88, vx * 42, 88 + vy * 42, 5, 13); g.restore(); g.textAlign = 'left'; };
  }, { cls:'mx-s-meter-ecg', still:.16, label:'心臓の電気を表す赤い矢印が輪をえがき、その先から3つの方向へまっすぐ落とした点が、外へ流れる3本の記録紙に、ちがう形の波を描く' }),
  recipe:[['時間', '1拍 0.76秒（1分に約79回）を5倍ゆっくり。見本では約3.8秒'], ['紙', '1mV＝10mm、25mm/秒（心電図の紙の決まりと同じ割合）'], ['3つの向き', 'I は0°、II は60°、III は120°（右が0°、下が90°）。紙は直角の向きへ流れる'], ['計算', '波の高さ＝矢印のx×cos(向き)＋y×sin(向き)。いつも I＋III＝II'], ['色', '背景 #e7a896・紙 #fffaf2・線 #26222a・矢印 #c9261c']],
  reduce:'矢印がいちばん長く伸びた、QRSの1枚で止めます。',
  prompt:`心電図の「3つの誘導」が、同じ1本の矢印を別の向きから見た物だと分かる図を、Canvas 2D で作ってください。印刷物のような平らな絵にし、光らせない。
・背景はくすんだ桃色 #e7a896。中央にクリーム色の円。円の中で、赤い矢印 #c9261c が中心から伸び、先が輪をえがく。1拍は、小さなP → 大きく速いQRS → ゆっくりしたT。3つの輪は、P＝緑 #17714a、QRS＝黒、T＝青 #2458a6 で先に薄く描き、引き出し線で名前を付ける。紙の波も同じ色で分ける。通ったばかりの所を赤く濃くする。
・矢印の動きは、山の形の値をいくつか足して作る（例：QRS は 0.253秒に0.68mV・8度、0.271秒に0.84mV・66度、0.292秒に0.44mV・190度。Pは約0.25mV、Tは約0.45mV）。1拍は0.76秒、見本では5倍ゆっくり。
・3つの向き：I は0度（右）、II は60度（右下）、III は120度（左下）。円の外に、それぞれの向きと直角の方向へ流れる3本の記録紙（クリーム色に赤い1mmと5mmの方眼、うすい影）を、120度ずつ開いた形で置く。上・右下・左下へ、画面の外まで続く。
・矢印の先から、それぞれの紙の始まりの線へ、直角に赤い点線を下ろす。当たった所がペン先になり、紙が外へ流れるので波が残る。波の高さは「x×cos＋y×sin」で毎回計算し、別に用意した波形を流さない。
・左上に「P：心房が動く合図」「QRS：心室が一気に動く」「T：次にそなえて戻る」。その下に、I と III の棒をつないだ長さが、いつも II の棒と同じになる図。右上に、体のシルエットと、両腕と足の3点を結ぶ三角。スマホの幅でも3方向の形を保ち、棒と体の図は下に並べる。
・紙には「＋」の側を示す印を付ける（IIだけ、ほかと裏がえしの向きになる）。画面の中に「作った波形です。診断には使えません」と書く。`,
  code:`const [x, y] = heartVector(time);                    // 1本の矢印（mV）
for (const lead of [0, 60, 120]) {                   // I・II・III の向き
  const a = lead * RAD;
  const v = x * Math.cos(a) + y * Math.sin(a);       // その向きに落とした影の長さ
  drawPen(paperStart(lead), v);                      // 紙は、向きと直角に外へ流れる
}
// 向きが 0°・60°・120° なので、いつでも I + III = II` });

/* ---------- 8. レーダー（2色刷り・網点） ---------- 線が通った網点だけを、その時の反射で書きかえる */
items.push({ grp:2, name:'船のレーダー：線が通った所だけ、新しくなる', en:'Radar Sweep in Two-Colour Print', h:470, wide:true, tags:['2D', '網点', '残像', '更新'],
  desc:'紺と橙の2色で刷った海図の上に、レーダーの丸い画面を重ねました。回る線が通ると、電波のはね返りがある所の網点が大きくなり、次に線が来るまで、だんだん小さくなります。白い船の輪郭が本当の場所、橙の点が画面に写った姿です。<b>写っているのは、いつも少し前の場所</b>で、島の向こう側に入った船は写りません。「最後に確かめたのはいつか」を濃さで見せる方法は、古くなったデータの表示にも使えます。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, R = nar ? w * .455 : h * .455, cx = nar ? w / 2 : w * .63, cy = nar ? R + 84 : h * .5, navy = '#1b2d52', org = '#f0572a', paper = '#efe5cd';
    // 海図：島2つと右の海岸。単位は、画面の円の半径
    const isl = [[-.3, -.3, .19, .1, -.75, 3], [.17, .55, .13, .085, .3, 9], [-1.72, .55, .42, .2, -.25, 21]].map(([x, y, a, b, q, sd]) => ({ x, y, p:[...Array(73)].map((_, i) => { const u = i / 72 * TAU, k = 1 + .34 * noise(Math.cos(u) * 1.6 + sd * 7, Math.sin(u) * 1.6 + sd), X = Math.cos(u) * a * k, Y = Math.sin(u) * b * k; return [X * Math.cos(q) - Y * Math.sin(q), X * Math.sin(q) + Y * Math.cos(q)]; }) })), coast = (y) => .68 + .2 * noise(y * 1.5 + 4, 2.2) + .05 * noise(y * 6, 8) + (nar ? 1.4 * sm(.75, 1.15, y) : 0);
    const path = (c, o, k) => { c.beginPath(); o.p.forEach(([x, y]) => c.lineTo(cx + (o.x + x * k) * R, cy + (o.y + y * k) * R)); c.closePath(); }, shore = (c, d) => { c.beginPath(); for (let y = -8; y <= h + 8; y += 3) c.lineTo(cx + (coast((y - cy) / R) + d) * R, y); c.lineTo(w + 9, h + 9); c.lineTo(w + 9, -9); c.closePath(); };
    const mk = sprite(w, h, 1, (c) => { c.fillStyle = '#fff'; for (const o of isl){ path(c, o, 1); c.fill(); } shore(c, 0); c.fill(); }), MD = mk.getContext('2d').getImageData(0, 0, mk.width, mk.height).data, land = (x, y) => x >= 0 && y >= 0 && x < mk.width && y < mk.height && MD[((y | 0) * mk.width + (x | 0)) * 4 + 3] > 120;
    const lit = (x, y) => { const d = Math.hypot(x, y) * R; let th = 0; for (let q = 4; q < d - 3; q += 1.5) if (land(cx + x * R * q / d, cy + y * R * q / d)) th += 1.5; return Math.exp(-th / (R * .035)); };
    const screen = (c, sp, r, ang, col) => { c.fillStyle = col; const L = Math.hypot(w, h); c.beginPath(); for (let i = -L; i < L; i += sp) for (let j = -L; j < L; j += sp){ const x = w / 2 + i * Math.cos(ang) - j * Math.sin(ang), y = h / 2 + i * Math.sin(ang) + j * Math.cos(ang); if (x < -3 || y < -3 || x > w + 3 || y > h + 3) continue; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); };
    const chart = sprite(w, h, dpr, (c) => { c.fillStyle = paper; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(27,45,82,.34)'; c.lineWidth = 1; for (const d of [-.09, -.21, -.38]){ shore(c, d); c.stroke(); } for (const k of [1.25, 1.6, 2.1]){ path(c, isl[2], k); c.stroke(); } for (const f of [() => shore(c, 0), () => path(c, isl[2], 1)]){ c.save(); f(); c.clip(); c.fillStyle = '#e2c9a0'; c.fillRect(0, 0, w, h); screen(c, 5, 1.15, .7, 'rgba(240,87,42,.6)'); c.restore(); f(); c.strokeStyle = navy; c.lineWidth = 2; c.stroke(); }
      c.strokeStyle = 'rgba(27,45,82,.2)'; c.lineWidth = 1; c.beginPath(); for (let x = cx % 90; x < w; x += 90){ c.moveTo(x, 0); c.lineTo(x, h); } for (let y = cy % 90; y < h; y += 90){ c.moveTo(0, y); c.lineTo(w, y); } c.stroke();
      // 円の外のふち：方位の目もり
      c.fillStyle = paper; c.beginPath(); c.arc(cx, cy, R * 1.085, 0, TAU); c.fill(); c.strokeStyle = navy; c.lineWidth = 1.6; c.stroke(); for (let a = 0; a < 360; a += 5){ const q = a * RAD, k = a % 30 ? (a % 10 ? 1.035 : 1.05) : 1.085; c.lineWidth = a % 30 ? 1 : 2.4; c.beginPath(); c.moveTo(cx + Math.cos(q) * R, cy + Math.sin(q) * R); c.lineTo(cx + Math.cos(q) * R * k, cy + Math.sin(q) * R * k); c.stroke(); }
      c.fillStyle = navy; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill(); c.save(); c.clip(); c.strokeStyle = '#111c36'; c.lineWidth = R * .0052; c.beginPath(); for (let a = 0; a < 360; a += .25){ const q = a * RAD; for (let k = .1; k < 1; k += .012) if (lit(Math.cos(q) * k, Math.sin(q) * k) < .3){ c.moveTo(cx + Math.cos(q) * R * k, cy + Math.sin(q) * R * k); c.lineTo(cx + Math.cos(q) * R, cy + Math.sin(q) * R); break; } } c.stroke(); c.fillStyle = '#34487a'; for (const o of isl){ path(c, o, 1); c.fill(); } shore(c, 0); c.fill(); c.strokeStyle = 'rgba(239,229,205,.3)'; c.lineWidth = 1; for (const k of [.25, .5, .75]){ c.beginPath(); c.arc(cx, cy, R * k, 0, TAU); c.stroke(); } c.restore(); });
    const grain = sprite(w, h, dpr, (c) => { const r = rng(5); for (let i = 0; i < w * h / 70; i++){ c.fillStyle = r() < .6 ? 'rgba(239,229,205,.16)' : 'rgba(27,45,82,.10)'; const s = .6 + r() * 1.3; c.fillRect(r() * w, r() * h, s, s); } });
    // 網点：角度の順に並べる。陸のはね返りは、手前ほど強く、奥はかげ
    const SP = nar ? 4.3 : 5.4, dots = [], A = 22 * RAD; for (let i = -R; i < R; i += SP) for (let j = -R; j < R; j += SP){ const x = i * Math.cos(A) - j * Math.sin(A), y = i * Math.sin(A) + j * Math.cos(A), d = Math.hypot(x, y); if (d > R - SP * .5 || d < 5) continue; const a = mod(Math.atan2(y, x), TAU); let th = 0; for (let q = 4; q < d; q += 1.5) if (land(cx + x / d * q, cy + y / d * q)) th += 1.5; dots.push({ x, y, d:d / R, a, vis:Math.exp(-th / (R * .035)), land:land(cx + x, cy + y), th, v:0 }); } dots.sort((p, q) => p.a - q.a);
    // 船：[始め, 終わり, 1回の秒, ずれ, 大きさ]。1隻目は島の向こうを通る
    const ships = [[-.98, .12, .2, -.97, 14, .145, 1], [-.96, .24, -.12, .98, 17, .3, .85], [.5, .84, .36, -.92, 20, .42, .9], [-.88, .75, .5, -.15, 19, .3, .9], [.1, -.98, .5, -.1, 16, .45, .95], [-.12, .97, -.62, .2, 19, .55, .9]].map(([x0, y0, x1, y1, T, o, k]) => ({ x0, y0, x1, y1, T, o, k, q:Math.atan2(y1 - y0, x1 - x0) })), pos = (s, t) => { const u = mod(t / s.T + s.o, 1); return [lerp(s.x0, s.x1, u), lerp(s.y0, s.y1, u)]; };
    let sw = -1.3, tm = -7, idx = 0, seen = 0, away = 99, seed = 1; const rr = rng(77);
    const step = (dt) => { tm += dt; const P = st && st.v === 1 ? 6 : 3, a0 = sw; sw += TAU / P * dt; const k = Math.exp(-dt / (P * .85)); for (const d of dots) d.v *= k; const now = ships.map(s => { const [x, y] = pos(s, tm), d = Math.hypot(x, y); return { d, a:mod(Math.atan2(y, x), TAU), k:s.k * lit(x, y) * (d < .97 ? 1 : 0) }; });
      if (now[0].k < .3 && now[0].d < .97) { seen = 0; away = 0; } else away += dt;
      const lo = mod(a0, TAU), sp = sw - a0; now.forEach((s, i) => { if (mod(s.a - lo, TAU) <= sp) ships[i].e = s.k > .3 ? pos(ships[i], tm) : null; }); if (dots[idx] && idx >= dots.length) idx = 0; for (let n = 0; n < dots.length; n++){ const d = dots[idx]; if (mod(d.a - lo, TAU) > sp) break; idx = (idx + 1) % dots.length; let e = d.land ? clamp(1.15 - d.th / (R * .1)) * clamp(d.vis * 2.2 + .1) : 0; if (e > .06) e *= .75 + .4 * rr(); else e = 0; for (let j = 0; j < now.length; j++){ const s = now[j]; if (s.k < .05) continue; const da = mod(d.a - s.a + PI, TAU) - PI, dr = (d.d - s.d) * R; e += s.k * 1.9 * Math.exp(-((dr / (R * .03)) ** 2) - ((da / (4.4 * RAD)) ** 2)); } if (!d.land && rr() < .13 * Math.exp(-d.d * 9)) e += .5 * rr(); if (e > d.v) d.v = Math.min(1, e); } };
    { const lo = mod(sw, TAU); idx = Math.max(0, dots.findIndex(d => d.a >= lo)); for (let i = 0; i < 420; i++) step(1 / 60); }
    S.sim = (dt) => step(dt);
    const boat = (x, y, q, s, dash) => { g.save(); g.translate(x, y); g.rotate(q); g.beginPath(); g.moveTo(s, 0); g.quadraticCurveTo(s * .45, -s * .42, -s * .1, -s * .4); g.lineTo(-s * .85, -s * .34); g.lineTo(-s * .85, s * .34); g.lineTo(-s * .1, s * .4); g.quadraticCurveTo(s * .45, s * .42, s, 0); g.closePath(); if (dash) g.setLineDash([3, 3]); g.stroke(); g.setLineDash([]); g.restore(); };
    S.frame = (dt, t) => { g.drawImage(chart, 0, 0, w, h); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
      // 線のあとの尾：細くなっていく放射の線
      g.strokeStyle = '#5a70a6'; for (let i = 1; i < 16; i++){ const a = sw - i * 2.1 * RAD; g.lineWidth = 3.4 * (1 - i / 16); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
      // 島のかげ：船が中にいる時だけ、ふちを点線で
      g.fillStyle = org; g.beginPath(); for (const d of dots){ const r = SP * .74 * Math.sqrt(d.v); if (r < .55) continue; const x = cx + d.x + 1, y = cy + d.y + .6; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill();
      g.strokeStyle = paper; g.lineWidth = 3.2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(sw) * R, cy + Math.sin(sw) * R); g.stroke(); g.fillStyle = paper; g.beginPath(); g.arc(cx, cy, 5, 0, TAU); g.fill();
      g.lineWidth = 1.7; ships.forEach((s, i) => { const [x, y] = pos(s, tm), hid = lit(x, y) < .3; g.strokeStyle = paper; if (s.e && Math.hypot(s.e[0] - x, s.e[1] - y) < .7){ g.setLineDash([2, 4]); g.beginPath(); g.moveTo(cx + s.e[0] * R, cy + s.e[1] * R); g.lineTo(cx + x * R, cy + y * R); g.stroke(); g.setLineDash([]); } boat(cx + x * R, cy + y * R, s.q, nar ? 9 : 12, hid); }); g.restore();
      const [ax, ay] = pos(ships[0], tm), hid = away === 0; if (hid){ g.strokeStyle = paper; g.lineWidth = 1.5; g.beginPath(); g.arc(cx + ax * R, cy + ay * R, nar ? 17 : 23, 0, TAU); g.stroke(); }
      g.drawImage(grain, 0, 0, w, h);
      const say = hid ? '島のかげの船は、写らない' : away < 4 ? 'かげから出ると、また写る' : (nar ? '線が通ると、新しくなる' : '線が通った所だけ、新しくなる'); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = navy; fitF(g, say, nar ? 17 : 21, w - 70); const x0 = nar ? 14 : 24; const box = (x, y, s, hh) => { const m = g.measureText(s).width; g.fillStyle = paper; g.fillRect(x - 6, y - hh + 2, m + 12, hh + 6); g.fillStyle = navy; g.fillText(s, x, y); }; box(x0, nar ? 32 : 42, say, 20); g.font = `700 14px ${FONT}`;
      const L = nar ? [[14, cy + R * 1.085 + 34], [14, cy + R * 1.085 + 62], [14, cy + R * 1.085 + 90]] : [[24, 92], [24, 124], [24, 156]]; const tx = ['本当の船の場所', nar ? '写った姿（少し前の場所）' : '写った姿。少し前の場所', '電波が届かない所の船']; L.forEach(([x, y], i) => { box(x + 48, y, tx[i], 15); g.fillStyle = navy; g.fillRect(x, y - 16, 36, 22); if (i === 1){ g.fillStyle = org; g.beginPath(); for (let k = 0; k < 5; k++){ const r = 3.6 - k * .7; for (const v of [-5, 1.5]){ g.moveTo(x + 6 + k * 6 + r, y - 4 + v); g.arc(x + 6 + k * 6, y - 4 + v, r, 0, TAU); } } g.fill(); } else { g.strokeStyle = paper; g.lineWidth = 1.6; boat(x + 17, y - 5, 0, 11, i === 2); } }); };
  }, { cls:'mx-s-meter-ppi', still:5, label:'紺と橙の2色刷りの海図に、レーダーの丸い画面。回る線が通ると橙の網点が大きくなり、島のかげに入った船は写らない' }); st = MX.panel(el, [['v', '1周の時間', ['3秒', '6秒']]]); return stop; },
  recipe:[['回る線', '1周3秒（6秒も選べる）。後ろに15本の細くなる線'], ['網点', '間隔5.4px・22度かたむけた格子。線が通った時に大きさを決め、1周で約30%の濃さまで弱まる'], ['船の写り方', '横に角度4.4度ずつ広がる。中心から遠い船ほど、横に長く写る'], ['かげ', '中心からの直線が陸を通った長さで、電波を弱める'], ['色', '紙 #efe5cd・紺 #1b2d52・橙 #f0572a']],
  reduce:'ほかの船と島が網点で写り、1隻だけが島のかげで写らない1枚で止めます。',
  prompt:`船のレーダー画面を、光る緑ではなく「2色刷りの海図」として Canvas 2D で作ってください。色は、紙 #efe5cd、紺 #1b2d52、橙 #f0572a だけ。光やぼかしは使わない。
・画面いっぱいに海図（海岸線・深さの線・うすい格子）。その上に、紺でぬった大きな円と、5度ごとの方位の目もり。円の中に、島2つと海岸を少し明るい紺で置き、島の向こうの電波が届かない扇形は、少し暗い紺にする。
・円の中には、22度かたむけた5.4px間隔の網点を並べておく。ふだんは大きさ0。回る線（1周3秒、紙の色）が通った瞬間だけ、その点の大きさを「今のはね返りの強さ」で決め直し、あとは次の1周までに約30%の濃さへ弱める。線が通っていない点は書きかえない。
・はね返り：陸は、中心に近い側のふちほど強い。中心からの直線が陸を通った分だけ電波を弱め、島の向こう側は写さない。船は、奥行きは短く、横は角度で4度ほど広がる。遠い船ほど横に長い弧になる。
・船は6隻、14〜20秒で画面を横切る（本物より速い）。本当の場所を紙の色の細い輪郭で、いつも描く。橙の点は前に線が通った時の場所なので、輪郭からおくれる。その間を細い点線で結び、進んだ分を見せる。
・見せ場：1隻が島の向こうを通る。その間は輪郭を点線にして丸で囲み、「島のかげの船は、写らない」。出てきて線が通ると「かげから出ると、また写る」。
・印刷のように橙を1pxずらし、細かな紙の粒を重ねる。1周3秒と6秒を選べるボタン。スマホの幅では、見方の説明を円の下に置く。`,
  code:`for (const dot of dots) dot.v *= Math.exp(-dt / fade);     // 全部、少しずつ弱まる
while (sweepPassed(dots[next])) {                          // 線が通った点だけ
  const dot = dots[next];
  dot.v = Math.max(dot.v, echo(dot, now) * shadow(dot));    // 今のはね返りで書きかえる
  next = (next + 1) % dots.length;
}
circle(dot.x, dot.y, 4 * Math.sqrt(dot.v));                 // 濃さは、点の大きさで` });

/* ---------- 9. 振動片の周波数計（平らなポスター） ---------- それぞれの片を、共振する振り子として計算する */
items.push({ grp:2, name:'振動片の周波数計：合った1枚だけが、大きくゆれる', en:'Vibrating-Reed Frequency Meter', h:500, wide:true, tags:['2D', '共振', '並び', 'ポスター'],
  desc:'長さと重さを少しずつ変えた21枚の金属の片が、同じ電磁石に引かれています。電気の周波数と自分の速さが合った片だけが大きくゆれ、白い先が<b>細長くのびて見えます</b>。周波数が変わると、山が横へ移ります。前の片はすぐには止まらず、ゆれが重なって山がくずれてから、次の片が育ちます。赤い線は、目に見えないほど速いゆれをゆっくり直した形です。山より右の片は先に、左の片はあとから動き、<b>山から離れるほど、左と右が逆向き</b>に近づきます。針を使わず「反応した所」を見せる、並びの表示の手本です。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, N = 21, F0 = 55, mus = '#e8ab2e', teal = '#0f3b40', cream = '#fbf0d6', red = '#d43f26', pad = nar ? 13 : 42, dx = (w - pad * 2) / (N - 1 + .9), X = (i) => pad + dx * (i + .45), by = nar ? 118 : 102, bh = nar ? 214 : h * .5, my = by + bh * .5, amp = bh * .4, tw = dx * (nar ? .66 : .56), th = nar ? 9 : 13, zt = 7.2;
    // それぞれの片：複素数の振れ幅 z。half＝減りの速さ（1/秒）
    const half = 1.75, zr = new Float64Array(N), zi = new Float64Array(N); let f = 60, tm = 0, slow = 0, best = 10, still = 1, last = 60;
    const auto = (t) => track([[0, 60], [2, 60], [2.5, 58.5], [5.4, 58.5], [8.4, 62], [10.4, 62], [10.9, 60], [14, 60]], mod(t, 14), ease.inOutSine);
    const step = (dt) => { for (let i = 0; i < N; i++){ const d = TAU * (F0 + i * .5 - f), e = Math.exp(-half * dt), c = Math.cos(d * dt), s = Math.sin(d * dt), D = half * half + d * d, sr = half * half / D, si = half * d / D, a = zr[i] - sr, b = zi[i] - si; zr[i] = sr + e * (a * c - b * s); zi[i] = si + e * (a * s + b * c); } };
    for (let i = 0; i < 300; i++) step(1 / 60);
    S.sim = (dt, t) => { tm = t; f = st && st.m === 1 ? damp(f, st.f, 9, dt) : auto(t); step(dt); slow += dt * TAU * .55; let k = 0; for (let i = 1; i < N; i++) if (Math.hypot(zr[i], zi[i]) > Math.hypot(zr[k], zi[k])) k = i; best = k; still = Math.abs(f - last) < .0008 ? still + dt : 0; last = f; };
    const bg = sprite(w, h, dpr, (c) => { c.fillStyle = mus; c.fillRect(0, 0, w, h); c.fillStyle = '#dc9a1f'; c.beginPath(); c.arc(w * (nar ? .82 : .8), by, nar ? 92 : 150, 0, TAU); c.fill(); c.fillStyle = teal; c.fillRect(0, by, w, bh); c.fillStyle = cream; c.fillRect(0, by + bh, w, h - by - bh); c.fillStyle = 'rgba(251,240,214,.09)'; for (let i = 0; i < N; i++) c.fillRect(X(i) - tw / 2, my - amp - th / 2, tw, amp * 2 + th); c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < N; i++){ const F = F0 + i * .5, T = F % 1 === 0; c.fillStyle = teal; c.fillRect(X(i) - (T ? 1.5 : .75), by + bh, T ? 3 : 1.5, T ? 11 : 6); if (nar ? F % 5 === 0 : T){ c.font = `800 ${nar ? 14 : 16}px ${FONT}`; c.fillText(F, X(i), by + bh + 24); } } });
    let sl = null, shown = ''; const sync = () => { if (!st || st.m === 1) return; const v = f.toFixed(1); if (v === shown) return; shown = v; sl = sl || el.querySelector('.mx-sl'); if (sl){ st.f = +v; sl.children[1].value = v; sl.children[2].textContent = v + ' Hz'; } };      // 自動の間は、つまみも今の値に合わせる
    S.frame = (dt, t) => { sync(); g.drawImage(bg, 0, 0, w, h);
      // 白い先：1回のゆれを60回重ねて描く。両はしで止まるので、はしが濃くなる
      g.fillStyle = cream; for (let i = 0; i < N; i++){ const a = Math.hypot(zr[i], zi[i]) * amp, x = X(i) - tw / 2; if (a < 1.2){ g.fillRect(x, my - th / 2, tw, th); continue; } const n = 60; const m = lerp(1, .52, clamp(a / amp)), n2 = Math.max(1, th * n / (PI * a)); g.globalAlpha = 1 - (1 - Math.min(.98, m)) ** (1 / n2); for (let k = 0; k < n; k++){ const y = my + a * Math.cos((k + .5) / n * PI); g.fillRect(x, y - th / 2, tw, th); } } g.globalAlpha = 1;
      // 今の位相を、ゆっくり直した線
      const c = Math.cos(slow), s = Math.sin(slow), Y = (i) => my + (zr[i] * c - zi[i] * s) * amp; g.strokeStyle = red; g.lineWidth = nar ? 2.4 : 3.4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < N; i++) g.lineTo(X(i), Y(i)); g.stroke(); g.fillStyle = red; g.beginPath(); for (let i = 0; i < N; i++){ g.moveTo(X(i) + (nar ? 3.4 : 5.4), Y(i)); g.arc(X(i), Y(i), nar ? 3.4 : 5.4, 0, TAU); } g.fill();
      // 今の周波数の印
      const px = X((f - F0) / .5); g.fillStyle = red; g.beginPath(); g.moveTo(px, by + bh - 1); g.lineTo(px - 9, by + bh + 15); g.lineTo(px + 9, by + bh + 15); g.closePath(); g.fill();
      const A = Math.hypot(zr[best], zi[best]), F = F0 + best * .5; g.fillStyle = teal; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `900 ${nar ? 52 : 66}px ${FONT}`; const x0 = nar ? 13 : 40; g.fillText(f.toFixed(1), x0, nar ? 62 : 74); const m = g.measureText(f.toFixed(1)).width; g.font = `800 ${nar ? 18 : 22}px ${FONT}`; g.fillText('Hz', x0 + m + 8, nar ? 62 : 74); const say = still < .25 ? '周波数が変わり、山が移る' : A > .82 ? `${F.toFixed(1)}Hz の片だけが、大きくゆれる` : '次の片が、だんだん育つ'; fitF(g, say, nar ? 15 : 18, nar ? w - 24 : w, 800); g.fillText(say, nar ? x0 : x0 + m + 74, nar ? 96 : 72);
      // 横から見た1枚：電磁石に引かれる片
      const qy = by + bh + (nar ? 100 : (h - by - bh) * .56), qx = nar ? 18 : w * .1, L = nar ? w * .6 : w * .4, k = nar ? 24 : 27; g.fillStyle = teal; g.fillRect(qx - 6, qy - 22, 26, 44); const bl = (v, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'butt'; g.beginPath(); for (let i = 0; i <= 18; i++){ const u = i / 18; g.lineTo(qx + 18 + u * L, qy + v * k * u * u * (3 - u) / 2); } g.stroke(); const ye = qy + v * k; g.fillStyle = col === red ? red : teal; g.fillRect(qx + 18 + L - 3, ye - 8, 9, 16); };
      g.globalAlpha = .1; for (let j = 0; j < 16; j++) bl(A * Math.cos((j + .5) / 16 * PI), 5, teal); g.globalAlpha = 1; bl((zr[best] * c - zi[best] * s), 4, red); const mg = clamp(.5 + .5 * c), mx = qx + 18 + L * .36, myy = qy + (nar ? 24 : 26); g.fillStyle = teal; g.fillRect(mx - 26, myy, 52, 12); g.fillStyle = red; g.globalAlpha = .25 + .75 * mg; g.fillRect(mx - 18, myy + 2.5, 36, 7); g.globalAlpha = 1;
      g.fillStyle = teal; g.font = `700 ${nar ? 13 : 15}px ${FONT}`; const lx = nar ? 14 : qx + L + 74; if (nar){ const q = '横から見た1枚（赤はゆっくり）'; fitF(g, q, 13, w - 26, 700); g.fillText(q, lx, by + bh + 58); } else { g.fillText('いちばんゆれている片を、横から見た形', lx, qy - 8); g.fillText('赤：速いゆれを、ゆっくり直した形', lx, qy + 18); } };
  }, { cls:'mx-s-meter-reed', still:1, label:'21枚の振動片の白い先が横に並び、周波数に合った1枚が細長くのびる。周波数が変わると、のびる場所が横へ移る' }); st = MX.panel(el, [['m', '周波数', ['自動', '自分で']], ['f', '自分で決める', 55, 65, .1, 60, (v) => (+v).toFixed(1) + ' Hz']], (v, k) => { if (k === 'f' && v.m !== 1) el.querySelectorAll('.mx-seg button')[1].click(); }); return stop; },
  recipe:[['片', '55〜65Hz を0.5Hzずつ、21枚'], ['ゆれの育ち方', '減りの速さ 1.75（1秒で約6分の1）。0.5Hzずれた片は、約半分の大きさ'], ['周波数', '60 → 58.5 → 62 → 60Hz を14秒で'], ['白い先のぶれ', '1回のゆれを60回重ねる。まん中の濃さが約半分になるように、1回の濃さを決める'], ['色', 'からし #e8ab2e・深緑 #0f3b40・クリーム #fbf0d6・赤 #d43f26']],
  reduce:'60Hzの片が、いちばん大きくゆれている1枚で止めます。',
  prompt:`金属の片が並んだ「振動片の周波数計」を、1960年代の工業ポスターのような平らな色面で、Canvas 2D で作ってください。グラデーションも光も使わない。
・色は、からし #e8ab2e の地、深緑 #0f3b40 の横長の帯、クリーム #fbf0d6、赤 #d43f26。左上に大きな数字で今の周波数「60.0 Hz」。
・帯の中に、クリーム色の四角い先を21枚並べる（55〜65Hz、0.5Hzずつ）。下に目もりと、今の周波数を指す赤い三角。
・それぞれの片は、自分の周波数を持つ共振として計算する。振れ幅を複素数 z で持ち、「減りの速さ1.75／秒」と「自分の周波数と今の周波数の差」で、落ち着く値へ回りながら近づける。周波数が合った片は1、0.5Hzずれた片は約半分、遠い片はほぼ0。
・速いゆれは、1回分を60の位置に分け、同じ四角をうすく重ねて描く（まん中の濃さが約半分になる濃さで）。上下のはしほど濃く残り、細長くのびて見える。点滅はさせない。
・見せ場：周波数が 60→58.5 と急に変わると、前の片のゆれが残ったまま、うなって弱まり、新しい片が育つ。次に 58.5→62 とゆっくり動かし、山を横へ流す。
・赤い点と線で、21枚の今の位置を約1.8秒で1往復のゆっくりしたゆれに直して重ねる。山より右の片は先に、左の片はあとから動き、離れるほど逆向きに近づく。
・下に、いちばんゆれている片を横から見た図（根元で留めた板、電磁石）。周波数を自分で決めるつまみを付け、自動の間も今の値に合わせて動かす。スマホの幅でも21枚を全部並べる。`,
  code:`// 片ごとの振れ幅 z（複素数）。ずれ d が 0 の片だけが 1 まで育つ
const d = TAU * (reedHz - mainsHz), D = half * half + d * d;
const goal = { re: half * half / D, im: half * d / D };       // 落ち着く値
z = goal + (z - goal) * exp(-half * dt) * rotate(d * dt);      // 回りながら近づく → うなる
for (let k = 0; k < 60; k++)                                   // 速いゆれは、重ねて描く
  rect(x, y + abs(z) * height * Math.cos((k + .5) / 60 * Math.PI), thin);` });

TABS.push({ id:'meter', label:'計器', icon:'◔', intro:'計器は、<b>目に見えない物を、針・線・光に置きかえる道具</b>です。太陽が焼く線、すすをひっかく針、たたくと飛ぶ針。動きは、どれも道具のしくみから計算しました。', sections:[
  { title:'線で残す計器', items:items.filter(i => i.grp !== 2) }, { title:'いまを指す計器', items:items.filter(i => i.grp === 2) } ].filter(s => s.items.length) });
const CK = '2026年12月23日';
VD.annotate(TABS, {
  '日照計：太陽が自分で線を焼く': { checked:CK, source:[['気象庁 地区測器センター：日照の観測（PDF・英語）', 'https://www.jma.go.jp/jma/jma-eng/jma-center/ric/Our%20activities/International/CP7-Sunshine.pdf'], ['英国気象局：日照時間の測り方（英語）', 'https://weather.metoffice.gov.uk/guides/observations/how-we-measure-sunshine'], ['Royal Museums Greenwich：所蔵の日照計（英語）', 'https://rmg.co.uk/collections/objects/rmgc-object-43028']], verify:'球が焦点を結んで紙を焦がすこと、動く部品がないこと、紙は燃え上がらないことは資料のとおりです。1日の速さ、雲の時刻、焦げの太さ、拡大図の煙と光の強さは見本用に決めました。' },
  '地震計：動かない針が、ゆれを描く': { checked:CK, source:[['米国地質調査所：地震計のしくみ（英語）', 'https://www.usgs.gov/programs/earthquake-hazards/seismographs-keeping-track-earthquakes'], ['バークレー地震研究所：1881年の記録（英語）', 'https://seismo.berkeley.edu/blog/2018/03/08/today-in-earthquake-history-oldest-seismogram-1881.html']], verify:'おもりがほぼ動かず、台とドラムが動くことは資料のとおりです。ゆれの大きさ、P波とS波の間の時間、ドラムの速さは、見やすいように決めました。本物の振り子は、ゆっくりしたゆれでは少し動きます。' },
  'ブラウン管：青で描いて、黄で残る': { checked:CK, source:[['Wikipedia：Phosphor（蛍光体の一覧・英語）', 'https://en.wikipedia.org/wiki/Phosphor'], ['Wikipedia：Radar display（英語）', 'https://en.wikipedia.org/wiki/Radar_display']], verify:'青く光って黄が長く残る蛍光体（P7）があることは資料のとおりです。残る秒数は資料に「長い」とだけあり、見本の値は見やすさで決めました。' },
  '潮の予測機：5つの輪を、1本の糸が足す': { checked:CK, source:[['米国海洋大気庁：潮の予測機（英語）', 'https://tidesandcurrents.noaa.gov/predmach.html'], ['米国海洋大気庁：サンフランシスコの潮の成分（データ・英語）', 'https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/9414290/harcon.json?units=metric'], ['Stony Brook 大学：予測機のしくみ（英語）', 'https://math.stonybrook.edu/~tony/tides/machines.html'], ['Wikipedia：Tide-predicting machine（英語）', 'https://en.wikipedia.org/wiki/Tide-predicting_machine']], verify:'5つの成分の大きさ・位相・速さはサンフランシスコの公開データです。日付と、始まりの時刻の合わせ方は見本用なので、本当の潮の予報には使えません。本物の機械は、もっと多くの成分を足します。' },
  '飛行機の姿勢の球：どちらが傾いたのか': { checked:CK, source:[['SKYbrary：姿勢の計器の見せ方（英語）', 'https://skybrary.aero/articles/flight-instrument-presentation-aircraft-attitude'], ['米国特許 3911591：機体の中に入れた、大きな姿勢の球（英語）', 'https://patents.google.com/patent/US3911591A/en'], ['米国特許 3769845：歯車で向きを逆にする姿勢の計器（英語）', 'https://patents.google.com/patent/US3769845A/en'], ['SKYbrary：こまを使った飛行計器（英語）', 'https://skybrary.aero/articles/gyroscopic-flight-instruments']], verify:'機首を上げると機体の印が空の側へ入り、左右に傾くと水平の線のほうが傾いて見えることは、SKYbrary と特許の説明のとおりです。前後の動きを帯や歯車で逆向きにすることは、2つの特許で確かめました。同じ角度だけ逆に回す比（1対1）は、特許3911591のふつうの例です。計器の種類によっては作りがちがいます。こまと帯は、見本では見せていません。操縦と球の大きさは見本用です。' },
  '気圧計：たたくと針が飛んで追いつく': { checked:CK, source:[['How Products Are Made：アネロイド気圧計（英語）', 'http://www.madehow.com/Volume-7/Aneroid-Barometer.html'], ['Yachting World：気圧計の読み方（英語）', 'https://www.yachtingworld.com/weather/how-to-use-a-barometer-to-understand-weather-and-why-you-should-never-tap-it-163046']], verify:'箱・てこ・くさり・針のつながりは資料のとおりです。軽くたたくと引っかかりが外れるという説明は、検索の要約でだけ確かめました。Yachting World は「たたかないほうがよい」と書いています。引っかかりの幅（11hPa）と、針が30度ほど飛ぶ動きは、しくみを見せるためにとても大げさにしました。本物の針は、たたいてもわずかに動くだけです。気圧の変わり方も早送りです。' },
  '心電図：1本の矢印の影が、3本の波になる': { checked:CK, source:[['Wikipedia：Electrocardiography（英語）', 'https://en.wikipedia.org/wiki/Electrocardiography']], verify:'I・II・III の向き（0・60・120度）、紙の速さ（25mm/秒）、高さ（1mV＝10mm）は資料のとおりです（資料は前半だけ読みました）。矢印の動きは、それらしい形になるように作った値（Pは約0.25mV、Tは約0.45mV）で、実際の人の記録ではありません。診断や学習の基準には使えません。' },
  '船のレーダー：線が通った所だけ、新しくなる': { checked:CK, source:[['Raymarine：かげの範囲と、にせの反射（英語）', 'https://docs.raymarine.com/87342/en-US/latest/ShadowAreasAndFalseEchoes-B5680AF7.html'], ['Wikipedia：Radar display（英語）', 'https://en.wikipedia.org/wiki/Radar_display']], verify:'回る線に合わせて写し、前の姿が残ること、大きな物の向こうが写らないことは資料のとおりです。船の速さは大げさに早め、電波の広がりと弱まり方は見本用に決めました。海図の場所は架空です。' },
  '振動片の周波数計：合った1枚だけが、大きくゆれる': { checked:CK, source:[['ケニヨン大学：古い実験器具（31枚の周波数計・英語）', 'https://physics.kenyon.edu/EarlyApparatus/Electricity/Frequency_Meter/Frequency_Meter.html'], ['米国特許 1416550（英語）', 'https://patents.google.com/patent/US1416550A/en'], ['Wikipedia：Frequency meter（英語）', 'https://en.wikipedia.org/wiki/Frequency_meter']], verify:'0.5Hzずつの片を並べること、先を白くぬり、ゆれると細長く見えることは資料のとおりです。片の数（21枚）と、ゆれの育つ速さは見本用です。電気の1周に1回引かれる作りとして描きました。発電所の電気は、ふだんこれほど大きくは変わりません。' },
});
})();
