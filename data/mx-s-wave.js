/* 波・弦・信号の動き表現集 — 波と干渉
   広がる波・重なる波。どれも、模様を描くのではなく「波を足す・解く」計算から絵を作る。
   背景と描き方は1件ごとに変える：2色刷り／空からの写真／水のかたまり／水銀の皿／絣の布／影の写真／シャボン膜／切り紙／石こう。 */
(function(){
const { TAU, clamp, lerp, inv, damp, mod, ease, track, rng, noise, fbm } = MX, PI = Math.PI;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
// 見出し1行。文は時刻ではなく、計算した状態から決めて say() に渡す
const caption = (box, cls = '') => { const p = document.createElement('p'); p.className = 'mx-s-wave-cap ' + cls; box.append(p); let old = ''; return (s) => { if (s !== old) p.innerHTML = old = s; }; };
// 自動で動いている間、つまみの位置と数字を今の値に合わせる（さわった後は、つまみが主）
const follow = (el, i, v, txt) => { const r = el.querySelectorAll('.mx-sl')[i]; if (!r) return; const a = r.children[1], b = r.children[2]; if (Math.abs(a.value - v) >= +a.step * .5) a.value = v; if (b.textContent !== txt) b.textContent = txt; };
// シェーダーで使う共通の関数
const NS = `float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
`;
// 数の表を、なめらかに読める絵（テクスチャ）にする。a は RGBA の並び
const halfTex = (T, w, h, wrap) => { const d = new Uint16Array(w * h * 4), t = new T.DataTexture(d, w, h, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = wrap || T.ClampToEdgeWrapping; const H = T.DataUtils.toHalfFloat; return { t, d, put(i, a, b, c, e){ d[i * 4] = H(a); d[i * 4 + 1] = H(b); d[i * 4 + 2] = H(c); d[i * 4 + 3] = H(e); } }; };
// MX.shade に、終わる時の片付け（S.offs）を足したもの
const shade = (el, frag, o) => { const offs = [], set = o.setup, stop = MX.shade(el, frag, { ...o, setup:(S) => { S.offs = offs; set(S); } }); return () => { stop(); offs.forEach(f => f()); }; };

/* ---------- 2つの波紋（シェーダー・2色の網点刷り） ---------- 長さは画素。波の長さ L、点の間隔は L の倍数で決める */
items.push({ name:'2つの波紋：動かない静かな筋', en:'Two-Source Interference', h:450, wide:true, tags:['シェーダー', '干渉', '網点', '2色刷り'],
  desc:'2つの点が同じ拍で水を打つと、輪は外へ走り続けるのに、<b>紙の白が残る「静かな筋」だけは、その場から動きません</b>。片方の山と、もう片方の谷がいつも同時に届く場所だからです。朱色の点は水面が高い所、青い点は低い所で、点が大きいほど大きくゆれています。下の帯は、紙の手前の端を横から見た水の高さです。2つの点を離すと、筋が増えて扇が開きます。流れ続ける物の中に動かない形が見える絵は、音楽の画面や、展覧会の告知の背景に向いています。',
  init:(el) => { let st = null, touched = false; const V = MX.shade(el, NS + `
    vec2 S1, S2; float K, W;
    float wave(vec2 p){ float a = length(p - S1), b = length(p - S2), A = 1. / sqrt(1. + a / 60.), B = 1. / sqrt(1. + b / 60.); return (A * cos(K * a - W) + B * cos(K * b - W - uPh)) / (A + B); }
    float env(vec2 p){ float a = length(p - S1), b = length(p - S2); return abs(cos((K * (a - b) + uPh) * .5)); }
    // 1色ぶんの版。斜めの網目の、ますの真ん中で波の高さを読み、点の大きさにする
    float plate(vec2 p, float ang, float sg, float cell){ float c = cos(ang), s = sin(ang); mat2 R = mat2(c, s, -s, c); vec2 q = R * p / cell, id = floor(q) + .5, best = vec2(9.); float m = 0.;
      vec2 ce = (id * cell) * R; float h = max(0., sg * wave(ce) - .13) / .87, r = .74 * pow(h, .55); float d = length(q - id); m = smoothstep(r + .07, r - .07, d) * step(.05, r);
      return m; }
    void mainImage(out vec4 o, in vec2 px){ float d = uRes.x / uW0; vec2 p = px / d; float H = uRes.y / d; p.y = H - p.y; K = 6.28318 / uL; W = uT * 6.28318 * uHz; S1 = uC - vec2(uSep * uL * .5, 0.); S2 = uC + vec2(uSep * uL * .5, 0.);
      vec3 paper = vec3(.953, .918, .839) * (.985 + .03 * ns(p * .9) * ns(p * .23 + 7.)), red = vec3(.905, .27, .16), blue = vec3(.1, .235, .47); vec3 c = paper; float cut = H - uCut;
      float g1 = .86 + .14 * smoothstep(.2, .55, ns(p * 1.7)), g2 = .84 + .16 * smoothstep(.2, .6, ns(p * 1.3 + 40.));
      if (p.y < cut){ float a = plate(p + vec2(.7, -.5), .262, 1., uCell), b = plate(p, 1.309, -1., uCell); c = mix(c, c * red * 1.06, a * g1); c = mix(c, c * blue * 1.06, b * g2);
        // 打つ棒の先
        for (int i = 0; i < 2; i++){ vec2 s = i == 0 ? S1 : S2; float r = length(p - s); c = mix(c, paper, smoothstep(13., 12., r)); c = mix(c, blue, smoothstep(8.5, 7.5, r)); } }
      else { // 手前の端を切った面。波の高さをそのまま形にする
        float x = p.x, mid = cut + uCut * .46, amp = uCut * .3, h = wave(vec2(x, cut)), y = mid - h * amp, e = env(vec2(x, cut)) * amp; float ln = .5 + .5 * sin((p.y - y) * 1.5);
        float fill = smoothstep(-.8, .8, p.y - y); c = mix(paper, blue, fill * g2 * mix(1., .86 + .14 * ln, smoothstep(6., 30., p.y - y)));
        float ed = min(abs(p.y - (mid - e)), abs(p.y - (mid + e))); vec3 ec = mix(red, vec3(.98, .72, .6), fill); c = mix(c, ec, smoothstep(1.5, .6, ed) * step(.5, fract(x / 9.)));
        c = mix(c, paper, smoothstep(2.6, 1.8, p.y - cut)); }
      o = vec4(c, 1.); }`,
    { dpr:2, uniforms:{ uW0:1000, uL:46, uHz:.55, uSep:2, uPh:0, uC:[500, 215], uCut:92, uCell:9 }, still:3, cls:'mx-s-wave-riso', label:'2色刷りの紙に、2つの点から広がる輪が重なり、打ち消し合う筋だけが白い扇形に残る絵',
      setup:(S) => { const { U, box } = S, w = box.clientWidth, h = box.clientHeight, nar = w < 600, say = caption(box, 'mx-s-wave-ink'); U.uW0.value = w; U.uCut.value = nar ? 78 : 92; U.uL.value = nar ? 34 : 46; U.uCell.value = nar ? 6 : 8; U.uC.value.set(w / 2, (h - U.uCut.value) * (nar ? .74 : .8));
        let sep = 1.9, ph = 0;
        S.sim = (dt, t) => { const auto = 1.9 + 1.45 * (.5 - .5 * Math.cos(t * TAU / 18)); sep = damp(sep, touched ? st.sep : auto, 5, dt); ph = damp(ph, touched ? st.ph * PI / 180 : 0, 5, dt); U.uSep.value = sep; if (!touched) follow(el, 0, sep, sep.toFixed(1) + '倍'); U.uPh.value = ph;
          // 打ち消す筋の数：道のりの差が、波の長さの (整数＋1/2) 倍になる所。2つの点の間を横切る本数を数える
          const p = ph / TAU; let n = 0; for (let m = -9; m < 9; m++){ const q = m + .5 - p; if (Math.abs(q) < sep) n++; } say(`静かな筋 ${n}本<small>点の間は、波の長さの ${sep.toFixed(1)}倍</small>`); }; S.sim(0, 0); } });
    st = MX.panel(el, [['sep', '点の間', 1, 4, .1, 2, v => v.toFixed(1) + '倍'], ['ph', '右を遅らせる', 0, 360, 10, 0, v => v + '°']], () => { touched = true; }); return V; },
  recipe:[['波', '長さ46px（スマホ34px）、1秒に0.55回。2つの点は同じ拍で打つ'], ['重ね方', '2つの点からの距離 a・b で cos を出して足す。遠いほど √ で弱くする'], ['点の間', '18秒かけて、波の長さの 1.9倍 → 3.35倍 → 1.9倍'], ['網点', '8px のます。山の版は15°、谷の版は75°に傾ける。半径はますの 0.74 ×（高さの0.55乗）。高さが 0.13 より小さい所には点を打たない'], ['色', '紙 #f3ead6、朱 #e74529、青 #1a3c78'], ['下の帯', '高さ92px。点線は、その場所でゆれる最大の高さ']],
  reduce:'筋が扇形にそろった1枚で止めます。つまみは使えます。',
  prompt:`2つの波紋が重なってできる「動かない筋」を、2色刷りのポスターのような絵で、WebGL のシェーダーで作ってください。
・紙は #f3ead6、インクは朱 #e74529 と青 #1a3c78 の2色だけ。光やぼかしは使わない。
・画面の中央の下寄りに、波を打つ点を2つ横に並べる。波の長さは46px、1秒に0.55回打つ。ある場所の高さは、2つの点からの距離 a と b で cos(k×a − ω×t) と cos(k×b − ω×t) を出して足した値。遠いほど少し弱くする。
・高さを網点で刷る。8px のますごとに、ますの真ん中の高さを読み、高い所は朱の点、低い所は青の点を、高さが大きいほど大きく描く（いちばん高い所の13%より小さい所には打たない）。朱の網目は15°、青の網目は75°に傾け、版を1pxだけずらす。
・こうすると、2つの波がいつも打ち消す場所には点が出ず、紙の白い筋が扇形に残る。輪は外へ走り続けるのに、筋は動かない。ここが主役。
・画面の下92pxは、紙の手前の端を横から切った面にする。同じ計算の高さで青い水の形を塗り、ゆれる最大の高さを点線で重ねる。筋の所では点線が細くくびれ、水面が動かないことが見える。
・2つの点の間を、18秒かけて波の長さの1.9倍から3.35倍へ広げて戻す。筋が増えて扇が開く。左上に、今の筋の本数を出す。
・つまみで、点の間（1〜4倍）と、右の点を遅らせる角度（0〜360°）を変えられるようにする。`,
  code:`float wave(vec2 p){ // その場所の水の高さ
  float a = length(p - left), b = length(p - right);
  return .5 * (cos(k * a - w * t) + cos(k * b - w * t - delay));
}
// 網点：ますの真ん中の高さを、点の半径にする
vec2 cell = floor(rotate(p, angle) / 8.) + .5;
float r = .74 * pow(max(0., wave(center(cell)) - .13), .55);
ink = smoothstep(r + .07, r - .07, distance(p / 8., cell));` });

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
      vec3 a = wake(p, uB1, .42), b = wake(p, uB2, .4) + wake(p, uB3, .4), w = a + b; vec2 g = w.yz;
      // もとからある小さな波。風の向きにそろった細かい傾き
      float t = uT; vec2 r = vec2(0.); for (int i = 0; i < 5; i++){ float f = float(i), k = .55 * pow(1.75, f), an = .5 + .9 * sin(f * 2.4); vec2 dr = vec2(cos(an), sin(an)); float ph = dot(p, dr) * k - sqrt(9.8 * k) * t * uTS + 5. * ns(p * .06 + f * 9.); r += dr * cos(ph) * .03 * (.5 + ns(p * .11 + f * 3.)); }
      float e = .1; vec2 q = p * 1.5 + vec2(t * .35, t * .2); float n0 = ns(q) + .5 * ns(q * 2.3 + 3.); r += .1 * vec2(ns(q + vec2(e, 0.)) + .5 * ns((q + vec2(e, 0.)) * 2.3 + 3.) - n0, ns(q + vec2(0., e)) + .5 * ns((q + vec2(0., e)) * 2.3 + 3.) - n0) / e * .8;
      g += r; vec2 L = normalize(rt(vec2(-.76, .65), uRot)); float f = dot(g, L);
      // 低い日ざし：日に向いた面は空を映して明るく、反対の面は深い色が見える
      vec3 deep = vec3(.018, .115, .15), mid = vec3(.045, .245, .285), hi = vec3(.62, .78, .76); vec3 c = mix(mid, deep, smoothstep(0., -.4, f)); c = mix(c, vec3(.2, .47, .49), smoothstep(0., .3, f)); c = mix(c, hi, smoothstep(.18, .85, f) * .85); c += vec3(.03, .07, .05) * clamp(w.x * .8, -.4, 1.);
      c *= .9 + .2 * ns(p * .035 + 4.); float gl = smoothstep(.78, 1.05, f + .36 * h1(floor(p * 11.) + floor(t * 3.))); c += vec3(1., .95, .82) * gl * .3 * smoothstep(.35, .7, f);
      float fm = max(wash(p, uB1, 7., 2.1), max(wash(p, uB2, 12., 3.6), wash(p, uB3, 12., 3.6))); c = mix(c, vec3(.9, .95, .93), fm * .85);
      float ln = max(ray(p, uB1, 2.2 * m), max(ray(p, uB2, 2.2 * m), ray(p, uB3, 2.2 * m))) * uLine; c = mix(c, vec3(1., .86, .3), ln);
      vec2 v = (px / uRes - .5); c *= 1. - .5 * dot(v, v); o = vec4(pow(c, vec3(.94)), 1.); }`.replace(/XM/g, '13.').replace(/YM/g, '4.9'),
    { dpr:1.5, uniforms:{ uW0:1000, uPx:8.8, uRot:0, uCam:[0, 0], uTS:1, uB1:[0, 0, 0, 6], uB2:[0, 0, 0, 30], uB3:[0, 0, 0, 30], uLen:60, uLine:1 }, still:3.2, label:'真上から見た海。大きさのちがう2せきの船が、同じ角度のくさび形の波を引いて進み、波が重なって網目になる',
      setup:(S) => { const { T, U, box } = S, w = box.clientWidth, h = box.clientHeight, nar = w < 600, say = caption(box, 'mx-s-wave-lt'), G = 9.8, V1 = 3.4, V2 = 6.8, L1 = TAU * V1 * V1 / G, L2 = TAU * V2 * V2 / G, XM = 13, YM = 4.9, NX = 768, NY = 256;
        // いろいろな向きの波を足す。船と一緒に進める波だけなので、向き th の波は、長さが cos²th 倍に決まる
        const A = new Float32Array(NX * NY), B = new Float32Array(NX * NY), C = new Float32Array(NX * NY), NT = 300, tm = 1.24;
        for (let n = 0; n < NT; n++){ const u = (n + .5) / NT * 2 - 1, th = u * tm, c = Math.cos(th), k = TAU / (c * c), kx = k * c, ky = k * Math.sin(th), am = Math.exp(-Math.pow(k / TAU, 2) * .016) * (1 - Math.pow(Math.abs(u), 6)) * .16 * (1 + .25 * Math.sin(th) ** 2), dx = XM / NX, cr = Math.cos(kx * dx), sr = Math.sin(kx * dx), dth = 2 * tm / NT;
          for (let j = 0; j < NY; j++){ const p0 = ky * (j / NY * YM) + kx * -.02 * XM + .6; let q = Math.cos(p0) * am * dth, r = Math.sin(p0) * am * dth, i = j * NX; for (let x = 0; x < NX; x++, i++){ A[i] += q; B[i] -= r * kx; C[i] -= r * ky; const z = q * cr - r * sr; r = r * cr + q * sr; q = z; } } }
        const tex = halfTex(T, NX, NY); for (let j = 0; j < NY; j++) for (let x = 0; x < NX; x++){ const i = j * NX + x, X = (x / NX - .02) * XM, Y = j / NY * YM, f = sm(-.05, .5, X + .1) * (1 - sm(.345 * X + .16, .385 * X + .5, Y)); tex.put(i, A[i] * f, B[i] * f, C[i] * f, 1); } tex.t.needsUpdate = true; U.uTex = { value:tex.t }; S.offs.push(() => tex.t.dispose());
        const PX = nar ? 5.6 : 8.8, d = Math.min(2, devicePixelRatio || 1), TS = 1.9; U.uW0.value = w; U.uPx.value = PX; U.uTS.value = 1; U.uRot.value = nar ? -PI / 2 + .06 : .05; U.uLen.value = nar ? 46 : 74;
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
          const near = [xa, xb].map(x => x - x1 - half * .28), both = near.some(q => q > -half * .85 && q < half * .8); U.uLine.value = damp(U.uLine.value, both ? .85 : .55, 3, dt);
          say(both ? '速さは2倍ちがう<small>くさびの角度は、どちらも約39°</small>' : '遅い舟のくさびも、約39°<small>山の間隔だけが、速い船の 4分の1</small>'); }; S.sim(0, 0); } }),
  recipe:[['船の速さ', '木の舟 毎秒3.4m、白い船 毎秒6.8m（2倍）。見本では1.9倍の早回し'], ['山の間隔', '2π×速さ²÷9.8。木の舟 7.4m、白い船 29.6m（4倍）'], ['くさび', '片側19.5度、合わせて約39度。黄色の点線'], ['波の足し方', '船と一緒に進む300の向きの波を足して、768×256の表にする。向き θ の波は、長さを cos²θ 倍にする'], ['日ざし', '左上から。日に向いた面 #9ec7c2、反対の面 #051d26'], ['大きさ', '1mを8.8px（スマホ5.6px）。舟は7m、船は12m']],
  reduce:'2せきのくさびが重なった1枚で止めます。',
  prompt:`真上から撮った海の写真のような画面で、2せきの船が引く「くさび形の波」を、WebGL のシェーダーで作ってください。
・主役：速さが2倍ちがう船でも、うしろの波が開く角度は同じ約39度（片側19.5度）になること。山の間隔だけが、速さの2乗で4倍ちがう。
・波の作り方：船の進む向きから角度 θ（−71°〜71°）だけ傾いた波を300本足す。向き θ の波の長さは λ×cos²θ、λ＝2π×速さ²÷9.8。船の先から、うしろへ x、横へ y の場所の高さは Σ cos(2π/(λcos²θ)×(x cosθ＋y sinθ))。短すぎる波は弱める。最初に1回だけ計算して表にし、傾きも一緒にしまっておく。毎コマは、この表を船ごとの λ で伸び縮みさせて読み、傾きを足す。
・木の舟（長さ7m、赤い服の人が1人）は毎秒3.4m、白い船（長さ12m、赤い線）は毎秒6.8m。画面は木の舟について行き、白い船が左から来て追いこし、右へ抜ける。抜けた後も波は残り、舟の波と重なって網目になる。
・水の色は、左上からの低い日ざしで決める。日に向いた面は空を映した #9ec7c2、反対の面は深い #051d26、平らな所は #0b3e49。風の小さなさざ波を足す。船尾の泡は白く、水に置いてきた物として、その場に残って薄れる。
・船の先から、片側19.5度の黄色い点線を引く。左上の文は、2せきが画面に入っているかどうかで変える。`,
  code:`// 船と一緒に進める波だけを、向きを変えて足す
for (const th of angles){                     // −71°〜71°
  const k = 2 * PI / Math.cos(th) ** 2;       // 長さは λ を1として
  height += weight(k) * Math.cos(k * (x * Math.cos(th) + y * Math.sin(th)));
}
// λ は速さの2乗。角度には速さが入らない
const lambda = 2 * PI * speed ** 2 / 9.8;
slope += texture2D(table, behindShip / lambda).yz;` });

/* ---------- 水のかたまり（3D・白い部屋） ---------- 水面で曲げた光の格子を底へ写し、ますが縮んだ所を明るくする */
items.push({ name:'水の底の光の網：波が虫めがねになる', en:'Caustics', h:460, wide:true, tags:['3D', '水', '屈折', '光'],
  desc:'プールの底でゆれる光の網は、<b>水面のふくらみが虫めがねになって、光を細い線に集めた物</b>です。水だけを四角く切り出したので、手前の切り口に、白い光のすじが下へ行くほどしぼられるようすが見えます。しぼられた先の底に、明るい線ができます。波が低いと光は集まりきらず、底はぼんやり。ちょうどよい高さで線がいちばん細くなり、高すぎると、線がほどけて輪が重なります。水・ガラス・宝石の画面で、影ではなく光の側をゆらしたい時の手本になります。',
  init:(el) => { let st = null, touched = false; const nar = el.clientWidth < 600, BX = nar ? 3.5 : 6.4, BY = nar ? 2.1 : 1.9, BZ = 3;
    const Wv = [[.22, 3.1, .3, 0], [2.86, 4.2, .24, 1.7], [-1.05, 4.9, .18, 4.1], [1.75, 5.9, .12, 2.2], [3.5, 8.3, .06, 5.2], [.5, 10.6, .03, .6]], f2 = (v) => v.toFixed(4);
    const HG = `uniform float uT, uA; vec3 wv(vec2 p){ vec3 r = vec3(0.); float s, c, q;` + Wv.map(([a, k, h, ph]) => `q = dot(p, vec2(${f2(Math.cos(a) * k)}, ${f2(Math.sin(a) * k)})) - uT * ${f2(Math.sqrt(k * 1.35))} + ${f2(ph)}; s = sin(q); c = cos(q) * ${f2(h)}; r += vec3(s * ${f2(h)}, c * ${f2(Math.cos(a) * k)}, c * ${f2(Math.sin(a) * k)});`).join('') + ` return r * uA; }
      const vec3 SUN = vec3(.2747, -.9445, -.18); const vec3 BX = vec3(${f2(BX / 2)}, ${f2(BY)}, ${f2(BZ / 2)});`;
    const V = MX.view3(el, (S) => { const { T, scene, G } = S, U = { uT:{ value:0 }, uA:{ value:.1 }, uNet:{ value:null }, uCut:{ value:null } }, say = caption(S.box);
      S.tone = T.NoToneMapping;
      /* 1. 底に写る光：水面の格子を、曲がった光に沿って底まで運ぶ。1ますが小さくなった分だけ明るい */
      const big = [BX * 1.24, BZ * 1.4], RT = (w, h) => { const r = new T.WebGLRenderTarget(w, h, { type:T.HalfFloatType, minFilter:T.LinearFilter, magFilter:T.LinearFilter, depthBuffer:false }); S.offs.push(() => r.dispose()); return r; };
      const nw = nar ? 384 : 768, nh = Math.round(nw * BZ / BX), net = RT(nw, nh), cut = RT(768, 256), one = new T.Camera(), sc1 = new T.Scene(), sc2 = new T.Scene(), add = { depthTest:false, depthWrite:false, transparent:true, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneFactor, side:T.DoubleSide, uniforms:U };
      const g1 = new T.PlaneGeometry(1, 1, nar ? 170 : 230, nar ? 150 : 120), m1 = new T.Mesh(g1, new T.ShaderMaterial({ ...add, vertexShader:HG + `varying vec2 vO; void main(){ vec2 p = position.xy * vec2(${f2(big[0])}, ${f2(big[1])}); vec3 h = wv(p); vec3 d = refract(SUN, normalize(vec3(-h.y, 1., -h.z)), .75); vec2 q = p + d.xz / -d.y * (BX.y + h.x) - ${`vec2(.2061, -.135) / .969 * BX.y`}; vO = p; gl_Position = vec4(q / BX.xz, 0., 1.); }`,
        fragmentShader:`varying vec2 vO; void main(){ vec2 a = dFdx(vO), b = dFdy(vO); float I = abs(a.x * b.y - a.y * b.x) / (${f2(BX / nw)} * ${f2(BZ / nh)}); gl_FragColor = vec4(min(I, 14.)); }` })); m1.frustumCulled = false; sc1.add(m1);
      /* 2. 手前の切り口に見える光のすじ：1列の光を、上から下まで引いた帯 */
      const g2 = new T.PlaneGeometry(1, 1, 560, 36), m2 = new T.Mesh(g2, new T.ShaderMaterial({ ...add, vertexShader:HG + `varying float vO; void main(){ float x = position.x * ${f2(BX * 1.3)}, k = position.y + .5; vec3 h = wv(vec2(x, BX.z)); vec3 d = refract(SUN, normalize(vec3(-h.y, 1., 0.)), .75); float y = (1. - k) * (BX.y + h.x), q = x + d.x / -d.y * (BX.y + h.x - y); vO = x; gl_Position = vec4(q / BX.x, y / (BX.y * 1.15) * 2. - 1., 0., 1.); }`,
        fragmentShader:`varying float vO; void main(){ gl_FragColor = vec4(min(abs(dFdx(vO)) / ${f2(BX / 768)}, 9.)); }` })); m2.frustumCulled = false; sc2.add(m2);
      U.uNet.value = net.texture; U.uCut.value = cut.texture;
      /* 3. 水のかたまり：目からの線を水の中で曲げ、壁では内側に映し、底に当たるまで追う */
      const water = new T.ShaderMaterial({ uniforms:U, side:T.DoubleSide, vertexShader:HG + `attribute float top; varying vec3 vP, vN; void main(){ vec3 p = position; vN = normal; vec3 h = wv(p.xz); p.y += h.x * top; if (normal.y > .5) vN = normalize(vec3(-h.y, 1., -h.z)); vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
        fragmentShader:HG + NS + `uniform sampler2D uNet, uCut; varying vec3 vP, vN;
        vec3 room(vec3 d){ float y = d.y; vec3 c = mix(vec3(.8, .8, .77), vec3(.97, .98, .97), smoothstep(-.1, .7, y)); vec2 q = d.xz / max(y, .05); float w = smoothstep(.75, .7, abs(q.x + .55)) * smoothstep(.55, .5, abs(q.y + 1.2)) * step(.05, y); c += w * (.6 + .4 * step(.04, abs(q.x + .55))) * .9; return c; }
        vec3 bed(vec2 p){ vec2 uv = p / BX.xz * .5 + .5, off = vec2(.004, -.0024); vec3 I = vec3(texture2D(uNet, uv - off).r, texture2D(uNet, uv).r, texture2D(uNet, uv + off).r);
          vec2 t = p / .29, id = floor(t), f = abs(fract(t) - .5), fw = clamp(fwidth(t), vec2(.004), vec2(.5)); vec2 g2 = smoothstep(.47 - fw, .47 + fw, f) * min(vec2(1.), .06 / fw); float gr = 1. - max(g2.x, g2.y); vec3 tile = mix(vec3(.62, .6, .55), mix(vec3(.93, .9, .82), vec3(.86, .87, .83), h1(id)), gr); return tile * (vec3(.36, .39, .4) + vec3(.68, .65, .58) * I); }
        void main(){ vec3 V = normalize(vP - cameraPosition), N = normalize(vN); if (dot(N, V) > 0.) N = -N; float F = .02 + .98 * pow(1. - max(dot(-V, N), 0.), 5.); vec3 d = refract(V, N, .75), p = vP, fog = vec3(.36, .74, .75), abso = vec3(.42, .075, .06), T = vec3(1.), Tb = vec3(0.), c = vec3(0.); vec2 hit = vec2(0.); p.y = min(p.y, BX.y);
          for (int i = 0; i < 4; i++){ vec3 t3 = (sign(d) * vec3(BX.x, 0., BX.z) - p) / d; t3.y = d.y < 0. ? -p.y / d.y : (BX.y - p.y) / d.y; t3 = max(t3, 1e-4) + step(t3, vec3(1e-3)) * 99.; float t = min(t3.x, min(t3.y, t3.z)); p += d * t; vec3 a = exp(-abso * t * .9); c += T * fog * (1. - a) * .62; T *= a;
            if (t == t3.y){ if (d.y < 0.){ Tb = T; T *= 0.; hit = p.xz; break; } d.y = -d.y; T *= .96; } else if (t == t3.x){ d.x = -d.x; T *= .8; c += T * .03; } else { d.z = -d.z; T *= .8; c += T * .03; } }
          c += Tb * bed(hit) + T * fog * .5;
          if (vN.z > .5){ float s = texture2D(uCut, vec2(vP.x / BX.x * .5 + .5, vP.y / (BX.y * 1.15))).r; float dn = smoothstep(BX.y * 1.02, BX.y * .7, vP.y); c = mix(c * .84, vec3(.88, 1., .95), clamp((s - .95) * .62, 0., .86) * dn) - .1 * dn * smoothstep(.8, .2, s); }
          c = mix(c, room(reflect(V, N)), F * (vN.y > .5 ? .95 : .55)); if (vN.y > .5){ float g = pow(max(dot(reflect(V, N), -SUN), 0.), 420.); c += g * vec3(1.2); }
          vec3 e = BX - vec3(abs(vP.x), 0., abs(vP.z)); float ed = vN.y > .5 ? min(e.x, e.z) : (abs(vN.z) > .5 ? e.x : e.z); c += vec3(.5, .6, .58) * smoothstep(.022, .004, ed) * .7; if (vN.y < .5){ float hh = BX.y + wv(vP.xz).x - vP.y; c = mix(c, vec3(.94, 1., .98), smoothstep(.03, .012, hh) * .8); c *= .75 + .25 * smoothstep(0., .05, vP.y); }
          gl_FragColor = vec4(c, 1.); }` });
      const face = (w, h, nx, ny, put, n, tp) => { const g = new T.PlaneGeometry(w, h, nx, ny), P = g.attributes.position, N = g.attributes.normal, t = new Float32Array(P.count); for (let i = 0; i < P.count; i++){ const a = P.getX(i), b = P.getY(i), q = put(a, b); P.setXYZ(i, ...q); N.setXYZ(i, ...n); t[i] = tp ? 1 : clamp(q[1] / BY); } g.setAttribute('top', new T.BufferAttribute(t, 1)); const m = new T.Mesh(g, water); m.frustumCulled = false; scene.add(m); };
      face(BX, BZ, nar ? 110 : 180, 90, (a, b) => [a, BY, -b], [0, 1, 0], true); face(BX, BY, 180, 6, (a, b) => [a, b + BY / 2, BZ / 2], [0, 0, 1]); face(BZ, BY, 90, 6, (a, b) => [BX / 2, b + BY / 2, -a], [1, 0, 0]); face(BZ, BY, 90, 6, (a, b) => [-BX / 2, b + BY / 2, a], [-1, 0, 0]); face(BX, BY, 180, 6, (a, b) => [-a, b + BY / 2, -BZ / 2], [0, 0, -1]);
      // 床の影。水を通った光で、真ん中が少し青い
      const fl = new T.Mesh(new T.PlaneGeometry(30, 24), new T.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:U, vertexShader:'varying vec2 vP; void main(){ vP = vec2(position.x, -position.y); gl_Position = projectionMatrix * viewMatrix * vec4(position.x, -.012, -position.y, 1.); }',
        fragmentShader:HG + `varying vec2 vP; float bx(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b; return 1. - smoothstep(-r, r, length(max(q, 0.)) + min(max(q.x, q.y), 0.)); } void main(){ float a = bx(vP - vec2(.35, -.22), BX.xz, .42), k = bx(vP, BX.xz + .02, .16); gl_FragColor = vec4(mix(vec3(.12, .36, .4), vec3(.16, .2, .21), k), a * .4 + k * .3); }` })); scene.add(fl);
      const auto = (t) => .07 + .105 * (.5 - .5 * Math.cos((t + 1.4) * TAU / 15)); let A = auto(0);
      S.frame = (dt, t) => { A = damp(A, touched ? st.a / 1000 : auto(t), 4, dt); if (!touched) follow(el, 0, A * 1000, Math.round(A * 1000) + 'mm'); U.uT.value = t; U.uA.value = A; const r = G.r; r.setClearColor(0, 0); r.setRenderTarget(net); r.clear(); r.render(sc1, one); r.setRenderTarget(cut); r.clear(); r.render(sc2, one); r.setRenderTarget(null);
        say(A < .095 ? '波が低い：光は、まだぼんやり' : A < .135 ? '底でちょうど、細い線になる' : '波が高い：線がほどけて、重なる'); };
      S.offs.push(() => { [g1, g2].forEach(g => g.dispose()); m1.material.dispose(); m2.material.dispose(); });
      if (S.controls){ S.controls.minAzimuthAngle = -.7; S.controls.maxAzimuthAngle = .7; S.controls.minPolarAngle = .5; S.controls.maxPolarAngle = 1.42; }
    }, { cam:nar ? [.9, 5.2, 8.6] : [1.1, 4.5, 8.6], target:[0, nar ? .85 : .78, 0], fov:nar ? 31 : 27, fit:nar ? .9 : 1.9, sun:false, env:0, bg:'linear-gradient(#e9e8e3, #f6f5f1 45%, #dedcd5)', still:4, label:'白い部屋に置いた四角い水のかたまり。水面の波で光が曲がり、切り口には光のすじ、底には明るい網がゆれる' });
    st = MX.panel(el, [['a', '波の大きさ', 20, 220, 2, 70, v => v + 'mm']], () => { touched = true; }); return V; },
  recipe:[['水のかたまり', '幅6.4 × 高さ1.9 × 奥3（スマホは幅3.5・高さ2.1）'], ['波', '6つの向きの波を足す。波の数え方（1mあたりの角度）は 3.1〜10.6、短いほど低い'], ['光の曲がり方', '空気から水へ、比は 0.75（1÷1.33）。日ざしは真上から約19度かたむける'], ['底の明るさ', '水面の格子（230×120）を曲がった光で底まで運び、1ますの広さが縮んだ分だけ明るくする'], ['波の大きさ', '15秒かけて 70 → 175 → 70mm。底の線がいちばん細いのは、およそ 95〜135mm'], ['色', '水 #5cbdbf、タイル #ede6d1、部屋 #f6f5f1。赤い光ほど早く吸われる']],
  reduce:'底の網がいちばん細い1枚で止めます。つまみは使えます。',
  prompt:`白い部屋の床に置いた「四角く切り出した水」を three.js で作り、底にゆれる光の網を見せてください。
・水は幅6.4、高さ1.9、奥3の透明なかたまり。容器は見せない。底は1辺0.29の小さな四角いタイル（生成り #ede6d1、目地は灰色）。部屋は #f6f5f1 の白。
・水面は、向きと長さのちがう6つの波を足して作る。高さは全部で1.9の水の深さに対して0.1くらい。ゆっくりゆらす。
・主役は光の網。絵を貼らずに、しくみから作る。水面を230×120のますに分け、日ざし（真上から19度かたむける）を水面の傾きに合わせて屈折させ（比0.75）、底まで運んだ位置にますを描く。ますの広さが、もとの何分の1に縮んだかを明るさにして、足し算で重ねる。こうすると、光が集まる所に細い線と、とがった角ができる。
・手前の切り口にも、同じ計算で上から下への光のすじを描く。すじが下へ行くほどしぼられ、その先に、底の明るい線が来る。波が高い時は、すじが途中で交わって2本に分かれる。
・目からの線も水で曲げる。横の壁に当たったら内側へ反射させて、底の網が壁にも映るようにする。赤い光ほど早く吸わせて、奥ほど青緑にする。線のふちには、わずかに赤と青をずらす。
・波の大きさを15秒かけて変える。小さい時は光がぼんやり、ちょうどよい時に線がいちばん細く、大きすぎると線がほどけて輪が重なる。左上の文は、今の波の大きさから決める。
・ドラッグで少しだけ回せるようにし、波の大きさのつまみを付ける。`,
  code:`// 頂点：水面の点を、曲がった光に沿って底まで運ぶ
vec3 ray = refract(sun, normalize(vec3(-slope.x, 1., -slope.y)), .75);
vec2 hit = p + ray.xz / -ray.y * depth;
vBefore = p; gl_Position = vec4(hit / halfSize, 0., 1.);
// 画素：広がりがどれだけ縮んだか＝明るさ。足し算で重ねる
vec2 a = dFdx(vBefore), b = dFdy(vBefore);
light = abs(a.x * b.y - a.y * b.x) / pixelArea;` });

TABS.push({ id:'wave', label:'波と干渉', icon:'◎',
  intro:'広がる波、重なる波、追いつく波。<b>動いている物の中に、動かない形が現れる</b>のが、波のおもしろさです。模様をまねたのではなく、波を足したり解いたりした計算から描いています。紙・水・金属・布・写真と、描き方は1件ごとに変えました。',
  sections:[{ title:'波と干渉', layout:'cards lg', items }] });
const day = '2026年12月23日';
VD.annotate(TABS, {
  '2つの波紋：動かない静かな筋':{ source:[['Wave interference（Wikipedia。2つの波が打ち消す条件と、水面に残る動かない線。英語）', 'https://en.wikipedia.org/wiki/Wave_interference']], checked:day, verify:'道のりの差が波の長さの半分（と、その奇数倍）になる所で打ち消す、という条件は資料のとおりです。波の弱まり方と、点の大きさの決め方は見本用です。筋の近くでは、ゆれが小さい所にも点を打たないので、紙の白が実際の線より太く残ります。' },
  '船の波のくさび：速さがちがっても同じ角度':{ source:[['Ship Wakes（テキサス大学 Fitzpatrick の流体力学の講義。くさびの角度と、波の形の式。英語）', 'https://farside.ph.utexas.edu/teaching/336L/Fluid/node152.html'], ['Kelvin wake pattern（Wikipedia。19.47度と、速い船での例外。英語）', 'https://en.wikipedia.org/wiki/Kelvin_wake_pattern']], checked:day, verify:'片側19.47度で、角度が船の速さで変わらないことは資料のとおりです。成り立つのは、水が深く、船の大きさに対して速すぎない時です。とても速い船では、もっと細いVに見えることがあります。船は1つの点として計算し、波の高さと色は見本用に強くしました。' },
  '水の底の光の網：波が虫めがねになる':{ source:[['Caustic (optics)（Wikipedia。曲がった面で曲げられた光が集まってできる線。英語）', 'https://en.wikipedia.org/wiki/Caustic_(optics)'], ['Light Patterns: Caustics（Atmospheric Optics。ふくらんだ所で光が集まるしくみ。英語）', 'https://atoptics.co.uk/blog/light-patterns-caustics/']], checked:day, verify:'ふくらんだ面を通った光が集まり、集まった所のふちが明るい線になることは資料のとおりです。水の曲げる強さは 1.33 として計算しました。水面の波は6つの波を足した物で、波どうしの影響や、底からはね返った光は入れていません。' },
});
})();
