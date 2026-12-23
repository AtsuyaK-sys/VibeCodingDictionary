s=open('ed7.py',encoding='utf-8').read()
import re
exec(s.split("x=F('60.js')")[0])
x=F('60.js'); calls=re.findall(r'^x\.r\((".*?(?<!\\)"),(".*")\)$',s,re.M)
for a,b in calls: x.r(eval(b),eval(a))
x.w()
