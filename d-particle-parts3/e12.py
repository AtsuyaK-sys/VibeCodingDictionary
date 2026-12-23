from ed import F
f=F('93-sheep.js'); R=f.R
R("pump(1.0);","pump(.05);")
R("m = RS * 1.62;","m = RS * 1.76;")
R("const v = .74 + r() * .16; bod","const v = .90 + r() * .16; bod")
R("n = 26, g","n = 60, g"); R("Math.sqrt(r()) * 2.6;","Math.sqrt(r()) * 2.9;"); R(".setScalar(.45 + r() * .6)",".setScalar(.16 + r() * .42)")
R("(nar ? -9.6 : -17)","(nar ? -10.4 : -19.5)")
R("抜けるのは1度に2頭ほど","抜けられるのは、少しずつ")
f.save()
