import sys,re
f=sys.argv[1]; s=open(f,encoding='utf8').read()
edits=eval(open(sys.argv[2],encoding='utf8').read())
for a,b in edits:
    if s.count(a)!=1: print('NG',s.count(a),a[:70]); continue
    s=s.replace(a,b)
open(f,'w',encoding='utf8',newline='\n').write(s)
