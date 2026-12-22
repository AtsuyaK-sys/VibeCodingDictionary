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
  desc:'2つの点が同じ拍で水を打つと、輪は外へ走り続けるのに、<b>紙の白が残る「静かな筋」だけは、その場から動きません</b>。片方の山と、もう片方の谷がいつも同時に届く場所だからです。朱色の点は、その瞬間に水面が高い所、青い点は低い所。点が大きいほど、高い（低い）所です。下の帯は、紙の手前の端を横から見た水の高さで、赤い玉を2つ浮かべました。点線で筋とつないだ玉は止まったまま、となりの玉だけが上下します。2つの点を離すと、筋が 4本 → 6本 → 8本 と増えて扇が開きます。流れ続ける物の中に動かない形が見える絵は、音楽の画面や、展覧会の告知の背景に向いています。',
  init:(el) => { let st = null, touched = false; const V = MX.shade(el, NS + `
    vec2 S1, S2; float K, W;
    float wave(vec2 p){ float a = length(p - S1), b = length(p - S2), A = 1. / sqrt(1. + a / 160.), B = 1. / sqrt(1. + b / 160.); return (A * cos(K * a - W) + B * cos(K * b - W - uPh)) * .58; }
    float env(vec2 p){ float a = length(p - S1), b = length(p - S2); float A = 1. / sqrt(1. + a / 160.), B = 1. / sqrt(1. + b / 160.); return sqrt(max(0., A * A + B * B + 2. * A * B * cos(K * (a - b) + uPh))) * .58; }
    // 1色ぶんの版。斜めの網目の、ますの真ん中で波の高さを読み、点の大きさにする
    float plate(vec2 p, float ang, float sg, float cell){ float c = cos(ang), s = sin(ang); mat2 R = mat2(c, s, -s, c); vec2 q = R * p / cell, id = floor(q) + .5, best = vec2(9.); float m = 0.;
      vec2 ce = (id * cell) * R; float h = max(0., sg * wave(ce) - .13) / .87, r = .74 * pow(h, .55); float d = length(q - id); m = smoothstep(r + .07, r - .07, d) * step(.05, r);
      return m; }
    void mainImage(out vec4 o, in vec2 px){ float d = uRes.x / uW0; vec2 p = px / d; float H = uRes.y / d; p.y = H - p.y; K = 6.28318 / uL; W = uT * 6.28318 * uHz; S1 = uC - vec2(uSep * uL * .5, 0.); S2 = uC + vec2(uSep * uL * .5, 0.);
      vec3 paper = vec3(.953, .918, .839) * (.985 + .03 * ns(p * .9) * ns(p * .23 + 7.)), red = vec3(.905, .27, .16), blue = vec3(.1, .235, .47); vec3 c = paper; float cut = H - uCut;
      float g1 = .86 + .14 * smoothstep(.2, .55, ns(p * 1.7)), g2 = .84 + .16 * smoothstep(.2, .6, ns(p * 1.3 + 40.));
      if (p.y < cut){ float a = plate(p + vec2(.7, -.5), .262, 1., uCell), b = plate(p, 1.309, -1., uCell); c = mix(c, c * red * 1.06, a * g1); c = mix(c, c * blue * 1.06, b * g2);
        // 打つ棒の先
        for (int i = 0; i < 2; i++){ vec2 s = i == 0 ? S1 : S2; float r = length(p - s), k = 8.5 - 2.8 * cos(W + (i == 0 ? 0. : uPh)); c = mix(c, paper, smoothstep(15., 14., r)); c = mix(c, blue, smoothstep(k + .5, k - .5, r)); } }
      // 筋の上の玉と、上の筋とを、点線でつなぐ
      float q = length(p - S1) - length(p - S2) - uQ * uL, gq = max(.02, length(normalize(p - S1) - normalize(p - S2))), up = cut - p.y, ln = p.y < cut ? abs(q) / gq + step(p.x, uC.x) * 99. + step(64., up) * 99. : 99.;
      c = mix(c, blue, smoothstep(1.2, .5, ln) * smoothstep(.1, .25, abs(fract(up / 7.) - .5)));
      if (p.y >= cut){ // 手前の端を切った面。波の高さをそのまま形にする
        float x = p.x, mid = cut + uCut * .46, amp = uCut * .3, h = wave(vec2(x, cut)), y = mid - h * amp, e = env(vec2(x, cut)) * amp; float ln = .5 + .5 * sin((p.y - y) * 1.5);
        float fill = smoothstep(-.8, .8, p.y - y); c = mix(paper, blue, fill * g2 * mix(1., .86 + .14 * ln, smoothstep(6., 30., p.y - y)));
        // ゆれる幅を、うすい朱の帯で示す。筋の所では細くくびれる
        float in1 = smoothstep(.8, -.8, abs(p.y - mid) - e); c = mix(c, mix(red, vec3(.98, .72, .6), fill), in1 * .3);
        { float yb = mid - wave(vec2(uF1, cut)) * amp; c = mix(c, blue, smoothstep(1.2, .5, abs(p.x - uF1)) * smoothstep(.1, .25, abs(fract(up / 7.) - .5)) * step(p.y, yb)); }
        for (int i = 0; i < 2; i++){ float fx = i == 0 ? uF1 : uF2, r = length(p - vec2(fx, mid - wave(vec2(fx, cut)) * amp)); c = mix(c, paper, smoothstep(9.6, 8.8, r)); c = mix(c, red, smoothstep(7., 6.2, r)); }
        c = mix(c, paper, smoothstep(2.6, 1.8, p.y - cut)); }
      o = vec4(c, 1.); }`,
    { dpr:2, uniforms:{ uW0:1000, uL:46, uHz:.55, uSep:2, uPh:0, uF1:0, uF2:0, uQ:1.5, uC:[500, 215], uCut:92, uCell:9 }, still:3, cls:'mx-s-wave-riso', label:'2色刷りの紙に、2つの点から広がる輪が重なり、打ち消し合う筋だけが白い扇形に残る絵',
      setup:(S) => { const { U, box } = S, w = box.clientWidth, h = box.clientHeight, nar = w < 600, say = caption(box, 'mx-s-wave-ink'); U.uW0.value = w; U.uCut.value = nar ? 78 : 92; U.uL.value = nar ? 34 : 46; U.uCell.value = nar ? 6 : 8; U.uC.value.set(w / 2, (h - U.uCut.value) * (nar ? .74 : .8));
        let sep = 1.9, ph = 0, old = sep; const PLAN = [[0, 1.9], [7, 1.9], [9, 2.7], [16, 2.7], [18, 3.7], [25, 3.7], [27, 1.9]];
        // 手前の端で、道のりの差が波の長さの q 倍になる場所（右側）
        const cutAt = (q) => { const L = U.uL.value, y = h - U.uCut.value - U.uC.value.y, s = sep * L / 2; let a = 0, b = w; for (let i = 0; i < 24; i++){ const x = (a + b) / 2; Math.hypot(x + s, y) - Math.hypot(x - s, y) < q * L ? a = x : b = x; } return w / 2 + a; };
        S.sim = (dt, t) => { const auto = track(PLAN, mod(t, 27), ease.inOutSine); sep = damp(sep, touched ? st.sep : auto, 9, dt); ph = damp(ph, touched ? st.ph * PI / 180 : 0, 5, dt); U.uSep.value = sep; if (!touched) follow(el, 0, sep, sep.toFixed(1) + '倍'); U.uPh.value = ph;
          // 打ち消す筋の数：道のりの差が、波の長さの (整数＋1/2) 倍になる所。2つの点の間を横切る本数を数える
          const p = ph / TAU; let n = 0; for (let m = -9; m < 9; m++){ const q = m + .5 - p; if (Math.abs(q) < sep) n++; } const v = dt ? (sep - old) / dt : 0; old = sep; let m = Math.ceil(sep + p - .5) - .5 - p, x = cutAt(m); while (m > 1 && x > w - 26){ m--; x = cutAt(m); } U.uF1.value = x; U.uQ.value = m; U.uF2.value = cutAt(m - .5);
          say((Math.abs(v) < .03 ? `静かな筋 ${n}本は、動かない` : v > 0 ? '点を離すと、筋が増える' : '点を近づけると、筋が減る') + `<small>点の間は、波の長さの ${sep.toFixed(1)}倍</small>`); }; S.sim(0, 0); } });
    st = MX.panel(el, [['sep', '点の間', 1, 4, .1, 2, v => v.toFixed(1) + '倍'], ['ph', '右を遅らせる', 0, 360, 10, 0, v => v + '°']], () => { touched = true; }); return V; },
  recipe:[['波', '長さ46px（スマホ34px）、1秒に0.55回。2つの点は同じ拍で打つ'], ['重ね方', '2つの点からの距離 a・b で cos を出して足す。遠いほど √ で弱くする（距離160px で約0.7倍）'], ['点の間', '波の長さの 1.9倍 → 2.7倍 → 3.7倍。それぞれ7秒止めて、2秒で次へ移る。1周27秒'], ['網点', '8px のます。山の版は15°、谷の版は75°に傾ける。半径はますの 0.74 ×（高さの0.55乗）。高さが 0.13 より小さい所には点を打たない'], ['色', '紙 #f3ead6、朱 #e74529、青 #1a3c78'], ['下の帯', '高さ92px。うすい朱の帯は、その場所でゆれる幅。赤い玉は、筋の上に1つ（上の筋と点線でつなぐ）、となりのよくゆれる所に1つ']],
  reduce:'筋が扇形にそろった1枚で止めます。つまみは使えます。',
  prompt:`2つの波紋が重なってできる「動かない筋」を、2色刷りのポスターのような絵で、WebGL のシェーダーで作ってください。
・紙は #f3ead6、インクは朱 #e74529 と青 #1a3c78 の2色だけ。光やぼかしは使わない。
・画面の中央の下寄りに、波を打つ点を2つ横に並べる。波の長さは46px、1秒に0.55回打つ。ある場所の高さは、2つの点からの距離 a と b で cos(k×a − ω×t) と cos(k×b − ω×t) を出して足した値。遠いほど 1÷√(1＋距離÷160) で弱くする。
・高さを網点で刷る。8px のますごとに、ますの真ん中の高さを読み、高い所は朱の点、低い所は青の点を、高さが大きいほど大きく描く（いちばん高い所の13%より小さい所には打たない）。朱の網目は15°、青の網目は75°に傾け、版を1pxだけずらす。
・こうすると、2つの波がいつも打ち消す場所には点が出ず、紙の白い筋が扇形に残る。輪は外へ走り続けるのに、筋は動かない。ここが主役。
・画面の下92pxは、紙の手前の端を横から切った面にする。同じ計算の高さで青い水の形を塗り、ゆれる幅をうすい朱の帯で重ねる。帯は、筋の所で細くくびれる。赤い玉を2つ浮かべ、1つは筋の上（止まったまま。上の白い筋と、細い点線でつなぐ）、1つはとなりのよくゆれる所（上下する）に置く。
・波を打つ2つの点は、拍に合わせて大きさが変わる。
・2つの点の間は、波の長さの1.9倍で7秒止める → 2秒で2.7倍へ → 7秒止める → 2秒で3.7倍へ → 7秒止める → 2秒で戻す。止めている間に、輪は走るのに筋は動かないことを見せる。筋は4本・6本・8本と増える。左上に、今の筋の本数を出す。
・つまみで、点の間（1〜4倍）と、右の点を遅らせる角度（0〜360°）を変えられるようにする。`,
  code:`float wave(vec2 p){ // その場所の水の高さ
  float a = length(p - left), b = length(p - right);
  return .58 * (cos(k * a - w * t) / sqrt(1. + a / 160.) + cos(k * b - w * t - delay) / sqrt(1. + b / 160.));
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

/* ---------- 水のかたまり（3D・白い部屋） ---------- 水面で曲げた光の格子を底へ写し、ますが縮んだ所を明るくする */
items.push({ name:'水の底の光の網：波が虫めがねになる', en:'Caustics', h:460, wide:true, tags:['3D', '水', '屈折', '光'],
  desc:'プールの底でゆれる光の網は、<b>水面のふくらみが虫めがねになって、光を細い線に集めた物</b>です。水だけを四角く切り出して、上からのぞきこみます。タイルのまっすぐな目地が、水面の波でぐにゃりと曲がって見えるのも、同じ「光の曲がり」です。波が低いと光は集まりきらず、底はぼんやり。ちょうどよい高さで線がいちばん細くなり、高すぎると、線がほどけて輪が重なります。水・ガラス・宝石の画面で、影ではなく光の側をゆらしたい時の手本になります。',
  init:(el) => { let st = null, touched = false; const nar = el.clientWidth < 600, BX = nar ? 3 : 6.4, BY = nar ? 1.9 : 1.7, BZ = nar ? 4 : 3.5;
    const Wv = [[.22, 3.1, .3, 0], [2.86, 4.2, .24, 1.7], [-1.05, 4.9, .18, 4.1], [1.75, 5.9, .12, 2.2], [3.5, 8.3, .06, 5.2], [.5, 10.6, .03, .6]], f2 = (v) => v.toFixed(4);
    const HG = `uniform float uT, uA; vec3 wv(vec2 p){ vec3 r = vec3(0.); float s, c, q;` + Wv.map(([a, k, h, ph]) => `q = dot(p, vec2(${f2(Math.cos(a) * k)}, ${f2(Math.sin(a) * k)})) - uT * ${f2(Math.sqrt(k * 1.35))} + ${f2(ph)}; s = sin(q); c = cos(q) * ${f2(h)}; r += vec3(s * ${f2(h)}, c * ${f2(Math.cos(a) * k)}, c * ${f2(Math.sin(a) * k)});`).join('') + ` return r * uA; }
      const vec3 SUN = vec3(.2747, -.9445, -.18); const vec3 BX = vec3(${f2(BX / 2)}, ${f2(BY)}, ${f2(BZ / 2)});`;
    const V = MX.view3(el, (S) => { const { T, scene, G } = S, U = { uT:{ value:0 }, uA:{ value:.1 }, uNet:{ value:null } }, say = caption(S.box);
      S.tone = T.NoToneMapping;
      /* 1. 底に写る光：水面の格子を、曲がった光に沿って底まで運ぶ。1ますが小さくなった分だけ明るい */
      const big = [BX + 1.5, BZ + 1.3], RT = (w, h) => { const r = new T.WebGLRenderTarget(w, h, { type:T.HalfFloatType, minFilter:T.LinearFilter, magFilter:T.LinearFilter, depthBuffer:false }); S.offs.push(() => r.dispose()); return r; };
      const nw = nar ? 384 : 768, nh = Math.round(nw * BZ / BX), net = RT(nw, nh), one = new T.Camera(), sc1 = new T.Scene(), add = { depthTest:false, depthWrite:false, transparent:true, blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneFactor, side:T.DoubleSide, uniforms:U };
      const g1 = new T.PlaneGeometry(1, 1, nar ? 170 : 230, nar ? 150 : 120), m1 = new T.Mesh(g1, new T.ShaderMaterial({ ...add, vertexShader:HG + `varying vec2 vO; void main(){ vec2 p = position.xy * vec2(${f2(big[0])}, ${f2(big[1])}); vec3 h = wv(p); vec3 d = refract(SUN, normalize(vec3(-h.y, 1., -h.z)), .75); vec2 q = p + d.xz / -d.y * (BX.y + h.x); vO = p; gl_Position = vec4(q / BX.xz, 0., 1.); }`,
        fragmentShader:`varying vec2 vO; void main(){ vec2 a = dFdx(vO), b = dFdy(vO); float I = abs(a.x * b.y - a.y * b.x) / (${f2(BX / nw)} * ${f2(BZ / nh)}); gl_FragColor = vec4(min(I, 14.)); }` })); m1.frustumCulled = false; sc1.add(m1);
      U.uNet.value = net.texture;
      /* 2. 水のかたまり：目からの線を水の中で曲げ、壁では内側に映し、底に当たるまで追う */
      const water = new T.ShaderMaterial({ uniforms:U, side:T.DoubleSide, vertexShader:HG + `attribute float top; varying vec3 vP, vN; void main(){ vec3 p = position; vN = normal; vec3 h = wv(p.xz); p.y += h.x * top; if (normal.y > .5) vN = normalize(vec3(-h.y, 1., -h.z)); vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
        fragmentShader:HG + NS + `uniform sampler2D uNet; varying vec3 vP, vN;
        vec3 room(vec3 d){ float y = d.y; vec3 c = mix(vec3(.8, .8, .77), vec3(.97, .98, .97), smoothstep(-.1, .7, y)); vec2 q = d.xz / max(y, .05); float w = smoothstep(.75, .7, abs(q.x + .55)) * smoothstep(.55, .5, abs(q.y + 1.2)) * step(.05, y); c += w * (.6 + .4 * step(.04, abs(q.x + .55))) * .9; return c; }
        vec3 bed(vec2 p){ vec2 uv = p / BX.xz * .5 + .5, off = vec2(.004, -.0024); vec3 I = vec3(texture2D(uNet, uv - off).r, texture2D(uNet, uv).r, texture2D(uNet, uv + off).r);
          vec2 t = p / .29, id = floor(t), f = abs(fract(t) - .5), fw = clamp(fwidth(t), vec2(.004), vec2(.5)); vec2 g2 = smoothstep(.47 - fw, .47 + fw, f) * min(vec2(1.), .06 / fw); float gr = 1. - max(g2.x, g2.y); vec3 tile = mix(vec3(.62, .6, .55), mix(vec3(.93, .9, .82), vec3(.86, .87, .83), h1(id)), gr); return tile * (vec3(.36, .39, .4) + vec3(.68, .65, .58) * I); }
        void main(){ vec3 V = normalize(vP - cameraPosition), N = normalize(vN); if (dot(N, V) > 0.) N = -N; float F = .02 + .98 * pow(1. - max(dot(-V, N), 0.), 5.); vec3 d = refract(V, N, .75), p = vP, fog = vec3(.36, .74, .75), abso = vec3(.42, .075, .06), T = vec3(1.), Tb = vec3(0.), c = vec3(0.); vec2 hit = vec2(0.); p.y = min(p.y, BX.y);
          for (int i = 0; i < 4; i++){ vec3 t3 = (sign(d) * vec3(BX.x, 0., BX.z) - p) / d; t3.y = d.y < 0. ? -p.y / d.y : (BX.y - p.y) / d.y; t3 = max(t3, 1e-4) + step(t3, vec3(1e-3)) * vec3(99., d.y < 0. ? 0. : 99., 99.); float t = min(t3.x, min(t3.y, t3.z)); p += d * t; vec3 a = exp(-abso * t * .9); c += T * fog * (1. - a) * .62; T *= a;
            if (t == t3.y){ if (d.y < 0.){ Tb = T; T *= 0.; hit = p.xz; break; } d.y = -d.y; T *= .96; } else if (t == t3.x){ d.x = -d.x; T *= .8; c += T * .03; } else { d.z = -d.z; T *= .8; c += T * .03; } }
          c += Tb * bed(hit) + T * fog * .5;
          c = mix(c, room(reflect(V, N)), F * (vN.y > .5 ? .95 : .55)); if (vN.y > .5){ float g = pow(max(dot(reflect(V, N), -SUN), 0.), 420.); c += g * vec3(1.2); }
          vec3 e = BX - vec3(abs(vP.x), 0., abs(vP.z)); float ed = vN.y > .5 ? min(e.x, e.z) : (abs(vN.z) > .5 ? e.x : e.z); c += vec3(.5, .6, .58) * smoothstep(.022, .004, ed) * .7; if (vN.y < .5){ float hh = BX.y + wv(vP.xz).x - vP.y; c = mix(c, vec3(.94, 1., .98), smoothstep(.03, .012, hh) * .8); c *= .75 + .25 * smoothstep(0., .05, vP.y); }
          gl_FragColor = vec4(c, 1.); }` });
      const face = (w, h, nx, ny, put, n, tp) => { const g = new T.PlaneGeometry(w, h, nx, ny), P = g.attributes.position, N = g.attributes.normal, t = new Float32Array(P.count); for (let i = 0; i < P.count; i++){ const a = P.getX(i), b = P.getY(i), q = put(a, b); P.setXYZ(i, ...q); N.setXYZ(i, ...n); t[i] = tp ? 1 : clamp(q[1] / BY); } g.setAttribute('top', new T.BufferAttribute(t, 1)); const m = new T.Mesh(g, water); m.frustumCulled = false; scene.add(m); };
      face(BX, BZ, nar ? 110 : 180, 90, (a, b) => [a, BY, -b], [0, 1, 0], true); face(BX, BY, 180, 6, (a, b) => [a, b + BY / 2, BZ / 2], [0, 0, 1]); face(BZ, BY, 90, 6, (a, b) => [BX / 2, b + BY / 2, -a], [1, 0, 0]); face(BZ, BY, 90, 6, (a, b) => [-BX / 2, b + BY / 2, a], [-1, 0, 0]); face(BX, BY, 180, 6, (a, b) => [-a, b + BY / 2, -BZ / 2], [0, 0, -1]);
      // 床の影。水を通った光で、真ん中が少し青い
      const fl = new T.Mesh(new T.PlaneGeometry(30, 24), new T.ShaderMaterial({ transparent:true, depthWrite:false, uniforms:U, vertexShader:'varying vec2 vP; void main(){ vP = vec2(position.x, -position.y); gl_Position = projectionMatrix * viewMatrix * vec4(position.x, -.012, -position.y, 1.); }',
        fragmentShader:HG + `varying vec2 vP; float bx(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b; return 1. - smoothstep(-r, r, length(max(q, 0.)) + min(max(q.x, q.y), 0.)); } void main(){ float a = bx(vP - vec2(.35, -.22), BX.xz, .42), k = bx(vP, BX.xz + .02, .16); gl_FragColor = vec4(mix(vec3(.12, .36, .4), vec3(.16, .2, .21), k), a * .4 + k * .3); }` })); scene.add(fl);
      const auto = (t) => .07 + .105 * (.5 - .5 * Math.cos((t + 1.4) * TAU / 15)); let A = auto(0);
      S.frame = (dt, t) => { A = damp(A, touched ? st.a / 1000 : auto(t), 4, dt); if (!touched) follow(el, 0, A * 1000, Math.round(A * 1000) + 'mm'); U.uT.value = t; U.uA.value = A; const r = G.r; r.setClearColor(0, 0); r.setRenderTarget(net); r.clear(); r.render(sc1, one); r.setRenderTarget(null);
        say(A < .095 ? '波が低いと、ぼんやり' : A < .135 ? '底でちょうど、細い線になる' : '波が高い：線がほどけて、重なる'); };
      S.offs.push(() => { g1.dispose(); m1.material.dispose(); });
      if (S.controls){ S.controls.minAzimuthAngle = -.7; S.controls.maxAzimuthAngle = .7; S.controls.minPolarAngle = .5; S.controls.maxPolarAngle = 1.42; }
    }, { cam:nar ? [.7, 8.2, 7.4] : [.9, 6.7, 7.2], target:[nar ? -.12 : -.55, nar ? .75 : .7, nar ? .05 : .12], fov:nar ? 27 : 27, fit:nar ? .88 : 2.4, sun:false, env:0, bg:'linear-gradient(#e9e8e3, #f6f5f1 45%, #dedcd5)', still:4, label:'白い部屋に置いた四角い水のかたまり。水面の波で光が曲がり、タイルの底に明るい網がゆれる' });
    st = MX.panel(el, [['a', '波の大きさ', 20, 220, 2, 70, v => v + 'mm']], () => { touched = true; }); return V; },
  recipe:[['水のかたまり', '幅6.4 × 高さ1.7 × 奥3.5（スマホは幅3・高さ1.9・奥4）。約40度の高さからのぞきこむ'], ['波', '6つの向きの波を足す。波の数え方（1mあたりの角度）は 3.1〜10.6、短いほど低い'], ['光の曲がり方', '空気から水へ、比は 0.75（1÷1.33）。日ざしは真上から約19度かたむける'], ['底の明るさ', '水面の格子（230×120）を曲がった光で底まで運び、1ますの広さが縮んだ分だけ明るくする'], ['波の大きさ', '15秒かけて 70 → 175 → 70mm。底の線がいちばん細いのは、およそ 95〜135mm'], ['色', '水 #5cbdbf、タイル #ede6d1、部屋 #f6f5f1。赤い光ほど早く吸われる']],
  reduce:'底の網がいちばん細い1枚で止めます。つまみは使えます。',
  prompt:`白い部屋の床に置いた「四角く切り出した水」を three.js で作り、底にゆれる光の網を見せてください。
・水は幅6.4、高さ1.7、奥3.5の透明なかたまり。約40度の高さから見下ろし、底を画面の主役にする。容器は見せない。底は1辺0.29の小さな四角いタイル（生成り #ede6d1、目地は灰色）。部屋は #f6f5f1 の白。
・水面は、向きと長さのちがう6つの波を足して作る。高さは全部で1.7の水の深さに対して0.1くらい。ゆっくりゆらす。
・主役は光の網。絵を貼らずに、しくみから作る。水面を230×120のますに分け、日ざし（真上から19度かたむける）を水面の傾きに合わせて屈折させ（比0.75）、底まで運んだ位置にますを描く。ますの広さが、もとの何分の1に縮んだかを明るさにして、足し算で重ねる。こうすると、光が集まる所に細い線と、とがった角ができる。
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

/* ---------- 楕円の皿の2つの焦点（3D・水銀） ---------- 長さは皿の長い半径 a を基準。波は格子で解き、ふちで はね返す */
items.push({ name:'楕円の皿：散った輪が、もう一点に集まる', en:'Elliptical Focusing', h:460, wide:true, tags:['3D', '波の計算', '反射', '金属'],
  desc:'楕円の皿に水銀をはり、片方の焦点に1滴落とします。輪はばらばらの時刻にふちへ当たって、いったん散らかります。ところが、<b>どの道を通っても距離の合計が同じ</b>なので、もう一方の焦点に全部が同時に集まり、浮かべた赤い玉がはね上がります。集まった波は通り抜けてしずまり、水面が鏡に戻ると、次の1滴が落ちます。何も起きていない場所で、急に何かが起きる。知らせが届いた時や、離れた2つの物のつながりを見せる場面に向いた動きです。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
      const { T, scene } = S, say = caption(S.box, 'mx-s-wave-dk'), A = 2.5, B = A * (nar ? .62 : .74), E = Math.sqrt(A * A - B * B), RY = nar ? -PI / 2 + .1 : .1, TR = 2.35, NX = 176, NY = 132, DX = 2 * A * 1.02 / NX;
      // 波の格子。皿の外の隣は、自分と同じ高さとして扱う（ふちで、そのままはね返る）
      const N = NX * NY, inn = new Uint8Array(N), list = [], nb = new Int32Array(N * 8), X = (i) => (i + .5 - NX / 2) * DX, Y = (j) => (j + .5 - NY / 2) * DX;
      for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) if ((X(i) / A) ** 2 + (Y(j) / B) ** 2 < 1){ inn[j * NX + i] = 1; list.push(j * NX + i); }
      const D8 = [1, -1, NX, -NX, NX + 1, NX - 1, -NX + 1, -NX - 1]; for (const k of list) for (let q = 0; q < 8; q++) nb[k * 8 + q] = inn[k + D8[q]] ? k + D8[q] : k;
      const LI = Int32Array.from(list), h = new Float32Array(N), v = new Float32Array(N), SPD = 2 * A / TR, SUB = 2, C2 = (SPD / DX / 60 / SUB) ** 2, DK = Math.pow(.9, 1 / 60 / SUB), DS = Math.pow(.06, 1 / 60 / SUB); let DMP = DK;
      const hit = (x, y, s, amp) => { for (const k of LI){ const r2 = ((X(k % NX) - x) ** 2 + (Y(k / NX | 0) - y) ** 2) / (s * s); if (r2 < 14) v[k] += amp * (1 - r2) * Math.exp(-r2); } };
      const step = () => { for (let n = 0; n < SUB; n++){ for (let q = 0; q < LI.length; q++){ const k = LI[q], o = k * 8; v[k] = (v[k] + C2 * ((h[nb[o]] + h[nb[o + 1]] + h[nb[o + 2]] + h[nb[o + 3]]) * .6667 + (h[nb[o + 4]] + h[nb[o + 5]] + h[nb[o + 6]] + h[nb[o + 7]]) * .16667 - 3.3333 * h[k])) * DMP; } for (let q = 0; q < LI.length; q++){ const k = LI[q]; h[k] += v[k]; } } };
      const at = (x, y) => h[Math.round(y / DX + NY / 2 - .5) * NX + Math.round(x / DX + NX / 2 - .5)];
      const tex = halfTex(T, NX, NY), up = () => { for (let q = 0; q < LI.length; q++){ const k = LI[q], o = k * 8; tex.put(k, h[k], (h[nb[o]] - h[nb[o + 1]]) / (2 * DX), (h[nb[o + 2]] - h[nb[o + 3]]) / (2 * DX), 1); } tex.t.needsUpdate = true; }; S.offs.push(() => tex.t.dispose());
      const dish = new T.Group(); dish.rotation.y = RY; scene.add(dish); S.floor.position.y = -.42;
      /* 水銀：色はほとんど無い。まわりの明かりを映すだけなので、映る明かりの形を作る */
      const hg = new T.Mesh(new T.PlaneGeometry(2 * A * 1.02, NY * DX, nar ? 140 : 176, nar ? 105 : 132), new T.ShaderMaterial({ uniforms:{ uH:{ value:tex.t }, uB:{ value:new T.Vector3() } }, vertexShader:'uniform sampler2D uH; varying vec2 vU, vA, vB; varying vec3 vP; void main(){ vA = modelMatrix[0].xz; vB = modelMatrix[1].xz; vU = vec2(uv.x, uv.y); vec4 w = modelMatrix * vec4(position + vec3(0., 0., texture2D(uH, vU).x), 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader:`uniform sampler2D uH; uniform vec3 uB; varying vec2 vU, vA, vB; varying vec3 vP;
        float box(vec2 q, vec2 c, vec2 b, float s){ vec2 e = abs(q - c) - b; return smoothstep(s, -s, max(e.x, e.y)); }
        vec3 room(vec3 d){ float y = max(d.y, .02); vec2 q = d.xz / y${nar ? " * vec2(1., 2.1)" : ""}; vec3 c = mix(vec3(.2, .19, .18), vec3(.055, .06, .07), smoothstep(0., .8, d.y)); c = mix(c, vec3(.34, .3, .26), smoothstep(.35, .0, d.y));
          // 天井の細長い明かり7本と、左の窓
          float s = 0.; for (int i = 0; i < 7; i++) s += box(q, vec2(-.1, -.3 - float(i) * .25), vec2(1.15, .062), .012 + .008 * float(i)); c += s * mix(vec3(.62, .74, .8), vec3(.9, .76, .58), smoothstep(-1.1, 1., q.x)); c += box(q, vec2(-2.7, -.5), vec2(.5, 1.6), .1) * vec3(.55, .62, .7); c += box(q, vec2(2.4, -1.), vec2(.16, 1.8), .05) * vec3(.95, .7, .42); return c; }
        void main(){ vec2 e2 = (vU - .5) * 2. * vec2(1.02, ${(NY * DX / 2 / B).toFixed(4)}); if (dot(e2, e2) > 1.03) discard; vec3 t = texture2D(uH, vU).xyz; vec2 g = vA * t.y + vB * t.z; vec3 N = normalize(vec3(-g.x, 1., -g.y)), V = normalize(vP - cameraPosition), R = reflect(V, N); R.y = abs(R.y); vec3 c = room(R) * vec3(.93, .95, .97) + .015;
          // 赤い玉も映る
          vec3 o = uB - vP; float a = dot(o, R), m = length(o - R * a), up = max(0., uB.y - .1), rr = .12 / (1. + up * 2.2); c = mix(c, vec3(.55, .05, .03) * (.5 + .8 * max(R.y, 0.)), smoothstep(rr + .008, rr - .008, m) * step(0., a) * .85 * exp(-up * 7.));
          c *= .55 + .45 * smoothstep(0., .09, 1. - length(e2)); gl_FragColor = vec4(pow(c, vec3(.9)), 1.); }` })); hg.rotation.x = -PI / 2; hg.position.y = 0; hg.frustumCulled = false; dish.add(hg);
      // 皿：黒に近い緑の石。明るいすじを焼きこむ
      const R = rng(12), mar = sprite(1024, 512, 1, (g) => { g.fillStyle = '#1d3a30'; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 900; i++){ g.fillStyle = `rgba(${R() < .5 ? '8,24,20' : '62,104,84'},${.05 + R() * .09})`; g.beginPath(); g.ellipse(R() * 1024, R() * 512, 6 + R() * 60, 3 + R() * 18, R() * 3, 0, TAU); g.fill(); } for (let i = 0; i < 26; i++){ let x = R() * 1024, y = R() * 512, a = .6 + R() * .7; g.strokeStyle = `rgba(214,226,208,${.12 + R() * .4})`; g.lineWidth = .5 + R() * R() * 3.4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 40; k++){ a += (R() - .5) * .7; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); } });
      const mt = new T.CanvasTexture(mar); mt.colorSpace = T.SRGBColorSpace; mt.wrapS = mt.wrapT = T.RepeatWrapping; mt.repeat.set(.17, .3);
      const ring = (a0, b0, a1, b1, dep, bev) => { const s = new T.Shape(); s.absellipse(0, 0, a0, b0, 0, TAU); if (a1){ const o = new T.Path(); o.absellipse(0, 0, a1, b1, 0, TAU, true); s.holes.push(o); } const g = new T.ExtrudeGeometry(s, { depth:dep, bevelEnabled:true, bevelThickness:bev, bevelSize:bev, bevelSegments:5, curveSegments:96 }); g.rotateX(-PI / 2); return g; };
      const st = new T.MeshPhysicalMaterial({ map:mt, roughness:.2, metalness:0, clearcoat:.7, clearcoatRoughness:.08 }), rim = S.add(ring(A + .3, B + .3, A + .03, B + .03, .4, .06), st, dish); rim.position.y = -.36;
      const brass = S.mat('#c79a4b', .24, 1), lip = S.add(ring(A + .045, B + .045, A - .005, B - .005, .02, .008), brass, dish); lip.position.y = .09;
      const arm = S.group(dish), bead = S.add(new T.SphereGeometry(.115, 32, 24), S.mat('#d23420', .28, 0), dish), drop = S.add(new T.SphereGeometry(.068, 24, 18), S.mat('#dfe4e8', .06, 1), dish), pipe = S.cyl(.035, 3, S.mat('#b9bec2', .25, 1), 20, arm, .055), tip = S.cyl(.018, .3, S.mat('#b9bec2', .25, 1), 16, arm, .035); arm.position.set(-E, 1.45, 0); arm.rotation[nar ? 'x' : 'z'] = nar ? -1.15 : -.42; pipe.castShadow = tip.castShadow = !nar; pipe.position.y = 1.8; tip.position.y = .15;
      let y = 0, vy = 0, tl = -.0, last = 0, big = 0; const GR = 11, FALL = Math.sqrt(2 * 1.38 / GR);
      hit(-E, 0, .15, -.026); tl = 0; for (let i = 0; i < 5; i++) step(); const P = 6.2; let clock = 5 / 60, en = 1;
      S.sim = (dt) => { clock += dt; if (clock >= P){ clock -= P; hit(-E, 0, .15, -.026); } DMP = lerp(DK, DS, sm(TR + .45, TR + 1.1, clock)); step(); en = 0; for (let q = 0; q < LI.length; q += 9) en += Math.abs(h[LI[q]]); en /= LI.length / 9;
        // 玉：水面に押されて上がり、押す力より速く上がったら、手を離れて飛ぶ
        const s = at(E, 0), vs = (s - last) / dt; last = s; vy -= GR * dt; y += vy * dt; if (y <= s){ if (vy < -.9) hit(E, 0, .13, vy * .0011); y = s; vy = Math.max(vy < -.4 ? -vy * .22 : 0, vs * 2.6); }
        big = Math.max(big * Math.exp(-dt * 1.4), y - s > .05 ? 1 : 0); };
      const w3 = new T.Vector3();
      S.frame = () => { up(); bead.position.set(E, y + .05, 0); const left = P - clock, f = left < FALL ? FALL - left : -1, gy = f >= 0 ? 1.43 - .5 * GR * f * f : 1.43; drop.visible = clock > .5; drop.position.set(-E, gy, 0); const gs = f >= 0 ? 1 : sm(.5, P - FALL, clock); drop.scale.set(gs, gs * (f >= 0 ? 1 + Math.min(.35, f * .5) : 1.12), gs);
        bead.getWorldPosition(w3); hg.material.uniforms.uB.value.copy(w3);
        // 波が進んだ道のり d で、段階を決める（ふちまでのいちばん短い道は A−E、集まるのは 2A）
        const d = clock * SPD; say(d < (A - E) * 1.15 ? '1滴。輪が広がる' : d < 2 * A - .55 ? 'ふちで はね返り、散らばる' : d < 2 * A + 1.1 ? 'もう一点に、同時に集まる' : en > .0003 ? '通り抜けて、しずまる' : '水面は、また鏡になる'); };
      if (S.controls){ S.controls.minPolarAngle = .35; S.controls.maxPolarAngle = 1.25; }
    }, { cam:nar ? [0, 10, 4.6] : [0, 5.3, 7.5], target:nar ? [0, .05, -.2] : [0, .2, .05], fov:nar ? 27 : 26, fit:nar ? .93 : 1.75, env:.55, sun:2.1, sunAt:[-4, 7, 3], sunColor:0xfff0da, shadow:5, floor:.34, exposure:1.05, bg:'linear-gradient(#b9ab97, #d9cdba 60%, #cbbda8)', still:2.42, label:'緑の石でできた楕円の皿に、水銀がはってある。片方に落ちた滴の輪がふちではね返り、反対側の赤い玉の所に集まって玉をはね上げる' }); },
  recipe:[['皿', '長い半径 2.5、短い半径はその 0.74倍で、焦点は中心から ±1.68（スマホはたてに置き、0.62倍・±1.96。真上に近い所から見下ろす）'], ['波の計算', '176×132 の格子で、1秒に120回解く。ふちの外は「同じ高さ」として、はね返す'], ['時間', '落ちてから集まるまで 2.35秒。そのあと波をしずめ、6.2秒で次の1滴が落ちる'], ['弱まり方', '集まるまでは1秒で 0.9倍。集まった後は、1秒で 0.06倍まで強めて、水面を鏡に戻す'], ['赤い玉', '半径0.115。水面に押された速さの2.6倍で飛び出し（見えやすいよう、本物より強くしている）、重さで落ちる'], ['映る明かり', '天井の細長い明かり7本、左の窓、右のだいだいの明かり']],
  reduce:'波が集まって、赤い玉がはね上がる瞬間で止めます。',
  prompt:`楕円の皿にはった水銀の上で、波が「もう一方の焦点」に集まる動きを three.js で作ってください。
・皿は黒に近い緑の石 #1d3a30 で、白いすじ入り。内側のふちに細い真ちゅうの線。長い半径2.5、短い半径1.85（スマホは皿をたてに置き、短い半径1.55。真上に近い所から見下ろして、長い形をはっきり見せる）。台は明るい砂色。
・水銀は色を付けず、まわりの明かりを映すだけにする。天井の細長い白い明かり7本、左の青白い窓、右のだいだいの明かりを映し、波でその線が曲がるのを見せる。
・波は絵ではなく計算する。176×132 の格子で、高さと速さを持たせ、隣との差で速さを変える（波の式）。皿の外の隣は自分と同じ高さとして扱うと、ふちではね返る。集まるまでは、1秒に0.9倍に弱める。
・左の焦点（中心から 1.68）の上の細い管から、銀色の滴が1つ落ちる。輪が広がり、近いふちから順にはね返って、水面が散らかる。落ちてから2.35秒後、右の焦点に全部が同時に集まって高く盛り上がる。ここが主役。
・右の焦点には、赤い玉 #d23420 を浮かべておく。波が集まるまではほとんど動かず、集まった瞬間に押されてはね上がり、重さで落ちる。
・集まった後は、弱まり方を1秒に0.06倍まで強めて、水面を静かな鏡に戻す。6.2秒で次の滴が落ちて、また始まる。前の波を残さないこと（何も起きていない所に、急に集まるのが見せ場）。
・左上の文は、波が進んだ道のり（速さ×時間）から決める：広がる → 散らばる → 集まる → しずまる → 鏡に戻る。最後の1つは、水面のゆれの大きさを測って出す。`,
  code:`// 皿の中のますだけを解く。外の隣は、自分と同じ高さ
for (const k of inside){
  const sum = next[k].reduce((a, n) => a + h[inDish[n] ? n : k], 0);
  v[k] = (v[k] + c2 * (sum - 4 * h[k])) * damping;
}
for (const k of inside) h[k] += v[k];
// 玉：水面より速く上がったら、手を離れて飛ぶ
bead.vy -= g * dt; bead.y += bead.vy * dt;
if (bead.y <= water){ bead.y = water; bead.vy = Math.max(0, waterSpeed * 2.6); }` });

/* ---------- 波の束と山の速さ（2D・絣の布） ---------- よこ糸1本が、その時刻の波の形。布のたてが時間になる */
items.push({ name:'波の束を織る：山は束の2倍の速さで抜ける', en:'Group and Phase Velocity', h:460, wide:true, tags:['2D', '波の束', '布', '時間の図'],
  desc:'いちばん上の糸が「今の波」です。1本ずつ押し下げて布に織ると、<b>たてが時間の、動きの記録</b>になります。太い帯は波の束の道、細かいしまは1つずつの山の道。しまの方がねているのは、山が束の2倍の速さで進むからです。赤く染めた山を追うと、束のうしろのはしで生まれ、真ん中で高くなり、前のはしで消えます。山の線が、束の帯をななめに横切っているのが、その証拠です。時間を形にして残す見せ方は、記録の画面や、音楽・心拍の見せ方の手本になります。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, CW = 4, RH = 4, CG = nar ? 24 : 34, CP = CG * 2, LAM = nar ? 40 : 50, SIG = nar ? 46 : 74, GAP = nar ? 262 : 430, K = TAU / LAM, OM = K * CP, RATE = 12, EV = 6, FELL = nar ? 158 : 150, YB = nar ? 100 : 84, AMP = nar ? 26 : 34, NC = Math.ceil(w / CW) + 1, NR = Math.ceil((h - FELL) / RH) + 3, say = caption(S.box, 'mx-s-wave-tag');
    const env = (x, t) => { const d = mod(x - CG * t - w * .46 + GAP / 2, GAP) - GAP / 2; return Math.exp(-d * d / (2 * SIG * SIG)); }, ph = (x, t) => K * x - OM * t, wave = (x, t) => env(x, t) * Math.cos(ph(x, t)), red = (x, t) => mod(Math.round(ph(x, t) / TAU), EV) === 2;
    const COL = { base:[34, 56, 98], pale:[238, 229, 207], deep:[15, 27, 54], red:[205, 63, 40], gold:[219, 168, 66] }, mix = (a, b, k) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k), R = rng(5);
    // 1本の糸の染め。山は白、谷は濃い藍。境目は、糸1本ごとにずらしてかすれさせる
    const dye = (x, t, j) => { const u = wave(x + j, t); let c = u > 0 ? mix(COL.base, red(x + j, t) && u > .1 ? COL.red : COL.pale, sm(.1, .5, u)) : mix(COL.base, COL.deep, sm(.1, .6, -u)); const d = mod(x - CG * t - w * .46 + GAP / 2, GAP) - GAP / 2; if (Math.abs(d + j * .5) < 3.4) c = mix(c, COL.gold, .85); return c; };
    // 布：織った1本を、織り目ごと「できあがりの絵」へ1回だけ書く。毎回はそれを下へずらして置くだけ
    const cl = document.createElement('canvas'), rw = document.createElement('canvas'), DR = Math.round(RH * dpr); cl.width = Math.round(w * dpr); cl.height = NR * DR; rw.width = NC; rw.height = 1; const cg = cl.getContext('2d'), rg = rw.getContext('2d'), row = rg.createImageData(NC, 1); let head = 0, count = 0, tm = 0, done = 0, cur = null;
    const weave = (t) => { const jr = (R() - .5) * 5; for (let i = 0; i < NC; i++){ const c = dye(i * CW, t, jr + (R() - .5) * 3), n = (R() - .5) * 16; row.data[i * 4] = c[0] + n; row.data[i * 4 + 1] = c[1] + n; row.data[i * 4 + 2] = c[2] + n; row.data[i * 4 + 3] = 255; } head = mod(head - 1, NR); rg.putImageData(row, 0, 0); cg.setTransform(1, 0, 0, 1, 0, 0); cg.imageSmoothingEnabled = false; cg.drawImage(rw, 0, 0, NC, 1, 0, head * DR, NC * CW * dpr, DR); cg.save(); cg.beginPath(); cg.rect(0, head * DR, cl.width, DR); cg.clip(); cg.setTransform(dpr, 0, 0, dpr, 0, head * DR - (count % 2) * RH * dpr); cg.fillStyle = pat; cg.fillRect(0, 0, w + CW, RH * 2); cg.restore(); cg.setTransform(1, 0, 0, 1, 0, 0); cg.fillStyle = side; cg.fillRect(0, head * DR, cl.width, DR); count++; };
    // 織り目：たて糸が上に出る所と、よこ糸が上に出る所が、市松に入れかわる
    const wv = sprite(CW * 2, RH * 2, dpr, (c) => { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++){ const x = a * CW, y = b * RH; if ((a + b) % 2){ c.fillStyle = 'rgba(20,34,64,.62)'; c.fillRect(x + .4, y, CW - .8, RH); c.fillStyle = 'rgba(150,175,215,.22)'; c.fillRect(x + 1, y + .4, 1, RH - .8); } else { c.fillStyle = 'rgba(255,255,255,.13)'; c.fillRect(x, y + .5, CW, 1); c.fillStyle = 'rgba(0,6,24,.3)'; c.fillRect(x, y + RH - 1, CW, 1); } } });
    const pat = cg.createPattern(wv, 'repeat'), side = cg.createLinearGradient(0, 0, cl.width, 0); pat.setTransform(new DOMMatrix([1 / dpr, 0, 0, 1 / dpr, 0, 0])); side.addColorStop(0, 'rgba(4,8,22,.2)'); side.addColorStop(.3, 'rgba(4,8,22,0)'); side.addColorStop(1, 'rgba(4,8,22,.16)');
    const YN = 9; for (let i = NR; i > 0; i--) weave(-(i - 1 + YN) / RATE);
    // 明るさ：下のはしは、木の棒に巻き取られて向こうへ回りこむ
    const light = sprite(w, h, 1, (c) => { let q = c.createLinearGradient(0, FELL, 0, h); q.addColorStop(0, 'rgba(6,12,30,.34)'); q.addColorStop(.07, 'rgba(6,12,30,0)'); q.addColorStop(.62, 'rgba(255,250,235,0)'); q.addColorStop(.74, 'rgba(255,250,235,.04)'); q.addColorStop(.84, 'rgba(255,250,235,.12)'); q.addColorStop(1, 'rgba(4,8,22,.78)'); c.fillStyle = q; c.fillRect(0, FELL, w, h - FELL); });
    const warp = sprite(w, FELL + 2, dpr, (c) => { c.fillStyle = '#e4dac4'; c.fillRect(0, 0, w, FELL + 2); const q = c.createLinearGradient(0, 0, 0, FELL); q.addColorStop(0, 'rgba(90,70,40,.3)'); q.addColorStop(.4, 'rgba(90,70,40,0)'); q.addColorStop(1, 'rgba(50,40,30,.3)'); c.fillStyle = q; c.fillRect(0, 0, w, FELL + 2); const r = rng(3); for (let i = 0; i < NC; i++){ const x = i * CW + 1; c.strokeStyle = i % 2 ? 'rgba(33,54,96,.92)' : 'rgba(58,84,132,.85)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + (r() - .5) * .6, 0); c.lineTo(x, FELL + 2); c.stroke(); } });
    const up = sprite(w, FELL + 2, dpr, (c) => { for (let i = 0; i < NC; i += 2){ c.fillStyle = 'rgba(33,54,96,.52)'; c.fillRect(i * CW + .2, 0, 1.6, FELL + 2); } });
    // 押し下げられていく糸。k=0 が今の波、k=1 で平らになって布に入る
    const keys = ['base', 'pale', 'deep', 'red'];
    const ST = 6, NP = Math.ceil((w + 8) / ST) + 1, memo = new Map(), shape = (t) => { const u = new Float32Array(NP), c = new Uint8Array(NP); for (let i = 0; i < NP; i++){ const x = i * ST - 4; u[i] = wave(x, t); c[i] = u[i] > .26 ? (red(x, t) ? 3 : 1) : u[i] < -.3 ? 2 : 0; } return { u, c }; };
    // 糸1本：影 → 地の色 → 色のちがう所だけ重ねる → 明るいすじ
    const line = (o, y, a, dy, only) => { g.beginPath(); let on = false; for (let i = 0; i < NP; i++){ if (only && o.c[i] !== only){ on = false; continue; } const x = i * ST - 4, yy = y - o.u[i] * a + dy; if (on) g.lineTo(x, yy); else if (only && i){ g.moveTo(x - ST, y - o.u[i - 1] * a + dy); g.lineTo(x, yy); } else g.moveTo(x, yy); on = true; } g.stroke(); };
    const yarn = (o, k, wd) => { const a = AMP * Math.pow(1 - k, 1.6), y = lerp(YB, FELL, Math.pow(k, .8)); g.lineCap = 'round'; g.lineJoin = 'round';
      g.lineWidth = wd; g.strokeStyle = 'rgba(20,18,30,.28)'; g.lineCap = 'butt'; g.lineJoin = 'bevel'; line(o, y, a, wd * .45); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = `rgb(${COL.base})`; line(o, y, a, 0); if (a > 1.5) for (let q = 1; q < 4; q++){ g.strokeStyle = `rgb(${COL[keys[q]]})`; line(o, y, a, 0, q); } g.lineCap = 'butt'; g.lineJoin = 'bevel'; g.lineWidth = wd * .28; g.strokeStyle = 'rgba(255,255,255,.3)'; line(o, y, a, -wd * .22); };
    // 押し下げられていく糸：線を引かず、画素のたて1列ごとに「糸の太さぶん」を直接ぬる。本数が多くても軽い
    const PW = Math.round(w * dpr), PY = Math.floor((YB - AMP - 5) * dpr), PH = Math.ceil((FELL + 2) * dpr) - PY, TOP = (() => { const c = warp.getContext('2d'); c.drawImage(up, 0, 0, w, FELL + 2); return c.getImageData(0, PY, PW, PH); })(), pix = g.createImageData(PW, PH), px = new Uint32Array(pix.data.buffer), bg = new Uint32Array(TOP.data.buffer);
    // たて糸が上に重なる列は、色を少し藍に寄せておく。[列の種類][色]
    const TINT = [0, 1].map(m => keys.map(k => { const c = m ? mix(COL[k], [33, 54, 96], .52) : COL[k]; return (255 << 24 | Math.round(c[2]) << 16 | Math.round(c[1]) << 8 | Math.round(c[0])) >>> 0; })), over = Uint8Array.from({ length:PW }, (_, i) => { const x = (i + .5) / dpr; return x % (CW * 2) > .2 && x % (CW * 2) < 1.8 ? 1 : 0; });
    const blend = (a, b, k) => { const q = Math.round(k * 256), r = 256 - q; return ((((a & 0xff00ff) * r + (b & 0xff00ff) * q) >>> 8 & 0xff00ff) | (((a >>> 8 & 0xff) * r + (b >>> 8 & 0xff) * q) & 0xff00) | 0xff000000) >>> 0; };
    const past = (n) => { let o = memo.get(n); if (o) return o; o = memo.get(n - YN) || { u:new Float32Array(PW), c:new Uint8Array(PW) }; for (const q of memo.keys()) if (q <= n - YN) memo.delete(q); const t = n / RATE; for (let i = 0; i < PW; i++){ const x = (i + .5) / dpr, u = o.u[i] = wave(x, t); o.c[i] = u > .26 ? (red(x, t) ? 3 : 1) : u < -.3 ? 2 : 0; } memo.set(n, o); return o; };
    const thread = (o, k) => { const a = AMP * Math.pow(1 - k, 1.6) * dpr, y = lerp(YB, FELL, Math.pow(k, .8)) * dpr - PY, u = o.u; for (let i = 0; i < PW; i++){ const s = (u[Math.min(PW - 1, i + 1)] - u[Math.max(0, i - 1)]) * a * .5, half = 1.7 * dpr * Math.sqrt(1 + s * s), c = y - u[i] * a, p = Math.max(0, c - half), e = Math.min(PH - .01, c + half), col = TINT[over[i]][a > 1.5 ? o.c[i] : 0]; let j = Math.ceil(p), m = Math.floor(e), q = (j - 1) * PW + i; if (j > 0 && j - p > .02) px[q] = blend(px[q], col, j - p); for (q = j * PW + i; j < m; j++, q += PW) px[q] = col; if (e - m > .02) px[q] = blend(px[q], col, e - m); } };
    S.sim = (dt) => { tm += dt; const n = Math.floor(tm * RATE); while (done < n){ done++; weave(done / RATE - YN / RATE); } };
    S.frame = () => { const f = tm * RATE - done, t0 = tm;
      g.imageSmoothingEnabled = false; const y0 = Math.round((FELL - RH + f * RH) * dpr) / dpr, a = NR - head, u = RH; g.drawImage(cl, 0, head * DR, cl.width, a * DR, 0, y0, w, a * u); if (head) g.drawImage(cl, 0, 0, cl.width, head * DR, 0, y0 + a * u, w, head * u); g.imageSmoothingEnabled = true;
      for (const [p, q] of [[FELL, FELL + (h - FELL) * .07], [FELL + (h - FELL) * .62, h]]){ const s = Math.floor(p), e = Math.ceil(q); g.drawImage(light, 0, s, w, e - s, 0, s, w, e - s); }
      g.drawImage(warp, 0, 0, w, FELL + 2); px.set(bg); for (let i = YN - 1; i > 0; i--) thread(past(done - i), Math.min(1, (i + f) / YN)); g.putImageData(pix, 0, PY); yarn(shape(t0), 0, 7);
      // 赤い山のうち、画面の真ん中に近い1つに しるしを付け、束の中のどこにいるかで文を決める
      let best = null; const n0 = Math.floor(ph(0, t0) / TAU), n1 = Math.ceil(ph(w, t0) / TAU); for (let n = n0; n <= n1; n++) if (mod(n, EV) === 2){ const x = (n * TAU + OM * t0) / K, e = env(x, t0); if (e > .22 && x > (nar ? 20 : 340) && x < w - 20){ const sc = n === cur ? -999 : Math.abs(x - w * .5) + (x - CG * t0 > 0 && mod(x - CG * t0 - w * .46 + GAP / 2, GAP) > GAP / 2 ? 260 : 0); if (!best || sc < best.sc) best = { n, x, e, sc }; } }
      cur = best ? best.n : null; if (!best) say('山は、束の2倍の速さで進む'); if (best){ const d = mod(best.x - CG * t0 - w * .46 + GAP / 2, GAP) - GAP / 2, y = YB - best.e * AMP - 13; g.globalAlpha = sm(.22, .5, best.e); g.fillStyle = '#b5311d'; g.beginPath(); g.moveTo(best.x, y + 5); g.lineTo(best.x - 7, y - 7); g.lineTo(best.x + 7, y - 7); g.fill(); g.globalAlpha = 1; say(d < -SIG * .55 ? '赤い山が、束のうしろで生まれる' : d < SIG * .55 ? '真ん中で高くなり、前へ追いこす' : '束の前のはしで、消えていく'); } };
  }, { still:4, cls:'mx-s-wave-cloth', bg:'#22385f', label:'波の形の糸が上から1本ずつ織られ、太い帯と細かいしまがななめに走る藍色の布になる' }),
  recipe:[['速さ', '束は毎秒34px、山は毎秒68px（ちょうど2倍）'], ['波', '山の間隔50px。束の太さは74px（釣り鐘の形）。束は430pxおき'], ['織る速さ', '1秒に12本。糸1本は4px。布に見えているのは、約6秒前まで'], ['染め', '山は白 #eee5cf、谷は濃い藍 #0f1b36、地は藍 #223862。6つに1つの山を赤 #cd3f28 に染める'], ['金の線', '束の真ん中の道'], ['かすれ', '糸ごとに、染める場所を±4pxずらす']],
  reduce:'帯としまが見える布の1枚で止めます。',
  prompt:`波の「束」と「山」の速さのちがいを、藍色の絣（かすり）の布が織られていく絵で見せてください。Canvas 2D で作ります。
・波は、山の間隔50px、束の太さ74px（釣り鐘の形）。高さは 釣り鐘(x − 34t) × cos(2π(x − 68t)/50)。束は毎秒34px、山はその2倍の毎秒68pxで右へ進む。束を430pxおきに並べる。
・いちばん上に、今の波の形をした太さ7pxの糸を1本置く。1秒に12回、その時刻の波を1本のよこ糸に染めて、下へ押しつけ、平らにしながら布に足す。布は下へ送られ、下のはしで棒に巻き取られて暗くなる。
・染めの色：波の高い所は生成り #eee5cf、低い所は濃い藍 #0f1b36、波のない所は藍 #223862。境目は糸ごとに±4pxずらして、絣のようにかすれさせる。糸1本は4pxで、たて糸とよこ糸が市松に上へ出る織り目を重ねる。
・6つに1つの山だけを赤 #cd3f28 に染める。赤い線は、束の帯のうしろから入り、真ん中を通って、前へ抜ける。束の真ん中の道は、細い金色の線で織る。
・今の糸の上で、赤い山に小さな三角のしるしを付ける。左上の文は、その山が束のどこにいるか（うしろ・真ん中・前）で変える。
・グラフの軸や数字は出さない。布の美しさを主役にする。`,
  code:`const packet = (x, t) => Math.exp(-((x - 34 * t) ** 2) / (2 * 74 ** 2));
const height = (x, t) => packet(x, t) * Math.cos(2 * PI * (x - 68 * t) / 50);
// 1秒に12回、今の波を1本の糸にして織りこむ
function weave(t){
  for (let i = 0; i < threads; i++) row[i] = dye(height(i * 4 + fray(), t));
  top = (top - 1 + rows) % rows;      // いちばん古い糸の場所へ上書きする
  cloth.putImageData(row, 0, top);
}` });

/* ---------- 音の衝撃波（シェーダー・影の写真） ---------- 物は画面に固定し、出した輪が、うしろへ流れながら広がる。長さは画素 */
items.push({ name:'音の壁：輪が詰まって、円すいになる', en:'Mach Cone', h:450, wide:true, tags:['シェーダー', '衝撃波', '白黒写真', '速さ'],
  desc:'空気のむらを写す、実験の写真のような画面です。飛ぶ物は、いつも音の輪を出しています。遅い時は、輪が先に前へ逃げます。音と同じ速さになると、<b>前の輪がどれも逃げられず、鼻先で1枚の壁に重なり</b>、追いこすと、輪は細い円すいにまとまります。線を引いたのではなく、輪の重なりから自然に現れる形です。遅くなると、壁だけが物を離れて先へ進みます。物の速さで、まわりの模様が別の形に切り替わる動きは、加速の演出や、切りかわりの瞬間の見せ方に使えます。',
  init:(el) => { let st = null, touched = false; const N = 60; const V = shade(el, `uniform vec3 uC[${N}];` + NS + `
    float fb(vec2 p){ return ns(p) * .5 + ns(p * 2.1 + 3.) * .27 + ns(p * 4.3 + 7.) * .15 + ns(p * 9. + 1.) * .08; }
    void mainImage(out vec4 o, in vec2 px){ float d = uRes.x / uW0; vec2 R = uRes / d, p = px / d - uO; float s = 0.;
      // 輪1つ＝押された空気と、引かれた空気の組。上下のむらだけが写るので、上半分と下半分で明暗が入れかわる
      for (int i = 0; i < ${N}; i++){ vec3 c = uC[i]; if (c.z < 1.) continue; vec2 q = p - vec2(c.x, 0.); float r = length(q), ft = 1. + 1.7 * uWall * smoothstep(.6, .97, q.x / r), w = 2.6 + c.z * .006, a = (r - c.z) / w, k = 7.2 / sqrt(c.z + 14.); if (abs(a) < 3.) s -= a * exp(-a * a) * k * ft * (q.y / r + .16 * q.x / r); q.x += uTail; r = length(q); a = (r - c.z) / w; if (abs(a) < 3.) s -= a * exp(-a * a) * k * .55 * (q.y / r); }
      // うしろの乱れた空気
      float x = -p.x - uTail; if (x > 0.){ float wd = 4. + 1.5 * sqrt(x) + x * .03, m = smoothstep(wd, wd * .35, abs(p.y + (fb(vec2(x * .02 - uDist * .02, 4.)) - .5) * min(wd, x * .3))); vec2 q = vec2(p.x - uDist, p.y) * vec2(.035, .075); s += (fb(q + vec2(0., .35)) - fb(q - vec2(0., .35))) * 2.1 * m * exp(-x / 620.) * smoothstep(0., 14., x) * min(1.2, .35 + uM * .5); }
      s += (fb(vec2((p.x - uDist * .3) * .006, p.y * .008)) - .5) * .16;
      float g = tanh(s * 1.05); vec3 mid = vec3(.62, .655, .585), c = g > 0. ? mix(mid, vec3(.965, .972, .89), g) : mix(mid, vec3(.12, .15, .145), -g); c *= 1.04 + .1 * (p.y / R.y);
      float v = length(px / d - R * .5 - vec2(0., 6.)), rr = uRad; c = mix(vec3(.05, .06, .06), c, smoothstep(rr + 2., rr - 5., v)) * (1. - .22 * smoothstep(rr * .55, rr, v)); c += (h1(floor(px) + 3.) - .5) * .045;
      if (uM > 1.06){ float mu = asin(1. / uM), k = smoothstep(1.06, 1.16, uM); vec2 q = vec2(-p.x, abs(p.y)); float ang = atan(q.y, q.x), l = length(q); c = mix(c, vec3(.78, .2, .1), k * smoothstep(1.4, .5, abs(l - uArc)) * step(ang, mu) * step(0., q.x)); c = mix(c, vec3(.78, .2, .1), k * .9 * smoothstep(1.2, .4, abs(q.y)) * step(uTail + 4., q.x) * step(q.x, uArc)); }
      o = vec4(c, 1.); }`,
    { dpr:1.5, uniforms:{ uW0:1000, uO:[600, 225], uM:.6, uTail:96, uDist:0, uWall:0, uRad:545, uArc:190 }, still:7.4, label:'灰色の実験写真。細い物体が出す音の輪が、鼻先に詰まって壁になり、追いこすと円すい形にまとまる',
      setup:(S) => { const { T, U, box } = S, w = box.clientWidth, h = box.clientHeight, nar = w < 600, C = nar ? 105 : 150, DT = .11, L = nar ? 62 : 96, ox = nar ? w * .68 : w * .64, oy = h * (nar ? .5 : .49), say = caption(box, 'mx-s-wave-film'); U.uW0.value = w; U.uO.value.set(ox, h - oy); U.uTail.value = L; U.uRad.value = nar ? 262 : 535; U.uArc.value = nar ? 118 : 190; U.uC = { value:Array.from({ length:N }, () => new T.Vector3()) };
        const model = sprite(L + 20, 40, Math.min(3, (devicePixelRatio || 1) * 1.5), (g) => { g.translate(L + 10, 20); g.fillStyle = '#090c0d'; const k = L / 96; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-16 * k, -4.4 * k, -30 * k, -6.4 * k, -44 * k, -6.6 * k); g.lineTo(-66 * k, -6.6 * k); g.lineTo(-88 * k, -15 * k); g.lineTo(-98 * k, -15 * k); g.lineTo(-93 * k, -5 * k); g.lineTo(-96 * k, 0); g.lineTo(-93 * k, 5 * k); g.lineTo(-98 * k, 15 * k); g.lineTo(-88 * k, 15 * k); g.lineTo(-66 * k, 6.6 * k); g.lineTo(-44 * k, 6.6 * k); g.bezierCurveTo(-30 * k, 6.4 * k, -16 * k, 4.4 * k, 0, 0); g.fill(); });
        model.style.cssText = `position:absolute;left:${ox - L - 10}px;top:${oy - 20}px;width:${L + 20}px;height:40px`; box.append(model);
        // 輪：出してからの時間と、その間に物が進んだ道のりを覚えておく
        let M = .62, dist = 0, em = 0, fast = 0, prev = M; const ring = []; for (let i = 0; i < N; i++) ring.push({ a:i * DT + .01, x:-M * C * i * DT }); let ptr = 0;
        const plan = (t) => track([[0, .62], [2.2, 1], [3.8, 1], [5.6, 1.5], [7.6, 2.05], [9.8, 2.05], [11.4, .82], [13.6, .62], [15, .62]], mod(t, 15), ease.inOutSine);
        S.sim = (dt, t) => { prev = M; M = touched ? damp(M, st.m / 100, 2.2, dt) : plan(t); if (!touched) follow(el, 0, M * 100, '×' + M.toFixed(2)); const dx = M * C * dt; dist += dx; for (const r of ring){ r.a += dt; r.x -= dx; } em += dt; while (em >= DT){ em -= DT; let old = ring[0]; for (const r of ring) if (r.a > old.a) old = r; old.a = em; old.x = -M * C * em; }
          ring.forEach((r, i) => U.uC.value[i].set(r.x, 0, r.a * C)); U.uM.value = M; U.uDist.value = -dist; U.uWall.value = damp(U.uWall.value, fast ? 0 : Math.exp(-(((M - 1) / .09) ** 2)), 4, dt); if (M > 1.2) fast = 1; if (fast && M >= prev && M < .95) fast = 0;
          const mu = Math.asin(Math.min(1, 1 / M)) * 180 / PI, sp = `<small>速さは音の ${M.toFixed(2)}倍${M > 1.06 ? `${nar ? '<br>' : '・'}片側の角度 ${Math.round(mu)}°` : ''}</small>`;
          say((M > 1.06 ? '音を追いこす：円すいになる' : M > .93 ? (fast ? '音より遅くなる：壁が離れはじめる' : '音に追いつく：輪が壁になる') : fast ? '壁だけが、先へ進んでいく' : '輪が、先に前へ逃げる') + sp); }; S.sim(0, 0); } });
    st = MX.panel(el, [['m', '速さ（音の何倍）', 30, 260, 1, 62, v => '×' + (v / 100).toFixed(2)]], () => { touched = true; }); return V; },
  recipe:[['輪', '0.11秒ごとに1つ。毎秒150px（スマホ105px）で広がる。60個までを覚えておく'], ['速さ', '15秒で1周。音の0.62倍 → 2.2秒で1倍（1.6秒止める）→ 7.6秒で2.05倍 → 11.4秒で0.82倍'], ['円すいの角度', '片側の角度は asin(1÷速さの倍率)。2.05倍で約29度。線は引かず、輪の重なりだけで現れる'], ['明るさ', '輪のふち（はば約3px）の外と内で明暗を付け、上半分と下半分で明暗を入れかえる。1倍の時だけ、前の壁を約2.7倍に強める'], ['物', '長さ96px。鼻先と尾の2か所から輪を出し、尾の輪は0.55倍の強さ'], ['色', '地 #9ea795、明 #f6f8e3、暗 #1f2625、角度の線 #c7331a']],
  reduce:'音の約2倍で、円すいがいちばん細い1枚で止めます。つまみは使えます。',
  prompt:`飛ぶ物が音の速さを超える時の、音の輪の重なりを、実験室の白黒写真（空気のむらを写す撮り方）のような絵で作ってください。WebGL のシェーダーを使います。
・画面は灰緑 #9ea795 の写真。四すみは丸いのぞき窓のふちで暗く落とす。細かい粒子を少し足す。
・飛ぶ物は、黒い影だけの細い矢のような形（長さ96px、うしろに三角の羽根）。画面の右寄りに固定し、まわりの空気の方を左へ流す。
・主役：物の鼻先から、0.11秒ごとに輪を1つ出す。輪は毎秒150pxで広がりながら、物の速さでうしろへ流れる。尾からも、弱い輪を同じように出す。
・輪は線ではなく、明るさの差で描く。ふちの外と内で明暗を反対にし、上半分と下半分でも入れかえる（真横はほとんど写らない）。輪どうしは足し算で重ねる。
・速さを15秒で変える：音の0.62倍（輪が前へ逃げる）→ 2.2秒で1倍。そのまま1.6秒止めて、前の輪が鼻先で1枚の濃い壁に重なるのを見せる（壁の所だけ明暗を約2.7倍に強める）→ 7.6秒で2.05倍（輪の重なりから円すいが現れ、細くなる）→ 11.4秒で0.82倍（壁だけが物を離れて前へ進む）。円すいの線は自分で引かず、重なりから出す。
・音より速い間だけ、うしろに赤い細い弧で角度を示す。角度は asin(1÷倍率)。
・物のうしろには、乱れた空気の細かい明暗を流す。
・左上の文と数字は、今の速さから決める。速さのつまみも付ける。`,
  code:`// 輪は、出した時の場所に置いていかれ、同じ速さで広がるだけ
rings.forEach(r => { r.age += dt; r.x -= speed * dt; });
if (time > next) rings.push({ age:0, x:0 }), next += .11;
// 画素：全部の輪の、ふちの明暗を足す。壁も円すいも、ここから現れる
for (int i = 0; i < 60; i++){
  float a = (distance(p, center[i]) - age[i] * 150.) / 3.;
  shade -= a * exp(-a * a) * normalize(p - center[i]).y;
}` });

/* ---------- シャボン膜の色の帯（シェーダー＋流れの計算） ---------- 厚さ（ナノメートル）を流れで動かし、厚さから色を計算する */
items.push({ name:'シャボン膜：色の帯が下り、上から黒くなる', en:'Draining Soap Film', h:460, wide:true, tags:['シェーダー', '流れの計算', '薄い膜の色', 'なぞる'],
  desc:'膜の表と裏ではね返った光が重なると、厚さごとに決まった色だけが強まります。重さで液が下りるので、<b>色の帯は下へ動きながら広がり、いちばん薄い上のはしから黒くなります</b>。黒は「はね返る光が打ち消し合った」色で、膜はまだそこにあります。下と左右のふちでは、先に薄くなった所が軽くなって、煙のように昇ります。最後は黒い所から割れ、棒が新しい膜を張り直します。膜をなぞると、色が混ざります。時間とともに落ち着いていく色は、待ち時間や、深呼吸の画面に向いています。',
  init:(el) => shade(el, `uniform sampler2D uH, uL; uniform vec4 uF; uniform vec3 uHole; uniform vec4 uPp;` + NS + `
    vec4 cub(float v){ vec4 n = vec4(1., 2., 3., 4.) - v, s = n * n * n; float x = s.x, y = s.y - 4. * s.x, z = s.z - 4. * s.y + 6. * s.x; return vec4(x, y, z, 6. - x - y - z) / 6.; }
    // 4×4 のますから、角のない厚さを読む
    float thick(vec2 uv){ vec2 g = vec2(uGX, uGY), c = uv * g - .5, f = fract(c); c -= f; vec4 a = cub(f.x), b = cub(f.y); vec4 s = vec4(a.xz + a.yw, b.xz + b.yw), o = c.xxyy + vec2(-.5, 1.5).xyxy + vec4(a.yw, b.yw) / s; o /= g.xxyy; float sx = s.x / (s.x + s.y), sy = s.z / (s.z + s.w); return mix(mix(texture2D(uH, o.yw).x, texture2D(uH, o.xw).x, sx), mix(texture2D(uH, o.yz).x, texture2D(uH, o.xz).x, sx), sy); }
    void mainImage(out vec4 o, in vec2 px){ float d = uRes.x / uW0; vec2 p = px / d; p.y = uRes.y / d - p.y; vec2 uv = (p - uF.xy) / uF.zw; vec3 c = mix(vec3(.02, .022, .026), vec3(.045, .047, .052), smoothstep(1.1, 0., length((p - vec2(uW0 * .5, uRes.y / d)) / uRes.y * d)));
      vec2 e = abs(uv - .5) * uF.zw - uF.zw * .5; float inn = max(e.x, e.y);
      if (inn < 0. && p.x < uRod){ float hd = length(p - uHole.xy) - uHole.z, wob = 6. * (ns(p * .07) - .5); hd += uHole.z > 0. ? wob : 0.; if (uHole.z <= 0. || hd > 0.){ float h = thick(uv), gx = thick(uv + vec2(1.5 / uGX, 0.)) - h; float lum = .2 + 1.05 * exp(-pow((uv.x - .37 + (uv.y - .5) * .16) / .3, 2.)) * (1. - .35 * uv.y) + .5 * exp(-pow((uv.x - .9 + uv.y * .05) / .07, 2.)); vec3 k = texture2D(uL, vec2(h / 1500., .5)).rgb; k = mix(vec3(dot(k, vec3(.25, .62, .13))), k, .84); k *= lum * clamp(1. + gx * .004, .6, 1.5); c = 1. - exp(-k * 1.25) + vec3(.0016, .0019, .0024); c = pow(max(c, 0.), vec3(.4545));
          c += vec3(.55, .6, .65) * smoothstep(9., 0., -inn) * .16; if (uHole.z > 0.) c = mix(c, vec3(.95, .97, 1.), smoothstep(10., 1., hd) * .92); } }
      // 割れたふちに集まった液が、しずくになって飛ぶ
      if (uPp.x > 0.) for (int i = 0; i < 26; i++){ float f = float(i), t0 = .03 + .24 * h1(vec2(f, 3.)), t = uPp.x - t0; if (t < 0.) continue; float a = f * 2.4, R = uPp.y * pow(t0 / .34, 1.1); vec2 q = uHole.xy + vec2(cos(a), sin(a)) * (R + 260. * t) + vec2(0., 520. * t * t); vec2 b = abs(q - uF.xy - uF.zw * .5) - uF.zw * .5; if (max(b.x, b.y) > 0.) continue; float r = 1.2 + 2. * h1(vec2(f, 9.)); c = mix(c, vec3(.86, .92, .97), smoothstep(r + .8, r - .8, length(p - q)) * smoothstep(.75, .3, t)); }
      o = vec4(c + (h1(floor(px)) - .5) * .012, 1.); }`,
    { dpr:1.5, uniforms:{ uW0:1000, uGX:150, uGY:70, uRod:4000 }, still:7.5, cls:'mx-s-wave-soap', label:'黒い部屋の四角い枠に張ったシャボン膜。うずまく色が横じまの帯に落ち着き、下へ流れて、上のはしから黒くなる',
      setup:(S) => { const { T, U, box } = S, w = box.clientWidth, h = box.clientHeight, nar = w < 600, d = Math.min(2, devicePixelRatio || 1), m = nar ? 16 : 40, top = nar ? 74 : 62, F = [m, top, w - m * 2, h - top - (nar ? 26 : 30)], say = caption(box, 'mx-s-wave-lt'); U.uW0.value = w; U.uF = { value:new T.Vector4(...F) }; U.uHole = { value:new T.Vector3(0, 0, 0) }; U.uPp = { value:new T.Vector4(0, Math.max(w, h) * 1.25, 0, 0) };
        const GX = nar ? 84 : 168, GY = Math.round(GX * F[3] / F[2]), N = GX * GY; U.uGX.value = GX; U.uGY.value = GY;
        // 厚さから色へ：表と裏の光の重なりを、波長ごとに足して、目の感じ方で赤緑青にする
        const LN = 1024, lut = halfTex(T, LN, 1), G = (x, a, m0, s1, s2) => a * Math.exp(-.5 * ((x - m0) / (x < m0 ? s1 : s2)) ** 2); let wx = 0, wy = 0, wz = 0; const spec = []; for (let l = 385; l <= 720; l += 5){ const X = G(l, 1.056, 599.8, 37.9, 31) + G(l, .362, 442, 16, 26.7) - G(l, .065, 501.1, 20.4, 26.2), Y = G(l, .821, 568.8, 46.9, 40.5) + G(l, .286, 530.9, 16.3, 31.1), Z = G(l, 1.217, 437, 11.8, 36) + G(l, .681, 459, 26, 13.8); spec.push([l, X, Y, Z]); wx += X; wy += Y; wz += Z; }
        for (let i = 0; i < LN; i++){ const th = i / LN * 1500; let X = 0, Y = 0, Z = 0; for (const [l, a, b, c] of spec){ const r = Math.sin(TAU * 1.33 * th / l) ** 2; X += a * r; Y += b * r; Z += c * r; } X *= .9505 / wx; Y /= wy; Z *= 1.089 / wz; lut.put(i, Math.max(0, 3.2406 * X - 1.5372 * Y - .4986 * Z), Math.max(0, -.9689 * X + 1.8758 * Y + .0415 * Z), Math.max(0, .0557 * X - .204 * Y + 1.057 * Z), 1); } lut.t.needsUpdate = true; U.uL = { value:lut.t };
        // 流れ：厚い所は重くて沈み、薄い所は軽くて昇る
        let u = new Float32Array(N), v = new Float32Array(N), q = new Float32Array(N), u2 = new Float32Array(N), v2 = new Float32Array(N), q2 = new Float32Array(N); const p = new Float32Array(N), dv = new Float32Array(N), tex = halfTex(T, GX, GY); U.uH = { value:tex.t }; S.offs.push(() => { tex.t.dispose(); lut.t.dispose(); });
        const target = (y, a) => { const z = Math.max(0, y - a * .46); return 5 + (1080 - 560 * a) * Math.pow(z, 1.08) * (1 + .25 * a); }; let age = 0, seed = 1, z0 = 0;
        const fill = (s) => { for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++){ const k = j * GX + i, x = i / GX * F[2] / F[3], y = j / GY; q[k] = 430 + y * 430 + 230 * fbm(x * 2.6 + s * 7, y * 1.7, s, 3) + 200 * noise(x * 5 + s, y * .9, 4); u[k] = v[k] = p[k] = 0; } };
        const adv = (A, B, dt) => { for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++){ const k = j * GX + i; let x = i - u[k] * dt, y = j - v[k] * dt; x = x < 0 ? 0 : x > GX - 1.001 ? GX - 1.001 : x; y = y < 0 ? 0 : y > GY - 1.001 ? GY - 1.001 : y; const a = x | 0, b = y | 0, fx = x - a, fy = y - b, o = b * GX + a; B[k] = (A[o] * (1 - fx) + A[o + 1] * fx) * (1 - fy) + (A[o + GX] * (1 - fx) + A[o + GX + 1] * fx) * fy; } };
        const step = (dt) => { age += dt; const a = clamp((age - .5) / 13), dmp = Math.exp(-dt * lerp(.5, 1.5, a)), R0 = GY / 100;
          for (let j = 0; j < GY; j++){ let s = 0; const o = j * GX; for (let i = 0; i < GX; i++) s += q[o + i]; s /= GX; for (let i = 0; i < GX; i++){ v[o + i] = (v[o + i] + dt * (q[o + i] - s) * 1.25 * R0) * dmp; u[o + i] *= dmp; } }
          if (S.ptr.over){ const X = (S.ptr.px - F[0]) / F[2] * GX, Y = (S.ptr.py - F[1]) / F[3] * GY, L = S.ptr.lx == null ? [X, Y] : [S.ptr.lx, S.ptr.ly], vx = (X - L[0]) / dt, vy = (Y - L[1]) / dt; S.ptr.lx = X; S.ptr.ly = Y; const r = 5; for (let j = Math.max(1, Y - r | 0); j < Math.min(GY - 1, Y + r); j++) for (let i = Math.max(1, X - r | 0); i < Math.min(GX - 1, X + r); i++){ const g = Math.exp(-((i - X) ** 2 + (j - Y) ** 2) / 9) * .5, k = j * GX + i; u[k] = lerp(u[k], clamp(vx, -60, 60), g); v[k] = lerp(v[k], clamp(vy, -60, 60), g); } } else S.ptr.lx = null;
          for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++){ const k = j * GX + i; dv[k] = ((i < GX - 1 ? u[k + 1] : 0) - (i ? u[k - 1] : 0) + (j < GY - 1 ? v[k + GX] : 0) - (j ? v[k - GX] : 0)) * .5; }
          for (let n = 0; n < 12; n++) for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++){ const k = j * GX + i, c = p[k]; p[k] = c + 1.6 * (((i ? p[k - 1] : c) + (i < GX - 1 ? p[k + 1] : c) + (j ? p[k - GX] : c) + (j < GY - 1 ? p[k + GX] : c) - dv[k]) * .25 - c); }
          for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++){ const k = j * GX + i, c = p[k]; u[k] = i && i < GX - 1 ? u[k] - ((p[k + 1]) - (p[k - 1])) * .5 : 0; v[k] = j && j < GY - 1 ? v[k] - (p[k + GX] - p[k - GX]) * .5 : 0; }
          adv(u, u2, dt); adv(v, v2, dt); adv(q, q2, dt); [u, u2, v, v2, q, q2] = [u2, u, v2, v, q2, q];
          // 全体は、決まった速さで薄くなる。下と左右のふちでは、ところどころが先に薄くなる
          const k1 = 1 - Math.exp(-dt * lerp(.16, .75, sm(0, .5, a)));
          const kb = 1 - Math.exp(-dt * .1);
          for (let j = 0; j < GY; j++){ const y = (j + .5) / GY, H = target(y, a), eL = noise(y * 9, age * .9, 1), eR = noise(y * 9, age * .9, 8); let mean = 0; for (let i = 0; i < GX; i++) mean += q[j * GX + i]; const sh = (H - mean / GX) * k1; for (let i = 0; i < GX; i++){ const k = j * GX + i; q[k] = Math.max(4, q[k] + sh + (H - q[k]) * kb); const eg = Math.min(i, GX - 1 - i), fl = GY - 1 - j, s = eg < 4 ? (i < 4 ? eL : eR) : fl < 5 ? noise(i / GY * 5, age * .5, 15) : 0; if (s > .1) q[k] += (H * .55 - q[k]) * dt * 11 * (1 - Math.min(eg < 4 ? eg / 4 : 9, fl / 5, 1)) * Math.min(1, (s - .1) * 3.4); } } };
        const upl = () => { for (let k = 0; k < N; k++) tex.d[k * 4] = T.DataUtils.toHalfFloat(q[k]); tex.t.needsUpdate = true; };
        // 枠と、膜を張る棒
        const px = (W, H, f) => { const c = sprite(W, H, d, f); c.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`; box.append(c); return c; };
        px(w, h, (g) => { const wire = (lw, col, o) => { g.strokeStyle = col; g.lineWidth = lw; g.strokeRect(F[0] + o, F[1] + o, F[2], F[3]); }; wire(5, '#1b1e21', 0); wire(3.4, '#7e878d', 0); wire(1.1, '#e9eef0', -.8); g.strokeStyle = '#7e878d'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(w / 2, F[1] + F[3]); g.lineTo(w / 2, h); g.stroke(); g.strokeStyle = '#e9eef0'; g.lineWidth = 1; g.beginPath(); g.moveTo(w / 2 - .8, F[1] + F[3]); g.lineTo(w / 2 - .8, h); g.stroke();
          for (const s of [.18, .43, .71, .9]){ g.fillStyle = 'rgba(190,205,212,.35)'; g.beginPath(); g.ellipse(F[0] + F[2] * s, F[1] + F[3] + 3, 9, 3.4, 0, 0, TAU); g.fill(); } });
        const rod = px(10, F[3] + 22, (g) => { const q = g.createLinearGradient(1, 0, 9, 0); q.addColorStop(0, '#4c5357'); q.addColorStop(.35, '#f4f7f8'); q.addColorStop(.6, '#9aa3a8'); q.addColorStop(1, '#2c3134'); g.fillStyle = q; g.beginPath(); g.roundRect(1, 0, 8, F[3] + 22, 4); g.fill(); });
        const LIFE = 14.2, POP = .34, WAIT = .08, DRAW = 1.35, CYC = LIFE + POP + WAIT + DRAW; let acc = 0, t0 = 0, black = 0, cy = 0; fill(1); for (let i = 0; i < 46; i++) step(1 / 30); const A0 = age; upl();
        const hole = [F[0] + F[2] * .63, F[1] + F[3] * .16];
        S.sim = (dt, time) => { t0 += dt; if (t0 >= CYC) t0 -= CYC; const s = t0;
          const pop = s - LIFE, dr = s - LIFE - POP - WAIT; U.uPp.value.x = pop > 0 && pop < 1.1 ? pop : 0; U.uHole.value.set(...hole, pop > 0 && dr < 0 ? 2 + Math.max(w, h) * 1.25 * Math.pow(clamp(pop / POP), 1.1) : 0);
          if (dr >= 0){ if (cy === 0){ cy = 1; age = 0; fill(++seed); } const k = ease.inOutSine(clamp(dr / DRAW)); U.uRod.value = F[0] + F[2] * k; rod.style.opacity = sm(0, .08, dr) * (1 - sm(DRAW - .06, DRAW, dr)); rod.style.transform = `translate(${U.uRod.value - 5}px,${F[1] - 11}px)`; } else { cy = 0; U.uRod.value = 4000; rod.style.opacity = 0; }
          acc += dt; if (acc >= 1 / 30 && !(pop > 0 && dr < 0)){ acc = Math.min(acc - 1 / 30, 1 / 30); step(1 / 30); upl(); let b = 0; for (let k = 0; k < N; k += 7) if (q[k] < 30) b += 7; black = b / N; }
          say(pop > 0 && dr < 0 ? '黒い所から、割れる' : dr >= 0 ? '棒が、新しい膜を張る' : black < .04 ? '厚い所は沈み、薄い所は昇る<small>膜をなぞると、色が混ざる</small>' : `黒い膜：全体の ${Math.round(black * 100)}%<small>なくなったのではない。色の帯より、ずっと薄い膜</small>`); }; S.sim(0, 0); } }),
  recipe:[['色', '厚さ d の膜で強まる光の量は sin²(2π×1.33×d÷波長)。385〜720nm を足して赤緑青にする'], ['厚さ', '張った時は約430〜860nm。13秒かけて、上のはし 約5nm、下のはし約350nm まで薄くなる'], ['流れ', '168×約80の格子（スマホ84×約97）を1秒に30回解く。厚い所は沈み、薄い所は昇る'], ['黒く見える所', '厚さ30nm より薄い所を数えて、割合を出す'], ['割れ方', '0.34秒で穴が広がり、ふちの液がしずくになって飛ぶ。すぐに棒が1.35秒で左から右へ張り直す'], ['1周', '約16秒']],
  reduce:'色の帯が並び、上が黒くなりはじめた1枚で止めます。',
  prompt:`黒い部屋に置いた四角い針金の枠に、シャボン膜が張ってある画面を、WebGL のシェーダーと簡単な流れの計算で作ってください。
・主役：厚さで決まる色の帯が、下へ動きながら広がり、上のはしから黒くなること。
・色は手で選ばず、計算で出す。厚さ d（ナノメートル）で、波長 L の光がはね返る量は sin²(2π×1.33×d/L)。385〜720nm の波長を足して、人の目の感じ方で赤・緑・青に直し、厚さ0〜1500nm の色の表を作る。0nm の近くは黒、100nm くらいが白、その下が黄・赤紫・青・緑とくり返す。
・厚さの分布は、168×80 くらいの格子で流れを解いて動かす。その段の平均より厚い所は下へ、薄い所は上へ押す。張ったばかりの時は、厚さ430〜860nm のむらがあって、色がうずを巻く。だんだん横じまに落ち着く。下と左右のふちでは、ところどころ先に薄くなった所が、煙のように昇る。
・13秒かけて、上は約5nm、下は約350nm まで薄くする。黒い所が上から増える。
・14.2秒で、黒い所に穴があき、0.34秒で全体が割れる。穴のふちは太く明るくし、しずくを26個ほど飛ばす。すぐに、金属の棒が左から右へ1.35秒で動き、うしろに新しい膜を張る。
・明かりは左寄りの大きな柔らかい明かり1つと、右はしの細い明かり。枠は細い銀の針金で、下の真ん中の細い柱で立てる。背景は #050608。
・膜をなぞると、その場所の流れが押されて、色が混ざる。左上には、黒い膜の割合を出す。`,
  code:`// 厚さ d(nm) から色へ：表と裏の光の重なりを、波長ごとに足す
for (let L = 385; L <= 720; L += 5){
  const r = Math.sin(2 * PI * 1.33 * d / L) ** 2;   // 0 に近い厚さでは、どの色も 0 ＝ 黒
  X += eyeX(L) * r; Y += eyeY(L) * r; Z += eyeZ(L) * r;
}
// 流れ：同じ高さの平均より厚ければ沈み、薄ければ昇る
vy[k] += dt * (thickness[k] - rowMean[y]) * lift;
thickness[k] += (target(y, age) - thickness[k]) * rate;` });

/* ---------- 死水：見えない大波（2D・切り紙） ---------- 長さの1は、真水の層の厚さ。船の速さは表で決め、境目の波は力の式で解く */
items.push({ name:'死水：水面は平ら、下では大波', en:'Dead Water', h:460, wide:true, tags:['2D', '切り紙', '見えない波', '重さ'],
  desc:'氷のとけた真水が、重い塩水の上に薄く乗っている海があります。船がそこへ入ると、<b>2つの水の境目にだけ大きな波が立ち、力を取られて、船が急に進まなくなります</b>。水面はほとんど平らなままなので、乗っている人には理由が見えません。昔の船乗りは、これを「死水（しにみず）」と呼びました。煙の向きも見てください。速い時は横へ流れ、つかまると、ほぼ真上へ昇ります。静かな表と、大きく動く裏を1枚で見せる組み立ては、しくみの説明や、かくれた原因を伝える図に使えます。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, PX = nar ? 29 : 46, VY = nar ? 58 : 60, SY = Math.round(h * (nar ? .45 : .43)), SX = w * (w < 300 ? .64 : nar ? .7 : .68), say = caption(S.box, 'mx-s-wave-dead');
    /* 境目の波：いろいろな長さの波に分けて、それぞれを「押されると揺れるばね」として進める。長い波ほど速い */
    const NM = 72, LX = 64, G = 3.07, W0 = .5, A = .8, K = [], W2 = [], P = [], ar = new Float64Array(NM), ai = new Float64Array(NM), br = new Float64Array(NM), bi = new Float64Array(NM);
    for (let n = 1; n <= NM; n++){ const k = TAU * n / LX; K.push(k); W2.push(G * k / (1 / Math.tanh(k) + 1 / Math.tanh(k * 4))); P.push(Math.exp(-k * k * W0 * W0 / 2) * W0 * Math.sqrt(TAU) * 2 / LX); }
    const CYC = 23, U0 = 3.6, U1 = .9, spd = (t) => track([[0, U0], [1, U0], [3.2, U1 * 1.1], [15.5, U1], [18.4, U0], [CYC, U0]], t, ease.inOutSine) + (t > 3.2 && t < 15.5 ? .14 * Math.sin((t - 3.2) * 2.2) * Math.exp(-(t - 3.2) * .16) : 0);
    const tab = [0]; for (let i = 1; i <= CYC * 60; i++) tab.push(tab[i - 1] + spd(i / 60) / 60); const DC = tab[CYC * 60], at = (t) => tab[Math.min(tab.length - 1, Math.round(t * 60))], B0 = at(.2), B1 = at(16.2);
    const lens = (x) => { const m = mod(x, DC); return sm(B0, B0 + 2.4, m) * (1 - sm(B1 - 2.4, B1, m)); };
    let X = 0, U = U0, T0 = 0, tip = 0; const puffs = []; let em = 0; const R = rng(21);
    const eta = (x) => { let s = 0; const c = Math.cos(K[0] * x), q = Math.sin(K[0] * x); let a = c, b = q; for (let i = 0; i < NM; i++){ s += ar[i] * a - ai[i] * b; const z = a * c - b * q; b = a * q + b * c; a = z; } return s; };
    const sim = (dt) => { T0 += dt; if (T0 >= CYC) T0 -= CYC; const u = spd(T0); tip = damp(tip, clamp((U - u) / dt * .03, -.045, .05), 3, dt); U = u; X += u * dt; const f0 = A * lens(X); for (let i = 0; i < NM; i++){ const f = f0 * P[i], c = Math.cos(K[i] * X), q = Math.sin(K[i] * X); br[i] = (br[i] - W2[i] * (ar[i] + f * c) * dt) * .9994; bi[i] = (bi[i] - W2[i] * (ai[i] - f * q) * dt) * .9994; ar[i] += br[i] * dt; ai[i] += bi[i] * dt; }
      em -= dt; if (em <= 0){ em = .26 + R() * .06; puffs.push({ x:X - .42, y:2.62, a:0, r:.13 + R() * .05, s:R() }); if (puffs.length > 26) puffs.shift(); } for (const p of puffs){ p.a += dt; p.y += dt * (.62 * Math.exp(-p.a * .22)); p.x += dt * .72; p.r += dt * .075; } };
    T0 = CYC - 1.8; X = at(T0) - DC; for (let i = 0; i < 60 * 3; i++) sim(1 / 60);
    S.sim = sim;
    /* 紙：繊維のむらを1枚だけ作り、全体に重ねる */
    const grain = sprite(w, h, dpr, (c) => { const r = rng(8); for (let i = 0; i < w * h / 34; i++){ const x = r() * w, y = r() * h, a = r() * TAU, l = 2 + r() * 7; c.strokeStyle = r() < .5 ? 'rgba(255,255,255,.055)' : 'rgba(20,16,10,.05)'; c.lineWidth = .6 + r() * .5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + r() * 2, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } });
    // 紙1枚：下に影を3段、上のふちに白い切り口
    const sheet = (path, col, sh = 1, dy = -1) => { g.fillStyle = `rgba(12,20,28,${.085 * sh})`; for (const o of [7, 4, 2]){ g.save(); g.translate(o * .35, dy * o); path(); g.fill(); g.restore(); } g.fillStyle = col; path(); g.fill(); };
    // 横いっぱいの紙：影は、ふちに沿った太い線だけで作る（面で塗るより軽い）
    const wide = (path, col, sh = 1, end = h + 10) => { path(); g.lineJoin = 'bevel'; g.strokeStyle = `rgba(12,20,28,${.1 * sh})`; for (const o of [12, 6]){ g.lineWidth = o; g.stroke(); } g.lineTo(w + 40, end); g.lineTo(-20, end); g.closePath(); g.fillStyle = col; g.fill(); };
    const scene = (xs) => SX + (xs - X) * PX;
    const hill = (par, seed, base, amp, st) => () => { const o = X * PX * par; g.beginPath(); let on = 0; for (let x = -10; x <= w + st; x += st){ const q = Math.floor((x + o) / st), xx = q * st - o, v = Math.abs(noise(q * .37 + seed, seed)) * .7 + (hs(q, seed)) * .5; on++ ? g.lineTo(xx, base - amp * v) : g.moveTo(xx, base - amp * v); } }, hs = (q, s) => { const v = Math.sin(q * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
    const COL = ['#2c6c7b', '#215767', '#184454', '#113341'], DXP = nar ? 4 : 8, NX = Math.ceil(w / DXP) + 2;
    // 船は1枚の絵にしておき、毎回はそれを置くだけにする
    const SW = 5.4, SH = 4.6, SOX = 2.4, SOY = 3.6, boat = sprite(SW * PX, SH * PX, dpr * 1.25, (g) => { g.scale(PX, PX); g.translate(SOX, SOY);
      const hull = () => { g.beginPath(); g.moveTo(-2.0, -.78); g.bezierCurveTo(-1.2, -.5, .9, -.5, 1.9, -.86); g.bezierCurveTo(1.86, -.4, 1.66, .3, 1.24, .62); g.lineTo(-1.42, .62); g.bezierCurveTo(-1.76, .5, -1.86, .1, -1.8, -.2); g.closePath(); };
      g.fillStyle = 'rgba(12,20,28,.12)'; for (const o of [.12, .07]){ g.save(); g.translate(o * .5, -o); hull(); g.fill(); g.restore(); }
      // 帆柱と綱
      g.strokeStyle = '#4a3526'; g.lineCap = 'round'; for (const [x, H, r] of [[-1.15, 2.5, .05], [.05, 3.2, .06], [1.1, 2.8, .055]]){ g.lineWidth = r; g.beginPath(); g.moveTo(x, -.55); g.lineTo(x - .06, -H); g.stroke(); g.lineWidth = r * .8; for (const [a, b] of [[.62, .5], [.82, .36]]){ g.beginPath(); g.moveTo(x - b, -H * a - .02); g.lineTo(x + b, -H * a + .02); g.stroke(); g.fillStyle = '#efe4cc'; g.beginPath(); g.ellipse(x, -H * a + .05, b * .92, .065, .03, 0, TAU); g.fill(); } }
      g.lineWidth = .016; g.strokeStyle = 'rgba(60,44,32,.75)'; g.beginPath(); for (const [a, b, c, e] of [[1.9, -.86, 1.04, -2.75], [2.5, -1.08, 1.04, -2.1], [1.04, -2.75, 0, -3.1], [0, -3.1, -1.2, -2.4], [-1.2, -2.4, -2, -.78], [-.55, -.55, 0, -2.6], [.6, -.55, 0, -2.6]]){ g.moveTo(a, b); g.lineTo(c, e); } g.stroke();
      g.lineWidth = .06; g.strokeStyle = '#4a3526'; g.beginPath(); g.moveTo(1.7, -.8); g.lineTo(2.5, -1.08); g.stroke();
      // 煙突と甲板の家
      g.fillStyle = '#c4452b'; g.beginPath(); g.moveTo(-.56, -.5); g.lineTo(-.53, -1.55); g.lineTo(-.31, -1.55); g.lineTo(-.28, -.5); g.fill(); g.fillStyle = '#1b2a33'; g.fillRect(-.55, -1.62, .26, .17); g.fillStyle = '#e9dcc0'; g.beginPath(); g.roundRect(-1.02, -.98, .4, .45, .04); g.roundRect(.36, -.94, .52, .42, .04); g.fill(); g.fillStyle = '#1b2a33'; for (const x of [-.9, .46, .66]) g.fillRect(x, -.85, .12, .13);
      g.fillStyle = '#1f3038'; hull(); g.fill(); g.save(); hull(); g.clip(); g.fillStyle = '#c4452b'; g.fillRect(-2.2, .02, 5, 1); g.fillStyle = '#efe4cc'; g.fillRect(-2.2, -.04, 5, .06); g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(-2, -.8); g.bezierCurveTo(-1.2, -.52, .9, -.52, 1.9, -.88); g.lineTo(1.9, -.8); g.bezierCurveTo(.9, -.44, -1.2, -.44, -2, -.72); g.fill(); g.restore(); g.fillStyle = '#efe4cc'; for (let i = 0; i < 6; i++){ g.beginPath(); g.arc(-1.2 + i * .44, -.3, .045, 0, TAU); g.fill(); } });
    const ship = () => { g.save(); g.translate(SX, SY); g.rotate(tip); g.drawImage(boat, -SOX * PX, -SOY * PX, SW * PX, SH * PX); g.restore(); };
    // 煙の1つぶも、2色ぶんを絵にしておく
    const puff = ['#f7f0df', '#efe6d1'].map(col => sprite(80, 60, 1, (c) => { c.fillStyle = 'rgba(12,20,28,.07)'; c.beginPath(); c.arc(31.5, 24, 25, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(29, 28, 25, 0, TAU); c.arc(44, 34, 17.5, 0, TAU); c.fill(); }));
    S.frame = () => {
      g.fillStyle = '#eadfc8'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9653f'; g.beginPath(); g.arc(w * (nar ? .24 : .3), SY - (nar ? 62 : 70), nar ? 26 : 34, 0, TAU); g.fill();
      wide(hill(.06, 3, SY + 6, nar ? 74 : 92, nar ? 34 : 52), '#cdd2cb', .8, SY + 12); wide(hill(.14, 7, SY + 8, nar ? 44 : 54, nar ? 24 : 38), '#a9b9b7', .9, SY + 12);
      // 煙：丸い紙を重ねる
      for (const p of puffs){ const x = scene(p.x), y = SY - p.y * PX * .9 - 0; if (x < -60) continue; const r = p.r * PX * 1.2, f = 1 - sm(4.2, 6.4, p.a); if (f <= 0) continue; const z = r * f / 25; g.drawImage(puff[p.s < .5 ? 0 : 1], x - 29 * z, y - 28 * z, 80 * z, 60 * z); }
      // 境目の高さを、画面の横に並んだ点で求める
      const Y = [], Lz = []; for (let i = 0; i < NX; i++){ const xs = X + (i * DXP - DXP - SX) / PX, l = lens(xs); Lz.push(l); const e = eta(xs); Y.push((e > 0 ? .62 * Math.tanh(e * .8 / .62) : 1.4 * Math.tanh(e * .8 / 1.4)) * l); } const below = [0, 1, 2, 3].map(j => Y.map((_, i) => { const s = Math.max(0, i - j * 2), y = Y[Math.min(NX - 1, s)]; return SY + VY * lerp(.02, 1, Lz[i]) - y * VY * Math.pow(.74, j) + j * (h - SY - VY) * (nar ? .2 : .215); }));
      // 塩水のいちばん上の面は、真水が無い所では水面まで上がる
      const wave = (a) => () => { g.beginPath(); for (let i = 0; i < NX; i++){ const y = Math.max(SY, a[i]); i ? g.lineTo(i * DXP - DXP, y) : g.moveTo(-DXP, y); } };
      const flat = () => { g.beginPath(); g.moveTo(-10, SY); g.lineTo(w + 10, SY); };
      wide(flat, '#a5cfc6', 1.1); ship(); // 真水の紙を、船の手前にも半分だけ透かして重ねる
      g.fillStyle = 'rgba(165,207,198,.42)'; g.fillRect(SX - PX * 2.2, SY, PX * 4.4, PX); 
      below.forEach((a, j) => { wide(wave(a), COL[j], 1.25); g.strokeStyle = j ? 'rgba(210,232,226,.28)' : 'rgba(244,240,222,.95)'; g.lineWidth = j ? 1 : 2.2; g.beginPath(); for (let i = 0; i < NX; i++){ const y = Math.max(SY, a[i]); i ? g.lineTo(i * DXP - DXP, y) : g.moveTo(-DXP, y); } g.stroke(); });
      // 流氷：水面に浮いて、船の速さの目安になる
      for (let q = Math.floor((X - 18) / 3.1); q < (X + 9) / 3.1; q++){ const x = scene(q * 3.1 + hs(q, 2) * 1.8), W = (.35 + hs(q, 5) * .5) * PX, H = (.12 + hs(q, 9) * .16) * PX; const pth = () => { g.beginPath(); g.moveTo(x - W, SY + 3); g.lineTo(x - W * .8, SY - H * .7); g.lineTo(x - W * .1, SY - H); g.lineTo(x + W * .55, SY - H * .62); g.lineTo(x + W, SY + 3); g.lineTo(x + W * .5, SY + H * .9); g.lineTo(x - W * .6, SY + H * .8); g.closePath(); }; sheet(pth, '#f8f5ea', .8); }
      g.fillStyle = 'rgba(248,245,234,.9)'; g.fillRect(0, SY - .8, w, 1.8); 
      { const lx = nar ? 12 : 24; g.font = `700 ${nar ? 12 : 13}px ${FONT}`; const xs = X + (lx + 30 - SX) / PX, k = lens(xs); if (k > .9){ g.globalAlpha = sm(.9, 1, k); g.fillStyle = '#143b45'; g.fillText('真水', lx, SY + 18); g.globalAlpha = 1; } const bx = scene(Math.floor(X / DC) * DC + B0); for (const x of [bx, bx + DC * PX]) if (x > 60 && x < w + 90){ g.fillStyle = '#f3efdd'; g.textAlign = 'right'; g.fillText('ここから真水', x + 4, SY + 24); g.beginPath(); g.moveTo(x + 9, SY + 14); g.lineTo(x + 17, SY + 19); g.lineTo(x + 9, SY + 24); g.fill(); g.textAlign = 'left'; } g.fillStyle = '#e4efe9'; g.fillText('重い塩水', lx, h - (nar ? 12 : 16)); }
      g.drawImage(grain, 0, 0, w, h);
      const kn = U * 1.667, slow = U < 1.5, big = Math.max(...Y.slice(0, Math.ceil(SX / DXP))) - Math.min(...Y); say((lens(X) < .5 ? (U > 2.6 ? 'いつもの速さで進む' : '真水を抜けて、ふりほどく') : !slow ? (T0 > 10 ? '真水を抜けて、ふりほどく' : '下で、波が立ちはじめる') : big < .88 ? '下で、波が立ちはじめる' : '水面は平ら。下は大波') + `<small>速さ ${kn.toFixed(1)}ノット</small>`); };
  }, { still:9, cls:'mx-s-wave-sea', bg:'#eadfc8', label:'切り紙の海。平らな水面を行く船の下で、真水と塩水の境目にだけ大きな波が立ち、船の速さが落ちる' }),
  recipe:[['船の速さ', '毎秒3.6（真水の厚さの3.6倍）→ 2.2秒かけて 0.9 → 12秒つかまる → 3秒で元へ（数字の表示は 6.0 → 1.5ノット）。1周23秒'], ['境目の波', '72種類の長さの波を、1つずつばねとして解く。長い波ほど速く、真水と塩水の厚さは 1：4'], ['波の長さ', 'つかまった時で約3.4（真水の厚さが1）。画面では約155px'], ['下の紙', '境目から下へ4枚。1枚下がるごとに、波の高さを0.74倍、12pxうしろへずらす'], ['紙の影', '紙のふちに沿って、太さ12pxと6pxの薄い黒い線を重ねてから、紙を塗る'], ['色', '空 #eadfc8、真水 #a5cfc6、塩水 #2c6c7b〜#113341、赤 #c4452b']],
  reduce:'水面が平らなまま、下の波が大きく立った1枚で止めます。',
  prompt:`「水面は平らなのに、下の見えない波につかまって船が進まなくなる」場面を、切り紙の絵で作ってください。Canvas 2D、横から見た断面、1周23秒。
・紙を重ねた絵にする。空は #eadfc8 と朱色の丸い太陽、遠くの氷の山は灰色の紙2枚。海は、上に薄い真水の紙 #a5cfc6、下に重い塩水の紙4枚（#2c6c7b から #113341 へ暗く）。どの紙も、ふちに白い切り口と、薄い影を付ける。
・3本の帆柱と赤い煙突のある黒い船を、画面の右寄り3分の2に置く。船は動かさず、海と山の方を左へ流す（遠いほど遅く）。
・主役は、真水と塩水の「境目」の波。水面は最後まで平らな1本の線にする。境目だけに、船の真下のくぼみと、そのうしろへ続く大きな波を立てる。波は、真水の厚さの約3.4倍の長さで、高さは真水の厚さと同じくらい（山は水面まで届かせない）。真水の始まる所には「ここから真水」と書く。船と一緒について来る。
・時間：速く進んでいる（6ノット）→ 真水の層に入って1秒ほどで境目がくぼみ、2.2秒かけて1.5ノットまで落ちる。少し行きつ戻りつしながら12秒つかまる → 真水の層が終わると、波を置いて3秒で元の速さに戻る。
・急に遅くなる時は、船がわずかに前へ傾く。速さは、煙と氷でも見せる。速い時は煙が横へ流れ、つかまると、ほぼ真上へ昇る。水面の小さな氷は、水と一緒に流れる。
・左上に、今の段階を1行と、速さ（ノット）を出す。文は、時刻ではなく速さと、真水の上にいるかどうかで決める。`,
  code:`// 境目を、いろいろな長さの波に分けて解く（真水の厚さ1、塩水の厚さ4）
modes.forEach(m => {
  const w2 = 3.07 * m.k / (1 / Math.tanh(m.k) + 1 / Math.tanh(4 * m.k));
  const push = weight * m.shape * Math.cos(m.k * shipX);   // 船が真下を押し下げる
  m.v -= w2 * (m.a + push) * dt; m.a += m.v * dt;
});
const interfaceY = x => modes.reduce((s, m) => s + m.a * Math.cos(m.k * x) /* ＋sinの組 */, 0);
const surfaceY = x => 0;    // 水面は平らなまま` });

/* ---------- すき間を抜けて曲がる波（3D・石こうの浮き彫り） ---------- 波は格子で解く。壁の青い石が立っている所だけ、波を通さない */
items.push({ name:'すき間の波：せばめるほど、広がる', en:'Diffraction Through a Gap', h:460, wide:true, tags:['3D', '波の計算', '石こう', 'つまみ'],
  desc:'まっすぐな波が、青い石の壁へ向かって進みます。すき間が広いうちは、<b>波は帯のまままっすぐ抜け</b>、わきへは、低い波がもれるだけです。石が両側から立ち上がって、すき間が波1つ分より狭くなると、<b>同じ波が半円になって、壁のうしろまで回りこみます</b>。しぼったのに広がる、逆の結果になるところが見どころです。港の入口の波や、ドアのすき間から聞こえる声と同じしくみです。すき間は、つまみでも変えられます。「1か所から全体へ伝わる」動きの手本になります。',
  init:(el) => { let st = null, touched = false; const nar = el.clientWidth < 600, BW = nar ? .12 : .14, LAM = nar ? .42 : .49, NW = nar ? 6 : 7, lab = (n) => '波の長さの ' + (n * 2 * BW / LAM).toFixed(1) + '倍';
    const V = MX.view3(el, (S) => {
      const { T, scene } = S, say = caption(S.box, 'mx-s-wave-gap'), LX = nar ? 5 : 4.9, LZ = nar ? 3 : 7.2, XW = -LX / 2 + (nar ? 1.45 : 1.25), DX = nar ? .036 : .042, NX = Math.round((LX + 1.1) / DX), NZ = Math.round((LZ + 1.2) / DX), N = NX * NZ, X0 = -LX / 2 - .5, Z0 = -(NZ - 1) * DX / 2;
      const all = new T.Group(); all.rotation.y = -PI / 2; scene.add(all); S.floor.position.y = -.42;
      /* 波：高さ h と速さ v。隣との差で動く。はしと壁の手前だけ、吸い取って はね返りを消す */
      const h = new Float32Array(N), v = new Float32Array(N), old = new Float32Array(N), wall = new Uint8Array(NZ), dmp = new Float32Array(N), iw = Math.round((XW - X0) / DX), IS = 12, C = 1, CR = C / DX / 60, C2 = CR * CR, OM = TAU * C / LAM; let ph = 0;
      const base = new Float32Array(N); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++){ let e = Math.max(0, 1 - i / 11), r = Math.max(0, 1 - (NX - 1 - i) / 20); e = Math.max(e, r); if (i > iw + 3) e = Math.max(e, 1 - Math.min(j, NZ - 1 - j) / 20); base[j * NX + i] = 1 - .2 * e * e; }
      const NB = Math.ceil(LZ / BW / 2) * 2, blocks = [], blue = S.mat('#2a3fb0', .62), geo = new S.G.RBox(.2, .62, BW * .965, 3, .022); for (let k = 0; k < NB; k++){ const z = (k - NB / 2 + .5) * BW; blocks.push({ z, m:S.add(geo, blue, all), s:new MX.Spring(0, 1.7, .62) }); }
      let n = NW, front = 99, was = '', calm = 0, kept = false; const place = () => { let sig = ''; for (const b of blocks) sig += b.s.x > .3 ? 1 : 0; if (sig === was) return; was = sig; calm = .4; for (let j = 0; j < NZ; j++){ const z = Z0 + j * DX, k = Math.floor(z / BW + NB / 2); wall[j] = k < 0 || k >= NB || blocks[k].s.x > .3 ? 1 : 0; }
        dmp.set(base); for (let j = 0; j < NZ; j++) if (wall[j] && wall[Math.max(0, j - 4)] && wall[Math.min(NZ - 1, j + 4)]) for (let q = 1; q < 13; q++) dmp[j * NX + iw - q] *= 1 - .16 * (1 - q / 13); };
      const step = (dt) => { ph += OM * dt; calm = Math.max(0, calm - dt); const keep = calm > 0, NU = keep && kept ? .02 : 0; kept = keep; // 石が動いた直後だけ、細かいさざ波を消す
        const s = 2 * CR * Math.cos(ph) * 1.0; for (let j = 0; j < NZ; j++) h[j * NX + IS] += s;
        for (let j = 0; j < NZ; j++){ const o = j * NX, u = j ? -NX : 0, d = j < NZ - 1 ? NX : 0, W = wall[j]; for (let i = 1; i < NX - 1; i++){ if (W && (i === iw || i === iw + 1)) continue; const k = o + i, a = h[k], L = W && i === iw + 2 ? a : h[k - 1], R = W && i === iw - 1 ? a : h[k + 1]; const q = L + R + h[k + u] + h[k + d] - 4 * a; if (keep){ v[k] = (v[k] + C2 * q + NU * (q - old[k])) * dmp[k]; old[k] = q; } else v[k] = (v[k] + C2 * q) * dmp[k]; } }
        for (let k = 0; k < N; k++) h[k] += v[k]; for (let j = 0; j < NZ; j++) if (wall[j]) for (const i of [iw, iw + 1]) h[j * NX + i] = v[j * NX + i] = 0; };
      /* 石こうの板：上の面は波の高さ、横の面は切り口 */
      const AMP = .05, gx = Math.round(LX / DX), gz = Math.round(LZ / DX), i0 = Math.round((-LX / 2 - X0) / DX), j0 = Math.round((-LZ / 2 - Z0) / DX), VX = gx + 1, VZ = gz + 1, pos = new Float32Array(VX * VZ * 3), nor = new Float32Array(VX * VZ * 3), uv = new Float32Array(VX * VZ * 2), idx = new Uint32Array(gx * gz * 6);
      for (let j = 0; j < VZ; j++) for (let i = 0; i < VX; i++){ const k = j * VX + i; pos[k * 3] = -LX / 2 + i * DX; pos[k * 3 + 2] = -LZ / 2 + j * DX; uv[k * 2] = i * DX / 2; uv[k * 2 + 1] = j * DX / 2; } let q = 0; for (let j = 0; j < gz; j++) for (let i = 0; i < gx; i++){ const a = j * VX + i, b = a + VX; idx[q++] = a; idx[q++] = b; idx[q++] = a + 1; idx[q++] = a + 1; idx[q++] = b; idx[q++] = b + 1; }
      const top = new T.BufferGeometry(), pA = new T.BufferAttribute(pos, 3), nA = new T.BufferAttribute(nor, 3); top.setAttribute('position', pA); top.setAttribute('normal', nA); top.setAttribute('uv', new T.BufferAttribute(uv, 2)); top.setIndex(new T.BufferAttribute(idx, 1));
      const R = rng(5), gr = new T.CanvasTexture(sprite(512, 512, 1, (g) => { g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++){ const c = R() < .5 ? 60 : 190; g.fillStyle = `rgba(${c},${c},${c},${.05 + R() * .16})`; g.fillRect(R() * 512, R() * 512, 1 + R() * 2.4, 1 + R() * 2.4); } for (let i = 0; i < 70; i++){ g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(R() * 512, R() * 512, .6 + R() * 1.6, 0, TAU); g.fill(); } })); gr.wrapS = gr.wrapT = T.RepeatWrapping;
      const pl = new T.MeshStandardMaterial({ color:'#f1ebdf', roughness:.93, bumpMap:gr, bumpScale:.6 }), face = S.add(top, pl, all); face.frustumCulled = false;
      const rim = []; for (let i = 0; i < gx; i++) rim.push([i, 0, 0, -1]); for (let j = 0; j < gz; j++) rim.push([gx, j, 1, 0]); for (let i = gx; i > 0; i--) rim.push([i, gz, 0, 1]); for (let j = gz; j > 0; j--) rim.push([0, j, -1, 0]);
      const sp = new Float32Array(rim.length * 12), sn = new Float32Array(rim.length * 12), si = []; rim.forEach(([a, b, x, z], k) => { const e = [[a, b], [a + (z < 0 ? 1 : z > 0 ? -1 : 0), b + (x > 0 ? 1 : x < 0 ? -1 : 0)]]; e.forEach(([i, j], m) => { for (const y of [0, 1]){ const o = (k * 4 + m * 2 + y) * 3; sp[o] = -LX / 2 + i * DX; sp[o + 1] = y ? -.42 : 0; sp[o + 2] = -LZ / 2 + j * DX; sn[o] = x; sn[o + 2] = z; } }); const o = k * 4; si.push(o, o + 2, o + 1, o + 2, o + 3, o + 1); });
      const side = new T.BufferGeometry(), sA = new T.BufferAttribute(sp, 3); side.setAttribute('position', sA); side.setAttribute('normal', new T.BufferAttribute(sn, 3)); side.setIndex(si); const sk = S.add(side, new T.MeshStandardMaterial({ color:'#e2d9c8', roughness:.95 }), all); sk.frustumCulled = false;
      // 高さの付け方：小さい波も見えるように、低い所ほど持ち上げる
      let KR = 2.4; const H = new Float32Array(N), relief = () => { for (let j = j0 - 1; j <= j0 + VZ; j++) for (let k = j * NX + i0 - 1, e = k + VX + 2; k < e; k++){ const a = h[k]; H[k] = AMP * (1 + KR) * a / (Math.abs(a) + KR); } for (let j = 0; j < NZ; j++) if (wall[j]) for (const i of [iw, iw + 1]) H[j * NX + i] = i === iw ? H[j * NX + iw - 1] : H[j * NX + iw + 2];
        for (let j = 0; j < VZ; j++) for (let i = 0; i < VX; i++){ const g = (j + j0) * NX + i + i0, k = (j * VX + i) * 3, a = (H[g - 1] - H[g + 1]) / (2 * DX), b = (H[g - NX] - H[g + NX]) / (2 * DX), l = 1 / Math.sqrt(a * a + b * b + 1); pos[k + 1] = H[g]; nor[k] = a * l; nor[k + 1] = l; nor[k + 2] = b * l; } pA.needsUpdate = nA.needsUpdate = true;
        for (let k = 0; k < rim.length * 2; k++){ const o = k * 6; sp[o + 1] = H[Math.round((sp[o + 2] - Z0) / DX) * NX + Math.round((sp[o] - X0) / DX)]; } sA.needsUpdate = true; };
      /* 広がり具合：壁のうしろの「正面」と「わき」の波の大きさをくらべる */
      let eC = 1, eS = 0; const ix = iw + Math.round(1 / DX), jc = NZ >> 1, js = Math.round((1.28 - Z0) / DX), sense = (dt) => { let c = 0, s = 0; for (let q = 0; q < 18; q++){ c += h[jc * NX + ix + q] ** 2; s += h[js * NX + ix + q] ** 2; } eC = damp(eC, c, 3, dt); eS = damp(eS, s, 3, dt); };
      const auto = (t) => Math.round(track([[0, NW], [2, NW], [3.6, 1], [11.6, 1], [13.2, NW], [21, NW]], t % 21, ease.linear)), tgt = (b) => Math.abs(b.z) < n * BW ? 0 : 1;
      for (const b of blocks) b.s.x = b.s.to = tgt(b); place(); for (let i = 0; i < 460; i++) step(1 / 60);
      S.sim = (dt, t) => { n = touched ? st.n : auto(t); for (const b of blocks){ b.s.to = tgt(b); b.s.step(dt); } place(); step(dt); sense(dt); front = n * 2 * BW / LAM > 3.3 ? front + C * dt : 0; };
      S.frame = (dt) => { KR = damp(KR, lerp(.7, 2.4, sm(1.2, 3.3, n * 2 * BW / LAM)), 2.5, dt); relief(); for (const b of blocks) b.m.position.set(XW + DX / 2, lerp(-.45, -.09, b.s.x), b.z); if (!touched) follow(el, 0, n, lab(n)); const g = n * 2 * BW / LAM, r = Math.sqrt(eS / (eC + 1e-6));
        say((g < 1.2 ? (r > .3 && eC > .02 ? '半円になって、回りこむ' : '波1つ分より、せまい') : g < 3.3 ? (r > .3 ? 'また、開いていく' : 'すき間をせばめる') : front < (LX / 2 - XW) * .92 ? '帯が、弧を押し出していく' : '広いと、まっすぐ抜ける') + `<small>すき間は ${lab(n)}</small>`); };
      if (S.controls){ S.controls.minPolarAngle = .3; S.controls.maxPolarAngle = 1.2; }
    }, { cam:nar ? [0, 7.4, 6] : [0, 5.7, 6.3], target:nar ? [0, 0, -.12] : [0, -.1, .02], fov:nar ? 26 : 28, fit:nar ? .82 : 1.9, env:.24, sun:3.5, sunAt:nar ? [-2.6, 3, 6.2] : [-2.6, 3, 6.2], sunColor:0xfff1dc, shadow:5.2, floor:.4, exposure:.98, bg:'linear-gradient(#a8503a, #c97355 65%, #b8604a)', still:7.5, label:'白い石こうの板の上を波が進み、青い石の壁のせまいすき間を抜けて、半円に広がっていく' });
    st = MX.panel(el, [['n', 'すき間', 1, 10, 1, NW, lab]], () => { touched = true; }); return V; },
  recipe:[['板', '横7.2 × 奥4.9（スマホは横3 × 奥5）。波の長さは0.49（スマホ0.42）、1秒に1進む'], ['波の計算', '0.042 のますで、1秒に60回解く。板のはしと壁の手前では波を吸い取り、はね返りを消す'], ['壁', '幅0.14の石が52個（スマホ0.12の石が26個）。真ん中から外へ、順に沈む・立つ'], ['すき間', '21秒で1周。波の長さの 4.0倍（スマホ3.4倍）→ 1.6秒で 0.6倍 → 8秒そのまま → 1.6秒で元へ → 約10秒そのまま（まっすぐな帯が、板のはしまで届くのを待つ）'], ['高さ', 'せまい時は 1.7 × 高さ ÷（高さ＋0.7）で、小さい波を持ち上げて半円を見やすくする。広い時は 3.4 × 高さ ÷（高さ＋2.4）に変え、本当の高さの差に近づける'], ['光', '左手前の低い所から1つ。壁の影は、波が来る側へ落ちる。波の影で形を見せる'], ['色', '石こう #f1ebdf、石 #2a3fb0、背景 れんが色 #a8503a〜#c97355']],
  reduce:'半円が広がりきった1枚で止めます。つまみは使えます。',
  prompt:`「すき間をせばめるほど、波が大きく広がる」ことを、白い石こうの浮き彫りが動く three.js の見本で見せてください。
・白い石こう #f1ebdf の板（横7.2、奥4.9、厚さ0.42）を、れんが色の背景に置き、手前の高い所から見下ろす。つやは出さず、細かい粒と小さな穴だけ付ける。
・板の表面そのものが波になる。波は奥から手前へ、長さ0.49、1秒に1の速さで進む。絵や決まった式ではなく、0.042のますで「隣との高さの差で速さが変わる」計算を毎回する。板のはしでは波を吸い取る。
・奥から4分の1の所に、幅0.14の青い石 #2a3fb0 を横に52個並べて壁にする。石は板から出たり沈んだりし、立っている石だけが波を止める。
・時間（21秒で1周）：はじめは真ん中の14個が沈んでいて、すき間は波の長さの4倍。波は帯のまま、まっすぐ抜ける。2秒から、外側の石が2個ずつ順に立ち上がり、1.6秒ですき間は石2個分（波の長さの0.6倍）になる。抜けた波が半円になって、壁のうしろ全体へ広がる。ここが主役なので8秒見せる。最後に、内側から順に沈んで元に戻る。広い状態は10秒ほど続け、まっすぐな帯が前の半円を押し出して、板のはしまで届くのを見せる。
・すき間を抜けた波は弱くなるので、小さい波ほど高さを持ち上げて、半円がはっきり見えるようにする。広い時は持ち上げ方を弱め、まっすぐな帯と、わきへもれる低い波との差を見せる。
・光は、左手前の低い所から1つだけ。壁の影は、波が来る側へ落とす。波の山ごとに影ができて、形が分かるようにする。上からの明るい光は足さない。
・「すき間」のつまみを付ける。左上の文は、すき間の広さと、波がどこまで届いたかを計算して変える。弧が残っている間は「まっすぐ抜ける」と書かない。`,
  code:`// 高さ h と速さ v。隣との差で動かす。石が立っている所は通さない
for (const k of cells){
  if (blocked[k]) continue;
  const sum = around(k).reduce((a, n) => a + (blocked[n] ? h[k] : h[n]), 0);
  v[k] = (v[k] + c2 * (sum - 4 * h[k])) * absorb[k];   // absorb：はしだけ1より小さい
}
for (const k of cells) h[k] += v[k];
for (const z of rows) h[sourceX + z * W] += push * Math.cos(omega * t);  // 左の列をゆらす
relief[k] = 1.7 * h[k] / (Math.abs(h[k]) + .7);      // 小さい波を持ち上げる` });

TABS.push({ id:'wave', label:'波と干渉', icon:'◎',
  intro:'広がる波、重なる波、追いつく波。<b>動いている物の中に、動かない形が現れる</b>のが、波のおもしろさです。模様をまねたのではなく、波を足したり解いたりした計算から描いています。紙・水・金属・布・写真と、描き方は1件ごとに変えました。',
  sections:[{ title:'波と干渉', layout:'cards lg', items }] });
const day = '2026年12月23日';
VD.annotate(TABS, {
  '2つの波紋：動かない静かな筋':{ source:[['Wave interference（Wikipedia。2つの波が打ち消す条件と、水面に残る動かない線。英語）', 'https://en.wikipedia.org/wiki/Wave_interference']], checked:day, verify:'道のりの差が波の長さの半分（と、その奇数倍）になる所で打ち消す、という条件は資料のとおりです。波の弱まり方と、点の大きさの決め方は見本用です。筋の近くでは、ゆれが小さい所にも点を打たないので、紙の白が実際の線より太く残ります。' },
  '船の波のくさび：速さがちがっても同じ角度':{ source:[['Ship Wakes（テキサス大学 Fitzpatrick の流体力学の講義。くさびの角度と、波の形の式。英語）', 'https://farside.ph.utexas.edu/teaching/336L/Fluid/node152.html'], ['Kelvin wake pattern（Wikipedia。19.47度と、速い船での例外。英語）', 'https://en.wikipedia.org/wiki/Kelvin_wake_pattern']], checked:day, verify:'片側19.47度で、角度が船の速さで変わらないことは資料のとおりです。成り立つのは、水が深く、船の大きさに対して速すぎない時です。とても速い船では、もっと細いVに見えることがあります。船は1つの点として計算し、波の高さと色は見本用に強くしました。' },
  '水の底の光の網：波が虫めがねになる':{ source:[['Caustic (optics)（Wikipedia。曲がった面で曲げられた光が集まってできる線。英語）', 'https://en.wikipedia.org/wiki/Caustic_(optics)'], ['Light Patterns: Caustics（Atmospheric Optics。ふくらんだ所で光が集まるしくみ。英語）', 'https://atoptics.co.uk/blog/light-patterns-caustics/']], checked:day, verify:'ふくらんだ面を通った光が集まり、集まった所のふちが明るい線になることは資料のとおりです。水の曲げる強さは 1.33 として計算しました。水面の波は6つの波を足した物で、波どうしの影響や、底からはね返った光は入れていません。' },
  '楕円の皿：散った輪が、もう一点に集まる':{ source:[['Reflection in Ellipse（Cut-the-Knot。片方の焦点から出た線が、もう一方へはね返る証明。英語）', 'https://www.cut-the-knot.org/Curriculum/Geometry/ReflectionInEllipse.shtml']], checked:day, verify:'2つの焦点までの距離の合計がどこでも同じで、片方から出た線がもう一方へ向かうことは資料のとおりです。「同時に着く」は、そこから導けることです（道のりと速さが同じなので）。波は、速さが長さで変わらない、かんたんな式で解いています。本物の水銀では細かい波ほど速く、輪の形は少し変わります。玉のはね上がりは強めました。集まった後に水面を早くしずめるのも、見本用です。本物の水銀は毒なので、まねをしないでください。' },
  '波の束を織る：山は束の2倍の速さで抜ける':{ source:[['Dispersion (water waves)（Wikipedia。深い水では束の速さが山の半分になり、新しい山が束のうしろで生まれて前で消える。英語）', 'https://en.wikipedia.org/wiki/Dispersion_(water_waves)']], checked:day, verify:'2倍という比と、山がうしろで生まれて前で消えることは、深い水の波についての資料のとおりです。音のように、束と山が同じ速さの波もあります。本物の水の束は進むうちに少しずつ広がりますが、見本では形を変えずに進めています。速さと色は見本用です。' },
  '音の壁：輪が詰まって、円すいになる':{ source:[['Mach Angle（NASA グレン研究センター。sin μ＝1÷M。英語）', 'https://www.grc.nasa.gov/WWW/k-12/airplane/machang.html'], ['超音速機の衝撃波を空から写した写真（NASA。英語）', 'https://www.nasa.gov/centers-and-facilities/armstrong/nasa-captures-first-air-to-air-images-of-supersonic-shockwave-interaction-in-flight/']], checked:day, verify:'円すいの角度の式と、影響が円すいの中だけに伝わることは NASA の説明のとおりです。輪は弱い音として足し算しただけで、本物の強い衝撃波（少し速く進み、鼻先で曲がる）や、空気の流れは計算していません。速さの変え方は見本用で、1倍の時の壁は見えるように強めました。' },
  'シャボン膜：色の帯が下り、上から黒くなる':{ source:[['Soap films（ニューサウスウェールズ大学 Physclips。たてに張った膜の色の順番と、黒くなる理由。英語）', 'https://www.animations.physics.unsw.edu.au/jw/light/soap-bubbles.htm'], ['Soap film（Wikipedia。黒い膜の厚さ。英語）', 'https://en.wikipedia.org/wiki/Soap_film']], checked:day, verify:'黒 → 白 → 黄 → 赤紫 → 青緑 という順番と、上から薄くなって黒が広がることは資料のとおりです。資料では、黒い膜の厚さは約50nm（条件によっては約4nm）、色の帯は約150nm から上です。見本は30nm より薄い所を「黒い膜」と数えています。薄くなる速さは決まった表で、流れは小さな格子の計算です。割れる早さは、見えるように遅くしました。' },
  '死水：水面は平ら、下では大波':{ source:[['Dead water（Wikipedia。ナンセンのフラム号が、6〜7ノット出せる船で1.5ノットも出せなかった記録。英語）', 'https://en.wikipedia.org/wiki/Dead_water'], ['The dual nature of the dead-water phenomenology（PNAS 2020。船の下のくぼみと、行きつ戻りつの実験。英語）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7382212']], checked:day, verify:'境目に波が立って力を取られること、船の下がくぼむこと、水面が目立って乱れないこと、速さがゆれることは資料のとおりです。速さは 6 → 1.5ノットと、記録に合わせて決めた表で動かしています（波から力を計算して遅くしたのではありません）。波は小さい波の式で解き、高さは見やすく大きくしました。実験の波は、もっとずっと低い物です。船は実在の船の形ではありません。' },
  'すき間の波：せばめるほど、広がる':{ source:[['Ripple tank（Wikipedia。すき間の幅と、抜けた波の形。英語）', 'https://en.wikipedia.org/wiki/Ripple_tank']], checked:day, verify:'すき間が波の長さより広いとまっすぐに近い形で抜け、波の長さくらいまで狭いと半円に近く広がることは資料のとおりです。波は格子で計算しましたが、狭いすき間を抜けた弱い波は、見えるように高さを持ち上げています。本物は、すき間が狭いほど、抜ける波そのものが小さくなります。壁の手前で返る波は、見やすいようにほとんど消しました。' },
});
})();
