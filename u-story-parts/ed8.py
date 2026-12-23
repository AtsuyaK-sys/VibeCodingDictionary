p='40-manga.js';s=open(p,encoding='utf8').read()
def R(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b)
R("const i = min(5, cur()); if (S.no !== i || S.la !== (cur() >= 6)){ S.no = i; S.la = cur() >= 6;","let i = 5; while (i && T < INKAT[i]) i--; const la = T >= 12.2; if (S.no !== i || S.la !== la){ S.no = i; S.la = la;")
open(p,'w',encoding='utf8').write(s)
p='41-manga-text.js';s=open(p,encoding='utf8').read()
R("上の段は画面の高さの約42〜48%","上の段は画面の高さの約37〜46%")
open(p,'w',encoding='utf8').write(s)
