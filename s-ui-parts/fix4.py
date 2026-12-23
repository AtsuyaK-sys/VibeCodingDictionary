p='50-subs.js'; s=open(p,encoding='utf8').read()
for a,b in [("窓の下に声の青い目もりが見えれば、その時刻は合っています。","窓の下に声の青い目もりが見えれば、1秒の目もりがそろっています。"),("全部の窓がそろって青くなります。","全部の窓が青くなって、3つの場面のずれも0秒になります。")]:
    assert a in s; s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s)
