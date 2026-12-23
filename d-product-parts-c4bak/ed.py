import sys
# python ed.py file < pairs separated by lines '=>' and '----'
p=sys.argv[1];s=open(p,encoding='utf8').read()
for blk in sys.stdin.buffer.read().decode('utf8').replace('\r','').split('\n----\n'):
    a,b=blk.strip('\n').split('\n=>\n') if '\n=>\n' in blk else (blk.strip('\n').removesuffix('\n=>'),'')
    if a not in s: print('NOT FOUND:',a[:90]); continue
    if s.count(a)>1: print('x',s.count(a),a[:50])
    s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s)
