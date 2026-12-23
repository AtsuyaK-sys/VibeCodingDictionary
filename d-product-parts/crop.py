import sys
from PIL import Image
f,x0,y0,x1,y1,k=sys.argv[1],*map(float,sys.argv[2:7])
O='C:/Myapp/_review/mx/d-product-photos/wip/'
im=Image.open(O+f+'.jpg').crop((int(x0),int(y0),int(x1),int(y1)));im.resize((int(im.width*k),int(im.height*k)),3).save(O+'crop.jpg',quality=90)
