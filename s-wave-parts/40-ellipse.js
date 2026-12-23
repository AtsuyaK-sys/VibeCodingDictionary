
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
