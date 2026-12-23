p='70-umi.js';s=open(p,encoding='utf8').read()
def R(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b)
R("RX = nar ? w * .64 :","RX = nar ? w * .885 :")
R("NH = nar ? 92 :","NH = nar ? min(92, w * .32) :")
R("['u', w * .84, 222, .3, 0, 1]","['u', w * .64, 214, .3, 0, 1]")
R("['s', w * .4, 224, .16, .4, 1]","['s', w * .4, 204, .16, .3, 1]")
open(p,'w',encoding='utf8').write(s)
p='70-umi.css';s=open(p,encoding='utf8').read()
R(".ln p{ font-size:17px; letter-spacing:.02em; }",".ln p{ font-size:min(16px, 5.6cqw); letter-spacing:.01em; }")
open(p,'w',encoding='utf8').write(s)
