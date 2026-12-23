/* ---------- うわぐすり（溶けて流れる） ---------- うつわの高さ 1.2。流れの形は、うつわの表面を広げた平面の上の「すじ」の集まりとして式で作る */
items.push({ name:'うわぐすり：溶けて流れ、しずくのまま固まる', en:'Runny Glaze', h:480, wide:true, tags:['3D', 'やきもの', 'つや', '重い'],
  desc:'つぼにかけた白い粉が、熱で溶けてつやを持ち、すじになって流れ落ちます。先のしずくは高台（下の、土が見える所）の手前で止まり、<b>そのままの形で固まります</b>。さらさら・どろり・つるつると、1つの素材の手ざわりが3回変わるのが見どころです。左に焼けた物、右に焼く前の物が並ぶので、見くらべられます。食器や工芸の紹介、「できるまで」の説明に向いています。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, cam, scene } = S, nar = w < 600, say = caption(S, '#1d1003'); if (nar){ cam.position.set(0, 1.12, 4.5); cam.lookAt(0, .66, 0); }
    lampRoom(S, '#6d5a3c', [[-4.6, 3.2, 3.0, 2.2, 4.2, '#fff8ec', 13], [4.8, 2.2, 1.0, .7, 4.6, '#ffffff', 9], [0, 6, 1, 6, 3, '#fff2d8', 1.6], [1, 1.2, 7, 5, 1.6, '#f3dcb0', .7]], .008);
    const cyc = []; for (let i = 0; i <= 40; i++){ const a = i / 40; cyc.push(a < .5 ? [lerp(6, -2, a * 2), -.07] : [-2 - 1.6 * Math.sin(Math.min(1, (a - .5) * 5) * PI / 2), a < .7 ? 1.6 * (1 - Math.cos((a - .5) * 5 * PI / 2)) - .07 : 1.53 + (a - .7) * 16]); }
    const cg = new T.BufferGeometry(), cv = [], ci = []; cyc.forEach(([z, y], i) => { cv.push(-12, y, z, 12, y, z); if (i) ci.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }); cg.setAttribute('position', new T.Float32BufferAttribute(cv, 3)); cg.setIndex(ci); cg.computeVertexNormals(); S.add(cg, S.mat('#d39a2c', .96, 0, { envMapIntensity:.6, side:T.DoubleSide })).castShadow = false;
    // うつわの形（肩の張ったつぼ）。外側 → 口 → 内側
    const prof = new T.CatmullRomCurve3([[.205, 0], [.212, .03], [.225, .10], [.285, .28], [.375, .52], [.425, .72], [.405, .88], [.30, .995], [.185, 1.055], [.158, 1.10], [.172, 1.155], [.196, 1.185]].map(([a, b]) => new T.Vector3(a, b, 0)), false, 'centripetal').getPoints(92).map(p => new T.Vector2(p.x, p.y)); prof.unshift(new T.Vector2(0, 0)); prof.push(new T.Vector2(.190, 1.198), new T.Vector2(.176, 1.196), new T.Vector2(.155, 1.165), new T.Vector2(.138, 1.10), new T.Vector2(.15, 1.05), new T.Vector2(.25, .97));
    const geo = new T.LatheGeometry(prof, 88), ND = 13, SP = 1.52, board = new T.BoxGeometry(SP - .03, .07, 1.05), bm = S.mat('#b9a98f', .95, 0), lights = scene.children.filter(o => o.isLight).map(l => [l, l.intensity]); bm.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position;'); s.fragmentShader = 'varying vec3 vO;\n' + NOISE + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= (.80 + .28 * n3(vO * 7.) + .16 * n3(vO * 60.)) * (1. - .35 * smoothstep(.72, .86, n3(vO * vec3(30., 9., 30.)))); { float r = length(vO.xz); diffuseColor.rgb *= mix(.45, 1., smoothstep(.17, .30, r)); diffuseColor.rgb *= 1. - .22 * smoothstep(.02, .0, abs(r - .30)) * step(.5, n3(vO * 5.)); }'); };
    const FN = NOISE + `uniform vec4 uD[${ND}]; uniform float uM, uHot, uSd; varying vec3 vO, vNo; float smx(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return max(a, b) + h * h * k * .25; }
      float field(vec2 q){ float yb = .80 + .030 * sin(q.x * 5. + uSd) + .018 * sin(q.x * 12.5 + uSd * 2.) + (1. - uM) * .012 * (n2(q * 42.) - .5); float a = q.y - yb; for (int i = 0; i < ${ND}; i++){ vec4 d = uD[i]; float x = q.x - d.x; x -= 2.5133 * floor(x / 2.5133 + .5); float top = .84, len = max(top - d.y, 1e-3), k = clamp((top - q.y) / len, 0., 1.); x -= .018 * sin(q.y * 9. + d.w * 6.) * k; float r = d.z * mix(1.05, .74, smoothstep(0., .55, k)); r = mix(r, d.z * 1.22, smoothstep(.09, .0, abs(q.y - d.y)) * step(.02, len)); vec2 v = vec2(x, q.y - clamp(q.y, d.y, top)); a = smx(a, r - length(v), .055); } return a; }
      float thick(vec2 q){ float d = field(q), t = clamp(d / mix(.012, .052, uM), 0., 1.); float h = sqrt(max(0., 1. - (1. - t) * (1. - t))); return h * mix(.010, .024, uM); }
      vec2 flat2(vec3 p){ return vec2(atan(p.z, p.x) * .40, p.y); }\n`;
    const pots = []; const mk = () => { const U = { uD:{ value:Array.from({ length:ND }, () => new T.Vector4()) }, uM:{ value:0 }, uHot:{ value:0 }, uSd:{ value:0 } }, m = new T.MeshPhysicalMaterial({ color:'#ffffff', roughness:.9, clearcoat:0, clearcoatRoughness:.06, side:T.DoubleSide });
      m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = FN + s.vertexShader.replace('#include <begin_vertex>', 'vO = position; vNo = normal; vec3 transformed = position; if (position.y > .02 && normal.y > -.9) transformed += normal * thick(flat2(position)) * step(.1562, length(position.xz));');
        s.fragmentShader = FN + 'uniform mat3 normalMatrix;\n' + s.fragmentShader.replace('#include <map_fragment>', `vec2 q = flat2(vO); float th = thick(q), tk = th / .024, inn = step(length(vO.xz), .1562) * step(1.02, vO.y); tk = max(tk, inn); float st = n2(vec2(q.x * 46., q.y * 5. + uSd)) * .6 + n2(vec2(q.x * 110., q.y * 9.)) * .4, cl = n3(vO * 34. + uSd);
          float lip = smoothstep(1.160, 1.192, vO.y); vec3 clayD = vec3(.20, .098, .052) * (.82 + .36 * n3(vO * 70.)), clayW = mix(vec3(.016, .0085, .005), vec3(.115, .034, .010), smoothstep(.52, .85, n3(vO * vec3(16., 9., 16.) + uSd) * .7 + st * .3)); vec3 body = mix(clayD, clayW, uM); float foot = smoothstep(.055, .045, vO.y + .006 * n3(vO * 30.)); body = mix(body, vec3(.23, .125, .075) * (.8 + .4 * n3(vO * 90.)), foot);
          vec3 dry = vec3(.70, .53, .42) * (.90 + .20 * n3(vO * 48.)), thin = vec3(.19, .070, .018), mid = vec3(.23, .33, .40), fat = vec3(.80, .77, .67); float k = tk - .22 * (st - .5) - lip * .75; vec3 wet = mix(thin, mid, smoothstep(.10, .58, k)); wet = mix(wet, fat, smoothstep(.52, .98, k + .10 * (cl - .5))); wet *= .90 + .18 * st; float cover = smoothstep(.02, .16, tk); vec3 glz = mix(dry, wet, uM); diffuseColor.rgb = mix(body, glz, cover * (1. - foot));`)
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.95, mix(.16, .10, cover), uM); roughnessFactor = mix(roughnessFactor, .92, foot); roughnessFactor += .05 * (n3(vO * 120.) - .5);')
          .replace('#include <normal_fragment_maps>', `{ float e = .0035; vec2 g = vec2(thick(q + vec2(e, 0.)) - thick(q - vec2(e, 0.)), thick(q + vec2(0., e)) - thick(q - vec2(0., e))) / (2. * e); float gr = (1. - uM) * .5; g += gr * (vec2(n2(q * 300.), n2(q * 300. + 50.)) - .5); g += uM * .035 * (vec2(n2(q * 16. + 3.), n2(q * 16. + 60.)) - .5); vec3 N0 = normalize(vNo), tx = normalize(vec3(-vO.z, 0., vO.x)), ty = normalize(cross(tx, N0)); if (ty.y < 0.) ty = -ty; vec3 nn = normalize(N0 - (tx * g.x + ty * g.y) * (1. - inn)); normal = normalize(normalMatrix * nn) * (dot(normal, normalize(normalMatrix * N0)) < 0. ? -1. : 1.); { vec3 V = normalize(vViewPosition); float nv = dot(normal, V); if (nv < .12) normal = normalize(normal + V * (.12 - nv)); } }`)
          .replace('#include <emissivemap_fragment>', 'float he = uHot * (.75 + .5 * smoothstep(1.1, .1, vO.y)); { float fc = pow(clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.), .7), hh = clamp(he * 1.7, 0., 1.); diffuseColor.rgb *= 1. - .93 * hh; float up = smoothstep(.0, .9, vO.y); totalEmissiveRadiance += mix(vec3(.50, .030, .002) * (.35 + .9 * up), vec3(1.15, .36, .045) * (.55 + .55 * smoothstep(.2, 1., tk)), cover) * hh * (.10 + .90 * fc * fc) * (.86 + .22 * st); }')
          .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>'); };
      const mesh = S.add(geo, m), b = S.add(board, bm); b.receiveShadow = true; return { mesh, b, U, m, id:null }; };
    for (let i = 0; i < 4; i++) pots.push(mk());
    // うつわごとに、すじの場所・太さ・流れる長さを決める
    const plan = (id) => { const R = rng(91 + id * 13), D = []; for (let i = 0; i < ND; i++){ const r = .026 + .026 * R(); D.push({ x:(i + .5 + (R() - .5) * .62) / ND * 2.5133, y:.15 + .46 * Math.pow(R(), .8), r, s:R(), d:R() * 1.1, k:.7 + R() * .7 }); } return D; };
    const E0 = scene.environmentIntensity, LOOP = 9.4, MV = 7.7; let u = 0, n = 0, melt = 0, flow = 0, mv = 0, hot = 0;
    const set = (p, id, age) => { if (p.id !== id){ p.id = id; p.D = plan(((id % 7) + 7) % 7); p.U.uSd.value = (((id % 7) + 7) % 7) * 1.7; } // age：まん中に来てからの秒（先は負）
      const m = sm(.9, 2.3, age), h = sm(.5, 1.7, age) * (1 - sm(4.6, 7.2, age)); p.U.uM.value = m; p.U.uHot.value = h * .62; p.m.clearcoat = m; p.D.forEach((d, i) => { const t = Math.max(0, age - 1.7 - d.d), e = 1 - Math.exp(-t * d.k * .85), len = (.84 - d.y) * (1 - Math.pow(1 - e, 1.6)); p.U.uD.value[i].set(d.x, .84 - .02 - len, d.r * (.7 + .3 * sm(0, .15, len)), d.s); }); return m; };
    S.sim = (dt) => { u += dt; if (u >= LOOP){ u -= LOOP; n++; } mv = ease.inOutCubic(inv(MV, LOOP, u)); };
    S.frame = (dt, t) => { pots.forEach((p, i) => { const k = i - 1, id = n + k, x = (k - mv) * SP; p.mesh.position.x = x; p.b.position.set(x, -.035, 0); p.mesh.rotation.y = id * 1.3 + .10 * (u + (0 - k) * LOOP); set(p, id, k < 0 ? 99 : k > 0 ? -1 : u); }); const c = pots[1]; hot = c.U.uHot.value; { const k = 1 - .45 * hot; lights.forEach(([l, i]) => { l.intensity = i * k; }); scene.environmentIntensity = E0 * k; } let v = 0; c.D.forEach((d) => { const tt = u - 1.7 - d.d; if (tt > 0) v = Math.max(v, Math.exp(-tt * d.k * .85)); }); say(mv > .02 ? 'となりは、まだ焼く前のうつわ' : c.U.uM.value < .08 ? 'はじめ、うわぐすりは白い粉' : c.U.uM.value < .9 ? '熱でとけて、つやが出る' : v > .10 ? '厚い所から、すじになって流れる' : hot > .12 ? '流れが、ゆっくり止まる' : '冷えると、しずくの形のまま固まる'); };
  }, { cam:[0, 1.12, 5.6], target:[0, .575, 0], fov:20.5, still:7.4, sun:2.2, sunColor:0xfff2dc, sunAt:[-3.6, 5.0, 4.2], shadow:3.2, env:.8, orbit:false, cls:'mx-d-material-glaze', bg:'#d39a2c', label:'板に並んだ黒茶のつぼ。白いうわぐすりが熱で溶け、すじになって流れ、しずくの形で止まる' }),
  recipe:[['すじの形', '1つのつぼに13本。太さ .026〜.052、長さはばらばら。となりどうしが溶け合うように、角を丸めてつなぐ（丸みの幅 .055）'], ['厚み', 'ふちからの深さで決める。いちばん厚い所で .024。ふちは円の形に丸く盛り上げる'], ['流れ方', '1.7〜2.8秒に1本ずつ動きだす。はじめ速く、だんだんゆっくり（残りの長さが、1秒でおよそ半分になる）'], ['手ざわり', 'ざらつきを .95（粉）から .10（溶けたガラス）へ、0.9〜2.3秒で変える。上に透明なつやの層を足す'], ['色', '厚い所は乳白 #e6e2d5、中くらいは青みの灰、うすいふちは赤茶。土は #7c5a40 から、溶けて黒茶へ'], ['熱', '0.5〜1.7秒で赤く光り、4.6〜7.2秒で冷める。光っている間は、まわりの光を7割に落とす'], ['1周', '9.4秒。7.7秒から、板ごと1つ分（1.52）左へ送る']],
  reduce:'流れたしずくが固まったつぼと、焼く前のつぼが並んだ1枚で止めます。',
  prompt:`three.js で、つぼにかけたうわぐすりが、熱で溶けて流れ、しずくの形で固まる場面を作ってください。
・構図：からし色（#d39a2c）の、床と壁がつながった背景。灰色の石の板の上に、高さ1.2の肩の張ったつぼを1.52の間かくで並べる。正面、少し上から見て、画角20.5度。左は焼けたつぼ、まん中が主役、右は焼く前のつぼ。
・つぼの形：足もと半径0.21、肩0.43、首0.16、口0.20。断面の線を回して作る。
・光：左の前に、窓くらいのやわらかい灯り。右に細く強い灯り。つやのある所に、この2つがはっきり映るようにする。影は右の奥へ1つ。
・うわぐすりの形：つぼの表面を広げた平面で考える。肩より上は全部おおい、そこから13本のすじを下へのばす。すじは途中が細く、先が丸いしずく。となりとは、なめらかにつながる。厚さは最大0.024で、ふちを丸く盛り上げ、面の向きもその形に合わせて変える。
・素材の変化：焼く前は、土が赤茶でざらざら、うわぐすりは白っぽい粉（ざらつき0.95）。溶けると、土は黒茶のつや、うわぐすりは厚い所が乳白、うすいふちが青みの灰と赤茶（ざらつき0.10、透明なつやの層を重ねる）。口のふちはうすくなって茶色が出る。足もとの0.05は土のまま残す。
・動き（1周9.4秒）：0.5秒からまん中のつぼが赤く光りはじめ、まわりは少し暗くなる。0.9〜2.3秒で粉が溶けてつやが出る。1.7秒から、すじが1本ずつ時間をずらして流れだす。はじめ速く、だんだんゆっくりになり、足もとの手前で止まる。4.6〜7.2秒で冷めて、色がはっきりする。7.7秒から板を左へ1つ分送り、次のつぼをまん中へ。
・スマホではまん中のつぼを大きく写す。動きを減らす設定では、固まったつぼと焼く前のつぼが並んだ1枚で止める。`,
  code:`// うわぐすりの厚さ：ふちからどれだけ内側か、で決める
float field(vec2 q){                       // q：つぼの表面を広げた平面（横、高さ）
  float a = q.y - edge(q.x);               // 肩より上は、全部おおう
  for (int i = 0; i < 13; i++){            // すじ：上から、先の高さ drip[i].y まで
    vec4 d = drip[i];
    float dist = length(vec2(q.x - d.x, q.y - clamp(q.y, d.y, top)));
    a = smoothMax(a, d.z - dist, .055);    // となりと、なめらかにつなぐ
  }
  return a;
}
float t = clamp(field(q) / .052, 0., 1.);
float thick = .024 * sqrt(1. - (1. - t) * (1. - t));   // ふちを丸く盛り上げる

// すじの先：はじめ速く、だんだんゆっくり（JavaScript）
drip.y = top - length * (1 - Math.exp(-1.36 * time * speed));` });
