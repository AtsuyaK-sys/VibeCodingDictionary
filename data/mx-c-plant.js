/* 生き物と自然の動き表現集 — 植物と成長 */
(function(){
const { TAU, clamp, lerp, inv, map, damp, mod, ease, track, Spring, rng, noise, fbm, view2, view3, panel } = MX;
const { sin, cos, PI, abs, sqrt, exp, min, max, pow, tanh, atan2, hypot, floor } = Math;
const items = {}, def = {}, note = {}, D2R = PI / 180, sm = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const hex = (c) => [c >> 16 & 255, c >> 8 & 255, c & 255], mixc = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
// 舞台の左上に出す短い説明。変わったときだけ書きかえる
function caption(S, color, sub){ const p = document.createElement('p'); p.className = 'mx-c-plant-cap'; p.style.color = color; S.box.append(p); let last = ''; return (a, b = '') => { const k = a + '|' + b; if (k === last) return; last = k; p.textContent = a; if (b){ const s = document.createElement('small'); s.textContent = b; p.append(s); } }; }

/* ---- 1. ハエトリソウ：反りが裏返って閉じる（3D） ---- */
items.trap = (el) => {
  let st = { gap:0 };
  const stop = view3(el, (S) => {
    const { T } = S, small = S.w < 600, cap = caption(S, '#22312c');
    if (small) S.cam.setViewOffset(S.w, S.h, 0, 58, S.w, S.h); else S.cam.setViewOffset(S.w, S.h, 95, -14, S.w, S.h);
    const L = 1.3, H = 1.32, NU = 36, NV = 18, NT = 17;
    // 1枚の葉の点。c：1 で外へ反って開き、-1 で内へくぼんで閉じる。v は付け根0・ふち1
    const phi0 = (c) => lerp(60, 17, (c + 1) / 2) * D2R, dphi = (c) => { const d = lerp(-104, 58, (c + 1) / 2) * D2R; return abs(d) < 1e-3 ? 1e-3 : d; };
    const span = (u) => H * sqrt(max(0, 1 - pow(abs(u), 2.5)));
    function pt(u, v, c, side, o){ const s = span(u), a = phi0(c), d = dphi(c), f = a + d * v; o.x = L * u * (1 + .04 * v * c); o.y = s * (sin(f) - sin(a)) / d; o.z = side * (.035 + s * (cos(a) - cos(f)) / d + .2 * (c + .35) * u * u * v * s); o.f = f; return o; }
    const plant = S.group(); plant.rotation.set(0, 0, .16); plant.position.set(0, .62, 0);
    const inside = new T.MeshPhysicalMaterial({ vertexColors:true, roughness:.42, clearcoat:.35, clearcoatRoughness:.4, side:T.FrontSide }), outside = new T.MeshStandardMaterial({ color:0xa9bf4a, roughness:.55, side:T.BackSide }), pale = S.mat(0xd2d983, .5), hairM = S.mat(0x3a1512, .5);
    const tooth = (() => { const g = new T.CylinderGeometry(.006, .036, 1, 6, 8); g.translate(0, .5, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++){ const y = p.getY(i); p.setZ(i, p.getZ(i) - .2 * y * y); } g.computeVertexNormals(); return g; })();
    const hairG = new T.CylinderGeometry(.004, .017, .36, 6, 6); hairG.translate(0, .205, 0);
    const tmp = {}, A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), M = new T.Matrix4();
    const HAIR = [[-.34, .4], [.3, .4], [0, .66]];
    function lobe(side, parent, detail){
      const g = new T.BufferGeometry(), n = (NU + 1) * (NV + 1), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [];
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++){ const a = i * (NV + 1) + j, b = a + NV + 1; side < 0 ? idx.push(a, b, a + 1, b, b + 1, a + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); }
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(idx);
      const m1 = S.add(g, inside, parent), m2 = S.add(g, outside, parent); m1.frustumCulled = m2.frustumCulled = false; m2.castShadow = false;
      const teeth = []; for (let k = 0; k < NT; k++){ const u = -.9 + 1.8 * (k + (side > 0 ? .5 : 0)) / NT + (side > 0 ? 0 : .0), t = S.add(tooth, pale, parent); teeth.push([t, u, (.4 + .2 * (1 - u * u)) * (1 + .12 * sin(k * 7.1 + side))]); }
      const hairs = detail ? HAIR.map(h => { const q = S.group(parent), m = S.add(hairG, hairM, q); q.uv = h; return { q, m, bend:0 }; }) : [];
      const base = new Float32Array(n * 3), c1 = new T.Color(0xb51f38), c2 = new T.Color(0xd9485a), c3 = new T.Color(0xcfd06a), cc = new T.Color();
      for (let i = 0, k = 0; i <= NU; i++) for (let j = 0; j <= NV; j++, k++){ const v = j / NV, spot = .5 + .5 * noise(i * .9, j * .9, side * 3); cc.copy(c1).lerp(c2, spot * .8).lerp(c3, sm(.8, 1, v) * .85 + sm(.12, 0, v) * .5); base.set([cc.r, cc.g, cc.b], k * 3); } col.set(base);
      return { hairs, shape(c){
        for (let i = 0, k = 0; i <= NU; i++){ const u = -1 + 2 * i / NU; for (let j = 0; j <= NV; j++, k += 3){ pt(u, j / NV, c, side, tmp); pos[k] = tmp.x; pos[k + 1] = tmp.y; pos[k + 2] = tmp.z; } }
        g.attributes.position.needsUpdate = true; g.computeVertexNormals();
        for (const [t, u, len] of teeth){ pt(u, 1, c, side, tmp); const f = tmp.f - .12 * c; A.set(u * .22, cos(f), side * sin(f)).normalize(); B.set(1, 0, 0).addScaledVector(A, -A.x).normalize(); C.crossVectors(B, A).multiplyScalar(side > 0 ? 1 : -1); C.copy(B).cross(A); if (C.z * side < 0) C.negate(); M.makeBasis(B, A, C); t.quaternion.setFromRotationMatrix(M.determinant() < 0 ? M.makeBasis(B.negate(), A, C) : M); t.position.set(tmp.x, tmp.y, tmp.z).addScaledVector(A, -.02); t.scale.set(1, len, len); }
        for (const h of hairs){ const [u, v] = h.q.uv; pt(u, v, c, side, tmp); h.q.position.set(tmp.x, tmp.y, tmp.z); A.set(0, sin(tmp.f), -side * cos(tmp.f)); B.set(1, 0, 0); C.crossVectors(B, A); M.makeBasis(B, A, C); h.q.quaternion.setFromRotationMatrix(M); h.m.rotation.z = -h.bend; } },
        // 合図：ふれた毛から輪になって広がる明るい帯
        glow(list){ for (let i = 0, k = 0; i <= NU; i++){ const u = -1 + 2 * i / NU; for (let j = 0; j <= NV; j++, k += 3){ const s = span(u) * j / NV; let e = 0; for (const q of list){ const d = q.side === side ? hypot(u * L - q.x, s - q.s) : hypot(u * L - q.x, s + q.s); e += exp(-pow((d - q.r) / .16, 2)) * q.a; } e = min(1, e); col[k] = lerp(base[k], 1, e); col[k + 1] = lerp(base[k + 1], .78, e); col[k + 2] = lerp(base[k + 2], .2, e); } } g.attributes.color.needsUpdate = true; } };
    }
    const a = lobe(1, plant, true), b = lobe(-1, plant, true);
    // 葉のまん中の軸と、平たい柄
    const mid = S.add(new T.CapsuleGeometry(.075, 2 * L - .1, 6, 14), S.mat(0x9db13f, .5), plant); mid.rotation.z = PI / 2; mid.position.y = -.02;
    function petiole(parent, x0, dir, len, mat){ const n = 20, p = [], ix = []; for (let i = 0; i <= n; i++){ const t = i / n, w = .07 + .34 * pow(sin(PI * min(1, t * 1.06 + .02)), .8) * (t < .06 ? .2 : 1), x = x0 + dir * len * t, y = -.02 - .5 * t * t * len * .55; p.push(x, y + .1 * w, -w, x, y - .06, 0, x, y + .1 * w, w); if (i < n) for (const q of [0, 1]){ const k = i * 3 + q; ix.push(k, k + 1, k + 3, k + 1, k + 4, k + 3); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return S.add(g, mat, parent); }
    const leafM = new T.MeshStandardMaterial({ color:0x7f9a35, roughness:.55, side:T.DoubleSide }); petiole(plant, -L, -1, 1.9, leafM);
    // 奥の小さい葉（止まったまま）
    [[-1.5, .1, -2.5, 2.5, .5, 1], [2.1, .05, -2.3, .7, .46, -.95], [.4, 0, -3.6, 1.6, .5, .9]].forEach(([x, y, z, ry, s, c], i) => { const g = S.group(); g.position.set(x, y + .35, z); g.rotation.set(0, ry, .3); g.scale.setScalar(s); lobe(1, g).shape(c); lobe(-1, g).shape(c); petiole(g, -L, -1, 2, leafM); });
    // 水ごけ：小さな粒をすき間なく敷く
    S.scene.fog = new T.Fog(0xb9c8c3, 6, 11.5);
    { const r = rng(4), n = small ? 2600 : 5200, im = new T.InstancedMesh(new T.ConeGeometry(.045, .34, 4), new T.MeshStandardMaterial({ roughness:1 }), n), q = new T.Object3D(), c = new T.Color(), c2 = new T.Color(); for (let i = 0; i < n; i++){ const R = pow(r(), .6) * 8, th = r() * TAU, X = cos(th) * R, Z = sin(th) * R - .8, k = noise(X * .8, Z * .8, 5); q.position.set(X, -.62 + .2 * noise(X * .7, Z * .7) + .1 * r(), Z); q.scale.setScalar(.7 + r() * .9); q.rotation.set((r() - .5) * .8, r() * 6, (r() - .5) * .8); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, c.set(0x5c6b45).lerp(c2.set(0x93624c), sm(-.1, .5, k)).multiplyScalar(.75 + r() * .45)); } im.receiveShadow = true; S.scene.add(im); const d = S.add(new T.CircleGeometry(60, 40), S.mat(0x3b4230, 1)); d.rotation.x = -PI / 2; d.position.y = -.7; }
    // さわる物：枯れ草の茎
    const straw = S.group(), sm1 = S.cyl(.02, 3.4, S.mat(0xe7cf94, .7), 10, straw, .032); sm1.position.y = 1.7;
    const T1 = 1.6, LOOP = 14.5, KEEP = 4.2; let x = 1, vx = 0, u = 0, load = 0, prevGap = -1; const ghosts = [];
    const second = () => st.gap ? T1 + 6.4 : T1 + 2.4;
    const reset = () => { x = 1; vx = 0; load = 0; ghosts.length = 0; u = 0; };
    // 二つの安定した形を持つばね：荷重が 0.385 を越えると、開いた形が無くなって一気に閉じた形へ飛ぶ
    S.sim = (dt) => { if (st.gap !== prevGap){ prevGap = st.gap; reset(); } u += dt; if (u >= LOOP) reset(); const t2 = second(), hit = !st.gap;
      load = hit ? track([[t2 + .1, 0], [t2 + .75, .43, ease.linear], [8.4, .5, ease.linear], [12.4, -.46, ease.inOutSine], [13.6, 0]], u) : 0;
      const slow = hit && u > 8.2, n = 6, h = dt / n; for (let i = 0; i < n; i++){ const F = 520 * (x - x * x * x - load); vx += (F - (slow ? 190 : 13) * vx) * h; x += vx * h; }
      if (hit && u > t2 && u < t2 + 1.6 && floor(u / .035) !== floor((u - dt) / .035)) ghosts.push(x); };
    const swing = (t0) => { const k = u - t0; return k < -1 || k > .9 ? null : k; };
    S.frame = () => { const t2 = second(), c = clamp(x, -1.18, 1.1);
      // 茎の先が毛を横へ押す
      let near = null, who = 0; for (const [t0, w] of [[T1, 0], [t2, 1]]){ const k = swing(t0); if (k !== null){ near = k; who = w; } }
      for (const l of [a, b]) l.hairs.forEach(h => { h.bend = 0; });
      const tgt = who ? a.hairs[1] : b.hairs[0], uv = tgt.q.uv;
      if (near !== null){ const push = near < 0 ? 0 : near < .16 ? ease.outQuad(near / .16) : max(0, 1 - (near - .16) / .1); tgt.bend = push * .8 + (near > .26 ? .35 * exp(-(near - .26) * 9) * sin((near - .26) * 40) * -1 : 0); }
      a.shape(c); b.shape(c);
      straw.visible = near !== null; if (near !== null){ const lift = near < 0 ? ease.inCubic(clamp(-near / .9)) : near < .16 ? 0 : ease.inQuad(clamp((near - .16) / .55)), px = near < 0 ? -.05 : near < .16 ? .24 * ease.outQuad(near / .16) - .05 : .19; plant.updateMatrixWorld(); A.set(px, .3, 0); tgt.q.localToWorld(A); straw.position.copy(A); straw.position.y += lift * 3; straw.position.x += lift * 1.2; straw.rotation.set(who ? .12 : -.05, 0, -.42); }
      const list = [[T1, -1, 0], [t2, 1, 1]].filter(q => u > q[0] + .05 && u < q[0] + 1.25).map(([t0, side, i]) => { const k = u - t0 - .05; return { side, x:HAIR[i][0] * L, s:HAIR[i][1] * span(HAIR[i][0]), r:k * 2.6, a:1 - sm(.7, 1.2, k) }; }); a.glow(list); b.glow(list);
      plant.rotation.x = -.02 * vx * .12; const jolt = !st.gap && u > t2 ? .05 * exp(-(u - t2 - .75) * 5) * sin(max(0, u - t2 - .75) * 34) : 0; plant.rotation.z = .16 + (u > t2 + .75 ? jolt : 0);
      if (u < T1) cap('毛に、2回さわると閉じる'); else if (u < t2) cap('1回目：まだ閉じない', u < T1 + KEEP ? '合図を覚えている' : '合図は消えた'); else if (st.gap) cap('間があきすぎて、また「1回目」', '閉じない'); else if (u < t2 + .82 && x > .5) cap('2回目：反りがたまる'); else if (u < 8.4) cap('反りが裏返って、閉じた', '本物は約0.1秒'); else cap('ゆっくり開き直す', '本物は約1日'); };
    // 断面の図：外への反りが内へ裏返る
    S.after = (g, pw) => { const d = pw / S.w, R = small ? 74 : 112, X = small ? S.w - R - 14 : S.w - R - 34, Y = small ? S.h - R - 14 : S.h / 2 + 6, k = R * .62; g.save(); g.scale(d, d); g.translate(X, Y); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fillStyle = '#f7f3e6'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#22312c'; g.stroke();
      const line = (c, w, col) => { g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; for (const s of [1, -1]){ g.beginPath(); for (let i = 0; i <= 20; i++){ pt(0, i / 20, c, s, tmp); const X = tmp.z * k, Y = R * .5 - tmp.y * k; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } };
      ghosts.forEach((c, i) => line(clamp(c, -1.18, 1.1), 1.2, 'rgba(201,52,74,.28)')); const c = clamp(x, -1.18, 1.1); line(c, 8, '#8fa83a'); g.save(); line(c, 3.5, '#c9344a'); g.restore();
      g.fillStyle = '#8fa83a'; g.beginPath(); g.arc(0, R * .52, 7, 0, TAU); g.fill(); g.fillStyle = '#22312c'; g.font = `700 12px ${getComputedStyle(S.box).fontFamily}`; g.textAlign = 'center'; g.fillText(c > 0 ? '外へ反る' : '内へくぼむ', 0, R * .82); 
      // 合図を覚えている間だけ残る輪
      const m = clamp(1 - (u - T1) / KEEP); if (u > T1 && m > 0 && (st.gap || u < second())){ g.beginPath(); g.lineWidth = 6; g.strokeStyle = '#eba51c'; g.arc(0, 0, R + 6, -PI / 2, -PI / 2 + TAU * m); g.stroke(); } g.restore(); };
  }, { cls:'mx-c-plant-taller', bg:'linear-gradient(#d8e2de,#a3b6b0)', cam:[4.0, 3.7, 3.7], target:[0, .98, 0], fov:27, fit:1.14, sun:3, sunAt:[3, 7, 3.5], env:.5, shadow:4, still:4.9, label:'ハエトリソウの葉が、2回さわられたあと、外への反りを内へ裏返して閉じる' });
  Object.assign(st, panel(el, [['gap', 'さわる間隔', ['2回目が早い（閉じる）', '2回目が遅い（閉じない）'], 0]], (s) => { st.gap = s.gap; }));
  return stop;
};
def.trap = { name:'ハエトリソウの反りが裏返る', en:'Venus Flytrap Snap', h:410, tags:['3D', 'ためて放す', '反りの逆転'],
  desc:'内側の毛に1回さわっただけでは動きません。短い間にもう1回さわると、葉はじわじわ立ち上がり、限界を越えた所で<b>外への反りが一気に内へ裏返って</b>閉じます。右の丸い図は、葉を縦に切った形です。さわる間隔をあけすぎると、閉じません。2回押して決定する操作や、確認してから一気に進む場面の手本になります。',
  recipe:[['閉じる', '2回目のあと 約0.65秒ためて、約0.2秒で裏返る（本物は約0.1秒）'], ['合図を覚えている時間', '4.2秒（本物は20〜30秒ほど）'], ['2回目まで', '早い 2.4秒／遅い 6.4秒'], ['葉の反り', '付け根からふちまでで、外へ58度 → 内へ約100度'], ['ふちの歯', '片側17本。左右で半分ずつずらす'], ['一周', '14.5秒']],
  reduce:'反りが裏返る途中の1枚で止まります。',
  prompt:'three.js で、ハエトリソウの葉が閉じる見本を作ってください。14.5秒でくり返します。虫や食べる場面は出しません。\n・形：細い軸の両側に、半円に近い葉が1枚ずつ。葉は 36×18 の網目の面にし、毎コマ計算します。付け根から上へ進むほど傾きが一定の割合で変わる曲線を、軸に沿って並べます。開いた形は、付け根の傾き17度で、ふちに向かって外へ58度反る。閉じた形は、付け根の傾き約60度で、ふちに向かって内へ約100度くぼむ。ふちに先のとがった細い歯を片側17本。左右で半分ずつずらし、閉じたときに組み合わせます。内側の面に、細い黒い毛を片側3本。\n・動きの順番：①1.6秒 枯れ草の細い茎が毛を横へ押す。黄色い合図の輪が、さわった所から葉に広がる。葉は動かない ②4.0秒 別の毛を押す ③約0.65秒かけて、葉がじわじわ立ち上がる ④約0.2秒で反りが裏返り、少し行き過ぎて止まる。歯が組み合い、すき間が少し残る ⑤8.4秒から4秒かけて、ゆっくり開く。\n・しくみ：反り x（1=開く、-1=閉じる）を、2つの安定した形を持つばねで計算します。力 = 520×(x − x³ − 荷重) − 13×速さ。荷重を0から0.43へ上げると、0.385 を越えた所で開いた形が無くなり、一気に -1 へ飛びます。開き直すときは荷重を逆にし、速さへの抵抗を190にします。\n・右に丸い図（半径112px）を置き、葉の断面を同じ時刻で描く。裏返る途中の線をうすい赤で残す。図のふちには、合図を覚えている間だけ減っていくオレンジの輪を出します。\n・ボタンで「2回目が早い（閉じる）」「2回目が遅い（閉じない）」を選べるようにします。遅いときは、オレンジの輪が消えたあとにさわるので閉じません。\n・見た目：外側は黄緑 #a9bf4a、内側は赤 #b51f38〜#d9485a でふちだけ黄色。背景は霧のかかった青灰 #b9c8c3、地面は水ごけ。斜め上から、葉の内側が見える向き。スマホの幅では、葉を上、丸い図を右下に置きます。',
  code:'// 2つの形で安定するばね。荷重が 0.385 を越えると、開いた形が消えて飛ぶ\nconst F = 520 * (x - x ** 3 - load);\nv += (F - damping * v) * h;   // 閉じる 13、開き直す 190\nx += v * h;\n// 葉の断面：付け根の傾き a から、ふちまでに d だけ向きが変わる\ny = side * (sin(a + d * s) - sin(a)) / d;\nz = side * (cos(a) - cos(a + d * s)) / d;' };
note.trap = { source:[['How the Venus flytrap snaps（Nature 2005、要旨・英語）', 'https://ideas.repec.org/a/nat/nature/v433y2005i7024d10.1038_nature03185.html'], ['2回の刺激と時間の間隔（PMC3115172、英語）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3115172'], ['開き直すまでの時間（PMC9353449、英語）', 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9353449/']], verify:'約0.1秒で裏返ること、20〜30秒ほどのうちに2回で閉じること、開き直しに1日ほどかかることは資料のとおりです。見本は見えるように、閉じるのを遅く、ほかを速くしています。ばねの式は、裏返りをまねるための簡単な物です。' };

/* ---- 2. 巻きひげ：まん中で巻く向きが変わるばね（3D） ---- */
items.tendril = (el) => {
  const st = { pull:0 };
  const stop = view3(el, (S) => {
    const { T } = S, small = S.w < 600, cap = caption(S, '#3b1a10'), HN = 4.3, LEN = 7, NM = 150, NW = 54, NA = 9, R = .058, RP = .15, TT = 15, D0 = 6.5, D1 = 3.75;
    const W = S.group(), spin = S.group(W); if (small) W.rotation.z = PI / 2;
    // 漆喰の壁と、竹の支柱
    { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rng(3); g.fillStyle = '#e39a70'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++){ g.fillStyle = r() < .5 ? 'rgba(255,214,180,.07)' : 'rgba(120,50,20,.06)'; const a = r() * 256, b = r() * 256, w = 2 + r() * 16; g.fillRect(a, b, w, 1 + r() * 3); } const tx = new T.CanvasTexture(c); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(14, 14); tx.colorSpace = T.SRGBColorSpace; const m = S.add(new T.PlaneGeometry(60, 60), new T.MeshStandardMaterial({ map:tx, roughness:.95 }), W); m.position.z = -1.25; m.castShadow = false; }
    const poleM = S.mat(0x34506b, .45); { const p = S.cyl(RP, HN * 7, poleM, 20, spin); for (let i = -9; i <= 9; i++){ const q = S.cyl(RP + .022, .07, poleM, 20, spin); q.position.y = i * HN / 3 + .55; } }
    // 太さのある曲線（点と向きから皮を作り直す）
    function tube(np, na, mat, colorOf){ const n = (np + 1) * (na + 1), g = new T.BufferGeometry(), P = new Float32Array(n * 3), Q = new Float32Array(n * 3), C = new Float32Array(n * 3), ix = [], c = new T.Color(); for (let i = 0; i < np; i++) for (let j = 0; j < na; j++){ const a = i * (na + 1) + j, b = a + na + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } for (let i = 0, k = 0; i <= np; i++) for (let j = 0; j <= na; j++, k += 3){ c.set(colorOf(i / np, j / na)); C.set([c.r, c.g, c.b], k); }
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(ix); const m = S.add(g, mat, spin); m.frustumCulled = false;
      return { m, set(pts, nor, rad){ const t = [0, 0, 0]; for (let i = 0, k = 0; i <= np; i++){ const a = pts[max(0, i - 1)], b = pts[min(np, i + 1)], p = pts[i]; let x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = hypot(x, y, z) || 1; x /= l; y /= l; z /= l; let [u, v, w] = nor[i], d = u * x + v * y + w * z; u -= d * x; v -= d * y; w -= d * z; l = hypot(u, v, w) || 1; u /= l; v /= l; w /= l; const bx = y * w - z * v, by = z * u - x * w, bz = x * v - y * u, r = rad(i / np); for (let j = 0; j <= na; j++, k += 3){ const f = j / na * TAU, c = cos(f), s = sin(f), nx = u * c + bx * s, ny = v * c + by * s, nz = w * c + bz * s; Q[k] = nx; Q[k + 1] = ny; Q[k + 2] = nz; P[k] = p[0] + nx * r; P[k + 1] = p[1] + ny * r; P[k + 2] = p[2] + nz * r; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; } }; }
    const NP = NM + NW, mid = NM / 2 / NP;
    const vine = new T.MeshStandardMaterial({ vertexColors:true, roughness:.45 });
    // 色：左半分は黄緑、右半分は青緑、反転点は白。内側の帯（縮む繊維）はこい橙
    const col = (s, a) => { const k = abs(s - mid), near = k < .017, in_ = min(a, 1 - a) < .17; return near ? 0xfff4d8 : in_ ? 0x8e2f1c : s < mid ? 0xd3dc3f : 0x2f9c86; };
    const ten = [0, 1, 2].map(() => tube(NP, NA, vine, col)), stem = tube(90, 12, S.mat(0x6f8f2e, .55), () => 0xffffff);
    // 葉（ウリ科らしい5つの角のある葉）
    const leafG = (() => { const n = 90, m = 7, P = [], ix = []; for (let k = 0; k <= m; k++) for (let i = 0; i <= n; i++){ const a = -PI + TAU * i / n, r = k / m * ((.66 + .2 * pow(abs(cos(a * 2.5)), 1.4)) * (1 - .8 * exp(-pow((PI - abs(a)) / .2, 2))) + .014 * sin(a * 27)), x = r * cos(a) + .3, y = r * sin(a), rib = pow(abs(cos(a * 2.5)), 6); P.push(x, y, .13 * r * (1 - rib) - .34 * x * x - .12 * y * y); if (k < m && i < n){ const q = k * (n + 1) + i, w = q + n + 1; ix.push(q, w, q + 1, w, w + 1, q + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
    const leafM = new T.MeshStandardMaterial({ color:0x4f7a33, roughness:.6, side:T.DoubleSide }), leaves = [-1, 0, 1, 2].map(k => { const g = S.group(spin), a = S.add(leafG, leafM, g); a.position.set(-.55, -.3, .1); a.rotation.set(-.15, .35, 3.75); a.scale.setScalar(1.3); const s = S.cyl(.028, .85, S.mat(0x7f9a3a, .6), 8, g); s.position.set(-.28, -.16, .02); s.rotation.z = 2.09; return g; });
    /* つる1本の形。a = そのつるの時刻。長さは LEN のまま変えず、茎と支えの間がつまった分だけ巻きの半径を決める */
    const { log, cosh } = Math, CUM = new Float32Array(421);
    const spring = new Spring(0, 1.25, .13), pts = ten.map(() => Array.from({ length:NP + 1 }, () => [0, 0, 0])), nor = ten.map(() => Array.from({ length:NP + 1 }, () => [0, 0, 1]));
    const stemX = (a) => -(lerp(D0, D1, ease.inOutSine(inv(5.4, 9.6, a))) + (a > 5.4 ? spring.x * inv(8.8, 9.6, a) : 0) + (a < 5.4 ? .12 * sin(a * .9) * (1 - inv(3.4, 5.4, a)) : 0));
    function shape(q, a, y0){
      const P = pts[q], N = nor[q], sx = stemX(a), free = 1 - ease.inOutSine(inv(1.2, 3.3, a)), ph = a * 1.75;
      const ex = -RP * 0 - free * (.75 + .3 * sin(ph * .5)), ey = y0 + free * 1.15 * sin(ph), ez = RP + R + free * (.55 + .8 * cos(ph));       // 先の付け根（支えにふれる点）
      const wrap = ease.inOutSine(inv(3.2, 5.3, a)), turns = 6 * ease.inOutSine(inv(5.3, 9.6, a)) + .35 * max(0, spring.x) * inv(9, 9.6, a), dx = ex - sx, dy = ey - y0, dz = ez - .1, D = hypot(dx, dy, dz), X = [dx / D, dy / D, dz / D], bow = 2 * D / PI * sqrt(max(0, LEN / D - 1)), h = hypot(X[0], X[1]), Y = [-X[1] / h, X[0] / h, 0], Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
      // 横へ進みながら軸のまわりを回る線。回る向きをまん中（x=0.5）で逆にし、両端の向きは変えない＝まん中だけが回って巻き数が増える
      const mixK = sm(.02, 1.15, turns), g1 = .035, G = (x) => g1 * log(2 * cosh((x - .5) / g1)), G1 = G(1), KK = turns * TAU, env = (x) => sm(0, .1, x) * sm(1, .9, x), th = (x) => (x < .5 ? 1 : 1) * KK * (G1 - G(x)) + 1.2;
      let am = turns > .02 ? sqrt(max(0, LEN * LEN - D * D)) / (TAU * max(.8, turns)) : 0; const NS = 420, cum = CUM; for (let it = 0; it < 2; it++){ let py = 0, pz = 0; cum[0] = 0; for (let i = 1; i <= NS; i++){ const x = i / NS, a = am * env(x), t = th(x), y = a * cos(t), z = a * sin(t); cum[i] = cum[i - 1] + hypot(D / NS, y - py, z - pz); py = y; pz = z; } if (!it && turns > .8) am *= sqrt(max(0, LEN * LEN - D * D) / max(.01, cum[NS] * cum[NS] - D * D)); }
      for (let i = 0, k = 0; i <= NM; i++){ const s = i / NM, want = s * cum[NS]; while (k < NS - 1 && cum[k + 1] < want) k++; const x = (k + clamp((want - cum[k]) / (cum[k + 1] - cum[k] || 1))) / NS, a = am * env(x), t = th(x), ax = lerp(s, x, mixK) * D, B = -bow * 6.75 * s * (1 - s) * (1 - s) * .8 * (1 - mixK) - .25 * mixK * sin(PI * s), f = [ax, B + mixK * a * cos(t), .1 * sin(PI * s) + mixK * a * sin(t)], m = [0, -cos(t), -sin(t)]; for (let j = 0; j < 3; j++){ P[i][j] = (j ? j === 1 ? y0 : .1 : sx) + f[0] * X[j] + f[1] * Y[j] + f[2] * Z[j]; N[i][j] = lerp(j === 1 ? 1 : 0, m[0] * X[j] + m[1] * Y[j] + m[2] * Z[j], mixK); } }
      // 先：支えにふれた所から順に巻き付く。まだふれていない所は、ゆるいかぎ形
      const TW = 2.7 * TAU, front = TW * wrap, RR = RP + R; let hx = 0, hy = 0, hz = 0, ha = 0; const e1 = [1, 0, 0].map((v, j) => lerp(v, X[j], free)), e3 = [-e1[2], 0, e1[0]], e2 = [0, 1, 0].map((v, j) => lerp(v, Y[j], free)); for (let i = 1; i <= NW; i++){ const f = TW * i / NW, o = P[NM + i], m = N[NM + i], pit = .062; if (f <= front || wrap >= 1){ o[0] = ex + RR * sin(f); o[1] = ey + pit * f; o[2] = ez - RR + RR * cos(f); m[0] = -sin(f); m[1] = 0; m[2] = -cos(f); hx = o[0]; hy = o[1]; hz = o[2]; ha = f; } else { if (i === 1 && !hx){ hx = ex; hy = ey; hz = ez; } const d = RR * TW / NW; ha += TW / NW * (.2 + .3 * i / NW); const c1 = cos(ha) * d, c3 = -sin(ha) * d, c2 = pit * TW / NW; hx += e1[0] * c1 + e2[0] * c2 + e3[0] * c3; hy += e1[1] * c1 + e2[1] * c2; hz += e1[2] * c1 + e3[2] * c3; o[0] = hx; o[1] = hy; o[2] = hz; m[0] = -sin(ha); m[1] = 0; m[2] = -cos(ha); } }
      ten[q].set(P, N, (s) => R * (s < .02 ? 1.15 : 1) * (s > .74 ? lerp(1, .42, (s - .74) / .26) : 1));
    }
    const sp = Array.from({ length:91 }, () => [0, 0, 0]), sn = sp.map(() => [0, 0, 1]);
    let u = 0; S.sim = (dt) => { u = (u + dt) % TT; const gust = track([[0, 0], [10.1, 0], [10.7, .95], [10.85, 0, ease.linear], [11.7, 0], [12.2, .6], [12.32, 0, ease.linear]], u); spring.to = max(gust, st.pull * 1.1); spring.step(dt); };
    S.frame = () => { const pan = ease.inOutCubic(inv(12.9, 14.9, u)), zoom = lerp(1, 1.62, ease.inOutSine(inv(4.6, 9.2, u)) * (1 - ease.inOutSine(inv(12.7, 14.9, u))));
      for (let q = 0; q < 3; q++) shape(q, u + (1 - q) * TT, (q - 1) * HN);
      const kn = [-2, -1, 0, 1, 2, 3].map(k => stemX(u - k * TT)); for (let i = 0; i <= 90; i++){ const y = -1.6 + 4.2 * i / 90, k = clamp(floor(y), -1, 1), f = y - k, j = k + 2, a = kn[j - 1], b = kn[j], c = kn[j + 1], d = kn[j + 2]; sp[i][0] = .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f) - .06; sp[i][1] = y * HN; sp[i][2] = .02; } stem.set(sp, sn, () => .1);
      leaves.forEach((g, i) => { g.position.set(stemX(u - (i - 1) * TT) - .08, (i - 1) * HN, .05); g.rotation.z = .05 * sin(u * 1.3 * TAU / TT * 3 + i) - .12 * spring.x; });
      const cx = lerp(-D0 / 2 + .3, -D1 / 2 + .12, sm(5.2, 9.6, u) * (1 - pan)); spin.position.set(-cx, -HN * pan + .1, 0);
      S.cam.zoom = small ? lerp(1, 1.75, (zoom - 1) / .62) : zoom; S.cam.updateProjectionMatrix();
      if (u < 3.2 || u > 14.2) cap('先をゆらして、支えを探す'); else if (u < 5.3) cap('ふれた所から、巻きつく'); else if (u < 9.7) cap('まん中をさかいに、逆向きに巻く', '片側が縮み、茎が引き寄せられる'); else cap('ばねになって、風を受けとめる'); };
  }, { cls:'mx-c-plant-taller', bg:'#e0986f', cam:[1.2, .9, 11.5], target:[0, 0, 0], fov:19.5, fit:2.15, sun:3.1, sunAt:[-3.5, 5, 7], sunColor:0xffe9c8, env:.5, shadow:6, still:9.3, label:'巻きひげが支えに巻き付き、まん中で向きの変わるばねになって茎を引き寄せる' });
  Object.assign(st, panel(el, [['pull', '茎を引く強さ', 0, 1, .05, 0, v => v ? v.toFixed(2) : 'なし']], (s) => { st.pull = s.pull; }));
  return stop;
};
def.tendril = { name:'巻きひげのばね（まん中で逆に巻く）', en:'Tendril Coiling', h:380, tags:['3D', 'らせん', '遅れて届く力'],
  desc:'先をゆらして支えを探し、ふれた所から巻きつきます。両端が留まると、<b>白い所をさかいに、左右が逆向きのらせん</b>になり、茎を支えへ引き寄せます。両端をねじらずに巻き数だけを増やせるのは、向きが途中で変わるからです。つまみで茎を引くと、ばねのように伸びて戻ります。つながりを保ったまま縮む線や、引っぱれる部品の手本になります。',
  recipe:[['一周', '15秒（探す 0〜3.2／巻きつく 3.2〜5.3／ばねになる 5.3〜9.6／風 10.1〜12.3／次のつるへ 12.9〜14.9）'], ['つるの長さ', '7（ずっと同じ）。茎と支えの間は 6.5 → 3.75'], ['巻き数', '左右 3回ずつ、支えには 2.7回'], ['風で伸びたあとの揺れ', 'ばね 1.25Hz・減衰の比 0.13']],
  reduce:'逆向きのらせんができ上がった1枚で止まります。',
  prompt:'three.js で、つる植物の巻きひげが支えに巻き付き、ばねの形になって茎を引き寄せる見本を作ってください。15秒でくり返します。\n・場面：日の当たる土色の壁 #e39a70 の手前。左に黄緑の茎と大きな葉、右に紺色の細い棒 #34506b。斜め上からの光で、つるの影を壁に落とします。\n・順番：①0〜3.2秒 ひげの先が輪をえがいて揺れ、支えを探す ②3.2〜5.3秒 ふれた所から先へ順に、棒へ2.7回巻きつく。まだふれていない先は、ゆるいかぎ形 ③5.3〜9.6秒 まん中から巻きが増え、左右が3回ずつ、逆向きのらせんになる。同時に茎が棒へ近づく。カメラは1.6倍に寄る ④10〜12秒 風で2回引かれ、伸びて、揺れながら戻る ⑤カメラが1段上へ動き、次の節のひげが同じことを始める（つなぎ目を見せない）。\n・らせんの計算：横に x（0〜1）だけ進む点を、軸のまわりに角度 θ だけ回します。θ = 巻き数×2π×(g(1) − g(x))、g(x) = 0.035×log(2cosh((x−0.5)/0.035))。こうすると x=0.5 で回る向きがなめらかに逆になり、両端の向きは変わりません。ひげの長さ L は変えず、茎と棒の間 D がつまった分だけ半径を大きくします（半径 ≒ √(L²−D²) ÷ (2π×巻き数)）。両端では半径を0にします。\n・色：左半分は黄緑 #d3dc3f、右半分は青緑 #2f9c86、向きが変わる所だけ白。らせんの内側になる面に、赤茶 #8e2f1c の帯を通し、縮む側を見せます。\n・つまみで「茎を引く強さ」を変えられるようにします。\n・スマホの幅では全体を90度回し、棒を上、茎を下にして、ひげを縦に見せます。',
  code:'// まん中で回る向きが逆になる。両端の向きは変わらない\nconst g = x => .035 * Math.log(2 * Math.cosh((x - .5) / .035));\nconst angle = x => turns * 2 * Math.PI * (g(1) - g(x));\n// 長さは同じまま、間がつまった分だけ半径が大きくなる\nconst radius = Math.sqrt(L * L - D * D) / (2 * Math.PI * turns);\npoint = [D * x, radius * cos(angle(x)), radius * sin(angle(x))];' };
note.tendril = { source:[['How the cucumber tendril coils and overwinds（Science 2012、著者のページ・英語）', 'https://softmath.seas.harvard.edu/publication/how-the-cucumber-tendril-coils-and-overwinds/'], ['ハーバード大学の解説（英語）', 'https://seas.harvard.edu/news/uncoiling-cucumbers-enigma']], verify:'まん中で巻く向きが変わること、内側の繊維の帯が縮んで巻くこと、引くと巻きが増えることは資料のとおりです。時間と寸法は見本用で、曲線の式は形をまねた物です（力のつり合いは解いていません）。' };

/* ---- 3. おじぎ草：合図が軸を伝わり、葉が順にたたまれる（SVG・切り紙） ---- */
items.mimosa = (el) => {
  const st = { where:0 };
  const stop = view2(el, (S) => {
    S.cv.remove(); const W = S.w, H = S.h, small = W < 600, cap = caption(S, '#fff3e4'), NS = 'http://www.w3.org/2000/svg';
    const mk = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.append(e); return e; };
    const svg = mk('svg', { viewBox:`0 0 ${W} ${H}`, class:'mx-c-plant-svg', 'aria-hidden':'true' }); S.box.prepend(svg);
    const K = small ? .68 : .98, NP = 4, N = 13, SP = 15.5 * K, L0 = 58 * K;                       // 羽片4本、1本に小葉13対
    const bg = mk('g', {}, svg), shade = mk('g', { fill:'#5e1730', opacity:.42 }, svg), fg = mk('g', {}, svg), over = mk('g', {}, svg);
    // 背景：重ねた切り紙の丘と、丸い花
    mk('rect', { width:W, height:H, fill:'#b8395a' }, bg); mk('path', { d:`M0 ${H * .62}Q${W * .3} ${H * .4} ${W * .62} ${H * .66}T${W} ${H * .52}V${H}H0Z`, fill:'#a22c4f' }, bg); mk('path', { d:`M0 ${H * .86}Q${W * .35} ${H * .68} ${W * .7} ${H * .88}T${W} ${H * .8}V${H}H0Z`, fill:'#8a2145' }, bg);
    const flower = (x, y, r, g, c, seed) => { const q = rng(seed); let d = ''; for (let i = 0; i < 46; i++){ const a = i / 46 * TAU, l = r * (.82 + .18 * q()), w = .028; d += `M${x} ${y}L${(x + cos(a - w) * l).toFixed(1)} ${(y + sin(a - w) * l).toFixed(1)}L${(x + cos(a + w) * l).toFixed(1)} ${(y + sin(a + w) * l).toFixed(1)}Z`; } mk('path', { d, fill:c }, g); mk('circle', { cx:x, cy:y, r:r * .42, fill:c }, g); };
    // 茎。根元は左下
    const root = small ? [W * .2, H + 10] : [W * .2, H + 10], node = small ? [W * .24, H * .46] : [W * .3, H * .4], stem = `M${root[0] - (small ? 34 : 0)} ${root[1]}Q${root[0] - (small ? 26 : -6)} ${H * .72} ${node[0]} ${node[1]}T${node[0] + 16 * K} -20`;
    mk('path', { d:stem, fill:'none', stroke:'#5e1730', 'stroke-width':13 * K, opacity:.42, transform:'translate(7 9)' }, bg); mk('path', { d:stem, fill:'none', stroke:'#2f2350', 'stroke-width':12 * K, 'stroke-linecap':'round' }, fg);
    { const fx = node[0] - (small ? 62 : 128) * K, fy = node[1] + (small ? 6 : -6) * K; mk('path', { d:`M${node[0] - 6} ${node[1] + 26 * K}Q${fx + 40 * K} ${fy + 50 * K} ${fx} ${fy}`, fill:'none', stroke:'#2f2350', 'stroke-width':4 * K }, fg); flower(fx + 6, fy + 8, 34 * K, bg, '#7a1c3c', 3); flower(fx, fy, 34 * K, fg, '#ffc2c7', 3); }
    // 小葉の形（付け根が原点、x の正の向きへのびる）
    const LL = (i) => (39 - abs(i - 5.5) * 1.6) * K, leafD = (l, w) => `M0 0C${l * .12} ${-w} ${l * .8} ${-w * 1.15} ${l} ${-w * .1}C${l * .86} ${w * .95} ${l * .2} ${w * .9} 0 0Z`;
    const pet = [mk('path', { fill:'none', stroke:'#5e1730', opacity:.42, 'stroke-width':8 * K, 'stroke-linecap':'round' }, shade), mk('path', { fill:'none', stroke:'#2f2350', 'stroke-width':8 * K, 'stroke-linecap':'round' }, fg)]; pet[0].setAttribute('opacity', 1);
    const pin = Array.from({ length:NP }, (_, p) => { const sg = mk('g', {}, shade), g = mk('g', {}, fg), rs = mk('path', { fill:'none', stroke:'#5e1730', 'stroke-width':4 * K }, sg), leaves = []; for (let i = N - 1; i >= 0; i--) for (const s of [1, -1]){ const d = leafD(LL(i), 7.4 * K), a = mk('path', { d }, sg), b = mk('path', { d }, g); leaves.push({ i, s, a, b, k:0, o:0 }); } const r = mk('path', { fill:'none', stroke:'#2f2350', 'stroke-width':3.6 * K, 'stroke-linecap':'round' }, g), dot = mk('circle', { r:6.5 * K, fill:'#ffd23f', opacity:0 }, over); return { rs, r, leaves, dot, bend:(p - 1.5) }; });
    const drop = mk('path', { d:'M0 -17C7 -6 11 0 11 6A11 11 0 0 1 -11 6C-11 0 -7 -6 0 -17Z', fill:'#8fd6e8' }, over), bits = Array.from({ length:5 }, () => mk('circle', { r:3, fill:'#8fd6e8', opacity:0 }, over)), petDot = mk('circle', { r:8 * K, fill:'#ffd23f', opacity:0 }, over);
    // 拡大窓：葉の柄の付け根（葉枕）。下側の細胞から水がぬける
    const LR = small ? 60 : 96, LX = small ? W - LR - 14 : W - LR - 40, LY = small ? H - LR - 16 : H - LR - 26, id = 'mxp' + Math.random().toString(36).slice(2, 8), cp = mk('clipPath', { id }, mk('defs', {}, svg)); mk('circle', { r:LR }, cp);
    const link = mk('path', { stroke:'#fff3e4', 'stroke-width':1.5, 'stroke-dasharray':'3 5', fill:'none' }, svg), lens = mk('g', { transform:`translate(${LX} ${LY})` }, svg); mk('circle', { r:LR, fill:'#f7e6cf' }, lens); const lin = mk('g', { 'clip-path':`url(#${id})` }, lens), cells = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) cells.push({ r, c, e:mk('path', { stroke:'#f7e6cf', 'stroke-width':2.2 }, lin) }); const water = Array.from({ length:9 }, (_, i) => mk('circle', { r:LR * .035, fill:'#2c7fa3', opacity:0 }, lin)); mk('circle', { r:LR, fill:'none', stroke:'#fff3e4', 'stroke-width':3 }, lens);
    const lab = mk('text', { y:-LR * .66, 'text-anchor':'middle', 'font-size':12, 'font-weight':700, fill:'#5e1730', style:'font-family:var(--font)' }, lens);
    // ---- 時間の決まり（s） ----
    const HIT = 1.0, V = 118 * K, TT = 13.5; let u = 0, w0 = -1;
    // さわった羽片と小葉：0 = 先、1 = まん中
    const plan = () => { const tp = 2, ti = st.where ? 5 : N - 1, xt = L0 * .35 + ti * SP, base = HIT + xt / V; return { tp, ti, xt, base }; };
    const arrive = (p, i, q) => { const x = L0 * .35 + i * SP; return p === q.tp ? HIT + abs(x - q.xt) / V : q.base + .12 + x / V + .05 * abs(p - q.tp); };
    const fold = (a, u, rec) => { if (u < a) return 0; const c = 1 - exp(-(u - a - .06) * 11) * cos((u - a - .06) * 9), f = u < a + .06 ? 0 : c; return f * (1 - ease.inOutSine(inv(rec, rec + 1.7, u))); };
    const place = (e, x, y, a, sx, sy) => e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a / D2R).toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
    S.sim = (dt) => { if (w0 !== st.where){ w0 = st.where; u = 0; } u = (u + dt) % TT; };
    S.frame = () => { const q = plan(), tDrop = q.base + .55 + (small ? 0 : 0), dq = u < tDrop ? 0 : 1 - exp(-(u - tDrop) * 5.2) * cos((u - tDrop) * 7.5), down = dq * (1 - ease.inOutSine(inv(9.6, 12.6, u))), sway = .012 * sin(u / TT * TAU * 4);
      // 柄：付け根で折れ、先は少し遅れてしなる
      const up = small ? -.52 : -.2, dn = small ? 1.08 : .42, a0 = lerp(up, dn, down) + sway, PL = (small ? 78 : 148) * K, bendA = .16 - .22 * down, pts = []; let x = node[0], y = node[1], a = a0; for (let i = 0; i <= 8; i++){ pts.push([x, y]); x += cos(a) * PL / 8; y += sin(a) * PL / 8; a += bendA / 8 * (1 + i * .1); } const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), off = 7 + 7 * (1 - down) , end = pts[8]; pet[1].setAttribute('d', d); pet[0].setAttribute('d', d); shade.setAttribute('transform', `translate(${off} ${off * 1.25})`);
      let closed = 0;
      pin.forEach((P, p) => { const spread = lerp(small ? .43 : .37, small ? .13 : .16, down), len = L0 * .35 + (N - 1) * SP + 6 * K, n = 16, tr = []; let x = end[0], y = end[1], a = a0 + bendA + P.bend * spread + sway * 2 * sin(p); const curl = -P.bend * .05 + .1 + .32 * down; for (let i = 0; i <= n; i++){ tr.push([x, y, a]); x += cos(a) * len / n; y += sin(a) * len / n; a += curl / n; } const dd = 'M' + tr.map(t => t[0].toFixed(1) + ' ' + t[1].toFixed(1)).join('L'); P.r.setAttribute('d', dd); P.rs.setAttribute('d', dd);
        let fx = -1, fy = 0, best = 9;
        for (const l of P.leaves){ const at = arrive(p, l.i, q), k = fold(at, u, 7.6 + l.i * .13 + p * .16), s = (L0 * .35 + l.i * SP) / len * n, j = min(n - 1, floor(s)), f = s - j, A = tr[j], B = tr[j + 1], px = lerp(A[0], B[0], f), py = lerp(A[1], B[1], f), an = A[2]; closed += k;
          // 開いていると軸からほぼ直角、閉じると先の方へ倒れて重なる
          const ang = an + l.s * lerp(1.24, .2, k), wide = lerp(1, .56, clamp(k)); place(l.b, px, py, ang, 1, l.s * wide); place(l.a, px, py, ang, 1, l.s * wide); const c = clamp(k); if (abs(c - l.k) > .01 || !l.set){ l.k = c; l.set = 1; l.b.setAttribute('fill', mixc(l.s > 0 ? 0x1f8a7a : 0x2ba08a, 0xd9e2b4, c)); }
          const dtA = u - at; if (l.s > 0 && dtA > -.03 && dtA < .09 && abs(dtA) < best){ best = abs(dtA); fx = px; fy = py; } }
        P.dot.setAttribute('opacity', fx < 0 ? 0 : 1); if (fx >= 0){ P.dot.setAttribute('cx', fx); P.dot.setAttribute('cy', fy); }
        if (p === q.tp){ const s = q.xt / len * n, j = min(n - 1, floor(s)), hx = tr[j][0], hy = tr[j][1], kf = clamp((u - .45) / (HIT - .45)); drop.setAttribute('opacity', u < HIT ? 1 : 0); drop.setAttribute('transform', `translate(${hx} ${lerp(-24, hy - 8, kf * kf)})`); bits.forEach((b, i) => { const t = u - HIT; b.setAttribute('opacity', t > 0 && t < .5 ? 1 : 0); b.setAttribute('cx', hx + (i - 2) * 62 * t); b.setAttribute('cy', hy - 8 - (110 + 30 * (i % 2)) * t + 420 * t * t); }); } });
      const tp = inv(q.base, tDrop, u); petDot.setAttribute('opacity', tp > 0 && tp < 1 ? 1 : 0); { const f = (1 - tp) * 8, j = min(7, floor(f)); petDot.setAttribute('cx', lerp(pts[j][0], pts[j + 1][0], f - j)); petDot.setAttribute('cy', lerp(pts[j][1], pts[j + 1][1], f - j)); }
      // 拡大窓：下の列ほどしぼみ、全体が下へ折れる
      const cw = LR * .4, ch = LR * .3, kb = lerp(-.2, .34, down); const at = (cx, ry) => { const s = cx * cw - LR * 1.2, A = kb * (s / LR), R = LR / (kb || 1e-3), yy = ry; return [sin(s / R) * (R - yy) , R - cos(s / R) * (R - yy)]; };
      for (const c of cells){ const low = c.r >= 2, sq = low ? 1 - .42 * down : 1 + .1 * down, y0 = c.r < 2 ? (c.r - 2) * ch * (1 + .1 * down) : (c.r - 2) * ch * sq, y1 = y0 + ch * sq, P = [at(c.c, y0), at(c.c + 1, y0), at(c.c + 1, y1), at(c.c, y1)]; c.e.setAttribute('d', 'M' + P.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z'); c.e.setAttribute('fill', low ? mixc(0x2c7fa3, 0xb9cfd0, down) : '#e0637a'); }
      water.forEach((e, i) => { const t = mod((u - tDrop) * .8 + i * .37, 1), on = u > tDrop - .05 && u < tDrop + 1.5; e.setAttribute('opacity', on ? 1 - t : 0); e.setAttribute('cx', (i - 4) * LR * .19); e.setAttribute('cy', LR * (.42 + .4 * t)); });
      lab.textContent = down > .5 ? '水がぬけた' : '付け根の細胞'; link.setAttribute('d', `M${node[0] + 8} ${node[1] + 6}L${LX - LR * .8} ${LY - LR * .6}`);
      if (u < HIT) cap('しずくが、葉に落ちる'); else if (u < q.base + .3) cap('さわった所から、順に閉じる'); else if (u < tDrop) cap('ほかの羽へも、合図が伝わる'); else if (u < 7.6) cap('付け根の水がぬけて、柄が落ちる'); else cap('ゆっくり、元へ戻る', '本物は15〜30分'); };
  }, { cls:'mx-c-plant-taller', bg:'#b8395a', still:2.35, label:'おじぎ草の小葉が、さわった所から順に閉じ、葉の柄が下へ落ちる' });
  Object.assign(st, panel(el, [['where', 'さわる所', ['先にさわる', 'まん中にさわる'], 0]], (s) => { st.where = s.where; }));
  return stop;
};
def.mimosa = { name:'おじぎ草の合図と葉のたたみ', en:'Sensitive Plant Folding', h:420, tags:['SVG', '切り紙', '順に伝わる'],
  desc:'しずくが当たった所から、黄色い合図が軸を走り、<b>通りすぎた小葉から順に</b>たたまれます。付け根まで届くと、ほかの羽にも伝わり、最後に葉の柄がすとんと落ちます。右の丸い図は柄の付け根の細胞で、下側の水がぬけて折れるしくみです。さわった所から広がる反応や、一覧をまとめて閉じる動きの手本になります。',
  recipe:[['合図の速さ', '1秒に小葉 約7.6対ぶん。通りすぎて 0.06秒後にたたみ始める'], ['小葉', '羽4本 × 13対。軸に対して71度 → 11度へ倒れ、幅は56%に'], ['柄', '合図が付け根に着いてから落ちる。広い画面で約36度、狭い画面で約90度。1回だけ行き過ぎて戻る'], ['戻る', '7.6秒から小葉が付け根側から開き、12.6秒で柄が上がりきる'], ['一周', '13.5秒']],
  reduce:'さわった羽が、先から順に閉じている途中の1枚で止まります。',
  prompt:'おじぎ草の葉が閉じる様子を、色紙を切って重ねたような SVG の見本にしてください。13.5秒でくり返します。\n・絵：背景は赤紫 #b8395a と、少し濃い2色の丘。左下から茎（紺 #2f2350）がのび、右へ葉の柄が1本。柄の先から羽が4本、扇のように広がり、1本の軸に小葉が13対ならびます。小葉は青緑 #1f8a7a と #2ba08a。閉じると裏の色（うす黄緑 #d9e2b4）に変わります。影は、同じ形をこい赤でずらして下に置くだけにし、ぼかしません。左に桃色の丸い花を1つ。\n・順番：①1.0秒 水のしずくが、上から2〜3本目の羽の先に落ちる ②黄色い点（合図）が、当たった所から軸を付け根へ走る。通りすぎた小葉から、軸に沿って先の方へ倒れる（71度→11度、幅は56%に。少し行き過ぎて戻る） ③付け根に着くと、ほかの羽にも伝わり、こちらは付け根から先へ順に閉じる ④黄色い点が柄を通って茎に着くと、柄が約36度落ち、羽の扇もすぼまる ⑤7.6秒から、付け根側の小葉から順にゆっくり開き、最後に柄が上がる。\n・計算：小葉1枚ずつに「合図が届く時刻 = さわった時刻 + 軸に沿った距離 ÷ 合図の速さ」を持たせ、そこからの経過時間だけで角度を決めます。全部を同時に動かしません。\n・右下に丸い拡大図：柄の付け根の細胞を、上2段は桃色、下2段は青の四角で描きます。柄が落ちるとき、下の段だけ約4割うすくなって色が抜け、水の粒が外へ出て、全体が下へ折れます。\n・ボタンで「先にさわる」「まん中にさわる」を選べます。まん中なら、合図は両側へ広がります。\n・スマホの幅では葉を小さくし、丸い図を右下に、葉は図の左に垂れるようにします。',
  code:'// 1枚ずつ「合図が届く時刻」を持つ\nconst arrive = leaf => touchedAt + Math.abs(leaf.x - touchedX) / SPEED;\nconst s = now - arrive(leaf) - 0.06;\nconst fold = s < 0 ? 0 : 1 - Math.exp(-11 * s) * Math.cos(9 * s); // 少し行き過ぎる\nangle = axis + side * lerp(1.24, 0.20, fold);   // 71度 → 11度\nwidth = lerp(1, 0.56, fold);' };
note.mimosa = { source:[['Calcium-mediated rapid movements defend Mimosa pudica（Nature Communications 2022、英語）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9663552'], ['おじぎ草の合図と葉枕の解説（Plants 2020、英語）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7284940/'], ['Thigmonasty（Wikipedia、英語。戻る時間）', 'https://en.wikipedia.org/wiki/Thigmonasty']], verify:'合図は軸を毎秒約5.5〜5.9mmで進み、届いてから約0.1秒で閉じるという測定にもとづきます。付け根の下側の細胞が縮むことも資料のとおりです。柄が落ちる角度と、戻る速さは見本用です。' };

const it = (k) => ({ wide:true, init:items[k], ...def[k] }), have = (a) => a.filter(k => def[k]).map(it);
TABS.push({ id:'plant', label:'植物と成長', icon:'❧',
  intro:'植物は筋肉を持ちません。水の出入り・片側だけの伸び縮み・ためた反り・風を使って動きます。ゆっくりした動きは速く、速すぎる動きは遅くして、しくみが見えるようにしました。3Dの見本は、ドラッグで見る向きを変えられます。',
  sections:[{ title:'さわる・巻く・ほどける', layout:'cards lg', items:have(['trap', 'mimosa', 'tendril', 'fern']) }, { title:'咲く', layout:'cards lg', items:have(['asagao', 'sun']) }, { title:'風に乗る', layout:'cards lg', items:have(['fluff', 'maple', 'field']) }] });
VD.annotate(TABS, Object.fromEntries(Object.keys(note).map(k => [def[k].name, { checked:'2026年12月23日', ...note[k] }])));
})();
