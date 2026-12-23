# python fin.py 部品.js  … 同じ名前の .txt（desc/recipe/reduce/prompt/code を === で区切る）を部品へ入れる
import sys,json,re
f=sys.argv[1]; s=open(f,encoding='utf8').read(); t=open(f.replace('.js','.txt'),encoding='utf8').read()
d={}
for b in re.split(r'^=== ',t,flags=re.M)[1:]:
    k,v=b.split('\n',1); d[k.strip()]=v.strip()
js=lambda x:"'"+x.replace('\\','\\\\').replace("'","\\'").replace('\n','\\n')+"'"
rec='['+', '.join('['+js(l.split('|',1)[0].strip())+', '+js(l.split('|',1)[1].strip())+']' for l in d['recipe'].splitlines())+']'
i=s.index("  desc:"); j=s.index("\n",i); s=s[:i]+"  desc:"+js(d['desc'])+","+s[j:]
i=s.rindex("  recipe:"); s=s[:i]+"  recipe:"+rec+",\n  reduce:"+js(d['reduce'])+",\n  prompt:"+js(d['prompt'])+",\n  code:"+js(d['code'])+" });\n"
open(f,'w',encoding='utf8').write(s)
