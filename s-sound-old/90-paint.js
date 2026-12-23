
/* ---------- 9. スピーカーの上の絵の具（3D） ---------- 膜が上がる速さで絵の具が投げ上がる。柱は伸びるほど細り、くびれて玉になる */
items.push({ name:'低い一打で、絵の具が立ち上がる', en:'Paint on a Speaker', h:480, wide:true, tags:['3D', '絵の具', 'スローモーション', '低い音'],
  desc:'スピーカーにゴムの膜を張り、4色の絵の具をのせて、低い音を一打。スローモーションで見ています。<b>先に膜がぐっと沈み、はね上がった膜が絵の具を投げ上げます</b>。柱は伸びるほど細くなり、首がくびれて、先から玉にちぎれて落ちます。強い一打は高く、弱い一打は低い盛り上がりで終わります。音楽の見出し、低音の強さの表現、「力がたまって放たれる」場面に使えます。',
  init:(el) => { let st, A; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, G = 5.2, RM = 2.05, COL = ['#f2401c', '#ffb300', '#009c8c', '#e2206f'];
    S.scene.background = new T.Color('#f7d3bd'); S.sun.shadow.mapSize.set(1024, 1024); const tab = S.add(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ color:'#7a3420', opacity:.28 })); tab.rotation.x = -PI / 2; tab.position.y = -1.02; tab.castShadow = false;
    // スピーカー：箱とわく、まん中にゴムの膜
    const nav = S.mat('#262d4e', .5), cab = S.box3(5.0, .5, 5.0, nav, .12); cab.position.y = -.77; { const s = new T.Shape(), q = 2.42, r = .3; s.moveTo(-q + r, -q); s.lineTo(q - r, -q); s.quadraticCurveTo(q, -q, q, -q + r); s.lineTo(q, q - r); s.quadraticCurveTo(q, q, q - r, q); s.lineTo(-q + r, q); s.quadraticCurveTo(-q, q, -q, q - r); s.lineTo(-q, -q + r); s.quadraticCurveTo(-q, -q, -q + r, -q); const o = new T.Path(); o.absarc(0, 0, RM + .06, 0, TAU, true); s.holes.push(o); const pl = S.add(new T.ExtrudeGeometry(s, { depth:.42, bevelEnabled:true, bevelSize:.07, bevelThickness:.05, bevelSegments:4, curveSegments:32 }), nav); pl.rotation.x = -PI / 2; pl.position.y = -.5; } const ring = S.add(new T.TorusGeometry(RM + .1, .13, 24, 96), S.mat('#c9ced8', .3, .85)); ring.rotation.x = PI / 2; ring.position.y = .02; for (let i = 0; i < 8; i++){ const a = i / 8 * TAU + .2, b = S.cyl(.06, .06, S.mat('#8a90a0', .3, .9), 16); b.position.set(Math.cos(a) * (RM + .1), .15, Math.sin(a) * (RM + .1)); }
    const NRR = 16, NA = 48, mg = new T.CircleGeometry(RM, NA, 0, TAU), mpos = [], midx = []; for (let i = 0; i <= NRR; i++) for (let j = 0; j <= NA; j++){ const r = i / NRR * RM, a = j / NA * TAU; mpos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } for (let i = 0; i < NRR; i++) for (let j = 0; j < NA; j++){ const a = i * (NA + 1) + j, b = a + NA + 1; midx.push(a, a + 1, b, a + 1, b + 1, b); } mg.dispose(); const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(mpos, 3)); geo.setIndex(midx); geo.computeVertexNormals(); const mem = S.add(geo, new T.MeshPhysicalMaterial({ color:'#20263c', roughness:.36, clearcoat:.5, side:T.DoubleSide }));
    const shape = (r) => { const q = clamp(1 - (r / RM) ** 2); return q * q; };
    // 柱：1本ずつ、場所・色・投げ上がる強さを決めておく
    const R = rng(41), cols = []; const NC = nar ? 15 : 19; for (let i = 0; i < NC; i++){ const a = i * 2.39996 + .4, r = Math.sqrt((i + .3) / NC) * 1.32, sh = shape(r); cols.push({ x:Math.cos(a) * r, z:Math.sin(a) * r, r0:.15 + R() * .07, k:(.52 + .48 * sh) * (.8 + R() * .34), out:.10 + R() * .16, c:COL[i % 4], ph:R(), tw:R() * TAU, n:0 }); }
    const mats = COL.map(c => new T.MeshPhysicalMaterial({ color:c, roughness:.2, clearcoat:1, clearcoatRoughness:.08 }));
    // 柱の形：NV 段の輪
    const NV = 24, NS = 12, ang = [...Array(NS + 1)].map((_, j) => [Math.cos(j / NS * TAU), Math.sin(j / NS * TAU)]); const VN = (NV + 1) * (NS + 1), geos = COL.map((q, k) => { const own = cols.filter(c => c.c === q), g = new T.BufferGeometry(), idx = []; own.forEach((c, o) => { c.g = g; c.o = o * VN; for (let i = 0; i < NV; i++) for (let j = 0; j < NS; j++){ const a = c.o + i * (NS + 1) + j, b = a + NS + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } }); for (const s of ['position', 'normal']) g.setAttribute(s, new T.BufferAttribute(new Float32Array(own.length * VN * 3), 3)); g.setIndex(idx); S.add(g, mats[k]).frustumCulled = false; return g; });   // 同じ色の柱は、1つの形にまとめる
    const sph = new T.SphereGeometry(1, 16, 10), drops = COL.map((c, i) => { const m = new T.InstancedMesh(sph, mats[i], 90); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.scene.add(m); return m; }), pud = COL.map((c, i) => { const m = new T.InstancedMesh(sph, mats[i], 12); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.scene.add(m); return m; });
    // 一打：強さの列。HIT 秒に膜がいちばん下、そのあと上がる
    const BT = 4.6, PW = [1, .42, .78, .3], POW = () => st && st.m ? [0, .3, .65, 1][st.m] : 0, T0 = .75, pw = (n) => POW() || PW[mod(n, 4)], memY = (u, p) => { if (u < 0) return 0; if (u < .45) return -.48 * p * ease.inOutCubic(u / .45); if (u < T0) return p * lerp(-.48, .5, ease.inQuad((u - .45) / (T0 - .45))); const q = u - T0; return p * .5 * Math.exp(-q * 2.6) * Math.cos(q * 8.5); };
    const V0 = 5.0, tipAt = (c, q, p) => { const v = V0 * p * c.k; return v * q - G * q * q / 2; };
    const M = new T.Matrix4(), Q = new T.Quaternion(), P3 = new T.Vector3(), SC = new T.Vector3(), say = caption(S.box, 'mx-s-sound-pt'); let beat = 0, u = 0, p = 1, my = 0, lastP = 0;
    S.sim = (dt, t) => { const tt = t + .22; const n = Math.floor(tt / BT); if (n !== beat || !lastP){ beat = n; p = pw(n); lastP = 1; } u = tt - n * BT; if (u > 1.05) u = 1.05 + (u - 1.05) * .6; my = memY(u, p); };
    let omy = 9; const cnt = [0, 0, 0, 0], drop = (ci, x, y, z, r, st2) => { const i = COL.indexOf(ci); if (cnt[i] >= 90 || r < .008) return; M.compose(P3.set(x, y, z), Q, SC.set(r / Math.sqrt(st2), r * st2, r / Math.sqrt(st2))); drops[i].setMatrixAt(cnt[i]++, M); };
    const ry = new Float32Array(NV + 1), rr = new Float32Array(NV + 1);
    S.frame = () => { const a = geo.attributes.position; if (Math.abs(my - omy) > .0008){ omy = my; for (let i = 0; i <= NRR; i++){ const y = my * shape(i / NRR * RM); for (let j = 0; j <= NA; j++) a.setY(i * (NA + 1) + j, y); } a.needsUpdate = true; geo.computeVertexNormals(); } cnt.fill(0); const pc = [0, 0, 0, 0];
      for (const c of cols){ const rd = Math.hypot(c.x, c.z), base = my * shape(rd), q = u - T0, v = V0 * p * c.k, tipR = c.r0 * .82; let top = 0, neck = 0, brk = 99; if (q > 0){ top = Math.max(0, tipAt(c, q, p)); brk = (.62 + .22 * c.ph) * Math.min(1, .55 + .45 * p); if (v < 2.5) brk = 99; }
        const lx = c.x / (rd || 1) * c.out, lz = c.z / (rd || 1) * c.out, X = (y) => c.x + lx * y, Z = (y) => c.z + lz * y;
        // 体積をほぼ保つ：伸びるほど細い
        const broke = q > brk, tq = q - brk, yb = broke ? tipAt(c, brk, p) : 0; let H = broke ? Math.max(0, yb * .52 + (v * .35 - G * brk * .3) * tq - G * tq * tq * .5) : top; const wide = c.r0 * (1.15 - .15 * clamp(H)), thin = c.r0 * .95 / Math.sqrt(1 + H * 3.4), blob = tipR * (broke ? .62 : 1) * clamp(H * 3.5, .001, 1), squash = H < .02 ? 1 : 0;
        const amp = broke ? .25 * Math.max(0, 1 - tq * 3) : clamp((q - .2) / (brk - .2)) ** 2 * .72;
        for (let i = 0; i <= NV; i++){ const s = i / NV; let y = s * (H + blob * .9), r = lerp(wide * 1.25, thin, sm(0, .42 / (H + .35), s)); if (H > .05){ const s2 = y / (H + blob); r *= 1 - amp * (.5 + .5 * Math.cos(TAU * (s2 * (2.3 + c.ph * 1.1) + c.ph))) * sm(.18, .5, s2); const d = y - H; if (Math.abs(d) < blob) r = Math.max(r * (d > 0 ? Math.sqrt(Math.max(0, 1 - (d / blob) ** 2)) : 1), Math.sqrt(blob * blob - d * d)); else if (d >= blob * .9) r = 0; } else r = wide * 1.25 * Math.sqrt(Math.max(0, 1 - s * s)), y = s * (.1 + H); ry[i] = y; rr[i] = i === NV ? 0 : r; }
        const g = c.g, ps = g.attributes.position.array, ns = g.attributes.normal.array; for (let i = 0; i <= NV; i++){ const i0 = Math.max(0, i - 1), i1 = Math.min(NV, i + 1), sl = -(rr[i1] - rr[i0]), dy = ry[i1] - ry[i0], l = Math.hypot(sl, dy) || 1; for (let j = 0; j <= NS; j++){ const o = (c.o + i * (NS + 1) + j) * 3, [cx, sx] = ang[j]; ps[o] = X(ry[i]) + cx * rr[i]; ps[o + 1] = base + ry[i] - .01; ps[o + 2] = Z(ry[i]) + sx * rr[i]; ns[o] = cx * dy / l; ns[o + 1] = sl / l; ns[o + 2] = sx * dy / l; } }
        // ちぎれた玉：4つ。上ほど速い
        if (broke) for (let k = 0; k < 4; k++){ const f = [1, .84, .70, .60][k], y0 = yb * f, vy = (v - G * brk) * f + (k === 0 ? .12 : 0), y = y0 + vy * tq - G * tq * tq / 2; const land = my * .3 + .06; if (y + base < land && tq > .1) continue; const sr = c.r0 * [.80, .5, .40, .30][k], wob = 1 + .42 * Math.exp(-tq * 3.2) * Math.cos(tq * 15 + k); drop(c.c, X(y0) + lx * tq * .8, y + base * .3 + .02, Z(y0) + lz * tq * .8, sr, Math.sqrt(wob)); }
        // 根もとのたまり
        const i = COL.indexOf(c.c); if (pc[i] < 12){ M.compose(P3.set(c.x, base + .005, c.z), Q, SC.set(c.r0 * 1.95, .075, c.r0 * 1.95)); pud[i].setMatrixAt(pc[i]++, M); } }
      for (const g of geos) g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; drops.forEach((m, i) => { m.count = cnt[i]; m.instanceMatrix.needsUpdate = true; }); pud.forEach((m, i) => { m.count = pc[i]; m.instanceMatrix.needsUpdate = true; });
      const nm = p > .7 ? '強い一打' : p > .5 ? '中くらいの一打' : '弱い一打', q = u - T0; say((u < .5 ? '膜が、先に沈む' : q < 0 ? 'はね上がる膜が、絵の具を投げる' : q < .55 ? (p < .5 ? '弱い一打：低く盛り上がるだけ' : '柱が伸びて、細くなる') : q < 1.75 ? (p < .5 ? '弱い一打：ちぎれずに、もどる' : '首がくびれ、先から玉にちぎれる') : '静かになって、次の一打を待つ') + '<small>' + nm + '</small>'); if (A) A.tick(); };
    el._S = { now:() => [beat, u, p] };
  }, { cam:[0, 4.4, 9.2], target:[0, .92, 0], fov:29, env:.4, sun:3.1, sunColor:'#fff4e6', sunAt:[-4, 8, 5], shadow:5, orbit:true, fit:1.05, still:1.72, bg:'#f7d3bd', label:'スピーカーの膜の上で、4色の絵の具の柱が立ち上がり、先が玉にちぎれている', cls:'mx-s-sound-paint' });
    st = MX.panel(el, [['m', '強さ', ['強弱をつける', '弱', '中', '強'], 0]]);
    A = sound(el, (ac, out) => { let last = -1; const hit = (t, p) => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); o.type = 'triangle'; o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(88, t + .09); l.type = 'lowpass'; l.frequency.value = 500; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(l).connect(g).connect(out); o.start(t); o.stop(t + .6); }; return (t) => { const [n, u, p] = el._S.now(); if (u > .02 && u < .6 && last !== n){ last = n; hit(t + .01, p); } }; }, { vol:.3 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['拍', '4.6秒に1打。強さは 1 → 0.42 → 0.78 → 0.3 のくり返し'], ['膜', '0.45秒かけて0.48沈み（強い一打の時）、0.3秒で0.5までだんだん速く上がる。そのあと小さくゆれて止まる'], ['絵の具の高さ', '膜が上がりきった時に放す。高さ＝速さ×時間−5.2×時間²÷2。速さ＝5.0×強さ×（まん中ほど大きい数）'], ['柱の太さ', 'もとの太さ×0.95÷√(1＋3.4×高さ)。伸びるほど細い'], ['ちぎれ', '放してから約0.6〜0.85でくびれが深くなり、上が4つの玉、下が短い柱に分かれる。玉は少しの間、たてと横にふるえる'], ['スロー', '柱が伸びきる所から、時間を0.6倍に遅くする'], ['色', '絵の具 #f2401c・#ffb300・#009c8c・#e2206f、スピーカー #262d4e、背景 #f7d3bd']],
  reduce:'柱の先が玉にちぎれた、いちばん高い瞬間の1枚で止めます。',
  prompt:`スピーカーの上の絵の具が、低い一打で立ち上がるようすを、three.js の3Dのスローモーションで作ってください。
・舞台：あんず色 #f7d3bd の背景に、紺 #262d4e の四角いスピーカーを、ななめ上から見る。まん中に銀のわくと、黒っぽいゴムの丸い膜。膜の上に、朱 #f2401c・山吹 #ffb300・青緑 #009c8c・桃 #e2206f のつやのある絵の具を19か所にたらす。
・1打4.6秒。まず0.45秒かけて膜が沈み、次の0.3秒で速くはね上がる。絵の具は、膜が上がりきった瞬間に放される（膜より先に動かさない）。
・絵の具の柱：高さ＝速さ×時間−重さ×時間²÷2。まん中に近いほど速い。伸びるほど細くし、先は丸くふくらませる。
・柱が伸びきるころ、時間を0.6倍に遅くする。首のくびれを深くし、先から大小4つの玉にちぎる。玉は少しふるえながら落ち、残った柱は低くなって、たまりにもどる。
・強さは「強→弱→中→さらに弱」。弱い時は低く盛り上がるだけで、ちぎれない。「強弱をつける・弱・中・強」の切り替えを付ける。
・字幕は、いまの状態から「膜が、先に沈む」「柱が伸びて、細くなる」「首がくびれ、先から玉にちぎれる」と変える。
・「音を鳴らす」を押した時だけ、膜の動きに合わせて、太鼓のような低い音を小さく鳴らす。もう一度押すと止める。`,
  code:`// 膜が上がりきった時からの時間 q で、柱の先の高さを決める
const v = 5.0 * power * strength(r);          // まん中ほど速い
const top = Math.max(0, v * q - 5.2 * q * q / 2);
// 伸びるほど細い（絵の具の量は変わらないので）
const thin = r0 * .95 / Math.sqrt(1 + 3.4 * top);
// くびれ：時間とともに深くなり、ちぎれたら玉にする
const neck = clamp((q - .2) / (cut - .2)) ** 2 * .72;
radius *= 1 - neck * (.5 + .5 * Math.cos(waves * y));
if (q > cut) balls.forEach(b => {
  b.y = b.y0 + b.v * (q - cut) - 5.2 * (q - cut) ** 2 / 2;
});` });
