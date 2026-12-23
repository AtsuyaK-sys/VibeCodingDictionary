p='70-umi.js';s=open(p,encoding='utf8').read()
def R(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b)
R('data-to="2.7"','data-to="2.6"');R('data-to="4.8"','data-to="4.6"')
R("[[-1, 2.2], [2.5, 4.5], [4.8, 7.2],","[[-1, 2.1], [2.25, 4.15], [4.25, 7.2],")
R("['u', w * .42, 424, .52, -.1, -1]","['u', w * .485, 470, .44, -.1, -1]")
R("['s', w * .945, 432, .42, -.3, -1]","['s', w * .925, 462, .36, -.3, -1]")
R(", ['k', w * .84, 470, .32, -.24, 1]","")
R("S.box.style.setProperty('--ink', d < (nar ? 9 : 14) ? '#18323f' : '#fff');","ps[0].style.color = `rgb(${[24, 255, 255].map((v, i) => round(lerp([14, 44, 58][i], 255, sm(6, 14, d))))})`; S.box.style.setProperty('--ub', d < 10 ? '#0e2c3a' : '#fff');")
open(p,'w',encoding='utf8').write(s)
p='70-umi.css';s=open(p,encoding='utf8').read()
R("border-bottom:1.5px solid rgba(255,255,255,.45); background:none;","border-bottom:1.5px solid currentColor; background:none; color:var(--ub, #fff);")
R("border-bottom:4px solid #fff;","border-bottom:4px solid currentColor;")
R("border:1.5px solid #ffe2a0; color:#ffe2a0; }","border:1.5px solid #ffe2a0; background:#0a2a3e; color:#ffe2a0; }")
open(p,'w',encoding='utf8').write(s)
