from ed2 import ed
# ---- 丘
ed('40-hill.js',[
('<b class="tag t0">駅</b>','<svg class="ov" aria-hidden="true"><path/></svg><b class="tag t0">駅</b>'),
("lg = $(S.box, '.lg');","lg = $(S.box, '.lg'), ovp = $(S.box, '.ov path');"),
("if (abs(g) > lim) bad.fill(1, i, i + 21); });","if (abs(g) > lim) bad.fill(1, i, i + 21); }); e.bad = bad;"),
("navy = R.add(tube(T, nearP.filter((p, i) => i % 9 === 0 && (!i || hypot(p[0] - nearP[i - 1][0], p[1] - nearP[i - 1][1]) > .001)).map(([x, z]) => [x, over(hillH(x, z)) + .05, z]), .048, 220, 8), skin(S, { color:'#1d4f9c', roughness:.6 }));",
"""navy = R.add(new T.BufferGeometry(), skin(S, { color:'#1d4f9c', roughness:.6 }));
  // 紺の糸は、上限より急な区間（しまの所）で切る。行ける道が1本も無い時は、残りも点線にして「通れない」と見せる
  const lay = (dash) => { const bad = near.flatMap(([i, fw]) => { const b = Array.from(E[i].bad); return fw ? b : b.reverse(); }), n = nearP.length, on = (i) => !bad[i] && (!dash || i % 20 < 11), at = (i) => { const [x, z] = nearP[i]; return [x, over(hillH(x, z)) + .05, z]; }, G = []; for (let i = 0; i < n; i++) if (on(i)){ let j = i; while (j + 1 < n && on(j + 1)) j++; if (j - i > 5){ const p = [], s = dash ? 5 : 9; for (let k = i; k < j - 2; k += s) if (k === i || hypot(nearP[k][0] - nearP[k - 1][0], nearP[k][1] - nearP[k - 1][1]) > .001) p.push(at(k)); p.push(at(j)); G.push([tube(T, p, .048, max(4, round((j - i) / 2.2)), 8), null]); for (const q of [at(i), at(j)]) G.push([new T.SphereGeometry(.048, 8, 6), mtx(T, ...q)]); } i = j; } const g = navy.geometry; navy.geometry = merge(T, G); g.dispose(); };"""),
("if (st.lim !== lim){ st.lim = lim; burn(lim); }","if (st.lim !== lim){ st.lim = lim; burn(lim); lay(!r); }"),
("text(tags[3], S.small ? `近い道 ${nearLen}m` : `いちばん近い道 ${nearLen}m`);","text(tags[3], s ? `${S.small ? '' : 'いちばん'}近い道 ${nearLen}m` : S.small ? '近い道も通れない' : `近い道 ${nearLen}mも通れない`);"),
("L.push([a, b, 26, w]); };","L.push([a, b, 26, w]); return [a, b]; };"),
("{ const p = st.P[st.at]; pos(tags[2], p[0], pin(...p) + .18, p[1], sm(.85, 1, st.show)); } };",
 "{ const p = st.P[st.at], o = sm(.85, 1, st.show), [a, b] = pos(tags[2], p[0], pin(...p) + .18, p[1], o), [x, y] = R.at(p[0], pin(...p) + .06, p[1]); ovp.setAttribute('d', `M${a.toFixed(1)} ${(b - 2).toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0`); ovp.style.opacity = o; } };   /* 札から、その坂の場所まで線を引く */"),
("を、紺の糸で残す'","を、紺の糸で残す。しまの所では切り、行ける道が無い時は点線にする'"),
("札で残し、「近い道より","札で残し（上限より急な所では糸を切り、行ける道が無い時は残りも点線にして「通れない」と書く）、「近い道より"),
])
ed('40-hill.css',[(".mx-d-ui-hill .lg{",".mx-d-ui-hill .ov{ position:absolute; left:0; top:0; width:100%; height:100%; pointer-events:none; overflow:visible; } .mx-d-ui-hill .ov path{ fill:#b01c14; stroke:#b01c14; stroke-width:2.5; }\n.mx-d-ui-hill .lg{")])
# ---- ソファ
ed('10-sofa.js',[
("const rod = R.add(merge(T, [[new T.BoxGeometry(.016, CEIL - H, .016), mtx(T, -.03, (CEIL + H) / 2, -.03)], [new T.BoxGeometry(1.6, .016, .016), mtx(T, .77, CEIL, -.03)], [new T.BoxGeometry(.016, .016, 1), mtx(T, -.03, CEIL, .47)], [new T.BoxGeometry(1.6, .016, .016), mtx(T, .77, CEIL, .97)], [new T.BoxGeometry(.016, .016, 1), mtx(T, 1.57, CEIL, .47)]]), cut, null, false), sheet =",
 "const rod = R.group(), lid = R.group(rod); R.add(new T.BoxGeometry(.016, CEIL - H, .016), cut, rod, false).position.set(-.03, (CEIL + H) / 2, -.03);   // lid＝天井の板。奥行きは、下のソファに重ならない分だけにする\n  R.add(merge(T, [[new T.BoxGeometry(1.6, .016, .016), mtx(T, .77, CEIL, 0)], [new T.BoxGeometry(.016, .016, 1), mtx(T, -.03, CEIL, .5)], [new T.BoxGeometry(1.6, .016, .016), mtx(T, .77, CEIL, 1)], [new T.BoxGeometry(.016, .016, 1), mtx(T, 1.57, CEIL, .5)]]), cut, lid, false); const sheet ="),
("side:T.DoubleSide }), rod, false); sheet.rotation.x","side:T.DoubleSide }), lid, false); sheet.rotation.x"),
("sheet.position.set(.77, CEIL, .47);","sheet.position.set(.77, CEIL, .5);"),
("R.tgt.y = y0 + .5 * rk + .45 * e;","const zf = st.up && !st.rise ? .97 : clamp((CEIL - L) * 1.04 - .08, .02, .6), zb = min(-.03, zf - .46); lid.position.z = zb; lid.scale.z = zf - zb; R.tgt.y = y0 + .5 * rk + .45 * e + .5 * (-.03 - zb) * rk;"),
("if (st.up && !st.rise && abs(st.phi) > .5){","if (st.rise && rk > .995 && CEIL - L > .04){ const X = o.enter ? clamp(x, rx + .1, rx + 1.45) : x, Z = -w + .05, a = P2(X, L, Z), b = P2(X, CEIL, Z), y = (+a[1] + +b[1]) / 2; if (abs(z + w) < 1.2 && x < rx + 1.6) v += `<path class=\"dm\" d=\"M${a}L${b}m-5 0h10M${a}m-5 0h10\"/><text class=\"r\" x=\"${(+b[0] + 9).toFixed(1)}\" y=\"${(y + 4).toFixed(1)}\">残り ${cm(CEIL - L)}cm</text>`; }   /* 天井までの残り */ if (st.up && !st.rise && abs(st.phi) > .5){"),
("{ const e = (gl + 56) / 2, m = (x - wx) * uz - (z - wz) * ux, k = abs(m) > .06 && gap > .012 ? 18 * Math.sign(m) : ux > 0 ? 18 : -18; ls.setAttribute('x', clamp(ux * e + uz * k, -33, 33).toFixed(1)); ls.setAttribute('y', (uz * e - ux * k + 4).toFixed(1)); }",
 """if (on){ // 「ソファ」の字の場所：円からはみ出さず、矢印と壁に重ならず、なるべくソファの上。前の場所の近くを選んで、ちらつかせない
      const bw = S.small ? 22 : 19, bh = 8, q = st.lab; let best = -1e9, B = [-30, -30]; for (let X = -36; X <= 36; X += 3) for (let Y = -48; Y <= 48; Y += 3){ if (hypot(abs(X) + bw, abs(Y) + bh) > 58 || (X + bw > -2 && Y + bh > -2)) continue; let near = 99, inn = 0; for (let i = 0; i <= 8; i++){ const a = ux * gl * i / 8, b = uz * gl * i / 8; near = min(near, hypot(max(0, abs(a - X) - bw), max(0, abs(b - Y) - bh))); } for (const [i, j] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]){ const a = (X + i * bw * .8) / K - x, b = (Y + j * bh) / K - z; if (abs(a * c - b * s) < ha && abs(a * s + b * c) < hb) inn++; } const v = min(near, 9) * 4 + inn * 7 - (q ? hypot(X - q[0], Y - q[1]) * .12 : hypot(X, Y) * .05); if (v > best){ best = v; B = [X, Y]; } } st.lab = B; ls.setAttribute('x', B[0]); ls.setAttribute('y', B[1] + 5); } else st.lab = null;"""),
("半分すけた白い板を置く'","半分すけた白い板を置く。立てたソファに重ならない奥行きにし、上のはしから天井までの残りを寸法線で書く'"),
("天井は、半分すけた白い板で見せ、","天井は、半分すけた白い板で見せ、ソファに重ならない奥行きにして、残りの高さを寸法線で書きます。起こせない時は、"),
])
ed('10-sofa.css',[(".mx-d-ui-sofa .ov .ld{ stroke-width:1.2; }",".mx-d-ui-sofa .ov .ld{ stroke-width:1.2; } .mx-d-ui-sofa .ov .dm{ stroke-width:2.4; }")])
# ---- ケーキ
ed('60-cake.js',[
("[.25, .3], [.2, .4], [.05, .45], [.045, .6], [-.045, .6], [-.05, .45], [-.2, .4], [-.25, .3]","[.25, .3], [.2, .42], [-.2, .42], [-.25, .3]"),
("{ const f = shape(T, [[-.03, -.6]","const blade = R.group(serv); { const f = shape(T, [[-.03, -.6]"),
("m = R.add(plate(T, f, .018, .005), steel, serv); m.rotation.x = PI / 2; R.add(tube(T, [[0, -.01, .55],","m = R.add(plate(T, f, .018, .005), steel, blade); m.rotation.x = PI / 2; R.add(tube(T, [[0, -.01, .38], [0, -.01, .55],"),
("st.br = min(rad * .7, rad - .16); dress(I1, rad, a, 1);","st.br = min(rad * .7, rad - .16); const bk = clamp(2 * st.br * sin(min(a, PI) / 2) / .36, .62, 1), big = clamp((a - 1.3) / 1.8); st.big = big; blade.scale.set(clamp(1.44 * rad * 2 * sin(min(a, PI) / 2), 1, 2.6), 1, 1 + .45 * big); dress(I1, rad, a, bk);   // bk＝いちごの大きさ（切れが細い時は小さく）、big＝大きい1切れほど1へ\n    "),
("SH + HC + .07, z + cos(f) * st.br, .25, f + .4 + i * 1.7, 0))","SH + HC + .07 * bk, z + cos(f) * st.br, .25, f + .4 + i * 1.7, 0, bk))"),
("SH + HC - .01, z + cos(f) * st.br, 0, f, 0))","SH + HC - .01, z + cos(f) * st.br, 0, f, 0, bk))"),
("dress(I2, rad, p, clamp(p / a));","dress(I2, rad, p, bk * clamp(p / a));"),
("lift = SH + .5 * sm(.1, .36, u)","lift = SH + lerp(.5, .13, st.big) * sm(.1, .36, u)"),
("'銀の刃（幅5cm）が、1切れのふちから4cmほど出る'","'銀の刃（幅5cm）が、1切れのふちから4cmほど出る。大きい1切れでは、刃を13cmまで広げ、低く運ぶ'"),
("['いちご', '1切れに1つ。人数と同じ数'","['いちご', '1切れに1つ。人数と同じ数。切れが細い時は小さくして、切れ目を見せる'"),
("（刃がふちから4cmほど出る）","（刃がふちから4cmほど出る。2〜3人分の大きい1切れでは、刃を広げて低く運ぶ）"),
])
# ---- 棚
ed('70-water.js',[("'棚の耐荷重も確かめます。'","'棚の耐荷重も確かめてください。'"),("「棚の耐荷重も確かめます。」","「棚の耐荷重も確かめてください。」"),("'次の分を買い足します。'","'次の分を買い足してください。'")])
# ---- 劇場
ed('20-seat.js',[('<i class="stg" aria-hidden="true">舞台</i>','<i class="stg" aria-hidden="true">舞台</i><div class="row no" aria-hidden="true"><b></b>${Array.from({ length:8 }, (_, c) => `<i${c === 4 ? \' class="ai"\' : \'\'}>${c + 1}</i>`).join(\'\')}</div>')])
ed('20-seat.css',[(".mx-d-ui-seat .leg{",".mx-d-ui-seat .no{ height:13px; } .mx-d-ui-seat .no i{ font:700 12px/13px var(--fs); text-align:center; }\n.mx-d-ui-seat .leg{"),("height:836px;","height:849px;"),("height:884px;","height:897px;")])
# ---- レバー
ed('80-guard.js',[
('<b class="lb l2">取り消しは<br>下のボタン</b>','<b class="lb l2"></b>'),('<b class="lb io">切</b>`','<b class="lb io">切</b><b class="lb l5">送信の状態</b>`'),
("5つの灯り（1つ＝1秒）と、取り消しの押しボタン","5つの灯り（1つ＝1秒）と、送信の状態を出す平らな表示灯（押す物に見えないよう、板とほぼ同じ高さにする）"),
("let last = '', press = 0;","let last = '';"),
("act(() => { if (G.cancel()) press = .16; })","act(() => G.cancel())"),
("press = max(0, press - dt); ",""),(" || press > 0; for ("," ; for ("),(", [spB, press > 0 ? 1 : 0]]",  "]"),
("cap.position.y = .1 - spB.x * .2; ","sgC.value.set(...{ count:[1.5, .62, .05], sent:[.12, 1.15, .32] }[G.m] || [.012, .013, .015]); lb[2].dataset.s = G.m; text(lb[2], { count:'送信待ち', sent:'送信ずみ' }[G.m] || '未送信'); "),
("pt(lb[2], NX, 1.3);","{ const [a, b] = R.at(NX, .2, -.1); lb[2].style.transform = `translate(${a.toFixed(1)}px, ${b.toFixed(1)}px) translate(-50%, -50%)`; } pt(lb[5], NX, .75);"),
("press = 0; sync(); };","sync(); };"),
("右に白い押しボタンがあります。","右に「未送信／送信待ち／送信ずみ」の平らな表示灯があります（待ちはだいだい、送った後は緑）。"),
("['レバー', 'ふたが","['表示灯', '未送信は消灯、送信待ちはだいだい #ffb02e、送信ずみは緑。板とほぼ同じ高さの四角にして、押すボタンに見せない'], ['レバー', 'ふたが"),
])
import re
s=open('80-guard.js',encoding='utf8').read(); i=s.index("  const btn = R.group();"); j=s.index("\n",i)
s=s[:i]+"  const sgC = { value:new T.Vector3() }, SW = nar ? 2.7 : 2.1, SD = nar ? 1.05 : .8; { const a = R.add(rbox(S, SW + .24, .16, SD + .24, .05), black); a.position.set(NX, .08, -.1); const b = R.add(rbox(S, SW, .06, SD, .025), skin(S, { color:'#1c1e21', roughness:.3 }, { uniforms:{ sgC }, glow:'totalEmissiveRadiance += sgC;' })); b.position.set(NX, .17, -.1); }"+s[j:]
s=s.replace(", spB = new Spring(0, 7, .8)","").replace(" = spB.x = spB.v = 0"," = 0"); open('80-guard.js','w',encoding='utf8',newline='\n').write(s)
ed('80-guard.css',[(".mx-d-ui-guard .io{",".mx-d-ui-guard .l2{ color:#f1f2f3; } .mx-d-ui-guard .l2:is([data-s=count], [data-s=sent]){ color:#0c1410; } .mx-d-ui-guard .io{")])
# ---- 天びん
ed('85-scale.js',[
("  const pile = (i, ink) =>","  const SL = [3, 2], GR = [0, 1, 2, 3, 4, 5, 6].filter(s => !SL.includes(s));   // 銀（本体）は左の2山、金（インク）は残りの5山\n  const pile = (i, ink) =>"),
("let k = 0; const put = (m, yen0) => { let c = 0;","let k = 0; const put = (m, yen0, sp) => { let c = 0;"),
("s = k % 7, [x, z] = spots[s]","s = sp[c % sp.length], [x, z] = spots[s]"),
("put(many[i][0], PRN[i].body); put(many[i][1], ink);","put(many[i][0], PRN[i].body, SL); put(many[i][1], ink, GR);"),
])
