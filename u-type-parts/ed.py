# ed.py ファイル 置きかえ表(json) … 同じ文字列が1つだけある時に置きかえる
import sys, json
f=sys.argv[1]; s=open(f,encoding='utf8').read()
for a,b in json.load(open(sys.argv[2],encoding='utf8')):
    n=s.count(a)
    if n!=1: print('!!',n,a[:70]); continue
    s=s.replace(a,b)
open(f,'w',encoding='utf8',newline='\n').write(s)
