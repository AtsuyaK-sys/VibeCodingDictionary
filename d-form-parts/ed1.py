exec(open('ed.py',encoding='utf-8').read())
p='85-miura.js'; s=open(p,encoding='utf-8',newline='').read()
i=s.index("    // 机の上の赤えんぴつ"); j=s.index("  }, { cam:[0, 7.6, 6.4]")
s=s[:i]+'''    // 机の上の、大きさの手がかり：いつも見える赤えんぴつと、ひらいた時の4すみの印
    { const pen = S.group(), py = (m) => { m.rotation.z = PI / 2; return m; }, hexa = S.mat('#a8261b', .38), body = py(S.cyl(.078, 1.9, hexa, 6, pen)); body.material.flatShading = true; const c1 = py(S.cyl(.03, .26, S.mat('#d9b485', .8), 24, pen, .076)); c1.position.x = 1.08; const c2 = py(S.cyl(.002, .1, S.mat('#7d1a12', .6), 16, pen, .03)); c2.position.x = 1.26; const en = py(S.cyl(.079, .07, S.mat('#caa24c', .3, 1), 24, pen)); en.position.x = -.96; nar ? pen.position.set(-.1, .07, 3.85) : pen.position.set(4.7, .07, .5); pen.rotation.y = nar ? .1 : 1.25; pen.traverse(o => { if (o.isMesh) o.castShadow = true; });
      const mark = new T.MeshStandardMaterial({ color:'#8f8a7c', roughness:.95 }), X = W / 2 + .1, Z = HH / 2 + .16, bar = (a, b, x, z) => { const q = S.add(new T.PlaneGeometry(a, b), mark); q.rotation.x = -PI / 2; q.position.set(x, .004, z); q.castShadow = false; q.receiveShadow = true; }; for (const a of [-1, 1]) for (const b of [-1, 1]){ bar(.42, .022, a * (X - .21), b * Z); bar(.022, .42, a * X, b * (Z - .21)); } }
    // 深くたたむと、うすい束になって立つ。最後に横へ倒して、机に寝かせる
    const LOOP = 15, D2 = PI / 180, FAR = nar ? 11.4 : 9.4 * Math.max(1, 1.95 / (w / h)); S.frame = (dt, t) => { const u = mod(t, LOOP), d = track([[0, 89.3], [.7, 89.3], [4, 9, ease.inOutCubic], [6, 9], [8, 56, ease.inOutCubic], [9.5, 56], [12.5, 89.3, ease.inOutCubic], [LOOP, 89.3]], u), lay = track([[0, 1], [.3, 1], [1.1, 0, ease.inOutSine], [12.3, 0], [13.1, 1, ease.inQuad], [LOOP, 1]], u); put(d * D2); U.fo.value *= 1 - .85 * lay;
      const sl = Math.sin(lay * PI / 2); map.rotation.z = lay * PI / 2; map.position.set(S.size[2] / 2 * sl, S.size[0] / 2 * sl, 0);
      const z = inv(12, 84, d), e = lerp(1.12, .86, ease.inOutSine(z)); S.cam.position.set(0, Math.sin(e) * FAR, Math.cos(e) * FAR + .1); S.cam.lookAt(0, .1 * z, nar ? .35 : .02); // 距離は変えない（近よると、たたんだ小ささが伝わらない）
      say(d > 89.2 && lay > .99 ? `たたむと、広さは約${nar ? 5 : 4}%` : d > 88.5 ? (u < 5 ? '小さくたたんだ、紙の束' : '小さくたたんで、寝かせる') : d < 9.2 ? 'ひらくと、1枚の地図' : u < 5 ? '全部の折り目が、いっせいにひらく' : Math.abs(d - 56) < .3 ? '1ますずつは、平らなまま' : '全部の折り目が、いっせいに曲がる'); };
'''+s[j:]
open(p,'w',encoding='utf-8',newline='').write(s)
E(p,[
("desc:'小さくたたまれた紙が、すうっとひらいて1枚の地図になります。","desc:'えんぴつほどの長さにたたまれた紙の束が、起き上がり、すうっとひらいて1枚の地図になります。"),
("56度 山と谷が立つ、86度 たたんだ形","56度 山と谷が立つ、89.3度 うすい束"),
("'86度で、ひらいた時の約1割（横14×たて6ます 10%、スマホの横8×たて9ます 9%）'","'89.3度までたたみ、横へ倒して寝かせる。机をおおう広さは、ひらいた紙の約4%（横14×たて6ます。スマホの横8×たて9ますは約5%）'"),
("0.3〜3.6秒 ひらく、5.6秒まで見せる、7.8秒までに半分たたんで見せる、9.6〜12.8秒 たたむ","0.3〜1.1秒 束が起きる、0.7〜4秒 ひらく、6秒まで見せる、8秒までに半分たたんで見せる、9.5〜12.5秒 たたむ、13.1秒までに寝かせる"),
("'画角30度。ひらくと真上に近い64度、たたむと41度へ下がって近よる'","'画角30度。距離はずっと同じ（たたんだ小ささを、そのまま見せる）。見下ろす角度だけ、ひらくと64度、たたむと49度'], ['大きさの手がかり', '赤いえんぴつを、いつも画面の中に置く。机には、ひらいた時の4すみに、うすい印を付ける'"),
("右に赤いえんぴつを1本置いて、大きさの手がかりにする。","右に赤いえんぴつを1本、いつも画面の中に置いて、大きさの手がかりにする。ひらいた時の紙の4すみの場所に、うすいかぎ形の印を付け、たたんだ時にも元の大きさが分かるようにする。"),
("86度（たたんだ形）→ 0.3〜3.6秒で9度までひらく → 5.6秒まで見せる → 56度で1.8秒止めて、山と谷を見せる → 86度へもどる。","89.3度までたたんだ束が、机に寝ている → 0.3〜1.1秒で起き上がり、0.7〜4秒で9度までひらく → 6秒まで見せる → 56度で1.5秒止めて、山と谷を見せる → 89.3度までたたむ → 横へ90度倒して寝かせる。"),
("・カメラ：画角30度。ひらいた時は真上に近く、たたむと低く近よる。","・カメラ：画角30度。距離は変えない（近よると、小さくたためたことが伝わらない）。ひらいた時は64度、たたんだ時は49度から見下ろす。"),
("縦長の地図にし、えんぴつは置かない。","縦長の地図にし、えんぴつは地図の下に横向きに置く。"),
])
