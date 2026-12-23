def E(p,L):
    s=open(p,encoding='utf-8',newline='').read()
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w',encoding='utf-8',newline='').write(s)
def cut(p,a,b,new):
    s=open(p,encoding='utf-8',newline='').read(); assert s.count(a)==1,(a,s.count(a)); i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]; open(p,'w',encoding='utf-8',newline='').write(s)
