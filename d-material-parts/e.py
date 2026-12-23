import re
D='../dropped/'
g=open('30-gold.js',encoding='utf8').read(); h=open('00-head.js',encoding='utf8').read(); z=open('zz-tail.js',encoding='utf8').read(); c=open('material.css',encoding='utf8').read()
i=h.index('// 布の計算（ベルレ法）'); j=h.index('// 映りこみ用の部屋'); parts=h[i:j]
an=re.search(r"  '金箔：.*\n",z).group(0); css=re.search(r"@media[^\n]*mx-d-material-gold[^\n]*\n?",c).group(0)
open(D+'material-goldleaf.js','w',encoding='utf8',newline='\n').write("/* 外した項目（2026-12-23、c4-eval6 の採点 3.2）。素材タブ「金箔」。使う部品：00-head の NOISE・TONE・SOFTBOX・backdrop・caption・sm（今も data/mx-d-material.js にある）と、下の Cloth・SPLINE（一緒に外した。絹 material-silk.js も使う）\n   区分：「光の返り方が変わる」の3番目（pick に '金箔'）\n   CSS："+css.strip()+"\n   VD.annotate の行：\n"+an+"*/\n"+parts+g)
open('00-head.js','w',encoding='utf8',newline='\n').write(h[:i]+h[j:])
z=z.replace(an,'').replace("'ベルベット', '金箔')","'ベルベット')"); assert '金箔' not in z
open('zz-tail.js','w',encoding='utf8',newline='\n').write(z); open('material.css','w',encoding='utf8',newline='\n').write(c.replace(css,''))
s=open(D+'material-silk.js',encoding='utf8').read(); print(s[:200].split('\n')[0])
