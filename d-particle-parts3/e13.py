from ed import F
f=F('93-sheep.js'); R=f.R
i=f.t.index("    /* 野の木と影"); j=f.t.index("\n",i); f.t=f.t[:i]+f.t[j+1:]
R("RUN = 13.2","RUN = nar ? 14 : 17"); R("WT = .34","WT = .46")
R("d.position.set(GATE - .02, 0, .34); d.rotation.y = -1.42;","d.position.set(GATE + .30, 0, .44); d.rotation.y = -.03;")
R("草を食べる群れ。後ろに犬","草地に散らばった群れ"); R("門の前で、つまる。抜けられるのは、少しずつ","門の前で、つまる")
f.save()
