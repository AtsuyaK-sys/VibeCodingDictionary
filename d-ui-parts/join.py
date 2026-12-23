import sys,glob,os,time
from PIL import Image
O='C:/Myapp/_review/mx/d-ui-photos/wip/'; o,ws=sys.argv[1],sys.argv[2].split(',')
rows=[]
for w in ws:
    f=[x for x in open(O+o+'.txt').read().split('\n') if f'{o}-{w}-' in x]
    im=[Image.open(x) for x in f]; c=(2 if len(im)>1 else 1) if int(w)>=600 else 99
    if int(w)<600: im=[i.resize((round(i.width*.72),round(i.height*.72)),3) for i in im]
    for k in range(0,len(im),c): rows.append(im[k:k+c])
# スマホの列は横に並べる
if len(ws)>1 and all(int(w)<600 for w in ws[-2:]) and len(rows)>=2: rows[-2:]=[rows[-2]+rows[-1]]
sys.exit() if not rows else 0
W=max(sum(i.width+6 for i in r) for r in rows); H=sum(max(i.height for i in r)+6 for r in rows); out=Image.new('RGB',(W,H),'white'); y=0
for r in rows:
    x=0
    for i in r: out.paste(i,(x,y)); x+=i.width+6
    y+=max(i.height for i in r)+6
out.save(O+o+'.jpg',quality=88); print(out.size)
