from ed import ed
ed('50-packet.js',[("a = NR - head, u = DR / dpr;","a = NR - head, u = RH;")])
ed('85-gap.js',[
("was = '';","was = '', calm = 0;"),("if (sig === was) return; was = sig;","if (sig === was) return; was = sig; calm = .4;"),
("const h = new Float32Array(N), v = new Float32Array(N),","const h = new Float32Array(N), v = new Float32Array(N), old = new Float32Array(N),"),
("const step = (dt) => { ph += OM * dt;","const step = (dt) => { ph += OM * dt; calm = Math.max(0, calm - dt); const NU = calm > 0 ? .02 : 0; // 石が動いた直後だけ、細かいさざ波を消す\n       "),
("v[k] = (v[k] + C2 * (L + R + h[k + u] + h[k + d] - 4 * a)) * dmp[k];","const q = L + R + h[k + u] + h[k + d] - 4 * a; v[k] = (v[k] + C2 * q + NU * (q - old[k])) * dmp[k]; old[k] = q;"),
])
