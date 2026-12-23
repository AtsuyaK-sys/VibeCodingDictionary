
/* ---------- 6. 電波に声をのせる（3D・紙のひだ） ---------- AM＝ひだの高さ、FM＝ひだの間かく。雑音は高さだけをみだす。横から見て、輪かくで見くらべる */
items.push({ name:'電波に声をのせる：ひだの高さと、ひだの間かく', en:'AM & FM as Pleated Paper', h:460, wide:true, tags:['3D', '紙のひだ', '電波', '通信'],
  desc:'ラジオの電波を、細かく折った紙のひだにして、2段の棚にのせました。同じ声を、上の赤い紙（AM）は<b>ひだの高さ</b>で、下の青い紙（FM）は<b>ひだの間かく</b>で運びます。上の線は、ひだから取り出した声です。雑音は、赤にも青にも<b>同じだけ</b>来て、ひだの高さを乱します。高さで運ぶAMは声の線まで乱れますが、間かくで運ぶFMの声はなめらかなままです。通信やラジオの紹介、2つの方式の見くらべに使えます。',
  init:(el) => { let st, A; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, WV = nar ? 5.6 : 14.4, HV = WV * h / w, XM = WV / 2 + 2.2, V = .85, K0 = 7.7, DM = .55, DEP = 1.1, YA = nar ? .2 : .45, YF = nar ? -2.62 : -2.3, CY = nar ? .1 : -.02, LP = 24, DS = 42;
    S.scene.background = new T.Color('#ece2cf'); { const a = -.23, e = .15; S.cam.position.set(Math.sin(a) * Math.cos(e) * DS, CY + Math.sin(e) * DS, Math.cos(a) * Math.cos(e) * DS); S.cam.fov = 2 * Math.atan(HV / 2 / DS) * 180 / PI; S.cam.lookAt(0, CY, 0); S.cam.updateProjectionMatrix(); }
    const wall = S.add(new T.PlaneGeometry(60, 30), S.mat('#e6dac3', .96)); wall.position.z = -.95; wall.castShadow = false;
    for (const y of [YA, YF]) S.box3(40, .4, 1.9, S.mat('#b99b72', .8), 0).position.set(0, y - .2, 0);
    // 声：1つの音の波（道のり s の関数）。integ はその積分（FM のひだの数え方に使う）
    const W = TAU / LP, parts = [[4, .85, 0], [2, .2, 1.1], [9, .1, .4]], vo = (s) => { let v = 0; for (const [k, a, p] of parts) v += a * Math.sin(W * k * s + p); return v; }, integ = (s) => { let v = 0; for (const [k, a, p] of parts) v -= a / (W * k) * Math.cos(W * k * s + p); return v; };
    const jit = (s) => (hsh(Math.floor(s / .4)) * 2 - 1) * .62, nz = (s) => { const m = st ? st.n : 0; if (m === 1) return 0; if (m === 2) return 1; s = mod(s, LP); return sm(10.2, 11, s) * (1 - sm(19, 19.8, s)); }, hsh = (n) => { const x = Math.sin(n * 91.7 + 5.3) * 43758.5; return x - Math.floor(x); };
    // 1枚の紙：折った面と、手前の切り口（輪かくが読めるように、明るい細い帯にする）
    const MAXF = 170, buf = (n) => new T.BufferAttribute(new Float32Array(n), 3), quads = () => { const idx = []; for (let i = 0; i < MAXF; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); return idx; };
    const make = (col, edge) => { const g = new T.BufferGeometry(), e = new T.BufferGeometry(); g.setAttribute('position', buf(MAXF * 12)); g.setAttribute('normal', buf(MAXF * 12)); g.setIndex(quads()); e.setAttribute('position', buf(MAXF * 12)); e.setIndex(quads()); S.add(g, new T.MeshStandardMaterial({ color:col, roughness:.85, side:T.DoubleSide })).frustumCulled = false; const m = new T.Mesh(e, new T.MeshBasicMaterial({ color:edge, side:T.DoubleSide, toneMapped:false })); m.frustumCulled = false; S.scene.add(m); return { g, e, pos:g.attributes.position.array, nor:g.attributes.normal.array, ep:e.attributes.position.array }; };
    const am = make('#e2492c', '#a82a12'), fm = make('#2a6fb8', '#123f73'), EW = nar ? .035 : .03;
    // ひだ：折り目（山と谷）の場所を求め、となりどうしを1枚の面でつなぐ
    const fold = (o, y0, s0, phaseOf, top) => { let n = 0; const pts = o.pts = [], s1 = s0 - XM, s2 = s0 + XM; let s = s1; const kEnd = Math.floor(phaseOf(s2) / PI); for (let k = Math.ceil(phaseOf(s1) / PI); k <= kEnd; k++){ let a = s, b = s + 1.6; for (let i = 0; i < 14; i++){ const m = (a + b) / 2; if (phaseOf(m) < k * PI) a = m; else b = m; } s = (a + b) / 2; pts.push([s - s0, (k & 1) ? top(s, k) : .02, s, k]); }
      const zb = -DEP / 2, zf = DEP / 2, ze = zf + .01; for (let i = 0; i < pts.length - 1 && n < MAXF; i++, n++){ const [x1, a1] = pts[i], [x2, a2] = pts[i + 1], y1 = y0 + a1, y2 = y0 + a2, q = n * 12, l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l, ex = nx * EW, ey = ny * EW; o.pos.set([x1, y1, zb, x1, y1, zf, x2, y2, zb, x2, y2, zf], q); for (let j = 0; j < 4; j++) o.nor.set([nx, ny, 0], q + j * 3); o.ep.set([x1 + ex, y1 + ey, ze, x1 - ex, y1 - ey, ze, x2 + ex, y2 + ey, ze, x2 - ex, y2 - ey, ze], q); }
      o.g.setDrawRange(0, n * 6); o.e.setDrawRange(0, n * 6); o.g.attributes.position.needsUpdate = o.g.attributes.normal.needsUpdate = o.e.attributes.position.needsUpdate = true; };
    // 取り出した声：点をなめらかにつないだ太い線
    let s0 = 1.2; const NC = 220, LW = nar ? .05 : .055, line = (col) => { const g = new T.BufferGeometry(), idx = []; for (let i = 0; i < NC; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', buf((NC + 1) * 6)); g.setIndex(idx); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color:col, side:T.DoubleSide, toneMapped:false })); m.frustumCulled = false; S.scene.add(m); return g; }, la = line('#5e1206'), lf = line('#0a2a50'), ys = new Float32Array(NC + 1);
    const curve = (g, P) => { let j = 0; const n = P.length, sl = (i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / ((b[0] - a[0]) || 1); }; for (let i = 0; i <= NC; i++){ const x = lerp(-XM + .9, XM - .9, i / NC); while (j < n - 2 && P[j + 1][0] < x) j++; const a = P[j], b = P[j + 1], d = b[0] - a[0], u = clamp((x - a[0]) / d), u2 = u * u, u3 = u2 * u; ys[i] = (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * d * sl(j) + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * d * sl(j + 1); }
      const o = g.attributes.position.array, dx = (XM - .9) * 2 / NC; for (let i = 0; i <= NC; i++){ const d = (ys[Math.min(NC, i + 1)] - ys[Math.max(0, i - 1)]) / (dx * 2), l = Math.hypot(1, d), x = lerp(-XM + .9, XM - .9, i / NC), nx = -d / l * LW, ny = 1 / l * LW; o.set([x + nx, ys[i] + ny, DEP / 2 + .05, x - nx, ys[i] - ny, DEP / 2 + .05], i * 6); } g.attributes.position.needsUpdate = true; };
    // 見くらべる場所：黒い細い柱
    const gm = S.mat('#26211c', .6), gt = YA + 2.0, gate = S.cyl(nar ? .022 : .028, gt - YF + .4, gm, 10); gate.position.set(0, (gt + YF - .4) / 2, DEP / 2 + .5); gate.castShadow = false;
    const HF = .8, hA = (s) => .12 + 1.7 * (.5 + .44 * vo(s)), say = caption(S.box, 'mx-s-sound-pl'), v3 = new T.Vector3(); let now = [0, 0], up = 1;
    S.sim = (dt, t) => { s0 = t * V + 1.2; };
    S.frame = () => { fold(am, YA, s0, s => s * K0, (s, k) => { const n = nz(s); return clamp(hA(s) + n * jit(s), .1, 1.85); }); fold(fm, YF, s0, s => K0 * (s + DM * integ(s)), (s, k) => clamp(HF + nz(s) * jit(s), .1, 1.85));
      // AM：山の頭をつなぐ。FM：折り目2つ分の間かくから求める
      curve(la, am.pts.filter(p => p[3] & 1).map(p => [p[0], YA + p[1] + .09])); const f = fm.pts, q = []; for (let i = 0; i < f.length - 2; i++) q.push([(f[i][0] + f[i + 2][0]) / 2, YF + 1.72 + (nar ? .5 : .42) * (TAU / (f[i + 2][0] - f[i][0]) / K0 - 1) / DM]); curve(lf, q);
      const n = nz(s0), v = vo(s0); now = [v, n]; up = v > .2 ? 1 : v < -.2 ? -1 : 0; say(n > .4 ? 'どちらにも雑音が来た<small>乱れるのはAMの声だけ</small>' : !up ? '声が変わると、ひだも変わる<small>黒い柱の所を見くらべる</small>' : up > 0 ? '声の山：AMは高いひだ、FMは細かいひだ<small>黒い柱の所を見くらべる</small>' : '声の谷：AMは低いひだ、FMはまばら<small>黒い柱の所を見くらべる</small>'); if (A) A.tick(); };
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.font = `900 ${nar ? 12 : 14}px ${FONT}`; c.textBaseline = 'middle'; c.fillStyle = '#2a1c0d'; for (const [y, a, b] of [[YA, 'AM：高さで運ぶ', '線＝取り出した声'], [YF, 'FM：間かくで運ぶ', '線＝取り出した声']]) for (const s of [-1, 1]){ v3.set(s * WV * .42, y - .13, .95).project(S.cam); c.textAlign = s < 0 ? 'left' : 'right'; c.fillText(s < 0 ? a : nar ? '線＝声' : b, s < 0 ? (nar ? 12 : 24) : w - (nar ? 12 : 24), (1 - v3.y) / 2 * h); } c.restore(); };
    el._S = { now:() => now };
  }, { cam:[0, 3, 20], target:[0, 0, 0], fov:20, env:.5, sun:2.7, sunColor:'#fff1d8', sunAt:[-7, 7, 9], shadow:9, orbit:false, fit:.2, still:11.5, bg:'#ece2cf', label:'2段の棚にのった赤と青の紙のひだを横から見た図。赤はひだの高さ、青はひだの間かくで、同じ声を運んでいる', cls:'mx-s-sound-pleat' });
    st = MX.panel(el, [['n', '雑音', ['雑音：ときどき', 'なし', 'ずっと'], 0]]);
    A = sound(el, (ac, out) => { const L = ac.createStereoPanner(), R = ac.createStereoPanner(); L.pan.value = -.9; R.pan.value = .9; L.connect(out); R.connect(out); const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = 330; g.gain.value = .5; o.connect(g); g.connect(L); g.connect(R); o.start(); const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0); let q = 0; for (let i = 0; i < d.length; i++){ if (Math.random() < .004) q = (Math.random() * 2 - 1); d[i] = q; q *= .9; } const b = ac.createBufferSource(), ng = ac.createGain(); b.buffer = buf; b.loop = true; ng.gain.value = 0; b.connect(ng).connect(L); b.start(); return (t) => { const [v, n] = el._S.now(); to(o.frequency, 330 * Math.pow(2, v * .5), t, .03); to(g.gain, .3 + .25 * Math.max(0, v), t, .03); to(ng.gain, n * .9, t, .05); }; }, { vol:.1 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['AM（上の棚・赤）', '折り目の間かくは一定。山の高さ＝0.12＋1.7×(0.5＋0.44×声)'], ['FM（下の棚・青）', '山の高さは0.8で一定。折り目の数え方が 7.7×(1＋0.55×声) の速さで進むので、声が大きい所ほど細かい'], ['雑音', '赤と青の両方に、同じ場所で同じ大きさ（−0.62〜0.62のでたらめな数）を足し、山の高さを乱す。紙が24進むごとに、約9の長さだけ'], ['取り出した声', 'AMは山の頭の高さから、FMは折り目2つ分の間かくから逆に計算。どちらも、同じなめらかな曲線でつなぐ'], ['進む速さ', '1秒に0.85。見本の電波は、声の1つの波に山が約7つ。本物のラジオの電波は、さらに百倍以上も細かい'], ['見る向き', '左ななめ13度、上へ9度。ほとんど真横から見て、山の高さを輪かくで見せる'], ['色', 'かべ #e6dac3・棚 #b99b72・赤い紙 #e2492c・青い紙 #2a6fb8']],
  reduce:'雑音がどちらにも来て、赤い線だけが乱れた1枚で止めます。',
  prompt:`ラジオの電波に声をのせる2つの方式（AMとFM）を、折り紙の「ひだ」で見せる3Dの見本を three.js で作ってください。
・舞台：生成りのかべ #e6dac3 の前に、木の棚を上下に2段。ほとんど真横（左へ13度、上へ9度）から見て、ひだの高さが輪かくで分かるようにする。左上の手前から光を当て、かべに影を落とす。
・上の棚に赤い紙 #e2492c のひだ（AM）、下の棚に青い紙 #2a6fb8 のひだ（FM）。どちらも左へ、1秒に0.85の速さで流れ続ける。山の数は、画面に17ほど（スマホは7ほど）におさえる。手前の切り口は、濃い色の細い線にする。
・声：長さのちがう3つの正弦波を足した、−1〜1のゆっくりした線。
・AM：折り目の間かくは一定で、山の高さ＝0.12＋1.7×(0.5＋0.44×声)。
・FM：山の高さは一定で、折り目の番号が 7.7×(進んだ長さ＋0.55×声をためた量) で進む。声が大きい所ほど、ひだが細かい。
・それぞれの上に、ひだから取り出した声を太い線で出す。AMは山の頭をつなぎ、FMは折り目の間かくから計算する。
・雑音：ときどき、赤と青の両方の山の高さに、同じ場所で同じ大きさのでたらめな数を足す（間かくは変えない）。声の線は、どちらも同じなめらかな曲線でつなぐ。AMの線だけが乱れ、FMの線はなめらかなまま。字幕で「どちらにも雑音が来た。乱れるのはAMの声だけ」と言う。
・まん中に細い黒い柱を立て、字幕はこの柱の所の値から決める（声の山／声の谷／雑音）。「雑音：ときどき・なし・ずっと」の切り替えを付ける。
・「音を鳴らす」を押した時だけ、同じ声の高さの音を小さく鳴らす。左の耳がAM、右の耳がFMで、雑音の間は左だけにぱちぱちという音が入る。もう一度押すと止める。
・スマホの幅でも、同じ横からの向きのまま、見える長さを短くする。`,
  code:`// 声 v(s) を、ひだの形に変える（s：紙の上の場所）
const amPhase = s => K * s;                              // AM：間かくは同じ
const fmPhase = s => K * (s + depth * sumOfVoice(s));    // FM：声の分だけ、先へ進む
const amTop = s => .12 + 1.7 * (.5 + .44 * v(s));        // AM：高さが声
// 折り目は、phase が π の倍数になる所
for (let k = first; k <= last; k++) points.push([solve(phase, k * Math.PI), k % 2 ? top : 0]);
// 取り出す：AMは高さから、FMは間かくから
const fromAM = ((peak - .12) / 1.7 - .5) / .44;
const fromFM = (2 * Math.PI / (x[k + 2] - x[k]) / K - 1) / depth;` });
