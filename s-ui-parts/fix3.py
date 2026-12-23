for p,a,b in [('90-chores.js',"mix.onclick = () => shift(","mix.onclick = (e) => e.detail < 2 && shift("),('60-pleat.js',"raw.onclick = () => fold(","raw.onclick = (e) => e.detail < 2 && fold(")]:
    s=open(p,encoding='utf8').read(); assert a in s; s=s.replace(a,b+"" if False else b); open(p,'w',encoding='utf8').write(s)
