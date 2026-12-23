from ed import F
f=F('92-popcorn.js'); R=f.R
R("shd.receiveShadow = false;","shd.receiveShadow = false; /* 山の中身：これがないと、上の粒の影が1つずつ離れた丸になる */ const dome = new T.Mesh(new T.SphereGeometry(1, 28, 16), new T.MeshBasicMaterial({ colorWrite:false, depthWrite:false })); dome.castShadow = true; dome.frustumCulled = false; W.add(dome); let dh = 0;")
R("U.uT.value = tm; U.uK","{ const hp = [0, 0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < N; i++){ const k = i * 3, y = P[k + 1]; if (u >= tp[i] && y > hp[7] && Math.hypot(P[k], P[k + 2]) < R1 * .8){ hp[7] = y; hp.sort((a, b) => b - a); } } dh = hp[7]; dome.visible = dh > H + .12; dome.position.set(sx, H * .8, 0); dome.scale.set(R1 * .96, Math.max(.01, dh - H * .8 + .04), R1 * .96); } U.uT.value = tm; U.uK")
f.save()
f=F('00-base.js'); R=f.R
# 粒のしま：わくから腕。影は、じょうごが画面に入る時に一緒に入る
R("fun.position.set(SP[0], HT + .46, 0); fun.castShadow = true; W.add(fun);","""fun.position.set(SP[0], HT + .46, 0);
    /* じょうごを支える真ちゅうの腕：左の柱の上に立て、横へのばし、輪で首をつかむ */
    const fg = S.group(W), ay = HT + .44, rodm = (l, x, y, rz) => { const m = new T.Mesh(new T.CylinderGeometry(.045, .045, l, 14), br); m.position.set(x, y, 0); m.rotation.z = rz; fg.add(m); }; W.remove(fun); fg.add(fun); rodm(.36, -P / 2, HT + .27, 0); rodm(SP[0] + P / 2 - .15, (SP[0] - P / 2 - .15) / 2, ay, PI / 2); { const k = new T.Mesh(new T.SphereGeometry(.075, 18, 12), br); k.position.set(-P / 2, ay, 0); fg.add(k); const ft = new T.Mesh(new T.CylinderGeometry(.11, .12, .05, 20), br); ft.position.set(-P / 2, HT + .125, 0); fg.add(ft); const c = new T.Mesh(new T.TorusGeometry(.155, .035, 10, 30), br); c.rotation.x = PI / 2; c.position.set(SP[0], ay, 0); fg.add(c); }
    const fs = fg.clone(), fsm = new T.MeshBasicMaterial({ colorWrite:false, depthWrite:false }); fs.traverse(m => { if (m.isMesh){ m.material = fsm; m.castShadow = true; } }); W.add(fs);""")
R("cam.position.set(cx + .15, cy + .5, DI); cam.lookAt(cx, cy, 0); };","cam.position.set(cx + .15, cy + .5, DI); cam.lookAt(cx, cy, 0); /* 影だけが先に見えないように、影は、じょうごの足が画面に入ってから下りてくる */ const top = cy + vh / 2 - (HT - .1); fs.position.y = Math.max(0, top < 0 ? 1.9 + top : 1.9 * (1 - top / .75)); };")
# ドミノ：棒に、柄をつける
R("const rg = S.group(W); rg.add(rod); rod.rotation.x = PI / 2;","""const rg = S.group(W); rg.add(rod); rod.rotation.x = PI / 2;
    // 棒のまん中から、画面の外へのびる木の柄。だれかが柄を持って押している形
    const hd = S.group(W); rg.add(hd); { const g = new T.CylinderGeometry(.085, .10, 9, 16).rotateZ(PI / 2).translate(-4.5, 0, 0), m = new T.Mesh(g, new T.MeshPhysicalMaterial({ color:'#d9b078', roughness:.45, clearcoat:.4 })), c = new T.Mesh(new T.CylinderGeometry(.19, .19, .42, 20).rotateX(PI / 2), new T.MeshStandardMaterial({ color:'#b98a3c', metalness:1, roughness:.35 })); m.rotation.z = -.16; m.castShadow = c.castShadow = true; hd.add(m, c); }""")
R("GZ + 1.2, 20)","GZ + .5, 20)")
R("(GX / 2 + 1.0 - .72 * ease.inOutQuad(clamp(push * 1.3)))","(GX / 2 + (nar ? .60 : .76) - (nar ? .32 : .48) * ease.inOutQuad(clamp(push * 1.3)))"); R("rg.visible = up < .5;","rg.visible = up < .5; hd.rotation.y = night ? PI : 0;")
# 糸の絵：いま渡している1本
R("{ const m = 26, ta = new Float32Array(m * 3), tb = new Float32Array(m * 3), e = pin[Math.round(NP * (nar ? .93 : .87))], P0 = [e[0] + CX, e[1], .3], P1","let feed; { const m = 26, ta = new Float32Array(m * 3), tb = new Float32Array(m * 3), e = pin[Math.round(NP * (nar ? .93 : .87))], P0 = [e[0] + CX, e[1], .3], P1")
R("for (let i = 0; i < m; i++){ ta.set(at(i / m), i * 3); tb.set(at((i + 1) / m), i * 3); } const t = ribbon(ta, tb, m, { uN:{ value:m }, uW:{ value:TH * 3.2 }, uPx:UL.uPx }, '', LF); t.renderOrder = 3; }","const put = () => { for (let i = 0; i < m; i++){ ta.set(at(i / m), i * 3); tb.set(at((i + 1) / m), i * 3); } }; put(); const t = ribbon(ta, tb, m, { uN:{ value:m }, uW:{ value:TH * 3.2 }, uPx:UL.uPx }, '', LF); t.renderOrder = 3; const E0 = [...P0]; feed = (p) => { const q = p || E0; if (q[0] === P0[0] && q[1] === P0[1] && q[2] === P0[2]) return; P0[0] = q[0]; P0[1] = q[1]; P0[2] = q[2]; put(); t.geometry.attributes.aA.needsUpdate = t.geometry.attributes.aB.needsUpdate = true; }; feed.e = E0; }")
R("    /* 1回の流れ：近くで見る → 引く","""    /* 渡し直す間：0.34秒に1本だけ、いま渡している糸を太く見せる。前の糸が着いた釘から出る糸を、順番の中から選ぶので、いつも1本につながる */
    const LS = .34, LN = 17, L0 = 11.3, nAt = (u) => N * Math.pow(clamp((u - 11.1) / 6), 2.1), path = [seq[0]]; for (let s = 0; s < LN; s++){ const c = Math.min(N - 1, Math.floor(nAt(L0 + (s + 1) * LS))), p = path[s]; let b = -1; for (let d = 0; d < N && b < 0; d++) for (const j of [c - d, c + d]) if (j >= 0 && j < N && seq[j] === p){ b = seq[j + 1]; break; } path.push(b < 0 ? seq[c + 1] : b); }
    const la = new Float32Array(3), lb = new Float32Array(3), lead = ribbon(la, lb, 1, { uN:{ value:1 }, uW:{ value:TH * 6 }, uPx:UL.uPx }, '', LF); lead.renderOrder = 4; const pt = (i) => [pin[i][0] + CX, pin[i][1], .46], mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
    const guide = (u) => { const end = L0 + LN * LS; lead.visible = u > L0 && u < end; if (u < L0 - .5 || u > end + .5) return feed(); if (u < L0) return feed(mix3(feed.e, pt(path[0]), sm(L0 - .5, L0, u))); if (u >= end) return feed(mix3(pt(path[LN]), feed.e, sm(end, end + .5, u))); const q = (u - L0) / LS, s = Math.floor(q), a = pt(path[s]), b = mix3(a, pt(path[s + 1]), Math.max(.02, ease.inOutSine(clamp((q - s) / .8)))); la.set(a); lb.set(b); lead.geometry.attributes.aA.needsUpdate = lead.geometry.attributes.aB.needsUpdate = true; feed(b); };
    /* 1回の流れ：近くで見る → 引く""")
R(": N * Math.pow(clamp((u - 11.1) / 6), 1.8); UL.uN.value = n;",": nAt(u); UL.uN.value = n; guide(u);")
f.save()
