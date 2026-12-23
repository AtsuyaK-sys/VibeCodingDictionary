/* ---------- 2. 地震計（3D） ---------- 地面・台・ドラムが動き、おもりと針は慣性で残る */
items.push({ name:'地震計：動かない針が、ゆれを描く', en:'Smoked-Drum Seismograph', h:440, wide:true, tags:['3D', '慣性', '記録', '地震'],
  desc:'針がふるえて線を描くように見えますが、本当は逆です。<b>地面も台もドラムも横にゆれ、重いおもりと、そこに付いた針だけが元の場所に残ります</b>。点線の上から動かないおもりを見ていると、それが分かります。針は、すすを付けた黒い紙をひっかいて、下の白い紙を出しています。先に来る小さく速いゆれがP波、あとから来る大きなゆれがS波です。「動く物と、動かない基準」を1画面に置く見せ方は、変化の大きさを伝える図に使えます。',
  init:(el) => MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, L = nar ? 2.7 : 4.2, span = nar ? .3 : .75, BX = L / 2 + span + .22, RD = 1, CY = 1.15, LOOP = 15, TC = 54 * RAD, REV = 14, ADV = .15, PX = nar ? 640 : 1024, PY = 768;
    S.sun.shadow.mapSize.set(1024, 1024); S.cam.setViewOffset(w, h, nar ? 0 : -w * .1, nar ? -h * .085 : 0, w, h); const bg = new T.Color('#d8cdb6'); S.scene.background = bg;
    const iron = S.mat('#27413c', .42, .35), brass = S.mat('#c99a45', .28, .95), dark = S.mat('#2a2826', .5, .6), wood = S.mat('#6b3f22', .55), red = S.mat('#c8321c', .45);
    const G = S.group(), B = (a, b, c, m, x, y, z, r = .03) => { const q = S.box3(a, b, c, m, r, G); q.position.set(x, y, z); return q; }, X = (r, len, m, x, y, z, p = G, seg = 32) => { const q = S.cyl(r, len, m, seg, p); q.rotation.z = PI / 2; q.position.set(x, y, z); return q; };
    // 地面（切り取った土のかたまり）と、台
    const W = BX * 2 + .7, strata = sprite(512, 128, 1, (c) => { const R = rng(4); [['#8d7a52', 0], ['#a2825a', 14], ['#7f5d40', 46], ['#94755a', 78], ['#6b5140', 104]].forEach(([k, y]) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, 128); for (let x = 0; x <= 512; x += 8) c.lineTo(x, y + (y ? 5 * noise(x * .02, y) : 0)); c.lineTo(512, 128); c.fill(); }); for (let i = 0; i < 420; i++){ c.fillStyle = R() < .5 ? 'rgba(255,240,210,.16)' : 'rgba(40,25,15,.2)'; c.beginPath(); c.ellipse(R() * 512, 18 + R() * 110, 1 + R() * 5, 1 + R() * 2.4, R(), 0, TAU); c.fill(); } });
    const st = new T.CanvasTexture(strata); st.colorSpace = T.SRGBColorSpace; const soil = S.add(new T.BoxGeometry(W + .9, .75, 3.1), [0, 1, 2, 3, 4, 5].map(i => i === 2 ? S.mat('#a9a48f', .95) : new T.MeshStandardMaterial({ map:st, roughness:1 })), G); soil.position.y = -.575;
    B(W, .2, 2.3, wood, 0, -.1, 0, .05);
    for (const s of [-1, 1]){ const x = s * BX; B(.2, 4.35, .34, iron, x, 2.15, -.1, .05); B(.34, .16, 1.7, iron, x, .08, 0, .05); B(.2, .2, 1.1, iron, x, CY, 0, .04); X(.17, .34, brass, x, CY, 0); }
    B(BX * 2 + .7, .26, .36, iron, 0, 4.36, -.1, .06); { const q = S.cyl(.13, .22, brass, 28, G); q.position.set(0, 4.15, -.1); }
    // ドラム
    const cv = document.createElement('canvas'); cv.width = PX; cv.height = PY; const c = cv.getContext('2d', { willReadFrequently:true }), R = rng(9), soot = () => { c.fillStyle = '#17110d'; c.fillRect(0, 0, PX, PY);
      for (let i = 0; i < 900; i++){ const y = R() * PY, x = R() * PX, r = 12 + R() * 60, q = c.createRadialGradient(x, y, 0, x, y, r), a = .05 * R(); q.addColorStop(0, R() < .6 ? `rgba(120,78,42,${a})` : `rgba(0,0,0,${a * 3})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
      const m = PX * .022; for (const s of [0, 1]){ c.fillStyle = '#e9dfc8'; c.beginPath(); c.moveTo(s * PX, 0); for (let y = 0; y <= PY; y += 8) c.lineTo(s ? PX - m - 3 * noise(y * .05, 3) : m + 3 * noise(y * .05, 7), y); c.lineTo(s * PX, PY); c.fill(); }
      c.fillStyle = 'rgba(210,190,150,.4)'; c.fillRect(0, PY * .5, PX, 2); };
    soot(); const tex = new T.CanvasTexture(cv); tex.flipY = false; tex.colorSpace = T.SRGBColorSpace; tex.wrapT = T.RepeatWrapping; tex.generateMipmaps = false; tex.minFilter = T.LinearFilter; tex.anisotropy = 4;
    const N = 96, P = [], Q = [], V = [], I = []; for (let i = 0; i <= N; i++) for (const s of [0, 1]){ const a = i / N * TAU; P.push((s - .5) * L, Math.sin(a) * RD, Math.cos(a) * RD); Q.push(0, Math.sin(a), Math.cos(a)); V.push(s, i / N); } for (let i = 0; i < N; i++){ const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); geo.setIndex(I);
    const drum = S.group(G); drum.position.y = CY; X(.065, BX * 2 + 1.1 + span, brass, 0, 0, 0, drum); S.add(geo, new T.MeshStandardMaterial({ map:tex, roughness:.72, side:T.DoubleSide }), drum);
    for (const s of [-1, 1]){ const d = X(RD - .015, .05, brass, s * (L / 2 - .01), 0, 0, drum, 64); const e = X(.3, .12, brass, s * (L / 2 + .04), 0, 0, drum); for (let i = 0; i < 6; i++){ const a = i / 6 * TAU, q = X(.17, .08, dark, s * (L / 2 + .0), Math.sin(a) * .62, Math.cos(a) * .62, drum, 24); } }
    // おもりと針（地面には付いていない）
    const top = new T.Vector3(), rod = S.cyl(.022, 1, dark, 12), M = S.group(), mass = S.add(new T.LatheGeometry([...[...Array(37)].map((_, i) => { const a = -PI / 2 + i / 36 * PI * .9; return new T.Vector2(.62 * Math.cos(a), .5 * Math.sin(a)); }), new T.Vector2(.12, .5), new T.Vector2(.1, .62), new T.Vector2(.0, .62)], 64), S.mat('#3b3f42', .38, .75), M); const belt = S.add(new T.TorusGeometry(.625, .03, 12, 64), brass, M); belt.rotation.x = PI / 2;
    const MY = 3.0, tip = new T.Vector3(0, CY + Math.sin(TC) * RD, Math.cos(TC) * RD), curve = new T.CatmullRomCurve3([[0, MY - .2, .5], [0, MY - .42, .86], [0, tip.y + .42, tip.z + .3], [0, tip.y + .1, tip.z + .07]].map(p => new T.Vector3(p[0], p[1] - MY, p[2]))); S.add(new T.TubeGeometry(curve, 40, .032, 12), brass, M);
    const nd = S.add(new T.ConeGeometry(.055, .2, 20), red, M); nd.position.set(0, tip.y - MY + .07, tip.z + .045); nd.rotation.x = PI - .55; const col = S.cyl(.06, .1, red, 20, M); col.position.set(0, tip.y - MY + .2, tip.z + .14); col.rotation.x = .6;
    // ゆれ：P波は小さく速い、S波は大きくゆっくり
    const AT = .9, AS = 3.5, env = (u, a, d) => u < 0 ? 0 : (1 - Math.exp(-u / a)) * Math.exp(-u / d), eP = (t) => env(t - AT, .12, 1.7), eS = (t) => env(t - AS, .35, 2.6);
    const ground = (t) => { const u = mod(t, LOOP), n = Math.floor(t / LOOP) * 3.7; return .12 * eP(u) * (Math.sin(TAU * 4.1 * u + n) + .5 * Math.sin(TAU * 5.7 * u)) + eS(u) * (.5 * Math.sin(TAU * 1.35 * u + n) + .2 * Math.sin(TAU * 2.1 * u + 1 + n) + .07 * Math.sin(TAU * 3.4 * u)) + .004 * noise(t * 9, 2); };
    let mx = 0, vx = 0, psi = 0, dx0 = span, lift = 0, last = null; const w0 = TAU / 9;
    const line = (a, b, k = 1) => { for (const [lw, s] of [[5.6, 'rgba(150,104,62,.45)'], [3, '#f6eedb']]){ c.strokeStyle = s; c.lineWidth = lw * k; c.lineCap = 'round'; for (const o of [0, PY, -PY]){ if (Math.min(a[1], b[1]) + o > PY + 4 || Math.max(a[1], b[1]) + o < -4) continue; c.beginPath(); c.moveTo(a[0], a[1] + o); c.lineTo(b[0], b[1] + o); c.stroke(); } } };
    let gx = 0, dirty = true;
    // 前に書いた、静かな日の線（ときどき小さなゆれ）
    const quiet = (n, f) => { for (let i = 1; i <= n; i++){ let q = null; for (let y = -8; y <= PY + 8; y += 5){ const a = y / PY * TAU, o = f - (i + (a - TC) / TAU - 1) * ADV * -1, e = i % 4 === 2 ? .05 * Math.exp(-(((a - 2.2 - i * .3) / .28) ** 2)) * Math.sin(a * 90) : i % 5 === 0 ? .035 * Math.exp(-(((a - 4.4) / .4) ** 2)) * Math.sin(a * 70) : 0, p = [(-o + L / 2 + e + .004 * noise(a * 12, i)) / L * PX, y]; if (q) line(q, p, .8); q = p; } } };
    const step = (dt, t) => { gx = ground(t); for (let i = 0; i < 4; i++){ const H = dt / 4; vx += (-w0 * w0 * (mx - gx) - 2 * .5 * w0 * vx) * H; mx += vx * H; } psi += dt * TAU / REV;
      const off = dx0 - psi / TAU * ADV; if (off < -span && lift <= 0){ lift = 1; soot(); quiet(nar ? 6 : 8, span); } if (lift > 0){ lift -= dt / 1.6; dx0 += dt * 2 * span / 1.6; if (lift <= 0){ lift = 0; } last = null; return; }
      const x = (mx - gx - off + L / 2) / L * PX, yy = mod(TC + psi, TAU) / TAU * PY, p = [x, yy]; if (last){ const q = [last[0], last[1]]; if (q[1] - yy > PY / 2) q[1] -= PY; line(q, p); } last = p; dirty = true; };
    // 前の2周ぶんは、はじめから紙に残っている
    quiet(nar ? 6 : 8, dx0); { let t = -REV * .98; while (t < 0){ step(1 / 120, t); t += 1 / 120; } }
    S.sim = (dt, t) => { step(dt / 2, t - dt / 2); step(dt / 2, t); };
    const v = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    let up0 = -1; bake(T, G); bake(T, drum); bake(T, M);
    S.frame = (dt, t) => { G.position.x = gx; drum.position.x = dx0 - psi / TAU * ADV; drum.rotation.x = psi; M.position.set(mx, MY + .25 * Math.sin(PI * clamp(lift)), 0); top.set(gx, 4.12, -.1); v.set(mx, M.position.y + .55, 0); const len = v.distanceTo(top); rod.scale.y = len; rod.position.copy(v).add(top).multiplyScalar(.5); rod.quaternion.setFromUnitVectors(up, top.clone().sub(v).normalize()); if (dirty && Math.abs(t - up0) > .025){ tex.needsUpdate = true; dirty = false; up0 = t; } };
    const pr = (x, y, z) => { v.set(x, y, z).project(S.cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
    S.after = (g, pw) => { const k = pw / w, u = mod(S.t, LOOP), p = eP(u), s = eS(u), a = Math.abs(gx - mx); g.save(); g.scale(k, k); const ink = '#2b211a';
      // 動かない基準の線
      const A = pr(0, 4.7, .62), D = pr(0, tip.y + .5, .62); g.setLineDash([5, 6]); g.strokeStyle = '#b3260f'; g.lineWidth = 2; for (const [c1, l1] of [['rgba(255,248,232,.75)', 4], ['#c8321c', 2]]){ g.strokeStyle = c1; g.lineWidth = l1; g.beginPath(); g.moveTo(A[0], nar ? 96 : 0); g.lineTo(D[0], D[1]); g.stroke(); } g.setLineDash([]);
      const say = s > .1 && u < AS + 3.2 ? 'S波：大きくゆれる' : s > .02 ? 'ゆれが弱まっていく' : p > .06 ? 'P波：小さく、速い' : '静か。線はまっすぐ'; g.fillStyle = ink; g.textBaseline = 'alphabetic'; fitF(g, say, nar ? 17 : 21, w - 66); g.fillText(say, nar ? 14 : 24, nar ? 32 : 40);
      // 地面のずれを、横の目もりで見せる
      const y = nar ? 58 : 66, x0 = nar ? 14 : 24, ww = nar ? 150 : 190, cx = x0 + ww / 2, sc = ww / 1.5; g.font = `700 13px ${FONT}`;
      [['地面', gx, '#1d5a50'], ['おもり', mx, '#b3260f']].forEach(([n, q, col], i) => { const yy = y + i * 22; g.fillStyle = 'rgba(43,33,26,.16)'; g.fillRect(x0, yy - 5, ww, 10); g.fillStyle = col; const X1 = cx + clamp(q * sc, -ww / 2 + 5, ww / 2 - 5); g.fillRect(Math.min(cx, X1) , yy - 5, Math.abs(X1 - cx), 10); g.fillRect(X1 - 2.5, yy - 8, 5, 16); g.fillStyle = ink; g.fillText(n, x0 + ww + 10, yy + 5); }); g.restore(); };
  }, { cam:[1.6, 3.6, 10.5], target:[0, 1.8, 0], fov:26, env:.55, sun:2.7, sunAt:[-5, 7, 6], shadow:5.2, fit:.98, still:6.4, orbit:true, cls:'mx-s-meter-quake', label:'地面と台とドラムが横にゆれ、つるしたおもりと針だけがその場に残って、黒い紙に白い波の線をひっかく地震計の3Dの図' }),
  recipe:[['順番', 'P波が 0.9秒、S波が 3.5秒に着く。1周 15秒'], ['ゆれ', 'P波は1秒に約4回・小さい。S波は1秒に約1.4回・P波の約4倍'], ['おもり', '自分だけなら9秒で1往復するゆっくりさ。だから速いゆれに付いていけない'], ['ドラム', '14秒で1周。1周ごとに横へ少しずれるので、線はらせんになる'], ['色', 'すす #17110d・線 #f3ead6・鉄 #27413c・針 #c8321c']],
  reduce:'S波のゆれがいちばん大きい所の1枚で止めます。',
  prompt:`昔の「すす書き地震計」を three.js の3Dで作ってください。伝えたいことは1つ：「動くのは地面のほうで、おもりと針は動かない」。
・部品：切り取った土のかたまり、その上の木の台、両側の深緑の鉄の柱と横木、しんちゅうの軸で横向きに支えた大きなドラム（半径1、長さ4.2）、横木から細い棒でつるした重い鉄のおもり、おもりから手前へ曲がって下り、ドラムの上手前（水平から54度）に触れる針。針の先だけ朱 #c8321c。背景は明るい砂色 #d8cdb6 の壁。
・動き：土・台・柱・ドラムを1つのグループにして、地面のずれ g(t) で左右に動かす。おもりは「自分の周期9秒・減衰0.5の振り子」として計算し、ほとんど残る。針はおもりに付ける。針のほうを振動させてはいけない。
・g(t)：0.9秒からP波（1秒に4回、幅0.12、すぐ弱まる）、3.5秒からS波（1秒に1.4回ほど、幅0.5、ゆっくり弱まる）。15秒でくり返し、最後の3秒は静か。
・記録：ドラムの皮は Canvas のテクスチャ。黒に近いすす #17110d の面に、毎フレーム「針の位置−ドラムの位置」と「ドラムの回転角」から求めた点を、明るい線 #f3ead6 でつなぐ。ドラムは14秒で1周し、1周ごとに横へ0.15ずれるので、線がらせんに並ぶ。はじめから、静かな日の線を10本ほど描いておく。両端はすすの付いていない紙の色を残す。
・左上に「静か。線はまっすぐ」「P波が着いた」「S波が着いた」を、ゆれの強さから切り替えて出す。その下に、地面とおもりのずれを2本の帯で並べる。おもりの上に、動かない基準の点線を1本引く。`,
  code:`group.position.x = ground(t);                         // 地面・台・ドラムが動く
v += (-w0*w0 * (mass - ground(t)) - 2*.5*w0 * v) * dt;  // おもり：周期9秒の振り子
mass += v * dt;                                        // ほとんど元の場所に残る
const x = (mass - ground(t) - feed + L/2) / L * canvas.width;    // 針とドラムの、横のずれ
const y = ((contact + turn) % TAU) / TAU * canvas.height;        // ドラムの回転
ctx.lineTo(x, y); ctx.stroke(); texture.needsUpdate = true;` });

