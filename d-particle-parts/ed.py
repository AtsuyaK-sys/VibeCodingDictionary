import re
class F:
    def __init__(s,f): s.f=f; s.t=open(f,encoding='utf8',newline='').read()
    def R(s,a,b,n=1):
        assert s.t.count(a)==n,(s.f,s.t.count(a),a[:90]); s.t=s.t.replace(a,b); return s
    def span(s,a,b,new):  # a の始まりから b の手前まで
        assert s.t.count(a)==1,(s.t.count(a),a[:80]); i=s.t.index(a); j=s.t.index(b,i); s.t=s.t[:i]+new+s.t[j:]; return s
    def save(s): open(s.f,'w',encoding='utf8',newline='').write(s.t)
