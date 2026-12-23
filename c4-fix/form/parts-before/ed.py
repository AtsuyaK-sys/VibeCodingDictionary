p='50-foil.js'; s=open(p,encoding='utf-8').read()
a=" + (1. - air) * .035 * vec3(w1(vS.x * 3.1 + vS.y * 1.7), w1(vS.x * 2.3 - vS.y * 2.6 + 4.), 0.)"
assert s.count(a)==1
open(p,'w',encoding='utf-8',newline='').write(s.replace(a,""))
