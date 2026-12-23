from ed2 import ed
ed('10-sofa.js', [
("const e = (gl + 56) / 2, k = ux > 0 ? 18 : -18;", "const e = (gl + 56) / 2, m = (x - wx) * uz - (z - wz) * ux, k = abs(m) > .06 && gap > .012 ? 18 * Math.sign(m) : ux > 0 ? 18 : -18;"),
("ly2 = S.small ? C[1] + 12 : Hh - 204;", "ly2 = S.small ? min(C[1] + 12, Hh - 134) : Hh - 204;"),
])
ed('30-train.js', [
("nar:{ fov:18.5 * max(1, 1.12 / S.v.asp), pos:[2.6, 7.6, 7.4], tgt:[.02, .72, 0], shift:[0, 0], vig:.06 }", "nar:{ fov:22 * max(1, 1.12 / S.v.asp), pos:[2.6, 7.6, 7.4], tgt:[-.02, .74, 0], shift:[.02, .02], vig:.06 }"),
("m.position.set(R.nar ? .12 : .25, .15, HW + .075);", "m.position.set(R.nar ? .5 : .25, .15, HW + .075); if (R.nar) m.scale.set(.78, 1, 1);"),
("put(way, S.small ? -.42 : -.35,", "put(way, S.small ? .02 : -.35,"),
])
ed('30-train.css', [("width:100px; height:100px; } .mx-d-ui-train .cmp text{ font-size:14px; }", "width:96px; height:96px; } .mx-d-ui-train .cmp text{ font-size:14.5px; }"),
(".mx-d-ui-train .cmp{ top:180px; left:2px;", ".mx-d-ui-train .cmp{ top:182px; left:0;")])
