def rd(f): return open(f,encoding='utf-8',newline='').read()
def wr(f,s): open(f,'w',encoding='utf-8',newline='').write(s)
def ed(f,ps):
    s=rd(f)
    for a,b in ps:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    wr(f,s)
if __name__=='__main__':
  ed('50-sen.js',[
  ("pen(g, x + up * 90, y - up * 420)","pen(g, x - up * 60, y - up * 560)"),
  ("li(b(-120, 152), b(92, 152)","li(b(-132, 152), b(92, 152)"),
  ("a(-35, 212), a(-62, 212), a(-62, 226), a(-138, 226), a(-138, 212), a(-62, 212), a(-35, 212), a(-35, 28)","a(-35, 219), a(-62, 219), a(-62, 228), a(-138, 228), a(-138, 210), a(-62, 210), a(-62, 219), a(-62, 210), a(-138, 210), a(-138, 219), a(-165, 219), a(-138, 219), a(-138, 210), a(-62, 210), a(-62, 219), a(-35, 219), a(-35, 28)"),
  ("box(g, a, -138, 212, -62, 226)","box(g, a, -138, 210, -62, 228)"),
  ("if (j % 2) xs.reverse(); for","if (j % 2) xs.reverse(); if (!j) li([x, Y]); for"),
  ("if (x1 > Z - 260){ g.fillStyle = C.ki; g.fillRect(Z - 260, 400, 1600, bot - 400); }","if (x1 > EE + 440){ g.fillStyle = C.ki; g.fillRect(EE + 440, 400, 2200, bot - 400); }"),
  ("const n = lv > .55;","const n = lv > .12;"),
  ("mk('storm0');\n","mk('storm0'); wd = nar ? 7 : 7.5;\n"),
  ("mk('storm');\n","mk('storm'); wd = LW;\n"),
  ("const TP = 158, HK = [], hd = 6.5;","const TP = 184, HK = [], hd = 8, HS = 1.3;"),
  ("for (const y of [296, 216]){ up(y0, y); const X = ax(y), z = [[-hd, 0], [-hd - 7, -30], [-hd - 1, -17], [-3, -34], [3, -17], [hd + 1, -33], [hd + 3, -16], [hd + 8, -29], [hd, 0], [-hd, 0]]",
   "for (const y of [300, 236]){ up(y0, y); const X = ax(y), z = [[-hd, 0], [-hd - 10, -34], [-hd, -20], [-hd + 3, -40], [0, -21], [hd - 3, -40], [hd, -20], [hd + 10, -34], [hd, 0], [-hd, 0]]"),
  (".map(([p, q]) => [hx0 + p, TP + q]), hwd = (y) => { const u = clamp((TP - y) / 106); return 25 *",".map(([p, q]) => [hx0 + p * HS, TP + q * HS]), hwd = (y) => { const u = clamp((TP - y) / 106 / HS); return 25 * HS *"),
  ("go(...HD, [hx0 - 20, TP - 4]); for (let i = 0; i < 7; i++){ const y = TP - 12 - i * 13,","go(...HD, [hx0 - 20 * HS, TP - 4 * HS]); wd = 3; for (let i = 0; i < 6; i++){ const y = TP - 18 - i * 19,"),
  ("y - (k % 2 ? 7 : 0)]); } mk('atama');","y - (k % 2 ? 10 : 0)]); } mk('atama');"),
  ("li([hx0 + 14, TP - 98]); go([hx0 + 23, TP - 66], [hx0 + 25, TP - 30], [hx0 + 20, TP - 4]);","li([hx0 + 16, TP - 124]); go([hx0 + 29, TP - 88], [hx0 + 32, TP - 40], [hx0 + 26, TP - 5]); wd = LW;"),
  ])
