# python ed2.py file <<< pairs file: ed list
import sys
def ed(p,prs):
    s=open(p,encoding='utf8').read()
    for a,b in prs:
        assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
