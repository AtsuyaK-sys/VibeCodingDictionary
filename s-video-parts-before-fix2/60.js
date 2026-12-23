/* ---------- 上から1行ずつ写すカメラ（2D） ---------- 横線が下りていき、通った行だけを写し取る。羽根はその間も回るので、写った形は曲がる。 */
items.push({ name:'1行ずつ写すカメラ：回る羽根が、曲がって写る', en:'Rolling Shutter', h:470, wide:true, tags:['Canvas 2D', '走査', 'ゆがみ', 'ポスター風'],
  desc:'スマホのカメラの多くは、1枚の絵を<b>上から1行ずつ、少しずつ時間をずらして</b>写します。その間に飛行機の羽根が回ると、行ごとにちがう角度が写り、まっすぐな3枚の羽根が、曲がったり、ちぎれたりします。赤い線が「いま写している行」。線の上が写った絵、下が本物です。うすい影は、いま本当にある羽根の場所です。1枚を写す間に何回転するかで、形はまったく変わります。写真の加工、音楽の映像、「時間のずれ」を見せる図に使えます。',
  init:(el) => { let st = null, chg = false; const V = MX.view2(el, (S) => {
      const { g, box, w, h, dpr:d } = S, nar = w < 600, say = caption(box, 'mx-s-video-rs'), KS = [.5, 1, 2, 4], FR = 3.6, HOLD = 2.4, FLY = .7;
      const gap = nar ? 7 : 12, sideW = nar ? w : 304, mw = nar ? w : w - sideW, pw = nar ? (w - gap * 3) / 2 : (sideW - gap * 3) / 2, phh = nar ? 116 : (h - gap * 3) / 2, mh = nar ? h - phh * 2 - gap * 3 : h, lab = nar ? 20 : 0, CX = mw / 2 + (nar ? 0 : 6), CY = mh * (nar ? .56 : .54), R = Math.min(mh * .47, mw * (nar ? .48 : .36));
      const C = { sky:'#cfe3d6', sky2:'#e9efd9', cloud:'#fbfaf0', red:'#d8432a', red2:'#a92c1c', cream:'#fbf0d6', navy:'#1f2a44', yel:'#f6b91c', dark:'#14202f' };
      // 動かない絵：空と、正面から見た飛行機
      const back = sprite(mw, mh, d, (c) => { c.fillStyle = C.sky; c.fillRect(0, 0, mw, mh); c.fillStyle = C.sky2; c.fillRect(0, mh * .66, mw, mh); const cl = (x, y, s) => { c.fillStyle = C.cloud; c.beginPath(); for (const [a, b, r] of [[0, 0, 1], [1.1, .15, .8], [-1.15, .2, .7], [2, .42, .5], [-2, .44, .45], [.4, .4, .9]]){ c.moveTo(x + a * s + r * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, TAU); } c.fill(); c.clearRect(0, 0, 0, 0); };
        c.save(); c.beginPath(); c.rect(0, 0, mw, mh * .3); c.clip(); cl(mw * .13, mh * .3, R * .16); cl(mw * .9, mh * .3, R * .2); c.restore(); c.save(); c.beginPath(); c.rect(0, 0, mw, mh * .84); c.clip(); cl(mw * .82, mh * .84, R * .2); cl(mw * .1, mh * .84, R * .24); c.restore();
        const q = R / 185; c.translate(CX, CY); c.scale(q, q); const L = mw / q;
        c.fillStyle = C.red2; c.beginPath(); c.moveTo(-9, -60); c.lineTo(-5, -168); c.quadraticCurveTo(0, -178, 5, -168); c.lineTo(9, -60); c.fill(); c.fillStyle = C.red; c.fillRect(-120, -80, 240, 9);
        for (const s of [-1, 1]){ c.save(); c.scale(s, 1); c.fillStyle = C.red; c.beginPath(); c.moveTo(20, 12); c.lineTo(L, -22); c.lineTo(L, -10); c.lineTo(20, 42); c.fill(); c.fillStyle = C.red2; c.beginPath(); c.moveTo(20, 30); c.lineTo(L, -15); c.lineTo(L, -10); c.lineTo(20, 42); c.fill(); c.fillStyle = C.navy; c.beginPath(); c.moveTo(60, 38); c.lineTo(96, 118); c.lineTo(104, 116); c.lineTo(74, 35); c.fill(); c.beginPath(); c.roundRect(88, 96, 24, 60, 11); c.fill(); c.fillStyle = C.red; c.beginPath(); c.moveTo(80, 118); c.quadraticCurveTo(100, 66, 120, 118); c.closePath(); c.fill(); c.restore(); }
        c.fillStyle = C.red; c.beginPath(); c.ellipse(0, 0, 68, 72, 0, 0, TAU); c.fill(); c.fillStyle = C.red2; c.beginPath(); c.ellipse(0, 0, 68, 72, 0, -.5, PI * .75); c.ellipse(-14, -10, 62, 68, 0, PI * .72, -.42, true); c.fill();
        c.fillStyle = C.navy; c.beginPath(); c.moveTo(-34, -58); c.quadraticCurveTo(0, -112, 34, -58); c.quadraticCurveTo(0, -74, -34, -58); c.fill(); c.fillStyle = '#7fb4b8'; c.beginPath(); c.moveTo(-26, -64); c.quadraticCurveTo(-12, -92, -3, -92); c.lineTo(-3, -71); c.quadraticCurveTo(-16, -70, -26, -64); c.fill();
        c.fillStyle = C.dark; c.beginPath(); c.arc(0, 0, 46, 0, TAU); c.fill(); c.strokeStyle = '#46566c'; c.lineWidth = 5; for (let i = 0; i < 9; i++){ const a = i * TAU / 9; c.beginPath(); c.moveTo(Math.cos(a) * 22, Math.sin(a) * 22); c.lineTo(Math.cos(a) * 41, Math.sin(a) * 41); c.stroke(); } });
      // 羽根：3枚。q は大きさ
      const prop = (c, x, y, r, a, solo) => { c.save(); c.translate(x, y); c.scale(r / 185, r / 185); c.rotate(a); for (let i = 0; i < 3; i++){ c.rotate(TAU / 3); c.beginPath(); c.moveTo(-9, -12); c.bezierCurveTo(-13, -50, -25, -80, -22, -128); c.bezierCurveTo(-20, -168, -11, -185, 1, -185); c.bezierCurveTo(13, -185, 19, -166, 18, -128); c.bezierCurveTo(16, -84, 9, -50, 9, -12); c.closePath(); c.fillStyle = solo || C.navy; c.fill(); if (solo) continue; c.save(); c.clip(); c.fillStyle = '#34466b'; c.beginPath(); c.moveTo(-26, -190); c.lineTo(-3, -190); c.quadraticCurveTo(-6, -90, -1, -10); c.lineTo(-30, -10); c.fill(); c.fillStyle = C.yel; c.fillRect(-40, -190, 80, 34); c.restore(); }
        c.fillStyle = solo || C.cream; c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.fill(); if (!solo){ c.fillStyle = '#e0c994'; c.beginPath(); c.arc(0, 0, 21, -.4, PI * .8); c.arc(-4, -4, 17, PI * .75, -.35, true); c.fill(); c.fillStyle = C.red; c.beginPath(); c.arc(-1, -1, 6, 0, TAU); c.fill(); } c.restore(); };
      const A0 = -.35, ang = (k, u) => A0 + (u - .5) * k * TAU;
      // 写し取る：y0〜y1 の行を、その行を写した時刻の角度で描く
      const shot = document.createElement('canvas'); shot.width = back.width; shot.height = back.height; const sc = shot.getContext('2d'); sc.scale(d, d); const strip = (c, y0, y1, k) => { for (let j = Math.round(y0 * d), e = Math.round(y1 * d); j < e; j++){ const y = j / d; c.save(); c.beginPath(); c.rect(0, y, mw, 1 / d); c.clip(); c.drawImage(back, 0, 0, mw, mh); if (Math.abs(y - CY) < R + 2) prop(c, CX, CY, R, ang(k, y / mh)); c.restore(); } };   // 1行ずつ
      const prints = KS.map(k => { strip(sc, 0, mh, k); return sprite(pw, phh, d, (c) => { const s = nar ? (phh - lab) / (R * 2.02) : Math.min(pw, phh) / (R * 2.1); c.fillStyle = C.sky; c.fillRect(0, 0, pw, phh); c.fillStyle = C.sky2; c.fillRect(0, phh * .7, pw, phh); c.imageSmoothingQuality = 'high'; c.drawImage(shot, pw / 2 - CX * s, (phh - lab) / 2 - CY * s, mw * s, mh * s); }); });
      const slot = (i) => nar ? [gap + (i % 2) * (pw + gap), mh + gap + (i >> 1) * (phh + gap)] : [mw + gap + (i % 2) * (pw + gap), gap + (i >> 1) * (phh + gap)], ORD = [2, 3, 1, 0]; let n = 0, u = .36, yy = 0, k = KS[ORD[0]], hold = 0, ph = 0, live = A0; strip(sc, 0, .36 * mh, k); yy = .36 * mh;
      S.sim = (dt) => { if (chg){ chg = false; k = st.k; strip(sc, 0, mh, k); yy = mh; u = 1; hold = .01; n = -1; }
        if (u < 1){ u = Math.min(1, u + dt / FR); } else { hold += dt; if (hold > HOLD + (n < 0 ? 0 : FLY)){ hold = 0; u = 0; yy = 0; if (n >= 0){ n = (n + 1) % 4; k = KS[ORD[n]]; } } } live = ang(k, u + hold / FR); };
      S.frame = () => { const y = u * mh; if (y > yy){ strip(sc, yy, y, k); yy = y; } g.fillStyle = '#efe6cf'; g.fillRect(0, 0, w, h);
        const fly = n >= 0 ? ease.inOutCubic(clamp((hold - HOLD) / FLY)) : 0; g.save(); g.beginPath(); g.rect(0, 0, mw, mh); g.clip(); g.drawImage(back, 0, 0, mw, mh); prop(g, CX, CY, R, live);
        if (y > 0 && fly === 0){ g.save(); g.beginPath(); g.rect(0, 0, mw, y); g.clip(); g.drawImage(shot, 0, 0, mw, mh); g.globalAlpha = .17; prop(g, CX, CY, R, live, '#1f2a44'); g.restore(); }
        if (u < 1){ g.fillStyle = 'rgba(216,67,42,.16)'; g.fillRect(0, y - 9, mw, 9); g.fillStyle = C.red; g.fillRect(0, y - 1.5, mw, 3); g.beginPath(); g.moveTo(mw, y - 9); g.lineTo(mw - 14, y); g.lineTo(mw, y + 9); g.fill(); g.beginPath(); g.moveTo(0, y - 9); g.lineTo(14, y); g.lineTo(0, y + 9); g.fill(); } g.restore();
        // できた絵の並び
        for (let i = 0; i < 4; i++){ const [x, y0] = slot(i), cur = n >= 0 && ORD[n] === i; g.drawImage(prints[i], x, y0, pw, phh); if (cur){ g.strokeStyle = C.red; g.lineWidth = 4; g.strokeRect(x, y0, pw, phh); } g.font = `900 ${nar ? 12 : 14}px ${FONT}`; const s = KS[i] + '回転', tw = nar ? pw : g.measureText(s).width + 14, th = nar ? 20 : 24; g.fillStyle = cur ? C.red : C.navy; g.fillRect(x, y0 + phh - th, tw, th); g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s, x + (nar ? 4 : 7), y0 + phh - th / 2 + .5); }
        if (fly > 0 && fly < 1){ const [x, y0] = slot(ORD[n]), s0 = 2.1 * R, X = lerp(CX - s0 / 2, x + (pw - Math.min(pw, phh - lab)) / 2, fly), sz = Math.min(pw, phh - lab), Y = lerp(CY - s0 / 2, y0 + (phh - lab - sz) / 2, fly), s = lerp(s0, sz, fly); g.save(); g.shadowColor = 'rgba(20,32,47,.4)'; g.shadowBlur = 16; g.fillStyle = C.sky; g.fillRect(X, Y, s, s); g.restore(); const sy = Math.max(0, CY - s0 / 2), sh = Math.min(mh, CY + s0 / 2) - sy, f = s / s0; g.drawImage(shot, (CX - s0 / 2) * d, sy * d, s0 * d, sh * d, X, Y + (sy - CY + s0 / 2) * f, s, sh * f); }
        say((u < 1 ? (y < CY - R * .2 ? '上から1行ずつ、写し取る' : '写す間も、羽根は回っている') : k === 0 ? '回らなければ、まっすぐ写る' : k < .8 ? '羽根が、少し曲がって写った' : k < 1.6 ? '弓のように、曲がって写った' : '羽根が、ちぎれて写った') + `<small>1枚を写す間に ${k}回転</small>`); if (st && n >= 0) follow(el, 0, k, k + '回転'); };
    }, { still:4.2, cls:'mx-s-video-tall mx-s-video-rsb', label:'正面から見た赤い飛行機。赤い横線が上から下りると、通った所だけが写し取られ、3枚の羽根が曲がって写る' });
    st = MX.panel(el, [['k', '写す間に回る数', 0, 6, .25, 2, v => v + '回転']], () => { chg = true; }); return V; },
  recipe:[['写す順番', '上から下へ、画素1行ずつ。3.6秒で1枚（本物は約100分の1〜30分の1秒）'], ['羽根', '3枚。行ごとに「その行を写した時刻」の角度で描く。角度 ＝（行の場所 − 0.5）× 回転数 × 360度'], ['回転数', '2 → 4 → 1 → 0.5回転の順に、1枚ずつ写す。写し終わって2.4秒見せ、0.7秒で右の並びへ'], ['うすい影', '写した絵の上に、いま本当にある羽根を17%の濃さで重ねる'], ['色', '空 #cfe3d6・#e9efd9、機体 #d8432a・#a92c1c、羽根 #1f2a44、先 #f6b91c']], reduce:'写し終わった1枚で止めます。つまみは使えます。', prompt:`カメラが上から1行ずつ写すために、回る羽根が曲がって写る現象を、Canvas 2D の大きな見本で見せてください。
・絵は、少ない色のポスター風。空 #cfe3d6 と #e9efd9、白い雲、正面から見た赤い飛行機 #d8432a（影は #a92c1c）。中央に、画面の高さいっぱいの3枚羽根 #1f2a44（先は黄 #f6b91c）。
・赤い横線が、3.6秒かけて上から下へ下りる。線の上は「写し取った絵」、下は「本物の回っている羽根」。
・写し取り方：別の Canvas に、画素1行ずつ、その行に線が来た時刻の羽根の角度で描いて残す。いちど写した行は変えない。角度 ＝（行の場所 0〜1 − 0.5）× 回転数 × 360度。曲がった羽根を、曲線で直接描かない。
・写した絵の上に、いま本当にある羽根を、17%の濃さの影で重ねる。写った形と本物のちがいが見えるようにする。
・1枚を写す間の回転数を、2 → 4 → 1 → 0.5 と変えながらくり返す。写し終わったら2.4秒見せ、0.7秒で右側の2×2の並びの、同じ回転数の所へ縮めて飛ばす。並びには、はじめから4枚の結果を入れておく。
・はじめの1枚は、もう3分の1ほど写した所から始める。
・左上の1文は、線の場所と回転数から決める（写し取り中・少し曲がった・弓のように曲がった・ちぎれた）。
・「写す間に回る数」のつまみ（0〜6回転）を付ける。動かしたら、その回転数の写真をすぐ見せる。
・スマホでは、上に飛行機、下に4枚の結果を横に並べる。`, code:`// 赤い線が通った行だけを、その時刻の角度で写し取る
for (let row = lastRow; row < scanRow; row++){
  const angle = (row / rows - .5) * turns * Math.PI * 2;   // 行ごとに時刻がちがう
  photo.save();
  photo.beginPath(); photo.rect(0, row, width, 1); photo.clip();
  photo.drawImage(airplane, 0, 0);
  drawPropeller(photo, angle);
  photo.restore();
}
lastRow = scanRow;` });
SRC['1行ずつ写すカメラ：回る羽根が、曲がって写る'] = { source:[['Rolling shutter（Wikipedia。画面の場所によって写す時刻がちがうこと、羽根が太く・細く・ちぎれて写ること。英語）', 'https://en.wikipedia.org/wiki/Rolling_shutter']], checked:'2026年12月23日', verify:'行ごとに写す時刻がちがい、羽根の片側が太く、反対側が細く、中心から離れて写ることは資料のとおりです。1枚を写す時間は資料に数字がなく、「約100分の1〜30分の1秒」は、よくある動画のコマの長さから出した目安です。見本は、見えるように3.6秒まで遅くしました。1行を写す間のぶれは入れていません。全部の行を同時に写すカメラでは、この形にはなりません。' };
