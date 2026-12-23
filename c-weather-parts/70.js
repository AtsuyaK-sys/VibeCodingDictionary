/* ---------- オーロラ（シェーダー・夜の湖） ---------- 高さごとに輪切りにした光を、下から上へ足していく。長さの1は約100km */
items.push({ name:'オーロラ：静かな弧が巻きこんで、ほどける', en:'Auroral Breakup', h:430, wide:true, tags:['シェーダー', '夜空', 'ゆらぎ', '巻きこむ'],
  init:(el) => { const LOOP = 27; let cap = null, txt = ''; const word = [[0, '静かな1本の弧'], [5.5, 'たてのすじが走る'], [9.5, 'ひだが巻きこむ'], [16, 'ちぎれて、ほどける'], [23, '静かな1本の弧']];
    return MX.shade(el, `
    float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
    vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }
    // 上から見た平面に、まっすぐな線を1本置き、大きな渦で巻く。wd が大きいほど、線が折り返して重なる。戻り値は（線に沿った場所, 線からの遠さ）
    const float SP = 2.5;
    float base(vec2 p, float t){ return p.y - 1.86 - .14 * sin(p.x * .5 + t * .06) - uShift; }
    vec2 field(vec2 p, float wd, float t){ p.y = base(p, t); float x = p.x + t * .05 + .55, id = floor(x / SP + .5); vec2 q = vec2(x - id * SP, p.y), sum = vec2(0.);
      for (int k = -1; k <= 1; k++){ float n = id + float(k); vec2 d = q - vec2(float(k) * SP + (h1(vec2(n, 3.)) - .5) * .3, 0.); d.y *= 1.15; float r2 = dot(d, d), a = wd * (.8 + .4 * h1(vec2(n, 9.))) * exp(-r2 * 1.9); sum += rot(d, a) - d; }
      q += sum; return vec2(q.x + id * SP, q.y); }
    void mainImage(out vec4 o, in vec2 px){
      vec2 uv = (px - .5 * uRes) / uRes.y; float hz = -.29, t = uT; float lake = step(uv.y, hz); vec2 v = uv; if (lake > .5){ v.y = hz + (hz - uv.y) * 2.7; float k = (hz - uv.y); v.x += (ns(vec2(uv.x * 9., k * 90. / (k + .1) + t * .5)) - .5) * .035 * (.2 + k * 3.); v.y += (ns(vec2(uv.x * 14. + 7., k * 160. / (k + .08) - t * .4)) - .5) * .03; }
      vec3 d = normalize(vec3(v.x * uX, (v.y - hz) * 1.62 + .02, 1.)); d.y = max(d.y, .012);
      vec3 sky = mix(vec3(.045, .085, .13), vec3(.012, .024, .055), smoothstep(0., .5, d.y)) + vec3(.09, .06, .03) * exp(-d.y * 16.);
      vec3 sum = vec3(0.); float j = h1(px + fract(t) * 17.); vec2 pf = vec2(0.);
      const int N = 52; for (int i = 0; i < N; i++){ float u = (float(i) + .35 + j * .3) / float(N), h = .98 + 2.5 * u * u + u * .25, w = (5. * u + .25) / float(N) * 2.2; vec2 p = d.xz / d.y * h; if (p.y > 9.) continue;
        // 緑：いまの形。下のふちは鋭く、上へ行くほど淡い
        vec2 f = field(p, uWind, t); float wid = .06 + .05 * u;
        // 1段で線を飛びこえる所は、そのぶん線を太く・淡くする（点々にならない）
        vec2 df = i == 0 ? vec2(0.) : abs(f - pf); pf = f; df.y += .35 * uPatch * df.x; df = min(df, vec2(.7)); float we = sqrt(wid * wid + 2.2 * df.y * df.y), soft = 1. / (1. + 160. * df.x * df.x);
        // ほどける：線を切れ目で分け、切れはしごとに前後へ離しながら縮める
        float cl = floor(f.x * 1.35), cu = abs(fract(f.x * 1.35) - .5) * 2., cut = mix(1., smoothstep(1. - uPatch * .7, 1. - uPatch * .7 - .42, cu), step(.001, uPatch)); f.y += (h1(vec2(cl, 4.)) - .5) * uPatch * uPatch * 1.9 + (fract(f.x * 1.35) - .5) * uPatch * .5 * (h1(vec2(cl, 8.)) - .5);
        float line = exp(-f.y * f.y / (we * we)) * wid / we, sheet = exp(-sqrt(f.y * f.y + df.y * df.y) * 5.) * .16;
        float ray = mix(.5, ns(vec2(f.x * 13. + t * uRun, 2. + t * .35)), 1. / (1. + 40. * df.x * df.x)) * .6 + mix(.5, ns(vec2(f.x * 34. - t * uRun * 1.6, 9.)), soft) * .4; ray = mix(.6, pow(ray, 2.6) * 3.6, uRay);
        float along = .6 + .4 * smoothstep(-1.2, .6, sin(f.x * .7 - t * .16)); 
        float g = (line * ray + sheet) * along * cut * uBright, top = mix(2.3, 1.7, clamp(uRay * 1.2, 0., 1.)) - .5 * (1. - uRay * ray) * uRay;
        float lift = .55 * (1. - cut), prof = smoothstep(.98, 1.05 + lift, h - lift * .5) * exp(-(h - 1.) * top * 1.55); sum += vec3(.26, .98, .43) * g * prof * w * 6.; sum += vec3(.62, .2, .85) * g * smoothstep(1.12, 1., h) * uEdge * w * 3.;
        // 次の弧：ほどけるあいだに、もとの場所へうすく戻ってくる
        float b0 = base(p, t); sum += vec3(.26, .98, .43) * (exp(-b0 * b0 / (wid * wid)) * .6 + exp(-abs(b0) * 5.) * .16) * uNew * smoothstep(.98, 1.05, h) * exp(-(h - 1.) * 3.4) * w * 6.;
        // 赤：高い所だけ。遅れて光るので、広くぼけて、形の変化にゆっくり付いてくる
        vec2 r = field(p, uLag, t - 1.5); float rw = .36 + .3 * u; sum += vec3(.78, .1, .19) * exp(-r.y * r.y / (rw * rw)) * smoothstep(1.5, 2.5, h) * smoothstep(3.75, 2.7, h) * w * uRed * .34 * (.4 + .6 * along); }
      sum = 1. - exp(-sum * 1.25); vec3 c = sky + sum * smoothstep(.0, .1, d.y); if (lake > .5) c = c * mix(.72, .4, clamp((hz - uv.y) * 4., 0., 1.)) + vec3(.004, .012, .016);
      o = vec4(c + (h1(px + 5.) - .5) / 200., 1.); }`,
    { dpr:.7, uniforms:{ uX:1.7, uWind:.0, uLag:0, uBright:.6, uRay:0, uPatch:0, uEdge:0, uRed:.4, uRun:.5, uShift:0, uNew:0 }, still:14.6, cls:'mx-c-weather-aurora', label:'夜の湖の上で、静かな緑の弧が明るくなり、カーテンのように巻きこんで、ちぎれて消えるオーロラ',
      setup:(S) => { const { U, box } = S, w = box.clientWidth, h = box.clientHeight, d = Math.min(2, devicePixelRatio || 1), nar = w < 600; if (nar) U.uX.value = 2.5;
        // 手前の森と星は、はっきりした別の絵を重ねる
        const fg = sprite(w, h, d, (c) => { const R = rng(9), hz = h * .79; for (let i = 0; i < (nar ? 90 : 240); i++){ const y = Math.pow(R(), .8) * hz * .92, r = .4 + Math.pow(R(), 6) * 1.1; c.fillStyle = `rgba(235,242,255,${.25 + R() * .55})`; c.beginPath(); c.arc(R() * w, y, r, 0, TAU); c.fill(); }
          c.fillStyle = '#0a151b'; c.beginPath(); c.moveTo(0, hz + 1); for (let x = 0; x <= w; x += 4) c.lineTo(x, hz - h * .035 - h * .045 * (.5 + .5 * noise(x / h * 1.6, 5)) - h * .012 * noise(x / h * 9, 2)); c.lineTo(w, hz + 1); c.fill(); c.fillStyle = 'rgba(160,215,205,.12)'; c.fillRect(0, hz, w, 1.4);
          // もみの木。1本ずつ、枝の段をずらす
          const fir = (x, y, H) => { c.fillStyle = '#04090c'; c.beginPath(); c.moveTo(x, y - H); const n = Math.round(9 + H / 14); for (const s of [1, -1]){ for (let i = 0; i < n; i++){ const a = s > 0 ? (i + 1) / n : 1 - i / n, W = H * .19 * Math.pow(a, .85) * (.75 + R() * .5); if (s > 0){ c.lineTo(x + W, y - H * (1 - a) + H * .025); c.lineTo(x + W * .45, y - H * (1 - a) - H * .004); } else { c.lineTo(x - W * .45, y - H * (1 - a) - H * .004); c.lineTo(x - W, y - H * (1 - a) + H * .025); } } } c.closePath(); c.fill(); };
          const row = nar ? [[-.02, .42], [.07, .3], [.15, .2], [.93, .36], [1.02, .5]] : [[-.005, .5], [.035, .36], [.07, .44], [.105, .27], [.135, .33], [.165, .18], [.84, .2], [.875, .33], [.91, .26], [.95, .47], [.99, .38]]; for (const [x, H] of row) fir(x * w, h * 1.03, h * H * 1.05);
          c.fillStyle = '#04090c'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * .93); c.quadraticCurveTo(w * .12, h * .945, w * .24, h); c.moveTo(w, h); c.lineTo(w, h * .93); c.quadraticCurveTo(w * .88, h * .945, w * .77, h); c.fill(); }); box.append(fg); cap = document.createElement('p'); cap.className = 'mx-c-weather-cap'; box.append(cap);
        S.sim = (dt, time) => { const t = mod(time, LOOP), Z = Math.floor(time / LOOP), on = sm(-3, 1, t) * 1, u = (n, v) => { U[n].value = v; };
          const wind = (q) => 4.6 * Math.pow(sm(7, 16, q), 1.1); u('uWind', wind(t)); u('uLag', wind(t - 2.5) * .8);
          u('uBright', track([[0, .75], [4.5, .75], [7.5, 1.15], [10, 1.3], [19.5, 1.5], [21.6, 1.25], [24, 0], [LOOP, 0]], t, ease.inOutSine)); u('uNew', track([[0, 0], [21.2, 0], [25, .75], [LOOP, .75]], t, ease.inOutSine)); u('uRay', track([[0, .22], [4.5, .34], [8, .85], [15, 1], [21, .8], [LOOP, .22]], t, ease.inOutSine)); u('uPatch', sm(15.2, 23, t)); u('uEdge', track([[0, .25], [5, .25], [10, 1], [16, 1], [19, 0], [LOOP, 0]], t, ease.inOutSine));
          u('uRed', track([[0, .28], [7, .3], [13, .9], [18, 1], [23.5, .28], [LOOP, .28]], t, ease.inOutSine)); if (t > 24) u('uLag', 0);
          let s = ''; for (const [a, b] of word) if (t >= a) s = b; if (s !== txt) cap.textContent = txt = s; }; S.sim(0, 0); } }); } });

