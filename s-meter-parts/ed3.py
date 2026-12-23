exec(open('ed.py',encoding='utf-8').read().split("# ---- 姿勢の球")[0])
# ---- 心電図
x=F('70.js')
x.r("cy = nar ? 236 : h * .575, OFF = nar ? 80 : 102,","cy = nar ? 256 : h * .575, OFF = nar ? Math.min(84, w * .3) : 102, TOP = nar ? 46 : 0,")
i=x.t.index("W = [[.15"); j=x.t.index(";",i)
x.t=x.t[:i]+"W = [[.1, .024, .2, 62], [.14, .02, .1, 30], [.233, .0085, .17, 205], [.253, .012, .68, 8], [.271, .0125, .84, 66], [.292, .011, .44, 190], [.31, .010, .12, 262], [.53, .052, .36, 36], [.58, .038, .2, 58]], BEAT = .76, GRN = '#17714a', BLU = '#2458a6', hue = (q) => q < .19 ? GRN : q > .37 && q < .72 ? BLU : ink"+x.t[j:]
x.r("s0 = 1.21 + BEAT * 6","s0 = .24 + BEAT * 6")
x.cut("c.strokeStyle = ink; c.lineWidth = nar ? 2.4 : 3; c.lineJoin = 'round'; c.beginPath(); for (let d = 0;","}));","c.lineWidth = nar ? 2.4 : 3; c.lineJoin = 'round'; c.lineCap = 'round'; let was = null; for (let d = 0; d <= LEN + VB; d += .8){ const [a, b] = vec(-d / (V * SLOW)), y = HM + (a * l.x + b * l.y) * u, k = hue(mod(-d / (V * SLOW), BEAT)); if (k !== was){ if (was){ c.lineTo(d, y); c.stroke(); } c.strokeStyle = was = k; c.beginPath(); c.moveTo(d, y); } else c.lineTo(d, y); } c.stroke(); ")
x.cut("c.strokeStyle = 'rgba(38,34,42,.32)'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 900","});","""c.lineJoin = 'round';
      for (const [a0, a1, col, fl, lw] of [[.19, .37, ink, 'rgba(38,34,42,.05)', 1.8], [.37, .74, BLU, 'rgba(36,88,166,.22)', 2], [.02, .19, GRN, 'rgba(23,113,74,.35)', 2]]){ c.beginPath(); for (let i = 0; i <= 400; i++){ const [a, b] = vec(lerp(a0, a1, i / 400)); c.lineTo(a * u, b * u); } c.fillStyle = fl; c.fill(); c.strokeStyle = col; c.globalAlpha = .75; c.lineWidth = lw; c.stroke(); c.globalAlpha = 1; }
      // 輪の名札（引き出し線つき）
      c.font = `900 ${nar ? 13 : 15}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [n, q, X, Y, col] of [['P', .11, -.3, .52, GRN], ['T', .545, .5, -.42, BLU], ['QRS', .3, -.52, -.36, ink]]){ const [a, b] = vec(q), r = Math.hypot(a * u - X * OFF, b * u - Y * OFF), k = (nar ? 11 : 13) / r; c.strokeStyle = col; c.lineWidth = 1.2; c.beginPath(); c.moveTo(a * u, b * u); c.lineTo(lerp(X * OFF, a * u, k), lerp(Y * OFF, b * u, k)); c.stroke(); c.fillStyle = col; c.fillText(n, X * OFF, Y * OFF); } """)
x.r("      for (const l of LD){ g.save(); at(l, 5, 8);","      g.save(); g.beginPath(); g.rect(0, TOP, w, h); g.clip(); for (const l of LD){ g.save(); at(l, 5, 8);")
x.r("      g.drawImage(dial,","      g.restore(); g.drawImage(dial,")
x.r("q > .1 && q < .235 ?","q > .04 && q < .19 ?"); x.r("q > .255 && q < .395 ?","q >= .19 && q < .37 ?"); x.r("q > .44 && q < .74 ?","q >= .37 && q < .7 ?")
x.r("if (nar){ g.fillStyle = bg; g.fillRect(6, 12, W1 + 16, 28); } ","")
x.r("g.fillText(l.n, x, y + 1); }","g.fillText(l.n, x, y + 1); g.fillStyle = '#7a1b16'; g.fillText('＋', cx + l.fx * (OFF + 14) + l.x * (HP - 11), cy + l.fy * (OFF + 14) + l.y * (HP - 11)); }")
x.r("g.fillText('いつも同じ長さ', bx, by + 76);","g.fillText('いつも同じ長さ', bx, by + 76); g.font = `600 ${nar ? 12 : 13}px ${FONT}`; ['＋の側が、波の上（IIだけ裏がえし）', '作った波形です。診断には使えません'].forEach((s, i) => g.fillText(s, bx, nar ? by - 48 + i * 18 : by + 104 + i * 20));")
x.r("if (nar){ g.fillStyle = bg; g.fillRect(0, h - 122, w, 122); }","")
x.r("小さな輪のP、大きく速い輪のQRS、ゆっくりした輪のTです。","小さな輪のP（緑）、大きく速い輪のQRS（黒）、ゆっくりした輪のT（青）です。")
x.r("1拍 0.92秒（1分に約65回）を5倍ゆっくり。見本では約4.6秒","1拍 0.76秒（1分に約79回）を5倍ゆっくり。見本では約3.8秒")
x.r("1拍は0.92秒、","1拍は0.76秒、")
x.r("輪の全体を薄い線で先に描いておき、","3つの輪は、P＝緑 #17714a、QRS＝黒、T＝青 #2458a6 で先に薄く描き、引き出し線で名前を付ける。紙の波も同じ色で分ける。")
x.r("0.303秒に0.68mV・8度、0.321秒に0.84mV・66度、0.342秒に0.44mV・190度","0.253秒に0.68mV・8度、0.271秒に0.84mV・66度、0.292秒に0.44mV・190度。Pは約0.25mV、Tは約0.45mV")
x.r("・説明用の図で、診断には使えないことを書く。","・紙には「＋」の側を示す印を付ける（IIだけ、ほかと裏がえしの向きになる）。画面の中に「作った波形です。診断には使えません」と書く。")
x.w()
# ---- 日照計
x=F('10.js')
x.cut("        vec2 b = vec2(a + .79","        c *= mix(1., .62, uCl)","")
x.r("[0, -.03] : [.26, .0]","[0, -.115] : [.26, .0]"); x.r("F = nar ? 2.62 * (w / h)","F = nar ? 2.5 * (w / h)")
x.r("p.r + p.a * .5","p.r + p.a * .5",1)
x.r("for (const p of puffs){ const [x, y] = proj(p.p), g = p.a / p.l,","for (const p of puffs){ const [x, y] = proj(p.p), g = p.a / p.l, dv = p.p.map((q, i) => q - cp[i]), dl = Math.hypot(...dv), bb = -(dv[0] * cp[0] + dv[1] * cp[1] + dv[2] * cp[2]) / dl, off1 = Math.sqrt(Math.max(0, D2 - bb * bb)), vis = dl > bb ? sm(1.0, 1.1, off1) : 1; if (vis < .02) continue; const")
x.r("c.globalAlpha = .75 * Math.sin","c.globalAlpha = .75 * vis * Math.sin")
x.r("    let k0 = 0;\n","""    let k0 = 0; const D2 = cp[0] ** 2 + cp[1] ** 2 + cp[2] ** 2;      // 煙は、球の向こう側にある間は描かない
    // 拡大：焦げている所を追いかける。煙と火の粉はここで見せる
    const ZW = nar ? w - 28 : 336, ZH = nar ? 104 : 132, ZP = nar ? 92 : 116, paper = sprite(ZW, ZH, S.cv.width / w, (c) => { c.fillStyle = '#2f6f72'; c.fillRect(0, 0, ZW, ZH); const r = rng(21); for (let i = 0; i < 1500; i++){ c.strokeStyle = r() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,24,28,.08)'; c.lineWidth = .8; const X0 = r() * ZW, Y0 = r() * ZH, a = r() * TAU, l = 3 + r() * 7; c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X0 + Math.cos(a) * l, Y0 + Math.sin(a) * l); c.stroke(); } });
    const zoom = (c, x, y, t) => { const zx = x + ZW * .62, by = y + ZH * .64, X = (v) => zx + (v - hr) * ZP, hot = I > .12 && ph !== 1; c.save(); c.beginPath(); c.rect(x, y, ZW, ZH); c.clip(); c.drawImage(paper, x, y, ZW, ZH); const v0 = hr - ZW / ZP, v1 = hr + ZW / ZP;
      c.strokeStyle = 'rgba(232,242,236,.8)'; c.fillStyle = '#f1f6ee'; c.font = `700 13px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'top'; for (let q = Math.ceil(v0 * 2) / 2; q < v1; q += .5){ const f = q % 1 === 0; c.lineWidth = f ? 2.4 : 1.4; c.beginPath(); c.moveTo(X(q), y + (f ? 26 : 40)); c.lineTo(X(q), y + ZH - (f ? 6 : 16)); c.stroke(); if (f && q >= 5 && q <= 19) c.fillText(q + '時', X(q), y + 7); }
      const i0 = Math.max(0, Math.floor(at(v0))), i1 = Math.min(N - 1, Math.ceil(at(hr))), val = (v) => { const p = at(v), a = Math.floor(p), z = burn[clamp(a, 0, N - 1)], z1 = burn[clamp(a + 1, 0, N - 1)]; return lerp(z, Math.min(z1 || z, 1), p - a); };
      for (const [col, f, sd] of [['#8a4a1c', 1.22, 1], ['#4a200c', 1, 2], ['#0d0806', .74, 3]]){ c.fillStyle = col; for (let i = i0; i <= i1;){ if (burn[i] < .02){ i++; continue; } let j = i; while (j < i1 && burn[j + 1] > .02) j++; const a = H0 + i / N * (H1 - H0), e = Math.min(hr, H0 + (j + 1) / N * (H1 - H0)), up = []; c.beginPath(); for (let v = a; ; v = Math.min(e, v + 2 / ZP)){ const end = Math.min(1, Math.sqrt(Math.max(0, (v - a) * ZP / 9)), Math.sqrt(Math.max(0, (e - v) * ZP / 12))), r = val(v) * 19 * f * end; c.lineTo(X(v), by - r * (1 + .3 * noise(v * 34, sd))); up.push([X(v), by + r * (1 + .3 * noise(v * 34, sd + 9))]); if (v >= e) break; } while (up.length) c.lineTo(...up.pop()); c.fill(); i = j + 1; } }
      if (hot){ const k = clamp(I / .8), r = 22 + 16 * k, gl = c.createRadialGradient(zx - 3, by, 0, zx - 3, by, r); gl.addColorStop(0, 'rgba(255,252,232,1)'); gl.addColorStop(.2, 'rgba(255,214,120,.95)'); gl.addColorStop(.5, 'rgba(255,128,36,.55)'); gl.addColorStop(1, 'rgba(255,90,20,0)'); c.fillStyle = gl; c.fillRect(zx - r - 3, by - r, r * 2, r * 2); }
      for (const p of zp){ const q = p.a / p.l, r = 14 + 58 * q; c.globalAlpha = .85 * Math.sin(PI * Math.pow(q, .7)); c.drawImage(puff, p.x + zx - r / 2 - p.a * DAY * ZP * .35, by - 8 - p.a * 58 - r / 2, r, r); } c.globalAlpha = 1;
      const cl = ph === 1 ? 0 : cloud(hr); if (cl > .01){ c.fillStyle = `rgba(16,30,44,${.42 * cl})`; c.fillRect(x, y, ZW, ZH); } c.restore(); };
    const zp = []; let zg = 0;
""")
x.r("    S.sim = (dt, t) => { const u = mod(t, LOOP); let nh = hr;","    S.sim = (dt, t) => { const u = mod(t, LOOP); let nh = hr; if (I > .12) zg += dt * 13; while (zg > 1){ zg--; zp.push({ x:(R() - .6) * 12, a:0, l:.8 + R() * .8 }); } for (let i = zp.length - 1; i >= 0; i--){ zp[i].a += dt; zp[i].x += Math.sin(t * 2 + zp[i].l * 9) * 14 * dt; if (zp[i].a > zp[i].l) zp.splice(i, 1); }")
x.r("H = nar ? 58 : 74, x = nar ? 14 : w - W - 26, y = nar ? h - H - 16 : h - H - 60,","H = nar ? 50 : 56, x = nar ? 14 : w - W - 26, y = nar ? h - H - 14 : h - H - 22, zy = y - ZH - 8,")
x.r("my = y + H / 2;","my = y + H / 2; c.fillStyle = 'rgba(20,28,34,.28)'; c.fillRect(x + 3, zy + 5, W, ZH);")
x.r("ty = nar ? 34 : y - 46,","ty = nar ? 34 : zy - 46,"); x.r("c.fillRect(x, y - 82, W, 82); c.fillRect(x, y + H, W, 34);","c.fillRect(x, zy - 82, W, 82);")
x.cut(" if (!nar){ c.textAlign = 'left'; c.font = `500 13px"," c.restore(); };",""" zoom(c, x, zy, t); c.strokeStyle = 'rgba(244,246,240,.95)'; c.lineWidth = 2.5; c.strokeRect(x, zy, W, ZH); const bw = (W - 20) / (H1 - H0) * W / ZP, fx = clamp(X(hr) - bw * .62, x, x + W - bw); if (ph !== 1){ c.lineWidth = 1.6; c.strokeRect(fx, y + 17, bw, H - 20); c.beginPath(); c.moveTo(fx, y + 17); c.lineTo(x, zy + ZH); c.moveTo(fx + bw, y + 17); c.lineTo(x + W, zy + ZH); c.stroke(); }""")
x.r("S.after = (c, pw) => { const k = pw / w;","S.after = (c, pw) => { const k = pw / w, t = S.t;")
x.r("動く部品が1つもない計器です。","動く部品が1つもない計器です。"); x.r("・横に、同じ紙を平らに広げた図を置き、3Dと同じデータで描く。","・横に、焦げている所を追いかける拡大図（白く光る点、黒い焦げと茶色のふち、のぼる煙）を大きく置き、その下に1日ぶんの紙を平らに広げた図を置く。3Dと同じデータで描く。3Dの煙は、球の向こうにある間は描かない。"); x.r("球を上、広げた紙を下に置く。","球を上、拡大図と広げた紙を下に置く。"); x.w()
import re
s=open('0.css',encoding='utf-8').read(); s=re.sub(r'(mx-s-meter-sun\)\{ ?--stage-h:)\d+px',r'\g<1>580px',s); open('0.css','w',encoding='utf-8').write(s)
