from ed import F
f=F('00-base.js'); R=f.R
R("TW = 5.6, OM","TW = 5.0, OM"); R("高さ×5.6 と、その反対側","高さ×5.0 と、その反対側")
R(".17 + .075 * Math.min(lean, 1.4)","(nar ? .19 : .20) + (nar ? .07 : .10) * Math.min(lean, 1.4)"); R("(free[i] - .5) * .5","(free[i] - .5) * .40")
R("* (1 - ft) * st.s, sw","* (1 - ft) * st.s * (i % 17 === 3 ? .25 : 1), sw")
f.save()
