from ed import ed
ed('40-ellipse.js',[
("A = 2.5, B = A * .74,","A = 2.5, B = A * (nar ? .62 : .74),"),
(", uD:{ value:new T.Vector3() } }"," }"),("uniform vec3 uB, uD;","uniform vec3 uB;"),("// 赤い玉と、落ちてくる滴も映る","// 赤い玉も映る"),
(" o = uD - vP; a = dot(o, R); m = length(o - R * a); c = mix(c, vec3(.75), smoothstep(.075, .06, m) * step(0., a) * .8);",""),
(" drop.getWorldPosition(w3); hg.material.uniforms.uD.value.copy(drop.visible ? w3 : w3.set(0, -50, 0));",""),
("cam:nar ? [0, 7.8, 7.8]","cam:nar ? [0, 10, 4.6]"),("target:nar ? [0, .05, -.3]","target:nar ? [0, .05, -.2]"),
("短い半径はその 0.74倍。焦点は中心から ±1.68","短い半径はその 0.74倍で、焦点は中心から ±1.68（スマホはたてに置き、0.62倍・±1.96。真上に近い所から見下ろす）"),
("長い半径2.5、短い半径1.85。台","長い半径2.5、短い半径1.85（スマホは皿をたてに置き、短い半径1.55。真上に近い所から見下ろして、長い形をはっきり見せる）。台"),
])
ed('10-riso.js',[
("uF1:0, uF2:0,","uF1:0, uF2:0, uQ:1.5,"),("U.uF1.value = x;","U.uF1.value = x; U.uQ.value = m;"),
("      else { // 手前の端を切った面","""      // 筋の上の玉と、上の筋とを、点線でつなぐ
      float q = length(p - S1) - length(p - S2) - uQ * uL, gq = max(.02, length(normalize(p - S1) - normalize(p - S2))), up = cut - p.y, ln = p.y < cut ? abs(q) / gq + step(p.x, uC.x) * 99. + step(64., up) * 99. : 99.;
      c = mix(c, blue, smoothstep(1.2, .5, ln) * smoothstep(.1, .25, abs(fract(up / 7.) - .5)));
      if (p.y >= cut){ // 手前の端を切った面"""),
("        for (int i = 0; i < 2; i++){ float fx","        { float yb = mid - wave(vec2(uF1, cut)) * amp; c = mix(c, blue, smoothstep(1.2, .5, abs(p.x - uF1)) * smoothstep(.1, .25, abs(fract(up / 7.) - .5)) * step(p.y, yb)); }\n        for (int i = 0; i < 2; i++){ float fx"),
("筋の上の玉は止まったまま、となりの玉だけ","点線で筋とつないだ玉は止まったまま、となりの玉だけ"),
("筋の上に1つ、となりのよくゆれる所に1つ","筋の上に1つ（上の筋と点線でつなぐ）、となりのよくゆれる所に1つ"),
("1つは筋の上（止まったまま）、","1つは筋の上（止まったまま。上の白い筋と、細い点線でつなぐ）、"),
])
ed('85-gap.js',[
("壁のうしろは、ほとんど静かです。","わきへは、低い波がもれるだけです。"),
("const H = new Float32Array(N), relief","let KR = 2.4; const H = new Float32Array(N), relief"),
("H[k] = AMP * 1.7 * a / (Math.abs(a) + .7);","H[k] = AMP * (1 + KR) * a / (Math.abs(a) + KR);"),
("S.frame = () => { relief();","S.frame = (dt) => { KR = damp(KR, lerp(.7, 2.4, sm(1.2, 3.3, n * 2 * BW / LAM)), 2.5, dt); relief();"),
("'1.7 × 高さ ÷（高さ＋0.7）。小さい波を持ち上げて、半円を見やすくする'","'せまい時は 1.7 × 高さ ÷（高さ＋0.7）で、小さい波を持ち上げて半円を見やすくする。広い時は 3.4 × 高さ ÷（高さ＋2.4）に変え、本当の高さの差に近づける'"),
("半円がはっきり見えるようにする。","半円がはっきり見えるようにする。広い時は持ち上げ方を弱め、まっすぐな帯と、わきへもれる低い波との差を見せる。"),
])
ed('50-packet.js',[
("const yarn = (o, k, wd) => {","const yarn = (o, k, wd) => { const thin = wd < 5;"),
("g.lineCap = 'round'; g.lineJoin = 'round';","g.lineCap = thin ? 'butt' : 'round'; g.lineJoin = thin ? 'bevel' : 'round';"),
("g.lineWidth = wd * .28;","if (thin) return; g.lineWidth = wd * .28;"),
("g.save(); g.beginPath(); g.rect(0, FELL, w, h - FELL); g.clip(); g.translate(0,","g.save(); g.translate(0,"),
("c.fillStyle = 'rgba(33,54,96,.95)'; c.fillRect(i * CW + .2","c.fillStyle = 'rgba(33,54,96,.52)'; c.fillRect(i * CW + .2"),
("g.globalAlpha = .55; g.drawImage(up, 0, 0, w, FELL + 2); g.globalAlpha = 1;","g.drawImage(up, 0, 0, w, FELL + 2);"),
])
s=open('80-dead.js',encoding='utf8').read()
a=s.index("    const ship = () => {"); b=s.index("      const hull = () =>"); s=s[:a]+"""    // 船は1枚の絵にしておき、毎回はそれを置くだけにする
    const SW = 5.4, SH = 4.6, SOX = 2.4, SOY = 3.6, boat = sprite(SW * PX, SH * PX, dpr * 1.25, (g) => { g.scale(PX, PX); g.translate(SOX, SOY);
"""+s[b:]
s=s.replace("g.fill(); } g.restore(); };\n    S.frame","g.fill(); } });\n    const ship = () => { g.save(); g.translate(SX, SY); g.rotate(tip); g.drawImage(boat, -SOX * PX, -SOY * PX, SW * PX, SH * PX); g.restore(); };\n    // 煙の1つぶも、2色ぶんを絵にしておく\n    const puff = ['#f7f0df', '#efe6d1'].map(col => sprite(80, 60, 1, (c) => { c.fillStyle = 'rgba(12,20,28,.07)'; c.beginPath(); c.arc(31.5, 24, 25, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(29, 28, 25, 0, TAU); c.arc(44, 34, 17.5, 0, TAU); c.fill(); }));\n    S.frame",1)
open('80-dead.js','w',encoding='utf8',newline='\n').write(s)
ed('80-dead.js',[
("g.fillStyle = 'rgba(12,20,28,.07)'; g.beginPath(); g.arc(x + 2, y - 3, r * f, 0, TAU); g.fill(); g.fillStyle = p.s < .5 ? '#f7f0df' : '#efe6d1'; g.beginPath(); g.arc(x, y, r * f, 0, TAU); g.arc(x + r * .6 * f, y + r * .25, r * .7 * f, 0, TAU); g.fill(); }","const z = r * f / 25; g.drawImage(puff[p.s < .5 ? 0 : 1], x - 29 * z, y - 28 * z, 80 * z, 60 * z); }"),
# 影は上のふちだけ
("const wide = (path, col, sh = 1) => { path(); g.lineJoin = 'round';","const wide = (path, col, sh = 1) => { path(); g.lineJoin = 'bevel';"),
("g.fillStyle = col; g.fill(); };\n    const scene","g.lineTo(w + 40, h + 10); g.lineTo(-20, h + 10); g.closePath(); g.fillStyle = col; g.fill(); };\n    const scene"),
("g.beginPath(); g.moveTo(-10, h); for (let x = -10; x <= w + st;","g.beginPath(); let on = 0; for (let x = -10; x <= w + st;"),
("g.lineTo(xx, base - amp * v); } g.lineTo(w + 40, h); g.closePath(); }","on++ ? g.lineTo(xx, base - amp * v) : g.moveTo(xx, base - amp * v); } }"),
("g.beginPath(); g.moveTo(-10, h + 10); for (let i = 0; i < NX; i++) g.lineTo(i * DXP - DXP, Math.max(SY, a[i])); g.lineTo(w + 6, h + 10); g.closePath(); };","g.beginPath(); for (let i = 0; i < NX; i++){ const y = Math.max(SY, a[i]); i ? g.lineTo(i * DXP - DXP, y) : g.moveTo(-DXP, y); } };"),
("const flat = () => { g.beginPath(); g.rect(-10, SY, w + 20, h - SY + 10); };","const flat = () => { g.beginPath(); g.moveTo(-10, SY); g.lineTo(w + 10, SY); };"),
])
