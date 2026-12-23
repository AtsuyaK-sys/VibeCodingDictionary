exec(open('ed1.py',encoding='utf8').read().split('# ---------- ハエトリソウ')[0])
p='10-trap.js'; s=load(p)
s=R(s,"q.scale.setScalar(.6 + r() * .9)","q.scale.setScalar(.45 + r() * .65)"); save(p,s)
p='80-fluff.js'; s=load(p)
i=s.index("let inV = 0; for (const q of vort)"); j=s.index("tgt.moveTo(x, y);",i)
s=s[:i]+"const tgt = lay[a > .6 ? 1 : 0]; "+s[j:]
s=R(s,"const n = inV > .02 ? 4 : abs(x) > R * 1.7 ? 1 : 2;","const n = abs(x) > R * 1.7 ? 1 : 2;",", hot = [new Path2D(), new Path2D()]; for (let i = fi","; for (let i = fi")
i=s.index(" g2.lineCap = 'round'; g2.lineWidth = small ? 1.8 : 2.3; [.5, .95]"); j=s.index(" g.drawImage(F.c, 0, 0, W, H); });",i)
s=s[:i]+s[j:]
s=R(s,"      // 種と毛\n","""      // 円板からはがれた渦：回りながら広がり、上へ流れて消える
      if (mixS > .3){ g.save(); g.translate(CX, CY); g.lineCap = 'round'; g.strokeStyle = '#ffb05c'; g.lineWidth = small ? 2 : 2.5; for (const q of vort){ if (!q.free) continue; const k = min(1, q.a * 5) * (1 - sm(.7, 1.5, q.a)) * mixS, rr = RD * (.42 + q.a * .75); if (k < .02) continue; g.globalAlpha = .95 * k; g.beginPath(); for (let z = 0; z < 3; z++){ const b = Math.sign(q.g) * (q.a * 9 + z * TAU / 3); for (let j = 0; j <= 7; j++){ const e = b + Math.sign(q.g) * j * .2, w = rr * (1 - z * .16), x = q.x + cos(e) * w, y = q.y + sin(e) * w * .8; j ? g.lineTo(x, y) : g.moveTo(x, y); } } g.stroke(); } g.restore(); }
      // 種と毛
""",
"円板からはがれた渦の中の筋だけ、太い橙にします。","円板からはがれた渦は、回りながら広がる3本の橙の弧で描き、1.5秒で消します。")
save(p,s)
