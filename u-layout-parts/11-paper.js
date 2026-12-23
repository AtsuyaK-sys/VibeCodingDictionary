/* ---------- 色紙14枚 ---------- 紙は足さない・切らない・大きさを変えない。場所と向きだけを変えて、3枚のポスターにする */
IT.paper = { name:'同じ14枚の色紙が、朝の台所・昼の海・夜の森になる', en:'Fourteen Scraps, Three Posters', h:570, wide:true, tags:['切り紙', '色面', 'ポスター', '部品の使い回し'],
  desc:'半円・丸・三角・帯の色紙が14枚。こんろのフライパンが、帆をはった舟になり、森のふくろうになります。紙は1枚も増えず、大きさも変わりません。どの紙がどこへ行ったかを、最後まで目で追えます。絵本や工作の教室、同じ部品で何通りも作れる商品、朝・昼・夜で中身が変わる店の画面に。',
  init:(el) => lay(el, 'paper', `
    <p class="head"><b>のこり紙の一日</b><span>色紙14枚の工作展</span></p>
    <p class="kan" aria-hidden="true"><i>朝</i><i>昼</i><i>夜</i></p>
    <p class="two" aria-hidden="true"><span>フライパンが、<br>卵を放る。</span><span>赤い帆が、<br>風をつかむ。</span><span>ふくろうが、<br>目をあける。</span></p>
    ${seg('どの絵にするか', ['朝', '昼', '夜'])}
    <p class="mx-u-layout-sr" aria-live="polite"></p>`, (S) => {
    const { g, w, h, nar, dpr } = S, K = '#15161c', W = '#fbf7ea', R = '#f2502a', Y = '#ffc928', PK = '#f7b2b4', D = max(1.25, dpr), Z = nar ? w / 640 : h / 571, OX = nar ? -302 * Z : w - 950 * Z, OY = nar ? h - 571 * Z - 6 : 0, r = rng(8), sr = S.$('.mx-u-layout-sr');
    const arc = (R0, a0, a1, n = 44) => Array.from({ length:n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cos(a) * R0, sin(a) * R0]; });
    const half = (q) => arc(q, 0, PI), circ = (q) => arc(q, 0, TAU, 60).slice(0, -1), bar = (a, b) => [[-a / 2, -b / 2], [a / 2, -b / 2 + 1.5], [a / 2, b / 2], [-a / 2, b / 2 - 1]], ear = [[-71, 0], [71, 0], [0, -71]];
    /* [色, 形, 朝, 昼, 夜]。場所は [x, y, 度, 重なりの順] */
    const L = [
      [K, half(130), [470, 366, -6, 5], [636, 398, -4, 7], [640, 322, 90, 4]],
      [R, half(130), [778, 404, 0, 6], [622, 232, 90, 4], [640, 322, -90, 4]],
      [W, circ(62), [408, 226, 0, 4], [846, 112, 0, 1], [579, 262, 0, 6]],
      [Y, circ(30), [415, 219, 0, 5], [846, 112, 0, 2], [592, 266, 0, 7]],
      [W, circ(62), [560, 134, 0, 4], [372, 172, 0, 1], [701, 262, 0, 6]],
      [Y, circ(30), [551, 126, 0, 5], [838, 470, 0, 5], [688, 266, 0, 7]],
      [K, ear, [396, 580, 0, 8], [388, 548, 8, 5], [566, 218, -26, 3]],
      [K, ear, [544, 580, 0, 8], [498, 562, 12, 5], [714, 218, 26, 3]],
      [W, [[0, 0], [130, 0], [0, -250]], [952, -4, 180, 1], [654, 380, 0, 4], [352, 540, 13.7, 1]],
      [PK, [[0, 0], ...arc(112, 0, PI / 2, 24)], [872, -10, 90, 0], [330, 236, -90, 2], [864, 172, 45, 3]],
      [K, bar(420, 22), [790, 318, -9, 4], [638, 214, 90, 5], [690, 460, -2, 5]],
      [W, bar(300, 16), [786, 544, 1, 7], [646, 530, -2, 8], [864, 424, 90, 2]],
      [PK, half(55), [902, 436, -90, 5], [434, 236, 180, 3], [398, 104, 118, 0]],
      [Y, [[-24, 0], [24, 0], [0, 40]], [470, 562, 180, 7], [838, 444, 180, 4], [640, 300, 0, 8]]];
    /* 紙を1枚ずつ作る：切り口のわずかなゆれ、繊維、白い切り口 */
    const PC = L.map(([c, pts], i) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = min(...xs) - 4, y0 = min(...ys) - 4, bw = max(...xs) - x0 + 4, bh = max(...ys) - y0 + 4, path = (q) => { q.beginPath(); const n = pts.length; pts.forEach(([a, b], k) => { const e = n > 20 ? noise(k * .5, i * 9) * 1.1 : 0; q[k ? 'lineTo' : 'moveTo'](a * (1 + e / 130) - x0, b * (1 + e / 130) - y0); }); q.closePath(); };
      const im = sheet(bw * Z, bh * Z, D, (q) => { q.scale(Z, Z); path(q); q.fillStyle = c; q.fill(); q.save(); q.clip(); const dark = c === K, N = bw * bh / 34; for (let k = 0; k < N; k++){ const a = r() * PI, x = r() * bw, y = r() * bh, l = 2 + r() * 9; q.strokeStyle = r() < .5 ? `rgba(255,255,255,${r() * (dark ? .13 : .16)})` : `rgba(40,20,10,${r() * .1})`; q.lineWidth = .7; q.beginPath(); q.moveTo(x, y); q.lineTo(x + cos(a) * l, y + sin(a) * l); q.stroke(); } path(q); q.strokeStyle = 'rgba(255,255,255,.4)'; q.lineWidth = 1.6; q.stroke(); q.restore(); });
      const sh = sheet((bw + 40) * Z, (bh + 40) * Z, 1, (q) => { q.scale(Z, Z); q.shadowColor = 'rgba(4,10,48,.75)'; q.shadowBlur = 7 * Z; q.shadowOffsetX = 4000; q.translate(20 - 4000 / Z, 20); path(q); q.fillStyle = '#000'; q.fill(); });
      return { im, sh, x0, y0, bw, bh, pose:L[i].slice(2), m:new Mv(L[i][2].slice(0, 3)), z:L[i][2][3], bow:(i % 2 ? 1 : -1) * (30 + r() * 40) }; });
    const bg = sheet(w, h, 1, (c) => { c.fillStyle = '#2b57c9'; c.fillRect(0, 0, w, h); for (let k = 0; k < w * h / 60; k++){ c.fillStyle = r() < .5 ? `rgba(255,255,255,${r() * .07})` : `rgba(0,0,60,${r() * .1})`; c.fillRect(r() * w, r() * h, 1 + r() * 7, .9); } });
    const kan = S.$$('.kan i'), two = S.$$('.two span'), NM = ['朝。フライパンが、卵を放る。', '昼。赤い帆が、風をつかむ。', '夜。ふくろうが、目をあける。'];
    // 大きい紙が先に場所を取り、小さい紙があとから乗る
    const ORD = [0, 1, 5, 6, 7, 8, 9, 10, 3, 4, 2, 9.5, 8.5, 10.5];
    let p = 9, from = 0;
    S.go = (i, q) => { p = 0; from = q; PC.forEach((c, k) => { const b = c.pose[i], a = b.slice(0, 3), d = mod(a[2] - c.m.v[2] + 180, 360) - 180; a[2] = c.m.v[2] + d; c.m.go(a, .1 + ORD[k] * .085, 1.05, ease.inOutCubic); c.nz = b[3]; }); };
    S.say = (i) => { sr.textContent = NM[i]; };
    S.tick = (dt) => { p += dt; PC.forEach(c => { c.m.step(dt); if (c.nz != null && c.m.k > .5){ c.z = c.nz; c.nz = null; } }); };
    /* 着いた後の小さな演技：朝＝卵がはねる、昼＝舟がゆれる、夜＝目が動く */
    const act = (i, k, t) => { const e = sm(0, .5, t) * (1 - sm(3.6, 4.6, t)); if (e <= 0) return [0, 0, 0]; if (i === 0){ if (k === 2 || k === 3) return [0, -58 * e * abs(sin(t * 3.1)), 0]; if (k === 4 || k === 5) return [0, -40 * e * abs(sin(t * 3.1 + 1.2)), 0]; if (k === 0 || k === 10) return [0, 7 * e * cos(t * 6.2), 0]; if (k === 13) return [0, -5 * e * abs(sin(t * 7)), 5 * e * sin(t * 9)]; }
      if (i === 1 && [0, 1, 8, 10].includes(k)){ const a = 4.5 * e * sin(t * 2.3) * PI / 180, dx = PC[k].m.v[0] - 636, dy = PC[k].m.v[1] - 470; return [dx * cos(a) - dy * sin(a) - dx, dx * sin(a) + dy * cos(a) - dy, a * 180 / PI]; }
      if (i === 2 && (k === 3 || k === 5)){ const q = track([[0, 0], [.6, -26], [1.7, -26], [2.1, 14], [3.2, 14], [3.8, 0]], t); return [q * (k === 5 && q > 0 ? 1.3 : 1), abs(q) > 1 ? 4 : 0, 0]; } return [0, 0, 0]; };
    S.draw = () => {
      g.drawImage(bg, 0, 0, w, h); g.save(); g.translate(OX, OY); g.scale(Z, Z);
      const T0 = p - 2.3;
      PC.map((c, k) => { const q = c.m.k, up = q > 0 && q < 1 ? sin(PI * q) : 0; return [c, k, up, up > .05 ? 20 + c.z : c.z]; }).sort((a, b) => a[3] - b[3]).forEach(([c, k, up]) => { const [ax, ay, ar] = p > 8.9 ? [0, 0, 0] : act(S.cur, k, T0), dx = c.m.b[0] - c.m.a[0], dy = c.m.b[1] - c.m.a[1], l = hypot(dx, dy) || 1, o = up * c.bow * min(1, l / 160), x = c.m.v[0] - dy / l * o + ax, y = c.m.v[1] + dx / l * o + ay, a = (c.m.v[2] + ar) * PI / 180;
        g.save(); g.globalAlpha = .62 - up * .2; g.translate(x + 2.5 + up * 9, y + 4 + up * 15); g.rotate(a); g.drawImage(c.sh, c.x0 - 20, c.y0 - 20, c.bw + 40, c.bh + 40); g.restore();
        g.save(); g.translate(x, y); g.rotate(a); g.scale(1 + up * .03, 1 + up * .03); g.drawImage(c.im, c.x0, c.y0, c.bw, c.bh); g.restore(); });
      g.restore();
      const f = p > 8 ? 1 : pr(p, 1.2, .5, ease.outCubic), o = p > 8 ? 1 : 1 - pr(p, 0, .4, ease.inCubic);
      kan.forEach((e, i) => { const on = i === S.cur; e.style.clipPath = on ? `inset(0 0 ${(1 - f) * 100}% 0)` : i === from && o > 0 && p < 8 ? `inset(${(1 - o) * 100}% 0 0 0)` : 'inset(100% 0 0 0)'; }); two.forEach((e, i) => { e.style.opacity = i === S.cur ? pr(p, 1.7, .4) : 0; });
    };
  }, { seq:[[2.6, 1], [9, 2]], still:12.2 }),
};
