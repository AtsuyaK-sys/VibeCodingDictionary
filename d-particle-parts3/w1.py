from ed import F
f=F('00-base.js')
s=f.t.index("items.push({ name:'つむじ風："); e=f.t.index("/* ---------- 花いかだ",s); pre,mid,post=f.t[:s],f.t[s:e],f.t[e:]; f.t=mid; R=f.R
R("ap:.030, max:.020","ap:.021, max:.016")
R("lt.position.set(nar ? .60 : 1.62, 0, nar ? -1.75 : -.75); lt.rotation.y = -.12; lt.scale.setScalar(nar ? .92 : 1);","lt.position.set(nar ? .93 : 1.62, 0, nar ? -1.75 : -.75); lt.rotation.y = -.12; lt.scale.setScalar(nar ? .84 : 1);")
R("br.position.set(nar ? -.78 : -1.86, .02, nar ? -2.3 : -1.5); br.rotation.set(-.16, 0, -.16);","br.position.set(nar ? -.50 : -1.72, .02, nar ? -2.3 : -1.5); br.rotation.set(-.16, 0, -.16); br.scale.setScalar(nar ? .95 : 1.12);")
R("color:'#c9a860', roughness:.42","color:'#e3c47c', roughness:.42"); R("color:'#7d5a30', roughness:.8","color:'#b98d52', roughness:.8")
R("foot[i] = i % 6 === 5 ? 1 : 0; free[i] = r() < .14 ? 0 : 1;","foot[i] = i % 12 === 11 ? 1 : 0; free[i] = r();")
R("bandR[i] = (r() * r() - .15) * .16;","bandR[i] = (r() - .5) * .05;")
R("HT = nar ? 1.34 : 1.24;","HT = nar ? 1.5 : 1.36, TW = 4.3, OM = 5.4;")
R("rc = ft ? .30 + bandR[i] * 1.5 : .085 + (nar ? .125 : .15) * lean + bandR[i]","rc = ft ? .24 + bandR[i] * 2 : .15 + .115 * Math.min(lean, 1.2) + bandR[i]")
R("/* 柱の中では、葉は2本の帯（角度＝時刻×6.4－高さ×4.6）へ寄せられながら回る。","/* 柱の中では、葉は2本の帯（角度＝時刻×5.4－高さ×4.3 と、その反対側）のどちらかへ寄せられながら回る。")
i=f.t.index("const inC = sm(.10, .34, y)"); j=f.t.index(" const on = y <=",i)
f.t=f.t[:i]+"""const inC = sm(.05, .20, y) * (1 - ft) * st.s, sw = lerp(4.0 * k * Math.exp((1 - k * k) * .5) + 1.1 * Math.exp(-d * .8), d * OM, inC) * st.s, ba = tm * OM - y * TW + (i & 1) * PI + (free[i] - .5) * .5;"""+f.t[j:]
R("wx += nx * inn; wz += nz * inn; {","wx += nx * inn * (1 - inC); wz += nz * inn * (1 - inC); if (inC > 0){ /* 帯の上の、自分の高さの点へ。風に乗りおくれる分は、回る向きの先を見る */ const la = ba + OM * .13 , gx = cx + Math.cos(la) * rc - x, gz = cz + Math.sin(la) * rc - z; wx += gx * 9 * inC; wz += gz * 9 * inC; } {")
R("HT * (.08 + 1.0 * Math.pow(.5 - .5 * Math.cos(a), .9))","HT * (.04 + .96 * Math.abs(mod(a / PI, 2) - 1))")
R("ns = 1.0 - .55 * inC","ns = 1.0 - .86 * inC")
R("nar ? 1.02 : .5;","nar ? .80 : .5;"); R("lerp(nar ? 1.02 : .44, nar ? 1.10 : .66, S.air)","lerp(nar ? .78 : .44, nar ? .86 : .68, S.air)")
f.t=pre+f.t+post; f.save()
