p='80-hitotsubu.js';s=open(p,encoding='utf8').read()
def R(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b)
R("CY = nar ? h * .47 : h * .46,","CY = nar ? (h - 92) / 2 : (h - 104) / 2,")
R("circ(g, 0, 0, 530, '#bf2c1a');","circ(g, 0, 0, 540, C.shu);")
R("rr(g, -748, -508, 1520, 1040, 60, 'rgba(50,30,10,.3)'); rr(g, -760, -540, 1520, 1040, 60, C.ki); g.save(); g.beginPath(); g.roundRect(-760, -540, 1520, 1040, 60);","rr(g, -748, -672, 1520, 1040, 60, 'rgba(50,30,10,.3)'); rr(g, -760, -700, 1520, 1040, 60, C.ki); g.save(); g.beginPath(); g.roundRect(-760, -700, 1520, 1040, 60);")
R("const y = -520 + i * 82;","const y = -680 + i * 82;")
R("const zen = (x, y, r) => oke(g, x, y, .115, (g) => { g.rotate(r); }); ","");R(" void zen; };"," };")
R("wan(420, 0); wan(-40, -370); wan(-420, 40); shiru(230, 60); shiru(150, -390); shiru(-440, 260); shiru(190, 330);","wan(590, -150); wan(60, -560); wan(-590, -150); shiru(232, 60); shiru(-168, -560); shiru(-590, 90); shiru(590, -390);")
R("[[-30, 172, 0], [420, 172, 0], [30, -210, PI], [-600, 60, PI / 2]]","[[20, 200, 0], [715, -170, -PI / 2], [-60, -674, PI], [-722, -110, PI / 2]]")
R("oke(g, -190, -190, 1,","oke(g, -240, -290, 1,");R("oke(g, 330, -250, 1,","oke(g, 330, -300, 1,");R("oke(g, -560, -330, 1,","oke(g, 70, -290, 1,")
R("g.fillRect(-2600, -2000, 5200, 4000); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++){ const x = -2550 + i * 1700, y = -1950 + j * 975;","g.fillRect(-4400, -3400, 8800, 6800); for (let j = -1; j < 6; j++) for (let i = -1; i < 4; i++){ const x = -2550 + i * 1700, y = -2437 + j * 975;")
R("[[0, 760, '#2f5f7e'], [420, 760, '#d9952b'], [-60, -790, '#7c4b6d'], [-1030, 40, '#5e7f45']]","[[0, 930, '#2f5f7e'], [1790, -300, '#d9952b'], [120, -1660, '#7c4b6d'], [-1790, -300, '#5e7f45']]")
# 屋根：上下から閉じる
R("    const yane = (g) => { g.fillStyle = 'rgba(40,40,20,.3)'; g.fillRect(-3300, -2350, 7000, 5200);","    const yane = (g, ro) => { if (ro < 1){ for (const q of [-1, 1]){ g.save(); g.translate(0, q * (1 - ro) * 3600); g.beginPath(); g.rect(-3700, q < 0 ? -2700 : 130, 7400, q < 0 ? 2830 : 2700); g.clip(); yane(g, 1); g.restore(); } return; } g.fillStyle = 'rgba(40,40,20,.3)'; g.fillRect(-3300, -2350, 7000, 5200);")
R("[[0, 0], [1.1, 0], [2.6, -2.1], [4, -3.72], [4.9, -3.95], [6.6, -6.95], [8.8, -7.15]]","nar ? [[0, 0], [1.1, 0], [2.5, -1.75], [3.9, -2.95], [4.9, -3.05], [6.7, -5.6], [8.8, -5.7]] : [[0, 0], [1.1, 0], [2.5, -1.75], [3.9, -3.3], [4.9, -3.38], [6.7, -6.02], [8.8, -6.12]]")
R("T2 = 7000 * T1 / 560, ez","T2 = 7000 * T1 / 560, RF = .66, ez")
R("if (z(T) < -4.6) at(g, ez * T2 * .5, (g) => michi(g, k)); const ro = sm(5.1, 5.7, T);","const ro = pr(T, 4.95, .6, ease.inOutCubic); if (ro >= 1) at(g, ez * T2 * RF, (g) => michi(g, k));")
R("if (z(T) > -6.2 && ro < 1) at(","if (ro < 1 && T > 1.1) at(");R("if (z(T) > -6.2 && ro < 1 && z(T) < -1.2) at(g, e * T1,","if (ro < 1 && T > 1.1) at(g, e * T1,")
R("if (ro > 0){ g.globalAlpha = ro; at(g, ez * T1 * .5, yane); g.globalAlpha = 1; }","if (ro > 0) at(g, ez * T1 * RF, (g) => yane(g, ro));")
s=s.replace("'#f0c65a'","'#dce8dd'")
R("[mixC(C.wak, '#e9b94a', k), mixC('#5d8a26', '#a8741a', k), mixC('#7aa438', '#d8a23a', k)]","['#e6ae3a', '#96620f', '#c08a22']")
R("for (const [x, y, r, s] of HO) momi(g, x, y - 118, r, s, c); };","HO.forEach(([x, y, r, s], i) => momi(g, x, y - 118, r, s, i % 3 ? c : ['#f0c25a', c[1], c[2]])); };")
# もみ：上下に割れて、中から白い粒
R("const c = ['#e9b94a', '#a8741a', '#d8a23a']; if (mus < 1){ g.globalAlpha = 1; momi(g, 0, -10 * s0, .12 * (1 - mus), s0 * 1.02, c); } if (mus > 0) at(g, U * (1 - .7 * eat), (g) => kome(g, mus * (1 - eat)));","const c = ['#f3c964', '#96620f', '#c08a22']; if (mus > 0) at(g, U * (1 - .7 * eat), (g) => kome(g, 1 - eat)); if (mus < 1) for (const q of [-1, 1]){ g.save(); g.globalAlpha = 1 - sm(.55, 1, mus); g.translate(-40 * mus * U, q * 150 * mus * U); g.rotate(-q * .32 * mus); g.beginPath(); g.rect(-400 * U, q < 0 ? -300 * U : -.5, 900 * U, 300 * U); g.clip(); momi(g, 0, 0, 0, s0 * 1.02, c); g.restore(); }")
R("lerp(1, .235, back)","lerp(1, nar ? .2 : .185, back)")
R("nar ? 1330 : 200, nar ? .05","nar ? 1330 : 0, nar ? .05")
i=s.index("      const dk = up");j=s.index("say(ps, T, W0, .3);")
s=s[:i]+"      "+s[j:]
R("[2.2, '茶わん'], [3.6, '家族の食卓'], [5.2, '家']","[2, '茶わん'], [3.4, '家族の食卓'], [5.2, '家']")
open(p,'w',encoding='utf8').write(s)
