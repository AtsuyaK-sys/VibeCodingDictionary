/* 波・弦・信号の動き表現集 — 弦と振動
   張った物・つるした物のゆれを、式か小さな計算で作る。線の形・字幕・図は、どれも同じ計算の値から決める（時刻では決めない）。 */
(function(){
const { TAU, clamp, lerp, inv, mod, ease, rng, noise, fbm } = MX, PI = Math.PI;
const FONT = '"Noto Sans JP", system-ui, sans-serif';
const items = [];
const sm = (a, b, v) => { let t = (v - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
const sprite = (w, h, d, draw) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * d)); c.height = Math.max(1, Math.ceil(h * d)); const g = c.getContext('2d'); g.scale(d, d); draw(g, c); return c; };
// 左上の1行の字幕。nar はスマホ幅
const say = (c, nar, s, color, x, y) => { c.font = `900 ${nar ? 16 : 20}px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'top'; c.fillStyle = color; c.fillText(s, x ?? (nar ? 14 : 24), y ?? (nar ? 13 : 20)); };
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
items.push({ name:'はじいた弦：角が2つに分かれて走る', en:'Plucked String Kinks', h:420, wide:true, tags:['3D', '弦', 'ためて放す', 'スローモーション'],
  desc:'弦を爪で引いて放した直後を、大きく引きのばしました。弦は弓なりにふくらむのではなく、<b>引いた所の角が2つに分かれて左右へ走り</b>、端で裏返って戻ってきます。角が通るまで、その先の弦は止まったまま。いま動いている所だけが朱に変わります。下の棒は、音に入っている倍音の強さです。はじく所を変えると、消える棒が変わります。',
  init:(el) => { let st; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, L = 8, N = 241, H = 60, AMP = nar ? 1.4 : 1.12, PER = 2.8, LOOP = 14, REL = .95, Y = .62;
    S.sun.shadow.mapSize.set(1024, 1024); if (nar){ S.cam.position.set(-.5, 13.6, 0); S.cam.up.set(1, 0, 0); S.cam.fov = 51; S.cam.lookAt(-.5, 0, 0); S.cam.updateProjectionMatrix(); }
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
      const bw = nar ? w - 20 : 236, bh = nar ? 84 : 92, x0 = nar ? 10 : w - bw - 22, y0 = h - bh - (nar ? 10 : 16); c.fillStyle = 'rgba(246,234,210,.96)'; c.fillRect(x0, y0, bw, bh); c.fillStyle = '#3a1c10'; c.font = `700 12px ${FONT}`; c.textBaseline = 'top'; c.fillText('倍音の強さ', x0 + 10, y0 + 8);
      const a1 = 2 * AMP / (PI * PI * p * (1 - p)) * Math.sin(PI * p), base = y0 + bh - 20, mh = bh - 48, n = 8, step = (bw - 20) / n; c.textAlign = 'center'; for (let i = 0; i < n; i++){ const X = x0 + 10 + step * (i + .5), miss = Math.abs(Math.sin((i + 1) * PI * p)) < 1e-6, v = Math.pow(clamp(amp[i] / a1), .5); c.fillStyle = miss ? '#b3371a' : '#3a1c10'; if (miss){ c.strokeStyle = '#b3371a'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - 4, base - 10); c.lineTo(X + 4, base - 2); c.moveTo(X + 4, base - 10); c.lineTo(X - 4, base - 2); c.stroke(); } else c.fillRect(X - step * .3, base - mh * v, step * .6, mh * v); c.font = `700 12px ${FONT}`; c.fillText(names[i], X, base + 4); } c.textAlign = 'left'; c.restore(); };
  }, { cam:[0, 8.6, 4.2], target:[0, .1, .12], fov:25, env:.42, sun:3, sunAt:[-5, 7, -5.5], shadow:6, orbit:false, fit:2.05, still:2.05, bg:'#4c2618', label:'暗い木の表板の上で、はじいた弦の角が2つに分かれて左右へ走る。動いている所だけが朱色', cls:'mx-s-string-tall' });
    st = MX.panel(el, [['p', 'はじく所', ['まん中', '3分の1', '端の近く'], 1]]); return off; },
  recipe:[['ゆれの速さ', '1往復 2.8秒。本物のギターの低い弦（1秒に約82回）なら、約230倍ゆっくり'], ['引く大きさ', '弦の長さの14%まで引く（目に見えるように大きくした値）。引く時間は約0.8秒'], ['形の計算', '倍音60個の足し算。n番目の強さは sin(nπp)÷n²、減り方は 0.1＋0.0022n²（高い倍音ほど早く消える）'], ['残像', '1周期の16分の1ごとに形を1本置き、1.1秒で約3分の1まで薄くする'], ['色', '木 #4c2618・止まった弦 #efe3c8・動いている所 #f03208']],
  reduce:'角が2つに分かれて走っている瞬間の、残像つきの1枚で止めます。',
  prompt:`弦を爪ではじいた直後の動きを、three.js の3Dのスローモーションで作ってください。真上に近い角度から、暗い赤茶の木の表板（#4c2618、木目は弦と平行、丸い響き穴と貝の輪飾り）を見下ろし、その上に骨の駒で支えた弦を1本、横いっぱいに張ります。
・弦の形は「弓なりにふくらむ」のではなく、三角から始まる。爪が弦を引いて三角の角を作り、0.2秒ためて放す。放した瞬間、角が2つに分かれて左右へ同じ速さで走り、端で裏返って戻る。形はいつも、まっすぐな線の組み合わせになる。
・計算：y(x,t) = Σ (2h ÷ (n²π²p(1−p)))・sin(nπp)・sin(nπx)・cos(nωt)・e^(−(0.1+0.0022n²)t) を n=1〜60 まで足す。p は、はじく所（0〜1）、h は引いた大きさ。1往復 2.8秒。高い倍音から先に減るので、角はだんだん丸くなる。
・弦の色は速さで決める。止まっている所は生成り #efe3c8、動いている所は朱 #f03208。角が通るまで、その先は止まったままに見えること。
・1周期の16分の1ごとに、その瞬間の形を細い線で残し、1〜2秒で消す。残像が平行四辺形の輪郭を作る。
・横に「倍音の強さ」を8本の棒で出す。はじく所を まん中・3分の1・端の近く から選べて、sin(nπp)=0 になる倍音（3分の1なら3と6）は×にする。
・左上の字幕は、角の位置から決める（引く／分かれる／端で裏返る／丸くなる）。14秒で1周し、最後は爪が戻って次の1回を引く。スマホの幅では、弦をたてに置き、棒の図を下に並べる。`,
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

TABS.push({ id:'string', label:'弦と振動', icon:'〰',
  intro:'張った物、つるした物、たたいた物のゆれを集めました。',
  sections:[{ title:'ゆれを見る', layout:'cards lg', items }] });
})();
