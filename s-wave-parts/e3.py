import re
from ed import ed
s=open('30-pool.js',encoding='utf8').read()
i=s.index("      /* 2. 手前の切り口に見える光のすじ"); j=s.index("      U.uNet.value = net.texture;"); s=s[:i]+s[j:]
i=s.index("          if (vN.z > .5){ float s = texture2D(uCut"); j=s.index("          c = mix(c, room(reflect(V, N))",i); s=s[:i]+s[j:]
open('30-pool.js','w',encoding='utf8',newline='\n').write(s)
ed('30-pool.js',[
(", uCut:{ value:null }",""),(" U.uCut.value = cut.texture;",""),(", cut = RT(768, 256)",""),(", sc2 = new T.Scene()",""),("uniform sampler2D uNet, uCut;","uniform sampler2D uNet;"),
(" r.setRenderTarget(cut); r.clear(); r.render(sc2, one);",""),("[g1, g2].forEach(g => g.dispose()); m1.material.dispose(); m2.material.dispose();","g1.dispose(); m1.material.dispose();"),
("/* 3. 水のかたまり","/* 2. 水のかたまり"),
("+ step(t3, vec3(1e-3)) * 99.;","+ step(t3, vec3(1e-3)) * vec3(99., d.y < 0. ? 0. : 99., 99.);"),
("target:[0, nar ? .75 : .7, nar ? .05 : .12]","target:[nar ? 0. : -.32, nar ? .75 : .92, nar ? .05 : .12]"),("fit:nar ? .78 : 1.75","fit:nar ? .8 : 1.86"),
("水だけを四角く切り出したので、手前の切り口に、白い光のすじが下へ行くほどしぼられるようすが見えます。しぼられた先の底に、明るい線ができます。","水だけを四角く切り出して、上からのぞきこみます。タイルのまっすぐな目地が、水面の波でぐにゃりと曲がって見えるのも、同じ「光の曲がり」です。"),
("切り口には光のすじ、底には明るい網がゆれる","タイルの底に明るい網がゆれる"),
("'幅6.4 × 高さ1.9 × 奥3（スマホは幅3.5・高さ2.1）'","'幅6.4 × 高さ1.7 × 奥3.5（スマホは幅3・高さ1.9・奥4）。約40度の高さからのぞきこむ'"),
("・水は幅6.4、高さ1.9、奥3の透明なかたまり。","・水は幅6.4、高さ1.7、奥3.5の透明なかたまり。約40度の高さから見下ろし、底を画面の主役にする。"),
("全部で1.9の水の深さ","全部で1.7の水の深さ"),
("・手前の切り口にも、同じ計算で上から下への光のすじを描く。すじが下へ行くほどしぼられ、その先に、底の明るい線が来る。波が高い時は、すじが途中で交わって2本に分かれる。\n",""),
])
ed('85-gap.js',[
("let n = NW, was","let n = NW, front = 99, was"),
("place(); step(dt); sense(dt); };","place(); step(dt); sense(dt); front = n * 2 * BW / LAM > 3.3 ? front + C * dt : 0; };"),
("r > .35 ? '帯が、もどってくる'","front < (LX / 2 - XW) * .92 ? '帯が、弧を押し出していく'"),
("r > .3 ? '広がりが、だんだん弱まる'","r > .3 ? '広がりが、だんだん弱まる'") if False else ("BW","BW"),
("[0, 5.4, 6.4], target:nar ? [0, 0, -.12] : [0, -.1, -.1], fov:nar ? 26 : 26","[0, 5.7, 6.3], target:nar ? [0, 0, -.12] : [0, -.1, .02], fov:nar ? 26 : 28"),
])
