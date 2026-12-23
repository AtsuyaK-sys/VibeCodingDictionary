import sys
exec(open('fx2.py', encoding='utf-8').read().split("J = '80-hitotsubu.js'")[0])
which = sys.argv[1]
if which == 'neko':
    ed('10-neko.js', [("g.translate(262, 398 - (1 - a) * 46);", "g.translate(262, 384 - (1 - a) * 46);")])
if which == 'hashira':
    ed('20-hashira.js', [
     ("CX6 = nar ? w * .15 : w * .055", "CX6 = nar ? w * -.3 : w * .055"),
     ("だけ、たんすの上が入るように少し右へ寄せる", "だけ、たんすの上が入るように横へ寄せる（たんすは、パソコンでは母の後ろ、スマホでは柱の右）"),
     ("const cx = -101;", "const cx = nar ? 57 : -101;"), ("cx + (nar ? 25 : 18), -103", "cx + (nar ? 0 : 18), -103"),
    ])
    ed('21-hashira-text.js', [
     ("の間だけ、絵を右へ画面の5.5%（スマホは15%）寄せて、高さ103センチのたんすの上と花びんを左に見せる", "の間だけ、絵を右へ画面の5.5%寄せて、母の後ろの、高さ103センチのたんすの上と花びんを見せる（スマホはたんすを柱の右に置き、絵を左へ30%寄せる）"),
     ("母の後ろに高さ103センチのたんすを置き、この場面だけ絵を少し右へ寄せて、たんすの上の花びんまで見せる。", "母の後ろに高さ103センチのたんすを置き、この場面だけ絵を少し右へ寄せて、たんすの上の花びんまで見せる。スマホでは、たんすを柱の右に置き、絵を左へ寄せる。"),
    ])
if which == 'manga':
    ed('40-manga.js', [
     ("&& T < 5.7 && !nar){", "&& T < 5.7){"), ("g.font = `900 13px ${GO}`; g.globalAlpha = 1;", "g.font = `900 ${nar ? 10.5 : 13}px ${GO}`; g.textAlign = 'left'; g.globalAlpha = 1; const gs = nar ? 24 : 34, go = nar ? 34 : 46;"),
     ("g.fillText('ゴロ', x - 46 - j * 34, ys(x - 40 - j * 34) + 5 + (j % 2) * 2);", "g.fillText('ゴロ', x - go - j * gs, ys(x - go - j * gs) + (nar ? 4 : 5) + (j % 2) * (nar ? 0 : 2));"),
     ("t.fx('ドカッ', 96, 50, 46, -.14);", "t.fx('ドカッ', 84, 46, 41, -.14);"),
     ("B = 48, H = h - B,", "B = nar ? 78 : 48, H = h - B,"),
    ])
    ed('40-manga.css', [
     ("  .mx-u-story-manga .ti{ display:none; }", "  .mx-u-story-manga .bar{ height:78px; flex-wrap:wrap; align-content:center; row-gap:6px; }\n  .mx-u-story-manga .ti{ order:0; width:100%; margin:0; font-size:18px; }".replace('\n', '\r\n' if '\r\n' in rd('40-manga.css') else '\n')),
    ])
if which == 'nuno':
    ed('60-nuno.js', [
     ("if (f) for (let i = 0; i < 26; i++){ g.fillStyle = `rgba(233,228,214,${.1 + .16 * r()})`; g.beginPath(); g.ellipse(r() * SW, r() * SH, 20 + r() * 50, 14 + r() * 30, r() * 3, 0, TAU); g.fill(); } });",
      "if (f){ /* 色あせ：全体を同じうすさに。糸の向きにそった、細いかすれだけを足す */ for (let i = 0; i < 420; i++){ g.fillStyle = `rgba(233,228,214,${.05 + .09 * r()})`; g.fillRect(r() * SW, r() * SH - 40, .8 + r() * 1.4, 30 + r() * 150); } for (let y = 1; y < SH; y += 4){ g.fillStyle = `rgba(233,228,214,${.03 + .05 * r()})`; g.fillRect(0, y, SW, 1); } } });"),
     ("<b>綿</b>また、咲いた。", "<b>綿</b>また、綿が吹いた。"),
     ("灰→綿の花。だんだん", "灰→綿の実。だんだん"),
     ("for (let i = 0; i < 5; i++){ g.fillStyle = i % 2 ? '#c99b5e' : '#d2a76b'; g.fillRect(x0, -150 + i * 62, x1 - x0, 60); } g.fillStyle = 'rgba(255,248,226,.5)'; g.fillRect(-215, -62, 430, 124); g.globalAlpha = 1; }",
      """const r = rng(14); for (let i = 0; i < 5; i++){ const Y = -150 + i * 62; g.fillStyle = i % 2 ? '#c99b5e' : '#d2a76b'; g.fillRect(x0, Y, x1 - x0, 60); g.strokeStyle = 'rgba(120,72,24,.28)'; g.lineWidth = 1.4; g.lineCap = 'round'; g.beginPath(); for (let j = 0; j < 9; j++){ const X = x0 + r() * (x1 - x0 - 150), y = Y + 8 + r() * 44, l = 50 + r() * 130; g.moveTo(X, y); g.quadraticCurveTo(X + l / 2, y + 5 * (r() - .5), min(x1 - 4, X + l), y + 2 * (r() - .5)); } g.stroke(); g.fillStyle = 'rgba(80,44,12,.5)'; g.fillRect(lerp(x0, x1, mod(.23 + i * .37, .9)), Y, 2, 60); }
        /* ふいた跡：左右に往復した、ぬれた帯 */ g.save(); g.beginPath(); g.rect(x0, -150, x1 - x0, 310); g.clip(); for (let i = 0; i < 7; i++){ const y = -50 + i * 16, d = 26 * sin(i * 2.3); g.strokeStyle = `rgba(96,54,16,${i % 2 ? .12 : .18})`; g.lineWidth = 17; g.beginPath(); g.moveTo(-196 + d, y); g.quadraticCurveTo(0, y + 6 * sin(i), 196 + d * .6, y); g.stroke(); } g.strokeStyle = 'rgba(255,250,232,.7)'; g.lineWidth = 2.6; g.beginPath(); for (const [a, b, y] of [[-150, 30, -40], [70, 180, -14], [-190, -90, 14], [20, 170, 36]]){ g.moveTo(a, y); g.lineTo(b, y); } g.stroke(); g.restore(); g.globalAlpha = 1; }"""),
    ])
    ed('60-nuno.css', [("letter-spacing:.04em; opacity:.72;", "letter-spacing:.04em; opacity:.86;")])
    X = '61-nuno-text.js'
    ed(X, [("着物のはじまりだった白い綿が咲きます。", "着物のはじまりだった白い綿が、実からふき出します。"), ("使うほど色をあせさせる。", "使うほど色をあせさせる。色あせは布の全体を同じうすさにし、糸の向きの細いかすれだけを足す（丸いまだらにしない）。"),
     ("左右に動いて床をふく", "左右に動いて板の床をふき、ふいた跡が横に残る"), ("6 綿「また、咲いた。」灰が土に広がり、芽がのびて、白い綿が開く", "6 綿「また、綿が吹いた。」灰が土に広がり、芽がのびて、実がはじけて白い綿が出る（白いのは花ではなく実の中身）")])
if which == 'umi':
    ed('70-umi.js', [("灯りをつけたら、海の底は赤だらけだった", "灯りをつけたら、深い海は赤だらけだった"),
     ("const oth = sm(330, 500, d); for (let i = WHO.length - 1; i > 0; i--) if (oth > 0){ g.globalAlpha = oth; put(g, i, 1, t, (1 - oth) * 90); } g.globalAlpha = 1;", ""),
     ("/* 黒くなった生き物たち（底に着くまでは、まん中のエビだけ） */", "/* まわりの生き物は、灯りをつけるまで描かない。見えるのは、まん中のエビの影だけ */"),
     ("rgb(${[24, 255, 255].map", "rgb(${[24, 255, 255].map")])
    X = '71-umi-text.js'
    ed(X, [("まわりにいたクラゲや魚まで、みんな赤かったと分かります。", "それまで見えなかったクラゲや魚が現れ、みんな赤かったと分かります。"),
     ("まわりの暗がりに、赤いクラゲ・魚・小さいエビもいたと分かるようにする。", "まわりの暗がりに、赤いクラゲ・魚・小さいエビもいたと、ここで初めて分かるようにする（灯りの前には、影も見せない）。")])
if which == 'teiden':
    ed('30-teiden.js', [("dark = sheet(w, HH, D, (g) => { facade(g, 0); ground(g, 0); });", "dark = sheet(w, HH, D, (g) => { facade(g, 0); ground(g, 0); /* 真っ暗でも読めるだけの、ごく弱い輪かく：屋上の線・階の線・窓のふち */ g.strokeStyle = 'rgba(150,172,226,.34)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 1); g.lineTo(w, 1); g.stroke(); g.strokeStyle = 'rgba(140,162,220,.2)'; g.lineWidth = 1; for (let i = 0; i < NC * NF; i++){ const x = ux(i) + WX, y = 17 + uy(i) + WY; g.strokeRect(x, y, WW, WH); g.beginPath(); g.moveTo(x + WW / 2, y); g.lineTo(x + WW / 2, y + WH); g.stroke(); } });")])
if which == 'denwa':
    ed('00-head.js', [("if (S.T >= +b.dataset.to - .05) on = i;", "if (S.T >= +(b.dataset.on || b.dataset.to) - .05) on = i;")])
    s = rd('60-nuno.js')
    for i, (to, on) in enumerate([('3.2', '2.4'), ('5.6', '4.8'), ('8.6', '7.2'), ('11', '9.8'), ('14', '12')]):
        assert s.count('data-to="%s"' % to) == 1; s = s.replace('data-to="%s"' % to, 'data-to="%s" data-on="%s"' % (to, on))
    wr('60-nuno.js', s)
    ed('70-umi.js', [('data-to="13"', 'data-to="13" data-on="9.9"')])
    ed('90-denwa.js', [
     ("<p>いそがしい<i>んだって。</i></p>", "<p>仕事が、<i>いそがしいの。</i></p>"),
     ('data-to="6.4">切る', 'data-to="6.4" data-on="5.2">切る'), ('data-to="14">会いに行く', 'data-to="14" data-on="8.4">会いに行く'),
     ("K = nar ? .6 : 1.1", "K = nar ? .52 : 1.1"),
     ("lx = lerp(w * .25 - gap / 2,", "lx = lerp(w * (nar ? .17 : .25) - gap / 2 * (nar ? .3 : 1),"),
     ("rx = lerp(w * .75 + gap / 2,", "rx = lerp(w * (nar ? .83 : .75) + gap / 2 * (nar ? .3 : 1),"),
     ("const x = -128; box(g, x - 46, -92, 92, 152, C.kon2);", "const x = nar ? 26 : -128; if (nar) g.translate(0, 34); box(g, x - 46, -92, 92, 152, C.kon2);"),
     ("if (out > 0){ g.globalAlpha = out; g.drawImage(soto, mx - 2 + gap / 2, 0, w / 2 + 2, H);", "if (out > 0){ /* 朝の上に、雪の夜が右はしから幕のように入る（色をまぜない） */ g.beginPath(); g.rect(w - (w - mx) * out, 0, w, H); g.clip(); g.drawImage(soto, mx - 2 + gap / 2, 0, w / 2 + 2, H);"),
    ])
    X = '91-denwa-text.js'
    s = rd(X); assert s.count('「いそがしいんだって。」') == 1
    s = s.replace('「いそがしいんだって。」', '「仕事が、いそがしいの。」'); wr(X, s)
    ed(X, [("右の背景は、朝から雪の夜へ。足もとに旅行かばん", "右の背景は、右はしから雪の夜が幕のように入って、朝と入れかわる（色をまぜると灰色ににごる）。旅行かばんを持つ"),
      ("自動でも14秒で進む。", "自動でも14秒で進む。選ばれた印は、線が切れたら「切る」、ドアが見えはじめたら「会いに行く」に移す。\n・スマホ：二人を左右のはしへ寄せ、間に電話の線がよく見えるようにする。旅行かばんは娘の体の前に置く。".replace('\n', '\r\n' if '\r\n' in s else '\n'))])
