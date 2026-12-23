exec(open('ed.py',encoding='utf-8').read())
E('70-helix.js',[("帯の内側と下のふちを支えます。","帯の内側と下のふちを支えます。輪が台をはなれる時は、台からせり上がる短い柱が手前を受けます。")])
E('99-tail.js',[("腕の先がいつも帯に触れる長さを、式から決めました。","腕の先がいつも帯に触れる長さを、式から決めました（手前の短い柱が触れるのは、輪が台をはなれる時と、つく時だけです）。")])
V='C:/Myapp/_review/mx/c4-fix4/form/wip/vase.cjs'
s=open(V,encoding='utf-8').read()
s=s.replace("length(){return Math.hypot","setScalar(k){return this.set(k,k,k)}lengthSq(){return this.x**2+this.y**2+this.z**2}length(){return Math.hypot",1)
s=s.replace("for(const q of api.LEG){const p=q.cup.position;","for(const q of api.LEG){if(q.a>2.5&&c>.2)continue;const p=q.cup.position;",1)
open(V,'w',encoding='utf-8').write(s)
