from ed import ed
ed('20-honey.js',[
("for (let k = 0; k < mp.count; k++){ const i = k % (MR + 1), s = Math.floor(k / (MR + 1)) / MS * TAU, r = .9 * Math.pow(i / MR, .9), c1 = Math.sin(s), s1 = Math.cos(s), wob = 1 + .035 * Math.sin(s * 3 + 1) + .02 * Math.sin(s * 5), e = .008, d = (mh(r + e) - mh(Math.max(0, r - e))) / (r < e ? r + e : 2 * e); mp.setXYZ(k, c1 * r * wob, mh(r), s1 * r * .92 * wob); const l = Math.hypot(d, 1); mn.setXYZ(k, -d * c1 / l, 1 / l, -d * s1 / l); }",
 "for (let i = 0; i <= MR; i++){ const r = .9 * Math.pow(i / MR, .9), e = .008; mr[i] = r; my[i] = mh(r); md[i] = (mh(r + e) - mh(Math.max(0, r - e))) / (r < e ? r + e : 2 * e); } { const P3 = mp.array, N3 = mn.array; for (let j = 0, o = 0; j <= MS; j++){ const s = j / MS * TAU, c1 = Math.sin(s), s1 = Math.cos(s), wob = 1 + .035 * Math.sin(s * 3 + 1) + .02 * Math.sin(s * 5); for (let i = 0; i <= MR; i++, o += 3){ const d = md[i], l = 1 / Math.sqrt(d * d + 1), r = mr[i] * wob; P3[o] = c1 * r; P3[o + 1] = my[i]; P3[o + 2] = s1 * r * .92; N3[o] = -d * c1 * l; N3[o + 1] = l; N3[o + 2] = -d * s1 * l; } } }"),
("const cx = new Float32Array(N + 1),","const mr = new Float32Array(MR + 1), my = new Float32Array(MR + 1), md = new Float32Array(MR + 1), CJ = [...Array(RS + 1)].map((_, j) => Math.cos(j / RS * TAU)), SJ = [...Array(RS + 1)].map((_, j) => Math.sin(j / RS * TAU)), cx = new Float32Array(N + 1),"),
("B1.set(cx[i] - lx * .5, 0, cz[i] - lz * .5); if (B1.lengthSq() < 1e-6) B1.set(1, 0, 0); B1.set(Math.cos((i <= NS ? th - KT * (1 - i / NS) * TAU : th + 1.5 * (1 - Math.exp(-(i - NS) / (N - NS) * 9)))), 0, Math.sin((i <= NS ? th - KT * (1 - i / NS) * TAU : th + 1.5 * (1 - Math.exp(-(i - NS) / (N - NS) * 9)))));",
 "const ba = i <= NS ? th - KT * (1 - i / NS) * TAU : th + 1.5 * (1 - Math.exp(-(i - NS) / (N - NS) * 9)); B1.set(Math.cos(ba), 0, Math.sin(ba));"),
("const q = j / RS * TAU, c = Math.cos(q), s = Math.sin(q), o = (i *","const c = CJ[j], s = SJ[j], o = (i *"),
])
ed('30-gold.js',[
("PlaneGeometry(1, 1, 130, 130)","PlaneGeometry(1, 1, 84, 84)"),
("i < 14; i++){ float a = float(i)","i < 9; i++){ float a = float(i)"),("float(i) / 14.)","float(i) / 9.)"),("c /= 14.","c /= 9."),
("* 3.) * pf; o[0] = e * .8 + .05 * noise(x * 2, y * 2, n * .5); o[1] = e * .5 * noise(x * 3 - n, y * 3, n); o[2] = -e * (.9 + 2.2 * noise(x * 2.6 - n * 1.3, y * 3.4 + n * 1.6, n * 1.2)) + .16",
 "* 3.) * pf; o[0] = 0; o[1] = 0; o[2] = 0; if (e > .01){ o[0] = e * .8; o[1] = e * .5 * noise(x * 3 - n, y * 3, n); o[2] = -e * (.9 + 2.2 * noise(x * 2.6 - n * 1.3, y * 3.4 + n * 1.6, n * 1.2)); } o[2] += .16"),
])
