import sys,glob
from PIL import Image
d='C:/Myapp/_review/mx/u-hero-photos/'; pat,w,out=sys.argv[1],int(sys.argv[2]),sys.argv[3]
fs=sorted(glob.glob(d+pat)); ims=[Image.open(f) for f in fs]; hs=[i.resize((w,int(i.height*w/i.width))) for i in ims]
W=Image.new('RGB',(w*len(hs),max(i.height for i in hs)),'white')
for k,i in enumerate(hs): W.paste(i,(w*k,0))
W.save(d+out,quality=86); print(fs,W.size)
