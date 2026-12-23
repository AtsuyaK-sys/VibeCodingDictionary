/* ---------- 大根の農園 ---------- 切り絵。抜いた穴が、申しこみの場所になる */
IT.daikon = { name:'大根の農園：抜いた穴が、申しこみの窓口になる', en:'Pull to Open', h:540, wide:true, tags:['切り絵', '農園', 'ためて放す', '申しこみ'],
  init:(el) => hero(el, 'daikon', 5.4, `
    <p class="nm">土居ノ上農園</p><nav><a>畑の日記</a><a>野菜</a><a>行き方</a></nav>
    <div class="wd"><h3 aria-label="抜きたて。">${chars('抜きたて。')}</h3></div>
    <p class="ld">朝六時に土から出して、<br>その日の夕ごはんに。</p>
    <div class="hole"><p class="k">次の金曜便</p><p class="n"><b>14</b>本</p><button type="button" aria-pressed="false"><span>1本、</span>取り置く</button><p class="v">空いた穴から、<br>次の種をまきます。</p></div>`, (S) => {
    const { w, h, dpr:D, nar, ui, $, $$ } = S, C = { sky:'#f6c445', soil:'#5b3422', so2:'#4d2a1b', so3:'#683e29', hole:'#23110b', white:'#fbf6e9', shade:'#e9dfc8', green:'#c3d479', leaf:'#2f6a3c', leaf2:'#418249', glove:'#fffdf6', sleeve:'#d5492f' };
    const gy = round(h * (nar ? .355 : .39)), L = nar ? w * .62 : min(w * .42, h * .8), R = L * (nar ? .262 : .195), hx = nar ? w - R - 14 : w * .79, bury = .15, DEP = L * (1 - bury);
    // 大根の横はば（s：葉の付け根0 → 先1）。穴も同じ式で描くので、形がぴったり合う
    const prof = (s) => R * sqrt(clamp(s / .07)) * (1 - .12 * s * s) * (s < .5 ? 1 : pow(cos((s - .5) * PI), .72)), bend = (s) => R * .16 * sin(s * 2.6 - .2);
    const body = (g, grow = 0, from = 0) => { g.beginPath(); const n = 60; for (let i = 0; i <= n; i++){ const s = from + (1 - from) * i / n, x = bend(s) + prof(s) + grow; i ? g.lineTo(x, s * L + grow * .6 * s) : g.moveTo(x, s * L); } for (let i = n; i >= 0; i--){ const s = from + (1 - from) * i / n; g.lineTo(bend(s) - prof(s) - grow, s * L + grow * .6 * s); } g.closePath(); };
    const paper = (g, W, H, k = .05, seed = 3) => { const r = rng(seed); g.save(); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < W * H / 26; i++){ g.fillStyle = r() < .5 ? `rgba(255,255,255,${k * r()})` : `rgba(40,16,0,${k * r()})`; g.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1); } g.restore(); };
    const M = 26, dk = sheet(R * 2.6 + M * 2, L + M * 2, D, (g, W, H) => {
      g.translate(W / 2, M); g.save(); g.shadowColor = 'rgba(40,16,4,.42)'; g.shadowBlur = 9 * D; g.shadowOffsetX = 3 * D; g.shadowOffsetY = 5 * D; g.fillStyle = C.white; body(g); g.fill(); g.restore();
      g.save(); body(g); g.clip(); g.fillStyle = C.shade; g.beginPath(); g.moveTo(R * 2, 0); for (let i = 0; i <= 30; i++){ const s = i / 30; g.lineTo(bend(s) + prof(s) * (.62 - .08 * sin(s * 5)), s * L); } g.lineTo(R * 2, L); g.fill();
      g.shadowColor = 'rgba(40,30,4,.3)'; g.shadowBlur = 4 * D; g.shadowOffsetY = 2 * D; g.fillStyle = C.green; g.beginPath(); g.moveTo(-R * 2, -9); g.lineTo(R * 2, -9); for (let i = 0; i <= 14; i++) g.lineTo(R * (1.3 - 2.6 * i / 14), L * (.17 + .018 * sin(i * 1.9) + .012 * sin(i * 4.3))); g.closePath(); g.fill(); g.shadowColor = 'transparent';
      g.strokeStyle = '#cdbf9f'; g.lineWidth = 1.6; g.lineCap = 'round'; for (const [s, x, l] of [[.3, -.7, .34], [.38, .22, .3], [.47, -.3, .42], [.56, .3, .3], [.63, -.62, .3], [.72, -.05, .3], [.8, -.4, .22], [.87, .02, .16]]){ g.beginPath(); g.moveTo(bend(s) + R * x, s * L); g.quadraticCurveTo(bend(s) + R * (x + l / 2), s * L + 5, bend(s) + R * (x + l), s * L - 1); g.stroke(); }
      g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); paper(g, W * D, H * D, .1); });
    /* 土と空（動かない所は、先に1枚に描く） */
    const wav = (x, a, k, s) => gy + a * noise(x * .012 + s, s) + k;
    const bx = w * .32, by = gy - 140, bw = w * 1.86, bh = h - by, bg = sheet(bw, bh, D, (g) => { const r = rng(9); g.translate(bx, -by); g.fillStyle = C.sky; g.fillRect(-bx, by, bw, bh);   // カメラが引いても足りるように、左右に広く描いておく
      g.fillStyle = '#fbdc7c'; g.beginPath(); g.arc(nar ? w * .26 : w * .93, nar ? gy * .62 : gy * .98, nar ? 46 : 92, 0, TAU); g.fill();
      const lay = (col, k, a, s) => { g.save(); g.shadowColor = 'rgba(30,10,0,.45)'; g.shadowBlur = 8 * D; g.shadowOffsetY = -2 * D; g.fillStyle = col; g.beginPath(); g.moveTo(-bx - 20, h + 20); for (let x = -bx - 20; x <= bw - bx + 20; x += 9) g.lineTo(x, wav(x, a, k, s)); g.lineTo(bw - bx + 20, h + 20); g.fill(); g.restore(); };
      lay(C.so3, 0, 5, 1.5); lay(C.soil, h * .035, 9, 4.2); lay(C.so2, h * .5, 26, 7.7);
      for (let i = 0; i < (nar ? 28 : 84); i++){ const x = r() * bw - bx, y = gy + 34 + r() * (h - gy - 40), a = 2 + r() * 6; g.fillStyle = r() < .5 ? '#7b4e35' : '#3d2014'; g.beginPath(); g.ellipse(x, y, a * 1.4, a, r() * 3, 0, TAU); g.fill(); }
      g.setTransform(1, 0, 0, 1, 0, 0); paper(g, bw * D, bh * D, .09, 5); });
    const holeArt = sheet(R * 2.8, DEP + 40, D, (g, W) => { g.translate(W / 2, -bury * L); g.save(); g.shadowColor = '#8b5a3d'; g.shadowBlur = 0; g.shadowOffsetX = 2.5 * D; g.shadowOffsetY = 1.5 * D; g.fillStyle = C.hole; body(g, 4, bury); g.fill(); g.restore(); g.save(); body(g, 4, bury); g.clip(); g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 16; g.shadowColor = '#000'; g.shadowBlur = 14 * D; body(g, 11, bury); g.stroke(); g.restore(); });
    /* 葉：1枚ずつ、軸を少しずつ曲げて描く。droop は、下へたれる強さ */
    const fr = rng(21), FR = [...Array(11)].map((_, i) => ({ a:(i - 5) / 5 * (.95 + fr() * .2), l:(nar ? .5 : .56) * (.8 + fr() * .3) * L * (1 - .2 * abs(i - 5) / 5), c:i % 2, d:.55 + fr() * .5, p:fr() * 6 })).sort((a, b) => abs(b.a) - abs(a.a));
    const frond = (g, x, y, a0, len, col, droop, wide) => { const n = 13, st = len / n; let a = a0; const pt = [[x, y, a]]; for (let i = 1; i <= n; i++){ let da = mod(PI / 2 - a + PI, TAU) - PI; a += da * droop * pow(i / n, 1.2) * .2; x += cos(a) * st; y += sin(a) * st; pt.push([x, y, a]); }
      g.fillStyle = col; g.beginPath(); for (let i = 3; i < n; i++){ const [px, py, pa] = pt[i], k = i / n, q = len * .17 * wide * (.35 + 1.1 * sin(k * 2.5)); for (const s of [-1, 1]){ const b = pa + s * .95, ex = px + cos(b) * q, ey = py + sin(b) * q, nx = -sin(b), ny = cos(b), m = q * .34; g.moveTo(px, py); g.quadraticCurveTo(px + cos(b) * q * .55 + nx * m, py + sin(b) * q * .55 + ny * m, ex, ey); g.quadraticCurveTo(px + cos(b) * q * .55 - nx * m, py + sin(b) * q * .55 - ny * m, px, py); } }
      const [tx, ty, ta] = pt[n], q = len * .2 * wide; g.moveTo(tx - cos(ta) * q * .5, ty - sin(ta) * q * .5); g.quadraticCurveTo(tx - sin(ta) * q * .5, ty + cos(ta) * q * .5, tx + cos(ta) * q, ty + sin(ta) * q); g.quadraticCurveTo(tx + sin(ta) * q * .5, ty - cos(ta) * q * .5, tx - cos(ta) * q * .5, ty - sin(ta) * q * .5); g.fill();
      g.strokeStyle = '#a9c36a'; g.lineCap = 'round'; for (let i = 0; i < n; i++){ g.lineWidth = lerp(R * .13, 1.2, i / n); g.beginPath(); g.moveTo(pt[i][0], pt[i][1]); g.lineTo(pt[i + 1][0], pt[i + 1][1]); g.stroke(); } };
    const leaves = (g, x, y, up, gather, droop, t, k = 1) => { for (const f of FR) frond(g, x, y, up + f.a * lerp(1, .13, gather), f.l * k * lerp(1, 1.12, gather), f.c ? C.leaf : C.leaf2, f.d * droop * (1 - gather) + .03 * sin(t * 1.4 + f.p), lerp(1, .62, gather)); };
    /* 軍手 */
    const hand = (g, x, y, tilt) => { const u = nar ? .74 : .96; g.save(); g.translate(x, y); g.rotate(tilt); g.scale(u, u); g.shadowColor = 'rgba(40,16,4,.4)'; g.shadowBlur = 8 * D; g.shadowOffsetY = 4 * D; const rr = (a, b, c, d, r) => { g.beginPath(); g.roundRect(a, b, c, d, r); g.fill(); };
      g.fillStyle = C.sleeve; g.beginPath(); g.moveTo(20, -52); g.lineTo(70, -34); g.lineTo(190, -420); g.lineTo(90, -440); g.fill(); g.fillStyle = C.glove; g.save(); g.translate(34, -32); g.rotate(.32); rr(-26, -26, 52, 34, 8); g.restore(); rr(-30, -26, 74, 62, 20); g.shadowBlur = 2 * D; g.shadowOffsetY = 1.5 * D; for (let i = 0; i < 4; i++) rr(-37, -25 + i * 15.5, 58 - i * 3, 16.5, 8.2);
      g.shadowColor = 'transparent'; g.strokeStyle = '#d9cfb6'; g.lineWidth = 1.5; for (let i = 0; i < 3; i++){ g.beginPath(); g.moveTo(26, -14 + i * 13); g.lineTo(37, -14 + i * 13); g.stroke(); } g.restore(); };
    /* 飛びちる土 */
    const cr = rng(5), clods = [...Array(nar ? 18 : 26)].map((_, i) => { const late = i % 3 === 2; return { t:late ? 3.36 : 2.36 + cr() * .12, x:late ? (cr() < .5 ? -L * (.86 + cr() * .18) : cr() * L * .3) : (cr() - .5) * R * 2.2, vx:(cr() - .5) * (late ? 160 : 420), vy:-(late ? 90 + cr() * 130 : 240 + cr() * 330), r:2.5 + cr() * 6, late, a:cr() * 6, z:cr() * 14 }; });
    /* カメラ：抜ける時だけ引いて、大根・葉・手をまるごと画面に入れる。落ちるのと一緒に、もとの大きさへもどる */
    const cam = (t) => { const k = track([[1.98, 0], [2.5, 1, ease.inOutQuad], [2.86, 1], [3.36, 0, ease.inOutQuad]], t), z = lerp(1, nar ? .9 : .6, k); return [z, lerp(hx, w * (nar ? .56 : .6), k) - hx * z, lerp(gy, h * (nar ? .6 : .775), k) - gy * z]; };
    const cx0 = hx, fin = { x:(nar ? w * .035 : w * .045) + L, y:gy - R * .86 };       // 横たわった時の、葉の付け根
    const pull = (t) => track([[.7, 0], [1.02, -9, ease.outQuad], [1.25, -2, ease.inOutQuad], [1.4, -2], [1.72, -20, ease.outQuad], [1.92, -10, ease.inOutQuad], [2.34, -30, ease.inQuad], [2.78, -(L * .86 + 26), ease.outCubic]], t);
    const wd = $('.wd'), ti = $$('h3 i'), hole = $('.hole'), btn = $('button'), bits = [...hole.children]; let res = 0, at = -9, was = null;
    ui.style.setProperty('--gy', gy + 'px'); Object.assign(hole.style, { left:hx - R + 'px', width:R * 2 + 'px', height:DEP + 'px' });
    btn.onclick = () => { S.skip(); res = res ? 0 : 1; at = S.rm ? -9 : S.T; btn.setAttribute('aria-pressed', !!res); btn.innerHTML = res ? '取り置き済み' : '<span>1本、</span>取り置く'; $('.n b').textContent = 14 - res; S.redraw(); };
    S.draw = (t) => { const g = S.g, [z, zx, zy] = cam(t); g.fillStyle = C.sky; g.fillRect(0, 0, w, h); g.save(); g.translate(zx, zy); g.scale(z, z); g.drawImage(bg, -bx, by, bw, bh); wd.style.transform = `translate(${zx}px, ${zy}px) scale(${z})`;
      const dy = pull(t), out = t > 2.35, sw = pr(t, 2.72, .64, ease.inOutQuad), fall = pr(t, 2.78, .58, ease.inQuad), hop = t > 3.36 ? 11 * sin(PI * clamp((t - 3.36) / .26)) + 3 * sin(PI * clamp((t - 3.62) / .16)) : 0;
      if (out) { const k = clamp(-dy / DEP); g.drawImage(holeArt, hx - R * 1.4, gy, R * 2.8, DEP + 40); }
      const th = sw * PI / 2, mid = L * .5, cxA = cx0, cyA = gy - bury * L + dy + mid, cxB = fin.x - mid, cyB = fin.y, X = lerp(cxA, cxB, sw), Y = lerp(cyA, cyB, fall) - hop, ox = X + sin(th) * mid, oy = Y - cos(th) * mid;       // 葉の付け根の位置
      const mound = () => { g.fillStyle = C.so3; g.beginPath(); const a = 1 + clamp(-dy / 26) * .8 * (1 - sm(2.36, 2.6, t)); for (const s of [-1, 1]){ g.moveTo(hx + s * R * 2.1, gy + 7); g.quadraticCurveTo(hx + s * R * 1.5, gy - 9 * a, hx + s * R * 1.02, gy - 7 * a); g.quadraticCurveTo(hx + s * R * .98, gy + 2, hx + s * R * 1.0, gy + 8); } g.fill(); };
      if (t >= 2.78) mound();
      const inG = 1 - pr(t, 2.72, .1, ease.linear), grip = pr(t, .3, .3, ease.inOutQuad) * (1 - pr(t, 2.9, .4, ease.outCubic)), strain = sm(2, 2.3, t) * (1 - sm(2.36, 2.5, t));
      const jit = strain * 1.4 * sin(t * 70);
      g.save(); if (inG > 0 && !(t > 2.78)){ g.beginPath(); g.rect(0, -999, w, 999 + gy + 3); g.clip(); }   // 土の中にある間は、地面から上だけを見せる
      g.save(); g.translate(ox + jit, oy); g.rotate(th); g.drawImage(dk, -(R * 1.3 + M), -M, R * 2.6 + M * 2, L + M * 2); g.restore(); g.restore();
      if (sw > .9){ g.save(); g.globalAlpha = .4 * (1 - hop / 16); g.fillStyle = '#1c0a04'; g.beginPath(); g.ellipse(fin.x - L * .52, gy + R * .13 + 5, L * .44, 6, 0, 0, TAU); g.fill(); g.restore(); g.save(); g.translate(ox, oy); g.rotate(th); g.drawImage(dk, -(R * 1.3 + M), -M, R * 2.6 + M * 2, L + M * 2); g.restore(); }
      const up = -PI / 2 + th, sq = t > 3.36 ? .25 * sin((t - 3.36) * 15) * exp(-(t - 3.36) * 4) : 0; leaves(g, ox + jit + cos(up) * 3, oy + sin(up) * 3, up + sq - .34 * sw, max(grip, .4 * sw), lerp(.75, .42, sw), t, lerp(nar ? .8 : .86, nar ? .82 : .9, sw));   // 横たわった葉は、束ねぎみにして題字にかけない
      const hd = nar ? 40 : 52, hy = lerp(-150 - oy, 0, pr(t, 0, .5, ease.outCubic)), gone = pr(t, 2.86, .5, ease.inCubic); if (t < 3.4) hand(g, ox + jit + sin(th) * hd * .6 + gone * 90, oy - hd * cos(th) + hy - gone * 420, th * .5);
      if (t < 2.78) mound();
      for (const c of clods){ const q = t - c.t; if (q < 0) continue; const x0 = (c.late ? fin.x : hx) + c.x, yy = gy + 2 - c.r * .4 + c.vy * q + 620 * q * q, land = -c.vy / 620, qq = min(q, land); g.save(); g.translate(x0 + c.vx * qq, q > land ? gy + 1 + c.z : yy + c.z * q / land); g.rotate(c.a + qq * 9); g.fillStyle = c.a > 3 ? C.so2 : C.so3; g.beginPath(); g.moveTo(-c.r, -c.r * .5); g.lineTo(c.r * .2, -c.r); g.lineTo(c.r, c.r * .1); g.lineTo(c.r * .1, c.r * .8); g.fill(); g.restore(); }
      if (res || t - at < .5){ const k = res ? (S.rm ? 1 : ease.outBack(clamp((t - at) / .55))) : 1 - clamp((t - at) / .3); g.save(); g.translate(hx, gy + 1); g.scale(k, k); g.strokeStyle = C.leaf2; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 10); g.quadraticCurveTo(2, -10, 0, -24); g.stroke(); g.fillStyle = C.leaf2; for (const s of [-1, 1]){ g.beginPath(); g.moveTo(0, -22); g.bezierCurveTo(s * 8, -46, s * 34, -46, s * 36, -34); g.bezierCurveTo(s * 30, -20, s * 12, -16, 0, -22); g.fill(); } g.restore(); }   // 取り置くと、穴から芽が出る
      g.restore();
      ti.forEach((e, i) => { const q = .04 + i * .07, k = clamp((t - 3.36 - q) / .5), y = k <= 0 ? 12 : 12 * (1 - ease.outBack(k, 3)); e.style.transform = `translateY(${y}px)`; e.style.color = k > 0 ? '#f9cf57' : '#6d432d'; });
      $('.ld').style.opacity = pr(t, 4, .5); $('.ld').style.transform = `translateY(${(1 - pr(t, 4, .5)) * 10}px)`;
      bits.forEach((e, i) => { const k = pr(t, 4 + i * .16, .75, ease.outQuint); e.style.transform = `translateY(${(1 - k) * DEP * .8}px)`; e.style.opacity = sm(.45, .8, k); }); hole.style.visibility = t > 3.9 ? 'visible' : 'hidden'; };
  }),
  desc:'畑の断面がそのまま画面になります。手が葉をつかみ、2回引いて、こらえて、すぽんと抜けます。抜ける所だけ画面が少し引いて、葉の先から根の先までが見えます。大根が地面にどすんと横たわると、その揺れで、土にうまっていた題字「抜きたて。」が「抜」から順に黄色くなり、抜けた穴の底から残りの本数とボタンがせり上がります。主役が動いた「あと」を、情報の置き場所にする演出です。農園・朝市・食べ物の定期便など、とれたてを売るサイトに向きます。',
  recipe:[['画面の割合', '地面の線は上から39%（スマホは35.5%）。空はほぼ1色で、主役を横たえる場所として空けておく'], ['文字の比', '題字は幅の10.7%（幅950pxで約102px）、本文16px、小さい字13px。およそ 8：1.2：1'], ['時間', '0.7〜1.9秒 2回引く（9px・20px）／1.9〜2.34秒 こらえる／2.34〜2.78秒 抜ける／3.36秒 地面に当たる／4.0〜5.4秒 穴から文字'], ['カメラ', '1.98〜2.5秒で0.6倍まで引き、2.86〜3.36秒でもとの大きさへ。大根が横たわるのと同時に止める（スマホは0.9倍で、地面を上から60%まで下げる）'], ['揺れの伝わり', '題字は「抜」から読む順に、1文字0.07秒おきに黄色へ。12px下から行き過ぎて止まる'], ['穴', '大根の輪かくと同じ式で描き、4pxだけ広げる'], ['色', '空 #f6c445、土 #5b3422、大根 #fbf6e9、葉 #2f6a3c。文字の黄 #f9cf57 は空と同じ仲間']],
  reduce:'抜き終わって、穴に文字が出そろった1枚で止めます。',
  prompt:`野菜の定期便を売る農園のサイトの、最初の画面を作ってください。畑の断面を切り絵のように見せ、大根が抜けた「穴」が申しこみの場所になる演出です。

・画面の組み方：地面の線を上から39%に引く。上は黄色い空、下は茶色い土。大根は右から約2割の所に、頭と葉だけ出してうめておく。左の土の中に、題字を土に近い茶色でうめておく（最初は、うっすら見えるだけ）。
・色は4色：空 #f6c445、土 #5b3422、大根の白 #fbf6e9、葉の緑 #2f6a3c。それぞれ紙を重ねたように、短い影とざらつきを付ける。グラデーションは使わない。
・文字：太いゴシック1種類。題字「抜きたて。」は画面の幅の約11%の大きさ、本文は16px、小さい字は13px。
・動きの順番：手袋の手が葉をつかむ → 0.7〜1.9秒で2回引く（9px、次に20px上がって、少し戻る）→ 1.9〜2.3秒は引いたままこらえて、小さくふるえる → 0.4秒で一気に抜ける（はじめが速い）→ 右へ90度回りながら落ち、3.4秒で地面に横たわる。11pxだけ1回はねる。土のかけらは重力で落とす。
・カメラ：こらえている間（2.0〜2.5秒）に、画面全体を穴を中心に0.6倍まで引き、抜けた大根・葉・手がまるごと入るようにする。落ちる間に、もとの大きさへもどす。
・着地した瞬間に、題字を「抜」から読む順に、0.07秒おきに黄色 #f9cf57 へ変える。横たわった葉は、題字にかぶらないように右上へ向ける。各字は12px下から少し行き過ぎて止まる。
・穴は、大根とまったく同じ輪かくで濃い茶色 #23110b。4秒から、穴の底から「次の金曜便」「14本」「1本、取り置く」のボタンを0.16秒おきにせり上げ、穴の形で切り取る。ボタンを押すと残りが1本減り、穴のふちから双葉の芽が出る。
・スマホ：題字を縦書きにして左に置き、穴は右。大根は画面の幅の62%の長さで、葉まで入れて地面に横たわらせる。穴の中は「次の金曜便」「14本」と「取り置く」（「1本、」を省いた短いボタン）だけにし、縦書きの「空いた穴から、次の種をまきます。」と、上のメニューは出さない。
・動きを減らす設定では、抜き終わった1枚を最初から出す。
・入れない物：中央そろえの見出し、角丸のカード、下からふわっと出るだけの動き、写真。`,
  code:`// 大根の横はばを1つの式で決め、穴も同じ式で描くと、形がぴったり合う（s：0が葉の付け根、1が先）
const half = (s) => R * Math.sqrt(Math.min(1, s / .07)) * (1 - .12 * s * s)
  * (s < .5 ? 1 : Math.cos((s - .5) * Math.PI) ** .72);
drawShape(half, 0);      // 大根
drawShape(half, 4);      // 穴（4pxだけ広い）
// 着地した時刻 HIT から、読む順に色が変わる
letters.forEach((el, i) => {
  const k = clamp((t - HIT - .04 - i * .07) / .5);
  el.style.color = k > 0 ? '#f9cf57' : '#6d432d';
  el.style.transform = \`translateY(\${12 * (1 - outBack(k))}px)\`;
});` };
NOTE.daikon = { verify:'農園の名前・本数・便の曜日は架空です。抜ける速さや落ち方は、見やすさで決めた値です。' };
