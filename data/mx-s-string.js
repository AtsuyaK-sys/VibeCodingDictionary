/* 波・弦・信号の動き表現集 — 弦と振動
   張った物・つるした物のゆれを、式か小さな計算で作る。線の形・字幕・図は、どれも同じ計算の値から決める（時刻では決めない）。 */
(function(){
const { TAU, clamp, lerp, inv, mod, ease, rng, noise, fbm } = MX, PI = Math.PI;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
// 左上の1行の字幕。nar はスマホ幅。やり直しボタンにかかる長さなら、字を少し小さくする
const say = (c, nar, s, color, x, y) => { let z = nar ? 16 : 20; c.font = `900 ${z}px ${FONT}`; if (nar){ const room = c.canvas.width / c.getTransform().a - (x ?? 14) - (y == null && c.canvas.width / c.getTransform().a > 446 ? 54 : 14), m = c.measureText(s).width; if (m > room) c.font = `900 ${Math.max(12, Math.floor(z * room / m * 10) / 10)}px ${FONT}`; } c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = color; c.fillText(s, x ?? (nar ? 14 : 24), y ?? (nar ? 13 : 20)); };
// 線に太さを付けた管。形が毎コマ変わる弦・ケーブル・ばね用。put(i, x, y, z) で中心の点を入れ、done() で面を作る
function tube(S, n, r, mat, ring = 6, parent){
  const { T } = S, P = new Float32Array(n * 3), pos = new Float32Array(n * ring * 3), nor = new Float32Array(n * ring * 3), idx = [], R = typeof r === 'function' ? r : () => r;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < ring; j++){ const a = i * ring + j, b = i * ring + (j + 1) % ring; idx.push(a, b, a + ring, b, b + ring, a + ring); }
  const g = new T.BufferGeometry(), ap = new T.BufferAttribute(pos, 3), an = new T.BufferAttribute(nor, 3); g.setAttribute('position', ap); g.setAttribute('normal', an); g.setIndex(idx);
  const m = new T.Mesh(g, mat); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; (parent || S.scene).add(m);
  const cs = [...Array(ring)].map((_, j) => [Math.cos(j / ring * TAU), Math.sin(j / ring * TAU)]);
  return { mesh:m, geo:g, P, n, put(i, x, y, z){ P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; },
    done(ux = 0, uy = 1, uz = 0){ for (let i = 0; i < n; i++){ const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3; let tx = P[b] - P[a], ty = P[b + 1] - P[a + 1], tz = P[b + 2] - P[a + 2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
        let sx = ty * uz - tz * uy, sy = tz * ux - tx * uz, sz = tx * uy - ty * ux; const q = Math.hypot(sx, sy, sz) || 1; sx /= q; sy /= q; sz /= q; const vx = sy * tz - sz * ty, vy = sz * tx - sx * tz, vz = sx * ty - sy * tx, rr = R(i);
        for (let j = 0; j < ring; j++){ const [c, s] = cs[j], o = (i * ring + j) * 3, nx = sx * c + vx * s, ny = sy * c + vy * s, nz = sz * c + vz * s; nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz; pos[o] = P[i * 3] + nx * rr; pos[o + 1] = P[i * 3 + 1] + ny * rr; pos[o + 2] = P[i * 3 + 2] + nz * rr; } }
      ap.needsUpdate = an.needsUpdate = true; } };
}

/* ---------- 1. はじいた弦（3D） ---------- 弦の形は、倍音60個の足し算。動いている所だけ色が変わる */
items.push({ name:'はじいた弦：角が2つに分かれて走る', en:'Plucked String Kinks', h:470, wide:true, tags:['3D', '弦', 'ためて放す', 'スローモーション'],
  desc:'弦を爪で引いて放した直後を、大きく引きのばしました。弦は弓なりにふくらむのではなく、<b>引いた所の角が2つに分かれて左右へ走り</b>、端で裏返って戻ってきます。角が通るまで、その先の弦は止まったまま。いま動いている所だけが朱に変わります。下の棒は、音に入っている倍音の強さです。はじく所を変えると、消える棒が変わります。',
  init:(el) => { let st; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, L = 8, N = 241, H = 60, AMP = nar ? 1.4 : 1.12, PER = 2.8, LOOP = 10.6, REL = .95, Y = .62;
    S.sun.shadow.mapSize.set(1024, 1024); if (nar){ S.cam.position.set(-.75, 13.8, 0); S.cam.up.set(1, 0, 0); S.cam.fov = 51; S.cam.lookAt(-.75, 0, 0); S.cam.updateProjectionMatrix(); }
    // 表板：暗い赤茶の木。木目は弦と同じ向き
    const wood = sprite(2048, 1024, 1, (g) => { g.fillStyle = '#4c2618'; g.fillRect(0, 0, 2048, 1024); const R = rng(5); for (let i = 0; i < 520; i++){ const y0 = R() * 1024, a = R(); g.strokeStyle = a < .5 ? `rgba(24,8,4,${.1 + R() * .26})` : `rgba(176,96,54,${.05 + R() * .14})`; g.lineWidth = .6 + R() * 3.4; g.beginPath(); for (let x = 0; x <= 2048; x += 64) g.lineTo(x, y0 + 26 * noise(x / 700, y0 / 160) + 5 * noise(x / 120, y0 / 30)); g.stroke(); }
      for (let i = 0; i < 2600; i++){ g.fillStyle = `rgba(20,6,3,${R() * .3})`; g.fillRect(R() * 2048, R() * 1024, 6 + R() * 26, 1); } });
    const tx = new T.CanvasTexture(wood); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
    const board = S.add(new T.PlaneGeometry(20, 10), new T.MeshPhysicalMaterial({ map:tx, roughness:.62, clearcoat:.28, clearcoatRoughness:.5 })); board.rotation.x = -PI / 2; board.castShadow = false;
    // 響く穴と、貝の輪飾り
    const hx = 1.0, hole = S.add(new T.CircleGeometry(1.32, 72), new T.MeshBasicMaterial({ color:0x0b0504 })); hole.rotation.x = -PI / 2; hole.position.set(hx, .006, 0); hole.castShadow = false;
    const rim = S.add(new T.RingGeometry(1.32, 1.4, 96), S.mat('#8a5a34', .5)); rim.rotation.x = -PI / 2; rim.position.set(hx, .008, 0); rim.castShadow = false;
    const sh = new T.InstancedMesh(new T.BoxGeometry(.075, .02, .13), new T.MeshPhysicalMaterial({ color:0xffffff, roughness:.2, clearcoat:1 }), 96), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1), shc = ['#dfe9dd', '#c4d8d8', '#efe2d2', '#a9c5c4'].map(c => new T.Color(c)); for (let i = 0; i < 96; i++){ const a = i / 96 * TAU; sh.setMatrixAt(i, M.compose(new T.Vector3(hx + Math.cos(a) * 1.53, .004, Math.sin(a) * 1.53), q.setFromAxisAngle(up, -a + PI / 2), one)); sh.setColorAt(i, shc[(i * 7 + (i >> 2)) % 4]); } sh.receiveShadow = true; S.scene.add(sh);
    const rim2 = S.add(new T.RingGeometry(1.64, 1.68, 96), S.mat('#d9b27a', .5)); rim2.rotation.x = -PI / 2; rim2.position.set(hx, .008, 0); rim2.castShadow = false;
    // 弦を支える両はし：骨の駒と、黒い台
    for (const s of [-1, 1]){ const b = S.box3(.62, .34, 3.3, S.mat('#1d100c', .45), .08); b.position.set(s * (L / 2 + .16), .17, 0); const a = S.box3(.13, .34, 2.9, S.mat('#efe6d2', .35), .05); a.position.set(s * (L / 2 + .02), .43, 0); const p = S.cyl(.13, .16, S.mat('#d8c9a4', .3, .6), 24); p.position.set(s * (L / 2 + .33), .4, 0); }
    const strMat = new T.MeshStandardMaterial({ vertexColors:true, roughness:.34, metalness:.1 }), str = tube(S, N, nar ? .06 : .055, strMat, 8); strMat.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.3, .16, .02) * max(0., vColor.r - vColor.b - .28);'); }; const col = new Float32Array(N * 8 * 3); str.geo.setAttribute('color', new T.BufferAttribute(col, 3));
    for (const s of [-1, 1]){ const c = S.cyl(nar ? .06 : .055, .4, S.mat('#e9dcc0', .28, .3), 10); c.rotation.z = PI / 2; c.position.set(s * (L / 2 + .18), Y - .02, 0); }
    // 残像：1周期の1/16ごとに、そのときの形を置いていく
    const GN = 16, gh = [...Array(GN)].map(() => { const m = new T.MeshBasicMaterial({ color:0xffd9a8, transparent:true, opacity:0, depthWrite:false }), t = tube(S, 81, nar ? .02 : .016, m, 4); t.mesh.castShadow = t.mesh.receiveShadow = false; t.mesh.visible = false; return { t, m, b:-99 }; }); let gi = 0, gl = -1;
    // 爪（しずく形の板）
    const ps = new T.Shape(); ps.moveTo(0, 0); ps.bezierCurveTo(.12, .02, .5, .62, .5, .86); ps.bezierCurveTo(.5, 1.2, -.5, 1.2, -.5, .86); ps.bezierCurveTo(-.5, .62, -.12, .02, 0, 0);
    const pick = S.add(new T.ExtrudeGeometry(ps, { depth:.05, bevelEnabled:true, bevelSize:.025, bevelThickness:.02, bevelSegments:3, curveSegments:20 }), new T.MeshPhysicalMaterial({ color:0xe8dcc0, roughness:.25, clearcoat:1 })); 
    const SX = [...Array(H)].map((_, n) => Float32Array.from({ length:N }, (_, i) => Math.sin((n + 1) * PI * i / (N - 1)))), amp = new Float32Array(H), y = new Float32Array(N), v = new Float32Array(N), W = TAU / PER, dec = (n) => .1 + .0022 * n * n, hue = [new T.Color('#efe3c8'), new T.Color('#f03208')].map(c => [c.r, c.g, c.b]);
    let p = .28, seen = -1, u = 0, phase = 0, pull = 0;
    const PK = [.5, 1 / 3, .125];
    const shape = (t) => { // t：放してからの秒。形 y と、速さ v
      y.fill(0); v.fill(0); const k = 2 * AMP / (PI * PI * p * (1 - p));
      for (let n = 1; n <= H; n++){ const a0 = k * Math.sin(n * PI * p) / (n * n) * Math.exp(-dec(n) * t); amp[n - 1] = Math.abs(a0); if (Math.abs(a0) < 1e-5) continue; const c = a0 * Math.cos(n * W * t), s = -a0 * n * W * Math.sin(n * W * t), X = SX[n - 1]; for (let i = 0; i < N; i++){ y[i] += c * X[i]; v[i] += s * X[i]; } } };
    S.sim = (dt, t) => { const u = mod(t + .42, LOOP) - REL; if (u < 0 || u > PER * 3.2){ gl = -1; return; } const g0 = Math.floor(u / (PER / 16)); if (g0 === gl) return; gl = g0; shape(u); const g = gh[gi++ % GN]; g.b = t; for (let i = 0; i < 81; i++) g.t.put(i, (i / 80 - .5) * L, Y - .03, y[i * 3]); g.t.done(); };
    S.frame = (dt, t) => {
      const T0 = mod(t + .42, LOOP); u = T0 - REL; if (st && st.p !== seen){ if (seen >= 0){ S.t = LOOP - .42 + .0001; u = -REL; gh.forEach(g => { g.b = -99; }); gl = -1; } seen = st.p; p = PK[seen]; }
      pull = u < 0 ? ease.inOutSine(inv(-REL, -.16, u)) : 0;
      if (u < 0){ shape(LOOP - REL); const r = 1 - sm(-REL, -REL + .3, u); for (let i = 0; i < N; i++){ const x = i / (N - 1); y[i] = y[i] * r + pull * AMP * (x < p ? x / p : (1 - x) / (1 - p)); v[i] = 0; } for (let n = 1; n <= H; n++) amp[n - 1] = pull * Math.abs(2 * AMP / (PI * PI * p * (1 - p)) * Math.sin(n * PI * p) / (n * n)); }
      else shape(u);
      const vm = 1.25 * AMP * W;
      for (let i = 0; i < N; i++){ str.put(i, (i / (N - 1) - .5) * L, Y, y[i]); const k = clamp(Math.abs(v[i]) / vm * 1.7 * Math.exp(.1 * Math.max(0, u)) - .16); for (let j = 0; j < 8; j++) for (let c = 0; c < 3; c++) col[(i * 8 + j) * 3 + c] = lerp(hue[0][c], hue[1][c], k); } str.done(); str.geo.attributes.color.needsUpdate = true;

      for (const g of gh){ const a = t - g.b; g.m.opacity = .62 * Math.exp(-a / 1.1) * (a > PER ? 0 : 1); g.t.mesh.visible = g.m.opacity > .01; }
      // 爪：引く → すべって抜ける → 上へ退く → 次の一回のために戻る
      const px = (p - .5) * L, gone = u < 0 ? 0 : ease.outCubic(inv(0, .5, u)), back = u < 0 ? 1 - sm(-REL, -REL + .28, u) : 0, away = Math.max(gone, back), z = u < 0 ? pull * AMP : AMP + .35 * ease.outQuint(inv(0, .16, u));
      pick.position.set(px, Y - .05 + away * 1.1, z + .02 + away * 1.6 - (1 - away) * .02); pick.rotation.set(PI / 2 - .35 - pull * .3 * (u < 0) , 0, 0); pick.visible = away < .985;
    };
    const names = ['1', '2', '3', '4', '5', '6', '7', '8'];
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k);
      const near = Math.min(p, 1 - p) * PER, half = PER * .5; const s = u < 0 ? (pull > .97 ? '角を作って、ためる' : '爪で引く') : u < Math.max(.4, near * .5) ? '放すと、角が2つに分かれる' : u < near * .5 + .6 ? (p === .5 ? '両方の端で、裏返って戻る' : '近い端で、裏返って戻る') : u < PER * 1.15 ? '角が通った所だけ、動き出す' : u < PER * 2.4 ? '角から先に、丸くなる' : '大きなゆれだけが残る';
      const g = c.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(20,7,3,.72)'); g.addColorStop(1, 'rgba(20,7,3,0)'); c.fillStyle = g; c.fillRect(0, 0, w, 64); say(c, nar, s, '#fbeed8');
      const bw = nar ? w - 20 : 460, bh = nar ? 84 : 62, x0 = nar ? 10 : (w - bw) / 2, y0 = h - bh - 10, lx = nar ? 0 : 92; c.fillStyle = 'rgba(246,234,210,.96)'; c.fillRect(x0, y0, bw, bh); c.fillStyle = '#3a1c10'; c.font = `700 12px ${FONT}`; c.textBaseline = 'top'; c.fillText('倍音の強さ', x0 + 10, y0 + 8);
      const a1 = 2 * AMP / (PI * PI * p * (1 - p)) * Math.sin(PI * p), base = y0 + bh - 20, mh = nar ? bh - 48 : 34, n = 8, step = (bw - 20 - lx) / n; c.textAlign = 'center'; for (let i = 0; i < n; i++){ const X = x0 + 10 + lx + step * (i + .5), miss = Math.abs(Math.sin((i + 1) * PI * p)) < 1e-6, v = Math.pow(clamp(amp[i] / a1), .5); c.fillStyle = miss ? '#b3371a' : '#3a1c10'; if (miss){ c.strokeStyle = '#b3371a'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - 4, base - 10); c.lineTo(X + 4, base - 2); c.moveTo(X + 4, base - 10); c.lineTo(X - 4, base - 2); c.stroke(); } else c.fillRect(X - step * .3, base - mh * v, step * .6, mh * v); c.font = `700 12px ${FONT}`; c.fillText(names[i], X, base + 4); } c.textAlign = 'left'; c.restore(); };
  }, { cam:[0, 9.0, 4.4], target:[0, 0, .62], fov:27.5, env:.42, sun:3, sunAt:[-5, 7, -5.5], shadow:6, orbit:false, fit:2.05, still:2.05, bg:'#4c2618', label:'暗い木の表板の上で、はじいた弦の角が2つに分かれて左右へ走る。動いている所だけが朱色', cls:'mx-s-string-tall' });
    st = MX.panel(el, [['p', 'はじく所', ['まん中', '3分の1', '端の近く'], 1]]); return off; },
  recipe:[['ゆれの速さ', '1往復 2.8秒。本物のギターの低い弦（1秒に約82回）なら、約230倍ゆっくり'], ['引く大きさ', '弦の長さの14%まで引く（目に見えるように大きくした値）。引く時間は約0.8秒'], ['形の計算', '倍音60個の足し算。n番目の強さは sin(nπp)÷n²、減り方は 0.1＋0.0022n²（高い倍音ほど早く消える）'], ['残像', '1周期の16分の1ごとに形を1本置き、1.1秒で約3分の1まで薄くする'], ['色', '木 #4c2618・止まった弦 #efe3c8・動いている所 #f03208']],
  reduce:'角が2つに分かれて走っている瞬間の、残像つきの1枚で止めます。',
  prompt:`弦を爪ではじいた直後の動きを、three.js の3Dのスローモーションで作ってください。真上に近い角度から、暗い赤茶の木の表板（#4c2618、木目は弦と平行、丸い響き穴と貝の輪飾り）を見下ろし、その上に骨の駒で支えた弦を1本、横いっぱいに張ります。
・弦の形は「弓なりにふくらむ」のではなく、三角から始まる。爪が弦を引いて三角の角を作り、0.2秒ためて放す。放した瞬間、角が2つに分かれて左右へ同じ速さで走り、端で裏返って戻る。形はいつも、まっすぐな線の組み合わせになる。
・計算：y(x,t) = Σ (2h ÷ (n²π²p(1−p)))・sin(nπp)・sin(nπx)・cos(nωt)・e^(−(0.1+0.0022n²)t) を n=1〜60 まで足す。p は、はじく所（0〜1）、h は引いた大きさ。1往復 2.8秒。高い倍音から先に減るので、角はだんだん丸くなる。
・弦の色は速さで決める。止まっている所は生成り #efe3c8、動いている所は朱 #f03208。角が通るまで、その先は止まったままに見えること。
・1周期の16分の1ごとに、その瞬間の形を細い線で残し、1〜2秒で消す。残像が平行四辺形の輪郭を作る。
・横に「倍音の強さ」を8本の棒で出す。はじく所を まん中・3分の1・端の近く から選べて、sin(nπp)=0 になる倍音（3分の1なら3と6）は×にする。
・左上の字幕は、角の位置から決める（引く／分かれる／端で裏返る／丸くなる）。約11秒で1周し、最後は爪が戻って次の1回を引く。スマホの幅では、弦をたてに置き、棒の図を下に並べる。`,
  code:`// 弦の形：倍音の足し算。p = はじく所（0〜1）、t = 放してからの秒
for (let i = 0; i < N; i++){ y[i] = v[i] = 0; }
for (let n = 1; n <= 60; n++){
  const a = 2 * h / (n * n * PI * PI * p * (1 - p)) * Math.sin(n * PI * p)
          * Math.exp(-(.1 + .0022 * n * n) * t);      // 高い倍音ほど早く消える
  for (let i = 0; i < N; i++){
    const s = Math.sin(n * PI * i / (N - 1));
    y[i] += a * s * Math.cos(n * w * t);
    v[i] -= a * s * n * w * Math.sin(n * w * t);      // 速さで色を決める
  }
}` });

/* ---------- 2. 振り子の列（3D・白い工房） ---------- 長さだけがちがう15個。1.2秒ごとの並び方が、流れる紙に残る */
items.push({ name:'振り子の列：波になり、分かれ、またそろう', en:'Pendulum Wave', h:460, wide:true, tags:['3D', '振り子', 'ずれ', '跡が残る'],
  desc:'長さが少しずつちがう15個の振り子を、同時に放します。その並び方を、<b>1.2秒ごとに下の紙へ写し取り、紙をゆっくり手前へ流しました</b>。まっすぐだった列に波が1つ、2つと増え、やがて2列に分かれ、30秒でまたまっすぐに戻ります。いまの形と、そこまでの道すじが1枚に並ぶので、時間とともに変わる数を見せる画面の参考になります。',
  init:(el) => { let st; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, N = 15, LP = 30, K0 = 25, SC = 6.6, Z0 = .52, DX = .54, LOW = .5, BR = nar ? .255 : .2, FL = 1.02, NR = 25, PZ = nar ? 14 : 9.4, x0 = -(N - 1) / 2 * DX, lenOf = (u) => 9.81 * (LP / (K0 + u) / TAU) ** 2 * SC, topOf = (u) => LOW + lenOf(u), xOf = (u) => -x0 - u * DX;
    S.sun.shadow.mapSize.set(1024, 1024); S.sun.shadow.radius = 3;
    if (nar){ S.cam.position.set(.8, 9.0, 11.6); S.cam.fov = clamp(2 * Math.atan(.385 * h / w) * 180 / PI, 40, 78); S.cam.updateProjectionMatrix(); S.controls.target.set(.05, 0, 4.9); }
    const bg = new T.Color('#cdd6d6'); S.scene.background = bg; S.scene.fog = new T.Fog(bg, 16, 34);
    const fl = S.add(new T.PlaneGeometry(80, 80), S.mat('#8d9ea1', .95)); fl.rotation.x = -PI / 2; fl.castShadow = false;
    const stops = ['#3d0f2c', '#ae1a35', '#ee5a28', '#f0a91c'].map(c => new T.Color(c)), colAt = (u) => { const s = u * 3, i = Math.min(2, Math.floor(s)); return stops[i].clone().lerp(stops[i + 1], s - i); };
    const steel = S.mat('#3b3a38', .45, .5), E1 = .95;
    // 流れる紙と、奥の巻き紙
    const pc = sprite(256, 256, 1, (c) => { c.fillStyle = '#f8f3e6'; c.fillRect(0, 0, 256, 256); const R = rng(5); for (let i = 0; i < 500; i++){ c.fillStyle = `rgba(130,100,50,${R() * .07})`; c.fillRect(R() * 256, R() * 256, 3 + R() * 9, 1); } }), pt = new T.CanvasTexture(pc); pt.colorSpace = T.SRGBColorSpace; pt.wrapS = pt.wrapT = T.RepeatWrapping; pt.repeat.set(4, 5); pt.anisotropy = 8;
    const PW = 8.5, pm = new T.MeshStandardMaterial({ map:pt, roughness:.95 }), paper = S.add(new T.PlaneGeometry(PW, PZ + 1.3), pm); paper.rotation.x = -PI / 2; paper.position.set(0, .02, (PZ - 1.3) / 2); paper.castShadow = false; const roll = S.cyl(.26, PW, S.mat('#efe7d3', .9), 40); roll.rotation.z = PI / 2; roll.position.set(0, .27, -1.35); for (const s of [-1, 1]){ const c = S.cyl(.1, .3, steel, 20); c.rotation.z = PI / 2; c.position.set(s * (PW / 2 + .12), .27, -1.35); }
    // 写し取った列：25枚。m 枚目は、いちばん長い振り子が m 回もどった時の並び
    const rowM = new T.MeshStandardMaterial({ vertexColors:true, roughness:.9, side:T.DoubleSide }), LS = 85, rows = [...Array(NR)].map((_, m) => { const pos = [], col = [], idx = [], mm = m > NR / 2 ? m - NR : m, zs = (u) => Z0 * Math.cos(TAU * u * mm / NR), ink = new T.Color('#a99b86'); for (let i = 0; i < LS; i++){ const u = i / (LS - 1) * (N - 1), d = .02, sl = -(zs(u + d) - zs(u - d)) / (2 * d * DX), q = 1 / Math.hypot(1, sl), wd = .017; for (const s of [-1, 1]){ pos.push(xOf(u) - s * sl * q * wd, 0, zs(u) + s * q * wd); col.push(ink.r, ink.g, ink.b); } if (i){ const a = i * 2; idx.push(a - 2, a - 1, a, a - 1, a + 1, a); } }
      for (let i = 0; i < N; i++){ const b = pos.length / 3, c = colAt(i / (N - 1)); pos.push(xOf(i), .006, zs(i)); col.push(c.r, c.g, c.b); for (let j = 0; j < 22; j++){ const a = j / 22 * TAU; pos.push(xOf(i) + Math.cos(a) * .15, .006, zs(i) + Math.sin(a) * .15); col.push(c.r, c.g, c.b); idx.push(b, b + 1 + (j + 1) % 22, b + 1 + j); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(idx); const o = S.add(g, rowM); o.castShadow = false; o.frustumCulled = false; o.position.y = .028; return o; });
    // 梁は曲がった1本の棒。糸の長さに合わせて高さを変えるので、玉はどれも同じ高さで休む
    const beam = tube(S, 60, .05, steel, 12); for (let i = 0; i < 60; i++){ const u = lerp(-E1, N - 1 + E1, i / 59); beam.put(i, xOf(u), topOf(u) + .05, 0); } beam.done();
    for (const s of [-E1, N - 1 + E1]) for (const z of [-1, 1]){ const a = new T.Vector3(xOf(s), topOf(s) + .05, 0), b = new T.Vector3(xOf(s) - Math.sign(s) * .05, 0, z * .75), d = b.clone().sub(a), l = d.length(), c = S.cyl(.035, l, steel, 14); c.position.copy(a).add(b).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); }
    const geo = new T.SphereGeometry(BR, 32, 22), P = [...Array(N)].map((_, i) => { const m = S.add(geo, new T.MeshPhysicalMaterial({ color:colAt(i / (N - 1)), roughness:.32, clearcoat:.8, clearcoatRoughness:.15 })); return { k:K0 + i, len:lenOf(i), m, top:topOf(i), x:xOf(i) }; });
    const lp = new Float32Array(N * 12), lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lp, 3)); const ln = new T.LineSegments(lg, new T.LineBasicMaterial({ color:0x55504a })); ln.frustumCulled = false; S.scene.add(ln);
    const CN = 281, cur = tube(S, CN, .028, S.mat('#26231f', .6), 6); cur.mesh.visible = false;
    const at = (len, k, t) => { const z = Z0 * Math.cos(TAU * k * t / LP); return [LOW + len - Math.sqrt(len * len - z * z), z]; };
    let f = 0;
    S.frame = (dt, t0) => { const t = mod(t0 + 4.6, LP); f = t / LP;
      P.forEach((p, i) => { const [y, z] = at(p.len, p.k, t), q = BR / p.len; p.m.position.set(p.x, y, z); for (const s of [0, 1]){ const o = (i * 2 + s) * 6; lp[o] = p.x + (s ? .13 : -.13); lp[o + 1] = p.top + .03; lp[o + 2] = 0; lp[o + 3] = p.x; lp[o + 4] = lerp(y, p.top, q); lp[o + 5] = lerp(z, 0, q); } }); lg.attributes.position.needsUpdate = true;
      rows.forEach((o, m) => { const z = mod(t - m * LP / NR, LP) * FL; o.visible = z < PZ + Z0; o.position.z = z; }); pt.offset.y = mod(t * FL * 5 / (PZ + 1.3), 1); roll.rotation.x = t * FL / .26;
      const on = st && st.c === 1; cur.mesh.visible = on; if (on){ for (let i = 0; i < CN; i++){ const u = i / (CN - 1) * (N - 1), [y, z] = at(lenOf(u), K0 + u, t); cur.put(i, xOf(u), y, z); } cur.done(1, 0, .001); } };
    const near = (a, d) => Math.abs(f - a) < d;
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); const waves = 14 * Math.min(f, 1 - f);
      const s = near(0, .014) || near(1, .014) ? '15個が、そろって動く' : near(.5, .022) ? '1つおきに、2列に分かれる' : near(1 / 3, .014) || near(2 / 3, .014) ? '2つおきに、3本の波が並ぶ' : near(.25, .011) || near(.75, .011) ? '3つおきに、4本の波が並ぶ' : f < .5 ? `ずれが広がり、波が${waves < 1.5 ? 1 : Math.round(waves)}つ` : `ずれが戻り、波が${waves < 1.5 ? 1 : Math.round(waves)}つ`;
      say(c, nar, s, '#26231f'); c.font = `700 12px ${FONT}`; c.fillStyle = '#4a443c'; c.fillText('となりとのずれ ' + Math.round(360 * (f > .5 ? 1 - f : f)) + '°', nar ? 14 : 24, nar ? 36 : 50); c.restore(); };
  }, { cam:[2.4, 7.0, 9.8], target:[.1, .5, 2.0], fov:33, env:.42, sun:2.9, sunColor:0xfff4e6, sunAt:[-.6, 12, .4], shadow:6.5, fit:1.95, still:3.2, bg:'#cdd6d6', label:'15個の色つきの玉が波の形にゆれ、その下の流れる紙に、これまでの並び方が点の列で残っていく', cls:'mx-s-string-pend' });
    st = MX.panel(el, [['c', '線', ['玉だけ見る', '玉をつなぐ線を出す'], 0]]); return off; },
  recipe:[['くり返し', '30秒で1周。いちばん長い振り子が25往復、となりは26往復…、いちばん短い物が39往復'], ['1往復の時間', '1.20秒〜0.77秒。本物の重さなら、長さ 約36cm〜15cm にあたる'], ['ゆれの幅', 'どの玉も手前と奥へ同じ幅（玉の直径の1.3倍ずつ）。玉どうしの間かくは直径の1.35倍'], ['紙に残る列', '1.2秒ごとに1列、30秒で25列。1列ごとに波が 14÷25＝0.56 個ずつ増え、半分をすぎると減る'], ['色', '床 #8d9ea1・紙 #f8f3e6・玉は長い順に 黒紫 #3d0f2c → 紅 #ae1a35 → 朱 #ee5a28 → 山吹 #f0a91c']],
  reduce:'波が3つほどに増えた瞬間の1枚で止めます。',
  prompt:`長さのちがう15個の振り子が波になる「振り子の列」と、その並び方が流れる紙に残っていく様子を、three.js で作ってください。
・場面：灰色がかった明るい工房。黒い鉄の梁に玉を左右に15個つるし、手前と奥へゆらす。玉は長い方から 黒紫 #3d0f2c → 紅 #ae1a35 → 朱 #ee5a28 → 山吹 #f0a91c。梁は糸の長さに合わせてゆるく曲げ、どの玉も同じ高さで休む。
・動き：i番目（0〜14）は30秒でちょうど (25+i) 往復する。前後の位置 z = 幅×cos(2π(25+i)t÷30)。全部を同じ幅だけ引いて、同時に放す。糸の長さは、1往復の時間の2乗に比例させる。
・紙：玉の下に生成りの長い紙 #f8f3e6 を敷き、奥の巻き紙から手前へゆっくり流す。1.2秒ごと（いちばん長い振り子が1往復するたび）に、そのときの玉の真下へ、玉と同じ色の丸を15個写す。丸は細い線でつなぐ。写した列は紙と一緒に手前へ流れる。
・写した列だけを順に見ると、まっすぐ → 波1つ → 波が増える → 2列 → 波が減る → まっすぐ、になる。30秒で最初と同じ絵に戻るので、つなぎ目がない。
・斜め上の少し横から見下ろす。スマホの幅では、列を画面の上、流れてくる紙を縦に長く見せる。
・左上に今の見え方を1行で出す。となりとのずれの角度から決める：0°＝そろう、180°＝2列、120°＝3本、90°＝4本。
・「玉をつなぐ線を出す」を押すと、玉のあいだも同じ式で計算した1本の線を重ねる。`,
  code:`const LOOP = 30, COUNT = 15, ROWS = 25, flow = 1.02;
balls.forEach((ball, i) => {
  const swings = 25 + i;                     // 30秒の往復の数。となりは1回だけ多い
  const len = 9.81 * (LOOP / swings / (2 * Math.PI)) ** 2 * scale;
  const z = width * Math.cos(2 * Math.PI * swings * t / LOOP);
  ball.position.set(i * gap, low + len - Math.sqrt(len * len - z * z), z);
});
// 紙に残る m 列目：写した時の並びのまま、紙と一緒に手前へ流れる
rows.forEach((row, m) => {
  const age = (t - m * LOOP / ROWS + LOOP) % LOOP;   // 写してからの秒数
  row.position.z = age * flow;                       // 丸の並びは width·cos(2π·i·m/25)
});` });

/* ---------- 3. 振り子が描く花（2D・緑の机と真ちゅう） ---------- 紙もペンもゆれる。線は、紙から見たペンの道すじ */
items.push({ name:'ハーモノグラフ：振り子が描く花の線', en:'Harmonograph', h:480, wide:true, tags:['2D', '振り子', '線が重なる', '減っていく'],
  desc:'3本の振り子のうち、2本がペンを、1本が紙をゆらす作図の機械です。まっさらな紙に、まず大きな花が1つ。<b>花が少しずつ回り、小さくなるので、線が交わって編み目の輪になります</b>。次にペンの色と、紙の振り子の長さだけを替えて（ペンの2本は同じまま）、まん中へもう1つの花を描き足します。描き終えた1枚は、持ち上げて見せてから替えます。花の回り方は1枚ごとに少し変わります。背景の飾りや、処理が進むあいだの見せ場に向いています。',
  init:(el) => { let st; const off = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, K = { cloth:'#1d4438', dark:'#12302a', brass:'#cfa455', brass2:'#7d5a22', paper:'#f4ecd9', ink:['#1c2e6b', '#a02a1c', '#0f5a4e', '#5a2354'] };
    const PH0 = nar ? Math.min(190, h * .34) : 0, U = nar ? Math.min(w * 1.08, (h - PH0) * .98) : h, cx = nar ? w / 2 : w * .325, cy = nar ? 34 + (h - PH0 - 34) * .46 : h * .5, ang = nar ? [PI / 4, PI * .75] : [-PI / 4, PI / 4], E1 = [Math.cos(ang[0]), Math.sin(ang[0])], E2 = [Math.cos(ang[1]), Math.sin(ang[1])], D = U * (nar ? .4 : .43), PR = U * .33;
    // 1枚に2つの花。f1 = ペンの速さ、f2 = 紙の速さ（半端が「花が回る」元）、A・C = ペンと紙のゆれ幅
    const SP = [[2, 3], [1, 2], [3, 4]], INK = [[0, 1], [2, 1], [3, 2]], TAU0 = .6, DUR = 7.2, RE = .9, HOLD = 2.6, SW = 1.2, DEC = .075, RN = rng(21);
    const layer = (i, big, d) => ({ f1:SP[i][0], f2:SP[i][1] + d, A:big ? .19 : .073, C:big ? .095 : .069, ph:big ? 0 : 1.2 }), dd = () => (.07 + .03 * RN()) * (RN() < .4 ? -1 : 1), sheetOf = (i) => [layer(i, 1, dd()), layer((i + 1) % 3, 0, dd())], petal = (f) => Math.round(f.f1 + f.f2);
    let fig = 0, FIG = sheetOf(0), ly = 0, tt = 0, mode = 0, wait = 0, last = null, seen = 0, n = 0, from = null;
    // いまの値：ペンの2方向 u・v、紙の x・y、紙の振り子の長さ（ペンを1とする）
    const at = (f, t) => { const k = Math.exp(-DEC * t) * U, a = TAU * t / TAU0, b = a * f.f2 / f.f1 + f.ph; return [f.A * k * Math.cos(a), f.A * k * Math.sin(a), f.C * k * Math.cos(-b), f.C * k * Math.sin(-b), (f.f1 / f.f2) ** 2]; }, xy = (u, v) => [u * E1[0] + v * E2[0], u * E1[1] + v * E2[1]];
    const state = () => { if (mode < 2) return at(FIG[ly], tt); const a = from, b = at(FIG[mode === 3 ? 1 : 0], 0), k = ease.inOutCubic(clamp(wait / (mode === 3 ? RE : SW - .1))); return a.map((v, i) => lerp(v, b[i], k)); };
    const PS = Math.ceil(PR * 2 * dpr), mk = () => { const c = document.createElement('canvas'); c.width = c.height = PS; const q = c.getContext('2d'); q.scale(dpr, dpr); q.beginPath(); q.arc(PR, PR, PR - .5, 0, TAU); q.fillStyle = K.paper; q.fill(); q.clip(); const R = rng(8); for (let i = 0; i < 900; i++){ q.fillStyle = R() < .5 ? 'rgba(120,90,40,.05)' : 'rgba(255,255,255,.3)'; q.fillRect(R() * PR * 2, R() * PR * 2, 1 + R() * 3, 1); } q.strokeStyle = 'rgba(120,90,40,.28)'; q.lineWidth = 1; q.beginPath(); q.arc(PR, PR, PR - 7, 0, TAU); q.stroke(); q.lineCap = q.lineJoin = 'round'; return { c, q }; };
    let cur = mk(), old = null;
    const draw = (f, a, b) => { const q = cur.q; let [x0, y0] = last || [null]; const m = Math.max(1, Math.round((b - a) * 260)); q.strokeStyle = K.ink[INK[n % 3][ly]]; for (let i = 1; i <= m; i++){ const e = at(f, lerp(a, b, i / m)), p = xy(e[0], e[1]), x = PR + p[0] - e[2], y = PR + p[1] - e[3]; if (x0 != null){ const v = Math.hypot(x - x0, y - y0) * m / (b - a) / U; q.globalAlpha = clamp(1.02 - v * .08, .7, .95); q.lineWidth = (nar ? .6 : .8) + (nar ? 1 : 1.4) * Math.exp(-v * .9); q.beginPath(); q.moveTo(x0, y0); q.lineTo(x, y); q.stroke(); } x0 = x; y0 = y; } last = [x0, y0]; };
    const PRE = .6; draw(FIG[0], 0, PRE); tt = PRE;     // 描きはじめの1筆だけ
    const next = () => { from = state(); old = cur; cur = mk(); last = null; mode = 2; wait = 0; n++; fig = st && st.f ? st.f - 1 : (fig + 1) % 3; FIG = sheetOf(fig); ly = 0; tt = 0; };
    S.sim = (dt) => { if (st && st.f !== seen){ seen = st.f; if (!seen || seen - 1 !== fig || ly || tt > 3) next(); }
      if (mode === 0){ const a = tt; tt += dt; draw(FIG[ly], a, Math.min(tt, DUR)); if (tt >= DUR){ if (!ly) from = state(); mode = ly ? 1 : 3; wait = 0; } return; }
      wait += dt; if (mode === 1){ tt += dt; if (wait > HOLD) next(); } else if (mode === 3 && wait > RE){ ly = 1; tt = 0; last = null; mode = 0; } else if (mode === 2 && wait > SW){ mode = 0; old = null; } };
    const cloth = sprite(w, h, dpr, (c) => { c.fillStyle = K.cloth; c.fillRect(0, 0, w, h); const R = rng(2); for (let i = 0; i < w * h / 26; i++){ c.fillStyle = R() < .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.07)'; c.fillRect(R() * w, R() * h, R() < .5 ? 3 : 1, 1.2); } const v = c.createRadialGradient(cx, cy, U * .2, cx, cy, U * (nar ? 1.1 : 1.5)); v.addColorStop(0, 'rgba(120,190,150,.22)'); v.addColorStop(1, 'rgba(0,20,16,.42)'); c.fillStyle = v; c.fillRect(0, 0, w, h); });
    const rod = (x0, y0, x1, y1, wd) => { g.lineCap = 'round'; g.strokeStyle = K.brass2; g.lineWidth = wd; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = K.brass; g.lineWidth = wd * .62; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(255,240,200,.75)'; g.lineWidth = wd * .16; g.beginPath(); g.moveTo(x0 - 1, y0 - 1); g.lineTo(x1 - 1, y1 - 1); g.stroke(); };
    const knob = (x, y, r) => { g.fillStyle = K.brass2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = K.brass; g.beginPath(); g.arc(x - r * .08, y - r * .1, r * .8, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,242,208,.85)'; g.beginPath(); g.arc(x - r * .3, y - r * .34, r * .22, 0, TAU); g.fill(); };
    const PB = nar ? { x:12, y:h - PH0 + 2, w:w - 24, h:PH0 - 14 } : { x:w * .63, y:h * .2, w:w * .34, h:h * .6 };
    S.frame = () => { const now = state(), f = FIG[mode === 3 && wait > RE / 2 ? 1 : ly], ink = INK[n % 3][mode === 3 && wait > RE / 2 ? 1 : ly], P = [...xy(now[0], now[1]), now[0], now[1]], Q = [now[2], now[3]], lift = mode === 0 ? 0 : mode === 1 ? sm(0, .5, wait) : mode === 3 ? Math.sin(PI * clamp(wait / RE)) : 1 - sm(SW - .35, SW, wait); g.drawImage(cloth, 0, 0, w, h);
      // 紙（紙をゆらす台ごと、小さく回る）
      const big = Math.min(1.4, h * .455 / PR, w * .47 / PR), rise = mode === 1 ? ease.inOutCubic(inv(.4, 1.3, wait)) : 0;
      const sheet = (s, x, y, r, e = 0) => { g.save(); g.translate(lerp(x, nar ? w / 2 : cx, e), lerp(y, nar ? cy : h * .51, e)); g.rotate(r); g.scale(lerp(1, big, e), lerp(1, big, e)); g.fillStyle = 'rgba(4,22,18,.34)'; g.beginPath(); g.arc(5 + e * 9, 8 + e * 16, PR + 1, 0, TAU); g.fill(); g.drawImage(s.c, -PR, -PR, PR * 2, PR * 2); g.restore(); };
      const px = cx + Q[0], py = cy + Q[1]; if (mode === 2){ const b = ease.outCubic(inv(.35, SW - .1, wait)); g.fillStyle = K.dark; g.beginPath(); g.arc(px, py, PR * .9, 0, TAU); g.fill(); if (b > 0) sheet(cur, px, py - (1 - b) * U * 1.3, (1 - b) * .4); } else if (!rise) sheet(cur, px, py, 0); else { g.fillStyle = K.dark; g.beginPath(); g.arc(px, py, PR * .9, 0, TAU); g.fill(); }
      // 腕：柱からペンへ。柱の先は溝にそって動き、腕の長さがいつも D になる所に来る（v は、溝と直角の向きのずれ）
      const X = cx + P[0], Y = cy + P[1], post = (E, u, v) => { const r = u + Math.sqrt(D * D - v * v); return [cx + E[0] * r, cy + E[1] * r]; }, A = post(E1, P[2], P[3]), B = post(E2, P[3], P[2]), up = 5 + lift * 12;
      g.globalAlpha = .3; g.strokeStyle = '#04160f'; g.lineWidth = 6; g.lineCap = 'round'; for (const p of [A, B]){ g.beginPath(); g.moveTo(X + up * .7, Y + up); g.lineTo(p[0] + 7, p[1] + 10); g.stroke(); } g.globalAlpha = 1;
      for (const [E, p] of [[E1, A], [E2, B]]){ g.save(); g.translate(cx + E[0] * D, cy + E[1] * D); g.rotate(Math.atan2(E[1], E[0])); g.fillStyle = '#0a211c'; const L = U * .2; g.beginPath(); g.roundRect(-L - 9, -7, L * 2 + 18, 14, 7); g.fill(); g.restore(); }
      rod(X, Y, A[0], A[1], 7); rod(X, Y, B[0], B[1], 7); knob(A[0], A[1], nar ? 9 : 13); knob(B[0], B[1], nar ? 9 : 13); knob(X, Y, 9 + lift * 1.5); g.fillStyle = K.ink[ink]; g.beginPath(); g.arc(X, Y, 3, 0, TAU); g.fill();
      if (rise) sheet(cur, px, py, 0, rise); else if (mode === 2){ const a = ease.inCubic(inv(0, .7, wait)); if (a < 1){ g.save(); g.translate(-a * w * .95, a * U * .12); sheet(old, px, py, -a * .5, 1); g.restore(); } }
      // 机の下：同じ3本の振り子を横から見た図
      const tw = PB.w / 3, L = PB.h - (nar ? 70 : 82), y0 = PB.y + (nar ? 8 : 14); g.fillStyle = K.dark; g.beginPath(); g.roundRect(PB.x, PB.y - 6, PB.w, PB.h + 6, 6); g.fill(); rod(PB.x + 6, y0, PB.x + PB.w - 6, y0, 6);
      // 糸の長さは、いま回している速さから計算する：速さの2乗に反比例
      const kk = 1 / (.19 * U), an = [P[2] * kk, P[3] * kk, Q[0] * kk * 1.8]; [['ペン', 1], ['ペン', 1], ['紙', Math.round(f.f2) / f.f1]].forEach(([lb, sp], i) => { const x = PB.x + tw * (i + .5), a = an[i] * (nar ? .17 : .2), l = L * (i === 2 ? now[4] : 1), bx = x + Math.sin(a) * l, by = y0 + Math.cos(a) * l * .93, dz = i === 2 ? Q[1] * kk * l * .06 : 0; g.strokeStyle = '#d9d3bf'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y0); g.lineTo(bx, by + dz); g.stroke(); const r = nar ? 11 : 22 + dz * .16; g.fillStyle = K.brass2; g.beginPath(); g.roundRect(bx - r, by + dz - r * .7, r * 2, r * 1.5, 4); g.fill(); g.fillStyle = K.brass; g.beginPath(); g.roundRect(bx - r, by + dz - r * .7, r * 1.55, r * 1.5, 4); g.fill(); g.fillStyle = 'rgba(255,242,208,.7)'; g.fillRect(bx - r * .7, by + dz - r * .6, r * .22, r * 1.3); g.fillStyle = '#f1e8cf'; g.font = `700 12px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if (nar) g.fillText(lb, x, PB.y + PB.h - 38); g.fillText(`${nar ? '' : lb + '　'}速さ ${+sp.toFixed(2)}倍`, x, PB.y + PB.h - (nar ? 23 : 30)); g.fillStyle = '#e2c98a'; g.fillText(`長さ ${Math.round(100 / sp / sp)}%`, x, PB.y + PB.h - (nar ? 7 : 12)); });
      const laps = tt / (f.f1 * TAU0), s = mode === 2 ? '紙を替える' : mode === 3 ? 'ペンを上げ、色を替える' : mode === 1 ? `外は${petal(FIG[0])}枚、中は${petal(FIG[1])}枚の花` : laps < 1.05 ? (ly ? '2色目で、中の花を描く' : '白い紙に、最初の花を描く') : ly ? '2つ目の花も、回って重なる' : '花が回り、編み目の輪になる'; g.textAlign = 'left'; say(g, nar, s, '#f6eed6'); };
  }, { bg:'#1d4438', still:15.4, label:'緑の机の上で、真ちゅうの腕につながったペンが、ゆれる丸い紙に花の形の線を重ねて描く', cls:'mx-s-string-harm' });
    st = MX.panel(el, [['f', '花びらの数', ['おまかせ', '5枚', '3枚', '7枚'], 0]]); return off; },
  recipe:[['速さの比', '5枚＝ペン2：紙3、3枚＝1：2、7枚＝3：4。紙は逆まわり。2つの数を足すと花びらの数になる'], ['振り子の長さ', '速さの2乗に反比例。ペンの2本は、いつも同じ長さと速さ（100%・1倍）。紙は、5枚で 1.5倍・44%、3枚で 2倍・25%、7枚で 約1.33倍・56%'], ['1枚の時間', '外の花 7.2秒 → 色と長さを替える 0.9秒 → 中の花 7.2秒 → 見せる 2.6秒 → 紙を替える 1.2秒'], ['花の回り方', '紙の速さに 0.07〜0.1 の半端を足すか引く。1つの花を描く間に、花びら約1枚ぶん回る'], ['減り方', 'e の −0.075t 乗。7.2秒で約58%になり、止まる前にペンを上げる'], ['線', '太さ 0.7〜2.2px。遅い所ほど太く濃い。4色のインクを1枚ごとに替える'], ['色', '布 #1d4438・真ちゅう #cfa455・紙 #f4ecd9・インク #1c2e6b／#a02a1c／#0f5a4e／#5a2354']],
  reduce:'線が十分に重なった、描いている途中の1枚で止めます。',
  prompt:`振り子の力だけで模様を描く機械「ハーモノグラフ」を、Canvas 2D で真上から見た絵として作ってください。
・場面：深い緑の布 #1d4438 を張った机。まん中に生成りの丸い紙 #f4ecd9。右上と右下の柱から真ちゅう #cfa455 の腕が2本のび、直角に交わる所にペンが付く。横に、机の下の3本の振り子を横から見た図を並べる。
・動き：2本の腕はそれぞれ振り子につながり、ペンを直角の2方向へゆらす。紙の台は3本目の振り子で小さく円をえがく。紙に残る線は「ペンの位置 − 紙の位置」で計算し、紙と一緒に動く別の Canvas に描き足す。
  ペン = A·(cos, sin)(2πf1·t/T)·k、紙 = C·(cos, sin)(−2πf2·t/T)·k、k = e^(−0.075t)、T = 0.6秒×f1（ペンの振り子は、いつも0.6秒で1往復）。
・f1：f2 を 2：3（花びら5枚）、1：2（3枚）、3：4（7枚）から選ぶ。足した数が花びらの数になる。f2 には ±0.07〜0.1 の半端を足す。この半端で花が少しずつ回り、線が交わって編み目になる。半端は1枚ごとに選び直す。
・1枚に2つの花を描く。外の花は A＝紙の半径の58%、C＝29% で、まん中に穴があく。7.2秒描いたらペンを上げ、0.9秒で色と f1：f2 を替えて、振り子を引き直す。中の花は A＝22%、C＝21% で、穴の中へ7.2秒描く。
・横の図の振り子の長さは、速さの2乗に反比例させる。ペンの2本はいつも「速さ 1倍・長さ 100%」。紙は (f1÷f2)² 倍の長さで、2：3 なら「1.5倍・44%」、1：2 なら「2倍・25%」、3：4 なら「1.33倍・56%」と出す。花を替える時は、紙のおもりだけを上下にすべらせる。
・線は速い所ほど細く薄く、遅い所ほど太く濃く（0.7〜2.2px）。インクは紺・赤茶・青緑・紫を1枚ごとに替える。
・白紙から描きはじめる。2つの花がそろったら、紙を手前へ1.4倍に持ち上げて約2秒見せ、左へ流して、新しい紙を上からすべり込ませる。
・左上の字幕は、描いている花と、何周したかから決める。スマホの幅では、紙を上、腕を下向き、振り子の図をいちばん下に置く。`,
  code:`const f1 = 2, f2 = 3 + .08;                    // 半端の .08 が、花を少しずつ回す
const w = 2 * Math.PI / (.6 * f1);             // ペンの振り子は、いつも0.6秒で1往復
const k = Math.exp(-.075 * t);                 // ゆれは、だんだん小さくなる
const paperLength = penLength * (f1 / f2) ** 2; // 紙はペンの約1.5倍速いので、長さは約44%
const pen   = [A * k * Math.cos(f1 * w * t), A * k * Math.sin(f1 * w * t)];
const paper = [C * k * Math.cos(-f2 * w * t), C * k * Math.sin(-f2 * w * t)]; // 逆まわり
// 紙の上に残るのは、紙から見たペンの位置。2+3 で花びら5枚
ink.lineTo(cx + pen[0] - paper[0], cy + pen[1] - paper[1]);
// 画面には、紙の Canvas を paper の分だけずらして貼る
screen.drawImage(inkCanvas, paper[0], paper[1]);` });

/* ---------- 4. 階段を下りるばね（2D・2色刷り） ---------- 両はしの位置と、輪の数の移り変わりから、1本のらせんを毎コマ引く */
items.push({ name:'階段を下りるばね：輪が上から下へ流れる', en:'Slinky on Stairs', h:440, wide:true, tags:['2D', '2色刷り', 'ばね', '連なる'],
  desc:'おもちゃのばねが階段を下ります。押す力はもういりません。<b>先の輪が次の段に着くと、残りの輪が弧の中を流れて移り、最後の輪が勢いで跳ね上がって、次の先頭になります</b>。40巻きがいまどこにあるかを、下の帯に出しました。「片方が減った分だけ、もう片方が増える」動きは、荷物やデータの引っこしを見せる場面に合います。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, N = 40, R = nar ? w * .15 : h * .158, RUN = R * 2.75, RISE = R * 1.42, HS = R * .98, DX = R * .16, DY = -R * .34, T = 1.8, K = { paper:'#f4eddd', o:'#ff5a3c', b:'#22439a' };
    const LAND = .5, OFF = .74, SPAN = 1 + LAND - OFF, QM = (1 - OFF) / SPAN;
    // 飛んでいる端の道：前の段 → いまの段の真上 → 次の段。(0,0) はいまの段の面
    const her = (a, va, b, vb, u) => { const u2 = u * u, u3 = u2 * u; return [0, 1].map(i => (2 * u3 - 3 * u2 + 1) * a[i] + (u3 - 2 * u2 + u) * va[i] + (3 * u2 - 2 * u3) * b[i] + (u3 - u2) * vb[i]); };
    const P0 = [-RUN, -RISE], PM = [-R * .1, -HS - R * 1.3], P1 = [RUN, RISE], VM = [R * 3.1, -R * .25];
    const fly = (q) => q < QM ? her(P0, [0, -R * 2.6], PM, VM.map(v => v * QM / (1 - QM) * 1.2), q / QM) : her(PM, VM, P1, [R * .2, R * 5.4], (q - QM) / (1 - QM));
    const dirA = (q) => PI / 2 + TAU * (q < QM ? .5 * ease.inOutSine(q / QM) : .5 + .5 * ease.inOutSine((q - QM) / (1 - QM)));
    const up = -PI / 2;
    const state = (p) => { // p：0〜1。いまの段に積もっている輪 n0、次の段の輪 n1、飛んでいる端
      const n0 = p < OFF ? N * .78 * (1 - ease.inOutSine(inv(.02, OFF, p))) : 0, n1 = N * .78 * ease.inOutSine(inv(LAND, 1.02, p)); return { n0, n1, air:N - n0 - n1 }; };
    const curve = (p) => { const s = state(p), k = R * (.35 + 2.15 * Math.pow(s.air / N, .9)); let a, b, tb;
      if (p < LAND){ a = [0, -HS * s.n0 / N]; const q = (p + 1 - OFF) / SPAN; b = fly(q); tb = dirA(q); }
      else if (p < OFF){ a = [0, -HS * s.n0 / N]; b = [RUN, RISE - HS * s.n1 / N]; tb = PI / 2; }
      else { a = [RUN, RISE - HS * s.n1 / N]; const q = (p - OFF) / SPAN, f = fly(q); b = [f[0] + RUN, f[1] + RISE]; tb = dirA(q); }
      return { ...s, a, c1:[a[0], a[1] - k], c2:[b[0] - Math.cos(tb) * k, b[1] - Math.sin(tb) * k], b }; };
    const bez = (c, u) => { const v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u, x = A * c.a[0] + B * c.c1[0] + C * c.c2[0] + D * c.b[0], y = A * c.a[1] + B * c.c1[1] + C * c.c2[1] + D * c.b[1], tx = 3 * (v * v * (c.c1[0] - c.a[0]) + 2 * v * u * (c.c2[0] - c.c1[0]) + u * u * (c.b[0] - c.c2[0])), ty = 3 * (v * v * (c.c1[1] - c.a[1]) + 2 * v * u * (c.c2[1] - c.c1[1]) + u * u * (c.b[1] - c.c2[1])), l = Math.hypot(tx, ty) || 1; return [x, y, tx / l, ty / l]; };
    // 階段：(RUN, RISE) だけずらすと同じ絵になるので、1枚を使い回す
    const hx = nar ? w * .49 : w * .47, hy = h * (nar ? .56 : .56), pad = RUN + 4, SW = w + pad * 2, SH = h + (RISE + 4) * 2;
    const dots = (c, x0, y0, x1, y1, f, col, st) => { c.fillStyle = col; const a = .6, ca = Math.cos(a), sa = Math.sin(a), L = Math.hypot(x1 - x0, y1 - y0); for (let i = -L / st; i < L / st; i++) for (let j = -L / st; j < L / st; j++){ const x = (x0 + x1) / 2 + (i * ca - j * sa) * st, y = (y0 + y1) / 2 + (i * sa + j * ca) * st; if (x < x0 - st || x > x1 + st || y < y0 - st || y > y1 + st) continue; const r = f(x, y) * st * .72; if (r > .25){ c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } } };
    const steps = sprite(SW, SH, dpr, (c) => { c.globalCompositeOperation = 'multiply'; const WD = 5.2;
      for (let k = -9; k < 12; k++){ const x = pad + hx - RUN * .5 + k * RUN, y = RISE + 4 + hy + k * RISE; if (x > SW + RUN || x < -RUN * 2 || y > SH + 200) continue; const ox = DX * WD, oy = DY * WD, fx = -DX * 1.7, fy = -DY * 1.7;
        const q = (a) => { c.beginPath(); a.forEach(([X, Y], i) => i ? c.lineTo(X, Y) : c.moveTo(X, Y)); c.closePath(); };
        q([[x + fx, y + fy], [x + RUN + fx, y + fy], [x + RUN + ox, y + oy], [x + ox, y + oy]]); c.fillStyle = 'rgba(255,90,60,.3)'; c.fill();                         // 踏む面
        q([[x + RUN + fx, y + fy], [x + RUN + ox, y + oy], [x + RUN + ox, y + oy + RISE], [x + RUN + fx, y + fy + RISE]]); c.fillStyle = K.o; c.fill();                 // 立ち上がり
        c.save(); q([[x + RUN + fx, y + fy], [x + RUN + ox, y + oy], [x + RUN + ox, y + oy + RISE], [x + RUN + fx, y + fy + RISE]]); c.clip(); dots(c, x + RUN + fx, y + oy, x + RUN + ox, y + fy + RISE, (X, Y) => .1 + .5 * clamp((Y - y - oy) / (RISE - oy)), K.b, nar ? 4.4 : 5.4); c.restore();
      }
      c.beginPath(); c.moveTo(-9, SH + 9); for (let k = -9; k < 12; k++){ const x = pad + hx - RUN * .5 + k * RUN - DX * 1.7, y = RISE + 4 + hy + k * RISE - DY * 1.7; c.lineTo(x, y); c.lineTo(x + RUN, y); } c.lineTo(SW + RUN * 9, SH * 9); c.lineTo(-9, SH * 9); c.fillStyle = K.o; c.fill();       // 手前の面は1つながり
    });
    const paper = sprite(w, h, dpr, (c) => { c.fillStyle = K.paper; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'multiply'; const X = nar ? w * .74 : w * .845, Y = h * (nar ? .2 : .3), Q = nar ? w * .11 : h * .13; dots(c, X - Q, Y - Q, X + Q, Y + Q, (x, y) => Math.hypot(x - X, y - Y) > Q ? 0 : .16 + .24 * clamp((y - Y + Q) / (2 * Q)), K.b, nar ? 5 : 6.5); });
    const grain = sprite(w, h, dpr, (c) => { const R0 = rng(6); for (let i = 0; i < w * h / 34; i++){ c.fillStyle = `rgba(244,237,221,${.25 + R0() * .55})`; c.fillRect(R0() * w, R0() * h, .6 + R0() * 1.3, .6 + R0() * 1.1); } });
    let lastP = 0;
    S.frame = (dt, t) => {
      const p = mod(t / T + .1, 1), c = curve(p), ox = hx - p * RUN, oy = hy - p * RISE; g.drawImage(paper, 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.drawImage(steps, -pad - p * RUN, -RISE - 4 - p * RISE, SW, SH);
      // 影：着いている束の下は濃く、飛んでくる端の下はだんだん濃くなる
      const shade = (x, y, k, a) => { g.globalAlpha = a; g.fillStyle = K.b; g.beginPath(); g.ellipse(ox + x + R * .18, oy + y + 2, R * k, R * k * .36, 0, 0, TAU); g.fill(); g.globalAlpha = 1; };
      if (p < OFF) shade(0, 0, 1.12, .34); if (p > LAND) shade(RUN, RISE, 1.12, .34); else { const d = clamp(1 - (RISE - c.b[1]) / (R * 4.6)); shade(lerp(c.b[0], RUN, .6), RISE, 1.5 - .38 * d, .3 * d * d * sm(-.2 * RUN, .7 * RUN, c.b[0])); }
      // らせん1本：下の束 → 弧 → 上の束。奥の半分は朱、手前の半分は青
      const PT = 16, back = new Path2D(), front = new Path2D(); let bOn = false, fOn = false; const nS = p < OFF ? c.n0 : c.n1, nE = p < OFF ? c.n1 : 0, base = p < OFF ? [0, 0] : [RUN, RISE], spin = 0;
      // 着いて重なっている輪は、3本に1本だけ線を引き、うすい面を敷いて、重なりが見えるようにする
      const pile = (x, y, m) => { if (m < .5) return; const X = ox + x, Y = oy + y - 2, H = HS * m / N, ry = Math.abs(DY); g.fillStyle = 'rgba(34,67,154,.2)'; g.beginPath(); g.ellipse(X, Y, R, ry, 0, 0, PI); g.ellipse(X, Y - H, R, ry, 0, PI, TAU); g.fill(); for (let j = 0; j <= m; j += 3){ const yy = Y - HS * j / N; g.strokeStyle = j % 2 ? K.o : K.b; g.lineWidth = nar ? 1.3 : 1.8; g.beginPath(); g.ellipse(X, yy, R, ry, 0, 0, PI); g.stroke(); } g.strokeStyle = K.o; g.beginPath(); g.ellipse(X, Y - H, R, ry, 0, PI, TAU); g.stroke(); };
      if (p < OFF){ pile(0, 0, c.n0); pile(RUN, RISE, c.n1); } else pile(RUN, RISE, c.n1);
      for (let i = 0; i <= N * PT; i++){ const n = i / PT, a = n * TAU + spin; let x, y, tx, ty; if (n < nS - .5 || n > N - nE + .5){ bOn = fOn = false; continue; } if (n < nS){ x = base[0]; y = base[1] - HS * n / N; tx = 0; ty = -1; } else if (n > N - nE){ x = RUN; y = RISE - HS * (N - n) / N; tx = 0; ty = 1; } else { const u = (n - nS) / Math.max(.001, c.air); [x, y, tx, ty] = bez(c, u); }
        const ca = Math.cos(a) * R, sa = Math.sin(a) * R, X = ox + x - ty * ca + sa / R * DX, Y = oy + y + tx * ca + sa / R * DY - 2; if (sa >= 0){ if (bOn) back.lineTo(X, Y); else back.moveTo(X, Y); bOn = true; if (fOn){ front.lineTo(X, Y); fOn = false; } } else { if (fOn) front.lineTo(X, Y); else front.moveTo(X, Y); fOn = true; if (bOn){ back.lineTo(X, Y); bOn = false; } } }
      g.lineCap = 'butt'; g.lineJoin = 'bevel'; g.strokeStyle = K.o; g.lineWidth = nar ? 1.5 : 2; g.stroke(back); g.save(); g.translate(1.6, -1); g.strokeStyle = K.b; g.lineWidth = nar ? 1.8 : 2.5; g.stroke(front); g.restore();
      g.globalCompositeOperation = 'source-over'; g.drawImage(grain, 0, 0, w, h);
      // 輪40本の居場所
      const bw = nar ? w - 40 : 330, x0 = nar ? 20 : 118, y0 = h - (nar ? 34 : 44), st = bw / N, up0 = p < OFF ? c.n0 : 0, dn = p < OFF ? c.n1 : c.n1; g.fillStyle = K.paper; g.fillRect(x0 - 12, y0 - (nar ? 52 : 60), bw + 24, nar ? 80 : 94); for (let i = 0; i < N; i++){ const z = i < up0 ? 0 : i >= N - dn ? 2 : 1; g.fillStyle = z === 1 ? K.o : K.b; const H = z === 1 ? 10 : 18; g.fillRect(x0 + i * st, y0 + 18 - H, st * .62, H); }
      g.font = `700 12px ${FONT}`; g.fillStyle = '#16295f'; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillText(`上の段 ${Math.round(up0)}`, x0, y0 - 8); g.textAlign = 'center'; g.fillStyle = '#b52a12'; g.fillText(`動く輪 ${N - Math.round(up0) - Math.round(dn)}`, x0 + bw / 2, y0 - 8); g.textAlign = 'right'; g.fillStyle = '#16295f'; g.fillText(`下の段 ${Math.round(dn)}`, x0 + bw, y0 - 8);
      say(g, nar, p < LAND - .1 ? '先の輪が、次の段へ' : p < OFF ? '残りの輪が、弧の中を流れる' : '最後の輪が、跳ね上がる', '#16295f', x0, y0 - (nar ? 44 : 50)); };
  }, { bg:'#f4eddd', still:.95, label:'2色刷りの絵。らせんのばねが弓なりに曲がり、階段の上の段から下の段へ輪を移していく', cls:'mx-s-string-slink' }),
  recipe:[['時間', '1段 1.8秒（本物は約0.5秒なので、約3.6倍ゆっくり）。先の輪が着く：0.9秒、最後の輪が離れる：1.33秒'], ['大きさ', '輪の半径を1として、段の奥行き 2.75・高さ 1.42、40巻きが縮んだ高さ 約1'], ['輪の数', '上の段 31 → 0、空中は最大で34、下の段 0 → 31。足すといつも40'], ['弧', '両はしの向きと、空中の輪の数で決まる曲線。輪が多いほど大きくふくらむ'], ['色', '紙 #f4eddd・朱 #ff5a3c・青 #22439a の2色。重なった所は掛け合わせで濃くなる']],
  reduce:'弧が2つの段にかかった、いちばん大きな形の1枚で止めます。',
  prompt:`ばねのおもちゃが階段を1段ずつ下りつづける動きを、Canvas 2D で作ってください。見た目は2色刷りの印刷物：生成りの紙 #f4eddd に、朱 #ff5a3c と青 #22439a だけを重ね塗り（multiply）で刷り、青の版を1〜2pxずらし、紙の粒をちらす。階段は少し上から見た斜めの絵で、段の面はうすい朱、立ち上がりには青い網点を重ねる。
・ばねは40巻きのらせんを1本の線で引く。奥の半分は朱、手前の半分は青にすると、輪の立体感が出る。
・1段は1.8秒。順番：①先の輪が弧をえがいて次の段へ飛ぶ（0〜0.9秒）②着いたら、上の段に積もった輪が1つずつほどけ、弧の中を流れて下の段に積もる ③上の段の最後の輪が離れ（1.33秒）、勢いで大きく跳ね上がる ④その輪が、止まらずに次の先頭になって飛ぶ。
・形の決め方：毎コマ「上の段の数・空中の数・下の段の数」を決める（合計はいつも40）。上の束の上はしと、下の束の上はし（または飛んでいる端）を、出口の向きに沿った3次ベジェ曲線で結び、空中の輪をその線に直角に並べる。空中の輪が多いほど弧を大きくする。
・飛ぶ端は、1回の飛びで1回転する。前の段から上へ離れ、いまの段の真上を通り、次の段へ上から着く。
・画面は、ばねを追って一定の速さで斜めに動かし、階段は1段分ずらした同じ絵を使い回す。つなぎ目を見せない。
・下に、40本の短い棒で「上の段・動く輪・下の段」の数を出し、輪と同じ計算で動かす。`,
  code:`const onUpper = p < .74 ? 31 * (1 - ease(p / .74)) : 0;        // 上の段の束
const onLower = 31 * ease(clamp((p - .5) / .52));             // 先の輪が着いてから増える
const inAir = 40 - onUpper - onLower;                         // 合計はいつも40
const k = R * (.35 + 2.15 * (inAir / 40) ** .9);              // 弧のふくらみ
const arch = [a, add(a, UP, k), sub(b, endDir, k), b];        // 束の上はし a → 端 b
for (let i = 0; i <= 40 * 22; i++){                           // らせんは1本の線
  const n = i / 22, turn = n * 2 * Math.PI, at = coilCenter(n);  // 束の中か、弧の上
  (Math.sin(turn) >= 0 ? back : front).lineTo(...ringPoint(at, turn));
}` });

/* ---------- 5. 鎖の噴水（3D・土壁と真ちゅう） ---------- 1単位 = 10cm。鎖の1粒ずつを、弧の長さで並べて流す */
items.push({ name:'鎖の噴水：引かれた鎖が、ふちより高く跳ぶ', en:'Chain Fountain', h:460, wide:true, tags:['3D', '鎖', '流れる形', 'なめらか'],
  desc:'コップに入れた玉の鎖を外へたらすと、鎖は自分の重さで流れ出し、<b>ふちをこえるのではなく、空中へ弧をえがいて跳び上がります</b>。10個に1つの赤い玉を目で追うと、玉はどんどん入れ替わるのに、弧の形はほとんどその場に残るのが分かります。台を高くするほど弧も高くなり、その高さは落ちる距離の約14%です。「中身は入れ替わるのに、形は保たれる」動きは、流れつづけるデータや列の見せ方に使えます。',
  init:(el) => { let st; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, SP = .165, BR = .056, RIM = 1.32, PILE = .72, SLOW = 24, MK = 10, NMAX = 330, HEAP = 250, YB = -2.6;
    S.sun.shadow.mapSize.set(512, 512); S.sun.shadow.radius = 1.5; if (nar){ S.cam.position.set(.5, 2.0, 12.4); S.cam.lookAt(.5, 2.2, 0); S.cam.fov = 33 * Math.max(1, 300 / w); S.cam.updateProjectionMatrix(); }
    const wallC = sprite(512, 512, 1, (c) => { c.fillStyle = '#d79c86'; c.fillRect(0, 0, 512, 512); const R = rng(9); for (let i = 0; i < 5200; i++){ c.fillStyle = R() < .5 ? `rgba(255,226,206,${R() * .05})` : `rgba(120,56,38,${R() * .045})`; const r = 2 + R() * 12, x = R() * 512, y = R() * 512, a = .1 + R() * .5; for (const X of [x - 512, x, x + 512]) for (const Y of [y - 512, y, y + 512]){ if (X < -14 || X > 526 || Y < -14 || Y > 526) continue; c.beginPath(); c.ellipse(X, Y, r, r * .28, a, 0, TAU); c.fill(); } } });
    const wt = new T.CanvasTexture(wallC); wt.colorSpace = T.SRGBColorSpace; wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(6, 4); const wall = S.add(new T.PlaneGeometry(48, 32), new T.MeshStandardMaterial({ map:wt, roughness:.95 })); wall.position.set(0, 0, -1.15); wall.castShadow = false;
    // 壁の物差し：台が上がると、下へ流れる
    const RL = sprite(150, 3000, 1, (c) => { c.fillStyle = '#6d2f1f'; c.font = `900 44px ${FONT}`; c.textBaseline = 'middle'; for (let i = 0; i <= 60; i++){ const y = 3000 - i * 50; c.fillRect(0, y - 2, i % 10 ? (i % 2 ? 16 : 28) : 54, 4); if (i % 10 === 0 && i) c.fillText((i / 20).toFixed(1), 64, y); } });
    const rt = new T.CanvasTexture(RL); rt.colorSpace = T.SRGBColorSpace; const RX = nar ? 1.4 : 2.35, rul = S.add(new T.PlaneGeometry(1.5, 30), new T.MeshStandardMaterial({ map:rt, transparent:true, roughness:.95 })); rul.castShadow = false;
    // 物差しは、画面の上下の端と見出しの下で、すうっと消える
    { const v0 = new T.Vector3(), yAt = (py) => { v0.set(.4, 1 - 2 * py / h, .5).unproject(S.cam).sub(S.cam.position); return S.cam.position.y + v0.y * (-1.13 - S.cam.position.z) / v0.z; }; S.cam.updateMatrixWorld(); const yt = yAt(nar ? 102 : 8), yb = yAt(h - 6); rul.material.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vWY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWY = (modelMatrix * vec4(position, 1.)).y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWY;').replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.a *= smoothstep(${yb.toFixed(3)}, ${(yb + .75).toFixed(3)}, vWY) * (1. - smoothstep(${(yt - .75).toFixed(3)}, ${yt.toFixed(3)}, vWY));`); }; }
    const railM = S.mat('#3c2a26', .5, .4), rails = S.group(), slots = new T.InstancedMesh(new T.BoxGeometry(.07, .22, .02), S.mat('#120a08', .9), 160), M = new T.Matrix4(); for (const s of [0, 1]){ const r = S.box3(.24, 40, .1, railM, .03, rails); r.position.set(s ? .35 : -1.85, 0, -1.08); } for (let i = 0; i < 160; i++) slots.setMatrixAt(i, M.makeTranslation(i % 2 ? .35 : -1.85, (i >> 1) * .5 - 20, -1.02)); rails.add(slots);
    // 台：厚い板と受け金具
    const sh = S.box3(3.5, .2, 2.0, S.mat('#5b3626', .6), .05); sh.position.set(-.85, -.1, -.1); for (const x of [-1.85, .35]){ const b = S.box3(.1, .7, .1, railM, .02); b.position.set(x, -.52, -.95); const c = S.box3(.08, .1, 1.3, railM, .02); c.position.set(x, -.3, -.42); c.rotation.x = -.36; }
    // ガラスのコップ
    const gl = new T.MeshPhysicalMaterial({ color:0xf4fbf6, transparent:true, opacity:.2, roughness:.04, clearcoat:1, side:T.DoubleSide, depthWrite:false }), prof = [[0, .06], [.5, .06], [.56, .12], [.58, RIM - .06], [.63, RIM]].map(([x, y]) => new T.Vector2(x, y)), cup = S.add(new T.LatheGeometry(prof, 64), gl); cup.castShadow = false; cup.renderOrder = 3; const lip = S.add(new T.TorusGeometry(.62, .022, 10, 64), new T.MeshPhysicalMaterial({ color:0xffffff, transparent:true, opacity:.62, roughness:.05, clearcoat:1 })); lip.rotation.x = PI / 2; lip.position.y = RIM; lip.renderOrder = 4; lip.castShadow = false; const base = S.cyl(.55, .1, new T.MeshPhysicalMaterial({ color:0xeaf7f0, transparent:true, opacity:.42, roughness:.05, clearcoat:1 }), 48); base.position.y = .06; base.renderOrder = 2;
    const brass = new T.MeshStandardMaterial({ color:0xe2a83c, roughness:.24, metalness:.92 }), ball = new T.InstancedMesh(new T.SphereGeometry(BR, 12, 8), brass, NMAX + HEAP), rod = new T.InstancedMesh(new T.CylinderGeometry(.017, .017, 1, 6), brass, NMAX); for (const m of [ball, rod]){ m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; S.scene.add(m); }
    // 10個に1個は大きな朱色の玉。流れる向きと速さの目印
    const red = new T.InstancedMesh(new T.SphereGeometry(BR * 1.75, 16, 10), new T.MeshStandardMaterial({ color:0xb3200f, roughness:.28 }), 40); red.receiveShadow = true; red.castShadow = false; red.frustumCulled = false; S.scene.add(red);
    // 壁の影：光の向きへずらした、ふちのぼけた帯
    const SN = 90, sP = new Float32Array(SN * 6), sg = new T.BufferGeometry(), sU = [], sI = []; for (let i = 0; i < SN; i++){ sU.push(0, 0, 1, 0); if (i) sI.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); } sg.setAttribute('position', new T.BufferAttribute(sP, 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(sU, 2)); sg.setIndex(sI); const sc0 = sprite(64, 1, 1, (c) => { const v = c.createLinearGradient(0, 0, 64, 0); for (let i = 0; i <= 8; i++) v.addColorStop(i / 8, `rgba(112,52,36,${(.34 * Math.pow(Math.sin(i / 8 * PI), 1.6)).toFixed(3)})`); c.fillStyle = v; c.fillRect(0, 0, 64, 1); }), st0 = new T.CanvasTexture(sc0); st0.colorSpace = T.SRGBColorSpace; const sh0 = new T.Mesh(sg, new T.MeshBasicMaterial({ map:st0, transparent:true, depthWrite:false, side:T.DoubleSide })); sh0.frustumCulled = false; sh0.renderOrder = 1; S.scene.add(sh0); const cx3 = [], cy3 = [];
    const R = rng(12), hp = []; for (let i = 0; i < HEAP; i++){ const a = i * .42 + noise(i * .05) * 3, r = .2 + .28 * Math.abs(noise(i * .09, 3)) + .06 * R(); hp.push([Math.cos(a) * r * 1.02, .16 + (PILE - .2) * i / HEAP, Math.sin(a) * r * 1.02]); }
    let H1 = 1.35, h2 = .14 * 13.5, lp = 40, flow = 4, time = 0, vH = 0; const LOOP = 15;
    const target = (t) => !st || !st.m ? lerp(.8, 2.1, .5 - .5 * Math.cos(TAU * (t / LOOP + .16))) : st.m === 1 ? .8 : 2.1;
    S.sim = (dt, t) => { const a = target(t), H0 = H1; H1 += clamp((a - H1) * 2.4, -.75, .75) * dt; vH = (H1 - H0) / dt; const want = .14 * H1 * 10; h2 += (want - h2) * (1 - Math.exp(-dt * 2.2)); flow = Math.sqrt(9.8 * H1 / .86) * 10 / SLOW; lp += flow * dt; };
    const q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), v = new T.Vector3(), p0 = new T.Vector3(), one = new T.Vector3(1, 1, 1), sc = new T.Vector3(), pt = [0, 0, 0];
    hp.forEach((p, i) => ball.setMatrixAt(NMAX + i, M.makeTranslation(p[0], p[1], p[2])));
    const rest = (l, below) => { const a = l / .31 + 1.2 * noise(l * .11), r = .3 + .13 * noise(l * .23, 7); return [Math.cos(a) * r, PILE - below * .02 + .03 * noise(l * .7, 2), Math.sin(a) * r]; };
    S.frame = (dt, t) => {
      const yT = RIM + h2, Hl = yT - PILE, xl = .46 + .085 * h2; let a = .01, b = 6; for (let i = 0; i < 26; i++){ const d = (a + b) / 2; if (d * (Math.cosh(Math.min(60, xl / d)) - 1) > Hl) a = d; else b = d; } const d = b, sL = d * Math.sinh(xl / d), sR = Math.sqrt((yT - YB + d) ** 2 - d * d), pk = rest(lp, 0);
      let n = 0, nr = 0; cx3.length = cy3.length = 0; let k0 = Math.floor((lp - sL - sR) / SP), first = true; const kE = Math.floor(lp / SP) + 44; k0 = Math.max(k0, kE - NMAX + 1);
      for (let k = k0; k <= kE; k++){ const l = k * SP, e = lp - l; let x, y, z; if (e < 0) [x, y, z] = rest(l, -e); else { const s = e - sL, m = sm(0, 1.6, e) * (.35 + .65 * Math.exp(-Math.max(0, s) * .16)); x = xl + d * Math.asinh(s / d); y = yT + d - Math.sqrt(d * d + s * s); z = 0;
          const near = Math.exp(-e * 1.15); x += pk[0] * near; z += pk[2] * near; // つまみ上げる所は、山の上をぐるぐる動く
          x += m * (.13 * h2 * .4 * noise(s * .42, t * .5) + .06 * noise(s * 1.5, t * .8, 3)); z += m * (.34 * noise(s * .36, t * .45, 8) + .1 * noise(s * 1.3, t * .7, 5)); y += m * .07 * noise(s * 1.2, t * .7, 11);
          const j = sm(.25, 1.3, e); x += j * (.2 * noise(l * 1.25, 21) + .09 * noise(l * 2.9, 23)); y += j * .15 * noise(l * 1.4, 27); z += j * .2 * noise(l * 1.3, 29); }   // 玉と一緒に流れる、小さなたわみ
        M.makeTranslation(x, y, z); if (mod(k, MK) === 0 && nr < 40) red.setMatrixAt(nr++, M); if (e > -.4){ cx3.push(x + (z + 1) * .56); cy3.push(y - (z + 1) * .81); } ball.setMatrixAt(n, M); if (!first){ v.set(x - p0.x, y - p0.y, z - p0.z); const L = v.length() || .001; q.setFromUnitVectors(up, v.divideScalar(L)); M.compose(v.set((x + p0.x) / 2, (y + p0.y) / 2, (z + p0.z) / 2), q, sc.set(1, L, 1)); rod.setMatrixAt(n - 1, M); } p0.set(x, y, z); first = false; n++; }
      M.makeScale(0, 0, 0); for (let i = n; i < NMAX; i++) ball.setMatrixAt(i, M); red.count = nr; red.instanceMatrix.needsUpdate = true;
      { const L = cx3.length - 1; for (let i = 0; i < SN; i++){ const u = i / (SN - 1) * L, j = Math.min(L - 1, u | 0), f = u - j, X = lerp(cx3[j], cx3[j + 1], f), Y = lerp(cy3[j], cy3[j + 1], f), a = Math.max(0, j - 2), b = Math.min(L, j + 3), tx = cx3[b] - cx3[a], ty = cy3[b] - cy3[a], l = Math.hypot(tx, ty) || 1, wd = .15; sP.set([X - ty / l * wd, Y + tx / l * wd, -.985, X + ty / l * wd, Y - tx / l * wd, -.985], i * 6); } sg.attributes.position.needsUpdate = true; }
      rod.count = Math.max(0, n - 1); ball.instanceMatrix.needsUpdate = rod.instanceMatrix.needsUpdate = true;
      const dy = -H1 * 10; rul.position.set(RX + .75, dy + 15, -1.13); rails.position.y = mod(dy, .5); wt.offset.y = mod(-dy / 8, 1); };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.fillStyle = '#f3d6c4'; if (nar) c.fillRect(0, 0, w, 96); else c.fillRect(12, 12, 292, 66);
      const br = (x0, y0, x1, y1, s) => { c.lineWidth = 2; c.beginPath(); if (x0 === x1){ c.moveTo(x0 - 5, y0); c.lineTo(x0 + 5, y0); c.moveTo(x0, y0); c.lineTo(x1, y1); c.moveTo(x1 - 5, y1); c.lineTo(x1 + 5, y1); } c.stroke(); c.fillText(s, x0 + 12, (y0 + y1) / 2 + 5); };
      if (!nar){ // 壁に描いた全体の図：床から台まで（落ちる距離）と、ふちから弧の上まで
        const m = (h - 66) / 2.62, X = w * .79, Y = h - 30, ys = Y - H1 * m, yr = ys - .13 * m, ya = yr - h2 / 10 * m; c.strokeStyle = c.fillStyle = '#6d2f1f'; c.textBaseline = 'alphabetic'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 3; c.beginPath(); c.moveTo(X - 95, Y); c.lineTo(X + 150, Y); c.stroke(); c.fillRect(X - 74, ys, 70, 6); c.fillRect(X - 62, ys, 5, Y - ys); c.lineWidth = 2; c.strokeRect(X - 33, yr, 19, .13 * m);
        c.strokeStyle = '#b5761a'; c.lineWidth = 4; c.beginPath(); c.moveTo(X - 23, ys - 4); c.bezierCurveTo(X - 23, ya - (ys - ya) * .28, X + 8, ya - (ys - ya) * .3, X + 9, ys); c.lineTo(X + 10, Y - 3); c.moveTo(X, Y - 4); c.lineTo(X + 21, Y - 4); c.stroke(); c.strokeStyle = '#6d2f1f'; c.font = `700 14px ${FONT}`; c.textAlign = 'left'; br(X + 40, ys, X + 40, Y, `落ちる ${H1.toFixed(2)}m`); br(X + 40, ya, X + 40, yr, `弧 ${Math.round(h2 * 10)}cm（約14%）`); }
      else { const L = (w - 28) / 2.1; c.fillStyle = '#6d2f1f'; c.fillRect(14, 74, L * H1, 5); c.fillStyle = '#b5761a'; c.fillRect(14, 83, L * h2 / 10, 7); }
      const up1 = vH > .05, dn = vH < -.05; say(c, nar, up1 ? '台が上がると、弧も高くなる' : dn ? '台が下がると、弧も低くなる' : '赤い玉は流れ、弧は残る', '#4a1a10'); c.font = `700 ${nar ? 12 : 14}px ${FONT}`; c.fillStyle = '#5d2414'; const x = nar ? 14 : 24, y = nar ? 38 : 52; c.textBaseline = 'top'; if (nar) c.fillText(`落ちる ${H1.toFixed(2)}m　弧 ${Math.round(h2 * 10)}cm（約14%）`, x, 46); else c.fillText('本物の24分の1の速さ', x, y); c.restore(); };
  }, { cam:[1.75, 1.85, 13.6], target:[1.75, 1.78, 0], fov:24, env:.55, sun:3.4, sunColor:0xffeccf, sunAt:[-4.5, 6.5, 8], shadow:7, orbit:false, fit:.7, still:4, bg:'#d79c86', label:'土壁の前のコップから、真ちゅうの玉の鎖が高い弧をえがいて跳び出し、台の下へ流れ落ちる', cls:'mx-s-string-chain' });
    st = MX.panel(el, [['m', '台', ['上げ下げする', '低いまま', '高いまま'], 0]]); return off; },
  recipe:[['高さ', '弧の高さ＝落ちる距離の14%。台が0.8mなら約11cm、2.1mなら約29cm'], ['流れる速さ', '√(9.8×落ちる距離÷0.86)。1.35mで秒速約3.9m。見本はその24分の1の遅さ。玉の間かくの半分より大きくは、1コマで進まない'], ['目印', '10個に1個は、直径1.75倍の朱色の玉。1秒に約1個が弧の上を通る'], ['弧の形', '逆さにした「たるみの線」（カテナリー）。左右の幅は 0.92＋0.17×弧の高さ（単位10cm）'], ['台の上げ下げ', '15秒で1往復（0.8m〜2.1m）。弧の高さは約0.5秒遅れて付いてくる'], ['色', '土壁 #d79c86・真ちゅう #e2a83c・木の台 #5b3626・文字 #6d2f1f']],
  reduce:'弧が高く上がっている途中の1枚で止めます。',
  prompt:`コップに入れた玉の鎖が、ふちより高い弧をえがいて跳び出し、下へ流れ落ちる「鎖の噴水」を three.js で作ってください。
・場面：夕方の光が斜めに当たる、淡い土壁 #d79c86 の前。木の棚板の上に透明なガラスのコップを置き、中に真ちゅう #e2a83c の玉の鎖を山にする。鎖の影を壁に落とす。壁には台の高さを示す物差しを描く。
・鎖は、丸い玉と細い棒をくり返した物。全部の玉を「鎖に沿った長さ」で並べ、毎コマ同じだけ先へ送る。玉は流れるが、弧の形はその場に残る。
・弧の形：逆さのカテナリー。頂点からの弧の長さ s に対し、x = d·asinh(s/d)、y = 頂点 − (√(d²+s²) − d)。d は、左の足がコップの山の高さに届くように、二分法で毎コマ求める。
・弧の高さ（コップのふちから）は、落ちる距離の14%。流れる速さは √(9.8×落ちる距離÷0.86) の24分の1（速すぎると、コマ送りで逆に流れて見える）。10個に1個は大きな朱色の玉にして、流れを目で追えるようにする。玉の番号で決めた小さなたわみを足し、玉と一緒に流す（弧が針金に見えないように）。壁の影は、ふちをぼかした1本の帯にする。台を15秒かけて0.8m〜2.1mのあいだで上げ下げし、弧は約0.5秒遅れて高さを変える。カメラは台に付いていくので、背景の物差しが上下に流れる。
・弧には、場所に固定したゆるいゆがみを足し、少しずつ形を変える。鎖をつまみ上げる点は、山の上を輪をえがいて動く。
・横に、床から台まで全部を入れた小さな図を壁に描き、「落ちる距離」と「弧の高さ」を同じ縮尺で比べる。スマホの幅では、2本の横棒にして上に置く。`,
  code:`const arc = .14 * drop;                          // 弧の高さは、落ちる距離の14%
const top = rim + arc;
// 左の足が山の高さ pile に届く d を、二分法で探す
let lo = .01, hi = 6;
for (let i = 0; i < 26; i++){ const d = (lo + hi) / 2;
  d * (Math.cosh(half / d) - 1) > top - pile ? lo = d : hi = d; }
const d = hi, sLeft = d * Math.sinh(half / d);
for (const l of beads){                          // l：鎖に沿った位置（変わらない）
  const s = (fed - l) - sLeft;                   // fed：これまでに流れ出た長さ
  place(l, half + d * Math.asinh(s / d), top + d - Math.sqrt(d * d + s * s));
}
fed += speed * dt;                               // 形はそのまま、玉だけが進む` });

/* ---------- 6. 梵鐘のうなり（2D・木版画） ---------- 口のふちの2つのゆれを足し、その値から、絵・音の帯・線の太さを全部決める */
items.push({ name:'梵鐘のうなり：ゆれの向きが入れ替わる', en:'Temple Bell Beating', h:460, wide:true, tags:['2D', '木版画', '鐘', '余韻'],
  desc:'お寺の鐘を撞くと、余韻が「ワァン、ワァン」と大きくなったり小さくなったりします。鐘の口は、<b>だ円につぶれるゆれを、向きちがいで2つ</b>持っていて、速さがほんの少しだけちがいます。2つがずれていくと、つぶれる向きが撞いた所から離れ、また戻る。そのくり返しが、うなりです。空を渡る線の太さが、聞こえる強さです。押したときだけ、合成した音が鳴ります。',
  init:(el) => { const A = { ctx:null, on:false }; let S0 = null, st, btn;
    const quiet = () => { if (A.ctx){ const c = A.ctx, g = A.g; A.ctx = null; try{ g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, .06); setTimeout(() => c.close(), 350); }catch(e){} } A.on = false; if (btn){ btn.textContent = '♪ 音を鳴らす'; btn.setAttribute('aria-pressed', 'false'); } };
    const off = MX.view2(el, (S) => { S0 = S;
      const { g, w, h, dpr } = S, nar = w < 600, K = { sky:'#1f3a5c', mid:'#7f9bab', glow:'#f1c79c', sumi:'#1a1c22', verd:'#4c7a68', cream:'#f5ecd8', red:'#c8371f' };
      const LOOP = 17, HIT = .62, F0 = 1.55, DF = .42, W1 = TAU * F0, W2 = TAU * (F0 + DF), TAUD = 8.5, V = nar ? 62 : 96;
      const PW = nar ? w : w * .6, PH = nar ? h * .5 : h, BX = PW * (nar ? .49 : .44), BT = PH * (nar ? .24 : .27), BH = PH * (nar ? .56 : .52), BR = BH * .335, RX = nar ? w * .3 : w * .8, RY = nar ? h * .74 : h * .45, RR = nar ? w * .19 : h * .235;
      const q = PI / 8, dec = (s) => s < 0 ? 0 : Math.exp(-s / TAUD) * inv(0, .04, s) * (1 - sm(LOOP - HIT - 1.2, LOOP - HIT - .3, s));
      // 口のふちの角度 a（撞いた所が 0）での、2つのゆれの足し算
      const u1 = (a) => Math.cos(2 * (a - q)), u2 = (a) => Math.cos(2 * (a + q)), rim = (a, s) => .72 * dec(s) * (u1(a) * Math.cos(W1 * s) + u2(a) * Math.cos(W2 * s));
      const env = (a, s) => { const p = u1(a), r = u2(a); return .72 * dec(s) * Math.sqrt(p * p + r * r + 2 * p * r * Math.cos((W2 - W1) * s)); };
      const ear = () => st && st.e ? PI - q : PI;
      const pic = sprite(PW, PH, dpr, (c) => { const v = c.createLinearGradient(0, 0, 0, PH); [[0, '#17304f'], [.34, K.sky], [.62, K.mid], [.8, K.glow], [1, '#f4d9b4']].forEach(a => v.addColorStop(...a)); c.fillStyle = v; c.fillRect(0, 0, PW, PH);
        const R = rng(3); for (let i = 0; i < 95; i++){ const y0 = R() * PH; c.strokeStyle = `rgba(255,246,226,${.03 + R() * .06})`; c.lineWidth = .7 + R() * 1.2; c.beginPath(); for (let x = 0; x <= PW + 12; x += 12) c.lineTo(x, y0 + PH * .05 * noise(x / PW * 2.2, y0 / PH * 3) + 1.4 * noise(x / 30, y0 / 9)); c.stroke(); }     // 版木の木目
        const hill = (y, a, k, col, s) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, PH); for (let x = 0; x <= PW; x += 3) c.lineTo(x, y - a * (.5 + .5 * noise(x / PW * k, s)) - 2 * Math.abs(noise(x / 5, s))); c.lineTo(PW, PH); c.fill(); }; hill(PH * .82, PH * .16, 3, '#5d7f8c', 2); hill(PH * .9, PH * .14, 4.4, '#33566a', 7); hill(PH * .99, PH * .1, 6, '#1d3346', 11); });
      const frame = sprite(PW, PH, dpr, (c) => { // 鐘楼：屋根の下の梁と柱
        c.fillStyle = K.sumi; c.fillRect(0, 0, PW * (nar ? .84 : .82), PH * .075); c.fillRect(PW * .02, PH * .1, PW * .78, PH * .05); for (let i = 0; i < 9; i++) c.fillRect(PW * (.03 + i * .092), PH * .07, PW * .035, PH * .035); for (const x of [.055, .725]){ c.fillRect(PW * x, PH * .06, PW * .04, PH); } c.fillStyle = 'rgba(245,236,216,.3)'; c.fillRect(PW * .02, PH * .1, PW * .78, 1.4); for (const x of [.055, .725]) c.fillRect(PW * x + 1.5, PH * .16, 1.3, PH); c.fillStyle = K.sumi; c.fillRect(0, PH * .955, PW * .84, PH * .05); });
      const bell = (c) => { const y = (u) => BT + BH * u, r = (u) => BR * (u < .06 ? .72 + .2 * Math.sin(u / .06 * PI / 2) : .92 + .02 * (u - .06) + .07 * Math.pow(clamp((u - .55) / .45), 2.2)), side = (s, b) => { for (let i = 0; i <= 40; i++){ const u = b ? 1 - i / 40 : i / 40; c.lineTo(BX + s * r(u), y(u)); } };
        c.beginPath(); side(-1); c.quadraticCurveTo(BX, y(1.075), BX + r(1), y(1)); side(1, true); c.quadraticCurveTo(BX, y(-.05), BX - r(0), y(0)); c.closePath(); const v = c.createLinearGradient(BX - BR, 0, BX + BR, 0); [[0, '#26493f'], [.22, K.verd], [.45, '#7fae95'], [.62, K.verd], [1, '#1f3b35']].forEach(a => v.addColorStop(...a)); c.fillStyle = v; c.fill(); c.lineWidth = 2.6; c.strokeStyle = K.sumi; c.stroke(); c.save(); c.clip();
        const band = (u, wd) => { c.lineWidth = wd; c.beginPath(); c.moveTo(BX - BR * 1.1, y(u)); c.quadraticCurveTo(BX, y(u) + BH * .055, BX + BR * 1.1, y(u)); c.stroke(); }; band(.09, 1.6); band(.34, 1.6); band(.37, 1.6); band(.66, 1.4); band(.7, 2.4); band(.76, 1.4); band(.92, 3); 
        for (const s of [-.06, .06]){ c.lineWidth = 1.5; c.beginPath(); c.moveTo(BX + s * BR, y(.1)); c.lineTo(BX + s * BR, y(.95)); c.stroke(); }
        c.fillStyle = K.sumi; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) for (const s of [-1, 1]){ const a = (.2 + i * .28), X = BX + s * Math.sin(a) * BR * .95, Y = y(.13 + j * .052) + BH * .028 * Math.cos(a); c.beginPath(); c.arc(X, Y, BR * .042, 0, TAU); c.fill(); c.fillStyle = '#a5cbb2'; c.beginPath(); c.arc(X - BR * .012, Y - BR * .014, BR * .016, 0, TAU); c.fill(); c.fillStyle = K.sumi; }
        c.restore(); // 撞座
        c.save(); c.translate(BX - BR * .86, y(.735)); c.scale(.42, 1); c.fillStyle = K.red; c.beginPath(); for (let i = 0; i <= 96; i++){ const a = i / 96 * TAU, rr = BR * (.17 + .025 * Math.cos(a * 8)); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.fill(); c.strokeStyle = K.sumi; c.lineWidth = 1.6; c.stroke(); c.restore();
        // 竜頭
        c.strokeStyle = K.sumi; c.lineCap = 'round'; c.lineWidth = BR * .15; c.beginPath(); c.moveTo(BX - BR * .3, y(-.01)); c.bezierCurveTo(BX - BR * .34, y(-.15), BX + BR * .34, y(-.15), BX + BR * .3, y(-.01)); c.stroke(); c.lineWidth = BR * .1; c.beginPath(); c.moveTo(BX, y(-.1)); c.lineTo(BX, PH * .1); c.stroke(); };
      const bellS = sprite(PW, PH, dpr, bell), LOGY = BT + BH * .735, LL = PW * (nar ? .2 : .2), LR = BR * .15, tip0 = BX - BR * .965;
      // 撞木：引く → 当たる → はね返って小さくゆれる
      const pull = (T) => { const s = T - HIT; if (s >= 0) return .34 * Math.exp(-s * .42) * Math.abs(Math.sin(s * 1.75)) * (1 - sm(9, 13, s)) + sm(13.4, LOOP - HIT, s) * .75; return .5 + .5 * (T < .2 ? sm(-.2, .2, T) : 1 - Math.pow((T - .2) / (HIT - .2), 2)) - .5 * sm(.2, HIT, T); };
      let T = 0; S.restart = () => { S.t = LOOP * Math.ceil(S.t / LOOP) + HIT - .02; };
      S.frame = (dt, t) => { T = mod(t, LOOP); const s = T - HIT, e = ear();
        g.fillStyle = K.cream; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(0, 0, PW, PH); g.clip(); g.drawImage(pic, 0, 0, PW, PH);
        // 空を渡る音：1回のゆれ＝1本の線。太さは、出たときの強さ
        const ox = BX, oy = BT + BH * .86, sp = V / F0 / 2, far = PW * 1.05; g.strokeStyle = K.cream; g.lineCap = 'butt'; for (let k = 0; k < 70; k++){ const s0 = (k + .25) / F0 / 2, d = (s - s0) * V + BR * 1.02; if (s < s0 || d > far) continue; const m = env(e, s0); if (m < .02) continue; g.globalAlpha = clamp(.35 + m) * (1 - .45 * d / far); g.lineWidth = Math.max(.6, sp * .56 * m); g.beginPath(); g.arc(ox, oy, d, -1.25, .42); g.stroke(); } g.globalAlpha = 1;
        g.drawImage(frame, 0, 0, PW, PH); const wob = rim(PI, s) * .035, sway = s > 0 ? .035 * Math.exp(-s / 5) * Math.sin(TAU * .42 * s) * (1 - sm(13, 16, s)) : 0; g.save(); g.translate(BX, PH * .1); g.rotate(-sway); g.scale(1 + wob, 1); g.translate(-BX, -PH * .1); g.drawImage(bellS, 0, 0, PW, PH); g.restore();
        const tip = tip0 - pull(T) * LL * .5; g.strokeStyle = K.cream; g.lineWidth = 1.6; for (const f of [.24, .78]){ g.beginPath(); g.moveTo(tip0 - LL * f, PH * .15); g.lineTo(tip - LL * f, LOGY); g.stroke(); } g.fillStyle = '#b98b52'; g.strokeStyle = K.sumi; g.lineWidth = 2.2; g.beginPath(); g.roundRect(tip - LL, LOGY - LR, LL, LR * 2, 3); g.fill(); g.stroke(); g.lineWidth = 1; g.beginPath(); for (const j of [-.4, .1, .5]){ g.moveTo(tip - LL + 6, LOGY + LR * j); g.lineTo(tip - 8, LOGY + LR * (j + .12)); } g.stroke(); g.fillStyle = '#e4c48e'; g.beginPath(); g.ellipse(tip - 1, LOGY, LR * .34, LR, 0, 0, TAU); g.fill(); g.stroke();
        if (s > 0 && s < .16){ g.strokeStyle = K.red; g.lineWidth = 3; for (let i = 0; i < 7; i++){ const a = PI / 2 + i / 6 * PI, r0 = 8 + s * 120, r1 = r0 + 16; g.beginPath(); g.moveTo(tip0 + Math.cos(a) * r0, LOGY + Math.sin(a) * r0); g.lineTo(tip0 + Math.cos(a) * r1, LOGY + Math.sin(a) * r1); g.stroke(); } } g.restore();
        // 右：下から見た鐘の口。撞いた所は左
        const pt = (a, k) => { const r = RR * (1 + k); return [RX - Math.cos(a) * r, RY - Math.sin(a) * r]; }; g.strokeStyle = 'rgba(26,28,34,.42)'; g.lineWidth = 1.3; g.setLineDash([4, 5]); g.beginPath(); g.arc(RX, RY, RR, 0, TAU); g.stroke(); g.setLineDash([]);
        const lv = env(0, s), AM = .27; g.beginPath(); for (let i = 0; i <= 120; i++){ const a = i / 120 * TAU; g.lineTo(...pt(a, AM * rim(a, s))); } g.closePath(); g.fillStyle = 'rgba(76,122,104,.2)'; g.fill(); g.strokeStyle = '#2d5a4c'; g.lineWidth = nar ? 7 : 11; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = K.sumi; g.lineWidth = 1.2; for (const o of [.024, -.024].map(v => v * (nar ? 1.5 : 1.15) * 2)){ g.beginPath(); for (let i = 0; i <= 120; i++){ const a = i / 120 * TAU; g.lineTo(...pt(a, AM * rim(a, s) + o)); } g.stroke(); }
        // つぶれる向き：2つのゆれの重なりから出す
        if (s > 0 && dec(s) > .05){ const ph = mod((W2 - W1) * s, TAU), c2 = Math.cos(ph), ax = c2 >= 0 ? 0 : PI / 4, k = Math.abs(c2); g.globalAlpha = k * clamp(dec(s) * 2.2); g.fillStyle = K.red; for (let i = 0; i < 4; i++){ const a = ax + i * PI / 2, [x, y] = pt(a, .36), th = Math.atan2(RY - y, RX - x) + PI, z = nar ? 6 : 9; g.save(); g.translate(x, y); g.rotate(th); g.beginPath(); g.moveTo(z, 0); g.lineTo(-z * .6, z * .75); g.lineTo(-z * .6, -z * .75); g.fill(); g.rotate(PI); g.translate(z * 2.1, 0); g.beginPath(); g.moveTo(z, 0); g.lineTo(-z * .6, z * .75); g.lineTo(-z * .6, -z * .75); g.fill(); g.restore(); } g.globalAlpha = 1; }
        const [hx, hy] = pt(0, AM * rim(0, s)), [lx, ly] = pt(e, AM * rim(e, s)); g.fillStyle = K.red; g.beginPath(); g.arc(hx, hy, nar ? 6 : 8, 0, TAU); g.fill(); g.fillStyle = K.sky; g.beginPath(); g.arc(lx, ly, nar ? 6 : 8, 0, TAU); g.fill(); g.font = `700 12px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'center'; if (nar){ g.textAlign = 'left'; const y = RY + RR * 1.62; for (const [x, s1, col] of [[w * .1, '撞いた所', '#a92a14'], [w * .1 + 84, '聞く所', K.sky]]){ g.fillStyle = col; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.fillText(s1, x + 9, y + .5); } } else { g.fillStyle = '#a92a14'; g.fillText('撞いた所', RX - RR * .56, RY); g.fillStyle = K.sky; g.fillText('聞く所', RX + RR * .56, RY + (e < PI ? -RR * .3 : 0)); }
        // 音の帯：聞く所のゆれ
        const X0 = nar ? w * .56 : RX - RR * 1.6, X1 = nar ? w - 14 : RX + RR * 1.6, Y0 = nar ? h * .74 : h * .885, HH = nar ? h * .085 : h * .07, SEC = nar ? 5 : 8, n = Math.round((X1 - X0) / 1.5); g.strokeStyle = 'rgba(26,28,34,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X1, Y0); g.stroke(); g.fillStyle = K.sky; g.beginPath(); for (let i = 0; i <= n; i++){ const z = s - SEC * (1 - i / n); g.lineTo(X0 + (X1 - X0) * i / n, Y0 - HH * env(e, z)); } for (let i = n; i >= 0; i--){ const z = s - SEC * (1 - i / n); g.lineTo(X0 + (X1 - X0) * i / n, Y0 + HH * env(e, z)); } g.fill(); g.textAlign = 'left'; g.fillStyle = K.sumi; g.fillText(nar ? '聞こえる強さ' : `聞こえる強さ（直前の${SEC}秒）`, X0, Y0 - HH - 12);
        const c2 = Math.cos((W2 - W1) * s), cap = s < 0 ? '鐘を撞く' : dec(s) < .16 ? '余韻が消えていく' : e < PI ? '片方のゆれだけが届く。うなりは無い' : s < .5 ? '口が、だ円につぶれてゆれる' : c2 > .35 ? '向きが戻る。音が大きくなる' : c2 < -.35 ? '向きが45°移る。音が小さくなる' : Math.sin((W2 - W1) * s) > 0 ? 'ゆれの向きが、離れていく' : 'ゆれの向きが、戻ってくる';
        if (nar) say(g, true, cap, K.sumi, 14, PH + 12); else { g.font = `900 18px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = K.sumi; g.fillText(cap, (PW + w) / 2, 26); } };
    }, { bg:'#f5ecd8', still:4.2, label:'木版画の夕空に梵鐘がかかり、太さの変わる音の線が空を渡る。右に、だ円につぶれる鐘の口の図', cls:'mx-s-string-bell' });
    st = MX.panel(el, [['e', '聞く所', ['撞いた所の反対', '22.5°ずらす'], 0]], () => { if (A.on) quiet(); });
    btn = document.createElement('button'); btn.type = 'button'; btn.className = 'mx-s-string-snd'; btn.textContent = '♪ 音を鳴らす'; btn.setAttribute('aria-pressed', 'false'); el.lastElementChild.append(btn);
    btn.onclick = () => { if (A.on) return quiet(); const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = new C(), out = c.createGain(), now = c.currentTime + .04; out.gain.value = .16; out.connect(c.destination); A.ctx = c; A.g = out; A.on = true; btn.textContent = '■ 音を止める'; btn.setAttribute('aria-pressed', 'true');
      const two = !st.e, part = (f, a, d) => { const o = c.createOscillator(), v = c.createGain(); o.frequency.value = f; v.gain.setValueAtTime(0, now); v.gain.linearRampToValueAtTime(a, now + .012); v.gain.setTargetAtTime(0, now + .012, d); o.connect(v).connect(out); o.start(now); o.stop(now + 15); };
      part(109, .5, 6); if (two) part(109.42, .5, 6); part(216, .16, 3.4); part(253, .14, 2.2); part(320, .09, 1.6); part(350, .07, 1); part(567, .05, .5); part(912, .03, .22);
      if (S0 && S0.restart) S0.restart(); setTimeout(() => { if (A.ctx === c) quiet(); }, 15200); };
    return () => { quiet(); off(); }; },
  recipe:[['ゆれの速さ', '口のゆれは1秒に1.55回と1.97回の2つ（本物は約109回。見えるように遅くした）。差の0.42回が、うなりの回数'], ['うなり', '約2.4秒ごとに大きくなる。余韻は8.5秒で約3分の1になり、17秒で次の1回'], ['ゆれの形', 'だ円につぶれる形。向きは撞いた所から＋22.5°と−22.5°。動かない所が4つある'], ['大きさ', '口のゆがみは半径の最大 約27%（見えるように、とても大きくした）'], ['音', '109Hz と109.42Hz を重ね、216・253・320・350・567・912Hz を小さく足す。音量は小さめ・押したときだけ']],
  reduce:'うなりが小さくなり、だ円の向きが移った瞬間の1枚で止めます。',
  prompt:`梵鐘を撞いたあとの「うなり」を、木版画のような Canvas 2D の絵で見せてください。
・左6割：濃い藍 #1f3a5c から桃色 #f1c79c へぼかした夕空に、版木の木目を薄く入れる。墨色の鐘楼の梁と柱、緑青色 #4c7a68 の鐘、横から撞く丸太。太い墨の輪郭で描く。
・右4割：生成りの紙に、鐘を下から見た「口」の輪を大きく描く。赤い点は撞いた所（左）、藍の点は聞く所（右）。
・計算：口のふちの角度を a（撞いた所が0）として、ゆれ = 0.72·e^(−t/8.5)·{cos(2(a−22.5°))·cos(2π·1.55t) + cos(2(a+22.5°))·cos(2π·1.97t)}。輪の半径をこの値の27%だけ変える。2つの速さが少しちがうので、つぶれる向きが45°はなれ、また戻る。
・聞く所の強さは √(p²+r²+2pr·cos(2π·0.42t))（p, r は、その角度での2つのゆれの大きさ）。この値を、空を渡る弧の線の太さと、右下の「聞こえる強さ」の帯の両方に使う。線は出たときの太さのまま外へ進む。
・赤い矢じりを、いまつぶれている4方向に出す。字幕も同じ値から決める（向きが離れる＝小さく、戻る＝大きく）。
・「22.5°ずらす」を押すと、聞く所が、片方のゆれが0になる角度へ移り、うなりが消える。
・「音を鳴らす」を押したときだけ、109Hz と109.42Hz を重ねた音を小さく鳴らす。もう一度押すと止まり、画面を閉じる時は音を片づける。17秒で1周。スマホの幅では絵を上、輪と帯を下に並べる。`,
  code:`const f1 = 1.55, f2 = 1.97;                       // 差 0.42回/秒が、うなりの回数
const p = a => Math.cos(2 * (a - Math.PI / 8));   // 向きが +22.5° のゆれ
const r = a => Math.cos(2 * (a + Math.PI / 8));   // 向きが −22.5° のゆれ
const rim = (a, t) => .72 * Math.exp(-t / 8.5) *
  (p(a) * Math.cos(2 * Math.PI * f1 * t) + r(a) * Math.cos(2 * Math.PI * f2 * t));
// 聞こえる強さ：角度 a にいる人には、これだけ大きく聞こえる
const loud = (a, t) => .72 * Math.exp(-t / 8.5) * Math.sqrt(p(a) ** 2 + r(a) ** 2
  + 2 * p(a) * r(a) * Math.cos(2 * Math.PI * (f2 - f1) * t));` });

/* ---------- 7. 太鼓の皮（3D） ---------- 皮を84×84のます目に分け、となりに引かれる力だけで波を解く */
items.push({ name:'太鼓の皮：へこみが広がり、反対側に集まる', en:'Drum Skin Wave', h:460, wide:true, tags:['3D', '膜', '波がはね返る', '触って鳴らす'],
  desc:'太鼓を打った直後の皮を、高さを大きくして、ゆっくり見せます。打った所のへこみは輪になって広がり、<b>ふちで裏返り、打った所の反対側に集まって、山のように盛り上がります</b>。図の2本の線は、ゆれの残り方です。まん中を打つと、皮全体がいっしょに空気を押すので、ふちの近くを打ったときより早く消えます。皮を押すと、その場所を打てます。1点の操作が全体へ伝わって返ってくる、手ごたえの表現に使えます。',
  init:(el) => { let st, api = null; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, n = 84, C = 1.3, DX = 2.04 / (n - 1), R0 = 1.5; S.sun.shadow.mapSize.set(1024, 1024);
    if (nar){ S.cam.position.set(0, 4.9, 7.6); S.cam.fov = 36.5 * Math.max(1, 288 / w); S.cam.lookAt(0, -.5, 0); S.cam.updateProjectionMatrix(); }
    let u = new Float32Array(n * n), p = new Float32Array(n * n); const vel = new Float32Array(n * n), mask = new Uint8Array(n * n), inside = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++){ const x = -1.02 + i * DX, y = -1.02 + j * DX; if (x * x + y * y < .995){ mask[j * n + i] = 1; inside.push(j * n + i); } }
    const smp = (a, x, y) => { const X = clamp((x + 1.02) / DX, 0, n - 1.001), Y = clamp((y + 1.02) / DX, 0, n - 1.001), i = X | 0, j = Y | 0, fx = X - i, fy = Y - j, o = j * n + i; return (a[o] * (1 - fx) + a[o + 1] * fx) * (1 - fy) + (a[o + n] * (1 - fx) + a[o + n + 1] * fx) * fy; };
    // 台と胴
    const bg = new T.Color('#33232d'); S.scene.background = bg; S.scene.fog = new T.Fog(bg, 9, 20); const fl = S.add(new T.PlaneGeometry(50, 50), S.mat('#3b2833', .85)); fl.rotation.x = -PI / 2; fl.position.y = -2.1; fl.castShadow = false;
    const body = [[1.52, -.02], [1.6, -.12], [1.68, -.45], [1.76, -.95], [1.74, -1.45], [1.6, -2.1]].map(([x, y]) => new T.Vector2(x, y)), lac = new T.MeshPhysicalMaterial({ color:0xa3201a, roughness:.34, clearcoat:.9, clearcoatRoughness:.18 }), curve = new T.SplineCurve(body); S.add(new T.LatheGeometry(curve.getPoints(40).reverse(), 96), lac);
    const hide = S.mat('#e8d6b2', .8), skirt = S.add(new T.LatheGeometry([[1.5, .03], [1.56, .02], [1.61, -.05], [1.665, -.32], [1.672, -.34]].reverse().map(([x, y]) => new T.Vector2(x, y)), 96), hide); skirt.material = new T.MeshStandardMaterial({ color:0xe8d6b2, roughness:.8, side:T.DoubleSide });
    const NR = 44, stud = new T.InstancedMesh(new T.SphereGeometry(.062, 16, 10), new T.MeshStandardMaterial({ color:0x17120f, roughness:.32, metalness:.7 }), NR * 2), M = new T.Matrix4(); for (let i = 0; i < NR * 2; i++){ const a = (i % NR + (i >= NR ? .5 : 0)) / NR * TAU, r = i >= NR ? 1.665 : 1.635, y = i >= NR ? -.24 : -.12; stud.setMatrixAt(i, M.makeTranslation(Math.cos(a) * r, y, Math.sin(a) * r)); } stud.castShadow = true; S.scene.add(stud);
    for (const s of [-1, 1]){ const k = S.add(new T.TorusGeometry(.2, .035, 12, 40), S.mat('#17120f', .35, .7)); k.position.set(s * 1.86, -1.0, .1); k.rotation.y = PI / 2 - s * .15; }
    // 皮：円の網。高さで色が変わり、等しい高さに細い線が出る
    const RI = 38, SE = 108, NV = RI * SE + 1, pos = new Float32Array(NV * 3), nor = new Float32Array(NV * 3), hh = new Float32Array(NV), idx = [], xy = new Float32Array(NV * 2); for (let r = 0; r < RI; r++) for (let s = 0; s < SE; s++){ const o = 1 + r * SE + s, q = (r + 1) / RI, a = s / SE * TAU; xy[o * 2] = Math.cos(a) * q; xy[o * 2 + 1] = Math.sin(a) * q; const s1 = (s + 1) % SE; if (r === 0) idx.push(0, 1 + s1, 1 + s); else { const A = 1 + (r - 1) * SE + s, B = 1 + (r - 1) * SE + s1, D = 1 + r * SE + s, E = 1 + r * SE + s1; idx.push(A, B, D, B, E, D); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('aH', new T.BufferAttribute(hh, 1)); geo.setIndex(idx);
    const skinM = new T.MeshStandardMaterial({ color:0xffffff, roughness:.62, side:T.DoubleSide }); skinM.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aH; varying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = aH;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <color_fragment>', `#include <color_fragment>
      vec3 base = vec3(.86, .73, .5), up = vec3(.86, .13, .035), dn = vec3(.02, .13, .36); float a = clamp(abs(vH) * 1.8, 0., 1.); a = a * (2. - a);
      diffuseColor.rgb = mix(base, vH > 0. ? up : dn, a); float k = vH * 9. + .5, fw = fwidth(k), l = 1. - smoothstep(.6, 1.5, abs(fract(k - .5) - .5) / max(fw, 1e-4)); diffuseColor.rgb *= 1. - .5 * l * smoothstep(.004, .02, fw) * step(.05, abs(vH));`); };
    const skin = S.add(geo, skinM); skin.frustumCulled = false; skin.position.y = .03;
    const ring = S.add(new T.TorusGeometry(R0 + .005, .035, 10, 96), hide); ring.rotation.x = PI / 2; ring.position.y = .02;
    // ばち
    const bachi = S.group(), stick = new T.LatheGeometry([[0, 0], [.05, .012], [.085, .05], [.1, .12], [.105, 1.2], [.1, 2.45], [.07, 2.55], [0, 2.57]].map(([x, y]) => new T.Vector2(x, y)), 32), bm = S.add(stick, new T.MeshStandardMaterial({ color:0xd9b27c, roughness:.5 }), bachi); bm.rotation.set(nar ? -1.05 : .5, 0, nar ? -.3 : -.72); if (nar) bm.scale.set(1, .8, 1); const RP = nar ? [1.0, .75, -.6] : [1.95, 1.35, .1];   // ばちが待つ所：皮の外
    const spots = [[.52, .12], [0, 0], [-.34, .5]], MAX = .3; let hit = { x:.52, y:.12, t:-9 }, plan = null, age = 9, idxS = 0, e0 = 1, energy = 0, peak = [0, 0, 0], log = [], lane = 0, bx = .52, by = .12; const lanes = [[], []];   // lanes：ふちの近く・まん中の、いちばん新しい一打
    const queue = (x, y, d) => { plan = { x, y, t:d }; }; const strike = (x, y) => { hit = { x, y }; age = 0; lane = Math.hypot(x, y) < .22 ? 1 : 0; log = lanes[lane] = []; };
    const step = (dt) => { const sub = 2, hs = dt / sub, k = (C * hs / DX) ** 2; for (let q = 0; q < sub; q++){
        if (age < .11){ const f = Math.sin(age / .11 * PI) * hs; for (const o of inside){ const x = -1.02 + (o % n) * DX - hit.x, y = -1.02 + ((o / n) | 0) * DX - hit.y, d = (x * x + y * y) / .024; if (d < 7) vel[o] -= 460 * f * Math.exp(-d); } }
        let mean = 0; for (const o of inside) mean += vel[o]; mean /= inside.length;
        for (const o of inside){ const L = u[o - 1] + u[o + 1] + u[o - n] + u[o + n] - 4 * u[o]; vel[o] += C * C / (DX * DX) * L * hs - (vel[o] * .5 + mean * 6) * hs; }  // 平均の速さ＝空気を押す分。皮全体がそろうほど早く弱る
        for (const o of inside) u[o] += vel[o] * hs;
        if (q === 0) for (const o of inside){ const L = vel[o - 1] + vel[o + 1] + vel[o - n] + vel[o + n] - 4 * vel[o]; p[o] = L; } if (q === 0) for (const o of inside) vel[o] += p[o] * .018; age += hs; }
      let E = 0, m = 0, mo = 0; for (const o of inside){ const a = Math.abs(u[o]); E += vel[o] * vel[o]; if (a > m){ m = a; mo = o; } } energy = Math.sqrt(E / inside.length); peak = [m * Math.sign(u[mo]), -1.02 + (mo % n) * DX, -1.02 + ((mo / n) | 0) * DX]; };
    let clock = 0, wait = 6.2, tick = 0;
    S.sim = (dt) => { wait -= dt; if (plan){ plan.t -= dt; if (plan.t <= 0){ strike(plan.x, plan.y); plan = null; wait = 6.6; } } else if (wait <= .42){ const m = st ? st.m : 0; idxS = m === 0 ? (idxS + 1) % 3 : m === 1 ? 1 : 2; const [x, y] = m === 2 ? [.62 * Math.cos(tick * 2.1), .62 * Math.sin(tick * 2.1)] : spots[idxS]; tick++; queue(x, y, .4); }
      step(dt); if (age < 6.4 && age > .12 + log.length * .06) log.push(energy); };
    api = { hit:(m) => { const [x, y] = m === 1 ? [0, 0] : m === 2 ? [.62, 0] : spots[0]; queue(x, y, .2); } };
    S.box.style.cursor = 'pointer'; const ray = new T.Raycaster(), pl = new T.Plane(new T.Vector3(0, 1, 0), -.03), hp = new T.Vector3(); let hits = 0;
    strike(0, 0); for (let i = 0; i < 380; i++){ step(1 / 60); if (age < 6.4 && age > .12 + log.length * .06) log.push(energy); } u.fill(0); vel.fill(0);   // 比べる相手の「まん中」を先に1回だけ計算
    strike(.52, .12); for (let i = 0; i < 26; i++) S.sim(1 / 60);
    S.frame = (dt, t) => {
      if (S.ptr.hit !== hits){ hits = S.ptr.hit; ray.setFromCamera(new T.Vector2(S.ptr.x, S.ptr.y), S.cam); if (ray.ray.intersectPlane(pl, hp)){ const x = hp.x / R0, y = hp.z / R0; if (x * x + y * y < .9) queue(x, y, .16); } }
      const amp = MAX * R0 * 1.75, e = 1 / RI; for (let o = 0; o < NV; o++){ const x = xy[o * 2], y = xy[o * 2 + 1], H = smp(u, x, y), gx = (smp(u, x + e, y) - smp(u, x - e, y)) / (2 * e) * amp / R0, gy = (smp(u, x, y + e) - smp(u, x, y - e)) / (2 * e) * amp / R0, l = 1 / Math.hypot(gx, 1, gy), q = o * 3; pos[q] = x * R0; pos[q + 1] = H * amp; pos[q + 2] = y * R0; nor[q] = -gx * l; nor[q + 1] = l; nor[q + 2] = -gy * l; hh[o] = H; }
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = geo.attributes.aH.needsUpdate = true;
      // ばちの高さ：打つ前は落ちてきて、当たると皮に押し返される
      const tx = plan ? plan.x : hit.x, ty = plan ? plan.y : hit.y, up = plan ? Math.pow(clamp(plan.t / .4), .8) * 1.25 : age < .11 ? 0 : 1.25 * ease.outCubic(inv(.11, .75, age)), sink = age < .16 && !plan ? Math.max(-.22, smp(u, hit.x, hit.y) * amp) : 0; bx = plan ? lerp(tx, bx, clamp(plan.t / .4) > .75 ? .86 : .3) : tx; by = plan ? lerp(ty, by, clamp(plan.t / .4) > .75 ? .86 : .3) : ty;
      const out = plan ? clamp(plan.t / .4) : ease.inOutCubic(inv(.12, .9, age)); bachi.position.set(lerp(bx * R0 + up * .3, RP[0], out), lerp(.06 + sink + up, RP[1], out), lerp(by * R0, RP[2], out)); };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); const r = Math.hypot(hit.x, hit.y), dot = r > .05 ? (peak[1] * hit.x + peak[2] * hit.y) / r : 0, edge = (1 - r) / C + .06;
      const s = age < .12 ? 'ばちが当たる' : age < edge ? 'へこみが、輪になって広がる' : r < .05 ? (energy > .9 ? '全体が、いっしょに上下する' : 'まん中打ちは、早く止まる') : dot < -.2 && age < 2.8 && (peak[0] > .34 || peak[0] < -.5) ? (peak[0] > 0 ? '反対側に集まって、ふくらむ' : '反対側が、深く沈む') : age < 1.5 ? 'ふちで裏返って、戻る' : energy > .6 ? 'ふちの近くは、長く残る' : 'ゆれが消えていく';
      say(c, nar, s, '#f8ead0'); const gw = nar ? w - 28 : 200, gh = nar ? 46 : 74, x0 = nar ? 14 : w - gw - 26, y0 = h - gh - (nar ? 14 : 24); c.fillStyle = 'rgba(48,30,40,.93)'; c.fillRect(x0 - (nar ? 14 : 12), y0 - 42, gw + (nar ? 28 : 24), gh + (nar ? 56 : 54)); c.font = `700 12px ${FONT}`; c.textBaseline = 'alphabetic'; c.fillStyle = '#f0dcc0'; c.fillText('ゆれの残り方（6秒）', x0, y0 - 24); c.fillStyle = '#ff8a5c'; c.fillText('━ ふちの近く', x0, y0 - 8); c.fillStyle = '#9cc3f0'; c.fillText('━ まん中', x0 + 92, y0 - 8); c.strokeStyle = 'rgba(248,234,208,.45)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y0 + gh); c.lineTo(x0 + gw, y0 + gh); c.stroke();
      const line = (L, col, wd) => { c.strokeStyle = col; c.lineWidth = wd; c.lineJoin = 'round'; c.beginPath(); const m = (i) => { let a = 0, n = 0; for (let j = Math.max(0, i - 4); j <= Math.min(L.length - 1, i + 4); j++){ a += L[j]; n++; } return a / n; }; L.forEach((_, i) => c.lineTo(x0 + gw * i / 106, y0 + gh - gh * Math.min(1, m(i) / m(0)))); c.stroke(); }; line(lanes[1], '#9cc3f0', lane ? 3 : 1.8); line(lanes[0], '#ff8a5c', lane ? 1.8 : 3); c.restore(); };
  }, { cam:[.42, 3.9, 6.1], target:[.42, -.12, 0], fov:26, env:.5, sun:3.2, sunColor:0xffe9cc, sunAt:[-5.5, 3.6, -1.6], shadow:4.5, orbit:false, fit:1, still:1.2, bg:'#33232d', label:'赤い太鼓を上から見た3D。打たれた皮のへこみが輪になって広がり、反対側でふくらむ', cls:'mx-s-string-drum' });
    st = MX.panel(el, [['m', '打つ所', ['おまかせ', 'まん中', 'ふちの近く'], 0]], (s) => api && api.hit(s.m)); return off; },
  recipe:[['波の速さ', '皮のさしわたしを約1.5秒で渡る（本物の太鼓では1000分の数秒。目で追える遅さにした）'], ['皮の計算', '84×84のます目。1ますごとに「上下左右の高さの合計 − 自分×4」で引っぱる力を出し、1/120秒ずつ進める'], ['弱まり方', '全体の速さの平均が大きいほど強くブレーキをかける（空気を押す分）。だから、まん中打ちは早く止まる'], ['打つ時間', '0.11秒。次の一打まで6.6秒。ばちは0.75秒で元の高さへ戻る'], ['色', '平らな皮 生成り・へこみ 藍・ふくらみ 朱。高さ9分の1ごとに細い線。胴 #a3201a・背景 #33232d']],
  reduce:'反対側に集まりはじめた、模様のはっきりした1枚で止めます。',
  prompt:`太鼓を打った直後の皮の波を、three.js の3Dのスローモーションで作ってください。
・場面：濃い小豆色 #33232d の部屋。赤い漆の胴 #a3201a、黒い鉄のびょうが2列、生成りの皮の太鼓を、低めの斜め上（約32°）から見る。左の低い所からの光で、皮の起伏に陰を付ける。木のばちが右上から打ち、すぐに皮の外へ戻る。
・皮の動きは、形を決め打ちせずに波の計算で出す：84×84のます目に高さ u と速さ v を持ち、円の外は0に固定する。毎回 v += c²・(上下左右の u の合計 − 4u)÷ます目² ・dt、u += v・dt。速さ c は、皮のさしわたしを約1.5秒で渡る値。1/120秒ずつ進める。
・打つ：打った所を中心に、直径の約15%の範囲へ、0.11秒だけ下向きの力を加える。
・弱まり：v に 0.5 のブレーキ、さらに「皮全体の v の平均」に 6 のブレーキをかける。まん中打ちは早く止まり、ふちの近くを打つと長く残る。
・見せ方：高さ1を皮の半径の約半分まで大きくして、円形の網（38×108）に写す。へこみは藍、ふくらみは朱、平らな所は生成り。同じ高さの所に細い線を引き、地図のように見せる。
・見せ場は、へこみが輪で広がる → ふちで裏返る → 反対側に集まってふくらむ、の順。字幕は、いちばん高い（低い）所の位置から決める。
・皮を押すと、その場所を打てる。「まん中」「ふちの近く」のボタンも付ける。太鼓に重ならない所に「ゆれの残り方」の図を置き、ふちの近く（朱）とまん中（水色）の線を重ねて、まん中のほうが早く消えるのを見せる。`,
  code:`for (const o of inside){                       // 皮の内側のます目だけ
  const pull = u[o - 1] + u[o + 1] + u[o - n] + u[o + n] - 4 * u[o];
  v[o] += (c * c / (dx * dx) * pull - .5 * v[o] - 6 * mean) * dt;
}                                               // mean：皮全体の速さの平均（空気を押す分）
for (const o of inside) u[o] += v[o] * dt;      // ふちの外はいつも0 → 波は裏返って戻る
// 打つ：0.11秒だけ、打った所のまわりを下へ押す
v[o] -= force * Math.exp(-dist2 / .024) * dt;` });

/* ---------- 8. 上下とねじれが入れ替わるばね（2D・方眼紙の図面） ---------- 2つのゆれを、弱くつないで解く */
items.push({ name:'上下がねじれに変わる、ばねの振り子', en:'Wilberforce Pendulum', h:460, wide:true, tags:['2D', '図面', 'ばね', 'やり取り'],
  desc:'長いばねにつるした重りを、上下にゆらします。ねじってはいないのに、<b>上下のゆれがだんだん小さくなって止まり、その場で左右に回るゆれだけが残ります</b>。しばらくすると、回るゆれが消えて上下が戻ります。ばねは伸びるときに少しねじれるので、勢いが行き来するのです。下のつまみで腕の重りをずらすと、うまく受け渡せなくなります。2つの状態が入れ替わる表現の、良いお手本です。',
  init:(el) => { let st; const off = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, K = { paper:'#eef1e4', ink:'#1c2c55', red:'#c5321d', soft:'#7f8cab' }, FZ = .92, W = TAU * FZ, SWAP = 9, C = TAU / SWAP * W;
    let z = 1, vz = 0, q = 0, vq = 0; const HZ = []; let clock = 0, nextLog = 0; const SEC = nar ? 11 : 13;
    const nutR = () => 1 + .03 * (st ? st.d : 0), w2 = () => W / nutR();   // 腕の重りが外にあるほど、ゆっくりねじれる
    const step = (dt) => { for (let i = 0; i < 4; i++){ const k = dt / 4, b = w2(); vz += (-(W * W) * z - C * q) * k; vq += (-(b * b) * q - C * z) * k; z += vz * k; q += vq * k; } const e = (vz * vz + W * W * z * z + vq * vq + w2() ** 2 * q * q) / (W * W + 1e-9), f = 1 / Math.sqrt(Math.max(.2, e)); const m = 1 + (f - 1) * dt * .6; z *= m; vz *= m; q *= m; vq *= m; clock += dt; if (clock >= nextLog){ nextLog += 1 / 30; HZ.push([clock, z, q]); if (HZ.length > SEC * 30 + 8) HZ.shift(); } };
    const share = () => { const a = vz * vz + W * W * z * z, b = vq * vq + w2() ** 2 * q * q; return b / (a + b + 1e-9); };
    let last = 0, trend = 0; S.sim = (dt) => { step(dt); const s = share(); trend = lerp(trend, (s - last) / dt, 1 - Math.exp(-dt * 1.6)); last = s; };
    for (let i = 0; i < 60 * 11.2; i++) S.sim(1 / 60);
    const DXc = nar ? Math.max(92, w * .3) : w * .2, TOP = nar ? 62 : 74, L0 = nar ? h * .26 : h * .4, AZ = nar ? h * .056 : h * .115, SR = nar ? 19 : 33, BRR = nar ? 25 : 42, BHH = nar ? 36 : 62, ARM = nar ? 60 : 118, TILT = .3, TW = 2.7, TURN = nar ? 15 : 17;
    const PX = nar ? w * .785 : w * .468, PY = nar ? h * .255 : h * .53, PR = nar ? w * .165 : w * .083;
    const paper = sprite(w, h, dpr, (c) => { c.fillStyle = K.paper; c.fillRect(0, 0, w, h); for (let i = 0; i <= w / 8; i++){ c.strokeStyle = i % 5 ? 'rgba(96,146,112,.17)' : 'rgba(96,146,112,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(i * 8 + .5, 0); c.lineTo(i * 8 + .5, h); c.stroke(); } for (let i = 0; i <= h / 8; i++){ c.strokeStyle = i % 5 ? 'rgba(96,146,112,.17)' : 'rgba(96,146,112,.4)'; c.beginPath(); c.moveTo(0, i * 8 + .5); c.lineTo(w, i * 8 + .5); c.stroke(); }
      // 固定された受け：斜めの線で「動かない」を表す
      c.strokeStyle = K.ink; c.lineWidth = 2.4; c.beginPath(); c.moveTo(DXc - SR * 2.6, TOP - 16); c.lineTo(DXc + SR * 2.6, TOP - 16); c.stroke(); c.lineWidth = 1; for (let i = 0; i < 12; i++){ const x = DXc - SR * 2.6 + i * SR * 5.2 / 12 + 4; c.beginPath(); c.moveTo(x, TOP - 16); c.lineTo(x + 9, TOP - 26); c.stroke(); } c.lineWidth = 2; c.strokeRect(DXc - 7, TOP - 16, 14, 11); });
    const text = (s, x, y, col, al = 'left', sz = 12) => { g.font = `700 ${sz}px ${FONT}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
    const dash = (x0, y0, x1, y1, col, d = [7, 3, 2, 3]) => { g.setLineDash(d); g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]); };
    S.frame = () => {
      g.drawImage(paper, 0, 0, w, h); g.lineCap = g.lineJoin = 'round'; const th = q * TW, y1 = TOP + L0 + z * AZ, nut = nutR(), E = share();
      dash(DXc, TOP - 34, DXc, TOP + L0 + AZ + BHH + (nar ? 22 : 38), K.soft); 
      // ばね：上は固定、下は重りと一緒に回る。巻き数が、ねじれの分だけ増減する
      const N = TURN * 22, tot = TURN * TAU + th, sr = SR * (1 - .05 * q), B = new Path2D(), F = new Path2D(); let bo = false, fo = false; for (let i = 0; i <= N; i++){ const u = i / N, a = u * tot, e = Math.min(1, u * TURN * .8, (1 - u) * TURN * .8), x = DXc + Math.sin(a) * sr * e, y = lerp(TOP - 5, y1 - 7, u) + Math.cos(a) * sr * .16 * e; if (Math.cos(a) < 0){ bo ? B.lineTo(x, y) : B.moveTo(x, y); bo = true; if (fo){ F.lineTo(x, y); fo = false; } } else { fo ? F.lineTo(x, y) : F.moveTo(x, y); fo = true; if (bo){ B.lineTo(x, y); bo = false; } } }
      const wr = nar ? 4.4 : 5.4; g.strokeStyle = K.soft; g.lineWidth = wr; g.stroke(B); g.strokeStyle = '#dfe4da'; g.lineWidth = wr - 2.4; g.stroke(B); g.strokeStyle = K.ink; g.lineWidth = wr; g.stroke(F); g.strokeStyle = '#fbfcf6'; g.lineWidth = wr - 2.6; g.stroke(F);
      // 重りと4本の腕。奥の腕 → 胴 → 手前の腕の順に描く
      const cy = y1 + BHH * .5, arms = [0, 1, 2, 3].map(i => { const a = th + i * PI / 2 + .5; return { a, i, x:Math.sin(a), d:Math.cos(a) }; }).sort((a, b) => a.d - b.d);
      const arm = (m) => { const red = m.i === 0, x0 = DXc + m.x * BRR * .96, y0 = cy + m.d * BRR * TILT, X = DXc + m.x * ARM, Y = cy + m.d * ARM * TILT, n = .72 * nut, nx = DXc + m.x * ARM * n, ny = cy + m.d * ARM * n * TILT, r = (nar ? 7.5 : 14) * (1 + m.d * .16); g.strokeStyle = red ? K.red : K.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(X, Y); g.stroke(); g.fillStyle = red ? '#f3b7a4' : '#fbfcf6'; g.lineWidth = 1.8; const wd = r * (.62 + .5 * Math.abs(m.x)); g.beginPath(); g.roundRect(nx - wd, ny - r, wd * 2, r * 2, 2.5); g.fill(); g.stroke(); g.lineWidth = 1; g.beginPath(); for (const k of [-.33, .33]){ g.moveTo(nx + wd * k, ny - r); g.lineTo(nx + wd * k, ny + r); } g.stroke(); };
      arms.filter(m => m.d < 0).forEach(arm); g.fillStyle = '#fbfcf6'; g.strokeStyle = K.ink; g.lineWidth = 2.2; g.beginPath(); g.moveTo(DXc - BRR, y1); g.lineTo(DXc - BRR, y1 + BHH); g.ellipse(DXc, y1 + BHH, BRR, BRR * TILT, 0, PI, 0, true); g.lineTo(DXc + BRR, y1); g.fill(); g.stroke();
      g.lineWidth = 1; g.strokeStyle = K.ink; g.beginPath(); for (let i = 0; i < 28; i++){ const a = th + i / 28 * TAU; if (Math.cos(a) <= 0) continue; const x = DXc + Math.sin(a) * BRR, y = Math.cos(a) * BRR * TILT; g.moveTo(x, y1 + y + 2); g.lineTo(x, y1 + BHH + y - 1); } g.stroke(); { const a = th + .5, hw = .2, p = (q) => [DXc + Math.sin(q) * BRR, Math.cos(q) * BRR * TILT]; if (Math.cos(a) > -.1){ const [xa, ya] = p(a - hw), [xb, yb] = p(a + hw); g.fillStyle = K.red; g.beginPath(); g.moveTo(xa, y1 + ya); g.lineTo(xb, y1 + yb); g.lineTo(xb, y1 + BHH + yb); g.lineTo(xa, y1 + BHH + ya); g.fill(); } } g.lineWidth = 2.2; g.fillStyle = '#e6eadc'; g.beginPath(); g.ellipse(DXc, y1, BRR, BRR * TILT, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = K.ink; g.beginPath(); g.ellipse(DXc, y1 - 2, 6, 3, 0, 0, TAU); g.fill(); g.fillRect(DXc - 2, y1 - 9, 4, 8); arms.filter(m => m.d >= 0).forEach(arm);
      // 上下の幅（いまのゆれの大きさ）
      const az = Math.sqrt(z * z + vz * vz / W / W), aq = Math.sqrt(q * q + vq * vq / W / W), xl = DXc - ARM - (nar ? 14 : 26), c0 = TOP + L0 + BHH / 2; g.strokeStyle = K.ink; g.lineWidth = 2; g.beginPath(); for (const s of [-1, 1]){ g.moveTo(xl - 6, c0 + s * az * AZ); g.lineTo(xl + 6, c0 + s * az * AZ); } g.moveTo(xl, c0 - az * AZ); g.lineTo(xl, c0 + az * AZ); g.stroke(); g.fillStyle = K.ink; g.beginPath(); g.arc(xl, c0 + z * AZ, 4.5, 0, TAU); g.fill();
      // 上から見た図：回る幅
      dash(PX - PR * 1.25, PY, PX + PR * 1.25, PY, K.soft); dash(PX, PY - PR * 1.25, PX, PY + PR * 1.25, K.soft); const sw = aq * TW, a0 = PI / 2 - .5; g.fillStyle = 'rgba(197,50,29,.15)'; g.beginPath(); g.moveTo(PX, PY); g.arc(PX, PY, PR * 1.12, a0 - sw, a0 + sw); g.closePath(); if (sw > .02) g.fill();
      for (let i = 0; i < 4; i++){ const a = a0 - th - i * PI / 2, red = i === 0, ca = Math.cos(a), sa = Math.sin(a), n = PR * .72 * nut; g.strokeStyle = red ? K.red : K.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(PX, PY); g.lineTo(PX + ca * PR, PY + sa * PR); g.stroke(); g.save(); g.translate(PX + ca * n, PY + sa * n); g.rotate(a); g.fillStyle = red ? '#f3b7a4' : '#fbfcf6'; g.lineWidth = 1.8; const r = PR * .115; g.beginPath(); g.roundRect(-r * .8, -r, r * 1.6, r * 2, 2); g.fill(); g.stroke(); g.restore(); } g.fillStyle = '#fbfcf6'; g.strokeStyle = K.ink; g.lineWidth = 2.2; g.beginPath(); g.arc(PX, PY, PR * .34, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(PX, PY, PR * .22, 0, TAU); g.lineWidth = 1; g.stroke(); text('上から見た図', PX, nar ? PY - PR * 1.25 - 9 : PY + PR * 1.25 + 14, K.ink, 'center');
      // 記録：上下（藍）と、ねじれ（朱）
      const gx = nar ? 14 : w * .59, gw = nar ? w - 28 : w * .375, gh = nar ? h * .068 : h * .135, ys = nar ? [h * .665, h * .845] : [h * .33, h * .69]; [[1, '上下のゆれ', K.ink], [2, 'ねじれのゆれ', K.red]].forEach(([k, lb, col], i) => { const y = ys[i]; g.strokeStyle = 'rgba(28,44,85,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(gx, y); g.lineTo(gx + gw, y); g.stroke(); text(lb, gx, y - gh - 11, col); g.strokeStyle = col; g.lineWidth = nar ? 1.8 : 2.2; g.beginPath(); let f = false; for (const p of HZ){ const x = gx + gw * (1 - (clock - p[0]) / SEC); if (x < gx) continue; f ? g.lineTo(x, y - p[k] * gh * (k === 1 ? -1 : 1)) : g.moveTo(x, y - p[k] * gh * (k === 1 ? -1 : 1)); f = true; } g.stroke(); const v = i ? q : -z; g.fillStyle = col; g.beginPath(); g.arc(gx + gw, y - v * gh, 4, 0, TAU); g.fill(); });
      const by = nar ? h - 15 : h - 28; g.fillStyle = K.ink; g.fillRect(gx, by - 5, gw * (1 - E), 10); g.fillStyle = K.red; g.fillRect(gx + gw * (1 - E), by - 5, gw * E, 10); text('勢いの分け前', gx, by - (nar ? 14 : 17), K.ink);
      const off = st && Math.abs(st.d) >= 5; say(g, nar, E > .86 ? '上下が消え、ねじれだけが残る' : E < .14 && !off ? '上下にゆれる' : off ? '速さが合わず、一部しか移らない' : trend > 0 ? '上下の勢いが、ねじれへ移る' : 'ねじれの勢いが、上下へ戻る', K.ink); };
  }, { bg:'#eef1e4', still:1.6, label:'方眼紙の図面。ばねにつるした4本腕の重りが、上下のゆれとねじれのゆれを交互にくり返す', cls:'mx-s-string-wil' });
    st = MX.panel(el, [['d', '腕の重りの位置', -10, 10, 1, 0, v => v === 0 ? 'ちょうど' : v > 0 ? `外へ ${v}` : `内へ ${-v}`]]); return off; },
  recipe:[['ゆれの速さ', '上下もねじれも、1秒に0.92回。2つをぴったり同じにする'], ['入れ替わり', '上下 → ねじれ → 上下 と戻るまで約9秒'], ['大きさ', '上下は最大で高さの約1割。ねじれは左右に約155°ずつ'], ['つなぎ方', '上下の位置がねじれを、ねじれの角度が上下を、おたがいに少しだけ押す'], ['腕の重り', '外へ動かすと、ねじれがゆっくりになる。2つの速さが合わず、勢いの一部しか移らない'], ['色', '方眼紙 #eef1e4・藍 #1c2c55（上下）・朱 #c5321d（ねじれ）']],
  reduce:'上下がほとんど消え、ねじれだけが大きい瞬間の1枚で止めます。',
  prompt:`ばねにつるした重りの「上下のゆれ」と「ねじれのゆれ」が入れ替わる動きを、方眼紙に描いた図面のような Canvas 2D の絵で作ってください。
・左：天井から長いばね（17巻き）、その下に円柱の重り。重りからは腕が4本出て、先に小さな重りが付く。1本だけ朱色にして、回転が見えるようにする。線は藍 #1c2c55、紙は #eef1e4 に緑の細い方眼。
・中央：同じ重りを上から見た図。いまの回る幅を、うすい朱の扇で示す。
・右：上下のゆれ（藍）とねじれのゆれ（朱）の記録の線。右端がいま。その下に「勢いの分け前」の帯を置き、藍と朱の割合で見せる。
・計算：上下 z とねじれ q を、z'' = −W²z − C·q、q'' = −b²q − C·z で進める。W は1秒に0.92回、C は約9秒で行って戻る強さ（C = 2π÷9×W）。形を時間で決め打ちしない。
・見せ場は、上下が止まり、その場で左右に約155°ずつ回るだけになる瞬間。ばねの巻きも、回った分だけ増減させる。
・つまみで腕の重りの位置を変えると b = W÷位置の倍率 になり、速さが合わなくなって、一部しか入れ替わらない。
・字幕は、2つの勢いの割合から決める。実物はだんだん弱まるが、この絵では勢いを一定に保って続ける。スマホの幅では、ばねと上から見た図を上に、記録を下に並べる。`,
  code:`const W = 2 * Math.PI * .92, C = 2 * Math.PI / 9 * W;   // 速さと、つなぐ強さ
const b = W / armPos;                                   // 腕の重りの位置（1でちょうど同じ速さ）
vz += (-W * W * z - C * q) * dt;                        // 上下：ねじれに少し押される
vq += (-b * b * q - C * z) * dt;                        // ねじれ：上下に少し押される
z += vz * dt;  q += vq * dt;
const up = vz * vz + W * W * z * z, turn = vq * vq + b * b * q * q;
const share = turn / (up + turn);                       // 0＝上下だけ、1＝ねじれだけ` });

/* ---------- 9. つり橋のねじれ（3D） ---------- 上下の波とねじれ、2つのゆれの大きさを別々に育てる */
items.push({ name:'つり橋のねじれ：波打つ道が、ねじれに変わる', en:'Bridge Torsional Flutter', h:480, wide:true, tags:['3D', 'つり橋', 'ゆれが育つ', '状態の切り替え'],
  desc:'1940年に強い風で落ちた、アメリカのつり橋の記録をもとにした動きです。見本は、いちばん大きくねじれた所から始まります。<b>左半分と右半分が反対に傾き、道がリボンのようにねじれます</b>。風が弱まるといったん静まり、次は上下の波だけ。そして、<b>まん中でケーブルを止めている朱色の金具がずれると、またねじれに変わります</b>。丸い窓は、その金具と元の位置を大きくした物です。ずれる瞬間だけ、少しゆっくり見せます。小さなきっかけで動き方がまるごと変わる場面の、参考になります。本物はねじれたあとに落ちましたが、見本では風が弱まり、もとに戻ります。',
  init:(el) => { let st; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, L = 30, BW = 1.9, NS = 90, X0 = -9, X1 = 41, PV = 1.7, PT = 2.6, TMAX = .74, VMAX = .4, HT = 4.6, HM = .34; S.sun.shadow.mapSize.set(512, 512);
    const fog = new T.Color('#d3d4c4'), sky = new T.CanvasTexture(sprite(4, 256, 1, (g) => { const v = g.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, '#86a9b4'); v.addColorStop(.34, '#e3dcc4'); v.addColorStop(1, '#d3d4c4'); g.fillStyle = v; g.fillRect(0, 0, 4, 256); })); sky.colorSpace = T.SRGBColorSpace; S.scene.background = sky; S.scene.fog = new T.Fog(fog, 24, 90);
    // 海峡の水と、霧の向こうの岸
    const wv = sprite(512, 512, 1, (g) => { g.fillStyle = '#46706f'; g.fillRect(0, 0, 512, 512); const R = rng(9); for (let i = 0; i < 1500; i++){ const x = R() * 512, y = R() * 512, l = 8 + R() * 34; g.strokeStyle = R() < .5 ? `rgba(200,216,208,${.05 + R() * .2})` : `rgba(38,60,58,${.06 + R() * .2})`; g.lineWidth = .8 + R() * 1.8; for (const ox of [-512, 0, 512]){ g.beginPath(); g.moveTo(x + ox, y); g.quadraticCurveTo(x + ox + l / 2, y - 3 - R() * 3, x + ox + l, y); g.stroke(); } } }), wt = new T.CanvasTexture(wv); wt.colorSpace = T.SRGBColorSpace; wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(16, 16); wt.anisotropy = 8; const sea = S.add(new T.PlaneGeometry(150, 150), new T.MeshBasicMaterial({ map:wt })); sea.material.color.setScalar(1.75); sea.rotation.x = -PI / 2; sea.rotation.z = PI / 2; sea.position.set(20, -7, 0); sea.castShadow = sea.receiveShadow = false;
    const hills = [], hill = (x, col, sd, top) => { const c = sprite(1024, 160, 1, (g) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 160); for (let i = 0; i <= 256; i++) g.lineTo(i * 4, 160 - top * (60 + 70 * fbm(i / 60 + sd, sd)) - 5 * noise(i / 2.2, sd)); g.lineTo(1024, 160); g.fill(); }), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = S.add(new T.PlaneGeometry(300, 16), new T.MeshBasicMaterial({ map:t, transparent:true, fog:false })); m.rotation.y = -PI / 2; m.castShadow = m.receiveShadow = false; hills.push([m, x]); }; hill(80, '#a3b8b6', 3, 1.05); hill(72, '#7f9c9c', 11, .7);
    // 塔
    const steel = S.mat('#4f7f6c', .6, .2); for (const x of [0, L]) for (const z of [-1, 1]){ const g = S.group(); g.position.x = x; const leg = S.box3(.42, 13.4, .34, steel, .04, g); leg.position.set(0, -1.0, z * 2.3); if (z > 0) for (const [y, hh] of [[5.2, .5], [3.6, .34], [-1.3, .5], [-4.6, .4]]) S.box3(.3, hh, 4.6, steel, .03, g).position.set(0, y, 0); S.box3(.6, .24, .5, steel, .04, g).position.set(0, 5.72, z * 2.15); }
    // 道：断面の角ごとに面を分けた帯。路面だけ絵を張る
    const rd = sprite(256, 256, 1, (g) => { g.fillStyle = '#4b4f50'; g.fillRect(0, 0, 256, 256); const R = rng(4); for (let i = 0; i < 2600; i++){ g.fillStyle = R() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.09)'; g.fillRect(R() * 256, R() * 256, 3, 2); } g.fillStyle = '#c9c7ba'; g.fillRect(0, 0, 256, 30); g.fillRect(0, 226, 256, 30); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 30, 256, 3); g.fillRect(0, 223, 256, 3); g.fillRect(0, 0, 3, 30); g.fillRect(0, 226, 3, 30); g.fillStyle = '#f0b429'; g.fillRect(0, 122, 256, 12); }), rt = new T.CanvasTexture(rd); rt.colorSpace = T.SRGBColorSpace; rt.wrapS = T.RepeatWrapping; rt.anisotropy = 8;
    const mk = (prof, mat) => { const n = prof.length - 1, pos = new Float32Array(NS * n * 6), nor = new Float32Array(NS * n * 6), uv = new Float32Array(NS * n * 4), idx = []; for (let k = 0; k < n; k++) for (let i = 0; i < NS; i++){ const o = (k * NS + i) * 2; uv[o * 2] = uv[o * 2 + 2] = (X0 + (X1 - X0) * i / (NS - 1)) / 1.1; uv[o * 2 + 1] = 0; uv[o * 2 + 3] = 1; if (i < NS - 1) idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(idx); const m = S.add(g, mat); m.frustumCulled = false; return () => { for (let k = 0; k < n; k++){ const [az, ay] = prof[k], [bz, by] = prof[k + 1], l = Math.hypot(bz - az, by - ay), nz = (by - ay) / l * -1, ny = (bz - az) / l; for (let i = 0; i < NS; i++){ const o = (k * NS + i) * 6, x = X0 + (X1 - X0) * i / (NS - 1), y = DY[i], c = CO[i], s = SI[i]; pos[o] = pos[o + 3] = x; pos[o + 1] = y + ay * c + az * s; pos[o + 2] = az * c - ay * s; pos[o + 4] = y + by * c + bz * s; pos[o + 5] = bz * c - by * s; nor[o] = nor[o + 3] = -SL[i]; nor[o + 1] = nor[o + 4] = ny * c + nz * s; nor[o + 2] = nor[o + 5] = nz * c - ny * s; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }; };
    const DY = new Float32Array(NS), CO = new Float32Array(NS), SI = new Float32Array(NS), SL = new Float32Array(NS), road = mk([[-BW, .02], [BW, .02]], new T.MeshStandardMaterial({ map:rt, roughness:.9, side:T.DoubleSide })), GD = .36, gir = new T.MeshStandardMaterial({ color:0x6d8878, roughness:.6, metalness:.2, side:T.DoubleSide }), e = BW, girder = [mk([[-e - .07, -GD], [-e - .07, .16], [-e, .16], [-e, -GD]], gir), mk([[e, -GD], [e, .16], [e + .07, .16], [e + .07, -GD]], gir), mk([[-e, -.12], [e, -.12]], gir)];
    // ケーブル・つり材・外灯
    const cm = S.mat('#42564c', .55, .3), NC = 46, cab = [-1, 1].map(() => tube(S, NC, .062, cm, 5)), side = [-1, 1].flatMap(z => [[X0 - 4, -4, 0, 1], [L, 0, X1 + 4, -4]].map(() => tube(S, 12, .062, cm, 8))); [-1, 1].forEach((z, k) => { for (let i = 0; i < 12; i++){ const u = i / 11; side[k * 2].put(i, lerp(X0 - 4, 0, u), 5.7 - (1 - u) * 6.4 - .5 * Math.sin(u * PI), z * (BW + .1)); side[k * 2 + 1].put(i, lerp(L, X1 + 4, u), 5.7 - u * 6.4 - .5 * Math.sin(u * PI), z * (BW + .1)); } side[k * 2].done(); side[k * 2 + 1].done(); });
    const NH = 34, hang = new T.InstancedMesh(new T.CylinderGeometry(.016, .016, 1, 4), cm, NH * 2), LP = 11, pole = new T.InstancedMesh(new T.CylinderGeometry(.022, .034, 1.05, 6).translate(0, .52, 0), S.mat('#2e3d37', .5, .4), LP * 2), lamp = new T.InstancedMesh(new T.SphereGeometry(.085, 10, 8).translate(0, 1.1, 0), new T.MeshStandardMaterial({ color:0xfff3d2, emissive:0xffe2a0, emissiveIntensity:.55, roughness:.4 }), LP * 2); for (const m of [hang, pole, lamp]){ m.frustumCulled = false; m.castShadow = m === pole; S.scene.add(m); }
    // まん中の止め具（朱）。ずれると、ケーブルにそって前後に動く。白い輪2つは、元の位置の印
    const band = [-1, 1].map(z => { const b = z > 0 ? 2.1 : 1, g = S.group(), c = S.cyl(.13 * b, .38 * b, S.mat(z > 0 ? '#e0402a' : '#42564c', .5, .1), 20, g); c.rotation.z = PI / 2; for (const x of [-.13, .13]){ const r = S.cyl(.165 * b, .07 * b, S.mat(z > 0 ? '#a82d18' : '#2e3d37', .5, .1), 20, g); r.rotation.z = PI / 2; r.position.x = x * b; } return g; }), mark = S.group(); for (const x of [-.52, .52]){ const r = S.cyl(.2, .12, new T.MeshStandardMaterial({ color:0xffffff, emissive:0x8a8a80, roughness:.6 }), 20, mark); r.rotation.z = PI / 2; r.position.x = x; }
    // 風：橋を横切って流れる白い筋。風の強さで濃さが変わる
    const WN = nar ? 18 : 30, wr = rng(31), ws = [...Array(WN)].map(() => [-6 + wr() * 40, -3 + wr() * 9, wr() * 34, 1.2 + wr() * 2.2]), wp = new Float32Array(WN * 6), wg = new T.BufferGeometry(); wg.setAttribute('position', new T.BufferAttribute(wp, 3)); const wm = new T.LineBasicMaterial({ color:0xffffff, transparent:true, opacity:.6, depthWrite:false }), wl = new T.LineSegments(wg, wm); wl.frustumCulled = false; S.scene.add(wl); let wz = 0;
    // 状態：aV 上下の波、aT ねじれ（どちらも0〜1）、slip 止め具のずれ、wind 風
    let aV = 0, aT = .95, slip = 1, wind = 1, clock = 6.4, pv = .8, pt = 1.1; const LOOP = 18.4, SLIP = 1.1, CALM = 9.4, FIX = 13.6;   // はじめの画面から、ねじれている
    S.sim = (dt) => { if (clock > SLIP - .15 && clock < SLIP + .45) dt *= .3;   // 止め具がずれる所だけ、ゆっくり見せる
      clock = (clock + dt) % LOOP; wz += dt * (3 + 9 * wind); const broke = clock > SLIP && clock < FIX; wind += ((clock > CALM && clock < FIX ? 0 : 1) - wind) * Math.min(1, dt * 1.5); slip += ((broke ? 1 : 0) - slip) * Math.min(1, dt * (broke ? 9 : 2.2));
      const gT = wind * slip * 2.3 - .65, gV = wind * (1 - slip) * 2.4 - .8; if (aT < .03 && slip > .5 && wind > .5) aT = .03; if (aV < .03 && slip < .3 && wind > .5) aV = .03; aT += aT * (gT > 0 ? gT * (1 - aT * aT) : gT) * dt; aV += aV * (gV > 0 ? gV * (1 - aV * aV) : gV) * dt; pv += TAU / PV * dt; pt += TAU / PT * dt; };
    const V = (x) => x < 0 || x > L ? .1 * aV * Math.sin(pv) * Math.sin((x < 0 ? x / X0 : (x - L) / (X1 - L)) * PI) : VMAX * aV * Math.sin(5 * PI * x / L) * Math.sin(pv), Th = (x) => x < 0 || x > L ? 0 : TMAX * aT * Math.sin(TAU * x / L) * Math.sin(pt), M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), D = new T.Vector3(), U = new T.Vector3(0, 1, 0), Z = new T.Vector3(1, 1, 1), AX = new T.Vector3(1, 0, 0), hgt = (x) => HM + HT * (2 * x / L - 1) ** 2 + (x < L ? 0 : 0), camy = (x) => .5 * Math.sin(clamp(x / L) * PI);
    const views = nar ? [[[-22, 15.5, 12], [8.8, 1.5, 0], 44], [[.9, 6.4, .9], [9.2, .2, 0], 66]] : [[[6.5, 7, 20.5], [13.3, .5, 0], 41], [[.9, 4.9, 1.1], [10, .35, 0], 52]]; let vw = -1;
    S.frame = (dt, t) => { const v = st ? st.v : 0; if (v !== vw){ vw = v; const [p, q, f] = views[v]; S.cam.position.set(...p); S.cam.fov = f; S.cam.lookAt(...q); S.cam.updateProjectionMatrix(); const l = Math.hypot(q[0] - p[0], q[2] - p[2]), dx = v ? 1 : (q[0] - p[0]) / l, dz = v ? 0 : (q[2] - p[2]) / l; for (const [m, d] of hills){ m.position.set(dx * d, 1, dz * d); m.rotation.y = Math.atan2(-dx, -dz); } }
      wt.offset.x = -t * .012; for (let i = 0; i < NS; i++){ const x = X0 + (X1 - X0) * i / (NS - 1), a = Th(x); DY[i] = V(x) + camy(x); CO[i] = Math.cos(a); SI[i] = Math.sin(a); SL[i] = (V(x + .05) + camy(x + .05) - DY[i]) / .05; } road(); girder.forEach(f => f());
      const edge = (x, s) => V(x) + camy(x) + s * BW * Math.sin(Th(x)), E = BW + .1; shift = slip * (1.05 + .5 * aT * Math.sin(pt)); wm.opacity = .62 * wind; ws.forEach(([x, y, z, l], i) => { const Z0 = 16 - mod(z + wz, 34); wp.set([x, y, Z0, x - l * .35, y, Z0 + l], i * 6); }); wg.attributes.position.needsUpdate = true; mark.position.set(L / 2, edge(L / 2, 1) + hgt(L / 2), E); [-1, 1].forEach((s, k) => { for (let i = 0; i < NC; i++){ const x = L * i / (NC - 1); cab[k].put(i, x, edge(x, s) + hgt(x) + .02 * 0, s * E); } cab[k].done();
        for (let i = 0; i < NH; i++){ const x = L * (i + 1) / (NH + 1), a = Th(x), y0 = edge(x, s) + .1, z0 = s * E * Math.cos(a), y1 = edge(x, s) + hgt(x), z1 = s * E; D.set(0, y1 - y0, z1 - z0); const l = D.length(); D.divideScalar(l); hang.setMatrixAt(k * NH + i, M.compose(P.set(x, (y0 + y1) / 2, (z0 + z1) / 2), Q.setFromUnitVectors(U, D), one.set(1, l, 1))); }
        for (let i = 0; i < LP; i++){ const x = 1.6 + (L - 3.2) * i / (LP - 1), a = Th(x), z = s * (BW - .16); M.compose(P.set(x, V(x) + camy(x) + z * Math.sin(a), z * Math.cos(a)), Q.setFromAxisAngle(AX, -a), Z); pole.setMatrixAt(k * LP + i, M); lamp.setMatrixAt(k * LP + i, M); }
        const bx = L / 2 + (s > 0 ? shift : 0); band[k].position.set(bx, edge(bx, s) + hgt(bx), s * E); }); hang.instanceMatrix.needsUpdate = pole.instanceMatrix.needsUpdate = lamp.instanceMatrix.needsUpdate = true; };
    let shift = 0; const LR = nar ? 45 : 58, lens = sprite(LR * 2 + 8, LR * 2 + 8, 2, (c) => { const r = LR, m = r + 4, ox = m - r * .48, hw = r * .25, hh = r * .27; c.beginPath(); c.arc(m, m, r, 0, TAU); c.save(); c.clip(); c.fillStyle = '#eef2ea'; c.fillRect(0, 0, m * 2, m * 2); c.fillStyle = '#7d968b'; for (let i = -2; i < 3; i++) c.fillRect(m + i * r * .4 + 4, m, 2, r); c.fillStyle = '#33473d'; c.fillRect(0, m - r * .075, m * 2, r * .15);
      c.setLineDash([4, 3]); c.strokeStyle = '#14261f'; c.lineWidth = 1.5; c.strokeRect(ox - hw, m - hh, hw * 2, hh * 2); c.setLineDash([]); c.fillStyle = '#eef2ea'; c.fillRect(m - r * .14 - 32, m + r * .62 - 9, 64, 18); c.font = `700 12px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#14261f'; c.fillText('元の位置', m - r * .14, m + r * .62); c.restore(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(m, m, r, 0, TAU); c.stroke(); }), one = new T.Vector3();
    const pj = new T.Vector3(), v0 = () => st && st.v; S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); const s = wind < .5 && aT + aV <= .14 ? '橋が静まる' : wind < .5 && aT < .9 ? '風が弱まり、ゆれがおさまる' : aT > .8 ? (nar || v0() ? '手前と奥が、反対にねじれる' : '左と右が、反対にねじれる') : aT > .12 ? 'ねじれが、どんどん育つ' : slip > .4 ? 'まん中の止め具がずれた' : aV < .5 ? '風が吹き、道が波打ちはじめる' : '道が上下に波打つ'; say(c, nar, s, '#14261f');
      // 丸い拡大窓：止め具と、元の位置の印
      { const r = LR, mx = nar ? 62 : v0() ? 92 : w * .46, my = nar ? 104 : v0() ? 128 : 78, u = r * .62, ox = mx - r * .48; pj.copy(band[1].position).project(S.cam); const tx = (pj.x + 1) / 2 * w, ty = (1 - pj.y) / 2 * h, d = Math.hypot(tx - mx, ty - my) || 1; c.strokeStyle = '#fff'; c.lineWidth = 2; if (d > r + 12 && pj.z < 1){ c.beginPath(); c.moveTo(mx + (tx - mx) / d * r, my + (ty - my) / d * r); c.lineTo(tx - (tx - mx) / d * 12, ty - (ty - my) / d * 12); c.stroke(); }
        const hw = r * .25, hh = r * .27, X = ox + shift * u; c.drawImage(lens, mx - r - 4, my - r - 4, r * 2 + 8, r * 2 + 8); c.fillStyle = '#e0402a'; c.fillRect(X - hw, my - hh, hw * 2, hh * 2); c.fillStyle = '#a82d18'; c.fillRect(X - hw * .62, my - hh * 1.25, hw * .36, hh * 2.5); c.fillRect(X + hw * .26, my - hh * 1.25, hw * .36, hh * 2.5); }
      // 切り口の図：手前の4分の1の所を、橋の向きに見る。うすい扇は、いまのゆれ幅
      const R = nar ? 46 : 58, cx = nar ? w - R - 22 : w - R - 34, cy = h - R * .72 - (nar ? 36 : 44), a = Th(L / 4), dy = V(L / 4) * 34, am = TMAX * aT; c.fillStyle = 'rgba(238,243,238,.93)'; c.beginPath(); c.roundRect(cx - R - 12, cy - R * .72 - 26, R * 2 + 24, R * 1.44 + 52, 6); c.fill(); c.font = `700 12px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#14261f'; c.fillText('道の切り口', cx, cy - R * .72 - 11); c.strokeStyle = 'rgba(20,38,31,.35)'; c.lineWidth = 1; c.setLineDash([4, 3]); c.beginPath(); c.moveTo(cx - R, cy); c.lineTo(cx + R, cy); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(224,64,42,.2)'; for (const o of [0, PI]){ c.beginPath(); c.moveTo(cx, cy - dy); c.arc(cx, cy - dy, R * .86, o - am, o + am); c.fill(); } c.save(); c.translate(cx, cy - dy); c.rotate(-a); c.strokeStyle = '#3f5e50'; c.lineWidth = 5; c.beginPath(); const q = R * .86; c.moveTo(-q, -9); c.lineTo(-q, 13); c.moveTo(q, -9); c.lineTo(q, 13); c.moveTo(-q, 0); c.lineTo(q, 0); c.stroke(); c.restore(); c.fillStyle = '#d98f00'; c.beginPath(); c.arc(cx, cy - dy, 4.5, 0, TAU); c.fill(); c.fillStyle = '#14261f'; c.fillText(`ゆれ幅 ±${Math.round(am * 180 / PI)}°`, cx, cy + R * .72 + 13); c.restore(); };
  }, { cam:[6.5, 7, 20.5], target:[13.3, .5, 0], fov:41, env:.75, sun:1.7, sunColor:0xfff4df, sunAt:[-6, 14, 9], shadow:16, orbit:false, fit:1, still:1.5, bg:'#d3d4c4', label:'朝の海峡にかかるつり橋を横から見た3D。道が波打ち、まん中の止め具がずれると、左右に大きくねじれる', cls:'mx-s-string-bridge' });
    st = MX.panel(el, [['v', '見る所', ['横から', '道の上から'], 0]]); return off; },
  recipe:[['上下の波', '1.7秒で1往復。橋の長さに山と谷が合わせて5つ'], ['ねじれ', '2.6秒で1往復、最大 約42°（記録では5秒ごと、最大45°。約2倍の速さで見せている）'], ['育ち方', '風から勢いをもらう分が、弱まる分より多い間だけ大きくなる。小さいほど増え方もゆっくりで、上限で止まる'], ['切り替わり', '止め具がずれると、上下は弱まり、ねじれが育つ側になる。約3秒で最大近くまで育つ'], ['静まり方', 'ゆれ幅は、風が弱まってから約4秒かけて ±42° から ±5° ほどに減る'], ['1周', '約20秒。ねじれ 約8秒 → 風が弱まり静まる 約4秒 → 上下の波 約6秒 → 止め具がずれる（戻るのは、くり返して見せるための作り話）'], ['ずれる瞬間', '約2秒の間だけ、0.3倍の速さにする'], ['色', '空 #86a9b4 → #e3dcc4・海 #46706f・鉄 #4f7f6c・道の線 #f0b429・ずれる止め具 #e0402a']],
  reduce:'ねじれが最大に近い1枚で止めます。',
  prompt:`朝の海峡にかかるつり橋の道が、上下の波から左右のねじれへ移る動きを、three.js の3Dで作ってください。
・場面：青から生成りへ変わる朝の空（#86a9b4 → #e3dcc4）、青緑の水面 #46706f、向こう岸のうすい影。橋を横切る白い風の筋（風の強さで濃さを変える）。鉄の塔が2本、ケーブル2本、つり材、低い外灯の列。道はまん中に黄色い線 #f0b429。カメラは斜め横の少し上から、2本の塔と橋の全体を入れる。「道の上から」のボタンで、塔から道を見下ろす向きに変えられる。
・道の形：x を橋の長さ L の中の位置として、
　上下 = 0.4·aV·sin(5πx/L)·sin(2πt/1.7)、傾き = 42°·aT·sin(2πx/L)·sin(2πt/2.6)。
　傾きは手前と奥で反対になり、まん中（x = L/2）はいつも0。外灯・つり材・ケーブルも、同じ値から動かす。
・aV と aT（0〜1）は時間で決めず、少しずつ育てる：a += a·(もらう勢い − 弱まる分)·(1 − a²)·dt。止め具がずれる前は aV だけが育ち、ずれた後は aV が弱まって aT が育つ。
・きっかけ：手前のケーブルのまん中に、大きな朱色の止め具 #e0402a を付け、元の位置に白い輪の印を残す。これがずれて、ケーブルにそって前後に動く。同じ値で動く丸い拡大窓を空の所に置き、元の位置は点線の枠で示す。ずれる瞬間は0.3倍の速さにする。
・はじめの1枚から、いちばん大きくねじれた所を見せる。片側は路面、もう片側は裏が見え、道がリボンのようになる。右下に「道の切り口」の図を置き、ゆれ幅（±の角度）を、うすい扇と数字で出す。
・最後は風が弱まり、約4秒かけてゆれが小さくなって、また上下の波に戻る。約20秒で1周。字幕は aV・aT・止め具のずれ・風の値から決める。スマホの幅では、手前の塔の外の高い所から、2本の塔が切れずに入る距離で見て、橋を斜めに長く入れる。`,
  code:`// 0〜1の「ゆれの大きさ」を、勢いの差で育てる
const gainV = wind * (1 - slip) * 2.4 - .8;    // 止め具が無事な間は、上下が育つ
const gainT = wind * slip * 2.3 - .65;         // ずれると、ねじれが育つ
const grow = (a, g) => a + a * (g > 0 ? g * (1 - a * a) : g) * dt;
aV = grow(aV, gainV);  aT = grow(aT, gainT);
// 道の1点（x：橋の長さの方向、z：幅の方向）の高さ
const lift = .4 * aV * Math.sin(5 * Math.PI * x / L) * Math.sin(2 * Math.PI * t / 1.7);
const roll = .74 * aT * Math.sin(2 * Math.PI * x / L) * Math.sin(2 * Math.PI * t / 2.6);
const y = lift + z * Math.sin(roll);           // z = 0（まん中の線）は、ねじれても動かない` });

TABS.push({ id:'string', label:'弦と振動', icon:'〰', intro:'弦・振り子・ばね・鐘・太鼓・つり橋。ゆれが<b>走る、入れ替わる、うつる、育つ</b>瞬間を、9つの見本で見られます。形は、どれも式か小さな計算で出しています。目で追えるように、本物より遅く、ゆれを大きくした物があります（ちがいは各見本の「数値のメモ」と出典に書きました）。',
  sections:[{ title:'張る・つるす・ゆらす', note:'弦、振り子、ばね。くり返すゆれが、別の形に変わっていきます。', layout:'cards lg', items:[0, 1, 2, 7].map(i => items[i]) },
    { title:'物の中を、ゆれが伝わる', note:'ばね、鎖、鐘、太鼓、橋。1か所の動きが、全体へ広がります。', layout:'cards lg', items:[3, 4, 5, 6, 8].map(i => items[i]) }] });

const CK = '2026年12月23日';
VD.annotate(TABS, {
  'はじいた弦：角が2つに分かれて走る':{ source:[['Penn State：はじいた弦の動き（英語）', 'https://www.acs.psu.edu/drussell/Demos/Pluck-Fourier/Pluck-Fourier.html']], checked:CK, verify:'角が2つに分かれて走ること、はじく所で倍音の強さが変わることを、ページの本文で確かめました。速さ・ゆれの大きさ・弱まり方は、見やすさのために決めた値です。' },
  '振り子の列：波になり、分かれ、またそろう':{ source:[['The American Ceramic Society：振り子の波（英語）', 'https://ceramics.org/ceramic-tech-today/video-friday-physics-fun-with-pendulums/']], checked:CK, verify:'「15個、60秒で51〜65回」という例を本文で読みました。この見本は30秒で25〜39回にした、自作の割りふりです。並び方を流れる紙に写す見せ方も自作で、実演の道具にはありません。' },
  'ハーモノグラフ：振り子が描く花の線':{ source:[['Wikipedia：Harmonograph（英語）', 'https://en.wikipedia.org/wiki/Harmonograph']], checked:CK, verify:'振り子の組み合わせで線を描く仕組みと式の形を確かめました。台の作り、花びらの数の選び方、弱まる速さは自作です。' },
  '階段を下りるばね：輪が上から下へ流れる':{ source:[['arXiv：階段を下りるばねの研究（英語）', 'https://arxiv.org/abs/1403.6809']], checked:CK, verify:'論文の本文で、1段が約0.5秒という過去の測定（段の高さ5〜10cm）を読みました。見本は1段1.8秒に遅くしています。輪の形は、研究の計算をそのまま使わず、絵に合わせて作りました。' },
  '鎖の噴水：引かれた鎖が、ふちより高く跳ぶ':{ source:[['arXiv：鎖の噴水の研究（英語）', 'https://arxiv.org/abs/1310.4056']], checked:CK, verify:'跳ぶ高さが落ちる高さの約0.14倍になる測定と、山の形を本文で確かめました。鎖の速さを決める係数は、本文の式をもとにした自分の見積もりです。玉は見えるように大きくしています。' },
  '梵鐘のうなり：ゆれの向きが入れ替わる':{ source:[['帝塚山大学：梵鐘の音の調査（PDF）', 'https://tezukayama.repo.nii.ac.jp/record/1281/files/jinkanken27-2_sakurai.pdf'], ['John Hibbert：鐘の二重の音とうなり（英語）', 'https://www.hibberts.co.uk/doublets-or-warble-in-bells/'], ['J-STAGE：梵鐘のうなりの研究（要旨・英語）', 'https://www.jstage.jst.go.jp/article/ast/25/5/25_5_340/_article']], checked:CK, verify:'近い2つの高さの音が重なってうなること、動かない所が4つあることを本文で確かめました。J-STAGE は要旨だけ読みました。うなりの0.42回・余韻の長さ・口がゆがむ大きさ・撞いたあとに鐘全体がゆれる大きさ（約2°）は、見本のために決めた値で、特定の鐘のものではありません。' },
  '太鼓の皮：へこみが広がり、反対側に集まる':{ source:[['Penn State：丸い膜のゆれ方（英語）', 'https://www.acs.psu.edu/drussell/Demos/MembraneCircle/Circle.html']], checked:CK, verify:'まん中を打つと短い音、ふちとの間を打つと長く残る音になることを本文で確かめました。波は、ふちを止めた膜の計算で出しています。弱まり方の係数、「1000分の数秒」という本物の速さは、自分の目安です。' },
  '上下がねじれに変わる、ばねの振り子':{ source:[['Wikipedia：Wilberforce pendulum（英語）', 'https://en.wikipedia.org/wiki/Wilberforce_pendulum']], checked:CK, verify:'上下とねじれが交互に入れ替わること、腕の重りで速さを合わせることを本文で確かめました。0.92回と9秒は自作の値です。本物はだんだん弱まりますが、見本は続くようにしています。' },
  'つり橋のねじれ：波打つ道が、ねじれに変わる':{ source:[['ワシントン州交通局：落橋の日の記録（英語）', 'https://www.wsdot.wa.gov/TNBHistory/Collapse.htm'], ['ワシントン州交通局：落ちた理由（英語）', 'https://wsdot.wa.gov/tnbhistory/bridges-failure.htm']], checked:CK, verify:'上下の波のあと止め具がずれてねじれに変わったこと、約5秒ごと・最大45°という記録を本文で読みました。見本は約2倍の速さ、最大約42°で、橋を短く、道を広く描いています。育ち方の式は、風の計算ではなく簡単な作り物です。' },
});
})();
