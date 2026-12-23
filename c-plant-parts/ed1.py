def load(p): return open(p,encoding='utf8').read()
def save(p,s): open(p,'w',encoding='utf8',newline='\n').write(s)
def R(s,*ab):
    for a,b in zip(ab[::2],ab[1::2]):
        assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
    return s
# ---------- ハエトリソウ
p='10-trap.js'; s=load(p)
s=R(s,"load = 0, prevGap = -1;","load = 0, prevGap = -1, opened = false;",
"const reset = () => { x = 1;","const reset = () => { opened = false; x = 1;",
"[8.4, .5, ease.linear], [12.4, -.46, ease.inOutSine], [13.6, 0]], u) : 0;","[8.4, .5, ease.linear], [8.9, 0, ease.inOutSine]], u) : 0;\n      // 開き直し：荷重を逆の -0.5 にして、反りが裏返る（x が 0.2 を越える）まで保つ。越えたら荷重を抜く\n      if (hit && u > 8.9){ if (x > .2) opened = true; pull = opened ? min(0, pull + dt * 1.2) : max(-.5, pull - dt * .6); load = pull; } else pull = 0;",
"let x = 1, vx = 0,","let pull = 0, x = 1, vx = 0,",
"const slow = hit && u > 8.2","const slow = hit && u > 8.4",
"else if (u < 8.4) cap('反りが裏返って、閉じた', '本物は約0.1秒'); else cap('ゆっくり開き直す', '本物は約1日'); };","else if (u < 8.9) cap('反りが裏返って、閉じた', '本物は約0.1秒'); else if (x < .97) cap('ゆっくり開き直す', '本物は約1日'); else cap('開いて、また待つ'); };",
"new T.ConeGeometry(.045, .34, 4)","moss","const r = rng(4), n = small","const moss = new T.SphereGeometry(.085, 6, 4); moss.scale(1, .8, 1); const r = rng(4), n = small",
"q.scale.setScalar(.7 + r() * .9)","q.scale.setScalar(.6 + r() * .9)",
"⑤8.4秒から4秒かけて、ゆっくり開く。","⑤8.9秒から約3秒かけて、ゆっくり開く。開ききってから、次の周へ移る。",
"開き直すときは荷重を逆にし、速さへの抵抗を190にします。","開き直すときは速さへの抵抗を190にし、荷重を逆の -0.5 まで下げて、x が 0.2 を越えるまで保ってから 0 へ戻します（途中で戻すと、開ききらずに閉じた形へ引き戻されます）。",
"['一周', '14.5秒']","['開き直す', '8.9秒から約3秒。荷重 -0.5 を、反りが裏返るまで保つ（本物は約1日）'], ['一周', '14.5秒']")
save(p,s)
# ---------- 穂波
p='70-field.js'; s=load(p)
s=R(s,"a = sin(s * .72 + 1.5 * sin(q * .31 + s * .11) + .6 * sin(q * .83)), b = sin(s * .29 - q * .23 + 2), c","a = sin(s * .56 + 1.4 * sin(q * .24 + s * .09) + .45 * sin(q * .62)), b = sin(s * .23 - q * .18 + 2), c",
"a = sin(s * .72 + 1.5 * sin(q * .31 + s * .11) + .6 * sin(q * .83)), b = sin(s * .29 - q * .23 + 2.), c","a = sin(s * .56 + 1.4 * sin(q * .24 + s * .09) + .45 * sin(q * .62)), b = sin(s * .23 - q * .18 + 2.), c",
"c *= .82 + .3 * vK;","c *= .7 + .26 * vK;",
"c = mix(c, vec3(1., .93, .68), sh * .78);","c = mix(c, vec3(1., .94, .70), sh * .95);",
"vec3 c = mix(vec3(.42, .24, .09), vec3(.80, .56, .24), smoothstep(6., 26., far));","vec3 c = mix(vec3(.46, .28, .11), vec3(.66, .43, .17), smoothstep(6., 26., far));",
"clamp(vB, 0., 1.) * .62 * smoothstep(5., 20., far)","clamp(vB, 0., 1.) * .9 * smoothstep(4., 16., far)",
"[[-48, 5.2, 0xc9a98d, .05, 1], [-46, 3.9, 0x9c8a78, .11, 4]]","[[-48, 5.2, 0xe2c39c, .05, 1], [-46, 3.6, 0xc6a67c, .11, 4]]",
"new T.CylinderGeometry(.008, .01, 1, 6, 8, true)","new T.CylinderGeometry(.011, .015, 1, 6, 8, true)",
"new T.SphereGeometry(.17, 14, 8,","new T.SphereGeometry(.1, 12, 6,",
"g.translate(0, .1 + (k % 2) * .014, 0)","g.translate(0, .06 + (k % 2) * .009, 0)","d = inv(0, .1, y)","d = inv(0, .06, y)",
"y + .018 * d *","y + .011 * d *","tone.push(sm(.045, .085,","tone.push(sm(.027, .05,",
"[lerp(.12, .92, d), lerp(.03, .17, d), lerp(.06, .08, d)]","[lerp(.16, .78, d), lerp(.06, .27, d), lerp(.05, .14, d)]",
"new T.SphereGeometry(.034, 10, 6); c.translate(0, .045, 0)","new T.SphereGeometry(.021, 8, 5); c.translate(0, .028, 0)",
"length:small ? 5 : 7 }, (_, i, a = small ? 5 : 7)","length:small ? 3 : 5 }, (_, i, a = small ? 3 : 5)",
"(small ? .5 : 1.02)","(small ? .62 : 1.05)","1.22 + .07 * sin(i * 2.3)","1.12 + .06 * sin(i * 2.3)",
"['ひなげし', '広い画面 7本／狭い画面 5本。風下へ1列']","['ひなげし', '広い画面 5本／狭い画面 3本。小さく、風下へ1列（もようの速さを測る目印）']",
"手前に赤いひなげしを7本、風下へ向かって1列に並べる。","手前に小さな朱色のひなげしを5本だけ、風下へ向かって1列に並べる。主役は風のもようなので、花は穂より少し高い所に、目立ちすぎない大きさで置く。",
"ひなげしを5本にします","ひなげしを3本にします",
"倒れた所ほどうすい黄色 #ffedad に明るくし、ゆれ戻った所は少し暗くします。","地の色は少し暗めにおさえ、倒れた所ほどうすい黄色 #fff0b3 に明るくします。明るい帯は少なく、大きくし、暗い所との差をはっきり付けます。ゆれ戻った所は少し暗くします。",
"1列の赤いひなげしを見ると","1列の小さなひなげしを見ると")
save(p,s)
# ---------- 朝顔
p='60-asagao.js'; s=load(p)
s=R(s,"TT = 13.5,","TT = 17,",
"[9.6, [0xd4, 0xe4, 0xe6]], [11.6, [0xb9, 0xcf, 0xda]], [13.5, [0x38, 0x3f, 0x66]]]","[9.6, [0xd4, 0xe4, 0xe6]], [12.6, [0xc4, 0xdc, 0xe8]], [14.6, [0xb4, 0xb8, 0xc8]], [17, [0x38, 0x3f, 0x66]]]",
"ease.inOutCubic(inv(11.2, 13.4, u))","ease.inOutCubic(inv(14.5, 16.8, u))",
"ease.inOutSine(inv(11.4, 13.5, u))","ease.inOutSine(inv(14.7, 17, u))",
"ease.inOutSine(inv(11.6, 18.5, a))","ease.inOutSine(inv(10.2, 13.9, a))",
"- .5 * inv(17, 24, a)","- .3 * sm(11, 15, a)","+ .5 * inv(17, 24, a)","+ .35 * sm(11, 15, a)",
"[9.6, 1.1], [11.6, 1], [13.5, .2]]","[9.6, 1.1], [13, 1.15], [14.6, .8], [17, .2]]",
"else if (u > 11.7) cap('次のつぼみへ'); else cap('開ききる', '昼には、ふちから内へ巻いてしぼむ');","else if (u < 10.4) cap('開ききる'); else if (u < 14.5) cap('昼には、しぼむ', 'ふちから内へ巻いていく'); else cap('次のつぼみへ');",
"左へ送られた花は、ふちから内へ巻いてしぼみます。","昼の光になると、同じ花がふちから内へ巻いてしぼみます。",
"'13.5秒（ほどける 0.8〜4.2／筋が張る 4.2〜6.3／布が広がる 6.3〜8.4／次のつぼみへ 11.2〜13.4）'","'17秒（ほどける 0.8〜4.2／筋が張る 4.2〜6.3／布が広がる 6.3〜8.4／しぼむ 10.2〜13.9／次のつぼみへ 14.5〜16.8）'",
"13.5秒でくり返します","17秒でくり返します",
"⑤11.2秒から、カメラが竹に沿って1つ右のつぼみへ移り、同じことを始める。左へ行った花は、ふちから内へ巻いてしぼむ。","⑤10.2〜13.9秒 昼の光の中で、同じ花がふちから内へ巻いてしぼみ、赤紫にくすむ（カメラは動かさない） ⑥14.5秒から、カメラが竹に沿って1つ右のつぼみへ移り、同じことを始める。")
save(p,s)
# ---------- 巻きひげ
p='20-tendril.js'; s=load(p)
s=R(s,"HN = 4.3, LEN","HN = small ? 7.5 : 4.3, LEN","TT = 15,","TT = 16,",
"ex = -RP * 0 - free * (.75 + .3 * sin(ph * .5))","ex = -free * (1.5 + .5 * sin(ph * .5))",
"spring.x * inv(8.8, 9.6, a) : 0)","1.5 * spring.x * inv(8.8, 9.6, a) : 0)",
"[[0, 0], [10.1, 0], [10.7, .95], [10.85, 0, ease.linear], [11.7, 0], [12.2, .6], [12.32, 0, ease.linear]]","[[0, 0], [10.8, 0], [11.4, 1], [11.55, 0, ease.linear], [12.4, 0], [12.9, .7], [13.02, 0, ease.linear]]",
"pan = ease.inOutCubic(inv(12.9, 14.9, u)), zoom = lerp(1, 1.62, ease.inOutSine(inv(4.6, 9.2, u)) * (1 - ease.inOutSine(inv(12.7, 14.9, u))));","pan = ease.inOutCubic(inv(13.9, 15.9, u)), near = ease.inOutSine(inv(9.8, 10.8, u)) * (1 - ease.inOutSine(inv(13.7, 15.9, u))), zoom = lerp(small ? 1.12 : 1, small ? 1.5 : 1.4, near);      // 引き寄せの間（5.3〜9.6秒）は、カメラを動かさない",
"sm(5.2, 9.6, u) * (1 - pan));","near);",
"S.cam.zoom = small ? lerp(1, 1.75, (zoom - 1) / .62) : zoom;","S.cam.zoom = zoom;",
"- .12 * spring.x; });","- .2 * spring.x + .07 * wind * sin(u * 17 + i); });",
"let u = 0; S.sim = (dt) => {","let u = 0, wind = 0; S.sim = (dt) => {","spring.to = max(gust, st.pull * 1.1);","wind = damp(wind, sm(10.5, 11, u) * (1 - sm(12.9, 13.4, u)), 6, dt); spring.to = max(gust, st.pull * 1.1);",
"if (u < 3.2 || u > 14.2)","if (u < 3.2 || u > 15.2)",
"cap('ばねになって、風を受けとめる'); };","""cap('ばねになって、風を受けとめる'); };
    // 引き寄せられた長さが分かるように、茎の元の位置を壁に点線で残し、いまの茎まで矢印を引く。風は、うすい筋で見せる
    const v = new T.Vector3(), at = (x, y, w, h) => { v.set(x, y, 0); spin.localToWorld(v); v.project(S.cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; }, font = `700 12px ${getComputedStyle(S.box).fontFamily}`;
    S.after = (g, pw) => { const k = pw / S.w, w = S.w, h = S.h, al = sm(5, 5.6, u) * (1 - sm(9.9, 10.5, u)); g.save(); g.scale(k, k); g.strokeStyle = g.fillStyle = '#5b2412'; g.lineCap = 'round';
      if (al > .01){ g.globalAlpha = al; g.lineWidth = 2; g.setLineDash([2, 7]); g.beginPath(); g.moveTo(...at(-D0, -1.75, w, h)); g.lineTo(...at(-D0, 1.5, w, h)); g.stroke(); g.setLineDash([]); const y = -1.45, a = at(-D0, y, w, h), b = at(stemX(u) - .28, y, w, h), L = hypot(b[0] - a[0], b[1] - a[1]); if (L > 14){ const an = atan2(b[1] - a[1], b[0] - a[0]); g.lineWidth = 2.5; g.beginPath(); g.moveTo(...a); g.lineTo(...b); for (const z of [-1, 1]){ g.moveTo(...b); g.lineTo(b[0] - 9 * cos(an + z * .5), b[1] - 9 * sin(an + z * .5)); } g.stroke(); } g.font = font; g.textAlign = small ? 'left' : 'center'; const l = at(-D0, small ? -1.75 : -2.02, w, h); g.fillText('茎の元の位置', small ? min(l[0] + 8, w - 84) : l[0], l[1] + (small ? 4 : 0)); }
      if (wind > .02){ g.strokeStyle = '#fff3df'; g.lineWidth = 2; for (let i = 0; i < 7; i++){ const p = mod(u * (.9 + .13 * (i % 3)) + i * .37, 1), y0 = h * (.16 + .68 * mod(i * .618, 1)), x0 = w * (1.15 - 1.4 * p), len = w * .16; g.globalAlpha = wind * .7 * sin(PI * p); g.beginPath(); for (let j = 0; j <= 10; j++){ const x = x0 + len * j / 10, y = y0 + 7 * sin(x * .016 + i * 2); j ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } }
      g.restore(); };""",
"茎を支えへ引き寄せます。両端を","茎を支えへ引き寄せます（点線は、茎の元の位置）。両端を",
"'15秒（探す 0〜3.2／巻きつく 3.2〜5.3／ばねになる 5.3〜9.6／風 10.1〜12.3／次のつるへ 12.9〜14.9）'","'16秒（探す 0〜3.2／巻きつく 3.2〜5.3／ばねになって引き寄せる 5.3〜9.6／風 10.8〜13／次のつるへ 13.9〜15.9）'",
"15秒でくり返します","16秒でくり返します",
"同時に茎が棒へ近づく。カメラは1.6倍に寄る ④10〜12秒 風で2回引かれ、伸びて、揺れながら戻る","同時に茎が棒へ近づき、間が 6.5 から 3.75 に縮む。この間はカメラを動かさず、茎の元の位置を点線で壁に残し、そこから今の茎まで矢印を引く。縮み終わってから、カメラを1.4倍に寄せる ④10.8〜13秒 右から左へうすい風の筋が流れ、葉がふるえ、茎が2回引かれて伸び、揺れながら戻る",
"ひげを縦に見せます。","ひげを縦に見せます。次の節は画面の外まで離し、1本だけを中央に置きます。")
save(p,s)
