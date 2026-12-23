from fy1 import *
ed('40-manga.js',[
 ("t.fx('ドカッ', 84, 46, 41, -.14)","t.fx('ドカッ', 78, 174, 38, -.1)"),
 ("fx('ヒュー', 236, 104, 26, -.08)","fx('ヒュー', nar ? 246 : 236, 104, nar ? 22 : 26, -.08)"),
 ("[w * 1.02, H * .42]","[w * .93, H * .42]")])
ed('20-hashira.js',[
 ("g.textAlign = l ? 'left' : 'right'; g.fillText(txt, l ? -14 : 14, txt === '14才' || l ? -y + (nar ? 5.8 : 4.6) : -y - 1); g.restore(); };",
  "/* 年の字は、柱の右の外。人の体にも、ほかの線にも重ならない。母の字だけ、線の少し下 */ g.textAlign = 'left'; g.fillText(txt, 17, l ? -y + (nar ? 5 : 4) : -y + (txt === '14才' ? -.4 : 1.6)); g.restore(); };"),
 ("g.textAlign = 'right'; g.fillText('はる', 14, -68.4); g.restore(); }","g.textAlign = 'left'; g.fillText('はる', 17, -68.4); g.restore(); }")])
s=rd('90-denwa.js')
a=s.index("      if (T < 5.2){ const q = [A,"); b=s.index("\n",a); line=s[a:b].rstrip('\r')
assert s[b+1:].lstrip().startswith("else {")
p="      P1((g) => { g.translate(0, br); hito(g, true, low, joy); });"
s=s.replace(line,"      if (T >= 5.2) {").replace("      if (T >= 5.2) {\r\n      else {","      if (T >= 5.2){").replace("      if (T >= 5.2) {\n      else {","      if (T >= 5.2){")
# 先端の計算と線を、人物より前（後ろの層）へ
t0=s.index("const tip = (x, s) =>"); t1=s.index(";",s.index("lw = nar ? 2.6 : 4",t0))+1; tip=s[t0:t1]; s=s[:t0]+s[t1:]
nl='\r\n' if '\r\n' in s else '\n'
i=s.index(p); s=s[:i]+"      /* 黄色い線。A：母の受話器、B：娘の受話器。つながっている間は、二人の後ろを通す */"+nl+"      "+tip+nl+line+nl+s[i:]
wr('90-denwa.js',s)
