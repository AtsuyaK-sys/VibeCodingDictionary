import sys
exec(open('fx2.py', encoding='utf-8').read().split("J = '80-hitotsubu.js'")[0])
which = sys.argv[1]
if which == 'rice':
    ed('80-hitotsubu.js', [
     ("const heya = (g) => { g.fillStyle = '#6b4a2c';", "const heya = (g) => { g.fillStyle = '#eef2f2'; g.fillRect(-40000, -40000, 80000, 80000); g.fillStyle = '#6b4a2c';"),
     ("食卓・家・田んぼまで引いて、季節が変わり、稲穂を通って同じ粒へもどる", "食卓・家・雪の田んぼまで引き、去年の秋へもどって、その粒が実った稲穂を見せる"),
    ])
if which == 'neko':
    ed('10-neko.js', [
     ('はじめて、返事がついた。', 'はじめて、知らせが来た。'),
     ("note = sheet(150, 124, D * 1.5, (g) => { g.fillStyle = C.sticky; g.fillRect(0, 0, 150, 124); g.fillStyle = 'rgba(120,90,0,.12)'; g.fillRect(0, 0, 150, 22);", "note = sheet(158, 148, D * 1.5, (g) => { g.fillStyle = C.sticky; g.fillRect(0, 0, 158, 148); g.fillStyle = 'rgba(120,90,0,.12)'; g.fillRect(0, 0, 158, 24);"),
     ("g.fillText(s, 11, 45 + i * 31)); });", "g.fillText(s, 13, 54 + i * 35)); });"),
     ("g.translate(247, 268 - (1 - a) * 26);", "g.translate(240, 270 - (1 - a) * 26);"),
     ("g.drawImage(note, 0, 0, 150, 124);", "g.drawImage(note, 0, 0, 158, 148);"),
     ("g.font = `900 20px ${GO}`; g.fillText('見かけたら、よしの米店へ', 22, 460);", "g.font = `900 18.5px ${GO}`; g.fillText('見かけたら、よしの米店へ', 22, 459);"),
     ("g.translate(238, 370 - (1 - a) * 46); g.rotate(.07 + (1 - a) * .2); g.scale(.9, .9);", "g.translate(262, 398 - (1 - a) * 46); g.rotate(.06 + (1 - a) * .2); g.scale(.82, .82);"),
     ("g.translate(nar ? 281 : 282,", "g.translate(nar ? 275 : 282,"),
    ])
if which == 'hashira':
    ed('20-hashira.js', [
     ("CX = nar ? w * .66 : w * .37, FILL", "CX0 = nar ? w * .66 : w * .37, CX6 = nar ? w * .15 : w * .055, FILL"),
     ("back = pr(T, 11.5, 1.1, ease.inOutSine), X = (cm) => CX + cm * s;", "back = pr(T, 11.5, 1.1, ease.inOutSine), CX = CX0 + CX6 * sm(3.1, 3.8, T) * (1 - sm(4.9, 5.6, T));   // 6才の間だけ、たんすの上が入るように少し右へ寄せる"),
     ("const cx = -160; g.fillStyle = '#7c4722'; g.fillRect(cx - 34, -100, 68, 96);", "const cx = -101; g.fillStyle = '#7c4722'; g.fillRect(cx - 34, -100, 68, 96);"),
     ("g.fillStyle = C.white; g.beginPath(); g.moveTo(cx - 20, -103);", "g.save(); g.translate(cx + (nar ? 25 : 18), -103); g.scale(.8, .8); g.translate(-cx, 103); g.fillStyle = C.white; g.beginPath(); g.moveTo(cx - 20, -103);"),
     ("g.arc(cx + a, b, 3.6, 0, TAU); g.fill(); }", "g.arc(cx + a, b, 3.6, 0, TAU); g.fill(); } g.restore();"),
     ("txt === '14才' ? -y", "txt === '14才' || l ? -y"),
    ])
    ed('21-hashira-text.js', [
     ("['続く物', ", "['6才の場面', '「たんすの上が見えた。」の間だけ、絵を右へ画面の5.5%（スマホは15%）寄せて、高さ103センチのたんすの上と花びんを左に見せる'], ['続く物', "),
     ("・終わり：大人になったみどりが、", "・6才の文は「たんすの上が見えた。」。母の後ろに高さ103センチのたんすを置き、この場面だけ絵を少し右へ寄せて、たんすの上の花びんまで見せる。\n・終わり：大人になったみどりが、"),
    ])
