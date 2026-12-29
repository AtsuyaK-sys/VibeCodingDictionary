import sys
from PIL import Image
out,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[]
for f in sys.argv[4:]:
    try: i=Image.open(f).convert('RGB')
    except Exception as e: print(f,e); continue
    r=w/i.width; i=i.resize((w,int(i.height*r))); ims.append(i.crop((0,0,w,min(h,i.height))))
s=Image.new('RGB',(w*len(ims)+10*(len(ims)-1),max(i.height for i in ims)),'#f0f'); x=0
for i in ims: s.paste(i,(x,0)); x+=w+10
s.save(out,quality=82); print(out,s.size)
