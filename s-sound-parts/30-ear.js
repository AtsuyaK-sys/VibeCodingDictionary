
/* ---------- 3. 耳の中のうずまき（3D・磁器） ---------- 膜の上を波が走り、音の高さで決まる場所でいちばんふくらむ */
items.push({ name:'耳のうずまき：音の高さが、場所に変わる', en:'Cochlea Travelling Wave', h:460, wide:true, tags:['3D', '耳', '進む波', '磁器'],
  desc:'耳の奥にある、かたつむり形の器官の中をのぞきます。音は、うずの中に張られた1枚の膜の上を、入口から奥へ走る波になります。<b>高い音は入口の近くで、低い音は奥まで進んでから、大きくふくらんで消えます</b>。3つの音を重ねると、3か所がべつべつにふくらみます。耳は、音の高さを「場所」で聞き分けているのです。音の分析、音量の表示、体のしくみの説明に使えます。',
  init:(el) => { let st, A; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, TURN = 2.5, N = 300, up = (f) => clamp(1 - Math.log10(f / 165.4 + .88) / 2.1, .03, .97);
    S.scene.background = new T.Color('#2f585b'); if (nar){ S.cam.position.set(.2, 9.4, 6.6); S.cam.fov = 2 * Math.atan(.415 * h / w) * 180 / PI; S.cam.updateProjectionMatrix(); S.controls.target.set(.3, -.3, -.62); }
    const flr = S.add(new T.CircleGeometry(30, 48), S.mat('#2f585b', .95)); flr.rotation.x = -PI / 2; flr.position.y = -1.0; flr.castShadow = false;
    const ang = (u) => u * TURN * TAU + 1.05, rad = (u) => lerp(3.5, .62, Math.pow(u, .8)), hgt = (u) => 1.75 * Math.pow(u, 1.25), rho = (u) => lerp(.47, .41, u), wid = (u) => rho(u) * lerp(.28, .82, u), pt = (u) => { const a = ang(u), r = rad(u); return [Math.cos(a) * r, hgt(u), Math.sin(a) * r, Math.cos(a), Math.sin(a)]; };
    // 器：切り口が C の字の、上が開いたうずまきのとい
    const prof = []; for (let i = 0; i <= 12; i++){ const a = PI + i / 12 * PI; prof.push([Math.cos(a), Math.sin(a)]); } prof.push([1.02, .06], [.93, .1], [.86, .05]); for (let i = 0; i <= 12; i++){ const a = -i / 12 * PI; prof.push([Math.cos(a) * .84, Math.sin(a) * .84]); } prof.push([-.86, .05], [-.93, .1], [-1.02, .06]);
    const M = prof.length, NB = 240, pos = new Float32Array((NB + 1) * M * 3), idx = []; for (let i = 0; i <= NB; i++){ const [x, y, z, cx, cz] = pt(i / NB), q = rho(i / NB); prof.forEach(([a, b], j) => pos.set([x + cx * a * q, y + b * q * (b < 0 ? 1.75 : 1), z + cz * a * q], (i * M + j) * 3)); if (i < NB) for (let j = 0; j < M; j++){ const a = i * M + j, b = i * M + (j + 1) % M; idx.push(a, a + M, b, b, a + M, b + M); } }
    for (const [i, s] of [[0, 1], [NB, -1]]) for (let j = 1; j < 14; j++){ const a = i * M + j, b = a + 1, c = i * M + (M - 3 - j) , d = c + 1; if (s > 0) idx.push(a, b, d, b, c, d); else idx.push(a, d, b, b, d, c); }
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals(); const por = new T.MeshPhysicalMaterial({ color:'#f4f1e8', roughness:.32, clearcoat:.7, clearcoatRoughness:.2, side:T.DoubleSide }); S.add(bg, por);
    // 真ん中の柱
    const core = S.add(new T.CylinderGeometry(.16, 1.1, 2.2, 48), por); core.position.y = .1; S.floor = flr;
    const foot = S.add(new T.CylinderGeometry(3.3, 3.7, .12, 80), S.mat('#23413f', .8)); foot.position.y = -.94;
    // 膜：入口は細く、奥ほど広い（本物と同じ）
    const C = 7, rp = new Float32Array((N + 1) * C * 3), rc = new Float32Array((N + 1) * C * 3), ri = []; for (let i = 0; i < N; i++) for (let j = 0; j < C - 1; j++){ const a = i * C + j; ri.push(a, a + C, a + 1, a + 1, a + C, a + C + 1); }
    const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.BufferAttribute(rp, 3)); rg.setAttribute('color', new T.BufferAttribute(rc, 3)); rg.setIndex(ri); const rib = S.add(rg, new T.MeshPhysicalMaterial({ vertexColors:true, roughness:.42, clearcoat:.4, side:T.DoubleSide })); rib.frustumCulled = false;
    const G = [...Array(N + 1)].map((_, i) => { const u = i / N, p = pt(u); return [...p, wid(u)]; }), cols = ['#26437f', '#3f6fb5', '#f0b23a', '#e8421c'].map(c => new T.Color(c)), tint = (k) => { const s = clamp(k) * 3, i = Math.min(2, Math.floor(s)), f = s - i, a = cols[i], b = cols[i + 1]; return [lerp(a.r, b.r, f), lerp(a.g, b.g, f), lerp(a.b, b.b, f)]; };
    // 膜の両わきを支える、白い棚（膜が細い入口ほど、棚が広い）
    { const sp = [], si = [], q = 200; for (const s of [-1, 1]) for (let i = 0; i <= q; i++){ const u = i / q, [x, y, z, cx, cz] = pt(u), n = sp.length / 3; for (const r of [wid(u), rho(u) * .88]) sp.push(x + cx * s * r, y + .02, z + cz * s * r); if (i < q) si.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); g.setIndex(si); g.computeVertexNormals(); S.add(g, por); }
    // 入口の窓：音が入る所
    const [ex, ey, ez] = pt(0), win = S.group(), red = new T.MeshPhysicalMaterial({ color:'#e8421c', roughness:.4, clearcoat:.5 }), wd = S.add(new T.CylinderGeometry(.46, .46, .1, 40), red, win), rod = S.add(new T.CylinderGeometry(.1, .1, 1.5, 20), red, win), knob = S.add(new T.SphereGeometry(.2, 24, 16), red, win); rod.position.y = .8; knob.position.y = 1.55; const [, , , ca, sa] = pt(0); win.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(sa, 0, -ca));
    // 音：[高さHz, 強さ]。自動＝高い音から低い音へ下げる → 3つ同時
    const LOOP = 21, tones = [[7000, 0, 0], [900, 0, 0], [260, 0, 0]], S3 = [12000, 2000, 250]; let mode = 'one', hold = 0;
    const plan = (t) => { const c = mod(t + .6, LOOP), m = st ? st.m : 0; if (m === 2) return ['one', st.f, 1]; if (m === 1) return ['three', 0, 1]; if (c < 12.4) return ['one', 7000, sm(0, .5, c) * (1 - sm(11.7, 12.4, c))]; return ['three', 0, sm(12.6, 13.2, c) * (1 - sm(20.3, 21, c))]; };
    const glide = (a, b, k) => a * Math.pow(b / a, k); let fNow = 7000;
    S.sim = (dt, t) => { const [m, f, a] = plan(t); mode = m; let ff = f; if (m === 'one' && !(st && st.m === 2)){ const c = mod(t + .6, LOOP); ff = glide(7000, 230, ease.inOutSine(inv(2.6, 9.4, c))); } if (m === 'one') fNow = st && st.m === 2 ? damp(fNow, ff, 9, dt) : ff;
      tones.forEach((q, i) => { const on = m === 'three' ? a : i === 0 ? a : 0; if (m === 'three') q[0] = S3[i]; else if (i === 0) q[0] = fNow; q[1] = damp(q[1], on, 12, dt); q[2] += dt * lerp(.75, 1.9, inv(Math.log(200), Math.log(5000), Math.log(q[0]))); }); };
    const env = (u, p) => { const d = u - p; return Math.exp((mode === 'three' ? 15 : 4.2) * Math.min(d, 0)) / (1 + Math.exp(46 * (d - .035))) * 1.12 * sm(0, .05, u); };
    const say = caption(S.box, 'mx-s-sound-lt'), v = new T.Vector3(), [lab, lab3] = [[[4000, '4000Hz'], [2000, '2000'], [1000, '1000'], [500, '500'], [250, '250']], S3.map(f => [f, f + 'Hz'])].map(L => L.map(([f, s]) => { const p = pt(up(f)), q = rho(up(f)); return [s, p[0] + p[3] * q * 1.45, p[1] - .02, p[2] + p[4] * q * 1.45, p[0] + p[3] * q, p[2] + p[4] * q]; }));
    for (const l of lab){ const a = new T.Vector3(l[4], l[2] + .05, l[5]), m = S.add(new T.SphereGeometry(.05, 16, 10), S.mat('#e8421c', .5)); m.position.copy(a); }
    S.frame = (dt, t) => { const act = tones.filter(q => q[1] > .004).map(q => [up(q[0]), q[1] * (mode === 'three' ? .85 : 1), q[2]]), eAmp = act.reduce((s, q) => s + q[1] * Math.sin(TAU * q[2]), 0);
      for (let i = 0; i <= N; i++){ const u = i / N, [x, y, z, cx, cz, W] = G[i]; let d = 0, e = 0; for (const [p, a, ph] of act){ const k = env(u, p) * a; e = Math.max(e, k); d += k * Math.sin(TAU * (ph - 3.3 * Math.exp(4.6 * Math.min(.04, u - p)))); } const [r, g, b] = tint(Math.pow(e, 1.4) * .74 + Math.abs(d) * .5 * e);
        for (let j = 0; j < C; j++){ const s = j / (C - 1) * 2 - 1, o = (i * C + j) * 3; rp[o] = x + cx * s * W; rp[o + 1] = y + .02 + d * lerp(.66, .5, u) * (1 - s * s); rp[o + 2] = z + cz * s * W; rc[o] = r; rc[o + 1] = g; rc[o + 2] = b; } }
      rg.attributes.position.needsUpdate = rg.attributes.color.needsUpdate = true; rg.computeVertexNormals(); const q0 = .12 + .11 * clamp(eAmp, -1, 1); win.position.set(ex + sa * q0, ey - .02, ez - ca * q0);
      const f = fNow, off1 = tones[0][1] < .3; say(off1 ? (mod(t + .6, LOOP) < 3 ? '高い音を、入口から送る' : '音が止むと、膜は平らに戻る') : mode === 'three' ? '3つの音：3か所がふくらむ<small>高・中・低を同時に</small>' : `${f > 4200 ? '高い音：入口の近くでふくらむ' : f > 520 ? '低くするほど、奥へ進む' : '低い音：うずの奥まで届く'}<small>${Math.round(f / 10) * 10}Hz</small>`); el.classList.toggle('mx-s-sound-three', mode === 'three'); if (st && st.m !== 2) follow(el, 0, Math.round(f / 10) * 10, Math.round(f / 10) * 10 + 'Hz'); if (A) A.tick(); };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.font = `700 12px ${FONT}`; c.textBaseline = 'middle'; c.textAlign = 'center'; for (const [s, x, y, z] of mode === 'three' ? lab3 : lab){ v.set(x, y, z).project(S.cam); const m = c.measureText(s).width + 8, X = clamp((v.x + 1) / 2 * w, m / 2 + 4, w - m / 2 - 4), Y = (1 - v.y) / 2 * h - (nar && s === '12000Hz' ? 14 : 0); c.fillStyle = mode === 'three' ? '#b32f12' : 'rgba(31,58,60,.82)'; c.fillRect(X - m / 2, Y - 8, m, 16); c.fillStyle = '#f6efe4'; c.fillText(s, X, Y + .5); } v.set(ex + sa * 1.5, ey, ez - ca * 1.5).project(S.cam); c.fillStyle = '#ffd9c8'; c.fillText('音の入口', Math.min(w - 32, (v.x + 1) / 2 * w), (1 - v.y) / 2 * h + (nar ? 34 : 24)); c.restore(); };
    el._S = { now:() => tones };
  }, { cam:[0, 5.7, 8.4], target:[.1, -.3, .2], fov:37, env:.5, sun:2.4, sunColor:'#fff0dc', sunAt:[-5, 7, 2], shadow:6, fit:1.75, still:7.2, bg:'#2b4f52', label:'白い磁器のうずまきの中で、青い膜の上を波が走り、1か所だけ赤く大きくふくらんでいる', cls:'mx-s-sound-ear' });
    st = MX.panel(el, [['m', '見方', ['自動', '3つの音', 'つまみで選ぶ'], 0], ['f', '音の高さ', 200, 8000, 10, 7000, v => v + 'Hz']], (s, k) => { if (k === 'f' && s.m !== 2) el.querySelectorAll('.mx-seg button')[2].click(); });
    A = sound(el, (ac, out) => { const a = [0, 1, 2].map(() => osc(ac, 'sine', 440, out)); return (t) => el._S.now().forEach((q, i) => { to(a[i].o.frequency, q[0], t, .02); to(a[i].g.gain, q[1] * .55 * Math.min(1, Math.sqrt(700 / q[0])) * (el._S.now()[1][1] > .3 ? .5 : 1), t, .03); }); }, { vol:.09 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['場所と高さ', 'いちばんふくらむ所（奥からの割合 x）は、高さ＝165.4×(10^(2.1x)−0.88)。7000Hzは入口から22%、1000Hzは60%、230Hzは83%'], ['波の形', '入口からゆっくり大きくなり、ふくらんだ後は膜の長さの約5%で急に消える。奥へ行くほど波の間かくがつまる'], ['動く速さ', '1秒に0.75〜1.9回（高い音ほど速い）。本物は、音の高さと同じ回数ゆれる'], ['順番', '7000Hz → 7秒かけて230Hzへ下げる → 止む → 3つ同時（12000・2000・250Hz。見分けやすいように、入口側へのすそを短くした）。21秒で1周'], ['形', '2回転半のうずまき。膜の幅は、奥が入口の約2.6倍（本物も奥ほど広く、数倍になる）。残りの幅は、白い棚がうめる。ふくらみは、とても大きくした'], ['色', '背景 #2f585b・磁器 #f4f1e8・膜 #26437f → #f0b23a → 朱 #e8421c']],
  reduce:'低い音の波が、うずの奥でふくらんだ1枚で止めます。',
  prompt:`耳の奥の「うずまき」の中を走る音の波を、three.js の3Dで作ってください。白い磁器の置物のような見た目にします。
・形：深い青緑 #2f585b の床に、上が開いた「とい」（切り口がUの字）を、2回転半のうずまきに巻いて置く。外側の入口から、中心の奥へ向かって少しずつ高く、細くする。素材はつやのある白い磁器 #f4f1e8。
・といの上に、青い膜 #26437f を1枚張る。奥の幅を入口の2.6倍ほどにし、奥へ行くほどはっきり広くする。膜の両わきのすき間は、器と同じ白い棚でうめる。両ふちは動かず、まん中だけが上下する。
・入口に朱色 #e8421c の丸い板と棒を付け、音に合わせて前後に押す。
・波の計算：入口を0、奥を1とした位置を u、音の高さを f Hz とする。ふくらむ場所は p = 1 − log10(f÷165.4＋0.88)÷2.1。大きさは e^(4.2·min(u−p,0)) ÷ (1＋e^(46(u−p−0.035)))。ゆれは sin(2π(回数 − 3.3·e^(4.6(u−p))))。入口から奥へ走り、p のそばでいちばん大きくなり、その先ですぐ消える。
・色は大きさで決める：青 → 水色 → 山吹 #f0b23a → 朱。ふくらむ場所がひと目で分かるようにする。
・順番：7000Hz で始め、7秒かけて230Hzまで下げると、ふくらみが手前から奥へうずをなぞって移る。少し止めて、12000・2000・250Hz の3つを同時に出し、3か所がべつべつにふくらむ（この間は、入口側のすそを短くする。それぞれのふくらみに音の高さの札を付け、つまみは隠す）。21秒で1周。
・うずのふちに 4000・2000・1000・500・250Hz の目印。「3つの音」「つまみで選ぶ」も用意し、つまみは 200〜8000Hz。
・「音を鳴らす」ボタンを押した時だけ、同じ高さの音を小さく鳴らす。もう一度押すと止める。`,
  code:`// u：入口0〜奥1、f：音の高さ、turns：これまでのゆれの回数
const p = 1 - Math.log10(f / 165.4 + .88) / 2.1;         // ふくらむ場所
const d = u - p;
const size = Math.exp(4.2 * Math.min(d, 0))              // 手前では、だんだん大きく
           / (1 + Math.exp(46 * (d - .035)));            // 通りすぎると、急に消える
const height = size * Math.sin(2 * Math.PI * (turns - 3.3 * Math.exp(4.6 * d)));
color = ramp(Math.pow(size, 1.4) * .74 + Math.abs(height) * .5 * size);` });
