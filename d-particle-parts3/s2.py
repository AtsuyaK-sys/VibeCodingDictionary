from ed import F
f=F('00-base.js'); R=f.R
# 花いかだ
R("LOOP = 11.4;","LOOP = nar ? 12.4 : 11.4;"); R("v * (nar ? 1.24 : 1.42)","v * (nar ? 1.10 : 1.42)")
R("cam.lookAt(nar ? 0 : camx, 0, nar ? -.1 : .1)","cam.lookAt(nar ? 0 : camx, 0, nar ? .42 : .1)"); R("cam.position.set(.3, 12.6, 5.6)","cam.position.set(.3, 12.9, 6.2)")
R("'1秒に約1.4、ゆるいSの字。","'1秒に約1.4（スマホ幅では1.1）、ゆるいSの字。"); R("['1回の長さ', '11.4秒']","['1回の長さ', '11.4秒（スマホ幅では12.4秒）']")
R("舟は1秒に約1.4の速さで","舟は1秒に約1.4（スマホの幅では1.1）の速さで")
# 毛糸：玉の下の、接する所の影
R("    const place = (K, dx) => {","""    /* 玉と板がふれる所の、いちばん暗い影 */
    for (const K of balls){ const s = K.ao = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent:true, depthWrite:false, vertexShader:'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:'varying vec2 q; void main(){ float d = length(q); gl_FragColor = vec4(.010, .018, .024, .82 * smoothstep(1., .25, d)); }' })); s.renderOrder = 1; W.add(s); }
    const place = (K, dx) => { K.ao.visible = true; K.ao.position.set(B[0] + dx + K.R * .18, B[1] + dx * .12 - K.R * .16, TBZ + .015); K.ao.scale.setScalar(K.R * 1.12);""")
R("old.g.visible = false; old = null;","old.g.visible = old.ao.visible = false; old = null;")
R("balls[1].g.visible = false;","balls[1].g.visible = balls[1].ao.visible = false;")
# つむじ風：ほうき
R("br.position.set(nar ? -.50 : -1.72, .02,","br.position.set(nar ? -.50 : -1.72, -.015,")
R("d.length() * (.72 + r() * .32)","d.length() * (.86 + r() * .16)")
R("    { const bam = new T.MeshStandardMaterial({ color:'#e3c47c'","""    { /* 穂先が石畳にふれる所の影 */ const s = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent:true, depthWrite:false, vertexShader:'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader:'varying vec2 q; void main(){ gl_FragColor = vec4(.020, .014, .010, .85 * smoothstep(1., .2, length(q))); }' })); s.rotation.x = -PI / 2; s.position.set(br.position.x + .02, .008, br.position.z + .10); s.scale.set(.30, .26, 1); s.renderOrder = 1; W.add(s); }
    { const bam = new T.MeshStandardMaterial({ color:'#e3c47c'""")
f.save()
f=F('91-arch.js'); R=f.R
R("OUT = 3.6, HOLD = AWAY + OUT + 3.1","OUT = 2.8, HOLD = AWAY + OUT + 3.9")
R("ease.inOutSine(clamp((u - AWAY) / OUT)))","Math.pow(clamp((u - AWAY) / OUT), 1.5))"); R("dp = 3 * (u > HOLD","dp = 3.4 * (u > HOLD")
R("ease.inOutSine(clamp((u - AWAY) / OUT)); const dp = 3.0 * aw","Math.pow(clamp((u - AWAY) / OUT), 1.5) /* だんだん速く沈み、水面に板だけが残る時間を作らない */; const dp = 3.4 * aw")
R("mix(.45, 1., smoothstep(.02, .20, wy))","mix(.70, 1., smoothstep(.0, .08, wy))")
R("float t = (uP - aD.w) / 1.25;","float t = (uP - aD.w) / .95;")
R("smoothstep(0., .06, k) * .9; gl_FragColor = vec4(vec3(.80, .73, .62), a);","smoothstep(0., .06, k) * .55; gl_FragColor = vec4(vec3(.66, .57, .45), a);")
f.save()
t=F('91-arch.txt'); R=t.R
R("筏ごと3.6秒かけて3m沈む","筏ごと、だんだん速く、2.8秒で3.4m沈む"); R("1.25秒で消える","0.95秒で消える")
i=t.t.find("0.9秒後"); print(t.t[i:i+160]); t.save()
