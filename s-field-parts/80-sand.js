
/* ---------- 8. 砂の模様（3D・黒くみがいた鉄の板） ---------- 板の1辺は4。ゆれの大きさ W(x,z) の表から、砂1粒ずつの跳ね方を決める */
items.push({ name:'砂の模様：ゆれない線だけに、砂が残る', en:'Chladni Figures', h:430, wide:true, tags:['3D', '振動', '砂', '節'],
  desc:'黒くみがいた鉄の板に白い砂をまき、下から音でふるわせます。砂は大きくゆれる所からはじき出され、あちこちへ跳ねるうちに、<b>まったくゆれない線（節）の上にだけ残ります</b>。音の高さを変えると、線の場所が変わり、砂は散ってから次の模様に並び直します。だれも並べていないのに形ができる動きは、読み込みが終わって画面が整う場面や、音に合わせて変わる背景に使えます。',
  init:(el) => { let pick = null; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, R = rng(31), say = caption(S, '#fff4e4'), HZ = 13.7;
    const MODE = [[3, 7, -1], [1, 3, 1], [4, 6, 1], [3, 5, 1], [2, 8, 1]].map(([m, n, sg]) => ({ m, n, sg, f:Math.round(HZ * (m * m + n * n)) })), TB = 161;
    // ゆれの大きさの表（−1〜1）と、その坂の向き
    const tab = MODE.map(({ m, n, sg }) => { const W = new Float32Array(TB * TB); let mx = 0; for (let j = 0; j < TB; j++) for (let i = 0; i < TB; i++){ const x = i / (TB - 1), z = j / (TB - 1), v = Math.cos(m * PI * x) * Math.cos(n * PI * z) + sg * Math.cos(n * PI * x) * Math.cos(m * PI * z); W[j * TB + i] = v; mx = Math.max(mx, Math.abs(v)); } for (let i = 0; i < W.length; i++) W[i] /= mx; return W; });
    S.scene.background = new T.Color('#672a1c'); S.scene.fog = new T.Fog('#672a1c', 10, 19); S.cam.setViewOffset(w, h, nar ? 0 : w * .115, nar ? h * .045 : 0, w, h); if (nar){ S.cam.position.set(0, 6.9, 4.5); S.cam.lookAt(0, -.12, .05); S.cam.fov *= 1.1; S.cam.updateProjectionMatrix(); }
    // 板
    const P0 = new T.PlaneGeometry(4, 4, 48, 48); P0.rotateX(-PI / 2); const brush = new T.CanvasTexture(sprite(512, 512, 1, (c) => { c.fillStyle = '#bbb'; c.fillRect(0, 0, 512, 512); const r = rng(5); for (let i = 0; i < 2600; i++){ c.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${.02 + r() * .05})`; c.fillRect(r() * 512 - 200, r() * 512, 200 + r() * 400, .6); } })); brush.colorSpace = T.SRGBColorSpace; brush.anisotropy = 4;
    const brass = new T.MeshStandardMaterial({ color:0x2b2f36, map:brush, metalness:.55, roughness:.3, shadowSide:T.DoubleSide }), plate = S.add(P0, brass), pp = P0.attributes.position, np = P0.attributes.normal, side = new T.BufferGeometry(), SN = 48, sp = new Float32Array(SN * 4 * 2 * 3), si = []; for (let i = 0; i < SN * 4; i++){ const a = i * 2, b = ((i + 1) % (SN * 4)) * 2; si.push(a, a + 1, b, b, a + 1, b + 1); } side.setAttribute('position', new T.BufferAttribute(sp, 3)); side.setIndex(si); const rim = S.add(side, new T.MeshStandardMaterial({ color:0x9aa0a6, metalness:.9, roughness:.35, side:T.DoubleSide, flatShading:true }));
    const ring = []; for (let i = 0; i < SN; i++) ring.push([i, 0]); for (let i = 0; i < SN; i++) ring.push([SN, i]); for (let i = 0; i < SN; i++) ring.push([SN - i, SN]); for (let i = 0; i < SN; i++) ring.push([0, SN - i]);
    const steel = S.mat('#8b9296', .3, .9), dark = S.mat('#672a1c', .95); S.cyl(.09, 1, steel, 24).position.y = -.6; const drv = S.cyl(.62, .5, S.mat('#2a2422', .5, .4), 48); drv.position.y = -1.15; const lip = S.cyl(.66, .06, steel, 48); lip.position.y = -.92; const fl = S.add(new T.PlaneGeometry(40, 40), dark); fl.rotation.x = -PI / 2; fl.position.y = -1.4;
    S.sun.shadow.camera.left = S.sun.shadow.camera.bottom = -4; S.sun.shadow.camera.right = S.sun.shadow.camera.top = 4;
    // 砂
    const N = nar ? 7500 : 10000, X = new Float32Array(N), Z = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N), VZ = new Float32Array(N), pos = new Float32Array(N * 3), col = new Float32Array(N * 3); for (let i = 0; i < N; i++){ X[i] = R() * 3.96 - 1.98; Z[i] = R() * 3.96 - 1.98; const k = .9 + R() * .1; col[i * 3] = k; col[i * 3 + 1] = k * .975; col[i * 3 + 2] = k * .92; }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3)); const dot = new T.CanvasTexture(sprite(32, 32, 1, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(16, 16, 14, 0, TAU); c.fill(); }));
    const size = nar ? .06 : .056, grain = new T.Points(geo, new T.PointsMaterial({ size, map:dot, alphaTest:.5, vertexColors:true, sizeAttenuation:true })), shade = new T.Points(geo, new T.PointsMaterial({ size:size * 1.12, map:dot, alphaTest:.5, color:0x050607, sizeAttenuation:true })); grain.frustumCulled = shade.frustumCulled = false; shade.position.set(.02, -.006, .012); S.scene.add(shade, grain);
    const cur = new Float32Array(TB * TB); cur.set(tab[0]); let from = tab[0], to = tab[0], mix = 1, idx = 0, amp = 1, ph = 0, calm = 0, tm = 0, man = -99, auto = 0, kick = 0, since = 9;
    const at = (x, z) => { return (((z + 2) * 40 + .5) | 0) * TB + (((x + 2) * 40 + .5) | 0); };
    const sand = (dt) => { let far = 0, air = 0; for (let i = 0; i < N; i++){ if (Y[i] > 0 || VY[i] > 0){ air++; VY[i] -= 9 * dt; Y[i] += VY[i] * dt; X[i] += VX[i] * dt; Z[i] += VZ[i] * dt; if (X[i] < -1.98){ X[i] = -1.98; VX[i] *= -1; } if (X[i] > 1.98){ X[i] = 1.98; VX[i] *= -1; } if (Z[i] < -1.98){ Z[i] = -1.98; VZ[i] *= -1; } if (Z[i] > 1.98){ Z[i] = 1.98; VZ[i] *= -1; } if (Y[i] <= 0){ Y[i] = 0; VY[i] = 0; } continue; }
        const o = at(X[i], Z[i]), A = Math.max(Math.abs(cur[o]) * amp, kick); far += A; if (A < .008 || R() > .05 + A * .75) continue;
        // 跳ねる高さと横への飛び方は、ゆれの大きさしだい。横はほぼ、でたらめな向き。坂の低い側へ少しかたよる
        const ii = o % TB, jj = (o / TB) | 0, gx = (ii < TB - 1 && ii > 0) ? Math.abs(cur[o + 1]) - Math.abs(cur[o - 1]) : 0, gz = (jj < TB - 1 && jj > 0) ? Math.abs(cur[o + TB]) - Math.abs(cur[o - TB]) : 0, a = R() * TAU, k = (.05 + A * .8) * (.4 + R()), gl = Math.hypot(gx, gz) + 1e-4, bi = (.05 + .45 * A) / gl; VY[i] = (.16 + A * 1.65) * (.55 + R() * .6); VX[i] = Math.cos(a) * k - gx * bi; VZ[i] = Math.sin(a) * k - gz * bi; Y[i] = .001; } return air / N; };
    const set = (k) => { if (k === idx && mix === 1) return; from = Float32Array.from(cur); idx = k; to = tab[k]; mix = 0; };
    for (let i = 0; i < 260; i++) sand(1 / 60);
    const hz = document.createElement('p'); hz.className = 'mx-s-field-hz'; hz.setAttribute('aria-hidden', 'true'); hz.innerHTML = '<b></b> Hz'; S.box.append(hz); let shown = MODE[0].f;
    pick = (k) => { man = tm; set(k); };
    S.sim = (dt) => { tm += dt; if (tm - man > 6){ auto += dt; const k = Math.floor((auto + 3.6) / 5.8) % MODE.length; if (k !== idx) set(k); } if (mix < 1){ mix = Math.min(1, mix + dt / .5); const e = mix * mix * (3 - 2 * mix); for (let i = 0; i < cur.length; i++) cur[i] = from[i] + (to[i] - from[i]) * e; } kick = .75 * sm(.15, .5, mix) * (1 - since * .9 > 0 ? 1 - since * .9 : 0); since = mix < 1 ? 0 : since + dt; shown = damp(shown, MODE[idx].f, 9, dt); calm = damp(calm, sand(dt), 8, dt); ph += dt * TAU * 3.2; };
    S.frame = () => { const s = Math.sin(ph) * .042 * amp; for (let j = 0, k = 0; j <= SN; j++) for (let i = 0; i <= SN; i++, k++){ const o = Math.round(j / SN * (TB - 1)) * TB + Math.round(i / SN * (TB - 1)); pp.array[k * 3 + 1] = cur[o] * s; const c0 = o % TB, r0 = (o / TB) | 0, gx = (cur[c0 < TB - 2 ? o + 2 : o] - cur[c0 > 1 ? o - 2 : o]) * s * 10, gz = (cur[r0 < TB - 2 ? o + TB * 2 : o] - cur[r0 > 1 ? o - TB * 2 : o]) * s * 10, q = 1 / Math.sqrt(1 + gx * gx + gz * gz); np.array[k * 3] = -gx * q; np.array[k * 3 + 1] = q; np.array[k * 3 + 2] = -gz * q; } pp.needsUpdate = np.needsUpdate = true;
      ring.forEach(([i, j], q) => { const k = j * (SN + 1) + i, x = pp.getX(k), y = pp.getY(k), z = pp.getZ(k); sp.set([x, y, z, x, y - .07, z], q * 6); }); side.attributes.position.needsUpdate = true;
      for (let i = 0; i < N; i++){ const o = i * 3; pos[o] = X[i]; pos[o + 1] = .012 + Math.max(cur[at(X[i], Z[i])] * s, 0) * .7 + Y[i]; pos[o + 2] = Z[i]; } geo.attributes.position.needsUpdate = true;
      hz.firstChild.textContent = Math.round(shown); if (pick.sync) pick.sync(idx); say(mix < 1 || calm > .42 ? '音の高さが変わって、砂がはじけ飛ぶ' : calm > .13 ? 'ゆれない線へ、砂が集まっていく' : '砂は、ゆれない線の上にだけ残る'); };
    // 横から見ると：板の手前から3割の所を切った、ゆれのはば
    S.after = (c, pw) => { const k = pw / w, bw = nar ? w - 28 : 250, bh = nar ? 74 : 92, x = nar ? 14 : w - bw - 24, y = nar ? h - bh - 12 : h - bh - 22, my = y + bh * .62, row = Math.round((TB - 1) * .66); c.save(); c.scale(k, k);
      { // 切った所：板の上に、図と同じ色の線と白い点をのせる
        const v = new T.Vector3(), pt = (i) => { v.set(-2 + 4 * i / (TB - 1), .02 + cur[row * TB + Math.floor(i)] * Math.sin(ph) * .042, -2 + 4 * row / (TB - 1)).project(S.cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; }; c.lineCap = 'round'; for (const [col, lw] of [['rgba(20,8,4,.7)', 5], ['#f3a06b', 2.4]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let i = 0; i < TB; i += 4) c.lineTo(...pt(i)); c.stroke(); }
        c.fillStyle = '#fff'; c.strokeStyle = '#b4491b'; c.lineWidth = 2; for (let i = 1; i < TB; i++){ const a = cur[row * TB + i - 1], b = cur[row * TB + i]; if (a * b < 0 || a === 0){ c.beginPath(); c.arc(...pt(i - .5), nar ? 3.4 : 4.4, 0, TAU); c.fill(); c.stroke(); } } }
      c.fillStyle = 'rgba(40,16,10,.9)'; c.fillRect(x, y, bw, bh); c.font = `700 12px ${FONT}`; c.fillStyle = '#f6ecd2'; c.fillText('橙の線で切って、横から見ると', x + 10, y + 18);
      const X1 = (i) => x + 12 + (bw - 24) * i / (TB - 1), A = nar ? 15 : 19; c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); for (let i = 0; i < TB; i++) c.lineTo(X1(i), my - Math.abs(cur[row * TB + i]) * A); for (let i = TB - 1; i >= 0; i--) c.lineTo(X1(i), my + Math.abs(cur[row * TB + i]) * A); c.fill(); c.strokeStyle = '#f3a06b'; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i < TB; i++) c.lineTo(X1(i), my - cur[row * TB + i] * A * Math.sin(ph)); c.stroke();
      c.fillStyle = '#fff'; for (let i = 1; i < TB; i++){ const a = cur[row * TB + i - 1], b = cur[row * TB + i]; if (a * b < 0 || a === 0){ c.beginPath(); c.arc(X1(i - .5), my - 2, 4, PI, TAU); c.arc(X1(i - .5), my - 2, 4, 0, PI); c.fill(); } } c.restore(); };
  }, { cam:[0, 5.1, 5.5], target:[0, -.12, .1], fov:29, fit:1.12, still:1.6, env:.75, sun:2.4, sunAt:[-4, 6, 3], orbit:false, cls:'mx-s-field-sand', label:'音でふるえる黒い鉄の板。白い砂が跳ねながら、ゆれない線の上に集まって模様になる' });
    const f = [795, 137, 712, 466, 932], ord = [1, 3, 2, 0, 4]; MX.panel(el, [['f', '音の高さ（Hz）', ord.map(i => '' + f[i]), 3]], (st) => { if (pick) pick(ord[st.f]); }); const btn = [...el.querySelectorAll('.mx-ctl button')];
    const tick = setInterval(() => { if (pick){ clearInterval(tick); let was = -1; pick.sync = (k) => { if (k !== was){ was = k; btn.forEach((b, i) => b.setAttribute('aria-pressed', ord[i] === k)); } }; } }, 200);
    return () => { clearInterval(tick); off(); }; },
  recipe:[['音の高さ', '795 → 137 → 712 → 466 → 932Hz。5.8秒ごとに変わる。ボタンで選ぶと6秒はそのまま'], ['模様の式', 'cos(mπx)cos(nπz) ± cos(nπx)cos(mπz)。(m,n) は 3と7・1と3・4と6・3と5・2と8'], ['砂', '10000粒（スマホの幅では7500粒）。ゆれが大きい所ほど、よく・高く・遠くへ跳ねる'], ['変わり目', '0.5秒で次のゆれ方に移り、約1秒は全部の砂が跳ねる。3秒ほどで並び直す'], ['板のゆれ', '見えるように、1秒3.2回まで遅くし、大きさも広げた'], ['色', '台 赤茶、板 #2b2f36、砂 白、横の図の線 #f3a06b']],
  reduce:'795Hzの、放射と輪の模様ができあがった1枚で止めます。',
  prompt:`音でふるえる鉄の板の上で、砂がひとりでに模様を作る様子（クラドニ図形）を、three.js で作ってください。赤茶の台の上に、黒くみがいた四角い板。ななめ上から見る。
・ゆれの大きさの式：板の上の場所を x, z（0〜1）として W = cos(mπx)cos(nπz) ± cos(nπx)cos(mπz)。最大が1になるよう割って、160×160の表にしておく。(m, n, 符号) は (3,7,−) 795Hz、(1,3,＋) 137Hz、(4,6,＋) 712Hz、(3,5,＋) 466Hz、(2,8,＋) 932Hz。
・砂：白い粒を10000個。1粒ごとに、その場所のゆれ |W| を表から読む。|W| が大きいほど、よく跳ね、高く、横へも遠く飛ぶ。横の向きはでたらめで、ゆれの小さい側へ少しだけかたよらせる。|W| がほとんど0の所では動かない。
・いちばん見せたいこと：音が変わった瞬間に砂がいっせいにはじけ、約3秒かけて、新しい「ゆれない線」の上に並び直す。並び方を直接動かして見せてはいけない。粒の跳ね方だけで模様が出てくるようにする。
・板は W の形にうねらせる（高さは板の幅の1%くらい、1秒に3回ほどに遅くする）。
・5.8秒ごとに音を変える。左下に「795 Hz」を大きく。下に5つのボタン。
・右下に「横から見ると」の図：板の手前寄りに橙の線を1本引き、そこを切った形と、ゆれのはばをうすい面で描き、動かない点に白い丸を置く。
・左上に、いま起きていることを1行。跳ねている砂の割合で文を決める。スマホの幅では砂を7500粒にし、横の図は板の下に置く。`,
  code:`// 砂1粒。ゆれの表 W から、跳ね方を決める
const A = Math.abs(W[cell(x, z)]);              // その場所のゆれ 0〜1
if (onPlate && A > .008 && Math.random() < .05 + A * .75){
  const dir = Math.random() * Math.PI * 2, run = (.05 + A * .8) * (.4 + Math.random());
  vy = (.16 + A * 1.65) * (.55 + Math.random() * .6);    // 大きくゆれる所ほど高く
  vx = Math.cos(dir) * run - slope.x * (.05 + A * .45);  // ほぼでたらめ＋静かな側へ少し
  vz = Math.sin(dir) * run - slope.z * (.05 + A * .45);
}
// A がほぼ0の線の上に来た砂は、もう跳ねない。だから線が残る` });
