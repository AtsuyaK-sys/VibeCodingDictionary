
/* ---- 1. ハエトリソウ：反りが裏返って閉じる（3D） ---- */
items.trap = (el) => {
  let st = { gap:0 };
  const stop = view3(el, (S) => {
    const { T } = S, small = S.w < 600, cap = caption(S, '#22312c');
    if (small) S.cam.setViewOffset(S.w, S.h, 0, 42, S.w, S.h); else S.cam.setViewOffset(S.w, S.h, 95, -14, S.w, S.h);
    const L = 1.3, H = 1.32, NU = 36, NV = 18, NT = 17;
    // 1枚の葉の点。c：1 で外へ反って開き、-1 で内へくぼんで閉じる。v は付け根0・ふち1
    const phi0 = (c) => lerp(60, 17, (c + 1) / 2) * D2R, dphi = (c) => { const d = lerp(-104, 58, (c + 1) / 2) * D2R; return abs(d) < 1e-3 ? 1e-3 : d; };
    const span = (u) => H * sqrt(max(0, 1 - pow(abs(u), 2.5)));
    function pt(u, v, c, side, o){ const s = span(u), a = phi0(c), d = dphi(c), f = a + d * v; o.x = L * u * (1 + .04 * v * c); o.y = s * (sin(f) - sin(a)) / d; o.z = side * (.035 + s * (cos(a) - cos(f)) / d + .2 * (c + .35) * u * u * v * s); o.f = f; return o; }
    const plant = S.group(); plant.rotation.set(0, 0, .16); plant.position.set(0, .62, 0);
    const inside = new T.MeshPhysicalMaterial({ vertexColors:true, roughness:.42, clearcoat:.35, clearcoatRoughness:.4, side:T.FrontSide }), outside = new T.MeshStandardMaterial({ color:0xa9bf4a, roughness:.55, side:T.BackSide }), toothM = [S.mat(0x6d1830, .45), S.mat(0xb5532f, .45)], hairM = S.mat(0x3a1512, .5);
    const tooth = (() => { const g = new T.CylinderGeometry(.012, .038, 1, 7, 8); g.translate(0, .5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++){ const y = p.getY(i); p.setZ(i, p.getZ(i) - .2 * y * y); } g.computeVertexNormals(); return g; })();
    const hairG = new T.CylinderGeometry(.004, .017, .36, 6, 6); hairG.translate(0, .205, 0);
    const tmp = {}, A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), M = new T.Matrix4();
    const HAIR = [[-.34, .4], [.3, .4], [0, .66]];
    function lobe(side, parent, detail){
      const g = new T.BufferGeometry(), n = (NU + 1) * (NV + 1), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [];
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++){ const a = i * (NV + 1) + j, b = a + NV + 1; side < 0 ? idx.push(a, b, a + 1, b, b + 1, a + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); }
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(idx);
      const m1 = S.add(g, inside, parent), m2 = S.add(g, outside, parent); m1.frustumCulled = m2.frustumCulled = false; m2.castShadow = false;
      const tm = new T.InstancedMesh(tooth, toothM[side > 0 ? 0 : 1], NT), td = new T.Object3D(); tm.castShadow = tm.receiveShadow = true; tm.frustumCulled = false; parent.add(tm); let lastC = 9, lit = true; const teeth = []; for (let k = 0; k < NT; k++){ const u = -.9 + 1.8 * (k + (side > 0 ? .5 : 0)) / NT + (side > 0 ? 0 : .0), t = k; teeth.push([t, u, (.4 + .2 * (1 - u * u)) * (1 + .12 * sin(k * 7.1 + side))]); }
      const hairs = detail ? HAIR.map(h => { const q = S.group(parent), m = S.add(hairG, hairM, q); q.uv = h; return { q, m, bend:0 }; }) : [];
      const base = new Float32Array(n * 3), c1 = new T.Color(0xb51f38), c2 = new T.Color(0xd9485a), c3 = new T.Color(0xcfd06a), cc = new T.Color();
      for (let i = 0, k = 0; i <= NU; i++) for (let j = 0; j <= NV; j++, k++){ const v = j / NV, spot = .5 + .5 * noise(i * .9, j * .9, side * 3); cc.copy(c1).lerp(c2, spot * .8).lerp(c3, sm(.8, 1, v) * .85 + sm(.12, 0, v) * .5); base.set([cc.r, cc.g, cc.b], k * 3); } col.set(base);
      return { hairs, shape(c){ for (const h of hairs) h.m.rotation.z = -h.bend; if (abs(c - lastC) < 2e-4) return; lastC = c;      // 形が変わらない間は計算し直さない
        for (let i = 0, k = 0; i <= NU; i++){ const u = -1 + 2 * i / NU; for (let j = 0; j <= NV; j++, k += 3){ pt(u, j / NV, c, side, tmp); pos[k] = tmp.x; pos[k + 1] = tmp.y; pos[k + 2] = tmp.z; } }
        g.attributes.position.needsUpdate = true; g.computeVertexNormals();
        for (const [t, u, len] of teeth){ pt(u, 1, c, side, tmp); const f = tmp.f - .12 * c; A.set(u * .22, cos(f), side * sin(f)).normalize(); B.set(1, 0, 0).addScaledVector(A, -A.x).normalize(); C.crossVectors(B, A).multiplyScalar(side > 0 ? 1 : -1); C.copy(B).cross(A); if (C.z * side < 0) C.negate(); M.makeBasis(B, A, C); td.quaternion.setFromRotationMatrix(M.determinant() < 0 ? M.makeBasis(B.negate(), A, C) : M); td.position.set(tmp.x, tmp.y, tmp.z).addScaledVector(A, -.02); td.scale.set(1, len, len); td.updateMatrix(); tm.setMatrixAt(t, td.matrix); } tm.instanceMatrix.needsUpdate = true;
        for (const h of hairs){ const [u, v] = h.q.uv; pt(u, v, c, side, tmp); h.q.position.set(tmp.x, tmp.y, tmp.z); A.set(0, sin(tmp.f), -side * cos(tmp.f)); B.set(1, 0, 0); C.crossVectors(B, A); M.makeBasis(B, A, C); h.q.quaternion.setFromRotationMatrix(M); } },
        // 合図：ふれた毛から輪になって広がる明るい帯
        glow(list){ if (!list.length && !lit) return; lit = list.length > 0; for (let i = 0, k = 0; i <= NU; i++){ const u = -1 + 2 * i / NU; for (let j = 0; j <= NV; j++, k += 3){ const s = span(u) * j / NV; let e = 0; for (const q of list){ const d = q.side === side ? hypot(u * L - q.x, s - q.s) : hypot(u * L - q.x, s + q.s); e += exp(-pow((d - q.r) / .16, 2)) * q.a; } e = min(1, e); col[k] = lerp(base[k], 1, e); col[k + 1] = lerp(base[k + 1], .78, e); col[k + 2] = lerp(base[k + 2], .2, e); } } g.attributes.color.needsUpdate = true; } };
    }
    const a = lobe(1, plant, true), b = lobe(-1, plant, true);
    // 葉のまん中の軸と、平たい柄
    const mid = S.add(new T.CapsuleGeometry(.075, 2 * L - .1, 6, 14), S.mat(0x9db13f, .5), plant); mid.rotation.z = PI / 2; mid.position.y = -.02;
    function petiole(parent, x0, dir, len, mat){ const n = 20, p = [], ix = []; for (let i = 0; i <= n; i++){ const t = i / n, w = .07 + .34 * pow(sin(PI * min(1, t * 1.06 + .02)), .8) * (t < .06 ? .2 : 1), x = x0 + dir * len * t, y = -.02 - .5 * t * t * len * .55; p.push(x, y + .1 * w, -w, x, y - .06, 0, x, y + .1 * w, w); if (i < n) for (const q of [0, 1]){ const k = i * 3 + q; ix.push(k, k + 1, k + 3, k + 1, k + 4, k + 3); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return S.add(g, mat, parent); }
    const leafM = new T.MeshStandardMaterial({ color:0x7f9a35, roughness:.55, side:T.DoubleSide }); petiole(plant, -L, -1, 1.9, leafM);
    // 奥の小さい葉（止まったまま）
    [[-1.5, .1, -2.5, 2.5, .5, 1], [2.1, .05, -2.3, .7, .46, -.95]].forEach(([x, y, z, ry, s, c], i) => { const g = S.group(); g.position.set(x, y + .35, z); g.rotation.set(0, ry, .3); g.scale.setScalar(s); lobe(1, g).shape(c); lobe(-1, g).shape(c); petiole(g, -L, -1, 2, leafM); });
    // 水ごけ：小さな粒をすき間なく敷く
    S.scene.fog = new T.Fog(0xb9c8c3, 6, 11.5);
    { const moss = new T.BufferGeometry(); { const P = []; for (let k = 0; k < 9; k++){ const a = k * 2.4, l = k < 5 ? .13 : .08, y = k < 5 ? -.03 : .06, w = .012, c = cos(a), q = sin(a); P.push(-q * w, .045, c * w, c * l, y, q * l, q * w, .045, -c * w); } moss.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const N = new Float32Array(P.length); for (let i = 0; i < N.length; i += 3){ N[i] = P[i] * 5; N[i + 1] = .8; N[i + 2] = P[i + 2] * 5; } moss.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); } const r = rng(4), n = small ? 11000 : 16000, im = new T.InstancedMesh(moss, new T.MeshStandardMaterial({ roughness:1, side:T.DoubleSide }), n), q = new T.Object3D(), c = new T.Color(), c2 = new T.Color(); for (let i = 0; i < n; i++){ const R = pow(r(), .6) * 8, th = r() * TAU, X = cos(th) * R, Z = sin(th) * R - .8, k = noise(X * .8, Z * .8, 5); q.position.set(X, -.62 + .2 * noise(X * .7, Z * .7) + .1 * r(), Z); q.scale.setScalar(.35 + r() * .4); q.rotation.set((r() - .5) * .8, r() * 6, (r() - .5) * .8); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, c.set(0x3f4f2c).lerp(c2.set(0x54432c), sm(0, .5, k)).multiplyScalar(.75 + r() * .45)); } im.receiveShadow = true; S.scene.add(im); const d = S.add(new T.CircleGeometry(60, 40), S.mat(0x2c3620, 1)); d.rotation.x = -PI / 2; d.position.y = -.7; }
    // さわる物：枯れ草の茎
    const straw = S.group(), sm1 = S.cyl(.02, 3.4, S.mat(0xe7cf94, .7), 10, straw, .032); sm1.position.y = 1.7;
    const T1 = 1.6, LOOP = 14.5, KEEP = 4.2; let pull = 0, x = 1, vx = 0, u = 0, load = 0, prevGap = -1, opened = false; const ghosts = [];
    const second = () => st.gap ? T1 + 6.4 : T1 + 2.4;
    const reset = () => { opened = false; x = 1; vx = 0; load = 0; ghosts.length = 0; u = 0; };
    // 二つの安定した形を持つばね：荷重が 0.385 を越えると、開いた形が無くなって一気に閉じた形へ飛ぶ
    S.sim = (dt) => { if (st.gap !== prevGap){ prevGap = st.gap; reset(); } u += dt; if (u >= LOOP) reset(); const t2 = second(), hit = !st.gap;
      load = hit ? track([[t2 + .1, 0], [t2 + .75, .43, ease.linear], [8.4, .5, ease.linear], [8.9, 0, ease.inOutSine]], u) : 0;
      // 開き直し：荷重を逆の -0.5 にして、反りが裏返る（x が 0.2 を越える）まで保つ。越えたら荷重を抜く
      if (hit && u > 8.9){ if (x > .2){ opened = true; ghosts.length = 0; } pull = opened ? min(0, pull + dt * 1.2) : max(-.5, pull - dt * .6); load = pull; } else pull = 0;
      const slow = hit && u > 8.4, n = 6, h = dt / n; for (let i = 0; i < n; i++){ const F = 520 * (x - x * x * x - load); vx += (F - (slow ? 190 : 13) * vx) * h; x += vx * h; }
      if (hit && u > t2 && u < t2 + 1.6 && floor(u / .07) !== floor((u - dt) / .07)) ghosts.push(x); };
    // カメラ：閉じ終わりに、上のほうへ回りこんで、かみ合った歯とすき間を見せる。開き直す時に元へ戻る（ドラッグで回した分は、そのまま足される）
    const CLOSE = { th:-28 * D2R, ph:-46 * D2R, r:small ? .8 : .72, y:.45 }; let camK = 0; const capEl = S.box.querySelector('.mx-c-plant-cap'); const off = new T.Vector3(), sph = new T.Spherical();
    const look = (k) => { if (abs(k - camK) < 1e-5) return; const f = (a) => lerp(1, CLOSE.r, a), tg = S.controls ? S.controls.target : S.target; off.copy(S.cam.position).sub(tg); sph.setFromVector3(off); sph.theta += CLOSE.th * (k - camK); sph.phi = clamp(sph.phi + CLOSE.ph * (k - camK), .26, 1.5); sph.radius *= f(k) / f(camK); tg.y += CLOSE.y * (k - camK); S.cam.position.copy(tg).add(off.setFromSpherical(sph)); S.cam.lookAt(tg); camK = k; capEl.style.color = k > .45 ? '#f4f6e6' : '#22312c'; };
    const swing = (t0) => { const k = u - t0; return k < -1 || k > .9 ? null : k; };
    S.frame = () => { const t2 = second(), c = clamp(x, -1.18, 1.1); look(st.gap ? 0 : ease.inOutSine(inv(t2 + .95, t2 + 2.2, u)) * (1 - ease.inOutSine(inv(9.8, 12, u))));
      // 茎の先が毛を横へ押す
      let near = null, who = 0; for (const [t0, w] of [[T1, 0], [t2, 1]]){ const k = swing(t0); if (k !== null){ near = k; who = w; } }
      for (const l of [a, b]) l.hairs.forEach(h => { h.bend = 0; });
      const tgt = who ? a.hairs[1] : b.hairs[0], uv = tgt.q.uv;
      if (near !== null){ const push = near < 0 ? 0 : near < .16 ? ease.outQuad(near / .16) : max(0, 1 - (near - .16) / .1); tgt.bend = push * .8 + (near > .26 ? .35 * exp(-(near - .26) * 9) * sin((near - .26) * 40) * -1 : 0); }
      a.shape(c); b.shape(c);
      straw.visible = near !== null; if (near !== null){ const lift = near < 0 ? ease.inCubic(clamp(-near / .9)) : near < .16 ? 0 : ease.inQuad(clamp((near - .16) / .55)), px = near < 0 ? -.05 : near < .16 ? .24 * ease.outQuad(near / .16) - .05 : .19; plant.updateMatrixWorld(); A.set(px, .3, 0); tgt.q.localToWorld(A); straw.position.copy(A); straw.position.y += lift * 3; straw.position.x += lift * 1.2; straw.rotation.set(who ? .12 : -.05, 0, -.42); }
      const list = [[T1, -1, 0], [t2, 1, 1]].filter(q => u > q[0] + .05 && u < q[0] + 1.25).map(([t0, side, i]) => { const k = u - t0 - .05; return { side, x:HAIR[i][0] * L, s:HAIR[i][1] * span(HAIR[i][0]), r:k * 2.6, a:1 - sm(.7, 1.2, k) }; }); a.glow(list); b.glow(list);
      plant.rotation.x = -.02 * vx * .12; const jolt = !st.gap && u > t2 ? .05 * exp(-(u - t2 - .75) * 5) * sin(max(0, u - t2 - .75) * 34) : 0; plant.rotation.z = .16 + (u > t2 + .75 ? jolt : 0);
      if (u < T1) cap('毛に、2回さわると閉じる'); else if (u < t2) cap('1回目：まだ閉じない', u < T1 + KEEP ? '合図を覚えている' : '合図は消えた'); else if (st.gap) cap('間があきすぎて、また「1回目」', '閉じない'); else if (u < t2 + .82 && x > .5) cap('2回目：反りがたまる'); else if (u < t2 + 1.7) cap('反りが裏返って、閉じた', '本物は約0.1秒'); else if (u < 8.9) cap('左右の歯が、互いちがいに組み合う', '間に、すき間が少し残る'); else if (x < .97) cap('ゆっくり開き直す', '本物は約1日'); else cap('開いて、また待つ'); };
    // 断面の図：外への反りが内へ裏返る
    S.after = (g, pw) => { const d = pw / S.w, R = small ? 74 : 112, X = small ? S.w - R - 14 : S.w - R - 34, Y = small ? S.h - R - 14 : S.h / 2 + 6, k = R * .62; g.save(); g.scale(d, d); g.translate(X, Y); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fillStyle = '#f7f3e6'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#22312c'; g.stroke();
      const line = (c, w, col) => { g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; for (const s of [1, -1]){ g.beginPath(); for (let i = 0; i <= 20; i++){ pt(0, i / 20, c, s, tmp); const X = tmp.z * k, Y = R * .5 - tmp.y * k; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } };
      { const f = 1 - sm(second() + 1.3, second() + 2.6, u); if (f > .01) for (const c of ghosts) line(clamp(c, -1.18, 1.1), 1.2, `rgba(201,52,74,${.3 * f})`); } const c = clamp(x, -1.18, 1.1); line(c, 8, '#8fa83a'); g.save(); line(c, 3.5, '#c9344a'); g.restore();
      g.fillStyle = '#8fa83a'; g.beginPath(); g.arc(0, R * .52, 7, 0, TAU); g.fill(); g.fillStyle = '#22312c'; g.font = `700 12px ${getComputedStyle(S.box).fontFamily}`; g.textAlign = 'center'; g.fillText(c > 0 ? '外へ反る' : '内へくぼむ', 0, R * .82); 
      // 合図を覚えている間だけ残る輪
      const m = clamp(1 - (u - T1) / KEEP); if (u > T1 && m > 0 && (st.gap || u < second())){ g.beginPath(); g.lineWidth = 6; g.strokeStyle = '#eba51c'; g.arc(0, 0, R + 6, -PI / 2, -PI / 2 + TAU * m); g.stroke(); } g.restore(); };
  }, { cls:'mx-c-plant-taller', bg:'linear-gradient(#d8e2de,#a3b6b0)', cam:[4.0, 3.7, 3.7], target:[0, .98, 0], fov:27, fit:1.14, sun:3, sunAt:[3, 7, 3.5], env:.5, shadow:4, still:4.9, label:'ハエトリソウの葉が、2回さわられたあと、外への反りを内へ裏返して閉じる' });
  Object.assign(st, panel(el, [['gap', 'さわる間隔', ['2回目が早い（閉じる）', '2回目が遅い（閉じない）'], 0]], (s) => { st.gap = s.gap; }));
  return stop;
};
def.trap = { name:'ハエトリソウの反りが裏返る', en:'Venus Flytrap Snap', h:410, tags:['3D', 'ためて放す', '反りの逆転'],
  desc:'内側の毛に1回さわっただけでは動きません。短い間にもう1回さわると、葉はじわじわ立ち上がり、限界を越えた所で<b>外への反りが一気に内へ裏返って</b>閉じ、ふちの歯が互いちがいに組み合います。閉じ終わると、カメラが上へ回りこんで、歯と、間に残るすき間を見せます。右の丸い図は、葉を縦に切った形です。さわる間隔をあけすぎると、閉じません。2回押して決定する操作や、確認してから一気に進む場面の手本になります。',
  recipe:[['閉じる', '2回目のあと 約0.65秒ためて、約0.2秒で裏返る（本物は約0.1秒）'], ['合図を覚えている時間', '4.2秒（本物は20〜30秒ほど）'], ['2回目まで', '早い 2.4秒／遅い 6.4秒'], ['葉の反り', '付け根からふちまでで、外へ58度 → 内へ約100度'], ['ふちの歯', '片側17本。左右で半分ずつずらし、色も変える（こい赤紫と赤茶）'], ['閉じた後のカメラ', '上へ46度・横へ28度回りこみ、0.72倍まで近づく（4.95〜6.2秒）。9.8〜12秒で元へ'], ['開き直す', '8.9秒から約3秒。荷重 -0.5 を、反りが裏返るまで保つ（本物は約1日）'], ['一周', '14.5秒']],
  reduce:'反りが裏返る途中の1枚で止まります。',
  prompt:'three.js で、ハエトリソウの葉が閉じる見本を作ってください。14.5秒でくり返します。虫や食べる場面は出しません。\n・形：細い軸の両側に、半円に近い葉が1枚ずつ。葉は 36×18 の網目の面にし、毎コマ計算します。付け根から上へ進むほど傾きが一定の割合で変わる曲線を、軸に沿って並べます。開いた形は、付け根の傾き17度で、ふちに向かって外へ58度反る。閉じた形は、付け根の傾き約60度で、ふちに向かって内へ約100度くぼむ。ふちに先のとがった太めの歯を片側17本。左右で半分ずつずらし、閉じたときに互いちがいに組み合わせます。どちらの側の歯か分かるように、片側はこい赤紫 #6d1830、もう片側は赤茶 #b5532f。内側の面に、細い黒い毛を片側3本。\n・動きの順番：①1.6秒 枯れ草の細い茎が毛を横へ押す。黄色い合図の輪が、さわった所から葉に広がる。葉は動かない ②4.0秒 別の毛を押す ③約0.65秒かけて、葉がじわじわ立ち上がる ④約0.2秒で反りが裏返り、少し行き過ぎて止まる。歯が組み合い、すき間が少し残る。続けて約1.2秒で、カメラが斜め上へ46度・横へ28度回りこみ、組み合った歯とすき間を上から大きく見せる ⑤8.9秒から約3秒かけて、ゆっくり開く。開ききってから、次の周へ移る。\n・しくみ：反り x（1=開く、-1=閉じる）を、2つの安定した形を持つばねで計算します。力 = 520×(x − x³ − 荷重) − 13×速さ。荷重を0から0.43へ上げると、0.385 を越えた所で開いた形が無くなり、一気に -1 へ飛びます。開き直すときは速さへの抵抗を190にし、荷重を逆の -0.5 まで下げて、x が 0.2 を越えるまで保ってから 0 へ戻します（途中で戻すと、開ききらずに閉じた形へ引き戻されます）。\n・右に丸い図（半径112px）を置き、葉の断面を同じ時刻で描く。裏返る途中の線をうすい赤で残し、閉じて1秒ほどで消す。図のふちには、合図を覚えている間だけ減っていくオレンジの輪を出します。\n・ボタンで「2回目が早い（閉じる）」「2回目が遅い（閉じない）」を選べるようにします。遅いときは、オレンジの輪が消えたあとにさわるので閉じません。\n・見た目：外側は黄緑 #a9bf4a、内側は赤 #b51f38〜#d9485a でふちだけ黄色。背景は霧のかかった青灰 #b9c8c3、地面は、細い葉の小さな星形を1万以上すき間なく敷いた、暗い緑の水ごけ。斜め上から、葉の内側が見える向き。スマホの幅では、葉を上、丸い図を右下に置きます。',
  code:'// 2つの形で安定するばね。荷重が 0.385 を越えると、開いた形が消えて飛ぶ\nconst F = 520 * (x - x ** 3 - load);\nv += (F - damping * v) * h;   // 閉じる 13、開き直す 190\nx += v * h;\n// 葉の断面：付け根の傾き a から、ふちまでに d だけ向きが変わる\ny = side * (sin(a + d * s) - sin(a)) / d;\nz = side * (cos(a) - cos(a + d * s)) / d;' };
note.trap = { source:[['How the Venus flytrap snaps（Nature 2005、要旨・英語）', 'https://ideas.repec.org/a/nat/nature/v433y2005i7024d10.1038_nature03185.html'], ['2回の刺激と時間の間隔（PMC3115172、英語）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3115172'], ['開き直すまでの時間（PMC9353449、英語）', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9353449/']], verify:'約0.1秒で裏返ること、20〜30秒ほどのうちに2回で閉じること、開き直しに1日ほどかかることは資料のとおりです。見本は見えるように、閉じるのを遅く、ほかを速くしています。ばねの式は、裏返りをまねるための簡単な物です。' };
