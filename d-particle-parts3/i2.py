from ed import F
f=F('00-base.js'); R=f.R
R("DR = 2.7, LOOP","DR = 3.2, LOOP")
R("FV = nar ? 11.4 : 7.7, FY = nar ? 3.9 : 3.2","FV = nar ? 11.4 : 8.5, FY = nar ? 3.9 : 3.38")
R("u > FILL + HOLD + 1.5 ? 0 :","u > FILL + HOLD + 2.2 /* 底板がもどるまでは、引いたまま見せる */ ? 0 :")
R("(WD + P * 2 + .6) * sm(0, 1, e / .75) * (1 - sm(1.55, 2.3, e))","(WD + P * 2 + (nar ? 1.7 : .6)) * sm(0, 1, e / .75) * (1 - sm(1.5, 2.15, e))")
R("new T.MeshBasicMaterial({ color:'#120c08' })); slot.rotation","new T.MeshBasicMaterial({ color:'#4b3423' })); slot.rotation")
R("(GX / 2 + (nar ? .75 : 1.0)) / dn","(GX / 2 + (nar ? 1.05 : 1.55)) / dn")
f.save()
