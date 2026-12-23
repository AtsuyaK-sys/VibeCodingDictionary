p='C:/Myapp/_review/mx/s-ui-parts/10-thunder.js'
s=open(p,encoding='utf8',newline='').read()
def r(a,b):
    global s
    assert s.count(a)==1,a
    s=s.replace(a,b)
r("const rr = q.d * st.k; g.setLineDash([2, 6]);","const rr = q.d * st.k; if (rr <= FAR){ g.setLineDash([2, 6]);")
r("g.stroke(); g.setLineDash([]); tags.push(","g.stroke(); g.setLineDash([]); } tags.push(")
r("const out = rr > Math.hypot((W - X0) / 2, MH / 2) - 14,","const out = rr > FAR,")
r("let used = []; const X0","let used = []; const FAR = Math.hypot(small ? W / 2 : (W - 326) / 2, MH / 2) - 14, X0")
r("for (const [n, x, y, dot] of PL){","if (!small || st.k > K0 * .7) for (const [n, x, y, dot] of PL){")
open(p,'w',encoding='utf8',newline='').write(s)
