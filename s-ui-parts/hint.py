R={'10-thunder':('光ったら押し、鳴ったらもう一度押します。輪は本当の音の速さで広がります。','光ったら押し、鳴ったらもう一度押します。'),
'20-breaker':('札を押すと、その家電を使うことになります。契約の大きさも変えられます。','使う家電の札を押します。契約も変えられます。'),
'30-wifi':('置き場所を選ぶか、間取りの丸い印を押します。居間の戸も開け閉めできます。','丸い印で置き場所を選びます。戸も開け閉めできます。'),
'40-split':('つまみを左右に動かします。左右の矢印キーは次のきれいな割合へ、上下の矢印キーは1%ずつ。','つまみを動かします。矢印キーは、左右で次の割合、上下で1%。'),
'60-pleat':('「残す間」を短くすると、それより長い間が折りたたまれます。','「残す間」より長い間が、折りたたまれます。'),
'80-gate':('だいだい色の水門を左右に動かします。矢印キーでも30分ずつ動きます。','水門を左右に動かします。矢印キーは30分ずつ。'),
'90-chores':('つまみで日を選びます。「ずらして分ける」で、始める日を変えます。','「ずらして分ける」で、始める日が変わります。')}
for f,(a,b) in R.items():
    p=f+'.js';s=open(p,encoding='utf8').read();assert s.count("'"+a+"'")==1,f
    open(p,'w',encoding='utf8',newline='').write(s.replace("'"+a+"'","'"+b+"'"))
p='shot-mid.js';s=open(p,encoding='utf8').read()
s+="\n  if (on('hint')) for (const n of Object.keys(NM)){ await open(n); P('下の文 ' + n, await run(n, `const p=st.querySelector('.mx-s-ui-bar'),a=p.firstElementChild.getBoundingClientRect(),b=p.getBoundingClientRect(); return Math.round(a.height)+'/'+Math.round(b.height)+(a.height>b.height?' はみ出し':'')`)); }\n"
open(p,'w',encoding='utf8',newline='').write(s)
