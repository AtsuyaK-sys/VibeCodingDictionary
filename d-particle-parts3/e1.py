from ed import F
f=F('90-balloon.js'); R=f.R
R("N = nar ? 40 : 60, CO = nar ? 5 : 15","N = nar ? 48 : 72, CO = nar ? 6 : 18"); R("PX = nar ? 1.72 : 1.95","PX = nar ? 1.5 : 1.62"); R("B = nar ? 6.6 : 4.9, YC = nar ? 9.7 : 7.9","B = nar ? 6.0 : 4.5, YC = nar ? 9.0 : 7.4")
R("DT = RING / N * 1.02","DT = (RING + 1.7) / N")
R("mix(c, vec3(.93, .70, .60), 1. - exp(-max(d - 24., 0.) * .012))","mix(c, vec3(.80, .47, .37), 1. - exp(-max(d - 38., 0.) * .010))")
R("vec2 sp = vec2(-.36 * uA, .085)","vec2 sp = vec2(-.30 * uA, .205)")
R("smoothstep(.35 + .6 * lo)","")if 0 else None
R("(.35 + .6 * lo)); gl_FragColor = vec4(c, 1.);","(.35 + .6 * lo)); gl_FragColor = vec4(pow(c, vec3(1.9)) * 1.12, 1.);")
R("gl_FragColor = vec4(hz(c, d * 1.25), 1.);","gl_FragColor = vec4(hz(pow(c, vec3(1.35)) * 1.1, d * 1.1), 1.);")
R("vec3(.09, .15, .06), vec3(.26, .28, .09)","vec3(.030, .060, .028), vec3(.12, .13, .040)")
R("lit(c * c * .55 + c * .42, nn, 1.)","lit(c * (.62 + .30 * c), nn, 1.)")
R("low >= N * .82","low >= N * .80")
R("5.55 / S.asp) / 40","5.75 / S.asp) / 40"); R("cam.lookAt(0, 8.6, 0)","cam.lookAt(0, 8.9, 0)")
f.save()
