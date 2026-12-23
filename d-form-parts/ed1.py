exec(open('ed.py',encoding='utf-8').read())
p='20-slice.js'
E(p,[
("V(0, 2.9, 12.3), look1 = nar ? V(0, 4.3, 0) : V(0, 1.75, 0)","V(0, 2.7, 11.5), look1 = nar ? V(0, 4.3, 0) : V(0, 1.8, 0)"),
("mix(1., .55 + 1.1 * exp(-dot(hp, hp) * .55), turn.w)","mix(1., .6 + 1.5 * exp(-dot(hp, hp) * .6), turn.w)"),
("mix(1., .7 + .7 * exp(-dot(hp, hp) * .55), turn.w)","mix(1., .75 + 1.1 * exp(-dot(hp, hp) * .6), turn.w)"),
("* f * 2.7 *","* f * 1.9 *"),
])
