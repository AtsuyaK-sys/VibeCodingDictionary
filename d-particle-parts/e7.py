from ed import F
f=F('50-leaves.js')
f.R("    /* 石の柱と、立てかけた竹ぼうき */","    /* 石灯籠と、土塀に立てかけた竹ぼうき。この見本の長さは、1＝65cm */")
f.span("    const BX = nar ? .50","    /* イチョウの葉：","""    { const hx = (a, b, h, y, n = 6) => new T.CylinderGeometry(a, b, h, n, 1).rotateY(PI / 6).translate(0, y + h / 2, 0), la = (p, n) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n).rotateY(PI / 6), gs = [hx(.27, .31, .13, 0), hx(.17, .25, .07, .13), la([[.10, .20], [.13, .22], [.10, .25], [.095, .46], [.12, .48], [.12, .52], [.095, .54], [.10, .74]], 20), hx(.27, .13, .10, .74), hx(.27, .27, .06, .84), hx(.165, .165, .27, .90), la([[.0, 1.50], [.07, 1.49], [.10, 1.42], [.20, 1.32], [.33, 1.255], [.43, 1.25], [.44, 1.20], [.36, 1.165], [0, 1.165]], 6), la([[0, 1.78], [.02, 1.74], [.07, 1.67], [.085, 1.61], [.06, 1.55], [.10, 1.53], [.09, 1.48]], 16)];
      const fl = gs.map((g, i) => { const k = g.toNonIndexed(); if (i !== 2 && i !== 7) k.computeVertexNormals(); return k; }), g = new T.BufferGeometry(); for (const k of ['position', 'normal']) g.setAttribute(k, new T.Float32BufferAttribute(fl.flatMap(x => Array.from(x.attributes[k].array)), 3));
      const lt = S.group(W), m = new T.Mesh(g, stone); m.castShadow = m.receiveShadow = true; lt.add(m); const wm = new T.MeshBasicMaterial({ color:'#ffb45a' }), fr = new T.MeshBasicMaterial({ color:'#1a130c' }); for (let i = -1; i < 2; i++){ const q = S.group(lt); q.rotation.y = i * PI / 3; const a = new T.Mesh(new T.PlaneGeometry(.125, .19), fr), b = new T.Mesh(new T.PlaneGeometry(.095, .16), wm); a.position.set(0, 1.035, .1445); b.position.set(0, 1.035, .146); q.add(a, b); }   // 火ぶくろの窓。中に小さな明かり
      lt.position.set(nar ? .60 : 1.62, 0, nar ? -1.75 : -.75); lt.rotation.y = -.12; lt.scale.setScalar(nar ? .92 : 1); }
    const br = S.group(W); br.position.set(nar ? -.78 : -1.86, .02, nar ? -2.3 : -1.5); br.rotation.set(-.16, 0, -.16);
    { const bam = new T.MeshStandardMaterial({ color:'#c9a860', roughness:.42 }), pts = []; for (let i = 0; i <= 60; i++){ const y = .62 + i / 60 * 1.55, k = Math.abs(((y * 3.4) % 1) - .5); pts.push(new T.Vector2(.023 + (k > .46 ? .006 : 0), y)); } const h = new T.Mesh(new T.LatheGeometry(pts, 12), bam); h.castShadow = true; br.add(h);
      const n = 230, tw = new T.InstancedMesh(new T.CylinderGeometry(.0018, .005, 1, 4).translate(0, .5, 0), new T.MeshStandardMaterial({ color:'#7d5a30', roughness:.8 }), n), o = new T.Object3D(), up = new T.Vector3(0, 1, 0), d = new T.Vector3(); for (let i = 0; i < n; i++){ const a = r() * TAU, q = Math.sqrt(r()); d.set(Math.cos(a) * q * .15 + .03, -.72, Math.sin(a) * q * .07); o.position.set(Math.cos(a) * q * .035, .74 + r() * .05, Math.sin(a) * q * .03); o.scale.set(1, d.length() * (.72 + r() * .32), 1); o.quaternion.setFromUnitVectors(up, d.normalize()); o.updateMatrix(); tw.setMatrixAt(i, o.matrix); } tw.castShadow = true; br.add(tw);
      for (const y of [.60, .68, .76]){ const b = new T.Mesh(new T.TorusGeometry(.044, .011, 6, 18), new T.MeshStandardMaterial({ color:'#2a1c10', roughness:.7 })); b.rotation.x = PI / 2; b.position.y = y; br.add(b); } }
""")
f.R("q2 = 2 * Math.atan2(dz, dx) - 2 * (tm * 6.4 - y * 3.4)","q2 = 2 * Math.atan2(dz, dx) - 2 * (tm * 6.4 - y * 4.6)").R("（角度＝高さ×3.4＋時刻×6.4）","（角度＝時刻×6.4－高さ×4.6）")
f.R("Math.max(.262, .80 / 4.15 / cam.aspect)","Math.max(.262, .66 / 4.15 / cam.aspect)")
f.R("lerp(nar ? .78 : .44, nar ? .88 : .66, S.air)","lerp(nar ? 1.02 : .44, nar ? 1.10 : .66, S.air)")
f.R("br.rotation.z = -.10 + .012","br.rotation.z = -.16 + .008")
f.R("'山がまるごと、柱になって回る'","'山が、ねじれた柱になって回る'")
f.save()
