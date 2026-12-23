from ed import ed
ed('40-ellipse.js',[("en > .0016","en > .0003"),("target:nar ? [0, .05, .15]","target:nar ? [0, .05, -.3]"),("fit:nar ? .97","fit:nar ? .93")])
ed('30-pool.js',[
("BX = nar ? 3.5 : 6.4, BY = nar ? 2.1 : 1.9, BZ = 3;","BX = nar ? 3 : 6.4, BY = nar ? 1.9 : 1.7, BZ = nar ? 4 : 3.5;"),
(" * (BX.y + h.x) - ${`vec2(.2061, -.135) / .969 * BX.y`}; vO = p;"," * (BX.y + h.x); vO = p;"),
("big = [BX * 1.24, BZ * 1.4]","big = [BX + 1.5, BZ + 1.3]"),
("vertexShader:HG + `varying float vO; void main(){ float x = position.x * ${f2(BX * 1.3)}, k = position.y + .5; vec3 h = wv(vec2(x, BX.z)); vec3 d = refract(SUN, normalize(vec3(-h.y, 1., 0.)), .75); float y = (1. - k) * (BX.y + h.x), q = x + d.x / -d.y * (BX.y + h.x - y); vO = x; gl_Position",
 """vertexShader:HG + `varying float vO, vJ;
          vec3 go(vec2 p, float k){ vec3 h = wv(p); vec3 d = refract(SUN, normalize(vec3(-h.y, 1., -h.z)), .75); return vec3(p + d.xz / -d.y * (BX.y + h.x) * k, h.x); }
          // 切り口の面をちょうど通る光をさがす。底まで行くと、底の網の手前の端と同じ場所・同じ明るさになる
          void main(){ float x = position.x * ${f2(BX + 1.6)}, k = position.y + .5, z = BX.z; for (int i = 0; i < 5; i++) z += (BX.z - go(vec2(x, z), k).y) * .8; vec3 g = go(vec2(x, z), k), a = go(vec2(x, z + .03), k), b = go(vec2(x, z - .03), k); vJ = min(4., .06 / max(abs(a.y - b.y), .012)); float y = (1. - k) * (BX.y + g.z), q = g.x; vO = x; gl_Position"""),
("fragmentShader:`varying float vO; void main(){ gl_FragColor = vec4(min(abs(dFdx(vO)) / ${f2(BX / 768)}, 9.)); }`","fragmentShader:`varying float vO, vJ; void main(){ gl_FragColor = vec4(min(abs(dFdx(vO)) / ${f2(BX / 768)} * vJ, 9.)); }`"),
("float dn = smoothstep(BX.y * 1.02, BX.y * .7, vP.y); c = mix(c * .84, vec3(.88, 1., .95), clamp((s - .95) * .62, 0., .86) * dn) - .1 * dn * smoothstep(.8, .2, s); }",
 "float dn = 1. - vP.y / BX.y; c = mix(c, c * vec3(.62, .8, .82), .75); c = mix(c, vec3(.86, 1., .94), clamp((s - .75) * mix(.22, .5, dn), 0., .92)); }"),
("cam:nar ? [.9, 5.2, 8.6] : [1.1, 4.5, 8.6], target:[0, nar ? .85 : .78, 0], fov:nar ? 31 : 27, fit:nar ? .9 : 1.9","cam:nar ? [.7, 8.2, 7.4] : [.9, 6.7, 7.2], target:[0, nar ? .75 : .7, nar ? .05 : .12], fov:nar ? 27 : 27, fit:nar ? .78 : 1.75"),
])
ed('85-gap.js',[
("BW = .12, LAM = .42, NW = nar ? 6 : 7","BW = nar ? .12 : .14, LAM = nar ? .42 : .49, NW = nar ? 6 : 7"),
("LX = nar ? 5 : 7.4, LZ = nar ? 3 : 3.6, XW = -LX / 2 + (nar ? 1.45 : 2.1), DX = .036","LX = nar ? 5 : 4.9, LZ = nar ? 3 : 7.2, XW = -LX / 2 + (nar ? 1.45 : 1.25), DX = nar ? .036 : .042"),
("all.rotation.y = nar ? -PI / 2 : 0;","all.rotation.y = -PI / 2;"),
("js = Math.round((LZ / 2 - .22 - Z0) / DX)","js = Math.round((1.28 - Z0) / DX)"),
("[[0, NW], [.7, NW], [2.3, 1], [10.2, 1], [12, NW], [15, NW]], t % 15","[[0, NW], [2, NW], [3.6, 1], [11.6, 1], [13.2, NW], [21, NW]], t % 21"),
("cam:nar ? [0, 7.4, 6] : [-.7, 5.9, 5.7], target:nar ? [0, 0, -.12] : [.02, -.1, .12], fov:nar ? 26 : 27","cam:nar ? [0, 7.4, 6] : [0, 5.4, 6.4], target:nar ? [0, 0, -.12] : [0, -.1, -.1], fov:nar ? 26 : 26"),
("sunAt:nar ? [-2.6, 3, 6.2] : [6.6, 3, 2.2]","sunAt:nar ? [-2.6, 3, 6.2] : [-2.6, 3, 6.2]"),
("shadow:4.6","shadow:5.2"),
])
