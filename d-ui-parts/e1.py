from ed2 import ed
ed('30-train.js',[("bk.value = .1 *","bk.value = .035 *"),
("m.position.set(.25, .15, HW + .075)","m.position.set(R.nar ? 1 : .25, .15, HW + .075)"),
("put(way, -.1, .15, HW + .08, S.small ? -28 : -30, 0)","put(way, S.small ? .42 : -.35, .15, HW + .08)"),
("TSEAT[i][2], 0, -12)","TSEAT[i][2], i % 2 ? -4 : 3, -12)"),
("cut = skin(S, { color:'#b8452b', roughness:.7 })","cut = skin(S, { color:'#a5321a', roughness:.85 })"),
])
