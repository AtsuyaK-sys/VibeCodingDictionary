exec(open('ed.py',encoding='utf-8').read())
cut('30-letter.js',"    // 段と段の境目に、少し内側へ","    const UF = {","")
E('30-letter.js',[("move:'vP = (instanceMatrix * vec4(position, 1.)).xyz; vO = normal;'","move:'vP = (instanceMatrix * vec4(position, 1.)).xyz; vO = normal; if (abs(normal.y) > .5) transformed.xz *= .99;' /* 板の上下の面だけ、ほんの少し内側へ。表の面のふちに重なって、暗い点になるのを防ぐ */")])
s=open('10-evert.js',encoding='utf-8').read(); import re
print(len(re.findall('内がわへしまわれていく',s)), len(re.findall("赤が、内がわ",s)))
