from ed import F
import re
t=open('30-domino.txt',encoding='utf8',newline='').read()
nl='\r\n' if '\r\n' in t else '\n'
i=t.index('・絵：62×36'); j=t.index(nl,i)
t=t[:j]+nl+'・立っている間は、札と札のせまい間が暗くて絵が見えないように、左右の面の色を0.12倍に暗くする。かたむくにつれて、もとの色にもどす（ないと、倒す前から絵が透けて見える）。'+t[j:]
open('30-domino.txt','w',encoding='utf8',newline='').write(t)
f=F('99-tail.js'); f.R("人が少ないと、列はできません。","人が少ないと、列はできません。歩き始めの並びは、3本の列になる物を先に選んであります。"); f.save()
