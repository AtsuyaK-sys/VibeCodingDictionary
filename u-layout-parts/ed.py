# ed.py ファイル：標準入力の「<<<前>>>後===」の組で置きかえる。見つからない時は知らせる
import sys
f=sys.argv[1]; s=open(f,encoding='utf8').read(); t=sys.stdin.buffer.read().decode('utf8')
for p in t.split('\n===\n'):
    if '\n>>>\n' not in p: continue
    a,b=p.split('\n>>>\n',1); a=a.strip('\n'); b=b.strip('\n')
    n=s.count(a)
    if n!=1: print('!!',n,a[:70]); continue
    s=s.replace(a,b)
open(f,'w',encoding='utf8',newline='\n').write(s)
