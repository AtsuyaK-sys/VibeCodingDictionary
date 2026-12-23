import re
p='10-thunder.js'; s=open(p,encoding='utf8').read()
i=s.index("  function map(c){"); j=s.index("\n  }\n",i)+5
m=s[i:j].replace("function map(c){","function draw0(c, g){")
s=s[:i]+m+"""  // 大きさが変わらない間は、描いておいた地図を置くだけにする
  const pic = new Map(); let lastK = 0; function map(c){ const q = pic.get(c); if (q && q.k === st.k) return g.drawImage(q.c, 0, 0, W, MH); if (st.k !== lastK) return draw0(c, g); const n = { k:st.k, c:layer(W, MH, (b) => { b.fillStyle = c.bg; b.fillRect(0, 0, W, MH); draw0(c, b); }) }; pic.set(c, n); g.drawImage(n.c, 0, 0, W, MH); }
"""+s[j:]
a="g.fill(b); g.restore(); }\n    g.restore(); };"; assert a in s
s=s.replace(a,"g.fill(b); g.restore(); }\n    g.restore(); lastK = st.k; };")
a="  say(); S.reset = () => { Object.assign(st, { mode:'idle'"; assert a in s
s=s.replace(a,"  S.refont = () => pic.clear();\n"+a,1)
open(p,'w',encoding='utf8').write(s)
