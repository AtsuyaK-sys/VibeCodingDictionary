from ed import ed
ed('10-riso.js',[
("朱色の点は水面が高い所、青い点は低い所で、点が大きいほど大きくゆれています。下の帯は、紙の手前の端を横から見た水の高さです。2つの点を離すと、筋が増えて扇が開きます。",
 "朱色の点は、その瞬間に水面が高い所、青い点は低い所。点が大きいほど、高い（低い）所です。下の帯は、紙の手前の端を横から見た水の高さで、赤い玉を2つ浮かべました。筋の上の玉は止まったまま、となりの玉だけが上下します。2つの点を離すと、筋が 4本 → 6本 → 8本 と増えて扇が開きます。"),
("A = 1. / sqrt(1. + a / 60.), B = 1. / sqrt(1. + b / 60.); return (A * cos(K * a - W) + B * cos(K * b - W - uPh)) / (A + B); }",
 "A = 1. / sqrt(1. + a / 160.), B = 1. / sqrt(1. + b / 160.); return (A * cos(K * a - W) + B * cos(K * b - W - uPh)) * .58; }"),
("return abs(cos((K * (a - b) + uPh) * .5)); }",
 "float A = 1. / sqrt(1. + a / 160.), B = 1. / sqrt(1. + b / 160.); return sqrt(max(0., A * A + B * B + 2. * A * B * cos(K * (a - b) + uPh))) * .58; }"),
("float r = length(p - s); c = mix(c, paper, smoothstep(13., 12., r)); c = mix(c, blue, smoothstep(8.5, 7.5, r)); }",
 "float r = length(p - s), k = 8.5 - 2.8 * cos(W + (i == 0 ? 0. : uPh)); c = mix(c, paper, smoothstep(15., 14., r)); c = mix(c, blue, smoothstep(k + .5, k - .5, r)); }"),
("float ed = min(abs(p.y - (mid - e)), abs(p.y - (mid + e))); vec3 ec = mix(red, vec3(.98, .72, .6), fill); c = mix(c, ec, smoothstep(1.5, .6, ed) * step(.5, fract(x / 9.)));",
 """// ゆれる幅を、うすい朱の帯で示す。筋の所では細くくびれる
        float in1 = smoothstep(.8, -.8, abs(p.y - mid) - e); c = mix(c, mix(red, vec3(.98, .72, .6), fill), in1 * .3);
        for (int i = 0; i < 2; i++){ float fx = i == 0 ? uF1 : uF2, r = length(p - vec2(fx, mid - wave(vec2(fx, cut)) * amp)); c = mix(c, paper, smoothstep(9.6, 8.8, r)); c = mix(c, red, smoothstep(7., 6.2, r)); }"""),
("uSep:2, uPh:0,","uSep:2, uPh:0, uF1:0, uF2:0,"),
("let sep = 1.9, ph = 0;","""let sep = 1.9, ph = 0, old = sep; const PLAN = [[0, 1.9], [7, 1.9], [9, 2.7], [16, 2.7], [18, 3.7], [25, 3.7], [27, 1.9]];
        // 手前の端で、道のりの差が波の長さの q 倍になる場所（右側）
        const cutAt = (q) => { const L = U.uL.value, y = h - U.uCut.value - U.uC.value.y, s = sep * L / 2; let a = 0, b = w; for (let i = 0; i < 24; i++){ const x = (a + b) / 2; Math.hypot(x + s, y) - Math.hypot(x - s, y) < q * L ? a = x : b = x; } return w / 2 + a; };"""),
("const auto = 1.9 + 1.45 * (.5 - .5 * Math.cos(t * TAU / 18)); sep","const auto = track(PLAN, mod(t, 27), ease.inOutSine); sep"),
("touched ? st.sep : auto, 5, dt); ph","touched ? st.sep : auto, 9, dt); ph"),
("if (Math.abs(q) < sep) n++; } say(`静かな筋 ${n}本<small>","if (Math.abs(q) < sep) n++; } const v = dt ? (sep - old) / dt : 0; old = sep; let m = Math.ceil(sep + p - .5) - .5 - p, x = cutAt(m); while (m > 1 && x > w - 26){ m--; x = cutAt(m); } U.uF1.value = x; U.uF2.value = cutAt(m - .5);\n          say((Math.abs(v) < .03 ? `静かな筋 ${n}本は、動かない` : v > 0 ? '点を離すと、筋が増える' : '点を近づけると、筋が減る') + `<small>"),
("uPh.value = ph;\n","uPh.value = ph;\n"),
("follow(el, 0, sep, sep","follow(el, 0, sep, sep"),
("遠いほど √ で弱くする'","遠いほど √ で弱くする（距離160px で約0.7倍）'"),
("'18秒かけて、波の長さの 1.9倍 → 3.35倍 → 1.9倍'","'波の長さの 1.9倍 → 2.7倍 → 3.7倍。それぞれ7秒止めて、2秒で次へ移る。1周27秒'"),
("点線は、その場所でゆれる最大の高さ","うすい朱の帯は、その場所でゆれる幅。赤い玉は、筋の上に1つ、となりのよくゆれる所に1つ"),
("を足した値。遠いほど少し弱くする。" if False else "を出して足した値。遠いほど少し弱くする。","を出して足した値。遠いほど 1÷√(1＋距離÷160) で弱くする。"),
("ゆれる最大の高さを点線で重ねる。筋の所では点線が細くくびれ、水面が動かないことが見える。","ゆれる幅をうすい朱の帯で重ねる。帯は、筋の所で細くくびれる。赤い玉を2つ浮かべ、1つは筋の上（止まったまま）、1つはとなりのよくゆれる所（上下する）に置く。\n・波を打つ2つの点は、拍に合わせて大きさが変わる。"),
("・2つの点の間を、18秒かけて波の長さの1.9倍から3.35倍へ広げて戻す。筋が増えて扇が開く。左上に、今の筋の本数を出す。","・2つの点の間は、波の長さの1.9倍で7秒止める → 2秒で2.7倍へ → 7秒止める → 2秒で3.7倍へ → 7秒止める → 2秒で戻す。止めている間に、輪は走るのに筋は動かないことを見せる。筋は4本・6本・8本と増える。左上に、今の筋の本数を出す。"),
("  float a = length(p - left), b = length(p - right);\n  return .5 * (cos(k * a - w * t) + cos(k * b - w * t - delay));","  float a = length(p - left), b = length(p - right);\n  return .58 * (cos(k * a - w * t) / sqrt(1. + a / 160.) + cos(k * b - w * t - delay) / sqrt(1. + b / 160.));"),
])
ed('40-ellipse.js',[
("DMP = Math.pow(.9, 1 / 60 / SUB);","DK = Math.pow(.9, 1 / 60 / SUB), DS = Math.pow(.06, 1 / 60 / SUB); let DMP = DK;"),
("const P = 2 * TR; let clock","const P = 6.2; let clock"),
("hit(-E, 0, .15, -.023); } step();","hit(-E, 0, .15, -.026); } DMP = lerp(DK, DS, sm(TR + .45, TR + 1.1, clock)); step(); en = 0; for (let q = 0; q < LI.length; q += 9) en += Math.abs(h[LI[q]]); en /= LI.length / 9;"),
("let clock = 5 / 60;","let clock = 5 / 60, en = 1;"),
("d < 2 * A + 1.1 ? 'もう一点に、同時に集まる' : '通り抜けて、元の焦点へ戻る'","d < 2 * A + 1.1 ? 'もう一点に、同時に集まる' : en > .0016 ? '通り抜けて、しずまる' : '水面は、また鏡になる'"),
("float a = dot(o, R), m = length(o - R * a); c = mix(c, vec3(.55, .05, .03) * (.5 + .8 * max(R.y, 0.)), smoothstep(.125, .11, m) * step(0., a));","float a = dot(o, R), m = length(o - R * a), up = max(0., uB.y - .1), rr = .12 / (1. + up * 2.2); c = mix(c, vec3(.55, .05, .03) * (.5 + .8 * max(R.y, 0.)), smoothstep(rr + .008, rr - .008, m) * step(0., a) * .85 * exp(-up * 7.));"),
("pipe.position.y = 1.8;","pipe.castShadow = tip.castShadow = !nar; pipe.position.y = 1.8;"),
("fit:nar ? .86 : 1.75","fit:nar ? .97 : 1.75"),
("集まった波は通り抜けて、また元の焦点へ戻ります。","集まった波は通り抜けてしずまり、水面が鏡に戻ると、次の1滴が落ちます。"),
("4.7秒で元へ戻り、その時に次の1滴が落ちる","そのあと波をしずめ、6.2秒で次の1滴が落ちる"),
("'1秒で 0.9倍'","'集まるまでは1秒で 0.9倍。集まった後は、1秒で 0.06倍まで強めて、水面を鏡に戻す'"),
("・波は通り抜けて4.7秒で左の焦点へ戻り、その時に次の滴が落ちて、また始まる。","・集まった後は、弱まり方を1秒に0.06倍まで強めて、水面を静かな鏡に戻す。6.2秒で次の滴が落ちて、また始まる。前の波を残さないこと（何も起きていない所に、急に集まるのが見せ場）。"),
("広がる → 散らばる → 集まる → 戻る。","広がる → 散らばる → 集まる → しずまる → 鏡に戻る。最後の1つは、水面のゆれの大きさを測って出す。"),
("1秒に0.9倍に弱める。","集まるまでは、1秒に0.9倍に弱める。"),
])
