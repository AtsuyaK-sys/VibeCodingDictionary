from ed2 import ed
ed('10-sofa.js', [
('<polygon class="so"/><path class="wa" d="M0 0H90V90H0Z"/><path class="gap"/></svg><b></b></div>`;',
 '<polygon class="so"/><path class="wa" d="M0 0H90V90H0Z"/><path class="gap"/><text class="lw" x="25" y="31">壁</text><text class="ls">ソファ</text></svg><b></b></div>`;'),
('<div class="loupe" aria-hidden="true"><svg', '<div class="loupe" aria-hidden="true"><i>真上から見た角</i><svg'),
("so = $(lp, '.so'), gp = $(lp, '.gap');", "so = $(lp, '.so'), gp = $(lp, '.gap'), ls = $(lp, '.ls');"),
("    else if (st.up && !rise){ n = '起こせません';",
 "    else if (st.up && !rise && !o.ok){ n = '通せません'; a = `起こす途中で、天井に${cmUp(diag - CEIL)}cmつかえます。`; b = o.enter ? `起こせても、角で${cmUp(-o.m)}cm足りません。` : `立てても幅${cmUp(o.b)}cm。廊下より${cmUp(o.b - w)}cm広いです。`; }   // 理由が2つある時は、両方書く\n    else if (st.up && !rise){ n = '起こせません';"),
# 天井：うすい板と、ふちの棒
("new T.BoxGeometry(.016, .016, 1), mtx(T, -.03, CEIL, .47)]]), cut, null, false);",
 "new T.BoxGeometry(.016, .016, 1), mtx(T, -.03, CEIL, .47)], [new T.BoxGeometry(1.6, .016, .016), mtx(T, .77, CEIL, .97)], [new T.BoxGeometry(.016, .016, 1), mtx(T, 1.57, CEIL, .47)]]), cut, null, false), sheet = R.add(new T.PlaneGeometry(1.6, 1), new T.MeshBasicMaterial({ color:'#ffffff', transparent:true, opacity:.34, depthWrite:false, side:T.DoubleSide }), rod, false); sheet.rotation.x = -PI / 2; sheet.position.set(.77, CEIL, .47); sheet.receiveShadow = false; sheet.renderOrder = 3; const tip = new T.Vector3();"),
("stop = !o.enter && !(st.up && !st.rise) && st.u < .02,", "stop = !o.enter && st.u < .02,"),
("rod.position.set(-w, 0, -w); const c = P2(1.62 - w, CEIL, -w);", "const rx = o.enter ? -w : XR + .45; rod.position.set(rx, 0, -w); const c = P2(rx + 1.62, CEIL, -w);"),
("天井 ${CEIL * 100}cm</text>`; }", "天井 ${CEIL * 100}cm</text>`; if (st.up && !st.rise && abs(st.phi) > .5){ let m = null; gi.updateWorldMatrix(true, false); for (const e of [-1, 1]) for (const g of [-1, 1]){ tip.set(e * L / 2, HT, g * st.d / 2).applyMatrix4(gi.matrixWorld); if (!m || tip.y > m[1] + 1e-4) m = [tip.x, tip.y, tip.z]; else if (abs(tip.y - m[1]) <= 1e-4){ m[0] = (m[0] + tip.x) / 2; m[2] = (m[2] + tip.z) / 2; } } if (m[1] > CEIL - .12){ const q = P2(m[0], min(m[1], CEIL), m[2]); v += `<circle cx=\"${q[0]}\" cy=\"${q[1]}\" r=\"11\"/>`; } } }"),
# 拡大図：倍率は、いちばん狭い所のすき間が読める大きさに。ソファが入らない時は出さない
("const W = S.gl.clientWidth, Hh = S.gl.clientHeight,", "const K = clamp(26 / max(o.m, .01), 90, 220), W = S.gl.clientWidth, Hh = S.gl.clientHeight,"),
("&& gap < .62,", "&& gap * K < 44,"),
("// 拡大図：真上から見た角（1cm＝2.2）\n    const K = 220; so.set", "// 拡大図：真上から見た角。すき間は両矢印、ソファと壁には名前を付ける\n    so.set"),
("gp.setAttribute('d', gap > .012 ? `M0 0L${(wx * K).toFixed(1)} ${(wz * K).toFixed(1)}` : '');",
 "const ux = gap > .012 ? wx / gap : -.7071, uz = gap > .012 ? wz / gap : -.7071, gl = gap * K; { const h = min(6, gl * .4), hd = (a, b, s) => `M${(a + s * ux * h - uz * h * .7).toFixed(1)} ${(b + s * uz * h + ux * h * .7).toFixed(1)}L${a.toFixed(1)} ${b.toFixed(1)}L${(a + s * ux * h + uz * h * .7).toFixed(1)} ${(b + s * uz * h - ux * h * .7).toFixed(1)}`; gp.setAttribute('d', gap > .012 ? `M0 0L${(wx * K).toFixed(1)} ${(wz * K).toFixed(1)}${hd(0, 0, 1)}${hd(wx * K, wz * K, -1)}` : ''); } { const e = min(gl + 22, 42); ls.setAttribute('x', clamp(ux * e, -34, 34).toFixed(1)); ls.setAttribute('y', (clamp(uz * e, -34, 34) + 5).toFixed(1)); }"),
("ly2 = S.small ? C[1] + 26 : Hh - 172;", "ly2 = S.small ? C[1] + 12 : Hh - 190;"),
("${ly2 + 26}\"/>`;", "${ly2 + 44}\"/>`;"),
("['拡大図', '1cm＝2.2px。つかえた所は赤い丸3つ']", "['拡大図', '角を真上から見た図。「壁」「ソファ」の名前と、すき間の両矢印を入れる。倍率は、すき間が約26pxになる大きさ（1cm＝0.9〜2.2px）。ソファが遠い間は出さない'], ['つかえた所', '赤い丸。角では3か所、入口では壁の端2か所、天井では当たる角'], ['天井', '高さ240cmに、半分すけた白い板を置く']"),
("天井240cmをこえたら「起こせません」と出します。", "天井240cmをこえたら「起こせません」と出します。立てた形が廊下や角にも入らない時は、天井と幅の両方の理由を書きます。"),
("角を真上から見た丸い拡大図も、実際の比で出します。", "角を真上から見た丸い拡大図も、実際の比で出します。中に「壁」「ソファ」の名前を書き、すき間は両矢印にします。ソファが角から遠くて円に入らない間は、拡大図を消します。天井は、半分すけた白い板で見せ、当たる所に赤い丸を付けます。"),
])
ed('10-sofa.css', [
(".mx-d-ui-sofa .gap{ stroke:#16212f; stroke-width:2.5; }", ".mx-d-ui-sofa .gap{ stroke:#16212f; stroke-width:2.5; fill:none; stroke-linejoin:round; } .mx-d-ui-sofa .loupe text{ font:900 13px var(--fs); fill:#16212f; text-anchor:middle; } .mx-d-ui-sofa .loupe i{ display:block; font:700 12px/17px var(--fs); color:#16212f; white-space:nowrap; }"),
(".mx-d-ui-sofa .loupe{ width:96px; } .mx-d-ui-sofa .loupe svg{ width:84px; height:84px; }", ".mx-d-ui-sofa .loupe{ width:108px; } .mx-d-ui-sofa .loupe svg{ width:100px; height:100px; } .mx-d-ui-sofa .loupe text{ font-size:15px; }"),
])
