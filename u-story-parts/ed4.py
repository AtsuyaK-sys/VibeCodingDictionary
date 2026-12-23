p='30-teiden.js';s=open(p,encoding='utf8').read()
def R(a,b):
    global s
    assert a in s,a[:70]
    s=s.replace(a,b)
R("v = m * (.35 + .9 * n) * (1 - .8 * rift), i = (y * qw + x) * 4, core = m * m * n * (1 - rift); im.data[i] = 7 + 116 * v + 100 * core; im.data[i + 1] = 13 + 128 * v + 72 * core; im.data[i + 2] = 32 + 146 * v + 22 * core;",
  "fd = .30 + .70 * sm(.12, .5, y / qh), v = m * (.25 + 1.0 * n) * (1 - .85 * rift) * fd, i = (y * qw + x) * 4, core = pow(m, 2.2) * pow(n, 1.5) * (1 - rift) * fd; im.data[i] = 5 + 38 * v + 262 * core; im.data[i + 1] = 13 + 86 * v + 176 * core; im.data[i + 2] = 34 + 142 * v + 60 * core;")
R("if (r() > .22 + .8 * m) continue; const s = pow(r(), 9) * 1.7 + .38 + .3 * m * r();","if (r() > .2 + .8 * m) continue; const s = pow(r(), 14) * 1.7 + .34 + .26 * m * r();")
R("if (s > 1.3){ g.globalAlpha = .16; g.beginPath(); g.arc(x, y, s * 3.6, 0, TAU); g.fill(); }","if (s > 1.45){ g.globalAlpha = .10; g.beginPath(); g.arc(x, y, s * 4, 0, TAU); g.fill(); }")
R("SKH / (nar ? 42 : 62)","SKH / (nar ? 30 : 34)")
R("const a = nar ? [w * .95, h * .2] : [w * .86, h * .31], b = nar ? [w * .28, h * .42] : [w * .47, h * .56]","const a = nar ? [w * .93, h * .27] : [w * .50, h * .33], b = nar ? [w * .30, h * .44] : [w * .10, h * .64]")
R("g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(X0, Y0);","g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(X0, Y0);")
# ground
R("lit = sheet(w, HH, D, (g) => facade(g, 1)); dark = sheet(w, HH, D, (g) => facade(g, 0));","""const ground = (g, on) => { const y = 17 + BH, r = rng(22); g.fillStyle = on ? '#2b2831' : '#080d1b'; g.fillRect(0, y, w, 120); g.fillStyle = on ? '#3d5043' : '#0d1628'; g.beginPath(); g.moveTo(0, y + 60); for (let x = -10; x < w + 20; x += 15) g.quadraticCurveTo(x + 7, y - 9 + r() * 9, x + 15, y + 9 + r() * 4); g.lineTo(w, y + 60); g.fill(); };
      lit = sheet(w, HH, D, (g) => { facade(g, 1); ground(g, 1); }); dark = sheet(w, HH, D, (g) => { facade(g, 0); ground(g, 0); });""")
i=s.index("        const col = '#02050d', rim");j=s.index("      if (amb < 1) g.drawImage(S.r0")
s=s[:i]+"""        /* 左上の空を見上げる人。星の光が、空の側のふちにだけ当たる */
        const m = i * 3 + round(px * 10), lt = ON[i] > .5, coat = lt ? '#1a1c2b' : ['#2c3c6b', '#3a3560', '#25486a', '#40415f'][m % 4], hair = lt ? '#0d0e18' : '#0a1022', skin = lt ? '#3a2d33' : li ? '#c98d5a' : '#7f93c4', rim = li ? '#f0b673' : '#a9c1f2', pa = pt ? sm(9, 9.4, T) : 0;
        g.translate(x, fy); g.scale(K, K); g.lineCap = 'round'; g.lineJoin = 'round';
        const body = () => { g.beginPath(); g.moveTo(-16, 2); g.quadraticCurveTo(-18, -34, -12, -45); g.quadraticCurveTo(-6, -52, 3, -52); g.quadraticCurveTo(13, -50, 15, -40); g.quadraticCurveTo(18, -20, 17, 2); g.closePath(); };
        g.fillStyle = skin; g.save(); g.translate(1, -52); g.rotate(-.28); g.fillRect(-3.4, -7, 7, 12); g.restore(); g.fillStyle = coat; body(); g.fill(); g.strokeStyle = rim; g.lineWidth = 1.5; g.globalAlpha = k * (lt ? .3 : .9); g.beginPath(); g.moveTo(-16, -8); g.quadraticCurveTo(-18, -34, -12, -45); g.quadraticCurveTo(-8, -50, -1, -51.5); g.stroke(); g.globalAlpha = k;
        g.save(); g.translate(-1, -65); g.rotate(-.55 + .04 * sin(t * .8 + m)); g.fillStyle = hair; if (m % 3 === 1){ g.beginPath(); g.arc(9.5, 4, 5, 0, TAU); g.fill(); } if (m % 3 === 2){ g.beginPath(); g.ellipse(6, 7, 6.5, 11, -.3, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(1.4, -1, 10, 10.6, 0, 0, TAU); g.fill(); g.fillStyle = skin; g.beginPath(); g.moveTo(-4, -8.6); g.quadraticCurveTo(-8.8, -6, -8.6, -1.6); g.lineTo(-11.2, 1.4); g.lineTo(-8.6, 2.6); g.quadraticCurveTo(-8.6, 7.4, -5.4, 9.2); g.quadraticCurveTo(0, 9.6, 2, 4); g.quadraticCurveTo(-1, 0, -.6, -5); g.closePath(); g.fill(); g.restore();
        if (pa > 0){ const ax = lerp(-16, -34, pa), ay = lerp(-26, -82, pa); g.strokeStyle = coat; g.lineWidth = 8; g.beginPath(); g.moveTo(-9, -42); g.lineTo(ax * .86, ay * .92); g.stroke(); g.strokeStyle = skin; g.lineWidth = 4.6; g.beginPath(); g.moveTo(ax * .86, ay * .92); g.lineTo(ax * 1.02, ay * 1.01); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(ax * 1.02, ay * 1.01); g.lineTo(ax * 1.2, ay * 1.09); g.stroke(); }
        if (li){ g.fillStyle = '#c99a5e'; g.fillRect(-13, -36, 5, 10); g.fillStyle = '#ffeec4'; g.beginPath(); g.ellipse(-10.5, -41, 2.2, 4.8, 0, 0, TAU); g.fill(); }
        g.restore(); }
"""+s[j:]
s=s.replace("G = g.createRadialGradient(x + 9 * K, fy - 40 * K, 1, x + 9 * K, fy - 40 * K, 46 * K)","G = g.createRadialGradient(x - 10 * K, fy - 41 * K, 1, x - 10 * K, fy - 41 * K, 50 * K)")
s=s.replace("g.fillRect(x - 50, fy - 100, 110, 110); }\n","g.fillRect(x - 64, fy - 100, 110, 110); }\n")
s=s.replace("K = UH / 94 * 1.12 * s, hy = fy - 66 * K, li0 = max(0, ON[i] - .2);","K = UH / 94 * 1.04 * s;")
R("const m = round(track([[0, 14], [1.6, 15, ease.linear], [2.8, 16, ease.linear], [5.4, 19, ease.linear], [8.8, 24, ease.linear], [11, 28, ease.linear], [12.4, 29, ease.linear], [14, 30, ease.linear]], T) - .5 + 1e-6), mm =","const mm =")
s=s.replace("'#4d4a55', b:'#3a3843', c:'#2a2833', r:'#6a6470', roof:'#57525c'","'#574e58', b:'#3f3843', c:'#2c2631', r:'#746873', roof:'#62565f'")
open(p,'w',encoding='utf8').write(s)
