
/* ---------- 6. 雲の渦の列（シェーダー・衛星から見た海） ---------- 流れの向きに s、横に c。画面の短い辺が1 */
items.push({ name:'島の風下にできる、雲の渦の列', en:'Kármán Vortex Street', h:430, wide:true, tags:['シェーダー', '雲', '渦', '衛星写真'],
  desc:'風が高い島にぶつかると、後ろで風が左右交互に巻きこみ、<b>回る向きが1つおきに逆の渦</b>が列になって流れていきます。人工衛星から見ると、うすい雲がその渦に巻かれて、うずまき模様の列になります。見本の海は、雲1つずつではなく「風に運ばれた空気がどこから来たか」を計算して、雲の模様を貼っています。1つのじゃま物が、離れた所まで規則正しい模様を残す動きは、背景の長い映像や、待ち時間の画面に向きます。',
  init:(el) => fieldView(el, (S) => {
    const { T, w, h } = S, nar = w < 600, unit = Math.min(w, h), LS = (nar ? h : w) / unit, NX = Math.round(230 * LS), NY = 230, U0 = .17, PER = 4.6, UC = .8 * U0, SP = UC * PER, HH = .281 * SP, X0 = nar ? .37 : .42, A = nar ? .1 : .095, K = 12, say = caption(S, '#fff');
    const VX = [...Array(K)].map(() => new T.Vector4()), VR = new Float32Array(K).fill(.1), common = `uniform vec4 uV[${K}]; uniform float uRc[${K}]; uniform float uL;
      float n21(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(n21(i), n21(i + vec2(1., 0.)), f.x), mix(n21(i + vec2(0., 1.)), n21(i + 1.), f.x), f.y); }
      float isle(vec2 p){ vec2 d = p - vec2(${X0.toFixed(3)}, .5); float a = atan(d.y, d.x); return length(d * vec2(1., .92)) / (${A.toFixed(3)} * (1. + .13 * sin(a * 2. + 1.) + .09 * sin(a * 3. + 2.6) + .05 * sin(a * 7.))); }`;
    // 風：島をよける流れ ＋ 島の後ろの弱い所 ＋ 流れていく渦
    const wind = `vec2 wind(vec2 p){ vec2 d = p - vec2(${X0.toFixed(3)}, .5); float r2 = max(dot(d, d), ${(A * A).toFixed(4)}), a2 = ${(A * A).toFixed(4)}; vec2 u = ${U0.toFixed(3)} * vec2(1. - a2 * (d.x * d.x - d.y * d.y) / (r2 * r2), -2. * a2 * d.x * d.y / (r2 * r2));
      u.x -= ${(U0 * .72).toFixed(3)} * exp(-d.y * d.y / .0075) * smoothstep(-.02, .1, d.x) * exp(-max(d.x, 0.) * 2.2);
      for (int i = 0; i < ${K}; i++){ vec2 q = p - uV[i].xy; float r = dot(q, q) + 1e-5; u += uV[i].z * (1. - exp(-r / (uRc[i] * uRc[i]))) / r * vec2(-q.y, q.x); } return u; }`;
    let a = S.buf(NX, NY), b = S.buf(NX, NY); const uA = { value:a.texture }, uDt = { value:1 / 30 }, uV = { value:VX }, uRc = { value:VR }, uL = { value:LS }, uT = { value:0 };
    // xy：その空気が、風だけならどこにあったはずか（ずれの分）　z：島の後ろから出た、雲の無い空気
    const step = S.prog(common + wind + `uniform sampler2D tA; uniform float uDt; void main(){ vec2 p = vUv * vec2(uL, 1.); vec2 v = wind(p), m = p - v * uDt * .5; v = wind(m); vec2 q = p - v * uDt; vec4 s = texture2D(tA, q / vec2(uL, 1.));
      vec2 lab = q + s.xy + vec2(${U0.toFixed(3)} * uDt, 0.) - p; float t = s.z * (1. - uDt * .045); if (q.x < .004){ lab = vec2(0.); t = 0.; } float is = isle(p); t = max(t, smoothstep(1.12, .92, is)); lab *= mix(1., .9, smoothstep(1., .8, is)); gl_FragColor = vec4(lab, t, 1.); }`, { tA:uA, uDt, uV, uRc, uL });
    const view = S.prog(common + `uniform sampler2D tA; uniform float uT, uRot; uniform vec2 uPx;
      float puffs(vec2 q){ vec2 a = mat2(.8, -.6, .6, .8) * q, b = mat2(.31, .95, -.95, .31) * q; return vn(q * 24.) * .36 + vn(a * 43. + 7.) * .32 + vn(b * 86. + 3.) * .2 + vn(a * 150.) * .12; }
      vec2 lab(vec2 uv){ return uv * vec2(uL, 1.) + texture2D(tA, uv).xy; }
      void main(){ vec2 uv = uRot > .5 ? vec2(1. - vUv.y, vUv.x) : vUv; vec2 p = uv * vec2(uL, 1.); vec4 s = texture2D(tA, uv); vec2 q = p + s.xy - vec2(${U0.toFixed(3)} * uT, 0.);
        vec2 ex = vec2(.006 / uL, 0.), ey = vec2(0., .006); float st = max(length(lab(uv + ex) - lab(uv - ex)), length(lab(uv + ey) - lab(uv - ey))) / .012, keep = 1. / (1. + pow(max(st - 1., 0.), 2.) * .22);      // 引きのばされた所ほど、細かい粒を消す
        float big = vn(q * 2.6 + 4.) * .6 + vn(q * 6.3 + 9.) * .4, mid = vn(q * 13. + 2.), f0 = puffs(q), f1 = puffs(q + vec2(-.007, .005));
        float clear = smoothstep(.08, .7, s.z), d = .60 + (f0 - .5) * 1.25 * keep + (mid - .5) * .42 * mix(.5, 1., keep) + (big - .5) * 1.05 - clear * 1.05; d = clamp(d, 0., 1.);
        float dens = smoothstep(.06, .84, d), lit = clamp((f0 - f1) * 1.5 * keep, -.24, .24);
        vec3 sea = mix(vec3(.018, .075, .135), vec3(.03, .135, .20), vn(p * 1.6 + 3.)) + .012 * vn(p * 160.); float gl = exp(-pow(length((p - vec2(uL * .82, .9)) * vec2(.7, 1.)), 2.) * 2.6); sea += vec3(.10, .13, .13) * gl * .55;
        vec3 cl = mix(vec3(.50, .60, .69), vec3(.985, .975, .945), smoothstep(.15, 1., dens)) + lit; vec3 c = mix(sea, cl, dens * .96); c *= 1. - .25 * (1. - dens) * smoothstep(.0, .1, dens);
        // 島：緑のふもと、茶色の尾根、上に雪
        float is = isle(p) + (vn(p * 62.) - .5) * .20 + (vn(p * 140.) - .5) * .09; c *= 1. - .30 * smoothstep(1.3, .85, isle(p - vec2(.014, -.010))) * smoothstep(.95, 1.05, is); if (is < 1.14){ vec2 e = vec2(.004, 0.); vec2 z = p * 26.; float k = 1. - is, m0 = k + (vn(z) - .5) * .5 + (vn(z * 2.7) - .5) * .25, m1 = 1. - isle(p + vec2(-.004, .003)) + (vn(z + vec2(-.104, .078)) - .5) * .5 + (vn((z + vec2(-.104, .078)) * 2.7) - .5) * .25; float li = clamp((m0 - m1) * 9., -1., 1.);
          vec3 land = mix(vec3(.12, .20, .10), vec3(.36, .27, .17), smoothstep(.12, .5, m0)); land = mix(land, vec3(.95, .96, .97), smoothstep(.66, .8, m0)); land *= .92 + .55 * li; float in1 = smoothstep(1.02, .98, is); c = mix(c, land, in1 * (1. - dens * .3)); vec2 y = p - vec2(uT * .02, 0.); float cv = smoothstep(.50, .74, vn(y * 30.) * .6 + vn(y * 64. + 5.) * .4) * smoothstep(.5, 1., is) * smoothstep(.03, -.05, p.x - ${X0.toFixed(3)}); c = mix(c, vec3(.90, .92, .92), cv * .85); }      // 風上の岸に、ちぎれ雲がかかる
        c *= 1. - .3 * pow(length((vUv - .5) * vec2(1.05, 1.)), 2.4); c *= 1. - .66 * smoothstep(.24, .04, 1. - vUv.y) * smoothstep(.8, .3, vUv.x) - .5 * smoothstep(.16, .02, vUv.y) * smoothstep(.36, .1, vUv.x * uRot * .4 + vUv.x * (1. - uRot)); gl_FragColor = vec4(c, 1.); }`, { tA:uA, uV, uRc, uL, uT, uRot:{ value:nar ? 1 : 0 }, uPx:{ value:new T.Vector2(unit, 1) } });
    S.show(view);
    // 渦：半周期ごとに、上・下・上…とはがれる。はがれるまでは島のすぐ後ろで育つ
    const vort = (t) => { const k0 = Math.floor(t / (PER / 2)); let n = 0; for (let j = 0; j < K; j++){ const k = k0 + 1 - j, tb = k * PER / 2, ag = t - tb + PER * .5, up = mod(k, 2) === 0 ? 1 : -1, g = sm(0, PER * .75, ag), run = Math.max(0, ag - PER * .3), x = X0 + A * 1.25 + UC * run * (.75 + .25 * sm(0, 2.5, run)), y = .5 + up * lerp(A * .62, HH / 2, sm(0, 3, run)); VX[j].set(x, y, ag <= 0 ? 0 : -up * .0165 * g * Math.exp(-run * .035), up); VR[j] = .052 + .0055 * run; VX[j].age = ag; } return k0; };
    let tm = 60, odd = 0; const go = (dt) => { tm += dt; vort(tm); uDt.value = dt; uA.value = a.texture; S.run(step, b); [a, b] = [b, a]; uA.value = a.texture; };
    S.run(S.prog('void main(){ gl_FragColor = vec4(0.); }', {}), a); for (let i = 0; i < 260; i++) go(1 / 17);
    S.sim = (dt) => { odd += dt; if (odd > 1 / 31){ go(odd); odd = 0; } };
    S.frame = () => { uT.value = tm; const f = VX.filter(v => v.age > PER * .46).sort((x, y) => x.age - y.age)[0]; say(!f ? '' : f.w > 0 ? (nar ? '右に、時計回りの渦' : '上がわで、時計回りの渦がはがれる') : (nar ? '左に、反時計回りの渦' : '下がわで、反時計回りの渦がはがれる')); };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.lineCap = 'round';
      for (const v of VX){ const o = sm(PER * .34, PER * .5, v.age) * (1 - sm(PER * 1.15, PER * 1.5, v.age)); if (o <= 0) continue; const x = nar ? v.y * unit : v.x * unit, y = nar ? v.x * unit : (1 - v.y) * unit, r = unit * .083, dir = v.w > 0 ? 1 : -1, a0 = v.age * 1.5 * dir, a1 = a0 + dir * 4.2; c.globalAlpha = o; c.strokeStyle = c.fillStyle = v.w > 0 ? '#ffae2b' : '#6fe0ff'; c.lineWidth = 3; c.shadowColor = 'rgba(0,14,28,.8)'; c.shadowBlur = 3; c.beginPath(); c.arc(x, y, r, a0, a1, dir < 0); c.stroke(); const ex = x + Math.cos(a1) * r, ey = y + Math.sin(a1) * r, ux = -Math.sin(a1) * dir, uy = Math.cos(a1) * dir; c.beginPath(); c.moveTo(ex + ux * 11, ey + uy * 11); c.lineTo(ex - uy * 6.5, ey + ux * 6.5); c.lineTo(ex + uy * 6.5, ey - ux * 6.5); c.fill(); }
      c.globalAlpha = 1; c.shadowBlur = 0; c.fillStyle = '#fff'; c.font = `700 12px ${FONT}`; const L = unit * A * 2, bx = nar ? 14 : 24, by = h - 20; c.fillRect(bx, by, L, 2.5); c.fillRect(bx, by - 5, 2, 8); c.fillRect(bx + L - 2, by - 5, 2, 8); c.fillText('15km　1秒＝約20分', bx, by - 11); c.restore(); };
  }, { still:.5, cls:'mx-s-field-cloud', bg:'#0a2233', label:'人工衛星から見た海。小さな島の風下に、うすい雲が左右交互に巻いた渦の列ができて流れていく' }),
  recipe:[['風', '左から右へ、毎秒73px（画面の高さの17%）。スマホの幅では上から下へ'], ['渦のはがれ方', '2.3秒ごとに、上・下・上…と交互。上は時計回り、下は反時計回り'], ['渦の並び', '同じ側の間隔は約270px、上下の列の幅はその0.28倍（安定して続く並び方）'], ['渦の育ち方', '島のすぐ後ろで1.6秒ほど育ってから、風の約80%の速さで流れる'], ['雲', '230段の表に「空気の元の場所」を入れて運び、最後に雲の模様を貼る。引きのばされた所は細かい粒を消す'], ['時間の縮め方', '1秒が約20分。島の幅は15kmくらいの見立て']],
  reduce:'5つの渦が並んでいる1枚で止めます。',
  prompt:`人工衛星から見下ろした海で、小さな島の風下に、うすい雲が渦の列（カルマン渦列）を作って流れていく映像を、WebGL のシェーダーで作ってください。写真のような見た目。海は #051322〜#08223a、雲は白〜青みの灰、島は緑・茶・雪。
・風：左から右へ毎秒「画面の高さの17%」。島（半径は高さの9.5%）をよけて流れ、島の後ろは弱い。
・渦：2.3秒ごとに、上・下・上…と交互に島の後ろから1つずつはがれる。上は時計回り、下は反時計回り。はがれる前に1.6秒ほど島の後ろで育ち、そのあと風の80%の速さで流れ、少しずつ太る。同じ側の渦の間隔 l と、上下の列の幅 h は h = 0.28 × l。
・渦1つの風の速さは「強さ ÷ 距離 ×（1 − e^(−距離²÷芯²)）」。芯は高さの5%ほど。
・いちばん大事な作り方：雲の絵そのものを動かすと、ぼやけて消える。代わりに「その場所の空気が、元はどこにあったか」という座標を、横500×縦230くらいの小さな表に入れて毎コマ風で運ぶ（2枚の計算用画面を交互に使う）。最後に、その座標で雲の模様（細かいノイズ）を引く。
・座標が引きのばされた所ほど、細かい粒を消してなめらかなすじにする。島の後ろから出た空気は「雲なし」の印を付けて運ぶと、渦の腕が暗い海の色になる。
・始まる前に15秒分ほど計算を進めておき、最初の1枚から渦が並んでいるようにする。
・はがれたばかりの渦2つにだけ、回る向きの細い矢印を付ける（時計回りはオレンジ #ffae2b、反時計回りは水色 #6fe0ff）。左下に「15km　1秒＝約20分」の物差し。左上に、いま どちら側で渦がはがれたかを1行。
・スマホの幅では、風を上から下へ流し、渦を縦に並べる。`,
  code:`// 毎コマ：風上へ少し戻った所の「元の場所」を読む（絵ではなく座標を運ぶ）
vec2 v = wind(p);
vec2 from = p - v * dt;
vec2 origin = texture2D(prev, from).xy;      // 小さな表でよい
// 見せる時：元の場所で雲の模様を引く
vec2 q = texture2D(state, p).xy;
float stretch = max(length(dFdx(q)), length(dFdy(q))) / pixel;
float cloud = base(q) + detail(q) / (1. + stretch * stretch * .2);
// 渦1つの風：芯の中はゆっくり、外は距離に反比例
u += strength * (1. - exp(-r2 / (core * core))) / r2 * vec2(-d.y, d.x);` });
