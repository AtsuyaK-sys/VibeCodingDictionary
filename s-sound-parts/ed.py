# 使い方: python ed.py ファイル < JSON風の (前,後) の組。1か所だけ置きかえる
import sys
def run(p, pairs):
    s=open(p,encoding='utf-8').read()
    for a,b in pairs:
        assert s.count(a)>=1, 'NOT FOUND: '+a[:80]
        s=s.replace(a,b)
    open(p,'w',encoding='utf-8',newline='\n').write(s)
