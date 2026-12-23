from ed import ed
ed('50-ice.js',[
("top = 0.; const float ZM = .62;","top = 0., fw = min(fwidth(texture2D(uTx, toUv(q)).r) * .16, .05); const float ZM = .62;"),
("< max(hwd, .0020 + px1 * .8)","< max(hwd, .0024 + max(px1 * .95, i == 0 ? fw * .85 : 0.))"),
("float ln = smoothstep((.0008 + .0014 * n2(s * 4.)) + px1 * .95, .0002 + px1 * .15, D)","float l0 = .0008 + .0014 * n2(s * 4.) + px1 * .95, l1 = max(l0, l0 * .5 + fw * .85), ln = sqrt(l0 / l1) * smoothstep(l1, l1 * .18, D)"),
])
