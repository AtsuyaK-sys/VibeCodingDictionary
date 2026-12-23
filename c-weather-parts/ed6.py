def edit(p,L):
    s=open(p,encoding='utf8',newline='').read(); cr='\r\n' in s; s=s.replace('\r\n','\n')
    for a,b in L:
        assert s.count(a)==1,(p,s.count(a),a); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='').write(s.replace('\n','\r\n') if cr else s)
edit('60.js',[("wd = lerp(.2, 1, got)","wd = lerp(.1, .94, got)")])
edit('60.txt',[
("昇る 0〜8.2秒、天井に当たる 8.2〜10.6秒","昇る 0〜約9秒、天井に当たる 約9〜10.6秒"),
("1枚の板の絵を、当たった所から左右へ引きのばす。","1枚の板の絵を、柱の頭が天井に届いた所から、届いた分だけ左右へ引きのばす。"),
("約8秒でそこに着く","約9秒でそこに着く"),
("なめらかな1枚の板の絵を最初に作り、天井に当たった所から左右へ引きのばす（右の風下へ長く、左へ短く）。","なめらかな1枚の板の絵を最初に作り、天井に当たった所から左右へ引きのばす（右の風下へ長く、左へ短く）。広がり始める時刻は決め打ちにしない。かたまりが天井に届くたびに、その大きさのぶんだけ広げる。1つも届いていない間は、板を出さない。"),
("// かなとこ：最初に作った1枚の板を、当たった所から左右へ引きのばす\nconst s = .3 + .7 * (1 - Math.exp(-(t - 8.7) * .27));\n","// かなとこ：天井に届いたかたまりの「量」だけ、1枚の板を左右へ引きのばす（0個なら出さない）\nlet sum = 0;\nfor (const q of arrived) if (t > q.time) sum += q.share * (1 - Math.exp(-(t - q.time) * 1.2));  // share：全体を1とした大きさ\nconst s = 1 - Math.exp(-4.5 * sum);\n"),
])
