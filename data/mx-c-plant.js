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

/* ---- 4. シダの芽：付け根からほどけるうず（2D・銅版画） ---- */
items.fern = (el) => view2(el, (S) => {
  const { g, w:W, h:H } = S, small = W < 600, cap = caption(S, '#33202e'), INK = '#33202e', RUST = '#b4502a', PAPER = '#f1e7d3';
  // 紙と、地面の彫り線は一度だけ描く
  const paper = document.createElement('canvas'), d = S.dpr; paper.width = W * d; paper.height = H * d;
  const GY = H - (small ? 40 : 46);
  { const p = paper.getContext('2d'), r = rng(8); p.scale(d, d); p.fillStyle = PAPER; p.fillRect(0, 0, W, H); for (let i = 0; i < W * H / 260; i++){ p.fillStyle = r() < .5 ? 'rgba(120,80,40,.07)' : 'rgba(255,255,255,.25)'; p.fillRect(r() * W, r() * H, 1 + r() * 2, 1); } }
  // 地面は横へ流れるので、くり返せる長さで持つ
  const SPAN = small ? 210 : 330, gw = SPAN * 2, ground = document.createElement('canvas'); ground.width = gw * d; ground.height = 90 * d;
  { const p = ground.getContext('2d'), r = rng(21); p.scale(d, d); p.strokeStyle = INK; for (let k = 0; k < gw * 1.5; k++){ const y = 14 + pow(r(), 1.5) * 74, x = r() * gw, l = 6 + r() * 26; p.lineWidth = .5 + (y / 90) * 1.1; p.globalAlpha = .35 + y / 160; for (const o of [0, -gw]){ p.beginPath(); p.moveTo(x + o, y); p.quadraticCurveTo(x + o + l / 2, y - 2 + 4 * r(), x + o + l, y + 1.5); p.stroke(); } } p.globalAlpha = 1; for (let k = 0; k < gw / 5; k++){ const x = r() * gw, h = 3 + r() * 9; p.lineWidth = .9; p.beginPath(); p.moveTo(x, 17); p.quadraticCurveTo(x + 1, 14 - h / 2, x + (r() - .5) * 8, 16 - h); p.stroke(); } }
  const LEN = small ? 268 : 372, NP = 14, AX = 170, T0 = 9, U = SPAN / T0;   // 芽は9秒ごとに1本、同じ間隔で出る
  /* 芽の時刻 a（0で頭を出し、1で開ききる）。軸の各点の曲がりは「ほどける前線」がまだ来ていない所だけ、うずの曲がりになる */
  const X = new Float32Array(AX + 1), Y = new Float32Array(AX + 1), A = new Float32Array(AX + 1);
  function frond(bx, a, seed, dir, big){
    const grow = lerp(.5, 1, sm(-.12, .8, a)), L = LEN * grow, un = lerp(.17, 1.12, pow(clamp((a + .06) / .96), 1.25)), sink = 60 * (1 - sm(-.16, .1, a)), sway = .018 * sin(S.t * 1.5 + seed * 2) * a;
    let x = 0, y = 0, th = PI / 2 + dir * .1; const ds = L / AX;
    for (let i = 0; i <= AX; i++){ X[i] = x; Y[i] = y; A[i] = th; const s = i / AX, front = sm(un - .1, un + .03, s), rest = (1 - s) * L + 9 * grow, kc = 4.35 / rest, k = kc * front + (.0009 + .0021 * s) * (1 - front) * (1.1 - .3 * sin(seed)) + sway / 60; th -= dir * k * ds; x += cos(th) * ds; y += sin(th) * ds; }
    g.save(); g.beginPath(); g.rect(bx - 400, -200, 800, GY + 205); g.clip(); g.translate(bx, GY + 4 + sink); g.scale(1, -1); g.lineCap = 'round'; g.lineJoin = 'round';
    // 羽片：軸のその場所がほどけてから、付け根に近い物から順に、自分のうずをほどく
    const fine = new Path2D(), body = new Path2D(), spine = new Path2D(), curl = new Path2D(), dots = new Path2D(), hidden = [];
    for (const side of [-1, 1]) for (let p = 0; p < NP; p++){ const s = .2 + .76 * p / NP, i = min(AX - 1, floor(s * AX)), px = X[i], py = Y[i], ta = A[i], o = clamp((un - s - .03) / .3 - .05 * (side > 0 ? 1 : 0)), oe = ease.inOutSine(o), full = LEN * .33 * pow(sin(PI * pow((s - .06) / .97, .72)), .85) + 6, l = full * lerp(.26 * (1 - .5 * s), 1, oe) * grow; if (l < 3 || (o <= 0 && side > 0)) continue;
      // 羽片の向き：閉じている間は軸に沿い、ほどけると外へ
      let a2 = ta + side * lerp(.5, 1.2 - .4 * s, oe), qx = px, qy = py; const n = o > .02 ? 13 : 9, h = l / n, un2 = lerp(-.1, 1.15, oe), pts = [];
      for (let j = 0; j <= n; j++){ pts.push(qx, qy, a2); const t = j / n, f2 = sm(un2 - .25, un2 + .03, t), rr = (1 - t) * l + 2.4, k = -side * (1.45 / rr) * f2 + side * -.0035 * (1 - f2); a2 += clamp(k * h, -1.1, 1.1); qx += cos(a2) * h; qy += sin(a2) * h; }
      const tgt = oe > .55 ? spine : curl; tgt.moveTo(pts[0], pts[1]); for (let j = 1; j <= n; j++) tgt.lineTo(pts[j * 3], pts[j * 3 + 1]);
      // 小羽片：先のとがった小さな葉。ほどけた所にだけ広がる
      const m = max(5, Math.round(l / (small ? 8.5 : 9.5))); for (let q = 1; q < m; q++){ const t = q / m, j = t * n, jj = floor(j), f = j - jj, ax = lerp(pts[jj * 3], pts[jj * 3 + 3], f), ay = lerp(pts[jj * 3 + 1], pts[jj * 3 + 4], f), aa = pts[jj * 3 + 2], wv = clamp((un2 - t) / .22), ll = min(l * .24, LEN * .76 / NP * .62) * pow(1 - t, .7) * (.35 + .65 * wv) + 1.2; if (wv <= 0) continue; for (const z of [-1, 1]){ const b = aa + z * lerp(.35, 1.02, wv), cx = cos(b), cy = sin(b), wd = ll * .27; body.moveTo(ax, ay); body.quadraticCurveTo(ax + cx * ll * .45 - cy * wd, ay + cy * ll * .45 + cx * wd, ax + cx * ll, ay + cy * ll); body.quadraticCurveTo(ax + cx * ll * .45 + cy * wd, ay + cy * ll * .45 - cx * wd, ax, ay); if (wv > .7 && ll > 7){ fine.moveTo(ax, ay); fine.lineTo(ax + cx * ll * .8, ay + cy * ll * .8); } } } }
    g.fillStyle = '#e6d6b4'; g.fill(body); g.strokeStyle = INK; g.lineWidth = small ? .8 : .95; g.stroke(body); g.lineWidth = .5; g.stroke(fine); g.lineWidth = 1.2; g.stroke(spine); g.lineWidth = small ? 2.4 : 2.9; g.stroke(curl); g.strokeStyle = '#e6d6b4'; g.lineWidth = small ? .9 : 1.3; g.stroke(curl);
    // 軸：太さを付けた1枚の帯。丸まった所は、片側に彫り線を入れて丸みを出す
    const rad = (s) => (small ? 5.6 : 7.4) * (.1 + .9 * pow(1 - s, .8)) * lerp(1.35, 1, sm(.02, .3, un - s)) * lerp(.8, 1, grow), P1 = new Path2D(); for (let i = 0; i <= AX; i++){ const r = rad(i / AX), nx = -sin(A[i]), ny = cos(A[i]); i ? P1.lineTo(X[i] + nx * r, Y[i] + ny * r) : P1.moveTo(X[i] + nx * r, Y[i] + ny * r); } for (let i = AX; i >= 0; i--){ const r = rad(i / AX), nx = -sin(A[i]), ny = cos(A[i]); P1.lineTo(X[i] - nx * r, Y[i] - ny * r); } P1.closePath(); g.fillStyle = '#efdfbb'; g.fill(P1); g.strokeStyle = INK; g.lineWidth = 1.3; g.stroke(P1);
    const hat = new Path2D(), sc = new Path2D(); for (let i = 1; i < AX; i++){ const s = i / AX, r = rad(s), nx = -sin(A[i]) * dir, ny = cos(A[i]) * dir; for (const h of [0, .5]){ const xx = lerp(X[i], X[i + 1], h), yy = lerp(Y[i], Y[i + 1], h); hat.moveTo(xx + nx * r, yy + ny * r); hat.lineTo(xx + nx * r * -.15, yy + ny * r * -.15); }
      // さび色のうろこ：若い所ほど多く、ほどけると落ちて減る
      const e = i * 7.31 + seed * 3.1, keep = (1 - sm(-.1, .25, un - s)) * .55 * (s < .75 ? 1 : 0) + .15 * (s < .16 ? 1 : 0); if (keep > .12){ const hn = 5 + 6 * abs(sin(e * 3.7)); for (const z of un - s > .06 ? [-1, 1] : [1]) if (abs(sin(e * 1.9 + z)) < keep){ const ba = A[i] + z * (1.15 + .5 * sin(e)), sx = X[i] - sin(A[i]) * r * z * -1 * -1, sy = Y[i] + cos(A[i]) * r * z; sc.moveTo(X[i] - sin(A[i]) * r * z, Y[i] + cos(A[i]) * r * z); sc.lineTo(X[i] - sin(A[i]) * r * z + cos(ba) * hn, Y[i] + cos(A[i]) * r * z + sin(ba) * hn); } } }
    g.lineWidth = big ? .42 : small ? .6 : .72; g.strokeStyle = INK; g.stroke(hat); g.strokeStyle = RUST; g.lineWidth = small ? 1.4 : 1.7; g.stroke(sc); g.restore();
    return [bx + X[AX], GY + 4 + sink - Y[AX]];
  }
  // 拡大窓：いまほどけている芽のうずを、2倍あまりで追いかける
  const RT = small ? 1.5 : 1.72, LR = small ? 66 : 112, LX = small ? W - LR - 14 : W - LR - 56, LY = small ? LR + 48 : LR + 26, Z = small ? 2 : 2.35;
  function lens({ x, a, id, tp }){ const k = (a - .02) * RT, pop = ease.outCubic(inv(0, .05, k)) * (1 - ease.inCubic(inv(.95, 1, k))), R = LR * lerp(.5, 1, pop); if (pop <= .01) return; g.save(); g.globalAlpha = pop; g.strokeStyle = INK; g.lineWidth = 1; g.setLineDash([2, 5]); g.beginPath(); const an = atan2(tp[1] - LY, tp[0] - LX); g.moveTo(LX + cos(an) * R, LY + sin(an) * R); g.lineTo(tp[0] - cos(an) * 26, tp[1] - sin(an) * 26); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.arc(LX, LY, R, 0, TAU); g.fillStyle = '#fbf5e6'; g.fill(); g.save(); g.clip(); g.translate(LX, LY); g.scale(Z, Z); g.translate(-tp[0], -tp[1]); frond(x, a, mod(id, 97) * 1.7, 1, true); g.restore(); g.beginPath(); g.arc(LX, LY, R, 0, TAU); g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.arc(LX, LY, R + 5, 0, TAU); g.lineWidth = .8; g.stroke(); g.restore(); }
  S.frame = (dt, t) => {
    g.drawImage(paper, 0, 0, W, H);
    // 芽は右から順に出て、株ごと左へ流れる。右ほど若いので、開き方の順番が1枚に並ぶ
    const sh = t * U, base = floor(sh / SPAN), off = sh - base * SPAN, x0 = small ? W * .79 : W * .80;
    g.save(); const gx = -mod(sh, gw); for (let x = gx; x < W; x += gw) g.drawImage(ground, x, GY - 12, gw, 90); g.restore();
    let act = null; const n = small ? 3 : 4; for (let k = n; k >= -1; k--){ const id = base - k, x = x0 - off - k * SPAN, a = (x0 + SPAN * .12 - x) / (SPAN * RT); if (x > W + 60 || x < -260 || a < -.12) continue; const tp = frond(x, a, mod(id, 97) * 1.7, 1); if (a > .02 && a <= .02 + 1 / RT) act = { x, a, id, tp }; }
    if (act) lens(act);
    cap('うずの付け根から、順にほどける', '横の羽も、小さなうず'); };
}, { bg:'#f1e7d3', cls:'mx-c-plant-tall', still:4, label:'シダの芽のうずが、付け根から順にほどけて葉になる。右ほど若い芽が並ぶ' });
def.fern = { name:'シダのうずがほどける', en:'Fern Fiddlehead Unrolling', h:440, tags:['2D', '銅版画', '順にほどける'],
  desc:'ぐるぐる巻きの芽が、<b>付け根の側からだけ</b>まっすぐになり、うずは先へ先へと追いやられて小さくなります。軸がほどけた所では、横の羽も自分の小さなうずをほどきます。右ほど若い芽なので、開いていく順番が1枚の絵に並びます。丸い窓は、いまのうずを約2倍で追いかけます。巻いた物を広げる登場や、大きい動きの中で小さい動きをくり返す見せ方の手本です。',
  recipe:[['芽の間隔', '9秒に1本。地面ごと左へ流れる'], ['うず', '曲がりの強さ = 4.35 ÷ 先までの残りの長さ（先ほどきつく巻く。約2.6回転）'], ['ほどける順', '軸の付け根 → 先。横の羽は、軸のその場所がほどけてから'], ['横の羽', '片側14本。1本ごとに小さなうずと小さな葉'], ['拡大窓', '広い画面 2.35倍／狭い画面 2倍']],
  reduce:'うずが半分ほどほどけた芽と、開いた葉が並んだ1枚で止まります。',
  prompt:'シダの芽がほどけて葉になる様子を、古い植物図鑑の銅版画のような 2D キャンバスの見本にしてください。\n・絵：紙の色 #f1e7d3、線はこげ紫 #33202e、うろこの毛だけさび色 #b4502a。塗りつぶしは使わず、軸の片側に細い線を並べて丸みを出します。地面は横の短い彫り線と、短い草。\n・並べ方：同じ形の芽が9秒に1本、右の地面から頭を出し、地面ごと左へゆっくり流れます。右ほど若く、左ほど開いているので、成長の順が1枚に並び、くり返しの切れ目もありません。\n・軸の計算：軸を170個の短い線に分け、付け根から向きを足していきます。「ほどける前線」より先の部分は、曲がりの強さ = 4.35 ÷（そこから先までの残りの長さ＋9）。先ほどきつく巻き、約2.6回転のうずになります。前線より手前はほとんどまっすぐ。前線を付け根から先へ動かすと、うずが小さくなりながら上へ運ばれます。軸は付け根を太く、先を細く。長さも半分から全長までのばします。\n・横の羽：軸の左右に14本ずつ。軸のその場所がほどけた少しあとに、同じ式の小さなうずを付け根からほどきます。ほどけた所にだけ、小さな葉を左右に開きます。葉どうしは重ねず、すき間を見せます。\n・さび色の毛は、うずの外側に多く、ほどけると減らします。\n・右上に丸い窓（半径112px、二重の細い枠）を置き、いちばん若い芽のうずの中心を2.35倍で追いかけます。窓と芽を点線で結びます。\n・スマホの幅では、芽を全長268pxに小さくし、窓を右上に置きます。',
  code:'// 付け根から順に、向きを足していく。前線より先だけが、うずの曲がり\nfor (let i = 0; i <= N; i++) {\n  const s = i / N, coiled = smoothstep(front - .1, front + .03, s);\n  const curl = 4.35 / ((1 - s) * length + 9);      // 先ほどきつい\n  angle -= (curl * coiled + .002 * (1 - coiled)) * step;\n  x += Math.cos(angle) * step; y += Math.sin(angle) * step;\n}\n// 横の羽は、軸のその場所がほどけてから始める\nconst open = clamp((front - s0 - .03) / .3);' };
note.fern = { source:[['Circinate vernation（アメリカ植物学会の画像解説、英語）', 'https://cms.botany.org/media/medium/CA06-010.html'], ['シダの葉の育ち方（PMC3761161、英語）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3761161']], verify:'うずの内と外で細胞の伸びる速さがちがい、ゆっくりほどけることは資料のとおりです。本物は日の単位で進みます。うずの式・羽の数・時間は見本用に決めました。' };

/* ---- 5. ひまわり：外から内へ、1日に1つの輪（2D） ---- */
items.sun = (el) => {
  const st = { ang:137.5, show:0 };
  const stop = view2(el, (S) => {
    const { g, w:W, h:H } = S, small = W < 600, cap = caption(S, '#14313f'), d = S.dpr, r0 = rng(12), sprite = (w, h, f) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * d); c.height = Math.ceil(h * d); const q = c.getContext('2d'); q.scale(d, d); f(q); c.lw = w; c.lh = h; return c; };
    const N = small ? 620 : 900, RD = small ? 98 : 146, CX = small ? W / 2 : W * .655, CY = small ? H - 152 : H / 2 + 4, C = RD / sqrt(N), LAST = 8, DAY = 1.75, TT = (LAST + 1.9) * DAY;
    // 花びら（舌状花）は2段。1枚ずつの絵を先に作り、根元を中心に置く
    const PL = small ? 46 : 68, petal = [0, 1, 2].map(k => sprite(PL + 6, 30, q => { const l = PL, m = 15, gr = q.createLinearGradient(0, 0, l, 0); gr.addColorStop(0, '#c97a12'); gr.addColorStop(.3, '#eda51a'); gr.addColorStop(1, k === 1 ? '#ffd64d' : '#fbc42c'); q.fillStyle = gr; q.beginPath(); q.moveTo(0, m - 4); q.bezierCurveTo(l * .3, m - 13 - k, l * .72, m - 11, l, m + (k - 1) * 2); q.bezierCurveTo(l * .75, m + 12, l * .3, m + 12, 0, m + 4); q.fill(); q.strokeStyle = 'rgba(160,82,8,.35)'; q.lineWidth = .8; for (const o of [-5, -1.5, 2, 5.5]){ q.beginPath(); q.moveTo(4, m + o * .5); q.quadraticCurveTo(l * .5, m + o * 1.3, l * .92, m + o * .3); q.stroke(); } }));
    const rays = Array.from({ length:55 }, (_, i) => ({ a:i * 137.508 * D2R, k:i % 3, s:(i < 27 ? 1.06 : .92) + .1 * r0(), t:(r0() - .5) * .16, back:i < 27 }));
    const leafS = sprite(small ? 150 : 210, small ? 120 : 170, q => { const w = small ? 150 : 210, h = small ? 120 : 170; q.fillStyle = '#2f6b4f'; q.beginPath(); q.moveTo(0, h / 2); q.bezierCurveTo(w * .1, -h * .1, w * .62, h * .02, w, h * .5); q.bezierCurveTo(w * .62, h * .98, w * .1, h * 1.1, 0, h / 2); q.fill(); q.strokeStyle = '#6fa07a'; q.lineWidth = 2; q.beginPath(); q.moveTo(0, h / 2); q.lineTo(w * .95, h / 2); for (const u of [.18, .36, .54, .7]) for (const z of [-1, 1]){ q.moveTo(w * u, h / 2); q.quadraticCurveTo(w * (u + .1), h / 2 + z * h * .15, w * (u + .2), h / 2 + z * h * (.34 - u * .22)); } q.stroke(); });
    /* 小花の段階 0〜1：つぼみ → 持ち上がる → おしべの筒 → 花粉 → めしべが二つに開く → 実へ。真上から見た絵を 28 枚作っておく */
    const SZ = C * 3.3, STEPS = 28, stage = Array.from({ length:STEPS }, (_, i) => sprite(SZ, SZ, q => { const p = i / (STEPS - 1), c = SZ / 2, u = C; q.translate(c, c); const bud = 1 - sm(.12, .3, p), tube = sm(.18, .34, p) * (1 - sm(.72, .95, p)), pol = sm(.34, .46, p) * (1 - sm(.62, .8, p)), sty = sm(.52, .66, p) * (1 - sm(.82, 1, p)), old = sm(.8, 1, p), lift = sm(.12, .4, p) * (1 - old);
      q.fillStyle = 'rgba(36,16,6,.45)'; q.beginPath(); q.arc(u * .14 + lift * u * .22, u * .18 + lift * u * .26, u * (.78 + .2 * lift), 0, TAU); q.fill();
      q.fillStyle = mixc(old > .5 ? 0x4b2a17 : 0x7c8a35, 0xf3b51f, clamp(lift * 1.3)); if (old > .1) q.fillStyle = mixc(0xc98a22, 0x9a6430, old); const R = u * lerp(.72, .98, lift); q.beginPath(); for (let k = 0; k <= 20; k++){ const a = k / 20 * TAU, rr = R * (1 + (lift > .2 ? .2 * cos(a * 5) * lift : 0)); k ? q.lineTo(cos(a) * rr, sin(a) * rr) : q.moveTo(cos(a) * rr, sin(a) * rr); } q.fill();
      if (bud > .05){ q.strokeStyle = 'rgba(40,48,12,.55)'; q.lineWidth = max(.6, u * .1); for (let k = 0; k < 5; k++){ const a = k / 5 * TAU; q.beginPath(); q.moveTo(0, 0); q.lineTo(cos(a) * R * .75 * bud, sin(a) * R * .75 * bud); q.stroke(); } q.fillStyle = 'rgba(240,240,170,.5)'; q.beginPath(); q.arc(-u * .22, -u * .25, u * .18 * bud, 0, TAU); q.fill(); }
      if (old > .05){ q.fillStyle = `rgba(52,24,10,${old * .8})`; q.beginPath(); q.arc(0, 0, u * .34, 0, TAU); q.fill(); } if (tube > .02){ q.fillStyle = '#4a1f10'; q.beginPath(); q.arc(0, 0, u * .5 * tube, 0, TAU); q.fill(); } if (pol > .02){ q.fillStyle = '#ffe066'; for (let k = 0; k < 6; k++){ const a = k * 1.05; q.beginPath(); q.arc(cos(a) * u * .32, sin(a) * u * .32, u * .17 * pol, 0, TAU); q.fill(); } } if (sty > .02){ q.strokeStyle = '#fff0b0'; q.lineWidth = u * .2; q.lineCap = 'round'; for (const z of [-1, 1]){ q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(z * u * .4 * sty, -u * .05, z * u * .75 * sty, u * .35 * sty); q.stroke(); } } }));
    let ang = 137.5, u = 0; S.sim = (dt) => { u = (u + dt) % TT; ang = damp(ang, st.ang, 3.4, dt); };
    // 横から見た小花（拡大窓）
    const LX = small ? W - 76 : W * .2, LY = small ? 124 : H * .55, LR = small ? 60 : 138;
    const floret = (x, p, k) => { const up = ease.inOutSine(inv(.02, .24, p)), an = ease.outCubic(inv(.24, .42, p)), sty = ease.outCubic(inv(.5, .7, p)), curl = ease.inOutSine(inv(.66, .85, p)), old = inv(.86, 1, p), q = LR / 138, base = 74 * q, ov = lerp(22, 46, up) * q, tb = lerp(30, 56, up) * q, w = 11.5 * q, y0 = base - ov, y1 = y0 - tb; g.save(); g.translate(x, 0); g.lineJoin = 'round';
      g.fillStyle = mixc(0xd9dcae, 0x3f3a3a, old); g.beginPath(); g.moveTo(-w * .55, base); g.quadraticCurveTo(-w * 1.15, base - ov * .6, -w * .7, y0); g.lineTo(w * .7, y0); g.quadraticCurveTo(w * 1.15, base - ov * .6, w * .55, base); g.fill();
      const ah = 30 * q * an * (1 - .55 * sty), top = y1 - ah; if (sty > 0){ g.strokeStyle = '#c8641e'; g.lineWidth = 3.4 * q; g.lineCap = 'round'; const s1 = top - 24 * q * sty; g.beginPath(); g.moveTo(0, top + 4); g.lineTo(0, s1); g.stroke(); for (const z of [-1, 1]){ g.beginPath(); g.moveTo(0, s1); g.bezierCurveTo(z * 3 * q, s1 - 13 * q * sty, z * 15 * q * curl, s1 - 13 * q * sty, z * 13 * q * curl, s1 + 3 * q * curl - 9 * q * (1 - curl)); g.stroke(); } }
      if (an > 0){ g.fillStyle = '#4a1f10'; g.fillRect(-w * .36, top, w * .72, ah + 6); g.fillStyle = '#ffdf5a'; const pp = inv(.34, .5, p) * (1 - inv(.72, .88, p)); for (let j = 0; j < 7; j++){ g.beginPath(); g.arc((j % 3 - 1) * w * .3, top - (j % 2) * 3 * q, 3.2 * q * pp, 0, TAU); g.fill(); } }
      g.fillStyle = mixc(0xf2ae1c, 0xa9762c, old); g.beginPath(); g.moveTo(-w * .5, y0); g.quadraticCurveTo(-w * .62, y0 - tb * .4, -w, y1 + 8 * q); g.lineTo(-w * lerp(.2, 1.35, an), y1 - lerp(7, 1, an) * q); g.lineTo(-w * .4, y1 + lerp(0, 5, an) * q); g.lineTo(0, y1 - lerp(9, 0, an) * q); g.lineTo(w * .4, y1 + lerp(0, 5, an) * q); g.lineTo(w * lerp(.2, 1.35, an), y1 - lerp(7, 1, an) * q); g.lineTo(w, y1 + 8 * q); g.quadraticCurveTo(w * .62, y0 - tb * .4, w * .5, y0); g.closePath(); g.fill(); g.strokeStyle = '#a5620f'; g.lineWidth = 1.2 * q; g.stroke();
      g.restore(); };
    const phase = (r, now) => { const day = floor((1 - r) * LAST * .999), s = (now - day * DAY) / DAY; return s; };      // 外の輪ほど先。輪ごとに1日
    S.frame = (dt, t) => { const out = u - (TT - 1.7);
      g.save(); g.translate(CX, CY); const sw = .02 * sin(t * .9); for (const [a, s] of [[2.5, 1], [.55, 1], [3.7, .8]]){ g.save(); g.rotate(a + sw); const lw = leafS.lw * s, lh = leafS.lh * s; g.drawImage(leafS, RD * .72, -lh / 2, lw, lh); g.restore(); }
      for (const p of rays){ const sp = petal[p.k], a = p.a + p.t + .03 * sin(t * 1.3 + p.a * 3), s = p.s; g.save(); g.rotate(a); g.translate(RD * .9, 0); g.scale(s, s * (p.back ? 1.05 : .95)); g.drawImage(sp, 0, -15, sp.lw, sp.lh); g.restore(); }
      g.fillStyle = '#4a2c14'; g.beginPath(); g.arc(0, 0, RD * 1.0, 0, TAU); g.fill();
      const A = ang * D2R, mode = st.show; for (let i = N - 1; i >= 0; i--){ const f = sqrt((i + .5) / N), rr = f * RD * .985, th = i * A, x = cos(th) * rr, y = sin(th) * rr; let s = phase(f, u); s += .12 * sin(i * 12.9898) - .06; let k = clamp(s * .62); let gone = 1; if (out > 0){ const q = (out - (1 - f) * .7 - .12 * abs(sin(i * 7.7))) / .28; if (q > 0){ gone = q < 1 ? 1 - q : ease.outCubic(clamp(q / 1.6 - .625)); if (q >= 1) k = 0; } }
        const spz = stage[Math.round(k * (STEPS - 1))], hop = s > .1 && s < 1.4 ? 1 + .26 * sin(PI * clamp((s - .1) / 1.1)) : 1, z = spz.lw * hop * (.78 + .22 * f) * gone; g.drawImage(spz, x - z / 2, y - z / 2, z, z); }
      const nice = 1 - sm(.06, .3, abs(ang - 137.5)); if (mode && nice > 0){ const step = mode === 1 ? 34 : 55; g.strokeStyle = mode === 1 ? '#ff6a4d' : '#7fd0ff'; g.lineWidth = small ? 1.2 : 1.7; g.lineJoin = 'round'; g.globalAlpha = .95 * nice; for (let o = 0; o < step; o++){ g.beginPath(); let on = false; for (let i = o; i < N; i += step){ const f = sqrt((i + .5) / N); if (f < .5) continue; const rr = f * RD * .985, th = i * A; on ? g.lineTo(cos(th) * rr, sin(th) * rr) : g.moveTo(cos(th) * rr, sin(th) * rr); on = true; } g.stroke(); } g.globalAlpha = 1; }
      g.restore();
      // 拡大窓：横から見た5つの小花。右（外）ほど先に進む
      const day = clamp(floor(u / DAY), 0, LAST - 1); g.save(); g.translate(LX, LY); g.beginPath(); g.arc(0, 0, LR, 0, TAU); g.fillStyle = '#f7f0da'; g.fill(); g.save(); g.clip(); const q = LR / 138; g.fillStyle = '#7f9a55'; g.fillRect(-LR, 72 * q, LR * 2, LR); g.fillStyle = '#5f7a40'; g.fillRect(-LR, 72 * q, LR * 2, 4 * q); const flow = t / DAY * 2.6, fr2 = flow - floor(flow); for (let i = -4; i <= 3; i++){ const xx = i + fr2; floret(xx * 47 * q, clamp((xx + 3.1) / 6.0), i); } g.restore(); g.lineWidth = 3; g.strokeStyle = '#14313f'; g.beginPath(); g.arc(0, 0, LR, 0, TAU); g.stroke(); g.restore();
      cap(st.ang !== 137.5 ? `${st.ang.toFixed(1)}度ずつ：すき間ができる` : u < LAST * DAY ? `${day + 1}日目の輪が咲く` : '咲き終わり、実になる', st.ang !== 137.5 ? '137.5度なら、すき間なく並ぶ' : u < LAST * DAY ? '外から内へ、1日に輪1つずつ' : ''); };
  }, { cls:'mx-c-plant-sun', bg:'#a9d3df', still:6.4, label:'ひまわりの小さな花が、外の輪から内へ1日に1つずつ咲いていく' });
  Object.assign(st, panel(el, [['ang', 'ずらす角度', 135, 140, .1, 137.5, v => v.toFixed(1) + '度'], ['show', 'らせんの線', ['線なし', '34本のらせん', '55本のらせん'], 0]], (s) => { st.ang = s.ang; st.show = s.show; }));
  return stop;
};
def.sun = { name:'ひまわりの輪と137.5度', en:'Sunflower Phyllotaxis', h:480, tags:['2D', '並び方の計算', '順に咲く'],
  desc:'まん中の茶色い所は、小さな花の集まりです。<b>外から内へ、1日に輪1つずつ</b>咲き、黄色い輪が縮んでいくように見えます。左の丸い窓は、1つの花が開く順番です。つまみで並べる角度を変えると、137.5度から少しずれただけで、すき間だらけの腕に分かれます。たくさんの点をかたよりなく並べる図や、外から順に知らせる一覧に使えます。',
  recipe:[['小さな花', '900個（狭い画面は620個）'], ['n番目の場所', '向き = n × 137.5度、中心からの長さ = √n に比例'], ['1日', '1.75秒。8日で外から中心まで'], ['1つの花', '持ち上がる → おしべの筒 → 花粉 → めしべの先が2つに開く → 実へ'], ['一周', '約17秒'], ['角度のつまみ', '135〜140度。変えると、約1秒でなめらかに並び直す']],
  reduce:'4日目の輪が咲いている1枚で止まります。',
  prompt:'ひまわりの花を真上から見た 2D キャンバスの見本を作ってください。約17秒でくり返します。\n・並べ方：小さな花を900個。n番目を、向き n×137.5度、中心からの長さ √n に比例する所に置きます。まわりに黄色い花びらを55枚、2段に分けて少し不ぞろいに並べ、ゆっくりゆらします。背景は明るい水色 #a9d3df、葉は深緑、中心は茶色 #4a2c14。\n・咲く順番：全体を外から8つの輪に分け、1日 = 1.75秒 として、外の輪から1日に1つずつ咲かせます。1つの花は、黄緑のつぼみ → 黄色い筒が持ち上がって少し大きくなる → まん中からこげ茶のおしべの筒 → 黄色い花粉 → うすい黄色のめしべが2つに開く → 茶色の実、と変わります。同じ輪の中でも、始まりを少しずつずらします。咲いている黄色い輪が内へ縮んでいくのが主役です。\n・軽くする工夫：花の段階を28枚の小さな絵にして最初に作り、毎コマは貼るだけにします。\n・左に丸い拡大窓（半径138px、生成り色）：同じ花を横から見た絵を6つ並べ、左が若く右が進んだ順で、ゆっくり右へ流します。根元がのびる → おしべの筒 → 花粉 → めしべの先が外へ巻く。\n・操作：「ずらす角度」135〜140度のつまみ（変えると約1秒でなめらかに並び直す）。「34本のらせん」「55本のらせん」のボタンで、34個おき・55個おきの花を線で結んで見せます。角度がずれているときは線を消します。\n・くり返しの終わりは、実が外側から順に抜け、そこに新しいつぼみが出てつながるようにします。\n・スマホの幅では、丸い窓を右上、花を下に置きます。',
  code:'const GOLDEN = 137.5 * Math.PI / 180;\nfor (let n = 0; n < 900; n++) {\n  const r = Math.sqrt((n + .5) / 900);              // 0〜1\n  const x = Math.cos(n * GOLDEN) * r * R, y = Math.sin(n * GOLDEN) * r * R;\n  const day = Math.floor((1 - r) * 8);             // 外の輪ほど早い\n  const stage = clamp((now - day * DAY) / DAY * .62);\n  ctx.drawImage(sprites[Math.round(stage * 27)], x, y);\n}' };
note.sun = { source:[['ひまわりの花の輪と体内時計（eLife 2023、PMC9977281、英語）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9977281'], ['Phyllotaxis（The Algorithmic Beauty of Plants 第4章、英語）', 'https://www.algorithmicbotany.org/papers/abop/abop-ch4.pdf']], verify:'外から内へ1日に1つの輪ずつ、5〜10日で咲くこと、1つの花の開く順番、137.5度と√n の式は資料のとおりです。34本・55本の線は、この式で並べた点を結んで確かめました。花の数と時間は見本用です。' };

/* ---- 6. 朝顔：ねじれをほどいて、筋から先に張る（3D） ---- */
items.asagao = (el) => view3(el, (S) => {
  const { T } = S, small = S.w < 600, cap = caption(S, '#fff'), DX = 4.1, TT = 13.5, NU = 120, NV = 30, LEN = 2.15, world = S.group();
  const petal = new T.MeshPhysicalMaterial({ vertexColors:true, roughness:.55, side:T.DoubleSide, sheen:.22, sheenRoughness:.5, sheenColor:new T.Color(0x9fa8ff), emissive:0x2a1c78, emissiveIntensity:.32 }), green = S.mat(0x5d7a3a, .6), leafM = new T.MeshStandardMaterial({ vertexColors:true, roughness:.6, side:T.DoubleSide }), white = S.mat(0xfff6e2, .5);
  const C = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, cBud = C(0xb0418f), cBlue = C(0x1b1fae), cRib = C(0xd9a4ee), cThroat = C(0xfff3e6), cDead = C(0x7c4a86), mix3 = (a, b, k, o) => { for (let i = 0; i < 3; i++) o[i] = lerp(a[i], b[i], k); return o; };
  const heart = (() => { const n = 72, m = 9, P = [], K = [], ix = [], ca = new T.Color(0x2f5540), cb = new T.Color(0x7fa06a), cc = new T.Color(); for (let k = 0; k <= m; k++) for (let i = 0; i <= n; i++){ const a = i / n * TAU, r = k / m * (.62 + .3 * exp(-pow((abs(a - PI) - PI) / .5, 2)) - .46 * exp(-pow((a - PI) / .34, 2)) + .16 * (exp(-pow((a - PI * .68) / .34, 2)) + exp(-pow((a - PI * 1.32) / .34, 2)))), x = r * cos(a) + .4, y = r * sin(a) * .95; { let q = abs(y) < .02 ? 1 : 0; for (const c of [.5, .95, 1.5, 2.2]) q = max(q, exp(-pow((abs(a > PI ? a - TAU : a) - c) / .05, 2)) * .8); cc.copy(ca).lerp(cb, k ? q * .75 : .6); K.push(cc.r, cc.g, cc.b); P.push(x, y, .22 * abs(y) - .22 * x * x + .035 * (1 - q) * sin(k / m * PI)); } if (k < m && i < n){ const q = k * (n + 1) + i, w = q + n + 1; ix.push(q, w, q + 1, w, w + 1, q + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
  /* 花びら1枚の筒。w：いちばん近い筋からの離れ（-1〜1）、v：付け根0・ふち1
     o：開き 0〜1、z：しぼみ 0〜1。筋の長さは変えず、傾きだけを足し上げて形を出す */
  function flower(){
    const root = S.group(world), n = (NU + 1) * (NV + 1), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), ix = [], g = new T.BufferGeometry(); for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++){ const a = j * (NU + 1) + i, b = a + NU + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setIndex(ix); const m = S.add(g, petal, root); m.frustumCulled = false; m.receiveShadow = false;
    const cal = S.group(root); for (let k = 0; k < 5; k++){ const s = S.add(new T.ConeGeometry(.11, .62, 8), green, cal), a = k / 5 * TAU; s.scale.set(1, 1, .4); s.position.set(cos(a) * .13, .2, sin(a) * .13); s.rotation.set(sin(a) * .16, -a + PI / 2, -cos(a) * .16); } const st = S.cyl(.05, 1.1, green, 10, root); st.position.set(0, -.5, 0);
    const pist = S.group(root); for (let k = 0; k < 6; k++){ const a = k / 5 * TAU, q = S.add(new T.SphereGeometry(k < 5 ? .035 : .055, 8, 6), white, pist); q.position.set(k < 5 ? cos(a) * .07 : 0, 1.02 + (k < 5 ? .04 * sin(k * 2) : .1), k < 5 ? sin(a) * .07 : 0); }
    let key = ''; const t = [0, 0, 0], fr = [0, 0, 0];
    return { root, pist, set(o, z){ const kk = o.toFixed(4) + z.toFixed(4); if (kk === key) return; key = kk; pist.visible = o > .45 && z < .5;
      const turn = 3.7 * pow(1 - sm(0, .62, o), 1.0) + .5 * z, big = lerp(.9, 1, sm(0, .5, o)); let r = .1, h = 0; const ds = LEN * big / NV;
      for (let j = 0, k = 0; j <= NV; j++){ const v = j / NV;
        // 筋の傾き：閉じていると軸にほぼ平行、開くとふちほど外へたおれる。しぼむと、ふちから内へ巻く
        const lag = clamp((o - .3 - .1 * (1 - v)) / .56), sp = ease.inOutSine(lag), pc = lerp(15, -14, sm(0, 1, v * 1.08)), po = lerp(6, 86, sm(.28, .82, v)) + 8 * sm(.85, 1, v), roll = z * lerp(0, -230, sm(lerp(1, .4, z), 1.12, v)), ps = (lerp(pc, po, sp) + roll) * D2R; if (j){ r = max(.012, r + sin(ps) * ds); h += cos(ps) * ds; }
        const F = (1 - sm(.52, 1, o + .1 * (1 - v))) * sm(.1, .4, v) * .84 + .3 * z * sm(.4, .8, v);
        for (let i = 0; i <= NU; i++, k += 3){ const s = i / NU * 5, near = Math.round(s), w = (s - near) * 2, aw = abs(w), sg = near / 5 * TAU;
          const rr = r * (1 - F * (1 - pow(1 - aw, 1.5)) * .9) * (1 - .035 * v * sp * (1 - z) * sm(0, 1, aw)), an = sg + w * PI / 5 * (1 - .35 * F) + F * 1.5 * aw + turn * v, puff = .05 * sin(aw * PI) * v * F * sp;
          pos[k] = cos(an) * rr; pos[k + 1] = h - puff - .06 * v * sp * (1 - z) * aw * F; pos[k + 2] = sin(an) * rr;
          const rib = exp(-pow(aw / lerp(.5, .17 + .1 * (1 - v), sp), 2)); mix3(cBud, cBlue, sm(.15, .85, o), t); mix3(t, cDead, z * .85, t); mix3(t, cRib, rib * lerp(.55, .62, sp) * (1 - .5 * z), t); mix3(t, cThroat, (1 - sm(.3, .56, v)) * lerp(.35, 1, sp), t); const sh = 1 - .45 * F * aw; col[k] = t[0] * sh; col[k + 1] = t[1] * sh; col[k + 2] = t[2] * sh; } }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; g.computeVertexNormals(); const q = g.attributes.normal.array; for (let j = 0; j <= NV; j++){ const a = j * (NU + 1) * 3, b = a + NU * 3; for (let c = 0; c < 3; c++) q[a + c] = q[b + c] = (q[a + c] + q[b + c]) / 2; } } }; }
  const slots = [-2, -1, 0, 1, 2].map(() => { const f = flower(); f.root.rotation.set(.95, 0, -.52, 'ZXY'); return f; });
  // 竹の横木と、からむつる・葉。どれも DX ごとに同じ形なので、1日分ずらしても切れ目が出ない
  const bam = S.mat(0xb99a5b, .5), rail = S.group(world); { const a = S.cyl(.11, DX * 7, bam, 18, rail); a.rotation.z = PI / 2; a.position.set(0, -1.35, -.75); for (let i = -7; i <= 7; i++){ const n = S.cyl(.135, .06, bam, 18, rail); n.rotation.z = PI / 2; n.position.set(i * DX / 2 + .6, -1.35, -.75); } for (let i = -3; i <= 3; i++){ const p = S.cyl(.1, 7, bam, 16, rail); p.position.set(i * DX - 1.95, 0, -.98); for (const y of [-1.9, .2, 2]) { const n = S.cyl(.125, .06, bam, 16, rail); n.position.set(i * DX - 1.95, y, -.98); } }
    const pts = []; for (let i = 0; i <= 420; i++){ const x = (i / 60 - 3.5) * DX, a = x / DX * TAU * 3; pts.push(new T.Vector3(x, -1.35 + .2 * cos(a), -.75 + .2 * sin(a))); } S.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 800, .042, 7), green, rail);
    for (let i = -3; i <= 3; i++) [[-.95, -1.5, -.35, 3.75, 1.25], [1.15, -1.75, -.2, 5.2, 1.4], [1.75, -.75, -.6, .9, 1.0]].forEach(([x, y, z, r, s], k) => { const l = S.add(heart, leafM, rail); l.position.set(i * DX + x, y, z); l.rotation.set(-.25 + .1 * k, .25 - .2 * k, r); l.scale.setScalar(s); }); }
  const sky = [[0, [0x38, 0x3f, 0x66]], [3.2, [0x7a, 0x76, 0xa0]], [6.5, [0xf0, 0xc2, 0xa8]], [9.6, [0xd4, 0xe4, 0xe6]], [11.6, [0xb9, 0xcf, 0xda]], [13.5, [0x38, 0x3f, 0x66]]], back = S.back = new T.DirectionalLight(0xffc7a0, 1.2); back.position.set(-4, 3, -5); S.scene.add(back);
  let u = 0; S.sim = (dt) => { u = (u + dt) % TT; };
  S.frame = () => { const pan = ease.inOutCubic(inv(11.2, 13.4, u)); world.position.x = -DX * pan; { const k = ease.inOutSine(inv(3.4, 6.4, u)) * (1 - ease.inOutSine(inv(11.4, 13.5, u))); S.cam.zoom = lerp(small ? 1.6 : 1.72, 1, k); S.cam.updateProjectionMatrix(); }
    slots.forEach((f, i) => { const a = u - (i - 2) * TT, x = (i - 2) * DX, w = .02 * sin(u / TT * TAU * 3 + i); f.root.position.set(x - .1, -.75, .05); f.set(clamp((a - .5) / 8.1), ease.inOutSine(inv(11.6, 18.5, a))); f.root.rotation.z = -.52 + w - .5 * inv(17, 24, a); f.root.rotation.x = .95 + w * .7 + .5 * inv(17, 24, a); });
    const c = track(sky, u, ease.linear).map(Math.round), day = track([[0, .2], [3.2, .5], [6.5, .95], [9.6, 1.1], [11.6, 1], [13.5, .2]], u, ease.linear); S.box.style.background = `linear-gradient(rgb(${c.map(v => Math.round(v * .86)).join(',')}),rgb(${c.map(v => min(255, Math.round(v * 1.1))).join(',')}))`; S.sun.intensity = .7 + 2.4 * day; S.sun.color.setRGB(1, .82 + .14 * day, .72 + .2 * day); S.scene.environmentIntensity = .28 + .42 * day; back.intensity = .4 + 1.6 * exp(-pow((u - 6) / 2, 2));
    const cp = S.box.querySelector('.mx-c-plant-cap'); cp.style.color = c[0] > 150 ? '#232742' : '#fff';
    if (u < .8) cap('夜明け前のつぼみ', '布を内にたたんで、ねじってある'); else if (u < 4.2) cap('ねじれが、ほどける'); else if (u < 6.3) cap('5本の筋が、先に外へ張る'); else if (u < 8.4) cap('間の布が、遅れて広がる'); else cap('開ききる', '昼には、ふちから内へ巻いてしぼむ'); };
}, { cls:'mx-c-plant-tall', bg:'#383f66', cam:[.9, 1.5, 10], target:[.15, 0, 0], fov:23.5, fit:.84, env:.5, shadow:6, sunAt:[4, 6, 6], still:6.1, label:'朝顔のつぼみがねじれをほどき、5本の筋から先に張って開く' });
def.asagao = { name:'朝顔のつぼみがほどけて開く', en:'Morning Glory Unfurling', h:420, tags:['3D', 'ねじれと折りたたみ', '時間の光'],
  desc:'つぼみは、5本の筋を外側に出し、間の布を内へたたんで<b>ねじった形</b>です。まずねじれがほどけ、次に筋が傘の骨のように外へ張り、間の布が遅れて広がって丸い花になります。色も赤紫から青へ変わります。左へ送られた花は、ふちから内へ巻いてしぼみます。折りたたんだ物を広げる登場や、骨組みが先・面があとの順番の手本です。',
  recipe:[['一周', '13.5秒（ほどける 0.8〜4.2／筋が張る 4.2〜6.3／布が広がる 6.3〜8.4／次のつぼみへ 11.2〜13.4）'], ['ねじれ', '付け根からふちまでで 約210度 → 0度'], ['筋の傾き', '閉じている時はほぼ軸に沿う → 開くと、ふちで軸から約90度'], ['布のたたみ', '筋の間が中心へ 最大 約75% 引っこむ。筋が半分ほど張ってから伸び始める'], ['寄りの倍率', 'つぼみ 1.72倍 → 開いた花 1倍']],
  reduce:'5本の筋が張り、間の布がまだたたまれている星形の1枚で止まります。',
  prompt:'three.js で、朝顔のつぼみが夜明けに開く見本を作ってください。13.5秒でくり返します。\n・形：花びらは1枚のつながった筒です。まわり120×高さ30 の網目で作り、毎コマ計算します。まわりを5等分した所に「筋」があり、筋の長さは変えません。付け根から、筋の傾き（軸からの角度）を足し上げて形を出します。閉じた形は、付け根で15度、先で−14度（まん中が少しふくらんだ、とがったつぼみ）。開いた形は、下3割が細い筒で、そこからふちへ向かって90度近くまで倒れます。\n・順番：①つぼみ：筋の間の布は、中心へ最大75%引っこんで筋の横へ折りたたまれ、全体が付け根から先まで約210度ねじれている ②0.8〜4.2秒 ねじれだけがほどける ③4.2〜6.3秒 筋が先に外へ倒れ、風車のような星形になる ④6.3〜8.4秒 間の布が遅れて伸び、丸い花になる ⑤11.2秒から、カメラが竹に沿って1つ右のつぼみへ移り、同じことを始める。左へ行った花は、ふちから内へ巻いてしぼむ。\n・色：つぼみは赤紫 #b0418f、開くにつれて青 #1b1fae へ。筋はうすい桃紫 #d9a4ee、のどの奥は白。奥に白いおしべを小さな玉で5つ。\n・場面：竹の支柱と横木に、つるとハート形の葉。空の色を、紺 → 藤色 → 桃色 → うすい水色と、時間に合わせて変え、光も暗い所から明るくします。\n・カメラ：つぼみの間は1.72倍に寄り、筋が張り始めたら引いて、開いた花が画面の高さの6割ほどになるようにします。\n・竹・つる・葉は同じ間隔でくり返す形にし、カメラが1つ分動いたら最初の場所へ戻して、切れ目を見せません。スマホの幅では、花1つだけが入る画角にします。',
  code:'// 筋（v：付け根0→ふち1）は、傾きを足し上げて形を出す。長さは変わらない\nangle = lerp(closedAngle(v), openAngle(v), open);\nr += Math.sin(angle) * step; h += Math.cos(angle) * step;\n// 筋の間 w（0=筋、1=まん中）の布は、中心へ引っこめて横へたたむ\nconst fold = 0.84 * (1 - smoothstep(.52, 1, open));   // 筋より遅れて伸びる\nradius = r * (1 - fold * 0.9 * (1 - (1 - w) ** 1.5));\nphi = rib + w * PI / 5 + fold * 1.5 * w + twist * v;  // twist は先にほどく' };
note.asagao = { source:[['Convolvulaceae（スミソニアン国立自然史博物館、PDF・英語。つぼみのたたまれ方）', 'https://naturalhistory.si.edu/sites/default/files/media/file/convolvulaceae_0.pdf'], ['朝顔が咲くのは必ずしも朝ではなかった!?（ウェザーニュース）', 'https://weathernews.jp/news/202507/030126/'], ['朝顔の花びらの動きの研究（Communications Biology 2021、英語）', 'https://www.nature.com/articles/s42003-021-01814-x']], verify:'つぼみで外に出る5つの部分と内へたたまれる5つの部分があり、ねじれていること、日没から約10時間後に咲くことは資料のとおりです。ねじれの角度・時間は見本用で、巻く向きは確かめていません。' };

/* ---- 7. 穂波：もようだけが風下へ走る（3D） ---- */
items.field = (el) => {
  const st = { wind:.7 };
  const stop = view3(el, (S) => {
    const { T } = S, small = S.w < 600, cap = caption(S, '#3a2a18'), DIR = [.94, -.342], r = rng(9);
    /* 風の強い所のもよう。形を変えずに、風下へ毎秒5.2mで流れる。GLSL と JS で同じ式を使う */
    const CEL = 5.2, gust = (x, z, t) => { const s = x * DIR[0] + z * DIR[1] - CEL * t, q = -x * DIR[1] + z * DIR[0], a = sin(s * .72 + 1.5 * sin(q * .31 + s * .11) + .6 * sin(q * .83)), b = sin(s * .29 - q * .23 + 2), c = sin(s * 1.9 + q * .7 + 1.2 * sin(q * .5)); return pow(clamp(.5 + .42 * a + .16 * b + .06 * c), 2.2); };
    const glGust = `float gust(vec2 p, float t){ float s = dot(p, vec2(${DIR[0]}, ${DIR[1]})) - ${CEL} * t, q = -p.x * ${DIR[1]} + p.y * ${DIR[0]}; float a = sin(s * .72 + 1.5 * sin(q * .31 + s * .11) + .6 * sin(q * .83)), b = sin(s * .29 - q * .23 + 2.), c = sin(s * 1.9 + q * .7 + 1.2 * sin(q * .5)); return pow(clamp(.5 + .42 * a + .16 * b + .06 * c, 0., 1.), 2.2); }
      // 茎の答え：押された分だけ倒れ、通りすぎたあと、自分のゆれ方（約1.1Hz）で小さくゆれ戻る
      float bend(vec2 p, float t, float ph){ return gust(p, t - .10) * 1.08 - .42 * gust(p, t - .52 - ph * .08) + .24 * gust(p, t - .96 - ph * .12); }`;
    const U = { uT:{ value:0 }, uW:{ value:.7 }, uSun:{ value:new T.Vector3(.55, .5, -.67).normalize() } };
    const mat = (flower) => new T.ShaderMaterial({ side:T.DoubleSide, uniforms:U, vertexShader:`attribute vec4 aP; attribute vec4 aR; ${flower ? 'attribute vec3 color;' : 'attribute float aE;'} uniform float uT, uW; varying vec3 vN, vP; varying float vB, vH, vE, vK; varying vec3 vC; ${glGust}
      void main(){ float H = aP.w, h = position.y, b = bend(aP.xz, uT, aR.y) * uW, stiff = ${flower ? '.95' : '1.'}; float ang = aR.x * h * h * .55 + b * 1.35 * stiff * h, half_ = ang * .58; float c = cos(aR.z), s = sin(aR.z); vec3 q = vec3(position.x * c - position.z * s, 0., position.x * s + position.z * c), n = vec3(normal.x * c - normal.z * s, normal.y, normal.x * s + normal.z * c); vec2 d = normalize(vec2(${DIR[0]}, ${DIR[1]}) + aR.w * .35 * vec2(cos(aR.z), sin(aR.z)));
        vec3 base = vec3(aP.x, aP.y, aP.z); float dist = length(cameraPosition - base); float wd = ${flower ? '1.' : 'max(1., dist * .17)'}; vec3 off = q * wd; float along = dot(off.xz, d); vec3 p = base + vec3(d.x * sin(half_) * h * H, cos(half_) * h * H, d.y * sin(half_) * h * H) + off - vec3(d.x, 0., d.y) * along * (1. - cos(ang)) - vec3(0., along * sin(ang), 0.);
        vN = n; vP = p; vB = b; vH = h; vE = ${flower ? '0.' : 'aE'}; vK = aR.y; ${flower ? 'vC = color;' : 'vC = vec3(0.);'} gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
      fragmentShader:`uniform vec3 uSun; varying vec3 vN, vP; varying float vB, vH, vE, vK; varying vec3 vC; void main(){ float far = length(cameraPosition - vP); ${flower ? 'float l = .62 + .5 * abs(dot(normalize(vN), uSun)); vec3 c = vC * l;' : `vec3 c = mix(vec3(.36, .19, .08), mix(vec3(.80, .55, .20), vec3(.91, .68, .30), vE), smoothstep(.15, .8, vH)); c *= .82 + .3 * vK; float l = max(0., dot(normalize(vN), uSun)); c += vE * vec3(.25, .17, .06) * l; float sh = clamp(vB, 0., 1.) * smoothstep(.35, .95, vH); c = mix(c, vec3(1., .93, .68), sh * .78); c = mix(c, vec3(.62, .36, .13), clamp(-vB * 2.4, 0., .5));`} c = mix(c, vec3(.95, .80, .60), smoothstep(16., 62., far) * .75); gl_FragColor = vec4(c, 1.); }` });
    // 形：近くの1本（細い茎＋ふくらんだ穂＋のぎ）、遠くの1本（板）
    const near = (() => { const P = [], N = [], E = [], ix = [], tri = (a, b, c, e) => { const u = new T.Vector3().subVectors(b, a), v = new T.Vector3().subVectors(c, a).cross(u).negate().normalize(); for (const p of [a, b, c]){ P.push(p.x, p.y, p.z); N.push(v.x, v.y, v.z); E.push(e); } }, V = (x, y, z) => new T.Vector3(x, y, z); for (let i = 0; i < 5; i++){ const y0 = i / 5 * .84, y1 = (i + 1) / 5 * .84, w = .0045; tri(V(-w, y0, 0), V(w, y0, 0), V(w, y1, 0), 0); tri(V(-w, y0, 0), V(w, y1, 0), V(-w, y1, 0), 0); }
      for (let k = 0; k < 6; k++) for (const z of [-1, 1]){ const y = .8 + k * .03, o = z * .013, w = .0095 * (1 - k * .07); tri(V(0, y, 0), V(o + z * w, y + .024, .006 * z), V(o * .4, y + .05, -.008), 1); tri(V(0, y, 0), V(o * .4, y + .05, .009), V(o + z * w, y + .024, -.004), 1); }
      return { P, N, E }; })();
    const far = (() => { const P = [], N = [], E = [], w = [.0035, .0035, .004, .016, .001], y = [0, .45, .76, .87, 1.04]; for (let i = 0; i < 4; i++) for (const [a, b, c] of [[[-1, i], [1, i], [1, i + 1]], [[-1, i], [1, i + 1], [-1, i + 1]]]) for (const [s, j] of [a, b, c]){ P.push(s * w[j], y[j], 0); N.push(.2, .5, .8); E.push(j > 2 ? 1 : 0); } return { P, N, E }; })();
    const plant = (G, list, m) => { const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(G.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(G.N, 3)); if (G.E) g.setAttribute('aE', new T.Float32BufferAttribute(G.E, 1)); if (G.C) g.setAttribute('color', new T.Float32BufferAttribute(G.C, 3)); g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(list.flatMap(a => a.p)), 4)); g.setAttribute('aR', new T.InstancedBufferAttribute(new Float32Array(list.flatMap(a => a.r)), 4)); g.instanceCount = list.length; const o = new T.Mesh(g, m); o.frustumCulled = false; S.scene.add(o); return o; };
    const camZ = 5.2, ground = (x, z) => .22 * sin(x * .11 + 1) * sin(z * .13) + (z < -8 ? (-8 - z) * .035 : 0), seed = (n, z0, z1, pw) => Array.from({ length:n }, () => { const z = lerp(z0, z1, pow(r(), pw)), hw = (camZ - z) * (small ? .42 : .82) + 1.2, x = (r() * 2 - 1) * hw; return { p:[x, ground(x, z), z, .86 + r() * .2], r:[.7 + r() * .9, r(), (r() - .5) * 1.4, r() * 2 - 1] }; });
    const wm = mat(false); plant(near, seed(small ? 1500 : 2700, small ? 3.7 : 3.1, -5.5, .8), wm); plant(far, seed(small ? 5200 : 11000, -3, -46, 1.35), wm);
    // 足もとと遠くの面：同じ風のもようで明るさを変える
    { const g = new T.PlaneGeometry(130, 90, 100, 90); g.rotateX(-PI / 2); g.translate(0, 0, -37); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)) + lerp(.3, .8, clamp((-p.getZ(i) - 2) / 26))); S.scene.add(new T.Mesh(g, new T.ShaderMaterial({ uniforms:U, vertexShader:`uniform float uT, uW; varying float vB; varying vec3 vP; ${glGust} void main(){ vP = position; vB = bend(position.xz, uT, .5) * uW; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`, fragmentShader:'varying float vB; varying vec3 vP; void main(){ float far = length(cameraPosition - vP); vec3 c = mix(vec3(.42, .24, .09), vec3(.80, .56, .24), smoothstep(6., 26., far)); c = mix(c, vec3(1., .93, .68), clamp(vB, 0., 1.) * .62 * smoothstep(5., 20., far)); c = mix(c, vec3(.95, .80, .60), smoothstep(16., 62., far) * .75); gl_FragColor = vec4(c, 1.); }' }))); }
    // 遠くの丘と木立ち
    [[-48, 5.2, 0xc9a98d, .05, 1], [-46, 3.9, 0x9c8a78, .11, 4]].forEach(([z, h, c, k, o]) => { const s = new T.Shape(); s.moveTo(-60, -3); for (let x = -60; x <= 60; x += .5) s.lineTo(x, h * (.62 + .3 * sin(x * k + o) + .1 * sin(x * k * 2.7)) + (k > .1 ? .35 * abs(sin(x * 1.3)) + .3 * abs(noise(x * .9)) : 0)); s.lineTo(60, -3); const m = new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color:c, toneMapped:false })); m.position.z = z; S.scene.add(m); });
    // 風下へ1列に並んだひなげし：同じ風を、順番に受ける
    const pop = (() => { const P = [], N = [], C = [], add = (g, col) => { if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++){ P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); const c = col(p.getX(i), p.getY(i), p.getZ(i)); C.push(...c); } }; const st = new T.CylinderGeometry(.008, .01, 1, 6, 8, true); st.translate(0, .5, 0); add(st, () => [.36, .42, .16]);
      const put = (g, col) => { g.rotateZ(-.12); g.rotateX(.62); g.translate(0, 1.0, 0); add(g, col); };
      for (let k = 0; k < 4; k++){ const g = new T.SphereGeometry(.17, 14, 8, 0, PI * .78, PI * .47, PI * .5); g.scale(1, .62, 1); g.rotateY(k * PI / 2 + (k % 2) * .1); g.translate(0, .1 + (k % 2) * .014, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = atan2(z, x), d = inv(0, .1, y); p.setXYZ(i, x * (1 + .1 * d * sin(a * 9 + k)), y + .018 * d * sin(a * 7 + k * 2), z * (1 + .1 * d * sin(a * 9 + k))); } g.computeVertexNormals(); const u = g.toNonIndexed(), up = u.attributes.position, tone = []; for (let i = 0; i < up.count; i++) tone.push(sm(.045, .085, hypot(up.getX(i), up.getZ(i)))); let n = 0; put(u, () => { const d = tone[n++]; return [lerp(.12, .92, d), lerp(.03, .17, d), lerp(.06, .08, d)]; }); }
      const c = new T.SphereGeometry(.034, 10, 6); c.translate(0, .045, 0); put(c, () => [.55, .62, .3]);
      return { P, N, C }; })();
    const row = Array.from({ length:small ? 5 : 7 }, (_, i, a = small ? 5 : 7) => { const s = (i - (a - 1) / 2) * (small ? .5 : 1.02), x = s * DIR[0], z = 1.0 + s * DIR[1] * 1.5 + (small ? -.6 : 0); return { p:[x, ground(x, z), z, 1.22 + .07 * sin(i * 2.3)], r:[.25, .5, .7 * sin(i * 2.1 + .5), 0] }; }); plant(pop, row, mat(true));
    S.frame = (dt, t) => { U.uT.value = t; U.uW.value = damp(U.uW.value, st.wind, 3, dt); cap('明るいもようが、風下へ走る', '茎はその場で、おじぎして戻るだけ'); };
  }, { cls:'mx-c-plant-tall', bg:'linear-gradient(#a9bfc4 0%,#f3dcb8 46%,#f3d3a4 60%)', cam:[-.3, 2.15, 5.2], target:[0, .95, -1.6], fov:33, fit:1.05, sun:false, still:3.2, label:'麦畑の上を、明るい風のもようが風下へ走り、赤いひなげしが順におじぎする' });
  Object.assign(st, panel(el, [['wind', '風の強さ', .15, 1, .05, .7, v => v < .4 ? '弱い' : v < .8 ? 'ふつう' : '強い']], (s) => { st.wind = s.wind; }));
  return stop;
};
def.field = { name:'穂波（風のもようが走る）', en:'Honami Waves', h:420, tags:['3D', '伝わる波', 'たくさんを軽く'],
  desc:'麦畑に風のかたまりが当たると、穂が倒れて明るく光り、<b>もようだけが風下へ走ります</b>。茎は根元が止まったまま、おじぎして戻るだけです。1列の赤いひなげしを見ると、同じ風を順番に受けているのが分かります。たくさんの物が少しずつ遅れて反応する一覧や、背景の静かな動きの手本になります。',
  recipe:[['もようの速さ', '毎秒 5.2（茎の高さは 約1）'], ['茎の答え', '風の 0.10秒後に倒れ、0.52秒後に逆へ、0.96秒後にもう一度'], ['本数', '広い画面 13,700本（近く 2,700・遠く 11,000）／狭い画面 6,700本'], ['風の強さ', '0.15〜1.0。倒れる角度は最大で約77度'], ['ひなげし', '広い画面 7本／狭い画面 5本。風下へ1列']],
  reduce:'風のかたまりが畑を通っている途中の1枚で止まります。',
  prompt:'three.js で、麦畑を風が渡る「穂波」の見本を作ってください。\n・場面：夕方前の金色の麦畑。低い位置（高さ 2.15）から奥を見る。空は青灰からうすい橙、遠くに低い丘と木立ち。手前に赤いひなげしを7本、風下へ向かって1列に並べる。\n・風のもよう：場所と時刻から、風の強さ 0〜1 を返す式を1つ作ります。sin を3つ重ね、風に直角の向きにも sin でゆがませて、長さのちがうまだらな帯にします。2.2乗して、強い所をはっきりさせます。もようは形を変えず、左から右奥へ毎秒5.2で流します。\n・茎の動き：1本ごとの倒れる量 = 1.08×(0.10秒前の風) − 0.42×(0.52秒前の風) + 0.24×(0.96秒前の風)。これで、押されて倒れたあと、自分のゆれ方で小さくゆれ戻ります。0.52秒と0.96秒は、1本ごとに少しずらします。根元は動かさず、上ほど大きく曲げます。茎を伸び縮みさせないこと。\n・色：根元はこげ茶、茎は #cc8c33、穂は #e8ad4d。倒れた所ほどうすい黄色 #ffedad に明るくし、ゆれ戻った所は少し暗くします。これで、もようが遠くからも見えます。遠くは空気の色にとけ込ませます。\n・軽くする工夫：近くの2,700本だけ、つぶつぶの穂がある形にし、遠くの11,000本は8枚の三角形の板にします。どちらも InstancedBufferGeometry で一度に描き、曲げる計算は頂点シェーダーで行います。すき間は、同じ風で明るさが変わる地面の面でうめます。\n・つまみで風の強さ（0.15〜1.0）を変えられるようにします。\n・スマホの幅では、本数を約半分、ひなげしを5本にします。',
  code:'// 頂点シェーダー：もようは流れ、茎はその場で曲がる\nfloat bend(vec2 root, float t) {\n  return gust(root, t - .10) * 1.08   // 押される\n       - gust(root, t - .52) * .42    // ゆれ戻る\n       + gust(root, t - .96) * .24;   // もう一度、小さく\n}\nfloat angle = bend(root.xz, time) * wind * 1.35 * h;   // h：根元0、先1\nposition = root + vec3(dir.x * sin(angle * .58), cos(angle * .58), dir.y * sin(angle * .58)) * h * height;' };
note.field = { source:[['Waving plants and turbulent eddies（Finnigan、Journal of Fluid Mechanics 2010、英語）', 'https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/waving-plants-and-turbulent-eddies/833E9687F35823F2862DD2C5F3408E89'], ['A frequency lock-in mechanism（Py ほか 2006、英語）', 'https://hal.archives-ouvertes.fr/hal-00158367']], verify:'突風のかたまりが穂を倒しながら風下へ進み、茎のゆれやすさも波の間隔に関わる、という説明にもとづきます。もようの速さ・ゆれの間隔・大きさは、見本用に決めた値です。' };

const it = (k) => ({ wide:true, init:items[k], ...def[k] }), have = (a) => a.filter(k => def[k]).map(it);
TABS.push({ id:'plant', label:'植物と成長', icon:'❧',
  intro:'植物は筋肉を持ちません。水の出入り・片側だけの伸び縮み・ためた反り・風を使って動きます。ゆっくりした動きは速く、速すぎる動きは遅くして、しくみが見えるようにしました。3Dの見本は、ドラッグで見る向きを変えられます。',
  sections:[{ title:'さわる・巻く・ほどける', layout:'cards lg', items:have(['trap', 'mimosa', 'tendril', 'fern']) }, { title:'咲く', layout:'cards lg', items:have(['asagao', 'sun']) }, { title:'風に乗る', layout:'cards lg', items:have(['fluff', 'maple', 'field']) }] });
VD.annotate(TABS, Object.fromEntries(Object.keys(note).map(k => [def[k].name, { checked:'2026年12月23日', ...note[k] }])));
})();
