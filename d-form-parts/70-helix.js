/* ---------- らせんの帯 → つぼ（七宝） ---------- のびも縮みもしない曲げ方。面の向き（法線）は、最初から最後まで変わらない */
items.push({ name:'らせんの帯が花器になる：模様の大きさは、変わらない', en:'Helicoid to Catenoid', h:440, wide:true, tags:['3D', '七宝', 'らせん', '曲げる', 'もよう'],
  desc:'らせんに巻いた七宝の帯が、ほどけながら丸く閉じて、くびれた花器の形になります（底は無い、筒の形です）。真ん中の真ちゅうの軸から細い腕が出て、帯の内側と下のふちを支えます。輪が台をはなれる時は、台からせり上がる短い柱が手前を受けます。花器になると、底の輪が台につきます。さらに進むと、逆向きに巻いたらせんへ。<b>面はどこも、のびも縮みもしません</b>。だから、模様の1ますの大きさは最初から最後まで同じです。形は大きく変わるのに、なめらかな動きに見えます。工芸品や器の紹介、「同じ材料から別の形へ」を伝える場面に使えます。',
  recipe:[['形の式', 'らせんの面と、くびれた面（懸垂面）を、角度 θ で混ぜる。θ＝0度 らせん、90度 花器、180度 逆巻きのらせん'], ['大きさ', '帯は1回転ぶん（u は −π〜π）、はばは v が −1.18〜1.18。厚み .034'], ['模様', '1周に16ますの七宝つなぎ。面の上の場所（u, v）から計算する。外は紺と青緑、内は朱と生成り、線は金'], ['素材', 'うわぐすりの面は粗さ .30＋つやの層（粗さ .04）。金の線は金属1、粗さ .26'], ['時間', '1周22秒。0.3〜4秒 花器へ、4.2秒見せる、8.2〜11.6秒 逆巻きへ、12.6〜16秒 花器へ、18〜21.4秒 はじめへ。全体の向きは、左右へゆっくり23度ずつ。輪が閉じる時・ひらく時に、つぎ目がちょうど真後ろを通る'], ['支え', '中心に、半径 .024 の真ちゅうの軸。軸から、帯の真ん中の線（v＝0）の3か所（u＝−120度・0度・120度）へ、半径 .014 の腕を水平に出す（長さ .5·sinθ）。もう3本（半径 .017）は、軸の根もとから、帯の下のふち（v＝−1.18）へななめに伸ばす。輪が台をはなれる時と、台につく時は、手前のふちの真下の台から短い柱も3本せり上がって受け、はなれたら台の中へもどる。腕の先は帯と同じ式で計算するので、θ がどこでも帯に触れる。らせんの時は台から .34 浮かせて持ち、閉じるにつれて下げ、花器になった時に底の輪が台につく（この間、下の腕は輪の内側にたたまれて見えない）。軸の下は台の中へ沈む'], ['カメラ', '画角21度。形が変わる間は、距離を変えない（模様の大きさをくらべるため）。閉じたら1度だけ近よる'], ['背景', '桃色の紙 #e9b9a8 と、白っぽい丸い台']],
  reduce:'つぎ目が閉じて、花器になった1枚で止めます。',
  prompt:`three.js で、七宝のらせんの帯が、のびも縮みもせずに曲がって、くびれた花器になる見本を作ってください。
・形の式（u は −π〜π、v は −1.18〜1.18、θ は 0〜180度。高さは y）：
  x = cosθ·sinh v·sin u + sinθ·cosh v·cos u
  y = u·cosθ + v·sinθ
  z = cosθ·sinh v·cos u − sinθ·cosh v·sin u
  θ＝0度でらせん、90度でくびれた花器（つぎ目が閉じる）、180度で逆巻きのらせん。頂点シェーダーで計算し、θ だけを動かす。面の向きは (cos u, −sinh v, −sin u) ÷ cosh v で、θ によらず同じ。
・厚み .034 を付け、ふちは丸い金の線にする。
・支え：台の真ん中に、細い真ちゅうの軸（半径 .024）を立てる。軸から細い腕（半径 .014）を3本、水平に出して帯を支える。届かせる先は、帯の真ん中の線 v＝0 の u＝−120度・0度・120度の点。そこは軸からの距離がちょうど sinθ（大きさ .5 をかけると .5·sinθ）で、帯は軸の真正面を向くので、腕の長さをこの値に合わせれば、全部の時刻で触れる。先に小さな丸い板を付ける。内側の腕は帯に隠れて見えないので、軸の根もとからも3本、帯の下のふち v＝−1.18 の、低い端・そこから69度・137度の点へななめに伸ばし、先に小さな玉を付ける（θ が90度をこえたら、低くなった側の端へ付けかえる。輪が閉じて台についている間に、輪の内側で行う）。これだけだと、輪が台をはなれる瞬間に、手前から支えが見えず、浮いて見える。そこで、手前側のふち（低い端から158度・203度・252度の点）の真下の台の中に、短い柱を3本かくしておき、輪が上がるのに合わせて、ふちにつけたまま台からせり上げる。|cosθ| が .2 をこえたら台の中へもどし（.42 で消える）、もどる時は、輪が台につく前に伸ばして受ける。軸だけでは、θ が約5度をこえると帯に触れず、宙に浮いて見える。らせんの時は台から .34 浮かせ、閉じるにつれて下げ、花器になった時に底の輪を台につける。軸は帯の高さに合わせて台の中へ沈める。
・つぎ目：途中では、帯の両はしの面が交わる（式の性質）。つぎ目をカメラの反対側へ向けて、見せない。
・模様：1周に16ますの七宝つなぎ（円を重ねた模様）を、u と v から計算する。外側は紺の花びらと青緑のひし形、内側は朱の花びらと生成りのひし形。線は細い金、ひし形の真ん中に金の点。釉薬の色に少しむらを付け、金の線のきわを少し暗くする。
・素材：釉薬は粗さ .30 の上に、つやの層（clearcoat 1、粗さ .04）。金の線は金属1、粗さ .26。
・光：左上に大きな四角い白い灯り、右に細い縦の灯り、奥に暖かい灯り。影の光は左上から1つで、ふちはやわらかく。
・背景：桃色 #e9b9a8 の紙を床から壁へ丸くつなぐ。白っぽい丸い台を置く。
・動き：1周22秒。0.3〜4秒で花器になる → 4.2秒見せる → 8.2〜11.6秒で逆巻きのらせん → 同じ道をもどる。動き出しと止まりはゆっくり。全体は、つぎ目を奥にしたまま、左右へ23度ずつゆっくり向きを変え、輪が閉じる時とひらく時に、つぎ目がちょうど真後ろを通るようにする。
・閉じる所：両はしの高さがそろってから「閉じた」と見せる。できる形は、上も下もあいた筒で、底は無い。
・カメラ：画角21度。形が変わる間は、カメラの距離を変えない（変えると、模様の大きさが変わって見える）。花器になったら近よって見せ、次に変わる前に元の距離へもどる。
・スマホの幅でも、まん中に全体を入れる。動きを減らす設定では、花器になった1枚で止める。`,
  code:`// θ を動かすだけ。どの場所も、のび縮みしない
vec3 point(float u, float v){
  float c = cos(theta), s = sin(theta);
  return vec3(c * sinh(v) * sin(u) + s * cosh(v) * cos(u),
              c * u + s * v,
              c * sinh(v) * cos(u) - s * cosh(v) * sin(u));
}
// 模様は面の上の場所（u, v）で決めるので、曲げてもずれない
color = shippo(vec2(u, v) * 8. / PI);`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#4a1f1c'), VM = PI / 16 * 6, SC = .5, TH = .017;
    studio(S, ['#f3d9cf', '#b98a7c'], [[-5, 6, 4, 5, 5, '#ffffff', 5], [6.5, 3, 3, 1, 8, '#ffffff', 7], [2, 4, -8, 9, 2, '#fff1e6', 4], [-2.5, 1.5, 9, .8, 5, '#ffffff', 3]], .01, .8);
    sunAt(S, [-4.2, 8, 4.6], .5, 2.1, '#fff2e4', 4.2); const floor = sweep(S, '#e9b9a8', { pool:[0, 0, 8, .55], back:-6, r:5, env:.8 });
    const U = { th:{ value:0 } }, vert = `uniform float th; varying vec4 vS; varying vec2 vE; attribute vec4 at; attribute vec2 ed;
      vec3 pt(float u, float v){ float c = cos(th), s = sin(th); return vec3(c * sinh(v) * sin(u) + s * cosh(v) * cos(u), u * c + v * s, c * sinh(v) * cos(u) - s * cosh(v) * sin(u)) * ${SC}; }`,
      move = `vS = at; vE = ed; float u = at.x, v = at.y; vec3 N = vec3(cos(u), -sinh(v), -sin(u)) / cosh(v); transformed = pt(u, v) + N * at.z * ${TH}; transformed.y += (3.14159265 * abs(cos(th)) + ${VM.toFixed(5)} * sin(th)) * ${SC} + .012;
      vec3 pu = normalize(pt(u + .002, v) - pt(u - .002, v)), pv = normalize(pt(u, v + .002) - pt(u, v - .002)); vec3 E = pu * ed.x + pv * ed.y; float e = at.w; objectNormal = e > .5 ? normalize(E * sqrt(max(0., 1. - at.z * at.z)) + N * at.z) : N * sign(at.z); if (e > .5) transformed += E * sqrt(max(0., 1. - at.z * at.z)) * ${TH};`;
    const NU = nar ? 200 : 288, NV = nar ? 56 : 84, A = [], ED = [], I = [], push = (u, v, s, e, a, b) => { A.push(u, v, s, e); ED.push(a, b); return A.length / 4 - 1; };
    for (const s of [1, -1]){ const o = A.length / 4; for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) push(lerp(-PI, PI, i / NU), lerp(-VM, VM, j / NV), s, 0, 0, 0); for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++){ const a = o + i * (NV + 1) + j, b = a + NV + 1; s > 0 ? I.push(a, b, a + 1, b, b + 1, a + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); } }
    const rim = (n, f, a, b) => { const o = A.length / 4, K = 6; for (let i = 0; i <= n; i++) for (let k = 0; k <= K; k++){ const [u, v] = f(i / n); push(u, v, -Math.cos(k / K * PI), 1, a, b); } for (let i = 0; i < n; i++) for (let k = 0; k < K; k++){ const p = o + i * (K + 1) + k, q = p + K + 1; I.push(p, q, p + 1, q, q + 1, p + 1); } };
    rim(NU, t => [lerp(-PI, PI, t), VM], 0, 1); rim(NU, t => [lerp(-PI, PI, t), -VM], 0, -1); rim(NV, t => [PI, lerp(-VM, VM, t)], 1, 0); rim(NV, t => [-PI, lerp(-VM, VM, t)], -1, 0);
    const g = new T.BufferGeometry(); g.setAttribute('at', new T.Float32BufferAttribute(A, 4)); g.setAttribute('ed', new T.Float32BufferAttribute(ED, 2)); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(A.length / 4 * 3), 3)); g.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(A.length / 4 * 3), 3)); g.setIndex(I);
    // 七宝つなぎ：1ますは縦横同じ角度 π/8。面の上の場所（u, v）で決めるので、曲げても、ますの大きさは変わらない
    const frag = `varying vec4 vS; varying vec2 vE; float wire, petal, cell, hit;
      float hs(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + 1.), f.x), f.y); }
      float line(vec2 p){ float d = 9.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++){ vec2 c = floor(p + .5) + vec2(float(i), float(j)); if (mod(c.x + c.y, 2.) > .5) continue; d = min(d, abs(length(p - c) - 1.)); } return d; }`;
    const m = hook(T, new T.MeshPhysicalMaterial({ color:'#ffffff', roughness:.3, clearcoat:1, clearcoatRoughness:.04, side:T.DoubleSide }), { U, vert, move, frag, taps:22,
      color:`{ vec2 p = vec2(vS.x, vS.y) / .39269908 * 1. ; float n = 0.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++){ vec2 c = floor(p + .5) + vec2(float(i), float(j)); if (mod(c.x + c.y, 2.) > .5) continue; n += step(length(p - c), 1.); }
        float d = line(p), aa = fwidth(p.y) * .8; wire = 1. - smoothstep(.035, .035 + aa + .012, d); petal = step(1.5, n); vec2 q = floor(p + .5); float dot0 = mod(q.x + q.y, 2.) > .5 ? 9. : length(p - q); wire = max(wire, 1. - smoothstep(.1, .1 + aa + .01, dot0)); wire = max(wire, vS.w);
        float mo = vn(p * 5.) * .6 + vn(p * 13.) * .4; vec3 a = mix(vec3(.004, .028, .19), vec3(.012, .075, .36), mo), b = mix(vec3(.03, .33, .40), vec3(.10, .52, .55), mo), c = mix(vec3(.62, .10, .045), vec3(.78, .17, .07), mo), e = mix(vec3(.82, .72, .60), vec3(.92, .85, .74), mo);
        vec3 k = vS.z > 0. ? mix(b, a, petal) : mix(e, c, petal); k *= mix(1., .62, smoothstep(.16, .03, d)); hit = 0.; diffuseColor.rgb = mix(k, vec3(.93, .62, .24), wire); }`,
      rough:'roughnessFactor = mix(roughnessFactor, .26, wire);', normal:'metalnessFactor = wire; if (vS.w > .5){ normal = normalize(vNormal); nonPerturbedNormal = normal; }' }), depth = { U, vert, move };
    const root = S.group(), body = S.add(g, m, root); body.frustumCulled = false; depthOf(T, body, depth);
    const pl = S.add(new T.LatheGeometry([[0, 0], [1.2, 0], [1.24, .02], [1.24, .2], [1.2, .235], [0, .235]].map(q => new T.Vector2(q[0], q[1])), 96), S.mat('#f0d3c6', .8)); pl.receiveShadow = true; root.position.y = .235; floor.userData.U.blob.value.set(0, 0, 1.6, .5);
    // 支え：中心の軸と、3本の腕。帯の真ん中の線（v = 0）は、軸からいつも SC·sinθ 離れたらせんなので、腕の長さを同じだけ伸ばせば、ずっと帯に届く。その場所で帯は軸の真正面を向く
    const gold = S.mat('#b98538', .28, 1), rod = S.cyl(.024, 1, gold, 16), foot = S.cyl(.12, .03, gold, 32), ARM = [-TAU / 3, 0, TAU / 3].map(a => { const g = S.group(root), bar = S.cyl(.014, 1, gold, 12, g), pad = S.cyl(.05, .012, gold, 24, g); g.rotation.y = a; bar.rotation.z = pad.rotation.z = -PI / 2; return { a, g, bar, pad }; }); foot.position.y = .25;
    // 帯の下のふち（v = −VM）を下から受ける3本。軸の根もとから、ふちの点までまっすぐ伸ばす。逆巻きの時は、低くなる側の端へ向ける
    const V3 = T.Vector3, UP = new V3(0, 1, 0), P0 = new V3(), P1 = new V3(), DR = new V3(), LEG = [0, 1.2, 2.4, 2.75, 3.55, 4.4].map(a => ({ a, bar:S.cyl(.017, 1, gold, 12, root), cup:S.add(new T.SphereGeometry(.028, 20, 14), gold, root) }));
    const LOOP = 22, turn = [[0, -.4], [6.8, .4, ease.inOutSine], [11.5, -.4, ease.inOutSine], [13, -.4], [17, .4, ease.inOutSine], [21, -.4, ease.inOutSine], [LOOP, -.4]];
    S.frame = (dt, t) => { const u = mod(t, LOOP), a = track([[0, 0], [.3, 0], [4, 1, ease.inOutCubic], [8.2, 1], [11.6, 2, ease.inOutCubic], [12.6, 2], [16, 1, ease.inOutCubic], [18, 1], [21.4, 0, ease.inOutCubic], [LOOP, 0]], u), th = a * PI / 2, C = Math.cos(th), c = Math.abs(C), s = Math.sin(th); U.th.value = th; root.rotation.y = PI * 1.5 + track(turn, u);
      const up = .34 * sm(0, .6, c), mid = (PI * c + VM * s) * SC + .012, rl = up + mid + PI * c * SC + .06, len = SC * s; root.position.y = .235 + up; rod.scale.y = rl; rod.position.set(0, .235 + rl / 2, 0);
      for (const q of ARM){ q.g.position.y = mid + q.a * C * SC; q.g.visible = len > .03; q.bar.scale.y = Math.max(.01, len); q.bar.position.x = len / 2; q.pad.position.x = len - TH - .004; }
      for (const q of LEG){ const p = (a <= 1 ? 1 : -1) * (q.a - PI), v = -VM; P1.set(C * Math.sinh(v) * Math.sin(p) + s * Math.cosh(v) * Math.cos(p), p * C + v * s, C * Math.sinh(v) * Math.cos(p) - s * Math.cosh(v) * Math.sin(p)).multiplyScalar(SC); P1.y += mid; const pin = q.a > 2.5; if (pin) P0.set(Math.cosh(v) * Math.cos(p) * SC, -up - .01, -Math.cosh(v) * Math.sin(p) * SC); else P0.set(0, .05 - up, 0); DR.subVectors(P1, P0); if (pin){ DR.multiplyScalar(1 - sm(.2, .42, c)); P1.copy(P0).add(DR); } q.bar.scale.y = Math.max(.001, DR.length()); q.bar.position.copy(P0).addScaledVector(DR, .5); q.bar.quaternion.setFromUnitVectors(UP, DR.normalize()); q.cup.position.copy(P1); q.cup.scale.setScalar(Math.max(.001, sm(0, .03, c))); q.bar.visible = q.cup.visible = c > .001 && DR.lengthSq() > 0 && (!pin || c < .419); } // 閉じている間は、輪の中と台の中にかくれている。手前の3本の柱は、浮き始めだけを受けて、台の中へもどる
      const H = mid * 2, z = track([[0, 0], [4, 0], [5.2, 1, ease.inOutCubic], [7, 1], [8.2, 0, ease.inOutCubic], [LOOP, 0]], u); S.cam.position.set(0, lerp(2.7, 2.75, z), lerp(nar ? 11.2 : 12.2, nar ? 8.1 : 6.5, z)); S.cam.lookAt(0, lerp(nar ? .16 : .06, .16, z) + H * .5 + up * .55, 0);
      say(c > .995 ? (th < 1 ? 'らせんの帯' : '逆向きに巻いた、らせんの帯') : s > .999999 ? '丸く閉じて、花器の形になる' : nar ? 'のばさず、曲げるだけ' : 'のばさず、曲げるだけ。もようの大きさは同じ'); };
  }, { cam:[0, 2.5, 10], target:[0, 1.7, 0], fov:21, fit:.72, bg:'#e9b9a8', still:6.5, orbit:false, label:'紺と青緑と金の七宝の帯が、らせんから、くびれた花器へ形を変え、さらに逆巻きのらせんになる' }) });
