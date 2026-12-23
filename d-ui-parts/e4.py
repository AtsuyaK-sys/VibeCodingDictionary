from ed2 import ed
ed('10-sofa.js',[
("x0 + 1.75 * g; R.pos.x = p0 + 1.75 * g; R.fov *= 1 + (R.nar ? .22 : .12) * g;","x0 + 1.6 * g; R.pos.x = p0 + 1.6 * g; R.fov *= 1 + (R.nar ? .38 : .34) * g;"),
("let v = ''; { const a = P2(-w, .01, ZR + .09)","let v = ''; if (!o.enter){ const c = P2(XR, H, -w); v += `<text x=\"${(+c[0] - 6).toFixed(1)}\" y=\"${(+c[1] - 14).toFixed(1)}\">廊下 ${round(w * 100)}cm</text>`; } else { const a = P2(-w, .01, ZR + .09)"),
])
