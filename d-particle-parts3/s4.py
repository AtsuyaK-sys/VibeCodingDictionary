from ed import F
t=F('91-arch.txt'); R=t.R
R("支えは筏ごと3.6秒かけて水に沈む。","支えは筏ごと、だんだん速く、2.8秒かけて水に沈む（水面に板だけが長く残らないように）。"); R("約3.1秒見せる","約4.5秒見せる"); t.save()
f=F('90-balloon.js'); R=f.R
# 影：うすく、やわらかく。かごの真下に、ふれる所の小さな影
i=f.t.index("    const sh = new T.Mesh(iq("); j=f.t.index("\n",i)
f.t=f.t[:i]+"""    /* 地面の影は2枚：気球の丸いやわらかい影（右の手前へ。上がると、うすく広がって消える）と、かごが草にふれる所の小さな影 */
    for (const [ox, oz, sx, sz, al, up] of [[.62, .40, 1.02, 1.05, .40, .55], [.03, .02, .20, .26, .60, 5]]){ const sh = new T.Mesh(iq(new T.PlaneGeometry(1, 1), { aP }, N), new T.ShaderMaterial({ transparent:true, depthWrite:false, side:T.DoubleSide, vertexShader:`attribute vec4 aP; varying vec2 q; varying float k; void main(){ q = position.xy * 2.; float y = aP.y; k = ${glsl(al)} / pow(1. + y * ${glsl(up)}, 2.); vec2 s = vec2(${glsl(sx)}, ${glsl(sz)}) * (1. + y * .12) * q; vec3 p = vec3(aP.x + ${glsl(ox)} + y * .22 + s.x + s.y * .3, .02, aP.z + ${glsl(oz)} + y * .5 + s.y); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, fragmentShader:'varying vec2 q; varying float k; void main(){ float d = length(q); gl_FragColor = vec4(.035, .055, .060, k * pow(max(1. - d * d, 0.), 1.6)); }' })); sh.frustumCulled = false; sh.renderOrder = 1; W.add(sh); }"""+f.t[j:]
R("q.y += .30; return","q.y += .30 * aL.w; /* かごの底が、ちょうど地面 */ return")
# けむり：地面からのび、流れて形が変わり、おわりには吹き流されて消える
R("const fire = nar ? [[2.5, -5.5]] : [[10.6, -6.5], [1.9, -7.5]], M = 70, TT = nar ? 5.4 : 6.0, TOP = YC + (nar ? 3.6 : 2.5), WN = nar ? 2.3 : 4.4; for (const [x0, z0] of fire){","const fire = nar ? [[2.5, -5.5, 5.4, 3.6, 2.3, .8]] : [[10.6, -6.5, 6.0, 2.5, 4.4, .8], [1.2, -7.5, 5.0, 1.3, 3.5, .62]], M = 90; for (const [x0, z0, TT, th, WN, fat] of fire){ const TOP = YC + th;")
R("hw = .16 + (nar ? .75 : 1.0) * Math.pow(k, .8)","hw = .12 + (nar ? .85 : 1.15) * fat * Math.pow(k, .8)")
R("uniforms:{ uT:UT, uL:{ value:d } }, vertexShader:'varying vec2 q; varying vec3 wp; void main(){ q = uv; wp = position;","uniforms:{ uT:UT, uU, uL:{ value:d } }, vertexShader:'varying vec2 q; varying vec3 wp; uniform float uT, uL; void main(){ q = uv; wp = position; float k = q.x / uL, a = q.x * .75 - uT * .95 + position.z; wp.x += k * (.55 * sin(a) + .45 * sin(uT * .31 + position.z * 2.)); wp.y += k * (.50 * sin(a * 1.27 + 1.3) + .30 * sin(uT * .23 + 2.)); wp.xy += q.y * k * .22 * vec2(sin(a * 2.1), cos(a * 1.8));")
R("projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:NOISE + `varying vec2 q; varying vec3 wp; uniform float uT, uL; void main(){","projectionMatrix * viewMatrix * vec4(wp, 1.); }', fragmentShader:NOISE + `varying vec2 q; varying vec3 wp; uniform float uT, uL; uniform vec2 uU; void main(){")
R("* mix(.98, .78, k);","* mix(.92, .55, k); a *= mix(.25, 1., smoothstep(.30, .52, n2(vec2(q.x * .62 - uT * 1.75, 4.)))) * smoothstep(0., 1.6, uU.x - q.x) * smoothstep(-.4, 1.6, q.x - uU.y);")
R("    { const fire =","    const uU = { value:new T.Vector2() };   // けむりの先頭と、最後の、道の上の場所\n    { const fire =")
R("aP.needsUpdate = aS.needsUpdate = true; UT.value = tm;","aP.needsUpdate = aS.needsUpdate = true; UT.value = tm; uU.value.set(2.2 + u * 2.6, (u - LOOP + 6.5) * 2.6);")
f.save()
t=F('90-balloon.txt'); R=t.R
R("左から次々に、約7.4秒（スマホ幅では約8.1秒）で全部が輪に入る。","最初の1個が上がり始めてから約10秒（スマホ幅では約10.7秒）で、全部が輪に入る。")
R("ので「く」の字に曲がる。","ので「く」の字に曲がる。地面からのび始め、切れ目と波が流れて形が変わり、1回の終わりには風に流れて消える。")
R("地面の影はだ円の板（気球が高いほど、右の手前へ離れ、少しうすくなる）","地面の影は、ふちのやわらかいだ円の板（濃さ0.4。気球が上がると、右の手前へ離れ、うすくなって消える）と、かごの真下の小さな影")
R("先へ行くほど太く、うすくする。手前には","先へ行くほど太く、うすくする。はじめは短く、1秒に2.6ずつのばす。帯の道を、波が先へ流れるように少しゆらし、濃い所とうすい切れ目も先へ流して、形を変え続ける。2本の高さと太さは、変える。手前には")
i=t.t.index("朝日は奥にあるので"); j=t.t.index("遠い物ほど",i); t.t=t.t[:i]+"地面の影は、気球ごとに丸く分かれて見える、ふちのやわらかいうすいだ円にする（濃くて細長いと、つながって溝に見える）。気球が上がると、うすくなって消える。かごの底は地面にぴったりつけ、真下に小さな濃い影を置く。"+t.t[j:]
t.save()
