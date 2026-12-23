p='C:/Myapp/VCD-mx-c-weather/data/mx-c-plant.js'; s=open(p,encoding='utf8',newline='').read()
a="g.fillText('茎の元の位置', small ? min(l[0] + 8, w - 84) : l[0], l[1] + (w < 300 ? 19 : small ? 4 : 0));"
assert s.count(a)==1
s=s.replace(a,"if (w < 300) ['茎の元の', '位置'].forEach((q, i) => g.fillText(q, w - 60, l[1] + 4 + i * 16)); else g.fillText('茎の元の位置', small ? min(l[0] + 8, w - 84) : l[0], l[1] + (small ? 4 : 0));")
open(p,'w',encoding='utf8',newline='').write(s)
