from ed import F
f=F('93-sheep.js'); R=f.R
R("N = nar ? 46 : 88","N = nar ? 32 : 58")
i=f.t.index("    const homes = (sd) =>"); j=f.t.index("    /* 1頭の形は",i)
f.t=f.t[:i]+"""    /* 草を食べている時の場所：2〜5頭ずつ寄り、間は大きくあく */
    const FX = nar ? 3.7 : 11.6, FZ = nar ? 9.6 : 8.4, grazeAt = (sd) => { const q = []; let cx = 0, cz = 0, left = 0; for (let i = 0; i < N; i++){ let bx = 0, bz = 0, bd = -1; if (!left){ for (let c = 0; c < 12; c++){ const x = (r() * 2 - 1) * FX, z = 1.7 + r() * (FZ - 1.7), d = q.reduce((m, p) => Math.min(m, hy2(p[0] - x, p[1] - z)), 99); if (d > bd){ bd = d; bx = x; bz = z; } } cx = bx; cz = bz; left = 1 + Math.floor(r() * 4); } else { left--; bd = -1; for (let c = 0; c < 14; c++){ const a = r() * TAU, l = 1.25 + r() * .8, x = clamp(cx + Math.cos(a) * l, -FX, FX), z = clamp(cz + Math.sin(a) * l, 1.7, FZ), d = Math.min(1.35, q.reduce((m, p) => Math.min(m, hy2(p[0] - x, p[1] - z)), 99)) + r() * .1; if (d > bd){ bd = d; bx = x; bz = z; } } } q.push([bx, bz]); } return q.map(p => [p[0], p[1] * sd, r() * TAU]); };
    /* 扇の席：門をかなめに、放射の骨にそってならぶ。先に抜けた羊ほど、外がわの弧へ */
    const RAY = nar ? 5 : 9, RING = Math.ceil(N / RAY), AMX = nar ? .98 : 1.22, seat = new Uint8Array(RAY * RING); let nth = 0, fullAt = -1;
    const sit = (i, side) => { const ring = Math.floor(nth++ / RAY), k = 1 - ring / RING; let b = 0, bd = 99; const want = clamp(P[i * 2] / 1.0, -1, 1) * .8; for (let q = 0; q < RAY; q++){ if (seat[ring * RAY + q]) continue; const d = Math.abs((q / (RAY - 1) * 2 - 1) - want) + r() * .25; if (d < bd){ bd = d; b = q; } } seat[ring * RAY + b] = 1; const a = (b / (RAY - 1) * 2 - 1) * AMX + (r() - .5) * .05, q = .16 + .84 * k + (r() - .5) * .03, x = Math.sin(a) * q * (nar ? 4.3 : 11.2), z = .9 + Math.cos(a) * q * (nar ? 8.6 : 7.4); HB[i * 2] = x; HB[i * 2 + 1] = side * z; HA[i] = Math.atan2(x, side * z); };
    grazeAt(1).forEach((q, i) => { HB[i * 2] = P[i * 2] = q[0]; HB[i * 2 + 1] = P[i * 2 + 1] = q[1]; HA[i] = A[i] = q[2]; gait[i] = r() * TAU; spd[i] = .78 + r() * .44; bold[i] = r(); });
"""+f.t[j:]
R("RUN = nar ? 15 : 20;","RUN = nar ? 17 : 20;")
R("dir = -dir; homes(dir); past.fill(0); }","dir = -dir; past.fill(0); seat.fill(0); nth = 0; fullAt = -1; }")
R("if (z * sd < -.9) past[i] = 1; through += past[i];","if (z * sd < -.7 && !past[i]){ past[i] = 1; sit(i, -sd); } through += past[i];")
R("if (u < .15 + .7 * bold[i])","if (u < .35 + 1.5 * bold[i])")
R("      np = 0; for (let i = 0; i < N; i++) for","      if (through === N){ if (fullAt < 0) fullAt = u; else if (fullAt < 90 && u > fullAt + 2.4){ /* 扇を見せたら、草を食べに散る */ fullAt = 99; const q = grazeAt(dir), free = q.map((_, i) => i); for (let i = 0; i < N; i++){ let b = 0, bd = 1e9; free.forEach((k, n) => { const d = hy2(q[k][0] - P[i * 2], q[k][1] - P[i * 2 + 1]); if (d < bd){ bd = d; b = n; } }); const k = free.splice(b, 1)[0]; HB[i * 2] = q[k][0]; HB[i * 2 + 1] = q[k][1]; HA[i] = q[k][2]; } } }\n      np = 0; for (let i = 0; i < N; i++) for")
R("if (dl < 3.4){ const k = (1 - dl / 3.4) * 2.4;","const FR = through === N ? 1.8 : 3.4; if (dl < FR){ const k = (1 - dl / FR) * 2.4;")
R("nar ? 9.8 : 8) * sd","nar ? 9.8 : 7.8) * sd")
R("Math.max(5.6, 11.4 / S.asp)","Math.max(6.1, 12.6 / S.asp)")
R("say(u < 1.1 ? '草地に散らばった群れ' : f < .08 ? '犬に追われて、門へ集まる' : f < .55 ? '門の前で、つまる' : f < 1 ? '抜けた羊から、扇のように広がる' : 'ぜんぶ抜けた。犬が回りこむ');","say(u < 1.1 && !through || fullAt > 90 && u > RUN - 1.2 ? '草地に散らばった群れ' : f < .06 ? '犬に追われて、門へ集まる' : f < .36 ? '門の前で、つまる' : fullAt < 90 ? '抜けた羊から、扇のように広がる' : '草を食べに散る。犬は後ろへ回る');")
# 草を食べる首
R("NOISE + 'varying vec3 op;', [['#include <begin_vertex>', '#include <begin_vertex>\\nop = position;']], [['#include <color_fragment>'","NOISE + 'varying vec3 op;', [['#include <begin_vertex>', '#include <begin_vertex>\\nop = position; { float hk = step(.24, position.z) * step(.62, position.y + position.z * .3) * aG * .95, hc = cos(hk), hs = sin(hk); vec2 hq = position.zy - vec2(.30, .62); if (hk > 0.) transformed.zy = vec2(.30, .62) + vec2(hq.x * hc + hq.y * hs * .6, hq.y * hc - hq.x * hs); }']], [['#include <color_fragment>'")
R("roughness:1, vertexColors:true }), {}, 'varying vec3 op;',","roughness:1, vertexColors:true }), {}, 'attribute float aG; varying vec3 op;',")
R("legG.setAttribute('aW', aW);","legG.setAttribute('aW', aW); const aG = new T.InstancedBufferAttribute(new Float32Array(N), 1); aG.setUsage(T.DynamicDrawUsage); G1.setAttribute('aG', aG);")
R("aW.array[a + 1] = g; }","aW.array[a + 1] = g; aG.array[i] = graze[i]; } aG.needsUpdate = true;")
R("bold = new Float32Array(N),","bold = new Float32Array(N), graze = new Float32Array(N).fill(1),")
R("gait[i] += Math.min(v, 3.8) * h * 7.5; }","gait[i] += Math.min(v, 3.8) * h * 7.5; graze[i] = damp(graze[i], v < .25 && (u < 3 && !past[i] || fullAt > 90) ? .55 + .45 * Math.sin(i * 2.7 + tm * .5) : 0, 3, h); }")
f.save()
