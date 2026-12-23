from PIL import Image
import sys
W=int(sys.argv[2]);ims=[Image.open(p).convert('RGB') for p in sys.argv[3:]]
out=[]
for i in ims:
    px=i.convert('L').point(lambda v:0 if v>250 else 255).getbbox(); i=i.crop((0,0,i.width,px[3]+6)); out.append(i.resize((W,int(i.height*W/i.width))))
cols=[out[0::2],out[1::2]] if len(out)>1 else [out]
o=Image.new('RGB',(W*len(cols),max(sum(i.height for i in c) for c in cols)))
for x,c in enumerate(cols):
    y=0
    for i in c:o.paste(i,(x*W,y));y+=i.height
o.save(sys.argv[1])
