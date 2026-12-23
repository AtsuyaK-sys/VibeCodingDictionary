from ed2 import ed
s=open('40-hill.js',encoding='utf8').read(); print(s.count('約3倍'),s.count(' S.calc = { route, E };'))
s=s.replace('約3倍','約4倍').replace(' S.calc = { route, E };',''); open('40-hill.js','w',encoding='utf8',newline='\n').write(s)
ed('40-hill.js',[
("LH = .125,","LH = .17,"),
("pos:[3.0, 17.6, 17.0], tgt:[0, .4, .12]","pos:[3.0, 12.6, 20.2], tgt:[0, .55, .12]"),
("nar:{ fov:S.w < 300 ? 20.5 : 19.4, pos:[2.0, 21.5, 14.5], tgt:[.12, .4, .2]","nar:{ fov:S.w < 300 ? 22.4 : 20.2, pos:[2.0, 17, 18.6], tgt:[.05, .5, .2]"),
("key:{ at:[-9, 6.2, 1.5], color:'#ffe3b8', k:4.6","key:{ at:[-9.6, 4.3, 2.6], color:'#ffdfae', k:5.4"),
("<path class=\"ar\"/><path class=\"ln\"/>","<path class=\"gr\" d=\"M0 58.500H292M0 31H292\"/><path class=\"ar\"/><path class=\"ln\"/>"),
("<text class=\"pt\" x=\"0\" y=\"12\">高さの変わり方</text>","<text class=\"pt\" x=\"0\" y=\"12\">高さの変わり方</text><text class=\"gt\" x=\"0\" y=\"54\">10m</text><text class=\"gt\" x=\"0\" y=\"27\">20m</text>"),
("<b class=\"tag t2\"></b>`;","<b class=\"tag t2\"></b><b class=\"tag t3\">いちばん近い道</b>`;"),
("cur = mk(), old = mk(), N = 260, M = 8;","cur = mk(), old = mk(), N = 260, M = 8;\n  // くらべる相手：坂を気にしない時の、いちばん近い道。細い紺の糸で、いつも残しておく\n  const near = route(E, 99, 'S', 'H'), nearLen = near.reduce((a, [i]) => a + E[i].len, 0), nearP = near.flatMap(([i, fw]) => fw ? E[i].p : [...E[i].p].reverse()), navy = R.add(tube(T, nearP.filter((p, i) => i % 9 === 0 && (!i || hypot(p[0] - nearP[i - 1][0], p[1] - nearP[i - 1][1]) > .001)).map(([x, z]) => [x, over(hillH(x, z)) + .03, z]), .03, 220, 8), skin(S, { color:'#1d4f9c', roughness:.6 }));"),
("text(tags[2], s ? `${S.small ? '' : 'いちばん'}急 ${st.hot.toFixed(1)}%` : '');","const more = s ? st.len - nearLen : 0; st.more = !s || more > 0; navy.visible = st.more; text(tags[3], S.small ? `近い道 ${nearLen}m` : `いちばん近い道 ${nearLen}m`); text(tags[2], s ? `${S.small ? '' : 'いちばん'}急 ${st.hot.toFixed(1)}%` : '');"),
("b = s ? `いちばん急な所は${st.hot.toFixed(1)}%。` :","b = s ? `いちばん急な所は${st.hot.toFixed(1)}%。${st.len > nearLen ? `近い道より${st.len - nearLen}m長い。` : 'いちばん近い道です。'}` :"),
("text($(pf, '.p0'), w ? '家' : '駅'); text($(pf, '.p1'), w ? '駅' : '家'); }","text($(pf, '.p0'), w ? '家' : '駅'); text($(pf, '.p1'), `${w ? '駅' : '家'}（${st.len}m先）`); }"),
("e.style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px) translate(-50%, ${L.some(p => abs(p[0] - a) < w + 24 && abs(p[1] - b) < 30) ? '14px' : '-100%'})`; e.style.opacity = o; L.push([a, b]); };","const hitL = L.filter(p => abs(p[0] - a) < w + 24 && b - p[1] < p[2] && p[1] - b < 26); if (hitL.length) a = min(...hitL.map(p => p[0])) - w - 24; e.style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px) translate(-50%, -100%)`; e.style.opacity = o; L.push([a, b, 26]); };"),
("pos(tags[1], hp[0], pin(...hp) + .72, hp[1]);","pos(tags[1], hp[0], pin(...hp) + .72, hp[1]); for (const l of L) l[2] = 58;   // 駅と家は、札の下の建物にもかぶせない\n    if (st.more){ const p = nearP[floor(nearP.length * .47)]; pos(tags[3], p[0], pin(...p) + .1, p[1]); } else tags[3].style.opacity = 0;"),
("['光', '左の低い所から1つ。板の段に長い影を作る']","['くらべる糸', '坂を気にしない時の、いちばん近い道を、細い紺の糸で残す'], ['光', '左の低い所（高さの角度は約23度）から1つ。板の段に長い影を作る']"),
("前の糸は同じ向きにほどける'","前の糸は同じ向きにほどける'"),
("['断面図', '糸と同じ高さの列を、そのまま線にする']","['断面図', '糸と同じ高さの列を、そのまま線にする。10mと20mの線、終わりに長さを書く']"),
])
s=open('40-hill.css',encoding='utf8').read()
s=s.replace(".mx-d-ui-hill .ar{",".mx-d-ui-hill .prof .gt{ font-size:12px; font-weight:500; } .mx-d-ui-hill .gr{ stroke:#7f95a5; stroke-width:1; stroke-dasharray:3 3; } .mx-d-ui-hill .t3{ background:#1d4f9c; } .mx-d-ui-hill .ar{",1).replace(".mx-d-ui-hill .prof text{ font-size:15px; }",".mx-d-ui-hill .prof text{ font-size:15px; } .mx-d-ui-hill .prof .gt{ font-size:14.5px; }").replace("min-height:42px; margin-bottom:10px","min-height:63px; margin-bottom:6px").replace("height:664px","height:704px").replace("height:680px","height:700px").replace("height:224px","height:244px").replace("top:224px","top:244px")
open('40-hill.css','w',encoding='utf8',newline='\n').write(s)
