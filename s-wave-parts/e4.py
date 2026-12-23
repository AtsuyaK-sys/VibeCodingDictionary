from ed import ed
ed('85-gap.js',[
("幅7.4 × 奥3.6（スマホは縦長 5 × 3）。波の長さは0.42、1秒に1進む","横7.2 × 奥4.9（スマホは横3 × 奥5）。波の長さは0.49（スマホ0.42）、1秒に1進む"),
("'0.036 のます","'0.042 のます"),("幅0.12の石が30個（スマホ26個）","幅0.14の石が52個（スマホ0.12の石が26個）"),
("15秒で1周。波の長さの 4.0倍（スマホ3.4倍）→ 1.6秒で 0.6倍 → 約8秒そのまま → はじめへ","21秒で1周。波の長さの 4.0倍（スマホ3.4倍）→ 1.6秒で 0.6倍 → 8秒そのまま → 1.6秒で元へ → 約10秒そのまま（まっすぐな帯が、板のはしまで届くのを待つ）"),
("右手前の低い所から1つ。壁","左手前の低い所から1つ。壁"),
("板（幅7.4、奥3.6、厚さ0.42）","板（横7.2、奥4.9、厚さ0.42）"),("背景に置く。つや","背景に置き、手前の高い所から見下ろす。つや"),
("波は左から右へ、長さ0.42、1秒に1","波は奥から手前へ、長さ0.49、1秒に1"),("0.036のますで","0.042のますで"),
("・左から3割の所に、幅0.12の青い石 #2a3fb0 を30個並べて","・奥から4分の1の所に、幅0.14の青い石 #2a3fb0 を横に52個並べて"),
("時間（15秒で1周）","時間（21秒で1周）"),("0.7秒から、","2秒から、"),("右手前の低い所から1つだけ","左手前の低い所から1つだけ"),
("内側から順に沈んで元に戻る。","内側から順に沈んで元に戻る。広い状態は10秒ほど続け、まっすぐな帯が前の半円を押し出して、板のはしまで届くのを見せる。"),
("壁のうしろのわきまで波が届いたかを計算して変える","波がどこまで届いたかを計算して変える。弧が残っている間は「まっすぐ抜ける」と書かない"),
])
ed('20-kelvin.js',[
("rt(vec2(-.76, .65), uRot)","rt(uSun, uRot)"),("wake(p, uB2, .4) + wake(p, uB3, .4)","wake(p, uB2, .4) * uA2 + wake(p, uB3, .4) * uA3"),
("uTS:1, uB1","uTS:1, uSun:[-.97, .24], uA2:1, uA3:1, uB1"),
("U.uTS.value = 1;","U.uTS.value = 1; if (nar) U.uSun.value.set(-.24, -.97);"),
("U.uLine.value = damp","[U.uA2, U.uA3].forEach((a, i) => { a.value = 1 - .92 * sm(half * .7, half * 1.5, near[i]); }); U.uLine.value = damp"),
("'左上から。日に","'船のうしろから低くさす。日に"),("水の色は、左上からの低い日ざしで決める。","水の色は、船のうしろからの低い日ざしで決める（くさびの両方の腕に、同じように明暗が付く）。"),
("抜けた後も波は残り、舟の波と重なって網目になる。","2つの波が重なった所は網目になる。白い船が抜けたら、その波は早めに弱め、木の舟のくさびだけを見せる。"),
])
ed('50-packet.js',[("if (e > .1 && x > 20","if (e > .22 && x > 20"),("g.fillStyle = '#b5311d'; g.beginPath(); g.moveTo(best.x, y + 5);","g.globalAlpha = sm(.22, .5, best.e); g.fillStyle = '#b5311d'; g.beginPath(); g.moveTo(best.x, y + 5);"),("g.lineTo(best.x + 7, y - 7); g.fill();","g.lineTo(best.x + 7, y - 7); g.fill(); g.globalAlpha = 1;")])
ed('60-shock.js',[
("float r = length(q), w = 2.6 + c.z * .006,","float r = length(q), ft = 1. + 1.7 * uWall * smoothstep(.6, .97, q.x / r), w = 2.6 + c.z * .006,"),
("* k * (q.y / r + .16 * q.x / r);","* k * ft * (q.y / r + .16 * q.x / r);"),
("uDist:0,","uDist:0, uWall:0,"),("U.uDist.value = -dist;","U.uDist.value = -dist; U.uWall.value = damp(U.uWall.value, fast ? 0 : Math.exp(-(((M - 1) / .09) ** 2)), 4, dt);"),
("[2.4, 1], [3.3, 1.02], [5.4, 1.5]","[2.2, 1], [3.8, 1], [5.6, 1.5]"),
("`・片側の角度","`${nar ? '<br>' : '・'}片側の角度"),
("2.4秒で1倍 → 7.6秒","2.2秒で1倍（1.6秒止める）→ 7.6秒"),("2.4秒で1倍（前の輪が鼻先で1枚の濃い壁に重なる）","2.2秒で1倍。そのまま1.6秒止めて、前の輪が鼻先で1枚の濃い壁に重なるのを見せる（壁の所だけ明暗を約2.7倍に強める）"),
("輪のふち（はば約3px）の外と内で明暗を付け、上半分と下半分で明暗を入れかえる","輪のふち（はば約3px）の外と内で明暗を付け、上半分と下半分で明暗を入れかえる。1倍の時だけ、前の壁を約2.7倍に強める"),
])
ed('70-soap.js',[
("uniform vec3 uHole;`","uniform vec3 uHole; uniform vec4 uPp;`"),
("smoothstep(5., 0., hd) * .8); } }","smoothstep(10., 1., hd) * .92); } }\n      // 割れたふちに集まった液が、しずくになって飛ぶ\n      if (uPp.x > 0.) for (int i = 0; i < 26; i++){ float f = float(i), t0 = .03 + .24 * h1(vec2(f, 3.)), t = uPp.x - t0; if (t < 0.) continue; float a = f * 2.4, R = uPp.y * pow(t0 / .34, 1.1); vec2 q = uHole.xy + vec2(cos(a), sin(a)) * (R + 260. * t) + vec2(0., 520. * t * t); vec2 b = abs(q - uF.xy - uF.zw * .5) - uF.zw * .5; if (max(b.x, b.y) > 0.) continue; float r = 1.2 + 2. * h1(vec2(f, 9.)); c = mix(c, vec3(.86, .92, .97), smoothstep(r + .8, r - .8, length(p - q)) * smoothstep(.75, .3, t)); }"),
("U.uHole = { value:new T.Vector3(0, 0, 0) };","U.uHole = { value:new T.Vector3(0, 0, 0) }; U.uPp = { value:new T.Vector4(0, Math.max(w, h) * 1.25, 0, 0) };"),
("WAIT = .35","WAIT = .08"),("const pop = s - LIFE, dr = s - LIFE - POP - WAIT;","const pop = s - LIFE, dr = s - LIFE - POP - WAIT; U.uPp.value.x = pop > 0 && pop < 1.1 ? pop : 0;"),
("'厚い所は沈み、薄い所は昇る'","'厚い所は沈み、薄い所は昇る<small>膜をなぞると、色が混ざる</small>'"),("厚さは色の帯の 10分の1ほど","色の帯より、ずっと薄い膜"),
("0.34秒で穴が広がる。0.35秒おいて、棒が","0.34秒で穴が広がり、ふちの液がしずくになって飛ぶ。すぐに棒が"),("約16.2秒","約16秒"),("0.34秒で全体が割れる。0.35秒おいて、","0.34秒で全体が割れる。穴のふちは太く明るくし、しずくを26個ほど飛ばす。すぐに、"),
])
ed('80-dead.js',[
("(e > 0 ? .82 * Math.tanh(e / .82) : 1.7 * Math.tanh(e / 1.7)) * l","(e > 0 ? .62 * Math.tanh(e * .8 / .62) : 1.4 * Math.tanh(e * .8 / 1.4)) * l"),("big < 1.1","big < .88"),
("let X = 0, U = U0, T0 = 0;","let X = 0, U = U0, T0 = 0, tip = 0;"),("const u = spd(T0); U = u;","const u = spd(T0); tip = damp(tip, clamp((U - u) / dt * .03, -.045, .05), 3, dt); U = u;"),
("g.translate(SX, y); g.scale(q, q);","g.translate(SX, y); g.scale(q, q); g.rotate(tip);"),
("g.fillStyle = '#e4efe9'; g.fillText('重い塩水'","const bx = scene(Math.floor(X / DC) * DC + B0); for (const x of [bx, bx + DC * PX]) if (x > 60 && x < w + 90){ g.fillStyle = '#f3efdd'; g.textAlign = 'right'; g.fillText('ここから真水', x + 4, SY + 24); g.beginPath(); g.moveTo(x + 9, SY + 14); g.lineTo(x + 17, SY + 19); g.lineTo(x + 9, SY + 24); g.fill(); g.textAlign = 'left'; } g.fillStyle = '#e4efe9'; g.fillText('重い塩水'"),
("・速さは、煙と氷で見せる。","・急に遅くなる時は、船がわずかに前へ傾く。速さは、煙と氷でも見せる。"),
("高さは真水の厚さと同じくらい。","高さは真水の厚さと同じくらい（山は水面まで届かせない）。真水の始まる所には「ここから真水」と書く。"),
])
