exec(open('ed1.py',encoding='utf8').read().split('# ---------- ハエトリソウ')[0])
p='80-fluff.js'; s=load(p)
s=R(s,"R = small ? 74 : 92,","R = small ? 74 : 92, RD = R * .29,",      # 面積をそろえた円板の半径
"let vort = [], phase = 0,","let fall = 0, rise = 0, spin = 0, vort = [], phase = 0,",
"v += U * (tab[k] * lerp(.62, .55, mixS) + .34 * front); u += U * .5 * front * x / R; }","const w = 1 - mixS; v += U * w * (tab[k] * .62 + .34 * front); u += U * .5 * w * front * x / R; }\n      if (mixS > .02 && abs(x) < RD * 3.5 && y < RD * 3 && y > -RD * 8){ const dx = x / RD, dy = y / RD, front = exp(-(dx * dx + pow((dy - .4) / .7, 2)) * 1.1); v += U * mixS * (.72 * exp(-dx * dx) * (dy < .1 ? exp(min(0, dy + 2) * .35) : 0) + .5 * front); u += U * .6 * mixS * front * dx; }",
"U = U0 * lerp(1, 1.4, mixS);","U = U0 * lerp(1, 2, mixS); fall += dt * (1 + mixS); rise += dt * .22 * mixS; spin += dt * 3.6;",
"vort.push({ x:side * R * .82, y:-R * .18, g:-side * U * R * .85, c:.3, free:true, a:0 })","vort.push({ x:side * RD * .9, y:-RD * .5, g:-side * U * RD * 1.1, c:.13, free:true, a:0 })",
"q.x += dt * (-q.x * .35 * grow + side * 0); q.c = .3 + q.a * .1;","q.x += dt * q.x * .25 * grow; q.c = .13 + q.a * .1;",
"m = R * (q.free ? .62 : .56)","m = q.free ? R * (.24 + q.a * .1) : 0",
)
# 遠くの層：背景は動かさず、花の頭だけを上へ流す
i=s.index("      if (!small){ if (abs(t - headT)"); j=s.index("      // 煙の筋",i)
s=s[:i]+"""      g.drawImage(bg, 0, 0, W, H);
      if (!small) for (const [x, v, k, y0] of [[.115, 17, 0, .62], [.93, 9, 1, 1.2]]){ const c = tall[k], per = H + c.lh, y = Math.round(mod(y0 * H + 130 * (k ? .6 : 1) - fall * v, per) - (c.lh - H) - 0) + (c.lh - H); g.drawImage(c, Math.round(x * W - c.lw / 2), y - (y > H ? per : 0), c.lw, c.lh); }
"""+s[j:]
s=R(s,", far = small ? null : canvas(W, H, () => {}), hq = far && far.getContext('2d'); let turn = 0, side2 = 0, headT = -9;",", tall = small ? [] : [1, .6].map(k => { const w = 240 * k, h = 640 * k, c = canvas(w, h, q => { q.scale(k, k); q.globalAlpha = k > .8 ? .55 : .35; const a = q.createLinearGradient(0, 120, 0, 640); a.addColorStop(0, '#5e7a52'); a.addColorStop(.6, '#5e7a52'); a.addColorStop(1, 'rgba(94,122,82,0)'); q.strokeStyle = a; q.lineWidth = 7; q.beginPath(); q.moveTo(120, 120); q.bezierCurveTo(128, 300, 96, 440, 116, 640); q.stroke(); q.drawImage(heads, 0, 0, 240, 240); }); c.lw = w; c.lh = h; return c; }); let turn = 0, side2 = 0;",
"y = mod(f.y + t * .012 -","y = mod(f.y + t * .012 - rise * (.7 + f.s) -",
"const tgt = inV > .02 ? hot[a > .6 ? 1 : 0]","const tgt = inV ? hot[a > .6 ? 1 : 0]",
"      // 種と毛\n","""      // 渦の輪：輪の芯のまわりを回る短い弧を、ぐるりと並べる。奥は細くうすく、手前は太く。立体の輪だと分かる
      const rk = 1 - mixS * 1.6; if (rk > .02){ const back = new Path2D(), front = new Path2D(), r0 = SEP * R * (1 + .02 * sin(phase * 2.1)), rho = R * .33, cy = -GAP * R, NR = small ? 14 : 18; for (let i = 0; i < NR; i++){ const f = (i + .5) / NR * TAU, cf = cos(f), sf = sin(f), q = sf > 0 ? front : back; for (let z = 0; z < 2; z++) for (let k = 0; k <= 5; k++){ const b = spin + i * 2.4 + z * PI + k * .2, e = r0 + rho * cos(b), x = e * cf, y = cy - rho * .95 * sin(b) + e * sf * .3; k ? q.lineTo(x, y) : q.moveTo(x, y); } }
        g.save(); g.translate(CX + tilt * R * .9, CY); g.lineCap = 'round'; g.strokeStyle = '#ffb05c'; g.globalAlpha = .38 * rk; g.lineWidth = small ? 1.2 : 1.5; g.stroke(back); g.globalAlpha = .3 * rk; g.lineWidth = small ? 7 : 9; g.beginPath(); g.ellipse(0, cy, r0, r0 * .3, 0, 0, TAU); g.stroke(); g.globalAlpha = .95 * rk; g.lineWidth = small ? 2 : 2.5; g.stroke(front); g.restore(); }
      // 種と毛
""",
"g.ellipse(0, -R * .14, R * .98, R * .13, 0, 0, TAU); g.fill(); g.fillStyle = '#b9a67e'; g.beginPath(); g.ellipse(0, -R * .10, R * .98, R * .13, 0, 0, PI); g.fill();","g.ellipse(0, -4, RD, RD * .24, 0, 0, TAU); g.fill(); g.fillStyle = '#b9a67e'; g.beginPath(); g.ellipse(0, -4, RD, RD * .24, 0, 0, PI); g.ellipse(0, 0, RD, RD * .24, 0, PI, 0, true); g.fill(); g.setLineDash([3, 5]); g.strokeStyle = 'rgba(246,239,224,.55)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, -4, R, R * .2, 0, 0, TAU); g.stroke(); g.setLineDash([]);",
"cap('すき間をふさぐと、渦がはがれる', '左右交互にはがれて、ゆれながら速く落ちる')","cap('同じ面積の円板では、渦がはがれる', '同じ重さなら、約2倍の速さで落ちる')",
"['綿毛（すき間だらけ）', 'ふさがった円板']","['綿毛（すき間だらけ）', '同じ面積の円板']",
"「ふさがった円板」に変えると、渦は左右交互にはがれて流れ去り、ゆれながら速く落ちます。","毛をすき間なく集めると、直径が約3割の小さな円板にしかなりません。「同じ面積の円板」に変えると、渦は次々にはがれて流れ去り、同じ重さでも約2倍の速さで、ゆれながら落ちます（点線は、綿毛の大きさ）。",
"['渦の輪の位置', '綿毛の半径の 1.26倍だけ上（左右の渦は、輪を縦に切った形）'], ['円板の渦', '0.52秒ごとに、左右交互に1つはがれる'], ['落ちる速さの矢印', '綿毛 1 ： 円板 2（見本用の比）']","['渦の輪の位置', '綿毛の半径の 1.26倍だけ上。だ円の輪に、回る短い弧を18本ずつ並べる'], ['円板の大きさ', '綿毛の直径の 0.29倍（綿毛は囲む円の約8%しか面積が無いので、√0.084）'], ['円板の渦', '0.52秒ごとに1つはがれる'], ['落ちる速さの矢印', '綿毛 1 ： 円板 2（面積あたりの抗力が4倍、抗力は速さの2乗に比例、として √4）']",
"渦の中心は、綿毛の半径の1.26倍だけ上、左右に0.56倍の所。左右とも、内側が下向き、外側が上向きに回ります。渦は綿毛にくっつけず、その場に止めます。","渦の中心は、綿毛の半径の1.26倍だけ上、左右に0.56倍の所。左右とも、内側が下向き、外側が上向きに回ります。渦は綿毛にくっつけず、その場に止めます。\\n・渦の輪：左右の渦は、1つの輪を縦に切った形です。だ円の輪（横：縦 = 1：0.3）の芯のまわりに、同じ向きに回る短い弧を18か所へ並べ、橙 #ffb05c で描きます。奥の半分は細くうすく、手前は太くして、めがねではなく立体の輪に見せます。",
"ふつうの筋はうすい青緑、渦の中の筋だけ太くして橙 #ffb05c にします。","筋はうすい青緑。円板からはがれた渦の中の筋だけ、太い橙にします。",
"・ボタン「綿毛（すき間だらけ）／ふさがった円板」：円板にすると、止まっていた渦の輪が消え、0.52秒ごとに円板の左右のふちから交互に渦がはがれて、上へ流れ去ります。はがれるたびに円板が少しかたむきます。","・ボタン「綿毛（すき間だらけ）／同じ面積の円板」：比べるのは、毛の面積の合計と同じ面積・同じ重さの円板です。直径は綿毛の0.29倍にし、綿毛の大きさを点線のだ円で残します。円板にすると、止まっていた渦の輪が消え、0.52秒ごとに円板のふちから渦がはがれて上へ流れ去り、円板が少しかたむきます。風の筋と、遠くの花や綿毛が上へ流れる速さも2倍にします。",
"verify:'綿毛から離れて止まる渦の輪ができること、毛が約100本あることは資料のとおりです。流れは見た目用の簡単な式で、落ちる速さの比・円板の渦の間隔は見本用の値です。'","verify:'論文の本文で、綿毛から離れて止まる渦の輪ができること、綿毛の空き率が約0.92であること、面積あたりの抗力が円板の4倍を超えること、円板では速くなると渦がはがれることを確かめました。円板の直径0.29倍と速さ約2倍は、この値から計算した見積もりです。同じ直径の円板と比べた話ではありません（それなら円板のほうが遅く落ちます）。円板の渦の形と間隔は簡単にした絵で、本物は立体的にはがれます。'",
"['A separated vortex ring underlies the flight of the dandelion（Cummins ほか、Nature 2018、英語）', 'https://strathprints.strath.ac.uk/id/eprint/79669']","['A separated vortex ring underlies the flight of the dandelion（Cummins ほか、Nature 2018、英語。本文のPDFもここから読める）', 'https://strathprints.strath.ac.uk/id/eprint/79669']")
save(p,s)

p='40-fern.js'; s=load(p)
i=s.index("  const SPAN = small ? 210"); j=s.index("  const LEN = small",i)
gr=s[i:j]
gr=R(gr,"SPAN = small ? 210 : 330, gw = SPAN * 2,","SPAN = small ? 330 : 470, gw = SPAN, GD = d * 1.6,","ground.width = gw * d; ground.height = 90 * d;","ground.width = gw * GD; ground.height = 90 * GD;","p.scale(d, d)","p.scale(GD, GD)")
s=s[:i]+gr+s[j:]
i=s.index("  const LEN = small"); j=s.index("  /* 芽の時刻 a",i)
s=s[:i]+"  const LEN = small ? 296 : 372, NP = 14, AX = 170, TT = 12;      // 12秒ごとに、右どなりの芽へ移る\n"+s[j:]
s=R(s,"const set = () => ({ fine:new Path2D(), body:new Path2D(), spine:new Path2D(), curl:new Path2D() }), sets = [set(), set()], view = LR / Z + 8;      // sets[1]：拡大窓に入る、先に近い羽だけ","const fine = new Path2D(), body = new Path2D(), spine = new Path2D(), curl = new Path2D();",
"      const { fine, body, spine, curl } = sets[hypot(px - X[AX], py - Y[AX]) < view + l ? 1 : 0];\n","",
"sets, P1, hat, hat2,","body, fine, spine, curl, P1, hat, hat2,",
"wd = ll * .27;","wd = ll * .4;","ll = min(l * .24, LEN * .76 / NP * .62)","ll = min(l * .26, LEN * .76 / NP * .68)")
i=s.index("  // 計算した形を (bx, 地面) に描く"); j=s.index("  // 開ききった葉は1回だけ",i)
s=s[:i]+"""  // 計算した形を (bx, 地面 by) に、z倍で描く。寄っても線が太りすぎないよう、線の太さは控えめに増やす
  function paint(g, f, bx, by, z){
    const w = pow(z, -.45); g.save(); g.beginPath(); g.rect(bx - 400 * z, by - 700 * z, 800 * z, 700 * z + 5); g.clip(); g.translate(bx, by + 4); g.scale(z, -z); g.translate(0, -f.sink); g.lineCap = 'round'; g.lineJoin = 'round';
    g.fillStyle = '#e0cda4'; g.fill(f.body); g.strokeStyle = INK; g.lineWidth = (small ? .8 : .95) * w; g.stroke(f.body); if (f.fk > .05){ g.lineWidth = .5 * f.fk; g.stroke(f.fine); } g.lineWidth = 1.2 * w; g.stroke(f.spine); g.lineWidth = (small ? 2.4 : 2.9) * lerp(1, w, .5); g.stroke(f.curl); g.strokeStyle = '#e6d6b4'; g.lineWidth = (small ? .9 : 1.3) * lerp(1, w, .5); g.stroke(f.curl);
    g.fillStyle = '#efdfbb'; g.fill(f.P1); g.strokeStyle = INK; g.lineWidth = 1.3 * w; g.stroke(f.P1);
    g.lineWidth = (small ? .6 : .72) * w; g.stroke(f.hat); if (z > 1.5) g.stroke(f.hat2); g.strokeStyle = RUST; g.lineWidth = (small ? 1.4 : 1.7) * w; g.stroke(f.sc); g.restore();
  }
"""+s[j:]
s=R(s,"paint(q, c.f, BX, BH - 10, false);","paint(q, c.f, BX, BH - 10, 1);","開ききった葉は1回だけ絵にして、あとは絵を少し傾けて使う","開ききった葉は1回だけ絵にして、あとは貼る")
i=s.index("  // 拡大窓：いまほどけている"); j=s.index("}, { bg:'#f1e7d3'",i)
s=s[:i]+"""  /* 場面全体を自分の絵に描き、毎秒約30回だけ描き直す。カメラは、いまほどけている1本を画面いっぱいに追い、伸びた分だけ引く */
  const sc0 = document.createElement('canvas'); sc0.width = W * d; sc0.height = H * d; const q = sc0.getContext('2d');
  const ageOf = (k) => -.12 + (k + 1.6) * .1, room = GY - (small ? 62 : 26), ZM = small ? 2.3 : 2.7, fitZ = Array.from({ length:41 }, (_, i) => { const f = build(i / 40, 0, 1); let y = 0; for (let k = 0; k <= AX; k++) y = max(y, Y[k]); return min(ZM, room / (y - f.sink + 22)); }), zoomAt = (a) => { const k = clamp(a) * 40, i = min(39, floor(k)); return lerp(fitZ[i], fitZ[i + 1], k - i); };
  let odd = 0, last = -9;
  const scene = (t) => { const id = floor(t / TT), u = t - id * TT, pan = ease.inOutCubic(inv(10.2, 12, u)), z = exp(lerp(log2(zoomAt(ageOf(u))), log2(zoomAt(ageOf(0))), pan)), mid = W * (small ? .5 : .5), lean = lerp(small ? 26 : 34, small ? 22 : 30, pan), camX = (id + pan) * SPAN + lean;
    const X0 = (wx) => mid + (wx - camX) * z;
    q.setTransform(d, 0, 0, d, 0, 0); q.drawImage(paper, 0, 0, W, H);
    for (let k = floor((camX - mid / z) / gw); X0(k * gw) < W; k++) q.drawImage(ground, X0(k * gw), GY - 12 * z, gw * z + .5, 90 * z);
    for (let k = id - 2; k <= id + 1; k++){ const a = ageOf(t - k * TT), x = X0(k * SPAN); if (a < -.12 || x < -BX * z || x > W + BX * z) continue; const seed = mod(k, 97) * 1.7; if (a >= DONE){ const c = mature(k, seed); q.drawImage(c, Math.round((x - BX * z) * d) / d, Math.round((GY - (BH - 10) * z) * d) / d, BW * z, BH * z); } else paint(q, build(a, seed, 1), x, GY, z); } };
  S.frame = (dt, t) => { odd ^= 1; if (odd || abs(t - last) > .05 || t < last){ last = t; scene(t); } g.drawImage(sc0, 0, 0, W, H); const u = mod(t, TT);
    if (u < 1.2) cap('かたく巻いた芽が、頭を出す'); else if (u < 8.8) cap('うずの付け根から、順にほどける', '横の羽も、小さなうずをほどく'); else if (u < 10.4) cap('先まで、ほどけた'); else cap('となりの芽へ'); };
"""+s[j:]
s=R(s,"const { g, w:W, h:H } = S, small","const { g, w:W, h:H } = S, log2 = Math.log, small",
"右ほど若い芽が並ぶ' });","いま伸びている1本を、カメラが追う' });",
"右ほど若い芽なので、開いていく順番が1枚の絵に並びます。丸い窓は、いまのうずを約2倍で追いかけます。巻いた物を広げる登場や、大きい動きの中で小さい動きをくり返す見せ方の手本です。","カメラは1本の芽を画面いっぱいに追い、伸びた分だけ引いていきます。巻いた物を広げる登場や、大きい動きの中で小さい動きをくり返す見せ方の手本です。",
"['芽の間隔', '9秒に1本。地面ごと左へ流れる']","['一周', '12秒（ほどける 0〜9.6／となりの芽へ 10.2〜12）']",
"['拡大窓', '広い画面 2.35倍／狭い画面 2倍']","['カメラ', '始めは 2.7倍（狭い画面 2.3倍）。芽の高さに合わせて、約1倍まで引く']",
"うずが半分ほどほどけた芽と、開いた葉が並んだ1枚で止まります。","うずが半分ほどほどけた芽の1枚で止まります。",
"・並べ方：同じ形の芽が9秒に1本、右の地面から頭を出し、地面ごと左へゆっくり流れます。右ほど若く、左ほど開いているので、成長の順が1枚に並び、くり返しの切れ目もありません。","・見せ方：主役は、いまほどけている1本です。いつも画面のまん中に置き、始めは2.7倍に寄って、うずを画面の高さいっぱいに見せます。芽が伸びた分だけカメラを引き、9.6秒で開ききった時に等倍。そのあと1.8秒でとなりの若い芽へ移りながら寄り、12秒でくり返します。芽はすべて同じ形なので、切れ目は見えません。寄っている間も、線は太くなりすぎないように、太さを倍率の約0.55乗で増やします。",
"・右上に丸い窓（半径112px、二重の細い枠）を置き、いちばん若い芽のうずの中心を2.35倍で追いかけます。窓と芽を点線で結びます。\\n","",
"・軽くする工夫：開ききった葉は1回だけ絵にして、あとは貼って少しゆらすだけにします。ほどけている途中の芽と丸い窓は1枚ずつ別の絵に描き、順番に毎秒約15回だけ描き直します。","・軽くする工夫：開ききった葉は1回だけ絵にして、あとは貼るだけにします。場面全体を別の canvas に毎秒約30回描き、毎コマはそれを貼ります。",
"芽を全長268pxに小さくし、窓を右上に置きます。","芽を全長296pxに小さくし、始めの倍率を2.3倍にします。")
save(p,s)
