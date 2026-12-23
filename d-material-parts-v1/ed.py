import sys
def ed(p,rs):
    s=open(p,encoding='utf8').read()
    for a,b in rs:
        assert a in s,(p,a[:90])
        s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
