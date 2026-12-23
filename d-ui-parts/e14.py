from ed2 import ed
ed('60-cake.js', [
    ("    // 皿の1切れ：まっすぐ引き出してから、持ち上げて皿へ\n    const u = st.u, p1 = sm(0, .38, u), p2 = sm(.28, 1, u), e = rad * .5; one.position.set(CX + (PX - CX) * p2, SH + (.052 - SH) * sm(.45, 1, u) + sin(PI * p2) * .32, CZ + gap + p1 * .75 + (PZ - CZ - .75) * p2);",
     "    // 皿の1切れ：へらが下に入る → 持ち上げて手前へ引き出す → 皿の真上へ → まっすぐおろす → へらを抜く\n    const u = st.u, p1 = sm(.12, .42, u), p2 = sm(.34, .74, u), e = rad * .5, lift = SH + .5 * sm(.1, .36, u); one.position.set(CX + (PX - CX) * p2, lerp(lift, .052, sm(.64, .88, u)), CZ + gap + p1 * .75 + (PZ - CZ - .75) * p2); serv.visible = u > 0 && u < 1; serv.position.set(0, -.012, rad * .5 + 3.4 * (1 - sm(0, .12, u)) + 3.4 * sm(.88, 1, u));"),
    ("one = R.group(), oneM", "one = R.group(), serv = R.group(one), oneM"),
    ("  const st = { n:6, g:1,", "  // ケーキのへら：1切れを下からささえる\n  { const f = shape(T, [[-.03, -.36], [.03, -.36], [.17, .3], [.1, .4], [.035, .44], [.03, .6], [-.03, .6], [-.035, .44], [-.1, .4], [-.17, .3]]), steel = skin(S, { color:'#e9e4d6', roughness:.2, metalness:1 }), m = R.add(plate(T, f, .012, .004), steel, serv); m.rotation.x = PI / 2; R.add(tube(T, [[0, 0, .56], [0, .05, .72], [0, .16, .95], [0, .3, 1.5]], .035, 24, 10), skin(S, { color:'#7a4a2c', roughness:.5 }), serv); }\n  const st = { n:6, g:1,"),
    ("S.go('cut', 1050, (k) => { st.u = k; }", "S.go('cut', 1700, (k) => { st.u = k; }"),
    ("120 + 420 * u, (k) => { st.u = u * (1 - k);", "120 + 900 * u, (k) => { st.u = u * (1 - k);"),
    ("st.o = o * (1 - sm(.6, 1, k)); }, { ease:ease.inOutSine", "st.o = o * (1 - sm(.85, 1, k)); }, { ease:ease.linear"),
    ("b = n < lo ? '1人分は大きめです。' :", "b = n < lo ? `1人分は大きめ。${n}人なら${fit.join('か')}が目安です。` :"),
    ("tag.style.transform = `translate(${min(a, S.gl.clientWidth - tag.offsetWidth + 2).toFixed(1)}px, ${b.toFixed(1)}px) translate(-8px, 6px)`;", "if (S.small){ const [c, d] = R.at(PX, .1, PZ + .88); tag.style.transform = `translate(${min(c, S.gl.clientWidth - tag.offsetWidth / 2 - 4).toFixed(1)}px, ${(d + 3).toFixed(1)}px) translate(-50%, 0)`; } else tag.style.transform = `translate(${min(a, S.gl.clientWidth - tag.offsetWidth + 2).toFixed(1)}px, ${b.toFixed(1)}px) translate(-8px, 6px)`;"),
    ("'もどす0.54秒→開く0.26秒→皿へ1.05秒'", "'もどす1.02秒→開く0.26秒→皿へ1.7秒。へらが下に入り、持ち上げて引き出し、皿の真上からまっすぐおろして、へらを抜く'"),
])
