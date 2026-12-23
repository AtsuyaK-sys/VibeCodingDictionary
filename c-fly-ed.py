import sys,io
# usage: ed.py file <<< JSON-less blocks: @@@old===new
p=sys.argv[1]; s=io.open(p,encoding='utf-8').read(); t=sys.stdin.buffer.read().decode('utf-8').replace('\r\n','\n')
for b in t.split('@@@')[1:]:
    a,c=b.split('===>',1); a=a.strip('\n'); c=c.strip('\n')
    n=s.count(a)
    if n!=1: print('!!',n,a[:90]); continue
    s=s.replace(a,c)
io.open(p,'w',encoding='utf-8',newline='\n').write(s)
