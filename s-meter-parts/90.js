/* ---------- 9. 振動片の周波数計（平らなポスター） ---------- それぞれの片を、共振する振り子として計算する */
items.push({ grp:2, name:'振動片の周波数計：合った1枚だけが、大きくゆれる', en:'Vibrating-Reed Frequency Meter', h:500, wide:true, tags:['2D', '共振', '並び', 'ポスター'],
  desc:'長さと重さを少しずつ変えた21枚の金属の片が、同じ電磁石に引かれています。電気の周波数と自分の速さが合った片だけが大きくゆれ、白い先が<b>細長くのびて見えます</b>。周波数が変わると、山が横へ移ります。前の片はすぐには止まらず、ゆれが重なって山がくずれてから、次の片が育ちます。赤い線は、目に見えないほど速いゆれをゆっくり直した形です。山より右の片は先に、左の片はあとから動き、<b>山から離れるほど、左と右が逆向き</b>に近づきます。針を使わず「反応した所」を見せる、並びの表示の手本です。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, N = 21, F0 = 55, mus = '#e8ab2e', teal = '#0f3b40', cream = '#fbf0d6', red = '#d43f26', pad = nar ? 13 : 42, dx = (w - pad * 2) / (N - 1 + .9), X = (i) => pad + dx * (i + .45), by = nar ? 118 : 102, bh = nar ? 214 : h * .5, my = by + bh * .5, amp = bh * .4, tw = dx * (nar ? .66 : .56), th = nar ? 9 : 13, zt = 7.2;
    // それぞれの片：複素数の振れ幅 z。half＝減りの速さ（1/秒）
    const half = 1.75, zr = new Float64Array(N), zi = new Float64Array(N); let f = 60, tm = 0, slow = 0, best = 10, still = 1, last = 60;
    const auto = (t) => track([[0, 60], [2, 60], [2.5, 58.5], [5.4, 58.5], [8.4, 62], [10.4, 62], [10.9, 60], [14, 60]], mod(t, 14), ease.inOutSine);
    const step = (dt) => { for (let i = 0; i < N; i++){ const d = TAU * (F0 + i * .5 - f), e = Math.exp(-half * dt), c = Math.cos(d * dt), s = Math.sin(d * dt), D = half * half + d * d, sr = half * half / D, si = half * d / D, a = zr[i] - sr, b = zi[i] - si; zr[i] = sr + e * (a * c - b * s); zi[i] = si + e * (a * s + b * c); } };
    for (let i = 0; i < 300; i++) step(1 / 60);
    S.sim = (dt, t) => { tm = t; f = st && st.m === 1 ? damp(f, st.f, 9, dt) : auto(t); step(dt); slow += dt * TAU * .55; let k = 0; for (let i = 1; i < N; i++) if (Math.hypot(zr[i], zi[i]) > Math.hypot(zr[k], zi[k])) k = i; best = k; still = Math.abs(f - last) < .0008 ? still + dt : 0; last = f; };
    const bg = sprite(w, h, dpr, (c) => { c.fillStyle = mus; c.fillRect(0, 0, w, h); c.fillStyle = '#dc9a1f'; c.beginPath(); c.arc(w * (nar ? .82 : .8), by, nar ? 92 : 150, 0, TAU); c.fill(); c.fillStyle = teal; c.fillRect(0, by, w, bh); c.fillStyle = cream; c.fillRect(0, by + bh, w, h - by - bh); c.fillStyle = 'rgba(251,240,214,.09)'; for (let i = 0; i < N; i++) c.fillRect(X(i) - tw / 2, my - amp - th / 2, tw, amp * 2 + th); c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < N; i++){ const F = F0 + i * .5, T = F % 1 === 0; c.fillStyle = teal; c.fillRect(X(i) - (T ? 1.5 : .75), by + bh, T ? 3 : 1.5, T ? 11 : 6); if (nar ? F % 5 === 0 : T){ c.font = `800 ${nar ? 14 : 16}px ${FONT}`; c.fillText(F, X(i), by + bh + 24); } } });
    let sl = null, shown = ''; const sync = () => { if (!st || st.m === 1) return; const v = f.toFixed(1); if (v === shown) return; shown = v; sl = sl || el.querySelector('.mx-sl'); if (sl){ st.f = +v; sl.children[1].value = v; sl.children[2].textContent = v + ' Hz'; } };      // 自動の間は、つまみも今の値に合わせる
    S.frame = (dt, t) => { sync(); g.drawImage(bg, 0, 0, w, h);
      // 白い先：1回のゆれを60回重ねて描く。両はしで止まるので、はしが濃くなる
      g.fillStyle = cream; for (let i = 0; i < N; i++){ const a = Math.hypot(zr[i], zi[i]) * amp, x = X(i) - tw / 2; if (a < 1.2){ g.fillRect(x, my - th / 2, tw, th); continue; } const n = 60; const m = lerp(1, .52, clamp(a / amp)), n2 = Math.max(1, th * n / (PI * a)); g.globalAlpha = 1 - (1 - Math.min(.98, m)) ** (1 / n2); for (let k = 0; k < n; k++){ const y = my + a * Math.cos((k + .5) / n * PI); g.fillRect(x, y - th / 2, tw, th); } } g.globalAlpha = 1;
      // 今の位相を、ゆっくり直した線
      const c = Math.cos(slow), s = Math.sin(slow), Y = (i) => my + (zr[i] * c - zi[i] * s) * amp; g.strokeStyle = red; g.lineWidth = nar ? 2.4 : 3.4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < N; i++) g.lineTo(X(i), Y(i)); g.stroke(); g.fillStyle = red; g.beginPath(); for (let i = 0; i < N; i++){ g.moveTo(X(i) + (nar ? 3.4 : 5.4), Y(i)); g.arc(X(i), Y(i), nar ? 3.4 : 5.4, 0, TAU); } g.fill();
      // 今の周波数の印
      const px = X((f - F0) / .5); g.fillStyle = red; g.beginPath(); g.moveTo(px, by + bh - 1); g.lineTo(px - 9, by + bh + 15); g.lineTo(px + 9, by + bh + 15); g.closePath(); g.fill();
      const A = Math.hypot(zr[best], zi[best]), F = F0 + best * .5; g.fillStyle = teal; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `900 ${nar ? 52 : 66}px ${FONT}`; const x0 = nar ? 13 : 40; g.fillText(f.toFixed(1), x0, nar ? 62 : 74); const m = g.measureText(f.toFixed(1)).width; g.font = `800 ${nar ? 18 : 22}px ${FONT}`; g.fillText('Hz', x0 + m + 8, nar ? 62 : 74); const say = still < .25 ? '周波数が変わり、山が移る' : A > .82 ? `${F.toFixed(1)}Hz の片だけが、大きくゆれる` : '次の片が、だんだん育つ'; fitF(g, say, nar ? 15 : 18, nar ? w - 24 : w, 800); g.fillText(say, nar ? x0 : x0 + m + 74, nar ? 96 : 72);
      // 横から見た1枚：電磁石に引かれる片
      const qy = by + bh + (nar ? 100 : (h - by - bh) * .56), qx = nar ? 18 : w * .1, L = nar ? w * .6 : w * .4, k = nar ? 24 : 27; g.fillStyle = teal; g.fillRect(qx - 6, qy - 22, 26, 44); const bl = (v, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'butt'; g.beginPath(); for (let i = 0; i <= 18; i++){ const u = i / 18; g.lineTo(qx + 18 + u * L, qy + v * k * u * u * (3 - u) / 2); } g.stroke(); const ye = qy + v * k; g.fillStyle = col === red ? red : teal; g.fillRect(qx + 18 + L - 3, ye - 8, 9, 16); };
      g.globalAlpha = .1; for (let j = 0; j < 16; j++) bl(A * Math.cos((j + .5) / 16 * PI), 5, teal); g.globalAlpha = 1; bl((zr[best] * c - zi[best] * s), 4, red); const mg = clamp(.5 + .5 * c), mx = qx + 18 + L * .36, myy = qy + (nar ? 24 : 26); g.fillStyle = teal; g.fillRect(mx - 26, myy, 52, 12); g.fillStyle = red; g.globalAlpha = .25 + .75 * mg; g.fillRect(mx - 18, myy + 2.5, 36, 7); g.globalAlpha = 1;
      g.fillStyle = teal; g.font = `700 ${nar ? 13 : 15}px ${FONT}`; const lx = nar ? 14 : qx + L + 74; if (nar){ const q = '横から見た1枚（赤はゆっくり）'; fitF(g, q, 13, w - 26, 700); g.fillText(q, lx, by + bh + 58); } else { g.fillText('いちばんゆれている片を、横から見た形', lx, qy - 8); g.fillText('赤：速いゆれを、ゆっくり直した形', lx, qy + 18); } };
  }, { cls:'mx-s-meter-reed', still:1, label:'21枚の振動片の白い先が横に並び、周波数に合った1枚が細長くのびる。周波数が変わると、のびる場所が横へ移る' }); st = MX.panel(el, [['m', '周波数', ['自動', '自分で']], ['f', '自分で決める', 55, 65, .1, 60, (v) => (+v).toFixed(1) + ' Hz']], (v, k) => { if (k === 'f' && v.m !== 1) el.querySelectorAll('.mx-seg button')[1].click(); }); return stop; },
  recipe:[['片', '55〜65Hz を0.5Hzずつ、21枚'], ['ゆれの育ち方', '減りの速さ 1.75（1秒で約6分の1）。0.5Hzずれた片は、約半分の大きさ'], ['周波数', '60 → 58.5 → 62 → 60Hz を14秒で'], ['白い先のぶれ', '1回のゆれを60回重ねる。まん中の濃さが約半分になるように、1回の濃さを決める'], ['色', 'からし #e8ab2e・深緑 #0f3b40・クリーム #fbf0d6・赤 #d43f26']],
  reduce:'60Hzの片が、いちばん大きくゆれている1枚で止めます。',
  prompt:`金属の片が並んだ「振動片の周波数計」を、1960年代の工業ポスターのような平らな色面で、Canvas 2D で作ってください。グラデーションも光も使わない。
・色は、からし #e8ab2e の地、深緑 #0f3b40 の横長の帯、クリーム #fbf0d6、赤 #d43f26。左上に大きな数字で今の周波数「60.0 Hz」。
・帯の中に、クリーム色の四角い先を21枚並べる（55〜65Hz、0.5Hzずつ）。下に目もりと、今の周波数を指す赤い三角。
・それぞれの片は、自分の周波数を持つ共振として計算する。振れ幅を複素数 z で持ち、「減りの速さ1.75／秒」と「自分の周波数と今の周波数の差」で、落ち着く値へ回りながら近づける。周波数が合った片は1、0.5Hzずれた片は約半分、遠い片はほぼ0。
・速いゆれは、1回分を60の位置に分け、同じ四角をうすく重ねて描く（まん中の濃さが約半分になる濃さで）。上下のはしほど濃く残り、細長くのびて見える。点滅はさせない。
・見せ場：周波数が 60→58.5 と急に変わると、前の片のゆれが残ったまま、うなって弱まり、新しい片が育つ。次に 58.5→62 とゆっくり動かし、山を横へ流す。
・赤い点と線で、21枚の今の位置を約1.8秒で1往復のゆっくりしたゆれに直して重ねる。山より右の片は先に、左の片はあとから動き、離れるほど逆向きに近づく。
・下に、いちばんゆれている片を横から見た図（根元で留めた板、電磁石）。周波数を自分で決めるつまみを付け、自動の間も今の値に合わせて動かす。スマホの幅でも21枚を全部並べる。`,
  code:`// 片ごとの振れ幅 z（複素数）。ずれ d が 0 の片だけが 1 まで育つ
const d = TAU * (reedHz - mainsHz), D = half * half + d * d;
const goal = { re: half * half / D, im: half * d / D };       // 落ち着く値
z = goal + (z - goal) * exp(-half * dt) * rotate(d * dt);      // 回りながら近づく → うなる
for (let k = 0; k < 60; k++)                                   // 速いゆれは、重ねて描く
  rect(x, y + abs(z) * height * Math.cos((k + .5) / 60 * Math.PI), thin);` });

