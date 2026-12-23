
/* ---------- 4. 口の形と声の山（2D・切り紙） ---------- 口の開きが1つ目の山を、舌の前後が2つ目の山を動かす。音も同じ山で作る */
items.push({ name:'あいうえお：口の形が、声の山を動かす', en:'Vowel Shapes & Formants', h:470, wide:true, tags:['2D', '切り紙', '声', '形の変化'],
  desc:'横から見た口の中と、そこから出る声の「山」を、切り紙で並べました。のどで生まれる音は、どの母音でもほとんど同じ。<b>口を開くと白い旗の山が右へ、舌を前に出すと青い旗の山が右へ</b>動き、その2つの場所のちがいが「あ」と「い」を分けています。前の声の山は後ろへ下がって、山なみになって残ります。ボタンで好きな母音を選べます。発音の練習、音声の入力や合成の説明に使えます。',
  init:(el) => { let st, A; const off = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, C = { bg:'#e7b440', head:'#5b1d2f', jaw:'#6d2538', air:'#fbe9c8', tongue:'#e25b43', tooth:'#ffffff', ink:'#33121b', blue:'#1f5fa8' };
    // 母音ごとの形：開き、くちびるの突き出し、舌の7点（のど側 → 舌の先）、山の場所 F1・F2（Hz）
    const V = [
      { c:'あ', o:11, p:0, t:[43, 90, 41, 81, 42, 75, 48, 72.6, 55, 75, 61, 78.4, 65.6, 79.4], f:[765, 1138] },
      { c:'い', o:1.6, p:-1.2, t:[46.5, 90, 47, 80, 50, 69, 55.5, 61.5, 62, 58.4, 67.6, 62, 71.4, 69], f:[302, 2463] },
      { c:'う', o:2, p:.6, t:[45, 90, 45, 80, 45.5, 69, 51, 60.5, 57.5, 59.5, 65, 65.5, 71, 70.5], f:[295, 1071] },
      { c:'え', o:5, p:-.6, t:[45.5, 90, 45.5, 80, 48, 71, 54.5, 65, 61, 62.2, 67, 65.5, 72, 70.5], f:[517, 2066] },
      { c:'お', o:5.6, p:3.4, t:[43, 90, 40.8, 80, 41.8, 68.5, 47.5, 63, 55, 65.5, 62, 72, 68.5, 74.5], f:[465, 794] }];
    // 配置：頭（左か上）と、山（右か下）
    const HS = nar ? h * .48 / 96 : h / 101, HX = nar ? w * .5 - 47 * HS : -HS * 1 + w * .015, HY = nar ? 34 : HS * 1.5, X = (x) => HX + x * HS, Y = (y) => HY + y * HS;
    const mx0 = nar ? 14 : HX + 93 * HS, mx1 = nar ? w - 14 : w - 30, my1 = h - 30, mh = nar ? h * .255 : h * .52, FM = 3300, fx = (f) => lerp(mx0, mx1, f / FM);
    const grain = sprite(w, h, 1, (c) => { const R = rng(3); for (let i = 0; i < w * h / 14; i++){ c.fillStyle = R() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(40,10,0,.06)'; c.fillRect(R() * w, R() * h, 1 + R() * 2, 1); } });
    const cur = { o:11, p:0, t:[...V[0].t], f:[...V[0].f] }, ridge = []; let v = 0, vt = 0, mix = 1, from = null, S0 = 0;
    const NF = 90, env = (F) => { const f = [F[0], F[1], 2900], b = [95, 120, 190], a = [1, .9, .5], r = new Float32Array(NF + 1); for (let i = 0; i <= NF; i++){ const q = i / NF * FM; let m = 0; for (let k = 0; k < 3; k++) m += a[k] / Math.sqrt(1 + Math.pow((q - f[k]) / b[k], 2)); r[i] = (.10 + .9 * Math.min(1.25, Math.pow(m, .72))) * (1 - .1 * q / FM) * sm(0, 130, q); } return r; };
    const copy = (a) => ({ o:a.o, p:a.p, t:[...a.t], f:[...a.f] });
    const go = (n) => { if (n === v) return; ridge.unshift({ e:env(cur.f), c:V[v].c, d:0 }); if (ridge.length > 5) ridge.pop(); from = copy(cur); v = n; vt = 0; mix = 0; };
    // はじめから山なみがある：前の4つの母音
    for (const k of [1, 2, 3, 4]) ridge.unshift({ e:env(V[k].f), c:V[k].c, d:0 }); ridge.forEach((r, i) => { r.d = i + 1; });
    S.sim = (dt, t) => { S0 = t; vt += dt; const m = st ? st.m : 0; if (m === 0){ if (vt > 2.1) go((v + 1) % 5); } else go(m - 1);
      if (mix < 1){ mix = Math.min(1, mix + dt / .5); const e = ease.inOutCubic(mix), b = V[v]; cur.o = lerp(from.o, b.o, e); cur.p = lerp(from.p, b.p, e); cur.t = from.t.map((q, i) => lerp(q, b.t[i], ease.inOutCubic(clamp(mix * 1.35 - .35 * (1 - (i >> 1) / 6))))); cur.f = from.f.map((q, i) => q * Math.pow(b.f[i] / q, e)); }
      ridge.forEach((r, i) => { r.d = damp(r.d, i + 1, 6, dt); }); };
    const spline = (p, c = g) => { const n = p.length / 2; c.lineTo(p[0], p[1]); for (let i = 0; i < n - 1; i++){ const a = Math.max(0, i - 1) * 2, b = i * 2, d = (i + 1) * 2, e = Math.min(n - 1, i + 2) * 2; c.bezierCurveTo(p[b] + (p[d] - p[a]) / 6, p[b + 1] + (p[d + 1] - p[a + 1]) / 6, p[d] - (p[e] - p[b]) / 6, p[d + 1] - (p[e + 1] - p[b + 1]) / 6, p[d], p[d + 1]); } };
    const P = (a) => a.map((q, i) => i % 2 ? Y(q) : X(q)), cut = (path, col, d = 4) => { g.save(); g.translate(d * .6, d); g.fillStyle = 'rgba(45,12,10,.28)'; path(); g.fill(); g.restore(); g.fillStyle = col; path(); g.fill(); };
    // あごの点：関節のまわりに回す
    const jr = (x, y) => { const a = cur.o * .0225, cx = 34, cy = 52, c = Math.cos(a), s = Math.sin(a), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; }, J = (a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push(...jr(a[i], a[i + 1])); return r; };
    const say = caption(S.box, 'mx-s-sound-mouth'), WORDS = ['口を大きく開く：白い旗が右へ', '舌を前へ、上へ：青い旗が右はしへ', '舌を後ろへ引く：青い旗が左へ', '「い」より少し開く：白い旗が右へ', '舌が後ろ、口は丸い：旗が近づく'];
    S.frame = () => { g.fillStyle = C.bg; g.fillRect(0, 0, w, h); const q = cur.p;
      // 山なみ：古い声ほど、奥（上）で淡い
      const tone = ['#7a2436', '#b8402f', '#d3692f', '#de8a35', '#e39f3a', '#e6ac3e'];
      const mount = (e, d, col) => { const oy = my1 - d * mh * .17, k = mh * (1 - d * .07), ins = d * (nar ? 5 : 9); cut(() => { g.beginPath(); g.moveTo(mx0 + ins, my1 + 2); for (let i = 0; i <= NF; i++) g.lineTo(lerp(mx0 + ins, mx1 - ins, i / NF), oy - e[i] * k * .78); g.lineTo(mx1 - ins, my1 + 2); g.closePath(); }, col, 3); };
      for (let i = ridge.length - 1; i >= 0; i--){ const d = ridge[i].d, a = Math.min(4.99, d), n = Math.floor(a), c = a - n; if (d > 5.2) continue; mount(ridge[i].e, d, c < .5 ? tone[n] : tone[Math.min(5, n + 1)]); }
      const e = env(cur.f); mount(e, 0, tone[0]);
      // のどの音の細かい段（130Hzごとの倍音）を、山の形に切り抜く
      g.save(); g.beginPath(); g.moveTo(mx0, my1); for (let i = 0; i <= NF; i++) g.lineTo(lerp(mx0, mx1, i / NF), my1 - e[i] * mh * .78); g.lineTo(mx1, my1); g.clip(); g.fillStyle = '#f0b9a0'; for (let k = 1; k * 130 < FM; k++){ const x = fx(k * 130), i = Math.round(k * 130 / FM * NF), sh = .5 + .5 * Math.sin(TAU * (S0 * 2.2 - k * .06)), H = e[i] * mh * .78 * (.80 + .06 * sh); g.globalAlpha = .85; g.fillRect(x - (nar ? 1.2 : 2), my1 - H, nar ? 2.4 : 4, H); } g.restore(); g.globalAlpha = 1;
      g.fillStyle = C.ink; g.fillRect(mx0, my1, mx1 - mx0, 2); g.font = `700 12px ${FONT}`; g.textBaseline = 'top'; g.textAlign = 'center'; for (const f of [1000, 2000, 3000]){ g.fillRect(fx(f) - .75, my1, 1.5, 6); g.fillText(f + 'Hz', fx(f), my1 + 9); }
      // 頭：上の部分は動かない。下あごと首は回る
      const lip = [81 + q, 62.4, 82.4 + q, 64.8, 79.8 + q, 67, 76.5 + q * .7, 66.6];
      const jaw = [...J([75.3 + q * .7, 67.4, 79 + q, 67.2, 81.4 + q, 70, 80 + q, 73, 75.6, 76, 77.4, 81.6, 75, 87.6, 65, 91]), 52, 92, 47, 97, 46, 106];
      cut(() => { g.beginPath(); g.moveTo(X(10), Y(108)); spline(P([10, 106, 11, 84, 5, 62, 4, 36, 16, 11, 40, 1, 61, 6, 71, 20, 72, 34, 74, 41, 84, 52.5, 81, 56, 76.6, 57.5, 77.6 + q * .3, 60.5, ...lip])); g.lineTo(X(60), Y(66)); g.lineTo(X(40), Y(80)); g.lineTo(X(46), Y(106)); g.closePath(); }, C.head, 6);
      cut(() => { g.beginPath(); g.moveTo(X(30), Y(60)); spline(P(jaw)); g.lineTo(X(24), Y(108)); g.closePath(); }, C.head, 0);
      // 空気の通り道
      const roof = [76.5 + q * .7, 66.6, 74.6, 66.2, 73.4, 62.4, 70.5, 59.2, 64, 55, 56, 53.6, 48, 55.4, 43.6, 60, 42.6, 65.4, 40.4, 66, 37.4, 70, 36.6, 80, 37.2, 94], bot = J([75.5 + q * .7, 67.4, 74.2, 68.4, 73.6, 75, 70, 80, 60, 84]), air = () => { g.beginPath(); g.moveTo(X(roof[0]), Y(roof[1])); spline(P(roof)); g.lineTo(X(43.4), Y(94)); g.lineTo(X(46), Y(88)); g.lineTo(X(bot[8]), Y(bot[9])); g.lineTo(X(bot[6]), Y(bot[7])); g.lineTo(X(bot[4]), Y(bot[5])); g.lineTo(X(bot[2]), Y(bot[3])); g.lineTo(X(bot[0]), Y(bot[1])); g.closePath(); };
      g.fillStyle = C.air; air(); g.fill();
      // 鼻の奥（ここへの道は、のどちんこが閉じている）
      g.fillStyle = '#82374a'; g.beginPath(); g.moveTo(X(79.5), Y(56)); spline(P([79.5, 55.6, 74, 48, 66, 44, 54, 45, 45, 50, 42, 57, 47, 52.8, 56, 50.4, 66, 52, 74, 57])); g.closePath(); g.fill();
      // 音のつぶ：のどから出て、口から外へ
      const path = [40.4, 93, 39.4, 82, 40.6, 70, 46, 61, 56, 57.5, 67, 61 + cur.o * .15, 75, 66.6 + cur.o * .25, 84, 66.8 + cur.o * .3], out = [X(80 + q), Y(66.6 + cur.o * .3)], NP = 9; g.save(); air(); g.clip(); for (let i = 0; i < NP; i++){ const u = mod(S0 * .55 + i / NP, 1) * 7, k = Math.min(6, Math.floor(u)), f = u - k, x = lerp(path[k * 2], path[k * 2 + 2], f), y = lerp(path[k * 2 + 1], path[k * 2 + 3], f), a = Math.atan2(path[k * 2 + 3] - path[k * 2 + 1], path[k * 2 + 2] - path[k * 2]); g.save(); g.translate(X(x), Y(y)); g.rotate(a); g.strokeStyle = '#f3c58c'; g.lineWidth = .6 * HS; g.beginPath(); g.arc(-7 * HS, 0, 7 * HS, -1.1, 1.1); g.stroke(); g.restore(); } g.restore();
      // 舌：下あごの上に乗る
      const T = cur.t, tg = () => { g.beginPath(); g.moveTo(X(T[0]), Y(T[1] + 3)); spline(P([...T])); const u = jr(70.5, 80), z = jr(58, 87); g.quadraticCurveTo(X(T[12] + 1.6), Y(T[13] + 2.2), X(u[0]), Y(Math.max(u[1], T[13] + 3))); g.lineTo(X(z[0]), Y(z[1] + 2)); g.lineTo(X(47), Y(93)); g.closePath(); }; g.save(); g.beginPath(); g.rect(0, 0, w, h); cut(tg, C.tongue, 3); tg(); g.clip(); g.strokeStyle = '#f2917b'; g.lineWidth = 4.4 * HS; g.lineJoin = 'round'; g.beginPath(); g.moveTo(X(T[0]), Y(T[1] + 3)); spline(P([...T])); g.stroke(); g.restore();
      // 歯
      g.fillStyle = C.tooth; const tth = (a, s) => { g.beginPath(); g.moveTo(X(a[0] - 1.5), Y(a[1])); g.lineTo(X(a[0] + 1.6), Y(a[1])); g.lineTo(X(a[0] + 1.4), Y(a[1] + s)); g.lineTo(X(a[0] + .2), Y(a[1] + s)); g.closePath(); g.fill(); }; tth([74.4, 62], 6); tth(jr(73.4, 73.4), -6);
      // 印：口の開き（白）と、舌のいちばん高い所（青）
      let hi = 3; for (let i = 2; i < 6; i++) if (T[i * 2 + 1] < T[hi * 2 + 1]) hi = i; const lp = jr(78.4 + q, 70.6), pin = (x, y, c) => { g.fillStyle = 'rgba(45,12,10,.3)'; g.beginPath(); g.arc(x + 1.5, y + 2.5, nar ? 6 : 8, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, nar ? 6 : 8, 0, TAU); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 1.5; g.stroke(); }; pin(X(lp[0]), Y(lp[1]), '#fff'); const hx = [0, 1, 2, 3, 4, 5, 6].reduce((s, i) => { const k = Math.exp(-(T[i * 2 + 1] - T[hi * 2 + 1]) * .9); return [s[0] + T[i * 2] * k, s[1] + T[i * 2 + 1] * k, s[2] + k]; }, [0, 0, 0]); pin(X(hx[0] / hx[2]), Y(hx[1] / hx[2] + 1.4), C.blue);
      // 口から出た輪
      for (let i = 0; i < 4; i++){ const u = mod(S0 * .9 + i / 4, 1), r = (4 + u * (nar ? 16 : 13)) * HS; g.strokeStyle = '#fbe9c8'; g.globalAlpha = 1 - u; g.lineWidth = (1.1 - u * .5) * HS; g.beginPath(); g.arc(out[0] - 3 * HS, out[1], r, -.55, .5); g.stroke(); } g.globalAlpha = 1;
      // 旗
      cur.f.forEach((f, i) => { const x = fx(f), y = my1 - e[Math.round(f / FM * NF)] * mh * .78, L = (nar ? 22 : 34) + (i && cur.f[1] - cur.f[0] < 520 ? (nar ? 20 : 26) : 0), W = nar ? 21 : 28, H = nar ? 15 : 20; g.strokeStyle = C.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - L); g.stroke(); cut(() => { g.beginPath(); g.moveTo(x, y - L); g.lineTo(x + W, y - L + H * .5); g.lineTo(x, y - L + H); g.closePath(); }, i ? C.blue : '#fff', 2); });
      // 頭の中の大きな字
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${30 * HS}px ${FONT}`; const k = mix < .5 ? 1 - mix * 2 : mix * 2 - 1, ch = V[mix < .5 && from ? (V.findIndex(z => z.f[0] === from.f[0]) + 5) % 5 : v].c; g.save(); g.translate(X(37), Y(26)); g.globalAlpha = mix >= 1 ? 1 : k; g.fillStyle = C.air; g.fillText(ch, 0, 0); g.restore();
      g.drawImage(grain, 0, 0, w, h); say(WORDS[v]); if (A) A.tick(); };
    el._S = { now:() => cur };
  }, { still:3.2, bg:'#e7b440', label:'切り紙の横顔。舌の形が変わると、声の山の旗が動く', cls:'mx-s-sound-kuchi' });
    st = MX.panel(el, [['m', '母音', ['自動', 'あ', 'い', 'う', 'え', 'お'], 0]]);
    A = sound(el, (ac, out) => { const s = ac.createOscillator(), vib = ac.createOscillator(), vg = ac.createGain(); s.type = 'sawtooth'; s.frequency.value = 130; vib.frequency.value = 5; vg.gain.value = 1.6; vib.connect(vg).connect(s.frequency); s.start(); vib.start(); const fs = [[90, 1], [110, .55], [180, .22]].map(([b, a], i) => { const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; g.gain.value = a; f._b = b; s.connect(f).connect(g).connect(out); f.frequency.value = [765, 1138, 2900][i]; f.Q.value = f.frequency.value / b; return f; }); return (t) => { const F = el._S.now().f; for (let i = 0; i < 2; i++){ to(fs[i].frequency, F[i], t, .015); to(fs[i].Q, F[i] / fs[i]._b, t, .015); } }; }, { vol:.2 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['山の場所', 'あ 765・1138Hz／い 302・2463Hz／う 295・1071Hz／え 517・2066Hz／お 465・794Hz（日本語の話し手1人を測った値）。3つ目の山は2900Hzで固定'], ['変わり方', '1つの母音を2.1秒。移り変わりは0.5秒で、舌は、のど側から先へ少しずつ遅れて動く'], ['山の形', '山ごとに 1÷√(1＋((f−中心)÷幅)²)。幅は95・120・190Hz'], ['山なみ', '前の5つの声が、1段ずつ後ろ（上）へ下がり、淡くなる'], ['色', '背景 からし色 #e7b440・頭 #5b1d2f・舌 #e25b43・空気の通り道 #fbe9c8・旗 白と青 #1f5fa8']],
  reduce:'「い」の口の形と、2つの旗がいちばんはなれた1枚で止めます。',
  prompt:`「あいうえお」で口の中の形が変わり、声の成分の「山」が動く見本を、切り紙ふうの Canvas 2D で作ってください。
・背景はからし色 #e7b440、紙のざらつきを薄く。左に、右を向いた横顔を1枚の濃いえんじ色 #5b1d2f の紙で大きく置く。口からのどまでの空気の通り道を生成り #fbe9c8 で抜き、その中に舌 #e25b43、白い前歯。頭の中に、いまの母音をひらがなで大きく抜く。
・母音ごとに、下あごの角度・くちびるの突き出し・舌の7点（のど側から先へ）を決め、なめらかな曲線でつなぐ。あ＝大きく開いて舌は低く後ろ、い＝ほとんど閉じて舌は前の天井のすぐ下、う＝せまく舌は後ろ寄りの上、え＝いの少し下、お＝舌は後ろ、くちびるは丸く前へ。0.5秒で移り、舌の先は少し遅れる。
・右に、声の成分の山（横は0〜3300Hz）を同じえんじ色で。山の中心は あ 765・1138／い 302・2463／う 295・1071／え 517・2066／お 465・794Hz、3つ目は2900Hz。1つ目の山に白い旗、2つ目に青い旗 #1f5fa8。下くちびるに白い丸、舌のいちばん高い所に青い丸を付けて、旗と対にする。
・山の中に、130Hzごとの細い縦の棒を抜く（のどの音）。棒の高さは山に合わせる。
・母音が変わるたびに、前の山を1段後ろへ下げ、赤だいだい → だいだい → 山吹と淡くして山なみを残す。
・のどから口へ、だいだい色の弧がいつも流れ、口から輪になって出る。
・ボタン「自動・あ・い・う・え・お」。「音を鳴らす」を押した時だけ、130Hzのこぎり波を、同じ中心の3つのフィルターに通して小さく鳴らす。もう一度押すと止める。
・スマホの幅では、横顔を上、山を下に並べる。`,
  code:`// 山の形も、鳴らす音も、同じ F1・F2 から作る
const vowels = { あ:[765,1138], い:[302,2463], う:[295,1071], え:[517,2066], お:[465,794] };
const level = (f, F) => [F[0], F[1], 2900].reduce((s, c, i) =>
  s + [1, .9, .5][i] / Math.sqrt(1 + ((f - c) / [95, 120, 190][i]) ** 2), 0);
// 音：のこぎり波（のど）→ 3つの帯域フィルター（口の形）
const src = ac.createOscillator(); src.type = 'sawtooth'; src.frequency.value = 130;
filters.forEach((b, i) => { b.type = 'bandpass'; src.connect(b).connect(gains[i]).connect(out); });
// 毎コマ：いまの口の形の値を、フィルターにも渡す
filters[0].frequency.setTargetAtTime(cur.f[0], ac.currentTime, .015);
filters[1].frequency.setTargetAtTime(cur.f[1], ac.currentTime, .015);` });
