/* ================= 人数で切ると、1切れが皿にのるケーキ =================
   号数（直径）と人数から、くさび形を1つ作り、人数分ならべる。1＝10cm。皿の1切れは、同じ形をそのまま運ぶ */
const CKS = [[4, 12, 2, 4], [5, 15, 4, 6], [6, 18, 6, 8]];   // 号、直径cm、目安の人数（いくつから・いくつまで）
const CAKE = `<div class="side"><p class="ttl">ケーキの大きさをえらぶ</p><p class="num"></p><p class="msg"></p>${radios('go', '大きさ', CKS.map(([g, d]) => [String(g), `${g}号<small>${d}cm</small>`]), '5')}${slider('n', '食べる人', 2, 10, 1, 6)}<button type="button" class="go">切って、皿へ運ぶ</button></div><svg class="ov" aria-hidden="true"><path/><path/></svg><b class="tag"></b>`;
function cake(el){ return app(el, 'cake', '人数とケーキの大きさから、1切れの大きさをたしかめる画面', '大きさと人数で、1切れが変わります。', CAKE, (S) => {
  const { T } = S, gs = $$(S.box, '[data-k=go] input'), q = $(S.box, 'input[data-k=n]'), out = q.previousElementSibling, num = $(S.box, '.num'), msg = $(S.box, '.msg'), tag = $(S.box, '.tag'), cy = $(S.box, '.go'), ov = $$(S.box, '.ov path');
  const env = room(S, '#fbf9f0', '#cdc7ae', [[-5, 5, -5, 5, 6, '#fffdf2', 5, .4], [6, 5, 5, 7, 7, '#ffffff', 1.9, .8], [0, 9, 2, 8, 8, '#ffffff', 1.2, .8]]);
  const R = cine(S, { bg:'#a3b27f', fov:25, pos:[.9, 3.7, 7.1], tgt:[.1, .53, .1], shift:[-.155, .015], nar:{ fov:28 * max(1, 1.22 / S.v.asp), pos:[.8, 4.6, 6.4], tgt:[.12, .45, .1], shift:[0, 0], vig:.05 }, env, envK:.62, key:{ at:[-6.8, 5.4, -1.5], color:'#fff0cf', k:4.4, soft:.03, box:3.4, bias:.0009, nb:.012 }, ao:[.16, 1], exp:1.12, vig:.12, near:1, far:40, ap:1.5, maxB:7 });
  // 布と、窓のさんの影（影だけを落とす、見えない棒）
  { const g = new T.PlaneGeometry(40, 40); g.rotateX(-PI / 2); R.add(g, skin(S, { color:'#a3b27f', roughness:.95 }, { color:'vec2 p = vW.xz * 46.; float w = sin(p.x * 3.14) * sin(p.y * 3.14); diffuseColor.rgb *= .95 + .06 * w + .05 * n2(p * .3);' }), null, false); const gh = new T.MeshBasicMaterial({ colorWrite:false, depthWrite:false }), bar = (w, h, x, y) => { const m = R.add(new T.BoxGeometry(w, h, .06), gh, G); m.position.set(x, y, 0); m.receiveShadow = false; }, G = R.group(); G.position.set(-4.1, 3.25, -.9); G.lookAt(0, 0, 0); for (const x of [-1.85, -.1, 1.85]) bar(.13, 5, x, 0); for (const y of [-1.5, .55, 2]) bar(5, .11, 0, y); }
  const por = skin(S, { color:'#fdfcf7', roughness:.18, clearcoat:.6, clearcoatRoughness:.2 });
  const CX = -.62, CZ = -.62, SH = .62, PX = 1.12, PZ = .98;   // ケーキの台と皿の位置
  { const s = R.add(lathe(T, [[0, 0], [.5, 0, .03], [.52, .03, .02], [.2, .1, .1], [.1, .3, .15], [.14, .5, .1], [.3, .56, .05], [1.12, .575, .04], [1.16, .63, .02], [1.12, .625, .02], [1.06, SH, .02], [0, SH]], 96), por); s.position.set(CX, 0, CZ); const p = R.add(lathe(T, [[0, 0], [.48, 0, .02], [.5, .03, .02], [.62, .05, .04], [.86, .115, .02], [.86, .135, .01], [.62, .075, .05], [.54, .05, .03], [0, .05]], 96), por); p.position.set(PX, 0, PZ); }
  // フォーク（長さ15cm）
  { const f = shape(T, [[-.022, -.62], [.022, -.62], [.028, -.5], [.018, .1], [.03, .24], [.07, .33], [.075, .62], [.052, .62], [.048, .42], [.03, .42], [.028, .62], [.008, .62], [.006, .42], [-.006, .42], [-.008, .62], [-.028, .62], [-.03, .42], [-.048, .42], [-.052, .62], [-.075, .62], [-.07, .33], [-.03, .24], [-.018, .1], [-.028, -.5]]), m = R.add(plate(T, f, .02, .006), skin(S, { color:'#e9e4d6', roughness:.16, metalness:1 })); m.rotation.set(-PI / 2, 0, -.12); m.position.set(PX + 1.06, .012, PZ + .1); }
  // ケーキの断面：下からスポンジ・クリームといちご・スポンジ・クリーム
  const HC = .68, creamM = skin(S, { color:'#fffaf0', roughness:.5 }, { normal:'normal = bumpN(normal, sin(vO.y * 95.) * .0012 + n3(vO * 26.) * .004);' });
  const cut = skin(S, { color:'#ffffff', roughness:.85, side:T.DoubleSide }, { color:`float r = length(vO.xz), y = vO.y + (n2(vec2(r * 9., 3.)) - .5) * .018, a = sign(vO.x) * 3.7; float R0 = vU.x; vec3 cr = vec3(1., .95, .86), sp = vec3(.98, .72, .33); float pr = n2(vec2(r, vO.y) * 95. + a), p2 = n2(vec2(r, vO.y) * 38. + a); sp *= .9 + .1 * smoothstep(.1, .5, pr) + .08 * p2; float s1 = step(.0, y) * step(y, .25), s2 = step(.37, y) * step(y, .61); vec3 c = mix(cr, sp, max(s1, s2)); sp = c; float e = min(abs(y - .25), min(abs(y - .37), abs(y - .61))); c *= 1. - .1 * smoothstep(.012, 0., e);
    float k = floor(r / .17 + a), f = (fract(r / .17 + a) - .5) * .17; float w = .052 + .012 * h2(vec2(k, 2.)); float d = length(vec2(f / 1.25, y - .31)) - w * .9; vec3 be = mix(vec3(.86, .05, .03), vec3(1., .5, .38), smoothstep(-.02, -.05, d)); c = mix(c, be, smoothstep(.004, -.004, d) * step(.06, r)); c = mix(c, cr, step(R0 - .035, r)); diffuseColor.rgb = c;`, normal:'normal = bumpN(normal, n2(vec2(length(vO.xz), vO.y) * 95.) * .006);' });
  const berryM = skin(S, { color:'#d41a12', roughness:.32, clearcoat:.5, clearcoatRoughness:.25 }, { color:'float a = atan(vO.z, vO.x) / 6.2832 * 13., v = vO.y * 46.; vec2 g = vec2(a + floor(v) * .5, v); vec2 f = fract(g) - .5; float s = smoothstep(.2, .12, length(f * vec2(1.7, .9))); diffuseColor.rgb = mix(diffuseColor.rgb * (.85 + .3 * n3(vO * 40.)), vec3(.95, .62, .18), s * .85); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .75, .55), smoothstep(.02, -.03, vO.y) * .5);' });
  const berry = lathe(T, [[0, -.02], [.09, -.01, .03], [.118, .05, .06], [.09, .16, .08], [.03, .235, .03], [0, .24]], 40), rose = loft(T, 46, 22, (u, v, o) => { const t = v * TAU, k = pow(1 - u, .62), r = .135 * k * (1 + .13 * cos(9 * t + u * 9)) + .001; o[0] = cos(t) * r; o[2] = -sin(t) * r; o[1] = u * .12; });
  // くさび形：外の皮（クリーム）と、切り口2枚
  const wedge = (rad, a) => { const r = .06, P = [[rad, 0], [rad, HC, r], [.0005, HC]], skinG = lathe(T, P, max(6, ceil(a / .06)), -a / 2, a / 2), s = new T.Shape(); s.moveTo(0, 0); s.lineTo(rad, 0); s.lineTo(rad, HC - r); s.absarc(rad - r, HC - r, r, 0, PI / 2); s.lineTo(0, HC); s.closePath(); const faces = [-1, 1].map(k => { const g = new T.ShapeGeometry(s, 8); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, rad, 0); g.rotateY(k * a / 2 - PI / 2); return [g]; }); return [skinG, merge(T, faces)]; };
  // 皿の1切れ（one）・残りの切れ（rest）・人数が変わる途中だけ出る、細い切れ（part）
  const M = 10, rest = [creamM, cut].map(m => R.many(new T.BufferGeometry(), m, M)), restB = R.many(berry, berryM, M), restR = R.many(rose, creamM, M), solo = () => { const g = R.group(); return { g, m:[creamM, cut].map(m => R.add(new T.BufferGeometry(), m, g)), b:R.add(berry, berryM, g), r:R.add(rose, creamM, g) }; }, I1 = solo(), I2 = solo(), one = I1.g, part = I2.g, serv = R.group(one);
  // 銀のへら：先が細く手もとが広い刃で、1切れを下からささえる。刃はふちから4cmほど出る。＋z が手もと
  const blade = R.group(serv); { const f = shape(T, [[-.03, -.6], [.03, -.6], [.24, .04], [.25, .3], [.2, .42], [-.2, .42], [-.25, .3], [-.24, .04]]), steel = skin(S, { color:'#f4f6f6', roughness:.24, metalness:.85, emissive:'#5e6664', emissiveIntensity:.35 }), m = R.add(plate(T, f, .018, .005), steel, blade); m.rotation.x = PI / 2; R.add(tube(T, [[0, -.01, .38], [0, -.01, .55], [0, .03, .66], [0, .12, .8], [0, .17, .98]], .04, 24, 12), steel, serv); const grip = skin(S, { color:'#24361f', roughness:.45 }); R.add(tube(T, [[0, .165, .95], [0, .225, 1.2], [0, .285, 1.45]], .062, 16, 14), grip, serv); for (const [y, z] of [[.165, .95], [.285, 1.45]]) R.add(new T.SphereGeometry(.0625, 16, 12), grip, serv).position.set(0, y, z); }
  const st = { u:1, wn:6, wg:1, nn:6, rad:.75 }, mt = new T.Matrix4(), RAD = () => CKS[st.wg][1] / 20;
  const dress = (I, rad, a, k) => { wedge(rad, a).forEach((g, i) => { const o = I.m[i].geometry; I.m[i].geometry = g; o.dispose(); }); I.b.position.set(0, HC + .07 * k, st.br); I.b.rotation.set(.25, .4, 0); I.b.scale.setScalar(k); I.r.position.set(0, HC - .01, st.br); I.r.scale.setScalar(k); };
  // nn は、いまの切れの数（人数が変わる途中は 6.4 のような半端な数）。はしたの角度は、part が細い切れとして受け持つ
  const build = () => { const { nn, rad } = st, a = TAU / nn, n = floor(nn + 1e-6), p = TAU - n * a, gap = .042; st.a = a; st.br = min(rad * .7, rad - .16); const bk = clamp(2 * st.br * sin(min(a, PI) / 2) / .36, .62, 1), big = clamp((a - 1.3) / 1.8); st.big = big; blade.scale.set(clamp(1.44 * rad * 2 * sin(min(a, PI) / 2), 1, 2.6), 1, 1 + .45 * big); dress(I1, rad, a, bk);   // bk＝いちごの大きさ（切れが細い時は小さく）、big＝大きい1切れほど1へ
     rest.forEach((m, i) => { const o = m.geometry; m.geometry = I1.m[i].geometry.clone(); o.dispose(); m.count = n - 1; }); restB.count = restR.count = n - 1;
    const at = (f) => [CX + sin(f) * gap, CZ + cos(f) * gap]; for (let i = 1; i < n; i++){ const f = i * a, [x, z] = at(f); mt.copy(mtx(T, x, SH, z, 0, f, 0)); rest.forEach(m => m.setMatrixAt(i - 1, mt)); restB.setMatrixAt(i - 1, mtx(T, x + sin(f) * st.br, SH + HC + .07 * bk, z + cos(f) * st.br, .25, f + .4 + i * 1.7, 0, bk)); restR.setMatrixAt(i - 1, mtx(T, x + sin(f) * st.br, SH + HC - .01, z + cos(f) * st.br, 0, f, 0, bk)); } [...rest, restB, restR].forEach(m => { m.instanceMatrix.needsUpdate = true; });
    part.visible = p > .02; if (part.visible){ const f = (n - .5) * a + p / 2, [x, z] = at(f); dress(I2, rad, p, bk * clamp(p / a)); part.position.set(x, SH, z); part.rotation.y = f; } };
  // 皿の1切れ：へらが下に入る → 持ち上げて手前へ引き出す → 皿の真上へ → まっすぐおろす → へらを抜く
  const place = () => { const { u, rad } = st, p1 = sm(.12, .42, u), p2 = sm(.34, .74, u), e = rad * .5, lift = SH + lerp(.5, .13, st.big) * sm(.1, .36, u), ry = 1.02 * p2; one.position.set(CX + (PX - CX) * p2 - sin(ry) * e * p2, lerp(lift, .052, sm(.64, .88, u)), CZ + .042 + p1 * .75 + (PZ - CZ - .75) * p2 - cos(ry) * e * p2); one.rotation.y = ry; serv.visible = u > 0 && u < 1; serv.position.set(0, -.012, rad + 2.6 * (1 - sm(0, .13, u)) + 2.6 * sm(.88, 1, u)); };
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
}); }
IT.cake = { name:'人数で切ると皿にのるケーキ', en:'Slice for Everyone', wide:true, h:510, init:cake, tags:['切り分け', '断面が見える', '同じ縮尺'],
  desc:'人数を変えると、ケーキの切れ目が扇のように開き直し、皿の1切れも、数字といっしょに太く細く変わる。「切って、皿へ運ぶ」を押すと、銀のへらが1切れを持ち上げて皿へ置く。皿の1切れは、選んだ直径と人数で切ったそのままの大きさ。予約の前に、何号なら1人分が小さすぎないかを、数字と目で確かめられる。',
  recipe:[['大きさ', '4号12cm、5号15cm、6号18cm。高さは6.8cm'], ['1切れ', '360度を人数で割る。ふちの長さは 直径×円周率÷人数。皿の1切れにも、同じ長さの寸法線を引く'], ['目安の人数', '4号2〜4人、5号4〜6人、6号6〜8人'], ['いちご', '1切れに1つ。人数と同じ数。切れが細い時は小さくして、切れ目を見せる'], ['切り直し', '約0.3秒。切れの数を 6.4 のような半端な数でも計算し、はしたの角度を細い切れにして、すべらかにつなぐ'], ['運ぶ', 'もどす0.65秒→皿へ1.5秒。へらが下に入り、持ち上げて引き出し、皿の真上からまっすぐおろして、へらを抜く'], ['へら', '銀の刃（幅5cm）が、1切れのふちから4cmほど出る。大きい1切れでは、刃を13cmまで広げ、低く運ぶ'], ['断面', 'スポンジ2段と、クリームにはさんだいちごを、半径と高さから色で描く'], ['光', '左の窓から1つ。見えない棒でさんの影を落とす'], ['カメラ', '画角25度。手前と奥を少しぼかす']],
  reduce:'切り直しの途中を見せず、皿にのった形へすぐに切り替えます。「切って、皿へ運ぶ」のボタンは出しません。',
  prompt:'ホールケーキを予約する時に、大きさと人数から1切れの大きさを確かめる画面を作ってください。左に立体、右に操作を置きます。ピスタチオ色の布の上に、白い陶器のケーキ台と皿、銀のフォークを置き、いちごのショートケーキをのせます。光は左の窓からの暖かい朝の光を1つだけにし、布に窓のさんの影をやわらかく落としてください。カメラは画角25度で、少し上から見ます。奥と手前をほんの少しぼかします。\n操作は、大きさのラジオボタン（4号12cm、5号15cm、6号18cm）と、食べる人のつまみ（2〜10人）です。ケーキは人数で等分したくさび形で作り、断面にはスポンジ2段と、クリームにはさんだいちごが見えるようにします。飾りのいちごは1切れに1つです。\n値が変わったら、ケーキの切れ目と皿の1切れを、数字と同時に約0.3秒で新しい形へ変えます。切れの数を半端な数でも計算し、増える1切れは細い切れから太らせてください。皿を空にして待たせてはいけません。\n「切って、皿へ運ぶ」を押した時だけ、運ぶ場面を見せます。皿の1切れを0.65秒でケーキへもどし、1.5秒で皿へ運びます。空中をすべらせず、銀の幅広いへら（刃がふちから4cmほど出る。2〜3人分の大きい1切れでは、刃を広げて低く運ぶ）が下に入り、持ち上げて手前へ引き出し、皿の真上からまっすぐおろして、へらを抜きます。皿の1切れは、ケーキと必ず同じ縮尺にしてください。\n文字では、「1切れの、ふちの長さ」（直径×円周率÷人数）と、その号数の目安の人数、選んだ人数に合う別の号数を出します。皿の1切れのふちにそって、同じ長さの寸法線も引きます。\nスマホでは立体を上、操作を下に置きます。キーボードで動かせるようにし、結果は読み上げにも入れてください。動きを減らす設定では、皿にのった形へすぐに切り替え、運ぶボタンは出しません。',
  code:`// 直径と人数から、1切れの形を作る（1＝10cm）
const slice = (diameterCm, people) => ({
  angle: Math.PI * 2 / people,
  radius: diameterCm / 20,
  rimCm: Math.PI * diameterCm / people             // ふちの長さ
});

// ケーキは同じ形を回して並べる。0番は皿へ運ぶ分なので、1番から置く
function layCake(mesh, { angle }, people, gap){
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 1; i < people; i++){
    const a = i * angle;
    q.setFromAxisAngle(up, a);
    m.compose(new THREE.Vector3(Math.sin(a) * gap, 0, Math.cos(a) * gap), q, new THREE.Vector3(1, 1, 1));
    mesh.setMatrixAt(i - 1, m);
  }
  mesh.count = people - 1;
  mesh.instanceMatrix.needsUpdate = true;
}

// 目安の人数（いくつから・いくつまで）
const GUIDE = { 4: [2, 4], 5: [4, 6], 6: [6, 8] };
const fits = (people) => Object.keys(GUIDE).filter(g => people >= GUIDE[g][0] && people <= GUIDE[g][1]);` };
NOTE.cake = { source:[['デリッシュキッチン：ケーキの号数と人数の目安', 'https://delishkitchen.tv/articles/2472']], checked:CK, verify:'号数の直径と目安の人数は、上の記事の値です。店や国によって、同じ号数でも大きさや高さがちがうことがあるので、本物では店の寸法に入れ替えてください。高さ6.8cmと中の段は、見本のために決めました。' };
