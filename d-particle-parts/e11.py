from ed import F
f=F('60-petals.js'); f.R("}   // 舟が通った道へ、両わきから寄せて閉じる","} /* 舟が出た後、通った道へ両わきから寄せて閉じる */"); f.save()
f=F('30-domino.js'); f.R("   // 立っている間は、札と札のせまい間が暗く、絵が見えない",""); f.R("smoothstep(.02, .10, .24 - position.y + .10)","smoothstep(-.02, .08, .44 - position.y)"); f.R("    const dm = inst(S, W, geo, tweak(","    /* 立っている間は、札と札のせまい間を暗くして、絵をかくす */\n    const dm = inst(S, W, geo, tweak("); f.save()
f=F('40-knit.js')
f.R("const nt = 105,","const nt = 72,"); f.R("const b = i % 7;","const b = i % 9;"); f.R("kx = .955 + .06 * i / nt;","kx = .76 + .035 * (i / 9);"); f.R("[i / 7 % 8]","[i / 9 % 8]"); f.R("(b - 3) * RR","(b - 4) * RR"); f.R("BR * .93, 24","BR * .84, 24")
f.save()
