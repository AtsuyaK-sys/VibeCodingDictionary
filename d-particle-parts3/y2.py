from ed import F
f=F('00-base.js'); R=f.R
R("const core = new T.Mesh(new T.SphereGeometry(1, 28, 18), new T.MeshStandardMaterial({ color:'#6d5a44', roughness:1 })); core.castShadow = true; g.add(core);","const core = new T.Mesh(new T.SphereGeometry(.90, 24, 16), new T.MeshStandardMaterial({ color:'#5d4c39', roughness:1 })); core.castShadow = true; g.add(core); /* 下に巻いてある生成りの糸。玉といっしょに太らせる */ { const ns = 54, bg = new T.TorusGeometry(1, .13, 5, 36), ar = new Float32Array(ns * 2), u = new T.InstancedMesh(bg, bm, ns), o = new T.Object3D(); let kx = 1; for (let i = 0; i < ns; i++){ const b = i % 9, off = (b - 4) * .205; if (!b){ kx = .80 + .022 * (i / 9); o.rotation.set(r() * TAU, r() * TAU, r() * TAU); } o.position.set(0, 0, 1).applyEuler(o.rotation).multiplyScalar(off * kx); o.updateMatrix(); u.setMatrixAt(i, o.matrix); ar[i * 2] = kx * Math.sqrt(1 - off * off); ar[i * 2 + 1] = 2; u.setColorAt(i, new T.Color(.80, .70, .55)); } bg.setAttribute('aR', new T.InstancedBufferAttribute(ar, 2)); u.receiveShadow = true; u.frustumCulled = false; core.add(u); }")
R("WR = 7, offOf = (K) => clamp((K.b - 3) * RR * 1.62 / K.R, -.80, .80)","WR = 9, offOf = (K) => clamp((K.b - 4) * RR * 1.6 / K.R, -.88, .88)")
R("RMAX = nar ? 1.7 : 1.8","RMAX = nar ? 1.75 : 1.95"); R("V0 = nar ? .95 : 1.05","V0 = nar ? 1.5 : 1.75")
R("K.R = Math.cbrt(V); K.g.quat","K.R = Math.cbrt(V); K.g.quat")
f.save()
