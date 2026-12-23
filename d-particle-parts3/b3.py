from ed import F
f=F('90-balloon.js'); R=f.R
# 光：影の面を青く、日の当たる面を落ち着かせる
i=f.t.index("    const LIT = `"); j=f.t.index("\n",i)
f.t=f.t[:i]+"""    const LIT = `vec3 lit(vec3 c, vec3 n, float tr){ vec3 l = normalize(vec3(-.86, .30, .22)); float d = dot(n, l); vec3 s = vec3(2.75, 1.66, .92) * smoothstep(-.12, 1., d) * .92 + vec3(.62, .26, .12) * tr * max(-d, 0.) * .5; return c * (s + mix(vec3(.24, .19, .20), vec3(.26, .40, .80), smoothstep(-.7, .6, n.y - d * .5))); }`;"""+f.t[j:]
R("o += c * vec3(2.2, 1.05, .35) * fi * smoothstep(.75, .0, u.y)","o += (c * .8 + .2) * vec3(3.6, 1.55, .42) * fi * smoothstep(.72, .0, u.y)")
R("v.xy += q * vec2(.05, .16)","v.xy += q * vec2(.075, .24)")
# 地面の影
R("k = .62 / (1. + y * .55);","k = .80 / (1. + y * .42);"); R("vec4(.07, .08, .10, k *","vec4(.030, .045, .075, k *")
R("smoothstep(1., .55, d)","smoothstep(1., .62, d)")
# 木立：緑の丸い木
R("vec3 c = mix(vec3(.030, .060, .028), vec3(.12, .13, .040), n2(wp.xy * 5. + wp.z));","vec3 c = mix(vec3(.012, .040, .016), vec3(.060, .105, .026), smoothstep(.2, .8, n2(wp.xy * 7. + wp.z) * .6 + n2(wp.xy * 19.) * .4));")
R("gl_FragColor = vec4(hz(lit(c, normalize(n), .4), length(wp - cameraPosition) * 1.2), 1.);","vec3 nn = normalize(normalize(n) + .55 * (vec3(n2(wp.xy * 13.), n2(wp.yx * 13. + 4.), .5) - .5)); gl_FragColor = vec4(hz(lit(c, nn, .0), length(wp - cameraPosition) * .95), 1.);")
R("const k = 1 + .30 * noise(a.getX(i) * 2.2 + 5, a.getY(i) * 2.2, 4) + .12 *","const k = 1 + .13 * noise(a.getX(i) * 2.2 + 5, a.getY(i) * 2.2, a.getZ(i) * 2.2) + .10 *")
R("noise(a.getX(i) * 6 + a.getZ(i) * 4, a.getY(i) * 6, 9)","noise(a.getX(i) * 6, a.getY(i) * 6, a.getZ(i) * 6)")
# 人をふやし、気球を運ぶ車と、広げた布を置く
R("const n = nar ? 26 : 60, g = new T.CapsuleGeometry(.026, .085, 2, 6)","const n = nar ? 54 : 130, g = new T.CapsuleGeometry(.030, .10, 2, 6)")
R("+ .45 + r() * .5); o.scale","+ .35 + r() * .9); o.scale"); R(".85 + r() * .3, 1); o.updateMatrix(); m.set",".8 + r() * .35, 1); o.updateMatrix(); m.set")
R("      const tn = nar ?","""      /* 気球を運ぶ車と荷車（長さ約5mと3m）。列の間に止める */
      { const s = soup(), q = (x0, x1, y0, y1, z0, z1, c) => { s.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], c); s.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], c); s.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], c); s.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], c); s.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], c); }, bd = [1, 1, 1], gl = [.05, .07, .10], tr = [.03, .03, .035]; q(-.22, .22, .04, .115, -.085, .085, bd); q(-.10, .20, .115, .175, -.078, .078, bd); q(-.105, .17, .122, .165, -.080, .080, gl); for (const x of [-.14, .14]) q(x - .032, x + .032, .0, .062, -.09, .09, tr); q(-.60, -.30, .045, .13, -.08, .08, [.32, .24, .16]); q(-.48, -.42, 0, .055, -.088, .088, tr); q(-.30, -.22, .05, .062, -.01, .01, tr);
        const vn = nar ? 7 : 16, vm = new T.InstancedMesh(s.geo(T), new T.ShaderMaterial({ vertexShader:'attribute vec3 color; varying vec3 c, n, wp; void main(){ c = color.r > .9 ? instanceColor : color; mat4 m = modelMatrix * instanceMatrix; n = mat3(m) * normal; wp = (m * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.); }', fragmentShader:FOG + LIT + `varying vec3 c, n, wp; void main(){ gl_FragColor = vec4(hz(lit(c, normalize(n), 0.), length(wp - cameraPosition)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }), vn); for (let i = 0; i < vn; i++){ o.position.set(lerp(-PW, PW, (i + .5) / vn) + (r() - .5) * .6, 0, Z0 - PZ * ((i * 3) % (ROWS - 1) + .5)); o.rotation.y = (r() - .5) * 1.1 + (i % 2 ? PI : 0); o.scale.setScalar(1.25); o.updateMatrix(); vm.setMatrixAt(i, o.matrix); vm.setColorAt(i, col.set(['#e9e4d8', '#7d1f1c', '#2c4a63', '#d8d2c2', '#3d4a35'][i % 5])); } o.rotation.y = 0; o.scale.setScalar(1); vm.frustumCulled = false; W.add(vm); }
      const tn = nar ?""")
f.save()
