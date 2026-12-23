from ed2 import ed
ed('20-seat.css',[(".mx-d-ui-seat .leg{ display:flex",".mx-d-ui-seat .no{ height:13px; } .mx-d-ui-seat .no i{ font:700 12px/13px var(--fs); text-align:center; }\n.mx-d-ui-seat .leg{ display:flex"),("height:836px;","height:849px;"),("height:884px;","height:897px;")])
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
ed('80-guard.css',[(".mx-d-ui-guard .io{ width",".mx-d-ui-guard .l2{ color:#f1f2f3; } .mx-d-ui-guard .l2:is([data-s=count], [data-s=sent]){ color:#0c1410; } .mx-d-ui-guard .io{ width")])
# ---- 天びん
ed('85-scale.js',[
("  const pile = (i, ink) =>","  const SL = [3, 2], GR = [0, 1, 2, 3, 4, 5, 6].filter(s => !SL.includes(s));   // 銀（本体）は左の2山、金（インク）は残りの5山\n  const pile = (i, ink) =>"),
("let k = 0; const put = (m, yen0) => { let c = 0;","let k = 0; const put = (m, yen0, sp) => { let c = 0;"),
("s = k % 7, [x, z] = spots[s]","s = sp[c % sp.length], [x, z] = spots[s]"),
("put(many[i][0], PRN[i].body); put(many[i][1], ink);","put(many[i][0], PRN[i].body, SL); put(many[i][1], ink, GR);"),
])
