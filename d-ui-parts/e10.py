from ed2 import ed
ed('40-hill.js',[
("tgt:[0, .55, .12], shift","tgt:[0, .1, .12], shift"),("S.w < 300 ? 22.4 : 20.2","S.w < 300 ? 24.6 : 20.4"),
("%。${st.len > nearLen ? `近い道より${st.len - nearLen}m長い。` : 'いちばん近い道です。'}` :","%。` :"),
("html(msg, lines(a, b)); const more","const c2 = !s ? '' : st.len > nearLen ? `近い道より${st.len - nearLen}m長い。` : 'いちばん近い道です。'; html(msg, lines(a, b, c2)); const more"),
("分。` : ''}${a}${b}`; };","分。` : ''}${a}${b}${c2}`; };"),
("abs(p[0] - a) < w + 24 && b","abs(p[0] - a) < w + p[3] && b"),("a = min(...hitL.map(p => p[0])) - w - 24;","a = min(...hitL.map(p => p[0] - p[3])) - w;"),("L.push([a, b, 26]); };","L.push([a, b, 26, w]); };"),
("nearP.length * .47","nearP.length * .3"),
])
ed('40-hill.css',[(" .mx-d-ui-hill .t3{"," .mx-d-ui-hill .tag.t3{")])
