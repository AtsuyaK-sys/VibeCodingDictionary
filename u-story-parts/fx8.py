exec(open('fx2.py', encoding='utf-8').read().split("J = '80-hitotsubu.js'")[0])
J='90-denwa.js'
s = rd(J); a = s.index("/* 旅の荷物 */"); b = s.index("g.globalAlpha = 1; });", a) + len("g.globalAlpha = 1; });")
print(s[a:b])
kaban = "const kaban = () => { if (out <= 0) return; g.save(); if (out < 1){ g.beginPath(); g.rect(w - (w - mx) * out, 0, w, H); g.clip(); } P2((g) => { const x = nar ? lerp(56, -40, near) : -128; box(g, x - 46, -92, 92, 152, C.kon2); box(g, x - 46, -60, 92, 8, C.momo); line(g, [[x - 20, -92], [x - 20, -122], [x + 20, -122], [x + 20, -92]], 8, C.kon); }); g.restore(); };"
s = s[:a] + "/* 旅の荷物。スマホでは体の前に置き、近づく時に後ろへ引く */ " + kaban + " if (!nar) kaban();" + s[b:]
wr(J, s)
ed(J, [("ude(g, false, up, reach, ph); }); g.restore();", "ude(g, false, up, reach, ph); }); if (nar) kaban(); g.restore();"),
 ("[lerp(lerp(120, -8, up),", "[lerp(lerp(nar ? 84 : 120, -8, up),"), ("[lerp(lerp(52, 74, up),", "[lerp(lerp(nar ? 40 : 52, 74, up),"),
 ("<i>いそがしいの。</i>", "<i>休めなくて。</i>")])
ed('91-denwa-text.js', [("「仕事が、いそがしいの。」", "「仕事が、休めなくて。」"), ("旅行かばんは娘の体の前に置く。", "旅行かばんは娘の体の前に置き、近づく時に後ろへ引く。")])
