from ed import F
f=F('91-arch.js'); R=f.R
R("p = seq[v] < 7 ? 1 : 1 - out;","p = seq[v] < 6 ? 1 : seq[v] === 6 ? Math.max(.36 / .62, 1 - out) : 1 - out;")
R("if (u > LOOP) u -= LOOP;","if (u > LOOP) u += T0 - LOOP;")
f.save()
f=F('91-arch.txt'); R=f.R
R("約22秒。終わりは","約21秒。終わりは"); R("約3秒見せる","約2.8秒見せる")
f.save()
