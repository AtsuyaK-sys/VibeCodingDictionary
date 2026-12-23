class F:
    def __init__(s,f): s.f=f; s.t=open(f,encoding='utf-8').read()
    def r(s,a,b,n=1):
        assert s.t.count(a)==n,(s.f,s.t.count(a),a[:90]); s.t=s.t.replace(a,b); return s
    def cut(s,a,b,new):
        i=s.t.index(a); j=s.t.index(b,i); s.t=s.t[:i]+new+s.t[j:]; return s
    def w(s): open(s.f,'w',encoding='utf-8').write(s.t)
# ---- ブラウン管
x=F('30.js')
x.r("Math.exp(-dt / .09)","Math.exp(-dt / .2)",2); x.r("'#7fb4ff', Math.min(1, pow * 1.6), [[13, .1], [6, .3], [2.6, 1]]","'#4f8dff', Math.min(1, pow * 2.2), [[17, .12], [8, .34], [3.6, 1]]"); x.r("pow, [[9, .05], [4.6, .16], [2.2, .75]]","pow * (f > 3 ? .7 : 1), [[9, .05], [4.6, .16], [2.2, .75]]")
x.r("青は0.09秒、","青は0.2秒、"); x.w()
# ---- レーダー
x=F('80.js')
x.r("-.97, 21, .2, 1]","-.97, 14, .145, 1]")
for a,b in [(".98, 27, .3,",".98, 17, .3,"),("-.92, 33, .42,","-.92, 20, .42,"),("-.15, 30, .3,","-.15, 19, .3,"),("-.1, 25, .45,","-.1, 16, .45,"),(".2, 31, .55,",".2, 19, .55,")]: x.r(a,b)
x.r("rr() < .3 *","rr() < .13 *"); x.r("s.k * 1.5 *","s.k * 1.9 *")
x.r("for (const s of now){ if (s.k < .05) continue; const da","for (let j = 0; j < now.length; j++){ const s = now[j]; if (s.k < .05) continue; const da")
x.r("      const lo = mod(a0, TAU), sp = sw - a0;","      const lo = mod(a0, TAU), sp = sw - a0; now.forEach((s, i) => { if (mod(s.a - lo, TAU) <= sp) ships[i].e = s.k > .3 ? pos(ships[i], tm) : null; });      // 線が通った時の場所")
x.r("hid = lit(x, y) < .3; g.strokeStyle = paper; boat","hid = lit(x, y) < .3; g.strokeStyle = paper; if (s.e && Math.hypot(s.e[0] - x, s.e[1] - y) < .7){ g.setLineDash([2, 4]); g.beginPath(); g.moveTo(cx + s.e[0] * R, cy + s.e[1] * R); g.lineTo(cx + x * R, cy + y * R); g.stroke(); g.setLineDash([]); } boat")
x.r("nar ? '小さい点ほど、古い姿' : '画面に写った姿（小さいほど古い）'","nar ? '写った姿（少し前の場所）' : '写った姿。少し前の場所'")
x.r("橙の点は前に線が通った時の場所なので、輪郭から少しおくれる。","橙の点は前に線が通った時の場所なので、輪郭からおくれる。その間を細い点線で結び、進んだ分を見せる。"); x.w()
