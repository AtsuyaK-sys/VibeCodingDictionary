from PIL import Image
import numpy as np
im=Image.open('C:/Myapp/_review/mx/c3-fix/video/wip/video-1000-only-1.jpg').convert('RGB')
a=np.asarray(im)/255.; L=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)@[.2126,.7152,.0722]
k=im.size[0]/1600; F=[]
for i in range(12):
    x=int((14+(i%3)*528.5)*k); y=int((50+(i//3)*277)*k); F.append(L[y:y+int(205*k), x:x+int(325*k)])
F=np.array(F); print('平均',F.mean((1,2)).round(3))
sw=np.zeros(F.shape[1:]); ext=F[0].copy(); dr=np.zeros_like(ext)
for f in F[1:]:
    up=(f-ext>=.1); dn=(ext-f>=.1)
    sw+=(up&(dr!=1))|(dn&(dr!=-1)); dr=np.where(up,1,np.where(dn,-1,dr))
    ext=np.where(up|dn,f,np.where(dr==1,np.maximum(ext,f),np.where(dr==-1,np.minimum(ext,f),ext)))
print('1回以上',(sw>=1).mean().round(2),'2回以上',(sw>=2).mean().round(2),'4回以上',(sw>=4).mean().round(2))
