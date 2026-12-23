
/* ---- 4. シダの芽：付け根からほどけるうず（2D・銅版画） ---- */
items.fern = (el) => view2(el, (S) => {
  const { g, w:W, h:H } = S, log2 = Math.log, small = W < 600, cap = caption(S, '#33202e'), INK = '#33202e', RUST = '#b4502a', PAPER = '#f1e7d3';
  // 紙と、地面の彫り線は一度だけ描く
  const paper = document.createElement('canvas'), d = S.dpr; paper.width = W * d; paper.height = H * d;
  const GY = H - (small ? 40 : 46);
  { const p = paper.getContext('2d'), r = rng(8); p.scale(d, d); p.fillStyle = PAPER; p.fillRect(0, 0, W, H); for (let i = 0; i < W * H / 260; i++){ p.fillStyle = r() < .5 ? 'rgba(120,80,40,.07)' : 'rgba(255,255,255,.25)'; p.fillRect(r() * W, r() * H, 1 + r() * 2, 1); } }
  // 地面は横へ流れるので、くり返せる長さで持つ
  const SPAN = small ? 330 : 470, gw = SPAN, GD = d * 1.6, ground = document.createElement('canvas'); ground.width = gw * GD; ground.height = 90 * GD;
  { const p = ground.getContext('2d'), r = rng(21); p.scale(GD, GD); p.strokeStyle = INK; for (let k = 0; k < gw * 1.5; k++){ const y = 14 + pow(r(), 1.5) * 74, x = r() * gw, l = 6 + r() * 26; p.lineWidth = .5 + (y / 90) * 1.1; p.globalAlpha = .35 + y / 160; for (const o of [0, -gw]){ p.beginPath(); p.moveTo(x + o, y); p.quadraticCurveTo(x + o + l / 2, y - 2 + 4 * r(), x + o + l, y + 1.5); p.stroke(); } } p.globalAlpha = 1; for (let k = 0; k < gw / 5; k++){ const x = r() * gw, h = 3 + r() * 9; p.lineWidth = .9; p.beginPath(); p.moveTo(x, 17); p.quadraticCurveTo(x + 1, 14 - h / 2, x + (r() - .5) * 8, 16 - h); p.stroke(); } }
  const LEN = small ? 296 : 372, NP = 14, AX = 170, TT = 12;      // 12秒ごとに、右どなりの芽へ移る
  /* 芽の時刻 a（0で頭を出し、1で開ききる）。軸の各点の曲がりは「ほどける前線」がまだ来ていない所だけ、うずの曲がりになる */
  const X = new Float32Array(AX + 1), Y = new Float32Array(AX + 1), A = new Float32Array(AX + 1);
  function build(a, seed, dir){
    const grow = lerp(.5, 1, sm(-.12, .8, a)), L = LEN * grow, un = lerp(.17, 1.12, pow(clamp((a + .06) / .96), 1.25)), sink = 60 * (1 - sm(-.16, .1, a)), sway = .018 * sin(S.t * 1.5 + seed * 2) * a * (1 - sm(.7, DONE, a));
    let x = 0, y = 0, th = PI / 2 + dir * .1; const ds = L / AX;
    for (let i = 0; i <= AX; i++){ X[i] = x; Y[i] = y; A[i] = th; const s = i / AX, front = sm(un - .1, un + .03, s), rest = (1 - s) * L + 9 * grow, kc = 4.35 / rest, k = kc * front + (.0009 + .0021 * s) * (1 - front) * (1.1 - .3 * sin(seed)) + sway / 60; th -= dir * k * ds; x += cos(th) * ds; y += sin(th) * ds; }
    // 羽片：軸のその場所がほどけてから、付け根に近い物から順に、自分のうずをほどく
    const fine = new Path2D(), body = new Path2D(), spine = new Path2D(), curl = new Path2D();
    for (const side of [-1, 1]) for (let p = 0; p < NP; p++){ const s = .2 + .76 * p / NP, i = min(AX - 1, floor(s * AX)), px = X[i], py = Y[i], ta = A[i], o = clamp((un - s - .03) / .3 - .05 * (side > 0 ? 1 : 0)), oe = ease.inOutSine(o), full = LEN * .33 * pow(sin(PI * pow((s - .06) / .97, .72)), .85) + 6, l = full * lerp(.26 * (1 - .5 * s), 1, oe) * grow; if (l < 3 || (o <= 0 && side > 0)) continue;
      // 羽片の向き：閉じている間は軸に沿い、ほどけると外へ
      let a2 = ta + side * lerp(.5, 1.2 - .4 * s, oe), qx = px, qy = py; const n = o > .02 ? 13 : 9, h = l / n, un2 = lerp(-.1, 1.15, oe), pts = [];
      for (let j = 0; j <= n; j++){ pts.push(qx, qy, a2); const t = j / n, f2 = sm(un2 - .25, un2 + .03, t), rr = (1 - t) * l + 2.4, k = -side * (1.45 / rr) * f2 + side * -.0035 * (1 - f2); a2 += clamp(k * h, -1.1, 1.1); qx += cos(a2) * h; qy += sin(a2) * h; }
      const tgt = oe > .55 ? spine : curl; tgt.moveTo(pts[0], pts[1]); for (let j = 1; j <= n; j++) tgt.lineTo(pts[j * 3], pts[j * 3 + 1]);
      // 小羽片：先のとがった小さな葉。ほどけた所にだけ広がる
      const m = max(5, Math.round(l / (small ? 10.5 : 12.5))); for (let q = 1; q < m; q++){ const t = q / m, j = t * n, jj = floor(j), f = j - jj, ax = lerp(pts[jj * 3], pts[jj * 3 + 3], f), ay = lerp(pts[jj * 3 + 1], pts[jj * 3 + 4], f), aa = pts[jj * 3 + 2], wv = clamp((un2 - t) / .22), ll = min(l * .26, LEN * .76 / NP * .68) * pow(1 - t, .7) * (.35 + .65 * wv) + 1.2; if (wv <= 0) continue; for (const z of [-1, 1]){ const b = aa + z * lerp(.35, 1.02, wv), cx = cos(b), cy = sin(b), wd = ll * .4; body.moveTo(ax, ay); body.quadraticCurveTo(ax + cx * ll * .45 - cy * wd, ay + cy * ll * .45 + cx * wd, ax + cx * ll, ay + cy * ll); body.quadraticCurveTo(ax + cx * ll * .45 + cy * wd, ay + cy * ll * .45 - cx * wd, ax, ay); if (a > .75 && wv > .7 && ll > 7){ fine.moveTo(ax, ay); fine.lineTo(ax + cx * ll * .8, ay + cy * ll * .8); } } } }
    // 軸：太さを付けた1枚の帯。丸まった所は、片側に彫り線を入れて丸みを出す
    const rad = (s) => (small ? 5.6 : 7.4) * (.1 + .9 * pow(1 - s, .8)) * lerp(1.35, 1, sm(.02, .3, un - s)) * lerp(.8, 1, grow), P1 = new Path2D(); for (let i = 0; i <= AX; i++){ const r = rad(i / AX), nx = -sin(A[i]), ny = cos(A[i]); i ? P1.lineTo(X[i] + nx * r, Y[i] + ny * r) : P1.moveTo(X[i] + nx * r, Y[i] + ny * r); } for (let i = AX; i >= 0; i--){ const r = rad(i / AX), nx = -sin(A[i]), ny = cos(A[i]); P1.lineTo(X[i] - nx * r, Y[i] - ny * r); } P1.closePath();
    const hat = new Path2D(), hat2 = new Path2D(), sc = new Path2D(); for (let i = 1; i < AX; i++){ const s = i / AX, r = rad(s), nx = -sin(A[i]) * dir, ny = cos(A[i]) * dir; for (const h of [0, .5]){ const xx = lerp(X[i], X[i + 1], h), yy = lerp(Y[i], Y[i + 1], h); if (h && s < .4) continue; const ht = h ? hat2 : hat; ht.moveTo(xx + nx * r, yy + ny * r); ht.lineTo(xx + nx * r * -.15, yy + ny * r * -.15); }
      // さび色のうろこ：若い所ほど多く、ほどけると落ちて減る
      const e = i * 7.31 + seed * 3.1, keep = (1 - sm(-.1, .25, un - s)) * .55 * (s < .75 ? 1 : 0) + .15 * (s < .16 ? 1 : 0); if (keep > .12){ const hn = 5 + 6 * abs(sin(e * 3.7)); for (const z of un - s > .06 ? [-1, 1] : [1]) if (abs(sin(e * 1.9 + z)) < keep){ const ba = A[i] + z * (1.15 + .5 * sin(e)), sx = X[i] - sin(A[i]) * r * z * -1 * -1, sy = Y[i] + cos(A[i]) * r * z; sc.moveTo(X[i] - sin(A[i]) * r * z, Y[i] + cos(A[i]) * r * z); sc.lineTo(X[i] - sin(A[i]) * r * z + cos(ba) * hn, Y[i] + cos(A[i]) * r * z + sin(ba) * hn); } } }
    let x0 = 0, x1 = 0, y1 = 0; for (let i = 0; i <= AX; i++){ x0 = min(x0, X[i]); x1 = max(x1, X[i]); y1 = max(y1, Y[i]); } const reach = LEN * .34 * grow * sm(0, .25, un - .15) + 24;      // 絵の中で、線のある範囲
    return { x0:x0 - reach, x1:x1 + reach, y1:y1 + reach, body, fine, spine, curl, P1, hat, hat2, fk:sm(.75, DONE, a), sc, sink, tx:X[AX], ty:Y[AX] };
  }
  // 計算した形を (bx, 地面 by) に、z倍で描く。寄っても線が太りすぎないよう、線の太さは控えめに増やす
  function paint(g, f, bx, by, z){
    const w = pow(z, -.45); g.save(); g.beginPath(); g.rect(bx - 400 * z, by - 700 * z, 800 * z, 700 * z + 5); g.clip(); g.translate(bx, by + 4); g.scale(z, -z); g.translate(0, -f.sink); g.lineCap = 'round'; g.lineJoin = 'round';
    g.fillStyle = '#e0cda4'; g.fill(f.body); g.strokeStyle = INK; g.lineWidth = min((small ? .8 : .95) * w, 1 / z); g.stroke(f.body); if (f.fk > .05){ g.lineWidth = .5 * f.fk; g.stroke(f.fine); } g.lineWidth = 1.2 * w; g.stroke(f.spine); g.lineWidth = (small ? 2.4 : 2.9) * lerp(1, w, .5); g.stroke(f.curl); g.strokeStyle = '#e6d6b4'; g.lineWidth = (small ? .9 : 1.3) * lerp(1, w, .5); g.stroke(f.curl);
    g.fillStyle = '#efdfbb'; g.fill(f.P1); g.strokeStyle = INK; g.lineWidth = 1.3 * w; g.stroke(f.P1);
    g.lineWidth = (small ? .6 : .72) * w; g.stroke(f.hat); if (z > 1.5) g.stroke(f.hat2); g.strokeStyle = RUST; g.lineWidth = (small ? 1.4 : 1.7) * w; g.stroke(f.sc); g.restore();
  }
  // 開ききった葉は1回だけ絵にして、あとは貼る
  const DONE = .93, BX = small ? 170 : 220, BW = small ? 380 : 520, BH = LEN + 50, grown = new Map();
  function mature(id, seed){ let c = grown.get(id); if (!c){ c = document.createElement('canvas'); c.width = BW * d; c.height = BH * d; const q = c.getContext('2d'); q.scale(d, d); c.f = build(DONE, seed, 1); paint(q, c.f, BX, BH - 10, 1); grown.set(id, c); if (grown.size > 6) grown.delete(grown.keys().next().value); } return c; }
  /* 場面全体を自分の絵に描き、毎秒約30回だけ描き直す。カメラは、いまほどけている1本を画面いっぱいに追い、伸びた分だけ引く */
  const sc0 = document.createElement('canvas'); sc0.width = W * d; sc0.height = H * d; const q = sc0.getContext('2d');
  const ageOf = (k) => -.12 + (k + 1.6) * .1, room = GY - (small ? 62 : 26), ZM = small ? 2.4 : 3.3, fitZ = Array.from({ length:41 }, (_, i) => { const f = build(i / 40, 0, 1); let y = 0; for (let k = 0; k <= AX; k++) y = max(y, Y[k]); return min(ZM, room / (y - f.sink + 22)); }), zoomAt = (a) => { const k = clamp(a) * 40, i = min(39, floor(k)); return lerp(fitZ[i], fitZ[i + 1], k - i); };
  let odd = 0, last = -9;
  const scene = (t) => { const id = floor(t / TT), u = t - id * TT, pan = ease.inOutCubic(inv(10.2, 12, u)), bo = lerp(1, small ? 1.12 : 1.5, sm(.9, 3.2, u) * (1 - sm(6.2, 9.3, u))), z = exp(lerp(log2(zoomAt(ageOf(u)) * bo), log2(zoomAt(ageOf(0))), pan)), gy = Math.round(GY + room * (bo - 1)),      // bo：ほどけている間は、うずに寄って根元を画面の下へ送る
      mid = W * (small ? .5 : .5), lean = lerp(small ? 12 : 34, small ? 20 : 30, pan), camX = (id + pan) * SPAN + lean;
    const X0 = (wx) => mid + (wx - camX) * z;
    q.setTransform(d, 0, 0, d, 0, 0); q.drawImage(paper, 0, 0, W, H);
    for (let k = floor((camX - mid / z) / gw); X0(k * gw) < W; k++) q.drawImage(ground, X0(k * gw), gy - 12 * z, gw * z + .5, 90 * z);
    for (let k = id - 2; k <= id + 1; k++){ const a = ageOf(t - k * TT), x = X0(k * SPAN); if (a < -.12 || x < -BX * z || x > W + BX * z) continue; const seed = mod(k, 97) * 1.7; if (a >= DONE){ const c = mature(k, seed); q.drawImage(c, Math.round((x - BX * z) * d) / d, Math.round((gy - (BH - 10) * z) * d) / d, BW * z, BH * z); } else paint(q, build(a, seed, 1), x, gy, z); } };
  S.frame = (dt, t) => { odd ^= 1; if (odd || abs(t - last) > .05 || t < last){ last = t; scene(t); } g.drawImage(sc0, 0, 0, W, H); const u = mod(t, TT);
    if (u < 1.2) cap('かたく巻いた芽が、頭を出す'); else if (u < 8.8) cap('うずの付け根から、順にほどける', '横の羽も、小さなうずをほどく'); else if (u < 10.4) cap('先まで、ほどけた'); else cap('となりの芽へ'); };
}, { bg:'#f1e7d3', cls:'mx-c-plant-tall', still:4, label:'シダの芽のうずが、付け根から順にほどけて葉になる。いま伸びている1本を、カメラが追う' });
def.fern = { name:'シダのうずがほどける', en:'Fern Fiddlehead Unrolling', h:440, tags:['2D', '銅版画', '順にほどける'],
  desc:'ぐるぐる巻きの芽が、<b>付け根の側からだけ</b>まっすぐになり、うずは先へ先へと追いやられて小さくなります。軸がほどけた所では、横の羽も自分の小さなうずをほどきます。カメラは1本の芽を画面いっぱいに追い、伸びた分だけ引いていきます。巻いた物を広げる登場や、大きい動きの中で小さい動きをくり返す見せ方の手本です。',
  recipe:[['一周', '12秒（ほどける 0〜9.6／となりの芽へ 10.2〜12）'], ['うず', '曲がりの強さ = 4.35 ÷ 先までの残りの長さ（先ほどきつく巻く。約2.6回転）'], ['ほどける順', '軸の付け根 → 先。横の羽は、軸のその場所がほどけてから'], ['横の羽', '片側14本。1本ごとに小さなうずと小さな葉'], ['カメラ', '始めは 3.3倍（狭い画面 2.4倍）。芽が伸びた分だけ引き、開ききった所で約1倍']],
  reduce:'うずが半分ほどほどけた芽の1枚で止まります。',
  prompt:'シダの芽がほどけて葉になる様子を、古い植物図鑑の銅版画のような 2D キャンバスの見本にしてください。\n・絵：紙の色 #f1e7d3、線はこげ紫 #33202e、うろこの毛だけさび色 #b4502a。塗りつぶしは使わず、軸の片側に細い線を並べて丸みを出します。地面は横の短い彫り線と、短い草。\n・見せ方：主役は、いまほどけている1本です。いつも画面のまん中に置き、始めは3.3倍に寄って、うずを大きく見せます。芽が伸びた分だけカメラを引きますが、3〜6秒は芽の高さの約3分の2だけが入る寄りにして、根元は画面の下へ送ります。9.6秒で開ききった時に等倍で全体を見せます。そのあと1.8秒でとなりの若い芽へ移りながら寄り、12秒でくり返します。芽はすべて同じ形なので、切れ目は見えません。寄っている間も、線は太くなりすぎないように、太さを倍率の約0.55乗で増やします。\n・軸の計算：軸を170個の短い線に分け、付け根から向きを足していきます。「ほどける前線」より先の部分は、曲がりの強さ = 4.35 ÷（そこから先までの残りの長さ＋9）。先ほどきつく巻き、約2.6回転のうずになります。前線より手前はほとんどまっすぐ。前線を付け根から先へ動かすと、うずが小さくなりながら上へ運ばれます。軸は付け根を太く、先を細く。長さも半分から全長までのばします。\n・横の羽：軸の左右に14本ずつ。軸のその場所がほどけた少しあとに、同じ式の小さなうずを付け根からほどきます。ほどけた所にだけ、小さな葉を左右に開きます。葉どうしは重ねず、すき間を見せます。\n・さび色の毛は、うずの外側に多く、ほどけると減らします。\n・軽くする工夫：開ききった葉は1回だけ絵にして、あとは貼るだけにします。場面全体を別の canvas に毎秒約30回描き、毎コマはそれを貼ります。\n・スマホの幅では、芽を全長296pxに小さくし、始めの倍率を2.4倍にします。',
  code:'// 付け根から順に、向きを足していく。前線より先だけが、うずの曲がり\nfor (let i = 0; i <= N; i++) {\n  const s = i / N, coiled = smoothstep(front - .1, front + .03, s);\n  const curl = 4.35 / ((1 - s) * length + 9);      // 先ほどきつい\n  angle -= (curl * coiled + .002 * (1 - coiled)) * step;\n  x += Math.cos(angle) * step; y += Math.sin(angle) * step;\n}\n// 横の羽は、軸のその場所がほどけてから始める\nconst open = clamp((front - s0 - .03) / .3);' };
note.fern = { source:[['Ferns unfurl in a curious seasonal dance（Portsmouth Herald・Yahoo News 掲載、英語。うずの内と外の伸び方）', 'https://www.yahoo.com/news/essence-spring-ferns-unfurl-curious-090101552.html'], ['シダの葉の育ち方（PMC3761161、英語）', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3761161']], verify:'うずの内と外で細胞の伸びる速さがちがい、ゆっくりほどけることは資料のとおりです。本物は日の単位で進みます。うずの式・羽の数・時間は見本用に決めました。' };
