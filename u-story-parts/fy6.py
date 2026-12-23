from fy1 import *
import re
J='20-hashira.js'; s=rd(J)
a=s.index("      const mk = (y, q, txt, col, x0 = 0)"); b=s.index("\n",a)
s=s[:a]+"""      /* 年の札は、柱と子の体の右の外に、白い紙で。線が近い 14才・18才・母は、札だけ上下に離す */
      const TX = max(nar ? 11.5 : 16.5, min(V, 162.3) * (nar ? .18 : .195) - 4), FZ = min(nar ? 5 : 4.4, (nar ? 11 : 17) / s), LY = { '母':152, '14才':158.6, '18才':165.2, '1才':77.6, 'はる':71 };
      const mk = (y, q, txt, col) => { if (q <= 0) return; const ly = LY[txt] || y, tw = FZ * (txt === '母' ? 1.5 : txt === 'はる' ? 2.4 : txt.length > 2 ? 2.7 : 2.1); g.save(); g.strokeStyle = col; g.lineWidth = .7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, -y); g.lineTo(lerp(-14, 14, q), -y - .15); if (q >= 1) g.lineTo(TX, -ly); g.stroke(); g.globalAlpha = q; g.fillStyle = col; g.fillRect(TX, -ly - FZ * .62, tw, FZ * 1.24); g.fillStyle = '#4a2414'; g.font = `700 ${FZ}px ${GO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, TX + tw / 2, -ly + FZ * .05); g.restore(); };\r"""+s[b:]
a=s.index("if (hq > 0){ g.save();"); b=s.index("g.restore(); }",a)+len("g.restore(); }")
s=s[:a]+"mk(73.6, hq, 'はる', '#ffd84f');"+s[b:]
s=s.replace("LY[txt] || y","LY[txt] || y"); wr(J,s)
ed('90-denwa.js',[("lerp(H - (nar ? 26 : 34), (A[1] + B[1]) / 2, tense)","lerp(H - (nar ? 26 : 34), H - 100 * K, tense)"),
 ("const q = [A, [lerp(A[0], mx, .3), lerp(A[1], sag, .75)],","const kx = lerp(.3, .04, tense), ky = lerp(.75, 1, tense), q = [A, [lerp(A[0], mx, kx), lerp(A[1], sag, ky)],"),
 ("[lerp(B[0], mx, .3), lerp(B[1], sag, .75)], B]","[lerp(B[0], mx, kx), lerp(B[1], sag, ky)], B]"),
 ("      /* 黄色い線。A：母の受話器、B：娘の受話器 */","      /* 切れたあとの線は、体の手前にたれる */")])
s=rd('60-nuno.js')
for p,q in [('2.4','2.9'),('4.8','5.3'),('7.2','7.9'),('9.8','10.3'),('12','12.8')]: s=s.replace('data-on="%s"'%p,'data-on="%s"'%q)
wr('60-nuno.js',s)
ed('70-umi.js',[("['k', w * .1, 268, .42, .1, 1]","['k', w * .2, 268, .42, .1, 1]")])
ed('30-teiden.js',[("coat = lt ? '#1a1c2b' :","coat = lt ? ['#40508a', '#6a5486', '#3d6f94', '#7a6468'][m % 4] :"),("hair = lt ? '#0d0e18'","hair = lt ? '#2a1f2b'"),("skin = lt ? '#3a2d33'","skin = lt ? '#c08a64'")])
