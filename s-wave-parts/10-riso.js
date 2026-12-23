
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
