import sys; from PIL import Image; import numpy as np
P='C:/Myapp/_review/mx/d-space-photos/lum/'; ts=sys.argv[1:]
ims=[]
for t in ts:
    a=Image.open(P+f'続き間-1000-{t}.png').convert('RGB'); ims.append(a); q=np.asarray(a).astype(float)@[.2126,.7152,.0722]; h=round(a.height*.85); 
    print(t,'全体%.0f'%q[:h].mean(),'畳(手前)%.0f'%q[int(h*.9):h,300:650].mean(),'天井・上%.0f'%q[2:int(h*.10),300:650].mean(),'右の壁%.0f'%q[int(h*.3):int(h*.7),870:].mean())
w=640;o=Image.new('RGB',(w*3,330*3),'white')
for i,a in enumerate(ims): o.paste(a.resize((w,int(a.height*w/a.width))),((i%3)*w,(i//3)*330))
o.save(P+'sheet.jpg')
