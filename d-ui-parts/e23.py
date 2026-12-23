from ed2 import ed
p = '60-cake.js'
s = open(p, encoding='utf8').read()
a = s.index("  const M = 10, rest = "); b = s.index("}); }\nIT.cake")
new = r"""  // 皿の1切れ（one）・残りの切れ（rest）・人数が変わる途中だけ出る、細い切れ（part）
  const M = 10, rest = [creamM, cut].map(m => R.many(new T.BufferGeometry(), m, M)), restB = R.many(berry, berryM, M), restR = R.many(rose, creamM, M), solo = () => { const g = R.group(); return { g, m:[creamM, cut].map(m => R.add(new T.BufferGeometry(), m, g)), b:R.add(berry, berryM, g), r:R.add(rose, creamM, g) }; }, I1 = solo(), I2 = solo(), one = I1.g, part = I2.g, serv = R.group(one);
  // 銀のへら：先が細く手もとが広い刃で、1切れを下からささえる。刃はふちから4cmほど出る。＋z が手もと
  { const f = shape(T, [[-.03, -.6], [.03, -.6], [.24, .04], [.25, .3], [.2, .4], [.05, .45], [.045, .6], [-.045, .6], [-.05, .45], [-.2, .4], [-.25, .3], [-.24, .04]]), steel = skin(S, { color:'#f4f6f6', roughness:.24, metalness:.85, emissive:'#5e6664', emissiveIntensity:.35 }), m = R.add(plate(T, f, .018, .005), steel, serv); m.rotation.x = PI / 2; R.add(tube(T, [[0, -.01, .55], [0, .03, .66], [0, .12, .8], [0, .17, .98]], .04, 24, 12), steel, serv); R.add(tube(T, [[0, .165, .95], [0, .225, 1.2], [0, .285, 1.45]], .062, 16, 14), skin(S, { color:'#24361f', roughness:.45 }), serv); }
  const st = { u:1, wn:6, wg:1, nn:6, rad:.75 }, mt = new T.Matrix4(), RAD = () => CKS[st.wg][1] / 20;
  const dress = (I, rad, a, k) => { wedge(rad, a).forEach((g, i) => { const o = I.m[i].geometry; I.m[i].geometry = g; o.dispose(); }); I.b.position.set(0, HC + .07 * k, st.br); I.b.rotation.set(.25, .4, 0); I.b.scale.setScalar(k); I.r.position.set(0, HC - .01, st.br); I.r.scale.setScalar(k); };
  // nn は、いまの切れの数（人数が変わる途中は 6.4 のような半端な数）。はしたの角度は、part が細い切れとして受け持つ
  const build = () => { const { nn, rad } = st, a = TAU / nn, n = floor(nn + 1e-6), p = TAU - n * a, gap = .042; st.a = a; st.br = min(rad * .7, rad - .16); dress(I1, rad, a, 1); rest.forEach((m, i) => { const o = m.geometry; m.geometry = I1.m[i].geometry.clone(); o.dispose(); m.count = n - 1; }); restB.count = restR.count = n - 1;
    const at = (f) => [CX + sin(f) * gap, CZ + cos(f) * gap]; for (let i = 1; i < n; i++){ const f = i * a, [x, z] = at(f); mt.copy(mtx(T, x, SH, z, 0, f, 0)); rest.forEach(m => m.setMatrixAt(i - 1, mt)); restB.setMatrixAt(i - 1, mtx(T, x + sin(f) * st.br, SH + HC + .07, z + cos(f) * st.br, .25, f + .4 + i * 1.7, 0)); restR.setMatrixAt(i - 1, mtx(T, x + sin(f) * st.br, SH + HC - .01, z + cos(f) * st.br, 0, f, 0)); } [...rest, restB, restR].forEach(m => { m.instanceMatrix.needsUpdate = true; });
    part.visible = p > .02; if (part.visible){ const f = (n - .5) * a + p / 2, [x, z] = at(f); dress(I2, rad, p, clamp(p / a)); part.position.set(x, SH, z); part.rotation.y = f; } };
  // 皿の1切れ：へらが下に入る → 持ち上げて手前へ引き出す → 皿の真上へ → まっすぐおろす → へらを抜く
  const place = () => { const { u, rad } = st, p1 = sm(.12, .42, u), p2 = sm(.34, .74, u), e = rad * .5, lift = SH + .5 * sm(.1, .36, u), ry = 1.02 * p2; one.position.set(CX + (PX - CX) * p2 - sin(ry) * e * p2, lerp(lift, .052, sm(.64, .88, u)), CZ + .042 + p1 * .75 + (PZ - CZ - .75) * p2 - cos(ry) * e * p2); one.rotation.y = ry; serv.visible = u > 0 && u < 1; serv.position.set(0, -.012, rad + 2.6 * (1 - sm(0, .13, u)) + 2.6 * sm(.88, 1, u)); };
  const read = () => { st.wg = gs.findIndex(r => r.checked); st.wn = +q.value; const n = st.wn, [g, d, lo, hi] = CKS[st.wg], w = PI * d / n, fit = CKS.filter(c => n >= c[2] && n <= c[3]).map(c => c[0] + '号'); text(out, n + '人'); q.setAttribute('aria-valuetext', n + '人'); html(num, `<small>1切れの、ふちの長さ</small>${w.toFixed(1)}<small>cm</small>`); const a = `${g}号の目安は${lo}〜${hi}人。`, b = n < lo ? `1人分は大きめ。${n}人なら${fit.join('か')}が目安です。` : n <= hi ? 'ちょうどよい人数です。' : fit.length ? `1人分は小さめ。${n}人なら${fit.join('か')}が目安です。` : `1人分は小さめ。${n}人だと、2台に分ける手もあります。`; html(msg, lines(a, b)); text(tag, `ふち ${w.toFixed(1)}cm`); S.dirty = true; return `${g}号を${n}人で切ると、1切れのふちの長さは${w.toFixed(1)}センチ。${a}${b}`; };
  const upd = () => { S.say(read()); S.set(); }; q.addEventListener('input', upd); gs.forEach(r => r.addEventListener('change', upd));
  // 人数や大きさを変えると、ケーキと皿の1切れが、数字といっしょに約0.3秒で変わる（皿は空にしない）
  S.sim = (dt) => { const n = st.nn, r = st.rad, R1 = RAD(); if (n === st.wn && r === R1) return false; st.nn = abs(n - st.wn) < .012 ? st.wn : damp(n, st.wn, 13, dt); st.rad = abs(r - R1) < .002 ? R1 : damp(r, R1, 13, dt); build(); return true; };
  // 運ぶ：皿の1切れをケーキへもどし、へらで持ち上げて、もう一度皿へ
  const carry = () => { const u = st.u; S.go('cut', 650 * u, (k) => { st.u = u * (1 - k); }, { ease:ease.inOutSine, done:() => S.go('cut', 1500, (k) => { st.u = k; }, { ease:ease.linear }) }); S.set(); }; cy.onclick = carry; once(cy); cy.hidden = S.rm;
  S.draw = () => { place(); R.look(); const o = one.position, y = .06, r = st.rad + .1, on = sm(.94, 1, st.u), pt = (t, k) => { const f = 1.02 + t; return R.at(o.x + sin(f) * k, y, o.z + cos(f) * k).slice(0, 2).map(v => v.toFixed(1)).join(' '); }, h = st.a / 2, L = []; for (let i = 0; i <= 24; i++) L.push(pt(lerp(-h, h, i / 24), r)); const d = `M${L.join('L')}M${pt(-h, r - .07)}L${pt(-h, r + .07)}M${pt(h, r - .07)}L${pt(h, r + .07)}`; ov.forEach(e => e.setAttribute('d', d)); ov[0].parentNode.style.opacity = tag.style.opacity = on;
    if (S.small){ const [c, d] = R.at(PX, .1, PZ + .88); tag.style.transform = `translate(${min(c, S.gl.clientWidth - tag.offsetWidth / 2 - 4).toFixed(1)}px, ${(d + 3).toFixed(1)}px) translate(-50%, 0)`; } else { const [a, b] = R.at(o.x + sin(1.02) * (r + .06), y, o.z + cos(1.02) * (r + .06)); tag.style.transform = `translate(${min(a, S.gl.clientWidth - tag.offsetWidth + 2).toFixed(1)}px, ${b.toFixed(1)}px) translate(-8px, 8px)`; } };
  S.reset = () => { gs[1].checked = true; q.value = 6; S.stop('cut'); read(); st.u = 1; st.nn = 6; st.rad = RAD(); build(); }; S.reset();
  S.auto = [[1.2, S.slide(q, 10, 1800)], [4.6, () => S.tap(gs[2].parentNode, () => { gs[2].checked = true; upd(); })], [6.8, S.slide(q, 7, 1300)], [9.6, () => S.tap(cy, carry)], [14.4, () => S.tap(gs[1].parentNode, () => { gs[1].checked = true; upd(); })], [16.4, S.slide(q, 6, 500)]]; S.period = 19;
"""
s = s[:a] + new + s[b:]
open(p, 'w', encoding='utf8', newline='\n').write(s)
ed(p, [
("${slider('n', '食べる人', 2, 10, 1, 6)}</div><b class=\"tag\"></b>`;", "${slider('n', '食べる人', 2, 10, 1, 6)}<button type=\"button\" class=\"go\">切って、皿へ運ぶ</button></div><svg class=\"ov\" aria-hidden=\"true\"><path/><path/></svg><b class=\"tag\"></b>`;"),
("tag = $(S.box, '.tag');", "tag = $(S.box, '.tag'), cy = $(S.box, '.go'), ov = $$(S.box, '.ov path');"),
("desc:'人数を変えると、皿の1切れがケーキへもどり、切れ目が入り直して、新しい1切れが皿へ運ばれる。皿の1切れは、選んだ直径と人数で切ったそのままの大きさ。", "desc:'人数を変えると、ケーキの切れ目が扇のように開き直し、皿の1切れも、数字といっしょに太く細く変わる。「切って、皿へ運ぶ」を押すと、銀のへらが1切れを持ち上げて皿へ置く。皿の1切れは、選んだ直径と人数で切ったそのままの大きさ。"),
("外がわの長さは 直径×円周率÷人数", "ふちの長さは 直径×円周率÷人数。皿の1切れにも、同じ長さの寸法線を引く"),
("['切り直し', 'もどす1.02秒→開く0.26秒→皿へ1.7秒。へらが下に入り、持ち上げて引き出し、皿の真上からまっすぐおろして、へらを抜く']", "['切り直し', '約0.3秒。切れの数を 6.4 のような半端な数でも計算し、はしたの角度を細い切れにして、すべらかにつなぐ'], ['運ぶ', 'もどす0.65秒→皿へ1.5秒。へらが下に入り、持ち上げて引き出し、皿の真上からまっすぐおろして、へらを抜く'], ['へら', '銀の刃（幅5cm）が、1切れのふちから4cmほど出る']"),
("reduce:'切り直しと運ぶ動きを見せず、皿にのった形へすぐに切り替えます。'", "reduce:'切り直しの途中を見せず、皿にのった形へすぐに切り替えます。「切って、皿へ運ぶ」のボタンは出しません。'"),
("値が変わったら、皿の1切れが約0.5秒でケーキへもどってすき間が閉じ、切り直し、0.26秒ですき間が開いて、1切れが1.7秒で皿へ運ばれます。空中をすべらせず、銀のへらが下に入り、", "値が変わったら、ケーキの切れ目と皿の1切れを、数字と同時に約0.3秒で新しい形へ変えます。切れの数を半端な数でも計算し、増える1切れは細い切れから太らせてください。皿を空にして待たせてはいけません。\\n「切って、皿へ運ぶ」を押した時だけ、運ぶ場面を見せます。皿の1切れを0.65秒でケーキへもどし、1.5秒で皿へ運びます。空中をすべらせず、銀の幅広いへら（刃がふちから4cmほど出る）が下に入り、"),
("1切れの外がわの長さ（直径×円周率÷人数）と、", "「1切れの、ふちの長さ」（直径×円周率÷人数）と、"),
("人数に合う別の号数を出します。", "人数に合う別の号数を出します。皿の1切れのふちにそって、同じ長さの寸法線も引きます。"),
("動きを減らす設定では、皿にのった形へすぐに切り替えます。", "動きを減らす設定では、皿にのった形へすぐに切り替え、運ぶボタンは出しません。"),
("outerCm: Math.PI * diameterCm / people           // 外がわの長さ", "rimCm: Math.PI * diameterCm / people             // ふちの長さ"),
])
ed('60-cake.css', [
(".mx-d-ui-cake .tag{", ".mx-d-ui-cake .go{ margin-top:10px; min-height:44px; text-align:center; font-weight:900; font-size:15px; color:#fff; background:#1f3a1c; border-radius:8px; } .mx-d-ui-cake .go[hidden]{ display:none; } .mx-d-ui-cake .ov{ position:absolute; left:0; top:0; width:100%; height:100%; pointer-events:none; overflow:visible; } .mx-d-ui-cake .ov path{ fill:none; stroke:#1f3a1c; stroke-width:2.5; stroke-linecap:round; stroke-linejoin:round; } .mx-d-ui-cake .ov path:first-child{ stroke:#fff; stroke-width:6; }\n.mx-d-ui-cake .tag{"),
("height:646px;", "height:696px;"),
("height:660px;", "height:712px;"),
])
