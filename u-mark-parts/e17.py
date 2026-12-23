from ed import ed
ed('80-hako.js',[
("g.save(); g.beginPath(); path(0); g.closePath(); g.clip(); g.beginPath(); g.rect(","g.save(); g.beginPath(); g.rect("),
("// 2枚目は、1枚目と重なる所で一番上（3枚目の下）","// 2枚目は、1枚目の上で、3枚目の下。4枚目より上になる所もある"),
("[.888, .61, SM, -7, 0]","[.88, .61, SM, -7, 0]"),
])
ed('40-shio.js',[
("bow = (u) => { const a","RDG = { on:true }, bow = (u) => { const a"),
("const c = min(SAD","const c = !RDG.on ? -9 : min(SAD"),
("""for (const q of hrs){ const x = hx(q * 60) - mw / 2 - 3; g.save(); g.translate(x, nar ? 52 : 35); fill(g, contour(mini, tide(q * 60)), C.ink); g.restore(); } });""",
"""for (const q of hrs){ const x = hx(q * 60) - mw / 2 - 3, on = q * 60 > O1 && q * 60 < O2 - 5; g.save(); g.translate(x, nar ? 52 : 35); fill(g, contour(on ? mini : lone, tide(q * 60)), C.ink); if (!on){ g.translate((nar ? .80 : 1.17) * ms + 3, (nar ? .72 : .93) * ms + 1); g.scale(nar ? .36 : .62, nar ? .36 : .62); g.beginPath(); g.moveTo(-11, 0); g.lineTo(11, 0); g.lineTo(6, 6); g.lineTo(-7, 6); g.closePath(); g.moveTo(-1, -2); g.lineTo(-1, -17); g.lineTo(9, -2); g.closePath(); g.fill(); } g.restore(); } });"""),
("mini = field(mw + 6, ms * (nar ? 1.12 : 1.24) + 4, nar ? .75 : 1.1, ms, 3, 1), row","[mini, lone] = [true, false].map(v => { RDG.on = v; const f = field(mw + 6, ms * (nar ? 1.12 : 1.24) + 4, nar ? .75 : 1.1, ms, 3, 1); RDG.on = true; return f; }), row"),
("時間ごとの、小さなしるし */","時間ごとの、小さなしるし。はなれている時刻は、間に舟を1つ置く */"),
("/* 人は、道が出ている間だけ渡る。行きと帰り */","/* 人は、道が出ている間だけ渡る。11時30分で止まった後も、歩き続ける。昼すぎからは、島から帰る向き */"),
("for (let i = 0; i < 9; i++){ const a = 610 + i * 13, b = 752 + i * 6, u = m < b ? clamp((m - a) / 58) : 1 - clamp((m - b) / 40); if (u <= 0 || u >= 1) continue; const p = at(bow(lerp(.30, .84, u))); walker(g, p[0], p[1] + 4, m * 1.9 + i * 2 + (man === null ? 0 : t * 5), kk); }","const gate = sm(596, 640, m) * (1 - sm(800, 832, m)); if (gate > 0) for (let i = 0; i < 5; i++){ const v = mod(i / 5 + t * .05, 1), u = m < 752 ? v : 1 - v, p = at(bow(lerp(.30, .84, u))); g.globalAlpha = gate * sm(0, .08, v) * (1 - sm(.92, 1, v)); walker(g, p[0], p[1] + 4, t * 7 + i * 2, kk); g.globalAlpha = 1; }"),
("/* 舟は、道が沈んでいる間だけ通う */","/* 舟は、道が沈んでいる間だけ通う。止まる所は、その時の砂のふちより外の水の上 */"),
("p = at([lerp(A[0] + A[2] * .96, B[0] - B[2] * .5, v), lerp(A[1] + A[2] * .86, B[1] + B[2] * 1.35, v)]);","out = (nar ? .10 : .115) - lv / 13, ra = A[2] + out, rb = B[2] + out, p = at([lerp(A[0] + ra * .75, B[0] - rb * .2, v), lerp(A[1] + ra * .66, B[1] + rb * .98, v)]);"),
])
ed('41-shio-text.js',[
("人が歩いて渡れるのは、しるしがつながっている間だけです。下の帯には2時間ごとの小さなしるしが7個並び、","人が歩いて渡れるのは、しるしがつながっている間だけです。下の帯には2時間ごとの小さなしるしが7個並び、はなれている時刻には小さな舟が付いて、"),
("つながっているのは10時と12時","つながっているのは10時と12時。ほかの5つは、丸の間に舟を1つ置き、海だと分かるようにする"),
("小さな人を1列に渡らせる。5.2秒で11時30分に止める。","小さな人を5人、1列に渡らせる。5.2秒で時刻は11時30分に止め、人はそのまま歩き続ける。舟は、砂のふちより外の、水の上で待つ。"),
("7個並べて、時刻表にする。","7個並べて、時刻表にする。2つの丸がはなれている時刻には、間に小さな舟の形を1つ足す（丸2つだけだと、場所のしるしに見えない）。"),
])
