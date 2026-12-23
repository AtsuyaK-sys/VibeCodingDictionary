/* ---------- 吹きガラス ---------- 竿は x 軸。ガラスは竿の先から −x へ。断面（位置と半径）を毎コマ作り、頂点シェーダーで回す */
items.push({ name:'吹きガラス：ひと息ずつふくらみ、冷えて透きとおる', en:'Glassblowing', h:480, wide:true, tags:['3D', 'ガラス', '熱', 'なめらか'],
  desc:'竿の先のあついガラスに息を入れると、ひと息ごとにふくらみます。回しているあいだは丸く、<b>手を止めると重さでたれ</b>、また回すとまん中へもどります。はじめは自分で光るので黄色く見え、冷えるにつれて赤くなり、最後は光らなくなって、うしろのレンガや窓がゆがんで透けて見えます。形・やわらかさ・色が、温度ひとつにつながっているのが見どころです。工房や手仕事の紹介、「だんだん完成する」場面に向いています。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, cam, scene } = S, nar = w < 600, say = caption(S, '#ffe9d2'); if (nar){ cam.position.set(-.30, .42, 4.1); cam.lookAt(-.30, .20, 0); }
    lampRoom(S, '#0c0a0a', [[-5, 1.2, -4, 2.4, 2.4, '#ff8a38', 9], [-3.6, 4, 4, 1.3, 4.4, '#dfe9ff', 5], [5, 3, 2, .8, 4, '#cfdcff', 5], [0, 5, 0, 6, 2, '#b9c8e0', 1.4]]);
    const HO = nar ? 'vec2(-.40, .98)' : 'vec2(-1.36, .20)', WN = nar ? 'vec2(.56, 1.02)' : 'vec2(1.42, .46)', SC = nar ? 1.75 : 1;
    // 工房の奥：炉の口と、レンガの壁の照り返し
    const ROOM = SOFTBOX + `vec3 wall(vec2 q, float t){ float r = length((q - ${HO}) * vec2(1., 1.)); vec2 b = q * vec2(5.2, 11.); b.x += .5 * mod(floor(b.y), 2.); vec2 f = abs(fract(b) - .5); float jt = max(smoothstep(.36, .52, f.x) * .8, smoothstep(.22, .55, f.y)); vec3 c = vec3(.011, .0075, .006) * (.8 + .4 * n2(b + 3.)) * (1. - .35 * jt) + vec3(.34, .080, .016) * exp(-r * 2.3) * (.66 + .6 * n2(b * vec2(1., 1.) + 9.)) * (1. - .45 * jt); { vec2 w = (q - ${WN}) / vec2(.30, .44); float wd = smoothstep(1.12, .88, abs(w.x)) * smoothstep(1.10, .90, abs(w.y)) * (1. - .8 * smoothstep(.10, .03, abs(abs(w.x) - .33)) ) * (1. - .8 * smoothstep(.07, .02, abs(w.y))); c += vec3(.055, .085, .13) * wd + vec3(.009, .014, .021) * exp(-length(w) * .9); } float fl = .94 + .06 * sin(t * 7.) * sin(t * 4.3); float o = smoothstep(.40, .33, r); c = mix(c, vec3(.045, .017, .010), smoothstep(.50, .47, r)); vec3 fire = mix(vec3(.85, .16, .02), vec3(2.2, .95, .26), smoothstep(.36, .04, r + .05 * n2(q * 9. + vec2(0., -t * 1.4)))); return mix(c, fire * fl, o); }
      vec3 room(vec3 p, vec3 d){ vec3 c = vec3(.018, .014, .013) + vec3(.05, .016, .006) * smoothstep(.2, -1., d.z); c += vec3(3.0, 1.15, .32) * softbox(p, d, vec3(-3.2, .1, -3.2), normalize(vec3(.7, 0., .7)), normalize(vec3(.7, 0., -.7)), vec2(.75, .75), .10); vec2 q = vec2(0.); vec3 wn = normalize(vec3(.68, -.10, -.73)), wu = normalize(vec3(.73, 0., .68)); float win = 0.; for (int i = 0; i < 2; i++){ float a = float(i) - .5; win += softbox(p, d, vec3(-3.2, 1.0, 3.4) + wu * a * .98, wn, wu, vec2(.42, 3.1), .10); } { float k = dot(d, wn), t = dot(vec3(-3.2, 1.0, 3.4) - p, wn) / k; float y = (p + d * t).y; win *= smoothstep(.05, .16, abs(fract(y * .62 + .2) - .5)); } c += vec3(.80, .90, 1.) * 3.6 * win; c += vec3(.62, .74, .90) * .9 * softbox(p, d, vec3(.5, 4.2, -.6), vec3(0., -1., 0.), vec3(1., 0., 0.), vec2(3., 1.1), .3); c += vec3(.75, .85, 1.) * 2.4 * softbox(p, d, vec3(4., 1.6, 1.6), normalize(vec3(-4., -1.6, -1.6)), normalize(vec3(-1.6, 0., 4.)), vec2(.18, 1.5), .04); return c; }`;
    const UT = { value:0 }, URAW = { value:0 }, UG = { value:new T.Vector3() }, tmp = new T.Vector3(); backdrop(S, `uniform float uT, uRaw; uniform vec3 uG;` + NOISE + TONE + ROOM + `void main(){ vec2 q = vec2(u.x * uA, u.y); vec3 c = wall(q * ${SC.toFixed(2)}, uT); vec2 gq = q - uG.xy; c += vec3(1., .30, .07) * uG.z * (.30 * exp(-dot(gq, gq) * 5.) + .10 * exp(-length(gq) * 1.5)); gl_FragColor = vec4(uRaw > .5 ? c : tone(c), 1.); }`, { uT:UT, uRaw:URAW, uG:UG });
    // 竿と、竿をのせる台
    const steel = S.mat('#8d8f94', .28, 1), dark = S.mat('#1d1c1e', .55, .7), NP = 40, SEG = 72;
    const mk = () => { const g = new T.Group(); scene.add(g); const pipe = new T.Group(); g.add(pipe); const L = 5, p = new T.Mesh(new T.CylinderGeometry(.036, .036, L, 28), steel); p.rotation.z = PI / 2; p.position.x = L / 2; pipe.add(p); for (const [x, r, l] of [[.42, .044, .05], [1.55, .040, .02], [1.62, .040, .02], [2.1, .050, .6]]){ const m = new T.Mesh(new T.CylinderGeometry(r, r, l, 28), x > 2 ? dark : steel); m.rotation.z = PI / 2; m.position.x = x; pipe.add(m); } { const m = new T.Mesh(new T.BoxGeometry(.5, .012, .012), S.mat('#c9ccd2', .3, 1)); m.position.set(1.0, .038, 0); pipe.add(m); }
      const U = { uP:{ value:Array.from({ length:NP }, () => new T.Vector2()) }, uSg:{ value:new T.Vector2() }, uHt:{ value:1 }, uHl:{ value:0 }, uRt:{ value:0 }, uB:{ value:null }, uRs:{ value:new T.Vector2(S.cv.width, S.cv.height) }, uT:UT };
      const pg = new T.PlaneGeometry(1, 1, SEG, NP * 2 - 2), m = new T.ShaderMaterial({ uniforms:U, transparent:true, vertexShader:`uniform vec2 uP[${NP}], uSg; uniform float uRt; varying vec3 vN, vW; varying float vS; varying vec2 vC; vec2 pf(float s){ float k = clamp(s, 0., 1.) * ${(NP - 1).toFixed(1)}; int i = int(min(floor(k), ${(NP - 2).toFixed(1)})); float f = k - float(i); vec2 a = uP[max(i - 1, 0)], b = uP[i], c = uP[i + 1], d = uP[min(i + 2, ${NP - 1})]; return .5 * ((2. * b) + (c - a) * f + (2. * a - 5. * b + 4. * c - d) * f * f + (3. * b - a - 3. * c + d) * f * f * f); }
        void main(){ float s = uv.y, a = uv.x * 6.28318; vec2 p = pf(s), q = pf(s + .004), o = pf(s - .004), t = normalize(q - o + vec2(-1e-6, 0.)); float e = sin(s * 1.5708); e *= e; vec3 P = vec3(p.x, cos(a) * p.y, sin(a) * p.y), n = vec3(t.y, -t.x * cos(a), -t.x * sin(a)); P.yz += uSg * e; n = normalize(n); if (s > .995) n = normalize(vec3(-1., 0., 0.)); vS = s; vC = vec2(a + uRt, s); vN = mat3(modelMatrix) * n; vec4 W = modelMatrix * vec4(P, 1.); vW = W.xyz; gl_Position = projectionMatrix * viewMatrix * W; }`,
        fragmentShader:NOISE + TONE + ROOM + `uniform sampler2D uB; uniform vec2 uRs; uniform float uHt, uHl, uT; varying vec3 vN, vW; varying float vS; varying vec2 vC;
        void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vW); if (dot(n, v) < 0.) n = -n; float nv = clamp(dot(n, v), 0., 1.); vec2 sc = gl_FragCoord.xy / uRs; vec3 vn = (viewMatrix * vec4(n, 0.)).xyz; float edge = pow(1. - nv, 3.);
          // 壁の厚み：底と口もとは厚い。b＝見ている線が、中心からどれだけ外れているか。中の空気に当たらない所は、ガラスのかたまり
          float th = .055 + .10 * (1. - uHl) + .20 * smoothstep(.70, 1., vS) + .30 * smoothstep(.26, .02, vS), b = sqrt(max(0., 1. - nv * nv)), ri = 1. - th, solid = smoothstep(ri - .012, ri + .012, b), line = exp(-pow((b - ri) / .016, 2.));
          float bl = clamp(b / max(ri, .01), 0., 1.), chord = mix(sqrt(max(0., 1. - b * b)) - sqrt(max(0., ri * ri - b * b)), sqrt(max(0., 1. - b * b)), solid) * 1.6;
          vec2 of = mix(-vn.xy * (.030 + .10 * th + .10 * pow(bl, 6.)), -vn.xy * .42 * smoothstep(1.02, ri, b) - vn.xy * .10, solid); vec3 bg = texture2D(uB, clamp(sc + of * vec2(uRs.y / uRs.x, 1.), .002, .998), mix(1.8, .3, uHl)).rgb;
          float cool = .20 * smoothstep(.75, 0., vS); float T = clamp(uHt * (1. + .14 * (n2(vec2(vC.x * 1.5, vS * 5.)) - .5)) + uHt * .12 * smoothstep(.35, 1., vS) - cool * uHt, 0., 1.);
          vec3 hot = mix(vec3(.62, .030, .002), vec3(1.25, .25, .018), smoothstep(.15, .55, T)); hot = mix(hot, vec3(1.75, .62, .10), smoothstep(.55, 1., T)); float op = smoothstep(.05, .62, T);
          vec3 c = bg * mix(exp(-vec3(.34, .10, .14) * chord * 1.6), vec3(1., .55, .25), op) * (1. - .55 * op); c *= 1. - .55 * line * uHl; c += hot * pow(T, 1.2) * (.34 + 1.15 * chord + .55 * edge); c += vec3(1., .55, .2) * line * .10 * op;
          vec3 r = reflect(-v, n); float F = .04 + .96 * pow(1. - nv, 5.); c += room(vW, r) * F * 2.4 * (1. - .35 * op);
          // 中がわの面の映りこみ（逆さで小さく、壁の厚みだけ内へずれる）
          if (b < ri){ vec3 ni = normalize(n - v * (nv - sqrt(max(0., 1. - bl * bl)))), fr = normalize(vec3(-ni.x, -ni.y, ni.z)); c += room(vW, reflect(-v, fr)) * (.050 + .30 * pow(bl, 7.)) * mix(.45, 1., uHl) * (1. - op * .6); }
          float st = smoothstep(.62, .80, n2(vec2(vC.x * 2. + vS * 7., vS * 3.))) * uHl; c += vec3(.55, .68, .72) * st * .014 * (1. - op); c += vec3(.20, .42, .40) * solid * (.10 + .55 * edge) * uHl * (1. - op);
          { vec2 bq = vec2(vC.x * 2.2, vS * 9.); vec2 bi = floor(bq), bf = fract(bq) - .5; float hs = h2(bi + 3.); vec2 bo = bf - (vec2(h2(bi), h2(bi + 9.)) - .5) * .6; float bd = length(bo * vec2(1., .45)); c += vec3(.8, .9, .9) * step(.86, hs) * smoothstep(.055, .035, bd) * smoothstep(.018, .034, bd) * .16 * (1. - op) * uHl; }
          gl_FragColor = vec4(tone(c), 1.); }` }); const gl = new T.Mesh(pg, m); gl.frustumCulled = false; g.add(gl); return { g, pipe, gl, U, sg:[0, 0], rot:0 }; };
    const A = mk(), Bt = mk(), st = new T.Group(); scene.add(st); for (const x of [nar ? .74 : 1.18]){ const p = new T.Mesh(new T.BoxGeometry(.05, 5, .05), dark); p.position.set(x, -2.62, 0); st.add(p); for (const s of [-1, 1]){ const r = new T.Mesh(new T.CylinderGeometry(.07, .07, .05, 28), steel); r.rotation.z = PI / 2; r.position.set(x, -.088, s * .072); st.add(r); } const b = new T.Mesh(new T.BoxGeometry(.07, .05, .30), dark); b.position.set(x, -.15, 0); st.add(b); }
    const bg = new T.WebGLRenderTarget(S.cv.width >> 1, S.cv.height >> 1, { type:T.HalfFloatType, generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter }); S.offs.push(() => bg.dispose()); for (const a of [A, Bt]) a.U.uB.value = bg.texture;
    const lamp = new T.PointLight(0xff7a2a, 0, 6, 1.6); scene.add(lamp);
    // 形：竿の先のくびれ → いちばん太い所 → 先の丸み。k＝ふくらみ（0〜1）
    const shape = (o, k, sag) => { const R = lerp(.235, .56, k), L = lerp(.60, 1.24, k), nk = lerp(.050, .058, k), c = lerp(.60, .56, k); for (let i = 0; i < NP; i++){ const a = i / (NP - 1), s = a < .5 ? a * 2 * c : c + (1 - c) * Math.sin((a - .5) * PI), r = s < c ? nk + (R - nk) * lerp(Math.pow(sm(0, 1, s / c), .8), Math.pow(1 - Math.pow(1 - s / c, 2.1), .72), .25 + .6 * k) : R * Math.sqrt(Math.max(0, 1 - ((s - c) / (1 - c)) ** 2)), col = .010 * Math.exp(-((s / .05) ** 2)) - .016 * Math.exp(-(((s - .115) / .035) ** 2)) * k; o.U.uP.value[i].set(.10 - (L + .10) * s, i === NP - 1 ? 0 : r + col); } };
    const LOOP = 14, PUFF = [[2.2, 3.1, .30], [3.9, 4.8, .34], [7.2, 8.2, .36]], STOP = [4.95, 6.1], X0 = nar ? .22 : .40; let u = 0, tm = 0, heat = 1, blow = 0;
    // 1本の竿の状態。age：竿が来てからの秒
    const act = (o, age, dt) => { let k = 0, bl = 0; for (const [a, b, d] of PUFF){ const q = ease.inOutSine(inv(a, b, age)); k += d * q; if (age > a && age < b) bl = Math.sin(PI * inv(a, b, age)); } const ht = lerp(1, .0, sm(3.0, 11.2, age)) ** 1.0, soft = Math.pow(ht, 1.6), slow = sm(STOP[0] - .25, STOP[0], age) * (1 - sm(STOP[1], STOP[1] + .5, age)), sp = 4.2 * (1 - slow) * (1 - .55 * sm(10, 12, age)); o.rot += sp * dt;
      // たれ：止まっている間は下へ。回っている間は、回りながらまん中へもどる
      const cs = Math.cos(sp * dt), sn = Math.sin(sp * dt), [y, z] = o.sg; o.sg[0] = y * cs - z * sn; o.sg[1] = y * sn + z * cs; o.sg[0] -= .74 * soft * dt * (slow * 1.0 + .06); const back = Math.exp(-dt * (slow > .5 ? .1 : 1.5)); o.sg[0] *= back; o.sg[1] *= back;
      shape(o, k); o.U.uSg.value.set(o.sg[0], o.sg[1]); o.U.uHt.value = ht; o.U.uHl.value = sm(0, .35, k); o.U.uRt.value = o.rot; o.pipe.rotation.x = o.rot; o.slow = slow; o.bl = bl; o.k = k; return ht; };
    S.sim = (dt) => { tm += dt; u += dt; if (u >= LOOP){ u -= LOOP; const s = A.sg.slice(), r = A.rot; A.sg = Bt.sg; A.rot = Bt.rot; Bt.sg = s; Bt.rot = r; } const LV = 12.2; heat = act(A, u, dt); const nx = u - LOOP; act(Bt, nx, dt); const go = ease.inOutCubic(inv(LV, LOOP, u)); A.g.position.set(X0 + go * 3.4, .02 + go * .9, go * .9); A.g.rotation.z = go * .10; const inn = ease.outCubic(inv(LV - .1, LOOP - .05, u)); Bt.g.visible = u > LV - .1; Bt.g.position.set(X0 - (1 - inn) * .9, .02 - (1 - inn) * 1.7, -(1 - inn) * .6); Bt.g.rotation.z = -(1 - inn) * .22; };
    S.sim(0); const col = new T.Color(); S.frame = () => { UT.value = tm; const h = Bt.g.visible ? Math.max(heat, inv(12.4, 13.4, u)) : heat; const src = Bt.g.visible ? Bt : A; lamp.position.set(src.g.position.x - .5, src.g.position.y + .05, .75); lamp.intensity = 16 * h * h + 1.2; tmp.set(src.g.position.x - .5, src.g.position.y, src.g.position.z).project(cam); UG.value.set(tmp.x * S.asp, tmp.y, h * h); const r = S.G.r, tmm = r.toneMapping; r.toneMapping = T.NoToneMapping; const v = [A.gl.visible, Bt.gl.visible]; A.gl.visible = Bt.gl.visible = false; r.setScissorTest(false); r.setRenderTarget(bg); r.clear(); URAW.value = 1; r.render(scene, cam); URAW.value = 0; r.setRenderTarget(null); r.toneMapping = tmm; A.gl.visible = Bt.gl.visible = true;
      say(u > 12.5 ? '入れかわりに、つぎのあつい玉' : A.slow > .5 && A.sg[0] < -.07 ? '手を止めると、重さでたれる' : A.bl > .02 ? 'ひと息で、ふくらむ' : u < 2.2 ? '回しつづけて、丸さをたもつ' : heat < .22 ? '冷えると、透きとおる' : Math.hypot(...A.sg) > .06 ? '回すと、まん中へもどる' : '赤くなるほど、かたくなっていく'); };
  }, { cam:[-.30, .34, 5.2], target:[-.05, .04, 0], fov:25, still:11.6, sun:2.2, sunColor:0xcfdcff, sunAt:[-3, 4, 4], shadow:0, env:.9, orbit:false, cls:'mx-d-material-glass', bg:'#120c0a', label:'暗い工房で、竿の先の赤いガラスが、息でふくらみ、回りながら冷えて、透明な玉になる' }),
  recipe:[['形', '竿の先からの断面を40点で作り、毎コマ回して立体にする。半径 .24 → .56、長さ .60 → 1.24'], ['息', '2.2秒・3.9秒・7.2秒から、約1秒ずつ3回。ふくらむ量は 30・34・36％'], ['たれ', '4.95〜6.1秒だけ回転を止める。やわらかいほど早くたれる。回しはじめると、1秒で約5分の1までもどる'], ['温度', '1 から 0 へ、3.0〜11.2秒で下げる。光・色・やわらかさ・透け方を、全部この1つの数から決める'], ['あつい時の色', '黄 → だいだい → 赤。ふくらんだ後は、ふちほど厚く見えるので明るい'], ['あつい時の見え方', 'あついガラスも、透きとおったまま。自分の光が強いので、奥が見えにくいだけ'], ['冷えた時', '厚い所（口もとと先）だけ青緑をおび、うしろの景色を大きくゆがめる。桟のある窓の映りこみを、表と裏の2回入れる'], ['1周', '14秒。12.2秒から、できた玉が右へ出ていき、次のあつい玉が下から入る']],
  reduce:'冷えて透きとおった玉と、うしろの炉が見える1枚で止めます。',
  prompt:`three.js で、暗い工房で竿の先のガラスを吹く場面を作ってください。
・構図：横長の画面。左の奥に、丸い炉の口（だいだい色に光る）。右の奥に、夕方の青い窓。壁はピントの外れたレンガで、炉のまわりだけ赤く照らされる。右から鉄の竿が水平に入り、先のガラスが画面のまん中に来る。竿は細い台で支える。画角25度、ほぼ真横から。
・ガラスの形：竿の先からの断面（位置と半径の40点）を毎コマ作り、頂点シェーダーで1周回して立体にする。竿をつつむ口もと → 細いくびれ → いちばん太い所 → 丸い先。壁の厚みは、口もとと先を厚く、まん中をうすくする。
・温度を1から0へ下げる1つの数を作り、次を全部そこから決める。
　光：1で黄、0.5でだいだい、0.2で暗い赤、0で光らない。
　透け方：あついほど自分の光で明るく見え、奥が見えにくい。冷えて光が消えると、うしろの絵がゆがんで見える。厚い所ほど大きくゆがみ、青緑をおびる。
　やわらかさ：あついほど、早くたれる。
・映りこみ：左手前の窓（桟で分かれた、たてに長い四角）と、上の広いやわらかい灯り、右の細い灯り。表の面と裏の面で2回映す。
・あつい間は、ガラスのまわりの壁と竿も、だいだい色に照らす。
・動き（1周14秒）：竿は1.5秒で1回転しつづける。2.2秒と3.9秒に、約1秒かけて息を入れてふくらませる。4.95〜6.1秒は回転を止め、下へたれさせる。また回すと、ゆれながらまん中へもどる。7.2秒に3回目の息で大きくする。11.2秒までに冷えて透明になり、1秒見せる。12.2秒から右上へ出ていき、同時に次のあつい玉が左下から入る。
・スマホでは、奥の壁の炉を左上、窓を右上に小さく置き、手前のガラスと竿の台を画面に残す。動きを減らす設定では、冷えて透明になった1枚で止める。`,
  code:`// 光・色・透け方・やわらかさを、全部「温度」から決める
const heat = 1 - smoothstep(3.0, 11.2, time);          // 1＝あつい、0＝冷えた
const soft = Math.pow(heat, 1.6);

// たれ：竿と一緒に回しながら、下へ引かれ、まん中へもどる（JavaScript）
[sag.y, sag.z] = rotate(sag.y, sag.z, spin * dt);
sag.y -= .74 * soft * dt * (stopped ? 1 : .06);
const back = Math.exp(-dt * (stopped ? .1 : 1.5));
sag.y *= back; sag.z *= back;

// 断面をまわして立体にする（頂点シェーダー）
vec2 p = profile(uv.y);                                // x＝竿からの位置、y＝半径
vec3 pos = vec3(p.x, cos(a) * p.y, sin(a) * p.y);
pos.yz += sag * uv.y * uv.y;                           // 先のほうほど、大きくたれる` });
