
/* ---------- 船のくさび波（シェーダー・空からの写真） ---------- 波の表は1回だけ計算し、長さを船ごとに変えて足す。長さは m */
items.push({ name:'船の波のくさび：速さがちがっても同じ角度', en:'Kelvin Wake', h:440, wide:true, tags:['シェーダー', '水面', '真上から', '写真風'],
  desc:'船のうしろに開く波のくさびは、<b>速い船でも遅い船でも、同じ約39度</b>です。変わるのは、うしろに並ぶ山の間隔だけ。間隔は速さの2乗で広がります。白い船が木の舟を追いこす時、大きさのちがう同じ形のくさびが重なり、交わった所に細かい網目ができます。くさびの両ふちでは、横にのびる波と、羽のように開く波が出会って、いちばん高くなります。動く物のあとに形が残る見せ方は、地図の移動の線や、つまみを動かした時のあとの光に使えます。',
  init:(el) => shade(el, 'uniform sampler2D uTex;' + NS + `
    vec2 rt(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
    // 船 b（位置 xy, 向き, 波の長さ）のうしろの波。返り値は（高さ, 傾き x, 傾き y）
    vec3 wake(vec2 p, vec4 b, float amp){ vec2 q = rt(p - b.xy, -b.z); q.x = -q.x; vec2 u = vec2(q.x / b.w / XM + .02, abs(q.y) / b.w / YM); if (u.x < 0. || u.x > 1. || u.y > 1.) return vec3(0.); vec3 w = texture2D(uTex, u).xyz; w.yz *= vec2(-1., sign(q.y)); w.yz = rt(w.yz, b.z); float fd = smoothstep(1., .62, u.x) * smoothstep(1., .85, u.y); return vec3(w.x * b.w, w.yz) * amp * fd; }
    // 船尾の泡：水に置いてきた物なので、もようは水と一緒に止まっている
    float wash(vec2 p, vec4 b, float L, float B){ vec2 q = rt(p - b.xy, -b.z); float x = -q.x - L * .9; if (x < -L * .2) return 0.; float wd = B * (.42 + .1 * sqrt(max(x, 0.))), n = ns(p * 1.7) * .5 + ns(p * 4.3) * .3 + ns(p * 9.) * .2; return smoothstep(wd, wd * .3, abs(q.y) + (n - .5) * B * .5) * exp(-max(x, 0.) / (L * 2.6)) * smoothstep(.2, .75, n + .28 * exp(-max(x, 0.) / L)) * smoothstep(-L * .2, 0., x); }
    float ray(vec2 p, vec4 b, float w){ vec2 q = rt(p - b.xy, -b.z); q = vec2(-q.x, abs(q.y)); if (q.x < 0.) return 0.; vec2 e = vec2(.9428, .3333); float t = dot(q, e), d = abs(q.x * e.y - q.y * e.x); return smoothstep(w, w * .35, d) * step(.45, fract(t / (w * 9.))) * smoothstep(0., 3., t) * smoothstep(uLen, uLen * .7, t); }
    void mainImage(out vec4 o, in vec2 px){ float m = 1. / uPx, d = uRes.x / uW0; vec2 s = (px - .5 * uRes) / d * m, p = rt(s, uRot) + uCam;
      vec3 a = wake(p, uB1, .42), b = wake(p, uB2, .4) * uA2 + wake(p, uB3, .4) * uA3, w = a + b; vec2 g = w.yz;
      // もとからある小さな波。風の向きにそろった細かい傾き
      float t = uT; vec2 r = vec2(0.); for (int i = 0; i < 5; i++){ float f = float(i), k = .55 * pow(1.75, f), an = .5 + .9 * sin(f * 2.4); vec2 dr = vec2(cos(an), sin(an)); float ph = dot(p, dr) * k - sqrt(9.8 * k) * t * uTS + 5. * ns(p * .06 + f * 9.); r += dr * cos(ph) * .03 * (.5 + ns(p * .11 + f * 3.)); }
      float e = .1; vec2 q = p * 1.5 + vec2(t * .35, t * .2); float n0 = ns(q) + .5 * ns(q * 2.3 + 3.); r += .1 * vec2(ns(q + vec2(e, 0.)) + .5 * ns((q + vec2(e, 0.)) * 2.3 + 3.) - n0, ns(q + vec2(0., e)) + .5 * ns((q + vec2(0., e)) * 2.3 + 3.) - n0) / e * .8;
      g += r; vec2 L = normalize(rt(uSun, uRot)); float f = dot(g, L);
      // 低い日ざし：日に向いた面は空を映して明るく、反対の面は深い色が見える
      vec3 deep = vec3(.018, .115, .15), mid = vec3(.045, .245, .285), hi = vec3(.62, .78, .76); vec3 c = mix(mid, deep, smoothstep(0., -.4, f)); c = mix(c, vec3(.2, .47, .49), smoothstep(0., .3, f)); c = mix(c, hi, smoothstep(.18, .85, f) * .85); c += vec3(.03, .07, .05) * clamp(w.x * .8, -.4, 1.);
      c *= .9 + .2 * ns(p * .035 + 4.); float gl = smoothstep(.78, 1.05, f + .36 * h1(floor(p * 11.) + floor(t * 3.))); c += vec3(1., .95, .82) * gl * .3 * smoothstep(.35, .7, f);
      float fm = max(wash(p, uB1, 7., 2.1), max(wash(p, uB2, 12., 3.6), wash(p, uB3, 12., 3.6))); c = mix(c, vec3(.9, .95, .93), fm * .85);
      float ln = max(ray(p, uB1, 2.2 * m), max(ray(p, uB2, 2.2 * m), ray(p, uB3, 2.2 * m))) * uLine; c = mix(c, vec3(1., .86, .3), ln);
      vec2 v = (px / uRes - .5); c *= 1. - .5 * dot(v, v); o = vec4(pow(c, vec3(.94)), 1.); }`.replace(/XM/g, '13.').replace(/YM/g, '4.9'),
    { dpr:1.5, uniforms:{ uW0:1000, uPx:8.8, uRot:0, uCam:[0, 0], uTS:1, uSun:[-.97, .24], uA2:1, uA3:1, uB1:[0, 0, 0, 6], uB2:[0, 0, 0, 30], uB3:[0, 0, 0, 30], uLen:60, uLine:1 }, still:3.2, label:'真上から見た海。大きさのちがう2せきの船が、同じ角度のくさび形の波を引いて進み、波が重なって網目になる',
      setup:(S) => { const { T, U, box } = S, w = box.clientWidth, h = box.clientHeight, nar = w < 600, say = caption(box, 'mx-s-wave-lt mx-s-wave-low'), G = 9.8, V1 = 3.4, V2 = 6.8, L1 = TAU * V1 * V1 / G, L2 = TAU * V2 * V2 / G, XM = 13, YM = 4.9, NX = 768, NY = 256;
        // いろいろな向きの波を足す。船と一緒に進める波だけなので、向き th の波は、長さが cos²th 倍に決まる
        const A = new Float32Array(NX * NY), B = new Float32Array(NX * NY), C = new Float32Array(NX * NY), NT = 300, tm = 1.24;
        for (let n = 0; n < NT; n++){ const u = (n + .5) / NT * 2 - 1, th = u * tm, c = Math.cos(th), k = TAU / (c * c), kx = k * c, ky = k * Math.sin(th), am = Math.exp(-Math.pow(k / TAU, 2) * .016) * (1 - Math.pow(Math.abs(u), 6)) * .16 * (1 + .25 * Math.sin(th) ** 2), dx = XM / NX, cr = Math.cos(kx * dx), sr = Math.sin(kx * dx), dth = 2 * tm / NT;
          for (let j = 0; j < NY; j++){ const p0 = ky * (j / NY * YM) + kx * -.02 * XM + .6; let q = Math.cos(p0) * am * dth, r = Math.sin(p0) * am * dth, i = j * NX; for (let x = 0; x < NX; x++, i++){ A[i] += q; B[i] -= r * kx; C[i] -= r * ky; const z = q * cr - r * sr; r = r * cr + q * sr; q = z; } } }
        const tex = halfTex(T, NX, NY); for (let j = 0; j < NY; j++) for (let x = 0; x < NX; x++){ const i = j * NX + x, X = (x / NX - .02) * XM, Y = j / NY * YM, f = sm(-.05, .5, X + .1) * (1 - sm(.345 * X + .16, .385 * X + .5, Y)); tex.put(i, A[i] * f, B[i] * f, C[i] * f, 1); } tex.t.needsUpdate = true; U.uTex = { value:tex.t }; S.offs.push(() => tex.t.dispose());
        const PX = nar ? 5.6 : 8.8, d = Math.min(2, devicePixelRatio || 1), TS = 1.9; U.uW0.value = w; U.uPx.value = PX; U.uTS.value = 1; if (nar) U.uSun.value.set(-.24, -.97); U.uRot.value = nar ? -PI / 2 + .06 : .05; U.uLen.value = nar ? 46 : 74;
        const boat = (L, B, fast) => { const M = 1.5, c = sprite((L + M * 2) * PX, (B + M * 2) * PX, d * 1.5, (g) => { g.scale(PX, PX); g.translate(M, M + B / 2);
            const hull = (k, o = 0) => { const b = B / 2 * k, i = L * (1 - k) * .3; g.beginPath(); g.moveTo(i + o, -b * .82); g.bezierCurveTo(L * .4, -b * 1.1, L * .8, -b * 1.0, L - i * 1.6, 0); g.bezierCurveTo(L * .8, b * 1.0, L * .4, b * 1.1, i + o, b * .82); g.quadraticCurveTo(i - L * .015 + o, 0, i + o, -b * .82); g.closePath(); };
            g.save(); g.translate(.35, .55); g.fillStyle = 'rgba(2,20,28,.5)'; g.filter = 'blur(3px)'; hull(1.02); g.fill(); g.restore(); g.filter = 'none';
            if (fast){ g.fillStyle = '#f7f6f1'; hull(1); g.fill(); g.lineWidth = .16; g.strokeStyle = '#c9402b'; hull(.93); g.stroke(); g.fillStyle = '#d9cdb4'; hull(.78); g.fill(); g.strokeStyle = 'rgba(120,95,60,.35)'; g.lineWidth = .05; for (let y = -B / 2; y < B / 2; y += .28){ g.beginPath(); g.moveTo(L * .1, y * .62); g.lineTo(L * .74, y * .62); g.stroke(); }
              g.fillStyle = 'rgba(20,30,40,.35)'; g.fillRect(L * .3 + .15, -B * .27 + .3, L * .36, B * .54); g.fillStyle = '#fdfdfb'; g.beginPath(); g.roundRect(L * .3, -B * .28, L * .35, B * .56, .5); g.fill(); g.fillStyle = '#274653'; g.beginPath(); g.roundRect(L * .56, -B * .23, L * .07, B * .46, .3); g.fill(); g.fillStyle = '#dfe3e2'; g.beginPath(); g.roundRect(L * .34, -B * .18, L * .17, B * .36, .3); g.fill(); g.fillStyle = '#c9402b'; g.beginPath(); g.arc(L * .42, 0, .42, 0, TAU); g.fill(); }
            else { g.fillStyle = '#6f4425'; hull(1); g.fill(); g.fillStyle = '#c08a52'; hull(.84); g.fill(); g.fillStyle = '#8a5a31'; hull(.7); g.fill(); g.fillStyle = '#c9975e'; for (const x of [.24, .46, .68]) g.fillRect(L * x, -B * .4, .42, B * .8); g.fillStyle = 'rgba(30,20,10,.4)'; g.beginPath(); g.ellipse(L * .36 + .15, .25, .5, .62, 0, 0, TAU); g.fill(); g.fillStyle = '#d8432c'; g.beginPath(); g.ellipse(L * .36, 0, .42, .62, 0, 0, TAU); g.fill(); g.fillStyle = '#efe2bd'; g.beginPath(); g.arc(L * .37, 0, .34, 0, TAU); g.fill(); } });
          c.style.cssText = `position:absolute;left:0;top:0;width:${(L + M * 2) * PX}px;height:${(B + M * 2) * PX}px;transform-origin:${(M + L) * PX}px ${(M + B / 2) * PX}px`; box.append(c); return (x, y, a) => { const r = U.uRot.value, cx = x - U.uCam.value.x, cy = y - U.uCam.value.y, sx = Math.cos(r) * cx + Math.sin(r) * cy, sy = -Math.sin(r) * cx + Math.cos(r) * cy; c.style.transform = `translate(${w / 2 + sx * PX - (M + L) * PX}px,${h / 2 - sy * PX - (M + B / 2) * PX}px) rotate(${-(a - r)}rad)`; }; };
        const slow = boat(7, 2.1, false), f1 = boat(12, 3.6, true), f2 = boat(12, 3.6, true), half = (nar ? h : w) / 2 / PX, gap = half * 3.6, rel = (V2 - V1) * TS;
        S.sim = (dt, t) => { const x1 = V1 * TS * t, s = mod(t * rel + half * .92, gap), xa = x1 + s - half * 1.12, xb = xa + (s > gap / 2 ? -gap : gap) , ha = .05, yo = (x) => (nar ? 5 : 10) + (x - x1) * ha, y1 = nar ? -8 : -7;
          U.uCam.value.set(x1 - half * (nar ? .1 : .18), 0); U.uB1.value.set(x1 + half * .28, y1, -.02, L1); U.uB2.value.set(xa, yo(xa), ha, L2); U.uB3.value.set(xb, yo(xb), ha, L2); slow(x1 + half * .28, y1, -.02); f1(xa, yo(xa), ha); f2(xb, yo(xb), ha);
          const near = [xa, xb].map(x => x - x1 - half * .28), both = near.some(q => q > -half * .85 && q < half * .8); [U.uA2, U.uA3].forEach((a, i) => { a.value = 1 - .92 * sm(half * .7, half * 1.5, near[i]); }); U.uLine.value = damp(U.uLine.value, both ? .85 : .55, 3, dt);
          say(both ? '速さは2倍ちがう<small>くさびの角度は、どちらも約39°</small>' : '遅い舟のくさびも、約39°<small>山の間隔だけが、速い船の 4分の1</small>'); }; S.sim(0, 0); } }),
  recipe:[['船の速さ', '木の舟 毎秒3.4m、白い船 毎秒6.8m（2倍）。見本では1.9倍の早回し'], ['山の間隔', '2π×速さ²÷9.8。木の舟 7.4m、白い船 29.6m（4倍）'], ['くさび', '片側19.5度、合わせて約39度。黄色の点線'], ['波の足し方', '船と一緒に進む300の向きの波を足して、768×256の表にする。向き θ の波は、長さを cos²θ 倍にする'], ['日ざし', '船のうしろから低くさす。日に向いた面 #9ec7c2、反対の面 #051d26'], ['大きさ', '1mを8.8px（スマホ5.6px）。舟は7m、船は12m']],
  reduce:'2せきのくさびが重なった1枚で止めます。',
  prompt:`真上から撮った海の写真のような画面で、2せきの船が引く「くさび形の波」を、WebGL のシェーダーで作ってください。
・主役：速さが2倍ちがう船でも、うしろの波が開く角度は同じ約39度（片側19.5度）になること。山の間隔だけが、速さの2乗で4倍ちがう。
・波の作り方：船の進む向きから角度 θ（−71°〜71°）だけ傾いた波を300本足す。向き θ の波の長さは λ×cos²θ、λ＝2π×速さ²÷9.8。船の先から、うしろへ x、横へ y の場所の高さは Σ cos(2π/(λcos²θ)×(x cosθ＋y sinθ))。短すぎる波は弱める。最初に1回だけ計算して表にし、傾きも一緒にしまっておく。毎コマは、この表を船ごとの λ で伸び縮みさせて読み、傾きを足す。
・木の舟（長さ7m、赤い服の人が1人）は毎秒3.4m、白い船（長さ12m、赤い線）は毎秒6.8m。画面は木の舟について行き、白い船が左から来て追いこし、右へ抜ける。2つの波が重なった所は網目になる。白い船が抜けたら、その波は早めに弱め、木の舟のくさびだけを見せる。
・水の色は、船のうしろからの低い日ざしで決める（くさびの両方の腕に、同じように明暗が付く）。日に向いた面は空を映した #9ec7c2、反対の面は深い #051d26、平らな所は #0b3e49。風の小さなさざ波を足す。船尾の泡は白く、水に置いてきた物として、その場に残って薄れる。
・船の先から、片側19.5度の黄色い点線を引く。左上の文は、2せきが画面に入っているかどうかで変える。`,
  code:`// 船と一緒に進める波だけを、向きを変えて足す
for (const th of angles){                     // −71°〜71°
  const k = 2 * PI / Math.cos(th) ** 2;       // 長さは λ を1として
  height += weight(k) * Math.cos(k * (x * Math.cos(th) + y * Math.sin(th)));
}
// λ は速さの2乗。角度には速さが入らない
const lambda = 2 * PI * speed ** 2 / 9.8;
slope += texture2D(table, behindShip / lambda).yz;` });
