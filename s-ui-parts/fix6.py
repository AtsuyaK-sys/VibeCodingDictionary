p='60-pleat.js'; s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
r("small = W < 600, g = canvas(cv, W, H), inp","small = W < 600, main = canvas(cv, W, H), inp")
r("  const quad = (a, b, c, d)","  let g = main;\n  const quad = (a, b, c, d)")
# 平らな紙と墨の線は、描く前に作っておく
i=s.index("    const flat = "); j=s.index("    let u = 0; const stack = [];")
fns=s[i:j]; s=s[:i]+s[j:]
a=s.index("const s = TALK[i]; if (s){"); b=s.index("u += w; }",a)
old=s[a:b]; body=old[len("const s = TALK[i]; if (s){ const w = (s[1] - s[0]) * PX;"):]
s=s[:a]+"const s = TALK[i]; if (s){ const w = (s[1] - s[0]) * PX, [mx, my] = Q(u, 0, 0); g.drawImage(segs[i].c, mx + segs[i].x, my + segs[i].y, segs[i].w, segs[i].h); "+s[b:]
mk=fns.replace("\n    ","\n  ").replace("    const flat","  const flat",1).rstrip()+"""
  const mkSegs = () => TALK.map((s) => { const u = 0, w = (s[1] - s[0]) * PX, C = [Q(0, 0, 0), Q(w, 0, 0), Q(w, D, 0), Q(0, D, 0)], O = Q(0, 0, 0), lo = [0, 1].map(k => Math.min(...C.map(c => c[k])) - 3), hi = [0, 1].map(k => Math.max(...C.map(c => c[k])) + 3), sw = hi[0] - lo[0], sh = hi[1] - lo[1];
    return { x:lo[0] - O[0], y:lo[1] - O[1], w:Math.ceil(sw * DPR()) / DPR(), h:Math.ceil(sh * DPR()) / DPR(), c:layer(sw, sh, (q) => { g = q; g.translate(-lo[0], -lo[1]); """+body.strip()+""" g = main; }) }; });
  let segs = mkSegs(); S.refont = () => { segs = mkSegs(); };
"""
k=s.index("  S.draw = () => {"); s=s[:k]+mk+s[k:]
open(p,'w',encoding='utf8').write(s)
