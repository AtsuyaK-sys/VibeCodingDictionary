from ed import F
f=F('93-sheep.js'); R=f.R
R("v = 2.6 * pace;","v = 3.1 * pace;"); R("(nar ? 6.4 : 11.6)","(nar ? 6.4 : 10.8)"); R("mx = 3.4;","mx = 3.8;"); R("Math.min(v, 3.4)","Math.min(v, 3.8)")
f.save()
f=F('90-balloon.js'); f.R("'おりた気球が、もとの野原にもどる'","'1周した気球から、もとの野原へおりる'"); f.save()
