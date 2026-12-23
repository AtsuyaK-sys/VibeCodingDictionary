def ed(p,L):
    s=open(p,encoding='utf8').read()
    for a,b in L:
        assert s.count(a)>=1,a[:70]; s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
ed('30-wifi.js',[
 ("  // 届いた強さの色はゆっくり変わるので、3コマに分けて作り直す。波の山と谷は毎コマ重ねる\n  const N = ROOM.W * ROOM.H, base = new Float32Array(N * 3), gain = new Float32Array(N); let turn = 0; im.data.fill(255);\n","  // 強さ（dB）は、数の並びのビットから log2 を読む近道で求める（ずれは0.3dBより小さい。本数の計算には使わない）\n  const N = ROOM.W * ROOM.H, bits = new Int32Array(F.rms.buffer), C = new Float32Array(256 * 3); for (let q = 0; q < 256; q++){ const L = q / 255; for (let k = 0; k < 3; k++) C[q * 3 + k] = L < .5 ? lerp(P0[k], P1[k], L * 2) : lerp(P1[k], P2[k], L * 2 - 1); } im.data.fill(255);\n"),
 ("tint(turn = (turn + 1) % 3, 3);",""),(" tint(0, 1);",""),
])
s=open('30-wifi.js',encoding='utf8').read()
i=s.index("  function tint("); j=s.index("oc.putImageData(im, 0, 0); }",i)
s=s[:i]+"""  function paint(){ const d = im.data, u = F.u, r2 = F.rms; for (let i = 0, e = 0; i < N; i++, e += 4){ let L = ((bits[i] / 8388608 - 126.957) * 3.0103 + 48) / 34; L = L < 0 ? 0 : L > 1 ? 1 : L; const o = (L * 255 | 0) * 3, c = u[i] === 0 ? 0 : u[i] * (.22 + .5 * L) / (Math.sqrt(2 * r2[i]) + .003);
    if (c > 0){ const m = c > .85 ? .85 : c, n = 1 - m, w = 255 * m; d[e] = C[o] * n + w; d[e + 1] = C[o + 1] * n + w; d[e + 2] = C[o + 2] * n + w; } else { const m = c < -.6875 ? .45 : 1 + c * .8; d[e] = C[o] * m; d[e + 1] = C[o + 1] * m; d[e + 2] = C[o + 2] * m; } } """+s[j:]
open('30-wifi.js','w',encoding='utf8').write(s)
