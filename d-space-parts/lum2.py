import sys; from PIL import Image; import numpy as np
f=sys.argv[1]; ts=sys.argv[2:]; im=np.asarray(Image.open(f).convert('RGB')).astype(float)@[.2126,.7152,.0722]
for i,t in enumerate(ts):
    x=10+(i%3)*528; y=29+(i//3)*277; q=im[y:y+253,x:x+523]
    print(t,'全体%.0f'%q.mean(),'畳(手前)%.0f'%q[225:250,150:360].mean(),'天井・上%.0f'%q[2:26,150:360].mean(),'右の壁%.0f'%q[70:180,470:520].mean(),'左%.0f'%q[70:180,3:60].mean())
