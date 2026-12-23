/* ---------- 8. レーダー（2色刷り・網点） ---------- 線が通った網点だけを、その時の反射で書きかえる */
items.push({ grp:2, name:'船のレーダー：線が通った所だけ、新しくなる', en:'Radar Sweep in Two-Colour Print', h:470, wide:true, tags:['2D', '網点', '残像', '更新'],
  desc:'紺と橙の2色で刷った海図の上に、レーダーの丸い画面を重ねました。回る線が通ると、電波のはね返りがある所の網点が大きくなり、次に線が来るまで、だんだん小さくなります。白い船の輪郭が本当の場所、橙の点が画面に写った姿です。<b>写っているのは、いつも少し前の場所</b>で、島の向こう側に入った船は写りません。「最後に確かめたのはいつか」を濃さで見せる方法は、古くなったデータの表示にも使えます。',
  init:(el) => { let st; const stop = MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, R = nar ? w * .455 : h * .455, cx = nar ? w / 2 : w * .63, cy = nar ? R + 84 : h * .5, navy = '#1b2d52', org = '#f0572a', paper = '#efe5cd';
    // 海図：島2つと右の海岸。単位は、画面の円の半径
    const isl = [[-.3, -.3, .19, .1, -.75, 3], [.17, .55, .13, .085, .3, 9], [-1.72, .55, .42, .2, -.25, 21]].map(([x, y, a, b, q, sd]) => ({ x, y, p:[...Array(73)].map((_, i) => { const u = i / 72 * TAU, k = 1 + .34 * noise(Math.cos(u) * 1.6 + sd * 7, Math.sin(u) * 1.6 + sd), X = Math.cos(u) * a * k, Y = Math.sin(u) * b * k; return [X * Math.cos(q) - Y * Math.sin(q), X * Math.sin(q) + Y * Math.cos(q)]; }) })), coast = (y) => .68 + .2 * noise(y * 1.5 + 4, 2.2) + .05 * noise(y * 6, 8) + (nar ? 1.4 * sm(.75, 1.15, y) : 0);
    const path = (c, o, k) => { c.beginPath(); o.p.forEach(([x, y]) => c.lineTo(cx + (o.x + x * k) * R, cy + (o.y + y * k) * R)); c.closePath(); }, shore = (c, d) => { c.beginPath(); for (let y = -8; y <= h + 8; y += 3) c.lineTo(cx + (coast((y - cy) / R) + d) * R, y); c.lineTo(w + 9, h + 9); c.lineTo(w + 9, -9); c.closePath(); };
    const mk = sprite(w, h, 1, (c) => { c.fillStyle = '#fff'; for (const o of isl){ path(c, o, 1); c.fill(); } shore(c, 0); c.fill(); }), MD = mk.getContext('2d').getImageData(0, 0, mk.width, mk.height).data, land = (x, y) => x >= 0 && y >= 0 && x < mk.width && y < mk.height && MD[((y | 0) * mk.width + (x | 0)) * 4 + 3] > 120;
    const lit = (x, y) => { const d = Math.hypot(x, y) * R; let th = 0; for (let q = 4; q < d - 3; q += 1.5) if (land(cx + x * R * q / d, cy + y * R * q / d)) th += 1.5; return Math.exp(-th / (R * .035)); };
    const screen = (c, sp, r, ang, col) => { c.fillStyle = col; const L = Math.hypot(w, h); c.beginPath(); for (let i = -L; i < L; i += sp) for (let j = -L; j < L; j += sp){ const x = w / 2 + i * Math.cos(ang) - j * Math.sin(ang), y = h / 2 + i * Math.sin(ang) + j * Math.cos(ang); if (x < -3 || y < -3 || x > w + 3 || y > h + 3) continue; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); };
    const chart = sprite(w, h, dpr, (c) => { c.fillStyle = paper; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(27,45,82,.34)'; c.lineWidth = 1; for (const d of [-.09, -.21, -.38]){ shore(c, d); c.stroke(); } for (const k of [1.25, 1.6, 2.1]){ path(c, isl[2], k); c.stroke(); } for (const f of [() => shore(c, 0), () => path(c, isl[2], 1)]){ c.save(); f(); c.clip(); c.fillStyle = '#e2c9a0'; c.fillRect(0, 0, w, h); screen(c, 5, 1.15, .7, 'rgba(240,87,42,.6)'); c.restore(); f(); c.strokeStyle = navy; c.lineWidth = 2; c.stroke(); }
      c.strokeStyle = 'rgba(27,45,82,.2)'; c.lineWidth = 1; c.beginPath(); for (let x = cx % 90; x < w; x += 90){ c.moveTo(x, 0); c.lineTo(x, h); } for (let y = cy % 90; y < h; y += 90){ c.moveTo(0, y); c.lineTo(w, y); } c.stroke();
      // 円の外のふち：方位の目もり
      c.fillStyle = paper; c.beginPath(); c.arc(cx, cy, R * 1.085, 0, TAU); c.fill(); c.strokeStyle = navy; c.lineWidth = 1.6; c.stroke(); for (let a = 0; a < 360; a += 5){ const q = a * RAD, k = a % 30 ? (a % 10 ? 1.035 : 1.05) : 1.085; c.lineWidth = a % 30 ? 1 : 2.4; c.beginPath(); c.moveTo(cx + Math.cos(q) * R, cy + Math.sin(q) * R); c.lineTo(cx + Math.cos(q) * R * k, cy + Math.sin(q) * R * k); c.stroke(); }
      c.fillStyle = navy; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill(); c.save(); c.clip(); c.strokeStyle = '#111c36'; c.lineWidth = R * .0052; c.beginPath(); for (let a = 0; a < 360; a += .25){ const q = a * RAD; for (let k = .1; k < 1; k += .012) if (lit(Math.cos(q) * k, Math.sin(q) * k) < .3){ c.moveTo(cx + Math.cos(q) * R * k, cy + Math.sin(q) * R * k); c.lineTo(cx + Math.cos(q) * R, cy + Math.sin(q) * R); break; } } c.stroke(); c.fillStyle = '#34487a'; for (const o of isl){ path(c, o, 1); c.fill(); } shore(c, 0); c.fill(); c.strokeStyle = 'rgba(239,229,205,.3)'; c.lineWidth = 1; for (const k of [.25, .5, .75]){ c.beginPath(); c.arc(cx, cy, R * k, 0, TAU); c.stroke(); } c.restore(); });
    const grain = sprite(w, h, dpr, (c) => { const r = rng(5); for (let i = 0; i < w * h / 70; i++){ c.fillStyle = r() < .6 ? 'rgba(239,229,205,.16)' : 'rgba(27,45,82,.10)'; const s = .6 + r() * 1.3; c.fillRect(r() * w, r() * h, s, s); } });
    // 網点：角度の順に並べる。陸のはね返りは、手前ほど強く、奥はかげ
    const SP = nar ? 4.3 : 5.4, dots = [], A = 22 * RAD; for (let i = -R; i < R; i += SP) for (let j = -R; j < R; j += SP){ const x = i * Math.cos(A) - j * Math.sin(A), y = i * Math.sin(A) + j * Math.cos(A), d = Math.hypot(x, y); if (d > R - SP * .5 || d < 5) continue; const a = mod(Math.atan2(y, x), TAU); let th = 0; for (let q = 4; q < d; q += 1.5) if (land(cx + x / d * q, cy + y / d * q)) th += 1.5; dots.push({ x, y, d:d / R, a, vis:Math.exp(-th / (R * .035)), land:land(cx + x, cy + y), th, v:0 }); } dots.sort((p, q) => p.a - q.a);
    // 船：[始め, 終わり, 1回の秒, ずれ, 大きさ]。1隻目は島の向こうを通る
    const ships = [[-.98, .12, .2, -.97, 21, .2, 1], [-.96, .24, -.12, .98, 27, .3, .85], [.5, .84, .36, -.92, 33, .42, .9], [-.88, .75, .5, -.15, 30, .3, .9], [.1, -.98, .5, -.1, 25, .45, .95], [-.12, .97, -.62, .2, 31, .55, .9]].map(([x0, y0, x1, y1, T, o, k]) => ({ x0, y0, x1, y1, T, o, k, q:Math.atan2(y1 - y0, x1 - x0) })), pos = (s, t) => { const u = mod(t / s.T + s.o, 1); return [lerp(s.x0, s.x1, u), lerp(s.y0, s.y1, u)]; };
    let sw = -1.3, tm = -7, idx = 0, seen = 0, away = 99, seed = 1; const rr = rng(77);
    const step = (dt) => { tm += dt; const P = st && st.v === 1 ? 6 : 3, a0 = sw; sw += TAU / P * dt; const k = Math.exp(-dt / (P * .85)); for (const d of dots) d.v *= k; const now = ships.map(s => { const [x, y] = pos(s, tm), d = Math.hypot(x, y); return { d, a:mod(Math.atan2(y, x), TAU), k:s.k * lit(x, y) * (d < .97 ? 1 : 0) }; });
      if (now[0].k < .3 && now[0].d < .97) { seen = 0; away = 0; } else away += dt;
      const lo = mod(a0, TAU), sp = sw - a0; if (dots[idx] && idx >= dots.length) idx = 0; for (let n = 0; n < dots.length; n++){ const d = dots[idx]; if (mod(d.a - lo, TAU) > sp) break; idx = (idx + 1) % dots.length; let e = d.land ? clamp(1.15 - d.th / (R * .1)) * clamp(d.vis * 2.2 + .1) : 0; if (e > .06) e *= .75 + .4 * rr(); else e = 0; for (const s of now){ if (s.k < .05) continue; const da = mod(d.a - s.a + PI, TAU) - PI, dr = (d.d - s.d) * R; e += s.k * 1.5 * Math.exp(-((dr / (R * .03)) ** 2) - ((da / (4.4 * RAD)) ** 2)); } if (!d.land && rr() < .3 * Math.exp(-d.d * 9)) e += .5 * rr(); if (e > d.v) d.v = Math.min(1, e); } };
    { const lo = mod(sw, TAU); idx = Math.max(0, dots.findIndex(d => d.a >= lo)); for (let i = 0; i < 420; i++) step(1 / 60); }
    S.sim = (dt) => step(dt);
    const boat = (x, y, q, s, dash) => { g.save(); g.translate(x, y); g.rotate(q); g.beginPath(); g.moveTo(s, 0); g.quadraticCurveTo(s * .45, -s * .42, -s * .1, -s * .4); g.lineTo(-s * .85, -s * .34); g.lineTo(-s * .85, s * .34); g.lineTo(-s * .1, s * .4); g.quadraticCurveTo(s * .45, s * .42, s, 0); g.closePath(); if (dash) g.setLineDash([3, 3]); g.stroke(); g.setLineDash([]); g.restore(); };
    S.frame = (dt, t) => { g.drawImage(chart, 0, 0, w, h); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
      // 線のあとの尾：細くなっていく放射の線
      g.strokeStyle = '#5a70a6'; for (let i = 1; i < 16; i++){ const a = sw - i * 2.1 * RAD; g.lineWidth = 3.4 * (1 - i / 16); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
      // 島のかげ：船が中にいる時だけ、ふちを点線で
      g.fillStyle = org; g.beginPath(); for (const d of dots){ const r = SP * .74 * Math.sqrt(d.v); if (r < .55) continue; const x = cx + d.x + 1, y = cy + d.y + .6; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill();
      g.strokeStyle = paper; g.lineWidth = 3.2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(sw) * R, cy + Math.sin(sw) * R); g.stroke(); g.fillStyle = paper; g.beginPath(); g.arc(cx, cy, 5, 0, TAU); g.fill();
      g.lineWidth = 1.7; ships.forEach((s, i) => { const [x, y] = pos(s, tm), hid = lit(x, y) < .3; g.strokeStyle = paper; boat(cx + x * R, cy + y * R, s.q, nar ? 9 : 12, hid); }); g.restore();
      const [ax, ay] = pos(ships[0], tm), hid = away === 0; if (hid){ g.strokeStyle = paper; g.lineWidth = 1.5; g.beginPath(); g.arc(cx + ax * R, cy + ay * R, nar ? 17 : 23, 0, TAU); g.stroke(); }
      g.drawImage(grain, 0, 0, w, h);
      const say = hid ? '島のかげの船は、写らない' : away < 4 ? 'かげから出ると、また写る' : (nar ? '線が通ると、新しくなる' : '線が通った所だけ、新しくなる'); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = navy; fitF(g, say, nar ? 17 : 21, w - 70); const x0 = nar ? 14 : 24; const box = (x, y, s, hh) => { const m = g.measureText(s).width; g.fillStyle = paper; g.fillRect(x - 6, y - hh + 2, m + 12, hh + 6); g.fillStyle = navy; g.fillText(s, x, y); }; box(x0, nar ? 32 : 42, say, 20); g.font = `700 14px ${FONT}`;
      const L = nar ? [[14, cy + R * 1.085 + 34], [14, cy + R * 1.085 + 62], [14, cy + R * 1.085 + 90]] : [[24, 92], [24, 124], [24, 156]]; const tx = ['本当の船の場所', nar ? '小さい点ほど、古い姿' : '画面に写った姿（小さいほど古い）', '電波が届かない所の船']; L.forEach(([x, y], i) => { box(x + 48, y, tx[i], 15); g.fillStyle = navy; g.fillRect(x, y - 16, 36, 22); if (i === 1){ g.fillStyle = org; g.beginPath(); for (let k = 0; k < 5; k++){ const r = 3.6 - k * .7; for (const v of [-5, 1.5]){ g.moveTo(x + 6 + k * 6 + r, y - 4 + v); g.arc(x + 6 + k * 6, y - 4 + v, r, 0, TAU); } } g.fill(); } else { g.strokeStyle = paper; g.lineWidth = 1.6; boat(x + 17, y - 5, 0, 11, i === 2); } }); };
  }, { cls:'mx-s-meter-ppi', still:5, label:'紺と橙の2色刷りの海図に、レーダーの丸い画面。回る線が通ると橙の網点が大きくなり、島のかげに入った船は写らない' }); st = MX.panel(el, [['v', '1周の時間', ['3秒', '6秒']]]); return stop; },
  recipe:[['回る線', '1周3秒（6秒も選べる）。後ろに15本の細くなる線'], ['網点', '間隔5.4px・22度かたむけた格子。線が通った時に大きさを決め、1周で約30%の濃さまで弱まる'], ['船の写り方', '横に角度4.4度ずつ広がる。中心から遠い船ほど、横に長く写る'], ['かげ', '中心からの直線が陸を通った長さで、電波を弱める'], ['色', '紙 #efe5cd・紺 #1b2d52・橙 #f0572a']],
  reduce:'ほかの船と島が網点で写り、1隻だけが島のかげで写らない1枚で止めます。',
  prompt:`船のレーダー画面を、光る緑ではなく「2色刷りの海図」として Canvas 2D で作ってください。色は、紙 #efe5cd、紺 #1b2d52、橙 #f0572a だけ。光やぼかしは使わない。
・画面いっぱいに海図（海岸線・深さの線・うすい格子）。その上に、紺でぬった大きな円と、5度ごとの方位の目もり。円の中に、島2つと海岸を少し明るい紺で置き、島の向こうの電波が届かない扇形は、少し暗い紺にする。
・円の中には、22度かたむけた5.4px間隔の網点を並べておく。ふだんは大きさ0。回る線（1周3秒、紙の色）が通った瞬間だけ、その点の大きさを「今のはね返りの強さ」で決め直し、あとは次の1周までに約30%の濃さへ弱める。線が通っていない点は書きかえない。
・はね返り：陸は、中心に近い側のふちほど強い。中心からの直線が陸を通った分だけ電波を弱め、島の向こう側は写さない。船は、奥行きは短く、横は角度で4度ほど広がる。遠い船ほど横に長い弧になる。
・船は6隻、ゆっくり進む。本当の場所を紙の色の細い輪郭で、いつも描く。橙の点は前に線が通った時の場所なので、輪郭から少しおくれる。
・見せ場：1隻が島の向こうを通る。その間は輪郭を点線にして丸で囲み、「島のかげの船は、写らない」。出てきて線が通ると「かげから出ると、また写る」。
・印刷のように橙を1pxずらし、細かな紙の粒を重ねる。1周3秒と6秒を選べるボタン。スマホの幅では、見方の説明を円の下に置く。`,
  code:`for (const dot of dots) dot.v *= Math.exp(-dt / fade);     // 全部、少しずつ弱まる
while (sweepPassed(dots[next])) {                          // 線が通った点だけ
  const dot = dots[next];
  dot.v = Math.max(dot.v, echo(dot, now) * shadow(dot));    // 今のはね返りで書きかえる
  next = (next + 1) % dots.length;
}
circle(dot.x, dot.y, 4 * Math.sqrt(dot.v));                 // 濃さは、点の大きさで` });

