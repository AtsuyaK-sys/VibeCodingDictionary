import sys,glob
from PIL import Image
w=sys.argv[1];fs=[f'C:/Myapp/_review/mx/c3-fix2/ui/last/after-{w}-{n}.jpg' for n in ['chores','chores-d2','chores-d13','subs-late','subs-early','subs-fit','thunder-near','thunder-7km','thunder-1km','thunder-lost']]
im=[Image.open(f) for f in fs];cols=5 if im[0].width<500 else 2
W=max(i.width for i in im)+6;H=max(i.height for i in im)+6;o=Image.new('RGB',(W*cols,H*((len(im)+cols-1)//cols)),'white')
for k,i in enumerate(im):o.paste(i,(k%cols*W,k//cols*H))
o.save(f'C:/Myapp/_review/mx/c3-fix2/ui/last/after-{w}-all.jpg',quality=88)
