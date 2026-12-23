
/* ---------- 7. ぶつかると消える化学の波（シェーダー・皿の写真） ---------- u＝火がつく物質、v＝疲れの残り。どちらも0〜1 */
items.push({ name:'化学の波：ぶつかると消え、切れるとうずになる', en:'Excitable Medium Waves', h:430, wide:true, tags:['シェーダー', '反応', '輪とうず', '観察'],
  desc:'浅い皿の赤い液に、青い波がひとりでに広がります。水の波は出会っても通りぬけますが、この波は<b>ぶつかった所で両方とも消えます</b>。通ったばかりの場所は少しのあいだ「疲れて」いて、次の波を通せないからです。ガラス棒でなでて輪を切ると、切れた端が巻きこんで、いつまでも回るうずになります。皿を押すと、そこから新しい輪が出ます。広がる・ゆずらない・切れると回る、という性格のちがう波として、知らせの広がりや背景に使えます。',
  init:(el) => fieldView(el, (S) => {
    const { T, w, h } = S, nar = w < 600, N = 380, say = caption(S, '#43200f'), RX = nar ? w * .47 : Math.min(w * .36, h * .70), KY = nar ? .94 : .585, CX = w * .5, CY = nar ? h * .585 : h * .52, PP = nar ? .03 : .09, WALL = nar ? .055 : .075;
    let a = S.buf(N, N, true), b = S.buf(N, N, true); const uA = { value:a.texture }, dots = [...Array(6)].map(() => new T.Vector3(0, 0, 0)), uCut = { value:new T.Vector4(0, 0, 0, 0) }, uRe = { value:0 };
    const step = S.prog(`uniform sampler2D tA; uniform vec3 uDot[6]; uniform vec4 uCut; uniform float uRe;
      const float DT = .024, EPS = .021, AA = .75, BB = .014, H2 = .2116;
      vec2 at(vec2 p){ return texture2D(tA, p).xy; }
      float seg(vec2 p, vec4 c){ vec2 d = c.zw - c.xy, q = p - c.xy; return length(q - d * clamp(dot(q, d) / max(dot(d, d), 1e-6), 0., 1.)); }
      void main(){ float e = 1. / ${N}.; vec2 s = at(vUv), p = vUv * 2. - 1.; float R = length(p);
        vec2 L = at(vUv - vec2(e, 0.)), Q = at(vUv + vec2(e, 0.)), D = at(vUv - vec2(0., e)), U = at(vUv + vec2(0., e)), L2 = at(vUv + vec2(-e, -e)), Q2 = at(vUv + vec2(e, -e)), D2 = at(vUv + vec2(-e, e)), U2 = at(vUv + vec2(e, e));
        float lap = ((L.x + Q.x + D.x + U.x) * 4. + L2.x + Q2.x + D2.x + U2.x - 20. * s.x) / 6. / H2, u = s.x, v = s.y, th = (v + BB) / AA, k = DT / EPS;
        float un = u < th ? u / (1. - k * (1. - u) * (u - th)) : (k * u * (u - th) + u) / (1. + k * u * (u - th));
        un += DT * lap; float vn = v + DT * (u - v);
        for (int i = 0; i < 6; i++) if (uDot[i].z > 0. && length(p - uDot[i].xy) < uDot[i].z && v < .2) un = 1.;
        if (uCut.x != uCut.z || uCut.y != uCut.w){ if (seg(p, uCut) < .034) { un = 0.; vn = 0.; } }
        if (uRe > 0.){ un *= 1. - uRe; vn = mix(vn, .0, uRe * .25); }
        if (R > .985){ un = 0.; vn = 0.; } gl_FragColor = vec4(clamp(un, 0., 1.), clamp(vn, 0., 1.), 0., 1.); }`, { tA:uA, uDot:{ value:dots }, uCut, uRe });
    const view = S.prog(`uniform sampler2D tA; uniform vec2 uC; uniform float uR, uK, uP, uW, uWob; uniform vec2 uS;
      float n21(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(n21(i), n21(i + vec2(1., 0.)), f.x), mix(n21(i + vec2(0., 1.)), n21(i + 1.), f.x), f.y); }
      vec2 st(vec2 u){ vec2 p = u * ${N}. - .5, i = floor(p), f = fract(p); vec2 A = texture2D(tA, (i + .5) / ${N}.).xy, B = texture2D(tA, (i + vec2(1.5, .5)) / ${N}.).xy, C = texture2D(tA, (i + vec2(.5, 1.5)) / ${N}.).xy, D = texture2D(tA, (i + 1.5) / ${N}.).xy; return mix(mix(A, B, f.x), mix(C, D, f.x), f.y); }
      vec2 plane(vec2 px, float up){ vec2 q = vec2(px.x - uC.x - uWob, (px.y - uC.y - up * uR)) / vec2(uR, uR * uK); return q * (1. + uP * q.y); }
      void main(){ vec2 px = vec2(vUv.x, vUv.y) * uS; float aa = 1.4 / uR;
        vec2 q = plane(px, 0.), t = plane(px, uW); float r = length(q), rt = length(t), an = atan(q.y, q.x), at2 = atan(t.y, t.x);
        // 光る台
        vec3 c = mix(vec3(.80, .775, .725), vec3(.965, .95, .915), smoothstep(1.1, 0., length((vUv - vec2(.42, .7)) * vec2(1., .8)))); c *= .985 + .03 * n21(floor(px));
        vec2 sh = plane(px + vec2(-.05, .085) * uR, 0.); float rs = length(sh); c *= mix(vec3(1.), vec3(.60, .50, .46), smoothstep(1.16, .93, rs) * .75); c += vec3(.30, .085, .0) * smoothstep(1.12, .98, rs) * smoothstep(.72, 1.02, rs) * .55;
        // 液：v が高いほど青い。先頭（u）は明るい
        if (r < 1.02){ vec2 u = q * .5 / .965 + .5; vec2 s = st(u); float blue = smoothstep(.05, .52, s.y), head = smoothstep(.25, .9, s.x) * smoothstep(.62, .1, s.y);
          vec3 red = mix(vec3(.60, .115, .03), vec3(.80, .235, .07), smoothstep(1., .1, r) * .75 + .25 * vn(q * 3.)), bl = mix(vec3(.17, .27, .50), vec3(.46, .63, .80), smoothstep(.2, .7, s.y)); vec3 l = mix(red, bl, blue); l = mix(l, vec3(.80, .90, .95), head * .8);
          l *= 1. - .34 * smoothstep(.86, 1., r); l *= .97 + .05 * n21(floor(px * .8));
          float win = smoothstep(.02, .0, abs(q.x + .42 + q.y * .28) - .17) * smoothstep(.02, 0., abs(q.y - .50) - .23); win *= 1. - .85 * smoothstep(.012, .004, min(abs(q.x + .42 + q.y * .28), abs(q.y - .5))); l += vec3(.95, .97, 1.) * win * .10;
          c = mix(l, c, smoothstep(.965 - aa, .965 + aa, r)); }
        // ガラスのふち：下の輪・手前の壁・上の輪
        float base = smoothstep(aa * 1.5, 0., abs(r - .985) - .014); c = mix(c, vec3(.58, .60, .60) + .34 * pow(abs(sin(an * 1.5 + .8)), 6.), base * .72);
        float wall = smoothstep(1. + aa, 1. - aa, r) * smoothstep(1. - aa, 1. + aa, rt) + smoothstep(1. + aa, 1. - aa, rt) * smoothstep(.985 - aa, .985 + aa, r); c = mix(c, c * vec3(.90, .94, .95) + .035, wall); c += vec3(.5) * wall * (pow(max(0., cos(an + 1.25)), 60.) + .7 * pow(max(0., cos(an - 2.2)), 40.));
        float rim = smoothstep(aa * 1.3, 0., abs(rt - 1.) - .011); c = mix(c, vec3(.70, .73, .74) + .42 * pow(abs(cos(at2 * 1.5 - .6)), 5.) - .16 * pow(abs(sin(at2 * 2.5)), 8.), rim * .86);
        gl_FragColor = vec4(c, 1.); }`, { tA:uA, uC:{ value:new T.Vector2(CX, h - CY) }, uR:{ value:RX }, uK:{ value:KY }, uP:{ value:PP }, uW:{ value:WALL }, uWob:{ value:0 }, uS:{ value:new T.Vector2(w, h) } });
    S.show(view); const zero = S.prog('void main(){ gl_FragColor = vec4(0., 0., 0., 1.); }', {}); S.run(zero, a);
    // 画面の場所 ⇄ 皿の上の場所（上が＋）
    const toDish = (x, y) => { const q = [(x - CX) / RX, (CY - y) / RX / KY], k = 1 + PP * q[1]; return [q[0] * k, q[1] * k]; }, toScr = (x, y) => { let q = [x, y]; for (let i = 0; i < 6; i++){ const k = 1 + PP * q[1]; q = [x / k, y / k]; } return [CX + q[0] * RX, CY - q[1] * RX * KY]; };
    const LOOP = 27, src = [[-.52, .20, 1.02, 0], [.30, .52, .93, .35], [.46, -.34, 1.1, .1], [-.16, -.58, 1.25, .6]], cut = { t0:6.6, t1:8.1, a:[.80, .16], b:[-.62, -.12] }, PRE = 3.6;
    let ck = LOOP - PRE, acc = 0, hit = 0, tap = null; const rodAt = (u) => { const k = ease.inOutSine(clamp((u - cut.t0) / (cut.t1 - cut.t0))); return [lerp(cut.a[0], cut.b[0], k), lerp(cut.a[1], cut.b[1], k) + .10 * Math.sin(k * PI)]; };
    const go = () => { const u = mod(ck, LOOP); dots.forEach(d => d.z = 0); if (u > LOOP - PRE || u < cut.t0 + 1.5) src.forEach(([x, y, per, ph], i) => { if (mod(u + PRE + ph, per * 1.75) < .11) dots[i].set(x, y, .026); });
      if (u > cut.t0 && u < cut.t1){ const p = rodAt(u - .03), q = rodAt(u); uCut.value.set(p[0], p[1], q[0], q[1] + 1e-5); } else uCut.value.set(0, 0, 0, 0); uRe.value = u > LOOP - PRE - 1.6 && u < LOOP - PRE ? (u > LOOP - PRE - .4 ? .5 : .02 + .06 * clamp((u - LOOP + PRE + 1.6) / 1.2)) : 0; if (tap){ dots[5].set(tap[0], tap[1], .05); if (--tap[2] < 0) tap = null; }
      uA.value = a.texture; S.run(step, b); [a, b] = [b, a]; uA.value = a.texture; };
    const RATE = nar ? 165 : 180; for (let i = 0; i < PRE * RATE; i++){ ck += 1 / RATE; go(); }
    S.sim = (dt) => { if (S.ptr.hit !== hit){ hit = S.ptr.hit; const p = toDish(S.ptr.px, S.ptr.py); if (Math.hypot(...p) < .94) tap = [p[0], p[1], 6]; } acc += dt * RATE; while (acc >= 1){ acc--; ck += 1 / RATE; go(); } };
    let u = 0; S.frame = () => { u = mod(ck, LOOP); const k = clamp((u - (LOOP - PRE - 1.7)) / 1.6); view.uniforms.uWob.value = Math.sin(u * 17) * RX * .035 * Math.sin(k * PI);
      say(k > 0 && k < 1 ? '皿をゆすると、模様が混ざって消える' : u > LOOP - PRE - .2 && u < LOOP - 1.6 ? 'もとの赤い液に戻り、また青い点が生まれる' : u > LOOP - PRE - .2 || u < 2.2 ? '青い輪が、あちこちから広がる' : u < cut.t0 ? 'ぶつかった波は、両方とも消える' : u < cut.t1 + .1 ? 'ガラス棒でなでて、輪を切る' : u < cut.t1 + 3.6 ? '切れた端が、うずを巻き始める' : 'うずが回り続けて、輪の波を追い出す'); };
    // ガラス棒
    S.after = (c, pw) => { const e = sm(cut.t0 - .9, cut.t0, u) * (1 - sm(cut.t1, cut.t1 + .8, u)); if (e <= 0) return; const k = pw / w, p = rodAt(clamp(u, cut.t0, cut.t1)), [x, y0] = toScr(...p), y = y0 - (1 - e) * h * .5, L = h * 1.2, dx = .42, dy = -.91, r = nar ? 4.5 : 6.5; c.save(); c.scale(k, k); c.lineCap = 'round';
      c.globalAlpha = e * .3; c.strokeStyle = '#3a1206'; c.lineWidth = r * 1.7; c.beginPath(); c.moveTo(x + 3 + (1 - e) * 60, y0 + 2); c.lineTo(x + 3 + (1 - e) * 60 + L * .5, y0 - L * .16); c.stroke(); c.globalAlpha = 1;
      for (const [o, lw, col] of [[0, r * 2, 'rgba(196,214,218,.62)'], [r * .55, r * .7, 'rgba(70,96,106,.45)'], [-r * .45, r * .5, 'rgba(255,255,255,.95)'], [r * .85, 1, 'rgba(255,255,255,.7)']]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x - dy * o, y + dx * o - r); c.lineTo(x + dx * L - dy * o, y + dy * L + dx * o - r); c.stroke(); } c.restore(); };
  }, { still:12.5, cls:'mx-s-field-bz', bg:'#ddd8cc', label:'丸いガラス皿の赤い液に、青い輪がいくつも広がり、ぶつかって消える。棒でなでると、切れた端がうずになって回る' }),
  recipe:[['時間', '1周27秒。0〜6.6秒 輪が広がり、ぶつかって消える、6.6〜8.1秒 棒で切る、〜21.8秒 うずが育つ、そのあと皿をゆすって戻す'], ['計算', '380×380の表2枚を交互に使い、1秒に180回計算する（スマホの幅では165回）'], ['消えるわけ', '通ったあとは「疲れ」が残り、薄れるまで次の波が通れない'], ['速さ', '本物は1分に約7mm。皿を直径9cmと見て、約40倍の早回し'], ['色', '液 #cc3c12〜#991d08、通ったあと #75a1cc、先頭のふち #cce6f2、台 #f6f2e9'], ['操作', '皿を押すと、そこから新しい輪が出る']],
  reduce:'うずが2組巻いて、まわりへ広がった1枚で止めます。',
  prompt:`丸いガラス皿の中で、青い化学の波が広がる様子（BZ反応）を、WebGL で作ってください。明るい台の上の皿を、ななめ上から撮った写真のように見せる。
・計算：380×380の表に、u（反応の強さ）と v（疲れの残り）を入れ、2枚を交互に使って1秒に180回ほど更新する。
　- u の変化 = u(1−u)(u−(v+0.014)÷0.75) ÷ 0.021 ＋ まわりへの広がり（ラプラシアン）
　- v の変化 = u − v。1回の時間は0.024、ます目の幅は0.46。
・いちばん見せたいこと2つ：①輪と輪がぶつかると、通りぬけずに両方消えて、花びらのような境目になる ②輪を切ると、切れた端が巻いて、回り続けるうずになる。
・流れ：①4つの点から、間隔をずらして輪が出続ける（0秒からもう輪が見えている）②6.6秒でガラス棒が右から左へなで、その下の u と v を0にして輪を切る ③うずが細かい間隔で波を出し、輪の波を外へ追い出す ④22秒で皿をゆすって模様を消し、はじめに戻る。
・色：v が小さい所は赤橙 #cc3c12、大きい所は青 #75a1cc。u だけが高い先頭は、細く明るい #cce6f2。
・皿：だ円（たては横の0.585倍）。上のふちを少し上にずらして描き、ガラスの壁の厚みを見せる。液には窓の映りこみをうすく、台には赤い光のもれた影を落とす。
・皿を押すと、その場所の u を1にして新しい輪を出す。左上に、いま起きていることを1行。スマホの幅では、皿をほぼ真上から見た丸にする。`,
  code:`// 1ますの更新（バークリーのモデル）
float th = (v + .014) / .75;                    // これより強いと火がつく
float k = DT / .021;
float un = u < th ? u / (1. - k * (1. - u) * (u - th))
                  : (k * u * (u - th) + u) / (1. + k * u * (u - th));
un += DT * laplacian(u);                         // となりへ広がる
float vn = v + DT * (u - v);                     // 疲れは遅れてたまり、遅れて消える
if (distance(p, rod) < .034){ un = 0.; vn = 0.; } // 棒でなでて、輪を切る` });
