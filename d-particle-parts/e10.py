from ed import F
f=F('60-petals.js'); f.R("if (mob > .5){","if (boatOn && mob > .5){"); f.save()
f=F('30-domino.js')
f.R("vec3(.86, .74, .56)) * (.90 + .16 * aR);","vec3(.86, .74, .56)) * (.90 + .16 * aR); if (abs(normal.x) > .9) vc *= mix(1., .16, smoothstep(.62, .97, instanceMatrix[1].y / length(instanceMatrix[1].xyz)) * smoothstep(.02, .10, .24 - position.y + .10));   // 立っている間は、札と札のせまい間が暗く、絵が見えない")
f.save()
