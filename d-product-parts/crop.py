import sys
from PIL import Image
# python crop.py 入力.jpg 出力.jpg x0 y0 x1 y1 倍率（0〜1 の割合）
f,o=sys.argv[1:3];a=list(map(float,sys.argv[3:8]));im=Image.open(f);w,h=im.size
im=im.crop((int(a[0]*w),int(a[1]*h),int(a[2]*w),int(a[3]*h)));im.resize((int(im.width*a[4]),int(im.height*a[4])),3).save(o,quality=88)
