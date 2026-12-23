/* ---------- 7. 心電図（紙の帯） ---------- 1本の矢印の影を、3つの方向へまっすぐ落として波にする */
items.push({ name:'心電図：1本の矢印の影が、3本の波になる', en:'One Heart Vector, Three ECG Leads', h:470, wide:true, tags:['2D', '紙', '投影', '医療'],
  desc:'心臓が1回打つあいだに、電気の向きと強さは1本の矢印のように動き、3つの輪をえがきます。小さな輪のP、大きく速い輪のQRS、ゆっくりした輪のTです。体に付ける3組の電極は、<b>この同じ矢印を、3つの方向から見ています</b>。矢印の先から3本の点線をまっすぐ落とすと、それぞれの紙に波が描かれます。3方向へ流れる紙の形がちがうのは、見る向きがちがうだけです。「1つの元から、いくつもの見え方が出る」ことを伝える図の手本になります。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, cx = w * .5, cy = nar ? 236 : h * .575, OFF = nar ? 80 : 102, u = OFF * .92, mm = u / 10, HP = OFF * 1.06, HM = OFF * .5, ink = '#26222a', red = '#c9261c', SLOW = 5, V = 25 * mm / SLOW, bg = '#e7a896';      // u：1mV の長さ。紙は1mV=10mm、25mm/秒（5倍ゆっくり）
    // 誘導の向き（下が+90度）：I は0度、II は60度、III は120度。紙は、その向きと直角に、外へ流れる
    const LD = [{ n:'I', a:0, f:-90 }, { n:'II', a:60, f:150 }, { n:'III', a:120, f:30 }].map(l => ({ ...l, x:Math.cos(l.a * RAD), y:Math.sin(l.a * RAD), fx:Math.cos(l.f * RAD), fy:Math.sin(l.f * RAD) }));
    // 心臓の矢印：ガウス形の山を足した見本用の形。[中心秒, 幅秒, 強さmV, 向き度]
    const W = [[.15, .024, .13, 62], [.19, .02, .06, 30], [.283, .0085, .17, 205], [.303, .012, .68, 8], [.321, .0125, .84, 66], [.342, .011, .44, 190], [.36, .010, .12, 262], [.58, .052, .24, 36], [.63, .038, .14, 58]], BEAT = .92;
    const vec = (s) => { const q = mod(s, BEAT); let x = 0, y = 0; for (const [c, k, a, d] of W){ const e = a * Math.exp(-(((q - c) / k) ** 2) / 2); x += e * Math.cos(d * RAD); y += e * Math.sin(d * RAD); } return [x, y]; };
    const back = sprite(w, h, dpr, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); const r = rng(12); for (let i = 0; i < w * h / 60; i++){ c.fillStyle = r() < .5 ? 'rgba(255,240,225,.10)' : 'rgba(120,40,30,.05)'; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } });
    const LEN = Math.hypot(w, h) * .72, strip = sprite(LEN + 10 * mm, HP + HM, dpr, (c) => { c.fillStyle = '#fffaf2'; c.fillRect(0, 0, LEN + 10 * mm, HP + HM); for (const [k, col, lw] of [[1, 'rgba(226,120,108,.24)', .8], [5, 'rgba(214,92,82,.55)', 1]]){ c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); for (let x = 0; x <= LEN + 10 * mm; x += mm * k){ c.moveTo(x, 0); c.lineTo(x, HP + HM); } for (let y = HM % (mm * k); y < HP + HM; y += mm * k){ c.moveTo(0, y); c.lineTo(LEN + 10 * mm, y); } c.stroke(); } });
    // 線は1拍ごとに同じ形がくり返すので、先に描いておき、ずらして見せる
    const VB = V * SLOW * BEAT, wave = LD.map(l => sprite(LEN + VB, HP + HM, dpr, (c) => { c.strokeStyle = ink; c.lineWidth = nar ? 2.4 : 3; c.lineJoin = 'round'; c.beginPath(); for (let d = 0; d <= LEN + VB; d += .8){ const [a, b] = vec(-d / (V * SLOW)); c.lineTo(d, HM + (a * l.x + b * l.y) * u); } c.stroke(); }));
    const dial = sprite(OFF * 3, OFF * 3, dpr, (c) => { c.translate(OFF * 1.5, OFF * 1.5); c.fillStyle = '#fff4e6'; c.beginPath(); c.arc(0, 0, OFF * .93, 0, TAU); c.fill(); c.save(); c.clip(); for (const l of LD){ c.strokeStyle = 'rgba(38,34,42,.2)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-l.x * OFF, -l.y * OFF); c.lineTo(l.x * OFF, l.y * OFF); c.stroke(); } c.restore(); c.strokeStyle = 'rgba(38,34,42,.32)'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 900; i++){ const [a, b] = vec(i / 900 * BEAT); c.lineTo(a * u, b * u); } c.stroke(); });
    const s0 = 1.21 + BEAT * 6; const arrow = (x0, y0, x1, y1, lw, hd) => { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), H = Math.min(hd, L * .7); g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - Math.cos(a) * H * .7, y1 - Math.sin(a) * H * .7); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - .42) * H, y1 - Math.sin(a - .42) * H); g.lineTo(x1 - Math.cos(a + .42) * H, y1 - Math.sin(a + .42) * H); g.closePath(); g.fill(); };
    S.frame = (dt, t) => { const s = s0 + t / SLOW, [vx, vy] = vec(s), X = cx + vx * u, Y = cy + vy * u, q = mod(s, BEAT); g.drawImage(back, 0, 0, w, h);
      // 3本の紙：影 → 紙 → 線
      const at = (l, dx, dy) => { const d = Math.sign(-Math.sin(l.f * RAD) * l.x + Math.cos(l.f * RAD) * l.y); g.translate(cx + l.fx * OFF + dx, cy + l.fy * OFF + dy); g.rotate(l.f * RAD); g.scale(1, d); };      // 紙の座標：x＝流れる向き、y＝誘導の＋の向き
      for (const l of LD){ g.save(); at(l, 5, 8); g.fillStyle = 'rgba(96,24,20,.2)'; g.fillRect(0, -HM, LEN, HP + HM); g.restore(); }
      for (const l of LD){ g.save(); at(l, 0, 0); g.beginPath(); g.rect(-4, -HM, LEN, HP + HM); g.clip(); g.drawImage(strip, mod(s * V * SLOW, 5 * mm) - 5 * mm, -HM, LEN + 10 * mm, HP + HM); g.strokeStyle = 'rgba(38,34,42,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(LEN, 0); g.stroke();
        g.drawImage(wave[LD.indexOf(l)], q * V * SLOW - VB, -HM, LEN + VB, HP + HM); g.fillStyle = '#7a1b16'; g.fillRect(-4, -HM, 4, HP + HM); g.restore(); }
      // まん中の円：矢印の通った輪
      g.drawImage(dial, cx - OFF * 1.5, cy - OFF * 1.5, OFF * 3, OFF * 3);
      g.lineCap = 'round'; for (let i = 0, a = vec(s), b; i < 40; i++, a = b){ b = vec(s - (i + 1) * .0028); if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < .002) continue; g.strokeStyle = `rgba(201,38,28,${.9 * (1 - i / 40)})`; g.lineWidth = 4.5 * (1 - i / 60); g.beginPath(); g.moveTo(cx + a[0] * u, cy + a[1] * u); g.lineTo(cx + b[0] * u, cy + b[1] * u); g.stroke(); }
      // 矢印の先から、それぞれの紙へまっすぐ
      for (const l of LD){ const v = vx * l.x + vy * l.y, ox = cx + l.fx * OFF + l.x * v * u, oy = cy + l.fy * OFF + l.y * v * u; g.strokeStyle = red; g.setLineDash([4, 5]); g.lineWidth = 1.8; g.beginPath(); g.moveTo(X, Y); g.lineTo(ox, oy); g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(201,38,28,.55)'; g.lineWidth = 7; g.beginPath(); g.moveTo(cx + l.fx * OFF, cy + l.fy * OFF); g.lineTo(ox, oy); g.stroke(); g.fillStyle = red; g.strokeStyle = '#fff4e6'; g.lineWidth = 2; g.beginPath(); g.arc(ox, oy, nar ? 5 : 6.5, 0, TAU); g.fill(); g.stroke(); }
      g.strokeStyle = g.fillStyle = red; if (Math.hypot(vx, vy) > .03) arrow(cx, cy, X, Y, nar ? 5 : 7, nar ? 15 : 20); g.fillStyle = ink; g.beginPath(); g.arc(cx, cy, nar ? 4 : 5, 0, TAU); g.fill();
      // 名札
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${nar ? 15 : 18}px Georgia, serif`; for (const l of LD){ const k = OFF + (nar ? 20 : 24), e = -HM + (nar ? 18 : 20), x = cx + l.fx * k + l.x * e, y = cy + l.fy * k + l.y * e; g.fillStyle = '#7a1b16'; g.beginPath(); g.roundRect(x - 15, y - 12, 30, 24, 3); g.fill(); g.fillStyle = '#fff4e6'; g.fillText(l.n, x, y + 1); }
      const say = q > .1 && q < .235 ? 'P：心房が動く合図' : q > .255 && q < .395 ? 'QRS：心室が一気に動く' : q > .44 && q < .74 ? 'T：次にそなえて戻る' : '次の1拍を待つ'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; fitF(g, say, nar ? 17 : 21, w - 70); const x0 = nar ? 14 : 24, W1 = g.measureText(say).width; if (nar){ g.fillStyle = bg; g.fillRect(6, 12, W1 + 16, 28); } g.fillStyle = '#3a1210'; g.fillText(say, x0, nar ? 32 : 40);
      // I ＋ III ＝ II を、棒の長さで
      const I = vx, III = vx * LD[2].x + vy * LD[2].y, II = I + III, bx = nar ? 14 : 24, by = nar ? h - 104 : 78, zx = bx + (nar ? 60 : 84), k = nar ? 78 : 130, bar = (x, y, v, col) => { g.fillStyle = col; g.fillRect(Math.min(x, x + v * k), y, Math.abs(v * k), 15); }; if (nar){ g.fillStyle = bg; g.fillRect(0, h - 122, w, 122); }
      g.fillStyle = 'rgba(58,18,16,.55)'; g.fillRect(zx - 1, by - 6, 2, 62); bar(zx, by, I, '#7a1b16'); bar(zx + I * k, by, III, '#d9694f'); bar(zx, by + 32, II, ink); g.font = `800 13px ${FONT}`; g.fillStyle = '#3a1210'; g.fillText(nar ? 'I＋III' : 'I ＋ III', bx, by + 12); g.fillText('II', bx, by + 44); g.font = `600 ${nar ? 12 : 13}px ${FONT}`; g.fillText('いつも同じ長さ', bx, by + 76);
      // 体のどこから見ているか
      const f = nar ? .62 : .92, mx = nar ? w - 62 : w - 112, my = nar ? h - 112 : 26; g.save(); g.translate(mx, my); g.scale(f, f); g.fillStyle = '#d4836f'; g.beginPath(); g.arc(0, 18, 17, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-9, 32); g.lineTo(9, 32); g.bezierCurveTo(12, 44, 60, 40, 64, 58); g.lineTo(74, 128); g.lineTo(56, 130); g.lineTo(46, 84); g.lineTo(42, 168); g.lineTo(-42, 168); g.lineTo(-46, 84); g.lineTo(-56, 130); g.lineTo(-74, 128); g.lineTo(-64, 58); g.bezierCurveTo(-60, 40, -12, 44, -9, 32); g.closePath(); g.fill(); const RA = [-56, 62], LA = [56, 62], LL = [0, 159]; g.lineJoin = 'round'; g.strokeStyle = '#fff4e6'; g.lineWidth = 3 / f * .8; g.beginPath(); g.moveTo(...RA); g.lineTo(...LA); g.lineTo(...LL); g.closePath(); g.stroke(); for (const p of [RA, LA, LL]){ g.fillStyle = '#7a1b16'; g.beginPath(); g.arc(...p, 7, 0, TAU); g.fill(); } g.fillStyle = '#3a1210'; g.font = `900 ${Math.round(14 / f)}px Georgia, serif`; g.textAlign = 'center'; g.fillText('I', 0, 57); g.fillText('II', -44, 124); g.fillText('III', 46, 124); g.strokeStyle = g.fillStyle = red; if (Math.hypot(vx, vy) > .05) arrow(0, 88, vx * 42, 88 + vy * 42, 5, 13); g.restore(); g.textAlign = 'left'; };
  }, { cls:'mx-s-meter-ecg', still:.16, label:'心臓の電気を表す赤い矢印が輪をえがき、その先から3つの方向へまっすぐ落とした点が、外へ流れる3本の記録紙に、ちがう形の波を描く' }),
  recipe:[['時間', '1拍 0.92秒（1分に約65回）を5倍ゆっくり。見本では約4.6秒'], ['紙', '1mV＝10mm、25mm/秒（心電図の紙の決まりと同じ割合）'], ['3つの向き', 'I は0°、II は60°、III は120°（右が0°、下が90°）。紙は直角の向きへ流れる'], ['計算', '波の高さ＝矢印のx×cos(向き)＋y×sin(向き)。いつも I＋III＝II'], ['色', '背景 #e7a896・紙 #fffaf2・線 #26222a・矢印 #c9261c']],
  reduce:'矢印がいちばん長く伸びた、QRSの1枚で止めます。',
  prompt:`心電図の「3つの誘導」が、同じ1本の矢印を別の向きから見た物だと分かる図を、Canvas 2D で作ってください。印刷物のような平らな絵にし、光らせない。
・背景はくすんだ桃色 #e7a896。中央にクリーム色の円。円の中で、赤い矢印 #c9261c が中心から伸び、先が輪をえがく。1拍は、小さなP → 大きく速いQRS → ゆっくりしたT。輪の全体を薄い線で先に描いておき、通ったばかりの所を赤く濃くする。
・矢印の動きは、山の形の値をいくつか足して作る（例：QRS は 0.303秒に0.68mV・8度、0.321秒に0.84mV・66度、0.342秒に0.44mV・190度）。1拍は0.92秒、見本では5倍ゆっくり。
・3つの向き：I は0度（右）、II は60度（右下）、III は120度（左下）。円の外に、それぞれの向きと直角の方向へ流れる3本の記録紙（クリーム色に赤い1mmと5mmの方眼、うすい影）を、120度ずつ開いた形で置く。上・右下・左下へ、画面の外まで続く。
・矢印の先から、それぞれの紙の始まりの線へ、直角に赤い点線を下ろす。当たった所がペン先になり、紙が外へ流れるので波が残る。波の高さは「x×cos＋y×sin」で毎回計算し、別に用意した波形を流さない。
・左上に「P：心房が動く合図」「QRS：心室が一気に動く」「T：次にそなえて戻る」。その下に、I と III の棒をつないだ長さが、いつも II の棒と同じになる図。右上に、体のシルエットと、両腕と足の3点を結ぶ三角。スマホの幅でも3方向の形を保ち、棒と体の図は下に並べる。
・説明用の図で、診断には使えないことを書く。`,
  code:`const [x, y] = heartVector(time);                    // 1本の矢印（mV）
for (const lead of [0, 60, 120]) {                   // I・II・III の向き
  const a = lead * RAD;
  const v = x * Math.cos(a) + y * Math.sin(a);       // その向きに落とした影の長さ
  drawPen(paperStart(lead), v);                      // 紙は、向きと直角に外へ流れる
}
// 向きが 0°・60°・120° なので、いつでも I + III = II` });

