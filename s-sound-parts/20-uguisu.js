
/* ---------- 2. うぐいすの声を筆で書く（2D・墨） ---------- 縦＝音の高さ、横＝時間。筆の位置・太さ・かすれを、声の高さと強さから決める */
items.push({ name:'うぐいすの声を、筆が書く', en:'Birdsong as Brushwork', h:440, wide:true, tags:['2D', '墨と和紙', '鳥の声', 'ためて放す'],
  desc:'「ホーホケキョ」の<b>音の高さを、筆の上下</b>にしました。「ホー」は高さの変わらない長い口笛なので、まっすぐな横線。ため切ったところで「ホケキョ」が一気に跳ね上がり、折れて、はらいになります。線の太さは声の強さです。次の歌では「ホ・ホ・ホ」と短く切るので、点が並びます。静かな場面の背景、和の店や旅の紹介、音声の波形の代わりに使えます。',
  init:(el) => { let A; const off = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, SW = nar ? 430 : 1080, X0 = nar ? w * .62 : w * .66, yOf = (f) => lerp(h * .9, h * (nar ? .27 : .3), Math.log(f / 650) / Math.log(5600 / 650)), U = nar ? .62 : 1;
    // 声：[秒, 高さHz, 強さ0〜1]。強さ0で筆が紙から離れる。本物の歌の形（変わらない部分→折れ曲がる部分）をもとにした自作
    const H = { d:9.2, k:[[.3, 1500, 0], [.4, 1500, .5], [.62, 1500, .36], [1.4, 1500, .42], [2.6, 1505, .74], [3.3, 1500, 1], [3.5, 1500, .5], [3.6, 1500, 0], [4.0, 2250, 0], [4.08, 2250, .7], [4.36, 3000, .9], [4.55, 2700, .35], [4.62, 2700, 0], [4.78, 3500, 0], [4.84, 3500, .8], [5.05, 5000, 1], [5.28, 2300, .85], [5.42, 1750, .3], [5.48, 1700, 0], [5.6, 2900, 0], [5.68, 2900, .8], [5.9, 4100, 1], [6.25, 1500, .9], [6.7, 800, .45], [7.0, 730, 0]], w:[[1.9, 'ホー', 1500, 1], [4.2, 'ホ', 2250, 1], [5.06, 'ケ', 5000, -1], [6.1, 'キョ', 3500, -1.4]] };
    const Lo = { d:8.4, k:[[.3, 1050, 0], [.38, 1050, .5], [.72, 1050, .7], [.8, 1050, 0], [1.1, 1050, 0], [1.18, 1050, .6], [1.52, 1050, .8], [1.6, 1050, 0], [1.9, 1050, 0], [1.98, 1050, .7], [2.32, 1050, .9], [2.4, 1050, 0], [2.7, 1050, 0], [2.78, 1050, .8], [3.12, 1050, 1], [3.2, 1050, 0], [3.7, 1700, 0], [3.78, 1700, .7], [4.05, 2300, .9], [4.24, 1900, .4], [4.3, 1900, 0], [4.42, 2700, 0], [4.48, 2700, .8], [4.68, 3700, 1], [4.92, 1900, .8], [5.05, 1450, .3], [5.1, 1420, 0], [5.24, 2300, 0], [5.32, 2300, .8], [5.54, 3200, 1], [5.88, 1250, .9], [6.3, 780, .45], [6.6, 720, 0]], w:[[.55, 'ホ', 1050, 1], [1.35, 'ホ', 1050, 1], [2.15, 'ホ', 1050, 1], [2.95, 'ホ', 1050, 1], [3.95, 'ホ', 2300, -1], [4.7, 'ケ', 3700, -1], [5.75, 'キョ', 2900, -1.4]] };
    const songs = [H, Lo], at = (q, t) => { const k = q.k; if (t <= k[0][0]) return [k[0][1], 0]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]){ const a = k[i - 1], b = k[i], u = (t - a[0]) / (b[0] - a[0]), e = b[2] === 0 && a[2] === 0 ? ease.inOutCubic(u) : lerp(u, ease.inOutSine(u), .75); return [a[1] * Math.pow(b[1] / a[1], e), lerp(a[2], b[2], u)]; } return [k[k.length - 1][1], 0]; };
    // 横の進み：歌のあいだ一定の速さ。紙が左へ流れ、筆は同じあたりで書く
    const VX = SW / 9.2;
    const paper = sprite(w, h, dpr, (c) => { c.fillStyle = '#efe5cf'; c.fillRect(0, 0, w, h); const R = rng(8); for (let i = 0; i < w * h / 260; i++){ const x = R() * w, y = R() * h, a = R() * TAU, l = 6 + R() * 22; c.strokeStyle = R() < .6 ? `rgba(255,252,240,${.12 + R() * .3})` : `rgba(140,112,66,${.05 + R() * .12})`; c.lineWidth = .4 + R() * .8; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + R() * 6 - 3, y + Math.sin(a) * l * .5 + R() * 6 - 3, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } });
    const edge = sprite(w, h, 1, (c) => { const q = c.createLinearGradient(0, 0, nar ? 80 : 130, 0); q.addColorStop(0, 'rgba(239,229,207,1)'); q.addColorStop(.6, 'rgba(239,229,207,.94)'); q.addColorStop(1, 'rgba(239,229,207,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); });
    // 高さの目安の線（1・2・4kHz）
    const guide = [1000, 2000, 4000];
    // 墨：1曲ごとに1枚の透明な紙に書きためる
    const mk = () => { const c = document.createElement('canvas'), W = SW * 1.02; c.width = Math.ceil(W * dpr); c.height = Math.ceil(h * dpr); const q = c.getContext('2d'); q.scale(dpr, dpr); return { c, q, W, i:-1 }; }, sheets = [mk(), mk(), mk()];
    const NB = nar ? 30 : 46, R0 = rng(21), bri = [...Array(NB)].map((_, i) => ({ o:(i + .5) / NB * 2 - 1 + (R0() - .5) * .05, ink:.35 + R0() * .75, w:.6 + R0() * .9, s:R0() * 100 }));
    let n = 0, ts = 0, bx = 0, by = h * .5, vx = 0, vy = 0, last = null, press = 0, lift = 1, load = 1, F = 1500, P = 0, moved = 0, tilt = 0;
    const put = (sh, a, b, sp) => { const q = sh.q, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1e-6, wa = a.w, wb = b.w; q.lineCap = 'round';
      // にじみ：うすい太い線を先に
      sh.bl = (sh.bl || 0) + l; if (sh.bl > wb * .3){ sh.bl = 0; q.fillStyle = 'rgba(60,52,48,.05)'; q.beginPath(); q.arc(b.x, b.y, wb * .5 + 5 * U, 0, TAU); q.fill(); q.beginPath(); q.arc(b.x, b.y, wb * .5 + 2 * U, 0, TAU); q.fill(); }
      const dry = clamp((sp - 150 * U) / (700 * U)) * .62 + (1 - load) * .75; // 速いほど・墨が減るほど、かすれる
      q.strokeStyle = `rgba(20,17,18,${.75 * clamp(1 - dry * 1.9)})`; q.lineWidth = wb * .8; q.beginPath(); q.moveTo(a.x, a.y); q.lineTo(b.x, b.y); q.stroke();
      for (const z of bri){ const ink = z.ink - dry * (.55 + .5 * noise(z.s, sh.len * .011 / U) + .25 * noise(z.s * 3, sh.len * .05 / U)) ; if (ink < .06) continue; const c = Math.sqrt(1 - z.o * z.o * .82); q.strokeStyle = `rgba(20,17,18,${clamp(.25 + ink * .8)})`; q.lineWidth = Math.max(.5, wb / NB * 1.75 * z.w * c); const [ax, ay] = [a.nx, a.ny], [cx, cy] = [b.nx, b.ny]; q.beginPath(); q.moveTo(a.x + ax * z.o * wa * .5, a.y + ay * z.o * wa * .5); q.lineTo(b.x + cx * z.o * wb * .5, b.y + cy * z.o * wb * .5); q.stroke(); }
      sh.len = (sh.len || 0) + l; };
    const step = (dt) => { ts += dt; let q = songs[n % 2]; if (ts >= q.d){ ts -= q.d; n++; q = songs[n % 2]; last = null; load = 1; } const sh = sheets[n % 3]; if (sh.i !== n){ sh.i = n; sh.len = 0; sh.q.clearRect(0, 0, sh.W, h); } const [f, p] = at(q, ts); F = f; P = p; const x = ts * VX + 8, y = yOf(f), pw = p * (nar ? 23 : 44) + (p > 0 ? 1.2 : 0); vx = VX; const oy = by; by = y; vy = lerp(vy, (y - oy) / dt, .35); bx = x; press = damp(press, p, 30, dt); lift = damp(lift, p > 0 ? 0 : 1, 14, dt); moved = Math.hypot(VX, vy);
      if (p > 0){ load = Math.max(.2, load - dt * .2); const a = Math.atan2(vy, VX * 1.0), want = a * .62 + PI / 2 + .25, t = (last && last.a != null) ? lerp(last.a, want, .3) : want, b = { x, y, w:pw, nx:Math.cos(t), ny:Math.sin(t), a:t }; if (last) put(sh, last, b, moved); else { sh.q.fillStyle = 'rgba(20,17,18,.9)'; } last = b; } else { last = null; load = Math.min(1, load + dt * .5); } };
    n = 1; for (let i = 0; i < Lo.d * 120 && n < 2; i++) step(1 / 120); ts = 0; for (let i = 0; i < 180; i++) step(1 / 120); const ON = songs.map(q => { let u = 0; while (at(q, u)[1] <= 0 && u < 3) u += .01; return u; });   // 1枚目から、前の歌の跡がある
    S.sim = (dt) => { step(dt / 2); step(dt / 2); };
    const say = caption(S.box, ''), wash = '#b4402a';
    const songX = (k) => { let x = 0; if (k < n) for (let i = k; i < n; i++) x -= songs[i % 2].d * VX; return x; };
    S.frame = (dt, t) => { g.drawImage(paper, 0, 0, w, h);
      const cam = X0 - ts * VX; g.textBaseline = 'middle';
      for (const f of guide){ const y = Math.round(yOf(f)) + .5; g.strokeStyle = 'rgba(180,64,42,.32)'; g.lineWidth = 1; g.beginPath(); g.moveTo(nar ? 62 : 84, y); g.lineTo(w, y); g.stroke(); }
      for (let k = Math.max(0, n - 2); k <= n; k++){ const sh = sheets[k % 3]; if (sh.i !== k) continue; const x = cam + songX(k); if (x + sh.W < 0) continue; g.drawImage(sh.c, x, 0, sh.W, h); const q = songs[k % 2]; g.fillStyle = '#8c2f1d'; g.textAlign = 'center'; for (const [tm, s, f, d] of q.w){ const a = k < n ? 1 : sm(tm, tm + .35, ts); if (a <= 0) continue; g.globalAlpha = a; g.font = `900 ${nar ? 15 : 19}px "Hiragino Mincho ProN", "Yu Mincho", serif`; const yy = yOf(f) + d * (nar ? 26 : 38); g.fillText(s, x + tm * VX + 8, yy); } g.globalAlpha = 1; }
      g.drawImage(edge, 0, 0, w, h); g.font = `700 12px ${FONT}`; g.textAlign = 'left'; g.fillStyle = '#8c2f1d'; for (const f of guide) g.fillText(f / 1000 + 'kHz', nar ? 14 : 24, yOf(f));
      brush(cam + bx, by); say(ts < ON[n % 2] + .25 ? '次の歌の前に、間を置く<small>縦は音の高さ、太さは声の強さ</small>' : P > 0 && F > 1560 ? '「ホケキョ」：高さが一気に折れる<small>縦は音の高さ、太さは声の強さ</small>' : ts < 3.75 && n % 2 === 0 ? '「ホー」：高さが変わらない口笛<small>縦は音の高さ、太さは声の強さ</small>' : n % 2 && ts < 3.3 ? '「ホ・ホ・ホ」：同じ高さで短く切る<small>縦は音の高さ、太さは声の強さ</small>' : P > 0 || ts < 6.6 ? '「ホケキョ」：高さが一気に折れる<small>縦は音の高さ、太さは声の強さ</small>' : '次の歌の前に、間を置く<small>縦は音の高さ、太さは声の強さ</small>'); if (A) A.tick(); };
    // 筆：竹の軸は少し遅れて傾く。穂は、押すほど太く、動く向きと反対へしなる
    let ax = 0, ay = 0; const shade = sprite(120, 36, 1, (c) => { c.scale(1, .3); const q = c.createRadialGradient(60, 60, 0, 60, 60, 60); q.addColorStop(0, 'rgba(66,50,28,.6)'); q.addColorStop(.5, 'rgba(66,50,28,.28)'); q.addColorStop(1, 'rgba(66,50,28,0)'); c.fillStyle = q; c.fillRect(0, 0, 120, 120); });
    const brush = (x, y) => { const e = nar ? .62 : 1, up = lift * 26 * e, lx = clamp(-vx / 260 - .1, -.6, 0), ly = clamp(-vy / 900, -.5, .5); ax = lerp(ax, lx, .2); ay = lerp(ay, ly, .2); const tx = x + 2, ty = y - up, hx = tx + (46 + ax * -10 ) * e, hy = ty - (86 - ay * 40 - press * 16) * e, dx = hx - tx, dy = hy - ty, ang = Math.atan2(-90, 50 - ay * 40);
      // 影
      { const q = 1 + up / 30, sw = 46 * e * q; g.save(); g.globalAlpha = .5 / q; g.translate(tx + 30 * e + up * .7, ty + 8 * e + up * .9); g.rotate(-.42); g.drawImage(shade, -sw, -sw * .3, sw * 2, sw * .6); g.restore(); }
      const ux = Math.cos(ang), uy = Math.sin(ang), px = -uy, py = ux, W = (15 + press * 7) * e;
      // 穂
      g.fillStyle = '#17130f'; g.beginPath(); g.moveTo(hx + px * 11 * e, hy + py * 11 * e); g.bezierCurveTo(hx + px * W * 1.2 - ux * 34 * e, hy + py * W * 1.2 - uy * 34 * e, tx + px * W * .7 + ux * 16 * e, ty + py * W * .7 + uy * 16 * e, tx - press * 9 * e, ty + 1); g.bezierCurveTo(tx - px * W * .7 + ux * 18 * e, ty - py * W * .7 + uy * 18 * e, hx - px * W * 1.2 - ux * 34 * e, hy - py * W * 1.2 - uy * 34 * e, hx - px * 11 * e, hy - py * 11 * e); g.fill();
      g.strokeStyle = 'rgba(150,132,110,.5)'; g.lineWidth = 1; for (let i = -2; i <= 2; i++){ g.beginPath(); g.moveTo(hx + px * i * 4 * e, hy + py * i * 4 * e); g.quadraticCurveTo(hx + px * i * 6 * e - ux * 36 * e, hy + py * i * 6 * e - uy * 36 * e, tx + ux * 24 * e + px * i * 3 * e, ty + uy * 24 * e + py * i * 3 * e); g.stroke(); }
      // 軸
      const L = 330 * e, r = 11.5 * e, gr = g.createLinearGradient(hx + px * r, hy + py * r, hx - px * r, hy - py * r); gr.addColorStop(0, '#7d5a28'); gr.addColorStop(.4, '#d9b66c'); gr.addColorStop(.62, '#f0d798'); gr.addColorStop(1, '#8c6630'); g.strokeStyle = gr; g.lineCap = 'butt'; g.lineWidth = r * 2; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + ux * L, hy + uy * L); g.stroke(); g.strokeStyle = '#33251a'; g.lineWidth = r * 2 + 2; g.beginPath(); g.moveTo(hx - ux * 2, hy - uy * 2); g.lineTo(hx + ux * 15 * e, hy + uy * 15 * e); g.stroke(); g.strokeStyle = 'rgba(92,62,24,.75)'; g.lineWidth = 2; for (const q of [110, 240]){ g.beginPath(); g.moveTo(hx + ux * q * e + px * r, hy + uy * q * e + py * r); g.lineTo(hx + ux * q * e - px * r, hy + uy * q * e - py * r); g.stroke(); } };
    el._S = { now:() => [F, P] };
  }, { still:5.08, bg:'#efe5cf', label:'和紙の上で、筆がうぐいすの声の高さをなぞる。まっすぐな線のあと、鋭く跳ね上がって折れる墨の跡', cls:'mx-s-sound-ug' });
    A = sound(el, (ac, out) => { const a = osc(ac, 'sine', 1500, out), b = osc(ac, 'sine', 3000, out); return (t) => { const [f, p] = el._S.now(); to(a.o.frequency, f, t, .012); to(b.o.frequency, f * 2, t, .012); to(a.g.gain, p * .8, t, .02); to(b.g.gain, p * .05, t, .02); }; }, { vol:.07 });
    return () => { A.end(); off(); delete el._S; }; },
  recipe:[['縦の位置', '音の高さ（650Hz〜5.6kHz）を対数で。1オクターブがどこでも同じ高さになる'], ['ホー', '1.5kHzのまま約3.2秒。強さは 0.4 → 1.0 へふくらむ（本物はもっと短い。見えるように引きのばした）'], ['ホケキョ', '2.25→3.0kHz、3.5→5.0→1.75kHz、2.9→4.1→0.73kHz の3画。1画0.6〜1.4秒、画の間は0.1〜0.2秒'], ['線の太さ', '声の強さ×44px。速く動くほど、墨が減るほど、46本の穂先が1本ずつかすれる'], ['紙の流れ', '1秒に約117px。歌と歌の間に2〜3秒の間を置く'], ['色', '和紙 #efe5cf・墨 #141112・朱 #8c2f1d']],
  reduce:'「ホケキョ」のはらいを書き終えるところの1枚で止めます。',
  prompt:`うぐいすの「ホーホケキョ」を、筆が和紙に書いていく動きを、Canvas 2D で作ってください。縦が音の高さ、横が時間、線の太さが声の強さです。
・舞台：生成りの和紙 #efe5cf に細い繊維。1・2・4kHz の高さに、うすい朱色の横線と数字を置く。紙は左へゆっくり流れ（1秒に約117px）、筆は画面の右寄り（横66%）で書き続ける。前に書いた歌は左へ流れて消える。
・声の表：[秒, 高さHz, 強さ] で持つ。「ホー」は 1.5kHz のまま3秒、強さ 0.4→1.0。0.4秒の間をあけ、「ホ」2.25→3.0→2.7kHz、「ケ」3.5→5.0→1.75kHz、「キョ」2.9→4.1→1.5→0.73kHz を、それぞれ0.6〜1.4秒で一気に。高さは対数で縦の位置にする。強さ0の間は、筆が紙から離れて次の書き出しへ動く。
・2つ目の歌は「ホ・ホ・ホ・ホ」と1kHzで4回短く切ってから「ホケキョ」。2つを交互に書く。
・筆の線：穂先46本を、進む向きと直角に並べて1本ずつ引く。穂先ごとに墨の量を変え、速く動く所と墨が減った所ほど、細い筋の間から紙が見える（かすれ）。ふちに、ごくうすいにじみ。色は墨 #141112。
・筆：竹の軸と黒い穂を、右上へ傾けて描く。押すと穂がふくらみ、上下に動くと軸が少し遅れて傾く。紙から離れると、影も離れる。
・筆が通った後に、小さな朱色の明朝体で「ホー」「ホ」「ケ」「キョ」を添える。
・「音を鳴らす」ボタンを押した時だけ、同じ高さと強さの澄んだ音（正弦波）を小さく鳴らす。もう一度押すと止める。`,
  code:`// 声の表 [秒, 高さHz, 強さ] から、筆の位置と太さを出す
const y = lerp(bottom, top, Math.log(f / 650) / Math.log(5600 / 650));  // 高さは対数
const width = 44 * power;
const speed = Math.hypot(vx, vy);
const dry = clamp((speed - 150) / 700) * .62 + (1 - inkLeft) * .75;     // 速いほど、かすれる
for (const b of bristles){                                             // 穂先を1本ずつ
  const ink = b.ink - dry * (.55 + .5 * noise(b.seed, length * .011));
  if (ink < .06) continue;                                             // 墨が無い所は、紙が見える
  line(prev.x + prev.nx * b.off * prev.w / 2, prev.y + prev.ny * b.off * prev.w / 2,
       x + nx * b.off * width / 2, y + ny * b.off * width / 2, ink);
}` });
