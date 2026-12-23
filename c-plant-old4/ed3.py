exec(open('ed1.py',encoding='utf8').read().split('# ---------- ハエトリソウ')[0])
p='10-trap.js'; s=load(p)
s=R(s,"const moss = new T.SphereGeometry(.085, 6, 4); moss.scale(1, .8, 1);","const moss = new T.BufferGeometry(); { const P = []; for (let k = 0; k < 11; k++){ const a = k * 2.4, l = k < 6 ? .13 : .075, y = k < 6 ? -.035 : .05, w = .035, c = cos(a), q = sin(a); P.push(-q * w, .045, c * w, c * l, y, q * l, q * w, .045, -c * w); } moss.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const N = new Float32Array(P.length); for (let i = 0; i < N.length; i += 3){ N[i] = P[i] * 5; N[i + 1] = .8; N[i + 2] = P[i + 2] * 5; } moss.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); }",
"new T.MeshStandardMaterial({ roughness:1 })","new T.MeshStandardMaterial({ roughness:1, side:T.DoubleSide })",
"if (x > .2) opened = true;","if (x > .2){ opened = true; ghosts.length = 0; }")
save(p,s)
p='20-tendril.js'; s=load(p)
s=R(s,"1.5 * spring.x * inv","1.1 * spring.x * inv","small ? 1.5 : 1.4, near","small ? 1.45 : 1.32, near","at(-D0, 1.5, w, h)","at(-D0, 1.05, w, h)",
"if (u < 3.2 || u > 15.2)","if (u > 13.9 && u < 15.5) cap('次のひげへ'); else if (u < 3.2 || u > 15)","1.4倍に寄せる","1.3倍に寄せる")
save(p,s)
p='60-asagao.js'; s=load(p)
s=R(s,"po = lerp(6, 86, sm(.28, .82, v)) + 8 * sm(.85, 1, v)","po = lerp(6, 72, sm(.26, .82, v)) + 14 * sm(.8, 1, v)")
save(p,s)
p='70-field.js'; s=load(p)
s=R(s,"const put = (g, col) => { g","const put = (g, col) => { g.scale(.82, .82, .82); g") if "const put = (g, col) => { g.rotateZ" in s else s
s=R(s,"lerp(.16, .78, d), lerp(.06, .27, d), lerp(.05, .14, d)","lerp(.18, .72, d), lerp(.08, .28, d), lerp(.05, .15, d)","'麦畑の上を、明るい風のもようが風下へ走り、赤いひなげしが順におじぎする'","'麦畑の上を、明るい風のもようが風下へ走り、小さなひなげしが順におじぎする'")
save(p,s)
p='40-fern.js'; s=load(p)
s=R(s,"ZM = small ? 2.3 : 2.7","ZM = small ? 2.4 : 3.3",
"z = exp(lerp(log2(zoomAt(ageOf(u))), log2(zoomAt(ageOf(0))), pan)),","bo = lerp(1, small ? 1.25 : 1.5, sm(.9, 3.2, u) * (1 - sm(6.2, 9.3, u))), z = exp(lerp(log2(zoomAt(ageOf(u)) * bo), log2(zoomAt(ageOf(0))), pan)), gy = Math.round(GY + room * (bo - 1)),      // bo：ほどけている間は、うずに寄って根元を画面の下へ送る\n     ",
"GY - 12 * z, gw * z","gy - 12 * z, gw * z","(GY - (BH - 10) * z)","(gy - (BH - 10) * z)","build(a, seed, 1), x, GY, z)","build(a, seed, 1), x, gy, z)",
"始めは 2.7倍（狭い画面 2.3倍）。芽の高さに合わせて、約1倍まで引く","始めは 3.3倍（狭い画面 2.4倍）。芽が伸びた分だけ引き、開ききった所で約1倍",
"始めは2.7倍に寄って、うずを画面の高さいっぱいに見せます。芽が伸びた分だけカメラを引き、9.6秒で開ききった時に等倍。","始めは3.3倍に寄って、うずを大きく見せます。芽が伸びた分だけカメラを引きますが、3〜6秒は芽の高さの約3分の2だけが入る寄りにして、根元は画面の下へ送ります。9.6秒で開ききった時に等倍で全体を見せます。",
"始めの倍率を2.3倍にします","始めの倍率を2.4倍にします")
save(p,s)
p='80-fluff.js'; s=load(p)
s=R(s,"[.115, 17, 0, .62]","[.115, 17, 0, .28]")
save(p,s)
