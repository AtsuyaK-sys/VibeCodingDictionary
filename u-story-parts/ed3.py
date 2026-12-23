p='20-hashira.js';s=open(p,encoding='utf8').read()
def R(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b)
R("s * hx, -3.2, lw * 2, 0, L.k === 'romper'","s * hx, -1.2 - lw, lw * 2, 0, L.k === 'romper'")
R("g.font = `700 4.2px ${GO}`; const l = txt === '母'; g.textAlign = l ? 'left' : 'right'; g.fillText(txt, l ? -14 : 14, -y - 1);","g.font = `700 ${nar ? 5.6 : 4.4}px ${GO}`; const l = txt === '母'; g.textAlign = l ? 'left' : 'right'; g.fillText(txt, l ? -14 : 14, txt === '14才' ? -y + (nar ? 5.8 : 4.6) : -y - 1);")
open(p,'w',encoding='utf8').write(s)
