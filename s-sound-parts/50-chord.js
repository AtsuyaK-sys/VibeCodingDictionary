
/* ---------- 5. 和音の彫刻（3D） ---------- x＝ド、y＝ミ、z＝ソ の速さで動く点の道。比が 4:5:6 のときだけ、同じ道にもどる */
items.push({ name:'和音の彫刻：ぴったり合うと、形が止まる', en:'Chord Sculpture', h:460, wide:true, tags:['3D', '和音', 'くり返し', '影'],
  desc:'ド・ミ・ソの3つの音で、1つの点を横・縦・奥へ同時にゆらすと、空中に1本の線の彫刻ができます。3つの音の速さが<b>ぴったり 4:5:6 なら、点は同じ道をまわり続け、形が止まります</b>。ピアノの調律ではミがほんの少し高いので、道が毎回ずれ、彫刻はいつまでも形を変えます。壁と床の影は、2つずつの音の組み合わせです。ミの入らない、ドとソだけの床の影は、はじめから止まったままです。音合わせ、設定が「決まる」瞬間、数字がそろった時の演出に使えます。',
  init:(el) => { let st, A; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, N = 720, RG = 6, R = 1.42, WX = -2.15, WZ = -2.15, FY = -1.95, r0 = nar ? .038 : .034; if (nar) S.cam.setViewOffset(w, h, 0, -19, w, h);   // スマホ：字幕の分だけ、絵を下げる
   
    S.scene.background = new T.Color('#e6d3c3'); const wall = S.mat('#ecdccd', .95);
    const mkw = (a, b, c, d, e, f) => { const m = S.add(new T.PlaneGeometry(14, 9), wall); m.position.set(a, b, c); m.rotation.set(d, e, f); m.castShadow = false; }; mkw(WX + 7, FY + 4.5, WZ, 0, 0, 0); mkw(WX, FY + 4.5, WZ + 7, 0, PI / 2, 0); const fl = S.add(new T.PlaneGeometry(14, 14), S.mat('#dcc5b2', .95)); fl.rotation.x = -PI / 2; fl.position.set(WX + 7, FY, WZ + 7); fl.castShadow = false;
    // 線の太さを付けた管。面の張り方は最初に作り、点と向きだけ毎コマ直す
    const pos = new Float32Array(N * RG * 3), nor = new Float32Array(N * RG * 3), idx = []; for (let i = 0; i < N; i++) for (let j = 0; j < RG; j++){ const a = i * RG + j, b = i * RG + (j + 1) % RG, i2 = (i + 1) % N, c = i2 * RG + j, d = i2 * RG + (j + 1) % RG; idx.push(a, b, c, b, d, c); }
    const geo = new T.BufferGeometry(), ap = new T.BufferAttribute(pos, 3), an = new T.BufferAttribute(nor, 3); geo.setAttribute('position', ap); geo.setAttribute('normal', an); geo.setIndex(idx);
    const mat = new T.MeshPhysicalMaterial({ color:'#c8862a', metalness:.75, roughness:.26, clearcoat:.6 }), sculpt = new T.Mesh(geo, mat); sculpt.frustumCulled = false; S.scene.add(sculpt);
    const shm = ['#dfa997', '#d49c8a', '#8d7a6b'].map(c => new T.MeshBasicMaterial({ color:c, toneMapped:false })), sh = shm.map(m => { const k = new T.Mesh(geo, m); k.frustumCulled = false; S.scene.add(k); return k; });
    sh[0].scale.set(1, 1, .0004); sh[0].position.z = WZ + .012; sh[1].scale.set(.0004, 1, 1); sh[1].position.x = WX + .012; sh[2].scale.set(1, .0004, 1); sh[2].position.y = FY + .012;
    const cs = [...Array(RG)].map((_, j) => [Math.cos(j / RG * TAU), Math.sin(j / RG * TAU)]), PSI = .06, PHI = .12, P = (a, phi, psi) => [R * Math.sin(4 * a), R * Math.sin(5 * a + phi), R * Math.sin(6 * a + psi)];
    let old = '';
    const build = (phi, psi) => { const key = phi.toFixed(4) + psi.toFixed(4); if (key === old) return; old = key; let ux = 0, uy = 1, uz = 0; for (let i = 0; i < N; i++){ const a = i / N * TAU, x = R * Math.sin(4 * a), y = R * Math.sin(5 * a + phi), z = R * Math.sin(6 * a + psi); let tx = 4 * Math.cos(4 * a), ty = 5 * Math.cos(5 * a + phi), tz = 6 * Math.cos(6 * a + psi); const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; let d = ux * tx + uy * ty + uz * tz; ux -= d * tx; uy -= d * ty; uz -= d * tz; const q = Math.hypot(ux, uy, uz) || 1; ux /= q; uy /= q; uz /= q; const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux;
        for (let j = 0; j < RG; j++){ const [c, s] = cs[j], o = (i * RG + j) * 3, nx = ux * c + vx * s, ny = uy * c + vy * s, nz = uz * c + vz * s; nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz; pos[o] = x + nx * r0; pos[o + 1] = y + ny * r0; pos[o + 2] = z + nz * r0; } } ap.needsUpdate = an.needsUpdate = true; };
    // 走る玉と、影へ下ろした糸
    const ball = S.add(new T.SphereGeometry(.12, 28, 20), new T.MeshPhysicalMaterial({ color:'#1f4f8f', roughness:.25, clearcoat:1 })), dots = shm.map((m, i) => { const k = new T.Mesh(new T.CircleGeometry(.1, 28), new T.MeshBasicMaterial({ color:'#1f4f8f', toneMapped:false })); if (i === 1) k.rotation.y = PI / 2; if (i === 2) k.rotation.x = -PI / 2; S.scene.add(k); return k; }), lp = new Float32Array(18), lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lp, 3)); const ln = new T.LineSegments(lg, new T.LineBasicMaterial({ color:'#1f4f8f', transparent:true, opacity:.55 })); ln.frustumCulled = false; S.scene.add(ln);
    // ミのずれ（セント）。ピアノの調律は +13.7。合わせていって、止まる（ドとソは、いつも 2:3 に合わせておく）
    const LOOP = 17, E = [[0, 13.7], [3.2, 13.7], [6.6, 0, ease.inOutSine], [13.6, 0], [15.4, 13.7, ease.inOutSine], [17, 13.7]], ct = (t) => track(E, mod(t, LOOP)); let sum = 0; for (let i = 0; i < 1700; i++) sum += ct(i / 100) * .01; const K = TAU * Math.round(sum * .125 / TAU) / sum;
    let phi = PHI, psi = PSI, c3 = 13.7, c5 = 0, a = 0, was = 0; { for (let i = 0; i < 660; i++){ phi -= ct(i / 100) * .01 * K; } }
    S.sim = (dt, t) => { const man = st && st.m === 1; if (man){ c3 = damp(c3, st.c, 8, dt); if (Math.abs(c3) < .25) c3 = 0; } else { if (was) c3 = damp(c3, ct(t), 6, dt); else c3 = ct(t); if (Math.abs(c3 - ct(t)) < .05) was = 0; } if (man) was = 1; phi += c3 * K * dt; a += dt * TAU / 9; };
    const say = caption(S.box, ''), steel = new T.Color('#6d7f8c'), gold = new T.Color('#d8942c'), v = new T.Vector3();
    const lab = [['ドとミの影', R * 1.0, FY + .30, WZ, 0], ['ソとミの影', WX, FY + .30, R * 1.0, 1], ['ドとソの影', R * .9, FY, R * 1.28, 2]];
    S.frame = () => { build(phi, psi); const fit = Math.exp(-Math.pow(c3 / 3.2, 2)); mat.color.copy(steel).lerp(gold, fit); mat.metalness = lerp(.5, .78, fit); const p = P(a, phi, psi); ball.position.set(...p); dots[0].position.set(p[0], p[1], WZ + .03); dots[1].position.set(WX + .03, p[1], p[2]); dots[2].position.set(p[0], FY + .03, p[2]); lp.set([...p, p[0], p[1], WZ, ...p, WX, p[1], p[2], ...p, p[0], FY, p[2]]); lg.attributes.position.needsUpdate = true;
      const man = st && st.m === 1, x = Math.abs(c3); say(x < .3 ? 'ぴったり 4:5:6：形が止まる<small>玉は、いつも同じ道をまわる</small>' : x < (man ? 6 : 13.2) ? 'ミが合ってくると、動きがゆっくりに<small>ミのずれ ' + c3.toFixed(1) + 'セント</small>' : (man ? 'ミがずれると、道が閉じない' : 'ピアノの調律：形が変わり続ける') + '<small>ミのずれ ' + (c3 > 0 ? '+' : '') + c3.toFixed(1) + 'セント</small>'); if (st && !man) follow(el, 0, c3.toFixed(1), (c3 > .05 ? '+' : '') + c3.toFixed(1)); if (A) A.tick(); };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.font = `700 12px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [s, x, y, z, i] of lab){ v.set(x, y, z).project(S.cam); c.fillStyle = i === 2 ? '#4b392d' : '#8d2f17'; c.fillText(s, (v.x + 1) / 2 * w, (1 - v.y) / 2 * h); } c.restore(); };
    el._S = { now:() => [c3, c5] };
  }, { cam:[7.4, 4.3, 7.9], target:[-.15, -.42, -.15], fov:27.5, env:.85, sun:1.7, sunColor:'#fff3e2', sunAt:[5, 8, 4], shadow:6, fit:1.12, still:9, bg:'#e6d3c3', label:'部屋の角に浮かぶ金色の線の彫刻と、壁と床にうつる3つの影', cls:'mx-s-sound-chord' });
    st = MX.panel(el, [['m', '合わせ方', ['自動', '自分で合わせる'], 0], ['c', 'ミの高さ', -30, 30, .5, 13.5, v => (v > 0 ? '+' : '') + v]], (s, k) => { if (k === 'c' && s.m !== 1) el.querySelectorAll('.mx-seg button')[1].click(); });
    A = sound(el, (ac, out) => { const wv = ac.createPeriodicWave(new Float32Array(9), Float32Array.from([0, 1, .5, .4, .32, .26, .16, .1, .06])), o = [261.6, 327, 392.4].map((f, i) => { const q = ac.createOscillator(), g = ac.createGain(); q.setPeriodicWave(wv); q.frequency.value = f; g.gain.value = .3; q.connect(g).connect(out); q.start(); return q; }); return (t) => { const [c3, c5] = el._S.now(); to(o[1].frequency, 327 * Math.pow(2, c3 / 1200), t, .03); to(o[2].frequency, 392.4 * Math.pow(2, c5 / 1200), t, .03); }; }, { vol:.13 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['線の式', 'x＝sin(4a)、y＝sin(5a＋ずれ1)、z＝sin(6a＋ずれ2)。a を1周させて閉じた線にする'], ['ずれの速さ', 'ミが1セント高いごとに、ずれ1が1秒に約7度進む（本物の和音では、1秒に10回ほどのうなりになる。見えるように遅くした）'], ['調律', 'ミを、ピアノの調律と同じ ＋13.7セントから始める（ソのずれ −2.0セントは省いた）。3.2秒そのまま → 3.4秒かけて0へ → 7秒止まる → 1.8秒でもどす。17秒で1周'], ['玉', '1周9秒。横・縦・奥の3つのゆれを足した場所にいる'], ['色', '壁 #ecdccd・合わない時 鉄色 #6d7f8c・合った時 金 #d8942c・影 うすい朱 #dfa997 と 茶 #8d7a6b・玉 #1f4f8f']],
  reduce:'和音がぴったり合い、金色で止まった1枚を見せます。',
  prompt:`ド・ミ・ソの和音を、空中に浮かぶ1本の線の彫刻にして、音が合うと形が止まる見本を three.js の3Dで作ってください。
・舞台：うす桃色のしっくいの部屋の角（壁 #ecdccd、床 #dcc5b2）を、ななめ上から見る。
・彫刻：a を0〜360度で1周させ、x＝sin(4a)、y＝sin(5a＋p)、z＝sin(6a＋q) の点をつないだ、太さのある金属の線（720点、閉じた管）。x がド、y がミ、z がソ。
・左の壁・奥の壁・床に、線を真横・真正面・真上から押しつぶした影を出す。ミの入る2つの影はうすい朱色 #dfa997、ドとソの床の影はこげ茶。下に「ドとミの影」などの札。
・青い玉を9秒で1周走らせ、3つの影の上にも点を置いて、細い糸でつなぐ。
・ずれ：ミの高さが、ぴったり（ドの1.25倍）から c セントずれている時、p を1秒に 7度×c ずつ進める。c が0なら形は完全に止まる。
・順番：ミがピアノの調律（＋13.7セント）の間は形が回り続ける → 3.4秒かけて0へ近づき、動きがゆっくりになる → 0で止まり、線が鉄色 #6d7f8c から金 #d8942c に変わる → 7秒見せる → またずれる。17秒で1周。
・「自分で合わせる」と、ミの高さのつまみ（−30〜＋30セント）。字幕と数字は、いまのずれから出す。ドとソは合わせたままなので、床の影は動かない。
・「音を鳴らす」を押した時だけ、ド 261.6・ミ 327・ソ 392.4Hz（4:5:6）の、倍音を含む3つの音を同じずれで小さく鳴らす。合うと、うなりが消える。もう一度押すと止める。`,
  code:`// cents：ミのずれ。0なら p が進まないので、形が止まる
p += cents * rate * dt;
for (let i = 0; i < N; i++){
  const a = i / N * Math.PI * 2;
  put(i, R * Math.sin(4 * a), R * Math.sin(5 * a + p), R * Math.sin(6 * a + q));
}
// 影：同じ形を、1つの向きだけつぶして壁に貼る（計算は1回で済む）
back.scale.z = left.scale.x = floor.scale.y = .0004;
// 音：同じ cents で、ミの高さだけを変える
mi.frequency.value = 327 * 2 ** (cents / 1200);` });
