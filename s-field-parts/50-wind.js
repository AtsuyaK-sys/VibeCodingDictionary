
/* ---------- 5. 台風と風向（2D・黄色いポスター） ---------- 風＝中心のまわりを回る流れ＋中心へ吸いこむ流れ＋台風を運ぶ流れ。北が上 */
items.push({ name:'台風の風：右と左で、風の回る向きが逆', en:'Veering and Backing Winds', h:430, wide:true, tags:['2D', '風', '流れの線', '地図'],
  desc:'台風が2つの観測点のあいだを北へ通りぬけます。進む向きの右にある点では、風の吹いてくる向きが<b>東寄り → 南 → 西寄りと時計回り</b>に、左の点では<b>東寄り → 北 → 西と反時計回り</b>に変わります。丸い目もりの中の矢印は、風上から真ん中へ吹きこむ向き。外の太い弧は、<b>その風上が動いてきた道すじ</b>で、弧の先がいまの風上です。右側は、台風自身の風と台風を運ぶ風が同じ向きに重なるので、風も強くなります。たくさんの細い線が流れて場の形を見せる描き方は、風・人の流れ・お金の流れの図に使えます。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h } = S, nar = w < 600, q = nar ? .66 : 1, INK = '#22302c', BG = '#ecb93f', R0 = 44 * q, VM = 250 * q, SPD = nar ? 66 : 80, GAP = nar ? 720 : 820, say = caption(S, INK), R = rng(8);
    const X0 = w * .5, bend = (y) => X0 + (nar ? 8 : 24) * Math.sin((h * .5 - y) / h * 1.5);                       // 台風の道
    const pos = (t, k) => { const y = h * .86 - mod(t * SPD, GAP) + k * GAP; return [bend(y), y]; };
    const TN = 960, TT = new Float32Array(TN + 1), TNR = new Float32Array(TN + 1); for (let i = 0; i <= TN; i++){ const r = i / 2, s = r / R0, V = VM * 2.1 * s / Math.pow(1 + s * s, .84) * .62 * (1 - sm(nar ? 220 : 270, nar ? 400 : 480, r)), a = .36 * sm(.6, 2.2, s); TT[i] = V * Math.cos(a); TNR[i] = V * Math.sin(a); }      // 中心からの距離ごとの風を、先に表にしておく
    const out = [0, 0], C = [[0, 0], [0, 0], [0, 0]], wind = (x, y) => { let u = 0, v = 0, near = 1e9; for (const c of C){ const dx = x - c[0], dy = y - c[1], r = Math.sqrt(dx * dx + dy * dy) + .01; if (r < near) near = r; if (r >= 480) continue;
        const i = (r * 2 + .5) | 0, vt = TT[i] / r, vn = TNR[i] / r, V = Math.sqrt(TT[i] * TT[i] + TNR[i] * TNR[i]);      // 反時計回り（画面は下が＋）
        u += vt * dy - vn * dx; v += -vt * dx - vn * dy - SPD * .66 * V / VM; } out[0] = u; out[1] = v; return near; };
    const N = nar ? 380 : 680, TL = 10, px = new Float32Array(N * TL), py = new Float32Array(N * TL), age = new Float32Array(N), life = new Float32Array(N), sp = new Float32Array(N); let hd = 0, tick = 0;
    const born = (i) => { const x = R() * (w + 80) - 40, y = R() * (h + 80) - 40; for (let k = 0; k < TL; k++){ px[i * TL + k] = x; py[i * TL + k] = y; } age[i] = 0; life[i] = 1.2 + R() * 2.2; };
    for (let i = 0; i < N; i++){ born(i); age[i] = R() * 2; }
    const dy0 = nar ? h * .53 : h * .52, st = [{ x:nar ? Math.max(w * .17, 56) : w * .345, y:dy0, col:'#1f5fa8', side:'左' }, { x:nar ? w - Math.max(w * .17, 56) : w * .655, y:dy0, col:'#c8321f', side:'右' }]; for (const s of st){ s.a = null; s.a0 = 0; s.v = 0; }
    const NM = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'], name = (a) => NM[mod(Math.round(a / (PI / 4)), 8)];
    let run = 0;
    S.sim = (dt, t) => { for (let k = 0; k < 3; k++) C[k] = pos(t, k - 1);
      const p = mod(t * SPD, GAP), mid = h * .34 + GAP / 2; run = p;
      for (const s of st){ wind(s.x, s.y); const a = Math.atan2(-out[0], out[1]); s.v = Math.hypot(out[0], out[1]) / VM * 40;       // 吹いてくる向き。北＝0、時計回り
        if (s.a === null) s.a = s.a0 = a; else s.a += mod(a - s.a + PI, TAU) - PI; if (p > mid - 20 && p < mid + SPD * 1.5) s.a0 = damp(s.a0, s.a, 7, dt); }
      tick++; const rec = tick % 3 === 0; if (rec) hd = (hd + 1) % TL;
      for (let i = 0; i < N; i++){ age[i] += dt; const o = i * TL, k = rec ? (hd + TL - 1) % TL : hd, x = px[o + k], y = py[o + k], near = wind(x, y); if (age[i] > life[i] || near < R0 * .42 || x < -60 || x > w + 60 || y < -60 || y > h + 60){ born(i); continue; } px[o + hd] = x + out[0] * dt; py[o + hd] = y + out[1] * dt; sp[i] = Math.hypot(out[0], out[1]); } };
    for (let i = 0; i < 280; i++) S.sim(1 / 60, i / 60 - 280 / 60 + GAP / SPD);
    const bg = sprite(w, h, S.dpr, (c) => { c.fillStyle = BG; c.fillRect(0, 0, w, h); const r = rng(3); c.globalAlpha = .06; for (let i = 0; i < w * h / 160; i++){ c.fillStyle = r() < .5 ? '#7a4a00' : '#fff3c4'; c.fillRect(r() * w, r() * h, 1.3, 1.3); } c.globalAlpha = 1; c.strokeStyle = 'rgba(110,66,0,.22)'; c.lineWidth = 1; const u = nar ? 74 : 108; for (let x = (w / 2) % u; x < w; x += u){ c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = (h / 2) % u; y < h; y += u){ c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
    const arrow = (x, y, a, L, lw, col) => { const dx = Math.sin(a), dy = -Math.cos(a), hx = x - dx * L, hy = y - dy * L, tx = x + dx * L, ty = y + dy * L, n = lw * 2.3; g.strokeStyle = g.fillStyle = col; g.lineWidth = lw; g.lineCap = 'butt'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(hx + dx * n, hy + dy * n); g.stroke(); g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + dx * n * 1.5 - dy * n * .85, hy + dy * n * 1.5 + dx * n * .85); g.lineTo(hx + dx * n * 1.5 + dy * n * .85, hy + dy * n * 1.5 - dx * n * .85); g.fill(); };
    S.frame = (dt, t) => {
      g.drawImage(bg, 0, 0, w, h);
      const B = [new Path2D(), new Path2D(), new Path2D(), new Path2D()]; for (let i = 0; i < N; i++){ const s = sp[i] / VM, b = B[s > .82 ? 3 : s > .55 ? 2 : s > .28 ? 1 : 0], o = i * TL, fade = Math.min(1, age[i] * 3, (life[i] - age[i]) * 3), n = Math.max(2, Math.round(TL * fade)); for (let k = 0; k < n; k++){ const j = o + (hd - k + TL) % TL; k ? b.lineTo(px[j], py[j]) : b.moveTo(px[j], py[j]); } }
      g.lineJoin = 'bevel'; g.lineCap = 'butt'; g.strokeStyle = INK; [.7, 1.1, 1.9].forEach((lw, i) => { g.globalAlpha = [.45, .72, .95][i]; g.lineWidth = lw * (nar ? .85 : 1); g.stroke(B[i]); }); g.globalAlpha = 1; g.strokeStyle = '#fff7dd'; g.lineWidth = nar ? 2 : 2.7; g.stroke(B[3]);
      // 通り道と目
      g.setLineDash([2, 9]); g.lineWidth = 3; g.strokeStyle = 'rgba(34,48,44,.55)'; g.beginPath(); for (let y = h + 10; y > -10; y -= 10) y > h ? g.moveTo(bend(y), y) : g.lineTo(bend(y), y); g.stroke(); g.setLineDash([]);
      for (const c of C) if (c[1] > -80 && c[1] < h + 80){ g.fillStyle = INK; g.beginPath(); g.arc(c[0], c[1], R0 * .36, 0, TAU); g.fill(); g.fillStyle = BG; g.beginPath(); g.arc(c[0], c[1], R0 * .17, 0, TAU); g.fill(); }
      const r = nar ? 35 : 62;
      for (const s of st){ g.fillStyle = 'rgba(60,34,0,.28)'; g.beginPath(); g.arc(s.x + 2, s.y + 5, r + 13 * q, 0, TAU); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(s.x, s.y, r + 12 * q, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(34,48,44,.16)'; g.lineWidth = 9 * q; g.beginPath(); g.arc(s.x, s.y, r + 4 * q, 0, TAU); g.stroke();
        const seen = sm(2.5, 5, s.v); if (seen > 0){ const a0 = s.a0 - PI / 2, a1 = s.a - PI / 2, rr = r + 4 * q; g.globalAlpha = seen; g.strokeStyle = g.fillStyle = s.col; g.lineWidth = 9 * q; g.beginPath(); g.arc(s.x, s.y, rr, a0, a1, a1 < a0); g.stroke(); g.strokeStyle = '#fffaf0'; g.lineWidth = 2; g.beginPath(); g.arc(s.x + Math.cos(a1) * rr, s.y + Math.sin(a1) * rr, 8.5 * q + 1, 0, TAU); g.fill(); g.stroke(); g.globalAlpha = 1; }      // 弧の先の丸が、いまの風上
        g.fillStyle = INK; g.font = `700 ${nar ? 12 : 13}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; [['北', 0], ['東', 1], ['南', 2], ['西', 3]].forEach(([c, i]) => { const a = i * PI / 2, k = r - (nar ? 9 : 12); g.fillText(c, s.x + Math.sin(a) * k, s.y - Math.cos(a) * k); });
        const f = clamp(s.v / 34, .3, 1), calm = s.v < 3; if (!calm){ const a = s.a, r0 = r - 7 * q, r1 = -r * (.1 + .16 * f), L = (r0 - r1) / 2, m = (r0 + r1) / 2; arrow(s.x + Math.sin(a) * m, s.y - Math.cos(a) * m, a, L, (3 + 6 * f) * q, s.col); }      // 風上のふちから、真ん中へ吹きこむ
        g.font = `900 ${nar ? 13 : 16}px ${FONT}`; const a = calm ? `${s.side}：ほぼ無風` : `${s.side}：${name(s.a)}の風`, b = `${Math.round(s.v)}m/s`, y1 = s.y + r + (nar ? 28 : 36), W = Math.max(g.measureText(a).width, g.measureText(b).width) + 14, H = nar ? 38 : 46; g.fillStyle = '#fffaf0'; g.fillRect(s.x - W / 2, y1 - H * .28, W, H); g.fillStyle = s.col; g.fillText(a, s.x, y1); g.fillStyle = INK; g.fillText(b, s.x, y1 + (nar ? 17 : 21)); }
      { const s = '弧の先の丸＝いまの風上（風が来る方）', y = h - (nar ? 16 : 20); g.font = `700 ${nar ? 12 : 14}px ${FONT}`; const tw = g.measureText(s).width; g.fillStyle = BG; g.fillRect(w / 2 - tw / 2 - 7, y - 11, tw + 14, 22); g.fillStyle = INK; g.fillText(s, w / 2, y); }
      g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      const [L, Q] = st, dl = L.a - L.a0, dr = Q.a - Q.a0, cy = C.reduce((a, c) => Math.abs(c[1] - dy0) < Math.abs(a - dy0) ? c[1] : a, 1e9);
      say(L.v < 7 && Q.v < 8 ? (cy > dy0 ? '次の台風が、南から近づいてくる' : '台風が遠ざかって、風が弱まる') : dr > 1.9 && dl < -1.9 ? '同じ台風なのに、回る向きは逆' : Math.abs(cy - dy0) < 46 ? '真横を通る時、右の風がいちばん強い' : dr > .5 && dl < -.5 ? '右は時計回り、左は反時計回り' : '台風が、2つの点のあいだを北へ進む');
    }; },
    { still:4.4, cls:'mx-s-field-wind', bg:'#ecb93f', label:'黄色い地図の上を台風が北へ通りぬける。右の観測点では風の来る向きが時計回りに、左では反時計回りに変わる' }),
  recipe:[['台風の速さ', '毎秒80pxで北へ。約10秒ごとに次が来る（スマホの幅では66px）'], ['風の形', '中心から約53px（目の壁。スマホの幅では約35px）でいちばん強く、内も外も弱い。480pxより外は無風'], ['吸いこみ', '回る向きより約20度だけ内がわへ。目の近くでは0度'], ['左右の差', '台風を運ぶ風を足すので、真横を通る時に右 約26m/s・左 約17m/s（見本用の値）'], ['風の線', '680本（スマホの幅では380本）。1本は過去0.5秒の道すじ。寿命は1.2〜3.4秒'], ['色', '地 #ecb93f、線 #22302c、いちばん強い風だけ #fff7dd、右 #c8321f、左 #1f5fa8']],
  reduce:'台風が真横を通りすぎた直後、2つの弧が反対へのびている1枚で止めます。',
  prompt:`台風が2つの観測点のあいだを通りぬける「風の地図」を、Canvas 2D で作ってください。1960年代の印刷ポスターのような、黄色い地 #ecb93f に濃い緑黒 #22302c の線。北が上。
・風の計算：中心からの距離を r として、s = r÷44。強さは s ÷ (1+s²)^0.84 に比例（r が約53pxの「目の壁」でいちばん強くなる）。向きは「反時計回り」に、内がわへ約20度かたむける。これに、台風の進む向き（北）の風を、強さに応じて少し足す。
・風の線：680個の点を風に流し、それぞれ過去0.5秒の道すじを1本の線で描く。弱い所は細く薄く（0.7px）、強い所は太く（1.9px）、いちばん強い所だけクリーム色 #fff7dd の2.7px。寿命は1.2〜3.4秒で、消えたら別の場所から生まれる。
・台風は真ん中を下から上へ、毎秒80px。目は小さな輪で描き、通り道は点線。0秒から画面に入っていること。
・いちばん見せたい物：左右150pxずつ離した、2つの丸い風向計（半径62px）。中の矢印は、風上のふちから真ん中へ吹きこむ形にし、強いほど太く長い。外の輪には、風上（風が来る方）が変わってきた道すじを太い弧でのこし、弧の先に丸を置いて、矢印の根元とそろえる。下に「弧の先の丸＝いまの風上」と一言そえる。風が3m/sより弱い時は「ほぼ無風」にして矢印を消す。右（赤 #c8321f）は時計回り、左（青 #1f5fa8）は反時計回りにのびる。
・風向計の下に「右：南の風 26m/s」のように、16方位ではなく8方位の言葉と強さを出す。右のほうが強くなる。
・台風が遠ざかったら弧を縮めて消し、次の台風で始めからのばす。左上に、いま起きていることを1行。風が弱い時は、いちばん近い台風が北にあれば「遠ざかる」、南にあれば「近づいてくる」と分ける。
・スマホの幅では、風向計を左右の端に寄せ、線を380本にする。`,
  code:`// 場所 (x, y) の風。c は台風の中心、R = 44（いちばん強いのは r が約 1.21R の所）
const dx = x - c.x, dy = y - c.y, r = Math.hypot(dx, dy), s = r / R;
const V = Vmax * 1.3 * s / (1 + s * s) ** .84;
const a = .36 * smoothstep(.6, 2.2, s);              // 内がわへのかたむき
const around = [dy / r, -dx / r], inward = [-dx / r, -dy / r];   // 反時計回り（画面は下が＋）
u = V * (Math.cos(a) * around[0] + Math.sin(a) * inward[0]);
v = V * (Math.cos(a) * around[1] + Math.sin(a) * inward[1]) - carry * V / Vmax; // 運ぶ風（北へ）
const from = Math.atan2(-u, v);                      // 吹いてくる向き。北=0、時計回り` });
