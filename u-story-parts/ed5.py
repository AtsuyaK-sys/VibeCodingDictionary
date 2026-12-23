p='30-teiden.js';s=open(p,encoding='utf8').read()
def R(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b)
R("停電の12分：灯りが消えると、天の川がのぼり、1部屋だけつけなかった","停電の12分：全部の灯りが消えると、画面が空を見上げる")
R("if (i % 8 === 1){","if (i % 8 === (nar ? 5 : 1)){")
R("[1, .36, 1, 5.8, 99, 0], [1, .56, .72, 6, 99, 0, 1]","[1, .32, 1, 5.8, 99, 0, 1], [1, .54, .72, 6, 99, 0]")
R("[3, .32, 1, 5.7, 99, 0], [3, .52, .72, 5.9, 99, 0, 1]","[3, .34, 1, 5.7, 99, 0, 1], [3, .53, .72, 5.9, 99, 0]")
open(p,'w',encoding='utf8').write(s)
p='30-teiden.css';s=open(p,encoding='utf8').read()
R(".mx-u-story-teiden .mx-u-story-r{ left:18px; right:18px; top:auto; bottom:6px; }",".mx-u-story-teiden .mx-u-story-ui::after{ content:''; position:absolute; inset:auto 0 0; height:50px; background:#0b1020; z-index:0; }\n  .mx-u-story-teiden .mx-u-story-r{ left:18px; right:18px; top:auto; bottom:8px; z-index:1; }")
open(p,'w',encoding='utf8').write(s)
