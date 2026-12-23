f='C:/Myapp/_review/mx/u-hero-parts/60-print.js'
L=open(f,encoding='utf8').read().split('\n')
i=[k for k,x in enumerate(L) if x.startswith('      waves = (g)')][0]
w=L.pop(i).strip().rstrip(',')
j=[k for k,x in enumerate(L) if x.startswith('    const PL = [')][0]
L.insert(j,'    const '+w+';   // 波の線。魚に重なる所は、彫り残さない')
open(f,'w',encoding='utf8').write('\n'.join(L))
f='C:/Myapp/_review/mx/u-hero-parts/60-print.css'
s=open(f,encoding='utf8').read()
i=s.index('@media')
s=s[:i]+'''@media (max-width:640px){
  .mx-u-hero-print .in{ left:14px; right:10px; bottom:78px; gap:10px; justify-content:space-between; align-items:flex-start; }
  .mx-u-hero-print .nm{ font-size:14.5px; line-height:1.35; letter-spacing:0; width:4em; padding-top:1px; }
  .mx-u-hero-print .ld{ font-size:12px; line-height:1.65; white-space:nowrap; }
  .mx-u-hero-print fieldset{ right:44px; left:14px; bottom:22px; gap:8px; }
  .mx-u-hero-print legend{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
}
'''
open(f,'w',encoding='utf8').write(s)
