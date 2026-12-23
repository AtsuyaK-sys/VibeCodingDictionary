f='C:/Myapp/VCD-mx-s-string/data/mx-s-string.js'
s=open(f,encoding='utf8').read(); import sys
n=open(sys.argv[1],encoding='utf8').read(); k="TABS.push({ id:'string'"; assert s.count(k)==1
open(f,'w',encoding='utf8',newline='\n').write(s.replace(k,n+k))
