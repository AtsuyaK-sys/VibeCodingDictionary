# 写真をたてに1枚へまとめる：python stack.py 出力.jpg 入力1.jpg 入力2.jpg …
import sys
from PIL import Image
I=[Image.open(f) for f in sys.argv[2:]]; w=max(i.width for i in I)
o=Image.new('RGB',(w,sum(i.height for i in I)),'white'); y=0
for i in I: o.paste(i,(0,y)); y+=i.height
o.save(sys.argv[1],quality=86); print(o.size)
