/* ---------- 4. 潮の予測機（2D・製図） ---------- 糸の長さは変わらない。滑車が取った分だけ、ペンが上がる */
items.push({ name:'潮の予測機：5つの輪を、1本の糸が足す', en:'Tide-Predicting Machine', h:440, wide:true, tags:['2D', '製図', '足し算', '潮'],
  desc:'コンピューターの前の時代に、潮の満ち引きを何年も先まで計算した機械です。月や太陽の働きを5つの輪に分け、<b>1本の赤い糸が全部の滑車を上下にぬっています</b>。どれかの滑車が動くと、その分だけ糸の端のペンが動くので、足し算が形になって出てきます。月と太陽の輪がそろうと波は高く（大潮）、ずれると低く（小潮）なります。「小さな動きがいくつも重なって1本の線になる」しくみは、内わけと合計を同時に見せる図に使えます。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, ink = '#1b2a45', red = '#cf2a1b', sea = '#2c6fa3';
    // サンフランシスコの潮の成分（NOAA）：振幅 m、位相 度、速さ 度/時
    const C = [{ a:.576, p:208.2, s:28.984104, n:['月', '1日2回'] }, { a:.370, p:225.4, s:15.041069, n:['月と太陽', '1日1回'] }, { a:.137, p:216.2, s:30, n:['太陽', '1日2回'] }, { a:.230, p:208.4, s:13.943035, n:['月', '1日1回'] }, { a:.122, p:183.2, s:28.43973, n:['月の遠近', '1日2回'] }];      // 左から。0・2・4 が下の段、1・3 が上の段
    const rp = nar ? Math.min(23, (w - 78) / 10) : 32, x0 = nar ? 18 : 40, sc = nar ? rp * 1.39 : 42, WR = nar ? rp * 1.17 : 38, Y = nar ? { t:92, T:172, B:232, b:312, th:58 } : { t:62, T:h * .385, B:h * .615, b:h - 52, th:14 }, xs = C.map((_, i) => x0 + rp * (1 + 2 * i)), xe = x0 + rp * 10, ri = nar ? 8 : 12;
    const P = nar ? { x:12, y:366, w:w - 34, h:h - 366 - 12 } : { x:xe + 74, y:84, w:w - xe - 74 - 46, h:h - 84 - 30 }, px = nar ? w - 22 : P.x + P.w - 10, pc = P.y + P.h * (nar ? .44 : .47), DAY = 2, PD = nar ? 32 : 46;      // 1日＝2秒、紙は1日 46px
    const amp = C.map(() => 1), hrs = (t) => (t + 5) / DAY * 24, val = (i, H) => C[i].a * amp[i] * Math.cos((C[i].s * H - C[i].p) * RAD), sum = (H) => C.reduce((s, _, i) => s + val(i, H), 0);
    const base = sprite(w, h, dpr, (c) => { c.fillStyle = '#f5efdc'; c.fillRect(0, 0, w, h); for (const [k, col] of [[6, 'rgba(112,158,122,.22)'], [30, 'rgba(92,140,106,.42)']]){ c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); for (let x = .5; x < w; x += k){ c.moveTo(x, 0); c.lineTo(x, h); } for (let y = .5; y < h; y += k){ c.moveTo(0, y); c.lineTo(w, y); } c.stroke(); }
      // 枠の板と、軸受けの帯（断面は斜線）
      c.strokeStyle = ink; for (const y of [Y.t, Y.b]){ const H = nar ? 7 : 9; c.fillStyle = '#efe4c4'; c.fillRect(x0 - 10, y - H, xe - x0 + 20, H * 2); c.save(); c.beginPath(); c.rect(x0 - 10, y - H, xe - x0 + 20, H * 2); c.clip(); c.lineWidth = .8; c.beginPath(); for (let x = x0 - 40; x < xe + 20; x += 5){ c.moveTo(x, y + H); c.lineTo(x + H * 2, y - H); } c.stroke(); c.restore(); c.lineWidth = 1.8; c.strokeRect(x0 - 10, y - H, xe - x0 + 20, H * 2); }
      c.lineWidth = 1.8; for (const x of [x0 - 10, xe + 10]){ c.beginPath(); c.moveTo(x, Y.t); c.lineTo(x, Y.b); c.stroke(); } });
    const wheel = sprite(WR * 2 + 8, WR * 2 + 8, dpr, (c) => { c.translate(WR + 4, WR + 4); c.fillStyle = '#e6c67c'; c.strokeStyle = ink; c.lineWidth = 1.8; const N = 36; c.beginPath(); for (let i = 0; i < N * 4; i++){ const a = i / N / 4 * TAU, r = i % 4 < 2 ? WR : WR - 3.4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#f8f1de'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, WR - 8, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#e6c67c'; c.beginPath(); c.roundRect(-5.5, -(WR - 9), 11, (WR - 9) * 2, 5); c.fill(); c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(0, 0, 2.6, 0, TAU); c.fill(); });
    const PR = rp + 3, pw0 = sprite(PR * 2, PR * 2, dpr, (c) => { c.translate(PR, PR); wheel0(c, 0, 0, 0); }), pul = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(pw0, -PR, -PR, PR * 2, PR * 2); g.restore(); };
    function wheel0(g, x, y, a){ g.fillStyle = '#fbf7ea'; g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.arc(x, y, rp - 1.5, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 1; g.beginPath(); g.arc(x, y, rp - 6, 0, TAU); g.stroke(); g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 5; i++){ const b = a + i * TAU / 5; g.moveTo(x + Math.cos(b) * 5, y + Math.sin(b) * 5); g.lineTo(x + Math.cos(b) * (rp - 6), y + Math.sin(b) * (rp - 6)); } g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
    const idl = (x, y) => { g.fillStyle = '#e6c67c'; g.strokeStyle = ink; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, ri - 1, 0, TAU); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); };
    // 描いた線は、消さずに持っておく（成分を切りかえても、前に描いた所は変わらない）
    const hist = [], STEP = 1; let nextH = null; const add = (H) => { hist.push([H, sum(H)]); if (hist.length > 24 / STEP * 20) hist.shift(); };
    for (let H = hrs(0) - 24 * 16; H < hrs(0); H += STEP) add(H); nextH = hist[hist.length - 1][0] + STEP;
    S.sim = (dt, t) => { const m = st ? st.m : 0, to = [[1, 1, 1, 1, 1], [1, 0, 0, 0, 0], [1, 0, 1, 0, 0]][m]; for (let i = 0; i < 5; i++) amp[i] = damp(amp[i], to[i], 3.2, dt); const H = hrs(t); while (nextH <= H){ add(nextH); nextH += STEP; } };
    S.frame = (dt, t) => { const H = hrs(t), d = C.map((_, i) => val(i, H) * sc), tot = d.reduce((a, b) => a + b, 0), py = pc - 2 * tot; g.drawImage(base, 0, 0, w, h);
      // 紙と線
      g.save(); g.fillStyle = 'rgba(27,42,69,.16)'; g.fillRect(P.x + 4, P.y + 5, P.w, P.h); g.fillStyle = '#fffdf4'; g.fillRect(P.x, P.y, P.w, P.h); g.beginPath(); g.rect(P.x, P.y, P.w, P.h); g.clip(); const X = (q) => px - 6 - (H - q) / 24 * PD; g.lineWidth = 1; const x1 = P.x;
      g.font = `700 12px ${FONT}`; g.textBaseline = 'alphabetic'; g.textAlign = 'center'; for (let D = Math.floor((H - (px - x1) / PD * 24) / 24); D * 24 < H + 24; D++){ const x = X(D * 24); g.strokeStyle = 'rgba(27,42,69,.32)'; g.beginPath(); g.moveTo(x, P.y); g.lineTo(x, P.y + P.h); g.stroke(); }
      g.strokeStyle = 'rgba(27,42,69,.16)'; g.beginPath(); for (let k = -2; k <= 2; k++) if (k){ const y = pc - k * .5 * 2 * sc; g.moveTo(P.x, y); g.lineTo(P.x + P.w, y); } g.stroke(); g.strokeStyle = 'rgba(27,42,69,.5)'; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(P.x, pc); g.lineTo(P.x + P.w, pc); g.stroke(); g.setLineDash([]);
      const pts = []; for (let i = hist.length - 1; i >= 0; i--){ const x = X(hist[i][0]); pts.push([x, pc - 2 * sc * hist[i][1]]); if (x < x1 - 20) break; } pts.unshift([px - 6, py]);
      g.strokeStyle = 'rgba(44,111,163,.5)'; g.lineWidth = 1; g.beginPath(); { let j = 0; const s0 = 5, off = mod(H / 24 * PD, s0); for (let x = px - 6 - off; x > x1; x -= s0){ while (j < pts.length - 2 && pts[j + 1][0] > x) j++; const a = pts[j], b = pts[j + 1], y = lerp(a[1], b[1], inv(a[0], b[0], x) || 0), yy = a[0] === b[0] ? a[1] : a[1] + (b[1] - a[1]) * (a[0] - x) / (a[0] - b[0]); g.moveTo(x, yy + 3); g.lineTo(x, P.y + P.h - 22); } } g.stroke();
      g.strokeStyle = sea; g.lineWidth = nar ? 2.6 : 3.2; g.lineJoin = 'bevel'; g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke();
      g.fillStyle = 'rgba(255,253,244,.94)'; g.fillRect(P.x, P.y + P.h - 22, P.w, 22); for (let D = Math.floor((H - (px - x1) / PD * 24) / 24); D * 24 < H + 24; D++){ const x = X(D * 24); g.fillStyle = '#44536e'; g.fillText(`${mod(D + 9, 30) + 1}日`, x + PD / 2, P.y + P.h - 7); }
      // いちばん新しい満潮に印
      for (let i = hist.length - 2; i > 1; i--) if (hist[i][1] > hist[i - 1][1] && hist[i][1] >= hist[i + 1][1]){ const x = X(hist[i][0]), y = pc - 2 * sc * hist[i][1], hh = mod(hist[i][0], 24), al = inv(0, 1.5, H - hist[i][0] - .4); g.globalAlpha = al; g.strokeStyle = red; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, y - 20); g.stroke(); g.font = `800 13px ${FONT}`; g.textAlign = 'center'; const sy = `満潮 ${Math.floor(hh)}時`, tw = g.measureText(sy).width, tx = Math.min(x, px - 16 - tw / 2), ty = Math.max(P.y + 16, y - 25); g.fillStyle = 'rgba(255,253,244,.88)'; g.fillRect(tx - tw / 2 - 3, ty - 12, tw + 6, 16); g.fillStyle = '#8f1a10'; g.fillText(sy, tx, ty); g.globalAlpha = 1; break; }
      g.restore(); g.strokeStyle = ink; g.lineWidth = 1.8; g.strokeRect(P.x, P.y, P.w, P.h);
      // 名札（糸より先に描く）
      g.font = `700 12px ${FONT}`; C.forEach((c, i) => { const up = i % 2, x = xs[i] + rp * 2 - (nar && i === 3 ? 6 : 0), y = up ? Y.t : Y.b; if (nar && i === 4){ g.globalAlpha = .35 + .65 * amp[4]; g.textAlign = 'center'; g.fillStyle = ink; g.fillText('月の遠近　2回/日', xs[4] - 22, Y.b + 42); g.globalAlpha = 1; return; } const W = nar ? Math.min(38, rp * 2 - 6) : 50, yy = up ? y + (nar ? 28 : 30) : y - (nar ? 38 : 40); g.globalAlpha = .35 + .65 * amp[i]; g.textAlign = 'center'; g.fillStyle = 'rgba(245,239,220,.88)'; g.fillRect(x - W / 2, yy - 12, W, 30); g.fillStyle = ink; g.fillText(c.n[0], x, yy); g.fillText(nar ? c.n[1].slice(2) + '/日' : c.n[1], x, yy + 14); g.globalAlpha = 1; }); g.textAlign = 'left';
      // 輪・ヨーク・滑車
      C.forEach((c, i) => { const up = i % 2, x = xs[i], wy = up ? Y.t : Y.b, a = (c.s * H - c.p) * RAD, s = up ? -1 : 1, y = (up ? Y.T : Y.B) + s * d[i], pinY = wy + s * d[i], pinX = x + Math.sin(a) * c.a * amp[i] * sc, sz = WR * 2 + 8; g.globalAlpha = .4 + .6 * amp[i];
        g.save(); g.translate(x, wy); g.rotate(up ? a : -a); g.drawImage(wheel, -sz / 2, -sz / 2, sz, sz); g.restore();
        // 溝の付いた横木（ピンが横へすべり、上下の動きだけが伝わる）
        g.strokeStyle = ink; g.fillStyle = '#fbf7ea'; g.lineWidth = 1.8; g.beginPath(); g.rect(x - 2.5, Math.min(y, pinY), 5, Math.abs(pinY - y)); g.fill(); g.stroke(); const yw = nar ? WR - 3 : 34; g.beginPath(); g.roundRect(x - yw, pinY - 6, yw * 2, 12, 6); g.fill(); g.stroke(); g.lineWidth = 1; g.beginPath(); g.roundRect(x - yw + 4, pinY - 3.2, yw * 2 - 8, 6.4, 3); g.stroke(); g.fillStyle = red; g.beginPath(); g.arc(pinX, pinY, nar ? 4.4 : 5.2, 0, TAU); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.4; g.stroke(); g.globalAlpha = 1; });
      let u = 0; C.forEach((c, i) => { const up = i % 2, y = (up ? Y.T : Y.B) + (up ? -1 : 1) * d[i]; pul(xs[i], y, (up ? 1 : -1) * (2 * u + d[i]) / rp + i); u += d[i]; });
      // 赤い糸：上の固定点 → 下 → 上 → … → 端の滑車 → ペン
      const ys = C.map((_, i) => (i % 2 ? Y.T : Y.B) + (i % 2 ? -1 : 1) * d[i]); g.strokeStyle = red; g.lineWidth = nar ? 2.2 : 2.8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x0, Y.t + 10); C.forEach((_, i) => { const up = i % 2; g.lineTo(x0 + rp * 2 * i, ys[i]); g.arc(xs[i], ys[i], rp, PI, 0, !up); }); g.lineTo(xe, Y.th + ri); g.arc(xe + ri, Y.th + ri, ri, PI, -PI / 2); g.lineTo(px - ri, Y.th); g.arc(px - ri, Y.th + ri, ri, -PI / 2, 0); g.lineTo(px, py - 12); g.stroke();
      idl(xe + ri, Y.th + ri); idl(px - ri, Y.th + ri); g.fillStyle = ink; g.fillRect(x0 - 5, Y.t + 7, 10, 6);
      // ペンと、糸を張るおもり
      g.fillStyle = '#e6c67c'; g.strokeStyle = ink; g.lineWidth = 1.6; g.beginPath(); g.moveTo(px + 9, py - 13); g.lineTo(px + 9, py + 9); g.lineTo(px - 2, py + 9); g.lineTo(px - 9, py); g.lineTo(px - 2, py - 13); g.closePath(); g.fill(); g.stroke(); g.fillStyle = red; g.beginPath(); g.arc(px - 6, py, 3.4, 0, TAU); g.fill();
      // 言葉
      const diff = mod((C[2].s * H - C[2].p) - (C[0].s * H - C[0].p) + 180, 360) - 180, m = st ? st.m : 0, say = m === 1 ? '月の輪だけ。いつも同じ高さ' : Math.abs(diff) < 55 ? '月と太陽がそろう。大潮' : Math.abs(diff) > 125 ? '月と太陽がずれる。小潮' : diff > 0 ? '少しずつ、ずれていく' : '少しずつ、そろっていく'; g.fillStyle = ink; g.textAlign = 'left'; fitF(g, say, nar ? 17 : 20, nar ? w - 64 : w); g.fillText(say, nar ? 12 : P.x, nar ? 32 : 58); };
  }, { cls:'mx-s-meter-tide', still:3, label:'5つの輪が滑車を上下させ、全部の滑車をぬう1本の赤い糸の端で、ペンが潮の高さの線を描いていく製図風の図' }); st = MX.panel(el, [['m', '使う輪', ['5つ全部', '月だけ', '月と太陽']]]); return stop; },
  recipe:[['時間', '見本の2秒が1日。月の輪は約1秒で1回転'], ['5つの輪', '振れ 0.576・0.370・0.137・0.230・0.122m、速さは1時間に 28.98・15.04・30・13.94・28.44度（サンフランシスコの値）'], ['糸', '滑車が1動くと、ペンは2動く（滑車の両側で糸を取るため）'], ['色', '方眼紙 #f5efdc・線 #1b2a45・糸 #cf2a1b・潮の線 #2c6fa3']],
  reduce:'大潮の満潮が続く所の1枚で止めます。',
  prompt:`潮の満ち引きを歯車と糸で計算する「潮の予測機」を、方眼紙に描いた製図のような Canvas 2D の動く図にしてください。
・紙：クリーム色 #f5efdc に薄い緑の方眼。線は紺 #1b2a45。黄土色の歯車、白い滑車。赤 #cf2a1b は糸とピンだけに使う。
・輪は5つ。振れ（m）と速さ（1時間の角度）は、0.576・28.984／0.370・15.041／0.137・30／0.230・13.943／0.122・28.440。各輪の中心からずらしたピンが、溝のある横木を上下させ、その動きだけが棒で滑車に伝わる。
・滑車は下・上・下・上・下の順に横へ並べ、中心の間をちょうど滑車の直径にする（間の糸がまっすぐ立つ）。赤い糸は、左上に固定した点から、滑車の下・上・下…を順にぬい、最後は右上の小さな滑車を通って、紙の右端のペンにつながる。
・糸の長さは変わらないので、ペンの高さ＝基準＋2×（5つの滑車の動きの合計）。この式で計算し、別々のアニメーションにしない。
・紙は左へ流れ、1日＝2秒。青い線で潮の高さを描き、線の下に細い縦線を並べて海に見せる。満潮のたびに赤い印と「満潮 ○時」を付ける。はじめから約10日ぶんの線を描いておく。
・月の輪（28.984）と太陽の輪（30）の角度の差から、「そろう。大潮」「ずれる。小潮」を切り替える。
・「5つ全部／月だけ／月と太陽」のボタンで、使わない輪の振れをなめらかに0へ。スマホの幅では、機械を上、紙を下に置く。`,
  code:`const d = wheels.map(w => w.amp * Math.cos((w.speed * hour - w.phase) * RAD) * scale);
// 糸の長さは一定。滑車が d 動くと、両側で 2d の糸を取る → 端のペンが 2d 上がる
const penY = baseY - 2 * d.reduce((a, b) => a + b, 0);
ctx.moveTo(x0, anchorY);
d.forEach((v, i) => {                                  // 下・上・下…と、交互にぬう
  const up = i % 2, y = up ? topY - v : bottomY + v;
  ctx.arc(x0 + r * (1 + 2 * i), y, r, Math.PI, 0, !up);
});` });

