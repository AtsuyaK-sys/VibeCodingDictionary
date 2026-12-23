from ed import F
f=F('00-base.js'); R=f.R
R("TW = 4.3, OM = 5.4;","TW = 5.6, OM = 5.4;"); R("高さ×4.3 と、その反対側","高さ×5.6 と、その反対側")
R(".10 * Math.sin(lean * 2.6 - tm * 2.7) * lean",".045 * Math.sin(lean * 1.8 - tm * 1.7) * lean"); R(".10 * Math.cos(lean * 2.2 - tm * 2.2) * lean",".045 * Math.cos(lean * 1.6 - tm * 1.4) * lean")
R(".15 + .115 * Math.min(lean, 1.2) + bandR[i]",".17 + .075 * Math.min(lean, 1.4) + bandR[i] * .8")
i=f.t.index("if (inC > 0){ /* 帯の上の"); j=f.t.index("{ const a = band[i] + tm * bandV[i]",i)
f.t=f.t[:i]+"wx *= 1 - inC; wz *= 1 - inC; "+f.t[j:]
R("z += v[o + 2] * h; const fy","z += v[o + 2] * h; if (inC > 0){ /* みんなで同じ角度だけ回ってから、帯の上の、自分の高さの点へ寄る */ const c = Math.cos(OM * h * inC), s = Math.sin(OM * h * inC), ex = x - cx, ez = z - cz, g = 1 - Math.exp(-h * 6.5 * inC), hx = cx + (ex * c - ez * s), hz = cz + (ex * s + ez * c); x = lerp(hx, cx + Math.cos(ba) * rc, g); z = lerp(hz, cz + Math.sin(ba) * rc, g); } const fy")
f.save()
