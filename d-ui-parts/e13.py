from ed2 import ed
s = open('join.py', encoding='utf8').read().replace("W=max(sum", "sys.exit() if not rows else 0\nW=max(sum", 1)
open('join.py', 'w', encoding='utf8', newline='\n').write(s)
ed('40-hill.js', [("$(pf, '.hot').setAttribute(", "$$(pf, '.gt').forEach(e => { e.setAttribute('x', w ? 292 : 0); e.setAttribute('text-anchor', w ? 'end' : 'start'); }); $(pf, '.hot').setAttribute(")])
ed('50-parcel.js', [
    ("if (E.y < .07 && E.z < .07) diffuseColor.rgb = vec3(1., .58, .045); if (E.y < .07 && E.x < .07) diffuseColor.rgb = vec3(.95); if (E.x < .07 && E.z < .07)", "float be = min(.24, dim.y * .3); if (E.y < be && E.z < be) diffuseColor.rgb = vec3(1., .58, .045); if (E.y < be && E.x < be) diffuseColor.rgb = vec3(.95); if (E.x < be && E.z < be)"),
    ("WID = .42,", "WID = .6,"),
    ("['はがれる順',", "['色の帯', '幅6cm。はがした後も、箱の辺には幅2.4cmの色を、となり合う2つの面に回して残す'], ['はがれる順',"),
    ("黄・白・朱色の帯をはります。", "黄・白・朱色の太い帯（幅6cm）をはります。はがした後も、どの辺がどの色か分かるように、箱の辺には幅2.4cmの色を、となり合う2つの面に回して残します。"),
])
