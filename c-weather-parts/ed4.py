p='60.js'; s=open(p,encoding='utf8',newline='').read()
for a,b in [("const s = spread(t), pa = sm(0, .06, s)","const wd = spread(t), pa = sm(0, .06, wd)"),("sm(0, .5, s))","sm(0, .5, wd))"),("(1 - sm(0, .3, s)) - AL * s, top, (AL + AR) * s, hs)","(1 - sm(0, .3, wd)) - AL * wd, top, (AL + AR) * wd, hs)")]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(p,'w',encoding='utf8',newline='').write(s)
