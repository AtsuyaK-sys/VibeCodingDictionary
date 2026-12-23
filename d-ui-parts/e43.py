import re
from ed2 import ed
s=open('10-sofa.js',encoding='utf8').read()
i=s.index("if (st.rise && rk > .995 && CEIL - L > .04){"); e="/* 天井までの残り */"; j=s.index(e)+len(e)
s=s[:i]+"if (st.rise && rk > .995 && CEIL - L > .04){ const a = P2(rx - .03, L, -w - .03), b = P2(rx - .03, CEIL, -w - .03); v += `<path class=\"dm\" d=\"M${a}L${b}m-6 0h12M${a}m-6 0h12\"/><text class=\"e\" x=\"${(+b[0] - 10).toFixed(1)}\" y=\"${((+a[1] + +b[1]) / 2 + 5).toFixed(1)}\">残り ${cm(CEIL - L)}cm</text>`; }   /* 天井までの残り。柱にそって、ソファの上のはしの高さから測る */"+s[j:]
open('10-sofa.js','w',encoding='utf8',newline='\n').write(s)
ed('10-sofa.js',[
("rod.position.set(rx, 0, -w); const c = P2(rx + 1.62, CEIL, -w);","rod.position.set(rx, 0, -w); const lk = lid.scale.x = st.up && !st.rise ? max(1, (x + L / 2 * cos(st.phi) + .3 - rx) / 1.57) : 1, c = P2(rx + 1.57 * lk + .05, CEIL, -w);"),
])
ed('10-sofa.css',[(".mx-d-ui-sofa .ov .r{ text-anchor:start; }",".mx-d-ui-sofa .ov .r{ text-anchor:start; } .mx-d-ui-sofa .ov .e{ text-anchor:end; }")])
ed('85-scale.js',[("[cos(i * PI / 3 + .3) * .62, sin(i * PI / 3 + .3) * .62]","[cos(i * PI / 3) * .625, sin(i * PI / 3) * .625]"),("SL = [3, 2], GR = [0, 1, 2, 3, 4, 5, 6].filter(s => !SL.includes(s));   // 銀（本体）は左の2山、金（インク）は残りの5山","SL = [3, 4], GR = [2, 1, 0, 6, 5];   // 銀（本体）は左の2山、金（インク）は右と奥の5山。手前から積む")])
ed('shots.sh',[("touch();K('n',2);;","touch();K('n',2);\\$\\$('[type=radio]')[2].click();;")])
