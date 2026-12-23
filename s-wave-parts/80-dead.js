
/* ---------- 死水：見えない大波（2D・切り紙） ---------- 長さの1は、真水の層の厚さ。船の速さは表で決め、境目の波は力の式で解く */
items.push({ name:'死水：水面は平ら、下では大波', en:'Dead Water', h:460, wide:true, tags:['2D', '切り紙', '見えない波', '重さ'],
  desc:'氷のとけた真水が、重い塩水の上に薄く乗っている海があります。船がそこへ入ると、<b>2つの水の境目にだけ大きな波が立ち、力を取られて、船が急に進まなくなります</b>。水面はほとんど平らなままなので、乗っている人には理由が見えません。昔の船乗りは、これを「死水（しにみず）」と呼びました。煙の向きも見てください。速い時は横へ流れ、つかまると、ほぼ真上へ昇ります。静かな表と、大きく動く裏を1枚で見せる組み立ては、しくみの説明や、かくれた原因を伝える図に使えます。',
  init:(el) => MX.view2(el, (S) => {
    const { g, w, h, dpr } = S, nar = w < 600, PX = nar ? 29 : 46, VY = nar ? 58 : 60, SY = Math.round(h * (nar ? .45 : .43)), SX = w * (w < 300 ? .64 : nar ? .7 : .68), say = caption(S.box, 'mx-s-wave-dead');
    /* 境目の波：いろいろな長さの波に分けて、それぞれを「押されると揺れるばね」として進める。長い波ほど速い */
    const NM = 72, LX = 64, G = 3.07, W0 = .5, A = .8, K = [], W2 = [], P = [], ar = new Float64Array(NM), ai = new Float64Array(NM), br = new Float64Array(NM), bi = new Float64Array(NM);
    for (let n = 1; n <= NM; n++){ const k = TAU * n / LX; K.push(k); W2.push(G * k / (1 / Math.tanh(k) + 1 / Math.tanh(k * 4))); P.push(Math.exp(-k * k * W0 * W0 / 2) * W0 * Math.sqrt(TAU) * 2 / LX); }
    const CYC = 23, U0 = 3.6, U1 = .9, spd = (t) => track([[0, U0], [1, U0], [3.2, U1 * 1.1], [15.5, U1], [18.4, U0], [CYC, U0]], t, ease.inOutSine) + (t > 3.2 && t < 15.5 ? .14 * Math.sin((t - 3.2) * 2.2) * Math.exp(-(t - 3.2) * .16) : 0);
    const tab = [0]; for (let i = 1; i <= CYC * 60; i++) tab.push(tab[i - 1] + spd(i / 60) / 60); const DC = tab[CYC * 60], at = (t) => tab[Math.min(tab.length - 1, Math.round(t * 60))], B0 = at(.2), B1 = at(16.2);
    const lens = (x) => { const m = mod(x, DC); return sm(B0, B0 + 2.4, m) * (1 - sm(B1 - 2.4, B1, m)); };
    let X = 0, U = U0, T0 = 0, tip = 0; const puffs = []; let em = 0; const R = rng(21);
    const eta = (x) => { let s = 0; const c = Math.cos(K[0] * x), q = Math.sin(K[0] * x); let a = c, b = q; for (let i = 0; i < NM; i++){ s += ar[i] * a - ai[i] * b; const z = a * c - b * q; b = a * q + b * c; a = z; } return s; };
    const sim = (dt) => { T0 += dt; if (T0 >= CYC) T0 -= CYC; const u = spd(T0); tip = damp(tip, clamp((U - u) / dt * .03, -.045, .05), 3, dt); U = u; X += u * dt; const f0 = A * lens(X); for (let i = 0; i < NM; i++){ const f = f0 * P[i], c = Math.cos(K[i] * X), q = Math.sin(K[i] * X); br[i] = (br[i] - W2[i] * (ar[i] + f * c) * dt) * .9994; bi[i] = (bi[i] - W2[i] * (ai[i] - f * q) * dt) * .9994; ar[i] += br[i] * dt; ai[i] += bi[i] * dt; }
      em -= dt; if (em <= 0){ em = .26 + R() * .06; puffs.push({ x:X - .42, y:2.62, a:0, r:.13 + R() * .05, s:R() }); if (puffs.length > 26) puffs.shift(); } for (const p of puffs){ p.a += dt; p.y += dt * (.62 * Math.exp(-p.a * .22)); p.x += dt * .72; p.r += dt * .075; } };
    T0 = CYC - 1.8; X = at(T0) - DC; for (let i = 0; i < 60 * 3; i++) sim(1 / 60);
    S.sim = sim;
    /* 紙：繊維のむらを1枚だけ作り、全体に重ねる */
    const grain = sprite(w, h, dpr, (c) => { const r = rng(8); for (let i = 0; i < w * h / 34; i++){ const x = r() * w, y = r() * h, a = r() * TAU, l = 2 + r() * 7; c.strokeStyle = r() < .5 ? 'rgba(255,255,255,.055)' : 'rgba(20,16,10,.05)'; c.lineWidth = .6 + r() * .5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + r() * 2, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); } });
    // 紙1枚：下に影を3段、上のふちに白い切り口
    const sheet = (path, col, sh = 1, dy = -1) => { g.fillStyle = `rgba(12,20,28,${.085 * sh})`; for (const o of [7, 4, 2]){ g.save(); g.translate(o * .35, dy * o); path(); g.fill(); g.restore(); } g.fillStyle = col; path(); g.fill(); };
    // 横いっぱいの紙：影は、ふちに沿った太い線だけで作る（面で塗るより軽い）
    const wide = (path, col, sh = 1, end = h + 10) => { path(); g.lineJoin = 'bevel'; g.strokeStyle = `rgba(12,20,28,${.1 * sh})`; for (const o of [12, 6]){ g.lineWidth = o; g.stroke(); } g.lineTo(w + 40, end); g.lineTo(-20, end); g.closePath(); g.fillStyle = col; g.fill(); };
    const scene = (xs) => SX + (xs - X) * PX;
    const hill = (par, seed, base, amp, st) => () => { const o = X * PX * par; g.beginPath(); let on = 0; for (let x = -10; x <= w + st; x += st){ const q = Math.floor((x + o) / st), xx = q * st - o, v = Math.abs(noise(q * .37 + seed, seed)) * .7 + (hs(q, seed)) * .5; on++ ? g.lineTo(xx, base - amp * v) : g.moveTo(xx, base - amp * v); } }, hs = (q, s) => { const v = Math.sin(q * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
    const COL = ['#2c6c7b', '#215767', '#184454', '#113341'], DXP = nar ? 4 : 8, NX = Math.ceil(w / DXP) + 2;
    // 船は1枚の絵にしておき、毎回はそれを置くだけにする
    const SW = 5.4, SH = 4.6, SOX = 2.4, SOY = 3.6, boat = sprite(SW * PX, SH * PX, dpr * 1.25, (g) => { g.scale(PX, PX); g.translate(SOX, SOY);
      const hull = () => { g.beginPath(); g.moveTo(-2.0, -.78); g.bezierCurveTo(-1.2, -.5, .9, -.5, 1.9, -.86); g.bezierCurveTo(1.86, -.4, 1.66, .3, 1.24, .62); g.lineTo(-1.42, .62); g.bezierCurveTo(-1.76, .5, -1.86, .1, -1.8, -.2); g.closePath(); };
      g.fillStyle = 'rgba(12,20,28,.12)'; for (const o of [.12, .07]){ g.save(); g.translate(o * .5, -o); hull(); g.fill(); g.restore(); }
      // 帆柱と綱
      g.strokeStyle = '#4a3526'; g.lineCap = 'round'; for (const [x, H, r] of [[-1.15, 2.5, .05], [.05, 3.2, .06], [1.1, 2.8, .055]]){ g.lineWidth = r; g.beginPath(); g.moveTo(x, -.55); g.lineTo(x - .06, -H); g.stroke(); g.lineWidth = r * .8; for (const [a, b] of [[.62, .5], [.82, .36]]){ g.beginPath(); g.moveTo(x - b, -H * a - .02); g.lineTo(x + b, -H * a + .02); g.stroke(); g.fillStyle = '#efe4cc'; g.beginPath(); g.ellipse(x, -H * a + .05, b * .92, .065, .03, 0, TAU); g.fill(); } }
      g.lineWidth = .016; g.strokeStyle = 'rgba(60,44,32,.75)'; g.beginPath(); for (const [a, b, c, e] of [[1.9, -.86, 1.04, -2.75], [2.5, -1.08, 1.04, -2.1], [1.04, -2.75, 0, -3.1], [0, -3.1, -1.2, -2.4], [-1.2, -2.4, -2, -.78], [-.55, -.55, 0, -2.6], [.6, -.55, 0, -2.6]]){ g.moveTo(a, b); g.lineTo(c, e); } g.stroke();
      g.lineWidth = .06; g.strokeStyle = '#4a3526'; g.beginPath(); g.moveTo(1.7, -.8); g.lineTo(2.5, -1.08); g.stroke();
      // 煙突と甲板の家
      g.fillStyle = '#c4452b'; g.beginPath(); g.moveTo(-.56, -.5); g.lineTo(-.53, -1.55); g.lineTo(-.31, -1.55); g.lineTo(-.28, -.5); g.fill(); g.fillStyle = '#1b2a33'; g.fillRect(-.55, -1.62, .26, .17); g.fillStyle = '#e9dcc0'; g.beginPath(); g.roundRect(-1.02, -.98, .4, .45, .04); g.roundRect(.36, -.94, .52, .42, .04); g.fill(); g.fillStyle = '#1b2a33'; for (const x of [-.9, .46, .66]) g.fillRect(x, -.85, .12, .13);
      g.fillStyle = '#1f3038'; hull(); g.fill(); g.save(); hull(); g.clip(); g.fillStyle = '#c4452b'; g.fillRect(-2.2, .02, 5, 1); g.fillStyle = '#efe4cc'; g.fillRect(-2.2, -.04, 5, .06); g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(-2, -.8); g.bezierCurveTo(-1.2, -.52, .9, -.52, 1.9, -.88); g.lineTo(1.9, -.8); g.bezierCurveTo(.9, -.44, -1.2, -.44, -2, -.72); g.fill(); g.restore(); g.fillStyle = '#efe4cc'; for (let i = 0; i < 6; i++){ g.beginPath(); g.arc(-1.2 + i * .44, -.3, .045, 0, TAU); g.fill(); } });
    const ship = () => { g.save(); g.translate(SX, SY); g.rotate(tip); g.drawImage(boat, -SOX * PX, -SOY * PX, SW * PX, SH * PX); g.restore(); };
    // 煙の1つぶも、2色ぶんを絵にしておく
    const puff = ['#f7f0df', '#efe6d1'].map(col => sprite(80, 60, 1, (c) => { c.fillStyle = 'rgba(12,20,28,.07)'; c.beginPath(); c.arc(31.5, 24, 25, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(29, 28, 25, 0, TAU); c.arc(44, 34, 17.5, 0, TAU); c.fill(); }));
    S.frame = () => {
      g.fillStyle = '#eadfc8'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9653f'; g.beginPath(); g.arc(w * (nar ? .24 : .3), SY - (nar ? 62 : 70), nar ? 26 : 34, 0, TAU); g.fill();
      wide(hill(.06, 3, SY + 6, nar ? 74 : 92, nar ? 34 : 52), '#cdd2cb', .8, SY + 12); wide(hill(.14, 7, SY + 8, nar ? 44 : 54, nar ? 24 : 38), '#a9b9b7', .9, SY + 12);
      // 煙：丸い紙を重ねる
      for (const p of puffs){ const x = scene(p.x), y = SY - p.y * PX * .9 - 0; if (x < -60) continue; const r = p.r * PX * 1.2, f = 1 - sm(4.2, 6.4, p.a); if (f <= 0) continue; const z = r * f / 25; g.drawImage(puff[p.s < .5 ? 0 : 1], x - 29 * z, y - 28 * z, 80 * z, 60 * z); }
      // 境目の高さを、画面の横に並んだ点で求める
      const Y = [], Lz = []; for (let i = 0; i < NX; i++){ const xs = X + (i * DXP - DXP - SX) / PX, l = lens(xs); Lz.push(l); const e = eta(xs); Y.push((e > 0 ? .62 * Math.tanh(e * .8 / .62) : 1.4 * Math.tanh(e * .8 / 1.4)) * l); } const below = [0, 1, 2, 3].map(j => Y.map((_, i) => { const s = Math.max(0, i - j * 2), y = Y[Math.min(NX - 1, s)]; return SY + VY * lerp(.02, 1, Lz[i]) - y * VY * Math.pow(.74, j) + j * (h - SY - VY) * (nar ? .2 : .215); }));
      // 塩水のいちばん上の面は、真水が無い所では水面まで上がる
      const wave = (a) => () => { g.beginPath(); for (let i = 0; i < NX; i++){ const y = Math.max(SY, a[i]); i ? g.lineTo(i * DXP - DXP, y) : g.moveTo(-DXP, y); } };
      const flat = () => { g.beginPath(); g.moveTo(-10, SY); g.lineTo(w + 10, SY); };
      wide(flat, '#a5cfc6', 1.1); ship(); // 真水の紙を、船の手前にも半分だけ透かして重ねる
      g.fillStyle = 'rgba(165,207,198,.42)'; g.fillRect(SX - PX * 2.2, SY, PX * 4.4, PX); 
      below.forEach((a, j) => { wide(wave(a), COL[j], 1.25); g.strokeStyle = j ? 'rgba(210,232,226,.28)' : 'rgba(244,240,222,.95)'; g.lineWidth = j ? 1 : 2.2; g.beginPath(); for (let i = 0; i < NX; i++){ const y = Math.max(SY, a[i]); i ? g.lineTo(i * DXP - DXP, y) : g.moveTo(-DXP, y); } g.stroke(); });
      // 流氷：水面に浮いて、船の速さの目安になる
      for (let q = Math.floor((X - 18) / 3.1); q < (X + 9) / 3.1; q++){ const x = scene(q * 3.1 + hs(q, 2) * 1.8), W = (.35 + hs(q, 5) * .5) * PX, H = (.12 + hs(q, 9) * .16) * PX; const pth = () => { g.beginPath(); g.moveTo(x - W, SY + 3); g.lineTo(x - W * .8, SY - H * .7); g.lineTo(x - W * .1, SY - H); g.lineTo(x + W * .55, SY - H * .62); g.lineTo(x + W, SY + 3); g.lineTo(x + W * .5, SY + H * .9); g.lineTo(x - W * .6, SY + H * .8); g.closePath(); }; sheet(pth, '#f8f5ea', .8); }
      g.fillStyle = 'rgba(248,245,234,.9)'; g.fillRect(0, SY - .8, w, 1.8); 
      { const lx = nar ? 12 : 24; g.font = `700 ${nar ? 12 : 13}px ${FONT}`; const xs = X + (lx + 30 - SX) / PX, k = lens(xs); if (k > .9){ g.globalAlpha = sm(.9, 1, k); g.fillStyle = '#143b45'; g.fillText('真水', lx, SY + 18); g.globalAlpha = 1; } const bx = scene(Math.floor(X / DC) * DC + B0); for (const x of [bx, bx + DC * PX]) if (x > 60 && x < w + 90){ g.fillStyle = '#f3efdd'; g.textAlign = 'right'; g.fillText('ここから真水', x + 4, SY + 24); g.beginPath(); g.moveTo(x + 9, SY + 14); g.lineTo(x + 17, SY + 19); g.lineTo(x + 9, SY + 24); g.fill(); g.textAlign = 'left'; } g.fillStyle = '#e4efe9'; g.fillText('重い塩水', lx, h - (nar ? 12 : 16)); }
      g.drawImage(grain, 0, 0, w, h);
      const kn = U * 1.667, slow = U < 1.5, big = Math.max(...Y.slice(0, Math.ceil(SX / DXP))) - Math.min(...Y); say((lens(X) < .5 ? (U > 2.6 ? 'いつもの速さで進む' : '真水を抜けて、ふりほどく') : !slow ? (T0 > 10 ? '真水を抜けて、ふりほどく' : '下で、波が立ちはじめる') : big < .88 ? '下で、波が立ちはじめる' : '水面は平ら。下は大波') + `<small>速さ ${kn.toFixed(1)}ノット</small>`); };
  }, { still:9, cls:'mx-s-wave-sea', bg:'#eadfc8', label:'切り紙の海。平らな水面を行く船の下で、真水と塩水の境目にだけ大きな波が立ち、船の速さが落ちる' }),
  recipe:[['船の速さ', '毎秒3.6（真水の厚さの3.6倍）→ 2.2秒かけて 0.9 → 12秒つかまる → 3秒で元へ（数字の表示は 6.0 → 1.5ノット）。1周23秒'], ['境目の波', '72種類の長さの波を、1つずつばねとして解く。長い波ほど速く、真水と塩水の厚さは 1：4'], ['波の長さ', 'つかまった時で約3.4（真水の厚さが1）。画面では約155px'], ['下の紙', '境目から下へ4枚。1枚下がるごとに、波の高さを0.74倍、12pxうしろへずらす'], ['紙の影', '紙のふちに沿って、太さ12pxと6pxの薄い黒い線を重ねてから、紙を塗る'], ['色', '空 #eadfc8、真水 #a5cfc6、塩水 #2c6c7b〜#113341、赤 #c4452b']],
  reduce:'水面が平らなまま、下の波が大きく立った1枚で止めます。',
  prompt:`「水面は平らなのに、下の見えない波につかまって船が進まなくなる」場面を、切り紙の絵で作ってください。Canvas 2D、横から見た断面、1周23秒。
・紙を重ねた絵にする。空は #eadfc8 と朱色の丸い太陽、遠くの氷の山は灰色の紙2枚。海は、上に薄い真水の紙 #a5cfc6、下に重い塩水の紙4枚（#2c6c7b から #113341 へ暗く）。どの紙も、ふちに白い切り口と、薄い影を付ける。
・3本の帆柱と赤い煙突のある黒い船を、画面の右寄り3分の2に置く。船は動かさず、海と山の方を左へ流す（遠いほど遅く）。
・主役は、真水と塩水の「境目」の波。水面は最後まで平らな1本の線にする。境目だけに、船の真下のくぼみと、そのうしろへ続く大きな波を立てる。波は、真水の厚さの約3.4倍の長さで、高さは真水の厚さと同じくらい（山は水面まで届かせない）。真水の始まる所には「ここから真水」と書く。船と一緒について来る。
・時間：速く進んでいる（6ノット）→ 真水の層に入って1秒ほどで境目がくぼみ、2.2秒かけて1.5ノットまで落ちる。少し行きつ戻りつしながら12秒つかまる → 真水の層が終わると、波を置いて3秒で元の速さに戻る。
・急に遅くなる時は、船がわずかに前へ傾く。速さは、煙と氷でも見せる。速い時は煙が横へ流れ、つかまると、ほぼ真上へ昇る。水面の小さな氷は、水と一緒に流れる。
・左上に、今の段階を1行と、速さ（ノット）を出す。文は、時刻ではなく速さと、真水の上にいるかどうかで決める。`,
  code:`// 境目を、いろいろな長さの波に分けて解く（真水の厚さ1、塩水の厚さ4）
modes.forEach(m => {
  const w2 = 3.07 * m.k / (1 / Math.tanh(m.k) + 1 / Math.tanh(4 * m.k));
  const push = weight * m.shape * Math.cos(m.k * shipX);   // 船が真下を押し下げる
  m.v -= w2 * (m.a + push) * dt; m.a += m.v * dt;
});
const interfaceY = x => modes.reduce((s, m) => s + m.a * Math.cos(m.k * x) /* ＋sinの組 */, 0);
const surfaceY = x => 0;    // 水面は平らなまま` });
