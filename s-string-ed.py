import sys,re
# 使い方: python ed.py file <<< "OLD\n=====\nNEW\n#####\n..." 置き換えは1回だけ当たること
f=sys.argv[1]; s=open(f,encoding='utf8').read()
for i,b in enumerate(sys.stdin.buffer.read().decode('utf8').split('\n#####\n')):
    o,n=(b+'\n').split('\n=====\n'); o=o.strip('\n'); n=n.strip('\n')
    c=s.count(o)
    if c!=1: print('NG',i,c,o[:80]); continue
    s=s.replace(o,n)
open(f,'w',encoding='utf8',newline='\n').write(s); print('ok')
