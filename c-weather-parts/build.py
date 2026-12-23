import re,glob
out=''
for p in sorted(glob.glob('[0-9]*.js')):
    s=open(p,encoding='utf8').read(); t=p.replace('.js','.txt')
    try: x=open(t,encoding='utf8').read().strip('\n')
    except FileNotFoundError: x=None
    if x:
        desc,rest=x.split('\n----\n',1)
        s=re.sub(r"\n  init:", lambda m:"\n  "+desc+"\n  init:", s, count=1)
        k=s.rstrip().rfind(' });'); s=s[:k]+",\n  "+rest.strip()+" });\n\n"
    out+=s
open('C:/Myapp/VCD-mx-c-weather/data/mx-c-weather.js','w',encoding='utf8',newline='\n').write(out)
