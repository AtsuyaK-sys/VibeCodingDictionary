exec(open('ed.py',encoding='utf-8').read())
E('10-evert.js',[
("NV = nar ? 140 : 180,","NV = nar ? 190 : 260,"),
("P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, g.attributes.uv.getX(i) * TAU, (g.attributes.uv.getY(i) - .5) * (PI - .004), 0);",
 "P = g.attributes.position, TH = [0]; // 極の近くは、式の曲がりが急なので、緯度の目を細かくする（面の交わる所が、のこぎりの歯のようにならない）\n    { const F = 2000, den = (x) => 1 + 3 * sm(.9, 1.55, Math.abs(x) * PI / 2), C = [0]; for (let i = 0; i < F; i++) C.push(C[i] + den((i + .5) / F * 2 - 1)); let k = 0; for (let j = 1; j <= NV; j++){ const q = j / NV * C[F]; while (k < F - 1 && C[k + 1] < q) k++; TH.push((k + (q - C[k]) / (C[k + 1] - C[k])) / F); } }\n    for (let i = 0; i < P.count; i++) P.setXYZ(i, g.attributes.uv.getX(i) * TAU, (TH[Math.round(g.attributes.uv.getY(i) * NV)] - .5) * (PI - .004), 0);"),
("mvPosition.z + .0028,","mvPosition.z + .0013,"),
("mix(.5, 1., k)","mix(.7, 1., k)"),
("crk(vSt * 5.5) * .5","crk(vSt * 7.) * .36"),
("[ink, m2].forEach((q, i) => { const c = S.add(g, q, mesh);","let line = null; [ink, m2].forEach((q, i) => { const c = S.add(g, q, mesh); line = line || c;"),
("U.t0.value = v.t;","line.visible = A < 2.2; U.t0.value = v.t;"),
])
