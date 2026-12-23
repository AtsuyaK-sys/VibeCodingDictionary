f='C:/Myapp/_review/mx/u-hero-parts/70-shoe.js'
s=open(f,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a)
    s=s.replace(a,b)
r("K = nar ? w / 288 * .435 : min(w / 950, 1.12), O = nar ? [w * .5, h * .655]","K = nar ? w / 288 * .462 : min(w / 950, 1.12), KY = nar ? K * 1.16 : K, O = nar ? [w * .505, h * .70]")
r("(H + PAD * 2) * K, D, (g) => { g.scale(K, K); g.translate(W / 2 + PAD","(H + PAD * 2) * KY, D, (g) => { g.scale(K, KY); g.translate(W / 2 + PAD")
r("vol = sheet(660 * K, 320 * K, D, (g) => { g.scale(K, K);","vol = sheet(660 * K, 320 * KY, D, (g) => { g.scale(K, KY);")
r("sy = (y) => O[1] + y * K","sy = (y) => O[1] + y * KY")
r("fy = O[1] + p.m[1] * K","fy = O[1] + p.m[1] * KY")
r("H = (a.H + PAD * 2) * K;","H = (a.H + PAD * 2) * KY;")
r("g.translate(O[0], O[1]); g.scale(K, K);","g.translate(O[0], O[1]); g.scale(K, KY);",2)
r("O[1] - 290 * K, 660 * K, 320 * K)","O[1] - 290 * KY, 660 * K, 320 * KY)")
# スマホの部品の置き場所
r("[.27, .385]","[.27, .415]"); r("[.47, .535]","[.47, .585]"); r("[.17, .565]","[.17, .61]"); r("[.70, .345]","[.70, .385]"); r("[.78, .565]","[.78, .625]"); r("[.5, .725]","[.5, .80]")
r("[80, 70, 72, 116, 118][i]) * K + 4","[80, 70, 72, 116, 118][i]) * KY + 4")
open(f,'w',encoding='utf8').write(s)
f='C:/Myapp/_review/mx/u-hero-parts/70-shoe.css'
s=open(f,encoding='utf8').read()
r(".mx-u-hero-shoe .big b{ font-size:150px; }",".mx-u-hero-shoe .big b{ font-size:176px; }")
r("font-size:32px; }","font-size:36px; }")
r("left:14px; bottom:92px;","left:14px; bottom:86px;")
r("right:14px; top:150px;","right:14px; top:166px;")
r(".lb{ font-size:12px; }",".lb{ font-size:13px; }")
r(".mx-u-hero-shoe .lb{ position:absolute; left:0; top:0; font:500 13px/1",".mx-u-hero-shoe .lb{ position:absolute; left:0; top:0; font:600 15px/1")
open(f,'w',encoding='utf8').write(s)
f='C:/Myapp/_review/mx/u-hero-parts/71-shoe-text.js'
s=open(f,encoding='utf8').read()
r("靴を中央、ボタンをいちばん下に幅いっぱいで置く。","靴は画面の幅いっぱい（左右のはしまで約5px）で中央、ボタンをいちばん下に幅いっぱいで置く。靴の上下に大きな空きを作らない。")
r("靴の長さは画面の幅の約64%","靴の長さは画面の幅の約64%（スマホは幅いっぱい）")
open(f,'w',encoding='utf8').write(s)
