# 使い方：from rep import F ; f=F('x.js'); f.r(a,b); f.save()
class F:
    def __init__(s,p): s.p=p; s.s=open(p,encoding='utf8').read()
    def r(s,a,b,n=1):
        c=s.s.count(a)
        if c!=n: print('!!',c,s.p,a[:80]); return
        s.s=s.s.replace(a,b)
    def save(s): open(s.p,'w',encoding='utf8',newline='\n').write(s.s)
