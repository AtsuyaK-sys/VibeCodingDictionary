from ed import F
t=F('99-tail.js'); i=t.t.index("  '羊の群れ："); j=t.t.index("\n});",i); ann=t.t[i:j]; t.t=t.t[:i].rstrip().rstrip(',')+t.t[j:]; t.save()
s=open('93-sheep.js',encoding='utf8',newline='').read()
open('C:/Myapp/_review/mx/dropped/particle-sheep.js','w',encoding='utf8',newline='').write(s.rstrip('\n')+"\n/* VD.annotate に入れていた分\n"+ann+"\n*/\n")
