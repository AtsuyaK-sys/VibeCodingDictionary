
/* ================= 2. 巻きひげ → 空の状態から、最初の1つをつなぐ =================
   ひげは「さがす → とどく → 柱に巻く → 中ほどがばねになって縮む」の順。両端が留まったまま巻くので、まん中を境に巻く向きが逆になる */
const GEAR = [['体重計', '洗面所', '62.4', 'kg', 'けさ 6:40'], ['血圧計', '居間', '118/74', '', 'けさ 6:52'], ['歩数計', '玄関', '6,420', '歩', 'きょう']];
const VINE = `
<canvas aria-hidden="true"></canvas>
<div class="say"><p class="org">からだの記録</p><p class="ttl"></p><p class="txt"></p></div>
<ul class="gear">${GEAR.map(([a, b, v, u, t]) => `<li><button type="button" aria-pressed="false"><b>${a}</b><small>${b}</small><span class="off">つなぐ</span><span class="val"><em>${v}</em>${u}<i>${t}</i></span></button></li>`).join('')}</ul>`;
function vine(el){ return app(el, 'vine', 'からだの記録に機器をつなぐ画面', '機器のボタンを押すとつながり、もう一度押すと外れます。', VINE, (S) => {
  const cv = $(S.box, 'canvas'), W = S.box.clientWidth, H = S.box.clientHeight, g = canvas(cv, W, H), small = W < 640, li = $$(S.box, 'li'), btn = $$(S.box, 'li button'), ttl = $(S.box, '.ttl'), txt = $(S.box, '.txt'); S.size(S.box, li[0]);
  const X0 = small ? (W < 262 ? 20 : 26) : W * .372, PULL = small ? (W < 262 ? 8 : 14) : 104, INK = '#2a2c78', LIT = '#8c93f2', b0 = S.box.getBoundingClientRect(), pos = li.map(e => { const r = e.getBoundingClientRect(); return [r.left - b0.left, r.top - b0.top + r.height / 2, r.height]; }), pw = small ? 13 : 20, TN = small ? 2 : 4.5, CR = small ? 11 : 23;
  const V = GEAR.map((_, i) => ({ on:false, g:i ? 0 : 1, r:0, w:0, c:0, sp:Object.assign(new MX.Spring(0, 1.5, .42), {}), ph:i * 1.9, sag:0, base:[X0, pos[i][1] + (small ? 26 : 34) * (i === 2 ? -1 : i ? .2 : 1)] })); let act = 0;
  const seg = (P, w0, w1, col, dep) => { g.lineCap = 'round'; for (let i = 1; i < P.length; i++){ const k = i / P.length; g.strokeStyle = typeof col === 'function' ? col(P[i], k) : col; g.lineWidth = lerp(w0, w1, k); g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke(); } };
  const words = () => { const n = V.filter(v => v.done).length, b = V.findIndex(v => v.on && !v.done); btn.forEach((e, i) => { $(e, '.off').textContent = V[i].on && !V[i].done ? 'つないでいます' : 'つなぐ'; e.setAttribute('aria-label', `${GEAR[i][0]}、${GEAR[i][1]}。` + (V[i].done ? `${GEAR[i][2]}${GEAR[i][3]}、${GEAR[i][4]}。つなぐ` : V[i].on ? 'つないでいます' : 'つなぐ')); }); if (b >= 0){ ttl.innerHTML = `${GEAR[b][0]}を<br>つないで<br>います`; txt.textContent = 'ひげが柱に巻き付いたら、記録が届きます。'; return; } ttl.innerHTML = n === 0 ? 'まだ、何も<br>つながって<br>いません' : n === 3 ? '3つとも<br>つながり<br>ました' : `${n}つ<br>つながり<br>ました`; txt.textContent = n === 0 ? '使う機器を選ぶと、記録がここへ集まります。' : n === 3 ? '測ると、ひとりでにここへ届きます。' : 'ほかの機器も、選ぶだけでつながります。'; };
  const next = () => { if (V[act].on){ const j = V.findIndex(v => !v.on); if (j >= 0) act = j; } };
  function toggle(i){
    const v = V[i], q = (k) => k + i; v.on = !v.on; if (!v.on) v.done = false; btn[i].setAttribute('aria-pressed', v.on); words();
    if (v.on){ act = i; const r0 = v.r, w0 = v.w, c0 = v.c; 
      S.go(q('r'), 620, (k) => { v.r = lerp(r0, 1, k); }, { ease:ease.inOutCubic, done(){ S.go(q('w'), 620, (k) => { v.w = lerp(w0, 1, k); }, { ease:ease.inOutSine, done(){ v.done = true; words(); S.say(`${GEAR[i][0]}がつながりました。${GEAR[i][2]}${GEAR[i][3]}`); next(); v.sp.to = 1; btn[i].dataset.on = 1; S.go(q('c'), 1150, (k) => { v.c = lerp(c0, 1, k); }, { ease:ease.inOutSine }); } }); } }); }
    else { const r0 = v.r, w0 = v.w, c0 = v.c; S.say(`${GEAR[i][0]}を外しました。`); delete btn[i].dataset.on; v.sp.to = 0; S.stop(q('r')); S.stop(q('w')); act = i; S.go(q('c'), 520, (k) => { v.c = c0 * (1 - k); }, { done(){ S.go(q('w'), 380, (k) => { v.w = w0 * (1 - k); }, { done(){ S.go(q('r'), 600, (k) => { v.r = r0 * (1 - k); }); } }); } }); }
    S.kick(); }
  btn.forEach((b, i) => { b.onclick = () => toggle(i); const near = () => { if (!V[i].on) act = i; }; b.addEventListener('pointerenter', near); b.addEventListener('focus', near); });
  const pull = (i) => Math.max(-.12, V[i].sp.x) * PULL;   // 外した時の行き過ぎで、右のふちに当たらないように
  const peg = (i) => [pos[i][0] - pull(i) - pw * 1.2, pos[i][1]];
  const R0 = small ? clamp((pos[0][0] - X0 - 24) * .72, 24, 44) : 150;
  function tip(v, i, lag){ const p = v.ph - lag, G = v.g, c = [v.base[0] + R0 * .78 * G, v.base[1] - (small ? 6 : 8)]; return [c[0] + Math.cos(p) * R0 * .42 * G + 9 * (1 - G), c[1] + Math.sin(p) * R0 * .66 * G]; }
  function curve(i){   // ひげの中心線。さがす間は、先が輪をえがき、根元寄りほど遅れて曲がる
    const v = V[i], A = v.base, T0 = tip(v, i, 0), p = peg(i), T = [lerp(T0[0], p[0] - pw * .5, v.r), lerp(T0[1], p[1] + (small ? 9 : 13), v.r)], m = tip(v, i, .9), d = T[0] - A[0], C1 = [lerp(A[0] + (m[0] - A[0]) * .35, A[0] + d * .3, v.r), lerp(A[1] - R0 * .2 * v.g, A[1] - 12 * (1 - v.c), v.r)], C2 = [lerp(m[0], A[0] + d * .7, v.r), lerp(m[1], T[1] + 26 * (1 - v.c), v.r)], P = [], n = 220, r = CR * v.c, M = .5;
    for (let j = 0; j <= n; j++){ const s = j / n, a = (1 - s) ** 3, b = 3 * s * (1 - s) ** 2, c = 3 * s * s * (1 - s), e = s ** 3; let x = a * A[0] + b * C1[0] + c * C2[0] + e * T[0], y = a * A[1] + b * C1[1] + c * C2[1] + e * T[1], z = 1;
      if (r > .05){ const lv = L2(A, T), nx = -lv[1], ny = lv[0], q = Math.min(s, 1 - s) * 2, th = TAU * TN * q, env = clamp(Math.min(s, 1 - s) * 14) * (1 - .8 * Math.exp(-(((s - M) * 11) ** 2))), sg = s < M ? 1 : -1; x += nx * Math.sin(th) * r * env * sg + lv[0] * (1 - Math.cos(th)) * r * .42 * env * -sg * .9; y += ny * Math.sin(th) * r * env * sg; z = Math.cos(th) * v.c + (1 - v.c); }
      P.push([x, y, z]); }
    return P; }
  const L2 = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y) || 1; return [x / d, y / d]; };
  const pegs = (i) => { const [x, y] = peg(i), h = pos[i][2] * .84; return [x - pw / 2, y - h / 2, pw, h]; };
  function wrap(i, front){ const v = V[i]; if (v.w <= 0) return; const [x, y] = peg(i), n = 3.5, st = small ? 5.5 : 8, tot = Math.floor(n * 40 * v.w); g.lineCap = 'round'; for (let j = 1; j <= tot; j++){ const f = (q) => { const a = Math.PI + q / 40 * TAU; return [x + Math.cos(a) * pw * .74, y + (small ? 9 : 13) - q / 40 * st + Math.sin(a) * pw * .2, Math.sin(a)]; }, a = f(j - 1), b = f(j); if ((b[2] >= 0) !== front) continue; g.strokeStyle = front ? LIT : INK; g.lineWidth = small ? 3 : 5; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }
  const stem = layer(W, H, (q) => { q.strokeStyle = INK; q.lineCap = 'round'; q.lineWidth = small ? 6 : 11; q.beginPath(); const top = small ? pos[0][1] - 44 : -10; q.moveTo(X0 + (small ? 0 : -6), H + 10); q.bezierCurveTo(X0 + (small ? 4 : 22), H * .7, X0 - (small ? 5 : 20), H * .45, X0, top); q.stroke();
    const leafy = (x, y, s, a) => { q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s); q.fillStyle = INK; q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(8, -20, 26, -40, 20, -62); q.bezierCurveTo(44, -58, 52, -34, 50, -20); q.bezierCurveTo(74, -26, 92, -12, 102, 4); q.bezierCurveTo(84, 14, 66, 22, 50, 16); q.bezierCurveTo(48, 34, 34, 50, 14, 50); q.bezierCurveTo(20, 30, 6, 16, 0, 0); q.fill(); q.strokeStyle = '#fbf1b8'; q.lineWidth = 2; q.beginPath(); q.moveTo(2, 0); q.quadraticCurveTo(50, -6, 90, 3); q.moveTo(24, -3); q.quadraticCurveTo(28, -30, 24, -50); q.moveTo(24, 0); q.quadraticCurveTo(32, 20, 22, 40); q.stroke(); q.restore(); };
    if (small){ leafy(X0, top + 4, .34, -2.2); leafy(X0 + 1, H - 34, .34, 2.5); } else { leafy(X0 + 3, H * .86, .78, 2.75); leafy(X0 - 2, H * .18, .7, -2.7); leafy(X0 + 4, H * .965, .5, -.35); } });
  S.sim = (dt) => { let mv = false; V.forEach((v, i) => { v.ph += dt * TAU / 4.2 * (1 - v.r); v.g = MX.damp(v.g, v.on || v.r > .01 || i === act ? 1 : .0, 3.2, dt); v.sp.step(dt); if (Math.abs(v.sp.v) + Math.abs(v.sp.x - v.sp.to) > .004) mv = true; }); return mv; };
  const trail = [];
  S.draw = () => { g.clearRect(0, 0, W, H);
    // さがしている先の通り道
    const a = V[act]; if (!a.on && a.r < .02 && a.g > .6){ g.fillStyle = 'rgba(42,44,120,.38)'; for (let j = 1; j < 26; j++){ const p = tip(a, act, j * .19); g.globalAlpha = (1 - j / 26); g.beginPath(); g.arc(p[0], p[1], small ? 1.4 : 2.4, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    V.forEach((v, i) => { li[i].style.transform = `translateX(${-pull(i)}px)`; });
    V.forEach((v, i) => { wrap(i, false); const [x, y, w, h] = pegs(i); g.fillStyle = v.w > .9 ? '#d63d24' : '#f0573d'; g.beginPath(); g.roundRect(x, y, w, h, w / 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + w * .24, y + w * .6, w * .15, h - w * 1.2); wrap(i, true); });
    g.drawImage(stem, 0, 0, W, H);
    V.forEach((v, i) => { if (v.g < .03){ g.strokeStyle = INK; g.lineWidth = small ? 3 : 5; g.beginPath(); for (let j = 0; j < 40; j++){ const q = j / 39, an = q * 9, r = (small ? 7 : 13) * (1 - q * .8); g.lineTo(v.base[0] + (small ? 8 : 15) - Math.cos(an) * r, v.base[1] + Math.sin(an) * r); } g.stroke(); return; }
      const P = curve(i), w0 = small ? 4 : 8, w1 = small ? 2.6 : 5; if (v.c > .02){ const back = P.map(p => p[2] < .05), run = (b) => { g.lineCap = 'round'; for (let j = 1; j < P.length; j++) if (back[j] === b){ g.strokeStyle = b ? INK : mix('#2a2c78', '#8c93f2', clamp(.25 + P[j][2]) * v.c); g.lineWidth = lerp(w0, w1, j / P.length) * (b ? .9 : 1.05); g.beginPath(); g.moveTo(P[j - 1][0], P[j - 1][1]); g.lineTo(P[j][0], P[j][1]); g.stroke(); } }; run(true); run(false); } else seg(P, w0, w1, INK);
      if (v.r < .5 && v.w === 0){ const e = P[P.length - 1], d = L2(P[P.length - 9], e), rr = small ? 5 : 9, a0 = Math.atan2(d[1], d[0]); g.strokeStyle = INK; g.lineWidth = w1; g.beginPath(); for (let j = 0; j <= 20; j++){ const q = j / 20, an = a0 - Math.PI / 2 + q * 4.2 * (1 - v.r * 2), r = rr * (1 - q * .35); g.lineTo(e[0] - Math.cos(a0 - Math.PI / 2) * rr + Math.cos(an) * r, e[1] - Math.sin(a0 - Math.PI / 2) * rr + Math.sin(an) * r); } g.stroke(); } }); };
  words(); S.reset = () => { V.forEach((v, i) => { if (v.on) toggle(i); }); act = 0; };
  S.auto = [[2.6, () => S.tap(btn[0], () => toggle(0))], [7.6, () => S.tap(btn[2], () => toggle(2))], [14.2, () => S.tap(btn[0], () => toggle(0))], [15.4, () => S.tap(btn[2], () => toggle(2))], [16.6, () => { act = 0; }]]; S.period = 17.5;
}); }
IT.vine = { name:'ひげが支えをさがす空の画面', en:'Searching tendril empty state', wide:true, h:430, init:vine, tags:['空の状態', '接続', 'はじめの案内', '巻きひげ'],
  desc:'まだ何もない画面で、つるのひげが輪をえがいて支えをさがしています。機器を選ぶと、ひげが朱の柱へとどいて巻き付き、中ほどが左右で逆巻きの2つのばねになって、カードを手もとへ引き寄せます。もとはキュウリなどの巻きひげです。「待っている・つながる・手もとに来た」が1本の線で続くので、空の状態から最初の1つを足す場面、機器やサービスの接続に合います。',
  recipe:[['さがす', '先が4.2秒で1周。根元は先より遅れて曲がり、通り道を点で残す'], ['とどく', '0.62秒'], ['巻く', '0.62秒で柱に3周半。ここで初めて「つながりました」と出す'], ['縮む', '1.15秒。4.5巻き（せまい画面は2巻き）ずつの、逆向きの2つのばねになる'], ['カード', 'ばね（1秒に1.5回・減衰0.42）で104px（せまい画面は14px）近づく。少し行き過ぎて戻る'], ['色', 'レモン #fbf1b8・藍 #2a2c78・朱 #f0573d']],
  reduce:'ひげは動かず、外れた形か、つながった形にすぐ替わります。',
  prompt:'からだの記録アプリの、まだ機器が1つもつながっていない画面を作ってください。地はレモン色 #fbf1b8、線と文字は藍 #2a2c78、強い色は朱 #f0573d だけ。左に太いゴシック38pxで「まだ、何もつながっていません」、中央に藍のつるの茎（太さ11px、葉を3枚）、右に体重計・血圧計・歩数計の3枚のカード（292×100px）を縦に並べ、それぞれの左に朱の丸い柱を立てます。カード全体を aria-pressed 付きのボタンにします。何もつないでいない間、茎から出た1本のひげの先が、4.2秒で1周の楕円をえがいて支えをさがします。根元に近い所は先より少し遅れて曲がり、先は小さく巻き、通った道に薄い点を残します。まだ使わないひげは、茎に小さなうずで付けておきます。カードを選んだら：①0.62秒でひげの先が柱へとどく ②0.62秒で柱に3周半巻き付く（柱の後ろへ回る線は隠す）。この間の見出しは「体重計をつないでいます」。③巻き終わったら「1つつながりました」に替え、カードを藍に塗って数値（62.4kg）を出し、1.15秒かけて、ひげの中ほどを4.5巻きずつの2つのばねにします。両端が留まっているので、まん中を境に巻く向きを逆にします。同時に、カードと柱をばね（1秒1.5回、減衰0.42）で約100px引き寄せます。手前の線は明るい藍、奥の線は濃い藍で描き分けます。もう一度押すと、逆の順でほどけて外れます。幅が狭い時は、文を上、つるを左端、カードを右に置いてください。',
  code:`// 両端が留まったまま巻く：まん中 s = .5 を境に、巻く向きを逆にする
for (let j = 0; j <= 220; j++){
  const s = j / 220, half = Math.min(s, 1 - s) * 2;
  const th  = 2 * Math.PI * turns * half;                 // 端から数えた回転
  const dir = s < .5 ? 1 : -1;
  const env = Math.min(1, Math.min(s, 1 - s) * 14)        // 端は細く
            * (1 - .8 * Math.exp(-(((s - .5) * 11) ** 2))); // 逆になる所は、まっすぐ
  const p = bezier(s);
  p.x += n.x * Math.sin(th) * r * env * dir;
  p.y += n.y * Math.sin(th) * r * env * dir;
  p.front = Math.cos(th) > 0;                             // 手前と奥で色を変える
}` };
NOTE.vine = { source:[['巻きひげが巻くしくみ（両端が留まり、まん中で向きが逆になる）', 'https://softmath.seas.harvard.edu/publication/how-the-cucumber-tendril-coils-and-overwinds/']], checked:CK, verify:'さがす・巻く・逆向きの2つのばねになる、という順番を借りました。本物はもっとずっとゆっくりで、カードではなく茎のほうが支えへ引き寄せられます。秒数・巻き数・力の大きさは、見本のために決めた値です。機器と数値は架空です。' };
