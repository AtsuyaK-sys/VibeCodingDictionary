/* ---------- 3. ブラウン管（2D・残光） ---------- このタブで光る線は、本物が光るこの1件だけ */
items.push({ name:'ブラウン管：青で描いて、黄で残る', en:'Lissajous on P7 Phosphor', h:440, wide:true, tags:['2D', '残光', 'リサージュ', '計器'],
  desc:'1つの点を、横と縦へ別々の速さで往復させると、速さの<b>比</b>が形になります。画面の粉は2重で、電子が当たった瞬間は青く光り、そのあと<b>黄色い光だけがゆっくり薄れます</b>。ゆっくり描くと点が走る道筋が、速く描くと止まった1つの形が見えます。2つのつまみが次の比へ回るあいだは形がほどけ、合った所でぴたりとそろいます。「近い過去ほど明るい」残り方は、指の跡や、最近の動きを見せる図に使えます。',
  init:(el) => { let st; const RT = [[2, 3], [1, 1], [1, 2], [3, 4], [3, 5]]; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, R = nar ? Math.min(w * .415, h * .315) : h * .425, cx = nar ? w / 2 : w * .37, cy = nar ? R + 20 : h * .5, KR = nar ? Math.min(34, w * .11) : 56, K = nar ? [[w * .27, h - 66], [w * .73, h - 66]] : [[w * .71, h * .4], [w * .89, h * .4]], q = Math.min(1.5, dpr), D = Math.ceil(R * 2 * q);
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = D; const x = c.getContext('2d'); x.scale(q, q); x.translate(R, R); x.lineCap = 'butt'; return [c, x]; }, [Y, y] = mk(), [B, b] = mk(); y.fillStyle = b.fillStyle = '#000'; y.fillRect(-R, -R, 2 * R, 2 * R); b.fillRect(-R, -R, 2 * R, 2 * R);
    const plate = sprite(w, h, dpr, (c) => { const r = rng(6), l = c.createLinearGradient(0, 0, w * .4, h); l.addColorStop(0, '#a9bcbb'); l.addColorStop(1, '#839899'); c.fillStyle = l; c.fillRect(0, 0, w, h);
      for (let i = 0; i < w * h / 26; i++){ const x = r() * w, yy = r() * h, k = 1 + r() * 2.6; c.fillStyle = r() < .5 ? 'rgba(255,255,255,.09)' : 'rgba(30,50,55,.08)'; c.beginPath(); c.ellipse(x, yy, k, k * .6, r() * 3, 0, TAU); c.fill(); }      // ちりめん塗装
      const ring = (r0, a, z) => { const m = c.createLinearGradient(cx - r0, cy - r0, cx + r0, cy + r0); m.addColorStop(0, a); m.addColorStop(1, z); c.fillStyle = m; c.beginPath(); c.arc(cx, cy, r0, 0, TAU); c.fill(); };
      c.shadowColor = 'rgba(20,35,40,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 7; ring(R + (nar ? 13 : 20), '#f4efe0', '#a59f8c'); c.shadowColor = 'transparent'; ring(R + (nar ? 8 : 12), '#b9b3a0', '#efe9d8'); ring(R + 3, '#23261f', '#5b5d50');
      for (let i = 0; i < 4; i++){ const a = PI / 4 + i * PI / 2, x = cx + Math.cos(a) * (R + (nar ? 24 : 42)), yy = cy + Math.sin(a) * (R + (nar ? 24 : 42)); if (nar && i < 0) continue; c.fillStyle = '#e6e2d4'; c.beginPath(); c.arc(x, yy, 7, 0, TAU); c.fill(); c.strokeStyle = '#6d6a5c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 4.6, yy - 2 + i); c.lineTo(x + 4.6, yy + 2 - i); c.stroke(); }
      K.forEach(([x, yy], n) => { c.strokeStyle = '#1f3236'; c.fillStyle = '#1f3236'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 5; i++){ const a = (-210 + i * 60) * RAD; c.lineWidth = 2; c.beginPath(); c.moveTo(x + Math.cos(a) * (KR + 5), yy + Math.sin(a) * (KR + 5)); c.lineTo(x + Math.cos(a) * (KR + 11), yy + Math.sin(a) * (KR + 11)); c.stroke(); c.font = `800 ${nar ? 14 : 17}px ${FONT}`; c.fillText(i + 1, x + Math.cos(a) * (KR + (nar ? 21 : 24)), yy + Math.sin(a) * (KR + (nar ? 21 : 24))); } c.font = `800 ${nar ? 13 : 15}px ${FONT}`; c.fillText(n ? '縦の速さ' : '横の速さ', x, yy + KR + (nar ? 14 : 20)); }); });
    const knob = sprite(KR * 2.6, KR * 2.6, dpr, (c) => { c.translate(KR * 1.3, KR * 1.3); c.shadowColor = 'rgba(15,28,32,.5)'; c.shadowBlur = 12; c.shadowOffsetY = 6; c.fillStyle = '#23282a'; c.beginPath(); for (let i = 0; i <= 120; i++){ const a = i / 120 * TAU, r = KR * (.98 + .022 * Math.sin(a * 30)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.shadowColor = 'transparent'; const l = c.createLinearGradient(-KR, -KR, KR, KR); l.addColorStop(0, '#5a6366'); l.addColorStop(.5, '#2d3335'); l.addColorStop(1, '#1b1f20'); c.fillStyle = l; c.beginPath(); c.arc(0, 0, KR * .8, 0, TAU); c.fill(); });
    const glass = sprite(R * 2, R * 2, dpr, (c) => { c.translate(R, R); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); let l = c.createRadialGradient(-R * .2, -R * .3, R * .1, 0, 0, R); l.addColorStop(0, '#4d5649'); l.addColorStop(.75, '#343c33'); l.addColorStop(1, '#1d231d'); c.fillStyle = l; c.fillRect(-R, -R, R * 2, R * 2); });
    const over = sprite(R * 2, R * 2, dpr, (c) => { c.translate(R, R); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.clip(); c.strokeStyle = 'rgba(12,18,12,.55)'; c.lineWidth = 1; const u = R / 5; c.beginPath(); for (let i = -4; i <= 4; i++){ c.moveTo(i * u, -R); c.lineTo(i * u, R); c.moveTo(-R, i * u); c.lineTo(R, i * u); } c.stroke(); c.beginPath(); for (let i = -20; i <= 20; i++){ const p = i * u / 5; c.moveTo(p, -3); c.lineTo(p, 3); c.moveTo(-3, p); c.lineTo(3, p); } c.stroke();
      // 窓の映りこみ
      c.save(); c.transform(1, .08, -.16, 1, 0, 0); const l = c.createLinearGradient(-R * .7, -R * .8, -R * .2, -R * .1); l.addColorStop(0, 'rgba(235,245,248,.3)'); l.addColorStop(1, 'rgba(235,245,248,.03)'); c.fillStyle = l; for (const [x, yy] of [[-.74, -.74], [-.48, -.74], [-.74, -.42], [-.48, -.42]]) c.fillRect(x * R, yy * R, R * .23, R * .29); c.restore(); const e = c.createRadialGradient(0, 0, R * .82, 0, 0, R); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = e; c.fillRect(-R, -R, R * 2, R * 2); });
    // 動き：a・b は横と縦の速さ。f は描く速さ（1秒に何周か）
    const A = new Spring(2, 1.5, .62), C = new Spring(3, 1.5, .62), HOLD = 5.4, LOOP = HOLD * RT.length + 2; let pa = 0, pb = .8, f = .5, k = 0, px = null, busy = 0, acc = 0; const amp = R * .74; const head = { x:0, y:0 };
    const seg = (c, x0, y0, x1, y1, col, a, ws) => { c.globalCompositeOperation = 'lighter'; c.strokeStyle = col; for (const [lw, m] of ws){ c.globalAlpha = Math.min(1, a * m); c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } c.globalAlpha = 1; };
    const step = (dt, t) => { const u = mod(t, LOOP), i = st && st.r ? st.r - 1 : Math.min(RT.length - 1, Math.floor(u / HOLD)); if (i !== k){ k = i; busy = 1.5; } busy = Math.max(0, busy - dt); A.to = RT[k][0]; C.to = RT[k][1]; A.step(dt); C.step(dt);
      const want = st && st.v ? (st.v === 1 ? .5 : 7) : u < 2.6 || u > LOOP - 1.6 ? .5 : 7; f = damp(f, want, 1.7, dt);
      const roll = .055 * f / (f + 1.5), n = Math.max(1, Math.ceil(f * dt * Math.max(A.x, C.x) * 26)), fd = TAU * f * dt / n; acc += dt; while (acc > 1 / 20){ acc -= 1 / 20; y.globalCompositeOperation = 'source-over'; y.fillStyle = `rgba(0,0,0,${1 - Math.exp(-1 / 20 / 1.25)})`; y.fillRect(-R, -R, R * 2, R * 2); } b.globalCompositeOperation = 'source-over'; b.fillStyle = `rgba(0,0,0,${1 - Math.exp(-dt / .09)})`; b.fillRect(-R, -R, R * 2, R * 2);
      const pow = clamp(.7 / Math.pow(f / .5, .5), .05, 1);
      for (let j = 0; j < n; j++){ pa += fd * A.x; pb += fd * C.x + TAU * roll * dt / n; const x = Math.sin(pa) * amp, yy = -Math.sin(pb) * amp; if (px){ seg(y, px[0], px[1], x, yy, '#e9d24a', pow, [[9, .05], [4.6, .16], [2.2, .75]]); seg(b, px[0], px[1], x, yy, '#7fb4ff', Math.min(1, pow * 1.6), [[13, .1], [6, .3], [2.6, 1]]); } px = [x, yy]; } head.x = px[0]; head.y = px[1]; };
    for (let i = 0; i < 260; i++) step(1 / 60, 0);
    S.sim = step;
    S.frame = () => { g.drawImage(plate, 0, 0, w, h); g.drawImage(glass, cx - R, cy - R, R * 2, R * 2); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip(); g.globalCompositeOperation = 'lighter'; g.drawImage(Y, cx - R, cy - R, R * 2, R * 2); g.drawImage(B, cx - R, cy - R, R * 2, R * 2);
      if (f < 3){ const r = 15, l = g.createRadialGradient(cx + head.x, cy + head.y, 0, cx + head.x, cy + head.y, r); l.addColorStop(0, 'rgba(235,245,255,1)'); l.addColorStop(.25, 'rgba(150,190,255,.75)'); l.addColorStop(1, 'rgba(80,130,255,0)'); g.globalAlpha = clamp(1.4 - f * .45); g.fillStyle = l; g.fillRect(cx + head.x - r, cy + head.y - r, r * 2, r * 2); g.globalAlpha = 1; } g.restore(); g.drawImage(over, cx - R, cy - R, R * 2, R * 2);
      K.forEach(([x, yy], n) => { const a = (-210 + ((n ? C.x : A.x) - 1) * 60) * RAD, s = KR * 1.3; g.drawImage(knob, x - s, yy - s, s * 2, s * 2); g.strokeStyle = '#f2b233'; g.lineWidth = nar ? 3.5 : 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + Math.cos(a) * KR * .3, yy + Math.sin(a) * KR * .3); g.lineTo(x + Math.cos(a) * KR * .74, yy + Math.sin(a) * KR * .74); g.stroke(); });
      const [m, n] = RT[k], off = Math.abs(A.x - m) + Math.abs(C.x - n), s1 = off > .04 ? '比を変えている。形がほどける' : f < 1.4 ? '点が走る。青く光り、黄色く残る' : `横${m}：縦${n}。形がそろう`; g.fillStyle = '#14262a'; g.textBaseline = 'alphabetic';
      if (nar){ fitF(g, s1, 15, w - 24); g.textAlign = 'center'; g.fillText(s1, w / 2, cy + R + 36); } else { g.font = `900 20px ${FONT}`; g.textAlign = 'left'; g.fillText(s1, w * .655, h * .755); g.font = `600 14px ${FONT}`; g.fillText(`点は1秒に ${f < 1 ? f.toFixed(1) : Math.round(f)} 周`, w * .655, h * .755 + 28); } g.textAlign = 'left'; };
  }, { cls:'mx-s-meter-crt', still:9, label:'丸いブラウン管の上で、青い点が走って黄色い残光の図形を描く。横と縦の速さの比が変わると、形がほどけて、またそろう' }); st = MX.panel(el, [['r', '横と縦の比', ['比は自動', ...RT.map(r => r.join('：'))]], ['v', '描く速さ', ['速さは自動', 'ゆっくり', '速い']]]); return stop; },
  recipe:[['点の位置', '横＝sin(2π・f・a・t)、縦＝sin(2π・f・b・t＋少しずつ増えるずれ)'], ['比 a：b', '2：3 → 1：1 → 1：2 → 3：4 → 3：5。1つ 5.4秒'], ['描く速さ f', 'ゆっくりは1秒に0.5周、速いは7周'], ['残り方', '青は0.09秒、黄は1.25秒で約37%まで薄れる'], ['つまみ', '1秒に1.5回ゆれる、少し行き過ぎて止まるばね（減衰0.62）']],
  reduce:'比が合って、形がそろった1枚で止めます。',
  prompt:`昔のオシロスコープ（丸いブラウン管）に、リサージュ図形が描かれる見本を Canvas 2D で作ってください。
・見た目：日中の実験室。ちりめん塗装の明るい青灰色の金属パネル、象牙色の丸い枠、消えている時は灰緑色の画面（真っ黒にしない）、細い目盛り線、窓の映りこみ。右に黒い大きなつまみを2つ（横の速さ・縦の速さ、目盛り1〜5、指示線は黄 #f2b233）。
・点の位置は x=sin(2π f a t)、y=sin(2π f b t＋ずれ)。ずれを少しずつ増やすと、平らな図形が立体のように回って見える。
・残光は2枚の層で作る。青い層 #7fb4ff は0.09秒で、黄色い層 #e9d24a は1.25秒で薄れる（毎回、薄い黒を重ねて減らす）。点が通った所だけ両方の層に線を足し、最後に「加算」で重ねる。速く動く時は1回ぶんの明るさを下げる。
・はじめの約2.5秒はゆっくり（1秒に0.5周）描き、青い点が走って黄色い尾を引くのを見せる。次に1秒7周まで上げ、1つの形に見せる。
・比は 2：3 → 1：1 → 1：2 → 3：4 → 3：5。変えるときは、つまみを少し行き過ぎるばねで回し、途中の半端な比もそのまま描く。形がほどけて、合った所でそろうのが見せ場。
・下に、比と速さを選ぶボタン。言葉は「点が走る」「形がほどける」「形がそろう」を、いまの比と速さから切り替える。スマホの幅では、画面を上、つまみを下に並べる。`,
  code:`for (let i = 0; i < n; i++) {                        // 1コマの間を細かく刻む
  pa += TAU * f * a * dt / n;
  pb += TAU * f * b * dt / n + drift;                 // ずれが増えると、形が回って見える
  const x = Math.sin(pa) * R, y = -Math.sin(pb) * R;
  addLine(yellow, last, [x, y]); addLine(blue, last, [x, y]); last = [x, y];
}
fade(blue, 1 - Math.exp(-dt / .09));                  // 青はすぐ消える
fade(yellow, 1 - Math.exp(-dt / 1.25));               // 黄は残る
ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(yellow, 0, 0); ctx.drawImage(blue, 0, 0);` });

