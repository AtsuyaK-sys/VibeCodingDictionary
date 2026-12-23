/* ---------- 月と日の彫刻（木の積層） ---------- 高さごとに「正面の字の幅」×「横の字の幅」の四角を置く。光に当たる向きの字が、影になる */
items.push({ name:'月の彫刻：影は「日」、ななめに見ると「明」', en:'Two-Way Letter Sculpture', h:430, wide:true, tags:['3D', '木', '文字', '影', '見る向き'],
  desc:'木の板を42枚重ねた彫刻です。正面から見ると「月」、横から朝の光を当てると、壁に「日」の影が落ちます。ゆっくり回すと、ななめでは、白くぬった2つの面がならんで<b>「明」</b>に。さらに回すと正面が「日」、月明かりの影が「月」になります。<b>木の形は1つも変わっていません</b>。変えているのは、彫刻の向きと、光の色・強さだけです。2つの意味を持つ名前の紹介や、展覧会の入り口、題字の動きに使えます。',
  recipe:[['形の作り方', '高さ2.4を42段に分ける（曲がる足とはねの所は、1段をさらに6つに）。段ごとに「月のその高さの横幅」×「日のその高さの横幅」の四角い板を置く。どちらの字も、同じ高さに必ず線があることが条件'], ['壁', '光にもカメラにも45度の、1枚の大きな壁。鏡のように、横を向いた影を正面へ見せる'], ['時間', '1周14秒。1.8〜3.6秒 ななめ（カメラから見て45度）まで回る、3.6〜5.6秒 「明」で止まる、7.4秒で90度、9.6〜12.8秒 もどる'], ['ぬり分け', '外側の2つの面（月の面と日の面）だけを白くぬり、ほかは木のまま。2つの面が出会う角は .13 ずつぬり残して、字と字のすき間にする'], ['光', '真横（水平）から1つ。朝 #ffb765 → 中間 #ffd9c0 → 月明かり #9dbcff。窓の大きさに切り取る。「明」の間は横の光を消し、正面のやわらかい光で白い面だけを見せる（この間の影は、字にならないため）'], ['素材', '木は粗さ .42＋うすいつや。段ごとに濃さを変え、段の境目を暗くして、重ねた板に見せる。壁は粗さ .95'], ['カメラ', '画角17度、15離れた正面。遠くから望遠で写すと、字の形がゆがまない']],
  reduce:'正面が「月」、影が「日」の1枚で止めます。',
  prompt:`three.js で、正面から見ると「月」、横から光を当てると壁の影が「日」、ななめ45度では「明」に見える、木の彫刻を作ってください。
・形：高さ2.4を42段に分ける。各段の高さで、「月」の線がある横の範囲（x）と、「日」の線がある横の範囲（z）を調べ、その組み合わせ全部に直方体を置く。「月」は左の足は、手前のうすい層（z が .59〜.72）だけを外へ曲げ、その奥はまっすぐにする（ななめから見た「日」の面を、平らに保つため）。右の足のはねも、手前のうすい層だけに付ける（奥まで続けると、窓の中に黒い段々が見える）。曲がる高さ（y＜1）は、板1枚をさらに6つに分けて、ふちをなめらかにする。InstancedMesh で描く。
・素材：重ねた木の板。段ごとに #6d3a1c〜#c98a4e の間で濃さを変え、段の境目を細く暗くし、木目のノイズを足す。粗さ .42、うすいつやの層 .35。
・ぬり分け（いちばん大事）：外側の「月」の面と「日」の面だけを、生成り色 #e6d6b8 にぬる。ほかの面と、窓の中に見える内側は、暗い木のまま。2つの面が出会う角は、両方とも .13 の幅だけぬらずに残し、ななめから見た時の、字と字のすき間にする。
・台：黒っぽい丸い台（半径1.25、高さ .34）。台は影を落とさない（字の下の横棒に見えて、「日」が「旦」と読めるため）。床はこげ茶。
・壁：彫刻の左うしろに、光にもカメラにも45度の、大きな土壁を1枚。影の字が、正面から見て正しい向きと形になる。
・光：右の真横から、水平な光を1つ。画面の外の板で窓の形に切り取る。影のふちは少しだけぼかす。正面からは、弱い大きなやわらかい光。壁の暗い所は、しっかり暗くする。
・動き：1周14秒。1.8秒で回り始め、3.6秒で、カメラから見て左右の面が同じ幅に見える角度（彫刻が右へずれているぶん、45度より少し手前）。「明」で2秒止まる。7.4秒で90度になり、正面が「日」、影が「月」。2.4秒見せて、3.2秒かけてもどる。動き出しと止まりはゆっくり。
・光の色を、回る角度に合わせて朝の #ffb765 から、うすい桃色 #ffd9c0、月明かり #9dbcff へ変える。「明」の間は、横の光を消し、正面のやわらかい光で白い面を見せる。内側の木は、もっと暗くする。
・カメラは動かさない。画角17度で15離れる。左に影、右に彫刻を並べる。左上に、いま何が見えるかを1行。
・スマホの幅では、彫刻と壁を近づけて、2つで横幅いっぱいに写す。台と影の下に、床を余らせない。動きを減らす設定では、「月」と「日」の影の1枚で止める。`,
  code:`// 段ごとに、2つの字の「線がある範囲」を掛け合わせる
for (let i = 0; i < 42; i++){
  const y = (i + .5) / 42 * 2.4;
  for (const [x0, x1] of moonAt(y))      // 正面の字「月」
    for (const [z0, z1] of sunAt(y))     // 横の字「日」
      addBox((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, 2.4 / 42, z1 - z0);
}
// 外側の2つの面だけを白くぬる。角は細くぬり残す
const white = (n.z > .5 && p.z > .7 && p.x > left(p.y) + .13)    // 「月」の面
           || (n.x < -.5 && p.x < -.65 && p.z < .59); // 「日」の面
sun.position.set(10, 1.6, 0);            // 真横から水平に
wall.rotation.y = Math.PI / 4;           // 光にもカメラにも45度`,
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, say = caption(S, '#fff3df'), H = 2.4, N = 42, OX = nar ? 1.12 : 1.95, WX = nar ? -1.1 : -1.75;
    const env = studio(S, ['#6b6470', '#3a2c28'], [[3, 7, 4, 7, 5, '#ffe9d2', 2.2], [-6, 4, 6, 3, 5, '#aebbd6', 1.6], [1, 3, 10, 9, 6, '#ffe6cc', 5.5]], .04, .55);
    // 字の形：高さ y での、横の幅（左端, 右端）のならび
    const moon = (y) => { const k = y < 1 ? (1 - y) : 0, L = -.68 - .2 * k * k, b = (y > 2.12) || (y > 1.44 && y < 1.68) || (y > .8 && y < 1.04); if (b) return [[L, .76]]; const hook = y < .27 ? .76 - .3 - .3 * sm(0, .1, y) * (1 - .3 * sm(.1, .27, y)) : .46; return [[L, L + .27 - .04 * k * k], [hook, y < .05 ? .66 : .76]]; };
    const sun = (y) => (y < .27 || y > 2.12 || (y > 1.06 && y < 1.32)) ? [[-.72, .72]] : [[-.72, -.42], [.42, .72]];
    const B = []; for (let i = 0; i < N; i++) for (let k3 = 0, K = i / N * H < 1 ? 6 : 1; k3 < K; k3++){ const y = (i + (k3 + .5) / K) / N * H; const add = (a, b) => B.push([(a[0] + a[1]) / 2, y, (b[0] + b[1]) / 2, a[1] - a[0], b[1] - b[0], i, K]); // 曲がる足とはねの高さだけ、板1枚を6つに分けて、ふちをなめらかにする
      moon(y).forEach((a, k) => { for (const b of sun(y)) add(k ? [Math.max(a[0], .46), a[1]] : [-.68, a[1]], b); if (k && a[0] < .459) add([a[0], .46], [.59, .72]); if (!k && a[0] < -.681) add([a[0], -.68], [.59, .72]); }); }
    // 段と段の境目に、少し内側へ入れたうすい板をはさむ（斜めから見た時、境目のすき間から奥の暗い所が点になって見えるのを防ぐ）
    { const n = B.length, cross = (p, q, c, s) => { const a = Math.max(p[c] - p[s] / 2, q[c] - q[s] / 2) + .003, b = Math.min(p[c] + p[s] / 2, q[c] + q[s] / 2) - .003; return b - a > .01 ? [(a + b) / 2, b - a] : null; }; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++){ const p = B[i], q = B[j], gap = (H / N / p[6] + H / N / q[6]) / 2; if (q[1] - p[1] < 1e-6) continue; if (q[1] - p[1] > gap + 1e-6) break; const X = cross(p, q, 0, 3), Z = cross(p, q, 2, 4); if (X && Z) B.push([X[0], p[1] + H / N / p[6] / 2, Z[0], X[1], Z[1], p[5], H / N / .008]); } }
    const UF = { key:{ value:0 } }, wood = hook(T, new T.MeshPhysicalMaterial({ color:'#fff', roughness:.42, clearcoat:.35, clearcoatRoughness:.3 }), { taps:32, U:UF, vert:'varying vec3 vP, vO;', move:'vP = (instanceMatrix * vec4(position, 1.)).xyz; vO = normal;', frag:`varying vec3 vP, vO; uniform float key; float pa;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }`,
      color:`float ly = floor(vP.y / ${(H / N).toFixed(5)}), vK = fract(vP.y / ${(H / N).toFixed(5)}) - .5; vec2 g = mod(ly, 2.) < 1. ? vec2(vP.x * 1.6, vP.z * 26.) : vec2(vP.z * 1.6, vP.x * 26.); float gr = n2(g + ly * 7.3) * .6 + n2(g * vec2(2., 3.1) + ly) * .4; diffuseColor.rgb *= .72 + .5 * gr; diffuseColor.rgb *= mix(1., .35, smoothstep(.40, .5, abs(vK)));
      // 外側の2つの面だけを、白くぬる。2つの面が出会う角は、ぬらずに残して、字と字のすき間にする
      { float k = max(0., 1. - vP.y), L = -.68 - .2 * k * k; pa = vO.z > .5 ? step(.7, vP.z) * step(L + .13, vP.x) : vO.x < -.5 ? step(vP.x, -.65) * step(vP.z, .589) * .86 : 0.; diffuseColor.rgb = pa > 0. ? vec3(.90, .84, .72) * (.93 + .1 * gr) * mix(1., mix(.86, 1., key), smoothstep(.42, .5, abs(vK))) : diffuseColor.rgb * mix(1., .16, key); }`, ao:'reflectedLight.indirectDiffuse += vec3(.62, .57, .49) * pa * key; if (pa == 0.) reflectedLight.indirectSpecular *= 1. - .8 * key;', rough:'roughnessFactor += .2 * gr;' });
    const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), wood, B.length), M = new T.Matrix4(), q = new T.Quaternion(), R = rng(5), tone = Array.from({ length:N }, () => R()), c1 = new T.Color('#6d3a1c'), c2 = new T.Color('#c98a4e'), c = new T.Color(); B.forEach((b, i) => { M.compose(new T.Vector3(b[0], b[1], b[2]), q, new T.Vector3(b[3], H / N / b[6], b[4])); mesh.setMatrixAt(i, M); mesh.setColorAt(i, c.copy(c1).lerp(c2, b[5] % 2 ? .25 + .3 * tone[b[5]] : .6 + .4 * tone[b[5]])); }); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    const PH = .34, grp = S.group(); grp.position.set(OX, PH, 0); grp.add(mesh); const pl = S.cyl(nar ? 1.15 : 1.25, PH - .02, hook(T, new T.MeshStandardMaterial({ color:'#3b3532', roughness:.5 }), {}), 96); pl.position.set(OX, (PH - .02) / 2, 0); pl.castShadow = false; // 台の影は、字の下の横棒に見える（「日」が「旦」になる）ので、落とさない
    // 45度の壁と床。壁は、光から見ると鏡のように向きを変える
    const plaster = hook(T, new T.MeshStandardMaterial({ color:'#cdb79c', roughness:.95 }), { taps:32, even:(OX - WX) * .05 / 23, vert:'varying vec3 vP;', move:'vP = position;', frag:'varying vec3 vP; float h2(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }', color:'{ float a = n2(vP.xy * vec2(1.2, 3.)) * .5 + n2(vP.xy * vec2(5., 11.)) * .3 + n2(vP.xy * 60.) * .2; diffuseColor.rgb *= .9 + .2 * a; }', ao:'{ float zz = abs(vP.x) * .7071; reflectedLight.directDiffuse *= step(zz, 6.8) * step(vP.y, -3.2); float vg = smoothstep(9., 1., length(vec2(vP.x + 1., (vP.y + 6.2) * 1.4))); reflectedLight.indirectDiffuse *= .2 + .34 * vg; reflectedLight.indirectSpecular *= .3; reflectedLight.directSpecular *= 0.; }' });
    const wall = new T.Mesh(new T.PlaneGeometry(40, 16), plaster); wall.rotation.y = PI / 4; wall.position.set(WX, 8, 0); wall.receiveShadow = true; S.scene.add(wall);
    const floor = new T.Mesh(new T.PlaneGeometry(60, 60), hook(T, new T.MeshStandardMaterial({ color:'#6e5a4a', roughness:.55 }), { vert:'varying vec3 vWp;', move:'vWp = vec3(position.x, 0., -position.y);', frag:'varying vec3 vWp;', ao:`{ float d = length(vWp.xz - vec2(${OX.toFixed(3)}, 0.)); float k = 1. - .75 * smoothstep(1.9, 1.2, d); float e = abs((vWp.x - ${WX.toFixed(3)}) + vWp.z) * .7071; k *= .45 + .55 * smoothstep(0., 1.3, e); reflectedLight.indirectDiffuse *= k; reflectedLight.indirectSpecular *= k; }` })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; S.scene.add(floor);
    // 真横からの光。窓の大きさに切り取る
    const s = S.sun; s.position.set(OX + 11, 1.62, 0); s.target.position.set(OX, 1.62, 0); s.shadow.radius = .05; Object.assign(s.shadow.camera, { left:-7, right:7, top:3.6, bottom:-3.6, near:1, far:24 }); s.shadow.bias = -.0008; s.shadow.normalBias = .02;
    const gob = new T.MeshBasicMaterial({ color:0 }), GX = OX + 8, WW = nar ? 1.5 : 1.75, bar = (y, z, a, b) => { const m = new T.Mesh(new T.BoxGeometry(.1, a, b), gob); m.position.set(GX, y, z); m.castShadow = true; S.scene.add(m); }; bar(6.3, 0, 6, 18); bar(0, WW + 4, 14, 8); bar(0, -WW - 4, 14, 8);
    if (nar) S.cam.setViewOffset(w, h, w * .045, -h * .11, w, h);
    const day = new T.Color('#ffb765'), mid = new T.Color('#ffd9c0'), ngt = new T.Color('#9dbcff'), LOOP = 14, MID = .5 - Math.atan(OX / 15) / (PI / 2), way = [[0, 0], [1.8, 0], [3.6, MID, ease.inOutCubic], [5.6, MID], [7.4, 1, ease.inOutCubic], [9.6, 1], [12.8, 0, ease.inOutCubic], [LOOP, 0]];
    S.frame = (dt, t) => { const u = mod(t, LOOP), r = track(way, u); grp.rotation.y = r * PI / 2; r < .5 ? s.color.copy(day).lerp(mid, sm(0, .5, r)) : s.color.copy(mid).lerp(ngt, sm(.5, 1, r)); const mid1 = sm(.1, .36, r) * sm(.88, .55, r); UF.key.value = mid1; s.intensity = lerp(4.2, 3.4, r) * (1 - mid1); S.scene.environmentIntensity = lerp(.9, .5, sm(.3, 1, r)) * lerp(1, .6, mid1);
      say(r < .01 ? '正面は「月」、影は「日」' + (nar ? '' : '。朝の光') : r > .99 ? '正面は「日」、影は「月」' + (nar ? '' : '。月明かり') : Math.abs(r - MID) < .05 ? nar ? 'ななめに見ると「明」' : 'ななめでは「日」と「月」で「明」' : '同じ木の塊を、ゆっくり回す'); };
  }, { cam:[0, 1.75, 15], target:[0, 1.62, 0], fov:17, fit:1.02, bg:'#5b4a40', still:1, orbit:false, label:'木を重ねた「月」の形の彫刻に横から光が当たり、壁に「日」の形の影が落ちる' }) });
