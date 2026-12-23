f='00-head.js'; s=open(f,encoding='utf-8').read()
a="for (int i = -1; i < 3; i++) for (int j = -1; j < 3; j++) a += texture2D(tA, v + (vec2(i, j) - .5) * e + px * .5).x; a /= 16.;"
assert s.count(a)==1
s=s.replace(a,"for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) a += texture2D(tA, v + (vec2(i, j) * 2. - 1.) * e + px * .5).x; a /= 4.;")
open(f,'w',encoding='utf-8',newline='\n').write(s)
