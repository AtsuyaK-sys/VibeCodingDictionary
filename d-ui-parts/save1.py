# python save1.py "文" 部品名...  ：HEAD の data のうち、名前を挙げた部品だけを今の物に入れ替えて、1件ずつ保存する
import sys, glob, subprocess as sp
G='C:/Myapp/VCD-mx-d-ui'; run=lambda *a: sp.run(a, cwd=G, check=True, capture_output=True, text=True, encoding='utf8').stdout
for ext in ('js','css'):
    names=sorted(glob.glob('[1-9][0-8]-*.'+ext)); full=['00-head.'+ext]+names+(['zz-tail.js'] if ext=='js' else [])
    head=run('git','show','HEAD:data/mx-d-ui.'+ext); cur={n:open(n,encoding='utf8').read() for n in full}
    pos=[]
    for n in full:
        first=cur[n].lstrip('\n').split('\n')[0]; i=head.find(first); assert i>=0 and head.count(first)==1,(n,first[:60]); pos.append(i)
    pos[0]=0; assert pos==sorted(pos); pos.append(len(head)); out=''
    for k,n in enumerate(full):
        out+= cur[n] if any(w in n for w in sys.argv[2:]) else head[pos[k]:pos[k+1]]
    open(f'{G}/data/mx-d-ui.{ext}','w',encoding='utf8',newline='\n').write(out)
sp.run(['node','--check',G+'/data/mx-d-ui.js'],check=True)
print(run('git','diff','--stat')); run('git','add','data/mx-d-ui.js','data/mx-d-ui.css'); run('git','commit','-qm','3Dの動き表現集：'+sys.argv[1])
