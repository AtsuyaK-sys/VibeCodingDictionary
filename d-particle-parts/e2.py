from ed import F
f=F('10-bridge.js')
f.R("const N = 26, R0","const N = 35, R0").R("SEED = [49, 19, 42]","SEED = [74, 1031, 301]")
f.R("const d = i % 2 ? -1 : 1; A.push({ d,","const d = i % 5 === 1 || i % 5 === 3 ? -1 : 1; A.push({ d, zz:0,")
f.R("'#4d6a8c', '#74698a', '#74865f', '#96665a', '#5f7d92'","'#50657c', '#6c6679', '#6f7a62', '#866459', '#64757f'")
f.R("    S.frame = (dt) => { uT.value = tm;","    S.frame = (dt) => { uT.value = tm; A.forEach((a, i) => { a.zz = a.z + .16 * noise(i * 7.3, tm * .45); });   // 歩きの小さなふらつき")
s=f.t; i=s.index("a.h + .24 + bob, a.z +"); 
f.R("a.h + .24 + bob, a.z + AW[1]","a.h + .24 + bob, a.zz + AW[1]").R("O.position.set(a.x, bob * .6, a.z);","O.position.set(a.x, bob * .6, a.zz);").R("setPosition(a.x, .012, a.z)","setPosition(a.x, .012, a.zz)").R("* .07 + .01, a.z - f * q","* .07 + .01, a.zz - f * q")
f.save()
