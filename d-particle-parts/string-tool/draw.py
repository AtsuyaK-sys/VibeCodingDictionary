import json,re,sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
Z=int(sys.argv[2]) if len(sys.argv)>2 else 240; K=1200/200
ops=json.load(open(sys.argv[1])); im=Image.new('L',(1200,1200),255); d=ImageDraw.Draw(im)
def pts(p):
    t=re.findall(r'[MLQCAZ]|-?[\d.]+',p); i=0; out=[]; cur=None
    while i<len(t):
        c=t[i]; i+=1
        if c=='Z': out.append(out[0]); continue
        n={'M':2,'L':2,'Q':4,'C':6,'A':7}[c]; a=list(map(float,t[i:i+n])); i+=n
        if c in 'ML': out.append((a[0],a[1]))
        elif c=='Q':
            x,y=out[-1]
            for k in range(1,17): u=k/16; out.append(((1-u)**2*x+2*u*(1-u)*a[0]+u*u*a[2],(1-u)**2*y+2*u*(1-u)*a[1]+u*u*a[3]))
        elif c=='C':
            x,y=out[-1]
            for k in range(1,25): u=k/24; q=1-u; out.append((q**3*x+3*q*q*u*a[0]+3*q*u*u*a[2]+u**3*a[4],q**3*y+3*q*q*u*a[1]+3*q*u*u*a[3]+u**3*a[5]))
        elif c=='A':
            x,y=out[-1]; cx=(x+a[5])/2; s=1 if x<a[5] else -1
            for k in range(1,25): u=k/24*np.pi; out.append((cx-s*a[0]*np.cos(u),y+s*a[1]*np.sin(u)))
    return out
for v,p,wd,m in ops:
    P=pts(p); g=round(255*(1-v))
    for f in ([0,1] if m else [0]):
        Q=[((200-x if f else x)*K,y*K) for x,y in P]
        if wd:
            d.line(Q,fill=g,width=int(wd*K),joint='curve')
            for q in (Q[0],Q[-1]): r=wd*K/2; d.ellipse([q[0]-r,q[1]-r,q[0]+r,q[1]+r],fill=g)
        elif len(Q)>2: d.polygon(Q,fill=g)
im=im.filter(ImageFilter.GaussianBlur(3)).resize((Z,Z),Image.LANCZOS); im.tobytes(); open('t.raw','wb').write(im.tobytes()); im.save('t.png')
