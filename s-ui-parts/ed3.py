p='C:/Myapp/_review/mx/s-ui-parts/10-thunder.js'
s=open(p,encoding='utf8',newline='').read()
def r(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)
r("y = cy + Math.sin(a) * (rr + e); if (e && !out){ g.strokeStyle","y = cy + Math.sin(a) * (rr + e); used.push([x - w / 2, y - h / 2, w, h]); if (e && !out){ g.strokeStyle")
r("g.lineTo(x, y); g.stroke(); } plate(txt, x, y, bg, fg, 12); }","g.lineTo(x, y); g.stroke(); } return () => plate(txt, x, y, bg, fg, 12); }")
r("tags.forEach(q => record(...q));","tags.map(q => record(...q)).forEach(f => f());   // 先に線、上に札")
open(p,'w',encoding='utf8',newline='').write(s)
