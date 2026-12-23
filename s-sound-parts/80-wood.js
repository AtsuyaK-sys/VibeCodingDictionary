
/* ---------- 8. 雑音消し（3D・木の柱） ---------- 下の柱＝C0＋n、上の柱＝C1−n(遅れ)。足した高さが、耳に届く音 */
items.push({ name:'雑音消し：逆さの柱をのせると、上が平らになる', en:'Noise Cancelling in Wood', h:460, wide:true, tags:['3D', '木', '足し算', '雑音消し'],
  desc:'イヤホンの雑音消しを、木の柱の足し算で見せます。下のこげ茶の柱は雑音で、左から右へ波打っています。上に浮いた白木の柱は、雑音と<b>高さがちょうど逆</b>の音です。左から順に落ちて重なると、さかい目は波打ったままなのに、<b>上の面だけがぴたりと平ら</b>になり、こけしのゆれが止まります。逆さの音が少し遅れると上がまたゆれ始め、同じ遅れでも、細かい波（高い音）のほうが大きく残ります。イヤホンや防音の紹介、「打ち消す」「つり合う」の説明に使えます。',
  init:(el) => { let st, A; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, CW = .2, N = nar ? 27 : 62, X0 = -N * CW / 2, DZ = nar ? 1.5 : 2.1, C0 = 1.35, C1 = 1.25, HV = nar ? 2.2 : 2.5, KL = TAU / 5.2, KH = TAU / 2.3, V = 1.15, DM = .36;
    S.scene.background = new T.Color('#d7dbd0'); if (nar){ S.cam.fov = 2 * Math.atan(3.45 / 14.1 * h / w) * 180 / PI; S.cam.lookAt(0, 2.72, 0); S.cam.updateProjectionMatrix(); } const tab = S.add(new T.PlaneGeometry(300, 300), S.mat('#b7c6b4', .95)); tab.rotation.x = -PI / 2; tab.castShadow = false;
    // 木目：たての筋。柱の高さが変わっても、筋の向きにのびるだけ
    const grain = (seed, a, b) => { const c = sprite(128, 256, 1, (g) => { const R = rng(seed); g.fillStyle = a; g.fillRect(0, 0, 128, 256); for (let i = 0; i < 90; i++){ g.strokeStyle = b; g.globalAlpha = .06 + R() * .22; g.lineWidth = .6 + R() * 2; const x = R() * 128, q = (R() - .5) * 8; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + q, 80, x - q, 170, x + q / 2, 256); g.stroke(); } }), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
    const geo = new T.BoxGeometry(CW * .985, 1, DZ); geo.translate(0, .5, 0); const mk = (map, seed, dv) => { const m = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ map, roughness:.62 }), N), R = rng(seed), c = new T.Color(); for (let i = 0; i < N; i++){ c.setHSL(.08, .12, .86 + R() * dv); m.setColorAt(i, c); } m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.scene.add(m); return m; };
    const dark = mk(grain(3, '#7a4a2d', '#2f170a'), 5, .13), pale = mk(grain(8, '#f0d9ae', '#b98a4c'), 6, .13);
    // こけし：上の面に立つ。面が動けば、いっしょにゆれる
    const doll = S.group(), DX = nar ? .55 : 1.7, L = (p, col, r = .5) => { const m = new T.Mesh(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 40), S.mat(col, r)); m.castShadow = true; doll.add(m); return m; }; L([[0, 0], [.2, 0], [.215, .05], [.19, .42], [.15, .6], [.07, .66]], '#f7ead0'); L([[.216, .1], [.216, .16], [.211, .2]], '#c2351f'); L([[.2, .34], [.198, .4], [.192, .44]], '#c2351f'); const hd = new T.Mesh(new T.SphereGeometry(.205, 32, 24), S.mat('#f7ead0', .5)); hd.position.y = .82; hd.castShadow = true; doll.add(hd); const hair = new T.Mesh(new T.SphereGeometry(.212, 32, 16, 0, TAU, 0, PI * .36), S.mat('#231a17', .45)); hair.position.y = .825; hair.rotation.x = -.25; doll.add(hair); for (const s of [-1, 1]){ const e = new T.Mesh(new T.SphereGeometry(.022, 12, 8), S.mat('#231a17', .4)); e.scale.set(1.6, .5, .5); e.position.set(s * .078, .82, .19); doll.add(e); } doll.position.set(DX, 0, DZ * .18); doll.scale.setScalar(nar ? .9 : 1.15);
    const LOOP = 20, LAG = [[0, 0], [8.8, 0], [10.2, DM, ease.inOutSine], [16.8, DM], [18, 0, ease.inOutSine], [20, 0]], HI = [[0, 0], [12.6, 0], [13.8, 1, ease.inOutSine], [16.8, 1], [18, 0, ease.inOutSine], [20, 0]];
    let lag = 0, hi = 0, dr = 0, s0 = 0, rest = 1, man = false; const n = (x) => { const q = x - s0; return (1 - hi) * (.50 * Math.sin(KL * q) + .10 * Math.sin(KL * 1.7 * q + 1)) + hi * .40 * Math.sin(KH * q); };
    // 落ちる：左から順に。重さで速くなり、ごく小さくはねる
    const fall = (t, i) => { const u = clamp((t - 2.7 - i / N * 1.7) / .75); const d = u < .76 ? (u / .76) ** 2 : 1 - .05 * Math.sin(PI * (u - .76) / .24); return d * (1 - sm(18 + i / N * .7, 19 + i / N * .7, t)); };
    S.sim = (dt, t) => { s0 = t * V; const c = mod(t, LOOP); man = !!(st && st.m === 1); if (man){ lag = damp(lag, st.d, 8, dt); if (Math.abs(lag - st.d) < .002) lag = st.d; hi = damp(hi, st.t, 5, dt); dr = damp(dr, 1, 4, dt); if (dr > .999) dr = 1; } else { const a = track(LAG, c), b = track(HI, c); lag = Math.abs(lag - a) < .03 ? a : damp(lag, a, 8, dt); hi = Math.abs(hi - b) < .04 ? b : damp(hi, b, 6, dt); dr = damp(dr, 0, 4, dt); if (dr < .001) dr = 0; } };
    const M = new T.Matrix4(), q0 = new T.Quaternion(), p = new T.Vector3(), sc = new T.Vector3(), v3 = new T.Vector3(), say = caption(S.box, 'mx-s-sound-wood'), top = new Float32Array(N); let on = 0;
    S.frame = (dt, t) => { const c = mod(t, LOOP); let a = 0, b = 0, sum = 0; on = 0; for (let i = 0; i < N; i++){ const x = X0 + (i + .5) * CW, y = C0 + n(x), u = lerp(fall(c, i), 1, dr), g = C1 - n(x + lag), yb = lerp(HV, y, u); M.compose(p.set(x, 0, 0), q0, sc.set(1, y, 1)); dark.setMatrixAt(i, M); M.compose(p.set(x, yb + .006, 0), q0, sc.set(1, g, 1)); pale.setMatrixAt(i, M); top[i] = yb + g; a += n(x) ** 2; const e = n(x) - n(x + lag); b += e * e; sum += u; } on = sum / N; dark.instanceMatrix.needsUpdate = pale.instanceMatrix.needsUpdate = true; rest = Math.sqrt(b / a);
      const f = (DX - X0) / CW - .5, i0 = Math.floor(f); doll.position.y = lerp(top[i0], top[i0 + 1], f - i0) + .01; doll.rotation.z = Math.atan2(top[Math.min(N - 1, i0 + 2)] - top[i0 - 1], CW * 3) * .75;
      const pct = Math.round(rest * 100); say(on < .02 ? '下は雑音、上は逆さの音<small>山の真上は、谷になっている</small>' : on < .98 ? (c < 10 ? '逆さの柱が、左から順に重なる' : 'もう一度、はなして見る') + '<small>さかい目は、波の形のまま</small>' : lag < .004 ? '上の面が平ら：雑音が消えた<small>さかい目は波打ったまま。残り 1%未満</small>' : lag < .1 ? '逆さの音を、少しずつ遅らせる<small>残り 約' + pct + '%</small>' : hi > .5 ? '高い音は、同じ遅れでも大きく残る<small>残り 約' + pct + '%</small>' : '逆さの音が遅れると、上がゆれる<small>残り 約' + pct + '%</small>');
      if (st && !man){ follow(el, 0, lag, lag.toFixed(2)); st.d = lag; const q = hi > .5 ? 1 : 0; if (q !== st.t){ st.t = q; [...el.querySelectorAll('.mx-seg')[1].children].forEach((b, i) => b.setAttribute('aria-pressed', i === q)); } } if (A) A.tick(); };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.font = `900 ${nar ? 12 : 13}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const X = X0 + (nar ? .75 : 1.1), i = Math.round((X - X0) / CW); for (const [s, y, bg, fg] of [['雑音', .42, 'rgba(47,23,10,.9)', '#fbeedd'], ['逆さの音', top[i] - .42, 'rgba(255,249,234,.95)', '#5b3a14']]){ v3.set(X, y, DZ / 2).project(S.cam); const x = (v3.x + 1) / 2 * w, Y = (1 - v3.y) / 2 * h, m = c.measureText(s).width + 12; c.fillStyle = bg; c.fillRect(x - m / 2, Y - 10, m, 20); c.fillStyle = fg; c.fillText(s, x, Y + .5); } c.restore(); };
    el._S = { now:() => [on, lag, hi] };
  }, { cam:[-2.4, 6.1, 12.6], target:[0, 1.95, 0], fov:30, env:.5, sun:2.9, sunColor:'#fff0d6', sunAt:[-6, 8, 5], shadow:8, orbit:false, fit:1.9, still:7.4, bg:'#d7dbd0', label:'波打つこげ茶の木の柱に、逆の高さの白木の柱がのり、上の面が平らになっている', cls:'mx-s-sound-wd' });
    st = MX.panel(el, [['m', '動き', ['自動', '自分で'], 0], ['t', '音', ['低い音', '高い音'], 0], ['d', '遅れ', 0, .9, .01, 0, v => (+v).toFixed(2)]], (s, k) => { if (k !== 'm' && s.m !== 1) el.querySelectorAll('.mx-seg button')[1].click(); });
    A = sound(el, (ac, out) => { const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; const mix = ac.createGain(), F0 = 170, band = (f) => { const q = ac.createBiquadFilter(), g = ac.createGain(); q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 5; g.gain.value = 0; s.connect(q).connect(g).connect(mix); return g; }, lo = band(F0), hg = band(F0 * 5.2 / 2.3), dl = ac.createDelay(.02), inv2 = ac.createGain(); inv2.gain.value = 0; mix.connect(out); mix.connect(dl).connect(inv2).connect(out); dl.delayTime.value = 0; s.start(); return (t) => { const [on, lag, hi] = el._S.now(); to(lo.gain, (1 - hi) * 2.6, t, .05); to(hg.gain, hi * 1.7, t, .05); to(inv2.gain, -on, t, .05); to(dl.delayTime, lag / 5.2 / F0, t, .05); }; }, { vol:.2 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['下の柱（雑音）', '高さ＝1.35＋波。低い音は長さ5.2の波、高い音は長さ2.3の波。右へ1秒に1.15進む'], ['上の柱（逆さの音）', '長さ＝1.25−遅れた波。ずれが0なら、足した高さはどこでも2.6になる'], ['重なり方', '左から順に1.7秒かけて落とす。1本は0.75秒。重さで速くなり、着いた時に5%だけ小さくはねる'], ['遅れ', '8.8秒から0.36だけ遅らせる。残る割合は 2×sin(π×遅れ÷波の長さ)。低い音で約43%（重ねた細かい波も入れると約45%）、高い音で約94%'], ['時間', '1周20秒。はなれて2.7秒 → 重なる → 平らが約3.6秒 → 遅れる → 高い音に変わる → もどる'], ['色', '雑音 くるみ色 #7a4a2d・逆さの音 白木 #f0d9ae・背景 #c3cfbf・こけしの帯 #c2351f']],
  reduce:'柱が重なり、上の面が平らになった1枚で止めます。',
  prompt:`イヤホンの雑音消しのしくみを、木の柱の足し算で見せる3Dの見本を three.js で作ってください。
・舞台：灰みの若草色 #c3cfbf の台を、少し左のななめ上から見る。左上からあたたかい光。
・こげ茶の木 #7a4a2d の細い柱（幅0.2・奥行き2.1）を横に62本すき間なく並べる。高さは 1.35＋波で、波は右へ進む。これが雑音。
・白木 #f0d9ae の柱を同じ数、上に浮かべる。長さは 1.25−波。これが逆さの音。下の山の真上が、谷になる。
・動き：白木の柱が左から1本ずつ落ちて重なる（重さで速くなり、着いたら小さくはねる）。重なると、さかい目は波打ったままで、上の面だけが完全に平らになる。約3.6秒そのまま見せる。
・そのあと、白木の波を少し遅らせる。上の面がゆれ始める。遅れは同じまま、波を細かく（高い音に）すると、もっと大きくゆれる。最後に遅れを0へもどし、柱を持ち上げて、1周20秒でくり返す。
・上の面に、赤い帯のこけしを1つ立てる。面が波打つ間は上下し、面のかたむきに合わせて傾く。平らになると止まる。
・字幕の「残り 約○%」は、上の面のゆれの大きさ÷雑音の大きさで計算する（ずれが0の時は「1%未満」と書く）。
・つまみ「遅れ」と、「低い音・高い音」「自動・自分で」の切り替えを付ける。
・「音を鳴らす」を押した時だけ、小さなざわざわした音を鳴らす。柱が重なる割合に合わせて、同じ音を逆向きにして足し、音も消えていくようにする。もう一度押すと止める。
・スマホの幅では柱を27本にし、近くから見る。`,
  code:`// 下の柱＝雑音、上の柱＝逆さの音
const noise = x => .50 * Math.sin(K * (x - speed * t));
bars.forEach((b, i) => {
  const low = 1.35 + noise(b.x);
  const up  = 1.25 - noise(b.x + delay);     // 逆さ。delay は遅れ
  dark(i).set(0, low);                        // 0 から low まで
  pale(i).set(lerp(floatY, low, fall(i)), up); // low の上にのる
});
// 音も同じ足し算：同じ雑音を、遅らせて −1倍で足す
noiseNode.connect(out);
noiseNode.connect(delayNode).connect(minusGain).connect(out);
minusGain.gain.value = -landedRatio;` });
