
/* ---------- 6. 電波に声をのせる（3D・紙のひだ） ---------- AM＝ひだの高さ、FM＝ひだの間かく。雑音は高さだけをみだす */
items.push({ name:'電波に声をのせる：ひだの高さと、ひだの間かく', en:'AM & FM as Pleated Paper', h:460, wide:true, tags:['3D', '紙のひだ', '電波', '通信'],
  desc:'ラジオの電波を、細かく折った紙のひだにしました。同じ声を、奥の赤い紙（AM）は<b>ひだの高さ</b>で、手前の青い紙（FM）は<b>ひだの間かく</b>で運びます。それぞれの手前の白い紙の線は、ひだから取り出した声です。雑音が来ると、ひだの高さがばらばらになり、AMの声はぎざぎざに。FMは間かくさえ残っていれば、声はなめらかなままです。通信やラジオの紹介、2つの方式の見くらべに使えます。',
  init:(el) => { let st, A; const off = MX.view3(el, (S) => {
    const { T, w, h } = S, nar = w < 600, XL = nar ? -4.5 : -8, XR = nar ? 4.2 : 8, V = .85, K0 = 15.5, DM = .62, ZA = nar ? -1.78 : -2.05, ZF = nar ? .98 : 1.2, DEP = nar ? 1.15 : 1.4, SZ = nar ? 1.05 : 1.1, LP = 24;
    S.scene.background = new T.Color('#d8d0c2'); if (nar){ S.cam.up.set(1, 0, 0); S.cam.position.set(-5.4, 12.4, .14); S.cam.fov = 2 * Math.atan(.242 * h / w) * 180 / PI; S.cam.lookAt(.55, 0, .14); S.cam.updateProjectionMatrix(); }
    const tab = S.add(new T.PlaneGeometry(50, 30), S.mat('#d8d0c2', .96)); tab.rotation.x = -PI / 2; tab.castShadow = false;
    // 声：1つの音の波（道のり s の関数）。integ はその積分（FM のひだの数え方に使う）
    const W = TAU / LP, parts = [[7, .72, 0], [3, .30, 1.1], [16, .16, .4]], vo = (s) => { let v = 0; for (const [k, a, p] of parts) v += a * Math.sin(W * k * s + p); return clamp(v, -1.05, 1.05); }, integ = (s) => { let v = 0; for (const [k, a, p] of parts) v -= a / (W * k) * Math.cos(W * k * s + p); return v; };
    const nz = (s) => { const m = st ? st.n : 0; if (m === 1) return 0; if (m === 2) return 1; s = mod(s, LP); return sm(8.4, 9.2, s) * (1 - sm(14.4, 15.2, s)); }, hsh = (n) => { const x = Math.sin(n * 91.7 + 13.1) * 43758.5; return x - Math.floor(x); };
    const MAXF = 420, make = (col) => { const pos = new Float32Array(MAXF * 12), nor = new Float32Array(MAXF * 12), idx = []; for (let i = 0; i < MAXF; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setIndex(idx); const m = S.add(g, new T.MeshStandardMaterial({ color:col, roughness:.86, side:T.DoubleSide })); m.frustumCulled = false; return { pos, nor, g }; };
    const am = make('#e2492c'), fm = make('#1f63a6');
    // ひだ：折り目（山と谷）の場所を求め、となりどうしを1枚の面でつなぐ
    const fold = (o, z, s0, phaseOf, top) => { let n = 0, px = null, ph = 0; const pts = o.pts = []; const s1 = s0 + XL, s2 = s0 + XR; let k = Math.ceil(phaseOf(s1) / PI), s = s1; const kEnd = Math.floor(phaseOf(s2) / PI); for (; k <= kEnd; k++){ let a = s, b = s + .8; for (let i = 0; i < 14; i++){ const m = (a + b) / 2; if (phaseOf(m) < k * PI) a = m; else b = m; } s = (a + b) / 2; pts.push([s - s0, (k & 1) ? top(s, k) : .015, s, k]); }
      for (let i = 0; i < pts.length - 1 && n < MAXF; i++, n++){ const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], q = n * 12, l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l; o.pos.set([x1, y1, z - DEP / 2, x1, y1, z + DEP / 2, x2, y2, z - DEP / 2, x2, y2, z + DEP / 2], q); for (let j = 0; j < 4; j++) o.nor.set([nx, ny, 0], q + j * 3); }
      o.g.setDrawRange(0, n * 6); o.g.attributes.position.needsUpdate = o.g.attributes.normal.needsUpdate = true; };
    // 取り出した声：ひだの手前に置いた白い紙に、太い線で出す
    const NC = 240, LW = nar ? .075 : .055, card = (z, col) => { const pz = z + DEP / 2 + .12 + SZ / 2, p = S.add(new T.PlaneGeometry(XR - XL, SZ), S.mat('#fbf6ea', .95)); p.rotation.x = -PI / 2; p.position.set((XL + XR) / 2, .012, pz); p.castShadow = false; const pos = new Float32Array((NC + 1) * 6), idx = []; for (let i = 0; i < NC; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color:col, side:T.DoubleSide, toneMapped:false })); m.frustumCulled = false; S.scene.add(m); return { pos, g, pz }; }, ca = card(ZA, '#c9371b'), cf = card(ZF, '#1a5a9c');
    // f(x) は −1〜1 の声。線の向きと直角に太さを付ける
    const ys = new Float32Array(NC + 1), setc = (c, f) => { for (let i = 0; i <= NC; i++) ys[i] = c.pz - clamp(f(lerp(XL, XR, i / NC)), -1.15, 1.15) * SZ * .4; const dx = (XR - XL) / NC; for (let i = 0; i <= NC; i++){ const d = (ys[Math.min(NC, i + 1)] - ys[Math.max(0, i - 1)]) / (dx * 2), l = Math.hypot(1, d), x = lerp(XL, XR, i / NC), nx = -d / l * LW, nz2 = 1 / l * LW; c.pos.set([x + nx, .03, ys[i] + nz2, x - nx, .03, ys[i] - nz2], i * 6); } c.g.attributes.position.needsUpdate = true; };
    const gate = S.group(), gm = S.mat('#26211c', .6); const gz = [ZA - DEP / 2 - .2, ZF + DEP / 2 + SZ + .3]; for (const z of gz){ const p = S.cyl(.035, 1.75, gm, 12, gate); p.position.set(0, .87, z); } const bar = S.cyl(.035, gz[1] - gz[0], gm, 12, gate); bar.rotation.x = PI / 2; bar.position.set(0, 1.75, (gz[0] + gz[1]) / 2);
    const HA = 1.36, HF = .74, hA = (s) => .1 + HA * (.5 + .46 * vo(s)), say = caption(S.box, 'mx-s-sound-band'), v3 = new T.Vector3(); let s0 = 1.2, now = [0, 0], up = 1;
    S.sim = (dt, t) => { s0 = t * V + 1.2; };
    S.frame = () => { fold(am, ZA, s0, s => s * K0, (s, k) => { const n = nz(s); return hA(s) * (1 - n) + n * Math.max(.06, hA(s) + (hsh(k) - .5) * 1.1); }); fold(fm, ZF, s0, s => K0 * (s + DM * integ(s)), (s, k) => { const n = nz(s); return HF * (1 - n) + n * (HF + (hsh(k + 500) - .5) * 1.1); });
      // AM：山の高さをつなぐ。FM：折り目の間かくから求める
      const pk = am.pts.filter(p => p[3] & 1); let j = 0; setc(ca, x => { while (j < pk.length - 2 && pk[j + 1][0] < x) j++; const a = pk[j], b = pk[j + 1] || a, u = clamp((x - a[0]) / ((b[0] - a[0]) || 1)); return ((lerp(a[1], b[1], u) - .1) / HA - .5) / .46; });
      const f = fm.pts; let q = 0; setc(cf, x => { while (q < f.length - 5 && (f[q + 2][0]) < x) q++; const gap = (i) => { const a = f[clamp(i, 0, f.length - 5)], b = f[clamp(i, 0, f.length - 5) + 4]; return (4 * PI / (b[0] - a[0]) / K0 - 1) / DM; }, u = clamp((x - f[q + 1][0]) / ((f[q + 2][0] - f[q + 1][0]) || 1)); return lerp(gap(q - 1), gap(q), u); });
      const n = nz(s0), v = vo(s0); now = [v, n]; if (Math.abs(v) > .35) up = v > 0 ? 1 : 0; say(n > .4 ? '雑音で高さがばらばら：AMの声はぎざぎざ<small>FMは間かくが残り、声はなめらか</small>' : up ? '声の山：AMは高いひだ、FMは細かいひだ<small>黒い門の下を見くらべる</small>' : '声の谷：AMは低いひだ、FMはまばら<small>黒い門の下を見くらべる</small>'); if (A) A.tick(); };
    const lab = nar ? [['AM', -3.9, .9, ZA], ['FM', -3.9, .9, ZF], ['声', -3.9, 0, ca.pz], ['声', -3.9, 0, cf.pz]] : [['AM：高さで運ぶ', -5.2, .8, ZA + .3], ['FM：間かくで運ぶ', -5.1, .6, ZF + .1], ['取り出した声', -5.5, 0, ca.pz], ['取り出した声', -5.4, 0, cf.pz]];
    S.after = (c, pw) => { const k = pw / w; c.save(); c.scale(k, k); c.font = `900 ${nar ? 14 : 13}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [s, x, y, z] of lab){ v3.set(x, y, z).project(S.cam); const X = (v3.x + 1) / 2 * w, Y = (1 - v3.y) / 2 * h, m = c.measureText(s).width + 12; c.fillStyle = 'rgba(248,242,230,.94)'; c.fillRect(X - m / 2, Y - 10, m, 20); c.fillStyle = s[0] === 'A' ? '#a52a12' : s[0] === 'F' ? '#154a80' : '#26211c'; c.fillText(s, X, Y + .5); } c.restore(); };
    el._S = { now:() => now };
  }, { cam:[.5, 10.4, 7.0], target:[0, 0, -.42], fov:33.5, env:.42, sun:3.3, sunColor:'#fff1d8', sunAt:[-8, 4.6, 3.2], shadow:8.4, orbit:false, fit:1.9, still:10, bg:'#d8d0c2', label:'机の上の赤と青の紙のひだ。赤はひだの高さ、青はひだの間かくで、同じ声を運んでいる', cls:'mx-s-sound-pleat' });
    st = MX.panel(el, [['n', '雑音', ['雑音：ときどき', 'なし', 'ずっと'], 0]]);
    A = sound(el, (ac, out) => { const L = ac.createStereoPanner(), R = ac.createStereoPanner(); L.pan.value = -.9; R.pan.value = .9; L.connect(out); R.connect(out); const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = 330; g.gain.value = .5; o.connect(g); g.connect(L); g.connect(R); o.start(); const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0); let q = 0; for (let i = 0; i < d.length; i++){ if (Math.random() < .004) q = (Math.random() * 2 - 1); d[i] = q; q *= .9; } const b = ac.createBufferSource(), ng = ac.createGain(); b.buffer = buf; b.loop = true; ng.gain.value = 0; b.connect(ng).connect(L); b.start(); return (t) => { const [v, n] = el._S.now(); to(o.frequency, 330 * Math.pow(2, v * .5), t, .03); to(g.gain, .3 + .25 * Math.max(0, v), t, .03); to(ng.gain, n * .9, t, .05); }; }, { vol:.1 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['AM（奥・赤）', '折り目の間かくは一定。山の高さ＝0.1＋1.36×(0.5＋0.46×声)'], ['FM（手前・青）', '山の高さは0.74で一定。折り目の数え方が 15.5×(1＋0.62×声) の速さで進むので、間かくは約0.12〜0.7'], ['雑音', '山の高さだけを、1つずつ ±0.55 のでたらめな数でずらす（AMもFMも同じ大きさ）。紙が24進むごとに、約6の長さだけ'], ['取り出した声', 'AMは、となりの山の頭をつないだ線。FMは、折り目4つ分の間かくから逆に計算した線'], ['進む速さ', '1秒に0.85。見本の電波は、声の1つの波に、折った面が約17枚（山は約8つ）。本物のラジオの電波は、さらに百倍以上も細かい'], ['色', '机 #d8d0c2・赤い紙 #e2492c・青い紙 #1f63a6・白い紙 #fbf6ea。光は左から低く当てる']],
  reduce:'雑音で赤い線だけがぎざぎざになった1枚で止めます。',
  prompt:`ラジオの電波に声をのせる2つの方式（AMとFM）を、折り紙の「ひだ」で見せる3Dの見本を three.js で作ってください。
・舞台：灰みの生成り #d8d0c2 の机を、ななめ上から見る。左から低い光を当て、ひだの面を明るい面と暗い面に分け、長い影を落とす。
・奥に赤い紙 #e2492c のひだ（AM）、手前に青い紙 #1f63a6 のひだ（FM）。どちらも左へ、1秒に0.85の速さで流れ続ける。それぞれの手前に白い紙を敷き、ひだから取り出した声を同じ色の太い線で出す。
・声：長さのちがう3つの正弦波を足した、−1〜1のゆっくりした線。
・AM：折り目の間かくは一定で、山の高さ＝0.1＋1.36×(0.5＋0.46×声)。
・FM：山の高さは一定で、折り目の番号が 15.5×(進んだ長さ＋0.62×声をためた量) で進む。声が大きい所ほど、ひだが細かい。
・雑音：ときどき、山の高さだけに1つずつでたらめな数を足す（AMもFMも同じ量）。AMの取り出した線は、山の頭をつなぐのでぎざぎざになる。FMの線は、折り目の間かくから計算するので、なめらかなまま。
・まん中に、2本の紙をまたぐ黒い細い門を立て、字幕はこの門の下の値から決める（声の山／声の谷／雑音）。「雑音：ときどき・なし・ずっと」の切り替えを付ける。
・「音を鳴らす」を押した時だけ、同じ声の高さの音を小さく鳴らす。左の耳がAM、右の耳がFMで、雑音の間は左だけにぱちぱちという音が入る。もう一度押すと止める。
・スマホの幅では、紙を縦に流し、上から見下ろす。`,
  code:`// 声 v(s) を、ひだの形に変える（s：紙の上の場所）
const amPhase = s => K * s;                              // AM：間かくは同じ
const fmPhase = s => K * (s + depth * sumOfVoice(s));    // FM：声の分だけ、先へ進む
const amTop = s => .1 + 1.36 * (.5 + .46 * v(s));        // AM：高さが声
// 折り目は、phase が π の倍数になる所
for (let k = first; k <= last; k++) points.push([solve(phase, k * Math.PI), k % 2 ? top : 0]);
// 取り出す：AMは高さから、FMは間かくから
const fromAM = ((peak - .1) / 1.36 - .5) / .46;
const fromFM = (4 * Math.PI / (x[k + 4] - x[k]) / K - 1) / depth;` });
