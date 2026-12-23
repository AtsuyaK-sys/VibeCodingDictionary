p='60-nuno.js';s=open(p,encoding='utf8').read()
def R(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b)
R("CX = nar ? w * .4 : w * .36, CY = nar ? 268 : h * .47, K = nar ? .56 : 1,","CX = nar ? w * .5 : w * .36, CY = nar ? 362 : h * .47, K = nar ? w / 556 : 1,")
R("(w - CX) / K * (nar ? 1 : .56)","(w - CX) / K * (nar ? 1.1 : .56)")
R("if (k1 > 0 && T < 4){ const u = T - 2.3; for (const q of [-1, 1]){ g.save();","if (k1 > 0 && T < 3.5){ const u = T - 2.3; for (const q of [-1, 1]){ g.save(); g.globalAlpha = 1 - sm(3.1, 3.5, T);")
open(p,'w',encoding='utf8').write(s)
p='60-nuno.css';s=open(p,encoding='utf8').read()
R("right:14px; top:52px;","right:16px; top:46px;")
open(p,'w',encoding='utf8').write(s)
