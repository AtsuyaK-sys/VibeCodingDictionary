s=open('20.js',encoding='utf-8').read()
a="if (dirty){ tex.needsUpdate = true; dirty = false; }"; assert s.count(a)==1
s=s.replace(a,"if (dirty && Math.abs(t - up0) > .025){ tex.needsUpdate = true; dirty = false; up0 = t; }")
a="    S.frame = (dt, t) => { G.position.x"; assert s.count(a)==1
s=s.replace(a,"    let up0 = -1; bake(T, G); bake(T, drum); bake(T, M);\n"+a)
open('20.js','w',encoding='utf-8').write(s)
