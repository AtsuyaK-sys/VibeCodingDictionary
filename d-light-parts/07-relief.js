/* ---------- かすめる光のレリーフ ---------- 彫りの深さは、横はばの約1/100。正面の光では見えず、横からの低い光だけが絵を出す */
items.push({ id:'relief', name:'白い壁に、低い光が船と波をうかび上がらせる', en:'Raking Light Wakes the Relief', h:480, wide:true, tags:['3D', '石こう', '彫り', '低い光'],
  desc:'壁の彫りは、1つも動きません。変わるのは、光の当て方（向き・高さ・色）だけです。正面から照らすと、彫りはほとんど見えません。光を壁すれすれまでたおすと、<b>浅い彫りが長い影を引き、帆を張った船と大波がうかび上がります</b>。絵の表面の傷を調べる時にも使われる照らし方です。美術館・紙・建材・高級品の、静かで質感を見せたい画面に向きます。',
  init:(el) => { const nar = el.clientWidth < 600; return MX.view3(el, (S) => {
    const { T } = S; lab(S, {}); S.exposure = 1; S.tone = T.NoToneMapping; const say = caption(S, '#171615');
    // 高さの絵を先に作る。r＝高さ。明るさは、毎回この絵から計算する
    const W = nar ? 760 : 1400, H = nar ? 1000 : 760, asp = W / H, hgt = new Float32Array(W * H);
    const X0 = nar ? -.80 : -1.72, X1 = nar ? .80 : 1.72, sx = (X1 - X0) / W, sy = sx, Y1 = H * sy / 2 + (nar ? .10 : 0);
    const Z = nar ? .8 : 1;   // スマホの幅では、船の首と尾まで入るように、絵を8割に縮める
    const seg = (px, py, a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], k = clamp(((px - a[0]) * vx + (py - a[1]) * vy) / (vx * vx + vy * vy + 1e-12)); return Math.hypot(px - a[0] - vx * k, py - a[1] - vy * k); };
    const poly = (px, py, P) => { let d = 1e9, c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++){ d = Math.min(d, seg(px, py, P[j], P[i])); if ((P[i][1] > py) !== (P[j][1] > py) && px < (P[j][0] - P[i][0]) * (py - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; } return c ? d : -d; };
    const curve = (P, n = 14) => { const c = new T.CatmullRomCurve3(P.map(p => new T.Vector3(p[0], p[1], 0)), false, 'centripetal'); return c.getPoints(n * P.length).map(v => [v.x, v.y]); };
    const pill = (d, w, h) => d <= 0 ? 0 : h * Math.sqrt(1 - Math.pow(1 - Math.min(1, d / w), 2));
    // 船（弁才船のように、大きな帆が1枚）
    const cx = nar ? .02 : .38, sail = [...curve([[cx - .30, .52], [cx, .555], [cx + .30, .52]], 6), ...curve([[cx + .30, .52], [cx + .37, .28], [cx + .335, .02]], 6), ...curve([[cx + .335, .02], [cx, .045], [cx - .335, .02]], 6), ...curve([[cx - .335, .02], [cx - .29, .28], [cx - .30, .52]], 6)];
    const hull = [...curve([[cx - .56, .06], [cx - .47, -.12], [cx - .32, -.27], [cx, -.31], [cx + .30, -.27], [cx + .46, -.13], [cx + .60, .10]], 6), ...curve([[cx + .60, .10], [cx + .40, -.05], [cx, -.10], [cx - .34, -.07], [cx - .56, .06]], 6)];
    const waves = (x, y) => { let h = 0; for (let k = 0; k < 6; k++){ const L = .40 + k * .11, amp = .045 + k * .022, base = -.20 - k * .135 - k * k * .012, u = (x + k * .37 + 9) / L, f = u - Math.floor(u), c = base + amp * (1.9 * Math.pow(Math.sin(PI * f), 1.6) * (1 - .35 * f) - .4), d = c - y; if (d > 0){ const ln = Math.abs(((d * (26 - k * 2.4)) % 1) - .5) * 2, fade = 1 - sm(.0, .16 + k * .03, d); h = .012 + k * .0042 + pill(d, .035 + k * .008, .010 + k * .0012) + .0035 * sm(.25, .8, ln) * (.35 + .65 * fade); } } return h; };
    const R = rng(8); const birds = nar ? [[-.52, .50, .13], [-.30, .66, .10], [.50, .74, .085]] : [[-1.20, .42, .17], [-.86, .56, .13], [-.58, .36, .10], [1.32, .60, .12]];
    const bird = birds.map(([x, y, s]) => [curve([[x - s, y + s * .22], [x - s * .52, y + s * .44], [x, y]], 6), curve([[x, y], [x + s * .5, y + s * .50], [x + s * 1.05, y + s * .34]], 6), s]);
    const cl = nar ? [[-.42, .30, .16], [.50, .47, .17]] : [[-1.24, .10, .30], [1.28, .27, .27], [-.42, .62, .20]];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++){ const x = (X0 + (i + .5) * sx) / Z, y = (Y1 - (j + .5) * sy) / Z; let h = 0;
      for (const [a, b, s] of cl){ const dx = x - a, dy = y - b; for (let q = 0; q < 3; q++){ const ox = (q - 1) * s * .85, oy = -Math.abs(q - 1) * s * .22, r = Math.hypot(dx - ox, dy - oy) , rr = s * (q === 1 ? .52 : .40), d = Math.min(rr - r, dy + s * .30); if (d > 0) h = Math.max(h, .003 + pill(d, .03, .0065) + .0028 * sm(.35, .7, Math.abs(((r / s * 7.5) % 1) - .5) * 2)); } }
      for (const [a, b, s] of bird) for (const c of [a, b]) for (let k = 0; k < c.length - 1; k++){ const t = k / c.length, w = s * .10 * (c === a ? .25 + .75 * t : 1 - .75 * t) + .002, d = w - seg(x, y, c[k], c[k + 1]); if (d > 0) h = Math.max(h, pill(d, w, .012)); }
      if (x > cx - .75 && x < cx + .78 && y > -.40 && y < .72){ const m = .016 - seg(x, y, [cx, -.05], [cx, .66]); if (m > 0) h = Math.max(h, pill(m, .016, .012)); const yd = .013 - seg(x, y, [cx - .36, .535], [cx + .36, .535]); if (yd > 0) h = Math.max(h, .012 + pill(yd, .013, .012)); for (const e of [[cx + .57, .08], [cx - .53, .05]]){ const ro = .0045 - seg(x, y, [cx, .65], e); if (ro > 0) h = Math.max(h, pill(ro, .0045, .006)); }
        const a = poly(x, y, sail); if (a > 0){ const v = ((x - cx) / (.30 + .04 * Math.sin((y) * 5)) * 3.5 + 20) % 1, ed = Math.abs(v - .5) * 2; h = Math.max(h, .010 + pill(a, .05, .011) + .0055 * Math.sqrt(Math.max(0, 1 - Math.pow(ed, 2.6)))); }
        const b = poly(x, y, hull); if (b > 0) h = Math.max(h, .014 + pill(b, .06, .022) + .004 * sm(.2, .5, Math.abs(((b * 24) % 1) - .5) * 2)); }
      h = Math.max(h, waves(x, y)); const n = .0011 * noise(x * 7, y * 7) + .0007 * noise(x * 24, y * 30) + .00035 * noise(x * 90, y * 90); hgt[j * W + i] = h + n; }
    // 少しだけならす（手でみがいた石こうの角）
    const tmp = new Float32Array(W * H); for (let p = 0; p < 2; p++){ for (let j = 0; j < H; j++) for (let i = 0; i < W; i++){ const a = j * W; tmp[a + i] = (hgt[a + Math.max(0, i - 1)] + hgt[a + i] * 2 + hgt[a + Math.min(W - 1, i + 1)]) / 4; } for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) hgt[j * W + i] = (tmp[Math.max(0, j - 1) * W + i] + tmp[j * W + i] * 2 + tmp[Math.min(H - 1, j + 1) * W + i]) / 4; }
    const tx = new T.DataTexture(hgt, W, H, T.RedFormat, T.FloatType); tx.minFilter = tx.magFilter = T.LinearFilter; tx.flipY = false; tx.needsUpdate = true; S.trash.push(tx); S.cv.dataset.max = Math.max(...Array.from({ length:2000 }, (_, i) => hgt[Math.floor(i / 2000 * W * H)])).toFixed(3);
    const hs = new T.Vector2((X1 - X0) / 2, H * sy / 2), U = { uH:{ value:tx }, uS:{ value:new T.Vector2(X1 - X0, H * sy) }, uPx:{ value:sx }, uL:{ value:new T.Vector3() }, uF:{ value:0 }, uK:{ value:0 } };
    const m = new T.ShaderMaterial({ uniforms:U, vertexShader:'varying vec2 vU; varying vec3 vP; void main(){ vU = vec2(uv.x, 1. - uv.y); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader:`precision highp float; varying vec2 vU; varying vec3 vP; uniform sampler2D uH; uniform vec2 uS; uniform float uPx, uF, uK; uniform vec3 uL; ${NOISE}
        float ht(vec2 u){ return texture2D(uH, u).r; }
        void main(){ vec2 e = vec2(uPx) / uS; float h = ht(vU), hx = (ht(vU + vec2(e.x, 0.)) - ht(vU - vec2(e.x, 0.))) / (2. * uPx), hy = (ht(vU - vec2(0., e.y)) - ht(vU + vec2(0., e.y))) / (2. * uPx);
          vec3 p = vec3(vP.xy, h), n = normalize(vec3(-hx, -hy, 1.)), d = uL - p; float D = length(d); vec3 l = d / D;
          // 光のほうへ、高さの絵の上を歩いて、さえぎる山がないか調べる
          float sh = 1., mx = (.05 - h) / max(l.z, .02) , len = min(mx, .62), j = h1(floor(gl_FragCoord.xyz)); for (int i = 0; i < 46; i++){ float s = len * pow((float(i) + .25 + .5 * j) / 46., 1.35) + uPx * 1.2; vec3 q = p + l * s; float o = ht(vU + vec2(q.x - p.x, -(q.y - p.y)) / uS) - q.z; sh = min(sh, 1. - smoothstep(-.012 * s, .020 * s + .0006, o)); }
          float ao = 0.; for (int i = 0; i < 8; i++){ float a = float(i) * .785 + .3; vec2 o = vec2(cos(a), sin(a)); ao += max(0., ht(vU + o * .018 / uS) - h) + .6 * max(0., ht(vU + o * .05 / uS) - h); } ao = exp(-ao * 5.);
          float lam = max(0., dot(n, l)), fall = 1. / (.35 + D * D * .30);
          vec3 alb = vec3(.86, .85, .825) * (.97 + .05 * vn(vec3(vP.xy * 9., 1.)));
          vec3 warm = vec3(1., .80, .56), c = alb * warm * lam * sh * fall * uK;          // 横からの低い光
          c += alb * uF * (.88 + .12 * n.z) * mix(1., ao, .25) * vec3(.98, .99, 1.);        // 正面の光。どこも同じ明るさにする
          c += alb * vec3(.105, .135, .185) * ao * (.8 + .2 * n.y) * (1. - uF * .9) + alb * warm * .07 * uK * fall * ao * max(0., dot(n, normalize(vec3(-l.x, .3, .8))));
          c = 1. - exp(-c * 1.35); c += (h1(gl_FragCoord.xyz) - .5) * .012; gl_FragColor = vec4(c, 1.); #include <colorspace_fragment>
        }`.replace('gl_FragColor = vec4(c, 1.); #include', 'gl_FragColor = vec4(c, 1.);\n #include') });
    const wall = new T.Mesh(new T.PlaneGeometry(X1 - X0, H * sy), m); if (nar) wall.position.y = 0; S.scene.add(wall);
    finish(S, { vig:'rgba(20,16,12,.22)', grain:.02 });
    // 光の道：左の低い所 → 正面（絵が消える）→ 左の低い所（絵が出る）→ 上を回って右 → 左へもどる
    const LOOP = 15;
    S.frame = (dt, t0) => { const t = t0 % LOOP, f = track([[0, 0], [.9, 0], [2.3, 1, ease.inOutSine], [3.2, 1], [4.9, 0, ease.inOutSine], [15, 0]], t), a = track([[0, 2.86], [4.9, 2.86], [6.6, 2.76, ease.inOutSine], [9.9, .40, ease.inOutCubic], [11.6, .34, ease.inOutSine], [15, 2.86, ease.inOutCubic]], t), el2 = track([[0, 9], [6.6, 10, ease.inOutSine], [8.2, 20, ease.inOutSine], [9.9, 10, ease.inOutSine], [11.6, 10], [13.3, 20, ease.inOutSine], [15, 9, ease.inOutSine]], t) * PI / 180, r = nar ? 1.9 : 2.5; U.uF.value = f * .93; U.uK.value = (1 - f) * (nar ? 5.4 : 6.8) * (1 - .3 * Math.sin(a)); U.uL.value.set(Math.cos(a) * r * Math.cos(el2) + (nar ? 0 : .1), Math.sin(a) * r * Math.cos(el2), Math.sin(el2) * r);
      say(f > (t < 2.8 ? .93 : .80) ? '正面からの光。彫りが、ほとんど見えない' : f > .02 ? (t < 2.8 ? '光を正面へ回すと、絵がうすれていく' : '光を横へたおす。彫りの影がのびる') : a > 2.2 ? '左からの低い光。船と波がうかぶ' : a < .9 ? '光は右から。山と谷の明暗が入れ替わる' : '光が上を回り、影の向きも回る'); };
  }, { orbit:false, sun:false, cam:[0, 0, 6], target:[0, 0, 0], fov:nar ? 19 : 16.2, fit:nar ? .5 : 1.9, still:5.6, bg:'#d9d6cf', cls:'mx-d-light-relief', label:'白い石こうの壁。正面の光では平らに見え、横からの低い光で、帆を張った船と大波の彫りが影になってうかび上がる' }); },
  recipe:[['時間', '1周15秒。0.9〜2.3秒で正面の光へ、3.2〜4.9秒で低い光へもどす。9.9秒までに上を回って右へ'], ['光の高さ', '低い光は壁から約9〜11度。上を回る時だけ20度まで上げる'], ['彫りの深さ', '画面の横はば約3に対して、いちばん高い所でも約0.05（およそ60分の1）'], ['影', '光のほうへ46歩たどり、途中に高い所があれば影にする。遠い影ほど、ふちをぼかす'], ['色', '石こう (.86, .85, .825)、低い光は (1, .80, .56) のあたたかい色、影の中は弱い青'], ['表面', '3つの細かさのむらを足し、最後に角を2回ならす。手でみがいた感じになる'], ['カメラ', '真正面、画角16.2度。動かさない']],
  reduce:'左からの低い光で船がうかんだ、5.6秒の1枚で止めます。',
  prompt:`three.js（WebGL）で、白い石こうの壁に浅く彫った絵が、光の向きだけで現れたり消えたりする場面を作ってください。1周15秒、カメラは真正面で固定。
・絵：帆を張った木の船が右寄り、下の4割は重なる大波（波ごとに6本ほどの筋）、上に渦の雲3つと鳥4羽。色は塗らず、全部同じ白い石こうにする。
・作り方：はじめに「高さの絵」を1枚作る（横1400×たて760、浮動小数）。船・波・雲・鳥を、ふちが丸い盛り上がりとして高さで描く。いちばん高い所でも、画面の横はばの60分の1。重なる物は、手前ほど高くする。細かいざらつきを足し、最後に全体を少しならして角を丸める。
・明るさ：板1枚のシェーダーで、高さの絵から面の向きを計算する。光のほうへ46歩たどり、途中に高い所があれば影にする。影は遠いほど、ふちをぼかす。へこみは少し暗くする。
・光（いちばん大事）：あたたかい白（1, .80, .56）の灯り1つ。壁から約10度の低い所に置き、近い側が明るく遠い側が暗くなるようにする。影の中は弱い青い光だけ。正面の光の時は、どこも同じ明るさにする。
・動き：0秒は左からの低い光で絵が見えている → 2.3秒までに正面の光へ変え、絵を消す → 3.2秒まで止める → 4.9秒までに左の低い光へもどし、絵をうかび上がらせて約1.5秒見せる → 9.9秒までに光が上を回って右へ行き、影の向きが逆になる → 15秒までに左へもどる。
・背景は壁そのもの（うすい灰色 #d9d6cf）。ほかに物を置かない。
・スマホ：たて長の高さの絵を別に作り、船を中央に置く。絵を8割に縮め、船の首と尾まで画面に入れる。
・動きを減らす設定：左からの低い光で、船が見える1枚で止める。`,
  code:`// 高さの絵 uH だけで、面の向きと影を作る（形は板1枚）
vec3 n = normalize(vec3(-dhdx, -dhdy, 1.0));
vec3 p = vec3(pos.xy, height(uv)), l = normalize(lightPos - p);
float shadow = 1.0;
for (int i = 0; i < 46; i++){                       // 光のほうへ少しずつ進む
  float s = len * pow((float(i) + .5) / 46.0, 1.35);
  float over = height(uvAt(p + l * s)) - (p + l * s).z;   // 途中の彫りが、光の道より高いか
  shadow = min(shadow, 1.0 - smoothstep(-.012 * s, .020 * s + .0006, over));
}
color = plaster * warm * max(0.0, dot(n, l)) * shadow; // l が低いほど、浅い彫りでも長い影になる`,
});
