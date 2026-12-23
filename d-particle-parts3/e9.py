from ed import F
f=F('92-popcorn.js'); R=f.R
R("          else { if (y < FLOOR + rr * .85)","          else if (y > H + rr * .5 && l < R1){ out[i] = 0; } else { if (y < FLOOR + rr * .85)")
R("{ P[a] = clamp(P[a], -TX + rr" if False else "clamp(P[a + 2], -TZ + rr, TZ - rr); } } } } };","clamp(P[a + 2], -TZ + rr, TZ - rr); } } } }\n      /* 押しもどしで付いた余分な勢いを取る（はじけた直後の粒だけは、勢いよく飛ばす） */ for (let i = 0; i < N; i++){ const a = i * 3, mx = (u - tp[i] < .5 && u > tp[i] ? 6.5 : 1.3) * h; let dx = P[a] - Q[a], dy = P[a + 1] - Q[a + 1], dz = P[a + 2] - Q[a + 2]; const l = hy2(dx, dz); if (l > mx){ Q[a] = P[a] - dx / l * mx; Q[a + 2] = P[a + 2] - dz / l * mx; } if (dy > mx * .5 && mx < 3 * h) Q[a + 1] = P[a + 1] - mx * .5; } };")
R("HOLD = 3.6","HOLD = 3.4"); R("k * .28","k * .20")
f.save()
