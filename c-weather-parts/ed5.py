p='60.js'; s=open(p,encoding='utf8',newline='').read()
for a,b in [(".99 - r * 1.1)",".985 - r * 1.25)"),("y + r * 1.1 >= .985","y + r * 1.25 >= .98"),
("spread = (t) => hits.reduce((a, q) => a + (t > q[0] ? q[1] * (1 - Math.exp((q[0] - t) * .5)) : 0), 0) / HT;","spread = (t) => 1 - Math.exp(-4.5 / HT * hits.reduce((a, q) => a + (t > q[0] ? q[1] * (1 - Math.exp((q[0] - t) * 1.2)) : 0), 0));"),
("const wd = spread(t), pa = sm(0, .06, wd)","const got = spread(t), wd = lerp(.2, 1, got), pa = sm(0, .16, got)"),
("sm(0, .5, wd))","sm(0, .6, got))"),("(1 - sm(0, .3, wd))","(1 - sm(0, .3, got))"),("sm(.12, .6, spread(t))","sm(.1, .7, spread(t))")]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(p,'w',encoding='utf8',newline='').write(s)
h=open('hit.sh',encoding='utf8').read().replace('a="/ HT;"','a=" : 0), 0));"'); open('hit.sh','w',encoding='utf8',newline='\n').write(h)
